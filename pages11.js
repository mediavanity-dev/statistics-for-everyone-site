// Five ideas added after the fifth review (2026-12-27): clustering, rank-based tests, difference in differences,
// Poisson regression, and ridge and lasso. Model comparison and MCMC checks are already covered by other pages.

/* A Poisson count with average m, and the count below which a share p of such counts fall. */
const poisDraw = (m) => { let c = 0, s = -Math.log(1 - U()); while (s < m) { c++; s -= Math.log(1 - U()); } return c; };
const poisQ = (m, p) => { let k = 0, t = Math.exp(-m), c = t; while (c < p && k < 200) { k++; t *= m / k; c += t; } return k; };
const GROUPC = [ROSE, TEAL, CREAM, VIOLET, [255, 170, 90], [120, 180, 255], [200, 255, 140], [255, 140, 220]];

page('cluster', { name: 'Clustering (k-means)',
  kernel: 'A shop wants to sort its customers into a few types. A method called k-means starts with k centers, puts each customer with the nearest center, moves each center to the middle of its customers, and repeats until nothing changes. k-means always returns k groups, even from data with no groups at all, so the number of groups is a choice to check, not a discovery.',
  key: 'Each dot is one shopper. Dots farther right visit more often, and dots higher up spend more per visit; both are measured in usual spreads so that they count equally. Each color is one group that k-means found, and each white ring is a group’s center. The small chart shows the average distance to the nearest center for 1 to 8 groups. The shoppers are made up.',
  beats: [['Three groups: the three real types come back.', ['Three shopper types', 3]], ['Six groups: k-means splits real types apart.', ['Three shopper types', 6]], ['No real types: k-means still returns three groups.', ['No real types', 3]]],
  doors: [['How can many measurements shrink to a few?', 'pca'], ['Where do hot spots gather on a map?', 'local'], ['How many groups does a mixture need?', 'dp']],
  math: 'k-means (MacQueen, 1967; Lloyd, 1982) minimizes the within-cluster sum of squares Σₖ Σᵢ∈ₖ ‖xᵢ − μₖ‖². Each pass assigns every point to its nearest center and moves each center to the mean of its points; the total never rises, so the passes stop, though possibly at a local minimum. Starts are therefore spread out (k-means++, Arthur and Vassilvitskii, 2007) and the method is rerun; here the best of four starts is kept. The best possible total always falls as k grows (a found total almost always does), so it cannot choose k by itself: the “elbow” where gains level off, the silhouette (Rousseeuw, 1987) and the gap statistic (Tibshirani, Walther and Hastie, 2001) are common guides. The chart shows the average Euclidean distance to the nearest center, which tracks the squared total that k-means minimizes. k-means favors round groups of similar size, and its answer depends on how each measurement is scaled.',
  dot: 'One dot is one shopper', steps: [
    { say: 'Each dot is one shopper: visits across, spending up.', view: 'plain', do: ['Three shopper types', 3], next: 'Find three groups', hint: 'The 1,400 shoppers are made up from three types. The app knows the types; k-means doesn’t.' },
    { say: 'k-means splits the shoppers into three groups around three centers.', do: ['Three shopper types', 3], next: 'Ask for six groups', get hint() { return `Each shopper joins the nearest center, each center moves to the middle of its group, and the two moves repeat. ${V.cluster.test?.agree}% of shoppers land in a group with their own real type.`; } },
    { say: 'Ask for six groups, and k-means returns six.', do: ['Three shopper types', 6], next: 'Try shoppers with no real types', get hint() { const d = V.cluster.test?.d; return `The average distance to a center fell from ${d?.[2]} to ${d?.[5]}, yet there are still only three real types. With more groups, shoppers always sit closer to a center.`; } },
    { say: 'Shoppers with no real types still split into three groups.', do: ['No real types', 3], next: 'Put the idea into words', hint: 'In the small chart, the line now curves smoothly, with no sharp bend at 3 groups. With three real types, the line bends sharply at 3.' },
    { say: 'k-means always finds the number of groups you ask for. Check that the groups are real before naming them.', do: ['Three shopper types', 3], hint: 'Move the slider to change the number of groups. A sharp bend in the small chart, groups that come back in new data, and groups that make sense are good signs.' }],
  start() {
    const z = arr(N, () => [Z(), Z()]), CT = [[-1.6, -1.2], [1.6, -1.0], [-0.2, 1.5]], type = arr(N, (i) => i % 3);
    const DATA = { 'Three shopper types': z.map((p, i) => [CT[type[i]][0] + 0.55 * p[0], CT[type[i]][1] + 0.55 * p[1]]), 'No real types': z.map((p) => [1.1 * p[0], 1.1 * p[1]]) };
    /* Lloyd's passes from k-means++ starts; the best of four starts is kept. */
    const km = (P, k) => { let best = null;
      for (let r = 0; r < 4; r++) {
        const c = [P[Math.floor(U() * N)].slice()];
        while (c.length < k) { const d2 = P.map((p) => Math.min(...c.map((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2))), tot = d2.reduce((a, b) => a + b, 0); let u = U() * tot, j = 0; while (j < N - 1 && (u -= d2[j]) > 0) j++; c.push(P[j].slice()); }
        const gp = new Uint8Array(N);
        for (let it = 0; it < 80; it++) { let moved = false;
          for (let i = 0; i < N; i++) { let b = 0, bd = Infinity; for (let j = 0; j < k; j++) { const d = (P[i][0] - c[j][0]) ** 2 + (P[i][1] - c[j][1]) ** 2; if (d < bd) { bd = d; b = j; } } if (gp[i] !== b) { gp[i] = b; moved = true; } }
          for (let j = 0; j < k; j++) { let sx = 0, sy = 0, n = 0; for (let i = 0; i < N; i++) if (gp[i] === j) { sx += P[i][0]; sy += P[i][1]; n++; } if (n) c[j] = [sx / n, sy / n]; }
          if (!moved && it) break; }
        const ss = P.reduce((s, p, i) => s + (p[0] - c[gp[i]][0]) ** 2 + (p[1] - c[gp[i]][1]) ** 2, 0), dist = mean(P.map((p, i) => Math.hypot(p[0] - c[gp[i]][0], p[1] - c[gp[i]][1])));
        if (!best || ss < best.ss) best = { g: gp, c: c.map((q) => q.slice()), ss, dist }; }
      return best; };
    const R = {}; for (const s in DATA) R[s] = arr(8, (j) => km(DATA[s], j + 1));
    let k = 3, set = 'Three shopper types', view = null; V.cluster.view = (v) => { view = v; };
    slider((v) => `Groups to find: ${v}`, 2, 8, 1, k, (v) => { k = v; cur.draw(); }); choose(['Three shopper types', 'No real types'], set, (t) => { set = t; });
    const S = (v) => 0.5 + v / 7.6;
    return () => {
      const P = DATA[set], r = R[set][k - 1], d = R[set].map((o) => o.dist.toFixed(2));
      /* Share of shoppers whose group is mostly their own real type (three types only). */
      let agree = null; if (set === 'Three shopper types') { let hit = 0; for (let j = 0; j < k; j++) { const c = [0, 0, 0]; for (let i = 0; i < N; i++) if (r.g[i] === j) c[type[i]]++; hit += Math.max(...c); } agree = Math.round((100 * hit) / N); }
      V.cluster.test = { k, set, d, dv: R[set].map((o) => o.dist), agree, sizes: arr(k, (j) => r.g.filter((v) => v === j).length) };
      zoomT = 1.05; for (let i = 0; i < N; i++) put(i, clamp(S(P[i][0]), 0.01, 0.99), clamp(S(P[i][1]), 0.01, 0.99), view === 'plain' ? CREAM : GROUPC[r.g[i]]);
      over = () => { ends('fewer visits', 'more visits', 'spends more', 'spends less'); if (view === 'plain') return;
        for (const q of r.c) { const x = px(S(q[0])), y = py(S(q[1])); g.globalAlpha = 1; g.strokeStyle = '#17101f'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 9, 0, 6.3); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 9, 0, 6.3); g.stroke(); }
        const dv = R[set].map((o) => o.dist), hi = dv[0], cx = (j) => px(0.62 + (0.33 * j) / 7), cy = (e) => 40 + 56 * (1 - e / hi);
        line([[cx(0), 96], [cx(7), 96]], '#f6eef3', 1, 0.3); line(dv.map((e, j) => [cx(j), cy(e)]), '#ffe2b0', 2, 0.95); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx(k - 1), cy(dv[k - 1]), 4, 0, 6.3); g.fill(); note('distance, by groups', px(0.785), 24, 0.8); note('1', cx(0), 110, 0.6); note('8', cx(7), 110, 0.6); };
      say(`${k} groups${agree != null ? `, ${agree}% with their own type` : ''}. Average distance to the nearest center: ${d[k - 1]}.`);
    };
  } });

