// The concepts. Each has its kernel, what a dot means (key), three supporting ideas that change the picture (beats),
// where it leads (doors), the mathematics, and start(), which adds the controls and returns a function that places the dots.
// A beat's action: a number moves the slider, a string presses the button with that name.
const V = {}, z = arr(N, Z), z2 = arr(N, Z), z3 = arr(N, Z), u = arr(N, U);

// One plain line per shape. It takes the place of the invitation above the buttons, so nothing is added to the screen and nothing moves.
const SHAPES = { Normal: 'Most values land near the middle.', Skewed: 'One side stretches farther than the other.', Bimodal: 'Two peaks often come from two groups mixed together.', 'Heavy-tailed': 'Extreme values show up more often than you’d expect.' };
V.distribution = { name: 'Distribution',
  kernel: 'One measurement tells you little. Take many, and the measurements pile up into a shape. The shape shows which values are common, which are rare, and how much the values differ.',
  key: 'Each dot is one measurement. Dots farther to the right are larger values. A taller pile means more measurements landed in that spot. In your own pile, only the pink dots are real. The other dots are simulated, based on studies of how people judge time.',
  beats: [['Many small things affect a person’s height. Those small things mostly balance out, so most heights are near the middle.', 'Normal'], ['Some values can’t go below zero but can go very high, like the time you spend waiting in line. The shape stretches to one side.', 'Skewed'], ['Most days, stock prices barely change. Once in a while, prices jump or crash. Some dots in this picture are too far out to fit on the screen.', 'Heavy-tailed']],
  doors: [['What if you average the values?', 'clt'], ['What if you measure two things?', 'correlation'], ['What is a typical value?', 'center'], ['Which chart suits which data?', 'datatypes']],
  math: 'After your five tries, the extra tries are drawn from a bell curve around your average: we assume your tries would form a bell shape, as they do for most people. A density f gives the probability of a range: P(a < X < b) = ∫ f(x) dx from a to b. The normal has f(x) ∝ exp(−(x−μ)²/2σ²). The heavy-tailed example is Student’s t with 3 degrees of freedom: its variance exists, but its kurtosis is infinite, a common rough model for daily stock returns.',
  start() {
    let s = me ? 'Yours' : 'Normal';
    const g15 = arr(N, () => { for (;;) { const d = 1.5 - 1 / 3, c = 1 / Math.sqrt(9 * d), x = Z(), v = (1 + c * x) ** 3; if (v > 0 && Math.log(1 - U()) < (x * x) / 2 + d - d * v + d * Math.log(v)) return (d * v) / 1.5; } }); // chi-square with 3 degrees of freedom, divided by 3
    const S = { ...(me && { Yours: (i) => where(i < me.tries.length ? me.tries[i] : me.mean + me.sd * z[i], me) }), Normal: (i) => 0.5 + 0.13 * z[i], Skewed: (i) => 0.04 + 0.16 * Math.exp(0.6 * z[i]), 'Bimodal': (i) => (u[i] < 0.6 ? 0.32 : 0.72) + 0.07 * z[i], 'Heavy-tailed': (i) => 0.5 + (0.09 * z[i]) / Math.sqrt(g15[i]) };
    const b = Object.keys(S).map((k) => btn(k, () => { s = k; $('hint').textContent = SHAPES[k] || STEPS.distribution.steps.at(-1).hint; b.forEach((e) => e.setAttribute('aria-pressed', e.textContent === k)); cur.draw(); }, k === s));
    return () => { const v = arr(N, S[s]), own5 = s === 'Yours' ? me.tries.length : 0, h = stack(v, (i) => (i < own5 ? ROSE : own5 ? mix(CREAM, TEAL, Math.abs(v[i] - where(me.mean, me)) * (me.hi - me.lo) / (2.5 * me.sd)) : ramp(v[i]))); mine = own5; /* Each shape has its own curve: the exact density its dots are drawn from (for Yours, the assumed normal). */
      const f = { Yours: me && bell(where(me.mean, me), me.sd / (me.hi - me.lo)), Normal: bell(0.5, 0.13), Skewed: (x) => (x <= 0.04 ? 0 : bell(0, 0.6)(Math.log((x - 0.04) / 0.16)) / (x - 0.04)) /* a lognormal */, 'Bimodal': (x) => 0.6 * bell(0.32, 0.07)(x) + 0.4 * bell(0.72, 0.07)(x), 'Heavy-tailed': (x) => (0.36755 / 0.09) * (1 + ((x - 0.5) / 0.09) ** 2 / 3) ** -2 }[s];
      V.distribution.f = f; V.distribution.top = H - 26 - h(Math.max(...arr(161, (i) => f(i / 160)))); over = () => curve(f, h);
      const out = v.filter((x) => x < 0 || x > 1).length; say(out > 9 ? `${out} dots are too far out to show.` : ''); };
  } };

