// Boaz comes along to Thornfang Deep, and two players on two computers share one farm.

// ================= Boaz the helper =================
const BOAZ_SAYS = ["Mind the brambles!", "I've got this one!", "Hah! Still got it.", "Stay close to me.", "I don't remember it being this dark.", "Watch your left!", "That's what a hammer's for!"];
function boazRow() {
  return "<h3>Boaz</h3><div class='rows'>" + row("🔨", S.boazAlong ? "Boaz is coming with you" : "Ask Boaz to come", S.boazAlong ? "“Right behind you!”" : "He fights with his hammer, and he brings snacks", btn(S.boazAlong ? "Stay here" : "Come with me!", () => { S.boazAlong = !S.boazAlong; if (cave && cave.kind === "bramble" && !mirror()) { if (S.boazAlong) boazJoins(); else cave.helper = null; } else if (S.boazAlong && mirror()) send({ boaz: 1 }); sfx.pop(); store(); liftPanel("bramble"); }, S.boazAlong ? "alt" : "")) + "</div>";
}
function boazJoins() { if (!cave || cave.helper) return; cave.helper = { x: me.x, y: me.y, dir: 0, walk: 0, act: 0, wait: 1, stuck: 0, snack: 1, talk: 2 }; }
const near2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function boazTick(dt) {
  const b = cave.helper; if (!b) return; b.act = Math.max(0, b.act - dt); b.wait -= dt; b.talk -= dt; if (b.saying && (b.saying.life -= dt) <= 0) b.saying = null;
  const say = s => { b.saying = { s, life: 2.6 }; b.talk = 9; }, foe = cave.foes.filter(g => !g.hidden && !g.shield && near2(g, me) < 7).sort((p, q) => near2(p, b) - near2(q, b))[0];
  if (b.snack && hpNow() < maxHp() * 0.35 && near2(b, me) < 6) { b.snack = 0; heal(40); say("Eat this, quick!"); sfx.pop(); toast("🥪 Boaz throws you a sandwich! <b>+40 health</b>"); }
  if (near2(b, me) > 9) { b.x = me.x; b.y = me.y; }
  const aim2 = foe || me, gap = foe ? (foe.boss ? 2 : 1.1) : 1.5, dx = aim2.x - b.x, dy = aim2.y - b.y, d = Math.hypot(dx, dy) || 1; b.dir = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 1 : 2 : dy < 0 ? 3 : 0;
  if (d > gap) {
    const ox = b.x, oy = b.y, s = 4.3 * dt; moveThing(b, dx / d * s, dy / d * s); b.walk += dt;
    if (Math.hypot(b.x - ox, b.y - oy) < s * 0.35) { b.stuck += dt; const k = key(Math.floor(b.x + dx / d), Math.floor(b.y + dy / d)); if (b.stuck > 0.4 && cave.objs[k] && cave.objs[k].k === "briar") { delete cave.objs[k]; b.act = 0.3; } if (b.stuck > 1.5) { b.x = me.x; b.y = me.y; b.stuck = 0; } } else b.stuck = 0;
  } else { b.walk = 0; if (foe && b.wait <= 0) { b.wait = 0.9; b.act = 0.3; hitFoe(foe, rnd(26, 36), dx / d, dy / d); if (cave && b.talk <= 0) say(pick(BOAZ_SAYS)); } }
}
function drawBoaz(x, add) {
  const b = cave.helper; if (!b) return; add(b.y * T, () => {
    person(x, b.x * T, b.y * T, b.dir, b.walk, PEOPLE.boaz.look, b.act / 0.3); const s = b.dir === 1 ? -1 : 1, a = toolArt("pick"); x.save(); x.translate(snap(b.x * T + s * 27), snap(b.y * T - 69 + (b.act > 0 ? (1 - b.act / 0.3) * 24 : 0))); x.scale(s, 1); x.drawImage(a, -24, -24, 48, 48); x.restore();
    if (b.saying) label(x, b.saying.s, b.x * T, b.y * T - 118, "#fff8e0", "#4a2f27");
  });
}
function label(x, text, px, py, back, ink) { x.font = '24px "Tiny5", monospace'; x.textAlign = "center"; const w = snap(x.measureText(text).width / 2) + 9; x.fillStyle = "#2e1a2c"; x.fillRect(snap(px) - w - 3, snap(py) - 24, w * 2 + 6, 33); x.fillStyle = back; x.fillRect(snap(px) - w, snap(py) - 21, w * 2, 27); x.fillStyle = ink; x.fillText(text, snap(px), snap(py)); x.textAlign = "left"; }

