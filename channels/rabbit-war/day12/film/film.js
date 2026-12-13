// Akhiri Jung · Day 12 "PEECHHA" (13 Dec 2026). ~35.5 s, 1080x1920, 30 fps, stickman engine.
// Story: the Day 11 vote (JAANE DO / PAKDO) got no comments, so Bunty decides: JAANE DO, but follow him. The four
// suited Mech Commanders get one close shot each (chest core, helmet lock, jets, lift-off), jet over the wall and hide.
// The hood hands the fake NAQSHA to Kaanta at the forest edge; Kaanta sees his own seal and laughs. As the hood leaves,
// something drops: a SOLDIER badge from our own army (the traitor stays unclear). Vote: PATA KARO or CHUP RAHO.
import * as S from 'stick';
const {THREE} = S;
const {pose, face} = S;

const DUR = 35.5;
const stage = new S.Stage({duration: DUR, fps: 30});
const rig = S.sunRig(stage, {azimuth: 228, elevation: 21, area: 15, target: [-5, 0, -5.5], fogDensity: 0.008});
S.sky(stage, {sunDir: rig.dir, cover: 0.45});
S.hills(stage);
stage.look.saturation = 1.14; stage.look.tint = [1.07, 0.95, 0.85];

// ------------------------------------------------------------------ voice and beat times (from day08/audio)
export const V = {B0: 0.15, N1: 2.3, R2: 4.4, B1a: 7.7, B1b: 9.45, B1c: 11.2, B1d: 12.95, N2: 14.9, N3: 17.9, K1: 22.2, N4: 25.25, N5: 27.75, B2: 30.5};
export const T = {leap: 0.9, out: 2.6, core: 7.85, helm: 9.6, jets: 11.35, lift: 13.1, fly: 14.4, wallx: 15.6, land: 16.7, arrive: 19.0, give: 20.2, unroll: 21.0,
  seal: 25.6, laugh: 26.9, leave: 27.8, drop: 28.85, clink: 29.3, glint: 29.65, whipC: 30.2, end: 32.6};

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
}
// ------------------------------------------------------------------ Day 12: outside the wall (forest edge, rocks, Kaanta's camp)
const outside = mesh(new THREE.PlaneGeometry(44, 13), S.mat('#8d8152', {rough: 1}));
outside.rotation.x = -Math.PI / 2; outside.position.set(-3, 0.006, -11.6); outside.castShadow = false; stage.add(outside);
S.grass(stage, [[-15, -17.5, 6, -5.4]], {count: 1500, seed: 12});
S.pebbles(stage, [[-9, -12.6, 1, -6]], {count: 80, size: [0.03, 0.08], seed: 13});
const DARK = ['#3f6b2f', '#4f7d35', '#355a28', '#6a8a3a'], AUT = ['#c8642a', '#d67d24', '#e09a2b'];
[[-11.5, -15.2, 4.6, 1], [-9.4, -16.2, 5.2, 2], [-7.2, -15.0, 4.4, 3], [-5.0, -16.4, 5.4, 4], [-1.4, -15.6, 4.8, 5], [0.9, -16.6, 5.6, 6], [3.2, -15.1, 4.3, 7],
 [-12.8, -13.2, 3.8, 8], [5.2, -13.6, 4.2, 9], [-8.6, -13.6, 3.6, 10], [2.2, -13.9, 3.4, 11]].forEach(([x, z, h, k]) => put(S.tree({h, seed: k, colors: k % 4 === 0 ? AUT : DARK}), x, 0, z, k));
for (const [x, z, s, k] of [[-10.2, -12.0, 0.6, 1], [1.6, -12.4, 0.55, 2], [-0.4, -13.2, 0.7, 3], [-8.0, -12.6, 0.5, 4], [4.0, -11.4, 0.5, 5]]) put(S.bush({s, seed: k, color: '#4a7a30'}), x, 0, z);
// the dead tree over Kaanta
{ const g = new THREE.Group(), m = S.mat('#4a3626', {rough: 1});
  const tr = mesh(new THREE.CylinderGeometry(0.1, 0.22, 3.4, 8), m); tr.position.y = 1.7; tr.rotation.z = 0.08; g.add(tr);
  for (const [y, rz, ry, l] of [[2.4, 0.9, 0.3, 1.5], [2.9, -0.8, 2.0, 1.3], [3.2, 0.5, 4.0, 1.1], [1.9, -1.0, 1.0, 1.0]]) { const b = mesh(new THREE.CylinderGeometry(0.03, 0.07, l, 6), m); b.position.set(Math.sin(ry) * 0.3, y, Math.cos(ry) * 0.3); b.rotation.set(0, ry, rz); g.add(b); }
  put(g, -2.2, 0, -13.6); }
// rocks the heroes hide behind
const rockM = S.mat('#8b8a84', {rough: 0.95, flat: true});
const rock = (x, z, s, k) => { const r = mesh(new THREE.IcosahedronGeometry(s, 1), rockM); r.position.set(x, s * 0.45, z); r.scale.set(1.25, 0.75, 0.9); r.rotation.set(k, k * 2, k * 0.5); stage.add(r); return r; };
rock(-7.15, -9.85, 0.62, 1); rock(-6.1, -10.05, 0.7, 2); rock(-5.0, -9.85, 0.6, 3); rock(-8.2, -9.6, 0.45, 4); rock(-4.0, -9.7, 0.4, 5);
// Kaanta's camp: fire, tent, cat banner, spears, crates
const campFire = new THREE.Group();
for (let i = 0; i < 6; i++) { const l = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6), wood('#5a3a22')); l.rotation.set(Math.PI / 2 - 0.35, i * 1.05, 0); l.position.set(Math.sin(i * 1.05) * 0.12, 0.12, Math.cos(i * 1.05) * 0.12); campFire.add(l); }
for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16 - i * 0.03, 0.55 - i * 0.08, 12), new THREE.MeshBasicMaterial({color: new THREE.Color(2.7, 1.25 + i * 0.25, 0.3), fog: false})); f.position.set((i - 1) * 0.07, 0.38, (i % 2) * 0.05); campFire.add(f); flames.push(f); }
put(campFire, -4.9, 0, -11.5);
{ const t = mesh(new THREE.ConeGeometry(1.2, 1.9, 4, 1, true), S.mat('#b9582b', {rough: 0.9, side: THREE.DoubleSide})); t.position.y = 0.95; t.rotation.y = 0.5; put(t, 0.4, 0, -14.0); }
function catBanner() { const g = new THREE.Group();
  const tex = canvas(256, 512, (x, w, h) => { x.fillStyle = '#8f1b1b'; x.fillRect(0, 0, w, h); x.fillStyle = '#5d0f0f'; x.fillRect(0, h - 70, w, 70);
    x.fillStyle = '#f2b632'; x.beginPath(); x.ellipse(w / 2, h * 0.5, 48, 54, 0, 0, 6.3); x.fill();
    for (const [dx, dy] of [[-56, -64], [-20, -92], [20, -92], [56, -64]]) { x.beginPath(); x.ellipse(w / 2 + dx, h * 0.5 + dy, 20, 24, 0, 0, 6.3); x.fill(); } });
  const cloth = mesh(new THREE.PlaneGeometry(0.8, 1.6, 1, 8), new THREE.MeshStandardMaterial({map: tex, side: THREE.DoubleSide, roughness: 0.9})); cloth.position.set(0.42, 2.2, 0); g.add(cloth);
  const pole = mesh(new THREE.CylinderGeometry(0.035, 0.04, 3.2, 8), wood('#4a3020')); pole.position.y = 1.6; g.add(pole);
  return g; }
