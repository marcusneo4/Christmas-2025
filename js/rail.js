/* The 2nd prize: the North Pole Express, flat out, with an avalanche behind it.
   Played live in 3D (see stage3d.js). The draw is already decided; the scene only reveals it. */
import { T, V, clamp, ss, seg, mix, hash, curve, path, travel, splice, kit, shadows, own, many, sign, letter, FONT, canvasTex, halos, reflections, NIGHT, sky, moonlight, weather, sprites, sparks, wob, field, aim, rattle, scene } from './stage3d.js?v=2027o';

/* ---------- When things happen (seconds) ---------- */
export const CUE = {
  names: [3.5, 4.35, 5.2, 6.05], back: 14.6, unhook: 18.6, lost: 20.2, mouth: 25.2, dark: 26.2, inside: 26.3,
  flick: 33.3, black: 34.6, glint: 36.6, out: 40.2, count: 40.5, missing: 42.7, pip: 44.4, free: 46.6, fork: 49.0, fog: 52.2,
  mist: 53.2, gone: 62.6, station: 69.6, lamps: [70.2, 70.7, 71.2, 71.7, 72.2], stop: 76.4, reveal: 78.3, end: 84.0
};
/* The cut (see splice in stage3d.js) */
export const EDIT = [
  [0, 7.1, 0, 7.1], [7.1, 8.2, 14.8, 15.9], [8.2, 9.1, 16.8, 17.7], [9.1, 12.5, 17.8, 21.2], [12.5, 16.5, 22.1, 25.95],
  [16.5, 20.3, 26.3, 30.1], [20.3, 21.6, 33.3, 34.6], [21.6, 22.7, 34.6, 35.7], [22.7, 25.3, 36.9, 39.85], [25.3, 29.5, 39.85, 44.1],
  [29.5, 31.3, 44.5, 46.3], [31.3, 35.3, 46.5, 52.4], [35.3, 44.7, 53.3, 62.6], [44.7, 46.5, 69.95, 73.2], [46.5, 57.3, 73.2, 84.0]
];
const GAP0 = 4.1, GAP = 4.05, PORTAL = 480;                      // loco to first carriage, carriage to carriage

/* ---------- The journey ---------- */
const xA = travel([[0, 13], [4.6, 15], [12, 17], [18, 21], [25, 25], [31, 25]], 0, 31), shiftA = PORTAL - xA(CUE.mouth), XA = (t) => xA(t) + shiftA;
const xB = travel([[38, 25], [40.6, 24], [44.0, 16], [48, 13], [60, 13]], 38, 60), shiftB = -1.6 - xB(CUE.out), XB = (t) => xB(t) + shiftB;
const FORK = Math.round(XB(CUE.fork) - GAP0 - 1);
const zA = (x) => (3 * Math.sin(x / 46) + ss((x - 285) / 60) * 9 * Math.sin(x / 33)) * ss((PORTAL - x) / 55);
const split = (x) => 13 * ss((x - FORK) / 46);
const lead = (t) => { const s = Math.max(0, t - CUE.free); return 3 * s + 1.6 * s * s; };     // the engine slips its train and runs ahead

const n1 = CUE.names, C1 = -GAP0, C2 = C1 - GAP, C3 = C2 - GAP, C4 = C3 - GAP, hold = (i, c) => [[n1[i], c + 0.1, 1.85, 8.4, c, 1.62, 0, 35, 0]];
// first half: along the track and out from it, measured from the engine
const camA = path([
  [0, -74, 40, 62, 22, 0, -10, 40, 0], [2.0, -20, 14, 27, 1, 1, -2, 42, 0.03], ...hold(0, C1), ...hold(1, C2), ...hold(2, C3), ...hold(3, C4), [7.4, C4 - 0.5, 1.85, 8.2, C4 - 0.4, 1.62, 0, 35, 0],
  [14.3, C4 - 0.6, 0.75, 4.6, C4 + 2.2, 0.85, 0, 46, 0.02], [15.2, C4 + 1.6, 1.1, 4.9, C4 + 0.6, 1.1, 0, 48, 0],
  [16.5, C3 + 3.2, 4.4, 6.0, C4 - 15, 2.2, -1, 54, -0.05], [18.5, C3 + 2.4, 3.0, 4.7, C4 - 7, 1.6, -0.3, 50, -0.03], [20.5, C3 + 4.2, 3.6, 5.0, C4 - 9, 2.6, -0.2, 54, 0.02],
  [22.4, C3 - 5, 6.6, 11.5, 9, 1.8, -1, 56, 0.05], [24.3, C3 - 7, 3.5, 2.8, 15, 2.0, 0, 62, -0.03], [CUE.dark, C3 - 5.2, 2.6, 0.1, 9, 2.0, 0, 64, 0]
]);
// the tail is caught: the camera stays with it, and drops back as it does
const camV = path([[17.6, C4 + 3.0, 2.2, 6.0, C4 - 2.0, 1.45, 0, 48, 0.02], [18.6, C4 + 2.4, 2.2, 6.0, C4 - 1.6, 1.45, 0, 48, 0], [19.5, C4 + 1.0, 2.3, 6.4, C4 - 3.2, 1.5, 0, 47, -0.02], [20.2, C4 - 1.0, 2.5, 7.2, C4 - 5.0, 1.6, 0, 47, 0], [20.9, C4 - 2.4, 2.8, 8.0, C4 - 7.2, 1.9, 0, 49, 0.02], [21.4, C4 - 2.6, 3.0, 8.4, C4 - 7.6, 2.1, 0, 50, 0.02]]);
const gapA = curve([[13, -150], [15.2, -74], [16.8, -46], [18.6, -30], [20.2, -18.6], [22.4, -24], [24.6, -28], [26.8, -22]]);   // how far behind the engine the snow is
// after the tunnel: waiting at the mouth, then beside the engine, then up over the fork
// a camera running beside the train: engine, one carriage, two carriages… and a loose chain where the third should be
const camB1 = path([[39, 6.5, 1.6, 8.5, 1.5, 1.8, 0, 40, 0], [CUE.count, 1.6, 1.75, 7.2, 0, 1.75, 0, 38, 0], [41.35, -4.2, 1.7, 6.3, -4.1, 1.6, 0, 36, 0], [42.05, -8.3, 1.7, 6.2, -8.2, 1.6, 0, 36, 0], [CUE.missing, -12.0, 1.5, 5.6, -11.9, 1.15, 0, 36, 0], [43.9, -11.7, 1.35, 4.6, -11.2, 0.95, 0, 34, 0], [45, -11.7, 1.35, 4.5, -11.2, 0.95, 0, 34, 0]]);
const camB2 = path([[43, 0.9, 3.9, 6.4, -1.05, 3.2, 0, 32, 0], [CUE.pip, -0.1, 3.75, 5.5, -1.05, 3.25, 0, 29, 0], [46.2, 0.2, 3.7, 5.1, -1.05, 3.28, 0, 28, 0], [47.4, 0.2, 5.2, 7.4, -1.2, 2.6, 0, 36, 0]]);
const camB3 = path([[45.6, FORK - 34, 11, 18, FORK - 8, 1, 0, 42, 0], [48.8, FORK - 17, 25, 17, FORK + 6, 0, 0, 44, 0.02], [50.6, FORK - 6, 33, 16, FORK + 18, 0, 0, 44, 0], [54.6, FORK + 5, 40, 14, FORK + 30, 0, 0, 44, 0]]);
const camC = path([[68.4, -10, 2.2, 14.5, -2.5, 2.5, 0, 38, 0], [72.8, -8.2, 1.7, 11.6, -4.6, 1.9, 0, 40, 0], [CUE.stop, -2.2, 1.9, 9.2, -1.2, 1.75, 0, 36, 0], [CUE.reveal, -1.3, 1.95, 8.2, -1.0, 1.92, 0, 36, 0], [80.8, -1.0, 2.05, 8.4, -1.0, 2.05, 0, 37, 0], [84.9, -1.0, 3.2, 14, -0.6, 2.6, 0, 37, 0]]);
const arrive = (t) => { const s = clamp((t - 72.0) / (CUE.stop - 72.0)); return -1 - 62 * Math.pow(1 - s, 2.3); };

