// Akhiri Jung · Day 14 "HAMLA" (15 Dec 2026). ~37.5 s, 1080x1920, 30 fps, stickman engine.
// Story: the Day 13 vote was KHOLO 2, RUKO 0. Kaanta's cats ram through the old wall on frame 0. Bunty rips the tent open:
// nobody inside, only a tunnel hatch - the door that "opens from the inside". Cats pour out, but @om_thavait had said
// "keep someone at the back": his shield saves the camp. One fighting move per suited Mech Commander; the fake NAQSHA has
// led Kaanta straight under the net. Then the hood falls: two long rabbit ears. And Billa rises behind the wall.
// Vote: GADDAAR or BILLA.
import * as S from 'stick';
const {THREE} = S;
const {pose, face} = S;

const DUR = 37.5;
const stage = new S.Stage({duration: DUR, fps: 30});
const rig = S.sunRig(stage, {azimuth: 228, elevation: 21, area: 15, target: [-0.5, 0, 0.3], fogDensity: 0.008});
S.sky(stage, {sunDir: rig.dir, cover: 0.45});
S.hills(stage);
stage.look.saturation = 1.14; stage.look.tint = [1.07, 0.95, 0.85];

// ------------------------------------------------------------------ voice and beat times (from day08/audio)
export const V = {B0: 0.3, N1: 2.9, N2: 5.95, N3: 10.4, B1a: 13.45, B1b: 15.4, B1c: 17.3, B1d: 19.35, N4: 21.35, N5: 25.4, B2: 29.75, N6: 30.4};
export const T = {burst: -0.16, yell: 0.95, vote: 2.9, open: 5.7, hatch: 7.9, pour: 10.15, om: 13.95, dr: 15.95, rj: 18.2, net: 20.1, caught: 21.3, hood: 25.1, reveal: 26.75, ears: 27.6, quake: 30.1, paw1: 31.0, paw2: 31.4, eyes: 32.1, end: 33.3};

// ------------------------------------------------------------------ helpers
const put = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.multiplyScalar(s); stage.scene.add(o); return o; };
const sh = (m) => { m.castShadow = m.receiveShadow = true; return m; };
const mesh = (g, m) => sh(new THREE.Mesh(g, m));
const R = S.rng(808);
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

const stoneTex = (base, repeat) => S.canvasTex(512, (x, Sz) => {
  const r = S.rng(19); x.fillStyle = '#4b4238'; x.fillRect(0, 0, Sz, Sz);
  const rows = 8, h = Sz / rows;
  for (let j = 0; j < rows; j++) for (let i = -1; i < 5; i++) {
    const w = Sz / 4, ox = (j % 2) * w * 0.5, k = r();
    const c = new THREE.Color(base).offsetHSL(0, 0, (k - 0.5) * 0.12);
    x.fillStyle = '#' + c.getHexString(); x.beginPath(); x.roundRect(i * w + ox + 4, j * h + 4, w - 8, h - 8, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(i * w + ox + 6, j * h + 6, w - 12, 5);
    x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(i * w + ox + 6, j * h + h - 12, w - 12, 6);
  }
  for (let i = 0; i < 2500; i++) { x.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; x.fillRect(r() * Sz, r() * Sz, 2, 2); }
}, repeat);
const crackTex = (repeat) => S.canvasTex(512, (x, Sz) => {
  const r = S.rng(23); x.fillStyle = '#3c342c'; x.fillRect(0, 0, Sz, Sz);
  const rows = 8, h = Sz / rows;
  for (let j = 0; j < rows; j++) for (let i = -1; i < 5; i++) {
    if (r() < 0.12) continue;   // missing bricks
    const w = Sz / 4, ox = (j % 2) * w * 0.5, k = r();
    x.fillStyle = `rgb(${120 + k * 30},${104 + k * 26},${84 + k * 20})`; x.beginPath(); x.roundRect(i * w + ox + 5, j * h + 5, w - 10, h - 10, 6); x.fill();
    x.fillStyle = 'rgba(60,90,40,.35)'; if (r() < 0.3) x.fillRect(i * w + ox + 5, j * h + h - 16, w - 10, 10);   // moss
  }
  x.strokeStyle = '#1d1712'; x.lineWidth = 5;
  for (let c = 0; c < 4; c++) { let px = r() * Sz, py = 0; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 10; k++) { px += (r() - 0.5) * 70; py += Sz / 10; x.lineTo(px, py); } x.stroke(); }
}, repeat);

// ------------------------------------------------------------------ ground and walls
const groundMat = S.mat('#ffffff', {map: S.TEX.pavers([1.6, 1.6]), rough: 0.95, bump: 0.6});
const ground = mesh(new THREE.PlaneGeometry(60, 40), groundMat); ground.rotation.x = -Math.PI / 2; ground.castShadow = false; stage.add(ground);
const dirt = mesh(new THREE.CircleGeometry(4.2, 40), S.mat('#a88a64', {rough: 1})); dirt.rotation.x = -Math.PI / 2; dirt.position.set(-7.3, 0.005, -2.4); dirt.scale.y = 0.55; dirt.castShadow = false; stage.add(dirt);
S.pebbles(stage, [[-11, -3.6, -3.4, -0.6]], {count: 120, seed: 3});
S.pebbles(stage, [[-2, -2.6, 4.5, 1.6]], {count: 70, size: [0.02, 0.05], seed: 5});

function wall(x0, x1, z, h, tex, merlons = true) {
  const g = new THREE.Group(), w = x1 - x0, m = S.mat('#ffffff', {map: tex, rough: 0.92, bump: 1.4});
  const body = mesh(new THREE.BoxGeometry(w, h, 0.9), m); body.position.set((x0 + x1) / 2, h / 2, z); g.add(body);
  if (merlons) for (let x = x0 + 0.35; x < x1 - 0.2; x += 0.9) { const b = mesh(new THREE.BoxGeometry(0.5, 0.5, 0.9), m); b.position.set(x, h + 0.25, z); g.add(b); }
  stage.add(g); return g;
}
const STONE = stoneTex('#cbb89a', [3, 1]);
wall(-3.4, 9, -4.6, 3.3, STONE);
wall(-11.4, -7.8, -4.6, 2.9, crackTex([1.2, 1]), false);
wall(-6.2, -3.4, -4.6, 2.9, crackTex([1.0, 1]), false);
wall(-17, -11.4, -4.6, 3.3, STONE);
// the breach in the old wall, boarded with planks
const breach = new THREE.Group();
for (let i = 0; i < 4; i++) { const p = mesh(new THREE.BoxGeometry(1.75, 0.16, 0.08), S.mat('#ffffff', {map: S.TEX.wood('#8a5f35'), rough: 0.9})); p.position.set(0, 0.5 + i * 0.52, 0); p.rotation.z = (i % 2 ? 0.12 : -0.1) + (R() - 0.5) * 0.08; breach.add(p); }
put(breach, -7.0, 0, -4.35);
// towers at the ends with orange roofs (the Shield City look)
function tower(x, z, h = 5) {
  const g = new THREE.Group();
  const b = mesh(new THREE.CylinderGeometry(1.0, 1.1, h, 24), S.mat('#ffffff', {map: stoneTex('#ddd0b8', [3, 2]), rough: 0.9})); b.position.y = h / 2; g.add(b);
  const roof = mesh(new THREE.ConeGeometry(1.35, 1.9, 24), S.mat('#e5742f', {rough: 0.7})); roof.position.y = h + 0.95; g.add(roof);
  const flagPole = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8), S.mat('#5a3a22')); flagPole.position.y = h + 2.4; g.add(flagPole);
  return put(g, x, 0, z);
}
tower(-12.2, -4.7); tower(-2.6, -4.9, 5.6); tower(9.6, -4.7);

// ------------------------------------------------------------------ props
const wood = (c = '#a9773f') => S.mat('#ffffff', {map: S.TEX.wood(c), rough: 0.85});
function crate(s = 0.6) { const g = new THREE.Group(); const b = mesh(new THREE.BoxGeometry(s, s, s), wood('#b07f45')); b.position.y = s / 2; g.add(b);
  for (const [w, h, d, y] of [[s + 0.02, 0.07, s + 0.02, 0.05], [s + 0.02, 0.07, s + 0.02, s - 0.05]]) { const e = mesh(new THREE.BoxGeometry(w, h, d), wood('#6d4826')); e.position.y = y; g.add(e); }
  return g; }
function barrel() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.82, 20), wood('#8b5a2b')); b.position.y = 0.41; b.scale.set(1, 1, 1); g.add(b);
  for (const y of [0.14, 0.68]) { const r = mesh(new THREE.TorusGeometry(0.305, 0.022, 6, 24), S.mat('#3d3a36', {rough: 0.6, metal: 0.2})); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  return g; }
const flames = [];
function torch(h = 1.9) { const g = new THREE.Group(); const p = mesh(new THREE.CylinderGeometry(0.04, 0.05, h, 8), wood('#5a3a22')); p.position.y = h / 2; g.add(p);
  const cup = mesh(new THREE.CylinderGeometry(0.12, 0.07, 0.16, 12), S.mat('#3b3631', {metal: 0.2})); cup.position.y = h + 0.05; g.add(cup);
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 12), new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 1.3, 0.3), fog: false})); f.position.y = h + 0.3; g.add(f); flames.push(f);
  return g; }
function banner(seed = 1) {
  const g = new THREE.Group();
  const tex = canvas(256, 512, (x, w, h) => { x.fillStyle = '#e9862a'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4581d'; x.fillRect(0, 0, w, 26); x.fillRect(0, h - 70, w, 70);
    x.fillStyle = '#fff3dc'; // rabbit head emblem
    x.beginPath(); x.ellipse(w / 2, h * 0.5, 62, 56, 0, 0, 6.3); x.fill(); x.beginPath(); x.ellipse(w / 2 - 34, h * 0.3, 20, 64, -0.2, 0, 6.3); x.fill(); x.beginPath(); x.ellipse(w / 2 + 34, h * 0.3, 20, 64, 0.2, 0, 6.3); x.fill();
    x.fillStyle = '#c4581d'; x.beginPath(); x.arc(w / 2 - 22, h * 0.49, 9, 0, 6.3); x.arc(w / 2 + 22, h * 0.49, 9, 0, 6.3); x.fill(); });
  const cloth = mesh(new THREE.PlaneGeometry(0.9, 1.8, 1, 8), new THREE.MeshStandardMaterial({map: tex, side: THREE.DoubleSide, roughness: 0.9})); cloth.position.y = -0.9; g.add(cloth);
  const bar = mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), wood('#5a3a22')); bar.rotation.z = Math.PI / 2; g.add(bar);
  return g;
}
function bricks(n = 28, seed = 4) { const r = S.rng(seed), g = new THREE.Group(), m = S.mat('#b8744d', {rough: 0.9});
  for (let i = 0; i < n; i++) { const b = mesh(new THREE.BoxGeometry(0.34, 0.14, 0.17), m); const layer = Math.floor(i / 9); b.position.set((r() - 0.5) * (1.3 - layer * 0.35), 0.07 + layer * 0.14, (r() - 0.5) * (0.9 - layer * 0.25)); b.rotation.y = r() * 3; g.add(b); }
  return g; }
function plankPile() { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const p = mesh(new THREE.BoxGeometry(1.7, 0.06, 0.2), wood('#a3743f')); p.position.set(0, 0.04 + i * 0.065, (i % 3 - 1) * 0.22); p.rotation.y = (i % 2 ? 0.08 : -0.06); g.add(p); } return g; }
function bucket() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 16, 1, true), S.mat('#8f969c', {metal: 0.2, side: THREE.DoubleSide})); b.position.y = 0.15; g.add(b);
  const bot = mesh(new THREE.CircleGeometry(0.13, 16), S.mat('#6f757a')); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.01; g.add(bot);
  const mortar = mesh(new THREE.CircleGeometry(0.16, 16), S.mat('#c9c0ae')); mortar.rotation.x = -Math.PI / 2; mortar.position.y = 0.24; g.add(mortar); return g; }
function shovel() { const g = new THREE.Group(); const s = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 8), wood('#7a5130')); s.position.y = 0.65; g.add(s);
  const b = mesh(new THREE.BoxGeometry(0.24, 0.3, 0.03), S.mat('#7d8288', {metal: 0.2})); b.position.y = 0.02; g.add(b); g.rotation.z = 0.25; return g; }
function ladder(h = 2.6) { const g = new THREE.Group(), m = wood('#9b6a38'); for (const x of [-0.22, 0.22]) { const r = mesh(new THREE.BoxGeometry(0.06, h, 0.06), m); r.position.set(x, h / 2, 0); g.add(r); }
  for (let y = 0.3; y < h; y += 0.35) { const r = mesh(new THREE.BoxGeometry(0.44, 0.04, 0.05), m); r.position.y = y; g.add(r); } g.rotation.x = -0.28; return g; }
function sandbags(n = 7) { const g = new THREE.Group(), m = S.mat('#cdb88f', {rough: 1}); for (let i = 0; i < n; i++) { const b = mesh(new THREE.SphereGeometry(0.22, 16, 10), m); b.scale.set(1.25, 0.5, 0.75); const row = i < 4 ? 0 : 1; b.position.set((i % 4 - 1.5) * 0.48 + row * 0.24, 0.1 + row * 0.2, 0); g.add(b); } return g; }
function ropeCoil() { const g = new THREE.Group(), m = S.mat('#b8925b'); for (let i = 0; i < 4; i++) { const t = mesh(new THREE.TorusGeometry(0.26 - i * 0.012, 0.03, 8, 28), m); t.rotation.x = Math.PI / 2; t.position.y = 0.03 + i * 0.05; g.add(t); } return g; }
function spearRack() { const g = new THREE.Group(); const b = mesh(new THREE.BoxGeometry(1.2, 0.08, 0.12), wood('#6d4826')); b.position.y = 1.1; g.add(b);
  for (const x of [-0.6, 0.6]) { const l = mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), wood('#6d4826')); l.position.set(x, 0.6, 0); g.add(l); }
  for (let i = 0; i < 4; i++) { const s = spear(); s.position.set(-0.4 + i * 0.27, 0, 0.08); s.rotation.x = -0.12; g.add(s); } return g; }
function spear(h = 2.1) { const g = new THREE.Group(); const s = mesh(new THREE.CylinderGeometry(0.02, 0.02, h, 6), wood('#7a5130')); s.position.y = h / 2; g.add(s);
  const tip = mesh(new THREE.ConeGeometry(0.05, 0.2, 8), S.mat('#c9ced6', {metal: 0.2, rough: 0.4})); tip.position.y = h + 0.1; g.add(tip); return g; }
function candle(h = 0.16) { const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(0.025, 0.025, h, 10), S.mat('#f4ecd8')); c.position.y = h / 2; g.add(c);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({color: new THREE.Color(2.8, 1.6, 0.4), fog: false})); f.scale.y = 1.8; f.position.y = h + 0.03; g.add(f); flames.push(f); return g; }

// war table with the map
const table = new THREE.Group();
{ const top = mesh(new THREE.BoxGeometry(2.0, 0.08, 1.2), wood('#8b5a2b')); top.position.y = 0.84; table.add(top);
  for (const [x, z] of [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]]) { const l = mesh(new THREE.BoxGeometry(0.09, 0.8, 0.09), wood('#6d4826')); l.position.set(x, 0.4, z); table.add(l); } }
for (const [x, z] of [[-0.85, -0.45], [0.9, -0.48], [-0.9, 0.42]]) { const c = candle(); c.position.set(x, 0.88, z); table.add(c); }
const inkPot = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12), S.mat('#20262e')); inkPot.position.set(0.95, 0.92, 0.4); table.add(inkPot);
put(table, 0, 0, 0);

// net frame with Kaanta
const NET = {x: 2.9, z: -1.6, top: 3.05};
const frameG = new THREE.Group();
for (const x of [-1.05, 1.05]) { const p = mesh(new THREE.BoxGeometry(0.14, 3.2, 0.14), wood('#6d4826')); p.position.set(x, 1.6, 0); p.rotation.z = x > 0 ? 0.08 : -0.08; frameG.add(p); }
{ const b = mesh(new THREE.BoxGeometry(2.4, 0.16, 0.16), wood('#6d4826')); b.position.y = 3.15; frameG.add(b); }
put(frameG, NET.x, 0, NET.z);
const netG = new THREE.Group();
const NETTEX = canvas(512, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#4a3622'; x.lineWidth = 9; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } x.fillStyle = '#4a3622'; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { x.beginPath(); x.arc(i * 64, j * 64, 9, 0, 6.3); x.fill(); } });
NETTEX.wrapS = NETTEX.wrapT = THREE.RepeatWrapping; NETTEX.repeat.set(3, 2);
const netBall = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 20), new THREE.MeshStandardMaterial({map: NETTEX, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, roughness: 1}));
netBall.castShadow = true; netBall.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: NETTEX, alphaTest: 0.5});
netBall.scale.set(1, 1.12, 1); stage.add(netBall);   // Day 9: the empty net falls to the ground
const rope = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), S.mat('#b8925b')); rope.position.y = -0.5; netG.add(rope);
const cutFace = new THREE.Mesh(new THREE.CircleGeometry(0.032, 12), new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.9, 1.4), fog: false})); cutFace.rotation.x = Math.PI / 2; cutFace.position.y = -1.002; netG.add(cutFace);
netG.position.set(NET.x, NET.top, NET.z); stage.add(netG);

