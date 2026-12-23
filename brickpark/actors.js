// Brick Dino Park: minifigure people, big molded toy dinosaurs, and the jeep.

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function V2(x, y) { return new THREE.Vector2(x, y); }
const YELLOW_SKIN = 0xf2cd37;
const CONE = new THREE.ConeGeometry(1, 1, 8);
// Small round parts use simpler balls, so the game stays fast
const BALL_S = new THREE.SphereGeometry(1, 8, 6), BALL_M = new THREE.SphereGeometry(1, 12, 8);

// ---------- Helpers for smooth molded shapes ----------
function blob(par, c, sx, sy, sz, x, y, z, rx, ry, rz) {
  const big = Math.max(sx, sy, sz);
  const m = new THREE.Mesh(big < 0.13 ? BALL_S : big < 0.4 ? BALL_M : GEO.sph, typeof c === "number" ? pmat(c) : c);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
  m.castShadow = true;
  par.add(m);
  return m;
}
function spike(par, c, r, h, x, y, z, rx, ry, rz) {
  const m = new THREE.Mesh(CONE, pmat(c));
  m.scale.set(r, h, r); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0);
  m.castShadow = true; par.add(m);
  return m;
}
// A smooth "sausage" through points, getting thinner or fatter along the way
function chain(par, pts, radii, c, o) {
  o = o || {};
  const sx = o.sx || 1, sy = o.sy || 1;
  const curve = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, false, "centripetal") : new THREE.LineCurve3(pts[0], pts[1]);
  let len = 0; for (let i = 1; i < pts.length; i++) len += pts[i].distanceTo(pts[i - 1]);
  const N = Math.max(6, Math.min(24, Math.ceil(len / (Math.min(...radii) * 0.8)))), R = Math.max(...radii) < 0.15 ? 8 : 14;
  const radAt = t => { const f = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(f)); return radii[i] + (radii[i + 1] - radii[i]) * (f - i); };
  const pos = [], idx = [];
  const ref = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = curve.getPointAt(t), T = curve.getTangentAt(t).normalize(), r = radAt(t);
    ref.set(1, 0, 0); if (Math.abs(T.x) > 0.9) ref.set(0, 1, 0);
    A.crossVectors(T, ref).normalize(); B.crossVectors(A, T).normalize();
    for (let k = 0; k <= R; k++) {
      const th = k / R * Math.PI * 2, cx = Math.cos(th), cy = Math.sin(th);
      pos.push(p.x + (A.x * cx + B.x * cy) * r * sx, p.y + (A.y * cx + B.y * cy) * r * sy, p.z + (A.z * cx + B.z * cy) * r);
    }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < R; k++) {
    const a0 = i * (R + 1) + k, b0 = a0 + R + 1;
    idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // Normals point the right way out whichever way the tube was wound
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial());
  const g0 = geo.attributes.normal, p0 = curve.getPointAt(0.5);
  const mid = Math.floor(N / 2) * (R + 1);
  const out = new THREE.Vector3(pos[mid * 3] - p0.x, pos[mid * 3 + 1] - p0.y, pos[mid * 3 + 2] - p0.z);
  if (out.dot(new THREE.Vector3(g0.getX(mid), g0.getY(mid), g0.getZ(mid))) < 0) {
    for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    geo.setIndex(idx); geo.computeVertexNormals();
  }
  m.geometry = geo; m.material = pmat(c); m.castShadow = true;
  par.add(m);
  // Rounded ends
  [0, 1].forEach(t => { const p = curve.getPointAt(t), r = radAt(t); blob(par, c, r * sx, r * sy, r, p.x, p.y, p.z); });
}
// Squash all the little meshes in a group into one mesh per colour (much faster to draw)
function mergeGroup(g) {
  const byMat = new Map();
  g.children.slice().forEach(ch => {
    if (!ch.isMesh) return;
    g.remove(ch);
    ch.updateMatrix();
    const geo = ch.geometry.index ? ch.geometry.toNonIndexed() : ch.geometry.clone();
    geo.applyMatrix4(ch.matrix);
    if (!byMat.has(ch.material)) byMat.set(ch.material, []);
    byMat.get(ch.material).push(geo);
  });
  byMat.forEach((list, m) => {
    let n = 0; list.forEach(gg => n += gg.attributes.position.count);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    let o = 0;
    list.forEach(gg => { pos.set(gg.attributes.position.array, o * 3); nor.set(gg.attributes.normal.array, o * 3); o += gg.attributes.position.count; });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = true; mesh.receiveShadow = true;
    g.add(mesh);
  });
}
function studsOn(par, c, x, y, z, nx, nz) {
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const s = new THREE.Mesh(GEO.stud, pmat(c));
    s.position.set(x + (i - (nx - 1) / 2) * U, y + U * 0.1, z + (k - (nz - 1) / 2) * U);
    s.castShadow = true; par.add(s);
  }
}

// ================= Minifigure people =================
const torsoGeo = (() => {
  const g = new THREE.BoxGeometry(0.62, 0.62, 0.3);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * 0.76);
  g.computeVertexNormals();
  return g;
})();
const headGeo = (() => {
  const g = new THREE.LatheGeometry([V2(0, 0), V2(0.16, 0), V2(0.192, 0.02), V2(0.2, 0.06), V2(0.2, 0.12), V2(0.2, 0.2), V2(0.2, 0.27), V2(0.192, 0.315), V2(0.16, 0.335), V2(0, 0.335)], 32);
  // Stretch the face picture evenly from chin to the top of the head
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / 0.335);
  return g;
})();
const handGeo = new THREE.TorusGeometry(0.07, 0.035, 8, 14, Math.PI * 1.55);

