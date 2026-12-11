// Akhiri Jung · Day 10 "PEECHHA" (11 Dec 2026). 29.5 s, 1080x1920, 30 fps, stickman engine.
// Story: the Day 9 vote chose PEECHHA (1 vote, @_.whos.r4jib). The hooded figure runs the old wall top, leaps the
// breach and escapes outside (who it is stays unclear). Mid-leap a scroll falls out and snags in yesterday's JAAL:
// Kaanta's map, "15 DEC" and "DARWAZA ANDAR SE KHULEGA". Heroes (real followers, rank badge on every one) join the chase.
// Vote: JALAO (burn the map) or DHOKHA (send a fake map back).
import * as S from 'stick';
const {THREE} = S;
const {pose, face} = S;

const DUR = 29.5;
const stage = new S.Stage({duration: DUR, fps: 30});
const rig = S.sunRig(stage, {azimuth: 228, elevation: 21, area: 15, target: [-3.5, 0, -1.2], fogDensity: 0.009});
S.sky(stage, {sunDir: rig.dir, cover: 0.45});
S.hills(stage);
stage.look.saturation = 1.18;

// ------------------------------------------------------------------ voice and beat times (from day08/audio)
export const V = {B0: 0.2, N1: 4.85, N2: 9.3, B1: 13.2, B2: 15.95, N3: 23.3};
export const T = {leap: 2.05, drop: 2.33, land: 2.6, gone: 3.85, punch: 4.3, whip2: 4.75, vote: 4.85, H: [7.3, 8.75, 10.2, 11.65], whip3: 13.1,
  see: 13.3, grab: 14.4, open: 15.4, date: 16.1, look: 20.5, wide: 20.8, whip4: 22.8, end: 23.6};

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


// ------------------------------------------------------------------ Day 10 kit: Kaanta's map (the scroll), held torch, spyglass, lasso
const SCROLLTEX = canvas(1024, 760, (x, w, h) => {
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
  x.lineWidth = 12; x.beginPath(); x.arc(700, 360, 28, 0, 6.3); x.stroke();   // a key inside the city
  x.beginPath(); x.moveTo(728, 360); x.lineTo(830, 360); x.moveTo(810, 360); x.lineTo(810, 386); x.moveTo(786, 360); x.lineTo(786, 380); x.stroke();
  x.setLineDash([16, 14]); x.lineWidth = 8; x.beginPath(); x.moveTo(672, 378); x.lineTo(590, 440); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#c81e1e'; x.font = '900 66px Impact'; x.fillText('DARWAZA ANDAR SE KHULEGA', w / 2, 712);
});
const scrollRoll = new THREE.Group(); stage.add(scrollRoll);
{ const r = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.5, 14), S.mat('#e6d2a0', {rough: 0.9})); r.rotation.z = Math.PI / 2; scrollRoll.add(r);
  const tie = mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 16), S.mat('#c81e1e')); tie.rotation.y = Math.PI / 2; scrollRoll.add(tie); }
const parch = S.mat('#e6d2a0', {rough: 0.9});
const mapG = new THREE.Group(); mapG.position.set(0, 1.22, 0.44); mapG.rotation.x = 0.3;
const sheetF = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshStandardMaterial({map: SCROLLTEX, emissive: new THREE.Color(1, 1, 1), emissiveMap: SCROLLTEX, emissiveIntensity: 0.5, roughness: 0.95}));
sheetF.rotation.y = Math.PI; mapG.add(sheetF);   // the drawn side faces Bunty
const sheetB = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshStandardMaterial({color: '#d9c393', roughness: 0.95})); sheetB.position.z = 0.003; mapG.add(sheetB);
const mapRolls = [-1, 1].map(() => { const m = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 12), parch); mapG.add(m); return m; });
function spyglass() { const g = new THREE.Group(), m1 = S.flatMaterial('#c9a24a', {lit: 0.45, glow: 0.6}), m2 = S.flatMaterial('#5a3a22', {lit: 0.42, glow: 0.6});
  for (const [r, L, z, m] of [[0.035, 0.26, 0.13, m1], [0.045, 0.2, 0.33, m2], [0.055, 0.08, 0.46, m1]]) { const c = S.inked(new THREE.CylinderGeometry(r, r, L, 14), m, 0.006); c.rotation.x = Math.PI / 2; c.position.z = z; g.add(c); }
  stage.add(g); return g; }
