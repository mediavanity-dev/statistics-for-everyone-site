// Spatial statistics: where things happen. Same form as concepts.js; the guided steps for these pages are at the bottom.
// The picture is a map seen from above, so left, right, up and down are simply places.
/* All 1,400 dots as a grid of places that fits the screen: [columns, rows]. */
const lattice = () => { const w = W - 2 * pad, h = H - 52; return [20, 25, 28, 35, 40, 50, 56, 70].map((c) => [c, N / c]).sort((a, b) => Math.abs(Math.log((a[0] / a[1]) * (h / w))) - Math.abs(Math.log((b[0] / b[1]) * (h / w))))[0]; };
const cell = (i, [c, r]) => [((i % c) + 0.5) / c, (Math.floor(i / c) + 0.5) / r];
/* Makes the dots nearly fill their grid squares. */
const fill = ([c, r], k = 0.4) => { zoomT = (k * Math.min((W - 2 * pad) / c, (H - 52) / r)) / dotSize(); };
const tall = () => (H - 52) / (W - 2 * pad); // height of the map when its width is 1
/* A label with a dark backing, for reading on top of dots. */
const tag = (t, x, y) => { g.font = '600 15px Figtree, system-ui, sans-serif'; const w = g.measureText(t).width + 18; g.globalAlpha = 0.86; g.fillStyle = '#17101f'; g.beginPath(); g.roundRect(clamp(x - w / 2, 2, W - w - 2), y - 19, w, 27, 13); g.fill(); g.globalAlpha = 1; note(t, clamp(x, w / 2 + 2, W - w / 2 - 2), y); };
const spread = (n, a, tries, r = U) => { const p = []; while (p.length < n) { let best, far = -1; for (let t = 0; t < tries; t++) { const q = [r(), r()], d = Math.min(9, ...p.map((o) => (o[0] - q[0]) ** 2 + ((o[1] - q[1]) * a) ** 2)); if (d > far) { far = d; best = q; } } p.push(best); } return p; };

/* The inverse of a square matrix (Gauss–Jordan with pivoting). */
const invert = (M) => { const m = M.length, Q = M.map((r, i) => [...r, ...arr(m, (j) => (i === j ? 1 : 0))]); for (let i = 0; i < m; i++) { let p = i; for (let j = i + 1; j < m; j++) if (Math.abs(Q[j][i]) > Math.abs(Q[p][i])) p = j; [Q[i], Q[p]] = [Q[p], Q[i]]; const d = Q[i][i]; for (let j = 0; j < 2 * m; j++) Q[i][j] /= d; for (let o = 0; o < m; o++) if (o !== i && Q[o][i]) { const f = Q[o][i]; for (let j = i; j < 2 * m; j++) Q[o][j] -= f * Q[i][j]; } } return Q.map((r) => r.slice(m)); };

