// Worked math for "What should I believe?" (Bayesian statistics) and "What happens next?" (time and random processes).

const hGz = (rnd) => () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
/* A beta curve's height at p, scaled so that its peak is 1. */
const hBeta = (a, b) => { const top = a + b > 2 ? (a - 1) / (a + b - 2) : 0.5, f = (p) => (p <= 0 || p >= 1 ? (p <= 0 ? (a === 1 ? 1 : 0) : b === 1 ? 1 : 0) : Math.exp((a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p))); const m = f(clamp(top, 1e-6, 1 - 1e-6)) || 1; return (p) => f(p) / m; };

/* Bayesian updating: eleven kinds of coin, each weighed by how well it explains the flips. */
V.bayes.how = {
  title: (s) => `How belief changes after ${s.n} flips`,
  start: () => ({ n: 10 }),
  render(s) {
    const h = { 3: 2, 10: 7, 40: 28 }[s.n], t = s.n - h, ps = arr(11, (i) => i / 10), lik = ps.map((p) => p ** h * (1 - p) ** t), best = lik[7], rel = lik.map((v) => r3(v / best)), tot = r3(hSum(rel)), post = rel.map((v) => r3(v / tot)), mean = r2((1 + h) / (2 + s.n));
    return `<p>A coin could be any of 11 kinds, landing heads 0%, 10%, … up to 100% of the time. You flip it ${s.n} times and get ${h} heads. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('belief in a coin =', ['c1', 'start', 'step 1', 1], '×', ['c2', 'fit', 'step 2', 2], '÷', ['c3', f3(tot), 'all fits', 3])}<p class="res">The 70% coin is now believed at <b>${Math.round(post[7] * 100)}%</b>, up from 9%</p>
      ${hTry(s, 'n', [3, 10, 40], (o) => `${o} flips`, 'Flip more.')}
      ${card(1, 'c1', 'Start with no favorite', `<p>Every kind of coin starts equally believable:</p><p class="calc">1 ÷ 11 = ${paint('c1', '0.091')}</p>${hBars(arr(11, () => 1), { col: () => HUE.c1, lab: [[0, '0%'], [5, '50%'], [10, '100%']] })}`)}
      ${card(2, 'c2', 'How well each coin explains the flips', `<p>Multiply the chance of each flip: 0.7 for each head and 0.3 for each tail for the 70% coin. ${s.n === 3 ? '' : 'The numbers get tiny, so compare each coin with the 70% coin.'}</p>${s.n === 3 ? '<p class="calc">0.7 × 0.7 × 0.3 = 0.147<br>0.5 × 0.5 × 0.5 = 0.125</p>' : ''}${hBars(rel, { col: () => HUE.c2, lab: [[0, '0%'], [5, '50%'], [10, '100%']] })}<p class="calc">${rel.map(f3).join(', ')}</p>`)}
      ${card(3, 'c3', 'Multiply and share out', `<p>Every coin started at the same 0.091, so multiplying by it changes nothing until the end. Divide each fit by the total, so that beliefs add up to 1:</p><p class="calc">${rel.map(f3).join(' + ')} = ${f3(tot)}<br>70% coin: ${f3(rel[7])} ÷ ${f3(tot)} = ${paint('c3', f3(post[7]))}</p>${hBars(post, { col: (i) => (i === 7 ? HUE.c3 : HUE.c4), lab: [[0, '0%'], [5, '50%'], [10, '100%']] })}`)}
      ${card(4, 'c4', 'With every possible coin', `<p>Allow every coin from 0% to 100%, not just 11 kinds. Starting flat and seeing ${h} heads and ${t} tails, the belief is a beta curve, and its center is:</p><p class="calc">(1 + ${h}) ÷ (2 + ${s.n}) = ${paint('c4', f2(mean))}</p>`)}
      ${card(5, '', 'More flips, narrower belief', `<p>Each flip rules some coins out a little. With ${s.n} flips, ${post.filter((v) => v > 0.05).length} kinds of coin keep more than 5% of the belief. The spread shrinks roughly as 1 ÷ √(number of flips), and people who start with different reasonable beliefs end up close together.</p>`)}`;
  },
};

/* Conjugate priors: write a belief as imaginary flips, then add the real ones. */
V.conj.how = {
  title: (s) => `How ${s.m} imaginary heads and tails change the answer`,
  start: () => ({ m: 5 }),
  render(s) {
    const a = 1 + s.m + 8, b = 1 + s.m + 2, mean = r2(a / (a + b)), v = (a * b) / ((a + b) ** 2 * (a + b + 1)), vr = +v.toPrecision(3), sd = r2(Math.sqrt(vr)), f0 = hBeta(1 + s.m, 1 + s.m), f1_ = hBeta(a, b), X = (p) => 20 + 300 * p;
    return `<p>You flip a coin 10 times: 8 heads and 2 tails. Before flipping, you thought the coin was probably fair. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('belief center =', ['c3', a, 'heads, real + imaginary', 2], '÷', ['c4', a + b, 'all flips', 2])}<p class="res">= <b>${f2(mean)}</b>, with a spread of about ${f2(sd)}</p>
      ${hTry(s, 'm', [0, 5, 50], (o) => `${o} imaginary of each`, 'How sure were you that the coin is fair?')}
      ${card(1, 'c1', 'Write the belief as flips', `<p>“I believe this as if I had already seen ${s.m} heads and ${s.m} tails,” plus 1 of each for the flat starting shape. ${s.m === 0 ? 'With no imaginary flips, every coin is equally believable.' : s.m >= 50 ? 'Fifty of each is a strong belief in a fair coin.' : 'Five of each is a mild belief in a fair coin.'}</p>${svg(100, `${hPath(arr(101, (i) => [X(i / 100), 86 - 70 * f0(i / 100)]), HUE.c1, 2)}<path d="M20 86H320" stroke="#85748f"/>${hText(20, 98, '0%', '#bdafbd', 'start')}${hText(170, 98, '50%')}${hText(320, 98, '100% heads', '#bdafbd', 'end')}`)}`)}
      ${card(2, 'c3', 'Add the real flips', `<p class="calc">heads: 1 + ${s.m} + 8 = ${paint('c3', a)}<br>tails: 1 + ${s.m} + 2 = ${b}</p><p>The updated belief has the same shape as before, just with bigger counts. Keeping the same shape is what makes the starting belief conjugate.</p>`)}
      ${card(3, 'c4', 'The center of the belief', `<p class="calc">${a} ÷ (${a} + ${b}) = ${paint('c4', f2(mean))}</p>${svg(100, `${hPath(arr(101, (i) => [X(i / 100), 86 - 70 * f0(i / 100)]), HUE.c1, 1.6, ' stroke-dasharray="4 3"')}${hPath(arr(101, (i) => [X(i / 100), 86 - 70 * f1_(i / 100)]), HUE.c3, 2.4)}<path d="M20 86H320" stroke="#85748f"/>${hText(170, 98, '50%')}`)}<p>The dashed teal curve is the belief before; the pink curve is after. ${s.m >= 50 ? 'Ten real flips barely move a belief worth 100 flips.' : 'The real flips pull the belief toward 80% heads.'}</p>`)}
      ${card(4, 'c2', 'How sure', `<p>The spread of a beta belief with ${a} heads and ${b} tails:</p><p class="calc">${a} × ${b} ÷ (${a + b}² × ${a + b + 1}) = ${vr}<br>√${vr} = ${paint('c2', f2(sd))}</p>`)}
      ${card(5, '', 'Other easy pairs', `<p>Counts of events per hour pair with a gamma belief, a measured average pairs with a normal belief, and choices among several options pair with a Dirichlet belief. In each, updating means adding the data to imaginary data.</p>`)}`;
  },
};

/* Hierarchical models: blend each restaurant's own average with the average of all restaurants. */
V.hier.how = {
  title: (s) => `How a restaurant with ${s.n} reviews is scored`,
  start: () => ({ n: 3 }),
  render(s) {
    const w = r2(s.n / (s.n + 4)), est = r1(w * 95 + r2(1 - w) * 80), wB = r2(160 / 164), estB = r1(wB * 82 + r2(1 - wB) * 80), many3 = [[3, 95], [8, 68], [20, 88], [50, 74], [160, 82], [5, 60]].map(([n, y]) => [n, y, r1((n / (n + 4)) * y + (4 / (n + 4)) * 80)]);
    const X = (v) => 20 + (300 * (v - 55)) / 45;
    return `<p>Reviews score restaurants out of 100. The average for all restaurants is 80. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('score =', ['c3', w, 'own weight', 3], '× 95 + ', ['c1', r2(1 - w), 'weight of all', 3], '× 80')}<p class="res">= <b>${f1(est)}</b> for the new restaurant; ${f1(estB)} for the one with 160 reviews of 82</p>
      ${hTry(s, 'n', [3, 20, 100], (o) => `${o} reviews of 95`, 'How many reviews does the new restaurant have?')}
      ${card(1, 'c1', 'Two kinds of differences', `<p>One review differs from its restaurant’s true score by about 10 points. Restaurants’ true scores differ from 80 by about 5 points. Compare them, squared:</p><p class="calc">10² ÷ 5² = ${paint('c1', '4')}</p><p>So knowing how restaurants usually differ is worth about 4 extra reviews of each restaurant.</p>`)}
      ${card(2, 'c2', 'Average review scores', `<p>The new restaurant averages 95 from ${s.n} reviews; the established one averages 82 from 160.</p>`)}
      ${card(3, 'c3', 'How much to trust each average', `<p class="calc">new: ${s.n} ÷ (${s.n} + 4) = ${paint('c3', w)}<br>established: 160 ÷ (160 + 4) = ${wB}</p>`)}
      ${card(4, 'c4', 'Blend', `<p class="calc">new: ${w} × 95 + ${r2(1 - w)} × 80 = ${paint('c4', f1(est))}<br>established: ${wB} × 82 + ${r2(1 - wB)} × 80 = ${f1(estB)}</p>${svg(30 + many3.length * 22, many3.map(([n, y, e], k) => `<path d="M${X(y)} ${16 + k * 22}L${X(e)} ${16 + k * 22}" stroke="${HUE.c2}" stroke-width="2"/>${hDot(X(y), 16 + k * 22, INK, 4)}${hDot(X(e), 16 + k * 22, HUE.c4, 4)}${hText(X(Math.max(y, e)) + 8, 20 + k * 22, `${n} reviews`, '#bdafbd', 'start')}`).join('') + `<path d="M${X(80)} 4V${16 + many3.length * 22}" stroke="${HUE.c1}" stroke-dasharray="4 3"/>`)}<p>White dots are raw averages; violet dots are blended scores. Restaurants with few reviews move far toward 80; those with many barely move.</p>`)}
      ${card(5, '', 'Between two extremes', `<p>Scoring every restaurant alone trusts 3 reviews too much. Giving every restaurant the same 80 ignores real differences. The blend, called partial pooling, sits between, and a full model also learns the 80, 10, and 5 from the data.</p>`)}`;
  },
};