function makeFigure(o) {
  const g = new THREE.Group();
  const u = {};
  const legsCol = o.legs || 0x0055bf;
  const legs = new THREE.Group(); legs.position.y = 0.62; g.add(legs);
  u.hip = new THREE.Mesh(GEO.box, pmat(legsCol)); u.hip.scale.set(0.56, 0.12, 0.3); u.hip.position.y = 0.02; legs.add(u.hip);
  u.legMeshL = []; u.legMeshR = [];
  [["L", 0.14], ["R", -0.14]].forEach(([s, x]) => {
    const leg = new THREE.Group(); leg.position.set(x, -0.04, 0); legs.add(leg);
    const m = new THREE.Mesh(GEO.box, pmat(legsCol)); m.scale.set(0.27, 0.5, 0.3); m.position.y = -0.27; leg.add(m);
    const foot = new THREE.Mesh(GEO.box, pmat(legsCol)); foot.scale.set(0.27, 0.1, 0.4); foot.position.set(0, -0.53, 0.04); leg.add(foot);
    const front = new THREE.Mesh(GEO.cyl, pmat(legsCol)); front.scale.set(0.135, 0.27, 0.06); front.rotation.z = Math.PI / 2; front.position.set(0, -0.48, 0.22); leg.add(front);
    u["leg" + s] = leg; u["legMesh" + s] = [m, foot, front];
  });
  const torso = new THREE.Group(); torso.position.y = 0.66; g.add(torso);
  const shirt0 = pmat(o.shirt || 0xc91a09);
  u.torso = new THREE.Mesh(torsoGeo, [shirt0, shirt0, shirt0, shirt0, shirt0, shirt0]); u.torso.position.y = 0.31; torso.add(u.torso);
  u.armMeshes = [];
  [["L", 0.33], ["R", -0.33]].forEach(([s, x]) => {
    const arm = new THREE.Group(); arm.position.set(x, 0.52, 0); torso.add(arm);
    const am = new THREE.Mesh(GEO.cyl, shirt0); am.scale.set(0.085, 0.42, 0.1); am.position.set(x > 0 ? 0.03 : -0.03, -0.18, 0.02); am.rotation.z = x > 0 ? 0.12 : -0.12; arm.add(am);
    const sh = new THREE.Mesh(GEO.sph, shirt0); sh.scale.set(0.1, 0.1, 0.11); sh.position.y = 0.02; arm.add(sh);
    const wrist = new THREE.Mesh(GEO.cyl, pmat(YELLOW_SKIN)); wrist.scale.set(0.045, 0.08, 0.045); wrist.position.set(x > 0 ? 0.06 : -0.06, -0.42, 0.04); arm.add(wrist);
    const hand = new THREE.Mesh(handGeo, pmat(YELLOW_SKIN)); hand.position.set(x > 0 ? 0.06 : -0.06, -0.5, 0.06); hand.rotation.set(Math.PI / 2, 0, Math.PI * 0.72); arm.add(hand);
    u["arm" + s] = arm; u.armMeshes.push(am, sh);
  });
  const neck = new THREE.Mesh(GEO.cyl, pmat(YELLOW_SKIN)); neck.scale.set(0.09, 0.08, 0.09); neck.position.y = 0.66; torso.add(neck);
  const head = new THREE.Group(); head.position.y = 1.36; g.add(head);
  const hm = new THREE.Mesh(headGeo, new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 38, specular: 0x262626, map: faceTexture(o.face, o.female) }));
  head.add(hm);
  const ns = new THREE.Mesh(GEO.stud, pmat(YELLOW_SKIN)); ns.position.y = 0.36; head.add(ns);
  u.head = head;
  // Hair and hats
  u.hats = {};
  const hairMat = new THREE.MeshPhongMaterial({ color: legoColor(o.hair || 0x582a12), shininess: 38, specular: 0x262626 });
  u.hairMat = hairMat;
  const hair = new THREE.Group(); head.add(hair);
  blob(hair, hairMat, 0.222, 0.12, 0.222, 0, 0.3, 0);
  blob(hair, hairMat, 0.215, 0.24, 0.16, 0, 0.17, -0.07);
  blob(hair, hairMat, 0.19, 0.06, 0.1, 0.03, 0.32, 0.13, 0, 0, 0.2);
  if (o.female) blob(hair, hairMat, 0.22, 0.32, 0.12, 0, 0.05, -0.12);
  u.hats.hair = hair;
  u.capMat = new THREE.MeshPhongMaterial({ color: legoColor(0x237841), shininess: 38, specular: 0x262626 });
  const cap = new THREE.Group(); head.add(cap);
  blob(cap, u.capMat, 0.225, 0.13, 0.225, 0, 0.31, 0);
  const brim = new THREE.Mesh(GEO.cyl, u.capMat); brim.scale.set(0.16, 0.02, 0.14); brim.position.set(0, 0.3, 0.2); cap.add(brim);
  u.hats.cap = cap;
  const safari = new THREE.Group(); head.add(safari);
  const sb = new THREE.Mesh(GEO.cyl, pmat(0xe4cd9e)); sb.scale.set(0.38, 0.025, 0.38); sb.position.y = 0.31; safari.add(sb);
  blob(safari, 0xe4cd9e, 0.23, 0.19, 0.23, 0, 0.33, 0);
  const band = new THREE.Mesh(GEO.cyl, pmat(0x582a12)); band.scale.set(0.232, 0.04, 0.232); band.position.y = 0.355; safari.add(band);
  u.hats.safari = safari;
  const crown = new THREE.Group(); head.add(crown);
  const gold = new THREE.MeshPhongMaterial({ color: 0xf0c030, shininess: 90, specular: 0x8a7a50, side: THREE.DoubleSide });
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.14, 10, 1, true), gold); cr.position.y = 0.4; crown.add(cr);
  for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(CONE, gold); p.scale.set(0.05, 0.13, 0.05); p.position.set(Math.cos(i * 1.256) * 0.2, 0.53, Math.sin(i * 1.256) * 0.2); crown.add(p); }
  const gem = new THREE.Mesh(GEO.sph, new THREE.MeshStandardMaterial({ color: 0xc91a09, roughness: 0.1 })); gem.scale.setScalar(0.04); gem.position.set(0, 0.4, 0.22); crown.add(gem);
  u.hats.crown = crown;
  const cowboy = new THREE.Group(); head.add(cowboy);
  const cb = new THREE.Mesh(GEO.cyl, pmat(0x582a12)); cb.scale.set(0.42, 0.025, 0.42); cb.position.y = 0.3; cowboy.add(cb);
  const ct = new THREE.Mesh(GEO.cyl, pmat(0x582a12)); ct.scale.set(0.21, 0.2, 0.21); ct.position.y = 0.42; cowboy.add(ct);
  u.hats.cowboy = cowboy;
  const helmet = new THREE.Group(); head.add(helmet);
  blob(helmet, 0xf2cd37, 0.235, 0.17, 0.235, 0, 0.32, 0);
  const hb = new THREE.Mesh(GEO.cyl, pmat(0xf2cd37)); hb.scale.set(0.27, 0.02, 0.27); hb.position.y = 0.3; helmet.add(hb);
  u.hats.helmet = helmet;
  const party = new THREE.Group(); head.add(party);
  const pc = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.4, 14), pmat(0xe4adc8)); pc.position.y = 0.55; party.add(pc);
  u.hats.party = party;
  Object.values(u.hats).forEach(h => h.visible = false);
  hair.visible = true;
  g.userData = u;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return g;
}

function faceTexture(kind, female) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = "#f2cd37"; x.fillRect(0, 0, 256, 128);
  // The face is drawn in the middle; offset.x = 0.5 turns it to the front of the head
  [110, 146].forEach(ex => {
    x.fillStyle = "#1b1b1b"; x.beginPath(); x.ellipse(ex, 52, 4.5, 6.5, 0, 0, 7); x.fill();
    x.fillStyle = "#ffffff"; x.beginPath(); x.arc(ex - 1.5, 49.5, 1.8, 0, 7); x.fill();
  });
  x.strokeStyle = "#1b1b1b"; x.lineWidth = 3; x.lineCap = "round";
  x.beginPath(); x.moveTo(102, 39); x.lineTo(117, 37); x.moveTo(139, 37); x.lineTo(154, 39); x.stroke();
  if (female) { x.lineWidth = 2; [[104, 48, 100, 45], [152, 48, 156, 45]].forEach(([a, b, c2, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c2, d); x.stroke(); }); }
  x.lineWidth = 3.5;
  x.beginPath();
  if (kind === "scared") { x.ellipse(128, 80, 6, 8, 0, 0, 7); x.stroke(); }
  else { x.arc(128, 66, 15, 0.3, Math.PI - 0.3); x.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.offset.x = 0.5;
  return t;
}

// The printed picture on the front of a minifigure's shirt
function torsoPrint(look) {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const x = c.getContext("2d");
  const hex = n => "#" + legoColor(n).toString(16).padStart(6, "0");
  x.fillStyle = hex(look.shirt); x.fillRect(0, 0, 128, 128);
  x.lineWidth = 3; x.strokeStyle = "rgba(0,0,0,0.55)";
  const p = look.print;
  if (p === "tee") {
    x.fillStyle = "#f2cd37";
    x.beginPath(); x.ellipse(64, 74, 24, 13, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(86, 58, 10, 8, 0, 0, 7); x.fill();
    x.fillRect(48, 80, 7, 18); x.fillRect(70, 80, 7, 18);
    x.beginPath(); x.moveTo(42, 70); x.lineTo(18, 60); x.lineTo(42, 80); x.fill();
  } else if (p === "ranger" || p === "head") {
    x.beginPath(); x.moveTo(44, 0); x.lineTo(64, 30); x.lineTo(84, 0); x.stroke();
    x.strokeRect(22, 40, 28, 24); x.strokeRect(78, 40, 28, 24);
    x.beginPath(); x.moveTo(64, 30); x.lineTo(64, 128); x.stroke();
    x.fillStyle = "#f2cd37";
    if (p === "head") star(x, 92, 52, 11); else { x.beginPath(); x.arc(92, 52, 8, 0, 7); x.fill(); }
    x.fillStyle = "#582a12"; x.fillRect(0, 112, 128, 16);
  } else if (p === "camera") {
    x.beginPath(); x.moveTo(20, 0); x.lineTo(100, 110); x.stroke();
    x.fillStyle = "#1b2a34"; x.fillRect(64, 70, 40, 28); x.fillStyle = "#6c6e68"; x.beginPath(); x.arc(84, 84, 10, 0, 7); x.fill();
    x.fillStyle = "#9fc3e9"; x.beginPath(); x.arc(84, 84, 5, 0, 7); x.fill();
  } else if (p === "vest") {
    x.fillStyle = "#7c503a"; x.fillRect(0, 0, 40, 128); x.fillRect(88, 0, 40, 128);
    x.fillStyle = "#958a73"; x.fillRect(8, 60, 20, 16); x.fillRect(100, 60, 20, 16);
    x.fillStyle = "#c91a09"; x.fillRect(6, 30, 26, 5);
  } else if (p === "vet") {
    x.fillStyle = "#d8d8d8"; x.beginPath(); x.moveTo(40, 0); x.lineTo(64, 60); x.lineTo(88, 0); x.fill();
    x.fillStyle = "#5a93db"; x.beginPath(); x.moveTo(48, 0); x.lineTo(64, 40); x.lineTo(80, 0); x.fill();
    x.strokeStyle = "#6c6e68"; x.beginPath(); x.arc(64, 34, 26, 0.3, Math.PI - 0.3); x.stroke();
    x.fillStyle = "#c91a09"; x.fillRect(86, 76, 18, 6); x.fillRect(92, 70, 6, 18);
  } else if (p === "mechanic") {
    x.fillStyle = "rgba(0,0,0,0.18)"; x.fillRect(30, 0, 12, 128); x.fillRect(86, 0, 12, 128);
    x.fillStyle = "#a0a5a9"; x.save(); x.translate(64, 76); x.rotate(-0.6); x.fillRect(-4, -22, 8, 44); x.beginPath(); x.arc(0, -24, 9, 0, 7); x.fill(); x.restore();
    x.fillStyle = "#f2cd37"; x.fillRect(0, 104, 128, 8);
  } else if (p === "keeper") {
    x.beginPath(); x.moveTo(44, 0); x.lineTo(64, 26); x.lineTo(84, 0); x.stroke();
    x.fillStyle = "#fe8a18"; x.beginPath(); x.ellipse(64, 74, 22, 9, -0.5, 0, 7); x.fill();
    x.strokeStyle = "#a95500"; x.beginPath(); x.moveTo(46, 86); x.lineTo(82, 62); x.stroke();
  } else if (p === "suit" || p === "owner" || p === "legend") {
    x.fillStyle = "#f4f4f4"; x.beginPath(); x.moveTo(38, 0); x.lineTo(64, 70); x.lineTo(90, 0); x.fill();
    x.fillStyle = "#c91a09"; x.beginPath(); x.moveTo(58, 6); x.lineTo(70, 6); x.lineTo(68, 52); x.lineTo(64, 60); x.lineTo(60, 52); x.fill();
    x.strokeStyle = "rgba(0,0,0,0.5)"; x.beginPath(); x.moveTo(38, 0); x.lineTo(56, 70); x.moveTo(90, 0); x.lineTo(72, 70); x.stroke();
    x.fillStyle = "#f2cd37"; [80, 96].forEach(y => { x.beginPath(); x.arc(64, y, 3, 0, 7); x.fill(); });
    if (p !== "suit") star(x, 96, 34, 9);
  }
  return new THREE.CanvasTexture(c);
}
function star(x, cx, cy, r) {
  x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath(); x.fill();
}

function dressFigure(f, look) {
  const u = f.userData;
  const goldMat = new THREE.MeshPhongMaterial({ color: 0xf0c030, shininess: 90, specular: 0x8a7a50 });
  const shirt = look.gold ? goldMat : pmat(look.shirt);
  const legs = look.gold ? goldMat : pmat(look.legs);
  const front = look.gold ? goldMat : new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 38, specular: 0x262626, map: torsoPrint(look) });
  u.torso.material = [shirt, shirt, shirt, shirt, front, shirt];
  u.armMeshes.forEach(m => m.material = shirt);
  [u.hip, ...u.legMeshL, ...u.legMeshR].forEach(m => m.material = legs);
  Object.keys(u.hats).forEach(k => u.hats[k].visible = k === (look.hat || "hair"));
  u.capMat.color.set(legoColor(look.capColor || 0x237841));
}

