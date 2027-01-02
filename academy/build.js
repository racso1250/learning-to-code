// The Game Academy: the building. Walls, floors, windows, paintings and furniture, all made from code.

// ---------- Picture drawing and light ----------
const SMALL = (() => { try { const g = document.createElement("canvas").getContext("webgl"), e = g && g.getExtension("WEBGL_debug_renderer_info"), n = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ""; const l = g && g.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); return /Intel|Iris|UHD|Mali|Adreno|PowerVR|llvmpipe|SwiftShader|Radeon.*Vega/i.test(n) && !/Arc/i.test(n); } catch (e) { return true; } })();
const view = document.getElementById("view"), renderer = new THREE.WebGLRenderer({ canvas: view, antialias: !SMALL, powerPreference: "high-performance" });
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.1, 160), pmrem = new THREE.PMREMGenerator(renderer);
const sun = new THREE.DirectionalLight(0xffffff, 1.5), hemi = new THREE.HemisphereLight(0xffffff, 0x6a5238, 0.5);
sun.castShadow = true; sun.shadow.mapSize.set(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 });
const warm = [0, 1].map(() => { const l = new THREE.PointLight(0xffb066, 0, 13, 1.7); scene.add(l); return l; });
scene.add(sun, sun.target, hemi); scene.fog = new THREE.Fog(0x2a1f18, 34, 90);
const FLESH = flesh(), FLESHS = flesh(1), HAIR = hairMat(), HAIRP = hairMat();
const linC = (c, k = 1) => new THREE.Color(c).convertSRGBToLinear().multiplyScalar(k);
const shade = (c, k) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const blendC = (a, b, t) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

// A little glowing box that shiny things reflect
let envRT = null;
function setMood(F) {
  const box = new THREE.Scene(), dark = F.dark; box.background = linC(dark ? "#1b1628" : blendC("#8a7866", F.c, 0.25));
  const b = (c, x, y, z, s, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshBasicMaterial({ color: linC(c, k) })); m.position.set(x, y, z); box.add(m); };
  const k = dark ? 0.5 : 1; b("#ffe2b8", 0, 7, 0, 3.4, 4.5 * k); b("#ffc98a", 5, 3, 3, 2, 3 * k); b(F.glass[0], -5, 3, -4, 2.2, 2.4 * k); b("#dfeaff", 0, 4, -7, 3, 3 * k); b("#3a281a", 0, -6, 0, 9, 0.5);
  if (envRT) envRT.dispose(); envRT = pmrem.fromScene(box, 0.03, 0.1, 60); scene.environment = envRT.texture;
  sun.color.copy(linC(dark ? "#9db4ff" : "#ffe3bd")); sun.intensity = dark ? 0.5 : 1.15; hemi.intensity = dark ? 0.2 : 0.3; warm.forEach(l => { l.color.copy(linC(dark ? F.c2 : "#ffb066")); });
  renderer.toneMappingExposure = dark ? 0.95 : 0.86; const fog = dark ? "#120d1e" : blendC("#4a3a2c", F.c, 0.3); scene.fog.color.copy(linC(fog)); scene.background = linC(fog);
}