put(catBanner(), -5.6, 0, -14.4, 0.15); put(catBanner(), 1.6, 0, -13.2, -0.4);
put(crate(0.55), -0.6, 0, -12.6, 0.4); put(crate(0.45), -0.55, 0.55, -12.6, 0.9); put(barrel(), 2.3, 0, -12.2);
for (const [x, z] of [[-6.2, -13.9], [0.6, -11.9]]) put(torch(1.7), x, 0, z);
put(spearRack(), -0.9, 0, -14.6, 0.1);
put(ladder(), -4.0, 0, -3.9, 0);

// ------------------------------------------------------------------ the FINAL fake map (Kaanta reads it) and the dropped badge
const FINALTEX = canvas(1024, 760, (x, w, h) => drawMap(x, w, h, {erase: 1, newX: 1, path: 1, seal: true}));
fakeSheet.visible = false;
const mapG = new THREE.Group(); stage.add(mapG);
const mapSheet = mesh(new THREE.PlaneGeometry(0.8, 0.6), sheetMat(FINALTEX)); mapSheet.material.side = THREE.DoubleSide; mapSheet.castShadow = false; mapSheet.position.set(0, 1.15, 0.42); mapG.add(mapSheet);
for (const s of [-1, 1]) { const r = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.66, 10), S.mat('#e6d2a0', {rough: 0.9})); r.position.set(s * 0.41, 1.15, 0.42); mapG.add(r); }
const BADGETEX = canvas(256, 256, (x) => { x.fillStyle = '#0E0A08'; x.beginPath(); x.arc(128, 128, 124, 0, 6.3); x.fill(); x.fillStyle = '#F2B632'; x.beginPath(); x.arc(128, 128, 104, 0, 6.3); x.fill();
  x.strokeStyle = '#8a5a12'; x.lineWidth = 8; x.beginPath(); x.arc(128, 128, 86, 0, 6.3); x.stroke();
  x.fillStyle = '#0E0A08'; x.beginPath(); x.arc(128, 128, 40, 0, 6.3); x.fill(); });
const badge = new THREE.Group(); stage.add(badge);
const badgeFace = new THREE.Mesh(new THREE.CircleGeometry(0.075, 32), new THREE.MeshBasicMaterial({map: BADGETEX, side: THREE.DoubleSide, fog: false})); badge.add(badgeFace);
const badgeRim = S.inked(new THREE.TorusGeometry(0.075, 0.008, 8, 32), S.flatMaterial('#c98f1a', {lit: 0.5, glow: 0.7}), 0.004); badge.add(badgeRim);

// ------------------------------------------------------------------ characters for Day 12
const kaanta = new S.Stickman({skin: '#f08a2c', coat: '#9ea7b4', collar: '#f2b632', stripes: '#8a93a0', glove: '#f08a2c', boot: '#f08a2c', hat: 'hardhat', hatColor: '#c9ced6', seed: 7, scale: 1.1, lag: {head: 0.07, hands: 0.04}});
catEars(kaanta, '#f08a2c'); plume(kaanta); extras(kaanta, 'cat');
const catA = new S.Stickman({skin: '#5b5560', coat: '#6b2f2f', collar: '#3a1a1a', glove: '#5b5560', boot: '#3a1a1a', seed: 41, scale: 0.95});
const catB = new S.Stickman({skin: '#d9d2c4', coat: '#6b2f2f', collar: '#3a1a1a', glove: '#d9d2c4', boot: '#3a1a1a', seed: 43, scale: 0.92});
catEars(catA, '#5b5560'); extras(catA, 'cat'); catEars(catB, '#d9d2c4'); extras(catB, 'cat');
const spA = spear(1.9), spB = spear(1.9); stage.add(spA, spB);

const HEROES = [   // all four are MECH COMMANDERS now (army/roster_live.json); suits stay on until the 15 Dec attack
  {h: '@om_thavait', r: 'mc', no: 'SUIT CHECK 1/4', note: '🔥 CORE ON', coat: '#c0392b', skin: CREAM},
  {h: '@itz_drushil_fjx', r: 'mc', no: 'SUIT CHECK 2/4', note: '🪖 HELMET LOCK', coat: '#2f6fd1', skin: CREAM},
  {h: '@_.whos.r4jib', r: 'mc', no: 'TAG KING 👑 · 3/4', note: '🚀 JETS ON', coat: '#f2b632', skin: '#fff4e2', king: true},
  {h: '@stylish_abhishek09', r: 'mc', no: 'SUIT CHECK 4/4', note: '🛫 UDAAN!', coat: '#2e8b57', skin: '#e9e2d8'},
];
HEROES.forEach((d, i) => {
  d.a = new S.Stickman({skin: d.skin, coat: d.coat, collar: d.king ? '#ffffff' : '#f2b632', glove: d.skin, boot: '#5b3a26', seed: 20 + i, lag: {head: 0.06, hands: 0.035}});
  rabbitEars(d.a, {skin: d.skin, splay: 0.15 + i * 0.05}); extras(d.a, 'rabbit');
  d.kit = rankKit2(d.a, d.r);
  if (d.king) { d.crown = kingCrown(d.a); d.crown.position.y = 0.075; d.crown.scale.setScalar(0.92); }
  d.suit = mechSuit(d.a, d.r, {t0: -6, gap: 0.12});   // suits are already on
});
const all = [bunty, guardA, guardB, hood, kaanta, catA, catB, ...HEROES.map((d) => d.a)];
for (const a of all) stage.add(a.root);
netBall.position.set(NET.x + 0.1, 0.36, NET.z); netBall.scale.set(1.25, 0.5, 1.2);
netTop.position.set((NW.x0 + NW.x1) / 2, 0.04 + NW.h, NW.z);
put(barrel(), -5.45, 0, -1.05); put(crate(0.6), -7.65, 0, -0.95, 0.2); put(sandbags(), -8.75, 0, -1.3, 0.05); put(crate(0.5), -4.55, 0, -0.85, -0.3);

