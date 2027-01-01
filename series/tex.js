// Coldforge: noise and materials. Every texture is made here with maths, no picture files.
const hyp = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);
const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
let seedN = 7;
const rand = () => { seedN = (seedN + 0x6D2B79F5) | 0; let t = Math.imul(seedN ^ seedN >>> 15, 1 | seedN); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rand(), pickOne = a => a[Math.floor(rand() * a.length)];
const HASH = new Float32Array(65536); for (let i = 0; i < 65536; i++) HASH[i] = rand();
const hash2 = (x, y) => HASH[(Math.imul(x, 7919) + Math.imul(y, 104729) + (x ^ y << 5)) & 65535];
// Smooth noise. If p is given it repeats every p steps, so textures tile without a seam
function noise2(x, y, p) {
  let a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, c = a + 1, d = b + 1;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  if (p) { a = (a % p + p) % p; b = (b % p + p) % p; c = (c % p + p) % p; d = (d % p + p) % p; }
  const q = hash2(a, b), r = hash2(c, b), s = hash2(a, d), t = hash2(c, d);
  return q + (r - q) * u + (s - q) * v + (q - r - s + t) * u * v;
}
function fbm(x, y, n, p) { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { s += a * noise2(x, y, p); t += a; a *= 0.5; x = x * 2 + 17; y = y * 2 + 31; if (p) { p *= 2; } } return s / t; }
function noise3(x, y, z) { const k = Math.floor(z), f = z - k, g = f * f * (3 - 2 * f); return lerp(noise2(x + k * 37.7, y + k * 17.3), noise2(x + (k + 1) * 37.7, y + (k + 1) * 17.3), g); }
// Cracks and pebbles: distance to the nearest and second nearest dot
function cells(x, y, p) {
  const X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9, id = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const cx = ((X + i) % p + p) % p, cy = ((Y + j) % p + p) % p, h = hash2(cx, cy + 91), g = hash2(cx + 57, cy);
    const d = hyp(X + i + 0.15 + h * 0.7 - x, Y + j + 0.15 + g * 0.7 - y);
    if (d < a) { b = a; a = d; id = h; } else if (d < b) b = d;
  }
  return [a, b, id];
}
const dataTex = (arr, n, srgb) => { const t = new THREE.DataTexture(arr, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = window.SMALL_T || 4; if (srgb) t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; return t; };
// fn(u, v) gives [height, red, green, blue, roughness]; we work out the bumps from the height
function surface(n, bump, fn) {
  const H = new Float32Array(n * n), C = new Uint8Array(n * n * 4), N = new Uint8Array(n * n * 4);
  for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) { const r = fn(k / n, j / n); H[i] = r[0]; C[i * 4] = clamp(r[1], 0, 255); C[i * 4 + 1] = clamp(r[2], 0, 255); C[i * 4 + 2] = clamp(r[3], 0, 255); C[i * 4 + 3] = clamp(r[4] * 255, 0, 255); }
  for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) {
    const dx = (H[j * n + (k + 1) % n] - H[j * n + (k + n - 1) % n]) * bump * n / 256, dy = (H[((j + 1) % n) * n + k] - H[((j + n - 1) % n) * n + k]) * bump * n / 256, l = 1 / hyp(dx, dy, 1);
    N[i * 4] = 127.5 - dx * l * 127.5; N[i * 4 + 1] = 127.5 - dy * l * 127.5; N[i * 4 + 2] = 127.5 + l * 127.5; N[i * 4 + 3] = clamp(H[i] * 255, 0, 255);
  }
  return { map: dataTex(C, n, true), nor: dataTex(N, n) };
}
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const TEX = {}, RECIPES = {
  rock: () => surface(512, 7, (u, v) => { const w = fbm(u * 4, v * 4, 4, 4), a = fbm(u * 6 + w * 2, v * 10 + w, 6, 0 || 2) , b = Math.abs(fbm(u * 5, v * 5, 5, 5) - 0.5) * 2, ck = Math.pow(1 - Math.abs(fbm(u * 7 , v * 7, 4, 7) - 0.5) * 2, 14), gr = fbm(u * 48, v * 48, 3, 48), h = b * 0.5 + fbm(u * 8, v * 8, 5, 8) * 0.42 + gr * 0.2 - ck * 0.07, s = 52 + h * 92 + (w - 0.5) * 44 + gr * 22 - ck * 12; return [h, s * 1.02, s * 0.99, s * 0.95, 0.72 + h * 0.25]; }),
  snow: () => surface(256, 2.2, (u, v) => { const h = fbm(u * 5, v * 5, 5, 5), s = 222 + h * 32; return [h, s - 6, s - 1, s + 6, 0.62 + h * 0.25]; }),
  dirt: () => surface(512, 6, (u, v) => { const c = cells(u * 15, v * 15, 15), e = cells(u * 38, v * 38, 38), w = fbm(u * 6, v * 6, 5, 6), wob = (fbm(u * 40, v * 40, 2, 40) - 0.5) * 0.3, big = c[2] > 0.7 ? smooth(0.1, 0.32, c[1] - c[0] + wob) : 0, tiny = e[2] > 0.55 ? smooth(0.12, 0.4, e[1] - e[0] + wob) : 0, st = Math.max(big, tiny * 0.62), h = w * 0.55 + st * 0.55, q = 44 + (big > tiny * 0.62 ? c[2] - 0.7 : e[2] - 0.55) * 110 + w * 44, k = mix3([62 + w * 48, 50 + w * 41, 36 + w * 31], [q * 1.04, q * 0.97, q * 0.86], st * 0.8); return [h, k[0], k[1], k[2], 0.95 - st * 0.2]; }),
  grass: () => surface(512, 7, (u, v) => { const w = fbm(u * 5, v * 5, 4, 5), qx = u + (fbm(u * 9, v * 9, 2, 9) - 0.5) * 0.09, qy = v + (fbm(u * 9 + 4, v * 9 + 2, 2, 9) - 0.5) * 0.09, b1 = noise2(qx * 128, qy * 30, 0), b2 = noise2(qx * 78 + qy * 78, qy * 24 - qx * 24, 0), b3 = noise2(qx * 78 - qy * 78, qy * 24 + qx * 24, 0), f = Math.max(b1, b2, b3) * 0.62 + fbm(u * 32, v * 32, 2, 32) * 0.34, h = f * 0.8 + w * 0.35, k = mix3([34, 40, 15], [112, 116, 44], f * 1.05 + w * 0.4 - 0.4); return [h, k[0] * (0.7 + w * 0.6), k[1] * (0.7 + w * 0.6), k[2] * (0.7 + w * 0.6), 0.95]; }),
  // Big cut stone blocks, worn at the edges
  block: () => surface(512, 8, (u, v) => { const row = Math.floor(v * 4), y = v * 4 - row, o = row % 2 * 0.5 + (row === 1 ? 0.17 : 0), X = (u * 3 + o), col = Math.floor(X), x = X - col, id = hash2((col % 3 + 3) % 3 + row * 9, row + 3), n = fbm(u * 9, v * 9, 5, 9), e = Math.min(x * 1.33, (1.0 - x) * 1.33, y, 1 - y) + (n - 0.5) * 0.045, m = smooth(0.012, 0.06, e), ch = fbm(u * 26, v * 26, 3, 26), h = m * 0.75 + n * 0.28 + ch * 0.12, s = (58 + id * 26 + n * 52 + ch * 20) * (0.42 + 0.58 * m); return [h, s * 1.04, s, s * 0.94, 0.9 - m * 0.22 + ch * 0.1]; }),
  // Floor slabs, polished by hundreds of years of boots
  slab: () => surface(512, 6, (u, v) => { const X = u * 4, Y = v * 4, c = Math.floor(X), r = Math.floor(Y), x = X - c, y = Y - r, id = hash2(c * 3 + 5, r * 7 + 1), n = fbm(u * 8, v * 8, 5, 8), e = Math.min(x, 1 - x, y, 1 - y) + (n - 0.5) * 0.03, m = smooth(0.012, 0.045, e), h = m * 0.7 + n * 0.16 + id * 0.05, s = (62 + id * 30 + n * 40) * (0.4 + 0.6 * m); return [h, s * 1.03, s, s * 0.95, 0.8 - m * 0.34 + n * 0.12]; }),
  wood: () => surface(512, 5, (u, v) => { const X = u * 4, c = Math.floor(X), x = X - c, id = hash2(c + 11, 5), g = noise2(x * 9 + id * 40 + noise2(v * 4, c, 4) * 2.4, v * 3 + id * 9, 0), f = noise2(u * 200, v * 10, 0), e = Math.min(x, 1 - x), m = smooth(0.01, 0.05, e), gr = Math.abs(Math.sin(g * 14)), h = m * 0.6 + gr * 0.16 + f * 0.2, k = mix3([66, 42, 24], [128, 88, 54], gr * 0.5 + f * 0.35 + id * 0.3); return [h, k[0] * (0.35 + 0.65 * m), k[1] * (0.35 + 0.65 * m), k[2] * (0.35 + 0.65 * m), 0.72 + f * 0.2]; }),
  plaster: () => surface(256, 3, (u, v) => { const n = fbm(u * 6, v * 6, 5, 6), f = fbm(u * 28, v * 28, 3, 28), t = noise2(u * 48 + v * 16, v * 16 - u * 16, 0), pit = smooth(0.8, 0.95, noise2(u * 64, v * 64, 64)) * 0.6, s = 132 + n * 66 + f * 26 - pit * 34; return [n * 0.45 + f * 0.4 + t * 0.12 - pit * 0.35, s, s * 0.92, s * 0.77, 0.94]; }),
  shingle: () => surface(512, 8, (u, v) => { const row = Math.floor(v * 8), y = v * 8 - row, X = u * 8 + (row % 2) * 0.5, c = Math.floor(X), x = X - c, id = hash2((c % 8) + 3, row + 40), n = fbm(u * 14, v * 14, 4, 14), e = Math.min(x, 1 - x), m = smooth(0.02, 0.08, e) * smooth(0, 0.1, y), h = m * (0.35 + (1 - y) * 0.5) + n * 0.15, s = (46 + id * 34 + n * 34) * (0.35 + 0.65 * m); return [h, s * 1.12, s * 0.98, s * 0.86, 0.85]; }),
  water: () => surface(256, 5, (u, v) => { const h = fbm(u * 6, v * 6, 4, 6); return [h, 20, 50, 60, 0.05]; }),
  bark: () => surface(256, 9, (u, v) => { const r = Math.abs(fbm(u * 10, v * 3, 4, 0) - 0.5) * 2, w = noise2(u * 12, v * 6, 6), h = r * 0.8 + w * 0.3, k = mix3([38, 28, 21], [112, 90, 70], h); return [h, k[0], k[1], k[2], 0.95]; }),
  ice: () => surface(256, 3, (u, v) => { const c = cells(u * 5, v * 5, 5), n = fbm(u * 6, v * 6, 4, 6), cr = smooth(0.06, 0, c[1] - c[0]), h = n * 0.4 - cr * 0.2; return [h, 120 + n * 60 + cr * 80, 170 + n * 50 + cr * 60, 205 + n * 40 + cr * 40, 0.12 + n * 0.2]; }),
  metal: () => surface(256, 3, (u, v) => { const n = fbm(u * 5, v * 5, 4, 5), sc = noise2(u * 120, v * 7, 0), h = n * 0.5 + sc * 0.2, s = 120 + n * 60 + sc * 22; return [h, s, s * 0.98, s * 0.95, 0.3 + n * 0.35]; }),
};
const tex = k => TEX[k] || (TEX[k] = RECIPES[k]());
// The four kinds of tiny detail on people: skin, woven cloth, leather, fur
let detailTex = null;
function detail() {
  if (detailTex) return detailTex; const n = 256, A = new Uint8Array(n * n * 4);
  for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) { const u = k / n, v = j / n, c = cells(u * 34, v * 34, 34), L = cells(u * 18, v * 18, 18);
    A[i * 4] = 255 * clamp(0.35 + c[0] * 0.55 + (fbm(u * 12, v * 12, 3, 12) - 0.5) * 0.7, 0, 1);
    const wx = Math.sin(u * Math.PI * 2 * 32), wy = Math.sin(v * Math.PI * 2 * 32), over = (Math.floor(u * 32) + Math.floor(v * 32)) % 2; A[i * 4 + 1] = 255 * clamp(0.3 + 0.5 * Math.abs(over ? wx : wy) + (noise2(u * 64, v * 64, 64) - 0.5) * 0.35, 0, 1);
    A[i * 4 + 2] = 255 * clamp(smooth(0, 0.22, L[1] - L[0]) * 0.55 + fbm(u * 10, v * 10, 4, 10) * 0.55, 0, 1);
    A[i * 4 + 3] = 255 * clamp(fbm(u * 64, v * 7, 3, 0), 0, 1); }
  return detailTex = dataTex(A, n);
}
const WIND = { t: { value: 0 }, dir: { value: new V3(0.6, 0, 0.35) } };
// One clever material for every living thing and its clothes: each corner of the shape says what it is made of
function flesh(skin) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, skinning: !!skin, envMapIntensity: 1 }); m.flash = { value: 0 }; m.tint = { value: new THREE.Color(0x6fc8ff) };
  m.onBeforeCompile = s => { s.uniforms.detailT = { value: detail() }; s.uniforms.flash = m.flash; s.uniforms.tintC = m.tint;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 mk; attribute vec4 dk; varying vec4 vMk; varying vec4 vDk; varying vec3 vRest; varying vec3 vRn;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMk=mk; vDk=dk; vRest=position; vRn=normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D detailT; uniform float flash; uniform vec3 tintC; varying vec4 vMk; varying vec4 vDk; varying vec3 vRest; varying vec3 vRn;
float dHeight(vec3 at){ vec3 w=pow(abs(normalize(vRn)),vec3(4.)); w/=w.x+w.y+w.z; vec3 p=at*vMk.z; vec4 t=texture2D(detailT,p.zy)*w.x+texture2D(detailT,p.xz)*w.y+texture2D(detailT,p.xy)*w.z; return dot(t,vDk); }`)
      .replace("#include <roughnessmap_fragment>", "float dH=dHeight(vRest); float roughnessFactor=clamp(vMk.y+(0.5-dH)*0.25,0.06,1.);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor=vMk.x;")
      .replace("#include <normal_fragment_maps>", `{ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); vec3 ga=cross(sy,normal), gb=cross(normal,sx); float det=dot(sx,ga); vec3 g=sign(det)*((dHeight(vRest+dFdx(vRest))-dH)*ga+(dHeight(vRest+dFdy(vRest))-dH)*gb); normal=normalize(abs(det)*normal-g*vMk.w); }
