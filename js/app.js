/* App shell: stage scaling, screens, setup screen, keyboard control. */
(function () {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');

  /* ---- Fit the 1920×1080 stage to any window ---- */
  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.setProperty('--scale', s);
  }
  addEventListener('resize', fit);
  fit();

  /* ---- Screens ---- */
  let current = 'setup';
  XMAS.ui = {
    show(id, { badge = 'Pre-show', tone = '', counter = '' } = {}) {
      document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
      current = id;
      stage.dataset.screen = id;
      $('badge').className = 'badge' + (tone ? ' ' + tone : '');
      $('badge-text').textContent = badge;
      this.setCounter(counter);
      if (id !== 'draw') XMAS.audio.stopAll();
      else requestAnimationFrame(() => XMAS.scene.resize());
    },
    setCounter(t) { $('counter').textContent = t; },
    get current() { return current; }
  };

  /* ---- Speed: x1 is the full, slow suspense; x1.5, x2 and x3 speed everything up ---- */
  const SPEEDS = [1, 1.5, 2, 3];
  const savedSpeed = XMAS.store.getSpeed();
  XMAS.settings = { speed: SPEEDS.includes(savedSpeed) ? savedSpeed : 1 };
  const speedLabel = (v) => '×' + v;
  function renderSpeed() {
    const v = XMAS.settings.speed;
    $('speed-text').textContent = speedLabel(v);
    $('speed-label').textContent = speedLabel(v);
    $('speed-btn').setAttribute('aria-label', `Speed ${speedLabel(v)}. Change speed (keys 1 to 4)`);
  }
  function applySpeed(v) {
    XMAS.settings.speed = v;
    XMAS.store.setSpeed(v);
    XMAS.tree.setTimeScale(v);
    renderSpeed();
    validate();
  }
  $('speed-btn').addEventListener('click', () => {
    applySpeed(SPEEDS[(SPEEDS.indexOf(XMAS.settings.speed) + 1) % SPEEDS.length]);
    $('speed-btn').blur();
  });

  /* ---- Setup: contestants ---- */
  const namesBox = $('names');
  let names = [];

  function readNames() {
    const { names: list, dupes } = XMAS.parseNames(namesBox.value);
    names = list;
    $('name-count').textContent = list.length;
    const d = $('dupes');
    const notes = [];
    if (dupes.length) notes.push(`Listed twice, counted once: ${[...new Set(dupes)].join(', ')} — if these are different people, add a surname or initial.`);
    if (list.length > 150) notes.push(`${list.length} names. The tree is designed for up to 150, so it will be crowded.`);
    d.hidden = !notes.length;
    d.textContent = notes.join(' ');
    validate();
  }

  namesBox.addEventListener('input', () => { XMAS.store.setNamesText(namesBox.value); readNames(); });

  $('upload-btn').addEventListener('click', () => $('upload').click());
  $('upload').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const { names: list } = XMAS.parseNames(String(reader.result), { csv: /\.csv$/i.test(file.name) });
      namesBox.value = list.join('\n');
      $('file-name').textContent = file.name;
      XMAS.store.setNamesText(namesBox.value);
      readNames();
    };
    reader.onerror = () => { $('file-name').textContent = "Couldn't read that file"; };
    reader.readAsText(file);
    e.target.value = '';
  });

  $('reset-names').addEventListener('click', () => {
    if (namesBox.value.trim() && !confirm('Replace the list with the built-in family list?')) return;
    namesBox.value = XMAS.DEFAULT_NAMES.join('\n');
    $('file-name').textContent = '';
    XMAS.store.setNamesText(namesBox.value);
    readNames();
  });

  /* ---- Setup: prizes, in rank order (row 1 = 1st prize) ---- */
  let prizes = (XMAS.store.getRanked() || XMAS.DEFAULT_PRIZES).slice();
  let show = Object.assign({ fullTop: 5, rest: 'quick' }, XMAS.store.getShow());
  const prizeList = $('prize-edit');
  const prizeText = $('prize-text');
  let view = 'list';
  let dragFrom = -1;

  let photosMap = XMAS.store.getPrizePhotos() || {};
  const photoInput = document.createElement('input');
  photoInput.type = 'file'; photoInput.accept = 'image/*'; photoInput.hidden = true;
  document.body.appendChild(photoInput);
  let photoFor = '';
  function pickPhoto(k) { photoFor = k; photoInput.value = ''; photoInput.click(); }
  photoInput.addEventListener('change', () => {
    const f = photoInput.files && photoInput.files[0];
    if (!f || !photoFor) return;
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const m = 640, sc = Math.min(1, m / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      photosMap[photoFor] = c.toDataURL('image/jpeg', 0.82);
      if (!XMAS.store.setPrizePhotos(photosMap)) alert('That photo could not be saved (browser storage is full).');
      URL.revokeObjectURL(url);
      renderPrizes();
    };
    img.src = url;
  });

  function savePrizes() { XMAS.store.setRanked(prizes); }
  const ord = (n) => XMAS.draw.ordinal(n);

  function move(from, to) {
    if (to < 0 || to >= prizes.length || from === to) return;
    const [p] = prizes.splice(from, 1);
    prizes.splice(to, 0, p);
    savePrizes();
    renderPrizes();
  }

  function renderPrizes(focusIndex = -1) {
    prizeList.innerHTML = '';
    prizes.forEach((p, i) => {
      const li = document.createElement('li');
      li.dataset.i = i;
      const grip = document.createElement('span');
      grip.className = 'grip';
      grip.title = 'Drag to change the ranking';
      grip.innerHTML = '<svg><use href="#i-grip"/></svg>';
      grip.addEventListener('pointerdown', () => { li.draggable = true; });
      const ball = document.createElement('span');
      ball.className = 'ball';
      const name = document.createElement('input');
      const parts = XMAS.prize.parse(p);
      name.value = parts.title;
      const cost = document.createElement('input');
      cost.className = 'cost'; cost.value = parts.price; cost.placeholder = '$'; cost.inputMode = 'decimal';
      cost.setAttribute('aria-label', `${ord(i + 1)} prize price`);
      const keep = () => { prizes[i] = XMAS.prize.join(name.value, cost.value); savePrizes(); renumber(); renderShow(); validate(); if (XMAS.prize.isCash(name.value)) paintPic(); };
      cost.addEventListener('input', keep);
      cost.addEventListener('change', () => { cost.value = XMAS.prize.parse(prizes[i]).price; });
      cost.addEventListener('keydown', (e) => { if (e.key === 'Enter') cost.blur(); });
      name.placeholder = i === 0 ? 'The big one' : 'Prize';
      name.setAttribute('aria-label', `${ord(i + 1)} prize`);
      name.addEventListener('input', () => { keep(); paintPic(); });
      name.addEventListener('keydown', (e) => {
        if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          e.preventDefault();
          const to = i + (e.key === 'ArrowUp' ? -1 : 1);
          if (to >= 0 && to < prizes.length) { move(i, to); renderPrizes(to); }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          prizes.splice(i + 1, 0, '');
          savePrizes();
          renderPrizes(i + 1);
        }
      });
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'rm';
      rm.setAttribute('aria-label', `Remove ${ord(i + 1)} prize: ${parts.title}`);
      rm.innerHTML = '<svg><use href="#i-x"/></svg>';
      rm.addEventListener('click', () => { prizes.splice(i, 1); savePrizes(); renderPrizes(); });
      li.addEventListener('dragstart', (e) => { dragFrom = i; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); });
      li.addEventListener('dragend', () => { li.draggable = false; li.classList.remove('dragging'); prizeList.querySelectorAll('.over').forEach((x) => x.classList.remove('over')); });
      li.addEventListener('dragover', (e) => { if (dragFrom < 0) return; e.preventDefault(); li.classList.add('over'); });
      li.addEventListener('dragleave', () => li.classList.remove('over'));
      li.addEventListener('drop', (e) => { e.preventDefault(); const from = dragFrom; dragFrom = -1; move(from, i); });
      const pic = document.createElement('button');
      pic.type = 'button';
      const photoKey = () => name.value.trim().toLowerCase();
      function paintPic() {
        const k = photoKey(), has = Boolean(k && photosMap[k]);
        pic.className = 'pic' + (has ? ' has' : k ? ' stock' : '');
        pic.title = has ? 'Change or remove your photo for this prize' : 'Use your own photo for this prize';
        pic.setAttribute('aria-label', pic.title);
        pic.innerHTML = k ? '' : '<svg><use href="#i-photo"/></svg>';
        if (k) pic.append(XMAS.prize.tile({ title: name.value, price: cost.value }));
      }
      paintPic();
      pic.addEventListener('click', () => {
        const k = photoKey();
        if (!k) { name.focus(); return; }
        if (photosMap[k]) {
          if (confirm('Remove this prize photo? (Cancel to pick a different one)')) { delete photosMap[k]; XMAS.store.setPrizePhotos(photosMap); renderPrizes(); return; }
        }
        pickPhoto(k);
      });
      li.append(grip, ball, pic, name, cost, rm);
      prizeList.append(li);
    });
    renumber();
    prizeList.style.setProperty('--rows', Math.max(7, Math.ceil(prizes.length / 2)));
    prizeList.classList.toggle('tight', prizes.length > 14);                 // up to 20 fit without scrolling
    if (focusIndex >= 0) {
      const input = prizeList.children[focusIndex] && prizeList.children[focusIndex].querySelector('input');
      if (input) input.focus();
    }
    renderShow();
    validate();
  }

  /* Rank badges count only filled rows, matching what the draw will use. */
  function renumber() {
    let r = 0;
    [...prizeList.children].forEach((li, i) => {
      const ball = li.querySelector('.ball');
      if (XMAS.prize.parse(prizes[i]).title) { r++; ball.textContent = ord(r); ball.classList.toggle('first', r === 1); }
      else { ball.textContent = '—'; ball.classList.remove('first'); }
    });
  }

  function setView(v) {
    view = v;
    $('view-list').setAttribute('aria-selected', String(v === 'list'));
    $('view-paste').setAttribute('aria-selected', String(v === 'paste'));
    prizeList.hidden = v !== 'list';
    prizeText.hidden = v !== 'paste';
    $('add-prize').hidden = v !== 'list';
    if (v === 'paste') { prizeText.value = prizes.join('\n'); prizeText.focus(); }
    else renderPrizes();
  }
  $('view-list').addEventListener('click', () => setView('list'));
  $('view-paste').addEventListener('click', () => setView('paste'));
  prizeText.addEventListener('input', () => {
    prizes = prizeText.value.split(/\r?\n/).filter((x) => x.trim() && !XMAS.prize.isHeading(x)).map((x) => { const q = XMAS.prize.parse(x); return XMAS.prize.join(q.title, q.price); });
    savePrizes();
    renderShow();
    validate();
  });

  $('add-prize').addEventListener('click', () => {
    prizes.push('');
    savePrizes();
    renderPrizes(prizes.length - 1);
  });
  $('reset-prizes').addEventListener('click', () => {
    if (!confirm('Restore the default prize list? Your edits will be lost.')) return;
    prizes = XMAS.DEFAULT_PRIZES.slice();
    savePrizes();
    if (view === 'paste') prizeText.value = prizes.join('\n');
    renderPrizes();
  });

  /* ---- Setup: which prizes get the full show ---- */
  function renderShow() {
    const max = Math.max(1, prizes.length);
    show.fullTop = Math.max(1, show.fullTop);
    $('full-count').textContent = Math.min(show.fullTop, max);      // shown only: a short list while editing must not overwrite the setting
    ['quick', 'batch3', 'batch5'].forEach((m) => $('rest-' + m).setAttribute('aria-checked', String(show.rest === m)));
    const n = usablePrizes().length;
    const worth = usablePrizes().reduce((a, p) => a + XMAS.prize.parse(p).value, 0);
    $('prize-meta').textContent = n ? `${n} prize${n === 1 ? '' : 's'} · drawn from the ${ord(n)} up to the 1st${worth ? ` · ${XMAS.prize.fmt(worth)} in all` : ''}` : '';
    XMAS.store.setShow(show);
  }
  $('full-minus').addEventListener('click', () => { show.fullTop = Math.max(1, Math.min(show.fullTop, prizes.length || 1) - 1); renderShow(); validate(); });
  $('full-plus').addEventListener('click', () => { show.fullTop = Math.min(prizes.length || 1, show.fullTop + 1); renderShow(); validate(); });
  ['quick', 'batch3', 'batch5'].forEach((m) => $('rest-' + m).addEventListener('click', () => { show.rest = m; renderShow(); validate(); }));
  function renderMotion() { const r = XMAS.motion.reduce; $('motion-full').setAttribute('aria-checked', String(!r)); $('motion-reduced').setAttribute('aria-checked', String(r)); }
  $('motion-full').addEventListener('click', () => { XMAS.store.setReduceMotion(false); renderMotion(); validate(); });
  $('motion-reduced').addEventListener('click', () => { XMAS.store.setReduceMotion(true); renderMotion(); validate(); });
  renderMotion();

  /* ---- Setup: actions ---- */
  function usablePrizes() { return prizes.map((p) => p.trim()).filter((p) => XMAS.prize.parse(p).title); }

  function validate() {
    const live = $('go-live');
    const hint = $('go-hint');
    const usable = usablePrizes();
    let msg = '';
    let ok = '';
    if (!usable.length) msg = 'Add at least one prize to start the draw.';
    else if (names.length < usable.length) msg = `Need at least ${usable.length} names for ${usable.length} prizes. You have ${names.length}.`;
    else if (names.length - helperCount() < usable.length) msg = `Not enough names for ${usable.length} prizes. Untick some helpers.`;
    else {
      const est = XMAS.draw.estimate(usable, show, XMAS.settings.speed);
      ok = `${usable.length} prizes · ${names.length} names · ${est.rounds} rounds · about ${est.minutes} min`;
    }
    live.disabled = Boolean(msg);
    const calm = XMAS.motion.reduce && !msg;                        // say so: it switches the scenes off
    hint.textContent = msg || (calm ? 'Motion is set to Reduced, so the scenes and Santa will not play. Choose Full above.' : ok);
    hint.classList.toggle('warn', calm);
    hint.classList.toggle('ok', !msg);
    $('rehearse-mine').disabled = Boolean(msg);
    $('rehearse-test').disabled = !usable.length || usable.length > 150;
    $('go-players').disabled = names.length < 2;
  }

  /* ---- Setup: helpers ---- */
  const helpersBox = $('helpers');
  let helpers = new Set(XMAS.store.getHelpers());
  function helperCount() { return names.filter((n) => helpers.has(n.toLowerCase())).length; }
  function filterHelpers() {
    const q = $('helpers-find').value.trim().toLowerCase();
    let any = false;
    [...$('helpers-list').children].forEach((li) => { li.hidden = !li.dataset.k.includes(q); any = any || !li.hidden; });
    $('helpers-none').hidden = any;
  }
  function renderHelpers() {
    const ul = $('helpers-list');
    ul.innerHTML = '';
    names.slice().sort((a, b) => a.localeCompare(b)).forEach((n) => {
      const k = n.toLowerCase();
      const li = document.createElement('li');
      li.dataset.k = k;
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = helpers.has(k);
      const span = document.createElement('span');
      span.textContent = n;
      span.title = n;
      box.addEventListener('change', () => {
        if (box.checked) helpers.add(k); else helpers.delete(k);
        XMAS.store.setHelpers([...helpers]);
        validate();
      });
      label.append(box, span);
      li.append(label);
      ul.append(li);
    });
    filterHelpers();
  }
  function openHelpers() {
    $('helpers-find').value = '';
    renderHelpers();
    helpersBox.hidden = false;
    $('helpers-find').focus();
  }
  function closeHelpers() {
    if (helpersBox.hidden) return;
    helpersBox.hidden = true;
    $('helpers-btn').focus();
  }
  $('helpers-btn').addEventListener('click', openHelpers);
  $('helpers-done').addEventListener('click', closeHelpers);
  $('helpers-clear').addEventListener('click', () => { helpers.clear(); XMAS.store.setHelpers([]); renderHelpers(); validate(); });
  $('helpers-find').addEventListener('input', filterHelpers);
  helpersBox.addEventListener('click', (e) => { if (e.target === helpersBox) closeHelpers(); });
  helpersBox.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeHelpers(); } });

  /* ---- Setup: past winners ---- */
  const logBox = $('winlog');
  function renderLog() {
    const box = $('log-list');
    box.innerHTML = '';
    const runs = XMAS.store.getWinLog().sort((a, b) => b.id - a.id);
    $('log-save').disabled = !runs.length;
    if (!runs.length) { box.innerHTML = '<p class="modal-none">No completed draws yet.</p>'; return; }
    runs.forEach((run) => {
      const sec = document.createElement('section');
      sec.innerHTML = '<header><h3></h3><span></span><button class="btn link" type="button">Remove</button></header><ol></ol>';
      sec.querySelector('h3').textContent = `Christmas ${run.year}`;
      sec.querySelector('header span').textContent = `drawn ${new Date(run.id).toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' })}`;
      sec.querySelector('button').addEventListener('click', () => {
        if (!confirm(`Remove this Christmas ${run.year} draw from the log?`)) return;
        XMAS.store.setWinLog(XMAS.store.getWinLog().filter((r) => r.id !== run.id));
        renderLog();
      });
      const ol = sec.querySelector('ol');
      run.winners.forEach((w) => {
        const li = document.createElement('li');
        li.innerHTML = '<i></i><b></b><span></span>';
        li.children[0].textContent = ord(w.rank);
        li.children[1].textContent = w.who;
        li.children[2].textContent = XMAS.prize.parse(String(w.prize)).title;
        ol.append(li);
      });
      box.append(sec);
    });
  }
  function closeLog() { if (logBox.hidden) return; logBox.hidden = true; $('log-btn').focus(); }
  $('log-btn').addEventListener('click', () => { $('log-note').textContent = ''; renderLog(); logBox.hidden = false; $('log-done').focus(); });
  $('log-done').addEventListener('click', closeLog);
  logBox.addEventListener('click', (e) => { if (e.target === logBox) closeLog(); });
  logBox.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeLog(); } });
  $('log-save').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(XMAS.store.getWinLog(), null, 1)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'soon-family-past-winners.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('log-load').addEventListener('click', () => $('log-file').click());
  $('log-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const runs = JSON.parse(await file.text()).filter((r) => r && r.id && r.year && Array.isArray(r.winners));
      if (!runs.length) throw new Error('empty');
      const byId = new Map(XMAS.store.getWinLog().concat(runs).map((r) => [r.id, r]));
      XMAS.store.setWinLog([...byId.values()]);
      renderLog();
      $('log-note').textContent = 'Backup loaded';
    } catch { $('log-note').textContent = "That file isn't a winners backup"; }
  });

  function refreshResume() {
    const saved = XMAS.store.getDraw();
    const box = $('resume');
    if (saved && saved.v === 2 && saved.prizes && Array.isArray(saved.winners) && Array.isArray(saved.names)) {
      const done = saved.winners.filter(Boolean).length;
      box.hidden = false;
      $('resume-title').textContent = done >= saved.prizes.length ? 'Draw finished.' : 'Draw in progress.';
      $('resume-btn').textContent = done >= saved.prizes.length ? 'See results' : 'Resume draw';
      $('resume-text').textContent = done >= saved.prizes.length
        ? `All ${saved.prizes.length} winners drawn.`
        : `${done} of ${saved.prizes.length} winners revealed. Pick up where you left off.`;
    } else box.hidden = true;
  }

  function goSetup() {
    XMAS.fx.clear();
    XMAS.ui.show('setup', { badge: 'Pre-show', counter: '' });
    refreshResume();
  }

  $('go-live').addEventListener('click', () => {
    XMAS.audio.unlock();
    if (XMAS.store.getDraw() && !confirm('Start a brand-new draw? The draw in progress will be replaced.')) return;
    XMAS.draw.start(names, usablePrizes(), show);
  });
  $('rehearse-mine').addEventListener('click', () => { XMAS.audio.unlock(); XMAS.draw.start(names, usablePrizes(), show, { rehearsal: true }); });
  /* The snow globe on its own, with four names picked at random. Esc closes it. */
  let watching = false;
  async function watchFilm(b) {
    if (watching) return true;
    if (names.length < 4 || !XMAS.film.has('globe')) return false;
    watching = true;
    const text = b.lastChild.textContent;
    XMAS.film.load('globe');
    for (let i = 0; i < 240 && !XMAS.film.ready('globe'); i++) { b.lastChild.textContent = 'Loading film…'; await new Promise((r) => setTimeout(r, 250)); }
    b.lastChild.textContent = text;
    if (!XMAS.film.ready('globe')) { watching = false; return false; }
    const four = XMAS.random.shuffle(names).slice(0, 4), item = XMAS.prize.parse(usablePrizes()[2] || '');
    const close = (e) => { if (e.key === 'Escape') { e.stopPropagation(); XMAS.film.stop(); } else if (e.key !== 'm' && e.key !== 'M') e.stopPropagation(); };
    addEventListener('keydown', close, true);
    XMAS.audio.carols.duck(0);
    try { await XMAS.film.play('globe', { winner: four[0], order: four.slice(1), label: '3rd prize', prize: item.name || '', status() {}, sp() {} }); } catch (e) { console.error(e); }
    XMAS.film.stop(1);
    XMAS.audio.carols.duck(1);
    removeEventListener('keydown', close, true);
    watching = false;
    return true;
  }
  /* A rehearsal that opens on the scene: only the prizes from that rank up are drawn. */
  document.querySelectorAll('[data-scene]').forEach((b) => b.addEventListener('click', async () => {
    XMAS.audio.unlock();
    if (XMAS.motion.reduce) { XMAS.store.setReduceMotion(false); renderMotion(); validate(); }   // asking for a scene means motion
    if (b.dataset.scene === '3' && await watchFilm(b)) return;
    const prizes = usablePrizes().slice(0, Number(b.dataset.scene));
    if (prizes.length) XMAS.draw.start(names, prizes, { fullTop: 3, rest: 'quick' }, { rehearsal: true });
  }));
  $('rehearse-test').addEventListener('click', () => { XMAS.audio.unlock(); XMAS.draw.start(XMAS.testNames(150), usablePrizes(), show, { rehearsal: true }); });
  $('resume-btn').addEventListener('click', () => {
    XMAS.audio.unlock();
    if (!XMAS.draw.resume(XMAS.store.getDraw())) refreshResume();
  });
  $('discard-btn').addEventListener('click', () => {
    if (!confirm('Discard the draw in progress? Its winners will be lost.')) return;
    XMAS.draw.clear(true);
    refreshResume();
  });
  $('go-players').addEventListener('click', () => { XMAS.audio.unlock(); XMAS.draw.openPlayers(); });

  $('setup').addEventListener('click', (e) => { if (e.target.closest('.seg button, .stepper button, #add-prize, #helpers-btn, #log-btn, .rm')) XMAS.audio.blip(); });

  /* ---- Draw / results controls ---- */
  $('tree-wrap').addEventListener('click', () => XMAS.draw.next());
  $('redraw-btn').addEventListener('click', () => XMAS.draw.redraw());
  $('results-players').addEventListener('click', () => XMAS.draw.openPlayers());
  $('new-draw').addEventListener('click', () => {
    const rehearsing = XMAS.draw.state && XMAS.draw.state.rehearsal;
    if (!confirm(rehearsing ? 'Leave the rehearsal? Nothing from it was saved.' : 'Start over? This clears tonight\'s winners from this browser. Download the results first if you want to keep them.')) return;
    XMAS.draw.clear();
    XMAS.fx.clear();
    goSetup();
  });
  $('download-btn').addEventListener('click', () => {
    const blob = new Blob([XMAS.draw.resultsText()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soon-family-christmas-${XMAS.EVENT_YEAR}-winners.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  /* ---- Sound ---- */
  const soundBtn = $('sound-btn');
  function renderSound() {
    const on = !XMAS.audio.isMuted();
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.setAttribute('aria-label', on ? 'Sound on (M)' : 'Sound off (M)');
    soundBtn.querySelector('use').setAttribute('href', on ? '#i-sound' : '#i-mute');
  }
  const carolBtn = $('carol-btn');
  function renderCarols(on) { carolBtn.setAttribute('aria-pressed', String(on)); carolBtn.classList.toggle('off', !on); carolBtn.title = on ? 'Turn carols off (C)' : 'Turn carols on (C)'; }
  renderCarols(XMAS.audio.carols.on);
  carolBtn.addEventListener('click', () => { XMAS.audio.unlock(); renderCarols(XMAS.audio.carols.toggle()); carolBtn.blur(); });
  function toggleSound() { XMAS.audio.unlock(); XMAS.audio.setMuted(!XMAS.audio.isMuted()); renderSound(); }
  soundBtn.addEventListener('click', toggleSound);

  /* ---- Keyboard: the host drives the show ---- */
  document.addEventListener('keydown', (e) => {
    const typing = e.target instanceof Element && e.target.closest('input, textarea');
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.repeat) { if (current === 'draw' || current === 'results') e.preventDefault(); return; }   // a held key or sticky clicker must not run ahead
    const k = e.key;
    if (k === 'm' || k === 'M') { toggleSound(); return; }
    if (k === 'c' || k === 'C') { XMAS.audio.unlock(); renderCarols(XMAS.audio.carols.toggle()); return; }
    if (current === 'draw') {
      if (k === ' ' || k === 'Enter' || k === 'ArrowRight' || k === 'PageDown') {
        e.preventDefault();
        XMAS.audio.unlock();
        XMAS.draw.next();
      } else if (k === 's' || k === 'S') XMAS.draw.skip();
      else if (k === 'r' || k === 'R') XMAS.draw.redraw();
      else if (k >= '1' && k <= '4') applySpeed(SPEEDS[Number(k) - 1]);
      else if (k === 'Escape') {
        const rehearsing = XMAS.draw.state && XMAS.draw.state.rehearsal;
        if (XMAS.draw.busy && !rehearsing && XMAS.draw.mode === 'prize' && !confirm('Stop this round and go back to setup? Resume draw brings you back to this prize.')) return;
        XMAS.draw.leave();
        goSetup();
      }
    } else if (current === 'results') {
      if (k === 'Escape') goSetup();
      else if (k === 'r' || k === 'R') XMAS.draw.backToLast();   // someone was absent: back to the last winner card to redraw
    }
  });

  /* ---- Boot ---- */
  const savedText = XMAS.store.getNamesText();
  namesBox.value = savedText !== null ? savedText : XMAS.DEFAULT_NAMES.join('\n');
  readNames();
  renderPrizes();
  renderSound();
  renderSpeed();
  XMAS.tree.setTimeScale(XMAS.settings.speed);
  XMAS.app = { names: () => names.slice() };
  goSetup();
})();
