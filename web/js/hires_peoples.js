/**
 * Dörfer nach Volk (hires_peoples.js): Der Export kennt nur wenige Dorfsorten und setzt sie überall gleich.
 * folkVillage() sagt, wer an einer Stelle wirklich wohnt, die Zeichnungen darunter geben jedem Volk seine Bauweise.
 * Elben stehen in hires_elves.js. Formensprache je Volk: bereiche/A-261222-Stilleitfaden Mittelerde.md.
 * Lokale Koordinaten wie in hires_kit.js.
 */

import { TONE as T, chaikin, lerp } from "./hires_art.js";
import { MAT, either, archRing, clip, domeRing, line, nature, oval, rect, rubble, shape, smoke, tower, tufts } from "./hires_kit.js";
import { gableHouse, wallRun } from "./hires_solids.js";
import { COATS, LEAFY, hamlet, horse, palisade, pick, span } from "./hires_hamlet.js";

/** Wohngebiete [Sprite, gilt für, [x, y, Halbachse x, Halbachse y]] in Daten-Pixeln. Der erste Treffer zählt. */
const PLAIN = /^village_\d/, RIDERS = /^village_rohan/, ANY = /^village_/;
const HOMES = [
  ["village_galadhrim", ANY, [3790, 1345, 95, 60]],   // Lothlórien
  ["village_silvan", ANY, [4175, 870, 130, 95]],      // Waldlandreich im nördlichen Düsterwald
  ["village_dwarf", PLAIN, [2640, 745, 175, 85]],     // Ered Luin, Norden
  ["village_dwarf", PLAIN, [2745, 1280, 75, 60]],     // Ered Luin, Süden
  ["village_dwarf", PLAIN, [4590, 890, 210, 120]],    // Eisenberge
  ["village_lindon", PLAIN, [2580, 1090, 260, 320]],  // Forlindon und Harlindon
  ["village_dunland", PLAIN, [3440, 1500, 190, 180]], // Dunland
  ["village_nurn", PLAIN, [4550, 2060, 400, 350]],    // Sklavenfelder von Nurn
  ["village_harad", PLAIN, [4500, 4500, 1300, 1200]], // tiefer Süden
  ["village_north", PLAIN, [3869, 1004, 90, 90]],     // Täler des Anduin
];
const MARK = [3760, 1640, 230, 130]; // nur hier wohnen die Rohirrim, die Dörfer weiter östlich gehören Nordmenschen
const within = (x, y, [cx, cy, rx, ry]) => Math.hypot((x - cx) / rx, (y - cy) / ry) < 1;

/** Dorfsorte für diese Stelle, sonst bleibt es beim Sprite aus dem Export. */
export function folkVillage(x, y, sprite) {
  if (!ANY.test(sprite)) return sprite;
  const home = HOMES.find(([, kind, area]) => kind.test(sprite) && within(x, y, area));
  return home ? home[0] : RIDERS.test(sprite) && !within(x, y, MARK) ? "village_north" : sprite;
}

const shade = (p, x, y, e) => p.add(0, T.SHADOW, [[x - e, y], [x + e, y], [x + e + 1.3, y + 0.5], [x - e + 0.8, y + 0.6]]);

/** Gekreuzte Giebelbretter, bei den Rohirrim als Pferdeköpfe geschnitzt. */
function finial(p, l, x, y, tone, heads) {
  for (const s of [-1, 1]) {
    const pts = heads ? [[x - s * 0.35, y + 0.4], [x + s * 0.28, y - 0.45], [x + s * 0.5, y - 0.68], [x + s * 0.92, y - 0.42]] : [[x - s * 0.3, y + 0.35], [x + s * 0.4, y - 0.5]];
    line(p, l, T.INK, pts, 0.42, 0.26); line(p, l + 1, tone, pts, 0.26, 0.13);
  }
}