V.clt = { name: 'Central limit theorem',
  kernel: 'Pick thirty ratings at random and average them. That average is one dot. Repeat the process many times, and the dots form a bell curve. The bell curve appears for almost any starting shape, because a random group of ratings is usually a mix of high and low.',
  key: 'Each dot is the average rating of one group of people. Dots on the left are low averages, and dots on the right are high averages. A dot’s color shows the first rating in its group: teal for low, pink for high. The movies and their ratings are made up.',
  beats: [['With one rating per dot, there are two groups: people who hated the movie and people who loved it.', ['Loved or hated', 0]], ['With two ratings per dot, a third group appears in the middle. The middle dots are pairs where one person hated the movie and the other loved it.', ['Loved or hated', 1]], ['With thirty ratings per dot, almost every average includes both low and high ratings. The averages gather into one hill.', ['Loved or hated', 5]]],
  doors: [['How far off can an average be?', 'interval'], ['What if you add steps instead of averaging?', 'walk'], ['How much do single values differ?', 'sd']],
  math: 'For independent draws with mean μ and finite variance σ², √n(X̄ − μ) converges in distribution to Normal(0, σ²). The spread shrinks as σ/√n, so four times the data halves it. Finite variance matters: averages of Cauchy draws never settle.',
  start() {
    const B = 24, M = 30, L = [1, 2, 3, 5, 10, 30], d = arr(N * M, U), SETS = [['Loved or hated', arr(B, (i) => (i < 5 ? 1 : i > 18 ? 0.8 : 0.06))], ['Loved', arr(B, (i) => 0.02 + (i / (B - 1)) ** 4)], ['Varied', arr(B, () => 1)]]; let n = 1, set = 0, shape = SETS[0][1], cdf, pair = null, began = 0;
    const prep = () => { let s = 0; const t = shape.reduce((a, b) => a + b, 0); cdf = shape.map((v) => (s += v / t)); };
    const inv = (q) => { let i = 0; while (i < B - 1 && cdf[i] < q) i++; const lo = i ? cdf[i - 1] : 0; return (i + clamp((q - lo) / (cdf[i] - lo || 1))) / B; }; prep();
    /* Choosing a movie starts again at one rating per dot, so its ratings are seen before they are averaged. */
    const pickMovie = (k) => { set = k; shape = SETS[k][1]; prep(); b.forEach((e, i) => e.setAttribute('aria-pressed', i === k)); };
    const b = SETS.map(([t], k) => btn(t, () => { pickMovie(k); n = 1; r.quiet(0); mark(null); cur.draw(); }, k === 0));
    const r = slider((k) => `Ratings in each average: ${L[k]}`, 0, 5, 1, 0, (k) => { n = L[k]; cur.draw(); });
    /* Shows what one dot of the next picture is: two people's dots leave the pile and become one dot at their average. */
    V.clt.pair = (m) => { pickMovie(0); pair = m; began = performance.now(); };
    const text = note;
    const scale = () => { line([[px(0), H - 25], [px(1), H - 25]], '#f6eef3', 1, 0.35); text('0', px(0), H - 8, 0.7); text('100', px(1), H - 8, 0.7); if (set && n > 1) return; const G = { 1: [['hated it', 0.1], ['loved it', 0.9]], 2: [['both hated it', 0.1], ['one of each', 0.5], ['both loved it', 0.9]], 5: ['none', '1', '2', '3', '4', 'all 5'].map((t, i) => [t, 0.1 + 0.16 * i]) }[n]; if (G && !pair) for (const [t, x] of G) text(t, px(x), 18, 0.85); };
    const near = (t) => { let b = 0; for (let i = 1; i < N; i++) if (Math.abs(inv(d[i * M]) - t) < Math.abs(inv(d[b * M]) - t)) b = i; return b; };
    const PAIRS = { mixed: [[0.08, 0.92]], same: [[0.03, 0.17], [0.83, 0.97]] };
    const merge = () => {
      g.globalAlpha = 0.62; g.fillStyle = '#17101f'; g.fillRect(0, 0, W, H - 26); g.globalAlpha = 1;
      const t = still ? 9 : (performance.now() - began) / 1000, k = clamp((t - 1.1) / 1.3), e = k * k * (3 - 2 * k), r = dotSize() * 3, base = H - 26 - r;
      for (const q of PAIRS[pair]) {
        const at = q.map((v) => { const i = near(v); return { v: Math.round(inv(d[i * M]) * 100), x: TX[i], y: TY[i] }; }), avg = (at[0].v + at[1].v) / 2, X1 = px(avg / 100);
        const ball = (x, y, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); };
        for (const [i, a] of at.entries()) { const x = a.x + (X1 - a.x) * e, y = Math.min(base, a.y) * (1 - e) + base * e, side = pair === 'same' ? (i ? 9 : -9) * (1 - e) : 0; if (k < 1) text(String(a.v), x + side, y - r - 7, clamp(t * 3) * (1 - clamp((k - 0.6) / 0.3))); ball(x, y, k < 1 ? (a.v < 50 ? '#5cded6' : '#f8648f') : '#fff'); }
        if (k === 1) { const f = clamp((t - 2.4) * 3); text('average', X1, base - r - 25, f); text(String(avg), X1, base - r - 7, f); }
      }
      V.clt.merged = k === 1;
    };
    return () => {
      const first = arr(N, (i) => inv(d[i * M])), v = arr(N, (i) => { let s = 0; for (let k = 0; k < n; k++) s += inv(d[i * M + k]); return s / n; }), h = stack(v, (i) => ramp(first[i]));
      const p = shape.map((_, i) => cdf[i] - (i ? cdf[i - 1] : 0)), m = p.reduce((s, q, i) => s + (q * (i + 0.5)) / B, 0), sd = Math.sqrt(p.reduce((s, q, i) => s + q * ((i + 0.5) / B - m) ** 2, 0) + 1 / (12 * B * B));
      over = pair ? () => { scale(); merge(); } : n > 3 ? () => { scale(); if (n > 5 || !guiding) curve(bell(m, sd / Math.sqrt(n)), h); } : scale; if (!guiding) $('dot').textContent = n === 1 ? 'One dot is one person’s rating' : `One dot is the average of ${n} ratings`; const a = mean(v); V.clt.test = { sd: Math.sqrt(mean(v.map((x) => (x - a) ** 2))), want: sd / Math.sqrt(n) };
      say(n > 3 ? 'The white line is the bell curve that the theorem predicts.' : n === 1 ? 'Each dot is one person’s rating. Move the slider to average more ratings.' : `Each dot is an average of ${n} ratings. Averages already bunch nearer the middle.`);
    };
  } };