// ------------------------------------------------------------------ acting
const talk = (n, o = {}) => face(n, {talk: 0.65, ...o});
const yawTo = (P, W) => Math.atan2(W[0] - P[0], W[2] - P[2]);
const toLocal = (P, yaw, W, s = 1) => { const dx = W[0] - P[0], dz = W[2] - P[2]; return [(dx * Math.cos(yaw) - dz * Math.sin(yaw)) / s, W[1] / s, (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / s]; };
const wloc = (P, yaw, L) => [P[0] + L[0] * Math.cos(yaw) + L[2] * Math.sin(yaw), L[1], P[2] - L[0] * Math.sin(yaw) + L[2] * Math.cos(yaw)];
const runK = (t0, t1, from, to, fc, extra = {}, step = 0.25) => { const k = [], n = Math.max(1, Math.round((t1 - t0) / step)), yaw = Math.atan2(to[0] - from[0], to[2] - from[2]);
  for (let i = 0; i <= n; i++) { const u = i / n, o = i % 2;
    k.push([t0 + (t1 - t0) * u, pose({pos: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u], yaw, lean: [0.3, 0], hip: -0.04,
      hL: [0.3, 1.0, o ? 0.35 : -0.2], hR: [-0.3, 1.0, o ? -0.2 : 0.35], fL: [0.12, o ? 0.25 : 0, o ? -0.2 : 0.3], fR: [-0.12, o ? 0 : 0.25, o ? 0.3 : -0.2], face: fc, ...extra})]); }
  return k; };
const FLY = (P, yaw, fc, o = {}) => pose({pos: P, yaw, lean: [0.42, 0], hL: [0.34, 0.8, -0.28], hR: [-0.34, 0.8, -0.28], fL: [0.1, 0.12, -0.28], fR: [-0.1, 0.06, -0.16], head: [0, 0.2, 0], face: fc, ...o});

const BH = [-6.9, 0, -0.1];
const HD = [[-8.4, 0, -0.35], [-7.7, 0, -0.25], [-5.5, 0, -0.4], [-4.7, 0, -0.15]];
const LP = [[-8.5, 0, 1.25], [-7.55, 0, 1.4], [-6.25, 0, 1.4], [-5.3, 0, 1.25]];
const LY = LP.map((P) => yawTo(P, BH));
const HO = [[-7.25, 0, -9.0], [-6.5, 0, -9.25], [-5.6, 0, -9.3], [-4.85, 0, -9.05]];
const KP = [-2.9, 0, -12.6], HK = [-2.05, 0, -11.95], HX = [1.6, 0, -11.4], HB = [-2.4, 0, -13.35], HE = [-6.6, 0, -13.35];
const YK = yawTo(KP, [-6.0, 0, -9.2]);   // Kaanta faces the rocks (and the camera) while he reads
const HOY = HO.map((P) => yawTo(P, KP));
const BC = BH, OMC = [-7.6, 0, -0.02];

bunty.play([
  [0, pose('crouch', {pos: BH, yaw: Math.PI + 0.25, hR: [-0.32, 1.45, 0.25], hL: [0.3, 0.5, 0.15], face: face('flat', {brow: [-0.4, 0, 1]})})],
  [0.5, pose('crouch', {pos: BH, yaw: Math.PI + 0.25, hR: [-0.3, 1.5, 0.3], hL: [0.3, 0.5, 0.15], face: face('smug')})],
  [1.05, pose('crouch', {pos: BH, yaw: 0.55, hR: [-0.25, 1.4, 0.45], hL: [0.3, 0.5, 0.15], head: [0, -0.1, 0], face: talk('grin', {open: 0.7})}), 'back'],
  [2.0, pose('idle', {pos: BH, yaw: 0.25, hR: [-0.3, 1.55, -0.25], face: talk('grin')}), 'back'],
  [3.0, pose('akimbo', {pos: BH, yaw: 0.05, face: face('smug')}), 'back'],
  [5.0, pose({pos: BH, yaw: 0.05, hR: [-0.38, 1.35, 0.35], hL: [0.21, 0.86, 0.02], face: talk('grin')}), 'back'],
  [6.6, pose('thumbs', {pos: BH, yaw: 0.05, face: face('grin')}), 'back'],
  [14.2, pose('akimbo', {pos: BH, yaw: 0.05, face: face('grin')})],
  [14.6, pose('cheer', {pos: BH, yaw: Math.PI - 0.3, head: [0, -0.35, 0], face: face('happy')}), 'back'],
  [17.0, pose('idle', {pos: BH, yaw: Math.PI - 0.3, face: face('worried')})],
  [T.whipC + 0.05, pose({pos: BC, yaw: 0.0, hR: [-0.05, 1.72, 0.42], hL: [0.25, 1.0, 0.25], head: [0, 0.05, 0], face: face('shock')})],
  [T.whipC + 0.45, pose({pos: BC, yaw: 0.0, hR: [-0.05, 1.76, 0.4], hL: [0.25, 1.05, 0.25], head: [0, 0.08, 0], squash: 1.05, face: face('shock')}), 'back'],
  [V.B2 + 0.3, pose({pos: BC, yaw: 0.0, hR: [-0.05, 1.74, 0.42], hL: [0.25, 1.0, 0.25], face: talk('angry', {open: 0.6})})],
  [V.B2 + 1.6, pose({pos: BC, yaw: 0.0, hR: [-0.08, 1.7, 0.42], hL: [0.25, 1.0, 0.25], face: talk('angry')})],
  [DUR, pose({pos: BC, yaw: 0.0, hR: [-0.08, 1.7, 0.42], hL: [0.25, 1.0, 0.25], face: face('worried')})],
]);
const GA = [-3.6, 0, 1.6], GB = [-9.6, 0, 1.4];
guardA.play([[0, pose('idle', {pos: GA, yaw: -1.2, face: face('worried')})], [T.lift + 0.1, pose('shock', {pos: GA, yaw: -1.4}), 'back'],
  [14.6, pose('cheer', {pos: GA, yaw: -2.4}), 'back'], [DUR, pose('idle', {pos: GA, yaw: -2.3, face: face('grin')})]]);
guardB.play([[0, pose('idle', {pos: GB, yaw: 1.3, face: face('flat')})], [T.core + 0.1, pose('shock', {pos: GB, yaw: 1.2}), 'back'],
  [14.6, pose('cheer', {pos: GB, yaw: 2.4}), 'back'], [DUR, pose('idle', {pos: GB, yaw: 2.3, face: face('grin')})]]);

