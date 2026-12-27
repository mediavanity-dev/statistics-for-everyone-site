// Gaps filled (2026-12-21): percentiles, odds, risk in headlines, residuals, interactions, seasons, forecasts and changepoints.
// Uses the helpers in pages1.js, spatial.js and pages7.js.

/* 1st, 2nd, 3rd, 4th ... */
const nth = (n) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
/* Least squares: row(i) gives the inputs of case i, y its value. Returns the coefficients. */
const lsq = (n, row, y) => { const k = row(0).length, R = arr(n, row), A0 = arr(k, (p) => arr(k, (q) => R.reduce((s, r) => s + r[p] * r[q], 0) / n)), b = arr(k, (p) => R.reduce((s, r, i) => s + r[p] * y[i], 0) / n); return invert(A0).map((r) => r.reduce((s, v, j) => s + v * b[j], 0)); };
/* A white line with a dark edge, so it shows over dots of any color. */
const bold = (p, c = '#fff', w = 2.4) => { line(p, '#17101f', w + 2.6, 0.7); line(p, c, w, 1); };

page('pct', { name: 'Percentiles and box plots',
  kernel: 'At a checkup, a doctor may say a child is in the 90th percentile for height. The child is taller than about 90 of every 100 children the same age. Line everyone up by height, and percentiles mark places in the line. The 25th, 50th, and 75th percentiles split the line into four equal groups, and a box plot draws those groups as one small picture.',
  key: 'Each dot is one ten-year-old child. Dots farther to the right are taller children. The box covers the middle half of the children, and the lines reach the shortest and tallest children who are not unusual. White dots beside the lines are unusually short or tall children. In the last picture, teal children are shorter than the percentile line. The children are made up.',
  beats: [['The 10th percentile. Only 1 child in 10 is shorter.', 10], ['The 50th percentile is the median, the child in the middle.', 50], ['The 90th percentile. Nine children in 10 are shorter.', 90]],
  doors: [['What is the middle, exactly?', 'center'], ['How far do values usually spread?', 'sd'], ['What shapes can measurements make?', 'distribution']],
  math: 'The pth percentile is a value with p% of the data below it. For small samples the definitions differ slightly; Hyndman and Fan (1996) compare nine in common use. The quartiles Q₁, Q₂, and Q₃ are the 25th, 50th, and 75th percentiles, and the interquartile range is IQR = Q₃ − Q₁. In Tukey’s box plot (1977), the whiskers reach the most extreme values within 1.5 × IQR of the box, and values beyond are drawn one by one. For a normal distribution, about 0.7% of values fall beyond those limits. Unlike the mean, percentiles barely move when a few extreme values change.',
  dot: 'One dot is one child', steps: [
    { say: 'Each dot is one ten-year-old, placed by height.', view: 'plain', do: 90, next: 'Find the child in the middle', hint: 'Taller children are farther right. There are 1,400 children.' },
    { say: 'Half the children are shorter than the median, and half are taller.', view: 'median', next: 'Split the children into four equal groups', get hint() { return `The median child is ${V.pct.test?.med} cm tall. Teal children are shorter, and pink children are taller.`; } },
    { say: 'Each color is one quarter of the children, 350 in each.', view: 'quart', next: 'Draw the four groups as a box', get hint() { return `The lines mark where 25%, 50%, and 75% of the children are shorter. The middle half of the children are between ${V.pct.test?.q1} and ${V.pct.test?.q3} cm tall.`; } },
    { say: 'The box holds the middle half. The lines reach the usual range.', view: 'box', next: 'Find the 90th percentile', get hint() { return `The ${V.pct.test?.out} white dots beside the lines are unusually short or tall children. A box plot shows each of those children as a dot.`; } },
    { say: 'A percentile tells the share of people below a value. At the 90th, you’re above 90% of people.', do: 90, hint: 'Doctors use percentiles on growth charts. Move the slider to choose another percentile.' }],
  start() {
    let p = 90, view = null; V.pct.view = (v) => { view = v; };
    const h = NZ.map((z) => 140 + 6.6 * z), o = arr(N, (i) => i).sort((a, b) => h[a] - h[b]), rank = new Float32Array(N); o.forEach((i, k) => { rank[i] = k; });
    const at = (f) => h[o[Math.round(f * N)]], q1 = at(0.25), med = at(0.5), q3 = at(0.75), iqr = q3 - q1, lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr, out = h.filter((v) => v < lo || v > hi), wl = Math.min(...h.filter((v) => v >= lo)), wh = Math.max(...h.filter((v) => v <= hi)), S = (v) => (v - 114) / 51, f1 = (v) => v.toFixed(1);
    slider((v) => `Percentile: ${nth(v)}`, 1, 99, 1, p, (v) => { p = v; cur.draw(); });
    return () => { const cut = at(p / 100), below = h.filter((v) => v < cut).length, quarter = [0, 1, 2, 3].map((q) => o.filter((i) => Math.floor(rank[i] / 350) === q).length);
      V.pct.test = { p, cut, below, med: f1(med), q1: f1(q1), q3: f1(q3), out: out.length, quarter, lo, hi, n: h.filter((v) => v < lo || v > hi).length };
      stack(h.map(S), (i) => (view === 'plain' ? CREAM : view === 'median' ? (rank[i] < 700 ? TEAL : ROSE) : view ? ramp(Math.floor(rank[i] / 350) / 3) : rank[i] < below ? TEAL : ROSE));
      for (let i = 0; i < N; i++) TY[i] = H - 26 - (H - 26 - TY[i]) * 0.7; const yb = Math.max(52, (H - 26 - 0.7 * (H - 60)) * 0.5);
      over = () => { base(); for (const t of [120, 130, 140, 150, 160]) note(`${t} cm`, px(S(t)), H - 8, 0.75); if (view === 'plain') return;
        if (view === 'median') { upright(S(med), 'median', yb); return; }
        if (view === 'quart') { [[q1, '25%', yb], [med, '50%', yb - 20], [q3, '75%', yb]].forEach(([v, t, y]) => upright(S(v), t, y)); return; }
        const X0 = px(S(q1)), X1 = px(S(q3)), Y0 = view ? yb : yb - 26; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(X0, Y0 - 11, X1 - X0, 22); line([[px(S(med)), Y0 - 11], [px(S(med)), Y0 + 11]], '#fff', 2.4, 1);
        line([[px(S(wl)), Y0], [X0, Y0]], '#fff', 1.6, 0.9); line([[X1, Y0], [px(S(wh)), Y0]], '#fff', 1.6, 0.9); for (const v of [wl, wh]) line([[px(S(v)), Y0 - 6], [px(S(v)), Y0 + 6]], '#fff', 1.6, 0.9);
        g.fillStyle = '#fff'; for (const v of out) { g.beginPath(); g.arc(px(S(v)), Y0, 3, 0, 6.3); g.fill(); }
        if (!view) upright(S(cut), `${nth(p)} percentile`, Y0 + 30); };
      say(`The ${nth(p)} percentile is ${f1(cut)} cm. ${many(below)} of 1,400 children are shorter.`); };
  } });

