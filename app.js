// The map, the search and moving between concepts.
// Six questions, shallow to deep. Every id is a page in V.
const MAP = [
  ['What could happen?', 'Probability and distributions', ['distribution', 'datatypes', 'center', 'sd', 'pct', 'ev', 'lln', 'clt', 'cond', 'odds', 'binom', 'poisson', 'heavy', 'evt', 'copula', 'ld']],
  ['How sure can I be?', 'Estimation and testing', ['sample', 'missing', 'se', 'interval', 'compare', 'rank', 'pvalue', 'effect', 'power', 'boot', 'chisq', 'anova', 'multi', 'peek', 'meta', 'mle', 'shrink', 'fdr', 'empirical']],
  ['What goes together?', 'Regression and many variables', ['correlation', 'linreg', 'resid', 'simpson', 'multireg', 'interact', 'rtm', 'measure', 'experiment', 'did', 'risk', 'dag', 'collider', 'logit', 'poisreg', 'overfit', 'cv', 'lasso', 'spline', 'pca', 'cluster', 'rmt']],
  ['What should I believe?', 'Bayesian statistics', ['bayesthm', 'sens', 'bayes', 'conj', 'hier', 'mcmc', 'hmc', 'vi', 'gp', 'dp']],
  ['What happens next?', 'Time and random processes', ['walk', 'markov', 'survival', 'acf', 'season', 'forecast', 'change', 'ou', 'hmm', 'kalman', 'mart', 'sde']],
  ['Where does it happen?', 'Spatial statistics', ['points', 'density', 'classes', 'moran', 'neigh', 'local', 'maup', 'ecol', 'small', 'dmap', 'scan', 'vario', 'aniso', 'krige', 'ess', 'ripley', 'spreg', 'gwr', 'cox', 'st']],
];
// Extra words people might type.
const WORDS = {
  cluster: 'clustering cluster analysis k means kmeans segmentation groups types elbow silhouette unsupervised machine learning', rank: 'rank based nonparametric non parametric wilcoxon mann whitney u test rank sum signed rank spearman kruskal wallis outlier robust median', did: 'difference in differences diff in diff did natural experiment parallel trends policy evaluation before and after comparison group quasi experiment', poisreg: 'poisson regression count data counts rate ratio log link glm generalized linear model negative binomial overdispersion offset', lasso: 'ridge lasso regularization regularisation penalty shrinkage l1 l2 elastic net variable selection feature selection sparse',
  datatypes: 'kinds of data categorical nominal ordinal interval ratio numeric chart choose graph bar chart pie chart line chart dot plot level of measurement', peek: 'p hacking p-hacking optional stopping peeking data dredging garden of forking paths sequential testing early stopping researcher degrees of freedom', effect: 'effect size cohen d practical significance clinical significance meaningful difference statistical significance magnitude', collider: 'collider bias selection bias berkson survivorship conditioning on a collider endogenous selection', sens: 'sensitivity specificity roc curve auc false positive false negative true positive cutoff threshold diagnostic test screening', cv: 'cross validation k fold train test split holdout validation set generalization model selection', meta: 'meta analysis publication bias file drawer funnel plot systematic review pooled estimate', measure: 'measurement error reliability attenuation regression dilution validity noisy measurement self report',
  distribution: 'normal gaussian bell curve histogram skew density bimodal shape student t mean spread', lln: 'lln average gambler fallacy converge long run', clt: 'clt averages sample mean sampling distribution bell curve', cond: 'given probability independent dependence', poisson: 'counts rate events arrivals waiting exponential', heavy: 'fat tail pareto power law black swan cauchy outliers', evt: 'evt gumbel frechet weibull gev maximum record flood 100 year return', copula: 'sklar dependence joint tail', ld: 'cramer chernoff rate function rare events',
  se: 'se standard deviation sample size precision', interval: 'margin of error ci coverage estimate polling', pvalue: 'p value significance significant hypothesis test testing null', power: 'sample size type ii error beta study', boot: 'resampling resample efron bootstrapping', multi: 'comparisons testing bonferroni p hacking forking family wise', shrink: 'james stein paradox ridge regularization estimator', fdr: 'fdr benjamini hochberg q value discoveries', empirical: 'ecdf cdf glivenko cantelli donsker kolmogorov smirnov dkw brownian bridge',
  correlation: 'pearson scatter relationship association covariance r old faithful geyser real data', linreg: 'least squares ols line of best fit slope regression trend old faithful geyser', simpson: 'simpsons confounding confounder lurking aggregation groups', rtm: 'galton regress luck', logit: 'logit classification binary odds sigmoid', pca: 'pca eigenvector dimension reduction variance factor', dag: 'causation causality cause dag confounder confounding pearl collider', spline: 'smoothing smooth bias variance overfitting loess', rmt: 'eigenvalues wigner semicircle marchenko pastur matrix',
  bayesthm: 'bayes rule base rate false positive medical test', bayes: 'prior posterior coin beta belief probability update', conj: 'prior beta binomial conjugacy pseudocount', hier: 'multilevel mixed random effects partial pooling', mcmc: 'mcmc metropolis hastings sampler gibbs', hmc: 'hmc nuts no u turn stan gradient sampler', vi: 'vi elbo kl divergence approximate mean field', gp: 'gp gaussian process kernel nonparametric curves', dp: 'dp chinese restaurant nonparametric clustering clusters mixture',
  walk: 'brownian motion diffusion wiener', markov: 'transition matrix stationary chain states', survival: 'kaplan meier hazard censoring lifetime cox time to event', acf: 'acf time series lag forecast arima ar', ou: 'ornstein uhlenbeck ar1 autoregressive stationary time series mean reversion', hmm: 'hmm viterbi baum welch forward backward', kalman: 'state space tracking gps filtering', mart: 'fair game betting gambling optional stopping doob', sde: 'ito brownian differential equation sde quadratic variation',
  points: 'spatial point pattern poisson csr nearest neighbor clark evans clustering trees', density: 'kde kernel density heat map heatmap bandwidth', moran: 'morans i spatial autocorrelation geary tobler neighbors', maup: 'maup gerrymandering districts zoning areal', vario: 'semivariogram geostatistics range sill nugget', krige: 'kriging geostatistics interpolation gaussian process prediction map', ripley: 'ripleys k l function clustering point pattern', spreg: 'sar car spatial lag error autoregressive', gwr: 'gwr local regression varying coefficients', cox: 'lgcp cox process intensity inhomogeneous point process',
  center: 'average mean median mode middle outlier typical center income', sd: 'standard deviation variance variability spread z score zscore range sigma 68 95 empirical rule chebyshev', ev: 'expectation expected value raffle lottery insurance average payoff', binom: 'bernoulli trials successes proportion free throws',
  sample: 'survey poll random sample selection bias representative population literary digest', missing: 'survivorship survivor bias imputation mcar mar mnar dropout nonresponse', compare: 't test ttest two sample difference means permutation test randomization cohen d effect size ab test a b test hypothesis', chisq: 'chi square chisquare chi squared goodness of fit contingency table independence categorical counts', anova: 'anova f test variance groups between within tukey', mle: 'mle likelihood estimate estimator parameter fit log likelihood fisher',
  experiment: 'rct randomized controlled trial treatment control group causal causation random assignment ab test placebo', multireg: 'multiple regression multivariable adjust control for covariates partial omitted variable', overfit: 'overfitting cross validation bias variance test set training machine learning model complexity',
  neigh: 'spatial weights matrix contiguity queen rook neighbors k nearest distance band adjacency', classes: 'choropleth thematic map quantile jenks natural breaks equal interval classification cartography colors', local: 'lisa local moran getis ord gi hot spot hotspot cold spot cluster map', ecol: 'ecological fallacy robinson aggregate individual inference atomistic areas', small: 'small numbers small area rates funnel plot kidney cancer population', dmap: 'car bym icar conditional autoregressive small area estimation smoothing epidemiology relative risk disease', scan: 'satscan kulldorff cluster detection outbreak circle', aniso: 'anisotropic isotropic direction directional variogram wind', ess: 'effective sample size autocorrelation independent pseudoreplication', pct: 'percentile percentiles quartile quartiles quantile box plot boxplot whisker whiskers interquartile range iqr growth chart rank five number summary', odds: 'odds chance probability betting even odds ratio against', risk: 'relative risk absolute risk reduction number needed to treat nnt headline drug pill risk ratio percentage points', resid: 'residual residuals residual plot diagnostics leftover misses fit nonlinear curved heteroscedasticity', interact: 'interaction interactions moderation moderator depends effect modification product term', season: 'seasonality seasonal seasonally adjusted adjustment decomposition stl x13 trend cycle yearly pattern', forecast: 'forecast forecasting prediction interval fan chart cone uncertainty future predict', change: 'changepoint change point cusum shift structural break detection quality control',
  st: 'spatiotemporal space time spacetime knox outbreak spread movement moving',
};

