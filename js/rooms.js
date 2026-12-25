/* The end of the 1st prize: the last two finalists, asleep in their armchairs, side by side on a split screen.
   A thud in the chimney, a very careful walk to the fireplace, and two presents. Only one holds the phone. */
import { T, V, clamp, ss, seg, mix, hash, curve, shots, toy, own, sign, letter, canvasTex, halos, reflections, moonlight, sprites, aim, rattle } from './stage3d.js?v=2027j';

const LOOKS = [{ pj: 0x3f7fd0, hair: 0x2a1c18, paper: 0xc8202e, wall: ['#56707f', '#5f7c8c'] }, { pj: 0xd9553f, hair: 0x4a2a18, paper: 0x1d8a5a, wall: ['#7a6250', '#87705c'] }];
const SCREEN = () => canvasTex(440, 940, (g, w, h) => { const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#2b1a6b'); k.addColorStop(0.5, '#c23a6a'); k.addColorStop(1, '#ffb347'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let q = 0; q < 26; q++) { g.globalAlpha = 0.3 + hash(q) * 0.5; g.beginPath(); g.arc(hash(q * 3) * w, hash(q * 7) * h, 3 + hash(q * 5) * 5, 0, 7); g.fill(); } g.globalAlpha = 1; letter(g, '1ST', w, 300, 210, '#fff', 250); letter(g, 'PRIZE', w, 200, 130, '#fff', 480); });
export function phone() {
  const g = toy('phone'), scr = new T.Mesh(new T.PlaneGeometry(0.44, 0.94), new T.MeshBasicMaterial({ map: SCREEN(), toneMapped: false })); scr.position.set(0, 0.5, 0.0385); g.add(scr); return g;
}
/* Somebody in pyjamas: every joint by name. */
export function person(look) {
  const g = toy('person'), m = own(g, 'pj', 'hair'), n = (s) => g.getObjectByName('person_' + s); m.pj.color.set(look.pj); m.hair.color.set(look.hair);
  const p = { g, head: n('head'), eyes: n('eyes'), lids: n('lids'), brows: n('brows'), mouth: n('mouth'), arms: [n('armL'), n('armR')], legs: [n('legL'), n('legR')] }; p.brow0 = p.brows.position.y; return p;
}

export function rooms(o, C, renderer) {
  const S = new T.Scene(); S.background = new T.Color(0x0a0c18); reflections(S, renderer, 0x2a2430, [[-6, 6, 5, 0xffd9a0, 5], [6, 5, 4, 0xa8c4ff, 5], [0, 8, 0, 0xffe8c8, 4]], 0.55);
  const halo = halos(), hemi = new T.HemisphereLight(0xb9c8f4, 0x4a3a3c, 0.85), sun = moonlight(S, 0xffe4c0, 1.15, 7); S.add(hemi);
  const lamp = new T.PointLight(0xffb868, 16, 12, 1.5), fire = new T.PointLight(0xff8a3c, 0, 9, 1.5), gold = new T.PointLight(0xffd070, 0, 8, 1.3); S.add(lamp, fire, gold); lamp.position.set(-3.1, 2.9, -2.6);
  const floorT = canvasTex(512, 512, (g) => { g.fillStyle = '#8a5c3c'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${hash(i) < 0.5 ? '40,18,4' : '255,214,160'},.10)`; g.fillRect(0, i * 64, 512, 64); g.fillStyle = 'rgba(20,8,2,.55)'; g.fillRect(0, i * 64, 512, 3); g.fillRect(hash(i * 4) * 512, i * 64, 3, 64); } }); floorT.wrapS = floorT.wrapT = T.RepeatWrapping; floorT.repeat.set(2, 2);
  const std = (c, r = 0.9) => new T.MeshStandardMaterial({ color: c, roughness: r }), trim = std(0xf1e2c4, 0.7);

  const R = LOOKS.map((look, i) => {
    const G = new T.Group(); S.add(G); const add = (...a) => { const m = toy(...a); G.add(m); return m; };
    const box = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.receiveShadow = true; G.add(m); return m; };
    const paper = canvasTex(128, 128, (g) => { g.fillStyle = look.wall[0]; g.fillRect(0, 0, 128, 128); g.fillStyle = look.wall[1]; g.fillRect(0, 0, 64, 128); g.fillStyle = 'rgba(244,214,150,.28)'; g.beginPath(); g.arc(32, 32, 5, 0, 7); g.arc(96, 96, 5, 0, 7); g.fill(); }); paper.wrapS = paper.wrapT = T.RepeatWrapping; paper.repeat.set(7, 4); const wall = new T.MeshStandardMaterial({ map: paper, roughness: 0.95 });
    box(10, 0.2, 11, new T.MeshStandardMaterial({ map: floorT, roughness: 0.55 }), 0, -0.1, 0); box(10, 7, 0.2, wall, 0, 3.5, -5.3); box(10, 7, 0.2, wall, 0, 3.5, 5.3); box(0.2, 7, 11, wall, -5, 3.5, 0); box(0.2, 7, 11, wall, 5, 3.5, 0); box(10, 0.2, 11, std(0xcbb48c), 0, 6.6, 0);
    for (const z of [-5.17, 5.17]) { box(10, 0.32, 0.08, trim, 0, 0.16, z); box(10, 0.1, 0.08, trim, 0, 2.0, z); } for (const x of [-4.87, 4.87]) { box(0.08, 0.32, 11, trim, x, 0.16, 0); box(0.08, 0.1, 11, trim, x, 2.0, 0); }
    const rug = new T.Mesh(new T.CircleGeometry(2.3, 48), new T.MeshStandardMaterial({ map: canvasTex(512, 512, (g) => { ['#f0ddb2', '#8f1d2a', '#f0ddb2', '#27506a', '#8f1d2a'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.arc(256, 256, 256 - k * 44 - (k % 2) * 6, 0, 7); g.fill(); }); }), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, -0.9); rug.receiveShadow = true; G.add(rug);
    own(add('fireplace', 0, 0, -4.55, 0, 0.62), 'bulbR', 'bulbG', 'bulbY'); add('window', -2.6, 3.0, 5.15, Math.PI, 0.62); add('bookcase', 3.3, 0, 4.6, Math.PI, 0.62); add('armchair', 0, 0, 2.7, Math.PI, 1.12);
    const tree = add('bigtree', i ? -3.2 : 3.3, 0, i ? 2.6 : -3.4, 0, 0.42); const tb = own(tree, 'bulbR', 'bulbY'); halo(0xffd070, 1.8, G, tree.position.x, 3.85, tree.position.z, 0.7); add('giftC', tree.position.x - Math.sign(tree.position.x) * 1.1, 0, tree.position.z + 0.7, 0.4, 0.7);
    for (let k = 0; k < 12; k++) { const y = 0.7 + k * 0.24, r = 1.35 * (1 - y / 4.2) + 0.15, a = k * 2.4; halo(k % 3 ? 0xffb050 : 0xff5040, 0.45, G, tree.position.x + Math.cos(a) * r, y, tree.position.z + Math.sin(a) * r, 0.4); }
    const who = person(look); G.add(who.g);
    const base = add('present', 0, 0, 0, 0, 0.62), lid = add('present_lid', 0, 0, 0, 0, 0.62), pm = own(base, 'gpaper'), lm = own(lid, 'gpaper'); pm.gpaper.color.set(look.paper); lm.gpaper.color.set(look.paper);
    const plate = new T.Mesh(new T.PlaneGeometry(1, 0.2), new T.MeshBasicMaterial({ map: canvasTex(1024, 205, (g, w, h) => { g.fillStyle = '#d9a441'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 60); g.fill(); g.fillStyle = '#fff4d8'; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 48); g.fill(); letter(g, o.last[i], w - 40, h, 128); }), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); plate.renderOrder = 999; G.add(plate);
    const r = { G, who, base, lid, plate, tb, tree, seed: i, win: o.last[i] === o.winner, soot: sprites(G, 26, 0x4a4450), glow: halo(0xffd070, 2.2, G, 0, 0.3, -3.1, 0), zz: [] };
    if (r.win) {
      r.board = sign(o.winner, 2.9, 0.62, 0.36); r.board.position.set(0, 4.2, -4.02); G.add(r.board); const fr = new T.Mesh(new T.BoxGeometry(3.1, 0.8, 0.08), std(0xa86f16, 0.4)); fr.position.set(0, 4.2, -4.08); fr.castShadow = true; G.add(fr);
      r.phone = o.phone ? phone() : new T.Mesh(new T.IcosahedronGeometry(0.4), std(0xffcf5a, 0.2)); G.add(r.phone);
      if (o.phone) { const scr = new T.Mesh(new T.PlaneGeometry(0.44, 0.94), new T.MeshBasicMaterial({ map: canvasTex(440, 940, (g, w, h) => { const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#2b1a6b'); k.addColorStop(0.5, '#c23a6a'); k.addColorStop(1, '#ffb347'); g.fillStyle = k; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let q = 0; q < 26; q++) { g.globalAlpha = 0.3 + hash(q) * 0.5; g.beginPath(); g.arc(hash(q * 3) * w, hash(q * 7) * h, 3 + hash(q * 5) * 5, 0, 7); g.fill(); } g.globalAlpha = 1; letter(g, '1ST', w, 300, 210, '#fff', 250); letter(g, 'PRIZE', w, 200, 130, '#fff', 480); }), toneMapped: false })); scr.position.set(0, 0.5, 0.0385); r.phone.add(scr); }
      r.rays = new T.Group(); for (let k = 0; k < 12; k++) { const q = new T.Mesh(new T.PlaneGeometry(0.5, 4), new T.MeshBasicMaterial({ map: canvasTex(64, 256, (g) => { const a = g.createLinearGradient(0, 256, 0, 0); a.addColorStop(0, 'rgba(255,214,120,.75)'); a.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = a; g.beginPath(); g.moveTo(26, 256); g.lineTo(38, 256); g.lineTo(64, 0); g.lineTo(0, 0); g.fill(); }), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); q.position.y = 2; const h = new T.Group(); h.rotation.z = k * Math.PI / 6; h.add(q); r.rays.add(h); } G.add(r.rays);
      r.bits = sprites(G, 110, 0xffd27a, { glow: true });
    } else { r.pip = add('pip', 0, 0, 0, 0, 0.42); r.pip.getObjectByName('pip_lids').visible = false; r.puff = sprites(G, 16, 0xffffff); }
    return r;
  });

  /* ---------- What they both do ---------- */
  const step = curve([[0, 1.75], [C.rise + 0.9, 1.75], [C.walk, 1.45], [C.creak - 0.12, 0.05], [C.creak, 0], [C.creep, 0], [C.reach - 1.0, -1.95], [C.reach - 0.5, -2.3], [90, -2.3]]);
  const rock = (x, k) => Math.sin(x) * k, handZ = 0.62;
  function act(r, t0) {
    const w = r.who, t = t0 - r.seed * 0.11, awake = t > C.thud, up = seg(t, C.rise + 0.3, C.rise + 1.1), z = step(t), v = clamp(Math.abs(step(t + 0.06) - step(t - 0.06)) / 0.12 / 0.6), ph = z * 4.4, still = t > C.creak && t < C.creep, turned = seg(t, C.lift + 0.75, C.lift + 1.25), hold = seg(t, C.reach + 0.2, C.lift), side = r.seed ? -1 : 1;
    // jump out of the skin, then up on tiptoe
    const j = t - C.thud - 0.25, jolt = j > 0 && j < 0.5 ? Math.sin(j / 0.5 * Math.PI) * 0.42 : 0, tip = up * (1 - seg(t, C.reach - 0.4, C.reach)) * 0.07, joy = t > C.full - 0.3 ? (r.win ? 1 : 0) : 0, hop = joy * Math.abs(Math.sin((t - C.full) * 5.4)) * 0.42, sad = r.win ? 0 : seg(t, C.open + 0.5, C.open + 1.0);
    w.g.position.set(rock(ph / 2, 0.05) * v, mix(0.12, 0, up) + jolt + tip + 0.05 * Math.abs(Math.sin(ph)) * v + hop, turned > 0 ? mix(z, -2.05, turned) : z); const back = t < C.lift + 0.8;
    w.g.rotation.set(mix(-0.10, 0, up) * (back ? 1 : 0) + 0.13 * v + 0.62 * seg(t, C.reach - 0.1, C.reach + 0.5) * (1 - seg(t, C.lift - 0.2, C.lift + 0.5)), Math.PI * (1 - turned) + hop * 0.5, rock(ph / 2, 0.05) * v, 'YXZ');
    w.legs.forEach((l, k) => { const s = Math.sin(ph + k * Math.PI); l.rotation.x = mix(-1.5 + (j > 0 && t < C.rise ? 0.12 * Math.sin(t * 30 + k * 2) * Math.exp(-j * 1.6) : 0), 0, up) - Math.max(0, s) * 1.05 * v + Math.min(0, s) * -0.35 * v - (still && k ? 0.85 : 0) - hop * (k ? 1.1 : 0.3); });
    const shake = seg(t, C.shake, C.shake + 0.3) * (1 - seg(t, C.shake + 1.6, C.shake + 1.9)), pop = seg(t, C.open, C.open + 0.12);
    w.arms.forEach((a, k) => { const s = k ? -1 : 1, sneak = up * (1 - hold); a.rotation.set(-0.35 * (1 - up) - sneak * (1.0 + 0.22 * Math.sin(ph + k * Math.PI)) - hold * mix(1.32, k ? 2.8 : 2.5, joy) - (j > 0 && j < 0.6 ? 1.9 * Math.sin(j / 0.6 * Math.PI) : 0) + sad * 0.35 * k, 0, s * (0.12 + 0.10 * sneak - 0.10 * hold + joy * 0.35 + sad * 0.3 * k)); });
    // the head: asleep, wide awake, left, right, and a glance over the split at the other one
    const l1 = seg(t, C.look, C.look + 0.25) - seg(t, C.look + 0.75, C.look + 1.0), l2 = seg(t, C.look + 0.9, C.look + 1.15) - seg(t, C.look + 1.65, C.look + 1.95), peek = seg(t, C.hush + 0.5, C.hush + 0.75) - seg(t, C.hush + 1.35, C.hush + 1.6), dart = still ? Math.sign(Math.sin((t - C.creak) * 9)) * 0.45 : 0;
    w.head.rotation.set(awake ? 0.10 * v + 0.28 * hold * (1 - turned) + (0.32 * seg(t, C.crack - 0.2, C.crack + 0.2) - 0.35 * pop) * (1 - joy) - 0.12 * joy : 0.34 + 0.05 * Math.sin(t * 2), (l1 - l2) * 0.85 + dart + peek * 0.95 * side, (awake ? 0 : 0.22) + shake * 0.35 * side + sad * 0.16, 'YXZ');
    const blink = awake && t < C.hush && hash(Math.floor(t * 2.3) + r.seed * 9) < 0.14 && t % 0.435 < 0.12; w.lids.visible = !awake || blink; w.eyes.visible = !w.lids.visible; const wide = 1 + 0.42 * (awake ? Math.exp(-Math.max(0, j) * 1.1) : 0) + 0.32 * (still ? 1 : 0) + 0.38 * seg(t, C.crack, C.crack + 0.3) * (1 - joy); w.eyes.scale.set(1, wide, 1);
    w.brows.position.y = w.brow0 + (awake ? 0.06 * (wide - 1) * 2 : 0) + peek * -0.05; const mo = awake ? Math.max(Math.exp(-Math.max(0, j) * 1.3) * 1.5, still ? 0.8 : 0, 1.3 * seg(t, C.crack, C.crack + 0.3), 0.25) : 0.35 + 0.35 * Math.max(0, Math.sin(t * 2)); w.mouth.scale.set(joy ? 1.9 : 0.8 + mo * 0.3, joy ? 1.5 : Math.max(0.18, mo), 1);
    // the present: down the chimney, out onto the hearth, into the arms
    const f = t - C.drop, P = r.base.position, held = t > C.lift - 0.25, wob = shake * 0.09 * Math.sin(t * 38); r.base.visible = r.lid.visible = f > -0.12;
    if (!held) { const k = clamp((f + 0.1) / 0.22), b = clamp((f - 0.12) / 0.75); P.set(0, f < 0.12 ? mix(2.6, 0.3, k * k) : 0.3 * (1 - b) + 0.55 * Math.abs(Math.sin(b * Math.PI * 1.5)) * (1 - b), mix(-4.35, -3.12, ss(b))); r.base.rotation.set(b < 1 ? b * Math.PI * 2 : 0, 0, 0); if (b > 0 && b < 1) P.y += 0.22 * Math.sin(b * Math.PI * 2) ** 2; }
    else { const k = seg(t, C.lift - 0.25, C.lift + 0.45), fw = back ? -1 : 1, tz = w.g.position.z + fw * handZ, down = seg(t, C.full - 0.4, C.full - 0.1) * (r.win ? 1 : 0); P.set(shake * 0.50 * side + wob, mix(mix(0, 1.0, k) + shake * 0.62 + pop * -0.02, 0, down), mix(mix(-3.12, tz, k) - shake * 0.12, -1.05, down)); r.base.rotation.set(0, 0, shake * 0.22 * side + wob); }
    r.base.updateMatrixWorld(); const crack = seg(t, C.crack, C.crack + 0.35) * 0.10 + 0.03 * Math.sin(t * 40) * seg(t, C.crack + 0.8, C.open) * (t < C.open ? 1 : 0), fly = t - C.open;
    r.lid.position.set(0, 0.71 * 0.62 + crack, 0).applyQuaternion(r.base.quaternion).add(P); r.lid.quaternion.copy(r.base.quaternion); if (fly > 0) { r.lid.position.y = 1.44 + 6.5 * fly - 5.2 * fly * fly; r.lid.position.z -= 1.2 * fly; r.lid.position.x += side * 1.4 * fly; r.lid.rotation.set(fly * -5, fly * 3, 0); r.lid.visible = fly < 1.6; }
    const inBox = seg(t, C.crack, C.crack + 0.4), glow = held ? inBox * (r.win ? 1 : 1 - seg(t, C.open + 0.05, C.open + 0.3)) : seg(t, C.drop + 1.2, C.drop + 2.2) * (0.45 + 0.12 * Math.sin(t * 3)); r.glow.position.copy(P); r.glow.position.y += held ? 0.5 : 0.3; r.glow.material.opacity = glow * (held ? 0.85 - 0.55 * pop : 0.7) * (joy ? 0 : 1);
    r.soot.forEach((s, k) => { const g = f - hash(k) * 0.25, L = 1.9; s.visible = g > 0 && g < L; if (s.visible) { const a = hash(k * 3) * 6.28; s.position.set(Math.cos(a) * (0.3 + g * 1.0), 0.5 + hash(k * 5) * 0.8 + g * 0.35, -3.9 + g * 0.9 * hash(k * 7)); s.scale.setScalar(0.7 + g * 1.3); s.material.opacity = 0.7 * (1 - g / L); } });
    if (r.pip) { const e = t - C.open; r.pip.visible = e > 0; if (e > 0) { const q = 1 - Math.exp(-e * 5) * Math.cos(e * 15); r.pip.position.copy(P); r.pip.position.y += mix(-0.2, 0.22, q); r.pip.rotation.set(0, 0.15 * Math.sin(e * 6), 0.10 * Math.sin(e * 9) * Math.exp(-e * 0.5)); r.pip.scale.set(0.40, 0.40 * (0.8 + 0.25 * q), 0.40); } r.puff.forEach((s, k) => { const g = e - hash(k) * 0.08; s.visible = g > 0 && g < 0.9; if (s.visible) { const a = hash(k * 3) * 6.28; s.position.set(P.x + Math.cos(a) * g * 1.2, P.y + 0.5 + g, P.z + Math.sin(a) * g); s.scale.setScalar(0.4 + g); s.material.opacity = 0.6 * (1 - g / 0.9); } }); }
    if (r.phone) {
      const e = t - C.open, rise = seg(t, C.open, C.open + 0.9), own_ = seg(t, C.full - 0.35, C.full + 0.15); r.phone.visible = r.rays.visible = e > 0; r.phone.position.set(mix(P.x, 1.02, own_), mix(mix(P.y, 1.62, rise), 1.92 + hop, own_), mix(P.z, -1.75, own_)); r.phone.rotation.set(0, 6.283 * (1 - Math.pow(1 - clamp(e / 1.1), 2)) + 0.22 * Math.sin(t * 2) * own_, -0.10 * own_); if (own_ >= 1) r.phone.rotation.y = 0.24 * Math.sin((t - C.full) * 2.2);
      r.rays.position.copy(r.phone.position); r.rays.position.y += 0.5; r.rays.position.z -= 0.35; r.rays.rotation.z = t * 0.35; r.rays.scale.setScalar(0.62 * rise); const on = seg(t, C.full, C.full + 0.4); r.board.lit.opacity = on; r.board.lit.emissiveIntensity = 0.12 * on;
      r.bits.forEach((s, k) => { const g = t - C.open - 0.1 - hash(k) * 3.6, a = hash(k * 3) * 6.28, u = 0.8 + hash(k * 5) * 2.0, L = 1.9; s.visible = g > 0 && g < L; if (s.visible) { s.position.set(Math.cos(a) * u * g, 1.6 + (1.2 + hash(k * 7) * 2.6) * g - 1.9 * g * g, -1.6 + Math.sin(a) * u * g * 0.7); s.scale.setScalar(0.26 * (1 - g / L)); s.material.opacity = 1; s.material.color.setHex([0xffd27a, 0xff7a6a, 0x8affb0, 0x8ab8ff][k % 4]); } });
    }
    const party = joy ? Math.sin(t * 12) : 0; r.tb.bulbR.emissiveIntensity = 1.5 + party; r.tb.bulbY.emissiveIntensity = 1.5 - party; return { joy, glow, held, P };
  }

  /* ---------- The camera, the same in both rooms but mirrored ---------- */
  const z = (t) => step(t), film = shots([
    [0, 0, (t) => { const k = seg(t, C.split, C.thud); return [0.55, 1.55, mix(-1.9, -1.1, k), 0, 1.35, 2.7, 40]; }],
    [C.drop - 0.3, 0, (t) => { const k = seg(t, C.drop - 0.3, C.look - 0.2); return [-0.7, 1.35, mix(0.9, 0.5, k), 0, 0.95, -4.1, 46]; }],
    [C.look - 0.35, 0, (t) => { const k = seg(t, C.look - 0.3, C.rise + 0.3); return [0.1, 2.0, mix(-1.0, -0.6, k), 0, 1.98, 1.75, 36]; }],
    [C.rise + 0.3, 0.8, (t) => [0.55, 0.62, z(t) - 3.0, 0, 1.38, z(t), 50]],
    [C.creak + 0.15, 0.5, (t) => [0.2, 1.85, z(t) - 2.0, 0, 1.95, z(t), 38]],
    [C.creep, 0, (t) => [2.0, 2.7, z(t) + 1.75, 0.15, 0.75, -2.9, 46]],
    [C.reach - 0.55, 0, (t) => { const k = seg(t, C.reach - 0.5, C.lift + 0.8); return [mix(2.7, 2.4, k), 0.95, mix(-1.9, -2.2, k), 0, mix(0.95, 1.1, k), -3.1, 50]; }],
    [C.lift + 0.85, 0, (t) => { const k = seg(t, C.shake - 0.2, C.hush); return [0.45, 1.75, mix(1.7, 1.2, k), 0, 1.52, -2.0, 42]; }],
    [C.hush, 0, (t) => { const k = seg(t, C.hush, C.crack); return [0, 2.0, mix(0.55, 0.1, k), 0, 1.93, -2.0, 34]; }],
    [C.crack - 0.05, 0, (t) => { const k = seg(t, C.crack, C.open); return [0.25, mix(2.05, 2.0, k), mix(0.9, 0.35, k), 0, 1.62, -1.8, mix(42, 38, k)]; }],
    [C.open, 0.35, () => [0.15, 1.85, 1.25, 0, 1.72, -1.8, 44]],
    [C.full - 0.35, 0.9, (t) => { const k = seg(t, C.full, C.out); return [mix(-0.5, 0.5, k), 1.75, mix(3.3, 2.9, k), 0.1, 2.45, -2.2, 47]; }]
  ]);
  const look = V(), n = V();
  /* Draw both rooms over the picture so far. */
  return (cam, t) => {
    const W = 1920, H = 1080, inn = seg(t, C.split, C.split + 0.7), full = seg(t, C.full - 0.35, C.full + 0.35), w = R[0].win ? 0 : 1, edge = W / 2 + (w ? -1 : 1) * W / 2 * full;
    renderer.setScissorTest(true); renderer.autoClear = false;
    R.forEach((r, i) => {
      const main = r.win; let x = i ? W / 2 : 0, wd = W / 2; if (main && full > 0) { x = i ? edge : 0; wd = i ? W - edge : edge; } else if (full > 0) x += (w ? -1 : 1) * W / 2 * full; x += (i ? 1 : -1) * W / 2 * (1 - inn);
      if (x >= W || x + wd <= 0 || wd < 2) return;
      R.forEach((q) => { q.G.visible = q === r; }); const a = act(r, t), c = film(t); if (i && t < C.full - 0.35) { c[0] *= -1; c[3] *= -1; }
      const f = t - C.thud; rattle(c, t, 0.004 + (f > 0 ? 0.07 * Math.exp(-f * 3) : 0) + (t > C.drop ? 0.05 * Math.exp(-(t - C.drop) * 4) : 0) + 0.02 * seg(t, C.crack + 0.6, C.open) * (t < C.open ? 1 : 0)); cam.aspect = wd / H; aim(cam, c, look);
      const tw = seg(t, C.hush - 0.3, C.hush) * (1 - seg(t, C.open, C.open + 0.4)); hemi.intensity = mix(0.85, 0.42, tw) + a.joy * 0.15; sun.intensity = mix(1.15, 0.6, tw) + a.joy * 0.2; lamp.intensity = mix(16, 6, tw) * (f > 0 && f < 0.5 ? (Math.sin(f * 60) > 0 ? 1 : 0.25) : 1); fire.position.set(0, 0.8, -3.7); fire.intensity = 0;
      gold.position.copy(a.P); gold.position.y += a.held ? 0.85 : 0.5; gold.position.z += a.held ? 0.05 : 0.5; gold.intensity = a.glow * (a.held ? 4.5 : 5) + a.joy * 6; if (a.joy) gold.position.set(0.9, 2.3, -0.9);
      sun.follow(cam, look, V(i ? 5 : -5, 11, t > C.lift ? 7 : t > C.creep ? 5 : -5), 6);
      const h = Math.tan(cam.fov * Math.PI / 360), pw = Math.min(1.5, 2 * h * Math.min(cam.aspect, 0.9) * 0.74); r.plate.scale.setScalar(pw); n.set(0, -h * 0.80, -1).applyQuaternion(cam.quaternion).add(cam.position); r.plate.position.copy(n); r.plate.quaternion.copy(cam.quaternion); r.plate.material.opacity = seg(t, C.split + 0.4, C.split + 0.9) * (r.win ? 1 - seg(t, C.full - 0.35, C.full) : 1);
      renderer.setViewport(x, 0, wd, H); const sx = Math.max(0, x), ex = Math.min(W, x + wd); renderer.setScissor(sx, 0, ex - sx, H); renderer.clear(); renderer.render(S, cam);
    });
    if (inn > 0.98 && full < 1) { renderer.setScissor(clamp(edge - 5, 0, W - 10), 0, 10, H); renderer.setClearColor(0xffd98a, 1); renderer.clear(); renderer.setClearColor(0x000000, 1); }
    renderer.setScissorTest(false); renderer.autoClear = true; renderer.setViewport(0, 0, W, H); cam.aspect = W / H;
  };
}