function animateFigure(f, o) {
  const u = f.userData;
  const w = o.moving ? Math.sin(o.phase) * (o.run ? 0.9 : 0.6) : 0;
  u.legL.rotation.x = w; u.legR.rotation.x = -w;
  u.armL.rotation.x = -w * 0.8; u.armR.rotation.x = w * 0.8;
  if (o.carry) { u.armL.rotation.x = -1.4; u.armR.rotation.x = -1.4; }
  if (o.smash) u.armR.rotation.x = -2.6 + o.smash * 2.6;
  if (o.build) { u.armL.rotation.x = -1 + Math.sin(o.t * 18) * 0.5; u.armR.rotation.x = -1 - Math.sin(o.t * 18) * 0.5; }
  if (o.cheer) { u.armL.rotation.x = -3; u.armR.rotation.x = -3; }
  if (o.photo) { u.armL.rotation.x = -1.5; u.armR.rotation.x = -1.5; }
  if (o.sit) { u.legL.rotation.x = -1.5; u.legR.rotation.x = -1.5; }
}

// ================= Big molded toy dinosaurs =================
// Like toy dinosaur figures: smooth, shiny, one-piece shapes with printed eyes and stripes,
// jointed legs and jaws, and a few studs on their backs so a minifigure can ride them.
const DINOS = {
  raptor: { name: "Velociraptor", speed: 6, ride: true, body: 0x958a73, belly: 0xe4cd9e, mark: 0x0a3463 },
  galli: { name: "Gallimimus", speed: 7, ride: true, body: 0xe4cd9e, belly: 0xf4f4f4, mark: 0xa95500 },
  trike: { name: "Triceratops", speed: 2.6, ride: true, body: 0x237841, belly: 0xa0bcac, mark: 0x184632, frill: 0xfe8a18 },
  stego: { name: "Stegosaurus", speed: 2.4, ride: true, body: 0x9b9a5a, belly: 0xe4cd9e, mark: 0x582a12, plates: 0xc91a09 },
  brachio: { name: "Brachiosaurus", speed: 2.2, ride: true, body: 0x6074a1, belly: 0xa0bcac, mark: 0x0a3463 },
  trex: { name: "Tyrannosaurus rex", speed: 4.5, ride: true, body: 0x7c503a, belly: 0xe4cd9e, mark: 0x352100 },
  ptero: { name: "Pteranodon", speed: 5, ride: false, fly: true, body: 0xa95500, belly: 0xe4cd9e, mark: 0x582a12, crest: 0xc91a09 },
  allo: { name: "Allosaurus", speed: 5, ride: true, body: 0xa95500, belly: 0xe4cd9e, mark: 0x582a12 },
  giga: { name: "Giganotosaurus", speed: 4.5, ride: true, body: 0x6c6e68, belly: 0xa0a5a9, mark: 0x1b2a34 },
  theriz: { name: "Therizinosaurus", speed: 3, ride: true, body: 0x582a12, belly: 0xe4cd9e, mark: 0x958a73 },
  spino: { name: "Spinosaurus", speed: 4, ride: true, body: 0x008f9b, belly: 0xa0bcac, mark: 0x184632, sail: 0xc91a09 },
  ankylo: { name: "Ankylosaurus", speed: 2, ride: true, body: 0x958a73, belly: 0xe4cd9e, mark: 0x582a12 },
  parasaur: { name: "Parasaurolophus", speed: 3.5, ride: true, body: 0xa0bcac, belly: 0xf4f4f4, mark: 0xfe8a18 },
  dilo: { name: "Dilophosaurus", speed: 5.5, ride: true, body: 0x9b9a5a, belly: 0xe4cd9e, mark: 0xc91a09 },
  pachy: { name: "Pachycephalosaurus", speed: 4, ride: true, body: 0x7c503a, belly: 0xe4cd9e, mark: 0x352100, dome: 0xe4cd9e },
  carno: { name: "Carnotaurus", speed: 6, ride: true, body: 0xc91a09, belly: 0xe4cd9e, mark: 0x720e0f },
  baryonyx: { name: "Baryonyx", speed: 4.5, ride: true, body: 0xa0bcac, belly: 0xe4cd9e, mark: 0x184632 },
  pyro: { name: "Pyroraptor", speed: 6, body: 0xc91a09, belly: 0xf4f4f4, mark: 0x1b2a34 },
  quetz: { name: "Quetzalcoatlus", speed: 6, fly: true, body: 0xe4cd9e, belly: 0xf4f4f4, mark: 0x582a12, crest: 0xc91a09 },
  compy: { name: "Compsognathus", speed: 6, ride: false, body: 0xbbe90b, belly: 0xfff03a, mark: 0x237841 },
  iguano: { name: "Iguanodon", speed: 3, ride: true, body: 0x958a73, belly: 0xe4cd9e, mark: 0x582a12 },
  styraco: { name: "Styracosaurus", speed: 2.6, ride: true, body: 0xa95500, belly: 0xe4cd9e, mark: 0x582a12, frill: 0xf2cd37 },
  kentro: { name: "Kentrosaurus", speed: 2.6, ride: true, body: 0x6c6e68, belly: 0xa0a5a9, mark: 0x1b2a34, plates: 0xfe8a18 },
  dimorph: { name: "Dimorphodon", speed: 6, ride: false, fly: true, body: 0x1b2a34, belly: 0xa0a5a9, mark: 0xc91a09, crest: 0xf2cd37 },
};

function dinoEyes(head, x, y, z, r, lidCol) {
  // Eyelids, closed when the dinosaur is asleep (kept in their own group so they can hide)
  const lids = new THREE.Group(); lids.visible = false; head.add(lids); head.userData.lids = lids;
  [1, -1].forEach(side => {
    blob(lids, lidCol || 0x6c6e68, r * 0.62, r * 1.08, r * 1.08, side * (x + r * 0.06), y, z);
    const line = new THREE.Mesh(GEO.box, pmat(0x1b2a34)); line.scale.set(r * 0.1, r * 0.12, r * 1.4); line.position.set(side * (x + r * 0.62), y - r * 0.1, z); lids.add(line);
  });
  [1, -1].forEach(side => {
    blob(head, 0xf4f4f4, r * 0.5, r, r, side * x, y, z);
    blob(head, 0x1b2a34, r * 0.35, r * 0.6, r * 0.55, side * (x + r * 0.28), y, z + r * 0.15);
    blob(head, 0xf4f4f4, r * 0.15, r * 0.18, r * 0.15, side * (x + r * 0.4), y + r * 0.25, z + r * 0.3);
    const brow = new THREE.Mesh(GEO.box, pmat(0x1b2a34)); brow.scale.set(r * 0.25, r * 0.22, r * 1.3); brow.position.set(side * (x + r * 0.05), y + r * 1.05, z); brow.rotation.x = 0.25; head.add(brow);
  });
}

