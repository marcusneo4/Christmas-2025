/* The 3rd prize: four marbles race down a wooden track through the living room on Christmas Eve.
   Played live in 3D (see stage3d.js). The draw is already decided; the race only reveals it. */
import { T, V, clamp, ss, seg, mix, hash, curve, path, shots, toy, own, letter, FONT, canvasTex, halos, reflections, moonlight, sprites, aim, rattle, scene } from './stage3d.js?v=2027j';

/* ---------- When things happen (seconds) ---------- */
export const CUE = { names: [3.6, 5.0, 6.4, 7.8], red1: 9.5, red2: 10.1, go: 10.8, tree: 13.7, ramp: 19.3, jump: 20.4, splash: 21.75, land: 22.0, sofa: 25.6, swat: 27.2, turn: 31.2, slow: 36.2, line: 42.6, board: 44.2, end: 51.0 };
const R = 0.17, COL = [0xe0252f, 0x17a35c, 0x2f74ff, 0xffb31a];

/* ---------- The track ---------- */
const TREE = V(-7, 0, -4), MUG = V(3.45, 1.09, 0.82), CAT = V(3.1, 1.42, 7.1);
const pts = [[10.9, 8.05, -7.9], [9.4, 7.97, -7.9], [7.4, 7.62, -7.75], [4.6, 7.3, -7.3], [1.5, 7.0, -7.15], [-1.6, 6.8, -7.1], [-4.4, 6.62, -6.4]];
for (let i = 0; i <= 34; i++) { const k = i / 34, y = mix(6.5, 3.45, k), r = 3.35 * (1 - (y - 1) / 7.3) + 1.15, a = (-62 - 928 * k) * Math.PI / 180; pts.push([TREE.x + Math.cos(a) * r, y, TREE.z + Math.sin(a) * r]); }
const JUMP0 = pts.push([-3.6, 3.22, -0.55], [-1.3, 2.98, -0.1], [0.5, 3.04, 0.3]) - 1;
pts.push([2.3, 3.36, 0.55], [4.3, 3.02, 0.85]);
const JUMP1 = pts.push([6.1, 2.38, 1.1]) - 1;
pts.push([8.0, 2.18, 1.55], [9.7, 2.08, 2.7], [9.9, 1.98, 4.2], [8.3, 1.9, 5.05], [5.4, 1.8, 5.05], [2, 1.68, 5.05], [-2.2, 1.52, 5.1], [-6, 1.38, 5.2], [-9.0, 1.22, 4.7], [-10.3, 1.04, 3.1], [-9.4, 0.84, 1.7], [-7.0, 0.62, 1.7], [-4.2, 0.46, 2.3], [-1, 0.38, 2.75], [1.2, 0.36, 2.85], [2.9, 0.36, 2.9]);
const line = new T.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), N = 2600, P = [], L = [0];
for (let i = 0; i <= N; i++) { P.push(line.getPoint(i / N)); if (i) L.push(L[i - 1] + P[i].distanceTo(P[i - 1])); }
const uOf = (s) => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] > s) b = m; else a = m; } return a + (s - L[a]) / (L[b] - L[a] || 1); };
const pos = (s, out = V()) => { const u = clamp(uOf(clamp(s, 0, L[N] - 0.001)), 0, N - 0.001), i = Math.floor(u); return out.copy(P[i]).lerp(P[i + 1], u - i); };
const sAt = (k) => L[Math.round(k / (pts.length - 1) * N)];
const nearest = (x, z, from) => { let b = 1e9, s = 0; for (let i = 0; i <= N; i++) if (L[i] > from) { const d = Math.hypot(P[i].x - x, P[i].z - z); if (d < b) { b = d; s = L[i]; } } return s; };
/* The frame of the track at s: forward, sideways (leaning into bends) and up. */
function frame(s) {
  const a = pos(s - 0.12), b = pos(s + 0.12), f = b.sub(a).normalize(), c = pos(s - 0.9), d = pos(s), e = pos(s + 0.9);
  const bend = ((e.x - d.x) * (d.z - c.z) - (e.z - d.z) * (d.x - c.x)) / 0.73, side = V(-f.z, 0, f.x).normalize(), up = V().crossVectors(side, f).normalize(), r = clamp(bend * 1.0, -0.42, 0.42);
  return { f, up: up.clone().multiplyScalar(Math.cos(r)).addScaledVector(side, Math.sin(r)), side: side.clone().multiplyScalar(Math.cos(r)).addScaledVector(up, -Math.sin(r)), p: d };
}
const S0 = 1.15, sTree = sAt(7), sRamp = sAt(JUMP0 - 2), sJump = sAt(JUMP0), sLand = sAt(JUMP1), sCat = nearest(CAT.x, 5.05, sLand), sTurn = nearest(-9.4, 1.7, sCat), sLine = nearest(0.9, 2.85, sTurn), sStop = L[N] - 0.35;
const wide = (s) => mix(1.02, 0.50, ss((s - 1.6) / 2.6));       // half the width: a broad start that narrows to two abreast