page('rank', { name: 'Rank-based tests',
  kernel: 'Twenty people solve a puzzle with a hint, and twenty without. Most hinted people finish faster, but one gets stuck for two hours. That one time drags the hinted group’s average up, and a test of averages finds nothing. Replace every time by its rank, 1 for the fastest, and the stuck person is simply last. A test on ranks asks whether one group tends to finish ahead, so one extreme value can’t take over.',
  key: 'Each dot is one person. Pink people got a hint, and teal people didn’t. Dots farther right took longer, in minutes or in rank. The white marks are each group’s average. The people are made up.',
  beats: [['Times: one stuck person drags the hinted average up.', ['Minutes', 3]], ['Ranks: the hinted group clearly finishes first.', ['Ranks', 3]], ['A longer wait changes the average, not the ranks.', ['Ranks', 4]]],
  doors: [['How do you compare two groups?', 'compare'], ['Which middle should you report?', 'center'], ['What about heavy tails?', 'heavy']],
  math: 'The Wilcoxon rank-sum test (Wilcoxon, 1945), also called the Mann–Whitney U test (Mann and Whitney, 1947), replaces the 40 times by their ranks 1 to 40 and compares the groups’ rank sums; R₁ − n₁(n₁ + 1)/2 counts the pairs in which a hinted person finished later, so U = n₁n₂ − (R₁ − n₁(n₁ + 1)/2) counts the pairs in which a hinted person finished first, and U/(n₁n₂) estimates P(hinted time < other time). It tests whether one group tends to finish ahead; it is not a test of medians unless the two shapes match. Here both p-values come from 4,000 shuffles of the hint labels: one for the difference in average times, one for the difference in average ranks. Without the stuck person, the test of averages nearly matches a two-sample t test; with that person, both find nothing, though their p-values differ, because one huge value breaks the bell-curve reasoning behind the t test. With well-behaved bell-shaped data the rank test needs only about 5% more people for the same power (asymptotic relative efficiency 3/π ≈ 0.955), and with heavy tails it can need far fewer. Spearman’s correlation is the same idea for links: the correlation of ranks.',
  dot: 'One dot is one person', steps: [
    { say: 'Each dot is one person solving a puzzle.', view: 'plain', show: 40, do: ['Minutes', 0], next: 'Mark who got a hint', hint: 'Twenty people got a hint and twenty didn’t. Dots farther right took longer.' },
    { say: 'Hinted people, in pink, mostly finish faster.', show: 40, do: ['Minutes', 0], next: 'Let one hinted person get stuck', get hint() { const t = V.rank.test; return `Average times: ${t?.ma} minutes with a hint, ${t?.mb} without. A test of averages gives p ${t?.pmT}.`; } },
    { say: 'One hinted person gets stuck for two hours.', show: 40, do: ['Minutes', 3], next: 'Rank everyone instead', get hint() { const t = V.rank.test; return `The hinted average jumps to ${t?.ma} minutes${t?.mav > t?.mbv ? ', slower than the group without a hint' : ''}. A test of averages now gives p ${t?.pmT}: luck could explain the difference.`; } },
    { say: 'Rank all 40 times: 1 for the fastest, 40 for the slowest.', show: 40, do: ['Ranks', 3], next: 'Make the wait even longer', get hint() { const t = V.rank.test; return `Average rank: ${t?.ra} with a hint, ${t?.rb} without. A test on ranks gives p ${t?.prT}. The stuck person is simply 40th.`; } },
    { say: 'Ranks ignore how extreme the extremes are. One wild value can’t take over a rank test.', show: 40, do: ['Ranks', 4], get hint() { const t = V.rank.test; return `At 240 minutes, the test of averages gives p ${t?.pmT}, and the test on ranks still gives p ${t?.prT}. Rank tests suit uneven data and wild values, at a small cost when data are well behaved.`; } }],
  start() {
    const n = 20, STUCK = [0, 30, 60, 120, 240], SH = 4000; let a, b, v = 0, k = 'Minutes', view = null; V.rank.view = (q) => { view = q; };
    const make = () => { a = arr(n, () => Math.round(60 * Math.exp(0.3 * Z())) / 10); b = arr(n, () => Math.round(120 * Math.exp(0.3 * Z())) / 10); }; make();
    const sh = arr(SH, () => { const o = arr(2 * n, (i) => i); for (let i = 0; i < n; i++) { const j = i + Math.floor(U() * (2 * n - i)); [o[i], o[j]] = [o[j], o[i]]; } return o.slice(0, n); });
    slider((q) => (q ? `One hinted person takes ${STUCK[q]} minutes` : 'Nobody gets stuck'), 0, 4, 1, v, (q) => { v = q; cur.draw(); }); choose(['Minutes', 'Ranks'], k, (t) => { k = t; }); btn('New people', () => { make(); cur.draw(); });
    const jy = arr(2 * n, () => U() - 0.5);
    return () => {
      const t = [...a, ...b]; if (v) t[0] = STUCK[v];
      const ord = arr(2 * n, (i) => i).sort((p, q) => t[p] - t[q]), rk = new Array(2 * n); ord.forEach((i, j) => { rk[i] = j + 1; });
      const gap = (x, I) => { let s = 0, all = 0; for (const i of I) s += x[i]; for (const q of x) all += q; return s / n - (all - s) / n; }, A0 = arr(n, (i) => i);
      const gm = gap(t, A0), gr = gap(rk, A0), pm = (sh.filter((I) => Math.abs(gap(t, I)) >= Math.abs(gm) - 1e-9).length + 1) / (SH + 1), pr = (sh.filter((I) => Math.abs(gap(rk, I)) >= Math.abs(gr) - 1e-9).length + 1) / (SH + 1);
      const ma = mean(t.slice(0, n)), mb = mean(t.slice(n)), ra = mean(rk.slice(0, n)), rb = mean(rk.slice(n));
      V.rank.test = { v, k, ma: ma.toFixed(1), mb: mb.toFixed(1), mav: ma, mbv: mb, ra: ra.toFixed(1), rb: rb.toFixed(1), pm, pr, pmT: fmtP(pm), prT: fmtP(pr), stuckRank: rk[0], t, rk };
      const ranks = k === 'Ranks', S = (q) => (ranks ? 0.04 + (0.92 * (q - 0.5)) / (2 * n) : 0.04 + (0.92 * q) / 30), row = (i) => (i < n ? 0.66 : 0.24);
      zoomT = 2.2; for (let i = 0; i < N; i++) { const j = i % (2 * n); put(i, clamp(S(ranks ? rk[j] : t[j]), 0.01, 0.99), row(j) + 0.16 * jy[j], view === 'plain' ? CREAM : j < n ? ROSE : TEAL); }
      over = () => { base(); if (ranks) for (const q of [1, 10, 20, 30, 40]) note(String(q), px(S(q)), H - 8, 0.75); else for (const q of [0, 10, 20, 30]) note(`${q} min`, px(S(q)), H - 8, 0.75);
        if (!ranks && t[0] > 30) note(`stuck: ${t[0]} min ▶`, px(0.9), py(0.66 + 0.14), 0.95, '#ff9db1');
        if (view === 'plain') return;
        for (const [on, y, s] of [[true, 0.66, 'with a hint'], [false, 0.24, 'without']]) { const m = on ? (ranks ? ra : ma) : ranks ? rb : mb, x = px(clamp(S(m), 0.01, 0.99)); line([[x, py(y + 0.12)], [x, py(y - 0.12)]], '#fff', 3, 1); note(`${s}: ${ranks ? 'rank ' + m.toFixed(1) : m.toFixed(1) + ' min'}`, x, py(y + 0.12) - 9, 0.95); } };
      say(ranks ? `Average rank ${ra.toFixed(1)} with a hint, ${rb.toFixed(1)} without. Test on ranks: p ${fmtP(pr)}.` : `Average ${ma.toFixed(1)} minutes with a hint, ${mb.toFixed(1)} without. Test of averages: p ${fmtP(pm)}.`);
    };
  } });