// ================= Whose is it? =================
// These belong to each player. Everything else belongs to the farm, and both players share it. The money is shared too.
const MINE = new Set("name look pet petName x y inv tools energy max hp water sword blades bag pockets spill gear xp tips music smoothies buff luck hearts talked gifted met stories medals goals stats foes beaten mineGot deepest deep deepWon deepMet kit charmDay boazAlong wear tmap temple templeAt checkup film filmsSeen quiz washed trained cups biscuit posted parcel parcels stamps jobs jobDay traded cracked broke climbs chopped painted loots mapsDone mapBought raised kidsMet fishWon dug notes letters sent mate scenes track pup pupped boat showDone fest goldRibbons petted".split(" "));
const NESTED = new Set(["objs", "soil", "lamps", "museum", "hall", "stock", "daily", "trust", "wildFed", "bosses", "perks"]);
const GAME_VERSION = (document.querySelector('script[src*="game.js"]').src.match(/v=(\d+)/) || [])[1] || "0", VISITS = "honeybrook-visits";
let role = null, pc = null, wire = null, linked = false, pal = null, farSync = null, coinsWas = 0, caveSync = null, beat = 0, byPal = false, myBed = false, palBed = false, inbox = null, joining = null;
const visiting = () => role === "guest" && linked, num = (v, d = 0) => Number.isFinite(v) ? v : d, newId = () => Math.random().toString(36).slice(2, 10);
// Never trust text that comes from another computer
function clean(v, deep = 0) { if (typeof v === "string") return v.replace(/[<>"&`]/g, "").slice(0, 2000); if (Array.isArray(v)) return deep > 9 ? [] : v.map(i => clean(i, deep + 1)); if (v && typeof v === "object") { const o = {}; if (deep < 10) for (const [k, i] of Object.entries(v)) if (!["__proto__", "constructor", "prototype"].includes(k)) o[clean(k)] = clean(i, deep + 1); return o; } return v; }
const still = (k, v) => k === "shake" ? undefined : v, ser = v => JSON.stringify(v, still);
function merge(a, b) { if (Array.isArray(a) && Array.isArray(b)) { b.forEach((v, i) => a[i] = merge(a[i], v)); a.length = b.length; return a; } if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) { for (const k of Object.keys(a)) if (!(k in b)) delete a[k]; for (const k of Object.keys(b)) a[k] = merge(a[k], b[k]); return a; } return b; }

// ================= Keeping two copies the same =================
// Each side sends only what changed. If both change the same thing at once, the farm owner's copy decides, and both end up the same.
function makeSync(read, write, kind) {
  let shadow = read(), seq = 0, seen = 0; const waiting = new Map();
  const y = { flush() { const now = read(), c = []; for (const [k, j] of now) if (shadow.get(k) !== j) c.push([k, j]); for (const k of shadow.keys()) if (!now.has(k)) c.push([k, null]); shadow = now; if (!c.length) return false; seq++; if (role === "guest") c.forEach(([k]) => waiting.set(k, seq)); send({ [kind]: { q: seq, a: seen, c, id: y.id } }); return true; },
    take(m) { y.flush(); seen = m.q; const done = []; for (const [k, j] of m.c) { if (role === "guest" && waiting.has(k)) { if (waiting.get(k) > m.a) continue; waiting.delete(k); } write(k, j === null ? undefined : clean(JSON.parse(j))); done.push(k); } const now = read(); done.forEach(k => now.has(k) ? shadow.set(k, now.get(k)) : shadow.delete(k)); return done; } };
  return y;
}
const farmRead = () => { const m = new Map(); for (const k of Object.keys(S)) { if (MINE.has(k) || k === "coins" || k === "time" || S[k] === undefined) continue; if (NESTED.has(k)) for (const i in S[k]) { const j = ser(S[k][i]); if (j !== undefined) m.set(k + "|" + i, j); } else m.set(k, ser(S[k])); } return m; };
function farmWrite(k, v) { const at = k.indexOf("|"), top = at < 0 ? k : k.slice(0, at), sub = k.slice(at + 1); if (MINE.has(top) || top === "coins" || ["__proto__", "constructor", "prototype"].includes(sub) || top === "__proto__") return; if (at < 0) { if (v === undefined) delete S[top]; else S[top] = merge(S[top], v); return; } if (!NESTED.has(top)) return; S[top] = S[top] || {}; if (v === undefined) delete S[top][sub]; else S[top][sub] = merge(S[top][sub], v); }
function farmTake(m) {
  const kinds = S.animals.map(a => a.k).join(), hush = S.hush, done = new Set(farSync.take(m).map(k => k.split("|")[0]));
  if (done.has("builds") || done.has("house")) buildFixed(); if (done.has("animals") && kinds !== S.animals.map(a => a.k).join()) { const old = pets, keep = pet; placeAnimals(); pet = keep; pets.forEach((p, i) => { const o = old.find(o => o.a === p.a); if (o) pets[i] = o; }); }
  if (done.has("away")) placeFolk(); if (S.hush !== hush && S.hush === 1) toast("🌫️ The lanterns have gone dark. <b>The Hush</b> has come! Press J to see the Lantern Book."); if (place === "valley") unstick();
}
// If your friend builds something right where you're standing, step out of it
function unstick() { if (!blocked(me.x, me.y)) return; for (let r = 1; r < 12; r++) for (let a = 0; a < 16; a++) { const x = me.x + Math.cos(a * 0.393) * r * 0.5, y = me.y + Math.sin(a * 0.393) * r * 0.5; if (!blocked(x, y)) { me.x = x; me.y = y; return; } } }
function flushAll() { if (!linked || !S || !farSync) return; const d = S.coins - coinsWas; if (d) { coinsWas = S.coins; send({ coins: d }); } farSync.flush(); if (caveSync && palHere()) caveSync.flush(); }

// ================= The wire between the computers =================
function send(o) { if (!wire || wire.readyState !== "open") return; const s = JSON.stringify(o); if (s.length < 14000) return wire.send(s); const n = Math.ceil(s.length / 14000); for (let i = 0; i < n; i++) wire.send(JSON.stringify({ part: [i, n, s.slice(i * 14000, i * 14000 + 14000)] })); }
function hear(text) {
  let m; try { m = JSON.parse(text); } catch (e) { return; } if (!m || typeof m !== "object") return;
  if (m.part) { const [i, n, s] = m.part; if (n > 1500) return; if (!i) inbox = ""; if (inbox === null) return; inbox += s; if (i === n - 1) { const all = inbox; inbox = null; hear(all); } return; }
  try { gotMessage(m); } catch (e) { console.warn("together:", e); }
}
// The codes hold just enough for two computers to find each other. Nothing else is sent anywhere.
const b64 = s => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), un64 = s => atob(s.replace(/-/g, "+").replace(/_/g, "/"));
function packCode(sdp, far) { const get = r => (sdp.match(r) || [])[1], fp = get(/a=fingerprint:sha-256 ([0-9A-F:]+)/i), c = [...sdp.matchAll(/a=candidate:\S+ 1 udp (\d+) (\S+) (\d+) typ (host|srflx)/gi)].map(m => [m[2], +m[3], m[4] === "host" ? 0 : 1]).slice(0, 8); return "BEE" + b64(JSON.stringify([get(/a=ice-ufrag:(\S+)/), get(/a=ice-pwd:(\S+)/), b64(String.fromCharCode(...fp.split(":").map(h => parseInt(h, 16)))), c, far ? 1 : 0])); }
function openCode(text, kind) {
  const s = text.replace(/\s+/g, ""), [u, p, f, c, far] = JSON.parse(un64(s.slice(s.indexOf("BEE") + 3))), ok = v => /^[\w+/=-]{3,256}$/.test(v); if (s.indexOf("BEE") < 0 || !ok(u) || !ok(p) || !Array.isArray(c) || c.length > 8) throw 1; const fp = [...un64(f)].map(i => i.charCodeAt(0).toString(16).padStart(2, "0").toUpperCase()); if (fp.length !== 32) throw 1;
  const L = ["v=0", "o=- 4611731400430051336 2 IN IP4 127.0.0.1", "s=-", "t=0 0", "a=group:BUNDLE 0", "m=application 9 UDP/DTLS/SCTP webrtc-datachannel", "c=IN IP4 0.0.0.0", "a=ice-ufrag:" + u, "a=ice-pwd:" + p, "a=fingerprint:sha-256 " + fp.join(":"), "a=setup:" + (kind === "offer" ? "actpass" : "active"), "a=mid:0", "a=sctp-port:5000", "a=max-message-size:262144"];
  c.forEach(([ip, port, t], i) => { if (!/^[\w.:-]{2,80}$/.test(ip) || !(port > 0 && port < 65536)) throw 1; L.push("a=candidate:" + (i + 1) + " 1 udp " + ((t ? 1686052607 : 2122260223) - i * 256) + " " + ip + " " + Math.floor(port) + " typ " + (t ? "srflx raddr 0.0.0.0 rport 0" : "host")); }); return { far: !!far, sdp: { type: kind, sdp: L.join("\r\n") + "\r\n" } };
}
const FINDER = [{ urls: "stun:stun.l.google.com:19302" }];   // only used when the two players are in different houses
function newLine(far) {
  hangUp(true); pc = new RTCPeerConnection({ iceServers: far ? FINDER : [] }); const mine = pc;
  pc.onconnectionstatechange = () => { if (pc === mine && pc.connectionState === "failed") { if (linked) lostPal(); else { const quiet = role === "host" && meet; hangUp(true); if (panelOpen && !quiet) noLuck(); } } }; return pc;
}
const gathered = p => new Promise(r => { if (p.iceGatheringState === "complete") return r(); const go = () => p.iceGatheringState === "complete" && r(); p.addEventListener("icegatheringstatechange", go); setTimeout(r, 4000); });
function plug(ch) { wire = ch; ch.onmessage = e => { if (wire === ch) hear(e.data); }; ch.onclose = () => { if (wire !== ch) return; if (linked) lostPal(); else if (role === "guest" && pal) { hangUp(); noLuck(); } else if (knocking) { knocking = null; hangUp(true); onClose = null; closePanel(); toast("🚪 They went away."); } }; const go = () => send({ hello: { v: GAME_VERSION, ...whoAmI() } }); if (ch.readyState === "open") go(); else ch.onopen = go; }
function hangUp(quiet) { clearInterval(beat); const p = pc, w = wire; pc = null; wire = null; joining = null; linked = false; pal = null; farSync = caveSync = null; myBed = palBed = false; inbox = null; if (!quiet) role = null; try { if (w) w.close(); if (p) p.close(); } catch (e) { /* already closed */ } }
const whoAmI = () => { const s = role === "guest" ? visitor : S; return { name: s.name, look: s.look, pet: s.pet, petName: s.petName }; };

// ================= Inviting and visiting =================
let visitor = null, invite = null;
const noLuck = () => panel("<h2>👫 It didn't connect</h2><p>The two computers couldn't find each other. Make a <b>new</b> invite and try again. Each code only works once.</p><p>If you're in the same house, check that both computers are on the same wifi. If you're in different houses, some home internet won't allow it.</p>" + closeBtn("OK"), () => { if (!S) openTitle(); });
const codeBox = code => (setTimeout(() => { if (el("mycode")) el("mycode").value = code; }), '<textarea class="code" id="mycode" readonly rows="3"></textarea>' + btn("📋 Copy", copyCode));
function copyCode() { const e = el("mycode"); e.focus(); e.select(); const old = () => { document.execCommand("copy"); }; if (navigator.clipboard) navigator.clipboard.writeText(e.value).catch(old); else old(); toast("📋 Copied! Now send it to your friend."); }
function openTogether() {
  if (linked && pal) return palPanel(); if (meet && meet.code) return codePage(); if (invite && pc) return invitePage();
  panel("<h2>👫 Play together</h2><p>A friend can visit your farm from another computer! You farm, fish and explore the mines together, and share the same money. You each have your own backpack and your own swords.</p><p>You'll get a secret <b>8-digit code</b>. <b>Only share it with somebody you know in real life.</b></p>" + btn("🔑 Get a code", () => askFirst(getCode, openTogether)) + btn("Use long codes", () => makeInvite(false), "alt") + closeBtn("Not now") + "<p><small>Long codes only work when you're both on the same wifi, but they don't need any help from the internet.</small></p>");
}
// Shown once, before the first time this computer goes looking for another one
function askFirst(yes, no) {
  let ok = false; try { ok = !!localStorage.getItem("honeybrook-online"); } catch (e) { /* storage is switched off */ } if (ok) return yes();
  panel("<h2>🌍 Ask a grown-up first</h2><p>To find your friend's computer, the game gets help from two free services on the internet, called PeerJS and Google STUN. They can see this computer's <b>internet address</b>, and so can your friend's computer.</p><p>They <b>don't</b> get your name or anything about your farm. That goes straight to your friend.</p><p>Lots of online games work this way, but <b>check with a grown-up</b> before you do it.</p>" + btn("A grown-up said yes", () => { try { localStorage.setItem("honeybrook-online", "1"); } catch (e) { /* storage is switched off */ } yes(); }) + btn("Go back", no, "alt"));
}

// ================= The 8-digit code =================
// A public meeting place passes one hello each way, so the two computers can find each other. After that they talk directly
const MEET_URL = "wss://0.peerjs.com/peerjs?key=peerjs&version=1.5.4", meetName = code => "honeybrook-farm-" + code, prettyCode = c => c.slice(0, 4) + " " + c.slice(4);
let meet = null, knocking = null;
const newCode = () => { const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= 42e8); return String(a[0] % 1e8).padStart(8, "0"); };
function meetAt(name, code, hear2) {
  meetStop(); const M = meet = { code, token: newId() + newId(), tries: 0, open: false }; const dial = () => { if (meet !== M) return; let w; try { w = M.ws = new WebSocket(MEET_URL + "&id=" + name + "&token=" + M.token); } catch (e) { return hear2("LOST"); }
    w.onmessage = e => { if (meet !== M) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.type === "OPEN") { M.open = true; M.tries = 0; } hear2(m.type, m); };
    w.onclose = () => { if (meet !== M) return; if (M.tries++ > 4) return hear2("LOST"); setTimeout(dial, 1500); }; };
  M.beat = setInterval(() => M.say({ type: "HEARTBEAT" }), 5000); M.say = o => { if (M.ws && M.ws.readyState === 1) M.ws.send(JSON.stringify(o)); }; dial(); return M;
}
function meetStop() { const M = meet; meet = null; if (!M) return; clearInterval(M.beat); try { M.ws.close(); } catch (e) { /* already closed */ } }
const letter = (type, dst, p, id) => ({ type, dst, payload: { sdp: { type: p.localDescription.type, sdp: p.localDescription.sdp }, type: "data", connectionId: id, label: id, reliable: true, serialization: "raw", browser: "chrome" } });
const sdpFrom = (m, type) => { const d = m.payload && m.payload.sdp; if (!d || d.type !== type || typeof d.sdp !== "string" || d.sdp.length > 20000) throw 1; return { type, sdp: d.sdp }; };
const noHelper = () => { meetStop(); hangUp(); panel("<h2>👫 Can't reach the meeting place</h2><p>The computer that helps farms find each other isn't answering. Check your internet, then try again in a minute.</p><p>If you're both on the same wifi, you can use <b>long codes</b> instead.</p>" + closeBtn("OK"), () => { if (!S) openTitle(); }); };
function getCode() {
  role = "host"; invite = null; const code = newCode(); panel("<h2>🔑 Getting your code…</h2>"); let busy = null;
  meetAt(meetName(code), code, async (type, m) => {
    if (type === "OPEN") { if (panelOpen && /Getting your code/.test(el("panel").textContent)) codePage(); } else if (type === "ID-TAKEN") getCode(); else if (type === "LOST") { if (panelOpen && (el("bigcode") || /Getting your code/.test(el("panel").textContent))) noHelper(); else { meetStop(); hangUp(); toast("🔑 Your code has stopped working. Press T to get a new one."); } }
    else if (type === "OFFER" && !linked && !knocking && !busy) {
      const me2 = busy = {}, M = meet; try { const p = newLine(true); p.ondatachannel = e => plug(e.channel); await p.setRemoteDescription(sdpFrom(m, "offer")); await p.setLocalDescription(await p.createAnswer()); await gathered(p); if (meet !== M || pc !== p) return; M.say(letter("ANSWER", m.src, p, m.payload.connectionId)); setTimeout(() => { if (pc === p && !linked && !knocking) hangUp(true); }, 20000); } catch (e) { hangUp(true); } finally { if (busy === me2) busy = null; }
    }
  });
}
function codePage() {
  panel("<h2>🔑 Your secret code</h2><p id='bigcode'></p><p>Tell your friend these 8 numbers. They open Honeybrook Farm, press <b>Visit a friend's farm</b>, and type them in.</p><p>When they knock, you choose if they can come in. <b>Only share your code with somebody you know in real life.</b></p>" + btn("Carry on playing", closePanel) + btn("Stop inviting", () => { meetStop(); hangUp(); closePanel(); }, "alt") + "<p><small>Your code works until your friend comes in, or until you stop inviting. Press <b>T</b> to see it again.</small></p>"); el("bigcode").textContent = prettyCode(meet.code);
}
// Somebody typed in your code. You decide!
function knock() {
  const k = knocking = { wire }, ask = () => { if (knocking !== k) return; if (wire !== k.wire || !wire || wire.readyState !== "open") { knocking = null; return; } if (panelOpen && !el("bigcode")) return setTimeout(ask, 400);
    const no = () => { if (knocking !== k) return; knocking = null; send({ no: 1 }); setTimeout(() => { if (!linked) hangUp(true); }, 300); }; playTone(0, 0.09, 300, 200, 0.2); playTone(0.18, 0.09, 300, 200, 0.2);
    panel("<h2>🚪 Knock knock!</h2><p><b>" + safe(pal.name) + "</b> wants to visit your farm. Is it your friend?</p>" + btn("Let them in!", () => { if (knocking !== k) return; knocking = null; onClose = null; meetStop(); letIn(); }) + btn("No thanks", closePanel, "alt"), no); };
  ask();
}
function visitWith(code) {
  role = "guest"; const M = meetAt("honeybrook-visitor-" + newId() + newId(), "", async (type, m) => {
    if (type === "OPEN" && !M.asked) { M.asked = true; try { const p = newLine(true); plug(p.createDataChannel("farm")); await p.setLocalDescription(await p.createOffer()); await gathered(p); if (meet !== M || pc !== p) return; M.say(letter("OFFER", meetName(code), p, "farm_" + newId())); setTimeout(() => { if (pc === p && !pal && !linked) { meetStop(); hangUp(); noLuck(); } }, 25000); } catch (e) { meetStop(); hangUp(); noLuck(); } }
    else if (type === "ANSWER" && pc) { try { await pc.setRemoteDescription(sdpFrom(m, "answer")); } catch (e) { meetStop(); hangUp(); noLuck(); } }
    else if (type === "EXPIRE" && !pal) { meetStop(); hangUp(); panel("<h2>🔑 Nobody's there</h2><p>No farm is using that code right now. Check the numbers with your friend. Is their game still open?</p>" + btn("Try again", openVisit)); } else if (type === "LOST" && !pal) noHelper();
  });
  panel("<h2>👫 Looking for the farm…</h2><p>This can take a few seconds.</p>" + btn("Stop", () => { meetStop(); hangUp(); openTitle(); }, "alt"));
}