// heroes: hide -> step out -> one close shot each -> fly over the wall -> hide behind the rocks
const shotKeys = (i) => {
  const P = LP[i], y = LY[i];
  if (i === 0) return [[T.core - 0.5, pose('akimbo', {pos: P, yaw: y, face: face('smug')})],
    [T.core - 0.12, pose({pos: P, yaw: y, hR: [-0.02, 1.2, 0.22], hL: [0.21, 0.86, 0.02], lean: [-0.1, 0], face: face('angry')}), 'in'],
    [T.core + 0.25, pose({pos: P, yaw: y, hR: [-0.3, 1.0, 0.25], hL: [0.21, 0.86, 0.02], lean: [-0.15, 0], squash: 1.06, face: face('grin', {open: 0.8})}), 'back'],
    [9.4, pose('akimbo', {pos: P, yaw: y, face: face('grin')}), 'back']];
  if (i === 1) return [[T.helm - 0.55, pose({pos: P, yaw: y, hL: [0.28, 1.75, 0.05], hR: [-0.28, 1.75, 0.05], face: face('flat')})],
    [T.helm - 0.25, pose({pos: P, yaw: y, hL: [0.28, 1.95, 0.05], hR: [-0.28, 1.95, 0.05], squash: 1.04, face: face('ooh')}), 'out'],
    [T.helm, pose({pos: P, yaw: y, hL: [0.27, 1.78, 0.06], hR: [-0.27, 1.78, 0.06], squash: 0.94, face: face('angry')}), 'in'],
    [T.helm + 0.45, pose('thumbs', {pos: P, yaw: y, face: face('grin')}), 'back'], [11.1, pose('akimbo', {pos: P, yaw: y, face: face('grin')}), 'back']];
  if (i === 2) return [[T.jets - 0.4, pose({pos: P, yaw: y, hL: [0.3, 0.95, 0.2], hR: [-0.3, 0.95, 0.2], face: face('smug')})],
    [T.jets, pose('crouch', {pos: P, yaw: y, squash: 0.86, face: face('angry')}), 'in'],
    [T.jets + 0.35, pose({pos: [P[0], 0.22, P[2]], yaw: y, hL: [0.4, 0.9, -0.1], hR: [-0.4, 0.9, -0.1], squash: 1.08, face: face('grin', {open: 0.8})}), 'out'],
    [T.jets + 1.15, pose({pos: [P[0], 0.28, P[2]], yaw: y, hL: [0.4, 0.95, -0.1], hR: [-0.4, 0.95, -0.1], face: face('grin')})],
    [T.jets + 1.45, pose('akimbo', {pos: P, yaw: y, squash: 0.92, face: face('grin')}), 'in']];
  return [[T.lift - 0.35, pose('crouch', {pos: P, yaw: y, squash: 0.85, face: face('angry')}), 'in'],
    [T.lift + 0.25, pose('cheer', {pos: [P[0], 0.35, P[2]], yaw: y, squash: 1.12, face: face('grin', {open: 0.9})}), 'out'],
    [14.35, pose('cheer', {pos: [P[0], 1.25, P[2]], yaw: y, face: face('grin', {open: 0.9})})]];
};
HEROES.forEach((d, i) => {
  const H = HD[i], P = LP[i], O = HO[i], y = LY[i];
  const up = i === 3 ? 1.25 : 0;
  d.a.play([
    [0, pose('crouch', {pos: H, yaw: Math.PI + (i - 1.5) * 0.12, head: [0, 0.15, 0], face: face('shock')})],
    [1.1, pose('crouch', {pos: H, yaw: Math.PI + (i - 1.5) * 0.12, head: [0, 0.1, 0], face: face('flat')})],
    [T.out, pose('idle', {pos: H, yaw: yawTo(H, P), face: face('neutral')}), 'back'],
    ...runK(T.out + 0.1, T.out + 0.9, H, P, face('grin')),
    [T.out + 1.25, pose(i % 2 ? 'akimbo' : 'idle', {pos: P, yaw: y, face: face(i % 2 ? 'smug' : 'happy')}), 'back'],
    [5.2, pose('idle', {pos: P, yaw: y, head: [0, -0.1, 0], face: face('grin')})],
    [6.0, pose('thumbs', {pos: P, yaw: y, face: face('grin')}), 'back'],
    [7.2, pose('akimbo', {pos: P, yaw: y, face: face('happy')}), 'back'],
    ...shotKeys(i),
    ...(i === 3 ? [] : [[14.1, pose('crouch', {pos: P, yaw: y, squash: 0.88, face: face('angry')}), 'in']]),
    [T.fly + 0.3, FLY([P[0], 1.4 + up * 0.5, P[2] - 0.4], Math.PI, face('grin', {open: 0.8})), 'out'],
    [T.fly + 0.85, FLY([P[0] + 0.2, 3.7, -2.0], Math.PI, face('grin'))],
    [T.wallx, FLY([(P[0] + O[0]) / 2, 4.2, -5.2], Math.PI, face('angry'))],
    [T.land - 0.35, FLY([O[0], 1.3, O[2] + 0.6], Math.PI, face('angry'), {lean: [0.1, 0]})],
    [T.land, pose('crouch', {pos: O, yaw: HOY[i], squash: 0.82, face: face('angry')}), 'in'],
    [T.land + 0.4, pose('crouch', {pos: O, yaw: HOY[i], head: [0, 0.2, 0], face: face('flat')}), 'back'],
    [T.give + 0.1 + i * 0.05, pose('crouch', {pos: O, yaw: HOY[i], head: [0, 0.25, 0], face: face('ooh')}), 'back'],
    [T.laugh + 0.2, pose('crouch', {pos: O, yaw: HOY[i], head: [0, 0.2, 0], face: face('angry')}), 'back'],
    [T.drop + 0.1 + i * 0.04, pose('crouch', {pos: O, yaw: HOY[i], head: [0, 0.3, 0], squash: 0.94, face: face('shock')}), 'back'],
    ...(i === 0 ? [[T.whipC, pose('crouch', {pos: O, yaw: HOY[i], face: face('shock')})],
      [T.whipC + 0.02, pose({pos: OMC, yaw: 0.45, hL: [0.25, 1.0, 0.2], hR: [-0.2, 1.05, 0.3], head: [0, 0.1, 0], face: face('shock')})],
      [DUR, pose({pos: OMC, yaw: 0.45, hL: [0.25, 1.0, 0.2], hR: [-0.2, 1.05, 0.3], head: [0, 0.1, 0], face: face('worried')})]]
      : [[DUR, pose('crouch', {pos: O, yaw: HOY[i], face: face('worried')})]]),
  ]);
  d.suit.jetAt = i === 2 ? [[T.jets, T.jets + 1.4], [T.fly - 0.05, T.land]] : i === 3 ? [[T.lift - 0.05, T.land]] : [[T.fly - 0.05, T.land]];
});

