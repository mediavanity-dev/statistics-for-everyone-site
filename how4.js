// Worked math for "What goes together?" (regression and many variables). Helpers come from how.js, how2.js and how3.js.

/* A least-squares line through x and y: [slope, intercept, Σdxdy, Σdx²]. */
const hFit = (x, y) => { const mx = hSum(x) / x.length, my = hSum(y) / y.length, sxy = hSum(x.map((v, i) => (v - mx) * (y[i] - my))), sxx = hSum(x.map((v) => (v - mx) ** 2)); return [sxy / sxx, my - (sxy / sxx) * mx, sxy, sxx]; };
/* A plot box: X and Y map data to the drawing; frame draws the axes with labels. */
const hBox = (x0, x1, y0, y1, h = 170) => { const X = (v) => 30 + (290 * (v - x0)) / (x1 - x0), Y = (v) => h - 20 - ((h - 30) * (v - y0)) / (y1 - y0); return [X, Y, (lx, ly) => `<path d="M30 ${h - 20}H320M30 10V${h - 20}" stroke="#85748f"/>${hText(320, h - 4, lx, '#bdafbd', 'end')}${hText(34, 12, ly, '#bdafbd', 'start')}`]; };

/* Residuals: what the line misses, car by car; a curve in the misses means the wrong shape. */
V.resid.how = {
  title: (s) => `How the misses of the ${s.f === 'line' ? 'straight line' : 'curve'} are worked out`,
  start: () => ({ f: 'line' }),
  render(s) {
    const v = [20, 25, 30, 35, 40, 45, 50, 55], nz = [3, -4, 2, 5, -3, 1, -2, 4], d = v.map((x, i) => Math.round(2.2 * x + (x * x) / 20) + nz[i]), [b0] = hFit(v, d), b = r2(b0), a = r2(hSum(d) / 8 - b * 37.5);
    const fit = v.map((x) => (s.f === 'line' ? r1(a + b * x) : r1(2.2 * x + (x * x) / 20))), e = d.map((y, i) => r1(y - fit[i])), se = r1(hSum(e)), [X, Y, fr] = hBox(15, 60, 0, 300, 180), [X2, Y2] = hBox(15, 60, -25, 25, 120);
    const curve = hPath(arr(41, (i) => { const x = 18 + i; return [X(x), Y(s.f === 'line' ? a + b * x : 2.2 * x + (x * x) / 20)]; }), '#fff', 2);
    return `<p>Eight cars braking from different speeds: stopping distance in feet. Each color is one step. Tap a number to jump to its step.</p>
      ${s.f === 'line' ? hEq('distance =', ['c1', minus(f2(a)), 'start', 1], '+', ['c1', f2(b), 'feet per mph', 1], '× speed') : hEq('distance =', ['c1', '2.2', 'reacting', 1], '× speed +', ['c1', 'speed² ÷ 20', 'braking', 1])}<p class="res">Misses: <b>${e.map(sgn).join(', ')}</b></p>
      ${hTry(s, 'f', ['line', 'curve'], (o) => (o === 'line' ? 'Straight line' : 'Curve'), 'Try another shape.')}
      ${card(1, 'c1', s.f === 'line' ? 'The best straight line' : 'The braking rule', `${svg(180, `${fr('mph', 'feet')}${curve}${v.map((x, i) => hDot(X(x), Y(d[i]))).join('')}`)}<p class="calc">${s.f === 'line' ? `at 40 mph: ${minus(f2(a))} + ${f2(b)} × 40 = ${f1(a + b * 40)}` : `at 40 mph: 2.2 × 40 + 40² ÷ 20 = ${f1(2.2 * 40 + 80)}`}</p><p>${s.f === 'line' ? 'Least squares picks the straight line with the smallest total of squared misses.' : 'A driver reacts for about 1.5 seconds, 2.2 feet per mph, then brakes over speed² ÷ 20 feet.'}</p>`)}
      ${card(2, 'c2', 'Each car’s miss', `<p>Subtract the ${s.f === 'line' ? 'line' : 'curve'} from each car’s real distance.</p><p class="calc">${v.map((x, i) => `${x} mph: ${d[i]} − ${f1(fit[i])} = ${paint(e[i] > 0 ? 'c3' : 'c1', minus(f1(e[i])))}`).join('<br>')}</p>`)}
      ${card(3, 'c3', 'Plot the misses', `${svg(120, `<path d="M30 ${Y2(0)}H320" stroke="#85748f"/>${v.map((x, i) => `<path d="M${X2(x)} ${Y2(0)}V${Y2(clamp(e[i], -24, 24))}" stroke="${e[i] > 0 ? HUE.c3 : HUE.c1}" stroke-width="2"/>${hDot(X2(x), Y2(clamp(e[i], -24, 24)), e[i] > 0 ? HUE.c3 : HUE.c1, 4)}`).join('')}${hText(320, 114, 'mph →', '#bdafbd', 'end')}`)}<p>Pink cars stopped farther than predicted; teal cars stopped shorter. ${s.f === 'line' ? 'The misses make a smile: plus at both ends, minus in the middle. The line is the wrong shape.' : 'The misses jump around with no shape: what is left looks like luck.'}</p>`)}
      ${card(4, 'c4', 'The misses add to zero', `<p class="calc">${e.map(f1).join(' + ').replace(/\+ −/g, '− ')} = ${paint('c4', minus(f1(se)))}</p><p>${s.f === 'line' ? 'A least-squares line always balances its misses to zero, apart from rounding, so the total can’t reveal a bad fit. The pattern can.' : 'The braking rule wasn’t fitted to these cars, yet its misses still balance out, because the rule is right.'}</p>`)}
      ${card(5, '', 'What to look for', `<p>Misses should look like luck. A curve means the wrong shape. Misses that fan out mean the spread grows with the value. Misses that follow each other in time mean the points depend on each other.</p>`)}`;
  },
};

