// How sure can I be? Estimation and testing. Uses the helpers in pages1.js.

page('se', { name: 'Standard error',
  kernel: 'Ask one person how long they slept, and the answer could be far from average. Ask 16 people and average the answers, and you’ll usually be close. The standard error is the typical distance between your average and the average for all people. To cut that distance in half, you have to ask four times as many people.',
  key: 'Each dot is one survey’s average. Dots farther to the right are surveys with longer average sleep. The line marks the average for all people, and the bar shows the typical distance from the line. The surveys are made up.',
  beats: [['Ask 1 person. The answer is typically off by about 72 minutes.', 0], ['Ask 4 people. The average is typically off by about 36 minutes.', 1], ['Ask 16 people. The average is typically off by about 18 minutes.', 2]],
  doors: [['How do you turn this distance into a range?', 'interval'], ['How much do single values differ?', 'sd'], ['What if you have only one survey?', 'boot']],
  math: 'The standard error of a mean of n independent observations is σ/√n, estimated by s/√n. The standard deviation σ describes how much people differ, and does not shrink with more data. The standard error describes how much averages differ, and does. For a bell curve, about 68% of averages fall within one standard error of the true mean, and about 95% within two. Like σ, the standard error is a root-mean-square distance; averages miss the true mean by about 0.8 standard errors on average.',
  dot: 'One dot is one survey’s average', steps: [
    { say: 'Each dot is one person’s sleep last night.', dot: 'One dot is one person', do: 0, next: 'Ask 4 people per survey', hint: 'The bar shows the typical distance from the average, which is 72 minutes.' },
    { say: 'Now each dot averages 4 people. The pile is half as wide.', do: 1, next: 'Ask 16 people per survey', hint: 'A survey of 4 people is typically off by 36 minutes.' },
    { say: 'Average 16 people, and the pile is half as wide again.', do: 2, next: 'Ask 64 people per survey', hint: 'A survey of 16 people is typically off by 18 minutes.' },
    { say: 'Ask four times as many people, and the typical mistake, called the standard error, is cut in half.', do: 3, hint: 'A survey of 64 people is typically off by 9 minutes. Move the slider to compare.' }],
  start() {
    const L = [1, 4, 16, 64]; let n = 64; slider((k) => `People in each survey: ${L[k]}`, 0, 3, 1, 3, (k) => { n = L[k]; cur.draw(); }); const S = (h) => (h - 3) / 8;
    return () => { const se = 1.2 / Math.sqrt(n), v = NZ.map((q) => S(7 + se * q)), h = stack(v, (i) => ramp(0.5 + NZ[i] / 5)); V.se.test = { n, off: Math.round(se * 60) }; over = () => { base(); edges(h); for (const t of [3, 5, 7, 9, 11]) note(`${t} hr`, px(S(t)), H - 8, 0.75); if (!guiding && n < 64) curve(bell(S(7), se / 8), h); line([[px(S(7)), 40], [px(S(7)), H - 26]], '#f6eef3', 1.5, 0.6); line([[px(S(7 - se)), 34], [px(S(7 + se)), 34]], '#fff', 5, 1); note(`typically within ${Math.round(se * 60)} minutes`, px(S(7)), 22); }; say(n === 1 ? `Typical distance from the average for all people: ${Math.round(se * 60)} minutes.` : `A survey of ${n} people is typically off by ${Math.round(se * 60)} minutes.`); };
  } });

