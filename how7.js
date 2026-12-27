// Worked math for the eight newest pages. Every shown sum is made from the shown, rounded numbers.

/* Types of data: counts and shares work for named groups; averaging their code numbers doesn't. */
V.datatypes.how = {
  title: () => 'What arithmetic each kind of data allows',
  start: () => ({ o: 'listed' }),
  render(s) {
    const c = [9, 5, 3, 3], names = ['coffee', 'tea', 'juice', 'water'], code = s.o === 'listed' ? [1, 2, 3, 4] : [4, 3, 2, 1], tot = hSum(c.map((v, j) => v * code[j])), avg = tot / 20, w = [2.1, 3.4, 3.9, 5.2, 12.4], wm = hSum(w) / 5;
    return `<p>Twenty customers ordered drinks, and five of them timed their wait. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('share =', ['c1', 'count', 'step 1', 1], '÷', ['c2', '20', 'customers', 2])}<p class="res">Coffee: <b>45%</b> of the orders</p>
      ${hTry(s, 'o', ['listed', 'reversed'], (v) => (v === 'listed' ? 'Codes 1 to 4' : 'Codes 4 to 1'), 'Number the drinks another way.')}
      ${card(1, 'c1', 'Count each group', `<p>${names.map((t, j) => `${t} ${c[j]}`).join(', ')}.</p><p class="calc">${c.join(' + ')} = 20</p>`)}
      ${card(2, 'c2', 'Shares', `<p class="calc">${c[0]} ÷ 20 = ${paint('c2', '0.45')}<br>${c[1]} ÷ 20 = 0.25</p><p>Counts and shares make sense for named groups, in any order.</p>`)}
      ${card(3, 'c3', 'An average of code numbers', `<p>Suppose a spreadsheet stores the drinks as numbers: ${names.map((t, j) => `${t} ${code[j]}`).join(', ')}.</p><p class="calc">(${c.map((v, j) => `${v} × ${code[j]}`).join(' + ')}) ÷ 20 = ${paint('c3', f1(avg))}</p><p>The average code is ${f1(avg)}. Renumber the drinks and the answer changes, though nobody ordered anything different, so the average of a code means nothing.</p>`)}
      ${card(4, 'c4', 'Numbers allow averages', `<p>Five waits, in minutes: ${w.join(', ')}.</p><p class="calc">(${w.join(' + ')}) ÷ 5 = ${paint('c4', f1(wm))}</p><p>The middle wait is 3.9 minutes. One long wait pulls the average above four of the five waits, which a pile on a scale would show.</p>`)}
      ${card(5, '', 'Pick the chart', `<p>Named groups: bars, in any order. Ordered groups: bars, in their order. Numbers: a pile or dot plot on a scale. Keep lines for things with a real order, such as time.</p>`)}`;
  },
};