V.interval = { name: 'Confidence interval',
  kernel: 'You ask 40 viewers to rate a movie, and you average the 40 ratings. The average for all viewers is probably close to that number, but not exactly the same. A 95% confidence interval is a range around the average of the 40 ratings. If you asked many different groups of 40 viewers and made a range for each group, about 95 in 100 of those ranges would include the average for all viewers. You can’t know whether your own range does.',
  key: 'Each dot is one viewer’s rating, and each row is 40 viewers. The bar shows the confidence interval for that row. The vertical line is the average for all viewers. In the pink rows, the bar misses the line. The movie and its ratings are made up. The Old Faithful button uses real data instead: each row is 40 of the 272 recorded waits between eruptions of the geyser.',
  beats: [['Each row has 40 different viewers, so each row has a slightly different average.', 3], ['Make the bars narrow, and about half of the bars miss the average for all viewers.', 0], ['Make the bars wide, and nearly all of the bars include the average for all viewers. But a wide range tells you less.', 4]],
  doors: [['What should you believe after seeing the data?', 'bayes'], ['What if you estimate many things at once?', 'shrink'], ['Who should you ask?', 'sample']],
  math: 'Each bar here is x̄ ± t·s/√40, with t from Student’s t distribution with 39 degrees of freedom: 2.02 for 95%, a little more than the bell’s 1.96, because s is itself estimated. The confidence belongs to the procedure: P(interval covers μ) ≈ 0.95 over repeated samples. A probability statement about the one interval you have needs a prior, which is the Bayesian route. With Old Faithful, each row is 40 different waits drawn at random from the 272 real ones, and the line is the average of all 272, 70.9 minutes. The waits fall in two clumps, far from a bell, yet averages of 40 waits are close to bell-shaped (the central limit theorem), so the bars still work. Because the 40 come from only 272, without repeats, the bars run a little wide: in simulation, about 96 in 100 of the 95% bars cover.',
  start() {
    const R = 35, K = 40, Q = [[50, 0.681], [80, 1.304], [90, 1.685], [95, 2.023], [99, 2.708]]; let x, q = 2.023, pc = 95, view = null, real = false;
    /* Real data: Old Faithful's 272 waits, as minutes from their average, so the truth is 0 in both modes; the axis then runs from 40 to 100 minutes. */
    const FW = FAITHFUL.map((p) => p[1]), FM = mean(FW), S = (v) => (real ? (FM - 40 + v) / 60 : 0.62 + v * 0.14), pts = (v) => Math.round(real ? FM + v : S(v) * 100), val = (v) => (real ? FM + v : S(v) * 100);
    const draw40 = () => { const ix = arr(FW.length, (i) => i); for (let i = 0; i < K; i++) { const j = i + Math.floor(U() * (ix.length - i)); [ix[i], ix[j]] = [ix[j], ix[i]]; } return ix.slice(0, K).map((i) => FW[i] - FM); }, fresh = () => (real ? arr(R, draw40).flat() : arr(N, Z));
    const rows = () => arr(R, (j) => { const s = x.slice(j * K, j * K + K), m = mean(s), h = (q * Math.sqrt(s.reduce((a, v) => a + (v - m) ** 2, 0) / (K - 1))) / Math.sqrt(K); return { m, a: m - h, b: m + h, bad: Math.abs(m) > h }; });
    /* The guided steps need two groups with clearly different averages that both include the real one, and at least one bar that misses. */
    for (let t = 0; t < 3000; t++) { x = arr(N, Z); const r = rows(), miss = r.filter((o) => o.bad).length; if (!r[0].bad && !r[1].bad && r[0].m > 0.1 && r[1].m < -0.1 && miss > 0 && miss < 4) break; }
    slider((k) => `Confidence: ${Q[k][0]}%`, 0, 4, 1, 3, (k) => { q = Q[k][1]; pc = Q[k][0]; blind = false; cur.draw(); }); const nb = btn('Ask new viewers', () => { x = fresh(); blind = false; cur.draw(); });
    const made = x, fb = btn('Old Faithful (real)', (b) => { real = !real; b.setAttribute('aria-pressed', real); nb.textContent = real ? 'Time new eruptions' : 'Ask new viewers'; x = real ? fresh() : made; blind = false; cur.draw(); }, false);
    /* What is on screen: 'ask' (40 ratings), 'avg' (their average), 'bar' (the range), 'two' (another group), or everything. */
    V.interval.view = (v) => { view = v; };
    return () => {
      const iv = rows(), miss = iv.filter((o) => o.bad).length, few = shown / K < 3, at = (j) => (shown === K ? 0.5 : few ? 0.72 - 0.42 * j : (j + 0.5) / R);
      iv.forEach((o, j) => { for (let k = 0; k < K; k++) put(j * K + k, clamp(S(x[j * K + k])), at(j), o.bad && !blind && !few ? ROSE : mix(TEAL, VIOLET, 0.25)); });
      realDot(real, few ? STEPS.interval.steps[0].dot : STEPS.interval.dot, 'One dot is one wait between eruptions', 'Each row is 40 real waits between eruptions of the Old Faithful geyser in Yellowstone, picked at random from the 272 on record. Dots farther right are longer waits. The bar on each row is its confidence interval; the vertical line is the average of all 272 waits.');
      V.interval.test = { miss, R, real, avg: pts(iv[0].m), lo: pts(iv[0].a), hi: pts(iv[0].b), first: x.slice(0, K).map(val), pc };
      over = () => {
        line([[px(0), H - 25], [px(1), H - 25]], '#f6eef3', 1, 0.35); note(real ? '40 min' : '0', px(0), H - 8, 0.7); note(real ? '100 min' : '100', px(1), H - 8, 0.7);
        if (!few && !blind) { line([[px(S(0)), 26], [px(S(0)), H - 26]], '#f6eef3', 1.5, 0.75); note(real ? 'average of all 272 waits' : 'average for all viewers', px(S(0)), 18, 0.9); }
        if (view === 'ask') return;
        iv.slice(0, shown / K).forEach((o, j) => { const y = py(at(j)); if (few) { line([[px(S(o.m)), y - 16], [px(S(o.m)), y + 16]], '#fff', 2.5, 1); note(`average ${pts(o.m)}`, px(S(o.m)), y - 26); if (view === 'avg') return; line([[px(S(o.a)), y + 24], [px(S(o.b)), y + 24]], '#fff', 7, 1); note(`${pts(o.a)} to ${pts(o.b)}`, px(S(o.m)), y + 48); return; } line([[px(S(o.a)), y], [px(S(o.b)), y]], o.bad && !blind ? '#ff9db1' : '#f6eef3', 3, 0.95); });
      };
      say(blind ? '' : real ? `Old Faithful, real waits: ${R - miss} of ${R} bars include ${FM.toFixed(1)} minutes, the average of all 272. The waits come in two clumps, yet the bars still work.` : `${R - miss} of ${R} bars include the average for all viewers.`);
    };
  } };