const lassoLoop = mesh(new THREE.TorusGeometry(0.34, 0.02, 6, 32), ropeMat); stage.add(lassoLoop);
const lassoLine = ropeLine();

// ------------------------------------------------------------------ heroes: real followers, rank badge on every one
const HEROES = [   // left to right; ranks from army/roster_live.json (tiers)
  {h: '@om_thavait', r: 'mc', no: 'HERO', note: '🔥 MASHAAL LEKE AAYA', P: [-10.2, 0, -0.3], job: 'torch', coat: '#c0392b', skin: CREAM},
  {h: '@itz_drushil_fjx', r: 'soldier', no: 'HERO', note: '🔱 BHALA TAIYAAR', P: [-8.5, 0, 0.0], job: 'spear', coat: '#2f6fd1', skin: CREAM},
  {h: '@_.whos.r4jib', r: 'mc', no: 'TAG KING 👑', note: '🏃 PEECHHA VOTE DIYA', P: [-5.4, 0, 0.0], job: 'spy', cx: 1.2, coat: '#f2b632', skin: '#fff4e2', king: true},
  {h: '@stylish_abhishek09', r: 'mc', no: 'HERO', note: '🪢 FANDA TAIYAAR', P: [-3.7, 0, -0.3], job: 'lasso', coat: '#2e8b57', skin: '#e9e2d8'},
];
HEROES.forEach((d, i) => {
  d.a = new S.Stickman({skin: d.skin, coat: d.coat, collar: d.king ? '#ffffff' : '#f2b632', glove: d.skin, boot: '#5b3a26', seed: 20 + i, lag: {head: 0.06, hands: 0.035}});
  rabbitEars(d.a, {skin: d.skin, splay: 0.15 + i * 0.05}); extras(d.a, 'rabbit'); rankKit(d.a, d.r); if (d.king) smallCrown(d.a);
  d.tag = S.label(`${d.h}  ${RANK[d.r][2]} ${RANK[d.r][0]}`, {size: 0.2, bg: RANK[d.r][1], font: "800 96px 'Poppins', sans-serif"});
  d.tag.visible = false; stage.add(d.tag);
  if (d.job === 'torch') d.tool = put(torch(1.0), 0, 0, 0);
  if (d.job === 'spear') d.tool = spear(1.9);
  if (d.job === 'spy') d.tool = spyglass();
});
const all = [bunty, guardA, guardB, hood, ...HEROES.map((d) => d.a)];
for (const a of all) stage.add(a.root);
bunty.root.add(mapG);
const gSpearA = spear(1.9), gSpearB = spear(1.9), dagger = blade(0.32, '#c9ced6');
dagger.position.set(0.36, 0.86, 0.02); dagger.rotation.set(Math.PI, 0, 0);   // still stuck in the war map from Day 9
netBall.position.set(NET.x + 0.1, 0.36, NET.z); netBall.scale.set(1.25, 0.5, 1.2);
netTop.position.set((NW.x0 + NW.x1) / 2, 0.04 + NW.h, NW.z);

// ------------------------------------------------------------------ acting
const talk = (n, o = {}) => face(n, {talk: 0.65, ...o});
const runK = (t0, t1, from, to, fc, extra = {}, step = 0.25) => { const k = [], n = Math.max(1, Math.round((t1 - t0) / step)), yaw = Math.atan2(to[0] - from[0], to[2] - from[2]);
  for (let i = 0; i <= n; i++) { const u = i / n, o = i % 2;
    k.push([t0 + (t1 - t0) * u, pose({pos: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u], yaw, lean: [0.3, 0], hip: -0.04,
      hL: [0.3, 1.0, o ? 0.35 : -0.2], hR: [-0.3, 1.0, o ? -0.2 : 0.35], fL: [0.12, o ? 0.25 : 0, o ? -0.2 : 0.3], fR: [-0.12, o ? 0 : 0.25, o ? 0.3 : -0.2], face: fc, ...extra})]); }
  return k; };
