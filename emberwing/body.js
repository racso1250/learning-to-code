// Coldforge: living bodies. We describe a body as soft blobs that melt together, then wrap a smooth skin round them.
// ---------- Blobs ----------
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }, smax = (a, b, k) => -smin(-a, -b, k);
// A rounded cone from a to b (r1 thick at a, r2 thick at b). bone = which bone moves it
const cone = (a, b, r1, r2, bone, k = 0.03) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = dx * dx + dy * dy + dz * dz || 1e-9; return { bone, k, lo: a.map((v, i) => Math.min(v - r1, b[i] - r2)), hi: a.map((v, i) => Math.max(v + r1, b[i] + r2)), f: (x, y, z) => { const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / L, 0, 1), X = x - a[0] - dx * t, Y = y - a[1] - dy * t, Z = z - a[2] - dz * t; return Math.sqrt(X * X + Y * Y + Z * Z) - r1 - (r2 - r1) * t; } }; };
const ell = (c, r, bone, k = 0.03, tilt = 0) => { const m = Math.max(...r), mn = -Math.min(...r), s = Math.sin(tilt), o = Math.cos(tilt), q0 = 1 / r[0], q1 = 1 / r[1], q2 = 1 / r[2]; return { bone, k, lo: c.map(v => v - m), hi: c.map(v => v + m), f: (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; if (tilt) { const t = x * o - y * s; y = x * s + y * o; x = t; } const a = hyp(x * q0, y * q1, z * q2), b = hyp(x * q0 * q0, y * q1 * q1, z * q2 * q2); return b < 1e-6 ? mn : a * (a - 1) / b; } }; };
const slabb = (c, r, e, bone, k = 0.01) => ({ bone, k, lo: c.map((v, i) => v - r[i] - e), hi: c.map((v, i) => v + r[i] + e), f: (x, y, z) => { const a = Math.abs(x - c[0]) - r[0], b = Math.abs(y - c[1]) - r[1], d = Math.abs(z - c[2]) - r[2]; return hyp(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - e; } });
const flip = p => ({ ...p, bone: typeof p.bone === "string" ? p.bone.replace(/L$/, "R") : p.bone, lo: [-p.hi[0], p.lo[1], p.lo[2]], hi: [-p.lo[0], p.hi[1], p.hi[2]], f: (x, y, z) => p.f(-x, y, z) });
const both2 = l => l.concat(l.map(flip));
const blend = ps => {
  const n = ps.length, B = new Float64Array(n * 6), K = ps.map(p => p.k), C = ps.map(p => !!p.cut), F = ps.map(p => p.f); ps.forEach((p, i) => { for (let j = 0; j < 3; j++) { B[i * 6 + j] = p.lo[j]; B[i * 6 + 3 + j] = p.hi[j]; } });
  return (x, y, z) => { let d = 9; for (let i = 0, o = 0; i < n; i++, o += 6) { const k = K[i], x0 = B[o] - x, x1 = x - B[o + 3], y0 = B[o + 1] - y, y1 = y - B[o + 4], z0 = B[o + 2] - z, z1 = z - B[o + 5], a = x0 > 0 ? x0 : x1 > 0 ? x1 : 0, b = y0 > 0 ? y0 : y1 > 0 ? y1 : 0, c = z0 > 0 ? z0 : z1 > 0 ? z1 : 0, far = a * a + b * b + c * c; if (C[i]) { if (far > k * k * 4 && far > d * d) continue; } else if (d < 8) { const m = d + k; if (m <= 0 ? far > 0 : far > m * m) continue; } const e = F[i](x, y, z); d = d > 8 ? e : C[i] ? smax(d, -e, k) : smin(d, e, k); } return d; }; };
// ---------- Wrapping skin round the blobs ("surface nets") ----------
function wrap(f, lo, hi, s) {
  const nx = Math.ceil((hi[0] - lo[0]) / s) + 2, ny = Math.ceil((hi[1] - lo[1]) / s) + 2, nz = Math.ceil((hi[2] - lo[2]) / s) + 2, D = new Float32Array(nx * ny * nz), B = 5, far = s * B * 0.95 * 1.5;
  const X = i => lo[0] + (i - 0.5) * s, Y = i => lo[1] + (i - 0.5) * s, Z = i => lo[2] + (i - 0.5) * s, at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const m = f(X(i + 2), Y(j + 2), Z(k + 2)), skip = Math.abs(m) > far, K = Math.min(k + B, nz), J = Math.min(j + B, ny), I = Math.min(i + B, nx);
    for (let c = k; c < K; c++) for (let b = j; b < J; b++) for (let a = i; a < I; a++) D[at(a, b, c)] = skip ? m : f(X(a), Y(b), Z(c));
  }
  const id = new Int32Array(D.length).fill(-1), P = [], ix = [], o8 = []; for (let q = 0; q < 8; q++) o8.push((q & 1) + nx * ((q >> 1 & 1) + ny * (q >> 2)));
  const ED = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = at(i, j, k); let m = 0; for (let q = 0; q < 8; q++) if (D[c + o8[q]] < 0) m |= 1 << q; if (!m || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of ED) if ((m >> a & 1) !== (m >> b & 1)) { const da = D[c + o8[a]], t = da / (da - D[c + o8[b]]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    id[c] = P.length / 3; P.push(X(i) + x / n * s, Y(j) + y / n * s, Z(k) + z / n * s);
  }
  const quad = (a, b, c, d, r) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; r ? ix.push(a, c, b, a, d, c) : ix.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const c = at(i, j, k), v = D[c] < 0;
    if (v !== D[c + 1] < 0) quad(id[c - nx - nx * ny], id[c - nx * ny], id[c], id[c - nx], !v);
    if (v !== D[c + nx] < 0) quad(id[c - 1 - nx * ny], id[c - 1], id[c], id[c - nx * ny], !v);
    if (v !== D[c + nx * ny] < 0) quad(id[c - 1 - nx], id[c - nx], id[c], id[c - 1], !v);
  }
  return { P, ix };
}
const grad = (f, x, y, z, e) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hyp(a, b, c) || 1; return [a / l, b / l, c / l]; };
const lin = c => { const k = new THREE.Color(c).convertSRGBToLinear(); return [k.r, k.g, k.b]; };
const SURF = { hide: [0, 0.74, 8.5, 0.0024, 0.1, 0, 0.75, 0.15], down: [0, 0.95, 5, 0.006, 0, 0, 0, 1], skin: [0, 0.56, 9, 0.0012, 0.9, 0, 0, 0], coat: [0, 0.5, 6, 0.0012, 0, 0, 0, 0.8], cinder: [0, 0.8, 1.4, 0.03, 0, 0, 1, 0], cloth: [0, 0.9, 7, 0.004, 0, 1, 0, 0], leather: [0, 0.6, 13, 0.0016, 0, 0, 1, 0], steel: [0.92, 0.36, 5, 0.0007, 0.55, 0, 0, 0.35], gold: [1, 0.3, 5, 0.0006, 0.6, 0, 0, 0.3], fur: [0, 0.95, 5, 0.012, 0, 0, 0, 1], horn: [0, 0.4, 5, 0.004, 0, 0, 0, 1], stone: [0, 0.9, 2.1, 0.009, 0.35, 0, 0.65, 0], ice: [0.1, 0.12, 1.5, 0.02, 0, 0, 1, 0], mail: [0.9, 0.42, 5.5, 0.012, 0, 1, 0, 0] };
// Turn one layer (skin, tunic, armour...) into a shape. all = every layer together, for soft shadows in the creases
function layer(L, all, bones) {
  const f = L.f || blend(L.ps), lo = L.lo || [0, 1, 2].map(i => Math.min(...L.ps.filter(p => !p.cut).map(p => p.lo[i])) - 0.02), hi = L.hi || [0, 1, 2].map(i => Math.max(...L.ps.filter(p => !p.cut).map(p => p.hi[i])) + 0.02);
  const { P, ix } = wrap(f, lo, hi, L.s || 0.016), n = P.length / 3, S = SURF[L.k], col = lin(L.c), g = new THREE.BufferGeometry(), e = (L.s || 0.016) * 0.35;
  const N = new Float32Array(P.length), C = new Float32Array(P.length), mk = new Float32Array(n * 4), dk = new Float32Array(n * 4), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), un = L.scale || 1;
  for (let i = 0; i < n; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], q = grad(f, x, y, z, e), d = clamp(f(x, y, z), -e * 2, e * 2); x -= q[0] * d; y -= q[1] * d; z -= q[2] * d; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; q = grad(f, x, y, z, e); N.set(q, i * 3);
    let ao = 1; if (all) for (const [r, w] of [[0.015, 9], [0.04, 6], [0.09, 3]]) ao -= Math.max(0, r * un - all(x + q[0] * r * un, y + q[1] * r * un, z + q[2] * r * un)) * w / un; ao = clamp(ao, 0.22, 1);
    let c = L.paint ? L.paint(x, y, z, q, col) || col : col; const warm = L.k === "skin" ? [ao ** 0.75, ao ** 1.15, ao ** 1.25] : [ao, ao, ao]; C[i * 3] = c[0] * warm[0]; C[i * 3 + 1] = c[1] * warm[1]; C[i * 3 + 2] = c[2] * warm[2];
    mk[i * 4] = S[0]; mk[i * 4 + 1] = S[1]; mk[i * 4 + 2] = S[2] / un; mk[i * 4 + 3] = S[3] * un; dk.set(S.slice(4), i * 4);
    if (bones) { const W = {}; let near = 9; const ds = (L.ws || L.ps).filter(p => p.bone && !p.cut).map(p => { const v = p.f(x, y, z); near = Math.min(near, v); return [v, p.bone]; }); for (const [v, b] of ds) { const w = Math.exp(-(v - near) / (0.022 * un * (L.soft || 1))); if (w > 0.02) for (const [bn, q2] of typeof b === "string" ? [[b, 1]] : b(x, y, z)) W[bn] = (W[bn] || 0) + w * q2; } const top = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((a, b) => a + b[1], 0); top.forEach(([b, w], q3) => { si[i * 4 + q3] = bones.indexOf(b); sw[i * 4 + q3] = w / sum; }); }
  }
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("mk", new THREE.BufferAttribute(mk, 4)); g.setAttribute("dk", new THREE.BufferAttribute(dk, 4));
  if (bones) { g.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4)); } g.setIndex(ix); return g;
}
// Paint an ordinary shape (blade, handle, gem) so it can use the same material
function solid(g, c, k, at, rot, scl) {
  g = g.index ? g : g.clone(); if (scl) g.scale(...[].concat(scl, scl, scl).slice(0, 3)); if (rot) { g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]); } if (at) g.translate(...at); const n = g.attributes.position.count, S = SURF[k], q = lin(c), o = new THREE.BufferGeometry();
  const f = (v, s) => { const a = new Float32Array(n * s); for (let i = 0; i < n; i++) a.set(v, i * s); return new THREE.BufferAttribute(a, s); };
  o.setAttribute("position", g.attributes.position); o.setAttribute("normal", g.attributes.normal); o.setAttribute("color", f(q, 3)); o.setAttribute("mk", f(S.slice(0, 4), 4)); o.setAttribute("dk", f(S.slice(4), 4)); if (g.index) o.setIndex(g.index); return o;
}
// ---------- Hair: hundreds of separate ribbons, each one growing out and falling down ----------
// roots = [[x,y,z, nx,ny,nz], ...]; each step bends the hair and keeps it outside the body
function strands(roots, o) {
  const P = [], N = [], C = [], T = [], ix = [], seg = o.seg || 7, base = lin(o.c), tipc = base.map(v => Math.min(1, v * 1.25 + 0.012)), root = base.map(v => v * 0.35);
  roots.forEach((r, q) => {
    let [x, y, z] = r; const n = [r[3], r[4], r[5]], len = o.len(x, y, z) * (1.05 - 0.5 * rand() ** 2.2), ph = rand(), step = len / seg, sh = rr(0.72, 1.25), jit = () => (rand() - 0.5) * (o.mess || 0.25); if (len < 0.004) return;
    let d = o.comb(x, y, z, n), j = [jit(), jit(), jit()]; const w = (o.w || 0.0065) * rr(0.7, 1.3), b0 = P.length / 3; let v = [n[0] * 0.8 + d[0] + j[0], n[1] * 0.8 + d[1] + j[1], n[2] * 0.8 + d[2] + j[2]], L = hyp(...v); v = v.map(a => a / L);
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, nn = o.hit ? grad(o.hit, x, y, z, 0.006) : n; let sx = v[1] * nn[2] - v[2] * nn[1], sy = v[2] * nn[0] - v[0] * nn[2], sz = v[0] * nn[1] - v[1] * nn[0], l = hyp(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l; const W = w * (t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3 * 0.85) * 0.5, k = 0.55;
      P.push(x - sx * W, y - sy * W, z - sz * W, x + sx * W, y + sy * W, z + sz * W); N.push(nn[0] - sx * k, nn[1] - sy * k, nn[2] - sz * k, nn[0] + sx * k, nn[1] + sy * k, nn[2] + sz * k);
      const c = t < 0.35 ? mix3(root, base, t / 0.35) : mix3(base, tipc, (t - 0.35) / 0.65 * 0.7); for (let a = 0; a < 2; a++) { C.push(c[0] * sh, c[1] * sh, c[2] * sh); T.push(t * Math.min(1, len / 0.16) * (o.sway || 1), ph); }
      if (i < seg) { const a = b0 + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const g = o.fall === undefined ? 0.35 : o.fall, c2 = o.comb(x, y, z, nn); v = [v[0] * 0.62 + c2[0] * 0.38 + j[0] * 0.12, v[1] * 0.62 + c2[1] * 0.38 - g * 0.5 + j[1] * 0.12, v[2] * 0.62 + c2[2] * 0.38 + j[2] * 0.12];
      if (o.curl) { v[0] += Math.sin(t * o.curl + ph * 9) * 0.45; v[2] += Math.cos(t * o.curl + ph * 9) * 0.45; } L = hyp(...v) || 1; v = v.map(a => a / L);
      x += v[0] * step; y += v[1] * step; z += v[2] * step; if (o.hit) { const h = o.hit(x, y, z), lift = o.lift || 0.008; if (h < lift) { const m = grad(o.hit, x, y, z, 0.006); x += m[0] * (lift - h); y += m[1] * (lift - h); z += m[2] * (lift - h); } }
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute("tip", new THREE.BufferAttribute(new Float32Array(T), 2)); g.setIndex(ix); return g;
}
// A plait: three locks weaving over each other along a path
function plait(path, r, c, tie, sway = 0.8) {
  const list = []; const at = t => { const k = Math.min(path.length - 2, Math.floor(t * (path.length - 1))), u = t * (path.length - 1) - k; return path[k].map((v, i) => lerp(v, path[k + 1][i], u)); }, L = path.slice(1).reduce((s, p, i) => s + hyp(p[0] - path[i][0], p[1] - path[i][1], p[2] - path[i][2]), 0), turns = L / (r * 5.2);
  const roots = []; for (let q = 0; q < 3; q++) for (let h = 0; h < 34; h++) roots.push([q, rr(0, 6.28), Math.sqrt(rand())]);
  const P = [], N = [], C = [], T = [], ix = [], base = lin(c), seg = Math.max(16, Math.round(turns * 11));
  roots.forEach(([q, a, m]) => { const b = P.length / 3, sh = rr(0.55, 1.3); for (let i = 0; i <= seg; i++) { const t = i / seg, p = at(t), w = t * turns * 6.283 + q * 2.094, R = r * (1 - t * 0.35) * (t > 0.93 ? 1 + (t - 0.93) * 6 : 1), ox = Math.sin(w) * R * 0.75 + Math.cos(a) * R * 0.62 * m, oz = Math.sin(w * 2) * R * 0.42 + Math.sin(a) * R * 0.62 * m, l = hyp(Math.cos(a) * m + 0.2 * Math.sin(w), Math.sin(a) * m + 0.4) || 1; for (const s of [-1, 1]) { P.push(p[0] + ox + s * 0.0022, p[1], p[2] + oz); N.push((Math.cos(a) * m + s * 0.5) / l, 0.15, (Math.sin(a) * m + 0.4) / l); const v = sh * (0.5 + 0.5 * m) * (0.65 + 0.35 * Math.cos(w * 2)); C.push(base[0] * v, base[1] * v, base[2] * v); T.push(t * sway, 0.5); } if (i < seg) { const z = b + i * 2; ix.push(z, z + 2, z + 1, z + 1, z + 2, z + 3); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(C), 3)); g.setAttribute("tip", new THREE.BufferAttribute(new Float32Array(T), 2)); g.setIndex(ix); return g;
}
const rootsFrom = (g, ok, n) => { const p = g.attributes.position, m = g.attributes.normal, L = []; for (let i = 0; i < p.count; i++) if (ok(p.getX(i), p.getY(i), p.getZ(i))) L.push(i); const out = []; for (let k = 0; k < n && L.length; k++) { const i = L[Math.floor(rand() * L.length)]; out.push([p.getX(i) + rr(-0.002, 0.002), p.getY(i) + rr(-0.002, 0.002), p.getZ(i), m.getX(i), m.getY(i), m.getZ(i)]); } return out; };
// ---------- Heads ----------
const SKINS = ["#f3c9a8", "#e2a981", "#c98a5e", "#a4683f", "#78482c", "#4f2f1f"], HAIRS = ["#1d1512", "#3f2616", "#74431f", "#a8481c", "#c98d3e", "#e3cf9a", "#8f8d8a", "#e8e6e0"], EYES = ["#5a3a1e", "#3c6e9c", "#4b7a48", "#77818a"], CLOTH = ["#6e2620", "#28466b", "#2f5a38", "#6a4a24", "#4c3563", "#3a3d42"];
const HSTY = ["Long", "Short", "Two plaits", "Swept back", "Top knot", "Curly", "Shaved"], BSTY = ["None", "Stubble", "Short", "Long", "Two plaits", "Braided", "Moustache"];
function headShape(o) {
  const orc = o.kind === "orc", ice = o.kind === "giant", w = o.wide || 1, nz = o.nose || 1, sl = o.kid ? 0.45 : o.soft ? 0.7 : 0.9, kid = o.kid ? 1 : 0;
  const ps = [ell([0, 0.168, -0.014], [0.094 * w, 0.106, 0.110]), ell([0, 0.092, 0.026], [0.074 * w, 0.078, 0.076], 0, 0.05), ell([0, 0.032, 0.072], [0.036 * w * (orc ? 1.5 : 1), 0.026, 0.028 * (orc ? 1.35 : 1)], 0, 0.045), cone([0, 0.06, -0.018], [0, -0.09, -0.02], 0.058, 0.066, 0, 0.04)]
    .concat(both2([cone([0.066 * w, 0.075, 0.0], [0.034 * w, 0.034, 0.055], 0.022, 0.02, 0, 0.05), ell([0.052 * w, 0.112 - kid * 0.02, 0.058 - kid * 0.004], [0.03 + kid * 0.007, 0.022 + kid * 0.01, 0.03], 0, 0.04), cone([0.02, 0.163, 0.09], [0.062 * w, 0.16, 0.062], 0.0125 * sl * (orc ? 1.5 : 1), 0.011 * sl, 0, 0.022), { ...ell([0.036, 0.137, 0.102], [0.024, 0.017, 0.024], 0, 0.026), cut: 1 }]))
    .concat([cone([0, 0.146, 0.088], [0, 0.112, 0.114 + (nz - 1) * 0.02], 0.0105, 0.0135 * nz * (orc ? 1.35 : 1), 0, 0.02), ell([0, 0.104, 0.118 + (nz - 1) * 0.024], [0.0165 * nz * (orc ? 1.3 : 1), 0.0135 * nz, 0.0155 * nz], 0, 0.014)])
    .concat(both2([ell([0.0165 * nz * (orc ? 1.25 : 1), 0.1, 0.105], [0.0105 * nz, 0.0095, 0.013], 0, 0.01), { ...ell([0.0085 * nz, 0.0915, 0.115], [0.0042, 0.005, 0.0062], 0, 0.005), cut: 1 }]))
    // Mouth
    .concat([cone([-0.018, 0.0715, 0.096], [0.018, 0.0715, 0.096], 0.0085, 0.0085, 0, 0.014), cone([-0.014, 0.0585, 0.095], [0.014, 0.0585, 0.095], 0.0095, 0.0095, 0, 0.012), { ...cone([-0.026, 0.0645, 0.101], [0, 0.0655, 0.108], 0.0022, 0.003, 0, 0.006), cut: 1 }, { ...cone([0.026, 0.0645, 0.101], [0, 0.0655, 0.108], 0.0022, 0.003, 0, 0.006), cut: 1 }])
    // Eyelids wrap round the eyeballs, with a slit left open
    .concat(both2([{ ...ell([0.036, 0.137, 0.079], [0.021, 0.02, 0.0205], 0, 0.006), f: (x, y, z) => { const s = hyp(x - 0.036, y - 0.137, z - 0.079) - 0.0195, u = (x - 0.036) / 0.0185, open = 0.0066 * Math.sqrt(Math.max(0, 1 - u * u)) * (o.squint || 1); return Math.max(s, z > 0.079 ? open - Math.abs(y - 0.1355) - (y > 0.1355 ? 0.0005 : -0.0012) : s); } }]))
    // Ears (orcs have long pointed ones)
    .concat(both2(orc || o.kind === "elf" ? [cone([0.088 * w, 0.125, -0.01], [0.165 * w, 0.165, -0.04], 0.021, 0.004, 0, 0.015), { ...cone([0.1 * w, 0.13, 0.004], [0.145 * w, 0.156, -0.018], 0.01, 0.003, 0, 0.006), cut: 1 }] : [ell([0.095 * w, 0.125, -0.012], [0.0125, 0.033, 0.022], 0, 0.012, -0.12), { ...ell([0.108 * w, 0.129, -0.007], [0.009, 0.02, 0.0115], 0, 0.007), cut: 1 }]));
  return blend(ps);
}
const eyeTex = {}; function eyeMat(c, glow) { const k = c + glow; if (eyeTex[k]) return eyeTex[k]; const n = 128, cv = document.createElement("canvas"); cv.width = cv.height = n; const x = cv.getContext("2d"); x.fillStyle = "#e9e2da"; x.fillRect(0, 0, n, n); const g = x.createRadialGradient(64, 64, 4, 64, 64, 27); g.addColorStop(0, "#050505"); g.addColorStop(0.38, "#050505"); g.addColorStop(0.45, c); g.addColorStop(0.8, c); g.addColorStop(1, "#15100c"); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 27, 0, 7); x.fill(); x.globalAlpha = 0.35; for (let i = 0; i < 50; i++) { const a = i / 50 * 6.283; x.strokeStyle = i % 2 ? "#fff" : "#000"; x.lineWidth = 0.7; x.beginPath(); x.moveTo(64 + Math.cos(a) * 12, 64 + Math.sin(a) * 12); x.lineTo(64 + Math.cos(a) * 24, 64 + Math.sin(a) * 24); x.stroke(); } const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.06, envMapIntensity: 1.4 }); if (glow) { m.emissive = new THREE.Color(c); m.emissiveMap = t; m.emissiveIntensity = glow; } return eyeTex[k] = m; }
const eyeGeo = (() => { const g = new THREE.SphereGeometry(0.0182, 20, 16), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); u.setXY(i, z > 0 ? 0.5 + p.getX(i) / 0.0364 * 0.95 : 0.02, z > 0 ? 0.5 + p.getY(i) / 0.0364 * 0.95 : 0.02); } return g; })();
const HEADS = {};
// Everything about a face, made once and shared: skin, hair, beard, brows
function headParts(o) {
  const key = JSON.stringify([o.kind, o.skin, o.hair, o.hs, o.bs, o.wide, o.nose, o.soft, o.lite, o.squint, o.helm, o.kid]); if (HEADS[key]) return HEADS[key];
  const f = headShape(o), orc = o.kind === "orc", giant = o.kind === "giant", hs = HSTY[o.hs], bs = BSTY[o.bs], hc = o.hair, hl = lin(hc), q = o.lite ? 0.42 : 1, wd = o.lite ? 1.65 : 1;
  const scalp = (x, y, z) => { const a = Math.abs(x); if (a > 0.088 && y < 0.165 && z > -0.045 && z < 0.02) return false; return y > 0.2 - z * 0.02 && z < 0.075 || z < 0.03 && y > 0.165 || z < 0.012 && y > 0.12 && a > 0.05 || z < -0.02 && y > 0.045; };
  const chin = (x, y, z) => { const a = Math.abs(x); if (y > 0.145 || y < -0.002) return false; if (a < 0.03 && y > 0.05 && y < 0.082) return a > 0.0 && y < 0.0545; return z > 0.0 && (y < 0.052 + a * 0.28 && z > 0.015 || a > 0.058 && z < 0.05 && y < 0.14 && z > 0.004); };
  const tache = (x, y, z) => Math.abs(x) < 0.036 && y > 0.074 && y < 0.092 && z > 0.088, sk = lin(o.skin), dark = mix3(sk, hl, 0.55);
  const L = { k: "skin", c: o.skin, s: o.lite ? 0.0074 : o.mine ? 0.0046 : 0.0057, f, lo: [-0.19, -0.1, -0.15], hi: [0.19, 0.3, 0.17], paint: (x, y, z, n, c) => { const a = Math.abs(x); let r = c.slice(); const red = (v, k) => { r = [r[0] * (1 + 0.1 * v * k), r[1] * (1 - 0.32 * v * k), r[2] * (1 - 0.34 * v * k)]; }; const near = (X, Y, Z, R) => Math.max(0, 1 - hyp(a - X, y - Y, z - Z) / R);
    red(near(0.052, 0.1, 0.075, 0.036), 1.1); red(near(0, 0.104, 0.13, 0.03), 1.2); red(near(0.1, 0.125, -0.01, 0.045), 1); if (y > 0.05 && y < 0.079 && a < 0.027 - Math.abs(y - 0.0648) * 0.9 && z > 0.092) { r = mix3(r, orc ? [0.10, 0.09, 0.06] : [c[0] * 0.72, c[1] * 0.36, c[2] * 0.36], 0.6); } red(near(0.036, 0.124, 0.095, 0.02), 0.7);
    const sp = noise3(x * 160 + 9, y * 160, z * 160); r = r.map(v => v * (0.93 + sp * 0.14)); if (orc) { const m = fbm(x * 30 + z * 22 + 4, y * 30, 3); r = mix3(r, [r[0] * 0.5, r[1] * 0.55, r[2] * 0.5], smooth(0.5, 0.75, m)); } if (hs !== "Shaved" && o.hs >= 0 && scalp(x, y, z)) r = mix3(r, hl.map(v => v * 0.4), 0.85); else if (hs === "Shaved" && scalp(x, y, z)) r = mix3(r, dark, 0.35); if (bs !== "None" && (chin(x, y, z) || tache(x, y, z))) r = mix3(r, bs === "Stubble" ? dark : hl.map(v => v * 0.5), bs === "Stubble" ? 0.5 : 0.8); return r; } };
  const skin = layer(L, f), hair = [], solids = [], fine = skin;
  const body = o.bodyHit, hit = body ? (x, y, z) => Math.min(f(x, y, z), body(x, y, z)) : f;
  // Eyebrows and lashes
  if (!giant) hair.push(strands(rootsFrom(fine, (x, y, z) => { const a = Math.abs(x); return a > 0.012 && a < 0.062 && Math.abs(y - ((o.kid ? 0.171 : 0.168) - a * 0.07 - Math.max(0, a - 0.045) * 0.4)) < (o.kid ? 0.0032 : 0.0045) && z > 0.05; }, 260 * q), { c: hc, w: 0.0032 * wd, seg: 3, mess: 0.4, fall: 0, sway: 0, len: () => 0.014, comb: (x, y, z, n) => [Math.sign(x) * 1.3, 0.25, 0] }));
  if (o.hs >= 0 && hs !== "Shaved") {
    const back = (x, y, z) => { const s = Math.sign(x) || 1; return z > 0.02 ? [s * 0.75, 0.15, -0.75] : [x * 2.2, -0.75, -0.35]; }, R = rootsFrom(fine, o.helm ? (x, y, z) => y < 0.1 && z < 0 && scalp(x, y, z) : scalp, (hs === "Curly" ? 1700 : 2100) * q);
    if (hs === "Long") hair.push(strands(R, { c: hc, w: 0.0072 * wd, hit, len: (x, y, z) => 0.27 + (z < 0 ? 0.08 : 0), comb: back, fall: 0.5, mess: 0.22, seg: 9 }));
    if (hs === "Short") hair.push(strands(R, { c: hc, w: 0.0062 * wd, hit: f, len: () => 0.06, comb: (x, y, z) => [x * 3, z > 0.04 ? 0.5 : -0.35, z > 0.04 ? -0.35 : -0.5], fall: 0.15, mess: 0.6, seg: 5 }));
    if (hs === "Curly") hair.push(strands(R, { c: hc, w: 0.0062 * wd, hit: f, lift: 0.012, len: () => 0.15, comb: (x, y, z, n) => [n[0] * 0.9, n[1] * 0.5 - 0.1, n[2] * 0.8], fall: 0.25, curl: 26, mess: 0.6, seg: 12 }));
    if (hs === "Swept back") hair.push(strands(R, { c: hc, w: 0.0068 * wd, hit, len: () => 0.19, comb: (x, y, z) => [x * 1.5, z > -0.05 ? 0.25 : -0.7, -1], fall: 0.15, mess: 0.2, seg: 8 }));
    if (hs === "Top knot") { hair.push(strands(R, { c: hc, w: 0.0066 * wd, hit: f, len: (x, y, z) => Math.max(0.03, hyp(x, y - 0.27, z + 0.06) * 0.98), comb: (x, y, z) => { const d = [-x, 0.275 - y, -0.06 - z], l = hyp(...d) || 1; return d.map(v => v / l * 1.6); }, fall: 0, mess: 0.08, seg: 7, sway: 0 })); const T = []; for (let i = 0; i < 420 * q; i++) { const a = rr(0, 6.28), u = rr(0, 1); T.push([Math.cos(a) * 0.017, 0.272 + u * 0.01, -0.062 + Math.sin(a) * 0.017, Math.cos(a) * 0.5, 0.9, Math.sin(a) * 0.5 - 0.3]); } hair.push(strands(T, { c: hc, w: 0.006 * wd, hit: f, len: () => 0.19, comb: (x, y, z, n) => [x * 6, 0.1, -0.9], fall: 0.55, mess: 0.3, seg: 8, sway: 1.4 })); solids.push(solid(new THREE.TorusGeometry(0.019, 0.006, 8, 16), "#b98a3a", "gold", [0, 0.278, -0.063], [1.4, 0, 0])); }
    if (hs === "Two plaits") { hair.push(strands(R, { c: hc, w: 0.0066 * wd, hit: f, len: (x, y, z) => Math.max(0.03, hyp(Math.abs(x) - 0.092, y - 0.075, z + 0.012) * 0.95), comb: (x, y, z) => { const s = Math.sign(x + (hash2(x * 9000 | 0, 3) - 0.5) * 0.002) || 1, d = [s * 0.098 - x, 0.075 - y, -0.01 - z], l = hyp(...d) || 1; return d.map(v => v / l * 1.5); }, fall: 0, mess: 0.08, seg: 8, sway: 0 })); for (const s of [-1, 1]) { hair.push(plait([[s * 0.094, 0.09, -0.008], [s * 0.112, 0.03, 0.02], [s * 0.12, -0.06, 0.085], [s * 0.115, -0.22, 0.13]], 0.021, hc)); solids.push(solid(new THREE.TorusGeometry(0.013, 0.005, 8, 14), "#b98a3a", "gold", [s * 0.115, -0.2, 0.126], [1.57, 0, 0])); } }
  }
  if (o.bs > 0) {
    const R = rootsFrom(fine, chin, 1700 * q), M = rootsFrom(fine, tache, 420 * q), tl = bs === "Stubble" ? 0.009 : bs === "Short" ? 0.035 : 0.075;
    if (bs !== "Moustache") { const LEN = { Stubble: 0.008, Short: 0.05, Long: 0.26, "Two plaits": 0.1, Braided: 0.13 }[bs]; hair.push(strands(R, { c: hc, w: (bs === "Stubble" ? 0.0028 : 0.0068) * wd, hit, len: (x, y, z) => LEN * (0.35 + 0.65 * smooth(0.0, 0.07, z)) , comb: (x, y, z) => bs === "Two plaits" ? [(Math.sign(x) * 0.035 - x) * 9, -1, 0.35] : bs === "Braided" ? [-x * 12, -1, 0.4] : [x * 1.2, -0.95, 0.25], fall: 0.4, mess: 0.24, seg: bs === "Long" ? 9 : bs === "Stubble" ? 2 : 6, sway: 0.75 })); }
    if (bs === "Two plaits") for (const s of [-1, 1]) { hair.push(plait([[s * 0.03, 0.0, 0.1], [s * 0.042, -0.08, 0.15], [s * 0.05, -0.25, 0.17]], 0.019, hc)); solids.push(solid(new THREE.TorusGeometry(0.0125, 0.005, 8, 14), "#b98a3a", "gold", [s * 0.049, -0.23, 0.169], [1.57, 0, 0])); }
    if (bs === "Braided") { hair.push(plait([[0, 0.0, 0.105], [0, -0.08, 0.15], [0, -0.3, 0.18]], 0.028, hc)); for (const y of [-0.1, -0.28]) solids.push(solid(new THREE.TorusGeometry(y < -0.2 ? 0.018 : 0.026, 0.006, 8, 16), "#b98a3a", "gold", [0, y, y < -0.2 ? 0.178 : 0.153], [1.57, 0, 0])); }
    if (bs === "Moustache" || bs !== "Stubble") hair.push(strands(M, { c: hc, w: 0.0052 * wd, hit: f, lift: 0.006, len: () => bs === "Moustache" ? 0.09 : tl, comb: (x, y, z) => [Math.sign(x) * 1.1, bs === "Moustache" ? -0.25 : -0.6, -0.12], fall: bs === "Moustache" ? 0.12 : 0.35, mess: 0.15, seg: 6, sway: 0.4 })); else hair.push(strands(M, { c: hc, w: 0.0028, seg: 2, len: () => 0.008, comb: () => [0, -1, 0.3], sway: 0 }));
  }
  if (orc) for (const s of [-1, 1]) solids.push(solid(new THREE.ConeGeometry(0.0085, 0.05, 10), "#d9cba4", "horn", [s * 0.026, 0.078, 0.108], [0.25, 0, -s * 0.12]));
  const parts = { skin: merge([skin, ...solids]), hair: hair.length ? merge(hair) : null, f }; return HEADS[key] = parts;
}
function makeHead(o, mat, hmat) {
  const g = new THREE.Group(), p = headParts(o), a = new THREE.Mesh(p.skin, mat); a.castShadow = a.receiveShadow = true; g.add(a);
  if (p.hair) { const h = new THREE.Mesh(p.hair, hmat); h.castShadow = !o.lite; h.receiveShadow = true; g.add(h); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(eyeGeo, eyeMat(o.eye || EYES[0], o.glow || 0)); e.position.set(s * 0.036, 0.137, 0.079); e.rotation.y = s * 0.03; g.add(e); } return g;
}