// main-area props
put(crate(0.62), -1.6, 0, -1.2, 0.3); put(crate(0.5), -1.55, 0.62, -1.2, 0.7); put(crate(0.55), 3.3, 0, -0.7, -0.2);
put(barrel(), -2.2, 0, -0.4); put(barrel(), 4.3, 0, -2.6); put(barrel(), 4.8, 0, -2.0);
put(spearRack(), 1.2, 0, -3.6, 0.0);
[[-1.2, -3.9], [1.9, -3.9], [5.0, -3.9], [-4.75, -3.95], [-10.2, -3.9]].forEach(([x, z]) => put(torch(), x, 0, z));
[[-0.2, 2.6, -4.12], [3.8, 2.6, -4.12], [7.5, 2.6, -4.12], [-14.2, 2.6, -4.12]].forEach(([x, y, z], i) => put(banner(i), x, y, z));
put(sandbags(), 6.3, 0, -3.3, 0.1);
// wall-repair site props (the vote choices live here)
const brickPile = put(bricks(30, 4), -10.6, 0, -2.6); put(bricks(16, 9), -9.9, 0, -3.5);
put(plankPile(), -8.8, 0, -3.65, 0.1); put(bucket(), -9.6, 0, -1.9); put(bucket(), -4.9, 0, -2.1); put(shovel(), -10.1, 0.55, -3.9, 0.3);
put(ladder(), -6.2, 0, -3.9, 0); put(ropeCoil(), -4.3, 0, -3.1);
for (const [x, z] of [[-4.7, -3.8], [-3.3, -3.8], [-3.4, -2.9]]) { const st = mesh(new THREE.ConeGeometry(0.05, 0.6, 6), wood('#7a5130')); st.position.set(x, 0.3, z); st.rotation.x = Math.PI; stage.add(st); }
put(crate(0.5), -11.3, 0, -1.4, 0.4); put(barrel(), -3.1, 0, -1.4);
S.grass(stage, [[-17, 4.5, 12, 12]], {count: 1800});
S.leaves(stage, {box: [[-12, 0.1, -4], [6, 5, 4]]});

// ------------------------------------------------------------------ characters (Akhiri look on the engine's stickman)
const CREAM = '#f3dfc0';
function rabbitEars(actor, o = {}) {
  const fm = (c) => S.flatMaterial(c, {lit: 0.42, glow: 0.6});
  const ears = [];
  for (const s of [1, -1]) {
    const e = new THREE.Group();
    const outer = S.inked(new THREE.SphereGeometry(1, 22, 16), fm(o.skin || CREAM), 0.012); outer.scale.set(0.075, 0.3, 0.045); outer.position.y = 0.26; e.add(outer);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), fm('#f0a29a')); inner.scale.set(0.045, 0.22, 0.02); inner.position.set(0, 0.26, 0.03); e.add(inner);
    e.position.set(s * 0.1, 0.18, -0.03); e.rotation.z = -s * (o.splay ?? 0.2); e.rotation.x = -0.12;
    actor.head.add(e); ears.push(e);
  }
  actor.ears = ears; return ears;
}
function catEars(actor, color) {
  const fm = (c) => S.flatMaterial(c, {lit: 0.42, glow: 0.6});
  const cone = (r, h) => new THREE.LatheGeometry([[0.001, h], [r * 0.2, h * 0.8], [r, 0], [0.001, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
  for (const s of [1, -1]) {
    const e = new THREE.Group();
    const outer = S.inked(cone(0.11, 0.22), fm(color), 0.011); outer.scale.z = 0.45; e.add(outer);
    const inner = new THREE.Mesh(cone(0.065, 0.15), fm('#f0a29a')); inner.scale.z = 0.3; inner.position.set(0, 0.01, 0.03); e.add(inner);
    e.position.set(s * 0.18, 0.15, 0); e.rotation.z = -s * 0.45; actor.head.add(e);
  }
}
// face extras drawn over the engine's face: nose, blush, whiskers, scar
function extras(actor, kind) {
  const orig = actor.drawFace.bind(actor);
  actor.drawFace = (t) => {
    const before = actor._faceKey; orig(t); if (actor._faceKey === before) return;
    const x = actor.faceCtx, Sz = 512, cx = Sz / 2;
    if (kind === 'rabbit') {
      x.fillStyle = 'rgba(240,130,130,.45)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * Sz * 0.27, Sz * 0.58, 30, 20, 0, 0, 6.3); x.fill(); }
      x.fillStyle = '#ee8f97'; x.strokeStyle = '#17131a'; x.lineWidth = 7; x.beginPath(); x.ellipse(cx, Sz * 0.565, 24, 17, 0, 0, 6.3); x.fill(); x.stroke();
    } else {
      x.fillStyle = '#f06a7a'; x.strokeStyle = '#17131a'; x.lineWidth = 7; x.beginPath(); x.moveTo(cx - 22, Sz * 0.55); x.lineTo(cx + 22, Sz * 0.55); x.lineTo(cx, Sz * 0.585); x.closePath(); x.fill(); x.stroke();
      x.lineWidth = 5; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { x.beginPath(); x.moveTo(cx + s * 60, Sz * 0.585 + k * 14); x.lineTo(cx + s * 175, Sz * 0.585 + k * 30); x.stroke(); }
      x.strokeStyle = '#c23a3a'; x.lineWidth = 9; x.beginPath(); x.moveTo(cx - 120, Sz * 0.24); x.lineTo(cx - 60, Sz * 0.5); x.stroke();   // scar over the eye
    }
    actor.faceTex.needsUpdate = true;
  };
}
function cape(actor, color = '#d9342b') {
  const g = new THREE.CylinderGeometry(0.22, 0.34, 0.95, 20, 4, true, Math.PI - 1.15, 2.3);
  const c = S.inked(g, Object.assign(S.flatMaterial(color, {lit: 0.42, glow: 0.6}), {side: THREE.DoubleSide}), 0.01);
  c.position.set(0, 0.07, -0.02); actor.body.add(c); actor.cape = c; return c;
}
function goggles(actor) {
  const fm = (c) => S.flatMaterial(c, {lit: 0.42, glow: 0.6});
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.272, 0.022, 8, 40), fm('#7a4a2b')); strap.rotation.x = Math.PI / 2 - 0.55; strap.position.y = 0.07; actor.head.add(strap);
  for (const s of [-1, 1]) {
    const g = S.inked(new THREE.TorusGeometry(0.068, 0.026, 10, 24), fm('#f2b632'), 0.008); g.position.set(s * 0.085, 0.2, 0.2); g.rotation.x = -0.75; actor.head.add(g);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), fm('#3a3a44')); lens.position.set(s * 0.085, 0.2, 0.2); lens.rotation.x = -0.75; actor.head.add(lens);
  }
}
function crown(actor) {
  const gold = S.flatMaterial('#ffc21f', {lit: 0.42, glow: 0.7});
  const band = S.inked(new THREE.CylinderGeometry(0.2, 0.21, 0.09, 24, 1, true), Object.assign(gold, {side: THREE.DoubleSide}), 0.008); band.position.y = 0.27; actor.head.add(band);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const p = S.inked(new THREE.SphereGeometry(0.035, 10, 8), gold, 0.006); p.position.set(Math.sin(a) * 0.2, 0.34, Math.cos(a) * 0.2); actor.head.add(p); }
}
function plume(actor) {
  const red = S.flatMaterial('#d42a2a', {lit: 0.42, glow: 0.6});
  for (let k = 0; k < 5; k++) { const a = -0.6 + k * 0.32; const p = S.inked(new THREE.SphereGeometry(0.06, 12, 8), red, 0.007); p.position.set(0, 0.36 + Math.cos(a) * 0.08, Math.sin(a) * 0.2); actor.head.add(p); }
}
function blade(len = 0.75, color = '#e6e8ec') {
  const g = new THREE.Group();
  const b = S.inked(new THREE.BoxGeometry(0.06, len, 0.015), S.flatMaterial(color, {lit: 0.5, glow: 0.65}), 0.008); b.position.y = len / 2 + 0.07; g.add(b);
  const gd = S.inked(new THREE.BoxGeometry(0.2, 0.035, 0.04), S.flatMaterial('#f2b632', {lit: 0.42, glow: 0.6}), 0.008); gd.position.y = 0.06; g.add(gd);
  stage.add(g); return g;
}
const UP = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
function holdBlade(b, actor, hand = 'R', up = 1.05) {
  const h = hand === 'R' ? actor.handR : actor.handL;
  tmp.set(actor.root.position.x, actor.root.position.y + up, actor.root.position.z);
  tmp2.subVectors(h, tmp); tmp2.y += 0.25; tmp2.normalize();
  b.position.copy(h); b.quaternion.setFromUnitVectors(UP, tmp2);
}

// ------------------------------------------------------------------ Day 9 kit: rank badges, small crown, mallet, the big net
const RANK = {
  mc: ['MECH COMMANDER', '#FF5A4A', '★'], mw: ['MECHANICAL WARRIOR', '#4FE3FF', '⚙'],
  adv: ['ADVANCED', '#7CFF6B', '»'], sword: ['SWORD WARRIOR', '#E3E7EF', '›'], soldier: ['SOLDIER', '#F2B632', '●'],
};
function rankKit(actor, r) {
  const [, col, icon] = RANK[r];
  const fm = (c) => S.flatMaterial(c, {lit: 0.42, glow: 0.6});
  for (const s of [-1, 1]) {   // shoulder pads in the rank colour
    const p = S.inked(new THREE.SphereGeometry(0.085, 18, 12), fm(col), 0.008); p.scale.set(1.05, 0.55, 0.95);
    p.position.set(s * 0.165, 0.475, 0); p.rotation.z = -s * 0.5; actor.body.add(p);
  }
  const tex = canvas(128, 128, (x, w) => { x.fillStyle = '#0E0A08'; x.beginPath(); x.arc(64, 64, 62, 0, 6.3); x.fill();
    x.fillStyle = col; x.beginPath(); x.arc(64, 64, 52, 0, 6.3); x.fill();
    x.fillStyle = '#0E0A08'; x.font = '900 70px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(icon, 64, 68); });
  const b = new THREE.Mesh(new THREE.CircleGeometry(0.068, 28), new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.3}));
  b.position.set(0.075, 0.34, 0.142); b.rotation.y = 0.36; actor.body.add(b);
}
function smallCrown(actor) {
  const gold = S.flatMaterial('#ffc21f', {lit: 0.42, glow: 0.7});
  const band = S.inked(new THREE.CylinderGeometry(0.13, 0.14, 0.06, 20, 1, true), Object.assign(gold, {side: THREE.DoubleSide}), 0.007); band.position.y = 0.285; actor.head.add(band);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const p = S.inked(new THREE.SphereGeometry(0.022, 8, 6), gold, 0.005); p.position.set(Math.sin(a) * 0.13, 0.33, Math.cos(a) * 0.13); actor.head.add(p); }
}
function mallet() {
  const g = new THREE.Group();
  const h = S.inked(new THREE.CylinderGeometry(0.022, 0.022, 0.5, 8), S.flatMaterial('#8a5a2e', {lit: 0.42, glow: 0.6}), 0.006); h.position.y = 0.2; g.add(h);
  const hd = S.inked(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 14), S.flatMaterial('#6d4826', {lit: 0.42, glow: 0.6}), 0.007); hd.rotation.z = Math.PI / 2; hd.position.y = 0.46; g.add(hd);
  stage.add(g); return g;
}
const UPV = new THREE.Vector3(0, 1, 0), va = new THREE.Vector3(), vb = new THREE.Vector3();
function link(m, a, b) { va.copy(a); vb.subVectors(b, a); const L = vb.length(); m.position.copy(va).addScaledVector(vb, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UPV, vb.normalize()); }
const ropeMat = S.mat('#b8925b', {rough: 0.9});
const ropeLine = () => { const m = mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 6), ropeMat); stage.add(m); return m; };

// the big net across the old wall
const NW = {x0: -9.4, x1: -4.6, z: -3.3, h: 2.6};
for (const x of [NW.x0, NW.x1]) {
  const p = mesh(new THREE.BoxGeometry(0.16, 3.2, 0.16), wood('#6d4826')); p.position.set(x, 1.6, NW.z); stage.add(p);
  const pul = mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 18), S.mat('#3d3a36', {rough: 0.6, metal: 0.2})); pul.position.set(x, 3.05, NW.z + 0.1); stage.add(pul);
}
const NT2 = NETTEX.clone(); NT2.wrapS = NT2.wrapT = THREE.RepeatWrapping; NT2.repeat.set(7, 4); NT2.needsUpdate = true;
const bigNetGeo = new THREE.PlaneGeometry(NW.x1 - NW.x0 - 0.2, NW.h, 1, 1); bigNetGeo.translate(0, NW.h / 2, 0);
const bigNet = new THREE.Mesh(bigNetGeo, new THREE.MeshStandardMaterial({map: NT2, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1}));
bigNet.castShadow = true; bigNet.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: NT2, alphaTest: 0.5});
bigNet.position.set((NW.x0 + NW.x1) / 2, 0.04, NW.z); stage.add(bigNet);
const netTop = mesh(new THREE.CylinderGeometry(0.035, 0.035, NW.x1 - NW.x0, 8), ropeMat); netTop.rotation.z = Math.PI / 2; stage.add(netTop);

// extra build props: lanterns, a coil and a cart of stakes
for (const [x, z] of [[-11.2, -3.6], [-2.6, -3.7]]) put(torch(1.6), x, 0, z);
put(ropeCoil(), -9.0, 0, -1.0); put(ropeCoil(), -5.0, 0, -0.9); put(crate(0.45), -4.2, 0, -0.6, 0.5);

// ------------------------------------------------------------------ characters
const bunty = new S.Stickman({skin: CREAM, coat: '#a8743f', stripes: '#8a5a2e', collar: '#d9342b', glove: CREAM, boot: CREAM, seed: 3, scale: 1.12, lag: {head: 0.06, hands: 0.03}});
rabbitEars(bunty); goggles(bunty); cape(bunty); extras(bunty, 'rabbit');
const guardA = new S.Stickman({skin: CREAM, coat: '#7c8794', collar: '#4f5966', glove: CREAM, boot: '#6b4226', seed: 11, scale: 0.92});
const guardB = new S.Stickman({skin: '#e9e2d8', coat: '#7c8794', collar: '#4f5966', glove: '#e9e2d8', boot: '#6b4226', seed: 13, scale: 0.9});
for (const g of [guardA, guardB]) { rabbitEars(g, {skin: g.opt.skin}); extras(g, 'rabbit'); }
// the hooded watcher: no ears, no colours, face in shadow (the traitor stays unclear)
const hood = new S.Stickman({skin: '#2a2630', coat: '#2b2733', collar: '#1c1a22', glove: '#2a2630', boot: '#1c1a22', seed: 31, lag: {head: 0.07, hands: 0.04}});
{ const fm = S.flatMaterial('#232029', {lit: 0.3, glow: 0.3});
  const dome = S.inked(new THREE.SphereGeometry(0.31, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), fm, 0.01); dome.position.set(0, 0.03, -0.03); dome.scale.set(1, 1.15, 1.05); hood.head.add(dome);
  const tip = S.inked(new THREE.ConeGeometry(0.12, 0.3, 14), fm, 0.008); tip.position.set(0, 0.36, -0.14); tip.rotation.x = -0.7; hood.head.add(tip);
  cape(hood, '#232029');
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 2.4, 2.2), fog: false})); e.position.set(s * 0.08, 0.02, 0.26); hood.head.add(e); } }
hood.drawFace = () => {};   // no drawn face under the hood
const hBlade = blade(0.45, '#d8dde4');