const LEAFSUN = { value: new V3(0.3, 0.8, 0.4).normalize() }, LEAFC = { value: new THREE.Color(1, 0.85, 0.6) }; // light shining through dragon wings
// ---------- Surfaces ----------
// Shiny checkered floor, patterned wallpaper, and oak
RECIPES.check = () => surface(512, 2.2, (u, v) => { const X = u * 2, Y = v * 2, c = Math.floor(X), r = Math.floor(Y), x = X - c, y = Y - r, e = Math.min(x, 1 - x, y, 1 - y), n = fbm(u * 6, v * 6, 5, 6), ve = Math.pow(1 - Math.abs(fbm(u * 5 + n, v * 5, 5, 0) - 0.5) * 2, 9), m = smooth(0.003, 0.012, e), a = (c + r) % 2, s = a ? 196 + n * 34 - ve * 30 : 92 + n * 26 + ve * 34; return [m * 0.5 + n * 0.05, s * (0.5 + 0.5 * m), s * 0.95 * (0.5 + 0.5 * m), s * 0.88 * (0.5 + 0.5 * m), 0.3]; });
RECIPES.paper = () => surface(256, 1.2, (u, v) => { const f = (a, b) => { const x = Math.abs(a - Math.round(a)), y = b - Math.round(b), l = hyp(x * 1.7, y), an = Math.atan2(x, y); return smooth(0.03, 0, Math.abs(l - 0.27 - 0.07 * Math.cos(an * 6))) + smooth(0.02, 0, Math.abs(l - 0.12 - 0.04 * Math.cos(an * 3))) + smooth(0.05, 0.03, l); }, p = clamp(Math.max(f(u * 2, v * 2), f(u * 2 + 0.5, v * 2 + 0.5)), 0, 1), n = noise2(u * 128, v * 128, 128), s = 168 + p * 46 + n * 12; return [p * 0.4 + n * 0.1, s, s, s, 0.9]; });
RECIPES.oak = () => surface(512, 3, (u, v) => { const X = u * 4, c = Math.floor(X), x = X - c, id = hash2(c + 21, 9), g = noise2(x * 5 + id * 40 + noise2(v * 3, c, 3) * 1.6, v * 2 + id * 9, 0), f = noise2(u * 180, v * 8, 0), e = Math.min(x, 1 - x), m = smooth(0.004, 0.03, e), gr = Math.abs(Math.sin(g * 11)), k = mix3([104, 64, 36], [150, 98, 58], gr * 0.5 + f * 0.3 + id * 0.25), d = 0.4 + 0.6 * m; return [m * 0.5 + gr * 0.1 + f * 0.14, k[0] * d, k[1] * d, k[2] * d, 0.5]; });
const MATS = {};
function mat(kind, tint = "#ffffff", k = 1, rep = 0.33, rough = 0.7) {
  const key = [kind, tint, k, rep, rough].join(); if (MATS[key]) return MATS[key];
  const t = tex(kind), map = t.map.clone(), nor = t.nor.clone(); [map, nor].forEach(q => { q.repeat.set(rep, rep); q.needsUpdate = true; });
  return MATS[key] = new THREE.MeshStandardMaterial({ map, normalMap: nor, normalScale: new THREE.Vector2(kind === "plaster" ? 0.35 : 0.8, kind === "plaster" ? 0.35 : 0.8), color: linC(tint, k), roughness: rough, metalness: 0, envMapIntensity: rough < 0.5 ? 0.9 : 0.55 });
}
// A box whose pattern is the same size whatever shape the box is
function boxG(w, h, d, x = 0, y = 0, z = 0) {
  const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const q = f * 4 + i; u.setXY(q, u.getX(q) * s[f][0] + (f < 2 ? z : x), u.getY(q) * s[f][1] + y); }
  g.translate(x, y, z); return g;
}
const mesh = (g, m, cast = true) => { const q = new THREE.Mesh(g, m); q.castShadow = cast; q.receiveShadow = true; return q; };
const joinG = list => mergeUv(list.map(fixIx));
function mergeUv(list) { const L = list.map(g => { const o = new THREE.BufferGeometry(); for (const a of ["position", "normal", "uv"]) o.setAttribute(a, g.attributes[a]); o.setIndex(g.index); return o; }); return merge(L); }

// ---------- Words on signs ----------
function textTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; }
function fitText(x, text, cx, cy, maxW, size, font, weight = "") { do { x.font = `${weight} ${size}px ${font}`; size -= 2; } while (x.measureText(text).width > maxW && size > 10); x.fillText(text, cx, cy); }
const HEAD = '"Young Serif", Georgia, serif', BODY = 'Figtree, system-ui, sans-serif';
function signMesh(text, w, h, bg, ink, small) {
  const t = textTex(1024, Math.round(1024 * h / w), (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,255,255,.14)"); g.addColorStop(1, "rgba(0,0,0,.2)"); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.globalAlpha = 0.55; x.lineWidth = H * 0.025; x.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14); x.globalAlpha = 1; x.fillStyle = ink; x.textAlign = "center"; x.textBaseline = "middle"; fitText(x, text, W / 2, small ? H * 0.4 : H * 0.53, W * 0.86, H * (small ? 0.4 : 0.5), HEAD); if (small) fitText(x, small, W / 2, H * 0.74, W * 0.86, H * 0.2, BODY, "600"); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0.1, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.12 }));
}

// ---------- Stained glass ----------
function glassTex(F, round) {
  return textTex(512, round ? 512 : 768, (x, W, H) => {
    x.fillStyle = "#17110d"; x.fillRect(0, 0, W, H); const cx = W / 2, cy = round ? H / 2 : H * 0.36; let i = 0;
    const pane = (path, c) => { const g = x.createRadialGradient(cx, cy, 10, cx, cy, H * 0.75); g.addColorStop(0, blendC(c, "#ffffff", 0.55)); g.addColorStop(1, c); x.fillStyle = g; x.strokeStyle = "#17110d"; x.lineWidth = 7; x.beginPath(); path(); x.closePath(); x.fill(); x.stroke(); };
    const n = 12; for (const [r0, r1] of round ? [[150, 250], [64, 150], [0, 64]] : [[330, 620], [190, 330], [90, 190], [0, 90]]) for (let k = 0; k < n; k++) { const a = k / n * 6.2832 + (r0 > 100 ? 0.26 : 0), b = a + 6.2832 / n; pane(() => { x.arc(cx, cy, r1, a, b); x.arc(cx, cy, Math.max(1, r0), b, a, true); }, F.glass[(i++ + (r0 > 100 ? 1 : 0)) % F.glass.length]); }
    x.fillStyle = blendC(F.glass[0], "#fff6dd", 0.6); x.strokeStyle = "#17110d"; x.lineWidth = 7; x.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.2832 - 1.5708, r = k % 2 ? 24 : 62; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke();
  });
}
const glow = (map, k = 1) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(k, k, k), toneMapped: false });

