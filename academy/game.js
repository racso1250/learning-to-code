// The Game Academy: walking about, the camera, jumping into paintings, and building new rooms.

const $ = id => document.getElementById(id), KEY = {}, G = { mode: "load", time: 0, pad: null, waits: [], near: null, film: null, heard: 0, side: 0, fr: 0 };
const cam = { yaw: Math.PI, pitch: 0.16, far: 4.3, d: 4.3, free: 0, p: new V3(), l: new V3(), snap: 1 };
const wait = s => new Promise(r => G.waits.push([s, r]));
const fade = async v => { $("fade").style.opacity = v; await wait(0.45); };
const safe = f => { try { f(); } catch (e) { /* no sound yet */ } };
const SFX = { step: () => playNoise(0, 0.05, 520, 170, 0.02), click: () => playNoise(0, 0.04, 3000, 900, 0.05), coin: () => { playTone(0, 0.08, 988, 988, 0.03); playTone(0.07, 0.25, 1319, 1319, 0.03); }, hammer: () => { playNoise(0, 0.07, 2600, 300, 0.22); playTone(0, 0.09, 240, 130, 0.06); }, thud: () => { playNoise(0, 0.25, 400, 60, 0.3); }, tada: () => [523, 659, 784, 1047].forEach((f, i) => playTone(i * 0.11, i === 3 ? 0.7 : 0.16, f, f, 0.05)), whoosh: () => playNoise(0, 0.9, 300, 4200, 0.14), lift: () => { playTone(0, 1.1, 130, 220, 0.03); playTone(1.15, 0.5, 880, 880, 0.03); }, no: () => playTone(0, 0.3, 200, 150, 0.04), buy: () => [659, 880, 1319].forEach((f, i) => playTone(i * 0.07, 0.3, f, f, 0.035)) };
const sfx = k => G.heard && safe(SFX[k]);
// Soft background music: a slow walk up and down a friendly scale
const tune = { t: 1, i: 0 }; function note(f, len, vol, delay = 0) { const ac = getAudio(), o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay; o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0005, t + len); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len); }
function music(dt) { if (!S.music || !G.heard || document.hidden) return; tune.t -= dt; if (tune.t > 0) return; tune.t = 0.36; const i = tune.i++, dark = A && A.F.dark, bar = Math.floor(i / 8) % 4, root = (dark ? 110 : 130.8) * 2 ** ([0, -3, 5, 7][bar] / 12), ch = dark || bar === 1 ? [0, 3, 7, 12] : [0, 4, 7, 12], b = i % 8; safe(() => { if (b === 0) { note(root, 2.8, 0.05); note(root * 1.5, 2.6, 0.02); } if ([0, 2, 3, 5, 6].includes(b) || (i % 32 > 24)) note(root * 2 * 2 ** (ch[[0, 2, 1, 3, 2, 3, 1, 0][(b + Math.floor(i / 32)) % 8]] / 12), 1.1, 0.028); if (i % 16 === 12) note(root * 4 * 2 ** (ch[1] / 12), 1.5, 0.014); }); }

