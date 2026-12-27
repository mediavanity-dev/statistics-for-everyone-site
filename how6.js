// Worked math for "Where is it?" (spatial statistics).

/* A grid of squares, centered, with an optional label in each: col(v, i, j) gives the fill, txt(v, i, j) the label. */
const hCells = (G, col, txt, cs = 40, tc = () => '#1a1320') => { const x0 = (340 - G[0].length * cs) / 2;
  return svg(G.length * cs + 6, G.flatMap((r, i) => r.map((v, j) => `<rect x="${x0 + j * cs}" y="${3 + i * cs}" width="${cs - 3}" height="${cs - 3}" rx="4" fill="${col(v, i, j)}"/>${txt ? hText(x0 + j * cs + (cs - 3) / 2, 3 + i * cs + cs / 2 + 3, txt(v, i, j), tc(v, i, j), 'middle', cs > 34 ? 13 : 11, 600) : ''}`)).join('')); };
const hPar = (v) => (v < 0 ? `(${minus(v)})` : `${v}`), hPlain = '#3a2f45';

/* Point patterns: the average distance to the nearest tree, against what pure chance would give. */
V.points.how = {
  title: (s) => `How to tell whether ${({ a: 'clumped', b: 'scattered', c: 'evenly spaced' })[s.q]} trees are more than chance`,
  start: () => ({ q: 'b' }),
  render(s) {
    const rnd = hRand({ a: 21, b: 22, c: 23 }[s.q]), T = [];
    if (s.q === 'a') { const C = arr(5, () => [150 + rnd() * 700, 150 + rnd() * 700]), g = hGz(rnd); for (let i = 0; i < 25; i++) T.push([clamp(C[i % 5][0] + g() * 45, 0, 1000), clamp(C[i % 5][1] + g() * 45, 0, 1000)]); }
    else if (s.q === 'b') for (let i = 0; i < 25; i++) T.push([rnd() * 1000, rnd() * 1000]);
    else for (let i = 0; i < 25; i++) T.push([100 + (i % 5) * 200 + (rnd() - 0.5) * 60, 100 + Math.floor(i / 5) * 200 + (rnd() - 0.5) * 60]);
    const P = T.map(([x, y]) => [Math.round(x), Math.round(y)]), nn = P.map((p, i) => { let b = -1, bd = 1e9; P.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (j !== i && d < bd) { bd = d; b = j; } }); return [b, Math.round(bd)]; });
    const tot = hSum(nn.map((q) => q[1])), mn = r1(tot / 25), edge = r1(((0.0514 + 0.041 / 5) * 4000) / 25), E = r1(100 + edge), R = r2(mn / E), j0 = nn[0][0], dx = Math.abs(P[0][0] - P[j0][0]), dy = Math.abs(P[0][1] - P[j0][1]), X = (v) => 45 + v * 0.25, Y = (v) => 5 + v * 0.25;
    const verdict = R < 0.8 ? 'closer together than chance: the trees attract each other, or some places suit them better' : R > 1.2 ? 'farther apart than chance: something keeps the trees apart' : 'about as close as chance alone would put them';
    return `<p>25 trees stand on land 1,000 feet wide. Are they closer together than chance would put them? Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('ratio =', ['c2', f1(mn), 'average distance seen', 2], '÷', ['c4', f1(E), 'expected by chance', 3])}<p class="res">Ratio <b>${f2(R)}</b>: ${verdict}</p>
      ${hTry(s, 'q', ['a', 'b', 'c'], (o) => ({ a: 'Clumped', b: 'Random', c: 'Even' })[o], 'Change how the trees grew.')}
      ${card(1, 'c1', 'The nearest neighbor', `${svg(262, `<rect x="45" y="5" width="250" height="250" fill="none" stroke="#85748f"/>${P.map((p, i) => `<path d="M${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}L${X(P[nn[i][0]][0]).toFixed(1)} ${Y(P[nn[i][0]][1]).toFixed(1)}" stroke="${HUE.c2}" stroke-width="1.4"/>`).join('')}${P.map((p, i) => hDot(X(p[0]), Y(p[1]), i === 0 ? HUE.c3 : HUE.c1, 4)).join('')}`)}<p>Each line joins a tree to its nearest neighbor. For the pink tree, the neighbor is ${dx} ${dx === 1 ? 'foot' : 'feet'} across and ${dy} ${dy === 1 ? 'foot' : 'feet'} up or down:</p><p class="calc">√(${dx}² + ${dy}²) = ${nn[0][1]}</p>`)}
      ${card(2, 'c2', 'The average distance', `<p>Do the same for every tree and add the 25 distances:</p><p class="calc">${tot} ÷ 25 = ${paint('c2', f1(mn))}</p>`)}
      ${card(3, 'c4', 'What chance would give', `<p>Trees dropped at random have an average nearest distance of 1 ÷ (2 × √trees per square foot):</p><p class="calc">25 ÷ (1,000 × 1,000) = 0.000025<br>√0.000025 = 0.005<br>1 ÷ (2 × 0.005) = 100</p><p>That rule assumes the land goes on forever. Here a tree near the edge can only find neighbors on one side, so chance spacing comes out a little wider. Donnelly’s edge correction adds (0.0514 + 0.041 ÷ √25) × 4,000 feet of edge ÷ 25 trees:</p><p class="calc">0.0596 × 4,000 ÷ 25 = ${f1(edge)}<br>100 + ${f1(edge)} = ${paint('c4', f1(E))}</p>`)}
      ${card(4, 'c3', 'Compare', `<p class="calc">${f1(mn)} ÷ ${f1(E)} = ${paint('c3', f2(R))}</p><p>Below 1 means clumped, near 1 means random, and above 1 means evenly spaced. These trees are ${verdict}.</p>`)}
      ${card(5, '', 'Edges and every distance', `<p>Step 3 corrected the chance spacing for the edge of the land. Ripley’s K repeats the comparison at every distance, so a pattern can be clumped at one scale and even at another.</p>`)}`;
  },
};

/* Kernel density: add up a bump from every nearby order, closer orders counting more. */
V.density.how = {
  title: (s) => `How busy one corner looks when “nearby” means ${s.h} block${s.h > 1 ? 's' : ''}`,
  start: () => ({ h: 2 }),
  render(s) {
    const D = [0.5, 1, 1.2, 2, 2.5, 3, 4.5, 6], A = [20, 110, 200, 300, 160, 250, 60, 340], part = (h) => { const sg = h / 2, q = D.map((d) => r2((d / sg) ** 2 / 2)), wt = q.map((v) => r2(Math.exp(-v))), tot = r2(hSum(wt)); return { sg, q, wt, tot, den: r3(tot / r2(6.28 * sg * sg)) }; };
    const h = s.h, o = part(h), all = [1, 2, 4].map(part), C = 18, cx = 170, cy = 120;
    return `<p>Eight pizza orders came from near one street corner. How busy is that corner? Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('busy =', ['c2', 'weights', 'one for each order', 2], 'added ÷', ['c4', 'bump size', 'set by “nearby”', 4])}<p class="res">Busyness: <b>${f3(o.den)}</b> orders per square block</p>
      ${hTry(s, 'h', [1, 2, 4], (v) => `Nearby: ${v} block${v > 1 ? 's' : ''}`, 'Change what counts as nearby.')}
      ${card(1, 'c1', 'The orders', `${svg(240, `<circle cx="${cx}" cy="${cy}" r="${h * C}" fill="${HUE.c4}" opacity="0.18"/>${D.map((d, i) => hDot(cx + Math.cos((A[i] * Math.PI) / 180) * d * C, cy + Math.sin((A[i] * Math.PI) / 180) * d * C, HUE.c1, 5)).join('')}${hDot(cx, cy, '#fff', 5)}${hText(cx, cy - 10, 'corner', '#fff')}`)}<p>The white dot is the corner. The orders are ${D.join(', ')} blocks away; the shaded circle is “nearby.”</p>`)}
      ${card(2, 'c2', 'A weight for each order', `<p>Each order gets a bell-shaped weight: 1 right at the corner, fading with distance. The bell’s width is half of “nearby,” ${o.sg} block${o.sg === 1 ? '' : 's'}. For the three closest orders:</p><p class="calc">${[0, 1, 2].map((i) => `(${D[i]} ÷ ${o.sg})² ÷ 2 = ${f2(o.q[i])}`).join('<br>')}</p><p>The weights are e (a fixed number, about 2.72) to the minus those numbers: ${[0, 1, 2].map((i) => f2(o.wt[i])).join(', ')}.</p>`)}
      ${card(3, 'c3', 'Add the weights', `<p class="calc">${o.wt.map(f2).join(' + ')} = ${paint('c3', f2(o.tot))}</p><p>${h === 1 ? 'Only the closest orders count at all.' : h === 4 ? 'Even far orders count, almost as much as close ones.' : 'Close orders count most; far ones barely count.'}</p>`)}
      ${card(4, 'c4', 'Divide by the bump’s size', `<p>A wider bump catches more orders, so divide by its size, 6.28 × width², to compare maps fairly:</p><p class="calc">${f2(o.tot)} ÷ (6.28 × ${o.sg}²) = ${paint('c4', f3(o.den))}</p>${hBars(all.map((q) => q.den), { col: (k) => ([1, 2, 4][k] === h ? HUE.c4 : HUE.c2), lab: [[0, '1 block'], [1, '2 blocks'], [2, '4 blocks']] })}<p>A short “nearby” makes the corner look like a sharp peak; a long one spreads its orders over the whole area.</p>`)}
      ${card(5, '', 'Choosing nearby', `<p>Do this at every spot, color each spot, and the hot spots appear. Too short a distance shows every chance bump; too long blurs separate hot spots into one. The choice of distance matters far more than the shape of the bump.</p>`)}`;
  },
};