V.shrink = { name: 'Shrinkage',
  kernel: 'Baseball players who have an amazing April usually cool off, and players who have a terrible April usually improve. Skill lasts, but luck doesn’t, and extreme results are usually part luck. So the best prediction for a player is somewhere between that player’s April average and the average for all players.',
  key: 'Each dot is one player. Dots farther to the right have higher predictions for the rest of the season. Dots farther up are players who really did hit better. On the line, the prediction was exactly right. Pink dots are players whose predictions were far off. The players are made up.',
  beats: [['Predict that every player will hit the same as in April. Many predictions miss by a lot.', 0], ['Move every prediction partway toward the average for all players. Some predictions get worse, but overall the predictions get better. The James–Stein method calculates how far to move the predictions.', 'Use the best amount'], ['Move every prediction all the way to the average, and every player gets the same prediction. You’ve ignored what April told you about each player.', 1]],
  doors: [['What if you start with a belief?', 'bayes'], ['Can this make a fairer map?', 'dmap'], ['How sure can you be about one average?', 'interval']],
  math: 'Stein’s paradox (1956): for three or more normal means, the raw observations are inadmissible under total squared error. For p > 3 with known σ², the James–Stein estimate θ̂ᵢ = x̄ + (1 − (p−3)σ²/Σ(xⱼ−x̄)²)(xᵢ − x̄) has lower expected total error whatever the true means are. Single estimates may get worse. Hierarchical models and ridge regression share the idea.',
  start() {
    let c = 0; const th = z.map((v) => v * 0.9), x = th.map((t, i) => t + z2[i]), m = mean(x), best = (N - 3) / x.reduce((a, v) => a + (v - m) ** 2, 0), E = (k) => mean(x.map((v, i) => (m + (1 - k) * (v - m) - th[i]) ** 2)), e0 = E(0);
    V.shrink.test = { best, e0, eb: E(best), mid: [E(best - 0.1), E(best + 0.1)] };
    const r = slider((k) => `Moved toward the average: ${Math.round(k * 100)}%`, 0, 1, 0.01, 0, (k) => { c = k; cur.draw(); }); btn('Use the best amount', () => { r.value = best; r.oninput(); });
    /* The guided steps: a pile of April averages, then how each player finished, then only the best April hitters. */
    let view = null; V.shrink.view = (v) => { view = v; }; const cut = [...x].sort((a, b) => b - a)[70], top = x.map((v) => v > cut), hit = (v) => '.' + Math.round(1000 * (0.26 + 0.037 * v)), of = (a) => hit(mean(a.filter((_, i) => top[i]))); Object.assign(V.shrink.test, { april: of(x), later: of(th) });
    return () => { const S = (v) => 0.5 + v / 8; if (view === 'april') { stack(x.map(S), () => CREAM); over = () => ends('low in April', 'high in April'); return; }
      x.forEach((v, i) => { const e = m + (1 - c) * (v - m); put(i, S(e), S(th[i]), view === 'top' && !top[i] ? [62, 50, 72] : ramp(Math.abs(e - th[i]) / 2.2)); }); over = () => { ends(...(c ? ['predicted low', 'predicted high'] : ['low in April', 'high in April']), 'high later', 'low later'); line([[px(0), py(0)], [px(1), py(1)]], '#f6eef3', 1, 0.7); note(view === 'top' ? 'best in April' : c ? 'exactly right' : 'same as April', px(1), 18, 0.85); }; const d = 1 - E(c) / e0; say(c ? `Overall, these predictions have ${Math.abs(d * 100).toFixed(0)}% ${d >= 0 ? 'less' : 'more'} error than predicting a repeat of April.` : 'These predictions repeat April, so there is no improvement yet.'); };
  } };

