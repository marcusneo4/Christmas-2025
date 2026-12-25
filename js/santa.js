/* The 1st prize: Santa's last delivery. A mad flight over the village, trouble in the chimney, and two people creeping to their fireplaces (rooms.js).
   Played live in 3D (see stage3d.js). The draw is already decided; the scene only reveals it. */
import { T, V, clamp, ss, seg, mix, hash, curve, path, shots, kit, shadows, toy, own, many, sign, halos, reflections, NIGHT, MOON, sky, moonlight, weather, sprites, wob, field, aim, rattle, scene } from './stage3d.js?v=2027j';
import { rooms, person, phone } from './rooms.js?v=2027j';

/* ---------- When things happen (seconds) ---------- */
export const CUE = { names: [4.4, 6.5, 8.6, 10.7], moon: 12.9, over: 16.6, first: 20.0, second: 24.4, touch: 28.4, stop: 29.8, stuck: 31.3, butt: 34.9, hop: 36.4, dive: 38.75, split: 40.4, thud: 43.0, drop: 44.2, look: 45.3, rise: 47.3, walk: 48.7, creak: 50.4, creep: 51.6, reach: 54.4, lift: 56.0, shake: 57.6, hush: 59.9, crack: 61.8, open: 63.6, full: 65.4, out: 71.0, end: 80.0 };
const CUT = 31.3;                                        // from the landing to the chimney
const HX = [-15.5, -5.4, 5.4, 15.5], HZ = [-0.6, -3.4, -3.4, -0.6], TURN = [0.30, 0.08, -0.08, -0.30], FRONT = 2.25;

/* ---------- The flight ---------- */
/* Keys [t, x, y, z]. After he has passed overhead the whole flight may be mirrored, so either outer house can be first. */
const EYE = V(0, 2.6, 12), far = (d, dx, dy) => { const p = EYE.clone().addScaledVector(MOON, d); return [p.x + dx, p.y + dy, p.z]; };
const route = (m) => path([
  [12.4, ...far(118, 34, -4)], [13.7, ...far(112, 0, 0.5)], [14.7, ...far(96, -34, 2)], [15.6, -12, 22, -34], [16.2, -3.5, 10.5, -8], [CUE.over, 0, 5.9, 9], [17.2, 5 * m, 5.6, 25], [18.1, 21 * m, 8.5, 32], [19.0, 31 * m, 9.0, 16], [19.6, 25.5 * m, 7.6, 3.5],
  [CUE.first, 15.5 * m, 7.5, -0.6], [20.8, -2 * m, 9.5, -11], [21.8, -20 * m, 15, -21], [22.8, -37 * m, 12, -13], [23.7, -31 * m, 8.6, -1.5],
  [CUE.second, -15.5 * m, 7.5, -0.6], [25.1, 0 * m, 10, -6], [26.0, 19 * m, 13.5, -7], [26.9, 28 * m, 9.5, 7], [27.7, 20 * m, 3.4, 15.5], [CUE.touch, 10.5 * m, 0.12, 15], [29.0, 3.6 * m, 0, 13.2], [CUE.stop, 0.6 * m, 0, 12.2]
], true);