/* Choropleth classes: the same twelve incomes, three ways to place four color breaks. */
V.classes.how = {
  title: (s) => `How ${({ a: 'equal steps', b: 'equal counts', c: 'natural breaks' })[s.q]} color the same incomes`,
  start: () => ({ q: 'a' }),
  render(s) {
    const I = [28, 31, 33, 34, 36, 38, 41, 45, 52, 60, 74, 95], split = (b) => [I.slice(0, b[0]), I.slice(b[0], b[1]), I.slice(b[1], b[2]), I.slice(b[2])], ssd = (b) => hSum(split(b).map((c) => { const m = hSum(c) / c.length; return hSum(c.map((v) => (v - m) ** 2)); }));
    let best = null; for (let a = 1; a < 10; a++) for (let b = a + 1; b < 11; b++) for (let c = b + 1; c < 12; c++) { const v = ssd([a, b, c]); if (!best || v < best[0]) best = [v, [a, b, c]]; }
    const B = { a: [7, 10, 11], b: [3, 6, 9], c: best[1] }, cl = split(B[s.q]), cls = (v) => cl.findIndex((c) => c.includes(v)), ramp = ['#26475c', '#2f7f82', '#53c6b6', '#c4f5ea'], tc = (v) => (cls(v) < 2 ? '#f6eef3' : '#1a1320');
    const map = [[45, 31, 74, 36], [28, 60, 33, 95], [41, 34, 52, 38]], X = (v) => 30 + (v - 25) * 4.0;
    const how = {
      a: `<p>Split the range from lowest to highest into four equal steps:</p><p class="calc">95 − 28 = 67<br>67 ÷ 4 = 16.75<br>28 + 16.75 = 44.75<br>44.75 + 16.75 = 61.5<br>61.5 + 16.75 = 78.25</p>`,
      b: `<p>Put the same number of counties in each color:</p><p class="calc">12 ÷ 4 = 3<br>(33 + 34) ÷ 2 = 33.5<br>(38 + 41) ÷ 2 = 39.5<br>(52 + 60) ÷ 2 = 56</p><p>The breaks fall halfway between neighbors.</p>`,
      c: `<p>Try every way to cut the sorted list into four groups, and keep the one where incomes sit closest to their group’s average. The group averages:</p><p class="calc">${cl.map((c) => (c.length > 1 ? `(${c.join(' + ')}) ÷ ${c.length} = ${f1(hSum(c) / c.length)}` : `${c[0]}`)).join('<br>')}</p>`,
    }[s.q];
    return `<p>Twelve counties’ average incomes, in thousands of dollars. A news map has four colors. Where should each color stop? Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('color =', ['c1', 'income', 'the same 12 numbers', 1], 'cut at', ['c2', 'breaks', 'someone’s choice', 2])}<p class="res">Darkest color: <b>${cl[0].length} of 12</b> counties; brightest: <b>${cl[3].length}</b></p>
      ${hTry(s, 'q', ['a', 'b', 'c'], (o) => ({ a: 'Equal steps', b: 'Equal counts', c: 'Natural breaks' })[o], 'Change how the breaks are chosen.')}
      ${card(1, 'c1', 'The incomes', `${svg(60, `<path d="M20 30H320" stroke="#85748f"/>${cl.slice(1).map((c) => { const x = X((c[0] + I[I.indexOf(c[0]) - 1]) / 2); return `<path d="M${x.toFixed(1)} 10V50" stroke="#fff" stroke-width="1.6"/>`; }).join('')}${I.map((v) => `<circle cx="${X(v).toFixed(1)}" cy="30" r="6" fill="${ramp[cls(v)]}" stroke="#1a1320"/>`).join('')}${hText(X(28), 56, '28')}${hText(X(95), 56, '95')}`)}<p>Each dot is one county; the white lines are the color breaks.</p>`)}
      ${card(2, 'c2', 'Placing the breaks', how)}
      ${card(3, 'c3', 'The map', `${hCells(map, (v) => ramp[cls(v)], (v) => v, 52, tc)}<p>${s.q === 'a' ? 'Seven counties share the darkest color, so most of the map looks poor.' : s.q === 'b' ? 'Every color gets three counties, so 52 and 95 share the brightest color.' : 'Similar incomes share a color, and the highest stands out on its own.'}</p>`)}
      ${card(4, 'c4', 'Same people, different story', `<p>Squared distances from each group’s average, added: equal steps ${f0(ssd(B.a))}, equal counts ${f0(ssd(B.b))}, natural breaks ${f0(best[0])}. Natural breaks keep that total as small as possible, but no choice is neutral.</p>`)}
      ${card(5, '', 'Reading a colored map', `<p>Check the key before the colors. Map rates or averages, not raw counts, which mostly show where people live. And large, empty counties draw the eye, however few people live there.</p>`)}`;
  },
};

/* Moran's I on six houses along a street: products of neighbors' differences from the average. */
V.moran.how = {
  title: (s) => `How Moran’s I scores ${({ a: 'a sorted street', b: 'a mixed street', c: 'an alternating street' })[s.q]}`,
  start: () => ({ q: 'a' }),
  render(s) {
    const H = { a: [2, 3, 4, 6, 7, 8], b: [3, 7, 8, 2, 4, 6], c: [2, 8, 3, 7, 4, 6] }[s.q], z = H.map((v) => v - 5), pr = arr(5, (i) => z[i] * z[i + 1]), S = hSum(pr), I = r2((0.6 * 2 * S) / 28);
    return `<p>Six houses stand in a row on one street; prices are in hundreds of thousands of dollars. Each house’s neighbors are the houses next door. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('I =', ['c4', '6 ÷ 10', 'houses ÷ neighbor links', 4], '×', ['c3', minus(2 * S), 'neighbors’ products', 3], '÷', ['c2', '28', 'squares', 2])}<p class="res">Moran’s I = <b>${minus(f2(I))}</b>: ${I > 0.3 ? 'neighbors are alike' : I < -0.5 ? 'neighbors are opposites' : 'close to no pattern'}</p>
      ${hTry(s, 'q', ['a', 'b', 'c'], (o) => ({ a: 'Sorted', b: 'Mixed', c: 'Alternating' })[o], 'Rearrange the same six houses.')}
      ${card(1, 'c1', 'The houses', `${hCells([H], (v) => (v > 5 ? HUE.c3 : HUE.c1), (v) => `$${v}00k`, 50)}<p>Pink houses cost more than the average, and teal houses less:</p><p class="calc">(${H.join(' + ')}) ÷ 6 = 5</p>`)}
      ${card(2, 'c2', 'Differences from the average', `<p class="calc">${H.map((v, i) => `${v} − 5 = ${minus(z[i])}`).join('<br>')}<br>${z.map((v) => `${hPar(v)}²`).join(' + ')} = ${paint('c2', '28')}</p>`)}
      ${card(3, 'c3', 'Neighbors multiplied', `<p>Multiply each pair of next-door differences. Alike neighbors give a positive product; opposites give a negative one:</p><p class="calc">${pr.map((p, i) => `${hPar(z[i])} × ${hPar(z[i + 1])} = ${minus(p)}`).join('<br>')}<br>${pr.map(hPar).join(' + ')} = ${minus(S)}</p><p>Each pair counts twice, once from each side: ${minus(2 * S)}.</p>`)}
      ${card(4, 'c4', 'Scale it', `<p>There are 6 houses and 10 one-way neighbor links:</p><p class="calc">6 ÷ 10 × ${hPar(2 * S)} ÷ 28 = ${paint('c4', minus(f2(I)))}</p><p>With no pattern, the expected value is slightly below 0:</p><p class="calc">−1 ÷ 5 = −0.2</p>`)}
      ${card(5, '', 'Why it matters', `<p>When neighbors are alike, each house repeats part of what the house next door already says. Methods that treat every house as new information then report too much certainty.</p>`)}`;
  },
};

