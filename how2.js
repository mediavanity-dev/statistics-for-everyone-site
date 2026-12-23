// Worked math for "What could happen?" (probability and distributions). Shared drawing pieces for every how*.js file come first.
// Each dialog works a small example of its page's own story; every shown sum is made from the shown, rounded numbers.

/* Bars: v are heights; o.col and o.op color each bar, o.lab puts labels under chosen bars, o.extra adds drawing on top. */
const hBars = (v, o = {}) => { const w = 300, h = o.h ?? 110, bw = w / v.length, mx = o.max ?? Math.max(...v, 1e-9);
  return svg(h + 26, v.map((c, i) => { const hh = (Math.max(0, c) / mx) * h; return `<rect x="${(20 + i * bw + bw * 0.08).toFixed(1)}" y="${(h + 2 - hh).toFixed(1)}" width="${(bw * 0.84).toFixed(2)}" height="${Math.max(hh, c ? 1 : 0).toFixed(1)}" fill="${o.col ? o.col(i) : HUE.c2}" opacity="${o.op ? o.op(i) : 0.9}"/>`; }).join('')
    + `<path d="M20 ${h + 2}H320" stroke="#85748f"/>${(o.lab || []).map(([i, t]) => hText(20 + (i + 0.5) * bw, h + 18, t)).join('')}${o.extra ? o.extra(bw, h, mx) : ''}`); };