/* Simpson's paradox: the slope inside each typist against the slope between typists. */
V.simpson.how = {
  title: () => 'How the trend can flip when groups combine',
  start: () => ({ e: 3 }),
  render(s) {
    const sp = [[30, 35, 40, 45], [50, 55, 60, 65], [70, 75, 80, 85]], er = sp.map((g, j) => g.map((x, i) => 6.5 + s.e * (1 - j) + [-1.5, -0.5, 0.5, 1.5][i])), x = sp.flat(), y = er.flat(), [b, , sxy, sxx] = hFit(x, y), btw = r3(-s.e / 20), pool = r3((75 + 3200 * btw) / 3575);
    const [X, Y, fr] = hBox(25, 90, 0, 13, 170), L = ['Ann', 'Ben', 'Cal'], C = [HUE.c1, HUE.c2, HUE.c4];
    return `<p>Three typists each take four tests at different speeds, in words per minute. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('slope through all tests =', ['c3', minus(f3(pool)), 'step 4', 4])}<p class="res">slope <b>${minus(f3(pool))}</b> errors per word-per-minute, though each typist’s own slope is <b>+0.2</b></p>
      ${hTry(s, 'e', [3, 1, 0], (o) => ({ 3: 'Skilled make far fewer errors', 1: 'A few fewer', 0: 'Skill makes no difference' })[o], 'How much fewer errors do skilled typists make?')}
      ${card(1, 'c1', 'Inside each typist', `${svg(170, `${fr('speed →', 'errors')}${sp.map((g, j) => g.map((v, i) => hDot(X(v), Y(er[j][i]), C[j], 4)).join('') + hPath([[X(g[0]), Y(er[j][0])], [X(g[3]), Y(er[j][3])]], C[j], 1.6) + hText(X(g[3]) + 6, Y(er[j][3]) + 4, L[j], C[j], 'start')).join('')}`)}<p>When any one typist goes faster, errors go up: 1 more error for every 5 words per minute.</p><p class="calc">1 ÷ 5 = ${paint('c1', '0.2')}</p>`)}
      ${card(2, 'c2', 'Between typists', `<p>Compare the three typists’ averages. The fastest typist is also the most skilled.</p><p class="calc">(${f1(hSum(er[2]) / 4)} − ${f1(hSum(er[0]) / 4)}) ÷ (77.5 − 37.5) = ${paint('c2', minus(f3(btw)))}</p>`)}
      ${card(3, 'c4', 'How much each part counts', `<p>Each slope counts by how spread out its speeds are, squared and added. Inside typists, speeds spread a little; between typists, a lot.</p><p class="calc">inside: 3 × (7.5² + 2.5² + 2.5² + 7.5²) = 375<br>between: 4 × (20² + 0² + 20²) = 3,200</p>`)}
      ${card(4, 'c3', 'All tests together', `<p>The slope through all 12 tests is the weighted average of the two slopes:</p><p class="calc">(375 × 0.2 + 3,200 × ${minus(f3(btw))}) ÷ (375 + 3,200) = ${paint('c3', minus(f3(pool)))}</p><p>${pool < 0 ? 'The between-typist slope is weighted more and points down, so all 12 tests together say speed comes with fewer errors, the opposite of what happens to any one typist.' : 'Without a skill gap, the inside slope wins and all tests together agree with each typist.'}</p>`)}
      ${card(5, '', 'Which slope answers your question?', `<p>“If I type faster, will I make more errors?” Use the slope inside a typist. “Do fast typists make fewer errors?” Use the slope between typists. The numbers alone can’t say which question you are asking; that depends on what causes what.</p>`)}`;
  },
};

/* Multiple regression: compare children of the same age; leaving age out moves the foot slope. */
V.multireg.how = {
  title: () => 'How holding age fixed changes the answer',
  start: () => ({ b: 0 }),
  render(s) {
    const ft = [[17, 18, 19], [21, 22, 23], [25, 26, 27]], age = [7, 9, 11], rd = ft.map((g, j) => g.map((v, i) => 70 + 20 * j + [-1, 2, -1][i] + s.b * (v - g[1]))), x = ft.flat(), y = rd.flat(), [bAll] = hFit(x, y), b2 = (20 - s.b * 4) / 2, alone = r2(s.b + b2 * 0.47);
    const [X, Y, fr] = hBox(15, 29, 55, 125, 170), C = [HUE.c1, HUE.c2, HUE.c4];
    return `<p>Nine children: foot length in centimeters and reading speed in words per minute. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('reading =', '… +', ['c4', s.b, 'per cm of foot', 3], '× foot +', ['c4', f1(b2), 'per year of age', 3], '× age')}<p class="res">Ignoring age, each centimeter of foot seems worth <b>${f2(bAll)}</b> words per minute; at the same age, <b>${s.b}</b></p>
      ${hTry(s, 'b', [0, 2], (o) => (o ? 'Feet help a little: 2 per cm' : 'Feet don’t matter'), 'Choose the truth behind the data.')}
      ${card(1, 'c1', 'All children together', `${svg(170, `${fr('foot →', 'reading')}${ft.map((g, j) => g.map((v, i) => hDot(X(v), Y(rd[j][i]), C[j], 4)).join('') + hText(X(g[0]) - 8, Y(rd[j][0]) + 4, `age ${age[j]}`, C[j], 'end')).join('')}${hPath([[X(16), Y(90 + bAll * (16 - 22))], [X(28), Y(90 + bAll * (28 - 22))]], '#fff', 1.6, ' stroke-dasharray="4 3"')}`)}<p class="calc">add up (foot − 22) × (reading − 90) ÷ add up (foot − 22)²<br>= ${480 + 6 * s.b} ÷ 102 = ${paint('c1', f2(bAll))}</p><p>The dashed line climbs steeply: big feet seem to mean fast reading.</p>`)}
      ${card(2, 'c2', 'Children of the same age', `<p>Within each age, compare the biggest and smallest feet:</p><p class="calc">${ft.map((g, j) => `age ${age[j]}: (${rd[j][2]} − ${rd[j][0]}) ÷ (${g[2]} − ${g[0]}) = ${f1((rd[j][2] - rd[j][0]) / 2)}`).join('<br>')}</p><p>${s.b ? 'Among children of the same age, a bigger foot adds only 2 words per minute.' : 'Among children of the same age, foot size makes no difference.'}</p>`)}
      ${card(3, 'c4', 'Both at once', `<p>Multiple regression finds the foot slope and the age slope together, each with the other held fixed. Here it gives ${s.b} words per centimeter of foot and ${f1(b2)} per year of age.</p><p class="calc">age 9 average: ${s.b} × 22 + ${f1(b2)} × 9 ${90 - s.b * 22 - b2 * 9 < 0 ? '−' : '+'} ${Math.abs(90 - s.b * 22 - b2 * 9)} = 90</p>`)}
      ${card(4, 'c3', 'Why the foot slope was too big', `<p>Older children have bigger feet: across all nine, age rises about 0.47 years per centimeter of foot. Leaving age out hands age’s slope to the feet:</p><p class="calc">${s.b} + ${f1(b2)} × 0.47 = ${paint('c3', f2(alone))}</p><p>That matches the slope from all children together, ${f2(bAll)}, apart from rounding. The gap is called omitted-variable bias.</p>`)}
      ${card(5, '', 'What to hold fixed', `<p>Hold fixed what affects both things, like age. Don’t hold fixed something that is a result of both, or a step between them: that can create a link or hide a real one.</p>`)}`;
  },
};