V.correlation = { name: 'Correlation',
  kernel: 'Taller people tend to weigh more, so height gives you a hint about weight. Correlation measures how strong that hint is. At 1 or −1, one thing tells you the other exactly. At 0, the best straight line is flat: there is no straight-line link, though a curved one can remain.',
  key: 'Each dot is one person with two measurements. Dots farther to the right have more of the first measurement, and dots farther up have more of the second. If you know a person’s first measurement, the line shows the best guess for the second. The people are made up. The Old Faithful button shows real data instead: 272 eruptions of the geyser in Yellowstone.',
  beats: [['Correlation of 0. Height tells you nothing about how much someone likes spicy food.', 0], ['Correlation of 0.5. Taller people tend to weigh more, but there are many exceptions.', 0.5], ['Correlation of 1. A height in inches tells you the height in centimeters exactly.', 1], ['A U shape. The correlation is near 0, yet the two are closely linked.', 'U-shaped']],
  doors: [['Could combining groups change the answer?', 'simpson'], ['What if there are many measurements?', 'pca'], ['Does one thing cause the other?', 'experiment'], ['What does a rough measurement do to it?', 'measure']],
  math: 'r = cov(X, Y)/(σₓσᵧ), always between −1 and 1. Correlation sees only the straight-line part of a relationship: points spread evenly around a circle have r = 0. In standard units the best line has slope r, which is why predictions fall back toward the average. The share of variance explained is r².',
  start() {
    let r = 0.7, bent = false, real = false; const sl = slider((k) => `Correlation: ${k.toFixed(2).replace('-', '−')}`, -1, 1, 0.01, r, (k) => { r = k; bent = real = false; ub.setAttribute('aria-pressed', false); fb.setAttribute('aria-pressed', false); cur.draw(); }); const S = (v) => 0.5 + v / 7;
    const ub = btn('U-shaped', (b) => { bent = true; real = false; b.setAttribute('aria-pressed', true); fb.setAttribute('aria-pressed', false); cur.draw(); }, false), uy = z.map((v) => (v * v - 1) / 2.2), ur = corr(z, uy);
    /* Real data: Old Faithful’s eruption lengths and waits, in standard units so they share the made-up people’s scale. */
    const fb = btn('Old Faithful (real)', (b) => { real = true; bent = false; b.setAttribute('aria-pressed', true); ub.setAttribute('aria-pressed', false); cur.draw(); }, false), std = (a) => { const m = mean(a), s = Math.sqrt(a.reduce((t, v) => t + (v - m) ** 2, 0) / a.length); return a.map((v) => (v - m) / s); }, fx = std(FAITHFUL.map((p) => p[0])), fy = std(FAITHFUL.map((p) => p[1])), fr = corr(fx, fy), FN = FAITHFUL.length;
    let view = null; V.correlation.view = (v) => { view = v; }; const L = { food: ['shorter', 'taller', 'loves spicy food', 'hates it'], weight: ['shorter', 'taller', 'heavier', 'lighter'], cm: ['shorter', 'taller', 'more centimeters', 'fewer'] };
    return () => { const y = bent ? uy : z.map((v, i) => r * v + Math.sqrt(1 - r * r) * z2[i]), rr = real ? fr : bent ? ur : r; V.correlation.test = { r: rr }; sl.show(real || bent ? `Correlation: ${minus(rr.toFixed(2))} (${real ? 'Old Faithful' : 'U shape'}; move to make your own)` : null); shown = real ? FN : N; realDot(real, STEPS.correlation.dot); if (real) for (let i = 0; i < N; i++) put(i, S(fx[i % FN]), S(fy[i % FN]), ramp(0.5 + fy[i % FN] / 5)); else z.forEach((v, i) => put(i, S(v), S(y[i]), ramp(0.5 + y[i] / 5))); over = () => { ends(...(real ? ['shorter eruption', 'longer eruption', 'longer wait', 'shorter wait'] : L[view] || ['less of one', 'more of one', 'more of the other', 'less of the other'])); if (view !== 'food') line([[px(S(-3)), py(S(-3 * rr))], [px(S(3)), py(S(3 * rr))]]); };
      say(real ? `Old Faithful, 272 real eruptions: correlation ${fr.toFixed(2)}. Longer eruptions go with longer waits until the next one, in two clumps that one number hides.` : bent ? `Correlation ${minus(rr.toFixed(2))}: the line is flat, yet the U shape links the two closely. Correlation sees only straight lines.` : `A straight line on one thing explains ${Math.round(r * r * 100)}% of the variance (the squared differences) in the other. That alone doesn’t show that one causes the other.`); };
  } };

V.simpson = { name: 'Simpson’s paradox',
  kernel: 'When you combine groups, the overall trend can point the opposite way from the trend inside each group. Here, the fastest typists are also the most skilled, so fast tests have fewer mistakes. But when any one person types faster, that person makes more mistakes.',
  key: 'Each dot is one typing test. Dots farther to the right are faster tests. Dots farther up are tests with more mistakes. Each color is one person. The tests are made up.',
  beats: [['Look at all the tests together. Faster tests have fewer mistakes.', 0], ['Color each person’s tests. The overall trend appears because better typists are both faster and more accurate.', 0.6], ['Look at one person at a time. When that person types faster, the number of mistakes goes up.', 1]],
  doors: [['How do you measure a trend?', 'correlation'], ['Can a map of averages mislead you?', 'ecol'], ['How sure can you be about one average?', 'interval']],
  math: 'The pooled slope is a weighted average of the slope within groups and the slope between group means. When group membership is tied to both measurements, the between part can overwhelm the within part. Which view answers your question depends on what causes what, and the data alone can’t tell you the causes.',
  start() {
    let c = 0; const col = [TEAL, CREAM, ROSE, VIOLET], G = (i) => i % 4, x = arr(N, (i) => 0.5 + 0.13 * (G(i) - 1.5) + 0.072 * z[i]), y = arr(N, (i) => 0.5 - 0.12 * (G(i) - 1.5) + 0.083 * z[i] + 0.068 * z2[i]);
    const fit = (f) => { const I = arr(N, (i) => i).filter(f), mx = mean(I.map((i) => x[i])), my = mean(I.map((i) => y[i])); return { mx, my, b: I.reduce((s, i) => s + (x[i] - mx) * (y[i] - my), 0) / I.reduce((s, i) => s + (x[i] - mx) ** 2, 0) }; };
    const all = fit(() => true), gs = arr(4, (k) => fit((i) => G(i) === k)); V.simpson.test = { all: all.b, g: gs.map((q) => q.b) };
    let view = null; V.simpson.view = (v) => { view = v; }; slider(() => 'Show each person', 0, 1, 0.01, 0, (k) => { c = k; cur.draw(); }); const L = (q, h) => [[px(q.mx - h), py(q.my - h * q.b)], [px(q.mx + h), py(q.my + h * q.b)]];
    return () => { x.forEach((v, i) => put(i, v, y[i], mix([214, 196, 214], col[G(i)], c))); over = () => { ends('slow', 'fast', 'many mistakes', 'few mistakes'); if (c > 0.5) { note('beginner', px(gs[0].mx), py(gs[0].my + 0.27)); note('expert', px(gs[3].mx), py(gs[3].my - 0.29)); } if (view === 'dots') return; if (view !== 'color') gs.forEach((q) => line(L(q, 0.12), '#f6eef3', 2.5, c)); if (view !== 'color') line(L(all, 0.36), '#f6eef3', 2.5, 0.9 * (1 - c)); }; say(c < 0.5 ? 'All tests together: faster means fewer mistakes.' : 'For each person: faster means more mistakes.'); };
  } };