// ================= Long codes, for the same wifi =================
async function makeInvite(far) {
  role = "host"; panel("<h2>👫 Making your code…</h2>"); try { const p = newLine(far); plug(p.createDataChannel("farm")); await p.setLocalDescription(await p.createOffer()); await gathered(p); if (pc !== p) return; invite = packCode(p.localDescription.sdp, far); invitePage(); } catch (e) { hangUp(); invite = null; noLuck(); }
}
function invitePage(err) {
  panel("<h2>👫 Invite a friend</h2><p><b>1.</b> Send this secret code to your friend:</p>" + codeBox(invite) + "<p><b>2.</b> On the same wifi, they open Honeybrook Farm, press <b>Visit a friend's farm</b>, and paste it in. Then they send a code <b>back to you</b>.</p><p><b>3.</b> Paste their code here:</p>" + '<textarea class="code" id="theircode" rows="3" placeholder="Paste the reply code"></textarea>' + (err ? "<p>❌ That isn't a reply code. Copy all of it and try again.</p>" : "") + btn("Connect!", async () => { const v = el("theircode").value; try { const a = openCode(v, "answer"); if (v.replace(/\s/g, "") === invite) throw 1; await pc.setRemoteDescription(a.sdp); panel("<h2>👫 Connecting…</h2><p>This can take a few seconds.</p>"); giveUp(pc); } catch (e) { invitePage(true); } }) + btn("Stop inviting", () => { invite = null; hangUp(); closePanel(); }, "alt") + "<p><small>You can close this box and carry on playing. Press <b>T</b> to get back to it.</small></p>");
}
function giveUp(p) { setTimeout(() => { if (pc === p && !linked) { invite = null; hangUp(); noLuck(); } }, 25000); }
const TOPS = ["#e85a4a", "#6ab84a", "#ffb01f", "#8a5ac0", "#f08aa0", "#3a86c8"], HAIRS = ["#2b1d1a", "#6a3a1a", "#c87a30", "#ffcf5a", "#c8402a", "#5a7ae0", "#e070c0"], SKINS = ["#fae0c0", "#f0c090", "#c88a5a", "#8a5a3c", "#5a3a28"];
function openVisit() {
  if (!visitor) { const s = loadSave(); visitor = freshSave(); if (s) ["name", "look", "pet", "petName"].forEach(k => visitor[k] = s[k]); else { visitor.name = "Visitor"; visitor.look.top = pick(TOPS); } }
  const keep = () => { visitor.name = el("in-vname").value.trim().slice(0, 14) || "Visitor"; };
  panel('<h2>👫 Visit a friend\'s farm</h2><div class="who"><canvas id="face" width="156" height="204"></canvas><div>Name <input type="text" id="in-vname" maxlength="14" value="' + safe(visitor.name) + '"><p>' + btn("🎲 Change my look", () => { keep(); Object.assign(visitor.look = { ...visitor.look }, { top: pick(TOPS), hair: pick(HAIRS), skin: pick(SKINS), style: pick(["short", "long", "bun", "pigtails", "curly", "wild"]), hat: Math.random() < 0.6 }); openVisit(); }, "alt") + "</p></div></div><p>Your friend opens their farm, presses <b>T</b>, and gets a secret code. Type the 8 numbers here:</p><p><b>Only use a code from somebody you know in real life.</b></p>" + '<textarea class="code digits" id="theircode" rows="1" placeholder="1234 5678"></textarea><p id="verr"></p>' + btn("Next ▶", () => { keep(); const digits = el("theircode").value.replace(/[\s-]/g, ""); if (/^\d{8}$/.test(digits)) return askFirst(() => visitWith(digits), openVisit); let o; try { o = openCode(el("theircode").value, "offer"); } catch (e) { el("verr").textContent = "That isn't an invite code. It should be 8 numbers."; return; } if (o.far) askFirst(() => replyTo(o), openVisit); else replyTo(o); }) + btn("Back", openTitle, "alt"));
  bigFace(el("face"), { ...visitor.look, legs: "#4a5a8a" });
}
async function replyTo(o) {
  role = "guest"; panel("<h2>👫 Making your code…</h2>"); try { const p = newLine(o.far); p.ondatachannel = e => plug(e.channel); await p.setRemoteDescription(o.sdp); await p.setLocalDescription(await p.createAnswer()); await gathered(p); if (pc !== p) return; panel("<h2>👫 Nearly there!</h2><p>Send this code <b>back</b> to your friend. When they paste it in, you'll pop up on their farm.</p>" + codeBox(packCode(p.localDescription.sdp, o.far)) + "<p>Keep this page open. Waiting for your friend…</p>" + btn("Stop", () => { hangUp(); openTitle(); }, "alt")); } catch (e) { hangUp(); noLuck(); }
}

