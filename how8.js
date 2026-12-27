// Worked math for the five pages added after the fifth review. Every shown sum is made from the shown, rounded numbers.

/* k-means by hand: six shoppers, two centers, pass by pass. */
V.cluster.how = {
  title: (s) => `How k-means finds two groups (pass ${s.p})`,
  start: () => ({ p: 1 }),
  render(s) {
    const P = [['A', 1, 2], ['B', 2, 1], ['C', 2, 3], ['D', 7, 6], ['E', 8, 8], ['F', 9, 7]], sq = (v) => v * v;
    let c = [[1, 2], [3, 1]], g, prev = null, d;
    for (let pass = 1; pass <= s.p; pass++) {
      if (pass > 1) prev = g;
      d = P.map(([, x, y]) => c.map(([cx, cy]) => r2(sq(x - cx) + sq(y - cy)))); g = d.map((q) => (q[0] <= q[1] ? 0 : 1));
      if (pass < s.p) c = [0, 1].map((k) => { const m = P.filter((_, i) => g[i] === k); return [r2(hSum(m.map((q) => q[1])) / m.length), r2(hSum(m.map((q) => q[2])) / m.length)]; });
    }
    const same = prev && prev.every((v, i) => v === g[i]), grp = (k) => P.filter((_, i) => g[i] === k), nc = [0, 1].map((k) => { const m = grp(k); return [r2(hSum(m.map((q) => q[1])) / m.length), r2(hSum(m.map((q) => q[2])) / m.length)]; });
    const tot = r2(hSum(d.map((q, i) => q[g[i]]))), term = (v, cv) => (v >= cv ? `(${v} − ${f2(cv)})²` : `(${f2(cv)} − ${v})²`);
    return `<p>Six shoppers, each with visits a month and spending per visit. k-means looks for two groups. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('center =', ['c3', 'average of its shoppers', 'step 3', 3], ' total =', ['c4', f2(tot), 'step 4', 4])}<p class="res">Pass ${s.p}: groups ${grp(0).map((q) => q[0]).join(', ')} and ${grp(1).map((q) => q[0]).join(', ')}${same ? '; <b>nothing changed, so k-means stops</b>' : ''}</p>
      ${hTry(s, 'p', [1, 2, 3], (v) => `Pass ${v}`, 'Show another pass.')}
      ${card(1, 'c1', 'The shoppers and the centers', `<p>${P.map(([n, x, y]) => `${n} (${x}, ${y})`).join(', ')}.</p><p>${s.p === 1 ? 'Start with two centers: (1, 2) and (3, 1).' : `The centers from the last pass: (${f2(c[0][0])}, ${f2(c[0][1])}) and (${f2(c[1][0])}, ${f2(c[1][1])}).`}</p>`)}
      ${card(2, 'c2', 'Join the nearest center', `<p>Squared distance: the gap in visits squared plus the gap in spending squared.</p><p class="calc">${P.map(([, x, y], i) => `${term(x, c[g[i]][0])} + ${term(y, c[g[i]][1])} = ${f2(d[i][g[i]])}`).join('<br>')}</p><p>Each line uses the nearer center. ${P.map(([n], i) => `${n} ${f2(d[i][0])} against ${f2(d[i][1])}`).join('; ')}.</p>`)}
      ${card(3, 'c3', 'Move each center', `<p class="calc">(${grp(0).map((q) => q[1]).join(' + ')}) ÷ ${grp(0).length} = ${paint('c3', f2(nc[0][0]))}<br>(${grp(0).map((q) => q[2]).join(' + ')}) ÷ ${grp(0).length} = ${f2(nc[0][1])}<br>(${grp(1).map((q) => q[1]).join(' + ')}) ÷ ${grp(1).length} = ${f2(nc[1][0])}<br>(${grp(1).map((q) => q[2]).join(' + ')}) ÷ ${grp(1).length} = ${f2(nc[1][1])}</p><p>New centers: (${f2(nc[0][0])}, ${f2(nc[0][1])}) and (${f2(nc[1][0])}, ${f2(nc[1][1])}).</p>`)}
      ${card(4, 'c4', 'The total never rises', `<p class="calc">${d.map((q, i) => f2(q[g[i]])).join(' + ')} = ${paint('c4', f2(tot))}</p><p>${s.p === 1 ? 'Starting centers placed badly give a big total.' : same ? 'No shopper switched groups, so the centers stay put and the passes stop.' : 'Moving the centers and switching shoppers lowered the total.'}</p>`)}
      ${card(5, '', 'How many groups?', `<p>Ask for three groups and the total falls again, and again for four. A smaller total is not evidence of more real types: look for the number of groups after which the total stops falling fast.</p>`)}`;
  },
};

