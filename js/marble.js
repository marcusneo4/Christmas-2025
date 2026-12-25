/* The 3rd prize: four marbles race down a wooden track through the living room on Christmas Eve.
   Played live in 3D (see stage3d.js). The draw is already decided; the race only reveals it. */
import { T, V, clamp, ss, seg, mix, hash, curve, path, splice, shots, toy, own, letter, FONT, canvasTex, halos, reflections, moonlight, sprites, aim, rattle, scene } from './stage3d.js?v=2027o';

/* ---------- When things happen (seconds) ---------- */
export const CUE = { names: [3.6, 5.0, 6.4, 7.8], red1: 9.5, red2: 10.1, go: 10.8, corner: 16.2, tree: 20.4, loop: 26.9, over: 28.4, xylo: 32.6, bend: 36.2, jump: 38.8, splash: 40.15, land: 40.4, sofa: 45.3, swat: 47.2, turn: 50.2, humps: 51.4, tube: 54.2, clear: 55.8, slow: 57.2, line: 64.0, board: 65.7, end: 73.0 };
/* The cut (see splice in stage3d.js): the race is filmed whole, then trimmed; the photo finish stands still for a moment. */
const EDIT = [[0, 3.7, 0, 3.7], [3.7, 7.6, 9.1, 13.0], [7.6, 9.6, 14.9, 16.9], [9.6, 12.1, 16.9, 19.6], [12.1, 14.1, 19.6, 22.3], [14.1, 15.6, 22.3, 25.5], [15.6, 20.0, 25.5, 29.9], [20.0, 23.0, 32.4, 36.2], [23.0, 28.7, 36.2, 41.9],
  [28.7, 33.4, 43.9, 48.6], [33.4, 34.45, 48.95, 50.0], [34.45, 41.0, 50.65, 57.2], [41.0, 43.0, 57.2, 59.2], [43.0, 44.1, 60.0, 61.1], [44.1, 46.6, 61.4, 64.0], [46.6, 47.5, 64.0, 64.0], [47.5, 52.0, 65.3, 69.8]], CUT = splice(EDIT);
const R = 0.17, COL = [0xe0252f, 0x17a35c, 0x2f74ff, 0xffb31a];