/** Langhalle: niedrige Wand, hohes Dach mit leicht durchhängendem First, Schnitzwerk an den Giebeln. */
function longHall(p, x, y, w, h, o) {
  either(p, () => longHallArt(p, x, y, w, h, o), () => gableHouse(p, x, y, w * (o.gable ? 0.8 : 1), h, { l: T.BARK_L, d: T.BARK }, o.roof, { gable: o.gable, rh: o.rh, trim: o.trim ?? T.BARK_L, over: 0.6, win: o.gable ? undefined : 2, dep: o.gable ? w * 1.35 : Math.min(w * 0.6, 4.6) }));
}
function longHallArt(p, x, y, w, h, o) {
  const e = w / 2, t = y - h, top = t - o.rh, { l, d } = o.roof;
  p.group(); shade(p, x, y, e);
  if (o.gable) {
    shape(p, 1, T.BARK_L, [[x - e * 0.8, y], [x - e * 0.8, t], [x, top + 0.8], [x + e * 0.8, t], [x + e * 0.8, y]], 0.24);
    for (let i = -3; i <= 3; i++) p.add(3, T.BARK, rect(x + i * e * 0.22 - 0.06, t - o.rh * 0.5 * (1 - Math.abs(i) / 3.4), x + i * e * 0.22 + 0.06, y)); // Bohlen
    p.add(4, T.INK, archRing(x, y, w * 0.28, h * 1.15)); p.add(5, T.BARK_D, archRing(x, y, w * 0.19, h));
    p.add(5, T.WINDOW, oval(x, t - o.rh * 0.36, 0.34, 0.34, 8));
    for (const s of [-1, 1]) {
      shape(p, 6, s < 0 ? l : d, [[x, top - 0.3], [x + s * (e + 0.6), t + h * 0.55], [x + s * (e + 0.1), t + h * 0.85], [x, top + 0.9]], 0.24);
      if (o.trim) line(p, 8, o.trim, [[x, top + 0.75], [x + s * e * 0.98, t + h * 0.72]], 0.24);
    }
    finial(p, 9, x, top - 0.2, o.trim ?? T.BARK_L, o.heads);
    return;
  }
  shape(p, 1, T.BARK_L, rect(x - e, t, x + e, y), 0.24); p.add(3, T.BARK, rect(x + e * 0.4, t, x + e, y));
  for (const f of [-0.9, -0.5, 0.5, 0.9]) p.add(4, o.trim ?? T.BARK_D, rect(x + e * f - 0.13, t, x + e * f + 0.13, y)); // geschnitzte Pfosten
  p.add(4, T.INK, archRing(x, y, 1.7, h * 0.95)); p.add(5, T.BARK_D, archRing(x, y, 1.15, h * 0.8));
  const ridge = [[x - e * 0.92, top - 0.35], [x - e * 0.4, top + 0.12], [x, top + 0.22], [x + e * 0.4, top + 0.12], [x + e * 0.92, top - 0.35]];
  shape(p, 6, l, [[x - e - 0.55, t + 0.55], ...ridge, [x + e + 0.55, t + 0.55]], 0.26);
  p.add(8, d, [[x + e * 0.36, top + 0.12], ridge[4], [x + e + 0.55, t + 0.55], [x + e * 0.5, t + 0.55]]);
  for (let i = 0; i < w * 1.3; i++) { const f = 0.15 + p.rng() * 0.6, tx = x + (p.rng() - 0.5) * w * 0.98; p.add(9, T.HATCH, rect(tx, lerp(top, t, f), tx + 0.09, lerp(top, t, f) + o.rh * 0.2)); }
  for (const s of [-1, 1]) finial(p, 10, x + s * e * 0.92, top - 0.35, o.trim ?? T.BARK_L, o.heads);
}

// ---------------------------------------------------------------------------------------------- Rohan
const THATCH = { l: T.THATCH, d: T.THATCH_D }, SHINGLE = { l: T.BARK, d: T.BARK_D }, TURF = { l: T.GRASS, d: T.HILL_D };