/* Interactions: a separate slope for watered plants; the difference between the slopes is the interaction. */
V.interact.how = {
  title: () => 'How an interaction is worked out',
  start: () => ({ g: 20 }),
  render(s) {
    const dose = [0, 10, 20, 30], dry = dose.map((x) => 30 + 0.1 * x), wet = dose.map((x) => 40 + 0.5 * x), pred = 30 + 0.1 * s.g + 10 + 0.4 * s.g, same = r1(43 + 0.3 * s.g), [X, Y, fr] = hBox(-2, 32, 25, 60, 170);
    return `<p>Tomato plants with fertilizer, in grams (a spoonful is about 3 grams), some dry and some watered. Heights are averages, in centimeters. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('height = 30 +', ['c2', '0.1', 'dry slope', 1], '× fert + 10 × water +', ['c3', '0.4', 'interaction', 3], '× fert × water')}<p class="res">A watered plant with ${s.g} g: <b>${f1(pred)} cm</b></p>
      ${hTry(s, 'g', [10, 20, 30], (o) => `${o} g of fertilizer`, 'Try another amount.')}
      ${card(1, 'c2', 'Dry plants', `${svg(170, `${fr('fertilizer →', 'height')}${hPath(dose.map((x, i) => [X(x), Y(dry[i])]), HUE.c2, 2)}${hPath(dose.map((x, i) => [X(x), Y(wet[i])]), HUE.c1, 2)}${dose.map((x, i) => hDot(X(x), Y(dry[i]), HUE.c2) + hDot(X(x), Y(wet[i]), HUE.c1)).join('')}${hText(X(30) - 4, Y(wet[3]) - 8, 'watered', HUE.c1, 'end')}${hText(X(30) - 4, Y(dry[3]) + 16, 'dry', HUE.c2, 'end')}`)}<p class="calc">(${dry[3]} − ${dry[0]}) ÷ 30 = ${paint('c2', '0.1')} cm per gram</p>`)}
      ${card(2, 'c1', 'Watered plants', `<p class="calc">(${wet[3]} − ${wet[0]}) ÷ 30 = ${paint('c1', '0.5')} cm per gram</p><p>Watered plants gain five times as much from each gram.</p>`)}
      ${card(3, 'c3', 'The interaction', `<p>The interaction is how much the slope changes when the plant is watered:</p><p class="calc">0.5 − 0.1 = ${paint('c3', '0.4')}</p>`)}
      ${card(4, 'c4', 'Put it together', `<p>For a watered plant, water is 1, so every term counts:</p><p class="calc">30 + 0.1 × ${s.g} + 10 + 0.4 × ${s.g} = ${paint('c4', f1(pred))}</p><p>For a dry plant, water is 0, and only 30 + 0.1 × ${s.g} = ${f1(30 + 0.1 * s.g)} is left.</p>`)}
      ${card(5, '', 'One slope for both', `<p>Drop the interaction but keep water, and the best fit gives both groups the same slope, 0.3, with watered plants 16 cm taller: height = 27 + 0.3 × fert + 16 × water. For this watered plant:</p><p class="calc">27 + 0.3 × ${s.g} + 16 = ${f1(same)}<br>${f1(pred)} − ${f1(same)} = ${minus(f1(pred - same))}</p><p>The misses grow toward the ends: 3 cm too high for watered plants with no fertilizer, 3 cm too low at 30 g, and the reverse for dry plants. Asking “how much does fertilizer help?” has no single answer here.</p>`)}`;
  },
};

/* Regression to the mean: a top score is skill plus luck, and only the skill comes back. */
V.rtm.how = {
  title: () => 'How far a top score falls back',
  start: () => ({ r: 0.6 }),
  render(s) {
    const r = s.r, t1 = arr(N, (i) => 70 + 10 * NZ[i]), t2 = arr(N, (i) => 70 + 10 * (r * NZ[i] + Math.sqrt(1 - r * r) * NZ2[i])), top = arr(N, (i) => i).sort((a, b) => t1[b] - t1[a]).slice(0, 140), m1 = r1(hSum(top.map((i) => t1[i])) / 140), m2 = r1(hSum(top.map((i) => t2[i])) / 140), pred = r1(70 + r * (m1 - 70));
    return `<p>A class takes two similar tests. Scores average 70 and typically differ by 10 points. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('expected second score = 70 +', ['c4', r, 'how alike the tests are', 2], '× (first score − 70)')}<p class="res">A student who scored 90: <b>${f1(70 + r * 20)}</b> expected next time</p>
      ${hTry(s, 'r', [0.3, 0.6, 0.9], (o) => `Tests alike: ${o}`, 'How alike are the two tests?')}
      ${card(1, 'c1', 'A score is skill plus luck', `<p>With tests alike by ${r}, ${Math.round(r * 100)}% of the differences between students come from skill, which stays, and ${Math.round((1 - r) * 100)}% from luck on the day, which doesn’t.</p>`)}
      ${card(2, 'c4', 'Predict the second test', `<p>Only the skill part of a high score is expected to come back:</p><p class="calc">top: 70 + ${r} × (90 − 70) = ${paint('c4', f1(70 + r * 20))}<br>bottom: 70 + ${r} × (50 − 70) = ${f1(70 - r * 20)}</p>`)}
      ${card(3, 'c3', 'Check with 1,400 students', `<p>Take the top 140 students on the first test.</p><p class="calc">first test average: ${f1(m1)}<br>predicted: 70 + ${r} × (${f1(m1)} − 70) = ${f1(pred)}<br>second test average: ${paint('c3', f1(m2))}</p>${svg(70, `${[[m1, 'first test', HUE.c2], [m2, 'second test', HUE.c3]].map(([v, t, c], k) => `<rect x="20" y="${6 + k * 30}" width="${(v - 50) * 6}" height="18" rx="4" fill="${c}" opacity="0.85"/>${hText(26 + (v - 50) * 6, 20 + k * 30, `${t}: ${f1(v)}`, c, 'start', 13)}`).join('')}`)}<p>Nobody got worse. The top group was partly lucky, and the luck didn’t repeat.</p>`)}
      ${card(4, 'c2', 'It runs both ways', `<p>The top students on the second test also did worse, on average, on the first. Nothing happened between the tests; picking an extreme group is enough.</p>`)}
      ${card(5, '', 'The trap', `<p>Give the lowest scorers a tutor, and they improve, even if the tutor does nothing. To know whether the tutor helps, compare with low scorers who didn’t get one.</p>`)}`;
  },
};

