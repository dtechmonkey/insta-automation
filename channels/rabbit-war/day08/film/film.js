// Akhiri Jung · Day 8 "NAKSHA" (9 Dec 2026). 29 s, 1080x1920, 30 fps, stickman engine.
// Story: Kaanta is in the net (Day 7). The map he dropped shows the Shield's weakest spot, the old east wall.
// Kaanta laughs: Billa already knows. Bunty calls his heroes (real followers) to the wall. Vote: DEEWAR or JAAL.
// Akhiri look carried into the engine: rabbit ears with pink insides, pink nose and blush, Bunty's goggles,
// red cape and plank armour, Kaanta orange with cat ears, silver helmet, red plume, whiskers and scar.
import * as S from 'stick';
const {THREE} = S;
const {pose, face} = S;

const DUR = 29.0;
const stage = new S.Stage({duration: DUR, fps: 30});
const rig = S.sunRig(stage, {azimuth: 228, elevation: 26, area: 15, target: [-3.5, 0, -1.2], fogDensity: 0.009});
S.sky(stage, {sunDir: rig.dir, cover: 0.45});
S.hills(stage);
stage.look.saturation = 1.18;

// ------------------------------------------------------------------ voice and beat times (from day08/audio)
export const V = {N0: 0.25, B1: 4.6, K1: 8.4, N1: 12.2, B2: 20.3, N2: 23.6};
const T = {thrash: [0.0, 0.85, 1.7], whip1: 2.35, slam: 4.95, map: 6.45, whip2: 8.0, laugh: 8.5, react: 10.6,
  sword: 12.55, whip3: 13.7, H: [14.35, 15.65, 16.95, 18.25], line: 19.25, whip4: 20.05, point: 21.6, crane: 23.3, end: 24.0};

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
wall(-11.4, -7.8, -4.6, 2.9, crackTex([1.2, 1]));
wall(-6.2, -3.4, -4.6, 2.9, crackTex([1.0, 1]));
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
const MAP = canvas(1024, 700, (x, w, h) => {
  const r = S.rng(77); x.fillStyle = '#e8d3a2'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const g = x.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 120); g.addColorStop(0, 'rgba(150,100,40,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  x.strokeStyle = 'rgba(90,60,20,.6)'; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20);
  // jungle on the left (cat camp), shield city on the right
  x.fillStyle = '#5c7a3a'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(40 + r() * 260, 60 + r() * 580, 18 + r() * 16, 0, 6.3); x.fill(); }
  x.fillStyle = '#2a2420'; x.font = '900 40px Poppins, sans-serif'; x.fillText('BILLA', 90, 360);
  for (let i = 0; i < 5; i++) { const px = 330 + i * 70, py = 350 + Math.sin(i) * 30; x.beginPath(); x.ellipse(px, py, 13, 16, 0, 0, 6.3); for (const [dx, dy] of [[-16, -20], [-5, -27], [7, -27], [17, -20]]) x.ellipse(px + dx, py + dy, 6, 7, 0, 0, 6.3); x.fillStyle = '#8a2a20'; x.fill(); }
  x.lineWidth = 12; x.strokeStyle = '#6a5a48'; x.beginPath(); x.arc(760, 350, 220, 0, 6.3); x.stroke();
  x.fillStyle = '#6a5a48'; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; x.beginPath(); x.arc(760 + Math.cos(a) * 220, 350 + Math.sin(a) * 220, 22, 0, 6.3); x.fill(); }
  x.fillStyle = '#2a2420'; x.font = '900 46px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('SHIELD CITY', 760, 362);
  // the weak east wall, marked red (the map's west side faces the jungle)
  x.lineWidth = 22; x.strokeStyle = '#d0261c'; x.beginPath(); x.arc(760, 350, 220, Math.PI * 0.82, Math.PI * 1.18); x.stroke();
  x.lineWidth = 12; x.beginPath(); x.moveTo(500, 290); x.lineTo(560, 410); x.moveTo(560, 290); x.lineTo(500, 410); x.stroke();
  x.fillStyle = '#d0261c'; x.font = '900 34px Poppins, sans-serif'; x.fillText('PURANI DEEWAR', 600, 170);
  x.beginPath(); x.moveTo(560, 190); x.lineTo(540, 260); x.lineWidth = 6; x.stroke();
});
const mapMesh = mesh(new THREE.PlaneGeometry(1.5, 1.03), new THREE.MeshStandardMaterial({map: MAP, roughness: 0.95})); mapMesh.rotation.x = -Math.PI / 2; mapMesh.position.y = 0.885; mapMesh.castShadow = false; table.add(mapMesh);
const glowMat = new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 0.35, 0.2), transparent: true, opacity: 0, fog: false, depthWrite: false});
const mapGlow = new THREE.Mesh(new THREE.RingGeometry(0.29, 0.34, 40, 1, Math.PI * 0.82, Math.PI * 0.36), glowMat); mapGlow.rotation.x = -Math.PI / 2; mapGlow.position.set(0.36, 0.89, 0); table.add(mapGlow);
for (const [x, z] of [[-0.78, -0.42], [0.82, -0.45], [0.84, 0.4]]) { const c = candle(); c.position.set(x, 0.88, z); table.add(c); }
{ const ink = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12), S.mat('#20262e')); ink.position.set(-0.75, 0.92, 0.4); table.add(ink);
  const quill = mesh(new THREE.ConeGeometry(0.025, 0.36, 6), S.mat('#f4f1ea')); quill.position.set(-0.72, 1.04, 0.4); quill.rotation.z = -0.5; table.add(quill);
  const dag = mesh(new THREE.BoxGeometry(0.32, 0.015, 0.045), S.mat('#c9ced6', {metal: 0.2, rough: 0.35})); dag.position.set(-0.2, 0.9, 0.38); dag.rotation.y = 0.5; table.add(dag);
  for (let i = 0; i < 5; i++) { const pc = mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.04, 10), S.mat(i < 3 ? '#f3dfc0' : '#2a2420')); pc.position.set(i < 3 ? 0.42 + i * 0.05 : -0.62 + (i - 3) * 0.05, 0.905, i < 3 ? -0.3 : 0.1); table.add(pc); } }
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
netBall.scale.set(1, 1.12, 1); netBall.position.y = -1.95; netG.add(netBall);
const rope = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), S.mat('#b8925b')); rope.position.y = -0.45; netG.add(rope);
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
const trapNet = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({color: '#3a2c1e', wireframe: true})); trapNet.scale.set(1.3, 0.45, 1); trapNet.position.set(-4.0, 0.22, -3.4); stage.add(trapNet);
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

