// More concepts, in the same form as concepts.js, each written together with its guided steps.
// page(id, { name, kernel, key, beats, doors, math, dot, steps, start })
const page = (id, p) => { V[id] = p; STEPS[id] = { dot: p.dot, steps: p.steps }; };

// Helpers shared by these pages.
const RANK = (a) => { const r = new Float32Array(a.length); arr(a.length, (i) => i).sort((p, q) => a[p] - a[q]).forEach((i, k) => { r[i] = (k + 0.5) / a.length; }); return r; };
const EV = RANK(u), EV2 = RANK(z3); // evenly spread chances in mixed order, so a pile shows its true percentages
const PHI = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.39894228 * Math.exp((-x * x) / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
const QN = (p) => { let a = -8, b = 8; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (PHI(m) < p) a = m; else b = m; } return (a + b) / 2; };
const NZ = arr(N, (i) => QN(EV[i])), NZ2 = arr(N, (i) => QN(EV2[i]));
const binom = (n, p) => { const c = [1]; for (let k = 1; k <= n; k++) c.push((c[k - 1] * (n - k + 1)) / k); return c.map((v, k) => v * p ** k * (1 - p) ** (n - k)); };
const pickBy = (w) => { let s = 0; const c = w.map((v) => (s += v)); return (q) => { let i = 0; while (i < c.length - 1 && c[i] < q * s) i++; return i; }; };
const base = () => line([[px(0), H - 25], [px(1), H - 25]], '#f6eef3', 1, 0.35);
const upright = (x, t, y = 18, c = '#f6eef3') => { line([[px(x), y + 8], [px(x), H - 26]], c, 1.5, 0.85); note(t, px(x), y, 0.95, c); };
/* One button per name; the pressed one is what the picture shows. */
const choose = (names, first, f) => { const b = names.map((t) => btn(t, () => { b.forEach((e) => e.setAttribute('aria-pressed', e.textContent === t)); f(t); cur.draw(); }, t === first)); };
/* Puts the listed dots in a box of the map, in rows. */
const box = (ids, x0, y0, x1, y1, color) => { const w = (x1 - x0) * (W - 2 * pad), h = (y1 - y0) * (H - 52), c = Math.max(1, Math.round(Math.sqrt((ids.length * w) / h))), r = Math.ceil(ids.length / c); ids.forEach((i, k) => put(i, x0 + (((k % c) + 0.5) / c) * (x1 - x0), y0 + ((Math.floor(k / c) + 0.5) / r) * (y1 - y0), color(i))); };
const away = (i) => { TX[i] = X[i] < W / 2 ? -40 : W + 40; TY[i] = H * 0.6; TC.set(DARK, i * 3); };
/* A round group of dots around a point given in pixels. */
const disc = (ids, x, y, gap, color) => ids.forEach((i, k) => { const r = gap * Math.sqrt(k + 0.5), a = k * 2.39996; TX[i] = x + r * Math.cos(a); TY[i] = y + r * Math.sin(a); TC.set(color(i), i * 3); });
const slope = (x, y) => { const a = mean(x), b = mean(y); let s = 0, t = 0; x.forEach((v, i) => { s += (v - a) * (y[i] - b); t += (v - a) ** 2; }); return s / t; };
const spreadOf = (x) => { const a = mean(x); return Math.sqrt(mean(x.map((v) => (v - a) ** 2))); };
const corr = (x, y) => (slope(x, y) * spreadOf(x)) / spreadOf(y);
const minus = (t) => String(t).replace(/^-(?=0(?:\.0+)?$)/, '').replace('-', '−'), /* −0.00 reads as 0.00 */ many = (n) => n.toLocaleString('en-US');

