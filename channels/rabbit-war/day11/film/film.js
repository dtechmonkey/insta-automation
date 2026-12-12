// Akhiri Jung · Day 11 "DHOKHA" (12 Dec 2026). ~32.5 s, 1080x1920, 30 fps, stickman engine.
// Story: the Day 10 vote chose DHOKHA (2 votes: @_.whos.r4jib, @itz_drushil_fjx). At the war table the heroes forge a
// fake NAQSHA: the real door X is scratched out and a new one drawn where the rabbits' trap waits; Kaanta's seal goes on.
// @itz_drushil_fjx tagged 12 friends -> SOLDIER to MECH COMMANDER, then SUIT UP: all four heroes get mech suits.
// The fake goes back into the JAAL, everyone hides; the hooded figure returns, takes it... and stops (traitor stays unclear).
// Vote: JAANE DO (let him take it) or PAKDO (catch him now).
import * as S from 'stick';
const {THREE} = S;
const {pose, face} = S;

const DUR = 32.5;
const stage = new S.Stage({duration: DUR, fps: 30});
const rig = S.sunRig(stage, {azimuth: 228, elevation: 21, area: 15, target: [-3.5, 0, -1.2], fogDensity: 0.009});
S.sky(stage, {sunDir: rig.dir, cover: 0.45});
S.hills(stage);
stage.look.saturation = 1.18;

// ------------------------------------------------------------------ voice and beat times (from day08/audio)
export const V = {B0: 0.2, N1: 3.2, N2: 7.5, N3: 12.5, B1: 16.0, N4: 20.6, N5: 24.2};
export const T = {slam: 0.55, whip2: 2.95, whip3: 7.35, erase: 8.15, newX: 9.45, path: 10.1, seal: 11.7, whip4: 12.35, promo: 14.75,
  whip5: 15.95, whip6: 17.4, suit: 17.75, hop: 19.85, land: 20.38, whip7: 20.45, stash: 21.45, hood: 24.3, hland: 24.85, grab: 25.6, stop: 26.85, turn: 26.95, glint: 27.75, end: 28.1};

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
put(crate(0.62), -1.6, 0, -1.2, 0.3); put(crate(0.5), -1.55, 0.62, -1.2, 0.7); put(crate(0.55), 1.4, 0, 1.4, -0.2);
put(barrel(), -2.2, 0, -0.4); put(barrel(), 4.3, 0, -2.6); put(barrel(), 4.8, 0, -2.0);
put(spearRack(), 1.2, 0, -3.6, 0.0);
[[-1.2, -3.9], [1.9, -3.9], [5.0, -3.9], [-3.9, -3.9], [-10.2, -3.9]].forEach(([x, z]) => put(torch(), x, 0, z));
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
const rise = (t) => 0.04 + 0.96 * S.ease.inOut(S.clamp((t - T.pull) / (T.up - T.pull)));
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
}
﻿
// ------------------------------------------------------------------ heroes: real followers, rank badge on every one
const HEROES = [   // ranks from army/roster_live.json; drushil promoted today for 12 real @tags on the Day 10 reel
  {h: '@om_thavait', r: 'mc', no: 'HERO', note: '🔥 MASHAAL SE ROSHNI', job: 'torch', coat: '#c0392b', skin: CREAM},
  {h: '@itz_drushil_fjx', r: 'soldier', r2: 'mc', no: '⬆ PROMOTION', note: '12 DOST TAG KIYE ✅', job: 'spear', coat: '#2f6fd1', skin: CREAM},
  {h: '@_.whos.r4jib', r: 'mc', no: 'TAG KING 👑', note: '🖋️ NAQSHA BADLA', job: 'quill', coat: '#f2b632', skin: '#fff4e2', king: true},
  {h: '@stylish_abhishek09', r: 'mc', no: 'HERO', note: '🔴 KAANTA KI MOHAR', job: 'seal', coat: '#2e8b57', skin: '#e9e2d8'},
];
const FP = [[0.8, 0, -0.98], [-1.45, 0, 0.15], [1.2, 0, 0.12], [0.15, 0, -0.9]];      // round the war table
const LN = [-1.275, -0.425, 0.425, 1.275].map((x) => [x, 0, 2.0]);                          // the SUIT UP line
const HD = [[-8.4, 0, -0.35], [-7.7, 0, -0.25], [-5.5, 0, -0.4], [-4.7, 0, -0.15]];     // hiding, watching the JAAL
HEROES.forEach((d, i) => {
  d.a = new S.Stickman({skin: d.skin, coat: d.coat, collar: d.king ? '#ffffff' : '#f2b632', glove: d.skin, boot: '#5b3a26', seed: 20 + i, lag: {head: 0.06, hands: 0.035}});
  rabbitEars(d.a, {skin: d.skin, splay: 0.15 + i * 0.05}); extras(d.a, 'rabbit');
  d.kit = rankKit2(d.a, d.r); if (d.r2) d.kit2 = rankKit2(d.a, d.r2);
  if (d.king) d.crown = kingCrown(d.a);
  if (d.job === 'torch') d.tool = put(torch(1.0), 0, 0, 0);
  if (d.job === 'spear') d.tool = spear(1.9);
  if (d.job === 'quill') d.tool = quill();
  if (d.job === 'seal') d.tool = sealStamp();
  d.suit = mechSuit(d.a, d.r2 || d.r, {t0: T.suit + i * 0.1, gap: 0.12}); d.suit.jetAt = [[T.hop - 0.12, T.land]];
});
const all = [bunty, guardA, guardB, hood, ...HEROES.map((d) => d.a)];
for (const a of all) stage.add(a.root);
netBall.position.set(NET.x + 0.1, 0.36, NET.z); netBall.scale.set(1.25, 0.5, 1.2);
netTop.position.set((NW.x0 + NW.x1) / 2, 0.04 + NW.h, NW.z);
// cover for the hiding heroes
put(barrel(), -5.45, 0, -1.05); put(crate(0.6), -7.65, 0, -0.95, 0.2); put(sandbags(), -8.75, 0, -1.3, 0.05); put(crate(0.5), -4.55, 0, -0.85, -0.3);