const bunty = new S.Stickman({skin: CREAM, coat: '#a8743f', stripes: '#8a5a2e', collar: '#d9342b', glove: CREAM, boot: CREAM, seed: 3, lag: {head: 0.06, hands: 0.03}});
rabbitEars(bunty); goggles(bunty); cape(bunty); extras(bunty, 'rabbit');
const kaanta = new S.Stickman({skin: '#f08a2c', coat: '#9ea7b4', collar: '#f2b632', stripes: '#8a93a0', glove: '#f08a2c', boot: '#f08a2c', hat: 'hardhat', hatColor: '#c9ced6', seed: 7, lag: {head: 0.07, hands: 0.04}});
catEars(kaanta, '#f08a2c'); plume(kaanta); extras(kaanta, 'cat');
const guardA = new S.Stickman({skin: CREAM, coat: '#7c8794', collar: '#4f5966', glove: CREAM, boot: '#6b4226', seed: 11, scale: 0.92});
const guardB = new S.Stickman({skin: '#e9e2d8', coat: '#7c8794', collar: '#4f5966', glove: '#e9e2d8', boot: '#6b4226', seed: 13, scale: 0.9});
for (const g of [guardA, guardB]) { rabbitEars(g, {skin: g.opt.skin}); extras(g, 'rabbit'); }
const HEROES = [   // landing order #4 -> #1
  {h: '@om_thavait', no: 'HERO #4', tt: 'SHIELD GUARD', st: '<em>5</em> TAGS', x: -9.6, coat: '#c0392b', skin: CREAM, icon: '🛡️'},
  {h: '@stylish_abhishek09', no: 'HERO #3', tt: 'SWORD WARRIOR', st: '<em>10</em> TAGS', x: -5.5, coat: '#2e8b57', skin: '#e9e2d8', icon: '🗡️'},
  {h: '@itz_drushil_fjx', no: 'HERO #2', tt: 'SABSE PURANA SAATHI', st: '<em>10 DIN</em> SE SAATH', x: -8.4, coat: '#2f6fd1', skin: CREAM, icon: '⚡'},
  {h: '@_.whos.r4jib', no: 'HERO #1', tt: 'TAG KING', st: '<em>22</em> TAGS', x: -7.0, coat: '#f2b632', skin: '#fff4e2', icon: '👑', king: true},
];
const HZ = -2.5;
HEROES.forEach((d, i) => {
  d.a = new S.Stickman({skin: d.skin, coat: d.coat, collar: d.king ? '#ffffff' : '#f2b632', glove: d.skin, boot: '#5b3a26', seed: 20 + i, scale: d.king ? 1.18 : 1, lag: {head: 0.06, hands: 0.035}});
  rabbitEars(d.a, {skin: d.skin, splay: 0.15 + i * 0.05}); extras(d.a, 'rabbit'); if (d.king) { crown(d.a); cape(d.a, '#ffc21f'); }
  d.tag = S.label(d.h, {size: d.king ? 0.27 : 0.21, bg: d.king ? '#ffd21e' : '#ffffff', font: "800 96px 'Poppins', sans-serif"});
  d.tag.visible = false; stage.add(d.tag);
  d.sword = blade(d.king ? 0.95 : 0.7);
});
const all = [bunty, kaanta, guardA, guardB, ...HEROES.map((d) => d.a)];
for (const a of all) stage.add(a.root);
const bSword = blade(0.85), gSpearA = spear(1.9), gSpearB = spear(1.9);

