/* Cricket Match in 3D for oceanofwisdom.site Kids' Corner.
   This file draws the game in three dimensions with three.js (MIT licence, bundled in by scripts/cricket3d/build.sh, so nothing is
   loaded from other websites). The rules, the score and the buttons stay in kids/js/cricket.js: each frame it hands this file a list of
   who stands where and what they are doing, and draws the score and buttons on top.
   World units are metres: x is the off side of a right-handed batter, z runs from the striker's stumps (0) to the bowler's (20),
   h is height. In three.js the picture is X = -x, Y = h, Z = z, so that the view is not mirrored. People are drawn a little larger
   than true size (PS), as in a picture book, so their faces show. */
import * as THREE from "three";

const W = 720, H = 880, PS = 1.6;
const FACE = {   // cut from the owner's AI-made cricket picture (see the page's note); centre and half-width of each face in the sheet
  ump: { x: 0, w: 296, h: 272, cx: 144, cy: 132, rx: 116, skin: "#eba380" },
  kp: { x: 304, w: 208, h: 184, cx: 104, cy: 92, rx: 84, skin: "#ba7250" },
  bat: { x: 520, w: 240, h: 232, cx: 120, cy: 108, rx: 100, skin: "#d8946a" }
};
let renderer, scene, camera, cvs, ov, figs = {}, faceTex = {}, stumpsG = [], ballM, ballSh, bailMs = [], crowdA, crowdB, crowdBase = [], screenTex;
let camPos, camTgt, shown = true, lastT = 0;
let P0 = new THREE.Vector3(-12, 10.5, 39.5), T0 = new THREE.Vector3(2, 0, 8);
if (/[?&]cam3d=close/.test(location.search)) { P0 = new THREE.Vector3(-0.8, 2.6, 5.5); T0 = new THREE.Vector3(-0.3, 2.1, 0.9); }
const V = (x, h, z) => new THREE.Vector3(-x, h, z);

function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));

function buildGround() {
  scene.background = canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3d8fe0"); gr.addColorStop(0.6, "#9fd3ff"); gr.addColorStop(1, "#e6f5ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  // the outfield: mown stripes
  const grass = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#4fae52" : "#5dbd5f"; g.fillRect(0, i * h / 16, w, h / 16); } });
  const field = new THREE.Mesh(new THREE.CircleGeometry(33.5, 128), lam(0xffffff, { map: grass }));
  field.rotation.x = -Math.PI / 2; field.position.set(0, 0, 10); scene.add(field);
  const beyond = new THREE.Mesh(new THREE.RingGeometry(33.5, 46, 128), lam(0x3f9a45)); beyond.rotation.x = -Math.PI / 2; beyond.position.set(0, -0.01, 10); scene.add(beyond);
  // the pitch, with the creases painted on
  const pitch = canvasTex(256, 2048, (g, w, h) => {
    g.fillStyle = "#d9bd8c"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = "rgba(150,110,60," + Math.random() * 0.12 + ")"; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    const zy = (z) => (z + 2) / 24 * h, xx = (x) => (x + 1.525) / 3.05 * w;
    g.strokeStyle = "#fff"; g.lineWidth = 6;
    [0, 20].forEach((z) => { g.beginPath(); g.moveTo(xx(-1.32), zy(z)); g.lineTo(xx(1.32), zy(z)); g.stroke(); });                          // bowling creases
    [1.22, 18.78].forEach((z) => { g.beginPath(); g.moveTo(0, zy(z)); g.lineTo(w, zy(z)); g.stroke(); });                                    // popping creases
    [[0, 1.22 + 1.2], [20 - 1.22 - 1.2, 20]].forEach((r) => [-1.32, 1.32].forEach((x) => { g.beginPath(); g.moveTo(xx(x), zy(r[0] - 0.9)); g.lineTo(xx(x), zy(r[1] + 0.9)); g.stroke(); })); // return creases
  });
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 24), lam(0xffffff, { map: pitch })); pm.rotation.x = -Math.PI / 2; pm.position.set(0, 0.012, 10); scene.add(pm);
  // the inner circle, dashed
  const pts = []; for (let a = 0; a <= 360; a += 3) pts.push(new THREE.Vector3(18 * Math.sin(a * Math.PI / 180), 0.02, 10 + 18 * Math.cos(a * Math.PI / 180)));
  const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.9, gapSize: 0.9, transparent: true, opacity: 0.7 })); ring.computeLineDistances(); scene.add(ring);
  // the rope and the boundary boards (plain colours, no advertising)
  const rope = new THREE.Mesh(new THREE.TorusGeometry(32, 0.11, 8, 200), lam(0xd0213a)); rope.rotation.x = Math.PI / 2; rope.position.set(0, 0.1, 10); scene.add(rope);
  const boards = canvasTex(2048, 64, (g, w, h) => { const cs = ["#c0392b", "#2471a3", "#f1c40f", "#1e8449", "#8e44ad", "#e67e22"]; for (let i = 0; i < 24; i++) { g.fillStyle = cs[i % 6]; g.fillRect(i * w / 24, 0, w / 24, h); g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(i * w / 24 + 10, h / 2 - 3, w / 24 - 20, 6); } });
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(34, 34, 1, 160, 1, true), lam(0xffffff, { map: boards, side: THREE.DoubleSide })); bd.position.set(0, 0.5, 10); scene.add(bd);
}