V.points = { name: 'Point patterns',
  kernel: 'Scatter trees at random, and some trees will land close together while other places stay empty. Those clumps come from chance alone. To find out whether a clump means something, compare the pattern with a random one. If trees are closer together than chance would put them, either the trees attract each other or some places suit them better, as the Cox process page shows. If trees are farther apart than chance would put them, something is keeping them apart.',
  key: 'Each dot is one tree, seen from above. The land covers a million square feet, as much as a square 1,000 feet on each side, whatever the shape of your screen. Each short line joins a tree to its nearest neighbor. The trees are made up.',
  beats: [['Evenly spaced trees keep their distance. In nature, trees that compete for light and water can end up spaced this way.', 'Evenly spaced'], ['Random trees make clumps and gaps by chance. Many people see these clumps and think something caused them.', 'Random'], ['Clustered trees are much closer together than chance would put them. Seeds that fall near the parent tree make clusters.', 'Clustered']],
  doors: [['Where are the busiest places?', 'density'], ['Are neighbors alike?', 'moran'], ['Is one cluster an outbreak?', 'scan']],
  math: 'The random pattern is complete spatial randomness, a Poisson process with constant intensity λ. Its expected nearest-neighbor distance is 1/(2√λ). The Clark–Evans ratio divides the observed mean distance by this value: below 1 means clustered, above 1 means evenly spaced. The comparison here includes Donnelly’s correction for trees near the edge. Ripley’s K extends the idea to every distance.',
  start() {
    const M = 350, a = tall(), FEET = 1000 / Math.sqrt(a); let kind = 'Random', p;
    const make = { 'Evenly spaced': () => spread(M, a, 14), Random: () => arr(M, () => [U(), U()]), Clustered: () => { const home = spread(22, a, 4); return arr(M, (i) => { for (;;) { const h = home[i % 22], q = [h[0] + 0.028 * Z(), h[1] + (0.028 * Z()) / a]; if (q[0] > 0 && q[0] < 1 && q[1] > 0 && q[1] < 1) return q; } }); } };
    const set = (k) => { kind = k; p = make[k](); b.forEach((e) => e.setAttribute('aria-pressed', e.textContent === k)); if (cur === V.points) cur.draw(); };
    const b = Object.keys(make).map((k) => btn(k, () => set(k), false)); btn('Scatter again', () => set(kind)); set('Random');
    return () => {
      zoomT = 1.6; const near = p.map((q, i) => { let d = 9, k = 0; p.forEach((o, j) => { if (j !== i) { const e = (o[0] - q[0]) ** 2 + ((o[1] - q[1]) * a) ** 2; if (e < d) { d = e; k = j; } } }); return [k, Math.sqrt(d) * FEET]; });
      const seen = mean(near.map((o) => o[1])), chance = FEET * (0.5 * Math.sqrt(a / M) + ((0.0514 + 0.0412 / Math.sqrt(M)) * 2 * (1 + a)) / M);
      for (let i = 0; i < N; i++) { const q = p[i % M]; put(i, q[0], q[1], mix(ROSE, TEAL, clamp((near[i % M][1] / chance) * 0.75 - 0.15))); }
      over = () => { if (!guiding) for (let i = 0; i < M; i++) { const k = near[i][0]; line([[X[i], Y[i]], [X[k], Y[k]]], '#f6eef3', 1, 0.4 * A[i]); } };
      V.points.test = { kind, seen, chance }; say(`Average distance to the nearest tree: ${Math.round(seen)} feet. For random trees, expect about ${Math.round(chance)} feet.`);
    };
  } };