// ------------------------------------------------------------------ acting
const talk = (n, o = {}) => face(n, {talk: 0.65, ...o});
const yawTo = (P, W) => Math.atan2(W[0] - P[0], W[2] - P[2]);
const toLocal = (P, yaw, W, s = 1) => { const dx = W[0] - P[0], dz = W[2] - P[2]; return [(dx * Math.cos(yaw) - dz * Math.sin(yaw)) / s, W[1] / s, (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / s]; };
const runK = (t0, t1, from, to, fc, extra = {}, step = 0.25) => { const k = [], n = Math.max(1, Math.round((t1 - t0) / step)), yaw = Math.atan2(to[0] - from[0], to[2] - from[2]);
  for (let i = 0; i <= n; i++) { const u = i / n, o = i % 2;
    k.push([t0 + (t1 - t0) * u, pose({pos: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u], yaw, lean: [0.3, 0], hip: -0.04,
      hL: [0.3, 1.0, o ? 0.35 : -0.2], hR: [-0.3, 1.0, o ? -0.2 : 0.35], fL: [0.12, o ? 0.25 : 0, o ? -0.2 : 0.3], fR: [-0.12, o ? 0 : 0.25, o ? 0.3 : -0.2], face: fc, ...extra})]); }
  return k; };
const BT = [-0.75, 0, -1.0], BN = [-6.9, 0, -2.85], BH = [-6.9, 0, -0.1], BS = 1.12;
const SN = new THREE.Vector3(-6.4, 1.9, -3.25);
const LEAN = (yaw, fc, o = {}) => pose({pos: BT, yaw, hL: [0.24, 0.84, 0.55], hR: [-0.24, 0.84, 0.55], lean: [0.28, 0], head: [0, -0.15, 0], face: fc, ...o});
const stashL = toLocal(BN, Math.PI, [SN.x, SN.y, SN.z], BS);
bunty.play([
  [0, pose({pos: BT, yaw: 0.1, hL: [0.25, 1.8, 0.3], hR: [-0.3, 1.05, 0.25], lean: [-0.08, 0], squash: 1.06, face: face('angry', {open: 0.7})})],
  [T.slam, pose({pos: BT, yaw: 0.1, hL: [0.2, 0.84, 0.6], hR: [-0.3, 0.9, 0.45], lean: [0.38, 0], squash: 0.88, face: face('angry', {open: 0.9})}), 'in'],
  [1.0, LEAN(0.1, talk('smug')), 'back'],
  [2.2, LEAN(0.15, talk('grin', {open: 0.7}))],
  [2.95, pose('akimbo', {pos: BT, yaw: 0.2, face: face('smug')}), 'back'],
  [7.3, pose('akimbo', {pos: BT, yaw: 0.45, face: face('smug')})],
  [7.9, LEAN(0.75, face('grin')), 'back'],
  [12.2, LEAN(0.7, face('smug'))],
  [12.5, pose('akimbo', {pos: BT, yaw: 0.0, face: face('happy')}), 'back'],
  [15.85, pose('akimbo', {pos: BT, yaw: 0.0, face: face('grin')})],
  [16.25, pose({pos: BT, yaw: 0.05, hR: [-0.35, 1.45, 0.5], hL: [0.3, 1.0, 0.2], head: [0, 0.1, 0], face: talk('happy', {open: 0.8})}), 'back'],
  [17.4, pose({pos: BT, yaw: 0.05, hR: [-0.3, 1.6, 0.55], hL: [0.3, 1.0, 0.2], face: talk('grin', {open: 0.8})})],
  [17.75, pose('cheer', {pos: BT, yaw: 0.05, squash: 1.08, face: face('grin', {open: 0.9})}), 'back'],
  [20.5, pose('cheer', {pos: BT, yaw: 0.05, face: face('grin')})],
  [20.55, pose({pos: BN, yaw: Math.PI, hR: [-0.3, 1.15, 0.35], hL: [0.25, 1.0, 0.2], face: face('smug')})],
  [21.05, pose({pos: BN, yaw: Math.PI, hR: [stashL[0], stashL[1] - 0.1, stashL[2] - 0.05], hL: [0.25, 1.1, 0.2], squash: 1.04, face: face('smug')}), 'out'],
  [T.stash, pose({pos: BN, yaw: Math.PI, hR: stashL, hL: [0.25, 1.1, 0.2], squash: 1.06, face: face('grin')}), 'back'],
  [21.75, pose({pos: BN, yaw: Math.PI, hR: [-0.3, 1.2, 0.3], hL: [0.25, 1.0, 0.2], face: face('grin')})],
  ...runK(21.8, 22.7, BN, BH, face('grin')),
  [22.95, pose('crouch', {pos: BH, yaw: Math.PI, face: face('smug')}), 'back'],
  [T.hland, pose('crouch', {pos: BH, yaw: Math.PI, face: face('smug')})],
  [T.hland + 0.15, pose('crouch', {pos: BH, yaw: Math.PI, squash: 0.92, face: face('shock')}), 'back'],
  [DUR, pose('crouch', {pos: BH, yaw: Math.PI, face: face('worried')})],
]);
const GA = [2.35, 0, -0.55], GB = [-2.45, 0, 0.95];
guardA.play([
  [0, pose({pos: GA, yaw: -1.5, hR: [-0.25, 1.0, 0.15], face: face('worried')})],
  [T.slam + 0.05, pose('shock', {pos: GA, yaw: -1.5, hR: [-0.25, 1.15, 0.15]}), 'back'],
  [1.6, pose({pos: GA, yaw: -1.4, hR: [-0.25, 1.0, 0.15], face: face('happy')})],
  [T.suit + 0.6, pose('cheer', {pos: GA, yaw: -0.4}), 'back'],
  [DUR, pose({pos: GA, yaw: -0.5, hR: [-0.25, 1.0, 0.15], face: face('grin')})],
]);
guardB.play([
  [0, pose({pos: GB, yaw: 1.6, hR: [-0.25, 1.0, 0.15], face: face('flat')})],
  [T.slam + 0.1, pose('shock', {pos: GB, yaw: 1.6, hR: [-0.25, 1.1, 0.2]}), 'back'],
  [1.7, pose({pos: GB, yaw: 1.5, hR: [-0.25, 1.0, 0.15], face: face('happy')})],
  [T.suit + 0.7, pose('cheer', {pos: GB, yaw: 0.5}), 'back'],
  [DUR, pose({pos: GB, yaw: 0.5, hR: [-0.25, 1.0, 0.15], face: face('grin')})],
]);
// forge poses round the table
const SEALW = onFake(130, 120);
const JOBF = [
  (fc) => pose({pos: FP[0], yaw: yawTo(FP[0], [0.5, 0, -0.1]), hR: [-0.1, 1.3, 0.5], hL: [0.25, 1.0, 0.2], head: [0, -0.35, 0], face: fc}),
  (fc) => pose({pos: FP[1], yaw: Math.PI / 2 - 0.25, hR: [-0.2, 1.45, 0.3], hL: [0.2, 1.1, 0.3], head: [0, -0.25, 0], face: fc}),
  (fc, W = onFake(540, 300), up = 0.25) => { const y = yawTo(FP[2], [0.5, 0, 0.05]), L = toLocal(FP[2], y, [W[0], W[1] + 0.17 + up, W[2]]);
    return pose({pos: FP[2], yaw: y, hR: L, hL: [0.22, 0.95, 0.4], lean: [0.32, 0], head: [0, -0.45, 0], face: fc}); },
  (fc, down = false) => { const y = yawTo(FP[3], SEALW), L = toLocal(FP[3], y, [SEALW[0], down ? 0.99 : 1.4, SEALW[2]]);
    return pose({pos: FP[3], yaw: y, hR: L, hL: [0.25, 0.95, 0.35], lean: [down ? 0.35 : 0.2, 0], head: [0, -0.4, 0], squash: down ? 0.94 : 1, face: fc}); },
];
// r4jib's quill strokes: scratch out the real door, draw the new X, then the dashed path
const QK = [];
for (let t = T.erase, k = 0; t <= T.erase + 0.75; t += 0.0625, k++) QK.push([t, JOBF[2](face('flat', {brow: [-0.4, 0, 1]}), onFake(k % 2 ? 610 : 470, 385 + k * 6), 0), 'linear']);
QK.push([T.erase + 0.95, JOBF[2](face('grin'), onFake(540, 450), 0.12)]);
const XS = [[350, 280, 440, 380], [440, 280, 350, 380]];
XS.forEach(([a, b, c, d], s) => { const t0 = T.newX + s * 0.3; QK.push([t0 - 0.06, JOBF[2](face('flat'), onFake(a, b), 0.05)]); QK.push([t0 + 0.02, JOBF[2](face('flat'), onFake(a, b), 0), 'linear']); QK.push([t0 + 0.3, JOBF[2](face('flat'), onFake(c, d), 0), 'linear']); });
QK.push([T.path - 0.05, JOBF[2](face('flat'), onFake(672, 350), 0)]); QK.push([T.path + 0.45, JOBF[2](face('smug'), onFake(452, 320), 0), 'linear']);
QK.push([T.path + 0.75, JOBF[2](face('grin'), onFake(420, 300), 0.3), 'back']);
const jobKeys = (i) => {
  const fc = [face('neutral'), face('angry'), face('flat'), face('grin')][i];
  if (i === 2) return [[1.2, JOBF[2](fc)], [T.erase - 0.2, JOBF[2](fc, onFake(470, 385), 0.08)], ...QK, [12.3, JOBF[2](face('grin'), onFake(420, 300), 0.3)]];
  if (i === 3) return [[1.2, JOBF[3](fc)], [T.seal - 0.35, JOBF[3](face('grin'))], [T.seal - 0.03, JOBF[3](face('angry', {open: 0.6}), true), 'in'], [T.seal + 0.35, JOBF[3](face('grin'))], [12.3, JOBF[3](face('grin'))]];
  return [[1.2, JOBF[i](fc)], [12.3, JOBF[i](i ? face('angry') : face('happy'))]];
};
HEROES.forEach((d, i) => {
  const L0 = LN[i], H = HD[i], promo = !!d.r2;
  d.a.play([
    [0, JOBF[i](face('neutral'))],
    [T.slam + 0.1 + i * 0.04, pose('shock', {pos: FP[i], yaw: yawTo(FP[i], [-0.5, 0, 0])}), 'back'],
    ...jobKeys(i),
    [12.45, pose('idle', {pos: L0, yaw: 0, face: face('neutral')})],
    [13.2, pose(promo ? 'idle' : 'akimbo', {pos: L0, yaw: promo ? 0 : (i < 1 ? 0.35 : -0.35), face: promo ? face('ooh') : face('happy')}), 'back'],
    ...(promo ? [[T.promo - 0.05, pose('idle', {pos: L0, yaw: 0, face: face('ooh')})], [T.promo + 0.12, pose('cheer', {pos: L0, yaw: 0, squash: 1.1, face: face('grin', {open: 0.9})}), 'back'],
      [15.6, pose('akimbo', {pos: L0, yaw: 0, face: face('grin')}), 'back']] : [[T.promo + 0.2, pose('cheer', {pos: L0, yaw: i < 1 ? 0.35 : -0.35, face: face('grin')}), 'back']]),
    [T.suit - 0.2, pose({pos: L0, yaw: 0, hL: [0.4, 1.05, 0.15], hR: [-0.4, 1.05, 0.15], face: face('ooh')}), 'back'],
    [19.3, pose({pos: L0, yaw: 0, hL: [0.4, 1.1, 0.15], hR: [-0.4, 1.1, 0.15], face: face('grin')})],
    [T.hop - 0.22, pose('crouch', {pos: L0, yaw: 0, squash: 0.88, face: face('grin')}), 'in'],
    [T.hop, pose('cheer', {pos: [L0[0], 0.6, L0[2]], yaw: 0, squash: 1.1, face: face('grin', {open: 0.9})}), 'out'],
    [T.land - 0.2, pose('cheer', {pos: [L0[0], 0.68, L0[2]], yaw: 0, face: face('grin', {open: 0.9})})],
    [T.land, pose('crouch', {pos: L0, yaw: 0, squash: 0.85, face: face('angry')}), 'in'],
    [20.5, pose('crouch', {pos: L0, yaw: 0, face: face('angry')})],
    [20.55, pose('crouch', {pos: H, yaw: Math.PI + (i - 1.5) * 0.12, face: face('flat')})],
    [22.4 + i * 0.2, pose('crouch', {pos: H, yaw: Math.PI + (i - 1.5) * 0.12, head: [0, 0.15, 0], face: face('smug')})],
    [T.hland + 0.1 + i * 0.05, pose('crouch', {pos: H, yaw: Math.PI + (i - 1.5) * 0.12, squash: 0.92, face: face('shock')}), 'back'],
    [DUR, pose('crouch', {pos: H, yaw: Math.PI + (i - 1.5) * 0.12, face: face('worried')})],
  ]);
});
// the hooded figure: back on the wall top, drops, takes the fake... and stops
const HW = [-5.3, 2.9, -4.6], HL = [-6.25, 0, -3.85], HG = [-5.85, 0, -3.9];
const grabL = toLocal(HL, yawTo(HL, [SN.x, 0, SN.z]), [SN.x, SN.y, SN.z]);
hood.play([
  [0, pose('crouch', {pos: HW, yaw: 0.2, face: face('flat')})],
  [T.hood + 0.05, pose('crouch', {pos: HW, yaw: 0.2, squash: 0.88, face: face('flat')})],
  [T.hood + 0.22, pose({pos: [-5.6, 3.3, -4.3], yaw: -0.3, lean: [0.3, 0], hL: [0.3, 1.4, 0.3], hR: [-0.3, 1.4, 0.3], fL: [0.12, 0.4, 0.2], fR: [-0.12, 0.3, -0.2], squash: 1.1, face: face('flat')}), 'out'],
  [T.hland, pose('crouch', {pos: HL, yaw: -0.4, squash: 0.82, face: face('flat')}), 'in'],
  [25.15, pose('idle', {pos: HL, yaw: yawTo(HL, [SN.x, 0, SN.z]), face: face('flat')}), 'back'],
  [T.grab - 0.15, pose({pos: HL, yaw: yawTo(HL, [SN.x, 0, SN.z]), hR: [grabL[0], grabL[1] - 0.05, grabL[2] - 0.05], hL: [0.25, 1.0, 0.2], squash: 1.04, face: face('flat')}), 'out'],
  [T.grab, pose({pos: HL, yaw: yawTo(HL, [SN.x, 0, SN.z]), hR: grabL, hL: [0.25, 1.0, 0.2], face: face('flat')})],
  [25.95, pose({pos: HL, yaw: Math.PI / 2, hR: [-0.25, 1.1, 0.3], hL: [0.25, 1.0, 0.2], face: face('flat')}), 'back'],
  ...runK(26.1, 26.6, HL, HG, face('flat'), {}, 0.25),
  [T.stop, pose({pos: HG, yaw: Math.PI / 2, hR: [-0.25, 1.1, 0.3], hL: [0.25, 1.0, 0.2], squash: 0.96, face: face('flat')}), 'back'],
  [T.turn, pose({pos: HG, yaw: Math.PI / 2, hR: [-0.25, 1.1, 0.3], hL: [0.25, 1.0, 0.2], face: face('flat')})],
  [T.glint, pose({pos: HG, yaw: 0.25, hR: [-0.25, 1.1, 0.3], hL: [0.25, 1.0, 0.2], head: [0, 0.1, 0], face: face('flat')}), 'inOut'],
  [DUR, pose({pos: HG, yaw: 0.2, hR: [-0.25, 1.1, 0.3], hL: [0.25, 1.0, 0.2], head: [0, 0.12, 0], face: face('flat')})],
]);
const hoodEyes = hood.head.children.filter((c) => c.material && c.material.color && c.material.color.r > 2);
hoodEyes.forEach((e) => { e.position.z = 0.335; e.position.y = 0.04; e.scale.setScalar(1.7); });

