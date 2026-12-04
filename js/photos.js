/* Polaroid photos: drift in and out around the tree during the draw, and form a soft collage behind the results.
   Photos come from photos/photos.js; until you add some, small drawn placeholders are used. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- placeholder pictures, drawn once ---- */
  function placeholders() {
    const themes = [
      ['#27406e', '#e9a86b', 'tree'], ['#3b2a5e', '#f08a8a', 'star'], ['#1f4a4a', '#f2d27a', 'gift'],
      ['#4a2733', '#ffd59e', 'snowman'], ['#243b63', '#b9d8ff', 'tree'], ['#4d3a1f', '#ffe08a', 'star'],
      ['#31264f', '#a8e0c0', 'gift'], ['#552a2a', '#f7d9a0', 'snowman']
    ];
    return themes.map(([a, b, kind], i) => {
      const c = document.createElement('canvas');
      c.width = 320; c.height = 260;
      const g = c.getContext('2d');
      const sky = g.createLinearGradient(0, 0, 0, 260);
      sky.addColorStop(0, a); sky.addColorStop(1, b);
      g.fillStyle = sky; g.fillRect(0, 0, 320, 260);
      g.fillStyle = 'rgba(255,255,255,.85)';
      for (let k = 0; k < 40; k++) { g.beginPath(); g.arc((k * 97 + i * 31) % 320, (k * 53 + i * 17) % 160, 1 + (k % 3) * 0.6, 0, 6.3); g.fill(); }
      g.fillStyle = '#eef4fb';
      g.beginPath(); g.ellipse(120, 270, 260, 70, 0, 0, 6.3); g.fill();
      g.beginPath(); g.ellipse(300, 276, 190, 60, 0, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(255,255,255,.95)';
      if (kind === 'tree') { g.fillStyle = '#17452b'; for (let t = 0; t < 3; t++) { g.beginPath(); g.moveTo(160, 60 + t * 38); g.lineTo(160 - 54 + t * -8, 130 + t * 38); g.lineTo(160 + 54 + t * 8, 130 + t * 38); g.fill(); } g.fillStyle = '#f7d36b'; g.beginPath(); g.arc(160, 56, 8, 0, 6.3); g.fill(); }
      if (kind === 'star') { g.fillStyle = '#ffe08a'; g.beginPath(); for (let p = 0; p < 10; p++) { const rr = p % 2 ? 22 : 56, an = p * Math.PI / 5 - Math.PI / 2; g.lineTo(160 + Math.cos(an) * rr, 110 + Math.sin(an) * rr); } g.fill(); }
      if (kind === 'gift') { g.fillStyle = '#b3242f'; g.fillRect(110, 120, 100, 84); g.fillStyle = '#f2d27a'; g.fillRect(155, 120, 10, 84); g.fillRect(110, 154, 100, 10); g.beginPath(); g.ellipse(148, 114, 16, 9, -0.4, 0, 6.3); g.ellipse(172, 114, 16, 9, 0.4, 0, 6.3); g.fill(); }
      if (kind === 'snowman') { g.fillStyle = '#fff'; g.beginPath(); g.arc(160, 178, 40, 0, 6.3); g.arc(160, 120, 28, 0, 6.3); g.fill(); g.fillStyle = '#222'; g.fillRect(150, 112, 4, 4); g.fillRect(166, 112, 4, 4); g.fillStyle = '#e8741f'; g.beginPath(); g.moveTo(160, 120); g.lineTo(184, 124); g.lineTo(160, 128); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '700 16px sans-serif'; g.textAlign = 'center';
      g.fillText('Your photo here', 160, 244);
      return { src: c.toDataURL('image/jpeg', 0.82), caption: '' };
    });
  }

  let pool = null;
  function photos() {
    if (pool) return pool;
    const mine = (window.XMAS_PHOTOS || []).filter((p) => p && p.src);
    pool = mine.length ? mine : placeholders();
    return pool;
  }

  let bag = [];
  function nextPhoto() {
    if (!bag.length) bag = photos().map((_, i) => i).sort(() => Math.random() - 0.5);
    return photos()[bag.pop()];
  }

  function polaroid(p, w) {
    const el = document.createElement('figure');
    el.className = 'polaroid';
    el.style.width = w + 'px';
    const img = document.createElement('img');
    img.src = p.src; img.alt = ''; img.draggable = false;
    el.appendChild(img);
    const cap = document.createElement('figcaption');
    cap.textContent = p.caption || '';
    el.appendChild(cap);
    return el;
  }

  /* ---- draw screen: polaroids float in the open spaces around the tree ---- */
  const SLOTS = [
    { x: [630, 900], y: [110, 440] }, { x: [1560, 1840], y: [100, 430] },
    { x: [610, 860], y: [500, 700] }, { x: [1660, 1860], y: [480, 700] }
  ];
  const layer = document.getElementById('photo-layer');
  const draw = document.getElementById('draw');
  const taken = new Set();
  let timer = null;

  const calm = () => {
    const w = document.getElementById('tree-wrap');
    return w.classList.contains('focus') || w.classList.contains('hush') || w.classList.contains('rollcall') || w.classList.contains('celebrate');
  };

  function spawn() {
    const free = SLOTS.map((_, i) => i).filter((i) => !taken.has(i));
    if (!free.length) return;
    const si = free[Math.floor(Math.random() * free.length)];
    taken.add(si);
    const s = SLOTS[si];
    const w = 170 + Math.random() * 50;
    const el = polaroid(nextPhoto(), w);
    const x = s.x[0] + Math.random() * (s.x[1] - s.x[0] - w);
    const y = s.y[0] + Math.random() * (s.y[1] - s.y[0] - w * 0.95);
    const rot = (Math.random() - 0.5) * 16;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    layer.appendChild(el);
    const hold = 6 + Math.random() * 3;
    const tl = gsap.timeline({ onComplete: () => { el.remove(); taken.delete(si); } });
    tl.fromTo(el, { opacity: 0, y: 26, rotation: rot - 6, scale: 0.94 }, { opacity: 0.92, y: 0, rotation: rot, scale: 1, duration: 1.6, ease: 'power2.out' })
      .to(el, { y: -34, rotation: rot + (Math.random() - 0.5) * 4, duration: hold, ease: 'sine.inOut' }, 0.4)
      .to(el, { opacity: 0, duration: 1.4, ease: 'power1.in' }, '>-1.4');
    el._tl = tl;
  }

  function sweepAway() {
    layer.querySelectorAll('.polaroid').forEach((el) => {
      if (el._leaving) return; el._leaving = true;
      if (el._tl) el._tl.kill();
      gsap.to(el, { opacity: 0, duration: 0.9, onComplete: () => { el.remove(); } });
    });
    taken.clear();
  }

  function tick() {
    if (!draw.classList.contains('active') || reduce.matches) { if (!draw.classList.contains('active')) sweepAway(); return; }
    if (calm()) { if (taken.size) sweepAway(); return; }
    if (taken.size < 3) spawn();
  }
  timer = setInterval(tick, 2400);
  // react at once when the tension phases begin, so a photo never sits behind a bauble
  new MutationObserver(() => { if (calm()) sweepAway(); }).observe(document.getElementById('tree-wrap'), { attributes: true, attributeFilter: ['class'] });

  /* ---- results: a soft collage behind the winners list ---- */
  const rlayer = document.getElementById('results-photos');
  const results = document.getElementById('results');
  let collageOn = false;
  function collage() {
    rlayer.innerHTML = '';
    const n = 11;
    for (let i = 0; i < n; i++) {
      const w = 190 + Math.random() * 90;
      const el = polaroid(nextPhoto(), w);
      
      const cols = 4, ci = i % cols, ri = Math.floor(i / cols);
      el.style.left = (40 + ci * 450 + Math.random() * 200) + 'px';
      el.style.top = (30 + ri * 330 + (ci % 2) * 90 + Math.random() * 80) + 'px';
      rlayer.appendChild(el);
      const rot = (Math.random() - 0.5) * 22;
      gsap.fromTo(el, { opacity: 0, y: 30, rotation: rot - 8 }, { opacity: 0.22, y: 0, rotation: rot, duration: 1.8, delay: 0.3 + i * 0.22, ease: 'power2.out' });
      if (!reduce.matches) gsap.to(el, { y: -16 - Math.random() * 12, duration: 5 + Math.random() * 4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: Math.random() * 3 });
    }
  }
  setInterval(() => {
    const on = results.classList.contains('active');
    if (on && !collageOn) { collageOn = true; collage(); }
    if (!on && collageOn) { collageOn = false; gsap.killTweensOf('#results-photos .polaroid'); rlayer.innerHTML = ''; }
  }, 500);

  XMAS.photos = { count: () => photos().length, spawn, sweepAway };
})();