// ------------------------------------------------------------------ acting
const BP = [0, 0, -0.85], BW = [-4.3, 0, -1.1];   // Bunty at the table, then at the wall
const talk = (n, o = {}) => face(n, {talk: 0.65, ...o});
bunty.play([
  [0, pose({pos: BP, yaw: 0.35, hL: [0.3, 0.92, 0.35], hR: [-0.3, 0.92, 0.35], lean: [0.2, 0], head: [0.5, 0.15, 0], face: face('angry')})],
  [2.6, pose({pos: BP, yaw: 0.0, hL: [0.3, 0.92, 0.38], hR: [-0.3, 0.92, 0.38], lean: [0.3, 0], head: [0, 0.45, 0], face: face('worried')}), 'inOut'],
  [4.5, pose({pos: BP, yaw: 0.0, hip: 0.03, squash: 1.08, hR: [-0.25, 1.55, 0.25], hL: [0.3, 0.95, 0.4], lean: [-0.06, 0], face: face('angry', {open: 0.4})}), 'out'],
  [T.slam, pose({pos: BP, yaw: 0, hip: -0.1, squash: 0.86, hR: [-0.2, 0.15, 0.62], hL: [0.3, 0.12, 0.6], lean: [0.45, 0], head: [0, 0.2, 0], face: talk('angry')}), 'in'],
  [5.25, pose({pos: BP, yaw: 0, hR: [-0.2, 0.17, 0.62], hL: [0.3, 0.15, 0.6], lean: [0.38, 0], head: [0, -0.1, 0], face: talk('angry')}), 'back'],
  [6.3, pose({pos: BP, yaw: 0, hR: [-0.15, 0.2, 0.66], hL: [0.35, 0.18, 0.55], lean: [0.4, 0], head: [0.1, 0.35, 0], face: talk('worried')})],
  [7.9, pose({pos: BP, yaw: 0.1, hL: [0.3, 0.92, 0.38], hR: [-0.3, 0.92, 0.38], lean: [0.2, 0], head: [0.2, 0.2, 0], face: face('worried')})],
  [9.3, pose({pos: BP, yaw: 0.45, hL: [0.22, 0.86, 0.02], hR: [-0.21, 0.86, 0.02], eL: [1, 0.1, -0.3], eR: [-1, 0.1, -0.3], head: [0.5, 0, 0], face: face('flat', {brow: [-0.5, 0, 1]})}), 'back'],
  [T.react, pose({pos: BP, yaw: 0.55, lean: [0.12, 0], hR: [-0.2, 1.2, 0.5], head: [0.4, -0.05, 0], face: face('angry', {open: 0.55})}), 'back'],
  [11.9, pose({pos: BP, yaw: 0.2, hR: [-0.25, 1.0, 0.4], head: [0.1, 0, 0], face: face('angry')})],
  [12.3, pose({pos: BP, yaw: 0, hip: -0.06, squash: 0.92, hR: [-0.3, 0.9, 0.2], face: face('angry')}), 'out'],
  [T.sword, pose('cheer', {pos: BP, yaw: 0, hL: [0.3, 0.9, 0.2], hR: [-0.3, 1.85, 0.12], squash: 1.1, face: face('angry', {open: 0.8, mw: 0.7})}), 'back'],
  [13.65, pose('cheer', {pos: BP, yaw: 0, hL: [0.3, 0.9, 0.2], hR: [-0.28, 1.88, 0.1], face: face('grin', {brow: [-0.6, 0, 1]})})],
  // moved during the whip to the wall site
  [13.9, pose({pos: BW, yaw: -0.6, face: face('neutral')}), 'cut'],
  [19.2, pose({pos: BW, yaw: -0.6, face: face('happy')})],
  [19.4, pose('cheer', {pos: BW, yaw: -0.6}), 'back'],
  [20.2, pose({pos: BW, yaw: 0.25, hL: [0.21, 0.86, 0.02], hR: [-0.21, 0.86, 0.02], eL: [1, 0.1, -0.3], eR: [-1, 0.1, -0.3], face: talk('worried')}), 'back'],
  [T.point, pose('point', {pos: BW, yaw: -0.55, hR: [-0.1, 1.35, 0.6], head: [-0.2, 0, 0], face: talk('flat', {brow: [-0.4, 0, 1]})}), 'back'],
  [22.5, pose('point', {pos: BW, yaw: 0.35, hR: [-0.3, 1.2, 0.55], head: [0.3, 0.05, 0], face: talk('ooh')}), 'back'],
  [23.4, pose('shrug', {pos: BW, yaw: 0.1, face: face('grin')}), 'back'],
  [DUR, pose('akimbo', {pos: BW, yaw: 0.05, face: face('smug')})],
]);
// Kaanta hangs in the net; the net swings, harder while he thrashes and laughs
const swing = (t) => 0.22 * Math.sin(t * 3.1) * (0.35 + Math.exp(-0.6 * t)) + 0.06 * Math.sin(t * 5.3 + 1)
  + T.thrash.reduce((s, t0) => s + 0.12 * S.ring(t, t0, 2.2, 1.8), 0) + 0.1 * S.ring(t, T.laugh, 2.4, 1.2);
