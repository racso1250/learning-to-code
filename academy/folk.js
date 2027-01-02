// The Game Academy: you, your pet, and the people who work here.
// Bodies, faces, hair and capes come from Emberwing's files. This file chooses what everybody looks like.

const SIZES = [{ kid: 1, scale: 0.92, head: 0.95, fat: 0.86, squint: 1.25 }, { scale: 1.06, head: 0.87, fat: 0.88, squint: 1.12 }, { scale: 1.18, head: 0.82, fat: 0.94 }];
const FACES = [{ wide: 0.96, nose: 0.82 }, { wide: 0.88, nose: 0.9 }, { wide: 1.04, nose: 1.1 }];
const BEARDS = [0, 2, 3, 5, 6]; // none, short, long, braided, moustache (numbers from BSTY in body.js)
const capeC = id => (SHOP[2].items.find(i => i[0] === id) || [])[3];

// Turn your choices into the description that Rig understands
function lookOf(l, w) {
  const top = TOPS[l.top] || TOPS[0], dye = HAIRMORE[w.dye], hat = w.hat, o = { kind: w.dye === "elf" ? "elf" : "man", mine: 1, soft: l.size < 2 ? 1 : 0, skin: SKINS[l.skin], hair: dye || HAIRS[l.hair], eye: EYES[l.eye], hs: l.hs, bs: BEARDS[l.beard] || 0, ...SIZES[l.size], ...FACES[l.face] };
  const pants = LEGS[l.legs];
  if (w.outfit === "shirt") Object.assign(o, { field: 1, cloth: top, pants });
  if (w.outfit === "vest") Object.assign(o, { field: 1, cloth: blendC(top, "#f2ead8", 0.45), vest: shade(top, 0.62), pants });
  if (w.outfit === "coat") Object.assign(o, { field: 1, coat: 1, cloth: top, pants });
  if (w.outfit === "robe") Object.assign(o, { robe: 1, arm: 0, cloth: top });
  if (w.outfit === "ranger") Object.assign(o, { arm: 1, cloth: top });
  if (w.outfit === "dwarf") Object.assign(o, { arm: 2, cloth: top });
  if (w.outfit === "royal") Object.assign(o, { arm: 3, cloth: top });
  if (w.outfit === "knight") Object.assign(o, { field: 1, coat: 1, knight: 1, cloth: "#6e747a", pants: "#3a3a3c", tab: top });
  if (hat === "rune") o.helm = 1; if (hat === "ram") Object.assign(o, { helm: 2, des: undefined, ram: 1 }); if (hat === "visor") Object.assign(o, { helm: 3, knightHat: 1, crest: top });
  if (["wizard", "explorer", "party"].includes(hat) && o.hs === 4) o.hs = 1; // a top knot won't fit under a hat
  if (w.cape !== "none") o.cape = capeC(w.cape);
  return o;
}
const HATS = {
  party: () => { const L = [So(new THREE.ConeGeometry(0.085, 0.24, 30, 1), "#2f8fd0", "cloth", [0.02, 0.385, -0.02], [-0.06, 0, -0.1]), So(Sp(0.03), "#ffd25a", "down", [0.035, 0.515, -0.025])]; for (let i = 0; i < 12; i++) { const a = i * 2.4, y = 0.29 + (i % 4) * 0.045, r = 0.083 * (1 - (y - 0.265) / 0.25); L.push(So(Sp(0.012, 8), ["#ffd25a", "#f0708f", "#ffffff"][i % 3], "cloth", [0.02 + Math.cos(a) * r, y, -0.02 + Math.sin(a) * r])); } return L; },
  explorer: () => [So(new THREE.LatheGeometry([[0.24, -0.012], [0.235, 0.006], [0.19, 0.0], [0.142, 0.008], [0.14, 0.05], [0.128, 0.11], [0.09, 0.135], [0.03, 0.122], [0.001, 0.12]].map(p => new THREE.Vector2(...p)), 48), "#9a7a4a", "leather", [0, 0.205, -0.014], [-0.06, 0, 0], [1, 1, 1.1]), So(new THREE.TorusGeometry(0.143, 0.014, 8, 48), "#4a2f1a", "leather", [0, 0.232, -0.014], [1.51, 0, 0], [1, 1, 1.1]), So(new THREE.LatheGeometry([[0.14, 0], [0.19, -0.008], [0.235, -0.002], [0.24, -0.016]].map(p => new THREE.Vector2(...p)), 48), "#7d6138", "leather", [0, 0.203, -0.014], [-0.06, 0, 0], [1, 1, 1.1])],
  wizard: () => { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(lerp(0.14, 0.004, t ** 0.85), t * 0.42)); } const c = new THREE.LatheGeometry(pts, 40), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 0.42; p.setX(i, p.getX(i) + t * t * 0.1 + Math.sin(t * 9) * 0.008); p.setZ(i, p.getZ(i) * 1.1 - t * t * 0.07); } c.computeVertexNormals(); const L = [So(c, "#3a2f7c", "cloth", [0, 0.2, -0.014]), So(new THREE.LatheGeometry([[0.25, -0.014], [0.255, 0], [0.2, 0.004], [0.138, 0.012], [0.138, 0], [0.2, -0.008], [0.25, -0.014]].map(q => new THREE.Vector2(...q)), 48), "#332a6e", "cloth", [0, 0.2, -0.014], null, [1, 1, 1.08]), So(new THREE.TorusGeometry(0.142, 0.015, 8, 44), "#e2b04a", "gold", [0, 0.22, -0.014], [1.57, 0, 0], [1, 1, 1.1])]; for (let i = 0; i < 9; i++) { const a = i * 2.4, t = 0.18 + (i % 5) * 0.13, r = lerp(0.14, 0.004, t ** 0.85) + 0.002; const g = starG(0.016); g.scale(1, 1, 0.15); g.rotateY(Math.PI / 2 - a); g.translate(Math.cos(a) * r + t * t * 0.1, 0.2 + t * 0.42, -0.014 + Math.sin(a) * r * 1.1 - t * t * 0.07); L.push(So(g, "#f2cf66", "gold")); } return L; },
  phones: () => { const L = [So(new THREE.TorusGeometry(0.13, 0.012, 10, 40, Math.PI), "#2b2d33", "leather", [0, 0.15, -0.012]), So(new THREE.TorusGeometry(0.135, 0.006, 8, 40, Math.PI), "#e0559a", "steel", [0, 0.152, -0.012])]; for (const s of [-1, 1]) L.push(So(Cy(0.045, 0.045, 0.03, 26), "#e0559a", "ice", [s * 0.13, 0.13, -0.012], [0, 0, 1.5708]), So(new THREE.TorusGeometry(0.036, 0.016, 10, 26), "#22242a", "leather", [s * 0.112, 0.13, -0.012], [0, 1.5708, 0])); return L; },
  flowers: () => { const L = [], C = ["#f08fb0", "#ffd25a", "#ffffff", "#b07ae0", "#ff8a6a"]; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = Math.sin(a) * 0.126, z = Math.cos(a) * 0.142 - 0.012, y = 0.212 - Math.cos(a) * 0.012, big = i % 2; if (big) { for (let k = 0; k < 5; k++) { const b = k * 1.2566, g = Sp(0.014, 8); g.scale(1, 1, 0.4); g.translate(Math.cos(b) * 0.016, Math.sin(b) * 0.016, 0.01); g.rotateY(a); g.translate(x, y, z); L.push(So(g, C[(i >> 1) % 5], "skin")); } const g = Sp(0.009, 8); g.translate(0, 0, 0.018); g.rotateY(a); g.translate(x, y, z); L.push(So(g, "#e2a020", "down")); } else for (const q of [-1, 1]) { const g = Sp(0.02, 8); g.scale(1.3, 0.5, 0.35); g.rotateZ(q * 0.6); g.rotateY(a); g.translate(x * 1.04, y + q * 0.008, z * 1.04); L.push(So(g, "#4f8a3a", "skin")); } } return L; },
  crown: () => { const L = [So(new THREE.CylinderGeometry(0.124, 0.116, 0.05, 48, 1, true), "#e2b04a", "gold"), So(new THREE.CylinderGeometry(0.12, 0.112, 0.05, 48, 1, true).scale(-1, 1, 1), "#b98d42", "gold"), So(new THREE.TorusGeometry(0.117, 0.008, 8, 48), "#e2b04a", "gold", [0, -0.025, 0], [1.57, 0, 0])]; for (let i = 0; i < 10; i++) { const a = i * 0.6283, x = Math.sin(a) * 0.122, z = Math.cos(a) * 0.122; L.push(So(new THREE.ConeGeometry(0.022, 0.075, 4), "#e2b04a", "gold", [x, 0.055, z]), So(Sp(0.01, 10), "#f6e0a0", "gold", [x, 0.096, z]), So(new THREE.OctahedronGeometry(0.012, 1), i % 2 ? "#c02a3a" : "#2f7fd8", "ice", [x * 1.01, 0, z * 1.01])); } return L.map(g => { g.rotateX(-0.08); g.scale(1, 1, 1.1); g.translate(0, 0.245, -0.014); return g; }); },
};
const HATG = {};
function putHat(rig, hat) { if (!HATS[hat]) return; const m = new THREE.Mesh(HATG[hat] || (HATG[hat] = merge(HATS[hat]().map(fixIx))), FLESH); m.castShadow = m.receiveShadow = true; rig.head.add(m); }
function newRig(o) { // helmets need a couple of extra words of explanation
  const q = { ...o }; if (q.ram) q.des = { metal: 0, trim: 0, rune: 0 }; if (q.ram || q.knightHat) q.helm = 0;
  const r = new Rig(q, FLESH, HAIR, FLESHS); if (!q.field) r.inner.position.y = 0; // robes and armour have shorter legs, so stand them lower
  if (o.ram || o.knightHat) { const h = new THREE.Mesh(o.ram ? helmFor({ helm: 2, des: { metal: 0, trim: 0, rune: 0 } }) : knightHelm("#a9b0b8", "#b98d42", false), FLESH); h.castShadow = true; r.head.add(h); if (o.knightHat) { const c = new THREE.Mesh(crestGeo(o.crest), HAIR); c.castShadow = true; r.head.add(c); } }
  return r;
}
// Things to carry that Emberwing doesn't have
GEARS.lantern = () => [So(new THREE.TorusGeometry(0.05, 0.006, 8, 22), "#b98d42", "gold", [0, -0.03, 0]), So(new THREE.ConeGeometry(0.07, 0.05, 6), "#b98d42", "gold", [0, -0.1, 0]), So(Cy(0.06, 0.066, 0.02, 6), "#b98d42", "gold", [0, -0.27, 0]), ...[0, 1, 2, 3, 4, 5].map(i => So(Cy(0.005, 0.005, 0.15, 6), "#b98d42", "gold", [Math.cos(i * 1.047) * 0.058, -0.195, Math.sin(i * 1.047) * 0.058]))];
GEARS.balloon = () => { const b = Sp(0.19, 30), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 - 0.28 * (y / 0.19) ** 2; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.2); } } b.computeVertexNormals(); return [So(b, "#e0343f", "ice", [0.05, 1.1, -0.04]), So(new THREE.ConeGeometry(0.02, 0.03, 10), "#b02430", "ice", [0.05, 0.865, -0.04]), tubeG([[0, 0, 0], [0.02, 0.3, 0.01], [0.03, 0.6, -0.03], [0.05, 0.87, -0.04]], 0.003, "#e8e0d0", "cloth")]; };
HOLD.lantern = { R: [-0.36, 0.72, 0.2], U: [0, 1, 0.02] }; HOLD.balloon = { R: [-0.33, 0.86, 0.16], U: [0, 1, 0.05] };

