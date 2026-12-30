/** Eriador aus der Nähe: ältere Entdeckungen und Streu-Elemente, die bei 8x bis 24x aufgeklebt oder grob wirkten, neu gezeichnet. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";

import { clip, line, nature, offset, oval, rect, shape } from "../../hires_kit.js";
import { fallenBlocks, mossy, oldWall, outcrop } from "../../hires_masonry.js";
import { HAZE, PALE, THIN, any, blades, fire, ground, person, r, shade, side, stone, wisp } from "./nah_kit.js";
import { dryingShed, dunlandHamlet, eregionForge, fenHut, ferry, flock, gulls, iceWreck, maggotFarm, pilgrims, rangerCamp, swanShip } from "./nah_drei.js";
import { beryl, himling, hillTower, kingsGrave, londDaer, outworks, trollClub, trollDen, vornCliffs } from "./nah_zwei.js";
import { blueFall, dwarfGate, dwarfMine, mountGram } from "./nah_tal.js";

/** Zeigt nur, wo man klicken kann. Die Sache selbst steht in der Zeichnung des Ortes (nah_orte.js). */
export const anchor = (p) => p.add(0, T.STONE_L, oval(0, 0, 0.3, 0.2, 6));




/** Lichtung des Freudenfeuers: weite Narbe im Wald, verkohlte Stümpfe, dazwischen Nesseln, Disteln und hohes Gras. */
function bonfireScar(p) {
  ground(p, 0, 0.2, 8.6, 2.6, T.EARTH); ground(p, 0.4, 0.1, 4.6, 1.5, T.ASH, HAZE);
  for (const [x, y, w, h] of [[-5.4, -1.2, 1.3, 1.1], [-1.6, -1.9, 1.6, 1.4], [3.4, -1.5, 1.2, 0.8], [6.3, 0.4, 1.5, 1.2], [-6.8, 0.9, 1.1, 0.7]]) {
    shade(p, x, y, w * 0.7, 0.2); p.group(); const j = () => r(p, -0.12, 0.12); shape(p, 0, T.BARK_D, [[x - w * 0.72, y + 0.12], [x - w * 0.46, y - h * 0.4], [x - w * 0.4, y - h + j()], [x - w * 0.12, y - h - 0.35 + j()], [x + w * 0.1, y - h + 0.1], [x + w * 0.42, y - h - 0.12 + j()], [x + w * 0.46, y - h * 0.4], [x + w * 0.74, y + 0.12]], 0.1);
    p.add(2, T.TOWER_D, [[x + w * 0.08, y - h + 0.1], [x + w * 0.42, y - h - 0.05], [x + w * 0.46, y - h * 0.4], [x + w * 0.7, y + 0.1], [x + w * 0.14, y + 0.1]]); for (let i = 0; i < 3; i++) line(p, 3, T.ASH, [[x - w * 0.34 + i * w * 0.22, y - h * 0.8], [x - w * 0.4 + i * w * 0.24, y - 0.1]], 0.06, 0.03);
  }
  p.group(); for (const q of [[[-3.6, 0.9], [-1, 0.2], [1.4, 0.1]], [[1, 1.3], [3, 0.7], [4.8, 0.8]]]) { line(p, 0, T.INK, q, 0.52, 0.34); line(p, 1, T.TOWER_D, q, 0.4, 0.24); line(p, 2, T.ASH, q.map(([x, y]) => [x, y - 0.12]), 0.1, 0.04, THIN); }
  for (const [x, y] of [[-4.2, 0.4], [-0.4, 1.4], [2.4, -0.4], [5, 1.5], [-2.6, -0.8]]) { p.group(); for (let i = 0; i < 3; i++) { const a = x + r(p, -0.5, 0.5), h = r(p, 1, 1.9); line(p, 0, T.LEAF_D, [[a, y], [a + 0.1, y - h]], 0.09, 0.04); for (let k = 1; k < 5; k++) for (const s of [-1, 1]) line(p, 1, T.LEAF_M, [[a + 0.03 * k, y - h * k * 0.2], [a + s * 0.36, y - h * k * 0.2 - 0.14]], 0.12, 0.02); if (i === 0) p.add(2, T.ROOF_B, oval(a + 0.1, y - h - 0.08, 0.13, 0.16, 7), THIN); } } // Nesseln, eine Distel
  blades(p, -9, 9, 2, 46, 1.4, [T.LEAF_D, T.THATCH_D, T.MOSS]); blades(p, -8, 8, -2, 26, 1.1, [T.LEAF_D, T.THATCH_D]);
}