// ---------- Furniture: everything here is painted with the same clever material, so it is fast to draw ----------
const So = (g, c, k, at, rot, scl) => solid(g, c, k, at, rot, scl), B3 = (w, h, d) => new THREE.BoxGeometry(w, h, d), Cy = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n), Sp = (r, n = 18) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
const props = list => { const m = mesh(merge(list.map(fixIx)), FLESH); return m; };
const MAKE_IT = {
  bench: c => [So(B3(1.9, 0.09, 0.5), c, "cloth", [0, 0.5, 0]), So(B3(1.96, 0.08, 0.56), "#5a3820", "leather", [0, 0.43, 0]), ...[-0.82, 0.82].map(x => So(B3(0.12, 0.42, 0.44), "#4a2d19", "leather", [x, 0.21, 0]))],
  plant: () => { const L = [So(Cy(0.26, 0.19, 0.42), "#a4583a", "stone", [0, 0.21, 0]), So(new THREE.TorusGeometry(0.26, 0.03, 8, 24), "#b0643f", "stone", [0, 0.41, 0], [1.57, 0, 0]), So(Cy(0.24, 0.24, 0.02), "#2c1e14", "stone", [0, 0.4, 0])]; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.1 + (i % 5) * 0.05, t = 0.5 + (i % 4) * 0.24, g = new THREE.SphereGeometry(1, 10, 6); g.scale(0.07, 0.02, 0.34); g.translate(0, 0, 0.3); g.rotateX(-0.5 - t * 0.55); g.rotateY(a); g.translate(Math.sin(a) * r * 0.5, 0.42 + t * 0.3, Math.cos(a) * r * 0.5); L.push(So(g, i % 3 ? "#3f7a3a" : "#5a9a48", "skin")); } return L; },
  books: () => { const L = [So(B3(2.2, 2.7, 0.06), "#4a2d19", "leather", [0, 1.35, -0.19]), So(B3(2.36, 0.12, 0.5), "#6a4226", "leather", [0, 2.76, 0]), So(B3(2.3, 0.14, 0.46), "#5a3820", "leather", [0, 0.07, 0])]; for (const x of [-1.11, 1.11]) L.push(So(B3(0.08, 2.7, 0.44), "#5f3b22", "leather", [x, 1.35, 0])); const BC = ["#8a2f2a", "#2f4f7a", "#3a6a42", "#b08a3a", "#5a3a72", "#8a5a34", "#d6c9a8"]; for (let s = 0; s < 5; s++) { const y = 0.14 + s * 0.52; L.push(So(B3(2.16, 0.05, 0.42), "#5f3b22", "leather", [0, y, 0])); for (let x = -1.02; x < 0.98;) { const w = 0.05 + rand() * 0.06, h = 0.28 + rand() * 0.14; if (rand() > 0.08) L.push(So(B3(w * 0.94, h, 0.26), pickOne(BC), "leather", [x + w / 2, y + 0.025 + h / 2, 0.02], rand() > 0.93 ? [0, 0, 0.12] : null)); x += w; } } return L; },
  egg: c => [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => So(new THREE.TorusGeometry(0.36 + (i % 3) * 0.04, 0.05, 7, 20), i % 2 ? "#8a6a3a" : "#6a4c28", "fur", [0, 0.06 + (i % 4) * 0.05, 0], [1.57 + Math.sin(i) * 0.2, Math.cos(i * 2) * 0.2, 0])), ...[[-0.14, 0, 1], [0.16, 0.06, 0.9], [0, -0.17, 0.85]].map(([x, z, s], i) => So(Sp(0.17, 20), blendC(c, "#f4ead0", i * 0.25), "hide", [x, 0.3, z], null, [s, s * 1.35, s]))],
  crate: () => { const L = [So(B3(0.8, 0.8, 0.8), "#8a6238", "leather", [0, 0.4, 0])]; for (const a of [-1, 1]) for (const b of [-1, 1]) { L.push(So(B3(0.86, 0.1, 0.1), "#5f3f22", "leather", [0, 0.4 + a * 0.37, b * 0.38]), So(B3(0.1, 0.1, 0.86), "#5f3f22", "leather", [a * 0.38, 0.4 + b * 0.37, 0]), So(B3(0.1, 0.84, 0.1), "#5f3f22", "leather", [a * 0.38, 0.41, b * 0.38])); } return L; },
  barrel: () => { const g = Cy(0.3, 0.3, 0.9, 22), p = g.attributes.position; const q = new THREE.LatheGeometry([0, 1, 2, 3, 4, 5, 6].map(i => new THREE.Vector2(0.27 + Math.sin(i / 6 * 3.14) * 0.07, i * 0.15)), 24); return [So(q, "#7a5230", "leather"), So(Cy(0.27, 0.27, 0.03), "#6a4526", "leather", [0, 0.88, 0]), ...[0.14, 0.45, 0.76].map(y => So(new THREE.TorusGeometry(y === 0.45 ? 0.345 : 0.31, 0.018, 6, 26), "#6d7278", "steel", [0, y, 0], [1.57, 0, 0]))]; },
  crystal: c => { const L = [So(Sp(0.34, 14), "#4a4650", "stone", [0, 0.02, 0], null, [1.2, 0.4, 1])]; for (let i = 0; i < 7; i++) { const a = i * 0.9, h = 0.5 + (i * 37 % 10) * 0.06, g = new THREE.CylinderGeometry(0.01, 0.085, h, 6), t = new THREE.ConeGeometry(0.001, 0.01, 6); g.translate(0, h / 2, 0); g.rotateX(0.32 * Math.cos(a)); g.rotateZ(0.32 * Math.sin(a)); g.translate(Math.sin(a) * -0.16, 0.05, Math.cos(a) * 0.16); L.push(So(g, blendC(c, "#ffffff", (i % 3) * 0.2), "ice")); } return L; },
  mannequin: (c, k) => [So(Cy(0.22, 0.26, 0.05), "#4a2d19", "leather", [0, 0.03, 0]), So(Cy(0.02, 0.025, 0.8), "#b98d42", "gold", [0, 0.4, 0]), So(new THREE.LatheGeometry([[0.001, 0.74], [0.13, 0.76], [0.17, 0.82], [0.125, 1.0], [0.17, 1.2], [0.19, 1.33], [0.13, 1.4], [0.055, 1.43], [0.05, 1.5], [0.001, 1.51]].map(p => new THREE.Vector2(...p)), 26), c, k || "cloth", null, null, [1.1, 1, 0.75]), So(Sp(0.035), "#b98d42", "gold", [0, 1.54, 0])],
};
const MAKE_BY = { hall: ["bench", "plant", "books"], dragons: ["egg", "books", "barrel"], forge: ["barrel", "crate", "crystal"], dinos: ["egg", "plant", "crate"], creatures: ["crystal", "plant", "bench"], garden: ["plant", "plant", "barrel"], stars: ["crystal", "crate", "bench"], attic: ["books", "barrel", "crate"] };
// What each floor's hallway has standing in the corners
const thing = (k, c, x, z, ry = 0, s = 1) => { const m = props(MAKE_IT[k](c)); m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(s); return m; };