function scatter(skip, model, count, seed, x0, x1, height, z, near, far, size) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const x = mix(x0, x1, hash(seed + i * 1.7)), side = hash(seed + i * 3.1) < 0.70 ? -1 : 1, d = near + (side > 0 ? 9 : 0) + Math.pow(hash(seed + i * 5.3), 1.3) * (far - near), zz = z(x) + side * d;
    if (skip && skip(x, zz)) continue;
    out.push([x, height(x, zz) - 0.15, zz, hash(seed + i) * 6.3, size * (0.7 + hash(seed + i * 2.2) * 0.8)]);
  }
  return many(model, out);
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
/* ---------- Build the world ---------- */
function build(o, renderer) {
  const S = new T.Scene(), W = { S };
  S.fog = new T.FogExp2(0x141f42, 0.0095);
  W.sky = sky(S); reflections(S, renderer, 0x1a2650, NIGHT, 0.55);
  W.hemi = new T.HemisphereLight(0x7295e6, 0x1c2648, 0.8); S.add(W.hemi); W.moon = moonlight(S, 0xc4d4ff, 1.3);
  const halo = halos();

  // ---- the train
  const PAINT = [0xc4162a, 0x0f8a58, 0x2463d8, 0x8a3fd0], paints = o.tints ? o.tints.map((i) => PAINT[i]) : XMAS.random.shuffle(PAINT);
  const wheels = (g) => { const w = []; g.traverse((x) => { if (/^wheel/.test(x.name)) w.push([x, x.position.y]); }); return w; };
  W.cars = o.who.map((name, i) => {
    const g = shadows(kit.car.clone(true)), m = own(g, 'paint', 'window', 'cream'); m.paint.color.set(paints[i]);
    m.window.emissiveIntensity = 1.5;
    const p = sign(name, 2.86, 0.67), label = p.lit; p.position.set(0, 1.09, 0.806); g.add(p);
    const l = new T.PointLight(0xffb45e, 9, 8, 1.7); l.position.set(0, 1.75, 2.1); g.add(l);
    const h = [-1.2, -0.4, 0.4, 1.2].map((x) => halo(0xffb050, 1.5, g, x, 1.82, 0.95, 0.2));
    S.add(g); return { g, m, label, paint: m.paint.color.clone(), cream: m.cream.color.clone(), l, h, wheels: wheels(g) };
  });
  const loco = shadows(kit.loco.clone(true)); own(loco, 'window').window.emissiveIntensity = 1.5; S.add(loco); W.loco = loco; W.locoW = wheels(loco);
  own(loco, 'lamp').lamp.emissiveIntensity = 3;
  W.beam = halo(0xffe2a0, 4.2, loco, 2.45, 2.05, 0, 0.85);
  const spot = W.spot = new T.SpotLight(0xffe0a8, 260, 46, 0.42, 0.7, 1.5); spot.position.set(2.3, 2.1, 0); spot.target.position.set(16, 0, 0); loco.add(spot, spot.target);
  const cab = W.cab = new T.PointLight(0xffb45e, 8, 7, 1.7); cab.position.set(-1, 2, 2); loco.add(cab);
  // ---- Pip, asleep on the roof
  const pip = W.pip = shadows(kit.pip.clone(true)); pip.scale.setScalar(0.62); pip.position.set(-1.05, 2.76, 0.12); loco.add(pip);
  W.pipM = own(pip, 'pwhite', 'porange', 'red'); W.pipHead = pip.getObjectByName('pip_head'); W.pipEyes = pip.getObjectByName('pip_eyes'); W.pipLids = pip.getObjectByName('pip_lids');
  W.pipLight = new T.PointLight(0xffe0b8, 0, 5, 1.6); W.pipLight.position.set(0.1, 4.0, 2.2); loco.add(W.pipLight);
  W.pipCol = Object.fromEntries(Object.entries(W.pipM).map(([k, m]) => [k, m.color.clone()]));

  // ---- first country: the valley
  const A = W.A = new T.Group(); S.add(A);
  const hill = (dz, x, at) => { const s = Math.max(0, Math.abs(dz) - 2.0); const u = x - (at + 0.4 - s * 1.5), top = 9 + 5 * Math.exp(-s * s / 300) + wob(x, dz) * 0.8; return ss(u / (1 + s * 2.2)) * 5.8 + ss((u - 0.6) / (16 + s * 1.2)) * (top - 5.8); };
  const hA = (x, z) => { const dz = z - zA(x), d = Math.abs(dz), away = ss((d - 3) / 9); return -0.2 + away * (wob(x, z) * 0.9 + 0.5) + ss((-dz - 9) / 46) * (15 + 5 * wob(x * 0.6, z * 0.5)) + ss((dz - 26) / 60) * 5 + hill(dz, x, PORTAL); };
  A.add(field(-90, PORTAL + 0.35, hA), field(PORTAL + 0.35, PORTAL + 60, hA, 1), track(zA, -90, PORTAL + 24));
  const mouth = shadows(kit.portal.clone(true)); mouth.position.set(PORTAL, -0.2, 0); A.add(mouth);
  const arch = new T.Shape(); arch.moveTo(-1.8, -0.3); arch.lineTo(1.8, -0.3); arch.lineTo(1.8, 2.85); arch.absarc(0, 2.85, 1.8, 0, Math.PI, false); arch.lineTo(-1.8, -0.3);
  const hole = new T.Mesh(new T.ShapeGeometry(arch, 24), new T.MeshBasicMaterial({ color: 0x010208, fog: false, side: T.DoubleSide })); hole.rotation.y = Math.PI / 2; hole.position.set(PORTAL + 0.28, 0, 0); A.add(hole);
  const guard = (h, X0, dir) => [[-3.6, 0], [-4.6, 2.6], [3.7, 0.4], [5.0, 2.8], [-6.5, -1], [6.8, 0.5], [-8.6, 2], [9.2, 2.4], [-2.6, 7], [2.9, 7.5], [0.3, 9]].map(([z, x], i) => { const wx = X0 + dir * (x - 1.2); const y = Math.min(h(wx, z), h(wx - 0.9, z), h(wx + 0.9, z), h(wx, z - 0.8), h(wx, z + 0.8)); return [wx, y - 0.5, z, i * 1.9, 0.8 + hash(i) * 0.7]; });
  A.add(many(kit.pine1, guard(hA, PORTAL, 1)));
  const villages = [[92, -15], [99, -19], [106, -14.5], [158, -17], [165, -14], [172, -19], [226, -15], [234, -18.5], [330, -16], [338, -20]].map(([x, z], i) => [x, hA(x, z + zA(x)) - 0.1, z + zA(x), hash(i) * 0.7 - 0.35, 1.25]);
  const nearHouse = (x, z) => villages.some((v) => Math.hypot(v[0] - x, v[2] - z) < 5) || (x > PORTAL - 9 && Math.abs(z) < 7);
  A.add(many(kit.house, villages)); villages.forEach((v) => halo(0xffa94a, 5, A, v[0], v[1] + 1.5, v[2] + 1.8, 0.28));
  A.add(scatter(nearHouse, kit.pine1, 760, 11, -80, PORTAL - 2, hA, zA, 7, 60, 1.25), scatter(nearHouse, kit.pine2, 460, 77, -80, PORTAL - 2, hA, zA, 5.4, 40, 1));
  const fences = [], poles = []; for (let x = -60; x < PORTAL - 12; x += 3) if (hash(Math.floor(x / 21)) > 0.35) fences.push([x, hA(x, zA(x) - 3.6) - 0.02, zA(x) - 3.6, 0]); for (let x = -60; x < PORTAL - 8; x += 14) poles.push([x, -0.2, zA(x) - 2.7, 0]);
  A.add(many(kit.fence, fences), many(kit.pole, poles));

  // ---- second country: out of the tunnel, and the fork
  const B = W.B = new T.Group(); S.add(B);
  const hB = (x, z) => { const near = Math.abs(z) - split(x), away = ss((near - 3) / 9); return -0.2 + away * (wob(x + 40, z) * 0.9 + 0.4) + ss((-z - 24) / 46) * 14 + hill(z, -x, 0) ; };
  B.add(field(-60, -0.35, hB, 1), field(-0.35, 260, hB), track(() => 0, -20, 260), track((x) => split(x), FORK, 260), track((x) => -split(x), FORK, 260));
  const mouth2 = shadows(kit.portal.clone(true)); mouth2.position.set(0, -0.2, 0); mouth2.rotation.y = Math.PI; B.add(mouth2);
  const hole2 = hole.clone(); hole2.position.x = -0.28; B.add(hole2); W.mouthGlow = halo(0xffdc9a, 6, B, -0.2, 2, 0, 0);
  const clearB = (x, z) => x < 9 && Math.abs(z) < 12 || Math.abs(z) < split(x) + 5;
  B.add(scatter(clearB, kit.pine1, 460, 23, 2, 250, hB, () => 0, 6, 60, 1.25), scatter(clearB, kit.pine2, 320, 91, 2, 250, hB, () => 0, 5.5, 44, 1));
  B.add(many(kit.pine1, guard(hB, 0, -1).filter((q) => q[2] < 3.5)));
  const inner = []; for (let i = 0; i < 16; i++) inner.push([FORK + 44 + i * 4.6, -0.3, (hash(i) - 0.5) * 9 + (hash(i) < 0.5 ? -2 : 2), i, 1]); B.add(many(kit.pine2, inner));
  const sig = shadows(kit.signal.clone(true)); sig.position.set(FORK - 1.5, -0.2, 2.4); sig.scale.setScalar(1.5); B.add(sig); W.sig = sig; W.sigGlow = halo(0xff5040, 5, B, FORK - 1.5, 1.8, 2.8, 0.7);

  // ---- inside the mountain: rock and pit props rush by; the carriages hold still for the camera
  const D_ = W.D = new T.Group(); S.add(D_); W.run = new T.Group(); D_.add(W.run);
  { const rock = new T.MeshStandardMaterial({ color: 0x4a4658, roughness: 1, flatShading: true }), P = [], ix = [], nx = 180, ny = 9; for (let i = 0; i <= nx; i++) for (let k = 0; k <= ny; k++) { const x = -60 + i, a = k / ny * Math.PI * 0.62 - 0.12, m = ((i % 60) + 60) % 60, b = (hash(m * 3.1 + k * 7.7) - 0.5) * 1.1; P.push(x, -0.3 + Math.sin(a) * (6.4 + b), -Math.cos(a) * (3.6 + b) + 0.2); if (i < nx && k < ny) { const q = i * (ny + 1) + k; ix.push(q, q + ny + 1, q + 1, q + 1, q + ny + 1, q + ny + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); rock.side = T.DoubleSide; const m = new T.Mesh(g, rock); m.receiveShadow = true; W.run.add(m);
    const fl = new T.Mesh(new T.PlaneGeometry(140, 24), new T.MeshStandardMaterial({ color: 0x2b2832, roughness: 1 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -0.26, 6); fl.receiveShadow = true; D_.add(fl);
    const post = new T.Mesh(new T.BoxGeometry(0.3, 5.6, 0.3), new T.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.9 })), beam = new T.Mesh(new T.BoxGeometry(0.3, 0.32, 7), post.material), sp = []; for (let x = -60; x < 120; x += 6) sp.push([x, 2.4, -2.3]); W.run.add(many(post, sp)); const sb = []; for (let x = -60; x < 120; x += 6) sb.push([x, 5.0, 0.8]); W.run.add(many(beam, sb)); W.run.add(track(() => 0, -60, 120)); }
  W.bore = new T.Mesh(new T.CylinderGeometry(3.4, 3.4, 240, 14, 60, true), new T.MeshStandardMaterial({ color: 0x3a3646, roughness: 1, flatShading: true, side: T.BackSide })); { const a = W.bore.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const k = 1 + (hash(Math.round(a.getX(i) * 7) + (Math.round((120 - a.getY(i)) / 4) % 15) * 3.3) - 0.5) * 0.14; a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } W.bore.geometry.computeVertexNormals(); } W.bore.rotation.z = Math.PI / 2; W.bore.position.set(30, 1.6, 0); W.run.add(W.bore);
  W.nearPosts = Array.from({ length: 2 }, () => { const m = new T.Mesh(new T.BoxGeometry(0.34, 9, 0.34), new T.MeshBasicMaterial({ color: 0x020204, fog: false })); D_.add(m); return m; });
  W.end = halo(0xfff0cc, 1, D_, 60, 2, 0, 0); W.end.material.depthTest = false; W.endDisc = new T.Mesh(new T.ShapeGeometry(arch, 24), new T.MeshBasicMaterial({ color: 0xfff6e0, fog: false })); W.endDisc.rotation.y = -Math.PI / 2; D_.add(W.endDisc);
  // ---- the misty wood
  const M_ = W.M = new T.Group(); S.add(M_); W.wood = new T.Group(); M_.add(W.wood);
  { const hM = (x, z) => -0.2 + ss((Math.abs(z) - 3) / 7) * (0.5 + 0.8 * Math.sin(x * Math.PI / 30 + 1) * Math.sin(z * 0.3)); W.wood.add(field(-90, 90, hM), track(() => 0, -90, 90));
    for (const [model, n, seed, near, far, size] of [[kit.pine1, 46, 5, 5.5, 26, 1.35], [kit.pine2, 34, 61, 4.6, 16, 1.0]]) { const sp = []; for (let i = 0; i < n; i++) { const x0 = mix(-30, 30, hash(seed + i * 1.7)), side = hash(seed + i * 3.1) < 0.8 ? -1 : 1, z = side * (near + (side > 0 ? 9 : 0) + hash(seed + i * 5.3) * (far - near)); for (const k of [-60, 0, 60]) sp.push([x0 + k, hM(x0 + k, z) - 0.15, z, i, size * (0.7 + hash(i + seed) * 0.8)]); } W.wood.add(many(model, sp)); }
    const pl = []; for (let x = -90; x < 90; x += 15) pl.push([x, -0.2, -2.7, 0]); W.wood.add(many(kit.pole, pl)); }
  W.mistPuffs = sprites(M_, 34, 0xaebbe0);
  // the coupling that is left swinging
  W.chain = new T.Group(); { const im = new T.MeshStandardMaterial({ color: 0x9aa4b8, roughness: 0.35, metalness: 0.8 }); for (let i = 0; i < 6; i++) { const r = new T.Mesh(new T.TorusGeometry(0.10, 0.032, 10, 20), im); r.position.y = -0.14 * i; r.rotation.y = i % 2 ? Math.PI / 2 : 0; r.castShadow = true; W.chain.add(r); } } S.add(W.chain); W.chainL = new T.PointLight(0xffd9a8, 0, 6, 1.5); S.add(W.chainL);
  W.sparkB = sparks(S, 50, 0.012, (b) => [XB(b) - GAP0 - GAP - 2.1, 0.06, 0.15]);

  // ---- third country: the station
  const C = W.C = new T.Group(); S.add(C);
  const hC = (x, z) => -0.2 + ss((Math.abs(z) - 4) / 9) * (wob(x + 9, z) * 0.7 + 0.3) + ss((-z - 14) / 40) * 12;
  C.add(field(-70, 70, hC), track(() => 0, -70, 70));
  const st = shadows(kit.station.clone(true)); st.position.set(0, -0.2, -0.75); C.add(st);
  const board = new T.MeshStandardMaterial({ map: canvasTex(1024, 180, (g, w, h) => { g.fillStyle = '#a01420'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe3a0'; g.font = '900 140px "Big Shoulders", "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NORTH POLE', w / 2, h / 2 + 8); }), roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0 }); board.emissiveMap = board.map; W.board = board;
  const bp = new T.Mesh(new T.PlaneGeometry(5.3, 0.86), board); bp.position.set(0, 4.55, -1.56); C.add(bp);
  W.lamps = CUE.lamps.map((at, i) => {
    const x = -9 + i * 4.1 + (i === 2 ? 0.7 : 0), g = shadows(kit.lamppost.clone(true)), m = own(g, 'lamp').lamp; g.position.set(x, -0.2, 2.35 - 4.45); C.add(g);
    const l = new T.PointLight(0xffb866, 0, 13, 1.5); l.position.set(x, 3.3, -0.9); C.add(l);
    return { at, m, l, h: halo(0xffc070, 3.4, C, x, 3.1, -1.95, 0) };
  });
  W.key = new T.SpotLight(0xffe2b4, 0, 30, 0.5, 0.8, 1.2); W.key.position.set(-3, 7.5, 11); W.key.target.position.set(-1, 1.1, 0); C.add(W.key, W.key.target);
  C.add(scatter((x, z) => Math.abs(x) < 11 && z > -8 && z < 0, kit.pine1, 260, 51, -60, 60, hC, () => 0, 7, 50, 1.25));

  // ---- steam: each puff is born at a fixed moment at the chimney and drifts on its own
  W.steam = sprites(S, 70, 0xcfd9f2);
  W.weather = weather(S);
  // ---- the avalanche: a wall of tumbling snowballs with powder boiling off it
  const N = 260; W.balls = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 1, emissive: 0x4a5c8c, emissiveIntensity: 0.5 }), N); W.balls.castShadow = true; W.balls.receiveShadow = true; W.balls.frustumCulled = false; S.add(W.balls);
  W.powder = sprites(S, 90, 0xdfe8fb); W.blast = sprites(S, 60, 0xe4ecfc);
  W.sparkA = sparks(S, 60, 0.012, (b) => { const x = XA(b) - 16.25 - 1.12 + (Math.floor(b * 83) % 2) * 2.24; return [x, 0.05, zA(x) + 0.72]; });
  W.sparkC = sparks(S, 90, 0.010, (b) => { const x = arrive(b); return [x - 1.12 + (Math.floor(b * 100) % 2) * 2.24, 0.05, 0.72]; });
  return W;
}

/* ---------- One moment of the scene ---------- */
const look = V(), wind = V(), vel = V(), D = new T.Object3D();
function put(g, x, z, y = 0) {
  const c = z(x), s = (z(x + 0.2) - z(x - 0.2)) / 0.4, bend = (z(x + 3) - 2 * c + z(x - 3)) / 9;
  g.rotation.order = 'YXZ'; g.position.set(x, y, c); g.rotation.y = Math.atan2(-s, 1); g.rotation.x = clamp(-bend * 9, -0.10, 0.10);       // it leans into the bends
}
function moment(W, cam, o, t) {
  const part = t < 26.3 ? 'A' : t < CUE.out - 0.35 ? 'D' : t < CUE.mist ? 'B' : t < CUE.station - 0.02 ? 'M' : 'C';
  W.D.visible = part === 'D'; W.M.visible = part === 'M'; W.chain.visible = false; W.chainL.intensity = 0; W.loco.visible = W.pip.visible = true; W.sky.visible = part !== 'D';
  W.A.visible = part === 'A'; W.B.visible = part === 'B'; W.C.visible = part === 'C';
  const X = part === 'A' ? XA(t) : part === 'B' ? XB(t) : 0, off = (i) => GAP0 + GAP * i, fast = part === 'A' || part === 'D' ? 1 : part === 'B' || part === 'M' ? 0.75 : 0;
  const roll = (list, x) => list.forEach(([w]) => { w.rotation.z = -x / Math.max(0.2, w.position.y); });
  const jig = (i) => 0.035 * Math.abs(Math.sin(t * 17 + i * 2.1)) * fast;
  let veil = 0, white = 0, c, dim = 1, streak = 0;
  const lit = (k, v) => { k.m.window.emissiveIntensity = 1.5 * v; k.l.intensity = 9 * v; k.label.emissiveIntensity = 0.32 * v; k.h.forEach((h) => { h.material.opacity = 0.2 * v; }); };
  W.cars.forEach((k) => { k.g.visible = false; k.label.opacity = 1; k.m.paint.color.copy(k.paint); k.m.cream.color.copy(k.cream); lit(k, 1); });
  W.balls.visible = false; W.powder.forEach((p) => { p.visible = false; }); W.blast.forEach((p) => { p.visible = false; });

  if (part === 'A') {
    put(W.loco, X, zA, jig(9)); W.loco.visible = true; roll(W.locoW, X);
    const front = X + gapA(t);
    W.cars.forEach((k, i) => {
      let x = X - off(i), gone = false;
      if (i === 3 && t > CUE.unhook) {                                   // the last coupling snaps, and the snow is right there
        const s = t - CUE.unhook; x -= 1.5 * s * s; gone = t > CUE.lost + 0.7;
        const f = t > CUE.lost - 0.8 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 23)) : 1; lit(k, f * (1 - seg(t, CUE.lost - 0.1, CUE.lost + 0.2)));
      }
      k.g.visible = !gone; put(k.g, x, zA, jig(i)); if (i === 3 && t > CUE.unhook) { k.g.rotation.z = 0.05 * Math.sin((t - CUE.unhook) * 16) * (1 - seg(t, CUE.unhook, CUE.unhook + 0.6)) + seg(t, CUE.lost - 0.5, CUE.lost + 0.6) * 0.35; k.g.position.y += seg(t, CUE.lost - 0.4, CUE.lost + 0.1) * 0.7 - seg(t, CUE.lost + 0.1, CUE.lost + 0.7) * 4.5; } roll(k.wheels, x);
    });
    if (t > 13.5) {
      W.balls.visible = true;
      for (let i = 0; i < W.balls.count; i++) {
        const h1 = hash(i), h2 = hash(i * 2.7), h3 = hash(i * 5.9), lane = (h2 - 0.5) * 40, ph = (h1 + t * (0.55 + h3 * 0.5)) % 1, deep = h3 * 30, x = front - deep + ph * 5 - 4 - Math.abs(lane) * 0.35, z = zA(clamp(x, -80, PORTAL)) + lane;
        const H = (6.5 - Math.abs(lane) * 0.16) * (0.45 + 0.55 * Math.min(1, deep / 9)); const size = 0.8 + h1 * 1.9 + deep * 0.03;
        D.position.set(x, -0.6 + Math.sin(ph * Math.PI) * H * (0.5 + 0.6 * h2) + deep * 0.05, z); D.rotation.set(0, 0, -t * 4 - i); D.scale.setScalar(size * Math.min(1, ph * 6, (1 - ph) * 6)); D.updateMatrix(); W.balls.setMatrixAt(i, D.matrix);
      }
      W.balls.instanceMatrix.needsUpdate = true;
      W.powder.forEach((p, i) => { const h1 = hash(i * 1.3), h2 = hash(i * 4.1), ph = (h1 + t * 0.9) % 1, lane = (h2 - 0.5) * 34, x = front - 2 - ph * 14 + (1 - ph) * 3; p.visible = true; p.position.set(x, 0.6 + ph * 9 * (0.5 + h1 * 0.6), zA(clamp(x, -80, PORTAL)) + lane); p.scale.setScalar(4 + ph * 9); p.material.opacity = 0.55 * Math.sin(ph * Math.PI); p.material.rotation = i + t * 0.5; });
    }
    const cutIn = [[16.8, 17.7, 5.2, 0.75, 3.3, -0.6, 1.5, 0, 52]].find((k) => t >= k[0] && t < k[1]);
    const q = cutIn ? [...cutIn.slice(2), 0] : t >= 17.7 && t < 21.6 ? camV(t) : camA(t), at = (dx, dz) => { const x = X + dx, s = (zA(x + 1) - zA(x - 1)) / 2, n = Math.hypot(1, s), k = clamp(1.6 - Math.abs(dz) / 14); return [x - s / n * dz * k, zA(x) + dz * mix(1, 1 / n, k)]; };
    const a = at(q[0], q[2]), b = at(q[3], q[5]); c = [a[0], q[1], a[1], b[0], q[4], b[1], q[6], q[7]];
    { const e = PORTAL - 11.5, o = c[0] - e; if (o > 0) c[0] = e + 6 * (1 - Math.exp(-o / 6)); } rattle(c, t, 0.012 + 0.03 * seg(t, 14, 19)); streak = 0.20 + 0.45 * seg(t, 13.6, 16); vel.set(-1.3 - 1.2 * seg(t, 14, 20), 0.05, 0);
    veil = Math.max(1 - seg(t, 0.1, 1.5), seg(t, 25.62, 25.92)); wind.set(-t * 2, 0, 0);
  } else if (part === 'D') {
    // in the mountain. The lamps beat like a heart, falter, and die. Three carriages went in.
    W.run.position.x = -((t * 22) % 60); put(W.loco, 0, () => 0, jig(9)); roll(W.locoW, t * 22);
    const beat = (u) => { const k = ((u % 1) + 1) % 1; return Math.exp(-k * 5) + 0.55 * Math.exp(-Math.max(0, k - 0.26) * 6) * (k > 0.26 ? 1 : 0); }, slow = (t - 26.55) / 1.2;
    W.cars.forEach((k, i) => {
      if (i === 3) return; put(k.g, -off(i), () => 0, jig(i)); roll(k.wheels, t * 22); k.g.visible = true;
      let v = 0.16 + 0.95 * Math.min(1, slow < 0 ? 0 : beat(slow)); if (t > CUE.flick) v = (Math.sin(t * 47 + i * 2) + Math.sin(t * 31 + i * 5) > 0.2 ? 0.85 : 0.05); if (t > CUE.black - 0.9 + i * 0.3) v = 0; lit(k, v); k.label.emissiveIntensity = 0.42 * v; if (t > CUE.black + 0.05) k.g.visible = t < CUE.glint;
    });
    const gone = t > CUE.black, pov = t > CUE.glint, w1 = seg(t, 26.3, 28.6);
    if (pov) c = [-1.6 + 0.6 * seg(t, CUE.glint, CUE.out), 4.15, 0.35, 30, 2.4, 0, 52, 0.02 * Math.sin(t * 2)];
    else if (t < CUE.flick) c = [mix(-2.5, C2, w1), 1.95, mix(8.6, 9.6, w1), mix(-4.2, C2, w1), 1.62, 0, 44, 0];
    else { const k = seg(t, CUE.flick, CUE.black + 1.5); c = [C2, 1.95, mix(9.6, 8.4, k), C2, 1.62, 0, 44, 0]; }
    W.bore.visible = pov; W.pip.visible = !pov; W.loco.visible = !gone || pov; rattle(c, t, 0.03);
    W.nearPosts.forEach((m, i) => { const x = c[0] + 26 - ((t * 22 + i * 26) % 52); m.position.set(x, 3, 3.0); m.visible = !pov && c[2] > 6.5; });
    // the way out: a pin-prick, then a coin, then everything
    const e = clamp((t - CUE.glint - 0.5) / (CUE.out - 0.45 - CUE.glint - 0.5)), D1 = mix(150, 4, Math.pow(e, 0.75)); W.endDisc.visible = pov && e > 0; const f = Math.min(1, 56 / D1); W.endDisc.position.set(-1 + Math.min(56, D1), 4.15 - 4.11 * f, 0); W.endDisc.scale.setScalar(1.0 * f); W.end.position.copy(W.endDisc.position); W.end.position.y += 2.9 * f; W.end.position.x -= 0.4; W.end.scale.setScalar(6 + 26 * e * e); W.end.material.opacity = pov ? 0.25 + 0.75 * e : 0;
    dim = pov ? mix(0.03, 0.5, e * e) : gone ? 0.012 : 0.05; veil = Math.max(1 - seg(t, 26.35, 26.7), gone && !pov ? 0.55 * seg(t, CUE.black, CUE.black + 0.4) : 0); white = pov ? seg(t, CUE.out - 1.0, CUE.out - 0.4) : 0; streak = 0; W.weatherOff = true; wind.set(0, 0, 0); vel.set(0, 0, 0);
  } else if (part === 'B') {
    let slot = 0; const lx = X + lead(t); put(W.loco, lx, () => 0, jig(9)); roll(W.locoW, lx); let tail = 0;
    W.cars.forEach((k, i) => {
      if (i === 3 || i === o.eaten) return;
      const side = slot === 0 ? o.side : -o.side, x = X - off(slot) - (slot ? ss((t - CUE.free) / 3.4) * 2.6 : 0); slot++;
      k.g.visible = x > -2.6; put(k.g, x, (q) => side * split(q), jig(i)); roll(k.wheels, x); tail = x;
    });
    W.loco.visible = lx > -3.2 && lx < FORK + 90; W.mouthGlow.material.opacity = 0;
    // two carriages came out. Behind the second: a chain, and nothing on the end of it
    const near = t < CUE.free; W.chain.visible = near; W.chain.position.set(tail - 2.1, 0.62, 0.05); W.chain.rotation.z = -0.75 + 0.35 * Math.sin(t * 11) + 0.15 * Math.sin(t * 17); W.chainL.position.set(tail - 2.6, 1.7, 2.6); W.chainL.intensity = 10 * seg(t, 41.8, 42.6) * (near ? 1 : 0);
    W.blast.forEach((p) => { p.visible = false; });
    const flip = Math.floor(clamp((t - 47.2) / 0.33, 0, 5)) % 2; W.sig.rotation.y = flip ? Math.PI / 2 : 0; W.sigGlow.material.color.set(flip ? 0xff5040 : 0x40ff90);
    if (t < CUE.pip - 0.2) { c = camB1(t); c = c.map((v, i) => v + (i === 0 || i === 3 ? X : 0)); c[0] = Math.max(c[0], 7.5); } else { const b = camB2(t), d = camB3(t), k = seg(t, 46.5, 48.8); c = b.map((v, i) => mix(v + (i === 0 || i === 3 ? X : 0), d[i], k)); }
    rattle(c, t, 0.014);
    streak = 0.35 * (1 - seg(t, 47.6, 49.6)); vel.set(-1.3, 0.05, 0); wind.set(-t * 1.6, 0, 0);
    white = Math.max(1 - seg(t, CUE.out - 0.35, CUE.out + 0.35), seg(t, CUE.fog - 0.7, CUE.fog + 0.3));
  } else if (part === 'M') {
    // the last two, each alone in the mist, still rolling. One at a time, then faster and faster
    const two = [0, 1, 2].filter((i) => i !== o.eaten), S0 = CUE.mist, cuts = [[0, 2.7, 0, 'wide'], [2.7, 5.4, 1, 'wide'], [5.4, 6.2, 0, 'wheel'], [6.2, 7.0, 1, 'wheel'], [7.0, 7.7, 0, 'front'], [7.7, 8.4, 1, 'front'], [8.4, 8.9, 0, 'window'], [8.9, 9.6, 1, 'window']];
    const u = t - S0, k = cuts.find((q) => u < q[1]) || cuts[cuts.length - 1], w = (u - k[0]) / (k[1] - k[0]), car = W.cars[two[o.firstMist ? 1 - k[2] : k[2]]], mir = k[2] ? -1 : 1, d = t * 9.5 + k[2] * 23;
    W.wood.position.x = -(d % 60); W.loco.visible = false; car.g.visible = true; put(car.g, 0, () => 0, jig(2)); roll(car.wheels, d); lit(car, 0.85 + 0.15 * Math.sin(t * 5)); car.label.emissiveIntensity = 0.30;
    c = { wide: () => { const q = ss(w); return [mix(9 * mir, -1.2 * mir, q), mix(2.2, 1.55, q), mix(12.5, 5.0, q), mix(1.5 * mir, 0, q), mix(1.7, 1.35, q), 0, mix(38, 40, q), 0.02 * mir]; }, wheel: () => [mix(-1.9, 0.3, w) * mir, 0.42, 2.35, mix(-1.0, 0.9, w) * mir, 0.02, 0, 40, 0.03 * mir], front: () => [mix(5.6, 4.9, w) * mir, 0.75, mix(2.9, 2.5, w), 0, 1.45, 0, 42, -0.05 * mir],
      name: () => [mix(0.5, 0.2, w) * mir, 1.15, mix(3.9, 3.3, w), 0, 1.15, 0, 40, 0.04 * mir], window: () => [mix(-0.7, 0.4, w) * mir, 1.85, 2.4, mix(-0.5, 0.5, w) * mir, 1.85, 0, 36, 0] }[k[3]]();
    rattle(c, t, 0.02); W.mistPuffs.forEach((p, i) => { const x = ((hash(i) * 44 - t * (6 + hash(i * 3) * 5)) % 44 + 44) % 44 - 22; p.visible = k[3] === 'wide' || hash(i * 7) < 0.7; p.position.set(c[0] + x, 0.4 + hash(i * 5) * 2.6, hash(i * 7) < 0.7 ? -2.4 - hash(i * 9) * 6 : 2.0 + hash(i * 9) * 1.2); p.scale.setScalar(3.5 + hash(i * 11) * 4); p.material.opacity = 0.30 * Math.min(1, (22 - Math.abs(x)) / 5) * (p.position.z > 0 ? 0.45 : 1); });
    dim = 0.55; white = Math.max(1 - seg(t, S0, S0 + 0.45), seg(t, CUE.gone - 0.4, CUE.gone)); streak = 0.05; vel.set(-0.8, 0.02, 0); wind.set(-t * 1.2, 0, 0);
  } else {
    const win = W.cars[o.win], x = arrive(t), on = seg(t, CUE.reveal, CUE.reveal + 0.15);
    win.g.visible = t > 72.0; put(win.g, x, () => 0, 0); roll(win.wheels, x); win.g.rotation.z = 0.03 * Math.sin((t - CUE.stop) * 11) * Math.exp(-Math.max(0, t - CUE.stop) * 5) * (t > CUE.stop ? 1 : 0);
    // a shape in the fog: only its windows, until the lights come up
    win.label.opacity = on; win.m.cream.color.copy(win.cream).multiplyScalar(mix(0.10, 1, on)); lit(win, mix(0.42, 1, on)); win.label.emissiveIntensity = mix(0, 0.3, on); win.m.paint.color.copy(win.paint).multiplyScalar(mix(0.06, 1, on));
    put(W.loco, 3.15, () => 0, 0); W.loco.visible = true;
    W.lamps.forEach((l) => { const f = t < l.at ? 0 : t < l.at + 0.25 ? 0.4 + 0.6 * Math.abs(Math.sin((t - l.at) * 40)) : 1, v = f * mix(0.30, 1, on); l.m.emissiveIntensity = f * 2.4; l.l.intensity = 11 * v; l.h.material.opacity = 0.6 * f; });
    W.board.emissiveIntensity = 0.85 * on; W.board.color.setScalar(mix(0.15, 1, on)); W.key.intensity = 62 * on; dim = mix(0.34, 1, on);
    c = camC(t); rattle(c, t, 0.03 * seg(t, 73.8, 74.6) * (1 - seg(t, 75.8, CUE.stop))); white = 1 - seg(t, 69.8, 70.5); wind.set(-t * 0.5, 0, 0);
  }
  W.sparkA(t, part === 'A' && t > 13.6 && t < 18.7); W.sparkC(t, part === 'C' && t > 73.6 && t < CUE.stop - 0.1); W.sparkB(t, part === 'B' && t > 41.4 && t < CUE.pip);
  // light and air
  W.hemi.intensity = 0.8 * dim; W.moon.intensity = 1.3 * dim; W.S.environmentIntensity = 0.55 * dim;
  const thick = part === 'M' ? 1 : part === 'B' ? seg(t, 49.6, CUE.fog + 0.4) : part === 'C' ? 1 - 0.72 * seg(t, CUE.station, CUE.reveal + 1.2) : 0;
  W.S.fog.density = 0.0095 + (part === 'B' ? 0.030 : part === 'M' ? 0.062 : 0.036) * thick; W.S.fog.color.setRGB(mix(0.0071, 0.026, thick), mix(0.0137, 0.040, thick), mix(0.054, 0.095, thick)); W.cab.intensity = part === 'D' && t > CUE.black - 0.5 && t < CUE.glint ? 0 : 8; if (part === 'D') W.S.fog.color.setRGB(0.002, 0.002, 0.004); W.sky.material.uniforms.k.value = thick * 0.8;
  W.spot.intensity = part === 'C' ? 0 : part === 'D' ? 20 : 260; W.beam.material.opacity = part === 'C' ? 0.25 : part === 'D' ? (t > CUE.black - 0.1 && t < CUE.glint ? 0 : 0.35) : 0.85;
  // Pip: asleep through all of it, then very awake and rather black
  const sooty = part !== 'A' && part !== 'D', breathe = Math.sin(t * 1.7), blink = (t > 45.2 && t < 45.34) || (t > 45.65 && t < 45.77); W.pipLight.intensity = part === 'B' ? 9 : 0;
  W.pipLids.visible = !sooty || blink; W.pipEyes.visible = !W.pipLids.visible;
  W.pipHead.rotation.set(sooty ? 0 : 0.34 + breathe * 0.05, sooty && part === 'B' ? mix(0.9, 0, seg(t, 44.4, 44.9)) : 0, sooty ? 0 : 0.12); W.pip.scale.set(0.62, 0.62 * (1 + breathe * 0.015), 0.62);
  for (const k in W.pipM) W.pipM[k].color.copy(W.pipCol[k]).multiplyScalar(sooty ? (k === 'pwhite' ? 0.085 : 0.22) : 1);
  // steam
  const every = 0.07, last = Math.floor(t / every);
  W.steam.forEach((s, i) => {
    const n = last - i, tb = n * every, age = t - tb, bx = part === 'A' ? XA(tb) : part === 'B' ? XB(tb) + lead(tb) : 0, life = 4.2;
    s.visible = tb > 0 && age < life && (part === 'A' || part === 'B') && !(part === 'A' && bx + 1.6 > PORTAL - 1) && !(part === 'B' && (tb < CUE.out - 0.35 || bx + 1.6 < 0.6)); if (!s.visible) return;
    const g = age / life, z = part === 'A' ? zA(bx) : 0; s.position.set(bx + 1.62 + (hash(n) - 0.5) * 0.7 * g + 3 * (1 - Math.exp(-age * 2)), 2.95 + age * 1.5 - age * age * 0.12, z - age * 0.5 + (hash(n * 3) - 0.5) * g); s.scale.setScalar(0.6 + g * 3.6); s.material.opacity = 0.62 * Math.pow(1 - g, 1.6) * Math.min(1, age * 10); s.material.rotation = hash(n) * 6;
  });
  aim(cam, c, look); W.loco.updateMatrixWorld(); { const h = V(2.45, 2.05, 0), d = W.loco.worldToLocal(cam.position.clone()).sub(h).normalize(); W.beam.position.copy(h).addScaledVector(d, 1.5); }   // the glow sits in front of the nose, never through it
  W.sky.position.copy(cam.position); W.moon.follow(cam, look, V(-18, 34, 24)); W.weather(cam, t, wind, part === 'D' ? 0 : 0.8 * mix(0.55, 1, dim), vel, streak);
  return { veil, white, tone: t > 38 && t < CUE.free ? '#fff3da' : null };
}

