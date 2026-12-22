// "Work through the math": a large dialog that builds a page's formula from its parts, one color per part, with the page's own numbers.
// A page opts in by setting V[id].how = { title(), render(state) } and gets a button under The math. Pilot: the confidence interval.

const svg = (h, inner) => `<svg viewBox="0 0 340 ${h}" aria-hidden="true">${inner}</svg>`;
const f1 = (v) => minus((Math.round(v * 10) / 10).toFixed(1)), sgn = (v) => (v < 0 ? `−${f1(-v)}` : `+${f1(v)}`);
const HUE = { c1: '#5cded6', c2: '#ffe2b0', c3: '#ff86a6', c4: '#b9a3ff' };
/* A bracket from a to b at height y: the reach of a number each way from its middle. */
const brace = (a, b, y, c, t) => `<path d="M${a} ${y - 7}V${y}H${b}V${y - 7}M${(a + b) / 2} ${y}v7" fill="none" stroke="${c}" stroke-width="2.4"/><text x="${(a + b) / 2}" y="${y + 22}" fill="${c}" text-anchor="middle" font-size="13" font-weight="600">${t}</text>`;
/* Ratings stacked in little columns along a 0 to 100 line, the way the page draws them. */
const pile = (r, X, base) => { const seen = {}; return r.map((v) => { const b = Math.round(v / 2.5), k = (seen[b] = (seen[b] ?? -1) + 1); return `<circle cx="${X(b * 2.5)}" cy="${base - 4 - k * 7}" r="3" fill="#ece0f0" opacity="0.85"/>`; }).join(''); };
const axis = (X, y) => `<path d="M20 ${y}H320" stroke="#85748f"/>${arr(11, (i) => i * 10).filter((t) => X(t) > 21 && X(t) < 319).map((t) => `<text x="${X(t)}" y="${y + 15}" fill="#bdafbd" text-anchor="middle" font-size="12">${t}</text>`).join('')}`;

