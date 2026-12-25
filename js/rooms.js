/* The end of the 1st prize: the last two finalists, asleep in bed, side by side on a split screen.
   A thud, a creaking door, a very careful walk to the fireplace, and two presents opened again and again. Only one holds the phone; the other holds an apple. */
import { T, V, clamp, ss, seg, mix, hash, curve, shots, toy, own, sign, letter, canvasTex, halos, reflections, moonlight, sprites, aim, rattle } from './stage3d.js?v=2027o';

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
    box(10, 0.2, 11, new T.MeshStandardMaterial({ map: floorT, roughness: 0.55 }), 0, -0.1, 0); box(10, 7, 0.2, wall, 0, 3.5, -5.3); for (const q of [-1, 1]) box(4.2, 7, 0.2, wall, q * 2.9, 3.5, 5.3); box(1.7, 3.8, 0.2, wall, 0, 5.05, 5.3); box(0.2, 7, 11, wall, -5, 3.5, 0); box(0.2, 7, 11, wall, 5, 3.5, 0); box(10, 0.2, 11, std(0xcbb48c), 0, 6.6, 0);
    box(10, 0.32, 0.08, trim, 0, 0.16, -5.17); box(10, 0.1, 0.08, trim, 0, 2.0, -5.17); for (const q of [-1, 1]) { box(4.1, 0.32, 0.08, trim, q * 2.95, 0.16, 5.17); box(4.1, 0.1, 0.08, trim, q * 2.95, 2.0, 5.17); } for (const x of [-4.87, 4.87]) { box(0.08, 0.32, 11, trim, x, 0.16, 0); box(0.08, 0.1, 11, trim, x, 2.0, 0); }
    const rug = new T.Mesh(new T.CircleGeometry(2.3, 48), new T.MeshStandardMaterial({ map: canvasTex(512, 512, (g) => { ['#f0ddb2', '#8f1d2a', '#f0ddb2', '#27506a', '#8f1d2a'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.arc(256, 256, 256 - k * 44 - (k % 2) * 6, 0, 7); g.fill(); }); }), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, -0.9); rug.receiveShadow = true; G.add(rug);
    own(add('fireplace', 0, 0, -4.55, 0, 0.62), 'bulbR', 'bulbG', 'bulbY'); box(3.09, 1.0, 0.67, std(0xb3a892), 0, 6.1, -4.435); add('window', -2.6, 3.0, 5.15, Math.PI, 0.62); add('bookcase', 3.3, 0, 4.6, Math.PI, 0.62); add('armchair', i ? 3.4 : -3.3, 0, 0.6, i ? -1.9 : 1.9, 1.05);
    const door = (() => { const g = add('door', 0, 0, 5.24, Math.PI, 1.0); g.scale.y = 1.16; return g; })().getObjectByName('door_leaf'); { const lit_ = new T.MeshStandardMaterial({ color: 0xd8a868, roughness: 1, emissive: 0xffa850, emissiveIntensity: 0.35 }); box(2.6, 0.1, 2.6, lit_, 0, -0.05, 6.6); box(2.8, 4.4, 0.1, lit_, 0, 2.2, 7.9); for (const q of [-1, 1]) box(0.1, 4.4, 2.6, lit_, q * 1.35, 2.2, 6.6); }
    const tree = add('bigtree', i ? -3.2 : 3.3, 0, i ? 2.6 : -3.4, 0, 0.42); const tb = own(tree, 'bulbR', 'bulbY'); halo(0xffd070, 1.8, G, tree.position.x, 3.85, tree.position.z, 0.7); add('giftC', tree.position.x - Math.sign(tree.position.x) * 1.1, 0, tree.position.z + 0.7, 0.4, 0.7);
    for (let k = 0; k < 12; k++) { const y = 0.7 + k * 0.24, r = 1.35 * (1 - y / 4.2) + 0.15, a = k * 2.4; halo(k % 3 ? 0xffb050 : 0xff5040, 0.45, G, tree.position.x + Math.cos(a) * r, y, tree.position.z + Math.sin(a) * r, 0.4); }
    const who = person(look); G.add(who.g);
    // the bedroom next door
    const Bd = new T.Group(); S.add(Bd); { const bx = (w, h, d, m, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.receiveShadow = true; Bd.add(q); return q; }; bx(9, 0.2, 9, new T.MeshStandardMaterial({ map: floorT, roughness: 0.55 }), 0, -0.1, 1); bx(9, 6, 0.2, wall, 0, 3, -2.3); bx(0.2, 6, 9, wall, -3.6, 3, 1); bx(0.2, 6, 9, wall, 3.6, 3, 1); bx(9, 0.32, 0.08, trim, 0, 0.16, -2.16); Bd.add(toy('bed', 0, 0, 0, 0, 1.15), toy('window', i ? 2.35 : -2.35, 3.0, -2.15, 0, 0.55), toy('bigtree', i ? -2.5 : 2.5, 0, -0.9, 0, 0.2)); }
    const quilt = toy('quilt', 0, 0, 0, 0, 1.15); quilt.scale.y = 1.5; Bd.add(quilt); const zs = [0, 1, 2].map(() => { const q = new T.Sprite(new T.SpriteMaterial({ map: canvasTex(128, 128, (g) => letter(g, 'Z', 200, 128, 120, '#eaf0ff')), transparent: true, depthWrite: false })); Bd.add(q); return q; });
    const base = add('present', 0, 0, 0, 0, 0.62), lid = add('present_lid', 0, 0, 0, 0, 0.62), pm = own(base, 'gpaper'), lm = own(lid, 'gpaper'); pm.gpaper.color.set(look.paper); lm.gpaper.color.set(look.paper);
    const plate = new T.Mesh(new T.PlaneGeometry(1, 0.2), new T.MeshBasicMaterial({ map: canvasTex(1024, 205, (g, w, h) => { g.fillStyle = '#d9a441'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 60); g.fill(); g.fillStyle = '#fff4d8'; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 48); g.fill(); letter(g, o.last[i], w - 40, h, 128); }), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); plate.renderOrder = 999; G.add(plate);
    const r = { G, who, base, lid, plate, tb, tree, seed: i, win: o.last[i] === o.winner, soot: sprites(G, 26, 0x4a4450), glow: halo(0xffd070, 2.2, G, 0, 0.3, -3.1, 0), Bd, quilt, zs, door };
    if (r.win) {
      r.board = sign(o.winner, 2.9, 0.62, 0.36); r.board.position.set(-0.25, 4.55, -3.98); G.add(r.board); const fr = new T.Mesh(new T.BoxGeometry(3.1, 0.8, 0.08), std(0xa86f16, 0.4)); fr.position.set(-0.25, 4.55, -4.04); fr.castShadow = true; G.add(fr);
      r.phone = o.phone ? phone() : new T.Mesh(new T.IcosahedronGeometry(0.4), std(0xffcf5a, 0.2)); G.add(r.phone);
      r.rays = new T.Group(); for (let k = 0; k < 12; k++) { const q = new T.Mesh(new T.PlaneGeometry(0.5, 4), new T.MeshBasicMaterial({ map: canvasTex(64, 256, (g) => { const a = g.createLinearGradient(0, 256, 0, 0); a.addColorStop(0, 'rgba(255,214,120,.75)'); a.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = a; g.beginPath(); g.moveTo(26, 256); g.lineTo(38, 256); g.lineTo(64, 0); g.lineTo(0, 0); g.fill(); }), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); q.position.y = 2; const h = new T.Group(); h.rotation.z = k * Math.PI / 6; h.add(q); r.rays.add(h); } G.add(r.rays);
      r.bits = sprites(G, 110, 0xffd27a, { glow: true });
    } else { r.apple = add('apple', 0, 0, 0, 0, 0.6); r.puff = sprites(G, 16, 0xffffff); }
    return r;
  });

  /* ---------- What they both do ---------- */
  const step = curve([[0, 6.7], [C.door + 1.6, 6.7], [C.door + 2.4, 5.75], [C.walk, 5.5], [C.creak - 0.12, 1.25], [C.creak, 1.2], [C.creep, 1.2], [C.reach - 1.0, -1.95], [C.reach - 0.5, -2.12], [130, -2.12]]);
  // the opening, told eight times over: [from, to, how far the lid gets]
  const X = C.crack, TAKE = [[X, X + 1.0, 0.30, 'front'], [X + 1.0, X + 1.8, 0.42, 'side'], [X + 1.8, X + 2.45, 0.5, 'eyes'], [X + 2.45, X + 3.0, 0.62, 'lid'], [X + 3.0, X + 3.45, 0.7, 'eyes2'], [X + 3.45, X + 3.9, 0.75, 'box'], [X + 3.9, C.hold, 0.8, 'eyes3']], take = (t) => TAKE.find((k) => t >= k[0] && t < k[1]);
  const inBed = (t) => t < C.drop - 0.3 || (t >= C.look - 0.25 && t < C.door);
  const rock = (x, k) => Math.sin(x) * k, handZ = 0.80;
  function act(r, t0) {
    const w = r.who, t = t0 < C.crack ? t0 - r.seed * 0.11 : t0, awake = t > C.thud, bed = inBed(t0), up = 1, z = step(t), v = clamp(Math.abs(step(t + 0.06) - step(t - 0.06)) / 0.12 / 0.6), ph = z * 4.4, still = t > C.creak && t < C.creep, turned = seg(t, C.lift + 0.75, C.lift + 1.25), hold = seg(t, C.reach + 0.2, C.lift), side = r.seed ? -1 : 1;
    // jump out of the skin, then up on tiptoe
    const j = t - C.thud - (bed ? 0.12 : 99), jolt = j > 0 && j < 0.5 ? Math.sin(j / 0.5 * Math.PI) * 0.42 : 0, tip = (t > C.walk ? 1 : 0) * (1 - seg(t, C.reach - 0.4, C.reach)) * 0.07, joy = t > C.full - 0.3 ? (r.win ? 1 : 0) : 0, hop = joy * Math.abs(Math.sin((t - C.full) * 5.4)) * 0.42, sad = r.win ? 0 : seg(t, C.open + 0.5, C.open + 1.0);
    w.g.position.set(rock(ph / 2, 0.05) * v, mix(0.12, 0, up) + jolt + tip + 0.05 * Math.abs(Math.sin(ph)) * v + hop, turned > 0 ? mix(z, -2.05, turned) : z); const back = t < C.lift + 0.8;
    w.g.rotation.set(mix(-0.10, 0, up) * (back ? 1 : 0) + 0.13 * v + 0.50 * seg(t, C.reach - 0.1, C.reach + 0.5) * (1 - seg(t, C.lift - 0.2, C.lift + 0.5)), Math.PI * (1 - turned) + hop * 0.5, rock(ph / 2, 0.05) * v, 'YXZ');
    const peep = seg(t, C.door + 1.0, C.door + 1.6) * (1 - seg(t, C.walk - 0.5, C.walk)); if (peep > 0) { w.g.position.x += 0.05 * side * peep; w.g.rotation.z += 0.09 * side * peep; }
    r.door.rotation.y = -1.85 * (0.16 * seg(t, C.door + 0.35, C.door + 0.9) + 0.84 * seg(t, C.door + 1.2, C.door + 2.3));
    w.legs.forEach((l) => { l.visible = true; });
    w.legs.forEach((l, k) => { const s = Math.sin(ph + k * Math.PI); l.rotation.x = mix(-1.5 + (j > 0 && t < C.door ? 0.12 * Math.sin(t * 30 + k * 2) * Math.exp(-j * 1.6) : 0), 0, up) - Math.max(0, s) * 1.05 * v + Math.min(0, s) * -0.35 * v - (still && k ? 0.85 : 0) - hop * (k ? 1.1 : 0.3); });
    const shake = seg(t, C.shake, C.shake + 0.3) * (1 - seg(t, C.shake + 1.6, C.shake + 1.9)), pop = seg(t, C.open, C.open + 0.12), tk = take(t), amount = tk ? tk[2] * Math.pow(clamp((t - tk[0]) / (tk[1] - tk[0])), 1.3) : t >= C.hold && t < C.open ? 0.02 : 0;
    w.arms.forEach((a, k) => { const s = k ? -1 : 1, sneak = up * (1 - hold); a.rotation.set(-0.35 * (1 - up) - sneak * (1.0 + 0.22 * Math.sin(ph + k * Math.PI)) - hold * (1 + 0.20 * shake) * mix(1.32, k ? 2.8 : 2.5, joy) - (j > 0 && j < 0.6 ? 1.9 * Math.sin(j / 0.6 * Math.PI) : 0) + sad * 0.35 * k, 0, s * (0.12 + 0.10 * sneak - 0.10 * hold + joy * 0.35 + sad * 0.3 * k)); });
    // the head: asleep, wide awake, left, right, and a glance over the split at the other one
    const l1 = seg(t, C.look, C.look + 0.25) - seg(t, C.look + 0.75, C.look + 1.0), l2 = seg(t, C.look + 0.9, C.look + 1.15) - seg(t, C.look + 1.65, C.look + 1.95), peek = seg(t, C.hush + 0.5, C.hush + 0.75) - seg(t, C.hush + 1.35, C.hush + 1.6), dart = still ? Math.sign(Math.sin((t - C.creak) * 9)) * 0.45 : peep > 0.5 ? 0.5 * Math.sin((t - C.door) * 4.2) : 0, stare = r.win ? 0 : seg(t, C.open + 1.1, C.open + 1.35);
    w.head.rotation.set(awake ? 0.10 * v + 0.28 * hold * (1 - turned) + (0.32 * seg(t, C.crack - 0.2, C.crack + 0.2) - 0.35 * pop * (r.win ? 1 : stare)) * (1 - joy) - 0.12 * joy : 0.34 + 0.05 * Math.sin(t * 2), (l1 - l2) * 0.85 + dart + peek * 0.95 * side, (awake ? 0 : 0.22) + shake * 0.35 * side + sad * 0.16, 'YXZ');
    w.brows.visible = !(bed && !awake); const blink = awake && t > C.thud + 1.5 && t < C.hush && hash(Math.floor(t * 2.3) + r.seed * 9) < 0.14 && t % 0.435 < 0.12; w.lids.visible = !awake || blink; w.eyes.visible = !w.lids.visible; const wide = 1 + 0.42 * (awake ? Math.exp(-Math.max(0, j) * 1.1) : 0) + 0.32 * (still ? 1 : 0) + 0.38 * seg(t, C.crack, C.crack + 0.3) * (1 - joy) * (1 - stare); w.eyes.scale.set(1, Math.min(1.2, wide), 1);
    w.brows.position.y = w.brow0 + (awake ? 0.02 : 0) + peek * -0.05; const mo = awake ? Math.max(Math.exp(-Math.max(0, j) * 1.3) * 1.5, still ? 0.8 : 0, 1.3 * seg(t, C.crack, C.crack + 0.3) * (1 - stare), 0.25) : 0.35 + 0.35 * Math.max(0, Math.sin(t * 2)); w.mouth.scale.set(joy ? 1.9 : 0.8 + mo * 0.3, joy ? 1.5 : Math.max(0.18, mo), 1);
    // the present: down the chimney, out onto the hearth, into the arms
    const f = t - C.drop, P = r.base.position, held = t > C.lift - 0.25, wob = shake * 0.09 * Math.sin(t * 38); r.base.visible = r.lid.visible = f > -0.12;
    if (!held) { const k = clamp((f + 0.1) / 0.22), b = clamp((f - 0.12) / 0.75); P.set(0, f < 0.12 ? mix(2.6, 0.3, k * k) : 0.3 * (1 - b) + 0.55 * Math.abs(Math.sin(b * Math.PI * 1.5)) * (1 - b), mix(-4.58, -3.12, ss(b))); r.base.rotation.set(b < 1 ? b * Math.PI * 2 : 0, 0, 0); if (b > 0 && b < 1) P.y += 0.22 * Math.sin(b * Math.PI * 2) ** 2; }
    else { const k = seg(t, C.lift - 0.25, C.lift + 0.45), yaw = w.g.rotation.y, tz = w.g.position.z + Math.cos(yaw) * handZ, tx = Math.sin(yaw) * handZ * k, down = seg(t, C.full - 0.4, C.full - 0.1) * (r.win ? 1 : 0); P.set(tx + shake * 0.10 * side + wob, mix(mix(0, 1.0, k) + shake * 0.22 + pop * -0.02, 0, down), mix(mix(-3.12, tz, k) - shake * 0.12, -1.05, down)); r.base.rotation.set(0, back ? yaw - Math.PI : yaw, shake * 0.22 * side + wob); }
    r.base.updateMatrixWorld(); const crack = amount * 0.55 + (tk ? 0.012 * Math.sin(t * 60) : 0), fly = t - C.open;
    r.lid.position.set(0, 0.71 * 0.62 + crack, 0).applyQuaternion(r.base.quaternion).add(P); r.lid.quaternion.copy(r.base.quaternion); if (fly > 0) { r.lid.position.y = 1.44 + 6.5 * fly - 5.2 * fly * fly; r.lid.position.z -= 1.2 * fly; r.lid.position.x += side * 1.4 * fly; r.lid.rotation.set(fly * -5, fly * 3, 0); r.lid.visible = fly < 1.6; }
    if (tk && /^eyes/.test(tk[3])) r.lid.visible = false;
    const inBox = tk ? 0.25 + 0.95 * amount : t >= C.open ? 1 : 0, glow = held ? Math.max(0.45 * (1 - seg(t, C.lift - 0.25, C.lift + 0.6)), inBox) * (r.win ? 1 : 1 - seg(t, C.open + 0.05, C.open + 0.3)) : seg(t, C.drop + 1.2, C.drop + 2.2) * (0.45 + 0.12 * Math.sin(t * 3)); r.glow.position.copy(P); r.glow.position.y += held ? 0.5 : 0.3; r.glow.material.opacity = glow * (held ? 0.85 - 0.55 * pop : 0.7) * (joy ? 0 : 1);
    r.soot.forEach((s, k) => { const g = f - hash(k) * 0.25, L = 1.9; s.visible = g > 0 && g < L; if (s.visible) { const a = hash(k * 3) * 6.28; s.position.set(Math.cos(a) * (0.3 + g * 1.0), 0.5 + hash(k * 5) * 0.8 + g * 0.35, -3.9 + g * 0.9 * hash(k * 7)); s.scale.setScalar(0.7 + g * 1.3); s.material.opacity = 0.7 * (1 - g / L); } });
    if (r.apple) { const e = t - C.open; r.apple.visible = e > -0.02; { const q = seg(e, 0, 0.8), b = e > 0.8 ? 0.10 * Math.abs(Math.sin((e - 0.8) * 5)) * Math.exp(-(e - 0.8) * 2) : 0; r.apple.position.copy(P); r.apple.position.y += mix(0.02, 0.46, q) + b; r.apple.rotation.set(0.12, e * 1.4, 0.05 * Math.sin(e * 3)); } r.puff.forEach((s, k) => { const g = e - hash(k) * 0.08; s.visible = g > 0 && g < 0.9; if (s.visible) { const a = hash(k * 3) * 6.28; s.position.set(P.x + Math.cos(a) * g * 1.2, P.y + 0.5 + g, P.z + Math.sin(a) * g); s.scale.setScalar(0.4 + g); s.material.opacity = 0.6 * (1 - g / 0.9); } }); }
    if (r.phone) {
      const e = t - C.open, rise = seg(t, C.open, C.open + 0.9), own_ = seg(t, C.full - 0.35, C.full + 0.15); r.phone.visible = r.rays.visible = e > 0; const by = -0.40 * side * seg(t, C.open + 1.3, C.open + 1.9); void 0; r.phone.position.set(mix(P.x + (side > 0 ? 0.52 * seg(t, C.open + 1.3, C.open + 1.9) : by), 1.02, own_), mix(mix(P.y, 1.50, rise), 1.92 + hop, own_), mix(P.z, -1.75, own_)); r.phone.rotation.set(0, -1.1 * (1 - ss(clamp(e / 0.6))) + 0.22 * Math.sin(t * 2) * own_, -0.10 * own_); if (own_ >= 1) r.phone.rotation.y = 0.24 * Math.sin((t - C.full) * 2.2);
      r.rays.position.copy(r.phone.position); r.rays.position.y += 0.5; r.rays.position.z -= 1.35; r.rays.rotation.z = t * 0.35; r.rays.scale.setScalar(0.62 * rise); const on = seg(t, C.full, C.full + 0.4); r.board.lit.opacity = on; r.board.lit.emissiveIntensity = 0.12 * on;
      r.bits.forEach((s, k) => { const g = t - C.open - 0.1 - hash(k) * 3.6, a = hash(k * 3) * 6.28, u = 0.8 + hash(k * 5) * 2.0, L = 1.9; s.visible = g > 0 && g < L; if (s.visible) { s.position.set(Math.cos(a) * u * g, 1.6 + (1.2 + hash(k * 7) * 2.6) * g - 1.9 * g * g, -1.6 + Math.sin(a) * u * g * 0.7); s.scale.setScalar(0.26 * (1 - g / L)); s.material.opacity = 1; s.material.color.setHex([0xffd27a, 0xff7a6a, 0x8affb0, 0x8ab8ff][k % 4]); } });
    }
    const party = joy ? Math.sin(t * 12) : 0; r.tb.bulbR.emissiveIntensity = 1.5 + party; r.tb.bulbY.emissiveIntensity = 1.5 - party; 
    if (bed) {                                                          // under the quilt; then bolt upright
      const sit = seg(t, C.thud + 0.10, C.thud + 0.42), th = mix(-Math.PI / 2 + 0.03 * Math.sin(t * 2), 0, sit), up_ = 1.02 + jolt * 0.7; w.g.rotation.set(th, 0, 0); w.g.position.set(0, up_ - 0.8 * Math.cos(th), -0.08 - 0.8 * Math.sin(th)); w.legs.forEach((l) => { l.visible = false; }); w.arms.forEach((a, k) => { a.rotation.set(sit * (-0.5 - 1.7 * Math.max(0, Math.sin(clamp(j / 0.7) * Math.PI))), 0, (k ? -1 : 1) * (0.05 + 0.25 * sit)); });
      if (!sit) w.head.rotation.set(0.05 * Math.sin(t * 2), 0.25 * side, 0.1); r.quilt.position.set(0, jolt * 0.7, mix(0.42, 0.62, sit)); r.quilt.scale.y = mix(1.5 + 0.04 * Math.sin(t * 2), 1.15, sit); r.quilt.rotation.x = -0.10 * jolt * 4;
      r.zs.forEach((q, k) => { const g = ((t + k * 0.9 + r.seed * 0.4) % 2.7), v_ = t < C.thud; q.visible = v_; q.position.set(0.45 * side + 0.25 * Math.sin(g * 2) + g * 0.12 * side, 1.65 + g * 0.55, -1.1); q.scale.setScalar(0.22 + g * 0.16); q.material.opacity = Math.min(1, g * 3) * (1 - g / 2.7); }); r.base.visible = r.lid.visible = false;
    }
    return { joy, glow: bed ? 0 : glow, held, P, bed, tk };
  }

  /* ---------- The camera, the same in both rooms but mirrored ---------- */
  const z = (t) => step(t), film = shots([
    [0, 0, (t) => { const k = seg(t, C.split, C.thud); return [mix(0.95, 0.75, k), mix(3.9, 3.6, k), mix(2.3, 1.9, k), 0, 1.15, -0.75, 46]; }],
    [C.thud - 0.02, 0, (t) => { const k = seg(t, C.thud, C.drop); return [0.2, 2.1, mix(2.9, 2.6, k), 0, 1.85, -0.2, 46]; }],
    [C.drop - 0.3, 0, (t) => { const k = seg(t, C.drop - 0.3, C.look - 0.2); return [-0.7, 1.35, mix(0.9, 0.5, k), 0, 0.95, -4.1, 46]; }],
    [C.look - 0.25, 0, (t) => { const k = seg(t, C.look, C.door); return [0.1, 2.35, mix(2.2, 1.8, k), 0, 2.2, -0.1, 38]; }],
    [C.door, 0, (t) => { const k = seg(t, C.door, C.walk); return [0.35, mix(1.35, 1.6, k), mix(0.6, 2.0, k), 0, mix(1.35, 1.55, k), 5.3, 42]; }],
    [C.walk - 0.1, 0.9, (t) => [0.55, 0.62, z(t) - 3.0, 0, 1.38, z(t), 50]],
    [C.creak + 0.15, 0.5, (t) => [0.2, 1.85, z(t) - 2.0, 0, 1.95, z(t), 38]],
    [C.creep, 0, (t) => [2.0, 2.85, z(t) + 1.9, 0.15, 1.0, -2.9, 52]],
    [C.reach - 0.55, 0, (t) => { const k = seg(t, C.reach - 0.5, C.lift + 0.8); return [mix(2.7, 2.4, k), 0.95, mix(-1.9, -2.2, k), 0, mix(1.2, 1.35, k), -2.95, 56]; }],
    [C.lift + 0.85, 0, (t) => { const k = seg(t, C.shake - 0.2, C.hush); return [0.45, 1.75, mix(1.7, 1.2, k), 0, 1.52, -2.0, 42]; }],
    [C.hush, 0, (t) => { const k = seg(t, C.hush, C.crack); return [0, 2.0, mix(0.55, 0.1, k), 0, 1.93, -2.0, 34]; }],
    [C.crack - 0.05, 0, (t) => {
      const k = take(t), u = k ? clamp((t - k[0]) / (k[1] - k[0])) : 0; return { front: () => [0.25, 2.05, mix(0.95, 0.6, u), 0, 1.62, -1.8, 40, 0], side: () => [mix(2.15, 1.8, u), 0.95, mix(-0.6, -0.9, u), 0, 1.5, -1.5, 47, 0.12], top: () => [0.02, mix(3.9, 3.3, u), -0.95, 0, 1.3, -1.42, 40, 0.1 * u], eyes: () => [0, 1.98, mix(-0.35, -0.55, u), 0, 2.02, -2.05, 32, 0],
        lid: () => [mix(-1.0, -0.8, u), 1.62, -0.45, 0, 1.48, -1.27, 38, -0.12], eyes2: () => [0.75, 1.86, -0.40, 0, 2.02, -2.05, 34, 0.22], box: () => [0, 1.55, mix(-0.1, -0.3, u), 0, 1.46, -1.26, 40, 0], eyes3: () => [0, 2.03, 0.15, 0, 2.05, -2.05, mix(25, 18, u), 0] }[k ? k[3] : 'front']();
    }],
    [C.hold, 0, (t) => [0.1, 1.95, mix(0.9, 0.7, seg(t, C.hold, C.open)), 0, 1.62, -1.8, 40]],
    [C.open, 0.25, (t) => [0.15, 1.85, mix(1.05, 0.8, seg(t, C.open, C.full)), 0, 1.68, -1.8, 43]],
    [C.full - 0.35, 0.9, (t) => { const k = seg(t, C.full, C.out); return [mix(-0.5, 0.5, k), 1.75, mix(3.3, 2.9, k), 0.1, 2.65, -2.2, 49]; }]
  ]);
  const look = V(), n = V();
  // anime speed lines, redrawn a dozen times a second
  const RUSH = [0, 1, 2].map((v) => canvasTex(512, 576, (g, w, h) => { g.translate(w / 2, h / 2); for (let i = 0; i < 110; i++) { const a = hash(i * 3.1 + v * 50) * 6.283, r0 = 200 + hash(i * 7.3 + v * 11) * 120, wd = 0.006 + hash(i * 1.9 + v) * 0.022; g.fillStyle = `rgba(255,${235 + Math.floor(hash(i) * 20)},${190 + Math.floor(hash(i * 2) * 60)},${0.35 + hash(i * 5) * 0.55})`; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a - wd) * 520, Math.sin(a - wd) * 520); g.lineTo(Math.cos(a + wd) * 520, Math.sin(a + wd) * 520); g.fill(); } }));
  const rush = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: RUSH[0], transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 })); rush.renderOrder = 998; S.add(rush); const punch = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 })); punch.renderOrder = 1001; S.add(punch);
  const hall = new T.PointLight(0xffb060, 0, 9, 1.3); hall.position.set(0, 2.1, 6.7); S.add(hall);
  /* Draw both rooms over the picture so far. */
  return (cam, t, real = t) => {
    const W = 1920, H = 1080, inn = seg(t, C.split, C.split + 0.7), full = seg(t, C.full - 0.35, C.full + 0.35), w = R[0].win ? 0 : 1, edge = W / 2 + (w ? -1 : 1) * W / 2 * full;
    renderer.setScissorTest(true); renderer.autoClear = false;
    R.forEach((r, i) => {
      const main = r.win; let x = i ? W / 2 : 0, wd = W / 2; if (main && full > 0) { x = i ? edge : 0; wd = i ? W - edge : edge; } else if (full > 0) x += (w ? -1 : 1) * W / 2 * full; x += (i ? 1 : -1) * W / 2 * (1 - inn);
      if (x >= W || x + wd <= 0 || wd < 2) return;
      const bd = inBed(t); R.forEach((q) => { q.G.visible = q === r && !bd; q.Bd.visible = q === r && bd; }); (bd ? r.Bd : r.G).add(r.who.g, r.plate); const a = act(r, t), c = film(t); if (i && t < C.full - 0.35) { c[0] *= -1; c[3] *= -1; }
      const f = t - C.thud; rattle(c, real, 0.004 + (f > 0 ? 0.07 * Math.exp(-f * 3) : 0) + (t > C.drop ? 0.05 * Math.exp(-(t - C.drop) * 4) : 0) + (t > C.crack && t < C.hold ? 0.012 + 0.018 * (t - C.crack) / 4.4 : 0)); cam.aspect = wd / H; aim(cam, c, look);
      const tw = seg(t, C.hush - 0.3, C.hush) * (1 - seg(t, C.open, C.open + 0.4)); hemi.intensity = mix(0.85, 0.42, tw) + a.joy * 0.15; sun.intensity = mix(1.15, 0.6, tw) + a.joy * 0.2; lamp.position.set(t > C.reach - 0.55 && t < C.lift + 0.85 ? (i ? -3.1 : 3.1) : -3.1, 2.9, a.bed ? 1.2 : -2.6); hall.intensity = a.bed ? 0 : 26 * seg(t, C.door + 0.3, C.door + 1.6) * (1 - seg(t, C.creep - 0.1, C.creep)); lamp.intensity = (a.bed && t < C.thud ? 0.55 : !a.bed && t > C.door - 0.1 ? mix(0.5, 1, seg(t, C.creak - 0.6, C.creak + 0.2)) : 1) * mix(16, 6, tw) * (f > 0 && f < 0.5 ? (Math.sin(f * 20) > 0 ? 1 : 0.4) : 1); fire.position.set(0, 0.8, -3.7); fire.intensity = 0;
      gold.position.copy(a.P); gold.position.y += a.held ? 0.85 : 0.5; gold.position.z += a.held ? 0.05 : 0.5; gold.intensity = a.glow * (a.held ? 4.5 : 5) + a.joy * 6; if (a.joy) gold.position.set(0.9, 2.3, -0.9);
      sun.follow(cam, look, V(i ? 5 : -5, 11, a.bed ? 7 : t > C.lift ? 7 : t > C.creep || t < C.door ? 5 : -5), 6);
      const h = Math.tan(cam.fov * Math.PI / 360), pw = Math.min(1.5, 2 * h * Math.min(cam.aspect, 0.9) * 0.74); r.plate.scale.setScalar(pw); n.set(0, -h * 0.80, -1).applyQuaternion(cam.quaternion).add(cam.position); r.plate.position.copy(n); r.plate.quaternion.copy(cam.quaternion); { const q = a.tk, f_ = t - (q ? q[0] : t < C.open ? C.hold : C.open), on = q || (t > C.open && t < C.open + 0.5); rush.material.map = RUSH[Math.floor(real * 12) % 3]; rush.material.opacity = on ? (q ? 0.35 + 0.5 * clamp((t - C.crack) / 5) : 0.9 * (1 - (t - C.open) / 0.5)) : 0; punch.material.color.set(t >= C.hold && t < C.open ? 0x000000 : 0xffffff); punch.material.opacity = t >= C.crack && t < C.hold ? Math.max(0, mix(0.8, 0.35, clamp((t - C.crack) / 3)) - f_ * 7) : t >= C.hold && t < C.open ? 0.82 - 0.1 * seg(t, C.hold + 0.5, C.open) : t >= C.open ? Math.max(0, 1 - (t - C.open) * 3.2) : 0; for (const [m, d] of [[rush, 0.6], [punch, 0.55]]) { m.scale.set(2 * h * d * cam.aspect * 1.05, 2 * h * d * 1.05, 1); m.position.set(0, 0, -d).applyQuaternion(cam.quaternion).add(cam.position); m.quaternion.copy(cam.quaternion); m.visible = m.material.opacity > 0.01; } }
      r.plate.material.opacity = (t > C.crack && t < C.hold ? 0 : 1) * seg(t, C.split + 0.4, C.split + 0.9) * (r.win ? 1 - seg(t, C.full - 0.35, C.full) : 1);
      renderer.setViewport(x, 0, wd, H); const sx = Math.max(0, x), ex = Math.min(W, x + wd); renderer.setScissor(sx, 0, ex - sx, H); renderer.clear(); renderer.render(S, cam);
    });
    if (inn > 0.98 && full < 1) { renderer.setScissor(clamp(edge - 5, 0, W - 10), 0, 10, H); renderer.setClearColor(0xffd98a, 1); renderer.clear(); renderer.setClearColor(0x000000, 1); }
    renderer.setScissorTest(false); renderer.autoClear = true; renderer.setViewport(0, 0, W, H); cam.aspect = W / H;
  };
}