/* ---------- The scene ---------- */
const film = scene({
  sound: 'film/rail.m4a', edit: splice(EDIT), titled: [0.6, 2.9], warm: [6, 11, 18, 30, 37, 50],
  // who rides where: the first out is the tail; the tunnel takes the new tail, so that nobody can mistake who is missing; the last two take a side each, all by lot
  plan(o) {
    const R = XMAS.random.randomInt, eaten = 2, rest = [0, 1, 2].filter((i) => i !== eaten), w = rest[R(2)], who = [];
    who[3] = o.order[0]; who[eaten] = o.order[1]; who[w] = o.winner; who[rest.find((i) => i !== w)] = o.order[2];
    return { who, eaten, win: w, side: R(2) ? 1 : -1, firstMist: R(2), tints: o.tint ? who.map((n) => o.tint[n]) : null };
  },
  build(plan, renderer, cam) { const W = build(plan, renderer); return { S: W.S, sun: W.moon, moment: (t) => moment(W, cam, plan, t) }; },
  cues: (p, o) => [...CUE.names.map((at, i) => [at - 0.3, () => o.sp('lit', { name: p.who[i] })]), [CUE.names[3] + 0.8, () => o.sp('lit', { name: null })],
    [CUE.lost + 0.4, () => { o.sp('burst', { name: p.who[3] }); o.status(3, 'still on board'); }], [CUE.missing + 0.3, () => { o.sp('burst', { name: p.who[p.eaten] }); o.status(2, 'Final two'); }],
    [CUE.reveal + 0.4, () => { o.sp('burst', { name: o.order[2] }); o.status(1, 'We have a winner!'); }]]
});
export const { load, play, stop, ready, current } = film;
