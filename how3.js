// Worked math for "How sure can I be?" (estimation and testing). Helpers come from how.js and how2.js.

const hSum = (a) => a.reduce((x, y) => x + y, 0), hVar = (a) => { const m = hSum(a) / a.length; return hSum(a.map((v) => (v - m) ** 2)) / (a.length - 1); };
/* A smooth bell from −4 to 4 spreads, with the part beyond cut shaded. X maps a value to x. */
const hBell = (X, m, s, y0, h, shade, c = HUE.c3) => { const pts = arr(121, (i) => { const v = m + s * (-4 + i / 15); return [X(v), y0 - h * Math.exp(-(((v - m) / s) ** 2) / 2)]; });
  const sh = shade ? pts.filter(([x]) => shade(x)) : []; return `${sh.length > 1 ? `<path d="M${sh[0][0].toFixed(1)} ${y0}L${sh.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}L${sh[sh.length - 1][0].toFixed(1)} ${y0}Z" fill="${c}" opacity="0.45"/>` : ''}${hPath(pts, '#f6eef3', 2)}<path d="M20 ${y0}H320" stroke="#85748f"/>`; };

/* Sampling: who you ask decides the answer; weighting by the chance of being asked repairs it. */
V.sample.how = {
  title: () => 'How a survey can go wrong, and how to fix it',
  start: () => ({ k: 'lake' }),
  render(s) {
    const mix = hMix(N, 21), kind = arr(N, (i) => { const j = mix[i]; return j < 252 ? 0 : j < 280 ? 1 : j < 588 ? 2 : 3; }); // 0 swimmer yes, 1 swimmer no, 2 other yes, 3 other no
    const rnd = hRand(s.k === 'r400' ? 41 : 17), m = s.k === 'r400' ? 400 : 50, pick = new Set(); while (s.k !== 'lake' && pick.size < m) pick.add(Math.floor(rnd() * N));
    const yes = [...pick].filter((i) => kind[i] === 0 || kind[i] === 2).length, se = r3(Math.sqrt((0.4 * 0.6) / m));
    const head = s.k === 'lake' ? hEq('lake survey =', ['c3', '235', 'want a pool', 2], '÷', ['c3', '400', 'asked', 2]) : hEq('random survey =', ['c1', yes, 'want a pool', 4], '÷', ['c1', m, 'asked', 4]);
    return `<p>A town of 1,400 people, 560 of whom want a new pool: 40%. Each color is one step. Tap a number to jump to its step.</p>
      ${head}<p class="res">${s.k === 'lake' ? '= <b>58.8%</b>, far above the true 40%' : `= <b>${Math.round((100 * yes) / m)}%</b>, close to the true 40%`}</p>
      ${hTry(s, 'k', ['lake', 'r50', 'r400'], (o) => ({ lake: 'Ask 400 at the lake', r50: '50 at random', r400: '400 at random' })[o], 'Try another way to ask.')}
      ${card(1, 'c1', 'The whole town', `${hGrid(N, (i) => (kind[i] === 0 || kind[i] === 2 ? HUE.c3 : HUE.c1))}<p class="calc">560 ÷ 1,400 = 40%</p><p>Pink people want a pool. Of the 280 swimmers, 252 want one (90%). Of the 1,120 other people, 308 do (27.5%).</p>`)}
      ${card(2, 'c3', 'Asking at the lake', `<p>At the lake, half of the 400 people you meet are swimmers, though swimmers are only 1 in 5 townspeople.</p><p class="calc">200 × 0.9 = 180 swimmers want a pool<br>200 × 0.275 = 55 others want a pool<br>180 + 55 = 235, and 235 ÷ 400 = ${paint('c3', '58.8%')}</p><p>Asking 4,000 people at the lake would give the same 58.8%: more people don’t fix the wrong people. That steady error is called bias.</p>`)}
      ${card(3, 'c2', 'Weighting repairs it', `<p>Each swimmer you asked stands for 280 ÷ 200 = 1.4 swimmers in town, and each other person for 1,120 ÷ 200 = 5.6 people. Count each answer that many times:</p><p class="calc">180 × 1.4 + 55 × 5.6 = 560<br>200 × 1.4 + 200 × 5.6 = 1,400<br>560 ÷ 1,400 = ${paint('c2', '40%')}</p><p>Weighting works only when you know each group’s chance of being asked.</p>`)}
      ${card(4, 'c4', 'Asking at random', `<p>Pick ${m} people at random from the whole town. ${s.k === 'lake' ? 'Choose a random survey above to draw one.' : `This draw found ${yes} who want a pool.`}</p><p class="calc">0.4 × 0.6 ÷ ${m} = ${(0.24 / m).toPrecision(2)}<br>√${(0.24 / m).toPrecision(2)} = ${paint('c4', se)}</p><p>A random survey of ${m} is typically off by about ${Math.round(se * 100)} percentage points, in either direction, and never off in the same direction on purpose.</p>`)}
      ${card(5, '', 'Two kinds of error', `<p>Random error shrinks as you ask more people. Bias stays the same however many you ask. The total typical error, squared, is the random part squared plus the bias squared, so a big biased survey can be worse than a small random one.</p>`)}`;
  },
};

