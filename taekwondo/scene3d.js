// Taekwondo Journey: the 3D dojang (training hall) and the people in it.

const view = document.getElementById("view");
const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe8dccb);
const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.05, 200);

const hemi = new THREE.HemisphereLight(0xfff6ea, 0x8a7a68, 0.75);
const sun = new THREE.DirectionalLight(0xfff2dc, 0.75);
sun.position.set(-6, 12, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
sun.shadow.bias = -0.0005;
scene.add(hemi, sun);

const G = {
  cyl: new THREE.CylinderGeometry(1, 1, 1, 18),
  sph: new THREE.SphereGeometry(1, 22, 16),
  box: new THREE.BoxGeometry(1, 1, 1),
};
const mat = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, o || {}));
function part(geo, m, sx, sy, sz, x, y, z, parent) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.scale.set(sx, sy, sz);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (parent) parent.add(mesh);
  return mesh;
}
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = t => Math.max(0, Math.min(1, t));
const ease = t => { t = clamp01(t); return t * t * (3 - 2 * t); };

// ================= The dojang =================

const ROOM_W = 18, ROOM_D = 14, ROOM_H = 5;
const floorTex = canvasTex(512, 512, (x, w, h) => {
  for (let i = 0; i < 8; i++) {
    x.fillStyle = ["#c89a62", "#bf8f58", "#d0a26a", "#c49460"][i % 4];
    x.fillRect(0, i * 64, w, 64);
    x.fillStyle = "#00000022"; x.fillRect(0, i * 64, w, 2);
    x.fillRect(((i * 197) % 400) + 40, i * 64, 2, 64);
  }
});
floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
floorTex.repeat.set(4, 3);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.6 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
scene.add(floor);

// The training mats: blue in the middle, red round the edge
const matRed = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 9.4), mat(0xc0383a, { roughness: 0.9 }));
matRed.rotation.x = -Math.PI / 2; matRed.position.y = 0.012; matRed.receiveShadow = true; scene.add(matRed);
const matBlue = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 8.2), mat(0x2f5fb0, { roughness: 0.9 }));
matBlue.rotation.x = -Math.PI / 2; matBlue.position.y = 0.02; matBlue.receiveShadow = true; scene.add(matBlue);

const wallMat = mat(0xf2ebe0, { roughness: 0.95 });
[[0, ROOM_H / 2, -ROOM_D / 2, 0], [-ROOM_W / 2, ROOM_H / 2, 0, Math.PI / 2], [ROOM_W / 2, ROOM_H / 2, 0, -Math.PI / 2]].forEach(([x, y, z, r]) => {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(r ? ROOM_D : ROOM_W, ROOM_H), wallMat);
  w.position.set(x, y, z); w.rotation.y = r; w.receiveShadow = true; scene.add(w);
});
// Wooden strip along the bottom of the walls
part(G.box, mat(0x8a5a32), ROOM_W, 0.25, 0.05, 0, 0.125, -ROOM_D / 2 + 0.03, scene);
part(G.box, mat(0x8a5a32), 0.05, 0.25, ROOM_D, -ROOM_W / 2 + 0.03, 0.125, 0, scene);
part(G.box, mat(0x8a5a32), 0.05, 0.25, ROOM_D, ROOM_W / 2 - 0.03, 0.125, 0, scene);

// The big mirror on the right wall
const mirrorTex = canvasTex(256, 128, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#cfe0ea"); g.addColorStop(0.45, "#eef6fa"); g.addColorStop(0.55, "#b8ccd8"); g.addColorStop(1, "#dbe8ef");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
});
const mirror = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.6), new THREE.MeshStandardMaterial({ map: mirrorTex, metalness: 0.4, roughness: 0.1 }));
mirror.position.set(ROOM_W / 2 - 0.04, 1.7, 0); mirror.rotation.y = -Math.PI / 2; scene.add(mirror);

// A Korean flag and a Taekwondo banner on the front wall
const flagTex = canvasTex(360, 240, (x, w, h) => {
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, r = 60;
  x.save(); x.translate(cx, cy); x.rotate(Math.atan2(2, 3));
  x.fillStyle = "#cd2e3a"; x.beginPath(); x.arc(0, 0, r, Math.PI, 0); x.fill();
  x.fillStyle = "#0047a0"; x.beginPath(); x.arc(0, 0, r, 0, Math.PI); x.fill();
  x.fillStyle = "#cd2e3a"; x.beginPath(); x.arc(-r / 2, 0, r / 2, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#0047a0"; x.beginPath(); x.arc(r / 2, 0, r / 2, 0, Math.PI * 2); x.fill();
  x.restore();
  // The four black trigrams in the corners
  const tri = (px, py, ang, pattern) => {
    x.save(); x.translate(px, py); x.rotate(ang); x.fillStyle = "#000";
    pattern.forEach((broken, i) => {
      const y = -18 + i * 14;
      if (broken) { x.fillRect(-22, y, 19, 9); x.fillRect(3, y, 19, 9); } else x.fillRect(-22, y, 44, 9);
    });
    x.restore();
  };
  const a = Math.atan2(2, 3);
  tri(70, 52, -a + Math.PI / 2, [0, 0, 0]); tri(290, 188, -a + Math.PI / 2, [1, 1, 1]);
  tri(290, 52, a + Math.PI / 2, [1, 0, 1]); tri(70, 188, a + Math.PI / 2, [0, 1, 0]);
});
const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshStandardMaterial({ map: flagTex }));
flag.position.set(-3.2, 3.2, -ROOM_D / 2 + 0.03); scene.add(flag);
const bannerTex = canvasTex(512, 256, (x, w, h) => {
  x.fillStyle = "#1e2a44"; x.fillRect(0, 0, w, h);
  x.strokeStyle = "#e0b860"; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20);
  x.fillStyle = "#ffffff"; x.textAlign = "center";
  x.font = "bold 84px 'Noto Sans KR', sans-serif"; x.fillText("태권도", w / 2, 118);
  x.font = "bold 48px Montserrat, sans-serif"; x.fillStyle = "#e0b860"; x.fillText("TAEKWONDO", w / 2, 200);
});
const banner = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshStandardMaterial({ map: bannerTex }));
banner.position.set(0, 3.2, -ROOM_D / 2 + 0.03); scene.add(banner);
const tenetTex = canvasTex(320, 420, (x, w, h) => {
  x.fillStyle = "#fffaf0"; x.fillRect(0, 0, w, h);
  x.strokeStyle = "#c0383a"; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  x.fillStyle = "#1e2a44"; x.textAlign = "center";
  x.font = "bold 30px Montserrat, sans-serif"; x.fillText("TENETS", w / 2, 60);
  x.font = "24px Montserrat, sans-serif";
  TENETS.forEach((t, i) => x.fillText(t, w / 2, 120 + i * 60));
});
const tenets = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.45), new THREE.MeshStandardMaterial({ map: tenetTex }));
tenets.position.set(3.2, 3.1, -ROOM_D / 2 + 0.03); scene.add(tenets);