page('did', { name: 'Difference in differences',
  kernel: 'A town opens bike lanes, and a year later more people cycle. But cycling may have grown everywhere. Find a similar town without new lanes, and measure how much cycling grew there over the same time. The lanes get credit only for the extra growth: the change in the lane town minus the change in the other town. The method works if the two towns would have changed alike without the lanes.',
  key: 'Each dot is one day’s count of cyclists. Pink days are in Elmton, which opens bike lanes halfway through, and teal days are in Ashby, which doesn’t. The white lines are averages before and after the lanes open. The dashed line is Elmton without the lanes, judged from Ashby’s change. The counts are made up.',
  beats: [['Elmton alone, before and after: too much credit.', ['Elmton only', 'Same trends', 20]], ['Against Ashby: only the extra growth counts.', ['Both towns', 'Same trends', 20]], ['Towns drifting apart: the answer goes wrong.', ['Both towns', 'Different trends', 20]]],
  doors: [['Why does a coin toss settle cause?', 'experiment'], ['What about a cause both things share?', 'dag'], ['When does a series change course?', 'change']],
  math: 'With average outcomes Ȳ for the treated (T) and comparison (C) groups before (0) and after (1), the difference-in-differences estimate is (Ȳ_T1 − Ȳ_T0) − (Ȳ_C1 − Ȳ_C0), the coefficient on the interaction in Y = β₀ + β₁·treated + β₂·after + δ·treated·after + ε. It is unbiased for δ under parallel trends: without the treatment, both groups’ averages would have changed by the same amount. Here both towns gain 0.03 cyclists a day each day, Elmton starts 40 higher, and with “different trends” Elmton gains 0.045 more each day, which adds about 0.045 × 350 ≈ 16 to the estimate. Card and Krueger (1994) is a classic study of this design; Angrist and Pischke (2009) give the standard treatment. Checking that the groups moved together before the change, and standard errors that allow for correlation within groups (Bertrand, Duflo and Mullainathan, 2004), are part of a careful analysis.',
  dot: 'One dot is one day in one town', steps: [
    { say: 'Each dot is one day’s count of cyclists in Elmton.', view: 'plain', do: ['Elmton only', 'Same trends', 20], next: 'Open the bike lanes', hint: 'Two years of days. Elmton opens bike lanes halfway through.' },
    { say: 'After the lanes open, more people cycle in Elmton.', do: ['Elmton only', 'Same trends', 20], next: 'Add a town without new lanes', get hint() { const t = V.did.test; return `Daily cyclists went from ${t?.eb} to ${t?.ea}, up ${t?.er}. But the lanes add only ${t?.T} a day here, so something else grew too.`; } },
    { say: 'Ashby has no new lanes, and cycling grew there too.', do: ['Both towns', 'Same trends', 20], next: 'Subtract the growth in Ashby', get hint() { const t = V.did.test; return `Ashby went from ${t?.ab} to ${t?.aa} cyclists a day, up ${t?.ar}, without new lanes.`; } },
    { say: 'Credit the lanes with the extra growth only.', do: ['Both towns', 'Same trends', 20], next: 'Let the towns drift apart', get hint() { const t = V.did.test; return `${t?.er} − ${t?.ar} = ${t?.est} cyclists a day. The lanes really add ${t?.T}.`; } },
    { say: 'If the towns were drifting apart anyway, the answer is wrong.', do: ['Both towns', 'Different trends', 20], next: 'Put the idea into words', get hint() { const t = V.did.test; return `Elmton was growing faster all along. The estimate is ${t?.est}, but the lanes add ${t?.T}. Check the time before the change: the towns should move together.`; } },
    { say: 'Credit a change with the extra growth over a similar place, if the two places moved alike before.', do: ['Both towns', 'Same trends', 20], hint: 'Move the slider to change what the lanes add. Before and after alone mixes the lanes with everything else that changed.' }],
  start() {
    const D = 700, z = arr(N, Z); let T = 20, both = false, apart = false, view = null; V.did.view = (v) => { view = v; };
    slider((v) => (v ? `Bike lanes add ${v} cyclists a day` : 'Bike lanes add nobody'), 0, 40, 10, T, (v) => { T = v; cur.draw(); });
    choose(['Elmton only', 'Both towns'], 'Elmton only', (t) => { both = t !== 'Elmton only'; }); choose(['Same trends', 'Different trends'], 'Same trends', (t) => { apart = t !== 'Same trends'; });
    const SY = (v) => (v - 50) / 210;
    return () => {
      const day = (i) => i % D, elm = (i) => i < D, y = arr(N, (i) => { const d = day(i); return Math.round((elm(i) ? 140 + (apart ? 0.075 : 0.03) * d + (d >= D / 2 ? T : 0) : 100 + 0.03 * d) + 12 * z[i]); });
      const avg = (e, after) => mean(arr(N, (i) => i).filter((i) => elm(i) === e && day(i) >= D / 2 === after).map((i) => y[i]));
      const eb = avg(true, false), ea = avg(true, true), ab = avg(false, false), aa = avg(false, true), r1 = (v) => Math.round(v * 10) / 10, er = r1(ea - eb), ar = r1(aa - ab), est = r1(er - ar);
      V.did.test = { T, apart, eb: r1(eb).toFixed(1), ea: r1(ea).toFixed(1), ab: r1(ab).toFixed(1), aa: r1(aa).toFixed(1), er: er.toFixed(1), ar: ar.toFixed(1), est: minus(est.toFixed(1)), estv: est, erv: er };
      zoomT = 1.0; for (let i = 0; i < N; i++) put(i, 0.04 + (0.92 * day(i)) / D, clamp(SY(y[i]), 0.01, 0.99), view === 'plain' ? (elm(i) ? CREAM : mix(CREAM, DARK, 0.9)) : elm(i) ? ROSE : both ? TEAL : mix(TEAL, DARK, 0.85));
      over = () => { ends('two years ago', 'today', 'more cyclists'); const X = (d) => px(0.04 + (0.92 * d) / D); line([[X(D / 2), 30], [X(D / 2), H - 26]], '#f6eef3', 1.2, 0.5); note('lanes open', X(D / 2), 22, 0.85); if (view === 'plain') return;
        const seg = (v, after, c, w = 3) => bold([[X(after ? D / 2 : 0), py(SY(v))], [X(after ? D : D / 2), py(SY(v))]], c, w); seg(eb, false, '#fff'); seg(ea, true, '#fff');
        if (both) { seg(ab, false, '#fff'); seg(aa, true, '#fff'); g.setLineDash([7, 6]); line([[X(D / 2), py(SY(eb + aa - ab))], [X(D), py(SY(eb + aa - ab))]], '#fff', 2, 0.9); g.setLineDash([]); note(`without lanes: ${(eb + aa - ab).toFixed(1)}`, X(0.8 * D), py(SY(eb + aa - ab)) + 18, 0.9); } };
      say(both ? `Elmton up ${er.toFixed(1)}, Ashby up ${ar.toFixed(1)}: the lanes get ${minus(est.toFixed(1))} cyclists a day. Truth: ${T}.` : `Elmton: ${r1(eb).toFixed(1)} cyclists a day before the lanes, ${r1(ea).toFixed(1)} after.`);
    };
  } });

