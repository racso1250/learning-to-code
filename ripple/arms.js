// Coldforge 2: armour you design yourself, and weapons you wear until you need them
// Everything here is unlocked by things you find in the snow
const MAKE = {
  chest: { n: "Body", list: ["Everyday clothes", "Leather coat", "Little plates", "Big breastplate"], need: [null, "hides", "iron", "iron"] },
  sh: { n: "Shoulders", list: ["None", "Leather", "Steel", "Double steel"], need: [null, "hides", "iron", "iron"] },
  br: { n: "Arms", list: ["Wrist wraps", "Leather guards", "Steel guards"], need: [null, "hides", "iron"] },
  helm: { n: "Helmet", list: ["None", "Rune helm", "Ram horn helm", "Crested helm"], need: [null, "iron", "horns", "iron"] },
  fur: { n: "Fur collar", list: ["None", "Brown bear", "White fox", "Black wolf"], need: [null, "hides", "hides", "hides"] },
  cape: { n: "Cape", list: ["None", "Sail red", "Deep blue", "Forest green", "Night black", "Snow white", "Gold"], need: [null, "sail", "sail", "sail", "sail", "sail", "sail"] },
};
const DYE = { metal: { n: "Metal", list: ["#9298a0", "#b0714a", "#4a4f58", "#c8a04c", "#5f9ac8"], names: ["Iron", "Copper", "Black iron", "Brass", "Star-iron"], need: ["iron", "iron", "iron", "buckles", "star"] }, hide: { n: "Leather", list: ["#4a2e1c", "#221c1a", "#7a5230", "#2f4030", "#5a2420"], names: ["Brown", "Black", "Tan", "Green", "Red"], need: [] }, trim: { n: "Edges", list: ["#b98d42", "#a9b0b8", "#a5623a", "#4aa0c8"], names: ["Gold", "Silver", "Copper", "Blue"], need: [] } };
const CAPEC = ["", "#6e211b", "#22375a", "#25422c", "#26252a", "#c9ced2", "#a87a2a"], FURC = [undefined, "#4a3a2c", "#d9d5cc", "#1f1e20"];
const STUFF = { hides: ["Warm hides", "Leather and fur"], iron: ["Broken shields", "Good iron to beat flat"], sail: ["The ship's sail", "Cloth for a cape"], buckles: ["A box of buckles", "Shiny edges and runes"], horns: ["Old ram horns", "For a very fierce helmet"], star: ["A lump of star-iron", "Blue metal that fell from the sky"] };
const newDes = () => ({ chest: 1, sh: 1, br: 1, helm: 0, fur: 1, cape: 1, metal: 0, hide: 0, trim: 0, rune: 0 });
// ---------- More helmets ----------
const HELMX = {};
function helmFor(o) {
  const D = o.des || {}, st = D.metal !== undefined ? DYE.metal.list[D.metal] : "#858b93", gd = D.trim !== undefined ? DYE.trim.list[D.trim] : "#b98d42", key = [o.helm, st, gd, D.rune || 0].join(); if (HELMX[key]) return HELMX[key];
  const base = helmGeo("dwarf", st, gd, D.rune || 0), P = [base];
  if (o.helm === 2) for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = 0.5 + u * 5.2, r = 0.088 * (1 - u * 0.5); pts.push(new V3(s * (0.118 + u * 0.075), 0.17 + Math.sin(a) * r, -0.035 - Math.cos(a) * r)); } const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, 60, 0.03, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 11) / 60, q = c.getPointAt(Math.min(1, u)), k = (1 - u * 0.86) * (1 + Math.sin(u * 95) * 0.07); p.setXYZ(i, q.x + (p.getX(i) - q.x) * k, q.y + (p.getY(i) - q.y) * k, q.z + (p.getZ(i) - q.z) * k); } g.computeVertexNormals(); P.push(solid(g, "#b9a67e", "horn")); }
  if (o.helm === 3) { const c = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = 0.35 + i / 8 * 2.5; return new V3(0, 0.172 + Math.sin(a) * 0.145, -0.012 + Math.cos(a) * 0.156); })); P.push(solid(new THREE.TubeGeometry(c, 40, 0.014, 8), gd, "gold")); }
  P.forEach(g => { if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); } }); return HELMX[key] = P.length > 1 ? merge(P) : base;
}
// A crest of long hair along the top of the helmet. It streams out when you run, like your own hair
const CRESTS = {}; function crestGeo(c) { if (CRESTS[c]) return CRESTS[c]; const R = []; for (let i = 0; i < 900; i++) { const a = rr(0.45, 2.75); R.push([rr(-0.011, 0.011), 0.172 + Math.sin(a) * 0.155, -0.012 + Math.cos(a) * 0.166, rr(-0.12, 0.12), Math.sin(a), Math.cos(a)]); } return CRESTS[c] = strands(R, { c, w: 0.0075, seg: 7, mess: 0.16, fall: 0.25, sway: 1, len: () => 0.17, comb: (x, y, z, n) => [n[0] * 0.3, n[1] * 0.8, n[2] * 0.6 - 0.75] }); }
// ---------- Where each weapon rides when you aren't using it ----------
// at: where the handle is. y: which way the weapon points. e: which way its edge faces
const STOW = {
  axe: { at: [-0.15, 1.13, -0.235], y: [0.42, -0.9, -0.02], e: [0.9, 0.42, 0], E: [-0.9, 0.45, 0.1] }, hammer: { at: [-0.14, 1.17, -0.255], y: [0.36, -0.93, -0.02], e: [0.93, 0.36, 0], E: [-0.9, 0.45, 0.1] },
  spear: { at: [-0.13, 0.98, -0.25], y: [-0.3, 0.95, 0.02], e: [0.95, 0.3, 0], E: [-0.9, 0.1, -0.5] }, bow: { at: [-0.1, 1.05, -0.25], y: [0.5, -0.86, 0], e: [0, 0, -1], E: [-0.9, 0.45, 0.1] },
  sword: { at: [0.185, 0.69, 0.125], y: [0.12, -0.8, -0.58], e: [0, 0.6, -0.8], E: [-0.5, -0.6, 0.5] }, twin: { at: [-0.215, 0.685, 0.06], y: [-0.1, -0.86, -0.42], e: [0, 0.4, -0.9], E: [-0.6, -0.3, -0.7], dual: 1 },
};
const SHB = { at: [0, 0.93, -0.262], n: [0, 0.06, -1] };
GEARS.scabbard = () => { const L = [outline([[-0.029, 0.055], [-0.0275, 0.45], [0, 0.585], [0.0275, 0.45], [0.029, 0.055]], 0.02, 0.005, "#3a2115", "leather")]; L.push(outline([[-0.034, 0.05], [-0.033, 0.11], [0.033, 0.11], [0.034, 0.05]], 0.026, 0.005, "#b98d42", "gold"), outline([[-0.026, 0.475], [0, 0.6], [0.026, 0.475]], 0.026, 0.005, "#b98d42", "gold")); for (const y of [0.2, 0.32]) L.push(outline([[-0.032, y], [-0.032, y + 0.018], [0.032, y + 0.018], [0.032, y]], 0.025, 0.004, "#b98d42", "gold")); return L; };
const _e = new V3(), _y = new V3(), _z = new V3(), _tq = new Q4();
function seat(rig, T, at, y, e) { T.position.copy(rig.ch(at)); _y.set(...y).normalize().applyQuaternion(rig.Q.chest); _e.set(...e).applyQuaternion(rig.Q.chest); _e.addScaledVector(_y, -_e.dot(_y)).normalize(); T.quaternion.setFromRotationMatrix(_m4.makeBasis(_e, _y, _z.copy(_e).cross(_y))); }
// u goes from 0 (put away) to 1 (ready to fight). Your hand reaches it half way
function wear(rig, w, u) {
  const D = STOW[w]; if (!D) return; const { R, L, S, B } = rig.tools; if (B) seat(rig, B, STOW.sword.at, STOW.sword.y, STOW.sword.e);
  if (u < 0.45) { if (R) seat(rig, R, D.at, D.y, D.e); if (L && D.dual) seat(rig, L, [-D.at[0], D.at[1], D.at[2]], [-D.y[0], D.y[1], D.y[2]], D.e); }
  if (S) { const k = smooth(0.5, 0.92, u); if (k < 1) { const p1 = S.position.clone(), q1 = S.quaternion.clone(), n = v3(SHB.n).applyQuaternion(rig.Q.chest).normalize(); S.position.copy(rig.ch(SHB.at)); S.quaternion.copy(frame(n, new V3(0, 1, 0))); _tq.copy(S.quaternion).slerp(q1, k); S.quaternion.copy(_tq); S.position.lerp(p1, k); const o = Math.sin(k * Math.PI); S.position.addScaledVector(_e.set(1, 0.35, 0).applyQuaternion(rig.Q.chest), o * 0.2); } }
}
// Move the hands for drawing a weapon. p is the pose being built, H how it is held in the end
function drawHands(p, w, u, br, sw, run) {
  const D = STOW[w]; if (!D) return; const R0 = [-0.36, 0.61 + br, 0.05 - sw * 0.17 * (1 + run * 0.6)], L0 = [0.36, 0.61 + br, 0.05 + sw * 0.17 * (1 + run * 0.6)], N = [0, 0.15, 1]; if (run) { R0[1] += 0.1 * run; L0[1] += 0.1 * run; }
  const R1 = p.HR, U1 = p.UR, L1 = p.HL, UL1 = p.UL, two = D.dual || w === "sword"; const a = smooth(0, 0.42, u), b = smooth(0.45, 1, u), arc = Math.sin(b * Math.PI);
  if (u < 0.45) { p.HR = mix3(R0, D.at, a); p.UR = nrm(mix3(N, D.y, a)); if (a > 0.05) p.ER = D.E; if (D.dual) { p.HL = mix3(L0, [-D.at[0], D.at[1], D.at[2]], a); p.UL = nrm(mix3(N, [-D.y[0], D.y[1], D.y[2]], a)); } else p.HL = L0, p.UL = N; }
  else { p.HR = mix3(D.at, R1, b); p.HR[2] += arc * 0.16; p.HR[1] += arc * (w === "sword" ? 0.3 : 0.14); p.HR[0] -= arc * 0.1; p.UR = nrm(mix3(D.y, U1, b).map((q, i) => q + (i === 2 ? arc * 0.9 : i === 0 ? -arc * 0.4 : 0))); if (D.dual) { p.HL = [-p.HR[0], p.HR[1], p.HR[2]]; p.UL = [-p.UR[0], p.UR[1], p.UR[2]]; } else { const k = smooth(0.6, 1, u); p.HL = mix3(L0, L1, k); p.UL = nrm(mix3(N, UL1, k)); } }
  if (w === "sword") { const k = smooth(0.1, 0.55, u) * (1 - smooth(0.6, 0.95, u)); p.HL = mix3(p.HL, [0.26, 0.98, -0.16], k); if (k > 0.05) p.EL = [0.9, 0.2, -0.3]; }
  if (u < 0.5) { p.XR = undefined; }
}