// ---------- Bumping into things ----------
function bump(o, r) {
  for (let k = 0; k < 2; k++) {
    for (const [x0, x1, z0, z1] of A.solids) { const qx = clamp(o.x, x0, x1), qz = clamp(o.z, z0, z1), dx = o.x - qx, dz = o.z - qz, d = dx * dx + dz * dz; if (d >= r * r) continue; if (d > 1e-8) { const l = Math.sqrt(d); o.x = qx + dx / l * r; o.z = qz + dz / l * r; } else { const e = [o.x - x0, x1 - o.x, o.z - z0, z1 - o.z], m = e.indexOf(Math.min(...e)); if (m === 0) o.x = x0 - r; else if (m === 1) o.x = x1 + r; else if (m === 2) o.z = z0 - r; else o.z = z1 + r; } }
    for (const [x, z, q] of A.rings) { const dx = o.x - x, dz = o.z - z, d = hyp(dx, dz), m = q + r; if (d < m && d > 1e-4) { o.x = x + dx / d * m; o.z = z + dz / d * m; } }
  }
}
function playerTick(dt) {
  let ix = (KEY.ArrowRight || KEY.KeyD ? 1 : 0) - (KEY.ArrowLeft || KEY.KeyA ? 1 : 0), iz = (KEY.ArrowUp || KEY.KeyW ? 1 : 0) - (KEY.ArrowDown || KEY.KeyS ? 1 : 0); if (G.pad) { ix += G.pad[0]; iz += G.pad[1]; }
  const m = Math.min(1, hyp(ix, iz)), a = cam.yaw + Math.atan2(-ix, iz); cam.free = Math.max(0, cam.free - dt);
  if (m > 0.1) { P.ry = turnTo(P.ry, a, dt * 10); P.v = lerp(P.v, (KEY.ShiftLeft || KEY.ShiftRight ? 7.4 : 5.2) * m, dt * 7); } else P.v = lerp(P.v, 0, dt * 11); if (P.v < 0.05) P.v = 0;
  const x0 = P.x, z0 = P.z; P.x += Math.sin(P.ry) * P.v * dt; P.z += Math.cos(P.ry) * P.v * dt; bump(P, 0.34); const real = hyp(P.x - x0, P.z - z0) / dt; if (real < P.v) P.v = lerp(P.v, real, dt * 9);
  if (P.vy || P.y > 0) { P.vy -= 16 * dt; P.y += P.vy * dt; if (P.y <= 0) { P.y = 0; P.vy = 0; P.land = 0.22; sfx("step"); } } P.air = lerp(P.air, P.y > 0.05 ? 1 : 0, dt * 12); P.land = Math.max(0, P.land - dt);
  const p0 = P.ph; P.ph += P.v * dt * (P.v > 3.9 ? 2.5 : 3.5); if (Math.floor(p0 / Math.PI) !== Math.floor(P.ph / Math.PI) && !P.vy) sfx("step");
  // The camera swings round behind you by itself
  if (!cam.free && P.v > 1 && Math.abs(turnTo(0, P.ry - cam.yaw, 9)) < 2.5) cam.yaw = turnTo(cam.yaw, P.ry, dt * 1.7); if (!cam.free) cam.pitch = lerp(cam.pitch, 0.16, dt);
}
// Is this spot inside a wall? (Only walls count for the camera, not furniture)
function walled(x, z) { if (z > -0.35 && !(Math.abs(x) < 1.2 && z < 2.3) || z < -A.L + 0.3) return 1; const ax = Math.abs(x); if (ax > HW - 0.3 && ax < HW + 0.7) { for (let i = 0; i < A.F.sections.length; i++) if (A.wings[i] && sideOf(i) === Math.sign(x) && Math.abs(z - bayZ(i)) < AW - 0.25) return 0; return 1; } if (ax >= HW + 0.7) { if (ax > RX - 0.3) return 1; for (let i = 0; i < A.F.sections.length; i++) if (sideOf(i) === Math.sign(x) && Math.abs(z - bayZ(i)) < RZ - 0.3) return 0; return 1; } return 0; }
const _eye = new V3(), _look = new V3();
function cameraTick(dt) {
  const F = G.film; if (F) { F.t = Math.min(1, (F.t || 0) + dt / (F.dur || 1)); const k = F.to ? smooth(0, 1, F.t) : 0; for (let i = 0; i < 3; i++) { _eye.setComponent(i, F.to ? lerp(F.at[i], F.to[i], k) : F.at[i]); _look.setComponent(i, F.to && F.look2 ? lerp(F.look[i], F.look2[i], k) : F.look[i]); } const q = F.cut ? 1 : Math.min(1, dt * 5); cam.p.lerp(_eye, q); cam.l.lerp(_look, q); F.cut = 0; }
  else {
    const h = 1.28 * P.rig.s * 0.9 + P.y * 0.5 + 0.12, cy = Math.cos(cam.pitch), dx = -Math.sin(cam.yaw) * cy, dy = Math.sin(cam.pitch), dz = -Math.cos(cam.yaw) * cy; let d = cam.far; for (let i = 1; i <= 16; i++) { const q = i / 16 * cam.far; if (walled(P.x + dx * q, P.z + dz * q)) { d = Math.max(0.9, q - 0.35); break; } } cam.d = d < cam.d ? lerp(cam.d, d, Math.min(1, dt * 14)) : lerp(cam.d, d, Math.min(1, dt * 3));
    _look.set(P.x, h, P.z); _eye.set(P.x + dx * cam.d, Math.max(0.35, h + 0.25 + dy * cam.d + (cam.far - cam.d) * 0.16), P.z + dz * cam.d); const q = cam.snap ? 1 : Math.min(1, dt * 12); cam.p.lerp(_eye, q); cam.l.lerp(_look, q); cam.snap = 0;
  }
  camera.position.copy(cam.p); camera.lookAt(cam.l);
  const side = innerWidth > 760 ? G.side * 200 : 0, low = innerWidth > 760 ? 0 : -G.side * innerHeight * 0.27; cam.ox = lerp(cam.ox || 0, side, Math.min(1, dt * 7)); cam.oy = lerp(cam.oy || 0, low, Math.min(1, dt * 7)); if (Math.abs(cam.ox) > 0.5 || Math.abs(cam.oy) > 0.5) camera.setViewOffset(innerWidth, innerHeight, cam.ox, cam.oy, innerWidth, innerHeight); else if (camera.view) camera.clearViewOffset();
}
const frontOf = (d = 2.9, h = 1.0) => { const s = P.rig.s, x = Math.sin(P.ry), z = Math.cos(P.ry); return { at: [P.x + x * d * s, h * s + 0.12, P.z + z * d * s], look: [P.x, 0.72 * s, P.z] }; };