export function villageRohan(p) {
  const fort = p.rng() < 0.3, herd = p.rng(), trim = () => pick(p, [T.GOLD, T.GOLD, T.LEAF_M, T.ROOF_R]);
  if (fort) { // Palisade im Bogen, mal von Westen, mal von Osten
    const a0 = span(p, 2.7, 3.5), a1 = a0 + span(p, 1.6, 3.2);
    palisade(p, Array.from({ length: 9 }, (_, i) => { const a = lerp(a0, a1, i / 8); return [Math.cos(a) * 14, Math.sin(a) * 6.4 + 1]; }), 1.7);
  }
  hamlet(p, {
    k: 1.15, extras: ["hay", "wood", "hay"], trees: fort ? 0 : Math.floor(p.rng() * 3), beast: herd < 0.3 ? { n: 1 + Math.floor(p.rng() * 3), draw: (x, y) => horse(p, x, y, pick(p, COATS)) } : null,
    house: (q, x, y) => longHall(q, x, y, span(q, 4.8, 6.2), 1.5, { rh: span(q, 2.6, 3.1), roof: THATCH, gable: q.rng() < 0.4, heads: true, trim: q.rng() < 0.45 ? trim() : null }),
    main: (q, x, y) => { longHall(q, x, y, 9.4, 2.2, { rh: 3.8, roof: THATCH, gable: false, heads: true, trim: T.GOLD }); smoke(q, x, y - 6.2, 0.7); },
  });
  if (herd > 0.72) { // Koppel, mal links, mal rechts, mit unterschiedlich vielen Pferden
    const kx = (p.rng() < 0.5 ? -1 : 1) * span(p, 6, 13), w = span(p, 3.4, 6), n = 1 + Math.floor(p.rng() * 4);
    for (let i = 0; i < n; i++) horse(p, kx + lerp(-w, w, (i + 0.5) / n) * 0.8, 7 + span(p, -0.6, 0.7), pick(p, COATS));
    const t = span(p, -0.18, 0.18), end = span(p, -3.4, -1.2);
    palisade(p, [[kx - w - 1, 8 + end - w * t], [kx - w, 8.5 - w * t], [kx, 8.9], [kx + w, 8.5 + w * t], [kx + w + 1.2, 8 + end + w * t]], 1, 1.7);
  }
}

/** Nordmenschen in Rhovanion: dunkle Schindel- und Grasdächer, schlichte Giebelkreuze, Vorratshaus auf Pfählen. */
export function villageNorthmen(p) {
  const roofs = pick(p, [[SHINGLE, SHINGLE, TURF], [SHINGLE, THATCH], [TURF, SHINGLE]]);
  hamlet(p, {
    k: 1.15, extras: ["wood", "wood", "well"], plans: ["heap", "farms", "row", "green"], tree: ["tree_pine_1", "tree_pine_4", ...LEAFY.slice(0, 3)],
    house: (q, x, y) => {
      if (q.rng() < 0.16) return storehouse(q, x, y);
      longHall(q, x, y, span(q, 4.4, 5.8), 1.7, { rh: span(q, 2.3, 2.8), roof: pick(q, roofs), gable: q.rng() < 0.45 });
      if (q.rng() < 0.35) smoke(q, x, y - 4.6, 0.6);
    },
    main: (q, x, y) => { longHall(q, x, y, 8.6, 2.2, { rh: 3.3, roof: SHINGLE, gable: false, trim: T.ROOF_RD }); smoke(q, x, y - 5.8, 0.75); },
  });
}
function storehouse(p, x, y) {
  p.card(x, y, () => storehouseArt(p, x, y));
}
function storehouseArt(p, x, y) {
  p.group(); shade(p, x, y, 1.4);
  for (const s of [-1, 0, 1]) p.add(1, T.BARK_D, rect(x + s * 1.1 - 0.16, y - 1.6, x + s * 1.1 + 0.16, y));
  shape(p, 2, T.BARK_L, rect(x - 1.5, y - 3.2, x + 1.5, y - 1.5), 0.2); for (const f of [0.35, 0.7]) p.add(4, T.BARK, rect(x - 1.5, y - 3.2 + f * 1.7, x + 1.5, y - 3.1 + f * 1.7));
  shape(p, 5, T.BARK, [[x - 2, y - 3], [x, y - 5], [x + 2, y - 3]], 0.22); p.add(7, T.BARK_D, [[x + 0.2, y - 4.8], [x + 2, y - 3], [x + 0.6, y - 3]]);
}

