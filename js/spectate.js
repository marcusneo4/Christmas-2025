/* TV side of spectator mode: tells the phones what is happening (names only, as it happens, so nothing is
   revealed early), shows the join QR code, and floats phone emoji reactions up the screen.
   Phones can never control the draw: the only thing the TV accepts from them is a whitelisted emoji. */
(() => {
  const cfg = window.XMAS_RELAY;
  if (!cfg || !XMAS.relay) return;
  let S = XMAS.spec.blank();
  S.sid = Math.random().toString(36).slice(2, 10);   // a new id each time the TV page loads, so phones can tell sessions apart
  let relay = null, snapTimer = null;

  const base = /\.github\.io$/.test(location.hostname) ? location.origin + location.pathname.replace(/[^/]*$/, '') + 'watch.html' : cfg.watchUrl;
  const link = `${base}?c=${cfg.code}`;
  const join = document.getElementById('join');
  const layer = document.getElementById('react-layer');
  const wrap = document.getElementById('tree-wrap');

  if (join) {
    try { join.querySelector('.join-qr').innerHTML = XMAS.qr.svg(link, { quiet: 2 }); } catch (e) { join.hidden = true; }
    join.querySelector('.join-code').textContent = cfg.code;
    join.querySelector('.join-url').textContent = base.replace(/^https?:\/\//, '');
  }
  const setDot = (on) => { if (join) join.classList.toggle('online', on); };

  function sendSnap() { if (relay) relay.send('snap', S); }
  function snapSoon() { if (snapTimer) return; snapTimer = setTimeout(() => { snapTimer = null; sendSnap(); }, 250 + Math.random() * 600); }

  /* ---- emoji reactions from phones ---- */
  const EMOJI = ['🎉', '😱', '🙏'];
  let stamps = [];
  let rxCount = 0, rxAt = 0;
  function react(p) {
    const t = performance.now();
    if (t - rxAt > 1000) { rxAt = t; rxCount = 0; }
    if (++rxCount === 10 && relay) relay.send('rx', {});   // too many: tell phones to pause sending for a few seconds
    if (!layer || !p || !EMOJI.includes(p.e)) return;
    if (S.mode === 'dark' || S.mode === 'ember' || wrap.classList.contains('hush') || document.getElementById('blackout').classList.contains('on')) return;
    const now = performance.now();
    stamps = stamps.filter((t) => now - t < 1000);
    if (stamps.length >= 8 || layer.childElementCount >= 30) return;
    stamps.push(now);
    const el = document.createElement('span');
    el.className = 'react';
    el.textContent = p.e;
    el.style.setProperty('--x', 60 + Math.random() * 1760 + 'px');
    el.style.setProperty('--s', 0.8 + Math.random() * 0.9);
    el.style.setProperty('--sway', (Math.random() * 2 - 1) * 70 + 'px');
    el.style.setProperty('--d', 4 + Math.random() * 2 + 's');
    el.addEventListener('animationend', () => el.remove());
    layer.appendChild(el);
  }

  relay = XMAS.relay.connect({
    url: cfg.url, key: cfg.key, topic: 'xmas-' + cfg.code,
    onStatus: (s) => { setDot(s === 'online'); if (s === 'online') sendSnap(); },
    onMessage: (ev, p) => { if (ev === 'hello') snapSoon(); else if (ev === 'r') react(p); }
  });
  setInterval(sendSnap, 20000);                       // keeps phones in step even if a message was missed

  if (join && wrap) new MutationObserver(() => {
    join.classList.toggle('dim', wrap.classList.contains('focus') || wrap.classList.contains('hush') || wrap.classList.contains('rollcall'));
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