/* Randomized experiments: who chooses the app decides the gap; a coin removes that. */
V.experiment.how = {
  title: () => 'How a coin flip removes the hidden difference',
  start: () => ({ k: 'choose' }),
  render(s) {
    const rnd = hRand(37), mixM = hMix(N, 37), mot = arr(N, (i) => mixM[i] < 700), app = mot.map((m) => (s.k === 'choose' ? rnd() < (m ? 0.8 : 0.2) : rnd() < 0.5)), nA = hSum(app.map(Number)), mA = hSum(app.map((a, i) => (a && mot[i] ? 1 : 0))), nB = N - nA, mB = 700 - mA;
    const shA = r3(mA / nA), shB = r3(mB / nB), avA = r1(70 + 10 * shA + 3), avB = r1(70 + 10 * shB), gap = r1(avA - avB), F1 = f1;
    return `<p>1,400 students; half are highly motivated, which adds 10 points. The app truly adds 3 points. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('measured gap =', ['c3', f1(gap), 'step 3', 3], '= app’s 3 +', ['c4', f1(gap - 3), 'motivation mix', 4])}<p class="res">${s.k === 'choose' ? 'Letting students choose makes the app look three times as good' : 'With a coin, the gap is close to the app’s true 3 points'}</p>
      ${hTry(s, 'k', ['choose', 'coin'], (o) => (o === 'choose' ? 'Students choose' : 'A coin decides'), 'Who decides who uses the app?')}
      ${card(1, 'c1', 'Who ends up with the app', `${hGrid(N, (i) => (app[i] ? (mot[i] ? HUE.c3 : HUE.c4) : mot[i] ? '#6e3446' : DIM))}<p>Bright squares use the app: pink if motivated, violet if not. Dim squares don’t use the app. ${s.k === 'choose' ? 'Motivated students choose the app far more often.' : 'The coin knows nothing about motivation.'}</p><p class="calc">with the app: ${mA} ÷ ${nA} = ${f1(100 * shA)}% motivated<br>without: ${mB} ÷ ${nB} = ${f1(100 * shB)}% motivated</p>`)}
      ${card(2, 'c2', 'Average scores', `<p class="calc">with the app: 70 + 10 × ${shA} + 3 = ${F1(avA)}<br>without: 70 + 10 × ${shB} = ${F1(avB)}</p>`)}
      ${card(3, 'c3', 'The gap', `<p class="calc">${F1(avA)} − ${F1(avB)} = ${paint('c3', f1(gap))}</p>`)}
      ${card(4, 'c4', 'Where the gap comes from', `<p class="calc">${f1(gap)} − 3 = ${paint('c4', minus(f1(gap - 3)))}</p><p>${s.k === 'choose' ? 'Most of the gap is motivation, not the app. This part is called selection bias.' : 'The leftover is a small imbalance from the coin flips. It averages out over many experiments, and standard errors describe its size.'}</p>`)}
      ${card(5, '', 'Two outcomes, one seen', `<p>Each student has a score with the app and a score without, but only one is ever seen. A coin makes the two groups alike in every way on average, measured or not, so the gap between groups estimates how much the app adds on average.</p>`)}`;
  },
};

/* Relative and absolute risk: the same pill described two ways, and the number who must take it. */
V.risk.how = {
  title: (s) => `How a pill that halves a ${s.p}-in-100 risk is described`,
  start: () => ({ p: 4 }),
  render(s) {
    const p0 = s.p, p1 = p0 / 2, arr2 = p0 - p1, nnt = r1(100 / arr2), mix = hMix(100, 13), g = (k) => hGrid(100, (i) => (mix[i] < k ? HUE.c3 : DIM), 20, 14);
    return `<p>Large trials have measured the long-run risks; here they are shown for 100 people without the pill and 100 with it. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('relative:', ['c4', `${p1} ÷ ${p0}`, 'step 2', 2], ' absolute:', ['c3', `${p0} − ${p1}`, 'step 3', 3])}<p class="res">“Cuts heart attacks in half”, and <b>${arr2} heart attacks are prevented</b> for every 100 people who take the pill</p>
      ${hTry(s, 'p', [4, 20, 40], (o) => `${o} in 100 at risk`, 'Try another starting risk.')}
      ${card(1, 'c1', 'Both groups', `<p>Without the pill, ${p0} people in 100 have a heart attack. With it, ${p1}.</p><div class="pair">${g(p0)}${g(p1)}</div><p>Pink squares had a heart attack: without the pill first, then with it.</p>`)}
      ${card(2, 'c4', 'Relative risk', `<p class="calc">${p1} ÷ ${p0} = ${paint('c4', '0.5')}<br>1 − 0.5 = 50% fewer</p><p>The relative risk is the risk with the pill divided by the risk without it: 0.5. The relative risk reduction is what that takes away: 50%. “Half” is true whatever the starting risk.</p>`)}
      ${card(3, 'c3', 'Absolute risk reduction', `<p class="calc">${p0}% − ${p1}% = ${paint('c3', `${arr2}%`)}</p><p>On balance, ${arr2} fewer people in 100 have a heart attack. A trial can’t tell which people the pill helped.</p>`)}
      ${card(4, 'c2', 'Number needed to treat', `<p>How many people must take the pill to prevent one heart attack?</p><p class="calc">100 ÷ ${arr2} = ${paint('c2', f1(nnt))}</p>`)}
      ${card(5, '', 'Ask for both', `<p>The same “half” prevents ${arr2} heart attacks in 100 people here, but only 1 in 100 for people whose starting risk is 2 in 100. Reports of trials should give both numbers, and the same arithmetic applies to harms caused by a pill.</p>`)}`;
  },
};