/* A rank test by hand: eight people, with and without the stuck one. */
V.rank.how = {
  title: (s) => `How a rank test compares two groups (${s.k === 'stuck' ? 'one person stuck' : 'nobody stuck'})`,
  start: () => ({ k: 'stuck' }),
  render(s) {
    const A = [5.1, 6.0, 7.4, s.k === 'stuck' ? 120 : 8.2], B = [8.9, 10.5, 11.2, 12.6], all = [...A, ...B], ord = [...all].sort((x, y) => x - y), rk = (v) => ord.indexOf(v) + 1, RA = A.map(rk), R = hSum(RA);
    const splits = []; for (let a = 1; a <= 8; a++) for (let b = a + 1; b <= 8; b++) for (let c = b + 1; c <= 8; c++) for (let d = c + 1; d <= 8; d++) splits.push(a + b + c + d);
    const far = splits.filter((t) => Math.abs(t - 18) >= Math.abs(R - 18)).length, ma = hSum(A) / 4, mb = hSum(B) / 4, U = 16 - (R - 10);
    return `<p>Four people solved a puzzle with a hint and four without. Times in minutes. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('hinted rank total =', ['c2', RA.join(' + '), 'step 2', 2], ' chance =', ['c4', `${far} ÷ 70`, 'step 4', 4])}<p class="res">Hinted ranks add to <b>${R}</b>; p = ${f3(far / 70)}</p>
      ${hTry(s, 'k', ['none', 'stuck'], (v) => (v === 'stuck' ? 'One gets stuck' : 'Nobody stuck'), 'Let one hinted person get stuck.')}
      ${card(1, 'c1', 'Averages', `<p class="calc">(${A.map(f1).join(' + ')}) ÷ 4 = ${paint('c1', f2(ma))}<br>(${B.map(f1).join(' + ')}) ÷ 4 = ${f2(mb)}</p><p>${ma > mb ? 'One stuck person makes the hinted group look slower on average, though three of the four finished before everyone without a hint.' : 'With a hint, people finished faster on average.'}</p>`)}
      ${card(2, 'c2', 'Ranks', `<p>Put all eight times in order and number them from 1, the fastest: ${ord.map((v) => `${f1(v)} (${rk(v)})`).join(', ')}.</p><p class="calc">${RA.join(' + ')} = ${paint('c2', R)}</p><p>${s.k === 'stuck' ? 'The stuck person is simply 8th, the same as if the wait had been 13 minutes.' : 'The four hinted people hold the first four places.'}</p>`)}
      ${card(3, 'c3', 'Pairs that finished first', `<p>Compare each hinted person with each of the others: 4 × 4 = 16 pairs. The count of pairs in which the hinted person finished first comes straight from the rank total:</p><p class="calc">4 × 4 − (${R} − 4 × 5 ÷ 2) = ${paint('c3', U)}</p><p>${U} of 16 pairs. Statisticians call the count the Mann–Whitney U.</p>`)}
      ${card(4, 'c4', 'Could luck do this?', `<p>If the hint did nothing, every way of choosing which 4 of the 8 people got it would be equally likely: 70 ways. The rank total is 18 on average. In ${far} of the 70 ways, the total is at least as far from 18 as ${R}:</p><p class="calc">${far} ÷ 70 = ${paint('c4', f3(far / 70))}</p>`)}
      ${card(5, '', 'Why ranks', `<p>The stuck person changed the average from ${f2((5.1 + 6.0 + 7.4 + 8.2) / 4)} to ${f2((5.1 + 6.0 + 7.4 + 120) / 4)} minutes, but changed the rank total only from 10 to 14. A rank test answers whether one group tends to finish ahead, and one wild value can’t take over.</p>`)}`;
  },
};

