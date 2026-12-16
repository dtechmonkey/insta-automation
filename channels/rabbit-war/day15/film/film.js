// Akhiri Jung · Day 15 "BILLA ANDAR" (16 Dec 2026). 36.5 s, 1080x1920, 30 fps, stickman engine. Episode 1 of the last 2.
// Story: the Day 14 vote was BILLA 1, GADDAAR 0, DONO 1. Billa breaks through the wall on frame 0. Half the soldiers chase the
// traitor (om_thavait's idea), the four Mech Commanders attack Billa and every attack fails. Bunty stands alone under the paw;
// the hooded one steps between and unmasks: Munshi ji, the camp's old map-writer: "Ise maine paala tha."
// Vote: the finishing move for the finale, MUKKA or JAAL.
import * as S from 'stick';
const {THREE} = S;
const {pose, face} = S;

const DUR = 36.5;
const stage = new S.Stage({duration: DUR, fps: 30});
const rig = S.sunRig(stage, {azimuth: 228, elevation: 21, area: 15, target: [3.4, 0, 0.3], fogDensity: 0.008});
S.sky(stage, {sunDir: rig.dir, cover: 0.45});
S.hills(stage);
stage.look.saturation = 1.14; stage.look.tint = [1.07, 0.95, 0.85];

// ------------------------------------------------------------------ voice and beat times (from day08/audio)
export const V = {B0: 0.35, N1: 2.9, N2: 5.3, N3: 8.8, N4a: 12.35, N4b: 14.65, N4c: 16.95, N4d: 19.9, N5: 21.2, M1: 24.75, N6: 26.3, M2: 29.4, N7: 32.2};
export const T = {burst: -0.16, roar: 0.75, vote: 2.9, chase: 5.2, fly: 8.7, jet: 9.5, hold: 11.6, om: 12.1, dr: 14.4, punch: 16.38, rj: 16.75, net: 18.9, rip: 19.7, alone: 21.0, raise: 22.6, stop: 24.75, off: 25.95, soft: 30.6, end: 32.0};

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
wall(-3.4, 0.3, -4.6, 3.3, STONE); wall(5.9, 9, -4.6, 3.3, STONE);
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
put(table, -5.5, 0, 1.0);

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
put(crate(0.62), -1.6, 0, -1.2, 0.3); put(crate(0.5), -1.55, 0.62, -1.2, 0.7); put(crate(0.55), -2.9, 0, -0.4, -0.2);
put(barrel(), -2.2, 0, -0.4); put(barrel(), -2.5, 0, -2.8);
put(spearRack(), -1.6, 0, -3.6, 0.0);
[[-1.2, -3.9], [-4.75, -3.95], [-10.2, -3.9]].forEach(([x, z]) => put(torch(), x, 0, z));
[[-0.2, 2.6, -4.12], [7.5, 2.6, -4.12], [-14.2, 2.6, -4.12]].forEach(([x, y, z], i) => put(banner(i), x, y, z));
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
for (const [x, z, ry] of [[7.45, 1.2, -0.6], [9.95, 1.15, -0.2], [12.5, 1.2, -0.5]]) { const s = put(shield(), x, 0, z, ry); s.rotation.x = -0.25; }
function helmetPole() { const g = new THREE.Group(); const p = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 6), wood('#6d4826')); p.position.y = 0.7; g.add(p);
  const h = mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), S.mat('#9aa3af', {metal: 0.2, rough: 0.5})); h.position.y = 1.38; g.add(h); return g; }
for (const [x, z] of [[7.6, 1.9], [10.1, 2.1], [12.8, -1.0]]) put(helmetPole(), x, 0, z);
put(spearRack(), 9.4, 0, 3.1, 0.2); 
put(barrel(), 8.0, 0, 2.6); put(barrel(), 12.2, 0, 2.4); put(crate(0.5), 11.6, 0, 3.2, 0.4); put(crate(0.45), 11.6, 0.5, 3.2, 0.9); put(sandbags(), 9.0, 0, -1.2, 0.2);
for (const x of [9.9]) { const p = mesh(new THREE.CylinderGeometry(0.035, 0.04, 3.0, 8), wood('#4a3020')); p.position.set(x, 1.5, -0.6); stage.add(p); put(banner(1), x + 0.5, 2.9, -0.6); }
for (const [x, z] of [[10.8, 2.3]]) put(torch(1.6), x, 0, z);
{ const f = new THREE.Group();
  for (let i = 0; i < 6; i++) { const l = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.6, 6), wood('#5a3a22')); l.rotation.set(Math.PI / 2 - 0.35, i * 1.05, 0); l.position.set(Math.sin(i * 1.05) * 0.1, 0.1, Math.cos(i * 1.05) * 0.1); f.add(l); }
  for (let i = 0; i < 2; i++) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.13 - i * 0.03, 0.42 - i * 0.08, 12), new THREE.MeshBasicMaterial({color: new THREE.Color(2.7, 1.3 + i * 0.25, 0.3), fog: false})); fl.position.set((i - 0.5) * 0.06, 0.3, 0); f.add(fl); flames.push(fl); }
  put(f, 10.1, 0, 4.4); }
// ------------------------------------------------------------------ Day 15: Billa inside the camp, rubble, the heroes, Munshi
frameG.visible = false; netG.visible = false; bigNet.visible = false; breach.visible = false; FLAPS.forEach((f) => { f.rotation.y = 0; }); lid.rotation.x = -1.75;
const flatOn = (c, g = 0.6) => S.flatMaterial(c, {lit: 0.42, glow: g});
const GAP = [3.1, -4.6], PLANKS = [];
const rockM = ['#a79d8d', '#8f8678', '#b5aa97'].map((c) => S.mat(c, {rough: 1, flat: true})); rockM.forEach((m) => { m.flatShading = true; });
{ const r = S.rng(52);   // the wall bursts: big blocks, planks and small stones (ballistic, then they lie on the ground)
  for (let i = 0; i < 64; i++) { const big = i < 22, w = big ? 0.34 + r() * 0.3 : 0.14 + r() * 0.16, h = w * 0.7;
    const p = mesh(new THREE.DodecahedronGeometry(w * 0.6, 0).scale(1.15, 0.75, 0.95), rockM[i % 3]); stage.add(p);
    PLANKS.push({m: p, h: h / 2, v: [(r() - 0.5) * 9, 1.4 + r() * 4.4, 0.8 + r() * 3.6], s: [(r() - 0.5) * 11, (r() - 0.5) * 8, (r() - 0.5) * 11], p: [GAP[0] + (r() - 0.5) * 4.6, 0.5 + r() * 2.8, GAP[1] + 0.3]}); }
  // rubble left in the gap and broken wall ends
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, k = r(), w = 0.3 + r() * 0.5, p = mesh(new THREE.DodecahedronGeometry(w * 0.6, 0).scale(1.2, 0.8, 1), rockM[i % 3]);
    p.position.set(GAP[0] + side * (2.3 + k * 0.75), Math.max(0.1, (1 - Math.abs(r() - k)) * k * 2.9), -4.55 + r() * 0.9); p.rotation.set((r() - 0.5) * 0.6, r() * 3, (r() - 0.5) * 0.6); stage.add(p); } }
// arrows and dropped shields around the arena, three small fires
{ const r = S.rng(77); for (let i = 0; i < 24; i++) { const g = new THREE.Group(); const s = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 5), wood('#a9773f')); s.position.y = 0.26; g.add(s);
    const f = mesh(new THREE.BoxGeometry(0.07, 0.12, 0.008), S.mat(i % 2 ? '#d9342b' : '#e5742f')); f.position.y = 0.5; g.add(f); put(g, -3 + r() * 10, 0, i % 3 ? -2.8 - r() * 0.8 : 4.2 + r() * 1.6); g.rotation.set((r() - 0.5) * 0.9, r() * 3, (r() - 0.5) * 0.9); } }
for (const [x, z, ry] of [[-0.9, 1.2, 0.4], [5.0, 3.3, 1.2], [0.2, 4.3, 2.1]]) { const s = put(shield(), x, 0, z, ry); s.rotation.x = -Math.PI / 2 + 0.12; s.position.y = -0.2; }
for (const [x, z] of [[-1.9, 0.4], [6.6, -2.9], [-0.9, -2.9]]) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.2 - i * 0.03, 0.75 - i * 0.12, 12), new THREE.MeshBasicMaterial({color: new THREE.Color(2.7, 1.1 + i * 0.3, 0.25), fog: false})); fl.position.set((i - 1) * 0.16, 0.36, (i % 2) * 0.1); g.add(fl); flames.push(fl); } put(g, x, 0, z); }

