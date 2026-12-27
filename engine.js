// The dots. Every concept only says where each of the 1,400 dots belongs and what color it is; they travel there by themselves.
const N = 1400, $ = (i) => document.getElementById(i), cv = $('c'), g = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Repeatable randomness, so a view looks the same each time until you ask for a new draw.
let seed = 7;
const U = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const Z = () => Math.sqrt(-2 * Math.log(1 - U())) * Math.cos(2 * Math.PI * U());
const arr = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;

const X = new Float32Array(N), Y = new Float32Array(N), TX = new Float32Array(N), TY = new Float32Array(N), C = new Float32Array(N * 3), TC = new Float32Array(N * 3), speed = arr(N, () => 0.05 + 0.09 * U());
/* Teal is brighter than pink, so the two stay apart for color-blind readers and in gray. scripts/colors.mjs checks every pair. */
const TEAL = [92, 222, 214], CREAM = [255, 240, 207], ROSE = [242, 88, 134], VIOLET = [150, 120, 232], DARK = [34, 25, 44];
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), ramp = (t) => ((t = clamp(t)) < 0.5 ? mix(TEAL, CREAM, t * 2) : mix(CREAM, ROSE, t * 2 - 1));
/* For amounts, from few to many: every step is brighter than the one before. */
const HEAT = [DARK, [92, 62, 148], [226, 82, 140], [255, 196, 186]], heat = (t) => { t = clamp(t) * 3; const i = Math.min(2, Math.floor(t)); return mix(HEAT[i], HEAT[i + 1], t - i); };
/* Small white dots with a dark edge, so they show on bright and dark spots. */
const pins = (p, r, a) => { for (const q of p) { const x = px(q[0]), y = py(q[1]); g.globalAlpha = a; g.fillStyle = '#17101f'; g.beginPath(); g.arc(x, y, r + 1.1, 0, 6.3); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); } };

let W = 0, H = 0, pad = 0;
let over = () => {}; // lines drawn on top of the dots
let live = null; // runs every frame, for views that keep moving
let cur = null; // the concept on screen
let shown = N, blind = false, hold = false, guiding = false; // set by the step on screen: dots visible, truth hidden, wanderers waiting
const A = new Float32Array(N); // how visible each dot is
const own = new Uint8Array(N); // 1 while a dot is moved by something else, such as falling
let mine = 0; // the first dots that are the person's own, kept bright and larger so they never blend into simulated ones
let zoom = 1, zoomT = null; // dot size, and a size to hold instead of the usual one
const px = (x) => pad + x * (W - 2 * pad), py = (y) => H - 26 - y * (H - 52);
const put = (i, x, y, c) => { TX[i] = px(x); TY[i] = py(y); TC.set(c, i * 3); };
const line = (pts, c = '#f6eef3', w = 1.5, a = 0.8) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.globalAlpha = 1; };

// Stacks dots into a histogram of values from 0 to 1. Returns the pixel height of a density, on the same scale.
/* A short label on the picture, kept inside its edges. */
const note = (t, x, y, a = 1, c = '#f6eef3') => { g.globalAlpha = a; g.fillStyle = c; g.font = '500 15px Figtree, system-ui, sans-serif'; const w = g.measureText(t).width / 2; g.textAlign = 'center'; g.fillText(t, clamp(x, w + 6, W - w - 6), y); g.globalAlpha = 1; };
/* Says what the picture's directions mean: left, right, top and bottom. */
const ends = (l, r, top, low) => { line([[px(0), H - 25], [px(1), H - 25]], '#f6eef3', 1, 0.35); note(l, px(0), H - 8, 0.75); note(r, px(1), H - 8, 0.75); if (top) note(top, px(0), 18, 0.75); if (low) note(low, px(0), H - 34, 0.75); };
function stack(v, color) {
  const B = 64, count = new Uint16Array(B), k = new Uint16Array(N), bin = v.map((x) => clamp(Math.floor(x * B), 0, B - 1));
  v.forEach((x, i) => { if (x >= 0 && x <= 1) k[i] = count[bin[i]]++; });
  const step = Math.min(6, (H - 60) / Math.max(...count));
  v.forEach((x, i) => { const out = x < 0 || x > 1; TX[i] = out ? (x < 0 ? -40 : W + 40) : px((bin[i] + 0.5) / B); TY[i] = H - 26 - (out ? 0 : (k[i] + 0.5) * step); TC.set(color(i), i * 3); });
  const h = (d) => (N / B) * d * step; h.out = [v.filter((x) => x < 0).length, v.filter((x) => x > 1).length]; return h;
}
// Counts dots a pile could not fit, at the edge they left by (pages whose data can spill past the axis).
const edges = (h) => { if (!h?.out) return; const [lo, hi] = h.out; if (lo) note(`◀ ${lo.toLocaleString()} off the scale`, px(0), 52, 0.85); if (hi) note(`${hi.toLocaleString()} off the scale ▶`, px(1), 52, 0.85); };
const curve = (f, h) => line(arr(161, (i) => [px(i / 160), H - 26 - h(f(i / 160))]), '#f6eef3', 1.5, 0.9);
const bell = (m, s) => (x) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));