/* Difference in differences from four averages. */
V.did.how = {
  title: (s) => `How two towns separate the lanes from everything else (${s.t === 'same' ? 'same trends' : 'different trends'})`,
  start: () => ({ t: 'same' }),
  render(s) {
    const eb = 145, ea = s.t === 'same' ? 175 : 191, ab = 105, aa = 115, er = ea - eb, ar = aa - ab, est = er - ar;
    return `<p>Average cyclists a day, in the year before the lanes and the year after. Elmton opened bike lanes; Ashby didn’t. The lanes really add 20 a day. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('lanes =', ['c2', `${er}`, 'Elmton’s change', 2], '−', ['c3', `${ar}`, 'Ashby’s change', 3])}<p class="res">Credit for the lanes: <b>${est} cyclists a day</b>${est === 20 ? ', the truth' : `, but the truth is 20`}</p>
      ${hTry(s, 't', ['same', 'apart'], (v) => (v === 'same' ? 'Same trends' : 'Different trends'), 'Let Elmton grow faster on its own.')}
      ${card(1, 'c1', 'Four averages', `<p>Elmton: ${eb} before, ${ea} after. Ashby: ${ab} before, ${aa} after.</p>`)}
      ${card(2, 'c2', 'Elmton’s change', `<p class="calc">${ea} − ${eb} = ${paint('c2', er)}</p><p>Before and after alone would give the lanes all ${er}.</p>`)}
      ${card(3, 'c3', 'Ashby’s change', `<p class="calc">${aa} − ${ab} = ${paint('c3', ar)}</p><p>Cycling grew by ${ar} a day without any new lanes.</p>`)}
      ${card(4, 'c4', 'The difference of the differences', `<p class="calc">${er} − ${ar} = ${paint('c4', est)}</p><p>The same answer, another way: Elmton without the lanes would have reached ${eb} + ${ar} = ${eb + ar}, and it reached ${ea}.</p><p class="calc">${eb} + ${ar} = ${eb + ar}<br>${ea} − ${eb + ar} = ${ea - eb - ar}</p>`)}
      ${card(5, '', 'The condition', `${s.t === 'same' ? '<p>Here both towns gain the same amount each year apart from the lanes, so Ashby’s change is a fair stand-in for Elmton’s.</p>' : `<p>Here Elmton gains 0.045 more cyclists a day, every day, for reasons that have nothing to do with the lanes. Over the 350 days between the middle of one year and the middle of the next:</p><p class="calc">0.045 × 350 = 15.75</p><p>So the answer of ${est} is about 16 too high.</p>`}<p>Check the time before the change: the two places should move together.</p>`)}`;
  },
};