/* Spatial weights: three neighbor rules give three different averages around the same county. */
V.neigh.how = {
  title: (s) => `How the neighbors’ average changes with ${({ a: 'counties that share a side', b: 'sides and corners', c: 'everything within 50 miles' })[s.q]}`,
  start: () => ({ q: 'a' }),
  render(s) {
    const G = [[6, 9, 7, 11, 5], [10, 20, 8, 22, 9], [5, 15, 12, 10, 7], [8, 18, 9, 25, 6], [4, 7, 9, 8, 5]], d = (i, j) => Math.hypot(i - 2, j - 2) * 24;
    const isN = (i, j) => !(i === 2 && j === 2) && (s.q === 'a' ? d(i, j) < 25 : s.q === 'b' ? Math.max(Math.abs(i - 2), Math.abs(j - 2)) === 1 : d(i, j) <= 48), Nb = G.flatMap((r, i) => r.filter((_, j) => isN(i, j))), k = Nb.length, lag = r2(hSum(Nb) / k);
    return `<p>Flu cases for every 1,000 people in 25 counties, each 24 miles wide. Is flu higher around the white county than in it? First decide which counties are neighbors. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('neighbors’ average =', ['c3', `${hSum(Nb)}`, `${k} neighbors added`, 2], '÷', ['c4', `${k}`, 'neighbors', 3])}<p class="res">Around the county: <b>${f2(lag)}</b>; in it: 12</p>
      ${hTry(s, 'q', ['a', 'b', 'c'], (o) => ({ a: 'Share a side', b: 'Sides and corners', c: 'Within 50 miles' })[o], 'Change the neighbor rule.')}
      ${card(1, 'c1', 'The counties', `${hCells(G, (v, i, j) => (i === 2 && j === 2 ? '#fff' : isN(i, j) ? HUE.c3 : hPlain), (v) => v, 46, (v, i, j) => (isN(i, j) || (i === 2 && j === 2) ? '#1a1320' : '#f6eef3'))}<p>Pink counties are neighbors under this rule. ${s.q === 'c' ? 'Corner counties are 34 miles away and counties two over are 48, so both count.' : ''}</p>`)}
      ${card(2, 'c2', 'Average the neighbors', `<p class="calc">(${Nb.join(' + ')}) ÷ ${k} = ${paint('c3', f2(lag))}</p>`)}
      ${card(3, 'c4', 'Each neighbor’s weight', `<p>Each neighbor counts equally, so each weight is:</p><p class="calc">1 ÷ ${k} = ${f3(1 / k)}</p><p>Multiplying each neighbor by its weight and adding gives the same average, called the spatial lag.</p>`)}
      ${card(4, 'c3', 'Three rules, three answers', `<p>Sides only: 10.50. Sides and corners: 15.88. Within 50 miles: 12.92. Against the county’s own 12, flu around it looks lower, higher, or about the same, depending only on the rule.</p>`)}
      ${card(5, '', 'Check another rule', `<p>Moran’s I, hot spots, and spatial regression all rest on a neighbor rule. Before trusting a result, try another reasonable rule and see whether it holds.</p>`)}`;
  },
};

/* Hot spots: a block's neighborhood total against what the city average predicts, in standard units. */
let hLocCache = null;
V.local.how = {
  title: (s) => `How ${({ a: 'a block inside a high cluster', b: 'one high block alone', c: 'an ordinary block' })[s.q]} is tested`,
  start: () => ({ q: 'a' }),
  render(s) {
    if (!hLocCache) { const rnd = hRand(31); const G = arr(7, (i) => arr(7, (j) => Math.round(18 + rnd() * 10 + (i >= 1 && i <= 3 && j >= 1 && j <= 3 ? 14 : 0)))); G[5][5] = 48; hLocCache = G; }
    const G = hLocCache, all = G.flat(), m = r1(hSum(all) / 49), sd = r1(Math.sqrt(hSum(all.map((v) => v * v)) / 49 - (hSum(all) / 49) ** 2)), [ci, cj] = { a: [2, 2], b: [5, 5], c: [5, 1] }[s.q];
    const inN = (i, j) => Math.abs(i - ci) <= 1 && Math.abs(j - cj) <= 1, vals = G.flatMap((r, i) => r.filter((_, j) => inN(i, j))), sum = hSum(vals), ex = r1(9 * m), df = r1(sum - ex), den = r2(sd * 2.74), z = r2(df / den);
    const col = (v) => (v > m + sd ? HUE.c3 : v < m - sd ? HUE.c1 : hPlain);
    return `<p>Flu cases in 49 city blocks. One high block can be luck. A high block surrounded by high blocks rarely is. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('z =', ['c2', f1(df), 'neighborhood minus expected', 3], '÷', ['c4', f2(den), 'luck’s usual size', 4])}<p class="res">z = <b>${minus(f2(z))}</b>: ${Math.abs(z) > 3.3 ? 'a hot spot' : Math.abs(z) > 1.96 ? 'unusual, but not past the strict line' : 'could easily be luck'}</p>
      ${hTry(s, 'q', ['a', 'b', 'c'], (o) => ({ a: 'Inside a cluster', b: 'One high block', c: 'Ordinary block' })[o], 'Pick a block to test.')}
      ${card(1, 'c1', 'The blocks', `${svg(7 * 34 + 6, `${G.flatMap((r, i) => r.map((v, j) => `<rect x="${51 + j * 34}" y="${3 + i * 34}" width="31" height="31" rx="3" fill="${col(v)}"/>${hText(51 + j * 34 + 15.5, 3 + i * 34 + 20, v, col(v) === hPlain ? '#f6eef3' : '#1a1320', 'middle', 11, 600)}`)).join('')}<rect x="${49 + (cj - 1) * 34}" y="${1 + (ci - 1) * 34}" width="${3 * 34}" height="${3 * 34}" fill="none" stroke="#fff" stroke-width="2.5" rx="4"/>`)}<p>Pink blocks are well above average, teal well below. The white square is the block and its 8 neighbors. Across all 49 blocks the average is ${f1(m)} and the spread is ${f1(sd)}.</p>`)}
      ${card(2, 'c2', 'The neighborhood against the average', `<p class="calc">${vals.join(' + ')} = ${sum}<br>9 × ${f1(m)} = ${f1(ex)}<br>${sum} − ${f1(ex)} = ${paint('c2', minus(f1(df)))}</p>`)}
      ${card(3, 'c4', 'How big luck usually is', `<p>For 9 blocks out of 49, luck’s usual size is the spread times a fixed number:</p><p class="calc">√((49 × 9 − 81) ÷ 48) = √7.5 = 2.74<br>${f1(sd)} × 2.74 = ${paint('c4', f2(den))}</p>`)}
      ${card(4, 'c3', 'The z-score', `<p class="calc">${minus(f1(df))} ÷ ${f2(den)} = ${paint('c3', minus(f2(z)))}</p><p>${s.q === 'b' ? 'The single high block is diluted by its ordinary neighbors, so it is not a hot spot. Local Moran’s I would flag it as an outlier instead.' : s.q === 'a' ? 'The whole neighborhood is high, which luck rarely arranges.' : 'Nothing unusual here.'}</p>`)}
      ${card(5, '', 'Testing every block', `<p>Testing all 49 blocks at the usual 1.96 line would mark a few by chance alone:</p><p class="calc">49 × 0.05 = 2.45</p><p>So hot spot maps use a stricter line, such as 3.3.</p>`)}`;
  },
};

/* The modifiable areal unit problem: the same 25 votes, three ways to draw districts. */
V.maup.how = {
  title: (s) => `How ${({ a: 'east–west districts', b: 'north–south districts', c: 'one town-wide vote' })[s.q]} ${s.q === 'c' ? 'decides' : 'decide'} the mascot`,
  start: () => ({ q: 'a' }),
  render(s) {
    const G = [[1, 1, 1, 0, 0], [1, 0, 0, 1, 1], [1, 1, 0, 1, 0], [1, 0, 1, 0, 0], [0, 0, 0, 0, 1]], Dis = s.q === 'a' ? G : s.q === 'b' ? arr(5, (j) => G.map((r) => r[j])) : [G.flat()];
    const res = Dis.map((d) => { const c = hSum(d), n = d.length, w = c * 2 > n ? 'cat' : 'dog', k = w === 'cat' ? c : n - c; return { c, n, w, k, pc: Math.round((100 * k) / n) }; }), cw = res.filter((r) => r.w === 'cat').length;
    const X = (j) => 80 + j * 45, Y = (i) => 25 + i * 45, lines = s.q === 'a' ? arr(4, (i) => `<path d="M58 ${Y(i) + 22.5}H282" stroke="#fff" stroke-width="2"/>`).join('') : s.q === 'b' ? arr(4, (j) => `<path d="M${X(j) + 22.5} 3V227" stroke="#fff" stroke-width="2"/>`).join('') : '';
    return `<p>25 people in a town vote for a mascot: 12 for the cat, 13 for the dog. The town is split into districts, and each district picks a winner. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('winner =', ['c3', `${cw} cat`, 'districts', 3], 'versus', ['c1', `${res.length - cw} dog`, 'districts', 3])}<p class="res">${cw * 2 > res.length ? '<b>The cat wins</b>, with fewer votes' : '<b>The dog wins</b>'}</p>
      ${hTry(s, 'q', ['a', 'b', 'c'], (o) => ({ a: 'East–west strips', b: 'North–south strips', c: 'One district' })[o], 'Redraw the districts.')}
      ${card(1, 'c1', 'The voters', `${svg(232, `<rect x="58" y="3" width="224" height="224" rx="6" fill="none" stroke="#85748f"/>${lines}${G.flatMap((r, i) => r.map((v, j) => hDot(X(j), Y(i), v ? HUE.c3 : HUE.c1, 11))).join('')}`)}<p>Pink people vote cat; teal people vote dog. White lines are district borders.</p>`)}
      ${card(2, 'c2', 'Each district', `<p class="calc">${res.map((r, i) => `${res.length > 1 ? `district ${i + 1}, ${r.w}: ` : `${r.w}: `}${r.k} ÷ ${r.n} = ${r.pc}%`).join('<br>')}</p>`)}
      ${card(3, 'c3', 'The count', `<p>The cat wins ${cw} district${cw === 1 ? '' : 's'} and the dog ${res.length - cw}. Overall, the cat had:</p><p class="calc">12 ÷ 25 = 48%</p><p>${s.q === 'a' ? 'Cat voters are spread so they narrowly win three strips, while dog voters pile up in two.' : s.q === 'b' ? 'Cat voters are packed into one strip, so their extra votes there are wasted.' : 'One town-wide vote simply counts heads.'}</p>`)}
      ${card(4, 'c4', 'Scale and zoning', `<p>Change the size of the areas, and totals, averages, and correlations change: the scale problem. Keep the size but move the borders, and they change again: the zoning problem. Both come from where someone drew the lines.</p>`)}
      ${card(5, '', 'Who drew the lines?', `<p>Drawing voting districts on purpose to win is called gerrymandering. The same trap catches any map of averages by area, such as income by zip code. Ask whether other areas would tell the same story.</p>`)}`;
  },
};