/* Missing data: the songs that lasted look better than the year really was. */
V.missing.how = {
  title: () => 'How missing songs change the average',
  start: () => ({ k: 'dull' }),
  render(s) {
    const q = arr(20, (i) => clamp(Math.round(50 + 15 * NZ[i * 41 + 2]), 5, 95)), keep = q.map((v, i) => (s.k === 'dull' ? v >= 55 : i % 2 === 0)), kept = q.filter((v, i) => keep[i]);
    const all = hSum(q), sk = hSum(kept), ma = r1(all / 20), mk = r1(sk / kept.length), X = (v) => 20 + 3 * v;
    const row = svg(66, `${q.map((v, i) => { const k = q.slice(0, i).filter((w) => w === v).length; return hDot(X(v), 38 - k * 9, keep[i] ? HUE.c1 : DIM, 4); }).join('')}<path d="M20 48H320" stroke="#85748f"/>${[0, 25, 50, 75, 100].map((v) => hText(X(v), 62, v)).join('')}<path d="M${X(mk)} 4V48" stroke="${HUE.c3}" stroke-width="2"/><path d="M${X(ma)} 4V48" stroke="${HUE.c2}" stroke-width="2" stroke-dasharray="4 3"/>`);
    return `<p>Twenty songs from one year, each with a quality score from 0 to 100. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('songs you hear:', ['c3', f1(mk), 'average', 1], ' every song:', ['c2', f1(ma), 'average', 2])}<p class="res">${s.k === 'dull' ? `The songs that lasted look <b>${f1(mk - ma)} points</b> better than the year was` : `A random half gives nearly the right average, off by <b>${f1(Math.abs(mk - ma))}</b>`}</p>
      ${hTry(s, 'k', ['dull', 'random'], (o) => (o === 'dull' ? 'Dull songs forgotten' : 'A random half lost'), 'Change why songs go missing.')}
      ${card(1, 'c3', 'The songs you still hear', `<p>${s.k === 'dull' ? 'Only songs scoring 55 or more are still played.' : 'Every other song was lost, whatever its score.'}</p><p class="calc">${kept.join(' + ')} = ${sk}<br>${sk} ÷ ${kept.length} = ${paint('c3', f1(mk))}</p>${row}<p>Teal songs are still played; dark songs are missing. The pink line is their average, and the dashed line is the average of every song.</p>`)}
      ${card(2, 'c2', 'Every song from that year', `<p class="calc">${q.join(' + ')} = ${all}<br>${all} ÷ 20 = ${paint('c2', f1(ma))}</p>`)}
      ${card(3, 'c1', 'Why the gap appears', `<p class="calc">${f1(mk)} − ${f1(ma)} = ${f1(mk - ma)}</p><p>${s.k === 'dull' ? 'The reason a song is missing, being dull, is the very thing being measured, so the songs you can see are not like the ones you can’t.' : 'Losing songs at random makes the sample smaller and the average less sure, but it doesn’t tilt the average up or down.'}</p>`)}
      ${card(4, 'c4', 'Three kinds of missing', `<p><b>Missing completely at random:</b> like a random half lost. Dropping the gaps is fine. <b>Missing for a reason you can see:</b> say, older recordings were lost more often, and you know each song’s age. Compare songs of the same age, then combine. <b>Missing because of the value itself:</b> dull songs forgotten. The data you have can’t reveal how dull the missing songs were, so you need outside knowledge.</p>`)}
      ${card(5, '', 'Survivorship bias', `<p>Old buildings seem better made, old songs seem better written, and successful companies seem to share secrets, because the failures are gone. Before comparing, ask what had to happen for each case to reach you.</p>`)}`;
  },
};

/* Standard error: how much an average of n people wobbles, from one person's spread. */
V.se.how = {
  title: (s) => `How the standard error for ${s.n} people is worked out`,
  start: () => ({ n: 16 }),
  render(s) {
    const n = s.n, se = r2(1.2 / Math.sqrt(n)), x = arr(16, (i) => r1(7 + 1.2 * NZ[i * 83 + 9])), m = r2(hSum(x) / 16), d2 = x.map((v) => r2((v - m) ** 2)), ss = r2(hSum(d2)), v = r3(ss / 15), sd = r2(Math.sqrt(v)), se16 = r2(sd / 4);
    const X = (h) => 20 + (300 * (h - 3)) / 8;
    return `<p>How long did people sleep last night? People typically differ by 1.2 hours. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('standard error =', ['c2', '1.2', 'one person’s spread', 1], '÷', ['c3', `√${n}`, 'people', 2])}<p class="res">= <b>${f2(se)} hours</b>, the typical distance from an average of ${n} to the true average</p>
      ${hTry(s, 'n', [1, 4, 16, 64], (o) => `${o} ${o === 1 ? 'person' : 'people'}`, 'Try another group size.')}
      ${card(1, 'c2', 'How much people differ', `<p>One person’s sleep is typically 1.2 hours from the average of 7 hours. More data doesn’t change that: people just differ.</p>${svg(118, `${hBell(X, 7, 1.2, 96, 80)}${[4, 5, 6, 7, 8, 9, 10].map((h) => hText(X(h), 112, `${h}h`)).join('')}${brace(X(5.8), X(8.2), 30, HUE.c2, '1.2 hours each way')}`)}`)}
      ${card(2, 'c3', n === 1 ? 'An average of 1 is just one person' : `Averages of ${n} differ less`, `<p>${n === 1 ? 'With one person, nothing cancels out, so the average differs as much as people do.' : 'In an average, long and short sleepers cancel out partly.'} The typical miss shrinks by the square root of the number of people:</p><p class="calc">1.2 ÷ √${n} = 1.2 ÷ ${f2(Math.sqrt(n))} = ${paint('c3', f2(se))}</p>${svg(118, `${hBell(X, 7, se, 96, 80, null, HUE.c3)}${[4, 5, 6, 7, 8, 9, 10].map((h) => hText(X(h), 112, `${h}h`)).join('')}`)}<p>The curve shows where averages of ${n} people land. Four times as many people make the curve half as wide.</p>`)}
      ${card(3, 'c1', 'From your own data', `<p>Usually the 1.2 is unknown, so it is estimated from the data. Here are 16 people’s hours:</p><p class="calc">${x.map(f1).join(', ')}<br>average: ${f2(hSum(x))} ÷ 16 = ${f2(m)}<br>squared distances added: ${f2(ss)}<br>${f2(ss)} ÷ 15 = ${f3(v)}, and √${f3(v)} = ${f2(sd)}<br>${f2(sd)} ÷ √16 = ${paint('c1', f2(se16))}</p><p>Divide by 15, one less than 16, to make up for measuring distances from the sample’s own average.</p>`)}
      ${card(4, 'c4', 'What the number promises', `<p>About 68% of averages land within one standard error of the true average, and about 95% within two.</p><p class="calc">2 × ${f2(se)} = ${f2(2 * se)} hours</p><p>So with ${n} ${n === 1 ? 'person' : 'people'}, your average is within ${f2(2 * se)} hours of the true average about 95% of the time.</p>`)}
      ${card(5, '', 'Spread and standard error', `<p>The standard deviation, 1.2 hours, describes people. The standard error describes averages, and shrinks as you ask more people. Mixing up the two makes data look either far noisier or far surer than it is.</p>`)}`;
  },
};