page('pvalue', { name: 'P-value',
  kernel: 'Your friend flips a coin 20 times and gets 15 heads. Is something wrong with the coin? Suppose the coin is fair; statisticians call that starting assumption the null hypothesis. Imagine many people flipping fair coins, and count how many get a result at least as uneven as 15 heads. If very few people do, luck alone is a poor explanation. The share of people who do is the p-value. In the news, a small p-value is often called statistically significant.',
  key: 'Each dot is one imaginary person who flipped a fair coin 20 times. Dots farther to the right got more heads. Pink people got a result at least as uneven as your friend’s result, with either too many heads or too few. The flips are simulated.',
  beats: [['Your friend gets 12 heads. About half of the people with fair coins get a result at least that uneven, so 12 heads is not surprising.', 12], ['Your friend gets 15 heads. Only about 4 in 100 people with fair coins get a result at least that uneven.', 15], ['Your friend gets 18 heads. Almost nobody with a fair coin gets a result at least that uneven.', 18]],
  doors: [['What if you run many tests?', 'multi'], ['How do you compare two groups?', 'compare'], ['What should you believe afterward?', 'bayesthm'], ['Is a real difference a big one?', 'effect']],
  math: 'The p-value is P(a result at least as extreme as the one observed | the null hypothesis is true). For 15 heads in 20 flips, both tails together give 0.041. The American Statistical Association’s 2016 statement stresses that a p-value is not the probability that the hypothesis is true, and does not measure the size or importance of a result. The usual cutoff of 0.05 is a convention.',
  dot: 'One dot is one person with a fair coin', steps: [
    { say: 'Your friend flips 15 heads in 20. Is the coin unfair?', do: 15, view: 'one', show: 1, dot: 'The dot is your friend', next: 'Ask 1,400 people to flip fair coins', hint: 'A fair coin should give about 10 heads. But luck could give more.' },
    { say: 'All of these coins are fair. Most people get about 10 heads.', do: 15, view: 'plain', next: 'Find results as uneven as your friend’s', hint: 'Each dot is one person who flipped a fair coin 20 times.' },
    { say: 'Only about 4 in 100 people got a result that uneven.', do: 15, next: 'See what the number means', hint: 'The pink people got 15 or more heads, or 5 or fewer heads.' },
    { say: 'A p-value is how often luck alone would give a result at least as extreme as this one.', do: 15, hint: 'A p-value is not the chance that the coin is fair. Move the slider to change your friend’s result.' }],
  start() {
    let k = 15, view = null; V.pvalue.view = (v) => { view = v; }; slider((v) => `Your friend’s heads in 20 flips: ${v}`, 10, 20, 1, k, (v) => { k = v; cur.draw(); }); const w = binom(20, 0.5), f = pickBy(w), n = arr(N, (i) => f(EV[i])), S = (h) => 0.02 + (h / 20) * 0.96;
    return () => { const far = Math.abs(k - 10), p = w.reduce((s, q, i) => s + (Math.abs(i - 10) >= far ? q : 0), 0); V.pvalue.test = { k, p };
      if (view === 'one') { for (let i = 0; i < N; i++) put(i, S(k), 0.02, ROSE); } else stack(n.map((v, i) => S(v + 0.6 * (EV2[i] - 0.5))), (i) => (view !== 'plain' && Math.abs(n[i] - 10) >= far ? ROSE : TEAL));
      over = () => { base(); for (const h of [0, 5, 10, 15, 20]) note(h === 20 ? '20 heads' : String(h), px(S(h)), H - 8, 0.75); if (view !== 'one') upright(S(k - 0.5), 'your friend', 60); else note('your friend', px(S(k)), H - 58); }; say(`P-value: ${p < 0.001 ? 'less than 0.001' : p > 0.999 ? '1' : p.toFixed(p < 0.01 ? 3 : 2)}. With fair coins, ${p >= 0.01 ? `about ${Math.round(p * 100)} in 100` : `about 1 in ${many(Number((1 / p).toPrecision(2)))}`} people get a result this uneven.`); };
  } });