// Billa, inside now: head, body, two arms and paws, a tail
const BC = '#4a3550', BCL = 0.45, billa = new THREE.Group(), EYES = [], PUPS = [], BROWS = []; stage.add(billa);
let mouth, jaw;
{ const hd = S.inked(new THREE.SphereGeometry(2.3, 40, 28), flatOn(BC, BCL), 0.07); hd.scale.set(1.12, 0.94, 0.9); billa.add(hd);
  for (const s of [-1, 1]) { const e = S.inked(new THREE.ConeGeometry(0.85, 1.7, 20), flatOn(BC, BCL), 0.06); e.position.set(s * 1.55, 2.05, 0); e.rotation.z = -s * 0.42; e.scale.z = 0.5; billa.add(e);
    const ie = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.1, 18), flatOn('#a14a5c')); ie.position.set(s * 1.52, 1.95, 0.32); ie.rotation.z = -s * 0.42; ie.scale.z = 0.4; billa.add(ie);
    const y = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 16), new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 1.55, 0.16), fog: false})); y.position.set(s * 0.92, 0.35, 1.82); y.scale.set(1.05, 0.72, 0.4); y.rotation.z = s * 0.28; billa.add(y); EYES.push(y);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshBasicMaterial({color: '#0a0508', fog: false})); pu.position.set(s * 0.9, 0.35, 2.04); pu.scale.set(0.5, 1.6, 0.3); billa.add(pu); PUPS.push(pu);
    const br = S.inked(new THREE.BoxGeometry(1.15, 0.2, 0.2), flatOn('#2c1d33', 0.4), 0.03); br.position.set(s * 0.95, 0.92, 1.8); billa.add(br); br.userData.s = s; BROWS.push(br);
    for (const k of [-1, 0, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.035, 0.035), flatOn('#e9ddec')); w.position.set(s * 2.0, -0.55 + k * 0.24, 1.6); w.rotation.z = s * k * 0.16; billa.add(w); }
    const f = S.inked(new THREE.ConeGeometry(0.15, 0.55, 12), flatOn('#fff6e4', 0.75), 0.02); f.position.set(s * 0.42, -0.95, 2.02); f.rotation.x = Math.PI; billa.add(f); }
  const n = S.inked(new THREE.SphereGeometry(0.2, 16, 12), flatOn('#f06a7a'), 0.02); n.position.set(0, -0.35, 2.08); n.scale.set(1.3, 0.8, 0.6); billa.add(n);
  mouth = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 16), new THREE.MeshBasicMaterial({color: '#1d0a12', fog: false})); mouth.position.set(0, -1.05, 1.66); billa.add(mouth);
  jaw = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 12), flatOn('#c8475a')); jaw.position.set(0, -1.4, 1.86); billa.add(jaw);
  const gold = flatOn('#ffc21f', 0.7); const band = S.inked(new THREE.CylinderGeometry(1.15, 1.25, 0.5, 28, 1, true), Object.assign(gold, {side: THREE.DoubleSide}), 0.04); band.position.y = 2.2; billa.add(band);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, p = S.inked(new THREE.ConeGeometry(0.22, 0.65, 10), gold, 0.03); p.position.set(Math.sin(a) * 1.12, 2.7, Math.cos(a) * 1.12); billa.add(p); } }
const bodyB = S.inked(new THREE.SphereGeometry(3.1, 34, 24), flatOn('#412e47', 0.4), 0.07); bodyB.scale.set(1, 0.95, 1.2); stage.add(bodyB);
const TAIL = []; for (let i = 0; i < 12; i++) { const b = S.inked(new THREE.SphereGeometry(0.62 - i * 0.02, 18, 12), flatOn(BC, BCL), 0.045); stage.add(b); TAIL.push(b); }
const PAWS = [0, 1].map(() => { const g = new THREE.Group(); const b = S.inked(new THREE.SphereGeometry(0.8, 26, 18), flatOn(BC, BCL), 0.045); b.scale.set(1.15, 0.75, 1); g.add(b);
  for (const k of [-1, 0, 1]) { const tt = S.inked(new THREE.SphereGeometry(0.34, 18, 12), flatOn(BC, BCL), 0.035); tt.position.set(k * 0.52, -0.08, 0.72); g.add(tt); const c = S.inked(new THREE.ConeGeometry(0.1, 0.5, 10), flatOn('#fff6e4', 0.75), 0.02); c.position.set(k * 0.52, -0.2, 1.12); c.rotation.x = Math.PI / 2 + 0.5; g.add(c); }
  stage.add(g); return g; });
const ARMS = [0, 1].map(() => { const a = S.inked(new THREE.CylinderGeometry(0.62, 0.8, 1, 20), flatOn(BC, BCL), 0.045); stage.add(a); return a; });
const clawM = new THREE.MeshBasicMaterial({color: new THREE.Color(2.6, 2.4, 2.0), fog: false, transparent: true, opacity: 0.95, depthWrite: false});
const SLASH = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 0.02), clawM); stage.add(m); return m; });

// the net (Abhishek's) and its torn pieces; Om's shield and its two halves
netBall.visible = false;
const SHREDS = []; { const r = S.rng(9); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9 + r() * 0.8, 0.8 + r() * 0.6), new THREE.MeshStandardMaterial({map: NETTEX, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1})); stage.add(m); SHREDS.push({m, v: [(r() - 0.5) * 11, 1.5 + r() * 4, 2 + r() * 5], s: [(r() - 0.5) * 9, (r() - 0.5) * 9, (r() - 0.5) * 9], p: [3.1 + (r() - 0.5) * 3.4, 2.4 + r() * 2.2, -3.0]}); } }
const bigShield = new THREE.Group(); { const b = S.inked(new THREE.CylinderGeometry(0.5, 0.5, 0.07, 32), flatOn('#e5742f'), 0.014); b.rotation.x = Math.PI / 2; bigShield.add(b);
  bigShield.add(S.inked(new THREE.TorusGeometry(0.5, 0.045, 10, 36), flatOn('#c9ced6'), 0.01)); const bs = S.inked(new THREE.SphereGeometry(0.13, 18, 12), flatOn('#ffc21f', 0.7), 0.01); bs.position.z = 0.05; bs.scale.z = 0.6; bigShield.add(bs); stage.add(bigShield); }
const HALVES = [0, 1].map((k) => { const g = new THREE.Group(); const b = S.inked(new THREE.CylinderGeometry(0.5, 0.5, 0.07, 20, 1, false, k * Math.PI, Math.PI), Object.assign(flatOn('#e5742f'), {side: THREE.DoubleSide}), 0.014); b.rotation.x = Math.PI / 2; g.add(b);
  g.add(S.inked(new THREE.TorusGeometry(0.5, 0.045, 8, 20, Math.PI), flatOn('#c9ced6'), 0.01)); g.children[1].rotation.z = k ? Math.PI / 2 : -Math.PI / 2; stage.add(g); return g; });