/* Comparing two groups: try every way to shuffle 12 trips into two routes. */
V.compare.how = {
  title: () => 'How a shuffle test compares two routes',
  start: () => ({ d: 'clear' }),
  render(s) {
    const D = { clear: [[31, 28, 35, 30, 33, 29], [27, 25, 29, 26, 28, 27]], close: [[31, 28, 35, 30, 33, 29], [29, 26, 32, 28, 30, 29]], noisy: [[38, 24, 35, 26, 33, 30], [33, 21, 30, 24, 29, 25]] }[s.d], [a, b] = D, all = [...a, ...b];
    const ma = hSum(a) / 6, mb = hSum(b) / 6, d = ma - mb, diffs = []; for (let k = 0; k < 4096; k++) { let c = 0, sa = 0; for (let j = 0; j < 12; j++) if (k >> j & 1) { c++; sa += all[j]; } if (c === 6) diffs.push(Math.round(((sa - (hSum(all) - sa)) / 6) * 1000) / 1000); }
    const far = diffs.filter((x) => Math.abs(x) >= d - 1e-9).length, va = r1(hVar(a)), vb = r1(hVar(b)), se2 = r2(va / 6 + vb / 6), se = r2(Math.sqrt(se2)), t = r2(d / se), pool = r2(Math.sqrt((va + vb) / 2)), cd = r2(d / pool), cut = { clear: 2.32, close: 2.25, noisy: 2.24 }[s.d];
    const rnd = hRand(5), sh = [...all].map((v) => [rnd(), v]).sort((p, q) => p[0] - q[0]).map((p) => p[1]), s1 = sh.slice(0, 6), s2 = sh.slice(6), sd1 = r2((hSum(s1) - hSum(s2)) / 6);
    const bins = arr(73, (k) => diffs.filter((x) => Math.round(3 * x) === k - 36).length), edge = (k) => Math.abs(k - 36) / 3 >= d - 1e-9;
    return `<p>Six trips by the old route and six by the new, in minutes. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('shuffle test:', ['c3', far, 'as far apart', 3], '÷', ['c1', '924', 'every shuffle', 3], ' size:', ['c4', `d = ${f2(cd)}`, 'step 5', 5])}<p class="res">= <b>${f3(far / 924)}</b>: ${far / 924 < 0.05 ? 'shuffling rarely gives a gap this big' : 'shuffling often gives a gap this big'}</p>
      ${hTry(s, 'd', ['clear', 'close', 'noisy'], (o) => ({ clear: '4 minutes, steady trips', close: '2 minutes apart', noisy: '4 minutes, uneven trips' })[o], 'Try other trips.')}
      ${card(1, 'c1', 'The gap between the routes', `<p class="calc">old: ${a.join(' + ')} = ${hSum(a)}, and ${hSum(a)} ÷ 6 = ${f1(ma)}<br>new: ${b.join(' + ')} = ${hSum(b)}, and ${hSum(b)} ÷ 6 = ${f1(mb)}<br>${f1(ma)} − ${f1(mb)} = ${paint('c1', f1(d))} minutes</p>`)}
      ${card(2, 'c2', 'One shuffle', `<p>If the route doesn’t matter, any 6 of the 12 trips could have been the old route. Shuffle the labels:</p><p class="calc">“old”: ${s1.join(', ')}<br>“new”: ${s2.join(', ')}<br>(${hSum(s1)} − ${hSum(s2)}) ÷ 6 = ${f2(sd1)}</p>`)}
      ${card(3, 'c3', 'Every shuffle', `<p>There are 924 ways to split 12 trips into two groups of 6. Try them all, and count the splits at least ${f1(d)} minutes apart, either way.</p>${hBars(bins, { col: (k) => (edge(k) ? HUE.c3 : HUE.c2), op: (k) => (edge(k) ? 0.95 : 0.45), lab: [[0, '−12'], [18, '−6'], [36, '0'], [54, '+6'], [72, '+12 min']] })}<p class="calc">${paint('c3', far)} ÷ 924 = ${f3(far / 924)}</p>`)}
      ${card(4, '', 'The same question with a formula', `<p>The t test divides the gap by its typical wobble, the standard error of the gap. Each route’s spread, squared, comes from its six trips:</p><p class="calc">${f1(va)} ÷ 6 + ${f1(vb)} ÷ 6 = ${f2(se2)}<br>√${f2(se2)} = ${f2(se)}<br>${f1(d)} ÷ ${f2(se)} = ${f2(t)}</p><p>With so few trips and unequal spreads, Welch’s version of the test sets the line at ${cut} wobbles. ${t >= cut ? `Luck alone rarely gives a gap more than ${cut} wobbles wide, ` : `Luck alone often gives a gap of up to ${cut} wobbles, `}the same answer the shuffles give.</p>`)}
      ${card(5, 'c4', 'How big is the gap?', `<p>A test says whether luck could explain the gap, not whether the gap matters. Compare the gap with how much trips usually vary:</p><p class="calc">√((${f1(va)} + ${f1(vb)}) ÷ 2) = ${f2(pool)}<br>${f1(d)} ÷ ${f2(pool)} = ${paint('c4', f2(cd))}</p><p>This number is Cohen’s d. About 0.2 is small, 0.5 medium, and 0.8 or more large.</p>`)}`;
  },
};

/* Power: where a study's measured difference lands, and how often it clears the finish line. */
V.power.how = {
  title: (s) => `How the power of a study with ${s.n} per group is worked out`,
  start: () => ({ n: 25 }),
  render(s) {
    const n = s.n, f = r3(2 / n), rt = r3(Math.sqrt(f)), se = r1(50 * rt), line = r1(1.96 * se), zz = r2((line - 20) / se), zx = 1.96 - 20 / (50 * Math.sqrt(2 / n)), pw = 1 - PHI(zx), p100 = Math.round(100 * (1 - PHI(1.96 - 20 / (50 * Math.sqrt(0.02))))), ex0 = (q) => 20 + 50 * Math.sqrt(2 / n) * (Math.exp(-q * q / 2) / Math.sqrt(2 * Math.PI)) / (1 - PHI(q)), ex = ex0(zx), big = Math.round((ex / 20 - 1) * 100), X = (v) => 20 + (300 * (v + 40)) / 120;
    return `<p>A pillow adds 20 minutes of sleep on average. People’s sleep differs by about 50 minutes. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('power = chance that', ['c1', '20', 'true gain', 3], '+ wobble beats', ['c3', f1(line), 'finish line', 2])}<p class="res">= <b>${Math.round(100 * pw)}%</b> of studies with ${n} people per group find the gain</p>
      ${hTry(s, 'n', [25, 50, 100, 200], (o) => `${o} per group`, 'Try a bigger study.')}
      ${card(1, 'c2', 'How much a study’s result wobbles', `<p>A study compares two groups of ${n}. The gap between their averages wobbles by:</p><p class="calc">2 ÷ ${n} = ${f}<br>√${f} = ${rt}<br>50 × ${rt} = ${paint('c2', f1(se))} minutes</p><p>This wobble is the standard error of the gap.</p>`)}
      ${card(2, 'c3', 'The finish line', `<p>A study declares a gain only if its gap is more than 1.96 wobbles from zero. With no real gain, luck crosses this line 2.5% of the time, and the matching line on the other side another 2.5%: 5% in all.</p><p class="calc">1.96 × ${f1(se)} = ${paint('c3', f1(line))} minutes</p>`)}
      ${card(3, 'c1', 'Where real studies land', `<p>Studies of a real 20-minute gain land around 20, wobbling by ${f1(se)}. The pink part crosses the finish line.</p>${svg(124, `${hBell(X, 20, se, 96, 80, (x) => x >= X(line))}<path d="M${X(line)} 10V96" stroke="${HUE.c3}" stroke-width="2"/>${hText(X(line) + 4, 20, `${f1(line)}`, HUE.c3, 'start')}<path d="M${X(20)} 10V96" stroke="${HUE.c1}" stroke-width="1.6" stroke-dasharray="4 3"/>${[-40, -20, 0, 20, 40, 60, 80].map((v) => hText(X(v), 114, v)).join('')}`)}<p class="calc">(${f1(line)} − 20) ÷ ${f1(se)} = ${f2(zz)} wobbles</p><p>A bell curve has ${Math.round(100 * pw)}% of its area beyond ${f2(zz)} wobbles on that side: the power.</p>`)}
      ${card(4, 'c4', 'Lucky winners exaggerate', `<p>The studies that cross the line found gaps of ${f1(line)} minutes or more, though the real gain is 20. On average, ${n <= 50 ? 'a successful small study reports' : 'a successful study reports'} about ${Math.round(ex)} minutes.</p><p>${big >= 15 ? `About ${big}% too big, so a surprising result from a study this size is often an exaggeration.` : `Only about ${big}% too big: with enough people, the winners are close to the truth.`}</p>`)}
      ${card(5, '', 'Planning a study', `<p>Before collecting data, choose the smallest gain worth finding and the power you want, often 80%, and work backward to the number of people. Here, about 100 per group gives ${p100}%.</p>`)}`;
  },
};