// Windows on the left wall
for (let i = -1; i <= 1; i++) {
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), new THREE.MeshBasicMaterial({ color: 0xcfeaff }));
  win.position.set(-ROOM_W / 2 + 0.04, 2.8, i * 4); win.rotation.y = Math.PI / 2; scene.add(win);
  part(G.box, mat(0x8a5a32), 0.06, 1.7, 0.08, -ROOM_W / 2 + 0.06, 2.8, i * 4, scene);
}

// A rack showing every belt colour on the back-left wall
const rackBelts = [];
{
  const rack = new THREE.Group();
  rack.position.set(-6.2, 2.2, -ROOM_D / 2 + 0.12);
  scene.add(rack);
  part(G.cyl, mat(0x6a4a2a), 0.04, 3.2, 0.04, 0, 0.35, 0, rack).rotation.z = Math.PI / 2;
  const shown = [0, 2, 4, 7, 9, 11, 27];
  shown.forEach((b, i) => {
    const belt = BELTS[b];
    const m = part(G.box, mat(belt.color), 0.09, 0.7, 0.025, -1.4 + i * 0.47, 0, 0, rack);
    if (belt.bars) for (let k = 0; k < Math.min(belt.bars, 9); k++) part(G.box, mat(0xe0b040, { metalness: 0.5 }), 0.095, 0.02, 0.03, -1.4 + i * 0.47, -0.3 + k * 0.035, 0, rack);
    rackBelts.push(m);
  });
}

// ================= People =================
// Each person is built from smooth shapes, with joints that can bend.
// Poses say which way each bone points: [x, y, z], where +x is the person's left, +y up, +z forward.

const DOWN = new THREE.Vector3(0, -1, 0);
const UA = 0.29, FA = 0.27, TH = 0.44, SH = 0.44;

// Soft woven fabric for the dobok
const fabricTex = canvasTex(128, 128, (x, w, h) => {
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { x.fillStyle = "rgba(120,120,110," + (Math.random() * 0.06) + ")"; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  for (let i = 0; i < 6; i++) {
    const gx = Math.random() * w, g = x.createLinearGradient(gx - 8, 0, gx + 8, 0);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(90,90,80,0.08)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g; x.fillRect(gx - 8, 0, 16, h);
  }
});
fabricTex.wrapS = fabricTex.wrapT = THREE.RepeatWrapping;
// Shapes for the dobok: sleeves and trousers get wider at the ends, the jacket flares at the bottom
const CLOTH = {
  jacket: new THREE.CylinderGeometry(0.2, 0.208, 0.44, 28),
  skirt: new THREE.CylinderGeometry(0.209, 0.232, 0.17, 28),
  trim: new THREE.CylinderGeometry(0.233, 0.234, 0.03, 28),
  sleeveUp: new THREE.CylinderGeometry(0.058, 0.064, UA, 18),
  sleeveLow: new THREE.CylinderGeometry(0.062, 0.074, 0.2, 18),
  pantUp: new THREE.CylinderGeometry(0.086, 0.08, TH, 18),
  pantLow: new THREE.CylinderGeometry(0.078, 0.094, SH - 0.04, 18),
};

function makePerson(o) {
  const f = { root: new THREE.Group() };
  const white = new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.92, map: fabricTex });
  f.whiteMat = white;
  const skin = mat(o.skin || 0xe8b890), hair = mat(o.hair || 0x2b1d14), dark = mat(0x1a1008);
  f.body = new THREE.Group(); f.root.add(f.body);
  f.hips = new THREE.Group(); f.body.add(f.hips);
  part(G.sph, white, 0.18, 0.12, 0.13, 0, 0, 0, f.hips);
  f.torso = new THREE.Group(); f.hips.add(f.torso);
  part(CLOTH.jacket, white, 1, 1, 0.7, 0, 0.27, 0, f.torso);
  part(G.sph, white, 0.23, 0.1, 0.15, 0, 0.47, 0, f.torso);
  part(G.sph, skin, 0.05, 0.09, 0.03, 0, 0.47, 0.12, f.torso);   // the V-neck of the jacket
  // Crossed-over lapels make the V
  f.lapelMat = new THREE.MeshStandardMaterial({ color: 0xe4e4dc, roughness: 0.9, map: fabricTex });
  [[1, -0.34], [-1, 0.34]].forEach(([sx, rz]) => {
    const l = part(G.box, f.lapelMat, 0.04, 0.3, 0.012, 0.045 * sx, 0.37, 0.137, f.torso);
    l.rotation.z = rz; l.rotation.x = -0.12;
  });
  // The bottom of the jacket swings and flares (it hangs from just under the belt)
  f.skirt = new THREE.Group(); f.skirt.position.y = 0.025; f.torso.add(f.skirt);
  f.skirtMesh = part(CLOTH.skirt, white, 1, 1, 0.72, 0, -0.085, 0, f.skirt);
  f.trim = part(CLOTH.trim, dark, 1, 1, 0.72, 0, -0.16, 0, f.skirt);
  f.trim.visible = !!o.trim;
  part(G.cyl, skin, 0.055, 0.1, 0.055, 0, 0.56, 0, f.torso);
  f.head = new THREE.Group(); f.head.position.y = 0.68; f.torso.add(f.head);
  part(G.sph, skin, 0.115, 0.13, 0.12, 0, 0, 0, f.head);
  const hairCap = part(G.sph, hair, 0.122, 0.1, 0.125, 0, 0.045, -0.01, f.head);
  if (o.longHair) part(G.sph, hair, 0.11, 0.16, 0.08, 0, -0.04, -0.07, f.head);
  part(G.sph, dark, 0.018, 0.022, 0.012, 0.042, 0.01, 0.112, f.head);
  part(G.sph, dark, 0.018, 0.022, 0.012, -0.042, 0.01, 0.112, f.head);
  part(G.sph, skin, 0.02, 0.025, 0.025, 0, -0.025, 0.12, f.head);
  part(G.sph, skin, 0.025, 0.035, 0.02, 0.115, 0, 0, f.head);
  part(G.sph, skin, 0.025, 0.035, 0.02, -0.115, 0, 0, f.head);
  // Belt
  f.beltGroup = new THREE.Group(); f.beltGroup.position.y = 0.035; f.torso.add(f.beltGroup);
  // Arms
  [["L", 1], ["R", -1]].forEach(([s, sx]) => {
    const up = new THREE.Group(); up.position.set(0.22 * sx, 0.45, 0); f.torso.add(up);
    part(G.sph, white, 0.065, 0.065, 0.065, 0, 0, 0, up);
    const sUp = part(CLOTH.sleeveUp, white, 1, 1, 1, 0, -UA / 2, 0, up);
    const fore = new THREE.Group(); fore.position.y = -UA; up.add(fore);
    part(G.sph, white, 0.056, 0.056, 0.056, 0, 0, 0, fore);
    const sLow = part(CLOTH.sleeveLow, white, 1, 1, 1, 0, -0.1, 0, fore);
    part(G.cyl, skin, 0.036, 0.11, 0.036, 0, -0.2, 0, fore);
    part(G.sph, skin, 0.048, 0.052, 0.045, 0, -FA, 0, fore);
    part(G.cyl, skin, 0.034, 0.06, 0.034, 0, -0.21, 0, fore);
    f["up" + s] = up; f["fore" + s] = fore;
    f["sleeves" + s] = [sUp, sLow];
  });
  // Legs
  [["L", 1], ["R", -1]].forEach(([s, sx]) => {
    const th = new THREE.Group(); th.position.set(0.095 * sx, 0, 0); f.hips.add(th);
    part(G.sph, white, 0.085, 0.085, 0.085, 0, 0, 0, th);
    const pUp = part(CLOTH.pantUp, white, 1, 1, 1, 0, -TH / 2, 0, th);
    const sh = new THREE.Group(); sh.position.y = -TH; th.add(sh);
    part(G.sph, white, 0.075, 0.075, 0.075, 0, 0, 0, sh);
    const pLow = part(CLOTH.pantLow, white, 1, 1, 1, 0, -(SH - 0.04) / 2, 0, sh);
    part(G.cyl, skin, 0.042, 0.08, 0.042, 0, -SH + 0.04, 0, sh);
    part(G.sph, skin, 0.045, 0.035, 0.11, 0, -SH - 0.01, 0.05, sh);
    f["th" + s] = th; f["sh" + s] = sh;
    f["pants" + s] = [pUp, pLow];
  });
  f.pose = clonePose(POSES.attention);
  f.anim = null;
  f.yaw = 0;
  f.root.traverse(m => { if (m.isMesh) m.castShadow = true; });
  scene.add(f.root);
  setBelt(f, o.belt || 0);
  applyPose(f, f.pose);
  return f;
}