// ------------------------------------------------------------------ characters for Day 15
const HEROES = [   // all four are MECH COMMANDERS (army/roster_live.json)
  {h: '@om_thavait', r: 'mc', no: 'SABSE AAGE', note: '🛡️ AKELE ROKA PANJA', coat: '#c0392b', skin: CREAM},
  {h: '@itz_drushil_fjx', r: 'mc', no: 'MISSILE MODE', note: '💥 SEEDHA NAAK PAR', coat: '#2f6fd1', skin: CREAM},
  {h: '@_.whos.r4jib', r: 'mc', no: 'TAG KING 👑', note: '🚀 AASMANI MUKKA', coat: '#f2b632', skin: '#fff4e2', king: true},
  {h: '@stylish_abhishek09', r: 'mc', no: 'JAAL MASTER', note: '🕸️ BILLA KO BAANDHA', coat: '#2e8b57', skin: '#e9e2d8'},
];
HEROES.forEach((d, i) => {
  d.a = new S.Stickman({skin: d.skin, coat: d.coat, collar: d.king ? '#ffffff' : '#f2b632', glove: d.skin, boot: '#5b3a26', seed: 20 + i, lag: {head: 0.06, hands: 0.035}});
  rabbitEars(d.a, {skin: d.skin, splay: 0.15 + i * 0.05}); extras(d.a, 'rabbit');
  d.kit = rankKit2(d.a, d.r);
  if (d.king) { d.crown = kingCrown(d.a); d.crown.position.y = 0.075; d.crown.scale.setScalar(0.92); }
  d.suit = mechSuit(d.a, d.r, {t0: -6, gap: 0.12});
});
const guardC = new S.Stickman({skin: CREAM, coat: '#7c8794', collar: '#4f5966', glove: CREAM, boot: '#6b4226', seed: 15, scale: 0.94}), guardD = new S.Stickman({skin: '#e9e2d8', coat: '#7c8794', collar: '#4f5966', glove: '#e9e2d8', boot: '#6b4226', seed: 17, scale: 0.9});
for (const g of [guardC, guardD]) { rabbitEars(g, {skin: g.opt.skin}); extras(g, 'rabbit'); }
const GUARDS = [guardA, guardB, guardC, guardD], SPEARS = GUARDS.map(() => { const s = spear(1.7); stage.add(s); return s; });
// Munshi ji: the camp's old map-writer (an invented character): grey fur, round glasses, moustache, purple coat, quill behind the ear
const munshi = new S.Stickman({skin: '#b9b1a8', coat: '#6a4a7c', collar: '#e8dcc0', glove: '#b9b1a8', boot: '#3a2d24', seed: 33, glasses: true, moustache: true, lag: {head: 0.07, hands: 0.04}});
rabbitEars(munshi, {skin: '#b9b1a8', splay: 0.42}); extras(munshi, 'rabbit'); cape(munshi, '#232029');
{ const q = quill(); munshi.head.add(q); q.position.set(0.29, 0.14, 0); q.rotation.set(0.3, 0, -0.5); q.scale.setScalar(0.9); }
rabbitEars(hood, {skin: '#3a3442', splay: 0.18});
const hoodCloth = S.inked(new THREE.ConeGeometry(0.34, 0.55, 18), flatOn('#232029', 0.35), 0.012); stage.add(hoodCloth);
const bBl = blade(0.85), hBl = blade(0.7);
const all = [bunty, ...GUARDS, munshi, ...HEROES.map((d) => d.a)];
for (const a of all) stage.add(a.root);
stage.add(hood.root);
netTop.position.set((NW.x0 + NW.x1) / 2, 0.04 + NW.h, NW.z);
// ------------------------------------------------------------------ acting
const talk = (n, o = {}) => face(n, {talk: 0.65, ...o});
const yawTo = (P, W) => Math.atan2(W[0] - P[0], W[2] - P[2]);
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const runK = (t0, t1, from, to, fc, extra = {}, step = 0.2) => { const k = [], n = Math.max(1, Math.round((t1 - t0) / step)), yaw = Math.atan2(to[0] - from[0], to[2] - from[2]);
  for (let i = 0; i <= n; i++) { const u = i / n, o = i % 2;
    k.push([t0 + (t1 - t0) * u, pose({pos: lerp3(from, to, u), yaw, lean: [0.3, 0], hip: -0.04,
      hL: [0.3, 1.0, o ? 0.35 : -0.2], hR: [-0.3, 1.0, o ? -0.2 : 0.35], fL: [0.12, o ? 0.25 : 0, o ? -0.2 : 0.3], fR: [-0.12, o ? 0 : 0.25, o ? 0.3 : -0.2], face: fc, ...extra}), 'linear']); }
  return k; };
const cutIn = (k) => { k[0][2] = 'cut'; return k; };
const flung = (t0, dur, from, to, h, yaw) => { const k = []; for (let i = 0; i <= 6; i++) { const u = i / 6, p = lerp3(from, to, u); p[1] += 4 * h * u * (1 - u);
  k.push([t0 + dur * u, pose({pos: p, yaw, lean: [-0.3, 0], hL: [0.5, 1.4, 0.25], hR: [-0.5, 1.35, 0.25], fL: [0.22, 0.2, 0.3], fR: [-0.22, 0.28, 0.2], face: face('shock')}), 'linear']); } return k; };
const OFF = [0, -20, 0], off = (t) => [t, pose('idle', {pos: OFF}), 'cut'];
const cut = (t, p) => [t, p, 'cut'];
const FLY = (P, yaw, fc, o = {}) => pose({pos: P, yaw, lean: [0.42, 0], hL: [0.34, 0.8, -0.28], hR: [-0.34, 0.8, -0.28], fL: [0.1, 0.12, -0.28], fR: [-0.1, 0.06, -0.16], head: [0, 0.2, 0], face: fc, ...o});
const DOWN = (P, yaw, fc = face('worried'), o = {}) => pose({pos: P, yaw, hip: -0.5, lean: [-0.1, 0.08], fL: [0.16, 0, 0.52], fR: [-0.15, 0, 0.42], hL: [0.36, 0.14, -0.12], hR: [-0.34, 0.14, -0.1], face: fc, ...o});

// places: Billa's head sits in the gap at x 3.1, the arena is z -2 .. 3
const HEAD = [3.1, 3.0, -5.2], NOSE = [3.1, 2.65, -3.0];
const B1 = [2.12, 0, 1.3], VT = [3.1, 0, 2.6], BS = [2.95, 0, 0.75];         // Bunty: alarm, vote card, last stand
const SH = [3.1, 0, -0.75];                                                 // where the hooded one steps in
const OMP = [1.0, 0, 0.3], OMY = yawTo(OMP, [1.35, 0, -1.6]);
const DN = [[0.35, 0, 1.25], [4.9, 0, 1.35], [1.1, 0, -0.5], [5.25, 0, 0.25]];   // where each hero lies after the defeat
const GSTART = [[0.9, 0, 1.3], [5.1, 0, 1.5], [0.2, 0, 2.4], [5.7, 0, 2.5]];

bunty.play([
  [0, pose('shock', {pos: B1, yaw: 0.2, squash: 0.9})],
  [0.45, pose({pos: B1, yaw: 0.1, hL: [0.5, 1.4, 0.2], hR: [-0.5, 1.4, 0.2], lean: [-0.15, 0], face: talk('shock', {open: 1})}), 'back'],
  [1.2, pose({pos: B1, yaw: -0.1, hL: [0.55, 1.1, 0.35], hR: [-0.35, 1.5, 0.3], lean: [0.12, 0], face: talk('angry', {open: 1})}), 'back'],
  [2.0, pose({pos: B1, yaw: 0.25, hL: [0.6, 1.0, 0.1], hR: [-0.6, 1.0, 0.1], lean: [0.15, 0], face: talk('angry', {open: 0.9})}), 'back'],
  [2.75, pose({pos: VT, yaw: 0.0, hL: [0.3, 1.0, 0.2], hR: [-0.3, 1.0, 0.2], face: face('angry')}), 'inOut'],
  [3.3, pose({pos: VT, yaw: 0.1, hR: [-0.3, 1.55, 0.2], hL: [0.21, 0.86, 0.02], face: talk('angry', {open: 0.6})}), 'back'],
  [4.5, pose({pos: VT, yaw: -0.1, hR: [-0.35, 1.2, -0.35], hL: [0.21, 0.86, 0.02], lean: [0.08, 0], face: talk('angry', {open: 0.8})}), 'back'],
  [5.1, pose({pos: VT, yaw: -0.1, hR: [-0.35, 1.2, -0.35], hL: [0.21, 0.86, 0.02], face: face('angry')})], off(5.22),
  cut(20.95, pose({pos: BS, yaw: Math.PI + 0.55, hR: [-0.32, 1.2, 0.4], hL: [0.3, 1.1, 0.35], lean: [0.1, 0], head: [0.6, -0.2, 0], face: face('worried')})),
  [22.2, pose({pos: BS, yaw: Math.PI + 0.6, hR: [-0.35, 1.5, 0.3], hL: [0.35, 1.2, 0.3], lean: [0.02, 0], head: [0.6, -0.3, 0], face: face('angry')}), 'back'],
  [23.2, pose({pos: [2.95, 0, 0.95], yaw: Math.PI + 0.55, hR: [-0.4, 1.35, 0.2], hL: [0.4, 1.35, 0.2], lean: [-0.2, 0], head: [0.6, -0.35, 0], face: face('shock')}), 'back'],
  [24.5, pose({pos: [2.95, 0, 1.05], yaw: Math.PI + 0.55, hip: -0.1, hR: [-0.4, 1.45, 0.2], hL: [0.4, 1.45, 0.2], lean: [-0.3, 0], head: [0.6, -0.35, 0], face: face('shock')}), 'inOut'],
  cut(24.62, pose('shock', {pos: [1.5, 0, 0.1], yaw: 1.5, head: [-0.5, -0.1, 0]})),
  [25.4, pose({pos: [1.45, 0, 0.0], yaw: 1.5, hR: [-0.3, 1.1, 0.35], hL: [0.3, 0.9, 0.2], head: [-0.4, -0.05, 0], face: face('worried')}), 'inOut'],
  [T.off + 0.25, pose('shock', {pos: [1.45, 0, 0.0], yaw: 1.5, head: [-0.45, 0, 0], squash: 1.07}), 'back'],
  [27.6, pose({pos: [1.45, 0, 0.0], yaw: 1.5, hR: [-0.25, 1.2, 0.45], hL: [0.3, 0.9, 0.2], lean: [0.08, 0], head: [-0.45, 0, 0], face: face('shock', {open: 0.35})}), 'back'],
  [30.2, pose({pos: [1.45, 0, 0.0], yaw: 1.5, hR: [-0.3, 0.85, 0.2], hL: [0.3, 0.85, 0.15], head: [-0.4, 0.05, 0], face: face('worried')}), 'inOut'],
  [32.4, pose({pos: [1.6, 0, 0.3], yaw: 1.5, hR: [-0.35, 1.2, 0.35], hL: [0.3, 1.0, 0.2], head: [-0.3, -0.1, 0], face: face('worried')}), 'back'],
  [34.2, pose({pos: [1.6, 0, 0.3], yaw: 0.6, hR: [-0.4, 1.3, 0.1], hL: [0.4, 1.3, 0.1], face: face('worried')}), 'inOut'],
  [DUR, pose({pos: [1.6, 0, 0.3], yaw: 0.9, hR: [-0.3, 1.1, 0.3], hL: [0.3, 1.0, 0.25], face: face('angry')}), 'inOut'],
]);
// guards: thrown by the blast, then half of the army runs after the traitor
GUARDS.forEach((g, i) => { const P = GSTART[i], Q = [P[0] + (P[0] < 3 ? -1.3 : 1.3), 0, P[2] + 2.0];
  g.play([[-0.2, pose('shock', {pos: [P[0], 0, P[2] - 1.6], yaw: 0.1})], ...flung(-0.1 + i * 0.03, 0.85, [P[0], 0.1, P[2] - 1.4], Q, 1.3 + i * 0.15, Math.PI), [1.0 + i * 0.05, DOWN(Q, P[0] < 3 ? 0.6 : -0.6), 'out'], off(2.7),
    ...cutIn(runK(5.15 + 0.12 * (i % 2), 8.75, [5.5 - i * 0.6, 0, 5.2 + (i % 2) * 0.55], [11.7 - i * 0.6, 0, 5.2 + (i % 2) * 0.55], face('angry', {open: 0.8}), {hR: [-0.32, 1.35, 0.25]}, 0.17)), off(8.9)]); });