/* Ecological fallacy: the slope across town averages has the opposite sign to the slope inside every town. */
V.ecol.how = {
  title: () => 'How coffee can mean more sleep for towns and less for people',
  start: () => ({ t: 'a' }),
  render(s) {
    const T = { a: { c: [0, 1, 2], z: [7.5, 7, 6.5], col: HUE.c1, n: 'Ashby' }, b: { c: [2, 3, 4], z: [8, 7.5, 7], col: HUE.c2, n: 'Brook' }, c: { c: [4, 5, 6], z: [8.5, 8, 7.5], col: HUE.c3, n: 'Cole' } }, t = T[s.t], X = (v) => 40 + v * 45, Y = (v) => 150 - (v - 6) * 50;
    return `<p>Three towns, three people in each. Dots farther right drink more cups of coffee a day; dots farther up sleep more hours. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('across towns:', ['c4', '+0.25', 'hours per cup', 2], 'inside each town:', ['c3', '−0.5', 'hours per cup', 3])}<p class="res">Towns that drink more sleep more; <b>people who drink more sleep less</b></p>
      ${hTry(s, 't', ['a', 'b', 'c'], (o) => T[o].n, 'Pick a town to look inside.')}
      ${card(1, 'c1', 'The people', `${svg(170, `<path d="M20 160H320" stroke="#85748f"/>${Object.values(T).map((q) => hPath(q.c.map((c, i) => [X(c), Y(q.z[i])]), q.col, 1.2, ' opacity="0.6"') + q.c.map((c, i) => hDot(X(c), Y(q.z[i]), q.col, q === t ? 6 : 4)).join('') + `<circle cx="${X(hSum(q.c) / 3)}" cy="${Y(hSum(q.z) / 3)}" r="11" fill="none" stroke="#fff" stroke-width="1.6"/>`).join('')}${hPath([[X(1), Y(7)], [X(5), Y(8)]], '#fff', 1.4, ' stroke-dasharray="4 3"')}${hText(X(0), 168, '0 cups')}${hText(X(6), 168, '6 cups')}`)}<p>Each color is one town; white rings are the town averages, joined by the dashed line.</p>`)}
      ${card(2, 'c2', `${t.n}’s averages`, `<p class="calc">(${t.c.join(' + ')}) ÷ 3 = ${hSum(t.c) / 3}<br>(${t.z.join(' + ')}) ÷ 3 = ${f1(hSum(t.z) / 3)}</p>`)}
      ${card(3, 'c4', 'The slope across towns', `<p>From the lowest-coffee town to the highest, using the averages:</p><p class="calc">(8 − 7) ÷ (5 − 1) = ${paint('c4', '0.25')}</p><p>A quarter hour more sleep for each extra cup.</p>`)}
      ${card(4, 'c3', `The slope inside ${t.n}`, `<p class="calc">(${t.z[2]} − ${t.z[0]}) ÷ (${t.c[2]} − ${t.c[0]}) = ${paint('c3', '−0.5')}</p><p>Inside every town, each extra cup goes with half an hour less sleep. Work starts later in the coffee towns, so everyone there sleeps longer.</p>`)}
      ${card(5, '', 'Places are not people', `<p>In 1950 William Robinson found that U.S. states with more immigrants had higher literacy, while immigrants themselves were less likely to be literate: they had settled in states where literacy was high. When you have data on people, multilevel models estimate both slopes.</p>`)}`;
  },
};

/* The small numbers problem: one extra case moves a small county's rate a lot; luck's size shrinks like 1/√n. */
V.small.how = {
  title: (s) => `How luck moves the rate in a county of ${many(s.n)}`,
  start: () => ({ n: 1000 }),
  render(s) {
    const n = s.n, ex = n * 0.001, one = r3(((ex + 1) / n) * 1000), se = r3(Math.sqrt(1000 / n)), hi = r3(1 + 3 * se), lo = Math.max(0, r3(1 - 3 * se)), rnd = hRand(41), g = hGz(rnd);
    const pois = (l) => { if (l > 30) return Math.max(0, Math.round(l + Math.sqrt(l) * g())); let k = 0, p = 1; const L = Math.exp(-l); for (;;) { p *= rnd(); if (p < L) return k; k++; } };
    const C = arr(60, (i) => { const pop = Math.round(10 ** (2.5 + (3.5 * i) / 59)); return [pop, (pois(pop * 0.001) / pop) * 1000]; }), X = (pop) => 30 + ((Math.log10(pop) - 2.5) / 3.5) * 290, Y = (r) => 150 - clamp(r, 0, 5) * 28;
    return `<p>A rare illness strikes 1 person in 1,000 everywhere, in every county alike. Yet county rates look wildly different. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('luck’s size = √(1,000 ÷', ['c1', many(n), 'people', 1], ') =', ['c3', f3(se), 'per 1,000', 3])}<p class="res">Rates from <b>${f3(lo)}</b> to <b>${f3(hi)}</b> per 1,000 are just luck here</p>
      ${hTry(s, 'n', [1000, 10000, 1000000], (o) => `${many(o)} people`, 'Change the county’s size.')}
      ${card(1, 'c1', 'Expected cases', `<p class="calc">${many(n)} × 0.001 = ${many(ex)}</p><p>The true rate is 1 per 1,000 people.</p>`)}
      ${card(2, 'c2', 'One extra case', `<p class="calc">(${many(ex)} + 1) ÷ ${many(n)} × 1,000 = ${paint('c2', f3(one))}</p><p>${n === 1000 ? 'One extra case doubles the rate: the county tops the list.' : n === 10000 ? 'One extra case nudges the rate up by a tenth.' : 'One extra case changes nothing you could see.'}</p>`)}
      ${card(3, 'c4', 'How far luck reaches', `<p>Luck’s usual size, per 1,000 people, and the limits three of those away:</p><p class="calc">√(1,000 ÷ ${many(n)}) = ${f3(se)}<br>1 + 3 × ${f3(se)} = ${paint('c3', f3(hi))}</p>`)}
      ${card(4, 'c3', 'The funnel', `${svg(174, `<path d="M${arr(36, (k) => { const pop = 10 ** (2.5 + k / 10); return `${X(pop).toFixed(1)} ${Y(1 + 3 * Math.sqrt(1000 / pop)).toFixed(1)}`; }).join('L')}" fill="none" stroke="${HUE.c4}" stroke-dasharray="4 3"/><path d="M30 ${Y(1)}H320" stroke="#85748f"/>${C.map(([pop, r]) => hDot(X(pop), Y(r), r === 0 ? HUE.c1 : r > 2.5 ? HUE.c3 : '#ece0f0', 3)).join('')}<path d="M${X(n).toFixed(1)} 8V150" stroke="${HUE.c3}" stroke-width="1.4"/>${hText(32, 170, '300 people', '#bdafbd', 'start')}${hText(318, 170, '1 million', '#bdafbd', 'end')}`)}<p>60 counties, all with the same true risk; higher dots have higher rates. Small counties on the left fill both the top of the list (pink) and the zeros (teal). The dashed curve is the upper luck limit.</p>`)}
      ${card(5, '', 'Ranking places', `<p>Maps of raw kidney cancer rates in U.S. counties put small rural counties at both the top and the bottom. Before ranking places, plot rates against size like this, a funnel plot, and flag only counties outside the funnel.</p>`)}`;
  },
};

/* Disease mapping: a small county's rate is pulled toward its neighbors; a large county keeps its own. */
V.dmap.how = {
  title: (s) => `How a county of ${many(s.n)} borrows from its neighbors`,
  start: () => ({ n: 500 }),
  render(s) {
    const pick = (n) => { const c = { 500: 3, 5000: 15, 50000: 110 }[n], raw = r1((c / n) * 1000), w = r2(n / (n + 2000)), sm = r2(w * raw + r2(1 - w) * 2); return { c, raw, w, sm }; }, n = s.n, o = pick(n), all = [500, 5000, 50000].map(pick), Nb = [2.1, 1.8, 2.2, 1.9];
    const col = (v) => `hsl(330 ${Math.round(30 + clamp(v / 6, 0, 1) * 55)}% ${Math.round(28 + clamp(v / 6, 0, 1) * 45)}%)`;
    return `<p>An illness is counted in each county. Neighboring counties average 2 cases per 1,000 people. One county has ${many(n)} people. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('smoothed =', ['c4', f2(o.w), 'trust in its own rate', 3], '×', ['c3', f1(o.raw), 'its own rate', 1], '+', ['c2', f2(1 - o.w), 'trust in neighbors', 3], '× 2')}<p class="res">Raw rate <b>${f1(o.raw)}</b> becomes <b>${f2(o.sm)}</b> per 1,000</p>
      ${hTry(s, 'n', [500, 5000, 50000], (v) => `${many(v)} people`, 'Change the county’s size.')}
      ${card(1, 'c3', 'The raw rate', `<p>${o.c} cases among ${many(n)} people:</p><p class="calc">${o.c} ÷ ${many(n)} × 1,000 = ${paint('c3', f1(o.raw))}</p>${hCells([[Nb[0], Nb[1], o.raw, Nb[2], Nb[3]]], col, (v) => f1(v), 54, () => '#fff')}`)}
      ${card(2, 'c2', 'The neighbors', `<p class="calc">(${Nb.join(' + ')}) ÷ 4 = 2</p><p>Neighboring counties usually share much of their risk.</p>`)}
      ${card(3, 'c4', 'How much to trust the county', `<p>Trust grows with the number of people. Here the smoothing strength is set to 2,000 people:</p><p class="calc">${many(n)} ÷ (${many(n)} + 2,000) = ${paint('c4', f2(o.w))}</p>`)}
      ${card(4, 'c1', 'Blend', `<p class="calc">${f2(o.w)} × ${f1(o.raw)} + ${f2(1 - o.w)} × 2 = ${paint('c1', f2(o.sm))}</p>${hBars(all.flatMap((q) => [q.raw, q.sm]), { max: 6.5, col: (k) => (k % 2 ? HUE.c1 : HUE.c3), lab: [[0, '500'], [2, '5,000'], [4, '50,000']] })}<p>Pink is each county’s raw rate, teal its smoothed rate. The small county’s alarming rate shrinks the most; the large county barely moves.</p>`)}
      ${card(5, '', 'Smoothing with care', `<p>Real disease maps let the data decide how strong the smoothing is, as in the Besag–York–Mollié model. Smoothing can also hide a real local spike, so look at the raw counts too.</p>`)}`;
  },
};