// ---------------------------------------------------------------------------------------------- Gondor
const SLATE = { l: T.ROOF_BD, d: T.TOWER_M };

/** Steinhaus mit Bogengang und flachem Schieferdach. */
export function gondorHouse(p, x, y, w, h, o = {}) {
  either(p, () => gondorHouseArt(p, x, y, w, h, o), () => gableHouse(p, x, y, w, h, o.m ?? MAT.white, o.flat ? MAT.white : SLATE, { rh: o.flat ? 0 : (o.rh ?? 1.25) * 1.15, arches: true, cren: o.flat, hip: 0.3 }));
}
function gondorHouseArt(p, x, y, w, h, o = {}) {
  const e = w / 2, t = y - h, m = o.m ?? MAT.white;
  p.group(); shade(p, x, y, e);
  shape(p, 1, m.l, rect(x - e, t, x + e, y), 0.26); p.add(3, m.d, rect(x + e * 0.45, t, x + e, y));
  const n = Math.max(2, Math.round(w / 1.7)), step = w / n;
  for (let i = 0; i < n; i++) p.add(4, i === o.lit ? T.WINDOW : T.INK, archRing(x - e + step * (i + 0.5), y, step * 0.56, Math.min(h * 0.6, 1.7)));
  p.add(4, T.STONE, rect(x - e, t + h * 0.2, x + e, t + h * 0.2 + 0.14)); // Gesims
  shape(p, 5, m.l, rect(x - e - 0.3, t - 0.3, x + e + 0.3, t + 0.15), 0.18);
  if (o.flat) { for (let i = 0; i < 4; i++) shape(p, 6, m.l, rect(x - e + i * (w - 0.7) / 3, t - 0.85, x - e + 0.7 + i * (w - 0.7) / 3, t - 0.25), 0.14); return; }
  const rh = o.rh ?? 1.25, r = [[x - e - 0.45, t - 0.2], [x - e * 0.72, t - rh], [x + e * 0.72, t - rh], [x + e + 0.45, t - 0.2]];
  shape(p, 7, SLATE.l, r, 0.24); p.add(9, SLATE.d, [[x + e * 0.35, t - rh], r[2], r[3], [x + e * 0.5, t - 0.2]]);
  for (const f of [0.4, 0.72]) p.add(10, T.HATCH, rect(x - lerp(e * 0.72, e, f), lerp(t - rh, t, f), x + lerp(e * 0.72, e, f), lerp(t - rh, t, f) + 0.09));
}
/** Rundturm mit Umgang und flacher Kuppel. */
export function gondorTower(p, x, y, w, h, o = {}) {
  p.card(x, y, () => gondorTowerArt(p, x, y, w, h, o));
}
function gondorTowerArt(p, x, y, w, h, o = {}) {
  tower(p, x, y, w, h, MAT.white, { roof: null, door: true, taper: 0.9 });
  p.group(); const t = y - h, e = w * 0.62;
  shape(p, 0, T.WHITE, [[x - w * 0.45, t + 0.7], [x - e, t], [x - e, t - 0.7], [x + e, t - 0.7], [x + e, t], [x + w * 0.45, t + 0.7]], 0.24); p.add(2, T.WHITE_D, [[x + e * 0.4, t + 0.7], [x + e * 0.4, t - 0.7], [x + e, t - 0.7], [x + e, t], [x + w * 0.45, t + 0.7]]);
  for (let i = 0; i < 4; i++) p.add(3, T.INK, rect(x - e * 0.8 + i * e * 0.48, t - 0.45, x - e * 0.8 + i * e * 0.48 + e * 0.2, t));
  const dome = domeRing(x, t - 0.7, w * 0.42, w * 0.4, 12); shape(p, 4, SLATE.l, dome, 0.22); p.add(6, SLATE.d, clip(dome, x + w * 0.12, t - w, x + w * 0.1, t));
  line(p, 6, T.GOLD, [[x, t - 0.7 - w * 0.38], [x, t - w * 0.4 - 2.3]], 0.26, 0.08);
  if (o.banner) { p.add(6, T.INK, rect(x - 0.4, t + 1.4, x + 0.4, t + 3.5)); p.add(7, T.WHITE, [[x - 0.26, t + 1.5], [x + 0.26, t + 1.5], [x + 0.26, t + 3], [x, t + 3.4], [x - 0.26, t + 3]]); }
}
function cypress(p, x, y, h) { nature(p, "tree_pine_4", x, y, h * 0.36, h); }
function courtyard(p, x, y, w) {
  gondorHouse(p, x, y - 1.5, w, 2.4, { lit: 1 });
  cypress(p, x - w * 0.2, y - 0.2, 3.6);
  p.more(() => wallRun(p, [[x - w * 0.62, y - 1.5], [x - w * 0.62, y + 0.6], [x + w * 0.62, y + 0.6], [x + w * 0.62, y - 1.5]], 1, MAT.white, { cren: false, thick: 0.4 }));
  p.south(() => { p.group(); shape(p, 0, T.WHITE, [[x - w * 0.62, y - 1], [x - w * 0.62, y + 0.6], [x + w * 0.62, y + 0.6], [x + w * 0.62, y - 1], [x + w * 0.56, y - 1], [x + w * 0.56, y - 0.5], [x - w * 0.56, y - 0.5], [x - w * 0.56, y - 1]], 0.2);
  p.add(2, T.INK, archRing(x + w * 0.16, y + 0.6, 1.1, 1)); });
}
export function villageGondor(p) {
  const stone = p.rng() < 0.3 ? MAT.stone : MAT.white;
  hamlet(p, {
    k: 1.1, plans: ["street", "green", "heap", "heap", "farms"], extras: ["well", "garden"], trees: 1 + Math.floor(p.rng() * 4), mainP: 0.75,
    plant: (x, y, h) => (p.rng() < 0.6 ? cypress(p, x, y, h) : nature(p, pick(p, LEAFY), x, y, h * 0.7, h * 0.95)),
    house: (q, x, y) => gondorHouse(q, x, y, span(q, 3.8, 5.8), span(q, 2.2, 3), { m: stone, flat: q.rng() < 0.22, lit: Math.floor(q.rng() * 6) }),
    main: (q, x, y) => (q.rng() < 0.5 ? courtyard(q, x, y, 7.4) : gondorTower(q, x, y, 3.3, span(q, 7, 9), { banner: q.rng() < 0.6 })),
  });
}