/* Peeking: one researcher's running result, checked at each look. */
V.peek.how = {
  title: (s) => `How ${s.L === 1 ? 'one look' : `${s.L} looks`} can find a difference that isn’t there`,
  start: () => ({ L: 5 }),
  render(s) {
    /* A path that drifts up by luck, so that peeking catches it partway. */
    const tilt = [0.9, 1.6, 2.3, 2.9, 3.3, 3.6, 3.7, 3.6, 3.4, 3.1, 2.8, 2.6, 2.4, 2.2, 2.0, 1.8, 1.7, 1.5, 1.4, 1.2], Sv = tilt.map((z, k) => r1(z * Math.sqrt(10 * (k + 1)))), looks = arr(s.L, (k) => Math.round((20 * (k + 1)) / s.L));
    const rows = looks.map((m) => { const n = 10 * m, z = r2(Sv[m - 1] / Math.sqrt(n)); return { n, S: Sv[m - 1], root: r2(Math.sqrt(n)), z }; }), hit = rows.find((r) => Math.abs(Sv[r.n / 10 - 1] / r.root) > 1.96);
    return `<p>One researcher tests an app that does nothing. Each person’s score change is pure luck, and the researcher adds them up. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('score =', ['c1', 'total so far', 'step 1', 1], '÷', ['c2', '√people', 'step 2', 2])}<p class="res">${hit ? `Stopped after <b>${hit.n} people</b>, with a “finding” that is only luck` : 'Never crossed 1.96: <b>no finding</b>, correctly'}</p>
      ${hTry(s, 'L', [1, 5, 20], (v) => (v === 1 ? 'One look' : `${v} looks`), 'Change how often the researcher looks.')}
      ${card(1, 'c1', 'The running total', `<p>After each group of 10 people, the total of their score changes so far:</p><p>${looks.map((m) => `${10 * m} people: ${f1(Sv[m - 1])}`).join(', ')}.</p>`)}
      ${card(2, 'c2', 'The score at each look', `<p>A fair score divides the total by the square root of the number of people:</p><p class="calc">${rows.slice(0, 4).map((r) => `${f1(r.S)} ÷ ${f2(r.root)} = ${f2(r.S / r.root)}`).join('<br>')}</p>`)}
      ${card(3, 'c3', 'The rule', `<p>Above 1.96, the result counts as a finding at the 5% level.</p>${hit ? `<p>At ${hit.n} people the score passed 1.96, and the researcher stopped. Looking only at the end, after 200 people, the score would have been ${f2(Sv[19] / Math.sqrt(200))}: nothing.</p>` : '<p>The score never passed 1.96 at a look, so the researcher found nothing, which is right: the app does nothing.</p>'}`)}
      ${card(4, 'c4', 'Over many researchers', `<p>With one look, 5 in 100 researchers find a difference by luck. With 5 looks, about 14 in 100. With 20 looks, about 25 in 100. Planned designs use a stricter cutoff at each look, for example about 2.41 for 5 looks, to keep the total at 5 in 100.</p>`)}`;
  },
};

/* The size of a difference against its p-value. */
V.effect.how = {
  title: (s) => `How ${s.d} extra minutes with ${many(s.n)} people per group is judged`,
  start: () => ({ d: 20, n: 100 }),
  render(s) {
    const se = r2(60 * Math.sqrt(2 / s.n)), z = r2(s.d / se), p = 2 * (1 - PHI(z)), dd = r2(s.d / 60), u3 = Math.round(100 * PHI(dd));
    return `<p>People sleep about 7 hours, give or take 60 minutes. A pill adds ${s.d} minutes on average. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('size =', ['c1', `${s.d}`, 'minutes gained', 1], '÷', ['c2', '60', 'usual spread', 2], ' score =', ['c3', `${s.d} ÷ ${f2(se)}`, 'step 3', 3])}<p class="res">Size: ${f2(dd)} of the usual spread. p ${p < 0.001 ? 'below 0.001' : `= ${fmtP(p)}`}</p>
      ${hTry(s, 'd', [3, 20, 45], (v) => `${v} minutes`, 'Change the gain.')}${hTry(s, 'n', [10, 100, 10000], (v) => `${many(v)} per group`, 'Change the study size.')}
      ${card(1, 'c1', 'The gain', `<p>On average, people on the pill sleep ${s.d} minutes longer.</p>`)}
      ${card(2, 'c2', 'The size of the gain', `<p>Compare the gain with how much people usually differ:</p><p class="calc">${s.d} ÷ 60 = ${paint('c2', f2(dd))}</p><p>A typical person on the pill sleeps longer than about ${u3}% of people without it. Near 50% means the groups almost match.</p>`)}
      ${card(3, 'c3', 'The p-value', `<p>The difference between two averages wobbles by about 60 × √(2 ÷ people per group):</p><p class="calc">60 × √(2 ÷ ${many(s.n)}) = ${f2(se)}<br>${s.d} ÷ ${f2(se)} = ${paint('c3', f2(z))}</p><p>A score of ${f2(z)} gives p ${p < 0.001 ? 'below 0.001' : `= ${fmtP(p)}`}. ${z > 1.96 ? 'The difference is unlikely to be luck.' : 'Luck could easily explain the difference.'}</p>${s.n === 10 ? '<p>The normal curve assumes the spread of 60 minutes is known. With only 10 people per group and the spread measured from them, Student’s t gives a somewhat larger p-value.</p>' : ''}`)}
      ${card(4, 'c4', 'Two questions, two answers', `<p>The p-value shrinks as the study grows, whatever the size. The size doesn’t depend on the study at all. ${s.d === 3 ? 'Three minutes is too small to notice, however small the p-value.' : s.d === 45 ? 'Forty-five minutes would matter, even when a small study can’t pin the gain down.' : 'Twenty minutes is a gain a person might notice.'}</p>`)}`;
  },
};