function bipedDino(kind, o) {
  const D = DINOS[kind];
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const u = { kind, legs: [], quad: false };
  const R = o.bodyR, hip = o.hipY;
  const B0 = V3(0, hip + R * 0.25, -o.bodyLen * 0.35), M = V3(0, hip + R * 0.4, o.bodyLen * 0.2), C = V3(0, hip + R * 0.55, o.bodyLen * 0.6);
  chain(body, [B0, M, C], [R * 0.85, R, R * 0.78], D.body, { sx: 0.85 });
  blob(body, D.belly, R * 0.68, R * 0.6, o.bodyLen * 0.55, 0, hip + R * 0.05, o.bodyLen * 0.15);
  for (let i = 0; i < 4; i++) { const p = B0.clone().lerp(M, i / 3 * 0.9 + 0.05); blob(body, D.mark, R * 0.87, R * 0.55, R * 0.13, 0, p.y + R * 0.47, p.z, 0.15); }
  if (o.sideStripe) [1, -1].forEach(s => blob(body, D.mark, R * 0.1, R * 0.18, o.bodyLen * 0.6, s * R * 0.83, hip + R * 0.45, o.bodyLen * 0.15));
  if (o.sail) for (let i = 0; i < 10; i++) {
    const t = i / 9, p = B0.clone().lerp(C, t), h = R * (0.5 + Math.sin(t * Math.PI) * 1.7);
    blob(body, D.sail, 0.06, h * 0.55, R * 0.3, 0, p.y + R * 0.75 + h * 0.5, p.z);
  }
  if (o.feathers) for (let i = 0; i < 5; i++) { const p = B0.clone().lerp(C, i / 4); blob(body, D.mark, R * 0.5, R * 0.3, R * 0.35, 0, p.y + R * 0.75, p.z - R * 0.2, -0.4); }
  // neck and head
  const N = C.clone().add(V3(0, o.neckLen * o.neckUp, o.neckLen * (1 - o.neckUp * 0.5)));
  chain(body, [C, N], [R * 0.62, R * o.neckThin], D.body, { sx: 0.85 });
  const head = new THREE.Group(); head.position.copy(N).add(V3(0, 0, R * 0.15)); body.add(head);
  const L = o.headLen, Hh = o.headH;
  blob(head, D.body, Hh * 1.05, Hh * 0.95, L * 0.5, 0, Hh * 0.2, L * 0.32);
  blob(head, D.body, Hh * 0.8, Hh * 0.62, L * 0.42, 0, Hh * 0.02, L * 0.75);
  dinoEyes(head, Hh * 0.72, Hh * 0.55, L * 0.28, Hh * 0.3, D.body);
  if (o.beak) blob(head, D.mark, Hh * 0.45, Hh * 0.35, L * 0.25, 0, -Hh * 0.05, L * 1.05);
  const jaw = new THREE.Group(); jaw.position.set(0, -Hh * 0.35, L * 0.15); head.add(jaw);
  blob(jaw, D.belly, Hh * 0.78, Hh * 0.3, L * 0.55, 0, -Hh * 0.08, L * 0.48);
  if (o.browCrest) [1, -1].forEach(s => blob(head, D.mark, Hh * 0.18, Hh * 0.16, L * 0.22, s * Hh * 0.55, Hh * 0.98, L * 0.35));
  if (o.horns) [1, -1].forEach(s => spike(head, 0xf4f4f4, Hh * 0.12, Hh * 0.6, s * Hh * 0.62, Hh * 1.05, L * 0.22, 0, 0, -s * 0.75));
  if (o.doubleCrest) [1, -1].forEach(s => blob(head, D.mark, 0.04, Hh * 0.55, L * 0.42, s * Hh * 0.22, Hh * 0.95, L * 0.45));
  if (o.dome) {
    blob(head, D.dome, Hh * 1.15, Hh * 0.95, Hh * 1.15, 0, Hh * 0.8, L * 0.22);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.2 + i * 0.1); spike(head, D.mark, Hh * 0.1, Hh * 0.3, Math.cos(a * 2) * Hh * 0.95, Hh * 0.45, L * 0.22 - Math.sin(a * 2) * Hh * 0.95, 0, 0, 0); }
  }
  if (o.tubeCrest) chain(head, [V3(0, Hh * 0.6, L * 0.35), V3(0, Hh * 1.2, -L * 0.3), V3(0, Hh * 1.35, -L * 1.0)], [Hh * 0.3, Hh * 0.27, Hh * 0.18], D.mark);
  if (o.teeth) {
    for (let i = 0; i < 6; i++) [1, -1].forEach(s => {
      spike(head, 0xf4f4f4, Hh * 0.06, Hh * 0.28, s * Hh * 0.6, -Hh * 0.38, L * (0.45 + i * 0.11), Math.PI, 0, 0);
      spike(jaw, 0xf4f4f4, Hh * 0.05, Hh * 0.22, s * Hh * 0.56, Hh * 0.08, L * (0.35 + i * 0.1));
    });
  }
  // little arms with claws
  [1, -1].forEach(s => {
    const sh = V3(s * R * 0.55, C.y - R * 0.35, C.z + R * 0.1);
    const el = sh.clone().add(V3(s * R * 0.12, -o.armLen * 0.45, o.armLen * 0.35));
    const hd = el.clone().add(V3(0, -o.armLen * 0.2, o.armLen * 0.35));
    chain(body, [sh, el, hd], [o.legR * 0.32, o.legR * 0.24, o.legR * 0.18], D.body);
    if (o.feathers) chain(body, [sh, el], [o.legR * 0.45, o.legR * 0.35], D.belly);
    if (o.thumb) spike(body, 0xf4f4f4, o.legR * 0.1, o.legR * 0.55, hd.x, hd.y + o.legR * 0.2, hd.z + o.legR * 0.1, -0.3, 0, 0);
    const cl = o.bigClaws ? o.armLen * 0.55 : o.legR * 0.3, cr = o.bigClaws ? o.legR * 0.09 : o.legR * 0.06;
    for (let k = -1; k <= 1; k++) spike(body, 0xf4f4f4, cr, cl, hd.x + k * o.legR * 0.1, hd.y - cl * 0.35, hd.z + cl * 0.3, 2.3, 0, 0);
  });
  // tail
  const tail = new THREE.Group(); tail.position.copy(B0); body.add(tail);
  const T = o.tailLen, tp = [0, 1, 2, 3, 4].map(k => V3(0, [0, -0.04, 0, 0.06, 0.12][k] * T, -T * k / 4));
  chain(tail, tp, [R * 0.85, R * 0.62, R * 0.42, R * 0.24, R * 0.07], D.body, { sx: 0.85 });
  [0.25, 0.42, 0.6].forEach(f => { const p = tp[0].clone().lerp(tp[4], f), r = R * 0.85 * (1 - f * 0.95); blob(tail, D.mark, r * 0.88, r * 0.6, R * 0.1, 0, p.y + r * 0.45, p.z); });
  if (o.sideStripe) [1, -1].forEach(s => blob(tail, D.mark, R * 0.08, R * 0.12, T * 0.35, s * R * 0.55, tp[1].y, tp[1].z - T * 0.05));
  if (o.backStuds) studsOn(body, D.body, 0, M.y + R * 0.92, M.z, 2, 2);
  // legs
  [1, -1].forEach(s => {
    const leg = new THREE.Group(); leg.position.set(s * R * 0.62, hip, 0); g.add(leg);
    const lr = o.legR;
    blob(leg, D.body, lr, hip * 0.32, lr * 1.3, 0, -hip * 0.15, lr * 0.15);
    chain(leg, [V3(0, -hip * 0.35, lr * 0.2), V3(0, -hip * 0.72, -hip * 0.12)], [lr * 0.62, lr * 0.4], D.body);
    chain(leg, [V3(0, -hip * 0.72, -hip * 0.12), V3(0, -hip * 0.95, lr * 0.15)], [lr * 0.36, lr * 0.3], D.body);
    blob(leg, D.body, lr * 0.55, lr * 0.22, lr * 1.0, 0, -hip * 0.97, lr * 0.8);
    for (let k = -1; k <= 1; k++) spike(leg, 0xf4f4f4, lr * 0.08, lr * 0.32, k * lr * 0.28, -hip * 0.97, lr * 1.75, Math.PI / 2, 0, 0);
    if (o.sickle) spike(leg, 0x1b2a34, lr * 0.1, lr * 0.5, -s * lr * 0.35, -hip * 0.88, lr * 0.75, -0.6, 0, 0);
    mergeGroup(leg);
    u.legs.push(leg);
  });
  mergeGroup(body); mergeGroup(head); mergeGroup(jaw); mergeGroup(tail);
  Object.assign(u, { head, jaw, tail, backY: M.y + R * 0.95, lieY: hip - R * 0.5 });
  g.userData = u;
  return g;
}

