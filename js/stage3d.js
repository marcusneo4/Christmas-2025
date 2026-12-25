/* The little film studio behind the three big scenes (marble.js, rail.js, santa.js): the toy kit made in Blender
   (models/toys.glb), helpers for cameras, snow and light, and the player.
   A scene is a pure function of time: picture, music and phones all follow the same clock, at normal speed always. */
import * as T from '../vendor/three-lite.js';
export { T };

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ss = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const seg = (t, a, b) => ss((t - a) / (b - a));
export const mix = (a, b, k) => a + (b - a) * k;
export const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/* A smooth curve through keys [t, value]. It never overshoots (glide) unless asked to swing. */
export function curve(keys, swing = false) {
  const n = keys.length, m = new Array(n).fill(0), d = [], T0 = (i) => keys[i][0], Y = (i) => keys[i][1];
  for (let i = 0; i < n - 1; i++) d[i] = (Y(i + 1) - Y(i)) / (T0(i + 1) - T0(i));
  for (let i = 1; i < n - 1; i++) {
    const a = T0(i) - T0(i - 1), b = T0(i + 1) - T0(i);
    if (swing) m[i] = (d[i - 1] * b + d[i] * a) / (a + b);
    else m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]);
  }
  if (swing) { m[0] = d[0]; m[n - 1] = d[n - 2]; }
  return (t) => {
    if (t <= T0(0)) return Y(0); if (t >= T0(n - 1)) return Y(n - 1);
    let i = 0; while (t > T0(i + 1)) i++;
    const h = T0(i + 1) - T0(i), k = (t - T0(i)) / h, k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * Y(i) + (k3 - 2 * k2 + k) * h * m[i] + (3 * k2 - 2 * k3) * Y(i + 1) + (k3 - k2) * h * m[i + 1];
  };
}
/* Several values at once: keys [t, a, b, c, …] */
export function path(keys, swing) { const c = keys[0].slice(1).map((_, i) => curve(keys.map((k) => [k[0], k[i + 1]]), swing)); return (t) => c.map((f) => f(t)); }
/* Distance travelled for a speed given by keys. */
export function travel(keys, t0, t1) {
  const v = curve(keys), a = [0], dt = 1 / 60;
  for (let i = 1; i <= (t1 - t0) / dt + 2; i++) a[i] = a[i - 1] + v(t0 + (i - 0.5) * dt) * dt;
  return (t) => { const f = clamp((t - t0) / dt, 0, a.length - 1.001), i = Math.floor(f); return a[i] + (a[i + 1] - a[i]) * (f - i); };
}
/* The cut: rows of [from, to, film from, film to], in seconds of the finished picture and of the uncut film. Where the film time jumps there is a hard cut;
   a row may also run faster, slower or stand still. film(t) gives the film time to draw; when(f) says when film moment f is on screen. */
export function splice(rows) {
  const last = rows[rows.length - 1], film = (t) => { const r = rows.find((q) => t < q[1]) || last; const k = (t - r[0]) / (r[1] - r[0]); return r === last && t > r[1] ? r[3] + t - r[1] : mix(r[2], r[3], Math.max(0, k)); };
  const when = (f) => { const r = rows.find((q) => f >= q[2] - 1e-6 && f <= q[3] + 1e-6 && q[3] > q[2]); if (r) return r[0] + (f - r[2]) / (r[3] - r[2]) * (r[1] - r[0]); const n = rows.filter((q) => q[2] > f).sort((a, b) => a[2] - b[2])[0]; return n ? n[0] : last[1]; };
  return { film, when, end: last[1] };
}
/* Camera shots [start, blend seconds, (t) => [x, y, z, lookX, lookY, lookZ, fov, roll]]; each one melts into the next. */
export function shots(list) {
  return (t) => {
    let c = null;
    for (const [at, blend, f] of list) {
      if (c && t < at) break;
      const n = f(t); if (n.length < 8) n[7] = 0;
      if (!c || !blend) { c = n; continue; }
      const k = seg(t, at, at + blend); c = c.map((x, i) => mix(x, n[i], k));
    }
    return c;
  };
}

