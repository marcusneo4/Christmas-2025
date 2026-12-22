/* TV side of spectator mode: tells the phones what is happening (names only, as it happens, so nothing is
   revealed early), shows the join QR code.
   Phones can never control the draw: the only thing the TV accepts from them is a whitelisted emoji. */
(() => {
  const cfg = window.XMAS_RELAY;
  if (!cfg || !XMAS.relay) return;
  let S = XMAS.spec.blank();
  S.sid = Math.random().toString(36).slice(2, 10);   // a new id each time the TV page loads, so phones can tell sessions apart
  let relay = null, snapTimer = null;

  let base = /\.github\.io$/.test(location.hostname) ? location.origin + location.pathname.replace(/[^/]*$/, '') + 'watch.html' : cfg.watchUrl;
  const join = document.getElementById('join');
    const wrap = document.getElementById('tree-wrap');

  function paintJoin() {
    if (!join) return;
    try { join.querySelector('.join-qr').innerHTML = XMAS.qr.svg(`${base}?c=${cfg.code}`, { quiet: 3 }); } catch (e) { join.hidden = true; }
    join.querySelector('.join-code').textContent = cfg.code;
    join.querySelector('.join-url').textContent = base.replace(/^https?:\/\//, '');
  }
  paintJoin();
  /* Not running from the website itself: point phones at the 2026 address as soon as it exists. */
  if (cfg.watchUrlNew && base === cfg.watchUrl && !/\.github\.io$/.test(location.hostname)) fetch(cfg.watchUrlNew, { cache: 'no-store' }).then((r) => { if (r.ok) { base = cfg.watchUrlNew; paintJoin(); } }).catch(() => {});
  const setDot = (on) => { if (join) join.classList.toggle('online', on); };

  function sendSnap() { if (relay) relay.send('snap', S); }
  function snapSoon() { if (snapTimer) return; snapTimer = setTimeout(() => { snapTimer = null; sendSnap(); }, 250 + Math.random() * 600); }

  relay = XMAS.relay.connect({
    url: cfg.url, key: cfg.key, topic: 'xmas-' + cfg.code,
    onStatus: (s) => { setDot(s === 'online'); if (s === 'online') sendSnap(); },
    onMessage: (ev, p) => { if (ev === 'hello') snapSoon(); }
  });
  setInterval(sendSnap, 20000);                       // keeps phones in step even if a message was missed

  if (join && wrap) new MutationObserver(() => {
    join.classList.toggle('dim', wrap.classList.contains('focus') || wrap.classList.contains('hush') || wrap.classList.contains('rollcall'));
    join.classList.toggle('small', wrap.classList.contains('running') || wrap.classList.contains('celebrate'));   // big and easy to scan between rounds, a corner card while the draw runs
  }).observe(wrap, { attributes: true, attributeFilter: ['class'] });

  XMAS.spectate = {
    emit(type, d) {
      S.seq++;
      XMAS.spec.apply(S, type, d);
      if (relay) relay.send('e', { sid: S.sid, seq: S.seq, type, d });
    },
    get online() { return Boolean(relay && relay.online); }
  };
})();