page('odds', { name: 'Odds and probability',
  kernel: 'A weather report says there is a 25% chance of rain: rain on about 1 day in 4. The same days can be described with odds: 1 to 3, or one rainy day for every three dry days. A chance compares rainy days with all days, and odds compare rainy days with dry days. Mixing up the two leads to mistakes, because doubling the odds does not double the chance.',
  key: 'Each dot is one day. Pink days had rain, and teal days were dry. In the second picture, the days are sorted into small groups, each with the same mix of rainy and dry days. The days are made up.',
  beats: [['A 10% chance. The odds are 1 to 9.', 0], ['A 50% chance. The odds are 1 to 1, called even odds.', 3], ['A 90% chance. The odds are 9 to 1.', 6]],
  doors: [['How do odds become a curve?', 'logit'], ['How does one event change the chance of another?', 'cond'], ['How does a chance change with evidence?', 'bayesthm'], ['How big is a change in risk?', 'risk']],
  math: 'If the chance of an event is p, the odds are p/(1 − p), and a chance comes back from odds o as p = o/(1 + o). A chance stays between 0 and 1; odds run from 0 to infinity, and the log of the odds (the logit) covers all numbers, which is why logistic regression models log odds. Two groups are often compared with an odds ratio. When the event is rare, odds and chance are nearly equal, so the odds ratio is close to the ratio of chances; when the event is common, the odds ratio is farther from 1. Betting odds are usually quoted against an event: 3 to 1 against means a chance of 1 in 4.',
  dot: 'One dot is one day', steps: [
    { say: 'Each dot is one day. Pink days had rain.', view: 'days', do: 2, next: 'Count the rainy days', hint: 'Teal days were dry. All 1,400 days are made up.' },
    { say: 'Rain fell on 350 of 1,400 days: 1 day in 4.', view: 'days', do: 2, next: 'Sort the days into small groups', hint: 'So the chance of rain on any one day was 1 in 4, or 25%.' },
    { say: 'Each group has 1 rainy day and 3 dry days.', do: 2, next: 'Try a 50% chance of rain', hint: 'So the odds of rain are 1 to 3. A chance compares rainy days with all days. Odds compare rainy days with dry days.' },
    { say: 'At a 50% chance, the odds of rain are 1 to 1.', do: 3, next: 'Try a 75% chance of rain', hint: 'Each group has one rainy day and one dry day. People call a 50% chance even odds.' },
    { say: 'At a 75% chance, the odds of rain are 3 to 1.', do: 4, next: 'Put the idea into words', hint: 'A chance can’t go above 100%, but odds keep growing: 9 to 1 at 90%, and 99 to 1 at 99%.' },
    { say: 'Odds compare days with rain to days without rain. A chance compares rainy days with all days.', do: 2, hint: 'Doubling the odds doesn’t double the chance: odds of 1 to 3, doubled, are 2 to 3, a 40% chance. Move the slider to change the chance of rain.' }],
  start() {
    const P = [[1, 9], [1, 4], [1, 3], [1, 1], [3, 1], [4, 1], [9, 1]], pc = ([a, b]) => Math.round((100 * a) / (a + b)); let k = 2, view = null; V.odds.view = (v) => { view = v; };
    slider((v) => `Chance of rain: ${pc(P[v])}%`, 0, 6, 1, k, (v) => { k = v; cur.draw(); });
    return () => { const [a, b] = P[k], G = a + b, rain = arr(N, (i) => EV[i] < a / G), I = arr(N, (i) => i), R0 = I.filter((i) => rain[i]), D0 = I.filter((i) => !rain[i]); over = () => {};
      V.odds.test = { a, b, pct: pc(P[k]), rain: R0.length }; say(`Chance of rain: ${pc(P[k])}%. Odds of rain: ${a} to ${b}.`);
      if (view === 'days') { const L = lattice(); fill(L, 0.36); for (let i = 0; i < N; i++) put(i, ...cell(i, L), rain[i] ? ROSE : TEAL); return; }
      /* Groups sit in rows with a gap between them; rows are spaced a little wider than dots, so each group reads as one short run. */
      const ng = N / G, w = W - 2 * pad, h = H - 52; let best, e0 = 1e9; for (let gr = 1; gr <= ng; gr++) { const c = gr * (G + 1) - 1, r = Math.ceil(ng / gr), e = Math.abs(Math.log((c / (r * 2.2)) * (h / w))); if (e < e0) { e0 = e; best = [gr, c, r]; } }
      const [gr, c, r] = best; for (let q = 0; q < ng; q++) [...R0.slice(q * a, q * a + a), ...D0.slice(q * b, q * b + b)].forEach((i, j) => put(i, ((q % gr) * (G + 1) + j + 0.5) / c, 1 - (Math.floor(q / gr) + 0.5) / r, rain[i] ? ROSE : TEAL));
      zoomT = clamp((0.4 * Math.min(w / c, h / r)) / dotSize(), 0.5, 2.4); };
  } });

