// "Work through the math": a large dialog that builds a page's formula from its parts, one color per part, with the page's own numbers.
// A page opts in by setting V[id].how = { title(), render(state) } and gets a button under The math. Pilot: the confidence interval.

const svg = (h, inner) => `<svg viewBox="0 0 340 ${h}" aria-hidden="true">${inner}</svg>`;
const f1 = (v) => minus((Math.round(v * 10) / 10).toFixed(1)), sgn = (v) => (Math.abs(v) < 0.05 ? '0.0' : v < 0 ? `−${f1(-v)}` : `+${f1(v)}`), r1 = (v) => Math.round(v * 10) / 10;
const HUE = { c1: '#5cded6', c2: '#ffe2b0', c3: '#ff86a6', c4: '#b9a3ff' };
/* A bracket from a to b at height y: the reach of a number each way from its middle. */
const brace = (a, b, y, c, t) => `<path d="M${a} ${y - 7}V${y}H${b}V${y - 7}M${(a + b) / 2} ${y}v7" fill="none" stroke="${c}" stroke-width="2.4"/><text x="${(a + b) / 2}" y="${y + 22}" fill="${c}" text-anchor="middle" font-size="13" font-weight="600">${t}</text>`;
/* Ratings stacked in little columns along a 0 to 100 line, the way the page draws them. */
const pile = (r, X, base) => { const seen = {}; return r.map((v) => { const b = Math.round(v / 2.5), k = (seen[b] = (seen[b] ?? -1) + 1); return `<circle cx="${X(b * 2.5)}" cy="${base - 4 - k * 7}" r="3" fill="#ece0f0" opacity="0.85"/>`; }).join(''); };
/* Shared pieces of every dialog: a colored number that jumps to its card, a row of choices, a numbered card, a colored number in a sum. */
const tok = (c, v, t, to = c) => `<button class="tok ${c}" data-to="${to}">${v}<small>${t}</small></button>`;
const choices = (s, key, opts, fmt) => opts.map((o) => `<button data-k="${key}" data-v="${o}" aria-pressed="${s[key] === o}">${fmt(o)}</button>`).join('');
const card = (n, c, title, html) => `<section class="card ${c || 'c5'}" id="h-${n}" style="border-color:${HUE[c] || '#f6eef3'}"><h3 style="color:${HUE[c] || '#f6eef3'}">${n} · ${title}</h3>${html}</section>`;
const paint = (c, t) => `<span class="${c}">${t}</span>`, f0 = (v) => minus(many(Math.round(v)));
const nearest = (opts, v) => opts.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const axis = (X, y) => `<path d="M20 ${y}H320" stroke="#85748f"/>${arr(11, (i) => i * 10).filter((t) => X(t) > 21 && X(t) < 319).map((t) => `<text x="${X(t)}" y="${y + 15}" fill="#bdafbd" text-anchor="middle" font-size="12">${t}</text>`).join('')}`;

