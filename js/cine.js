/* The three big scenes, for the 3rd, 2nd and 1st prizes: a snow globe, the North Pole Express and Santa's last delivery.
   Everything you see is a Blender render (art/c-*) moved about by GSAP, with a clumsy penguin called Pip.
   The winner is already drawn before a scene starts. The scene only reveals it, and the order the others
   drop out is shuffled. */
(() => {
  const reduce = XMAS.reduceMQ;
  const A = () => XMAS.audio;
  const NAMES = ['car-blue', 'car-green', 'car-purple', 'car-red', 'chimney', 'globe-base', 'globe-glass', 'heap', 'house-dark', 'house-lit', 'lantern-off', 'lantern-on', 'loco', 'pen-flap', 'pen-slide', 'pen-stand', 'santa-legs', 'santa-pop', 'sign', 'station', 'tunnel'];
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

  /* ====================================================================== 3rd prize: the snow globe */
  async function globe(sc, o) {
    const { names, order, winner } = o;
    A().carols.play('silent'); A().carols.duck(0.6);
    snowfall(sc, 26);
    await title(sc, 'THE SNOW GLOBE', '3rd prize');
    chip(sc, o.item);

    const GX = 960, GY = 500, R = 405;
    const ball = box(sc, 'c-globe', GX, GY);                       // everything that shakes together
    const inside = document.createElement('div'); inside.className = 'c-inside'; ball.append(inside);
    inside.innerHTML = '<i class="c-floor"></i><canvas width="820" height="820"></canvas>';
    const flakes = Array.from({ length: 420 }, () => ({ x: rand(0, 820), y: rand(0, 820), r: rand(1.5, 5), p: rand(0, 6) }));
    const storm = { k: 0.08 }, fc = inside.querySelector('canvas').getContext('2d');
    sc.emitters.push((dt) => {
      fc.clearRect(0, 0, 820, 820);
      fc.fillStyle = '#fff';
      const n = Math.floor(60 + storm.k * 360);
      for (let i = 0; i < n; i++) {
        const f = flakes[i];
        f.p += dt * (1 + storm.k * 9);
        f.x = (f.x + (Math.sin(f.p) * (20 + storm.k * 900) + storm.k * 420) * dt + 820) % 820;
        f.y = (f.y + (40 + f.r * 12 + storm.k * Math.cos(f.p * 1.7) * 800) * dt + 820) % 820;
        fc.globalAlpha = 0.85;
        fc.beginPath(); fc.arc(f.x, f.y, f.r * (1 + storm.k * 1.6), 0, 6.3); fc.fill();
      }
    });
    // two rows, well clear of the thick rim of the glass (globe coordinates, 820 square)
    const SPOTS = { 2: [[265, 610], [555, 610]], 3: [[235, 620], [585, 620], [410, 500]], 4: [[268, 480], [552, 480], [242, 650], [578, 650]] }[names.length];
    const signs = names.map((n, i) => {
      const [x, y] = SPOTS[i];
      const s = box(sc, 'c-sign', x, y, inside, '<img src="' + src('sign') + '" alt=""><b></b>');
      s.querySelector('b').textContent = n;
      fit(s.querySelector('b'), 200, 52);
      gsap.set(s, { scale: 0 });
      return { name: n, el: s, x, y };
    });
    const pip = prop(sc, 'pen-stand', 410, 265, 135, inside, 'c-pip');
    gsap.set(pip, { scale: 0 });
    const glass = prop(sc, 'globe-glass', 410, 410, 830, ball, 'c-glass');
    const base = prop(sc, 'globe-base', GX, 948, 780);
    gsap.from([ball, base], { y: -700, duration: 0.8, ease: 'bounce.out' });
    A().whoosh(0.6);
    await wait(sc, 0.75);
    A().thud(1.6); shake(sc, 22, 0.5); storm.k = 0.6; gsap.to(storm, { k: 0.08, duration: 2 });
    await wait(sc, 0.4);
    say(sc, 'Four lucky people. One tiny village. Zero personal space.');
    for (const s of signs) {
      A().boing();
      gsap.to(s.el, { scale: 1, duration: 0.6, ease: 'elastic.out(1, .45)' });
      o.sp('lit', { name: s.name });
      puff(sc, GX - R + s.x, GY - R + s.y + 60, 14);
      await wait(sc, 0.55);
    }
    o.sp('lit', { name: null });
    gsap.to(pip, { scale: 1, duration: 0.6, ease: 'back.out(2)' });
    A().boing();
    say(sc, 'And this is Pip. Pip touches everything.');
    await wait(sc, 2);

    let left = signs.slice();
    const outs = order.map((n) => signs.find((s) => s.name === n));
    const shakeIt = async (word, spin) => {
      swap(pip, 'pen-flap');
      shout(sc, word, GX, 170, '#fff', 150, 1.1);
      A().drumroll(2.2); A().wind(2.4);
      gsap.to(storm, { k: 1, duration: 0.25 });
      if (spin) gsap.to(ball, { rotation: 360, duration: 2, ease: 'power2.inOut', onComplete: () => gsap.set(ball, { rotation: 0 }) });
      else gsap.fromTo(ball, { rotation: -10 }, { rotation: 10, duration: 0.11, repeat: 19, yoyo: true, ease: 'sine.inOut', onComplete: () => gsap.to(ball, { rotation: 0, duration: 0.3 }) });
      gsap.fromTo(ball, { x: GX - 34 }, { x: GX + 34, duration: 0.14, repeat: 15, yoyo: true, ease: 'sine.inOut', onComplete: () => gsap.to(ball, { x: GX, duration: 0.2 }) });
      for (let i = 0; i < 7; i++) {
        gsap.to(pip, { x: rand(160, 660), y: rand(150, 520), rotation: '+=' + rand(200, 420), duration: 0.3, ease: 'sine.inOut' });
        A().rattle();
        await wait(sc, 0.3);
      }
    };

    // ---- four to three: Pip hits the glass
    say(sc, 'Uh oh. Pip has found the SHAKE button.');
    swap(pip, 'pen-flap');
    await wait(sc, 1.3);
    await shakeIt('SHAKE!!', false);
    gsap.to(pip, { x: 410, y: 380, rotation: 1440 + rand(-20, 20), scale: 3.3, duration: 0.3, ease: 'power3.in' });
    await wait(sc, 0.3);
    A().splat(); shake(sc, 30, 0.5); shout(sc, 'SPLAT!', 1380, 330, '#ff8a5a', 140);
    await wait(sc, 0.6);
    gsap.to(pip, { y: 700, duration: 1.3, ease: 'power1.in' });
    A().slide(1.2);
    await wait(sc, 0.8);
    gsap.to(storm, { k: 0.1, duration: 1.2 });
    await bury(outs[0], 'has been snowed on. Rude.');
    gsap.to(pip, { x: 410, y: 265, scale: 1, rotation: 1440, duration: 0.6, ease: 'back.out(1.5)' });
    swap(pip, 'pen-stand');
    await wait(sc, 1.6);

    async function bury(s, line) {
      const h = prop(sc, 'heap', s.x, -160, 300, inside);
      A().slide(0.5);
      gsap.to(h, { y: s.y + 6, duration: 0.55, ease: 'power3.in' });
      await wait(sc, 0.55);
      A().poof(); shake(sc, 18, 0.35);
      puff(sc, GX - R + s.x, GY - R + s.y, 46);
      shout(sc, 'POOF!', GX - R + s.x, GY - R + s.y - 190, '#fff', 120);
      gsap.to(s.el, { scaleY: 0.1, y: s.y + 80, opacity: 0, duration: 0.25 });
      gsap.fromTo(h, { scale: 1.3, scaleY: 0.7 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, .4)' });
      left = left.filter((k) => k !== s);
      o.sp('burst', { name: s.name });
      o.status(left.length, 'still standing');
      say(sc, `${s.name} ${line}`);
      await wait(sc, 1.4);
    }

    // ---- three to two: all the way round
    if (outs.length > 2) {
      say(sc, 'Pip would like to try that again. Upside down.');
      await wait(sc, 1.6);
      await shakeIt('WHEEEEE!', true);
      gsap.to(storm, { k: 0.1, duration: 1 });
      gsap.to(pip, { x: 410, y: 265, rotation: 2880, duration: 0.5 });
      swap(pip, 'pen-stand');
      await wait(sc, 0.7);
      await bury(outs[1], 'is now officially a snowman.');
      await wait(sc, 0.8);
    }

    // ---- the last two: lanterns, and a sneeze
    const loser = outs[outs.length - 1], win = left.find((s) => s.name === winner);
    const two = Math.random() < 0.5 ? [loser, win] : [win, loser];
    inside.querySelectorAll('.c-sign ~ img:not(.c-pip), img[src*="heap"]').forEach((h) => gsap.to(h, { opacity: 0, duration: 0.5 }));
    two.forEach((s, i) => {
      s.x = 410 + (i ? 175 : -175);
      gsap.to(s.el, { x: s.x, y: 640, scale: 1, duration: 0.8, ease: 'power3.inOut' });
      s.lamp = prop(sc, 'lantern-on', s.x, 415, 100, inside);
      gsap.from(s.lamp, { y: -100, duration: 0.8, ease: 'bounce.out' });
    });
    gsap.to(pip, { x: 410, y: 420, scale: 1.05, rotation: 2880, duration: 0.8 });
    gsap.to(inside, { filter: 'brightness(.62)', duration: 1 });
    dark(sc, 0.35, 1);
    say(sc, 'Two lanterns. Only one stays lit.');
    o.status(2, 'Final two');
    A().carols.duck(0.1);
    A().heartbeat(84);
    await wait(sc, 1.8);
    say(sc, 'Pip is choosing... eeny, meeny, miny...');
    let k = 0, gap = 0.62;
    for (let i = 0; i < 9; i++) {
      k = 1 - k;
      const s = two[k];
      gsap.to(pip, { x: 410 + (k ? 80 : -80), rotation: 2880 + (k ? 14 : -14), duration: gap * 0.7 });
      gsap.fromTo(s.lamp, { scale: 1.3 }, { scale: 1, duration: gap });
      gsap.to(two[1 - k].el, { scale: 0.92, duration: 0.2 }); gsap.to(s.el, { scale: 1.15, duration: 0.2 });
      A().tick(1 + k * 0.2);
      o.sp('lit', { name: s.name });
      await wait(sc, gap);
      gap = Math.max(0.3, gap * 0.9);
      if (i === 5) A().heartbeat(120);
    }
    o.sp('lit', { name: null });
    gsap.to(pip, { x: 410, rotation: 2880, duration: 0.3 });
    two.forEach((s) => gsap.to(s.el, { scale: 1, duration: 0.3 }));
    A().stopHeartbeat();
    say(sc, '...');
    for (const word of ['AH...', 'AAH...', 'AAAH...']) {
      shout(sc, word, 960, 300, '#fff', 90 + word.length * 8, 0.35);
      gsap.to(pip, { scale: '+=0.22', y: '-=14', duration: 0.5 });
      A().stress(0.5, 0.6);
      await wait(sc, 0.75);
    }
    swap(pip, 'pen-flap');
    const side = loser.x < 410 ? -1 : 1;
    shout(sc, 'CHOOO!!!', 960, 260, '#7fd6ff', 210, 0.9);
    A().sneeze(); shake(sc, 34, 0.7); flash(sc, 0.5);
    for (let i = 0; i < 60; i++) sc.parts.push({ kind: 'puff', x: 960 + side * 30, y: 640, vx: side * rand(250, 900), vy: rand(-320, 120), g: 100, s: rand(5, 18), c: '#d8efff', life: rand(0.4, 0.9), age: 0 });
    gsap.to(pip, { x: 410 - side * 150, scale: 0.9, rotation: 2880 - side * 360, duration: 0.5, ease: 'power3.out' });
    await wait(sc, 0.2);
    swap(loser.lamp, 'lantern-off');
    gsap.to(loser.el, { rotation: side * 92, y: 700, duration: 0.7, ease: 'bounce.out' });
    o.sp('burst', { name: loser.name });
    say(sc, `${loser.name} got sneezed out. Bless you!`);
    await wait(sc, 1.9);

    // ---- the globe bursts
    say(sc, '');
    A().riser(1.6);
    gsap.to(win.el, { x: 410, y: 430, scale: 1.7, duration: 1.4, ease: 'power2.inOut' });
    gsap.to(win.lamp, { opacity: 0, duration: 0.5 });
    gsap.to(ball, { scale: 1.12, duration: 1.5, ease: 'power2.in' });
    gsap.fromTo(ball, { x: GX - 8 }, { x: GX + 8, duration: 0.05, repeat: 29, yoyo: true });
    await wait(sc, 1.6);
    gsap.set(ball, { x: GX });
    A().shatter(1.4); A().crash(); flash(sc, 1); shake(sc, 40, 0.8); dark(sc, 0.15);
    glass.remove(); base.remove();
    inside.style.overflow = 'visible'; inside.style.background = 'none';
    inside.querySelectorAll('canvas, .c-floor').forEach((e) => e.remove());
    burst(sc, GX, GY, 260, ['#ffffff', '#cfe6ff', '#9fc4ff'], 1500);
    burst(sc, GX, GY, 200, COLORS, 1100);
    swap(pip, 'pen-slide');
    gsap.to(pip, { x: 1500, y: -200, rotation: '+=900', scale: 1.4, duration: 1.2, ease: 'power1.out' });
    gsap.to(win.el, { scale: 2.5, y: 420, duration: 0.8, ease: 'elastic.out(1, .5)' });
    shout(sc, `${winner}!`, 960, 850, '#ffd56b', 170, 1.6);
    A().cheer();
    await wait(sc, 2.4);
  }

  /* ====================================================================== 2nd prize: the North Pole Express */
  async function train(sc, o) {
    const { names, order, winner } = o;
    A().carols.play('jingle'); A().carols.duck(0.55);
    snowfall(sc, 34, -60);
    await title(sc, 'NORTH POLE EXPRESS', '2nd prize');
    chip(sc, o.item);

    const RAIL = 900, W = 300;
    const ground = box(sc, 'c-ground', 960, 1000);
    const rail = box(sc, 'c-rail', 960, RAIL);
    const set = box(sc, 'c-train', 0, 0);                          // the whole train; children use stage coordinates
    gsap.set(set, { xPercent: 0, yPercent: 0 });
    const COL = ['car-red', 'car-green', 'car-blue', 'car-purple'];
    const slot = (i, n) => 1390 - (n - i) * (W - 12);           // i = 0 is the tail
    const cars = names.map((n, i) => {
      const c = box(sc, 'c-car', slot(i, names.length), RAIL - 122, set, '<img src="' + src(COL[i % 4]) + '" alt=""><b></b>');
      c.querySelector('b').textContent = n;
      fit(c.querySelector('b'), 250, 52);
      return { name: n, el: c, x: slot(i, names.length) };
    });
    const loco = prop(sc, 'loco', 1460, RAIL - 140, 420, set);
    const pip = prop(sc, 'pen-stand', 1352, RAIL - 310, 92, set);
    let smoke = 1, acc = 0;
    const offset = { x: -2300 };
    const place = () => gsap.set(set, { x: offset.x });
    place();
    sc.emitters.push((dt) => {
      acc += dt * 26 * smoke;
      while (acc > 1) { acc--; sc.parts.push({ kind: 'puff', x: offset.x + 1550 + rand(-12, 12), y: RAIL - 270, vx: rand(-200, -80), vy: rand(-150, -90), g: -20, s: rand(14, 34), c: '#e9eefc', life: rand(1, 2), age: 0 }); }
    });

    say(sc, 'All aboard! Tickets, please. No penguins.');
    A().whistle(); shout(sc, 'TOOT TOOT!', 620, 360, '#fff', 140, 1);
    await wait(sc, 0.5);
    A().chug(2.6);
    gsap.to(offset, { x: 90, duration: 2.2, ease: 'power2.out', onUpdate: place });
    for (let i = 0; i < 26; i++) sc.parts.push({ kind: 'fire', x: rand(0, 1000), y: rand(560, 880), vx: -1800, vy: 0, g: 0, c: 'rgba(255,255,255,.55)', life: rand(0.4, 1.4), age: 0 });
    await wait(sc, 2.2);
    A().screech(); shout(sc, 'SCREEEECH!', 1500, 420, '#ff8a5a', 110);
    for (let i = 0; i < 50; i++) sc.parts.push({ kind: 'spark', x: rand(400, 1700), y: RAIL - 6, vx: rand(100, 600), vy: rand(-350, -40), g: 900, s: rand(4, 9), c: pick(['#ffd56b', '#ff9a3c', '#fff']), life: rand(0.3, 0.8), age: 0 });
    swap(pip, 'pen-flap');
    gsap.timeline().to(pip, { x: 1850, y: RAIL - 520, rotation: 400, duration: 0.55, ease: 'power2.out' }).to(pip, { x: 1352, y: RAIL - 310, rotation: 720, duration: 0.65, ease: 'bounce.out' });
    gsap.to(offset, { x: 0, duration: 0.8, ease: 'elastic.out(1, .35)', onUpdate: place });
    cars.forEach((c, i) => gsap.fromTo(c.el, { rotation: 6 }, { rotation: 0, duration: 0.9, delay: i * 0.05, ease: 'elastic.out(1, .3)' }));
    await wait(sc, 1.3);
    swap(pip, 'pen-stand'); gsap.set(pip, { rotation: 0 });
    const bob = gsap.to([...cars.map((c) => c.el), loco], { y: '-=7', duration: 0.22, repeat: -1, yoyo: true, stagger: 0.07, ease: 'sine.inOut' });

    // ---- meet the passengers
    const quips = ['packed fourteen mince pies.', 'brought their own pillow.', 'already spent it in their head.', 'says "I never win anything".', 'ate the last of the log cake.', 'is pretending not to care.'].sort(() => Math.random() - 0.5);
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i];
      gsap.to(sc.cam, { scale: 1.6, x: Math.max(-570, Math.min(570, (960 - c.x) * 1.6)), y: -300, duration: 0.55, ease: 'power3.inOut' });
      A().step(i * 2); A().clank(0.4);
      o.sp('lit', { name: c.name });
      say(sc, `${c.name} ${quips[i]}`);
      await wait(sc, 1.35);
    }
    o.sp('lit', { name: null });
    gsap.to(sc.cam, { scale: 1, x: 0, y: 0, duration: 0.7, ease: 'power3.inOut' });
    await wait(sc, 0.8);

    let left = cars.slice();
    const outs = order.map((n) => cars.find((c) => c.name === n));
    const gone = (c, line) => {
      left = left.filter((k) => k !== c);
      o.sp('burst', { name: c.name });
      o.status(left.length, 'still on board');
      say(sc, `${c.name} ${line}`);
    };
    const close = () => left.forEach((c, i) => { c.x = slot(i, left.length); gsap.to(c.el, { x: c.x, duration: 0.8, ease: 'back.out(1.3)' }); });

    // ---- the coupling snaps
    say(sc, 'Pip, what does this lever do? Pip? PIP!');
    swap(pip, 'pen-flap');
    A().riser(1.6);
    await wait(sc, 1.7);
    A().clank(1); shake(sc, 24, 0.4); shout(sc, 'CLANK!', outs[0].x + 150, 560, '#fff', 140);
    burst(sc, outs[0].x + 150, RAIL - 90, 60, ['#ffd56b', '#fff'], 600);
    await wait(sc, 0.6);
    const bye = outs[0];
    A().slide(1.8);
    gsap.to(bye.el, { x: -420, rotation: -14, duration: 1.8, ease: 'power2.in' });
    shout(sc, 'BYE BYE!', 340, 480, '#ff8a8a', 130, 1.2);
    gone(bye, 'is going home the long way.');
    close();
    await wait(sc, 2.3);
    swap(pip, 'pen-stand');

    // ---- the tunnel eats one
    if (outs.length > 2) {
      say(sc, 'Tunnel ahead. Hold on to your luck.');
      const tun = prop(sc, 'tunnel', 2400, RAIL - 340, 900, sc.cam, 'c-tunnel');
      A().chug(2);
      gsap.to(tun, { x: 960, scale: 2.6, y: RAIL - 560, duration: 1.7, ease: 'power2.in' });
      await wait(sc, 1.4);
      dark(sc, 1, 0.35);
      await wait(sc, 0.6);
      tun.remove();
      const eyes = box(sc, 'c-eyes', 960, 540, sc.ui, '<i></i><i></i>');
      gsap.fromTo(eyes.children, { scaleY: 0.05 }, { scaleY: 1, duration: 0.2, repeat: 5, yoyo: true, repeatDelay: 0.25 });
      say(sc, 'Hello? ...Who is that?');
      A().heartbeat(100);
      await wait(sc, 1.8);
      A().splat(); A().boing(); shake(sc, 30, 0.6); shout(sc, 'CHOMP!', 960, 320, '#ff5a5a', 200, 0.7);
      await wait(sc, 1);
      shout(sc, '*burp*', 1200, 660, '#9be88a', 90);
      A().burp();
      await wait(sc, 1.1);
      A().stopHeartbeat();
      eyes.remove();
      const ate = outs[1];
      ate.el.remove();
      left = left.filter((k) => k !== ate);
      left.forEach((c, i) => { c.x = slot(i, left.length); gsap.set(c.el, { x: c.x }); });
      dark(sc, 0, 0.6); flash(sc, 0.35);
      left.push(ate); gone(ate, 'got eaten by the tunnel. (They are fine.)');
      await wait(sc, 2.2);
    }

    // ---- the fork: two tracks, one lever
    bob.kill();
    const loser = outs[outs.length - 1], win = left.find((c) => c.name === winner);
    const two = Math.random() < 0.5 ? [loser, win] : [win, loser];
    smoke = 0.3;
    gsap.to([loco, pip], { x: '+=900', duration: 1, ease: 'power2.in' });
    two.forEach((c, i) => { c.x = 960 + (i ? 400 : -400); gsap.to(c.el, { x: c.x, y: RAIL - 190, scale: 1.3, rotation: 0, duration: 1, ease: 'power3.inOut' }); });
    const lamp = box(sc, 'c-signal', 960, 470, sc.cam, '<i class="r"></i><i class="g"></i>');
    gsap.from(lamp, { y: -300, duration: 0.8, ease: 'bounce.out' });
    const pip2 = prop(sc, 'pen-stand', 960, RAIL - 40, 150);
    say(sc, 'One track goes to the North Pole. The other goes... elsewhere.');
    o.status(2, 'Final two');
    A().carols.duck(0.1);
    A().heartbeat(90);
    await wait(sc, 2);
    say(sc, 'Pip has the lever. This is a terrible idea.');
    let k = 0, gap = 0.6;
    for (let i = 0; i < 11; i++) {
      k = 1 - k;
      lamp.classList.toggle('right', Boolean(k));
      gsap.to(pip2, { rotation: k ? 24 : -24, x: 960 + (k ? 50 : -50), duration: gap * 0.6 });
      gsap.to(two[k].el, { scale: 1.48, duration: 0.15 }); gsap.to(two[1 - k].el, { scale: 1.2, duration: 0.15 });
      A().clank(0.3); A().tick(1 + k * 0.25);
      o.sp('lit', { name: two[k].name });
      await wait(sc, gap);
      gap = Math.max(0.26, gap * 0.9);
      if (i === 6) A().heartbeat(126);
    }
    o.sp('lit', { name: null });
    A().stopHeartbeat();
    two.forEach((c) => gsap.to(c.el, { scale: 1.3, duration: 0.3 }));
    say(sc, '...');
    await wait(sc, 1.2);
    swap(pip2, 'pen-flap');
    shout(sc, 'OOPS.', 960, 250, '#ffd56b', 160, 0.8);
    A().clank(1); A().boing(); shake(sc, 36, 0.7);
    gsap.to(pip2, { rotation: 1080, y: RAIL - 260, duration: 0.8 });
    const side = loser.x < 960 ? -1 : 1;
    A().slide(1.4, true);
    gsap.to(loser.el, { x: 960 + side * 760, y: -260, rotation: side * 1260, scale: 0.15, duration: 1.5, ease: 'power1.in' });
    shout(sc, 'WHEEEEE!', 960 + side * 560, 300, '#fff', 100, 1);
    gone(loser, 'has been launched into orbit.');
    await wait(sc, 1.6);
    A().tinkle(); burst(sc, 960 + side * 760, 120, 40, ['#fff', '#ffd56b'], 320, 0);
    await wait(sc, 0.9);

    // ---- the station
    lamp.remove(); pip2.remove();
    say(sc, 'Now arriving at... THE NORTH POLE!');
    A().riser(2);
    gsap.to(win.el, { x: 960, y: RAIL - 122, scale: 1.2, duration: 0.8 });
    const st = box(sc, 'c-station', 2900, RAIL - 252, sc.cam, '<img src="' + src('station') + '" alt=""><b>NORTH POLE</b>');
    sc.cam.insertBefore(st, set);
    A().chug(2);
    gsap.to(st, { x: 960, duration: 2, ease: 'power3.out' });
    [ground, rail].forEach((e) => gsap.fromTo(e, { backgroundPositionX: 0 }, { backgroundPositionX: -2400, duration: 2, ease: 'power3.out' }));
    await wait(sc, 2);
    A().screech(); A().hiss(1.6); A().stationBell();
    for (let i = 0; i < 90; i++) sc.parts.push({ kind: 'puff', x: rand(500, 1420), y: RAIL + rand(-40, 20), vx: rand(-260, 260), vy: rand(-240, -40), g: -30, s: rand(30, 80), c: '#eef2ff', life: rand(0.9, 2), age: 0 });
    await wait(sc, 1.1);
    flash(sc, 0.9); shake(sc, 26, 0.6); A().crash(); A().cheer();
    gsap.to(win.el, { scale: 1.75, y: RAIL - 200, duration: 0.9, ease: 'elastic.out(1, .45)' });
    const pip3 = prop(sc, 'pen-flap', -200, RAIL - 70, 200);
    gsap.to(pip3, { x: 560, rotation: 720, duration: 0.9, ease: 'back.out(1.2)' });
    shout(sc, `${winner}!`, 960, 250, '#ffd56b', 190, 2);
    for (let i = 0; i < 6; i++) { firework(sc, rand(250, 1670), rand(150, 420), pick(COLORS)); await wait(sc, 0.35); }
    await wait(sc, 1);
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

  const SCENES = { globe, train, santa };

  XMAS.cine = {
    /* Is there a scene for this, and is everything it needs here? */
    can: (kind, n) => Boolean(SCENES[kind]) && !reduce.matches && n >= 2 && n <= 4 && loaded.every((i) => i.complete && i.naturalWidth),
    /* o: { names, winner, item, status(n, text), sp(type, data) }. Resolves true when the winner is out,
       false if the draw was left half way. */
    async play(kind, o) {
      destroy(cur);
      const sc = cur = create(kind);
      const order = XMAS.random.shuffle(o.names.filter((n) => n !== o.winner));   // who drops out, and when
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
    /* Fade away over the winner's card. */
    outro() {
      const sc = cur; cur = null;
      if (!sc || sc.dead) return;
      gsap.to(sc.root, { opacity: 0, duration: 0.8, delay: 0.2, onComplete: () => destroy(sc) });
    },
    stop() { destroy(cur); cur = null; A().stopHeartbeat(); }
  };
})();