// ---------- What can you do here? ----------
function lookAround() {
  let best = null, bd = 9; const fx = Math.sin(P.ry), fz = Math.cos(P.ry), test = (d, o, f = 0) => { if (d - f < bd) { bd = d - f; best = o; } };
  for (const p of A.paints) { const dx = p.x - P.x, dz = p.z - P.z, out = -(dx * p.nx + dz * p.nz), along = Math.abs(dx * p.nz - dz * p.nx); const nr = out > 0 && out < 4 && along < p.w / 2 + 0.6; p.pic.material.uniforms.near.value = lerp(p.pic.material.uniforms.near.value, nr ? 1 : 0, 0.08); if (nr && out < 3.2 && -(fx * p.nx + fz * p.nz) > -0.2) test(out + along * 0.6, { kind: "game", p }); }
  for (const i in A.boards) { const b = A.boards[i], d = hyp(P.x - b.s * (HW - 1), P.z - b.z); if (d < 2.9) test(d, { kind: "build", i: +i, sec: A.F.sections[i] }); }
  for (const a of A.people) { const d = hyp(a.x - P.x, a.z - P.z); if (d < 2.2) test(d, { kind: "talk", a }, 0.5); }
  if (Math.abs(P.x) < 1.6 && P.z > -1.1) test(0.1, { kind: "lift" }); const sh = A.wings.find(w => w && w.sec.shop); if (sh && hyp(P.x - sh.stand[0], P.z - sh.stand[1]) < 1.7) test(0.9, { kind: "shop" });
  const key = best ? best.kind + (best.p ? best.p.id : "") + (best.i ?? "") + (best.a ? best.a.n : "") : ""; if (key !== G.nearKey) { G.nearKey = key; G.near = best; showPrompt(best); } else G.near = best;
}
function use() { const n = G.near; if (G.mode !== "play" || !n) return; sfx("click"); if (n.kind === "game") jumpIn(n.p); else if (n.kind === "build") askBuild(n.i); else if (n.kind === "talk") talkTo(n.a); else if (n.kind === "lift") openMap(); else if (n.kind === "shop") openShop(); }

// Jump into a painting!
async function jumpIn(p) {
  G.mode = "busy"; showPrompt(null); S.at = { floor: A.F.id, game: p.id }; keep(); sfx("whoosh"); P.v = 0; P.ry = Math.atan2(p.x - P.x, p.z - P.z);
  G.film = { at: [p.x + p.nx * 3.1, p.y - 0.1, p.z + p.nz * 3.1], look: [p.x, p.y, p.z], to: [p.x + p.nx * 0.5, p.y, p.z + p.nz * 0.5], dur: 1.15 }; G.jump = p; await wait(0.85); $("fade").style.background = "#fff3da"; $("fade").style.opacity = 1; await wait(0.5); location.href = GAMES[p.id][1];
}
// Where do you stand when you come back from a game?
function spotFor(at) { if (at && at.game) { const p = A.paints.find(q => q.id === at.game); if (p) return [p.x + p.nx * 2.7, p.z + p.nz * 2.7, p.ry]; } return [0, -4.6, Math.PI]; }