function quadDino(kind, o) {
  const D = DINOS[kind];
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const u = { kind, legs: [], quad: true };
  const R = o.bodyR, hF = o.hipF, hB = o.hipB;
  const B0 = V3(0, hB + R * 0.25, -o.bodyLen * 0.45), M = V3(0, (hF + hB) / 2 + R * (o.hump || 0.4), 0), C = V3(0, hF + R * 0.25, o.bodyLen * 0.45);
  chain(body, [B0, M, C], [R * 0.82, R, R * 0.8], D.body, { sx: 0.9 });
  blob(body, D.belly, R * 0.75, R * 0.55, o.bodyLen * 0.5, 0, Math.min(hF, hB) + R * 0.05, 0);
  for (let i = 0; i < 5; i++) { const p = i < 3 ? B0.clone().lerp(M, 0.15 + i * 0.4) : M.clone().lerp(C, (i - 2) * 0.35); blob(body, D.mark, R * 0.92, R * 0.55, R * 0.14, 0, p.y + R * 0.5, p.z); }
  // neck and head
  const neckPts = [C].concat(o.neck.map(p => C.clone().add(V3(p[0], p[1], p[2]))));
  chain(body, neckPts, o.neckR.map(r => r * R), D.body, { sx: 0.88 });
  const N = neckPts[neckPts.length - 1];
  const head = new THREE.Group(); head.position.copy(N); body.add(head);
  const L = o.headLen, Hh = o.headH;
  blob(head, D.body, Hh * 0.95, Hh * 0.85, L * 0.5, 0, Hh * 0.1, L * 0.3);
  blob(head, D.body, Hh * 0.7, Hh * 0.55, L * 0.38, 0, -Hh * 0.05, L * 0.72);
  dinoEyes(head, Hh * 0.68, Hh * 0.45, L * 0.25, Hh * 0.28, D.body);
  const jaw = new THREE.Group(); jaw.position.set(0, -Hh * 0.35, L * 0.15); head.add(jaw);
  blob(jaw, D.belly, Hh * 0.62, Hh * 0.25, L * 0.45, 0, -Hh * 0.05, L * 0.45);
  if (o.beak) blob(head, 0x1b2a34, Hh * 0.35, Hh * 0.35, L * 0.2, 0, -Hh * 0.08, L * 1.05);
  if (o.frill) {
    // A big round frill with spikes round its edge, two long horns and a little nose horn
    const fr = new THREE.Mesh(GEO.cyl, pmat(D.frill)); fr.scale.set(Hh * 1.9, 0.12, Hh * 1.7); fr.rotation.x = Math.PI / 2 - 0.5; fr.position.set(0, Hh * 0.8, -L * 0.05); head.add(fr);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.1 + i * 0.8 / 6);
      spike(head, o.longSpikes ? D.mark : 0xe4cd9e, Hh * (o.longSpikes ? 0.16 : 0.13), Hh * (o.longSpikes ? 1.1 : 0.35), Math.cos(a) * Hh * 1.85, Hh * 0.8 + Math.sin(a) * Hh * 1.5, -L * 0.05 - Math.sin(a) * Hh * 0.75, 0, 0, a - Math.PI / 2);
    }
    [1, -1].forEach(s => blob(head, D.mark, Hh * 0.35, Hh * 0.35, 0.06, s * Hh * 1.0, Hh * 1.3, -L * 0.05 - 0.15, -0.5));
    if (!o.longSpikes) [1, -1].forEach(s => spike(head, 0xf4f4f4, Hh * 0.13, Hh * 1.5, s * Hh * 0.45, Hh * 0.75, L * 0.45, 1.0, 0, -s * 0.15));
    spike(head, 0xf4f4f4, Hh * (o.longSpikes ? 0.2 : 0.12), Hh * (o.longSpikes ? 1.4 : 0.6), 0, Hh * 0.4, L * 0.85, 0.45, 0, 0);
  }
  // tail
  const tail = new THREE.Group(); tail.position.copy(B0); body.add(tail);
  const T = o.tailLen, tp = [0, 1, 2, 3, 4].map(k => V3(0, -k * T * 0.04, -T * k / 4));
  chain(tail, tp, [R * 0.78, R * 0.55, R * 0.36, R * 0.2, R * 0.06], D.body, { sx: 0.88 });
  if (o.club) { const p = tp[4]; blob(tail, D.mark, R * 0.42, R * 0.3, R * 0.38, 0, p.y, p.z + R * 0.1); [1, -1].forEach(s => blob(tail, D.mark, R * 0.22, R * 0.2, R * 0.25, s * R * 0.32, p.y, p.z + R * 0.1)); }
  if (o.armor) {
    for (let i = 0; i < 7; i++) for (let j = -2; j <= 2; j++) {
      const p = B0.clone().lerp(C, i / 6), a = j * 0.42;
      spike(body, D.mark, R * 0.08, R * 0.22, Math.sin(a) * R * 0.85, p.y + Math.cos(a) * R * 0.85 + R * 0.05, p.z, 0, 0, -a);
    }
    [1, -1].forEach(s => { for (let i = 0; i < 5; i++) { const p = B0.clone().lerp(C, i / 4); spike(body, 0xf4f4f4, R * 0.08, R * 0.35, s * R * 0.92, p.y - R * 0.05, p.z, 0, 0, -s * Math.PI / 2); } });
  }
  if (o.tailSpikes) [[1, 0.6], [-1, 0.6], [1, 0.85], [-1, 0.85]].forEach(([s, t]) => { const p = tp[0].clone().lerp(tp[4], t); spike(tail, 0xf4f4f4, R * 0.07, R * 0.6, s * R * 0.25, p.y + R * 0.25, p.z, 0, 0, -s * 0.9); });
  if (o.plates) {
    // Two rows of plates along the back and down the tail
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      const onTail = t < 0.3;
      const pos = onTail ? tp[0].clone().lerp(tp[2], 1 - t / 0.3) : B0.clone().lerp(M, Math.min(1, (t - 0.3) / 0.35)).lerp(C, Math.max(0, (t - 0.65) / 0.35));
      const h = R * (0.35 + Math.sin(t * Math.PI) * 0.65);
      const pl = new THREE.Mesh(CONE, pmat(D.plates)); pl.scale.set(0.06, h, h * 0.75); pl.castShadow = true;
      pl.position.set(i % 2 ? 0.09 : -0.09, pos.y + (onTail ? R * 0.45 : R * 0.9) + h * 0.4, pos.z);
      (onTail ? tail : body).add(pl);
    }
  }
  if (o.backSpikes) for (let i = 0; i < 4; i++) { const p = B0.clone().lerp(M, i / 4); [1, -1].forEach(s => spike(body, 0xf4f4f4, R * 0.08, R * 0.7, s * R * 0.12, p.y + R * 1.05, p.z, 0, 0, -s * 0.25)); }
  if (o.backStuds) studsOn(body, D.body, 0, M.y + R * 0.98, M.z - 0.2, 2, 2);
  // four sturdy legs
  [[1, o.bodyLen * 0.32, hF], [-1, o.bodyLen * 0.32, hF], [1, -o.bodyLen * 0.32, hB], [-1, -o.bodyLen * 0.32, hB]].forEach(([s, z, h]) => {
    const leg = new THREE.Group(); leg.position.set(s * R * 0.62, h, z); g.add(leg);
    const lr = o.legR;
    blob(leg, D.body, lr * 1.05, h * 0.35, lr * 1.15, 0, -h * 0.12, 0);
    chain(leg, [V3(0, -h * 0.3, 0), V3(0, -h * 0.65, lr * 0.1), V3(0, -h * 0.94, 0)], [lr * 0.85, lr * 0.72, lr * 0.7], D.body);
    blob(leg, D.body, lr * 0.85, lr * 0.3, lr * 0.95, 0, -h * 0.96, lr * 0.15);
    for (let k = -1; k <= 1; k++) blob(leg, 0xf4f4f4, lr * 0.16, lr * 0.14, lr * 0.16, k * lr * 0.45, -h * 0.95, lr * 0.95);
    mergeGroup(leg);
    u.legs.push(leg);
  });
  mergeGroup(body); mergeGroup(head); mergeGroup(jaw); mergeGroup(tail);
  Object.assign(u, { head, jaw, tail, backY: M.y + R * 1.0, lieY: Math.min(hF, hB) - R * 0.45 });
  g.userData = u;
  return g;
}

function pteroDino(kind) {
  const D = DINOS[kind || "ptero"];
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  body.position.y = 1.1;
  if (kind === "quetz") { body.scale.setScalar(2.4); body.position.y = 2.4; }
  blob(body, D.body, 0.32, 0.3, 0.7, 0, 0, 0);
  blob(body, D.belly, 0.25, 0.22, 0.55, 0, -0.08, 0.05);
  chain(body, [V3(0, 0.1, 0.55), V3(0, 0.35, 0.85)], [0.18, 0.13], D.body);
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.95); body.add(head);
  blob(head, D.body, 0.16, 0.16, 0.25, 0, 0, 0);
  if (kind === "dimorph") { blob(head, D.body, 0.15, 0.2, 0.3, 0, -0.02, 0.25); for (let i = 0; i < 4; i++) [1, -1].forEach(s => spike(head, 0xf4f4f4, 0.02, 0.08, s * 0.1, -0.18, 0.15 + i * 0.08, Math.PI, 0, 0)); }
  else spike(head, 0xf2cd37, 0.08, 1.0, 0, -0.04, 0.6, Math.PI / 2, 0, 0);
  spike(head, D.crest, 0.06, 0.8, 0, 0.15, -0.35, -Math.PI / 2 - 0.4, 0, 0);
  dinoEyes(head, 0.11, 0.05, 0.08, 0.07, D.body);
  mergeGroup(head);
  const wings = [];
  [1, -1].forEach(s => {
    const w = new THREE.Group(); w.position.set(s * 0.25, 0.1, 0.15); body.add(w);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.25); shape.lineTo(2.6, 0.05); shape.lineTo(2.2, -0.35); shape.lineTo(0.8, -0.55); shape.lineTo(0, -0.5);
    const mem = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshPhongMaterial({ color: legoColor(D.body), shininess: 38, specular: 0x262626, side: THREE.DoubleSide }));
    mem.rotation.x = -Math.PI / 2; mem.scale.x = s; mem.castShadow = true;
    w.add(mem);
    chain(w, [V3(0, 0.02, 0.2), V3(s * 1.3, 0.04, 0.15), V3(s * 2.6, 0.03, -0.05)], [0.07, 0.05, 0.03], D.mark);
    wings.push(w);
  });
  [1, -1].forEach(s => chain(body, [V3(s * 0.15, -0.2, -0.35), V3(s * 0.15, -0.9, -0.3)], [0.06, 0.04], D.mark));
  g.userData = { kind: kind || "ptero", legs: [], wings, head, body, backY: 1.4, fly: true };
  return g;
}