// the hooded one runs through the camp, then steps between Billa and Bunty
{ const arms = {pos: SH, yaw: 0.0, hL: [0.72, 1.25, 0.12], hR: [-0.72, 1.25, 0.12]};
  hood.play([[0, pose('idle', {pos: OFF})], ...cutIn(runK(5.1, 8.75, [6.9, 0, 5.4], [13.1, 0, 5.4], face('flat'), {}, 0.16)), off(8.9),
    ...cutIn(runK(24.05, 24.6, [6.4, 0, 0.2], [3.5, 0, -0.65], face('flat'), {}, 0.14)), [24.8, pose({...arms, squash: 1.08, lean: [-0.06, 0]}), 'back'], [25.5, pose(arms)],
    [T.off - 0.12, pose({pos: SH, yaw: 0, hL: [0.24, 1.62, 0.22], hR: [-0.24, 1.62, 0.22], head: [0, 0.15, 0]}), 'inOut'], [T.off, pose({pos: SH, yaw: 0, hL: [0.4, 1.8, 0], hR: [-0.4, 1.8, 0]}), 'in'], off(T.off + 0.02)]);
  munshi.play([[0, pose('idle', {pos: OFF})], cut(T.off + 0.02, pose({pos: SH, yaw: 0, hL: [0.4, 1.8, 0], hR: [-0.4, 1.8, 0], face: face('worried')})),
    [T.off + 0.5, pose({pos: SH, yaw: -0.15, hL: [0.35, 0.85, 0.1], hR: [-0.35, 0.85, 0.1], head: [0, 0.08, 0], face: face('worried')}), 'back'],
    [28.2, pose({pos: SH, yaw: -0.35, hL: [0.3, 0.9, 0.25], hR: [-0.25, 1.05, 0.3], head: [0, 0.12, 0], face: face('worried')}), 'inOut'],
    [V.M2 - 0.1, pose({pos: SH, yaw: -0.3, hL: [0.7, 1.35, -0.25], hR: [-0.2, 1.08, 0.22], lean: [-0.05, 0], head: [0.15, -0.05, 0], face: talk('worried', {open: 0.4})}), 'back'],
    [30.4, pose({pos: SH, yaw: 0.15, hL: [0.62, 1.5, -0.3], hR: [-0.18, 1.08, 0.22], head: [0.3, -0.15, 0], face: talk('worried', {open: 0.4})}), 'inOut'],
    [31.4, pose({pos: SH, yaw: 0.1, hL: [0.62, 1.5, -0.3], hR: [-0.18, 1.08, 0.22], head: [0.3, -0.15, 0], face: face('worried')})],
    [33.0, pose({pos: SH, yaw: -0.2, hL: [0.7, 1.2, 0.1], hR: [-0.7, 1.2, 0.1], face: face('worried')}), 'back'], [DUR, pose({pos: SH, yaw: 0.2, hL: [0.7, 1.15, 0.1], hR: [-0.7, 1.15, 0.1], face: face('worried')}), 'inOut']]); }

// heroes: jet at Billa together, one failed attack each, then they lie around Bunty
const LN = [[1.35, 0, 3.0], [2.5, 0, 3.6], [3.75, 0, 3.6], [4.85, 0, 3.0]], UPB = Math.PI;
const goK = (i) => [cut(8.62, pose('idle', {pos: LN[i], yaw: UPB + (i - 1.5) * -0.5, head: [(i - 1.5) * 0.4, 0, 0], face: face('angry')})), [9.2, pose('crouch', {pos: LN[i], yaw: UPB, squash: 0.84, face: face('angry')}), 'back'],
  [9.75 + i * 0.07, FLY([LN[i][0], 1.4 + 0.3 * (i % 2), LN[i][2] - 1.1], UPB, face('angry')), 'out'], [10.95 + i * 0.05, FLY([3.1 + (LN[i][0] - 3.1) * 0.75, 2.3 + 0.35 * (i % 2), -0.5], UPB, face('angry')), 'in'], off(11.12)];
const riseK = (i, t0) => { const y = yawTo(DN[i], [3.1, 0, -1]); return [cut(t0, DOWN(DN[i], y + (DN[i][0] < 3 ? -0.5 : 0.5))), [22.9 + i * 0.2, DOWN(DN[i], y, face('shock'), {lean: [0.1, 0]}), 'inOut'], off(24.6), cut(31.95, FLY([DN[i][0] + (DN[i][0] < 3 ? -3.2 : 3.2), 1.6, DN[i][2] + 0.6], y, face('angry'))),
  [32.6 + i * 0.12, pose('idle', {pos: DN[i], yaw: y * 0.5, hR: [-0.35, 1.2, 0.3], hL: [0.35, 1.1, 0.3], face: face('angry')}), 'back'], [DUR, pose('idle', {pos: DN[i], yaw: y * 0.5, hR: [-0.35, 1.15, 0.32], hL: [0.35, 1.1, 0.3], face: face('angry')})]]; };
// Om: holds the shield, the paw smashes it in two
{ const yb = OMY + 0.55, pt = pose('point', {pos: [7.2, 0, 4.3], yaw: 1.0, face: face('angry', {open: 0.8})}), q = [-0.9, 0, 1.5];
  HEROES[0].a.play([cut(0, pose('idle', {pos: OFF})), cut(2.72, pose('akimbo', {pos: [3.98, 0, 2.9], yaw: -0.15, face: face('angry')})), [V.N1 + 1.1, pose({pos: [3.98, 0, 2.9], yaw: -0.2, hR: [-0.3, 1.6, 0.2], hL: [0.21, 0.86, 0.02], face: face('grin', {open: 0.8})}), 'back'],
    cut(5.2, pt), [6.2, pose('point', {pos: [7.2, 0, 4.3], yaw: 1.25, lean: [0.2, 0], face: face('angry', {open: 0.9})}), 'back'], [8.5, pose('point', {pos: [7.2, 0, 4.3], yaw: 1.35, face: face('angry')})], ...goK(0),
    cut(11.14, pose({pos: OMP, yaw: yb, hL: [0.16, 1.0, 0.4], hR: [-0.1, 1.0, 0.4], head: [0.55, 0, 0], face: face('angry')})), [T.hold, pose('crouch', {pos: OMP, yaw: yb, hip: -0.2, hL: [0.16, 0.95, 0.4], hR: [-0.1, 0.95, 0.4], squash: 0.88, head: [0.55, -0.25, 0], face: face('angry')}), 'in'], [T.hold + 0.36, pose({pos: [OMP[0] + 0.05, 0, OMP[2] - 0.2], yaw: yb, hL: [0.16, 1.2, 0.5], hR: [-0.1, 1.2, 0.5], fL: [0.14, 0, 0.3], fR: [-0.14, 0, -0.3], lean: [0.28, 0], squash: 1.05, head: [0.55, -0.2, 0], face: face('angry', {open: 1})}), 'back'],
    [T.om, pose({pos: OMP, yaw: yb, hip: -0.15, hL: [0.16, 1.05, 0.42], hR: [-0.1, 1.05, 0.42], lean: [-0.1, 0], squash: 0.88, head: [0.55, -0.2, 0], face: face('angry', {open: 0.9})}), 'in'],
    ...flung(T.om + 0.02, 0.75, OMP, q, 1.1, yb), [13.0, DOWN(q, 1.0, face('shock')), 'out'], [13.5, DOWN(q, 1.0)], ...riseK(0, 13.62)].sort((a, b) => a[0] - b[0])); }