V.interval.how = {
  title: (s) => `How the ${s.pc}% range is worked out`,
  start: () => ({ n: 40, pc: V.interval.test.pc }),
  render(s) {
    const r = V.interval.test.first, m = mean(r), sd = Math.sqrt(r.reduce((a, v) => a + (v - m) ** 2, 0) / (r.length - 1)), Zs = { 50: 0.674, 80: 1.282, 90: 1.645, 95: 1.96, 99: 2.576 }, z = Zs[s.pc], root = Math.sqrt(s.n), se = sd / root, reach = z * se, lo = m - reach, hi = m + reach, a0 = Math.max(0, Math.min(m - 35, 30)), b0 = Math.min(100, a0 + 70), X = (v) => 20 + (300 * (clamp(v, a0, b0) - a0)) / (b0 - a0), same = s.n === 40;
    const tok = (c, v, t) => `<button class="tok ${c}" data-to="${c}">${v}<small>${t}</small></button>`, pick = (key, opts, fmt) => opts.map((o) => `<button data-${key}="${o}" aria-pressed="${s[key] === o}">${fmt(o)}</button>`).join('');
    const bell = (() => { const U0 = (u) => 170 + u * 44, Y0 = (u) => 96 - 74 * Math.exp((-u * u) / 2), pts = (a, b) => arr(81, (i) => { const u = a + ((b - a) * i) / 80; return `${U0(u).toFixed(1)} ${Y0(u).toFixed(1)}`; });
      return `<path d="M${U0(-z)} 96L${pts(-z, z).join('L')}L${U0(z)} 96Z" fill="${HUE.c4}" opacity="0.4"/><path d="M${pts(-3.6, 3.6).join('L')}" fill="none" stroke="#f6eef3" stroke-width="2"/><path d="M${U0(-3.6)} 96H${U0(3.6)}" stroke="#85748f"/>`
        + `<text x="170" y="74" fill="#fff" text-anchor="middle" font-size="15" font-weight="700">${s.pc}%</text>${[-z, z].map((u) => `<path d="M${U0(u)} 96v6" stroke="${HUE.c4}" stroke-width="2"/><text x="${U0(u)}" y="116" fill="${HUE.c4}" text-anchor="middle" font-size="13" font-weight="600">${u < 0 ? '−' : '+'}${z} wobbles</text>`).join('')}<text x="170" y="116" fill="#bdafbd" text-anchor="middle" font-size="12">truth</text>`; })();
    const d3 = r.slice(0, 3).map((v) => sgn(v - m)).join(', ');
    return `<p>The range for the first 40 viewers is built from four numbers. Each color is one of the four. Tap a number to jump to its part.</p>
      <div class="eq">${tok('c1', f1(m), 'average')}<span class="op">±</span>${tok('c4', z, 'reach')}<span class="op">×</span>${tok('c2', f1(sd), 'spread')}<span class="op">÷</span>${tok('c3', `√${s.n}`, 'viewers')}</div>
      <p class="res">= ${f1(m)} ± ${f1(reach)}, so from <b>${f1(lo)}</b> to <b>${f1(hi)}</b></p>
      <div class="try"><span>Try other numbers. The average and spread stay the same.</span>${pick('n', [10, 40, 160], (o) => `${o} viewers`)}</div>
      <div class="try">${pick('pc', [80, 95, 99], (o) => `${o}%`)}</div>
      <section class="card c1" id="h-c1" style="border-color:${HUE.c1}"><h3 style="color:${HUE.c1}">1 · The average</h3><p>Add up the 40 ratings and divide by 40.</p><p class="calc">${many(Math.round(m * 40))} ÷ 40 = <span class="c1">${f1(m)}</span></p>
        ${svg(86, `${pile(r, X, 62)}<path d="M${X(m)} 8V62" stroke="${HUE.c1}" stroke-width="2.6"/><text x="${X(m) + 6}" y="16" fill="${HUE.c1}" font-size="13" font-weight="600">${f1(m)}</text>${axis(X, 66)}`)}<p>Each dot is one viewer’s rating, out of 100.</p></section>
      <section class="card c2" id="h-c2" style="border-color:${HUE.c2}"><h3 style="color:${HUE.c2}">2 · The spread</h3><p>How far is a typical rating from the average? Here, about ${f1(sd)} points either way.</p>
        ${svg(104, `${pile(r, X, 50)}<path d="M${X(m)} 4V50" stroke="${HUE.c1}" stroke-width="1.6" opacity="0.7"/>${axis(X, 54)}${brace(X(m - sd), X(m + sd), 82, HUE.c2, `typical distance: ${f1(sd)}`)}`)}
        <p>The distances from ${f1(m)} start ${d3}, and 37 more. Square each distance, add the squares, divide by 39 (one less than 40, a small correction), and take the square root.</p><p class="calc">typical distance = <span class="c2">${f1(sd)}</span></p></section>
      <section class="card c3" id="h-c3" style="border-color:${HUE.c3}"><h3 style="color:${HUE.c3}">3 · How much an average wobbles</h3><p>One rating can easily be ${f1(sd)} points off. An average of ${s.n} ratings is off by much less, because high and low ratings cancel out.</p>
        ${svg(118, `${brace(X(m - sd), X(m + sd), 26, HUE.c2, `one rating: ${f1(sd)} either way`)}${brace(X(m - se), X(m + se), 80, HUE.c3, `an average of ${s.n}: ${f1(se)} either way`)}`)}
        <p class="calc"><span class="c2">${f1(sd)}</span> ÷ <span class="c3">√${s.n}</span> = ${f1(sd)} ÷ ${root.toFixed(2)} = <span class="c3">${f1(se)}</span></p><p>Why the square root? Canceling is slow: 4 times as many viewers only halves the wobble. Try 10, 40, and 160 viewers above.</p></section>
      <section class="card c4" id="h-c4" style="border-color:${HUE.c4}"><h3 style="color:${HUE.c4}">4 · How far to reach</h3><p>Imagine asking ${s.n} new viewers again and again. Their averages pile up in a bell shape around the truth, the average for all viewers.</p>
        ${svg(122, bell)}<p>${s.pc}% of those averages land within ${z} wobbles of the truth. So reach ${z} wobbles each way.</p><p class="calc"><span class="c4">${z}</span> × <span class="c3">${f1(se)}</span> = ${f1(reach)}</p></section>
      <section class="card c5" id="h-c5"><h3>5 · The range</h3><p>Go ${f1(reach)} below and above the average.</p><p class="calc"><span class="c1">${f1(m)}</span> − ${f1(reach)} = ${f1(lo)} and <span class="c1">${f1(m)}</span> + ${f1(reach)} = ${f1(hi)}</p>
        ${svg(74, `<rect x="${X(lo)}" y="22" width="${Math.max(3, X(hi) - X(lo))}" height="12" rx="6" fill="${HUE.c4}" opacity="0.85"/><path d="M${X(m)} 14V42" stroke="${HUE.c1}" stroke-width="2.6"/><text x="${X(lo) - 4}" y="14" fill="#f6eef3" text-anchor="end" font-size="13">${f1(lo)}</text><text x="${X(hi) + 4}" y="14" fill="#f6eef3" font-size="13">${f1(hi)}</text>${axis(X, 52)}`)}
        <p>The flip that makes the range work: if the average is within ${f1(reach)} of the truth, the truth is within ${f1(reach)} of the average. That happens for ${s.pc}% of groups of viewers, so ${s.pc}% of ranges built this way include the truth.</p>
        ${same ? `<p>Rounded, the range is ${Math.round(lo)} to ${Math.round(hi)}, as on the page.</p>` : `<p>The page asked 40 viewers. With ${s.n}, the range would be ${f1(hi - lo)} points wide instead of ${f1(2 * z * sd / Math.sqrt(40))}.</p>`}</section>`;
  },
};

/* Opening, redrawing and closing the dialog. */
let howState = null;
const howDraw = () => { $('howT').textContent = cur.how.title(howState); $('howBody').innerHTML = cur.how.render(howState); };
function howOpen() { howState = cur.how.start(); howDraw(); $('howBox').hidden = false; $('howBox').querySelector('.sheet').scrollTop = 0; document.body.style.overflow = 'hidden'; $('howClose').focus(); }
function howShut() { if ($('howBox').hidden) return; $('howBox').hidden = true; document.body.style.overflow = ''; $('how').focus({ preventScroll: true }); }
$('how').onclick = howOpen; $('howClose').onclick = howShut; $('howDone').onclick = howShut;
$('howBox').addEventListener('click', (e) => { if (e.target === $('howBox')) return howShut(); const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.to) { $(`h-${b.dataset.to}`).scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); return; }
  for (const k of ['n', 'pc']) if (b.dataset[k]) { howState[k] = +b.dataset[k]; const y = $('howBox').querySelector('.sheet').scrollTop; howDraw(); $('howBox').querySelector('.sheet').scrollTop = y; } });
addEventListener('keydown', (e) => { if (e.key === 'Escape') howShut(); });
$('how').hidden = !cur?.how; // the first page opened before this file loaded