diffuseColor.rgb*=0.72+0.56*dH;`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),2.5); totalEmissiveRadiance+=diffuseColor.rgb*vDk.x*(0.05+rim*0.25)*vec3(1.,.45,.3); totalEmissiveRadiance+=tintC*flash*(0.25+rim); }"); };
  m.customProgramCacheKey = () => "flesh" + !!skin; return m;
}
// Hair that follows a springy rope. "tip" is 0 at the root and 1 at the end of each hair; o1, o2, o3 say how far the rope has swung
function hairMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.4, metalness: 0, envMapIntensity: 0.75 }), U = m.U = { o1: { value: new V3() }, o2: { value: new V3() }, o3: { value: new V3() }, pace: { value: 0 } };
  m.onBeforeCompile = s => { s.uniforms.wT = WIND.t; s.uniforms.wD = WIND.dir; Object.assign(s.uniforms, m.U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 tip; uniform float wT,pace; uniform vec3 wD,o1,o2,o3;").replace("#include <begin_vertex>", `#include <begin_vertex>
{ vec4 o=modelMatrix*vec4(0.,0.,0.,1.); float a=wT*2.1+o.x*.7+o.z*.5, g=.55+.45*sin(a*.6)+.35*sin(a*1.9+tip.y*3.), k=clamp(tip.x,0.,1.2), q=k*3.; vec3 sw=q<1.?o1*q*q:q<2.?mix(o1,o2,q-1.):mix(o2,o3,q-2.);
 float lag=.82+.36*tip.y; vec3 w=sw*lag+wD*g*.09*k*k; float ph=tip.y*19.; w+=vec3(sin(wT*(5.+pace*7.)-k*5.+ph),sin(wT*(4.+pace*8.)-k*6.+ph*1.7)*.7,cos(wT*(4.6+pace*7.)-k*5.+ph*1.3))*(.008+.034*pace)*k*k;
 vec3 l=(vec4(w,0.)*modelMatrix).xyz; float s2=dot(modelMatrix[0].xyz,modelMatrix[0].xyz); l/=s2;
 // Beards can't blow through your chest, and long hair can't fall through your face
 float fr=smoothstep(.02,.09,position.z); l.z=mix(min(l.z,.03),max(l.z,-.012),fr); l.x+=fr*k*k*pace*.05*sign(position.x+tip.y-.5); l.y=min(mix(l.y,min(l.y,.05),fr),.14*k); transformed+=l; }`); };
  m.customProgramCacheKey = () => "hair2"; return m;
}
// Glue shapes together so the computer draws them all at once
function merge(list) {
  let n = 0, k = 0; const names = Object.keys(list[0].attributes); list.forEach(g => { n += g.attributes.position.count; k += g.index ? g.index.count : g.attributes.position.count; });
  const out = new THREE.BufferGeometry(), ix = new Uint32Array(k), A = {}; names.forEach(a => { const f = list[0].attributes[a]; A[a] = new f.array.constructor(n * f.itemSize); });
  let o = 0, q = 0; list.forEach(g => { const c = g.attributes.position.count; names.forEach(a => A[a].set(g.attributes[a].array, o * g.attributes[a].itemSize)); if (g.index) for (let i = 0; i < g.index.count; i++) ix[q++] = g.index.array[i] + o; else for (let i = 0; i < c; i++) ix[q++] = i + o; o += c; });
  names.forEach(a => out.setAttribute(a, new THREE.BufferAttribute(A[a], list[0].attributes[a].itemSize))); out.setIndex(new THREE.BufferAttribute(ix, 1)); return out;
}