// Drushil: headfirst into the nose, bounces off
{ const M = {lean: [1.1, 0], hL: [0.3, 0.75, -0.35], hR: [-0.3, 0.75, -0.35], fL: [0.1, 0.25, -0.42], fR: [-0.1, 0.2, -0.35], head: [0, -0.5, 0], face: face('angry', {open: 0.6})}, q = [4.35, 0, 0.5];
  HEROES[1].a.play([cut(0, pose('idle', {pos: OFF})), ...goK(1), cut(13.62, pose({pos: [4.0, 1.3, 1.9], yaw: 3.35, ...M})), [T.dr, pose({pos: [3.2, 1.25, -2.25], yaw: 3.25, ...M}), 'in'], [T.dr + 0.12, pose({pos: [3.2, 1.25, -2.2], yaw: 3.25, ...M, lean: [1.2, 0], squash: 0.72, face: face('shock')}), 'out'],
    ...flung(T.dr + 0.14, 0.7, [3.2, 1.2, -2.2], q, 0.7, 3.4), [15.35, DOWN(q, 0.5, face('shock', {open: 0.3}), {head: [0, 0.1, 0.3]}), 'out'], [15.75, DOWN(q, 0.5, face('flat'), {head: [0, 0.1, -0.3]}), 'inOut'], ...riseK(1, 15.9)].sort((a, b) => a[0] - b[0])); }
// r4jib: sky punch, swatted away by the other paw
{ const q = [0.9, 0, 1.2];
  HEROES[2].a.play([cut(0, pose('idle', {pos: OFF})), cut(2.72, pose('akimbo', {pos: [2.22, 0, 2.9], yaw: 0.15, face: face('angry')})), [V.N1 + 0.6, pose({pos: [2.22, 0, 2.9], yaw: 0.2, hR: [-0.35, 1.7, 0.1], hL: [0.21, 0.86, 0.02], face: face('grin', {open: 0.8})}), 'back'], off(5.22), ...goK(2),
    cut(15.9, pose({pos: [2.7, 1.7, 1.0], yaw: 2.9, hL: [0.4, 0.95, -0.1], hR: [-0.4, 0.95, -0.1], head: [0.6, 0, 0], face: face('angry')})), [16.12, pose({pos: [2.85, 2.1, 0.2], yaw: 2.9, hR: [-0.3, 1.8, 0], hL: [0.35, 1.2, 0.3], lean: [-0.15, 0], head: [0.6, 0, 0], face: face('angry', {open: 0.9})}), 'out'],
    [T.punch, pose({pos: [3.0, 1.85, -2.2], yaw: 3.05, hR: [-0.05, 1.25, 0.66], hL: [0.4, 0.9, -0.2], lean: [0.5, 0], face: face('angry', {open: 1})}), 'in'], [T.rj, pose({pos: [2.95, 2.05, -0.9], yaw: 2.6, hR: [-0.35, 1.6, 0.1], hL: [0.35, 1.2, 0.2], lean: [-0.2, 0], face: face('grin', {open: 0.9})}), 'out'], ...flung(T.rj + 0.02, 0.8, [2.95, 2.05, -0.9], q, 0.5, 2.2), [17.8, DOWN(q, 0.5, face('shock')), 'out'], [18.1, DOWN(q, 0.5)], ...riseK(2, 18.14)].sort((a, b) => a[0] - b[0])); }
// Abhishek: the big net falls over Billa's head, Billa tears it
{ const P = [1.5, 1.05, 0.2], q = [2.15, 0, 1.9];
  HEROES[3].a.play([cut(0, pose('idle', {pos: OFF})), ...goK(3), cut(18.14, FLY([0.2, 2.4, 0.9], 2.4, face('angry'))), [T.net - 0.3, pose({pos: P, yaw: 2.2, hR: [-0.35, 1.75, -0.05], hL: [0.35, 1.7, -0.05], lean: [-0.15, 0], head: [-0.6, 0, 0], face: face('angry', {open: 0.7})}), 'out'],
    [T.net, pose({pos: P, yaw: 2.3, hR: [-0.15, 1.0, 0.55], hL: [0.15, 1.0, 0.55], lean: [0.25, 0], head: [-0.5, 0, 0], face: face('angry', {open: 1})}), 'in'], [T.net + 0.4, pose({pos: P, yaw: 1.2, hR: [-0.38, 1.65, 0.1], hL: [0.38, 1.65, 0.1], face: face('grin', {open: 0.9})}), 'back'],
    ...flung(T.rip + 0.04, 0.8, P, q, 0.8, 2.6), [20.75, DOWN(q, 0.4, face('shock')), 'out'], ...riseK(3, 20.95)].sort((a, b) => a[0] - b[0])); }
const J = (...w) => [[9.3, 11.1], ...w, [31.9, 32.7]];
HEROES[0].suit.jetAt = J(); HEROES[1].suit.jetAt = J([13.6, T.dr]); HEROES[2].suit.jetAt = J([15.85, T.rj]); HEROES[3].suit.jetAt = J([18.1, T.rip]);

