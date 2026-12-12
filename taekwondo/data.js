// Taekwondo Journey: all the belts, moves and patterns. No drawing in here.

const KOREAN_NUM = ["", "Cho", "Ee", "Sam", "Sa", "O", "Yuk", "Chil", "Pal", "Gu"];
const ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"];
const COUNT = ["Hana", "Dul", "Set", "Net", "Dasot", "Yosot", "Ilgop", "Yodul", "Ahop", "Yol"];

// ---- Belts, from white all the way to 9th Dan ----
const BELTS = [
  { name: "White Belt", grade: "10th Kup", color: "#f4f4ee" },
  { name: "Yellow Tip", grade: "9th Kup", color: "#f4f4ee", tip: "#f2c230" },
  { name: "Yellow Belt", grade: "8th Kup", color: "#f2c230" },
  { name: "Blue Tip", grade: "7th Kup", color: "#f2c230", tip: "#2f62c8" },
  { name: "Blue Belt", grade: "6th Kup", color: "#2f62c8" },
  { name: "Red Tip", grade: "5th Kup", color: "#2f62c8", tip: "#d02a2a" },
  { name: "Double Red Tip", grade: "4th Kup", color: "#2f62c8", tip: "#d02a2a", tips: 2 },
  { name: "Red Belt", grade: "3rd Kup", color: "#d02a2a" },
  { name: "Black Tip", grade: "2nd Kup", color: "#d02a2a", tip: "#151515" },
  { name: "Double Black Tip", grade: "1st Kup", color: "#d02a2a", tip: "#151515", tips: 2 },
];
for (let d = 1; d <= 9; d++) {
  // Cho Dan Bo is half red and half black. The other provisional dans are black with a red stripe at the end.
  BELTS.push(d === 1
    ? { name: "Cho Dan Bo", grade: "Provisional 1st Dan", color: "#151515", half: "#d02a2a", bars: 0, dan: 1, prov: true }
    : { name: KOREAN_NUM[d] + " Dan Bo", grade: "Provisional " + ORD[d] + " Dan", color: "#151515", tip: "#d02a2a", bars: d - 1, dan: d, prov: true });
  BELTS.push({ name: ORD[d] + " Degree Black Belt", grade: ORD[d] + " Dan", color: "#151515", bars: d, dan: d });
}
function danTitle(d) {
  if (d >= 9) return "Saseong (Grand Master)";
  if (d >= 7) return "Sahyun (Master)";
  if (d >= 4) return "Sabum (Instructor)";
  return "Boosabum (Assistant Instructor)";
}

// ---- The keys for each kind of move ----
const KINDS = {
  J: { name: "Punch", korean: "Jirugi", key: "KeyJ", color: "#e0503a" },
  K: { name: "Block", korean: "Makgi", key: "KeyK", color: "#3a8ae0" },
  L: { name: "Strike", korean: "Taerigi", key: "KeyL", color: "#e0a030" },
  U: { name: "Thrust", korean: "Tulgi", key: "KeyU", color: "#a050d0" },
  I: { name: "Kick", korean: "Chagi", key: "KeyI", color: "#30a860" },
};