V.interval.how = {
  title: (s) => `How the ${s.pc}% range is worked out`,
  start: () => ({ n: 40, pc: V.interval.test.pc }),
  render(s) {
    const r = V.interval.test.first, m = mean(r), sd = Math.sqrt(r.reduce((a, v) => a + (v - m) ** 2, 0) / (r.length - 1)), Zs = { 50: 0.674, 80: 1.282, 90: 1.645, 95: 1.96, 99: 2.576 }, zN = Zs[s.pc], T = { 10: { 50: 0.703, 80: 1.383, 90: 1.833, 95: 2.262, 99: 3.25 }, 40: { 50: 0.681, 80: 1.304, 90: 1.685, 95: 2.023, 99: 2.708 }, 160: { 50: 0.676, 80: 1.287, 90: 1.654, 95: 1.975, 99: 2.607 } }, z = T[s.n][s.pc], root = Math.sqrt(s.n), se = r2(r1(sd) / root), reach = r1(z * se), lo = r1(m) - reach, hi = r1(m) + reach, exLo = m - (z * sd) / root, exHi = m + (z * sd) / root, a0 = Math.max(0, Math.min(m - 35, 30)), b0 = Math.min(100, a0 + 70), X = (v) => 20 + (300 * (clamp(v, a0, b0) - a0)) / (b0 - a0), same = s.n === 40;
    const pick = (key, opts, fmt) => choices(s, key, opts, fmt);
    /* The page's words: made-up movie ratings, or Old Faithful's real waits between eruptions. */
    const W = V.interval.test.real ? { one: 'wait', ones: 'waits', who: 'eruptions', unit: 'minutes', ask: 'timing', asked: 'timed', dot: 'Each dot is one real wait between eruptions, in minutes.', truth: 'the average of all 272 waits' } : { one: 'rating', ones: 'ratings', who: 'viewers', unit: 'points', ask: 'asking', asked: 'asked', dot: 'Each dot is one viewer’s rating, out of 100.', truth: 'the average for all viewers' };
    const bell = (() => { const U0 = (u) => 170 + u * 44, Y0 = (u) => 96 - 74 * Math.exp((-u * u) / 2), pts = (a, b) => arr(81, (i) => { const u = a + ((b - a) * i) / 80; return `${U0(u).toFixed(1)} ${Y0(u).toFixed(1)}`; });
      return `<path d="M${U0(-zN)} 96L${pts(-zN, zN).join('L')}L${U0(zN)} 96Z" fill="${HUE.c4}" opacity="0.4"/><path d="M${pts(-3.6, 3.6).join('L')}" fill="none" stroke="#f6eef3" stroke-width="2"/><path d="M${U0(-3.6)} 96H${U0(3.6)}" stroke="#85748f"/>`
        + `<text x="170" y="74" fill="#fff" text-anchor="middle" font-size="15" font-weight="700">${s.pc}%</text>${[-zN, zN].map((u) => `<path d="M${U0(u)} 96v6" stroke="${HUE.c4}" stroke-width="2"/><text x="${U0(u)}" y="116" fill="${HUE.c4}" text-anchor="middle" font-size="13" font-weight="600">${u < 0 ? '−' : '+'}${zN} wobbles</text>`).join('')}<text x="170" y="116" fill="#bdafbd" text-anchor="middle" font-size="12">truth</text>`; })();
    const d3 = r.slice(0, 3).map((v) => sgn(v - m)).join(', ');
    return `<p>The range for the first 40 ${W.who} is built from four numbers. Each color is one of the four. Tap a number to jump to its part.</p>
      <div class="eq">${tok('c1', f1(m), 'average')}<span class="op">±</span>${tok('c4', z, 'reach')}<span class="op">×</span>${tok('c2', f1(sd), 'spread')}<span class="op">÷</span>${tok('c3', `√${s.n}`, W.who)}</div>
      <p class="res">= ${f1(m)} ± ${f1(reach)}, so from <b>${f1(lo)}</b> to <b>${f1(hi)}</b></p>
      <div class="try"><span>Try other numbers. Parts 1 and 2 keep the page’s 40 ${W.ones}; only the number of ${W.who} changes.</span>${pick('n', [10, 40, 160], (o) => `${o} ${W.who}`)}</div>
      <div class="try">${pick('pc', [80, 95, 99], (o) => `${o}%`)}</div>
      <section class="card c1" id="h-c1" style="border-color:${HUE.c1}"><h3 style="color:${HUE.c1}">1 · The average</h3><p>Add up the 40 ${W.ones} and divide by 40.</p><p class="calc">${many(Math.round(m * 40))} ÷ 40 = <span class="c1">${f1(m)}</span></p>
        ${svg(86, `${pile(r, X, 62)}<path d="M${X(m)} 8V62" stroke="${HUE.c1}" stroke-width="2.6"/><text x="${X(m) + 6}" y="16" fill="${HUE.c1}" font-size="13" font-weight="600">${f1(m)}</text>${axis(X, 66)}`)}<p>${W.dot}</p></section>
      <section class="card c2" id="h-c2" style="border-color:${HUE.c2}"><h3 style="color:${HUE.c2}">2 · The spread</h3><p>How far is a typical ${W.one} from the average? Here, about ${f1(sd)} ${W.unit} either way.</p>
        ${svg(104, `${pile(r, X, 50)}<path d="M${X(m)} 4V50" stroke="${HUE.c1}" stroke-width="1.6" opacity="0.7"/>${axis(X, 54)}${brace(X(m - sd), X(m + sd), 82, HUE.c2, `typical distance: ${f1(sd)}`)}`)}
        <p>The distances from ${f1(m)} start ${d3}, and 37 more. Square each distance, add the squares, divide by 39 (one less than 40, a small correction), and take the square root.</p><p class="calc">typical distance = <span class="c2">${f1(sd)}</span></p><p>This typical distance is called the standard deviation.</p></section>
      <section class="card c3" id="h-c3" style="border-color:${HUE.c3}"><h3 style="color:${HUE.c3}">3 · How much an average wobbles</h3><p>One ${W.one} can easily be ${f1(sd)} ${W.unit} off. An average of ${s.n} ${W.ones} is off by much less, because high and low ${W.ones} cancel out.</p>
        ${svg(118, `${brace(X(m - sd), X(m + sd), 26, HUE.c2, `one ${W.one}: ${f1(sd)} either way`)}${brace(X(m - se), X(m + se), 80, HUE.c3, `an average of ${s.n}: ${f2(se)} either way`)}`)}
        <p class="calc"><span class="c2">${f1(sd)}</span> ÷ <span class="c3">√${s.n}</span> = ${f1(sd)} ÷ ${root.toFixed(2)} = <span class="c3">${f2(se)}</span></p><p>This wobble is called the standard error. Why the square root? Canceling is slow: 4 times as many ${W.who} only halves the wobble. Try 10, 40, and 160 ${W.who} above.</p></section>
      <section class="card c4" id="h-c4" style="border-color:${HUE.c4}"><h3 style="color:${HUE.c4}">4 · How far to reach</h3><p>Imagine ${W.ask} ${s.n} new ${W.who} again and again. Their averages pile up in a bell shape around the truth, ${W.truth}.</p>
        ${svg(122, bell)}<p>${s.pc}% of those averages land within ${zN} wobbles of the truth. But the spread was itself guessed from ${s.n} ${W.ones}, so reach a little further: ${z} wobbles each way. This number is called the t multiplier; the fewer the ${W.who}, the further it grows past ${zN}.</p><p class="calc"><span class="c4">${z}</span> × <span class="c3">${f2(se)}</span> = ${f1(reach)}</p></section>
      <section class="card c5" id="h-c5"><h3>5 · The range</h3><p>Go ${f1(reach)} below and above the average.</p><p class="calc"><span class="c1">${f1(m)}</span> − ${f1(reach)} = ${f1(lo)} and <span class="c1">${f1(m)}</span> + ${f1(reach)} = ${f1(hi)}</p>
        ${svg(74, `<rect x="${X(lo)}" y="22" width="${Math.max(3, X(hi) - X(lo))}" height="12" rx="6" fill="${HUE.c4}" opacity="0.85"/><path d="M${X(m)} 14V42" stroke="${HUE.c1}" stroke-width="2.6"/><text x="${X(lo) - 4}" y="14" fill="#f6eef3" text-anchor="end" font-size="13">${f1(lo)}</text><text x="${X(hi) + 4}" y="14" fill="#f6eef3" font-size="13">${f1(hi)}</text>${axis(X, 52)}`)}
        <p>The flip that makes the range work: if the average is within ${f1(reach)} of the truth, the truth is within ${f1(reach)} of the average. That happens for ${s.pc}% of groups of ${W.who}, so ${s.pc}% of ranges built this way include the truth.</p>
        ${same ? `<p>Rounded to whole numbers, the range is ${Math.round(exLo)} to ${Math.round(exHi)}, as on the page.</p>` : `<p>The page ${W.asked} 40 ${W.who}. With ${s.n}, the range would be ${f1(2 * reach)} ${W.unit} wide instead of ${f1(2 * r1(T[40][s.pc] * r1(r1(sd) / Math.sqrt(40))))}.</p>`}</section>`;
  },
};

