// The opening of the first idea: the person makes the measurements.
// Five tries at three seconds, a guess at where the next would land, then many more fall and pile up. The curve comes last, traced over the pile.
// The many are simulated, and the screen says so: drawn around the person's own center, with a spread that blends theirs with what timing studies find
// (Wearden 1991: a coefficient of variation of 0.10 to 0.16, close to a normal curve).
let me = null; // { mean, sd, lo, hi, tries } in seconds, once someone has played
const GOAL = 3, TRIES = 5, GRAVITY = 2600;
const where = (t, r) => (t - r.lo) / (r.hi - r.lo);
const range = (ts) => { const half = Math.max(2, ...ts.map((t) => Math.abs(t - GOAL) * 1.25)); return { lo: Math.max(0, GOAL - half), hi: GOAL + half }; };
const secs = (t) => `${t.toFixed(1)} seconds`;

function playMeasure(finish) {
  const tries = [], tell = (t, ask = '', hint = '') => { for (const [k, v] of [['say', t], ['ask', ask], ['hint', hint || (tries.length < TRIES ? '\u00a0' : '')]]) { $(k).textContent = v; $(k).hidden = !v; } };
  let r = range([]), began = 0, state = 'ready', quiet = 0, guess = null, pile = null, trace = 0;
  shown = 0; zoomT = 2.6; own.fill(0); $('dot').textContent = 'One dot is one try';
  const goalLine = () => { const x = px(where(GOAL, r)); line([[px(0), H - 25], [px(1), H - 25]], '#f6eef3', 1, 0.35); if (!tries.length) return; g.setLineDash([3, 6]); line([[x, 34], [x, H - 25]], '#f6eef3', 1, 0.4); g.setLineDash([]); g.fillStyle = '#bdafbd'; g.font = '14px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('three seconds', x, 24); };
  // The guess is a try that hasn't happened yet: a hollow dot, the size of theirs, resting on the baseline or on top of a real dot. It has no height of its own to read.
  const guessMark = () => {
    if (guess == null) return; const q = dotSize() * Math.max(1.9, zoom), x = px(where(guess, r)); let y = H - 32;
    const hit = () => { for (let i = 0; i < TRIES; i++) if (Math.hypot(X[i] - x, Math.min(Y[i], H - 26 - q) - y) < q * 2.1) return true; return false; };
    for (let k = 0; k < 40 && hit(); k++) y -= q / 2;
    g.fillStyle = '#17101f'; g.beginPath(); g.arc(x, y, q * 1.45, 0, 6.3); g.fill(); g.strokeStyle = '#f8648f'; g.lineWidth = Math.max(1.5, q * 0.35); g.beginPath(); g.arc(x, y, q * 0.95, 0, 6.3); g.stroke();
  };
  const place = () => tries.forEach((t, i) => { // tries at nearly the same time rest on each other, so five always look like five
    const d = dotSize() * 2.6 * 2; TX[i] = px(where(t, r)); TY[i] = H - 32; TC.set(ROSE, i * 3);
    const hit = () => { for (let k = 0; k < i; k++) if (Math.hypot(TX[k] - TX[i], TY[k] - TY[i]) < d * 0.98) return true; return false; };
    while (hit()) TY[i] -= d / 8;
  });
  over = () => { goalLine(); guessMark(); if (trace && pile) { const n = Math.round(160 * trace); line(arr(n + 1, (i) => [px(i / 160), H - 26 - pile.h(bell(where(pile.mean, r), pile.sd / (r.hi - r.lo))(i / 160))]), '#f6eef3', 2, 0.95); } };
  cur.draw = () => { if (pile) pile.lay(); else place(); }; // called again when the window changes size
  tell('Tap Start. Three seconds later, tap Stop.', '', 'Five quick tries. Go by feel, not by a clock.'); count();

  const b = el('button', 'Start'); $('steps').replaceChildren(b);
  // While time runs, the next dot hangs still in the air: a sign that it has started, with no beat to count by.
  // Five circles that fill in, so it's clear from the start how much is being asked.
  function count() { const c = el('span'); c.className = 'tries'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${tries.length} of ${TRIES} tries done`); c.append(...arr(TRIES, (i) => { const e = el('i'); if (i < tries.length) e.className = 'full'; return e; })); $('dots').replaceChildren(c); }
  const hang = () => { const i = tries.length; X[i] = TX[i] = W / 2; Y[i] = TY[i] = H * 0.4; TC.set(ROSE, i * 3); C.set(ROSE, i * 3); A[i] = 0; shown = i + 1; };
  const press = () => {
    const now = performance.now(); if (now < quiet) return;
    if (state === 'ready') { state = 'counting'; began = now; b.textContent = 'Stop'; hang(); return tell('Tap Stop when you think three seconds have passed.'); }
    if (state !== 'counting') return;
    quiet = now + 400; const t = (now - began) / 1000; state = 'ready'; // the same tap must not also start the next try
    if (t < 0.4 || t > 12) { b.textContent = 'Start'; shown = tries.length; return tell(t < 0.4 ? 'That try was too short to count.' : 'That try was too long to count.', '', 'Tap Start to try again.'); }
    tries.push(t); r = range(tries); const i = tries.length - 1; A[i] = 1; shown = tries.length; place(); count();
    if (tries.length === TRIES) return ask();
    const off = t - GOAL; b.textContent = 'Start';
if (i === 0) tell(`${secs(t)}. ${Math.abs(off) < 0.05 ? 'Right on time.' : off < 0 ? 'You tapped early.' : 'You tapped late.'}`, '', 'The pink dot is your first measurement. You have four tries left.');
    else tell(i === 1 ? (t.toFixed(1) === tries[0].toFixed(1) ? `${secs(t)} again. Three tries left.` : `${secs(t)} this time. Same person, different answer.`) : i === 2 ? `${secs(t)}. Two tries left.` : `${secs(t)}. One try left.`);
  };
  b.onpointerdown = press; b.onclick = (e) => { if (e.detail === 0) press(); else if (state === 'ready') press(); };

  function ask() {
    state = 'guessing'; $('dots').replaceChildren(); tell('Where would your next try land?', '', 'Tap the picture to place your guess.');
    const s = document.createElement('input'); Object.assign(s, { type: 'range', min: r.lo, max: r.hi, step: 0.02, id: 'guess' }); s.value = GOAL; s.setAttribute('aria-label', 'Your guess, in seconds'); s.oninput = () => put(+s.value);
    const w = el('button', 'Watch'); w.style.visibility = 'hidden'; // nothing is marked, and nothing goes on, until the person has placed a guess
    const put = (t) => { if (guess == null) { w.style.visibility = ''; $('hint').textContent = 'Tap again to move your guess.'; $('dot').textContent = 'Hollow dot: your guess'; } guess = t; };
    const drag = (e) => { const x = clamp((e.clientX - cv.getBoundingClientRect().left - pad) / (W - 2 * pad)); put(r.lo + x * (r.hi - r.lo)); s.value = guess; };
    cv.style.touchAction = 'none'; cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); drag(e); cv.onpointermove = drag; }; cv.onpointerup = cv.onpointercancel = () => { cv.onpointermove = null; };
    quiet = performance.now() + 400; w.onclick = () => performance.now() > quiet && rain(); $('steps').replaceChildren(s, w);
  }

  function rain() {
    cv.onpointerdown = cv.onpointermove = cv.onpointerup = null; cv.style.touchAction = 'pan-y'; $('steps').replaceChildren(); $('dots').replaceChildren(); zoomT = 1;
    mine = TRIES; tell('Imagine you kept going.', '', 'The pink dots are yours. The rest are simulated and centered on your average.');
    const m = mean(tries), sd = Math.sqrt(tries.reduce((a, t) => a + (t - m) ** 2, 0) / (TRIES - 1)), s = clamp(Math.sqrt((sd * sd + (0.13 * m) ** 2) / 2), 0.15, (r.hi - r.lo) / 7);
    const v = arr(N, (i) => where(i < TRIES ? tries[i] : m + s * z[i], r)), vy = new Float32Array(N);
    pile = { mean: m, sd: s, lay() { this.h = stack(v, (i) => (i < TRIES ? ROSE : mix(CREAM, TEAL, Math.abs(v[i] - where(m, r)) * (r.hi - r.lo) / (2.5 * s)))); } }; pile.lay();
    let t = 0, last = performance.now(), n = TRIES;
    live = () => { // one at a time, then a downpour; each dot falls straight down and rests on whatever is already there
      const now = performance.now(), dt = Math.min(0.04, (now - last) / 1000); last = now; t += dt;
      const want = still ? N : Math.min(N, Math.floor(t < 3 ? TRIES + 2 * t : 11 * Math.exp((t - 3) * 0.95)));
      for (; n < want; n++) { own[n] = 1; X[n] = TX[n]; Y[n] = still ? TY[n] : -8; C.set(TC.subarray(n * 3, n * 3 + 3), n * 3); A[n] = 1; } shown = n;
      let moving = 0; for (let i = TRIES; i < n; i++) if (own[i]) { vy[i] += GRAVITY * dt; Y[i] += vy[i] * dt; if (Y[i] >= TY[i]) { Y[i] = TY[i]; own[i] = 0; } else moving++; }
      if (n === N && !moving) { live = null; settled(m, s); }
    };
  }

  function settled(m, s) {
    const d = Math.abs(guess - m) / s, near = Math.abs(m - GOAL) < 0.1;
    tell(near ? 'The center of your tries is close to three seconds.' : `The center of your tries is near ${m.toFixed(1)} seconds.`, '', `Your guess is ${d < 0.8 ? 'where most of the dots landed' : d < 2 ? 'where some of the dots landed' : 'where very few dots landed'}.`);
    const w = el('button', 'Trace the top'); $('steps').replaceChildren(w); w.focus({ preventScroll: true });
    w.onclick = () => { me = { mean: m, sd: s, lo: r.lo, hi: r.hi, tries }; $('steps').replaceChildren(); live = () => { trace = still ? 1 : Math.min(1, trace + 0.012); if (trace === 1) { live = null; finish(); } }; };
  }
}