/* Causal graphs: compare days with the same weather; the ice cream link disappears. */
V.dag.how = {
  title: () => 'How comparing within the same weather removes a false link',
  start: () => ({ t: 0 }),
  render(s) {
    const up = s.t, rate = (hot, hi) => (hot ? 30 : 5) + (hi ? up : 0), cell = [[1, 1, 560], [1, 0, 140], [0, 1, 140], [0, 0, 560]].map(([h, i, n]) => [h, i, n, (n * rate(h, i)) / 100]);
    const hiN = 700, hiS = cell[0][3] + cell[2][3], loS = cell[1][3] + cell[3][3], adjHi = r1(rate(1, 1) * 0.5 + rate(0, 1) * 0.5), adjLo = r1(rate(1, 0) * 0.5 + rate(0, 0) * 0.5);
    const node = (x, y, t, c) => `<rect x="${x - 52}" y="${y - 16}" width="104" height="32" rx="16" fill="none" stroke="${c}" stroke-width="2"/>${hText(x, y + 5, t, c, 'middle', 13, 600)}`, arrow = (x1, y1, x2, y2, c) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="2" marker-end="url(#ah)"/>`;
    const graph = svg(130, `<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#f6eef3"/></marker></defs>${node(170, 24, 'hot weather', HUE.c2)}${node(70, 104, 'ice cream', HUE.c1)}${node(270, 104, 'sunburn', HUE.c3)}${arrow(140, 40, 92, 86, '#f6eef3')}${arrow(200, 40, 248, 86, '#f6eef3')}${up ? arrow(124, 104, 214, 104, '#f6eef3') : ''}`);
    return `<p>1,400 summer days: half hot, half mild. On hot days, ice cream sells well and sunburns are common. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('sunburn days: big sales', ['c3', `${f1((100 * hiS) / hiN)}%`, 'step 1', 1], ' small sales', ['c1', `${f1((100 * loS) / hiN)}%`, 'step 1', 1])}<p class="res">Within the same weather: <b>${up ? `${up} points apart, the true difference` : 'no difference at all'}</b></p>
      ${hTry(s, 't', [0, 5], (o) => (o ? 'Ice cream adds 5 points (made up)' : 'Ice cream does nothing'), 'Choose the truth.')}
      ${card(1, 'c1', 'All days together', `<p>Days with big ice cream sales had far more sunburns:</p><p class="calc">big sales: ${hiS} ÷ 700 = ${f1((100 * hiS) / 700)}%<br>small sales: ${loS} ÷ 700 = ${f1((100 * loS) / 700)}%</p>`)}
      ${card(2, 'c2', 'Draw what causes what', `${graph}<p>Hot weather causes both. ${up ? 'Here ice cream also has an arrow of its own.' : 'No arrow joins ice cream to sunburn.'} The path ice cream ← hot weather → sunburn is a back door that makes the two move together.</p>`)}
      ${card(3, 'c4', 'Compare days with the same weather', `<p class="calc">hot days: ${cell[0][3]} ÷ 560 = ${rate(1, 1)}% and ${cell[1][3]} ÷ 140 = ${rate(1, 0)}%<br>mild days: ${cell[2][3]} ÷ 140 = ${rate(0, 1)}% and ${cell[3][3]} ÷ 560 = ${rate(0, 0)}%</p><p>Holding the weather fixed closes the back door.</p>`)}
      ${card(4, 'c3', 'Put the weather back in its usual mix', `<p>Weight each kind of day by how common it is, half and half:</p><p class="calc">big sales: ${rate(1, 1)}% × 0.5 + ${rate(0, 1)}% × 0.5 = ${paint('c3', `${f1(adjHi)}%`)}<br>small sales: ${rate(1, 0)}% × 0.5 + ${rate(0, 0)}% × 0.5 = ${f1(adjLo)}%</p><p>These sums are the adjustment formula in The math: what would happen if you set the ice cream sales yourself.</p>`)}
      ${card(5, '', 'Don’t adjust for everything', `<p>Adjusting for a shared result can create a false link. If you only study people at a hospital for burns or for stomachaches, ice cream and sunburn can look linked among them, even when nothing links them outside.</p>`)}`;
  },
};

/* Logistic regression: a straight line for the log odds, turned into an S-shaped chance. */
V.logit.how = {
  title: (s) => `How the chance of passing after ${s.h} hours is worked out`,
  start: () => ({ h: 8 }),
  render(s) {
    const lo = r1(-4 + 0.8 * s.h), od = r2(Math.exp(lo)), p = r2(od / (1 + od)), [X, Y, fr] = hBox(0, 12, 0, 1.2, 170), mult = [1, 2.23, 4.95, 11.02];
    return `<p>Students in a made-up class, not the one in the page’s picture, studied for a test for 0 to 12 hours. e is a fixed number, about 2.72. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('log odds =', ['c1', '−4', 'start', 1], '+', ['c2', '0.8', 'per hour', 2], `× ${s.h}`)}<p class="res">= ${minus(f1(lo))}, so odds ${od} and a <b>${Math.round(p * 100)}%</b> chance of passing</p>
      ${hTry(s, 'h', [2, 5, 8, 10], (o) => `${o} hours`, 'Try other study hours.')}
      ${card(1, 'c1', 'A straight line for the log odds', `<p>The model draws a straight line, not for the chance itself, but for the log of the odds, which can be any number.</p><p class="calc">−4 + 0.8 × ${s.h} = ${paint('c1', minus(f1(lo)))}</p>`)}
      ${card(2, 'c2', 'From log odds to odds', `<p>Undo the log: odds = e to the power ${minus(f1(lo))} = ${od}. Each extra hour multiplies the odds by e to the 0.8, which is 2.2255:</p><p class="calc">1 × 2.2255 = 2.2255<br>2.2255 × 2.2255 = 4.953<br>4.953 × 2.2255 = 11.02</p><p>So 5 hours gives odds of 1, and each hour after multiplies them: ${mult.join(', ')} …</p>`)}
      ${card(3, 'c3', 'From odds to a chance', `<p class="calc">${od} ÷ (1 + ${od}) = ${paint('c3', p)}</p>${svg(170, `${fr('hours →', 'chance')}<path d="M30 ${Y(1)}H320" stroke="#85748f" stroke-dasharray="3 3"/>${hText(318, Y(1) - 4, '100%', '#bdafbd', 'end')}${hPath(arr(61, (i) => [X(i / 5), Y(1 / (1 + Math.exp(-(-4 + 0.8 * (i / 5)))))]), HUE.c3, 2.4)}${hPath([[X(0), Y(-0.1)], [X(12), Y(1.25)]].map(([x, y]) => [x, Math.max(10, Math.min(150, y))]), '#fff', 1.4, ' stroke-dasharray="4 3"')}${hDot(X(s.h), Y(p), HUE.c3, 5)}`)}<p>The pink S-curve stays between 0% and 100%. A straight line, dashed, would pass 100% after about 10 hours.</p>`)}
      ${card(4, 'c4', 'Where the curve is steepest', `<p>At 5 hours the log odds are 0, the odds are 1, and the chance is 50%. The curve climbs fastest there, and levels off near 0% and 100%, where one more hour changes little.</p>`)}
      ${card(5, '', 'How the numbers are found', `<p>The start, −4, and the slope, 0.8, are the values under which the real passes and fails are most likely: maximum likelihood. If some number of hours split passes from fails perfectly, the slope would grow without limit.</p>`)}`;
  },
};

