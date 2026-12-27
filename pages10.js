// Eight everyday ideas added from the fourth review: types of data, peeking, the size of a difference, collider bias,
// sensitivity and specificity, cross-validation, meta-analysis and publication bias, and measurement error.

/* Two piles on one scale: group 0 sits in the upper half, group 1 in the lower half. v runs from 0 to 1. */
const pile2 = (v, grp, color, B = 56) => {
  const count = [new Uint16Array(B), new Uint16Array(B)], k = new Uint16Array(N), bin = v.map((x) => clamp(Math.floor(x * B), 0, B - 1));
  v.forEach((x, i) => { if (x >= 0 && x <= 1) k[i] = count[grp[i]][bin[i]]++; });
  const step = Math.min(6, (H * 0.5 - 46) / Math.max(...count[0], ...count[1])), base = [H * 0.5 - 8, H - 26];
  v.forEach((x, i) => { if (x < 0 || x > 1) { away(i); return; } TX[i] = px((bin[i] + 0.5) / B); TY[i] = base[grp[i]] - (k[i] + 0.5) * step; TC.set(color(i), i * 3); });
  return base;
};
const fmtP = (p) => (p < 0.001 ? 'below 0.001' : p > 0.99 ? 'above 0.99' : p < 0.01 ? p.toFixed(3) : p.toFixed(2));

page('datatypes', { name: 'Types of data and charts',
  kernel: 'Some data are names, such as coffee or tea. Some are ordered groups, such as small, medium and large. Some are numbers, such as a wait in minutes. Each kind allows different arithmetic, so each suits a different chart. Bars compare the sizes of groups. A pile on a number line shows how numbers spread. A line joining groups claims an order, so a line belongs only where there is one.',
  key: 'Each dot is one customer at a café. In bars, each column is one group. In a pile, each dot sits at its own place on a scale. The customers are made up.',
  beats: [['Named groups: bars of counts, in any order.', ['Drink', 'Bars']], ['Ordered groups: bars, kept in order.', ['Cup size', 'Bars']], ['Numbers: a pile on a scale.', ['Wait time', 'Pile']]],
  doors: [['How do numbers pile up into a shape?', 'distribution'], ['Which middle should you report?', 'center'], ['How do maps choose their colors?', 'classes']],
  math: 'Stevens (1946) named four levels of measurement: nominal (named categories), ordinal (ordered categories), interval (equal steps without a true zero, such as degrees Fahrenheit) and ratio (equal steps and a true zero, such as minutes). Counts and the most common value work at every level; medians and percentiles need at least ordinal data; means and standard deviations need equal steps. Cleveland and McGill (1984) found that people judge positions along a common scale most accurately, then lengths, then angles and areas, which is why bars and dot plots usually beat pie charts. A line between categories implies an order, and values in between, that nominal data lack.',
  dot: 'One dot is one customer', steps: [
    { say: 'Each dot is one café customer. What did each one order?', do: ['Drink', 'Bars'], next: 'Join the bars with a line', hint: 'Coffee, tea, juice and water are named groups. Bars compare how many people ordered each drink.' },
    { say: 'A line between drinks suggests a trend that isn’t there.', do: ['Drink', 'Line'], next: 'Try cup sizes', hint: 'The drinks could go in any order. Swap two drinks, and the line changes shape, though the data stay the same.' },
    { say: 'Cup sizes have an order, so keep the bars in order.', do: ['Cup size', 'Bars'], next: 'Try the wait times', hint: 'Small, medium and large are ordered groups. The steps between sizes are not measured amounts.' },
    { say: 'Wait times are numbers. A pile on a scale shows every one.', do: ['Wait time', 'Pile'], next: 'Put the idea into words', get hint() { return `Half the customers waited less than ${V.datatypes.test?.med} minutes. A few waited much longer, which the pile shows and an average alone would hide.`; } },
    { say: 'Know the kind of data first: named groups, ordered groups, or numbers. The kind picks the chart.', do: ['Wait time', 'Pile'], hint: 'Try every chart with every kind of data, and read why each one fits or doesn’t.' }],
  start() {
    let kind = 'Drink', chart = 'Bars';
    const r1 = arr(N, U), r2 = arr(N, U), wait = arr(N, () => Math.round(10 * (1 + 3 * Math.exp(0.55 * Z()))) / 10);
    const drink = r1.map((q) => (q < 0.45 ? 0 : q < 0.7 ? 1 : q < 0.85 ? 2 : 3)), size = r2.map((q) => (q < 0.3 ? 0 : q < 0.8 ? 1 : 2)), wbin = wait.map((w) => Math.min(11, Math.floor(w)));
    const NAMES = { Drink: ['coffee', 'tea', 'juice', 'water'], 'Cup size': ['small', 'medium', 'large'] }, DC = [TEAL, ROSE, CREAM, VIOLET];
    const FIT = {
      Drink: { Bars: 'Good fit: named groups have no order, so bars of counts are the honest choice.', Line: 'Poor fit: a line from coffee to water suggests a trend, but the order of the drinks is arbitrary.', Pile: 'Poor fit: a number line needs numbers. The space between tea and juice means nothing.' },
      'Cup size': { Bars: 'Good fit, kept in order: small, medium, large.', Line: 'Use with care: sizes have an order, but the steps between sizes aren’t measured amounts.', Pile: 'Poor fit: small, medium and large are not evenly spaced numbers.' },
      'Wait time': { Bars: 'Works once the waits are grouped into one-minute ranges.', Line: 'Works: the line joins neighboring ranges of a real number.', Pile: 'Good fit: each dot sits at its own wait, with no grouping.' } };
    choose(['Drink', 'Cup size', 'Wait time'], kind, (t) => { kind = t; }); choose(['Bars', 'Line', 'Pile'], chart, (t) => { chart = t; });
    return () => {
      const med = [...wait].sort((a, b) => a - b)[N / 2]; let summary;
      if (kind === 'Wait time') summary = `Half waited less than ${med} minutes; the longest wait was ${Math.max(...wait)} minutes.`;
      else { const g = kind === 'Drink' ? drink : size, c = NAMES[kind].map((_, j) => g.filter((v) => v === j).length); summary = NAMES[kind].map((t, j) => `${t[0].toUpperCase() + t.slice(1)} ${many(c[j])}`).join(', ') + '.'; }
      V.datatypes.test = { kind, chart, med, good: /^(Good|Works)/.test(FIT[kind][chart]) };
      if (chart === 'Pile') {
        const v = kind === 'Drink' ? drink.map((d, i) => 0.12 + d * 0.25 + 0.0001 * r1[i]) : kind === 'Cup size' ? size.map((s) => 0.2 + s * 0.3) : wait.map((w) => w / 14), h = stack(v, (i) => (kind === 'Drink' ? DC[drink[i]] : kind === 'Cup size' ? ramp(size[i] / 2) : ramp(wait[i] / 10)));
        over = () => { base(); edges(h); if (kind === 'Wait time') for (const t of [0, 2, 4, 6, 8, 10, 12, 14]) note(t === 14 ? '14 min' : String(t), px(t / 14), H - 8, 0.75); else NAMES[kind].forEach((t, j) => note(t, px(kind === 'Drink' ? 0.12 + j * 0.25 : 0.2 + j * 0.3), H - 8, 0.85)); };
      } else {
        const g = kind === 'Drink' ? drink : kind === 'Cup size' ? size : wbin, K = kind === 'Drink' ? 4 : kind === 'Cup size' ? 3 : 12, h = columns(g, K, (i, c) => (kind === 'Drink' ? DC[c] : ramp(c / (K - 1)))), cnt = arr(K, (j) => g.filter((v) => v === j).length);
        over = () => { base(); for (let j = 0; j < K; j++) note(kind === 'Wait time' ? (j === K - 1 ? '11+ min' : String(j)) : NAMES[kind][j], px((j + 0.5) / K), H - 8, 0.8); if (chart === 'Line') bold(cnt.map((c, j) => [px((j + 0.5) / K), H - 32 - h(c)]), '#fff', 2); };
      }
      say(`${FIT[kind][chart]} ${summary}`);
    };
  } });

