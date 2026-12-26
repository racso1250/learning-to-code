// "Lanterns over Honeybrook": our own theme song. Every note is written down here and played by code.

// Notes are name and octave, then how many half-beats they last. "-" is a rest. | marks the end of each bar.
const TUNE = {
  A: "B4:3 D5:1 G5:2 F#5:2 | A5:3 F#5:1 D5:4 | G5:2 E5:1 F#5:1 G5:2 B5:2 | A5:1 G5:3 E5:4 | D5:2 G5:2 B5:3 A5:1 | C6:3 B5:1 A5:2 E5:2 | G5:2 E5:2 F#5:3 A5:1 | G5:6 -:2",
  A2: "B4:3 D5:1 G5:2 F#5:2 | A5:3 F#5:1 D5:4 | G5:2 E5:1 F#5:1 G5:2 B5:2 | A5:1 G5:3 E5:4 | B5:2 D6:2 B5:2 G5:2 | E5:2 G5:2 B5:3 A5:1 | G5:3 E5:1 D5:2 F#5:2 | G5:6 -:2",
  B: "E5:2 B5:4 A5:2 | F#5:6 D5:2 | E5:2 G5:2 C6:2 B5:2 | B5:3 A5:1 G5:4 | A5:2 C6:2 E6:3 D6:1 | B5:4 G5:2 E5:2 | E5:2 G5:2 A5:2 C6:2 | A5:3 F#5:1 D5:2 -:2",
};
// Two chords for each bar
const HARMONY = {
  A: "G G D D Em Em C C G G Am Am C D G G", A2: "G G D D Em Em C C G G Em Em C D G G", B: "Em Em Bm Bm C C G G Am Am Em Em C C D D", in: "G G C C G G C D", out: "C D G G",
};
const CHORDS = { G: ["G2", "G3", "B3", "D4"], D: ["D2", "F#3", "A3", "D4"], Em: ["E2", "G3", "B3", "E4"], C: ["C2", "G3", "C4", "E4"], Am: ["A2", "A3", "C4", "E4"], Bm: ["B2", "F#3", "B3", "D4"] };
const SONG_ORDER = ["in", "A", "A2", "B", "A", "out"];
// Blossomtide is fresh, Sunblaze is lively, Emberfall is cosy, and Frostglow is played on little bells
const SEASON_SONG = [{ up: 0, bpm: 100, lead: "flute" }, { up: 2, bpm: 112, lead: "flute" }, { up: -2, bpm: 88, lead: "reed" }, { up: 3, bpm: 84, lead: "bell" }];
const noteHz = n => { const m = n.match(/^([A-G])(#?)(\d)$/); return 440 * 2 ** (({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) + m[3] * 12 - 57) / 12); };
// The whole song as a list: [half-beat, instrument, pitch, how long, how loud]
function writeSong(style, sleepy) {
  const out = [], up = 2 ** (style.up / 12), lead = sleepy ? "bell" : style.lead; let at = 0;
  for (const part of SONG_ORDER) {
    const chords = HARMONY[part].split(" "), hush = part === "in" || part === "out";
    chords.forEach((c, i) => {
      const [bass, ...hi] = CHORDS[c].map(n => noteHz(n) * up), b = at + i * 4; if (!sleepy) { out.push([b, "bass", bass, i % 2 ? 2 : 3.5, 0.1]); if (!hush && i % 2) out.push([b + 3, "bass", bass * 1.5, 1, 0.05]); }
      if (i % 2 === 0 || chords[i - 1] !== c) hi.forEach(f => out.push([b, "pad", f, chords[i + 1] === c && i % 2 === 0 ? 8 : 4, 0.016]));
      (sleepy ? [0, 2] : [0, 1, 2, 3]).forEach(k => out.push([b + k, "pluck", hi[[0, 2, 1, 2][(k + (i % 2) * 2) % 4]] * (part === "B" && k === 3 ? 2 : 1), 2, k ? 0.034 : 0.046]));
      if (!sleepy && !hush) [1, 3].forEach(k => out.push([b + k, "shake", 0, 0.4, k === 3 ? 0.012 : 0.007]));
    });
    if (TUNE[part]) { let p = at; TUNE[part].split(/[ |]+/).forEach(w => { const [n, d] = w.split(":"); if (n !== "-") { out.push([p, lead, noteHz(n) * up, +d, 0.075]); if (part === "A2" && +d >= 3) out.push([p, "bell", noteHz(n) * up * 2, 2, 0.012]); } p += +d; }); }
    if (part === "out") out.push([at + 8, lead, noteHz("G5") * up, 5, 0.06], [at + 10, "bell", noteHz("D6") * up, 5, 0.03]);
    at += chords.length * 4;
  }
  return { notes: out.sort((a, b) => a[0] - b[0]), long: at + 4, beat: 30 / (style.bpm * (sleepy ? 0.8 : 1)) };
}

// ================= The instruments =================
function playNote(ac, to, when, kind, hz, long, loud) {
  const g = ac.createGain(), end = when + long; g.connect(to); g.gain.setValueAtTime(0.0001, when); const wave = (type, f, amount = 1) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, when); a.gain.value = amount; o.connect(a); a.connect(g); o.start(when); o.stop(end + 0.7); return o; };
  const fade2 = (up, hold, down) => { g.gain.linearRampToValueAtTime(loud, when + up); g.gain.setValueAtTime(loud * hold, Math.max(when + up + 0.01, end - 0.04)); g.gain.exponentialRampToValueAtTime(0.0001, end + down); }, ring = secs => { g.gain.linearRampToValueAtTime(loud, when + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, when + secs); };
  if (kind === "flute" || kind === "reed") { const o = wave("triangle", hz), v = ac.createOscillator(), d = ac.createGain(); wave("sine", hz * 2, kind === "reed" ? 0.35 : 0.18); if (kind === "reed") wave("sine", hz * 3, 0.16); v.frequency.value = 5; d.gain.setValueAtTime(0, when); d.gain.linearRampToValueAtTime(hz * 0.006, when + 0.35); v.connect(d); d.connect(o.frequency); v.start(when); v.stop(end + 0.7); fade2(0.05, 0.8, 0.16); }
  else if (kind === "bell") { wave("sine", hz); wave("sine", hz * 3.01, 0.22); wave("sine", hz * 5.4, 0.06); ring(Math.min(end - when + 0.6, 1.6)); }
  else if (kind === "pluck") { wave("triangle", hz); wave("sine", hz * 2, 0.4); ring(0.62); }
  else if (kind === "bass") { wave("sine", hz); wave("triangle", hz * 2, 0.22); fade2(0.02, 0.55, 0.12); }
  else if (kind === "pad") { wave("triangle", hz * 1.003, 0.6); wave("triangle", hz * 0.997, 0.6); fade2(Math.min(0.5, long * 0.4), 1, 0.45); }
}
function playShake(ac, to, when, loud) { const n = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.06), ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = n; f.type = "highpass"; f.frequency.value = 5500; g.gain.value = loud; s.connect(f); f.connect(g); g.connect(to); s.start(when); }
// Everything goes through one soft filter and a gentle echo
function songDesk(ac) { const main = ac.createGain(), soft = ac.createBiquadFilter(), echo = ac.createDelay(1), back = ac.createGain(); soft.type = "lowpass"; soft.frequency.value = 5200; echo.delayTime.value = 0.29; back.gain.value = 0.2; main.connect(soft); soft.connect(ac.destination); soft.connect(echo); echo.connect(back); back.connect(echo); back.connect(ac.destination); return main; }
const playPart = (ac, to, when, beat, [, kind, hz, long, loud]) => kind === "shake" ? playShake(ac, to, when, loud) : playNote(ac, to, when, kind, hz, long * beat, loud);