/* Where the race is at each moment (slow motion is simply built in), and who leads by how much. */
const lead = curve([[0, S0], [CUE.go, S0], [CUE.go + 0.9, S0 + 2.0], [CUE.tree, sTree], [CUE.ramp, sRamp], [CUE.jump, sJump], [CUE.land, sLand], [23.6, sLand + 6], [CUE.sofa, sCat - 4.6], [CUE.swat, sCat], [CUE.turn, sTurn], [34.6, sLine - 4.4], [CUE.slow, sLine - 2.0], [39.4, sLine - 0.72], [41.2, sLine - 0.24], [CUE.line, sLine], [43.3, sLine + 0.5], [44.8, sStop], [60, sStop]]);
function race(plan) {
  const g = CUE.go, f = plan.flip;
  // the last two change places all the way down; which one starts in front is a coin toss
  const duel = curve([[0, 0], [g, 0], [12.4, 0.62 * f], [14.6, -0.5 * f], [17.2, 0.58 * f], [19.6, -0.42 * f], [22.6, 0.5 * f], [25.4, -0.55 * f], [27.2, -0.5 * f], [28.8, 0.30 * f], [30.2, -0.28 * f], [31.6, 0.26 * f], [32.9, -0.24 * f], [34.1, 0.22 * f], [35.4, -0.18 * f], [36.8, 0.12 * f], [38.3, -0.11 * f], [39.6, 0.07 * f], [41.0, -0.10], [42.0, -0.02], [CUE.line, 0.11], [43.4, 0.24], [60, 0.24]]);
  const back = plan.back, da = curve([[0, 0], [g, 0], [12.6, -0.7], [15, 0.9], [17.6, -0.9], [CUE.jump, -0.75]]), db = curve([[0, 0], [g, 0], [12.6, 0.1], [15, -1.0], [18, 0.95], [CUE.jump, 0.95], [23, -0.9], [CUE.swat, -0.05]]);
  const off = [(t) => duel(t) / 2 + 0.12 * seg(t, 41, CUE.line), (t) => -duel(t) / 2 + 0.12 * seg(t, 41, CUE.line), da, db];           // winner, runner-up, first out, second out
  const lane = [0.20, -0.20, -0.20, 0.20], tail = [0.0, 0.0, 0, 0];
  const dt = 1 / 60, M = Math.ceil((CUE.end + 3) / dt), runs = off.map(() => ({ p: [], q: [], up: [] })), lat = plan.start.map((k) => (k - 1.5) * 0.48), q = off.map((_, i) => new T.Quaternion().setFromEuler(new T.Euler(i, i * 2, 0))), ax = V(), dq = new T.Quaternion(), prev = off.map(() => V());
  const flyA = [pos(lead(CUE.jump) + da(CUE.jump)), V(MUG.x - 0.1, MUG.y + 0.98, MUG.z)], flyB = [null, V(6.6, R + 0.03, 3.5), V(8.9, R + 0.03, 2.6)];
  for (let n = 0; n <= M; n++) {
    const t = n * dt, s = off.map((o, i) => lead(t) + o(t) - tail[i]);
    const on = (i) => i < 2 || (i === 2 ? t < CUE.jump : t < CUE.swat);
    for (let i = 0; i < 4; i++) if (on(i)) {
      let want = mix((plan.start[i] - 1.5) * 0.48, lane[i], ss((s[i] - S0 - 0.3) / 2.2));
      for (let j = 0; j < 4; j++) if (j !== i && on(j)) { const ds = Math.abs(s[i] - s[j]); if (ds < 0.42 && s[i] > S0 + 1.8 && Math.abs(lane[i] - lane[j]) < 0.1) want += (i < j ? 1 : -1) * 0.13; }
      lat[i] += (want - lat[i]) * 0.10;
    }
    for (let i = 0; i < 4; i++) {
      let p, up = V(0, 1, 0);
      if (on(i)) { const F = frame(s[i]); up = F.up; p = F.p.addScaledVector(F.side, lat[i]).addScaledVector(F.up, R + 0.02); if (i === 3) flyB[0] = p.clone(); }
      else if (i === 2) { const k = clamp((t - CUE.jump) / (CUE.splash - CUE.jump)), a = flyA[0]; p = a.clone().lerp(flyA[1], k); p.y = mix(a.y + R, flyA[1].y, k) + 1.5 * k * (1 - k); if (t > CUE.splash) { const e = t - CUE.splash; p.y = MUG.y + 0.90 - 0.55 * Math.sin(Math.min(1, e * 1.6) * Math.PI) + 0.03 * Math.sin(t * 3); } }
      else { const e = t - CUE.swat, T1 = 1.15, a = flyB[0]; if (e < T1) { const k = e / T1; p = a.clone().lerp(flyB[1], k); p.y = mix(a.y, flyB[1].y, k) + 3.4 * k * (1 - k); } else { const k = 1 - Math.pow(1 - clamp((e - T1) / 2.6), 2.2); p = flyB[1].clone().lerp(flyB[2], k); p.y += 0.5 * Math.abs(Math.sin(Math.min(1, (e - T1) / 0.8) * Math.PI * 2)) * (1 - Math.min(1, (e - T1) / 0.8)); } }
      if (n) { const v = p.clone().sub(prev[i]), d = v.length(); if (d > 1e-5) { ax.crossVectors(up, v).normalize(); q[i].premultiply(dq.setFromAxisAngle(ax, d / R)); } }
      prev[i].copy(p); runs[i].p.push(p); runs[i].q.push(q[i].clone());
    }
  }
  return (i, t, m) => { const u = clamp(t / dt, 0, M - 1), k = Math.floor(u); m.position.copy(runs[i].p[k]).lerp(runs[i].p[k + 1], u - k); m.quaternion.copy(runs[i].q[k]).slerp(runs[i].q[k + 1], u - k); };
}