function setBelt(f, i) {
  const g = f.beltGroup;
  while (g.children.length) g.remove(g.children[0]);
  const b = BELTS[i];
  const cloth = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, side: THREE.DoubleSide });
  const m = cloth(b.color);
  const halfM = b.half ? cloth(b.half) : null;
  // A flat band, wrapped round twice
  const band = (mm, h, y, r) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 44, 1, true), mm);
    ring.scale.set(1, 1, 0.72); ring.position.y = y; ring.castShadow = true; g.add(ring);
  };
  [0.223, 0.228].forEach((r, k) => {
    if (halfM) { band(halfM, 0.023, 0.0115 - k * 0.003, r); band(m, 0.023, -0.0115 - k * 0.003, r); }
    else band(m, 0.046, -k * 0.003, r);
  });
  // The knot
  part(G.sph, m, 0.052, 0.034, 0.026, 0, 0.004, 0.17, g);
  part(G.box, m, 0.075, 0.024, 0.02, 0, -0.012, 0.172, g);
  // Two tails, each in two parts so they bend and flow
  f.tails = [];
  [[0.024, -0.2], [-0.024, 0.2]].forEach(([x, rz], k) => {
    const t1 = new THREE.Group(); t1.position.set(x, -0.02, 0.177); t1.rotation.z = rz; g.add(t1);
    const t2 = new THREE.Group(); t2.position.y = -0.12; t1.add(t2);
    const strip = (parent, len) => {
      if (halfM) { part(G.box, halfM, 0.022, len, 0.012, -0.011, -len / 2, 0, parent); part(G.box, m, 0.022, len, 0.012, 0.011, -len / 2, 0, parent); }
      else part(G.box, m, 0.044, len, 0.012, 0, -len / 2, 0, parent);
    };
    strip(t1, 0.125); strip(t2, 0.12);
    if (b.tip) part(G.box, cloth(b.tip), 0.046, b.tips === 2 ? 0.026 : 0.05, 0.014, 0, -0.092, 0, t2);
    if (b.tips === 2) part(G.box, cloth(b.tip), 0.046, 0.026, 0.014, 0, -0.052, 0, t2);
    if (b.bars && k === 0) for (let n = 0; n < b.bars; n++) part(G.box, mat(0xe0b040, { metalness: 0.5, roughness: 0.35, emissive: 0x3a2a00 }), 0.047, 0.007, 0.016, 0, -0.112 + n * 0.0115, 0, t2);
    f.tails.push({ t1, t2, rz, a1: { x: 0, z: 0, vx: 0, vz: 0 }, a2: { x: 0, z: 0, vx: 0, vz: 0 } });
  });
  f.trim.visible = !!b.dan && f.uniform !== "master";
  f.belt = i;
}

