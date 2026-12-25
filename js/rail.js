/* The 2nd prize: the North Pole Express, played live in 3D (models/rail.glb, made in Blender).
   Everything on screen is a pure function of the time `t`, so the camera, train, lights and music stay together and
   any moment can be drawn on its own. The draw is already decided; the scene only reveals it. */
import * as T from '../vendor/three-lite.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => ss((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/* ---------- When things happen (seconds) ---------- */
export const CUE = {
  names: [8.0, 11.5, 15.0, 18.5], unhook: 24.4, lost: 26.6, mouth: 33.0, dark: 35.0,
  light: 38.2, out: 39.8, empty: 42.0, pip: 45.0, free: 48.6, fork: 51.2, fog: 55.4, station: 57.0,
  lamps: [58.0, 58.8, 59.6, 60.4, 61.2], stop: 64.6, reveal: 66.0, end: 72.0
};
const GAP0 = 4.1, GAP = 4.05;                                   // loco to first carriage, carriage to carriage
const PORTAL = 236, FORK = 58;

/* Smooth curve through keys [t, value], without overshooting: this is what makes the camera glide. */
function curve(keys) {
  const n = keys.length, m = new Array(n).fill(0), d = [];
  for (let i = 0; i < n - 1; i++) d[i] = (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (keys[i + 1][0] - keys[i - 1][0]) / ((2 * (keys[i + 1][0] - keys[i][0]) + (keys[i][0] - keys[i - 1][0])) / d[i - 1] + ((keys[i + 1][0] - keys[i][0]) + 2 * (keys[i][0] - keys[i - 1][0])) / d[i]);
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0; while (t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0], k = (t - keys[i][0]) / h, k2 = k * k, k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * keys[i][1] + (k3 - 2 * k2 + k) * h * m[i] + (3 * k2 - 2 * k3) * keys[i + 1][1] + (k3 - k2) * h * m[i + 1];
  };
}
/* Camera keys: [t, x, y, z, lookX, lookY, lookZ, fov]. */
function path(keys) { const c = [1, 2, 3, 4, 5, 6, 7].map((i) => curve(keys.map((k) => [k[0], k[i]]))); return (t) => c.map((f) => f(t)); }
/* Distance travelled for a speed given by keys, added up once. */
function travel(keys, t0, x0, t1) {
  const v = curve(keys), a = [x0], dt = 1 / 60;
  for (let i = 1; i <= (t1 - t0) / dt + 2; i++) a[i] = a[i - 1] + v(t0 + (i - 0.5) * dt) * dt;
  return (t) => { const f = clamp((t - t0) / dt, 0, a.length - 1.001), i = Math.floor(f); return a[i] + (a[i + 1] - a[i]) * (f - i); };
}

/* ---------- The journey ---------- */
const xA = travel([[0, 7], [22, 7], [30, 7.4], [40, 7.4]], 0, 0, 40);
const shiftA = PORTAL - xA(CUE.mouth);                          // so that the engine reaches the tunnel on its cue
const XA = (t) => xA(t) + shiftA;
const xB = travel([[36, 7.5], [41.5, 7.5], [45, 4.6], [60, 4.6]], 36, 0, 60);
const shiftB = -1.6 - xB(CUE.out);
const XB = (t) => xB(t) + shiftB;
const zA = (x) => 4 * Math.sin(x / 38) * ss((PORTAL - x) / 40);
const split = (x) => 10 * ss((x - FORK) / 36);