/** Lager der Lossoth: Schneehütten mit Windfang aus Blöcken, Trockengestell, Schlitten und Netz. */
function lossothCamp(p) {
  ground(p, 0, 1, 11, 2, T.SNOW_S);
  const hut = (x, y, rx, ry, s) => {
    const f = fx({ foot: { y: y + 0.2, len: ry * 0.3 } }), dome = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI; return [x - Math.cos(a) * rx * (1 + 0.03 * Math.sin(i * 2.3)), y - Math.sin(a) * ry]; });
    p.group(); p.add(0, T.SHADOW, oval(x + rx * 0.4, y + 0.1, rx * 1.05, 0.5, 14), HAZE); p.add(1, T.TOWER_M, offset(dome, 0.07), f); p.add(2, T.SNOW, dome, f); p.add(3, T.SNOW_S, clip(dome, x + rx * 0.34, y - ry, x + rx * 0.1, y), f);
    for (let k = 1; k < 5; k++) { const v = k / 5.2, w = rx * Math.sqrt(1 - v * v), row = Array.from({ length: 9 }, (_, i) => { const u = -1 + i / 4; return [x + u * w, y - ry * v + 0.16 * (1 - u * u)]; }); line(p, 4, T.ROCK_M, row, 0.06, 0.05, PALE); for (let i = 0; i < 6; i++) { const u = -0.8 + i * 0.32 + (k % 2) * 0.14; line(p, 4, T.ROCK_M, [[x + u * w, y - ry * v + 0.12], [x + u * w * 1.06, y - ry * v + ry * 0.2]], 0.05, 0.04, PALE); } }
    const gx = x + s * rx * 0.86, g = [[gx - 0.9, y + 0.3], [gx - 0.8, y - 0.7], [gx - 0.3, y - 1.15], [gx + 0.4, y - 1.1], [gx + 0.85, y - 0.6], [gx + 0.95, y + 0.3]]; p.group(); shape(p, 0, T.SNOW, chaikin(g, 1), 0.08); p.add(2, T.SNOW_S, clip(chaikin(g, 1), gx + 0.3, -9, gx + 0.2, 9)); p.add(3, T.TOWER_D, chaikin([[gx - 0.45, y + 0.3], [gx - 0.4, y - 0.4], [gx, y - 0.7], [gx + 0.4, y - 0.4], [gx + 0.45, y + 0.3]], 1)); p.add(4, T.BARK, [[gx - 0.42, y - 0.3], [gx, y - 0.68], [gx + 0.05, y + 0.1], [gx - 0.3, y + 0.3]], THIN); // Fell vor dem Eingang
  };
  hut(6.6, -0.4, 3, 2.1, -1); hut(-6.8, 0.2, 3.2, 2.3, 1); hut(0.8, -1.4, 3.6, 2.6, -1); wisp(p, 1, -4, 2.6);
  p.group(); for (const x of [-3.6, -1.1]) { line(p, 0, T.BARK_D, [[x - 0.35, 1.4], [x, -1.4]], 0.13, 0.1); line(p, 0, T.BARK_D, [[x + 0.4, 1.4], [x, -1.4]], 0.13, 0.1); } line(p, 1, T.BARK, [[-3.9, -1.2], [-0.8, -1.3]], 0.12); for (let i = 0; i < 6; i++) { const x = -3.4 + i * 0.44; shape(p, 2, i % 2 ? T.STONE : T.ROCK_M, chaikin([[x, -1.2], [x + 0.14, -0.7], [x + 0.03, -0.15], [x + 0.14, 0.08], [x - 0.14, 0.08], [x - 0.03, -0.15], [x - 0.13, -0.7]], 1), 0.05); } // Fische
  p.group(); line(p, 0, T.BARK_D, [[2.6, 2], [6.8, 1.9], [7.7, 1.3]], 0.13, 0.09); line(p, 0, T.BARK_D, [[2.9, 1.7], [7, 1.6], [7.8, 1.1]], 0.11, 0.08); for (const x of [3.4, 4.6, 5.8]) line(p, 1, T.BARK, [[x, 1.95], [x, 1.35]], 0.1); shape(p, 2, T.BARK_L, [[2.8, 1.4], [6.9, 1.3], [6.9, 1.12], [2.8, 1.2]], 0.06); shape(p, 3, T.BARK, chaikin([[3.2, 1.2], [3.3, 0.6], [4.4, 0.4], [5.6, 0.6], [5.8, 1.14]], 1), 0.07); line(p, 5, T.WHITE_D, [[3.9, 1.2], [4.1, 0.44]], 0.07); line(p, 5, T.WHITE_D, [[5, 1.2], [5, 0.5]], 0.07);
  fire(p, 0.4, 1.7, 0.6); person(p, -0.7, 1.8, 2.5, 1, T.BARK_L, { hood: true, pose: "sit", legs: T.STONE }); person(p, 1.8, 1.9, 2.6, -1, T.STONE, { hood: true, legs: T.BARK }); person(p, 8.6, 1.4, 2.6, -1, T.BARK, { hood: true, pose: "bend", legs: T.STONE_L });
}