/* Bootstrap: pick from your own data with repeats, and see how much the answer moves. */
V.boot.how = {
  title: (s) => `How the bootstrap checks the ${s.f}`,
  start: () => ({ f: 'average' }),
  render(s) {
    const t = [18, 22, 25, 27, 30, 31, 34, 38, 45, 60], stat = (a) => { const b = [...a].sort((x, y) => x - y); return s.f === 'average' ? hSum(b) / b.length : s.f === 'median' ? (b[4] + b[5]) / 2 : b[9]; };
    const rnd = hRand(11), draw = () => arr(10, () => t[Math.floor(rnd() * 10)]); let one = draw(); while (new Set(one).size !== 6) one = draw(); const many2 = arr(1400, () => stat(draw())), mm = hSum(many2) / 1400, sp = Math.sqrt(hSum(many2.map((v) => (v - mm) ** 2)) / 1399);
    const own = stat(t), sd = r2(Math.sqrt(hVar(t))), se = r2(sd / Math.sqrt(10)), lo = Math.min(...many2), hi = Math.max(...many2), X = (v) => 20 + (300 * (v - 15)) / 50;
    const cnt = t.map((v) => one.filter((w) => w === v).length), bins = arr(50, (k) => many2.filter((v) => Math.floor(v) === k + 15).length);
    return `<p>You asked 10 people how many minutes their commute takes. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq(`your ${s.f}:`, ['c1', f1(own), 'step 1', 1], ' typical change:', ['c3', f1(sp), 'step 3', 3])}<p class="res">Picking again from your own answers moves the ${s.f} by about <b>${f1(sp)} minutes</b></p>
      ${hTry(s, 'f', ['average', 'median', 'longest'], (o) => `The ${o}`, 'Check another number.')}
      ${card(1, 'c1', 'Your answers', `<p class="calc">${t.join(' + ')} = ${hSum(t)}, and ${hSum(t)} ÷ 10 = ${f1(hSum(t) / 10)}</p><p>${s.f === 'average' ? 'The result is the average.' : s.f === 'median' ? `The median is halfway between the 5th and 6th answers: (30 + 31) ÷ 2 = 30.5.` : 'The longest commute is 60 minutes.'}</p>`)}
      ${card(2, 'c2', 'Pick 10 again, with repeats', `<p>Let your 10 answers stand in for everyone. Draw 10 answers from them at random, putting each back after drawing it:</p><p class="calc">${one.join(', ')}</p><p>Picked more than once: ${t.filter((v, i) => cnt[i] > 1).map((v) => `${v} (${cnt[t.indexOf(v)]} times)`).join(', ')}. Left out: ${t.filter((v, i) => !cnt[i]).join(', ')}. This draw’s ${s.f} is ${f1(stat(one))}.</p>`)}
      ${card(3, 'c3', 'Do that 1,400 times', `${hBars(bins, { col: () => HUE.c3, lab: [[0, '15'], [15, '30'], [30, '45'], [45, '60 min']] })}<p>Each bar counts draws whose ${s.f} landed in that minute. The draws range from ${f1(lo)} to ${f1(hi)}, and typically differ by ${paint('c3', f1(sp))} minutes from their center: the bootstrap’s estimate of how far off your ${s.f} could be.</p>`)}
      ${card(4, 'c4', 'A check for the average', `<p>For an average, a formula exists: the spread of the answers divided by √10.</p><p class="calc">${f2(sd)} ÷ √10 = ${paint('c4', f2(se))}</p><p>${s.f === 'average' ? `The bootstrap gave ${f1(sp)}, close to the formula. The bootstrap divides by 10 rather than 9 inside, so it comes out slightly smaller.` : 'For a median, no simple formula exists, which is where the bootstrap helps most.'}</p>`)}
      ${card(5, '', 'When it fails', `<p>${s.f === 'longest' ? 'For the longest commute, every draw is at most 60, your own longest. The draws can never show that someone else’s commute might be longer, so the bootstrap fails here.' : 'For the longest commute, the bootstrap fails: try it above.'} The bootstrap also can’t fix a biased sample: if you only asked people who drive, every draw only has drivers.</p>`)}`;
  },
};