/* Standard deviation: each distance becomes a real square; the average square's side is the answer. */
V.sd.how = {
  title: () => 'How the standard deviation is worked out',
  start: () => ({ s: nearest([4, 9, 15], V.sd.test.s) }),
  render(s) {
    const z7 = NZ.slice(0, 7), m7 = mean(z7), s7 = Math.sqrt(z7.reduce((a, v) => a + (v - m7) ** 2, 0) / 6), d = arr(7, (i) => Math.round(65 + (s.s * (NZ[i] - m7)) / s7)), sum = d.reduce((a, b) => a + b, 0), m = sum / 7, e = d.map((v) => r1(v - m)), q = e.map((v) => r1(v * v)), tot = q.reduce((a, b) => a + b, 0), ms = r1(tot / 6), sd = Math.sqrt(ms), big = Math.max(...e.map(Math.abs));
    const R = Math.max(10, 1.3 * big), X = (v) => 170 + (150 * (v - m)) / R, step = R > 24 ? 10 : 5, row = (i) => 14 + i * 14;
    const ticks = (y) => `<path d="M20 ${y}H320" stroke="#85748f"/>${arr(40, (i) => Math.ceil((m - R) / step) * step + i * step).filter((t) => t <= m + R).map((t) => `<text x="${X(t)}" y="${y + 15}" fill="#bdafbd" text-anchor="middle" font-size="12">${t}°</text>`).join('')}`;
    const rows = (dist) => d.map((v, i) => (dist ? `<path d="M${X(m)} ${row(i)}H${X(v)}" stroke="${HUE.c2}" stroke-width="3"/><text x="${X(v) + (e[i] < 0 ? -7 : 7)}" y="${row(i) + 4}" fill="${HUE.c2}" font-size="12" text-anchor="${e[i] < 0 ? 'end' : 'start'}">${sgn(e[i])}</text>` : `<text x="${X(v) + 8}" y="${row(i) + 4}" fill="#bdafbd" font-size="12">${v}°</text>`) + `<circle cx="${X(v)}" cy="${row(i)}" r="4" fill="#ece0f0"/>`).join('');
    const k = 84 / big; let cx = 20, cy = 0, rowH = 0; const boxes = e.map((v) => { const w = Math.max(2, Math.abs(v) * k); if (cx + w > 320) { cx = 20; cy += rowH + 26; rowH = 0; } const o = { x: cx, y: cy, w, a: v * v }; cx += w + 12; rowH = Math.max(rowH, w); return o; }), hq = cy + rowH + 24;
    const sqSvg = svg(hq, boxes.map((o) => `<rect x="${o.x}" y="${o.y + 2}" width="${o.w}" height="${o.w}" fill="${HUE.c3}" fill-opacity="0.25" stroke="${HUE.c3}" stroke-width="1.6"/><text x="${o.x + o.w / 2}" y="${o.y + o.w + 18}" fill="${HUE.c3}" font-size="12" text-anchor="middle">${f1(o.a)}</text>`).join(''));
    const side = sd * k, avgSq = svg(side + 40, `<rect x="${170 - side / 2}" y="4" width="${side}" height="${side}" fill="${HUE.c4}" fill-opacity="0.35" stroke="${HUE.c4}" stroke-width="2"/><text x="170" y="${side / 2 + 9}" fill="#fff" font-size="14" font-weight="700" text-anchor="middle">${f1(ms)}</text>${brace(170 - side / 2, 170 + side / 2, side + 12, '#f6eef3', `side: ${f1(sd)}°`)}`);
    return `<p>Work it out on 7 days from a city where the days differ by about ${s.s} degrees. Each color is one step. Tap a number to jump to its step.</p>
      <div class="eq"><span class="op">√(</span>${tok('c3', f1(tot), 'squares added', 3)}<span class="op">÷</span>${tok('c4', '6', 'one less than 7', 4)}<span class="op">)</span></div><p class="res">= √${f1(ms)} = <b>${f1(sd)} degrees</b></p>
      <div class="try"><span>Try another city.</span>${choices(s, 's', [4, 9, 15], (o) => `Days differ by ${o}°`)}</div>
      ${card(1, 'c1', 'The average day', `<p>Add the 7 temperatures and divide by 7.</p><p class="calc">${d.join(' + ')} = ${sum}, and ${sum} ÷ 7 = ${paint('c1', f1(m))}</p>${svg(130, `<path d="M${X(m)} 4V108" stroke="${HUE.c1}" stroke-width="2.4"/>${rows(false)}${ticks(112)}`)}<p>Each dot is one day. The teal line is the average, ${f1(m)}°.</p>`)}
      ${card(2, 'c2', 'How far each day is from the average', `<p>Subtract ${f1(m)} from each day. Warmer days give a plus, cooler days a minus.</p>${svg(130, `<path d="M${X(m)} 4V108" stroke="${HUE.c1}" stroke-width="1.6" opacity="0.6"/>${rows(true)}${ticks(112)}`)}<p class="calc">${e.map(sgn).join(', ')}</p><p>These distances add up to 0, apart from rounding, so their plain average can’t measure spread. The next step fixes that.</p>`)}
      ${card(3, 'c3', 'Square each distance', `<p>Draw a square on each distance. A square has no minus sign, and a big distance makes a much bigger square.</p>${sqSvg}<p class="calc">${e.map((v) => `${f1(Math.abs(v))}²`).join(' + ')}<br>= ${q.map(f1).join(' + ')} = ${paint('c3', f1(tot))}</p>`)}
      ${card(4, 'c4', 'The average square', `<p>Share the total area evenly. Divide by 6, one less than 7: with only a few days, the average sits a little too close to the days, and dividing by one less makes up for that.</p><p class="calc">${f1(tot)} ÷ ${paint('c4', '6')} = ${f1(ms)}</p>${avgSq}`)}
      ${card(5, '', 'Back to degrees', `<p>The average square’s area is in degrees times degrees. Its side is in plain degrees, and that side is the standard deviation.</p><p class="calc">√${f1(ms)} = <b>${f1(sd)} degrees</b></p>${svg(60, `<rect x="${X(m - sd)}" y="14" width="${X(m + sd) - X(m - sd)}" height="10" rx="5" fill="${HUE.c4}" opacity="0.85"/><path d="M${X(m)} 8V30" stroke="${HUE.c1}" stroke-width="2.4"/>${ticks(38)}`)}<p>The bar reaches ${f1(sd)}° each way from the average. With all of this city’s days instead of 7, the same steps give about ${s.s}°. These 7 days were picked to match; another 7 could easily give a number a third bigger or smaller.</p>`)}`;
  },
};