/* Collider bias: counting restaurants that stay open. */
V.collider.how = {
  title: (s) => `How closing restaurants links food and location (${s.p}% have good food)`,
  start: () => ({ p: 50 }),
  render(s) {
    const gg = s.p / 2, gb = s.p / 2, bg = (100 - s.p) / 2, bb = (100 - s.p) / 2, open = gg + gb + bg;
    return `<p>A town has 100 restaurants. Half have a good location, and ${s.p}% have good food, unrelated to the location. A restaurant closes only if both are bad. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('good food among good spots =', ['c3', `${f0(gg)} ÷ ${f0(gg + bg)}`, 'step 3', 3], ' among bad spots =', ['c4', `${f0(gb)} ÷ ${f0(gb)}`, 'step 4', 4])}<p class="res">Among open restaurants: <b>${s.p}%</b> against <b>100%</b></p>
      ${hTry(s, 'p', [30, 50, 70], (v) => `${v}% good food`, 'Change how many have good food.')}
      ${card(1, 'c1', 'All restaurants', `<p class="calc">${f0(gg)} + ${f0(gb)} + ${f0(bg)} + ${f0(bb)} = 100</p><p>Good food and good spot: ${f0(gg)}. Good food, bad spot: ${f0(gb)}. Bad food, good spot: ${f0(bg)}. Both bad: ${f0(bb)}.</p>`)}
      ${card(2, 'c2', 'Close the worst', `<p>The ${f0(bb)} restaurants with bad food in a bad spot close.</p><p class="calc">${f0(gg)} + ${f0(gb)} + ${f0(bg)} = ${paint('c2', f0(open))}</p>`)}
      ${card(3, 'c3', 'Open, in a good spot', `<p class="calc">${f0(gg)} ÷ ${f0(gg + bg)} = ${f2(gg / (gg + bg))}</p><p>The same ${s.p}% as in the whole town.</p>`)}
      ${card(4, 'c4', 'Open, in a bad spot', `<p class="calc">${f0(gb)} ÷ ${f0(gb)} = 1</p><p>Every open restaurant in a bad spot has good food: it would have closed otherwise. So among open restaurants, a good spot goes with worse food.</p>`)}
      ${card(5, '', 'The lesson', `<p>Food and location were unrelated until the closing picked who was left. Any sample picked by a shared result, such as survival, admission or publication, can do the same.</p>`)}`;
  },
};

/* Sensitivity, specificity and what a positive result means. */
V.sens.how = {
  title: (s) => `What a positive result means when ${s.p}% are sick`,
  start: () => ({ p: 10 }),
  render(s) {
    const n = 10000, sick = (n * s.p) / 100, well = n - sick, tp = Math.round(sick * 0.73), fp = Math.round(well * 0.16), ppv = tp / (tp + fp);
    return `<p>The test from the page, with the cutoff at 5.5: it catches 73% of sick people and clears 84% of healthy people. Test 10,000 people. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('sick among positives =', ['c3', many(tp), 'sick and positive', 3], '÷', ['c4', `${many(tp)} + ${many(fp)}`, 'all positives', 4])}<p class="res"><b>${Math.round(100 * ppv)}%</b> of positives are sick</p>
      ${hTry(s, 'p', [1, 10, 50], (v) => `${v}% sick`, 'Change how common the illness is.')}
      ${card(1, 'c1', 'Who is sick', `<p class="calc">10,000 × ${s.p}% = ${many(sick)}<br>10,000 − ${many(sick)} = ${many(well)}</p>`)}
      ${card(2, 'c2', 'Sensitivity and specificity', `<p>Sensitivity is the share of sick people who test positive: 73%. Specificity is the share of healthy people who test negative: 84%, so 16% of healthy people test positive by mistake.</p>`)}
      ${card(3, 'c3', 'The positives', `<p class="calc">${many(sick)} × 0.73 = ${paint('c3', many(tp))}<br>${many(well)} × 0.16 = ${many(fp)}</p><p>Sick people who test positive, then healthy people who test positive.</p>`)}
      ${card(4, 'c4', 'Sick among the positives', `<p class="calc">${many(tp)} ÷ (${many(tp)} + ${many(fp)}) = ${f3(ppv)}</p><p>${s.p === 1 ? 'With a rare illness, false alarms swamp the real cases.' : s.p === 50 ? 'When half the people are sick, a positive result is much more telling.' : 'Even with a good test, many positives are false alarms.'}</p>`)}
      ${card(5, '', 'The ROC curve', `<p>Moving the cutoff trades sensitivity against specificity. The area under the ROC curve, 0.87 here, is the chance that a random sick person scores above a random healthy one.</p>`)}`;
  },
};