page('lln', { name: 'Law of large numbers',
  kernel: 'Roll a die a few times, and the average of your rolls could be almost anything from 1 to 6. Keep rolling, and the average settles near 3.5. A streak of low rolls is not paid back with high rolls later. The streak simply matters less and less as more rolls are added.',
  key: 'Each line is one person’s running average, read from left to right. Up means a higher average. The straight line is 3.5, the average of the numbers 1 through 6. The rolls are simulated.',
  beats: [['After 10 rolls, some people have a high average and other people have a low average.', 0], ['After 100 rolls, every average is much closer to 3.5.', 1], ['After 1,000 rolls, all 28 averages are nearly the same.', 2]],
  doors: [['How far off is an average, usually?', 'se'], ['Is a raffle ticket worth the price?', 'ev'], ['How rare is a very lucky average?', 'ld']],
  math: 'For independent, identically distributed draws with finite mean μ, the sample mean converges to μ. The weak law gives P(|X̄ₙ − μ| > ε) → 0, and the strong law gives convergence with probability 1. When the variance σ² is finite too, the typical gap shrinks as σ/√n; with a finite mean but infinite variance the average still settles, only more slowly. The total can drift farther from nμ even while the average gets closer to μ. Without a finite mean, as with Cauchy draws, the average never settles.',
  dot: 'One line is one person’s running average', steps: [
    { say: 'One person rolls a die 10 times and keeps a running average.', do: 0, show: 50, next: 'Add 27 more people', hint: 'The line shows the average after each roll, from left to right.' },
    { say: 'After 10 rolls, the averages are far apart.', do: 0, next: 'Roll 90 more times', hint: 'Each line is one person. One high or low roll can still move an average a lot.' },
    { say: 'After 100 rolls, the averages are much closer to 3.5.', do: 1, next: 'Roll 900 more times', hint: 'The numbers 1 through 6 average 3.5.' },
    { say: 'The more you roll, the closer your average gets to 3.5. Early luck gets outnumbered, not paid back.', do: 2, hint: 'A low start doesn’t make high rolls more likely. Every new roll has the same chances as the first roll.' }],
  start() {
    const L = [10, 100, 1000], R = 28, K = 50; let a, T = 1000; const roll = () => { a = arr(R, () => { let s = 0; return arr(1000, (i) => (s += 1 + Math.floor(6 * U())) / (i + 1)); }); }; roll();
    slider((k) => `Rolls per person: ${many(L[k])}`, 0, 2, 1, 2, (k) => { T = L[k]; cur.draw(); }); btn('Roll again', () => { roll(); cur.draw(); });
    return () => {
      const at = (i) => Math.max(0, Math.ceil(((i + 1) / K) * T) - 1); for (let i = 0; i < N; i++) { const j = Math.floor(i / K); put(i, (i % K) / (K - 1), (a[j][at(i % K)] - 1) / 5, ramp(0.5 + ((a[j][T - 1] - 3.5) * Math.sqrt(T)) / 6)); }
      over = () => { for (let j = 0; j < shown / K; j++) line(arr(K, (i) => [X[j * K + i], Y[j * K + i]]), '#bdf0ea', 1, 0.3); line([[px(0), py(0.5)], [px(1), py(0.5)]], '#f6eef3', 1.5, 0.8); tag('3.5', px(1), py(0.5) - 14); note('average of 6', px(0), 18, 0.75); note('average of 1', px(0), H - 34, 0.75); base(); note('first roll', px(0), H - 8, 0.75); note(`${many(T)} rolls`, px(1), H - 8, 0.75); };
      const e = a.map((r) => r[T - 1]), lo = Math.min(...e), hi = Math.max(...e); V.lln.test = { T, lo, hi }; say(`After ${many(T)} rolls, the 28 averages are between ${lo.toFixed(2)} and ${hi.toFixed(2)}.`);
    };
  } });