const DINO_SHAPES = {
  trex: () => bipedDino("trex", { hipY: 2.1, bodyR: 0.95, bodyLen: 1.9, neckLen: 0.7, neckUp: 0.45, neckThin: 0.5, headLen: 1.45, headH: 0.55, tailLen: 4.6, legR: 0.55, armLen: 0.55, teeth: true, backStuds: true }),
  raptor: () => bipedDino("raptor", { hipY: 1.05, bodyR: 0.42, bodyLen: 1.0, neckLen: 0.6, neckUp: 0.55, neckThin: 0.55, headLen: 0.85, headH: 0.24, tailLen: 2.2, legR: 0.25, armLen: 0.55, teeth: true, sickle: true, sideStripe: true, backStuds: true }),
  galli: () => bipedDino("galli", { hipY: 1.55, bodyR: 0.42, bodyLen: 0.9, neckLen: 1.4, neckUp: 0.85, neckThin: 0.35, headLen: 0.5, headH: 0.17, tailLen: 1.7, legR: 0.24, armLen: 0.45, beak: true, backStuds: true }),
  trike: () => quadDino("trike", { hipF: 1.05, hipB: 1.15, bodyR: 1.0, bodyLen: 2.6, neck: [[0, -0.05, 0.6]], neckR: [0.65, 0.55], headLen: 1.3, headH: 0.6, tailLen: 2.0, legR: 0.32, frill: true, beak: true, backStuds: true, hump: 0.35 }),
  stego: () => quadDino("stego", { hipF: 0.9, hipB: 1.3, bodyR: 0.95, bodyLen: 2.4, neck: [[0, -0.25, 0.5], [0, -0.45, 0.9]], neckR: [0.55, 0.38, 0.3], headLen: 0.7, headH: 0.3, tailLen: 2.6, legR: 0.3, plates: true, tailSpikes: true, backStuds: true, hump: 0.7 }),
  brachio: () => quadDino("brachio", { hipF: 2.3, hipB: 1.8, bodyR: 1.1, bodyLen: 3.0, neck: [[0, 1.2, 0.6], [0, 2.6, 0.9], [0, 3.8, 1.0], [0, 4.6, 1.3]], neckR: [0.6, 0.45, 0.34, 0.28, 0.26], headLen: 0.8, headH: 0.32, tailLen: 3.4, legR: 0.38, backStuds: true, hump: 0.5 }),
  ptero: () => pteroDino("ptero"),
  dimorph: () => pteroDino("dimorph"),
  quetz: () => pteroDino("quetz"),
  pyro: () => bipedDino("pyro", { hipY: 1.05, bodyR: 0.42, bodyLen: 1.0, neckLen: 0.6, neckUp: 0.6, neckThin: 0.55, headLen: 0.75, headH: 0.24, tailLen: 2.2, legR: 0.25, armLen: 0.6, teeth: true, sickle: true, feathers: true }),
  baryonyx: () => bipedDino("baryonyx", { hipY: 1.6, bodyR: 0.7, bodyLen: 1.7, neckLen: 0.9, neckUp: 0.4, neckThin: 0.5, headLen: 1.6, headH: 0.26, tailLen: 3.4, legR: 0.4, armLen: 0.9, teeth: true, bigClaws: true, sideStripe: true, backStuds: true }),
  compy: () => bipedDino("compy", { hipY: 0.45, bodyR: 0.18, bodyLen: 0.4, neckLen: 0.35, neckUp: 0.6, neckThin: 0.55, headLen: 0.3, headH: 0.1, tailLen: 0.9, legR: 0.1, armLen: 0.2, teeth: true, sideStripe: true }),
  iguano: () => bipedDino("iguano", { hipY: 1.9, bodyR: 0.85, bodyLen: 1.8, neckLen: 0.8, neckUp: 0.5, neckThin: 0.5, headLen: 0.85, headH: 0.32, tailLen: 3.2, legR: 0.48, armLen: 1.0, beak: true, thumb: true, backStuds: true }),
  styraco: () => quadDino("styraco", { hipF: 1.0, hipB: 1.1, bodyR: 0.95, bodyLen: 2.4, neck: [[0, -0.05, 0.6]], neckR: [0.62, 0.52], headLen: 1.2, headH: 0.55, tailLen: 2.0, legR: 0.3, frill: true, longSpikes: true, beak: true, backStuds: true, hump: 0.35 }),
  kentro: () => quadDino("kentro", { hipF: 0.75, hipB: 1.05, bodyR: 0.75, bodyLen: 1.9, neck: [[0, -0.2, 0.45], [0, -0.35, 0.8]], neckR: [0.5, 0.36, 0.28], headLen: 0.55, headH: 0.25, tailLen: 2.2, legR: 0.26, plates: true, tailSpikes: true, backSpikes: true, backStuds: true, hump: 0.6 }),
  allo: () => bipedDino("allo", { hipY: 1.8, bodyR: 0.8, bodyLen: 1.7, neckLen: 0.7, neckUp: 0.45, neckThin: 0.5, headLen: 1.2, headH: 0.42, tailLen: 3.8, legR: 0.45, armLen: 0.7, teeth: true, browCrest: true, backStuds: true }),
  giga: () => bipedDino("giga", { hipY: 2.5, bodyR: 1.15, bodyLen: 2.3, neckLen: 0.8, neckUp: 0.4, neckThin: 0.5, headLen: 1.8, headH: 0.58, tailLen: 5.4, legR: 0.62, armLen: 0.75, teeth: true, browCrest: true, backStuds: true }),
  theriz: () => bipedDino("theriz", { hipY: 2.0, bodyR: 0.85, bodyLen: 1.3, neckLen: 1.6, neckUp: 0.8, neckThin: 0.35, headLen: 0.5, headH: 0.2, tailLen: 1.6, legR: 0.45, armLen: 1.4, bigClaws: true, beak: true, feathers: true, backStuds: true }),
  spino: () => bipedDino("spino", { hipY: 1.9, bodyR: 0.85, bodyLen: 2.2, neckLen: 1.0, neckUp: 0.5, neckThin: 0.45, headLen: 1.9, headH: 0.32, tailLen: 4.2, legR: 0.45, armLen: 0.8, teeth: true, sail: true, backStuds: true }),
  parasaur: () => bipedDino("parasaur", { hipY: 1.8, bodyR: 0.8, bodyLen: 1.8, neckLen: 0.9, neckUp: 0.6, neckThin: 0.45, headLen: 0.8, headH: 0.28, tailLen: 3.2, legR: 0.45, armLen: 0.9, beak: true, tubeCrest: true, backStuds: true }),
  dilo: () => bipedDino("dilo", { hipY: 1.2, bodyR: 0.45, bodyLen: 1.1, neckLen: 0.8, neckUp: 0.55, neckThin: 0.5, headLen: 0.8, headH: 0.25, tailLen: 2.4, legR: 0.28, armLen: 0.55, teeth: true, doubleCrest: true, backStuds: true }),
  pachy: () => bipedDino("pachy", { hipY: 1.3, bodyR: 0.6, bodyLen: 1.2, neckLen: 0.6, neckUp: 0.55, neckThin: 0.55, headLen: 0.6, headH: 0.3, tailLen: 2.2, legR: 0.34, armLen: 0.4, dome: true, backStuds: true }),
  carno: () => bipedDino("carno", { hipY: 1.7, bodyR: 0.7, bodyLen: 1.6, neckLen: 0.6, neckUp: 0.5, neckThin: 0.55, headLen: 0.9, headH: 0.42, tailLen: 3.4, legR: 0.45, armLen: 0.25, teeth: true, horns: true, backStuds: true }),
  ankylo: () => quadDino("ankylo", { hipF: 0.8, hipB: 0.85, bodyR: 1.05, bodyLen: 2.6, neck: [[0, -0.1, 0.4]], neckR: [0.55, 0.45], headLen: 0.7, headH: 0.42, tailLen: 2.6, legR: 0.32, armor: true, club: true, backStuds: true, hump: 0.25 }),
};

function makeDino(kind, scale) {
  const g = DINO_SHAPES[kind]();
  const s = scale || 1;
  g.scale.setScalar(s);
  g.userData.backY *= s;
  g.userData.lieY = (g.userData.lieY || 0) * s;
  g.userData.s = s;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  scene.add(g);
  return g;
}

