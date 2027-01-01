import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
export const data = JSON.parse(readFileSync(path.join(here, '..', 'data.json'), 'utf8'));

GlobalFonts.registerFromPath(path.join(here, 'fonts', 'Sarabun_400Regular.ttf'), 'Sarabun');
GlobalFonts.registerFromPath(path.join(here, 'fonts', 'Sarabun_300Light.ttf'), 'SarabunLight');

export const codeOf = (s, z, b) => `s${s}z${z}b${b}`;

/** rank (1-based) -> everything the card and the meta tags need */
export function result(rank) {
  const [s, z, b] = data.order[rank - 1];
  const T = data.tiers.find(t => rank >= t[0] && rank <= t[1]);
  const desc = data.special[rank] || (T[4]
    ? `${T[3]} ${data.trait[s]}ของคุณจะถูกดึงออกมาใช้ผ่าน${data.phrase[z]} ${data.good[b]}`
    : `${T[3]} ปีนี้${data.trait[s]}อาจถูกทดสอบผ่าน${data.phrase[z]} ${data.warn[b]}`);
  const pct = Math.max(1, Math.ceil(rank / 576 * 100));
  return {
    rank, s, z, b, pct, desc,
    code: codeOf(s, z, b),
    tier: T[2],
    band: pct <= 50 ? `ท็อป ${pct}% ของทั้งหมด` : `ท้ายตาราง ${101 - pct}%`,
    sign: data.signs[s].th,
    zod: 'ปี' + data.zods[z].th,
    blood: data.bloods[b],
  };
}

function ramp(t) {
  if (t < .5) { const u = t / .5; return [142 - 102 * u, 52 + 30 * u, 52 + 4 * u]; }
  const u = (t - .5) / .5; return [40 - 36 * u, 82 - 14 * u, 56 - 3 * u];
}
export const rankColor = (pct, a) => {
  const [h, s, l] = ramp((Math.min(100, Math.max(1, pct)) - 1) / 99);
  return `hsla(${h.toFixed(1)},${s.toFixed(0)}%,${l.toFixed(0)}%,${a === undefined ? 1 : a})`;
};
const rankTint = (pct, sat, light) => {
  const [h] = ramp((Math.min(100, Math.max(1, pct)) - 1) / 99);
  return `hsl(${h.toFixed(1)},${sat}%,${light}%)`;
};

const rng = seed => { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };

function wrapTh(ctx, text, maxW) {
  let units;
  try { units = [...new Intl.Segmenter('th', { granularity: 'word' }).segment(text)].map(u => u.segment); }
  catch { units = text.split(''); }
  const lines = []; let cur = '';
  for (const u of units) {
    if (cur && ctx.measureText(cur + u).width > maxW) { lines.push(cur); cur = u; }
    else cur += u;
  }
  if (cur) lines.push(cur);
  return lines;
}

const W = 1200, H = 630;
const F = (sz, light) => `${sz}px ${light ? 'SarabunLight' : 'Sarabun'}`;

/** the Open Graph card for one result, as a PNG buffer */
export function card(r) {
  const col = rankColor(r.pct);
  const c = createCanvas(W, H), x = c.getContext('2d');

  x.fillStyle = '#22262f'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#2b303b'; x.fillRect(28, 28, W - 56, H - 56);
  x.textAlign = 'center';

  x.fillStyle = '#8d94a5'; x.font = F(23);
  x.fillText('H O R O S C O P E   2 0 2 7', W / 2, 92);

  const rr = rng(r.s + 3), pts = [], n = 7;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    pts.push([230 + t * 740 + (rr() - .5) * 80, 175 + Math.sin(t * 3.1 + r.s) * 34 + (rr() - .5) * 38]);
  }
  x.strokeStyle = 'rgba(154,162,180,.75)'; x.lineWidth = 1.8;
  x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
  pts.forEach((p, k) => { x.beginPath(); x.arc(p[0], p[1], k === 3 ? 9 : 4, 0, 7); x.fillStyle = '#fff'; x.fill(); });

  x.textAlign = 'right'; x.fillStyle = col; x.font = F(152, true);
  x.fillText(String(r.rank), W / 2 + 34, 352);
  x.textAlign = 'left'; x.fillStyle = '#6b7285'; x.font = F(32);
  x.fillText('/ 576', W / 2 + 54, 352);

  x.textAlign = 'center';
  x.fillStyle = col; x.font = F(32); x.fillText(r.tier, W / 2, 404);

  x.font = F(25);
  const bw = x.measureText(r.band).width + 58;
  x.strokeStyle = rankColor(r.pct, .6); x.lineWidth = 2;
  x.beginPath(); x.roundRect(W / 2 - bw / 2, 428, bw, 50, 25); x.stroke();
  x.fillStyle = col; x.fillText(r.band, W / 2, 462);

  x.fillStyle = '#b9c0cd'; x.font = F(31);
  x.fillText(`${r.sign} × ${r.zod} × กรุ๊ป ${r.blood}`, W / 2, 522);

  x.fillStyle = rankTint(r.pct, 20, 78); x.font = F(23);
  x.fillText(wrapTh(x, r.desc, W - 300)[0] + '…', W / 2, 562);

  const bx = 210, by = 590, bw2 = W - 420, g = Math.max(.008, (576 - r.rank) / 575);
  x.fillStyle = '#353b49'; x.fillRect(bx, by, bw2, 5);
  const grd = x.createLinearGradient(bx, 0, bx + bw2, 0);
  for (let k = 0; k <= 20; k++) grd.addColorStop(k / 20, rankColor(100 - Math.round(k / 20 * 99)));
  x.fillStyle = grd; x.fillRect(bx, by, bw2 * g, 5);

  return c.toBuffer('image/png');
}
