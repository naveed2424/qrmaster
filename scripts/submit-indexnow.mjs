import fs from 'node:fs';
import path from 'node:path';

const HOST = '2qrcode.com';
const KEY = 'a9f4c2e8b1d073654e8a9c2f8b1d0736';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const sitemapPath = path.resolve('public/sitemap.xml');
const xml = fs.readFileSync(sitemapPath, 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
  m[1].replace(/&amp;/g, '&').trim()
);

if (urls.length === 0) {
  console.error('No URLs found in public/sitemap.xml');
  process.exit(1);
}

console.log(`Submitting ${urls.length} URLs to IndexNow (${ENDPOINT})...`);

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  }),
});

const body = await res.text();
console.log(`IndexNow HTTP ${res.status}: ${body || '(empty response)'}`);
if (!res.ok) {
  process.exit(1);
}