page('peek', { name: 'Peeking and p-hacking',
  kernel: 'A researcher tests a new app, checks the result after every 10 people, and stops as soon as the p-value dips below 0.05. Each look is another chance for luck to produce a result, and the researcher keeps the lucky one. Even when the app does nothing, about one researcher in four ends up with a finding. Trying many analyses until one works does the same damage. A fair test fixes the plan before the data arrive.',
  key: 'Each dot is one researcher testing an app that does nothing. Dots farther left stopped earlier. Pink researchers stopped with a result that is only luck. Teal researchers, in the block on the right, tested all 200 people and found nothing. The studies are simulated.',
  beats: [['Look once, at the end: about 5 in 100 find something by luck.', 1], ['Look 5 times: about 14 in 100.', 5], ['Look after every 10 people: about 1 in 4.', 20]],
  doors: [['What if you test many things?', 'multi'], ['What does a p-value say?', 'pvalue'], ['Which studies get seen?', 'meta']],
  math: 'Each researcher tests H₀: μ = 0 with z = S/√n after every look, where S is the sum of n standard normal differences, and stops at the first |z| > 1.96. With one look the false alarm rate is 5%; repeated looks at the same cutoff raise it to about 14% with 5 looks and about 25% with 20 (Armitage, McPherson and Rowe, 1969), and with unlimited looks it reaches 100% (the law of the iterated logarithm). Group sequential designs (Pocock, 1977; O’Brien and Fleming, 1979) and alpha-spending functions use stricter cutoffs at each look to keep the total at 5%. Simmons, Nelson and Simonsohn (2011) showed how such flexibility, including optional stopping, inflates false positives.',
  dot: 'One dot is one researcher', steps: [
    { say: 'None of these apps work. Each researcher tests one on 200 people.', view: 'plain', do: 1, next: 'Check the result once, at the end', hint: 'Each dot is one researcher. The app does nothing, so any result is luck.' },
    { get say() { return `Looking once, ${V.peek.test?.pct} in 100 find a result by luck.`; }, do: 1, next: 'Peek after every 10 people', hint: 'That matches the 5% chance of a false alarm that the 0.05 cutoff promises.' },
    { get say() { return `Peek 20 times, stop at the first good result: ${V.peek.test?.pct} in 100.`; }, do: 20, next: 'See where they stopped', hint: 'Each look is another chance for luck to cross the line, and the researcher stops at the lucky moment.' },
    { say: 'Most false alarms come early, when luck swings widest.', do: 20, next: 'Put the idea into words', hint: 'With only a few people, one unusual person moves the average a lot. Pink researchers stopped there and announced a finding.' },
    { say: 'Decide when to stop before collecting the data. Peeking until the result looks good finds things that aren’t there.', do: 20, hint: 'Move the slider to change how often each researcher peeks. Planned designs use stricter cutoffs at each look to keep false alarms at 5%.' }],
  start() {
    const M = 20; let L = 20, view = null, S; V.peek.view = (v) => { view = v; };
    const run = () => { S = arr(N, () => { let s = 0; return arr(M, () => (s += Math.sqrt(10) * Z())); }); }; run();
    slider((v) => (v === 1 ? 'Look once, after all 200 people' : `Look ${v} times, every ${Math.round(200 / v)} people`), 1, 20, 1, L, (v) => { L = v; cur.draw(); }); btn('New studies', () => { run(); cur.draw(); });
    return () => {
      const looks = arr(L, (k) => Math.round((M * (k + 1)) / L)), stop = S.map((s) => { for (const m of looks) if (Math.abs(s[m - 1]) / Math.sqrt(10 * m) > 1.96) return m; return 0; }), found = stop.filter(Boolean).length;
      V.peek.test = { L, found, pct: Math.round((100 * found) / N) };
      /* Researchers who stopped early pile up by when they stopped; those who never found anything fill the block on the right. */
      const X = (m) => (0.7 * m) / M, none = arr(N, (i) => i).filter((i) => !stop[i]);
      stack(stop.map((m) => (m ? X(m) - 0.012 : -1)), () => (view === 'plain' ? CREAM : ROSE)); box(none, 0.78, 0.03, 1, 0.9, () => (view === 'plain' ? CREAM : TEAL));
      over = () => { base(); for (const t of [10, 50, 100, 150, 200]) note(String(t), px(X(t / 10) - 0.012), H - 8, 0.75); note('stopped after … people', px(0.36), 22, 0.8); note('found nothing', px(0.89), 22, 0.8); };
      say(`${many(found)} of 1,400 researchers (${Math.round((100 * found) / N)}%) found a difference that isn’t there.`);
    };
  } });