/* ---------- The track ---------- */
const TREE = V(-7, 0, -4), MUG = V(3.45, 1.09, 0.82), CAT = V(3.1, 1.42, 7.1), CATX = 1.8, LOOP = { x: -0.9, y: 3.5, z: -1.7, r: 1.15, dz: 1.25 };
const pts = [[11.3, 9.22, 7.7], [11.3, 9.14, 6.2], [11.3, 8.6, 4.3], [11.3, 7.35, 1.9], [11.3, 8.35, -0.6], [11.3, 7.7, -2.9], [11.15, 8.2, -5.0], [10.3, 8.2, -6.9], [8.6, 8.0, -7.8], [6.5, 7.05, -7.85], [4.5, 7.7, -7.7], [2.3, 6.8, -7.5], [0.1, 7.35, -7.35], [-2.2, 6.72, -7.05], [-4.4, 6.62, -6.4]];
const mark = {}, at_ = (name, ...p) => { mark[name] = pts.push(...p) - 1; };
for (let i = 0; i <= 34; i++) { const k = i / 34, y = mix(6.5, 4.25, k), r = 3.35 * (1 - (y - 1) / 7.3) + 1.15, a = (-90 - 900 * k) * Math.PI / 180; pts.push([TREE.x + Math.cos(a) * r, y, TREE.z + Math.sin(a) * r]); }
at_('loop0', [-4.9, 4.02, -1.15], [-3.2, 3.62, -1.6], [LOOP.x, LOOP.y, LOOP.z]);
for (let i = 1; i < 16; i++) { const a = i / 16 * Math.PI * 2; pts.push([LOOP.x + LOOP.r * Math.sin(a), LOOP.y + LOOP.r * (1 - Math.cos(a)), LOOP.z + LOOP.dz * i / 16]); }
at_('loop1', [LOOP.x, LOOP.y, LOOP.z + LOOP.dz]);
pts.push([1.2, 3.5, -0.7], [3.0, 3.95, -1.7], [5.0, 3.4, -2.6], [7.2, 3.85, -3.0], [9.2, 3.55, -2.6], [10.45, 3.4, -1.3]);
at_('xylo0', [10.75, 3.3, 0.0]); pts.push([10.75, 2.95, 1.5]); at_('xylo1', [10.75, 2.55, 3.1]);
pts.push([10.3, 2.4, 4.3], [9.1, 2.35, 4.5], [8.1, 2.4, 3.4], [7.3, 2.6, 1.9]);
at_('jump', [6.1, 3.0, 1.05]); pts.push([4.6, 3.5, 0.85], [2.6, 3.25, 0.75]); at_('land', [1.0, 2.5, 0.75]);
pts.push([-0.8, 2.25, 0.85], [-2.7, 2.1, 1.25], [-4.2, 2.0, 2.2], [-4.9, 1.92, 3.4], [-4.1, 1.84, 4.6], [-2.2, 1.78, 5.05], [0.5, 1.7, 5.05], [3.1, 1.62, 5.05], [6.0, 1.5, 5.05], [8.2, 1.4, 4.95], [9.45, 1.25, 4.0], [9.1, 1.08, 2.95]);
at_('hump0', [7.7, 0.98, 2.6]); pts.push([6.3, 1.3, 2.6], [4.9, 0.82, 2.6], [3.6, 1.1, 2.6]);
at_('tube0', [2.2, 0.68, 2.6]); pts.push([0.4, 0.58, 2.6]); at_('tube1', [-1.4, 0.50, 2.6]); pts.push([-3.6, 0.42, 2.6], [-6.4, 0.36, 2.6], [-8.6, 0.36, 2.6]);
const line = new T.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal'), N = 4200, P = [], L = [0];
for (let i = 0; i <= N; i++) { P.push(line.getPoint(i / N)); if (i) L.push(L[i - 1] + P[i].distanceTo(P[i - 1])); }
const uOf = (s) => { let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] > s) b = m; else a = m; } return a + (s - L[a]) / (L[b] - L[a] || 1); };
const pos = (s, out = V()) => { const u = clamp(uOf(clamp(s, 0, L[N] - 0.001)), 0, N - 0.001), i = Math.floor(u); return out.copy(P[i]).lerp(P[i + 1], u - i); };
const sAt = (k) => L[Math.round(k / (pts.length - 1) * N)];
const nearest = (x, z, from) => { let b = 1e9, s = 0; for (let i = 0; i <= N; i++) if (L[i] > from) { const d = Math.hypot(P[i].x - x, P[i].z - z); if (d < b) { b = d; s = L[i]; } } return s; };
/* The frame of the track at s: forward, sideways (leaning into bends) and up. */
function frame(s) {
  if (s > sL0 && s < sL1) { const f = pos(s + 0.05).sub(pos(s - 0.05)).normalize(), side = V(0, 0, 1).addScaledVector(f, -f.z).normalize(); return { f, side, up: V().crossVectors(side, f), p: pos(s) }; }          // round the loop, upside down and all
  const a = pos(s - 0.12), b = pos(s + 0.12), f = b.sub(a).normalize(), c = pos(s - 0.9), d = pos(s), e = pos(s + 0.9);
  const bend = ((e.x - d.x) * (d.z - c.z) - (e.z - d.z) * (d.x - c.x)) / 0.73, side = V(-f.z, 0, f.x).normalize(), up = V().crossVectors(side, f).normalize(), r = clamp(-bend, -0.42, 0.42) * (s < sL0 ? ss((sL0 - s) / 1.4) : ss((s - sL1) / 1.4));
  return { f, up: up.clone().multiplyScalar(Math.cos(r)).addScaledVector(side, Math.sin(r)), side: side.clone().multiplyScalar(Math.cos(r)).addScaledVector(up, -Math.sin(r)), p: d };
}
const S0 = 1.15, sL0 = sAt(mark.loop0), sL1 = sAt(mark.loop1), sTree = sAt(15), sX0 = sAt(mark.xylo0), sX1 = sAt(mark.xylo1), sBend = sAt(mark.jump - 1), sJump = sAt(mark.jump), sLand = sAt(mark.land), sCat = nearest(CAT.x, 5.05, sLand), sTurn = nearest(9.45, 4.0, sCat), sHump = sAt(mark.hump0), sT0 = sAt(mark.tube0), sT1 = sAt(mark.tube1), sLine = nearest(-6.4, 2.6, sT1), sStop = L[N] - 0.35, sCorner = nearest(11.15, -5.0, 0);
const BAR = 0.46, hopOn = (s) => (s > sX0 && s < sX1 ? 0.15 * Math.abs(Math.sin(Math.PI * (s - sX0) / (2 * BAR))) * Math.min(1, (sX1 - s) / 0.5) : 0);      // down the xylophone, two bars at a time
const wide = (s) => mix(1.02, 0.50, ss((s - 1.6) / 2.6));       // half the width: a broad start that narrows to two abreast

