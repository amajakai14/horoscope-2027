const path = require('node:path');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const { parse, rankColor, rankTint } = require('./_shared.js');

const FONT_DIR = path.join(__dirname, 'fonts');
GlobalFonts.registerFromPath(path.join(FONT_DIR, 'Sarabun_400Regular.ttf'), 'Sarabun');
GlobalFonts.registerFromPath(path.join(FONT_DIR, 'Sarabun_300Light.ttf'), 'SarabunLight');

const W = 1200, H = 630;
const F = (sz, light) => `${sz}px ${light ? 'SarabunLight' : 'Sarabun'}`;

function rng(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }

function wrapTh(ctx, text, maxW) {
  let units;
  try { units = [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text)].map(u => u.segment); }
  catch (e) { units = text.split(''); }
  const lines = []; let cur = '';
  for (const u of units) {
    if (cur && ctx.measureText(cur + u).width > maxW) { lines.push(cur); cur = u; }
    else cur += u;
  }
  if (cur) lines.push(cur);
  return lines;
}

function card(r) {
  const col = rankColor(r.pct);
  const c = createCanvas(W, H), x = c.getContext('2d');

  x.fillStyle = '#22262f'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#2b303b'; x.fillRect(28, 28, W - 56, H - 56);

  const rs = rng(77);
  for (let k = 0; k < 40; k++) {
    x.globalAlpha = .12 + rs() * .22;
    x.beginPath(); x.arc(40 + rs() * (W - 80), 40 + rs() * (H - 80), 1 + rs() * 2, 0, 7);
    x.fillStyle = '#c9cfdb'; x.fill();
  }
  x.globalAlpha = 1; x.textAlign = 'center';

  x.fillStyle = '#8d94a5'; x.font = F(23);
  x.fillText('H O R O S C O P E   2 0 2 7', W / 2, 92);

  /* constellation of the sign */
  const rr = rng(r.s + 3), pts = [], n = 7;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    pts.push([230 + t * 740 + (rr() - .5) * 80, 175 + Math.sin(t * 3.1 + r.s) * 34 + (rr() - .5) * 38]);
  }
  x.strokeStyle = 'rgba(154,162,180,.75)'; x.lineWidth = 1.8;
  x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
  pts.forEach((p, k) => { x.beginPath(); x.arc(p[0], p[1], k === 3 ? 9 : 4, 0, 7); x.fillStyle = '#fff'; x.fill(); });

  /* rank */
  x.textAlign = 'right'; x.fillStyle = col; x.font = F(152, true);
  x.fillText(String(r.rank), W / 2 + 34, 352);
  x.textAlign = 'left'; x.fillStyle = '#6b7285'; x.font = F(32);
  x.fillText('/ 576', W / 2 + 54, 352);

  x.textAlign = 'center';
  x.fillStyle = col; x.font = F(32); x.fillText(r.tier, W / 2, 404);

  /* percentile pill */
  x.font = F(25);
  const bw = x.measureText(r.band).width + 58;
  x.strokeStyle = rankColor(r.pct, .6); x.lineWidth = 2;
  if (x.roundRect) { x.beginPath(); x.roundRect(W / 2 - bw / 2, 428, bw, 50, 25); x.stroke(); }
  x.fillStyle = col; x.fillText(r.band, W / 2, 462);

  /* combo */
  x.fillStyle = '#b9c0cd'; x.font = F(31);
  x.fillText(`${r.sign} × ${r.zod} × กรุ๊ป ${r.blood}`, W / 2, 522);

  /* one line of the reading */
  x.fillStyle = rankTint(r.pct, 20, 78); x.font = F(23);
  const line = wrapTh(x, r.desc, W - 260)[0];
  x.fillText(line + '…', W / 2, 562);

  /* gradient scale */
  const bx = 210, by = 590, bw2 = W - 420, g = Math.max(.008, (576 - r.rank) / 575);
  x.fillStyle = '#353b49'; x.fillRect(bx, by, bw2, 5);
  const grd = x.createLinearGradient(bx, 0, bx + bw2, 0);
  for (let k = 0; k <= 20; k++) grd.addColorStop(k / 20, rankColor(100 - Math.round(k / 20 * 99)));
  x.fillStyle = grd; x.fillRect(bx, by, bw2 * g, 5);

  return c.toBuffer('image/png');
}

module.exports = (req, res) => {
  const r = parse((req.query && req.query.c) || '');
  if (!r) { res.statusCode = 400; return res.end('bad code'); }
  const png = card(r);
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
  res.setHeader('Content-Length', png.length);
  res.end(png);
};
module.exports.card = card;