const BN = [-6.9, 0, -2.85], BS = [-11.8, 0, -1.7];
const READ = {pos: BN, yaw: 0, hL: [0.31, 1.22, 0.44], hR: [-0.31, 1.22, 0.44]};
const SHOW = {...READ, hL: [0.31, 1.3, 0.46], hR: [-0.31, 1.3, 0.46]}, LOW = {...READ, hL: [0.31, 1.08, 0.46], hR: [-0.31, 1.08, 0.46]};
bunty.play([
  ...runK(0, 2.55, BS, [-7.25, 0, -2.45], face('angry', {open: 0.6}), {head: [0, -0.35, 0]}),
  [2.85, pose({pos: BN, yaw: Math.PI, hL: [0.28, 1.65, 0.4], hR: [-0.25, 1.75, 0.4], head: [0, -0.5, 0], squash: 0.9, face: face('angry', {open: 0.7})}), 'back'],
  [3.6, pose({pos: BN, yaw: Math.PI, hL: [0.28, 1.65, 0.4], hR: [-0.25, 1.75, 0.4], head: [-0.4, -0.45, 0], face: face('shock')})],
  [T.punch - 0.3, pose({pos: BN, yaw: Math.PI, hL: [0.28, 1.6, 0.4], hR: [-0.15, 1.7, 0.1], squash: 1.06, face: face('angry', {open: 0.8})}), 'out'],
  [T.punch, pose({pos: BN, yaw: Math.PI, hL: [0.28, 1.55, 0.42], hR: [-0.1, 1.55, 0.52], lean: [0.2, 0], squash: 0.9, face: face('angry', {open: 0.9})}), 'in'],
  [T.punch + 0.6, pose({pos: BN, yaw: Math.PI, hL: [0.28, 1.55, 0.42], hR: [-0.1, 1.5, 0.5], head: [0, -0.2, 0], face: face('angry', {brow: [-0.6, 0, 1]})})],
  [5.6, pose('akimbo', {pos: BN, yaw: 0.3, face: face('angry')}), 'back'],
  [12.7, pose('akimbo', {pos: BN, yaw: 0.25, face: face('angry', {brow: [-0.5, 0, 1]})})],
  [T.see, pose({pos: BN, yaw: 2.55, hR: [-0.3, 1.5, 0.5], head: [0, -0.15, 0], face: face('shock')}), 'back'],
  [14.0, pose({pos: BN, yaw: 2.55, hR: [-0.3, 1.55, 0.5], head: [0, -0.2, 0], face: talk('shock')})],
  [T.grab, pose({pos: BN, yaw: 2.55, hR: [-0.12, 1.72, 0.55], hL: [0.3, 1.1, 0.3], squash: 1.06, face: face('angry')}), 'out'],
  [14.95, pose({pos: BN, yaw: 0, hR: [-0.25, 1.22, 0.42], hL: [0.25, 1.22, 0.42], head: [0, 0.2, 0], face: face('worried')}), 'back'],
  [T.open, pose({...READ, head: [0, 0.32, 0], face: face('worried')}), 'back'],
  [T.date - 0.45, pose({...READ, head: [0, 0.3, 0], face: talk('worried')})],
  [T.date, pose({...SHOW, head: [0, 0.05, 0], squash: 1.04, face: talk('shock', {open: 0.7})}), 'back'],
  [19.6, pose({...SHOW, head: [0, 0.05, 0], face: talk('angry', {open: 0.7})})],
  [T.look, pose({...LOW, head: [0, -0.08, 0], squash: 1.06, face: face('shock')}), 'back'],
  [22.0, pose({...LOW, head: [0, 0, 0], face: face('angry', {brow: [-0.6, 0, 1]})})],
  [23.4, pose({...LOW, head: [0.1, 0.05, 0], face: face('smug')}), 'back'],
  [DUR, pose({...LOW, head: [0.15, 0, 0], face: face('grin', {brow: [-0.5, 0, 1]})})],
]);
const GA = [1.0, 0, -0.9], GB = [-1.9, 0, 0.9];
guardA.play([
  [0, pose({pos: GA, yaw: -1.4, hR: [-0.25, 1.0, 0.15], face: face('worried')})],
  [T.land, pose('shock', {pos: GA, yaw: -1.3, hR: [-0.25, 1.15, 0.15]}), 'back'],
  [3.4, pose({pos: GA, yaw: -1.2, hR: [-0.25, 1.0, 0.15], face: face('worried')})],
  [T.look + 0.1, pose('shock', {pos: GA, yaw: -1.4, hR: [-0.25, 1.1, 0.15]}), 'back'],
  [DUR, pose({pos: GA, yaw: -1.3, hR: [-0.25, 1.0, 0.15], face: face('flat')})],
]);
guardB.play([
  [0, pose({pos: GB, yaw: -2.0, hR: [-0.25, 1.0, 0.15], face: face('flat')})],
  [T.land + 0.1, pose('shock', {pos: GB, yaw: -2.1, hR: [-0.25, 1.1, 0.2]}), 'back'],
  [3.6, pose({pos: GB, yaw: -2.2, hR: [-0.25, 1.0, 0.15], face: face('worried')})],
  [T.look + 0.2, pose('shock', {pos: GB, yaw: -2.3, hR: [-0.25, 1.1, 0.2]}), 'back'],
  [DUR, pose({pos: GB, yaw: -2.3, hR: [-0.25, 1.0, 0.15], face: face('flat')})],
]);
const JOB = {
  torch: (P) => pose({pos: P, yaw: Math.PI + 0.25, hR: [-0.45, 1.95, 0.2], hL: [0.25, 1.0, 0.2], head: [0, -0.4, 0], face: face('angry')}),
  spear: (P) => pose({pos: P, yaw: Math.PI, hR: [-0.2, 1.5, 0.45], hL: [0.2, 1.2, 0.4], lean: [0.15, 0], head: [0, -0.35, 0], face: face('angry', {open: 0.4})}),
  spy: (P) => pose({pos: P, yaw: Math.PI - 0.75, hR: [-0.05, 1.62, 0.2], hL: [0.06, 1.55, 0.36], head: [0, -0.3, 0], face: face('flat', {brow: [-0.4, 0, 1]})}),
  lasso: (P) => pose({pos: P, yaw: Math.PI - 0.3, hR: [-0.15, 2.0, 0.1], hL: [0.3, 1.0, 0.2], head: [0, -0.3, 0], face: face('grin')}),
};
HEROES.forEach((d, i) => {
  const P = d.P, S0 = [P[0] + 6, 0, P[2] + 2.2], yB = Math.atan2(BN[0] - P[0], BN[2] - P[2]);
  const P2 = [BN[0] + [-1.9, -1.0, 1.0, 1.9][i], 0, BN[2] + [1.3, 1.9, 1.9, 1.3][i]], yB2 = Math.atan2(BN[0] - P2[0], BN[2] + 0.9 - P2[2]) * 0.6;
  d.a.play([
    [0, pose('idle', {pos: S0, yaw: -1.3, face: face('neutral')})],
    [4.45 + i * 0.12, pose('idle', {pos: S0, yaw: -1.3, face: face('angry')})],
    ...runK(4.55 + i * 0.12, 6.85 + i * 0.08, S0, P, face('angry')),
    [7.1 + i * 0.05, JOB[d.job](P), 'back'],
    [T.look, JOB[d.job](P)],
    [T.look + 0.2 + i * 0.06, pose('shock', {pos: P, yaw: yB, face: face('shock')}), 'back'],
    ...runK(T.look + 0.75 + i * 0.05, 22.3 + i * 0.05, P, P2, face('angry')),
    [22.6 + i * 0.05, pose(i % 2 ? 'akimbo' : 'idle', {pos: P2, yaw: yB2, face: face('angry', {brow: [-0.5, 0, 1]})}), 'back'],
    [DUR, pose('akimbo', {pos: P2, yaw: yB2, face: face('smug')})],
  ]);
});
// the hooded figure runs the old wall top, leaps the breach, drops the scroll and vanishes outside
const HY = 2.9, HZ = -4.6;
hood.play([
  ...runK(0, T.leap, [-10.9, HY, HZ], [-7.95, HY, HZ], face('flat')),
  [T.leap + 0.08, pose({pos: [-7.75, HY + 0.15, HZ], yaw: Math.PI / 2, lean: [0.4, 0], hL: [0.3, 1.3, -0.2], hR: [-0.3, 1.3, -0.2], fL: [0.12, 0.3, 0.25], fR: [-0.12, 0.15, -0.3], squash: 1.12, face: face('flat')}), 'out'],
  [T.drop, pose({pos: [-7.0, 3.6, HZ], yaw: Math.PI / 2, lean: [0.3, 0], hL: [0.3, 1.4, 0.4], hR: [-0.3, 1.4, 0.4], fL: [0.12, 0.5, 0.2], fR: [-0.12, 0.35, -0.25], face: face('flat')}), 'out'],
  [T.land, pose('crouch', {pos: [-6.05, HY, HZ], yaw: Math.PI / 2, squash: 0.82, face: face('flat')}), 'in'],
  ...runK(2.8, T.gone, [-5.95, HY, HZ], [-4.0, HY, HZ], face('flat'), {head: [0.5, 0, 0]}),
  [T.gone + 0.15, pose({pos: [-3.8, HY + 0.3, -4.95], yaw: 2.6, lean: [0.3, 0], fL: [0.12, 0.3, 0.2], fR: [-0.12, 0.2, -0.2], face: face('flat')}), 'out'],
  [T.gone + 0.5, pose('crouch', {pos: [-3.7, 0.2, -5.7], yaw: 2.9, face: face('flat')}), 'in'],
  [DUR, pose('crouch', {pos: [-3.7, 0.2, -5.7], yaw: 2.9, face: face('flat')})],
]);