function buildStadium() {
  // the stands: a stepped bowl all round the ground
  const prof = [new THREE.Vector2(36, 0)]; for (let t = 0; t < 10; t++) { prof.push(new THREE.Vector2(36 + t * 2.1, 1.2 + t * 1.35)); prof.push(new THREE.Vector2(36 + (t + 1) * 2.1, 1.2 + t * 1.35)); }
  prof.push(new THREE.Vector2(57, 16)); prof.push(new THREE.Vector2(57.5, 0));
  const stands = new THREE.Mesh(new THREE.LatheGeometry(prof, 160), lam(0x8a97a6, { side: THREE.DoubleSide })); stands.position.set(0, 0, 10); scene.add(stands);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 2.2, 160, 1, true), lam(0x2d3436, { side: THREE.DoubleSide })); roof.position.set(0, 17, 10); scene.add(roof);
  // the crowd: many small people on the steps, in bright clothes
  const body = new THREE.BoxGeometry(0.55, 0.75, 0.4), head = new THREE.SphereGeometry(0.2, 8, 6), spots = [];
  for (let t = 0; t < 10; t++) { const r = 37 + t * 2.1, y = 1.2 + t * 1.35, n = Math.floor(2 * Math.PI * r / 0.95); for (let i = 0; i < n; i++) { const a = (i + (t % 2) * 0.5) / n * Math.PI * 2; if (Math.random() < 0.12) continue; spots.push([r * Math.sin(a), y, 10 + r * Math.cos(a), a]); } }
  crowdA = new THREE.InstancedMesh(body, lam(0xffffff), spots.length); crowdB = new THREE.InstancedMesh(head, lam(0xffffff), spots.length);
  const shirts = ["#e74c3c", "#f1c40f", "#3498db", "#2ecc71", "#e67e22", "#9b59b6", "#ecf0f1", "#1abc9c", "#fd79a8", "#ff7675"].map((c) => new THREE.Color(c)), skins = ["#f1c7a1", "#d9a477", "#b97a4f", "#8d5a36", "#e8b48c"].map((c) => new THREE.Color(c));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  spots.forEach((s, i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s[3]); m.compose(new THREE.Vector3(s[0], s[1] + 0.4, s[2]), q, new THREE.Vector3(1, 1, 1)); crowdA.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(s[0], s[1] + 0.95, s[2]), q, new THREE.Vector3(1, 1, 1)); crowdB.setMatrixAt(i, m);
    crowdA.setColorAt(i, shirts[(Math.random() * shirts.length) | 0]); crowdB.setColorAt(i, skins[(Math.random() * skins.length) | 0]); crowdBase.push(s); });
  scene.add(crowdA); scene.add(crowdB);
  // four floodlight towers
  [45, 135, 225, 315].forEach((deg) => { const a = deg * Math.PI / 180, x = 62 * Math.sin(a), z = 10 + 62 * Math.cos(a);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 34, 8), lam(0x95a5a6)); pole.position.set(x, 17, z); scene.add(pole);
    const lights = canvasTex(128, 64, (g, w, h) => { g.fillStyle = "#34495e"; g.fillRect(0, 0, w, h); g.fillStyle = "#fffbe6"; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(12 + i * 21, 12 + j * 20, 8, 0, 7); g.fill(); } });
    const head2 = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 0.6), [lam(0x34495e), lam(0x34495e), lam(0x34495e), lam(0x34495e), new THREE.MeshBasicMaterial({ map: lights }), lam(0x34495e)]);
    head2.position.set(x, 35, z); head2.lookAt(0, 0, 10); scene.add(head2); });
  // the big screen on the far side
  screenTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = "#101820"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffd23f"; g.font = "bold 44px system-ui,sans-serif"; g.textAlign = "center"; g.fillText("KIDS' CORNER", w / 2, 100); g.fillStyle = "#fff"; g.fillText("CRICKET MATCH", w / 2, 170); });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshBasicMaterial({ map: screenTex })); scr.position.set(22, 21, -40); scr.lookAt(P0); scene.add(scr);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(17, 9, 0.5), lam(0x2d3436)); frame.position.copy(scr.position); frame.quaternion.copy(scr.quaternion); frame.translateZ(-0.3); scene.add(frame);
}