V.density = { name: 'Kernel density',
  kernel: 'A pile of dots on a map is hard to read. So go to every spot on the map and count the orders nearby, with closer orders counting more. Color each spot by its count, and the busy areas stand out as hot spots. The answer depends on what you call nearby. A short distance shows every small bump, and a long distance blurs separate hot spots together.',
  key: 'Each small white dot is one pizza order. Each colored dot is one spot in the city. Bright spots have the most orders nearby, and dark spots have the fewest. The brightest color always marks this map’s busiest spot, so the same color means a different count at a different distance. The city is 20 blocks wide. The orders are made up.',
  beats: [['Nearby means 1 block. The three busy areas break into smaller hot spots.', 1], ['Nearby means 4 blocks. Three busy areas stand out.', 4], ['Nearby means 12 blocks. The three busy areas blur into one.', 12]],
  doors: [['Could these clumps be chance?', 'points'], ['What if you measured values instead of counting?', 'krige'], ['Which hot spots are only luck?', 'local']],
  math: 'The estimate at a place s is f̂(s) = (1/nh²) Σ K((s − sᵢ)/h), where K is a bump that adds up to 1 and h is the bandwidth. This picture uses a Gaussian bump whose standard deviation is half the distance on the slider. The choice of h matters far more than the shape of K. Small h gives high variance, and large h gives high bias. Near the edge of the map part of each bump falls outside, so the estimate reads low there unless it is corrected, for example by dividing by the share of the bump inside the map.',
  start() {
    const M = 300, a = tall(), WIDE = 20, spots = [[0.25, 0.72], [0.76, 0.62], [0.45, 0.22]]; let b = 4;
    const orders = () => arr(M, (i) => { for (;;) { const s = spots[i % 3], q = i % 6 === 5 ? [U(), U()] : [s[0] + 0.075 * Z(), s[1] + (0.075 * Z()) / a]; if (q[0] > 0.01 && q[0] < 0.99 && q[1] > 0.01 && q[1] < 0.99) return q; } });
    let p;
    /* The count nearby for every spot, and the number of hot spots: places at least a quarter as busy as the busiest, and busier than all eight neighbors. */
    const look = (b) => { const L = lattice(), [c, r] = L, s2 = 2 * (b / 2 / WIDE) ** 2, d = arr(N, (i) => { const [x, y] = cell(i, L); let s = 0; for (const q of p) s += Math.exp(-((q[0] - x) ** 2 + ((q[1] - y) * a) ** 2) / s2); return s; }), top = Math.max(...d); let peaks = 0; const pk = []; d.forEach((v, i) => { const x = i % c, y = Math.floor(i / c); let up = v > top * 0.25; for (let j = -1; j < 2 && up; j++) for (let k = -1; k < 2; k++) if ((j || k) && x + k >= 0 && x + k < c && y + j >= 0 && y + j < r && d[(y + j) * c + x + k] > v) up = false; if (up) { peaks++; pk.push(i); } }); return { L, d, top, peaks, pk }; };
    /* Only the first orders are picked, where a short distance shows more hot spots than the three busy areas (the last hint says so); “New orders” draws freely. */
    for (let t = 0; t < 6; t++) { p = orders(); if (look(1).peaks > 3) break; }
    slider((k) => `Nearby means about ${k} block${k > 1 ? 's' : ''}`, 1, 12, 1, b, (k) => { b = k; cur.draw(); }); btn('New orders', () => { p = orders(); cur.draw(); });
    let view = null; V.density.view = (v) => { view = v; };
    return () => {
      if (view === 'orders') { zoomT = 1.5; for (let i = 0; i < N; i++) put(i, ...p[i % M], CREAM); over = () => {}; V.density.test = { peaks: 0 }; return; }
      const { L, d, top, peaks, pk } = look(b); fill(L); d.forEach((v, i) => put(i, ...cell(i, L), heat(v / top)));
      over = () => { pins(p, 1.3, 0.55); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.globalAlpha = 0.9; for (const i of pk) { const [x, y] = cell(i, L); g.beginPath(); g.arc(px(x), py(y), 13, 0, 6.3); g.stroke(); } g.globalAlpha = 1; };
      V.density.test = { peaks }; say(`${peaks} hot spot${peaks > 1 ? 's' : ''} on this map.`);
    };
  } };

