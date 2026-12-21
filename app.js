// The map, the search and moving between concepts.
// Five questions, shallow to deep. A key of V works now; any other name is planned.
const MAP = [
  ['What could happen?', 'Probability and distributions', ['distribution', 'Law of large numbers', 'clt', 'Conditional probability', 'Poisson process', 'Heavy tails', 'Extreme value theory', 'Copulas', 'Large deviations']],
  ['How sure can I be?', 'Estimation and testing', ['Standard error', 'interval', 'P-value', 'Statistical power', 'Bootstrap', 'Multiple comparisons', 'shrink', 'False discovery rate', 'Empirical processes']],
  ['What goes together?', 'Regression and many variables', ['correlation', 'Linear regression', 'simpson', 'Regression to the mean', 'Logistic regression', 'pca', 'Causal graphs', 'Splines and smoothing', 'Random matrices']],
  ['What should I believe?', 'Bayesian statistics', ['Bayes’ theorem', 'bayes', 'Conjugate priors', 'Hierarchical models', 'mcmc', 'Hamiltonian Monte Carlo', 'Variational inference', 'Gaussian processes', 'Dirichlet processes']],
  ['What happens next?', 'Time and random processes', ['walk', 'ou', 'Markov chains', 'Autocorrelation', 'Survival curves', 'Hidden Markov models', 'Kalman filter', 'Martingales', 'Stochastic calculus']],
];
// Extra words people might type.
const WORDS = { distribution: 'normal gaussian bell curve histogram skew density bimodal shape student t', clt: 'clt averages sample mean sampling distribution bell curve', interval: 'margin of error ci coverage estimate polling', shrink: 'james stein paradox ridge regularization estimator', correlation: 'pearson scatter relationship association covariance', simpson: 'simpsons confounding confounder lurking aggregation groups', pca: 'pca eigenvector dimension reduction variance factor', bayes: 'prior posterior coin beta belief probability update', mcmc: 'mcmc metropolis hastings sampler gibbs', walk: 'brownian motion diffusion wiener', ou: 'ornstein uhlenbeck ar1 autoregressive stationary time series',
  'P-value': 'p value significance hypothesis test null', 'Standard error': 'se', 'Linear regression': 'least squares ols line of best fit', 'Statistical power': 'sample size', Bootstrap: 'resampling', 'Regression to the mean': 'galton', 'Causal graphs': 'causation dag', 'Survival curves': 'kaplan meier hazard' };
// Where to send someone who asks for a concept that isn't drawn yet.
const NEAR = { 'Law of large numbers': 'clt', 'Conditional probability': 'bayes', 'Poisson process': 'distribution', 'Heavy tails': 'distribution', 'Extreme value theory': 'distribution', Copulas: 'correlation', 'Large deviations': 'clt', 'Standard error': 'clt', 'P-value': 'interval', 'Statistical power': 'interval', Bootstrap: 'interval', 'Multiple comparisons': 'interval', 'False discovery rate': 'interval', 'Empirical processes': 'clt', 'Linear regression': 'correlation', 'Regression to the mean': 'shrink', 'Logistic regression': 'correlation', 'Causal graphs': 'simpson', 'Splines and smoothing': 'correlation', 'Random matrices': 'pca', 'Bayes’ theorem': 'bayes', 'Conjugate priors': 'bayes', 'Hierarchical models': 'shrink', 'Hamiltonian Monte Carlo': 'mcmc', 'Variational inference': 'mcmc', 'Gaussian processes': 'bayes', 'Dirichlet processes': 'bayes', 'Markov chains': 'mcmc', Autocorrelation: 'ou', 'Survival curves': 'distribution', 'Hidden Markov models': 'mcmc', 'Kalman filter': 'bayes', Martingales: 'walk', 'Stochastic calculus': 'walk' };