// ================= Hello and goodbye =================
function readVisits() { try { return JSON.parse(localStorage.getItem(VISITS)) || {}; } catch (e) { return {}; } }
// A visitor's own save is never touched. What they carry on a friend's farm is kept separately, for next time
function visitStore() { if (!S || !S.farmId) return; try { const all = readVisits(), o = {}; MINE.forEach(k => { if (S[k] !== undefined) o[k] = S[k]; }); delete all[S.farmId]; all[S.farmId] = o; Object.keys(all).slice(0, -5).forEach(k => delete all[k]); localStorage.setItem(VISITS, JSON.stringify(all)); } catch (e) { /* storage is full or switched off */ } }
function gotHello(h) {
  if (linked) return;
  if (h.v !== GAME_VERSION) { send({ old: 1 }); setTimeout(() => { invite = null; hangUp(); wrongVersion(); }, 300); return; }
  pal = { name: String(h.name || "Friend").slice(0, 14), look: h.look && typeof h.look === "object" ? h.look : freshSave().look, pet: h.pet === "cat" ? "cat" : "dog", petName: h.petName, x: 0, y: 0, tx: 0, ty: 0, dir: 0, walk: 0, act: 0, place: "?", uid: null, hp: 1, safe: 0, held: null, says: null };
  if (role !== "host") { if (meet) { meetStop(); panel("<h2>🚪 Knock knock!</h2><p>You found <b>" + safe(pal.name) + "</b>'s farm! Waiting for them to let you in…</p>" + btn("Stop", () => { hangUp(); openTitle(); }, "alt")); } return; }
  if (meet) knock(); else letIn();
}
function letIn() {
  if (!pal || linked) return; invite = null; if (!S.farmId) S.farmId = newId(); linked = true; const o = {}; for (const k of Object.keys(S)) if (!MINE.has(k)) o[k] = S[k]; const text = ser(o); o.objs = null; farSync = makeSync(farmRead, farmWrite, "farm"); coinsWas = S.coins; send({ start: JSON.parse(text) }); startBeat();
  onClose = null; closePanel(); store(); playJingle(); toast("👫 <b>" + safe(pal.name) + "</b> is here! Press <b>T</b> to wave or give presents."); if (cave && place === "cave") cave.uid = cave.uid || newId();
}
const wrongVersion = () => panel("<h2>👫 Different versions</h2><p>One of you has an older copy of the game. <b>Both</b> of you, reload the page, then try again.</p>" + closeBtn("OK"), () => { if (!S) openTitle(); });
function gotStart(s) {
  if (role !== "guest" || !pal || linked) return; const own = freshSave(), kept = readVisits()[s.farmId], o = {}; MINE.forEach(k => { if (own[k] !== undefined) o[k] = own[k]; }); if (kept) Object.assign(o, kept); ["name", "look", "pet", "petName"].forEach(k => o[k] = visitor[k]);
  const first = !kept; o.x = 12.5; o.y = 10; linked = true; S = Object.assign(freshSave(), s, o); S.coins = coinsWas = num(s.coins); farSync = makeSync(farmRead, farmWrite, "farm"); start(S); unstick(); startBeat(); playJingle();
  panel("<h2>👫 Welcome to " + safe(pal.name) + "'s farm!</h2><p>" + (first ? "You've got your own backpack, with some seeds and buns to start you off. Boaz will give you your own sword, too." : "Your backpack is just how you left it last time.") + "</p><p>🪙 You <b>share</b> the farm's money.<br>🌙 The day ends when you've <b>both</b> gone to bed.<br>👋 Press <b>T</b> to wave or give presents.</p><p>Your own farm is safe. It's waiting for you at home.</p>" + closeBtn("Let's play!"));
}
function startBeat() { clearInterval(beat); let n = 0; beat = setInterval(() => { if (!linked || !S) return; tellMe(); if (cave && cave.uid && palHere() && !mirror()) tellFoes(); if (++n % 3 === 0) flushAll(); if (n % 50 === 0) store(); }, 100); }
function lostPal() {
  const name = pal ? safe(pal.name) : "Your friend", guest = role === "guest"; if (guest) { visitStore(); hangUp(); S = null; place = "valley"; cave = null; home = null; riding = null; fishing = null; placing = null; hunt = null; land = null; el("hud").hidden = true; onClose = null; panelOpen = false; panel("<h2>👫 The visit is over</h2><p>You're not connected to " + name + "'s farm any more. Your backpack is safe for next time.</p>" + btn("OK", openTitle)); }
  else { const bed = myBed; hangUp(); if (cave && !cave.uid) enterCave(cave.floor, cave.kind); if (bed) { onClose = null; closePanel(); } toast("👫 <b>" + name + "</b> has gone home."); store(); }
}
function sayBye() { flushAll(); send({ bye: 1 }); setTimeout(() => { if (linked) lostPal(); }, 150); }

