const data = require('../data.json');

const CODE = /^s(\d{1,2})z(\d{1,2})b(\d)$/;

/** "s4z5b0" -> {s,z,b,rank,tier,desc,pct,band} or null */
function parse(code) {
  const m = CODE.exec(String(code || ''));
  if (!m) return null;
  const s = +m[1], z = +m[2], b = +m[3];
  if (s > 11 || z > 11 || b > 3) return null;

  const i = data.order.findIndex(o => o[0] === s && o[1] === z && o[2] === b);
  if (i < 0) return null;
  const rank = i + 1;

  const T = data.tiers.find(t => rank >= t[0] && rank <= t[1]);
  const desc = data.special[rank] || (T[4]
    ? `${T[3]} ${data.trait[s]}ของคุณจะถูกดึงออกมาใช้ผ่าน${data.phrase[z]} ${data.good[b]}`
    : `${T[3]} ปีนี้${data.trait[s]}อาจถูกทดสอบผ่าน${data.phrase[z]} ${data.warn[b]}`);

  const pct = Math.max(1, Math.ceil(rank / 576 * 100));
  return {
    s, z, b, rank, pct,
    tier: T[2],
    desc,
    band: pct <= 50 ? `ท็อป ${pct}% ของทั้งหมด` : `ท้ายตาราง ${101 - pct}%`,
    sign: data.signs[s].th,
    zod: 'ปี' + data.zods[z].th,
    blood: data.bloods[b],
  };
}

/* rank colour ramp: 1% buckets, green (top) -> yellow-orange -> red */
function ramp(t) {
  if (t < .5) { const u = t / .5; return [142 - 102 * u, 52 + 30 * u, 52 + 4 * u]; }
  const u = (t - .5) / .5; return [40 - 36 * u, 82 - 14 * u, 56 - 3 * u];
}
function rankColor(pct, alpha) {
  const [h, s, l] = ramp((Math.min(100, Math.max(1, pct)) - 1) / 99);
  return `hsla(${h.toFixed(1)},${s.toFixed(0)}%,${l.toFixed(0)}%,${alpha === undefined ? 1 : alpha})`;
}
function rankTint(pct, sat, light) {
  const [h] = ramp((Math.min(100, Math.max(1, pct)) - 1) / 99);
  return `hsl(${h.toFixed(1)},${sat}%,${light}%)`;
}

const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const origin = req => {
  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  return 'https://' + host;
};

module.exports = { data, parse, rankColor, rankTint, esc, origin };
