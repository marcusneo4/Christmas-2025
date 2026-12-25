/* The big scenes for the top three prizes. Santa's last delivery is played here:
   everything you see is a Blender render (art/c-*) moved about by GSAP, with a clumsy penguin called Pip.
   The winner is already drawn before a scene starts. The scene only reveals it, and the order the others
   drop out is shuffled. */
(() => {
  const reduce = XMAS.reduceMQ;
  const A = () => XMAS.audio;
  const NAMES = ['chimney', 'house-dark', 'house-lit', 'pen-flap', 'pen-stand', 'santa-legs', 'santa-pop'];
  const src = (n) => `art/c-${n}.webp`;
  const loaded = NAMES.map((n) => { const i = new Image(); i.decoding = 'async'; i.src = src(n); return i; });
  const STOP = Symbol('stop');
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const COLORS = ['#ff5a5a', '#47d68a', '#56a8ff', '#c07bff', '#ffd56b'];

  let cur = null;                                             // the scene on screen

  /* ---------- A scene: its layer, its props and its own particles ---------- */
  function create(cls) {
    const root = document.createElement('div');
    root.className = 'cine ' + cls;
    root.innerHTML = '<div class="cine-cam"><div class="cine-bg"></div></div><canvas class="cine-fx" width="1920" height="1080"></canvas><div class="cine-ui"></div><i class="cine-black"></i><i class="cine-flash"></i>';
    document.getElementById('stage').append(root);
    const sc = {
      root, dead: false, pending: new Set(), parts: [], emitters: [],
      cam: root.querySelector('.cine-cam'), ui: root.querySelector('.cine-ui'),
      black: root.querySelector('.cine-black'), flashEl: root.querySelector('.cine-flash'),
      g: root.querySelector('canvas').getContext('2d')
    };
    sc.tick = (time, delta) => step(sc, Math.min(0.05, delta / 1000) * gsap.globalTimeline.timeScale());
    gsap.ticker.add(sc.tick);
    gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.5 });
    return sc;
  }
  function destroy(sc) {
    if (!sc || sc.dead) return;
    sc.dead = true;
    gsap.ticker.remove(sc.tick);
    sc.pending.forEach((stop) => stop());
    sc.pending.clear();
    gsap.killTweensOf([sc.root, ...sc.root.querySelectorAll('*')]);
    sc.root.remove();
  }
  /* Every pause goes through here, so leaving the draw ends the scene at once and the speed keys still work. */
  function wait(sc, s) {
    return new Promise((res, rej) => {
      if (sc.dead) { rej(STOP); return; }
      const stop = () => { call.kill(); rej(STOP); };
      const call = gsap.delayedCall(s, () => { sc.pending.delete(stop); res(); });
      sc.pending.add(stop);
    });
  }

  /* ---------- Props ---------- */
  function put(el, x, y, parent) {
    parent.append(el);
    gsap.set(el, { x, y, xPercent: -50, yPercent: -50 });
    return el;
  }
  function prop(sc, name, x, y, w, parent, cls = '') {
    const i = document.createElement('img');
    i.src = src(name); i.alt = ''; i.draggable = false;
    i.className = 'cp ' + cls; i.style.width = w + 'px';
    return put(i, x, y, parent || sc.cam);
  }
  function box(sc, cls, x, y, parent, html = '') {
    const d = document.createElement('div');
    d.className = 'cp ' + cls; d.innerHTML = html;
    return put(d, x, y, parent || sc.cam);
  }
  const swap = (el, name) => { el.src = src(name); };
  /* The biggest size at which the text is at most `max` wide (measured off screen, so zooms don't matter). */
  const ruler = document.createElement('canvas').getContext('2d');
  function fit(el, max, start) {
    const family = getComputedStyle(el).fontFamily;
    let s = start;
    for (; s > 24; s -= 2) { ruler.font = `900 ${s}px ${family}`; if (ruler.measureText(el.textContent).width <= max) break; }
    el.style.fontSize = s + 'px';
  }

  /* ---------- Words ---------- */
  /* The narrator, along the bottom. */
  function say(sc, text) {
    let c = sc.ui.querySelector('.c-say');
    if (!c) { c = box(sc, 'c-say', 960, 1010, sc.ui); }
    gsap.set(c, { y: sc.sayY || 1010 });
    c.textContent = text;
    gsap.fromTo(c, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.4)', overwrite: true });
  }
  /* A comic-book shout. */
  function shout(sc, text, x, y, color = '#ffd56b', size = 130, hold = 0.8) {
    const e = box(sc, 'c-shout', x, y, sc.ui);
    e.textContent = text; e.style.color = color; e.style.fontSize = size + 'px';
    gsap.timeline({ onComplete: () => e.remove() })
      .fromTo(e, { scale: 0, rotation: rand(-25, 25) }, { scale: 1, rotation: rand(-8, 8), duration: 0.4, ease: 'back.out(3)' })
      .to(e, { scale: 1.12, duration: hold })
      .to(e, { opacity: 0, scale: 1.6, duration: 0.3 });
    return e;
  }
  async function title(sc, big, small) {
    const t = box(sc, 'c-title', 960, 500, sc.ui, '<small></small><b></b>');
    t.querySelector('small').textContent = small;
    t.querySelector('b').textContent = big;
    fit(t.querySelector('b'), 1700, 170);
    A().crash();
    gsap.fromTo(t, { scale: 3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: 'power4.in' });
    await wait(sc, 0.55);
    shake(sc, 26, 0.5); flash(sc, 0.7);
    burst(sc, 960, 500, 160, COLORS, 1300);
    await wait(sc, 1.5);
    gsap.to(t, { y: -300, opacity: 0, duration: 0.45, ease: 'back.in(1.8)', onComplete: () => t.remove() });
    await wait(sc, 0.35);
  }
  function chip(sc, item) {
    if (!item) return;
    const d = box(sc, 'c-chip', 250, 130, sc.ui);
    d.append(XMAS.prize.tile(item));
    const t = document.createElement('p');
    t.innerHTML = '<span></span><b></b>';
    t.children[0].textContent = item.title || item.name;
    t.children[1].textContent = item.price || '';
    d.append(t);
    gsap.from(d, { x: -300, duration: 0.6, ease: 'back.out(1.4)' });
  }

  /* ---------- Effects ---------- */
  function shake(sc, amount = 14, s = 0.4) {
    const o = { k: 1 };
    gsap.to(o, {
      k: 0, duration: s, ease: 'none',
      onUpdate: () => { sc.root.style.translate = `${rand(-1, 1) * amount * o.k}px ${rand(-1, 1) * amount * o.k}px`; },
      onComplete: () => { sc.root.style.translate = ''; }
    });
  }
  const flash = (sc, a = 0.8) => gsap.fromTo(sc.flashEl, { opacity: a }, { opacity: 0, duration: 0.6, ease: 'power2.out' });
  const dark = (sc, a, d = 0.5) => gsap.to(sc.black, { opacity: a, duration: d });
  function burst(sc, x, y, n, colors, speed = 700, grav = 900) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, 6.283), v = rand(0.15, 1) * speed;
      sc.parts.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.2, g: grav, s: rand(4, 11), c: pick(colors), life: rand(0.7, 1.7), age: 0, spin: rand(-9, 9) });
    }
  }
  function puff(sc, x, y, n = 30, color = '#ffffff', size = 34) {
    for (let i = 0; i < n; i++) sc.parts.push({ kind: 'puff', x: x + rand(-30, 30), y: y + rand(-20, 20), vx: rand(-220, 220), vy: rand(-220, 80), g: -40, s: rand(size * 0.4, size), c: color, life: rand(0.5, 1.2), age: 0 });
  }
  function firework(sc, x, y, color) {
    A().firework();
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * 6.283, v = rand(330, 460);
      sc.parts.push({ kind: 'fire', x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 190, c: color, life: rand(1, 1.6), age: 0 });
    }
  }
  function step(sc, dt) {
    const g = sc.g;
    g.clearRect(0, 0, 1920, 1080);
    sc.emitters.forEach((f) => f(dt));
    sc.parts = sc.parts.filter((p) => {
      p.age += dt;
      if (p.age > p.life) return false;
      const k = 1 - p.age / p.life;
      p.px = p.x; p.py = p.y;
      if (p.kind === 'fire') { const d = Math.exp(-1.7 * dt); p.vx *= d; p.vy *= d; }
      p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.globalAlpha = Math.min(1, k * 1.6);
      if (p.kind === 'fire') {
        g.strokeStyle = p.c; g.lineWidth = 2 + k * 4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.07, p.y - p.vy * 0.07); g.stroke();
      } else if (p.kind === 'puff') {
        g.globalAlpha = k * 0.6; g.fillStyle = p.c;
        g.beginPath(); g.arc(p.x, p.y, p.s * (1.5 - k * 0.5), 0, 6.3); g.fill();
      } else {
        g.save(); g.translate(p.x, p.y); g.rotate((p.spin || 0) * p.age); g.fillStyle = p.c;
        g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore();
      }
      return true;
    });
    g.globalAlpha = 1;
  }
  function snowfall(sc, rate, wind = 0) {
    let acc = 0;
    sc.emitters.push((dt) => {
      acc += dt * rate;
      while (acc > 1) { acc--; sc.parts.push({ kind: 'puff', x: rand(-100, 2000), y: -20, vx: wind + rand(-30, 30), vy: rand(80, 200), g: 0, s: rand(2, 6), c: '#fff', life: 8, age: 0 }); }
    });
  }

  /* ====================================================================== 1st prize: Santa's last delivery */
  async function santa(sc, o) {
    const { names, order, winner } = o;
    A().carols.play('silent'); A().carols.duck(0.75);
    snowfall(sc, 40);
    await title(sc, 'SANTA’S LAST DELIVERY', 'THE FIRST PRIZE');
    chip(sc, o.item);

    box(sc, 'c-moon', 1640, 170);
    sc.sayY = 215;                                              // the narrator moves up, clear of the houses
    const snowline = box(sc, 'c-ground low', 960, 1030);
    const xs = (i, n) => 960 + (i - (n - 1) / 2) * 450;
    const houses = names.map((n, i) => {
      const h = box(sc, 'c-house', xs(i, names.length), 740, sc.cam, '<img src="' + src('house-lit') + '" alt=""><b></b>');
      h.querySelector('b').textContent = n;
      fit(h.querySelector('b'), 300, 58);
      gsap.from(h, { y: 1400, duration: 0.8, delay: i * 0.18, ease: 'back.out(1.3)' });
      return { name: n, el: h, img: h.querySelector('img'), x: xs(i, names.length) };
    });
    say(sc, 'Four houses. One present. No pressure.');
    for (const h of houses) { await wait(sc, 0.4); A().step(houses.indexOf(h) * 2); o.sp('lit', { name: h.name }); puff(sc, h.x, 930, 12); }
    await wait(sc, 0.9);
    o.sp('lit', { name: null });

    /* Santa and the team, drawn from the same sleigh frames as the fly-past. */
    const cv = document.createElement('canvas'); cv.width = 880; cv.height = 257; cv.className = 'cp c-sleigh';
    put(cv, -600, 250, sc.cam);
    const sg = cv.getContext('2d');
    let ft = 0;
    sc.emitters.push((dt) => {
      ft += dt;
      const f = Math.floor(ft / 0.036) % 16;
      sg.clearRect(0, 0, 880, 257);
      if (XMAS.art.ready('sleigh')) sg.drawImage(XMAS.art.img.sleigh, (f % 4) * 880, Math.floor(f / 4) * 257, 880, 257, 0, 0, 880, 257);
    });
    const fly = (x, y, d, extra = {}) => gsap.to(cv, { x, y, duration: d, ease: 'sine.inOut', ...extra });

    say(sc, 'And here comes the big man himself.');
    A().sleighBells(2.4); A().hohoho();
    gsap.set(cv, { x: -900, y: 500, scale: 2.3 });
    fly(2900, 330, 2.4, { ease: 'power1.inOut' });
    await wait(sc, 1);
    shout(sc, 'HO HO HO!', 960, 320, '#ff5a5a', 190, 1); shake(sc, 26, 0.8);
    for (let i = 0; i < 90; i++) sc.parts.push({ kind: 'spark', x: rand(300, 1600), y: rand(360, 560), vx: rand(-200, 200), vy: rand(-100, 260), g: 300, s: rand(4, 10), c: pick(['#ffd56b', '#fff3c4']), life: rand(0.8, 1.8), age: 0 });
    await wait(sc, 1.6);

    let left = houses.slice();
    const outs = order.map((n) => houses.find((h) => h.name === n));
    const out = async (h, line) => {
      h.img.src = src('house-dark');
      h.el.classList.add('out');
      A().clunk();
      left = left.filter((k) => k !== h);
      o.sp('burst', { name: h.name });
      o.status(left.length, 'houses still lit');
      say(sc, `${h.name} ${line}`);
    };

    // ---- the list, and a lump of coal
    gsap.set(cv, { x: -500, y: 210, scale: 0.7 });
    say(sc, 'He is checking his list. He is checking it twice.');
    fly(420, 210, 1.2);
    A().sleighBells(1);
    const list = box(sc, 'c-list', 960, 420, sc.ui, '<h3>THE LIST</h3>' + houses.map(() => '<p></p>').join(''));
    houses.forEach((h, i) => { list.children[i + 1].textContent = h.name; });
    gsap.from(list, { scaleY: 0, transformOrigin: '50% 0', duration: 0.5, ease: 'back.out(1.6)' });
    await wait(sc, 1.2);
    let j = 0;
    for (let i = 0; i < 9; i++) {
      [...list.querySelectorAll('p')].forEach((p, n) => p.classList.toggle('on', n === j % houses.length));
      A().tick(1.2); j++;
      await wait(sc, 0.17 + i * 0.025);
    }
    const first = outs[0];
    [...list.querySelectorAll('p')].forEach((p, n) => { p.classList.toggle('on', false); if (houses[n] === first) p.classList.add('no'); });
    A().stress(0.3, 1); A().thud(1);
    shout(sc, 'NAUGHTY!', 1330, 330, '#ff5a5a', 130);
    await wait(sc, 1.2);
    gsap.to(list, { opacity: 0, scale: 0.5, duration: 0.4, onComplete: () => list.remove() });
    await fly(first.x, 250, 0.9);
    await wait(sc, 0.9);
    const coal = box(sc, 'c-coal', first.x, 300);
    A().slide(0.8);
    gsap.to(coal, { y: 640, rotation: 500, duration: 0.8, ease: 'power2.in' });
    await wait(sc, 0.8);
    coal.remove(); A().poof(); A().thud(1.4); shake(sc, 24, 0.5);
    puff(sc, first.x, 640, 60, '#2a2a33', 50);
    shout(sc, 'COAL!', first.x, 520, '#bbb', 140);
    await out(first, 'is getting coal. Better luck next year.');
    await wait(sc, 1.8);

    // ---- cookies
    if (outs.length > 2) {
      const h = outs[1];
      say(sc, 'Santa smells cookies...');
      fly(h.x, 430, 1.1, { scale: 0.62 });
      A().sleighBells(1);
      await wait(sc, 1.4);
      for (let i = 0; i < 4; i++) {
        shout(sc, 'NOM!', h.x + rand(-140, 140), rand(330, 500), '#f2c078', 100, 0.3);
        burst(sc, h.x, 560, 24, ['#c98a3c', '#8a5522', '#f2c078'], 420);
        A().munch(); shake(sc, 10, 0.2);
        await wait(sc, 0.4);
      }
      A().burp(); shout(sc, '*BURP*', h.x, 470, '#9be88a', 110);
      await wait(sc, 0.8);
      fly(h.x + 300, -200, 0.8);
      await out(h, 'had great cookies. Santa left with all of them, and the present.');
      await wait(sc, 2);
    }

    // ---- the last two: which chimney?
    const loser = outs[outs.length - 1], win = left.find((h) => h.name === winner);
    const two = Math.random() < 0.5 ? [loser, win] : [win, loser];
    houses.filter((h) => !two.includes(h)).forEach((h) => gsap.to(h.el, { y: 1500, duration: 0.8, ease: 'power2.in' }));
    two.forEach((h, i) => { h.x = 960 + (i ? 480 : -480); gsap.to(h.el, { x: h.x, y: 700, scale: 1.25, duration: 1, delay: 0.3, ease: 'power3.inOut' }); });
    gsap.set(cv, { x: 960, y: -250, scale: 0.8 });
    fly(960, 220, 1.2);
    say(sc, 'Two houses left. One chimney. His knees are not what they were.');
    o.status(2, 'Final two');
    A().carols.duck(0.08);
    A().heartbeat(92);
    await wait(sc, 2.2);
    let k = 0, gap = 0.75;
    for (let i = 0; i < 11; i++) {
      k = 1 - k;
      fly(960 + (k ? 250 : -250), 220 + rand(-25, 25), gap * 0.9);
      gsap.to(two[k].el, { scale: 1.4, duration: 0.18 }); gsap.to(two[1 - k].el, { scale: 1.15, duration: 0.18 });
      A().tick(0.8 + k * 0.25);
      o.sp('lit', { name: two[k].name });
      if (i === 3) say(sc, 'Left?');
      if (i === 4) say(sc, 'Right?');
      if (i === 8) { say(sc, 'LEFT? RIGHT? SANTA, PICK ONE!'); A().heartbeat(132); }
      await wait(sc, gap);
      gap = Math.max(0.27, gap * 0.88);
    }
    o.sp('lit', { name: null });
    A().stopHeartbeat();
    two.forEach((h) => gsap.to(h.el, { scale: 1.25, duration: 0.3 }));

    // ---- he dives for the wrong one, and gets stuck
    say(sc, 'HE’S GOING IN!');
    A().slide(0.9);
    const cx = loser.x + 105, cy = 505;                            // the chimney of this house
    fly(cx - 100, cy - 40, 0.75, { scale: 0.45, ease: 'power3.in' });
    await wait(sc, 0.75);
    gsap.set(cv, { opacity: 0 });
    const legs = prop(sc, 'santa-legs', cx, cy - 70, 290);
    A().thud(1.6); A().boing(); shake(sc, 30, 0.6); puff(sc, cx, cy, 40);
    gsap.from(legs, { scale: 0.3, y: cy - 200, duration: 0.4, ease: 'back.out(2.5)' });
    const kick = gsap.fromTo(legs, { rotation: -16 }, { rotation: 16, duration: 0.14, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    shout(sc, 'HO HO... NO.', 960, 290, '#fff', 130, 1.4);
    say(sc, 'He is stuck. He is completely stuck.');
    await wait(sc, 2.3);
    for (const w of ['HNNNG!', 'HNNNNNNG!!']) {
      shout(sc, w, cx, 290, '#ffb07a', 90, 0.4);
      gsap.to(legs, { scaleY: 1.35, scaleX: 0.85, y: cy - 90, duration: 0.5, yoyo: true, repeat: 1 });
      A().stress(0.8, 0.8); shake(sc, 8, 0.8);
      await wait(sc, 1.05);
    }
    kick.kill();
    A().pop(); flash(sc, 0.4); shake(sc, 30, 0.5);
    gsap.to(legs, { y: -500, rotation: 900, duration: 0.9, ease: 'power2.out', onComplete: () => legs.remove() });
    shout(sc, 'POP!', cx, 420, '#ffd56b', 170);
    puff(sc, cx, cy, 70, '#3a3440', 46);
    loser.img.src = src('house-dark'); loser.el.classList.add('out'); A().clunk();
    o.sp('burst', { name: loser.name });
    say(sc, `Wrong house! Sorry, ${loser.name}.`);
    await wait(sc, 2.4);

    // ---- the drop
    say(sc, '');
    sc.sayY = 1030;
    two.forEach((h) => gsap.to(h.el, { opacity: 0, duration: 0.6 }));
    snowline.style.opacity = 0;
    dark(sc, 0.55, 0.8);
    const chim = prop(sc, 'chimney', 960, 1500, 520, sc.ui);
    gsap.to(chim, { y: 840, duration: 0.9, ease: 'back.out(1.2)' });
    const tag = box(sc, 'c-tag', 960, 990, sc.ui); tag.textContent = winner; fit(tag, 440, 70);
    gsap.set(tag, { y: 885 });
    gsap.from(tag, { y: 1300, duration: 0.9, ease: 'back.out(1.2)' });
    const gift = box(sc, 'c-gift', 960, -250, sc.ui, '<img src="art/gift-gold.webp" alt="">');
    A().riser(3.2); A().drumroll(3);
    gsap.to(gift, { y: 270, rotation: 0, duration: 1, ease: 'back.out(1.4)' });
    await wait(sc, 1.4);
    gsap.fromTo(gift, { rotation: -10 }, { rotation: 10, duration: 0.12, repeat: 11, yoyo: true });
    await wait(sc, 1.6);
    A().slide(1.1);
    gsap.to(gift, { y: 640, scale: 0.55, duration: 0.7, ease: 'power3.in' });
    await wait(sc, 0.68);
    gift.remove();
    A().silence(0.05);
    dark(sc, 1, 0.12);
    const peek = prop(sc, 'pen-stand', 960, 1250, 220, sc.ui);
    try {
      await wait(sc, 1.6);
      gsap.to(sc.black, { zIndex: 0, duration: 0 });
      peek.style.zIndex = 40;
      gsap.to(peek, { y: 930, duration: 0.5, ease: 'back.out(1.6)' });
      await wait(sc, 1.6);
    } finally { A().restore(); }
    peek.remove();

    // ---- BOOM
    A().bigBurst(); A().crash(); A().cheer(); A().carols.play('jingle'); A().carols.duck(0.8);
    flash(sc, 1); shake(sc, 50, 1.2); dark(sc, 0, 0.3);
    burst(sc, 960, 600, 320, COLORS, 1500);
    const pop = prop(sc, 'santa-pop', 960, 485, 450, sc.ui);
    sc.ui.insertBefore(pop, chim);
    gsap.from(pop, { y: 1000, scale: 0.4, duration: 0.8, ease: 'elastic.out(1, .5)' });
    gsap.fromTo(pop, { rotation: -6 }, { rotation: 6, duration: 0.35, repeat: -1, yoyo: true, delay: 0.8, ease: 'sine.inOut' });
    const big = box(sc, 'c-winner', 960, 130, sc.ui); big.textContent = winner; fit(big, 1600, 200);
    gsap.from(big, { scale: 0, rotation: -20, duration: 0.9, ease: 'elastic.out(1, .4)' });
    say(sc, 'HO HO HO! Merry Christmas!');
    A().hohoho();
    [-1, 1].forEach((side) => {
      const p = prop(sc, 'pen-flap', 960 + side * 1200, 900, 220, sc.ui);
      gsap.to(p, { x: 960 + side * 600, rotation: -side * 720, duration: 1, ease: 'back.out(1.3)' });
      gsap.to(p, { y: 820, duration: 0.28, repeat: -1, yoyo: true, delay: 1, ease: 'power1.out' });
    });
    for (let i = 0; i < 18; i++) {
      firework(sc, rand(150, 1770), rand(120, 700), pick(COLORS));
      if (i % 5 === 4) burst(sc, rand(400, 1500), 300, 90, COLORS, 800);
      await wait(sc, 0.3);
    }
    await wait(sc, 0.8);
  }

  const SCENES = { santa };
  /* The 3rd prize is a pre-rendered film (js/film.js). The 2nd is played live in 3D (js/rail.js), loaded as soon as the page is up. */
  let rail = null;
  const webgl = (() => { try { return Boolean(document.createElement('canvas').getContext('webgl2')); } catch (e) { return false; } })();
  const loadRail = async () => { if (!webgl) return; const m = await import('./rail.js?v=2027i'); await m.load(); rail = m; };
  const BIG = {
    globe: { load: () => XMAS.film.load('globe'), ready: () => XMAS.film.ready('globe'), play: (o) => XMAS.film.play('globe', o) },
    train: { load: () => loadRail().catch(() => {}), ready: () => Boolean(rail), play: (o) => rail.play(o) }
  };
  Object.values(BIG).forEach((b) => b.load());
  const stopBig = (fade) => { XMAS.film.stop(fade); if (rail) rail.stop(fade); };

  XMAS.cine = {
    /* Is there a scene for this, and is everything it needs here? */
    can: (kind, n) => (BIG[kind] ? !reduce.matches && n === 4 && BIG[kind].ready() : Boolean(SCENES[kind]) && !reduce.matches && n >= 2 && n <= 4 && loaded.every((i) => i.complete && i.naturalWidth)),
    /* o: { names, winner, item, status(n, text), sp(type, data) }. Resolves true when the winner is out,
       false if the draw was left half way. */
    async play(kind, o) {
      destroy(cur); cur = null;
      const order = XMAS.random.shuffle(o.names.filter((n) => n !== o.winner));   // who drops out, and when
      if (BIG[kind]) {
        A().carols.duck(0);                                       // these have their own music
        try { return await BIG[kind].play({ ...o, order }); } catch (e) { console.error(e); stopBig(); return true; }
      }
      const sc = cur = create(kind);
      try {
        await SCENES[kind](sc, { ...o, order });
        return true;
      } catch (e) {
        if (e === STOP) return false;
        console.error(e);
        destroy(sc);
        return true;                                          // the winner stands; go straight to the card
      }
    },
    /* For the "Watch a scene" buttons: wait until a big scene can play. */
    big: (kind) => Boolean(BIG[kind]),
    async prepare(kind) { BIG[kind].load(); for (let i = 0; i < 240 && !BIG[kind].ready(); i++) await new Promise((r) => setTimeout(r, 250)); return BIG[kind].ready(); },
    /* Fade away over the winner's card. */
    outro() {
      stopBig(1.5);
      const sc = cur; cur = null;
      if (!sc || sc.dead) return;
      gsap.to(sc.root, { opacity: 0, duration: 0.8, delay: 0.2, onComplete: () => destroy(sc) });
    },
    stop() { stopBig(); destroy(cur); cur = null; A().stopHeartbeat(); }
  };
})();