V.pca = { name: 'Principal components',
  kernel: 'Tall people usually have long arms and long legs, so height, arm length, and leg length mostly say the same thing: how big someone is. Principal components finds the directions where people differ most. Keep only those directions, and you can describe people with fewer numbers.',
  key: 'Each dot is one person, placed by three measurements: height, arm length, and leg length. The line runs from small people to big people, which is the direction where people differ most. The people are made up.',
  beats: [['Three measurements form a cloud of dots. The cloud is longest from small people to big people.', 3], ['Flatten the thinnest direction. The picture barely changes.', 2], ['Keep only the longest direction. One number, overall size, still captures most of the differences between people.', 1]],
  doors: [['What about just two measurements?', 'correlation'], ['Could combining groups mislead you?', 'simpson'], ['How do you explore a complicated shape?', 'mcmc'], ['Do the dots fall into groups?', 'cluster'], ['What does a big table of random numbers look like?', 'rmt']],
  math: 'Principal components are the eigenvectors of the covariance matrix Σ, ordered by eigenvalue. The first k give the best rank-k approximation of the centered data in squared error (Eckart–Young). The share of variation kept is the sum of the first k eigenvalues over the sum of all of them. The method works the same way with ten thousand measurements as with three.',
  start() {
    let d = 3, a = 0.4; const lam = [1, 0.46, 0.17], p = arr(N, (i) => [z[i] * lam[0], z2[i] * lam[1], z3[i] * lam[2]]), v = lam.map((l) => l * l), tot = v[0] + v[1] + v[2], keep = () => [clamp(d - 1), clamp(d - 2)];
    slider((k) => `Directions kept: ${Number.isInteger(k) ? k : k.toFixed(1)}`, 1, 3, 0.01, 3, (k) => { d = k; cur.draw(); });
    let view = null; V.pca.view = (v) => { view = v; }; V.pca.kept = (k) => Math.round((v.slice(0, k).reduce((a, b) => a + b) / tot) * 100);
    const size3 = () => { const s = Math.min(W - 2 * pad, (H - 40) * 1.6) / 6, at = (x) => [W / 2 + x * Math.cos(a) * s * 1.1, H / 2 + x * Math.sin(a) * 0.34 * s * 1.1], A0 = at(-2.7), B0 = at(2.7); line([A0, B0], '#f6eef3', 2, 0.8); note('small', A0[0], A0[1] - 14); note('big', B0[0], B0[1] - 14); };
    const place = () => { const [k1, k2] = keep(), ca = Math.cos(a), sa = Math.sin(a), s = Math.min(W - 2 * pad, (H - 40) * 1.6) / 6; p.forEach(([x, y, w], i) => { y *= k1; w *= k2; const x1 = x * ca - w * sa, z1 = x * sa + w * ca; TX[i] = W / 2 + x1 * s * 1.1; TY[i] = H / 2 - (y * 0.94 - z1 * 0.34) * s * 1.1; TC.set(ramp(0.5 + x / 4.4), i * 3); }); };
    live = () => { if (!still) { a = 0.55 * Math.sin((live.t = (live.t || 0) + 0.006)); place(); } };
    return () => { place(); over = view === 'cloud' ? () => {} : size3; const [k1, k2] = keep(); say(`Differences kept: ${Math.round(((v[0] + v[1] * k1 * k1 + v[2] * k2 * k2) / tot) * 100)}%`); };
  } };