const KP = (t) => { const a = swing(t); return [NET.x + Math.sin(a) * 1.95, NET.top - 1.95 * Math.cos(a) - 0.95, NET.z]; };
const kBase = S.track([
  [0, pose('crouch', {yaw: 0.5, hL: [0.35, 1.5, 0.25], hR: [-0.4, 1.3, 0.3], fL: [0.12, 0.1, 0.05], fR: [-0.12, 0.05, 0.1], face: face('angry', {open: 0.6})})],
  [0.42, pose('crouch', {yaw: 0.3, hL: [0.45, 1.2, 0.35], hR: [-0.25, 1.55, 0.2], fL: [0.2, 0.15, 0.1], fR: [-0.1, 0.02, -0.05], face: face('angry')}), 'back'],
  [0.85, pose('crouch', {yaw: 0.55, hL: [0.3, 1.55, 0.2], hR: [-0.45, 1.15, 0.4], face: face('shock')}), 'back'],
  [1.3, pose('crouch', {yaw: 0.35, hL: [0.45, 1.3, 0.3], hR: [-0.3, 1.5, 0.25], face: face('angry', {open: 0.5})}), 'back'],
  [1.7, pose('crouch', {yaw: 0.6, hL: [0.35, 1.6, 0.2], hR: [-0.4, 1.4, 0.3], face: face('angry')}), 'back'],
  [3.5, pose('crouch', {yaw: 0.4, hL: [0.3, 0.9, 0.3], hR: [-0.3, 0.9, 0.3], face: face('worried')})],
  [6.8, pose('crouch', {yaw: 0.55, hL: [0.3, 0.9, 0.3], hR: [-0.3, 0.9, 0.3], head: [0.4, 0, 0], face: face('flat')})],
  [T.laugh, pose('crouch', {yaw: 0.45, hL: [0.38, 1.25, 0.25], hR: [-0.38, 1.25, 0.25], head: [0, -0.25, 0.1], squash: 1.05, face: face('grin', {talk: 0.9, open: 0.9, brow: [-0.7, 0, 1]})}), 'back'],
  [9.6, pose('crouch', {yaw: 0.45, hL: [0.3, 0.95, 0.3], hR: [-0.15, 1.15, 0.5], head: [0, 0.05, -0.1], face: face('smug', {talk: 0.65})}), 'back'],
  [11.2, pose('crouch', {yaw: 0.4, hL: [0.3, 0.95, 0.3], hR: [-0.1, 1.2, 0.55], head: [0.1, 0, 0.12], face: face('smug', {talk: 0.5})})],
  [12.0, pose('crouch', {yaw: 0.4, hL: [0.3, 0.95, 0.3], hR: [-0.3, 0.95, 0.3], face: face('smug')})],
  [12.7, pose('crouch', {yaw: 0.5, face: face('shock')}), 'back'],
  [DUR, pose('crouch', {yaw: 0.5, face: face('worried')})],
]);
kaanta.track = {at: (t) => { const p = kBase.at(t); const q = KP(t); return {...p, pos: q, lean: [p.lean[0], p.lean[1] + swing(t) * 0.8]}; }};