page('power', { name: 'Statistical power',
  kernel: 'Suppose a new pillow really does add 20 minutes of sleep. A small study can still miss the improvement, because some people sleep much longer than others, with or without the pillow. Power is the chance that a study finds a difference that’s really there. Bigger studies have more power.',
  key: 'Each dot is one study of the same pillow. Dots farther to the right are studies that measured a bigger improvement. Studies to the right of the line passed the usual cutoff. Pink studies didn’t, so those studies missed a real improvement. The pillow is made up.',
  beats: [['With 25 people in each group, about 7 in 10 studies miss the improvement.', 0], ['With 50 people in each group, about half of the studies find the improvement.', 1], ['With 100 people in each group, about 8 in 10 studies find the improvement.', 2]],
  doors: [['What does the usual cutoff mean?', 'pvalue'], ['How far off is an average, usually?', 'se'], ['What if you test many things?', 'multi']],
  math: 'Power = P(reject the null hypothesis | the alternative is true) = 1 − β. Here the true difference is 0.4 standard deviations and the test is two-sided at the 0.05 level, so power ≈ Φ(0.4·√(n/2) − 1.96) with n people per group. That gives about 29%, 52%, 81%, and 98% for n = 25, 50, 100, and 200. An underpowered study that does succeed tends to exaggerate the difference.',
  dot: 'One dot is one study of the same pillow', steps: [
    { say: 'The pillow adds 20 minutes of sleep. Each dot is one study.', do: 0, view: 'plain', next: 'Mark which studies pass the usual cutoff', hint: 'The pillow really works. Every study tested the same pillow on different people, so the results differ.' },
    { say: 'Pink studies missed the improvement. Those results could easily be luck.', do: 0, next: 'Put twice as many people in each study', hint: 'Only studies to the right of the line pass the usual cutoff. With 25 people in each group, most studies miss.' },
    { say: 'With 50 people per group, about half of the studies succeed.', do: 1, next: 'Double the number of people again', hint: 'The pile got narrower, and a smaller improvement is now enough to pass.' },
    { say: 'Power is the chance that a study finds a difference that’s really there. Small studies often miss.', do: 2, hint: 'With 100 people per group, about 8 in 10 studies succeed. “We found nothing” may only mean the study was too small.' }],
  start() {
    const L = [25, 50, 100, 200]; let n = 100, view = null; V.power.view = (v) => { view = v; }; slider((k) => `People in each group: ${L[k]}`, 0, 3, 1, 2, (k) => { n = L[k]; cur.draw(); }); const S = (m) => (m + 28) / 96;
    return () => { const se = 50 * Math.sqrt(2 / n), v = NZ.map((q) => 20 + se * q), cut = 1.96 * se, hit = v.filter((x) => x > cut).length; stack(v.map(S), (i) => (view === 'plain' ? CREAM : v[i] > cut ? TEAL : ROSE)); V.power.test = { n, p: hit / N };
      over = () => { base(); for (const m of [-20, 0, 20, 40, 60]) note(m === 60 ? '60 min' : minus(m), px(S(m)), H - 8, 0.75); if (view !== 'plain') upright(S(cut), 'passes the cutoff →'); else upright(S(20), 'the truth: 20 minutes'); }; say(`${Math.round((100 * hit) / N)} in 100 studies found the improvement.`); };
  } });