/* Chi-square: square each gap from the expected count, scale it, add; then compare with fair dice. */
V.chisq.how = {
  title: () => 'How the chi-square number is worked out',
  start: () => ({ d: 'loaded' }),
  render(s) {
    const O = { loaded: [18, 17, 16, 15, 19, 35], middle: [14, 20, 18, 17, 21, 30], fair: [22, 17, 21, 19, 24, 17] }[s.d], gap = O.map((o) => o - 20), part = gap.map((g) => r2((g * g) / 20)), chi = r2(hSum(part));
    const rnd = hRand(3), sims = arr(1400, () => { const c = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 120; i++) c[Math.floor(rnd() * 6)]++; return c.reduce((a, o) => a + ((o - 20) ** 2) / 20, 0); }), beyond = sims.filter((v) => v >= chi - 1e-9).length;
    const bins = arr(26, (k) => sims.filter((v) => Math.min(25, Math.floor(v)) === k).length);
    return `<p>You rolled a die 120 times. A fair die gives about 20 of each number. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('χ² = add up', ['c2', 'gap²', 'step 2', 2], '÷', ['c1', '20', 'expected', 1])}<p class="res">= <b>${f2(chi)}</b>, beaten by ${beyond} of 1,400 fair dice</p>
      ${hTry(s, 'd', ['loaded', 'middle', 'fair'], (o) => ({ loaded: '35 sixes', middle: '30 sixes', fair: 'An even die' })[o], 'Try another die.')}
      ${card(1, 'c1', 'Counts against what a fair die gives', `${hBars(O, { lab: O.map((o, i) => [i, `${i + 1}: ${o}`]), col: () => HUE.c1, max: 40, extra: (bw, h) => `<path d="M20 ${h + 2 - (20 / 40) * h}H320" stroke="#fff" stroke-dasharray="4 3"/>` })}<p class="calc">120 ÷ 6 = ${paint('c1', '20')} expected of each</p><p>The dashed line marks 20.</p>`)}
      ${card(2, 'c2', 'Square each gap', `<p>Subtract 20 from each count. Squaring removes the minus signs and makes big gaps count much more.</p><p class="calc">${gap.map((g) => sgn(g).replace('.0', '')).join(', ')}<br>${gap.map((g) => `${Math.abs(g)}²`).join(' + ')} = ${hSum(gap.map((g) => g * g))}</p>`)}
      ${card(3, 'c3', 'Scale by the count you expected', `<p>A gap of 5 matters more when you expected 20 than when you expected 2,000, so divide each squared gap by 20.</p><p class="calc">${gap.map((g, i) => `${g * g} ÷ 20 = ${f2(part[i])}`).join('<br>')}<br>${part.map(f2).join(' + ')} = ${paint('c3', f2(chi))}</p>`)}
      ${card(4, 'c4', 'Compare with fair dice', `<p>Roll 1,400 fair dice 120 times each and work out the same number for each. The pink bars are at least ${f2(chi)}.</p>${hBars(bins, { col: (k) => (k >= Math.floor(chi) ? HUE.c3 : HUE.c2), op: (k) => (k >= Math.floor(chi) ? 0.95 : 0.45), lab: [[0, '0'], [5, '5'], [10, '10'], [15, '15'], [20, '20'], [25, '25+']] })}<p class="calc">${beyond} ÷ 1,400 = ${f3(beyond / 1400)}</p><p>${beyond / 1400 < 0.05 ? 'Fair dice rarely look this uneven.' : 'Fair dice often look this uneven, so this die gives no reason for doubt.'} With six numbers, the fair-dice pile follows the chi-square curve with 5 degrees of freedom.</p>`)}
      ${card(5, '', 'For a table', `<p>The same steps test whether two things are linked, such as dog or cat owners in two towns. The expected count in each cell is the row total times the column total, divided by the grand total, for example:</p><p class="calc">60 × 50 ÷ 200 = 15</p>`)}`;
  },
};

/* Analysis of variance: differences between soils against differences inside each soil. */
V.anova.how = {
  title: () => 'How the F number is worked out',
  start: () => ({ d: 'tight' }),
  render(s) {
    const G = { tight: [[20, 21, 19, 20], [22, 23, 21, 22], [26, 27, 25, 26], [23, 22, 24, 23]], loose: [[16, 24, 18, 22], [18, 26, 20, 24], [22, 30, 24, 28], [19, 27, 21, 25]] }[s.d], L = 'ABCD';
    const mj = G.map((g) => hSum(g) / 4), gm = hSum(mj) / 4, bt = mj.map((m) => (m - gm) ** 2), B = 4 * hSum(bt), wt = G.map((g, j) => hSum(g.map((v) => (v - mj[j]) ** 2))), W = hSum(wt), mb = B / 3, mw = r3(W / 12), F = r1(mb / mw);
    const X = (j) => 50 + j * 75, Y = (v) => 150 - (v - 14) * 7.5, pic = svg(160, `${G.map((g, j) => g.map((v, i) => hDot(X(j) - 15 + i * 10, Y(v), INK, 4)).join('') + `<path d="M${X(j) - 26} ${Y(mj[j])}H${X(j) + 26}" stroke="${HUE.c1}" stroke-width="2.6"/>${hText(X(j), 158, `soil ${L[j]}`)}`).join('')}<path d="M20 ${Y(gm)}H320" stroke="${HUE.c2}" stroke-dasharray="4 3"/>`);
    return `<p>Four soils, four tomato plants in each, heights in inches. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('F =', ['c3', f1(mb), 'between soils', 2], '÷', ['c4', f3(mw), 'inside soils', 3])}<p class="res">= <b>${f1(F)}</b>: ${F > 3.49 ? 'the soils differ more than luck would explain' : 'the soil gaps could easily be luck'}</p>
      ${hTry(s, 'd', ['tight', 'loose'], (o) => (o === 'tight' ? 'Plants alike in each soil' : 'Plants differ in each soil'), 'Same averages, different plants.')}
      ${card(1, 'c1', 'The average in each soil', `${pic}<p class="calc">${G.map((g, j) => `${L[j]}: ${g.join(' + ')} = ${hSum(g)}, and ${hSum(g)} ÷ 4 = ${f1(mj[j])}`).join('<br>')}<br>all soils: (${mj.join(' + ')}) ÷ 4 = ${f2(gm)}</p><p>Teal lines are the soil averages; the dashed line is the average of all plants.</p>`)}
      ${card(2, 'c3', 'Differences between soils', `<p>Square each soil average’s distance from ${f2(gm)}, and count it once for each of its 4 plants.</p><p class="calc">4 × (${bt.map((v) => f2(v)).join(' + ')}) = ${f2(B)}<br>${f2(B)} ÷ 3 = ${paint('c3', f1(mb))}</p><p>Divide by 3, one less than the number of soils: with 4 averages, only 3 can differ freely from their overall average.</p>`)}
      ${card(3, 'c4', 'Differences inside each soil', `<p>Square each plant’s distance from its own soil’s average, and add.</p><p class="calc">${wt.join(' + ')} = ${W}<br>${W} ÷ 12 = ${paint('c4', f3(mw))}</p><p>Divide by 12: 16 plants, less the 4 averages they were measured from.</p>`)}
      ${card(4, '', 'The ratio', `<p class="calc">${f1(mb)} ÷ ${f3(mw)} = ${f1(F)}</p><p>If soil made no difference, F would usually be near 1, and above 3.49 only 5% of the time with 4 soils of 4 plants. ${F > 3.49 ? `${f1(F)} is far above that.` : `${f1(F)} is below that, even though the averages are the same as before.`}</p>`)}
      ${card(5, '', 'What F does not say', `<p>A large F says at least one soil differs, not which one. Follow-up comparisons, such as Tukey’s, look at pairs. The test also assumes plants grow independently and differ about equally in every soil.</p>`)}`;
  },
};