// ------------------------------------------------------------------ Billa's moves: [time, [x, y, z], ease]
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const u = S.ease[ks[i][2] || 'inOut']((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])); return lerp3(ks[i - 1][1], ks[i][1], u); } return ks[ks.length - 1][1]; };
const RL = [1.15, 0.62, -2.0], RR = [5.05, 0.62, -2.0];
const PL = [[-0.2, [1.5, 3.0, -4.2]], [0.0, [1.4, 2.9, -3.6], 'linear'], [0.38, RL, 'in'], [11.0, RL], [11.36, [1.5, 3.0, -2.2], 'out'], [T.hold, [1.05, 1.5, -1.15], 'in'], [T.hold + 0.34, [1.1, 1.85, -1.4], 'out'], [T.om, [1.05, 1.1, -1.1], 'in'], [T.om + 0.3, [-0.4, 0.8, -1.2], 'out'], [13.4, RL], [19.15, RL], [19.5, [2.0, 2.5, -2.4]], [T.rip + 0.05, [0.1, 3.3, -2.2], 'in'], [20.7, RL], [DUR, RL]];
const HOV = [3.25, 3.15, -0.75];
const PR = [[-0.2, [4.7, 2.6, -4.4]], [0.0, [4.75, 2.6, -4.0], 'linear'], [0.5, RR, 'in'], [16.0, RR], [16.5, [6.0, 3.5, -2.4], 'out'], [T.rj, [3.5, 2.9, -1.7], 'in'], [T.rj + 0.3, [1.7, 2.7, -2.0], 'out'], [17.9, RR], [19.15, RR], [19.5, [4.2, 2.5, -2.4]], [T.rip + 0.05, [6.1, 3.3, -2.2], 'in'], [20.7, RR], [21.7, RR], [T.raise + 0.4, [3.6, 4.4, -1.4], 'back'], [24.4, [3.6, 4.5, -1.4]], [T.stop, HOV, 'in'], [T.soft, HOV], [31.8, [5.05, 0.62, -1.7]], [DUR, [5.05, 0.62, -1.7]]];
const HD = [[-0.2, [3.1, 3.1, -7.6]], [0.0, [3.1, 3.1, -6.6], 'linear'], [0.35, HEAD, 'out'], [T.om - 0.35, [3.0, 3.1, -5.4]], [T.om, [2.9, 2.9, -5.0], 'in'], [13.6, HEAD], [T.dr, HEAD], [T.dr + 0.1, [3.1, 3.1, -5.6], 'out'], [15.4, HEAD], [T.punch, HEAD], [T.punch + 0.09, [3.1, 3.15, -5.5], 'out'], [T.rj, [3.0, 3.1, -5.1]], [18.6, HEAD], [19.5, [3.1, 2.7, -5.3]], [T.rip, [3.1, 3.3, -4.9], 'in'], [21.0, HEAD], [T.raise, [3.1, 3.5, -4.9]], [24.4, [3.1, 3.5, -4.9]], [T.stop, [3.1, 3.3, -4.7], 'in'], [T.soft, [3.1, 3.3, -4.7]], [31.9, [3.1, 2.75, -4.9]], [DUR, [3.1, 2.8, -4.9]]];
const bump = (t, a, b, e = 0.15) => S.clamp((t - a) / e) * S.clamp((b - t) / e);
const vS = new THREE.Vector3(), vP = new THREE.Vector3();
const prop = (b, a, show, up) => { b.visible = show && a.root.position.y > -8; if (b.visible) holdBlade(b, a, 'R', up); };
const fly = (list, t, t0, cb) => list.forEach((p) => { const a0 = t - t0, g = p.h ?? 0.05, hit = (p.v[1] + Math.sqrt(p.v[1] ** 2 + 19.6 * Math.max(0, p.p[1] - g))) / 9.8, a = Math.max(0, Math.min(a0, hit)); p.m.position.set(p.p[0] + p.v[0] * a, Math.max(g, p.p[1] + p.v[1] * a - 4.9 * a * a), p.p[2] + p.v[2] * a); const r = a0 < hit ? a : 0; p.m.rotation.set(p.s[0] * r, p.s[1] * a, p.s[2] * r); if (cb) cb(p, a0, hit); });
const SPIN = [[HEROES[0].a, T.om + 0.02, 0.75, -1], [HEROES[1].a, T.dr + 0.14, 0.7, -1], [HEROES[2].a, T.rj + 0.02, 0.8, -2], [HEROES[3].a, T.rip + 0.04, 0.8, -1]];
stage.onUpdate((t) => {
  for (const a of all) { a.update(t); a.root.visible = a.root.position.y > -8; }
  hood.update(t); hood.root.visible = hood.root.position.y > -8;
  for (const [a, s, d, n] of SPIN) { a.root.rotation.order = 'YXZ'; a.root.rotation.x = 0; if (t > s && t < s + d) { const u = (t - s) / d; a.root.rotation.x = n * Math.PI * 2 * u; a.root.position.y += 0.8 * (1 - Math.cos(Math.PI * 2 * u)) / 2; } }
  for (const d of HEROES) d.suit.update(t);
  hBlade.visible = false; scrollRoll.visible = false;
  prop(bBl, bunty, t > 20.9 && t < 24.6, 1.0); hBl.visible = false;
  GUARDS.forEach((g, i) => { const s = SPEARS[i]; s.visible = g.root.visible && t > 5; if (s.visible) { s.position.set(g.handR.x - 0.35, g.handR.y - 0.5, g.handR.z); s.rotation.set(0, 0, -0.9); } });
  fly(PLANKS, t, T.burst);
  // Billa: head, jaw, eyes, body, arms, tail
  const h = kf(t, HD), roar = Math.max(bump(t, 0.1, 2.4, 0.25), bump(t, 10.2, 11.1), 0.9 * bump(t, T.om - 0.2, T.om + 0.6), bump(t, T.rj - 0.3, T.rj + 0.5) * 0.8, bump(t, T.rip - 0.1, T.rip + 0.9), 0.55 * bump(t, T.raise, T.stop)), soft = S.ease.inOut(S.clamp((t - T.soft + 0.5) / 1.0)), stun = S.clamp((t - T.stop) / 0.15);
  const look = kf(t, [[0, [0, 0, 0]], [11.2, [0, 0, 0]], [11.8, [-0.28, 0.12, 0]], [13.4, [0, 0, 0]], [16.2, [0.1, -0.1, 0]], [T.rj + 0.2, [-0.2, 0, 0]], [18.2, [0, 0, 0]], [21.5, [0, 0.12, 0]], [T.raise, [0.05, 0.2, 0]], [T.stop, [0, 0.3, 0]], [T.soft, [0, 0.28, 0]], [31.6, [0.05, 0.22, 0.13]], [DUR, [0, 0.2, 0.1]]]);
  billa.position.set(h[0], h[1] + 0.06 * Math.sin(t * 1.7), h[2]); billa.rotation.set(look[1] + 0.02 * Math.sin(t * 1.3) - 0.14 * roar, look[0] + 0.05 * Math.sin(t * 0.9), look[2] + 0.02 * Math.sin(t * 1.1) + 0.06 * roar * Math.sin(t * 21)); billa.scale.setScalar(0.94);
  mouth.scale.set(0.95 + 0.25 * roar, 0.22 + 0.95 * roar, 0.4); mouth.position.y = -1.02 - 0.42 * roar; jaw.visible = roar > 0.15; jaw.position.y = -1.2 - 0.85 * roar; jaw.scale.set(1, 0.45 * roar + 0.05, 0.35);
  const bl = [4.1, 8.0, 25.4, 29.0, 33.6, 35.4].some((b) => Math.abs(t - b) < 0.08) ? 0.12 : 1, squint = Math.max(bump(t, T.dr, T.dr + 0.8, 0.06), bump(t, T.punch, T.punch + 0.32, 0.05));
  EYES.forEach((y) => { const g = 1 + 0.5 * roar - 0.35 * soft; y.material.color.setRGB(2.1 * g, 1.4 * g, 0.16); y.scale.y = (0.72 + 0.2 * stun) * bl * (1 - 0.7 * squint); });
  PUPS.forEach((p) => { p.scale.set(0.5 + 0.75 * stun + 0.35 * soft, (1.6 - 0.2 * stun) * bl * (1 - 0.7 * squint), 0.3); });
  BROWS.forEach((b) => { const s = b.userData.s, ang = 0.36 - 0.62 * stun; b.rotation.z = s * ang; b.position.y = 0.92 + 0.28 * stun; });
  bodyB.position.set(3.1, 2.5 + 0.06 * Math.sin(t * 1.7), h[2] - 3.4);
  [PL, PR].forEach((k, i) => { const p = kf(t, k), g = PAWS[i], tr = i && t > T.stop && t < T.soft ? 0.03 * Math.sin(t * 34) * S.clamp(1.6 - (t - T.stop)) : 0; g.position.set(p[0] + tr, p[1], p[2]); const up = S.clamp((p[1] - 0.6) / 1.4); g.rotation.set(-0.5 * up + (i && t > T.stop && t < T.soft ? 0.75 : 0), 0, 0);
    vS.set(3.1 + (i ? 1 : -1) * 2.1, 1.7, h[2] - 1.0); vP.set(p[0], p[1], p[2] - 0.35); const L = vS.distanceTo(vP); ARMS[i].position.copy(vS).add(vP).multiplyScalar(0.5); ARMS[i].scale.set(1, L, 1); ARMS[i].quaternion.setFromUnitVectors(UPV, vb.subVectors(vP, vS).normalize()); });
  TAIL.forEach((b, i) => { const u = i / 11, w = Math.sin(t * (soft > 0.5 ? 1.2 : 2.4) - i * 0.35); b.position.set(5.4 + 1.9 * u + 0.9 * w * u, 2.6 + 5.0 * u - 0.6 * u * u, -9.2 + 0.4 * u); });
  // three bright claw lines on the swipes
  { const s = t > T.om - 0.04 && t < T.om + 0.22 ? [T.om, 0.9, 1.15, -0.45, 0.5] : t > T.rj - 0.04 && t < T.rj + 0.22 ? [T.rj, 2.8, 2.8, -0.85, 0.25] : null; SLASH.forEach((m, i) => { m.visible = !!s; if (s) { const u = S.clamp((t - s[0] + 0.04) / 0.12), o = S.clamp((s[0] + 0.22 - t) / 0.12); m.position.set(s[1] + (i - 1) * 0.12, s[2] + (i - 1) * 0.24, s[3]); m.rotation.z = s[4]; m.scale.set(u, o * 1.4, 1); } }); }
  // Om's shield, then its two halves
  { const a = HEROES[0].a; bigShield.visible = t > 11.12 && t < T.om + 0.03; if (bigShield.visible) { const y = a.root.rotation.y + 0.15; bigShield.position.set((a.handL.x + a.handR.x) / 2 + Math.sin(y) * 0.08, (a.handL.y + a.handR.y) / 2, (a.handL.z + a.handR.z) / 2 + Math.cos(y) * 0.08); bigShield.rotation.set(0, y, 0); }
    HALVES.forEach((g, k) => { const x = t - T.om - 0.03; g.visible = x >= 0 && t < 21; const s = k ? 1 : -1, tt = Math.min(x, 0.95); g.position.set(OMP[0] + 0.1 + s * 1.5 * tt, Math.max(0.06, 1.05 + 2.8 * tt - 4.9 * tt * tt), OMP[2] - 0.4 + 1.7 * tt); g.rotation.set(tt < 0.8 ? 7 * tt : -Math.PI / 2, 0.4 + s * 2 * tt, s * 5 * tt); }); }
  // the net over Billa's head, then torn
  { const u = S.clamp((t - T.net + 0.1) / 0.3), st = 0.05 * Math.sin(t * 26) * S.clamp((t - T.net - 0.2) / 0.2); netBall.visible = t > 18.1 && t < T.rip; const w = 0.35 + 0.65 * S.ease.out(u);
    netBall.position.set(3.1, 5.9 - 3.2 * u * u, -4.1 + 0.2 * (1 - u)); netBall.scale.set(3.15 * w * (1 + st), 3.0 * (0.25 + 0.75 * u) * (1 - st), 3.1 * w); fly(SHREDS, t, T.rip); SHREDS.forEach((p) => { p.m.visible = t >= T.rip && t < 21; if (p.m.position.y < 0.12) p.m.rotation.x = -Math.PI / 2; }); }
  // the hood flies off
  { const a = t - T.off; hoodCloth.visible = a >= 0 && t < T.end + 8; if (hoodCloth.visible) { const x = Math.min(a, 0.82); hoodCloth.position.set(SH[0] + 1.35 * x, Math.max(0.14, 1.85 + 2.0 * x - 4.9 * x * x), SH[2] + 0.2 + 0.8 * x); hoodCloth.rotation.set(-3 * x, 0, -5 * x); } }
  flapM.color.setRGB(1.3, 0.85, 0.42); holeLadder.visible = false;
  for (const a of [bunty, munshi]) a.cape.rotation.x = -0.12 - 0.12 * Math.abs(Math.sin(t * 3.1)) - 0.5 * roar * (a === bunty ? 1 : 0);
  for (const a of all) if (a.ears) a.ears.forEach((e, k) => { e.rotation.x = -0.12 - (a === munshi ? 0.25 : 0) + 0.05 * Math.sin(t * 2 + k + a.seed) - 0.35 * roar + 0.3 * S.ring(t, 0.04, 3, 4) + 0.3 * S.ring(t, T.stop, 3, 4); });
  flames.forEach((f, i) => { const s = 1 + 0.18 * Math.sin(t * 17 + i * 2.1) + 0.1 * Math.sin(t * 29 + i); f.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); });
});
stage.probe([...bunty.probes, ...HEROES.flatMap((d) => d.a.probes), ...munshi.probes], PAWS);