function buildStumps() {
  const geo = new THREE.CylinderGeometry(0.019, 0.019, 0.71, 10), mat = lam(0xe2b06a), bailGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.11, 6);
  [0, 20].forEach((z, e) => {
    const g = new THREE.Group(); g.position.set(0, 0, z); g.scale.setScalar(PS); const ss = [];
    [-0.11, 0, 0.11].forEach((x) => { const s = new THREE.Mesh(geo, mat); s.position.set(x, 0.355, 0); g.add(s); ss.push(s); });
    const bails = [-0.055, 0.055].map((x) => { const b = new THREE.Mesh(bailGeo, lam(0xf2cf8f)); b.rotation.z = Math.PI / 2; b.position.set(x, 0.72, 0); g.add(b); return b; });
    scene.add(g); stumpsG.push({ g: g, ss: ss, bails: bails });
  });
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(bailGeo, lam(0xf2cf8f)); b.scale.setScalar(PS); b.visible = false; scene.add(b); bailMs.push(b); }
  ballM = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshLambertMaterial({ color: 0xc0392b, emissive: 0x330000 })); ballM.visible = false; scene.add(ballM);
  ballSh = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3 })); ballSh.rotation.x = -Math.PI / 2; ballSh.visible = false; scene.add(ballSh);
}

/* ---------- people ---------- */
const G = {
  cap: (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10), sphere: new THREE.SphereGeometry(1, 20, 14), half: new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 14), disc: new THREE.CircleGeometry(1, 20)
};
const GEO = { thigh: G.cap(0.085, 0.3), shin: G.cap(0.07, 0.3), upper: G.cap(0.055, 0.2), fore: G.cap(0.048, 0.19), sleeve: G.cap(0.075, 0.1), hips: G.cap(0.15, 0.12), shoe: G.cap(0.055, 0.16),
  torso: new THREE.LatheGeometry([[0, -0.02], [0.15, -0.02], [0.16, 0.08], [0.175, 0.2], [0.205, 0.34], [0.2, 0.42], [0.15, 0.48], [0.06, 0.5], [0, 0.5]].map((p) => new THREE.Vector2(p[0], p[1])), 24) };