const n1 = CUE.names, C1 = -GAP0, C2 = C1 - GAP, C3 = C2 - GAP, C4 = C3 - GAP;
// first half: measured from the engine, which the camera travels with
const camA = path([
  [0, -46, 27, 50, 10, 0, -12, 34], [3.2, -30, 19, 38, 6, 0, -6, 34], [6.0, -7, 6.2, 15, -2.4, 2, 0, 34],
  [n1[0], C1 - 0.35, 1.9, 8.0, C1, 1.62, 0, 33], [n1[0] + 2.5, C1 + 0.05, 1.85, 7.8, C1, 1.62, 0, 33],
  [n1[1], C2 - 0.35, 1.9, 7.9, C2, 1.62, 0, 33], [n1[1] + 2.5, C2 + 0.05, 1.85, 7.7, C2, 1.62, 0, 33],
  [n1[2], C3 - 0.35, 1.9, 7.9, C3, 1.62, 0, 33], [n1[2] + 2.5, C3 + 0.05, 1.85, 7.7, C3, 1.62, 0, 33],
  [n1[3], C4 - 0.35, 1.9, 7.9, C4, 1.62, 0, 33], [n1[3] + 2.5, C4 + 0.1, 1.8, 7.6, C4 + 0.1, 1.6, 0, 33],
  [23.3, C3 - 0.9, 0.85, 5.0, C3 - 2.05, 0.85, 0, 34], [24.8, C3 - 0.7, 0.9, 4.7, C3 - 2.15, 0.85, 0, 34],
  [26.2, C3 + 0.5, 1.35, 3.9, C3 - 8, 1.2, 0, 38], [28.0, C3 + 1.0, 1.6, 3.6, C3 - 15, 1.2, -0.4, 38],
  [30.6, C3 - 5, 4.2, 9.5, 5, 2.2, -1, 40], [32.6, C3 - 6.5, 3.4, 4.2, 10, 2.2, -0.4, 42], [CUE.dark, C3 - 5.2, 2.7, 0.1, 6, 2.1, 0, 42]
]);
// after the tunnel: fixed to the ground at the mouth, then picked up by the engine again, then up over the fork
const camB1 = path([[36, 15.5, 1.5, 7.2, 0, 1.9, 0, 34], [40.2, 14.9, 1.55, 7.4, 1.5, 1.8, 0, 34], [42.0, 13.6, 1.7, 7.8, 0.6, 1.8, 0, 34], [43.4, 13.4, 1.8, 8.0, 0, 1.9, 0, 33], [46, 14, 2, 8, 6, 2, 0, 33]]);
const camB2 = path([[41, -12, 2.4, 9, -1.6, 2.9, 0, 32], [CUE.pip, -0.3, 3.75, 5.6, -1.05, 3.25, 0, 28], [47.2, 0.2, 3.7, 5.2, -1.05, 3.28, 0, 27], [48.6, 0.4, 4.6, 7.4, -1.2, 2.6, 0, 31]]);
const camB3 = path([[47, FORK - 26, 9, 16, FORK - 6, 1, 0, 36], [50.6, FORK - 15, 25, 15, FORK + 6, 0, 0, 38], [53, FORK - 9, 33, 13, FORK + 15, 0, 0, 38], [57.5, FORK + 0, 39, 11, FORK + 25, 0, 0, 38]]);
const camC = path([[56, -9.5, 2.5, 14.5, -2.5, 2.5, 0, 38], [61.4, -7.6, 2.2, 12.6, -2.6, 2.2, 0, 36], [CUE.stop, -2.2, 1.95, 9.4, -1.2, 1.75, 0, 34], [CUE.reveal, -1.3, 1.85, 8.3, -1.0, 1.66, 0, 33], [69.4, -1.0, 1.95, 8.6, -1.0, 1.8, 0, 34], [CUE.end + 1.5, -1.0, 3.0, 13.5, -0.6, 2.6, 0, 36]]);

/* ---------- Loading ---------- */
let kit = null, loading = null;
export const ready = () => Boolean(kit);
export function load() {
  loading = loading || new T.GLTFLoader().loadAsync('models/rail.glb').then((g) => {
    const by = {};
    g.scene.children.slice().forEach((o) => { by[o.name] = o; o.position.set(0, 0, 0); });
    kit = by;
  }).catch((e) => { loading = null; throw e; });
  return loading;
}