// ------------------------------------------------------------------ per-frame state (pure function of t)
const UPY = new THREE.Vector3(0, 1, 0);
const inkY = inkPot.position.y;
stage.onUpdate((t) => {
  for (const a of all) a.update(t);
  for (const d of HEROES) d.suit.update(t);
  hood.root.visible = t > T.hood - 0.3; hBlade.visible = false;
  // scrolls: the real one slams and unrolls; the fake leaves the table at the stash and goes into the JAAL
  const un = S.ease.out(S.clamp((t - T.slam) / 0.3)); realSheet.scale.x = Math.max(0.04, un); realSheet.visible = t >= T.slam - 0.01;
  fakeSheet.visible = t < 20.5;
  if (t < T.slam) { scrollRoll.visible = true; scrollRoll.position.copy(bunty.handL); scrollRoll.rotation.set(0, 0.1, 0.25); }
  else if (t < 20.5) scrollRoll.visible = false;
  else if (t < T.stash) { scrollRoll.visible = true; scrollRoll.position.copy(bunty.handR); scrollRoll.rotation.set(0, Math.PI, 0.2); }
  else if (t < T.grab) { scrollRoll.visible = true; scrollRoll.position.copy(SN); scrollRoll.rotation.set(0.2, 0.3, 0.5 + 0.3 * S.ring(t, T.stash, 3, 5)); }
  else { scrollRoll.visible = true; scrollRoll.position.copy(hood.handR); scrollRoll.rotation.set(0, hood.root.rotation.y, 0.3); }
  inkPot.position.y = inkY + 0.09 * Math.max(0, S.ring(t, T.slam, 2.2, 6));
  bigNet.position.z = NW.z + 0.06 * S.ring(t, T.stash, 3, 7) + 0.05 * S.ring(t, T.grab, 3, 7);
  // hero props
  for (const [i, d] of HEROES.entries()) {
    const a = d.a;
    if (d.job === 'torch') { d.tool.visible = t < 20.5; d.tool.position.copy(a.handR); d.tool.position.y -= 0.5; }
    if (d.job === 'spear') holdBlade(d.tool, a, 'R', 1.6);
    if (d.job === 'quill') { d.tool.visible = t < 12.4; d.tool.position.copy(a.handR); d.tool.rotation.set(0.35, a.root.rotation.y, 0, 'YXZ'); }
    if (d.job === 'seal') { d.tool.visible = t < 12.4; d.tool.position.copy(a.handR); d.tool.rotation.set(0, a.root.rotation.y, 0); }
    if (d.kit2) { const up = t >= T.promo; d.kit.forEach((m) => (m.visible = !up)); d.kit2.forEach((m) => (m.visible = up)); }
    if (d.crown) { const hs = d.suit.snapTimes[9] - 0.32, u = S.ease.out(S.clamp((t - hs) / 0.2)); d.crown.position.y = 0.075 * u; d.crown.scale.setScalar(1 - 0.08 * u); }
  }
  bunty.cape.rotation.x = -0.12 - (t > 21.8 && t < 22.7 ? 0.3 + 0.1 * Math.sin(t * 13) : 0.08 * Math.abs(Math.sin(t * 2.1)));
  hood.cape.rotation.x = -0.15 - (t > T.hood && t < T.hland + 0.1 ? 0.35 : 0.06 * Math.abs(Math.sin(t * 3)));
  for (const a of [bunty, guardA, guardB, ...HEROES.map((d) => d.a)]) if (a.ears) a.ears.forEach((e, k) => { e.rotation.x = -0.12 + 0.05 * Math.sin(t * 2 + k + a.seed) + 0.25 * S.ring(t, T.slam, 3, 4) + 0.3 * S.ring(t, T.hland, 3, 4); });
  flames.forEach((f, i) => { const s = 1 + 0.18 * Math.sin(t * 17 + i * 2.1) + 0.1 * Math.sin(t * 29 + i) + 0.5 * Math.max(0, S.ring(t, T.slam, 3, 5)); f.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); });
  const g = 1 + 1.6 * S.pulse(t, T.glint, 5); hoodEyes.forEach((e) => e.material.color.setRGB(2.4 * g, 2.4 * g, 2.2 * g));
});
stage.probe([...bunty.probes, ...hood.probes, ...HEROES.flatMap((d) => d.a.probes), scrollRoll]);