// ------------------------------------------------------------------ Day 11 kit: real and fake NAQSHA, quill, seal, mech suits
// One drawing for both sheets. p.erase scratches out the real door X, p.newX / p.path draw the new door, p.seal stamps Kaanta's seal.
function drawMap(x, w, h, p = {}) {
  const r = S.rng(91); x.fillStyle = '#ead6a6'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const cx = r() * w, cy = r() * h, g = x.createRadialGradient(cx, cy, 0, cx, cy, 150); g.addColorStop(0, 'rgba(140,90,30,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  x.strokeStyle = 'rgba(70,40,15,.75)'; x.lineWidth = 14; x.strokeRect(14, 14, w - 28, h - 28);
  x.textAlign = 'center'; x.fillStyle = '#c81e1e'; x.font = '900 160px Impact, sans-serif'; x.fillText('15 DEC', w / 2, 185);
  x.fillStyle = '#5c7a3a'; for (let i = 0; i < 18; i++) { x.beginPath(); x.arc(60 + r() * 170, 250 + r() * 380, 18 + r() * 14, 0, 6.3); x.fill(); }
  x.fillStyle = '#2a2420'; x.font = '900 40px Impact'; x.fillText('BILLA', 150, 245);
  x.lineWidth = 12; x.strokeStyle = '#5a4a38'; x.beginPath(); x.arc(720, 440, 180, 0, 6.3); x.stroke();
  x.fillStyle = '#2a2420'; x.font = '900 50px Impact'; x.fillText('SHIELD CITY', 720, 520);
  for (let i = 0; i < 4; i++) { const px = 270 + i * 60, py = 560 - i * 30; x.fillStyle = '#8a2a20'; x.beginPath(); x.ellipse(px, py, 13, 15, 0, 0, 6.3); x.fill();
    for (const [dx, dy] of [[-15, -19], [-5, -26], [6, -26], [16, -19]]) { x.beginPath(); x.ellipse(px + dx, py + dy, 6, 7, 0, 0, 6.3); x.fill(); } }
  x.strokeStyle = '#c81e1e'; x.lineWidth = 22; x.beginPath(); x.moveTo(500, 400); x.lineTo(580, 500); x.moveTo(580, 400); x.lineTo(500, 500); x.stroke();
  x.lineWidth = 12; x.beginPath(); x.arc(700, 360, 28, 0, 6.3); x.stroke();   // the key inside the city
  x.beginPath(); x.moveTo(728, 360); x.lineTo(830, 360); x.moveTo(810, 360); x.lineTo(810, 386); x.moveTo(786, 360); x.lineTo(786, 380); x.stroke();
  const e = p.erase || 0;
  if (e < 1) { x.setLineDash([16, 14]); x.lineWidth = 8; x.beginPath(); x.moveTo(672, 378); x.lineTo(590, 440); x.stroke(); x.setLineDash([]); }
  if (e > 0) {   // dark ink scribble over the real door
    x.strokeStyle = '#2a1d14'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); const n = Math.floor(2 + e * 22);
    for (let k = 0; k < n; k++) { const yy = 385 + k * 6, xx = k % 2 ? 610 : 470; k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); x.lineCap = 'butt';
  }
  const nx = p.newX || 0;
  if (nx > 0) {   // the new door, drawn stroke by stroke, outside the wall where the trap waits
    x.strokeStyle = '#c81e1e'; x.lineWidth = 22; x.lineCap = 'round'; const a = S.clamp(nx * 2), b = S.clamp(nx * 2 - 1);
    x.beginPath(); x.moveTo(350, 280); x.lineTo(350 + 90 * a, 280 + 100 * a); if (b > 0) { x.moveTo(440, 280); x.lineTo(440 - 90 * b, 280 + 100 * b); } x.stroke(); x.lineCap = 'butt';
  }
  const pa = p.path || 0;
  if (pa > 0) { x.strokeStyle = '#c81e1e'; x.setLineDash([16, 14]); x.lineWidth = 8; x.beginPath(); x.moveTo(672, 350); x.lineTo(672 + (452 - 672) * pa, 350 + (320 - 350) * pa); x.stroke(); x.setLineDash([]); }
  x.fillStyle = '#c81e1e'; x.font = '900 66px Impact'; x.fillText('DARWAZA ANDAR SE KHULEGA', w / 2, 712);
  if (p.seal) {   // Kaanta's wax seal: a red blob with a paw
    x.fillStyle = '#b3171b'; x.beginPath(); for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283, rr = 64 + (k % 2 ? 6 : 0); x.lineTo(130 + Math.cos(a) * rr, 120 + Math.sin(a) * rr); } x.fill();
    x.fillStyle = '#7d0d10'; x.beginPath(); x.ellipse(130, 132, 16, 18, 0, 0, 6.3); x.fill();
    for (const [dx, dy] of [[-18, -20], [-6, -28], [6, -28], [18, -20]]) { x.beginPath(); x.ellipse(130 + dx, 132 + dy, 7, 8, 0, 0, 6.3); x.fill(); }
  }
}
const REALTEX = canvas(1024, 760, (x, w, h) => drawMap(x, w, h));
const fakeCv = document.createElement('canvas'); fakeCv.width = 1024; fakeCv.height = 760;
const fakeCtx = fakeCv.getContext('2d'); drawMap(fakeCtx, 1024, 760);
const FAKETEX = new THREE.CanvasTexture(fakeCv); FAKETEX.colorSpace = THREE.SRGBColorSpace; FAKETEX.anisotropy = 8;
let fakeKey = '';
function fakeAt(t) {   // redraw the fake only when its drawing changes (pure function of t)
  const p = {erase: S.clamp((t - T.erase) / 0.75), newX: S.clamp((t - T.newX) / 0.6), path: S.clamp((t - T.path) / 0.45), seal: t >= T.seal};
  const k = [p.erase, p.newX, p.path].map((v) => v.toFixed(2)).join() + p.seal;
  if (k !== fakeKey) { drawMap(fakeCtx, 1024, 760, p); FAKETEX.needsUpdate = true; fakeKey = k; }
}
const sheetMat = (tex) => new THREE.MeshStandardMaterial({map: tex, emissive: new THREE.Color(1, 1, 1), emissiveMap: tex, emissiveIntensity: 0.35, roughness: 0.95});
const realSheet = mesh(new THREE.PlaneGeometry(0.8, 0.6), sheetMat(REALTEX)); realSheet.rotation.x = -Math.PI / 2; realSheet.position.set(-0.48, 0.886, -0.02); realSheet.castShadow = false; table.add(realSheet);
const fakeSheet = mesh(new THREE.PlaneGeometry(0.8, 0.6), sheetMat(FAKETEX)); fakeSheet.rotation.x = -Math.PI / 2; fakeSheet.position.set(0.5, 0.887, 0.05); fakeSheet.castShadow = false; table.add(fakeSheet);
// world point on the fake sheet for canvas pixel (u, v)
const onFake = (u, v) => [0.1 + 0.8 * u / 1024, 0.9, -0.25 + 0.6 * v / 760];
const scrollRoll = new THREE.Group(); stage.add(scrollRoll);
{ const r = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.5, 14), S.mat('#e6d2a0', {rough: 0.9})); r.rotation.z = Math.PI / 2; scrollRoll.add(r);
  const tie = mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 16), S.mat('#c81e1e')); tie.rotation.y = Math.PI / 2; scrollRoll.add(tie); }
function quill() { const g = new THREE.Group();
  const f = S.inked(new THREE.ConeGeometry(0.035, 0.36, 8), S.flatMaterial('#f6f2ea', {lit: 0.5, glow: 0.6}), 0.005); f.position.y = 0.06; f.rotation.z = Math.PI; g.add(f);
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.06, 6), S.flatMaterial('#1a1410', {lit: 0.5, glow: 0.6})); nib.position.y = -0.14; nib.rotation.z = Math.PI; g.add(nib);
  stage.add(g); return g; }
function sealStamp() { const g = new THREE.Group();
  const hd = S.inked(new THREE.CylinderGeometry(0.03, 0.04, 0.16, 12), S.flatMaterial('#6d4826', {lit: 0.45, glow: 0.6}), 0.005); hd.position.y = 0.02; g.add(hd);
  const knob = S.inked(new THREE.SphereGeometry(0.045, 12, 8), S.flatMaterial('#6d4826', {lit: 0.45, glow: 0.6}), 0.005); knob.position.y = 0.11; g.add(knob);
  const disk = S.inked(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 18), S.flatMaterial('#b3171b', {lit: 0.45, glow: 0.65}), 0.005); disk.position.y = -0.07; g.add(disk);
  stage.add(g); return g; }
function rankKit2(actor, r) {   // like rankKit, but returns the pieces so a promotion can swap them
  const [, col, icon] = RANK[r], out = [];
  const fm = (c) => S.flatMaterial(c, {lit: 0.42, glow: 0.6});
  for (const s of [-1, 1]) { const p = S.inked(new THREE.SphereGeometry(0.085, 18, 12), fm(col), 0.008); p.scale.set(1.05, 0.55, 0.95); p.position.set(s * 0.165, 0.475, 0); p.rotation.z = -s * 0.5; actor.body.add(p); out.push(p); }
  const tex = canvas(128, 128, (x) => { x.fillStyle = '#0E0A08'; x.beginPath(); x.arc(64, 64, 62, 0, 6.3); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(64, 64, 52, 0, 6.3); x.fill();
    x.fillStyle = '#0E0A08'; x.font = '900 70px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(icon, 64, 68); });
  const b = new THREE.Mesh(new THREE.CircleGeometry(0.068, 28), new THREE.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.3})); b.position.set(0.075, 0.34, 0.142); b.rotation.y = 0.36; actor.body.add(b); out.push(b);
  return out;
}
function kingCrown(actor) {   // the Tag King's small crown, in a group so it can sit on top of the helmet
  const g = new THREE.Group(), gold = S.flatMaterial('#ffc21f', {lit: 0.42, glow: 0.7});
  const band = S.inked(new THREE.CylinderGeometry(0.13, 0.14, 0.06, 20, 1, true), Object.assign(gold, {side: THREE.DoubleSide}), 0.007); band.position.y = 0.285; g.add(band);
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const p = S.inked(new THREE.SphereGeometry(0.022, 8, 6), gold, 0.005); p.position.set(Math.sin(a) * 0.13, 0.33, Math.cos(a) * 0.13); g.add(p); }
  actor.head.add(g); return g;
}
// Akhiri Jung · MECH SUIT kit (battle gear for the SUIT UP beat before the 15 Dec attack). Paste into a film after
// rabbitEars/extras/rankKit (needs S, THREE, RANK from the Day 9/10 films). Pure function of t: no state between frames.
//   const suit = mechSuit(actor, 'mc', {t0: 12.0, gap: 0.16});   // pieces fly in from t0, one every `gap` seconds
//   stage.onUpdate((t) => { actor.update(t); suit.update(t); });  // call AFTER actor.update(t)
//   suit.jet(t) -> 0..1 thruster flame (set suit.jetAt = [[t0, t1], ...] for flights)
// Rank shows on the suit: trim and glowing core in the rank colour (MECH COMMANDER also gets an antenna with a red tip).
function mechSuit(actor, r, o = {}) {
  const [, col] = RANK[r], t0 = o.t0 ?? 0, gap = o.gap ?? 0.16;
  const fm = (c, x = {}) => S.flatMaterial(c, {lit: 0.5, glow: 0.55, ...x});
  const STEEL = fm('#9aa3af'), DARK = fm('#3b414b'), TRIM = fm(col);
  const glowC = new THREE.Color(col).multiplyScalar(2.4);
  const GLOW = new THREE.MeshBasicMaterial({color: glowC, fog: false});
  const shell = (r0, sx, sy, sz, m = STEEL) => { const g = S.inked(new THREE.SphereGeometry(r0, 22, 16), m, 0.008); g.scale.set(sx, sy, sz); return g; };
  const pieces = [];   // {obj, parent, pos, rot, from}
  const add = (parent, obj, pos, from, rot = [0, 0, 0]) => { parent.add(obj); pieces.push({obj, pos, rot, from}); return obj; };
  // 1 chest plate with the glowing core
  const chest = new THREE.Group();
  chest.add(shell(0.2, 1.05, 1.0, 0.55));
  const core = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), GLOW); core.position.set(0, 0.02, 0.112); chest.add(core);
  const ring = S.inked(new THREE.TorusGeometry(0.062, 0.014, 8, 24), TRIM, 0.005); ring.position.copy(core.position); chest.add(ring);
  for (const s of [-1, 1]) { const st = S.inked(new THREE.BoxGeometry(0.05, 0.16, 0.03), TRIM, 0.005); st.position.set(s * 0.11, -0.02, 0.09); st.rotation.y = s * 0.45; chest.add(st); }
  add(actor.body, chest, [0, 0.34, 0.06], [0, 0, 2.6]);
  // 2 back pack with two thrusters (flames below)
  const pack = new THREE.Group();
  const box = shell(0.17, 1.0, 1.15, 0.55, DARK); pack.add(box);
  const flames = [];
  for (const s of [-1, 1]) {
    const n = S.inked(new THREE.CylinderGeometry(0.045, 0.06, 0.12, 14), STEEL, 0.005); n.position.set(s * 0.08, -0.2, -0.02); pack.add(n);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.34, 12), new THREE.MeshBasicMaterial({color: new THREE.Color(2.8, 1.5, 0.4), fog: false}));
    f.rotation.x = Math.PI; f.position.set(s * 0.08, -0.42, -0.02); pack.add(f); flames.push(f);
  }
  const fin = S.inked(new THREE.BoxGeometry(0.03, 0.14, 0.12), TRIM, 0.005); fin.position.set(0, 0.17, -0.02); pack.add(fin);
  add(actor.body, pack, [0, 0.33, -0.15], [0, 0.4, -2.6]);
  // 3,4 shoulder guards
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.add(shell(0.11, 1.15, 0.62, 1.05));
    const b = S.inked(new THREE.TorusGeometry(0.1, 0.014, 6, 20, Math.PI), TRIM, 0.005); b.rotation.set(0, Math.PI / 2, -s * 0.5); b.position.y = 0.01; g.add(b);
    add(actor.body, g, [s * 0.175, 0.5, 0], [s * 2.6, 0.6, 0], [0, 0, -s * 0.5]);
  }
  // 5 belt
  const belt = new THREE.Group(); belt.add(S.inked(new THREE.TorusGeometry(0.215, 0.03, 8, 32), DARK, 0.006)); belt.children[0].rotation.x = Math.PI / 2; belt.children[0].scale.set(1, 0.66, 1);
  const buckle = new THREE.Mesh(new THREE.CircleGeometry(0.035, 18), GLOW); buckle.position.set(0, 0, 0.15); belt.add(buckle);
  add(actor.body, belt, [0, 0.07, 0], [0, -2.2, 0]);
  // 6 helmet: covers the top of the head above the eyes, ears stay out, a visor band in the rank colour
  const helm = new THREE.Group();
  const dome = S.inked(new THREE.SphereGeometry(0.292, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.36), STEEL, 0.008); helm.add(dome);
  const band = S.inked(new THREE.TorusGeometry(0.262, 0.022, 8, 36), TRIM, 0.006); band.rotation.x = Math.PI / 2; band.position.y = 0.13; helm.add(band);
  for (const s of [-1, 1]) { const e = shell(0.07, 0.5, 1.0, 1.0); e.position.set(s * 0.27, 0.02, 0); helm.add(e); }
  if (r === 'mc') { const a = S.inked(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), DARK, 0.004); a.position.set(0.12, 0.33, -0.1); a.rotation.z = -0.25; helm.add(a);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({color: new THREE.Color(2.8, 0.5, 0.4), fog: false})); tip.position.set(0.148, 0.44, -0.1); helm.add(tip); }
  add(actor.head, helm, [0, 0.02, 0], [0, 2.6, 0]);
  // 7,8 gauntlets on the hands, 9,10 boot guards on the feet
  for (const k of ['L', 'R']) { const g = new THREE.Group(); g.add(shell(0.074, 1.05, 1.0, 1.0)); const c = S.inked(new THREE.TorusGeometry(0.06, 0.014, 6, 18), TRIM, 0.005); c.position.y = 0.06; c.rotation.x = Math.PI / 2; g.add(c);
    add(actor.hands[k], g, [0, 0, 0], [k === 'L' ? 2.2 : -2.2, 0.4, 0.6]); }
  for (const k of ['L', 'R']) { const g = new THREE.Group(); const b = shell(0.08, 0.95, 0.55, 1.45); b.position.set(0, 0.075, 0.035); g.add(b); const sp = S.inked(new THREE.BoxGeometry(0.08, 0.02, 0.1), TRIM, 0.004); sp.position.set(0, 0.12, 0.06); g.add(sp);
    add(actor.feet[k], g, [0, 0, 0], [k === 'L' ? 1.4 : -1.4, -1.0, 0.6]); }
  const order = [4, 0, 2, 3, 1, 6, 7, 8, 9, 5];   // belt, chest, shoulders, pack, gauntlets, boots, helmet last
  const api = {
    pieces, core, flames, jetAt: [],
    snapTimes: order.map((_, k) => t0 + k * gap + 0.32),   // when each piece clicks on (for sound + sparks)
    done: t0 + order.length * gap + 0.32,
    jet(t) { let j = 0; for (const [a, b] of api.jetAt) j = Math.max(j, S.clamp((t - a) / 0.15) * S.clamp((b - t) / 0.2)); return j; },
    update(t) {
      order.forEach((pi, k) => {
        const p = pieces[pi], ts = t0 + k * gap, u = S.clamp((t - ts) / 0.32), e = S.ease.back(u), far = 1 - e;
        p.obj.visible = t > ts - 0.01;
        p.obj.position.set(p.pos[0] + p.from[0] * far, p.pos[1] + p.from[1] * far, p.pos[2] + p.from[2] * far);
        p.obj.rotation.set(p.rot[0] + 2.4 * far, p.rot[1] + 3.1 * far, p.rot[2]);
      });
      const live = S.clamp((t - api.done) / 0.3);
      core.material.color.copy(glowC).multiplyScalar(0.35 + 0.65 * live * (0.85 + 0.15 * Math.sin(t * 9)));
      const j = api.jet(t); flames.forEach((f, i) => { const s = j * (1 + 0.2 * Math.sin(t * 31 + i * 2)); f.visible = j > 0.02; f.scale.set(0.8 + 0.2 * j, Math.max(0.01, s), 0.8 + 0.2 * j); });
    },
  };
  return api;
}// ------------------------------------------------------------------ Day 14: our own army camp (tents) east of the war table
fakeSheet.visible = false;
const canvasM = (c) => S.mat(c, {rough: 0.95, side: THREE.DoubleSide});
const TENT_R = 1.1, TENT_L = 2.2, TENT_H = TENT_R * 1.5, TENT_W = TENT_R * 0.866;
function armyTent(color = '#c9b48a', open = false) {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(TENT_R, TENT_R, TENT_L, 3, 1, open), canvasM(color)); body.rotation.x = -Math.PI / 2; body.position.y = TENT_R * 0.5; g.add(body);
  const ridge = mesh(new THREE.CylinderGeometry(0.035, 0.035, TENT_L + 0.3, 8), wood('#5a3a22')); ridge.rotation.x = Math.PI / 2; ridge.position.y = TENT_H + 0.02; g.add(ridge);
  for (const z of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.035, 0.04, TENT_H + 0.15, 8), wood('#5a3a22')); p.position.set(0, (TENT_H + 0.15) / 2, z * (TENT_L / 2 + 0.12)); g.add(p); }
  const trim = mesh(new THREE.BoxGeometry(TENT_W * 2 + 0.06, 0.12, TENT_L + 0.04), canvasM('#8f6a3a')); trim.position.y = 0.06; g.add(trim);
  return g;
}
const triGeo = (w, h) => { const sh2 = new THREE.Shape(); sh2.moveTo(-w, 0); sh2.lineTo(w, 0); sh2.lineTo(0, h); sh2.closePath(); return new THREE.ShapeGeometry(sh2); };
// the lit tent: a glowing front panel (lantern inside), a shadow figure on it, a flap seam
const LT = [6.2, 0, 0.5], LZ = LT[2] + TENT_L / 2;
const litTent = put(armyTent('#cdb88e', true), LT[0], 0, LT[2]);
litTent.children.filter((c) => c.geometry && c.geometry.type === 'CylinderGeometry' && c.position.z > 0.5).forEach((c) => { c.visible = false; });
// the tent opens on the KHOLO vote: two flaps swing out; nobody inside, only a tunnel hatch
const flapM = new THREE.MeshBasicMaterial({color: new THREE.Color(1.5, 1.0, 0.5), side: THREE.DoubleSide, fog: false});
const FLAPS = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(LT[0] + s * (TENT_W - 0.03), 0, LZ + 0.02);
  const w = TENT_W - 0.03, h = TENT_H - 0.05, sh3 = new THREE.Shape(); sh3.moveTo(0, 0); sh3.lineTo(-s * w, 0); sh3.lineTo(-s * w, h); sh3.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh3), flapM); g.add(m); stage.add(g); return g; });