// the hood: over the wall at the start, then hands the map to Kaanta, then leaves (and drops the badge)
const HC = [-4.0, 1.25, -4.2], HT = [-3.9, 2.9, -4.6];
const giveL = toLocal(HK, yawTo(HK, KP), wloc(KP, yawTo(KP, HK), [0, 1.15, 0.45]));
hood.play([
  [0, pose({pos: HC, yaw: Math.PI, hL: [0.22, 1.85, 0.25], hR: [-0.22, 1.5, 0.25], fL: [0.12, 0.35, 0.15], face: face('flat')})],
  [0.25, pose({pos: [-3.95, 1.9, -4.35], yaw: Math.PI, hL: [0.22, 1.5, 0.25], hR: [-0.22, 1.85, 0.25], fR: [-0.12, 0.35, 0.15], face: face('flat')})],
  [0.55, pose('crouch', {pos: HT, yaw: Math.PI + 0.3, squash: 0.86, face: face('flat')}), 'out'],
  [T.leap, pose('crouch', {pos: HT, yaw: Math.PI + 0.3, squash: 0.84, face: face('flat')})],
  [T.leap + 0.25, pose({pos: [-3.85, 3.4, -5.1], yaw: Math.PI, lean: [0.3, 0], hL: [0.3, 1.4, 0.3], hR: [-0.3, 1.2, 0.3], fL: [0.12, 0.4, 0.2], fR: [-0.12, 0.3, -0.2], squash: 1.1, face: face('flat')}), 'out'],
  [T.leap + 0.7, pose('crouch', {pos: [-3.8, 0, -6.0], yaw: Math.PI, squash: 0.82, face: face('flat')}), 'in'],
  [17.8, pose('crouch', {pos: [-3.8, 0, -6.0], yaw: Math.PI, face: face('flat')})],
  ...runK(17.85, T.arrive, HX, HK, face('flat')),
  [T.arrive + 0.3, pose('idle', {pos: HK, yaw: yawTo(HK, KP), face: face('flat')}), 'back'],
  [T.give - 0.3, pose({pos: HK, yaw: yawTo(HK, KP), hR: [-0.2, 1.05, 0.3], face: face('flat')})],
  [T.give, pose({pos: HK, yaw: yawTo(HK, KP), hR: giveL, lean: [0.12, 0], face: face('flat')}), 'out'],
  [T.give + 0.5, pose('idle', {pos: HK, yaw: yawTo(HK, KP), face: face('flat')}), 'back'],
  [T.leave - 0.1, pose('idle', {pos: HK, yaw: yawTo(HK, KP), face: face('flat')})],
  [T.leave + 0.1, pose('idle', {pos: HK, yaw: yawTo(HK, HB), face: face('flat')}), 'back'],
  ...runK(T.leave + 0.15, T.leave + 0.5, HK, HB, face('flat'), {}, 0.175),
  ...runK(T.leave + 0.6, T.leave + 1.6, HB, HE, face('flat')),
  [DUR, pose('idle', {pos: HE, yaw: -Math.PI / 2, face: face('flat')})],
]);
const hoodEyes = hood.head.children.filter((c) => c.material && c.material.color && c.material.color.r > 2);
hoodEyes.forEach((e) => { e.position.z = 0.335; e.position.y = 0.04; e.scale.setScalar(1.7); });

// Kaanta: waits by the fire, takes the map, reads it, sees his own seal and laughs
const KH = yawTo(KP, HK);
const READ = (fc, o = {}) => pose({pos: KP, yaw: YK, hL: [0.38, 1.15, 0.42], hR: [-0.38, 1.15, 0.42], head: [0, -0.05, 0], face: fc, ...o});
const laughK = []; for (let k = 0; k < 8; k++) laughK.push([T.laugh + k * 0.16, READ(face('happy', {open: 0.9, talk: 0.4}), {squash: k % 2 ? 0.95 : 1.05, head: [0, k % 2 ? -0.32 : -0.24, 0], lean: [-0.12, 0]}), 'inOut']);
kaanta.play([
  [0, pose('akimbo', {pos: KP, yaw: KH, face: face('smug')})],
  [T.arrive, pose('akimbo', {pos: KP, yaw: KH, face: face('smug')})],
  [T.arrive + 0.4, pose({pos: KP, yaw: KH, hR: [-0.3, 1.2, 0.3], hL: [0.21, 0.86, 0.02], face: face('grin')}), 'back'],
  [T.give, pose({pos: KP, yaw: KH, hR: [-0.02, 1.15, 0.45], hL: [0.21, 0.86, 0.02], face: face('grin')}), 'out'],
  [T.give + 0.45, pose({pos: KP, yaw: KH, hR: [-0.25, 1.1, 0.3], hL: [0.21, 0.86, 0.02], face: face('smug')}), 'back'],
  [T.unroll - 0.1, pose({pos: KP, yaw: YK, hL: [0.05, 1.15, 0.42], hR: [-0.05, 1.15, 0.42], face: face('smug')}), 'inOut'],
  [T.unroll + 0.35, READ(face('ooh')), 'back'],
  [V.K1, READ(talk('smug'))],
  [V.K1 + 1.5, READ(talk('grin'), {head: [0, 0.05, 0]})],
  [V.K1 + 3.0, READ(face('smug'))],
  [T.seal, READ(face('ooh'), {head: [0, 0.12, 0]}), 'back'],
  ...laughK,
  [T.laugh + 1.45, READ(face('grin')), 'back'],
  [DUR, READ(face('smug'))],
]);
const CA = [-1.1, 0, -13.7], CB = [-4.0, 0, -14.35];
catA.play([[0, pose('idle', {pos: CA, yaw: -0.6, hR: [-0.25, 1.0, 0.15], face: face('flat')})], [T.laugh + 0.1, pose('idle', {pos: CA, yaw: -0.4, hR: [-0.25, 1.0, 0.15], squash: 1.04, face: face('happy', {open: 0.8})}), 'back'],
  [DUR, pose('idle', {pos: CA, yaw: -0.4, hR: [-0.25, 1.0, 0.15], face: face('grin')})]]);
catB.play([[0, pose('idle', {pos: CB, yaw: 0.5, hR: [-0.25, 1.0, 0.15], face: face('smug')})], [T.laugh + 0.2, pose('idle', {pos: CB, yaw: 0.3, hR: [-0.25, 1.0, 0.15], squash: 1.04, face: face('happy', {open: 0.8})}), 'back'],
  [DUR, pose('idle', {pos: CB, yaw: 0.3, hR: [-0.25, 1.0, 0.15], face: face('grin')})]]);