page('poisreg', { name: 'Poisson regression',
  kernel: 'Some outcomes are counts: crashes at a street corner, calls to a help line, goals in a game. Counts can’t go below zero, and busier places vary more. A straight line ignores both and can predict fewer than zero crashes. Poisson regression fits the logarithm of the average count, so each extra step of traffic multiplies the expected count, and the spread grows with the average, as counts do.',
  key: 'Each dot is one street corner. Dots farther right carry more traffic, in thousands of cars a day, and dots higher up had more crashes in a year; counts are whole numbers, so dots sit in rows. The white line or curve is the fitted average. In the last view, the band shows where at least 95 in 100 counts should fall. The corners are made up.',
  beats: [['A straight line: fewer than zero crashes on quiet corners.', ['Straight line']], ['A Poisson curve: each extra 1,000 cars multiplies the average.', ['Poisson curve']], ['Counts vary more where the average is higher.', ['Curve and spread']]],
  doors: [['Where do counts of rare events come from?', 'poisson'], ['How do you predict a yes or no?', 'logit'], ['What does the best line tell you?', 'linreg']],
  math: 'Poisson regression assumes Yᵢ ~ Poisson(μᵢ) with log μᵢ = β₀ + β₁xᵢ, so e^β₁ is the rate ratio for one unit of x, and Var(Yᵢ) = μᵢ. It is a generalized linear model (Nelder and Wedderburn, 1972), fit here by Newton’s method (iteratively reweighted least squares) on the 1,400 corners. The counts are drawn with log μ = −1.6 + 0.19·x for x in thousands of cars, a rate ratio of e^0.19 ≈ 1.21. The band runs from the 2.5% to the 97.5% point of a Poisson count with the fitted average. When counts vary more than their average (overdispersion), a negative binomial model or robust standard errors are used instead (Cameron and Trivedi, 2013); a varying exposure, such as different traffic periods, enters as an offset, log of the exposure.',
  dot: 'One dot is one street corner', steps: [
    { say: 'Each dot is one street corner: traffic across, crashes up.', view: 'plain', do: ['Straight line'], next: 'Fit a straight line', hint: 'Crash counts are whole numbers, so the dots sit in rows.' },
    { say: 'A straight line predicts fewer than zero crashes on quiet corners.', do: ['Straight line'], next: 'Fit a Poisson curve', get hint() { const t = V.poisreg.test; return `With no traffic, the line predicts ${t?.b0} crashes a year. At 20,000 cars a day it predicts ${t?.lhi}, below the ${t?.top} that the busiest corners average.`; } },
    { say: 'Poisson regression fits a curve that never drops below zero.', do: ['Poisson curve'], next: 'Show the spread', get hint() { const t = V.poisreg.test; return `Each extra 1,000 cars a day multiplies the average by ${t?.rr}. A corner with 1,000 cars a day averages ${t?.lo} crashes a year; one with 20,000 averages ${t?.hi}.`; } },
    { say: 'Busier corners vary more, as counts do.', do: ['Curve and spread'], next: 'Put the idea into words', get hint() { const t = V.poisreg.test; return `On the quietest corners, at least 95 in 100 counts should be 0 to ${t?.qhi}; on the busiest, ${t?.blo} to ${t?.bhi}. Here ${t?.inside}% of corners fall inside the band.`; } },
    { say: 'For counts, model the logarithm of the average. Steps then multiply, and the spread grows with the average.', do: ['Curve and spread'], hint: 'When counts vary even more than a Poisson count allows, a negative binomial model widens the band.' }],
  start() {
    let x, y, k = 'Straight line', view = null; V.poisreg.view = (v) => { view = v; };
    const make = () => { x = arr(N, () => 20 * U()); y = x.map((v) => poisDraw(Math.exp(-1.6 + 0.19 * v))); }; make();
    /* Newton steps for log μ = a + b·x. */
    const fitP = () => { let a = Math.log(mean(y)), b = 0; for (let it = 0; it < 30; it++) { let g0 = 0, g1 = 0, h00 = 0, h01 = 0, h11 = 0; for (let i = 0; i < N; i++) { const m = Math.exp(a + b * x[i]), r = y[i] - m; g0 += r; g1 += r * x[i]; h00 += m; h01 += m * x[i]; h11 += m * x[i] * x[i]; } const det = h00 * h11 - h01 * h01, da = (h11 * g0 - h01 * g1) / det, db = (h00 * g1 - h01 * g0) / det; a += da; b += db; if (Math.abs(da) + Math.abs(db) < 1e-10) break; } return [a, b]; };
    choose(['Straight line', 'Poisson curve', 'Curve and spread'], k, (t) => { k = t; }); btn('New corners', () => { make(); cur.draw(); });
    const jx = arr(N, () => U() - 0.5), SY = (c) => (c + 0.5) / 22, SX = (v) => 0.04 + (0.92 * v) / 20;
    return () => {
      const [a, b] = fitP(), b1 = slope(x, y), b0 = mean(y) - b1 * mean(x), mu = (v) => Math.exp(a + b * v), top = mean(y.filter((_, i) => x[i] > 19)), inside = y.filter((c, i) => c >= poisQ(mu(x[i]), 0.025) && c <= poisQ(mu(x[i]), 0.975)).length;
      V.poisreg.test = { k, b0: minus(b0.toFixed(1)), b0v: b0, lhi: (b0 + 20 * b1).toFixed(1), lhiv: b0 + 20 * b1, top: top.toFixed(1), topv: top, rr: Math.exp(b).toFixed(2), rrv: Math.exp(b), a, b, lo: mu(1).toFixed(1), hi: mu(20).toFixed(1), qhi: poisQ(mu(0), 0.975), blo: poisQ(mu(20), 0.025), bhi: poisQ(mu(20), 0.975), inside: Math.round((100 * inside) / N) };
      zoomT = 0.95; for (let i = 0; i < N; i++) put(i, SX(x[i]), clamp(SY(y[i] + 0.25 * jx[i]), 0.005, 0.995), view === 'plain' ? CREAM : ramp(y[i] / 14));
      over = () => { ends('0 cars', '20,000 cars a day', 'more crashes'); for (const v of [5, 10]) note(`${v},000`, px(SX(v)), H - 8, 0.7); if (view === 'plain') return;
        const xs = arr(81, (j) => j / 4);
        if (k === 'Curve and spread') { g.globalAlpha = 0.16; g.fillStyle = '#f6eef3'; g.beginPath(); xs.forEach((v, j) => (j ? g.lineTo : g.moveTo).call(g, px(SX(v)), py(SY(poisQ(mu(v), 0.975) + 0.5)))); [...xs].reverse().forEach((v) => g.lineTo(px(SX(v)), py(SY(Math.max(0, poisQ(mu(v), 0.025) - 0.5))))); g.closePath(); g.fill(); }
        if (k === 'Straight line') { bold([[px(SX(0)), py(SY(b0))], [px(SX(20)), py(SY(b0 + 20 * b1))]], '#fff', 2.4); if (b0 < 0) note(`line at 0 cars: ${b0.toFixed(1)}`, px(SX(5)), py(SY(6)), 0.95, '#ff9db1'); }
        else bold(xs.map((v) => [px(SX(v)), py(SY(mu(v)))]), '#fff', 2.4); };
      say(k === 'Straight line' ? `Straight line: ${b1.toFixed(2)} more crashes a year for each 1,000 cars; ${minus(b0.toFixed(1))} with no traffic.` : `Poisson curve: each 1,000 cars multiplies the average by ${Math.exp(b).toFixed(2)}.`);
    };
  } });

