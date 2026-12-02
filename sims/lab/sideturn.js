// Every bot side-turn (Brief 037-2): the work (positions scored) and the time (milliseconds) of each side-turn, kept per
// game as a small histogram so the merge step can give the median, the 95th percentile and the worst over all of a
// run's side-turns, and so Trends can judge them.
//
// Storage: fixed log-spaced buckets, 16 per doubling (each bucket 4.4% wide). A game's histogram is one short text cell:
// "index:count" pairs separated by spaces, lowest first (for example "52:3 53:1 160:2"); a side-turn of 0 is bucket "z".
// Bucket i holds values v with floor(16 * log2(v)) = i; its value is read back as the middle of the bucket (geometric),
// so a median or 95th percentile read from buckets is within 2.2% of the exact one (positions under about 23 are
// exact: no two whole numbers share a bucket there). The worst side-turn is exact: the timing measure's own maximum.
// No randomness, no game state: it only counts.
"use strict";

const PER_DOUBLING = 16;

/** The bucket of one side-turn's value ("z" for 0 or less). */
function bucket(v) { return v > 0 ? String(Math.floor(PER_DOUBLING * Math.log2(v) + 1e-9)) : "z"; }
/** The value a bucket stands for: the geometric middle (0 for "z"). */
function valueOf(b) { return b === "z" ? 0 : Math.pow(2, (Number(b) + 0.5) / PER_DOUBLING); }
const order = (a, b) => (a === "z" ? -Infinity : Number(a)) - (b === "z" ? -Infinity : Number(b));

/** One game's side-turn values → its text cell. */
function encode(values) {
  const m = new Map();
  for (const v of values) { const b = bucket(v); m.set(b, (m.get(b) || 0) + 1); }
  return [...m.keys()].sort(order).map((b) => `${b}:${m.get(b)}`).join(" ");
}
/** A text cell → Map bucket → count (an empty or missing cell gives an empty map). */
function decode(cell) {
  const m = new Map();
  for (const p of String(cell == null ? "" : cell).trim().split(/\s+/)) {
    const k = /^(z|-?\d+):(\d+)$/.exec(p);
    if (k) m.set(k[1], (m.get(k[1]) || 0) + Number(k[2]));
  }
  return m;
}
/** Several histograms (Maps or cells) added together. */
function sum(list) {
  const m = new Map();
  for (const x of list) for (const [b, c] of (x instanceof Map ? x : decode(x))) m.set(b, (m.get(b) || 0) + c);
  return m;
}
function count(m) { let n = 0; for (const c of m.values()) n += c; return n; }
/** The p-th quantile (0..1) of a histogram, nearest rank: the value of the bucket holding the ceil(p * n)-th side-turn.
    null for an empty histogram. */
function quantile(m, p) {
  const n = count(m);
  if (!n) return null;
  const rank = Math.max(1, Math.ceil(p * n));
  let seen = 0;
  for (const b of [...m.keys()].sort(order)) { seen += m.get(b); if (seen >= rank) return valueOf(b); }
  return null;
}
/** The standard error of a quantile read from per-game histograms (games are the independent units; side-turns within a
    game are not): delta method, SE(q) ≈ SE(share of side-turns at or under q) / density at q, the share's error taken
    over games (a ratio estimator), the density from the pooled histogram over ±2 buckets. null when it can't be read. */
function quantileSE(games, p) {
  const ms = games.map((g) => (g instanceof Map ? g : decode(g))).filter((g) => count(g));
  if (ms.length < 2) return null;
  const all = sum(ms), N = count(all), q = quantile(all, p);
  if (q == null || q <= 0) return null;
  const qb = Number(bucket(q));
  const under = (g) => { let a = 0; for (const [b, c] of g) if (b === "z" || Number(b) <= qb) a += c; return a; };
  const share = ms.reduce((s, g) => s + under(g), 0) / N;
  let v = 0;
  for (const g of ms) v += Math.pow(under(g) - share * count(g), 2);
  const seShare = Math.sqrt(v * ms.length / (ms.length - 1)) / N;
  // Density near q: side-turns in the 5 buckets around it, over their width in value.
  let near = 0;
  for (let b = qb - 2; b <= qb + 2; b++) near += all.get(String(b)) || 0;
  const width = Math.pow(2, (qb + 3) / PER_DOUBLING) - Math.pow(2, (qb - 2) / PER_DOUBLING);
  const dens = near / N / width;
  return dens > 0 ? seShare / dens : null;
}

module.exports = { PER_DOUBLING, bucket, valueOf, encode, decode, sum, count, quantile, quantileSE };