page('risk', { name: 'Relative and absolute risk',
  kernel: 'A headline says a pill cuts heart attacks in half. Half of what? If 4 people in 100 would have a heart attack without the pill, the pill brings the number down to 2 in 100. On balance, 2 fewer people in 100 have a heart attack; a trial can’t tell which people the pill helped. “Half” is the relative risk: the risk with the pill divided by the risk without it. “2 in 100” is the absolute risk difference. Both describe the same study.',
  key: 'Each dot is one person. People on the left didn’t take the pill, and people on the right took the pill. Pink people had a heart attack within five years. Each group has 700 people. The study is made up.',
  beats: [['Low risk: 2 in 100 without the pill. The pill prevents only 1 heart attack in 100 people.', 2], ['Medium risk: 10 in 100. The pill prevents 5 heart attacks in 100 people.', 10], ['High risk: 40 in 100. The same half prevents 20 in 100.', 40]],
  doors: [['How do you make a fair comparison?', 'experiment'], ['How else can a chance be written?', 'odds'], ['Why does a positive test mislead?', 'bayesthm']],
  math: 'With risk p₀ untreated and p₁ treated, the relative risk is RR = p₁/p₀, the relative risk reduction is 1 − RR, and the absolute risk reduction is ARR = p₀ − p₁. The number needed to treat is 1/ARR: here 1/0.02 = 50. The same relative risk gives very different absolute benefits at different starting risks, and the same arithmetic applies to harms (the number needed to harm). The CONSORT guidelines for reporting trials (2010, updated in 2025) recommend giving both absolute and relative effect sizes for outcomes that either happen or don’t.',
  dot: 'One dot is one person', steps: [
    { say: 'Each dot is one person. People on the right took a pill.', view: 'plain', do: 4, next: 'Show who had a heart attack', hint: 'Each group has 700 people. The study is made up.' },
    { say: 'Pink people had a heart attack within five years.', do: 4, next: 'Compare the two groups', hint: 'Without the pill, 28 people had a heart attack. With the pill, 14 people had a heart attack.' },
    { say: 'The pill cut heart attacks in half. Headlines say “risk falls 50%.”', do: 4, next: 'Count the heart attacks the pill prevented', hint: 'Comparing as a fraction gives the relative risk: 14 heart attacks is half of 28.' },
    { say: 'The pill prevented 14 heart attacks in 700 people: 2 in 100.', do: 4, next: 'Try people at higher risk', hint: 'The risk fell from 4 in 100 to 2 in 100. So about 50 people take the pill for each heart attack it prevents.' },
    { say: 'At higher risk, the same half prevents many more heart attacks.', do: 30, next: 'Put the idea into words', hint: 'Without the pill, 210 people had a heart attack, and with the pill, 105. The pill prevented 105: 15 in 100.' },
    { say: 'Relative risk divides one risk by the other. The absolute difference subtracts them.', do: 4, hint: 'Look for both numbers in a health headline. Move the slider to change the risk without the pill.' }],
  start() {
    let b = 4, view = null; V.risk.view = (v) => { view = v; };
    slider((v) => `Heart attacks without the pill: ${v} in 100`, 2, 40, 2, b, (v) => { b = v; cur.draw(); });
    return () => { const n0 = 7 * b, n1 = 3.5 * b, I = arr(700, (i) => i), tone = (pink) => (view === 'plain' ? CREAM : pink ? ROSE : TEAL), top = 0.84, cw = Math.sqrt(((W - 2 * pad) * 0.45 * (H - 52) * (top - 0.03)) / 700);
      box(I, 0.02, 0.03, 0.47, top, (i) => tone(i < n0)); box(I.map((i) => i + 700), 0.53, 0.03, 0.98, top, (i) => tone(i - 700 < n1)); zoomT = clamp((0.38 * cw) / dotSize(), 0.6, 2);
      V.risk.test = { b, n0, n1, spared: n0 - n1, pink: [arr(700, (i) => i < n0).filter(Boolean).length, arr(700, (i) => i < n1).filter(Boolean).length] };
      over = () => { for (const [x, t, n] of [[0.245, 'no pill', n0], [0.755, 'took the pill', n1]]) { note(t, px(x), py(top) - 32, 0.95); if (view !== 'plain') note(`${n} heart attacks`, px(x), py(top) - 12, 0.8, '#ff86a6'); } };
      const p0 = n0 / 700, p1 = n1 / 700, pm = Math.round(196 * Math.sqrt((p0 * (1 - p0) + p1 * (1 - p1)) / 700) * 10) / 10, luck = pm >= b / 2;
      say(`Without the pill: ${n0} of 700. With the pill: ${n1} of 700. The pill prevented ${n0 - n1}, or ${b / 2} in 100, give or take ${pm}${luck ? ': with groups this small, that could easily be luck.' : '.'}`); };
  } });