/* Correlation: each person is a rectangle from the middle; teal rectangles add, pink ones subtract. */
V.correlation.how = {
  title: () => 'How the correlation is worked out',
  start: () => ({ r: nearest([0, 0.5, 0.9], V.correlation.test.r) }),
  render(s) {
    const n = 10, make = (j) => [arr(n, (i) => Math.round(67 + 4 * z[j + i])), arr(n, (i) => Math.round(160 + 25 * (s.r * z[j + i] + Math.sqrt(1 - s.r * s.r) * z2[j + i])))], near = (j) => { const [a, b] = make(j); return Math.abs(corr(a, b) - s.r); };
    /* Ten people whose correlation is close to the one they were made with, so the lesson isn't hidden by luck; the people are made up either way. */
    let j0 = 0; for (let j = 0; j < 600; j += 10) if (near(j) < near(j0)) j0 = j; if (s.r === 0) j0 = arr(60, (k) => k * 10).find((j) => near(j) < 0.08) ?? j0;
    const [h, w] = make(j0), mh = mean(h), mw = mean(w), sh = spreadOf(h), sw = spreadOf(w), zh = h.map((v) => (v - mh) / sh), zw = w.map((v) => (v - mw) / sw), pr = zh.map((v, i) => r1(v * zw[i])), tot = r1(pr.reduce((a, b) => a + b, 0)), r10 = tot / n, plus = r1(pr.filter((v) => v > 0).reduce((a, b) => a + b, 0)), less = r1(-pr.filter((v) => v < 0).reduce((a, b) => a + b, 0));
    const X = (v) => 170 + (150 * (v - mh)) / 12, Y = (v) => 96 - (80 * (v - mw)) / 70, U = (v) => 170 + 34 * clamp(v, -4.4, 4.4), W0 = (v) => 96 - 34 * clamp(v, -2.6, 2.6);
    const dots = (fx, fy) => arr(n, (i) => `<circle cx="${fx(i)}" cy="${fy(i)}" r="4.5" fill="#ece0f0"/>`).join(''), grid = `${[-2, -1, 1, 2].map((t) => `<path d="M${U(t)} 8V184M20 ${W0(t)}H320" stroke="#46384f"/><text x="${U(t)}" y="196" fill="#bdafbd" font-size="11" text-anchor="middle">${minus(t)}</text>`).join('')}<path d="M${U(0)} 8V184" stroke="${HUE.c1}" stroke-width="1.6"/><path d="M20 ${W0(0)}H320" stroke="${HUE.c2}" stroke-width="1.6"/>`;
    const one = (i) => `${paint('c1', `(${h[i]} − ${f1(mh)}) ÷ ${f1(sh)} = ${sgn(zh[i])}`)} for height, ${paint('c2', `(${w[i]} − ${f1(mw)}) ÷ ${f1(sw)} = ${sgn(zw[i])}`)} for weight`;
    const bar = (v, c, y, t) => `<rect x="20" y="${y}" width="${Math.max(2, (v / Math.max(plus, less, 1)) * 250)}" height="16" rx="4" fill="${c}" opacity="0.8"/><text x="${28 + Math.max(2, (v / Math.max(plus, less, 1)) * 250)}" y="${y + 13}" fill="${c}" font-size="13">${t}</text>`;
    return `<p>Work it out on 10 people, measured for height and weight. Each color is one step. Tap a part of the formula to jump to its step.</p>
      <div class="eq"><span class="op">r = average of (</span>${tok('c1', 'height score', 'step 2', 2)}<span class="op">×</span>${tok('c2', 'weight score', 'step 2', 2)}<span class="op">)</span></div><p class="res">= ${f1(tot)} ÷ 10 = <b>${minus(r10.toFixed(2))}</b></p>
      <div class="try"><span>Try people made with another correlation.</span>${choices(s, 'r', [0, 0.5, 0.9], (o) => `Made with ${o}`)}</div>
      ${card(1, 'c1', 'Find the middle', `<p>Average the heights and average the weights. The two lines cross at the middle of the group.</p><p class="calc">${paint('c1', `average height ${f1(mh)} in`)}, ${paint('c2', `average weight ${f1(mw)} lb`)}</p>${svg(196, `<path d="M${X(mh)} 8V184" stroke="${HUE.c1}" stroke-width="1.6"/><path d="M20 ${Y(mw)}H320" stroke="${HUE.c2}" stroke-width="1.6"/>${dots((i) => X(h[i]), (i) => Y(w[i]))}<text x="320" y="194" fill="#bdafbd" font-size="12" text-anchor="end">taller →</text><text x="20" y="14" fill="#bdafbd" font-size="12">↑ heavier</text>`)}<p>Each dot is one person.</p>`)}
      ${card(2, 'c2', 'Turn each measurement into a score', `<p>A score says how far a person is from the average, counted in typical distances (standard deviations). Inches and pounds both become plain numbers, so the two can be compared.</p><p class="calc">First person: ${one(0)}</p>${svg(200, `${grid}${dots((i) => U(zh[i]), (i) => W0(zw[i]))}`)}<p>The lines now sit at 0. Each line on the grid is one typical distance.</p>`)}
      ${card(3, 'c3', 'Multiply the two scores', `<p>Each person becomes a rectangle from the middle. Taller and heavier: plus times plus is plus. Shorter and lighter: minus times minus is also plus. Mixed people give a minus.</p>${svg(200, `${grid}${arr(n, (i) => `<rect x="${Math.min(U(0), U(zh[i]))}" y="${Math.min(W0(0), W0(zw[i]))}" width="${Math.abs(U(zh[i]) - U(0))}" height="${Math.abs(W0(zw[i]) - W0(0))}" fill="${pr[i] > 0 ? HUE.c1 : HUE.c3}" fill-opacity="0.22" stroke="${pr[i] > 0 ? HUE.c1 : HUE.c3}" stroke-width="1.2"/>`).join('')}${dots((i) => U(zh[i]), (i) => W0(zw[i]))}`)}<p class="calc">${pr.map((v) => (v ? paint(v > 0 ? 'c1' : 'c3', sgn(v)) : '0.0')).join(', ')}</p><p>Teal rectangles are plus, and pink rectangles are minus. A big rectangle is a person far from the middle in both ways.</p>`)}
      ${card(4, 'c4', 'Average the rectangles', `<p>Add the 10 products, pluses and minuses together, and divide by 10.</p>${svg(56, `${bar(plus, HUE.c1, 4, `plus ${f1(plus)}`)}${bar(less, HUE.c3, 30, `minus ${f1(less)}`)}`)}<p class="calc">${f1(plus)} − ${f1(less)} = ${f1(tot)}, and ${f1(tot)} ÷ 10 = ${paint('c4', minus(r10.toFixed(2)))}</p>`)}
      ${card(5, '', 'What r says', `<p>When nearly every rectangle is teal, r is close to 1. When teal and pink cancel, r is close to 0. Because of the scores, r always lands between −1 and 1.</p><p class="calc">r × r = ${minus(r10.toFixed(2))} × ${minus(r10.toFixed(2))} = ${Math.round(100 * r10 * r10)}%</p><p>So height accounts for about ${Math.round(100 * r10 * r10)}% of the differences in weight among these 10 people. These people were made with a correlation of ${s.r}; 10 people give ${minus(r10.toFixed(2))}, and more people would come closer to ${s.r}.</p>`)}`;
  },
};