// ================= Where we both are =================
const roomNow = () => place === "home" && home ? home.id + (home.big || "") : "";
function tellMe() {
  if (wire && wire.bufferedAmount > 200000) return; const h = S.inv[sel - 5], r = v => Math.round(v * 100) / 100;
  send({ me: { x: r(me.x), y: r(me.y), d: me.dir, w: me.walk > 0 ? 1 : 0, a: r(Math.max(0, me.act)), p: place, room: roomNow(), uid: place === "cave" ? cave.uid || null : null, kind: cave ? cave.kind : "", f: cave ? cave.floor : 0, hp: hpNow(), h: h ? h.id : null, tool: sel < 5 && (me.act > 0 || fishing) ? held().tool : null, ride: riding ? rideFace : 0, pt: [r(pet.x), r(pet.y), pet.face], b: S.boazAlong ? 1 : 0, k: kitOn("armour") ? 1 : 0, ...(role === "host" ? { t: r(S.time) } : {}) } });
}
function gotMe(m) {
  const far = pal.place !== m.p || pal.room !== m.room || Math.hypot(num(m.x) - pal.x, num(m.y) - pal.y) > 3; pal.tx = num(m.x); pal.ty = num(m.y); if (far) { pal.x = pal.tx; pal.y = pal.ty; } pal.dir = [0, 1, 2, 3].includes(m.d) ? m.d : 0; pal.moving = !!m.w; pal.kit = !!m.k; if (num(m.a) > pal.act + 0.05) pal.act = Math.min(0.3, m.a); pal.place = String(m.p); pal.room = String(m.room); pal.kind = String(m.kind); pal.floor = num(m.f); pal.hp = num(m.hp, 1); pal.held = Object.hasOwn(ITEMS, m.h) ? m.h : null; pal.tool = ["hoe", "can", "axe", "pick", "rod"].includes(m.tool) ? m.tool : null; pal.ride = num(m.ride); pal.pt = Array.isArray(m.pt) ? m.pt.map(v => num(v)) : null;
  const was = pal.uid; pal.uid = typeof m.uid === "string" ? m.uid : null; if (role === "guest" && Number.isFinite(m.t)) S.time = m.t;
  // Both of you opened the same floor at the same moment: the visitor moves over to the farm owner's one
  if (role === "guest" && place === "cave" && cave.uid && pal.uid && pal.uid !== was && pal.uid !== cave.uid && sameFloor()) askFloor();
}
const sameFloor = () => pal && linked && pal.place === "cave" && cave && pal.kind === cave.kind && pal.floor === cave.floor && !["hollow", "temple"].includes(cave.kind);
const palHere = () => !!(linked && pal && place === "cave" && cave && cave.uid && pal.uid === cave.uid);
const palSeen = () => linked && pal && pal.place === place && (place === "valley" ? zoneAt(pal.x, pal.y) === zone : place === "home" ? pal.room === roomNow() : palHere());
// The first one into a floor looks after its monsters. The other one is a mirror
function mirror() { if (!cave || !cave.mirror) return false; if (!palHere()) { if (cave.uid) cave.mirror = false; return !!cave.mirror; } return true; }