/** Aufgebrochenes Hügelgrab: flacher Rasenhügel, niedriger Gang aus Steinplatten, kalte Luft davor. */
function openBarrow(p) {
  const f = fx({ foot: { y: 1.2, len: 3.4 } }), c = chaikin([[-10, 1.2], [-7.4, -2.6], [-3, -5.4], [1.4, -6], [6, -4], [10, 1.2]], 2);
  p.group(); p.add(0, T.INK, offset(c, 0.13), f); p.add(1, T.HILL_M, c, f); p.add(2, T.HILL_D, clip(c, 4, -7, 1.6, 2), f); for (let i = 0; i < 60; i++) { const u = r(p, -0.86, 0.86), y = -5.4 * (1 - u * u) * r(p, 0.1, 0.96); line(p, 3, any(p, [T.LEAF_D, T.MOSS, T.THATCH_D]), [[u * 9, y], [u * 9 + 0.3, y - 0.7]], 0.11, 0.02, THIN); }
  p.group(); p.add(0, T.BARK_D, chaikin([[-3, 1.2], [-2.4, -2.4], [0, -3.4], [2.4, -2.2], [3, 1.2]], 1), THIN); p.add(1, T.INK, [[-1.5, 1.2], [-1.2, -1.8], [1.2, -1.8], [1.5, 1.2]]); p.add(2, T.MIST, oval(0, 0, 0.9, 1.2, 12), HAZE);
  for (const [x, w, h, l] of [[-2.1, 1.1, 3.2, 0.2], [2.1, 1.1, 3.1, -0.2], [-3.6, 1, 1.7, -0.3], [3.7, 0.9, 1.4, 0.3]]) { p.group(); const q = [[x - w / 2, 1.3], [x - w * 0.4 + l, 1.3 - h * 0.8], [x + l, 1.3 - h], [x + w * 0.44 + l, 1.3 - h * 0.86], [x + w / 2, 1.3]]; shape(p, 0, T.STONE, q, 0.12); p.add(2, T.ROCK_D, [q[2], q[3], q[4], [x + 0.1, 1.3]], THIN); }
  p.group(); shape(p, 0, T.STONE_L, [[-2.9, -1.6], [-2.6, -2.7], [2.5, -3], [3, -1.8]], 0.13); p.add(2, T.STONE, [[-2.9, -1.6], [-2.8, -2], [2.9, -2.2], [3, -1.8]], THIN); mossy(p, -1.2, -2.7, 1.3, 0.24); shape(p, 1, T.STONE, [[2.6, 2.2], [3.2, 1], [5.6, 1.2], [5.4, 2.4]], 0.12); // die Verschlussplatte liegt daneben
  p.group(); line(p, 0, T.GOLD, [[-0.9, 1.9], [-0.5, 1.75], [-0.2, 1.95]], 0.13, 0.1); p.add(0, T.GOLD, oval(0.7, 2, 0.2, 0.1, 9)); p.add(0, T.ROOF_B, oval(1.2, 1.85, 0.1, 0.07, 7)); line(p, 0, T.STONE_L, [[-2.6, 2.3], [-1.2, 2.05]], 0.13, 0.03); // Schmuck und eine Klinge im Gras
  blades(p, -9.6, -1.6, 1.7, 30, 1.1, [T.LEAF_D, T.MOSS, T.THATCH_D]); blades(p, 1.6, 9.6, 1.9, 30, 1.1, [T.LEAF_D, T.MOSS, T.THATCH_D]);
}