/* Markov chain Monte Carlo: propose a step, accept it with the ratio of heights, repeat. */
V.mcmc.how = {
  title: (s) => `How a hiker explores with steps of ${s.st}`,
  start: () => ({ st: 1 }),
  render(s) {
    const hgt = (x) => Math.exp(-((x + 1.2) ** 2) / 0.8) + 0.6 * Math.exp(-((x - 1.5) ** 2) / 0.6), a = r2(hgt(-0.2)), b = r2(hgt(0.6)), ratio = r2(b / a);
    const rnd = hRand(47), gz = hGz(rnd); let x = 0, acc = 0; const path = []; for (let i = 0; i < 1400; i++) { const y = x + s.st * gz(); if (rnd() < hgt(y) / hgt(x)) { x = y; acc++; } path.push(x); }
    const bins = arr(40, (k) => path.filter((v) => Math.floor((v + 4) * 5) === k).length), rate = r1((100 * acc) / 1400);
    return `<p>A hill with two peaks. The hiker only ever compares heights, never the whole hill. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('chance to step =', ['c3', 'new height', 'step 1', 1], '÷', ['c1', 'old height', 'step 1', 1])}<p class="res">${rate}% of proposed steps accepted</p>
      ${hTry(s, 'st', [0.2, 1, 5], (o) => `Steps of ${o}`, 'Change the step size.')}
      ${card(1, 'c1', 'One proposed step', `<p>The hiker stands at −0.2, where the hill is ${f2(a)} high, and a random step proposes 0.6, where it is ${f2(b)} high.</p><p class="calc">${f2(b)} ÷ ${f2(a)} = ${paint('c3', f2(ratio))}</p><p>The step goes downhill, so take it with a ${Math.round(ratio * 100)}% chance. Uphill steps are always taken.</p>`)}
      ${card(2, 'c2', 'Why only a ratio', `<p>The hill’s total size is unknown, but it cancels in the ratio: twice the height everywhere gives the same ${f2(ratio)}. So the method works for shapes nobody can add up.</p>`)}
      ${card(3, 'c3', 'Many steps', `${hBars(bins, { col: () => HUE.c3, lab: [[0, '−4'], [20, '0'], [39, '4']], extra: (bw, h, mx) => hPath(arr(161, (i) => { const v = -4 + i / 20; return [20 + (v + 4) * 5 * bw, h + 2 - (hgt(v) / 1) * h * 0.95]; }), '#fff', 1.6) })}<p>The bars count where one hiker spent 1,400 steps; the white curve is the hill. ${s.st < 0.5 ? 'Tiny steps are almost always accepted, but the hiker crawls and may not reach the far peak.' : s.st > 3 ? 'Huge steps mostly land in low places and get turned down, so the hiker stands still a lot.' : 'Medium steps visit both peaks in the right proportions.'}</p>`)}
      ${card(4, 'c4', 'How many steps were taken', `<p class="calc">${acc} ÷ 1,400 = ${paint('c4', `${rate}%`)}</p><p>For hills in many directions, about 23% accepted is a good aim.</p>`)}
      ${card(5, '', 'The guarantee', `<p>The rule makes each spot visited in proportion to the height there, in the long run (detailed balance). Early steps, before the hiker settles, are usually thrown away.</p>`)}`;
  },
};

/* Hamiltonian Monte Carlo: a marble rolls by leapfrog steps; energy barely changes, so long moves are kept. */
V.hmc.how = {
  title: (s) => `How a marble rolls with steps of ${s.e}`,
  start: () => ({ e: 0.3 }),
  render(s) {
    const e = s.e, h2 = r2(e / 2), sq2 = (v) => (v < 0 ? `(${f2(v)})²` : `${f2(v)}²`); let q = 1, p = 0.8; const rows = [], H0 = r3(q * q / 2 + p * p / 2), tr = [[q, p]];
    for (let k = 0; k < 3; k++) { const p1 = r2(p - h2 * q), q1 = r2(q + e * p1), p2 = r2(p1 - h2 * q1); rows.push([p, q, p1, q1, p2]); q = q1; p = p2; tr.push([q, p]); }
    for (let k = 3; k < 12; k++) { const p1 = p - (e / 2) * q, q1 = q + e * p1; p = p1 - (e / 2) * q1; q = q1; tr.push([q, p]); }
    const H1 = r3(rows[2][3] ** 2 / 2 + rows[2][4] ** 2 / 2), dH = r3(H1 - H0), dHx = (() => { let a = 1, b = 0.8; for (let k = 0; k < 3; k++) { b -= (e / 2) * a; a += e * b; b -= (e / 2) * a; } return r3((a * a + b * b) / 2 - 0.82); })(), [X, Y] = hBox(-1.8, 1.8, -1.8, 1.8, 200);
    return `<p>The valley is a simple bowl: the depth at position q is q² ÷ 2. The marble starts at q = 1 with a push of 0.8. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('energy =', ['c1', 'q² ÷ 2', 'position', 1], '+', ['c2', 'p² ÷ 2', 'push', 2])}<p class="res">Energy ${f3(H0)} before and ${f3(H1)} after 3 steps: change <b>${minus(f3(dH))}</b></p>
      ${hTry(s, 'e', [0.3, 0.8, 1.6], (o) => `Steps of ${o}`, 'Change the step length.')}
      ${card(1, 'c1', 'Leapfrog: half a push, a move, half a push', `<p>The slope at q is q, and it slows the push. Each step: take ${f2(h2)} times the slope off the push, move by ${e} times the push, then take off another half.</p><p class="calc">${rows.map(([p0, q0, p1, q1, p2], k) => `step ${k + 1}: p ${f2(p0)} − ${f2(h2)} × ${f2(q0)} = ${f2(p1)}, q ${f2(q0)} + ${e} × ${f2(p1)} = ${f2(q1)}, p ${f2(p1)} − ${f2(h2)} × ${f2(q1)} = ${f2(p2)}`).join('<br>')}</p>`)}
      ${card(2, 'c2', Math.abs(dH) < 0.1 ? 'Energy barely changes' : 'Long steps change the energy', `<p class="calc">before: 1² ÷ 2 + 0.8² ÷ 2 = ${f3(H0)}<br>after: ${sq2(rows[2][3])} ÷ 2 + ${sq2(rows[2][4])} ÷ 2 = ${f3(H1)}</p><p>A rolling marble keeps its energy. The steps are not exact, so a small change creeps in${Math.abs(dH) > 0.1 ? ', and with long steps it grows' : ''}.${Math.abs(dH - dHx) >= 0.002 ? ` Rounding each step to two decimals adds a little more: worked without rounding, the change is ${minus(f3(dHx))}.` : ''}</p>`)}
      ${card(3, 'c3', 'Accept or refuse', `<p>Keep the move with chance e (a fixed number, about 2.72) to the minus the energy change, or always if the energy fell. Here that is about ${Math.round(100 * Math.min(1, Math.exp(-dH)))}%. Small energy changes mean long moves are almost always kept.</p>`)}
      ${card(4, 'c4', 'The path', `${svg(200, `<circle cx="${X(0)}" cy="${Y(0)}" r="${X(Math.sqrt(2 * H0)) - X(0)}" fill="none" stroke="#85748f" stroke-dasharray="4 3"/>${hPath(tr.map(([a, b]) => [X(clamp(a, -1.8, 1.8)), Y(clamp(b, -1.8, 1.8))]), HUE.c3, 2)}${tr.map(([a, b]) => hDot(X(clamp(a, -1.8, 1.8)), Y(clamp(b, -1.8, 1.8)), HUE.c3, 3)).join('')}${hText(X(1.8), Y(0) - 6, 'position →', '#bdafbd', 'end')}${hText(X(0) + 6, Y(1.8) + 10, '↑ push', '#bdafbd', 'start')}`)}<p>Each dot is one leapfrog step. A perfect roll would follow the dashed circle of equal energy. ${e > 1.2 ? 'Steps this long drift off the circle.' : 'The steps stay close to it.'}</p>`)}
      ${card(5, '', 'Why rolling beats random steps', `<p>A random-walk hiker turns around constantly and gets almost nowhere. A rolling marble follows the valley and travels far in one move. The No-U-Turn Sampler picks how long to roll by stopping when the marble starts to come back.</p>`)}`;
  },
};