/* Overfitting: a bendier curve misses the old days less and the new days more. */
V.overfit.how = {
  title: (s) => `How a curve with ${s.d === 1 ? 'no bends' : s.d === 3 ? 'two bends' : 'ten bends'} does on new days`,
  start: () => ({ d: 1 }),
  render(s) {
    const x = arr(12, (i) => i + 1), nz = [3, -2, 4, -3, 1, -4, 2, 3, -1, -3, 4, -2], y = x.map((v, i) => 10 + 2 * v + nz[i]), xn = arr(11, (i) => i + 1.5), nz2 = [-1, 2, -3, 1, 3, -2, -1, 2, -2, 1, -3], yn = xn.map((v, i) => r1(10 + 2 * v + nz2[i]));
    const sc = (v) => (v - 6.5) / 5.5, fit = (() => { if (s.d === 11) return (t) => x.reduce((a, xi, i) => a + y[i] * x.reduce((pp, xj, j) => (j === i ? pp : (pp * (t - xj)) / (xi - xj)), 1), 0);
      const k = s.d + 1, A = arr(k, (r) => arr(k, (c) => hSum(x.map((v) => sc(v) ** (r + c))))), bv = arr(k, (r) => hSum(x.map((v, i) => y[i] * sc(v) ** r))); for (let c = 0; c < k; c++) for (let r = c + 1; r < k; r++) { const f = A[r][c] / A[c][c]; for (let q = c; q < k; q++) A[r][q] -= f * A[c][q]; bv[r] -= f * bv[c]; } const w = Array(k).fill(0); for (let r = k - 1; r >= 0; r--) w[r] = (bv[r] - hSum(arr(k - r - 1, (j) => A[r][r + 1 + j] * w[r + 1 + j]))) / A[r][r]; return (t) => hSum(w.map((c, j) => c * sc(t) ** j)); })();
    const eo = x.map((v, i) => r1(y[i] - fit(v))), en = xn.map((v, i) => r1(yn[i] - fit(v))), so = r1(hSum(eo.map((e) => r2(e * e)))), sn = r1(hSum(en.map((e) => r2(e * e)))), mo = r1(so / 12), mn = r1(sn / 11), [X, Y, fr] = hBox(0, 13, 0, 50, 180);
    return `<p>Twelve days at a lemonade stand: cups sold each day, with the temperature rising. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('old days:', ['c1', f1(mo), 'average squared miss', 2], ' new days:', ['c3', f1(mn), 'average squared miss', 3])}<p class="res">${s.d === 11 ? 'Perfect on the old days, worst on the new ones' : s.d === 3 ? 'A little better on old days, no better on new ones' : 'The simple line misses a little everywhere'}</p>
      ${hTry(s, 'd', [1, 3, 11], (o) => ({ 1: 'Straight line', 3: 'Two bends', 11: 'Ten bends' })[o], 'Let the curve bend more.')}
      ${card(1, 'c1', 'Fit the old days', `${svg(180, `${fr('day →', 'cups')}${hPath(arr(221, (i) => { const t = 1 + i / 20; return [X(t), Y(clamp(fit(t), 0, 50))]; }), '#fff', 2)}${x.map((v, i) => hDot(X(v), Y(y[i]), HUE.c1)).join('')}${xn.map((v, i) => hDot(X(v), Y(yn[i]), HUE.c3, 3)).join('')}`)}<p>Teal dots are the 12 old days used to fit the curve. Pink dots are 11 new days, between them.</p>`)}
      ${card(2, 'c2', 'Misses on the old days', `<p class="calc">${eo.map((e) => `${f1(Math.abs(e))}²`).join(' + ')} = ${f1(so)}<br>${f1(so)} ÷ 12 = ${paint('c1', f1(mo))}</p>`)}
      ${card(3, 'c3', 'Misses on new days', `<p class="calc">${en.map((e) => `${f1(Math.abs(e))}²`).join(' + ')} = ${f1(sn)}<br>${f1(sn)} ÷ 11 = ${paint('c3', f1(mn))}</p><p>${s.d === 11 ? 'The curve bent to touch every old day, luck included, and the luck doesn’t come back on new days.' : 'Here the new days happen to sit closer to the curve than the old ones. With only 11 new days, this check is itself shaky: another 11 days could give a number half or twice as big. The ten-bend curve misses new days by far more than that.'}</p>`)}
      ${card(4, 'c4', 'Two kinds of error', `<p>A curve too stiff misses real patterns: bias. A curve too bendy chases luck: variance. The error on new days is luck you can’t predict, plus bias squared, plus variance, and the best curve balances the last two.</p>`)}
      ${card(5, '', 'Test on days the curve hasn’t seen', `<p>The misses on the old days always flatter a bendy curve. Cross-validation leaves some days out, fits on the rest, and scores the curve on the days left out, again and again.</p>`)}`;
  },
};