// ---------- Poses ----------
// Arm presets are written for the RIGHT arm. Leg presets for the RIGHT leg.
const ARM = {
  side: { u: [-0.12, -1, 0], f: [-0.1, -1, 0.05] },
  hip: { u: [-0.2, -0.6, -0.75], f: [0.05, 0.05, 1] },
  guard: { u: [-0.25, -0.55, 0.7], f: [0.1, 0.75, 0.6] },
  ready: { u: [-0.15, -0.9, 0.35], f: [0.35, -0.25, 0.9] },
  punchMid: { u: [0.14, -0.08, 1], f: [0.14, -0.08, 1] },
  punchHigh: { u: [0.14, 0.3, 1], f: [0.14, 0.3, 1] },
  upset: { u: [-0.05, -0.6, 0.8], f: [0.05, 0.35, 0.95] },
  lowBlock: { u: [-0.4, -0.8, 0.45], f: [-0.35, -0.85, 0.4] },
  innerBlock: { u: [-0.55, -0.35, 0.75], f: [0.15, 1, 0.2] },
  outerBlock: { u: [-0.85, -0.3, 0.45], f: [-0.15, 1, 0.1] },
  risingBlock: { u: [-0.35, 0.45, 0.8], f: [0.95, 0.25, 0.1] },
  guardFront: { u: [-0.35, -0.15, 0.9], f: [0, 0.75, 0.65] },
  across: { u: [-0.3, -0.55, 0.8], f: [0.95, 0.1, 0.25] },
  crossHigh: { u: [0.35, -0.3, 0.85], f: [0.55, 0.75, 0.3] },
  knifeOut: { u: [-0.9, 0.05, 0.45], f: [-0.8, 0.05, 0.6] },
  knifeIn: { u: [-0.4, 0.05, 0.9], f: [0.45, 0.05, 0.9] },
  backfist: { u: [-1, 0.1, 0.1], f: [-1, 0.3, 0.15] },
  elbowFront: { u: [-0.3, -0.05, 0.95], f: [0.95, 0, 0.25] },
  elbowUp: { u: [-0.15, 0.95, 0.3], f: [0.2, -0.9, 0.3] },
  elbowSide: { u: [-1, -0.05, 0], f: [0.9, 0, 0.3] },
  elbowBack: { u: [-0.2, -0.3, -0.95], f: [0.3, 0.2, 0.95] },
  downStrike: { u: [-0.2, -0.3, 0.95], f: [0, -0.6, 0.8] },
  overhead: { u: [-0.2, 1, 0.1], f: [0.1, 1, -0.2] },
  horiz: { u: [-0.2, -0.05, 1], f: [0.95, 0, 0.3] },
  palmPush: { u: [0.1, 0, 1], f: [0.1, 0.2, 1] },
  nine: { u: [-0.85, 0.2, 0.4], f: [0.1, 1, 0.1] },
  wSide: { u: [-0.95, 0.1, 0.1], f: [-0.05, 1, 0.05] },
  xLow: { u: [0.1, -0.7, 0.7], f: [0.35, -0.6, 0.7] },
  xHigh: { u: [0.05, 0.5, 0.85], f: [0.5, 0.7, 0.5] },
  anglePunch: { u: [0.25, 0.05, 0.95], f: [0.75, 0.05, 0.65] },
  bow: { u: [-0.1, -1, 0.15], f: [-0.05, -1, 0.15] },
};
const LEG = {
  stand: { t: [-0.08, -1, 0], s: [0, -1, 0] },
  close: { t: [-0.02, -1, 0], s: [0, -1, 0] },
  walkFront: { t: [-0.05, -0.83, 0.55], s: [0, -0.99, 0.1] },
  walkBack: { t: [-0.05, -0.85, -0.5], s: [0, -0.97, -0.25] },
  lFront: { t: [-0.05, -0.92, 0.38], s: [0, -0.98, 0.2] },
  lBack: { t: [-0.2, -0.85, -0.1], s: [0, -0.8, -0.6] },
  sit: { t: [-0.6, -0.75, 0.15], s: [-0.12, -1, 0] },
  kneel: { t: [-0.08, -0.2, 1], s: [0, -1, 0] },
  frontChamber: { t: [0, -0.05, 1], s: [0, -0.95, 0.2] },
  frontExt: { t: [0, 0.15, 1], s: [0, 0.3, 1] },
  frontHigh: { t: [0, 0.55, 0.85], s: [0, 0.65, 0.75] },
  sideChamber: { t: [-0.35, -0.05, 0.95], s: [0.45, -0.88, 0.1] },
  sideExt: { t: [-1, 0.15, 0], s: [-1, 0.18, 0] },
  sideHigh: { t: [-0.9, 0.45, 0], s: [-0.85, 0.5, 0] },
  sideLow: { t: [-1, -0.25, 0.1], s: [-1, -0.3, 0.1] },
  turnChamber: { t: [-0.6, 0, 0.8], s: [0.5, -0.4, 0.5] },
  turnExt: { t: [-0.7, 0.25, 0.65], s: [-0.55, 0.3, 0.75] },
  backChamber: { t: [0, -0.2, 0.95], s: [0, -0.9, -0.4] },
  backExt: { t: [0, 0.1, -1], s: [0, 0.15, -1] },
  knee: { t: [0, 0.45, 0.9], s: [0, -0.9, -0.4] },
};
const mirV = a => [-a[0], a[1], a[2]];
const mirLimb = l => { const o = {}; for (const k in l) o[k] = mirV(l[k]); return o; };
const copyLimb = l => { const o = {}; for (const k in l) o[k] = l[k].slice(); return o; };
function mkPose(armR, armL, legR, legL, extra) {
  return Object.assign({ aR: copyLimb(ARM[armR]), aL: mirLimb(ARM[armL]), lR: copyLimb(LEG[legR]), lL: mirLimb(LEG[legL]), twist: 0, lean: 0, roll: 0, yaw: 0, lift: 0 }, extra || {});
}
function clonePose(p) { return { aR: copyLimb(p.aR), aL: copyLimb(p.aL), lR: copyLimb(p.lR), lL: copyLimb(p.lL), twist: p.twist, lean: p.lean, roll: p.roll, yaw: p.yaw, lift: p.lift }; }
function mirrorPose(p) { return { aR: mirLimb(p.aL), aL: mirLimb(p.aR), lR: mirLimb(p.lL), lL: mirLimb(p.lR), twist: -p.twist, lean: p.lean, roll: -p.roll, yaw: -p.yaw, lift: p.lift }; }
function lerpPose(a, b, t) {
  const L = (x, y) => x.map((v, i) => v + (y[i] - v) * t);
  const limb = (p, q) => { const o = {}; for (const k in p) o[k] = L(p[k], q[k]); return o; };
  return { aR: limb(a.aR, b.aR), aL: limb(a.aL, b.aL), lR: limb(a.lR, b.lR), lL: limb(a.lL, b.lL),
    twist: lerp(a.twist, b.twist, t), lean: lerp(a.lean, b.lean, t), roll: lerp(a.roll, b.roll, t), yaw: lerp(a.yaw, b.yaw, t), lift: lerp(a.lift, b.lift, t) };
}

const POSES = {
  attention: mkPose("side", "side", "close", "close"),
  ready: mkPose("ready", "ready", "stand", "stand"),
  guard: mkPose("guard", "guard", "lFront", "lBack", { twist: -0.4 }),
  bow: mkPose("bow", "bow", "close", "close", { lean: 0.32 }),
  sit: mkPose("ready", "ready", "kneel", "kneel"),
  cheer: mkPose("overhead", "overhead", "stand", "stand"),
};

const STANCE = {
  walk: { lR: "walkFront", lL: "walkBack" },
  L: { lR: "lFront", lL: "lBack", twist: -0.45 },
  sit: { lR: "sit", lL: "sit" },
  close: { lR: "close", lL: "close" },
};

