/* The 1st prize: Santa's last delivery. A mad flight over the village, trouble in the chimney, and two people creeping to their fireplaces (rooms.js).
   Played live in 3D (see stage3d.js). The draw is already decided; the scene only reveals it. */
import { T, V, clamp, ss, seg, mix, hash, curve, path, splice, shots, kit, shadows, toy, own, many, sign, letter, canvasTex, halos, reflections, NIGHT, MOON, sky, moonlight, weather, sprites, wob, field, aim, rattle, scene } from './stage3d.js?v=2027o';
import { rooms, person, phone } from './rooms.js?v=2027o';

/* ---------- When things happen (seconds) ---------- */
export const CUE = { names: [4.4, 6.5, 8.6, 10.7], moon: 12.9, over: 16.6, shut: 19.4, lock: 21.2, shrug: 22.7, first: 23.3, leave: 24.2, asleep: 26.6, second: 27.5, away: 30.3, touch: 32.3, stop: 33.7, butt: 38.8, hop: 40.3, dive: 42.65,
  split: 43.4, thud: 47.6, drop: 49.2, look: 50.4, door: 53.0, walk: 56.0, creak: 58.6, creep: 59.8, reach: 62.6, lift: 64.2, shake: 65.8, hush: 68.1, crack: 70.2, hold: 75.9, open: 76.8, full: 79.6, out: 86.0, sky: 88.0, gather: 89.4, words: 91.4, end: 101.0 };
/* The cut (see splice in stage3d.js). The presents land before anybody wakes. */
export const EDIT = [
  [0, 5.8, 0, 6.3], [5.8, 8.0, 12.3, 14.5], [8.0, 10.0, 14.5, 16.6], [10.0, 11.0, 17.1, 18.2], [11.0, 12.9, 19.3, 21.2], [12.9, 14.1, 21.25, 22.6], [14.1, 15.6, 22.7, 24.2],
  [15.6, 18.6, 27.0, 30.1], [18.6, 21.5, 31.9, 35.15], [21.5, 25.3, 35.9, 39.75], [25.3, 27.9, 40.6, 43.3], [27.9, 30.3, 43.4, 46.9], [30.3, 31.4, 49.0, 50.1], [31.4, 32.6, 47.7, 48.88],
  [32.6, 34.4, 50.35, 52.4], [34.4, 36.7, 53.3, 55.9], [36.7, 38.5, 56.4, 58.6], [38.5, 39.7, 58.6, 59.8], [39.7, 41.3, 59.8, 62.0], [41.3, 42.9, 62.9, 64.95], [42.9, 44.9, 65.65, 67.85], [44.9, 46.9, 68.1, 70.2],
  [46.9, 51.3, 70.2, 74.6], [51.3, 52.4, 75.9, 76.8], [52.4, 55.0, 76.8, 79.4], [55.0, 59.6, 79.4, 84.0], [59.6, 65.0, 86.0, 91.4], [65.0, 72.0, 91.4, 98.4]
], EDL = splice(EDIT);
const CUT = 35.2;                                        // from the landing to the chimney
const HX = [-15.5, -5.4, 5.4, 15.5], HZ = [-0.6, -3.4, -3.4, -0.6], TURN = [0.30, 0.08, -0.08, -0.30], FRONT = 2.25;