const backM = new THREE.MeshBasicMaterial({color: new THREE.Color(0.75, 0.42, 0.18), fog: false});
const backTri = new THREE.Mesh(triGeo(TENT_W - 0.03, TENT_H - 0.05), backM); backTri.position.set(LT[0], 0, LT[2] - TENT_L / 2 + 0.05); stage.add(backTri);
const HX = LT[0], HZ0 = LT[2] + 0.35;   // the hatch
const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({color: '#050304', fog: false})); hole.rotation.x = -Math.PI / 2; hole.position.set(HX, 0.128, HZ0); stage.add(hole);
for (const [x, z, w, d] of [[0, 0.47, 1.06, 0.1], [0, -0.47, 1.06, 0.1], [0.47, 0, 0.1, 0.9], [-0.47, 0, 0.1, 0.9]]) { const b = mesh(new THREE.BoxGeometry(w, 0.09, d), wood('#6d4826')); b.position.set(HX + x, 0.15, HZ0 + z); stage.add(b); }
const LIDTEX = canvas(256, 256, (x, w) => { x.fillStyle = '#8b5a2b'; x.fillRect(0, 0, w, w); x.fillStyle = '#5a3a1c'; for (let i = 1; i < 5; i++) x.fillRect(0, i * 51 - 3, w, 6);
  x.fillStyle = '#b3171b'; x.beginPath(); x.ellipse(128, 152, 44, 38, 0, 0, 6.3); x.fill(); for (const [dx, dy] of [[-54, -32], [-20, -60], [20, -60], [54, -32]]) { x.beginPath(); x.ellipse(128 + dx, 152 + dy, 17, 22, 0, 0, 6.3); x.fill(); } });
const lid = new THREE.Group(); lid.position.set(HX, 0.2, HZ0 - 0.45); stage.add(lid);
{ const b = mesh(new THREE.BoxGeometry(0.9, 0.06, 0.9), S.mat('#ffffff', {map: LIDTEX, emissive: 0})); b.position.z = 0.45; lid.add(b); }
const holeLadder = new THREE.Group(); for (const x of [-0.16, 0.16]) { const r = mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), wood('#b07f45')); r.position.set(x, 0, 0); holeLadder.add(r); }
for (const y of [-0.1, 0.18, 0.36]) { const r = mesh(new THREE.BoxGeometry(0.34, 0.04, 0.04), wood('#b07f45')); r.position.y = y; holeLadder.add(r); } holeLadder.position.set(HX, 0.1, HZ0 - 0.28); holeLadder.rotation.x = -0.15; stage.add(holeLadder);
const lantern = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 1.5, 0.5), fog: false})); b.position.y = 0.12; lantern.add(b);
  for (const y of [0.03, 0.22]) { const c = mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.04, 12), S.mat('#3b3631')); c.position.y = y; lantern.add(c); } lantern.position.set(HX + 0.64, 0.12, HZ0 + 0.5); stage.add(lantern); }

// the rest of the camp
for (const [x, z, ry, c] of [[8.8, 0.2, 0.05, '#c2ad83'], [11.4, 0.6, -0.04, '#bfa981'], [7.6, -2.7, 0.1, '#c7b289'], [10.3, -2.6, -0.08, '#c4af86']]) put(armyTent(c), x, 0, z, ry);
const shieldM = S.mat('#e5742f', {rough: 0.7}), bossM = S.mat('#c9ced6', {metal: 0.2, rough: 0.4});
function shield() { const g = new THREE.Group(); const d = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 24), shieldM); d.rotation.x = Math.PI / 2; g.add(d);
  const b = mesh(new THREE.SphereGeometry(0.08, 12, 8), bossM); b.position.z = 0.03; b.scale.z = 0.6; g.add(b); g.position.y = 0.33; return g; }
for (const [x, z, ry] of [[5.0, 1.0, 0.9], [7.45, 1.2, -0.6], [9.95, 1.15, -0.2], [12.5, 1.2, -0.5]]) { const s = put(shield(), x, 0, z, ry); s.rotation.x = -0.25; }
function helmetPole() { const g = new THREE.Group(); const p = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 6), wood('#6d4826')); p.position.y = 0.7; g.add(p);
  const h = mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), S.mat('#9aa3af', {metal: 0.2, rough: 0.5})); h.position.y = 1.38; g.add(h); return g; }
for (const [x, z] of [[7.6, 1.9], [10.1, 2.1], [4.6, -0.6], [12.8, -1.0]]) put(helmetPole(), x, 0, z);
put(spearRack(), 9.4, 0, 3.1, 0.2); put(spearRack(), 4.3, 0, 3.9, -0.3);
put(barrel(), 8.0, 0, 2.6); put(barrel(), 12.2, 0, 2.4); put(crate(0.5), 11.6, 0, 3.2, 0.4); put(crate(0.45), 11.6, 0.5, 3.2, 0.9); put(sandbags(), 9.0, 0, -1.2, 0.2);
for (const x of [5.1, 9.9]) { const p = mesh(new THREE.CylinderGeometry(0.035, 0.04, 3.0, 8), wood('#4a3020')); p.position.set(x, 1.5, -0.6); stage.add(p); put(banner(1), x + 0.5, 2.9, -0.6); }
for (const [x, z] of [[4.8, 2.0], [10.8, 2.3]]) put(torch(1.6), x, 0, z);
{ const f = new THREE.Group();
  for (let i = 0; i < 6; i++) { const l = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.6, 6), wood('#5a3a22')); l.rotation.set(Math.PI / 2 - 0.35, i * 1.05, 0); l.position.set(Math.sin(i * 1.05) * 0.1, 0.1, Math.cos(i * 1.05) * 0.1); f.add(l); }
  for (let i = 0; i < 2; i++) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.13 - i * 0.03, 0.42 - i * 0.08, 12), new THREE.MeshBasicMaterial({color: new THREE.Color(2.7, 1.3 + i * 0.25, 0.3), fog: false})); fl.position.set((i - 0.5) * 0.06, 0.3, 0); f.add(fl); flames.push(fl); }
  put(f, 10.1, 0, 4.4); }
// ------------------------------------------------------------------ Day 14: the broken wall, the cats' ram, battle props
frameG.visible = false; netG.visible = false; bigNet.visible = false; breach.visible = false;
const BR0 = [-7.0, -4.35];
const PLANKS = []; { const r = S.rng(41);
  for (let i = 0; i < 9; i++) { const p = mesh(new THREE.BoxGeometry(0.9 + r() * 0.7, 0.16, 0.08), wood('#8a5f35')); stage.add(p); PLANKS.push({m: p, v: [(r() - 0.5) * 5, 2.2 + r() * 2.6, 2.4 + r() * 3.4], s: [(r() - 0.5) * 12, (r() - 0.5) * 8, (r() - 0.5) * 12], p: [BR0[0] + (r() - 0.5) * 0.8, 0.5 + r() * 1.7, BR0[1] + 0.2]}); }
  for (let i = 0; i < 22; i++) { const p = mesh(new THREE.BoxGeometry(0.3, 0.16, 0.2), S.mat(i % 2 ? '#9a8566' : '#7f6d54', {rough: 1})); stage.add(p); PLANKS.push({m: p, v: [(r() - 0.5) * 6, 1.6 + r() * 3.4, 1.6 + r() * 4.4], s: [(r() - 0.5) * 14, (r() - 0.5) * 10, (r() - 0.5) * 14], p: [BR0[0] + (r() - 0.5) * 1.5, 0.4 + r() * 2.2, BR0[1] + 0.2]}); } }
const flatOn = (c, g = 0.6) => S.flatMaterial(c, {lit: 0.42, glow: g});
// the ram: a log on wheels with an iron cat head
const ram = new THREE.Group(); stage.add(ram);
{ const log = mesh(new THREE.CylinderGeometry(0.26, 0.28, 2.8, 18), wood('#7a5130')); log.rotation.x = Math.PI / 2; log.position.y = 0.95; ram.add(log);
  for (const z of [-0.9, 0, 0.9]) { const b = mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 22), S.mat('#3d3a36', {metal: 0.2})); b.position.set(0, 0.95, z); ram.add(b); }
  const hd = S.inked(new THREE.SphereGeometry(0.4, 22, 16), flatOn('#5b626d'), 0.014); hd.position.set(0, 0.95, 1.55); hd.scale.set(1, 0.95, 0.8); ram.add(hd);
  for (const s of [-1, 1]) { const e = S.inked(new THREE.ConeGeometry(0.15, 0.32, 14), flatOn('#5b626d'), 0.012); e.position.set(s * 0.24, 1.36, 1.5); e.rotation.z = -s * 0.3; ram.add(e);
    const y = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({color: new THREE.Color(2.8, 1.6, 0.2), fog: false})); y.position.set(s * 0.15, 1.02, 1.84); y.scale.set(1.2, 0.7, 0.5); ram.add(y); }
  for (const [x, z] of [[-0.42, -0.9], [0.42, -0.9], [-0.42, 0.8], [0.42, 0.8]]) { const w = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 20), wood('#6d4826')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.32, z); ram.add(w); }
  for (const z of [-0.9, 0.8]) { const a = mesh(new THREE.BoxGeometry(0.9, 0.1, 0.1), wood('#5a3a22')); a.position.set(0, 0.32, z); ram.add(a); const u = mesh(new THREE.BoxGeometry(0.3, 0.5, 0.12), wood('#5a3a22')); u.position.set(0, 0.55, z); ram.add(u); } }
// cat war flags, arrows in the ground, dropped shields, smoke from the burning field
function catFlag() { const g = new THREE.Group(); const p = mesh(new THREE.CylinderGeometry(0.03, 0.035, 2.8, 8), wood('#3a2a1c')); p.position.y = 1.4; g.add(p);
  const tex = canvas(256, 256, (x, w) => { x.fillStyle = '#7d1014'; x.fillRect(0, 0, w, w); x.fillStyle = '#f5d9a0'; x.beginPath(); x.ellipse(128, 150, 62, 52, 0, 0, 6.3); x.fill();
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(128 + s * 58, 135); x.lineTo(128 + s * 52, 66); x.lineTo(128 + s * 14, 104); x.fill(); } x.fillStyle = '#7d1014'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(128 + s * 24, 146, 8, 13, 0, 0, 6.3); x.fill(); } });
  const c = mesh(new THREE.PlaneGeometry(0.95, 0.8), new THREE.MeshStandardMaterial({map: tex, side: THREE.DoubleSide, roughness: 0.9})); c.position.set(0.5, 2.35, 0); g.add(c); g.userData.cloth = c; return g; }
const CFLAGS = [[-8.9, -2.6, 0.1], [-5.2, -3.0, -0.15], [-2.3, -0.2, 0.15]].map(([x, z, r]) => { const f = put(catFlag(), x, 0, z); f.rotation.z = r; return f; });
{ const r = S.rng(77); for (let i = 0; i < 26; i++) { const g = new THREE.Group(); const s = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 5), wood('#a9773f')); s.position.y = 0.26; g.add(s);
    const f = mesh(new THREE.BoxGeometry(0.07, 0.12, 0.008), S.mat(i % 2 ? '#d9342b' : '#e5742f')); f.position.y = 0.5; g.add(f); put(g, -9.5 + r() * 9, 0, -2.4 + r() * 6.4); g.rotation.set((r() - 0.5) * 0.9, r() * 3, (r() - 0.5) * 0.9); } }
for (const [x, z, ry] of [[-4.2, 3.4, 0.4], [-8.6, 1.6, 1.2], [-1.2, 1.6, 2.1]]) { const s = put(shield(), x, 0, z, ry); s.rotation.x = -Math.PI / 2 + 0.12; s.position.y = -0.2; }
put(sandbags(), -8.9, 0, 0.2, 0.3); put(spearRack(), -3.0, 0, -3.2, 0.1); put(sandbags(), -1.0, 0, 4.0, 0.1);
for (const [x, z] of [[-9.7, 0.9], [-0.6, 3.5], [0.9, -2.7]]) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.2 - i * 0.03, 0.75 - i * 0.12, 12), new THREE.MeshBasicMaterial({color: new THREE.Color(2.7, 1.1 + i * 0.3, 0.25), fog: false})); fl.position.set((i - 1) * 0.16, 0.36, (i % 2) * 0.1); g.add(fl); flames.push(fl); } put(g, x, 0, z); }


// the JAAL drops as a dome; the fake NAQSHA in Kaanta's paws
netBall.visible = true;
const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshBasicMaterial({map: FAKETEX, side: THREE.DoubleSide, fog: false, color: new THREE.Color(0.95, 0.95, 0.95)})); stage.add(paper);
drawMap(fakeCtx, 1024, 760, {erase: 1, newX: 1, path: 1, seal: true}); FAKETEX.needsUpdate = true;

// Billa behind the wall: a giant crowned cat head and two paws (night-dark, glowing eyes)
const billa = new THREE.Group(); stage.add(billa);
const BC = '#4a3550', EYES = [];
{ const hd = S.inked(new THREE.SphereGeometry(2.3, 40, 28), flatOn(BC, 0.45), 0.07); hd.scale.set(1.12, 0.94, 0.9); billa.add(hd);
  for (const s of [-1, 1]) { const e = S.inked(new THREE.ConeGeometry(0.85, 1.7, 20), flatOn(BC, 0.45), 0.06); e.position.set(s * 1.55, 2.05, 0); e.rotation.z = -s * 0.42; e.scale.z = 0.5; billa.add(e);
    const ie = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.1, 18), flatOn('#a14a5c')); ie.position.set(s * 1.52, 1.95, 0.32); ie.rotation.z = -s * 0.42; ie.scale.z = 0.4; billa.add(ie);
    const y = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 16), new THREE.MeshBasicMaterial({color: new THREE.Color(0, 0, 0), fog: false})); y.position.set(s * 0.92, 0.35, 1.82); y.scale.set(1.05, 0.72, 0.4); y.rotation.z = s * 0.28; billa.add(y); EYES.push(y);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshBasicMaterial({color: '#0a0508', fog: false})); pu.position.set(s * 0.9, 0.35, 2.04); pu.scale.set(0.5, 1.6, 0.3); billa.add(pu);
    const br = S.inked(new THREE.BoxGeometry(1.15, 0.2, 0.2), flatOn('#2c1d33', 0.4), 0.03); br.position.set(s * 0.95, 0.92, 1.8); br.rotation.z = s * 0.36; billa.add(br);
    for (const k of [-1, 0, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.035, 0.035), flatOn('#e9ddec')); w.position.set(s * 2.0, -0.55 + k * 0.24, 1.6); w.rotation.z = s * k * 0.16; billa.add(w); }
    const f = S.inked(new THREE.ConeGeometry(0.15, 0.55, 12), flatOn('#fff6e4', 0.75), 0.02); f.position.set(s * 0.42, -1.25, 1.95); f.rotation.x = Math.PI; billa.add(f); }
  const n = S.inked(new THREE.SphereGeometry(0.2, 16, 12), flatOn('#f06a7a'), 0.02); n.position.set(0, -0.35, 2.08); n.scale.set(1.3, 0.8, 0.6); billa.add(n);
  const mo = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 16), new THREE.MeshBasicMaterial({color: '#1d0a12', fog: false})); mo.position.set(0, -1.1, 1.62); mo.scale.set(1.1, 0.5, 0.4); billa.add(mo);
  const gold = flatOn('#ffc21f', 0.7); const band = S.inked(new THREE.CylinderGeometry(1.15, 1.25, 0.5, 28, 1, true), Object.assign(gold, {side: THREE.DoubleSide}), 0.04); band.position.y = 2.2; billa.add(band);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, p = S.inked(new THREE.ConeGeometry(0.22, 0.65, 10), gold, 0.03); p.position.set(Math.sin(a) * 1.12, 2.7, Math.cos(a) * 1.12); billa.add(p); } }