V.moran = { name: 'Spatial autocorrelation',
  kernel: 'Places close together usually have things in common. Houses on the same street cost about the same, and neighboring towns get about the same weather. Spatial autocorrelation measures how alike neighbors are. Moran’s I is the most common measure. A value near 1 means neighbors are alike, a value near 0 means the arrangement looks random, and a negative value means neighbors tend to be opposites.',
  key: 'Each dot is one house, seen from above. Pink houses are expensive, and teal houses are cheap. The same 1,400 prices appear in every picture. Only the places change. The houses are made up.',
  beats: [['Neighbors are opposites. Every expensive house has cheap houses on all sides.', -1], ['Prices are placed at random. Knowing one price tells you nothing about the house next door.', 0], ['Neighbors are alike. Expensive houses sit together, and prices change slowly from place to place.', 1]],
  doors: [['How can neighbors help you guess?', 'krige'], ['Who counts as a neighbor?', 'neigh'], ['Do the borders on a map matter?', 'maup']],
  math: 'Moran’s I = (n/Σwᵢⱼ) · Σᵢⱼ wᵢⱼ(xᵢ − x̄)(xⱼ − x̄) / Σᵢ(xᵢ − x̄)², where wᵢⱼ is 1 for neighbors and 0 otherwise. With no spatial pattern, the expected value is −1/(n − 1). Positive autocorrelation means neighboring observations repeat some of the same information, so methods that assume independence usually understate the uncertainty: standard errors come out too small, most of all when the other measurements are clumped too. How much depends on the model and on what is being estimated.',
  start() {
    const f = arr(5, () => [U() * 6.3, 1.5 + 2.5 * U(), U() * 6.3, 1.5 + 2.5 * U()]); let k = 0.9; const how = (v) => (v < -0.6 ? 'opposites' : v < -0.15 ? 'a little different' : v < 0.15 ? 'unrelated' : v < 0.6 ? 'a little alike' : 'alike');
    slider((v) => `Neighbors are ${how(v)}`, -1, 1, 0.05, k, (v) => { k = v; cur.draw(); });
    return () => {
      const L = lattice(), [c, r] = L; fill(L); const raw = arr(N, (i) => { const [x, y] = cell(i, L); return f.reduce((s, [p, q, t, w]) => s + Math.sin(p + q * x) * Math.sin(t + w * y), 0); }), m = mean(raw), sd = Math.sqrt(mean(raw.map((v) => (v - m) ** 2)));
      const score = arr(N, (i) => (k > 0 ? (k * (raw[i] - m)) / sd : -k * (((i % c) + Math.floor(i / c)) % 2 ? 1 : -1)) + (Math.sqrt(1 - k * k) + 1e-4) * z[i]), order = arr(N, (i) => i).sort((p, q) => score[p] - score[q]), price = new Float32Array(N);
      order.forEach((place, i) => { price[place] = i / (N - 1) - 0.5; put(i, ...cell(place, L), ramp(i / (N - 1))); });
      let s = 0, w = 0, v = 0; for (let i = 0; i < N; i++) { v += price[i] ** 2; if (i % c < c - 1) { s += price[i] * price[i + 1]; w++; } if (i + c < N) { s += price[i] * price[i + c]; w++; } }
      const I = ((N / w) * s) / v; V.moran.test = { I }; over = () => {}; say(`Moran’s I: ${I.toFixed(2).replace('-', '−').replace('−0.00', '0.00')}`);
    };
  } };