// ------------------------------------------------------------------ effects
const fx = new S.FX(stage);
fx.dust(T.slam, [-0.45, 0.9, -0.05], {n: 10, speed: 0.9, size: 0.05, color: '#d9c49a'}).ring(T.slam, [-0.45, 0.89, -0.05], {r1: 0.6});
fx.sparks(T.seal, [SEALW[0], 0.92, SEALW[2]], {n: 8, speed: 0.6, color: [2.6, 0.6, 0.4], gravity: 1}).ring(T.seal, [SEALW[0], 0.9, SEALW[2]], {r1: 0.25});
fx.sparks(T.promo, [LN[1][0], 1.3, LN[1][2] + 0.2], {n: 16, speed: 1.2, color: [3, 1.2, 0.9], gravity: 1}).ring(T.promo, [LN[1][0], 0.02, LN[1][2]], {r1: 1.0});
HEROES.forEach((d, i) => {
  fx.sparks(d.suit.snapTimes[9], [LN[i][0], 2.0, LN[i][2] + 0.1], {n: 8, speed: 0.8, color: [3, 2.6, 1.6], gravity: 1, seed: 60 + i});
  fx.dust(T.land, [LN[i][0], 0.05, LN[i][2]], {n: 8, speed: 1.2, size: 0.1, seed: 70 + i, color: '#c9ad85'}).ring(T.land, [LN[i][0], 0.02, LN[i][2]], {r1: 0.8});
});
fx.dust(T.hland, [HL[0], 0.05, HL[2]], {n: 12, speed: 1.2, size: 0.1, color: '#c9ad85'}).ring(T.hland, [HL[0], 0.02, HL[2]], {r1: 0.8});
fx.dust(T.stash, [SN.x, SN.y, SN.z + 0.05], {n: 6, speed: 0.7, size: 0.05, color: '#d9c49a'});
stage.lookAt = (t, look) => {
  look.flash = 0.3 * S.pulse(t, T.slam, 12) + 0.15 * S.pulse(t, T.seal, 12) + 0.35 * S.pulse(t, T.promo, 10) + 0.3 * S.pulse(t, T.land, 12) + 0.2 * S.pulse(t, T.glint, 10);
  look.saturation = 1.18 - 0.3 * S.clamp((t - (T.hood - 0.3)) / 1.2);
};