/* Multiple comparisons: many useless tests, and the chance that at least one looks like a discovery. */
V.multi.how = {
  title: (s) => `How ${s.m} tests can fool you`,
  start: () => ({ m: 20 }),
  render(s) {
    const m = s.m, none = r3(0.95 ** m), any = r3(1 - none), cut = 0.05 / m, cutS = +cut.toPrecision(2), noneB = r3((1 - cut) ** m), anyB = r3(1 - noneB);
    const rnd = hRand(23), hit = arr(N, () => { let a = 0; for (let k = 0; k < m; k++) if (rnd() < 0.05) a = 1; return a; }), share = hSum(hit);
    return `<p>None of these vitamins work. Each scientist tests ${m} of them. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('chance of a false alarm =', '1 −', ['c2', '0.95', 'one test quiet', 1], `to the power ${m}`)}<p class="res">= <b>${Math.round(100 * any)}%</b> of scientists find at least one “working” vitamin</p>
      ${hTry(s, 'm', [1, 5, 20, 60], (o) => `${o} test${o > 1 ? 's' : ''}`, 'Try more tests.')}
      ${card(1, 'c2', 'One test', `<p>A test uses a 5% cutoff: a useless vitamin passes it by luck 5% of the time, and stays quiet 95% of the time.</p><p class="calc">1 − 0.05 = ${paint('c2', '0.95')}</p>`)}
      ${card(2, 'c1', `All ${m} quiet`, `<p>For every test to stay quiet, multiply 0.95 by itself ${m} time${m > 1 ? 's' : ''}:</p><p class="calc">0.95 to the power ${m} is ${paint('c1', none)}</p>`)}
      ${card(3, 'c3', 'At least one false alarm', `<p class="calc">1 − ${none} = ${paint('c3', any)}</p>${hGrid(N, (i) => (hit[i] ? HUE.c3 : DIM))}<p>Each square is one scientist with ${m} useless vitamin${m === 1 ? '' : 's'}. Pink scientists found a “discovery”: ${many(share)} of 1,400.</p>`)}
      ${card(4, 'c4', 'Demand stronger evidence', `<p>The Bonferroni correction divides the cutoff by the number of tests:</p><p class="calc">0.05 ÷ ${m} = ${cutS}<br>1 − ${noneB} = ${paint('c4', anyB)}</p><p>Now only ${Math.round(100 * anyB)}% of scientists get a false alarm. The price: a vitamin that really works must show much stronger evidence to be found.</p>`)}
      ${card(5, '', 'Ask how many', `<p>When someone reports one surprising result, ask how many things were tested, including the ones that went unreported. Testing many and reporting the winners is how luck becomes a headline.</p>`)}`;
  },
};

/* Maximum likelihood: slide the guess, add up how badly the apples fit, and find the best fit. */
V.mle.how = {
  title: (s) => `How well a guess of ${s.g} ounces fits`,
  start: () => ({ g: 6 }),
  render(s) {
    const w = [5.6, 5.9, 6.1, 6.3, 6.4, 6.5, 6.5, 6.6, 6.8, 7.0, 7.1, 7.2], d2 = w.map((v) => r2((v - s.g) ** 2)), S = r2(hSum(d2)), P = r2(S / 0.98), d0 = w.map((v) => r2((v - 6.5) ** 2)), S0 = r2(hSum(d0)), P0 = r2(S0 / 0.98), gap = r2(P - P0), X = (v) => 20 + (300 * (v - 4)) / 4.5;
    const pic = svg(120, `${hBell(X, s.g, 0.7, 92, 76, null, HUE.c1)}${w.map((v, i) => hDot(X(v), 92 - 6 - (w.slice(0, i).filter((q) => q === v).length) * 8, HUE.c3, 3.6)).join('')}${[4, 5, 6, 7, 8].map((v) => hText(X(v), 110, `${v} oz`)).join('')}`);
    return `<p>Twelve apples from one tree, in ounces. Which average weight for the whole tree fits them best? Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('misfit =', ['c3', f2(S), 'squared distances', 2], '÷', ['c2', '0.98', '2 × 0.7²', 3])}<p class="res">= <b>${f2(P)}</b>${s.g === 6.5 ? ', the smallest possible' : `, worse than the best guess by ${f2(gap)}`}</p>
      ${hTry(s, 'g', [4.8, 6, 6.5, 7], (o) => `Guess ${o} oz`, 'Slide the guess.')}
      ${card(1, 'c1', 'Imagine the pile a guess would give', `<p>If the tree’s apples average ${s.g} ounces and differ by about 0.7 ounces, they pile up in the white bell. The pink dots are the real apples.</p>${pic}<p>${s.g === 6.5 ? 'The bell sits right over the apples.' : 'Many apples sit where the bell is low: apples like these would be rare.'}</p>`)}
      ${card(2, 'c3', 'How far each apple is from the guess', `<p>For a bell, an apple’s chance falls with its squared distance from the center. Square each distance and add:</p><p class="calc">${d2.map(f2).join(' + ')} = ${paint('c3', f2(S))}</p>`)}
      ${card(3, 'c2', 'Turn distances into misfit', `<p>Divide by 2 × 0.7² = 0.98, the bell’s width, squared and doubled:</p><p class="calc">${f2(S)} ÷ 0.98 = ${f2(P)}</p><p>The chance of seeing all 12 apples is e (a fixed number, about 2.72) to the minus this number, times a fixed amount. A smaller misfit means the apples are more likely under that guess.</p>`)}
      ${card(4, 'c4', 'The best guess', `<p>The smallest total of squared distances comes from the average of the apples:</p><p class="calc">${w.join(' + ')} = 78<br>78 ÷ 12 = ${paint('c4', '6.5')}<br>with 6.5: ${f2(S0)} ÷ 0.98 = ${f2(P0)}</p><p>${s.g === 6.5 ? 'This guess is the maximum likelihood estimate.' : `Your guess’s misfit is ${f2(P)} − ${f2(P0)} = ${f2(gap)} higher, so the apples are e to the ${f2(gap)}, ${Math.exp(gap) < 1000 ? `about ${many(Math.round(Math.exp(gap)))}` : `more than a ${Math.exp(gap) < 1e6 ? 'thousand' : Math.exp(gap) < 1e9 ? 'million' : 'billion'}`}, times more likely under 6.5.`}</p>`)}
      ${card(5, '', 'Likelihood is not belief', `<p>The likelihood says how well each guess explains the apples. The likelihood is not the chance that a guess is right; that takes Bayes’ theorem and what you believed before weighing.</p>`)}`;
  },
};