/* Variational inference: pick the bell that fits best by this measure; it hugs one bump. */
const hViCache = {};
V.vi.how = {
  title: () => 'How the best simple bell is chosen',
  start: () => ({ k: 'two' }),
  render(s) {
    const P = { one: (x) => Math.exp(-((x - 0.5) ** 2) / 2), two: (x) => Math.exp(-((x + 1.6) ** 2) / 0.5) + 0.8 * Math.exp(-((x - 1.6) ** 2) / 0.5), skew: (x) => (x > -2 ? Math.exp(-(x + 2) / 1.2) * (x + 2) ** 1.5 : 0) }[s.k];
    const g = arr(1201, (i) => -6 + i / 100), pv = g.map(P), Z = hSum(pv) / 100, lp = pv.map((v) => Math.log(v / Z + 1e-300));
    const kl = (m, sd) => { let a = 0, b = 0; g.forEach((x, i) => { const q = Math.exp(-(((x - m) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI)); if (q > 1e-12) { a += q * lp[i] / 100; b += q / 100; } }); return [a / b, -0.5 * Math.log(2 * Math.PI * Math.E * sd * sd)]; };
    const best = hViCache[s.k] ??= (() => { let o = [0, 1, 1e9]; for (let m = -3; m <= 3.001; m += 0.05) for (let sd = 0.2; sd <= 3.001; sd += 0.05) { const [ep, eq] = kl(m, sd), d = eq - ep; if (d < o[2]) o = [m, sd, d]; } return o; })();
    const [ep, eq] = kl(best[0], best[1]), Ep = r2(ep), Eq = r2(eq), KL = r2(Eq - Ep), mp = hSum(g.map((x, i) => x * pv[i])) / hSum(pv), sp = Math.sqrt(hSum(g.map((x, i) => (x - mp) ** 2 * pv[i])) / hSum(pv)), X = (x) => 20 + (300 * (x + 5)) / 10, mx = Math.max(...pv.map((v) => v / Z));
    const qf = (x) => Math.exp(-(((x - best[0]) / best[1]) ** 2) / 2) / (best[1] * Math.sqrt(2 * Math.PI));
    return `<p>A belief shaped too awkwardly to calculate with. Replace it with the best-fitting bell. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('misfit =', ['c4', f2(Eq), 'bell vs itself', 2], '−', ['c3', f2(Ep), 'bell vs shape', 2])}<p class="res">= <b>${f2(KL)}</b> for the best bell: center ${f2(best[0])}, spread ${f2(best[1])}</p>
      ${hTry(s, 'k', ['one', 'two', 'skew'], (o) => ({ one: 'A bell already', two: 'Two bumps', skew: 'Leaning' })[o], 'Try another shape.')}
      ${card(1, 'c1', 'The shape and the bell', `${svg(130, `${hPath(g.filter((x) => x > -5 && x < 5).map((x) => [X(x), 112 - (P(x) / Z / Math.max(mx, qf(best[0]))) * 96]), '#f6eef3', 2)}${hPath(g.filter((x) => x > -5 && x < 5).map((x) => [X(x), 112 - (qf(x) / Math.max(mx, qf(best[0]))) * 96]), HUE.c3, 2.4)}<path d="M20 112H320" stroke="#85748f"/>${[-4, -2, 0, 2, 4].map((v) => hText(X(v), 126, minus(v))).join('')}`)}<p>White is the real shape; pink is the best bell.</p>`)}
      ${card(2, 'c3', 'How the shape scores the bell', `<p>Take many points from the bell, and average the log of the shape’s height there:</p><p class="calc">average log shape = ${paint('c3', f2(Ep))}</p>`)}
      ${card(3, 'c4', 'How the bell scores itself', `<p>Average the log of the bell’s own height at the same points:</p><p class="calc">average log bell = ${paint('c4', f2(Eq))}<br>${f2(Eq)} − (${f2(Ep)}) = ${f2(KL)}</p><p>The difference, the KL divergence, is 0 only for a perfect fit. Every center and spread was tried, and this bell scored lowest.</p>`)}
      ${card(4, 'c2', 'Too narrow', `<p>The misfit punishes a bell for putting weight where the shape is low, but not for missing parts of the shape. ${s.k === 'two' ? 'So the bell hugs one bump and ignores the other.' : 'So the bell stays inside the shape.'}</p><p class="calc">bell spread ${f2(best[1])}; real spread ${f2(sp)}</p>`)}
      ${card(5, '', 'Fast, not exact', `<p>Fitting a bell takes moments where exploring the shape step by step could take hours. The price: the answer is often too sure of itself.</p>`)}`;
  },
};

/* Gaussian processes: a reading in between is a weighted blend of nearby readings; the weights come from closeness. */
V.gp.how = {
  title: () => 'How the 3 pm temperature is guessed',
  start: () => ({ l: 4 }),
  render(s) {
    const T = [6, 12, 18], Yv = [54, 68, 59], k = (a, b) => Math.exp(-(((a - b) / s.l) ** 2) / 2), K = T.map((a) => T.map((b) => k(a, b) + (a === b ? 0.01 : 0))), inv = (() => { const n = 3, A = K.map((r, i) => [...r, ...arr(n, (j) => (i === j ? 1 : 0))]); for (let c = 0; c < n; c++) { const pv = A[c][c]; for (let j = 0; j < 2 * n; j++) A[c][j] /= pv; for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; } } return A.map((r) => r.slice(n)); })();
    const at = (x) => { const ks = T.map((t) => k(x, t)), w = inv.map((r) => hSum(r.map((v, j) => v * ks[j]))); return [ks, w, 59 + hSum(w.map((v, i) => v * (Yv[i] - 59))), Math.max(0, 81 * (1 - hSum(w.map((v, i) => v * ks[i]))))]; };
    const [ks, w0] = at(15), kr = ks.map(r2), w = w0.map(r2), mean = r1(59 + hSum(w.map((v, i) => v * (Yv[i] - 59)))), kw = r2(hSum(w.map((v, i) => v * kr[i]))), vr = r1(81 * (1 - kw)), sd = r1(Math.sqrt(Math.max(0, vr))), X = (t) => 20 + (300 * t) / 24, Yt = (v) => 150 - (v - 36) * 3.05;
    const band = arr(97, (i) => { const t = i / 4, [, , m, v] = at(t); return [t, m, Math.sqrt(v)]; });
    return `<p>Three thermometer readings, in degrees Fahrenheit: 54° at 6 am, 68° at noon, 59° at 6 pm. Readings tend to stay alike for about ${s.l} hours. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('3 pm = 59 +', ...w.flatMap((v, i) => [...(i ? ['+'] : []), ['c2', f2(v), `weight ${['6 am', 'noon', '6 pm'][i]}`, 2], `× ${minus(Yv[i] - 59)}`]))}<p class="res">= <b>${f1(mean)}°</b>, give or take ${f1(sd)}°</p>
      ${hTry(s, 'l', [2, 4, 8], (o) => `Alike for ${o} hours`, 'How long do temperatures stay alike?')}
      ${card(1, 'c1', 'How alike two times are', `<p>Times close together are nearly alike (1); times far apart are unrelated (0). For 3 pm against each reading:</p><p class="calc">6 am, 9 hours away: ${f2(kr[0])}<br>noon, 3 hours away: ${f2(kr[1])}<br>6 pm, 3 hours away: ${f2(kr[2])}</p>`)}
      ${card(2, 'c2', 'Weights', `<p>The readings are also alike to each other, so the weights untangle that overlap. They come from the table of likeness between the three readings:</p><p class="calc">${w.map(f2).join(', ')}</p>`)}
      ${card(3, 'c3', 'The guess', `<p>Start from a typical 59° and add each reading’s difference from 59, weighted:</p><p class="calc">59 ${w.map((v, i) => `${v < 0 ? '−' : '+'} ${f2(Math.abs(v))} × ${minus(Yv[i] - 59)}`).join(' ')} = ${paint('c3', f1(mean))}</p>`)}
      ${card(4, 'c4', 'How sure', `<p>Before any reading, temperatures vary by 9° (81 squared). Each reading removes some of that doubt:</p><p class="calc">${w.map((v, i) => `${f2(v)} × ${f2(kr[i])}`).join(' + ')} = ${f2(kw)}<br>81 × (1 − ${f2(kw)}) = ${f1(vr)}<br>√${f1(vr)} = ${paint('c4', f1(sd))}°</p>${svg(160, `<path d="M${band.map(([t, m, d]) => `${X(t).toFixed(1)} ${Yt(m + 1.96 * d).toFixed(1)}`).join('L')}L${[...band].reverse().map(([t, m, d]) => `${X(t).toFixed(1)} ${Yt(m - 1.96 * d).toFixed(1)}`).join('L')}Z" fill="${HUE.c4}" opacity="0.3"/>${hPath(band.map(([t, m]) => [X(t), Yt(m)]), '#fff', 2)}${T.map((t, i) => hDot(X(t), Yt(Yv[i]), HUE.c3, 5)).join('')}<path d="M20 150H320" stroke="#85748f"/>${[0, 6, 12, 18, 24].map((t) => hText(X(t), 158, ['midnight', '6 am', 'noon', '6 pm', 'midnight'][t / 6], '#bdafbd', t === 0 ? 'start' : t === 24 ? 'end' : 'middle')).join('')}`)}<p>The violet band is where the temperature probably was. It pinches at each reading and widens between and beyond them.</p>`)}
      ${card(5, '', 'The cost', `<p>Untangling the weights takes work that grows with the cube of the number of readings: 10 times as many readings, 1,000 times the work.</p>`)}`;
  },
};