const norm = (s) => s.toLowerCase().replace(/[’'‘]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const SKIP = new Set('a an the of is are what how do does i in to and for my why explain show me mean'.split(' '));
const LIST = MAP.flatMap(([q, , l]) => l.map((k) => { const name = V[k]?.name || k; return { id: V[k] ? k : null, name, near: NEAR[k], q, full: norm(name), words: norm(`${name} ${WORDS[k] || ''}`).split(' ') }; }));
function find(s) {
  const n = norm(s), w = n.split(' ').filter((x) => x && !SKIP.has(x)); if (!w.length) return [];
  return LIST.map((e) => { let c = e.full === w.join(' ') || e.full === n ? 9 : e.full.startsWith(n) ? 5 : 0; for (const x of w) c += e.words.includes(x) ? 3 : x.length > 2 && e.words.some((y) => y.startsWith(x)) ? 2 : 0; return { e, c: c && c + (e.id ? 0.5 : 0) }; })
    .filter((o) => o.c >= 2).sort((a, b) => b.c - a.c).slice(0, 5).map((o) => o.e);
}

const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
const act = (a) => [a].flat().forEach((v) => { if (typeof v === 'number') { $('s').value = v; $('s').oninput(); } else [...$('ctl').querySelectorAll('button')].find((b) => b.textContent === v).click(); });
const done = new Set(); // concepts already discovered open fully the next time
function go(id, push = true) {
  const v = V[id]; cur = null; live = null; over = () => {}; shown = N; blind = hold = false; own.fill(0); zoomT = null; mine = 0;
  cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; cv.style.touchAction = 'pan-y';
  $('ctl').replaceChildren(); say(''); $('kernel').textContent = v.kernel; $('key').textContent = v.key; $('math').textContent = v.math; cv.setAttribute('aria-label', v.key);
  document.querySelectorAll('details').forEach((d) => { d.open = false; });
  $('beats').replaceChildren(...v.beats.map(([text, a]) => { const b = el('button', text); b.setAttribute('aria-pressed', false); b.onclick = () => { blind = hold = false; act(a); mark(b); toTop(); }; return b; }));
  $('doors').replaceChildren(...v.doors.map(([text, d]) => { const b = el('button'); b.append(el('span', text), el('b', V[d].name)); b.onclick = () => go(d); return b; }));
  v.id = id; v.draw = v.start(); cur = v; step(done.has(id) ? STEPS[id].steps.length - 1 : 0);
  if (push) { if (location.hash !== `#${id}`) location.hash = id; toTop(); $('panel').scrollTop = 0; }
}
const toTop = () => { if (innerWidth < 900) scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); };
// Shows one step.
function step(n, focus) {
  if (STEPS[cur.id].steps[n].play || own.some(Boolean) || zoomT) { live = null; own.fill(0); zoomT = null; mine = 0; if (cur.id === 'distribution') { if (n === 0) me = null; $('ctl').replaceChildren(); cur.draw = cur.start(); } }
  const all = STEPS[cur.id].steps, s = all[n], last = n === all.length - 1; if (last) done.add(cur.id);
  $('panel').className = s.play ? 'play' : '';
  $('dot').textContent = s.dot || STEPS[cur.id].dot; // before drawing, because a picture may replace it
  guiding = !last; shown = s.show || N; blind = !!s.blind; hold = !!s.hold; cur.pair?.(s.pair || null); cur.view?.(s.view || null); if (s.do != null) act(s.do); cur.draw(); mark(null);
  if (last && cur.id === 'clt') cv.style.touchAction = 'none';
  $('t').textContent = cur.name; $('t').className = last ? 'named' : 'quiet'; // the name is heard by screen readers, but seen only at the end
  $('say').textContent = s.say; $('ask').textContent = s.ask || ''; $('ask').hidden = !s.ask; $('hint').textContent = s.hint || ''; $('hint').hidden = !s.hint; $('hint').className = last && cur.id === 'distribution' ? 'two' : '';
  $('steps').replaceChildren(...(last ? [] : [s.next].map((text) => { const b = el('button', text); b.onclick = () => { step(n + 1, true); toTop(); }; return b; })));
  $('dots').replaceChildren(...all.map((_, i) => { const b = el('button'); b.setAttribute('aria-label', `Step ${i + 1} of ${all.length}`); if (i === n) b.setAttribute('aria-current', 'step'); b.onclick = () => step(i); return b; }));
  $('open').hidden = $('rest').hidden = !last; $('tell').textContent = last ? 'Start over' : 'Just tell me'; $('tell').onclick = () => step(last ? 0 : all.length - 1);
  if (s.play) { $('dots').replaceChildren(); playMeasure(() => step(n + 1, true)); }
  if (focus) ($('steps').querySelector('button') || $('s') || $('tell')).focus({ preventScroll: true });
}
// The truth stays hidden only until someone changes a control.
$('open').addEventListener('pointerdown', () => { if (blind) { blind = false; cur.draw(); } });

$('cols').append(...MAP.map(([q, branch, l]) => { const s = el('section'), ul = el('ul'); for (const k of l) { const li = el('li', V[k] ? '' : k); if (V[k]) { li.className = 'on'; const b = el('button', V[k].name); b.onclick = () => { map(false); go(k); }; li.append(b); } ul.append(li); } s.append(el('h3', q), el('p', branch), ul); return s; }));
const map = (open) => { $('map').hidden = !open; document.body.style.overflow = open ? 'hidden' : ''; $(open ? 'closeMap' : 'openMap').focus(); };
$('openMap').onclick = () => map(true); $('closeMap').onclick = () => map(false);

const pick = (e) => { $('q').value = ''; $('hits').hidden = true; $('q').blur(); go(e.id || e.near); };
$('q').oninput = () => { const r = find($('q').value); $('hits').hidden = !norm($('q').value); $('hits').replaceChildren(...(r.length ? r.map((e) => { const b = el('button', e.name); b.append(el('small', e.id ? e.q : `Not ready yet. Opens the closest page: ${V[e.near].name}`)); b.onclick = () => pick(e); return b; }) : [el('p', 'Nothing matches yet. Try another word, or open the map.')])); };
$('q').onkeydown = (e) => { if (e.key === 'Enter') { const r = find($('q').value); if (r[0]) pick(r[0]); } if (e.key === 'ArrowDown') { e.preventDefault(); $('hits').querySelector('button')?.focus(); } };
$('hits').onkeydown = (e) => { const a = document.activeElement, n = e.key === 'ArrowDown' ? a.nextElementSibling : e.key === 'ArrowUp' ? a.previousElementSibling || $('q') : null; if (n) { e.preventDefault(); n.focus(); } };
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('map').hidden) map(false); $('hits').hidden = true; } });
addEventListener('pointerdown', (e) => { if (!e.target.closest('.find')) $('hits').hidden = true; });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (V[h] && V[h] !== cur) go(h, false); });

size(); for (let i = 0; i < N; i++) { X[i] = U() * W; Y[i] = U() * H; C.set(CREAM, i * 3); }
go(V[location.hash.slice(1)] ? location.hash.slice(1) : 'distribution', false);
const watch = new ResizeObserver(size); watch.observe($('stage')); requestAnimationFrame(tick);