/* ---------- The toy kit ---------- */
export let kit = null; let loading = null;
export function load() {
  loading = loading || new T.GLTFLoader().loadAsync('models/toys.glb?v=2027o').then((g) => {
    const by = {}; g.scene.children.slice().forEach((o) => { by[o.name] = o; if (!/^flame/.test(o.name)) o.position.set(0, 0, 0); }); kit = by;
  }).catch((e) => { loading = null; throw e; });
  return loading;
}
export function shadows(o, cast = true, take = true) { o.traverse((m) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = take; } }); return o; }
export const toy = (name, x = 0, y = 0, z = 0, turn = 0, size = 1) => { const o = shadows(kit[name].clone(true)); o.position.set(x, y, z); o.rotation.y = turn; o.scale.setScalar(size); return o; };
/* Give this copy its own version of the named materials, so it can change without its twins. */
export function own(g, ...names) { const m = {}; g.traverse((x) => { if (x.isMesh && names.includes(x.material.name)) { m[x.material.name] = m[x.material.name] || x.material.clone(); x.material = m[x.material.name]; } }); return m; }
/* Many copies in few draws, in blocks along x so whatever is off screen is skipped. spots: [x, y, z, turn, size] */
export function many(model, spots, cast = true, block = 70) {
  const g = new T.Group(), d = new T.Object3D(), cells = {}; model.updateMatrixWorld(true);
  spots.forEach((s) => { (cells[Math.floor(s[0] / block)] = cells[Math.floor(s[0] / block)] || []).push(s); });
  Object.values(cells).forEach((list) => model.traverse((m) => {
    if (!m.isMesh) return;
    const im = new T.InstancedMesh(m.geometry, m.material, list.length);
    list.forEach(([x, y, z, r = 0, s = 1], i) => { d.position.set(x, y, z); d.rotation.set(0, r, 0); d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.castShadow = cast; im.receiveShadow = true; im.computeBoundingSphere(); g.add(im);
  }));
  return g;
}

/* ---------- Pictures drawn in code ---------- */
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x; }
export const glowTex = () => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.42)'); r.addColorStop(0.6, 'rgba(255,255,255,.09)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const puffTex = () => canvasTex(128, 128, (g) => { for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 26 * Math.sqrt(hash(i)), x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = g.createRadialGradient(x, y, 0, x, y, 34); r.addColorStop(0, 'rgba(255,255,255,.26)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } });
export const FONT = '"Big Shoulders", "Arial Narrow", sans-serif';
export function letter(g, text, w, h, max, color = '#2a1206', y = 0) {
  let s = max; const font = () => { g.font = `900 ${s}px ${FONT}`; };
  font(); while (g.measureText(text).width > w - 70 && s > 40) { s -= 4; font(); }
  g.textAlign = 'center'; g.fillStyle = color; const m = g.measureText(text); g.fillText(text, w / 2, y + h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
}
export const nameTex = (name) => canvasTex(1024, 240, (g, w, h) => { g.fillStyle = '#f6e7c4'; g.fillRect(0, 0, w, h); letter(g, name, w, h, 200); });
/* A name on a panel. It can be dark until its light comes on. */
export function sign(name, w, h, glow = 0.32) { const m = new T.MeshStandardMaterial({ map: nameTex(name), roughness: 0.75, emissive: 0xffffff, emissiveIntensity: glow, transparent: true }); m.emissiveMap = m.map; const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.lit = m; return p; }

/* ---------- Light, sky and weather ---------- */
export function halos() { const map = glowTex(); return (color, size, parent, x, y, z, k = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: k, fog: false })); s.scale.setScalar(size); s.position.set(x, y, z); parent.add(s); return s; }; }
export function reflections(S, renderer, room, lights, k) {
  const env = new T.Scene(); env.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: room, side: T.BackSide })));
  lights.forEach(([x, y, z, c, r]) => { const m = new T.Mesh(new T.CircleGeometry(r * 0.6, 20), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(4), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); });
  const pm = new T.PMREMGenerator(renderer); S.environment = pm.fromScene(env, 0.05).texture; S.environmentIntensity = k; pm.dispose();
}
export const NIGHT = [[-8, 6, 8, 0xffd9a0, 5], [9, 9, 4, 0xbcd0ff, 4], [0, 12, -6, 0x6f8cff, 6]];
export const MOON = V(0.30, 0.34, -0.86).normalize();
export function sky(S, moonSize = 1) {
  const m = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { k: { value: 0 }, md: { value: MOON.clone() }, r: { value: Math.cos(0.0447 * moonSize) } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform float k, r; uniform vec3 md;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.2, 37.7))) * 43758.5); }
      void main(){ vec3 n = normalize(d); float y = n.y;
        vec3 c = mix(vec3(.024,.040,.110), vec3(.004,.008,.034), smoothstep(-.02, .55, y));
        c += vec3(.055,.05,.10) * exp(-abs(y) * 9.);
        vec3 q = floor(n * 190.); float s = h(q); c += vec3(.8,.88,1.) * step(.9972, s) * smoothstep(.04, .3, y) * (.35 + .65 * h(q + 3.)) * smoothstep(.5, .1, length(fract(n * 190.) - .5));
        float a = dot(n, md), w = (1. - r) * .12; c = mix(c, vec3(1.,.95,.80) * (.86 + .14 * h(floor(n * 60.))), smoothstep(r - w, r + w, a));
        c += vec3(.20,.24,.40) * pow(max(a, 0.), 60.) * .5 + vec3(.30,.30,.36) * pow(max(a, 0.), 900.) * .5;
        c = mix(c, vec3(.10,.14,.27), k); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; S.add(m); return m;
}
export function moonlight(S, color, power, box = 24) {
  const l = new T.DirectionalLight(color, power); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
  Object.assign(l.shadow.camera, { left: -box, right: box, top: box, bottom: -box, near: 1, far: 120 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.05; S.add(l, l.target);
  const p = V(), step = 2 * box / 2048 * 8;
  l.follow = (cam, look, from, reach = box) => { p.copy(look).sub(cam.position); p.setLength(Math.min(reach, p.length())).add(cam.position); p.y = 0; p.x = Math.round(p.x / step) * step; p.z = Math.round(p.z / step) * step; l.target.position.copy(p); l.position.copy(p).add(from); };
  return l;
}
/* Falling snow, wrapped round the camera, and the streaks that rush past at speed. */
export function weather(S, count = 5200) {
  const seed = new Float32Array(count * 3).map(() => Math.random()), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(seed, 3));
  const u = { cam: { value: V() }, t: { value: 0 }, wind: { value: V() }, px: { value: 1000 }, dim: { value: 0.8 } };
  const flakes = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `uniform vec3 cam, wind; uniform float t, px; varying float a;
      void main(){ vec3 box = vec3(44., 22., 44.); vec3 p = position * box; float s = fract(position.x * 57.3 + position.y * 31.7);
        p.y -= t * (.9 + s * .9); p += wind; p.x += sin(t * (.4 + s) + s * 40.) * .5; p.z += cos(t * (.5 + s) + s * 20.) * .5;
        p = mod(p - cam, box) - box * .5 + cam; vec4 v = viewMatrix * vec4(p, 1.); float d = -v.z;
        a = smoothstep(.6, 2.2, d) * smoothstep(22., 9., d) * (.35 + .5 * s); gl_PointSize = clamp(px * (.018 + .03 * s) / d, 1.2, 15.); gl_Position = projectionMatrix * v; }`,
    fragmentShader: 'varying float a; uniform float dim; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.80,.88,1.) * exp(-d * d * 3.) * a * dim * smoothstep(1., .8, d), 1.); }' }));
  flakes.frustumCulled = false; S.add(flakes);
  const n = 1500, pos = new Float32Array(n * 6), end = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const p = [Math.random(), Math.random(), Math.random()]; pos.set([...p, ...p], i * 6); end[i * 2 + 1] = 1; }
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(pos, 3)); lg.setAttribute('end', new T.BufferAttribute(end, 1));
  const lu = { cam: u.cam, vel: { value: V() }, k: { value: 0 } };
  const lines = new T.LineSegments(lg, new T.ShaderMaterial({ uniforms: lu, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: 'attribute float end; uniform vec3 cam, vel; varying float a; void main(){ vec3 box = vec3(40., 16., 40.); vec3 p = mod(position * box - cam, box) - box * .5 + cam; float d = distance(p, cam); a = (1. - end) * smoothstep(1.2, 4., d) * smoothstep(20., 8., d); p += vel * end; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'varying float a; uniform float k; void main(){ gl_FragColor = vec4(vec3(.75,.85,1.) * a * k, 1.); }' }));
  lines.frustumCulled = false; S.add(lines);
  return (cam, t, wind, dim, vel, k) => { u.cam.value.copy(cam.position); u.t.value = t; u.wind.value.copy(wind); u.px.value = 540 / Math.tan(cam.fov * Math.PI / 360); u.dim.value = dim; lines.visible = k > 0.01; lu.vel.value.copy(vel); lu.k.value = k; };
}
/* Sprites or balls that are born at fixed moments and then follow their own little course. */
export function sprites(S, n, color, opts = {}) { const map = opts.glow ? glowTex() : puffTex(); return Array.from({ length: n }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, color, blending: opts.glow ? T.AdditiveBlending : 1, fog: !opts.glow })); s.visible = false; S.add(s); return s; }); }
/* Sparks thrown from a moving point: from(birth) gives [x, y, z] or null. */
export function sparks(S, n, every, from, color = 0xffc266, size = 0.16) {
  const list = sprites(S, n, color, { glow: true });
  return (t, on) => { const last = Math.floor(t / every); list.forEach((s, i) => { const b = (last - i) * every, age = t - b, p = on ? from(b) : null, life = 0.35 + hash(b * 3.3) * 0.5; s.visible = Boolean(p) && age < life; if (!s.visible) return; const a = hash(b * 7.7) * 6.28, v = 1.5 + hash(b * 1.9) * 3; s.position.set(p[0] + (Math.cos(a) * v - 2.5) * age, Math.max(0.03, p[1] + (1.2 + hash(b * 5.1) * 3) * age - 7 * age * age), p[2] + Math.abs(Math.sin(a)) * v * age); s.scale.setScalar(size * (1.2 - age / life)); s.material.opacity = 1 - age / life; }); };
}
const wobA = (x, z) => Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.13) * 0.6 + Math.sin(x * 0.043 - z * 0.07) + 0.35 * Math.sin(x * 0.31 + z * 0.27);
export const wob = wobA;
/* A field of snow, height given by a function; finer near z = 0. */
export function field(x0, x1, height, stepX = 1.6) {
  const zs = []; for (let i = -34; i <= 34; i++) { const k = i / 34; zs.push(Math.sign(k) * (Math.abs(k) * 22 + Math.pow(Math.abs(k), 3) * 78)); }
  const nx = Math.round((x1 - x0) / stepX), pos = [], idx = [], W = zs.length;
  for (let i = 0; i <= nx; i++) for (const z of zs) { const x = x0 + (x1 - x0) * i / nx; pos.push(x, height(x, z), z); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < W - 1; j++) { const a = i * W + j; idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xe2ebf8, roughness: 0.95 })); m.receiveShadow = true; return m;
}
const up = V(0, 1, 0), Qa = new T.Quaternion(), Za = V(0, 0, 1);
export function aim(cam, c, look) { cam.position.set(c[0], c[1], c[2]); look.set(c[3], c[4], c[5]); if (Math.abs(cam.fov - c[6]) > 0.001) { cam.fov = c[6]; } cam.updateProjectionMatrix(); cam.up.copy(up); cam.lookAt(look); if (c[7]) cam.quaternion.multiply(Qa.setFromAxisAngle(Za, c[7])); cam.updateMatrixWorld(); }
/* The gentle rattle of a camera that is really there. */
export const rattle = (c, t, k) => { c[0] += k * (Math.sin(t * 31) + Math.sin(t * 47.3)) * 0.5; c[1] += k * (Math.sin(t * 37.7) + Math.sin(t * 53.1)) * 0.5; c[4] += k * Math.sin(t * 29.3) * 0.7; return c; };