/* ---------- Small makers ---------- */
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x; }
const glowTex = () => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.42)'); r.addColorStop(0.6, 'rgba(255,255,255,.09)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const puffTex = () => canvasTex(128, 128, (g) => { for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 26 * Math.sqrt(hash(i)), x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = g.createRadialGradient(x, y, 0, x, y, 34); r.addColorStop(0, 'rgba(255,255,255,.26)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); } });
const nameTex = (name) => canvasTex(1024, 240, (g, w, h) => {
  g.fillStyle = '#f6e7c4'; g.fillRect(0, 0, w, h);
  let s = 200; const font = () => { g.font = `900 ${s}px "Big Shoulders", "Arial Narrow", sans-serif`; };
  font(); while (g.measureText(name).width > w - 70 && s > 50) { s -= 4; font(); }
  g.textAlign = 'center'; g.fillStyle = '#2a1206';
  const m = g.measureText(name); g.fillText(name, w / 2, h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
});
function shadows(o, cast = true, take = true) { o.traverse((m) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = take; } }); return o; }
/* Many copies of one model in a single draw. spots: [x, y, z, turn, size] */
function many(model, spots, cast = true) {
  const g = new T.Group(), d = new T.Object3D(); model.updateMatrixWorld(true);
  model.traverse((m) => {
    if (!m.isMesh) return;
    const im = new T.InstancedMesh(m.geometry, m.material, spots.length);
    spots.forEach(([x, y, z, r = 0, s = 1], i) => { d.position.set(x, y, z); d.rotation.set(0, r, 0); d.scale.setScalar(s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.castShadow = cast; im.receiveShadow = true; im.computeBoundingSphere(); g.add(im);
  });
  return g;
}
const wob = (x, z) => Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.13) * 0.6 + Math.sin(x * 0.043 - z * 0.07) + 0.35 * Math.sin(x * 0.31 + z * 0.27);
/* A field of snow, height given by a function; finer near the track. */
function field(x0, x1, height, stepX = 1.6) {
  const zs = []; for (let i = -34; i <= 34; i++) { const k = i / 34; zs.push(Math.sign(k) * (Math.abs(k) * 22 + Math.pow(Math.abs(k), 3) * 78)); }
  const nx = Math.round((x1 - x0) / stepX), pos = [], idx = [], W = zs.length;
  for (let i = 0; i <= nx; i++) for (const z of zs) { const x = x0 + (x1 - x0) * i / nx; pos.push(x, height(x, z), z); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < W - 1; j++) { const a = i * W + j; idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0xe2ebf8, roughness: 0.95 })); m.receiveShadow = true; return m;
}
function track(z, x0, x1) {
  const g = new T.Group(), steel = new T.MeshStandardMaterial({ color: 0x8f9bb5, roughness: 0.35, metalness: 0.7 }), n = Math.ceil((x1 - x0) / 1.2);
  for (const side of [-0.64, 0.64]) {
    const p = [], ix = [];
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, c = z(x) + side; p.push(x, -0.12, c - 0.05, x, 0, c - 0.05, x, 0, c + 0.05, x, -0.12, c + 0.05); if (i < n) for (let j = 0; j < 3; j++) { const a = i * 4 + j; ix.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals();
    steel.side = T.DoubleSide; g.add(new T.Mesh(b, steel));
  }
  const spots = []; for (let x = x0; x < x1; x += 0.85) spots.push([x, -0.15, z(x), Math.atan2(-(z(x + 0.1) - z(x)), 0.1)]);
  const tie = new T.Mesh(new T.BoxGeometry(0.26, 0.12, 2.0), new T.MeshStandardMaterial({ color: 0x4a3226, roughness: 0.9 }));
  g.add(many(tie, spots, false)); return g;
}
function scatter(list, model, count, seed, x0, x1, height, z, near, far, size) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const x = mix(x0, x1, hash(seed + i * 1.7)), side = hash(seed + i * 3.1) < 0.72 ? -1 : 1, d = near + (side > 0 ? 9 : 0) + Math.pow(hash(seed + i * 5.3), 1.3) * (far - near), zz = z(x) + side * d;
    if (list && list(x, zz)) continue;
    out.push([x, height(x, zz) - 0.15, zz, hash(seed + i) * 6.3, size * (0.7 + hash(seed + i * 2.2) * 0.8)]);
  }
  return many(model, out);
}

/* ---------- Build the world ---------- */
function build(o, renderer) {
  const S = new T.Scene(), W = { S };
  S.fog = new T.FogExp2(0x141f42, 0.0095);
  const sky = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform float k;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.2, 37.7))) * 43758.5); }
      void main(){ vec3 n = normalize(d); float y = n.y;
        vec3 c = mix(vec3(.024,.040,.110), vec3(.004,.008,.034), smoothstep(-.02, .55, y));
        c += vec3(.055,.05,.10) * exp(-abs(y) * 9.);
        vec3 q = floor(n * 190.); float s = h(q); c += vec3(.8,.88,1.) * step(.9972, s) * smoothstep(.04, .3, y) * (.35 + .65 * h(q + 3.)) * smoothstep(.5, .1, length(fract(n * 190.) - .5));
        vec3 md = normalize(vec3(.30,.34,-.86)); float a = dot(n, md); c += vec3(1.,.95,.80) * smoothstep(.99885, .9990, a) * .95 + vec3(.20,.24,.40) * pow(max(a, 0.), 60.) * .5 + vec3(.35,.36,.44) * pow(max(a, 0.), 900.);
        c = mix(c, vec3(.10,.14,.27), k); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; S.add(sky); W.sky = sky;
  // reflections for brass and paint: a dim room with two warm strips
  const env = new T.Scene(); env.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: 0x1a2650, side: T.BackSide })));
  [[-8, 6, 8, 0xffd9a0, 5], [9, 9, 4, 0xbcd0ff, 4], [0, 12, -6, 0x6f8cff, 6]].forEach(([x, y, z, c, r]) => { const m = new T.Mesh(new T.CircleGeometry(r * 0.6, 20), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(4), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); });
  const pm = new T.PMREMGenerator(renderer); S.environment = pm.fromScene(env, 0.05).texture; S.environmentIntensity = 0.55; pm.dispose();

  W.hemi = new T.HemisphereLight(0x7295e6, 0x1c2648, 0.8); S.add(W.hemi);
  const moon = W.moon = new T.DirectionalLight(0xc4d4ff, 1.3); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 110 }); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.05; S.add(moon, moon.target);

  const glow = glowTex(), puff = puffTex();
  const halo = (color, size, parent, x, y, z, k = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glow, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: k, fog: false })); s.scale.setScalar(size); s.position.set(x, y, z); parent.add(s); return s; };

  // ---- the train
  const paints = XMAS.random.shuffle([0xc4162a, 0x0f8a58, 0x2463d8, 0x8a3fd0]);
  const own = (g, ...names) => { const m = {}; g.traverse((x) => { if (x.isMesh && names.includes(x.material.name)) { m[x.material.name] = m[x.material.name] || x.material.clone(); x.material = m[x.material.name]; } }); return m; };
  const wheels = (g) => { const w = []; g.traverse((x) => { if (/^wheel/.test(x.name)) w.push([x, x.position.y]); }); return w; };
  W.cars = o.who.map((name, i) => {
    const g = shadows(kit.car.clone(true)), m = own(g, 'paint', 'window', 'cream'); m.paint.color.set(paints[i]);
    m.window.emissiveIntensity = 1.5;
    const label = new T.MeshStandardMaterial({ map: nameTex(name), roughness: 0.75, emissive: 0xffffff, emissiveIntensity: 0.32, transparent: true }); label.emissiveMap = label.map;
    const p = new T.Mesh(new T.PlaneGeometry(2.86, 0.67), label); p.position.set(0, 1.09, 0.806); g.add(p);
    const l = new T.PointLight(0xffb45e, 9, 8, 1.7); l.position.set(0, 1.75, 2.1); g.add(l);
    const h = [-1.2, -0.4, 0.4, 1.2].map((x) => halo(0xffb050, 1.5, g, x, 1.82, 0.95, 0.2));
    S.add(g); return { g, m, label, l, h, wheels: wheels(g) };
  });
  const loco = shadows(kit.loco.clone(true)); own(loco, 'window').window.emissiveIntensity = 1.5; S.add(loco); W.loco = loco; W.locoW = wheels(loco);
  own(loco, 'lamp').lamp.emissiveIntensity = 3;
  W.beam = halo(0xffe2a0, 4.2, loco, 2.45, 2.05, 0, 0.85);
  const spot = W.spot = new T.SpotLight(0xffe0a8, 260, 46, 0.42, 0.7, 1.5); spot.position.set(2.3, 2.1, 0); spot.target.position.set(16, 0, 0); loco.add(spot, spot.target);
  const cab = new T.PointLight(0xffb45e, 8, 7, 1.7); cab.position.set(-1, 2, 2); loco.add(cab);
  // ---- Pip, asleep on the roof
  const pip = W.pip = shadows(kit.pip.clone(true)); pip.scale.setScalar(0.62); pip.position.set(-1.05, 2.76, 0.12); loco.add(pip);
  W.pipM = own(pip, 'pwhite', 'porange', 'red'); W.pipHead = pip.getObjectByName('pip_head'); W.pipEyes = pip.getObjectByName('pip_eyes'); W.pipLids = pip.getObjectByName('pip_lids');
  W.pipLight = new T.PointLight(0xffe0b8, 0, 5, 1.6); W.pipLight.position.set(0.1, 4.0, 2.2); loco.add(W.pipLight);
  W.pipCol = Object.fromEntries(Object.entries(W.pipM).map(([k, m]) => [k, m.color.clone()]));

  // ---- first country: the valley
  const A = W.A = new T.Group(); S.add(A);
  const hill = (dz, x, at) => { const s = Math.max(0, Math.abs(dz) - 2.0); return ss((x - (at + 0.4 - s * 1.5)) / (1 + s * 2.2)) * (9 + 5 * Math.exp(-s * s / 300) + wob(x, dz) * 0.8); };
  const hA = (x, z) => { const dz = z - zA(x), d = Math.abs(dz), away = ss((d - 3) / 9); return -0.2 + away * (wob(x, z) * 0.9 + 0.5) + ss((-dz - 9) / 46) * (15 + 5 * wob(x * 0.6, z * 0.5)) + ss((dz - 26) / 60) * 5 + hill(dz, x, PORTAL); };
  A.add(field(-70, PORTAL + 0.35, hA), field(PORTAL + 0.35, PORTAL + 60, hA, 1), track(zA, -60, PORTAL + 24));
  const mouth = shadows(kit.portal.clone(true)); mouth.position.set(PORTAL, -0.2, 0); A.add(mouth);
  const arch = new T.Shape(); arch.moveTo(-1.8, -0.3); arch.lineTo(1.8, -0.3); arch.lineTo(1.8, 2.85); arch.absarc(0, 2.85, 1.8, 0, Math.PI, false); arch.lineTo(-1.8, -0.3);
  const hole = new T.Mesh(new T.ShapeGeometry(arch, 24), new T.MeshBasicMaterial({ color: 0x010208, fog: false, side: T.DoubleSide })); hole.rotation.y = Math.PI / 2; hole.position.set(PORTAL + 0.28, 0, 0); A.add(hole);
  const guard = (h, X0, dir) => [[-3.6, 0], [-4.6, 2.6], [3.7, 0.4], [5.0, 2.8], [-6.5, -1], [6.8, 0.5], [-8.6, 2], [9.2, 2.4], [-2.6, 7], [2.9, 7.5], [0.3, 9]].map(([z, x], i) => { const wx = X0 + dir * (x - 1.2); const y = Math.min(h(wx, z), h(wx - 0.9, z), h(wx + 0.9, z), h(wx, z - 0.8), h(wx, z + 0.8)); return [wx, y - 0.5, z, i * 1.9, 0.8 + hash(i) * 0.7]; });
  A.add(many(kit.pine1, guard(hA, PORTAL, 1)));
  const villages = [[34, -15], [41, -19], [47, -14.5], [54, -18], [112, -17], [119, -14], [126, -19], [176, -15], [184, -18.5]].map(([x, z], i) => [x, hA(x, z + zA(x)) - 0.1, z + zA(x), hash(i) * 0.7 - 0.35, 1.25]);
  const nearHouse = (x, z) => villages.some((v) => Math.hypot(v[0] - x, v[2] - z) < 5) || (x > PORTAL - 9 && Math.abs(z) < 7);
  A.add(many(kit.house, villages)); villages.forEach((v) => halo(0xffa94a, 5, A, v[0], v[1] + 1.5, v[2] + 1.8, 0.28));
  A.add(scatter(nearHouse, kit.pine1, 420, 11, -60, PORTAL - 2, hA, zA, 7, 60, 1.25), scatter(nearHouse, kit.pine2, 260, 77, -60, PORTAL - 2, hA, zA, 5.4, 40, 1));
  const fences = [], poles = []; for (let x = -40; x < PORTAL - 12; x += 3) if (hash(Math.floor(x / 21)) > 0.35) fences.push([x, hA(x, zA(x) - 3.6) - 0.02, zA(x) - 3.6, 0]); for (let x = -40; x < PORTAL - 8; x += 17) poles.push([x, -0.2, zA(x) - 2.7, 0]);
  A.add(many(kit.fence, fences), many(kit.pole, poles));

  // ---- second country: out of the tunnel, and the fork
  const B = W.B = new T.Group(); S.add(B);
  const hB = (x, z) => { const near = Math.abs(z) - split(x), away = ss((near - 3) / 9); return -0.2 + away * (wob(x + 40, z) * 0.9 + 0.4) + ss((-z - 24) / 46) * 14 + hill(z, -x, 0) ; };
  B.add(field(-60, -0.35, hB, 1), field(-0.35, 170, hB), track(() => 0, -20, 170), track((x) => split(x), FORK, 170), track((x) => -split(x), FORK, 170));
  const mouth2 = shadows(kit.portal.clone(true)); mouth2.position.set(0, -0.2, 0); mouth2.rotation.y = Math.PI; B.add(mouth2);
  const hole2 = hole.clone(); hole2.position.x = -0.28; B.add(hole2); W.mouthGlow = halo(0xffdc9a, 6, B, -0.2, 2, 0, 0);
  const clearB = (x, z) => x < 9 && Math.abs(z) < 12 || Math.abs(z) < split(x) + 5;
  B.add(scatter(clearB, kit.pine1, 320, 23, 2, 165, hB, () => 0, 6, 60, 1.25), scatter(clearB, kit.pine2, 220, 91, 2, 165, hB, () => 0, 5.5, 44, 1));
  B.add(many(kit.pine1, guard(hB, 0, -1)));
  const inner = []; for (let i = 0; i < 16; i++) inner.push([FORK + 34 + i * 4.6, -0.3, (hash(i) - 0.5) * 9 + (hash(i) < 0.5 ? -2 : 2), i, 1]); B.add(many(kit.pine2, inner));
  const sig = shadows(kit.signal.clone(true)); sig.position.set(FORK - 1.5, -0.2, 2.4); sig.scale.setScalar(1.5); B.add(sig); W.sig = sig; W.sigGlow = halo(0xff5040, 5, B, FORK - 1.5, 1.8, 2.8, 0.7);

  // ---- third country: the station
  const C = W.C = new T.Group(); S.add(C);
  const hC = (x, z) => -0.2 + ss((Math.abs(z) - 4) / 9) * (wob(x + 9, z) * 0.7 + 0.3) + ss((-z - 14) / 40) * 12;
  C.add(field(-70, 70, hC), track(() => 0, -70, 70));
  const st = shadows(kit.station.clone(true)); st.position.set(0, -0.2, -0.75); C.add(st);
  const board = new T.MeshStandardMaterial({ map: canvasTex(1024, 180, (g, w, h) => { g.fillStyle = '#a01420'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe3a0'; g.font = '900 140px "Big Shoulders", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NORTH POLE', w / 2, h / 2 + 8); }), roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0 }); board.emissiveMap = board.map; W.board = board;
  const bp = new T.Mesh(new T.PlaneGeometry(5.3, 0.86), board); bp.position.set(0, 4.55, -1.56); C.add(bp);
  W.lamps = CUE.lamps.map((at, i) => {
    const x = -9 + i * 4.1, g = shadows(kit.lamppost.clone(true)), m = own(g, 'lamp').lamp; g.position.set(x, -0.2, 2.35 - 4.45); C.add(g);
    const l = new T.PointLight(0xffb866, 0, 13, 1.5); l.position.set(x, 3.3, -0.9); C.add(l);
    return { at, m, l, h: halo(0xffc070, 3.4, C, x, 3.1, -1.95, 0) };
  });
  W.key = new T.SpotLight(0xffe2b4, 0, 30, 0.5, 0.8, 1.2); W.key.position.set(-3, 7.5, 11); W.key.target.position.set(-1, 1.1, 0); C.add(W.key, W.key.target);
  C.add(scatter((x, z) => Math.abs(x) < 11 && z > -8 && z < 0, kit.pine1, 170, 51, -60, 60, hC, () => 0, 7, 50, 1.25));

  // ---- steam: each puff is born at a fixed moment at the chimney and drifts on its own
  W.steam = Array.from({ length: 64 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0, color: 0xcfd9f2 })); S.add(s); return s; });
  // ---- falling snow, wrapped round the camera
  const N = 5200, seed = new Float32Array(N * 3).map(() => Math.random());
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(seed, 3));
  W.snowU = { cam: { value: V() }, t: { value: 0 }, wind: { value: 0 }, px: { value: 1000 }, dim: { value: 1 } };
  const flakes = new T.Points(pg, new T.ShaderMaterial({ uniforms: W.snowU, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `uniform vec3 cam; uniform float t, wind, px; varying float a;
      void main(){ vec3 box = vec3(44., 22., 44.); vec3 p = position * box; float s = fract(position.x * 57.3 + position.y * 31.7);
        p.y -= t * (.9 + s * .9); p.x += wind + sin(t * (.4 + s) + s * 40.) * .5; p.z += cos(t * (.5 + s) + s * 20.) * .5;
        p = mod(p - cam, box) - box * .5 + cam; vec4 v = viewMatrix * vec4(p, 1.); float d = -v.z;
        a = smoothstep(.6, 2.2, d) * smoothstep(22., 9., d) * (.35 + .5 * s); gl_PointSize = clamp(px * (.018 + .03 * s) / d, 1.2, 15.); gl_Position = projectionMatrix * v; }`,
    fragmentShader: 'varying float a; uniform float dim; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.80,.88,1.) * exp(-d * d * 3.) * a * dim * smoothstep(1., .8, d), 1.); }' }));
  flakes.frustumCulled = false; S.add(flakes);
  return W;
}