/* Shrinkage: pull every April average toward the middle, by an amount set by how much is luck. */
V.shrink.how = {
  title: () => 'How far to pull each player toward the middle',
  start: () => ({ s: 30 }),
  render(s) {
    const x = [352, 318, 301, 284, 270, 255, 236, 204], rest = [318, 290, 296, 276, 279, 262, 257, 243], m = 277.5, dev = x.map((v) => v - m), ss = 15472, ab = { 20: 500, 30: 220, 45: 100 }[s.s], lk = r1(Math.sqrt((0.278 * 0.722) / ab) * 1000), c = r3((5 * s.s * s.s) / ss), k = r3(1 - c), pr = x.map((v) => r1(m + k * (v - m)));
    const eRaw = hSum(x.map((v, i) => (v - rest[i]) ** 2)), eJS = r1(hSum(pr.map((v, i) => (v - rest[i]) ** 2))), Y = (v) => 10 + (360 - v) * 0.66;
    const pic = svg(146, `${x.map((v, i) => `<path d="M60 ${Y(v)}L170 ${Y(pr[i])}" stroke="${HUE.c2}" stroke-opacity="0.5"/>${hDot(60, Y(v), INK, 4)}${hDot(170, Y(pr[i]), HUE.c1, 4)}${hDot(280, Y(rest[i]), HUE.c3, 4)}`).join('')}${hText(60, 142, 'so far')}${hText(170, 142, 'prediction', HUE.c1)}${hText(280, 142, 'rest of season', HUE.c3)}`);
    return `<p>Eight batters’ averages so far this season. A batting average of .300 means 3 hits in 10 at-bats; here each is written as hits per 1,000 at-bats, so .300 is 300. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('prediction = 277.5 +', ['c4', k, 'keep this share', 3], '× (average − 277.5)')}<p class="res">Total squared miss: <b>${many(eRaw)}</b> using the averages as they are, <b>${fc1(eJS)}</b> after pulling in</p>
      ${hTry(s, 's', [20, 30, 45], (o) => `${({ 20: 500, 30: 220, 45: 100 })[o]} at-bats`, 'How many at-bats so far?')}
      ${card(1, 'c1', 'The averages and the middle', `<p class="calc">${x.join(' + ')} = 2,220<br>2,220 ÷ 8 = ${paint('c1', '277.5')}</p><p>Squared distances from 277.5 add up to 15,472.</p>`)}
      ${card(2, 'c2', 'How much is luck', `<p>After ${ab} at-bats, luck alone moves a .278 hitter’s average by about:</p><p class="calc">√(0.278 × 0.722 ÷ ${ab}) × 1,000 = ${lk}</p><p>Call it ${s.s}. Square it, and multiply by 5 (8 players, less 3, from the James–Stein rule):</p><p class="calc">5 × ${s.s}² ÷ 15,472 = ${paint('c2', c)}</p><p>That share of each player’s distance from the middle is treated as luck.</p>`)}
      ${card(3, 'c4', 'Pull every player in', `<p class="calc">1 − ${c} = ${paint('c4', k)}<br>top: 277.5 + ${k} × ${dev[0]} = ${f1(pr[0])}<br>bottom: 277.5 + ${k} × ${minus(dev[7])} = ${f1(pr[7])}</p>${pic}`)}
      ${card(4, 'c3', 'Check against the rest of the season', `<p>Add the squared misses, prediction against what each player hit later.</p><p class="calc">as they are: ${x.map((v, i) => `${Math.abs(v - rest[i])}²`).join(' + ')} = ${many(eRaw)}<br>pulled in: ${pr.map((v, i) => `${f1(Math.abs(v - rest[i]))}²`).join(' + ')} = ${fc1(eJS)}</p><p>${(() => { const worse = pr.filter((v, i) => Math.abs(v - rest[i]) > Math.abs(x[i] - rest[i])).length; return `${eJS < eRaw ? 'Pulling in misses less in total' : 'This time pulling in missed more'}${worse ? `, though ${worse} of the 8 players got a worse prediction` : ''}.`; })()}</p>`)}
      ${card(5, '', 'Stein’s surprise', `<p>For four or more averages, pulling toward their own middle (three or more, if the target is fixed in advance) beats the raw averages in total squared error on average, whatever the true skills are. Single players can lose; the group wins.</p>`)}`;
  },
};

