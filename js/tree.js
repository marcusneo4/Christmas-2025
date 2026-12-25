/* "Last Light Standing", act by act:
   1. the tree powers up along its garland   5. baubles crack… and shatter (cracks never tell)
   2. waves of lights go out                 6. a crack duel and a spotlight for the final two
   3. a camera roll-call of the last four    7. the winner lights the star
   4. the finalists drop in as glass baubles
   The 1st prize gets its own ending: both finalists explode, the room goes black and silent,
   and a single ember on the tree reveals the winner.
   Lights are drawn on a canvas (smooth with 150+ names); choreography uses GSAP. */
(function () {
  const $ = (id) => document.getElementById(id);
  const wrap = $('tree-wrap');
  const camera = $('camera');
  const cams = [camera, $('camera-top')];
  const treeLit = $('tree-lit'), night = $('night');
  /* How dark the room is: the tree, the glow and the village outside all follow. */
  const darken = (v) => { wrap.style.setProperty('--dark', v); night.style.setProperty('--dark', v); };
  const canvas = $('tree-canvas');
  const lc = $('lights-canvas');
  const lg = lc.getContext('2d');
  const labelsEl = $('labels');
  const finalsEl = $('finals');
  const SP = (t, d) => { try { if (XMAS.spectate) XMAS.spectate.emit(t, d); } catch (e) { /* spectators must never break the show */ } };
  const beam = $('beam');
  const rv = $('reveal');
  const stake = $('stake');
  const pulse = $('pulse');
  const star = $('star');
  const plate = $('winner-plate');
  const closeup = $('closeup');
  const flash = $('flash');
  const blackout = $('blackout');
  const ember = $('ember');
  const reduce = XMAS.reduceMQ;

  const G = XMAS.scene.G;
  const CX = G.CX, CY = 540, HANG_Y = 640;
  const NAMES_AT = 70;   // names are shown whenever this many lights or fewer are on the tree
  const BAUBLE = ['#c8102e', '#0e9a62', '#1d5fd6', '#8b3fd9'];   // garnet, emerald, sapphire, amethyst (phones use the same)
  const COLORS = ['#ff4d4d', '#ffae2b', '#3fd27f', '#4da3ff', '#ff73bd', '#ffe14d', '#b48cff'];

  let lights = new Map();   // name → light
  let order = [];           // lights in garland order
  let gl = null;            // garland geometry
  let glFor = -1;
  let speed = 1;
  let timeScale = 1;
  let token = 0;
  let sway = null;
  let lift = null;          // the lights-to-baubles timeline
  let dipUntil = 0;
  let labelsDirty = false;
  const look = { alpha: 1 };

  const S = (sec) => sec * speed;
  /* A virtual clock: every wait counts down at the current speed, so changing speed
     mid-round takes effect straight away. `minReal` is a floor in real milliseconds. */
  const sleepers = new Set();
  let tickId = null;
  function ensureTick() {
    if (tickId) return;
    let last = performance.now();
    tickId = setInterval(() => {
      const now = performance.now();
      const dt = (now - last) * timeScale;
      last = now;
      sleepers.forEach((s) => {
        s.left -= dt;
        if (s.left <= 0 && now >= s.minUntil) { sleepers.delete(s); s.res(); }
      });
      if (!sleepers.size) { clearInterval(tickId); tickId = null; }
    }, 25);
  }
  const sleep = (ms, minReal = 0) => new Promise((res) => { sleepers.add({ left: ms, res, minUntil: performance.now() + minReal }); ensureTick(); });
  const wait = (ms) => sleep(ms * speed);
  const waitRaw = (ms) => sleep(ms);
  const later = (fn, ms) => { sleep(ms).then(fn); };
  const ec = () => timeScale / Math.min(timeScale, 1.5);   // keeps the finale's slow beats slow at x2 and x3
  const hb = (bpm) => A().heartbeat(bpm * (1 + (timeScale - 1) * 0.3));
  const rand = (n) => XMAS.random.randomInt(n);
  const pickOne = (arr) => arr[rand(arr.length)];
  const pick = (arr, n) => XMAS.random.shuffle(arr).slice(0, n);
  const tween = (target, vars) => new Promise((res) => gsap.to(target, { ...vars, onComplete: res }));
  const A = () => XMAS.audio;

  function rgbOf(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }

  /* ---------- Glow sprites (one per colour, drawn additively) ---------- */
  const sprites = new Map();
  function sprite(hex) {
    if (sprites.has(hex)) return sprites.get(hex);
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const [r, gg, b] = rgbOf(hex);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, `rgba(${r},${gg},${b},1)`);
    gr.addColorStop(0.18, `rgba(${r},${gg},${b},.55)`);
    gr.addColorStop(0.5, `rgba(${r},${gg},${b},.14)`);
    gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    sprites.set(hex, c);
    return c;
  }

  /* ---------- Canvas sizing ---------- */
  let px = 1;
  function sizeLights() {
    const rect = lc.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = rect.width / G.W || 1;
    px = scale * dpr;
    lc.width = Math.max(1, Math.round(G.W * px));
    lc.height = Math.max(1, Math.round(G.H * px));
  }
  addEventListener('resize', () => requestAnimationFrame(sizeLights));

  /* ---------- Layout ---------- */
  function layout(names, { won = new Set(), picked = new Set() } = {}) {
    if (glFor !== names.length) {
      gl = XMAS.scene.garland(names.length);
      XMAS.scene.paintTree(canvas, gl);
      glFor = names.length;
    }
    labelsEl.innerHTML = '';
    lights = new Map();
    order = [];
    const n = names.length;
    names.forEach((name, i) => {
      const s = ((i + 0.5) / n) * gl.length;
      const p = XMAS.scene.along(gl, s);
      const color = COLORS[(i * 5 + (i >> 2)) % COLORS.length];
      const label = document.createElement('span');
      label.className = 'tag';
      label.textContent = name;
      labelsEl.append(label);
      const L = {
        name, color, s0: s, s, x: p.x, y: p.y, d: p.d,
        tilt: ((i * 7919) % 100) / 100 * 0.5 - 0.25,
        b: 0, tb: 0, fl: 0, pop: 0, hot: 0, tw: Math.random() * 6.28,
        won: won.has(name), picked: picked.has(name), lifted: false, party: false, dead: false,
        label, lx: 0, ly: 0, show: false
      };
      lights.set(name, L);
      order.push(L);
    });
    sizeLights();
    initialLabels();
  }

  function setPos(L, s) {
    L.s = s;
    const p = XMAS.scene.along(gl, s);
    L.x = p.x; L.y = p.y; L.d = p.d;
  }

  /* ---------- Name labels: only shown once the field is small enough to read ---------- */
  function labelSize(count) { return count <= 4 ? 40 : count <= 12 ? 32 : count <= 24 ? 27 : count <= 40 ? 22 : count <= 55 ? 20 : 18; }

  function placeLabels(list, positions) {
    const fs = labelSize(list.length);
    labelsEl.style.setProperty('--lfs', fs + 'px');
    const h = fs * 1.2;
    const items = list.map((L) => ({ L, p: positions.get(L) || { x: L.x, y: L.y, d: L.d, s: L.s } }))
      .sort((a, b) => (a.p.s ?? 0) - (b.p.s ?? 0));
    const placed = [];
    items.forEach(({ L, p }) => {
      const w = (L.label.offsetWidth || fs * L.name.length * 0.55) + 6;
      const bulb = 30 * (0.78 + 0.3 * (p.d ?? 1));
      const ys = [bulb + 1, -bulb - h + 8, bulb + h + 1, -bulb - 2 * h + 8, bulb + 2 * h + 1, -bulb - 3 * h + 8];
      let best = null;
      search: for (const dy of ys) {
        for (const fx of [0, -0.45, 0.45]) {
          const cx = Math.max(w / 2 + 8, Math.min(G.W - w / 2 - 8, p.x + fx * w));
          const r = { x: cx - w / 2, y: p.y + dy, w, h };
          let ov = 0;
          for (const q of placed) {
            const ox = Math.min(r.x + r.w, q.x + q.w) - Math.max(r.x, q.x);
            const oy = Math.min(r.y + r.h, q.y + q.h) - Math.max(r.y, q.y);
            if (ox > 0 && oy > 0) ov += ox * oy;
          }
          const cost = ov + Math.abs(dy) * 0.05 + Math.abs(fx) * 30;
          if (!best || cost < best.cost) best = { cost, dy, cx, r };
          if (ov === 0) break search;
        }
      }
      placed.push(best.r);
      L.ly = best.dy;
      L.lx = best.cx - p.x;
    });
  }

  function showLabels(list, animate = true, hidden = false) {
    const set = new Set(list);
    order.forEach((L) => {
      L.show = set.has(L);
      L.label.classList.toggle('on', L.show && !hidden);
      L.label.classList.toggle('instant', !animate);
    });
    if (list.length) placeLabels(list, new Map());
    labelsDirty = true;
  }

  /* Small crowds show names straight away; mid-sized ones place them but reveal each as its bulb lights. */
  function initialLabels() {
    const n = order.length;
    if (n <= 24) showLabels(order, false);
    else if (n <= NAMES_AT) showLabels(order, false, true);
    else showLabels([], false);
  }

  /* Survivors slide along the garland to spread out evenly, so their names have room. */
  function spread(list, dur = 1, still = false) {
    const sorted = list.slice().sort((a, b) => a.s - b.s);
    const m = sorted.length;
    const margin = gl.length * 0.04;
    const targets = new Map();
    sorted.forEach((L, i) => {
      const s = still ? L.s : margin + ((i + 0.5) / m) * (gl.length - margin * 2);
      targets.set(L, { s, ...XMAS.scene.along(gl, s) });
    });
    order.forEach((L) => { L.show = targets.has(L); L.label.classList.toggle('on', L.show); L.label.classList.remove('instant'); });
    placeLabels(sorted, targets);
    sorted.forEach((L) => {
      const t = targets.get(L);
      const o = { s: L.s };
      if (still) return;                                    // lights stay put; only the labels re-fit
      gsap.to(o, { s: t.s, duration: reduce.matches ? 0 : S(dur), ease: 'power2.inOut', onUpdate: () => { setPos(L, o.s); labelsDirty = true; } });
    });
    labelsDirty = true;
  }

  function updateLabels() {
    order.forEach((L) => {
      if (!L.show) return;
      L.label.style.transform = `translate(${(L.x + L.lx).toFixed(1)}px, ${(L.y + L.ly).toFixed(1)}px) translateX(-50%)`;
      L.label.classList.toggle('lit', L.b > 0.5 && !L.dead);
      L.label.classList.toggle('dead', L.dead);
    });
  }

  /* The needles glow with the lights that are still on, so the tree really dims as names go out. */
  let glow = 0, glowShown = -1, nightZoom = 1;
  function glowTree(dt) {
    let sum = 0;
    order.forEach((L) => { sum += L.lifted ? 0 : L.eb || 0; });
    const want = order.length ? Math.min(1, Math.pow(sum / order.length, 0.62)) * look.alpha : 0;
    glow += (want - glow) * Math.min(1, dt * 7);
    if (Math.abs(glow - glowShown) > 0.004) { glowShown = glow; treeLit.style.opacity = glow.toFixed(3); }
  }

  /* The star is still and front-on: drawn once, as soon as the picture has loaded. */
  const starCv = $('star3d'), starG = starCv.getContext('2d');
  let starDrawn = false;
  function drawStar() {
    if (starDrawn || !XMAS.art.ready('star')) return;
    starDrawn = true;
    starG.drawImage(XMAS.art.img.star, 0, 0, 252, 252, 0, 0, 252, 252);
  }

  /* ---------- Render loop ---------- */
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!wrap.offsetParent) return;
    if (labelsDirty) { updateLabels(); labelsDirty = false; }

    const cx = gsap.getProperty(camera, 'x') || 0;
    const cy = gsap.getProperty(camera, 'y') || 0;
    const cs = gsap.getProperty(camera, 'scaleX') || 1;
    drawStar();
    glowTree(dt);
    if (Math.abs(cs - nightZoom) > 0.002) { nightZoom = cs; night.children[0].style.transform = night.children[1].style.transform = `translate(${(cx * 0.03).toFixed(1)}px, ${(cy * 0.02).toFixed(1)}px) scale(${(1 + (cs - 1) * 0.1).toFixed(4)})`; }
    lg.setTransform(px, 0, 0, px, 0, 0);
    lg.clearRect(0, 0, G.W, G.H);
    if (look.alpha <= 0.01) return;

    const dip = now < dipUntil ? (Math.floor(now / 70) % 3 === 0 ? 0.25 : 0.85) : 1;
    order.forEach((L) => {
      if (L.party) L.b = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(now / 380 + L.tw));
      else L.b += (L.tb - L.b) * Math.min(1, dt * 14);
      if (L.fl) {
        const t = (now - L.fl) / (L.flDur || 320);
        if (t >= 1) { L.fl = 0; L.b = 0; L.tb = 0; L.pop = 1; L.dead = true; labelsDirty = true; }
        else {
          // a slow fade with a failing-filament stutter
          const stutter = t < 0.1 || Math.sin(t * 38 + L.tw * 3) > 0.2 ? 1 : 0.3;
          L.b = Math.pow(1 - t, 1.7) * stutter;
        }
      } else if (L.nm) {
        const t = (now - L.nm) / (L.nmDur || 800);
        if (t >= 1) L.nm = 0;
        else {
          // a near miss: almost out… and back
          const stutter = Math.sin(t * 46 + L.tw) > 0 ? 1 : 0.5;
          L.b = Math.max(0.04, 1 - 0.95 * Math.sin(Math.PI * t) * stutter);
        }
      }
      if (L.pop > 0) L.pop = Math.max(0, L.pop - dt * 3);
      L.eb = L.lifted ? 0 : L.b * (L.party || L.fl ? 1 : dip);
      L.sx = L.x * cs + cx;
      L.sy = L.y * cs + cy;
      L.sc = cs * (0.78 + 0.3 * L.d) * (1 + L.hot * 0.28);
    });

    // pass 1: light cast onto the needles
    lg.globalCompositeOperation = 'lighter';
    order.forEach((L) => {
      if (L.eb < 0.05) return;
      const col = L.won && !L.party ? '#ffd56b' : L.picked && !L.party ? '#47d68a' : L.color;
      const r = 62 * L.sc * (0.6 + L.eb * 0.6);
      lg.globalAlpha = Math.min(1, 0.55 * L.eb * look.alpha);
      lg.drawImage(sprite(col), L.sx - r, L.sy + 14 * L.sc - r, r * 2, r * 2);
    });

    // pass 2: the bulbs themselves
    const socket = lg.createLinearGradient(-4.6, 0, 4.6, 0);
    [[0, '#4a340c'], [0.3, '#e2bd62'], [0.55, '#a67a24'], [1, '#3a2808']].forEach(([k, c]) => socket.addColorStop(k, c));
    const shadeR = lg.createLinearGradient(-6, 0, 7, 0);
    shadeR.addColorStop(0.45, 'rgba(0,0,0,0)'); shadeR.addColorStop(1, 'rgba(0,0,0,.38)');
    lg.globalCompositeOperation = 'source-over';
    order.forEach((L) => {
      if (L.lifted) return;
      const sc = L.sc;
      lg.save();
      lg.translate(L.sx, L.sy);
      lg.rotate(L.tilt);
      lg.scale(sc, sc);
      lg.globalAlpha = look.alpha * (L.dead && !L.party ? 0.7 : 1);
      // socket
      lg.fillStyle = socket;
      lg.beginPath(); lg.roundRect(-4.6, -2.5, 9.2, 10, 1.6); lg.fill();
      lg.fillStyle = 'rgba(40,22,0,.45)';
      for (let k = 0; k < 3; k++) lg.fillRect(-4.6, 0.2 + k * 2.3, 9.2, 0.7);
      // glass
      lg.beginPath();
      lg.moveTo(0, 6);
      lg.bezierCurveTo(-7.5, 9, -8, 21, -3.2, 28);
      lg.quadraticCurveTo(0, 32, 3.2, 28);
      lg.bezierCurveTo(8, 21, 7.5, 9, 0, 6);
      const col = L.won && !L.party ? '#ffd56b' : L.picked && !L.party ? '#47d68a' : L.color;
      const e = L.eb;
      if (e > 0.06) {
        const [r, g, b] = rgbOf(col);
        const gr = lg.createRadialGradient(-1, 16, 0.5, 0, 18, 11);
        const hot = Math.min(1, e);
        gr.addColorStop(0, `rgba(255,255,255,${0.35 + hot * 0.65})`);
        gr.addColorStop(0.35, `rgba(${r},${g},${b},${0.35 + hot * 0.65})`);
        gr.addColorStop(1, `rgba(${Math.round(r * 0.45)},${Math.round(g * 0.45)},${Math.round(b * 0.45)},${0.6 + hot * 0.4})`);
        lg.fillStyle = gr;
      } else {
        const [r, g, b] = rgbOf(col);
        lg.fillStyle = L.dead ? '#20242e' : `rgb(${Math.round(r * 0.3 + 18)},${Math.round(g * 0.3 + 18)},${Math.round(b * 0.3 + 22)})`;
      }
      lg.fill();
      // a curved shade on the right, so the bulb reads as round
      lg.fillStyle = shadeR; lg.fill();
      lg.strokeStyle = `rgba(255,255,255,${0.22 + e * 0.5})`;
      lg.lineWidth = 1.1;
      lg.beginPath();
      lg.moveTo(-3.6, 12); lg.quadraticCurveTo(-5, 18, -3, 24);
      lg.stroke();
      lg.fillStyle = `rgba(255,255,255,${0.35 + e * 0.5})`;
      lg.beginPath(); lg.ellipse(-2.6, 11.5, 1.1, 1.8, 0.3, 0, 6.3); lg.fill();
      lg.restore();
    });

    // pass 3: hot cores and the pop of a bulb dying
    lg.globalCompositeOperation = 'lighter';
    order.forEach((L) => {
      if (L.lifted) return;
      if (L.eb > 0.3) {
        const col = L.won && !L.party ? '#ffd56b' : L.color;
        const r = 20 * L.sc * L.eb;
        lg.globalAlpha = Math.min(1, L.eb * look.alpha);
        lg.drawImage(sprite(col), L.sx - r, L.sy + 18 * L.sc - r, r * 2, r * 2);
      }
      if (L.pop > 0) {
        const r = 30 * L.sc * (1.4 - L.pop);
        lg.globalAlpha = L.pop * 0.8 * look.alpha;
        lg.drawImage(sprite('#ffffff'), L.sx - r, L.sy + 18 * L.sc - r, r * 2, r * 2);
      }
    });
    lg.globalAlpha = 1;
    lg.globalCompositeOperation = 'source-over';
  }
  requestAnimationFrame(frame);

  /* ---------- Helpers ---------- */
  function setStatus(num, text) {
    const n = $('status-num');
    if (num === null) n.hidden = true;
    else { n.hidden = false; n.textContent = num; }
    $('status-text').textContent = text;
    SP('status', { num, text });
  }

  function camTo(x, y, scale, dur, ease = 'power3.inOut') {
    return tween(cams, { x: CX - x * scale, y: CY - y * scale, scale, duration: reduce.matches ? 0 : S(dur), ease });
  }
  function camHome(dur = 1.2) { return tween(cams, { x: 0, y: 0, scale: 1, duration: reduce.matches ? 0 : S(dur), ease: 'power3.inOut' }); }

  function flashOnce(strength = 0.55) {
    gsap.fromTo(flash, { opacity: strength }, { opacity: 0, duration: 0.5, ease: 'power2.out', lazy: false });
  }

  let shakeRaf = null;
  function shake(intensity = 6, seconds = 0.4) {
    if (reduce.matches) return;
    cancelAnimationFrame(shakeRaf);
    const t0 = performance.now();
    const step = (now) => {
      const k = (now - t0) / (seconds * 1000);
      if (k >= 1) { wrap.style.translate = ''; return; }
      const a = intensity * (1 - k);
      wrap.style.translate = `${((Math.random() - 0.5) * 2 * a).toFixed(1)}px ${((Math.random() - 0.5) * 2 * a).toFixed(1)}px`;
      shakeRaf = requestAnimationFrame(step);
    };
    shakeRaf = requestAnimationFrame(step);
  }

  function setLook(alpha, dur = 0.8) { gsap.to(look, { alpha, duration: dur }); }

  function reset() {
    token++;
    settleIntro();
    document.querySelectorAll('.flying').forEach((el) => { gsap.killTweensOf(el); el.remove(); });
    sleepers.clear();
    XMAS.audio.stopAll();
    XMAS.cine.stop(); document.querySelectorAll('.handover').forEach((e) => e.remove()); unslide();
    XMAS.audio.restore();
    if (sway) { sway.kill(); sway = null; }
    if (lift) { lift.kill(); lift = null; }
    gsap.killTweensOf([...cams, flash, closeup, blackout, ember, look, '.hang', '.bauble', '.ribbon']);
    const still = () => { if (!gsap.isTweening(flash)) flash.style.opacity = 0; }; still(); setTimeout(still, 60); setTimeout(still, 400);     // Space right after a flash must not leave it hanging there
    gsap.set(cams, { x: 0, y: 0, scale: 1, transformOrigin: '0 0' });
    gsap.set(blackout, { opacity: 0 });
    gsap.set(ember, { opacity: 0 });
    blackout.classList.remove('on');
    look.alpha = 1;
    wrap.className = 'tree-wrap';
    darken(0);
    wrap.style.translate = '';
    XMAS.scene.setDim(0);
    XMAS.scene.setSnow(1);
    finalsEl.innerHTML = '';
    beam.className = 'beam';
    plate.className = 'winner-plate';
    closeup.className = 'closeup';
    star.classList.remove('lit');
    gsap.killTweensOf([rv, stake, finalsEl, pulse]); gsap.to(rv, { opacity: 0, duration: 0.3 });
    gsap.set([stake, pulse], { opacity: 0 }); gsap.set(finalsEl, { scale: 1, opacity: 1 });
    gsap.set(document.getElementById('confetti'), { opacity: 1 });
    order.forEach((L) => {
      gsap.killTweensOf(L);
      setPos(L, L.s0);
      L.tb = L.won || L.picked ? 0.5 : 0;
      L.fl = 0; L.nm = 0; L.pop = 0; L.hot = 0; L.lifted = false; L.party = false; L.dead = false;
    });
    initialLabels();
  }

  function markWon(name) { const L = lights.get(name); if (L) { L.won = true; L.tb = 0.5; } }
  function unmarkWon(name) { const L = lights.get(name); if (L) { L.won = false; L.tb = 0; } }
  function markPicked(name) { const L = lights.get(name); if (L) { L.picked = true; L.tb = 0.5; } }
  function clearPicked() { order.forEach((L) => { L.picked = false; }); }

  /* ---------- Baubles ---------- */
  /* The spotlight: glides to (x, y) and lights whatever is there. */
  function aim(x, y, dur = 0.5) {
    gsap.to(beam, { left: x, '--h': y + 'px', duration: reduce.matches ? 0 : S(dur), ease: 'power3.inOut', overwrite: true });
  }
  function aimAt(b, dur) { aim(b.x, b.y + 130 * (gsap.getProperty(b.bauble, 'scale') || 1), dur); }

  /* Before they leave the tree, the spotlight finds each of the last lights in turn. */
  async function sweepTree(names, alive) {
    const Ls = names.map((n) => lights.get(n));
    gsap.set(beam, { left: Ls[0].x, '--h': Ls[0].y + 40 + 'px', '--w': '220px' });
    beam.classList.add('show');
    wrap.classList.add('spotlit');
    A().whoosh(0.5);
    for (const L of Ls) {
      if (!alive()) return false;
      aim(L.x, L.y + 40, 0.42);
      order.forEach((o) => { o.hot = o === L ? 1.8 : Ls.includes(o) ? 0.9 : Math.min(o.hot, 0.6); });
      A().tick(1);
      await wait(PACE.bulbSweep);
    }
    Ls.forEach((L) => { L.hot = 1.5; });
    await wait(200);
    beam.classList.remove('show');
    wrap.classList.remove('spotlit');
    return alive();
  }

  /* Each finalist's light flares, lifts off its branch as a glowing orb, grows as it floats into place,
     then cools into a glass bauble that floats in front of the tree. */
  function liftOff(baubles, alive) {
    const tl = gsap.timeline();
    lift = tl;
    baubles.forEach((b) => { gsap.set(b.hang.querySelector('.cap'), { opacity: 0 }); gsap.set(b.glassEl, { opacity: 0 }); });
    A().whoosh(0.6);
    baubles.forEach((b, i) => {
      const L = lights.get(b.name);
      const t0 = S(0.1 + i * PACE.liftStagger);
      const orb = document.createElement('i');
      orb.className = 'orb';
      orb.style.setProperty('--c', L.color);
      finalsEl.append(orb);
      const gy = b.y + 7;                           // the bauble's centre
      gsap.set(orb, { x: L.x, y: L.y, scale: 0.3, opacity: 0 });
      tl.call(() => { if (!alive()) return; L.hot = 1.6; L.lifted = true; A().whoosh(0.7); }, null, t0);
      tl.to(orb, { opacity: 1, scale: 1.1, duration: S(0.4), ease: 'power2.out' }, t0);
      const F = S(PACE.liftFly);
      tl.to(orb, { x: b.x, duration: F, ease: 'power2.inOut' }, t0 + S(0.3));
      tl.to(orb, { y: gy, duration: F, ease: 'power3.out' }, t0 + S(0.3));
      tl.to(orb, { scale: 5.2, '--c': b.color, duration: F, ease: 'power1.inOut' }, t0 + S(0.3));
      const at = t0 + S(0.3) + F * 0.92;
      tl.call(() => { if (alive()) A().tinkle(); }, null, at);
      tl.to(b.glassEl, { opacity: 1, duration: S(0.5), ease: 'power1.out' }, at);
      tl.to(b.hang.querySelector('.cap'), { opacity: 1, duration: S(0.4) }, at);
      tl.fromTo(b.hang.querySelector('.heat'), { opacity: 1 }, { opacity: 0, duration: S(1.0), ease: 'power2.out' }, at);
      tl.to(orb, { opacity: 0, duration: S(0.5), ease: 'power1.in', onComplete: () => orb.remove() }, at);
    });
    if (reduce.matches) tl.progress(1);
  }

  function makeHang(name, color, x, y = HANG_Y) {
    const hang = document.createElement('div');
    hang.className = 'hang';
    hang.style.left = x + 'px';
    hang.style.top = y + 'px';
    hang.innerHTML = '<i class="ribbon"></i><div class="bauble"><i class="cap"></i><div class="glass">' + glassSVG(color) + '<i class="spot"></i><b class="bn"></b><i class="heat"></i></div></div>';
    hang.style.setProperty('--c', color);
    hang.querySelector('.bn').textContent = name;
    finalsEl.append(hang);
    const glassEl = hang.querySelector('.glass');
    const bn = hang.querySelector('.bn');
    requestAnimationFrame(() => {
      let size = 46;
      bn.style.fontSize = size + 'px';
      while (bn.scrollWidth > 210 && size > 28) { size -= 2; bn.style.fontSize = size + 'px'; }
      if (bn.scrollWidth > 210) {
        // long names wrap onto two lines rather than shrinking out of sight
        bn.classList.add('wrap');
        while (bn.scrollHeight > size * 2.1 && size > 22) { size -= 2; bn.style.fontSize = size + 'px'; }
      }
    });
    return { name, hang, x, y, color, glassEl, bauble: hang.querySelector('.bauble'), glass: XMAS.glass.create(glassEl), gone: false };
  }

  /* A glass bauble rendered in Blender; the name, cracks and light sit on top of it. */
  const glassSVG = (c) => `<img class="gl" src="art/${XMAS.art.bauble(c)}.webp" alt="" draggable="false">`;

  function chipsFrom(b, n = 2) {
    if (b.gone) return;
    const r = b.glassEl.getBoundingClientRect();
    XMAS.fx.chips(r.left + r.width / 2, r.bottom - r.height * 0.12, b.color, n);
  }

  function setCritical(b, alive) {
    if (b.critical) return;
    b.critical = true;
    b.hang.classList.add('critical');
    const drip = () => {
      if (!alive() || b.gone) return;
      chipsFrom(b, 1 + rand(2));
      if (Math.random() < 0.5) A().tinkle();
      later(drip, 900 + Math.random() * 1300);
    };
    later(drip, 600);
  }

  function jolt(b, amt = 5) {
    gsap.fromTo(b.bauble, { rotation: (Math.random() < 0.5 ? -1 : 1) * amt }, { rotation: 0, duration: 0.7, ease: 'elastic.out(1, 0.3)' });
  }

  function hit(b, alive, n = 1) {
    if (b.gone || b.glass.level >= 5) return 0;
    const t = b.glass.add(n, { speed: 220 + b.glass.level * 40 });
    const lv = b.glass.level;
    SP('hit', { name: b.name, level: lv });
    A().crack(0.35 + lv * 0.13);
    if (lv >= 3) A().creak(0.3 + lv * 0.1);
    jolt(b, 3 + lv * 1.5);
    shake(1.5 + lv * 1.2, 0.3);
    if (lv >= 3) chipsFrom(b, lv - 2);
    if (lv >= 5) setCritical(b, alive);
    return t;
  }

  /* A bauble groans, sheds a chip, wobbles… and holds. */
  async function fakeOut(b, alive) {
    if (b.gone) return;
    A().creak(0.9);
    gsap.to(b.bauble, { x: '+=4', duration: 0.04, repeat: 11, yoyo: true, ease: 'none' });
    shake(3, 0.5);
    chipsFrom(b, 3);
    if (b.glass.level < 5 && Math.random() < 0.6) hit(b, alive);
    await wait(900);
  }

  function shatterNow(b, power = 1) {
    if (b.gone) return;
    b.gone = true;
    const r = b.glassEl.getBoundingClientRect();
    XMAS.fx.shatterCells(b.glass.cells(), r, b.color, b.glass.impact, power, XMAS.glass.SIZE, XMAS.art.bauble(b.color));
    gsap.set(b.bauble, { opacity: 0 });
    gsap.to(b.hang.querySelector('.ribbon'), { scaleY: 0, transformOrigin: '50% 0%', duration: 0.5, ease: 'power3.in' });
  }

  /* Escalate to breaking point, then burst. A clean bauble can go from a hairline to nothing. */
  async function burst(b, alive) {
    if (b.glass.level < 5) {
      A().stress(0.8, 0.8);
      const t = b.glass.setLevel(5, { speed: 650 });
      A().crack(1);
      b.hang.classList.add('critical');
      shake(4, 0.6);
      await wait(Math.max(450, t * 1000));
      if (!alive()) return;
    }
    gsap.to(b.bauble, { x: '+=6', duration: 0.04, repeat: 9, yoyo: true, ease: 'none' });
    await wait(420);
    if (!alive()) return;
    shatterNow(b, 1);
    SP('burst', { name: b.name });
    A().shatter();
    flashOnce(0.35);
    shake(9, 0.45);
  }

  /* ---------- Shared acts ---------- */
  /* ---------- The unwrapping: how every prize is introduced ---------- */
  let pendingIntro = null;   // what still has to happen if the host presses Space before the unwrapping ends
  function settleIntro() { const f = pendingIntro; pendingIntro = null; if (f) f(); }

  function countUp(el, value, ms) {
    if (!value) return;
    const o = { v: 0 };
    let last = 0;
    el.textContent = '$0';
    gsap.to(o, {
      v: value, duration: ms / 1000, ease: 'power2.out',
      onUpdate() {
        el.textContent = XMAS.prize.fmt(Math.round(o.v));
        const now = performance.now();
        if (now - last > 62) { last = now; A().count(o.v / value); }
      },
      onComplete() { el.textContent = XMAS.prize.fmt(value); }
    });
  }

  async function unwrapOne(o, alive, open) {
    const p = o.prizes[0], grand = o.size === 'grand', quick = o.size === 'quick';
    const skin = grand ? 'gold' : 'red';
    rv.className = 'reveal one' + (grand ? ' grand' : '');
    rv.innerHTML = `<span class="rv-rank"></span><div class="rv-box"><i class="gleam"></i><img class="gbody" src="art/box-${skin}-body.webp" alt=""><img class="glid" src="art/box-${skin}-lid.webp" alt=""></div><b class="rv-name"></b><span class="rv-price"></span>`;
    const q = (c) => rv.querySelector(c);
    const box = q('.rv-box'), name = q('.rv-name'), price = q('.rv-price'), rank = q('.rv-rank');
    const tile = XMAS.prize.tile(p);
    box.prepend(tile);
    rank.textContent = o.rank;
    name.textContent = p.title || p.name;
    price.textContent = p.price || '';
    fitText(name, 1080, 104, 46);
    gsap.set([name, price], { opacity: 0 });
    gsap.set(rv, { opacity: 1 });
    if (reduce.matches) rv.querySelectorAll('.gbody, .glid').forEach((e) => e.remove());
    else gsap.set(tile, { opacity: 0 });

    // it drops in…
    A().announce();
    gsap.fromTo(rank, { opacity: 0, letterSpacing: '.6em' }, { opacity: 1, letterSpacing: '.2em', duration: 0.8, ease: 'power3.out' });
    if (!reduce.matches) {
      gsap.fromTo(box, { y: -820, rotation: -9 }, { y: 0, rotation: 0, duration: 0.58, ease: 'power2.in' });
      await waitRaw(580);
      if (!alive()) return;
      A().thud(grand ? 1.6 : 1);
      shake(grand ? 8 : 4, 0.3);
      gsap.fromTo(box, { scaleX: 1.09, scaleY: 0.88 }, { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'elastic.out(1, .42)' });
      // …rattles, harder each time…
      const times = grand ? 3 : quick ? 1 : 2, gap = grand ? 800 : 640;
      A().drumroll((360 + times * gap) / 1000 / timeScale);
      await waitRaw(360);
      for (let i = 0; i < times; i++) {
        if (!alive()) return;
        A().rattle();
        const a = 2.5 + i * 2;
        gsap.timeline().to(box, { rotation: a, y: -8 - i * 6, duration: 0.07 }).to(box, { rotation: -a, duration: 0.08, repeat: 3, yoyo: true }).to(box, { rotation: 0, y: 0, duration: 0.12 });
        gsap.fromTo(box, { scale: 1 }, { scale: 1.02 + i * 0.02, duration: gap / 1000, ease: 'power1.in' });
        await waitRaw(gap);
      }
      if (!alive()) return;
      // …and the paper tears open
      A().tear();
      flashOnce(grand ? 0.6 : 0.38);
      gsap.to(box, { scale: 1, rotation: 0, y: 0, duration: 0.3, overwrite: true });
      const lid = q('.glid'), body = q('.gbody'), D = grand ? 1.15 : 0.95;
      gsap.timeline()                                                      // the lid pops, hangs a moment, then tumbles away
        .to(lid, { y: -150, rotation: -9, duration: D * 0.34, ease: 'power3.out' })
        .to(lid, { x: 560, y: -430, rotation: 64, opacity: 0, duration: D * 0.7, ease: 'power2.in' });
      gsap.fromTo(q('.gleam'), { opacity: 0, scaleY: 0.2 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: 'power2.out' });
      gsap.to(q('.gleam'), { opacity: 0, duration: 0.8, delay: 0.55 });
      gsap.to(body, { y: 190, scale: 0.86, opacity: 0, duration: 0.6, delay: 0.42, ease: 'power2.in' });
      gsap.set(tile, { opacity: 1 });
      gsap.fromTo(tile, { scale: 0.18, y: 30, rotation: -14 }, { scale: 1, y: 0, rotation: 0, duration: D, delay: 0.1, ease: 'back.out(1.7)' });
      const r = box.getBoundingClientRect();
      XMAS.fx.burst(r.left + r.width / 2, r.top + r.height / 2, grand ? 170 : 80);
    }
    open();
    gsap.fromTo(name, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.22, ease: 'power3.out' });
    await waitRaw(620);
    if (!alive()) return;
    if (p.value) {
      const ms = grand ? 1500 : quick ? 750 : 1050;
      gsap.to(price, { opacity: 1, duration: 0.15 });
      countUp(price, p.value, ms);
      await waitRaw(ms);
      if (!alive()) return;
      A().ching(grand);
      gsap.fromTo(price, { scale: 1.32 }, { scale: 1, duration: 0.6, ease: 'back.out(2.4)' });
    }
    await waitRaw(grand ? 2900 : quick ? 1500 : 2100);
    if (!alive()) return;
    // it moves beside the tree, where it stays for the whole round
    const to = document.querySelector('#prize-tile .ptile');
    if (to && !reduce.matches) {
      const st = $('stage').getBoundingClientRect(), k = st.width / 1920;
      const at = (el) => { const x = el.getBoundingClientRect(); return { left: (x.left - st.left) / k, top: (x.top - st.top) / k, width: x.width / k, height: x.height / k }; };
      const fly = tile.cloneNode(true);
      fly.classList.add('flying');
      Object.assign(fly.style, Object.fromEntries(Object.entries(at(tile)).map(([a, v]) => [a, v + 'px'])));
      $('draw').append(fly);
      tile.style.visibility = 'hidden';
      A().whoosh(0.6);
      gsap.to(rv, { opacity: 0, duration: 0.45 });
      gsap.to(fly, { ...at(to), duration: 0.8, ease: 'power3.inOut' });
      await waitRaw(820);
      if (alive()) { settleIntro(); fly.remove(); }
    } else { gsap.to(rv, { opacity: 0, duration: 0.5 }); await waitRaw(400); }
  }

  async function unwrapMany(o, alive, open) {
    rv.className = 'reveal many';
    rv.innerHTML = '<span class="rv-rank"></span><div class="rv-row"></div>';
    rv.querySelector('.rv-rank').textContent = o.rank;
    const row = rv.querySelector('.rv-row');
    o.prizes.forEach((p) => {
      const d = document.createElement('div');
      const w = document.createElement('div');
      w.className = 'rv-gift';
      w.append(XMAS.prize.tile(p));
      if (!reduce.matches) { const g = document.createElement('img'); g.className = 'gshut'; g.alt = ''; g.src = `art/gift-${row.children.length % 2 ? 'green' : 'red'}.webp`; w.append(g); }
      d.append(w);
      const n = document.createElement('b'), c = document.createElement('span');
      n.textContent = p.title || p.name; c.textContent = p.price || '';
      d.append(n, c); row.append(d);
    });
    gsap.set(rv, { opacity: 1 });
    A().announce();
    if (reduce.matches) gsap.set(row.children, { opacity: 0 });
    else {
      gsap.set(row.querySelectorAll('.ptile, b, span'), { opacity: 0 });
      gsap.fromTo(row.querySelectorAll('.gshut'), { y: -760, rotation: -8 }, { y: 0, rotation: 0, duration: 0.62, stagger: 0.07, ease: 'bounce.out' });
    }
    A().drumroll(0.9 / timeScale);
    await waitRaw(900);
    if (!alive()) return;
    open();
    for (let i = 0; i < row.children.length; i++) {
      const d = row.children[i];
      if (reduce.matches) gsap.set(d, { opacity: 1 });
      else {
        gsap.to(d.querySelector('.gshut'), { scale: 1.35, opacity: 0, duration: 0.3, ease: 'power2.out' });
        gsap.fromTo(d.querySelector('.ptile'), { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.65, ease: 'back.out(1.9)' });
        gsap.fromTo(d.querySelectorAll('b, span'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.45, delay: 0.12, stagger: 0.06, ease: 'power3.out' });
        const r = d.getBoundingClientRect();
        XMAS.fx.glitter(r.left + r.width / 2, r.top + r.width / 2, 26);
      }
      A().step(i * 2);
      await waitRaw(420);
      if (!alive()) return;
    }
    A().ching();
    await waitRaw(2600);
    if (!alive()) return;
    gsap.to(rv, { opacity: 0, duration: 0.5 });
    await waitRaw(450);
  }

  /* Between rounds: the winner card, shards and confetti fade away and the tree settles into the dark. */
  async function outro() {
    const conf = document.getElementById('confetti');
    plate.classList.add('leaving');
    gsap.to(finalsEl, { opacity: 0, duration: 0.6, ease: 'power1.in' });
    gsap.to(conf, { opacity: 0, duration: 0.6 });
    closeup.className = 'closeup';
    beam.classList.remove('show');
    wrap.classList.add('intro');
    await waitRaw(650);
    XMAS.fx.clear();
    gsap.set([finalsEl, conf], { opacity: 1 });
  }

  /* The prize announcement, on a dimmed tree. Space during it simply starts the round.
     onOpen: the prize may now be seen (phones too). onSettled: it is in its place beside the tree. */
  async function intro(o) {
    const my = token;
    const alive = () => my === token;
    let opened = false;
    const open = () => { if (!opened) { opened = true; if (o.onOpen) o.onOpen(); } };
    pendingIntro = () => { open(); if (o.onSettled) o.onSettled(); };
    gsap.killTweensOf(rv);
    wrap.classList.add('intro');
    await (o.prizes.length > 1 ? unwrapMany : unwrapOne)(o, alive, open);
    if (!alive()) return;
    settleIntro();
    wrap.classList.remove('intro');
  }

  /* The room's edges pulse with the heartbeat, faintly at first and hard in the final two. */
  XMAS.audio.onBeat = (bpm) => {
    if (reduce.matches || !wrap.classList.contains('running')) return;
    const k = Math.max(0, Math.min(1, (bpm / (1 + (timeScale - 1) * 0.3) - 66) / 56));
    gsap.fromTo(pulse, { opacity: 0.1 + k * 0.75 }, { opacity: 0, duration: 0.62, ease: 'power2.out', overwrite: true });
  };

  /* Final four: a spotlight sweeps slowly over each bauble in random order. It decides nothing. */
  async function sweepFour(list, alive) {
    const seq = XMAS.random.shuffle(list.slice());
    gsap.set(beam, { left: seq[0].x, '--h': seq[0].y + 130 + 'px' });
    beam.classList.add('show');
    A().whoosh(0.5);
    for (const b of seq) {
      if (!alive()) return;
      aimAt(b, 0.55);
      list.forEach((k) => k.hang.classList.toggle('lit', k === b));
      SP('lit', { name: b.name });
      A().tick(1);
      await wait(950);
    }
    list.forEach((k) => k.hang.classList.remove('lit'));
    SP('lit', { name: null });
    beam.classList.remove('show');
    await wait(400);
  }

  async function powerUp(pool, alive) {
    setStatus(pool.length, 'lights on the tree');
    A().powerUp();
    const sorted = pool.map((n) => lights.get(n)).sort((a, b) => a.s - b.s);
    const span = pool.length > 40 ? 3.2 : 2.4;     // the garland lights up one bulb at a time
    sorted.forEach((L, i) => {
      const at = (i / sorted.length) * span + Math.random() * 0.1;
      gsap.delayedCall(S(at), () => {
        if (!alive()) return;
        L.tb = 1;
        if (L.show) { L.label.classList.remove('instant'); L.label.classList.add('on'); }
      });
    });
    A().lightsOn((S(span) + 0.3) / timeScale);
    await wait((span + 0.6) * 1000);
  }

  /* Waves of lights going out until `target` remain. Those in `keep` are never put out. */
  /* The field shrinks in small, suspenseful steps: 150 → 100 → 64 → 40 → 24 → 12 → 6 → 4. */
  const STEPS = [100, 64, 40, 24, 12, 6, 4];
  /* PACING — every timed beat of a round, in ms at x1 for a full show (quick rounds run at 0.62, the 1st prize at 1.12).
     Cuts start brisk and slow down as the field gets small, so the tension builds instead of plodding. */
  const PACE = {
    // per cut, keyed by how many lights will be left: [warning flicker, lights going out, beat after]
    cut: { 100: [450, 1700, 450], 64: [380, 1400, 450], 40: [400, 1500, 550], 24: [480, 1800, 650], 12: [600, 2200, 800], 6: [750, 2600, 900], 4: [900, 3000, 1000] },
    closeup: { travel: 750, hold: 1050 },        // spotlight close-up on each of the last four bulbs (full shows)
    bulbSweep: 520,                              // spotlight hop between bulbs (quick shows, no camera move)
    liftStagger: 0.24, liftFly: 1.3,             // seconds: lights lifting off the tree into baubles
    hitAim: 240, hitGap: [380, 280],             // the spotlight lands, then the crack; then a pause of base + random
    afterBurst: 700,
    duelMove: 900,
    spotHops: [6, 3], spotStart: 170, spotGrow: 1.22,
    hush: 700,
    dark: 3000,                                  // 1st prize: black and silent before the ember
  };
  function nextCount(len, target) {
    for (const st of STEPS) if (st < len && st >= target) return st;
    return target;
  }

  async function waves(pool, keep, target, alive, total) {
    let survivors = pool.slice();
    let bpm = 62;
    let wave = 0;
    hb(bpm);
    A().tension(0.05);
    await wait(350);
    while (survivors.length > target) {
      if (!alive()) return null;
      const len = survivors.length;
      const next = nextCount(len, target);
      const losers = pick(survivors.filter((n) => !keep.includes(n)), len - next);
      const keepers = survivors.filter((n) => !losers.includes(n));

      const [warn, outMs, beat] = PACE.cut[next] || [500, 2000, 700];
      setStatus(len, wave === 0 ? 'The lights are flickering…' : next <= 6 ? 'Careful now…' : 'Here it comes again…');
      dipUntil = performance.now() + (warn * speed) / timeScale;
      A().buzz(Math.max(0.4, warn / 1000 + 0.1));
      if (next <= 12) A().boom();
      await wait(warn * speed);
      if (!alive()) return null;

      setStatus(len, 'Lights out…');
      const dur = outMs * speed;                             // virtual ms the lights go out over
      SP('cut', { keep: keepers, dur: Math.round(dur / timeScale) });
      A().lightsOut(dur / 1000 / timeScale, Math.min(16, losers.length));
      let remaining = len;
      losers.forEach((name) => {
        const at = Math.random() * dur * 0.85;
        later(() => {
          if (!alive()) return;
          const L = lights.get(name);
          L.fl = performance.now();
          L.flDur = Math.max(250, (650 * speed) / timeScale);
          L.hot = 0;
          remaining--;
          $('status-num').textContent = remaining;
        }, at);
      });
      // near misses: a few survivors almost go out, then come back
      pick(keepers, Math.min(keepers.length, Math.max(1, Math.min(6, Math.round(len * 0.05))))).forEach((name) => {
        later(() => {
          if (!alive()) return;
          const L = lights.get(name);
          if (L.fl || L.lifted) return;
          L.nm = performance.now();
          L.nmDur = Math.max(400, (900 * speed) / timeScale);
          A().buzz(0.3);
        }, dur * (0.1 + Math.random() * 0.7));
      });
      await sleep(dur + 350 * speed);
      if (!alive()) return null;
      survivors = keepers;
      setStatus(survivors.length, survivors.length > target ? 'still glowing' : `${survivors.length} lights left`);
      gsap.fromTo('#status-num', { scale: 1.45, transformOrigin: '0 70%' }, { scale: 1, duration: 0.7, ease: 'back.out(2.2)' });
      const hot = survivors.length <= 12 ? 1 : survivors.length <= 30 ? 0.5 : 0;
      survivors.forEach((n) => { gsap.to(lights.get(n), { hot, duration: 0.6 }); });
      // only the first two cuts re-spread the lights; after that every light stays where it is
      if (survivors.length <= NAMES_AT) spread(survivors.map((n) => lights.get(n)), 1.0, wave >= 2);
      const darkness = Math.min(0.85, 1 - survivors.length / total);
      darken(darkness);
      XMAS.scene.setDim(darkness);
      wave++;
      bpm += 10;
      hb(bpm);
      A().tension(Math.min(0.7, 0.2 + wave * 0.15));
      await wait(survivors.length > target ? beat * speed : 450);
    }
    return survivors;
  }

  async function rollCall(names, alive, { caption = () => 'Still glowing', zoom = 2.6 } = {}) {
    wrap.classList.add('rollcall');
    // the camera centres each bulb, so the spotlight can stay put in the middle of the screen
    gsap.set(beam, { left: CX, '--h': CY - 10 * zoom + 46 + 'px', '--w': '520px' });
    for (let i = 0; i < names.length; i++) {
      if (!alive()) return false;
      const L = lights.get(names[i]);
      beam.classList.remove('show');
      closeup.className = 'closeup';
      order.forEach((o) => { o.hot = o === L ? 1.5 : Math.min(o.hot, 0.8); });
      await camTo(L.x, L.y + 10, zoom, PACE.closeup.travel / 1000);
      if (!alive()) return false;
      beam.classList.add('show');
      A().clunk();
      closeup.querySelector('span').textContent = caption(i);
      closeup.querySelector('b').textContent = names[i];
      fitText(closeup.querySelector('b'), 1100, 120, 60);
      closeup.className = 'closeup show';
      await wait(PACE.closeup.hold);
    }
    beam.classList.remove('show');
    closeup.className = 'closeup';
    wrap.classList.remove('rollcall');
    return true;
  }

  function fitText(el, max, start, min) {
    let size = start;
    el.style.fontSize = size + 'px';
    while (el.scrollWidth > max && size > min) { size -= 4; el.style.fontSize = size + 'px'; }
  }

  function partyLights(fromS = null, seconds = 1.1) {
    const my = token;
    order.forEach((L) => {
      const d = fromS === null ? Math.hypot(L.x - CX, L.y - 150) / 900 : Math.abs(L.s - fromS) / gl.length;
      gsap.delayedCall(d * seconds, () => {
        if (my !== token) return;
        L.fl = 0; L.dead = false; L.lifted = false; L.hot = 0;
        L.party = true;
        L.tb = 1;
      });
    });
    if (fromS === null) later(() => { showLabels([], true); }, 300);
  }

  /* The winner card. The name lands on its own; a beat later the prize pops in beside it. */
  const forPhones = (p) => (p ? { price: p.price || '', img: XMAS.prize.art(p.title || p.name) } : {});
  function showPlate({ label, name, prize, item, lines, instant = false }) {
    const my = token;
    plate.querySelector('.wp-label').textContent = label;
    const nameEl = plate.querySelector('.wp-name');
    const list = plate.querySelector('.wp-list');
    const slot = plate.querySelector('.wp-tile');
    list.innerHTML = ''; slot.innerHTML = '';
    plate.querySelector('.wp-price').textContent = '';
    if (lines) {
      plate.classList.add('multi');
      nameEl.textContent = '';
      plate.querySelector('.wp-prize').textContent = '';
      lines.forEach((l) => {
        const li = document.createElement('li');
        li.innerHTML = '<span class="r"></span><span class="p"></span><b></b>';
        li.prepend(XMAS.prize.tile(l.item || { title: l.prize }));
        li.children[1].textContent = l.rank;
        li.children[2].textContent = l.prize;
        li.children[3].textContent = l.who;
        list.append(li);
      });
      if (lines.length > 3) list.classList.add('tight'); else list.classList.remove('tight');
    } else {
      plate.classList.remove('multi');
      plate.classList.toggle('has-prize', Boolean(item));
      nameEl.textContent = name;
      plate.querySelector('.wp-prize').textContent = item ? item.title || item.name : prize;
      if (item) {
        slot.append(XMAS.prize.tile(item));
        plate.querySelector('.wp-price').textContent = item.price || '';
      }
      requestAnimationFrame(() => fitText(nameEl, item ? 700 : 1100, item ? 138 : 150, 56));
      if (instant || !item) plate.classList.add('gift');
      else later(() => { if (my !== token) return; plate.classList.add('gift'); A().ching(true); }, 1250);
    }
    plate.classList.add('show');
    SP('win', lines ? { label, lines: lines.map((l) => ({ rank: l.rank, prize: l.prize, who: l.who, ...forPhones(l.item) })) }
      : { label, name, prize: item ? item.name : prize, ...forPhones(item) });
  }

  function celebrate(grand) {
    star.classList.add('lit');
    flashOnce(0.7);
    wrap.classList.remove('focus', 'running', 'hush');
    wrap.classList.add('celebrate');
    darken(0);
    XMAS.scene.setDim(0);
    setLook(1, 0.6);
    A().celebrate(grand);
    A().fanfare(grand);
    later(() => A().applause(grand ? 6.5 : 3.8), 350);
    XMAS.fx.clear();                                 // under the flash: no broken glass over the winner's card
    const sr = star.getBoundingClientRect();
    XMAS.fx.burst(sr.left + sr.width / 2, sr.top + sr.height / 2, grand ? 340 : 200);
    if (grand) { XMAS.fx.rain(360); XMAS.fx.sleigh(2.2, 8, 1.25); A().crash(); }
    else XMAS.fx.sleigh(1.4, 7, 0.7, 0.07);
  }

  /* ---------- The show ---------- */
  async function run(o) {
    const { pool, winners, mode = 'full' } = o;
    reset();
    SP('pool', { names: pool });
    const my = token;
    const alive = () => my === token;
    const batch = mode === 'batch';
    const grand = mode === 'grand';
    const quick = mode === 'quick';
    speed = grand ? 1.12 : quick ? 0.62 : batch ? 0.78 : 1;
    const winner = winners[0];
    const total = pool.length;
    wrap.classList.add('running');

    // ACT 1 — power up along the garland
    await powerUp(pool, alive);
    if (!alive()) return false;
    gsap.to(cams, { x: CX - CX * 1.05, y: CY - 600 * 1.05, scale: 1.05, duration: S(40), ease: 'none' });

    // ACT 2 — waves of lights going out
    const target = batch ? winners.length : Math.min(4, pool.length);
    const survivors = await waves(pool, winners, target, alive, total);
    if (!survivors || !alive()) return false;
    gsap.killTweensOf(cams);

    if (batch) return runBatchEnding(o, survivors, alive);

    // ACT 3 — roll call: the camera visits each remaining light
    const finals = XMAS.random.shuffle(survivors);
    // the top three prizes hand over to a scene of their own
    if (o.cine && XMAS.cine.can(o.cine, finals.length)) return runScene(o, finals, winner, alive);
    if (!quick && finals.length > 1) {
      if (!(await rollCall(finals, alive))) return false;
    } else {
      await camHome(0.5);
      if (finals.length > 1 && !(await sweepTree(finals, alive))) return false;
    }

    // ACT 4 — the finalists' lights lift off the tree and cool into glass baubles
    const NUM = { 2: 'Two', 3: 'Three', 4: 'Four' };
    setStatus(finals.length, finals.length === 1 ? 'only one light left' : `${NUM[finals.length] || finals.length} lights. One ${o.item && /^\$/.test(o.item.name) ? o.item.name + ' prize' : 'prize'}.`);
    camHome(quick ? 0.5 : 1.1);                    // the camera eases out while the lights lift off
    wrap.classList.add('focus');
    setLook(0.25, 1.4);
    const gap = 320;
    const baubles = finals.map((name, i) => {
      const off = i - (finals.length - 1) / 2;
      const L = lights.get(name);
      L.show = false; L.label.classList.remove('on');
      return makeHang(name, BAUBLE[i % BAUBLE.length], CX + off * gap, HANG_Y - 30 + Math.abs(off) * 34);   // a gentle smile-shaped arc
    });
    SP('baubles', { names: finals });
    gsap.set(beam, { '--w': '330px' });
    liftOff(baubles, alive);
    await wait(Math.round((PACE.liftFly + 0.95 + (baubles.length - 1) * PACE.liftStagger) * 1000));
    if (!alive()) return false;
    const hangs = baubles.map((b) => b.hang);
    if (!reduce.matches) {
      sway = gsap.to(baubles.map((b) => b.bauble), { y: '-=9', duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.45, from: 'random' } });
    }

    // ACT 5 — cracks land on anyone; one bauble at a time breaks
    let left = baubles.slice();
    let bpm = 96;
    while (left.length > 2) {
      setStatus(left.length, left.length === 4 ? 'Who will crack?' : 'One more will break…');
      A().tension(0.8);
      const hits = 1 + rand(2);
      for (let h = 0; h < hits; h++) {
        const b = pickOne(left);
        if (!beam.classList.contains('show')) { gsap.set(beam, { left: b.x, '--h': b.y + 130 + 'px' }); beam.classList.add('show'); }
        aimAt(b, 0.32);
        left.forEach((k) => k.hang.classList.toggle('lit', k === b));
        SP('lit', { name: b.name });
        await wait(PACE.hitAim);
        hit(b, alive, Math.random() < 0.25 ? 2 : 1);
        await wait(PACE.hitGap[0] + rand(PACE.hitGap[1]));
        if (!alive()) return false;
      }
      if (!quick && Math.random() < 0.3) { await fakeOut(pickOne(left), alive); if (!alive()) return false; }
      const out = pickOne(left.filter((b) => b.name !== winner));
      aimAt(out, 0.3);
      left.forEach((k) => k.hang.classList.toggle('lit', k === out));
      SP('lit', { name: out.name });
      await wait(300);
      await burst(out, alive);
      left.forEach((k) => k.hang.classList.remove('lit'));
      SP('lit', { name: null });
      if (!alive()) return false;
      left = left.filter((b) => b !== out);
      bpm += 10;
      hb(bpm);
      await wait(PACE.afterBurst);
    }
    if (!alive()) return false;

    // ACT 6 — the final two: a crack duel, then the spotlight
    const target6 = left.find((b) => b.name === winner);
    const other = left.find((b) => b !== target6);
    beam.classList.remove('show');
    left.forEach((k) => k.hang.classList.remove('lit'));
    SP('lit', { name: null });
    if (other) {
      setStatus(2, 'Final two');
      left.forEach((b, i) => {
        b.x = CX + (i - 0.5) * 540; b.y = HANG_Y - 10;
        gsap.to(b.hang, { left: b.x, top: b.y, duration: S(PACE.duelMove / 1000), ease: 'power3.inOut' });
        gsap.to(b.bauble, { scale: 1.3, duration: S(PACE.duelMove / 1000), ease: 'power3.inOut' });
      });
      A().whoosh(0.8);
      gsap.to(finalsEl, { scale: 1.05, transformOrigin: `${CX}px ${HANG_Y}px`, duration: S(14), ease: 'sine.in' });   // a slow push-in
      if (o.item) {                                  // what they are both one crack away from
        stake.innerHTML = ''; stake.append(XMAS.prize.tile(o.item));
        gsap.fromTo(stake, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: reduce.matches ? 0 : S(0.9), delay: S(0.35), ease: 'back.out(1.6)' });
      }
      await wait(PACE.duelMove);
      if (!alive()) return false;
      hb(110);
      A().tension(1);

      // The script is chosen at random and is independent of who wins:
      // sometimes the winner is the one hanging by a thread, sometimes the clean one, sometimes both.
      const script = pickOne(['wounded', 'clean', 'both']);
      const goals = new Map();
      const lo = () => 1 + rand(2);
      if (script === 'wounded') { goals.set(target6, 5); goals.set(other, lo()); }
      else if (script === 'clean') { goals.set(target6, lo()); goals.set(other, 4 + rand(2)); }
      else { goals.set(target6, 5); goals.set(other, 5); }
      // the scripts are symmetric, so swap the roles half the time for visual variety
      setStatus(2, 'Hold your breath…');
      let pause = quick ? 600 : 720;
      let guard = 0;
      while (guard++ < 14) {
        const need = left.filter((b) => b.glass.level < goals.get(b));
        if (!need.length) break;
        const b = pickOne(need);
        hit(b, alive);
        await wait(pause);
        if (!alive()) return false;
        pause = Math.max(400, pause * 0.9);
      }
      if (!quick) { await fakeOut(pickOne(left), alive); if (!alive()) return false; }

      // spotlight: lands on either one, at random. It decides nothing.
      setStatus(2, 'Where will the light stop?');
      A().riser((3.4 * speed) / timeScale);
      hb(124);
      let pos = rand(2);
      gsap.set(beam, { left: left[pos].x, '--h': left[pos].y + 170 + 'px' });
      beam.classList.add('show');
      const hops = PACE.spotHops[0] + rand(PACE.spotHops[1]);
      let interval = PACE.spotStart;
      for (let h = 0; h <= hops; h++) {
        if (!alive()) return false;
        const b = left[pos];
        aimAt(b, Math.min(0.5, interval / 1000 * 0.9));
        left.forEach((k) => k.hang.classList.toggle('lit', k === b));
        SP('lit', { name: b.name });
        A().tick(1 + (h % 2) * 0.12);
        if (h === hops) break;
        await wait(interval * (h === hops - 1 && Math.random() < 0.45 ? 2.6 : 1));
        interval *= PACE.spotGrow;
        pos = 1 - pos;
      }

      // silence, with the glass still creaking
      A().stopHeartbeat();
      A().stopTension(0.25);
      wrap.classList.add('hush');
      gsap.to(stake, { opacity: 0, scale: 0.85, duration: 0.5, overwrite: true });
      if (sway) { sway.kill(); sway = null; }
      setStatus(2, '');
      await wait(PACE.hush);
      if (!alive()) return false;
      const creaks = quick ? 1 : 1 + rand(2);
      for (let c = 0; c < creaks; c++) {
        const b = pickOne(left);
        A().creak(0.7);
        jolt(b, 2);
        if (b.glass.level >= 4) chipsFrom(b, 1);
        await wait(550 + rand(350));
        if (!alive()) return false;
      }

      if (grand) return runGrandFinale(o, left, target6, alive);

      await burst(other, alive);
      if (!alive()) return false;
      await wait(500);
    } else if (target6) {
      aimAt(target6, 0.4);
      beam.classList.add('show');
      target6.hang.classList.add('lit');
      await wait(900);
      if (grand) return runGrandFinale(o, left, target6, alive);
    }

    // ACT 7 — the winner's bauble rises and lights the star
    beam.className = 'beam';
    wrap.classList.remove('hush');
    target6.hang.classList.remove('critical');
    target6.hang.classList.add('chosen');
    target6.glass.heal(0.5);
    gsap.set(target6.hang, { rotation: 0 });
    A().whoosh(1.2);
    await tween(target6.hang, { left: CX, y: -(HANG_Y - 150), duration: reduce.matches ? 0 : S(1.3), ease: 'power2.in' });
    gsap.to(target6.bauble, { scale: 0.2, opacity: 0, duration: 0.3 });
    if (!alive()) return false;

    celebrate(false);
    partyLights();
    showPlate({ label: o.plateLabel || 'Lights the star!', name: winner, prize: o.prizeText || '', item: o.item });
    setStatus(null, 'We have a winner!');
    later(() => { if (alive()) finalsEl.innerHTML = ''; }, 800);
    await wait(1200);
    return alive();
  }

  /* From the tree to the scene without a cut. The last four lights float off the branches and take the colours they will have
     in the scene. While they hang there the scene is built behind them. Then the marbles drop and the camera follows them down,
     the train's headlight comes straight at you, or the lights rise into the sky over Santa's village. */
  const HAND = { marble: ['#e0252f', '#17a35c', '#2f74ff', '#ffb31a'], train: ['#d81f33', '#12a066', '#2f6fe8', '#9a4fe0'], santa: ['#ffc45a', '#ffc45a', '#ffc45a', '#ffc45a'] };
  let slide = null;
  function unslide() { if (slide) { slide.kill(); slide = null; } [...$('stage').children].forEach((e) => { e.style.translate = ''; e.style.maskImage = e.style.webkitMaskImage = ''; }); }
  async function handover(o, finals, alive, scene) {
    const kind = o.cine, tint = {}, layer = document.createElement('div'); layer.className = 'handover ' + kind; $('stage').append(layer);
    setStatus(4, 'Four lights left');
    const at = (() => { const k = $('stage').getBoundingClientRect(), r = wrap.getBoundingClientRect(), z = k.width / 1920 || 1; return [(r.left - k.left) / z, (r.top - k.top) / z]; })();
    camHome(1.2); setLook(0.18, 1.6);
    const orbs = finals.map((name, i) => {
      const L = lights.get(name), el = document.createElement('div'); tint[name] = i; el.className = 'ho'; el.style.setProperty('--c', HAND[kind][i]); el.innerHTML = '<div class="ho-in"><i></i><b></b></div>'; el.querySelector('b').textContent = name; layer.append(el);
      const x = 960 + (i - 1.5) * 410, y = 480 + (Math.abs(i - 1.5) > 1 ? 0 : 34), t = S(0.35 + i * 0.26), F = S(1.25);
      gsap.set(el, { x: L ? L.x + at[0] : x, y: L ? L.y + at[1] : y, scale: 0.14, opacity: 0 }); gsap.set(el.querySelector('b'), { opacity: 0, y: -12 });
      gsap.to(el, { opacity: 1, duration: S(0.25), delay: t, onStart: () => { if (!alive()) return; if (L) { L.show = false; L.label.classList.remove('on'); L.lifted = true; } A().whoosh(0.7); SP('lit', { name }); } });
      gsap.to(el, { x, duration: F, delay: t + S(0.1), ease: 'power2.inOut' }); gsap.to(el, { y, scale: 1, duration: F, delay: t + S(0.1), ease: 'power3.out' });
      gsap.to(el.querySelector('b'), { opacity: 1, y: 0, duration: S(0.5), delay: t + F * 0.8, onStart: () => { if (alive()) A().tinkle(); } });
      return el;
    });
    const clear = () => { gsap.killTweensOf(orbs); layer.remove(); unslide(); };
    await wait(3000);
    if (!alive()) { clear(); return false; }
    SP('lit', { name: null });
    let go, root = null; const gate = new Promise((r) => { go = r; });
    await new Promise((r) => { requestAnimationFrame(() => setTimeout(r, 40)); });   // the lights are still now: a good moment for the heavy lifting
    let over = false; const show = XMAS.cine.play(kind, { ...scene, tint, go: gate, built: (r) => { root = r; } }).then((r) => { over = true; return r; });
    for (let i = 0; i < 400 && !root && !over && alive(); i++) await new Promise((r) => setTimeout(r, 25));
    if (!root || !alive()) { clear(); go(); return alive() ? show : false; }
    await wait(500);
    if (!alive()) { clear(); go(); return false; }
    const D = 1.35;
    if (kind === 'train') {
      const flash = document.createElement('i'); flash.className = 'ho-flash'; layer.append(flash);
      orbs.forEach((el, i) => { gsap.to(el.querySelector('b'), { opacity: 0, duration: 0.25 }); gsap.to(el, { x: 960, y: 520, scale: 0.55, '--c': '#ffe2a0', duration: 0.75, delay: Math.abs(i - 1.5) * 0.08, ease: 'power3.in' }); });
      A().riser(1.7); await new Promise((r) => setTimeout(r, 860));
      gsap.fromTo(flash, { scale: 0.05, opacity: 1 }, { scale: 1.5, duration: 0.85, ease: 'power3.in' });
      await new Promise((r) => setTimeout(r, 850)); A().boom();
      go(); layer.classList.add('bright'); orbs.forEach((el) => { el.style.display = 'none'; });
      gsap.to(flash, { opacity: 0, duration: 1.1, ease: 'power1.out', onComplete: clear });
    } else {
      const up = kind === 'santa';
      if (up) { orbs.forEach((el, i) => { gsap.to(el.querySelector('b'), { opacity: 0, duration: 0.3 }); gsap.to(el, { y: 150 + (i % 2) * 90, x: '+=' + (i - 1.5) * 60, scale: 0.18, duration: 1.0, delay: i * 0.07, ease: 'power2.in' }); }); A().sleighBells(2.6); A().whoosh(1.4); }
      else orbs.forEach((el, i) => { const d = i * 0.13; gsap.to(el.querySelector('b'), { opacity: 0, duration: 0.2, delay: d }); gsap.to(el, { y: '-=70', duration: 0.24, delay: d, ease: 'power2.out' }); gsap.to(el, { y: 1300, duration: 0.62, delay: d + 0.24, ease: 'power2.in', onStart: () => A().tick(0.7 + i * 0.12) }); });
      await new Promise((r) => setTimeout(r, up ? 620 : 520));
      if (!up) A().whoosh(1.2);
      // one camera move: the whole evening slides away and the scene follows it in, melting together at the join
      const dir = up ? 1 : -1, all = [...$('stage').children].filter((e) => e !== root && e !== layer), k = { v: 0 }, H = 1080 * 0.8;
      const move = () => { const y = k.v * H * dir, soft = Math.round(46 * Math.min(1, (1 - k.v) * 3)); all.forEach((e) => { e.style.translate = `0 ${y}px`; }); root.style.translate = `0 ${-dir * (1 - k.v) * 1080}px`; const m = soft > 0 ? `linear-gradient(${up ? 'to top' : 'to bottom'}, transparent, #000 ${soft}%)` : ''; root.style.maskImage = m; root.style.webkitMaskImage = m; };
      root.style.background = 'none'; move(); go();
      slide = gsap.to(k, { v: 1, duration: D, ease: 'power2.inOut', onUpdate: move, onComplete: () => { root.style.background = ''; } });
      if (up) gsap.to(layer, { y: 500, opacity: 0, duration: D, ease: 'power3.inOut' });
      gsap.delayedCall(D + 0.1, clear);
    }
    return show;
  }

  async function runScene(o, finals, winner, alive) {
    A().stopHeartbeat();
    A().stopTension(0.3);
    wrap.classList.add('focus');
    SP('baubles', { names: finals });                  // the phones follow along, one name dropping at a time
    const ran = await handover(o, finals, alive, { names: finals, winner, item: o.item, status: setStatus, sp: SP,
      label: (o.lines && o.lines[0] && o.lines[0].rank) || '', prize: o.item ? (/^\$/.test(o.item.name) || !o.item.price ? o.item.name : `${o.item.title || o.item.name} · ${o.item.price}`) : '' });
    if (!ran || !alive()) return false;
    camHome(0);
    wrap.classList.remove('focus', 'hush');
    order.forEach((L) => { L.hot = 0; });
    const grand = o.cine === 'santa';
    celebrate(grand);
    partyLights();
    showPlate({ label: o.plateLabel || 'Lights the star!', name: winner, prize: o.prizeText || '', item: o.item });
    setStatus(null, grand ? '1st prize winner!' : 'We have a winner!');
    XMAS.cine.outro();
    await wait(1200);
    return alive();
  }

  /* 1st prize: both baubles burst, the room goes black and silent, and an ember finds the winner. */
  async function runGrandFinale(o, left, target, alive) {
    const winner = target.name;
    beam.classList.remove('show');
    left.forEach((b) => b.hang.classList.remove('lit'));
    // both start breaking at once
    A().stress(2.4, 1.2);
    left.forEach((b) => { b.hang.classList.add('critical'); b.glass.setLevel(5, { speed: 380 }); });
    A().crack(1);
    for (let k = 0; k < 6; k++) {
      shake(2 + k * 1.6, 0.4);
      left.forEach((b) => { jolt(b, 3 + k); if (k % 2) chipsFrom(b, 1 + (k >> 1)); });
      if (k % 2) A().crack(0.6 + k * 0.08);
      gsap.fromTo(flash, { opacity: 0.04 + k * 0.03 }, { opacity: 0, duration: 0.25 });
      await waitRaw(400);
      if (!alive()) return false;
    }
    left.forEach((b) => gsap.to(b.bauble, { x: '+=7', duration: 0.035, repeat: 11, yoyo: true, ease: 'none' }));
    await waitRaw(420);
    if (!alive()) return false;

    // BOOM — both explode together
    left.forEach((b) => { shatterNow(b, 1.7); SP('burst', { name: b.name }); });
    A().bigBurst();
    flashOnce(0.95);
    shake(16, 0.7);
    if (sway) { sway.kill(); sway = null; }
    await waitRaw(650);
    if (!alive()) return false;

    // black and silent
    A().silence(0.06);
    XMAS.fx.clear();
    blackout.classList.add('on');
    SP('dark');
    gsap.set(blackout, { opacity: 1 });
    look.alpha = 0;
    order.forEach((L) => { L.tb = 0; L.b = 0; L.hot = 0; });
    showLabels([], false);
    XMAS.scene.setDim(1);
    XMAS.scene.setSnow(0.35);
    darken(1);
    finalsEl.innerHTML = '';
    setStatus(null, '');
    await sleep(PACE.dark, PACE.dark * 0.85);
    if (!alive()) return false;

    // an ember breathes on the tree where the winner's light hangs
    const L = lights.get(winner);
    const wr = wrap.getBoundingClientRect();
    const st = document.getElementById('stage').getBoundingClientRect();
    const k = wr.width / G.W;
    const ex = (wr.left - st.left) / k + L.x;
    const ey = (wr.top - st.top) / k + L.y + 18;
    SP('ember');
    ember.style.left = ex + 'px';
    ember.style.top = ey + 'px';
    for (const peak of [0.4]) {
      await tween(ember, { opacity: peak, duration: 1.3 * ec(), ease: 'sine.inOut' });
      await tween(ember, { opacity: 0.02, duration: 1.2 * ec(), ease: 'sine.inOut' });
      if (!alive()) return false;
      await waitRaw(250);
    }
    await tween(ember, { opacity: 1, duration: 1.5 * ec(), ease: 'sine.in' });
    if (!alive()) return false;

    // it catches
    A().restore();
    A().ignite();
    L.lifted = false; L.dead = false; L.tb = 1; L.b = 1; L.hot = 1.4;
    look.alpha = 1;
    order.forEach((o2) => { if (o2 !== L) { o2.tb = 0; o2.b = 0; } });
    gsap.to(ember, { opacity: 0, duration: 0.8 });
    gsap.to(blackout, { opacity: 0.55, duration: 1.6 });
    darken(0.85);
    await camTo(L.x, L.y + 10, 2.4, 1.8, 'power2.inOut');
    if (!alive()) return false;
    closeup.querySelector('span').textContent = o.prizeLabel || 'The 1st prize';
    closeup.querySelector('b').textContent = winner;
    fitText(closeup.querySelector('b'), 1100, 120, 60);
    closeup.className = 'closeup show';
    await waitRaw(2100);
    if (!alive()) return false;

    // the light runs along the garland and the whole tree comes back
    closeup.className = 'closeup';
    A().lightsOn(2.6);
    partyLights(L.s, 2.6);
    gsap.to(blackout, { opacity: 0, duration: 2.4, onComplete: () => blackout.classList.remove('on') });
    XMAS.scene.setDim(0);
    XMAS.scene.setSnow(1);
    await camHome(2.0);
    if (!alive()) return false;
    later(() => showLabels([], true), 200);
    celebrate(true);
    showPlate({ label: o.plateLabel || '1st prize winner', name: winner, prize: o.prizeText || '', item: o.item });
    setStatus(null, '1st prize winner!');
    await waitRaw(1400);
    return alive();
  }

  /* Batch rounds: several prizes at once. The last lights standing win, lowest prize first. */
  async function runBatchEnding(o, survivors, alive) {
    const ordered = o.winners.filter((w) => survivors.includes(w));
    setStatus(ordered.length, 'lights left — all winners!');
    await camHome(0.8);
    wrap.classList.add('rollcall');
    for (let i = 0; i < ordered.length; i++) {
      if (!alive()) return false;
      const L = lights.get(ordered[i]);
      order.forEach((x) => { x.hot = x === L ? 1.5 : Math.min(x.hot, 1); });
      await camTo(L.x, L.y + 10, 2.2, 0.8);
      if (!alive()) return false;
      const line = o.lines[i];
      closeup.querySelector('span').textContent = `${line.rank} · ${line.prize}`;
      closeup.querySelector('b').textContent = L.name;
      fitText(closeup.querySelector('b'), 1100, 120, 60);
      closeup.className = 'closeup show';
      A().boom();
      L.won = true;
      await wait(1500);
      closeup.className = 'closeup';
    }
    wrap.classList.remove('rollcall');
    await camHome(0.9);
    if (!alive()) return false;
    celebrate(false);
    partyLights();
    showPlate({ label: o.plateLabel || 'They light the star!', lines: o.lines.map((l, i) => ({ ...l, who: ordered[i] })) });
    setStatus(null, `${ordered.length} winners!`);
    await wait(1200);
    return alive();
  }

  /* Instant winner state, used when resuming after a reload. */
  function showWinner(winners, { plateLabel, prizeText, item, lines } = {}) {
    reset();
    star.classList.add('lit');
    wrap.classList.add('celebrate');
    order.forEach((L) => { L.party = true; });
    showLabels([], false);
    if (lines) showPlate({ label: plateLabel, lines: lines.map((l, i) => ({ ...l, who: winners[i] })) });
    else showPlate({ label: plateLabel, name: winners[0], prize: prizeText, item, instant: true });
    setStatus(null, 'We have a winner!');
  }

  XMAS.tree = {
    layout, reset, run, intro, outro, showWinner, setStatus, markWon, unmarkWon, markPicked, clearPicked,
    cancel: () => { pendingIntro = null; reset(); },
    setTimeScale(x) { timeScale = x; gsap.globalTimeline.timeScale(x); XMAS.audio.setRate && XMAS.audio.setRate(x); },
    get timeScale() { return timeScale; }
  };
})();
