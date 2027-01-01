/**
 * Pre-renders every share page and Open Graph card, so the site stays
 * fully static: no serverless functions, no runtime dependencies.
 *
 *   cd tools && npm i && npm run build
 *
 * Writes ../r/<code>.html and ../og/<code>.png for all 576 combinations.
 */
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { result, card } from './render.mjs';

const SITE = 'https://horoscope-2027-eight.vercel.app';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const page = r => {
  const img = `${SITE}/og/${r.code}.png`;
  const app = '/?from=friend';   // the card shows their result; the visitor starts their own
  const title = `อันดับ ${r.rank} จาก 576 · ${r.sign} × ${r.zod} × กรุ๊ป ${r.blood}`;
  const desc = `${r.tier} — ${r.band} · มาลองดูดวงปี 2027 ของคุณบ้าง`;
  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ดูดวง 2027">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta property="og:url" content="${SITE}/r/${r.code}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
<meta name="theme-color" content="#22262f">
<link rel="canonical" href="${SITE}/r/${r.code}">
<script>location.replace(${JSON.stringify(app)});</script>
<noscript><meta http-equiv="refresh" content="0; url=${app}"></noscript>
<style>
body{background:#22262f;color:#d9dde6;font-family:"Sarabun","Noto Sans Thai","Tahoma",sans-serif;
 display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px;line-height:1.9}
img{max-width:min(520px,92vw);border-radius:8px;display:block;margin:0 auto 18px}
a{color:#eef1f7}
</style>
</head>
<body>
<div>
  <img src="${img}" alt="${esc(title)}">
  <p>กำลังเปิดหน้าดูดวง… <a href="${app}">แตะที่นี่ถ้าไม่เด้งเอง</a></p>
</div>
</body>
</html>`;
};

for (const dir of ['r', 'og']) {
  rmSync(path.join(root, dir), { recursive: true, force: true });
  mkdirSync(path.join(root, dir), { recursive: true });
}

let bytes = 0;
for (let rank = 1; rank <= 576; rank++) {
  const r = result(rank);
  const png = await sharp(card(r)).png({ palette: true, colors: 64, effort: 10 }).toBuffer();
  writeFileSync(path.join(root, 'og', `${r.code}.png`), png);
  writeFileSync(path.join(root, 'r', `${r.code}.html`), page(r));
  bytes += png.length;
  if (rank % 96 === 0) console.log(`  ${rank}/576`);
}
console.log(`done — 576 cards, ${(bytes / 1048576).toFixed(1)} MB of PNG`);