/* Dirichlet processes: guests choose tables in proportion to their size, or a new one in proportion to α. */
V.dp.how = {
  title: (s) => `How guests seat themselves with α = ${s.a}`,
  start: () => ({ a: 2 }),
  render(s) {
    const a = s.a, rnd = hRand(53), seat = (n) => { const t = []; for (let i = 0; i < n; i++) { const r = rnd() * (i + a); let c = 0, j = 0; for (; j < t.length; j++) { c += t[j]; if (r < c) break; } if (j === t.length) t.push(1); else t[j]++; } return t; };
    const t10 = seat(10), probs = [...t10.map((n) => r2(n / (10 + a))), r2(a / (10 + a))], sumP = r2(hSum(probs)), t20 = seat(20), big = seat(1400), lnA = r2(Math.log(1 + 20 / a)), lnB = r2(Math.log(1 + 1400 / a)), ex20 = hSum(arr(20, (i) => a / (a + i)));
    const tables = svg(40 + Math.ceil(t20.length / 6) * 70, t20.map((n, j) => { const cx = 46 + (j % 6) * 50, cy = 40 + Math.floor(j / 6) * 70; return `<circle cx="${cx}" cy="${cy}" r="16" fill="none" stroke="${HUE.c2}" stroke-width="1.6"/>${arr(n, (g) => hDot(cx + 22 * Math.cos(g * 0.7), cy + 22 * Math.sin(g * 0.7), HUE.c3, 3.2)).join('')}${hText(cx, cy + 4, n, HUE.c2)}`; }).join(''));
    return `<p>Guests arrive one at a time. Each joins a table in proportion to how many sit there, or starts a new table. α (alpha), the new-table setting, says how readily guests start one. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('new table chance =', ['c3', a, 'α', 1], '÷ (guests so far +', ['c3', a, 'α', 1], ')')}<p class="res">20 guests made <b>${t20.length} tables</b>; expected about ${f1(ex20)}</p>
      ${hTry(s, 'a', [0.5, 2, 8], (o) => `α = ${o}`, 'Change how often guests start a table.')}
      ${card(1, 'c1', 'The 11th guest', `<p>Ten guests sit at tables of ${t10.join(', ')}. The 11th guest’s chances:</p><p class="calc">${t10.map((n) => `${n} ÷ (10 + ${a}) = ${f2(n / (10 + a))}`).join('<br>')}<br>new table: ${a} ÷ (10 + ${a}) = ${paint('c3', f2(a / (10 + a)))}<br>${probs.map(f2).join(' + ')} = ${f2(sumP)}</p>`)}
      ${card(2, 'c2', 'Twenty guests', `${tables}<p>Busy tables attract more guests, so a few big tables and several small ones appear.</p>`)}
      ${card(3, 'c4', 'How many tables to expect', `<p>The number of tables grows slowly, roughly like α times the natural log of 1 + guests ÷ α (the natural log of a number is the power of e, about 2.72, that gives it):</p><p class="calc">20 guests: ${a} × ${lnA} = ${paint('c4', f1(a * lnA))}<br>1,400 guests: ${a} × ${lnB} = ${f1(a * lnB)}</p><p>That shortcut is rough for few guests. Adding up each guest’s chance of starting a table, ${a} ÷ ${a} + ${a} ÷ (1 + ${a}) + … for all 20, gives ${f1(ex20)} tables. This seating of 1,400 guests made ${big.length} tables.</p>`)}
      ${card(4, 'c3', 'α sets the habit', `<p>${a < 1 ? 'A small α: guests rarely start a table, so a few big groups form.' : a > 4 ? 'A large α: guests often start tables, so many small groups form.' : 'A middling α: a handful of groups, some big, some small.'}</p>`)}
      ${card(5, '', 'Sorting data', `<p>Replace guests with data points and tables with groups. Each group gets its own shape, and the data decide how many groups they need: more data can always open a new group.</p>`)}`;
  },
};

/* Random walk: steps of plus or minus 1; the spread grows as the square root of the steps. */
V.walk.how = {
  title: (s) => `How far a walk of ${s.n} steps typically gets`,
  start: () => ({ n: 100 }),
  render(s) {
    const n = s.n, rnd = hRand(59), one = [0]; for (let i = 0; i < n; i++) one.push(one[i] + (rnd() < 0.5 ? 1 : -1)); const ends = arr(1400, () => { let x = 0; for (let i = 0; i < n; i++) x += rnd() < 0.5 ? 1 : -1; return x; });
    const rt = Math.sqrt(n), inside = ends.filter((v) => Math.abs(v) <= rt).length, rms = r1(Math.sqrt(hSum(ends.map((v) => v * v)) / 1400)), L = 2 * Math.ceil((1.5 * rt) / 2), vals = arr(L + 1, (k) => 2 * k - L), bins = vals.map((v) => ends.filter((e) => clamp(e, -L, L) === v).length);
    const X = (i) => 20 + (300 * i) / n, Y = (v) => 80 - (60 * v) / Math.max(...one.map(Math.abs), 4);
    return `<p>Flip a coin ${n} times: a step up for heads, down for tails. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('typical distance =', ['c3', `√${n}`, 'steps', 3])}<p class="res">= <b>${f1(rt)} steps</b> from the start, not ${n}</p>
      ${hTry(s, 'n', [16, 100, 400], (o) => `${o} steps`, 'Walk longer.')}
      ${card(1, 'c1', 'One walk', `${svg(160, `<path d="M20 80H320" stroke="#85748f"/>${hPath(one.map((v, i) => [X(i), Y(v)]), HUE.c1, 1.8)}${hText(320, 152, `step ${n} →`, '#bdafbd', 'end')}`)}<p>This walk ended at ${minus(one[n])}. Ups and downs partly cancel.</p>`)}
      ${card(2, 'c2', 'Spreads add, distances don’t', `<p>Each step has a spread of 1, and independent spreads add when squared:</p><p class="calc">${n} × 1² = ${paint('c2', n)}</p>`)}
      ${card(3, 'c3', 'Back to steps', `<p class="calc">√${n} = ${paint('c3', f1(rt))}</p><p>Four times as many steps only doubles the typical distance.</p>`)}
      ${card(4, 'c4', '1,400 walkers', `${hBars(bins, { col: (k) => (Math.abs(vals[k]) <= rt + 1e-9 ? HUE.c4 : HUE.c2), lab: [[0, minus(-L)], [L / 2, '0'], [L, `${L}`]] })}<p class="calc">${inside} ÷ 1,400 = ${Math.round((100 * inside) / 1400)}%</p><p>That share of walkers ended within ${f1(rt)} steps of the start. Their typical distance was ${f1(rms)}.</p>`)}
      ${card(5, '', 'Smaller, faster steps', `<p>Shrink the steps and take them faster, and the walk becomes Brownian motion: the path of a pollen grain in water, and the starting point for models of stock prices.</p>`)}`;
  },
};

/* Markov chains: today's shares times the table of chances give tomorrow's shares; they settle. */
V.markov.how = {
  title: () => 'How the weather shares settle',
  start: () => ({ k: 'sunny' }),
  render(s) {
    const P = [[0.7, 0.2, 0.1], [0.3, 0.4, 0.3], [0.2, 0.4, 0.4]], NM = ['sunny', 'cloudy', 'rainy'], C = [HUE.c2, HUE.c4, HUE.c3]; let p = s.k === 'sunny' ? [1, 0, 0] : [0, 0, 1]; const days = [p];
    for (let d = 0; d < 10; d++) { p = [0, 1, 2].map((j) => r2(hSum(p.map((v, i) => v * P[i][j])))); days.push(p); }
    const d1 = days[0], d2 = days[1], row = (pv, j) => pv.map((v, i) => `${P[i][j]} × ${f2(v)}`).join(' + ');
    return `<p>Tomorrow’s weather depends only on today’s. Follow many towns that all start ${s.k}. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('tomorrow sunny =', ['c2', '0.7', 'sunny stays', 1], '× sunny +', ['c4', '0.3', 'cloudy clears', 1], '× cloudy +', ['c3', '0.2', 'rainy clears', 1], '× rainy')}<p class="res">After 10 days: <b>${days[10].map((v, j) => `${Math.round(v * 100)}% ${NM[j]}`).join(', ')}</b></p>
      ${hTry(s, 'k', ['sunny', 'rainy'], (o) => `Start ${o}`, 'Change the first day.')}
      ${card(1, 'c1', 'The table of chances', `<p>Each row is today; each number is the chance of tomorrow’s weather.</p><p class="calc">sunny → 0.7 sunny, 0.2 cloudy, 0.1 rainy<br>cloudy → 0.3 sunny, 0.4 cloudy, 0.3 rainy<br>rainy → 0.2 sunny, 0.4 cloudy, 0.4 rainy</p>`)}
      ${card(2, 'c2', 'Day 1 and day 2', `<p>Tomorrow’s share of each weather adds every way to get there:</p><p class="calc">${[0, 1, 2].map((j) => `day 1 ${NM[j]}: ${row(d1, j)} = ${f2(d2[j])}`).join('<br>')}<br>${[0, 1, 2].map((j) => `day 2 ${NM[j]}: ${row(d2, j)} = ${f2(days[2][j])}`).join('<br>')}</p>`)}
      ${card(3, 'c3', 'Ten days', `${svg(150, days.map((pv, d) => { let y0 = 130; return pv.map((v, j) => { const h = v * 120, r = `<rect x="${24 + d * 27}" y="${(y0 - h).toFixed(1)}" width="22" height="${h.toFixed(1)}" fill="${C[j]}" opacity="0.85"/>`; y0 -= h; return r; }).join('') + hText(35 + d * 27, 146, d); }).join(''))}<p>Each column is one day: cream sunny, violet cloudy, pink rainy. ${s.k === 'sunny' ? 'The start fades within a few days.' : 'Starting rainy, the shares end up in the same place.'}</p>`)}
      ${card(4, 'c4', 'The settled shares', `<p>The shares stop changing at 6/13 sunny, 4/13 cloudy, and 3/13 rainy. Check sunny, counting in thirteenths:</p><p class="calc">6 × 0.7 + 4 × 0.3 + 3 × 0.2 = 6<br>6 ÷ 13 = ${paint('c4', '46%')}</p>`)}
      ${card(5, '', 'Every town keeps changing', `<p>Individual towns still switch weather every day; only the shares settle. How fast they settle depends on how quickly the table forgets the start.</p>`)}`;
  },
};