/* ---------- Building the village ---------- */
function build(o, renderer, cam) {
  const S = new T.Scene(), halo = halos(); S.fog = new T.FogExp2(0x141f42, 0.0082); const heaven = sky(S, 1.25); reflections(S, renderer, 0x1a2650, NIGHT, 0.55);
  const hemi = new T.HemisphereLight(0x7295e6, 0x1c2648, 0.78); S.add(hemi); const sun = moonlight(S, 0xc4d4ff, 1.3, 26);
  const height = (x, z) => { const plaza = ss((Math.hypot(x * 0.62, z - 5) - 13) / 10); return -0.1 + plaza * (wob(x, z) * 0.9 + 0.5) + ss((-z - 14) / 50) * (16 + 6 * wob(x * 0.6, z * 0.5)) + ss((Math.abs(x) - 42) / 50) * 12; };
  S.add(field(-120, 120, height));
  // the four houses
  const homes = HX.map((x, i) => {
    const g = toy('home', x, -0.1, HZ[i], TURN[i]), m = own(g, 'window', 'bulbR', 'bulbG', 'bulbY', 'cream', 'inside'), p = sign(o.names[i], 3.2, 0.64, 0.34); p.position.set(0, 2.72, 2.31); g.add(p); S.add(g);
    const l = new T.PointLight(0xffb45e, 16, 10, 1.6); l.position.set(0, 1.9, 3.9); g.add(l); const h = [-1.68, 1.68].map((q) => halo(0xffb050, 3.0, g, q, 1.5, 2.3, 0.28)), door = g.getObjectByName('home_door'), glow = new T.PointLight(0xffc878, 0, 9, 1.4); glow.position.set(0, 1.4, 0.6); g.add(glow);
    m.inside.emissiveIntensity = 1.2; return { g, m, sign: p.lit, l, h, door, glow, cream: m.cream.color.clone() };
  });
  // everyone else is asleep
  const others = []; for (let i = 0; i < 46; i++) { const a = hash(i * 1.9), x = mix(-70, 70, hash(i * 3.7)), z = mix(-46, -14, a) + (Math.abs(x) > 27 ? hash(i * 7) * 34 : 0); if (Math.abs(x) < 23 && z > -11.5) continue; if (others.some((q) => Math.hypot(q[0] - x, q[2] - z) < 6.4)) continue; others.push([x, height(x, z) - 0.15, z, (hash(i * 5) - 0.5) * 1.2, 1.35]); }
  S.add(many(kit.house, others)); others.forEach((q, i) => { if (i % 2) halo(0xffa94a, 4.6, S, q[0], q[1] + 1.6, q[2] + 1.8, 0.22); });
  const R = route(o.m), low = []; for (let t = 16.6; t < 29.8; t += 0.12) { const q = R(t); if (q[1] < 12.5) low.push(q); }
  const clear = (x, z) => low.some((q) => Math.hypot(q[0] - x, q[2] - z) < (q[1] < 9 ? 5.5 : 3.6)) || (Math.hypot(x * 0.62, z - 5) < 15.5) || others.some((q) => Math.hypot(q[0] - x, q[2] - z) < 3.6) || HX.some((h, i) => Math.hypot(h - x, HZ[i] - z) < 5);
  for (const [model, n, seed, size] of [[kit.pine1, 520, 5, 1.35], [kit.pine2, 340, 61, 1.1]]) { const spots = []; for (let i = 0; i < n; i++) { const x = mix(-95, 95, hash(seed + i * 1.7)), z = mix(-62, 46, hash(seed + i * 3.3)); if (!clear(x, z)) spots.push([x, height(x, z) - 0.15, z, hash(seed + i) * 6.3, size * (0.7 + hash(seed + i * 2.2) * 0.8)]); } S.add(many(model, spots)); }
  // lamps round the square, a tree in the middle of the back, fences between the houses
  const lamps = [[-10.4, 1.4], [0, -1.2], [10.4, 1.4], [-19, 9], [19, 9]].map(([x, z]) => { const g = toy('lamppost', x, -0.1, z), m = own(g, 'lamp').lamp; m.emissiveIntensity = 2; S.add(g); return { m, h: halo(0xffc070, 3.2, S, x, 3.2, z, 0.55) }; });
  const tree = toy('bigtree', 0, -0.1, -10.5, 0, 0.92), tb = own(tree, 'bulbR', 'bulbY', 'pine'); tb.pine.color.set(0x1c4a37); S.add(tree); halo(0xffd070, 5, S, 0, 8.3, -10.5, 0.7);
  const fences = []; for (const x of [-11.9, -8.9, -1.6, 1.6, 8.9, 11.9]) fences.push([x, -0.1, -1.6 - (Math.abs(x) < 3 ? 1.2 : 0), Math.abs(x) > 8 ? -Math.sign(x) * 0.25 : 0]); S.add(many(kit.fence, fences));
  // the snowman who is standing in the wrong place
  const E1 = R(CUE.stop), E0 = R(CUE.stop - 8 / 120), way = V(E1[0] - E0[0], 0, E1[2] - E0[2]).normalize(), MAN = V(E1[0], 0, E1[2]).addScaledVector(way, 11.1), man = toy('snowman', MAN.x, -0.1, MAN.z, Math.atan2(-way.x, -way.z) + 0.3 * o.m, 0.95); S.add(man);
  const boom = sprites(S, 46, 0xe8eefc), clods = Array.from({ length: 26 }, () => { const b = new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: 0xf0f5ff, roughness: 1 })); b.castShadow = true; b.visible = false; S.add(b); return b; });
  // Santa's team
  const sled = toy('sleigh', 0, 0, 0, 0, 1.0); S.add(sled);
  const deer = [[3.5, 0.62], [3.5, -0.62], [6.1, 0.62], [6.1, -0.62], [8.5, 0]].map(([d, z], i) => { const g = toy('deer', 0, 0, 0, 0, 0.98), n = own(g, 'nose', 'cream'); if (i < 4) { n.nose.emissiveIntensity = 0; n.nose.color.set(0x1a0f0c); } else n.nose.emissiveIntensity = 3; S.add(g); return { g, d, z, i, front: g.getObjectByName('deer_front'), back: g.getObjectByName('deer_back'), h: i === 4 ? halo(0xff4030, 1.7, g, 1.5, 2.0, 0, 0.9) : null }; });
  const lantern = new T.PointLight(0xffc070, 14, 12, 1.6); S.add(lantern); const dust = sprites(S, 110, 0xffbe58, { glow: true }), reins = [0.3, -0.3].map(() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(5 * 4 * 2 * 3), 3)); const l = new T.LineSegments(g, new T.MeshBasicMaterial({ color: 0x8a5a2a })); l.frustumCulled = false; S.add(l); return l; });
  // the course as a table, so that each reindeer follows the same line a little further on
  const RATE = 120, T0 = 12.4, K = Math.ceil((CUE.stop - T0) * RATE), pts = [], len = [0]; for (let i = 0; i <= K; i++) { pts.push(V(...R(T0 + i / RATE))); if (i) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1])); }
  const end = pts[K].clone().sub(pts[K - 8]).setY(0).normalize(), onLine = (d, out) => { if (d >= len[K]) return out.copy(pts[K]).addScaledVector(end, d - len[K]); let a = 0, b = K; while (b - a > 1) { const m = (a + b) >> 1; if (len[m] > d) b = m; else a = m; } return out.copy(pts[a]).lerp(pts[b], (d - len[a]) / (len[b] - len[a] || 1)); };
  const gone = (t) => { const f = clamp((t - T0) * RATE, 0, K - 0.001), i = Math.floor(f); return mix(len[i], len[i + 1], f - i); };
  const A = V(), B = V(), C = V(), X = V(), Y = V(), Z = V(), M4 = new T.Matrix4();
  const seat = (g, d, side, t, hop) => { onLine(Math.max(0, d - 0.5), A); onLine(d + 0.5, B); onLine(d + 4, C); X.copy(B).sub(A).normalize(); const bend = C.sub(B).normalize().sub(X), lean = clamp(-(bend.x * -X.z + bend.z * X.x) * -2.2, -0.75, 0.75); Z.set(-X.z, 0, X.x).normalize(); Y.crossVectors(Z, X); Y.multiplyScalar(Math.cos(lean)).addScaledVector(Z, Math.sin(lean)); Z.crossVectors(X, Y); M4.makeBasis(X, Y, Z); g.quaternion.setFromRotationMatrix(M4); onLine(d, g.position); g.position.addScaledVector(Z, side); g.position.y += hop; };
  // the roofs
  const legs = [-1, 1].map(() => { const g = toy('leg'); S.add(g); return g; }), coat = toy('coat'); S.add(coat); const first = o.side < 0 ? 1 : 2, second = 3 - first, top = (i, x = 0, y = 0, z = 0) => V(1.5 + x, 5.72 + y, -0.6 + z).applyAxisAngle(V(0, 1, 0), TURN[i]).add(V(HX[i], -0.1, HZ[i])), black = sprites(S, 40, 0x3a3644), hero = person({ pj: o.winnerSide ? 0xd9553f : 0x3f7fd0, hair: o.winnerSide ? 0x4a2a18 : 0x2a1c18 }), prize = phone(), key = new T.PointLight(0xffe2b8, 0, 9, 1.4); S.add(key); hero.g.visible = prize.visible = false; if (!o.phone) prize.scale.setScalar(0.001); S.add(hero.g, prize);
  const win = homes[o.win], wx = HX[o.win], facingOut = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), TURN[o.win]), inner = rooms({ last: [o.names[1], o.names[2]], winner: o.winner, phone: o.phone }, CUE, renderer);
  const air = weather(S);
  // fireworks: each is a handful of points on a clock of its own
  const shows = Array.from({ length: 17 }, (_, i) => {
    const at = CUE.out + 0.1 + i * 0.5 + hash(i) * 0.3, n = 120, dir = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const u = hash(i * 31 + k) * 2 - 1, a = hash(i * 17 + k * 3) * 6.283, v = 0.75 + hash(k * 7 + i) * 0.35, r = Math.sqrt(1 - u * u); dir.set([Math.cos(a) * r * v, u * v, Math.sin(a) * r * v], k * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(dir, 3)); const c = new T.Color([0xffd25a, 0xff5a4a, 0x5affa0, 0x6aa8ff, 0xff8ad8][i % 5]), u = { age: { value: -1 }, col: { value: c }, size: { value: 7 + hash(i * 3) * 4 }, px: { value: 1000 } };
    const p = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: true, blending: T.AdditiveBlending, vertexShader: 'uniform float age, size, px; varying float a; void main(){ float d = (1. - exp(-age * 2.6)) * size; vec3 p = position * d; p.y -= age * age * 1.5; vec4 v = modelViewMatrix * vec4(p, 1.); a = pow(max(0., 1. - age / 2.4), 1.3) * (.7 + .3 * sin(age * 40. + position.x * 90.)); gl_PointSize = clamp(px * .8 / -v.z, 3., 44.); gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform vec3 col; varying float a; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(col, vec3(1.), exp(-d * d * 14.)) * exp(-d * d * 3.) * a * 2.4, 1.); }' }));
    p.frustumCulled = false; p.position.set(wx + mix(-30, 30, hash(i * 5.7)), 17 + hash(i * 2.3) * 11, -26 - hash(i * 8) * 14); S.add(p); return { at, p, u, flash: halo(c, 26, S, p.position.x, p.position.y, p.position.z, 0) };
  });

  /* ---------- The camera ---------- */
  const look = V(), p = V(), q = V(), r = V(), wind = V(), vel = V(), front = (i, d, h, s = 0) => { const n = V(s, 0, d + FRONT).applyAxisAngle(V(0, 1, 0), TURN[i]); return [HX[i] + n.x, h, HZ[i] + n.z]; };
  const visit = path(CUE.names.flatMap((at, i) => [[at, ...front(i, 7.0, 2.35, -0.5), ...front(i, 0, 2.15), 36], [at + 1.45, ...front(i, 6.6, 2.3, 0.15), ...front(i, 0, 2.15), 36]]));
  const chase = (t, back, up, on, fov) => { onLine(Math.max(0, gone(t) - back), p); onLine(gone(t) + on, q); return [p.x, Math.max(1.0, p.y + up), p.z, q.x, q.y + 0.9, q.z, fov, clamp((q.x - p.x) * -0.004 * o.m, -0.12, 0.12)]; };
  const at = onLine, film = shots([
    [0, 0, path([[0, 52, 27, -50, 4, 2, -4, 46], [2.0, 27, 17, -14, -3, 2, 0, 46], [3.6, 3, 9.5, 17, -10, 2.5, -1, 42], [4.6, -9, 5, 16, -14, 2.2, -1, 38]], true)],
    [3.1, 1.3, visit],
    [12.2, 1.0, (t) => { const k = seg(t, 12.6, 15); return [EYE.x, EYE.y, EYE.z, EYE.x + MOON.x * 60, EYE.y + MOON.y * 60 - 1, EYE.z + MOON.z * 60, mix(21, 17, k)]; }],
    [14.35, 0.9, (t) => { at(gone(t) + 2, q); return [0.9, 1.9, 13.5, q.x, q.y, q.z, 56]; }],
    [16.95, 1.0, (t) => chase(t, 11, 2.6, 5, 60)],
    [19.2, 0.9, (t) => chase(t, 8.5, 3.6, 6, 64)],
    [21.6, 1.0, (t) => chase(t, 9.5, 1.6, 6, 62)],
    [23.6, 0.9, (t) => chase(t, 8.5, 3.6, 6, 64)],
    [25.8, 1.0, (t) => chase(t, 10, 2.4, 5, 60)],
    [27.5, 0.9, (t) => { const k = seg(t, CUE.touch + 0.3, CUE.stop + 0.2); at(gone(t) + mix(1, 9.6, k), q); return [mix(-2, -6.5, k) * o.m, 1.2, mix(20, 16.6, k), q.x, q.y + 1.25, q.z, mix(48, 42, k)]; }],
    [CUT, 0, (t) => { const k = seg(t, CUT, CUE.hop), a = top(first, -0.55, 0.35, 0), b = top(first, mix(-1.1, -0.8, k), mix(0.2, 0.4, k), mix(8.2, 7.0, k)); return [b.x, b.y, b.z, a.x, a.y, a.z, 34]; }],
    [CUE.hop, 0, (t) => { const k = seg(t, CUE.hop, CUE.dive), a = top(second, 0, mix(1.75, 1.2, seg(t, 37.2, 37.7)), 0), b = top(second, mix(1.2, 0.8, k), 0.9, mix(8.6, 7.0, k)); return [b.x, b.y, b.z, a.x, a.y, a.z, 38]; }],
    [CUE.out, 0, (t) => { const k = seg(t, CUE.out, CUE.end); return [wx * 0.72, mix(2.4, 4.6, k), mix(12.5, 21, k), wx * 0.86, mix(3.6, 7.0, k), -4, mix(44, 50, k)]; }]
  ]);

  /* ---------- One moment ---------- */
  const lit = (h, v, name = v) => { h.m.window.emissiveIntensity = 1.5 * v; h.l.intensity = 16 * v; h.m.bulbR.emissiveIntensity = h.m.bulbG.emissiveIntensity = h.m.bulbY.emissiveIntensity = 1.6 * v; h.h.forEach((x) => { x.material.opacity = 0.28 * v; }); h.sign.emissiveIntensity = 0.34 * name; };
  const moment = (t) => {
    const flying = t > 12.4 && t < CUT, after = t > CUE.out - 0.2;
    if (t > CUE.split + 0.72 && t < CUE.out) return { veil: 0, white: 0, draw: () => inner(cam, t) };
    // the houses: he passes, and the lights are gone
    homes.forEach((h, i) => {
      const out = i === o.outs[0] ? CUE.first : i === o.outs[1] ? CUE.second : 0; let v = 1;
      if (out && t > out) { const e = t - out - 0.12; v = e < 0 ? 1 : e < 0.55 ? (Math.sin(e * 60) > 0 ? 0.7 : 0.1) : 0; }
      if (after) v = i === o.win ? 1.2 : 0.55; if (i === first && t > CUE.butt && t < CUE.butt + 0.6) v *= Math.sin(t * 60) > 0 ? 1 : 0.3; if (i === second && t > CUE.dive && t < CUE.dive + 0.6) v *= Math.sin(t * 60) > 0 ? 1 : 0.3;
      lit(h, v, v); { const q = i === first ? t - CUE.butt : i === second ? t - CUE.dive - 0.15 : -1, b = q > 0 && !after ? Math.exp(-q * 4) * Math.sin(q * 34) : 0; h.g.scale.set(1 + 0.02 * b, 1 - 0.035 * b, 1); }
    });
    // the winner comes out to look
    hero.g.visible = prize.visible = after; if (!after) key.intensity = 0; else { const e = t - CUE.out, h = Math.abs(Math.sin(e * 5)), q = V(HX[o.win], -0.1, HZ[o.win]).addScaledVector(facingOut, 4.4); q.x += 1.9; key.intensity = 22; key.position.copy(q).add(V(-0.6, 2.6, 2.6)); hero.g.position.copy(q); hero.g.position.y += 0.38 * h; hero.g.rotation.set(0, TURN[o.win] + 0.25 * Math.sin(e * 1.7), 0); hero.lids.visible = false; hero.arms.forEach((a, k) => a.rotation.set(-2.6, 0, (k ? -1 : 1) * (0.35 + 0.15 * Math.sin(e * 10)))); hero.legs.forEach((l, k) => { l.rotation.x = -h * (k ? 0.8 : 0.2); }); hero.mouth.scale.set(1.9, 1.5, 1); prize.position.copy(q); prize.position.x += 0.75; prize.position.y += 1.95 + 0.38 * h; prize.position.z += 0.35; prize.rotation.set(0, 0.3 * Math.sin(e * 3), -0.2); }
    const party = after ? 0.5 + 0.5 * Math.sin(t * 9) : 0.6; tb.bulbR.emissiveIntensity = 1 + party * 1.6; tb.bulbY.emissiveIntensity = 2.6 - party * 1.4;
    lamps.forEach((l) => { const v = 1; l.m.emissiveIntensity = 2 * v; l.h.material.opacity = 0.55 * v; });
    // the team
    const lap = t > CUE.out + 1.2, show = flying || lap; sled.visible = show; deer.forEach((d) => { d.g.visible = show; }); reins.forEach((x) => { x.visible = show && !lap; }); lantern.intensity = show ? 14 : 0;
    if (show && !lap) {
      const d = gone(t), landed = seg(t, CUE.touch - 0.1, CUE.touch + 0.1), run = d * 1.05; seat(sled, d, 0, t, landed ? 0 : 0.12 * Math.sin(t * 5)); if (t > CUE.touch) sled.rotation.z += 0;
      deer.forEach((k) => { const ph = run + k.i * 1.3, move = t < CUE.stop ? 1 : 0; seat(k.g, d + k.d, k.z, t, landed ? 0.02 : 0.16 * Math.sin(ph) + 0.1 * Math.sin(t * 5 + 1)); k.front.rotation.z = move * 0.75 * Math.sin(ph); k.back.rotation.z = move * -0.75 * Math.sin(ph + 0.6); });
    } else if (lap) {                                                  // one last time, across the fireworks
      const e = t - CUE.out - 1.2, dir = -o.lapDir, x0 = wx * 0.8 + dir * (-34 + e * 10), y0 = 15.5 + 2.4 * Math.sin(e * 0.55); const place = (g, d, z, hop) => { const x = x0 + dir * d; g.position.set(x, 15.5 + 2.4 * Math.sin((e + d / 9.5) * 0.55) + hop, -19 + z); g.rotation.set(0, dir > 0 ? 0 : Math.PI, 0.13 * Math.cos((e + d / 9.5) * 0.55)); }; void y0;
      place(sled, 0, 0, 0); deer.forEach((k) => { const ph = e * 11 + k.i * 1.3; place(k.g, k.d, k.z, 0.14 * Math.sin(ph)); k.front.rotation.z = 0.75 * Math.sin(ph); k.back.rotation.z = -0.75 * Math.sin(ph + 0.6); });
    }
    sled.updateMatrixWorld(); lantern.position.copy(sled.position); lantern.position.y += 2.6;
    if (show && !lap) reins.forEach((l, s) => { const a = l.geometry.attributes.position; let n = 0; const side = s ? -0.3 : 0.3; A.set(0.6, 1.62, side).applyMatrix4(sled.matrixWorld); for (const i of [s, s + 2]) { deer[i].g.updateMatrixWorld(); B.set(0.62, 1.45, side * 0.6).applyMatrix4(deer[i].g.matrixWorld); a.setXYZ(n++, A.x, A.y, A.z); a.setXYZ(n++, B.x, B.y, B.z); A.copy(B); } while (n < a.count) a.setXYZ(n++, B.x, B.y, B.z); a.needsUpdate = true; });
    // gold dust behind the sleigh
    const each = 0.018, last = Math.floor(t / each); dust.forEach((s, i) => { const n = last - i, b = n * each, age = t - b, life = 1.9; s.visible = show && !lap && b > 12.6 && b < CUE.touch && age < life; if (!s.visible) return; onLine(Math.max(0, gone(b) - 1.6), s.position); s.position.x += (hash(n) - 0.5) * (0.9 + age * 2.2); s.position.y += 0.6 + (hash(n * 3) - 0.5) * 1.2 - age * age * 0.7; s.position.z += (hash(n * 5) - 0.5) * (0.9 + age * 2.2); s.scale.setScalar((0.20 + hash(n * 7) * 0.3) * (1 - age / life) * (t < 15.4 ? 2.6 : 1)); s.material.opacity = 0.9; });
    // the landing, and the end of the snowman
    const hitT = CUE.stop + 0.55, e = t - hitT; man.visible = e < 0; { const w = seg(t, CUE.stop + 0.1, hitT); man.rotation.z = 0.09 * Math.sin(t * 34) * w; } clods.forEach((b, i) => { const v = 2 + hash(i * 3) * 4, a = hash(i * 7) * 6.28; b.visible = e > 0 && t < CUT; if (!b.visible) return; const f = Math.min(e, 0.35 + hash(i) * 0.75); b.position.set(MAN.x + way.x * v * f * 0.4 + Math.cos(a) * f * 1.4, Math.max(0, 0.4 + hash(i * 5) * 1.8 + (2.5 + hash(i * 9) * 3) * f - 7 * f * f), MAN.z + Math.sin(a) * v * f * 0.7); b.scale.setScalar(0.14 + hash(i * 11) * 0.3); });
    boom.forEach((s, i) => { const b = i < 26 ? CUE.touch + i * 0.045 : hitT + hash(i) * 0.15, g = t - b, l = 1.5; s.visible = g > 0 && g < l; if (!s.visible) return; if (i < 26) onLine(gone(b), s.position); else s.position.set(MAN.x, 1, MAN.z); const a = hash(i * 3) * 6.28, v = 1 + hash(i * 5) * 2.4; s.position.x += Math.cos(a) * v * g; s.position.z += Math.sin(a) * v * g + 0.4; s.position.y += 0.4 + g * 1.2; s.scale.setScalar(1.1 + g * 2.6); s.material.opacity = 0.6 * Math.pow(1 - g / l, 1.4); });
    // up on the roof: head first and stuck fast, until the leader lends a nose; then the other house, the usual way in
    const gag = t > CUT && t < CUE.hop, hop = t >= CUE.hop && t < CUE.split + 0.8; legs.forEach((g) => { g.visible = gag || hop; }); coat.visible = hop;
    if (gag) {
      const e = t - CUE.butt, kick = 1 - seg(t, 33.6, 33.8) * (1 - seg(t, 34.3, 34.5)), down = e > 0 ? Math.min(3, 26 * e * e) : 0, ooh = 0.12 * Math.max(0, Math.sin((t - CUT) * 5.5)) * kick; legs.forEach((g, i) => { const s = i ? 1 : -1; g.position.copy(top(first, s * 0.17, 0.05 + ooh - down, 0)); g.rotation.set(Math.PI + kick * 0.55 * Math.sin(t * 13 + i * Math.PI), TURN[first], s * (0.12 + 0.10 * Math.sin(t * 9)), 'YXZ'); });
      const d = deer[4], charge = t < 34.45 ? mix(-6.5, -2.75, seg(t, 32.4, 33.7)) - 0.55 * seg(t, 33.95, 34.45) : mix(-3.3, -1.75, Math.pow(seg(t, 34.45, CUE.butt), 2)) - 0.9 * seg(t, CUE.butt + 0.1, CUE.butt + 0.6), ph = t * 7; d.g.visible = true; d.g.position.copy(top(first, charge, -0.50 + 0.10 * Math.sin(t * 3), 0)); d.g.rotation.set(0, TURN[first], -0.28 * (seg(t, 34.4, 34.8) - seg(t, 35.0, 35.4)) + 0.06 * Math.sin(t * 3)); d.front.rotation.z = 0.35 * Math.sin(ph); d.back.rotation.z = -0.35 * Math.sin(ph + 0.6);
    } else if (hop) {
      const e = t - CUE.hop, squeeze = seg(t, 38.15, 38.6), plop = seg(t, 37.25, 37.45), y = mix(1.60, 0.02, plop) + 0.55 * Math.sin(clamp((e - 0.55) / 0.3) * Math.PI) + (plop >= 1 && squeeze <= 0 ? 0.05 * Math.sin(t * 22) : 0) - (t > CUE.dive ? 40 * (t - CUE.dive) * (t - CUE.dive) : 0), stuck = plop * (1 - squeeze); void e;
      coat.position.copy(top(second, 0, Math.max(-6, y), 0)); coat.rotation.set(0, TURN[second], 0.13 * Math.sin(t * 14) * stuck); coat.scale.set(mix(1, 0.52, squeeze), mix(1, 1.3, squeeze), mix(1, 0.52, squeeze)); legs.forEach((g, i) => { const s = i ? 1 : -1; g.visible = plop < 0.6; g.position.copy(top(second, s * 0.2, y, 0)); g.rotation.set(0, TURN[second], 0, 'YXZ'); });
    }
    black.forEach((s, i) => { const h = i % 2 ? second : first, b = (h === first ? CUE.butt + 0.12 : CUE.dive + 0.3) + hash(i) * 0.3, g = t - b, l = 1.8; s.visible = g > 0 && g < l && (h === first ? gag : hop); if (!s.visible) return; const a = hash(i * 3) * 6.28; s.position.copy(top(h, Math.cos(a) * g * 0.8, 0.2 + g * (1.3 + hash(i * 5)), Math.sin(a) * g * 0.6)); s.scale.setScalar(0.5 + g * 1.3); s.material.opacity = 0.75 * (1 - g / l); });
    shows.forEach((s) => { const g = t - s.at; s.p.visible = g > 0 && g < 2.4; s.u.age.value = g; s.u.px.value = 540 / Math.tan(cam.fov * Math.PI / 360); s.flash.material.opacity = g > 0 ? 0.55 * Math.exp(-g * 5) : 0; });
    // light and camera
    let bursts = 0; shows.forEach((s) => { const g = t - s.at; if (g > 0) bursts += Math.exp(-g * 4); }); const dim = 1; hemi.intensity = 0.78 * dim + 0.35 * Math.min(1.5, bursts); sun.intensity = 1.3 * dim; S.environmentIntensity = 0.55 * dim;
    const c = film(t), fast = seg(t, 16.4, 17.2) * (1 - seg(t, 27.8, 28.6)); rattle(c, t, 0.02 * fast + 0.10 * Math.exp(-Math.abs(t - CUE.over) * 5) + 0.05 * (t > CUE.touch ? Math.exp(-(t - CUE.touch) * 1.8) : 0) + 0.004); aim(cam, c, look); heaven.position.copy(cam.position); sun.follow(cam, look, V(20, 32, 22), 22);
    if (fast > 0) { onLine(gone(t), p); onLine(gone(t) + 1, q); vel.copy(q).sub(p).multiplyScalar(-1.5); } wind.set(-t * 0.5, 0, 0); air(cam, t, wind, 0.8 * mix(0.5, 1, dim), vel, 0.4 * fast);
    const v = { veil: 1 - seg(t, 0.1, 1.4), white: 0 }; if (t > CUE.split && t < CUE.out) v.draw = () => { renderer.render(S, cam); inner(cam, t); }; else if (t >= CUE.out) v.white = 0.9 * (1 - seg(t, CUE.out, CUE.out + 0.5)); return v;
  };
  return { S, sun, moment };
}