/* One square per person or day, in rows of 40 unless told otherwise. */
const hGrid = (n, col, cols = 40, cs = 7.5) => svg(Math.ceil(n / cols) * cs + 6, arr(n, (i) => `<rect x="${(20 + (i % cols) * cs).toFixed(1)}" y="${(3 + Math.floor(i / cols) * cs).toFixed(1)}" width="${(cs - 1.2).toFixed(2)}" height="${(cs - 1.2).toFixed(2)}" fill="${col(i)}"/>`).join(''));
const hText = (x, y, t, c = '#bdafbd', a = 'middle', s = 12, w = 400) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" fill="${c}" font-size="${s}" font-weight="${w}" text-anchor="${a}">${t}</text>`;
const hPath = (pts, c, w = 2, more = '') => `<path d="M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}" fill="none" stroke="${c}" stroke-width="${w}"${more}/>`;
const hDot = (x, y, c = '#ece0f0', r = 4) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}"/>`;
const f2 = (v) => minus((Math.round(v * 100) / 100).toFixed(2)), f3 = (v) => minus((Math.round(v * 1000) / 1000).toFixed(3)), r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;
const DIM = '#3a2d45', INK = '#ece0f0';
/* The dialogs' own random numbers: a fixed sequence per seed, so drawing a dialog never changes what the pages draw. */
const hRand = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* A fixed random-looking order of 0 … n − 1, so colored squares scatter instead of lining up. */
const hMix = (n, s = 0) => { const r = arr(n, (i) => i).sort((a, b) => u[(a * 3 + s) % N] - u[(b * 3 + s) % N]), o = []; r.forEach((v, k) => { o[v] = k; }); return o; };
const fc1 = (v) => minus((Math.round(v * 10) / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
const hEq = (...parts) => `<div class="eq">${parts.map((p) => (typeof p === 'string' ? `<span class="op">${p}</span>` : tok(...p))).join('')}</div>`;
const hTry = (s, key, opts, fmt, lead = '') => `<div class="try">${lead ? `<span>${lead}</span>` : ''}${choices(s, key, opts, fmt)}</div>`;

/* Distribution: count the taps in each tenth of a second, turn counts into shares, and add shares to get the chance of a range. */
V.distribution.how = {
  title: () => 'How a pile of measurements gives chances',
  start: () => ({ r: 'a' }),
  render(s) {
    const t = arr(N, (i) => Math.round(30 + 3 * NZ[i])), bins = arr(21, (b) => 20 + b), cnt = bins.map((x) => t.filter((v) => clamp(v, 20, 40) === x).length);
    const R = { a: [28, 32], b: [30, 35], c: [35, 40] }[s.r], ins = bins.map((x) => x >= R[0] && x <= R[1]), sel = cnt.filter((c, b) => ins[b]), tot = sel.reduce((a, b) => a + b, 0), P = r1((100 * tot) / N);
    const peak = cnt[10], share = r3(peak / N), lab = [[0, '2.0 s'], [5, '2.5'], [10, '3.0'], [15, '3.5'], [20, '4.0 s']];
    const curve = (bw, h, mx) => hPath(arr(121, (k) => { const x = 20 + k / 6, d = (x - 30) / 3; return [20 + (x - 20 + 0.5) * bw, h + 2 - ((N * Math.exp((-d * d) / 2)) / (3 * Math.sqrt(2 * Math.PI)) / mx) * h]; }), '#fff', 2);
    return `<p>Imagine 1,400 people each try to tap after exactly 3 seconds. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('chance =', ['c3', many(tot), 'taps in the range', 3], '÷', ['c1', '1,400', 'all taps', 1])}<p class="res">= <b>${P}%</b> of taps land from ${(R[0] / 10).toFixed(1)} to ${(R[1] / 10).toFixed(1)} seconds</p>
      ${hTry(s, 'r', ['a', 'b', 'c'], (o) => ({ a: '2.8 to 3.2 s', b: '3.0 to 3.5 s', c: '3.5 s or more' })[o], 'Try another range.')}
      ${card(1, 'c1', 'Count the taps in each tenth of a second', `<p>Round each tap to the nearest tenth of a second, and count the taps at each time.</p>${hBars(cnt, { lab, col: () => HUE.c1 })}<p class="calc">${cnt.slice(8, 13).join(' + ')} = ${many(cnt.slice(8, 13).reduce((a, b) => a + b, 0))} taps from 2.8 to 3.2 seconds</p><p>A taller bar means more people tapped at that time. All the bars together hold ${paint('c1', '1,400')} taps.</p>`)}
      ${card(2, 'c2', 'Turn each count into a share', `<p>Divide each count by 1,400. The share is the chance that one person, picked at random, tapped at that time.</p><p class="calc">3.0 seconds: ${peak} ÷ 1,400 = ${paint('c2', f3(share))}</p><p>A density curve is drawn so that area means chance. Each bar is 0.1 seconds wide, so its height is the share divided by the width:</p><p class="calc">${f3(share)} ÷ 0.1 = ${f2(share / 0.1)} per second</p>`)}
      ${card(3, 'c3', 'Add the bars in the range', `<p>The chance of a range is the area of its bars: add their counts, then divide by 1,400.</p>${hBars(cnt, { lab, col: (b) => (ins[b] ? HUE.c3 : HUE.c2), op: (b) => (ins[b] ? 0.95 : 0.3) })}<p class="calc">${sel.join(' + ')} = ${paint('c3', many(tot))}<br>${many(tot)} ÷ 1,400 = ${P}%</p><p>Taps were rounded to tenths, so these bars hold every tap from ${f2(R[0] / 10 - 0.05)} ${s.r === 'c' ? 'seconds on' : `to ${f2(R[1] / 10 + 0.05)} seconds`}.</p>`)}
      ${card(4, 'c4', 'The smooth curve', `<p>With endless taps and thinner and thinner bars, the bars become a smooth curve. For this bell shape, the curve’s height drops with the squared distance from the middle, 3.0 seconds, counted in spreads of 0.3 seconds:</p><p class="calc">(3.3 − 3.0)² ÷ (2 × 0.3²) = 0.5<br>(3.6 − 3.0)² ÷ (2 × 0.3²) = 2</p><p>The curve’s height is e to the minus that number (e is a fixed number, about 2.72): about 0.61 of the peak at 3.3 seconds, and about 0.14 of the peak at 3.6 seconds.</p>${hBars(cnt, { lab, col: () => HUE.c2, op: () => 0.35, extra: curve })}`)}
      ${card(5, '', 'Area is chance', `<p>For the curve, the chance of a range is the area under the curve between two times, and the whole area is 1. Adding bars was the same idea in steps of 0.1 seconds. The bars reach half a tenth past each end of the range, so their count is a little larger than the curve’s area between the exact times. The integral in The math, ∫ f(x) dx, adds up thin strips of area the same way.</p>`)}`;
  },
};

/* Mean and median: line the café up by pay, take the middle person, then the even split; then one person gets rich. */
V.center.how = {
  title: () => 'How the mean and the median are worked out',
  start: () => ({ top: 80 }),
  render(s) {
    const pay = [22, 28, 33, 39, 44, 51, 58, 67, s.top], sum = pay.reduce((a, b) => a + b, 0), m = r1(sum / 9), med = 44, X = (v) => 20 + (300 * Math.min(v, 100)) / 100;
    const below = pay.filter((v) => v < m).map((v) => r1(m - v)), above = pay.filter((v) => v > m).map((v) => r1(v - m)), dMed = pay.map((v) => Math.abs(v - med)), dMean = pay.map((v) => r1(Math.abs(v - m)));
    const sMed = dMed.reduce((a, b) => a + b, 0), sMean = r1(dMean.reduce((a, b) => a + b, 0)), off = s.top > 100;
    const row = svg(78, `${pay.map((v, i) => hDot(X(v), 34, i === 4 ? HUE.c1 : INK, 5)).join('')}${off ? hText(318, 56, `${many(s.top)} →`, INK, 'end') : ''}<path d="M${X(Math.min(m, 100))} 12V52" stroke="${HUE.c3}" stroke-width="2.4"/>${hText(X(Math.min(m, 100)), 10, m > 100 ? `mean ${fc1(m)} →` : `mean ${f1(m)}`, HUE.c3, m > 100 ? 'end' : 'middle')}${hText(X(med), 66, 'median 44', HUE.c1)}`);
    return `<p>Nine people in a café, with yearly pay in thousands of dollars. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('median =', ['c1', '44', 'the 5th of 9', 1], ' mean =', ['c3', many(sum), 'all pay', 2], '÷', ['c3', '9', 'people', 2])}<p class="res">mean = <b>${fc1(m)}</b> thousand, median = <b>44</b> thousand</p>
      ${hTry(s, 'top', [80, 400, 5000], (o) => (o === 5000 ? 'Top earner: $5 million' : `Top earner: $${o}k`), 'Change one person.')}
      ${card(1, 'c1', 'The median: the middle person', `<p>Line the 9 people up from lowest to highest pay. Four people make less than the 5th person, and four make more.</p><p class="calc">${pay.map((v, i) => (i === 4 ? paint('c1', `<b>${v}</b>`) : many(v))).join(', ')}</p>${row}<p>The median is the 5th person’s pay: ${paint('c1', '44')} thousand.</p>`)}
      ${card(2, 'c3', 'The mean: an even split', `<p>Put all the pay in one pot and share the pot evenly.</p><p class="calc">${pay.map(many).join(' + ')} = ${many(sum)}<br>${many(sum)} ÷ 9 = ${paint('c3', fc1(m))}</p>`)}
      ${card(3, 'c2', 'The mean is the balance point', `<p>Distances below the mean and distances above it add to the same amount, so the line of people balances at the mean.</p><p class="calc">below: ${below.map(fc1).join(' + ')}${below.length > 1 ? ` = ${fc1(below.reduce((a, b) => a + b, 0))}` : ''}<br>above: ${above.map(fc1).join(' + ')}${above.length > 1 ? ` = ${fc1(above.reduce((a, b) => a + b, 0))}` : ''}</p><p>The two totals match, apart from rounding. ${off ? `One person far above the mean balances many people below it, so the mean moves up to ${fc1(m)}.` : 'Nobody is far away, so the mean and the median are close.'}</p>`)}
      ${card(4, 'c4', 'How far everyone is from each center', `<p>The median gives the smallest total distance. The mean gives the smallest total of squared distances.</p><p class="calc">from the median: ${dMed.join(' + ')} = ${paint('c4', many(sMed))}<br>from the mean: ${dMean.map(fc1).join(' + ')} = ${fc1(sMean)}</p>`)}
      ${card(5, '', 'What one person can do', `${s.top === 80 ? '<p>Each extra thousand the top earner makes goes into the pot and is shared by 9 people. Raising the top pay by 9 thousand would lift the mean by:</p><p class="calc">9 ÷ 9 = 1</p><p>Try a bigger top pay with the buttons above.</p>' : `<p>Raising the top pay from 80 to ${many(s.top)} adds ${many(s.top - 80)} to the pot. Shared by 9 people, the mean rises by:</p><p class="calc">(${many(s.top)} − 80) ÷ 9 = ${f1((s.top - 80) / 9)}</p>`}<p>The median stays 44, because the 5th person is the same. Changing one person can only nudge the median, at most to a neighbor’s pay. To drag it anywhere you like, you would have to change 5 of the 9.</p>`)}`;
  },
};

/* Percentiles: 20 children in a line by height; the quartiles split the line, and the box plot draws the splits. */
V.pct.how = {
  title: () => 'How percentiles and a box plot are worked out',
  start: () => ({ k: 'usual' }),
  render(s) {
    const h = arr(20, (i) => Math.round(140 + 6 * NZ[i * 67 + 5])).sort((a, b) => a - b); if (s.k === 'tall') h[19] = 172;
    const q = (a, b) => r1((h[a - 1] + h[b - 1]) / 2), q1 = q(5, 6), q2 = q(10, 11), q3 = q(15, 16), iqr = r1(q3 - q1), hiF = r1(q3 + 1.5 * iqr), loF = r1(q1 - 1.5 * iqr), out = h.filter((v) => v > hiF || v < loF), inn = h.filter((v) => v <= hiF && v >= loF);
    const kid = h[17], under = h.filter((v) => v < kid).length, X = (v) => 20 + (300 * (v - 122)) / 54;
    const line = svg(80, `${h.map((v, i) => { const k = h.slice(0, i).filter((w) => w === v).length; return hDot(X(v), 52 - k * 9, i === 17 ? HUE.c4 : INK, 3.6); }).join('')}<path d="M20 60H320" stroke="#85748f"/>${[130, 140, 150, 160, 170].map((v) => hText(X(v), 74, `${v}`)).join('')}`);
    const boxp = svg(76, `<path d="M${X(Math.min(...inn))} 30H${X(q1)}M${X(q3)} 30H${X(Math.max(...inn))}" stroke="${INK}" stroke-width="2"/><rect x="${X(q1)}" y="16" width="${X(q3) - X(q1)}" height="28" fill="${HUE.c2}" fill-opacity="0.25" stroke="${HUE.c2}" stroke-width="2"/><path d="M${X(q2)} 16V44" stroke="${HUE.c1}" stroke-width="2.6"/>${out.map((v) => hDot(X(v), 30, '#fff', 3.6)).join('')}${[130, 140, 150, 160, 170].map((v) => hText(X(v), 68, `${v}`)).join('')}<path d="M20 54H320" stroke="#85748f"/>`);
    return `<p>Twenty ten-year-olds, measured in centimeters. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq(['c2', f1(q1), '25th', 2], ['c1', f1(q2), '50th', 1], ['c2', f1(q3), '75th', 2], '· box:', ['c3', f1(iqr), 'middle half', 3])}<p class="res">${out.length ? `${out.length === 1 ? 'One child is' : `${out.length} children are`} drawn alone, beyond ${f1(hiF)} or below ${f1(loF)}` : `No child is beyond ${f1(loF)} to ${f1(hiF)}`}</p>
      ${hTry(s, 'k', ['usual', 'tall'], (o) => (o === 'usual' ? 'Usual heights' : 'One very tall child'), 'Change the tallest child.')}
      ${card(1, 'c1', 'Line the children up', `<p>Sort the 20 heights from shortest to tallest. The median sits halfway, between the 10th and 11th children.</p><p class="calc">${h.map((v, i) => (i === 9 || i === 10 ? paint('c1', v) : v)).join(', ')}</p><p class="calc">(${h[9]} + ${h[10]}) ÷ 2 = ${paint('c1', f1(q2))}</p>${line}`)}
      ${card(2, 'c2', 'Split the line into quarters', `<p>The 25th percentile sits between the 5th and 6th children, and the 75th between the 15th and 16th. Five children fall in each quarter.</p><p class="calc">(${h[4]} + ${h[5]}) ÷ 2 = ${paint('c2', f1(q1))}<br>(${h[14]} + ${h[15]}) ÷ 2 = ${paint('c2', f1(q3))}</p><p>Small groups leave room for choice: statistics programs use several slightly different rules for where a percentile sits between two children.</p>`)}
      ${card(3, 'c3', 'The box and its limits', `<p>The box holds the middle half. Its width is the interquartile range. Lines reach out to the last child within 1.5 box widths of the box.</p><p class="calc">${f1(q3)} − ${f1(q1)} = ${paint('c3', f1(iqr))}<br>${f1(q3)} + 1.5 × ${f1(iqr)} = ${f1(hiF)}<br>${f1(q1)} − 1.5 × ${f1(iqr)} = ${f1(loF)}</p>${boxp}<p>${out.length ? `A white dot is a child beyond those limits: ${out.join(' and ')} cm.` : 'Every child is within the limits, so no white dot is drawn.'}</p>`)}
      ${card(4, 'c4', 'One child’s percentile', `<p>The violet child is ${kid} cm tall. Count the children who are shorter.</p><p class="calc">${under} ÷ 20 = ${paint('c4', `${(100 * under) / 20}%`)}</p><p>This child is in about the ${nth((100 * under) / 20)} percentile: taller than ${(100 * under) / 20}% of the group.</p>`)}
      ${card(5, '', 'Why percentiles stay put', `<p>${s.k === 'tall' ? 'The tallest child is now 172 cm, yet the median and the box did not move, because the same children are still in the middle.' : 'Try “One very tall child” above: the median and the box stay where they are.'} The mean would move, because every height counts in the even split.</p>`)}`;
  },
};

/* Expected value: each prize times its chance, added up; then checked against 1,400 tickets. */
V.ev.how = {
  title: () => 'How the expected value is worked out',
  start: () => ({ g: 'raffle' }),
  render(s) {
    const G = { raffle: [[100, 0.01]], two: [[100, 0.01], [20, 0.05]], big: [[300, 0.005]] }[s.g], parts = G.map(([x, p]) => r2(x * p)), E = r2(parts.reduce((a, b) => a + b, 0)), win = G.map(([, p]) => Math.round(N * p)), money = G.map(([x], i) => x * win[i]), all = money.reduce((a, b) => a + b, 0), lose = r1(100 * (1 - G.reduce((a, [, p]) => a + p, 0)));
    const mixE = hMix(N, 5), kind = arr(N, (i) => { let c = 0; for (let k = 0; k < G.length; k++) { c += win[k]; if (mixE[i] < c) return k; } return -1; });
    return `<p>A ticket costs $2. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('expected prize =', ...G.flatMap(([x, p], i) => [...(i ? ['+'] : []), ['c1', `$${x}`, 'prize', 1], '×', ['c2', p, 'chance', 1]]))}<p class="res">= <b>$${E.toFixed(2)}</b> per ticket, so a $2 ticket gains ${E >= 2 ? `$${(E - 2).toFixed(2)}` : `−$${(2 - E).toFixed(2)}`} on average</p>
      ${hTry(s, 'g', ['raffle', 'two', 'big'], (o) => ({ raffle: '1 in 100 wins $100', two: 'Add 1 in 20 wins $20', big: '1 in 200 wins $300' })[o], 'Try another game.')}
      ${card(1, 'c1', 'List what can happen', `<p>${G.map(([x, p]) => `A ticket wins $${x} with chance ${p}`).join('. ')}. Otherwise the ticket wins nothing, ${lose}% of the time.</p>${hGrid(N, (i) => (kind[i] === 0 ? HUE.c3 : kind[i] === 1 ? HUE.c1 : DIM))}<p>Each square is one ticket out of 1,400. ${G.length > 1 ? 'Pink tickets win $100, and teal tickets win $20.' : `Pink tickets win $${G[0][0]}.`}</p>`)}
      ${card(2, 'c2', 'Multiply each prize by its chance', `<p>A rare big prize and a common small prize can be worth the same.</p><p class="calc">${G.map(([x, p], i) => `${x} × ${p} = ${paint('c2', parts[i].toFixed(2))}`).join('<br>')}<br>0 × ${f2(lose / 100)} = 0</p>`)}
      ${card(3, 'c3', 'Add the pieces', `<p class="calc">${parts.map((v) => v.toFixed(2)).join(' + ')} + 0 = ${paint('c3', E.toFixed(2))}</p><p>The expected prize is $${E.toFixed(2)}. Subtract the price to get the expected gain:</p><p class="calc">${E.toFixed(2)} − 2 = ${minus((E - 2).toFixed(2))}</p>`)}
      ${card(4, 'c4', 'Check with 1,400 tickets', `<p>Buy every ticket in the picture and count the money.</p><p class="calc">${G.map(([x, p], i) => `1,400 × ${p} = ${win[i]} winners, and ${win[i]} × ${x} = ${many(money[i])}`).join('<br>')}<br>${many(all)} ÷ 1,400 = ${paint('c4', (all / N).toFixed(2))} per ticket</p><p>The tickets cost 1,400 × 2 = 2,800 dollars, and paid back ${many(all)} dollars.</p>`)}
      ${card(5, '', 'What the average hides', `<p>No single ticket pays $${E.toFixed(2)}: each ticket pays ${G.map(([x]) => `$${x}`).join(', ')} or nothing. The expected value is the average over many tickets. Most tickets, ${lose}%, lose the whole $2, so the expected value says nothing about risk.</p>`)}`;
  },
};

/* Law of large numbers: roll by roll, the average settles near 3.5 while the total drifts. */
V.lln.how = {
  title: () => 'How the running average settles',
  start: () => ({ p: 1 }),
  render(s) {
    const off = { 1: 3, 2: 501, 3: 902 }[s.p], roll = arr(1000, (i) => 1 + Math.floor(6 * u[(off + i * 37) % N])), tot = (n) => roll.slice(0, n).reduce((a, b) => a + b, 0), at = [10, 100, 1000];
    let run = 0; const avg = roll.map((r, i) => (run += r) / (i + 1)), Xn = (n) => 20 + (300 * Math.log10(n)) / 3, Yv = (v) => 70 - 26 * (v - 3.5);
    const first = roll.slice(0, 10), cum = first.map((_, i) => tot(i + 1));
    return `<p>One person rolls a die 1,000 times and keeps a running average. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('average =', ['c1', 'total', 'step 1', 1], '÷', ['c1', 'rolls', 'step 1', 1], ' typical gap =', ['c3', '1.71', 'one roll', 3], '÷', ['c3', '√rolls', 'step 3', 3])}<p class="res">After 1,000 rolls: ${many(tot(1000))} ÷ 1,000 = <b>${f2(tot(1000) / 1000)}</b></p>
      ${hTry(s, 'p', [1, 2, 3], (o) => `Person ${o}`, 'Try another person.')}
      ${card(1, 'c1', 'Keep a running average', `<p>After each roll, divide the total so far by the number of rolls.</p><p class="calc">rolls: ${first.join(', ')}<br>totals: ${cum.join(', ')}<br>${cum[9]} ÷ 10 = ${paint('c1', f2(cum[9] / 10))}</p>${svg(150, `<path d="M20 ${Yv(3.5)}H320" stroke="${HUE.c2}" stroke-width="1.4"/>${hText(320, Yv(3.5) - 6, '3.5', HUE.c2, 'end')}${hPath(avg.map((v, i) => [Xn(i + 1), Yv(clamp(v, 1, 6))]), HUE.c1, 2)}${[1, 10, 100, 1000].map((n) => hText(Xn(n), 146, many(n))).join('')}`)}<p>The teal line is the running average, from roll 1 on the left to roll 1,000 on the right. Each step to the right is ten times as many rolls.</p>`)}
      ${card(2, 'c2', 'How far from 3.5', `<p>A fair die averages 3.5, the middle of 1 to 6: (1 + 2 + 3 + 4 + 5 + 6) ÷ 6 = 3.5.</p><p class="calc">${at.map((n) => `${n === 1000 ? '1,000' : n} rolls: ${many(tot(n))} ÷ ${n === 1000 ? '1,000' : n} = ${f2(tot(n) / n)}, ${f2(r2(tot(n) / n) - 3.5)} from 3.5`).join('<br>')}</p>`)}
      ${card(3, 'c3', 'The typical gap shrinks', `<p>One roll is typically 1.71 away from 3.5: square each distance from 3.5, average the squares, and take the square root.</p><p class="calc">(2.5² + 1.5² + 0.5² + 0.5² + 1.5² + 2.5²) ÷ 6 = 2.92<br>√2.92 = ${paint('c3', '1.71')}</p><p>An average of many rolls is typically closer, by the square root of the number of rolls:</p><p class="calc">1.71 ÷ √10 = 0.54<br>1.71 ÷ √100 = 0.17<br>1.71 ÷ √1,000 = 0.05</p>`)}
      ${card(4, 'c4', 'The total drifts', `<p>Early luck is not paid back. Compare the total with 3.5 per roll:</p><p class="calc">${at.map((n) => `${many(tot(n))} − 3.5 × ${many(n)} = ${minus(many(r1(tot(n) - 3.5 * n)))}`).join('<br>')}</p><p>The total can drift far from 3.5 per roll, while the average still gets closer, because the drift is divided by more and more rolls.</p>`)}
      ${card(5, '', 'The law', `<p>As the rolls go on, the average gets as close to 3.5 as you like and stays there. The law needs an average to settle on: for some shapes with extreme values, the mean doesn’t exist, and the running average never settles.</p>`)}`;
  },
};

/* Central limit theorem: a love-or-hate movie; every possible average of n ratings, counted exactly. */
V.clt.how = {
  title: (s) => `How averages of ${s.n} ratings pile up`,
  start: () => ({ n: 5 }),
  render(s) {
    const P = [0.35, 0.1, 0.1, 0.1, 0.35], n = s.n; let dist = [1]; for (let k = 0; k < n; k++) { const nx = Array(dist.length + 4).fill(0); dist.forEach((d, j) => P.forEach((p, r) => { nx[j + r] += d * p; })); dist = nx; }
    const avgs = dist.map((_, j) => (n + j) / n), se = r2(1.73 / Math.sqrt(n)), within = dist.reduce((a, d, j) => a + (Math.abs(avgs[j] - 3) <= se + 1e-9 ? d : 0), 0);
    const pick = (q) => { let c = 0; for (let r = 0; r < 5; r++) { c += P[r]; if (q < c) return r + 1; } return 5; }, grp = arr(n, (i) => pick(u[(i * 53 + 11) % N])), gs = grp.reduce((a, b) => a + b, 0);
    return `<p>Imagine a movie that most people rate 1 star or 5 stars. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('spread of averages =', ['c2', '1.73', 'one rating', 2], '÷', ['c3', `√${n}`, 'ratings', 3])}<p class="res">= <b>${f2(se)}</b> stars, and the averages pile into a bell</p>
      ${hTry(s, 'n', [2, 5, 30], (o) => `Average ${o} ratings`, 'Try another group size.')}
      ${card(1, 'c1', 'One rating', `<p>35 in 100 people give 1 star, 35 give 5 stars, and 10 each give 2, 3, or 4 stars.</p>${hBars(P, { lab: [[0, '1★'], [1, '2★'], [2, '3★'], [3, '4★'], [4, '5★']], col: () => HUE.c1 })}<p>The average rating is 3 stars, yet few people give 3 stars.</p>`)}
      ${card(2, 'c2', 'How far one rating is from 3', `<p>Square each distance from 3, weight by how often it happens, and take the square root.</p><p class="calc">0.35 × 2² + 0.1 × 1² + 0 + 0.1 × 1² + 0.35 × 2² = 3<br>√3 = ${paint('c2', '1.73')}</p>`)}
      ${card(3, 'c3', `One group of ${n}`, `<p>Pick ${n} people at random and average their ratings.</p><p class="calc">${n <= 5 ? grp.join(' + ') : `${grp.slice(0, 6).join(' + ')} + … (${n} ratings)`} = ${gs}<br>${gs} ÷ ${n} = ${f2(gs / n)}</p><p>${n === 2 ? 'One 1-star and one 5-star rating average to 3, the middle.' : 'Lows and highs usually mix, so the average lands near the middle.'}</p>`)}
      ${card(4, 'c4', 'Every possible average', `<p>Count every way ${n} ratings can come out, weighted by its chance. Each bar is one possible average.</p>${hBars(dist, { col: (j) => (Math.abs(avgs[j] - 3) <= se + 1e-9 ? HUE.c4 : HUE.c2), op: (j) => (Math.abs(avgs[j] - 3) <= se + 1e-9 ? 0.95 : 0.45), lab: [[0, '1★'], [Math.round((dist.length - 1) / 2), '3★'], [dist.length - 1, '5★']] })}<p class="calc">1.73 ÷ √${n} = ${f2(se)}</p><p>Violet averages are within ${f2(se)} stars of 3: ${Math.round(100 * within)}% of groups. For a perfect bell, 68% would be.</p>`)}
      ${card(5, '', 'Why a bell appears', `<p>Most groups are a mix of high and low ratings, so averages near the middle can happen in many more ways than averages at the edges. ${n < 30 ? 'Try 30 ratings: the bars form a smooth bell, even though one rating looks nothing like a bell.' : 'With 30 ratings the bars form a smooth bell, even though one rating looks nothing like a bell.'}</p>`)}`;
  },
};

/* Conditional probability: keep only the days you know about, then count again. */
V.cond.how = {
  title: () => 'How a conditional chance is counted',
  start: () => ({ k: 'cloudy' }),
  render(s) {
    const mixC = hMix(N, 3), kinds = arr(N, (i) => { const j = mixC[i]; return j < 252 ? 0 : j < 420 ? 1 : j < 518 ? 2 : 3; }); // 0 cloudy rain, 1 cloudy dry, 2 clear rain, 3 clear dry
    const K = { cloudy: { keep: [0, 1], hit: [0], top: 252, all: 420, what: 'cloudy mornings', given: 'a cloudy morning', ask: 'rain' }, clear: { keep: [2, 3], hit: [2], top: 98, all: 980, what: 'clear mornings', given: 'a clear morning', ask: 'rain' }, rain: { keep: [0, 2], hit: [0], top: 252, all: 350, what: 'rainy days', given: 'rain', ask: 'a cloudy morning' } }[s.k];
    const kept = kinds.filter((k) => K.keep.includes(k)), P = Math.round((100 * K.top) / K.all), col = (k) => (k === 0 || k === 2 ? HUE.c3 : HUE.c1);
    return `<p>A city with 1,400 days of records. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq(`chance of ${K.ask}, given ${K.given} =`, ['c3', K.top, 'both', 3], '÷', ['c4', K.all, K.what, 2])}<p class="res">= <b>${P}%</b></p>
      ${hTry(s, 'k', ['cloudy', 'clear', 'rain'], (o) => ({ cloudy: 'Given a cloudy morning', clear: 'Given a clear morning', rain: 'Given rain' })[o], 'Change what you know.')}
      ${card(1, 'c1', 'All the days', `<p>Pink days had rain, and teal days stayed dry.</p>${hGrid(N, (i) => col(kinds[i]))}<p class="calc">350 ÷ 1,400 = 25% of all days had rain</p>`)}
      ${card(2, 'c4', `Keep only the ${K.what}`, `<p>You know ${s.k === 'rain' ? 'that it rained' : `the morning was ${s.k}`}, so every other day is crossed out.</p>${hGrid(N, (i) => (K.keep.includes(kinds[i]) ? col(kinds[i]) : DIM))}<p class="calc">${paint('c4', K.all)} days are left</p>`)}
      ${card(3, 'c3', 'Count again among those days', `<p>${s.k === 'rain' ? 'Among rainy days, count the ones that began cloudy.' : 'Among the days left, count the rainy ones.'}</p>${hGrid(kept.length, (i) => (K.hit.includes(kept[i]) ? HUE.c3 : s.k === 'rain' ? HUE.c4 : HUE.c1), 30, 10)}${s.k === 'rain' ? '<p>Pink days began cloudy, and violet days began clear.</p>' : ''}<p class="calc">${paint('c3', K.top)} ÷ ${K.all} = ${P}%</p>`)}
      ${card(4, '', 'The same steps with chances', `<p>Divide the chance of both by the chance of what you know.</p><p class="calc">${K.top} ÷ 1,400 = ${f1((100 * K.top) / N)}%<br>${K.all} ÷ 1,400 = ${f1((100 * K.all) / N)}%<br>${f1((100 * K.top) / N)}% ÷ ${f1((100 * K.all) / N)}% = ${P}%</p>`)}
      ${card(5, '', 'Flipping the question changes the answer', `<p>The chance of rain given a cloudy morning, 252 ÷ 420 = 60%, is not the chance of a cloudy morning given rain, 252 ÷ 350 = 72%. Both count the same 252 days, but out of different groups.</p>`)}`;
  },
};

/* Odds: the same days compared two ways, rainy with all, and rainy with dry. */
V.odds.how = {
  title: () => 'How a chance becomes odds, and back',
  start: () => ({ p: 25 }),
  render(s) {
    const rain = (N * s.p) / 100, dry = N - rain, o = r2(rain / dry), o2 = r2(2 * o), back = r2(o2 / (1 + o2)), g = [[1, 3], [1, 1], [3, 1], [9, 1]][[25, 50, 75, 90].indexOf(s.p)];
    const mix = hMix(N, 9), bar = (v, c, y, t) => `<rect x="20" y="${y}" width="${(v / N) * 300}" height="18" rx="4" fill="${c}" opacity="0.85"/>${hText(24 + (v / N) * 300, y + 14, t, c, 'start', 13)}`;
    return `<p>A city has 1,400 days of weather records. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('chance =', ['c3', many(rain), 'rainy days', 1], '÷', ['c4', '1,400', 'all days', 1], ' odds =', ['c3', many(rain), 'rainy days', 2], '÷', ['c1', many(dry), 'dry days', 2])}<p class="res">chance <b>${s.p}%</b>, odds <b>${g[0]} to ${g[1]}</b></p>
      ${hTry(s, 'p', [25, 50, 75, 90], (o2_) => `${o2_}% chance`, 'Try another chance of rain.')}
      ${card(1, 'c4', 'A chance compares rainy days with all days', `${hGrid(N, (i) => (mix[i] < rain ? HUE.c3 : HUE.c1))}<p class="calc">${many(rain)} ÷ 1,400 = ${paint('c4', `${s.p}%`)}</p><p>Pink days had rain, and teal days stayed dry.</p>`)}
      ${card(2, 'c1', 'Odds compare rainy days with dry days', `${svg(54, bar(rain, HUE.c3, 4, `${many(rain)} rainy`) + bar(dry, HUE.c1, 30, `${many(dry)} dry`))}<p class="calc">${many(rain)} ÷ ${many(dry)} = ${paint('c1', f2(o))}</p><p>In small groups: ${g[0]} rainy day${g[0] > 1 ? 's' : ''} for every ${g[1]} dry day${g[1] > 1 ? 's' : ''}, so the odds are ${g[0]} to ${g[1]}.</p>`)}
      ${card(3, 'c2', 'From odds back to a chance', `<p>Odds of ${g[0]} to ${g[1]} mean ${g[0]} rainy day${g[0] > 1 ? 's' : ''} out of every ${g[0] + g[1]} days. With decimals, divide the odds by 1 plus the odds:</p><p class="calc">${f2(o)} ÷ (1 + ${f2(o)}) = ${paint('c2', f2(r2(o / (1 + o))))}</p>`)}
      ${card(4, 'c3', 'Doubling the odds does not double the chance', `<p>Double the odds of rain:</p><p class="calc">${f2(o)} × 2 = ${f2(o2)}<br>${f2(o2)} ÷ (1 + ${f2(o2)}) = ${paint('c3', f2(back))}</p><p>The chance goes from ${s.p}% to ${Math.round(back * 100)}%, not to ${2 * s.p}%. ${2 * s.p > 100 ? `A chance can’t pass 100%, but odds can grow without limit.` : 'Odds and chances only agree when rain is rare.'}</p>`)}
      ${card(5, '', 'Odds for and against', `<p>Betting odds are usually quoted against: ${g[1]} to ${g[0]} against rain is the same as ${g[0]} to ${g[1]} for rain. Odds run from 0 up without limit, while a chance stays between 0 and 1, which is why some models, such as logistic regression, work with odds.</p>`)}`;
  },
};

/* Binomial: the chance of one order of makes and misses, times the number of orders. */
V.binom.how = {
  title: (s) => `How the chance of ${s.p === 0.5 ? 5 : s.p === 0.7 ? 7 : 3} makes in 10 is worked out`,
  start: () => ({ p: 0.7 }),
  render(s) {
    const n = 10, p = s.p, q = r1(1 - p), k = Math.round(n * p), mm = Math.min(k, n - k); let Cn = 1; for (let j = 1; j <= mm; j++) Cn = (Cn * (n - mm + j)) / j;
    const a = Math.round(p ** k * 1e5) / 1e5, b = Math.round(q ** (n - k) * 1e5) / 1e5, ab = Math.round(a * b * 1e6) / 1e6, P = r3(Cn * ab), dist = binom(n, p), m = r1(n * p), v = r2(n * p * q);
    const mo = hMix(n, 4), order = arr(n, (i) => (mo[i] < k ? '✓' : '✗')).join(' ');
    const times = (x, t) => arr(t, () => x).join(' × ');
    return `<p>A player makes ${Math.round(p * 100)}% of free throws and takes 10 in a game. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('chance =', ['c2', many(Cn), 'orders', 2], '×', ['c1', ab, 'one order', 1])}<p class="res">= <b>${P}</b>: about ${Math.round(P * 100)} games in 100 end with exactly ${k} made</p>
      ${hTry(s, 'p', [0.7, 0.5, 0.3], (o) => `Makes ${Math.round(o * 100)}%`, 'Try another player.')}
      ${card(1, 'c1', `One order with ${k} made`, `<p>Take one order, such as ${order}. The shots don’t affect each other, so multiply their chances: ${p} for each make and ${q} for each miss.</p><p class="calc">${times(p, k)} = ${a}<br>${n - k ? `${times(q, n - k)} = ${b}<br>${a} × ${b} = ${paint('c1', ab)}` : ''}</p>`)}
      ${card(2, 'c2', 'Count the orders', `<p>Any ${k} of the 10 shots can be the makes. Choose them one at a time, then divide by the ways to arrange the ones chosen:</p><p class="calc">${mm ? `${arr(mm, (j) => n - j).join(' × ')} ÷ (${arr(mm, (j) => mm - j).join(' × ')}) = ${paint('c2', many(Cn))}` : '1'}</p><p>Each of the ${many(Cn)} orders has the same chance, ${ab}.</p>`)}
      ${card(3, 'c3', 'Multiply', `<p class="calc">${many(Cn)} × ${ab} = ${paint('c3', P)}</p><p>Every count gets the same treatment. Here are all eleven chances, from 0 made to 10 made:</p>${hBars(dist, { col: (j) => (j === k ? HUE.c3 : HUE.c2), op: (j) => (j === k ? 0.95 : 0.5), lab: arr(11, (j) => [j, `${j}`]) })}`)}
      ${card(4, 'c4', 'Center and spread', `<p>The pile centers on 10 × ${p}, and its spread comes from the chance of a make times the chance of a miss:</p><p class="calc">10 × ${p} = ${m}<br>10 × ${p} × ${q} = ${f2(v)}<br>√${f2(v)} = ${paint('c4', f2(Math.sqrt(v)))}</p><p>So most games land within about ${f1(Math.sqrt(v))} makes of ${m}.</p>`)}
      ${card(5, '', 'When the count is not binomial', `<p>The steps assume every shot has the same chance and no shot affects the next one. A tired player, or one who gets nervous after a miss, breaks both rules, and the counts spread differently.</p>`)}`;
  },
};

/* Poisson: random arrivals, their gaps, and how much a day's count varies. */
V.poisson.how = {
  title: () => 'How random arrivals are counted',
  start: () => ({ r: 40 }),
  render(s) {
    const lam = s.r, gap = 600 / lam, P = [Math.exp(-lam)]; for (let k = 1; k <= lam * 2 + 30; k++) P.push((P[k - 1] * lam) / k);
    const sd = r2(Math.sqrt(lam)), lo = Math.ceil(lam - sd), hi = Math.floor(lam + sd), within = P.slice(lo, hi + 1).reduce((a, b) => a + b, 0), busy = Math.round(lam + 1.5 * Math.sqrt(lam)), tail = P.slice(busy).reduce((a, b) => a + b, 0);
    const pk = r3(P[lam]) || +P[lam].toPrecision(3), next = r3((pk * lam) / (lam + 1)); let t = 0; const times = []; for (let i = 0; t < 600 && i < 2000; i++) { t += -gap * Math.log(1 - u[(i * 11 + 7) % N]); if (t < 600) times.push(t); }
    const w0 = Math.max(0, Math.floor(lam - 4 * Math.sqrt(lam))), w1 = Math.ceil(lam + 4 * Math.sqrt(lam)), show = P.slice(w0, w1 + 1), Xt = (m) => 20 + m / 2;
    return `<p>Customers walk into a café at random, ${lam} a day on average over a 10-hour day. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('typical gap =', ['c1', '600', 'minutes', 1], '÷', ['c1', lam, 'customers', 1], ' day-to-day spread =', ['c4', `√${lam}`, 'step 4', 4])}<p class="res">gap <b>${f1(gap)} minutes</b>, spread <b>${f2(sd)} customers</b></p>
      ${hTry(s, 'r', [10, 40, 160], (o) => `${o} a day`, 'Try a quieter or busier café.')}
      ${card(1, 'c1', 'One day of arrivals', `${svg(46, `<path d="M20 30H320" stroke="#85748f"/>${times.map((m) => `<path d="M${Xt(m).toFixed(1)} 12V30" stroke="${HUE.c1}" stroke-width="1.6"/>`).join('')}${[0, 2, 4, 6, 8, 10].map((h) => hText(Xt(h * 60), 44, `${h}h`)).join('')}`)}<p>Each tick is one customer: ${times.length} today. Random arrivals bunch up and leave long gaps.</p><p class="calc">600 ÷ ${lam} = ${paint('c1', f1(gap))} minutes between customers, on average</p>`)}
      ${card(2, 'c2', 'Long gaps happen', `<p>The chance that a gap lasts longer than ${f1(gap)} minutes, one typical gap, is about 0.37. Each further ${f1(gap)} minutes multiplies by 0.37 again:</p><p class="calc">0.37 × 0.37 = 0.14<br>0.37 × 0.37 × 0.37 × 0.37 = 0.02</p><p>So about 2 gaps in 100 last four times the typical gap. That number, 0.37, is 1 ÷ e.</p>`)}
      ${card(3, 'c3', 'The chance of each count', `<p>The chance of exactly ${lam} customers is ${pk}. Each next count multiplies by ${lam} and divides by that count:</p><p class="calc">${pk} × ${lam} ÷ ${lam + 1} = ${paint('c3', next)}</p>${hBars(show, { col: (j) => (j + w0 >= lo && j + w0 <= hi ? HUE.c4 : HUE.c3), op: (j) => (j + w0 >= lo && j + w0 <= hi ? 0.95 : 0.5), lab: [[0, `${w0}`], [lam - w0, `${lam}`], [w1 - w0, `${w1}`]] })}`)}
      ${card(4, 'c4', 'How much days differ', `<p>For random arrivals, the spread of the daily count is the square root of the average count.</p><p class="calc">√${lam} = ${paint('c4', f2(sd))}</p><p>Violet bars above are within one spread of ${lam}, from ${lo} to ${hi} customers: ${Math.round(100 * within)}% of days.</p>`)}
      ${card(5, '', 'A busy day needs no reason', `<p>About ${Math.round(100 * tail)} days in 100 bring ${busy} or more customers, with nothing special going on. Before looking for a cause, check whether the count is beyond what random arrivals give.</p>`)}`;
  },
};

/* Heavy tails: ten people's wealth from a tail rule, and how much the top two hold. */
V.heavy.how = {
  title: () => 'How a heavy tail concentrates the total',
  start: () => ({ a: 1.16 }),
  render(s) {
    const x = arr(10, (i) => Math.round(50 * ((i + 0.5) / 10) ** (-1 / s.a))), tot = x.reduce((a, b) => a + b, 0), top = x[0] + x[1], sh = Math.round((100 * top) / tot), mean0 = r1(tot / 10), med = r1((x[4] + x[5]) / 2), big = Math.round(100 * 0.2 ** (1 - 1 / s.a)), d2 = r2(2 ** s.a);
    const H = Math.max(...x), bars = svg(140, x.map((v, i) => `<rect x="${24 + i * 29.5}" y="${118 - (v / H) * 108}" width="24" height="${(v / H) * 108}" fill="${i < 2 ? HUE.c3 : HUE.c2}" opacity="${i < 2 ? 0.95 : 0.55}"/>${hText(36 + i * 29.5, 134, many(v))}`).join('') + '<path d="M20 118H320" stroke="#85748f"/>');
    return `<p>Ten people’s savings, in thousands of dollars, drawn from a tail rule. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('top 2 share =', ['c3', many(top), 'top 2', 2], '÷', ['c2', many(tot), 'everyone', 1])}<p class="res">= <b>${sh}%</b> of all the savings</p>
      ${hTry(s, 'a', [1.16, 2, 4], (o) => `Tail ${o}`, 'A smaller number means a heavier tail.')}
      ${card(1, 'c2', 'Ten people, richest first', `${bars}<p class="calc">${x.map(many).join(' + ')} = ${paint('c2', many(tot))}</p>`)}
      ${card(2, 'c3', 'What the top two hold', `<p class="calc">${many(x[0])} + ${many(x[1])} = ${paint('c3', many(top))}<br>${many(top)} ÷ ${many(tot)} = ${sh}%</p><p>Two people in ten, 20%, hold ${sh}% of the savings. With many people and a tail of ${s.a}, the top 20% hold about ${big}%.</p>`)}
      ${card(3, 'c1', 'The average doesn’t describe most people', `<p class="calc">mean: ${many(tot)} ÷ 10 = ${paint('c1', f1(mean0))}<br>median: (${x[4]} + ${x[5]}) ÷ 2 = ${f1(med)}</p><p>${mean0 > 1.3 * med ? 'The mean is far above the middle person, pulled up by the richest.' : 'With a lighter tail, the mean stays close to the middle person.'}</p>`)}
      ${card(4, 'c4', 'The tail rule', `<p>The chance of having more than some amount falls slowly as the amount grows. Doubling the amount divides the chance by 2 to the power ${s.a}:</p><p class="calc">2 to the power ${s.a} is ${d2}</p><p>So people with twice as much are only ${d2} times rarer. ${s.a < 2 ? 'Very large fortunes keep turning up.' : 'Large values thin out faster.'}</p>`)}
      ${card(5, '', 'When averages break', `<p>With a tail number of 2 or less, the spread is endless: the standard deviation of a sample keeps growing as you add people. With 1 or less, even the mean is endless. Then a sample’s average mostly tells you about its richest member.</p>`)}`;
  },
};

/* Extreme values: the wettest day of each year, its own bell-like shape, and the 100-year storm. */
V.evt.how = {
  title: (s) => `How the ${s.T}-year storm is estimated`,
  start: () => ({ T: 100 }),
  render(s) {
    const rnd = hRand(7), yr = arr(30, () => { let m = 0; for (let i = 0; i < 100; i++) m = Math.max(m, -8 * Math.log(1 - rnd())); return Math.round(m); }), srt = [...yr].sort((a, b) => b - a);
    const Y = { 10: 2.25, 100: 4.6, 1000: 6.91 }[s.T], [rLo, rHi] = { 10: [48, 63], 100: [61, 89], 1000: [73, 114] }[s.T], xT = r1(36.8 + 8 * Y), yrs = r3((1 - 1 / s.T) ** 100), hit = r3(1 - yrs), Xm = (v) => 20 + (300 * (v - 20)) / 70;
    const pileS = (() => { const seen = {}; return yr.map((v) => { const k = (seen[v] = (seen[v] ?? -1) + 1); return hDot(Xm(v), 70 - k * 8, HUE.c1, 3.6); }).join(''); })();
    return `<p>A city gets about 100 rainy days a year. A typical rainy day brings 8 mm, and a few bring much more. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('storm =', ['c1', '36.8', 'usual wettest day', 2], '+', ['c2', '8', 'step size', 2], '×', ['c3', Y, `${s.T}-year`, 3])}<p class="res">= <b>${xT} mm</b> in one day, expected once in ${many(s.T)} years</p>
      ${hTry(s, 'T', [10, 100, 1000], (o) => `${many(o)}-year storm`, 'Try a rarer storm.')}
      ${card(1, 'c1', 'Keep only the wettest day of each year', `<p>For 30 years, keep one day per year: the wettest of its 100 rainy days.</p><p class="calc">${srt.join(', ')} mm</p>${svg(92, `${pileS}<path d="M20 76H320" stroke="#85748f"/>${[20, 40, 60, 80].map((v) => hText(Xm(v), 90, `${v} mm`)).join('')}`)}<p>Each dot is one year’s wettest day. None of the 30 is below ${Math.min(...yr)} mm, though most rainy days bring under 10 mm.</p>`)}
      ${card(2, 'c2', 'Where the wettest days center', `<p>For a typical rainy day of 8 mm, the wettest of 100 days centers near 8 mm times the natural log of 100, the power of e (a fixed number, about 2.72) that gives 100:</p><p class="calc">8 × 4.605 = ${paint('c2', '36.8')} mm</p><p>Years then differ in steps of about 8 mm, the size of a typical rainy day.</p>`)}
      ${card(3, 'c3', `How many steps out the ${s.T}-year storm sits`, `<p>The wettest days follow a shape called the Gumbel curve. Its table says a storm with chance 1 in ${many(s.T)} each year sits ${Y} steps above the center.</p><p class="calc">36.8 + 8 × ${Y} = ${paint('c3', xT)} mm</p><p>${xT > srt[0] ? `No year in the 30-year record was this wet: the curve lets the city plan for storms nobody has measured.` : `The 30-year record already holds a day this wet.`}</p><p>Here the rain is made up, so its settings, 100 rainy days of about 8 mm, are known. A real city must estimate them from its own 30 years, and that estimate is shaky: from 30 years, this storm’s estimate could easily land anywhere from ${rLo} to ${rHi} mm.</p>`)}
      ${card(4, 'c4', `A ${s.T}-year storm in one century`, `<p>Each year, the chance of no ${s.T}-year storm is 1 − 1/${s.T}. For 100 years in a row, multiply that chance by itself 100 times, which gives ${yrs}.</p><p class="calc">1 − ${yrs} = ${paint('c4', hit)}</p><p>${hit > 0.995 ? `So a city is almost certain (more than 99%) to see at least one ${s.T}-year storm in a century.` : `So a city has about a ${Math.round(100 * hit)}% chance of seeing at least one ${s.T}-year storm in a century.`}</p>`)}
      ${card(5, '', 'The rule behind the shape', `<p>Whatever the shape of single days, the largest of many days settles into one of three related shapes, if it settles at all. Rain like this, with a thin tail, gives the Gumbel shape. Rivers and wind often need the other two.</p>`)}`;
  },
};

/* Copulas: turn each stock's days into ranks; the picture of ranks is the link; count crashes together. */
V.copula.how = {
  title: () => 'How a link between two stocks is measured',
  start: () => ({ c: 'crash' }),
  render(s) {
    const n = N, ra = (v) => { const r = new Float32Array(n); arr(n, (i) => i).sort((p, q) => v[p] - v[q]).forEach((i, k) => { r[i] = (k + 0.5) / n; }); return r; };
    const A = EV, B = s.c === 'none' ? EV2 : s.c === 'even' ? ra(arr(n, (i) => 0.7 * NZ[i] + Math.sqrt(1 - 0.49) * NZ2[i])) : ra(arr(n, (i) => (((EV2[i] ** (-2 / 3) - 1) * EV[i] ** -2) + 1) ** -0.5));
    const lowA = arr(n, (i) => i).filter((i) => A[i] < 0.1), both = lowA.filter((i) => B[i] < 0.1).length, hiA = arr(n, (i) => i).filter((i) => A[i] > 0.9), boom = hiA.filter((i) => B[i] > 0.9).length;
    const day = [12, 40, 401, 777, 1203], mv = (v) => sgn(4 * QN(v)), sq = svg(214, `<rect x="20" y="8" width="200" height="200" fill="none" stroke="#85748f"/><rect x="20" y="188" width="20" height="20" fill="${HUE.c3}" opacity="0.25"/><rect x="200" y="8" width="20" height="20" fill="${HUE.c1}" opacity="0.25"/>${arr(n, (i) => (i % 2 ? '' : `<circle cx="${(20 + 200 * A[i]).toFixed(1)}" cy="${(208 - 200 * B[i]).toFixed(1)}" r="1.4" fill="${A[i] < 0.1 && B[i] < 0.1 ? HUE.c3 : A[i] > 0.9 && B[i] > 0.9 ? HUE.c1 : INK}" opacity="0.8"/>`)).join('')}${hText(230, 200, '← both worst', HUE.c3, 'start')}${hText(230, 20, '← both best', HUE.c1, 'start')}`);
    return `<p>Two stocks over 1,400 trading days. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('crash together =', ['c3', both, 'both in worst 140', 3], '÷', ['c4', '140', 'worst days of A', 3])}<p class="res">= <b>${Math.round((100 * both) / 140)}%</b> of A’s worst days were also among B’s worst days</p>
      ${hTry(s, 'c', ['none', 'even', 'crash'], (o) => ({ none: 'No link', even: 'Even link', crash: 'Crash link' })[o], 'Try another link.')}
      ${card(1, 'c1', 'Rank each day', `<p>For each stock, rank the 1,400 days from worst to best, and divide the rank by 1,400. A day at 0.05 is worse than 95% of days for that stock.</p><p class="calc">${day.map((i) => `A ${mv(A[i])}% → ${f2(A[i])}`).slice(0, 3).join('<br>')}</p><p>Ranks throw away how big the moves are and keep only the order, so a calm stock and a wild stock become comparable.</p>`)}
      ${card(2, 'c2', 'Draw the ranks', `<p>Each dot is one day: A’s rank across, B’s rank up. Ranks spread evenly along each side, so the only thing the picture can show is the link. That picture is the copula.</p>${sq}`)}
      ${card(3, 'c3', 'Count crashes together', `<p>Take A’s 140 worst days, the bottom 10%. Count how many were also among B’s 140 worst days.</p><p class="calc">${paint('c3', both)} ÷ 140 = ${Math.round((100 * both) / 140)}%</p><p>With no link, about 10% would be, by chance alone.</p>`)}
      ${card(4, 'c4', 'And booms together', `<p>Now A’s 140 best days, and B’s 140 best days.</p><p class="calc">${paint('c1', boom)} ÷ 140 = ${Math.round((100 * boom) / 140)}%</p><p>${s.c === 'crash' ? 'The crash link ties the worst days together far more than the best days.' : s.c === 'even' ? 'The even link ties both ends about equally.' : 'Without a link, both ends match by chance alone.'}</p>`)}
      ${card(5, '', 'Why separate the link', `<p>Any pair of measurements splits into how each one behaves alone and the link between their ranks (Sklar’s theorem). The even and crash links have about the same overall rank correlation, 0.68, yet only the crash link makes bad days arrive together, and a model with the wrong link can miss a crash.</p>`)}`;
  },
};

/* Large deviations: count the orders with at least 70% heads, for more and more flips. */
V.ld.how = {
  title: (s) => `How rare 70% heads is in ${s.n} flips`,
  start: () => ({ n: 20 }),
  render(s) {
    const C = (n) => { const c = [1]; for (let k = 1; k <= n; k++) c.push(Math.round((c[k - 1] * (n - k + 1)) / k)); return c; }, prob = (n) => { const c = C(n), k0 = Math.ceil(0.7 * n - 1e-9); return [c.slice(k0), k0, c.slice(k0).reduce((a, b) => a + b, 0), 2 ** n]; };
    const [terms, k0, hit, all] = prob(s.n), P = hit / all, pr = (v) => (v < 0.01 ? v.toPrecision(2) : f3(v)), ps = [10, 20, 40].map((n) => { const [, , h, a] = prob(n); return h / a; });
    return `<p>Everyone flips a fair coin ${s.n} times. How many reach at least 70% heads? Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('chance =', ['c3', many(hit), 'orders with 70%+', 2], '÷', ['c1', many(all), 'all orders', 1])}<p class="res">= <b>${pr(P)}</b>, about ${P >= 0.01 ? `${Math.round(100 * P)} people in 100` : `${Math.max(1, Math.round(10000 * P))} in 10,000`}</p>
      ${hTry(s, 'n', [10, 20, 40], (o) => `${o} flips`, 'Try more flips.')}
      ${card(1, 'c1', 'Every order', `<p>Each flip doubles the number of orders, and each order is equally likely.</p><p class="calc">2 multiplied ${s.n} times = ${paint('c1', many(all))}</p>`)}
      ${card(2, 'c2', `Orders with at least ${k0} heads`, `<p>Count the orders with ${k0} heads, ${k0 + 1} heads, and so on up to ${s.n}, and add.</p><p class="calc">${terms.map(many).join(' + ')} = ${paint('c3', many(hit))}<br>${many(hit)} ÷ ${many(all)} = ${pr(P)}</p>`)}
      ${card(3, 'c3', 'Each 10 more flips cuts the chance', `${hBars(ps, { lab: [[0, '10 flips'], [1, '20 flips'], [2, '40 flips']], col: (i) => ([10, 20, 40][i] === s.n ? HUE.c3 : HUE.c2) })}<p class="calc">${f3(ps[0])}, ${f3(ps[1])}, ${ps[2].toPrecision(2)}</p><p>Going from 10 to 20 flips divides the chance by ${f1(ps[0] / ps[1])}. Going from 20 to 40 divides it by ${f1(ps[1] / ps[2])}. Each extra flip cuts the chance by about the same factor, so the chance shrinks exponentially, the way money that loses a fixed share every year does.</p>`)}
      ${card(4, 'c4', 'The rate', `<p>For each extra flip, the chance shrinks by a fixed factor in the long run. The rate for 70% heads with a fair coin is:</p><p class="calc">0.693 − 0.250 − 0.361 = ${paint('c4', '0.082')}</p><p>The three numbers come from The math: the natural log of 2 (the power of e, a fixed number about 2.72, that gives 2), then the natural logs of 0.7 to the power 0.7 and of 0.3 to the power 0.3, without their minus signs. Each 10 more flips multiplies the chance by about e to the minus 0.82, or 0.44, once the flips are many.</p>`)}
      ${card(5, '', 'Why this matters', `<p>Rare averages are not just unlikely; they become vanishingly unlikely very fast. Insurance, error-correcting codes, and risk limits use this rate to say how many cases make a bad average practically impossible.</p>`)}`;
  },
};