page('effect', { name: 'Effect size and practical importance',
  kernel: 'A study finds that a sleeping pill works, with a p-value below 0.001. How much more sleep? Maybe 3 minutes. With enough people, even a tiny difference is unlikely to be luck, so the p-value gets small. The p-value says whether a difference could be luck. A p-value never says whether the difference is big enough to matter. For that, look at the size of the difference, with its range.',
  key: 'Each dot is one person, placed by hours of sleep. Teal people, on top, took no pill. Pink people, below, took the pill. The white lines mark each group’s average. The two piles always show 700 people each, to show how much people vary; the study size changes how sure a study can be, not the piles. The people are made up.',
  beats: [['A 20-minute gain with 100 people per group: clear, and big enough to notice.', ['20 extra minutes', 1]], ['A 3-minute gain with 10,000 per group: certain, but too small to matter.', ['3 extra minutes', 3]], ['A 45-minute gain with 10 per group: big, but the study is too small to be sure.', ['45 extra minutes', 0]]],
  doors: [['What does a p-value say?', 'pvalue'], ['How big a study do you need?', 'power'], ['What does a range around a guess promise?', 'interval']],
  math: 'Cohen’s d = (μ₁ − μ₀)/σ gives a difference in standard deviations: here 3/60 = 0.05, 20/60 ≈ 0.33 and 45/60 = 0.75. For two groups of n, z = d·√(n/2), so for a fixed d the p-value can be pushed as low as you like by raising n. The p-values here treat the spread of 60 minutes as known and use the normal curve. With the spread estimated from small groups, use Student’s t: for 10 people per group and a 45-minute gain, t = 1.68 with 18 degrees of freedom gives p ≈ 0.11 rather than 0.09. Cohen’s U₃ = Φ(d) is the share of the untreated group below the treated group’s average, the “sleeps longer than” share in the readout. The American Statistical Association’s statement on p-values (Wasserstein and Lazar, 2016) says that a p-value does not measure the size of an effect or the importance of a result; report an estimate with its confidence interval instead.',
  dot: 'One dot is one person', steps: [
    { say: 'Each dot is one person. Pink people took a sleeping pill.', do: ['20 extra minutes', 1], next: 'Test the difference', hint: 'On average the pill adds 20 minutes of sleep. People still differ from each other by an hour or more.' },
    { get say() { return `With 100 people per group, the difference is clear: p ${/^below/.test(V.effect.test?.p) ? '' : '= '}${V.effect.test?.p}.`; }, do: ['20 extra minutes', 1], next: 'Make the pill weaker, and the study bigger', hint: 'Twenty minutes is a gain a person might notice, and luck is unlikely to explain the difference.' },
    { say: 'A 3-minute gain, with 10,000 per group: the p-value is tiny.', do: ['3 extra minutes', 3], next: 'Now a strong pill, in a tiny study', hint: 'The p-value is below 0.001, yet the two piles almost match. Nobody would notice 3 more minutes of sleep.' },
    { get say() { return `A 45-minute gain, with only 10 per group: p ${/^below/.test(V.effect.test?.p) ? '' : '= '}${V.effect.test?.p}.`; }, do: ['45 extra minutes', 0], next: 'Put the idea into words', hint: 'The gain is big enough to matter, but the study is too small to be sure. A large p-value doesn’t prove there is no difference.' },
    { say: 'The p-value says whether a difference could be luck. The size of the difference says whether it matters.', do: ['20 extra minutes', 1], hint: 'Change the gain and the number of people. The piles depend only on the gain; the p-value depends on both.' }],
  start() {
    const NS = [10, 100, 1000, 10000], q = arr(700, (k) => QN((k + 0.5) / 700)), mixd = arr(700, (k) => k).sort(() => U() - 0.5); let d = 20, n = 100;
    slider((v) => `People in each group: ${many(NS[v])}`, 0, 3, 1, 1, (v) => { n = NS[v]; cur.draw(); }); choose(['3 extra minutes', '20 extra minutes', '45 extra minutes'], '20 extra minutes', (t) => { d = parseInt(t, 10); });
    const S = (m) => (m - 240) / 420;
    return () => {
      const v = arr(N, (i) => (i < 700 ? 420 + 60 * q[mixd[i]] : 420 + d + 60 * q[mixd[i - 700]])), base = pile2(v.map(S), arr(N, (i) => +(i >= 700)), (i) => (i < 700 ? TEAL : ROSE));
      const z = d / (60 * Math.sqrt(2 / n)), p = 2 * (1 - PHI(z)), u3 = Math.round(100 * PHI(d / 60)); V.effect.test = { d, n, p: fmtP(p), pv: p, u3 };
      over = () => { for (const t of [4, 6, 8, 10]) note(`${t} hr`, px(S(60 * t)), H - 8, 0.75); for (const [m, y] of [[420, base[0]], [420 + d, base[1]]]) line([[px(S(m)), y - (H * 0.5 - 60)], [px(S(m)), y]], '#fff', 1.5, 0.85); note('no pill', px(0.06), base[0] - 40, 0.85); note('pill', px(0.06), base[1] - 40, 0.85, '#ff9db1'); };
      say(`The pill adds ${d} minutes. With ${many(n)} people in each group, p ${p < 0.001 ? '' : '= '}${fmtP(p)}. A typical person on the pill sleeps longer than ${u3}% of people without it.`);
    };
  } });