page('cond', { name: 'Conditional probability',
  kernel: 'How likely is rain? That chance, called a probability, depends on what you already know. Out of all days, 25% have rain. Out of days with a cloudy morning, 60% have rain. When you know that the morning is cloudy, you can ignore every clear morning and count only the days that are left.',
  key: 'Each dot is one day. Pink days had rain, and teal days stayed dry. The days are made up.',
  beats: [['Count every day. Rain fell on 350 of 1,400 days, or 25%.', 'All days'], ['Count only the cloudy mornings. Rain fell on 252 of those 420 days, or 60%.', 'Cloudy mornings'], ['Switch the question. Out of the 350 rainy days, 252 began with clouds, or 72%. “How often does rain follow clouds?” and “How often did clouds come before rain?” have different answers.', 'Rainy days']],
  doors: [['How does a test result change the odds?', 'bayesthm'], ['What if tomorrow depends on today?', 'markov'], ['How do two measurements go together?', 'correlation']],
  math: 'P(A | B) = P(A and B)/P(B), defined when P(B) > 0. Here P(rain | clouds) = 252/420 = 0.60 and P(clouds | rain) = 252/350 = 0.72. The two are linked by Bayes’ theorem. Events are independent exactly when P(A | B) = P(A), so that knowing B changes nothing.',
  dot: 'One dot is one day', steps: [
    { say: 'Each dot is one day. Pink days had rain.', do: 'All days', next: 'Move the cloudy mornings to the left', hint: 'Out of all 1,400 days, 25% had rain.' },
    { say: 'Rain is much more common after a cloudy morning.', do: 'Sorted by morning', next: 'Look only at cloudy mornings', hint: 'The left group had cloudy mornings, and the right group had clear mornings.' },
    { say: 'Now ignore every clear morning. Rain fell on 60% of these days.', do: 'Cloudy mornings', next: 'Look only at rainy days', hint: 'Knowing that the morning was cloudy raised the chance of rain from 25% to 60%.' },
    { say: 'Knowing something means counting only the cases that fit. A different group can give a different answer.', do: 'Rainy days', hint: 'Only the rainy days are left, and 72% of the rainy days began with clouds. Tap each button to see which days are counted.' }],
  start() {
    let k = 'All days'; choose(['All days', 'Sorted by morning', 'Cloudy mornings', 'Rainy days'], k, (t) => { k = t; });
    const I = arr(N, (i) => i), cr = I.slice(0, 252), cd = I.slice(252, 420), nr = I.slice(420, 518), nd = I.slice(518), c = (i) => (i < 252 || (i >= 420 && i < 518) ? ROSE : TEAL), mixed = [...I].sort((a, b) => u[a] - u[b]);
    return () => { zoomT = 1.25; let t = [];
      if (k === 'All days') { box(mixed, 0, 0, 1, 1, c); say('Rain fell on 350 of 1,400 days: 25%.'); }
      else if (k === 'Sorted by morning') { box(cr, 0, 0, 0.29, 0.6, c); box(cd, 0, 0.6, 0.29, 1, c); box(nr, 0.33, 0, 1, 0.1, c); box(nd, 0.33, 0.1, 1, 1, c); t = [['cloudy', 0.15, 0.93], ['rain: 60%', 0.15, 0.3], ['clear', 0.66, 0.93], ['rain: 10%', 0.66, 0.09]]; say('Rain after a cloudy morning: 60%. Rain after a clear morning: 10%.'); }
      else if (k === 'Cloudy mornings') { [...nr, ...nd].forEach(away); box(cr, 0, 0, 1, 0.6, c); box(cd, 0, 0.6, 1, 1, c); t = [['rain: 60%', 0.5, 0.3], ['dry: 40%', 0.5, 0.8]]; say('Out of 420 cloudy mornings, 252 had rain: 60%.'); }
      else { [...cd, ...nd].forEach(away); box(cr, 0, 0, 0.71, 1, c); box(nr, 0.74, 0, 1, 1, c); t = [['cloudy: 72%', 0.35, 0.5], ['clear: 28%', 0.87, 0.5]]; say('Out of 350 rainy days, 252 had cloudy mornings: 72%.'); }
      over = () => t.forEach(([s, x, y]) => tag(s, px(x), py(y))); };
  } });