page('resid', { name: 'Residuals',
  kernel: 'Draw a straight line through data, and the line misses each point by some amount. Those misses are called residuals. Looked at by themselves, residuals should look like luck: no slope, no curve, no shape. When the residuals curve, the line was the wrong shape for the data, and a better model is waiting to be found. When they fan out, the shape can be fine, but some predictions are less certain than others.',
  key: 'Each dot is one car braking hard. Dots farther to the right were going faster, and dots farther up needed more feet to stop. Pink cars stopped later than the line predicts, and teal cars stopped sooner. In the second picture, height shows only how far the line missed. The cars are made up.',
  beats: [['The straight line. The misses curve up at both ends.', ['Straight line', 'What the line misses']], ['The curve. The misses form a flat band.', ['Curve', 'What the line misses']], ['The curve through the cars. Stopping distance grows faster than speed.', ['Curve', 'The cars', 'Dry roads']], ['Some roads wet. The misses fan out: fast cars are harder to predict.', ['Curve', 'What the line misses', 'Some roads wet']]],
  doors: [['How is the straight line chosen?', 'linreg'], ['How do you draw a smooth curve?', 'spline'], ['Can a curve bend too much?', 'overfit']],
  math: 'A residual is eᵢ = yᵢ − ŷᵢ. Least squares with an intercept makes the residuals sum to zero and leaves them uncorrelated with x, so any pattern left in a residual plot is curvature, a changing spread (heteroscedasticity), or dependence between points. Plot residuals against fitted values or against each predictor. These cars follow a rule of thumb: about 2.2v feet while the driver reacts (1.5 seconds at v mph), plus v²/20 feet of braking on a dry road. Braking grows as v², so a quadratic fits and a straight line does not.',
  dot: 'One dot is one car', steps: [
    { say: 'Each dot is one car braking hard. Faster cars are farther right.', view: 'plain', do: ['Straight line', 'The cars', 'Dry roads'], next: 'Draw a straight line through the cars', hint: 'Cars higher up needed more feet to stop. The cars are made up.' },
    { say: 'The straight line runs close to most of the cars.', view: 'line', do: ['Straight line', 'The cars'], next: 'Color each car by the line’s miss', get hint() { return `On average, the line misses a car by ${V.resid.test?.m} feet.`; } },
    { say: 'Pink cars are above the line. Teal cars are below the line.', do: ['Straight line', 'The cars'], next: 'Lay the line flat and keep each miss', hint: 'Pink cars needed more feet to stop than the line says. Teal cars needed fewer.' },
    { say: 'Each dot now shows how far the line missed one car.', do: ['Straight line', 'What the line misses'], next: 'Draw a curve instead', hint: 'The misses make a curve. The line is too low for slow and fast cars, and too high in the middle.' },
    { say: 'The curve’s misses form a flat band, with no pattern.', do: ['Curve', 'What the line misses'], next: 'Name the misses', get hint() { return `The curve misses a car by ${V.resid.test?.m} feet on average. Stopping distance grows faster than speed, so a curve fits better.`; } },
    { say: 'Residuals are what a line misses. A curve in them means the wrong shape; a fan means uneven certainty.', do: ['Straight line', 'What the line misses'], hint: 'Tap the buttons to compare the line with the curve, the cars with the misses, and dry roads with some wet ones.' }],
  start() {
    let f = 'Straight line', k = 'The cars', road = 'Dry roads', view = null; V.resid.view = (v) => { view = v; };
    const v = arr(N, (i) => 10 + 60 * EV[i]), zz = v.map(() => clamp(Z(), -2.4, 2.4)), mv = mean(v), wet = arr(N, () => U() < 0.4);
    const fits = (d) => { const b1 = slope(v, d), a1 = mean(d) - b1 * mv, c = lsq(N, (i) => [1, v[i] - mv, (v[i] - mv) ** 2], d); return { 'Straight line': (s) => a1 + b1 * s, Curve: (s) => c[0] + c[1] * (s - mv) + c[2] * (s - mv) ** 2 }; };
    const DD = { 'Dry roads': v.map((s, i) => 2.2 * s + (s * s) / 20 + 10 * zz[i]) }; DD['Some roads wet'] = v.map((s, i) => 2.2 * s + (s * s) / 20 * (wet[i] ? 1.35 : 1) - (s * s) / 20 * 0.14 + 10 * zz[i] * (0.4 + s / 50)); const FF = { 'Dry roads': fits(DD['Dry roads']), 'Some roads wet': fits(DD['Some roads wet']) };
    let d = DD[road], fit = FF[road]; const S = (s) => (s - 7) / 66, T = (x) => 0.02 + x / 460, Rr = (e) => 0.5 + e / 120;
    choose(['Straight line', 'Curve'], f, (t) => { f = t; }); choose(['The cars', 'What the line misses'], k, (t) => { k = t; }); choose(['Dry roads', 'Some roads wet'], road, (t) => { road = t; d = DD[t]; fit = FF[t]; });
    return () => { const h = fit[f], e = d.map((x, i) => x - h(v[i])), miss = mean(e.map(Math.abs)), seg = (lo, hi) => mean(e.filter((_, i) => v[i] >= lo && v[i] < hi)), flat = k === 'What the line misses', word = f === 'Curve' ? 'curve' : 'line';
      V.resid.test = { f, k, m: miss.toFixed(0), ends: Math.min(seg(10, 18), seg(62, 70)), mid: seg(36, 44) };
      for (let i = 0; i < N; i++) put(i, S(v[i]), flat ? Rr(e[i]) : T(d[i]), view === 'plain' || view === 'line' ? CREAM : ramp(Rr(e[i]) * 1.8 - 0.4));
      over = () => { if (flat) { ends('10 mph', '70 mph', `stopped later than the ${word} says`, `stopped sooner than the ${word} says`); bold([[px(S(10)), py(0.5)], [px(S(70)), py(0.5)]], '#fff', 1.6); return; }
        ends('10 mph', '70 mph', 'more feet to stop', 'fewer feet to stop'); if (view !== 'plain') bold(arr(121, (j) => [px(S(10 + j / 2)), py(T(h(10 + j / 2)))])); };
      say(`The ${word} misses a car by ${miss.toFixed(0)} feet on average.`); };
  } });