// ---------------------------------------------------------------------------------------------- Streu-Elemente
/** Feuchte Senke: dunkler Moosboden, das Wasser steht nur in schmalen Schlitzen zwischen Bulten. */
function wetHollow(p, cotton = true) {
  const s = side(p); ground(p, 0, 0, 6.4, 1.7, T.MOSS); ground(p, s * 1, 0.1, 4, 0.9, T.LEAF_D, HAZE); p.group();
  for (let i = 0; i < 4; i++) { const x = r(p, -3.8, 3.8), y = r(p, -0.7, 0.8), w = r(p, 0.8, 2); p.add(0, T.EARTH, chaikin(blob(x, y, w * 1.06, w * 0.16 + 0.1, 11, p.rng, 0.25), 1), PALE); p.add(1, T.WATER, chaikin(blob(x, y + 0.03, w, w * 0.14 + 0.05, 11, p.rng, 0.25), 1), fx({ a: 0.75 })); }
  for (let i = 0; i < 6; i++) { const x = r(p, -5, 5), y = r(p, -0.8, 1.2); blades(p, x - 0.5, x + 0.5, y, 7, r(p, 0.8, 1.5), [T.MOSS, T.THATCH_D, T.LEAF_D], 0.08); }
  if (cotton) { p.group(); for (let i = 0; i < 6; i++) { const x = r(p, -4, 4), y = r(p, -0.6, 0.8); line(p, 0, T.THATCH_D, [[x, y], [x + 0.1, y - 1]], 0.05, 0.03); p.add(1, T.WHITE_D, oval(x + 0.13, y - 1.05, 0.13, 0.1, 6), THIN); } }
}
/** Alter Windwurf in den Trollhöhen: grau und halb eingesunken, Moos, junge Triebe, dazu loses Astwerk. */
function windfall(p) {
  const s = side(p), len = r(p, 4.4, 6.4), t = r(p, -0.14, 0.14), pt = (f, d = 0) => [s * (f - 0.5) * len, (f - 0.5) * len * t - 0.3 + d];
  ground(p, 0, 0.2, len * 0.6, 0.8, T.MOSS); p.group(); const q = [pt(0), pt(0.4, -0.06), pt(1, 0.12)]; line(p, 0, T.INK, q, 0.96, 0.44); line(p, 1, T.ROCK_D, q, 0.8, 0.3); line(p, 2, T.ASH, q.map(([x, y]) => [x, y + 0.2]), 0.34, 0.12, THIN); line(p, 2, T.STONE, q.map(([x, y]) => [x, y - 0.24]), 0.16, 0.05, THIN);
  for (const f of [0.12, 0.3, 0.52]) p.add(3, T.MOSS, chaikin(blob(...pt(f, -0.3), r(p, 0.4, 0.8), 0.17, 8, p.rng, 0.3), 1)); for (const f of [0.6, 0.8]) { const [x, y] = pt(f, -0.2), h = r(p, 0.6, 1.3); line(p, 1, T.ROCK_D, [[x, y], [x + s * h * 0.5, y - h * 0.7], [x + s * h * 0.6, y - h]], 0.2, 0.04); }
  const [x, y] = pt(0); for (let i = 0; i < 5; i++) { const a = -1.5 + i * 0.7; line(p, 0, T.BARK_D, [[x, y], [x - s * Math.cos(a) * 0.6, y + Math.sin(a) * 0.5], [x - s * Math.cos(a) * r(p, 0.8, 1.2), y + Math.sin(a) * 0.9]], 0.26, 0.05); }
  blades(p, -len * 0.55, len * 0.55, 0.35, 24, 0.9); for (let i = 0; i < 2; i++) { const a = r(p, -2.4, 2.4); p.group(); for (const d of [-0.7, -0.25, 0.25, 0.7]) line(p, 0, T.LEAF_M, [[a, 0.6], [a + d * 0.5, 0], [a + d, -0.1]], 0.14, 0.03); }
}
/** Pfütze in der Wagenspur: Himmel spiegelt sich matt, der Rand ist aufgeweicht. */
function rutPuddle(p) {
  const w = r(p, 1.1, 1.9); ground(p, 0, 0, w * 1.7, w * 0.5, T.EARTH, fx({ soft: true, a: 0.6 })); p.group(); const q = chaikin(blob(0, 0, w, w * 0.22, 12, p.rng, 0.28), 1);
  p.add(0, T.BARK, offset(q, 0.07), PALE); p.add(1, T.WATER, q, THIN); p.add(2, T.STONE_L, chaikin(blob(-w * 0.2, -0.04, w * 0.5, w * 0.08, 8, p.rng, 0.3), 1), PALE); for (const y of [-0.42, 0.42]) line(p, 0, T.BARK, [[-w * 1.8, y * w * 0.5], [0, y * w * 0.62], [w * 1.8, y * w * 0.5]], 0.09, 0.05, PALE); blades(p, -w * 1.2, w * 1.2, w * 0.3, 7, 0.5);
}