// ---------- You ----------
let P = null, PET = null;
function makeMe() {
  const old = P, w = S.wear, r = newRig(lookOf(S.look, w)); putHat(r, w.hat);
  if (w.hold !== "none") { r.give("R", w.hold, FLESH); if (w.hold === "lantern") { const f = new THREE.Mesh(Sp(0.032, 12).scale(1, 1.6, 1).translate(0, -0.2, 0), flameM); r.tools.R.add(f); } if (w.hold === "sword") { r.give("S", "kite1", FLESH); } }
  scene.add(r.group); if (old) { scene.remove(old.rig.group); if (old.rig.cloth) CAPES.delete(old.rig.cloth); }
  P = { x: 0, z: -4.6, y: 0, ry: Math.PI, v: 0, ph: 0, vy: 0, land: 0, air: 0, wave: 0, ...(old || {}), rig: r, w: w.hold }; return P;
}
const PETS = {
  pup: () => new Beast({ kind: "wolf", c: "#9a6234", c2: "#ead9bd", eye: "#4a2a12", scale: 0.62 }, FLESH, HAIRP, FLESHS),
  wolf: () => new Beast({ kind: "wolf", c: "#e4e8ee", c2: "#f6f7f8", eye: "#6fc4ff", glow: 0.3, scale: 0.68 }, FLESH, HAIRP, FLESHS),
};
function makePet() {
  const k = S.wear.pet; if (PET && PET.k === k) return; if (PET) scene.remove(PET.rig.group); PET = null; if (k === "none") return;
  const fly = !PETS[k], r = fly ? new Drake(k, 0.17, 1) : PETS[k](); if (fly) { r.young(1); r.saddle.visible = false; }
  scene.add(r.group); PET = { k, fly, rig: r, x: P.x + 1, z: P.z + 0.6, y: 0, ry: P.ry, v: 0, ph: 0, f: 0, bt: 0 };
}
function petTick(dt, t) {
  const Q = PET; if (!Q) return; const hx = P.x + Math.cos(P.ry) * 0.95 - Math.sin(P.ry) * 0.7, hz = P.z - Math.sin(P.ry) * 0.95 - Math.cos(P.ry) * 0.7, dx = hx - Q.x, dz = hz - Q.z, d = hyp(dx, dz);
  if (d > 14) { Q.x = hx; Q.z = hz; } const want = d > (Q.v > 0.2 ? 0.35 : 1.0) ? clamp(d * 2.6, 1.2, 7.5) : 0; Q.v = lerp(Q.v, want, dt * 6); if (Q.v < 0.08) Q.v = 0; if (Q.v) { Q.ry = turnTo(Q.ry, Math.atan2(dx, dz), dt * 8); Q.x += Math.sin(Q.ry) * Q.v * dt; Q.z += Math.cos(Q.ry) * Q.v * dt; } else Q.ry = turnTo(Q.ry, Math.atan2(P.x - Q.x, P.z - Q.z), dt * 2);
  const at = { x: Q.x, z: Q.z }; bump(at, 0.28); Q.x = at.x; Q.z = at.z; Q.rig.group.position.set(Q.x, Q.y, Q.z); Q.rig.group.rotation.set(0, Q.ry, 0);
  if (Q.fly) { Q.f = lerp(Q.f, Q.v > 2 ? 1 : 0, dt * 2.5); Q.bt += dt * (7 + Q.f * 5); Q.y = Q.f * (1.15 + Math.sin(t * 2.2) * 0.1); Q.ph += Q.v * dt * 7; Q.rig.pose({ v: Q.v / 3 * (1 - Q.f), ph: Q.ph, t, f: Q.f, fl: Q.bt, beat: 1, fold: 1 - Q.f, look: Math.sin(t * 0.7) * 0.3, tail: 0, jaw: Math.max(0, Math.sin(t * 0.8) - 0.85) * 4 }); }
  else { Q.ph += Q.v * dt * (Q.v > 3 ? 2.6 : 4.5); Q.rig.pose(Q.ph, Q.v < 2.4 ? Q.v / 2.4 : 1 + clamp((Q.v - 2.4) / 4, 0, 1), { t, look: Q.v ? 0 : Math.sin(t * 0.8) * 0.4, head: Q.v ? 0 : -0.15 }); }
}
// ---------- Everybody else ----------
function addPerson(fl, k, x, z, ry, o) {
  const l = { eye: 0, face: 1, legs: 1, top: 0, ...k.look }, look = { ...lookOf(l, { outfit: "shirt", hat: "none", cape: "none", dye: "none" }), cloth: k.cloth, mine: 0 };
  if (k.vest) look.vest = k.vest; if (k.robe) { look.field = 0; look.robe = 1; } if (k.arm) { look.field = 0; look.arm = k.arm; } if (k.knight) Object.assign(look, { coat: 1, knight: 1, cloth: "#6e747a", pants: "#3a3a3c", tab: k.cloth, cape: k.cloth }); look.bs = k.look.beard || 0; if (k.look.beard) look.soft = 0;
  const r = newRig(look); if (k.hat) putHat(r, k.hat); fl.group.add(r.group); r.group.traverse(q => { q.userData.keep = 1; }); r.group.position.set(x, 0, z); const a = { ...o, n: k.n, lines: k.lines, rig: r, x, z, ry, home: ry, said: 0, talk: 0, seed: rand() * 9 }; fl.people.push(a); fl.rings.push([x, z, 0.35]); return a;
}
function peopleTick(dt, t) {
  for (const a of A.people) { const d = hyp(a.x - P.x, a.z - P.z), nr = d < 4.5; a.ry = turnTo(a.ry, nr ? Math.atan2(P.x - a.x, P.z - a.z) : a.home, dt * 2.4); a.talk = Math.max(0, a.talk - dt); a.rig.group.rotation.y = a.ry; a.rig.group.visible = hyp(a.x - camera.position.x, a.z - camera.position.z) < 34; if (!a.rig.group.visible) continue; setDetail(a.rig.group, d < 4 && !SMALL ? 0 : d < 9 ? 1 : 2, d < 9 ? 1 : 0); humanPose(a.rig, { v: 0, ph: 0, t: t + a.seed, w: "none", work: a.talk ? "talk" : null, look: nr ? 0 : Math.sin(t * 0.4 + a.seed) * 0.35 }); }
}
const turnTo = (a, b, m) => { let d = (b - a) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; return a + clamp(d, -m, m); };