const GA = [1.7, 0, -0.55], GB = [4.1, 0, -0.75];
guardA.play([
  [0, pose({pos: GA, yaw: 0.7, hR: [-0.25, 1.0, 0.15], face: face('angry')})],
  [0.9, pose({pos: GA, yaw: 0.8, hR: [-0.25, 1.05, 0.25], lean: [0.12, 0], face: face('shock')}), 'back'],
  [2.0, pose({pos: GA, yaw: 0.7, hR: [-0.25, 1.0, 0.15], face: face('angry')})],
  [T.slam + 0.05, pose('shock', {pos: GA, yaw: 0.0, hR: [-0.25, 1.15, 0.15]}), 'back'],
  [6.4, pose({pos: GA, yaw: -0.3, hR: [-0.25, 1.0, 0.15], face: face('worried')})],
  [T.laugh + 0.1, pose({pos: GA, yaw: 0.8, lean: [0.15, 0], hR: [-0.25, 1.1, 0.35], face: face('angry', {open: 0.4})}), 'back'],
  [12.6, pose('cheer', {pos: GA, yaw: 0.1, hR: [-0.3, 1.7, 0.1]}), 'back'],
  [DUR, pose({pos: GA, yaw: 0.2, hR: [-0.25, 1.0, 0.15], face: face('happy')})],
]);
guardB.play([
  [0, pose({pos: GB, yaw: -0.5, hR: [-0.25, 1.0, 0.15], face: face('flat')})],
  [0.95, pose('shock', {pos: GB, yaw: -0.6, hR: [-0.25, 1.1, 0.2]}), 'back'],
  [2.2, pose({pos: GB, yaw: -0.5, hR: [-0.25, 1.0, 0.15], face: face('angry')})],
  [T.laugh + 0.2, pose('point', {pos: GB, yaw: -0.7, hR: [-0.15, 1.2, 0.55], face: face('angry', {open: 0.5})}), 'back'],
  [11.5, pose({pos: GB, yaw: -0.5, hR: [-0.25, 1.0, 0.15], face: face('angry')})],
  [12.65, pose('cheer', {pos: GB, yaw: -0.3, hR: [-0.3, 1.7, 0.1]}), 'back'],
  [DUR, pose({pos: GB, yaw: -0.4, hR: [-0.25, 1.0, 0.15], face: face('grin')})],
]);
// heroes fall from the sky and land in a superhero crouch, then stand in the line-up
HEROES.forEach((d, i) => {
  const L = T.H[i], P = [d.x, 0, HZ], y0 = 9;
  const base = S.track([
    [0, pose({pos: P, yaw: 0, hL: [0.4, 1.6, 0], hR: [-0.4, 1.6, 0], fL: [0.12, 0.3, -0.1], fR: [-0.12, 0.2, 0.1], squash: 1.12, face: face('angry', {open: 0.6})})],
    [L, pose('crouch', {pos: P, hip: -0.32, squash: 0.8, lean: [0.45, 0], hR: [-0.25, 0.05, 0.4], hL: [0.42, 0.75, -0.25], fL: [0.2, 0, 0.18], fR: [-0.18, 0, -0.2], face: face('angry')}), 'cut'],
    [L + 0.45, pose('crouch', {pos: P, hip: -0.26, lean: [0.35, 0], hR: [-0.25, 0.08, 0.4], hL: [0.42, 0.8, -0.25], fL: [0.2, 0, 0.18], fR: [-0.18, 0, -0.2], face: face('angry')}), 'back'],
    [L + 0.85, pose(i % 2 ? 'akimbo' : 'idle', {pos: P, yaw: (d.x + 7) * -0.06, hR: [-0.3, 1.1, 0.3], face: face('grin', {brow: [-0.5, 0, 1]})}), 'back'],
    [T.line, pose({pos: P, yaw: (d.x + 7) * -0.06, hR: [-0.3, 1.1, 0.3], face: face('grin')})],
    [T.line + 0.25, pose('cheer', {pos: P, hR: [-0.32, 1.85, 0.1], squash: 1.06, face: face('happy')}), 'back'],
    [20.4, pose({pos: P, yaw: 0.3, hR: [-0.3, 1.1, 0.3], face: face('grin')})],
    [T.point + 0.1, pose({pos: P, yaw: 0.6, hR: [-0.3, 1.1, 0.3], head: [0.3, 0, 0], face: face('ooh')}), 'back'],
    [T.crane, pose('akimbo', {pos: P, yaw: 0.1, face: face('smug')}), 'back'],
    [DUR, pose('akimbo', {pos: P, yaw: 0.05, face: face('grin')})],
  ]);
  const fall = (t) => { const u = S.clamp((t - (L - 0.34)) / 0.34); return t < L ? y0 * (1 - u * u) : 0; };
  d.a.track = {at: (t) => { const p = base.at(t); return {...p, pos: [p.pos[0], p.pos[1] + fall(t), p.pos[2]]}; }};
  d.L = L;
});

stage.onUpdate((t) => {
  for (const a of all) a.update(t);
  holdBlade(bSword, bunty);
  holdBlade(gSpearA, guardA, 'R', 1.6); holdBlade(gSpearB, guardB, 'R', 1.6);
  for (const d of HEROES) {
    const on = t > d.L - 0.4; d.a.root.visible = on; d.sword.visible = on; d.tag.visible = t > T.line - 0.1 && t < T.whip4 + 0.1;
    holdBlade(d.sword, d.a);
    d.tag.position.set(d.a.root.position.x, d.king ? 2.6 : 2.2, HZ + 0.3);
  }
  netG.rotation.z = swing(t);
  bunty.cape.rotation.x = -0.12 - 0.08 * Math.abs(Math.sin(t * 2.1)) - 0.18 * S.pulse(t, T.sword, 3);
  for (const a of [bunty, guardA, guardB, ...HEROES.map((d) => d.a)]) if (a.ears) a.ears.forEach((e, k) => { e.rotation.x = -0.12 + 0.05 * Math.sin(t * 2 + k + a.seed) + 0.35 * S.ring(t, T.slam, 3, 4) * (a === bunty ? 1 : 0.4); });
  flames.forEach((f, i) => { const s = 1 + 0.18 * Math.sin(t * 17 + i * 2.1) + 0.1 * Math.sin(t * 29 + i); f.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); });
  glowMat.opacity = t < T.slam ? 0 : 0.55 + 0.45 * Math.sin((t - T.slam) * 6);
});
stage.probe([...bunty.probes, ...kaanta.probes, ...HEROES.flatMap((d) => d.a.probes), bSword]);