// Controls. label(value) writes the slider's caption.
function slider(label, min, max, step, val, f) {
  const l = document.createElement('label'), t = document.createTextNode(label(val)), r = document.createElement('input');
  Object.assign(r, { type: 'range', min, max, step, id: 's' }); r.value = val;
  r.oninput = () => { t.data = label(+r.value); f(+r.value); };
  r.onpointerdown = () => mark(null); r.quiet = (v) => { r.value = v; t.data = label(v); }; r.show = (text) => { t.data = text ?? label(+r.value); };
  l.append(t, r); $('ctl').append(l); return r;
}
const btn = (text, f, pressed) => { const b = document.createElement('button'); b.textContent = text; b.onclick = () => f(b); if (pressed != null) b.setAttribute('aria-pressed', pressed); $('ctl').append(b); return b; };
/* Grammar for numbers filled into text: “an 8%”, “1 person”, “None of”. */
/* Commas in counts of 1,000 or more, in text only (never inside a tag), leaving years ("in 1936") and decimals alone. */
const commas = (t) => t.replace(/(<[^>]*>)|(?<![\d.,])\d{4,}(?!\d)/g, (m, tag, at, all) => { if (tag) return m; const y = +m; if (m.length === 4 && y >= 1800 && y < 2100 && /(?:\b(?:[Ii]n|since|by|until|from|year)|\() ?$/.test(all.slice(Math.max(0, at - 7), at))) return m; return m.replace(/\B(?=(\d{3})+$)/g, ','); });
const tidy = (t) => commas(String(t)).replace(/\b([Aa]) (?=(?:<[^>]+>)*(?:8|11(?![\d.])|18(?![\d.])|1[18],\d))/g, '$1n ').replace(/(?<![\d.,−-])\b1 (people|tails|heads|tests|blocks|counties|trees|days)\b/g, (m, w) => `1 ${({ people: 'person', tails: 'tail', heads: 'head', tests: 'test', blocks: 'block', counties: 'county', trees: 'tree', days: 'day' })[w]}`).replace(/\bOnly 0 of\b/g, 'None of');
/* Names the dot while a page shows real data, and gives the step’s own caption back afterward. */
const realDot = (on, fallback, t = 'One dot is one eruption', aria = 'Each dot is one of 272 real eruptions of the Old Faithful geyser in Yellowstone. Dots farther right had longer eruptions; dots farther up had a longer wait until the next eruption.') => { const e = $('dot'); if (on) e.textContent = t; else if (e.textContent === t) e.textContent = fallback;
  /* the picture's description for screen readers follows the data too */
  const c = $('c'); if (on) { if (!c.dataset.key) c.dataset.key = c.getAttribute('aria-label') || ''; c.setAttribute('aria-label', aria); } else if (c.dataset.key != null) { c.setAttribute('aria-label', c.dataset.key); delete c.dataset.key; } };
const say = (t) => { t = tidy(t); if ($('read').textContent !== t) $('read').textContent = t; };
const mark = (b) => { for (const e of $('beats').children) e.setAttribute('aria-pressed', e === b); };

function size() {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
  W = r.width; H = r.height; pad = Math.max(18, W * 0.05); cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); cur?.draw?.();
}
let clock = 0, hollow = false; try { hollow = localStorage.getItem('rings') === '1'; } catch {} // rings: pink dots drawn hollow, a second cue beside color
const dotSize = () => clamp(Math.min(W, H) / 210, 1.5, 2.7);
function tick() {
  clock += 0.016; zoom += ((zoomT ?? (shown === 1 ? 5 : shown < 25 ? 2.6 : cur?.id === 'interval' && shown <= 80 ? 2 : 1)) - zoom) * (still ? 1 : 0.08);
  live?.(); g.clearRect(0, 0, W, H);
  const R = dotSize();
  for (let i = 0; i < N; i++) { const s = still ? 1 : speed[i]; const dx = TX[i] - X[i], dy = TY[i] - Y[i], arc = still ? 0 : 0.45; if (!own[i]) { X[i] += (dx - dy * arc) * s; Y[i] += (dy + dx * arc) * s; } for (let k = i * 3; k < i * 3 + 3; k++) C[k] += (TC[k] - C[k]) * 0.08; A[i] += ((i < shown ? 1 : 0) - A[i]) * (still ? 1 : 0.03 + speed[i] / 2); }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i++) {
    if (A[i] < 0.02) continue;
    const big = zoom, sway = still || own[i] ? 0 : 0.7, x = X[i] + sway * Math.sin(clock + i * 2.4), y = Y[i] + sway * Math.cos(clock * 0.8 + i * 1.7); // a handful of dots is drawn larger, so it can be seen
    g.fillStyle = `rgb(${C[i * 3] | 0},${C[i * 3 + 1] | 0},${C[i * 3 + 2] | 0})`;
    g.globalAlpha = 0.07 * A[i]; g.beginPath(); g.arc(x, y, R * big * 2.6, 0, 6.3); g.fill();
    g.globalAlpha = 0.5 * A[i]; g.beginPath(); if (hollow && C[i * 3] - C[i * 3 + 1] > 90) { g.strokeStyle = g.fillStyle; g.lineWidth = Math.max(1, R * big * 0.55); g.arc(x, y, R * big * 1.05, 0, 6.3); g.stroke(); } else { g.arc(x, y, R * big, 0, 6.3); g.fill(); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  for (let i = 0; i < Math.min(mine, shown); i++) { const y = Math.min(Y[i], H - 26 - R * 1.9); g.fillStyle = '#17101f'; g.beginPath(); g.arc(X[i], y, R * 2.7, 0, 6.3); g.fill(); g.fillStyle = '#f8648f'; g.beginPath(); g.arc(X[i], y, R * 1.9, 0, 6.3); g.fill(); }
  over(); requestAnimationFrame(tick);
}