// ------------------------------------------------------------------ effects
const fx = new S.FX(stage), DUST = '#cbb491';
fx.dust(T.burst, [3.1, 0.6, -3.6], {n: 16, speed: 4.6, size: 0.3, life: 1.0, up: 0.5, color: DUST}).dust(T.burst + 0.04, [1.2, 1.6, -3.8], {n: 9, speed: 3.0, size: 0.28, life: 0.9, up: 0.8, seed: 3, color: '#a8957a'}).dust(T.burst + 0.04, [5.0, 1.6, -3.8], {n: 9, speed: 3.0, size: 0.28, life: 0.9, up: 0.8, seed: 6, color: '#a8957a'});
fx.ring(0.02, [3.1, 0.03, -2.4], {r1: 4.0, life: 0.6}); [[0.38, RL], [0.5, RR]].forEach(([tt, p], i) => fx.dust(tt, [p[0], 0.05, p[2] + 0.4], {n: 10, speed: 2.0, size: 0.17, seed: 12 + i, color: DUST}));
for (let i = 0; i < 9; i++) fx.dust(5.4 + i * 0.36, [5.0 + i * 0.72, 0.05, 5.4], {n: 5, speed: 0.8, size: 0.1, seed: 60 + i, color: DUST});
LN.forEach((p, i) => fx.dust(9.45 + i * 0.05, [p[0], 0.05, p[2]], {n: 9, speed: 1.6, size: 0.14, seed: 70 + i, color: DUST}));
fx.sparks(T.hold, [1.1, 1.4, -0.5], {n: 26, speed: 3.5, life: 0.5, seed: 21}).ring(T.hold, [1.0, 0.03, 0.2], {r1: 1.6}).dust(T.hold, [1.0, 0.05, 0.3], {n: 8, speed: 1.4, size: 0.1, seed: 22, color: DUST});
fx.sparks(T.punch, [3.05, 3.1, -2.9], {n: 36, speed: 5, life: 0.5, seed: 23, color: [2.8, 2.4, 1.2]});
fx.sparks(T.om, [1.1, 1.1, -0.4], {n: 44, speed: 5, life: 0.6}).ring(T.om, [1.1, 0.03, -0.2], {r1: 2.4}).dust(T.om + 0.72, [-0.9, 0.05, 1.5], {n: 10, speed: 1.5, size: 0.13, color: DUST});
fx.sparks(T.dr, [3.15, 2.5, -2.8], {n: 26, speed: 4, life: 0.5, color: [2.8, 2.4, 1.2]}).dust(T.dr + 0.84, [4.35, 0.05, 0.5], {n: 10, speed: 1.5, size: 0.13, seed: 4, color: DUST});
fx.sparks(T.rj, [3.0, 3.2, -1.1], {n: 40, speed: 6, life: 0.6}).dust(T.rj + 0.82, [0.9, 0.05, 1.2], {n: 12, speed: 1.8, size: 0.15, seed: 5, color: DUST});
fx.dust(T.rip, [3.1, 3.0, -2.6], {n: 12, speed: 3.6, size: 0.14, life: 0.7, seed: 8, color: '#8a6a45'}).dust(T.rip + 0.84, [1.6, 0.05, 1.9], {n: 10, speed: 1.5, size: 0.13, seed: 9, color: DUST});
fx.ring(T.stop + 0.02, [3.1, 0.03, -0.75], {r1: 2.6, life: 0.6}).dust(T.stop + 0.02, [3.1, 0.05, -0.7], {n: 14, speed: 2.4, size: 0.13, r0: 0.5, seed: 14, color: DUST}); fx.dust(T.off, [3.1, 1.9, -0.7], {n: 8, speed: 0.9, size: 0.05, seed: 15, color: '#e9dfc9'});
stage.lookAt = (t, look) => {
  look.flash = 0.08 * S.pulse(t, 0, 9) + 0.16 * S.pulse(t, T.om, 12) + 0.12 * S.pulse(t, T.dr, 12) + 0.16 * S.pulse(t, T.rj, 12) + 0.14 * S.pulse(t, T.rip, 12) + 0.12 * S.pulse(t, T.stop, 10) + 0.12 * S.pulse(t, T.off, 10);
  const dk = S.clamp((t - T.alone) / 0.8) * (1 - 0.7 * S.clamp((t - T.soft) / 1.2));
  look.saturation = 1.14 - 0.2 * dk; look.exposure = 1.06 * (1 - 0.2 * dk);
};