// Where a broad word should lead first.
const FIRST = { regression: 'linreg', bayesian: 'bayesthm', bayes: 'bayesthm', spatial: 'points', probability: 'distribution', average: 'center', median: 'center', mean: 'center', means: 'center', variance: 'sd', correlation: 'correlation', bias: 'sample', 't test': 'compare', 'hot spot': 'local', hotspot: 'local', causation: 'dag', neighbors: 'neigh', percentile: 'pct', odds: 'odds', risk: 'risk', forecast: 'forecast', residuals: 'resid', interaction: 'interact' };
const norm = (s) => s.toLowerCase().replace(/[’'‘]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const SKIP = new Set('a an the of is are what how do does i in to and for my why explain show me'.split(' '));
const LIST = MAP.flatMap(([q, , l]) => l.map((k) => { const name = V[k].name; return { id: k, name, q, full: norm(name), words: norm(`${name} ${WORDS[k] || ''}`).split(' ') }; }));
function find(s) {
  const n = norm(s), w = n.split(' ').filter((x) => x && !SKIP.has(x)); if (!w.length) return [];
  return LIST.map((e) => { let c = e.full === n ? 40 : e.full === w.join(' ') ? 30 : e.full.startsWith(n) ? 12 : 0; for (const x of w) c += e.words.includes(x) ? 3 : x.length > 2 && e.words.some((y) => y.startsWith(x)) ? 2 : 0; if (c && FIRST[w.join(' ')] === e.id) c += 9; return { e, c }; })
    .filter((o) => o.c >= 2).sort((a, b) => b.c - a.c).slice(0, 5).map((o) => o.e);
}

const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
const act = (a) => [a].flat().forEach((v) => { if (typeof v === 'number') { $('s').value = v; $('s').oninput(); } else [...$('ctl').querySelectorAll('button')].find((b) => b.textContent === v).click(); });
const done = new Set(); // concepts already discovered open fully the next time
// Guided walks through the steps; Reference opens every page finished, with the full text and the math showing.
let ref = false; try { ref = localStorage.getItem('mode') === 'reference'; } catch {}
function mode(r) {
  ref = r; try { localStorage.setItem('mode', r ? 'reference' : 'guided'); } catch {}
  document.body.classList.toggle('ref', r); $('guided').setAttribute('aria-pressed', !r); $('reference').setAttribute('aria-pressed', r); $('modeNote').textContent = r ? 'Every page opens with the full explanation and the math.' : 'Every page starts with a picture and a few short steps.';
  const d = [...$('rest').querySelectorAll(':scope > details')]; r ? $('rest').prepend(...d) : $('rest').append(...d); $('rest').append($('quiz'), $('turn')); $('turn').hidden = !r;
}
$('guided').onclick = () => { mode(false); if (cur) go(cur.id, false); }; $('reference').onclick = () => { mode(true); if (cur) go(cur.id, false); };
const ORDER = MAP.flatMap((c) => c[2]);
function go(id, push = true) {
  if (typeof howShut === 'function') howShut(); // a walkthrough never stays open over another page
  const v = V[id]; cur = null; live = null; over = () => {}; shown = N; blind = hold = false; own.fill(0); zoomT = null; mine = 0;
  cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; cv.style.touchAction = 'pan-y';
  $('ctl').replaceChildren(); say(''); $('worksT').textContent = WORKS[id] || ''; $('works').hidden = !WORKS[id]; $('meta').textContent = [`${LEVEL_NAME[levelOf(id)]} idea.`, dataNote(v.key)].filter(Boolean).join(' '); $('kernel').textContent = v.kernel; $('key').textContent = v.key; $('math').textContent = v.math; { const s = SOURCES[id] || []; $('src').hidden = !s.length; $('src').replaceChildren(); if (s.length) { const h = document.createElement('h3'), o = document.createElement('ol'); h.textContent = 'Sources'; for (const [t, u] of s) { const li = document.createElement('li'); li.append(t + ' '); if (u) { const a = document.createElement('a'); a.href = u; a.textContent = u.replace(/^https:\/\//, ''); a.target = '_blank'; a.rel = 'noopener'; li.append(a); } o.append(li); } $('src').append(h, o); } }
  { const q = QUIZ[id] || []; $('quiz').hidden = !q.length; $('qs').replaceChildren(...q.map(([a, b]) => { const d = document.createElement('details'), s = document.createElement('summary'), p = document.createElement('p'); d.className = 'qz'; s.textContent = a; p.textContent = b; d.append(s, p); return d; })); } $('how').hidden = !v.how; $('math').parentElement.before($('how')); delete cv.dataset.key; cv.setAttribute('aria-label', v.key);
  document.querySelectorAll('details:not(.qz)').forEach((d) => { d.open = ref; });
  $('beats').replaceChildren(...v.beats.map(([text, a]) => { const b = el('button', text); b.setAttribute('aria-pressed', false); b.onclick = () => { blind = hold = false; act(a); mark(b); toTop(); }; return b; }));
  $('doors').replaceChildren(...v.doors.map(([text, d]) => { const b = el('button'); b.append(el('span', text), el('b', V[d].name)); b.onclick = () => go(d); return b; }));
  v.id = id; v.draw = v.start(); cur = v; { const at = ORDER.indexOf(id); $('turn').replaceChildren(...[[at - 1, 'Previous'], [at + 1, 'Next']].filter(([k]) => ORDER[k]).map(([k, t]) => { const b = el('button'); b.append(el('span', t), el('b', V[ORDER[k]].name)); b.onclick = () => go(ORDER[k]); return b; })); }
  step(ref || done.has(id) ? STEPS[id].steps.length - 1 : 0);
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
  $('t').textContent = cur.name; $('t').className = last ? 'named' : 'quiet'; // the name is heard by screen readers, but seen only at the end
  $('say').textContent = tidy(s.say); $('ask').textContent = s.ask || ''; $('ask').hidden = !s.ask; $('hint').textContent = tidy(s.hint || ''); $('hint').hidden = !s.hint; $('hint').className = last && cur.id === 'distribution' ? 'two' : '';
  $('steps').replaceChildren(...(last ? [] : [s.next].map((text) => { const b = el('button', text); b.onclick = () => { step(n + 1, true); toTop(); }; return b; })));
  $('dots').replaceChildren(...all.map((_, i) => { const b = el('button'); b.setAttribute('aria-label', `Step ${i + 1} of ${all.length}`); if (i === n) b.setAttribute('aria-current', 'step'); b.onclick = () => step(i); return b; }));
  $('open').hidden = $('rest').hidden = !last; $('tell').textContent = last ? (ref ? 'Show me step by step' : 'Start over') : ref ? 'Skip the steps' : 'Just tell me'; $('dots').hidden = ref && last; $('tell').onclick = () => step(last ? 0 : all.length - 1);
  if (s.play) { $('dots').replaceChildren(); playMeasure(() => step(n + 1, true)); }
  if (focus) ($('steps').querySelector('button') || $('s') || $('tell')).focus({ preventScroll: true });
}
// The truth stays hidden only until someone changes a control.
$('open').addEventListener('pointerdown', () => { if (blind) { blind = false; cur.draw(); } });

$('cols').append(...MAP.map(([q, branch, l]) => { const s = el('section'), ul = el('ul'); for (const k of l) { const li = el('li'), b = el('button', V[k].name), lv = el('span'); lv.className = `lvl l${levelOf(k)}`; lv.title = LEVEL_NAME[levelOf(k)]; lv.setAttribute('role', 'img'); lv.setAttribute('aria-label', LEVEL_NAME[levelOf(k)]); b.onclick = () => { map(false); go(k); }; li.append(b, lv); ul.append(li); } s.append(el('h3', q), el('p', branch), ul); return s; }));
$('path').append(...START.filter((k) => V[k]).map((k) => { const li = el('li'), b = el('button', V[k].name); b.onclick = () => { map(false); go(k); }; li.append(b); return li; }));
{ const r = $('rings'), set = (on) => { hollow = on; r.setAttribute('aria-pressed', on); try { localStorage.setItem('rings', on ? '1' : '0'); } catch {} }; set(hollow); r.onclick = () => set(!hollow); r.title = 'Draws pink dots as hollow rings, so pink and teal differ in shape as well as color'; }
const map = (open) => { $('map').hidden = !open; document.body.style.overflow = open ? 'hidden' : ''; $(open ? 'closeMap' : 'openMap').focus(); };
$('openMap').onclick = () => map(true); $('closeMap').onclick = () => map(false);

const pick = (e) => { $('q').value = ''; $('hits').hidden = true; $('q').blur(); go(e.id); };
$('q').oninput = () => { const r = find($('q').value); $('hits').hidden = !norm($('q').value); $('hits').replaceChildren(...(r.length ? r.map((e) => { const b = el('button', e.name); b.append(el('small', e.q)); b.onclick = () => pick(e); return b; }) : [el('p', 'Nothing matches. Try another word, or open the map.')])); };
$('q').onkeydown = (e) => { if (e.key === 'Enter') { const r = find($('q').value); if (r[0]) pick(r[0]); } if (e.key === 'ArrowDown') { e.preventDefault(); $('hits').querySelector('button')?.focus(); } };
$('hits').onkeydown = (e) => { const a = document.activeElement, n = e.key === 'ArrowDown' ? a.nextElementSibling : e.key === 'ArrowUp' ? a.previousElementSibling || $('q') : null; if (n) { e.preventDefault(); n.focus(); } };
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('map').hidden) map(false); $('hits').hidden = true; } });
addEventListener('pointerdown', (e) => { if (!e.target.closest('.find')) $('hits').hidden = true; });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (V[h] && V[h] !== cur) go(h, false); });

size(); for (let i = 0; i < N; i++) { X[i] = U() * W; Y[i] = U() * H; C.set(CREAM, i * 3); }
mode(ref); go(V[location.hash.slice(1)] ? location.hash.slice(1) : 'distribution', false);
const watch = new ResizeObserver(size); watch.observe($('stage')); requestAnimationFrame(tick);