function part(geo, mat, parent, x, y, z, sx, sy, sz) { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (sx) m.scale.set(sx, sy, sz); parent.add(m); return m; }
function faceMaterial(k) {
  if (!faceTex[k]) { const f = FACE[k]; faceTex[k] = new THREE.MeshLambertMaterial({ transparent: true, alphaTest: 0.35, map: null }); faceTex[k].userData.f = f; }
  return faceTex[k];
}
function makeFigure(kind) {
  const M = { shirt: lam(0xffffff), shirtD: lam(0xffffff), trou: lam(0xf4f1e6), skin: lam(0xe8b48c), shoe: lam(0xfafafa), pad: lam(0xffffff), glove: lam(0xf8f8f8), hair: lam(0x2b1a10), hat: lam(0xffffff), band: lam(0x1b1b1b) };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.scale.setScalar(PS);
  const sh = new THREE.Mesh(G.disc, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; sh.scale.set(0.42, 0.3, 1); root.add(sh);
  const hips = part(GEO.hips, M.trou, body, 0, 0.93, 0, 1, 1, 0.8); hips.rotation.z = Math.PI / 2;
  const legs = [1, -1].map((sd) => { const hip = new THREE.Group(); hip.position.set(0.1 * sd, 0.9, 0); body.add(hip);
    part(GEO.thigh, M.trou, hip, 0, -0.22, 0); const knee = new THREE.Group(); knee.position.y = -0.45; hip.add(knee);
    part(GEO.shin, M.trou, knee, 0, -0.2, 0); const shoe = part(GEO.shoe, M.shoe, knee, 0, -0.43, 0.05, 1.1, 0.8, 1); shoe.rotation.x = Math.PI / 2;
    const pad = part(G.box, M.pad, knee, 0, -0.2, 0.06, 0.17, 0.5, 0.08); pad.visible = false; const kneePad = part(G.sphere, M.band, knee, 0, 0, 0.06, 0.07, 0.07, 0.05); kneePad.visible = false;
    return { hip: hip, knee: knee, pad: pad, kneePad: kneePad, shoe: shoe }; });
  const torso = new THREE.Group(); torso.position.y = 0.93; body.add(torso);
  part(GEO.torso, M.shirt, torso, 0, 0.04, 0, 1.15, 1, 0.78);
  const collar = part(G.cyl, M.shirtD, torso, 0, 0.53, 0, 0.1, 0.05, 0.08);
  const tie = part(G.box, M.band, torso, 0, 0.35, 0.125, 0.04, 0.26, 0.01); tie.visible = false;
  part(G.cyl, M.skin, torso, 0, 0.58, 0, 0.05, 0.1, 0.05);
  const headG = new THREE.Group(); headG.position.y = 0.74; torso.add(headG);
  part(G.sphere, M.skin, headG, 0, 0, 0, 0.13, 0.15, 0.13);
  const hair = part(G.half, M.hair, headG, 0, 0.01, -0.01, 0.138, 0.15, 0.138);
  const face = part(new THREE.PlaneGeometry(1, 1), faceMaterial("kp"), headG, 0, 0, 0.133); face.visible = false;
  const helmet = new THREE.Group(); headG.add(helmet); part(G.half, M.shirt, helmet, 0, 0.055, -0.01, 0.16, 0.135, 0.165);
  part(G.sphere, M.shirt, helmet, 0, 0.03, -0.06, 0.15, 0.12, 0.11);                                              // the back of the helmet
  [1, -1].forEach((sd) => part(G.sphere, M.shirt, helmet, 0.13 * sd, -0.03, -0.01, 0.035, 0.08, 0.075));          // ear guards
  const peak = part(G.half, M.shirtD, helmet, 0, 0.07, 0.12, 0.15, 0.016, 0.08); peak.rotation.x = -0.15;
  const grill = lam(0x9aa0a6); [-0.045, -0.09].forEach((y) => { const b = part(G.cyl, grill, helmet, 0, y, 0.15, 0.005, 0.24, 0.005); b.rotation.z = Math.PI / 2; });
  [-0.07, 0, 0.07].forEach((x) => part(G.cyl, grill, helmet, x, -0.07, 0.152, 0.004, 0.07, 0.004));
  helmet.visible = false;
  const cap = new THREE.Group(); headG.add(cap); part(G.half, M.shirt, cap, 0, 0.055, 0, 0.14, 0.12, 0.14); part(G.cyl, M.shirtD, cap, 0, 0.07, 0.12, 0.095, 0.01, 0.1); cap.visible = false;
  const hat = new THREE.Group(); headG.add(hat); part(G.cyl, M.hat, hat, 0, 0.06, 0, 0.27, 0.015, 0.27); part(G.cyl, M.hat, hat, 0, 0.13, 0, 0.13, 0.13, 0.13); part(G.cyl, M.band, hat, 0, 0.09, 0, 0.133, 0.035, 0.133); hat.visible = false;
  const arms = [1, -1].map((sd) => { const s = new THREE.Group(); s.position.set(0.26 * sd, 0.45, 0); torso.add(s);
    part(GEO.upper, M.skin, s, 0, -0.15, 0); part(GEO.sleeve, M.shirt, s, 0, -0.06, 0);
    const el = new THREE.Group(); el.position.y = -0.3; s.add(el); part(GEO.fore, M.skin, el, 0, -0.13, 0);
    const hand = part(G.sphere, M.skin, el, 0, -0.27, 0, 0.055, 0.055, 0.055); return { s: s, el: el, hand: hand }; });
  // the bat hangs from a pivot in front of the batter's middle and swings round
  const batPivot = new THREE.Group(); batPivot.position.set(0, 0.12, 0.22); torso.add(batPivot);
  const bat = new THREE.Group(); batPivot.add(bat); part(G.cyl, lam(0xb5242d), bat, 0, -0.12, 0, 0.02, 0.26, 0.02);
  part(G.box, lam(0xecc985), bat, 0, -0.55, 0, 0.11, 0.6, 0.04); bat.visible = false;
  const gl = [0, 1].map((i) => part(G.sphere, M.glove, batPivot, i ? -0.03 : 0.03, i ? -0.02 : -0.1, 0, 0.07, 0.07, 0.07)); gl.forEach((g) => { g.visible = false; });
  scene.add(root);
  return { root, body, torso, legs, arms, headG, hair, face, helmet, cap, hat, tie, batPivot, bat, gl, M, kind: "" };
}
function col(m, c) { m.color.set(c); }
function shade(hex, f) { const c = new THREE.Color(hex); if (f < 0) c.multiplyScalar(1 + f); else c.lerp(new THREE.Color(0xffffff), f); return c; }
function faceTexture(k) {
  const mat = faceMaterial(k); if (mat.map || !faceImg.complete || !faceImg.naturalWidth) return mat;
  const f = FACE[k], c = document.createElement("canvas"); c.width = f.w; c.height = f.h; c.getContext("2d").drawImage(faceImg, f.x, 0, f.w, f.h, 0, 0, f.w, f.h);
  mat.map = new THREE.CanvasTexture(c); mat.map.colorSpace = THREE.SRGBColorSpace; mat.needsUpdate = true; return mat;
}
let faceImg = null;
function styleFigure(F, o) {
  const key = (o.umpire ? "u" : o.helmet ? "b" : o.gloves ? "k" : o.cap ? "c" : "n") + (o.col || "");
  if (F.kind !== key) {
    F.kind = key; const team = o.col || "#888888";
    // in 3D every player wears the clear face from the picture (the batter's face there already has a helmet painted on)
    const fk = o.umpire ? "ump" : "kp", skin = FACE[fk].skin;
    col(F.M.skin, skin); col(F.M.shirt, o.umpire ? "#f7f7f4" : team); col(F.M.shirtD, o.umpire ? "#ffffff" : shade(team, -0.3));
    col(F.M.trou, o.umpire ? "#262b30" : "#f4f1e6"); col(F.M.shoe, o.umpire ? "#1a1a1a" : "#fafafa");
    F.face.material = faceTexture(fk); const f = FACE[fk], k = 0.13 * 1.08 / f.rx;
    F.face.scale.set(f.w * k, f.h * k, 1); F.face.position.set((f.w / 2 - f.cx) * k, (f.cy - f.h / 2) * k, 0.128);
    F.helmet.visible = !!o.helmet; F.cap.visible = !!o.cap && !o.helmet; F.hat.visible = !!o.umpire; F.tie.visible = !!o.umpire; F.hair.visible = !o.helmet;
    F.legs.forEach((l) => { l.pad.visible = !!o.pads; l.kneePad.visible = !!o.umpire; });
    F.bat.visible = !!o.bat; F.gl.forEach((g) => { g.visible = !!o.bat; }); F.fk = fk;
  }
  if (!F.face.material.map) F.face.material = faceTexture(F.fk);
  F.face.visible = !!F.face.material.map;
}
function poseFigure(F, o, now) {
  const run = !!o.run, ph = now * 11, L = F.legs, A = F.arms;
  let bodyY = 0, lean = 0;
  L.forEach((l, i) => { const s = run ? Math.sin(ph + i * Math.PI) : 0; l.hip.rotation.x = s * 0.7; l.knee.rotation.x = run ? 0.35 + Math.max(0, -s) * 0.9 : 0.05; });
  // arms: [left, right], rotation.z raises them out to the side; rotation.x swings them forward
  let a = [[0.12, 0], [-0.12, 0]];
  if (run) a = [[0.15, Math.sin(ph) * 0.7], [-0.15, -Math.sin(ph) * 0.7]];
  if (o.crouch) { bodyY = -0.33; lean = 0.55; L.forEach((l) => { l.hip.rotation.x = -1.25; l.knee.rotation.x = 1.9; }); a = [[0.2, -1.3], [-0.2, -1.3]]; }
  if (o.appeal || o.cheer) a = [[2.7, 0], [-2.7, 0]];
  if (o.umpire && o.sig && now - o.sig.at < 2.2) { const sg = o.sig.s, w = Math.sin(now * 8);
    a = sg === "out" ? [[0.1, 0], [-0.1, -3.0]] : sg === "six" ? [[2.9, 0], [-2.9, 0]] : sg === "wide" ? [[1.55, 0], [-1.55, 0]] : sg === "noball" ? [[0.1, 0], [-1.55, 0]] : sg === "four" ? [[0.1, 0], [-1.3, -0.9 + w * 0.6]] : sg === "tv" ? [[2.1, 0], [-2.1, 0]] : a; }
  else if (o.umpire) a = [[0.25, -0.2], [-0.25, -0.2]];
  if (o.bowl >= 0) { const k = Math.max(0, (o.bowl - 0.75) / 0.25); a = [[0.5, -0.8 - k * 1.5], [-0.1, k * Math.PI * 2]]; }
  A.forEach((arm, i) => { arm.s.rotation.set(a[i][1], 0, a[i][0]); arm.el.rotation.x = o.bowl >= 0 ? 0 : -0.25; });
  // the bat
  if (o.bat) {
    let th = -0.3; if (o.swing >= 0) { const k = o.swing; th = k < 0.25 ? -0.3 - 1.9 * (k / 0.25) : -2.2 + (k - 0.25) / 0.75 * 4.4; }
    if (run) th = 0.5; if (o.cheer) th = 2.8;
    F.batPivot.rotation.set(0, 0, th); F.bat.rotation.x = 0.15;
    if (!o.cheer) A.forEach((arm, i) => { arm.s.rotation.set(-0.75, 0, (i ? -0.28 : 0.28) + th * 0.35); arm.el.rotation.x = -0.35; });
  }
  // a batter at the crease stands side-on but turns his head to watch the bowler (his left shoulder points down the pitch)
  F.headG.rotation.y = o.bat && !run && o.headTurn ? 1.25 : 0;
  F.body.position.y = bodyY; F.torso.rotation.x = lean;
}

/* ---------- the camera ---------- */
function project(x, z, h) { const v = V(x, (h || 0) * PS, z).project(camera); const d = camera.position.distanceTo(V(x, (h || 0) * PS, z)); const s = H / (2 * Math.tan(camera.fov * Math.PI / 360) * d); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, s: s }; }
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function ground(sx, sy) { ray.setFromCamera(new THREE.Vector2(sx / W * 2 - 1, -(sy / H * 2 - 1)), camera); const p = new THREE.Vector3(); if (!ray.ray.intersectPlane(plane, p)) return null; return { x: -p.x, z: p.z }; }