// ------------------------------------------------------------------ camera
const K = (x, y, z) => [x, y, z];
const keys = [
  [0.0, {pos: K(2.95, 0.8, 5.8), look: K(2.85, 2.6, -3.4), fov: 56, roll: -4}],
  [0.7, {pos: K(3.0, 1.0, 6.2), look: K(2.75, 2.4, -2.6), fov: 54, roll: 2}, 'out'],
  [1.1, {pos: K(2.6, 1.1, 6.9), look: K(2.55, 2.1, -0.4), fov: 48, roll: -2}, 'inOut'],
  [2.6, {pos: K(2.8, 1.15, 7.0), look: K(2.65, 2.15, -0.4), fov: 47, roll: 1}],
  [3.0, {pos: K(3.0, 1.35, 8.3), look: K(3.08, 2.15, 0.4), fov: 48, roll: 0}, 'inOut'],
  [4.95, {pos: K(3.2, 1.3, 7.8), look: K(3.08, 2.15, 0.4), fov: 47, roll: 1}, 'linear'],
  [5.35, {pos: K(6.9, 1.4, 11.6), look: K(6.5, 1.75, 5.0), fov: 47, roll: -2}, 'inOut5'],
  [8.45, {pos: K(11.9, 1.3, 11.4), look: K(11.7, 1.75, 5.0), fov: 46, roll: 1}, 'linear'],
  [8.85, {pos: K(3.4, 1.0, 8.0), look: K(3.1, 2.0, -0.6), fov: 52, roll: 2}, 'inOut5'],
  [10.9, {pos: K(3.0, 0.8, 6.0), look: K(3.1, 2.5, -2.2), fov: 54, roll: -2}, 'inOut'],
  [11.25, {pos: K(-1.9, 1.15, 1.9), look: K(1.5, 1.65, -0.5), fov: 52, roll: 2}, 'inOut5'],
  [12.0, {pos: K(-1.7, 1.1, 1.8), look: K(1.4, 1.6, -0.5), fov: 51, roll: -1}],
  [12.85, {pos: K(-2.2, 1.0, 5.0), look: K(-0.6, 1.45, 0.8), fov: 50, roll: 1}, 'inOut'],
  [13.4, {pos: K(-2.15, 1.0, 4.8), look: K(-0.6, 1.45, 0.8), fov: 50, roll: 0}, 'linear'],
  [13.72, {pos: K(6.0, 1.6, 2.9), look: K(3.3, 2.3, -1.6), fov: 54, roll: -2}, 'inOut5'],
  [14.5, {pos: K(5.7, 1.6, 2.6), look: K(3.3, 2.3, -2.0), fov: 52, roll: 1}],
  [15.6, {pos: K(5.0, 1.0, 4.4), look: K(4.2, 1.4, -0.2), fov: 50, roll: -1}, 'inOut'],
  [16.0, {pos: K(2.2, 0.8, 5.4), look: K(2.9, 3.6, -1.4), fov: 56, roll: 2}, 'inOut5'],
  [16.75, {pos: K(2.1, 0.8, 5.2), look: K(2.8, 3.4, -1.4), fov: 56, roll: -2}],
  [17.85, {pos: K(1.6, 0.9, 5.2), look: K(1.4, 1.6, 0.4), fov: 50, roll: 1}, 'inOut'],
  [18.25, {pos: K(1.7, 1.1, 6.2), look: K(2.7, 3.1, -2.6), fov: 54, roll: -2}, 'inOut5'],
  [19.6, {pos: K(1.9, 1.1, 5.7), look: K(2.8, 3.0, -2.8), fov: 53, roll: 1}],
  [20.7, {pos: K(2.0, 1.0, 6.4), look: K(2.6, 2.4, -1.4), fov: 53, roll: -1}, 'inOut'],
  [21.1, {pos: K(-0.4, 0.9, 3.9), look: K(3.2, 2.0, -0.9), fov: 52, roll: 2}, 'inOut5'],
  [24.4, {pos: K(0.1, 0.75, 4.2), look: K(3.3, 2.4, -0.9), fov: 52, roll: -2}, 'linear'],
  [24.75, {pos: K(2.5, 1.2, 5.0), look: K(2.45, 1.95, -0.9), fov: 50, roll: 1}, 'inOut5'],
  [25.8, {pos: K(2.5, 1.25, 4.6), look: K(2.45, 1.85, -0.9), fov: 49, roll: -1}],
  [27.0, {pos: K(2.9, 1.3, 3.1), look: K(3.1, 1.75, -0.8), fov: 46, roll: 1}, 'inOut'],
  [29.0, {pos: K(2.95, 1.3, 2.9), look: K(3.12, 1.75, -0.8), fov: 46, roll: -1}, 'linear'],
  [31.2, {pos: K(2.9, 1.15, 4.2), look: K(3.05, 2.2, -1.6), fov: 50, roll: 1}, 'inOut'],
  [32.2, {pos: K(3.0, 1.2, 7.4), look: K(3.1, 2.9, -2.4), fov: 54, roll: 0}, 'inOut'],
  [DUR, {pos: K(3.1, 1.25, 8.0), look: K(3.1, 2.95, -2.4), fov: 54, roll: 0}, 'linear'],
];
stage.director = new S.Director(keys);
for (const [t, a] of [[0.02, 0.12], [0.38, 0.06], [0.5, 0.06], [9.5, 0.04], [T.hold, 0.06], [T.om, 0.1], [T.punch, 0.06], [T.dr, 0.07], [T.rj, 0.1], [T.net + 0.2, 0.04], [T.rip, 0.08], [T.raise, 0.03], [T.stop, 0.09], [T.off, 0.03]]) stage.director.shake(t, a);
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
css.textContent += '#ttl .a{font-size:58px}#ttl .b{font-size:150px}#vr .row{gap:14px}#vr .v{font-size:72px;padding:16px 22px}#vr .v.l{font-size:46px;padding:14px 16px}#vr .who span{font-size:46px}#nk{top:200px}';
const ov = stage.overlay;
ov.insertAdjacentHTML('beforeend', `
<div id="ttl"><div class="a">DAY 15 · KAL FINALE</div><div class="b">BILLA ANDAR!</div></div>
<div id="vr"><div class="a">KAL KA VOTE</div><div class="row"><div class="v">👹 BILLA 1</div><div class="v l">🐰 GADDAAR 0</div><div class="v l">DONO 1</div></div>
<div class="who"><span id="vw1">@_.whos.r4jib: BILLA ✓</span><span id="vw2">@om_thavait: DONO ✓</span></div></div>
<div id="cm"><div class="u">💬 @om_thavait ka comment</div><div class="x">"Billla aur gaddar dono ko pakdo <b>adhe adhe sainik</b>"</div></div>
<div id="nk"><span>🎭 GADDAAR = MUNSHI JI</span></div>
<div id="hm">SIRF BUNTY<br>BACHA...</div>
<div id="hc"><div class="s1"></div><div class="s2"></div><div class="no" id="hno"></div><div class="nm" id="hnm"></div><div class="tt" id="htt"></div><div class="st"><span id="hst"></span></div></div>
<div id="end"><div class="a">COMMENT KARO 👇</div><div class="row"><div class="v">👊 MUKKA</div><div class="or">ya</div><div class="v j">🕸️ JAAL</div></div>
<div class="q">Finale ka AAKHRI VAAR kaunsa?</div></div>
<div id="tagask">Ek shabd likho,<br>wahi vaar <em>KAL</em> chalega</div>
<div id="days"><span>🏁 KAL FINALE</span></div>
<div class="wm">akhiri_jung</div>`);
const $ = (id) => document.getElementById(id);
export const CAPS = [
  {t: 0.35, end: 1.6, text: 'BILLA andar aa gaya!', hi: ['BILLA']},
  {t: 1.65, end: 2.7, text: 'Sab PEECHE hato!', hi: ['PEECHE']},
  {t: 2.9, end: 3.95, text: 'Vote BILLA ke naam...', hi: ['BILLA']},
  {t: 4.18, end: 5.1, text: 'Pehle BILLA!', hi: ['BILLA']},
  {t: 5.3, end: 6.45, text: 'Ek SAATHI ne kaha...', hi: ['SAATHI']},
  {t: 6.6, end: 7.4, text: 'AADHE sainik', hi: ['AADHE']},
  {t: 7.4, end: 8.55, text: 'GADDAAR ke peeche!', hi: ['GADDAAR']},
  {t: 8.8, end: 9.3, text: 'Aur chaaron'},
  {t: 9.3, end: 9.95, text: 'COMMANDER...', hi: true},
  {t: 10.15, end: 11.1, text: 'seedhe BILLA par!', hi: ['BILLA']},
  {t: 12.35, end: 13.35, text: 'DHAAL toot gayi!', hi: ['DHAAL']},
  {t: 14.65, end: 15.6, text: 'TAKKAR beasar!', hi: ['TAKKAR']},
  {t: 16.95, end: 17.85, text: 'MUKKA khaali!', hi: ['MUKKA']},
  {t: 19.9, end: 20.85, text: 'JAAL phat gaya!', hi: ['JAAL']},
  {t: 21.2, end: 22.6, text: 'Ab bacha sirf BUNTY...', hi: ['BUNTY']},
  {t: 22.7, end: 23.4, text: 'aur upar...'},
  {t: 23.4, end: 24.5, text: 'BILLA ka PANJA.', hi: ['BILLA', 'PANJA']},
  {t: 24.75, end: 25.7, text: 'RUKO!', hi: true},
  {t: 26.3, end: 27.25, text: 'NAQAAB hata...', hi: ['NAQAAB']},
  {t: 27.3, end: 27.9, text: 'ye to apne'},
  {t: 27.9, end: 29.1, text: 'MUNSHI JI hain!', hi: ['MUNSHI', 'JI']},
  {t: 29.4, end: 31.5, text: 'Ise... MAINE paala tha.', hi: ['MAINE']},
];
const caps = new S.Captions(ov, CAPS);
const ease = S.ease;
// [hero index, start, end]: each card fully on screen only while the camera holds (no whip inside a window)
const CARDS = [[0, 11.4, 13.25], [1, 13.85, 15.55], [2, 16.1, 17.8], [3, 18.35, 20.6]];
let curHero = -1;
stage.onFrame((t) => {
  for (const a of all) if (a.root.visible) a.drawFace(t);
  caps.seek(t);
  const win = (id, t0, t1, pop = 0.15) => { const u = S.clamp((t - t0) / 0.18) * S.clamp((t1 - t) / 0.15), e = $(id); e.style.opacity = u; e.style.transform = `scale(${1 - pop + pop * ease.back(S.clamp((t - t0) / 0.3))})`; };
  const to = S.clamp((2.5 - t) / 0.15); $('ttl').style.opacity = to; $('ttl').style.transform = `scale(${1 + 0.12 * S.pulse(t, 0, 6)})`;
  win('vr', V.N1, 5.05); $('vw1').style.opacity = S.clamp((t - (V.N1 + 0.6)) / 0.2); $('vw2').style.opacity = S.clamp((t - (V.N1 + 1.1)) / 0.2);
  win('cm', 5.5, 8.5); win('hm', 21.4, 22.6); win('nk', 27.5, 31.4);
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