/* A Poisson model's average and spread at one traffic level. */
V.poisreg.how = {
  title: (s) => `What a Poisson model predicts for ${many(s.x * 1000)} cars a day`,
  start: () => ({ x: 10 }),
  render(s) {
    const l = r2(-1.6 + 0.19 * s.x), m = r2(Math.exp(l)), nx = r2(m * 1.21), sd = r2(Math.sqrt(m)), hi = r2(m + 2 * sd), lo = r2(m - 2 * sd);
    return `<p>The model from the page: the logarithm of the average number of crashes a year is −1.6 + 0.19 × thousands of cars a day. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('log of average =', ['c1', '−1.6', 'start', 1], '+', ['c2', `0.19 × ${s.x}`, 'traffic', 1])}<p class="res">Average: <b>${f2(m)} crashes a year</b></p>
      ${hTry(s, 'x', [1, 10, 20], (v) => `${many(v * 1000)} cars`, 'Change the traffic.')}
      ${card(1, 'c1', 'The logarithm of the average', `<p class="calc">−1.6 + 0.19 × ${s.x} = ${paint('c1', f2(l))}</p>`)}
      ${card(2, 'c2', 'Undo the logarithm', `<p>Raise e, about 2.718, to the power ${f2(l)}: the average is ${paint('c2', f2(m))} crashes a year. An average found this way is never below zero.</p>`)}
      ${card(3, 'c3', 'One more thousand cars', `<p>Adding 0.19 to a logarithm multiplies the average by e to the power 0.19, which is 1.21:</p><p class="calc">${f2(m)} × 1.21 = ${paint('c3', f2(nx))}</p><p>Each extra 1,000 cars a day multiplies the average by 1.21, an increase of 21%, whatever the traffic.</p>`)}
      ${card(4, 'c4', 'The spread', `<p>For a Poisson count, the variance equals the average, so the standard deviation is its square root:</p><p class="calc">√${f2(m)} = ${paint('c4', f2(sd))}<br>${f2(m)} + 2 × ${f2(sd)} = ${f2(hi)}</p><p>${lo > 0 ? `Most counts fall between about ${f2(lo)} and ${f2(hi)}.` : `Most counts fall between 0 and about ${f2(hi)}.`} Busier corners have both a higher average and a wider spread.</p>`)}`;
  },
};

/* Ridge and lasso on single weights, for measurements on the same scale and unrelated to each other. */
V.lasso.how = {
  title: (s) => `How ridge and lasso change four weights (penalty ${s.l})`,
  start: () => ({ l: 3 }),
  render(s) {
    const w = [['size', 30], ['age', -20], ['paint color', 4], ['street number', -2.5]], rid = w.map(([, v]) => r2(v / (1 + s.l))), las = w.map(([, v]) => Math.sign(v) * Math.max(0, Math.abs(v) - s.l));
    return `<p>Four least-squares weights, in thousands of dollars per usual spread of each measurement. Size and age matter; paint color and street number got their weights by luck. For measurements on the same scale and unrelated to each other, both penalties work on each weight alone. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('ridge =', ['c2', 'weight ÷ (1 + penalty)', 'step 2', 2], ' lasso =', ['c3', 'size − penalty, or 0', 'step 3', 3])}<p class="res">Lasso keeps <b>${las.filter((v) => v !== 0).length} of 4</b> measurements; ridge keeps all 4</p>
      ${hTry(s, 'l', [0, 3, 10], (v) => (v ? `Penalty ${v}` : 'No penalty'), 'Change the penalty.')}
      ${card(1, 'c1', 'The weights without a penalty', `<p>${w.map(([n, v]) => `${n}: ${f1(v)}`).join(', ')}.</p>`)}
      ${card(2, 'c2', 'Ridge divides', `<p class="calc">${w.map(([, v], i) => `${f1(Math.abs(v))} ÷ (1 + ${s.l}) = ${f2(Math.abs(rid[i]))}`).join('<br>')}</p><p>Every weight shrinks by the same share, keeping its sign, and none reaches zero.</p>`)}
      ${card(3, 'c3', 'Lasso subtracts', `<p class="calc">${w.map(([, v]) => `${f1(Math.abs(v))} − ${s.l} = ${f1(Math.abs(v) - s.l)}`).join('<br>')}</p><p>${w.map(([n, v], i) => `${n}: ${las[i] === 0 ? '0, because the subtraction goes past zero' : f1(las[i])}`).join('; ')}.</p>`)}
      ${card(4, 'c4', 'Choosing the penalty', `<p>${s.l === 0 ? 'With no penalty, the lucky weights stay in the model and add error on new houses.' : s.l === 3 ? 'A penalty of 3 removes street number and shrinks the rest a little.' : 'A penalty of 10 removes both lucky weights, but also shrinks size and age by 10 each, too much.'} Testing each penalty on houses the model hasn’t seen picks the strength.</p>`)}`;
  },
};