// ---------------------------------------------------------------------------------------------- Zwerge
/** Haus der Zwerge: ein kantiges Steinportal im Hang, darüber gewachsener Boden. */
function delving(p, x, y, w, h, o = {}) {
  const e = w / 2;
  p.card(x, y, () => { p.group(); const hill = chaikin([[x - e * 1.9, y + 0.3], [x - e * 1.4, y - h * 0.8], [x - e * 0.3, y - h * 1.55], [x + e * 0.7, y - h * 1.3], [x + e * 1.6, y - h * 0.6], [x + e * 2, y + 0.3]], 1);
  shape(p, 0, T.ROCK_M, hill, 0.24); p.add(2, T.ROCK_D, clip(hill, x + e * 0.5, y - h * 2, x + e, y + 0.3)); p.add(3, T.GRASS, chaikin([[x - e * 1.4, y - h * 0.86], [x - e * 0.3, y - h * 1.52], [x + e * 0.7, y - h * 1.28], [x + e * 1.1, y - h * 0.98], [x + e * 0.2, y - h * 1.12], [x - e * 0.6, y - h * 1.05]], 1)); }, { mirror: false });
  p.panel(x, y, () => { shape(p, 4, T.STONE_L, [[x - e, y], [x - e * 0.86, y - h * 0.86], [x - e * 0.5, y - h * 0.86], [x - e * 0.5, y - h * 1.1], [x + e * 0.5, y - h * 1.1], [x + e * 0.5, y - h * 0.86], [x + e * 0.86, y - h * 0.86], [x + e, y]], 0.26); // Stufengiebel
  p.add(6, T.STONE, [[x + e * 0.45, y], [x + e * 0.45, y - h * 0.86], [x + e * 0.86, y - h * 0.86], [x + e, y]]);
  shape(p, 6, T.INK, [[x - e * 0.46, y], [x - e * 0.36, y - h * 0.68], [x + e * 0.36, y - h * 0.68], [x + e * 0.46, y]], 0.12); p.add(8, o.forge ? T.GLOW : T.BARK_D, [[x - e * 0.34, y], [x - e * 0.27, y - h * 0.58], [x + e * 0.27, y - h * 0.58], [x + e * 0.34, y]]);
  line(p, 8, T.GOLD_D, Array.from({ length: 7 }, (_, i) => [x - e * 0.45 + i * e * 0.15, y - h * (i % 2 ? 0.98 : 0.8)]), 0.16); // Zackenband
  for (const s of [-1, 1]) p.add(8, T.WINDOW, rect(x + s * e * 0.7 - 0.17, y - h * 0.6, x + s * e * 0.7 + 0.17, y - h * 0.36));
  }, { front: true, near: 0.4 });
}
export function villageDwarf(p) {
  hamlet(p, {
    n: pick(p, [2, 2, 3, 3, 4]), k: 1.5, plans: ["row", "heap", "farms"], extras: ["wood"], trees: Math.floor(p.rng() * 3), mainP: 0.8, tree: ["tree_pine_1", "tree_pine_4"],
    house: (q, x, y) => { delving(q, x, y, span(q, 3.8, 4.8), span(q, 2.8, 3.4)); if (q.rng() < 0.3) smoke(q, x + 1.4, y - 5, 0.6); },
    main: (q, x, y) => { delving(q, x, y, 6.2, 4.8, { forge: true }); smoke(q, x + 2, y - 7, 0.9); rubble(q, x + 5, y + 0.8, 1.6, 4); },
  });
}