const PAWS = [1.15, 5.0].map((x) => { const g = new THREE.Group(); const b = S.inked(new THREE.SphereGeometry(0.8, 26, 18), flatOn(BC, 0.45), 0.045); b.scale.set(1.15, 0.75, 1); g.add(b);
  for (const k of [-1, 0, 1]) { const tt = S.inked(new THREE.SphereGeometry(0.34, 18, 12), flatOn(BC, 0.45), 0.035); tt.position.set(k * 0.52, -0.08, 0.72); g.add(tt); const c = S.inked(new THREE.ConeGeometry(0.1, 0.5, 10), flatOn('#fff6e4', 0.75), 0.02); c.position.set(k * 0.52, -0.36, 1.0); c.rotation.x = Math.PI - 0.35; g.add(c); }
  g.userData.x = x; stage.add(g); return g; });

// ------------------------------------------------------------------ characters for Day 14
const HEROES = [   // all four are MECH COMMANDERS (army/roster_live.json); suits ON in battle
  {h: '@om_thavait', r: 'mc', no: 'PEECHE KA PAHREDAAR', note: '🛡️ DHAAL WAAR', coat: '#c0392b', skin: CREAM},
  {h: '@itz_drushil_fjx', r: 'mc', no: 'MISSILE MODE', note: '💥 SAR SE TAKKAR', coat: '#2f6fd1', skin: CREAM},
  {h: '@_.whos.r4jib', r: 'mc', no: 'TAG KING 👑', note: '🚀 AASMANI MUKKA', coat: '#f2b632', skin: '#fff4e2', king: true},
  {h: '@stylish_abhishek09', r: 'mc', no: 'RASSI KAATI!', note: '🕸️ JAAL GIRAYA', coat: '#2e8b57', skin: '#e9e2d8'},
];
HEROES.forEach((d, i) => {
  d.a = new S.Stickman({skin: d.skin, coat: d.coat, collar: d.king ? '#ffffff' : '#f2b632', glove: d.skin, boot: '#5b3a26', seed: 20 + i, lag: {head: 0.06, hands: 0.035}});
  rabbitEars(d.a, {skin: d.skin, splay: 0.15 + i * 0.05}); extras(d.a, 'rabbit');
  d.kit = rankKit2(d.a, d.r);
  if (d.king) { d.crown = kingCrown(d.a); d.crown.position.y = 0.075; d.crown.scale.setScalar(0.92); }
  d.suit = mechSuit(d.a, d.r, {t0: -6, gap: 0.12});
});
const bigShield = new THREE.Group(); { const b = S.inked(new THREE.CylinderGeometry(0.5, 0.5, 0.07, 32), flatOn('#e5742f'), 0.014); b.rotation.x = Math.PI / 2; bigShield.add(b);
  const r1 = S.inked(new THREE.TorusGeometry(0.5, 0.045, 10, 36), flatOn('#c9ced6'), 0.01); bigShield.add(r1); const bs = S.inked(new THREE.SphereGeometry(0.13, 18, 12), flatOn('#ffc21f', 0.7), 0.01); bs.position.z = 0.05; bs.scale.z = 0.6; bigShield.add(bs); stage.add(bigShield); }
// the raiders: Kaanta (orange, silver helmet, red plume) and six cats
const kaanta = new S.Stickman({skin: '#f08a2c', coat: '#9ea7b4', collar: '#f2b632', stripes: '#8a93a0', glove: '#f08a2c', boot: '#f08a2c', hat: 'hardhat', hatColor: '#c9ced6', seed: 7, scale: 1.05, lag: {head: 0.07, hands: 0.04}});
catEars(kaanta, '#f08a2c'); plume(kaanta); extras(kaanta, 'cat');
const CATS = [['#8d8f98', '#7d1014'], ['#c98a4a', '#4a2030'], ['#5b5560', '#7d1014'], ['#d9b27a', '#4a2030'], ['#a0715a', '#7d1014'], ['#777e8c', '#4a2030']].map(([sk, co], i) => {
  const a = new S.Stickman({skin: sk, coat: co, collar: '#e9d9b0', glove: sk, boot: sk, seed: 40 + i, scale: 0.94, lag: {head: 0.07, hands: 0.04}}); catEars(a, sk); extras(a, 'cat'); a.claw = blade(0.5, '#d8dde4'); return a; });