/* ---------- Building the room ---------- */
function plank(w, h, base, lines, seams) { return canvasTex(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < lines; i++) { g.strokeStyle = `rgba(${hash(i) < 0.5 ? '40,18,4' : '255,214,160'},${0.04 + hash(i * 3) * 0.09})`; g.lineWidth = 0.6 + hash(i * 7) * 2; const y = hash(i * 1.7) * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (hash(i * 5) - 0.5) * 16, w * 0.7, y + (hash(i * 9) - 0.5) * 16, w, y); g.stroke(); } if (seams) { g.strokeStyle = 'rgba(20,8,2,.55)'; g.lineWidth = 3; for (let k = 0; k < seams; k++) { const y = k * h / seams; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); const x = hash(k * 4.4) * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h / seams); g.stroke(); } } }); }
/* Sweep a flat outline along a stretch of the track. */
function sweep(s0, s1, outline, mat, step = 0.16) {
  const n = Math.max(2, Math.ceil((s1 - s0) / step)), p = [], uv = [], ix = [], K = outline(0).length;
  for (let i = 0; i <= n; i++) { const s = mix(s0, s1, i / n), F = frame(s); outline(s).forEach(([a, b], k) => { const v = F.p.clone().addScaledVector(F.side, a).addScaledVector(F.up, b); p.push(v.x, v.y, v.z); uv.push(s * 0.25, k / K); }); }
  for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K; ix.push(a, b, a + K, b, b + K, a + K); }
  for (const e of [0, n]) for (let k = 1; k < K - 1; k++) ix.push(e * K, e * K + (e ? k : k + 1), e * K + (e ? k + 1 : k));
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
function build(o, renderer, cam) {
  const S = new T.Scene(), W = { S }, halo = halos(); S.background = new T.Color(0x1a0f0c); S.fog = new T.FogExp2(0x1c100c, 0.006);
  reflections(S, renderer, 0x3a2418, [[-8, 7, 6, 0xffd9a0, 6], [9, 8, 3, 0xffc890, 4], [0, 12, -5, 0xfff0d8, 5], [-11, 3, -8, 0xff9a4a, 3]], 0.75);
  W.hemi = new T.HemisphereLight(0xfff0e0, 0x5a4438, 1.0); S.add(W.hemi);
  const sun = W.sun = moonlight(S, 0xfff0dc, 1.6, 15);
  // floor, walls, rug
  const floor = plank(1024, 1024, '#9a6a44', 260, 8); floor.wrapS = floor.wrapT = T.RepeatWrapping; floor.repeat.set(3, 2.4);
  const box = (w, h, d, mat, x, y, z, cast = false) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; S.add(m); return m; };
  box(26, 0.3, 19.4, new T.MeshStandardMaterial({ map: floor, roughness: 0.5 }), 0, -0.15, 0);
  const paper = canvasTex(256, 256, (g) => { g.fillStyle = '#4a7482'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { g.fillStyle = '#537f8e'; g.fillRect(i * 64, 0, 32, 256); } g.fillStyle = 'rgba(240,206,130,.30)'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 64 + 16, y * 64 + (x % 2) * 32 + 16, 3.4, 0, 7); g.fill(); } }); paper.wrapS = paper.wrapT = T.RepeatWrapping;
  const wall = (rx) => { const t = paper.clone(); t.repeat.set(rx, 4); t.needsUpdate = true; return new T.MeshStandardMaterial({ map: t, roughness: 0.95 }); }, trim = new T.MeshStandardMaterial({ color: 0xf1e2c4, roughness: 0.7 }), dark = new T.MeshStandardMaterial({ color: 0x4a2c1c, roughness: 0.8 });
  box(26, 11, 0.3, wall(9), 0, 5.5, -9.4); box(26, 11, 0.3, wall(9), 0, 5.5, 9.4); box(0.3, 11, 19, wall(7), -12.8, 5.5, 0); box(0.3, 11, 19, wall(7), 12.8, 5.5, 0); box(26, 0.3, 19, new T.MeshStandardMaterial({ color: 0xcbb48c, roughness: 1 }), 0, 11.1, 0);
  for (const [w, d, x, z] of [[26, 0.12, 0, -9.2], [26, 0.12, 0, 9.2], [0.12, 19, -12.6, 0], [0.12, 19, 12.6, 0]]) { box(w, 0.5, d, trim, x, 0.25, z); box(w, 0.16, d, trim, x, 2.9, z); }
  for (let x = -10; x <= 10; x += 5) box(0.5, 0.45, 19, dark, x, 10.75, 0);
  const rug = canvasTex(1024, 700, (g, w, h) => { g.fillStyle = '#8f1d2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0ddb2'; g.lineWidth = 14; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 5; g.strokeRect(62, 62, w - 124, h - 124); g.fillStyle = '#f0ddb2'; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const x = 130 + i * 96, y = 130 + j * 110; g.save(); g.translate(x, y); for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.fillRect(-2.5, 0, 5, 24); g.fillRect(-9, 13, 18, 4); } g.restore(); } });
  const rm = new T.Mesh(new T.BoxGeometry(15, 0.06, 8), [trim, trim, new T.MeshStandardMaterial({ map: rug, roughness: 1 }), trim, trim, trim]); rm.position.set(1.5, 0.03, 2); rm.receiveShadow = true; S.add(rm);
  // furniture
  const add = (...a) => { const m = toy(...a); S.add(m); return m; };
  const fp = add('fireplace', 2, 0, -8.5); W.flames = [0, 1, 2, 3].map((i) => { const f = toy('flame_' + i); f.position.set(2 + [-0.45, 0.1, 0.55, 0.05][i], 0.45, -8.5 + [0.2, 0.2, 0.2, 0.5][i]); f.traverse((m) => { m.castShadow = false; if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(0); m.material.emissiveIntensity = 1.0; } }); S.add(f); return f; });
  own(fp, 'bulbR', 'bulbG', 'bulbY'); W.fire = new T.PointLight(0xff9448, 22, 13, 1.5); W.fire.position.set(2, 1.5, -6.9); S.add(W.fire); W.fireH = halo(0xff8a30, 6, S, 2, 1.3, -7.4, 0.5);
  add('bookcase', 9.9, 0, -8.35, 0, 1.03); add('sofa', 0.6, 0, 7.75, Math.PI); add('table', 3.45, 0, 0.8); add('window', -11, 5.2, 9.1, Math.PI).position.x = -8.6; add('window', 12.55, 5.2, 1.5, -Math.PI / 2);
  const tree = add('bigtree', TREE.x, 0, TREE.z); const tb = own(tree, 'bulbR', 'bulbY'); tb.bulbR.emissiveIntensity = tb.bulbY.emissiveIntensity = 2.2; W.tb = tb; W.star = halo(0xffd070, 4.5, S, TREE.x, 9.15, TREE.z, 0.8);
  const tl = new T.PointLight(0xffcf90, 16, 14, 1.4); tl.position.set(TREE.x + 4.5, 8.2, TREE.z + 4.5); S.add(tl);
  for (let i = 0; i < 26; i++) { const k = i / 26, y = 1.3 + k * 7, r = 3.3 * (1 - (y - 1) / 7.3) + 0.35, a = i * 2.4; halo(i % 3 ? 0xffb050 : 0xff5040, 0.7, S, TREE.x + Math.cos(a) * r, y, TREE.z + Math.sin(a) * r, 0.35); }
  [['giftA', -3.4, -3.6, 0.3, 1.2], ['giftB', -4.3, -1.8, -0.4, 1.1], ['giftC', -10.9, -1.2, 0.5, 1.2], ['giftB', -11.3, -7.6, 1.3, 1], ['giftA', -2.9, -6.6, 0.8, 1], ['giftC', -2.0, -5.0, 0.2, 0.9], ['giftB', 10.6, 2.0, 0.5, 1.1], ['giftA', 11, 0.2, 0.2, 1]].forEach(([n, x, z, r, s]) => add(n, x, 0, z, r, s));
  W.mug = add('mug', MUG.x, MUG.y, MUG.z, 0.5); W.cocoa = toy('cocoa', MUG.x, MUG.y + 0.86, MUG.z); S.add(W.cocoa); W.mallows = W.cocoa.getObjectByName('mallows');
  // the cat
  const cat = W.cat = add('cat', CAT.x, CAT.y, CAT.z, Math.PI, 1.0); W.catHead = cat.getObjectByName('cat_head'); W.catEyes = cat.getObjectByName('cat_eyes'); W.catLids = cat.getObjectByName('cat_lids'); W.paw = cat.getObjectByName('cat_paw'); W.paw0 = W.paw.position.clone();
  // the track itself: a trough of light wood with painted edges, and pillars under it
  const grain = plank(512, 256, '#deb482', 90); grain.wrapS = grain.wrapT = T.RepeatWrapping; const wood = new T.MeshStandardMaterial({ map: grain, roughness: 0.5, side: T.DoubleSide }), paint = new T.MeshStandardMaterial({ color: 0xc01f2c, roughness: 0.4, side: T.DoubleSide });
  const trough = (s) => { const w = wide(s); return [[-w, -0.13], [-w, 0.13], [-w + 0.07, 0.13], [-w + 0.09, 0.02], [w - 0.09, 0.02], [w - 0.07, 0.13], [w, 0.13], [w, -0.13]]; }, edge = (k) => (s) => { const w = wide(s) * k, d = 0.05; return [[w - d, 0.12], [w - d, 0.175], [w + d, 0.175], [w + d, 0.12]]; };
  for (const [a, b] of [[0.02, sJump + 0.05], [sLand - 0.35, L[N] - 0.02]]) { S.add(sweep(a, b, trough, wood)); for (const k of [-0.95, 0.95]) S.add(sweep(a, b, edge(k), paint)); }
  const post = new T.MeshStandardMaterial({ color: 0x8a5630, roughness: 0.7 }), cy = new T.CylinderGeometry(0.065, 0.085, 1, 12);
  for (let s = 4; s < L[N] - 1; s += 2.6) { if (s > sJump - 0.4 && s < sLand - 0.1) continue; const p = pos(s), over = Math.abs(p.x - 3.45) < 2.4 && Math.abs(p.z - 0.8) < 1.5 ? 1.09 : p.z < -7.9 && p.x > 7.9 ? 99 : 0, sofa = Math.abs(p.x - 0.6) < 4.2 && p.z > 6.2; let clear = !sofa && over < 9; for (let q = 0; q < L[N] && clear; q += 0.35) { const r = pos(q); if (r.y < p.y - 0.5 && Math.hypot(r.x - p.x, r.z - p.z) < 0.68) clear = false; } if (!clear) continue; const h = p.y - 0.13 - over, m = new T.Mesh(cy, post); m.scale.set(1, h, 1); m.position.set(p.x, over + h / 2, p.z); m.castShadow = m.receiveShadow = true; S.add(m); }
  // start and finish
  const gs = frame(0.55), gate = add('gate', gs.p.x, gs.p.y, gs.p.z, -Math.PI / 2, 1); W.lights = [-0.5, 0, 0.5].map((x, i) => { const h = halo(i < 2 ? 0xff3a2a : 0x40ff80, 1.1, gate, x, 1.95, 0.24, 0), b = new T.Mesh(new T.SphereGeometry(0.12, 20, 14), new T.MeshStandardMaterial({ color: 0x1a1a22, emissive: i < 2 ? 0xff3020 : 0x30ff70, emissiveIntensity: 0, roughness: 0.3 })); b.position.set(x, 1.95, 0.14); gate.add(b); return [h, b.material]; });
  const bar = W.bar = new T.Mesh(new T.BoxGeometry(0.05, 0.07, 1.86), paint); const bf = frame(S0 + 0.26); bar.position.copy(bf.p).y += 0.06; bar.castShadow = true; S.add(bar);
  const ff = frame(sLine), arch = add('arch', ff.p.x, ff.p.y - 0.15, ff.p.z, Math.atan2(ff.f.x, ff.f.z), 1); W.archLight = new T.PointLight(0xffd890, 0, 7, 1.4); W.archLight.position.set(0, 2.6, 1.6); arch.add(W.archLight);
  const text = (draw) => { const m = new T.MeshStandardMaterial({ map: canvasTex(1024, 268, draw), roughness: 0.75, emissive: 0xffffff, emissiveIntensity: 0.12, transparent: true }); m.emissiveMap = m.map; const p = new T.Mesh(new T.PlaneGeometry(2.62, 0.685), m); p.position.set(0, 2.32, 0.15); arch.add(p); return m; };
  W.finish = text((g, w, h) => { g.fillStyle = '#f6e7c4'; g.fillRect(0, 0, w, h); for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) if ((x + y) % 2) { g.fillStyle = '#2a1206'; g.fillRect(x * 64, y * 26, 64, 26); g.fillRect(x * 64, h - 52 + y * 26, 64, 26); } letter(g, 'FINISH', w, h, 140); });
  W.board = text((g, w, h) => { g.fillStyle = '#f6e7c4'; g.fillRect(0, 0, w, h); letter(g, o.names[0], w, h, 210); }); W.board.opacity = 0; W.board.polygonOffset = true; W.board.polygonOffsetFactor = -2;
  const chk = new T.Mesh(new T.PlaneGeometry(0.9, 0.24), new T.MeshStandardMaterial({ map: canvasTex(256, 64, (g) => { for (let x = 0; x < 8; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#1c120c' : '#fff6e2'; g.fillRect(x * 32, y * 32, 32, 32); } }), roughness: 0.7 })); chk.rotation.x = -Math.PI / 2; chk.position.set(0, 0.176, 0); chk.receiveShadow = true; arch.add(chk);
  W.winH = halo(0xffe0a0, 1.5, S, 0, 0, 0, 0);
  new T.TextureLoader().load('photos/soon-122.jpg', (t) => { t.colorSpace = T.SRGBColorSpace; t.repeat.set(1, 0.55); t.offset.set(0, 0.15); const r = t.image.width / (t.image.height * 0.55), w = 2.2, h = w / r, f = 1; const fr = new T.Mesh(new T.BoxGeometry(w * f + 0.26, h * f + 0.26, 0.1), new T.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.35, metalness: 0.5 })); fr.position.set(2, 5.85, -8.08); fr.castShadow = true; const pic = new T.Mesh(new T.PlaneGeometry(w * f, h * f), new T.MeshStandardMaterial({ map: t, roughness: 0.6 })); pic.position.z = 0.056; fr.add(pic); S.add(fr); });
  const bell = W.bell = add('bell', 0, 0, 0, 0, 1.25); arch.add(bell); bell.position.set(0, 1.84, 0); W.stars = sprites(S, 90, 0xffd27a, { glow: true });
  // the marbles, each with its name riding above it
  W.run = race(o); W.marbles = o.names.map((name, i) => {
    const c = new T.Color(COL[o.colour[i]]), css = '#' + c.getHexString(), tex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = css; g.fillRect(0, 0, w, h); for (let k = 0; k < 5; k++) { g.strokeStyle = k % 2 ? 'rgba(255,255,255,.92)' : 'rgba(0,0,0,.28)'; g.lineWidth = k % 2 ? 22 : 12; g.beginPath(); for (let x = 0; x <= w; x += 8) { const y = h * (0.12 + k * 0.19) + Math.sin(x / w * Math.PI * 4 + k) * 24; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); } });
    const m = new T.Mesh(new T.SphereGeometry(R, 40, 28), new T.MeshStandardMaterial({ map: tex, roughness: 0.06, metalness: 0.05, envMapIntensity: 1.6 })); m.castShadow = m.receiveShadow = true; S.add(m);
    const tag = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(1024, 300, (g, w) => { g.fillStyle = css; g.beginPath(); g.roundRect(6, 6, w - 12, 236, 60); g.fill(); g.beginPath(); g.moveTo(w / 2 - 44, 236); g.lineTo(w / 2, 294); g.lineTo(w / 2 + 44, 236); g.fill(); g.fillStyle = '#fff4d8'; g.beginPath(); g.roundRect(26, 26, w - 52, 196, 44); g.fill(); letter(g, name, w - 40, 248, 176); g.setTransform(1, 0, 0, 1, 0, 0); }), transparent: true, depthWrite: false, fog: false, toneMapped: false })); S.add(tag);
    return { m, tag };
  });
  W.drops = Array.from({ length: 34 }, () => { const d = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshStandardMaterial({ color: 0x5a2f1a, roughness: 0.3 })); d.visible = false; d.castShadow = true; S.add(d); return d; });

  /* ---------- One moment ---------- */
  const look = V(), a = V(), b = V(), h = V(), beh = (t, d) => pos(lead(t) - d, a), at = (t, d = 0) => pos(lead(t) + d, b);
  const names = CUE.names, line0 = frame(S0).p, laneZ = (k) => line0.z + (k - 1.5) * -0.48;     // seen from the front, left to right
  const across = curve([[0, laneZ(0)], ...names.flatMap((n, i) => [[n, laneZ(i) - 0.02], [n + 0.95, laneZ(i) + 0.02]])].sort((p, q) => p[0] - q[0]));
  const close = (t, i, d) => { const m = W.marbles[i].m.position, F = frame(clamp(lead(t), 0, L[N] - 1)); return [m.x + F.side.x * d + F.f.x * 0.35, m.y + 0.26, m.z + F.side.z * d + F.f.z * 0.35, m.x + F.f.x * 0.1, m.y + 0.15, m.z + F.f.z * 0.1, 36]; };
  const film = shots([
    [0, 0, (t) => { const k = seg(t, 0, 3.6); return [mix(7.5, 5.2, k), mix(4.6, 8.4, k), mix(6.4, -2.6, k), mix(-7, 6, k), mix(3.4, 7.6, k), mix(-5, -8, k), mix(52, 40, k)]; }],
    [2.3, 1.3, (t) => [line0.x - 2.25, line0.y + 0.52, across(t), line0.x, line0.y + 0.33, across(t), 30]],
    [8.8, 0.7, (t) => [line0.x - 4.3 + seg(t, 9, 10.8) * 0.5, line0.y + 0.95, line0.z + 1.4, line0.x + 0.3, line0.y + 0.75, line0.z, 40]],
    [CUE.go + 0.1, 1.0, (t) => { const p = at(t, 0.5); return [p.x - 1.7, p.y + 0.85, p.z + 3.0, p.x + 0.1, p.y + 0.15, p.z, 48]; }],
    [13.2, 1.1, (t) => { const y = at(t).y, k = seg(t, 13.5, 19), g = mix(-0.35, 1.25, k); return [TREE.x + 6.0 * Math.cos(g), Math.min(10.3, y + 4.4), TREE.z + 6.0 * Math.sin(g), TREE.x + 0.5, y - 0.5, TREE.z + 0.5, 52]; }],
    [18.7, 0.8, (t) => { const p = beh(Math.min(t, CUE.jump), 2.3), q = at(Math.min(t, CUE.jump), 1.6); return [p.x, p.y + 0.95, p.z + 0.75, q.x, q.y + 0.1, q.z, 58]; }],
    [20.05, 0.45, (t) => { const k = seg(t, 20.2, 21.9); return [mix(3.2, 3.9, k), mix(2.9, 2.95, k), mix(5.3, 4.5, k), mix(2.2, 3.7, k), mix(3.15, 2.5, k), 0.8, mix(46, 40, k)]; }],
    [21.55, 0.5, (t) => { const k = seg(t, 21.7, 23.4); return [mix(4.2, 4.0, k), mix(3.5, 3.35, k), mix(3.3, 2.9, k), MUG.x, MUG.y + 0.95, MUG.z, mix(40, 34, k)]; }],
    [23.5, 0.9, (t) => { const p = at(t, 0.3); return [mix(7.8, 6.0, seg(t, 23.9, 25.6)), 2.9, 3.0, p.x, p.y + 0.1, p.z, 54]; }],
    [25.5, 0.9, (t) => { const k = seg(t, 25.8, 27.6), p = at(t, 0); return [mix(2.6, 2.3, k), mix(2.75, 2.5, k), 2.35, mix(p.x, CAT.x - 0.2, seg(t, 25.9, 26.8)), mix(1.95, 2.0, k), 5.9, mix(50, 44, k)]; }],
    [27.75, 0.45, (t) => { W.marbles[3].m.getWorldPosition(h); return [5.4, 1.25, 4.4, h.x, h.y + 0.1, h.z, 50]; }],
    // the last two, side by side, cut like a racing film
    [28.95, 0.5, (t) => { const p = at(t, 2.5).clone(), q = at(t, 0); return [p.x, p.y + 0.36, p.z, q.x, q.y + 0.46, q.z, 44]; }],
    [30.05, 0, (t) => { const p = at(t, 0.2); return [mix(-6.6, -7.4, seg(t, 30.05, 32.2)), 2.7, 3.3, p.x, p.y + 0.1, p.z, 46]; }],
    [32.2, 0, (t) => { const p = beh(t, 1.45), q = at(t, 1.6); return [p.x, p.y + 0.50, p.z, q.x, q.y + 0.12, q.z, 66]; }],
    [33.3, 0, (t) => close(t, 0, 1.45)], [34.25, 0, (t) => close(t, 1, -1.45)],
    [35.2, 0, (t) => { const p = at(t, 0.35); return [p.x + 0.5, p.y + 3.1, p.z + 0.5, p.x, p.y, p.z, 38]; }],
    // slow motion
    [CUE.slow, 0, (t) => { const k = seg(t, CUE.slow, 38.9), e = pos(sLine, h), q = at(t, 0.1); return [e.x + mix(1.5, 0.85, k), e.y + mix(0.30, 0.34, k), e.z + mix(0.28, -0.1, k), q.x, e.y + 0.21, q.z, 34]; }],
    [38.8, 0, (t) => { const k = seg(t, 38.8, 40.6), q = at(t, 0.06); return [q.x + mix(0.55, 0.15, k), q.y + 0.42, q.z + 1.5, q.x, q.y + 0.36, q.z, mix(34, 31, k)]; }],
    [40.5, 0, (t) => { const e = pos(sLine, h), k = seg(t, 40.5, CUE.line); return [e.x + 0.06, e.y + mix(1.45, 1.2, k), e.z + 0.62, e.x - 0.10, e.y + 0.1, e.z - 0.02, 44]; }],
    [CUE.line + 0.8, 1.1, (t) => { const k = seg(t, CUE.line + 0.8, 50); return [mix(5.6, 6.9, k), mix(1.5, 1.8, k), mix(3.7, 4.0, k), mix(1.6, 1.3, k), mix(1.38, 1.45, k), 2.88, mix(38, 40, k)]; }]
  ]);
  const moment = (t) => {
    W.marbles.forEach(({ m, tag }, i) => {
      W.run(i, t, m); if (i === 0 && t > CUE.board + 0.3) m.position.y += 0.34 * Math.abs(Math.sin((t - CUE.board - 0.3) * 5.2)) * Math.exp(-(t - CUE.board - 0.3) * 0.28);
      const d = clamp(m.position.distanceTo(cam.position), 1.4, 9), start = 1 - seg(t, 8.9, 9.5), near = clamp(1.6 - Math.abs(m.position.z - across(t)) / 0.24), s = mix(0.165 * d * cam.fov / 44 * (1 - 0.28 * seg(t, 28.9, 29.4)), 1.06 * ss(near), start) * (i === 2 && t > CUE.splash ? 1 - seg(t, 23.2, 23.7) : i === 3 && t > 28.8 ? 1 - seg(t, 28.8, 29.3) : 1) * (1 - (i === 0 ? seg(t, CUE.board - 0.5, CUE.board - 0.1) : i === 1 ? seg(t, CUE.board - 0.4, CUE.board) : 0));
      tag.visible = s > 0.02 && t > 2.4; tag.scale.set(s, s * 300 / 1024, 1); tag.position.copy(m.position); tag.position.y += R + s * (0.17 + 0.25 * o.level[i] * (1 - start)) + 0.02; tag.material.opacity = seg(t, 2.6, 3.4);
    });
    W.bar.position.y = bf.p.y + 0.06 + 0.75 * ss((t - CUE.go) / 0.22);
    W.lights.forEach(([hl, mt], i) => { const on = (i === 0 ? t > CUE.red1 : i === 1 ? t > CUE.red2 : t > CUE.go) && (i === 2 || t < CUE.go) ? 1 : 0; hl.material.opacity = on * 0.9; mt.emissiveIntensity = on * 2.5; });
    // fire and tree
    W.flames.forEach((f, i) => { f.scale.set(1 + 0.1 * Math.sin(t * 9 + i), 0.85 + 0.28 * Math.abs(Math.sin(t * (6 + i * 1.7) + i * 2)), 1); f.rotation.z = 0.1 * Math.sin(t * 5 + i * 2.2); }); W.fire.intensity = 20 + 4 * Math.sin(t * 11) + 3 * Math.sin(t * 17.3); W.fireH.material.opacity = 0.42 + 0.08 * Math.sin(t * 13);
    const party = seg(t, CUE.line, CUE.line + 0.4); W.tb.bulbR.emissiveIntensity = 2 + (party ? 1.6 * Math.sin(t * 12) : 0.4 * Math.sin(t * 2)); W.tb.bulbY.emissiveIntensity = 2.2 - (party ? 1.4 * Math.sin(t * 12) : 0);
    // the marble that did not make it over the hot chocolate
    const e = t - CUE.splash; W.cocoa.position.y = MUG.y + 0.86 + (e > 0 ? 0.05 * Math.sin(e * 9) * Math.exp(-e * 1.6) : 0); if (W.mallows) W.mallows.position.y = e > 0 ? 0.16 * Math.abs(Math.sin(e * 6)) * Math.exp(-e * 1.5) : 0.01 * Math.sin(t * 2);
    W.drops.forEach((d, i) => { const g = e - hash(i) * 0.06, an = hash(i * 3) * 6.28, v = 0.5 + hash(i * 5) * 1.3; d.visible = g > 0 && g < 1.3; if (d.visible) { d.position.set(MUG.x + Math.cos(an) * v * g, Math.max(MUG.y + 0.05, MUG.y + 0.95 + (2.4 + hash(i * 7) * 2.4) * g - 4.6 * g * g), MUG.z + Math.sin(an) * v * g); d.scale.setScalar(0.5 + hash(i * 9) * 1.1); } });
    // the cat: asleep, one eye on the track, then too quick to see
    const awake = t > 25.9, w = seg(t, 26.3, CUE.swat - 0.18), hit = seg(t, CUE.swat - 0.12, CUE.swat + 0.05), rest = seg(t, CUE.swat + 0.5, CUE.swat + 1.3); W.catLids.visible = !awake || (t > 28.2 && t < 28.4); W.catEyes.visible = !W.catLids.visible;
    W.run(3, Math.min(t, 28), { position: a, quaternion: new T.Quaternion() }); W.catHead.rotation.y = awake ? clamp(Math.atan2(CAT.x - a.x, 2.2) * -0.55, -0.7, 0.7) * -1 * (1 - rest) : 0; W.catHead.rotation.x = awake ? -0.05 : 0.22;
    const lift = w * (1 - hit), out = hit * (1 - rest); W.paw.position.copy(W.paw0); W.paw.position.z += out * 0.72 + lift * 0.18; W.paw.position.y += lift * 0.75 + out * 0.38; W.paw.rotation.x = -1.05 * lift + 0.16 * out; W.paw.rotation.y = out * -0.35; W.cat.scale.set(1, 1 + 0.018 * Math.sin(t * 2.1), 1);
    W.winH.position.copy(W.marbles[0].m.position); W.winH.material.opacity = 0.75 * seg(t, CUE.board, CUE.board + 0.5);
    // the bell and the name
    const r = t - CUE.line; W.bell.rotation.z = r > 0 ? 0.75 * Math.sin(r * 13) * Math.exp(-r * 0.7) : 0; const on = seg(t, CUE.board, CUE.board + 0.45); W.board.opacity = on; W.board.emissiveIntensity = 0.12 + 0.3 * on; W.finish.opacity = 1 - on; W.archLight.intensity = 13 * on;
    W.stars.forEach((s, i) => { const g = t - CUE.board - hash(i) * 0.5, an = hash(i * 3) * 6.28, v = 1 + hash(i * 5) * 2.6, l = 1.6 + hash(i * 7) * 1.4; s.visible = g > 0 && g < l; if (s.visible) { s.position.set(ff.p.x + 0.4 + hash(i * 11) * 1.4, ff.p.y + 2.2 + Math.sin(an) * v * g - 0.9 * g * g + g, ff.p.z + Math.cos(an) * v * g); s.scale.setScalar(0.28 * (1 - g / l) * (0.6 + 0.4 * Math.sin(t * 20 + i))); s.material.opacity = 1; s.material.color.setHex([0xffd27a, 0xff7a6a, 0x8affb0, 0x8ab8ff][i % 4]); } });
    const c = film(t); rattle(c, t, 0.006 + 0.014 * (seg(t, CUE.go, CUE.go + 1) - seg(t, 20, 20.4) + seg(t, 29, 30) - seg(t, 35.8, 36.4))); aim(cam, c, look); sun.follow(cam, look, V(9, 20, 13), 9);
    const shot = t - CUE.line, bars = Math.round(118 * (seg(t, 29.0, 29.8) - seg(t, CUE.board - 0.6, CUE.board + 0.2))), made = { veil: 1 - seg(t, 0.1, 1.3), white: shot > 0 ? 0.85 * Math.exp(-shot * 5) : 0 };
    if (bars > 0) made.draw = () => { renderer.render(S, cam); renderer.setScissorTest(true); renderer.setClearColor(0x000000, 1); for (const y of [0, 1080 - bars]) { renderer.setScissor(0, y, 1920, bars); renderer.clear(); } renderer.setScissorTest(false); };
    return made;
  };
  return { S, sun, moment, W };
}