// ---- All the moves ----
// lv = the belt you learn it at (0 = white belt). kind = which key. tpl = how the body moves. st = stance.
const TECHS = {
  punch:        { lv: 0, kind: "J", tpl: "punchMid", st: "walk", name: "Middle Punch", korean: "Kaunde Ap Joomuk Jirugi" },
  lowblock:     { lv: 0, kind: "K", tpl: "lowBlock", st: "walk", name: "Low Block", korean: "Najunde Bakat Palmok Makgi" },
  frontkick:    { lv: 0, kind: "I", tpl: "frontKick", st: "walk", name: "Front Snap Kick", korean: "Apcha Busigi" },

  knifelow:     { lv: 1, kind: "K", tpl: "lowBlock", st: "walk", name: "Knife-hand Low Block", korean: "Sonkal Najunde Makgi" },
  innerblock:   { lv: 1, kind: "K", tpl: "innerBlock", st: "walk", name: "Inner Forearm Block", korean: "An Palmok Makgi" },
  risingkick:   { lv: 1, kind: "I", tpl: "frontHigh", st: "walk", name: "Front Rising Kick", korean: "Apcha Olligi" },

  lblock:       { lv: 2, kind: "K", tpl: "innerBlock", st: "L", name: "L-stance Inner Forearm Block", korean: "Niunja So An Palmok Makgi" },
  reversepunch: { lv: 2, kind: "J", tpl: "punchMid", st: "walk", name: "Reverse Punch", korean: "Bandae Jirugi" },
  sidekickhigh: { lv: 2, kind: "I", tpl: "sideHigh", st: "walk", name: "Side Rising Kick", korean: "Yobap Cha Olligi" },

  guardblock:   { lv: 3, kind: "K", tpl: "guardBlock", st: "L", name: "Knife-hand Guarding Block", korean: "Sonkal Daebi Makgi" },
  highpunch:    { lv: 3, kind: "J", tpl: "punchHigh", st: "walk", name: "High Punch", korean: "Nopunde Ap Joomuk Jirugi" },
  twinblock:    { lv: 3, kind: "K", tpl: "twinBlock", st: "L", name: "Twin Forearm Block", korean: "Sang Palmok Makgi" },
  risingblock:  { lv: 3, kind: "K", tpl: "risingBlock", st: "walk", name: "Rising Block", korean: "Chookyo Makgi" },
  knifestrike:  { lv: 3, kind: "L", tpl: "knifeOut", st: "sit", name: "Knife-hand Strike", korean: "Sonkal Yop Taerigi" },

  outerblock:   { lv: 4, kind: "K", tpl: "outerBlock", st: "walk", name: "Outer Forearm Block", korean: "Bakat Palmok Makgi" },
  fingertip:    { lv: 4, kind: "U", tpl: "punchMid", st: "walk", name: "Straight Fingertip Thrust", korean: "Sun Sonkut Tulgi" },
  backfist:     { lv: 4, kind: "L", tpl: "backfist", st: "walk", name: "Back Fist Side Strike", korean: "Dung Joomuk Yop Taerigi" },
  wedgeblock:   { lv: 4, kind: "K", tpl: "wedgeBlock", st: "walk", name: "Wedging Block", korean: "Hechyo Makgi" },

  inwardknife:  { lv: 5, kind: "L", tpl: "knifeIn", st: "L", name: "Inward Knife-hand Strike", korean: "Sonkal Anuro Taerigi" },
  circularblock:{ lv: 5, kind: "K", tpl: "circularBlock", st: "walk", name: "Circular Block", korean: "Dollimyo Makgi" },
  sidekick:     { lv: 5, kind: "I", tpl: "sideKick", st: "walk", name: "Side Piercing Kick", korean: "Yop Cha Jirugi" },
  fixedpunch:   { lv: 5, kind: "J", tpl: "punchMid", st: "L", name: "Fixed Stance Punch", korean: "Gojung So Jirugi" },

  hookblock:    { lv: 6, kind: "K", tpl: "innerBlock", st: "sit", name: "Hooking Block", korean: "Golcho Makgi" },
  elbowfront:   { lv: 6, kind: "L", tpl: "elbowFront", st: "walk", name: "Front Elbow Strike", korean: "Ap Palkup Taerigi" },
  sittingpunch: { lv: 6, kind: "J", tpl: "punchMid", st: "sit", name: "Sitting Stance Punch", korean: "Annun So Jirugi" },
  doubleblock:  { lv: 6, kind: "K", tpl: "doubleBlock", st: "L", name: "Double Forearm Block", korean: "Doo Palmok Makgi" },

  reverseknife: { lv: 7, kind: "K", tpl: "outerBlock", st: "L", name: "Reverse Knife-hand Block", korean: "Sonkal Dung Makgi" },
  upsetpunch:   { lv: 7, kind: "J", tpl: "upsetPunch", st: "walk", name: "Upset Punch", korean: "Dwijibo Jirugi" },
  ublock:       { lv: 7, kind: "K", tpl: "uBlock", st: "L", name: "U-shape Block", korean: "Digutja Makgi" },
  elbowup:      { lv: 7, kind: "L", tpl: "elbowUp", st: "walk", name: "Upward Elbow Strike", korean: "Wi Palkup Taerigi" },
  twinpunch:    { lv: 7, kind: "J", tpl: "twinPunch", st: "walk", name: "Twin Vertical Punch", korean: "Sang Sewo Jirugi" },

  upsetfinger:  { lv: 8, kind: "U", tpl: "upsetPunch", st: "walk", name: "Upset Fingertip Thrust", korean: "Dwijibun Sonkut Tulgi" },
  xblock:       { lv: 8, kind: "K", tpl: "xLow", st: "walk", name: "X-fist Pressing Block", korean: "Kyocha Joomuk Noollo Makgi" },
  wblock:       { lv: 8, kind: "K", tpl: "wBlock", st: "sit", name: "W-shape Block", korean: "San Makgi" },
  kneekick:     { lv: 8, kind: "I", tpl: "kneeKick", st: "walk", name: "Knee Kick", korean: "Moorup Chagi" },

  palmpush:     { lv: 9, kind: "K", tpl: "palmPush", st: "walk", name: "Palm Pushing Block", korean: "Sonbadak Miro Makgi" },
  downknife:    { lv: 9, kind: "L", tpl: "downStrike", st: "walk", name: "Downward Knife-hand Strike", korean: "Sonkal Naeryo Taerigi" },
  turningkick:  { lv: 9, kind: "I", tpl: "turningKick", st: "walk", name: "Turning Kick", korean: "Dollyo Chagi" },
  sideelbow:    { lv: 9, kind: "U", tpl: "elbowSide", st: "sit", name: "Side Elbow Thrust", korean: "Yop Palkup Tulgi" },

  flyingside:   { lv: 10, kind: "I", tpl: "flyingSide", st: "walk", name: "Flying Side Kick", korean: "Twimyo Yop Chagi" },
  backkick:     { lv: 10, kind: "I", tpl: "backKick", st: "walk", name: "Back Piercing Kick", korean: "Dwitcha Jirugi" },
  flatfinger:   { lv: 10, kind: "U", tpl: "punchHigh", st: "walk", name: "Flat Fingertip Thrust", korean: "Opun Sonkut Tulgi" },
  twinknife:    { lv: 10, kind: "K", tpl: "twinBlock", st: "L", name: "Twin Knife-hand Block", korean: "Sang Sonkal Makgi" },

  palmup:       { lv: 11, kind: "K", tpl: "upsetPunch", st: "walk", name: "Upward Palm Block", korean: "Sonbadak Ollyo Makgi" },
  arcblock:     { lv: 11, kind: "K", tpl: "wBlock", st: "walk", name: "Double Arc-hand Block", korean: "Doo Bandalson Makgi" },
  lowsidekick:  { lv: 11, kind: "I", tpl: "frontKick", st: "walk", name: "Low Side Front Snap Kick", korean: "Najunde Yobap Cha Busigi" },

  horizpunch:   { lv: 12, kind: "J", tpl: "horizPunch", st: "sit", name: "Horizontal Punch", korean: "Soopyong Jirugi" },
  nineblock:    { lv: 12, kind: "K", tpl: "nineBlock", st: "sit", name: "Nine-shape Block", korean: "Gutja Makgi" },
  pressingkick: { lv: 12, kind: "I", tpl: "sideLow", st: "walk", name: "Pressing Kick", korean: "Noollo Chagi" },

  ridgehand:    { lv: 13, kind: "L", tpl: "knifeIn", st: "walk", name: "Ridge-hand Inward Strike", korean: "Sonkal Dung Anuro Taerigi" },
  flyinghigh:   { lv: 13, kind: "I", tpl: "flyingFront", st: "walk", name: "Flying High Kick", korean: "Twimyo Nopi Chagi" },

  anglepunch:   { lv: 14, kind: "J", tpl: "anglePunch", st: "close", name: "Angle Punch", korean: "Giokja Jirugi" },
  pickkick:     { lv: 14, kind: "I", tpl: "frontHigh", st: "walk", name: "Pick-shape Kick", korean: "Gokkaeng-i Chagi" },
  hookkick:     { lv: 14, kind: "I", tpl: "reverseTurn", st: "walk", name: "Hooking Kick", korean: "Golcho Chagi" },

  xrising:      { lv: 15, kind: "K", tpl: "xHigh", st: "walk", name: "X-fist Rising Block", korean: "Kyocha Joomuk Chookyo Makgi" },
  flyingback:   { lv: 15, kind: "I", tpl: "flyingBack", st: "walk", name: "Flying Back Kick", korean: "Twimyo Dwitcha Jirugi" },

  twinelbow:    { lv: 16, kind: "U", tpl: "twinElbow", st: "sit", name: "Twin Side Elbow Thrust", korean: "Sang Yop Palkup Tulgi" },
  reverseturn:  { lv: 16, kind: "I", tpl: "reverseTurn", st: "walk", name: "Reverse Turning Kick", korean: "Bandae Dollyo Chagi" },

  doublefinger: { lv: 17, kind: "U", tpl: "punchHigh", st: "walk", name: "Double Finger Thrust", korean: "Doo Songarak Tulgi" },
  twistkick:    { lv: 17, kind: "I", tpl: "twistKick", st: "walk", name: "Twisting Kick", korean: "Bituro Chagi" },

  anglefinger:  { lv: 18, kind: "U", tpl: "anglePunch", st: "walk", name: "Angle Fingertip Thrust", korean: "Homi Sonkut Tulgi" },
  xknifepress:  { lv: 18, kind: "K", tpl: "xLow", st: "walk", name: "X-knife-hand Pressing Block", korean: "Kyocha Sonkal Noollo Makgi" },

  verticalpunch:{ lv: 19, kind: "J", tpl: "punchMid", st: "L", name: "Vertical Stance Punch", korean: "Soojik So Jirugi" },
  twinknifeout: { lv: 19, kind: "L", tpl: "twinKnifeOut", st: "sit", name: "Twin Knife-hand Side Strike", korean: "Sang Sonkal Yop Taerigi" },

  backelbow:    { lv: 20, kind: "U", tpl: "elbowBack", st: "L", name: "Back Elbow Thrust", korean: "Dwit Palkup Tulgi" },
  downblock:    { lv: 20, kind: "K", tpl: "lowBlock", st: "walk", name: "Downward Block", korean: "Naeryo Makgi" },

  pushlow:      { lv: 21, kind: "K", tpl: "doublePush", st: "walk", name: "Double Forearm Pushing Block", korean: "Doo Palmok Miro Makgi" },
  flyingturn:   { lv: 21, kind: "I", tpl: "flyingTurn", st: "walk", name: "Flying Turning Kick", korean: "Twimyo Dollyo Chagi" },
};