page('poisson', { name: 'Poisson process',
  kernel: 'Suppose customers walk into a café at random, and nobody plans an arrival around anybody else. You might expect evenly spaced customers. Instead, random arrivals come in bunches with long gaps between them, and some days are much busier than others. A Poisson process describes arrivals like these, and shows how much the counts should vary.',
  key: 'Each dot is one customer. Each row is one day, from opening on the left to closing on the right. Pink rows are busy days, and teal rows are quiet days. The café is made up.',
  beats: [['Random arrivals. An average day has 40 customers, but few days have exactly 40.', 'Random'], ['Customers on a schedule. Every gap is the same, and so is every day.', 'On a schedule'], ['Every moment of the day is equally likely for every customer, so the bunches come from chance alone.', 'Random']],
  doors: [['Do random places bunch up too?', 'points'], ['How long until something fails?', 'survival'], ['What if you count successes out of 10 tries?', 'binom'], ['How do counts depend on something else?', 'poisreg']],
  math: 'In a Poisson process with rate λ, the count in a stretch of length t is Poisson with P(N = k) = e^(−λt)(λt)ᵏ/k!, counts in separate stretches are independent, and gaps between arrivals are exponential with mean 1/λ. The variance of the count equals its mean, so counts around 40 typically vary by about √40 ≈ 6. The picture spreads exactly 1,400 customers over 35 days, so its daily counts are multinomial rather than Poisson; with 35 days that makes the spread about 1.5% too small.',
  dot: 'One dot is one customer', steps: [
    { say: 'Customers walk into a café at random moments all day.', do: 'Random', view: 'one', show: 40, next: 'Show 35 days', hint: 'This row is one day, from opening on the left to closing on the right.' },
    { say: 'Each row is one day. Random days aren’t equally busy.', do: 'Random', next: 'Put customers on a schedule', hint: 'An average day has 40 customers. Pink rows had more, and teal rows had fewer.' },
    { say: 'With a schedule, every gap is equal, and every day matches.', do: 'On a schedule', next: 'Go back to random arrivals', hint: 'Real cafés don’t look like this picture.' },
    { say: 'Random arrivals come in bunches and leave gaps. A busy day may need no explanation at all.', do: 'Random', hint: 'A Poisson process describes arrivals like these. Tap “New customers” to see how much the busiest day changes.' }],
  start() {
    let k = 'Random', view = null, d, t; const fresh = () => { d = arr(N, () => Math.floor(35 * U())); t = arr(N, U); }; fresh(); V.poisson.view = (v) => { view = v; };
    choose(['Random', 'On a schedule'], k, (s) => { k = s; }); btn('New customers', () => { fresh(); cur.draw(); });
    return () => { const n = new Array(35).fill(0); d.forEach((v) => n[v]++);
      if (view === 'one') { for (let i = 0; i < N; i++) put(i, t[i % 40], 0.5, TEAL); zoomT = 2.2; }
      else { zoomT = 1.35; for (let i = 0; i < N; i++) { const r = k === 'Random' ? d[i] : i % 35; put(i, k === 'Random' ? t[i] : (Math.floor(i / 35) + 0.5) / 40, (r + 0.5) / 35, k === 'Random' ? ramp(0.5 + (n[r] - 40) / 28) : CREAM); } }
      over = () => ends('opening', 'closing'); V.poisson.test = { hi: Math.max(...n), lo: Math.min(...n) };
      say(k === 'Random' ? `Busiest day: ${Math.max(...n)} customers. Quietest day: ${Math.min(...n)} customers.` : 'Every day: 40 customers.'); };
  } });