// Which arms do what for each kind of move: [right arm, left arm, chamber right, chamber left]
const TPL = {
  punchMid: ["punchMid", "hip", "hip", "punchMid"],
  punchHigh: ["punchHigh", "hip", "hip", "punchMid"],
  upsetPunch: ["upset", "hip", "hip", "punchMid"],
  lowBlock: ["lowBlock", "hip", "crossHigh", "punchMid"],
  innerBlock: ["innerBlock", "hip", "lowBlock", "punchMid"],
  outerBlock: ["outerBlock", "hip", "crossHigh", "punchMid"],
  risingBlock: ["risingBlock", "hip", "hip", "punchMid"],
  circularBlock: ["innerBlock", "hip", "lowBlock", "punchMid"],
  guardBlock: ["guardFront", "across", "crossHigh", "knifeOut"],
  twinBlock: ["risingBlock", "innerBlock", "crossHigh", "crossHigh"],
  doubleBlock: ["innerBlock", "across", "lowBlock", "lowBlock"],
  wedgeBlock: ["outerBlock", "outerBlock", "xHigh", "xHigh"],
  wBlock: ["wSide", "wSide", "xLow", "xLow"],
  uBlock: ["punchHigh", "punchMid", "hip", "hip"],
  xLow: ["xLow", "xLow", "hip", "hip"],
  xHigh: ["xHigh", "xHigh", "hip", "hip"],
  palmPush: ["palmPush", "hip", "hip", "punchMid"],
  doublePush: ["palmPush", "palmPush", "hip", "hip"],
  nineBlock: ["nine", "lowBlock", "crossHigh", "crossHigh"],
  knifeOut: ["knifeOut", "hip", "crossHigh", "punchMid"],
  knifeIn: ["knifeIn", "hip", "knifeOut", "punchMid"],
  twinKnifeOut: ["knifeOut", "knifeOut", "crossHigh", "crossHigh"],
  backfist: ["backfist", "hip", "crossHigh", "punchMid"],
  elbowFront: ["elbowFront", "palmPush", "hip", "punchMid"],
  elbowUp: ["elbowUp", "hip", "hip", "punchMid"],
  elbowSide: ["elbowSide", "across", "across", "punchMid"],
  elbowBack: ["elbowBack", "punchMid", "punchMid", "hip"],
  twinElbow: ["elbowSide", "elbowSide", "across", "across"],
  downStrike: ["downStrike", "hip", "overhead", "punchMid"],
  twinPunch: ["punchHigh", "punchHigh", "hip", "hip"],
  horizPunch: ["horiz", "hip", "hip", "punchMid"],
  anglePunch: ["anglePunch", "hip", "hip", "punchMid"],
};
// Kicks: [chamber leg, kicking leg, turn the body, lean, jump]
const KICKS = {
  frontKick: ["frontChamber", "frontExt", 0, -0.1, 0],
  frontHigh: ["frontChamber", "frontHigh", 0, -0.2, 0],
  sideKick: ["sideChamber", "sideExt", Math.PI / 2, 0, 0],
  sideHigh: ["sideChamber", "sideHigh", Math.PI / 2, 0, 0],
  sideLow: ["sideChamber", "sideLow", Math.PI / 2, 0, 0],
  turningKick: ["turnChamber", "turnExt", 0.9, 0, 0],
  reverseTurn: ["turnChamber", "turnExt", -2.4, 0, 0],
  twistKick: ["turnChamber", "turnExt", -0.6, 0, 0],
  backKick: ["backChamber", "backExt", Math.PI, 0.35, 0],
  kneeKick: ["frontChamber", "knee", 0, -0.1, 0],
  flyingSide: ["sideChamber", "sideExt", Math.PI / 2, 0, 0.55],
  flyingFront: ["frontChamber", "frontHigh", 0, -0.2, 0.55],
  flyingBack: ["backChamber", "backExt", Math.PI, 0.35, 0.5],
  flyingTurn: ["turnChamber", "turnExt", 0.9, 0, 0.5],
};

function stancePose(st, armsR, armsL, extra) {
  const s = STANCE[st] || STANCE.walk;
  return mkPose(armsR, armsL, s.lR, s.lL, Object.assign({ twist: s.twist || 0 }, extra || {}));
}

// The keyframes for doing a move on one side
function techFrames(id, side) {
  const t = TECHS[id];
  let frames;
  if (KICKS[t.tpl]) {
    const [ch, ext, yaw, lean, lift] = KICKS[t.tpl];
    const chamber = mkPose("guard", "guard", ch, "stand", { yaw: yaw * 0.6, lean, lift: lift * 0.6, roll: yaw ? 0.1 : 0 });
    const kick = mkPose("guard", "guard", ext, "stand", { yaw, lean: lean + (yaw === Math.PI / 2 ? 0 : 0), roll: Math.abs(yaw - Math.PI / 2) < 0.01 ? 0.35 : 0, lift });
    const land = stancePose("walk", "guard", "guard");
    frames = [{ p: chamber, d: 0.3 }, { p: kick, d: 0.22 }, { p: clonePose(chamber), d: 0.2 }, { p: land, d: 0.28 }];
  } else {
    const a = TPL[t.tpl] || TPL.punchMid;
    const chamber = stancePose(t.st, a[2], a[3], { twist: (STANCE[t.st] || {}).twist || 0 });
    const end = stancePose(t.st, a[0], a[1]);
    frames = [{ p: chamber, d: 0.25 }, { p: end, d: 0.22 }];
  }
  if (side === "L") frames.forEach(fr => fr.p = mirrorPose(fr.p));
  return frames;
}

function applyPose(f, p) {
  const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v = new THREE.Vector3();
  const setLimb = (upper, lower, a, b) => {
    q1.setFromUnitVectors(DOWN, v.set(a[0], a[1], a[2]).normalize());
    upper.quaternion.copy(q1);
    q2.setFromUnitVectors(DOWN, v.set(b[0], b[1], b[2]).normalize());
    lower.quaternion.copy(q1.invert().multiply(q2));
  };
  setLimb(f.upR, f.foreR, p.aR.u, p.aR.f);
  setLimb(f.upL, f.foreL, p.aL.u, p.aL.f);
  setLimb(f.thR, f.shR, p.lR.t, p.lR.s);
  setLimb(f.thL, f.shL, p.lL.t, p.lL.s);
  f.torso.rotation.set(p.lean, p.twist, p.roll);
  // Work out how high the hips are so the lower foot touches the floor
  const drop = l => {
    const t = new THREE.Vector3(...l.t).normalize(), s = new THREE.Vector3(...l.s).normalize();
    return -(t.y * TH + s.y * SH);
  };
  f.hips.position.y = Math.max(drop(p.lR), drop(p.lL)) + 0.05 + p.lift;
  f.body.rotation.y = p.yaw;
}