page('interact', { name: 'Interactions',
  kernel: 'Fertilizer helps tomato plants grow, but only if the plants get enough water. A dry plant can’t use the extra food. So the question “how much does fertilizer help?” has no single answer: the answer depends on the water. When the gain from one thing depends on another thing, statisticians call the pattern an interaction, and a model needs a separate slope for each group to show the pattern.',
  key: 'Each dot is one tomato plant. Dots farther to the right got more spoonfuls of fertilizer, and dots farther up grew taller. Teal plants got plenty of water, and pink plants got little water. The lines are predictions. The plants are made up.',
  beats: [['One line for all plants. Fertilizer seems to help a little.', 'One line'], ['Two lines with the same slope. Each line misses its own color.', 'Same slope'], ['Each color with its own slope. Water decides how much fertilizer helps.', 'Own slopes']],
  doors: [['How do you hold one thing fixed?', 'multireg'], ['Can a trend flip inside groups?', 'simpson'], ['How do you test a gain fairly?', 'experiment']],
  math: 'With x the fertilizer and w = 1 for watered plants, the model y = β₀ + β₁x + β₂w + β₃xw + ε gives a slope of β₁ for dry plants and β₁ + β₃ for watered plants; β₃ is the interaction. Leaving out the xw term forces the lines to be parallel. Whether an interaction exists can depend on the scale: lines that spread apart on one scale can be parallel on a log scale. Interactions are harder to estimate than single slopes, because each group has only part of the data.',
  dot: 'One dot is one plant', steps: [
    { say: 'Each dot is one tomato plant. Plants farther right got more fertilizer.', view: 'plain', do: 'One line', next: 'Draw a line through the plants', hint: 'Taller plants are farther up. The plants are made up.' },
    { say: 'The line says fertilizer helps the plants grow a little.', view: 'line', do: 'One line', next: 'Color the plants by water', get hint() { return `Each spoonful of fertilizer goes with ${(V.interact.test?.b * 2.54).toFixed(1)} more centimeters of height.`; } },
    { say: 'Teal plants got plenty of water. Pink plants got little water.', do: 'One line', next: 'Give each color a line, with the same slope', hint: 'On the right, teal plants with lots of fertilizer are far above the pink plants.' },
    { say: 'Two lines with the same slope miss both colors.', do: 'Same slope', next: 'Give each color its own slope', hint: 'Teal plants climb faster than the teal line, and pink plants climb slower than the pink line.' },
    { say: 'With water, fertilizer helps a lot. Without water, fertilizer barely helps.', do: 'Own slopes', next: 'Name the pattern', get hint() { return `Each spoonful adds ${(V.interact.test?.bw * 2.54).toFixed(1)} cm to watered plants, but only ${(V.interact.test?.bd * 2.54).toFixed(1)} cm to dry plants.`; } },
    { say: 'An interaction means the gain from one thing depends on another. Give each group its own slope.', do: 'Own slopes', hint: 'Medicines can work this way too, helping some patients more than others. Tap the buttons to compare the three kinds of lines.' }],
  start() {
    let k = 'Own slopes', view = null; V.interact.view = (v) => { view = v; };
    const wet = arr(N, (i) => i % 2 === 0), x = arr(N, (i) => 10 * EV[i]), y = x.map((s, i) => (wet[i] ? 20 + 3 * s : 18 + 0.4 * s) + 4 * clamp(Z(), -2.5, 2.5)), I = arr(N, (i) => i);
    const fitOn = (J) => { const xs = J.map((i) => x[i]), ys = J.map((i) => y[i]), b = slope(xs, ys); return [mean(ys) - b * mean(xs), b]; }, one = fitOn(I), ow = fitOn(I.filter((i) => wet[i])), od = fitOn(I.filter((i) => !wet[i])), B = lsq(N, (i) => [1, x[i], wet[i] ? 1 : 0], y);
    /* Give or take: 1.96 standard errors of a slope, from the misses around its line and the spread of spoonfuls. */
    const sxx = (J, m) => J.reduce((a, i) => a + (x[i] - m(i)) ** 2, 0), gtOf = (J, f, m, p) => (1.96 * Math.sqrt(J.reduce((a, i) => a + (y[i] - f(i)) ** 2, 0) / (J.length - p) / sxx(J, m)) * 2.54).toFixed(1), Jw = I.filter((i) => wet[i]), Jd = I.filter((i) => !wet[i]), mw = mean(Jw.map((i) => x[i])), md = mean(Jd.map((i) => x[i]));
    const gOne = gtOf(I, (i) => one[0] + one[1] * x[i], () => mean(x), 2), gSame = gtOf(I, (i) => B[0] + B[1] * x[i] + (wet[i] ? B[2] : 0), (i) => (wet[i] ? mw : md), 3), gW = gtOf(Jw, (i) => ow[0] + ow[1] * x[i], () => mw, 2), gD = gtOf(Jd, (i) => od[0] + od[1] * x[i], () => md, 2);
    choose(['One line', 'Same slope', 'Own slopes'], k, (t) => { k = t; }); const T = (v) => (v - 4) / 62, at = (s) => 0.02 + 0.096 * s;
    return () => { const gray = view === 'plain' || view === 'line'; for (let i = 0; i < N; i++) put(i, at(x[i]), T(y[i]), gray ? CREAM : wet[i] ? TEAL : ROSE);
      V.interact.test = { b: one[1], bw: ow[1], bd: od[1], same: B[1] };
      over = () => { ends('no fertilizer', '10 spoonfuls', 'taller', 'shorter'); if (view === 'plain') return; const L = ([a, b], c) => bold([0, 10].map((s) => [px(at(s)), py(T(a + b * s))]), c);
        if (k === 'One line' || gray) L(one, '#fff'); else if (k === 'Same slope') { L([B[0] + B[2], B[1]], '#5cded6'); L([B[0], B[1]], '#ff86a6'); } else { L(ow, '#5cded6'); L(od, '#ff86a6'); } };
      say(k === 'One line' ? `One line: each spoonful adds ${(one[1] * 2.54).toFixed(1)} cm, give or take ${gOne}.` : k === 'Same slope' ? `Same slope for both colors: ${(B[1] * 2.54).toFixed(1)} cm a spoonful, give or take ${gSame}.` : `Teal: ${(ow[1] * 2.54).toFixed(1)} cm a spoonful, give or take ${gW}. Pink: ${(od[1] * 2.54).toFixed(1)}, give or take ${gD}.`); };
  } });