/* P-value: count every order 20 flips can come in, then the orders at least as uneven. */
V.pvalue.how = {
  title: (s) => `How the p-value for ${s.k} heads is counted`,
  start: () => ({ k: nearest([12, 15, 18], V.pvalue.test.k) }),
  render(s) {
    const Cn = arr(21, (h) => { let c = 1; for (let j = 1; j <= h; j++) c = (c * (21 - j)) / j; return Math.round(c); }), all = 2 ** 20, far = Math.abs(s.k - 10), side = Cn.slice(10 + far), one = side.reduce((a, b) => a + b, 0), U0 = Cn.reduce((a, c, h) => a + (Math.abs(h - 10) >= far ? c : 0), 0), p = U0 / all, mm = Math.min(s.k, 20 - s.k);
    const bars = (tails) => svg(150, Cn.map((c, h) => { const x = 20 + h * 14.3, hh = Math.max(c ? 1.5 : 0, (c / Cn[10]) * 108), hot = tails && Math.abs(h - 10) >= far; return `<rect x="${x + 1}" y="${126 - hh}" width="12" height="${hh}" fill="${hot ? HUE.c3 : HUE.c2}" opacity="${hot || !tails ? 0.9 : 0.35}"${h === s.k ? ' stroke="#fff" stroke-width="1.6"' : ''}/>`; }).join('') + `<path d="M20 126H320" stroke="#85748f"/>${[0, 5, 10, 15, 20].map((h) => `<text x="${27 + h * 14.3}" y="142" fill="#bdafbd" font-size="12" text-anchor="middle">${h}</text>`).join('')}<text x="${27 + s.k * 14.3}" y="${118 - (Cn[s.k] / Cn[10]) * 108}" fill="#fff" font-size="12" font-weight="600" text-anchor="middle">${many(Cn[s.k])}</text>`);
    const tree = svg(118, arr(4, (L) => arr(2 ** L, (i) => { const x = 20 + ((i + 0.5) * 300) / 2 ** L, y = 10 + L * 26, kids = L < 3 ? [0, 1].map((c) => `<path d="M${x} ${y}L${20 + ((2 * i + c + 0.5) * 300) / 2 ** (L + 1)} ${y + 26}" stroke="${HUE.c1}" stroke-width="1.2" opacity="0.7"/>`).join('') : ''; return `${kids}<circle cx="${x}" cy="${y}" r="3.5" fill="${HUE.c1}"/>`; }).join('')).join('') + `<text x="170" y="112" fill="#bdafbd" font-size="12" text-anchor="middle">heads or tails, again and again: 2, 4, 8 … orders</text>`);
    const ways = mm ? `${arr(mm, (j) => 20 - j).join(' × ')} ÷ (${arr(mm, (j) => mm - j).join(' × ')}) = ${many(Cn[s.k])}` : '1';
    return `<p>Your friend got ${s.k} heads in 20 flips. The p-value counts how often a fair coin gives flips at least that uneven. Each color is one step.</p>
      <div class="eq">${tok('c3', many(U0), 'as uneven', 3)}<span class="op">÷</span>${tok('c1', '1,048,576', 'every order', 1)}</div><p class="res">= <b>${p < 0.001 ? p.toFixed(4) : p.toFixed(3)}</b>, ${p >= 0.01 ? `about ${Math.round(p * 100)} in 100` : 'fewer than 1 in 100'}</p>
      <div class="try"><span>Try another result.</span>${choices(s, 'k', [12, 15, 18], (o) => `${o} heads`)}</div>
      ${card(1, 'c1', 'Every order 20 flips can come in', `<p>The first flip can go 2 ways. Each new flip doubles the number of orders.</p>${tree}<p class="calc">2 × 2 × 2 × … twenty times = ${paint('c1', '1,048,576')} orders</p><p>With a fair coin, every one of those orders is equally likely.</p>`)}
      ${card(2, 'c2', 'Orders that give each number of heads', `<p>Count the orders that end with each number of heads. The middle counts have the most orders.</p>${bars(false)}<p>For ${s.k} heads, choose which ${s.k} of the 20 flips land heads:</p><p class="calc">${ways} orders</p>`)}
      ${card(3, 'c3', 'Orders at least as uneven', `<p>Results with ${s.k} or more heads are at least as uneven, and so are results with ${20 - s.k} or fewer, the same distance from 10 on the other side.</p>${bars(true)}<p class="calc">${side.map(many).join(' + ')} = ${many(one)}<br>${many(one)} × 2 sides = ${paint('c3', many(U0))}</p>`)}
      ${card(4, 'c4', 'Divide', `<p>The share of all orders that are at least as uneven is the p-value.</p><p class="calc">${paint('c3', many(U0))} ÷ ${paint('c1', '1,048,576')} = ${paint('c4', p < 0.001 ? p.toFixed(4) : p.toFixed(3))}</p><p>${p >= 0.01 ? `About ${Math.round(p * 100)} in 100` : 'Fewer than 1 in 100'} people with fair coins would get flips this uneven, the same share the pink dots show on the page.</p>`)}
      ${card(5, '', 'What the number does not say', `<p>The p-value starts by assuming the coin is fair, then asks how surprising the flips would be. The p-value is not the chance that the coin is fair, and a small p-value doesn’t say how unfair the coin is.</p>`)}`;
  },
};

