// Coldforge 2: "The Hollow Crown", our own theme song, played live by code.
// One tune, many moods: proud on the title page, gentle at home, sad in the cold, fierce when a boss wakes up.
const { music, SONGS, band, playBar, LOUD, mood } = (() => {
// ---------- The tune: [note, how many beats]. Notes count in half steps up from middle C; null = rest ----------
const A3 = -3, C4 = 0, D4 = 2, E4 = 4, F4 = 5, G4 = 7, Gs4 = 8, A4 = 9, B4 = 11, C5 = 12, D5 = 14, E5 = 16, F5 = 17, G5 = 19, Gs5 = 20, A5 = 21;
const VERSE = [[E4, 1.5], [A4, 0.5], [B4, 1], [C5, 1], [C5, 1.5], [B4, 0.5], [A4, 2], [G4, 1], [C5, 1], [E5, 1.5], [D5, 0.5], [D5, 2], [B4, 1], [G4, 1], [A4, 1.5], [B4, 0.5], [C5, 1], [E5, 1], [F5, 1.5], [E5, 0.5], [C5, 2], [D5, 1], [C5, 1], [B4, 1], [Gs4, 1], [A4, 4]];
const CHORUS = [[A4, 1], [C5, 1], [F5, 2], [G5, 1.5], [F5, 0.5], [D5, 2], [E5, 1.5], [D5, 0.5], [C5, 1], [B4, 1], [A4, 3], [E5, 1], [F5, 1.5], [E5, 0.5], [D5, 1], [C5, 1], [D5, 1.5], [C5, 0.5], [B4, 1], [D5, 1], [C5, 1], [E5, 1], [A5, 2], [Gs5, 2], [E5, 2]];
// Chords for each bar: [bass note, the three notes above it]
const AM = [-15, [0, 4, 9]], FM = [-7, [0, 5, 9]], CM = [-12, [0, 4, 7]], GM = [-17, [2, 7, 11]], EM = [-8, [4, 8, 11]];
const VC = [AM, FM, CM, GM, AM, FM, EM, AM], CC2 = [FM, GM, CM, AM, FM, GM, AM, EM], REST = [AM, AM, FM, EM];
// Which bars play, and who plays them. k is the knocking: three knocks, and then a wait
const part = (tune, ch, w) => ({ tune, ch, w }), SONGS = {
  theme: { bpm: 92, vol: 0.44, parts: [part(null, REST, { k: 1, c: 0.8 }), part(VERSE, VC, { v: 0.9, p: 1, b: 0.7, k: 0.6 }), part(VERSE, VC, { h: 1, c: 1, b: 1, d: 1, a: 1 }), part(CHORUS, CC2, { s: 1, h: 0.6, c: 1, b: 1, d: 2, p: 1 }), part(VERSE, VC, { h: 1, s: 0.8, o: 1, c: 1.2, b: 1, d: 2, a: 1 }), part(CHORUS, CC2, { s: 1, h: 0.8, c: 1.2, b: 1, d: 2, a: 1 }), part(null, REST, { c: 1, p: 1, b: 1 })] },
  hall: { bpm: 70, vol: 0.7, parts: [part(VERSE, VC, { p: 1, h: 0.5, b: 0.7 }), part(null, VC, { p: 1, c: 0.4, b: 0.7 }), part(CHORUS, CC2, { p: 1, s: 0.45, b: 0.7 }), part(null, VC, { p: 1, b: 0.7 })] },
  cold: { bpm: 56, vol: 0.6, parts: [part(null, REST, { k: 0.8, c: 0.6 }), part(VERSE, VC, { c: 0.6, v: 0.7, k: 0.4 })] },
  wild: { bpm: 72, vol: 0.64, parts: [part(VERSE, VC, { v: 0.7, p: 0.8, c: 0.4, b: 0.6 }), part(null, VC, { p: 0.9, b: 0.6 }), part(CHORUS, CC2, { h: 0.6, s: 0.4, p: 0.8, b: 0.7, d: 0.5 }), part(null, REST, { c: 0.6, b: 0.5 })] },
  vale: { bpm: 88, vol: 0.64, parts: [part(VERSE, VC, { s: 0.6, p: 1, b: 0.7 }), part(null, VC, { p: 1, b: 0.7, c: 0.35 }), part(CHORUS, CC2, { h: 0.65, p: 1, b: 0.7, d: 0.5 })] },
  glass: { bpm: 60, vol: 0.62, parts: [part(null, REST, { p: 1, c: 0.6 }), part(VERSE, VC, { p: 1, v: 0.6, c: 0.4 })] },
  hollow: { bpm: 84, vol: 0.54, parts: [part(null, REST, { k: 1, c: 0.9, b: 0.8 }), part(VERSE, VC, { c: 1, b: 1, d: 0.8, k: 0.8, h: 0.5 })] },
  boss: { bpm: 138, vol: 0.38, parts: [part(null, REST, { d: 2, g: 1, b: 1 }), part(VERSE, VC, { h: 1, d: 2, g: 1, b: 1, c: 0.8 }), part(CHORUS, CC2, { s: 1, h: 0.8, d: 2, g: 1, b: 1, c: 1, a: 1 })] },
};
// ---------- The players in our orchestra ----------
const hz = n => 261.63 * 2 ** (n / 12);
function band(ac, out) {
  const mix = ac.createGain(), wet = ac.createGain(), rev = ac.createConvolver(), L = Math.floor(ac.sampleRate * 2.6), imp = ac.createBuffer(2, L, ac.sampleRate); mix.gain.value = 1; wet.gain.value = 0.5; // a big stone hall echo
  for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L; lp += ((Math.random() * 2 - 1) - lp) * (0.55 - 0.42 * t); d[i] = lp * (1 - t) ** 2.6 * (i < 500 ? i / 500 : 1); } }
  rev.buffer = imp; mix.connect(out); mix.connect(rev); rev.connect(wet); wet.connect(out);
  const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const env = (t, dur, v, at, rel) => { const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(at, dur * 0.5)); g.gain.setValueAtTime(v, t + Math.max(dur - 0.03, Math.min(at, dur * 0.5))); g.gain.linearRampToValueAtTime(0.0001, t + dur + rel); return g; };
  const osc = (type, f, t, end, to, det = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(to); o.start(t); o.stop(end); return o; }, pan = x => { const p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (p.pan) p.pan.value = x; p.connect(mix); return p; };
  const filt = (type, f, q, to) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  const wob = (o, t, end, rate, cents, wait) => { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(cents, t + wait); l.connect(g); o.forEach(q => g.connect(q.detune)); l.start(t); l.stop(end); };
  const drum = (t, f, v, len) => { const g = ac.createGain(), o = ac.createOscillator(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.frequency.setValueAtTime(f * 2.1, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.09); o.connect(g); g.connect(mix); o.start(t); o.stop(t + len); const s = ac.createBufferSource(), ng = ac.createGain(); s.buffer = noise; ng.gain.setValueAtTime(v * 0.5, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); s.connect(filt("lowpass", 900, 0.6, ng)); ng.connect(mix); s.start(t, Math.random() * 0.8, 0.12); };
  return {
    horn(t, n, d, v) { const e = env(t, d * 0.94, v * 0.05, 0.07, 0.22), f = filt("lowpass", 500, 0.8, e), end = t + d + 0.4; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(900 + hz(n) * 1.9, t + 0.12); f.frequency.linearRampToValueAtTime(600 + hz(n) * 1.3, t + d); e.connect(pan(-0.2)); wob([osc("sawtooth", hz(n), t, end, f, -5), osc("sawtooth", hz(n), t, end, f, 6), osc("triangle", hz(n - 12), t, end, f)], t, end, 5, 7, Math.min(0.5, d * 0.7)); },
    strings(t, n, d, v) { const e = env(t, d, v * 0.026, 0.13, 0.3), f = filt("lowpass", 2600, 0.4, e), end = t + d + 0.45; e.connect(pan(0.25)); wob([-9, 0, 8].map(c => osc("sawtooth", hz(n), t, end, f, c)), t, end, 5.6, 9, Math.min(0.4, d * 0.6)); },
    choir(t, n, d, v) { const e = env(t, d, v * 0.034, 0.3, 0.5), end = t + d + 0.7; e.connect(pan(n % 2 ? 0.35 : -0.35)); const src = ac.createGain(); [[430, 5, 1], [780, 7, 0.55], [2450, 9, 0.14]].forEach(([f, q, g]) => { const k = ac.createGain(); k.gain.value = g * 2; k.connect(e); src.connect(filt("bandpass", f, q, k)); }); const k = ac.createGain(); k.gain.value = 0.35; k.connect(e); src.connect(filt("lowpass", 380, 0.5, k)); wob([-11, 2, 10].map(c => osc("sawtooth", hz(n), t, end, src, c)), t, end, 4.6, 11, 0.5); },
    voice(t, n, d, v) { const e = env(t, d * 0.97, v * 0.05, 0.12, 0.35), end = t + d + 0.5; e.connect(pan(0)); const o = osc("triangle", hz(n), t, end, e), q = osc("sine", hz(n + 12), t, end, (() => { const g = ac.createGain(); g.gain.value = 0.16; g.connect(e); return g; })()); wob([o, q], t, end, 5, 13, Math.min(0.6, d * 0.6)); },
    harp(t, n, v) { const g = ac.createGain(), e = t + 1.5; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.036, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, e); g.connect(pan(0.4 - (n & 7) * 0.08)); const f = filt("lowpass", 3200, 0.5, g); f.frequency.exponentialRampToValueAtTime(500, e); osc("triangle", hz(n), t, e, f); osc("sawtooth", hz(n), t, e, (() => { const k = ac.createGain(); k.gain.value = 0.18; k.connect(f); return k; })(), 4); },
    bass(t, n, d, v) { const e = env(t, d, v * 0.06, 0.06, 0.25), f = filt("lowpass", 340, 0.6, e); e.connect(pan(0)); osc("sawtooth", hz(n), t, t + d + 0.35, f, -4); osc("sine", hz(n), t, t + d + 0.35, f, 3); },
    gallop(t, n, v) { const e = env(t, 0.09, v * 0.045, 0.008, 0.05), f = filt("lowpass", 1100, 1, e); e.connect(pan(-0.1)); osc("sawtooth", hz(n), t, t + 0.2, f, -6); osc("sawtooth", hz(n), t, t + 0.2, f, 6); },
    big(t, v) { drum(t, 52, v * 0.15, 0.7); }, small(t, v) { drum(t, 96, v * 0.07, 0.28); },
    anvil(t, v) { [[1187, 0.9], [1893, 0.6], [2741, 0.4], [3970, 0.22]].forEach(([f, l], i) => { const g = ac.createGain(); g.gain.setValueAtTime(v * 0.013 / (1 + i * 0.6), t); g.gain.exponentialRampToValueAtTime(0.0001, t + l); g.connect(pan(0.5)); osc("sine", f, t, t + l, g); }); },
  };
}
// Play one bar (four beats) of one part, starting at time t
function playBar(B, song, pi, bar, t) {
  const p = song.parts[pi], w = p.w, b = 60 / song.bpm, [root, ch] = p.ch[bar], v = song.vol, hum = () => 0.92 + Math.random() * 0.16, drift = () => (Math.random() - 0.5) * 0.014;
  if (p.tune) { let at = 0; for (const [n, len] of p.tune) { if (at >= bar * 4 && at < bar * 4 + 4) { const q = t + (at - bar * 4) * b, d = len * b; if (w.h) B.horn(q + 0.007 + drift() * 0.5, n, d, v * w.h * hum()); if (w.s) { B.strings(q + 0.007, n, d, v * w.s); if (w.o) B.strings(q + 0.007, n + 12, d, v * w.s * 0.55); } if (w.v) B.voice(q, n, d, v * w.v); } at += len; } }
  if (w.c) { ch.forEach(n => B.choir(t, n - 12, 4 * b, v * w.c * 0.8)); B.choir(t, root, 4 * b, v * w.c); }
  if (w.b) { B.bass(t, root - (root > -12 ? 12 : 0), 2.9 * b, v * w.b); B.bass(t + 3 * b, root - (root > -12 ? 12 : 0) + (bar % 2 ? 7 : 0), 0.9 * b, v * w.b * 0.8); }
  if (w.p) { const up = [root + 12, ch[0], ch[1], ch[2], ch[0] + 12, ch[2], ch[1], ch[2]]; up.forEach((n, i) => B.harp(t + i * b / 2 + 0.01 + drift(), n, v * w.p * (i % 4 ? 0.75 : 1) * hum())); }
  if (w.g) for (let i = 0; i < 16; i++) if (i % 4 !== 1) B.gallop(t + i * b / 4, root + (i > 11 && bar % 2 ? 3 : 0), v * w.g * (i % 4 ? 0.65 : 1));
  if (w.d) { const k = Math.min(1, w.d) * v; B.big(t, k); B.big(t + 2.5 * b, k * 0.7); if (w.d >= 1) { B.small(t + 1.5 * b, k * 0.6); B.small(t + 3 * b, k * 0.8); } if (w.d > 1) { B.big(t + 2 * b, k * 0.8); [0.5, 1, 3.5].forEach(q => B.small(t + q * b, k * 0.7)); if (bar % 4 === 3) [3, 3.25, 3.5, 3.75].forEach((q, i) => B.big(t + q * b, k * (0.35 + i * 0.13))); } }
  if (w.k && bar % 2 === 0) for (let i = 0; i < 3; i++) { B.small(t + i * 0.62 * b, v * w.k * 1.1); B.big(t + i * 0.62 * b, v * w.k * 0.35); }
  if (w.a) { B.anvil(t + b, v * w.a); B.anvil(t + 3 * b, v * w.a * 0.8); }
}
// ---------- Choosing the mood, and fading from one song to the next ----------
let nowSong = null; const LOUD = 0.75;
function mood() { if (G.mode === "menu" || G.ending) return "theme"; if (!A) return null; if (G.foes.some(f => f.boss && f.awake && f.hp > 0 && !f.done)) return "boss"; return A.id === "hall" ? S.step <= stepN("judge") || S.f.end ? "hall" : "cold" : A.id; }
function stopSong(secs) { if (!nowSong) return; const n = nowSong; nowSong = null; try { n.out.gain.cancelScheduledValues(audio.currentTime); n.out.gain.setTargetAtTime(0, audio.currentTime, secs / 3); setTimeout(() => n.out.disconnect(), secs * 1000 + 600); } catch (e) {} }
function music() {
  if (!audio || audio.state !== "running") return; if (!S.music || !snd.on) { stopSong(0.4); return; } const k = mood(); if (!k) return; const t = audio.currentTime;
  if (!nowSong || nowSong.k !== k) { const quick = k === "boss"; stopSong(quick ? 0.6 : 1.8); const out = audio.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(LOUD, t + (quick ? 0.3 : 1.2)); out.connect(audio.destination); nowSong = { k, out, B: band(audio, out), part: 0, bar: 0, next: t + (quick ? 0.15 : 0.5) }; }
  const n = nowSong, song = SONGS[k]; if (n.next < t - 0.2) n.next = t + 0.1; if (n.next < t + 0.7) { playBar(n.B, song, n.part, n.bar, n.next); n.next += 240 / song.bpm; if (++n.bar >= song.parts[n.part].ch.length) { n.bar = 0; n.part = (n.part + 1) % song.parts.length; } }
}
// Browsers only allow sound after you click or press something
["pointerdown", "keydown"].forEach(e => addEventListener(e, () => getAudio()));
return { music, SONGS, band, playBar, LOUD, mood };
})();