// ================= In the mines together =================
const CAVE_READ = () => { const m = new Map(); if (cave) for (const k in cave.objs) m.set(k, ser(cave.objs[k])); return m; }, CAVE_WRITE = (k, v) => { if (!/^-?\d+,-?\d+$/.test(k)) return; if (v === undefined) delete cave.objs[k]; else { cave.objs[k] = merge(cave.objs[k], v); if (v.k === "ladder") cave.ladder = true; } };
function newCaveSync() { caveSync = makeSync(CAVE_READ, CAVE_WRITE, "dig"); caveSync.id = cave.uid; }
function joinFloor() { caveSync = null; if (cave.kind === "bramble" && S.boazAlong) boazJoins(); if (!linked || ["hollow", "temple"].includes(cave.kind)) { cave.uid = null; return; } if (sameFloor() && pal.uid) askFloor(); else cave.uid = newId(); }
function askFloor() { cave.uid = null; cave.mirror = true; cave.foes = []; cave.shots = []; fade = 1; send({ ask: pal.uid }); }
function giveFloor(uid) { if (!cave || cave.uid !== uid || place !== "cave") return send({ nofloor: 1 }); const C = cave; send({ floor: { uid, kind: C.kind, floor: C.floor, w: C.w, h: C.h, open: [...C.open], theme: C.theme, torches: C.torches, sx: C.sx, sy: C.sy, ladder: C.ladder, broken: C.broken, objs: C.objs } }); newCaveSync(); }
function gotFloor(f) {
  if (!cave || place !== "cave" || cave.uid || f.kind !== cave.kind || f.floor !== cave.floor || !THEMES[f.theme] || !(f.w < 80 && f.h < 80)) return; const mineToo = cave.helper;
  cave = { kind: f.kind, floor: f.floor, w: f.w, h: f.h, objs: f.objs, foes: [], open: new Set(f.open), theme: f.theme, torches: f.torches, land: null, broken: num(f.broken), ladder: !!f.ladder, nums: [], bombs: [], shots: [], sx: f.sx, sy: f.sy, uid: f.uid, mirror: true }; cave.land = mineLand(cave); me.x = cave.sx + 0.5; me.y = cave.sy + 1.6; me.safe = 1.5; pal.uid = f.uid; newCaveSync(); if (mineToo) send({ boaz: 1 }); toast("👫 You've caught up with <b>" + safe(pal.name) + "</b>!");
}
let foeN = 1; const two = (k, v) => typeof v === "number" ? Math.round(v * 100) / 100 : v;
function tellFoes() { if (wire && wire.bufferedAmount > 200000) return; cave.foes.forEach(g => g.nid = g.nid || foeN++); send({ foes: JSON.parse(JSON.stringify({ id: cave.uid, L: cave.foes, shots: cave.shots || [], h: cave.helper || null }, two)) }); }
function gotFoes(m) {
  if (!cave || cave.uid !== m.id || !mirror()) return; const old = new Map(cave.foes.map(g => [g.nid, g]));
  cave.foes = m.L.filter(g => (g.boss ? BOSSES[g.boss] : FOES[g.id]) && Number.isFinite(g.x) && Number.isFinite(g.y) && g.max > 0).map(g => { const o = old.get(g.nid); if (!o) return Object.assign(g, { tx: g.x, ty: g.y }); const { x, y } = o, hurt = o.hurt; for (const k of Object.keys(o)) delete o[k]; return Object.assign(o, g, { x, y, tx: g.x, ty: g.y, hurt: Math.max(num(hurt), num(g.hurt)) }); });
  cave.shots = m.shots.filter(s => Number.isFinite(s.x) && Number.isFinite(s.vx)); if (m.h) { const o = cave.helper; cave.helper = Object.assign(o || {}, m.h, { tx: m.h.x, ty: m.h.y }, o ? { x: o.x, y: o.y } : {}); } else cave.helper = null;
}
function mirrorTick(dt) { const go = g => { if (g.tx === undefined) return; const far = Math.hypot(g.tx - g.x, g.ty - g.y) > 2.5, v = far ? 1 : Math.min(1, dt * 12); g.x += (g.tx - g.x) * v; g.y += (g.ty - g.y) * v; }; cave.foes.forEach(g => { go(g); g.hurt = Math.max(0, num(g.hurt) - dt); }); if (cave.helper) go(cave.helper); }
// Monsters go for whoever is closest
const palTarget = () => palHere() && pal.hp > 0;
const aim = g => palTarget() && Math.hypot(pal.x - g.x, pal.y - g.y) < Math.hypot(me.x - g.x, me.y - g.y) ? pal : me;
function hurt(who, n, dx, dy) { if (who === me) return hurtMe(n, dx, dy); if (pal.safe > 0) return; pal.safe = 0.9; send({ hurt: [n, dx, dy] }); }
function stomp(g) { [me, pal].forEach(p => { if (!p || p === pal && !palTarget()) return; const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy) || 1; if (d < 2.7) hurt(p, g.dmg * 1.5, dx / d, dy / d); }); }
function sendHit(g, n, dx, dy, big) { n = Math.max(1, Math.round(n)); g.hurt = 0.22; playTone(0, 0.08, big ? 500 : 300, 120, 0.16); floatNum(g.x, g.y - (g.boss ? 2.6 : 0.9), n + (big ? "!" : ""), big ? "#ffd63a" : "#ffffff"); send({ hit: [g.nid, n, dx, dy, !!big, swordNow()] }); }
function gotHit([nid, n, dx, dy, big, blade]) { if (!palHere() || mirror()) return; const g = cave.foes.find(o => o.nid === nid); if (!g) return; byPal = true; try { hitFoe(g, Math.min(5000, num(n)), num(dx), num(dy), !!big); if (cave && SWORDS[blade]) bladeExtra(g, blade, bladeDmg(blade)); } finally { byPal = false; } }
function palKill(g) { cave.foes = cave.foes.filter(o => o !== g); playPoof(); if (!g.boss) bits({ x: g.x - 0.5, y: g.y - 0.8 }, FOES[g.id].k); send({ kill: JSON.parse(JSON.stringify({ ...g, by: undefined }, two)) }); }
function gotKill(g) { if (!cave || place !== "cave" || !(g.boss ? BOSSES[g.boss] : FOES[g.id])) return; const o = cave.foes.find(o => o.nid === g.nid) || g; o.by = "me"; if (!g.boss && swordNow() === MOONLIT) heal(5); endFoe(o); }
function gotBoss([kind, first]) { if (!BOSSES[kind]) return; if (cave) cave.foes = []; give("starbar", 2, true); give("tmap", 1, true); if (first && ITEMS["trophy_" + kind]) give("trophy_" + kind, 1, true); playJingle(); toast("👑 You and <b>" + safe(pal.name) + "</b> beat <b>" + BOSSES[kind][0] + "</b>! You get 2 Star Bars and a Treasure Map too."); }