// ---------------------------------------------------------------------------------------------- Dunland
function roundHut(p, x, y, w) {
  p.card(x, y, () => roundHutArt(p, x, y, w));
}
function roundHutArt(p, x, y, w) {
  const e = w / 2, h = w * 0.3, top = y - w * 0.98;
  p.group(); shade(p, x, y, e);
  shape(p, 1, T.EARTH, [[x - e * 0.86, y], [x - e * 0.86, y - h], [x + e * 0.86, y - h], [x + e * 0.86, y]], 0.22);
  for (let i = 0; i < 7; i++) p.add(3, T.BARK_D, rect(x - e * 0.78 + i * e * 0.26, y - h, x - e * 0.7 + i * e * 0.26, y)); // Flechtwerk
  p.add(4, T.INK, archRing(x - e * 0.15, y, w * 0.24, h * 1.15));
  const roof = chaikin([[x - e - 0.5, y - h * 0.62], [x - e * 0.5, y - w * 0.6], [x - 0.2, top], [x + 0.2, top], [x + e * 0.5, y - w * 0.6], [x + e + 0.5, y - h * 0.62], [x, y - h * 0.95]], 1);
  shape(p, 5, T.THATCH_D, roof, 0.26); p.add(7, T.BARK, clip(roof, x + e * 0.2, top, x + e * 0.4, y));
  for (const f of [-0.7, -0.35, 0.05, 0.4]) line(p, 8, T.HATCH, [[x + f * 0.4, top + 0.7], [x + f * e, y - h * 0.95]], 0.11);
  for (const s of [-1, 1]) line(p, 8, T.BARK_D, [[x, top + 0.5], [x + s * 0.6, top - 0.8]], 0.2, 0.1);
}
/** Pfahl mit Schädel und Geweih. */
function skullPost(p, x, y) {
  p.card(x, y, () => skullPostArt(p, x, y));
}
function skullPostArt(p, x, y) {
  p.group(); p.add(0, T.BARK_D, rect(x - 0.13, y - 3.4, x + 0.13, y));
  for (const s of [-1, 1]) line(p, 1, T.BARK_L, [[x, y - 3.8], [x + s * 0.9, y - 4.5], [x + s * 0.8, y - 5.3]], 0.22, 0.08);
  shape(p, 2, T.WHITE, [[x - 0.45, y - 4.1], [x + 0.45, y - 4.1], [x + 0.2, y - 3], [x - 0.2, y - 3]], 0.14);
}
export function villageDunland(p) {
  if (p.rng() < 0.45) palisade(p, Array.from({ length: 8 }, (_, i) => { const a = 3.1 + i * 0.36; return [Math.cos(a) * 13, Math.sin(a) * 6 + 1]; }), 1.8);
  hamlet(p, {
    k: 1.25, plans: ["heap", "green", "farms"], extras: ["wood"], trees: Math.floor(p.rng() * 3), tuft: T.LEAF_D,
    house: (q, x, y) => { roundHut(q, x, y, span(q, 3.9, 4.9)); if (q.rng() < 0.4) smoke(q, x, y - 5.2, 0.6); },
    main: (q, x, y) => { roundHut(q, x, y, 6.4); smoke(q, x, y - 6.8, 0.8); skullPost(q, x + 4.4, y + 0.8); },
  });
}

