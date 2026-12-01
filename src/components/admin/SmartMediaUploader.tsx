"use client";

import { useState } from "react";
import { compressAndUploadMedia, formatBytes } from "@/lib/media-compress";

interface SmartMediaUploaderProps {
  label?: string;
  value?: string;
  onUploaded: (url: string) => void;
  onStatus?: (msg: string) => void;
  category?: "images" | "videos" | "documents" | "celebrations";
  accept?: string;
  placeholder?: string;
  compact?: boolean;
  allowMultiple?: boolean;
}

export function SmartMediaUploader({
  label,
  value,
  onUploaded,
  onStatus,
  category = "images",
  accept = "image/*,video/mp4,video/webm,video/quicktime",
  placeholder = "/media/... or upload photo/video",
  compact = false,
  allowMultiple = false,
}: SmartMediaUploaderProps) {
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [statsMsg, setStatsMsg] = useState("");
  const [skipCompression, setSkipCompression] = useState(false);

  async function processFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setBusy(true);
    setProgress(null);
    setStatsMsg("");

    try {
      const files = Array.from(fileList);
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const prefix = files.length > 1 ? `[${i + 1}/${files.length}] ` : "";
        const res = await compressAndUploadMedia(f, category, {
          skipCompression,
          onStatus: (m) => {
            setStatsMsg(`${prefix}${m}`);
            onStatus?.(`${prefix}${m}`);
          },
          onProgress: (pct) => setProgress(pct),
        });

        if (res.ok && res.url) {
          onUploaded(res.url);
          const comp = res.compression;
          const msg = comp?.wasCompressed
            ? `Uploaded! Compressed ${formatBytes(comp.originalBytes)} → ${formatBytes(comp.compressedBytes)} (-${comp.savedPercent}%)`
            : `Uploaded ${res.originalName || f.name}`;
          setStatsMsg(msg);
          onStatus?.(msg);
        } else {
          const err = res.error || "Upload failed.";
          setStatsMsg(err);
          onStatus?.(err);
        }
      }
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  const isVideoUrl = Boolean(value && /\.(mp4|webm|mov)(\?.*)?$/i.test(value));
  const isImageUrl = Boolean(value && /\.(jpg|jpeg|png|webp|gif|svg)(\?.*)?$/i.test(value));

  if (compact) {
    return (
      <div className="space-y-1.5">
        {label && <label className="block text-xs font-bold text-teal-900/75">{label}</label>}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value || ""}
            onChange={(e) => onUploaded(e.target.value)}
            placeholder={placeholder}
            className="flex-1 min-w-0 rounded-xl border border-teal-900/15 bg-white px-2.5 py-1.5 text-xs font-mono text-teal-950"
          />
          <label className="shrink-0 cursor-pointer rounded-xl bg-saffron px-3 py-1.5 text-xs font-bold text-white hover:bg-saffron-dark transition shadow-2xs active:scale-95">
            <span>{busy ? (progress !== null ? `${progress}%` : "Working…") : "📤 Upload"}</span>
            <input
              type="file"
              className="hidden"
              accept={accept}
              multiple={allowMultiple}
              disabled={busy}
              onChange={(e) => {
                void processFiles(e.target.files);
                e.currentTarget.value = "";
              }}
            />
          </label>
        </div>
        {statsMsg && <p className="text-[11px] font-medium text-teal-800">{statsMsg}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {label && <label className="block text-xs font-bold text-teal-900/80">{label}</label>}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void processFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-4 text-center transition ${
          dragOver
            ? "border-saffron bg-saffron/10"
            : "border-teal-900/20 bg-cream/40 hover:border-teal-900/35"
        }`}
      >
        <p className="text-xs font-bold text-teal-950">
          {busy ? "Compressing & Uploading…" : "Drag & drop photos or videos here, or click to pick"}
        </p>
        <p className="mt-0.5 text-[11px] text-teal-900/65">
          Photos auto-shrink to fast Web-JPEG (&lt;350 KB). Large videos auto-compress to 720p before upload.
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <label className="cursor-pointer rounded-xl bg-saffron px-4 py-2 text-xs font-bold text-white hover:bg-saffron-dark transition shadow-xs active:scale-95">
            <span>{busy ? "Processing…" : "📁 Choose Photo / Video"}</span>
            <input
              type="file"
              className="hidden"
              accept={accept}
              multiple={allowMultiple}
              disabled={busy}
              onChange={(e) => {
                void processFiles(e.target.files);
                e.currentTarget.value = "";
              }}
            />
          </label>

          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-teal-900/70 cursor-pointer">
            <input
              type="checkbox"
              checked={!skipCompression}
              onChange={(e) => setSkipCompression(!e.target.checked)}
              className="rounded border-teal-900/30"
            />
            <span>Auto-compress before upload</span>
          </label>
        </div>

        {progress !== null && (
          <div className="mt-3 mx-auto max-w-xs">
            <div className="h-2 w-full rounded-full bg-teal-900/15 overflow-hidden">
              <div
                className="h-full bg-saffron transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-[10px] font-bold text-teal-900">{progress}% compressed</p>
          </div>
        )}

        {statsMsg && (
          <p className="mt-2 text-[11px] font-semibold text-emerald-700">{statsMsg}</p>
        )}
      </div>

      {value && (
        <div className="flex items-center gap-3 rounded-xl bg-white p-2 border border-teal-900/10">
          {isImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Media preview" className="h-12 w-16 rounded-lg object-cover border border-teal-900/10" />
          )}
          {isVideoUrl && (
            <video src={value} className="h-12 w-16 rounded-lg object-cover border border-teal-900/10" muted />
          )}
          <input
            type="text"
            value={value}
            onChange={(e) => onUploaded(e.target.value)}
            className="flex-1 min-w-0 text-xs font-mono text-teal-900 bg-transparent outline-none"
          />
        </div>
      )}
    </div>
  );
}