// ================= Messages =================
function gotMessage(raw) {
  // Farm changes are cleaned as they're used, everything else is cleaned here
  if (raw.farm) { if (linked && S && farSync) farmTake(raw.farm); return; } if (raw.dig) { if (caveSync && palHere() && raw.dig.id === cave.uid) { caveSync.take(raw.dig); unstickCave(); } return; }
  const m = clean(raw); if (m.hello) return gotHello(m.hello); if (m.old) { invite = null; hangUp(); return wrongVersion(); } if (m.no && role === "guest" && !linked) { hangUp(); return panel("<h2>🚪 Not just now</h2><p>They can't have a visitor at the moment. Try again later.</p>" + closeBtn("OK"), openTitle); } if (m.start) return gotStart(m.start); if (!linked || !S || !pal) return;
  if (m.me) return gotMe(m.me); if (m.foes) return gotFoes(m.foes); if (m.coins) { S.coins += num(m.coins); coinsWas += num(m.coins); return; }
  if (m.ask) return giveFloor(m.ask); if (m.floor) return gotFloor(m.floor); if (m.nofloor) { pal.uid = null; pal.place = "?"; if (cave && place === "cave" && !cave.uid) enterCave(cave.floor, cave.kind); return; }
  if (m.hit) return gotHit(m.hit); if (m.hurt) { if (palHere()) hurtMe(Math.min(200, num(m.hurt[0])), num(m.hurt[1]), num(m.hurt[2])); return; } if (m.kill) return gotKill(m.kill); if (m.boss) return gotBoss(m.boss);
  if (m.foe) { if (palHere() && !mirror() && FOES[m.foe] && cave.foes.length < 40) addFoe(m.foe, 1); return; } if (m.boaz) { if (palHere() && !mirror() && cave.kind === "bramble") boazJoins(); return; }
  if (m.boom) { if (palHere()) { cave.flash = { x: num(m.boom[0]), y: num(m.boom[1]), r: Math.min(5, num(m.boom[2])), life: 0.25 }; playNoise(0, 0.5, 500, 50, 0.5); } return; }
  if (m.scythe) { if (palHere() && !blades()[SCYTHE]) { getSword(SCYTHE); S.hp = null; playJingle(); store(); toast("🔥 <b>" + safe(pal.name) + "</b> found the <b>Fire Scythe</b>, and there were two! You get one as well."); } return; }
  if (m.wave) { if (WAVES[m.wave]) { pal.says = { k: WAVES[m.wave][0], life: 3 }; sfx.pop(); if (!palSeen()) toast(WAVES[m.wave][0] + " <b>" + safe(pal.name) + "</b> " + WAVES[m.wave][1]); } return; }
  if (m.gift) { const [id, n] = m.gift, I = Object.hasOwn(ITEMS, id) && ITEMS[id]; if (I && canGift(id) && n > 0 && n <= 999) { give(id, Math.floor(n)); playJingle(); toast("🎁 <b>" + safe(pal.name) + "</b> gave you " + I.icon + " " + I.name + " ×" + Math.floor(n) + "!"); } return; }
  if (m.bed !== undefined) { palBed = !!m.bed; if (palBed) { if (myBed) { if (role === "host") nightTogether(); } else toast("🌙 <b>" + safe(pal.name) + "</b> has gone to bed. The new day starts when you do too."); } return; } if (m.morning) return palMorning(!!m.morning.late); if (m.bye) return lostPal();
}
function unstickCave() { if (blocked(me.x, me.y)) unstick(); }