// ================= When it plays =================
let song = null, songDeskNow = null, songReady = false, songRest = 0, titleMusic = null;   // browsers only allow music after your first click or key press
["pointerdown", "keydown"].forEach(e => addEventListener(e, ev => { if (ev.isTrusted) songReady = true; }));
addEventListener("keydown", e => { if (!S && e.code === "KeyM" && e.target.tagName !== "INPUT") titleMusic = !titleMusic; });
const songWanted = () => S ? S.music && place !== "cave" : titleMusic;
function songOn() { return !!song; }
function stopSong(rest) { if (!song) return; const g = song.out.gain, ac = getAudio(); g.cancelScheduledValues(ac.currentTime); g.setValueAtTime(g.value, ac.currentTime); g.linearRampToValueAtTime(0, ac.currentTime + 0.8); song = null; songRest = rest; }
function startSong() { const ac = getAudio(); songDeskNow = songDeskNow || songDesk(ac); const out = ac.createGain(); out.connect(songDeskNow); song = { ...writeSong(SEASON_SONG[S ? S.season : 0], !!S && (S.time > 1140 || S.time < 360)), out, start: ac.currentTime + 0.25, i: 0 }; }
let songLast = 0;
function songTick() {
  if (titleMusic === null) { const s = loadSave(); titleMusic = !s || s.music !== false; } const now = performance.now() / 1000, dt = Math.min(0.2, now - songLast); songLast = now;
  if (!songReady) return; if (!songWanted()) return stopSong(1.5); if (!song) { songRest -= dt; if (songRest <= 0) startSong(); return; }
  const ac = getAudio(), next = song.notes[song.i]; if (next && song.start + next[0] * song.beat < ac.currentTime - 0.3) song.start = ac.currentTime + 0.1 - next[0] * song.beat;   // you looked at another tab: carry on from the same place
  while (song.i < song.notes.length && song.start + song.notes[song.i][0] * song.beat < ac.currentTime + 0.25) { const n = song.notes[song.i++]; playPart(ac, song.out, Math.max(ac.currentTime, song.start + n[0] * song.beat), song.beat, n); }
  if (ac.currentTime > song.start + song.long * song.beat) { song = null; songRest = S ? 40 : 4; }   // a little quiet, so it doesn't get annoying
}