page('heavy', { name: 'Heavy tails',
  kernel: 'No person is a hundred times taller than average, but plenty of people are a hundred times richer than average. Heights stay close together. Wealth has a heavy tail, which means that extreme values are rare but enormous. With a heavy tail, a few cases can hold most of the total, and the average tells you little about a typical person.',
  key: 'All 1,400 dots together are the total: all the height, all the income, or all the wealth. Each column is an equal-sized group of people, 4% of everyone, with the top group on the left. A taller column means the group has a bigger share. The numbers are made up, using shapes that economists often use for income and wealth.',
  beats: [['Height. Every group has about the same share, even the tallest group.', 'Height'], ['Income. The top group has several times its equal share.', 'Income'], ['Wealth. The top 20% of people have about 80% of the total.', 'Wealth']],
  doors: [['How big will the next record be?', 'evt'], ['When does an average mislead you?', 'center'], ['When does an average settle down?', 'lln'], ['How do extremes move together?', 'copula']],
  math: 'A tail is heavy when it falls off more slowly than any exponential. The standard example is the Pareto distribution, P(X > x) = (x₀/x)^α. The top fraction p holds a share p^(1 − 1/α) of the total. With α ≈ 1.16, the top 20% hold 80%. When α ≤ 2, the variance is infinite, and when α ≤ 1, so is the mean.',
  dot: 'One dot is an equal piece of the total', steps: [
    { say: 'Add up everyone’s height, then split the total into 1,400 dots.', do: 'Height', next: 'Do the same with income', hint: 'Each column is 4% of the people, with the tallest people on the left. Every column has nearly the same share.' },
    { say: 'With income, the top group on the left has a bigger share.', do: 'Income', next: 'Do the same with wealth', hint: 'Every column still has the same number of people. Only the money is uneven.' },
    { say: 'With wealth, the top group has more than half of the total.', do: 'Wealth', next: 'See what the shape is called', hint: 'Most of the columns on the right have almost nothing.' },
    { say: 'With heavy tails, a few huge values can be most of the total. An average may fit almost nobody.', do: 'Wealth', hint: 'Compare the three totals. Earthquake damage, book sales, and city sizes look more like wealth than height.' }],
  start() {
    let k = 'Wealth'; choose(['Height', 'Income', 'Wealth'], k, (t) => { k = t; }); const G = 25, share = { Height: arr(G, (i) => { let s = 0; for (let j = 0; j < 40; j++) s += 67 + 4 * QN(1 - (i + (j + 0.5) / 40) / G); return s; }) };
    for (const [n, a] of [['Income', 2.2], ['Wealth', 1.161]]) share[n] = arr(G, (i) => ((i + 1) / G) ** (1 - 1 / a) - (i / G) ** (1 - 1 / a));
    return () => { const s = share[k], t = s.reduce((a, b) => a + b), want = s.map((v) => (v / t) * N), n = want.map(Math.floor); [...arr(G, (i) => i)].sort((a, b) => (want[b] % 1) - (want[a] % 1)).slice(0, N - n.reduce((a, b) => a + b)).forEach((i) => n[i]++);
      const ac = 4, step = Math.min(5.5, (H - 70) / Math.ceil(Math.max(...n) / ac)); let i = 0; n.forEach((m, c) => { for (let j = 0; j < m; j++, i++) { TX[i] = px((c + 0.5 + ((j % ac) - 1.5) * 0.2) / G); TY[i] = H - 29 - Math.floor(j / ac) * step; TC.set(ramp(1 - c / 10), i * 3); } });
      const top = Math.round((100 * want[0]) / N), fifth = Math.round((100 * want.slice(0, 5).reduce((a, b) => a + b)) / N); V.heavy.test = { k, top, fifth }; over = () => { ends(k === 'Height' ? 'tallest' : 'richest', k === 'Height' ? 'shortest' : 'poorest'); note(`top 4% of people: ${top}% of the total`, px(0), 18); }; say(`The top 20% of people have ${fifth}% of the total.`); };
  } });

page('evt', { name: 'Extreme value theory',
  kernel: 'Most rainy days bring a little rain. But a city builds its drains for the worst day, not the average day. So take the wettest day out of each year, and pile up only those days. The wettest days make a shape of their own, and that shape helps you estimate storms worse than any you’ve seen.',
  key: 'Each dot is the wettest day out of a group of rainy days. Dots farther to the right had more rain. The rainfall is made up.',
  beats: [['One rainy day per dot. Most days have less than 25 mm.', 0], ['The wettest of 10 rainy days. The pile moves to the right.', 1], ['The wettest of 100 rainy days. The pile keeps nearly the same shape and moves farther to the right.', 2]],
  doors: [['Why are some extremes so huge?', 'heavy'], ['What shape do averages make?', 'clt'], ['How fast do rare events get rarer?', 'ld']],
  math: 'If maxima of n independent draws can be rescaled to settle down at all, their limit is a generalized extreme value distribution, exp(−(1 + ξx)^(−1/ξ)) (Fisher–Tippett–Gnedenko). Exponential-type tails like these give the Gumbel case, ξ = 0, with F(x) = exp(−e^(−x)). A “100-year” storm has a 1% chance each year, so, if that chance stays the same every year and years are independent, it has about a 63% chance (1 − 0.99¹⁰⁰) of happening at least once in a century. A changing climate breaks the first assumption. Estimates beyond the years observed are very uncertain, and real rainfall often has a heavier tail (ξ > 0) than the Gumbel case, which makes the rarest storms worse than this picture suggests.',
  dot: 'One dot is the wettest day of a group', steps: [
    { say: 'Each dot is one rainy day. Heavier rain is farther right.', dot: 'One dot is one rainy day', do: 0, next: 'Keep the wettest of every 10 days', hint: 'Most rainy days bring less than 25 mm of rain, about an inch.' },
    { say: 'Now each dot is the wettest of 10 rainy days.', do: 1, next: 'Keep the wettest of every 100 days', hint: 'Days with little rain are almost gone, and the pile moved to the right.' },
    { say: 'Now each dot is the wettest of 100 rainy days.', do: 2, next: 'Trace the shape', hint: 'The pile moved right again, but the shape barely changed.' },
    { say: 'The biggest values have their own shape. The shape helps you plan for storms nobody has seen.', do: 2, hint: 'The long side on the right matters most to people who build drains, dams, and bridges.' }],
  start() {
    const L = [1, 10, 100, 1000]; let n = 100; slider((k) => (k ? `Each dot is the wettest of ${many(L[k])} rainy days` : 'Each dot is one rainy day'), 0, 3, 1, 2, (k) => { n = L[k]; cur.draw(); }); const M = 0.45, S = (v) => 0.02 + v / 6.4;
    return () => { const v = arr(N, (i) => -M * Math.log(1 - EV[i] ** (1 / n))), h = stack(v.map(S), (i) => ramp(v[i] / 4.5)), f = (x) => { const t = Math.max(0, (x - 0.02) * 6.4) / M; return x < 0.02 ? 0 : (6.4 / M) * n * Math.exp(-t) * (1 - Math.exp(-t)) ** (n - 1); };
      over = () => { base(); edges(h); for (const i of [0, 50, 100, 150]) note(i ? `${i} mm` : '0', px(S(i / 25.4)), H - 8, 0.75); if (!guiding) curve(f, h); }; const s = [...v].sort((a, b) => a - b); V.evt.test = { n, mid: s[700], inch: v.filter((x) => x < 1).length / N }; say(`Half of the dots are above ${Math.round(s[700] * 25.4)} mm. The largest dot is ${Math.round(s[N - 1] * 25.4)} mm.`); }; // the rain is drawn in inches and told in mm, as in the walkthrough
  } });