async function goFloor(F, at, quiet) {
  if (!quiet) { G.mode = "busy"; showPrompt(null); sfx("lift"); await fade(1); } $("load").textContent = F.name; $("load").classList.add("on"); await new Promise(r => setTimeout(r, 60));
  const old = A; setMood(F); const fl = makeFloor(F); if (old) dropFloor(old); scene.add(fl.group); const k = F.keeper, shop = fl.wings.find(w => w && w.sec.shop); addPerson(fl, k, 2.6, -6.4, -0.75, {}); if (shop) addPerson(fl, { n: "Tansy", look: { skin: 2, hair: 3, hs: 2, size: 1 }, cloth: "#3a6a5a", vest: "#8a5a34", lines: ["Try anything on, it's free to look! Stand by the mirror."] }, ...shop.clerk, { shop: 1 });
  const s = spotFor(at); Object.assign(P, { x: s[0], z: s[1], ry: s[2], y: 0, vy: 0, v: 0 }); if (PET) { PET.x = P.x + 0.9; PET.z = P.z + 0.5; } cam.yaw = P.ry; cam.pitch = 0.16; cam.snap = 1; cam.d = 3; G.film = null; G.nearKey = null; P.rig.was = null; if (!at) { S.at = { floor: F.id }; keep(); } $("where").innerHTML = ""; $("where").append(el("b", F.name), el("span", F.tag)); renderer.compile(scene, camera); $("load").classList.remove("on"); if (!quiet) { await fade(0); G.mode = "play"; } hud();
}

// ---------- Building a new section ----------
async function build(i) {
  const F = A.F, sec = F.sections[i]; if (S.coins < sec.cost || S.built[sec.id]) return; $("tip").classList.remove("on"); S.coins -= sec.cost; S.built[sec.id] = 1; keep(); hud(); G.mode = "busy"; showPrompt(null); sfx("buy");
  const b = A.boards[i], s = b.s, z = b.z; P.x = clamp(P.x, -3, 3); P.v = 0; P.x = -s * 1.2; P.z = z + 3.4; P.ry = Math.atan2(s * HW - P.x, z - P.z); G.film = { at: [-s * 5.6, 2.6, z + 0.9], look: [s * HW, 2.5, z], to: [-s * 4.2, 2.2, z], dur: 7 }; await wait(0.7);
  const dust = sparks(160, "#cbb694", 1); dust.mesh.material.size = 0.5; A.group.add(dust.mesh); let going = 1; A.tickers.push(dt => dust.tick(dt, () => going ? [s * (HW - 0.2), 0.2 + Math.random() * 1.2, z + (Math.random() - 0.5) * 5] : [0, -60, 0], () => [-s * (0.3 + Math.random() * 0.8), 0.2 + Math.random() * 0.8, (Math.random() - 0.5)]));
  for (let k = 0; k < 6; k++) { sfx("hammer"); b.group.position.x = s * (k % 2 ? 0.03 : -0.02); await wait(k % 3 === 2 ? 0.34 : 0.19); }
  const W = makeWing(F, sec, i); W.group.position.y = 0; W.items.forEach(q => { q.o.visible = false; }); A.group.add(W.group); W.shell.scale.y = 0.02; W.shell.visible = false; await wait(0.05);
  b.boards.forEach((q, k) => { q.userData.v = [-s * (1.4 + Math.random() * 2), 1 + Math.random() * 2, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 6]; q.userData.wait = k * 0.05; }); let t = 0, done = null; const fin = new Promise(r => { done = r; }); W.shell.visible = true; sfx("thud");
  const anim = dt => { if (t > 99) return; t += dt; b.boards.forEach(q => { const v = q.userData.v; if (t < q.userData.wait) return; v[1] -= 9.8 * dt; q.position.x += v[0] * dt; q.position.y += v[1] * dt; q.position.z += v[2] * dt; q.rotation.z += s * 1.6 * dt; q.rotation.y += v[3] * dt * 0.3; if (q.position.y < -4) q.visible = false; });
    W.shell.scale.y = Math.max(0.02, back(clamp((t - 0.25) / 1.1, 0, 1))); for (const q of W.items) { const k = clamp((t - q.wait) / 0.5, 0, 1); if (k <= 0) continue; if (!q.o.visible) { q.o.visible = true; sfx(q.kind === "hang" ? "hammer" : "step"); } const e = back(k); if (q.kind === "grow") q.o.scale.set(e, e, 1); else if (q.kind === "hang") { q.o.scale.setScalar(Math.max(0.01, e)); q.o.rotation.z = (1 - k) * 0.5 * Math.sin(k * 14); } else q.o.position.y = q.y + (1 - e) * 2.6; } if (t > 5) { t = 100; done(); } }; A.tickers.push(anim);
  await wait(1.2); going = 0; G.film = { at: cam.p.toArray(), look: cam.l.toArray(), to: [s * (HW + 0.5), 2.1, z], look2: [s * RX, 2.2, z], dur: 2.6 }; await fin; W.items.forEach(q => { q.o.position.y = q.y; }); A.group.remove(b.group, dust.mesh); A.solids = A.solids.filter(q => q !== b.solid); delete A.boards[i]; addWing(A, W); sfx("tada"); banner(sec.name + " is open!", sec.games.length + (sec.games.length === 1 ? " new game" : " new games") + " to play"); await wait(1.9);
  P.x = s * (HW - 0.8); P.z = z; P.ry = s * Math.PI / 2; cam.yaw = P.ry; G.film = null; cam.snap = 1; G.nearKey = null; G.mode = "play"; hud();
}
const back = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