const film = scene({
  sound: 'film/santa.m4a', end: CUE.end, titled: [0.7, 3.6], warm: [3, 14, 21, 33, 48, 66, 74], white: '#fff1cf',
  // the outer houses go dark in the air, in either order; the last two stand side by side. Who lives where, which way he flies and which door he tries first are all by lot.
  plan(o) {
    const R = XMAS.random.randomInt, w = 1 + R(2), names = []; names[w] = o.winner; names[3 - w] = o.order[2]; const phone = !o.prize || /phone/i.test(o.prize); const m = R(2) ? 1 : -1, outs = m > 0 ? [3, 0] : [0, 3]; names[outs[0]] = o.order[0]; names[outs[1]] = o.order[1];
    return { names, winner: o.winner, winnerSide: w - 1, phone, win: w, outs, m, side: R(2) ? 1 : -1, lapDir: R(2) ? 1 : -1 };
  },
  build,
  cues: (p, o) => [...CUE.names.map((at, i) => [at - 0.2, () => o.sp('lit', { name: p.names[i] })]), [CUE.moon - 0.4, () => o.sp('lit', { name: null })],
    [CUE.first + 0.8, () => { o.sp('burst', { name: p.names[p.outs[0]] }); o.status(3, 'houses still lit'); }], [CUE.second + 0.8, () => { o.sp('burst', { name: p.names[p.outs[1]] }); o.status(2, 'Final two'); }],
    [CUE.full + 0.1, () => { o.sp('burst', { name: o.order[2] }); o.status(1, '1st prize winner!'); }]]
});
export const { load, play, stop, ready, current } = film;
