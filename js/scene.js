/* The room: the tree's geometry, the spiral
   light garland that wraps it, drifting bokeh behind and slow snow in front. */
(function () {
  const reduce = XMAS.reduceMQ;

  /* Tree geometry, in tree-stage coordinates (1320×1080). Shared with tree.js. */
  const G = { CX: 660, TIP: 168, BASE: 928, HALF: 545, W: 1320, H: 1080 };
  G.halfAt = (y) => {
    const v = Math.max(0, Math.min(1, (y - G.TIP) / (G.BASE - G.TIP)));
    return G.HALF * Math.pow(v, 0.9);
  };

  /* Seeded RNG so the tree looks the same every time it is painted. */
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  const SC = 1.5;

  /* ---------- The garland: a spiral wrapping the cone; only its front half is visible ---------- */
  function garland(n) {
    const T = Math.max(4, Math.min(10, Math.round(n / 15) + 3));
    const y0 = 262, y1 = 884;
    const steps = T * 160;
    const arcs = [];
    let cur = null;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const th = u * T * Math.PI * 2 - Math.PI / 2;
      const depth = Math.cos(th);
      const y = y0 + u * (y1 - y0) + 18 * depth;
      const rr = G.halfAt(y) * 0.86;
      const x = G.CX + rr * Math.sin(th);
      if (depth > 0.1) {
        if (!cur) { cur = { pts: [] }; arcs.push(cur); }
        cur.pts.push({ x, y, d: depth });
      } else cur = null;
    }
    // cumulative arc length across all front arcs
    let total = 0;
    arcs.forEach((a) => {
      a.start = total;
      a.pts.forEach((p, i) => {
        if (i) total += Math.hypot(p.x - a.pts[i - 1].x, p.y - a.pts[i - 1].y);
        p.s = total;
      });
      a.end = total;
    });
    return { arcs, length: total, turns: T };
  }

  /* Point on the garland at arc-length s (0…length). */
  function along(gl, s) {
    s = Math.max(0, Math.min(gl.length, s));
    let a = gl.arcs[gl.arcs.length - 1];
    for (const arc of gl.arcs) { if (s <= arc.end) { a = arc; break; } }
    const pts = a.pts;
    let lo = 0, hi = pts.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].s < s) lo = m; else hi = m; }
    const p = pts[lo], q = pts[hi];
    const k = q.s === p.s ? 0 : (s - p.s) / (q.s - p.s);
    return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, d: p.d + (q.d - p.d) * k };
  }

  /* The tree is two Blender renders (art/tree-dark, art/tree-lit) cross-faded by tree.js; this canvas only carries the wire. */
  function paintTree(canvas, gl) {
    canvas.width = G.W * SC;
    canvas.height = G.H * SC;
    const g = canvas.getContext('2d');
    if (!gl) return;
    g.setTransform(SC, 0, 0, SC, 0, 0);
    g.lineCap = 'round';
    gl.arcs.forEach((a) => {
      g.beginPath();
      a.pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = '#1d3a24'; g.lineWidth = 1.6; g.stroke();
    });
  }

  /* ---------- Bokeh (behind) and snow (in front) ---------- */
  const bokeh = document.getElementById('bokeh');
  const snow = document.getElementById('snow');
  const bg = bokeh.getContext('2d');
  const sg = snow.getContext('2d');
  let dots = [];
  let flakes = [];
  let raf = null;
  let dim = 0;
  let snowRate = 1;

  function sizeCanvas(c) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = c.getBoundingClientRect();
    c.width = Math.max(1, rect.width * dpr);
    c.height = Math.max(1, rect.height * dpr);
    c.getContext('2d').setTransform(c.width / 1920, 0, 0, c.height / 1080, 0, 0);
  }

  function seed() {
    const r = rng(7);
    const warm = ['255,196,110', '255,140,90', '255,220,150', '120,170,255', '255,110,140', '150,230,170'];
    dots = Array.from({ length: 46 }, () => ({
      x: r() * 1920, y: r() * 1080, rad: 18 + r() * 70,
      c: warm[Math.floor(r() * warm.length)], a: 0.04 + r() * 0.1,
      vx: (r() - 0.5) * 0.08, vy: -0.03 - r() * 0.08, ph: r() * 6.28
    }));
    flakes = Array.from({ length: 210 }, () => {
      const near = r() < 0.12;
      return {
        x: r() * 1920, y: r() * 1080, rad: near ? 4 + r() * 5 : 1 + r() * 2.2,
        a: near ? 0.12 + r() * 0.1 : 0.25 + r() * 0.4, vy: near ? 0.9 + r() * 0.6 : 0.25 + r() * 0.5,
        sway: r() * 6.28, near
      };
    });
  }

  function frame(t) {
    bg.clearRect(0, 0, 1920, 1080);
    dots.forEach((d) => {
      d.x += d.vx; d.y += d.vy;
      if (d.y < -100) d.y = 1180;
      if (d.x < -100) d.x = 2020; if (d.x > 2020) d.x = -100;
      const tw = 0.75 + Math.sin(t / 1800 + d.ph) * 0.25;
      const a = d.a * tw * (1 - dim);
      if (a <= 0.002) return;
      const gr = bg.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.rad);
      gr.addColorStop(0, `rgba(${d.c},${a})`);
      gr.addColorStop(0.7, `rgba(${d.c},${a * 0.6})`);
      gr.addColorStop(1, `rgba(${d.c},0)`);
      bg.fillStyle = gr;
      bg.beginPath(); bg.arc(d.x, d.y, d.rad, 0, Math.PI * 2); bg.fill();
    });
    sg.clearRect(0, 0, 1920, 1080);
    flakes.forEach((f) => {
      const ctx = f.rad < 2 && !f.near ? bg : sg;   // the smallest, farthest flakes fall behind the tree
      f.y += f.vy * snowRate; f.sway += 0.01 * snowRate;
      const x = f.x + Math.sin(f.sway) * (f.near ? 18 : 8);
      if (f.y > 1090) { f.y = -10; f.x = Math.random() * 1920; }
      ctx.fillStyle = `rgba(255,255,255,${f.a * (1 - dim * 0.6)})`;
      ctx.beginPath(); ctx.arc(x, f.y, f.rad, 0, Math.PI * 2); ctx.fill();
    });
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf) return;
    if (reduce.matches) { frame(0); cancelAnimationFrame(raf); raf = null; return; }
    raf = requestAnimationFrame(frame);
  }
  function stop() { cancelAnimationFrame(raf); raf = null; }

  function resize() { sizeCanvas(bokeh); sizeCanvas(snow); }
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  seed();
  requestAnimationFrame(() => { resize(); start(); });

  XMAS.scene = {
    G,
    garland,
    along,
    paintTree,
    setDim(v) { dim = Math.max(0, Math.min(1, v)); },
    setSnow(rate) { snowRate = rate; },
    resize
  };
})();