page('collider', { name: 'Selection (collider) bias',
  kernel: 'Why do restaurants in great locations so often seem to have mediocre food? A restaurant survives if its food is good, or its location is, or both. A place with bad food in a bad spot closes, so you never see it. Look only at the survivors, and better spots go with worse food, even when the two are unrelated. Picking cases by a result that two causes share creates a link between the causes.',
  key: 'Each dot is one restaurant. Dots farther right have better food, and dots higher up have better locations. Pink restaurants stayed open, and teal ones closed. The restaurants are made up.',
  beats: [['All restaurants: food and location are unrelated.', ['All restaurants', 1]], ['Open restaurants only: better spots go with worse food.', ['Only open ones', 1]], ['A tougher cut makes the false link stronger.', ['Only open ones', 2]]],
  doors: [['What about a cause both things share?', 'dag'], ['Which studies get seen?', 'meta'], ['Who ends up in a sample?', 'sample']],
  math: 'In the causal graph food → open ← location, “open” is a collider. Conditioning on a collider opens the path between its causes (Pearl, 2009). With food and location independent standard normals and survival when their sum exceeds a cutoff c, the correlation among survivors is negative, and stronger as c rises. Berkson (1946) described the same bias among hospital patients. Adjusting for a collider in a regression, or selecting a sample on it, creates the same false link.',
  dot: 'One dot is one restaurant', steps: [
    { say: 'Each dot is one restaurant: food across, location up.', view: 'plain', do: ['All restaurants', 1], next: 'Close the weakest restaurants', get hint() { return `Food and location aren’t linked here: the correlation is ${V.collider.test?.all}.`; } },
    { say: 'Restaurants close unless food plus location is good enough.', do: ['All restaurants', 1], next: 'Look only at the open restaurants', hint: 'Pink restaurants stayed open. The white line is the cut: below it, a restaurant closes.' },
    { say: 'Among open restaurants, better spots go with worse food.', do: ['Only open ones', 1], next: 'Make survival harder', get hint() { return `The correlation among open restaurants is ${V.collider.test?.open}, though food and location are unrelated overall.`; } },
    { say: 'The tougher the cut, the stronger the false link.', do: ['Only open ones', 2], next: 'Put the idea into words', get hint() { return `Only ${V.collider.test?.share}% stay open now, and the correlation among them is ${V.collider.test?.open}.`; } },
    { say: 'Picking cases by a result that two causes share creates a link between the causes that isn’t there.', do: ['Only open ones', 1], hint: 'Hospital patients, published studies and famous people are often picked this way. Statisticians call the shared result a collider.' }],
  start() {
    const SH = [0.5, 0.3, 0.15], x = arr(N, (i) => NZ[i]), y = arr(N, (i) => NZ2[i]); let s = 0.3, only = false, view = null; V.collider.view = (v) => { view = v; };
    slider((v) => `Restaurants that stay open: ${Math.round(SH[v] * 100)}%`, 0, 2, 1, 1, (v) => { s = SH[v]; cur.draw(); }); choose(['All restaurants', 'Only open ones'], 'All restaurants', (t) => { only = t !== 'All restaurants'; });
    const S = (v) => 0.5 + v / 6.6;
    return () => {
      const c = Math.SQRT2 * QN(1 - s), open = x.map((v, i) => v + y[i] > c), io = arr(N, (i) => i).filter((i) => open[i]), r = (I) => corr(I.map((i) => x[i]), I.map((i) => y[i]));
      V.collider.test = { all: minus(r(arr(N, (i) => i)).toFixed(2)), open: minus(r(io).toFixed(2)), share: Math.round(100 * s), ro: r(io) };
      for (let i = 0; i < N; i++) put(i, S(x[i]), S(y[i]), view === 'plain' ? CREAM : open[i] ? ROSE : only ? mix(TEAL, DARK, 0.8) : TEAL); zoomT = 1.2;
      over = () => { ends('worse food', 'better food', 'better spot', 'worse spot'); if (view !== 'plain') line([[px(S(c - 3.3)), py(S(3.3))], [px(S(3.3)), py(S(c - 3.3))]], '#fff', 1.4, 0.7); };
      say(only ? `Open restaurants only: correlation ${minus(r(io).toFixed(2))}.` : `All restaurants: correlation ${minus(r(arr(N, (i) => i)).toFixed(2))}. ${Math.round(100 * s)}% stay open.`);
    };
  } });