V.maup = { name: 'Modifiable areal unit problem',
  kernel: 'Maps often group people into areas, such as counties, zip codes, or voting districts. Someone chose where to draw those lines. Move the lines, and the same people can give a different answer. So before you trust a map of averages or winners, ask who drew the areas, and whether other areas would tell the same story.',
  key: 'Each dot is one person voting for the town mascot. Pink dots vote for the cat, and teal dots vote for the dog. Each label shows the winner of that district and the winner’s share of the votes. With 20 districts, labels show only the winner. The town is made up.',
  beats: [['Lines from top to bottom. The dog wins three districts, and the cat wins two, which matches the vote.', 'Top to bottom'], ['Lines from side to side. Cat voters are outnumbered in every district, so the dog wins all five.', 'Side to side'], ['Two districts are packed with dog voters. The cat wins the other three districts with only 40% of all the votes.', 'Mixed']],
  doors: [['Can combining groups reverse an answer?', 'simpson'], ['Can you make a map without borders?', 'density'], ['Where should the colors change?', 'classes']],
  math: 'The problem has two parts. The scale effect: totals, correlations, and regression slopes change as small areas are merged into larger ones. The zoning effect: at one scale, different boundaries give different results (Openshaw and Taylor, 1979). Here the five-district views show the zoning effect, and One district and 20 districts show the scale effect: the cat wins 0 of 1, 0 to 3 of 5, and 8 of 20 (40%, matching its votes). Correlations often grow as areas get larger. Reading individual behavior from area averages is the related ecological fallacy.',
  start() {
    let kind = 'No lines'; const jx = arr(N, () => 0.7 * (U() - 0.5)), jy = arr(N, () => 0.7 * (U() - 0.5)), q = arr(N, U), order = arr(N, (i) => i).sort((a, b) => u[a] - u[b]);
    const D = { 'Top to bottom': arr(5, (i) => [i / 5, 0, (i + 1) / 5, 1]), 'Side to side': arr(5, (i) => [0, i / 5, 1, (i + 1) / 5]), Mixed: [[0.6, 0, 1, 0.5], [0.6, 0.5, 1, 1], ...arr(3, (i) => [0, i / 3, 0.6, (i + 1) / 3])], 'One district': [[0, 0, 1, 1]], '20 districts': arr(20, (i) => [(i % 5) / 5, Math.floor(i / 5) / 4, (i % 5 + 1) / 5, (Math.floor(i / 5) + 1) / 4]), 'No lines': [] };
    const b = Object.keys(D).map((k) => btn(k, () => { kind = k; b.forEach((e) => e.setAttribute('aria-pressed', e === b[Object.keys(D).indexOf(k)])); cur.draw(); }, k === kind));
    return () => {
      const L = lattice(), [c, r] = L, at = arr(N, (i) => [((i % c) + 0.5 + jx[i]) / c, (Math.floor(i / c) + 0.5 + jy[i]) / r]), cat = at.map(([x], i) => q[i] < (x < 0.4 ? 0.85 : 0.1)); zoomT = 1.35;
      /* Exactly 40% vote for the cat, whatever the shape of the screen. */
      let n = cat.filter(Boolean).length; for (const i of order) { if (n === 560) break; const left = at[i][0] < 0.4; if (n > 560 && cat[i] && left) { cat[i] = false; n--; } else if (n < 560 && !cat[i] && left) { cat[i] = true; n++; } }
      at.forEach(([x, y], i) => put(i, x, y, cat[i] ? ROSE : TEAL));
      const win = D[kind].map((d) => { const I = at.map((p, i) => i).filter((i) => at[i][0] >= d[0] && at[i][0] < d[2] && at[i][1] >= d[1] && at[i][1] < d[3]), s = I.filter((i) => cat[i]).length / I.length; return { d, n: I.length, cat: s > 0.5, share: Math.round(100 * Math.max(s, 1 - s)) }; });
      over = () => { for (const o of win) { const [x0, y0, x1, y1] = o.d, X0 = px(x0), Y0 = py(y1), w = px(x1) - X0, h = py(y0) - Y0; g.globalAlpha = 0.13; g.fillStyle = o.cat ? '#f25886' : '#5cded6'; g.fillRect(X0, Y0, w, h); g.globalAlpha = 1; line([[X0, Y0], [X0 + w, Y0], [X0 + w, Y0 + h], [X0, Y0 + h], [X0, Y0]], '#f6eef3', 2, 0.9); } for (const o of win) { const [x0, y0, x1, y1] = o.d, x = px((x0 + x1) / 2), y = py((y0 + y1) / 2); if (win.length > 5) tag(o.cat ? 'cat' : 'dog', x, y); else { tag(o.cat ? 'cat' : 'dog', x, y - 9); tag(`${o.share}%`, x, y + 18); } } };
      const cats = win.filter((o) => o.cat).length; V.maup.test = { cats, votes: n / N, sizes: win.map((o) => o.n) }; const m = win.length, dw = (k) => `${k} of ${m} district${m === 1 ? '' : 's'}`; say(m ? `Dog: 60% of the votes and ${dw(m - cats)}. Cat: 40% of the votes and ${dw(cats)}.` : 'Dog: 60% of the votes. Cat: 40% of the votes.');
    };
  } };