// ---- Patterns (Tul) ----
// The names and the number of moves are the real ones. Saju Jirugi, Saju Makgi and Chon-Ji
// follow the real moves; the longer patterns are made from the moves of that level.
const PATTERNS = [
  { name: "Saju Jirugi", lv: 0, count: 8, meaning: "Four-direction punch: your very first exercise." },
  { name: "Saju Makgi", lv: 1, count: 8, meaning: "Four-direction block." },
  { name: "Chon-Ji", lv: 2, count: 19, meaning: "Heaven and Earth: the creation of the world. The first pattern of all." },
  { name: "Dan-Gun", lv: 3, count: 21, meaning: "Named after the legendary founder of Korea, long ago." },
  { name: "Do-San", lv: 4, count: 24, meaning: "Named after the patriot Ahn Chang-Ho, who spent his life teaching." },
  { name: "Won-Hyo", lv: 5, count: 28, meaning: "Named after a famous monk who brought Buddhism to the Silla kingdom." },
  { name: "Yul-Gok", lv: 6, count: 38, meaning: "Named after the great scholar Yi I, the 'Confucius of Korea'." },
  { name: "Joong-Gun", lv: 7, count: 32, meaning: "Named after the patriot Ahn Joong-Gun." },
  { name: "Toi-Gye", lv: 8, count: 37, meaning: "Named after the scholar Yi Hwang, an expert on learning." },
  { name: "Hwa-Rang", lv: 9, count: 29, meaning: "Named after the Hwa-Rang, a youth group from the Silla dynasty." },
  { name: "Choong-Moo", lv: 10, count: 30, meaning: "Named after Admiral Yi Soon-Sin, who built the famous turtle ship." },
  { name: "Kwang-Gae", lv: 11, count: 39, meaning: "Named after King Kwang-Gae-Toh-Wang, who won back lost lands." },
  { name: "Po-Eun", lv: 12, count: 36, meaning: "Named after a loyal poet and scholar." },
  { name: "Gae-Baek", lv: 12, count: 44, meaning: "Named after General Gae-Baek, a brave and strict general." },
  { name: "Eui-Am", lv: 13, count: 45, meaning: "Named after Son Byong Hi, a leader of the independence movement." },
  { name: "Choong-Jang", lv: 14, count: 52, meaning: "Named after General Kim Duk Ryang." },
  { name: "Ko-Dang", lv: 14, count: 39, meaning: "Named after a patriot who gave his life for Korea." },
  { name: "Sam-Il", lv: 15, count: 33, meaning: "The independence movement that began on 1 March 1919." },
  { name: "Yoo-Sin", lv: 16, count: 68, meaning: "Named after General Kim Yoo-Sin, who united the three kingdoms." },
  { name: "Choi-Yong", lv: 16, count: 46, meaning: "Named after General Choi Yong, a loyal commander." },
  { name: "Yon-Gae", lv: 17, count: 49, meaning: "Named after the famous general Yon Gae Somoon." },
  { name: "Ul-Ji", lv: 18, count: 42, meaning: "Named after General Ul-Ji Moon Dok, who defended Korea." },
  { name: "Moon-Moo", lv: 18, count: 61, meaning: "Named after King Moon-Moo, buried under the sea." },
  { name: "So-San", lv: 19, count: 72, meaning: "Named after the great monk So-San. The longest pattern of all!" },
  { name: "Se-Jong", lv: 20, count: 24, meaning: "Named after King Se-Jong, who invented the Korean alphabet." },
  { name: "Tong-Il", lv: 21, count: 56, meaning: "Unification: the hope that Korea will one day be one country again." },
];