page('boot', { name: 'Bootstrap',
  kernel: 'You have 40 commute times and an average, but no money for another survey. How far off could the average be? Let your one survey stand in for everyone. Pick 40 times from your own list, allowing repeats, and average the picks. Do that 1,400 times. The spread of those averages shows how far off your own average could be.',
  key: 'First, each dot is one person’s commute. After that, each dot is the average of 40 picks from the same list, with repeats allowed. The white bar holds the middle 95% of the dots. The commutes are made up.',
  beats: [['Use the average. The new averages gather around the average of your own list.', 'Average'], ['Use the middle value instead: the commute with half of the list below and half above. The same trick works for the middle value and many other numbers.', 'Middle value'], ['Start with 40 different people. The range changes, because the bootstrap can learn only from the people you asked.', 'New survey']],
  doors: [['Is there a formula for the average?', 'se'], ['What does a range like this promise?', 'interval'], ['Does your data look like everyone?', 'empirical']],
  math: 'Efron (1979). Draw B samples of size n with replacement from the data, compute the statistic on each, and use the spread of the results as an estimate of its sampling variability. The method replaces the unknown distribution F with the empirical distribution F̂ₙ. It works for many statistics but fails for some, such as the maximum, and it can’t fix a biased sample. The simple middle-95% range tends to be a little too narrow for small or skewed samples; refinements such as BCa intervals correct for this.',
  dot: 'One dot is the average of 40 picks', steps: [
    { say: 'You asked 40 people about their commute. How sure is the average?', dot: 'One dot is one person’s commute', view: 'data', show: 40, next: 'Pick 40 again from the same list', get hint() { return `The average is ${V.boot.test?.avg} minutes. Another survey would help, but you have only this one.`; } },
    { say: 'Some people got picked twice or more. Others were left out.', dot: 'One dot is one pick', view: 'again', show: 40, next: 'Do this 1,400 times', get hint() { const t = V.boot.test; return t?.avg === t?.re ? `Repeats are allowed. This time the average rounds to the same ${t?.avg} minutes, but the people in it differ.` : `Repeats are allowed, so the average changed from ${t?.avg} to ${t?.re} minutes.`; } },
    { say: 'Now each dot is the average of 40 picks.', view: 'pile', do: 'Average', next: 'Mark the middle 95%', hint: 'All 1,400 averages came from the same 40 people.' },
    { say: 'Picking again from your own data shows how much your answer could have changed. This trick is the bootstrap.', do: 'Average', get hint() { return `The middle 95% of the averages runs from ${V.boot.test?.lo} to ${V.boot.test?.hi} minutes. Try the middle value, too.`; } }],
  start() {
    let k = 'Average', view = null, d, ix; V.boot.view = (v) => { view = v; };
    const survey = () => { d = arr(40, () => Math.min(85, 10 + 14 * Math.exp(0.7 * Z()))); ix = arr(N * 40, () => Math.floor(40 * U())); }; survey();
    choose(['Average', 'Middle value'], k, (t) => { k = t; }); btn('New survey', () => { survey(); cur.draw(); });
    const S = (m) => m / 90, T = (m) => (m - 12) / 32;
    return () => {
      const f = k === 'Average' ? mean : (a) => { const s = [...a].sort((p, q) => p - q); return (s[19] + s[20]) / 2; }, v = arr(N, (i) => f(arr(40, (j) => d[ix[i * 40 + j]]))), s = [...v].sort((a, b) => a - b), lo = s[35], hi = s[N - 36], own1 = f(d); V.boot.test = { avg: Math.round(mean(d)), re: Math.round(mean(arr(40, (j) => d[ix[j]]))), lo: Math.round(lo), hi: Math.round(hi), k };
      if (view === 'data' || view === 'again') {
        const a = view === 'data' ? d : arr(40, (j) => d[ix[j]]), row = [], rows = []; zoomT = 2.2; for (const i of arr(40, (j) => j).sort((p, q) => a[p] - a[q])) { let r = 0; while (rows[r] != null && px(S(a[i])) - rows[r] < 11) r++; rows[r] = px(S(a[i])); row[i] = r; }
        for (let i = 0; i < N; i++) { const j = i % 40; TX[i] = px(S(a[j])); TY[i] = H - 34 - row[j] * 12; TC.set(view === 'data' ? TEAL : ROSE, i * 3); }
        over = () => { base(); for (const m of [0, 30, 60, 90]) note(m === 90 ? '90 min' : String(m), px(S(m)), H - 8, 0.75); upright(S(mean(a)), `average ${Math.round(mean(a))}`, 40); }; return;
      }
      const h = stack(v.map(T), (i) => ramp(0.5 + (v[i] - own1) / 14)); over = () => { base(); edges(h); for (const m of [12, 20, 28, 36, 44]) note(m === 44 ? '44 min' : String(m), px(T(m)), H - 8, 0.75); if (view !== 'pile') { line([[px(T(lo)), 34], [px(T(hi)), 34]], '#fff', 5, 1); note(`${Math.round(lo)} to ${Math.round(hi)} minutes`, px(T((lo + hi) / 2)), 22); } }; say(`${k} of your own list: ${own1.toFixed(0)} minutes. Middle 95% of the dots: ${Math.round(lo)} to ${Math.round(hi)} minutes.`);
    };
  } });