page('copula', { name: 'Copulas',
  kernel: 'Two stocks can be linked in different ways. In one kind of link, the two stocks lean the same way a little all the time. In another kind, the stocks crash together, even though each stock has good days and bad days of its own. A copula describes only the link between two things, separate from how each thing behaves by itself.',
  key: 'Each dot is one day for two stocks. Dots farther to the right are better days for stock A, and dots farther up are better days for stock B. The box in the corner holds the days when both stocks had one of their worst days. The stocks are made up.',
  beats: [['No link. A bad day for one stock tells you nothing about the other stock.', 'No link'], ['An even link. The stocks lean the same way on good days and bad days.', 'Even link'], ['A crash link. The overall link is about as strong, but the worst days happen together more often.', 'Crash link']],
  doors: [['How do you measure a link with one number?', 'correlation'], ['How do huge losses happen?', 'heavy'], ['What if a third thing causes both?', 'dag']],
  math: 'Sklar’s theorem (1959): any joint distribution can be written as H(x, y) = C(F(x), G(y)), where the copula C has uniform margins. The even link here is a Gaussian copula, which has no tail dependence for ρ < 1. The crash link is a Clayton copula with θ = 2, whose lower tail dependence is 2^(−1/θ) ≈ 0.71. Both have a rank correlation of about 0.68.',
  dot: 'One dot is one day', steps: [
    { say: 'Two stocks with no link. One tells you nothing about the other.', do: 'No link', next: 'Link the two stocks evenly', hint: 'Each dot is one day. Farther right is a better day for stock A, and farther up is a better day for stock B.' },
    { say: 'Now the stocks lean the same way, on good and bad days.', do: 'Even link', next: 'Link the crashes instead', hint: 'The pink dots in the corner are days when both stocks had one of their worst days.' },
    { say: 'The overall link is about as strong, but more crashes come together.', do: 'Crash link', next: 'See what changed', hint: 'Each stock by itself still has the same good days and bad days as before.' },
    { say: 'A copula describes how two things move together, apart from how each one behaves alone.', do: 'Crash link', hint: 'Count the pink dots in the corner for each kind of link.' }],
  start() {
    let k = 'Crash link'; choose(['No link', 'Even link', 'Crash link'], k, (t) => { k = t; }); const w = Array.from(EV2), th = 2;
    return () => { const r = 0.7, a = k === 'Even link' ? NZ : Array.from(EV), b = k === 'No link' ? w : k === 'Even link' ? NZ.map((v, i) => r * v + Math.sqrt(1 - r * r) * NZ2[i]) : a.map((p, i) => ((w[i] ** (-th / (1 + th)) - 1) * p ** -th + 1) ** (-1 / th)), A0 = RANK(a), B0 = RANK(b), bad = arr(N, (i) => A0[i] < 0.05 && B0[i] < 0.05);
      for (let i = 0; i < N; i++) put(i, A0[i], B0[i], bad[i] ? ROSE : mix(TEAL, CREAM, B0[i] * 0.8)); const n = bad.filter(Boolean).length; V.copula.test = { k, n, r: corr(Array.from(A0), Array.from(B0)) };
      over = () => { ends('worse for A', 'better for A', 'better for B'); line([[px(0), py(0.05)], [px(0.05), py(0.05)], [px(0.05), py(0)]], '#ff9db1', 1.5, 1); tag('both crash', px(0.05) + 52, py(0.03)); }; say(`Days when both stocks had one of their worst days: ${n}.`); };
  } });