function animateDino(g, moving, t, speed, roar) {
  const u = g.userData;
  if (u.fly) {
    u.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.sin(t * (moving ? 6 : 2)) * (moving ? 0.6 : 0.15));
    return;
  }
  const a = moving ? Math.sin(t * (speed || 6)) * 0.45 : 0;
  u.legs.forEach((l, i) => l.rotation.x = u.quad ? (i === 0 || i === 3 ? a : -a) : (i ? a : -a));
  if (u.tail) u.tail.rotation.y = Math.sin(t * 1.8) * 0.15;
  u.head.rotation.x = Math.sin(t * 1.3) * 0.06 - (roar ? 0.35 : 0);
  if (u.jaw) u.jaw.rotation.x = roar ? 0.55 : (Math.sin(t * 0.7) > 0.95 ? 0.25 : 0);
}

// Floating "Z z z" over sleeping dinosaurs
const zzzTex = (() => {
  const c = document.createElement("canvas"); c.width = 128; c.height = 64;
  const x = c.getContext("2d");
  x.font = "900 34px Arial"; x.fillStyle = "#ffffff"; x.strokeStyle = "#1b2a34"; x.lineWidth = 6;
  [["Z", 8, 56, 34], ["z", 50, 40, 26], ["z", 84, 26, 20]].forEach(([t, px, py, fs]) => { x.font = "900 " + fs + "px Arial"; x.strokeText(t, px, py); x.fillText(t, px, py); });
  return new THREE.CanvasTexture(c);
})();
function updateSleep(d, dt) {
  const u = d.m.userData;
  d.lie = (d.lie || 0) + ((d.sleep > 0 ? 1 : 0) - (d.lie || 0)) * Math.min(1, dt * 1.5);
  if (u.head.userData.lids) u.head.userData.lids.visible = d.lie > 0.7;
  if (d.lie > 0.01) {
    d.m.position.y = (d.fy || 0) - (u.lieY || 0) * d.lie;
    u.head.rotation.x = 0.3 * d.lie;
    if (u.jaw) u.jaw.rotation.x = 0;
    // Slow sleepy breathing
    const b = 1 + Math.sin(d.t * 1.6) * 0.025 * d.lie;
    d.m.children[0].scale.set(b, b, 1);
  }
  if (d.sleep > 0 && d.lie > 0.6) {
    if (!d.zzz) { d.zzz = new THREE.Sprite(new THREE.SpriteMaterial({ map: zzzTex, transparent: true, depthWrite: false })); scene.add(d.zzz); }
    const f = (d.t * 0.5) % 1;
    d.zzz.visible = true;
    d.zzz.scale.set(1.6, 0.8, 1);
    d.zzz.material.opacity = Math.sin(f * Math.PI);
    u.head.getWorldPosition(d.zzz.position);
    d.zzz.position.y += 0.9 * (d.m.userData.s || 1) + f * 1.2;
  } else if (d.zzz) d.zzz.visible = false;
}

// A dinosaur in the park: wanders around inside its area
function dinoActor(kind, x, z, area, scale) {
  const m = makeDino(kind, scale);
  m.position.set(x, 0, z);
  // Some dinosaurs are having a nap when you arrive
  const sleep = area && kind !== "ptero" && Math.random() < 0.3 ? 20 + Math.random() * 40 : 0;
  return { kind, m, x, z, yaw: Math.random() * 6, area, tx: x, tz: z, wait: Math.random() * 3, t: Math.random() * 10, speed: DINOS[kind].speed * Math.max(0.6, scale || 1) * 0.5, follow: false, home: true, sleep, lie: sleep ? 1 : 0 };
}
function wanderDino(d, dt) {
  d.t += dt;
  let moving = false;
  if (d.goal || d.follow || d.isPet || d.escaped) d.sleep = 0;
  if (d.sleep > 0 || d.lie > 0.05) {
    // Asleep (or waking up slowly)
    d.sleep -= dt;
    d.m.position.x = d.x; d.m.position.z = d.z; d.m.rotation.y = d.yaw;
    animateDino(d.m, false, d.t * 0.5, 6, false);
    updateSleep(d, dt);
    return false;
  }
  if (d.zzz) d.zzz.visible = false;
  if (d.goal) { d.tx = d.goal.x; d.tz = d.goal.z; }
  const dx = d.tx - d.x, dz = d.tz - d.z, dist = Math.hypot(dx, dz);
  if (dist > 0.6 && (d.wait <= 0 || d.goal)) {
    const sp = d.run ? d.speed * 2.2 : d.speed;
    const step = Math.min(dist, sp * dt);
    d.x += dx / dist * step; d.z += dz / dist * step;
    const want = Math.atan2(dx, dz);
    let dy = want - d.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
    d.yaw += dy * Math.min(1, dt * 4);
    moving = true;
  } else if (!d.goal) {
    d.wait -= dt;
    if (d.wait <= 0 && dist <= 0.6) {
      const a = d.area;
      if (a && a.x0 != null) { d.tx = a.x0 + 2 + Math.random() * (a.x1 - a.x0 - 4); d.tz = a.z0 + 2 + Math.random() * (a.z1 - a.z0 - 4); }
      else if (a) { const ang = Math.random() * 6.28, r = Math.random() * (a.r || 10); d.tx = a.x + Math.cos(ang) * r; d.tz = a.z + Math.sin(ang) * r; }
      d.wait = 1 + Math.random() * 4;
      if (a && d.kind !== "ptero" && Math.random() < 0.1) d.sleep = 15 + Math.random() * 30;
    }
  }
  d.m.position.set(d.x, d.fy || 0, d.z);
  d.m.rotation.y = d.yaw;
  animateDino(d.m, moving, d.t * 1.6, d.run ? 10 : 6, d.roar > 0);
  return moving;
}