page('multi', { name: 'Multiple comparisons',
  kernel: 'Test one useless vitamin, and you’ll probably find nothing. Test twenty useless vitamins, and there’s a good chance that at least one will look like it works, by luck alone. So when someone reports one surprising result, ask how many things that person tested.',
  key: 'Each row is one scientist, and each dot is one test of a vitamin that does nothing. Pink dots are false alarms: useless vitamins that looked like they worked. Dark dots are tests not run yet. The tests are made up.',
  beats: [['One test per scientist. False alarms are uncommon.', [1, 'Usual evidence']], ['Twenty tests per scientist. Most scientists have at least one false alarm.', [20, 'Usual evidence']], ['Ask for much stronger evidence when you run many tests. The false alarms nearly disappear.', [20, 'Stronger evidence']]],
  doors: [['How many of your discoveries are false?', 'fdr'], ['Can you compare every group at once?', 'anova'], ['How often do studies miss something real?', 'power']],
  math: 'With m independent tests at level 0.05 and nothing to find, P(at least one false alarm) = 1 − 0.95ᵐ, which is about 64% for m = 20. The Bonferroni correction tests each at 0.05/m, and holds the chance of any false alarm at or below 5% whether or not the tests are independent. The price is lower power.',
  dot: 'One dot is one test of a useless vitamin', steps: [
    { say: 'None of these vitamins work. Each scientist tests one.', do: [1, 'Usual evidence'], next: 'Test 20 vitamins each', hint: 'Each row is one scientist. A pink dot is a false alarm: a useless vitamin that looked useful by luck.' },
    { say: 'After 20 tests each, most scientists have a false alarm.', do: [20, 'Usual evidence'], next: 'Ask for stronger evidence', hint: 'Rows with a pink line have at least one false alarm. Each single test had only a 5% chance.' },
    { say: 'With stronger evidence required, false alarms nearly disappear.', do: [20, 'Stronger evidence'], next: 'See the lesson', hint: 'Now each test has only a 0.25% chance of a false alarm, which is 5% divided by 20.' },
    { say: 'Test enough things, and luck will hand you a discovery. Always ask how many things were tested.', do: [20, 'Usual evidence'], hint: 'Move the slider to give each scientist more tests. The first tests were picked to match the usual counts; tap “New tests” for unpicked ones.' }],
  start() {
    const R = 28, K = 50; let m = 20, strict = false, p; const run = () => { p = arr(N, U); }, bad = (k, c) => arr(R, (j) => arr(k, (i) => p[j * K + i] < c).some(Boolean)).filter(Boolean).length; let tries = 0; do run(); while (++tries < 400 && (bad(20, 0.05) < 17 || bad(20, 0.05) > 19 || bad(1, 0.05) < 1 || bad(1, 0.05) > 2 || bad(20, 0.0025) > 2)); // capped, so a rare stream can never hang the page
    slider((v) => `Tests per scientist: ${v}`, 1, K, 1, m, (v) => { m = v; cur.draw(); }); choose(['Usual evidence', 'Stronger evidence'], 'Usual evidence', (t) => { strict = t !== 'Usual evidence'; }); btn('New tests', () => { run(); cur.draw(); });
    return () => { const c = strict ? 0.05 / m : 0.05, n = bad(m, c), want = Math.round(R * (1 - (1 - c) ** m)); zoomT = 1.5; for (let i = 0; i < N; i++) { const j = Math.floor(i / K), t = i % K; put(i, (t + 0.5) / K, 1 - (j + 0.5) / R, t >= m ? DARK : p[i] < c ? ROSE : TEAL); }
      over = () => { for (let j = 0; j < R; j++) if (arr(m, (i) => p[j * K + i] < c).some(Boolean)) line([[px(0), py(1 - (j + 1) / R) - 1], [px(m / K), py(1 - (j + 1) / R) - 1]], '#ff9db1', 1.2, 0.8); }; V.multi.test = { m, n, strict }; say(`${n} of ${R} scientists had at least one false alarm. On average, expect ${want}.`); };
  } });