// the scroll: falls out of the hood mid-leap, snags in the JAAL, Bunty pulls it out and opens it
const S0 = new THREE.Vector3(-7.0, 4.6, -4.5), SV = new THREE.Vector3(0.8, 0, 1.71), SN = new THREE.Vector3(-6.4, 1.9, -3.25);
const sTime = 0.76; T.snag = T.drop + sTime;
const UPY = new THREE.Vector3(0, 1, 0);
stage.onUpdate((t) => {
  for (const a of all) a.update(t);
  hood.root.visible = t < T.gone + 0.6; hBlade.visible = false;
  holdBlade(gSpearA, guardA, 'R', 1.6); holdBlade(gSpearB, guardB, 'R', 1.6);
  // scroll
  if (t < T.drop) scrollRoll.visible = false;
  else if (t < T.snag) { const a = t - T.drop; scrollRoll.visible = true; scrollRoll.position.set(S0.x + SV.x * a, S0.y - 4.9 * a * a, S0.z + SV.z * a); scrollRoll.rotation.set(a * 7, 0.3, a * 4); }
  else if (t < T.grab) { scrollRoll.visible = true; scrollRoll.position.copy(SN); scrollRoll.rotation.set(0.2, 0.3, 0.5 + 0.35 * S.ring(t, T.snag, 3, 5)); }
  else if (t < T.open) { scrollRoll.visible = true; scrollRoll.position.copy(bunty.handR); scrollRoll.rotation.set(0, bunty.root.rotation.y, 0.2); }
  else scrollRoll.visible = false;
  const u = S.ease.out(S.clamp((t - T.open) / 0.45)); mapG.visible = t >= T.open;
  const fl = S.ease.inOut(S.clamp((t - (T.date - 0.4)) / 0.4)); mapG.rotation.set(0.3 - 0.15 * fl, Math.PI * fl, 0); mapG.position.y = 1.22 + 0.08 * fl - 0.22 * S.ease.inOut(S.clamp((t - T.look) / 0.3));
  sheetF.scale.x = sheetB.scale.x = Math.max(0.05, u); mapRolls[0].position.x = -0.31 * Math.max(0.05, u); mapRolls[1].position.x = 0.31 * Math.max(0.05, u);
  // the net shivers when the scroll hits it and when Bunty punches it
  bigNet.position.z = NW.z + 0.06 * S.ring(t, T.snag, 3, 7) - 0.12 * S.ring(t, T.punch, 3, 6);
  // heroes and their props
  for (const [i, d] of HEROES.entries()) {
    const a = d.a, hp = a.root.position, on = t > 7.0;
    d.tag.visible = false;
    if (d.job === 'torch') { d.tool.position.copy(a.handR); d.tool.position.y -= 0.5; }
    if (d.job === 'spear') holdBlade(d.tool, a, 'R', 1.6);
    if (d.job === 'spy') { d.tool.visible = on && t < T.look + 0.2; d.tool.position.copy(a.handR); d.tool.rotation.set(-0.35, a.root.rotation.y, 0, 'YXZ'); }
    if (d.job === 'lasso') { const w = on && t < T.look + 0.2; lassoLoop.visible = lassoLine.visible = w;
      const ang = t * 9; tmp.set(a.handR.x + 0.3 * Math.cos(ang), a.handR.y + 0.12, a.handR.z + 0.3 * Math.sin(ang)); lassoLoop.position.copy(tmp);
      tmp2.set(tmp.x - 0.34 * Math.cos(ang), tmp.y, tmp.z - 0.34 * Math.sin(ang)); link(lassoLine, a.handR, tmp2); }
  }
  bunty.cape.rotation.x = -0.12 - (t < 2.6 ? 0.35 + 0.1 * Math.sin(t * 13) : 0.08 * Math.abs(Math.sin(t * 2.1)));
  hood.cape.rotation.x = -0.3 - 0.15 * Math.abs(Math.sin(t * 11));
  for (const a of [bunty, guardA, guardB, ...HEROES.map((d) => d.a)]) if (a.ears) a.ears.forEach((e, k) => { e.rotation.x = -0.12 + 0.05 * Math.sin(t * 2 + k + a.seed) + 0.35 * S.ring(t, T.land, 3, 4) * 0.4 + 0.3 * S.ring(t, T.look, 3, 4); });
  flames.forEach((f, i) => { const s = 1 + 0.18 * Math.sin(t * 17 + i * 2.1) + 0.1 * Math.sin(t * 29 + i); f.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); });
  glowMat.opacity = 0.55 + 0.45 * Math.sin(t * 6);
});
stage.probe([...bunty.probes, ...hood.probes, ...HEROES.flatMap((d) => d.a.probes), scrollRoll, lassoLoop]);