function fit() {
  const r = ov.getBoundingClientRect(); if (!r.width) return; const w = Math.round(r.width), h = Math.round(r.height);
  if (w !== fit.w || h !== fit.h) { fit.w = w; fit.h = h; renderer.setSize(w, h, false); }
}
function render(S) {
  if (!shown) return; fit();
  const now = S.now, dt = Math.min(0.1, Math.max(0, now - (lastT || now))); lastT = now;
  // follow the ball when it is hit; come back for the next ball
  const k = 1 - Math.exp(-dt * 2.6);
  let tg = T0.clone(), ps = P0.clone();
  if (S.wide && S.ball) { const b = V(S.ball.x, 0, S.ball.z); const d = Math.hypot(b.x, b.z - 10); if (d > 30) b.multiplyScalar(1).setZ(10 + (b.z - 10) * 30 / d).setX(b.x * 30 / d); tg = T0.clone().lerp(b, 0.75); ps = tg.clone().add(P0.clone().sub(T0).multiplyScalar(1.45)); ps.y += 6; }
  camTgt.lerp(tg, k); camPos.lerp(ps, k); camera.position.copy(camPos); camera.lookAt(camTgt);
  // people
  const seen = {};
  S.items.forEach((it) => {
    if (it.k !== "p") return; const o = it.o, key = o.key || ("p" + it.x + it.z); seen[key] = 1;
    let F = figs[key]; if (!F) F = figs[key] = makeFigure();
    F.root.visible = true; F.root.position.copy(V(it.x, 0, it.z));
    const lk = o.look || [0, -1]; F.root.rotation.y = Math.atan2(-lk[0], lk[1]);
    styleFigure(F, o); poseFigure(F, o, now);
  });
  Object.keys(figs).forEach((k2) => { if (!seen[k2]) figs[k2].root.visible = false; });
  // stumps, bails and ball
  stumpsG.forEach((sg, e) => { const down = S.stumpsDown && S.stumpsDown[e]; sg.ss.forEach((s, i) => { s.rotation.z = down ? (i - 1) * 0.35 : 0; s.rotation.x = down ? -0.25 : 0; }); sg.bails.forEach((b) => { b.visible = !down; }); });
  bailMs.forEach((b, i) => { const d = S.bails && S.bails[i]; b.visible = !!d; if (d) { b.position.copy(V(d.x, d.h * PS, d.z)); b.rotation.set(now * 7 + i, 0, now * 5); } });
  if (S.ball) { ballM.visible = ballSh.visible = true; ballM.position.copy(V(S.ball.x, S.ball.h * PS + 0.075, S.ball.z)); ballSh.position.copy(V(S.ball.x, 0.02, S.ball.z)); } else ballM.visible = ballSh.visible = false;
  // a cheering crowd after a four or a six
  if (S.crowd > 0.05) { const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < crowdBase.length; i += 1) { const s = crowdBase[i], j = Math.max(0, Math.sin(now * 9 + i * 1.7)) * 0.45 * S.crowd; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s[3]);
      m.compose(new THREE.Vector3(s[0], s[1] + 0.4 + j, s[2]), q, new THREE.Vector3(1, 1, 1)); crowdA.setMatrixAt(i, m); m.compose(new THREE.Vector3(s[0], s[1] + 0.95 + j, s[2]), q, new THREE.Vector3(1, 1, 1)); crowdB.setMatrixAt(i, m); }
    crowdA.instanceMatrix.needsUpdate = crowdB.instanceMatrix.needsUpdate = true; render.calm = false; }
  else if (!render.calm) { render.calm = true; S.crowd = 0; const m = new THREE.Matrix4(), q = new THREE.Quaternion(); crowdBase.forEach((s, i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), s[3]); m.compose(new THREE.Vector3(s[0], s[1] + 0.4, s[2]), q, new THREE.Vector3(1, 1, 1)); crowdA.setMatrixAt(i, m); m.compose(new THREE.Vector3(s[0], s[1] + 0.95, s[2]), q, new THREE.Vector3(1, 1, 1)); crowdB.setMatrixAt(i, m); }); crowdA.instanceMatrix.needsUpdate = crowdB.instanceMatrix.needsUpdate = true; }
  renderer.render(scene, camera);
}