/* Survival curves: at each failure, multiply by the share of bulbs still being watched that survived. */
V.survival.how = {
  title: () => 'How a survival curve counts bulbs that were taken out',
  start: () => ({ k: 'km' }),
  render(s) {
    const B = [[2, 1], [3, 0], [4, 1], [5, 1], [5, 1], [7, 0], [8, 1], [9, 0], [11, 1], [12, 0]], times = [...new Set(B.filter((b) => b[1]).map((b) => b[0]))];
    let S = 1; const steps = times.map((t) => { const pool = s.k === 'drop' ? B.filter((b) => b[1]) : B, n = pool.filter((b) => b[0] >= t).length, d = B.filter((b) => b[0] === t && b[1]).length + (s.k === 'fail' ? B.filter((b) => b[0] === t && !b[1]).length : 0), S0 = S; S = r3(S * (1 - d / n)); return [t, n, d, S0, S]; });
    if (s.k === 'fail') { const extra = B.filter((b) => !b[1] && !times.includes(b[0])).map((b) => b[0]); extra.forEach((t) => { const n = B.filter((b) => b[0] >= t).length; const S0 = steps.filter((x) => x[0] < t).pop()?.[4] ?? 1; steps.push([t, n, 1, S0, r3(S0 * (1 - 1 / n))]); }); steps.sort((a, b) => a[0] - b[0]); for (let i = 1; i < steps.length; i++) { steps[i][3] = steps[i - 1][4]; steps[i][4] = r3(steps[i][3] * (1 - steps[i][2] / steps[i][1])); } }
    const at8 = steps.filter((x) => x[0] <= 8).pop()[4], X = (m) => 20 + 300 * (m / 13), Y = (v) => 130 - 115 * v, curve = [[0, 1], ...steps.flatMap(([t, , , a, b]) => [[t, a], [t, b]]), [13, steps[steps.length - 1][4]]];
    return `<p>Ten bulbs watched for up to a year. Some burned out (●); some were taken out while still working (○). Each color is one step. Tap a number to jump to its step.</p>
      <p class="calc">${B.map(([t, f]) => `${t}${f ? '●' : '○'}`).join('  ')} months</p>
      ${hEq('still working =', ['c3', 'last share', 'step 2', 2], '× (1 −', ['c4', 'failed', 'step 1', 1], '÷', ['c1', 'watched', 'step 1', 1], ')')}<p class="res">Still working after 8 months: <b>${Math.round(at8 * 100)}%</b></p>
      ${hTry(s, 'k', ['km', 'drop', 'fail'], (o) => ({ km: 'Count each bulb while watched', drop: 'Ignore bulbs taken out', fail: 'Treat them as burned out' })[o], 'How should removed bulbs count?')}
      ${card(1, 'c1', 'Who is still being watched', `<p>At each burn-out, count the bulbs still in the test. ${s.k === 'km' ? 'A removed bulb counts until it leaves, then drops out.' : s.k === 'drop' ? 'Removed bulbs are thrown out entirely, as if they were never tested.' : 'Removed bulbs are counted as burned out when they leave.'}</p><p class="calc">${steps.map(([t, n, d]) => `month ${t}: ${d} of ${n}`).join('<br>')}</p>`)}
      ${card(2, 'c3', 'Multiply the survivors’ shares', `<p class="calc">${steps.map(([t, n, d, a, b]) => `month ${t}: ${f3(a)} × (1 − ${d} ÷ ${n}) = ${f3(b)}`).join('<br>')}</p>${svg(150, `${hPath(curve.map(([m, v]) => [X(m), Y(v)]), HUE.c3, 2.4)}<path d="M20 130H320M20 10V130" stroke="#85748f"/>${[0, 3, 6, 9, 12].map((m) => hText(X(m), 146, `${m} mo`)).join('')}${hText(24, 14, '100%', '#bdafbd', 'start')}`)}`)}
      ${card(3, 'c4', 'Why the method matters', `<p>${s.k === 'km' ? 'Every bulb adds what it showed: a removed bulb proves it lasted at least that long.' : s.k === 'drop' ? 'Throwing out removed bulbs keeps only the ones that burned out, so bulbs look short-lived.' : 'Counting removed bulbs as failures blames them for burning out when they didn’t.'} ${s.k === 'km' ? 'Try the other two choices: the figure at 8 months moves away from 42%.' : `Compare 8 months: ${Math.round(at8 * 100)}% with this choice, 42% when each bulb counts while watched.`}</p>`)}
      ${card(4, 'c2', 'The rate of burning out', `<p>The share that fails at each step, among bulbs still going, is the hazard. Here it is ${steps.map(([, n, d]) => `${d}/${n}`).join(', ')}. With only ten bulbs, the last shares are always large, because so few bulbs are left: they don’t show that old bulbs fail faster. That takes many more bulbs.</p>`)}
      ${card(5, '', 'An assumption', `<p>The method assumes a bulb’s removal says nothing about how long it would have lasted. If flickering bulbs were taken out first, the curve would look too good.</p>`)}`;
  },
};

/* Autocorrelation: how much each day matches the day before; the link fades by the same factor each day. */
V.acf.how = {
  title: (s) => `How the link fades with a daily carry-over of ${s.f}`,
  start: () => ({ f: 0.8 }),
  render(s) {
    const f = s.f, rnd = hRand(61), gz = hGz(rnd), x = [0]; for (let i = 1; i < 400; i++) x.push(f * x[i - 1] + gz()); const d = x.slice(200), m = hSum(d) / 200, dv = d.map((v) => v - m);
    const sq = r1(hSum(dv.map((v) => v * v))), pr = (k) => r1(hSum(dv.slice(0, 200 - k).map((v, i) => v * dv[i + k]))), r1s = r2(pr(1) / sq), pw = [1, 2, 3, 7].map((k) => r2(f ** k)), ess = r1((200 * r2(1 - f)) / r2(1 + f));
    return `<p>A series of daily temperature differences from normal. Each day keeps ${f} of yesterday’s difference and adds new luck. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('link after k days =', ['c3', f, 'one day', 2], 'to the power k')}<p class="res">One day: ${f2(f)}, a week: <b>${f2(pw[3])}</b></p>
      ${hTry(s, 'f', [0.5, 0.8, 0.95], (o) => `Carry-over ${o}`, 'Change how much each day carries over.')}
      ${card(1, 'c1', 'The series', `${svg(110, `<path d="M20 55H320" stroke="#85748f"/>${hPath(d.slice(0, 100).map((v, i) => [20 + i * 3, 55 - clamp(v, -6, 6) * 8]), HUE.c1, 1.6)}`)}<p>100 days. ${f > 0.9 ? 'Warm and cold spells last for weeks.' : f < 0.6 ? 'Spells are short.' : 'Warm and cold spells last several days.'}</p>`)}
      ${card(2, 'c2', 'Measure the link with yesterday', `<p>Over 200 days, multiply each day’s difference from average by the next day’s, add, and divide by the squares added:</p><p class="calc">${f1(pr(1))} ÷ ${f1(sq)} = ${paint('c2', f2(r1s))}</p><p>The carry-over was ${f}, so the measured link is close.</p>`)}
      ${card(3, 'c3', 'The link fades', `<p>Two days apart, the carry-over happens twice:</p><p class="calc">${f} × ${f} = ${f2(pw[1])}<br>${f2(pw[1])} × ${f} = ${f2(pw[2])}</p>${hBars(arr(15, (k) => f ** k), { col: () => HUE.c3, lab: [[0, '0'], [7, '7 days'], [14, '14']] })}`)}
      ${card(4, 'c4', 'Fewer independent days than it seems', `<p>Linked days repeat each other, so 200 days hold less information about the average than 200 separate days:</p><p class="calc">200 × ${f2(1 - f)} ÷ ${f2(1 + f)} = ${paint('c4', f1(ess))}</p><p>So 200 days are worth about ${Math.round(ess)} independent days.</p>`)}
      ${card(5, '', 'Using the fade', `<p>The way the link fades over days identifies the kind of series, and tells a forecaster how far ahead today still helps.</p>`)}`;
  },
};

/* Seasonality: a straight trend plus a yearly wave, fitted together; take out the wave to see the trend. */
V.season.how = {
  title: (s) => `How ${s.m} sales are adjusted for the season`,
  start: () => ({ m: 'July' }),
  render(s) {
    const n = 36, nz = arr(n, (i) => [4, -6, 3, 7, -2, -5, 6, -3, 2, -7, 5, -1][i % 12] * (i % 5 === 0 ? -1 : 1)), y = arr(n, (t) => Math.round(100 + 1.5 * t + 30 * Math.cos((2 * Math.PI * (t - 6)) / 12) + nz[t]));
    const F = (t) => [1, t, Math.cos((2 * Math.PI * t) / 12), Math.sin((2 * Math.PI * t) / 12)], A = arr(4, (r) => arr(4, (c) => hSum(arr(n, (t) => F(t)[r] * F(t)[c])))), bv = arr(4, (r) => hSum(arr(n, (t) => F(t)[r] * y[t])));
    for (let c = 0; c < 4; c++) for (let r = c + 1; r < 4; r++) { const q = A[r][c] / A[c][c]; for (let k = c; k < 4; k++) A[r][k] -= q * A[c][k]; bv[r] -= q * bv[c]; } const w = Array(4).fill(0); for (let r = 3; r >= 0; r--) w[r] = (bv[r] - hSum(arr(3 - r, (j) => A[r][r + 1 + j] * w[r + 1 + j]))) / A[r][r];
    const mi = ['January', 'April', 'July', 'October'].indexOf(s.m) * 3, t = 24 + mi, a = r1(w[0]), b = r2(w[1]), tr = r1(a + b * t), se = (u) => r1(w[2] * Math.cos((2 * Math.PI * u) / 12) + w[3] * Math.sin((2 * Math.PI * u) / 12)), sv = se(t), adj = r1(y[t] - sv), amp = r1(Math.hypot(w[2], w[3]));
    const X = (u) => 20 + (300 * u) / 35, Y = (v) => 150 - (v - 50) * 0.8;
    return `<p>Three years of monthly sales at an ice cream shop. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq(`${s.m} sales =`, ['c1', f1(tr), 'trend', 2], '+', ['c2', minus(f1(sv)), 'season', 3], '+ the rest')}<p class="res">Sold <b>${y[t]}</b>; adjusted for the season, <b>${f1(adj)}</b></p>
      ${hTry(s, 'm', ['January', 'April', 'July', 'October'], (o) => o, 'Pick a month in the third year.')}
      ${card(1, 'c1', 'The sales', `${svg(160, `${hPath(y.map((v, u) => [X(u), Y(v)]), HUE.c1, 1.8)}${hPath(arr(36, (u) => [X(u), Y(a + b * u)]), '#fff', 1.4, ' stroke-dasharray="4 3"')}${hDot(X(t), Y(y[t]), HUE.c3, 5)}<path d="M20 150H320" stroke="#85748f"/>${[0, 12, 24].map((u) => hText(X(u) + 4, 158 - 0, `year ${u / 12 + 1}`, '#bdafbd', 'start')).join('')}`)}<p>Every summer rises and every winter falls. The dashed line is the trend found below; the pink dot is ${s.m} of year 3.</p>`)}
      ${card(2, 'c4', 'The trend', `<p>A straight line and a yearly wave are fitted together by least squares. The line starts at ${f1(a)} and climbs ${f2(b)} a month:</p><p class="calc">${f1(a)} + ${f2(b)} × ${t} = ${paint('c1', f1(tr))}</p>`)}
      ${card(3, 'c2', 'The season', `<p>The fitted wave swings ${f1(amp)} above and below the trend over each year. In ${s.m} it adds:</p><p class="calc">${paint('c2', minus(f1(sv)))}</p>${svg(70, `<path d="M20 35H320" stroke="#85748f"/>${hPath(arr(121, (i) => [20 + i * 2.5, 35 - se(i / 10) * 0.9]), HUE.c2, 2)}${['J', 'A', 'J', 'O'].map((m, k) => hText(20 + k * 75, 66, m)).join('')}`)}`)}
      ${card(4, 'c3', 'Take the season out', `<p class="calc">${y[t]} − (${minus(f1(sv))}) = ${paint('c3', f1(adj))}</p><p>${sv > 0 ? 'A summer month looks great until its usual boost is removed.' : 'A winter month looks bad until its usual dip is removed.'} Seasonally adjusted numbers make months comparable, so a real change stands out.</p>`)}
      ${card(5, '', 'In official numbers', `<p>Job counts, retail sales, and air travel are usually reported adjusted. Agencies use more flexible methods, which let the season’s shape change slowly from year to year.</p>`)}`;
  },
};