// ------------------------------------------------------------------ effects
const fx = new S.FX(stage);
fx.dust(T.leap, [-7.95, HY + 0.02, HZ], {n: 8, speed: 1.0, size: 0.08, color: '#c9ad85'});
fx.dust(T.land, [-6.05, HY + 0.02, HZ], {n: 12, speed: 1.4, size: 0.1, color: '#c9ad85'}).ring(T.land, [-6.05, HY + 0.01, HZ], {r1: 0.9});
fx.dust(T.snag, [SN.x, SN.y, SN.z + 0.05], {n: 8, speed: 0.8, size: 0.05, color: '#d9c49a'});
fx.dust(T.punch, [BN[0], 1.5, -3.25], {n: 8, speed: 1.0, size: 0.05, color: '#d9c49a'});
fx.dust(T.gone + 0.5, [-3.7, 0.05, -5.7], {n: 10, speed: 1.2, size: 0.12, color: '#c9ad85'});
HEROES.forEach((d, i) => fx.dust(6.85 + i * 0.08, [d.P[0], 0.05, d.P[2]], {n: 6, speed: 1.0, size: 0.08, seed: 40 + i, color: '#c9ad85'}));
fx.sparks(T.open + 0.1, [BN[0], 1.4, BN[2] + 0.5], {n: 10, speed: 0.9, color: [3, 2.6, 1.6], gravity: 1});
stage.lookAt = (t, look) => {
  look.flash = 0.25 * S.pulse(t, T.land, 12) + 0.2 * S.pulse(t, T.punch, 12) + 0.3 * S.pulse(t, T.date, 10) + 0.25 * S.pulse(t, T.look, 12);
  look.saturation = 1.18 - 0.25 * S.clamp((t - T.open) / 0.5) * S.clamp((T.look + 0.4 - t) / 0.4);
};