V.bayes = { name: 'Bayesian updating',
  kernel: 'At first, the coin could be any kind of coin. Each flip makes some kinds of coins more believable and other kinds less believable. After many flips, only a narrow range of coins is left. Changing what you believe as evidence comes in is called Bayesian updating.',
  key: 'Each dot is one kind of coin you could be holding. On the far left is a coin that always lands on tails. In the middle is a fair coin. On the far right is a coin that always lands on heads. A taller pile means the coins in that spot are more believable. The flips are simulated.',
  beats: [['Before any flips, every kind of coin is equally believable.', 'New coin'], ['One flip rules out one extreme. If the coin lands on heads, you can’t be holding a coin that always lands on tails.', 'Flip once'], ['With more flips, the dots gather around the coins that best fit the results.', 'Flip 20']],
  doors: [['What if the math is too hard to solve?', 'mcmc'], ['What if you have no starting belief?', 'mle'], ['How do you make better predictions?', 'shrink']],
  math: 'Posterior ∝ likelihood × prior. A flat prior is Beta(1, 1); after h heads and t tails the belief is exactly Beta(1 + h, 1 + t), and its spread shrinks roughly as 1/√n. With enough data, reasonable priors that start apart end up in nearly the same place.',
  start() {
    let h = 0, t = 0, p = 0.2 + 0.6 * U(); const flip = (k) => { for (let i = 0; i < k; i++) U() < p ? h++ : t++; cur.draw(); };
    btn('Flip once', () => flip(1)); btn('Flip 20', () => flip(20)); btn('New coin', () => { h = t = 0; p = 0.2 + 0.6 * U(); cur.draw(); });
    /* The guided steps ask for a total number of flips, so going back and forth never leaves the words and the count apart. */
    V.bayes.view = (v) => { if (v == null) return; const n = +v; if (h + t > n || n === 0) { h = t = 0; if (n === 0) p = 0.2 + 0.6 * U(); } while (h + t < n) U() < p ? h++ : t++; };
    return () => {
      const M = 2000, log = (x) => (h ? h * Math.log(x) : 0) + (t ? t * Math.log(1 - x) : 0), w = arr(M, (i) => log((i + 0.5) / M)), mx = Math.max(...w); let s = 0; const cd = w.map((v) => (s += Math.exp(v - mx))), tot = s;
      const qt = (q) => { let a = 0, b = M - 1; while (a < b) { const m = (a + b) >> 1; if (cd[m] < q * tot) a = m + 1; else b = m; } const lo = a ? cd[a - 1] : 0; return (a + (q * tot - lo) / (cd[a] - lo)) / M; };
      const v = u.map(qt), hh = stack(v, (i) => ramp(u[i])); over = () => { line([[px(0), H - 25], [px(1), H - 25]], '#f6eef3', 1, 0.35); note('always tails', px(0), 18, 0.85); note('fair', px(0.5), 18, 0.85); note('always heads', px(1), 18, 0.85); if (!guiding) curve((x) => (Math.exp(log(x) - mx) * M) / tot, hh); }; V.bayes.test = { h, t, mean: mean(v) }; const n = h + t;
      say(n ? `${h} ${h === 1 ? 'head' : 'heads'} in ${n} flip${n > 1 ? 's' : ''}. There’s a 90% chance this coin lands on heads between ${Math.round(qt(0.05) * 100)}% and ${Math.round(qt(0.95) * 100)}% of the time.` : 'No flips yet.');
    };
  } };

V.mcmc = { name: 'Markov chain Monte Carlo',
  kernel: 'Some shapes are too complicated to calculate directly. You can still explore a complicated shape the way these hikers do. Try a random step. If the step goes uphill, always take it. If it goes downhill, take it only some of the time. Over time, the most hikers are found where the hill is highest. In Bayesian statistics, the hill shows how believable each possible answer is: higher ground means more believable.',
  key: 'Each dot is one hiker, and all the hikers start in the same place. The rings show the hidden hill, the way rings show a hill on a hiking map. The center ring is the highest. The hill and the hikers are made up.',
  beats: [['Medium steps. The hikers slowly move along the hill.', [0.35, 'Start again']], ['Tiny steps. The hikers take nearly every step but barely move.', [0.03, 'Start again']], ['Huge steps. The hikers cross the hill quickly but reject most steps, because most huge steps lead too far downhill.', [2.5, 'Start again']]],
  doors: [['What is this method used for?', 'bayes'], ['What if there’s no hill to climb?', 'walk'], ['What shapes can measurements make?', 'distribution']],
  math: 'Metropolis (1953): propose x′ = x + ε and accept it with probability min(1, π(x′)/π(x)). Only a ratio of π is needed, so its unknown normalizing constant cancels. Detailed balance makes π the stationary distribution. For a random walk in many dimensions, accepting about 23% of moves is near optimal. With many unknowns, most samples lie in a shell around the peak, not at it: there is far more room there.',
  start() {
    let st = 0.35, k = 0, rate = 0, f = 0; const q = arr(N, () => [0, 0]), lp = ([x, y]) => (-x * x) / 2 - (y - 0.75 * (x * x - 1)) ** 2 / 0.32, SX = (x) => 0.5 + x / 6.8, SY = (y) => 0.17 + y / 8.6;
    const re = () => { k = rate = 0; q.forEach((p, i) => { p[0] = -2.3 + 0.05 * z[i]; p[1] = 0.75 * (2.3 ** 2 - 1) + 0.05 * z2[i]; }); }; re();
    slider((v) => `Step size: ${v < 0.12 ? 'tiny' : v < 0.7 ? 'medium' : v < 1.6 ? 'large' : 'huge'}`, 0.03, 2.5, 0.01, st, (v) => { st = v; rate = 0; }); btn('Start again', re);
    const step = () => { let a = 0; for (const p of q) { const n = [p[0] + st * Z(), p[1] + st * Z()]; if (Math.log(1 - U()) < lp(n) - lp(p)) { p[0] = n[0]; p[1] = n[1]; a++; } } rate = rate ? rate * 0.95 + (0.05 * a) / N : a / N; k++; };
    const show = () => q.forEach((p, i) => put(i, SX(p[0]), SY(p[1]), ramp(0.5 + p[0] / 4.4)));
    live = () => { if (!hold && ++f % 4 === 0) { step(); show(); if (f % 32 === 0) say(`${k} steps. ${Math.round(rate * 100)}% of steps taken, the rest rejected.`); } };
    V.mcmc.run = (n) => { for (let i = 0; i < n; i++) step(); return { mx: mean(q.map((p) => p[0])), vx: mean(q.map((p) => p[0] ** 2)), r: rate }; };
    return () => { show(); over = () => { if (!hold) for (const R of [0.6, 1.3, 2.1]) line(arr(121, (i) => { const a = (i * Math.PI) / 60, x = R * Math.cos(a); return [px(SX(x)), py(SY(0.4 * R * Math.sin(a) + 0.75 * (x * x - 1)))]; }), '#f6eef3', 1, 0.35); if (!hold) tag('highest', px(SX(0)), py(SY(-0.75)) + 6); }; };
  } };