/* Forecasts: the best guess drifts back to usual, and the range around it grows, then levels off. */
V.forecast.how = {
  title: (s) => `How the ${s.h}-day forecast and its range are worked out`,
  start: () => ({ h: 10 }),
  render(s) {
    const h = s.h, ph = r3(0.97 ** h), fc = r2(ph * 8), p2 = r3(0.97 ** (2 * h)), vr = r2((1 - p2) / 0.0591), sd = r2(Math.sqrt(vr)), reach = r2(1.645 * sd), lo = r2(fc - reach), hi = r2(fc + reach);
    const X = (d) => 20 + (300 * d) / 60, Y = (v) => 80 - v * 4.5, band = arr(61, (d) => { const m = 8 * 0.97 ** d, v = (1 - 0.97 ** (2 * d)) / (1 - 0.9409); return [d, m, 1.645 * Math.sqrt(v)]; });
    return `<p>A lake is 8 inches above its usual level today. Each day keeps 0.97 of the difference, and rain or sun adds about an inch either way. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('forecast =', ['c1', ph, `0.97 to the ${h}`, 1], '× 8 ±', ['c4', '1.645', '90% reach', 3], '×', ['c3', f2(sd), 'spread', 2])}<p class="res">In ${h} day${h > 1 ? 's' : ''}: <b>${f2(fc)} inches</b>, 90% likely between ${minus(f2(lo))} and ${f2(hi)}</p>
      ${hTry(s, 'h', [1, 10, 30], (o) => `${o} day${o > 1 ? 's' : ''} ahead`, 'Look farther ahead.')}
      ${card(1, 'c1', 'The best guess', `<p>Each day keeps 0.97 of the difference, so after ${h} day${h > 1 ? 's' : ''} multiply 0.97 by itself ${h} time${h > 1 ? 's' : ''}: ${ph}.</p><p class="calc">${ph} × 8 = ${paint('c1', f2(fc))} inches</p>`)}
      ${card(2, 'c2', 'How much the future could differ', `<p>Every day adds new luck, and old luck fades by 0.97 a day. Added up, the spread squared is:</p><p class="calc">1 − 0.97² = 1 − 0.9409 = 0.0591<br>(1 − ${p2}) ÷ 0.0591 = ${f2(vr)}<br>√${f2(vr)} = ${paint('c3', f2(sd))} inches</p>`)}
      ${card(3, 'c4', 'The 90% range', `<p>90% of a bell lies within 1.645 spreads of its center:</p><p class="calc">1.645 × ${f2(sd)} = ${f2(reach)}<br>${f2(fc)} − ${f2(reach)} = ${minus(f2(lo))}, and ${f2(fc)} + ${f2(reach)} = ${f2(hi)}</p>${svg(130, `<path d="M${band.map(([d, m, r]) => `${X(d).toFixed(1)} ${Y(m + r).toFixed(1)}`).join('L')}L${[...band].reverse().map(([d, m, r]) => `${X(d).toFixed(1)} ${Y(m - r).toFixed(1)}`).join('L')}Z" fill="${HUE.c4}" opacity="0.3"/>${hPath(band.map(([d, m]) => [X(d), Y(m)]), '#fff', 2)}<path d="M20 ${Y(0)}H320" stroke="#85748f" stroke-dasharray="3 3"/>${hText(24, Y(0) + 13, 'usual level', '#bdafbd', 'start')}<path d="M${X(h)} 6V124" stroke="${HUE.c3}" stroke-width="1.6"/>${hText(X(h) + 4, 14, `day ${h}`, HUE.c3, 'start')}`)}<p>The fan widens fast at first, then levels off as the lake drifts back toward usual.</p>`)}
      ${card(4, 'c3', 'Tomorrow versus next month', `<p>One day out, only one day of luck matters, so the range is narrow. A month out, many days of luck pile up. A lake that never drifted back would keep widening forever.</p>`)}
      ${card(5, '', 'Honest ranges', `<p>Real forecast ranges are often too narrow, because they assume the model is right. The Bank of England began drawing its inflation forecasts as fans like this in 1996.</p>`)}`;
  },
};

/* Changepoints: a running total of differences from the average climbs, then turns where the machine changed. */
V.change.how = {
  title: (s) => (s.d ? 'How a running total finds when the bags got lighter' : 'How a running total behaves when nothing changed'),
  start: () => ({ d: 3 }),
  render(s) {
    const d = s.d, nz = [1, -2, 0, 2, -1, 1, -1, 2, 0, -2, 1, -1], w = nz.map((v, i) => 100 + v - (i >= 6 ? d : 0)), tot = hSum(w), m = r2(tot / 12), dv = w.map((v) => r2(v - m)), S = [];
    dv.reduce((a, v) => { const t = r2(a + v); S.push(t); return t; }, 0);
    const pk = S.reduce((b, v, i) => (Math.abs(v) > Math.abs(S[b]) + 1e-9 ? i : b), 0), ex = r2((d * 6 * 6) / 12), par = (v) => (v < 0 ? `(${f2(v)})` : f2(v)), top = Math.max(...S.map(Math.abs), 1);
    const col = (i) => (i < 6 ? HUE.c1 : HUE.c3), X = (i) => 34 + i * 25;
    return `<p>A machine fills bags of chips that should weigh 100 grams. ${d ? `After bag 6, a part slips and every bag gets ${d} gram${d > 1 ? 's' : ''} less.` : 'Here nothing slips.'} Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('running total =', ['c2', 'bag − average', 'added bag by bag', 3], 'turns at', ['c3', `bag ${pk + 1}`, 'the turn', 4])}<p class="res">Biggest turn after bag <b>${pk + 1}</b>: ${f2(S[pk])} grams</p>
      ${hTry(s, 'd', [0, 1, 3], (o) => (o ? `${o} gram${o > 1 ? 's' : ''} lighter` : 'No change'), 'Change how much lighter the later bags get.')}
      ${card(1, 'c1', 'The bags', `${svg(110, `<path d="M20 ${55 - (m - 100) * 9}H320" stroke="#fff" stroke-dasharray="4 3"/>${w.map((v, i) => hDot(X(i), 55 - (v - 100) * 9, col(i), 5)).join('')}${hText(X(0), 106, 'bag 1')}${hText(X(11), 106, 'bag 12')}`)}<p>12 bags in the order they were filled; higher dots weigh more. The dashed line is the average:</p><p class="calc">${w.join(' + ')} = ${tot}<br>${tot} ÷ 12 = ${paint('c2', f2(m))}</p><p>One bag alone shows nothing: bags always differ by a gram or two.</p>`)}
      ${card(2, 'c2', 'Each bag’s difference from the average', `<p class="calc">${[0, 1, 2].map((i) => `${w[i]} − ${f2(m)} = ${f2(dv[i])}`).join('<br>')}</p><p>And so on for all 12 bags.</p>`)}
      ${card(3, 'c4', 'The running total', `<p>Add each new difference to the total so far:</p><p class="calc">0 + ${par(dv[0])} = ${f2(S[0])}<br>${[1, 2, 3].map((i) => `${f2(S[i - 1])} + ${par(dv[i])} = ${f2(S[i])}`).join('<br>')}</p>${svg(120, `<path d="M20 60H320" stroke="#85748f"/>${S.map((v, i) => `<rect x="${X(i) - 8}" y="${(v > 0 ? 60 - (v / top) * 50 : 60).toFixed(1)}" width="16" height="${(Math.abs(v / top) * 50).toFixed(1)}" fill="${col(i)}" opacity="${i === pk ? 1 : 0.6}"/>`).join('')}`)}<p>The total climbs while bags weigh more than the average and falls when they weigh less. It always ends near 0.</p>`)}
      ${card(4, 'c3', 'The turn', `<p>The total is farthest from 0 after bag ${pk + 1}. If the bags drop by ${d} after bag 6, the expected peak is:</p><p class="calc">${d} × 6 × 6 ÷ 12 = ${paint('c3', f2(ex))}</p><p>${d ? `The real peak, ${f2(S[pk])}, lands ${pk === 5 ? 'exactly at bag 6, where the part slipped' : `at bag ${pk + 1}, near the real change after bag 6`}.` : `Nothing changed, yet the total still turns at bag ${pk + 1}, by only ${f2(Math.abs(S[pk]))} grams: about what chance alone gives.`}</p>`)}
      ${card(5, '', 'Is the turn real?', `<p>With no change, a running total still strays from 0, by an amount that grows like the square root of the number of bags. A turn much larger than that marks a real change. Ewan Page drew the first such charts for factories in 1954; newer methods search for many changes at once.</p>`)}`;
  },
};