/* Bayes' theorem: follow 1,400 people through the test, then write the same steps with chances. */
V.bayesthm.how = {
  title: () => 'How Bayes’ theorem is worked out',
  start: () => ({ p: nearest([1, 5, 20, 50], (100 * V.bayesthm.test.s) / N) }),
  render(s) {
    const q = s.p / 100, sick = Math.round(N * q), hit = Math.round(0.9 * sick), wrong = Math.round(0.05 * (N - sick)), pos = hit + wrong, share = Math.round((100 * hit) / pos), top = 0.9 * q, bottom = 0.9 * q + 0.05 * (1 - q), exact = (100 * top) / bottom;
    const kinds = [...Array(hit).fill(0), ...Array(sick - hit).fill(1), ...Array(wrong).fill(2), ...Array(N - sick - wrong).fill(3)], dimT = '#2c4f50', dimR = '#6e3446';
    const grid = (stage, only) => { const list = only ? kinds.filter((k) => k === 0 || k === 2) : kinds, c = only ? Math.ceil(Math.sqrt(list.length * 2)) : 40, cs = only ? Math.min(14, 300 / c) : 7.5, rows = Math.ceil(list.length / c);
      const col = (k) => (stage === 1 ? (k < 2 ? HUE.c3 : dimT) : stage === 2 ? [HUE.c3, dimR, dimT, dimT][k] : [HUE.c3, dimR, HUE.c1, dimT][k]);
      return svg(rows * cs + 6, list.map((k, i) => `<rect x="${20 + (i % c) * cs}" y="${3 + Math.floor(i / c) * cs}" width="${cs - 1.2}" height="${cs - 1.2}" fill="${col(k)}"/>`).join('')); };
    const pc = (v) => (v < 0.1 ? v.toFixed(3) : v.toFixed(2)).replace(/0+$/, '').replace(/\.$/, '');
    return `<p>Follow 1,400 people through the test. Each color is one step. Tap a number to jump to its step.</p>
      <div class="eq">${tok('c3', hit, 'sick, positive', 2)}<span class="op">÷ (</span>${tok('c3', hit, 'sick, positive', 2)}<span class="op">+</span>${tok('c1', wrong, 'healthy, positive', 3)}<span class="op">)</span></div><p class="res">= ${hit} ÷ ${pos} = <b>${share}%</b> of positive results are right</p>
      <div class="try"><span>Try a more common illness.</span>${choices(s, 'p', [1, 5, 20, 50], (o) => `${o} in 100 sick`)}</div>
      ${card(1, 'c4', 'Start with 1,400 people', `<p>${s.p} in 100 people have the illness.</p><p class="calc">1,400 × ${pc(q)} = ${paint('c3', sick)} sick, and ${many(N - sick)} healthy</p>${grid(1)}<p>Each square is one person. Pink people are sick.</p>`)}
      ${card(2, 'c3', 'Test the sick people', `<p>The test finds 9 in 10 sick people.</p><p class="calc">${sick} × 0.9 = ${f1(0.9 * sick)}, about ${paint('c3', hit)} positive</p>${grid(2)}<p>Bright pink people are sick and tested positive. Dim pink people were missed.</p>`)}
      ${card(3, 'c1', 'Test the healthy people', `<p>The test is wrong for 5 in 100 healthy people, and says they are sick.</p><p class="calc">${many(N - sick)} × 0.05 = ${f1(0.05 * (N - sick))}, about ${paint('c1', wrong)} positive</p>${grid(3)}<p>Bright teal people are healthy but tested positive.</p>`)}
      ${card(4, 'c4', 'Keep only the positive results', `<p>A person with a positive result is one of these ${pos} people.</p>${grid(3, true)}<p class="calc">${paint('c3', hit)} ÷ (${paint('c3', hit)} + ${paint('c1', wrong)}) = ${hit} ÷ ${pos} = ${paint('c4', `${share}%`)}</p><p>${share < 50 ? 'Most positive results are wrong, because healthy people far outnumber sick people.' : 'Most positive results are right, because sick people are common enough.'}</p>`)}
      ${card(5, '', 'The same steps as Bayes’ theorem', `<p>Write each step as a chance instead of a count of people: chance of sick after a positive test = (chance a sick person tests positive × chance of being sick) ÷ chance of any positive test.</p><p class="calc">${paint('c3', `0.9 × ${pc(q)}`)} ÷ (${paint('c3', `0.9 × ${pc(q)}`)} + ${paint('c1', `0.05 × ${pc(1 - q)}`)})<br>= ${top.toFixed(4)} ÷ ${bottom.toFixed(4)} = <b>${exact.toFixed(1)}%</b></p>${Math.abs(exact - share) >= 0.5 ? `<p>Counting whole people gave ${share}%. The small difference comes from rounding to whole people.</p>` : ''}`)}`;
  },
};