page('sens', { name: 'Sensitivity, specificity and ROC curves',
  kernel: 'A test gives each person a score. Sick people tend to score higher, but the scores overlap. Pick a cutoff, and call everyone above it positive. Sensitivity is the share of sick people the test catches. Specificity is the share of healthy people the test clears. Move the cutoff, and one share rises as the other falls. The ROC curve draws every possible cutoff at once.',
  key: 'Each dot is one person, placed by test score. Teal people, on top, are healthy. Pink people, below, are sick. The white line is the cutoff. In the curve, each dot is one possible cutoff instead. The people are made up.',
  beats: [['A high cutoff: few false alarms, but many sick people missed.', ['Scores', 7]], ['A low cutoff: most sick people caught, with many false alarms.', ['Scores', 4]], ['Every cutoff at once: the ROC curve.', ['Every cutoff', 5.5]]],
  doors: [['What does a positive result mean?', 'bayesthm'], ['How else can a chance be written?', 'odds'], ['What if you test many things?', 'multi']],
  math: 'Sensitivity = TP/(TP + FN) and specificity = TN/(TN + FP). The ROC curve plots sensitivity against 1 − specificity as the cutoff moves. Its area, the AUC, equals the chance that a random sick person scores above a random healthy one (Hanley and McNeil, 1982): for two normal piles 1.6 standard deviations apart it is Φ(1.6/√2) ≈ 0.87. The positive predictive value TP/(TP + FP) also depends on how common the illness is: with the cutoff at 5.5, sensitivity 73% and specificity 84%, only about 4% of positives are sick when 1 person in 100 is sick.',
  dot: 'One dot is one person', steps: [
    { say: 'Each dot is one person. Sick people tend to score higher.', view: 'plain', do: ['Scores', 5.5], next: 'Choose a cutoff', hint: 'The top pile is healthy people, and the bottom pile is sick people. Their scores overlap.' },
    { say: 'Right of the cutoff, the test says positive.', do: ['Scores', 5.5], next: 'Lower the cutoff', get hint() { const t = V.sens.test; return `The test catches ${t?.se}% of sick people, its sensitivity, and clears ${t?.sp}% of healthy people, its specificity.`; } },
    { say: 'A lower cutoff catches more sick people, and alarms more healthy ones.', do: ['Scores', 4], next: 'Show every cutoff at once', get hint() { const t = V.sens.test; return `Sensitivity climbed to ${t?.se}%, and specificity fell to ${t?.sp}%.`; } },
    { say: 'Each dot is now one cutoff, tracing the ROC curve.', dot: 'One dot is one possible cutoff', do: ['Every cutoff', 5.5], next: 'Put the idea into words', get hint() { return `A perfect test would reach the top left corner. A useless one would follow the diagonal. The area under this curve is ${V.sens.test?.auc}.`; } },
    { say: 'Sensitivity and specificity trade off as the cutoff moves. The ROC curve shows every choice at once.', do: ['Scores', 5.5], hint: 'What a positive result means also depends on how common the illness is. Bayes’ theorem shows why.' }],
  start() {
    const q = arr(700, (k) => QN((k + 0.5) / 700)), mixd = arr(700, (k) => k).sort(() => U() - 0.5), sc = arr(N, (i) => (i < 700 ? 4 + 1.5 * q[mixd[i]] : 6.4 + 1.5 * q[mixd[i - 700]])), sick = arr(N, (i) => i >= 700);
    let c = 5.5, roc = false, view = null; V.sens.view = (v) => { view = v; };
    slider((v) => `Positive above a score of ${(+v).toFixed(1)}`, 2, 9, 0.5, c, (v) => { c = +v; cur.draw(); }); choose(['Scores', 'Every cutoff'], 'Scores', (t) => { roc = t !== 'Scores'; });
    /* One point per cutoff: each score in turn, from highest to lowest. */
    const order = arr(N, (i) => i).sort((a, b) => sc[b] - sc[a]); let tp = 0, fp = 0; const pt = new Array(N); order.forEach((i, k) => { if (sick[i]) tp++; else fp++; pt[i] = [fp / 700, tp / 700, k]; });
    let auc = 0; { let h = 0; for (const i of [...order].reverse()) { if (sick[i]) auc += h; else h++; } auc /= 700 * 700; }
    const S = (v) => (v - 0.5) / 10;
    return () => {
      const se = sc.filter((v, i) => sick[i] && v > c).length / 7, sp = sc.filter((v, i) => !sick[i] && v <= c).length / 7; V.sens.test = { c, se: Math.round(se), sp: Math.round(sp), auc: auc.toFixed(2), aucv: auc };
      if (roc) {
        zoomT = 1.4; for (let i = 0; i < N; i++) { const [a, b] = pt[i]; put(i, 0.05 + 0.9 * a, 0.05 + 0.9 * b, ramp(1 - pt[i][2] / N)); }
        over = () => { ends('no false alarms', 'all healthy alarmed', 'all sick caught', 'none caught'); line([[px(0.05), py(0.05)], [px(0.95), py(0.95)]], '#f6eef3', 1, 0.35); const x = 0.05 + 0.9 * (1 - sp / 100), y = 0.05 + 0.9 * (se / 100); g.fillStyle = '#fff'; g.beginPath(); g.arc(px(x), py(y), 6, 0, 6.3); g.fill(); tag(`cutoff ${c.toFixed(1)}`, px(x) + 44, py(y) + 4); };
        say(`Area under the curve: ${auc.toFixed(2)}. At ${c.toFixed(1)}: sensitivity ${Math.round(se)}%, specificity ${Math.round(sp)}%.`); return;
      }
      const base = pile2(sc.map(S), sick.map(Number), (i) => (view === 'plain' ? CREAM : sick[i] ? ROSE : TEAL));
      over = () => { for (const t of [1, 3, 5, 7, 9]) note(String(t), px(S(t)), H - 8, 0.75); note('healthy', px(0.06), base[0] - 40, 0.85); note('sick', px(0.06), base[1] - 40, 0.85, '#ff9db1'); if (view !== 'plain') { line([[px(S(c)), 30], [px(S(c)), H - 26]], '#fff', 2, 0.9); note('positive →', px(S(c)) + 48, 22, 0.9); } };
      say(`Cutoff ${c.toFixed(1)}: the test catches ${Math.round(se)}% of sick people (sensitivity) and clears ${Math.round(sp)}% of healthy people (specificity).`);
    };
  } });