/* Smoothing: total = misses squared + λ × bends squared; λ sets how much the curve may bend. */
V.spline.how = {
  title: (s) => `How a smooth curve is chosen with λ = ${many(s.l)}`,
  start: () => ({ l: 10 }),
  render(s) {
    const n = 20, nz = [0.8, -1.1, 0.4, 1.3, -0.6, -1.4, 0.9, 0.2, -0.9, 1.1, -0.3, 0.7, -1.2, 0.5, 1.0, -0.8, 0.3, -1.0, 0.6, -0.4], y = arr(n, (i) => r1(68 + 5.4 * Math.sin(i / 3) + 1.8 * nz[i]));
    const A = arr(n, (r) => arr(n, (c) => (r === c ? 1 : 0))), D = arr(n - 2, (k) => [k, k + 1, k + 2]); D.forEach(([a, b, c]) => { const w = [1, -2, 1], id = [a, b, c]; id.forEach((p, i) => id.forEach((q, j) => { A[p][q] += s.l * w[i] * w[j]; })); });
    const bv = [...y]; for (let c = 0; c < n; c++) for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (!f) continue; for (let q = c; q < n; q++) A[r][q] -= f * A[c][q]; bv[r] -= f * bv[c]; } const fv = Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let t = bv[r]; for (let q = r + 1; q < n; q++) t -= A[r][q] * fv[q]; fv[r] = t / A[r][r]; }
    const f = fv.map(r1), miss = r2(hSum(y.map((v, i) => r2((v - f[i]) ** 2)))), bend = r2(hSum(arr(n - 2, (k) => r2((f[k] - 2 * f[k + 1] + f[k + 2]) ** 2)))), tot = r2(miss + s.l * bend), k0 = 9, [X, Y, fr] = hBox(-1, 20, 59, 77, 170);
    return `<p>A cheap thermometer read the temperature 20 times; the readings jump around. λ (lambda) is the stiffness setting: how much the curve is charged for bending. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('total =', ['c3', f2(miss), 'misses²', 2], '+', ['c4', many(s.l), 'λ', 4], '×', ['c2', f2(bend), 'bends²', 3])}<p class="res">= <b>${fc1(tot)}</b>, the smallest total any curve can reach with this λ</p>
      ${hTry(s, 'l', [0.1, 10, 1000], (o) => `λ = ${many(o)}`, 'Let the curve bend less.')}
      ${card(1, 'c1', 'The readings and the curve', `${svg(170, `${fr('reading →', '°F')}${hPath(f.map((v, i) => [X(i), Y(v)]), '#fff', 2.2)}${y.map((v, i) => hDot(X(i), Y(v), HUE.c1, 3.6)).join('')}`)}<p>${s.l < 1 ? 'With a tiny λ, the curve chases almost every reading.' : s.l > 100 ? 'With a huge λ, the curve is nearly a straight line.' : 'This λ lets the curve follow the slow change and ignore the jumps.'}</p>`)}
      ${card(2, 'c3', 'How far the curve misses', `<p>Square each reading’s distance from the curve, and add:</p><p class="calc">reading 10: (${f1(y[k0])} − ${f1(f[k0])})² = ${f2(r2((y[k0] - f[k0]) ** 2))}<br>all 20 added: ${paint('c3', f2(miss))}</p>`)}
      ${card(3, 'c2', 'How much the curve bends', `<p>A bend is how far a point sits from the straight line through its neighbors: the one before, minus twice the point, plus the one after.</p><p class="calc">${f1(f[k0 - 1])} − 2 × ${f1(f[k0])} + ${f1(f[k0 + 1])} = ${minus(f1(f[k0 - 1] - 2 * f[k0] + f[k0 + 1]))}<br>all 18 bends, squared and added: ${paint('c2', f2(bend))}</p>`)}
      ${card(4, 'c4', 'Balance the two', `<p class="calc">${f2(miss)} + ${many(s.l)} × ${f2(bend)} = ${fc1(tot)}</p><p>The curve shown has the smallest total. A big λ makes bends expensive, so the curve stiffens; a small λ makes misses expensive, so it chases readings.</p>`)}
      ${card(5, '', 'Choosing λ', `<p>Too small, and the curve copies the thermometer’s errors. Too large, and it misses real warming and cooling. Cross-validation picks λ by checking how well curves predict readings left out.</p>`)}`;
  },
};

/* Principal components: find the direction where people differ most, and how much it keeps. */
V.pca.how = {
  title: () => 'How the direction of most difference is found',
  start: () => ({ k: 'tight' }),
  render(s) {
    const z0 = [-1.6, -1.0, -0.6, -0.1, 0.3, 0.7, 1.1, 1.4], w0 = s.k === 'tight' ? [2, -2, 1, 2, -1, -2, 1, -1] : [5, -6, 4, 6, -5, -3, 6, -7], h = z0.map((v) => Math.round(170 + 8 * v)), a = z0.map((v, i) => Math.round(171 + 8 * v + w0[i]));
    const mh = hSum(h) / 8, ma = hSum(a) / 8, dh = h.map((v) => r1(v - mh)), da = a.map((v) => r1(v - ma)), vh = r1(hSum(dh.map((v) => v * v)) / 7), va = r1(hSum(da.map((v) => v * v)) / 7), cv = r1(hSum(dh.map((v, i) => v * da[i])) / 7);
    const mid = r1((vh + va) / 2), half = r1((vh - va) / 2), rt = r1(Math.sqrt(half * half + cv * cv)), l1 = r1(mid + rt), l2 = r1(mid - rt), keep = f1((100 * l1) / (l1 + l2)), ang = Math.atan2(l1 - vh, cv);
    const [X, Y, fr] = hBox(-16, 16, -16, 16, 200), dx = Math.cos(ang), dy = Math.sin(ang);
    return `<p>Eight people: height and arm span, in centimeters. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('kept by one direction =', ['c3', f1(l1), 'long direction', 3], '÷', ['c4', f1(l1 + l2), 'all the spread', 4])}<p class="res">= <b>${keep}%</b>: one number per person, “size”, keeps ${keep}% of the differences</p>
      ${hTry(s, 'k', ['tight', 'loose'], (o) => (o === 'tight' ? 'Arms match height' : 'Arms vary more'), 'How closely do arms follow height?')}
      ${card(1, 'c1', 'Center the measurements', `<p class="calc">height average: ${h.join(' + ')} = ${hSum(h)}, and ${hSum(h)} ÷ 8 = ${f1(mh)}<br>arm average: ${a.join(' + ')} = ${hSum(a)}, and ${hSum(a)} ÷ 8 = ${f1(ma)}</p>${svg(200, `<path d="M${X(-15)} ${Y(0)}H${X(15)}M${X(0)} ${Y(-15)}V${Y(15)}" stroke="#85748f"/>${hPath([[X(-15 * dx), Y(-15 * dy)], [X(15 * dx), Y(15 * dy)]], HUE.c3, 2.2)}${dh.map((v, i) => hDot(X(v), Y(da[i]), HUE.c1, 4)).join('')}${hText(X(15), Y(0) - 6, 'height', '#bdafbd', 'end')}${hText(X(0) + 6, Y(15) + 10, 'arm span', '#bdafbd', 'start')}`)}<p>Each dot is a person, measured from the averages. The pink line is the direction found in step 3.</p>`)}
      ${card(2, 'c2', 'Spreads and how they move together', `<p>Square the distances and divide by 7, and do the same for heights times arms:</p><p class="calc">height: ${f1(vh)}, arm: ${f1(va)}, together: ${f1(cv)}</p>`)}
      ${card(3, 'c3', 'The long direction', `<p>The spread along the best direction comes from those three numbers:</p><p class="calc">(${f1(vh)} + ${f1(va)}) ÷ 2 = ${f1(mid)}<br>(${f1(vh)} − ${f1(va)}) ÷ 2 = ${minus(f1(half))}<br>√(${minus(f1(half))}² + ${f1(cv)}²) = ${f1(rt)}<br>long: ${f1(mid)} + ${f1(rt)} = ${paint('c3', f1(l1))}<br>short: ${f1(mid)} − ${f1(rt)} = ${f1(l2)}</p>`)}
      ${card(4, 'c4', 'How much one direction keeps', `<p class="calc">${f1(l1)} + ${f1(l2)} = ${paint('c4', f1(l1 + l2))}<br>${f1(l1)} ÷ ${f1(l1 + l2)} = ${keep}%</p><p>${+keep > 90 ? 'Height and arm span mostly say the same thing.' : 'Arm span adds more of its own, so one number keeps less.'}</p>`)}
      ${card(5, '', 'With thousands of measurements', `<p>With more measurements, there are more directions, found the same way from a table of spreads. Keeping the few longest directions can describe a person, a photo, or a gene test with a handful of numbers.</p>`)}`;
  },
};

