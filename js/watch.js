/* Phone spectator: watches the TV's draw over the relay. It only listens; it cannot control anything. */
(() => {
  const $ = (id) => document.getElementById(id);
  const app = $('app');
  const cfg = window.XMAS_RELAY;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const code = ((new URLSearchParams(location.search).get('c') || cfg.code).replace(/[^0-9a-z]/gi, '').slice(0, 12)) || cfg.code;
  $('code').value = code;
  $('codeform').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('code').value.replace(/[^0-9a-z]/gi, '');
    if (v) location.search = '?c=' + v;
  });

  let S = XMAS.spec.blank();
  let got = false, online = false;
  let me = null;
  try { me = localStorage.getItem('xmas.me') || null; } catch (e) { /* private mode */ }

  const vibrate = (p) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (e) { /* not supported */ } };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------------- connection ---------------- */
  let helloTimer = null, helloTries = 0, lastResync = 0;
  const relay = XMAS.relay.connect({
    url: cfg.url, key: cfg.key, topic: 'xmas-' + code,
    onStatus(s) {
      online = s === 'online';
      if (online) { helloTries = 0; hello(); clearInterval(helloTimer); helloTimer = setInterval(() => { if (got || helloTries > 10) clearInterval(helloTimer); else hello(); }, 4000); }
      renderConn();
    },
    onMessage(ev, p) {
      if (ev === 'snap') { onSnap(p); }
      else if (ev === 'e') { onEvent(p); }
    }
  });
  function hello() { helloTries++; relay.send('hello', { t: Date.now() }); }
  function resync() { if (Date.now() - lastResync > 3000) { lastResync = Date.now(); hello(); } }

  function renderConn() {
    const c = $('conn');
    c.className = 'conn ' + (online ? 'online' : 'connecting');
    $('conn-t').textContent = online ? (got ? 'Live' : 'Connected') : 'Connecting…';
    if (S.screen === 'wait') {
      $('wait-h').textContent = online ? (got && S.text ? 'Paused' : 'Waiting for the draw to start…') : 'Connecting…';
      $('wait-p').textContent = !online ? 'If this takes long, check your internet connection and the room code.' : (got && S.text) ? S.text : 'Keep this page open. It will start by itself when the lights go on at the TV.';
    }
  }

  /* ---------------- the lights ---------------- */
  const PAL = ['#ffcf5a', '#ff5a5a', '#5aa8ff', '#7be08a', '#ff8ad8', '#ffa348'];
  let dots = [], rosterKey = '';
  const tree = $('tree');
  const tg = tree.getContext('2d');
  let tw = 0, th = 0;

  function sizeTree() {
    const r = tree.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    tw = r.width; th = r.height;
    tree.width = Math.max(1, Math.round(tw * dpr)); tree.height = Math.max(1, Math.round(th * dpr));
    tg.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', sizeTree);

  function buildDots(instant) {
    const names = S.roster;
    rosterKey = names.join('|');
    const n = names.length || 1;
    const turns = Math.max(4, Math.min(10, n / 12));
    const aliveSet = new Set(S.alive);
    dots = names.map((name, i) => {
      const t = (i + 0.5) / n;
      const y = 0.17 + t * 0.76;
      const half = ((y - 0.06) / 0.87) * 0.46;
      const x = 0.5 + Math.sin(t * turns * Math.PI * 2) * half * 0.84;
      const on = aliveSet.has(name);
      return { name, x, y, color: PAL[hash(name) % PAL.length], on, a: instant && on && S.on ? 1 : 0, born: 0, dieAt: 0, nm: 0 };
    });
  }
  function syncDots(instant) { if (S.roster.join('|') !== rosterKey || dots.length !== S.roster.length) buildDots(instant); }

  const lit = (d, now) => S.on && (d.on ? now >= d.born : now < d.dieAt);

  function drawTree(now) {
    tg.clearRect(0, 0, tw, th);
    // the tree
    const cx = tw / 2, top = th * 0.06, bot = th * 0.93, hw = tw * 0.46;
    const g = tg.createLinearGradient(0, top, 0, bot);
    g.addColorStop(0, '#0f3320'); g.addColorStop(1, '#071a10');
    tg.fillStyle = g;
    tg.beginPath(); tg.moveTo(cx, top); tg.lineTo(cx + hw, bot); tg.quadraticCurveTo(cx, bot + th * 0.04, cx - hw, bot); tg.closePath(); tg.fill();
    tg.fillStyle = 'rgba(255,255,255,.07)';
    for (let k = 1; k < 6; k++) { const y = top + (bot - top) * (k / 6); const w = hw * ((y - top) / (bot - top)); tg.beginPath(); tg.ellipse(cx, y, w * 0.95, th * 0.018, 0, 0, Math.PI); tg.fill(); }
    // star
    const sr = Math.max(7, tw * 0.035);
    tg.fillStyle = S.mode === 'win' ? '#ffe08a' : '#8a6e2c';
    tg.beginPath(); for (let p = 0; p < 10; p++) { const rr = p % 2 ? sr * 0.45 : sr; const an = (p * Math.PI) / 5 - Math.PI / 2; tg.lineTo(cx + Math.cos(an) * rr, top - sr * 0.3 + Math.sin(an) * rr); } tg.fill();
    // bulbs
    const r = Math.max(3, Math.min(9, Math.sqrt((tw * th * 0.33) / Math.max(1, dots.length)) * 0.3));
    let litCount = 0;
    dots.forEach((d) => {
      const want = lit(d, now) ? 1 : 0;
      if (want) litCount++;
      if (want > d.a) d.a = Math.min(1, d.a + 0.07); else if (want < d.a) { d.a = Math.max(0, d.a - 0.04); if (d.a > 0.12 && d.a < 0.9 && Math.random() < 0.3) d.a *= 0.55; }
      let a = d.a;
      if (d.nm && now - d.nm < 700) a *= 1 - 0.92 * Math.sin((Math.PI * (now - d.nm)) / 700);
      const x = d.x * tw, y = d.y * th;
      tg.fillStyle = 'rgba(70,82,104,.6)';
      tg.beginPath(); tg.ellipse(x, y, r * 0.8, r, 0, 0, 6.3); tg.fill();
      if (a > 0.02) {
        tg.globalAlpha = a * 0.18; tg.fillStyle = d.color; tg.beginPath(); tg.arc(x, y, r * 2.8, 0, 6.3); tg.fill();
        tg.globalAlpha = a * 0.35; tg.beginPath(); tg.arc(x, y, r * 1.7, 0, 6.3); tg.fill();
        tg.globalAlpha = a; tg.beginPath(); tg.ellipse(x, y, r * 0.8, r, 0, 0, 6.3); tg.fill();
        tg.fillStyle = '#fff'; tg.globalAlpha = a * 0.8; tg.beginPath(); tg.arc(x - r * 0.2, y - r * 0.3, r * 0.28, 0, 6.3); tg.fill();
        tg.globalAlpha = 1;
      }
      if (me && d.name === me) {
        tg.strokeStyle = '#fff'; tg.lineWidth = 2; tg.globalAlpha = 0.6 + 0.4 * Math.sin(now / 250);
        tg.beginPath(); tg.arc(x, y, r * 2.1 + 1.5 * Math.sin(now / 250), 0, 6.3); tg.stroke(); tg.globalAlpha = 1;
      }
    });
    return litCount;
  }

  let lastCount = null, lastCountAt = 0;
  function frame(now) {
    if (!document.hidden && app.dataset.view === 'live' && app.dataset.mode === 'lights') {
      const c = drawTree(now);
      if (now - lastCountAt > 120) { lastCountAt = now; updateCount(c); updateMine(now); }
    }
    requestAnimationFrame(frame);
  }
  function updateCount(c) {
    if (S.on && S.mode === 'lights') { if (c !== lastCount) { lastCount = c; $('num').textContent = c; } }
    else if (S.num !== null && String(S.num) !== $('num').textContent) $('num').textContent = S.num;
  }
  function popNum() { const n = $('num'); n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }

  /* ---------------- chips (names still glowing, once there are few enough to read) ---------------- */
  const chipMap = new Map();
  function syncChips() {
    const list = $('chips');
    const show = S.on && S.mode === 'lights' && S.alive.length <= 70 && S.alive.length > 0;
    if (!show) { if (S.mode === 'lights' && !S.on) { list.innerHTML = ''; chipMap.clear(); } return; }
    const alive = new Set(S.alive), now = performance.now();
    chipMap.forEach((li, name) => {
      if (alive.has(name)) return;
      const dt = dots.find((d) => d.name === name);
      li.style.transitionDelay = Math.max(0, dt && dt.dieAt ? dt.dieAt - now : 0) + 'ms';
      li.classList.add('dying');
      chipMap.delete(name);
      setTimeout(() => li.remove(), Math.max(0, dt && dt.dieAt ? dt.dieAt - now : 0) + 1300);
    });
    S.alive.slice().sort((a, b) => a.localeCompare(b)).forEach((name) => {
      if (chipMap.has(name)) return;
      const li = document.createElement('li');
      li.textContent = name;
      if (name === me) li.classList.add('me');
      list.appendChild(li);
      chipMap.set(name, li);
    });
  }

  /* ---------------- my name ---------------- */
  let mineKey = '';
  function mineState(now) {
    if (!me || S.screen === 'wait') return null;
    const game = S.prize && S.prize.label === 'Game time';
    const won = !game && (S.winners.find((w) => w.who === me) || (S.mode === 'win' && S.win && ((S.win.name === me && { prize: S.win.prize }) || (S.win.lines || []).find((l) => l.who === me))));
    if (won) return { k: 'won', t: `That's you! You won ${(won.prize || '').replace(/^.*? · /, '') || 'a prize'}` };
    if (S.screen === 'results') return null;
    if (S.mode !== 'lights') {
      const b = S.baubles.find((x) => x.name === me);
      if (b) return b.gone ? { k: 'out', t: 'Your bauble shattered' } : { k: 'final', t: `You're in the final ${S.baubles.filter((x) => !x.gone).length}!` };
    }
    if (!S.roster.includes(me)) return S.roster.length ? { k: 'out', t: "You're not in this round" } : null;
    if (!S.on) return { k: 'glow', t: "You're on the tree" };
    const d = dots.find((x) => x.name === me);
    if (S.mode === 'lights' && d && lit(d, now)) return { k: 'glow', t: 'Your light is still on' };
    return { k: 'out', t: 'Your light went out' };
  }
  function updateMine(now = performance.now()) {
    const el = $('mine');
    const st = mineState(now);
    if (!st) { el.hidden = true; mineKey = ''; return; }
    const key = st.k + st.t;
    el.hidden = false;
    $('mine-t').textContent = (me ? me + ' · ' : '') + st.t;
    if (key === mineKey) return;
    const prev = mineKey; mineKey = key;
    el.className = 'mine ' + st.k;
    if (prev) {
      void el.offsetWidth; el.classList.add('flash');
      if (st.k === 'out' && prev.startsWith('glow')) vibrate([180, 80, 180]);
      else if (st.k === 'final') vibrate([90, 50, 90]);
      else if (st.k === 'won') vibrate([200, 100, 200, 100, 450]);
    }
  }
  function setMe(name) {
    me = name || null;
    try { if (me) localStorage.setItem('xmas.me', me); else localStorage.removeItem('xmas.me'); } catch (e) { /* ignore */ }
    chipMap.forEach((li, n) => li.classList.toggle('me', n === me));
    mineKey = '';
    renderFind(); updateMine(); renderResults(); buildBaubles(true);
  }
  function renderFind() { const f = $('find'); f.classList.toggle('has', !!me); f.textContent = me ? `${me} · change` : 'Find my name'; }

  const sheet = $('sheet');
  function openSheet() { sheet.hidden = false; $('q').value = ''; renderNames(); setTimeout(() => $('q').focus(), 50); }
  function renderNames() {
    const q = $('q').value.trim().toLowerCase();
    const all = Array.from(new Set(S.roster.concat(S.winners.map((w) => w.who)))).sort((a, b) => a.localeCompare(b));
    const ul = $('names'); ul.innerHTML = '';
    const list = all.filter((n) => !q || n.toLowerCase().includes(q));
    if (!all.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'Names appear here once the draw is set up on the TV.'; ul.appendChild(li); }
    else if (!list.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'No match. Check the spelling.'; ul.appendChild(li); }
    list.forEach((n) => { const li = document.createElement('li'); li.textContent = n; if (n === me) li.className = 'cur'; li.addEventListener('click', () => { setMe(n); sheet.hidden = true; }); ul.appendChild(li); });
    $('clear-me').hidden = !me;
  }
  $('find').addEventListener('click', openSheet);
  $('q').addEventListener('input', renderNames);
  $('sheet-close').addEventListener('click', () => { sheet.hidden = true; });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.hidden = true; });
  $('clear-me').addEventListener('click', () => { setMe(null); sheet.hidden = true; });

  /* ---------------- baubles (final four and the duel) ---------------- */
  const BB = ['#c8102e', '#0e9a62', '#1d5fd6', '#8b3fd9'];   // same four jewel colours as the TV
  let arriveNext = false;                                      // true when the lights have just lifted off the tree
  let bbKey = '';
  const bbEls = new Map();
  function crackPaths(name) {
    const r = rng(hash(name) || 1), out = [];
    for (let k = 0; k < 5; k++) {
      const a0 = k * 1.26 + r() * 0.9, sx = 50 + (r() - 0.5) * 16, sy = 56 + (r() - 0.5) * 16;
      let d = `M${sx.toFixed(1)} ${sy.toFixed(1)}`, x = sx, y = sy, a = a0;
      for (let s = 0; s < 4; s++) { a += (r() - 0.5) * 0.9; const l = 8 + r() * 7; x += Math.cos(a) * l; y += Math.sin(a) * l; d += `L${x.toFixed(1)} ${y.toFixed(1)}`;
        if (s === 1) { const b = a + (r() > 0.5 ? 0.9 : -0.9); d += `M${x.toFixed(1)} ${y.toFixed(1)}L${(x + Math.cos(b) * 12).toFixed(1)} ${(y + Math.sin(b) * 12).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}`; } }
      out.push(d);
    }
    return out;
  }
  function buildBaubles(force) {
    const key = S.baubles.map((b) => b.name).join('|');
    if (!force && key === bbKey) return;
    bbKey = key;
    const box = $('baubles'); box.innerHTML = ''; bbEls.clear();
    box.classList.toggle('two', S.baubles.length <= 2);
    S.baubles.forEach((b, i) => {
      const c = BB[i % BB.length];
      const el = document.createElement('div');
      el.className = 'bb';
      const lt = `color-mix(in srgb, ${c} 55%, #fff)`, dk = `color-mix(in srgb, ${c} 45%, #000)`, xdk = `color-mix(in srgb, ${c} 18%, #000)`;
      el.innerHTML = `<i class="cone"></i><svg viewBox="0 0 100 100" aria-hidden="true"><defs>
        <radialGradient id="bg${i}" cx="42%" cy="40%" r="62%"><stop offset="0" style="stop-color:${lt}"/><stop offset=".32" style="stop-color:${c}"/><stop offset=".72" style="stop-color:${dk}"/><stop offset="1" style="stop-color:${xdk}"/></radialGradient>
        <radialGradient id="bt${i}" cx="58%" cy="90%" r="44%"><stop offset="0" style="stop-color:${lt}" stop-opacity=".85"/><stop offset="1" style="stop-color:${c}" stop-opacity="0"/></radialGradient>
        <linearGradient id="bw${i}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <linearGradient id="gd${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5e420c"/><stop offset=".34" stop-color="#f7df98"/><stop offset=".6" stop-color="#b98a26"/><stop offset=".9" stop-color="#e9c775"/><stop offset="1" stop-color="#5e420c"/></linearGradient></defs>
        <circle cx="50" cy="5.5" r="3" fill="none" stroke="#d9ae4a" stroke-width="1.3"/>
        <rect x="42" y="8" width="16" height="9" rx="3" fill="url(#gd${i})"/>
        <circle cx="50" cy="57" r="41" fill="url(#bg${i})"/><circle cx="50" cy="57" r="41" fill="url(#bt${i})"/>
        <path d="M23 47 C25 33 37 23 50 21.5 C44 26 39 32 37 41 C35 46 29 49 23 47Z" fill="url(#bw${i})" opacity=".9"/>
        <path d="M79 72 C77 82 69 90 59 93" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round" fill="none"/>
        <circle cx="50" cy="57" r="40.4" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".9"/>
        <circle cx="66" cy="36" r="1.2" fill="#ffd56b"/><circle cx="29" cy="74" r="1" fill="#ffe6a8"/><circle cx="76" cy="66" r=".9" fill="#9fd0ff"/>
        <circle class="heat" cx="50" cy="57" r="41" fill="#fff"/>
        <g class="crk">${crackPaths(b.name).map((d) => `<path d="${d}"/>`).join('')}</g></svg><span class="nm"></span>`;
      if (arriveNext) { el.classList.add('arrive'); el.style.animationDelay = i * 0.32 + 's'; el.style.setProperty('--dl', i * 0.32 + 's'); }
      el.querySelector('.nm').textContent = b.name;
      if (b.name === me) el.classList.add('mine');
      el.style.setProperty('--c', c);
      box.appendChild(el);
      bbEls.set(b.name, el);
    });
    syncBaubles();
    if (arriveNext) setTimeout(() => box.querySelectorAll('.arrive').forEach((e) => e.classList.remove('arrive')), 3800);
    arriveNext = false;
  }
  function syncBaubles() {
    box_spot();
    S.baubles.forEach((b) => {
      const el = bbEls.get(b.name); if (!el) return;
      el.querySelectorAll('.crk path').forEach((p, i) => p.classList.toggle('on', i < b.level));
      el.classList.toggle('lit', S.lit === b.name);
      if (b.gone && !el.classList.contains('gone')) { el.classList.add('gone'); setTimeout(() => el.classList.add('done'), 800); }
    });
  }
  function box_spot() { $('baubles').classList.toggle('spot', !!S.lit); }
  function shake(name) { const el = bbEls.get(name); if (!el || el.classList.contains('gone')) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function shards(name) {
    const el = bbEls.get(name); if (!el || reduce) return;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('i'); s.className = 'shard';
      const a = Math.random() * 6.283, d = 80 + Math.random() * 140;
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 40 + 'px'); s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      s.style.setProperty('--c', el.style.getPropertyValue('--c'));
      el.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  }

  /* ---------------- reveal and results ---------------- */
  /* A prize picture from the TV. Only the pictures that come with the site are ever loaded. */
  function setTile(id, src, price) {
    const f = $(id), cash = src === 'cash' && XMAS.cash, amount = cash ? Number(String(price || '').replace(/[^\d.]/g, '')) || 0 : null;
    const old = f.querySelector('.cash');
    f.classList.toggle('money', Boolean(cash));
    if (old && old.dataset.v !== String(amount)) old.remove();
    if (cash) { f.hidden = false; if (!f.querySelector('.cash')) { const c = XMAS.cash.picture(amount); c.dataset.v = amount; f.append(c); } return; }
    const ok = /^prizes\/[\w-]+\.(jpg|svg)$/.test(src || '');
    f.hidden = !ok;
    if (ok && f.firstElementChild.getAttribute('src') !== src) f.firstElementChild.src = src;
  }
  const priced = (name, price) => [name, price && !String(name).startsWith('$') ? price : ''].filter(Boolean).join(' · ');
  function renderWin(fresh) {
    const w = $('win');
    if (S.mode !== 'win' || !S.win) { w.classList.remove('closed'); return; }
    const d = S.win, multi = !!d.lines;
    w.classList.toggle('multi', multi);
    $('win-label').textContent = d.label || '';
    $('win-name').textContent = d.name || '';
    $('win-prize').textContent = priced(d.prize || '', d.price);
    setTile('win-tile', multi ? '' : d.img, d.price);
    const ul = $('win-list'); ul.innerHTML = '';
    (d.lines || []).forEach((l) => { const li = document.createElement('li'); li.innerHTML = '<span class="r"></span><b class="w"></b>'; li.children[0].textContent = `${l.rank} · ${l.prize}`; li.children[1].textContent = l.who; ul.appendChild(li); });
    const mine = !!me && (d.name === me || (d.lines || []).some((l) => l.who === me));
    $('win-me').hidden = !mine;
    if (fresh) w.classList.remove('closed');
  }
  $('win').addEventListener('click', () => $('win').classList.add('closed'));
  function renderResults() {
    const ol = $('res'); ol.innerHTML = '';
    S.winners.forEach((w, i) => {
      const li = document.createElement('li');
      if (i === 0) li.classList.add('first');
      if (w.who === me) li.classList.add('me');
      li.innerHTML = '<span class="l"></span><span class="p"></span><b class="who"></b>';
      li.children[0].textContent = w.label; li.children[1].textContent = priced(w.prize, w.price); li.children[2].textContent = w.who;
      ol.appendChild(li);
    });
  }

  /* ---------------- putting it together ---------------- */
  function renderAll(instant) {
    const live = S.screen === 'live';
    app.dataset.view = live ? 'live' : S.screen === 'results' ? 'results' : 'wait';
    app.dataset.mode = live ? S.mode : 'lights';
    $('badge').hidden = !(S.rehearsal && S.screen !== 'wait');
    if (S.prize) { $('p-label').textContent = S.prize.label || ''; $('p-name').textContent = S.prize.name || ''; $('p-price').textContent = S.prize.price || ''; setTile('p-tile', S.prize.img, S.prize.price); }
    $('txt').textContent = S.text || '';
    if (!(S.on && S.mode === 'lights')) $('num').textContent = S.num === null ? '' : S.num;
    syncDots(instant);
    syncChips();
    buildBaubles(false); syncBaubles();
    renderWin(false);
    renderResults();
    renderFind();
    updateMine();
    renderConn();
    if (sheet.hidden === false) renderNames();
  }

  function onSnap(p) {
    if (!p || typeof p !== 'object') return;
    if (got && p.sid === S.sid && p.seq === S.seq) return;    // nothing new: don't redraw (baubles would flicker)
    const first = !got; got = true;
    S = Object.assign(XMAS.spec.blank(), p);
    buildDots(true); chipMap.clear(); $('chips').innerHTML = '';
    bbKey = ''; mineKey = '';
    renderAll(true);
    renderWin(first);
  }

  function onEvent(p) {
    if (!p || !p.type) return;
    if (p.sid !== S.sid) { resync(); return; }         // a different (or restarted) TV session: wait for its snapshot
    if (p.seq <= S.seq) return;
    if (p.seq > S.seq + 1) resync();
    const type = p.type, d = p.d || {}, now = performance.now();
    if (type === 'cut') {
      const keep = new Set(d.keep);
      dots.forEach((dt) => { if (dt.on && !keep.has(dt.name)) { dt.on = false; dt.dieAt = now + Math.random() * d.dur * 0.85; } });
      const keepers = dots.filter((dt) => dt.on);
      for (let i = 0; i < Math.min(5, Math.ceil(keepers.length * 0.05)); i++) keepers[Math.floor(Math.random() * keepers.length)].nm = now + Math.random() * d.dur * 0.7;
      setTimeout(popNum, d.dur + 400);
    }
    S.seq = p.seq - 1;
    XMAS.spec.apply(S, type, d);
    S.seq = p.seq;
    if (type === 'round') { buildDots(false); chipMap.clear(); $('chips').innerHTML = ''; bbKey = ''; mineKey = ''; $('win').classList.remove('closed'); }
    if (type === 'pool') {
      buildDots(false);
      chipMap.clear(); $('chips').innerHTML = '';
      const n = dots.length;
      dots.forEach((dt, i) => { dt.born = now + 400 + (i / n) * 2800 + Math.random() * 120; });
    }
    if (type === 'hit') { shake(d.name); if (d.name === me) vibrate(18); }
    if (type === 'burst') { buildBaubles(false); syncBaubles(); shards(d.name); if (d.name === me) vibrate([60, 40, 160]); }
    if (type === 'baubles') { bbKey = ''; arriveNext = !reduce; }
    renderAll(false);
    if (type === 'win') renderWin(true);
    if (type === 'winners' || type === 'screen') renderResults();
  }

  /* ---------------- small things: snow, wake lock ---------------- */
  (() => {
    const c = $('snow'), g = c.getContext('2d');
    let w = 0, h = 0, flakes = [];
    function size() { const dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    flakes = Array.from({ length: 46 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.6, s: Math.random() * 6 }));
    if (reduce) return;
    (function loop() {
      if (!document.hidden) {
        g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.55)';
        flakes.forEach((f) => { f.y += f.v; f.s += 0.012; if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; } g.beginPath(); g.arc(f.x + Math.sin(f.s) * 10, f.y, f.r, 0, 6.3); g.fill(); });
      }
      requestAnimationFrame(loop);
    })();
  })();
  let lock = null;
  async function keepAwake() { try { if (navigator.wakeLock && !document.hidden) lock = await navigator.wakeLock.request('screen'); } catch (e) { /* not allowed */ } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { keepAwake(); if (online) hello(); } });
  keepAwake();

  sizeTree();
  renderAll(true);
  requestAnimationFrame(frame);
  new ResizeObserver(sizeTree).observe(tree);
})();