page('cv', { name: 'Training, testing and cross-validation',
  kernel: 'A model always looks good on the data it was built from. To learn how it will do on new days, hide some days while you build it, then test it on the hidden ones. Cross-validation takes turns: split the days into five groups, build on four, test on the fifth, and repeat until every day has been a test day. The setting with the smallest test miss usually predicts best.',
  key: 'Each dot is one day. Dots farther right were warmer, and dots higher up sold more ice cream. Teal days train the curve, and pink days test it. In the five-fold check, each color is one group of test days. The small chart at the top shows the miss for every setting. The days are made up.',
  beats: [['A straight line: similar misses on training and test days.', ['Train and test', 1]], ['A very bendy curve: tiny training misses, big test misses.', ['Train and test', 9]], ['Five-fold check: every day takes a turn as a test day.', ['Five-fold check', 3]]],
  doors: [['Why does a perfect fit fail?', 'overfit'], ['How smooth should a curve be?', 'spline'], ['What does the best line tell you?', 'linreg']],
  math: 'In K-fold cross-validation the data are split into K folds; for each k the model is fit without fold k and its loss on fold k is recorded, and the K losses are averaged. Here K = 5, the model is a least-squares polynomial of the chosen degree, and the loss is the mean absolute miss. The training squared error never rises as the degree rises, because each model contains the one before; the training average miss shown here can tick up slightly, since least squares minimizes squared misses, not absolute ones. Test error usually falls and then rises, the bias–variance tradeoff. Stone (1974) set out cross-validatory choice; Hastie, Tibshirani and Friedman (2009) give the standard treatment. A model chosen this way should still be checked on a separate test set that played no part in the choice.',
  dot: 'One dot is one day', steps: [
    { say: 'Each dot is one day: warmer to the right, more sales up.', view: 'plain', do: ['Train and test', 1], next: 'Fit a line, holding some days back', hint: 'There are 40 days. The days are made up, from a smooth curve plus luck.' },
    { say: 'Fit a line to 32 days. Hold back 8 days for testing.', do: ['Train and test', 1], next: 'Make the curve bendier', get hint() { const t = V.cv.test; return `Teal days train the line, and pink days test it. Average miss: ${t?.tr} cones on the training days, ${t?.te} on the test days.`; } },
    { say: 'A very bendy curve usually fits training days better than test days.', do: ['Train and test', 9], next: 'Let every day take a turn', get hint() { const t = V.cv.test, b = t.teE.indexOf(Math.min(...t.teE)) + 1; return t.trE[8] < t.teE[8] ? `Average miss: ${t.tr} cones on training days, ${t.te} on test days. These test days are best fit at bendiness ${b}. The bendy curve learned some of the luck in the training days.` : `Average miss: ${t.tr} cones on training days, ${t.te} on test days. These test days happen to be easy ones. Tap New days for more typical days.`; } },
    { say: 'Cross-validation: every day takes a turn as a test day.', do: ['Five-fold check', 9], next: 'Put the idea into words', get hint() { return `Across the five turns, the smallest average test miss comes at bendiness ${V.cv.test?.best}.`; } },
    { say: 'Judge a model on data it hasn’t seen. Cross-validation reuses every day for that test.', do: ['Five-fold check', 3], hint: 'Move the slider to change how bendy the curve is. In the small chart, the yellow line is the miss on training days and the pink line the miss on test days.' }],
  start() {
    const M = 40, K = 5, MAXD = 10; let deg = 1, folds = false, view = null, x, y, fold; V.cv.view = (v) => { view = v; };
    const make = () => { x = arr(M, U).sort((a, b) => a - b); y = x.map((t) => 40 + 30 * Math.sin(2.4 * t + 0.2) + 7 * Z()); fold = RANK(arr(M, U)).map((r) => Math.floor(r * K)); }; make();
    /* Least squares for a polynomial of degree d on the days in I, with x moved to −1 … 1. */
    const fit = (d, I) => { const P = (t) => arr(d + 1, (j) => (2 * t - 1) ** j), R = I.map((i) => P(x[i])), A = arr(d + 1, (a) => arr(d + 1, (b) => R.reduce((s, p) => s + p[a] * p[b], 0) + (a === b ? 1e-9 : 0))), r = arr(d + 1, (a) => R.reduce((s, p, k) => s + p[a] * y[I[k]], 0)), inv = invert(A), w = inv.map((row) => row.reduce((s, v, j) => s + v * r[j], 0)); return (t) => P(t).reduce((s, v, j) => s + v * w[j], 0); };
    const miss = (f, I) => mean(I.map((i) => Math.abs(f(x[i]) - y[i]))), all = arr(M, (i) => i);
    slider((v) => (v === 1 ? 'Bendiness: 1, a straight line' : `Bendiness: ${v}`), 1, MAXD, 1, deg, (v) => { deg = v; cur.draw(); }); choose(['Train and test', 'Five-fold check'], 'Train and test', (t) => { folds = t !== 'Train and test'; }); btn('New days', () => { make(); cur.draw(); });
    const SY = (v) => (v - 5) / 80;
    /* The miss tables depend only on the days, so they are worked out once per set of days, not on every draw. */
    let made = null, train, trE, teE, cvE, best, fits;
    return () => {
      if (made !== x) { made = x; train = all.filter((i) => fold[i] !== 0); const test = all.filter((i) => fold[i] === 0); fits = arr(MAXD, (j) => fit(j + 1, train)); trE = fits.map((f) => miss(f, train)); teE = fits.map((f) => miss(f, test)); cvE = arr(MAXD, (j) => mean(arr(K, (k) => miss(fit(j + 1, all.filter((i) => fold[i] !== k)), all.filter((i) => fold[i] === k))))); best = cvE.indexOf(Math.min(...cvE)) + 1; }
      const f = fits[deg - 1], FC = [ROSE, TEAL, CREAM, VIOLET, [255, 170, 90]];
      V.cv.test = { deg, tr: trE[deg - 1].toFixed(1), te: teE[deg - 1].toFixed(1), best, trE, teE, cvE };
      zoomT = 1.5; for (let i = 0; i < N; i++) { const j = i % M; put(i, 0.04 + 0.92 * x[j], 0.04 + 0.62 * SY(y[j]), view === 'plain' ? CREAM : folds ? FC[fold[j]] : fold[j] === 0 ? ROSE : TEAL); }
      over = () => { ends('colder', 'warmer', 'more sold'); if (view === 'plain') return; line(arr(101, (k) => [px(0.04 + 0.92 * (k / 100)), py(0.04 + 0.62 * SY(clamp(f(k / 100), 5, 88)))]), '#fff', 2, 0.9);
        const te = folds ? cvE : teE, lo = Math.min(...trE, ...te), hi = Math.min(Math.max(...trE, ...te), 3 * lo + 1), cx = (j) => px(0.55 + (0.4 * j) / (MAXD - 1)), cy = (e) => 38 + 62 * (1 - clamp((e - lo) / (hi - lo || 1))); line([[cx(0), 100], [cx(MAXD - 1), 100]], '#f6eef3', 1, 0.3); line(trE.map((e, j) => [cx(j), cy(e)]), '#ffe2b0', 2, 0.95); line(te.map((e, j) => [cx(j), cy(e)]), '#ff86a6', 2, 0.95); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx(deg - 1), cy(te[deg - 1]), 4, 0, 6.3); g.fill(); note('miss, by bendiness', px(0.75), 24, 0.8); note('1', cx(0), 114, 0.6); note(String(MAXD), cx(MAXD - 1), 114, 0.6); };
      say(folds ? `Bendiness ${deg}: average test miss over five turns ${cvE[deg - 1].toFixed(1)} cones. Smallest at bendiness ${best}.` : `Bendiness ${deg}: average miss ${trE[deg - 1].toFixed(1)} cones on training days, ${teE[deg - 1].toFixed(1)} on test days.`);
    };
  } });