// Real moves for the first three. turn: 1 = left, -1 = right, 2 = turn round. step: 1 forward, -1 back, 0 stay.
const M = (turn, tech, side, step) => ({ turn, tech, side, step: step == null ? 1 : step });
PATTERNS[0].moves = [
  M(0, "punch", "R"), M(1, "lowblock", "L", 0), M(0, "punch", "R"), M(1, "lowblock", "L", 0),
  M(0, "punch", "R"), M(1, "lowblock", "L", 0), M(0, "punch", "R"), M(1, "lowblock", "L", 0),
];
PATTERNS[1].moves = [
  M(1, "knifelow", "L", 0), M(0, "innerblock", "R"), M(1, "knifelow", "L", 0), M(0, "innerblock", "R"),
  M(1, "knifelow", "L", 0), M(0, "innerblock", "R"), M(1, "knifelow", "L", 0), M(0, "innerblock", "R"),
];
PATTERNS[2].moves = [
  M(1, "lowblock", "L", 0), M(0, "punch", "R"), M(2, "lowblock", "R", 0), M(0, "punch", "L"),
  M(1, "lowblock", "L", 0), M(0, "punch", "R"), M(2, "lowblock", "R", 0), M(0, "punch", "L"),
  M(1, "lblock", "L", 0), M(0, "punch", "R"), M(2, "lblock", "R", 0), M(0, "punch", "L"),
  M(1, "lblock", "L", 0), M(0, "punch", "R"), M(2, "lblock", "R", 0), M(0, "punch", "L"),
  M(0, "punch", "R"), M(0, "punch", "L", -1), M(0, "punch", "R", -1),
];

// ---- Gradings: from each belt to the next ----
function gradingFor(i) {
  const next = BELTS[i + 1];
  const review = i >= 22;
  return {
    from: i, to: i + 1,
    patterns: review ? PATTERNS.map(p => p.name) : PATTERNS.filter(p => p.lv === i).map(p => p.name),
    techs: Object.keys(TECHS).filter(k => TECHS[k].lv === i),
    review,
    breaking: !!(next.dan && !next.prov),
  };
}

// Board breaking at black belt gradings: more boards the higher you go
function breaksFor(dan) {
  const hands = ["punch", "knifestrike", "elbowfront", "backfist", "downknife"];
  const kicks = ["sidekick", "turningkick", "backkick", "flyingside", "reverseturn"];
  const boards = Math.min(5, 1 + Math.ceil(dan / 2));
  const list = [
    { tech: hands[(dan - 1) % hands.length], boards },
    { tech: kicks[(dan - 1) % kicks.length], boards },
  ];
  if (dan >= 7) list.push({ tech: "flyingturn", boards: Math.min(5, boards) });
  return list;
}

const TENETS = ["Courtesy", "Integrity", "Perseverance", "Self-Control", "Indomitable Spirit"];