// ------------------------------------------------------------------ effects
const fx = new S.FX(stage);
fx.dust(T.slam, [0, 0.86, 0.3], {n: 8, size: 0.05, speed: 0.7, color: '#d9c49a'});
HEROES.forEach((d, i) => {
  fx.dust(d.L, [d.x, 0, HZ], {n: 14, speed: 2.2, size: 0.18, seed: i + 2, color: '#c9ad85'}).ring(d.L, [d.x, 0, HZ], {r1: 2.6});
  if (d.king) fx.sparks(d.L, [d.x, 0.1, HZ], {n: 40, speed: 5}).ring(d.L + 0.05, [d.x, 0, HZ], {r1: 4, color: [2.2, 1.6, 0.3]});
});
fx.sparks(T.sword + 0.05, [0, 2.6, -0.85], {n: 22, speed: 2.6, dir: [0, 0.4, 0], color: [3, 2.4, 1.2], gravity: 4});
stage.lookAt = (t, look) => {
  look.flash = 0.35 * S.pulse(t, T.slam, 14) + 0.25 * S.pulse(t, T.sword, 10) + 0.4 * S.pulse(t, T.H[3], 12);
  look.saturation = 1.18 - 0.25 * S.clamp((t - T.laugh) / 0.5) * S.clamp((11.9 - t) / 0.4);   // Kaanta's threat: colour drains
};

// ------------------------------------------------------------------ camera
const K = (x, y, z) => [x, y, z];
const keys = [
  [0.0, {pos: K(4.9, 1.6, 2.1), look: K(3.0, 1.2, -1.6), fov: 50, roll: -4}],
  [1.6, {pos: K(4.25, 1.75, 1.35), look: K(2.95, 1.25, -1.6), fov: 46, roll: 2}],
  [T.whip1, {pos: K(4.05, 1.8, 1.15), look: K(2.9, 1.25, -1.6), fov: 45, roll: 3}, 'linear'],
  [T.whip1 + 0.4, {pos: K(0.45, 2.35, 1.35), look: K(0, 0.86, 0), fov: 48, roll: -2}, 'inOut5'],
  [3.95, {pos: K(0.18, 1.85, 0.9), look: K(0.05, 0.86, 0.02), fov: 40, roll: 1}],
  [4.55, {pos: K(1.0, 1.2, 1.95), look: K(0, 1.25, -0.6), fov: 46, roll: -3}, 'inOut'],
  [6.25, {pos: K(0.65, 1.05, 1.6), look: K(0, 1.3, -0.75), fov: 42, roll: 2}],
  [6.75, {pos: K(-0.15, 1.5, 0.62), look: K(0.05, 0.86, -0.02), fov: 38, roll: -2}, 'inOut'],
  [T.whip2, {pos: K(-0.1, 1.42, 0.5), look: K(0.06, 0.86, -0.02), fov: 36, roll: -1}],
  [T.whip2 + 0.36, {pos: K(4.3, 1.3, 1.2), look: K(2.95, 1.25, -1.6), fov: 46, roll: 3}, 'inOut5'],
  [10.25, {pos: K(3.75, 1.35, 0.55), look: K(2.95, 1.3, -1.6), fov: 42, roll: -2}],
  [10.75, {pos: K(1.7, 1.55, 1.45), look: K(0.3, 1.4, -0.8), fov: 44, roll: 1}, 'inOut'],
  [12.2, {pos: K(1.25, 1.3, 1.7), look: K(0, 1.5, -0.8), fov: 42, roll: -1}],
  [13.4, {pos: K(0.75, 0.55, 2.3), look: K(0, 1.9, -0.8), fov: 52, roll: -4}, 'inOut'],
  [T.whip3, {pos: K(0.7, 0.5, 2.4), look: K(0, 2.0, -0.8), fov: 53, roll: -5}, 'linear'],
  [T.whip3 + 0.36, {pos: K(-8.9, 1.5, 1.6), look: K(-9.6, 1.0, HZ), fov: 50, roll: 2}, 'inOut5'],
  [T.H[0] + 0.9, {pos: K(-8.6, 1.3, 1.3), look: K(-9.5, 1.0, HZ), fov: 46, roll: -1}],
  [T.H[1] - 0.25, {pos: K(-4.9, 1.45, 1.4), look: K(-5.5, 1.0, HZ), fov: 48, roll: 2}, 'inOut'],
  [T.H[1] + 0.9, {pos: K(-5.1, 1.25, 1.15), look: K(-5.5, 1.05, HZ), fov: 45, roll: -1}],
  [T.H[2] - 0.25, {pos: K(-7.8, 1.45, 1.5), look: K(-8.4, 1.0, HZ), fov: 48, roll: -2}, 'inOut'],
  [T.H[2] + 0.9, {pos: K(-7.95, 1.25, 1.2), look: K(-8.4, 1.05, HZ), fov: 45, roll: 1}],
  [T.H[3] - 0.25, {pos: K(-6.6, 0.9, 1.9), look: K(-7.0, 1.6, HZ), fov: 52, roll: 3}, 'inOut'],
  [T.H[3] + 0.9, {pos: K(-6.8, 0.75, 1.45), look: K(-7.0, 1.5, HZ), fov: 47, roll: -2}],
  [T.line, {pos: K(-7.6, 1.35, 3.1), look: K(-7.5, 1.25, HZ), fov: 56, roll: 0}, 'inOut'],
  [T.whip4, {pos: K(-6.4, 1.45, 3.2), look: K(-7.3, 1.25, HZ), fov: 55, roll: -2}],
  [T.whip4 + 0.4, {pos: K(-2.7, 1.45, 1.1), look: K(-4.7, 1.35, -1.7), fov: 44, roll: -2}, 'inOut5'],
  [T.point, {pos: K(-2.9, 1.35, 0.85), look: K(-4.9, 1.3, -1.9), fov: 41, roll: 1}],
  [23.0, {pos: K(-3.1, 1.25, 0.7), look: K(-4.6, 1.4, -1.6), fov: 40, roll: -1}],
  [T.crane + 1.3, {pos: K(-7.2, 5.4, 4.6), look: K(-7.3, 0.6, -2.6), fov: 52, roll: 0}, 'inOut'],
  [DUR, {pos: K(-7.0, 5.9, 5.3), look: K(-7.3, 0.6, -2.6), fov: 50, roll: 1}],
];
stage.director = new S.Director(keys);
stage.director.shake(T.slam, 0.07); T.H.forEach((h, i) => stage.director.shake(h, i === 3 ? 0.1 : 0.06)); stage.director.shake(T.sword, 0.04); stage.director.shake(T.thrash[0], 0.03);