page('meta', { name: 'Meta-analysis and publication bias',
  kernel: 'Twenty studies of a treatment are more convincing than one, so a meta-analysis combines them, giving bigger studies more weight. But journals have long preferred studies with clear results. Small studies that happened to find a big gain get published, and small studies that found nothing stay in a drawer. Combine only the published ones, and the treatment looks better than it is.',
  key: 'Each dot is one study. Dots farther right found a bigger gain, and dots higher up studied more people. Pink studies were published. The white line is the true gain. The studies are simulated.',
  beats: [['All studies: small ones scatter, big ones land near the truth.', ['All studies', 2]], ['Published studies only: the gain looks bigger than it is.', ['Only published', 2]], ['A useless treatment: published studies still lean toward gains.', ['Only published', 0]]],
  doors: [['What if you test many things?', 'multi'], ['How does peeking fool you?', 'peek'], ['What does picking cases do?', 'collider']],
  math: 'A fixed-effect meta-analysis pools the estimates θ̂ᵢ with weights wᵢ = 1/SEᵢ²: θ̂ = Σwᵢθ̂ᵢ/Σwᵢ, with standard error 1/√Σwᵢ. Random-effects models add a variance between studies (DerSimonian and Laird, 1986). A funnel plot of estimates against study size should be symmetric; publication bias removes one corner (Egger and others, 1997). Here each study compares two groups of n people with a standard deviation of 10 points, so SE = 10·√(2/n), and a study is published if θ̂/SE > 1.96, or otherwise with chance 0.05. Trial registries and registered reports reduce the bias.',
  dot: 'One dot is one study', steps: [
    { say: 'Each dot is one study of the same treatment.', view: 'plain', do: ['All studies', 2], next: 'Mark the published studies', hint: 'Small studies, at the bottom, scatter widely. Big studies, at the top, land near the true gain of 2 points.' },
    { say: 'Journals publish mostly the studies with a clear result.', do: ['All studies', 2], next: 'Show only the published studies', hint: 'Pink studies were published: every clear result, and 1 in 20 of the others.' },
    { say: 'The published studies alone overstate the gain.', do: ['Only published', 2], next: 'Try a treatment that does nothing', get hint() { const t = V.meta.test; return `Combined, with bigger studies weighted more, the published studies find a gain of ${t?.pub} points. All studies together find ${t?.all}. The truth is 2.`; } },
    { say: 'A useless treatment: published studies still lean toward gains.', do: ['Only published', 0], next: 'Put the idea into words', get hint() { const t = V.meta.test; return `The treatment does nothing, yet ${t?.pos}% of the published studies report a gain, ${t?.avg} points on average. Weighting by size pulls the combined answer to ${t?.pub}, because the big studies are close to the truth.`; } },
    { say: 'Combining studies gives a sharper answer, but only if the unpublished studies count too.', do: ['All studies', 2], hint: 'A funnel plot like this one, with a missing corner, is a warning sign. Registries that record studies before they start make the missing ones findable.' }],
  start() {
    let T = 2, only = false, view = null, n, z, luck; V.meta.view = (v) => { view = v; };
    const make = () => { n = arr(N, () => Math.round(10 * 40 ** U())); z = arr(N, Z); luck = arr(N, U); }; make();
    slider((v) => (v ? `True gain: ${v} points` : 'The treatment does nothing'), 0, 4, 1, T, (v) => { T = v; cur.draw(); }); choose(['All studies', 'Only published'], 'All studies', (t) => { only = t !== 'All studies'; }); btn('New studies', () => { make(); cur.draw(); });
    const SX = (v) => (v + 10) / 26, SY = (m) => 0.04 + (0.86 * Math.log(m / 10)) / Math.log(40);
    return () => {
      const se = n.map((m) => 10 * Math.sqrt(2 / m)), est = se.map((s, i) => T + s * z[i]), pub = est.map((e, i) => e / se[i] > 1.96 || luck[i] < 0.05);
      const pool = (I) => { let a = 0, b = 0; for (const i of I) { const w = 1 / se[i] ** 2; a += w * est[i]; b += w; } return a / b; }, P = arr(N, (i) => i).filter((i) => pub[i]), pv = pool(P), av = pool(arr(N, (i) => i));
      const avgP = mean(P.map((i) => est[i])), pos = Math.round((100 * P.filter((i) => est[i] > 0).length) / P.length);
      V.meta.test = { T, pub: minus(pv.toFixed(1)), all: minus(av.toFixed(1)), count: P.length, pubv: pv, allv: av, avg: minus(avgP.toFixed(1)), avgv: avgP, pos };
      zoomT = 0.9; for (let i = 0; i < N; i++) put(i, SX(est[i]), SY(n[i]), view === 'plain' ? CREAM : pub[i] ? ROSE : only ? mix(TEAL, DARK, 0.8) : TEAL);
      over = () => { ends('harm', 'bigger gain', 'big studies', 'small studies'); for (const t of [-5, 0, 5, 10]) note(String(t), px(SX(t)), H - 8, 0.7); upright(SX(T), `true gain ${T}`, 22); if (only && view !== 'plain') { line([[px(SX(pv)), 44], [px(SX(pv)), H - 26]], '#ff86a6', 2, 0.9); note(`published: ${pv.toFixed(1)}`, px(SX(pv)) + 50, 58, 0.95, '#ff9db1'); } };
      say(only ? `${many(P.length)} of 1,400 studies were published. Combined, they find a gain of ${pv.toFixed(1)} points; the truth is ${T}.` : `All 1,400 studies combined find a gain of ${av.toFixed(1)} points; the truth is ${T}.`);
    };
  } });