// ---------------------------------------------------------------------------------------------- Nurn
/** Sklavenlager: lange, niedrige Baracken in Reihe, ein Wachgerüst, Pfähle. */
export function villageNurn(p) {
  const n = 2 + Math.floor(p.rng() * 3), lean = span(p, -0.12, 0.12), guard = p.rng() < 0.5 ? -1 : 1;
  tufts(p, 0, 1, 11, 4.4, T.THATCH_D);
  const things = Array.from({ length: n }, (_, i) => {
    const y = -3 + i * 3.1, x = span(p, -1.6, 1.6), w = span(p, 8.5, 11);
    return [y, () => either(p, () => {
      p.group(); const e = w / 2, k = lean * w; shade(p, x, y, e);
      shape(p, 1, T.BARK, [[x - e, y], [x - e, y - 1.4], [x + e, y - 1.4 + k], [x + e, y + k]], 0.22);
      for (let j = 0; j < 4; j++) { const f = (j + 0.5) / 4; p.add(3, T.INK, rect(x - e + f * w - 0.3, y - 0.95 + k * f, x - e + f * w + 0.3, y + k * f)); }
      shape(p, 4, T.TOWER_M, [[x - e - 0.4, y - 1.2], [x - e * 0.9, y - 2.5], [x + e * 0.9, y - 2.5 + k], [x + e + 0.4, y - 1.2 + k]], 0.24); p.add(6, T.TOWER_D, [[x + e * 0.4, y - 2.5 + k * 0.7], [x + e * 0.9, y - 2.5 + k], [x + e + 0.4, y - 1.2 + k], [x + e * 0.5, y - 1.2 + k * 0.75]]);
    }, () => gableHouse(p, x, y, w, 1.4, { l: T.BARK, d: T.BARK_D }, { l: T.TOWER_M, d: T.TOWER_D }, { rh: 1.2, win: 3, dep: 2.6 }))];
  });
  things.push([2, () => {
    const x = guard * 8.6; p.group();
    for (const s of [-1, 1]) line(p, 0, T.BARK_D, [[x + s * 1.3, 3], [x + s * 0.8, -5]], 0.34);
    line(p, 0, T.BARK_D, [[x - 1.2, 1], [x + 1, -3]], 0.2);
    shape(p, 1, T.BARK, rect(x - 1.5, -6, x + 1.5, -4.6), 0.2);
    for (let i = 0; i < 4; i++) shape(p, 2, T.TOWER_D, [[x - 1.5 + i, -5.9], [x - 1.25 + i, -7.6], [x - 1 + i, -5.9]], 0.12);
  }]);
  things.sort((a, b) => a[0] - b[0]).forEach((t) => t[1]());
  p.group(); for (let i = 0; i < 7; i++) { const x = -9 + i * 3 + span(p, -0.5, 0.5), l = span(p, -0.5, 0.5); shape(p, 0, T.BARK_D, [[x - 0.17, 7], [x + l, 7 - span(p, 1.4, 2.1)], [x + 0.17, 7]], 0.1); }
}