/* Linear regression: each day suggests a tilt; far days count more; squared misses drawn as squares. */
V.linreg.how = {
  title: () => 'How the best line is worked out',
  start: () => ({ t: 'best' }),
  render(s) {
    const { x, y } = V.linreg.test, n = x.length, mx = mean(x), my = mean(y), dx = x.map((v) => v - mx), dy = y.map((v) => v - my), sxy = dx.reduce((a, v, i) => a + v * dy[i], 0), sxx = dx.reduce((a, v) => a + v * v, 0), b = sxy / sxx, big = Math.max(...dx.map((v) => v * v));
    const tilt = { flat: 0, best: b, steep: 6 }[s.t], miss = (k) => y.map((v, i) => v - (my + k * dx[i])), sq = (k) => miss(k).reduce((a, v) => a + v * v, 0), X = (v) => 20 + (300 * (v - 50)) / 44, Y = (v) => 196 - (180 * (v - 20)) / 210, ky = 180 / 210;
    const dots = arr(n, (i) => `<circle cx="${X(x[i])}" cy="${Y(y[i])}" r="3" fill="#ece0f0"/>`).join(''), frame = `<text x="320" y="214" fill="#bdafbd" font-size="12" text-anchor="end">warmer →</text><text x="20" y="12" fill="#bdafbd" font-size="12">↑ more coffees</text>`, lineAt = (k) => `<path d="M${X(50)} ${Y(my + k * (50 - mx))}L${X(94)} ${Y(my + k * (94 - mx))}" stroke="#fff" stroke-width="2.4"/>`;
    const ex = dx.indexOf(dx.reduce((a, v) => (Math.abs(v) > Math.abs(a) ? v : a))), warm = dx[ex] > 0;
    const label = { flat: 'Flat line', best: 'Best line', steep: 'Steep line' };
    return `<p>The café’s 60 days, worked into one line. Each color is one step. Tap a number to jump to its step.</p>
      <div class="eq"><span class="op">coffees =</span>${tok('c1', f0(my), 'average sales', 1)}<span class="op">+</span>${tok('c3', f1(b), 'tilt', 3)}<span class="op">× (°F −</span>${tok('c1', f1(mx), 'average °F', 1)}<span class="op">)</span></div><p class="res">On a 90°F day: ${f0(my)} + ${f1(b)} × ${f1(90 - r1(mx))} = <b>${f0(Math.round(my) + r1(b) * r1(90 - r1(mx)))} coffees</b></p>
      ${card(1, 'c1', 'The middle point', `<p>Average the temperatures and average the sales. The best line always passes through this point.</p><p class="calc">${paint('c1', `${f1(mx)}°F`)} and ${paint('c1', `${f0(my)} coffees`)}</p>${svg(218, `<path d="M${X(mx)} 16V196M20 ${Y(my)}H320" stroke="${HUE.c1}" stroke-width="1.4" opacity="0.7"/>${dots}<circle cx="${X(mx)}" cy="${Y(my)}" r="6" fill="${HUE.c1}"/>${frame}`)}<p>Each dot is one day.</p>`)}
      ${card(2, 'c2', 'Each day suggests a tilt', `<p>Draw a line from the middle point to each day. Each line suggests a tilt: coffees above average ÷ degrees above average. Days far to the left or right are drawn thicker, because those days count more in the next step.</p>${svg(218, `${arr(n, (i) => (Math.abs(dx[i]) < 0.6 ? '' : `<path d="M${X(mx)} ${Y(my)}L${X(x[i])} ${Y(y[i])}" stroke="${HUE.c2}" stroke-width="${(0.4 + (2.6 * dx[i] * dx[i]) / big).toFixed(2)}" opacity="${(0.25 + (0.7 * dx[i] * dx[i]) / big).toFixed(2)}"/>`)).join('')}${dots}${frame}`)}<p class="calc">A day ${f1(Math.abs(dx[ex]))}° ${warm ? 'warmer' : 'cooler'} than average sold ${f0(Math.abs(dy[ex]))} ${dy[ex] > 0 ? 'more' : 'fewer'} coffees: ${f0(dy[ex])} ÷ ${f1(dx[ex])} = ${paint('c2', f1(Math.round(dy[ex]) / r1(dx[ex])))} coffees per degree</p>`)}
      ${card(3, 'c3', 'Far days count more', `<p>Average all 60 suggested tilts, counting each day by its distance from the average temperature, squared. A day near the average temperature says little about the tilt. Worked out, the weighted average is one division:</p><p class="calc">add up (degrees above average × coffees above average)<br>÷ add up (degrees above average)²<br>= ${f0(sxy)} ÷ ${f0(sxx)} = ${paint('c3', f1(b))} coffees per degree</p>`)}
      ${card(4, 'c4', 'Draw the line', `<p>Start at the middle point and climb ${f1(b)} coffees for each degree warmer.</p>${svg(218, `${dots}${lineAt(b)}<circle cx="${X(mx)}" cy="${Y(my)}" r="5" fill="${HUE.c1}"/>${frame}`)}<p class="calc">coffees = ${paint('c1', f0(my))} + ${paint('c3', f1(b))} × (°F − ${paint('c1', f1(mx))})</p>`)}
      ${card(5, '', 'Why no other line does better', `<p>Each pink square sits on one day’s miss, with sides as long as the miss. Least squares means this line has the smallest total area. Try tilting the line.</p><div class="try">${choices(s, 't', ['flat', 'best', 'steep'], (o) => label[o])}</div>${svg(218, `${miss(tilt).map((e, i) => { const sd = Math.abs(e) * ky, top = Math.min(Y(y[i]), Y(y[i] - e)); return `<rect x="${X(x[i])}" y="${top}" width="${sd}" height="${sd}" fill="${HUE.c3}" fill-opacity="0.16" stroke="${HUE.c3}" stroke-opacity="0.55"/>`; }).join('')}${dots}${lineAt(tilt)}${frame}`)}<p class="calc">Total of squared misses: ${f0(sq(tilt))}${s.t === 'best' ? ', the smallest possible' : `, ${(sq(tilt) / sq(b)).toFixed(1)} times the best line’s ${f0(sq(b))}`}</p>`)}`;
  },
};