// ================= Vehicles =================
function wheel(g, x, y, z, r, w, list) {
  const wg = new THREE.Group(); wg.position.set(x, y, z); g.add(wg);
  const t = new THREE.Mesh(GEO.cyl, pmat(0x1b2a34)); t.scale.set(r, w, r); t.rotation.z = Math.PI / 2; wg.add(t);
  const h = new THREE.Mesh(GEO.cyl, pmat(0xa0a5a9)); h.scale.set(r * 0.5, w * 1.05, r * 0.5); h.rotation.z = Math.PI / 2; wg.add(h);
  const spoke = new THREE.Mesh(GEO.box, pmat(0x6c6e68)); spoke.scale.set(w * 1.1, r * 0.8, r * 0.18); wg.add(spoke);
  list.push(wg);
  return wg;
}
function finishVehicle(g, wheels, r) {
  g.userData.wheels = wheels; g.userData.wheelR = r;
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  scene.add(g);
  return g;
}
function makeBike(color) {
  const g = new THREE.Group(), w = [];
  wheel(g, 0, 0.36, 0.78, 0.36, 0.14, w); wheel(g, 0, 0.36, -0.72, 0.36, 0.16, w);
  brick(0, 0.36, -0.05, 0.3, 0.3, 1.1, color, { parent: g, studs: false });
  brick(0, 0.66, 0.25, 0.4, 0.26, 0.55, color, { parent: g, studs: false });
  brick(0, 0.66, -0.35, 0.32, 0.14, 0.65, 0x1b2a34, { parent: g, studs: false });
  brick(0, 0.36, -0.75, 0.3, 0.12, 0.5, 0xa0a5a9, { parent: g, studs: false });
  const fork = new THREE.Mesh(GEO.cyl, pmat(0xa0a5a9)); fork.scale.set(0.04, 0.85, 0.04); fork.rotation.x = -0.35; fork.position.set(0, 0.75, 0.66); g.add(fork);
  brick(0, 1.08, 0.55, 0.85, 0.06, 0.08, 0x1b2a34, { parent: g, studs: false });
  const lamp = new THREE.Mesh(GEO.sph, new THREE.MeshPhongMaterial({ color: 0xfff6c0, emissive: 0x806a30 })); lamp.scale.setScalar(0.1); lamp.position.set(0, 0.95, 0.78); g.add(lamp);
  return finishVehicle(g, w, 0.36);
}
function makeQuad(color) {
  const g = new THREE.Group(), w = [];
  [[0.62, 0.62], [-0.62, 0.62], [0.62, -0.62], [-0.62, -0.62]].forEach(([x, z]) => wheel(g, x, 0.36, z, 0.36, 0.3, w));
  brick(0, 0.36, 0, 0.9, 0.36, 1.5, color, { parent: g, studs: false });
  brick(0, 0.72, -0.2, 0.5, 0.14, 0.7, 0x1b2a34, { parent: g, studs: false });
  brick(0, 0.72, 0.5, 1.3, 0.1, 0.5, color, { parent: g });
  brick(0, 0.72, -0.75, 1.3, 0.1, 0.4, 0x6c6e68, { parent: g });
  const col = new THREE.Mesh(GEO.cyl, pmat(0x6c6e68)); col.scale.set(0.04, 0.4, 0.04); col.position.set(0, 0.95, 0.35); g.add(col);
  brick(0, 1.13, 0.35, 0.8, 0.06, 0.08, 0x1b2a34, { parent: g, studs: false });
  return finishVehicle(g, w, 0.36);
}
function makeCar(color) {
  const g = new THREE.Group(), w = [];
  [[0.95, 1.05], [-0.95, 1.05], [0.95, -1.05], [-0.95, -1.05]].forEach(([x, z]) => wheel(g, x, 0.42, z, 0.42, 0.3, w));
  brick(0, 0.3, 0, 1.8, 0.45, 3.2, color, { parent: g, studs: false });
  brick(0, 0.75, 1.15, 1.8, 0.25, 0.9, color, { parent: g });
  brick(0, 0.75, -1.35, 1.8, 0.25, 0.5, color, { parent: g });
  [0.1, -0.85].forEach(z => { brick(0, 0.75, z, 1.6, 0.15, 0.5, 0xf4f4f4, { parent: g, studs: false }); brick(0, 0.9, z - 0.25, 1.6, 0.45, 0.12, 0xf4f4f4, { parent: g, studs: false }); });
  [-0.85, 0.85].forEach(x => { brick(x, 0.75, -0.35, 0.1, 1.3, 0.1, 0x1b2a34, { parent: g, studs: false }); });
  brick(0, 2.05, -0.35, 1.8, 0.1, 0.15, 0x1b2a34, { parent: g, studs: false });
  const glass = new THREE.Mesh(GEO.box, new THREE.MeshPhongMaterial({ color: 0x9fc3e9, transparent: true, opacity: 0.5, shininess: 90 }));
  glass.scale.set(1.7, 0.5, 0.06); glass.position.set(0, 1.25, 0.7); glass.rotation.x = -0.25; g.add(glass);
  brick(0, 0.3, 1.62, 1.6, 0.25, 0.08, 0xa0a5a9, { parent: g, studs: false });
  [0.6, -0.6].forEach(x => { const l = new THREE.Mesh(GEO.sph, new THREE.MeshPhongMaterial({ color: 0xfff6c0, emissive: 0x806a30 })); l.scale.set(0.15, 0.12, 0.06); l.position.set(x, 0.65, 1.61); g.add(l); });
  return finishVehicle(g, w, 0.42);
}
function makeTruck() {
  const g = new THREE.Group(), w = [];
  [[1.1, 2.0], [-1.1, 2.0], [1.1, -0.8], [-1.1, -0.8], [1.1, -1.9], [-1.1, -1.9]].forEach(([x, z]) => wheel(g, x, 0.5, z, 0.5, 0.35, w));
  brick(0, 0.45, -0.3, 2.2, 0.35, 5.2, 0x1b2a34, { parent: g, studs: false });
  brick(0, 0.8, 1.6, 2.3, 1.5, 1.4, 0xf2cd37, { parent: g, studs: false });
  brick(0, 2.3, 1.6, 2.3, 0.15, 1.4, 0xf2cd37, { parent: g });
  brick(0, 0.8, 2.4, 2.3, 0.6, 0.3, 0xf2cd37, { parent: g, studs: false });
  const glass = new THREE.Mesh(GEO.box, new THREE.MeshPhongMaterial({ color: 0x9fc3e9, transparent: true, opacity: 0.6, shininess: 90 }));
  glass.scale.set(2.1, 0.7, 0.06); glass.position.set(0, 1.85, 2.31); g.add(glass);
  [1.16, -1.16].forEach(x => { const s = glass.clone(); s.scale.set(0.06, 0.6, 0.9); s.position.set(x, 1.85, 1.6); g.add(s); });
  brick(0, 0.8, -1.0, 2.3, 0.15, 3.6, 0x6c6e68, { parent: g, studs: false });
  [1.1, -1.1].forEach(x => { for (let k = 0; k < 2; k++) brick(x, 0.95 + k * BH * 0.8, -1.0, 0.12, BH * 0.8, 3.6, k ? 0x1b2a34 : 0xf2cd37, { parent: g, studs: false }); });
  const sign = textSign("DINO TRANSPORT", 3.2, 0.5, "#1b2a34", "#f2cd37");
  [1.17, -1.17].forEach(x => { const s = sign.clone(); s.position.set(x, 1.4, 1.6); s.scale.set(0.42, 1, 1); s.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(s); });
  [0.7, -0.7].forEach(x => { const l = new THREE.Mesh(GEO.sph, new THREE.MeshPhongMaterial({ color: 0xfff6c0, emissive: 0x806a30 })); l.scale.set(0.18, 0.14, 0.06); l.position.set(x, 1.1, 2.56); g.add(l); });
  const beacon = new THREE.Mesh(GEO.sph, new THREE.MeshPhongMaterial({ color: 0xfe8a18, emissive: 0xa04000 })); beacon.scale.set(0.15, 0.12, 0.15); beacon.position.set(0, 2.55, 1.6); g.add(beacon);
  g.userData.cargo = new THREE.Group(); g.userData.cargo.position.set(0, 0.95, -1.0); g.add(g.userData.cargo);
  return finishVehicle(g, w, 0.5);
}

// A see-through ball that rolls along with you sitting inside
function makeBall() {
  const g = new THREE.Group(), shell = new THREE.Group(); shell.position.y = 1.35; g.add(shell);
  shell.add(new THREE.Mesh(new THREE.SphereGeometry(1.35, 24, 16), new THREE.MeshPhongMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.25, shininess: 90, depthWrite: false })));
  [0, 1].forEach(k => { const r = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.05, 8, 40), pmat(k ? 0xf4f4f4 : 0xfe8a18)); r.rotation.y = k * Math.PI / 2; shell.add(r); });
  brick(0, 0.55, -0.15, 1.2, 0.2, 1, 0x1b2a34, { parent: g, studs: false }); brick(0, 0.75, -0.6, 1.2, 0.7, 0.15, 0xfe8a18, { parent: g, studs: false });
  return finishVehicle(g, [shell], 1.35);
}
function makeHeli() {
  const g = new THREE.Group();
  const P = { parent: g, studs: false };
  brick(0, 0.55, 0, 1.8, 0.5, 2.8, 0xf4f4f4, P);
  brick(0, 1.05, -0.95, 1.8, 1.3, 0.9, 0xc91a09, P);
  brick(0, 2.35, -0.35, 1.8, 0.2, 2.1, 0xc91a09, { parent: g });
  [0.85, -0.85].forEach(x => brick(x, 1.05, 0.55, 0.1, 1.3, 0.1, 0xc91a09, P));
  const glass = new THREE.Mesh(GEO.sph, new THREE.MeshPhongMaterial({ color: 0x9fc3e9, transparent: true, opacity: 0.4, shininess: 90 }));
  glass.scale.set(0.9, 0.85, 1.0); glass.position.set(0, 1.4, 0.75); g.add(glass);
  brick(0, 1.05, -0.35, 1.5, 0.12, 0.5, 0x1b2a34, P);
  brick(0, 1.5, -2.7, 0.4, 0.45, 2.7, 0xf4f4f4, P);
  brick(0, 1.6, -4.0, 0.15, 1.2, 0.6, 0xc91a09, P);
  [0.8, -0.8].forEach(x => { brick(x, 0.08, 0, 0.14, 0.12, 3, 0x1b2a34, P); [0.8, -0.8].forEach(z => brick(x, 0.2, z, 0.1, 0.38, 0.1, 0x1b2a34, P)); });
  brick(0, 2.55, -0.35, 0.2, 0.35, 0.2, 0x6c6e68, P);
  const rotor = new THREE.Group(); rotor.position.set(0, 2.95, -0.35); g.add(rotor);
  brick(0, 0, 0, 7, 0.06, 0.3, 0x1b2a34, { parent: rotor, studs: false }); brick(0, 0, 0, 0.3, 0.06, 7, 0x1b2a34, { parent: rotor, studs: false });
  const tr = new THREE.Group(); tr.position.set(0.2, 2.3, -4.0); g.add(tr);
  brick(0, -0.7, 0, 0.05, 1.4, 0.15, 0x1b2a34, { parent: tr, studs: false });
  g.userData.rotor = rotor; g.userData.tailRotor = tr;
  return finishVehicle(g, [], 1);
}

// ================= The jeep =================
function makeJeep() {
  const g = new THREE.Group(), wl = [];
  brick(0, 0.45, 0, 2.0, 0.6, 3.6, 0x237841, { parent: g, studs: false });
  brick(0, 1.05, 0.9, 2.0, 0.25, 1.4, 0x237841, { parent: g });
  brick(0, 1.05, -0.9, 2.0, 0.5, 1.2, 0x237841, { parent: g });
  const glass = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0x9fc3e9, transparent: true, opacity: 0.55, roughness: 0.05 }));
  glass.scale.set(1.9, 0.6, 0.08); glass.position.set(0, 1.4, 0.15); g.add(glass);
  brick(0, 1.05, -0.2, 0.3, 0.3, 0.3, 0x1b2a34, { parent: g, studs: false });
  brick(0, 0.75, 1.82, 1.6, 0.2, 0.1, 0xf2cd37, { parent: g, studs: false });
  [[1, 1.2], [-1, 1.2], [1, -1.2], [-1, -1.2]].forEach(([x, z]) => wheel(g, x, 0.45, z, 0.45, 0.35, wl));
  g.userData.wheels = wl; g.userData.wheelR = 0.45;
  const sign = textSign("PARK RANGER", 1.6, 0.3, "#f2cd37", "#237841"); sign.position.set(1.01, 0.65, 0); sign.rotation.y = Math.PI / 2; g.add(sign);
  const sign2 = sign.clone(); sign2.position.x = -1.01; sign2.rotation.y = -Math.PI / 2; g.add(sign2);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  scene.add(g);
  return g;
}