// ================= Moving cloth =================
// The belt tails and jacket swing when you move, and sleeves and trousers "snap" at the end of a fast move.
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function spring(a, tx, tz, k, c, dt) {
  a.vx += (k * (tx - a.x) - c * a.vx) * dt; a.vz += (k * (tz - a.z) - c * a.vz) * dt;
  a.x += a.vx * dt; a.z += a.vz * dt;
  a.x = Math.max(-1.6, Math.min(1.6, a.x)); a.z = Math.max(-1.6, Math.min(1.6, a.z));
}
function clothPhys(f, dt) {
  if (!f.tails || !f.root.visible || dt <= 0) return;
  dt = Math.min(dt, 0.04);
  const P = f.phys || (f.phys = { prev: null, vel: new THREE.Vector3(), acc: new THREE.Vector3(), yaw: 0, spin: 0, skirt: { x: 0, z: 0, vx: 0, vz: 0 }, fl: 0, ends: {}, snap: {} });
  const pos = f.beltGroup.getWorldPosition(new THREE.Vector3());
  f.beltGroup.getWorldQuaternion(_q);
  _e.setFromQuaternion(_q, "YXZ");
  if (!P.prev || pos.distanceTo(P.prev) > 0.5) { P.prev = pos.clone(); P.vel.set(0, 0, 0); P.acc.set(0, 0, 0); P.yaw = _e.y; return; }
  const vel = pos.clone().sub(P.prev).divideScalar(dt);
  P.acc.lerp(vel.clone().sub(P.vel).divideScalar(dt), 0.35);
  P.vel.lerp(vel, 0.5);
  P.prev.copy(pos);
  let dy = _e.y - P.yaw; if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2;
  P.spin += (dy / dt - P.spin) * 0.3; P.yaw = _e.y;
  // Everything in the belt's own direction
  const qi = _q.clone().invert();
  const aL = P.acc.clone().applyQuaternion(qi), vL = P.vel.clone().applyQuaternion(qi);
  const down = _v.set(0, -1, 0).applyQuaternion(qi);
  const gx = Math.atan2(-down.z, -down.y), gz = Math.atan2(down.x, -down.y);
  const cl = (v, m) => Math.max(-m, Math.min(m, v));
  const ix = cl(aL.z * 0.05 + vL.z * 0.25 + Math.abs(P.spin) * 0.12, 1.3), iz = cl(-aL.x * 0.05 - vL.x * 0.25 - P.spin * 0.3, 1.3);
  f.tails.forEach(t => {
    spring(t.a1, gx + ix, gz + iz - t.rz * 0.6, 70, 6, dt);
    spring(t.a2, cl(ix * 0.7 + (gx - t.a1.x) * 0.8, 1.2), cl(iz * 0.7 + (gz - t.a1.z) * 0.8, 1.2), 55, 4.5, dt);
    t.t1.rotation.x = t.a1.x; t.t1.rotation.z = t.rz + t.a1.z;
    t.t2.rotation.x = t.a2.x; t.t2.rotation.z = t.a2.z;
  });
  // Jacket hem: tilts and flares out when spinning or moving fast
  const sk = P.skirt;
  spring(sk, cl(aL.z * 0.004 + vL.z * 0.03, 0.3), cl(-aL.x * 0.004 - vL.x * 0.03, 0.3), 140, 12, dt);
  f.skirt.rotation.x = sk.x; f.skirt.rotation.z = sk.z;
  const flare = Math.min(0.16, Math.abs(P.spin) * 0.03 + vel.length() * 0.04);
  P.fl += (flare - P.fl) * Math.min(1, dt * 10);
  f.skirtMesh.scale.set(1 + P.fl, 1 - P.fl * 0.3, 0.72 * (1 + P.fl));
  // Sleeve and trouser snaps
  const now = performance.now() / 1000;
  [["R", f.foreR, -FA, "sleevesR"], ["L", f.foreL, -FA, "sleevesL"], ["FR", f.shR, -SH, "pantsR"], ["FL", f.shL, -SH, "pantsL"]].forEach(([k, grp, y, parts]) => {
    grp.updateWorldMatrix(true, false);
    const p = grp.localToWorld(new THREE.Vector3(0, y, 0));
    const e = P.ends[k];
    if (e) {
      const sp = p.distanceTo(e.p) / dt;
      if (e.peak > 1.3 && sp < e.peak * 0.35 && !(P.snap[k] > 0.1)) {
        e.peak = 0;
        P.snap[k] = 0.3;
        if (f === me && typeof playNoise === "function") playNoise(0, 0.035, 6500, 3500, 0.06);
      }
      e.sp = sp; e.peak = Math.max((e.peak || 0) * Math.pow(0.02, dt), sp); e.p.copy(p);
    } else P.ends[k] = { p, sp: 0, peak: 0 };
    const amt = Math.max(0, P.snap[k] || 0);
    P.snap[k] = amt - dt;
    const w = amt > 0 ? Math.sin(now * 55) * amt * 0.45 : 0;
    (f[parts] || []).forEach((m, n) => m.scale.set(1 + w * (n ? 1 : 0.5), 1 - Math.abs(w) * 0.15, 1 - w * (n ? 1 : 0.5)));
  });
}

// Play a list of keyframes, and optionally slide and turn the whole person
function playFrames(f, frames, move) {
  f.anim = { frames, i: 0, t: 0, from: clonePose(f.pose), move: move || null, total: frames.reduce((a, b) => a + b.d, 0), elapsed: 0 };
  if (move) {
    move.x0 = f.root.position.x; move.z0 = f.root.position.z; move.y0 = f.yaw;
  }
}
function updatePerson(f, dt) {
  clothPhys(f, dt);
  const A = f.anim;
  if (!A) return;
  A.t += dt; A.elapsed += dt;
  const fr = A.frames[A.i];
  const k = ease(A.t / fr.d);
  f.pose = lerpPose(A.from, fr.p, k);
  if (A.move) {
    const m = A.move, km = ease(Math.min(1, A.elapsed / Math.min(A.total, 0.45)));
    f.root.position.x = lerp(m.x0, m.x, km);
    f.root.position.z = lerp(m.z0, m.z, km);
    f.yaw = lerp(m.y0, m.yaw, km);
    f.root.rotation.y = f.yaw;
  }
  if (A.t >= fr.d) {
    A.from = clonePose(fr.p);
    A.i++; A.t = 0;
    if (A.i >= A.frames.length) { f.pose = clonePose(fr.p); f.anim = null; }
  }
  applyPose(f, f.pose);
}
function setPoseNow(f, p) { f.anim = null; f.pose = clonePose(p); applyPose(f, f.pose); }
function goToPose(f, p, d) { playFrames(f, [{ p: clonePose(p), d: d || 0.4 }]); }
function placePerson(f, x, z, yaw) { f.root.position.set(x, 0, z); f.yaw = yaw; f.root.rotation.y = yaw; }

// ================= The people in the dojang =================

const me = makePerson({ belt: 0 });
const teacher = makePerson({ belt: 17, hair: 0x3a3a3a, skin: 0xd8a878 });
const examiners = [makePerson({ belt: 19, hair: 0x888888, skin: 0xe0b088 }), makePerson({ belt: 23, hair: 0xdddddd, skin: 0xc89060 }), makePerson({ belt: 21, hair: 0x2b1d14, skin: 0xe8c098, longHair: true })];
const table = new THREE.Group();
part(G.box, mat(0x1e2a44, { roughness: 0.9 }), 3.6, 0.75, 0.8, 0, 0.375, 0, table);
part(G.box, mat(0xfffaf0), 3.62, 0.03, 0.82, 0, 0.76, 0, table);
for (let i = 0; i < 3; i++) part(G.box, mat(0xffffff), 0.25, 0.01, 0.32, -1.1 + i * 1.1, 0.78, 0.1, table);
table.position.set(0, 0, -5.2);
scene.add(table);
// Grand Master Soo Sung Lee runs the gradings for Cho Dan Bo and every black belt
const GM_NAME = "Grand Master Soo Sung Lee";
const grandMaster = makePerson({ belt: 27, hair: 0xd8d8d8, skin: 0xe0b48a });
grandMaster.root.visible = false;
const gmPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.2), new THREE.MeshStandardMaterial({ map: canvasTex(512, 112, (x, w, h) => {
  x.fillStyle = "#1e2a44"; x.fillRect(0, 0, w, h);
  x.strokeStyle = "#e0b860"; x.lineWidth = 6; x.strokeRect(4, 4, w - 8, h - 8);
  x.fillStyle = "#e0b860"; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = "bold 22px Montserrat, sans-serif"; x.fillText("GRAND MASTER", w / 2, 36);
  x.fillStyle = "#ffffff"; x.font = "bold 34px Montserrat, sans-serif"; x.fillText("SOO SUNG LEE", w / 2, 76);
}) }));
gmPlate.position.set(0, 0.95, 0.42); gmPlate.rotation.x = -0.25;
table.add(gmPlate);