/* ---------- The flight ---------- */
/* Keys [t, x, y, z]. After he has passed overhead the whole flight may be mirrored, so either outer house can be first. */
const EYE = V(0, 2.6, 12), far = (d, dx, dy) => { const p = EYE.clone().addScaledVector(MOON, d); return [p.x + dx, p.y + dy, p.z]; };
const route = (m) => path([
  [12.4, ...far(118, 34, -4)], [13.7, ...far(112, 0, 0.5)], [14.7, ...far(96, -34, 2)], [15.6, -12, 22, -34], [16.2, -3.5, 10.5, -8], [CUE.over, 0, 5.9, 9], [17.2, 5 * m, 5.6, 25], [18.1, 21 * m, 8.5, 32], [19.0, 31 * m, 9.0, 16], [19.8, 26 * m, 8.6, 4],
  [23.8, 22 * m, 8.4, 0], [24.4, 13 * m, 8.6, -3], [25.2, -3 * m, 10.5, -12], [26.0, -22 * m, 13, -17], [26.8, -36 * m, 10.5, -10], [27.6, -31 * m, 8.6, -2.5],
  [28.4, -18.8 * m, 7.3, -0.9], [29.4, -16.0 * m, 7.2, -0.8], [30.0, -7 * m, 8.8, 0], [30.9, 26 * m, 9.5, 7], [31.6, 20 * m, 3.4, 15.5], [CUE.touch, 10.5 * m, 0.12, 15], [32.9, 3.6 * m, 0, 13.2], [CUE.stop, 0.6 * m, 0, 12.2]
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
  const R = route(o.m), low = []; for (let t = 16.6; t < CUE.stop; t += 0.12) { const q = R(t); if (q[1] < 12.5) low.push(q); }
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
  const [oA, oB] = o.outs, lid = toy('shut', 0, 0, 0, TURN[oA], 0.86); lid.position.copy(top(oA, 0, 0.10, 0)); S.add(lid);
  const board = new T.Mesh(new T.PlaneGeometry(1.0, 0.36), new T.MeshStandardMaterial({ map: canvasTex(512, 184, (g, w, h) => { g.fillStyle = '#8f1522'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffe6b0'; g.lineWidth = 12; g.strokeRect(14, 14, w - 28, h - 28); letter(g, 'CLOSED', w, h, 118, '#ffe6b0'); }), roughness: 0.7, emissive: 0x552211, emissiveIntensity: 0.5 })); board.position.copy(top(oA, 0, -0.62, 0.40)); board.rotation.set(0, TURN[oA], 0.07, 'YXZ'); S.add(board); const lockL = new T.PointLight(0xffd9a8, 0, 8, 1.4); lockL.position.copy(top(oA, 0.9, 1.0, 3.2)); S.add(lockL);
  const zees = [0, 1, 2, 3].map(() => { const z = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(128, 128, (g) => { letter(g, 'Z', 200, 128, 120, '#dfe8ff'); }), transparent: true, depthWrite: false, fog: false })); z.visible = false; S.add(z); return z; });
  const words = (() => {
    const W = 2048, H = 640, draw = (g) => { g.clearRect(0, 0, W, H); letter(g, 'MERRY CHRISTMAS 2027', W, 330, 250, '#ffe2a0', 10); letter(g, 'SOON FAMILY', W, 250, 190, '#ffffff', 350); }, c = document.createElement('canvas'); c.width = W; c.height = H; const g2 = c.getContext('2d'); draw(g2); const px = g2.getImageData(0, 0, W, H).data, spots = []; for (let i = 0; i < 90000 && spots.length < 4200; i++) { const x = Math.floor(hash(i * 1.31) * W), y = Math.floor(hash(i * 2.77 + 5) * H); if (px[(y * W + x) * 4 + 3] > 120) spots.push([x, y]); }
    const n = spots.length, to = new Float32Array(n * 3), from = new Float32Array(n * 3), rnd = new Float32Array(n), SX = 50 / W; spots.forEach(([x, y], i) => { to.set([(x - W / 2) * SX, (H / 2 - y) * SX, 0], i * 3); const a = hash(i * 3.3) * 6.283, r = 14 + hash(i * 5.1) * 46; from.set([Math.cos(a) * r, Math.sin(a) * r * 0.55 + 4, -20 * hash(i * 7.7)], i * 3); rnd[i] = hash(i * 9.1); });
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(to, 3)); b.setAttribute('from', new T.BufferAttribute(from, 3)); b.setAttribute('rnd', new T.BufferAttribute(rnd, 1)); const u = { k: { value: 0 }, t: { value: 0 }, px: { value: 1000 } };
    const p = new T.Points(b, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 from; attribute float rnd; uniform float k, t, px; varying float a; void main(){ float q = clamp(k * 1.7 - rnd * .7, 0., 1.); q = q * q * (3. - 2. * q); vec3 p = mix(from, position, q); p.xy += (1. - q) * q * 9. * vec2(sin(rnd * 40.), cos(rnd * 31.)); vec4 v = modelViewMatrix * vec4(p, 1.); a = smoothstep(0., .12, k + rnd * .05) * (.55 + .45 * sin(t * (3. + rnd * 6.) + rnd * 60.)); gl_PointSize = clamp(px * (.30 + .16 * rnd) / -v.z, 2., 14.); gl_Position = projectionMatrix * v; }', fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(vec3(1., .82, .45), vec3(1.), exp(-d * d * 6.)) * exp(-d * d * 4.) * a * 1.6, 1.); }' })); p.frustumCulled = false;
    const m = new T.Mesh(new T.PlaneGeometry(50, 50 * H / W), new T.MeshBasicMaterial({ map: canvasTex(W, H, (g) => { g.shadowColor = '#ffb347'; g.shadowBlur = 34; draw(g); g.shadowBlur = 0; draw2(g); }), transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false, opacity: 0 })); function draw2(g) { letter(g, 'MERRY CHRISTMAS 2027', W, 330, 250, '#ffe2a0', 10); letter(g, 'SOON FAMILY', W, 250, 190, '#ffffff', 350); }
    m.renderOrder = 5; p.renderOrder = 6; const G = new T.Group(); G.add(m, p); G.visible = false; S.add(G); return { G, u, m };
  })();
  const win = homes[o.win], wx = HX[o.win], facingOut = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), TURN[o.win]), inner = rooms({ last: [o.names[1], o.names[2]], winner: o.winner, phone: o.phone }, CUE, renderer);
  const air = weather(S);
  // fireworks: each is a handful of points on a clock of its own
  const shows = Array.from({ length: 30 }, (_, i) => {
    const at = CUE.out + 0.1 + i * 0.46 + hash(i) * 0.3, n = 120, dir = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const u = hash(i * 31 + k) * 2 - 1, a = hash(i * 17 + k * 3) * 6.283, v = 0.75 + hash(k * 7 + i) * 0.35, r = Math.sqrt(1 - u * u); dir.set([Math.cos(a) * r * v, u * v, Math.sin(a) * r * v], k * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(dir, 3)); const c = new T.Color([0xffd25a, 0xff5a4a, 0x5affa0, 0x6aa8ff, 0xff8ad8][i % 5]), u = { age: { value: -1 }, col: { value: c }, size: { value: (i > 6 ? 10 : 7) + hash(i * 3) * 5 }, px: { value: 1000 } };
    const p = new T.Points(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: true, blending: T.AdditiveBlending, vertexShader: 'uniform float age, size, px; varying float a; void main(){ float d = (1. - exp(-age * 2.6)) * size; vec3 p = position * d; p.y -= age * age * 1.5; vec4 v = modelViewMatrix * vec4(p, 1.); a = pow(max(0., 1. - age / 2.4), 1.3) * (.7 + .3 * sin(age * 40. + position.x * 90.)); gl_PointSize = clamp(px * .8 / -v.z, 3., 44.); gl_Position = projectionMatrix * v; }', fragmentShader: 'uniform vec3 col; varying float a; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(col, vec3(1.), exp(-d * d * 14.)) * exp(-d * d * 3.) * a * 2.4, 1.); }' }));
    p.frustumCulled = false; p.position.set(wx + (i > 9 ? (i % 2 ? 1 : -1) * mix(34, 58, hash(i * 5.7)) : mix(-1, 1, hash(i * 5.7)) * 30), (i > 6 ? 26 : 23) + hash(i * 2.3) * (i > 6 ? 26 : 9), -36 - hash(i * 8) * 14); S.add(p); return { at, p, u, flash: halo(c, 26, S, p.position.x, p.position.y, p.position.z, 0) };
  });

  /* ---------- The camera ---------- */
  const look = V(), p = V(), q = V(), r = V(), wind = V(), vel = V(), front = (i, d, h, s = 0) => { const n = V(s, 0, d + FRONT).applyAxisAngle(V(0, 1, 0), TURN[i]); return [HX[i] + n.x, h, HZ[i] + n.z]; };
  const chase = (t, back, up, on, fov) => { onLine(Math.max(0, gone(t) - back), p); onLine(gone(t) + on, q); return [p.x, Math.max(1.0, p.y + up), p.z, q.x, q.y + 0.9, q.z, fov, clamp((q.x - p.x) * -0.004 * o.m, -0.12, 0.12)]; };
  const at = onLine, film = shots([
    [0, 0, path([[0, 52, 27, -50, 4, 2, -4, 46], [1.5, 33, 14, -8, 8, 2.5, -2, 46], [2.5, 21, 4.6, 12.5, 14, 2.6, -0.6, 42], [3.1, 16, 3.6, 13, 13, 2.6, -1, 42], [5.7, -13, 3.4, 13, -15, 2.6, -1, 42], [6.3, -15, 3.4, 13, -16, 3, -1, 42]], true)],
    [12.0, 0, (t) => { const k = seg(t, 12.6, 15); return [EYE.x, EYE.y, EYE.z, EYE.x + MOON.x * 60, EYE.y + MOON.y * 60 - 1, EYE.z + MOON.z * 60, mix(21, 17, k)]; }],
    [14.35, 0.9, (t) => { at(gone(t) + 2, q); return [0.9, 1.9, 13.5, q.x, q.y, q.z, 56]; }],
    [16.62, 0, (t) => chase(t, 11, 2.6, 5, 60)],
    // the first roof: nailed up, chained and padlocked
    [CUE.shut - 0.1, 0, (t) => { const k = seg(t, CUE.shut, CUE.lock); return [...front(oA, mix(11.5, 10.8, k), 2.6, -1.2 * o.m), ...front(oA, -1.5, 5.3), 47]; }],
    [CUE.lock, 0, (t) => { const k = seg(t, CUE.lock, CUE.shrug), a = top(oA, 0, -0.32, 0.3), b = top(oA, mix(-0.5, 0.3, k), mix(0.1, -0.1, k), mix(3.4, 2.8, k)); return [b.x, b.y, b.z, a.x, a.y, a.z, 38]; }],
    [CUE.shrug, 0, (t) => { const k = seg(t, CUE.shrug, CUE.leave); return [...front(oA, mix(10.8, 9.8, k), 2.6, -1.2 * o.m), ...front(oA, -1.5, 5.3), 47]; }],
    [CUE.leave, 0, (t) => chase(t, 9.5, 2.4, 6, 60)],
    // the second: just as he gets there, the lights go out
    [CUE.asleep, 0, (t) => { const k = seg(t, CUE.asleep, CUE.away); return [...front(oB, mix(12.5, 11.4, k), 2.5, 1.2 * o.m), ...front(oB, -1.5, 4.7), 47]; }],
    [CUE.away + 0.1, 0, (t) => chase(t, 10, 2.4, 5, 60)],
    [31.55, 0, (t) => { const k = seg(t, CUE.touch + 0.3, CUE.stop + 0.2); at(gone(t) + mix(1, 9.6, k), q); return [mix(-2, -6.5, k) * o.m, 1.2, mix(20, 16.6, k), q.x, q.y + 1.25, q.z, mix(48, 42, k)]; }],
    [CUT, 0, (t) => { const k = seg(t, CUT, CUE.hop), a = top(first, -1.0, -0.9, 0), b = top(first, mix(-1.4, -1.1, k), mix(-1.2, -1.0, k), mix(10.0, 9.0, k)); return [b.x, b.y, b.z, a.x, a.y, a.z, 41]; }],
    [CUE.hop, 0, (t) => { const k = seg(t, CUE.hop, CUE.dive), a = top(second, -0.6, mix(0.1, -0.55, seg(t, 41.1, 41.6)), 0), b = top(second, mix(0.6, 0.2, k), -1.0, mix(10.6, 9.6, k)); return [b.x, b.y, b.z, a.x, a.y, a.z, 47]; }],
    [CUE.out, 0, (t) => { const k = seg(t, CUE.out, CUE.sky + 1); return [wx * 0.72, mix(2.4, 3.6, k), mix(12.5, 17, k), wx * 0.86, mix(3.6, 5.6, k), -4, mix(44, 48, k)]; }],
    // and up, into the sky
    [CUE.sky, 3.2, (t) => { const k = seg(t, CUE.sky, CUE.end); return [wx * 0.72, mix(3.6, 5.0, k), 18, wx * 0.76, 32.5, -32, mix(50, 53, k)]; }]
  ]);

  /* ---------- One moment ---------- */
  const lit = (h, v, name = v) => { h.m.window.emissiveIntensity = 1.5 * v; h.l.intensity = 16 * v; h.m.bulbR.emissiveIntensity = h.m.bulbG.emissiveIntensity = h.m.bulbY.emissiveIntensity = 1.6 * v; h.h.forEach((x) => { x.material.opacity = 0.28 * v; }); h.sign.emissiveIntensity = 0.34 * name; h.m.inside.emissiveIntensity = 1.2 * v; h.m.window.color.setScalar(mix(0.10, 1, clamp(v))); };
  const moment = (t, real = t) => {
    const flying = t > 12.4 && t < CUT, after = t > CUE.out - 0.2;
    if (t > CUE.split + 0.72 && t < CUE.out) return { veil: 0, white: 0, draw: () => inner(cam, t, real) };
    // the houses: he passes, and the lights are gone
    homes.forEach((h, i) => {
      const out = i === o.outs[0] ? CUE.first : i === o.outs[1] ? CUE.second : 0; let v = 1;
      if (out && t > out) { const e = t - out - 0.12; v = e < 0 ? 1 : i === o.outs[1] ? (e < 0.02 ? 0.5 : 0) : e < 0.55 ? (Math.sin(e * 22) > 0 ? 0.7 : 0.1) : 0; }
      if (after) v = i === o.win ? 1.2 : 0.55; if (i === first && t > CUE.butt && t < CUE.butt + 0.6) v *= Math.sin(t * 20) > 0 ? 1 : 0.4; if (i === second && t > CUE.dive && t < CUE.dive + 0.6) v *= Math.sin(t * 20) > 0 ? 1 : 0.4;
      lit(h, v, v); { const q = i === first ? t - CUE.butt : i === second ? t - CUE.dive - 0.15 : -1, b = q > 0 && !after ? Math.exp(-q * 4) * Math.sin(q * 34) : 0; h.g.scale.set(1 + 0.02 * b, 1 - 0.035 * b, 1); }
    });
    // the winner comes out to look
    hero.g.visible = prize.visible = after; if (!after) key.intensity = 0; else { const e = t - CUE.out, h = Math.abs(Math.sin(e * 5)), q = V(HX[o.win], -0.1, HZ[o.win]).addScaledVector(facingOut, 4.4); q.x += 1.9; key.intensity = 22; key.position.copy(q).add(V(-0.6, 2.6, 2.6)); hero.g.position.copy(q); hero.g.position.y += 0.38 * h; hero.g.rotation.set(0, TURN[o.win] + 0.25 * Math.sin(e * 1.7), 0); hero.lids.visible = false; hero.arms.forEach((a, k) => a.rotation.set(-2.6, 0, (k ? -1 : 1) * (0.35 + 0.15 * Math.sin(e * 10)))); hero.legs.forEach((l, k) => { l.rotation.x = -h * (k ? 0.8 : 0.2); }); hero.mouth.scale.set(1.9, 1.5, 1); prize.position.copy(q); prize.position.x += 0.75; prize.position.y += 1.95 + 0.38 * h; prize.position.z += 0.35; prize.rotation.set(0, 0.3 * Math.sin(e * 3), -0.2); }
    const party = after ? 0.5 + 0.5 * Math.sin(t * 9) : 0.6; tb.bulbR.emissiveIntensity = 1 + party * 1.6; tb.bulbY.emissiveIntensity = 2.6 - party * 1.4;
    lamps.forEach((l) => { const v = 1; l.m.emissiveIntensity = 2 * v; l.h.material.opacity = 0.55 * v; });
    // the team
    const lap = t > CUE.out + 1.2, offstage = t > CUE.shut - 0.1 && t < CUE.leave, show = flying && !offstage || lap; sled.visible = show; deer.forEach((d) => { d.g.visible = show; }); reins.forEach((x) => { x.visible = show && !lap; }); lantern.intensity = show ? 14 : 0;
    if (show && !lap) {
      const d = gone(t), landed = seg(t, CUE.touch - 0.1, CUE.touch + 0.1), run = d * 1.05; seat(sled, d, 0, t, landed ? 0 : 0.12 * Math.sin(t * 5)); if (t > CUE.touch) sled.rotation.z += 0;
      deer.forEach((k) => { const ph = run + k.i * 1.3, move = t < CUE.stop ? 1 : 0; seat(k.g, d + k.d, k.z, t, landed ? 0.02 : 0.16 * Math.sin(ph) + 0.1 * Math.sin(t * 5 + 1)); k.front.rotation.z = move * 0.75 * Math.sin(ph); k.back.rotation.z = move * -0.75 * Math.sin(ph + 0.6); });
    } else if (lap) {                                                  // one last time, across the fireworks
      const e = t - CUE.out - 1.2, second_ = false, dir = second_ ? o.lapDir : -o.lapDir, x0 = wx * 0.8 + dir * (-44 + e * 9), alt = mix(15.5, 19.4, seg(t, CUE.sky, CUE.sky + 2.5)) + (second_ ? 1 : 0), y0 = alt + 2.4 * Math.sin(e * 0.55); const place = (g, d, z, hop) => { const x = x0 + dir * d; g.position.set(x, alt + 1.2 * Math.sin((e + d / 9.5) * 0.55) + hop, -19 + z); g.rotation.set(0, dir > 0 ? 0 : Math.PI, 0.13 * Math.cos((e + d / 9.5) * 0.55)); }; void y0;
      place(sled, 0, 0, 0); deer.forEach((k) => { const ph = e * 11 + k.i * 1.3; place(k.g, k.d, k.z, 0.14 * Math.sin(ph)); k.front.rotation.z = 0.75 * Math.sin(ph); k.back.rotation.z = -0.75 * Math.sin(ph + 0.6); });
    }
    sled.updateMatrixWorld(); lantern.position.copy(sled.position); lantern.position.y += 2.6;
    if (show && !lap) reins.forEach((l, s) => { const a = l.geometry.attributes.position; let n = 0; const side = s ? -0.3 : 0.3; A.set(0.6, 1.62, side).applyMatrix4(sled.matrixWorld); for (const i of [s, s + 2]) { deer[i].g.updateMatrixWorld(); B.set(0.62, 1.45, side * 0.6).applyMatrix4(deer[i].g.matrixWorld); a.setXYZ(n++, A.x, A.y, A.z); a.setXYZ(n++, B.x, B.y, B.z); A.copy(B); } while (n < a.count) a.setXYZ(n++, B.x, B.y, B.z); a.needsUpdate = true; });
    // gold dust behind the sleigh
    const each = 0.018, last = Math.floor(t / each); dust.forEach((s, i) => { const n = last - i, b = n * each, age = t - b, life = 1.9; s.visible = show && !lap && b > 12.6 && b < CUE.touch && age < life; if (!s.visible) return; onLine(Math.max(0, gone(b) - 1.6), s.position); s.position.x += (hash(n) - 0.5) * (0.9 + age * 2.2); s.position.y += 0.6 + (hash(n * 3) - 0.5) * 1.2 - age * age * 0.7; s.position.z += (hash(n * 5) - 0.5) * (0.9 + age * 2.2); s.scale.setScalar((0.20 + hash(n * 7) * 0.3) * (1 - age / life) * (t < 15.4 ? 2.6 : 1)); s.material.opacity = 0.9; });
    // the landing, and the end of the snowman
    const hitT = CUE.stop + 0.55, e = t - hitT; man.visible = e < 0 && !(t > CUE.asleep && t < CUE.away + 0.8); { const w = seg(t, CUE.stop + 0.1, hitT); man.rotation.z = 0.09 * Math.sin(t * 34) * w; } clods.forEach((b, i) => { const v = 2 + hash(i * 3) * 4, a = hash(i * 7) * 6.28; b.visible = e > 0 && t < CUT; if (!b.visible) return; const f = Math.min(e, 0.35 + hash(i) * 0.75); b.position.set(MAN.x + way.x * v * f * 0.4 + Math.cos(a) * f * 1.4, Math.max(0, 0.4 + hash(i * 5) * 1.8 + (2.5 + hash(i * 9) * 3) * f - 7 * f * f), MAN.z + Math.sin(a) * v * f * 0.7); b.scale.setScalar(0.14 + hash(i * 11) * 0.3); });
    boom.forEach((s, i) => { const b = i < 26 ? CUE.touch + i * 0.045 : hitT + hash(i) * 0.15, g = t - b, l = 1.5; s.visible = g > 0 && g < l; if (!s.visible) return; if (i < 26) onLine(gone(b), s.position); else s.position.set(MAN.x, 1, MAN.z); const a = hash(i * 3) * 6.28, v = 1 + hash(i * 5) * 2.4; s.position.x += Math.cos(a) * v * g; s.position.z += Math.sin(a) * v * g + 0.4; s.position.y += 0.4 + g * 1.2; s.scale.setScalar(1.1 + g * 2.6); s.material.opacity = 0.6 * Math.pow(1 - g / l, 1.4); });
    // up on the roof: head first and stuck fast, until the leader lends a nose; then the other house, the usual way in
    {
      const on = t > CUE.shut - 0.1 && t < CUE.leave; lid.visible = board.visible = t > CUE.over; lockL.intensity = on ? 9 : 0; const tug = t > CUE.lock + 0.2 && t < CUE.shrug - 0.3 ? Math.sin(t * 34) * (0.5 + 0.5 * Math.sin(t * 5)) : 0; lid.rotation.z = 0.035 * tug; board.rotation.z = 0.07 + 0.06 * tug;
      zees.forEach((z, i) => { const b = CUE.second + 0.5 + i * 0.8, g = t - b, l = 2.6; z.visible = g > 0 && g < l && t < CUE.away + 0.3; if (!z.visible) return; z.position.copy(top(oB, Math.sin(g * 2.4) * 0.4 + g * 0.35, 0.5 + g * 0.95, 0)); z.scale.setScalar(0.9 + g * 0.7); z.material.opacity = Math.min(1, g * 4) * (1 - g / l); });
    }
    const nope = t > CUE.shut - 0.1 && t < CUE.leave, gag = t > CUT && t < CUE.hop, hop = t >= CUE.hop && t < 43.36; legs.forEach((g) => { g.visible = gag || hop || nope; }); coat.visible = hop || nope;
    if (nope) {                                                        // stamp, stamp… and a shrug
      const e = t - CUE.shut, fall = 5 * Math.pow(1 - clamp((e + 0.1) / 0.42), 2), hopA = [0.95, 1.4].reduce((a, k) => a + 0.42 * Math.max(0, Math.sin(clamp((e - k) / 0.36) * Math.PI)), 0), sh_ = 0.10 * (seg(t, CUE.shrug + 0.25, CUE.shrug + 0.45) - seg(t, CUE.shrug + 0.8, CUE.shrug + 1.0)), up = 9 * Math.pow(clamp((t - CUE.leave + 0.3) / 0.3), 2), y = 1.76 + fall + hopA + up;
      coat.scale.set(1, 1, 1); coat.position.copy(top(oA, 0, y + sh_, 0)); coat.rotation.set(0, TURN[oA] + 0.35 * Math.sin(t * 2.2) * (t < CUE.lock ? 1 : 0), 0.14 * (seg(t, CUE.shrug + 0.2, CUE.shrug + 0.5) - seg(t, CUE.shrug + 0.9, CUE.shrug + 1.2)) * o.m); legs.forEach((g, i) => { const k = i ? 1 : -1; g.position.copy(top(oA, k * 0.2, y, 0)); g.rotation.set(0, TURN[oA], 0, 'YXZ'); });
    } else if (gag) {
      const e = t - CUE.butt, kick = 1 - seg(t, 37.5, 37.7) * (1 - seg(t, 38.2, 38.4)), down = e > 0 ? Math.min(3, 26 * e * e) : 0, ooh = 0.12 * Math.max(0, Math.sin((t - CUT) * 5.5)) * kick; legs.forEach((g, i) => { const s = i ? 1 : -1; const thin = 1 - 0.45 * clamp(down / 0.6); g.visible = down < 1.5; g.scale.set(thin, 1, thin); g.position.copy(top(first, s * 0.17 * thin, 0.05 + ooh - down, 0)); g.rotation.set(Math.PI + kick * 0.55 * Math.sin(t * 13 + i * Math.PI), TURN[first], s * (0.12 + 0.10 * Math.sin(t * 9)), 'YXZ'); });
      const d = deer[4], charge = t < 38.35 ? mix(-6.5, -2.75, seg(t, 36.3, 37.6)) - 0.55 * seg(t, 37.85, 38.35) : mix(-3.3, -2.05, Math.pow(seg(t, 38.35, CUE.butt), 2)) - 0.9 * seg(t, CUE.butt + 0.1, CUE.butt + 0.6), ph = t * 7; d.g.visible = true; d.g.position.copy(top(first, charge, -0.50 + 0.10 * Math.sin(t * 3), 0)); d.g.rotation.set(0, TURN[first], -0.28 * (seg(t, 38.3, 38.7) - seg(t, 38.9, 39.3)) + 0.06 * Math.sin(t * 3)); d.front.rotation.z = 0.35 * Math.sin(ph); d.back.rotation.z = -0.35 * Math.sin(ph + 0.6);
    } else if (hop) {
      const e = t - CUE.hop, squeeze = seg(t, 42.05, 42.5), plop = seg(t, 41.15, 41.35), y = mix(1.60, 0.02, plop) + 0.55 * Math.sin(clamp((e - 0.55) / 0.3) * Math.PI) + (plop >= 1 && squeeze <= 0 ? 0.05 * Math.sin(t * 22) : 0) - (t > CUE.dive ? 40 * (t - CUE.dive) * (t - CUE.dive) : 0), stuck = plop * (1 - squeeze); void e;
      coat.position.copy(top(second, 0, Math.max(-6, y), 0)); coat.rotation.set(0, TURN[second], 0.13 * Math.sin(t * 14) * stuck); coat.scale.set(mix(1, 0.34, squeeze), mix(1, 1.18, squeeze), mix(1, 0.34, squeeze)); legs.forEach((g, i) => { const s = i ? 1 : -1; g.visible = plop < 0.05; g.scale.set(1, 1, 1); g.position.copy(top(second, s * 0.2, y, 0)); g.rotation.set(0, TURN[second], 0, 'YXZ'); });
    }
    black.forEach((s, i) => { const early = t < CUT, h = early ? oA : i % 2 ? second : first, b = early ? CUE.shut + (i % 2 ? 1.3 : 1.75) + hash(i) * 0.05 : (h === first ? CUE.butt + 0.12 : CUE.dive + 0.3) + hash(i) * 0.3, g = t - b, l = early ? 0.8 : 1.8; s.visible = g > 0 && g < l && (early ? nope : h === first ? gag : hop); s.material.color.set(early ? 0xe8eefc : 0x3a3644); if (!s.visible) return; const a = hash(i * 3) * 6.28; s.position.copy(top(h, Math.cos(a) * g * 0.8, 0.2 + g * (1.3 + hash(i * 5)), Math.sin(a) * g * 0.6)); s.scale.setScalar(0.5 + g * 1.3); s.material.opacity = 0.75 * (1 - g / l); });
    shows.forEach((s) => { const g = t - s.at; s.p.visible = g > 0 && g < 2.4; s.u.age.value = g; s.u.px.value = 540 / Math.tan(cam.fov * Math.PI / 360); s.flash.material.opacity = g > 0 ? 0.55 * Math.exp(-g * 5) : 0; });
    words.G.visible = t > CUE.gather - 0.3; if (words.G.visible) { words.u.k.value = clamp((t - CUE.gather) / (CUE.words - CUE.gather)); words.u.t.value = t; words.u.px.value = 540 / Math.tan(cam.fov * Math.PI / 360); words.m.material.opacity = seg(t, CUE.words - 0.4, CUE.words + 0.8); words.G.position.set(wx * 0.78, 41.0, -36); words.G.scale.setScalar(1.62); words.G.lookAt(wx * 0.72, 4.8, 18); }
    // light and camera
    let bursts = 0; shows.forEach((s) => { const g = t - s.at; if (g > 0) bursts += Math.exp(-g * 4); }); const dim = 1; hemi.intensity = 0.78 * dim + 0.35 * Math.min(1.5, bursts); sun.intensity = 1.3 * dim; S.environmentIntensity = 0.55 * dim;
    const c = film(t), fast = (t > CUE.shut - 0.1 && t < CUE.leave || t > CUE.asleep && t < CUE.away ? 0 : 1) * seg(t, 16.4, 17.2) * (1 - seg(t, 31.7, 32.5)); rattle(c, real, 0.02 * fast + 0.10 * Math.exp(-Math.abs(t - CUE.over) * 5) + 0.05 * (t > CUE.touch ? Math.exp(-(t - CUE.touch) * 1.8) : 0) + 0.004); aim(cam, c, look); heaven.position.copy(cam.position); sun.follow(cam, look, V(20, 32, 22), 22);
    if (fast > 0) { onLine(gone(t), p); onLine(gone(t) + 1, q); vel.copy(q).sub(p).multiplyScalar(-1.5); } wind.set(-t * 0.5, 0, 0); air(cam, t, wind, 0.8 * mix(0.5, 1, dim), vel, 0.4 * fast);
    const v = { veil: 1 - seg(t, 0.1, 1.4), white: 0 }; if (t > CUE.split && t < CUE.out) v.draw = () => { renderer.render(S, cam); inner(cam, t, real); }; else if (t >= CUE.out) v.white = 0.9 * (1 - seg(t, CUE.out, CUE.out + 0.5)); return v;
  };
  return { S, sun, moment };
}