page('ld', { name: 'Large deviations',
  kernel: 'Getting at least 70% heads is not unusual in 10 flips. In 100 flips, almost nobody does. Every time you add 10 more flips, the chance drops by more than half, so the chance gets close to zero very quickly. Large deviations is the study of how fast rare averages become nearly impossible.',
  key: 'Each dot is one person who flipped a fair coin. Dots farther to the right had a larger share of heads. Pink people got at least 70% heads. The flips are simulated.',
  beats: [['With 10 flips, about 17 in 100 people get at least 70% heads.', 0], ['With 20 flips, about 6 in 100 people get at least 70% heads.', 1], ['With 40 flips, fewer than 1 in 100 people get at least 70% heads.', 2]],
  doors: [['Why do averages settle down?', 'lln'], ['What if extremes aren’t rare?', 'heavy'], ['When is a result too lucky to believe?', 'pvalue']],
  math: 'Cramér’s theorem: P(X̄ₙ ≥ a) ≤ e^(−n·I(a)) for every n (the Chernoff bound), and (1/n) log P(X̄ₙ ≥ a) → −I(a), where the rate function I is the Legendre transform of the log moment generating function. The exponential gives the rate, not the chance itself: at 100 flips the bound is about 27 in 100,000, while the exact chance is 3.9, because a slowly shrinking factor, roughly 1/√n, is left out. For a fair coin, I(a) = ln 2 + a ln a + (1 − a) ln(1 − a), so I(0.7) ≈ 0.082. The chance falls exponentially in n. Sanov’s theorem extends the idea from averages to whole distributions.',
  dot: 'One dot is one person’s share of heads', steps: [
    { say: 'Everyone flips 10 coins. Pink people got at least 70% heads.', do: 0, next: 'Flip 20 times instead', hint: 'About 17 in 100 people did, so 70% heads in 10 flips isn’t very surprising.' },
    { say: 'With 20 flips, only about 6 in 100 people reach 70% heads.', do: 1, next: 'Flip 40 times instead', hint: 'Staying that lucky for 20 flips is harder than staying that lucky for 10.' },
    { say: 'With 40 flips, fewer than 1 in 100 people reach 70% heads.', do: 2, next: 'Flip 100 times instead', hint: 'The pile keeps getting narrower around half heads.' },
    { say: 'The more you flip, the harder it is to stay far from half. The chance drops very quickly.', do: 3, hint: 'With 100 flips, only about 4 in 100,000 people would reach 70% heads. Move the slider to compare.' }],
  start() {
    const L = [10, 20, 40, 100]; let n = 100; slider((k) => `Flips per person: ${L[k]}`, 0, 3, 1, 3, (k) => { n = L[k]; cur.draw(); });
    return () => { const w = binom(n, 0.5), f = pickBy(w), v = arr(N, (i) => f(EV[i]) / n), p = w.reduce((s, q, i) => s + (i / n >= 0.7 - 1e-9 ? q : 0), 0); stack(v.map((x, i) => 0.02 + 0.96 * (x + (0.6 * (EV2[i] - 0.5)) / n)), (i) => (v[i] >= 0.7 - 1e-9 ? ROSE : TEAL)); V.ld.test = { n, p };
      over = () => { base(); note('no heads', px(0), H - 8, 0.75); note('half', px(0.5), H - 8, 0.75); note('all heads', px(1), H - 8, 0.75); upright(0.02 + 0.96 * (0.7 - 0.5 / n), '70% heads'); }; const q = p * 100; say(`Chance of at least 70% heads: ${q > 1 ? `${q.toFixed(0)} in 100` : q > 0.1 ? `${(q * 10).toFixed(0)} in 1,000` : `${(p * 1e5).toFixed(0)} in 100,000`}.`); };
  } });