// ---------- Magic sparkles behind you, and coins falling when you get paid ----------
const trailP = sparks(60, "#ffffff"); scene.add(trailP.mesh); let trailC = null;
function trailTick(dt, t) { const k = S.wear.trail, it = SHOP[6].items.find(i => i[0] === k); trailP.mesh.visible = k !== "none"; if (k === "none") return; const a = trailP.mesh.geometry.attributes; trailP.tick(dt, () => P.v > 0.5 || Math.random() < 0.02 ? [P.x + (Math.random() - 0.5) * 0.5 - Math.sin(P.ry) * 0.3, 0.1 + Math.random() * 0.9, P.z + (Math.random() - 0.5) * 0.5 - Math.cos(P.ry) * 0.3] : [0, -40, 0], () => [0, 0.25 + Math.random() * 0.3, 0]); const c = k === "rainbow" ? null : trailC && trailC[0] === k ? trailC[1] : (trailC = [k, lin(it[3])])[1]; for (let i = 0; i < 60; i++) { const f = Math.max(a.color.getX(i), a.color.getY(i), a.color.getZ(i)) * (k === "ice" ? 1 : 1.2), q = c || [0.5 + 0.5 * Math.sin(i), 0.5 + 0.5 * Math.sin(i + 2.1), 0.5 + 0.5 * Math.sin(i + 4.2)]; a.color.setXYZ(i, q[0] * f, q[1] * f, q[2] * f); } }
const coinN = 90, coinI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.018, 18), new THREE.MeshStandardMaterial({ color: linC("#f0b93a"), metalness: 1, roughness: 0.25, emissive: linC("#7a5210"), emissiveIntensity: 0.5 }), coinN), coinS = []; coinI.visible = false; coinI.frustumCulled = false; coinI.castShadow = true; scene.add(coinI); const _co = new THREE.Object3D();
function rainCoins(n) { coinS.length = 0; for (let i = 0; i < coinN; i++) coinS.push(i < n ? { x: P.x + (Math.random() - 0.5) * 2.6, y: 3.5 + Math.random() * 5, z: P.z + (Math.random() - 0.5) * 2.6, v: 0, r: Math.random() * 6, life: 0 } : null); coinI.visible = true; G.rain = 4.5; }
function coinsTick(dt) { if (!G.rain) return; G.rain = Math.max(0, G.rain - dt); coinI.visible = G.rain > 0; for (let i = 0; i < coinN; i++) { const c = coinS[i]; if (!c) { _co.scale.setScalar(0); _co.updateMatrix(); coinI.setMatrixAt(i, _co.matrix); continue; } c.v -= 9.8 * dt; c.y += c.v * dt; c.r += dt * 7 * (c.y > 0.05 ? 1 : 0); if (c.y < 0.03) { c.y = 0.03; c.v = c.v < -1.2 ? -c.v * 0.42 : 0; } _co.position.set(c.x, c.y, c.z); _co.rotation.set(c.v ? c.r : 0, c.r, 0); _co.scale.setScalar(Math.min(1, G.rain)); _co.updateMatrix(); coinI.setMatrixAt(i, _co.matrix); } coinI.instanceMatrix.needsUpdate = true; }

