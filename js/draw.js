/* Draw controller: rounds, prize announcements, live winner choice, redraws, rehearsal,
   saved progress and results. Winners are chosen at the moment the host presses Space —
   never in advance. */
(function () {
  const $ = (id) => document.getElementById(id);
  const pad2 = (n) => String(n).padStart(2, '0');

  function ordinal(n) {
    const v = n % 100;
    const suf = v >= 11 && v <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
    return n + suf;
  }

  /* Ranked list (1st first) + show settings → prizes in draw order and the rounds to run. */
  function plan(ranked, show) {
    const N = ranked.length;
    const prizes = [];
    for (let r = N; r >= 1; r--) prizes.push({ rank: r, label: `${ordinal(r)} prize`, ...XMAS.prize.parse(ranked[r - 1]) });
    const full = Math.max(1, show.fullTop | 0);
    const k = show.rest === 'batch5' ? 5 : show.rest === 'batch3' ? 3 : 1;
    const rounds = [];
    let group = [];
    const flush = () => {
      while (group.length) {
        const chunk = group.splice(0, k);
        rounds.push({ start: chunk[0], count: chunk.length, show: chunk.length > 1 ? 'batch' : 'quick' });
      }
    };
    prizes.forEach((p, i) => {
      if (p.rank === 1) { flush(); rounds.push({ start: i, count: 1, show: 'grand' }); }
      else if (p.rank <= full) { flush(); rounds.push({ start: i, count: 1, show: 'full' }); }
      else group.push(i);
    });
    flush();
    return { prizes, rounds };
  }

  const SECONDS = { grand: 92, full: 64, quick: 38, batch: 52 };   // measured at x1, Space to winner
  function estimate(ranked, show, speed = 1) {
    if (!ranked.length) return { rounds: 0, minutes: 0 };
    const { rounds } = plan(ranked, show);
    const secs = rounds.reduce((a, r) => a + SECONDS[r.show] + (r.show === 'grand' ? 24 : r.show === 'quick' ? 16 : 19), 0) / speed + 15;
    return { rounds: rounds.length, minutes: Math.max(1, Math.round(secs / 60)) };
  }

  let state = null;   // see start()
  let busy = false;
  let mode = 'prize'; // or 'players'
  let lineup = false; // the opening line-up of every prize is on screen
  const players = { picked: [] };
  let holdUntil = 0;       // a double press just after a reveal is ignored
  const hold = () => { holdUntil = performance.now() + 1200; };

  const save = () => { if (state && !state.rehearsal) XMAS.store.setDraw(state); };
  const round = () => state.rounds[state.round];
  const isGrand = () => state && round().show === 'grand' && state.redrawIndex == null;
  const isLast = () => state.round === state.rounds.length - 1;
  const roundPrizes = (r = round()) => state.prizes.slice(r.start, r.start + r.count);
  const wonSet = () => new Set(state ? state.winners.filter(Boolean) : []);

  function announce(t) { $('announcer').textContent = t; }
  function setCue(html) { $('cue').innerHTML = html; }

  function renderRecent(items, head) {
    const ol = $('recent');
    ol.innerHTML = '';
    items.slice(-($('draw').classList.contains('players') ? 6 : 3)).reverse().forEach(([a, b]) => {
      const li = document.createElement('li');
      const s1 = document.createElement('span');
      s1.textContent = a;
      const s2 = document.createElement('b');
      s2.textContent = b;
      li.append(s1, s2);
      ol.append(li);
    });
    $('recent-head').textContent = head;
    $('recent-head').hidden = items.length === 0;
  }

  function pool() {
    const out = new Set(state.winners.filter(Boolean).concat(state.absent));
    return state.names.filter((n) => !out.has(n));
  }
  /* Names in the prize draw. The helper list is kept on this computer only. */
  function canWin(list) {
    const h = new Set(XMAS.store.getHelpers());
    return list.filter((n) => !h.has(n.toLowerCase()));
  }
  /* The Christmas a date belongs to: a belated party in January still counts for the year before. */
  /* Winners from the most recent earlier Christmas in the log. */
  function recentWinners() {
    const earlier = XMAS.store.getWinLog().filter((r) => r.year < XMAS.EVENT_YEAR);
    if (!earlier.length) return new Set();
    const last = Math.max(...earlier.map((r) => r.year));
    return new Set(earlier.filter((r) => r.year === last).flatMap((r) => r.winners.map((w) => String(w.who).toLowerCase())));
  }
  /* Random order of k names without repeats. Everyone holds 3 tickets; last year's winners hold 2 (33% less). */
  function drawNames(list, k) {
    const past = recentWinners();
    const left = list.slice();
    const out = [];
    while (out.length < k && left.length) {
      const tickets = left.map((n) => (past.has(n.toLowerCase()) ? 2 : 3));
      let r = XMAS.random.randomInt(tickets.reduce((a, t) => a + t, 0));
      let i = 0;
      while (r >= tickets[i]) r -= tickets[i++];
      out.push(...left.splice(i, 1));
    }
    return out;
  }
  /* A real draw is logged once every prize down to the 1st has a winner. Rehearsals never are. */
  function logRun() {
    if (!state || state.rehearsal) return;
    state.id = state.id || Date.now();
    const rest = XMAS.store.getWinLog().filter((r) => r.id !== state.id);
    if (state.winners.every(Boolean)) {
      rest.push({ id: state.id, year: XMAS.EVENT_YEAR, winners: state.prizes.map((p, i) => ({ who: state.winners[i], rank: p.rank, prize: p.name })).sort((a, b) => a.rank - b.rank) });
    }
    XMAS.store.setWinLog(rest);
    save();
  }
  /* Spectators: tell the phones about the round and the winners so far (never a winner before the reveal). */
  const SP = (t, d) => { try { if (XMAS.spectate) XMAS.spectate.emit(t, d); } catch (e) { /* never break the show */ } };
  const forPhones = (p) => ({ price: p.price || '', img: XMAS.prize.art(p.title || p.name) });
  function spectWinners() {
    const list = [];
    state.prizes.forEach((p, i) => { if (state.winners[i]) list.push({ rank: p.rank, label: p.label, prize: p.name, who: state.winners[i], ...forPhones(p) }); });
    list.sort((a, b) => a.rank - b.rank);
    SP('winners', { list });
  }
  /* "3 × Coffee card" rather than the same words three times. */
  function tally(ps) {
    const n = new Map();
    ps.forEach((p) => n.set(p.title || p.name, (n.get(p.title || p.name) || 0) + 1));
    return [...n].map(([name, c]) => (c > 1 ? `${c} × ${name}` : name)).join(' · ');
  }
  function spectRound() {
    if (state.redrawIndex != null) {
      const p = state.prizes[state.redrawIndex];
      SP('round', { rehearsal: !!state.rehearsal, prize: { label: `Redraw · ${p.label}`, name: p.title || p.name, ...forPhones(p) }, names: pool(), round: { i: state.round + 1, n: state.rounds.length } });
      return;
    }
    const r = round();
    const ps = roundPrizes(r);
    const multi = r.count > 1;
    SP('round', {
      rehearsal: !!state.rehearsal,
      prize: multi ? { label: `${ordinal(ps[ps.length - 1].rank)}–${ordinal(ps[0].rank)} prizes`, name: tally(ps) } : { label: isGrand() ? 'The 1st prize' : ps[0].label, name: ps[0].title || ps[0].name, ...forPhones(ps[0]) },
      names: pool(),
      round: { i: state.round + 1, n: state.rounds.length },
      lines: multi ? ps.map((p) => ({ rank: p.label, prize: p.name })) : null
    });
  }

  function prizeRecent() {
    spectWinners();
    const items = [];
    state.prizes.forEach((p, i) => { if (state.winners[i]) items.push([`${ordinal(p.rank)} · ${p.name}`, state.winners[i]]); });
    renderRecent(items, 'Already won');
  }

  function enterPanel() {
    const p = $('prize-panel');
    p.classList.remove('enter', 'drum'); void p.offsetWidth; p.classList.add('enter');
  }

  /* The prize announcement: the name builds in over a drumroll. */
  function drumIn() {
    const p = $('prize-panel');
    p.classList.remove('drum'); void p.offsetWidth; p.classList.add('drum');
    XMAS.audio.announce();
    XMAS.audio.drumroll(1.6);
  }

  function setRedrawVisible(on) {
    $('redraw').hidden = !on;
    $('redraw-pick').hidden = true;
    $('redraw-key').hidden = !on;
  }

  /* ---------- Prize mode ---------- */
  /* The prize beside the tree: picture and price. Empty for a round with several prizes. */
  function showPrize(p) {
    $('prize-show').hidden = !p;
    $('prize-tile').innerHTML = '';
    if (!p) return;
    $('prize-tile').append(XMAS.prize.tile(p));
    $('prize-price').textContent = p.price || '';
    $('prize-price').classList.toggle('long', (p.price || '').length > 7);
  }
  function renderAnnounce() {
    const nameEl = $('prize-name');
    nameEl.classList.remove('multi', 'long', 'xlong');
    const redraw = state.redrawIndex != null;
    const r = round();
    const ps = redraw ? [state.prizes[state.redrawIndex]] : roundPrizes(r);
    if (ps.length === 1) {
      $('prize-label').textContent = redraw ? `Redraw · ${ps[0].label}` : isGrand() ? 'The 1st prize' : ps[0].label;
      nameEl.textContent = ps[0].title || ps[0].name;
      nameEl.classList.toggle('long', nameEl.textContent.length > 16);
      nameEl.classList.toggle('xlong', nameEl.textContent.length > 32);
      showPrize(ps[0]);
    } else {
      $('prize-label').textContent = `${ordinal(ps[ps.length - 1].rank)}–${ordinal(ps[0].rank)} prizes`;
      nameEl.classList.add('multi');
      nameEl.innerHTML = '';
      showPrize(null);
      ps.forEach((p) => {
        const row = document.createElement('span');
        row.innerHTML = '<i></i><em></em><u></u>';
        row.children[0].textContent = ordinal(p.rank);
        row.children[1].textContent = p.title || p.name;
        row.children[2].textContent = p.price || '';
        nameEl.append(row);
      });
    }
    setCue(redraw ? '<kbd>Space</kbd>Redraw this prize' : `<kbd>Space</kbd>${isGrand() ? 'Light the tree for the 1st prize' : 'Light the tree'}`);
    $('progress').textContent = `Round ${state.round + 1} of ${state.rounds.length}`;
    XMAS.tree.reset();
    const unwrap = !redraw && state.phase === 'announce';
    $('prize-panel').classList.toggle('sealed', unwrap);   // nobody sees the prize before the paper comes off
    if (!unwrap) spectRound();
    XMAS.tree.setStatus(pool().length, 'names on the tree');
    prizeRecent();
    setRedrawVisible(false);
    XMAS.ui.setCounter(`Round ${pad2(state.round + 1)} / ${pad2(state.rounds.length)}`);
    enterPanel();
    if (unwrap) {
      XMAS.tree.intro({
        prizes: ps, rank: $('prize-label').textContent, size: r.show === 'grand' ? 'grand' : r.show === 'full' ? 'full' : 'quick',
        onOpen: spectRound,
        onSettled: () => $('prize-panel').classList.remove('sealed')
      });
    }
  }

  /* ---------- The opening line-up: everything there is to win tonight ---------- */
  let luTimers = [];
  function openLineup() {
    lineup = true;
    $('draw').classList.add('lineup-on');
    const all = state.prizes.slice().reverse();              // 1st prize first on screen
    const grid = $('lu-grid');
    const compact = all.length > 12;
    const cols = all.length <= 4 ? all.length : !compact ? 5 : all.length <= 24 ? 3 : all.length <= 44 ? 4 : 5;
    const rows = Math.ceil(all.length / cols);
    grid.classList.toggle('compact', compact);
    grid.style.setProperty('--h', Math.min(96, Math.floor((800 - (rows - 1) * 10) / rows)) + 'px');
    grid.style.setProperty('--cols', cols);
    grid.style.setProperty('--w', Math.min(272, Math.floor((1440 - (cols - 1) * 24) / cols), Math.floor(790 / Math.ceil(all.length / cols)) - 98) + 'px');
    grid.innerHTML = '';
    all.forEach((p) => {
      const li = document.createElement('li');
      li.innerHTML = '<i></i><b></b><span></span>';
      li.prepend(XMAS.prize.tile(p));
      li.children[1].textContent = ordinal(p.rank);
      li.children[2].textContent = p.title || p.name;
      li.children[3].textContent = p.price || '';
      grid.append(li);
    });
    const total = all.reduce((a, p) => a + (p.value || 0), 0);
    $('lu-total').parentNode.hidden = !total;
    $('lu-total').textContent = '$0';
    $('lu-cue').innerHTML = `<kbd>Space</kbd>Start with the ${roundPrizes()[0].label}`;
    $('lineup').hidden = false;
    gsap.set('#lineup', { opacity: 0 });
    gsap.to('#lineup', { opacity: 1, duration: 0.6 });
    gsap.set([...grid.children, '#lu-cue'], { opacity: 0 });
    const step = all.length > 12 ? 0.22 : 0.42;
    let sum = 0;
    const shown = { v: 0 };
    XMAS.audio.announce();
    [...grid.children].reverse().forEach((li, i) => {        // they arrive from the last prize up to the 1st
      luTimers.push(gsap.delayedCall(0.8 + i * step + (i === all.length - 1 ? 0.5 : 0), () => {
        const top = i === all.length - 1;
        gsap.fromTo(li, { opacity: 0, y: 46, scale: 0.72 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.8)' });
        sum += all[all.length - 1 - i].value || 0;
        gsap.to(shown, { v: sum, duration: 0.45, overwrite: true, onUpdate: () => { $('lu-total').textContent = XMAS.prize.fmt(Math.round(shown.v)); } });
        XMAS.audio.step(i);
        if (top) { li.classList.add('first'); XMAS.audio.ching(true); XMAS.audio.fanfare(false); gsap.to('#lu-cue', { opacity: 1, duration: 0.6, delay: 0.8 }); }
      }));
    });
  }
  function closeLineup(instant) {
    if (!lineup) return;
    lineup = false;
    luTimers.forEach((t) => t.kill()); luTimers = [];
    $('draw').classList.remove('lineup-on');
    const el = $('lineup');
    gsap.killTweensOf(el);
    if (instant) { el.hidden = true; return; }
    gsap.to(el, { opacity: 0, duration: 0.45, onComplete: () => { el.hidden = true; } });
  }

  function wonCue() {
    setCue(isLast() && state.redrawIndex == null ? '<kbd>Space</kbd>See all the winners' : '<kbd>Space</kbd>Next prize');
  }

  function pickPending(candidates, k) {
    const valid = Array.isArray(state.pending) && state.pending.length === k &&
      new Set(state.pending).size === k && state.pending.every((n) => candidates.includes(n));
    if (!valid) state.pending = drawNames(candidates, k);
    return state.pending;
  }

  async function runPrize() {
    if (state.redrawIndex != null) return runRedraw();
    busy = true;
    const r = round();
    const ps = roundPrizes(r);
    const candidates = pool();
    const eligible = canWin(candidates);
    const k = Math.min(r.count, eligible.length);
    if (!k) { busy = false; alert('Nobody is left to draw.'); return; }
    const winners = pickPending(eligible, k);
    state.phase = 'running';
    save();
    setCue('<span class="watch">Watch the tree…</span>');
    const mode2 = r.show === 'batch' && k > 1 ? 'batch' : r.show === 'batch' ? 'quick' : r.show;
    const done = await XMAS.tree.run({
      pool: candidates,
      winners,
      mode: mode2,
      cine: k === 1 && (r.show === 'full' || r.show === 'grand') ? ['santa', 'train', 'marble'][ps[0].rank - 1] : null,
      plateLabel: r.show === 'grand' ? '1st prize winner' : k > 1 ? 'They light the star!' : 'Lights the star!',
      prizeLabel: 'The 1st prize',
      prizeText: `${ps[0].label} · ${ps[0].name}`,
      item: ps[0],
      lines: ps.slice(0, k).map((p) => ({ rank: p.label, prize: p.name, item: p }))
    });
    if (!done) { busy = false; return; }
    winners.forEach((w, j) => { state.winners[r.start + j] = w; XMAS.tree.markWon(w); });
    state.pending = null;
    state.phase = 'won';
    save();
    logRun();
    prizeRecent();
    announce(ps.slice(0, k).map((p, j) => `${p.label}, ${p.name}, goes to ${winners[j]}`).join('. '));
    wonCue();
    setRedrawVisible(true);
    busy = false;
  }

  async function runRedraw() {
    busy = true;
    const idx = state.redrawIndex;
    const p = state.prizes[idx];
    const candidates = pool();
    const eligible = canWin(candidates);
    if (!eligible.length) { busy = false; alert('Nobody is left to draw.'); return; }
    const [w] = pickPending(eligible, 1);
    state.phase = 'running';
    save();
    setCue('<span class="watch">Watch the tree…</span>');
    const done = await XMAS.tree.run({ pool: candidates, winners: [w], mode: 'quick', plateLabel: 'Redraw!', prizeText: `${p.label} · ${p.name}`, item: p });
    if (!done) { busy = false; return; }
    state.winners[idx] = w;
    XMAS.tree.markWon(w);
    state.redrawIndex = null;
    state.pending = null;
    state.phase = 'won';
    save();
    logRun();
    prizeRecent();
    announce(`Redraw: ${p.label}, ${p.name}, goes to ${w}`);
    wonCue();
    setRedrawVisible(true);
    busy = false;
  }

  function askRedraw(idx) {
    const name = state.winners[idx];
    const p = state.prizes[idx];
    if (!name) return;
    if (!confirm(`Mark ${name} as not here and redraw the ${p.label} (${p.name})?\n\n${name} won't be drawn again tonight.`)) return;
    state.absent.push(name);
    state.winners[idx] = null;
    XMAS.tree.unmarkWon(name);
    state.redrawIndex = idx;
    state.pending = null;
    state.phase = 'announce';
    save();
    logRun();
    renderAnnounce();
    drumIn();
    announce(`Redraw for the ${p.label}. Press Space to light the tree.`);
  }

  function openRedraw() {
    if (busy || mode !== 'prize' || !state || state.phase !== 'won') return;
    const target = state.redrawIndex == null ? round() : null;
    if (!target) return;
    const idxs = [];
    for (let i = target.start; i < target.start + target.count; i++) if (state.winners[i]) idxs.push(i);
    if (idxs.length === 1) { askRedraw(idxs[0]); return; }
    const box = $('redraw-pick');
    box.innerHTML = '';
    idxs.forEach((i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ghost';
      b.textContent = `${state.winners[i]} · ${ordinal(state.prizes[i].rank)}`;
      b.addEventListener('click', () => askRedraw(i));
      box.append(b);
    });
    box.hidden = !box.hidden;
  }

  async function nextPrize() {
    if (isLast()) { showResults(); return; }
    if (busy) return;
    busy = true;
    await XMAS.tree.outro();
    busy = false;
    state.round++;
    state.phase = 'announce';
    state.pending = null;
    save();
    renderAnnounce();
    const ps = roundPrizes();
    announce(`Next: ${ps.map((p) => `${p.label}, ${p.name}`).join('; ')}. Press Space to light the tree.`);
  }

  function badgeFor() {
    return state && state.rehearsal ? { badge: 'Rehearsal', tone: 'rehearsal' } : { badge: 'Live', tone: 'live' };
  }

  function openPrizeMode(fresh = false) {
    mode = 'prize';
    $('draw').classList.remove('players');
    $('draw').classList.toggle('rehearsal', Boolean(state.rehearsal));
    XMAS.ui.show('draw', badgeFor());
    XMAS.tree.layout(state.names, { won: wonSet() });
    if (state.phase === 'won') {
      renderAnnounce();
      const r = round();
      const ps = roundPrizes(r);
      const ws = ps.map((_, j) => state.winners[r.start + j]);
      XMAS.tree.showWinner(ws, r.count > 1
        ? { plateLabel: 'They light the star!', lines: ps.map((p) => ({ rank: p.label, prize: p.name, item: p })) }
        : { plateLabel: r.show === 'grand' ? '1st prize winner' : 'Lights the star!', prizeText: `${ps[0].label} · ${ps[0].name}`, item: ps[0] });
      wonCue();
      setRedrawVisible(true);
    } else {
      state.phase = 'announce';
      if (fresh && state.prizes.length > 1) { XMAS.tree.reset(); openLineup(); return; }
      renderAnnounce();
      if (state.redrawIndex != null) drumIn();
    }
  }

  /* ---------- Players mode (party games) ---------- */
  function renderPlayers() {
    $('prize-label').textContent = 'Game time';
    $('prize-name').classList.remove('multi', 'long', 'xlong');
    $('prize-panel').classList.remove('sealed');
    showPrize(null);
    $('prize-name').textContent = "Who's playing next?";
    $('progress').textContent = `${players.picked.length} picked so far`;
    setCue('<kbd>Space</kbd>Pick a player');
    setRedrawVisible(false);
    renderRecent(players.picked.map((n, i) => [`Player ${i + 1}`, n]), 'Picked');
    enterPanel();
  }

  async function runPlayers() {
    busy = true;
    const everyone = XMAS.app.names();
    let candidates = everyone.filter((n) => !players.picked.includes(n));
    if (!candidates.length) {
      players.picked = [];
      XMAS.tree.clearPicked();
      candidates = everyone.slice();
    }
    const winner = candidates[XMAS.random.randomInt(candidates.length)];
    setCue('<span class="watch">Watch the tree…</span>');
    SP('round', { names: candidates, prize: { label: 'Game time', name: "Who's playing next?" } });   // phones follow the game picks too
    const done = await XMAS.tree.run({ pool: candidates, winners: [winner], mode: 'quick', plateLabel: "You're up!", prizeText: `Player ${players.picked.length + 1}` });
    if (done) {
      players.picked.push(winner);
      XMAS.tree.markPicked(winner);
      renderRecent(players.picked.map((n, i) => [`Player ${i + 1}`, n]), 'Picked');
      $('progress').textContent = `${players.picked.length} picked so far`;
      setCue('<kbd>Space</kbd>Pick another player');
      announce(`${winner} is up!`);
    }
    busy = false;
  }

  /* ---------- Results ---------- */
  function byRank() {
    return state.prizes.map((p, i) => ({ ...p, who: state.winners[i] })).sort((a, b) => a.rank - b.rank);
  }

  function renderResults() {
    const list = byRank();
    const gp = list[0];
    const g = $('grand');
    g.innerHTML = '<div><span class="g-label"></span><b class="g-name"></b><span class="g-prize"></span></div>';
    g.prepend(XMAS.prize.tile(gp));
    g.querySelector('.g-label').textContent = gp.label;
    g.querySelector('.g-name').textContent = gp.who || '—';
    g.querySelector('.g-prize').textContent = [gp.title || gp.name, gp.price].filter(Boolean).join('  ·  ');
    const ol = $('results-board');
    ol.innerHTML = '';
    const others = list.slice(1);
    const cols = others.length > 36 ? 4 : others.length > 16 ? 3 : 2;
    ol.style.setProperty('--cols', cols);
    ol.style.setProperty('--rows', Math.max(5, Math.ceil(others.length / cols)));
    ol.classList.toggle('dense', cols > 2);
    ol.hidden = !others.length;
    others.forEach((p, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--i', Math.min(i, 30));
      li.innerHTML = '<span class="lbl"></span><span class="p"></span><b class="who"></b>';
      li.prepend(XMAS.prize.tile(p));
      li.children[1].textContent = ordinal(p.rank);
      li.children[2].innerHTML = '<span></span><em></em>';
      li.children[2].children[0].textContent = p.title || p.name;
      li.children[2].children[1].textContent = p.price || '';
      li.children[3].textContent = p.who || '—';
      ol.append(li);
    });
  }

  function showResults() {
    XMAS.tree.cancel();
    renderResults();
    const b = state.rehearsal ? { badge: 'Rehearsal results', tone: 'rehearsal' } : { badge: 'Final results', tone: 'final' };
    XMAS.ui.show('results', { ...b, counter: `${state.prizes.length} winners` });
    spectWinners();
    SP('screen', { screen: 'results' });
    XMAS.fx.rain(200);
    XMAS.fx.sleigh(1, 8);
    XMAS.audio.celebrate(false);
    XMAS.audio.carol(3);
  }

  function resultsText() {
    if (!state) return '';
    const lines = byRank().map((p) => `${ordinal(p.rank).padStart(5)} prize — ${p.name}${p.price && !p.name.startsWith('$') ? ` (${p.price})` : ''}: ${p.who || '(not drawn)'}`);
    const absent = state.absent.length ? `\nRedrawn because they weren't here: ${state.absent.join(', ')}\n` : '';
    return `Soon Family Christmas Lucky Draw ${XMAS.EVENT_YEAR} — Winners${state.rehearsal ? ' (REHEARSAL)' : ''}\n\n${lines.join('\n')}\n${absent}`;
  }

  /* ---------- Public ---------- */
  XMAS.draw = {
    ordinal,
    plan,
    estimate,
    start(names, ranked, show, { rehearsal = false } = {}) {
      const { prizes, rounds } = plan(ranked, show);
      state = {
        v: 2,
        id: Date.now(),
        year: XMAS.EVENT_YEAR,
        prizes,
        rounds,
        names: names.slice(),
        winners: prizes.map(() => null),
        absent: [],
        round: 0,
        phase: 'announce',
        pending: null,
        redrawIndex: null,
        rehearsal
      };
      XMAS.tree.setTimeScale(XMAS.settings.speed);
      save();
      openPrizeMode(true);
      const ps = roundPrizes();
      announce(`The draw is live. ${ps.map((p) => `${p.label}, ${p.name}`).join('; ')}. Press Space to light the tree.`);
    },
    resume(saved) {
      if (!saved || saved.v !== 2 || !Array.isArray(saved.winners) || !Array.isArray(saved.names) || !Array.isArray(saved.rounds)) { this.clear(true); return false; }
      state = saved;
      state.absent = state.absent || [];
      XMAS.tree.setTimeScale(XMAS.settings.speed);
      if (state.winners.every(Boolean) && state.phase === 'won' && isLast()) { showResults(); return true; }
      openPrizeMode();
      return true;
    },
    openPlayers() {
      mode = 'players';
      closeLineup(true);
      $('draw').classList.add('players');
      $('draw').classList.remove('rehearsal');
      XMAS.tree.setTimeScale(XMAS.settings.speed);
      const names = XMAS.app.names();
      XMAS.ui.show('draw', { badge: 'Game time', tone: 'game', counter: `${names.length} on the tree` });
      XMAS.tree.layout(names, { picked: new Set(players.picked) });
      XMAS.tree.reset();
      XMAS.tree.setStatus(names.length, 'names on the tree');
      renderPlayers();
    },
    async next() {
      if (busy || performance.now() < holdUntil) return;
      XMAS.audio.unlock();
      if (mode === 'players') { await runPlayers(); return; }
      if (!state) return;
      if (lineup) { closeLineup(); renderAnnounce(); hold(); return; }
      if (state.phase === 'won') nextPrize();
      else { await runPrize(); hold(); }
    },
    redraw: openRedraw,
    skip() {
      if (mode !== 'prize' || !state) return;
      if (!confirm('Skip the suspense and draw every remaining prize instantly?')) return;
      closeLineup(true);
      XMAS.tree.cancel();
      busy = false;
      let candidates = canWin(pool());
      if (state.phase !== 'won' && Array.isArray(state.pending)) {
        // keep winners already chosen for the round in progress
        const r = round();
        state.pending.forEach((w, j) => {
          const idx = state.redrawIndex != null ? state.redrawIndex : r.start + j;
          if (!state.winners[idx] && candidates.includes(w)) { state.winners[idx] = w; candidates = candidates.filter((n) => n !== w); }
        });
      }
      const order = drawNames(candidates, candidates.length);
      state.winners = state.winners.map((w) => w || order.shift() || null);
      state.round = state.rounds.length - 1;
      state.redrawIndex = null;
      state.pending = null;
      state.phase = 'won';
      save();
      logRun();
      showResults();
    },
    leave() {
      closeLineup(true);
      SP('idle', { text: 'The draw is paused. It will carry on shortly.' });
      XMAS.tree.cancel();
      busy = false;
      if (state && state.phase === 'running') { state.phase = 'announce'; save(); }
    },
    reopenResults() { if (state) showResults(); },
    backToLast() { if (state && mode === 'prize' && !busy) openPrizeMode(); },
    resultsText,
    /* Forget the current draw. A rehearsal never touches the saved real draw. */
    clear(force = false) {
      if (force || !state || !state.rehearsal) XMAS.store.clearDraw();
      state = null;
    },
    get state() { return state; },
    get busy() { return busy; },
    get mode() { return mode; }
  };
})();