/* ---------- One moment of the scene ---------- */
const tmp = V(), look = V(), up = V(0, 1, 0);
function put(g, x, z, y = 0) { const c = z(x); g.position.set(x, y, c); g.rotation.y = Math.atan2(-(z(x + 0.2) - z(x - 0.2)), 0.4); }
function moment(W, cam, o, t) {
  const part = t < 36.4 ? 'A' : t < CUE.station - 0.02 ? 'B' : 'C';
  W.A.visible = part === 'A'; W.B.visible = part === 'B'; W.C.visible = part === 'C';
  const X = part === 'A' ? XA(t) : part === 'B' ? XB(t) : 0, off = (i) => GAP0 + GAP * i;
  const roll = (list, x) => list.forEach(([w]) => { w.rotation.z = -x / Math.max(0.2, w.position.y); });
  const jig = (i) => 0.018 * Math.sin(t * 13 + i * 2.1) * (part === 'C' ? 0 : 1);
  let veil = 0, veilWhite = 0, c, dim = 1;
  W.cars.forEach((k) => { k.g.visible = false; k.label.emissiveIntensity = 0.32; k.label.opacity = 1; k.m.window.emissiveIntensity = 1.5; k.l.intensity = 9; k.h.forEach((h) => { h.material.opacity = 0.2; }); });
  const lit = (k, v) => { k.m.window.emissiveIntensity = 1.5 * v; k.l.intensity = 9 * v; k.label.emissiveIntensity = 0.32 * v; k.h.forEach((h) => { h.material.opacity = 0.2 * v; }); };

  if (part === 'A') {
    put(W.loco, X, zA, jig(9)); roll(W.locoW, X);
    W.cars.forEach((k, i) => {
      let x = X - off(i);
      if (i === 3 && t > CUE.unhook) {                                   // the last carriage: free, slower and slower, then dark
        const s = t - CUE.unhook, v0 = 7.3, stopT = 7.5; x = XA(CUE.unhook) - off(3) + (s < stopT ? v0 * s - v0 * s * s / (2 * stopT) : v0 * stopT / 2);
        const f = t > CUE.lost - 0.9 && t < CUE.lost ? 0.45 + 0.55 * Math.abs(Math.sin(t * 19)) : 1; lit(k, f * (1 - seg(t, CUE.lost - 0.05, CUE.lost + 0.25)));
      }
      k.g.visible = true; put(k.g, x, zA, i === 3 && t > CUE.unhook ? 0 : jig(i)); roll(k.wheels, x);
    });
    c = camA(t); const z0 = zA(X + c[3]) * 0.85 + zA(X) * 0.15, zc = zA(X + c[0]) * 0.85 + zA(X) * 0.15;
    cam.position.set(X + c[0], c[1], zc + c[2]); look.set(X + c[3], c[4], z0 + c[5]);
    veil = Math.max(1 - seg(t, 0.2, 2.2), seg(t, CUE.dark - 0.9, CUE.dark - 0.1));
  } else if (part === 'B') {
    const eaten = o.eaten; let slot = 0;
    const freeS = Math.max(0, t - CUE.free), lead = 1.6 * freeS + 0.55 * freeS * freeS;              // the engine slips its train and runs ahead
    const lx = X + lead; W.loco.visible = true; put(W.loco, lx, () => 0, jig(9)); roll(W.locoW, lx);
    W.cars.forEach((k, i) => {
      if (i === 3 || i === eaten) return;
      const side = slot === 0 ? o.side : -o.side, x = X - off(slot) - (slot ? ss((t - CUE.free) / 5) * 1.6 : 0); slot++;
      k.g.visible = x > -2.6; put(k.g, x, (q) => side * split(q), jig(i)); roll(k.wheels, x);
    });
    W.loco.visible = lx > -3.2 && lx < FORK + 60;
    const m = seg(t, CUE.light, CUE.out - 0.1) * (1 - seg(t, CUE.out - 0.1, CUE.out + 0.3)); W.mouthGlow.material.opacity = m * 0.9; W.mouthGlow.scale.setScalar(2 + m * 5);
    // the lever changes its mind
    const flip = Math.floor(clamp((t - 48.8) / 0.62, 0, 4)) % 2; W.sig.rotation.y += ((flip ? Math.PI / 2 : 0) - W.sig.rotation.y) * 0.3; W.sigGlow.material.color.set(flip ? 0x40ff90 : 0xff5040);
    const a = camB1(t), b = camB2(t), d = camB3(t), k1 = seg(t, 42.7, 45.0), k2 = seg(t, 47.2, 50.4);
    const w = (i) => mix(mix(a[i], b[i] + (i === 0 || i === 3 ? X : 0), k1), d[i], k2); c = [0, 1, 2, 3, 4, 5, 6].map(w);
    cam.position.set(c[0], c[1], c[2]); look.set(c[3], c[4], c[5]);
    veil = 1 - seg(t, CUE.light - 0.2, CUE.light + 1.1); veilWhite = seg(t, CUE.fog - 1.2, CUE.fog + 1.0);
  } else {
    const win = W.cars[o.win], s = clamp((t - 58.6) / (CUE.stop - 58.6)), x = -1 - 34 * Math.pow(1 - s, 2.2);
    win.g.visible = t > 58.6; put(win.g, x, () => 0, 0); roll(win.wheels, x);
    const on = seg(t, CUE.reveal, CUE.reveal + 0.7);
    // a shape in the fog: only its windows, until the lights come up
    win.label.opacity = on; win.m.cream.color.copy(win.cream).multiplyScalar(mix(0.10, 1, on)); lit(win, mix(0.42, 1, on)); win.label.emissiveIntensity = mix(0, 0.3, on); win.m.paint.color.copy(win.paint).multiplyScalar(mix(0.06, 1, on));
    put(W.loco, 3.15, () => 0, 0); W.loco.visible = true;
    W.lamps.forEach((l) => { const f = t < l.at ? 0 : t < l.at + 0.25 ? 0.4 + 0.6 * Math.abs(Math.sin((t - l.at) * 40)) : 1, v = f * mix(0.30, 1, on); l.m.emissiveIntensity = f * 2.4; l.l.intensity = 11 * v; l.h.material.opacity = 0.6 * f; });
    W.board.emissiveIntensity = 0.85 * on; W.board.color.setScalar(mix(0.15, 1, on)); W.key.intensity = 62 * on; dim = mix(0.34, 1, on);
    c = camC(t); cam.position.set(c[0], c[1], c[2]); look.set(c[3], c[4], c[5]);
    veilWhite = 1 - seg(t, CUE.station, CUE.station + 1.9);
  }
  // light and air
  W.hemi.intensity = 0.8 * dim; W.moon.intensity = 1.3 * dim; W.S.environmentIntensity = 0.55 * dim;
  const thick = part === 'B' ? seg(t, 51.5, CUE.fog + 0.6) : part === 'C' ? 1 - 0.72 * seg(t, CUE.station, CUE.reveal + 1.5) : 0;
  W.S.fog.density = 0.0095 + (part === 'B' ? 0.030 : 0.036) * thick; W.S.fog.color.setRGB(mix(0.0071, 0.026, thick), mix(0.0137, 0.040, thick), mix(0.054, 0.095, thick)); W.sky.material.uniforms.k.value = thick * 0.8;
  W.spot.intensity = part === 'C' ? 0 : 260; W.beam.material.opacity = part === 'C' ? 0.25 : 0.85;
  // Pip: asleep, then very awake and rather black
  W.pipLight.intensity = part === 'B' ? 9 : 0;
  const sooty = part !== 'A', breathe = Math.sin(t * 1.7);
  W.pipLids.visible = !sooty || (t > 46.05 && t < 46.2) || (t > 46.5 && t < 46.62); W.pipEyes.visible = !W.pipLids.visible;
  W.pipHead.rotation.set(sooty ? 0 : 0.34 + breathe * 0.05, sooty ? mix(0.9, 0, seg(t, 44.8, 45.5)) + (part === 'C' ? 0 : 0) : 0, sooty ? 0 : 0.12); W.pip.scale.set(0.62, 0.62 * (1 + breathe * 0.015), 0.62);
  for (const k in W.pipM) W.pipM[k].color.copy(W.pipCol[k]).multiplyScalar(sooty ? (k === 'pwhite' ? 0.085 : 0.22) : 1);
  // steam
  const every = 0.11, last = Math.floor(t / every);
  W.steam.forEach((s, i) => {
    const n = last - i, tb = n * every, age = t - tb, bx = part === 'A' ? XA(tb) : part === 'B' ? XB(tb) + (tb > CUE.free ? 1.6 * (tb - CUE.free) + 0.55 * (tb - CUE.free) ** 2 : 0) : 0;
    const life = 5.5, ok = tb > 0 && age < life && part !== 'C' && !(part === 'A' && bx + 1.6 > PORTAL - 1) && !(part === 'B' && (tb < 36.6 || bx + 1.6 < 0.6)); s.visible = ok; if (!ok) return;
    const g = age / life, z = part === 'A' ? zA(bx) : 0; s.position.set(bx + 1.62 + (hash(n) - 0.5) * 0.7 * g, 2.95 + age * 1.15 - age * age * 0.07, z - age * 0.42 + (hash(n * 3) - 0.5) * g); s.scale.setScalar(0.55 + g * 3.0); s.material.opacity = 0.62 * Math.pow(1 - g, 1.6) * Math.min(1, age * 8); s.material.rotation = hash(n) * 6;
  });
  cam.fov = c[6]; cam.updateProjectionMatrix(); cam.up.copy(up); cam.lookAt(look); cam.updateMatrixWorld();
  W.sky.position.copy(cam.position);
  tmp.copy(look).sub(cam.position); const far = Math.min(24, tmp.length()); tmp.setLength(far).add(cam.position); tmp.y = 0; const g = 48 / 2048 * 8; tmp.x = Math.round(tmp.x / g) * g; tmp.z = Math.round(tmp.z / g) * g;
  W.moon.target.position.copy(tmp); W.moon.position.copy(tmp).add(V(-18, 34, 24));
  W.snowU.cam.value.copy(cam.position); W.snowU.t.value = t; W.snowU.wind.value = -t * 0.6; W.snowU.px.value = 540 / Math.tan(cam.fov * Math.PI / 360); W.snowU.dim.value = 0.8 * mix(0.55, 1, dim);
  return { veil, veilWhite };
}