// ---------- Every frame ----------
let last = 0, slow = 0, scaleQ = SMALL ? 0.8 : 1;
function size() { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5) * scaleQ); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < innerHeight ? 68 : 56; camera.updateProjectionMatrix(); }
function tick(dt) {
  G.time += dt; WIND.t.value += dt; const t = G.time, W = G.waits; G.waits = []; for (const w of W) { w[0] -= dt; if (w[0] > 0) G.waits.push(w); else w[1](); } if (!A || !P) return; music(dt);
  if (G.mode === "play") { playerTick(dt); lookAround(); } else { P.v = lerp(P.v, 0, dt * 8); if (P.y > 0) { P.y = Math.max(0, P.y - dt * 4); } P.air = 0; }
  if (G.mode === "dress") P.ry = turnTo(P.ry, P.face + (G.spin || 0), dt * 6); P.wave = Math.max(0, P.wave - dt);
  const g = P.rig.group; g.position.set(P.x, P.y, P.z); g.rotation.y = P.ry; if (P.rig.cloth && !P.rig.cloth.on) P.rig.group.updateMatrixWorld(true); humanPose(P.rig, { v: P.v < 2.2 ? P.v / 2.2 : 1 + clamp((P.v - 2.2) / 3.6, 0, 1), ph: P.ph, t, w: P.w, draw: 1, air: P.air, vy: P.vy, land: P.land, work: P.wave > 0 ? "cheer" : null, look: P.v < 0.3 && G.mode === "play" ? Math.sin(t * 0.5) * 0.2 : 0 }); g.visible = !(G.film && G.jump) && (G.film || cam.d > 1.05);
  // Full detail in front of the mirror, simpler shapes when walking about on a small graphics chip
  setDetail(g, SMALL && G.mode !== "dress" ? 1 : 0, SMALL ? 1 : 2); if (PET) setDetail(PET.rig.group, SMALL ? 1 : 0, 1);
  petTick(dt, t); peopleTick(dt, t); WIND.dir.value.set(Math.sin(t * 0.21) * 0.28, 0, 0.22 + Math.sin(t * 0.37) * 0.16); clothTick(dt, [[P.rig], ...A.people.map(a => [a.rig])]); A.centre.tick(t, dt); A.tickers.forEach(f => f(dt)); trailTick(dt, t); coinsTick(dt);
  if (G.jump) { const u = G.jump.pic.material.uniforms; u.go.value = Math.min(1, u.go.value + dt * 0.9); }
  cameraTick(dt); const near = A.lamps.slice().sort((a, b) => hyp(a[0] - P.x, a[2] - P.z) - hyp(b[0] - P.x, b[2] - P.z)); warm.forEach((l, i) => { const q = near[i]; if (!q) return; l.position.set(...q); l.intensity = A.F.dark ? 2.2 : 2.4; });
  const c = P; sun.target.position.set(c.x, 0, c.z); sun.position.set(c.x + 5.5, 16, c.z + 7);
}
let resize = 0;
function frame2(now) {
  requestAnimationFrame(frame2); const raw = (now - last) / 1000; last = now; if (document.hidden) return;
  if (resize) { resize = 0; size(); } // changing size wipes the picture, so always do it just before drawing
  tick(clamp(raw || 0.016, 0.001, 0.05)); if (A && P) renderer.render(scene, camera);
  // If this computer finds it hard work, draw with fewer dots; if it is easy, draw with more
  if (raw < 0.3) { slow = lerp(slow || raw, raw, 0.07); if (++G.fr % (slow > 0.027 ? 25 : 90) === 0) { const q = scaleQ; if (slow > 0.027 && scaleQ > 0.5) scaleQ = Math.max(0.5, scaleQ * 0.9); else if (slow < 0.0175 && scaleQ < (SMALL ? 0.85 : 1)) scaleQ = Math.min(1, scaleQ * 1.05); if (q !== scaleQ) resize = 1; } }
}