/* Cross-validation of the simplest model: guess the average of the training days. */
V.cv.how = {
  title: (s) => `How cross-validation tests a model (turn ${s.k} of 5)`,
  start: () => ({ k: 1 }),
  render(s) {
    const y = [46, 37, 62, 49, 41, 35, 60, 54, 45, 34], fold = (i) => Math.floor(i / 2) + 1, I = arr(10, (i) => i), tr = I.filter((i) => fold(i) !== s.k), te = I.filter((i) => fold(i) === s.k), m = r1(hSum(tr.map((i) => y[i])) / 8);
    const miss = (i, mm) => r1(Math.abs(y[i] - mm)), turn = arr(5, (k) => { const t = I.filter((i) => fold(i) !== k + 1), mm = r1(hSum(t.map((i) => y[i])) / 8); return I.filter((i) => fold(i) === k + 1).map((i) => miss(i, mm)); }).flat(), cvm = r2(hSum(turn) / 10), all = r1(hSum(y) / 10), trm = r2(hSum(I.map((i) => miss(i, all))) / 10);
    const sub = (i, mm) => (y[i] >= mm ? `${y[i]} − ${f1(mm)}` : `${f1(mm)} − ${y[i]}`);
    return `<p>Ten days of ice cream sales. The simplest model guesses the average of the days it learned from. Days 1 and 2 form the first group of test days, days 3 and 4 the second, and so on. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('test miss =', ['c4', 'average of 10 misses', 'step 4', 4], ' training miss =', ['c1', f2(trm), 'step 5', 5])}<p class="res">Unseen days: <b>${f2(cvm)} cones</b>; the days it learned from: ${f2(trm)} cones</p>
      ${hTry(s, 'k', [1, 2, 3, 4, 5], (v) => `Turn ${v}`, 'Show another turn.')}
      ${card(1, 'c1', 'Hold back two days', `<p>Sales: ${y.join(', ')}. In turn ${s.k}, days ${te[0] + 1} and ${te[1] + 1} are hidden.</p>`)}
      ${card(2, 'c2', 'Learn from the other eight', `<p class="calc">(${tr.map((i) => y[i]).join(' + ')}) ÷ 8 = ${paint('c2', f1(m))}</p>`)}
      ${card(3, 'c3', 'Test on the hidden days', `<p class="calc">${te.map((i) => `${sub(i, m)} = ${f1(miss(i, m))}`).join('<br>')}</p>`)}
      ${card(4, 'c4', 'Every day takes a turn', `<p>Doing the same in all five turns gives ten misses on unseen days:</p><p class="calc">(${turn.map(f1).join(' + ')}) ÷ 10 = ${paint('c4', f2(cvm))}</p>`)}
      ${card(5, 'c1', 'Against the training miss', `<p>Guessing the average of all ten days, and testing on the same ten days, misses by ${f2(trm)} cones on average. The honest test on unseen days gives ${f2(cvm)}: a model usually looks better on the days it learned from, because it has partly learned their luck.</p>`)}`;
  },
};

