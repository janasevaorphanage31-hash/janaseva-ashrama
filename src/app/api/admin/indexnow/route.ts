import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { INDEXNOW_KEY, getIndexNowKeyLocation, submitUrlsToIndexNow } from "@/lib/indexnow";
import { SITE } from "@/lib/site";

const ADMIN_ROLES = ["SUPER_ADMIN", "STAFF_ADMIN", "CONTENT_ADMIN"] as const;

export async function GET() {
  const session = await requireAdminApi([...ADMIN_ROLES]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    host: new URL(SITE.url).host,
    key: INDEXNOW_KEY,
    keyLocation: getIndexNowKeyLocation(),
  });
}

export async function POST(req: Request) {
  const session = await requireAdminApi([...ADMIN_ROLES]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  let urls: string[] = Array.isArray(body?.urls) ? body.urls : [];

  if (urls.length === 0) {
    const sitemapUrl = `${SITE.url}/sitemap.xml`;
    const smRes = await fetch(sitemapUrl);
    if (smRes.ok) {
      const xml = await smRes.text();
      urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    }
  }

  const result = await submitUrlsToIndexNow(urls);
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
