// Coldforge: whole people. Bones, clothes, armour, and the moving of arms and legs
const BN = ["hips", "spine", "chest", "head", "armL", "foreL", "handL", "armR", "foreR", "handR", "thighL", "shinL", "footL", "thighR", "shinR", "footR"];
const PAR = { spine: "hips", chest: "spine", head: "chest", armL: "chest", foreL: "armL", handL: "foreL", armR: "chest", foreR: "armR", handR: "foreR", thighL: "hips", shinL: "thighL", footL: "shinL", thighR: "hips", shinR: "thighR", footR: "shinR" };
const JL = { hips: [0, 0.58, 0], spine: [0, 0.7, 0], chest: [0, 0.86, 0], head: [0, 1.115, 0.012], armL: [0.205, 1.02, -0.005], foreL: [0.305, 0.81, -0.012], handL: [0.375, 0.6, 0.02], thighL: [0.1, 0.56, 0], shinL: [0.115, 0.32, 0.012], footL: [0.12, 0.085, -0.008] };
for (const k of Object.keys(JL)) if (/L$/.test(k)) JL[k.replace(/L$/, "R")] = [-JL[k][0], JL[k][1], JL[k][2]];
const v3 = a => new V3(a[0], a[1], a[2]), HDIR = v3(JL.handL).sub(v3(JL.foreL)).normalize(), HOUT = new V3(0, 0, 1).cross(HDIR).normalize(); if (HOUT.x < 0) HOUT.negate();
const GRIP = HDIR.clone().multiplyScalar(0.066).addScaledVector(HOUT, -0.014);
const ARM = ["Everyday clothes", "Ranger leather", "Dwarf warrior", "Royal plate"];
const skirtW = (x, y) => { const t = smooth(0.6, 0.4, y) * 0.8, l = smooth(-0.09, 0.09, x); return [["hips", 1 - t], ["thighL", t * l], ["thighR", t * (1 - l)]]; };
function bodyShapes(o) {
  const t = o.fat || 1, orc = o.kind === "orc", fol = (x, y, z) => Math.sin(Math.atan2(x, z) * 13 + Math.sin(y * 17) * 1.5) * 0.0035 + (fbm(x * 9 + 5, y * 9 + z * 7, 2) - 0.5) * 0.013;
  const torso = [ell([0, 0.655, 0.005], [0.152 * t, 0.12, 0.122 * t], "hips", 0.08), ell([0, 0.79, 0.022 * t], [0.158 * t, 0.14, 0.137 * t], "spine", 0.08), ell([0, 0.955, 0.002], [0.178, 0.13, 0.125], "chest", 0.08), ...both2([cone([0.05, 1.075, -0.02], [0.175, 1.035, -0.012], 0.046, 0.046, "chest", 0.05)]), cone([0, 1.03, -0.012], [0, 1.098, -0.006], 0.092, 0.076, "chest", 0.03)];
  const sleeve = both2([cone([0.185, 1.025, -0.008], JL.foreL, 0.066, 0.053, "armL", 0.04), cone(JL.foreL, [0.352, 0.67, 0.008], 0.053, 0.043, "foreL", 0.03)]);
  const tf = blend(torso), sf = blend(sleeve), sk = (x, y, z, g = 0, y0 = 0.42) => { const h = hyp(x, z * 1.14), r = lerp(0.206, 0.15 * t, clamp((y - 0.4) / 0.26, 0, 1)) + g, a = Math.atan2(x, z); return smax(h - r - Math.sin(a * 9 + 1) * 0.008 * smooth(0.62, 0.45, y), Math.abs(y - (0.66 + y0) / 2) - (0.66 - y0) / 2, 0.02); };
  return { torso, sleeve, tf, sf, sk, fol, legs: both2([cone([0.095, 0.57, 0], JL.shinL, 0.09, 0.066, "thighL", 0.03), cone(JL.shinL, [0.12, 0.17, 0], 0.064, 0.05, "shinL", 0.03)]) };
}
// March from outside to the surface, to stick plates and buckles exactly on
const onto = (f, a, y, cy = 0) => { const s = Math.sin(a), c = Math.cos(a); let r = 0.5; for (let i = 0; i < 40; i++) { const d = f(s * r, y, c * r); if (d < 0.0008) break; r -= d * 0.8; } const n = grad(f, s * r, y, c * r, 0.004); return { p: [s * r, y, c * r], n }; };
function rigid(g, bone) { const n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const w = typeof bone === "string" ? [[bone, 1]] : bone; w.forEach(([b, q], k) => { si[i * 4 + k] = BN.indexOf(b); sw[i * 4 + k] = q; }); } g.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4)); if (!g.index) { const a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); } return g; }
const place = (g, h, off = 0, spin = 0) => { const n = v3(h.n), q = new Q4().setFromUnitVectors(new V3(0, 0, 1), n), m = new THREE.Matrix4().compose(v3(h.p).addScaledVector(n, off), q.multiply(new Q4().setFromAxisAngle(new V3(0, 0, 1), spin)), new V3(1, 1, 1)); g.applyMatrix4(m); return g; };
const plateG = (w, h, d) => { const s = new THREE.Shape(), a = w / 2, b = h / 2, c = Math.min(w, h) * 0.18; s.moveTo(-a + c, -b); s.lineTo(a - c, -b); s.lineTo(a, -b + c); s.lineTo(a, b); s.lineTo(-a, b); s.lineTo(-a, -b + c); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: d * 0.6, bevelSize: d * 0.6, bevelSegments: 1 }); return g; };
// Our own rune marks, cut out of little gold bars
const RUNES = [[[0, 0, 0, 1], [0, 0.9, 0.5, 0.6], [0.5, 0.6, 0, 0.35]], [[0, 0, 0.5, 1], [0.5, 0, 0, 1]], [[0.25, 0, 0.25, 1], [0, 0.6, 0.25, 1], [0.5, 0.6, 0.25, 1]], [[0, 0, 0, 1], [0.5, 0, 0.5, 1], [0, 0.6, 0.5, 0.4]], [[0.25, 0, 0, 0.5], [0, 0.5, 0.25, 1], [0.25, 1, 0.5, 0.5], [0.5, 0.5, 0.25, 0]]];
const runeG = (i, s, w = 0.1) => RUNES[Math.abs(Math.round(i)) % RUNES.length].map(([a, b, c, d]) => { const l = hyp(c - a, d - b), g = new THREE.BoxGeometry(l * s + w * s, w * s, 0.0035); g.rotateZ(Math.atan2(d - b, c - a)); g.translate(((a + c) / 2 - 0.25) * s, ((b + d) / 2 - 0.5) * s, 0); return g; });
const BODIES = {};
function bodyGeo(o) {
  const key = JSON.stringify([o.kind, o.skin, o.cloth, o.arm, o.fat, o.lite, o.robe, o.apron]); if (BODIES[key]) return BODIES[key];
  const B = bodyShapes(o), orc = o.kind === "orc", A = o.arm || 0, t = o.fat || 1, s = o.lite ? 0.024 : o.mine ? 0.0145 : 0.017, L = [], R = [], { tf, sf, sk, fol } = B, TW = B.torso, SW = B.sleeve, skP = { bone: skirtW, f: (x, y, z) => sk(x, y, z), lo: [-0.25, 0.38, -0.22], hi: [0.25, 0.68, 0.22] };
  const lo = [-0.46, 0.36, -0.27], hi = [0.46, 1.16, 0.29], leather = o.leather || (orc ? "#3a2f26" : "#4a2e1c"), steel = orc ? "#5d5a55" : "#9298a0", gold = "#b98d42";
  const hands = both2([(() => { const w = v3(JL.handL), at = (d, u, z) => { const p = w.clone().addScaledVector(HDIR, d).addScaledVector(HOUT, u); p.z += z; return p.toArray(); }, P = [ell(at(0.045, 0.004, 0), [0.022, 0.034, 0.041], "handL", 0.02, 0.32), cone(at(-0.05, 0, 0), at(0.02, 0, 0), 0.034, 0.029, "handL", 0.03)]; for (let i = 0; i < 4; i++) { const z = 0.03 - i * 0.0195, k = i === 1 ? 1.08 : i === 3 ? 0.88 : 1; P.push(cone(at(0.07, 0.011, z), at(0.1 * k, -0.004, z), 0.0112, 0.0105, "handL", 0.006), cone(at(0.1 * k, -0.004, z), at(0.094 * k, -0.034, z), 0.0105, 0.0095, "handL", 0.005), cone(at(0.094 * k, -0.034, z), at(0.068, -0.04, z), 0.0095, 0.0085, "handL", 0.005)); } P.push(cone(at(0.028, -0.008, 0.034), at(0.058, -0.03, 0.05), 0.0135, 0.0115, "handL", 0.012), cone(at(0.058, -0.03, 0.05), at(0.088, -0.042, 0.034), 0.0115, 0.0095, "handL", 0.006)); return P; })()].flat());
  L.push({ k: "skin", c: o.skin, s: o.lite ? 0.0118 : o.mine ? 0.0072 : 0.0088, ps: hands });
  if (orc && A < 2) L.push({ k: "skin", c: o.skin, s, ps: both2([cone(JL.armL, JL.foreL, 0.072, 0.055, "armL"), ell([0.245, 0.93, 0.004], [0.062, 0.085, 0.064], "armL", 0.04, 0.4), cone(JL.foreL, JL.handL, 0.056, 0.036, "foreL")]) });
  L.push({ k: "cloth", c: orc ? "#4b4338" : "#3a322b", s, ps: B.legs });
  // Boots with a turned-over cuff and a proper sole
  L.push({ k: "leather", c: orc ? "#2c241d" : "#3b2516", s: s * 0.85, ps: both2([cone([0.117, 0.29, 0.008], [0.12, 0.1, -0.006], 0.073, 0.056, "shinL", 0.03), cone([0.121, 0.066, -0.03], [0.135, 0.052, 0.115], 0.056, 0.05, "footL", 0.05), slabb([0.129, 0.016, 0.042], [0.042, 0.008, 0.108], 0.008, "footL", 0.008)]) });
  L.push({ k: "leather", c: orc ? "#51402f" : "#5a3a22", s: s * 0.85, ps: both2([cone([0.117, 0.3, 0.009], [0.117, 0.262, 0.008], 0.083, 0.079, "shinL", 0.01), cone([0.121, 0.125, -0.006], [0.121, 0.115, -0.006], 0.064, 0.064, "shinL", 0.008)]) });
  const cloth = lin(o.cloth), trim = y => Math.abs(y - 0.455) < 0.008 || Math.abs(y - 0.437) < 0.003;
  const long = o.robe ? 0.1 : 0.42, robe = (x, y, z) => smax(hyp(x, z * 1.1) - lerp(0.25, 0.15 * t, clamp((y - 0.08) / 0.58, 0, 1)) - Math.sin(Math.atan2(x, z) * 10 + 1) * 0.012 * smooth(0.6, 0.2, y), Math.abs(y - 0.38) - 0.29, 0.02);
  const inner = (x, y, z) => smin(smin(tf(x, y, z), sf(x, y, z), 0.05), o.robe ? robe(x, y, z) : sk(x, y, z), 0.03) + fol(x, y, z);
  if (!(orc && A < 2)) L.push({ k: A >= 2 ? "mail" : "cloth", c: A >= 2 ? orc ? "#5a554e" : "#7d838a" : o.cloth, s, f: inner, lo: [-0.46, o.robe ? 0.06 : 0.36, -0.27], hi, ws: [...TW, ...SW, { ...skP, f: o.robe ? robe : skP.f }], paint: (x, y, z, n, c) => A < 2 && trim(y) && Math.abs(x) < 0.25 ? lin("#7d5f2e") : null });
  else L.push({ k: "cloth", c: "#4a3d2e", s, f: (x, y, z) => smin(tf(x, y, z), sk(x, y, z, 0, 0.44), 0.03) + fol(x, y, z), lo, hi, ws: [...TW, skP] });
  const jer = (g, y0, y1, neck = 0.07) => (x, y, z) => smax(smin(tf(x, y, z), sk(x, y, z), 0.04) - g, Math.max(y0 - y, y - y1, Math.abs(x) - 0.185, neck - hyp(x, z * 0.9, (y - 1.09) * 0.8)), 0.012);
  const jf = jer(A === 3 ? 0.014 : 0.018, A === 3 ? 0.66 : 0.47, 1.12);
  if (A === 1 || A === 2 || orc) L.push({ k: "leather", c: leather, s, f: (x, y, z) => Math.max(jf(x, y, z), 0.012 - hyp(Math.max(0, y - 0.6) ? 1 : x, z < 0 ? 1 : 0)), lo, hi, ws: [...TW, skP], paint: (x, y, z, n, c) => { const e = Math.abs(y - 0.488) < 0.009 || Math.abs(y - 1.075) < 0.006; return e && !orc ? lin(gold) : c.map(v => v * (0.75 + fbm(x * 12, y * 12 + z * 9, 3) * 0.6)); } });
  if (A === 3) L.push({ k: "steel", c: steel, s, f: (x, y, z) => jf(x, y, z) - Math.max(0, 0.012 - Math.abs(x) * 0.2) * (z > 0 ? 1 : 0) + Math.min(0.004, Math.abs(Math.abs(x) - 0.095 - (y - 0.8) * 0.18) * 0.4), lo, hi, ws: TW, paint: (x, y, z, n, c) => Math.abs(y - 1.05) < 0.007 || Math.abs(Math.abs(x) - 0.096 - (y - 0.8) * 0.18) < 0.0055 && z > 0 ? lin(gold) : null });
  if (o.apron) L.push({ k: "leather", c: "#5b3c25", s, f: (x, y, z) => Math.max(smin(tf(x, y, z), sk(x, y, z), 0.04) - 0.016, 0.44 - y, y - 1.0, -z + 0.02, Math.abs(x) - lerp(0.16, 0.09, smooth(0.8, 1, y))), lo, hi, ws: [...TW, skP] });
  // The belt goes on top of everything
  const bf = (x, y, z) => smax(smin(tf(x, y, z), sk(x, y, z), 0.04) - (A ? 0.031 : 0.014), Math.abs(y - 0.655) - (A === 2 ? 0.03 : 0.022), 0.006); L.push({ k: "leather", c: orc ? "#241c15" : "#2e1c10", s: s * 0.8, f: bf, lo: [-0.26, 0.61, -0.24], hi: [0.26, 0.7, 0.26], ws: [{ bone: "hips", f: () => 0 }] });
  if (A >= 1 || orc) L.push({ k: A === 3 ? "steel" : "leather", c: A === 3 ? steel : orc ? "#33291f" : "#51331e", s: s * 0.8, ps: both2([cone([0.318, 0.775, -0.006], [0.366, 0.632, 0.016], A === 3 ? 0.061 : 0.062, A === 3 ? 0.045 : 0.047, "foreL", 0.01)]) });
  else L.push({ k: "leather", c: "#51331e", s: s * 0.8, ps: both2([cone([0.348, 0.685, 0.006], [0.366, 0.632, 0.016], 0.05, 0.047, "foreL", 0.01)]) });
  const pa = (dx, dy, r, k, c, th = 0.007) => { const C = [0.212 + dx, 1.028 + dy, -0.004]; return { k, c, s: s * 0.85, f: (x, y, z) => { const q = Math.abs(x), a = hyp((q - C[0]) / 1.08, (y - C[1]) / 0.92, z - C[2]) - r; return smax(a, (C[1] - 0.012 - y) * 0.8 + (q - C[0]) * -0.45, 0.006); }, lo: [-0.36, 0.9, -0.15], hi: [0.36, 1.15, 0.15], ws: [{ bone: "chest", f: (x, y) => Math.max(0, Math.abs(x) - 0.19) * 0.8 + 0.01 }, { bone: "armL", f: x => x > 0 ? Math.max(0, 0.24 - x) * 0.8 : 1 }, { bone: "armR", f: x => x < 0 ? Math.max(0, 0.24 + x) * 0.8 : 1 }], paint: (x, y, z) => Math.abs((C[1] - 0.012 - y) * 0.8 - (Math.abs(x) - C[0]) * 0.45) < 0.0095 && !orc ? lin(gold) : null }; };
  if (A >= 2) { L.push(pa(0.03, -0.045, 0.083, A === 3 ? "steel" : "leather", A === 3 ? steel : leather), pa(0.006, 0, 0.088, "steel", steel)); } else if (A === 1) L.push(pa(0.004, -0.004, 0.083, "leather", leather)); else if (orc) L.push(pa(0.004, 0, 0.094, "steel", steel));
  const all = (x, y, z) => { let d = 9; for (const l of L) { if (l.b && (x < l.b[0][0] - 0.1 || x > l.b[1][0] + 0.1 || y < l.b[0][1] - 0.1 || y > l.b[1][1] + 0.1)) continue; const e = l.g(x, y, z); if (e < d) d = e; } return d; };
  L.forEach(l => { l.g = l.f || blend(l.ps); if (l.lo) l.b = [l.lo, l.hi]; });
  const geos = L.map(l => layer(l, o.lite ? null : all, BN)), add = (g, c, k, b) => R.push(rigid(solid(g, c, k), b));
  // Buckle, rivets and rows of little plates
  const bk = onto(bf, 0, 0.655), big = A === 2 ? 1.45 : 1; if (!orc) { add(place(new THREE.TorusGeometry(0.03 * big, 0.0055, 8, 4).rotateZ(0.785), bk, 0.006), gold, "gold", "hips"); add(place(plateG(0.036 * big, 0.036 * big, 0.003), bk, 0.001), "#8d929a", "steel", "hips"); runeG(4, 0.03 * big).forEach(g => add(place(g, bk, 0.0075), gold, "gold", "hips")); } else add(place(new THREE.TorusGeometry(0.034, 0.008, 8, 14), bk, 0.005), "#6b645a", "steel", "hips");
  if (A === 2 && !o.lite) {
    for (let row = 0; row < 6; row++) { const y = 0.725 + row * 0.056, n = 20; for (let i = 0; i < n; i++) { const a = (i + row % 2 * 0.5) / n * 6.283, h = onto(jf, a, y); if (Math.abs(h.p[0]) > 0.172 || row === 5 && Math.abs(Math.sin(a)) > 0.55) continue; const b = [["spine", smooth(0.98, 0.78, y)], ["chest", 1 - smooth(0.98, 0.78, y)]]; add(place(plateG(0.044, 0.05, 0.0032), h, 0.0005), row % 2 ? "#5b3a24" : "#6e7278", row % 2 ? "leather" : "steel", b); add(place(new THREE.SphereGeometry(0.0042, 6, 5), { p: [h.p[0], h.p[1] + 0.016, h.p[2]], n: h.n }, 0.006), gold, "gold", b); } }
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.27, h = onto(jf, a, 0.545), l = smooth(-0.09, 0.09, h.p[0]), b = [["hips", 0.68], ["thighL", 0.32 * l], ["thighR", 0.32 * (1 - l)]]; add(place(plateG(0.036, 0.085, 0.0035), h, 0), i % 2 ? "#6e7278" : "#5b3a24", i % 2 ? "steel" : "leather", b); runeG(i, 0.028).forEach(g => add(place(g, h, 0.0065), gold, "gold", b)); }
  }
  for (const sd of [1, -1]) { const b = sd > 0 ? "L" : "R", f = blend([cone([0.318 * sd, 0.775, -0.006], [0.366 * sd, 0.632, 0.016], 0.062, 0.047, "", 0.01)]); if (A) for (const y of [0.76, 0.65]) { const u = (0.775 - y) / 0.143; const g = new THREE.TorusGeometry(lerp(0.061, 0.048, u) + 0.002, 0.0048, 7, 22); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new Q4().setFromUnitVectors(new V3(0, 0, 1), new V3(HDIR.x * sd, HDIR.y, HDIR.z)))); g.translate(lerp(0.318, 0.366, u) * sd, y, lerp(-0.006, 0.016, u)); add(g, orc ? "#6b645a" : gold, orc ? "steel" : "gold", "fore" + b); }
    if (orc) for (let i = 0; i < 3; i++) { const g = new THREE.ConeGeometry(0.014, 0.07, 8); g.rotateZ(-sd * (0.5 + i * 0.25)); g.translate(sd * (0.25 + i * 0.022), 1.13 - i * 0.022, 0); add(g, "#7d766a", "steel", "arm" + b); } }
  // A bag of money on every belt
  if (!orc) { add(new THREE.SphereGeometry(0.042, 14, 12).scale(1, 1.15, 0.85).translate(0.17 * t, 0.585, 0.075), "#6a4526", "leather", "hips"); add(new THREE.TorusGeometry(0.018, 0.005, 6, 12).rotateX(1.57).translate(0.17 * t, 0.63, 0.075), gold, "gold", "hips"); }
  const g = merge([...geos, ...R]); g.boundingSphere = new THREE.Sphere(new V3(0, 0.7, 0), 1.6); return BODIES[key] = g;
}
// Helmets sit on the head. Ours has a brow band, cheek guards and gold runes
const HELMS = {};
function helmGeo(kind) {
  if (HELMS[kind]) return HELMS[kind]; const orc = kind === "orc", steel = orc ? "#5b5650" : "#858b93", gold = "#b98d42", P = [];
  const dome = (x, y, z) => { const e = hyp(x / 0.121, (y - 0.172) / 0.128, (z + 0.012) / 0.139); return (e - 1) * 0.12; };
  const f = (x, y, z) => { const a = Math.abs(x), d = dome(x, Math.max(y, 0.165 - Math.max(0, 0.165 - y) * 0.25), z), face = Math.max(0.018 - z, y - 0.178 - a * 0.1, a - (y < 0.09 ? 0.062 : 0.083)), low = (z > 0.01 ? 0.045 : 0.085) - y; return smax(Math.max(d, -d - 0.008), Math.max(-face, low), 0.004) - (a < 0.012 && y > 0.17 ? 0.004 : 0); };
  P.push(layer({ k: "steel", c: steel, s: 0.0062, f, lo: [-0.15, 0.02, -0.17], hi: [0.15, 0.33, 0.15], paint: (x, y, z, n, c) => { const v = fbm(x * 22, y * 22 + z * 15, 3); return c.map(q => q * (0.7 + v * 0.6)); } }, f));
  const hit = (a, y) => { const h = onto((x, yy, z) => dome(x, Math.max(yy, 0.165), z + 0) - 0.002, a, y); return h; };
  if (!orc) {
    for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, h = hit(a, 0.192); P.push(solid(place(new THREE.BoxGeometry(0.0215, 0.026, 0.005), h, 0), i % 2 ? "#6b4128" : "#7a5a30", i % 2 ? "leather" : "gold")); if (i % 2 === 0) runeG(i / 2, 0.018, 0.13).forEach(g => P.push(solid(place(g, h, 0.004), "#e0b45c", "gold"))); }
    for (const y of [0.1765, 0.2075]) { const pts = []; for (let i = 0; i <= 48; i++) { const h = hit(i / 48 * 6.283, y); pts.push(v3(h.p).addScaledVector(v3(h.n), 0.002)); } P.push(solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.0032, 6), gold, "gold")); }
    const cr = []; for (let i = 0; i <= 16; i++) { const a = -0.35 + i / 16 * 3.3; cr.push(new V3(0, 0.172 + Math.sin(a + 0.35) * 0.133, -0.012 + Math.cos(a + 0.35) * 0.144)); } P.push(solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cr.slice(1, 15)), 40, 0.0085, 8), gold, "gold"));
    P.push(solid(plateG(0.017, 0.055, 0.004), gold, "gold", [0, 0.15, 0.128], [0.12, 0, 0]));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P.push(solid(new THREE.SphereGeometry(0.0055, 8, 6), gold, "gold", [s * 0.1, 0.075 + i * 0.03, 0.055 - i * 0.004]));
  } else { for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([new V3(s * 0.1, 0.23, 0), new V3(s * 0.17, 0.26, 0.01), new V3(s * 0.2, 0.34, 0.04)]); const g = new THREE.TubeGeometry(c, 14, 0.02, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 10) / 14, q = c.getPoint(u); p.setXYZ(i, lerp(p.getX(i), q.x, u * 0.95), lerp(p.getY(i), q.y, u * 0.95), lerp(p.getZ(i), q.z, u * 0.95)); } g.computeVertexNormals(); P.push(solid(g, "#a89a78", "horn")); } P.push(solid(plateG(0.03, 0.08, 0.006), "#5b5650", "steel", [0, 0.15, 0.128], [0.1, 0, 0])); }
  P.forEach(g => { if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); } }); return HELMS[kind] = merge(P);
}
// Fur round the shoulders, and a cape that catches the wind
function mantle(o) {
  const B = bodyShapes(o), hit = (x, y, z) => blend(B.torso.concat(B.sleeve))(x, y, z) - 0.03, R = []; for (let i = 0; i < (o.lite ? 500 : 1500); i++) { const a = rr(0, 6.283), y = rr(1.0, 1.085), h = onto(hit, a, y); if (h.p[2] > 0.07 && Math.abs(h.p[0]) < 0.07) continue; R.push([h.p[0], h.p[1] - 0.86, h.p[2], ...h.n]); }
  return strands(R, { c: o.fur || "#4a3a2c", w: o.lite ? 0.013 : 0.0075, seg: 4, mess: 0.7, fall: 0.35, sway: 0.5, len: () => 0.07, hit: (x, y, z) => hit(x, y + 0.86, z), lift: 0.004, comb: (x, y, z, n) => [n[0] * 0.8, -0.5, n[2] * 0.8] });
}
function capeGeo(c, len = 0.8) {
  const g = new THREE.PlaneGeometry(1, 1, 24, 18), p = g.attributes.position, n = p.count, C = new Float32Array(n * 3), T = new Float32Array(n * 2), b = lin(c); for (let i = 0; i < n; i++) { const u = p.getX(i) * 2, v = 0.5 - p.getY(i), a = u * (1.25 - v * 0.15), r = 0.165 + v * 0.13 + Math.sin(u * 11) * 0.014 * (0.3 + v); p.setXYZ(i, Math.sin(a) * r * (1.08 + v * 0.1), 0.19 - v * len, -Math.cos(a) * r - 0.012); const e = v > 0.93 || Math.abs(u) > 0.94, k = e ? lin("#b98d42") : b, f = 0.7 + 0.3 * Math.cos(u * 11); C.set(k.map(q => q * f), i * 3); T[i * 2] = v * 1.25; T[i * 2 + 1] = 0.5; } g.computeVertexNormals(); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("tip", new THREE.BufferAttribute(T, 2)); return g;
}
// ---------- Rig: bones plus the maths that makes hands and feet reach for places ----------
const _q = new Q4(), _m4 = new THREE.Matrix4(), _a = new V3(), _b = new V3(), _c = new V3(), EU = new THREE.Euler();
const eul = (r, out = new Q4()) => out.setFromEuler(EU.set(r[0], r[1], r[2], "YXZ"));
function frame(dir, pole) { const z = dir.clone().normalize(), x = pole.clone().cross(z); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize(); return new Q4().setFromRotationMatrix(_m4.makeBasis(x, z.clone().cross(x), z)); }
const AP = new V3(0.25, -0.35, -1), LP = new V3(0, 0, 1);
class Rig {
  constructor(o, mat, hmat, skinMat) {
    this.o = o; this.group = new THREE.Group(); this.inner = new THREE.Group(); this.group.add(this.inner); this.B = {}; this.P = {}; this.Q = {}; const root = new THREE.Bone(); this.root = root;
    BN.forEach(n => { const b = new THREE.Bone(); this.B[n] = b; const p = PAR[n], j = JL[n], q = p ? JL[p] : [0, 0, 0]; b.position.set(j[0] - q[0], j[1] - q[1], j[2] - q[2]); (p ? this.B[p] : root).add(b); this.P[n] = v3(j); this.Q[n] = new Q4(); });
    const m = this.mesh = new THREE.SkinnedMesh(bodyGeo(o), skinMat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.add(root); root.updateMatrixWorld(true); m.bind(new THREE.Skeleton(BN.map(n => this.B[n]))); this.inner.add(m);
    const h = this.head = new THREE.Group(); h.add(makeHead(o, mat, hmat)); h.scale.setScalar(o.head || 1); this.B.head.add(h);
    if (o.helm) { const e = new THREE.Mesh(helmGeo(o.kind === "orc" ? "orc" : "dwarf"), mat); e.castShadow = e.receiveShadow = true; h.add(e); }
    if (o.fur) { const f = new THREE.Mesh(mantle(o), hmat); f.castShadow = f.receiveShadow = true; this.B.chest.add(f); }
    if (o.cape) { const c = new THREE.Mesh(capeGeo(o.cape, o.capeLen), hmat); c.castShadow = c.receiveShadow = true; this.B.chest.add(c); }
    this.rest = { armL: frame(v3(JL.foreL).sub(v3(JL.armL)), AP).invert(), foreL: frame(v3(JL.handL).sub(v3(JL.foreL)), AP).invert(), armR: frame(v3(JL.foreR).sub(v3(JL.armR)), new V3(-AP.x, AP.y, AP.z)).invert(), foreR: frame(v3(JL.handR).sub(v3(JL.foreR)), new V3(-AP.x, AP.y, AP.z)).invert(), leg1: frame(v3(JL.shinL).sub(v3(JL.thighL)), LP).invert(), leg2: frame(v3(JL.footL).sub(v3(JL.shinL)), LP).invert(), leg1R: frame(v3(JL.shinR).sub(v3(JL.thighR)), LP).invert(), leg2R: frame(v3(JL.footR).sub(v3(JL.shinR)), LP).invert(), hL: frame(new V3(0, 0, 1), HDIR).invert(), hR: frame(new V3(0, 0, 1), new V3(-HDIR.x, HDIR.y, HDIR.z)).invert() };
    this.lenA = [v3(JL.foreL).distanceTo(v3(JL.armL)), v3(JL.handL).distanceTo(v3(JL.foreL))]; this.lenL = [v3(JL.shinL).distanceTo(v3(JL.thighL)), v3(JL.footL).distanceTo(v3(JL.shinL))]; this.tools = {}; this.s = o.scale || 1; this.group.scale.setScalar(this.s);
  }
  give(slot, k, mat) { if (this.tools[slot]) this.inner.remove(this.tools[slot]); this.tools[slot] = k ? makeGear(k, mat) : null; if (k) { this.tools[slot].kind = k; this.inner.add(this.tools[slot]); } }
  limb(a, b, tip, target, pole, l, r1, r2) {
    const S = this.P[a], d = _a.copy(target).sub(S), L = clamp(d.length(), 0.05, (l[0] + l[1]) * 0.999); d.normalize(); const x = (l[0] * l[0] - l[1] * l[1] + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l[0] * l[0] - x * x)), n = _b.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
    const E = this.P[b] = S.clone().addScaledVector(d, x).addScaledVector(n, h), T = this.P[tip] = S.clone().addScaledVector(d, L), Q1 = frame(E.clone().sub(S), pole).multiply(r1), Q2 = frame(T.clone().sub(E), pole).multiply(r2); this.setQ(a, Q1); this.setQ(b, Q2);
  }
  setQ(n, q) { this.Q[n].copy(q); this.B[n].quaternion.copy(_q.copy(this.Q[PAR[n]]).invert().multiply(q)); }
  // From chest-space to body-space
  ch(p) { return v3(p).sub(v3(JL.chest)).applyQuaternion(this.Q.chest).add(this.P.chest); }
  pose(p) {
    const P = this.P, Q = this.Q, hp = p.hp || [0, 0, 0]; P.hips = v3(JL.hips).add(v3(hp)); this.B.hips.position.copy(P.hips); eul(p.hr || [0, 0, 0], Q.hips); this.B.hips.quaternion.copy(Q.hips);
    for (const [n, r] of [["spine", p.sr], ["chest", p.cr], ["head", p.nr]]) { const b = this.B[n], pr = PAR[n]; eul(r || [0, 0, 0], b.quaternion); P[n] = b.position.clone().applyQuaternion(Q[pr]).add(P[pr]); Q[n].copy(Q[pr]).multiply(b.quaternion); }
    for (const s of ["L", "R"]) {
      const sg = s === "L" ? 1 : -1; P["thigh" + s] = this.B["thigh" + s].position.clone().applyQuaternion(Q.hips).add(P.hips); P["arm" + s] = this.B["arm" + s].position.clone().applyQuaternion(Q.chest).add(P.chest);
      const F = p["F" + s] || [sg * 0.125, 0.085, 0], kp = _c.set(sg * (p.knee || 0.25), 0, 1).applyQuaternion(Q.hips).clone(); this.limb("thigh" + s, "shin" + s, "foot" + s, v3(F), kp, this.lenL, s === "L" ? this.rest.leg1 : this.rest.leg1R, s === "L" ? this.rest.leg2 : this.rest.leg2R); this.setQ("foot" + s, eul([F[3] || 0, sg * 0.22 + (F[4] || 0), 0]));
      let H = p["H" + s] || [sg * 0.36, 0.6, 0.06], up = p["U" + s] ? v3(p["U" + s]).applyQuaternion(Q.chest) : new V3(0, 0.15, 1).applyQuaternion(Q.chest); H = this.ch(H); const pole = v3(p["E" + s] || [sg * 0.55, -0.5, -0.7]).applyQuaternion(Q.chest), fd = H.clone().sub(P["arm" + s]).normalize(), qh = frame(up, fd).multiply(s === "L" ? this.rest.hL : this.rest.hR), g = GRIP.clone(); g.x *= sg; this.limb("arm" + s, "fore" + s, "hand" + s, H.clone().sub(g.applyQuaternion(qh)), pole, this.lenA, this.rest["arm" + s], this.rest["fore" + s]); this.setQ("hand" + s, qh);
      const T = this.tools[s]; if (T) { const gp = GRIP.clone(); gp.x *= sg; T.position.copy(gp.applyQuaternion(qh).add(P["hand" + s])); const y = up.clone().normalize(), e = v3(p["X" + s] || [0, -0.6, 0.8]).applyQuaternion(Q.chest); e.addScaledVector(y, -e.dot(y)).normalize(); T.quaternion.setFromRotationMatrix(_m4.makeBasis(e, y, e.clone().cross(y))); }
    }
    const D = this.tools.S; if (D) { const f = this.P.foreL.clone().lerp(this.P.handL, 0.72), n = v3(p.SF || [0.75, 0.05, 0.65]).applyQuaternion(Q.chest).normalize(); D.position.copy(f).addScaledVector(n, 0.075); D.quaternion.copy(frame(n, new V3(0, 1, 0))); }
  }
}