/* False discovery rate: sort the p-values and accept as many as stay under a rising line. */
V.fdr.how = {
  title: (s) => `How a list with ${Math.round(s.q * 100)}% wrong is chosen`,
  start: () => ({ q: 0.1 }),
  render(s) {
    const rnd = hRand(29), gz = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()), ps = arr(N, (i) => (i < 140 ? [1 - PHI(3 + gz()), 1] : [rnd(), 0])).sort((a, b) => a[0] - b[0]);
    let k = 0; ps.forEach(([p], j) => { if (p <= ((j + 1) / N) * s.q) k = j + 1; }); const list = ps.slice(0, k), wrong = list.filter((v) => !v[1]).length, bon = ps.filter(([p]) => p <= 0.05 / N).length, bonW = ps.filter(([p, t]) => p <= 0.05 / N && !t).length, raw = ps.filter(([p]) => p < 0.05), rawW = raw.filter((v) => !v[1]).length;
    const r5 = (v) => (Math.round(v * 1e5) / 1e5).toFixed(5), sci = (v) => { if (v >= 0.001) return v.toFixed(3); const [m, e] = v.toExponential(1).split('e'); return `${m} × 10${[...String(-+e)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('').replace(/^/, '⁻')}`; }, top = (300 / N) * s.q * 1.6, Xk = (j) => 20 + (300 * j) / 300, Yp = (p) => 110 - Math.min(1, p / top) * 100;
    const pic = svg(124, `${ps.slice(0, 300).map(([p, t], j) => hDot(Xk(j), Yp(p), j < k ? (t ? HUE.c3 : HUE.c1) : DIM, 1.8)).join('')}${hPath([[Xk(0), Yp(0)], [Xk(300), Yp((300 / N) * s.q)]], HUE.c4, 2)}<path d="M20 110H320" stroke="#85748f"/>${hText(20, 122, 'smallest p', '#bdafbd', 'start')}${hText(320, 122, '300th', '#bdafbd', 'end')}`);
    return `<p>You test 1,400 plant extracts against a germ; 140 really work. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('keep the first k with p ≤', ['c4', 'k ÷ 1,400', 'rank share', 2], '×', ['c4', s.q, 'allowed wrong', 2])}<p class="res">List of <b>${k}</b>, of which <b>${wrong}</b> are useless: ${k ? Math.round((100 * wrong) / k) : 0}%</p>
      ${hTry(s, 'q', [0.05, 0.1, 0.2], (o) => `${Math.round(o * 100)}% may be wrong`, 'Choose how much of the list may be wrong.')}
      ${card(1, 'c1', 'Sort the p-values', `<p>Each test gives a p-value. Sort them from smallest to largest:</p><p class="calc">${ps.slice(0, 6).map(([p]) => sci(p)).join(', ')}, …</p>`)}
      ${card(2, 'c4', 'A rising line', `<p>The k-th smallest p-value must be at most k ÷ 1,400 × ${s.q}:</p><p class="calc">${[1, 2, 3].map((j) => `${j} ÷ 1,400 × ${s.q} = ${r5((j / N) * s.q)}`).join('<br>')}</p>${pic}<p>Dots are the 300 smallest p-values. The violet line rises; keep every test up to the last dot under the line.</p>`)}
      ${card(3, 'c3', 'The list', `<p>The last dot under the line is number ${k}. Pink extracts on the list really work; teal ones are useless.</p><p class="calc">${wrong} ÷ ${k} = ${k ? Math.round((100 * wrong) / k) : 0}%</p><p>On average over many experiments, at most ${Math.round(s.q * 100)}% of such a list is wrong.</p>`)}
      ${card(4, 'c2', 'Two other rules', `<p>No correction, p &lt; 0.05: ${raw.length} on the list, ${rawW} useless. Bonferroni, p &lt; 0.05 ÷ 1,400:</p><p class="calc">0.05 ÷ 1,400 = 0.0000357</p><p>${bon} on the list, ${bonW} useless, but ${140 - (bon - bonW)} working extracts missed.</p>`)}
      ${card(5, '', 'Choosing the rule', `<p>Bonferroni protects against even one mistake, which suits a final claim. The false discovery rate suits a first search, where a few wrong leads are fine as long as you know roughly how many.</p>`)}`;
  },
};

/* Empirical processes: a staircase of the people you measured against the curve for everyone. */
V.empirical.how = {
  title: (s) => `How well ${s.n} people match everyone`,
  start: () => ({ n: 10 }),
  render(s) {
    const rnd = hRand(31), gz = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()), hts = arr(s.n, () => Math.round(10 * (170 + 8 * gz())) / 10).sort((a, b) => a - b), Fx = (x) => PHI((x - 170) / 8);
    let D = 0, at = hts[0]; hts.forEach((x, i) => { const g = Math.max(Math.abs((i + 1) / s.n - Fx(x)), Math.abs(i / s.n - Fx(x))); if (g > D) { D = g; at = x; } });
    const X = (x) => 20 + (300 * (x - 140)) / 60, Yf = (f) => 120 - 104 * f, pick = hts[Math.floor(s.n / 2) - 1], below = hts.filter((v) => v <= pick).length, ks = r3(1.36 / Math.sqrt(s.n)), kx = s.n === 10 ? 0.409 : ks;
    const stair = hPath(hts.flatMap((x, i) => [[X(x), Yf(i / s.n)], [X(x), Yf((i + 1) / s.n)]]).concat([[320, Yf(1)]]), HUE.c1, 2), curve = hPath(arr(121, (i) => [X(140 + i / 2), Yf(Fx(140 + i / 2))]), '#f6eef3', 1.6, ' stroke-dasharray="4 3"');
    return `<p>Measure ${s.n} people’s heights, in centimeters to the nearest millimeter, and draw a staircase. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('largest gap =', ['c3', f3(D), 'staircase vs curve', 3], ' usual limit =', ['c4', '1.36', '5% rule', 4], '÷', ['c4', `√${s.n}`, 'people', 4])}<p class="res">${D <= kx ? `The gap is within the usual limit of ${kx}` : `The gap is beyond the usual limit of ${kx}`}</p>
      ${hTry(s, 'n', [10, 100, 1000], (o) => `${many(o)} people`, 'Measure more people.')}
      ${card(1, 'c1', 'Build the staircase', `<p>Line the people up by height. At each person’s height, the staircase climbs 1 ÷ ${s.n} of the way up.</p>${s.n === 10 ? `<p class="calc">${hts.map((v) => v.toFixed(1)).join(', ')}</p>` : ''}<p class="calc">at ${pick.toFixed(1)} cm: ${below} ÷ ${many(s.n)} = ${paint('c1', f3(below / s.n))}</p>${svg(136, `${curve}${stair}<path d="M20 120H320" stroke="#85748f"/>${[150, 160, 170, 180, 190].map((v) => hText(X(v), 134, v)).join('')}`)}<p>The teal staircase shows the share of measured people at or below each height. The dashed curve is everyone.</p>`)}
      ${card(2, 'c2', 'The curve for everyone', `<p>For the whole population, the share at or below ${pick.toFixed(1)} cm is ${f3(Fx(pick))}.</p><p class="calc">${f3(below / s.n)} − ${f3(Fx(pick))} = ${f3(r3(below / s.n) - r3(Fx(pick)))}</p>`)}
      ${card(3, 'c3', 'The largest gap anywhere', `<p>Check every height, not just one. The biggest gap between staircase and curve is ${paint('c3', f3(D))}, near ${at.toFixed(1)} cm.</p>`)}
      ${card(4, 'c4', 'How small the gap should be', `<p>The largest gap shrinks like 1 ÷ √(number of people). A gap beyond 1.36 ÷ √n happens only 5% of the time when the curve is right:</p><p class="calc">1.36 ÷ √${many(s.n)} = ${paint('c4', ks)}</p>${s.n === 10 ? '<p>With only 10 people this shortcut is a little generous; the exact table gives 0.409.</p>' : ''}<p>This check is the Kolmogorov–Smirnov test.</p>`)}
      ${card(5, '', 'Right everywhere at once', `<p>The staircase gets close to the curve at every height together, not just near the middle (the Glivenko–Cantelli theorem). So a large sample can stand in for everyone.</p>`)}`;
  },
};