const film = scene({
  sound: 'film/santa.m4a', edit: EDL, titled: [0.4, 2.3], warm: [3, 7, 11.5, 16, 20, 23, 26.5, 29, 31, 35, 45, 49, 57, 61, 68], white: '#fff1cf',
  // one outer chimney is locked and the other house has gone to bed; the last two stand side by side. Who lives where, which way he flies and which roof he tries first are all by lot.
  plan(o) {
    const R = XMAS.random.randomInt, w = 1 + R(2), names = []; names[w] = o.winner; names[3 - w] = o.order[2]; const phone = !o.prize || /phone/i.test(o.prize); const m = R(2) ? 1 : -1, outs = m > 0 ? [3, 0] : [0, 3]; names[outs[0]] = o.order[0]; names[outs[1]] = o.order[1];
    return { names, winner: o.winner, winnerSide: w - 1, phone, win: w, outs, m, side: R(2) ? 1 : -1, lapDir: R(2) ? 1 : -1 };
  },
  build,
  cues: (p, o) => [...[3.3, 4.2, 5.0, 5.8].map((at, i) => [at - 0.2, () => o.sp('lit', { name: p.names[3 - i] })]), [12.4, () => o.sp('lit', { name: null })],
    [CUE.first + 0.8, () => { o.sp('burst', { name: p.names[p.outs[0]] }); o.status(3, 'houses left'); }], [CUE.second + 0.8, () => { o.sp('burst', { name: p.names[p.outs[1]] }); o.status(2, 'Final two'); }],
    [CUE.full + 0.1, () => { o.sp('burst', { name: o.order[2] }); o.status(1, '1st prize winner!'); }]]
});
export const { load, play, stop, ready, current } = film;