// ------------------------------------------------------------------ per-frame state (pure function of t)
const BG = [-4.45, 0.03, -13.35];
const helmPiece = (d) => d.suit.pieces[5].obj;
stage.onUpdate((t) => {
  for (const a of all) a.update(t);
  for (const d of HEROES) d.suit.update(t);
  hood.root.visible = t < T.leap + 0.75 || (t > 17.8 && t < T.leave + 1.75); hBlade.visible = false;
  // om's chest core flares; drushil's helmet lifts and snaps shut
  { const c = HEROES[0].suit.core; c.material.color.multiplyScalar(1 + 1.6 * S.pulse(t, T.core, 4) + 0.5 * S.clamp((t - T.core) / 0.2) * S.clamp((9.6 - t) / 0.5)); }
  { const h = helmPiece(HEROES[1]), u = S.clamp((t - (T.helm - 0.5)) / 0.25), dn = S.ease.in(S.clamp((t - (T.helm - 0.15)) / 0.15)); h.position.y = 0.02 + 0.13 * S.ease.out(u) * (1 - dn) + 0.015 * S.ring(t, T.helm, 3, 9); }
  // the scroll: hood carries it, gives it to Kaanta, Kaanta opens it into the map
  scrollRoll.visible = hood.root.visible && t < T.give + 0.12 || (t >= T.give + 0.12 && t < T.unroll);
  if (t < T.give + 0.12) { scrollRoll.position.copy(hood.handR); scrollRoll.rotation.set(0, hood.root.rotation.y, 0.3); }
  else { scrollRoll.position.copy(kaanta.handR); scrollRoll.rotation.set(0, kaanta.root.rotation.y, 0.2); }
  mapG.visible = t >= T.unroll; mapG.position.set(KP[0], 0, KP[2]); mapG.rotation.y = YK; mapG.scale.setScalar(1.1);
  mapSheet.scale.x = Math.max(0.05, S.ease.out(S.clamp((t - T.unroll) / 0.35)));
  mapG.children[1].position.x = -0.41 * mapSheet.scale.x; mapG.children[2].position.x = 0.41 * mapSheet.scale.x;
  mapG.position.y = 0.04 * Math.max(0, Math.sin((t - T.laugh) * 19.6)) * (t > T.laugh && t < T.laugh + 1.3 ? 1 : 0);
  // the badge: falls from the hood's cloak, rings on the ground, glints; later it is in Bunty's hand
  if (t < T.drop) badge.visible = false;
  else if (t < T.whipC) { badge.visible = true; const a = t - T.drop, y = Math.max(BG[1], 1.0 - 4.9 * a * a), land = a > 0.45;
    badge.position.set(BG[0], land ? BG[1] + 0.03 * Math.max(0, S.ring(t, T.clink, 3, 14)) : y, BG[2]);
    badge.rotation.set(land ? -Math.PI / 2 : -Math.PI / 2 + 3 * (0.45 - a) * 4, 0.4, land ? 0.3 * S.ring(t, T.clink, 2, 9) : a * 9); }
  else { badge.visible = true; badge.position.copy(bunty.handR); badge.position.y += 0.07; badge.position.z += 0.04; badge.rotation.set(0.05, 0, 0.12 * Math.sin(t * 3)); }
  const gl = 1 + 2.2 * S.pulse(t, T.glint, 4) + 1.2 * S.pulse(t, V.B2 + 0.2, 4); badgeFace.material.color.setRGB(gl, gl, gl);
  // spears for the cat guards
  holdBlade(spA, catA, 'R', 1.6); holdBlade(spB, catB, 'R', 1.6);
  bunty.cape.rotation.x = -0.12 - 0.08 * Math.abs(Math.sin(t * 2.1));
  hood.cape.rotation.x = -0.15 - (t > T.leap && t < T.leap + 0.75 ? 0.35 : t > 17.85 && t < T.arrive || t > T.leave ? 0.25 + 0.08 * Math.sin(t * 13) : 0.06 * Math.abs(Math.sin(t * 3)));
  for (const a of [bunty, guardA, guardB, ...HEROES.map((d) => d.a)]) if (a.ears) a.ears.forEach((e, k) => { e.rotation.x = -0.12 + 0.05 * Math.sin(t * 2 + k + a.seed) + 0.25 * S.ring(t, T.land, 3, 4) + 0.3 * S.ring(t, T.drop + 0.1, 3, 4); });
  flames.forEach((f, i) => { const s = 1 + 0.18 * Math.sin(t * 17 + i * 2.1) + 0.1 * Math.sin(t * 29 + i); f.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); });
  const g = 1 + 1.4 * S.pulse(t, T.leave, 5); hoodEyes.forEach((e) => e.material.color.setRGB(2.4 * g, 2.4 * g, 2.2 * g));
});
stage.probe([...bunty.probes, ...hood.probes, ...kaanta.probes, ...HEROES.flatMap((d) => d.a.probes), scrollRoll, badge]);

// ------------------------------------------------------------------ effects
const fx = new S.FX(stage);
fx.dust(0.55, [HT[0], 2.92, HT[2]], {n: 6, speed: 0.6, size: 0.05, color: '#c9ad85'});
fx.sparks(T.core, wloc(LP[0], LY[0], [0, 1.28, 0.25]), {n: 14, speed: 0.9, color: [3, 1.0, 0.8], gravity: 0.5}).ring(T.core, wloc(LP[0], LY[0], [0, 1.28, 0.3]), {r1: 0.35});
fx.sparks(T.helm, [LP[1][0], 1.95, LP[1][2]], {n: 14, speed: 1.0, color: [3, 2.6, 1.6], gravity: 1});
fx.dust(T.jets, [LP[2][0], 0.05, LP[2][2]], {n: 10, speed: 1.3, size: 0.1, color: '#c9ad85'}).ring(T.jets, [LP[2][0], 0.02, LP[2][2]], {r1: 0.9});
fx.dust(T.lift, [LP[3][0], 0.05, LP[3][2]], {n: 12, speed: 1.4, size: 0.12, color: '#c9ad85'}).ring(T.lift, [LP[3][0], 0.02, LP[3][2]], {r1: 1.1});
for (let i = 0; i < 3; i++) fx.dust(T.fly, [LP[i][0], 0.05, LP[i][2]], {n: 8, speed: 1.2, size: 0.1, seed: 80 + i, color: '#c9ad85'});
HEROES.forEach((d, i) => fx.dust(T.land, [HO[i][0], 0.05, HO[i][2]], {n: 8, speed: 1.1, size: 0.1, seed: 70 + i, color: '#a8986a'}).ring(T.land, [HO[i][0], 0.02, HO[i][2]], {r1: 0.7}));
fx.sparks(T.clink, [BG[0], 0.05, BG[2]], {n: 6, speed: 0.5, color: [3, 2.4, 1.2], gravity: 1}).ring(T.clink, [BG[0], 0.04, BG[2]], {r1: 0.22});
stage.lookAt = (t, look) => {
  look.flash = 0.25 * S.pulse(t, T.core, 10) + 0.2 * S.pulse(t, T.helm, 12) + 0.25 * S.pulse(t, T.lift, 10) + 0.2 * S.pulse(t, T.land, 12) + 0.15 * S.pulse(t, T.seal, 10) + 0.25 * S.pulse(t, T.glint, 9);
  look.saturation = 1.14 - 0.12 * S.clamp((t - 17.6) / 0.8) + 0.12 * S.clamp((t - T.whipC) / 0.3);
};