page('measure', { name: 'Measurement error and reliability',
  kernel: 'Ask students how many hours they studied, and the answers are rough: some round up, some forget. That error has nothing to do with their scores, yet the error hides the link between study and scores. Each student slides left or right by a random amount, so the cloud widens and the best line flattens. Random errors in the measurement you predict from make real relationships look weaker than they are.',
  key: 'Each dot is one student. Dots farther right studied more hours, real or reported, and dots higher up scored more. Colors show real hours: pink students studied the most. The white line is the best straight line. The students are made up.',
  beats: [['Real hours: a clear link to scores.', ['Real hours', 0]], ['Rough reports: the line flattens.', ['Reported hours', 2]], ['Very rough reports: most of the link disappears.', ['Reported hours', 3]]],
  doors: [['How is a link measured?', 'correlation'], ['Why do extreme scores drift back?', 'rtm'], ['What does the best line tell you?', 'linreg']],
  math: 'If the reported value is X = T + E, with the error E independent of the true value T and of the outcome Y, then corr(X, Y) = corr(T, Y)·√R, where R = Var(T)/Var(X) is the reliability, and the slope of Y on X shrinks by the factor R (regression dilution). Spearman (1904) gave the correction corr(T, Y) = corr(X, Y)/√R. Here corr(T, Y) = 0.6. Errors in the outcome Y widen the scatter but leave the slope unbiased. Errors linked to the outcome, such as low scorers overstating their hours, can bias a result in either direction.',
  dot: 'One dot is one student', steps: [
    { say: 'Each dot is one student: real study hours across, test score up.', do: ['Real hours', 0], next: 'Use the hours students reported', get hint() { return `More hours go with higher scores. The correlation is ${V.measure.test?.r}. Colors show real hours: pink students studied the most.`; } },
    { say: 'Now place students by the hours they reported, which are rough.', do: ['Reported hours', 2], next: 'Compare the link', hint: 'The colors still show real hours, so you can see students slide left and right.' },
    { say: 'The cloud spreads sideways, and the line flattens.', do: ['Reported hours', 2], next: 'Make the reports even rougher', get hint() { const t = V.measure.test; return `The correlation fell from ${t?.r0} to ${t?.r}. Nobody’s score changed.`; } },
    { say: 'Rougher measurements hide more of the real link.', do: ['Reported hours', 3], next: 'Put the idea into words', get hint() { return `With reliability ${V.measure.test?.R}, the correlation is ${V.measure.test?.r}.`; } },
    { say: 'Random measurement errors make real links look weaker. Knowing the reliability lets you correct for them.', do: ['Reported hours', 2], hint: 'Reliability is the share of the spread in reported hours that comes from real differences between students.' }],
  start() {
    const RS = [1, 0.8, 0.5, 0.25], t = arr(N, (i) => NZ[i]), sc = arr(N, (i) => 0.6 * NZ[i] + 0.8 * NZ2[i]), e = arr(N, Z); let R = 1, rep = false;
    slider((v) => (v ? `Reported hours: reliability ${RS[v]}` : 'Reported hours: exact (reliability 1)'), 0, 3, 1, 0, (v) => { R = RS[v]; cur.draw(); }); choose(['Real hours', 'Reported hours'], 'Real hours', (q) => { rep = q !== 'Real hours'; });
    const S = (v) => 0.5 + v / 8, SX = (v) => 0.5 + v / 11;
    return () => {
      const xr = t.map((v, i) => v + Math.sqrt((1 - R) / R) * e[i]), x = rep ? xr : t, r = corr(x, sc), b = slope(x, sc), mx = mean(x), my = mean(sc);
      V.measure.test = { R, r: r.toFixed(2), r0: corr(t, sc).toFixed(2), rv: r, b };
      /* Hours run from −5.5 to 5.5 spreads; the rare report beyond sits at the edge and is counted there. */
      const out = [x.filter((v) => SX(v) < 0).length, x.filter((v) => SX(v) > 1).length]; V.measure.test.out = out;
      zoomT = 1.1; for (let i = 0; i < N; i++) put(i, clamp(SX(x[i]), 0, 1), S(sc[i]), ramp(0.5 + t[i] / 4.4));
      over = () => { ends('fewer hours', 'more hours', 'higher score', 'lower score'); bold([[px(0), py(S(my + b * (-5.5 - mx)))], [px(1), py(S(my + b * (5.5 - mx)))]], '#fff', 2); edges({ out }); };
      say(`${rep ? `Reported hours, reliability ${R}` : 'Real hours'}: correlation ${r.toFixed(2)}.`);
    };
  } });