const hBl = blade(0.7), bBl = blade(0.85);
const all = [bunty, guardA, guardB, kaanta, ...CATS, ...HEROES.map((d) => d.a)];
for (const a of all) stage.add(a.root);
stage.add(hood.root);
// what the hood hides: the dome group comes off, two long ears spring up (face stays a dark shape: who it is stays unclear)
const hoodParts = hood.head.children.slice(2, 4);
rabbitEars(hood, {skin: '#3a3442', splay: 0.18});
const hoodCloth = S.inked(new THREE.ConeGeometry(0.3, 0.5, 18), flatOn('#232029', 0.35), 0.012); stage.add(hoodCloth);
netTop.position.set((NW.x0 + NW.x1) / 2, 0.04 + NW.h, NW.z);
// ------------------------------------------------------------------ acting
const talk = (n, o = {}) => face(n, {talk: 0.65, ...o});
const yawTo = (P, W) => Math.atan2(W[0] - P[0], W[2] - P[2]);
const toLocal = (P, yaw, W, s = 1) => { const dx = W[0] - P[0], dz = W[2] - P[2]; return [(dx * Math.cos(yaw) - dz * Math.sin(yaw)) / s, W[1] / s, (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / s]; };
const wloc = (P, yaw, L) => [P[0] + L[0] * Math.cos(yaw) + L[2] * Math.sin(yaw), L[1], P[2] - L[0] * Math.sin(yaw) + L[2] * Math.cos(yaw)];
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const runK = (t0, t1, from, to, fc, extra = {}, step = 0.2) => { const k = [], n = Math.max(1, Math.round((t1 - t0) / step)), yaw = Math.atan2(to[0] - from[0], to[2] - from[2]);
  for (let i = 0; i <= n; i++) { const u = i / n, o = i % 2;
    k.push([t0 + (t1 - t0) * u, pose({pos: lerp3(from, to, u), yaw, lean: [0.3, 0], hip: -0.04,
      hL: [0.3, 1.0, o ? 0.35 : -0.2], hR: [-0.3, 1.0, o ? -0.2 : 0.35], fL: [0.12, o ? 0.25 : 0, o ? -0.2 : 0.3], fR: [-0.12, o ? 0 : 0.25, o ? 0.3 : -0.2], face: fc, ...extra}), 'linear']); }
  return k; };
const cutIn = (k) => { k[0][2] = 'cut'; return k; };
// a cat charging with its blade up
const charge = (t0, t1, from, to) => runK(t0, t1, from, to, face('angry', {open: 0.7}), {hR: [-0.34, 1.55, 0.2]}, 0.16);
// thrown through the air: a ballistic arc, arms and legs loose (the spin is added per frame)
const flung = (t0, dur, from, to, h, yaw) => { const k = []; for (let i = 0; i <= 6; i++) { const u = i / 6, p = lerp3(from, to, u); p[1] += 4 * h * u * (1 - u);
  k.push([t0 + dur * u, pose({pos: p, yaw, lean: [-0.3, 0], hL: [0.5, 1.4, 0.25], hR: [-0.5, 1.35, 0.25], fL: [0.22, 0.2, 0.3], fR: [-0.22, 0.28, 0.2], face: face('shock')}), 'linear']); } return k; };
const OFF = [0, -20, 0], off = (t) => [t, pose('idle', {pos: OFF}), 'cut'];
const cut = (t, p) => [t, p, 'cut'];
const FLY = (P, yaw, fc, o = {}) => pose({pos: P, yaw, lean: [0.42, 0], hL: [0.34, 0.8, -0.28], hR: [-0.34, 0.8, -0.28], fL: [0.1, 0.12, -0.28], fR: [-0.1, 0.06, -0.16], head: [0, 0.2, 0], face: fc, ...o});
const BS = 1.12;

// places
const BW = [-4.6, 0, 1.7], BWY = yawTo(BW, [-7.2, 0, -1.2]);
const H0 = [[-5.1, 0, 3.15], [-4.45, 0, 2.75], [-3.65, 0, 2.15], [-3.1, 0, 1.35]];
const BT = [5.75, 0, 2.3], OT = [6.85, 0, 3.1], RT = [5.1, 0, 3.3];      // at the tent: Bunty, Om, r4jib
const FLAPP = [LT[0] - 0.05, 0.95, LZ + 0.05], CAMT = [6.1, 0, 7.6];
const OM = [8.9, 0, 4.6], OMY = yawTo(OM, [6.7, 0, 2.9]);                    // the rear guard
const DRE = [-5.1, 0, 2.5], RJ = [-6.6, 0, 1.1], AB = [-5.55, 0.55, -0.9];
const NC = [-7.0, 0, -1.9], KP = [-7.0, 0, -1.65];
const HP = [2.5, 0, 0.9], BH = [1.45, 0, 1.0];
const BT2 = [5.2, 0, 2.5], HATCH = [HX, 0, HZ0];
const flapL = toLocal(BT, yawTo(BT, FLAPP), FLAPP, BS);
const END = [[1.05, 0, 1.3], [1.7, 0, -0.5], [2.95, 0, -1.3], [4.35, 0, 0.3]];
const BILLA = [3.1, 5.4, -9.6];

bunty.play([
  [0, pose({pos: BW, yaw: BWY, hR: [-0.4, 1.6, 0.15], hL: [0.35, 1.0, 0.25], lean: [0.05, 0], face: talk('angry', {open: 0.9})})],
  [0.95, pose({pos: BW, yaw: BWY, hR: [-0.42, 1.75, 0.05], hL: [0.35, 1.0, 0.3], lean: [-0.12, 0], squash: 1.05, face: talk('angry', {open: 0.9})}), 'back'],
  [1.75, pose({pos: BW, yaw: BWY, hR: [-0.2, 1.25, 0.58], hL: [0.35, 0.95, 0.1], lean: [0.25, 0], face: talk('angry', {open: 1})}), 'back'],
  [2.55, pose({pos: BW, yaw: BWY, hR: [-0.2, 1.25, 0.58], hL: [0.35, 0.95, 0.1], lean: [0.25, 0], face: face('angry')})],
  cut(2.66, pose('akimbo', {pos: BT, yaw: 0.25, face: face('smug')})),
  [3.7, pose({pos: BT, yaw: 0.2, hL: [0.38, 1.4, 0.3], hR: [-0.21, 0.86, 0.02], face: talk('grin')}), 'back'],
  [4.8, pose({pos: BT, yaw: 0.3, hL: [0.38, 1.4, 0.3], hR: [-0.38, 1.4, 0.3], face: talk('grin', {open: 0.8})}), 'back'],
  [T.open - 0.3, pose({pos: BT, yaw: yawTo(BT, FLAPP), hR: flapL, hL: [0.3, 1.0, 0.3], lean: [0.25, 0], face: face('angry')}), 'inOut'],
  [T.open, pose({pos: [5.3, 0, 2.5], yaw: yawTo(BT, FLAPP), hR: [-0.55, 1.35, 0.0], hL: [0.35, 1.1, 0.1], lean: [-0.2, 0], squash: 1.05, face: face('angry', {open: 0.8})}), 'in'],
  [T.open + 0.9, pose({pos: BT2, yaw: yawTo(BT2, HATCH), hR: [-0.25, 0.9, 0.3], hL: [0.3, 0.9, 0.3], lean: [0.3, 0], head: [0, 0.1, 0], face: face('ooh')}), 'back'],
  [T.hatch + 0.15, pose('shock', {pos: BT2, yaw: yawTo(BT2, HATCH)}), 'back'],
  [9.4, pose('point', {pos: BT2, yaw: yawTo(BT2, HATCH), hR: [-0.18, 0.95, 0.56], face: talk('angry')}), 'back'],
  [T.pour + 0.2, pose('shock', {pos: [4.7, 0, 2.9], yaw: 1.2, squash: 1.06}), 'back'],
  [T.pour + 1.2, pose({pos: [4.6, 0, 3.0], yaw: 1.2, hR: [-0.35, 1.5, 0.3], hL: [0.35, 1.2, 0.3], face: talk('angry', {open: 0.9})}), 'back'],
  [12.9, pose('idle', {pos: [4.6, 0, 3.0], yaw: 1.2, face: face('angry')})],
  off(13.2),
  cut(20.95, pose('akimbo', {pos: [-5.15, 0, -0.75], yaw: -0.9, face: face('grin')})),
  [21.9, pose({pos: [-5.2, 0, -0.7], yaw: -0.8, hR: [-0.3, 1.4, 0.4], hL: [0.21, 0.86, 0.02], lean: [0.1, 0], face: talk('smug')}), 'back'],
  [23.2, pose('akimbo', {pos: [-5.2, 0, -0.7], yaw: -0.5, lean: [-0.15, 0], face: face('happy')}), 'back'],
  [24.2, pose('cheer', {pos: [-5.2, 0, -0.7], yaw: -0.6}), 'back'],
  [24.9, pose('cheer', {pos: [-5.2, 0, -0.7], yaw: -0.6})],
  ...cutIn(runK(25.15, 26.0, [-1.2, 0, 1.9], BH, face('angry'))),
  [26.4, pose({pos: BH, yaw: 1.4, hR: [-0.1, 1.5, 0.52], hL: [0.3, 1.1, 0.35], lean: [0.2, 0], face: face('angry', {open: 0.5})}), 'back'],
  [T.reveal - 0.05, pose({pos: BH, yaw: 1.4, hR: [-0.1, 1.5, 0.52], hL: [0.3, 1.1, 0.35], lean: [0.25, 0], face: face('angry')})],
  [T.reveal + 0.2, pose({pos: [1.25, 0, 1.0], yaw: 1.2, hR: [-0.5, 1.5, 0.0], hL: [0.35, 1.1, 0.2], lean: [-0.2, 0], face: face('angry', {open: 0.6})}), 'out'],
  [T.ears + 0.15, pose('shock', {pos: [1.2, 0, 1.05], yaw: 1.1, squash: 1.07}), 'back'],
  [V.B2 - 0.1, pose({pos: [1.25, 0, 1.05], yaw: 1.25, hR: [-0.25, 1.25, 0.45], hL: [0.3, 0.9, 0.2], lean: [0.1, 0], face: talk('worried', {open: 0.6})}), 'back'],
  [T.quake - 0.02, pose({pos: [1.25, 0, 1.05], yaw: 1.25, hR: [-0.25, 1.25, 0.45], hL: [0.3, 0.9, 0.2], lean: [0.1, 0], face: talk('worried', {open: 0.6})})],
  [T.quake + 0.15, pose('shock', {pos: [1.3, 0, 1.05], yaw: 1.5, squash: 0.92}), 'back'],
  [T.paw1 + 0.2, pose('shock', {pos: [2.35, 0, 1.0], yaw: 2.9, squash: 0.95, head: [0, -0.35, 0]}), 'back'],
  [T.eyes + 0.3, pose({pos: [2.35, 0, 1.0], yaw: 2.9, hR: [-0.4, 1.0, 0.25], hL: [0.4, 1.0, 0.25], head: [0, -0.4, 0], lean: [-0.15, 0], face: face('worried')}), 'back'],
  [34.6, pose({pos: [2.35, 0, 1.0], yaw: 1.2, hR: [-0.4, 1.0, 0.25], hL: [0.4, 1.2, 0.35], face: face('worried')}), 'inOut'],
  [36.0, pose({pos: [2.35, 0, 1.0], yaw: 3.0, hR: [-0.4, 1.2, 0.35], hL: [0.4, 1.0, 0.25], head: [0, -0.3, 0], face: face('angry')}), 'inOut'],
  [DUR, pose({pos: [2.35, 0, 1.0], yaw: 2.2, hR: [-0.4, 1.1, 0.3], hL: [0.4, 1.0, 0.25], face: face('angry')}), 'inOut'],
]);
// two guards fight in the field behind the heroes
const GA = [-0.4, 0, -1.6], GB = [0.6, 0, 2.6];
for (const [g, P, y, o] of [[guardA, GA, -1.5, 0], [guardB, GB, -1.4, 0.35]]) {
  const k = [[0, pose('idle', {pos: P, yaw: y, face: face('worried')})]];
  for (let i = 0, t = 0.6 + o; t < 24.6; t += 0.7, i++) k.push([t, pose({pos: P, yaw: y, hR: i % 2 ? [-0.3, 1.6, 0.1] : [-0.1, 0.95, 0.55], hL: [0.3, 1.0, 0.3], lean: [i % 2 ? -0.1 : 0.3, 0], face: face('angry', {open: 0.5})}), 'inOut']);
  k.push(off(24.9)); g.play(k);
}

// the hooded one runs, is caught by the cloak, the hood falls: two long ears
hood.play([[0, pose('idle', {pos: OFF})], ...cutIn(runK(25.12, 26.05, [0.2, 0, 1.6], HP, face('flat'))),
  [26.35, pose({pos: HP, yaw: 0.5, hL: [0.4, 1.2, 0.2], hR: [-0.35, 1.2, 0.1], lean: [-0.25, 0]}), 'back'],
  [T.reveal, pose({pos: HP, yaw: 0.25, hL: [0.45, 1.3, 0.2], hR: [-0.45, 1.3, 0.2], lean: [-0.3, 0], squash: 1.04}), 'in'],
  [T.reveal + 0.35, pose('crouch', {pos: HP, yaw: 0.15, head: [0, 0.35, 0], squash: 0.88}), 'back'],
  [T.ears + 0.3, pose({pos: HP, yaw: 0.05, hL: [0.25, 0.75, 0.1], hR: [-0.25, 0.75, 0.1], head: [0, -0.05, 0], squash: 1.04}), 'back'],
  [29.6, pose({pos: HP, yaw: -0.25, hL: [0.25, 0.75, 0.1], hR: [-0.25, 0.75, 0.1], head: [-0.15, 0, 0]}), 'inOut'],
  [T.quake, pose({pos: HP, yaw: -0.25, hL: [0.25, 0.75, 0.1], hR: [-0.25, 0.75, 0.1], head: [-0.15, 0, 0]})],
  [T.quake + 0.2, pose('crouch', {pos: [2.75, 0, 0.95], yaw: 0.3}), 'back'],
  ...runK(T.quake + 0.6, T.paw1 + 0.3, [2.75, 0, 0.95], [3.55, 0, 1.75], face('flat')),
  [T.paw1 + 0.7, pose('akimbo', {pos: [3.55, 0, 1.75], yaw: -0.15}), 'back'],
  [DUR, pose('akimbo', {pos: [3.55, 0, 1.75], yaw: -0.3, head: [-0.2, 0, 0]}), 'inOut']]);

// the raid: Kaanta and six cats come through the hole, the rest of the film throws them around
const burstTo = [[-8.3, 0, -0.5], [-5.7, 0, -0.6], [-7.8, 0, 0.6], [-6.1, 0, 0.5], [-8.9, 0, 0.2], [-5.0, 0, -0.1]];
const PIN = [[-2.5, 0, 2.15], [-3.15, 0, 2.55], [-3.75, 0, 2.05]], RING = {0: 0.6, 1: 1.75, 2: 3.2, 5: 4.6};
const TUN = [[5.75, 0, 3.4], [6.9, 0, 3.5], [6.3, 0, 4.2], [7.4, 0, 4.3]];
CATS.forEach((a, i) => {
  const k = [], row = Math.floor(i / 3), fr = [-7 + (i % 3 - 1) * 0.5, 0.2, -4.9 - row * 0.7];
  const mid = lerp3(fr, burstTo[i], 0.45); mid[1] = 1.0 - row * 0.35;   // frame 0: already leaping out of the dust
  k.push([-0.2, pose({pos: fr, yaw: 0, face: face('angry')})], [0.05 + i * 0.03, pose({pos: mid, yaw: 0, hR: [-0.4, 1.65, 0.2], hL: [0.5, 1.35, 0.3], fL: [0.2, 0.3, 0.2], fR: [-0.2, 0.2, -0.25], lean: [0.25, 0], face: face('angry', {open: 1})}), 'linear'],
    [0.5 + i * 0.05, pose('crouch', {pos: burstTo[i], yaw: 0, squash: 0.84, face: face('angry', {open: 0.8})}), 'linear'],
    ...charge(0.85 + i * 0.04, 1.6, burstTo[i], [burstTo[i][0] + 0.4, 0, burstTo[i][2] + 1.2]).filter((q) => q[0] < 0.9), off(0.95));
  if (i < 4) {   // out of the tunnel
    const t0 = T.pour + i * 0.32, E = TUN[i];
    k.push(cut(t0 - 0.05, pose({pos: [HX, -1.9, HZ0], yaw: 0, hL: [0.3, 1.75, 0], hR: [-0.3, 1.75, 0], face: face('angry', {open: 1})})),
      [t0 + 0.2, pose({pos: [HX + (E[0] - HX) * 0.35, 0.75, 1.5], yaw: 0.1, hR: [-0.4, 1.65, 0.2], hL: [0.5, 1.4, 0.2], fL: [0.2, 0.25, 0.2], fR: [-0.2, 0.2, -0.2], face: face('angry', {open: 1})}), 'out'],
      [t0 + 0.5, pose('crouch', {pos: E, yaw: 0.4, squash: 0.84, face: face('smug', {open: 0.8})}), 'in'], [t0 + 0.85, pose('cheer', {pos: E, yaw: 0.5, face: face('grin', {open: 0.8})}), 'back']);
    if (i < 2) {   // two of them run at Om and meet the shield
      const s = i ? 1 : -1, A = wloc(OM, OMY, [s * 0.75, 0, 2.6]), B = wloc(OM, OMY, [s * 0.42, 0, 0.95]), C = wloc(OM, OMY, [s * 1.35, 0.2, 4.2]);
      k.push(...cutIn(charge(12.5, T.om, A, B)), ...flung(T.om + 0.02, 0.75, B, C, 1.5, yawTo(B, OM)), off(15.1));
    } else k.push(off(12.45));
  }
  if (i >= 2 && i <= 4) {   // Drushil's pins
    const p = PIN[i - 2], th = T.dr + (i - 2) * 0.13;
    k.push(cut(15.15, pose({pos: p, yaw: 1.35, hR: [-0.34, 1.5, 0.2], hL: [0.3, 1.0, 0.3], face: face('angry')})), [th - 0.02, pose({pos: p, yaw: 1.4, hR: [-0.34, 1.6, 0.1], hL: [0.4, 1.2, 0.3], lean: [-0.1, 0], face: face('shock')}), 'back'],
      ...flung(th, 0.95, p, [p[0] - 1.7, 0.1, p[2] - 1.7 + (i - 3) * 0.8], 1.9 + i * 0.1, 1.4), off(17.15));
  }
  if (RING[i] !== undefined) {   // r4jib's ground slam
    const an = RING[i], p = [RJ[0] + Math.sin(an) * 1.0, 0, RJ[2] + Math.cos(an) * 0.85], q = [RJ[0] + Math.sin(an) * 3.0, 0.1, RJ[2] + Math.cos(an) * 2.2];
    k.push(cut(17.17, pose({pos: p, yaw: yawTo(p, RJ), hR: [-0.34, 1.5, 0.2], face: face('angry')})), [17.8, pose('idle', {pos: p, yaw: yawTo(p, RJ), head: [0, -0.45, 0], face: face('ooh')}), 'back'],
      [T.rj, pose('crouch', {pos: p, yaw: yawTo(p, RJ), face: face('shock')}), 'in'], ...flung(T.rj + 0.02, 0.8, p, q, 1.7, yawTo(p, RJ)), off(19.05));
  }
  if (i === 3 || i === 4) {   // under the net with Kaanta
    const p = [NC[0] + (i === 3 ? -0.95 : 0.95), 0, NC[2] + 0.1];
    k.push(cut(19.1, pose({pos: p, yaw: 0.1, hR: [-0.34, 1.5, 0.2], hL: [0.3, 1, 0.3], face: face('smug')})), [T.net - 0.05, pose('idle', {pos: p, yaw: 0, head: [0, -0.4, 0], face: face('ooh')}), 'back'],
      [T.net + 0.3, pose('crouch', {pos: p, yaw: 0, hip: -0.36, squash: 0.8, face: face('shock')}), 'back']);
    for (let t = T.net + 0.8, n = i; t < 24.8; t += 0.5, n++) k.push([t, pose('crouch', {pos: p, yaw: n % 2 ? 0.35 : -0.35, hip: -0.34, squash: 0.82, hL: [0.35, 0.8, 0.2], hR: [-0.35, 0.75, 0.2], face: face('worried')}), 'inOut']);
    k.push(off(25.05));
  }
  a.play(k.sort((x, y) => x[0] - y[0]));
});
kaanta.play([
  [-0.2, pose({pos: [-7, 0.6, -4.6], yaw: 0, hR: [-0.4, 1.7, 0.1], hL: [0.5, 1.4, 0.3], face: face('angry', {open: 1})})],
  [0.0, pose({pos: [-6.75, 1.35, -2.6], yaw: 0.1, hR: [-0.42, 1.72, 0.1], hL: [0.52, 1.35, 0.3], fL: [0.22, 0.35, 0.2], fR: [-0.18, 0.2, -0.3], lean: [0.2, 0], face: face('angry', {open: 1})}), 'linear'],
  [0.42, pose('crouch', {pos: [-6.6, 0, -0.9], yaw: 0.2, squash: 0.82, face: face('angry', {open: 1})}), 'in'],
  [0.8, pose('point', {pos: [-6.6, 0, -0.9], yaw: 0.3, face: face('angry', {open: 1})}), 'back'], off(0.95),
  cut(19.1, pose({pos: KP, yaw: 0.2, hL: [0.26, 1.05, 0.4], hR: [-0.26, 1.05, 0.4], head: [0, 0.2, 0], face: face('smug')})),
  [T.net - 0.1, pose({pos: KP, yaw: 0.1, hL: [0.26, 1.05, 0.4], hR: [-0.26, 1.05, 0.4], head: [0, -0.45, 0], face: face('shock')}), 'back'],
  [T.net + 0.3, pose('crouch', {pos: KP, yaw: 0, hip: -0.34, squash: 0.8, hL: [0.26, 0.8, 0.42], hR: [-0.26, 0.8, 0.42], face: face('shock')}), 'back'],
  [22.2, pose('crouch', {pos: KP, yaw: 0, hip: -0.3, hL: [0.26, 0.85, 0.42], hR: [-0.26, 0.85, 0.42], head: [0, 0.4, 0], face: face('worried')}), 'inOut'],
  [23.2, pose('crouch', {pos: KP, yaw: 0, hip: -0.3, hL: [0.26, 0.85, 0.42], hR: [-0.26, 0.85, 0.42], head: [0, -0.1, 0], face: face('shock', {open: 1})}), 'back'],
  [24.2, pose('crouch', {pos: KP, yaw: 0.2, hip: -0.3, hL: [0.26, 0.85, 0.42], hR: [-0.26, 0.85, 0.42], head: [0.2, 0, 0], face: face('angry')}), 'back'], off(25.05),
]);

// heroes: rally at the wall -> one fighting move each -> land in a line when Billa rises
const rallyK = (i) => [[0, pose('idle', {pos: H0[i], yaw: BWY, face: face('angry')})], [1.1 + i * 0.05, pose('crouch', {pos: H0[i], yaw: BWY, face: face('angry')}), 'back'], [1.75 + i * 0.04, pose('cheer', {pos: H0[i], yaw: BWY, squash: 1.05, face: face('angry', {open: 0.9})}), 'back'],
  [2.15, FLY([H0[i][0], 0.7, H0[i][2]], BWY, face('angry', {open: 0.8})), 'out'], [2.6, FLY([H0[i][0] - 0.8, 1.7, H0[i][2] - 0.9], BWY, face('angry')), 'linear']];
const guardP = (E, y, i) => pose(i % 2 ? 'crouch' : 'idle', {pos: E, yaw: y, head: [0, -0.35, 0], hR: [-0.35, 1.2, 0.35], hL: [0.35, 1.1, 0.35], face: face('angry')});
const endK = (i) => { const E = END[i], y = yawTo(E, BILLA); return [off(25.06), cut(T.quake + 0.5, FLY([E[0] + (i < 2 ? -2.4 : 2.4), 2.6, E[2] + 1.4], y, face('angry'))), [T.paw1 + 0.35 + i * 0.06, pose('crouch', {pos: E, yaw: y, squash: 0.84, face: face('angry')}), 'in'],
  [T.eyes + 0.15 + i * 0.05, pose('shock', {pos: E, yaw: y, lean: [-0.15, 0], head: [0, -0.35, 0]}), 'back'], [T.end + 0.4, guardP(E, y, i), 'back'], [DUR, guardP(E, y, i)]]; };
const thumbAt = (P, t0) => [cut(2.66, pose('idle', {pos: P, yaw: yawTo(P, CAMT), face: face('grin')})), [t0, pose('thumbs', {pos: P, yaw: yawTo(P, CAMT), face: face('grin', {open: 0.8})}), 'back']];
const OM2 = wloc(OM, OMY, [0, 0, 0.3]), omWin = pose({pos: OM2, yaw: OMY, hL: [0.42, 0.95, 0.28], hR: [-0.34, 1.6, 0.1], lean: [-0.08, 0], face: face('grin', {open: 0.8})});
HEROES[0].a.play([...rallyK(0), ...thumbAt(OT, V.N1 + 1.0),
  [5.2, pose('idle', {pos: OT, yaw: 0.6, face: face('flat')}), 'inOut'], ...runK(5.4, 6.4, OT, OM, face('angry')),
  [6.9, pose({pos: OM, yaw: OMY, hL: [0.16, 1.0, 0.4], hR: [-0.1, 1.0, 0.4], face: face('angry')}), 'back'],
  [12.4, pose({pos: OM, yaw: OMY, hL: [0.16, 0.95, 0.36], hR: [-0.1, 0.95, 0.36], face: face('angry')})],
  [13.3, pose('crouch', {pos: OM, yaw: OMY, hL: [0.16, 0.8, 0.34], hR: [-0.1, 0.8, 0.34], lean: [-0.1, 0], face: face('angry')}), 'inOut'],
  [T.om, pose({pos: OM2, yaw: OMY, hL: [0.14, 1.0, 0.58], hR: [-0.1, 1.0, 0.58], fL: [0.12, 0, 0.35], fR: [-0.12, 0, -0.25], lean: [0.32, 0], squash: 1.05, face: face('angry', {open: 1})}), 'in'],
  [T.om + 0.55, omWin, 'back'], [15.08, omWin], ...endK(0)]);
{ const D0 = [0.9, 0, 2.2], Y = -Math.PI / 2, M = {lean: [1.0, 0], hip: -0.06, hL: [0.3, 0.75, -0.35], hR: [-0.3, 0.75, -0.35], head: [0, -0.5, 0], face: face('angry', {open: 0.6})}, k = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8, o = i % 2; k.push([15.2 + u * 1.15, pose({pos: lerp3(D0, DRE, u), yaw: Y, ...M, fL: [0.1, o ? 0.3 : 0.05, o ? -0.45 : 0.1], fR: [-0.1, o ? 0.05 : 0.3, o ? 0.1 : -0.45]}), i ? 'linear' : 'cut']); }
  const win = pose('thumbs', {pos: DRE, yaw: 0.15, face: face('grin', {open: 0.8})});
  HEROES[1].a.play([...rallyK(1), off(2.64), ...k, [16.5, pose('crouch', {pos: DRE, yaw: -0.3, squash: 0.84, lean: [-0.1, 0], face: face('angry')}), 'out'], [16.72, win, 'back'], [17.12, win], off(17.15), ...endK(1)]); }
{ const slam = {hip: -0.3, hR: [-0.12, 0.14, 0.42], hL: [0.5, 0.95, -0.15], fL: [0.2, 0, 0.25], fR: [-0.2, 0, -0.3]}, win = pose('akimbo', {pos: RJ, yaw: 0.1, face: face('smug')});
  HEROES[2].a.play([...rallyK(2), ...thumbAt(RT, V.N1 + 0.6), [5.3, pose('crouch', {pos: RT, yaw: 0.2, face: face('angry')}), 'in'], [5.75, FLY([RT[0] - 1.2, 2.4, RT[2] + 0.6], -1.2, face('angry')), 'out'], [6.2, FLY([RT[0] - 5, 4.5, RT[2] + 0.6], -1.2, face('angry')), 'linear'], off(6.25),
    cut(17.17, pose({pos: [RJ[0], 2.0, RJ[2]], yaw: 0.1, hL: [0.4, 0.95, -0.1], hR: [-0.4, 0.95, -0.1], face: face('smug')})), [17.75, pose({pos: [RJ[0], 2.3, RJ[2]], yaw: 0.1, hR: [-0.3, 1.8, 0.0], hL: [0.35, 1.2, 0.3], lean: [-0.15, 0], fL: [0.12, 0.25, 0.1], fR: [-0.12, 0.15, -0.2], squash: 1.06, face: face('angry', {open: 0.9})}), 'out'],
    [T.rj, pose({pos: RJ, yaw: 0.1, ...slam, lean: [0.6, 0], squash: 0.86, head: [0, -0.4, 0], face: face('angry', {open: 0.9})}), 'in'],
    [T.rj + 0.35, pose({pos: RJ, yaw: 0.1, ...slam, lean: [0.55, 0], head: [0, -0.5, 0], face: face('angry')})], [T.rj + 0.7, win, 'back'], [19.0, win], off(19.12), ...endK(2)]); }
{ const win = pose({pos: [AB[0], AB[1] + 0.1, AB[2]], yaw: 0.1, hR: [-0.38, 1.65, 0.1], hL: [0.21, 0.86, 0.02], face: face('grin', {open: 0.9})}), ft = {fL: [0.12, 0.2, 0.1], fR: [-0.12, 0.1, -0.2]};
  HEROES[3].a.play([...rallyK(3), off(2.64),
    cut(19.12, FLY([AB[0] + 1.6, AB[1] + 1.2, AB[2] + 0.6], -1.1, face('angry'))), [19.6, pose({pos: AB, yaw: -0.35, hR: [-0.35, 1.75, -0.05], hL: [0.35, 1.1, 0.3], lean: [-0.15, 0], ...ft, face: face('angry', {open: 0.7})}), 'out'],
    [T.net - 0.12, pose({pos: AB, yaw: -0.35, hR: [0.15, 0.9, 0.5], hL: [0.4, 1.2, 0.1], twist: 0.4, lean: [0.2, 0], ...ft, face: face('angry', {open: 1})}), 'in'],
    [T.net + 0.4, win, 'back'], [20.98, win], off(21.0), ...endK(3)]); }
const J = (...w) => [[2.0, 2.62], ...w, [T.quake + 0.45, T.paw1 + 0.4]];
HEROES[0].suit.jetAt = J(); HEROES[1].suit.jetAt = J([15.1, 16.4]); HEROES[2].suit.jetAt = J([5.35, 6.2], [17.0, T.rj]); HEROES[3].suit.jetAt = J([19.0, 20.95]);