// ------------------------------------------------------------------ camera
const K = (x, y, z) => [x, y, z];
const camHero = (d, t0, t1) => [   // camera sits on the wall side, low, looking up at the hero's face
  [t0, {pos: K(d.P[0] + (d.cx || 0.55), 0.85, -2.85), look: K(d.P[0], 1.5, d.P[2]), fov: 50, roll: 2}, 'inOut'],
  [t1 - 0.3, {pos: K(d.P[0] + (d.cx || 0.55) - 0.3, 0.8, -2.6), look: K(d.P[0], 1.55, d.P[2]), fov: 46, roll: -1}],
];
const keys = [
  [0.0, {pos: K(-8.2, 1.2, 3.4), look: K(-10.4, 2.3, -3.2), fov: 56, roll: -4}],
  [1.5, {pos: K(-7.4, 1.3, 2.9), look: K(-8.9, 2.5, -3.4), fov: 54, roll: 2}],
  [T.drop, {pos: K(-6.5, 1.5, 2.6), look: K(-7.0, 2.6, -3.8), fov: 54, roll: 3}, 'inOut'],
  [3.2, {pos: K(-4.9, 1.4, 2.4), look: K(-5.2, 2.5, -4.2), fov: 52, roll: -1}, 'inOut'],
  [T.gone, {pos: K(-4.6, 1.45, 2.0), look: K(-4.6, 2.5, -4.5), fov: 50, roll: 1}],
  [T.gone + 0.35, {pos: K(-5.1, 1.15, -3.85), look: K(-6.9, 1.95, -2.9), fov: 54, roll: -2}, 'inOut5'],
  [T.whip2, {pos: K(-5.3, 1.15, -3.85), look: K(-6.9, 1.95, -2.9), fov: 50, roll: 1}],
  [T.whip2 + 0.35, {pos: K(-3.2, 2.3, 4.6), look: K(-6.0, 1.0, -0.6), fov: 52, roll: -1}, 'inOut5'],
  [T.H[0] - 0.3, {pos: K(-4.4, 2.0, 4.1), look: K(-6.6, 1.0, -0.6), fov: 50, roll: 1}],
  ...camHero(HEROES[0], T.H[0], T.H[1]),
  ...camHero(HEROES[1], T.H[1], T.H[2]),
  ...camHero(HEROES[2], T.H[2], T.H[3]),
  ...camHero(HEROES[3], T.H[3], T.whip3),
  [T.whip3 + 0.35, {pos: K(-5.5, 1.5, -0.9), look: K(-6.6, 1.7, -3.0), fov: 46, roll: -2}, 'inOut5'],
  [T.grab - 0.3, {pos: K(-5.95, 1.8, -1.9), look: K(-6.4, 1.85, -3.2), fov: 40, roll: 1}, 'inOut'],
  [14.85, {pos: K(-6.7, 1.6, -0.5), look: K(-6.9, 1.45, -2.85), fov: 45, roll: -1}, 'inOut'],
  [T.open + 0.3, {pos: K(-6.8, 1.6, -0.75), look: K(-6.9, 1.45, -2.85), fov: 43, roll: 1}],
  [T.date + 0.15, {pos: K(-6.9, 1.45, -0.3), look: K(-6.9, 1.28, -2.4), fov: 42, roll: -1}, 'inOut'],
  [18.3, {pos: K(-6.55, 1.5, -0.45), look: K(-6.9, 1.3, -2.4), fov: 41, roll: 2}, 'inOut'],
  [T.look - 0.35, {pos: K(-6.75, 1.45, -0.6), look: K(-6.9, 1.28, -2.4), fov: 39, roll: -1}, 'inOut'],
  [T.look, {pos: K(-6.75, 1.75, -1.1), look: K(-6.9, 1.85, -2.85), fov: 44, roll: -2}, 'inOut5'],
  [T.wide - 0.05, {pos: K(-6.8, 1.7, -1.3), look: K(-6.9, 1.85, -2.85), fov: 41, roll: 1}],
  [T.wide + 0.35, {pos: K(-7.0, 2.8, 6.6), look: K(-7.0, 1.2, -1.6), fov: 54, roll: 0}, 'inOut5'],
  [T.whip4, {pos: K(-7.0, 2.6, 5.7), look: K(-7.0, 1.2, -1.6), fov: 53, roll: 1}],
  [T.whip4 + 1.2, {pos: K(-6.6, 4.6, 2.6), look: K(-6.9, 1.0, -2.6), fov: 50, roll: 0}, 'inOut'],
  [DUR, {pos: K(-6.4, 5.8, 3.8), look: K(-6.9, 1.0, -2.6), fov: 50, roll: 1}],
];
stage.director = new S.Director(keys);
stage.director.shake(T.land, 0.05); stage.director.shake(T.snag, 0.02); stage.director.shake(T.punch, 0.06); stage.director.shake(T.date, 0.03); stage.director.shake(T.look, 0.04);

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
const ov = stage.overlay;
ov.insertAdjacentHTML('beforeend', `
<div id="ttl"><div class="a">AKHIRI JUNG · DAY 10 · PEECHHA</div><div class="b">PAKDO USE!</div></div>
<div id="vr"><div class="a">KAL KA VOTE</div><div class="row"><div class="v">🏃 PEECHHA 1</div><div class="v l">🛡️ PAHRA 0</div></div>
<div class="who"><span>@_.whos.r4jib ✓</span></div></div>
<div id="hc"><div class="s1"></div><div class="s2"></div><div class="no" id="hno"></div><div class="nm" id="hnm"></div><div class="tt" id="htt"></div><div class="st"><span id="hst"></span></div></div>
<div id="end"><div class="a">COMMENT KARO 👇</div><div class="row"><div class="v">🔥 JALAO</div><div class="or">ya</div><div class="v j">🎭 DHOKHA</div></div>
<div class="q">Naqsha jala do?<br>ya nakli naqsha wapas bhejo?</div></div>
<div id="tagask">TAG karo, agli entry<br>tumhare <em>DOST</em> ki ho sakti hai</div>
<div id="days"><span>⚔️ 15 DEC · 4 DIN BAAKI</span></div>
<div class="wm">akhiri_jung</div>`);
const $ = (id) => document.getElementById(id);
export const CAPS = [
  {t: 0.0, end: 1.05, text: 'Pakdo use!', hi: ['Pakdo']},
  {t: 1.05, end: 2.2, text: 'bhaagne mat dena!', hi: ['bhaagne']},
  {t: 4.85, end: 6.5, text: 'Tumne PEECHHA chuna', hi: ['PEECHHA']},
  {t: 6.55, end: 8.15, text: 'sirf ek vote...', hi: ['ek']},
  {t: 8.15, end: 9.15, text: 'par woh kaafi tha', hi: ['kaafi']},
  {t: 9.3, end: 10.4, text: 'Hero chaaron taraf', hi: ['Hero']},
  {t: 10.4, end: 11.25, text: 'daude...'},
  {t: 11.3, end: 12.5, text: 'par woh ja chuka tha'},
  {t: 13.2, end: 14.05, text: 'Ruko!', hi: true},
  {t: 14.08, end: 15.1, text: 'jaal mein', hi: ['jaal']},
  {t: 15.15, end: 15.95, text: 'kuch phansa hai!'},
  {t: 15.95, end: 17.75, text: 'Pandrah December...', hi: ['Pandrah', 'December...']},
  {t: 17.77, end: 19.5, text: 'aur darwaza'},
  {t: 19.53, end: 20.6, text: 'ANDAR se khulega!', hi: ['ANDAR']},
];
const caps = new S.Captions(ov, CAPS);
const ease = S.ease;
const CARD = (i) => [T.H[i] + 0.1, (i < 3 ? T.H[i + 1] : T.whip3) - 0.42];   // card fully on screen only while the camera holds
let curHero = -1;
stage.onFrame((t) => {
  for (const a of all) a.drawFace(t);
  caps.seek(t);
  const to = S.clamp((2.75 - t) / 0.2); $('ttl').style.opacity = to; $('ttl').style.transform = `scale(${1 + 0.04 * S.pulse(t, T.land, 8)})`;
  const vu = S.clamp((t - T.vote) / 0.2) * S.clamp((T.H[0] - 0.45 - t) / 0.2); $('vr').style.opacity = vu; $('vr').style.transform = `scale(${0.85 + 0.15 * ease.back(S.clamp((t - T.vote) / 0.3))})`;
  let hi = -1; HEROES.forEach((d, i) => { const [a, b] = CARD(i); if (t >= a && t < b) hi = i; });
  const hc = $('hc');
  if (hi !== curHero && hi >= 0) {
    const d = HEROES[hi], [rn, rc, ri] = RANK[d.r]; hc.className = d.king ? 'king' : '';
    $('hno').textContent = d.no; $('hnm').innerHTML = '<i style="font-style:normal;color:' + (d.king ? '#C81E1E' : '#FFD86A') + '">@</i>' + d.h.slice(1);
    $('htt').textContent = d.note; const st = $('hst'); st.style.background = rc; st.innerHTML = `<b style="color:${rc}">${ri}</b>${rn}`;
    const nm = $('hnm'); nm.style.transform = 'none'; const w = nm.scrollWidth; nm.style.transform = `skewY(-5deg) scaleX(${Math.min(1, 940 / w)})`;
  }
  curHero = hi;
  if (hi >= 0) { const [a, b] = CARD(hi), u = S.clamp((t - a) / 0.16), o = S.clamp((b - t) / 0.12);
    hc.style.opacity = Math.min(u, o); hc.style.transform = `scale(${0.92 + 0.08 * ease.back(u)})`; }
  else hc.style.opacity = 0;
  const eu = S.clamp((t - T.end) / 0.2); $('end').style.opacity = eu; $('end').style.transform = `scale(${0.8 + 0.2 * ease.back(eu)})`;
  const tu2 = S.clamp((t - (T.end + 2.6)) / 0.2); $('tagask').style.opacity = tu2; $('tagask').style.transform = `translateY(${(1 - ease.out(tu2)) * 40}px)`;
  const du = S.clamp((t - (T.end + 3.4)) / 0.2); $('days').style.opacity = du;
});
stage.start();
