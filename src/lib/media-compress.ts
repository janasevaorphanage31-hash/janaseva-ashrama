/**
 * Client-side Photo & Video Compression Helpers
 * Shrinks large phone/DSLR photos and videos directly in the browser before upload
 * so Ashrama staff can upload effortlessly even on mobile connections.
 */

export type CompressionResult = {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  wasCompressed: boolean;
  savedPercent: number;
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

/**
 * Compresses an image file using an offscreen Canvas (max 1600px, quality 0.82 JPEG).
 * Falls back to original file if the result isn't smaller or if format is SVG/GIF.
 */
export async function compressImageFile(
  file: File,
  options?: { maxDimension?: number; quality?: number }
): Promise<CompressionResult> {
  const originalBytes = file.size;
  const maxDim = options?.maxDimension ?? 1600;
  const quality = options?.quality ?? 0.82;

  if (
    !file.type.startsWith("image/") ||
    file.type === "image/gif" ||
    file.type === "image/svg+xml" ||
    file.size <= 180 * 1024
  ) {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      wasCompressed: false,
      savedPercent: 0,
    };
  }

  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Read failed"));
      reader.readAsDataURL(file);
    });

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image decode failed"));
      el.src = dataUrl;
    });

    let { naturalWidth: w, naturalHeight: h } = img;
    if (w > maxDim || h > maxDim) {
      if (w >= h) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, w);
    canvas.height = Math.max(1, h);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No 2D context");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality)
    );
    if (!blob || blob.size >= originalBytes) {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        wasCompressed: false,
        savedPercent: 0,
      };
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const compressedFile = new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });

    const savedPercent = Math.max(0, Math.round(((originalBytes - compressedFile.size) / originalBytes) * 100));
    return {
      file: compressedFile,
      originalBytes,
      compressedBytes: compressedFile.size,
      wasCompressed: true,
      savedPercent,
    };
  } catch {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      wasCompressed: false,
      savedPercent: 0,
    };
  }
}

/**
 * Compresses large video files (> 8 MB) in the browser to 720p WebM via Canvas + MediaRecorder.
 * Calls onProgress(0..100) while compressing. Falls back safely if unsupported or small.
 */