/* Spatial scan: the most unusual stretch of road, then the same search on shuffled data. */
const hScanCache = {};
V.scan.how = {
  title: (s) => (s.q === 'a' ? 'How a scan tests the worst stretch of road' : 'How a scan behaves when nothing is wrong'),
  start: () => ({ q: 'a' }),
  render(s) {
    const N = 100, C = 10, l = (c, n) => (c > 0 ? c * Math.log(c / n) : 0) + (n - c > 0 ? (n - c) * Math.log(1 - c / n) : 0), base = l(C, N);
    const best = (sick) => { const P = [0]; for (let i = 0; i < N; i++) P.push(P[i] + sick[i]); let b = [0, 0, 1, 0]; for (let a = 0; a < N; a++) for (let n = 1; n <= 50 && a + n <= N; n++) { const c = P[a + n] - P[a]; if (c / n <= (C - c) / (N - n)) continue; const v = l(c, n) + l(C - c, N - n) - base; if (v > b[0]) b = [v, a, n, c]; } return b; };
    if (!hScanCache[s.q]) { const pos = s.q === 'a' ? [7, 19, 42, 43, 45, 46, 48, 63, 77, 91] : [5, 14, 27, 33, 51, 58, 66, 79, 88, 95], sick = arr(N, (i) => (pos.includes(i) ? 1 : 0)), rr = hRand(51), sh = [];
      for (let k = 0; k < 199; k++) { const ix = arr(N, (i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; } const sk = Array(N).fill(0); ix.slice(0, C).forEach((i) => (sk[i] = 1)); sh.push(best(sk)[0]); }
      hScanCache[s.q] = { sick, b: best(sick), sh }; }
    const { sick, b, sh } = hScanCache[s.q], [sc, a, n, c] = b, k = sh.filter((v) => v >= sc).length, p = r3((1 + k) / 200), pin = r1((100 * c) / n), pout = r1((100 * (C - c)) / (N - n)), bins = arr(13, (j) => sh.filter((v) => Math.min(12, Math.floor(v)) === j).length);
    return `<p>100 homes stand along one road, and 10 have a sick person. One stretch looks bad. Searching for the worst stretch always finds one, so the test must account for the search. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('chance =', ['c4', `1 + ${k}`, 'shuffles as unusual, plus 1', 4], '÷', ['c2', '1 + 199', 'shuffles, plus 1', 4])}<p class="res">Best stretch: <b>${c} sick in ${n} home${n === 1 ? '' : 's'}</b>; ${p >= 1 ? 'luck finds one this bad every time' : `chance from luck ${f3(p)}`}</p>
      ${hTry(s, 'q', ['a', 'b'], (o) => (o === 'a' ? 'A real cluster' : 'Sickness at random'), 'Change where the sick homes are.')}
      ${card(1, 'c1', 'The road', `${svg(60, `<rect x="${18 + a * 3}" y="6" width="${n * 3 + 1}" height="42" rx="4" fill="none" stroke="#fff" stroke-width="2"/>${sick.map((v, i) => `<rect x="${(19 + i * 3).toFixed(1)}" y="12" width="2.2" height="30" fill="${v ? HUE.c3 : '#5d4f6a'}"/>`).join('')}${hText(20, 58, 'home 1', '#bdafbd', 'start')}${hText(320, 58, 'home 100', '#bdafbd', 'end')}`)}<p>Pink homes have a sick person. Every stretch of up to 50 homes was tried; the white box is the most unusual.</p>`)}
      ${card(2, 'c2', 'Inside against outside', `<p class="calc">inside: ${c} ÷ ${n} = ${pin}%<br>outside: ${C - c} ÷ ${N - n} = ${pout}%</p><p>A score built from both rates, the log likelihood ratio, comes to ${f1(sc)} for this stretch: the largest of all the stretches.</p>`)}
      ${card(3, 'c3', 'Shuffle and search again', `${hBars(bins, { col: (j) => (j >= Math.floor(sc) ? HUE.c3 : HUE.c2), lab: [[0, '0'], [6, '6'], [12, '12 or more']] })}<p>Shuffle which homes are sick, 199 times, and redo the whole search each time. The bars count the best scores luck found; the real score is ${f1(sc)}. ${k} shuffle${k === 1 ? '' : 's'} scored at least as high.</p>`)}
      ${card(4, 'c4', 'The chance', `<p class="calc">(1 + ${k}) ÷ (1 + 199) = ${paint('c4', f3(p))}</p><p>${p < 0.05 ? 'Luck rarely finds a stretch this bad, so luck alone is a poor explanation.' : 'Luck often finds a stretch this bad, so the worst stretch means little.'}</p>`)}
      ${card(5, '', 'Circles on a map', `<p>On a real map the search uses circles of every size centered on every home: Kulldorff’s scan statistic. Because every shuffle repeats the full search, looking in many places is already paid for. Clusters shaped like a river or a road can slip past circles.</p>`)}`;
  },
};

/* Variogram: half the average squared difference between places a set distance apart. */
V.vario.how = {
  title: (s) => `How different places ${s.h * 10} miles apart are`,
  start: () => ({ h: 1 }),
  render(s) {
    const T = [62, 63, 64, 64, 64, 65, 65, 66, 64, 60, 59, 62], g = (h) => { const d = arr(12 - h, (i) => T[i + h] - T[i]), S = hSum(d.map((v) => v * v)); return { d, S, v: r2(S / (2 * (12 - h))) }; }, h = s.h, o = g(h), G = arr(6, (k) => g(k + 1).v), X = (i) => 36 + i * 25.5;
    return `<p>Twelve weather stations stand 10 miles apart along a road, each with today’s temperature. How fast do temperatures stop being alike as places get farther apart? Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('difference at a distance =', ['c2', `${o.S}`, 'squared differences added', 2], '÷ (2 ×', ['c4', `${12 - h}`, 'pairs', 2], ')')}<p class="res">At ${h * 10} miles: <b>${f2(o.v)}</b></p>
      ${hTry(s, 'h', [1, 3, 5], (v) => `${v * 10} miles`, 'Change the distance between places.')}
      ${card(1, 'c1', 'The stations', `${svg(110, `${hPath(T.map((t, i) => [X(i), 100 - (t - 58) * 9]), '#85748f', 1.2)}${T.map((t, i) => hDot(X(i), 100 - (t - 58) * 9, t >= 64 ? HUE.c3 : HUE.c1, 6) + hText(X(i), 100 - (t - 58) * 9 - 10, t, '#ece0f0', 'middle', 10)).join('')}`)}<p>Each dot is one station; pink stations are warmer. Neighbors are close in temperature.</p>`)}
      ${card(2, 'c2', `Pairs ${h * 10} miles apart`, `<p>Take each station and the one ${h} step${h > 1 ? 's' : ''} along. Square each difference and add:</p><p class="calc">${o.d.map((v) => `${hPar(v)}²`).join(' + ')} = ${o.S}</p>`)}
      ${card(3, 'c4', 'Half the average', `<p>Average over the ${12 - h} pairs and halve, by tradition:</p><p class="calc">${o.S} ÷ (2 × ${12 - h}) = ${paint('c4', f2(o.v))}</p>`)}
      ${card(4, 'c3', 'The variogram', `${hBars(G, { col: (k) => (k + 1 === h ? HUE.c3 : HUE.c2), lab: arr(6, (k) => [k, `${(k + 1) * 10}`]) })}<p>One bar for each distance, in miles. The values climb, then level off near ${f1((G[3] + G[4] + G[5]) / 3)}, the sill, after about 40 miles, the range. Beyond the range, distance stops mattering.</p>`)}
      ${card(5, '', 'What it is for', `<p>A jump at the very start, the nugget, would show measuring error. The fitted curve tells kriging how much each station should count when guessing places in between.</p>`)}`;
  },
};

/* Anisotropy: the same distance, along the wind or across it, gives very different differences. */
V.aniso.how = {
  title: (s) => `How alike places 10 miles apart are ${s.q === 'a' ? 'along' : 'across'} the wind`,
  start: () => ({ q: 'a' }),
  render(s) {
    const G = [[20, 21, 22, 22], [12, 13, 13, 14], [25, 24, 26, 25], [8, 9, 9, 10]], pairs = (q) => (q === 'a' ? G.flatMap((r) => arr(3, (j) => r[j + 1] - r[j])) : arr(4, (j) => arr(3, (i) => G[i + 1][j] - G[i][j])).flat()), d = pairs(s.q), S = hSum(d.map((v) => v * v)), v = r2(S / 24), oth = r2(hSum(pairs(s.q === 'a' ? 'b' : 'a').map((x) => x * x)) / 24);
    return `<p>The wind blows smoke from left to right across a valley. Sixteen monitors stand 10 miles apart and report smoke levels. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('difference =', ['c2', `${S}`, 'squared differences added', 2], '÷ (2 ×', ['c4', '12', 'pairs', 2], ')')}<p class="res">${s.q === 'a' ? 'Along' : 'Across'} the wind: <b>${f2(v)}</b></p>
      ${hTry(s, 'q', ['a', 'b'], (o) => (o === 'a' ? 'Along the wind' : 'Across the wind'), 'Change the direction of the pairs.')}
      ${card(1, 'c1', 'The monitors', `${hCells(G, (x) => `hsl(330 ${Math.round(25 + x * 2.4)}% ${Math.round(22 + x * 1.9)}%)`, (x) => x, 50, () => '#fff')}<p>Brighter monitors have more smoke. Rows run with the wind; smoke changes little along a row and a lot from row to row.</p>`)}
      ${card(2, 'c2', `Pairs ${s.q === 'a' ? 'along' : 'across'} the wind`, `<p>Each monitor and its neighbor ${s.q === 'a' ? 'downwind' : 'in the next row'}, 12 pairs, differences squared and added:</p><p class="calc">${d.map((x) => `${hPar(x)}²`).join(' + ')} = ${S}</p>`)}
      ${card(3, 'c4', 'Half the average', `<p class="calc">${S} ÷ (2 × 12) = ${paint('c4', f2(v))}</p><p>The same 10 miles ${s.q === 'a' ? 'across' : 'along'} the wind gives ${f2(oth)}.</p>`)}
      ${card(4, 'c3', 'Direction matters', `<p>Along the wind, smoke stays alike over long distances; across it, alike only over short ones. One way to handle this is to stretch the map across the wind until both directions behave the same, then use ordinary methods.</p>`)}
      ${card(5, '', 'Where it shows up', `<p>Rivers, coastlines, valleys, and layers of rock all make data alike farther in one direction. Compute variograms in several directions before assuming direction does not matter.</p>`)}`;
  },
};

/* Kriging: weights for two gauges that add to 1, from how alike places are at each distance. */
V.krige.how = {
  title: (s) => `How kriging guesses the rain ${s.x} miles along`,
  start: () => ({ x: 10 }),
  render(s) {
    const x = s.x, c = 0.223, C1 = r3(Math.exp(-x / 20)), C2 = r3(Math.exp(-Math.abs(30 - x) / 20)), l1 = r3(0.5 + (C1 - C2) / (2 * (1 - c))), l2 = r3(1 - l1), w1u = 0.5 + (Math.exp(-x / 20) - Math.exp(-Math.abs(30 - x) / 20)) / (2 * (1 - Math.exp(-1.5))), pr = r1(w1u * 40 + (1 - w1u) * 20);
    const at = (t) => { const a = Math.exp(-t / 20), b = Math.exp(-Math.abs(30 - t) / 20), cc = Math.exp(-1.5), w1 = 0.5 + (a - b) / (2 * (1 - cc)), w2 = 1 - w1, mu = a - w1 - cc * w2, v = Math.max(0, 1 - w1 * a - w2 * b - mu); return [w1 * 40 + w2 * 20, Math.sqrt(v) * 4 * 1.96]; };
    const X = (t) => 25 + t * 5.8, Y = (r) => 150 - r * 3, P = arr(51, (t) => [t, ...at(t)]), sure = at(x)[1];
    return `<p>Two rain gauges stand 30 miles apart: 40 mm fell at the first and 20 mm at the second. Places close together get similar rain; the link fades with distance. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('guess =', ['c1', f3(l1), 'first gauge’s weight', 3], '× 40 +', ['c2', f3(l2), 'second gauge’s weight', 3], '× 20')}<p class="res">At ${x} miles: <b>${f1(pr)} mm</b>, give or take ${f1(sure)}</p>
      ${hTry(s, 'x', [10, 15, 40], (v) => `${v} miles`, 'Change where to guess.')}
      ${card(1, 'c1', 'How alike places are', `<p>Here the link between two places is e (a fixed number, about 2.72) to the minus (distance ÷ 20). The gauges are 30 miles apart, linked by ${c}. The spot is ${x} miles from the first gauge, linked by ${C1}, and ${Math.abs(30 - x)} from the second, linked by ${C2}. (The map on the page uses a smoother fading rule, the Matérn; this one is easier to work by hand, and the steps are the same.)</p><p class="calc">1 − ${c} = ${f3(1 - c)}</p>`)}
      ${card(2, 'c4', 'The weights', `<p>The best weights make the smallest typical error and add up to 1. With two gauges they come out as:</p><p class="calc">0.5 + (${C1} − ${C2}) ÷ (2 × (1 − ${c})) = ${paint('c1', f3(l1))}<br>1 − ${f3(l1)} = ${paint('c2', f3(l2))}</p>`)}
      ${card(3, 'c3', 'The guess', `<p class="calc">${f3(l1)} × 40 + ${f3(l2)} × 20 = ${paint('c3', f1(pr))}</p><p>${x === 15 ? 'Halfway, each gauge counts equally.' : x === 40 ? 'Beyond the second gauge, both weights are still positive and add to 1, so the guess stays between the two readings.' : 'Closer to the first gauge, its reading counts more.'}</p>`)}
      ${card(4, 'c2', 'How sure', `${svg(165, `<path d="M${P.map(([t, m, r]) => `${X(t).toFixed(1)} ${Y(m + r).toFixed(1)}`).join('L')}L${[...P].reverse().map(([t, m, r]) => `${X(t).toFixed(1)} ${Y(m - r).toFixed(1)}`).join('L')}Z" fill="${HUE.c4}" opacity="0.28"/>${hPath(P.map(([t, m]) => [X(t), Y(m)]), '#fff', 2)}${hDot(X(0), Y(40), HUE.c1, 6)}${hDot(X(30), Y(20), HUE.c1, 6)}${hDot(X(x), Y(pr), HUE.c3, 5)}${hText(X(0), 162, '0')}${hText(X(30), 162, '30')}${hText(X(50), 162, '50 miles')}`)}<p>The white line is the guess everywhere; the band shows how sure. The band pinches to nothing at each gauge and widens away from them.</p>`)}
      ${card(5, '', 'The same idea elsewhere', `<p>Mining engineers named kriging after Danie Krige, who estimated gold in South Africa. Machine learning uses the same method, with a known mean, under the name Gaussian process regression.</p>`)}`;
  },
};

/* Effective sample size: linked readings repeat each other, so 100 thermometers can count as far fewer. */
V.ess.how = {
  title: (s) => (s.r ? `How 100 linked thermometers shrink to fewer` : 'How 100 separate thermometers count in full'),
  start: () => ({ r: 0.05 }),
  render(s) {
    const r = s.r, t = r2(100 * 99 * r), S = r2(100 + t), ne = r2(10000 / S), w = r2(Math.sqrt(100 / ne)), n3 = r2(9 / r2(3 + 6 * r)); const fT = (v) => many(+v.toFixed(2));
    return `<p>100 thermometers measure a county’s average temperature. Thermometers close together read almost the same. Suppose every pair is linked by ${r}. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('worth =', ['c1', '100 × 100', 'readings squared', 3], '÷', ['c4', fT(S), 'every link added', 3])}<p class="res">Worth <b>${f2(ne)}</b> separate thermometers</p>
      ${hTry(s, 'r', [0, 0.05, 0.3], (v) => (v ? `Linked by ${v}` : 'Not linked'), 'Change how linked the readings are.')}
      ${card(1, 'c1', 'Three thermometers first', `<p>Write each thermometer’s link to each thermometer in a table: 1 with itself, ${r} with each of the 2 others. Add the whole table, 3 ones and 6 links, and divide 3 × 3 by it:</p><p class="calc">3 + 6 × ${r} = ${fT(3 + 6 * r)}<br>3 × 3 ÷ ${fT(3 + 6 * r)} = ${f2(n3)}</p>`)}
      ${card(2, 'c2', 'All 100', `<p>The table has 100 ones and 100 × 99 links:</p><p class="calc">100 × 99 × ${r} = ${fT(t)}<br>100 + ${fT(t)} = ${fT(S)}</p>`)}
      ${card(3, 'c4', 'The effective size', `<p class="calc">100 × 100 ÷ ${fT(S)} = ${paint('c4', f2(ne))}</p><div class="pair">${hGrid(100, () => HUE.c1, 20, 9)}${hGrid(Math.max(1, Math.round(ne)), () => HUE.c4, 20, 9)}</div><p>The top block is the 100 thermometers; below, the number of far-apart thermometers that would tell you as much.</p>`)}
      ${card(4, 'c3', 'Honest ranges', `<p>A range for the average is wider by the square root of how much the count shrank:</p><p class="calc">√(100 ÷ ${f2(ne)}) = ${paint('c3', f2(w))}</p><p>${r ? `Treat the 100 readings as separate, and the range comes out ${f2(w)} times too narrow.` : 'With no links, nothing shrinks.'}</p>`)}
      ${card(5, '', 'Beyond averages', `<p>Real links fade with distance, so the table is filled from a curve instead of one number. The same idea appears in time series and in Markov chain samplers, and the effective size can differ for a slope and for an average.</p>`)}`;
  },
};

/* Ripley's K: neighbors within r per tree, divided by trees per square foot, compared with π r². */
let hRipCache = null;
V.ripley.how = {
  title: (s) => `How Ripley’s K counts neighbors within ${s.r} feet`,
  start: () => ({ r: 50 }),
  render(s) {
    if (!hRipCache) { const rr = hRand(61), g = hGz(rr), P = []; for (let k = 0; k < 35; k++) { const cx = 90 + (k % 6) * 165 + (rr() - 0.5) * 80, cy = 90 + Math.floor(k / 6) * 165 + (rr() - 0.5) * 80; for (let i = 0; i < 10; i++) P.push([clamp(cx + g() * 30, 0, 1000), clamp(cy + g() * 30, 0, 1000)]); } hRipCache = P; }
    const P = hRipCache, r = s.r, inner = P.filter(([x, y]) => x >= r && y >= r && x <= 1000 - r && y <= 1000 - r), m = inner.length, tot = hSum(inner.map(([x, y]) => P.filter(([a, b]) => (a !== x || b !== y) && Math.hypot(a - x, b - y) <= r).length));
    const avg = r2(tot / m), K = Math.round(avg / 0.00035), ex = Math.round(3.1416 * r * r), L = r1(Math.sqrt(K / 3.1416) - r), [eLo, eHi] = { 50: [-2.8, 2.6], 100: [-4.4, 3.6], 200: [-10.9, 9.6] }[r], pick = [12, 57, 103, 160, 201, 255, 300, 333];
    return `<p>350 trees stand on land 1,000 feet wide. Up close they grow in clumps; are they clumped at ${r} feet? Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('K =', ['c2', f2(avg), 'neighbors per tree', 2], '÷', ['c4', '0.00035', 'trees per square foot', 3])}<p class="res">K = <b>${many(K)}</b> against ${many(ex)} for random trees</p>
      ${hTry(s, 'r', [50, 100, 200], (v) => `${v} feet`, 'Change the circle size.')}
      ${card(1, 'c1', 'Circles', `${svg(262, `<rect x="45" y="5" width="250" height="250" fill="none" stroke="#85748f"/>${P.map(([x, y]) => hDot(45 + x * 0.25, 5 + y * 0.25, '#ece0f0', 1.6)).join('')}${pick.map((i) => `<circle cx="${(45 + P[i][0] * 0.25).toFixed(1)}" cy="${(5 + P[i][1] * 0.25).toFixed(1)}" r="${r * 0.25}" fill="${HUE.c3}" fill-opacity="0.15" stroke="${HUE.c3}"/>`).join('')}`)}<p>A circle of ${r} feet around a few trees. Every tree at least ${r} feet from the edge gets one, so no circle spills off the map: ${m} trees.</p>`)}
      ${card(2, 'c2', 'Neighbors per tree', `<p>Count the other trees inside each circle, add, and divide by the number of circles:</p><p class="calc">${tot} ÷ ${m} = ${paint('c2', f2(avg))}</p>`)}
      ${card(3, 'c4', 'Divide by how crowded the land is', `<p class="calc">350 ÷ (1,000 × 1,000) = 0.00035<br>${f2(avg)} ÷ 0.00035 = ${paint('c4', many(K))}</p><p>For random trees, K is simply the circle’s area:</p><p class="calc">3.1416 × ${r}² = ${many(ex)}</p>`)}
      ${card(4, 'c3', 'Compare', `<p>Turn K back into a distance and subtract the circle’s size. Random trees give 0:</p><p class="calc">√(${many(K)} ÷ 3.1416) − ${r} = ${paint('c3', minus(f1(L)))}</p><p>In 199 random patterns of 350 trees, this number ran from ${minus(f1(eLo))} to ${f1(eHi)} at ${r} feet.</p><p>${L > eHi ? 'Above that range: the trees are clumped at this distance.' : L < eLo ? 'Below that range: the trees are evenly spread at this distance.' : 'Inside that range: at this distance, luck alone could explain it.'}</p>`)}
      ${card(5, '', 'Every distance at once', `<p>Plot this for every circle size and one chart shows the scale of clumping. The range from random patterns, drawn for every size, shows where luck ends.</p>`)}`;
  },
};

/* Spatial regression: misses from a size-only line clump by neighborhood; the model removes the part the neighbors share. */
V.spreg.how = {
  title: (s) => `How house ${s.i + 1}’s miss is split into neighborhood and its own`,
  start: () => ({ i: 1 }),
  render(s) {
    const x = [12, 15, 18, 20, 14, 16, 22, 19], ar = [25, 30, 20, 28, -22, -30, -25, -26], sm = [2, -1, 0, 1, -2, 1, 0, -1], y = x.map((v, i) => 100 + 10 * v + ar[i] + sm[i]), [b0, a0] = hFit(x, y), b = r1(b0), a = Math.round(a0), e = y.map((v, i) => r1(v - (a + b * x[i])));
    const i = s.i, nb = [i - 1, i + 1].filter((j) => j >= 0 && j < 8), mn = r2(hSum(nb.map((j) => e[j])) / nb.length), own = r2(e[i] - 0.8 * mn);
    return `<p>Eight houses stand along one street: four in a sought-after neighborhood, then four in a cheaper one. Prices are in thousands of dollars; sizes in hundreds of square feet. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('its own miss =', ['c3', f1(e[i]), 'miss from the line', 2], '− 0.8 ×', ['c4', minus(f2(mn)), 'neighbors’ misses', 3])}<p class="res">House ${i + 1}: <b>${minus(f2(own))}</b> left after the neighborhood</p>
      ${hTry(s, 'i', [1, 4, 6], (v) => `House ${v + 1}`, 'Pick a house.')}
      ${card(1, 'c1', 'A line from size alone', `<p>The best line through all eight houses is price = ${a} + ${b} × size. For house ${i + 1}, ${x[i]} hundred square feet, sold for ${y[i]}:</p><p class="calc">${y[i]} − (${a} + ${b} × ${x[i]}) = ${paint('c3', minus(f1(e[i])))}</p>`)}
      ${card(2, 'c3', 'The misses on the street', `${hCells([e], (v) => (v > 0 ? HUE.c3 : HUE.c1), (v) => minus(Math.round(v)), 38)}<p>Pink houses sold for more than the line predicts, teal for less. The misses clump: the first four all above, the last four all below. Size cannot explain location.</p>`)}
      ${card(3, 'c4', 'The neighbors’ misses', `<p class="calc">${nb.length > 1 ? `(${nb.map((j) => hPar(e[j])).join(' + ')}) ÷ 2` : `${hPar(e[nb[0]])} ÷ 1`} = ${paint('c4', minus(f2(mn)))}</p>`)}
      ${card(4, 'c2', 'Take out the shared part', `<p>The model estimates how much of a miss is shared with the neighbors, here 0.8, and removes it:</p><p class="calc">${f1(e[i])} − 0.8 × ${hPar(mn)} = ${paint('c2', minus(f2(own)))}</p><p>${i === 4 ? 'House 5 sits at the border, so its neighbors disagree and little is removed.' : 'The neighbors miss the same way, so most of the miss is the neighborhood’s.'}</p>`)}
      ${card(5, '', 'Why bother', `<p>Treat clumped misses as independent, and every house looks like new evidence, so ranges come out far too narrow. Spatial regression gives honest ranges, and a fair estimate of what size alone is worth.</p>`)}`;
  },
};

/* Geographically weighted regression: a separate slope from the houses near each spot. */
V.gwr.how = {
  title: (s) => `How much a square foot adds ${({ 2: 'downtown', 10: 'in the middle ring', 18: 'at the edge' })[s.at]}`,
  start: () => ({ at: 2 }),
  render(s) {
    const D = { 2: [500, 30, 'downtown'], 10: [350, 20, 'the middle ring'], 18: [250, 10, 'the edge'] }, [base, k, nm] = D[s.at], x = [10, 12, 14, 16], dv = [-3, -1, 1, 3], ee = [2, -2, -2, 2], y = dv.map((d, i) => base + k * d + ee[i]), my = hSum(y) / 4, pr = dv.map((d, i) => d * (y[i] - my)), sp = hSum(pr), sl = sp / 20;
    const all = Object.values(D).flatMap(([b2, k2]) => dv.map((d, i) => [10 + 2 * i, b2 + k2 * d + ee[i]])), [B] = hFit(all.map((q) => q[0]), all.map((q) => q[1]));
    return `<p>House sales across a city, by distance from downtown. Sizes are in hundreds of square feet; prices in thousands of dollars. For each spot, use only the four sales within 3 miles. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('slope =', ['c2', `${sp}`, 'size and price moving together', 3], '÷', ['c4', '20', 'size spread', 3])}<p class="res">Near ${nm}: <b>$${sl * 10} a square foot</b></p>
      ${hTry(s, 'at', [2, 10, 18], (v) => `${v} miles out`, 'Change the spot.')}
      ${card(1, 'c1', 'The sales nearby', `<p>Sizes ${x.join(', ')}; prices ${y.join(', ')}. Their averages:</p><p class="calc">(${x.join(' + ')}) ÷ 4 = 13<br>(${y.join(' + ')}) ÷ 4 = ${my}</p>`)}
      ${card(2, 'c2', 'Moving together', `<p>Each size’s distance from 13 times its price’s distance from ${my}:</p><p class="calc">${dv.map((d, i) => `${hPar(d)} × ${hPar(y[i] - my)} = ${minus(pr[i])}`).join('<br>')}<br>${pr.map(hPar).join(' + ')} = ${sp}</p>`)}
      ${card(3, 'c4', 'The local slope', `<p>The size distances squared add to 9 + 1 + 1 + 9 = 20:</p><p class="calc">${sp} ÷ 20 = ${paint('c2', sl)}<br>${sl} × 1,000 ÷ 100 = ${paint('c4', sl * 10)}</p><p>${sl} thousand dollars per hundred square feet, or $${sl * 10} a square foot.</p>`)}
      ${card(4, 'c3', 'One line hides it', `${hBars([300, 200, 100], { col: (j) => ([2, 10, 18][j] === s.at ? HUE.c3 : HUE.c2), lab: [[0, 'downtown'], [1, 'middle'], [2, 'edge']] })}<p>One line through all twelve sales gives about $${Math.round(B * 10)} a square foot everywhere: too little downtown and too much at the edge. Local slopes, drawn as a map, show the rule changing across the city.</p>`)}
      ${card(5, '', 'Use with care', `<p>Real versions let weights fade smoothly with distance and choose how far to look by testing predictions. Neighboring slopes share sales, so maps of them look smoother and more patterned than the truth. Treat them as a way to explore.</p>`)}`;
  },
};

/* Log-Gaussian Cox process: hidden wetness sets each plot's rate, then flowers fall at random. */
V.cox.how = {
  title: (s) => (s.g ? 'How hidden wet soil makes flower counts swing' : 'How flower counts vary when the soil is even'),
  start: () => ({ g: 0.6 }),
  render(s) {
    const rz = hGz(hRand(71)), ru = hRand(72), Z = arr(16, () => rz()), U = arr(16, () => ru()), q = (l, u) => { let k = 0, p = Math.exp(-l), c = p; while (c < u && k < 200) { k++; p *= l / k; c += p; } return k; };
    const g = s.g, G = Z.map((z) => g * z), cnt = G.map((v, i) => q(5 * Math.exp(v), U[i])), m = r2(hSum(cnt) / 16), S = r1(hSum(cnt.map((c) => (c - m) ** 2))), v = r2(S / 15), ra = r2(v / m);
    return `<p>A field is split into 16 plots. Wildflowers fall at random, but more grow where the soil is wet, and you cannot see the water. e below is a fixed number, about 2.72. Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('flowers expected =', ['c4', '5', 'on average soil', 1], '× e to the', ['c1', 'wetness', 'hidden', 1])}<p class="res">Spread ÷ average: <b>${f2(ra)}</b>${g ? '' : ', close to 1'}</p>
      ${hTry(s, 'g', [0, 0.6, 1], (o) => (o ? `Wetness varies ${o}` : 'Even soil'), 'Change how much the hidden wetness varies.')}
      ${card(1, 'c1', 'The hidden layer', `<p>Each plot has a hidden wetness; average soil gets 5 flowers. A plot one step wetter or drier:</p><p class="calc">5 × 2.718 = 13.59<br>5 ÷ 2.718 = 1.84</p><p>The e keeps the expected count above zero, however dry the plot.</p>`)}
      ${card(2, 'c2', 'Then flowers fall at random', `${hCells([0, 1, 2, 3].map((r) => cnt.slice(r * 4, r * 4 + 4)), (c, i, j) => `hsl(185 ${Math.round(30 + clamp(G[i * 4 + j] + 1.5, 0, 3) * 18)}% ${Math.round(16 + clamp(G[i * 4 + j] + 1.5, 0, 3) * 14)}%)`, (c) => c, 50, () => '#fff')}<p>Brighter plots are wetter; the number is the flowers that grew.</p>`)}
      ${card(3, 'c4', 'Average and spread', `<p class="calc">(${cnt.join(' + ')}) ÷ 16 = ${f2(m)}</p><p>Squared differences from the average add to ${f1(S)}:</p><p class="calc">${f1(S)} ÷ 15 = ${f2(v)}</p>`)}
      ${card(4, 'c3', 'More swing than luck', `<p class="calc">${f2(v)} ÷ ${f2(m)} = ${paint('c3', f2(ra))}</p><p>Pure random falling gives a spread close to the average, a ratio near 1. ${g ? 'The hidden wetness adds its own swing, so the ratio climbs well above 1.' : 'With even soil, only luck is left.'}</p>`)}
      ${card(5, '', 'Working backward', `<p>With enough flowers, the hidden wetness map can be estimated from where they grew. But from one map alone, clumps from a hidden layer can look just like flowers that attract each other.</p>`)}`;
  },
};

/* Space-time: pairs close in both place and week, against what place and time alone predict (the Knox test). */
V.st.how = {
  title: (s) => (s.q === 'a' ? 'How pairs of cases show a moving outbreak' : 'How pairs of cases look when place and time are unrelated'),
  start: () => ({ q: 'a' }),
  render(s) {
    const x = [0.2, 0.6, 1.1, 1.5, 2.2, 2.6, 3.1, 3.6, 4.2, 4.5, 5.1, 5.6], w = s.q === 'a' ? [1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 6, 7] : [4, 6, 1, 7, 2, 5, 3, 6, 1, 4, 2, 3], pr = [];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) pr.push([i, j, Math.abs(x[i] - x[j]) < 1, Math.abs(w[i] - w[j]) <= 1]);
    const P = pr.filter((q) => q[2]).length, T = pr.filter((q) => q[3]).length, B = pr.filter((q) => q[2] && q[3]).length, ex = r2((P * T) / 66), ra = r2(B / ex), rq = hRand(81), K = (() => { let k = 0; for (let r = 0; r < 999; r++) { const v = [...w]; for (let i = 11; i > 0; i--) { const j = Math.floor(rq() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } let b = 0; for (const [i, j, near] of pr) if (near && Math.abs(v[i] - v[j]) <= 1) b++; if (b >= B) k++; } return k; })(), pv = r3((1 + K) / 1000), X = (v) => 30 + v * 50, Y = (v) => 150 - v * 18, hue = (k) => `hsl(${170 + (k - 1) * 25} 70% 65%)`;
    return `<p>Twelve flu cases, each with a place (miles across the city) and a week. Do cases close in place also come close in time? Each color is one step. Tap a number to jump to its step.</p>
      ${hEq('ratio =', ['c3', `${B}`, 'pairs close in both', 3], '÷', ['c4', f2(ex), 'expected from place and time alone', 3])}<p class="res">Ratio <b>${f2(ra)}</b>: ${pv < 0.05 ? 'cases close in place are also close in time' : 'no link between place and time'}</p>
      ${hTry(s, 'q', ['a', 'b'], (o) => (o === 'a' ? 'Moving outbreak' : 'Weeks shuffled'), 'Change the weeks.')}
      ${card(1, 'c1', 'The cases', `${svg(165, `<path d="M30 150H320M30 10V150" stroke="#85748f"/>${pr.filter((q) => q[2] && q[3]).map(([i, j]) => `<path d="M${X(x[i])} ${Y(w[i])}L${X(x[j])} ${Y(w[j])}" stroke="#fff" stroke-width="1.4"/>`).join('')}${x.map((v, i) => hDot(X(v), Y(w[i]), hue(w[i]), 6)).join('')}${hText(320, 163, 'place, miles', '#bdafbd', 'end')}${hText(34, 12, 'week', '#bdafbd', 'start')}`)}<p>Each dot is one case; lines join pairs less than a mile apart and at most a week apart.</p>`)}
      ${card(2, 'c2', 'Count the pairs', `<p class="calc">12 × 11 ÷ 2 = 66</p><p>Of the 66 pairs, ${P} are close in place, ${T} are close in time, and ${B} are close in both.</p>`)}
      ${card(3, 'c4', 'What place and time alone predict', `<p>If the weeks had nothing to do with the places, the share close in time would be the same among the pairs close in place:</p><p class="calc">${P} × ${T} ÷ 66 = ${paint('c4', f2(ex))}</p>`)}
      ${card(4, 'c3', 'Compare', `<p class="calc">${B} ÷ ${f2(ex)} = ${paint('c3', f2(ra))}</p><p>Shuffle the weeks among the cases 999 times. ${K} shuffle${K === 1 ? '' : 's'} gave at least ${B} pairs close in both:</p><p class="calc">(1 + ${K}) ÷ (1 + 999) = ${f3(pv)}</p><p>${pv < 0.05 ? 'Cases close in place are also close in time, far more than chance gives. The count alone can’t say why: separate local flare-ups would do the same. The picture adds the rest: each week’s cases sit farther along, so this outbreak travels.' : 'About as many as chance gives: the same places and weeks, with no link.'} A map of all cases, or a weekly count, would look the same either way.</p>`)}
      ${card(5, '', 'Place and time together', `<p>Statisticians call this count the Knox test; shuffling the weeks many times gives its p-value. Models where space and time are separate rule out moving patterns, so outbreaks need models where they combine. The space-time scan searches cylinders: a circle on the map, stretched over a span of weeks.</p>`)}`;
  },
};

$('how').hidden = !cur?.how;