page('fdr', { name: 'False discovery rate',
  kernel: 'You test 1,400 plant extracts, hoping to find the few that kill a germ. If you demand almost perfect evidence, you’ll miss most of the extracts that work. If you accept weak evidence, your list fills up with useless extracts. The false discovery rate is the share of your list that you should expect to be wrong, so you can choose how many mistakes to accept.',
  key: 'Each dot is one plant extract. Dots farther to the right have stronger evidence. Pink extracts really work, and teal extracts don’t. In real life, you couldn’t see the colors. Everything to the right of the line goes on your list. The extracts are made up.',
  beats: [['Accept weak evidence. You find nearly every extract that works, but most of your list is useless.', 1], ['Demand very strong evidence. Your list has almost no mistakes, but you miss most of the extracts that work.', 3.8], ['Let the data choose the line, so that you expect about 10% of your list to be wrong.', 'Aim for 10% wrong']],
  doors: [['Why do many tests cause false alarms?', 'multi'], ['How often do studies miss something real?', 'power'], ['How likely is one positive result to be right?', 'bayesthm']],
  math: 'Benjamini and Hochberg (1995): sort the p-values, find the largest k with p₍ₖ₎ ≤ (k/m)q, and reject the first k hypotheses. For independent tests, the expected share of false discoveries is at most q. The Bonferroni correction controls the chance of even one mistake. Controlling the false discovery rate is less strict and finds more.',
  dot: 'One dot is one plant extract', steps: [
    { say: 'You test 1,400 plant extracts. Only 140 of them kill the germ.', view: 'plain', do: 1, next: 'Keep everything with weak evidence', hint: 'Pink extracts really work. In real life, you couldn’t see the colors.' },
    { say: 'You found most pink extracts, but over half your list is wrong.', do: 1, next: 'Demand very strong evidence', hint: 'Everything to the right of the line goes on your list.' },
    { say: 'Now almost nothing on your list is wrong, but you missed most.', do: 3.8, next: 'Pick a line in between', hint: 'The missed extracts are the pink dots to the left of the line.' },
    { say: 'Mistakes are unavoidable. The false discovery rate lets you choose how much of your list may be wrong.', do: 'Aim for 10% wrong', hint: 'The line was chosen without looking at the colors. The false discovery rate is a long-run average: in any one list like this, the share of wrong discoveries can be higher or lower. Move the slider to choose your own line.' }],
  start() {
    let c = 2.5, view = null; V.fdr.view = (v) => { view = v; }; const real = arr(N, (i) => i % 10 === 0), e = arr(N, (i) => (real[i] ? 3 : 0) + NZ2[i]), pv = e.map((v) => 1 - PHI(v)), S = (v) => (v + 3.6) / 10;
    const s = [...pv].sort((a, b) => a - b); let k = 0; s.forEach((p, i) => { if (p <= ((i + 1) / N) * 0.1) k = i + 1; }); const bh = Math.min(...e.filter((v, i) => pv[i] <= s[k - 1])) - 1e-6;
    const r = slider((v) => `Evidence needed: ${v < 1.6 ? 'weak' : v < 2.6 ? 'medium' : v < 3.4 ? 'strong' : 'very strong'}`, 0, 4.5, 0.01, c, (v) => { c = v; cur.draw(); }); btn('Aim for 10% wrong', () => { r.quiet(bh); c = bh; cur.draw(); });
    return () => { stack(e.map(S), (i) => (real[i] ? ROSE : TEAL)); const list = e.map((v, i) => i).filter((i) => e[i] >= c), bad = list.filter((i) => !real[i]).length, good = list.length - bad; over = () => { ends('weaker evidence', 'stronger evidence'); if (view !== 'plain') upright(S(c), 'your list →'); }; V.fdr.test = { c, n: list.length, bad, good, bh }; say(`Your list: ${list.length} extracts. ${good} really work, and ${bad} don’t (${Math.round((100 * bad) / Math.max(1, list.length))}% wrong). Missed: ${140 - good}.`); };
  } });

