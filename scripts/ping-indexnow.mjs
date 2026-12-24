// Submit all live canonical sitemap URLs to IndexNow (Bing / Yandex / Naver / AI Search feeds)
const SITE_URL = "https://www.janasevaashrama.org";
const KEY = "8f4e2a91c3d74b6892e15a04f7c2b3d9";
const KEY_LOCATION = `${SITE_URL}/${KEY}.txt`;

async function run() {
  const smRes = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!smRes.ok) {
    throw new Error(`Failed to fetch sitemap.xml: HTTP ${smRes.status}`);
  }
  const xml = await smRes.text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  console.log(`Found ${urls.length} sitemap URLs. Submitting to IndexNow...`);

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(SITE_URL).host,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: urls,
    }),
  });
  const body = await res.text().catch(() => "");
  console.log(`IndexNow response: HTTP ${res.status} (${urls.length} URLs)${body ? " | " + body : ""}`);
  if (res.status !== 200 && res.status !== 202) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