/* Random matrices: a table's stretch amounts; random tables fill a dome, and a real pattern sticks out. */
const hEigen = (A) => { const n = A.length; for (let sw = 0; sw < 14; sw++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { const apq = A[p][q]; off += apq * apq; if (Math.abs(apq) < 1e-13) continue; const th = (A[q][q] - A[p][p]) / (2 * apq), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), sn = t * c;
  for (let k = 0; k < n; k++) { const kp = A[k][p], kq = A[k][q]; A[k][p] = c * kp - sn * kq; A[k][q] = sn * kp + c * kq; } for (let k = 0; k < n; k++) { const pk = A[p][k], qk = A[q][k]; A[p][k] = c * pk - sn * qk; A[q][k] = sn * pk + c * qk; } } if (off < 1e-18) break; } return A.map((r, i) => r[i]).sort((x, y) => x - y); };
const hEigCache = {};
V.rmt.how = {
  title: (s) => `How a hidden pattern of strength ${s.t} shows up`,
  start: () => ({ t: 2 }),
  render(s) {
    const n = 60, ev = hEigCache[s.t] ??= (() => { const rnd = hRand(43), gz = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()), A = arr(n, () => Array(n).fill(0)); for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { const v = gz() / Math.sqrt(n); A[i][j] = A[j][i] = v; } const w = arr(n, () => 1 / Math.sqrt(n)); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) A[i][j] += s.t * w[i] * w[j]; return hEigen(A); })();
    const top = ev[n - 1], next = ev[n - 2], out = s.t > 1 ? r2(s.t + 1 / s.t) : 2, bins = arr(24, (k) => ev.filter((v) => Math.min(23, Math.floor((v + 3) * 4)) === k).length);
    return `<p>A table of 60 × 60 random numbers, with a pattern of strength ${s.t} mixed in. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('the pattern sticks out at', ['c3', s.t, 'strength', 4], '+ 1 ÷', ['c3', s.t, 'strength', 4])}<p class="res">${s.t > 1 ? `Largest stretch: <b>${f2(top)}</b>, beyond the dome’s edge at 2` : `Largest stretch: <b>${f2(top)}</b>, inside the dome: the pattern stays hidden`}</p>
      ${hTry(s, 't', [0.5, 2, 3], (o) => `Pattern ${o}`, 'Try a stronger pattern.')}
      ${card(1, 'c1', 'Stretch amounts of a small table', `<p>A symmetric table stretches some directions and squeezes others. For a 2 × 2 table with 1.2 and −0.4 on the diagonal and 0.5 off it, the two stretch amounts are:</p><p class="calc">(1.2 + (−0.4)) ÷ 2 = 0.4<br>√(((1.2 − (−0.4)) ÷ 2)² + 0.5²) = 0.94<br>0.4 + 0.94 = 1.34, and 0.4 − 0.94 = −0.54</p>`)}
      ${card(2, 'c2', 'A big random table', `<p>A 60 × 60 table has 60 stretch amounts. Scaled down by √60, random ones fill a dome from −2 to 2.</p>${hBars(bins, { col: (k) => ((k / 4 - 3) >= 2 ? HUE.c3 : HUE.c2), lab: [[4, '−2'], [12, '0'], [20, '2']], extra: (bw, h, mx) => hPath(arr(81, (i) => { const x = -2 + i / 20; return [20 + (x + 3) * 4 * bw, h + 2 - ((15 * Math.sqrt(Math.max(0, 4 - x * x))) / (2 * Math.PI) / mx) * h]; }), '#fff', 1.6) })}<p>The white curve is Wigner’s semicircle. Its height in the middle:</p><p class="calc">√4 ÷ (2 × 3.14) = 0.32</p>`)}
      ${card(3, 'c3', 'Where the pattern lands', `<p>${s.t > 1 ? 'A pattern stronger than 1 pushes one stretch amount outside the dome:' : 'In a huge table like this, a pattern weaker than 1 can’t escape the dome; its stretch amount stays near the edge, at about 2.'}</p><p class="calc">${s.t > 1 ? `${s.t} + 1 ÷ ${s.t} = ${paint('c3', f2(out))}` : 'edge: 2'}</p><p>In this table: largest ${f2(top)}, next ${f2(next)}.</p>`)}
      ${card(4, 'c4', 'Why the dome helps', `<p>Because random tables fill the dome so reliably, a stretch amount beyond 2 is a sign of a real pattern, such as stocks that move together or genes that switch on together.</p>`)}
      ${card(5, '', 'A hard limit', `<p>Below strength 1, the largest value no longer reveals the pattern. Above it, the pattern’s stretch amount escapes, and how far it escapes says how strong the pattern is.</p>`)}`;
  },
};