page('empirical', { name: 'Empirical processes',
  kernel: 'Line people up by height and draw a staircase that goes up one step at each person. The staircase shows the share of people at or below every height. A few people make a rough staircase. With enough people, the staircase follows the true curve everywhere at once, not just at the average. Empirical processes is the study of how the gaps between the staircase and the curve behave.',
  key: 'The dots draw a staircase. Farther to the right is taller. Farther up is a larger share of people at or below that height. The smooth line is the true curve for all people. The pink bar marks the largest gap. The people are made up.',
  beats: [['Ten people. The staircase is rough, and the largest gap is usually wide.', 0], ['A hundred people. The staircase stays much closer to the curve.', 1], ['A thousand people. The staircase and the curve are hard to tell apart.', 2]],
  doors: [['Why does more data help?', 'lln'], ['What can your own data tell you?', 'boot'], ['What shapes can measurements make?', 'distribution']],
  math: 'The empirical distribution function is Fₙ(x) = (1/n)·#{Xᵢ ≤ x}. Glivenko–Cantelli: supₓ|Fₙ(x) − F(x)| → 0 with probability 1. The Dvoretzky–Kiefer–Wolfowitz inequality bounds the chance of a gap larger than ε by 2e^(−2nε²). Donsker: √n(Fₙ − F) converges to a Brownian bridge run on F’s clock. The Kolmogorov–Smirnov test uses the largest gap.',
  dot: 'The dots draw a staircase', steps: [
    { say: 'Ten people stand in order of height, each one step up.', do: 0, view: 'plain', next: 'Compare with the curve for all people', hint: 'The staircase shows the share of people at or below each height.' },
    { say: 'The smooth line is everyone. Ten people give a rough match.', do: 0, next: 'Measure 100 people', hint: 'The pink bar marks the largest gap between the staircase and the curve.' },
    { say: 'With 100 people, the staircase stays closer to the curve.', do: 1, next: 'Measure 1,000 people', hint: 'The steps got smaller, and the largest gap usually shrinks too.' },
    { say: 'With enough people, the staircase matches the true curve at every height at once, not only at the average.', do: 2, hint: 'The first people were picked to show the idea clearly. Tap “New people” for unpicked ones, and watch how much the staircase changes.' }],
  start() {
    const L = [10, 100, 1000]; let n = 1000, d, view = null; V.empirical.view = (v) => { view = v; };
    const gap = (m) => { const s = d.slice(0, m).sort((a, b) => a - b); let q = [0]; s.forEach((v, i) => { const f = PHI(v); for (const e of [i / m, (i + 1) / m]) if (Math.abs(e - f) > q[0]) q = [Math.abs(e - f), v, e, f]; }); return q; }, fresh = () => { d = arr(1000, Z); };
    /* Only the first people are picked, so that each step shows its point clearly (the last hint says so); “New people” draws freely. */
    { let tries = 0; do fresh(); while (++tries < 400 && (gap(10)[0] < 0.17 || gap(100)[0] > 0.11 || gap(100)[0] < 0.05 || gap(1000)[0] > 0.035)); }
    slider((k) => `People measured: ${many(L[k])}`, 0, 2, 1, 2, (k) => { n = L[k]; cur.draw(); }); btn('New people', () => { fresh(); cur.draw(); }); const S = (v) => 0.5 + v / 6.4;
    return () => { const s = d.slice(0, n).sort((a, b) => a - b), pts = [[0, 0]]; s.forEach((v, i) => { const x = clamp(S(v)); pts.push([x, i / n], [x, (i + 1) / n]); }); pts.push([1, 1]); const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot((pts[i][0] - pts[i - 1][0]) * W, (pts[i][1] - pts[i - 1][1]) * H)); let j = 1; const T = len[len.length - 1];
      for (let i = 0; i < N; i++) { const t = ((i + 0.5) / N) * T; while (len[j] < t) j++; const f = (t - len[j - 1]) / (len[j] - len[j - 1] || 1); put(i, lerp(pts[j - 1][0], pts[j][0], f), 0.94 * lerp(pts[j - 1][1], pts[j][1], f), ramp(i / N)); }
      const q = gap(n); V.empirical.test = { n, gap: q[0] }; over = () => { ends('shorter', 'taller', 'everyone', 'nobody'); if (view === 'plain') return; line(arr(121, (i) => [px(i / 120), py(0.94 * PHI((i / 120 - 0.5) * 6.4))]), '#f6eef3', 1.6, 0.95); line([[px(clamp(S(q[1]))), py(0.94 * q[2])], [px(clamp(S(q[1]))), py(0.94 * q[3])]], '#f8648f', 5, 1); }; say(`Largest gap: ${(100 * q[0]).toFixed(q[0] < 0.1 ? 1 : 0)} percentage points.`); };
  } });