// ------------------------------------------------------------------ per-frame state (pure function of t)
const SPIN = CATS.map((_, i) => [i < 2 ? [T.om + 0.02, 0.75, -1] : null, i >= 2 && i <= 4 ? [T.dr + (i - 2) * 0.13, 0.95, -1] : null, RING[i] !== undefined ? [T.rj + 0.02, 0.8, -1] : null].filter(Boolean));
const prop = (b, a, show, up) => { b.visible = show && a.root.position.y > -8; if (b.visible) holdBlade(b, a, 'R', up); };
stage.onUpdate((t) => {
  for (const a of all) { a.update(t); a.root.visible = a.root.position.y > -8; }
  hood.update(t); hood.root.visible = hood.root.position.y > -8;
  CATS.forEach((a, i) => {
    a.root.rotation.order = 'YXZ'; a.root.rotation.x = 0; let air = false;
    for (const [s, d, n] of SPIN[i]) if (t > s && t < s + d) { const u = (t - s) / d; air = true; a.root.rotation.x = n * Math.PI * 2 * u; a.root.position.y += 0.9 * (1 - Math.cos(Math.PI * 2 * u)) / 2; }
    prop(a.claw, a, !air && !(t > 10 && t < 12.45) && t < T.net, 1.0);
  });
  for (const d of HEROES) d.suit.update(t);
  hBlade.visible = false; scrollRoll.visible = false;
  prop(bBl, bunty, t < 2.64, 0.9); prop(hBl, HEROES[3].a, t > 19 && t < 20.95, 0.9);
  // the wall bursts: planks and stones fly (ballistic, then lie on the ground)
  const age = t - T.burst;
  for (const p of PLANKS) { const hit = (p.v[1] + Math.sqrt(p.v[1] ** 2 + 19.6 * p.p[1])) / 9.8, a = Math.min(age, hit); p.m.position.set(p.p[0] + p.v[0] * a, Math.max(0.06, p.p[1] + p.v[1] * a - 4.9 * a * a), p.p[2] + p.v[2] * a); p.m.rotation.set(age < hit ? p.s[0] * a : 0, p.s[1] * a, age < hit ? p.s[2] * a : 0); }
  { const u = S.ease.out(S.clamp((t + 0.25) / 0.8)); const down = t > 2.62; ram.position.set(down ? -9.9 : -7.15, down ? 0.35 : 0, down ? -0.9 : -6.0 + 3.3 * u); ram.rotation.set(-0.05 * S.ring(t, 0.1, 3, 5), down ? 0.5 : 0, down ? 1.45 : 0); }
  CFLAGS.forEach((f, i) => { f.userData.cloth.rotation.y = 0.35 * Math.sin(t * 3 + i * 2); });
  // { const u = (t * 0.35 + p.o) % 1; p.m.position.set(p.x + Math.sin(p.a + u * 3) * 0.15 + u * 0.5, 0.7 + u * 3.2, p.z - u * 0.4); p.m.scale.setScalar(p.s * (0.5 + 1.6 * u) * Math.sin(Math.PI * Math.min(1, u * 0.98 + 0.02)) + 0.001); }
  // Om's shield (held in both hands; raised aside after the hit)
  { const a = HEROES[0].a; bigShield.visible = t > 5.3 && t < 15.2; if (bigShield.visible) { const y = a.root.rotation.y, w = S.clamp((t - T.om - 0.15) / 0.3), l = (1 + w) / 2, r = (1 - w) / 2;
    bigShield.position.set(a.handL.x * l + a.handR.x * r + Math.sin(y) * 0.08, a.handL.y * l + a.handR.y * r, a.handL.z * l + a.handR.z * r + Math.cos(y) * 0.08); bigShield.rotation.set(0, y + 0.5 * w, 0.1 * S.ring(t, T.om, 3, 6)); } }
  // the tent flaps, the hatch lid
  { const c = S.clamp((t - T.open + 0.04) / 0.35), u = S.ease.back(c), fl = 0.07 * Math.sin(t * 4) * S.clamp((t - T.open) / 0.5); FLAPS[0].rotation.y = -2.1 * u - fl; FLAPS[1].rotation.y = 2.1 * u + fl;
    const g = 0.92 + 0.08 * Math.sin(t * 11); flapM.color.setRGB((1.5 - 0.75 * c) * g, (1.0 - 0.45 * c) * g, (0.5 - 0.15 * c) * g); backM.color.setRGB(0.95 * g, 0.55 * g, 0.24 * g);
    lid.rotation.x = -1.75 * S.ease.back(S.clamp((t - T.hatch) / 0.3)) - 0.12 * Math.max(0, S.ring(t, T.hatch - 0.45, 4, 6)); holeLadder.visible = t > T.hatch + 0.05; }
  // the net: rolled up on its rope until it is cut, then a dome over the raiders
  { const u = S.clamp((t - T.net) / 0.26), b = S.ring(t, T.net + 0.26, 4, 5), w = 0.55 + 0.45 * S.ease.out(u), st = t > T.net + 0.4 ? 0.04 * Math.sin(t * 9) : 0;
    netBall.visible = t > 19 && t < 25.05; netBall.position.set(NC[0], 3.35 * (1 - u * u), NC[2] + 0.1); netBall.scale.set(2.15 * w, (0.45 + 1.1 * u) * (1 + 0.08 * b + st), 1.2 * w); }
  paper.visible = t > 19.05 && t < 25.05; if (paper.visible) { paper.position.copy(kaanta.handL).add(kaanta.handR).multiplyScalar(0.5); paper.position.z += 0.06; paper.position.y -= 0.02; paper.rotation.set(-0.15, kaanta.root.rotation.y, 0.04 * Math.sin(t * 8)); }
  // the hood falls, the ears spring up
  { const on = t < T.reveal; hoodParts.forEach((p) => { p.visible = on; }); const e = S.ease.elastic(S.clamp((t - T.ears) / 0.7)); hood.ears.forEach((q, k) => { q.visible = t >= T.ears; q.scale.set(1, Math.max(0.01, e * 1.12), 1); q.rotation.x = -0.12 + 0.05 * Math.sin(t * 2 + k); });
    const a = t - T.reveal; hoodCloth.visible = a >= 0 && t < 31; if (hoodCloth.visible) { const x = Math.min(a, 0.75); hoodCloth.position.set(HP[0] - 0.1 - 1.1 * x, Math.max(0.12, 1.75 + 1.6 * x - 4.9 * x * x), HP[2] - 0.1 + 0.5 * x); hoodCloth.rotation.set(-0.6 - 3 * x, 0, 4 * x); } }
  // Billa
  { const u = S.ease.out(S.clamp((t - T.quake - 0.1) / 2.0)); billa.visible = t > T.quake; billa.position.set(BILLA[0], -1.2 + (BILLA[1] + 1.2) * u + 0.1 * Math.sin(t * 1.4), BILLA[2]); billa.rotation.set(0.12 + 0.03 * Math.sin(t * 1.1), 0.06 * Math.sin(t * 0.8), 0.02 * Math.sin(t));
    const c = S.clamp((t - T.eyes) / 0.12), on = c * (1 + 1.2 * S.pulse(t, T.eyes, 4)), bl = Math.abs(t - 35.2) < 0.09 ? 0.1 : 1; for (const y of EYES) { y.material.color.setRGB(0.06 + 2.6 * on, 0.04 + 1.7 * on, 0.02 + 0.15 * on); y.scale.y = 0.72 * (0.35 + 0.65 * c) * bl; }
    PAWS.forEach((p, i) => { const t1 = i ? T.paw2 : T.paw1, v = S.ease.in(S.clamp((t - t1 + 0.28) / 0.28)); p.visible = t > t1 - 0.28; p.position.set(p.userData.x, 6.2 - 2.1 * v, -5.3 + 0.75 * v); }); }
  bunty.cape.rotation.x = -0.12 - 0.12 * Math.abs(Math.sin(t * 3.1)) - (t > 25 && t < 26 ? 0.3 : 0);
  for (const a of all) if (a.ears) a.ears.forEach((e, k) => { e.rotation.x = -0.12 + 0.05 * Math.sin(t * 2 + k + a.seed) + 0.3 * S.ring(t, 0.04, 3, 4) + 0.3 * S.ring(t, T.rj, 3, 4) + 0.3 * S.ring(t, T.paw1, 3, 4); });
  flames.forEach((f, i) => { const s = 1 + 0.18 * Math.sin(t * 17 + i * 2.1) + 0.1 * Math.sin(t * 29 + i); f.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); });
});
stage.probe([...bunty.probes, ...HEROES.flatMap((d) => d.a.probes), ...kaanta.probes]);

// ------------------------------------------------------------------ effects
const fx = new S.FX(stage), DUST = '#c9ad85';
fx.dust(T.burst, [-7, 0.6, -4.1], {n: 14, speed: 4.6, size: 0.26, life: 1.0, up: 0.5, color: '#cbb491'}).dust(T.burst + 0.05, [-7, 1.6, -4.1], {n: 12, speed: 3.2, size: 0.28, life: 1.0, up: 1, seed: 3, color: '#a8957a'});
fx.sparks(T.burst, [-7, 1.2, -3.8], {n: 40, speed: 7, dir: [0, 0.5, 1], life: 0.8}).ring(T.burst + 0.06, [-7, 0.03, -3.4], {r1: 3.2, life: 0.6});
fx.dust(0.42, [-6.6, 0.05, -0.9], {n: 8, speed: 1.4, size: 0.12, color: DUST}).dust(2.02, [-4, 0.05, 2.3], {n: 14, speed: 1.8, size: 0.14, r0: 0.8, color: DUST});
fx.dust(T.open, [6.2, 0.4, LZ + 0.2], {n: 8, speed: 1.2, size: 0.07, color: '#d8c49a'}).dust(T.hatch, [HX, 0.1, HZ0], {n: 12, speed: 1.2, size: 0.1, color: '#a8875e'}).ring(T.hatch, [HX, 0.1, HZ0], {r1: 1.2});
for (let i = 0; i < 4; i++) { fx.dust(T.pour + i * 0.32, [HX, 0.1, HZ0 + 0.2], {n: 8, speed: 1.5, size: 0.11, seed: 30 + i, color: '#a8875e'}); fx.dust(T.pour + i * 0.32 + 0.5, [TUN[i][0], 0.05, TUN[i][2]], {n: 6, speed: 1.0, size: 0.08, seed: 40 + i, color: '#a8986a'}); }
const IMP = wloc(OM, OMY, [0, 1.0, 1.0]);
fx.sparks(T.om, IMP, {n: 40, speed: 5, life: 0.6, dir: [Math.sin(OMY), 0.5, Math.cos(OMY)]}).ring(T.om, [IMP[0], 0.03, IMP[2]], {r1: 2.4}).dust(T.om, [IMP[0], 0.05, IMP[2]], {n: 12, speed: 2.0, size: 0.13, color: DUST});
PIN.forEach((p, i) => { fx.sparks(T.dr + i * 0.13, [p[0], 1.0, p[2]], {n: 22, speed: 4, seed: 5 + i}).dust(T.dr + i * 0.13, [p[0], 0.3, p[2]], {n: 8, speed: 1.6, size: 0.12, seed: 50 + i, color: DUST}); });
for (let i = 0; i < 5; i++) fx.dust(15.35 + i * 0.16, [0.2 - i * 0.85, 0.05, 2.25], {n: 5, speed: 0.8, size: 0.1, seed: 60 + i, color: DUST});
fx.dust(16.45, [DRE[0] + 0.2, 0.05, DRE[2]], {n: 9, speed: 1.3, size: 0.12, color: DUST});
fx.sparks(T.rj, [RJ[0], 0.1, RJ[2] + 0.3], {n: 46, speed: 6, life: 0.7}).ring(T.rj, RJ, {r1: 3.6, life: 0.6}).ring(T.rj + 0.1, RJ, {r1: 2.4, life: 0.6, color: [2.2, 1.2, 0.5]}).dust(T.rj, RJ, {n: 18, speed: 3.2, size: 0.2, r0: 0.4, color: DUST});
fx.sparks(T.net - 0.02, [AB[0] - 0.4, 1.9, AB[2] - 0.2], {n: 18, speed: 3, color: [3, 2.8, 2.2]}).dust(T.net + 0.26, [NC[0], 0.05, NC[2]], {n: 16, speed: 1.6, size: 0.14, r0: 1.5, color: DUST}).ring(T.net + 0.26, NC, {r1: 2.8});
fx.dust(T.ears, [HP[0], 1.8, HP[2]], {n: 8, speed: 0.9, size: 0.06, color: '#e9dfc9'});
[[T.paw1, 1.15], [T.paw2, 5.0]].forEach(([tp, x], i) => fx.dust(tp, [x, 3.5, -4.0], {n: 16, speed: 2.4, size: 0.24, life: 1.1, seed: 90 + i, color: '#bda988'}).sparks(tp, [x, 3.6, -3.9], {n: 24, speed: 4.5, seed: 9 + i, color: [2.4, 1.9, 1.2]}));
for (let i = 0; i < 4; i++) fx.dust(T.quake + 0.05 + i * 0.12, [0.4 + i * 1.3, 0.05, -3.4], {n: 7, speed: 1.2, size: 0.13, seed: 95 + i, color: '#bda988'});
stage.lookAt = (t, look) => {
  look.flash = 0.08 * S.pulse(t, 0, 9) + 0.2 * S.pulse(t, T.hatch, 10) + 0.16 * S.pulse(t, T.om, 12) + 0.14 * S.pulse(t, T.dr, 12) + 0.16 * S.pulse(t, T.rj, 12) + 0.25 * S.pulse(t, T.net + 0.26, 10) + 0.2 * S.pulse(t, T.ears, 8) + 0.3 * S.pulse(t, T.paw1, 10) + 0.3 * S.pulse(t, T.eyes, 7);
  const dk = S.clamp((t - T.quake) / 1.2);
  look.saturation = 1.14 - 0.16 * dk; look.exposure = 1.08 * (1 - 0.3 * dk);
};