export const REDRAW = {
  "eriador-blaue-berge-wasserfall": { draw: blueFall, x: 2648, y: 1229, scale: 0.62, up: 16.5, down: 2.8, half: 9, on: "any" },
  "eriador-zwergenhallen-blaue-berge": { draw: dwarfGate, x: 2655, y: 1044, scale: 0.62, up: 10.6, down: 3, half: 12.4 },
  "eriador-eryn-vorn-steilkueste": { draw: vornCliffs, x: 2826.4, up: 11.5, down: 3.6, half: 13 },
  "eriador-lichtung-freudenfeuer": { draw: bonfireScar, x: 3112, y: 1067, up: 5, down: 2.5, half: 10 },
  "eriador-lossoth-lager": { draw: lossothCamp, up: 7.5, down: 3, half: 12 },
  "eriador-vorwerke-carn-dum": { draw: outworks, up: 11, down: 3, half: 14 },
  "eriador-huenengrab-huegelgraeber": { draw: openBarrow, up: 7, down: 3, half: 10.5 },
  "eriador-trollhoehle": { draw: trollDen, up: 6.4, down: 3, half: 10.8 },
  "eriador-bilbos-gartentor": { draw: anchor, x: 2987.4, y: 1030, up: 3, down: 1, half: 4, on: "any", place: "Hobbiton", clear: false }, // stand 15 Daten-Pixel südlich von Beutelsend auf der Wiese
  "stimmung-etten-moor": { draw: (p) => wetHollow(p), every: 24 }, "stimmung-enedwaith-moor": { draw: (p) => wetHollow(p) }, "stimmung-grabhuegel-moor": { draw: (p) => wetHollow(p, false) },
  "stimmung-trollhoehen-totholz": { draw: windfall, every: 34 }, "stimmung-nah-pfuetze": { draw: rutPuddle },
  // Runde 2
  "eriador-himling": { draw: himling, up: 12.4, down: 3.2, half: 14, source: "Nachrichten aus Mittelerde, Einleitung und Karte (belegt: Himling als Gipfel des Himring; ergänzt: Zustand der Mauern)" },
  "eriador-lond-daer": { draw: londDaer, up: 9, down: 3.6, half: 14.2 },
  "eriador-arveduis-eishoehle": { draw: dwarfMine, up: 5, down: 2.8, half: 6 },
  "eriador-koenigsgruft-fornost": { draw: kingsGrave, up: 8, down: 2.4, half: 7.8 },
  "eriador-wachturm-amon-sul-vorposten": { draw: hillTower, up: 10, down: 2.6, half: 7.8 },
  "eriador-gram-berg": { draw: mountGram, x: 3543, y: 829, scale: 0.85, up: 8.4, down: 4, half: 9 },
  "eriador-ettentoeden-keule": { draw: trollClub, x: 3578, y: 911, up: 4.6, down: 3.8, half: 9.6 },
  "eriador-zerbrochene-bruecke-tharbad": { draw: anchor, up: 3, down: 2, half: 4 }, // steht jetzt in der Zeichnung von Tharbad
  "eriador-glorfindels-beryll": {
    draw: beryl, x: 3503, y: 1048.1, days: [18, 21], stage: 6, // am Brückenkopf, auf der Brücke würde der Ort ihn verdecken
    up: 1.4, down: 0.8, half: 1.6,
    text_de: "Ein blassgrüner Edelstein liegt auf der Letzten Brücke. Glorfindel hat hier drei Reiter vertrieben und ihn als Zeichen zurückgelassen, dass der Übergang frei ist. Zwei Tage später findet ihn Streicher.",
    text_en: "A pale green jewel lies on the Last Bridge. Glorfindel drove three Riders from here and left it as a sign that the crossing is safe. Two days later Strider finds it.",
  },
  // Runde 3
  "eriador-bockenburger-faehre": {
    draw: ferry, x: 3076, y: 1089.3, scale: 0.5, up: 6, down: 3, half: 9, on: "any",
    text_de: "Ein breiter Steg mit weißen Pollern, zwei Laternen, ein flacher Prahm: Hier setzen die Bockländer über den Brandywein. Merry stößt mit der Stange ab, und am anderen Ufer bleibt ein schwarzer Schatten zurück.",
    text_en: "A broad landing-stage with white bollards, two lamps and a flat ferry-boat: here the Bucklanders cross the Brandywine. Merry pushes off with a pole, and a black shape is left behind on the far bank.",
  },
  "eriador-schwanenschiff-lhun": { draw: swanShip, x: 2550, y: 1095, scale: 0.6, up: 18, down: 3, half: 13 },
  "eriador-pilger-turmberge": {
    draw: pilgrims, scale: 0.56, up: 6.4, down: 2.2, half: 8, name_de: "Elben auf dem Weg nach Westen", name_en: "Elves on the Westward Road",
    text_de: "Immer öfter ziehen Elben durch das Auenland nach Westen, zu den Anfurten. Sie reisen am liebsten in der Dämmerung und kommen nicht zurück.",
    text_en: "More and more often Elves pass westward through the Shire on their way to the Havens. They travel by twilight, and they do not come back.",
  },
  "eriador-waldlaufer-lager-gruenweg": { draw: rangerCamp, scale: 0.56, up: 6, down: 2.6, half: 8.4 },
  "eriador-mueckenwasser-huette": { draw: fenHut, x: 3264, y: 1024, up: 6, down: 3, half: 8.6 },
  "eriador-elbenschmiede-eregion": {
    draw: eregionForge, scale: 0.6, up: 9.6, down: 2.8, half: 9.6,
    text_de: "Unter Stechpalmen steht noch der Giebel eines Hauses, davor eine kalte Esse. In Eregion schmiedeten die Elben um Celebrimbor die Ringe, bis Sauron das Land verwüstete.",
    text_en: "Beneath the hollies the gable of a house still stands, with a cold hearth before it. In Eregion Celebrimbor's Elven-smiths made the Rings, until Sauron laid the land waste.",
    source: "Der Herr der Ringe, Buch II, Kapitel 2 und 3, und Anhang B (ergänzt: diese Ruine)",
  },
  "eriador-dunlaender-weiler": { draw: dunlandHamlet, scale: 0.6, up: 10.6, down: 3.2, half: 14.2 },
  "eriador-schafherde-auenland": {
    draw: flock, x: 2945, y: 1006, up: 5, down: 2.4, half: 9.6,
    text_de: "Hinter einer bemoosten Trockenmauer grast eine Herde, der Hirte lehnt am Stab. So friedlich ist das Auenland, weil andere an seinen Grenzen wachen.",
    text_en: "Behind a mossy drystone wall a flock grazes while the shepherd leans on his crook. The Shire is so peaceful because others keep watch on its borders.",
  },
  "eriador-pfeifenkraut-langgrund": { draw: dryingShed, up: 6.4, down: 2.6, half: 10.8, source: "Der Herr der Ringe, Prolog, Abschnitt 2 (ergänzt: der Trockenschuppen)" },
  "eriador-bauernhof-maggot": { draw: maggotFarm, x: 3053, y: 1088, up: 15, down: 3.4, half: 13 },
  "eriador-schiffswrack-forochel": { draw: iceWreck, scale: 0.62, up: 12.6, down: 3, half: 14 },
  "eriador-kuestenmoewen-lhun": { draw: gulls, up: 8.4, down: 2, half: 7.6 },
};