/* ---------- Playing it ---------- */
let cur = null;
export const current = () => cur;
export async function play(o) {
  stop(); await load();
  const root = document.createElement('div'); root.className = 'film rail';
  root.innerHTML = '<canvas width="1920" height="1080"></canvas><i class="rail-veil"></i><div class="film-title"><small></small><b></b></div>';
  root.querySelector('small').textContent = o.label || ''; root.querySelector('b').textContent = o.prize || '';
  document.getElementById('stage').append(root);
  const renderer = new T.WebGLRenderer({ canvas: root.querySelector('canvas'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false); renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.12; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const run = cur = { root, renderer, dead: false, t: 0 };
  return new Promise((resolve, reject) => {
    run.finish = (ok) => { if (!run.done) { run.done = true; resolve(ok); } };
    // who rides where: the first out is the tail; the tunnel takes one of the other three; the last two take a side each, all by lot
    const R = XMAS.random.randomInt, eaten = R(3), rest = [0, 1, 2].filter((i) => i !== eaten), w = rest[R(2)], who = [];
    who[3] = o.order[0]; who[eaten] = o.order[1]; who[w] = o.winner; who[rest.find((i) => i !== w)] = o.order[2];
    const plan = { who, eaten, win: w, side: R(2) ? 1 : -1 };
    try {
      const cam = new T.PerspectiveCamera(34, 1920 / 1080, 0.15, 700), W = build(plan, renderer); W.cars.forEach((k) => { k.paint = k.m.paint.color.clone(); k.cream = k.m.cream.color.clone(); });
      run.W = W; run.plan = plan;
      const veil = root.querySelector('.rail-veil');
      const show = (t) => { const v = moment(W, cam, plan, t); veil.style.background = v.veilWhite > v.veil ? '#25304f' : '#02040c'; veil.style.opacity = Math.max(v.veil, v.veilWhite); renderer.render(W.S, cam); };
      run.show = show;
      [30, 45, 62].forEach(show);                                   // draw each country once, so nothing hitches later
      const sound = run.sound = new Audio('film/rail.m4a'); sound.preload = 'auto'; sound.muted = XMAS.audio.isMuted();
      const cues = [...CUE.names.map((at, i) => [at - 0.3, () => o.sp('lit', { name: who[i] })]), [CUE.names[3] + 2.6, () => o.sp('lit', { name: null })],
        [CUE.lost + 0.2, () => { o.sp('burst', { name: who[3] }); o.status(3, 'still on board'); }], [CUE.empty + 0.8, () => { o.sp('burst', { name: who[eaten] }); o.status(2, 'Final two'); }],
        [CUE.reveal + 0.4, () => { o.sp('burst', { name: o.order[2] }); o.status(1, 'We have a winner!'); }]].sort((a, b) => a[0] - b[0]);
      let last = 0, slow = 0, seen = 0, level = 0, started = false;
      const tick = (now) => {
        if (run.dead) return; run.raf = requestAnimationFrame(tick); if (run.hold) return;
        const raw = last ? (now - last) / 1000 : 0; last = now;
        if (!started) { started = true; sound.play().catch(() => { sound.muted = true; }); }
        run.t += Math.min(level < 3 ? 0.12 : 1.5, raw);                        // a hiccup pauses the film; a machine that is always slow keeps to time
        if (!sound.paused && !sound.ended && sound.readyState > 2 && Math.abs(sound.currentTime - run.t) > 0.22) sound.currentTime = run.t;   // the picture leads, the music keeps up
        sound.muted = XMAS.audio.isMuted();
        while (cues.length && run.t >= cues[0][0]) cues.shift()[1]();
        root.classList.toggle('titled', run.t > 1.4 && run.t < 5.4);
        if (run.t >= CUE.end) { run.t = CUE.end; run.finish(true); }
        show(run.t + (run.done ? Math.min(1.4, (now - (run.over = run.over || now)) / 1000) : 0));
        // a slower machine gets a smaller picture rather than a jerky one
        if (raw > 0) { const w = raw > 0.12 ? 0.3 : 0.04; slow = slow * (1 - w) + Math.min(raw, 0.5) * w; if (++seen > (slow > 0.1 ? 6 : 70) && slow > 0.027 && level < 3) { level++; seen = 0; renderer.setPixelRatio([1, 0.8, 0.62, 0.5][level]); if (level === 2) { W.moon.shadow.mapSize.set(1024, 1024); if (W.moon.shadow.map) { W.moon.shadow.map.dispose(); W.moon.shadow.map = null; } } } }
      };
      run.level = () => level;
      gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'power1.inOut', onComplete: () => { if (!run.dead) run.raf = requestAnimationFrame(tick); } });
    } catch (e) { reject(e); }
  });
}
export function stop(fade = 0) {
  const r = cur; cur = null; if (!r) return;
  const end = () => {
    if (r.ended) return; r.ended = true;
    r.dead = true; cancelAnimationFrame(r.raf); gsap.killTweensOf(r.root); if (r.sound) { r.sound.pause(); r.sound.removeAttribute('src'); }
    r.renderer.dispose(); r.renderer.forceContextLoss(); r.root.remove();
  };
  if (r.finish) r.finish(false);
  if (!fade) { end(); return; }
  gsap.to(r.root, { opacity: 0, duration: fade, ease: 'power1.inOut', onComplete: end });
  setTimeout(end, fade * 1000 + 1200);
}