/* Where the race is at each moment (slow motion is simply built in), and who leads by how much. */
const lead = curve([[0, S0], [CUE.go, S0], [CUE.go + 0.9, S0 + 1.9], [CUE.corner, sCorner], [CUE.tree, sTree], [CUE.loop, sL0], [CUE.over, sL1], [CUE.xylo, sX0], [CUE.bend, sX1], [CUE.jump, sJump], [CUE.land, sLand], [CUE.sofa, sCat - 4.4], [CUE.swat, sCat], [CUE.turn, sTurn], [CUE.humps, sHump], [CUE.tube, sT0], [CUE.clear, sT1], [CUE.slow, sLine - 2.46], [60.6, sLine - 1.20], [62.5, sLine - 0.70], [CUE.line, sLine - 0.46], [64.7, sLine + 0.5], [66.2, sStop], [90, sStop]]);
export const MARKS = () => ({ sL0, sL1, sX0, sX1, sJump, sLand, sCat, sTurn, sT0, sT1, sLine, all: L[N], lead });
function race(plan) {
  const g = CUE.go, f = plan.flip;
  // the last two change places all the way down; which one starts in front is a coin toss
  const duel = curve([[0, 0], [g, 0], [12.6, 0.6 * f], [15.4, -0.5 * f], [18.4, 0.6 * f], [22, -0.5 * f], [25, 0.55 * f], [28, -0.4 * f], [31, 0.5 * f], [34.5, -0.5 * f], [38, 0.45 * f], [41.5, -0.5 * f], [44.5, 0.55 * f], [47.2, -0.5 * f], [48.8, 0.32 * f], [50.4, -0.28 * f], [51.8, 0.27 * f], [53.1, -0.25 * f], [54.4, 0.24 * f], [55.6, -0.2 * f], [56.8, 0.16 * f], [58.2, -0.12 * f], [59.6, 0.10 * f], [61.0, 0.06 * f], [62.4, -0.10], [63.4, -0.02], [CUE.line, 0.11], [64.8, 0.24], [90, 0.24]]);
  const back = plan.back, da = curve([[0, 0], [g, 0], [12.6, -0.7], [16, 0.9], [20, -0.9], [25, 0.95], [30, -1.0], [34, 0.9], [CUE.jump, -0.75]]), db = curve([[0, 0], [g, 0], [12.6, 0.1], [16, -1.0], [20, 0.95], [25, -0.95], [30, 1.0], [34, -0.95], [CUE.jump, 0.95], [42.5, -0.9], [45.5, -0.8], [CUE.swat, -0.75]]);
  const off = [(t) => duel(t) / 2 + 0.12 * seg(t, CUE.line - 1.6, CUE.line), (t) => -duel(t) / 2 + 0.12 * seg(t, CUE.line - 1.6, CUE.line), da, db];           // winner, runner-up, first out, second out
  const lane = [0.20, -0.20, -0.20, 0.20], tail = [0.0, 0.0, 0, 0];
  const dt = 1 / 60, M = Math.ceil((CUE.end + 3) / dt), runs = off.map(() => ({ p: [], q: [], up: [] })), lat = plan.start.map((k) => (k - 1.5) * 0.48), q = off.map((_, i) => new T.Quaternion().setFromEuler(new T.Euler(i, i * 2, 0))), ax = V(), dq = new T.Quaternion(), prev = off.map(() => V());
  const flyA = [pos(lead(CUE.jump) + da(CUE.jump)), V(MUG.x - 0.1, MUG.y + 0.98, MUG.z)], flyB = [null, V(1.3, R + 0.03, 3.85), V(-1.2, R + 0.03, 3.85)];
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
      if (on(i)) { const F = frame(s[i]); up = F.up; p = F.p.addScaledVector(F.side, lat[i]).addScaledVector(F.up, R + 0.02 + hopOn(s[i])); if (i === 3) flyB[0] = p.clone(); }
      else if (i === 2) { const k = clamp((t - CUE.jump) / (CUE.splash - CUE.jump)), a = flyA[0]; p = a.clone().lerp(flyA[1], k); p.y = mix(a.y + R, flyA[1].y, k) + 1.5 * k * (1 - k); if (t > CUE.splash) { const e = t - CUE.splash; p.y = MUG.y + 0.90 - 0.55 * Math.sin(Math.min(1, e * 1.6) * Math.PI) + 0.03 * Math.sin(t * 3); } }
      else { const e = t - CUE.swat, T1 = 1.15, a = flyB[0]; if (e < T1) { const k = e / T1; p = a.clone().lerp(flyB[1], k); p.y = mix(a.y, flyB[1].y, k) + 3.4 * k * (1 - k); } else { const k = 1 - Math.pow(1 - clamp((e - T1) / 2.6), 2.2); p = flyB[1].clone().lerp(flyB[2], k); p.y += 0.5 * Math.abs(Math.sin(Math.min(1, (e - T1) / 0.8) * Math.PI * 2)) * (1 - Math.min(1, (e - T1) / 0.8)); } }
      if (n) { const v = p.clone().sub(prev[i]), d = v.length(); if (d > 1e-5 && ax.crossVectors(up, v).lengthSq() > 1e-12) { ax.normalize(); q[i].premultiply(dq.setFromAxisAngle(ax, d / R)); } }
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
  const q0 = K > 12 ? K / 2 - 1 : 1; for (const e of [0, n]) for (let i = 0; i < K / 2 - 1; i++) { const A = e * K + (q0 - i + K) % K, B = e * K + (q0 + 1 + i) % K, C = e * K + (q0 - i - 1 + K) % K, E = e * K + (q0 + 2 + i) % K; ix.push(A, B, C, B, E, C); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
const std_gold = () => new T.MeshStandardMaterial({ color: 0xe0ac45, roughness: 0.3, metalness: 0.6 });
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
  box(26, 12.2, 0.3, wall(9), 0, 6.1, -9.4); box(26, 12.2, 0.3, wall(9), 0, 6.1, 9.4); box(0.3, 12.2, 19, wall(7), -12.8, 6.1, 0); box(0.3, 12.2, 19, wall(7), 12.8, 6.1, 0); box(26, 0.3, 19, new T.MeshStandardMaterial({ color: 0xcbb48c, roughness: 1 }), 0, 12.3, 0);
  for (const [w, d, x, z] of [[26, 0.12, 0, -9.2], [26, 0.12, 0, 9.2], [0.12, 19, -12.6, 0], [0.12, 19, 12.6, 0]]) { box(w, 0.5, d, trim, x, 0.25, z); box(w, 0.16, d, trim, x, 2.9, z); }
  for (let x = -10; x <= 10; x += 5) box(0.5, 0.45, 19, dark, x, 11.95, 0);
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
  const cat = W.cat = add('cat', CATX, CAT.y, CAT.z, Math.PI, 1.0); W.catHead = cat.getObjectByName('cat_head'); W.catEyes = cat.getObjectByName('cat_eyes'); W.catLids = cat.getObjectByName('cat_lids'); W.paw = cat.getObjectByName('cat_paw'); W.paw0 = W.paw.position.clone();
  // the track itself: a trough of light wood with painted edges, and pillars under it
  const grain = plank(512, 256, '#deb482', 90); grain.wrapS = grain.wrapT = T.RepeatWrapping; const wood = new T.MeshStandardMaterial({ map: grain, roughness: 0.5, side: T.DoubleSide }), paint = new T.MeshStandardMaterial({ color: 0xc01f2c, roughness: 0.4, side: T.DoubleSide });
  const trough = (s) => { const w = wide(s); return [[-w, -0.13], [-w, 0.13], [-w + 0.07, 0.13], [-w + 0.09, 0.02], [w - 0.09, 0.02], [w - 0.07, 0.13], [w, 0.13], [w, -0.13]]; }, edge = (k) => (s) => { const w = wide(s) * k, d = 0.05; return [[w - d, 0.12], [w - d, 0.175], [w + d, 0.175], [w + d, 0.12]]; };
  for (const [a, b] of [[0.02, sJump + 0.05], [sLand - 0.35, L[N] - 0.02]]) { S.add(sweep(a, b, trough, wood)); for (const k of [-0.95, 0.95]) S.add(sweep(a, b, edge(k), paint)); }
  const post = new T.MeshStandardMaterial({ color: 0x8a5630, roughness: 0.7 }), cy = new T.CylinderGeometry(0.065, 0.085, 1, 12);
  for (let s = 0.9; s < L[N] - 1; s += 2.35) {
    if (s > sJump - 0.4 && s < sLand - 0.1 || s > sL0 + 0.6 && s < sL1 - 0.6 || s > sT0 - 0.3 && s < sT1 + 0.3) continue; const p = pos(s);
    if (p.y > 6.6 && (p.x > 10.2 || p.z < -6.9)) {                    // high up, the track hangs on brackets from the wall
      const wx = p.x > 10.2 && p.z > -5.6, len = wx ? 12.65 - p.x + 0.4 : p.z + 9.25 + 0.4, b = box(wx ? len : 0.16, 0.12, wx ? 0.16 : len, post, wx ? p.x - 0.4 + len / 2 : p.x, p.y - 0.2, wx ? p.z : p.z + 0.4 - len / 2, true); b.castShadow = true;
      const k = box(wx ? 0.9 : 0.12, 0.10, wx ? 0.12 : 0.9, post, wx ? 12.3 : p.x, p.y - 0.52, wx ? p.z : -8.9, true); k.rotation[wx ? 'z' : 'x'] = wx ? -0.8 : 0.8; if (!wx && p.x > -1 && p.x < 5) k.visible = false; continue;
    }
    const over = Math.hypot(p.x - 3.45, p.z - 0.8) < 1.35 ? 1.09 : 0, sofa = Math.abs(p.x - 0.6) < 4.2 && p.z > 6.2 || p.x < -3.4 && p.y > 1.5 && p.y < 2.4 && Math.abs(p.z - 2.6) < 1.3; let clear = !sofa; for (let q = 0; q < L[N] && clear; q += 0.35) { const r = pos(q); if (r.y < p.y - 0.4 && Math.hypot(r.x - p.x, r.z - p.z) < 0.68) clear = false; } if (!clear) continue; const h = p.y - 0.13 - over, m = new T.Mesh(cy, post); m.scale.set(1, h, 1); m.position.set(p.x, over + h / 2, p.z); m.castShadow = m.receiveShadow = true; S.add(m);
  }
  // the loop stands in a frame of its own
  for (const z of [LOOP.z - 0.62, LOOP.z + LOOP.dz + 0.62]) { for (const x of [-1, 1]) { const m = new T.Mesh(cy, paint); m.scale.set(1.1, 6.0, 1.1); m.position.set(LOOP.x + x * 1.42, 3.0, z); m.castShadow = true; S.add(m); } } box(3.1, 0.14, 0.14, paint, LOOP.x, 5.98, LOOP.z - 0.62, true); box(3.1, 0.14, 0.14, paint, LOOP.x, 5.98, LOOP.z + LOOP.dz + 0.62, true); for (const x of [-1, 1]) box(0.14, 0.14, LOOP.dz + 1.3, paint, LOOP.x + x * 1.42, 5.98, LOOP.z + LOOP.dz / 2, true);
  // the xylophone staircase
  W.bars = []; const TONE = [0xe0252f, 0xff7a1e, 0xffc21a, 0x35b34a, 0x2a9fd6, 0x3f55d8, 0x9a4fe0, 0xff5aa8]; for (let s = sX0 + BAR / 2, i = 0; s < sX1 - 0.1; s += BAR, i++) { const F = frame(s), m = new T.Mesh(new T.BoxGeometry(0.80, 0.05, BAR * 0.74), new T.MeshStandardMaterial({ color: TONE[i % 8], roughness: 0.28, metalness: 0.15, emissive: TONE[i % 8], emissiveIntensity: 0 })); m.position.copy(F.p).addScaledVector(F.up, 0.05); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(F.side.clone().negate(), F.up, F.f)); m.castShadow = m.receiveShadow = true; S.add(m); W.bars.push([s, m, m.position.clone()]); }
  // the candy-stripe tunnel
  { const tex = canvasTex(256, 64, (g) => { g.fillStyle = '#fff4e4'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#d3202e'; for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 0); g.lineTo(i * 64 + 96, 64); g.lineTo(i * 64 + 64, 64); g.fill(); } }); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(2.6, 3);
    const mat = new T.MeshStandardMaterial({ map: tex, roughness: 0.35, side: T.DoubleSide }), arc = () => { const a = []; for (let i = 0; i <= 14; i++) { const k = Math.PI * i / 14; a.push([-Math.cos(k) * 0.60, 0.06 + Math.sin(k) * 0.78]); } for (let i = 14; i >= 0; i--) { const k = Math.PI * i / 14; a.push([-Math.cos(k) * 0.66, 0.06 + Math.sin(k) * 0.85]); } return a; };
    S.add(sweep(sT0, sT1, arc, mat)); for (const s of [sT0, sT1]) { const F = frame(s), ring = new T.Mesh(new T.TorusGeometry(0.72, 0.075, 12, 40, Math.PI), std_gold()); ring.position.copy(F.p); ring.position.y += 0.04; ring.rotation.y = Math.PI / 2; ring.castShadow = true; S.add(ring); }
    W.tubeL = new T.PointLight(0xffd9a0, 0, 4, 1.4); S.add(W.tubeL); }
  // two big baubles swinging across the track: they have to be timed
  W.gantry = new T.Group(); S.add(W.gantry); W.swing = [4.9, 3.0].map((x, i) => { const s = nearest(x, 2.6, sHump), F = frame(s), g = new T.Group(); g.position.copy(F.p).add(V(0, 2.05, 0)); W.gantry.add(g); for (const z of [-1.15, 1.15]) { const m = new T.Mesh(cy, paint); const h = F.p.y + 2.05; m.scale.set(0.9, h, 0.9); m.position.set(x, h / 2, 2.6 + z); m.castShadow = true; W.gantry.add(m); } W.gantry.add(box(0.12, 0.12, 2.5, paint, x, F.p.y + 2.07, 2.6, true));
    const rod = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 1.28, 6), std_gold()); rod.position.y = -0.64; const ball = new T.Mesh(new T.SphereGeometry(0.33, 36, 24), new T.MeshStandardMaterial({ color: i ? 0x1f7a4a : 0xc4182a, roughness: 0.12, metalness: 0.45 })); ball.position.y = -1.56; ball.castShadow = true; const cap = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.1, 16), std_gold()); cap.position.y = -1.24; g.add(rod, ball, cap);
    let tp = 50; while (lead(tp) < s) tp += 0.01; return { g, tp, late: i ? 0.24 : 0.34, d: i ? 1 : -1 }; });
  // start and finish
  const gs = frame(0.55), GA = Math.atan2(gs.f.x, gs.f.z), gate = add('gate', gs.p.x, gs.p.y, gs.p.z, GA, 1); box(2.7, 0.16, 2.6, dark, 11.4, 8.96, 7.9, true); for (const z of [7.0, 8.8]) box(1.6, 0.14, 0.14, dark, 12.0, 8.42, z, true).rotation.z = -0.7; W.lights = [-0.5, 0, 0.5].map((x, i) => { const h = halo(i < 2 ? 0xff3a2a : 0x40ff80, 1.1, gate, x, 1.95, 0.24, 0), b = new T.Mesh(new T.SphereGeometry(0.12, 20, 14), new T.MeshStandardMaterial({ color: 0x1a1a22, emissive: i < 2 ? 0xff3020 : 0x30ff70, emissiveIntensity: 0, roughness: 0.3 })); b.position.set(x, 1.95, 0.14); gate.add(b); return [h, b.material]; });
  const bar = W.bar = new T.Mesh(new T.BoxGeometry(0.05, 0.07, 1.86), paint); const bf = frame(S0 + 0.26); bar.position.copy(bf.p).y += 0.06; bar.rotation.y = GA + Math.PI / 2; bar.castShadow = true; S.add(bar);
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
  const names = CUE.names, F0 = frame(S0), Fl = frame(sLine), rel = (F, a, side, up) => [F.p.x + F.f.x * a + F.side.x * side, F.p.y + up, F.p.z + F.f.z * a + F.side.z * side], off0 = (m) => (m.x - F0.p.x) * F0.side.x + (m.z - F0.p.z) * F0.side.z, lane = (k) => (k - 1.5) * 0.48;
  void names; void lane;
  const close = (t, i, d) => { const m = W.marbles[i].m.position, F = frame(clamp(lead(t), 0, L[N] - 1)); return [m.x + F.side.x * d + F.f.x * 0.35, m.y + 0.26, m.z + F.side.z * d + F.f.z * 0.35, m.x + F.f.x * 0.1, m.y + 0.15, m.z + F.f.z * 0.1, 36]; };
  const film = shots([
    [0, 0, (t) => { const k = seg(t, 0, 3.7); return [mix(-5.5, 7.6, k), mix(4.6, 9.2, k), mix(7.6, 4.6, k), mix(-3.0, 11.2, k), mix(3.6, 9.6, k), mix(-3.0, 7.2, k), mix(58, 42, k)]; }],
    [1.7, 1.2, () => [...rel(F0, 2.75, 0, 0.66), ...rel(F0, 0, 0, 0.40), 41]],
    [8.8, 0.7, (t) => [...rel(F0, 4.3 - seg(t, 9, 10.8) * 0.5, -1.4, 0.95), ...rel(F0, -0.3, 0, 0.75), 40]],
    [CUE.go + 0.1, 1.0, (t) => { const p = at(t, 0.4); return [p.x - 3.6, p.y + 1.0, p.z - 1.5, p.x, p.y + 0.1, p.z - 0.2, 50]; }],
    [13.9, 0.9, (t) => { const p = beh(t, 2.5), q = at(t, 1.7); return [p.x, p.y + 0.82, p.z, q.x, q.y + 0.12, q.z, 64]; }],
    [16.9, 0.9, (t) => { const p = at(t, 0.2); return [p.x + 0.3, p.y + 0.55, p.z + 4.3, p.x - 0.3, p.y + 0.05, p.z, 48]; }],
    [19.55, 0, (t) => { const y = at(t).y, k = seg(t, 20.2, 26.2), g = mix(-0.35, 1.25, k); return [TREE.x + 6.0 * Math.cos(g), Math.min(10.3, y + 4.4), TREE.z + 6.0 * Math.sin(g), TREE.x + 0.5, y - 0.5, TREE.z + 0.5, 52]; }],
    [25.9, 1.0, (t) => { const k = seg(t, 26, 28.8); return [mix(-1.9, 0.2, k), 4.55, mix(4.0, 3.5, k), -0.9, 4.5, -1.1, 48]; }],
    [28.6, 0.9, (t) => { const p = at(t, 0.3); return [p.x - 1.5, p.y + 1.15, p.z + 3.1, p.x, p.y + 0.05, p.z, 52]; }],
    [32.35, 0, (t) => { const k = seg(t, 32.3, 36), p = at(t, 0.1); return [mix(8.1, 8.5, k), mix(4.1, 3.3, k), mix(1.9, 2.9, k), p.x, p.y + 0.1, p.z, 50]; }],
    [36.2, 0.8, (t) => { const u = Math.min(t, CUE.jump), p = beh(u, 3.0), q = at(u, 1.2); return [p.x, p.y + 0.95, p.z, q.x, q.y + 0.1, q.z, 60]; }],
    [38.45, 0.45, (t) => { const k = seg(t, 38.6, 40.3); return [mix(3.6, 3.0, k), mix(2.9, 2.95, k), mix(5.6, 4.6, k), mix(4.7, 3.2, k), mix(3.15, 2.5, k), 0.8, mix(48, 40, k)]; }],
    [39.95, 0.5, (t) => { const k = seg(t, 40.1, 41.8); return [mix(2.6, 2.9, k), mix(3.5, 3.35, k), mix(3.3, 2.9, k), MUG.x, MUG.y + 0.95, MUG.z, mix(40, 34, k)]; }],
    [41.9, 0, (t) => { const p = at(t, 0.3); return [mix(-1.0, 0.4, seg(t, 42, 45)), 3.5, 2.9, p.x, p.y + 0.1, p.z, 54]; }],
    [45.1, 0.9, (t) => { const k = seg(t, 45.6, 47.6), p = at(t, 0); return [mix(2.9, 3.0, k), mix(2.75, 2.5, k), 2.35, mix(p.x, CATX + 0.5, seg(t, 45.7, 46.7)), mix(1.95, 2.0, k), 5.9, mix(50, 44, k)]; }],
    // the last two, side by side, cut like a racing film
    [48.95, 0, (t) => { const q = at(t, 0); return [10.1, 2.15, 5.45, q.x, q.y + 0.30, q.z, mix(30, 42, seg(t, 49, 50))]; }],
    [50.0, 0, (t) => { const p = at(t, 0.2); return [mix(7.3, 6.9, seg(t, 50, 51.4)), 1.75, 3.9, p.x, p.y + 0.12, p.z, 54]; }],
    [51.35, 0, (t) => { const p = at(t, 0.15); return [p.x - 0.7, p.y + 1.0, p.z + 1.95, p.x, p.y + 0.12, p.z, 50]; }],
    [52.5, 0, (t) => { const p = beh(t, 1.5), q = at(t, 1.8); return [p.x, p.y + 0.62, p.z, q.x, q.y + 0.24, q.z, 68]; }],
    [54.5, 0, (t) => { const p = beh(t, 1.05), q = at(t, 1.6); return [p.x, p.y + 0.52, p.z, q.x, q.y + 0.24, q.z, 80]; }],
    [CUE.clear + 0.1, 0, (t) => { const c = close(t, 1, 1.35); c[1] += 0.55; c[4] -= 0.14; c[6] = 42; return c; }],
    // slow motion
    [CUE.slow, 0, (t) => { const k = seg(t, CUE.slow, 60.0), q = at(t, 0.1); return [...rel(Fl, mix(1.5, 0.85, k), mix(0.28, -0.1, k), mix(0.30, 0.34, k)), q.x, Fl.p.y + 0.21, q.z, 34]; }],
    [59.95, 0, (t) => { const k = seg(t, 59.95, 61.9), q = at(t, 0.06), F = frame(lead(t)); return [q.x + F.f.x * mix(0.55, 0.15, k) + F.side.x * 1.5, q.y + 0.42, q.z + F.side.z * 1.5, q.x, q.y + 0.36, q.z, mix(34, 31, k)]; }],
    [61.2, 0, (t) => { const k = seg(t, 61.2, CUE.line); return [...rel(Fl, -0.10, 0.50, mix(1.55, 1.3, k)), ...rel(Fl, -0.26, -0.07, 0.1), 44]; }],
    [CUE.line + 0.75, 0, (t) => { const k = seg(t, 65.2, 70); return [...rel(Fl, mix(4.7, 5.5, k), mix(-0.9, -1.4, k), mix(1.15, 1.45, k)), ...rel(Fl, mix(0.7, 0.4, k), 0, mix(1.02, 1.1, k)), mix(46, 43, k)]; }]
  ]);
  const moment = (t, real = t) => {
    W.marbles.forEach(({ m }, i) => {
      W.run(i, t, m); if (i === 0 && t > CUE.board + 0.3) m.position.y += 0.34 * Math.abs(Math.sin((t - CUE.board - 0.3) * 5.2)) * Math.exp(-(t - CUE.board - 0.3) * 0.28);
    });
    W.bar.position.y = bf.p.y + 0.06 + 1.5 * ss((t - CUE.go) / 0.22);
    W.lights.forEach(([hl, mt], i) => { const on = (i === 0 ? t > CUE.red1 : i === 1 ? t > CUE.red2 : t > CUE.go) && (i === 2 || t < CUE.go) ? 1 : 0; hl.material.opacity = on * 0.9; mt.emissiveIntensity = on * 2.5; });
    W.bars.forEach(([s, m, p0], i) => { let v = 0; for (let k = 0; k < 4; k++) { const q = W.marbles[k].m.position, d = Math.hypot(q.x - p0.x, q.z - p0.z); if (d < 0.6 && q.y - p0.y < 0.30) v = Math.max(v, 1 - d / 0.5); } m.material.emissiveIntensity = 1.1 * Math.max(0, v); m.position.y = p0.y - 0.03 * Math.max(0, v); });
    W.gantry.visible = t > 48.95; W.swing.forEach((k) => { k.g.rotation.x = k.d * 0.92 * Math.cos((t - k.tp - k.late) * Math.PI * 2 / 2.8); });
    { const p = pos(lead(t)); W.tubeL.position.set(p.x, p.y + 0.55, p.z); W.tubeL.intensity = 3.2 * seg(t, CUE.tube - 0.4, CUE.tube + 0.1) * (1 - seg(t, CUE.clear - 0.2, CUE.clear + 0.2)); }
    // fire and tree
    W.flames.forEach((f, i) => { f.scale.set(1 + 0.1 * Math.sin(t * 9 + i), 0.85 + 0.28 * Math.abs(Math.sin(t * (6 + i * 1.7) + i * 2)), 1); f.rotation.z = 0.1 * Math.sin(t * 5 + i * 2.2); }); W.fire.intensity = 20 + 4 * Math.sin(t * 11) + 3 * Math.sin(t * 17.3); W.fireH.material.opacity = 0.42 + 0.08 * Math.sin(t * 13);
    const party = seg(t, CUE.line, CUE.line + 0.4); W.tb.bulbR.emissiveIntensity = 2 + (party ? 1.6 * Math.sin(t * 12) : 0.4 * Math.sin(t * 2)); W.tb.bulbY.emissiveIntensity = 2.2 - (party ? 1.4 * Math.sin(t * 12) : 0);
    // the marble that did not make it over the hot chocolate
    const e = t - CUE.splash; W.cocoa.position.y = MUG.y + 0.86 + (e > 0 ? 0.05 * Math.sin(e * 9) * Math.exp(-e * 1.6) : 0); if (W.mallows) W.mallows.position.y = e > 0 ? 0.16 * Math.abs(Math.sin(e * 6)) * Math.exp(-e * 1.5) : 0.01 * Math.sin(t * 2);
    W.drops.forEach((d, i) => { const g = e - hash(i) * 0.06, an = hash(i * 3) * 6.28, v = 0.5 + hash(i * 5) * 1.3; d.visible = g > 0 && g < 1.3; if (d.visible) { d.position.set(MUG.x + Math.cos(an) * v * g, Math.max(MUG.y + 0.05, MUG.y + 0.95 + (2.4 + hash(i * 7) * 2.4) * g - 4.6 * g * g), MUG.z + Math.sin(an) * v * g); d.scale.setScalar(0.5 + hash(i * 9) * 1.1); } });
    // the cat: asleep, one eye on the track, then too quick to see
    const awake = t > CUE.swat - 1.3, w = seg(t, CUE.swat - 0.9, CUE.swat - 0.18), hit = seg(t, CUE.swat - 0.12, CUE.swat + 0.05), rest = seg(t, CUE.swat + 0.5, CUE.swat + 1.3); W.catLids.visible = !awake || (t > CUE.swat + 1 && t < CUE.swat + 1.2); W.catEyes.visible = !W.catLids.visible;
    W.run(3, Math.min(t, CUE.swat + 0.8), { position: a, quaternion: new T.Quaternion() }); W.catHead.rotation.y = awake ? clamp(Math.atan2(CATX - a.x, 2.2) * -0.55, -0.7, 0.7) * -1 * (1 - rest) : 0; W.catHead.rotation.x = awake ? -0.05 : 0.22;
    const lift = w * (1 - hit), out = hit * (1 - rest); W.paw.position.copy(W.paw0); W.paw.position.z += out * 0.72 + lift * 0.18; W.paw.position.y += lift * 0.38 + out * 0.38; W.paw.rotation.x = -1.05 * lift + 0.16 * out; W.paw.rotation.y = out * -0.35; W.cat.scale.set(1, 1 + 0.018 * Math.sin(t * 2.1), 1);
    W.winH.position.copy(W.marbles[0].m.position); W.winH.material.opacity = 0.75 * seg(t, CUE.board, CUE.board + 0.5);
    // the bell and the name
    const r = t - CUE.line; W.bell.rotation.z = r > 0 ? 0.75 * Math.sin(r * 13) * Math.exp(-r * 0.7) : 0; const on = seg(t, CUE.board, CUE.board + 0.45); W.board.opacity = on; W.board.emissiveIntensity = 0.12 + 0.3 * on; W.finish.opacity = 1 - on; W.archLight.intensity = 13 * on;
    W.stars.forEach((s, i) => { const g = t - CUE.board - hash(i) * 0.5, an = hash(i * 3) * 6.28, v = 1 + hash(i * 5) * 2.6, l = 1.6 + hash(i * 7) * 1.4; s.visible = g > 0 && g < l; if (s.visible) { s.position.set(ff.p.x + ff.f.x * (0.4 + hash(i * 11) * 1.4), ff.p.y + 2.2 + Math.sin(an) * v * g - 0.9 * g * g + g, ff.p.z + Math.cos(an) * v * g); s.scale.setScalar(0.28 * (1 - g / l) * (0.6 + 0.4 * Math.sin(t * 20 + i))); s.material.opacity = 1; s.material.color.setHex([0xffd27a, 0xff7a6a, 0x8affb0, 0x8ab8ff][i % 4]); } });
    const c = film(t); rattle(c, real, 0.006 + 0.014 * (seg(t, CUE.go, CUE.go + 1) - seg(t, CUE.jump - 0.4, CUE.jump) + seg(t, 49, 50) - seg(t, CUE.slow - 0.4, CUE.slow))); aim(cam, c, look);
    W.marbles.forEach(({ m, tag }, i) => {
      const d = clamp(m.position.distanceTo(cam.position), 0.9, 9), intro = t < 9, up = t > 61.2 ? 0 : intro ? o.start[i] % 2 : o.level[i], two = t > CUE.swat + 1.7 ? 1.12 : 1, hide = Math.max(seg(t, 20.3, 20.7) * (1 - seg(t, 26.0, 26.4)), seg(t, 27.0, 27.15) * (1 - seg(t, 28.3, 28.5)));
      const s = (intro ? 0.90 : 0.128 * d * cam.fov / 44 * two * (i === 2 && t > CUE.splash ? 1.7 : 1)) * (1 - hide) * (i === 2 && t > CUE.splash ? 1 - seg(t, CUE.splash + 1.6, CUE.splash + 1.9) : i === 3 && t > CUE.swat + 0.9 ? 1 - seg(t, CUE.swat + 0.9, CUE.swat + 1.2) : 1) * (t > 64.5 ? 0 : 1);
      tag.visible = s > 0.02 && t > 1.9; tag.scale.set(s, s * 300 / 1024, 1); tag.position.copy(m.position); tag.position.y += R + s * (0.17 + 0.27 * up) + 0.02; if (i === 2 && t > CUE.splash) tag.position.y = Math.max(tag.position.y, MUG.y + 1.45); tag.material.opacity = seg(t, 2.0, 2.5);
    });
    sun.follow(cam, look, V(9, 20, 13), 9);
    const shot = real - CUT.when(CUE.line), bars = Math.round(118 * (seg(t, CUE.swat + 1.75, CUE.swat + 2.4) - seg(t, CUE.board - 0.6, CUE.board + 0.2))), made = { veil: 1 - seg(t, 0.1, 1.3), white: shot > 0 ? 0.85 * Math.exp(-shot * 5) : 0 };
    if (bars > 0) made.draw = () => { renderer.render(S, cam); renderer.setScissorTest(true); renderer.setClearColor(0x000000, 1); for (const y of [0, 1080 - bars]) { renderer.setScissor(0, y, 1920, bars); renderer.clear(); } renderer.setScissorTest(false); };
    return made;
  };
  return { S, sun, moment, W };
}

