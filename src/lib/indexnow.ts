import { SITE } from "@/lib/site";

export const INDEXNOW_KEY = "8f4e2a91c3d74b6892e15a04f7c2b3d9";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

export function getIndexNowKeyLocation(baseUrl = SITE.url): string {
  return `${baseUrl.replace(/\/+$/, "")}/${INDEXNOW_KEY}.txt`;
}

export async function submitUrlsToIndexNow(urls: string[]): Promise<{
  ok: boolean;
  status: number;
  submittedCount: number;
  endpoint: string;
  body?: string;
  error?: string;
}> {
  const canonicalHost = new URL(SITE.url).host;
  const cleanedUrls = Array.from(
    new Set(
      urls
        .map((u) => u.trim())
        .filter((u) => u.startsWith(`https://${canonicalHost}`) || u.startsWith(`http://${canonicalHost}`))
    )
  ).slice(0, 10000);

  if (cleanedUrls.length === 0) {
    return {
      ok: false,
      status: 400,
      submittedCount: 0,
      endpoint: INDEXNOW_ENDPOINT,
      error: "No valid canonical URLs provided for IndexNow submission.",
    };
  }

  const payload = {
    host: canonicalHost,
    key: INDEXNOW_KEY,
    keyLocation: getIndexNowKeyLocation(),
    urlList: cleanedUrls,
  };

  try {
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });
    const text = await res.text().catch(() => "");
    return {
      ok: res.status === 200 || res.status === 202,
      status: res.status,
      submittedCount: cleanedUrls.length,
      endpoint: INDEXNOW_ENDPOINT,
      body: text,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      submittedCount: cleanedUrls.length,
      endpoint: INDEXNOW_ENDPOINT,
      error: err instanceof Error ? err.message : "Network error submitting to IndexNow",
    };
  }
}