page('season', { name: 'Seasonality',
  kernel: 'An ice cream shop sells more every summer and less every winter. If the owner compares July with January, the shop seems to boom and bust every year. To see whether the shop is really growing, take out the usual amount for each time of year. Whatever is left shows the real change. Job numbers, store sales, and air travel are often reported this way.',
  key: 'Each dot is one day of sales at an ice cream shop. Dots farther up sold more cones. In the first picture, days run left to right over nearly four years. In the second picture, every year starts on the left, and each color is one year, from teal to pink. The shop is made up.',
  beats: [['Day by day. Every summer sales climb, and every winter sales drop.', 'Day by day'], ['Every year together. All four years make the same wave.', 'Every year together'], ['With the season taken out, the steady growth is easy to see.', 'Season taken out']],
  doors: [['Does today look like yesterday?', 'acf'], ['How far ahead can you see?', 'forecast'], ['When did something change?', 'change']],
  math: 'An additive model splits a series into trend, season, and the rest: yₜ = Tₜ + Sₜ + εₜ. Here the trend is a straight line and the season one sine wave a year, fitted together by least squares: yₜ = a + bt + c cos(2πt/365) + d sin(2πt/365) + εₜ. Official statistics use more flexible methods, such as X-13ARIMA-SEATS from the US Census Bureau, or STL (Cleveland and others, 1990), which fits the season with local regression. When the swings grow as the level grows, a multiplicative model, or an additive model on the log scale, fits better.',
  dot: 'One dot is one day', steps: [
    { say: 'Each dot is one day of sales at an ice cream shop.', do: 'Day by day', view: 'plain', next: 'Mark the summers and winters', hint: 'Later days are farther right, over nearly four years. Higher dots sold more cones. The shop is made up.' },
    { say: 'Sales climb every summer and drop every winter.', do: 'Day by day', view: 'seasons', next: 'Stack the four years on top of each other', hint: 'Comparing July with January says nothing about whether the shop is doing better.' },
    { say: 'Each color is one year. All four years make the same wave.', do: 'Every year together', next: 'Take the usual wave out of every day', hint: 'Pink dots are later years. The pink dots sit a little higher than the teal dots.' },
    { say: 'With the wave taken out, the shop grew steadily.', do: 'Season taken out', next: 'Name the pattern', get hint() { return `Each dot is a day’s sales without the usual rise or fall for that time of year. Sales grew by about ${V.season.test?.g} cones a day each year.`; } },
    { say: 'A pattern that repeats every year is called seasonality. Take the pattern out to see real change.', do: 'Season taken out', hint: 'Reports call such numbers “seasonally adjusted.” Comparing a month with the same month a year earlier also works. Tap the buttons to switch views.' }],
  start() {
    let k = 'Season taken out', view = null; V.season.view = (v) => { view = v; }; const t = arr(N, (i) => i), w = (i) => (2 * Math.PI * i) / 365;
    const v = t.map((i) => 220 + 0.05 * i + 90 * Math.cos(w(i - 196)) + 18 * clamp(Z(), -2.5, 2.5)), c = lsq(N, (i) => [1, i / 365, Math.cos(w(i)), Math.sin(w(i))], v), wave = (i) => c[2] * Math.cos(w(i)) + c[3] * Math.sin(w(i)), adj = t.map((i) => v[i] - wave(i)), amp = Math.hypot(c[2], c[3]), tm = mean(t) / 365, gtG = Math.round(1.96 * Math.sqrt(t.reduce((a, i) => a + (v[i] - c[0] - (c[1] * i) / 365 - c[2] * Math.cos(w(i)) - c[3] * Math.sin(w(i))) ** 2, 0) / (N - 4) / t.reduce((a, i) => a + (i / 365 - tm) ** 2, 0))), S = (x) => (x - 60) / 400, yr = (i) => Math.floor(i / 365);
    choose(['Day by day', 'Every year together', 'Season taken out'], k, (x) => { k = x; });
    return () => { const days = k === 'Day by day', R = (x) => Math.round(x / 10) * 10;
      for (const i of t) { if (k === 'Every year together') put(i, (i % 365) / 364, S(v[i]), ramp(yr(i) / 3)); else put(i, i / (N - 1), S(days ? v[i] : adj[i]), days ? CREAM : ramp(yr(i) / 3)); }
      V.season.test = { g: Math.round(c[1]), amp, r: corr(adj, t.map((i) => Math.cos(w(i - 196)))), raw: corr(v, t.map((i) => Math.cos(w(i - 196)))) };
      over = () => { if (k === 'Every year together') { ends('January', 'December', 'more cones', 'fewer cones'); return; } ends('first day', 'last day', 'more cones', 'fewer cones');
        if (days && view === 'seasons') for (let y = 0; y < 4; y++) { if (196 + 365 * y < N) tag('summer', px((196 + 365 * y) / (N - 1)), py(S(360))); if (15 + 365 * y < N) tag('winter', px((15 + 365 * y) / (N - 1)), py(S(90))); }
        if (!days) bold([0, N - 1].map((i) => [px(i / (N - 1)), py(S(c[0] + (c[1] * i) / 365))])); };
      say(days ? `Busiest day: ${Math.round(Math.max(...v))} cones. Slowest day: ${Math.round(Math.min(...v))} cones.` : k === 'Every year together' ? `The usual wave runs from about ${R(mean(v) - amp)} cones a day in winter to ${R(mean(v) + amp)} in summer.` : `With the season taken out, sales grew by about ${Math.round(c[1])} cones a day each year, give or take ${Math.max(1, gtG)}.`); };
  } });