const film = scene({
  sound: 'film/marble.m4a', end: CUE.end, titled: [0.8, 3.0], warm: [1.5, 12, 27, 38, 46], white: '#ffffff',
  // names: winner, runner-up, first out (hot chocolate), second out (cat). Start places, colours and who leads are all by lot.
  plan: (o) => ({ names: [o.winner, o.order[2], o.order[0], o.order[1]], start: XMAS.random.shuffle([0, 1, 2, 3]), colour: XMAS.random.shuffle([0, 1, 2, 3]), flip: XMAS.random.randomInt(2) ? 1 : -1, level: ((k) => [k, 1 - k, 1 - k, k])(XMAS.random.randomInt(2)) }),
  build,
  cues: (p, o) => [...CUE.names.map((at, i) => [at - 0.2, () => o.sp('lit', { name: p.names[p.start.indexOf(i)] })]), [CUE.red1 - 0.3, () => o.sp('lit', { name: null })],
    [CUE.splash + 0.3, () => { o.sp('burst', { name: p.names[2] }); o.status(3, 'still rolling'); }], [CUE.swat + 0.4, () => { o.sp('burst', { name: p.names[3] }); o.status(2, 'Final two'); }],
    [CUE.board + 0.2, () => { o.sp('burst', { name: p.names[1] }); o.status(1, 'We have a winner!'); }]]
});
export const { load, play, stop, ready, current } = film;