// ------------------------------------------------------------------ camera
const K = (x, y, z) => [x, y, z];
const W = (P, y, L) => wloc(P, y, L);
const keys = [
  [0.0, {pos: K(-3.5, 1.2, -1.6), look: K(-4.0, 2.4, -4.4), fov: 50, roll: -3}],
  [0.6, {pos: K(-3.6, 1.4, -1.85), look: K(-3.9, 2.85, -4.6), fov: 48, roll: 2}, 'out'],
  [0.95, {pos: K(-3.65, 1.45, -1.9), look: K(-3.9, 2.9, -4.7), fov: 47, roll: 1}],
  [1.3, {pos: K(-6.3, 1.75, 1.5), look: K(-6.9, 1.6, -0.1), fov: 44, roll: -2}, 'inOut5'],
  [2.25, {pos: K(-6.2, 1.8, 1.7), look: K(-6.9, 1.6, -0.1), fov: 43, roll: 1}],
  [2.6, {pos: K(-2.6, 2.6, 4.2), look: K(-6.9, 0.9, 0.5), fov: 46, roll: -1}, 'inOut5'],
  [7.25, {pos: K(-2.9, 2.45, 4.6), look: K(-6.9, 0.95, 0.5), fov: 46, roll: 1}, 'linear'],
  [7.6, {pos: W(LP[0], LY[0], [0.3, 1.35, 1.7]), look: W(LP[0], LY[0], [0, 1.25, 0]), fov: 34, roll: -2}, 'inOut5'],
  [9.25, {pos: W(LP[0], LY[0], [0.2, 1.32, 1.5]), look: W(LP[0], LY[0], [0, 1.26, 0]), fov: 32, roll: 1}],
  [9.55, {pos: W(LP[1], LY[1], [-0.35, 1.95, 1.6]), look: W(LP[1], LY[1], [0, 1.72, 0]), fov: 34, roll: 2}, 'inOut5'],
  [11.0, {pos: W(LP[1], LY[1], [-0.25, 1.95, 1.45]), look: W(LP[1], LY[1], [0, 1.74, 0]), fov: 32, roll: -1}],
  [11.3, {pos: W(LP[2], LY[2], [0.6, 1.25, -1.9]), look: W(LP[2], LY[2], [0, 1.05, 0]), fov: 40, roll: -2}, 'inOut5'],
  [12.75, {pos: W(LP[2], LY[2], [0.45, 1.2, -1.75]), look: W(LP[2], LY[2], [0, 1.08, 0]), fov: 38, roll: 1}],
  [13.05, {pos: W(LP[3], LY[3], [0.55, 0.35, 1.5]), look: W(LP[3], LY[3], [0, 1.45, 0]), fov: 46, roll: 2}, 'inOut5'],
  [14.3, {pos: W(LP[3], LY[3], [0.6, 0.45, 1.65]), look: W(LP[3], LY[3], [0, 2.4, 0]), fov: 48, roll: -1}],
  [14.6, {pos: K(-3.2, 0.9, 3.8), look: K(-6.8, 2.4, -1.5), fov: 52, roll: 1}, 'inOut5'],
  [15.85, {pos: K(-3.5, 1.1, 3.4), look: K(-6.6, 4.0, -4.5), fov: 50, roll: -1}, 'inOut'],
  [16.2, {pos: K(-3.1, 1.5, -6.8), look: K(-6.0, 1.0, -9.0), fov: 48, roll: 2}, 'inOut5'],
  [17.6, {pos: K(-3.3, 1.4, -7.0), look: K(-6.0, 0.8, -9.2), fov: 46, roll: -1}],
  [17.95, {pos: K(-7.7, 2.15, -7.4), look: K(-2.6, 1.0, -12.2), fov: 40, roll: 1}, 'inOut5'],
  [21.9, {pos: K(-7.2, 2.0, -8.0), look: K(-2.5, 1.1, -12.3), fov: 36, roll: -1}, 'linear'],
  [22.25, {pos: W(KP, YK, [0.45, 2.05, 2.6]), look: W(KP, YK, [0, 1.55, 0.2]), fov: 36, roll: -2}, 'inOut5'],
  [25.2, {pos: W(KP, YK, [0.35, 2.0, 2.3]), look: W(KP, YK, [0, 1.55, 0.2]), fov: 34, roll: 1}],
  [25.55, {pos: W(KP, YK, [-0.25, 1.5, 1.15]), look: W(KP, YK, [-0.33, 1.49, 0.46]), fov: 32, roll: -1}, 'inOut5'],
  [26.6, {pos: W(KP, YK, [-0.22, 1.5, 1.05]), look: W(KP, YK, [-0.33, 1.49, 0.46]), fov: 30, roll: 1}],
  [26.95, {pos: W(KP, YK, [0.45, 2.15, 2.0]), look: W(KP, YK, [0, 1.9, 0]), fov: 34, roll: -2}, 'inOut5'],
  [27.95, {pos: W(KP, YK, [0.55, 2.1, 2.2]), look: W(KP, YK, [0, 1.9, 0]), fov: 35, roll: 1}],
  [28.3, {pos: K(-3.2, 1.1, -10.9), look: K(-3.0, 0.85, -13.3), fov: 46, roll: -1}, 'inOut5'],
  [28.6, {pos: K(-3.6, 1.0, -11.1), look: K(-4.0, 0.75, -13.35), fov: 45, roll: 0}],
  [29.25, {pos: K(-4.15, 0.42, -12.45), look: K(-4.45, 0.06, -13.35), fov: 32, roll: 2}, 'inOut'],
  [30.0, {pos: K(-4.25, 0.34, -12.65), look: K(-4.45, 0.05, -13.35), fov: 28, roll: -1}],
  [30.35, {pos: K(-6.7, 1.8, 1.8), look: K(-6.95, 1.72, -0.1), fov: 40, roll: 2}, 'inOut5'],
  [T.end, {pos: K(-6.55, 1.75, 2.3), look: K(-7.05, 1.55, -0.1), fov: 44, roll: -1}],
  [DUR, {pos: K(-6.45, 1.7, 2.7), look: K(-7.1, 1.45, -0.1), fov: 46, roll: 0}],
];
stage.director = new S.Director(keys);
stage.director.shake(0.55, 0.03); stage.director.shake(T.core, 0.03); stage.director.shake(T.helm, 0.04); stage.director.shake(T.jets, 0.04); stage.director.shake(T.lift, 0.05);
stage.director.shake(T.land, 0.05); stage.director.shake(T.clink, 0.02); stage.director.shake(T.laugh, 0.02);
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
#vr .v.l{font-size:72px}
#vr .who span{font-size:58px;border-color:#4FE3FF}
#vr .who span.late{font-size:46px;line-height:1.15;border-color:#FF8A3D;text-align:center}
#end .v{background:#FFD86A}
#end .v.j{background:#C79BFF}`;
const ov = stage.overlay;
ov.insertAdjacentHTML('beforeend', `
<div id="ttl"><div class="a">AKHIRI JUNG · DAY 12 · PEECHHA</div><div class="b">JAANE DO...</div></div>
<div id="vr"><div class="a">KAL KA VOTE</div><div class="row"><div class="v">⚔️ PAKDO 1</div><div class="v l">👀 JAANE DO 0</div></div>
<div class="who"><span id="vw1">@itz_drushil_fjx ✓</span><span id="vw2" class="late">PAR BUNTY PEHLE HI BOL CHUKA THA:<br>👀 JAANE DO</span></div></div>
<div id="hc"><div class="s1"></div><div class="s2"></div><div class="no" id="hno"></div><div class="nm" id="hnm"></div><div class="tt" id="htt"></div><div class="st"><span id="hst"></span></div></div>
<div id="end"><div class="a">COMMENT KARO 👇</div><div class="row"><div class="v">🔍 PATA KARO</div><div class="or">ya</div><div class="v j">🤫 CHUP RAHO</div></div>
<div class="q">Badge kiska hai, pata karein?<br>ya 15 Dec tak chup?</div></div>
<div id="tagask">TAG karo, agli entry<br>tumhare <em>DOST</em> ki ho sakti hai</div>
<div id="days"><span>⚔️ 15 DEC · 2 DIN BAAKI</span></div>
<div class="wm">akhiri_jung</div>`);
const $ = (id) => document.getElementById(id);
export const CAPS = [
  {t: 0.0, end: 1.0, text: 'Jaane do...', hi: ['Jaane']},
  {t: 1.0, end: 2.2, text: 'par PEECHHA karo!', hi: ['PEECHHA']},
  {t: 2.3, end: 3.15, text: 'Ek VOTE aaya...', hi: ['VOTE']},
  {t: 3.15, end: 4.35, text: 'PAKDO!', hi: true},
  {t: 4.4, end: 5.55, text: 'Par Bunty pehle hi'},
  {t: 5.55, end: 6.3, text: 'bol chuka tha...'},
  {t: 6.3, end: 7.25, text: 'JAANE DO.', hi: true},
  {t: 7.7, end: 9.2, text: 'CORE ON!', hi: true},
  {t: 9.45, end: 11.0, text: 'HELMET LOCK!', hi: true},
  {t: 11.2, end: 12.75, text: 'JETS...', hi: true},
  {t: 12.95, end: 14.3, text: 'UDO!', hi: true},
  {t: 14.9, end: 15.6, text: 'Chaar MECH', hi: ['MECH']},
  {t: 15.6, end: 16.1, text: 'COMMANDER...', hi: true},
  {t: 16.1, end: 16.95, text: 'chupchaap'},
  {t: 16.95, end: 17.7, text: 'uske PEECHHE', hi: ['PEECHHE']},
  {t: 17.9, end: 18.55, text: 'Woh seedha'},
  {t: 18.55, end: 19.4, text: 'JUNGLE gaya...', hi: ['JUNGLE']},
  {t: 19.4, end: 20.6, text: 'aur naqsha diya...'},
  {t: 20.6, end: 21.6, text: 'KAANTA ko.', hi: ['KAANTA']},
  {t: 22.2, end: 23.6, text: '15 December...', hi: ['15']},
  {t: 23.6, end: 24.25, text: 'darwaza'},
  {t: 24.25, end: 25.2, text: 'ANDAR se khulega', hi: ['ANDAR']},
  {t: 25.25, end: 26.0, text: 'Kaanta ne apni'},
  {t: 26.0, end: 26.8, text: 'MOHAR dekhi...', hi: ['MOHAR']},
  {t: 26.8, end: 27.7, text: 'aur HASA.', hi: ['HASA.']},
  {t: 27.75, end: 28.7, text: 'Par jaate jaate...'},
  {t: 28.7, end: 30.1, text: 'usse kuch GIRA.', hi: ['GIRA.']},
  {t: 30.5, end: 31.5, text: 'Ye BADGE...', hi: ['BADGE...']},
  {t: 31.5, end: 32.6, text: 'humari FAUJ ka hai!', hi: ['FAUJ']},
];
const caps = new S.Captions(ov, CAPS);
const ease = S.ease;
// [hero index, start, end]: each card fully on screen only while the camera holds (no whip inside a window)
const CARDS = [[0, 7.62, 9.22], [1, 9.57, 10.97], [2, 11.32, 12.72], [3, 13.07, 14.28]];
let curHero = -1;
stage.onFrame((t) => {
  for (const a of all) a.drawFace(t);
  caps.seek(t);
  const to = S.clamp((2.2 - t) / 0.2); $('ttl').style.opacity = to; $('ttl').style.transform = `scale(${1 + 0.05 * S.pulse(t, 0.55, 8)})`;
  const vu = S.clamp((t - V.N1) / 0.2) * S.clamp((7.2 - t) / 0.2); $('vr').style.opacity = vu; $('vr').style.transform = `scale(${0.85 + 0.15 * ease.back(S.clamp((t - V.N1) / 0.3))})`;
  $('vw1').style.opacity = S.clamp((t - (V.N1 + 0.9)) / 0.2); $('vw2').style.opacity = S.clamp((t - V.R2) / 0.2);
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
  const tu2 = S.clamp((t - (T.end + 1.4)) / 0.2); $('tagask').style.opacity = tu2; $('tagask').style.transform = `translateY(${(1 - ease.out(tu2)) * 40}px)`;
  const du = S.clamp((t - (T.end + 2.0)) / 0.2); $('days').style.opacity = du;
});
stage.start();
