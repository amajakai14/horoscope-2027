const { parse, esc, origin } = require('./_shared.js');

module.exports = (req, res) => {
  const code = (req.query && req.query.c) || '';
  const r = parse(code);

  if (!r) {
    res.statusCode = 302;
    res.setHeader('Location', '/');
    return res.end();
  }

  const site = origin(req);
  const img = `${site}/api/og?c=${encodeURIComponent(code)}`;
  const app = `/#${code}`;
  const title = `อันดับ ${r.rank} จาก 576 · ${r.sign} × ${r.zod} × กรุ๊ป ${r.blood}`;
  const desc = `${r.tier} — ${r.band} · มาลองดูดวงปี 2027 ของคุณบ้าง`;

  const html = `<!DOCTYPE html>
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
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title)}">
<meta property="og:url" content="${esc(site)}/r/${esc(code)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<meta name="theme-color" content="#22262f">
<link rel="canonical" href="${esc(site)}/r/${esc(code)}">
<script>location.replace(${JSON.stringify(app)});</script>
<noscript><meta http-equiv="refresh" content="0; url=${esc(app)}"></noscript>
<style>
body{background:#22262f;color:#d9dde6;font-family:"Sarabun","Noto Sans Thai","Tahoma",sans-serif;
 display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px;line-height:1.9}
img{max-width:min(520px,92vw);border-radius:8px;display:block;margin:0 auto 18px}
a{color:#eef1f7}
</style>
</head>
<body>
<div>
  <img src="${esc(img)}" alt="${esc(title)}">
  <p>กำลังเปิดหน้าดูดวง… <a href="${esc(app)}">แตะที่นี่ถ้าไม่เด้งเอง</a></p>
</div>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=86400');
  res.end(html);
};