function lampGeo(r = 0.62) { const L = [So(new THREE.TorusGeometry(r, 0.035, 8, 40), "#b98d42", "gold", [0, 0, 0], [1.57, 0, 0]), So(Cy(0.016, 0.016, 2.2), "#b98d42", "gold", [0, 1.1, 0]), So(Sp(0.09), "#b98d42", "gold", [0, 0, 0])]; for (let i = 0; i < 4; i++) L.push(So(B3(r * 2, 0.025, 0.025), "#b98d42", "gold", [0, 0, 0], [0, i * 0.785, 0])); for (let i = 0; i < 8; i++) { const a = i * 0.785; L.push(So(Cy(0.03, 0.03, 0.16), "#efe6cf", "horn", [Math.cos(a) * r, 0.1, Math.sin(a) * r])); } return L; }
const flameM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, 0.8), toneMapped: true });
function lamp(x, y, z, r) { const g = new THREE.Group(), m = props(lampGeo(r)); m.castShadow = false; g.add(m); const f = []; for (let i = 0; i < 8; i++) { const a = i * 0.785, q = Sp(0.032, 8); q.scale(1, 1.9, 1); q.translate(Math.cos(a) * r, 0.24, Math.sin(a) * r); f.push(fixIx(q)); } g.add(new THREE.Mesh(joinG(f), flameM)); g.position.set(x, y, z); return g; }
// Soft beams of light from the windows
const beamT = textTex(64, 256, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H); const e = x.createLinearGradient(0, 0, W, 0); e.addColorStop(0, "#000"); e.addColorStop(0.3, "rgba(0,0,0,0)"); e.addColorStop(0.7, "rgba(0,0,0,0)"); e.addColorStop(1, "#000"); x.fillStyle = e; x.fillRect(0, 0, W, H); });
