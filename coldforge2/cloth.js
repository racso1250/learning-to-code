// Coldforge 2: cloth and hair that really move.
// A cape is a net of points joined by little threads. Every step each point falls, gets blown by the air,
// is pulled back by its threads, and is pushed out of your body. Nobody draws the folds: they just happen.
const CC = 13, CR = 12, UP = 3; // 13 points across, 12 down, drawn three times smoother
const CAPES = new Set(), _w = new V3(), _im = new THREE.Matrix4();
class Cape {
  constructor(rig, colour, len = 0.82) {
    this.rig = rig; this.len = len; const n = CC * CR; this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.on = false; this.acc = 0; this.t = Math.random() * 9;
    // Where the top edge is fastened, round the back of the shoulders (measured from the chest)
    this.pin = []; for (let i = 0; i < CC; i++) { const u = i / (CC - 1) * 2 - 1, a = u * 1.42; this.pin.push(new V3(Math.sin(a) * 0.212, 0.186 - Math.abs(u) ** 3 * 0.045, -Math.cos(a) * 0.155 - 0.016)); }
    this.wide = []; for (let j = 0; j < CR; j++) this.wide.push(lerp(0.04, 0.092, (j / (CR - 1)) ** 0.8)); this.down = len / (CR - 1);
    // The smooth cloth we actually see
    const W = this.W = (CC - 1) * UP + 1, H = this.H = (CR - 1) * UP + 1, m = W * H, g = new THREE.BufferGeometry(), C = new Float32Array(m * 3), mk = new Float32Array(m * 4), dk = new Float32Array(m * 4), ix = [], base = lin(colour), gold = lin("#c1923c"), K = SURF.cloth;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, v = y / (H - 1), u = x / (W - 1), ed = Math.min(u, 1 - u) * 26, bot = (1 - v) * 30; let c = base.map(k => k * (0.86 + 0.2 * noise2(x * 0.7, y * 0.7))), G = 0; if (ed < 1.4 || bot < 1.6) { c = gold; G = 1; } else if (bot > 3.2 && bot < 4.3) { c = gold; G = 1; } C.set(c, i * 3); const S = G ? SURF.gold : K; mk.set([G ? 0.55 : S[0], G ? 0.5 : S[1], 9, 0.0025], i * 4); dk.set(K.slice(4), i * 4); if (x < W - 1 && y < H - 1) ix.push(i, i + W, i + 1, i + 1, i + W, i + W + 1); }
    g.setAttribute("position", new THREE.BufferAttribute(this.P = new Float32Array(m * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("normal", new THREE.BufferAttribute(this.N = new Float32Array(m * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("mk", new THREE.BufferAttribute(mk, 4)); g.setAttribute("dk", new THREE.BufferAttribute(dk, 4)); g.setIndex(ix);
    if (!Cape.mat) { Cape.mat = flesh(); Cape.mat.side = THREE.DoubleSide; Cape.mat.shadowSide = THREE.DoubleSide; }
    const M = this.mesh = new THREE.Mesh(g, Cape.mat); M.frustumCulled = false; M.castShadow = M.receiveShadow = true; M.userData.sim = 1; M.userData.keep = 1; rig.group.add(M); this.root = new Float32Array(CC * 3); CAPES.add(this);
  }
  hang(chest) { // start off hanging straight
    const e = chest.elements, s = this.rig.s; for (let i = 0; i < CC; i++) { _w.copy(this.pin[i]).applyMatrix4(chest); for (let j = 0; j < CR; j++) { const k = (j * CC + i) * 3, o = 1 + j * 0.055; const cx = e[12], cz = e[14]; this.p[k] = this.q[k] = cx + (_w.x - cx) * o; this.p[k + 1] = this.q[k + 1] = _w.y - j * this.down * s; this.p[k + 2] = this.q[k + 2] = cz + (_w.z - cz) * o; } }
  }
  step(dt, chest, balls, ground, pace) {
    const p = this.p, q = this.q, s = this.rig.s, n = CC * CR, W = WIND.dir.value || WIND.dir, wt = this.t += dt;
    for (let i = 0; i < CC; i++) { _w.copy(this.pin[i]).applyMatrix4(chest); p[i * 3] = q[i * 3] = _w.x; p[i * 3 + 1] = q[i * 3 + 1] = _w.y; p[i * 3 + 2] = q[i * 3 + 2] = _w.z; }
    const gust = 0.55 + 0.45 * Math.sin(wt * 1.3) + 0.3 * Math.sin(wt * 3.1), damp = 0.985;
    for (let j = 1; j < CR; j++) for (let i = 0; i < CC; i++) {
      const c = j * CC + i, k = c * 3, vx = (p[k] - q[k]) / dt, vy = (p[k + 1] - q[k + 1]) / dt, vz = (p[k + 2] - q[k + 2]) / dt;
      // Which way does this bit of cloth face? The air pushes on it like a sail
      const l = (i ? c - 1 : c) * 3, r = (i < CC - 1 ? c + 1 : c) * 3, u = (c - CC) * 3, d = (j < CR - 1 ? c + CC : c) * 3, ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2]; let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= L; ny /= L; nz /= L;
      const curl = Math.sin(wt * (7 + pace * 1.6) - j * 0.85 + Math.sin(i * 0.55 + wt * 1.7) * 1.4) * (0.25 + pace * 0.42), rx = W.x * gust * 3.2 - vx, ry = curl * 0.4 - vy, rz = W.z * gust * 3.2 - vz, f = clamp((rx * nx + ry * ny + rz * nz) * 3.1 + curl * 2.6 * (j / CR), -46, 46);
      const X = p[k], Y = p[k + 1], Z = p[k + 2]; p[k] += (X - q[k]) * damp + (nx * f + rx * 0.35) * dt * dt; p[k + 1] += (Y - q[k + 1]) * damp + (ny * f - 9.8 + ry * 0.25) * dt * dt; p[k + 2] += (Z - q[k + 2]) * damp + (nz * f + rz * 0.35) * dt * dt; q[k] = X; q[k + 1] = Y; q[k + 2] = Z;
    }
    const pull = (a, b, len, one) => { const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], L = Math.sqrt(x * x + y * y + z * z) || 1e-6, e = (L - len) / L; if (one && e < 0) return; const wa = a < CC * 3 ? 0 : 1, wb = b < CC * 3 ? 0 : 1, w = wa + wb; if (!w) return; const g = e / w; p[a] += x * g * wa; p[a + 1] += y * g * wa; p[a + 2] += z * g * wa; p[b] -= x * g * wb; p[b + 1] -= y * g * wb; p[b + 2] -= z * g * wb; };
    // Which way is behind? The cape may swing out to the sides, but it can never end up on your front
    const E = chest.elements, fl = hyp(E[8], E[10]) || 1, fx = E[8] / fl, fz = E[10] / fl;
    const apart = (a, b, len) => { const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], L = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (L >= len) return; const g = (L - len) / L * 0.3; p[a] += x * g; p[a + 1] += y * g; p[a + 2] += z * g; p[b] -= x * g; p[b + 1] -= y * g; p[b + 2] -= z * g; };
    for (let it = 0; it < 5; it++) {
      for (let j = 2; j < CR; j++) { for (let i = 4; i < CC; i += 2) apart((j * CC + i - 4) * 3, (j * CC + i) * 3, this.wide[j] * s * 3.1); apart(j * CC * 3, (j * CC + CC - 1) * 3, this.wide[j] * s * (CC - 1) * 0.62); }
      for (let j = 1; j < CR; j++) for (let i = 0; i < CC; i++) { const k = (j * CC + i) * 3, f = (p[k] - E[12]) * fx + (p[k + 2] - E[14]) * fz, lim = (-0.02 - 0.05 * j / CR) * s; if (f > lim) { const m = f - lim; p[k] -= fx * m; p[k + 2] -= fz * m; q[k] += (p[k] - q[k]) * 0.25; q[k + 2] += (p[k + 2] - q[k + 2]) * 0.25; }
        // Something strapped on your back holds the top of the cape flat
        const st = this.rig.strap; if (st && j < 8) { const F = -((p[k] - E[12]) * fx + (p[k + 2] - E[14]) * fz), y = p[k + 1] - E[13], sx = (p[k] - E[12]) * fz - (p[k + 2] - E[14]) * fx; if (y > st[0] * s && Math.abs(sx) < st[1] * s && F > st[2] * s) { const m = F - st[2] * s; p[k] += fx * m; p[k + 2] += fz * m; } } }
      for (let j = 0; j < CR; j++) for (let i = 0; i < CC; i++) { const k = (j * CC + i) * 3; if (j) { pull(k - CC * 3, k, this.down * s); if (i) pull(k - 3, k, this.wide[j] * s); if (j > 1) pull(k - CC * 6, k, this.down * s * 2, 1); } if (j && i) { const dg = Math.sqrt(this.down ** 2 + this.wide[j] ** 2) * s * 1.05; pull(k - CC * 3 - 3, k, dg, 1); pull(k - CC * 3, k - 3, dg, 1); } }
      for (let c = CC; c < n; c++) { const k = c * 3; for (const b of balls) { const x = p[k] - b[0], y = p[k + 1] - b[1], z = p[k + 2] - b[2], t = clamp((x * b[3] + y * b[4] + z * b[5]) / b[6], 0, 1), X = x - b[3] * t, Y = y - b[4] * t, Z = z - b[5] * t, r = b[7] + (b[8] - b[7]) * t, D = X * X + Y * Y + Z * Z; if (D < r * r && D > 1e-9) { const m = Math.sqrt(D), g = (r - m) / m; p[k] += X * g; p[k + 1] += Y * g; p[k + 2] += Z * g; q[k] += (p[k] - q[k]) * 0.12; q[k + 2] += (p[k + 2] - q[k + 2]) * 0.12; } } if (p[k + 1] < ground + 0.025) p[k + 1] = ground + 0.025; }
    }
  }
  draw(inv) { // round off the net into smooth cloth
    const { p, P, N, W, H } = this, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), row = this.row || (this.row = new Float32Array(CR * W * 3)), e = inv.elements;
    for (let j = 0; j < CR; j++) for (let x = 0; x < W; x++) { const i = Math.min(CC - 2, x / UP | 0), t = x / UP - i, a = Math.max(0, i - 1), d = Math.min(CC - 1, i + 2); for (let m = 0; m < 3; m++) row[(j * W + x) * 3 + m] = cr(p[(j * CC + a) * 3 + m], p[(j * CC + i) * 3 + m], p[(j * CC + i + 1) * 3 + m], p[(j * CC + d) * 3 + m], t); }
    for (let y = 0; y < H; y++) { const j = Math.min(CR - 2, y / UP | 0), t = y / UP - j, a = Math.max(0, j - 1), d = Math.min(CR - 1, j + 2); for (let x = 0; x < W; x++) { const g = m => cr(row[(a * W + x) * 3 + m], row[(j * W + x) * 3 + m], row[((j + 1) * W + x) * 3 + m], row[(d * W + x) * 3 + m], t), X = g(0), Y = g(1), Z = g(2), o = (y * W + x) * 3; P[o] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; P[o + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; P[o + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14]; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 3, l = o - (x ? 3 : 0), r = o + (x < W - 1 ? 3 : 0), u = o - (y ? W * 3 : 0), d = o + (y < H - 1 ? W * 3 : 0), ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[d] - P[u], by = P[d + 1] - P[u + 1], bz = P[d + 2] - P[u + 2]; let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax; const L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; N[o] = nx / L; N[o + 1] = ny / L; N[o + 2] = nz / L; }
    this.mesh.geometry.attributes.position.needsUpdate = this.mesh.geometry.attributes.normal.needsUpdate = true;
  }
}
// ---------- Hair: one springy rope hangs from each head, and all the real hairs follow it ----------
class Mane { constructor(rig) { this.rig = rig; this.p = [0, 1, 2, 3].map(() => new V3()); this.q = [0, 1, 2, 3].map(() => new V3()); this.on = false; this.t = Math.random() * 9; }
  tick(dt, pace) { const B = this.rig.B.head, s = this.rig.s, L = 0.1 * s, U = this.rig.hair; if (!U) return; _w.setFromMatrixPosition(B.matrixWorld); const { p, q } = this; if (!this.on || _w.distanceToSquared(p[0]) > 2) { p.forEach((a, i) => { a.copy(_w); a.y -= i * L; q[i].copy(a); }); this.on = true; } const n = Math.max(1, Math.min(4, Math.round(dt * 120))), h = dt / n, W = WIND.dir.value || WIND.dir, from = p[0].clone();
    for (let k = 1; k <= n; k++) { this.t += h; p[0].lerpVectors(from, _w, k / n); for (let i = 1; i < 4; i++) { const a = p[i], b = q[i], vx = (a.x - b.x) / h, vy = (a.y - b.y) / h, vz = (a.z - b.z) / h, X = a.x, Y = a.y, Z = a.z, fl = Math.sin(this.t * 9 - i * 1.3) * pace * 1.7, dr = 3.4; a.x += (a.x - b.x) * 0.982 + (W.x * 4 - vx * dr) * h * h; a.y += (a.y - b.y) * 0.982 + (-9.8 - vy * dr * 0.6 + fl) * h * h; a.z += (a.z - b.z) * 0.982 + (W.z * 4 - vz * dr) * h * h; b.set(X, Y, Z); } for (let r = 0; r < 3; r++) for (let i = 1; i < 4; i++) { const a = p[i - 1], b = p[i], d = _b.copy(b).sub(a), l = d.length() || 1e-6, e = (l - L) / l; if (i === 1) b.addScaledVector(d, -e); else { b.addScaledVector(d, -e * 0.5); a.addScaledVector(d, e * 0.5); } } }
    for (let i = 1; i < 4; i++) { const o = U["o" + i].value; o.copy(p[i]).sub(p[0]); o.y += i * L; o.multiplyScalar(0.92); } U.pace.value = pace; }
}
// Every frame: work out where bodies are, then let cloth and hair catch up
const CAPN = [["hips", "chest", 0.2, 0.185, 0, 0.05], ["thighL", "shinL", 0.165, 0.09], ["thighR", "shinR", 0.165, 0.09], ["shinL", "footL", 0.08, 0.075], ["shinR", "footR", 0.08, 0.075], ["armL", "foreL", 0.085, 0.07], ["armR", "foreR", 0.085, 0.07]];
function clothTick(dt, list) {
  dt = clamp(dt, 1 / 240, 0.05); for (const [rig, saddle] of list) {
    if (!rig || !rig.group.visible) continue; const g = rig.group; g.updateWorldMatrix(true, true); const s = rig.s, chest = rig.B.chest.matrixWorld; _w.setFromMatrixPosition(chest); const now = _w.clone(); if (!rig.was || rig.was.distanceToSquared(now) > 4) { rig.was = now.clone(); rig.pc = 0; if (rig.cloth) rig.cloth.on = false; } rig.pc = lerp(rig.pc || 0, clamp(rig.was.distanceTo(now) / dt / 5.5, 0, 1.7), Math.min(1, dt * 7)); const prev = rig.was; rig.was = now;
    if (rig.mane) rig.mane.tick(dt, rig.pc); const C = rig.cloth; if (!C) continue;
    if (!C.on) { C.hang(chest); C.on = true; C.last = chest.clone(); }
    const at = n => _a.setFromMatrixPosition(rig.B[n].matrixWorld).clone(), balls = CAPN.map(([a, b, r1, r2, l1 = 0, l2 = 0]) => { const x = at(a), y = at(b); y.y += l2 * s; return [x.x, x.y, x.z, y.x - x.x, y.y - x.y, y.z - x.z, x.distanceToSquared(y) || 1e-6, r1 * s, r2 * s]; });
    if (saddle) { const f = _b.set(Math.sin(saddle.ry), 0, Math.cos(saddle.ry)), hx = saddle.x, hy = saddle.y + 1.02 + (saddle.lift || 0), hz = saddle.z; balls.push([hx - f.x * 0.75, hy, hz - f.z * 0.75, f.x * 1.3, 0, f.z * 1.3, 1.69, 0.34, 0.34]); }
    const n = Math.max(1, Math.min(4, Math.round(dt * 110))), h = dt / n, ground = g.position.y, A0 = C.last.elements.slice(), m = new THREE.Matrix4(); for (let k = 1; k <= n; k++) { const t = k / n; for (let i = 0; i < 16; i++) m.elements[i] = A0[i] + (chest.elements[i] - A0[i]) * t; C.step(h, m, balls, ground, rig.pc); } C.last.copy(chest); C.draw(_im.copy(g.matrixWorld).invert());
  }
}