// ================= Going to bed =================
function goBedTogether() { myBed = true; send({ bed: 1 }); if (palBed && role === "host") return nightTogether(); panel("<h2>🌙 Tucked up in bed</h2><p>" + (palBed ? "Good night!" : "Waiting for <b>" + safe(pal.name) + "</b> to go to bed too…") + "</p>" + btn("Get up again", closePanel, "alt"), () => { if (myBed) { myBed = false; send({ bed: 0 }); } }); }
function nightTogether(late) { myBed = palBed = false; onClose = null; closePanel(); flushAll(); sleep(late, true); flushAll(); send({ morning: { late: late ? 1 : 0 } }); }
function palMorning(late) {
  if (role !== "guest") return; myBed = palBed = false; onClose = null; closePanel(); fishing = null; riding = null; hunt = null; el("hunt").hidden = true; if (place === "cave") leaveCave();
  S.talked = {}; S.gifted = {}; S.petted = false; S.buff = null; S.hp = null; S.luck = Math.random() < 0.12 ? 2 : Math.random() < 0.3 ? 1 : 0; S.energy = late ? S.max * 0.7 : S.max; if (showDay()) S.showDone = false; S.x = 12.5; S.y = 10; S.time = 360; placeFolk(); placeAnimals(); wakeUp(); me.x -= 0.8; store(); drawBar(); fade = 1;
  panel("<h2>" + SEASON_ICON[S.season] + " " + SEASONS[S.season] + ", day " + S.day + "</h2><p>" + (late ? "😴 You both stayed up too late, so you're a bit sleepy." : "Good morning! You both slept well.") + "</p>" + (S.rain ? "<p>" + (S.season < 3 ? "🌧️ It's raining, so the plants are already watered!" : "🌨️ It's snowing!") + "</p>" : "") + (showDay() ? "<p>🏆 <b>It's Harvest Show day!</b></p>" : "") + "<p>Anything in the selling crate has been sold. You share 🪙 " + S.coins.toLocaleString() + ".</p>" + closeBtn("Good morning!"));
}

// ================= Waving and presents =================
const WAVES = { hi: ["👋", "waves at you!"], love: ["💗", "sends you a heart!"], ha: ["😂", "is laughing!"], help: ["❗", "needs help!"], well: ["🎉", "says well done!"] }, canGift = id => !ITEMS[id].weapon && !ITEMS[id].keep;
let mySays = null; function wave(k) { mySays = { k: WAVES[k][0], life: 3 }; send({ wave: k }); sfx.pop(); }
const whereIsPal = () => pal.place === "cave" ? (CAVES[pal.kind] ? CAVES[pal.kind].name : "underground") + (pal.kind === "temple" ? "" : ", floor " + pal.floor) : pal.place === "home" ? "inside" : pal.place === "valley" ? ZONES[zoneAt(pal.x, pal.y)].name.replace("@'s", "the").replace("@", "the") : "on the way";
function palPanel() {
  const h = S.inv[sel - 5], gift = h && canGift(h.id), hand = n => () => { if (!take(h.id, n)) return; send({ gift: [h.id, n] }); sfx.pop(); store(); drawBar(); toast("🎁 You gave it to " + safe(pal.name) + "!"); closePanel(); };
  panel("<h2>👫 " + safe(pal.name) + "</h2><p>" + safe(pal.name) + " is here: <b>" + whereIsPal() + "</b></p><h3>Say something</h3>" + Object.keys(WAVES).map(k => btn(WAVES[k][0], () => { closePanel(); wave(k); }, "alt")).join("") + "<h3>Give a present</h3>" + (gift ? row(ITEMS[h.id].icon, ITEMS[h.id].name, "You've got " + h.n, btn("Give 1", hand(1)) + (h.n > 1 ? btn("Give all", hand(h.n), "alt") : "")) : "<p>Hold something from your backpack first, then press T.</p>") + "<h3>Finished?</h3>" + btn(role === "guest" ? "🏡 Go home" : "Say goodbye to " + safe(pal.name), sayBye, "alt") + closeBtn("Keep playing"));
}
addEventListener("keydown", e => { if (!S || panelOpen || e.repeat || e.ctrlKey || e.metaKey || e.altKey || ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return; if (e.code === "KeyT") openTogether(); });
addEventListener("pagehide", () => { if (linked) { if (role === "guest") visitStore(); send({ bye: 1 }); } });

// ================= Every frame =================
function palTick(dt) {
  if (!linked || !S || !pal) return; const v = Math.min(1, dt * 12); pal.x += (pal.tx - pal.x) * v; pal.y += (pal.ty - pal.y) * v; pal.walk = pal.moving ? pal.walk + dt : 0; pal.act = Math.max(0, pal.act - dt); pal.safe = Math.max(0, pal.safe - dt); if (pal.says && (pal.says.life -= dt) <= 0) pal.says = null; if (mySays && (mySays.life -= dt) <= 0) mySays = null;
  if (myBed && role === "host" && panelOpen) { S.time += dt * 1.8; if (S.time >= 1440) nightTogether(true); }
}
function drawPal(x, add) {
  if (mySays) add(1e6, () => symbol(x, mySays.k, me.x * T, me.y * T - 118 + Math.sin(t * 5) * 3, 30)); if (place === "cave" && cave.open) drawBoaz(x, add); if (!palSeen()) return;
  add(pal.y * T, () => {
    if (pal.ride) animal(x, "horse", pal.x * T, pal.y * T, pal.ride, pal.walk, t); const a = pal.act / 0.3; person(x, pal.x * T - pal.ride * 6, pal.y * T - (pal.ride ? 33 : 0), pal.dir, pal.ride ? 0 : pal.walk, { legs: "#6a4a7a", ...pal.look, ...(pal.kit ? { top: "#8a5c34", legs: "#5a4634" } : {}) }, a);
    if (pal.held && ITEMS[pal.held].weapon && pal.act > 0) drawSwing(x, pal.held, a, pal); else if (pal.held && !pal.act && !pal.tool) symbol(x, ITEMS[pal.held].icon, pal.x * T, pal.y * T - 106, 24);
    if (pal.tool) { const s = pal.dir === 1 ? -1 : 1; x.save(); x.translate(snap(pal.x * T + s * 27), snap(pal.y * T - 69 + (1 - a) * 24)); x.scale(s, 1); x.drawImage(toolArt(pal.tool), -24, -24, 48, 48); x.restore(); }
  });
  add(1e6, () => { label(x, pal.name, pal.x * T, pal.y * T + 33, "#fbe3ae", "#4a2f27"); if (pal.says) symbol(x, pal.says.k, pal.x * T, pal.y * T - 124 + Math.sin(t * 5) * 3, 30); });
  if (pal.pt && place !== "cave") add(pal.pt[1] * T, () => animal(x, pal.pet, pal.pt[0] * T, pal.pt[1] * T, pal.pt[2] < 0 ? -1 : 1, pal.moving ? pal.walk : 0, t));
}