/* Opening, redrawing and closing the dialog. */
let howState = null;
const howDraw = () => { $('howT').textContent = tidy(cur.how.title(howState)); $('howBody').innerHTML = tidy(cur.how.render(howState)); };
function howOpen() { howState = cur.how.start(); howDraw(); $('howBox').hidden = false; $('howBox').querySelector('.sheet').scrollTop = 0; document.body.style.overflow = 'hidden'; $('howClose').focus(); }
function howShut() { if ($('howBox').hidden) return; $('howBox').hidden = true; document.body.style.overflow = ''; $('how').focus({ preventScroll: true }); }
$('how').onclick = howOpen; $('howClose').onclick = howShut; $('howDone').onclick = howShut;
$('howBox').addEventListener('click', (e) => { if (e.target === $('howBox')) return howShut(); const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.to) { $(`h-${b.dataset.to}`).scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); return; }
  if (b.dataset.k) { const v = b.dataset.v; howState[b.dataset.k] = isNaN(+v) ? v : +v; const y = $('howBox').querySelector('.sheet').scrollTop; howDraw(); $('howBox').querySelector('.sheet').scrollTop = y;
    /* keep keyboard focus on the choice just made (the redraw replaced the button) */
    $('howBody').querySelector(`button[data-k="${b.dataset.k}"][data-v="${CSS.escape(b.dataset.v)}"]`)?.focus({ preventScroll: true }); } });
/* Escape closes; Tab and Shift+Tab stay inside the open dialog. */
addEventListener('keydown', (e) => { if (e.key === 'Escape') howShut(); if (e.key !== 'Tab' || $('howBox').hidden) return; const f = [...$('howBox').querySelectorAll('button')], a = f[0], z = f[f.length - 1], at = document.activeElement;
  if (!$('howBox').contains(at)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && at === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && at === z) { e.preventDefault(); a.focus(); } });
/* The first page opened before the worked-math files loaded; check again once every script has run (how2.js to how8.js add dialogs after this file). */
$('how').hidden = !cur?.how; addEventListener('DOMContentLoaded', () => { $('how').hidden = !cur?.how; });