function showExaminers(on, gm) {
  table.visible = on;
  gmPlate.visible = !!gm;
  examiners.forEach((e, i) => {
    e.root.visible = on && !(gm && i === 1);
    placePerson(e, -1.1 + i * 1.1, -5.75, 0);
    setPoseNow(e, mkPose("ready", "ready", "kneel", "kneel"));
    e.hips.position.y = 0.55;
  });
  grandMaster.root.visible = on && !!gm;
  if (on && gm) {
    placePerson(grandMaster, 0, -5.75, 0);
    setPoseNow(grandMaster, mkPose("ready", "ready", "kneel", "kneel"));
    grandMaster.hips.position.y = 0.55;
  }
}
showExaminers(false);

// ================= Boards for breaking =================

const woodTex = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = "#e3c08a"; x.fillRect(0, 0, w, h);
  x.strokeStyle = "#c49a5e"; x.lineWidth = 3;
  for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(0, i * 19 + 5); x.bezierCurveTo(80, i * 19 + 12, 170, i * 19 - 6, 256, i * 19 + 7); x.stroke(); }
});
const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.8 });
const stand = new THREE.Group();
scene.add(stand);
let boards = [];
let flyingBits = [];

function setupBoards(n, high) {
  while (stand.children.length) stand.remove(stand.children[0]);
  boards = [];
  const h = high ? 1.15 : 1.0;
  const frame = mat(0x3a3a44, { metalness: 0.4, roughness: 0.5 });
  [-0.24, 0.24].forEach(x => {
    part(G.cyl, frame, 0.03, h + 0.25, 0.03, x, (h + 0.25) / 2, 0, stand);
    part(G.box, frame, 0.04, 0.04, 0.4, x, 0.02, 0, stand);
  });
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.position.set(0, h, -i * 0.045);
    const top = part(G.box, woodMat, 0.44, 0.15, 0.025, 0, 0.075, 0, g);
    const bot = part(G.box, woodMat, 0.44, 0.15, 0.025, 0, -0.075, 0, g);
    stand.add(g);
    boards.push({ g, top, bot });
  }
  stand.visible = true;
}
function breakBoards() {
  boards.forEach((b, i) => {
    [b.top, b.bot].forEach((m, k) => {
      const wp = new THREE.Vector3(); m.getWorldPosition(wp);
      const wq = new THREE.Quaternion(); m.getWorldQuaternion(wq);
      b.g.remove(m); scene.add(m);
      m.position.copy(wp); m.quaternion.copy(wq);
      flyingBits.push({ m, vx: (Math.random() - 0.5) * 1.5, vy: k ? -0.5 : 2.2, vz: -2 - Math.random() * 2 - i * 0.3, rx: (Math.random() - 0.5) * 9, rz: (k ? -1 : 1) * (3 + Math.random() * 4), life: 3 });
    });
  });
  sparks(stand.position.x, boards.length ? 1.05 : 1, stand.position.z, 0xe3c08a, 26);
}
function updateBits(dt) {
  flyingBits.forEach(b => {
    b.life -= dt;
    b.vy -= 9 * dt;
    b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt;
    if (b.m.position.y < 0.03) { b.m.position.y = 0.03; b.vy *= -0.3; b.vx *= 0.6; b.vz *= 0.6; b.rx *= 0.5; b.rz *= 0.5; }
    b.m.rotation.x += b.rx * dt; b.m.rotation.z += b.rz * dt;
    if (b.life <= 0) scene.remove(b.m);
  });
  flyingBits = flyingBits.filter(b => b.life > 0);
}
function clearBits() { flyingBits.forEach(b => scene.remove(b.m)); flyingBits = []; stand.visible = false; }

// ---------- Sparkles (new belts, splinters) ----------
const sparkPool = [];
for (let i = 0; i < 80; i++) {
  const m = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffd23a }));
  m.visible = false; scene.add(m);
  sparkPool.push({ m, life: 0, v: new THREE.Vector3() });
}
function sparks(x, y, z, color, n) {
  for (let k = 0; k < n; k++) {
    const p = sparkPool.find(p => p.life <= 0);
    if (!p) return;
    p.m.material.color.set(color);
    p.m.position.set(x, y, z);
    const s = 0.015 + Math.random() * 0.025;
    p.m.scale.set(s, s, s);
    p.v.set((Math.random() - 0.5) * 3, Math.random() * 3, (Math.random() - 0.5) * 3);
    p.life = 0.8 + Math.random() * 0.6;
    p.m.visible = true;
  }
}
function updateSparks(dt) {
  sparkPool.forEach(p => {
    if (p.life <= 0) return;
    p.life -= dt; p.v.y -= 4 * dt;
    p.m.position.addScaledVector(p.v, dt);
    if (p.life <= 0) p.m.visible = false;
  });
}

// ================= Camera =================

const cam = { pos: new THREE.Vector3(4, 3, 7), look: new THREE.Vector3(0, 1, 0), wantPos: new THREE.Vector3(4, 3, 7), wantLook: new THREE.Vector3(0, 1, 0) };
function camTo(px, py, pz, lx, ly, lz, snap) {
  cam.wantPos.set(px, py, pz); cam.wantLook.set(lx, ly, lz);
  if (snap) { cam.pos.copy(cam.wantPos); cam.look.copy(cam.wantLook); }
}
function updateCamera(dt) {
  const k = 1 - Math.exp(-dt * 3);
  cam.pos.lerp(cam.wantPos, k); cam.look.lerp(cam.wantLook, k);
  camera.position.copy(cam.pos); camera.lookAt(cam.look);
}

function resize() {
  const w = view.clientWidth || 960, h = view.clientHeight || 540;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);

function renderScene(dt) {
  updatePerson(me, dt);
  updatePerson(teacher, dt);
  updateBits(dt);
  updateSparks(dt);
  updateCamera(dt);
  renderer.render(scene, camera);
}