const film = scene({
  sound: 'film/marble.m4a', edit: CUT, titled: [0.5, 1.9], warm: [1.5, 7, 17, 22, 31, 38, 42, 49], white: '#ffffff',
  // names: winner, runner-up, first out (hot chocolate), second out (cat). Start places, colours and who leads are all by lot.
  plan: (o) => ({ names: [o.winner, o.order[2], o.order[0], o.order[1]], start: XMAS.random.shuffle([0, 1, 2, 3]), colour: o.tint ? [o.winner, o.order[2], o.order[0], o.order[1]].map((n) => o.tint[n]) : XMAS.random.shuffle([0, 1, 2, 3]), flip: XMAS.random.randomInt(2) ? 1 : -1, level: ((k) => [k, 1 - k, 1 - k, k])(XMAS.random.randomInt(2)) }),
  build,
  cues: (p, o) => [[2.2, () => o.sp('lit', { name: null })], [CUE.red1 - 0.3, () => o.sp('lit', { name: null })],
    [CUE.splash + 0.3, () => { o.sp('burst', { name: p.names[2] }); o.status(3, 'still rolling'); }], [CUE.swat + 0.4, () => { o.sp('burst', { name: p.names[3] }); o.status(2, 'Final two'); }],
    [CUE.board + 0.2, () => { o.sp('burst', { name: p.names[1] }); o.status(1, 'We have a winner!'); }]]
});
export const { load, play, stop, ready, current } = film;
