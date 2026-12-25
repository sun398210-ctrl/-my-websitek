const HOST = "pdf-converter7.vercel.app";
const SITE_URL = `https://${HOST}`;
const INDEXNOW_KEY = "c58e793386188f70862c448102ad8e28";
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
const BATCH_SIZE = 1000;

async function main() {
  const keyRes = await fetch(KEY_LOCATION, { cache: "no-store" });
  const keyBody = (await keyRes.text()).trim();
  if (!keyRes.ok || keyBody !== INDEXNOW_KEY) {
    throw new Error(
      `IndexNow key verification failed at ${KEY_LOCATION}: HTTP ${keyRes.status}, body length ${keyBody.length}`
    );
  }

  const smRes = await fetch(`${SITE_URL}/sitemap.xml`, { cache: "no-store" });
  if (!smRes.ok) {
    throw new Error(`Failed to fetch sitemap.xml: HTTP ${smRes.status}`);
  }
  const smXml = await smRes.text();
  const urls = Array.from(
    new Set(
      Array.from(smXml.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1].trim()).filter(
        (u) => u.startsWith(`${SITE_URL}/`) || u === SITE_URL
      )
    )
  );

  if (urls.length === 0) {
    throw new Error("No valid URLs extracted from sitemap.xml");
  }

  console.log(`Found ${urls.length} unique URLs in live sitemap.xml.`);

  let submitted = 0;
  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const batch = urls.slice(i, i + BATCH_SIZE);
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: KEY_LOCATION,
        urlList: batch,
      }),
    });

    const bodyText = await res.text().catch(() => "");
    console.log(
      `Batch ${Math.floor(i / BATCH_SIZE) + 1}: sent ${batch.length} URLs -> HTTP ${res.status} ${res.statusText}${bodyText ? ` (${bodyText.slice(0, 120)})` : ""}`
    );

    if (res.status !== 200 && res.status !== 202) {
      throw new Error(`IndexNow submission failed with HTTP ${res.status}`);
    }
    submitted += batch.length;
  }

  console.log(`DONE: Submitted ${submitted} URLs to IndexNow (Bing, Yandex, Seznam, Naver).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