page('lasso', { name: 'Ridge and lasso',
  kernel: 'A model that predicts a house’s price from 20 measurements gives every measurement a weight, even the useless ones, which then pick up luck. A penalty on big weights helps. Ridge pulls the weights as a whole toward zero, smoothly, though a single weight can grow for a while when measurements overlap. Lasso pulls them in too, but sets weak weights to exactly zero, usually one by one, leaving a shorter list of measurements. The penalty’s strength is chosen by cross-validation: testing on houses held back while fitting.',
  key: 'Each dot is one measurement’s weight in one fit: 20 measurements in each of 70 fits. Dots farther right come from fits with a stronger penalty, and dots farther from the middle line have bigger weights, in thousands of dollars per usual spread of the measurement. Pink dots are the 3 measurements that really matter, and teal dots the 17 that don’t. The white line marks the fit chosen with the slider. The houses are made up.',
  beats: [['No penalty: useless measurements get weights too.', ['Ridge', 0]], ['Ridge: the weights pull in, none reaches zero.', ['Ridge', 40]], ['Lasso: weak weights drop to exactly zero.', ['Lasso', 40]]],
  doors: [['Why does a perfect fit fail?', 'overfit'], ['How do you test on unseen data?', 'cv'], ['Why does pulling toward the middle help?', 'shrink']],
  math: 'With the 20 measurements standardized and the price centered, least squares minimizes (1/2n)‖y − Xβ‖². Ridge (Hoerl and Kennard, 1970) adds (λ/2)‖β‖₂², with solution β = (XᵀX/n + λI)⁻¹Xᵀy/n, which shrinks the length ‖β‖₂ steadily but sets no weight to zero; with correlated measurements a single weight can grow before it shrinks. Lasso (Tibshirani, 1996) adds λ‖β‖₁; its corners make some weights exactly zero, and it is fit here by coordinate descent, each step soft-thresholding one weight (Friedman, Hastie and Tibshirani, 2010). Here n = 60 houses, the price is 30·x₁ + 20·x₂ − 20·x₃ plus a random part with a spread of 25 (thousands of dollars), the other 17 measurements are unrelated, and the penalty is chosen by five-fold cross-validation on the 60 houses; 400 more houses, unused in the choice, report the miss. Ridge λ runs from 0 to 4 and lasso λ from 0 to the smallest value that zeroes every weight, both growing with the square of the slider. Penalties bias the weights toward zero in exchange for less variance; lasso can pick wrongly among strongly correlated measurements, where the elastic net (Zou and Hastie, 2005) mixes the two penalties.',
  dot: 'One dot is one weight in one fit', steps: [
    { say: 'Each dot is one weight. Each column is one fit.', view: 'plain', do: ['Ridge', 0], next: 'Mark the useful measurements', hint: 'Twenty measurements predict the prices of 60 houses. Each gets a weight: how much the price moves with that measurement. Each column of 20 dots is one fit, and moving right, a penalty on big weights grows.' },
    { say: 'With no penalty, useless measurements get weights too.', do: ['Ridge', 0], next: 'Turn up a ridge penalty', get hint() { return `Only 3 measurements matter, in pink. By luck, the 17 others get weights as big as ${V.lasso.test?.junk0} thousand dollars.`; } },
    { say: 'Ridge pulls the weights toward zero, but none reaches it.', do: ['Ridge', 40], next: 'Switch to lasso', get hint() { const t = V.lasso.test; return `At this penalty, the largest useless weight is ${t?.junk} thousand dollars, and ${t?.zeros ? `${t.zeros} weights are` : 'no weight is'} exactly zero. A weight can grow for a while before it shrinks, because the measurements overlap a little by chance.`; } },
    { say: 'Lasso sets weak weights to exactly zero, usually one by one.', do: ['Lasso', 40], next: 'Pick the penalty with a test', get hint() { const t = V.lasso.test; return `At this penalty, ${t?.zeroJunk} of the 17 useless weights are exactly zero, and ${t?.kept} of the 3 useful ones remain.`; } },
    { say: 'Cross-validation on the 60 houses picks the penalty.', do: ['Lasso', 'Choose by cross-validation'], next: 'Put the idea into words', get hint() { const t = V.lasso.test; return `Each fifth of the houses takes a turn as test houses, and this penalty misses least. On 400 new houses, used only now, it misses by ${t?.bestMiss} thousand dollars on average, ${+t?.bestMiss <= +t?.miss0 ? 'better than' : 'against'} ${t?.miss0} with no penalty. Here ${t?.zeroJunk} of the 17 useless weights are zero.`; } },
    { say: 'The right penalty trades a little bias for steadier predictions. Lasso also drops measurements that don’t help.', do: ['Lasso', 40], hint: 'Too strong a penalty hurts, as the ridge step showed, so test the strength. Ridge suits many small, real contributions. Lasso suits a few strong ones among many that don’t matter.' }],
  start() {
    const n = 60, P = 20, J = 70, M = 400; let X, y, Xt, yt, paths, k = 'Ridge', j = 0, view = null; V.lasso.view = (v) => { view = v; };
    const make = () => {
      const raw = arr(n + M, () => arr(P, Z)), price = raw.map((r) => 30 * r[0] + 20 * r[1] - 20 * r[2] + 25 * Z());
      const mu = arr(P, (c) => mean(raw.slice(0, n).map((r) => r[c]))), sd = arr(P, (c) => Math.sqrt(mean(raw.slice(0, n).map((r) => (r[c] - mu[c]) ** 2)))), ym = mean(price.slice(0, n));
      const st = (r) => r.map((v, c) => (v - mu[c]) / sd[c]); X = raw.slice(0, n).map(st); y = price.slice(0, n).map((v) => v - ym); Xt = raw.slice(n).map(st); yt = price.slice(n).map((v) => v - ym);
      const moments = (I) => [arr(P, (c) => I.reduce((s, i) => s + X[i][c] * y[i], 0) / I.length), arr(P, (a) => arr(P, (b) => I.reduce((s, i) => s + X[i][a] * X[i][b], 0) / I.length))];
      const [Xy0] = moments(arr(n, (i) => i)), lmax = Math.max(...Xy0.map(Math.abs));
      const lam = { Ridge: arr(J, (q) => 4 * (q / (J - 1)) ** 2), Lasso: arr(J, (q) => lmax * (q / (J - 1)) ** 2) };
      /* Both paths for the houses in I: ridge by its formula, lasso by coordinate descent from the strongest penalty down, each fit starting from the last. */
      const fitAll = (I) => { const [Xy, XX] = moments(I);
        const ridge = lam.Ridge.map((l) => { const inv = invert(XX.map((row, a) => row.map((v, b) => v + (a === b ? l : 0)))); return inv.map((row) => row.reduce((s, v, b) => s + v * Xy[b], 0)); });
        const lasso = new Array(J); let w = arr(P, () => 0);
        for (let q = J - 1; q >= 0; q--) { const l = lam.Lasso[q]; for (let sweep = 0; sweep < 2000; sweep++) { let ch = 0; for (let c = 0; c < P; c++) { let rho = Xy[c]; for (let e = 0; e < P; e++) if (e !== c) rho -= XX[c][e] * w[e]; const nw = Math.sign(rho) * Math.max(0, Math.abs(rho) - l) / XX[c][c]; ch = Math.max(ch, Math.abs(nw - w[c])); w[c] = nw; } if (ch < 1e-9) break; } lasso[q] = w.slice(); }
        return { Ridge: ridge, Lasso: lasso }; };
      const all = fitAll(arr(n, (i) => i)), pred = (r, b) => r.reduce((s, v, c) => s + v * b[c], 0), miss = (b) => mean(Xt.map((r, i) => Math.abs(pred(r, b) - yt[i])));
      /* Five-fold cross-validation on the 60 training houses picks the penalty; the 400 new houses only report how it does. */
      const cvm = { Ridge: arr(J, () => 0), Lasso: arr(J, () => 0) };
      for (let f = 0; f < 5; f++) { const tr = arr(n, (i) => i).filter((i) => i % 5 !== f), te = arr(n, (i) => i).filter((i) => i % 5 === f), fit = fitAll(tr); for (const k2 of ['Ridge', 'Lasso']) fit[k2].forEach((b, q) => { cvm[k2][q] += mean(te.map((i) => Math.abs(pred(X[i], b) - y[i]))) / 5; }); }
      paths = { lam, Ridge: all.Ridge, Lasso: all.Lasso, missR: all.Ridge.map(miss), missL: all.Lasso.map(miss), cvR: cvm.Ridge, cvL: cvm.Lasso };
    }; make();
    const sl = slider((v) => (v ? `Penalty: ${paths.lam[k][v].toFixed(2)}` : 'No penalty'), 0, J - 1, 1, j, (v) => { j = v; cur.draw(); });
    choose(['Ridge', 'Lasso'], k, (t) => { k = t; sl.show(); }); btn('New houses', () => { make(); sl.show(); cur.draw(); }); btn('Choose by cross-validation', () => { const m = k === 'Ridge' ? paths.cvR : paths.cvL; j = m.indexOf(Math.min(...m)); sl.quiet(j); cur.draw(); });
    const SY = (w) => 0.5 + w / 84;
    return () => {
      const B = paths[k], b = B[j], m = k === 'Ridge' ? paths.missR : paths.missL, cv = k === 'Ridge' ? paths.cvR : paths.cvL, best = cv.indexOf(Math.min(...cv)), zero = (v) => Math.abs(v) < 1e-9;
      V.lasso.test = { k, j, junk0: Math.max(...B[0].slice(3).map(Math.abs)).toFixed(1), junk: Math.max(...b.slice(3).map(Math.abs)).toFixed(1), zeros: b.filter(zero).length, zeroJunk: b.slice(3).filter(zero).length, kept: b.slice(0, 3).filter((v) => !zero(v)).length, best, bestMiss: m[best].toFixed(1), miss0: m[0].toFixed(1), newBest: m.indexOf(Math.min(...m)), path: B.map((r) => r.slice()), missv: m.slice() };
      zoomT = 1.15; for (let i = 0; i < N; i++) { const q = Math.floor(i / P), c = i % P; put(i, 0.04 + (0.92 * q) / (J - 1), clamp(SY(B[q][c]), 0.01, 0.99), view === 'plain' ? CREAM : c < 3 ? ROSE : TEAL); }
      over = () => { ends('no penalty', 'strong penalty', 'bigger weight', 'bigger negative weight'); line([[px(0), py(0.5)], [px(1), py(0.5)]], '#f6eef3', 1, 0.35); if (view === 'plain') return; const x = px(0.04 + (0.92 * j) / (J - 1)); line([[x, 30], [x, H - 26]], '#fff', 2, 0.85); };
      say(`${k}${j ? `, penalty ${paths.lam[k][j].toFixed(2)}` : ', no penalty'}: ${V.lasso.test.zeros} of 20 weights are zero. Average miss on 400 new houses: ${m[j].toFixed(1)} thousand dollars.`);
    };
  } });
