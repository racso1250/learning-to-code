// Your backpack only has so many pockets. Felix sells bigger ones, and your pet carries home anything important that won't fit.

const BAGS = [["Small Backpack", 15], ["Big Backpack", 24, { coins: 2000 }], ["Explorer's Backpack", 36, { coins: 10000 }], ["Giant Backpack", 48, { coins: 25000, cloth: 5 }]];
const bagSize = () => window.BP.big ? 9999 : BAGS[S.bag][1], freePocket = id => !!(ITEMS[id].weapon || ITEMS[id].keep), bagUsed = () => S.inv.filter(s => !freePocket(s.id)).length;   // swords and lantern gifts have pockets of their own
const fitsIn = id => freePocket(id) || S.inv.some(s => s.id === id) || bagUsed() < bagSize();
const fullUp = () => { sfx.no(); toast("🎒 <b>Your backpack is full!</b> Sell something, or put it in a Storage Chest."); };
const petName = () => safe(S.petName);
// Presents, prizes and things you've made are never lost
function carryHome(id, n) { const s = S.spill.find(s => s.id === id); if (s) s.n += n; else S.spill.push({ id, n }); toast("🎒 Your backpack is full! " + petName() + " is carrying " + n + " " + ITEMS[id].icon + " " + ITEMS[id].name + " home to your selling crate."); }
// Wood, rocks and monster bits get left behind if there's no room
function giveLoose(id, n = 1) { if (fitsIn(id)) return give(id, n); sfx.no(); toast("🎒 <b>Your backpack is full!</b> You had to leave the " + ITEMS[id].icon + " " + ITEMS[id].name + " behind."); }
function takeSpill(i) { const s = S.spill[i]; if (!s) return; if (!fitsIn(s.id)) return fullUp(); S.spill.splice(i, 1); give(s.id, s.n, true); sfx.pop(); openCrate(); }
const spillRows = () => S.spill.length ? "<h3>🐾 " + petName() + " carried these home</h3><div class='rows'>" + S.spill.map((s, i) => row(ITEMS[s.id].icon, ITEMS[s.id].name + " ×" + s.n, "", btn("Take", () => takeSpill(i), "", !fitsIn(s.id)))).join("") + "</div>" : "";
const bagShop = () => { const N = BAGS[S.bag + 1]; return N ? "<div class='rows'>" + row("🎒", N[0], N[1] + " pockets. You have " + BAGS[S.bag][1] + ". " + priceText(N[2]), btn("Buy", () => { if (!pay(N[2])) return; S.bag++; playJingle(); store(); DOORS.work(); }, "", !canPay(N[2]))) + "</div>" : ""; };
const bagLine = () => "<p>" + BAGS[S.bag][0] + ": <b>" + bagUsed() + " of " + bagSize() + "</b> pockets used." + (S.bag < BAGS.length - 1 ? " Felix sells bigger ones." : "") + "</p>";
const emptyPockets = () => '<span class="slot none"></span>'.repeat(window.BP.big ? 0 : Math.max(0, bagSize() - bagUsed()));
// Farms from before backpacks had pockets start with one big enough for what's already in it
function fitBag(s) { s.spill = s.spill || []; s.bag = Math.min(s.bag || 0, BAGS.length - 1); if (s.pockets === 15) return; s.pockets = 15; const n = s.inv.filter(i => !freePocket(i.id)).length; const fit = BAGS.findIndex(b => b[1] >= n); s.bag = Math.max(s.bag, fit < 0 ? BAGS.length - 1 : fit); }