V.krige = { name: 'Kriging',
  kernel: 'You can’t put a rain gauge everywhere, but nearby places usually get about the same rain. Kriging uses that fact. To guess the rain at a spot, kriging averages the gauges and gives the most weight to the closest ones. Kriging also shows how sure each guess is: very sure beside a gauge, and unsure far from every gauge.',
  key: 'Each circle with a white edge is one rain gauge. Every other dot is a guess for one spot on the map. Pink means more rain, and teal means less. When the picture shows how sure the guesses are, darker dots are less sure. The darkness only compares spots with each other; it is not an amount of rain, because this model’s spread is set by hand, not measured from the gauges. The land is 60 miles wide. The rain is made up.',
  beats: [['Every spot gets a guess, based mostly on the closest gauges.', 'Show the guesses'], ['Guesses are least sure in the dark places, far from every gauge. A new gauge would help most there.', 'Show how sure'], ['Suppose rain changes within a few miles. Then a gauge tells you little about places farther away, and most guesses fall back to the average.', [8, 'Show the guesses']]],
  doors: [['Are neighbors really alike?', 'moran'], ['What if you count events instead?', 'density'], ['What if direction matters?', 'aniso']],
  math: 'The prediction ẑ(s₀) = Σ λᵢz(sᵢ) uses the weights that minimize prediction variance while adding up to 1, which makes the prediction unbiased. The weights come from a model of how similarity fades with distance, a covariance function or variogram. This picture uses a Matérn model with smoothness 3/2 and unit variance, so the shading shows the kriging standard deviation relative to that variance (0 at a gauge, about 1 far away); with a sill estimated from data it would carry millimeters. In machine learning, the same method, with a known mean, is called Gaussian process regression.',
  start() {
    const a = tall(), K = 25, true_ = (x, y) => 1.6 + 1.1 * Math.exp(-((x - 0.3) ** 2 + (y - 0.68) ** 2) / 0.05) - 0.8 * Math.exp(-((x - 0.75) ** 2 + (y - 0.75) ** 2) / 0.06) + 0.9 * Math.exp(-((x - 0.72) ** 2 + (y - 0.25) ** 2) / 0.04) - 0.6 * Math.exp(-((x - 0.2) ** 2 + (y - 0.2) ** 2) / 0.05);
    const first = spread(K, a, 5).map(([x, y]) => [0.05 + 0.9 * x, 0.06 + 0.88 * y]); let s = [...first], reach = 36, sure = false, view = null; const tint = (v) => ramp((v - 0.8) / 1.9);
    slider((v) => `A gauge tells you about places within ${v} miles`, 6, 60, 2, reach, (v) => { reach = v; cur.draw(); });
    const b = [['Show the guesses', false], ['Show how sure', true]].map(([t, v]) => btn(t, () => { sure = v; press(); cur.draw(); }, v === sure)), press = () => b.forEach((e, i) => e.setAttribute('aria-pressed', !!i === sure)); btn('Remove added gauges', () => { s = [...first]; cur.draw(); });
    btn('Add a gauge far from the others', () => { if (s.length >= 60) return; let best = null, bd = -1; for (let i = 0; i < 30; i++) for (let j = 0; j < 30; j++) { const q = [0.02 + (0.96 * i) / 29, 0.02 + (0.96 * j) / 29], d = Math.min(...s.map((o) => Math.hypot(o[0] - q[0], (o[1] - q[1]) * a))); if (d > bd) { bd = d; best = q; } } s.push(best); mark(null); cur.draw(); }); // the same as a tap, for keyboards
    V.krige.view = (v) => { view = v; sure = v === 'sure'; press(); };
    let from = null; cv.onpointerdown = (e) => { from = guiding ? null : [e.clientX, e.clientY]; }; cv.onpointercancel = () => { from = null; };
    cv.onpointerup = (e) => { if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8 || s.length >= 60) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - pad) / (W - 2 * pad), y = (H - 26 - (e.clientY - r.top)) / (H - 52); if (x < 0 || x > 1 || y < 0 || y > 1 || s.some((q) => Math.hypot(q[0] - x, (q[1] - y) * a) < 0.02)) return; s.push([x, y]); mark(null); cur.draw(); };
    return () => {
      const val = s.map((q) => true_(...q)), n = s.length, k = (h) => { const t = (4.74 * h * 60) / reach; return (1 + t) * Math.exp(-t); }, dist = (p, q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * a);
      const gauge = (x, y, i, R) => { g.fillStyle = `rgb(${tint(val[i]).map((c) => c | 0)})`; g.beginPath(); g.arc(x, y, R, 0, 6.3); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke(); };
      if (view === 'gauges') { zoomT = 2.4; for (let i = 0; i < N; i++) put(i, ...s[i % n], tint(val[i % n])); over = () => s.forEach((q, i) => { gauge(X[i], Y[i], i, 5.5); note(Math.round(val[i] * 25.4) + '', X[i], Y[i] - 11, 0.95 * A[i]); }); say(''); return; }
      /* Ordinary kriging: invert the covariances once, then weigh the gauges for every spot. */
      const inv = invert(arr(n + 1, (i) => arr(n + 1, (j) => (i < n && j < n ? k(dist(s[i], s[j])) + (i === j ? 1e-5 : 0) : i === n && j === n ? 0 : 1)))), L = lattice(); fill(L); let off = 0, top = 0;
      const err = new Float32Array(N), guess = new Float32Array(N); let sums = 0;
      for (let i = 0; i < N; i++) { const p = cell(i, L), c = [...s.map((q) => k(dist(p, q))), 1], w = inv.map((r) => r.reduce((t, v, j) => t + v * c[j], 0)); let gs = 0, sum = 0, vr = 1 - w[n]; for (let j = 0; j < n; j++) { gs += w[j] * val[j]; sum += w[j]; vr -= w[j] * c[j]; } sums = Math.max(sums, Math.abs(sum - 1)); guess[i] = gs; err[i] = Math.sqrt(Math.max(0, vr)); top = Math.max(top, err[i]); off += Math.abs(gs - true_(...p)) / N; }
      for (let i = 0; i < N; i++) put(i, ...cell(i, L), sure ? mix(tint(guess[i]), [20, 14, 28], clamp((err[i] - 0.05) / 0.45)) : tint(guess[i]));
      over = () => { s.forEach((q, i) => gauge(px(q[0]), py(q[1]), i, 5.5)); }; V.krige.test = { off, n, sums, at: s.map((q) => { const c = [...s.map((o) => k(dist(q, o))), 1], w = inv.map((r) => r.reduce((t, v, j) => t + v * c[j], 0)); return w.slice(0, n).reduce((t, v, j) => t + v * val[j], 0); }).map((v, i) => Math.abs(v - val[i])), top };
      say(`${n} gauges. On average, the guesses are ${(off * 25.4).toFixed(1)} mm away from the real rain.`);
    };
  } };