// ------------------------------------------------------------------ camera
const K = (x, y, z) => [x, y, z];
const keys = [
  [0.0, {pos: K(-6.0, 0.75, 2.3), look: K(-6.9, 1.5, -3.2), fov: 56, roll: -4}],
  [0.75, {pos: K(-5.9, 0.95, 1.9), look: K(-6.8, 1.15, -2.2), fov: 50, roll: 2}, 'out'],
  [1.05, {pos: K(-6.75, 1.05, -0.55), look: K(-4.3, 1.25, 2.1), fov: 48, roll: -2}, 'inOut5'],
  [2.3, {pos: K(-6.4, 1.0, -0.2), look: K(-4.35, 1.45, 2.05), fov: 46, roll: 2}],
  [2.75, {pos: K(6.1, 1.75, 8.6), look: K(6.0, 1.45, 2.6), fov: 46, roll: -1}, 'inOut5'],
  [5.35, {pos: K(6.2, 1.7, 8.1), look: K(6.0, 1.4, 2.6), fov: 45, roll: 1}, 'linear'],
  [5.95, {pos: K(6.45, 1.55, 4.3), look: K(6.15, 0.75, 0.9), fov: 44, roll: -2}, 'out'],
  [7.5, {pos: K(6.4, 1.6, 3.7), look: K(6.15, 0.55, 0.8), fov: 42, roll: 1}, 'linear'],
  [8.1, {pos: K(6.35, 2.3, 3.3), look: K(6.2, 0.2, 0.95), fov: 44, roll: -1}, 'out'],
  [9.95, {pos: K(6.3, 2.25, 3.0), look: K(6.2, 0.15, 0.95), fov: 42, roll: 1}, 'linear'],
  [10.3, {pos: K(6.5, 1.35, 7.2), look: K(6.25, 1.5, 2.0), fov: 48, roll: 2}, 'out'],
  [12.1, {pos: K(6.8, 1.3, 7.6), look: K(6.4, 1.5, 2.2), fov: 48, roll: -1}, 'linear'],
  [12.5, {pos: K(6.35, 1.25, 2.75), look: K(8.85, 1.45, 4.55), fov: 44, roll: -2}, 'inOut5'],
  [13.85, {pos: K(6.6, 1.15, 2.95), look: K(8.85, 1.5, 4.55), fov: 43, roll: 1}],
  [15.05, {pos: K(6.75, 1.15, 3.05), look: K(8.85, 1.5, 4.55), fov: 43, roll: -1}],
  [15.35, {pos: K(-2.2, 1.0, 6.6), look: K(-1.4, 1.5, 2.2), fov: 46, roll: -2}, 'inOut5'],
  [16.4, {pos: K(-4.8, 0.95, 6.2), look: K(-4.7, 1.55, 2.4), fov: 44, roll: 2}, 'inOut2'],
  [17.0, {pos: K(-4.9, 1.0, 5.8), look: K(-5.0, 1.55, 2.4), fov: 43, roll: 0}],
  [17.3, {pos: K(-6.2, 0.6, 6.3), look: K(-6.6, 3.2, 1.0), fov: 50, roll: -2}, 'inOut5'],
  [17.85, {pos: K(-6.2, 0.55, 6.2), look: K(-6.6, 3.2, 1.0), fov: 50, roll: 1}],
  [18.2, {pos: K(-6.25, 0.65, 5.7), look: K(-6.6, 1.6, 1.0), fov: 48, roll: -1}, 'in'],
  [18.95, {pos: K(-6.3, 0.75, 5.4), look: K(-6.6, 1.6, 1.0), fov: 47, roll: 1}],
  [19.25, {pos: K(-6.0, 1.3, 4.2), look: K(-6.35, 1.95, -1.6), fov: 52, roll: 2}, 'inOut5'],
  [20.9, {pos: K(-6.1, 1.35, 3.9), look: K(-6.4, 1.8, -1.6), fov: 51, roll: -1}],
  [21.25, {pos: K(-6.55, 1.35, 1.7), look: K(-6.75, 0.95, -1.8), fov: 44, roll: -2}, 'inOut5'],
  [24.85, {pos: K(-6.7, 1.2, 1.1), look: K(-6.8, 0.95, -1.8), fov: 41, roll: 1}, 'linear'],
  [25.25, {pos: K(1.7, 1.5, 6.6), look: K(1.4, 1.5, 1.0), fov: 46, roll: -2}, 'inOut5'],
  [26.2, {pos: K(1.9, 1.4, 5.9), look: K(1.9, 1.6, 1.0), fov: 44, roll: 1}, 'inOut'],
  [27.3, {pos: K(2.1, 1.35, 5.5), look: K(1.82, 1.7, 1.0), fov: 44, roll: -1}],
  [29.7, {pos: K(2.1, 1.3, 5.4), look: K(2.02, 1.7, 1.0), fov: 43, roll: 1}, 'linear'],
  [30.7, {pos: K(2.5, 1.2, 6.2), look: K(2.7, 2.4, -2.0), fov: 50, roll: -2}, 'inOut'],
  [32.0, {pos: K(2.5, 1.3, 7.9), look: K(2.8, 4.15, -4.6), fov: 53, roll: 1}, 'inOut'],
  [DUR, {pos: K(2.6, 1.35, 8.6), look: K(2.8, 4.2, -4.6), fov: 53, roll: 0}, 'linear'],
];
stage.director = new S.Director(keys);
for (const [t, a] of [[0.02, 0.11], [0.42, 0.04], [2.02, 0.04], [T.open, 0.03], [T.hatch, 0.04], [T.pour, 0.05], [T.om, 0.08], [T.dr, 0.06], [T.dr + 0.26, 0.04], [T.rj, 0.12], [T.net + 0.26, 0.05], [T.reveal, 0.03], [T.ears, 0.03], [T.quake, 0.07], [T.paw1, 0.1], [T.paw2, 0.1], [T.eyes, 0.04]]) stage.director.shake(t, a);
const css = document.createElement('style');
css.textContent = `
.wm{position:absolute;right:40px;top:60px;font:900 26px/1 'Arial Black',Arial;color:#fff;opacity:.45}
#hc{position:absolute;left:0;top:150px;width:1080px;height:520px;opacity:0;transform-origin:540px 220px}
#hc .s1{position:absolute;left:24px;top:40px;width:1032px;height:200px;background:linear-gradient(90deg,#0B0D18f2,#1A2140e6);border-top:8px solid #FFD86A;transform:skewY(-5deg);box-shadow:0 12px 0 #0E0A08}
#hc .s2{position:absolute;left:24px;top:250px;width:740px;height:90px;background:#D9261Cf0;transform:skewY(-5deg);box-shadow:0 8px 0 #0E0A08}
#hc .no{position:absolute;left:60px;top:-62px;font:400 86px/1 Impact;color:#FFD86A;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill;transform:skewY(-5deg)}
#hc .nm{position:absolute;left:60px;top:62px;font:400 140px/1 Impact;color:#fff;white-space:nowrap;transform-origin:0 50%}
#hc .tt{position:absolute;left:66px;top:262px;font:400 56px/1 Impact;color:#fff;letter-spacing:2px;transform:skewY(-5deg);white-space:nowrap}
#hc .st{position:absolute;left:66px;top:372px;transform:skewY(-5deg)}
#hc .st span{display:inline-flex;align-items:center;gap:16px;border:5px solid #0E0A08;border-radius:16px;padding:10px 22px 10px 12px;font:400 54px/1 Impact;color:#0E0A08;box-shadow:0 8px 0 #0E0A08}
#hc .st b{display:inline-block;width:64px;height:64px;border-radius:50%;background:#0E0A08;color:#fff;font:900 40px/64px Arial;text-align:center}
#hc.king .s1{background:linear-gradient(90deg,#FFD21Ff2,#FFB000e6);border-top-color:#fff}
#hc.king .nm{color:#0E0A08}
#ttl{position:absolute;left:0;right:0;top:210px;text-align:center}
#ttl .a{font:400 64px/1 Impact;color:#fff;letter-spacing:3px;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill}
#ttl .b{font:400 168px/1 Impact;color:#FFD86A;-webkit-text-stroke:14px #0E0A08;paint-order:stroke fill;text-shadow:0 12px 0 #0E0A08;margin-top:14px}
#vr{position:absolute;left:40px;right:40px;top:200px;text-align:center;opacity:0}
#vr .a{font:400 64px/1 Impact;color:#fff;letter-spacing:3px;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill}
#vr .row{display:flex;justify-content:center;gap:24px;margin-top:26px}
#vr .v{font:400 96px/1 Impact;color:#0E0A08;background:#FFD86A;border:8px solid #0E0A08;border-radius:30px;padding:18px 30px;box-shadow:0 12px 0 #0E0A08}
#vr .v.l{background:#9a9a9a;font-size:66px;align-self:center;opacity:.9}
#vr .who{margin-top:34px;display:flex;flex-direction:column;align-items:center;gap:14px}
#vr .who span{font:400 54px/1 Impact;color:#fff;background:#0B0D18e8;border:5px solid #FFD86A;border-radius:14px;padding:10px 22px}
#end{position:absolute;left:30px;right:30px;top:220px;text-align:center;opacity:0}
#end .a{font:400 120px/1 Impact;color:#fff;-webkit-text-stroke:12px #0E0A08;paint-order:stroke fill;text-shadow:0 10px 0 #0E0A08}
#end .row{display:flex;justify-content:center;gap:22px;margin-top:40px}
#end .v{font:400 84px/1 Impact;color:#0E0A08;background:#FF8A3D;border:8px solid #0E0A08;border-radius:30px;padding:20px 26px;box-shadow:0 12px 0 #0E0A08}
#end .v.j{background:#C79BFF}
#end .or{font:400 70px/1 Impact;color:#fff;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill;align-self:center}
#end .q{margin-top:34px;font:400 54px/1.15 Impact;color:#fff;-webkit-text-stroke:7px #0E0A08;paint-order:stroke fill}
#tagask{position:absolute;left:30px;right:30px;top:1330px;text-align:center;opacity:0;font:400 66px/1.1 Impact;color:#fff;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill}
#tagask em{font-style:normal;color:#FFD86A}
#days{position:absolute;left:0;right:0;top:1560px;text-align:center;opacity:0}
#days span{font:400 56px/1 Impact;color:#fff;background:#D9261Cf0;border:6px solid #0E0A08;border-radius:16px;padding:12px 26px;box-shadow:0 8px 0 #0E0A08}`;
document.head.appendChild(css);
css.textContent += `
#hc.promo .s1{background:linear-gradient(90deg,#B3171Bf2,#FF5A4Ae6);border-top-color:#FFD86A}
#vr .who{flex-direction:row;justify-content:center;flex-wrap:wrap}
#end .v.j{background:#4FE3FF}`;
css.textContent += `
#vr .v{font-size:76px;white-space:nowrap}
#vr .v.l{font-size:54px}
#vr .who span{font-size:58px;border-color:#4FE3FF}
#scan{position:absolute;left:40px;right:40px;top:210px;text-align:center;opacity:0}
#scan .a{font:400 60px/1 Impact;color:#fff;letter-spacing:3px;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill}
#scan .r{display:inline-block;margin-top:20px;font:400 70px/1 Impact;border:7px solid #0E0A08;border-radius:22px;padding:14px 26px;box-shadow:0 10px 0 #0E0A08}
#scan .r1{background:#FFD86A;color:#0E0A08} #scan .r1 b{color:#C81E1E;font-weight:400}
#scan .r2{background:#2AF59A;color:#0E0A08}
#cm{position:absolute;left:60px;right:60px;top:190px;opacity:0;background:#fffdf6;border:8px solid #0E0A08;border-radius:34px;padding:30px 36px;box-shadow:0 14px 0 #0E0A08}
#cm .u{font:400 60px/1 Impact;color:#C81E1E}
#cm .x{font:700 56px/1.25 Poppins,Arial;color:#0E0A08;margin-top:16px}
#cm .x b{background:#FFD86A;padding:0 10px;border-radius:10px}
#nk{position:absolute;left:0;right:0;top:230px;text-align:center;opacity:0}
#nk span{display:inline-block;font:400 74px/1 Impact;background:#2AF59A;color:#0E0A08;border:8px solid #0E0A08;border-radius:24px;padding:18px 30px;box-shadow:0 12px 0 #0E0A08}
#hm{position:absolute;left:0;right:0;top:210px;text-align:center;opacity:0;font:400 128px/1.05 Impact;color:#FFD86A;-webkit-text-stroke:14px #0E0A08;paint-order:stroke fill}
#su{position:absolute;left:0;right:0;top:300px;text-align:center;opacity:0;font:400 190px/1 Impact;color:#FF5A4A;-webkit-text-stroke:16px #0E0A08;paint-order:stroke fill;text-shadow:0 14px 0 #0E0A08}
#end .v{background:#FFD86A}
#end .v.j{background:#4FE3FF}`;
const ov = stage.overlay;
ov.insertAdjacentHTML('beforeend', `
<div id="ttl"><div class="a">AKHIRI JUNG · 15 DEC</div><div class="b">HAMLA!</div></div>
<div id="vr"><div class="a">KAL KA VOTE</div><div class="row"><div class="v">🔦 KHOLO 2</div><div class="v l">✋ RUKO 0</div></div>
<div class="who"><span id="vw1">@_.whos.r4jib ✓</span><span id="vw2">@om_thavait ✓</span></div></div>
<div id="scan"><div class="r r1" id="sc1">TENT MEIN: <b>KOI NAHI ❌</b></div><br><div class="r r2" id="sc2">DARWAZA = SURANG ✅</div></div>
<div id="cm"><div class="u">💬 @om_thavait ka comment</div><div class="x">"Kholo par koi <b>piche se defence</b> ke liye raho"</div></div>
<div id="nk"><span>🎭 NAKLI NAQSHA CHAL GAYA ✅</span></div>
<div id="hm">WO EK<br>KHARGOSH HAI?!</div>
<div id="hc"><div class="s1"></div><div class="s2"></div><div class="no" id="hno"></div><div class="nm" id="hnm"></div><div class="tt" id="htt"></div><div class="st"><span id="hst"></span></div></div>
<div id="end"><div class="a">COMMENT KARO 👇</div><div class="row"><div class="v">🐰 GADDAAR</div><div class="or">ya</div><div class="v j">👹 BILLA</div></div>
<div class="q">Pehle kis par vaar karein?</div></div>
<div id="tagask">TAG karo, agli entry<br>tumhare <em>DOST</em> ki ho sakti hai</div>
<div id="days"><span>⚔️ JUNG JAARI HAI · KAL AAGE</span></div>
<div class="wm">akhiri_jung</div>`);
const $ = (id) => document.getElementById(id);
export const CAPS = [
  {t: 0.0, end: 1.05, text: 'HAMLA!', hi: true},
  {t: 1.1, end: 1.95, text: 'SUIT waalo...', hi: ['SUIT']},
  {t: 1.95, end: 2.7, text: 'AAGE!', hi: true},
  {t: 2.9, end: 4.0, text: 'Do VOTE aaye...', hi: ['VOTE']},
  {t: 4.0, end: 4.9, text: 'dono ne kaha'},
  {t: 4.9, end: 5.7, text: 'KHOLO!', hi: true},
  {t: 5.95, end: 7.45, text: 'Andar KOI nahi...', hi: ['KOI']},
  {t: 7.45, end: 8.7, text: 'bas ek SURANG!', hi: ['SURANG']},
  {t: 8.7, end: 10.1, text: 'DARWAZA yahi tha.', hi: ['DARWAZA']},
  {t: 10.4, end: 11.2, text: 'Par ek SAATHI', hi: ['SAATHI']},
  {t: 11.2, end: 12.15, text: 'ne kaha tha...'},
  {t: 12.2, end: 13.3, text: 'PEECHE bhi koi raho!', hi: ['PEECHE']},
  {t: 13.45, end: 14.6, text: 'DHAAL maaro!', hi: ['DHAAL']},
  {t: 15.4, end: 16.5, text: 'TAKKAR maaro!', hi: ['TAKKAR']},
  {t: 17.3, end: 18.35, text: 'Upar se VAAR!', hi: ['VAAR']},
  {t: 19.35, end: 20.5, text: 'JAAL giraao!', hi: ['JAAL']},
  {t: 21.35, end: 22.5, text: 'NAKLI naqsha', hi: ['NAKLI']},
  {t: 22.5, end: 23.6, text: 'kaam kar gaya...'},
  {t: 23.65, end: 24.4, text: 'KAANTA seedha', hi: ['KAANTA']},
  {t: 24.4, end: 25.1, text: 'JAAL mein!', hi: ['JAAL']},
  {t: 25.4, end: 26.75, text: 'Tabhi NAQAAB gira...', hi: ['NAQAAB']},
  {t: 26.8, end: 28.35, text: 'do lambe KAAN!', hi: ['KAAN']},
  {t: 28.45, end: 29.15, text: 'Wo HUM MEIN SE', hi: ['HUM', 'MEIN', 'SE']},
  {t: 29.15, end: 29.68, text: 'ek hai.'},
  {t: 29.7, end: 30.3, text: 'TUM...?', hi: true},
  {t: 30.4, end: 31.05, text: 'Aur DEEWAR', hi: ['DEEWAR']},
  {t: 31.05, end: 32.1, text: 'ke peeche...'},
  {t: 32.15, end: 33.25, text: 'BILLA aa gaya.', hi: ['BILLA']},
];
const caps = new S.Captions(ov, CAPS);
const ease = S.ease;
// [hero index, start, end]: each card fully on screen only while the camera holds (no whip inside a window)
const CARDS = [[0, 13.42, 14.98], [1, 15.42, 16.98], [2, 17.36, 18.94], [3, 19.32, 20.88]];
let curHero = -1;
stage.onFrame((t) => {
  for (const a of all) if (a.root.visible) a.drawFace(t);
  caps.seek(t);
  const win = (id, t0, t1, pop = 0.15) => { const u = S.clamp((t - t0) / 0.18) * S.clamp((t1 - t) / 0.15), e = $(id); e.style.opacity = u; e.style.transform = `scale(${1 - pop + pop * ease.back(S.clamp((t - t0) / 0.3))})`; };
  const to = S.clamp((2.5 - t) / 0.15); $('ttl').style.opacity = to; $('ttl').style.transform = `scale(${1 + 0.12 * S.pulse(t, 0, 6)})`;
  win('vr', V.N1, 5.5); $('vw1').style.opacity = S.clamp((t - (V.N1 + 0.6)) / 0.2); $('vw2').style.opacity = S.clamp((t - (V.N1 + 1.0)) / 0.2);
  $('scan').style.opacity = S.clamp((t - 6.2) / 0.15) * S.clamp((10.05 - t) / 0.12);
  $('sc1').style.transform = `scale(${1 + 0.12 * S.pulse(t, 6.2, 8)})`; $('sc2').style.opacity = S.clamp((t - 8.75) / 0.15); $('sc2').style.transform = `scale(${1 + 0.15 * S.pulse(t, 8.75, 8)})`;
  win('cm', 10.65, 13.2); win('nk', 21.75, 24.8); win('hm', 28.1, 29.95);
  const c = CARDS.find(([, a, b]) => t >= a && t < b), hi = c ? c[0] : -1;
  const hc = $('hc');
  if (hi >= 0) {
    const d = HEROES[hi], [rn, rc, ri] = RANK[d.r];
    if (hi !== curHero) {
      hc.className = d.king ? 'king' : '';
      $('hno').textContent = d.no; $('hnm').innerHTML = '<i style="font-style:normal;color:' + (d.king ? '#C81E1E' : '#FFD86A') + '">@</i>' + d.h.slice(1);
      $('htt').textContent = d.note;
      const nm = $('hnm'); nm.style.transform = 'none'; const w = nm.scrollWidth; nm.style.transform = `skewY(-5deg) scaleX(${Math.min(1, 940 / w)})`;
      const st = $('hst'); st.style.background = rc; st.innerHTML = `<b style="color:${rc}">${ri}</b>${rn}`;
    }
    const [, a, b] = c, u = S.clamp((t - a) / 0.16), o = S.clamp((b - t) / 0.12);
    hc.style.opacity = Math.min(u, o); hc.style.transform = `scale(${0.92 + 0.08 * ease.back(u)})`;
  } else hc.style.opacity = 0;
  curHero = hi;
  const eu = S.clamp((t - T.end) / 0.2); $('end').style.opacity = eu; $('end').style.transform = `scale(${0.8 + 0.2 * ease.back(eu)})`;
  const tu2 = S.clamp((t - (T.end + 1.2)) / 0.2); $('tagask').style.opacity = tu2; $('tagask').style.transform = `translateY(${(1 - ease.out(tu2)) * 40}px)`;
  const du = S.clamp((t - (T.end + 1.7)) / 0.2); $('days').style.opacity = du;
});
stage.start();