// ================= Sparring gear =================
// light = gloves and foot pads (non-contact). full = also a head guard and chest protector (full contact).
function setGear(f, type, color) {
  (f.gearParts || []).forEach(m => m.parent && m.parent.remove(m));
  f.gearParts = [];
  if (!type) return;
  const m = mat(color, { roughness: 0.45 });
  const add = mesh => { f.gearParts.push(mesh); return mesh; };
  [f.foreL, f.foreR].forEach(fo => add(part(G.sph, m, 0.072, 0.075, 0.075, 0, -FA, 0, fo)));
  [f.shL, f.shR].forEach(sh => add(part(G.sph, m, 0.058, 0.048, 0.13, 0, -SH - 0.004, 0.05, sh)));
  if (type === "full") {
    add(part(G.cyl, m, 0.232, 0.34, 0.172, 0, 0.25, 0, f.torso));
    add(part(G.cyl, mat(0xffffff), 0.233, 0.02, 0.173, 0, 0.42, 0, f.torso));
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16, Math.PI / 2 + 0.75, Math.PI * 2 - 1.5, 0, Math.PI * 0.72),
      mat(color, { roughness: 0.45, side: THREE.DoubleSide }));
    helmet.scale.set(0.14, 0.155, 0.145); helmet.position.y = 0.01; helmet.castShadow = true;
    f.head.add(add(helmet));
  }
}

// A red "!" over someone who's about to attack
function makeAlert() {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (x) => {
    x.fillStyle = "#ffd23a"; x.beginPath(); x.arc(32, 32, 28, 0, 7); x.fill();
    x.fillStyle = "#c0383a"; x.font = "bold 46px Montserrat, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("!", 32, 35);
  }), depthTest: false, transparent: true }));
  s.scale.set(0.28, 0.28, 1); s.renderOrder = 20; s.visible = false;
  scene.add(s);
  return s;
}
const alertSprite = makeAlert();

// ================= Special uniforms =================
const UNIFORMS = [
  { id: "standard", name: "Standard Dobok", minBelt: 0, desc: "The classic white dobok." },
  { id: "team", name: "Team Dobok", minBelt: 7, desc: "White with a red collar and blue racing stripes. Red belts and higher!" },
  { id: "master", name: "Black Belt Dobok", minBelt: 10, desc: "All black with gold trim. Black belts only!" },
];
function setUniform(f, id) {
  (f.uniParts || []).forEach(m => m.parent && m.parent.remove(m));
  f.uniParts = [];
  const add = m => { f.uniParts.push(m); return m; };
  f.uniform = id;
  f.whiteMat.color.set(id === "master" ? 0x1c1c22 : 0xf6f6f2);
  f.lapelMat.color.set(id === "master" ? 0x2a2a32 : 0xe4e4dc);
  f.trim.visible = id !== "master" && !!BELTS[f.belt].dan;
  const collar = (m, w) => [1, -1].forEach(s => { const c = add(part(G.box, m, w, 0.22, 0.02, 0.05 * s, 0.4, 0.14, f.torso)); c.rotation.z = -0.42 * s; });
  if (id === "team") {
    const red = mat(0xd02a2a), blue = mat(0x2f62c8);
    add(part(G.cyl, red, 0.216, 0.05, 0.152, 0, 0.5, 0, f.torso));
    collar(red, 0.04);
    [["upR", -1], ["upL", 1]].forEach(([k, s]) => add(part(G.box, blue, 0.022, UA, 0.03, 0.061 * s, -UA / 2, 0, f[k])));
    [["foreR", -1], ["foreL", 1]].forEach(([k, s]) => { const st = add(part(G.box, blue, 0.022, 0.2, 0.03, 0.068 * s, -0.1, 0, f[k])); st.rotation.z = -0.06 * s; });
    [["thR", -1], ["thL", 1]].forEach(([k, s]) => add(part(G.box, blue, 0.022, TH, 0.04, 0.084 * s, -TH / 2, 0, f[k])));
    [["shR", -1], ["shL", 1]].forEach(([k, s]) => { const st = add(part(G.box, blue, 0.022, SH - 0.04, 0.04, 0.087 * s, -(SH - 0.04) / 2, 0, f[k])); st.rotation.z = 0.035 * s; });
  }
  if (id === "master") {
    const gold = mat(0xe0b040, { metalness: 0.6, roughness: 0.35 });
    add(part(CLOTH.trim, gold, 1.005, 1, 0.725, 0, -0.16, 0, f.skirt));
    collar(gold, 0.03);
    ["foreR", "foreL"].forEach(k => add(part(G.cyl, gold, 0.075, 0.022, 0.075, 0, -0.19, 0, f[k])));
    ["shR", "shL"].forEach(k => add(part(G.cyl, gold, 0.095, 0.022, 0.095, 0, -(SH - 0.04) + 0.012, 0, f[k])));
  }
}

// ================= Badges on the dobok =================
// back: a big round badge on the back. heart: "red" or "black" (black belts only), over your heart.
const badgeTex = {};
function makeBadgeTex(kind) {
  if (badgeTex[kind]) return badgeTex[kind];
  badgeTex[kind] = canvasTex(256, 256, (x, w, h) => {
    const c = w / 2;
    const bg = kind === "back" ? "#1e2a44" : kind === "red" ? "#c0282a" : "#111114";
    const ring = kind === "red" ? "#ffffff" : "#e0b040";
    x.fillStyle = ring; x.beginPath(); x.arc(c, c, 126, 0, 7); x.fill();
    x.fillStyle = bg; x.beginPath(); x.arc(c, c, 114, 0, 7); x.fill();
    if (kind === "back") {
      // A kicking figure
      x.strokeStyle = "#ffffff"; x.lineCap = "round"; x.lineWidth = 14;
      x.beginPath(); x.moveTo(108, 150); x.lineTo(96, 196); x.moveTo(108, 150); x.lineTo(186, 118);
      x.moveTo(108, 150); x.lineTo(120, 100); x.moveTo(116, 112); x.lineTo(84, 136); x.moveTo(116, 112); x.lineTo(150, 100); x.stroke();
      x.fillStyle = "#ffffff"; x.beginPath(); x.arc(124, 80, 15, 0, 7); x.fill();
      x.fillStyle = "#e0b040"; x.font = "bold 26px Montserrat, sans-serif"; x.textAlign = "center";
      x.fillText("TAEKWONDO", c, 232 - 8);
      x.fillText("★", c, 48);
    } else {
      x.fillStyle = kind === "red" ? "#ffffff" : "#e0b040";
      x.font = "bold 58px 'Noto Sans KR', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText("태권도", c, c - 8);
      x.font = "bold 20px Montserrat, sans-serif"; x.fillText(kind === "red" ? "SPIRIT" : "BLACK BELT", c, c + 48);
    }
  });
  return badgeTex[kind];
}
function setBadges(f, back, heart) {
  (f.badgeParts || []).forEach(m => m.parent && m.parent.remove(m));
  f.badgeParts = [];
  const add = (kind, size, x, y, z, ry) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(size, 32), new THREE.MeshStandardMaterial({ map: makeBadgeTex(kind), roughness: 0.8 }));
    m.position.set(x, y, z); m.rotation.y = ry;
    f.torso.add(m); f.badgeParts.push(m);
  };
  if (back) add("back", 0.13, 0, 0.28, -0.143, Math.PI);
  if (heart === "red" || heart === "black") add(heart, 0.05, 0.1, 0.36, 0.124, 0.45);
}