/* Meta-analysis: weight each study by its precision, with and without the unpublished ones. */
V.meta.how = {
  title: (s) => `How four studies combine (${s.w === 'all' ? 'all of the studies' : 'published studies only'})`,
  start: () => ({ w: 'all' }),
  render(s) {
    const st = [['A', 6.0, 2.5, true], ['B', 0.5, 1.5, false], ['C', 2.2, 1.0, true], ['D', 1.0, 0.8, false]], use = st.filter((q) => s.w === 'all' || q[3]), wt = (q) => r2(1 / q[2] ** 2), num = r2(hSum(use.map((q) => wt(q) * q[1]))), den = r2(hSum(use.map(wt))), pool = r2(num / den);
    return `<p>Four studies measured the same treatment. Each gives a gain and a standard error, which is smaller for bigger studies. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('combined =', ['c3', f2(num), 'weighted gains', 3], '÷', ['c4', f2(den), 'total weight', 2])}<p class="res">Combined gain: <b>${f2(pool)}</b> points</p>
      ${hTry(s, 'w', ['all', 'published'], (v) => (v === 'all' ? 'All four' : 'Published only'), 'Choose which studies count.')}
      ${card(1, 'c1', 'The studies', `<p>${st.map((q) => `${q[0]}: gain ${f1(q[1])}, standard error ${f1(q[2])}${q[3] ? ', published' : ', not published'}`).join('. ')}.</p><p>A and C cleared the usual bar for a clear result, so a journal took them. B and D found little and stayed in a drawer.</p>`)}
      ${card(2, 'c4', 'Weights', `<p>Each study counts by 1 ÷ its standard error squared:</p><p class="calc">${use.map((q) => `1 ÷ ${f1(q[2])}² = ${f2(wt(q))}`).join('<br>')}</p><p class="calc">${use.map((q) => f2(wt(q))).join(' + ')} = ${paint('c4', f2(den))}</p>`)}
      ${card(3, 'c3', 'Weighted gains', `<p class="calc">${use.map((q) => `${f2(wt(q))} × ${f1(q[1])}`).join(' + ')} = ${paint('c3', f2(num))}</p>`)}
      ${card(4, 'c2', 'Combine', `<p class="calc">${f2(num)} ÷ ${f2(den)} = ${f2(pool)}</p><p>${s.w === 'all' ? 'With every study counted, the combined gain is 1.56.' : 'Counting only the published studies gives 2.72, much higher than the 1.56 from all four.'}</p>`)}
      ${card(5, '', 'Why it matters', `<p>The unpublished studies were not worse; they were unlucky or honest about a small gain. Leaving them out pushes a combined answer up. Registries that record studies before they start let a meta-analysis find them.</p>`)}`;
  },
};

/* Measurement error: how reliability shrinks a correlation, and how to correct for it. */
V.measure.how = {
  title: (s) => `How rough reports weaken a link (reliability ${s.R})`,
  start: () => ({ R: 0.5 }),
  render(s) {
    const ev = r2((1 - s.R) / s.R), R = s.R, obs = r2(0.6 * Math.sqrt(R)), fix = r2(obs / Math.sqrt(R));
    return `<p>Real study hours and test scores have a correlation of 0.6. Reported hours add a random error that has nothing to do with scores. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('seen =', ['c1', '0.6', 'real link', 1], '×', ['c2', `√${R}`, 'reliability, step 2', 2])}<p class="res">Correlation with reported hours: <b>${f2(obs)}</b></p>
      ${hTry(s, 'R', [1, 0.8, 0.5, 0.25], (v) => `Reliability ${v}`, 'Change how rough the reports are.')}
      ${card(1, 'c1', 'The real link', `<p>Measured with real hours, the correlation is 0.6.</p>`)}
      ${card(2, 'c2', 'Reliability', `<p>Real hours vary by 1 unit squared. The errors add ${f2(ev)} more. Reliability is the real share of the total:</p><p class="calc">1 ÷ (1 + ${f2(ev)}) = ${paint('c2', `${R}`)}</p>`)}
      ${card(3, 'c3', 'The link you see', `<p class="calc">0.6 × √${R} = ${paint('c3', f2(obs))}</p><p>The slope of the best line shrinks even more: by the reliability itself, from 0.6 to ${f2(0.6 * R)}.</p>`)}
      ${card(4, 'c4', 'Correct for it', `<p>If you know the reliability, from measuring the same students twice, you can undo the shrinking:</p><p class="calc">${f2(obs)} ÷ √${R} = ${paint('c4', f2(fix))}</p><p>Close to the real 0.6, apart from rounding.</p>`)}`;
  },
};