/* Mean reversion: each hour keeps part of the difference from 70 and adds new luck. */
V.ou.how = {
  title: (s) => (s.p ? 'How a thermostat keeps a room near 70 degrees' : 'How a room with no thermostat drifts'),
  start: () => ({ p: 0.1 }),
  render(s) {
    const p = s.p, f = r2(1 - p), x1 = r2(4 * f), x2 = r2(x1 + 0.5), ff = r2(f * f), v = p ? r2(1 / r2(1 - ff)) : 100, sd = r2(Math.sqrt(v)), rg = r2(1.96 * sd), lo = r2(70 - rg), hi = r2(70 + rg);
    const g = hGz(hRand(5)), paths = arr(6, () => { let x = 0; return arr(101, (t) => (t ? (x = f * x + g()) : 0)); }), Y = (t) => 70 - clamp(t, -22, 22) * 2.8, X = (t) => 20 + t * 3;
    const band = arr(101, (t) => 1.96 * Math.sqrt(p ? (1 - f ** (2 * t)) / (1 - f * f) : t));
    return `<p>A room’s temperature changes a little at random every hour. A thermostat pulls it back toward 70 degrees. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('next difference =', ['c1', f, 'kept each hour', 1], '× this hour’s +', ['c3', 'luck', 'about 1 degree', 1])}<p class="res">${p ? `At any moment, about 95% of rooms are between <b>${f2(lo)}</b> and <b>${f2(hi)}</b> degrees` : 'No range holds: the spread keeps growing'}</p>
      ${hTry(s, 'p', [0, 0.1, 0.3], (o) => (o ? `Pull ${o}` : 'No thermostat'), 'Change how hard the thermostat pulls.')}
      ${card(1, 'c1', 'One hour', `<p>A room is at 74 degrees, 4 above 70. ${p ? `The thermostat takes away ${p} of the difference, leaving ${f}` : 'With no thermostat, all of the difference stays'}; then luck adds half a degree:</p><p class="calc">4 × ${f} = ${f2(x1)}<br>${f2(x1)} + 0.5 = ${f2(x2)}<br>70 + ${f2(x2)} = ${f2(70 + x2)}</p>`)}
      ${card(2, 'c2', 'Many rooms', `${svg(150, `<path d="M${band.map((b, t) => `${X(t)} ${Y(b).toFixed(1)}`).join('L')}" fill="none" stroke="${HUE.c4}" stroke-dasharray="4 3"/><path d="M${band.map((b, t) => `${X(t)} ${Y(-b).toFixed(1)}`).join('L')}" fill="none" stroke="${HUE.c4}" stroke-dasharray="4 3"/>${paths.map((q) => hPath(q.map((x, t) => [X(t), Y(x)]), HUE.c2, 1.2, ' opacity="0.8"')).join('')}${hText(24, 145, '100 hours', '#bdafbd', 'start')}`)}<p>Six rooms over 100 hours, all starting at 70. ${p ? 'At any moment the pull keeps about 95% of rooms inside the dashed curves, which stop widening. Over many hours, most rooms step outside now and then.' : 'Nothing pulls them back, so the dashed curves keep widening.'}</p>`)}
      ${card(3, 'c4', p ? 'The range that holds' : 'No range holds', p ? `<p>Old luck fades and new luck arrives, until the two balance. The spread squared settles at 1 ÷ (1 − kept²):</p><p class="calc">1 − ${f} × ${f} = ${f2(1 - ff)}<br>1 ÷ ${f2(1 - ff)} = ${f2(v)}<br>√${f2(v)} = ${f2(sd)}<br>1.96 × ${f2(sd)} = ${f2(rg)}<br>70 − ${f2(rg)} = ${paint('c4', f2(lo))}</p>` : `<p>With nothing kept back, each hour’s luck simply piles up. After 100 hours the spread squared is 100:</p><p class="calc">√100 = 10<br>1.96 × 10 = 19.6</p><p>So rooms range about 20 degrees either way, and after 400 hours about 40.</p>`)}
      ${card(4, 'c3', 'Memory fades', `<p>After each hour, only ${f} of the old difference is left, so after several hours:</p><p class="calc">${f} × ${f} = ${f2(ff)}<br>${f2(ff)} × ${f} = ${f3(ff * f)}</p><p>${p ? `A hot afternoon is ${p === 0.3 ? 'almost forgotten within a few hours' : 'mostly forgotten within a day'}.` : 'Nothing is ever forgotten: a hot hour stays in the room for good.'}</p>`)}
      ${card(5, '', 'Pulled back everywhere', `<p>Interest rates, the gap between two related prices, and body temperature all drift back toward a usual level. In continuous time the same model is called the Ornstein–Uhlenbeck process.</p>`)}`;
  },
};

/* Hidden Markov models: carry yesterday's belief through the switch chance, then weigh it by how well the roll fits each die. */
V.hmm.how = {
  title: () => 'How the hidden die is worked out roll by roll',
  start: () => ({ q: 'a' }),
  render(s) {
    const R = { a: [6, 6, 2, 6, 6, 6], b: [3, 1, 5, 2, 4, 1], c: [2, 4, 6, 1, 3, 5] }[s.q], ex = (v) => String(+v.toFixed(6));
    let p = 0.5; const rows = R.map((r) => { const q = r3(1 - p), pm = r3(0.93 * p + 0.07 * q), eL = r === 6 ? 0.5 : 0.1, a = +(pm * eL).toFixed(6), qm = r3(1 - pm), b = +(qm * 0.167).toFixed(6), np = r3(a / (a + b)), row = { r, p, q, pm, qm, eL, a, b, np }; p = np; return row; });
    const one = (o) => `0.93 × ${f3(o.p)} + 0.07 × ${f3(o.q)} = ${f3(o.pm)}`, last = rows[rows.length - 1].np;
    return `<p>A dealer secretly switches between a fair die and a loaded one. You see only the rolls: ${R.join(', ')}. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('chance loaded =', ['c2', 'carried', 'from the last roll', 2], '×', ['c3', 'fit', 'of the new roll', 2], '÷', ['c4', 'both dice', 'added', 2])}<p class="res">After ${R.length} rolls: <b>${Math.round(last * 100)}%</b> chance the loaded die is in use</p>
      ${hTry(s, 'q', ['a', 'b', 'c'], (o) => ({ a: 'Many sixes', b: 'No sixes', c: 'One six' })[o], 'Change the rolls.')}
      ${card(1, 'c1', 'Two dice and a habit', `<p>The fair die lands on each face 1 time in 6. The loaded die lands on 6 half the time and on each other face 0.1 of the time:</p><p class="calc">6 × 0.167 = 1.00<br>0.5 + 5 × 0.1 = 1</p><p>The dealer keeps the same die 0.93 of the time and switches 0.07 of the time. Before any roll, each die is equally likely: 0.500.</p>`)}
      ${card(2, 'c2', 'Roll 1', `<p>First carry the belief forward: the die might have switched.</p><p class="calc">${one(rows[0])}</p><p>Then weigh by how likely a ${R[0]} is from each die:</p><p class="calc">loaded: ${f3(rows[0].pm)} × ${rows[0].eL} = ${ex(rows[0].a)}<br>fair: ${f3(rows[0].qm)} × 0.167 = ${ex(rows[0].b)}<br>${ex(rows[0].a)} ÷ (${ex(rows[0].a)} + ${ex(rows[0].b)}) = ${paint('c2', f3(rows[0].np))}</p>`)}
      ${card(3, 'c3', 'Every roll after', `<p>The same two moves, roll after roll:</p><p class="calc">${rows.slice(1).map((o, i) => `roll ${i + 2}, a ${o.r}:<br>${one(o)}<br>${f3(o.pm)} × ${o.eL} ÷ (${f3(o.pm)} × ${o.eL} + ${f3(o.qm)} × 0.167) = ${f3(o.np)}`).join('<br>')}</p>`)}
      ${card(4, 'c4', 'The belief over time', `${hBars(rows.map((o) => o.np), { max: 1, col: () => HUE.c3, lab: rows.map((o, i) => [i, `${o.r}`]) })}<p>Each bar is the chance the loaded die was in use after that roll; the number below is the roll. ${s.q === 'a' ? 'Sixes in a row push the belief up fast.' : s.q === 'b' ? 'Every non-six points to the fair die.' : 'One six lifts the belief a little, and the next rolls bring it back down.'} A full model also looks at the rolls after each moment, so an early 6 followed by many sixes counts for more.</p>`)}
      ${card(5, '', 'Hidden states everywhere', `<p>The same method turns sounds into words in speech recognition and finds genes in DNA. When the switch chance and the dice are unknown, the Baum–Welch method estimates them from the rolls too.</p>`)}`;
  },
};