page('forecast', { name: 'Forecasts and their ranges',
  kernel: 'Nobody can say exactly how high a lake will be in a month. Rain might come, or a dry spell. But you can imagine many possible futures and see where most of those futures end. Tomorrow’s level can be guessed closely, because one day changes little. A month out, many levels are possible. An honest forecast shows that range. The range grows the farther ahead you look, at least at first; for a lake that drifts back toward its usual level, it levels off.',
  key: 'The white line on the left is the lake’s level over the last 60 days. Each colored line on the right is one possible future, and each dot is one day of that future. Higher means more water than usual. The band holds 90% of possible futures. The lake is made up.',
  beats: [['One day ahead. The band is narrow.', 1], ['Ten days ahead. The band is almost three times as wide.', 10], ['Fifty days ahead. The band has nearly stopped widening, because the lake drifts back toward the usual level.', 50]],
  doors: [['Why does the band stop widening?', 'ou'], ['What if nothing pulls the level back?', 'walk'], ['How is a range for an average made?', 'interval']],
  math: 'This lake follows a first-order autoregression, xₜ = 0.97xₜ₋₁ + εₜ with εₜ ~ N(0, 1). The forecast h days ahead is 0.97ʰxₜ, with variance (1 − 0.97²ʰ)/(1 − 0.97²), so the 90% band is the forecast ± 1.645 standard deviations. The band stops widening as the level drifts back toward its usual value; for a random walk it would keep widening, as √h. Real forecast bands are often too narrow, because they leave out doubt about the model itself. The Bank of England has drawn its inflation forecasts as fan charts since 1996.',
  dot: 'One dot is one day of one possible future', steps: [
    { say: 'The line shows a lake’s water level over the last 60 days.', dot: 'The line is the lake’s level each day', view: 'past', do: 50, next: 'Show one possible future', hint: 'Higher means more water than usual, in inches. The lake is made up.' },
    { say: 'Here is one possible future for the next 50 days.', view: 'one', do: 50, next: 'Show 28 possible futures', hint: 'Rain and dry spells could push the level up or down. Nobody knows which.' },
    { say: 'Each line is one possible future. The lines spread apart over time.', view: 'many', do: 50, next: 'Draw the band that holds most futures', hint: 'Tomorrow’s level is easy to guess. The level in 50 days is not.' },
    { say: 'The band holds 90% of possible futures. The band widens with time.', do: 50, next: 'Put the idea into words', get hint() { const b = V.forecast.band, f = (x) => minus(x.toFixed(1)); return `Tomorrow: between ${f(b(1)[0])} and ${f(b(1)[1])} inches. In 50 days: between ${f(b(50)[0])} and ${f(b(50)[1])} inches.`; } },
    { say: 'A good forecast gives a range, not one number. The range widens at first, then often levels off.', do: 50, hint: 'Weather apps and hurricane maps show ranges like this. Move the slider to look more days ahead, or tap “New futures.”' }],
  start() {
    const R = 28, K = 50, phi = 0.97; let e = arr(N, Z), T = K, view = null, past = [], L0 = 0; V.forecast.view = (v) => { view = v; };
    /* A past that ends well above the usual level, so the drift back can be seen; the lake is made up either way. */
    for (let t = 0; t < 200 && !(L0 > 3 && L0 < 5); t++) { past = [4 * Z()]; for (let i = 1; i < 60; i++) past.push(phi * past[i - 1] + Z()); L0 = past[59]; }
    const m = (h) => phi ** h * L0, sd = (h) => Math.sqrt((1 - phi ** (2 * h)) / (1 - phi * phi)), band = (h) => [m(h) - 1.645 * sd(h), m(h) + 1.645 * sd(h)], Sy = (x) => 0.5 + x / 26, at = (h) => 0.4 + (0.6 * h) / K;
    V.forecast.band = band; V.forecast.cover = (h, n) => { let k = 0; for (let j = 0; j < n; j++) { let x = L0; for (let s = 0; s < h; s++) x = phi * x + Z(); const [lo, hi] = band(h); k += x > lo && x < hi; } return k / n; };
    slider((v) => `Days ahead: ${v}`, 1, K, 1, T, (v) => { T = v; cur.draw(); }); btn('New futures', () => { e = arr(N, Z); cur.draw(); });
    return () => { const P = new Float32Array(N), [lo, hi] = band(T); let inside = 0;
      for (let j = 0; j < R; j++) { let x = L0; for (let i = 0; i < K; i++) { x = phi * x + e[j * K + i]; P[j * K + i] = x; } const end = P[j * K + T - 1], c = ramp(0.5 + (end - m(T)) / (4 * sd(T))); inside += end > lo && end < hi; for (let i = 0; i < K; i++) { const s = Math.min(i, T - 1); put(j * K + i, at(s + 1), Sy(P[j * K + s]), c); } }
      if (view === 'past') shown = 0; else if (view === 'one') shown = K; V.forecast.test = { T, inside, lo, hi };
      over = () => { ends('60 days ago', '50 days ahead', 'higher than usual', 'lower than usual'); note('today', px(0.4), H - 8, 0.75);
        if (view !== 'past' && view !== 'one' && view !== 'many') { const up = arr(T + 1, (h) => [px(at(h)), py(Sy(band(h)[1]))]), dn = arr(T + 1, (h) => [px(at(h)), py(Sy(band(h)[0]))]); g.globalAlpha = 0.13; g.fillStyle = '#f6eef3'; g.beginPath(); [...up, ...dn.reverse()].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); g.globalAlpha = 1; line(up, '#f6eef3', 1.2, 0.75); line(dn.reverse(), '#f6eef3', 1.2, 0.75); }
        for (let j = 0; j < Math.min(R, shown / K); j++) { const a = j * K; line([[px(0.4), py(Sy(L0))], ...arr(K, (i) => [X[a + i], Y[a + i]])], `rgb(${C[a * 3] | 0},${C[a * 3 + 1] | 0},${C[a * 3 + 2] | 0})`, 1, 0.32); }
        bold(past.map((v, i) => [px((0.4 * i) / 59), py(Sy(v))]), '#fff', 2); };
      say(`${T} day${T > 1 ? 's' : ''} ahead: between ${minus(lo.toFixed(1))} and ${minus(hi.toFixed(1))} inches. ${inside} of 28 futures end inside the band.`); };
  } });