/* ---------- The player ----------
   d: { sound, end, titled: [from, to], plan(o), build(plan, renderer, cam) => (t) => { veil, white }, warm: [t…], cues(plan, o) => [[t, fn]…] } */
export function scene(d) {
  let cur = null; const END = d.edit ? d.edit.end : d.end;
  function stop(fade = 0) {
    const r = cur; cur = null; if (!r) return;
    const end = () => { if (r.ended) return; r.ended = true; r.dead = true; cancelAnimationFrame(r.raf); gsap.killTweensOf(r.root); if (r.sound) { r.sound.pause(); r.sound.removeAttribute('src'); } r.renderer.dispose(); r.renderer.forceContextLoss(); r.root.remove(); };
    r.finish(false);
    if (!fade) { end(); return; }
    gsap.to(r.root, { opacity: 0, duration: fade, ease: 'power1.inOut', onComplete: end }); setTimeout(end, fade * 1000 + 1200);
  }
  async function play(o) {
    stop(); await load();
    const root = document.createElement('div'); root.className = 'film';
    root.innerHTML = '<canvas width="1920" height="1080"></canvas><i class="film-veil"></i><div class="film-title"><small></small><b></b></div>';
    root.querySelector('small').textContent = o.label || ''; root.querySelector('b').textContent = o.prize || '';
    document.getElementById('stage').append(root);
    const renderer = new T.WebGLRenderer({ canvas: root.querySelector('canvas'), antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false); renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    const run = cur = { root, edit: d.edit, renderer, dead: false, t: 0, finish() {} };
    return new Promise((resolve, reject) => {
      run.finish = (ok) => { if (!run.done) { run.done = true; resolve(ok); } };
      try {
        const plan = run.plan = d.plan(o), cam = new T.PerspectiveCamera(34, 1920 / 1080, 0.12, 700), made = d.build(plan, renderer, cam), veil = root.querySelector('.film-veil');
        const show = run.show = (t) => { const v = made.moment(d.edit ? d.edit.film(t) : t, t); if (o.go && t < 1.8) v.veil = 0; veil.style.background = v.white > v.veil ? (v.tone || d.white || '#25304f') : '#02040c'; veil.style.opacity = Math.max(v.veil, v.white || 0); if (v.draw) v.draw(); else renderer.render(made.S, cam); };
        (d.warm || [1]).forEach(show);                              // draw each place once, so nothing hitches later
        const sound = run.sound = new Audio(d.sound); sound.preload = 'auto'; sound.muted = XMAS.audio.isMuted();
        const cues = d.cues(plan, o).map(([at, f]) => [d.edit ? d.edit.when(at) : at, f]).sort((a, b) => a[0] - b[0]);
        let last = 0, slow = 0, seen = 0, level = 0, started = false;
        const tick = (now) => {
          if (run.dead) return; run.raf = requestAnimationFrame(tick); if (run.hold) return;
          const raw = last ? (now - last) / 1000 : 0; last = now;
          if (!started) { started = true; sound.play().catch(() => { sound.muted = true; }); }
          run.t += Math.min(level < 3 ? 0.12 : 1.5, raw);              // a hiccup pauses the film; a machine that is always slow keeps to time
          if (!sound.paused && !sound.ended && sound.readyState > 2 && Math.abs(sound.currentTime - run.t) > 0.2) sound.currentTime = run.t;
          sound.muted = XMAS.audio.isMuted();
          while (cues.length && run.t >= cues[0][0]) cues.shift()[1]();
          root.classList.toggle('titled', run.t > d.titled[0] && run.t < d.titled[1]);
          if (run.t >= END) { run.t = END; run.finish(true); }
          show(run.t + (run.done ? Math.min(1.4, (now - (run.over = run.over || now)) / 1000) : 0));
          // a slower machine gets a smaller picture rather than a jerky one
          if (raw > 0) { const w = raw > 0.12 ? 0.3 : 0.04; slow = slow * (1 - w) + Math.min(raw, 0.5) * w; if (++seen > (slow > 0.1 ? 6 : 60) && slow > 0.025 && level < 3) { level++; seen = 0; renderer.setPixelRatio([1, 0.8, 0.62, 0.5][level]); if (level === 2 && made.sun) { made.sun.shadow.mapSize.set(1024, 1024); if (made.sun.shadow.map) { made.sun.shadow.map.dispose(); made.sun.shadow.map = null; } } } }
        };
        run.level = () => level;
        if (o.go) {                                               // handed over from the tree: ready and waiting behind it, then the tree brings it on
          show(0); gsap.set(root, { opacity: 0 }); o.built(root);
          o.go.then(() => { if (run.dead) return; gsap.set(root, { opacity: 1 }); run.raf = requestAnimationFrame(tick); });
        } else gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power1.inOut', onComplete: () => { if (!run.dead) run.raf = requestAnimationFrame(tick); } });
      } catch (e) { reject(e); }
    });
  }
  return { load, play, stop, ready: () => Boolean(kit), current: () => cur };
}