function init(overlay) {
  try {
    ov = overlay; cvs = document.createElement("canvas"); cvs.className = "cm-3d"; cvs.setAttribute("aria-hidden", "true");
    ov.parentNode.insertBefore(cvs, ov); ov.classList.add("cm-over3d");
    renderer = new THREE.WebGLRenderer({ canvas: cvs, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(/Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 1.5 : 2, window.devicePixelRatio || 1));
  } catch (e) { if (cvs && cvs.parentNode) cvs.parentNode.removeChild(cvs); if (ov) ov.classList.remove("cm-over3d"); return null; }
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(36, W / H, 0.5, 500); camera.setViewOffset(W, H, 0, 50, W, H);
  camPos = P0.clone(); camTgt = T0.clone(); camera.position.copy(P0); camera.lookAt(T0);
  scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x4d7a3a, 1.35));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(-30, 60, 25); scene.add(sun);
  faceImg = new Image(); faceImg.src = "/kids/img/cricket-faces-3d.png";
  buildGround(); buildStadium(); buildStumps();
  return { project: project, ground: ground, render: render,
    show: function () { shown = true; cvs.style.display = ""; ov.classList.add("cm-over3d"); }, hide: function () { shown = false; cvs.style.display = "none"; ov.classList.remove("cm-over3d"); } };
}
window.Cricket3D = { init: init, PS: PS };