// Random walk and mean reversion share a picture: 28 paths of 50 dots.
const paths = (pull) => function () {
  const R = 28, K = 50; const draw = () => arr(N, pull ? Z : () => (U() < 0.5 ? 1 : -1)); let e = draw(), k = pull ? 0.15 : 0, T = K - 1;
  if (pull) slider((v) => `Strength of the thermostat: ${Math.round(v * 100)}%`, 0, 0.6, 0.01, k, (v) => { k = v; cur.draw(); }); else slider((v) => `Coin flips: ${v}`, 1, K - 1, 1, T, (v) => { T = v; cur.draw(); });
  btn(pull ? 'Try new rooms' : 'Flip again', () => { e = draw(); cur.draw(); });
  return () => {
    const sc = pull ? 0.03 : 0.024, P = new Float32Array(N), sd = (i) => Math.sqrt(k ? (1 - (1 - k) ** (2 * i)) / (1 - (1 - k) ** 2) : i); let inside = 0;
    for (let j = 0; j < R; j++) { const a = j * K; for (let i = 1; i < K; i++) P[a + i] = P[a + i - 1] * (1 - k) + e[a + i]; const end = P[a + T], c = ramp(0.5 + end / (4 * sd(T))); inside += Math.abs(end) < 2 * sd(T); for (let i = 0; i < K; i++) { const s = Math.min(i, T); put(a + i, s / (K - 1), 0.5 + P[a + s] * sc, c); } }
    const env = (s) => arr(T + 1, (i) => [px(i / (K - 1)), py(0.5 + s * 2 * sc * sd(i))]);
    over = () => { note(pull ? '70°' : 'start', px(0), py(0.5) - 50, 0.9); note(pull ? 'hotter' : 'more heads', px(0), 18, 0.7); note(pull ? 'colder' : 'more tails', px(0), H - 32, 0.7); if (!pull) note(`${T} flip${T > 1 ? 's' : ''}`, px(T / (K - 1)), Math.max(18, py(0.5 + 2 * sc * sd(T)) - 14), 0.9); for (let j = 0; j < shown / K; j++) { const a = j * K; line(arr(K, (i) => [X[a + i], Y[a + i]]), `rgb(${C[a * 3] | 0},${C[a * 3 + 1] | 0},${C[a * 3 + 2] | 0})`, 1, 0.32); } if (shown === N) { line(env(1), '#f6eef3', 1.2, 0.7); line(env(-1), '#f6eef3', 1.2, 0.7); } };
    /* the steps are whole flips, so the exact share wobbles around 95% (100% at 1 to 3 flips): give it of walks that end inside, from the binomial */
    const exact = () => { let p = 0, c = 1; for (let h = 0; h <= T; h++) { if (Math.abs(2 * h - T) < 2 * Math.sqrt(T)) p += c; c = (c * (T - h)) / (h + 1); } return Math.round((100 * p) / 2 ** T); };
    say(`${inside} of ${R} ${pull ? 'rooms' : 'walks'} ended between the curves. ${!pull ? `With ${T} flip${T > 1 ? 's' : ''}, ${exact()}% do on average.` : 'On average, about 95% do.'}`);
  };
};
V.walk = { name: 'Random walk',
  kernel: 'Flip a coin and take a step up for heads or down for tails. You can’t say where one walk will end, but you can say how far most walks will get. That distance grows slowly, because heads and tails partly cancel.',
  key: 'Each line is one walk, read from left to right. Up means more heads, and down means more tails. From about 10 flips on, about 95% of walks end between the two curves; with fewer flips the steps are too coarse for that. The flips are simulated.',
  beats: [['After one flip, every walk is one step up or one step down.', 1], ['After 12 flips, heads and tails have partly canceled. Most walks are within 7 steps of the start.', 12], ['After 48 flips, most walks are within 14 steps of the start. Four times the flips leads to only twice the distance.', 48]],
  doors: [['What if something pulls the walks back?', 'ou'], ['Why do random steps add up to a bell curve?', 'clt'], ['What if the walks had a hill to climb?', 'mcmc']],
  math: 'After n independent steps with variance σ², the position has variance nσ², so the typical distance grows as √n. Shrink the steps while speeding them up, and the limit is Brownian motion (Donsker’s theorem), the foundation of stochastic calculus.',
  start: paths(false) };
V.ou = { name: 'Mean reversion',
  kernel: 'A room’s temperature changes a little at random all day. Without a thermostat, those changes add up, and the room can end up very hot or very cold. A thermostat keeps pulling the room back toward 70 degrees, so the temperature stays within a range. A pull back toward the average is called mean reversion, because “mean” is another word for “average.”',
  key: 'Each line is one room’s temperature, read from left to right. All the rooms start at 70 degrees. About 95% of rooms end between the two curves. The rooms are made up.',
  beats: [['No thermostat. The random changes add up, and the temperatures keep drifting apart.', 0], ['A weak thermostat. The farther a room gets from 70 degrees, the harder the thermostat pulls the temperature back.', 0.15], ['A strong thermostat. Every room stays close to 70 degrees.', 0.5]],
  doors: [['What if nothing pulls the temperatures back?', 'walk'], ['Do extreme results always move back?', 'shrink'], ['What shape do the temperatures make?', 'distribution']],
  math: 'This is a first-order autoregression, xₜ = φxₜ₋₁ + εₜ, with φ = 1 − pull. For |φ| < 1 it has a stationary distribution with variance σ²/(1 − φ²), and its memory fades as φᵏ. Its continuous form is the Ornstein–Uhlenbeck process, dX = −θX dt + σ dW.',
  start: paths(true) };