page('change', { name: 'Changepoints',
  kernel: 'A machine fills bags of chips. One day a part slips, and from then on each bag gets a little less. The change is too small to see in any one bag, because bags always differ a little. Keep a running total of how far each bag is from the average: the running total climbs while the bags are heavy and falls once the bags turn light. The peak marks the moment the machine changed.',
  key: 'Each dot is one bag of chips. Dots farther to the right were filled later, and dots farther up weigh more. In the running total, each dot adds up every bag’s difference from the average so far. Teal bags came before the turn, and pink bags after. The bags are made up.',
  beats: [['A big change: bags lose 1.6 grams. The turn is sharp.', [1.6, 'Running total']], ['A small change: 0.4 grams. The turn is gentler but still clear.', [0.4, 'Running total']], ['No change. The running total turns only a little, by luck.', [0, 'Running total']]],
  doors: [['Was the change bigger than luck?', 'pvalue'], ['What if the hidden state switches back and forth?', 'hmm'], ['What repeats every year?', 'season']],
  math: 'For observations x₁, …, xₙ with mean x̄, the CUSUM is Sₖ = Σᵢ≤ₖ(xᵢ − x̄). If the mean drops by δ after observation τ, the expected Sₖ climbs to δτ(n − τ)/n at k = τ and falls back to 0 at k = n, so τ̂ = argmax |Sₖ| estimates a single shift in the mean. With no shift, Sₖ/(σ√n) behaves like a Brownian bridge, whose largest absolute value exceeds 1.36 only 5% of the time (the Kolmogorov distribution); the thin lines at ±1.36σ̂√n in the picture are that test. Page (1954) introduced CUSUM charts for quality control. For many changepoints, methods such as binary segmentation or PELT (Killick and others, 2012) search over the possible splits.',
  dot: 'One dot is one bag', steps: [
    { say: 'Each dot is one bag of chips, placed by weight.', view: 'plain', do: [0.8, 'The bags'], next: 'Draw the average weight', hint: 'Bags farther right were filled later. Higher bags weigh more. The bags are made up.' },
    { say: 'Did the machine start filling the bags lighter? Hard to tell.', view: 'avg', do: [0.8, 'The bags'], next: 'Add up each bag’s difference from the average', hint: 'The white line is the average of all 1,400 bags.' },
    { say: 'Each dot is now a running total of differences from the average.', dot: 'One dot is a running total', view: 'avg', do: [0.8, 'Running total'], next: 'Find where the running total turns', hint: 'Heavier bags push the running total up, and lighter bags pull the running total down.' },
    { get say() { return `The running total turns at bag ${V.change.test?.found}, near the real change.`; }, dot: 'One dot is a running total', do: [0.8, 'Running total'], next: 'Try a machine that never changed', get hint() { return `Before the turn, most bags were heavier than average, so the running total climbed. The machine really changed after bag ${V.change.test?.c0}.`; } },
    { say: 'With no change, the running total still turns, but only a little.', dot: 'One dot is a running total', do: [0, 'Running total'], next: 'Put the idea into words', hint: 'The thin lines show how far luck alone pushes the running total: 95 times in 100, it stays between them. A turn inside them could be luck.' },
    { say: 'A changepoint is the moment a series shifts to a new usual level. Running totals help find the changepoint.', do: [0.8, 'The bags'], hint: 'Pink bags were filled after the machine changed, and teal bags before. Move the slider to change how much lighter the bags became, or tap “New bags.”' }],
  start() {
    let d = 0.8, k = 'The bags', view = null, z, c0; V.change.view = (v) => { view = v; }; const roll = () => { z = arr(N, () => clamp(Z(), -2.8, 2.8)); c0 = 450 + Math.floor(500 * U()); }; roll();
    slider((v) => (v ? `After the change, bags are ${v.toFixed(1)} grams lighter` : 'The machine never changes'), 0, 1.6, 0.2, d, (v) => { d = +v.toFixed(1); cur.draw(); }); btn('New bags', () => { roll(); cur.draw(); }); choose(['The bags', 'Running total'], k, (t) => { k = t; });
    const S = (x) => (x - 24) / 8, Q = (s) => 0.5 + s / 1200;
    return () => { const wt = z.map((q, i) => 28 + q - (i >= c0 ? d : 0)), m = mean(wt); let s = 0, f = 0; const cs = wt.map((x) => (s += x - m)); cs.forEach((q, i) => { if (Math.abs(q) > Math.abs(cs[f])) f = i; });
      const sum = k === 'Running total', gray = view === 'plain' || view === 'avg'; const sd = Math.sqrt(mean(wt.map((x) => (x - m) ** 2))), band = 1.36 * sd * Math.sqrt(N), luck = Math.abs(cs[f]) <= band; V.change.test = { d, c0, found: f + 1, turn: Math.abs(cs[f]), band, luck };
      for (let i = 0; i < N; i++) put(i, i / (N - 1), sum ? Q(cs[i]) : S(wt[i]), gray ? CREAM : i <= f ? TEAL : ROSE); zoomT = 0.8;
      over = () => { ends('first bag', 'last bag', sum ? 'running total above 0' : 'heavier', sum ? 'running total below 0' : 'lighter'); const y0 = sum ? py(0.5) : py(S(m));
        if (view !== 'plain') { bold([[px(0), y0], [px(1), y0]], '#fff', 1.6); tag(sum ? '0' : 'average', px(0.03), y0 - 10); } if (sum && !gray) { for (const q of [band, -band]) line([[px(0), py(Q(q))], [px(1), py(Q(q))]], '#f6eef3', 1, 0.45); tag('luck stays inside 95 times in 100', px(0.5), py(Q(-band)) + 18); }
        if (!gray) upright(f / (N - 1), `bag ${f + 1}`, 34); };
      say((d ? `The running total turns at bag ${f + 1}. The machine really changed after bag ${c0}.` : `The machine never changed, but the running total still turns at bag ${f + 1}.`) + (luck ? ' Luck alone could do this.' : ' Too big for luck.')); };
  } });