/* Kalman filter: predict, then move toward the reading by the gain, which weighs the two spreads. */
V.kalman.how = {
  title: (s) => `How the phone blends its guess with ${s.r === 4 ? 'a sharp' : s.r === 25 ? 'an ordinary' : 'a poor'} GPS reading`,
  start: () => ({ r: 25 }),
  render(s) {
    const R = s.r, g = Math.sqrt(R), nz = [0.5, -0.9, 1.2, -0.4, 0.8, -1.3, 0.2, 1.0, -0.6, 0.3];
    let x = 0, P = 4; const rows = nz.map((e, t) => { const truth = r2(1.4 * (t + 1)), y = r2(truth + e * g), xm = r2(x + 1.4), Pm = r2(P + 1), K = r3(Pm / (Pm + R)), nx = r2(xm + K * (y - xm)), nP = r2((1 - K) * Pm), o = { truth, y, xm, Pm, K, nx, nP, x, P }; x = nx; P = nP; return o; });
    const o = rows[0], z = rows[9], X = (t) => 30 + t * 28, top = Math.max(...rows.map((q) => Math.abs(q.y - q.truth)), 1), Y = (v) => 65 - (v / top) * 50;
    return `<p>You walk 1.4 meters a second. The phone predicts your next spot from that, then sees a GPS reading that jumps around. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('guess =', ['c1', f2(o.xm), 'prediction', 1], '+', ['c4', f3(o.K), 'gain', 2], '× (', ['c3', f2(o.y), 'reading', 3], '− prediction)')}<p class="res">After 1 second: <b>${f2(o.nx)} meters</b>; the truth was ${f2(o.truth)}</p>
      ${hTry(s, 'r', [4, 25, 100], (o2) => ({ 4: 'Sharp GPS', 25: 'Ordinary GPS', 100: 'Poor GPS' })[o2], 'Change how much the GPS jumps.')}
      ${card(1, 'c1', 'Predict', `<p>You start at 0, and the phone is sure to within about 2 meters (spread squared 4). One second later it predicts:</p><p class="calc">${f2(o.x)} + 1.4 = ${paint('c1', f2(o.xm))}<br>${f2(o.P)} + 1 = ${f2(o.Pm)}</p><p>Steps are never perfectly even, so the spread squared grows by 1 each second.</p>`)}
      ${card(2, 'c4', 'Weigh the reading', `<p>The GPS spread squared is ${R}. The gain is the share of trust the reading gets:</p><p class="calc">${f2(o.Pm)} ÷ (${f2(o.Pm)} + ${R}) = ${paint('c4', f3(o.K))}</p><p>${R === 4 ? 'A sharp GPS earns a lot of trust.' : R === 25 ? 'An ordinary GPS earns some trust.' : 'A poor GPS earns little trust.'}</p>`)}
      ${card(3, 'c3', 'Settle in between', `<p>The reading says ${f2(o.y)}. Move from the prediction toward it by the gain, and update the spread:</p><p class="calc">${f2(o.xm)} + ${f3(o.K)} × (${f2(o.y)} − ${f2(o.xm)}) = ${f2(o.nx)}<br>(1 − ${f3(o.K)}) × ${f2(o.Pm)} = ${f2(o.nP)}</p><p>The new guess is surer than either the prediction or the reading alone.</p>`)}
      ${card(4, 'c2', 'Ten seconds', `${svg(130, `<path d="M20 65H320" stroke="#85748f"/>${hPath(rows.map((q, t) => [X(t), Y(q.nx - q.truth)]), HUE.c1, 2)}${rows.map((q, t) => `<circle cx="${X(t)}" cy="${Y(q.y - q.truth).toFixed(1)}" r="4" fill="none" stroke="#fff" stroke-width="1.4"/>`).join('')}${hText(24, 10, 'distance from the truth, 10 seconds', '#bdafbd', 'start')}`)}<p>White circles are how far each reading missed; the teal line is how far the guess missed. By second 10 the gain has settled at ${f3(z.K)}: the growth of each prediction’s spread balances what each reading adds.</p>`)}
      ${card(5, '', 'From the Moon to your phone', `<p>Kalman filters steered Apollo to the Moon and now run inside phones, cars, and drones. Real ones track speed and direction too, so a single reading also corrects the speed.</p>`)}`;
  },
};

/* Martingales: doubling after each loss wins $10 most of the time and loses everything rarely; the average stays $0. */
V.mart.how = {
  title: (s) => `Why doubling after a loss averages $0 with $${s.m}`,
  start: () => ({ m: 150 }),
  render(s) {
    const M = s.m, L = Math.round(Math.log2(M / 10 + 1)), pl = 0.5 ** L, pw = 1 - pl, n = 128, dn = n * pl, up = n - dn, rr = hRand(3), pink = new Set(arr(n, (i) => [rr(), i]).sort((a, b) => a[0] - b[0]).slice(0, dn).map((q) => q[1]));
    return `<p>You bet $10 on a fair coin. After a loss you double the bet, so one win pays back every loss and leaves you $10 ahead. You bring $${M}. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('average =', ['c1', pw, 'chance of +$10', 2], '× $10 −', ['c3', pl, 'chance of going broke', 2], `× $${M}`)}<p class="res">= <b>$0</b>: most players win a little, a few lose everything</p>
      ${hTry(s, 'm', [70, 150, 630], (o) => `Bring $${o}`, 'Change how much money you bring.')}
      ${card(1, 'c1', 'A losing run', `<p>Each loss doubles the next bet. ${L} losses in a row cost:</p><p class="calc">${arr(L, (k) => 10 * 2 ** k).join(' + ')} = ${M}</p><p>So the run eats all the money, and one more doubling is impossible. Any win before then ends the round $10 ahead.</p>`)}
      ${card(2, 'c3', 'The chance of going broke', `<p>Each flip is a loss half the time:</p><p class="calc">${Array(L).fill('0.5').join(' × ')} = ${paint('c3', pl)}<br>1 − ${pl} = ${paint('c1', pw)}</p>`)}
      ${card(3, 'c2', '128 players', `${svg(Math.ceil(n / 32) * 9 + 6, arr(n, (i) => `<rect x="${(20 + (i % 32) * 9.4).toFixed(1)}" y="${3 + Math.floor(i / 32) * 9}" width="8" height="8" fill="${pink.has(i) ? HUE.c3 : HUE.c1}"/>`).join(''))}<p>${up} teal players finish $10 ahead. ${dn} pink player${dn > 1 ? 's' : ''} lose${dn > 1 ? '' : 's'} all $${M}.</p>`)}
      ${card(4, 'c4', 'Add it up', `<p class="calc">${up} × 10 = ${up * 10}<br>${dn} × ${M} = ${dn * M}<br>${pw} × 10 − ${pl} × ${M} = 0</p><p>The small wins and the rare big losses cancel exactly.</p>`)}
      ${card(5, '', 'No betting plan beats a fair game', `<p>A game where the average future equals the present is called a martingale. The optional stopping theorem says no rule for how much to bet or when to stop changes the average, as long as time and money are limited. With unlimited money, doubling would always win; nobody has unlimited money, and casinos cap bets.</p>`)}`;
  },
};

/* Stochastic calculus: looking more often makes the path longer, but the squared steps keep adding to about 1. */
let hSdeCache = null;
const r4 = (v) => Math.round(v * 1e4) / 1e4;
V.sde.how = {
  title: (s) => `How ${s.n} looks at a random path add up`,
  start: () => ({ n: 16 }),
  render(s) {
    if (!hSdeCache) { const g = hGz(hRand(378)), B = [0]; for (let i = 0; i < 64; i++) B.push(B[i] + 0.125 * g()); hSdeCache = B; }
    const B = hSdeCache, st = (n) => arr(n, (j) => r2(B[((j + 1) * 64) / n] - B[(j * 64) / n])), tot = (n) => { const d = st(n); return [r2(hSum(d.map(Math.abs))), r4(hSum(d.map((v) => v * v)))]; };
    const n = s.n, d = st(n), [len, sq] = tot(n), T = [4, 16, 64].map(tot), X = (i) => 20 + (300 * i) / 64, Y = (v) => 70 - v * 45, sqs = (v) => `(${f2(v)})² = ${String(+(r2(v) ** 2).toFixed(4))}`;
    return `<p>A speck of dust floats for one minute. Its height moves by pure luck; we look at it ${n} times. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('squared steps added =', ['c3', f2(sq), `${n} looks`, 4], '≈', ['c4', '1', 'one minute', 4])}<p class="res">Path length seen: <b>${f2(len)}</b>; squared steps: <b>${f2(sq)}</b></p>
      ${hTry(s, 'n', [4, 16, 64], (o) => `${o} looks`, 'Change how often you look.')}
      ${card(1, 'c1', 'The path', `${svg(140, `<path d="M20 70H320" stroke="#85748f"/>${hPath(B.map((v, i) => [X(i), Y(v)]), '#85748f', 1)}${hPath(arr(n + 1, (j) => [X((j * 64) / n), Y(B[(j * 64) / n])]), HUE.c1, 2)}${arr(n + 1, (j) => hDot(X((j * 64) / n), Y(B[(j * 64) / n]), HUE.c1, 3)).join('')}`)}<p>The dots are the looks. The gray line is the real path, the same at every setting; only the number of looks changes.</p>`)}
      ${card(2, 'c2', 'The steps between looks', `<p>The first steps, squared:</p><p class="calc">${d.slice(0, 3).map(sqs).join('<br>')}</p><p>Squaring makes every step positive and shrinks the small ones.</p>`)}
      ${card(3, 'c3', 'The path keeps getting longer', `${hBars(T.map((t) => t[0]), { col: (k) => ([4, 16, 64][k] === n ? HUE.c3 : HUE.c2), lab: [[0, '4 looks'], [1, '16'], [2, '64']] })}<p>Length seen: ${T.map((t) => f2(t[0])).join(', ')}. Each time the looks multiply by 4, the length roughly doubles, and it would keep growing forever. A smooth curve’s length would settle.</p>`)}
      ${card(4, 'c4', 'The squares settle', `${hBars(T.map((t) => t[1]), { max: 1.5, col: (k) => ([4, 16, 64][k] === n ? HUE.c4 : HUE.c2), lab: [[0, '4 looks'], [1, '16'], [2, '64']] })}<p>Squared steps added: ${T.map((t) => f2(t[1])).join(', ')}. Each squared step is about 1 ÷ ${n} of the minute, so ${n} of them add to about 1:</p><p class="calc">1 ÷ ${n} = ${1 / n}<br>${n} × ${1 / n} = 1</p>`)}
      ${card(5, '', 'The extra term', `<p>Because squared steps add up to the time passed instead of vanishing, calculus on random paths gets one extra term, called Itô’s formula. For example, the squared height grows on average by exactly the time passed, even though the height itself averages 0. Models of stock prices and molecules rest on this rule.</p>`)}`;
  },
};