Object.assign(STEPS, {
  points: { dot: 'One dot is one tree, seen from above', steps: [
    { say: 'Each dot is one tree, seen from above.', do: 'Evenly spaced', show: 350, next: 'Scatter the trees at random', hint: 'Someone planted these trees and left space around each one.' },
    { say: 'Random trees leave clumps and gaps. Only chance made these clumps.', do: 'Random', show: 350, next: 'Let seeds fall near older trees', hint: 'Every spot was equally likely for every tree. Even so, some trees landed close together.' },
    { say: 'Now young trees grow near older trees, in real clusters.', do: 'Clustered', show: 350, next: 'Measure the distance between trees', hint: 'These clumps have a cause: most seeds fall close to the parent tree.' },
    { say: 'Chance makes clumps too. Measure how close neighbors are to find out if the clusters are real.', do: 'Clustered', show: 350, hint: 'Each line joins a tree to its nearest neighbor. Pink trees have a very close neighbor.' }] },
  density: { dot: 'One dot is one spot in the city', steps: [
    { say: 'Each dot is one pizza order. Where are the busiest areas?', dot: 'One dot is one pizza order', view: 'orders', show: 300, next: 'Count the orders near every spot', hint: 'The picture is a city seen from above, 20 blocks wide.' },
    { say: 'Bright spots have the most orders nearby. Three hot spots stand out.', do: 4, next: 'Count only orders within a block', hint: 'Now each colored dot is one spot in the city. The small white dots are the orders.' },
    { say: 'Count only the closest orders, and the hot spots break into pieces.', do: 1, next: 'Count orders up to 12 blocks away', hint: 'Some of the smaller hot spots are only a few orders that happened to be close together.' },
    { say: 'Count orders from far away, and the hot spots blur into one.', do: 12, next: 'Go back to 4 blocks' },
    { say: 'A hot spot map counts what’s nearby. What you call nearby changes the map.', do: 4, hint: 'Move the slider to change what counts as nearby. Spots near the edge of the map have no orders beyond it to count, so they read a little low. The first orders were picked to show the idea clearly; tap “New orders” for unpicked ones.' }] },
  moran: { dot: 'One dot is one house', steps: [
    { say: 'Pink houses are expensive. Teal houses are cheap.', do: 0, next: 'Put similar prices side by side', hint: 'Each dot is one house, seen from above. Here, the prices were placed at random.' },
    { say: 'The same prices are in new places. Now neighbors are alike.', do: 1, next: 'Put opposite prices side by side', hint: 'Real cities look more like this picture. Houses close together usually cost about the same.' },
    { say: 'Now every expensive house has cheap houses on all sides.', do: -1, next: 'Turn these patterns into numbers', hint: 'Real cities almost never look like this picture.' },
    { say: 'Places close together are usually alike. Spatial autocorrelation is a number that shows how alike neighbors are.', do: 0.9, hint: 'Alike neighbors give a number near 1. A random arrangement gives about 0. Opposite neighbors give a negative number.' }] },
  maup: { dot: 'One dot is one vote', steps: [
    { say: 'A town votes for its mascot. Pink is cat. Teal is dog.', do: 'No lines', next: 'Split the town into five districts', hint: 'Each dot is one person’s vote, placed where that person lives. The dog has 60% of the votes.' },
    { say: 'The dog wins three districts, and the cat wins two.', do: 'Top to bottom', next: 'Draw the lines a different way', hint: 'Each label shows the district’s winner and the winner’s share of the votes.' },
    { say: 'Nobody moved, and nobody’s vote changed. Now the dog wins all five.', do: 'Side to side', next: 'Draw the lines one more way', hint: 'Cat voters are now spread across every district, so cat voters are outnumbered everywhere.' },
    { say: 'Now the cat wins three districts, with only 40% of the votes.', do: 'Mixed', next: 'Change the number of districts', hint: 'Two districts on the right are packed with dog voters. Every district still has about the same number of people.' },
    { say: 'Use 20 small districts, and the cat wins 8.', do: '20 districts', next: 'See what the lines did', hint: 'Eight of 20 is 40%, the cat’s share of the votes. With one district for the whole town, the dog wins everything. Smaller areas follow the people more closely, but every count still depends on where the lines go.' },
    { say: 'Grouping a map into areas can change the answer, even when the data underneath stay the same.', do: 'Mixed', hint: 'Lines matter for more than votes. Average income by county and test scores by zip code can change the same way.' }] },
  krige: { dot: 'One dot is a guess for one spot', steps: [
    { say: 'These 25 gauges measured the rain. What about everywhere else?', dot: 'One dot is one rain gauge', do: 36, view: 'gauges', show: 25, next: 'Guess the rain at every spot', hint: 'Each number is millimeters of rain. Pink gauges got more rain, and teal gauges got less.' },
    { say: 'Now every spot has a guess, based mostly on the closest gauges.', do: 36, view: 'guess', next: 'Show how sure each guess is', hint: 'The circles with white edges are the gauges. Every other dot is a guess.' },
    { say: 'Dark spots are far from every gauge, so those guesses are unsure.', do: 36, view: 'sure', next: 'Add your own gauges', hint: 'Bright spots are close to a gauge, so those guesses are more likely to be right.' },
    { say: 'Kriging guesses the places nobody measured, and shows how sure each guess is.', do: 36, view: 'sure', hint: 'Tap a dark place in the picture to add a gauge there. The spots around the new gauge get brighter.' }] },
});
