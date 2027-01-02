// The Game Academy: what it remembers, and how you get paid.
// Every game keeps its own save in this browser. When you come back, the academy reads those saves
// (it never changes them) and pays you for each goal you have reached. Each goal only pays once.

const SAVE = "academy-save", QUICK = "academy-quick";
const fresh = () => ({ made: 0, name: "", look: { skin: 1, hair: 1, hs: 0, eye: 0, face: 0, size: 1, top: 5, legs: 0, beard: 0 }, wear: { outfit: "shirt", hat: "none", cape: "none", hold: "none", dye: "none", pet: "none", trail: "none" }, own: {}, coins: 0, earned: 0, paid: {}, built: {}, quick: {}, at: null, music: true, told: {} });
const readJson = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
function loadSave() {
  const f = fresh(), q = readJson(SAVE) || {};
  return { ...f, ...q, look: { ...f.look, ...q.look }, wear: { ...f.wear, ...q.wear } };
}
let S = loadSave();
function keep() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { /* storage is switched off */ } }

// The two quickest games have no save of their own, so they count your wins in "academy-quick"
DEEDS.guess = { save: QUICK, each: ["guess", 15], goals: [["Guess the number", 40, s => s.guess >= 1], ["Guess it in 7 tries or fewer", 60, s => s.guessBest > 0 && s.guessBest <= 7], ["Win 10 times", 120, s => s.guess >= 10]] };
DEEDS.rps = { save: QUICK, each: ["rps", 3], goals: [["Beat the computer once", 20, s => s.rps >= 1], ["Win 3 rounds in a row", 60, s => s.rpsRow >= 3], ["Win 20 rounds", 100, s => s.rps >= 20]] };

// Look at one goal: has it been reached?
function reached(id, i) {
  const d = DEEDS[id]; if (!d) return false;
  const end = d.goals[d.goals.length - 1]; // some games rub out their save when you win, so a win counts for every goal
  if (end[3] && (readJson(end[3]) || {}).won) return true;
  const [, , test, other] = d.goals[i], save = readJson(other || d.save);
  try { return !!save && !!test(save); } catch (e) { return false; }
}
const goalsOf = id => (DEEDS[id] ? DEEDS[id].goals : []).map(([text, coins], i) => ({ text, coins, done: !!S.paid[id + ":" + i] }));
const finished = id => { const g = goalsOf(id); return g.length > 0 && g[g.length - 1].done; };
const gamesFinished = () => Object.keys(GAMES).filter(finished).length;
const rankOf = n => RANKS.filter(r => n >= r[0]).pop()[1];
const isBuilt = s => s.cost === 0 || !!S.built[s.id];
const owns = (slot, item) => item[2] === 0 || !!S.own[slot + ":" + item[0]];

// Pay for everything new. Gives back a list like [{ id, text, coins }]
function payDay() {
  const list = [];
  for (const id in DEEDS) {
    if (!GAMES[id]) continue;
    const d = DEEDS[id];
    d.goals.forEach(([text, coins], i) => { const k = id + ":" + i; if (!S.paid[k] && reached(id, i)) { S.paid[k] = 1; list.push({ id, text, coins, last: i === d.goals.length - 1 }); } });
    if (d.each) {
      const wins = (readJson(d.save) || {})[d.each[0]] || 0, n = wins - (S.quick[id] || 0);
      if (n > 0) list.push({ id, text: n === 1 ? "1 win" : n + " wins", coins: n * d.each[1] });
      S.quick[id] = wins;
    }
  }
  const sum = list.reduce((a, b) => a + b.coins, 0);
  if (list.length) { S.coins += sum; S.earned += sum; keep(); }
  return list;
}