// ------------------------------------------------------------------ camera
const K = (x, y, z) => [x, y, z];
const keys = [
  [0.0, {pos: K(0.25, 1.05, 2.0), look: K(-0.6, 1.35, -0.8), fov: 52, roll: -3}],
  [T.slam, {pos: K(-0.1, 1.7, 2.1), look: K(-0.6, 1.15, -0.5), fov: 50, roll: 2}, 'in'],
  [1.8, {pos: K(-0.5, 1.8, 2.2), look: K(-0.6, 1.2, -0.6), fov: 48, roll: -1}],
  [T.whip2 - 0.05, {pos: K(-0.7, 1.85, 2.15), look: K(-0.6, 1.2, -0.6), fov: 47, roll: 1}],
  [T.whip2 + 0.35, {pos: K(3.4, 2.5, 3.9), look: K(0, 1.0, -0.4), fov: 50, roll: -1}, 'inOut5'],
  [T.whip3 - 0.05, {pos: K(-2.3, 2.6, 4.3), look: K(0.1, 1.0, -0.4), fov: 50, roll: 1}, 'inOut'],
  [T.whip3 + 0.35, {pos: K(0.0, 1.95, 1.45), look: K(0.6, 1.05, -0.1), fov: 46, roll: -2}, 'inOut5'],
  [9.3, {pos: K(0.2, 2.0, 1.6), look: K(0.55, 1.05, -0.2), fov: 45, roll: 1}],
  [11.1, {pos: K(0.3, 1.85, 1.9), look: K(0.4, 1.15, -0.5), fov: 48, roll: -1}, 'inOut'],
  [T.whip4, {pos: K(0.2, 1.85, 1.95), look: K(0.4, 1.15, -0.5), fov: 48, roll: 1}],
  [T.whip4 + 0.35, {pos: K(-0.1, 1.45, 3.6), look: K(-0.425, 1.45, 2.0), fov: 42, roll: -2}, 'inOut5'],
  [T.whip5 - 0.05, {pos: K(-0.25, 1.5, 3.0), look: K(-0.425, 1.5, 2.0), fov: 38, roll: 1}],
  [T.whip5 + 0.35, {pos: K(-0.45, 1.5, 0.75), look: K(-0.75, 1.85, -1.0), fov: 46, roll: -2}, 'inOut5'],
  [T.whip6 - 0.05, {pos: K(-0.55, 1.45, 0.6), look: K(-0.75, 1.85, -1.0), fov: 41, roll: 1}],
  [T.whip6 + 0.35, {pos: K(0, 1.15, 7.6), look: K(0, 1.25, 2.0), fov: 52, roll: -1}, 'inOut5'],
  [19.5, {pos: K(0, 1.05, 7.3), look: K(0, 1.3, 2.0), fov: 50, roll: 1}],
  [T.land, {pos: K(0.3, 1.5, 7.2), look: K(0, 1.75, 2.0), fov: 52, roll: -1}],
  [T.whip7, {pos: K(0.3, 1.45, 7.2), look: K(0, 1.65, 2.0), fov: 52, roll: 0}],
  [T.whip7 + 0.35, {pos: K(-6.6, 1.75, 2.4), look: K(-6.7, 1.2, -3.0), fov: 52, roll: -1}, 'inOut5'],
  [23.9, {pos: K(-6.45, 1.6, 1.6), look: K(-6.5, 1.35, -3.2), fov: 48, roll: 1}],
  [T.hood + 0.1, {pos: K(-6.2, 1.25, 1.1), look: K(-5.6, 2.5, -4.2), fov: 46, roll: -1}, 'inOut'],
  [T.hland + 0.1, {pos: K(-6.2, 1.25, 0.9), look: K(-6.1, 1.3, -3.9), fov: 45, roll: 1}, 'inOut'],
  [T.glint, {pos: K(-6.1, 1.5, -0.4), look: K(-5.9, 1.9, -3.9), fov: 40, roll: -1}, 'inOut'],
  [DUR, {pos: K(-6.05, 1.5, -0.8), look: K(-5.9, 1.95, -3.9), fov: 38, roll: 0}],
];
stage.director = new S.Director(keys);
stage.director.shake(T.slam, 0.07); stage.director.shake(T.seal, 0.03); stage.director.shake(T.promo, 0.04); stage.director.shake(T.land, 0.06); stage.director.shake(T.hland, 0.04); stage.director.shake(T.glint, 0.02);
// ------------------------------------------------------------------ overlay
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
const ov = stage.overlay;
ov.insertAdjacentHTML('beforeend', `
<div id="ttl"><div class="a">AKHIRI JUNG · DAY 11 · DHOKHA</div><div class="b">NAKLI NAQSHA!</div></div>
<div id="vr"><div class="a">KAL KA VOTE</div><div class="row"><div class="v">🎭 DHOKHA 2</div><div class="v l">🔥 JALAO 0</div></div>
<div class="who"><span>@_.whos.r4jib ✓</span><span>@itz_drushil_fjx ✓</span></div></div>
<div id="hc"><div class="s1"></div><div class="s2"></div><div class="no" id="hno"></div><div class="nm" id="hnm"></div><div class="tt" id="htt"></div><div class="st"><span id="hst"></span></div></div>
<div id="end"><div class="a">COMMENT KARO 👇</div><div class="row"><div class="v">👀 JAANE DO</div><div class="or">ya</div><div class="v j">⚔️ PAKDO</div></div>
<div class="q">Nakli naqsha le jaane do?<br>ya abhi pakad lo?</div></div>
<div id="tagask">TAG karo, agli entry<br>tumhare <em>DOST</em> ki ho sakti hai</div>
<div id="days"><span>⚔️ 15 DEC · 3 DIN BAAKI</span></div>
<div class="wm">akhiri_jung</div>`);
const $ = (id) => document.getElementById(id);
export const CAPS = [
  {t: 0.0, end: 1.4, text: 'Dhokha chahiye?', hi: ['Dhokha']},
  {t: 1.42, end: 2.95, text: 'toh NAQSHA badlo!', hi: ['NAQSHA']},
  {t: 3.2, end: 4.5, text: 'Tumne DHOKHA chuna', hi: ['DHOKHA']},
  {t: 4.52, end: 5.68, text: 'do vote...', hi: ['do']},
  {t: 5.7, end: 7.3, text: 'aur dono DHOKHA', hi: ['DHOKHA']},
  {t: 7.5, end: 8.3, text: 'Asli darwaza', hi: ['Asli']},
  {t: 8.32, end: 8.9, text: 'mita diya...', hi: ['mita']},
  {t: 8.92, end: 10.0, text: 'aur NAYA darwaza', hi: ['NAYA']},
  {t: 10.02, end: 10.98, text: 'wahan banaya'},
  {t: 11.0, end: 11.6, text: 'jahan humara'},
  {t: 11.62, end: 12.3, text: 'JAAL hai', hi: ['JAAL']},
  {t: 12.5, end: 13.45, text: 'Aur kal raat...'},
  {t: 13.47, end: 14.7, text: 'ek SOLDIER ne', hi: ['SOLDIER']},
  {t: 14.72, end: 15.9, text: '12 dost bulaaye', hi: ['12']},
  {t: 16.0, end: 16.6, text: 'Ab tum'},
  {t: 16.62, end: 17.7, text: 'MECH COMMANDER ho!', hi: ['MECH', 'COMMANDER']},
  {t: 17.72, end: 18.9, text: 'SUIT UP!', hi: true},
  {t: 20.6, end: 21.42, text: 'Nakli NAQSHA', hi: ['NAQSHA']},
  {t: 21.44, end: 22.7, text: 'wapas jaal mein...'},
  {t: 22.75, end: 23.85, text: 'aur sab chhup gaye', hi: ['chhup']},
  {t: 24.2, end: 25.15, text: 'Woh aaya...', hi: ['aaya...']},
  {t: 25.2, end: 26.3, text: 'naqsha uthaya...'},
  {t: 26.35, end: 27.7, text: 'phir RUKA.', hi: ['RUKA.']},
];
const caps = new S.Captions(ov, CAPS);
const ease = S.ease;
// [hero index, start, end]: each card fully on screen only while the camera holds (no whip inside a window)
const CARDS = [[2, 7.85, 9.3], [0, 9.4, 10.75], [3, 10.85, 11.9], [1, 12.75, 15.5]];
let curHero = -1, curRank = '';
stage.onFrame((t) => {
  for (const a of all) a.drawFace(t);
  fakeAt(t);
  caps.seek(t);
  const to = S.clamp((2.9 - t) / 0.2); $('ttl').style.opacity = to; $('ttl').style.transform = `scale(${1 + 0.05 * S.pulse(t, T.slam, 8)})`;
  const vu = S.clamp((t - V.N1) / 0.2) * S.clamp((T.whip3 - 0.1 - t) / 0.2); $('vr').style.opacity = vu; $('vr').style.transform = `scale(${0.85 + 0.15 * ease.back(S.clamp((t - V.N1) / 0.3))})`;
  let c = CARDS.find(([, a, b]) => t >= a && t < b), hi = c ? c[0] : -1;
  const hc = $('hc');
  if (hi >= 0) {
    const d = HEROES[hi], r = d.r2 && t >= T.promo ? d.r2 : d.r, [rn, rc, ri] = RANK[r];
    if (hi !== curHero) {
      hc.className = d.king ? 'king' : d.r2 ? 'promo' : '';
      $('hno').textContent = d.no; $('hnm').innerHTML = '<i style="font-style:normal;color:' + (d.king ? '#C81E1E' : '#FFD86A') + '">@</i>' + d.h.slice(1);
      $('htt').textContent = d.note;
      const nm = $('hnm'); nm.style.transform = 'none'; const w = nm.scrollWidth; nm.style.transform = `skewY(-5deg) scaleX(${Math.min(1, 940 / w)})`;
    }
    if (hi !== curHero || r !== curRank) { const st = $('hst'); st.style.background = rc; st.innerHTML = `<b style="color:${rc}">${ri}</b>${rn}`; curRank = r; }
    const [, a, b] = c, u = S.clamp((t - a) / 0.16), o = S.clamp((b - t) / 0.12);
    hc.style.opacity = Math.min(u, o); hc.style.transform = `scale(${0.92 + 0.08 * ease.back(u) + 0.06 * S.pulse(t, T.promo, 8) * (d => d.r2 ? 1 : 0)(HEROES[hi])})`;
  } else hc.style.opacity = 0;
  curHero = hi;
  const eu = S.clamp((t - T.end) / 0.2); $('end').style.opacity = eu; $('end').style.transform = `scale(${0.8 + 0.2 * ease.back(eu)})`;
  const tu2 = S.clamp((t - (T.end + 2.5)) / 0.2); $('tagask').style.opacity = tu2; $('tagask').style.transform = `translateY(${(1 - ease.out(tu2)) * 40}px)`;
  const du = S.clamp((t - (T.end + 3.3)) / 0.2); $('days').style.opacity = du;
});
stage.start();