export async function compressVideoFile(
  file: File,
  onProgress?: (pct: number) => void,
  options?: { maxHeight?: number; videoBitsPerSecond?: number; skipBelowBytes?: number }
): Promise<CompressionResult> {
  const originalBytes = file.size;
  const skipBelow = options?.skipBelowBytes ?? 8 * 1024 * 1024;
  const maxHeight = options?.maxHeight ?? 720;
  const videoBitsPerSecond = options?.videoBitsPerSecond ?? 1_600_000;

  if (
    !file.type.startsWith("video/") ||
    file.size <= skipBelow ||
    typeof window === "undefined" ||
    typeof MediaRecorder === "undefined"
  ) {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      wasCompressed: false,
      savedPercent: 0,
    };
  }

  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
    ? "video/webm;codecs=vp9,opus"
    : MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
    ? "video/webm;codecs=vp8,opus"
    : MediaRecorder.isTypeSupported("video/webm")
    ? "video/webm"
    : "";

  if (!mimeType) {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      wasCompressed: false,
      savedPercent: 0,
    };
  }

  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";

    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("Video metadata error"));
    });

    const duration = video.duration;
    // Skip re-encoding very long clips (>90s) in-browser to avoid long real-time waits
    if (!Number.isFinite(duration) || duration <= 0 || duration > 90) {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        wasCompressed: false,
        savedPercent: 0,
      };
    }

    const scale = video.videoHeight > maxHeight ? maxHeight / video.videoHeight : 1;
    const width = Math.max(2, Math.round((video.videoWidth * scale) / 2) * 2);
    const height = Math.max(2, Math.round((video.videoHeight * scale) / 2) * 2);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No canvas context");

    const canvasStream = canvas.captureStream(30);
    // Preserve audio track if supported by browser captureStream
    const videoWithCapture = video as HTMLVideoElement & { captureStream?: () => MediaStream };
    if (typeof videoWithCapture.captureStream === "function") {
      try {
        video.muted = false;
        video.volume = 0.001; // quiet playback while capturing track
        const vStream = videoWithCapture.captureStream();
        vStream.getAudioTracks().forEach((t) => canvasStream.addTrack(t));
      } catch {
        video.muted = true;
      }
    }

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(canvasStream, {
      mimeType,
      videoBitsPerSecond,
    });

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
      recorder.onerror = () => reject(new Error("Recorder failed"));
    });

    recorder.start(250);
    await video.play();

    let rafId = 0;
    const drawFrame = () => {
      if (video.ended || video.paused) return;
      ctx.drawImage(video, 0, 0, width, height);
      if (onProgress && duration > 0) {
        onProgress(Math.min(99, Math.round((video.currentTime / duration) * 100)));
      }
      rafId = requestAnimationFrame(drawFrame);
    };
    drawFrame();

    await new Promise<void>((resolve) => {
      video.onended = () => {
        cancelAnimationFrame(rafId);
        onProgress?.(100);
        if (recorder.state !== "inactive") recorder.stop();
        resolve();
      };
    });

    const blob = await donePromise;
    if (!blob || blob.size >= originalBytes || blob.size < 1024) {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        wasCompressed: false,
        savedPercent: 0,
      };
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "");
    const compressedFile = new File([blob], `${baseName}.webm`, {
      type: "video/webm",
      lastModified: Date.now(),
    });
    const savedPercent = Math.max(0, Math.round(((originalBytes - compressedFile.size) / originalBytes) * 100));

    return {
      file: compressedFile,
      originalBytes,
      compressedBytes: compressedFile.size,
      wasCompressed: true,
      savedPercent,
    };
  } catch {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      wasCompressed: false,
      savedPercent: 0,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Compresses any photo or video automatically, then uploads to /api/admin/upload.
 */
export async function compressAndUploadMedia(
  file: File,
  category: string,
  callbacks?: {
    onStatus?: (msg: string) => void;
    onProgress?: (pct: number) => void;
    skipCompression?: boolean;
  }
): Promise<{
  ok: boolean;
  url?: string;
  originalName?: string;
  error?: string;
  compression?: CompressionResult;
}> {
  let finalFile = file;
  let compression: CompressionResult = {
    file,
    originalBytes: file.size,
    compressedBytes: file.size,
    wasCompressed: false,
    savedPercent: 0,
  };

  if (!callbacks?.skipCompression) {
    if (file.type.startsWith("image/")) {
      callbacks?.onStatus?.(`Compressing photo ${file.name} (${formatBytes(file.size)})…`);
      compression = await compressImageFile(file);
      finalFile = compression.file;
    } else if (file.type.startsWith("video/") && file.size > 8 * 1024 * 1024) {
      callbacks?.onStatus?.(`Compressing video ${file.name} (${formatBytes(file.size)}) to 720p…`);
      compression = await compressVideoFile(file, callbacks?.onProgress);
      finalFile = compression.file;
    }
  }

  const savedLabel = compression.wasCompressed
    ? ` (${formatBytes(compression.originalBytes)} → ${formatBytes(compression.compressedBytes)}, saved ${compression.savedPercent}%)`
    : ` (${formatBytes(finalFile.size)})`;

  callbacks?.onStatus?.(`Uploading ${finalFile.name}${savedLabel}…`);

  const fd = new FormData();
  fd.append("file", finalFile);
  fd.append("category", category);

  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json();

  if (!res.ok || !data.url) {
    return { ok: false, error: data.error || "Upload failed.", compression };
  }

  return {
    ok: true,
    url: data.url,
    originalName: data.originalName || finalFile.name,
    compression,
  };
}