// ------------------------------------------------------------------ overlay: captions, hero cards, end card, watermark
const css = document.createElement('style');
css.textContent = `
.wm{position:absolute;right:40px;top:60px;font:900 26px/1 'Arial Black',Arial;color:#fff;opacity:.45}
#hc{position:absolute;left:0;top:1140px;width:1080px;height:520px;opacity:0}
#hc .s1{position:absolute;left:-60px;top:40px;width:1060px;height:200px;background:linear-gradient(90deg,#0B0D18f2,#1A2140e6);border-top:8px solid #FFD86A;transform:skewY(-5deg);box-shadow:0 12px 0 #0E0A08}
#hc .s2{position:absolute;left:-40px;top:250px;width:760px;height:90px;background:#D9261Cf0;transform:skewY(-5deg);box-shadow:0 8px 0 #0E0A08}
#hc .no{position:absolute;left:40px;top:-62px;font:400 86px/1 Impact;color:#FFD86A;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill;transform:skewY(-5deg)}
#hc .nm{position:absolute;left:60px;top:62px;font:400 140px/1 Impact;color:#fff;white-space:nowrap;transform-origin:0 50%}
#hc .tt{position:absolute;left:70px;top:262px;font:400 60px/1 Impact;color:#fff;letter-spacing:2px;transform:skewY(-5deg)}
#hc .st{position:absolute;left:70px;top:372px;transform:skewY(-5deg)}
#hc .st span{background:#0B0D18e8;border:4px solid #FFD86A;border-radius:14px;padding:10px 20px;font:400 50px/1 Impact;color:#fff}
#hc .st em{font-style:normal;color:#FFD86A}
#hc.king .s1{background:linear-gradient(90deg,#FFD21Ff2,#FFB000e6);height:230px;border-top-color:#fff}
#hc.king .nm{color:#0E0A08} #hc.king .s2{top:280px} #hc.king .tt{top:292px} #hc.king .st{top:402px}
#ttl{position:absolute;left:0;right:0;top:230px;text-align:center;opacity:0}
#ttl .a{font:400 64px/1 Impact;color:#fff;letter-spacing:3px;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill}
#ttl .b{font:400 190px/1 Impact;color:#FFD86A;-webkit-text-stroke:14px #0E0A08;paint-order:stroke fill;text-shadow:0 12px 0 #0E0A08}
#end{position:absolute;left:30px;right:30px;top:220px;text-align:center;opacity:0}
#end .a{font:400 120px/1 Impact;color:#fff;-webkit-text-stroke:12px #0E0A08;paint-order:stroke fill;text-shadow:0 10px 0 #0E0A08}
#end .row{display:flex;justify-content:center;gap:22px;margin-top:40px}
#end .v{font:400 82px/1 Impact;color:#0E0A08;background:#FFD86A;border:8px solid #0E0A08;border-radius:30px;padding:20px 26px;box-shadow:0 12px 0 #0E0A08}
#end .v.j{background:#7FD4FF}
#end .or{font:400 70px/1 Impact;color:#fff;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill;align-self:center}
#tagask{position:absolute;left:30px;right:30px;top:1330px;text-align:center;opacity:0;font:400 66px/1.1 Impact;color:#fff;-webkit-text-stroke:8px #0E0A08;paint-order:stroke fill}
#tagask em{font-style:normal;color:#FFD86A}`;
document.head.appendChild(css);
const ov = stage.overlay;
ov.insertAdjacentHTML('beforeend', `
<div id="ttl"><div class="a">AKHIRI JUNG · DAY 8</div><div class="b">NAKSHA</div></div>
<div id="hc"><div class="s1"></div><div class="s2"></div><div class="no" id="hno"></div><div class="nm" id="hnm"></div><div class="tt" id="htt"></div><div class="st"><span id="hst"></span></div></div>
<div id="end"><div class="a">COMMENT KARO 👇</div><div class="row"><div class="v">🧱 DEEWAR</div><div class="or">ya</div><div class="v j">🕸️ JAAL</div></div></div>
<div id="tagask">TAG karo, agli entry<br>tumhare <em>DOST</em> ki ho sakti hai</div>
<div class="wm">akhiri_jung</div>`);
const $ = (id) => document.getElementById(id);
const caps = new S.Captions(ov, [
  {t: 0.0, end: 1.82, text: 'Kaanta jaal mein', hi: ['jaal']},
  {t: 1.82, end: 2.95, text: 'par asli khatra...'},
  {t: 2.95, end: 4.4, text: 'ye NAKSHA hai!', hi: ['NAKSHA']},
  {t: 4.6, end: 5.02, text: 'Purab ki'},
  {t: 5.02, end: 6.15, text: 'PURANI DEEWAR!', hi: true},
  {t: 6.15, end: 6.75, text: 'Shield ki'},
  {t: 6.75, end: 7.5, text: 'sabse KAMZOR', hi: ['KAMZOR']},
  {t: 7.5, end: 8.1, text: 'jagah!'},
  {t: 8.4, end: 9.3, text: 'Ha ha!'},
  {t: 9.3, end: 10.02, text: 'BILLA ko', hi: ['BILLA']},
  {t: 10.02, end: 11.15, text: 'pehle se pata hai'},
  {t: 11.15, end: 11.9, text: 'khargosh!'},
  {t: 12.2, end: 12.85, text: 'Bunty ne'},
  {t: 12.85, end: 13.45, text: 'apne HERO', hi: ['HERO']},
  {t: 13.45, end: 13.95, text: 'bulaye!'},
  {t: 20.3, end: 21.5, text: 'Deewar dobara?', hi: ['Deewar']},
  {t: 21.5, end: 23.25, text: 'ya yahin JAAL?', hi: ['JAAL']},
]);
const ease = S.ease;
let curHero = -1;
stage.onFrame((t) => {
  for (const a of all) a.drawFace(t);
  caps.seek(t);
  // title flash in the first second
  const tu = S.clamp(t / 0.12) * S.clamp((1.2 - t) / 0.2); $('ttl').style.opacity = tu; $('ttl').style.transform = `scale(${0.85 + 0.15 * ease.back(S.clamp(t / 0.25))})`;
  // hero card for the hero that just landed
  let hi = -1; HEROES.forEach((d, i) => { if (t >= d.L + 0.02 && t < (i < 3 ? HEROES[i + 1].L - 0.35 : T.line - 0.1)) hi = i; });
  const hc = $('hc');
  if (hi !== curHero && hi >= 0) {
    const d = HEROES[hi]; hc.className = d.king ? 'king' : '';
    $('hno').textContent = d.no + ' ' + d.icon; $('hnm').innerHTML = '<i style="font-style:normal;color:' + (d.king ? '#C81E1E' : '#FFD86A') + '">@</i>' + d.h.slice(1);
    $('htt').textContent = d.tt; $('hst').innerHTML = d.st;
    const nm = $('hnm'); nm.style.transform = 'none'; const w = nm.scrollWidth; nm.style.transform = `skewY(-5deg) scaleX(${Math.min(1, 960 / w)})`;
  }
  curHero = hi;
  if (hi >= 0) { const d = HEROES[hi], u = S.clamp((t - d.L) / 0.18), end = hi < 3 ? HEROES[hi + 1].L - 0.35 : T.line - 0.1, o = S.clamp((end - t) / 0.12);
    hc.style.opacity = Math.min(1, u * 2) * o; hc.style.transform = `translateX(${(1 - ease.back(u)) * -700}px)`; }
  else hc.style.opacity = 0;
  // end card
  const eu = S.clamp((t - T.end) / 0.2); $('end').style.opacity = eu; $('end').style.transform = `scale(${0.8 + 0.2 * ease.back(eu)})`;
  const tu2 = S.clamp((t - (T.end + 1.6)) / 0.2); $('tagask').style.opacity = tu2; $('tagask').style.transform = `translateY(${(1 - ease.out(tu2)) * 40}px)`;
});
stage.start();
