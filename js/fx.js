/* Particles on a full-window canvas: confetti, glass shards that follow the crack web,
   falling chips and glitter. Respects reduced motion. */
(function () {
  const canvas = document.getElementById('confetti');
  const g = canvas.getContext('2d');
  const colors = ['#ffd56b', '#fff3c4', '#ff5a5a', '#47d68a', '#56a8ff', '#ffb43a'];
  const reduce = XMAS.reduceMQ;
  let pieces = [];
  let raf = null;
  let rain = 0;

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', size);
  size();

  function hexToRgb(c) {
    if (!c || c[0] !== '#') return [255, 255, 255];
    const n = parseInt(c.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  const mix = ([r, gg, b], k) => k >= 0
    ? `rgb(${Math.round(r + (255 - r) * k)},${Math.round(gg + (255 - gg) * k)},${Math.round(b + (255 - b) * k)})`
    : `rgb(${Math.round(r * (1 + k))},${Math.round(gg * (1 + k))},${Math.round(b * (1 + k))})`;

  function piece(x, y, vx, vy) {
    return {
      kind: 'confetti', x, y, vx, vy,
      w: 8 + Math.random() * 10,
      h: 5 + Math.random() * 6,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: colors[(Math.random() * colors.length) | 0],
      life: 1
    };
  }

  /* A shard is a flat piece of the shell, tumbling in three dimensions. M is its rotation (3x3, row by row). */
  const LIGHT = [-0.42, -0.55, 0.72];
  function stepShard(p, dt, floor) {
    p.age += dt;
    // a beat of slow motion as it goes off, then real speed
    const t = dt * (p.age < 0.07 ? 0.14 : p.age < 0.4 ? 0.38 : Math.min(1, 0.38 + (p.age - 0.4) * 2.4));
    if (p.rest) { p.rest += dt; p.life = 1 - (p.rest - 0.7) / 0.6; return; }
    const drag = Math.exp(-p.drag * t);
    p.vx *= drag; p.vz *= drag; p.vy = p.vy * drag + p.grav * t;
    p.x += p.vx * t; p.y += p.vy * t; p.z += p.vz * t;
    spin(p, p.w * t);
    const low = floor + p.depth;
    if (p.y > low && p.vy > 0) {
      p.y = low; p.vy *= -0.3; p.vx *= 0.62; p.vz *= 0.5; p.w *= 0.55; p.bounced++;
      if (p.bounced > 2 || p.vy > -70) p.rest = 0.001;
    }
    if (p.x < -200 || p.x > innerWidth + 200) p.life = 0;
    if (p.age > 4) p.life -= dt * 3;
  }
  function spin(p, a) {                                       // turn M about the shard's own axis (Rodrigues)
    const [x, y, z] = p.axis, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    const R = [c + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, c + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, c + z * z * k];
    const M = p.M, out = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) out[i * 3 + j] = R[i * 3] * M[j] + R[i * 3 + 1] * M[3 + j] + R[i * 3 + 2] * M[6 + j];
    p.M = out;
  }
  function drawShard(p) {
    if (p.life <= 0) return;
    const M = p.M, n = p.n;
    const nx = M[0] * n[0] + M[1] * n[1] + M[2] * n[2], ny = M[3] * n[0] + M[4] * n[1] + M[5] * n[2], nz = M[6] * n[0] + M[7] * n[1] + M[8] * n[2];
    const front = nz > 0, face = front ? 1 : -1;
    const lit = Math.max(0, face * (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]));
    const spec = Math.pow(lit, 18);
    const moving = Math.min(1, p.age * 2.5);                  // at the first instant it still looks like the whole ball
    const s = Math.max(0.6, Math.min(1.7, 1100 / (1100 - p.z)));
    g.save();
    g.transform(M[0] * s, M[3] * s, M[1] * s, M[4] * s, p.x, p.y);
    g.globalAlpha = Math.max(0, Math.min(1, p.life));
    g.beginPath();
    p.poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    if (front && p.pic) {
      g.save(); g.clip();
      g.drawImage(p.pic, p.ox, p.oy, p.pw, p.pw * 1.16);
      g.restore();
    } else {                                                  // the silvered inside of the ornament
      const v = Math.round(96 + 150 * lit);
      g.fillStyle = front ? mix(p.rgb, lit * 0.5 - 0.15) : `rgb(${v},${Math.round(v * 1.02)},${Math.round(v * 1.08)})`;
      g.fill();
    }
    if (moving > 0.05) {
      if (front) { g.fillStyle = `rgba(0,0,0,${(1 - lit) * 0.22 * moving})`; g.fill(); }
      if (spec > 0.04) { g.fillStyle = `rgba(255,255,255,${spec * 0.85 * moving})`; g.fill(); }
      g.strokeStyle = `rgba(255,255,255,${(0.18 + spec * 0.8) * moving})`; g.lineWidth = 0.9; g.stroke();
    }
    g.restore();
  }
  const unit = (x, y, z) => { const h = Math.hypot(x, y, z) || 1; return [x / h, y / h, z / h]; };
  function shard(o) {
    return Object.assign({ kind: 'shard', M: [1, 0, 0, 0, 1, 0, 0, 0, 1], axis: unit(Math.random() - 0.5, Math.random() - 0.5, (Math.random() - 0.5) * 0.6),
      z: 0, age: 0, rest: 0, bounced: 0, life: 1, drag: 0.5 + Math.random() * 0.7, grav: 1900 * innerHeight / 1080, depth: (Math.random() - 0.5) * 34 }, o);
  }

  let last = 0;
  function loop() {
    const now = performance.now(), dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    g.clearRect(0, 0, innerWidth, innerHeight);
    if (rain > 0) {
      for (let i = 0; i < 3; i++) pieces.push(piece(Math.random() * innerWidth, -20, (Math.random() - 0.5) * 2, 2 + Math.random() * 3));
      rain--;
    }
    const floor = innerHeight * 0.97;
    g.globalCompositeOperation = 'source-over';
    pieces.forEach((p) => {
      if (p.kind === 'shard') { stepShard(p, dt, floor); drawShard(p); return; }
      if (p.kind === 'dust') {
        const k = Math.exp(-3.2 * dt);
        p.vx *= k; p.vy = p.vy * k + 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt / p.ttl;
        g.fillStyle = `rgba(235,244,255,${Math.max(0, p.life) * 0.8})`;
        g.fillRect(p.x, p.y, p.s, p.s);
        return;
      }
      if (p.kind === 'flash') {
        p.age += dt; p.life = 1 - p.age / 0.32;
        if (p.life <= 0) return;
        const rad = p.r * (0.7 + p.age * 5);
        g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        gr.addColorStop(0, `rgba(255,252,240,${p.life * p.life * 0.9})`); gr.addColorStop(0.4, `rgba(${p.rgb},${p.life * 0.35})`); gr.addColorStop(1, `rgba(${p.rgb},0)`);
        g.fillStyle = gr; g.fillRect(p.x - rad, p.y - rad, rad * 2, rad * 2);
        g.restore();
        return;
      }
      if (p.kind === 'glitter') {
        p.vy += 0.12; p.vx *= 0.98; p.x += p.vx; p.y += p.vy; p.life -= p.decay;
        const a = Math.max(0, p.life) * (0.5 + 0.5 * Math.sin(p.ph += 0.6));
        g.fillStyle = `rgba(255,250,235,${a})`;
        g.fillRect(p.x, p.y, p.s, p.s);
        return;
      }
      p.vy += 0.18;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      if (p.y > innerHeight + 40) p.life = 0;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.r);
      g.scale(1, Math.cos(p.r * 2));
      g.fillStyle = p.c;
      g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      g.restore();
    });
    if (santa) drawSanta(performance.now());
    pieces = pieces.filter((p) => p.life > 0);
    if (pieces.length || rain > 0 || santa) raf = requestAnimationFrame(loop);
    else { raf = null; last = 0; g.clearRect(0, 0, innerWidth, innerHeight); }
  }

  function start() { if (!raf) raf = requestAnimationFrame(loop); }

  function glitter(x, y, n, spread = 8) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = Math.random() * spread;
      pieces.push({ kind: 'glitter', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, s: 1.5 + Math.random() * 2.5, life: 1, decay: 0.008 + Math.random() * 0.02, ph: Math.random() * 6 });
    }
  }

  /* Santa's sleigh and three reindeer, rendered in Blender as a 16-frame gallop, crossing the sky once. */
  let santa = null;
  function drawSanta(t) {
    const k = (t - santa.t0) / santa.dur;
    if (k >= 1) { santa = null; return; }
    if (k < 0) return;
    const sc = Math.min(innerWidth / 1920, innerHeight / 1080);
    const W = 760 * sc * santa.size, H = W * 257 / 880;                                   // one frame of the 4 x 4 sheet is 880 x 257
    const x = -W + k * (innerWidth + W * 1.1);
    const y = innerHeight * (santa.height - 0.04 * Math.sin(k * Math.PI)) + Math.sin(k * 14) * 8 * sc;
    for (let i = 0; i < 3; i++) pieces.push({ kind: 'glitter', x: x + W * (0.02 + Math.random() * 0.2), y: y + H * (0.7 + Math.random() * 0.25), vx: -1 - Math.random() * 2, vy: -1 + Math.random(), s: 2 + Math.random() * 3, life: 0.9, decay: 0.012 + Math.random() * 0.02, ph: Math.random() * 6 });
    if (!XMAS.art.ready('sleigh')) return;
    const f = Math.floor((t - santa.t0) / 36) % 16;
    g.save();
    g.translate(x + W / 2, y + H / 2);
    g.rotate(-0.05 * Math.cos(k * Math.PI));                                 // climbs, then dips
    g.shadowColor = 'rgba(255,205,110,.75)'; g.shadowBlur = 26 * sc;
    g.drawImage(XMAS.art.img.sleigh, (f % 4) * 880, Math.floor(f / 4) * 257, 880, 257, -W / 2, -H / 2, W, H);
    g.restore();
  }

  XMAS.fx = {
    /* size: 1 is the big fly-past; height: how far down the screen he crosses (0 = top edge). */
    sleigh(delay = 0, seconds = 7, size = 1, height = 0.08) {
      if (reduce.matches) return;
      santa = { t0: performance.now() + delay * 1000, dur: seconds * 1000, size, height };
      start();
    },
    /* Burst from screen point (x, y) in CSS pixels. */
    burst(x, y, count = 160) {
      const n = reduce.matches ? Math.round(count / 5) : count;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
        const s = 8 + Math.random() * 14;
        pieces.push(piece(x, y, Math.cos(a) * s, Math.sin(a) * s));
      }
      start();
    },
    /* Confetti falling from the top for `frames` frames. */
    rain(frames = 240) {
      rain = reduce.matches ? 40 : frames;
      start();
    },
    /* Shatter a bauble along its crack web.
       cells: polygons in glass pixels (0–size); rect: the glass element's screen rect;
       impact: {x, y} in glass pixels; power: 1 normal, 1.6 for the grand double burst. */
    shatterCells(cells, rect, color, impact, power = 1, size = 220, art = null) {
      const pic = art && XMAS.art.ready(art) ? XMAS.art.img[art] : null;
      const pw = rect.width * 1.008;                       // where the picture sits over the glass (see .glass .gl)
      const k = rect.width / size;
      const rgb = hexToRgb(color);
      const ix = rect.left + impact.x * k, iy = rect.top + impact.y * k;
      const bx = rect.left + rect.width / 2, by = rect.top + rect.height / 2, R = rect.width / 2;
      const unitPx = innerHeight / 1080;
      const list = reduce.matches ? cells.filter((_, i) => i % 3 === 0) : cells;
      list.forEach((poly) => {
        const pts = poly.map((p) => [rect.left + p.x * k, rect.top + p.y * k]);
        const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
        const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        // where this piece sits on the ball decides which way it faces and flies
        const nx = (cx - bx) / R, ny = (cy - by) / R, n = unit(nx, ny, Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny)));
        const hit = Math.max(0, 1 - Math.hypot(cx - ix, cy - iy) / (R * 1.4));     // nearest the impact flies hardest
        const out = (240 + Math.random() * 330 + hit * 420) * power * unitPx;
        pieces.push(shard({
          pic, pw, rgb, n, x: cx, y: cy,
          ox: rect.left - rect.width * 0.004 - cx, oy: rect.top - rect.width * 0.159 - cy,
          poly: pts.map(([x, y]) => [x - cx, y - cy]),
          vx: n[0] * out + (Math.random() - 0.5) * 90, vy: n[1] * out - (150 + Math.random() * 260) * power * unitPx, vz: n[2] * out * 0.8,
          w: (2.5 + Math.random() * 8) * (Math.random() < 0.5 ? -1 : 1)
        }));
      });
      if (pic) {                                        // the gold cap comes off in one piece
        const w = rect.width, x = bx, y = rect.top - w * 0.06, hw = w * 0.125;
        pieces.push(shard({ pic, pw, rgb: [200, 160, 70], n: [0, 0, 1], x, y,
          ox: rect.left - w * 0.004 - x, oy: rect.top - w * 0.159 - y,
          poly: [[-hw, -w * 0.1], [hw, -w * 0.1], [hw, w * 0.085], [-hw, w * 0.085]],
          axis: unit(0.3, 0.2, 1), vx: (Math.random() - 0.5) * 160 * unitPx, vy: -420 * unitPx * power, vz: 0, w: (Math.random() - 0.5) * 7, drag: 0.2 }));
      }
      pieces.push({ kind: 'flash', x: ix, y: iy, r: R * 0.55, rgb: rgb.join(','), age: 0, life: 1 });
      for (let i = 0; i < (reduce.matches ? 30 : 170 * power); i++) {             // powdered glass
        const a = Math.random() * 6.28, v = Math.pow(Math.random(), 2) * 900 * power * unitPx;
        pieces.push({ kind: 'dust', x: bx + Math.cos(a) * R * 0.5, y: by + Math.sin(a) * R * 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, s: 1 + Math.random() * 2.2, ttl: 0.5 + Math.random() * 0.9, life: 1 });
      }
      glitter(ix, iy, reduce.matches ? 10 : Math.round(30 * power), 9 * power);
      start();
    },
    /* A couple of tiny chips flaking off a stressed bauble. */
    chips(x, y, color, n = 3) {
      const rgb = hexToRgb(color);
      for (let i = 0; i < n; i++) {
        const s = 3 + Math.random() * 5;
        pieces.push(shard({ rgb, n: [0, 0, 1], x: x + (Math.random() - 0.5) * 40, y,
          poly: [[-s, -s * 0.6], [s, -s * 0.2], [0, s]],
          vx: (Math.random() - 0.5) * 90, vy: Math.random() * 60, vz: 0, w: (Math.random() - 0.5) * 14 }));
      }
      glitter(x, y, 6, 2);
      start();
    },
    glitter(x, y, n = 30) { glitter(x, y, n); start(); },
    clear() { pieces = []; rain = 0; santa = null; }
  };
})();
