/** Entdeckungen und Streu-Elemente, Bereich Mordor, Rhûn und Harad. Felder und Regeln: ../README.md. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, domeRing, line, oval, rect, rubble, shape, soil, tufts } from "../../hires_kit.js";
import { span } from "../../hires_hamlet.js";
import { pileVillage } from "./doerfer.js";
import { blueStaves, corsairYard, freeFields, morgulFlowers, oldHelm, spiderLarder, starPool, trackers, variagCamp, wineRafts } from "./funde.js";
import { battlePlain, relic, saltRakers, siegeWreck } from "./ebene.js";
import { armyOfTheWest, blackTomb, eastDwarfHall, forges, grainQuay, milestone, orcColumn, trickle, wagonFort, wildOliphaunts } from "./szenen.js";
import { aurochs, camel, dust, orc, ox, placed, prints, ruts, southron, thrall, tube, turned } from "./wesen.js";

/** Uraltes Kriegstier mit Turm, Bogenschützen und Fußvolk. */
function mumak(p) {
  soil(p, 0, 0.6, 14, 2.4, T.SAND_D);
  prints(p, [[-17, 1.6], [-11, 1.2], [-6, 1.4]], 2.2, 1.1, T.BARK);
  dust(p, -9.6, -0.8, 4.6, 1.9, T.SAND_D); dust(p, -14, -1.4, 3.6, 2.2, T.SAND_D);
  p.group(); p.add(0, T.SHADOW, oval(1.4, 0.3, 10.4, 1.3, 16));
  const hide = T.STONE, deep = T.ROCK_D;
  for (const l of [[[4.6, -7, 3.4], [6.6, -3.8, 2.4], [7.3, -1.2, 2.1], [7.3, -0.3, 2.6]], [[-4, -7, 4], [-3, -3.8, 2.5], [-3.6, -1.2, 2.1], [-3.6, -0.3, 2.6]]]) shape(p, 0, deep, tube(l), 0.2); // ferne Beine
  shape(p, 0, T.BARK_L, tube([[8.8, -8.4, 0.9], [11.4, -5.2, 0.9], [14.8, -4.2, 0.7], [17.4, -5.6, 0.45], [18.6, -8, 0.08]], 2), 0.16); // ferner Stoßzahn
  p.group();
  shape(p, 0, deep, tube([[-7.8, -9.4, 0.7], [-9, -7, 0.4], [-8.8, -4.4, 0.35], [-9, -3, 0.9], [-8.8, -2, 0.1]]), 0.14);
  for (const l of [[[-5.4, -7.6, 5], [-6.1, -4.2, 3], [-5.7, -1.4, 2.4], [-5.7, 0, 3]], [[3.6, -7.4, 3.8], [4.1, -3.8, 2.8], [3.8, -1.4, 2.4], [3.8, 0, 3]]]) shape(p, 0, hide, tube(l), 0.24);
  for (const x of [-5.4, 4]) { p.add(2, deep, tube([[x + 0.9, -6, 0.8], [x + 0.8, -3.4, 0.9], [x + 0.9, -0.2, 0.9]])); for (const y of [-4.4, -3.7, -3]) line(p, 3, T.HATCH, [[x - 1.5, y], [x - 0.2, y + 0.3], [x + 1, y - 0.1]], 0.14, 0.04); for (const d of [-1, -0.3, 0.4]) p.add(3, T.SAND_D, domeRing(x + d, 0, 0.3, 0.4, 5)); }
  shape(p, 4, hide, chaikin([[-8, -5.6], [-8.6, -8.6], [-7.4, -11.2], [-4.4, -12.6], [-0.6, -12.2], [3.2, -13], [6, -12.4], [7, -8.4], [5.2, -5.6], [1.4, -4.6], [-3, -4.8], [-6, -5]], 2), 0.28);
  p.add(6, deep, chaikin([[-8, -6], [-5, -6.4], [0, -6], [4.6, -6.6], [5.2, -5.6], [1.4, -4.6], [-3, -4.8], [-6, -5]], 1));
  for (const c of [[[-7.6, -10], [-6.8, -8.2], [-7.4, -6.4]], [[-6.6, -11], [-5.4, -8.6], [-5.8, -6.4]], [[-3.4, -7.2], [-1.2, -6.4], [1.2, -7]], [[-2.4, -6.2], [0, -5.6], [2, -6.1]], [[2.6, -9.6], [3.6, -8], [3, -6.4]], [[-7.9, -8.6], [-6.4, -7.4], [-6.6, -5.8]], [[4.4, -8.8], [5.4, -7.4], [5, -6.2]], [[-4.4, -6.4], [-3, -5.7], [-1.6, -5.9]]]) line(p, 7, T.HATCH, c, 0.18, 0.04);
  // Kriegsturm: Balken, Häute und Schilde, in drei Lagen gezurrt
  p.group();
  shape(p, 0, T.ROOF_RD, [[-6.8, -12], [3.6, -12.8], [4.4, -8.6], [3.4, -7.4], [2.4, -8.4], [1, -6.8], [-0.6, -8], [-2.2, -6.6], [-3.8, -7.8], [-5.4, -6.8], [-6.4, -8.2], [-7.2, -8]], 0.2); // zerrissene Decke
  line(p, 2, T.TOWER_M, [[-7, -9.2], [-2, -8.6], [4.2, -9.6]], 0.5); for (let i = 0; i < 7; i++) p.add(3, T.GOLD_D, [[-6.6 + i * 1.5, -9.9 + Math.abs(i - 3) * -0.06], [-5.9 + i * 1.5, -11], [-5.2 + i * 1.5, -9.9 + Math.abs(i - 3) * -0.06]]);
  for (const x of [-4.6, 1.6]) line(p, 3, T.BARK_D, [[x, -12.6], [x + 0.1, -8.4], [x + 0.3, -5]], 0.3); // Bauchgurte
  p.group();
  for (const [a, b] of [[-6.4, -5.2], [-2.6, -2.4], [1, 0.6], [4, 2.8]]) line(p, 0, T.BARK_D, [[a, -12.2], [b, -20]], 0.42, 0.3);
  shape(p, 1, T.BARK, [[-7.2, -12.2], [4.8, -13], [4.6, -15.8], [-6.8, -15.2]], 0.24); p.add(3, T.BARK_D, [[1, -12.8], [4.8, -13], [4.6, -15.8], [1.4, -15.6]]);
  for (const [x, t] of [[-5.8, T.STONE], [-3.8, T.ROOF_R], [-1.7, T.EARTH], [0.4, T.TOWER_M], [2.5, T.ROOF_RD]]) { shape(p, 4, t, oval(x, -13.9 - (x + 6) * 0.05, 0.98, 1.2, 12), 0.14); p.add(6, T.GOLD_D, oval(x - 0.05, -14 - (x + 6) * 0.05, 0.28, 0.34, 7)); } // Schilde an der Brüstung
  for (const [x, s, tone] of [[-4.8, -1, T.ROOF_R], [-1.6, 1, T.EARTH], [1.8, 1, T.ROOF_RD]]) southron(p, x, -14.9, 0.25, s, { robe: tone, scarf: T.TOWER_M, pose: "reach" });
  p.group();
  line(p, 0, T.BARK_L, chaikin([[2.6, -18.4], [3.4, -17.4], [3.3, -16.2], [2.5, -15.3]], 1, false), 0.16, 0.08); // gespannter Bogen
  shape(p, 1, T.BARK_L, [[-6.8, -15], [4.6, -15.6], [4.6, -15.1], [-6.8, -14.5]], 0.14);
  shape(p, 1, T.BARK, [[-5.8, -18.6], [3.4, -19], [3.3, -20.3], [-5.6, -19.9]], 0.2); p.add(3, T.BARK_D, [[0.8, -18.8], [3.4, -19], [3.3, -20.3], [1, -20.2]]); for (let i = 0; i < 6; i++) line(p, 4, T.HATCH, [[-4.8 + i * 1.5, -18.7], [-4.7 + i * 1.45, -20]], 0.1);
  southron(p, -2.6, -19.6, 0.22, 1, { robe: T.TOWER_M, scarf: T.ROOF_R, spear: true });
  p.group(); line(p, 0, T.BARK_D, [[1.6, -19.8], [1.8, -25.4]], 0.22); shape(p, 1, T.ROOF_R, [[1.8, -25.2], [-0.6, -24.8], [-2.6, -25.4], [-1.8, -24.3], [-3.2, -23.4], [-0.8, -23.2], [1.8, -23]], 0.14); line(p, 3, T.TOWER_M, chaikin([[1.2, -24.2], [0.4, -24.6], [-0.4, -23.9], [-1.4, -24.4]], 1, false), 0.32, 0.12); // Schlange
  // Kopf, Rüssel, Stoßzähne
  p.group();
  shape(p, 0, hide, tube([[10, -9.6, 2.6], [11.5, -7.2, 1.9], [12, -4.6, 1.4], [11.4, -2.2, 1], [11.9, -0.9, 0.7], [13, -0.8, 0.4]], 2), 0.24);
  for (let i = 0; i < 7; i++) line(p, 2, T.HATCH, [[10.7 + i * 0.16 - 0.5, -8 + i * 0.8], [11.5 + i * 0.12 + 0.3, -8.2 + i * 0.8]], 0.12, 0.05);
  shape(p, 3, hide, chaikin([[5, -12.4], [6.4, -14.8], [8.6, -15.2], [10.4, -13.6], [11.4, -10.8], [10.8, -8.6], [8.6, -7.2], [6, -7.6], [4.8, -9.6]], 2), 0.26);
  p.add(5, T.STONE_L, chaikin([[6.6, -14.2], [8.4, -14.8], [9.8, -13.4], [8.6, -12.8], [7, -13.2]], 1)); p.add(5, deep, chaikin([[6, -7.8], [8.6, -7.4], [10.8, -8.8], [10.4, -9.8], [8, -8.8], [6, -9.4]], 1));
  p.add(6, T.HATCH, blob(9.5, -11.2, 0.7, 0.55, 8, p.rng, 0.1)); line(p, 7, T.INK, [[9.2, -11.1], [9.8, -11.3]], 0.2, 0.08); // Auge tief im Schatten der Falten
  for (const c of [[[8.6, -10.2], [9.4, -9.9], [10.2, -10.3]], [[7.4, -12.6], [7.9, -11], [7.6, -9.4]], [[8.8, -12.6], [9.8, -12.4], [10.6, -11.6]]]) line(p, 7, T.HATCH, c, 0.16, 0.04);
  shape(p, 7, T.ROOF_RD, [[6.8, -14.9], [9, -15.1], [10.9, -12.6], [10.2, -12.5], [9.4, -13.8], [8, -13.6]], 0.14); // Stirnriemen
  shape(p, 8, T.WHITE_D, tube([[9, -8.2, 1.2], [10.6, -5, 1.15], [14, -3, 0.95], [17.4, -4, 0.65], [19.4, -7, 0.35], [19.6, -8.8, 0.06]], 2), 0.18);
  p.add(10, T.STONE, tube([[9.4, -7.4, 0.4], [10.9, -4.6, 0.5], [14, -2.72, 0.4], [17.2, -3.7, 0.2]], 1)); for (const [x, y] of [[11.4, -4.3], [13.6, -3.1]]) line(p, 11, T.GOLD_D, [[x - 0.2, y - 0.7], [x + 0.3, y + 0.6]], 0.36); // Ringe um den Zahn
  shape(p, 9, hide, chaikin([[6.6, -12.8], [4.2, -13.4], [2.4, -11.6], [2.4, -8.8], [3.6, -6], [4.6, -5.6], [5, -6.6], [6, -7.4], [6.4, -9.4], [7, -11.2]], 1), 0.22); // Ohr, am Rand eingerissen
  p.add(11, deep, chaikin([[4.4, -12.4], [3.2, -11.2], [3.2, -8.8], [4.2, -6.4], [5.2, -7.8], [5.4, -10.4]], 1)); for (const c of [[[5.8, -12], [4.2, -9.8], [4, -7.4]], [[6, -11.4], [5, -9.2]]]) line(p, 12, T.HATCH, c, 0.14, 0.04);
  // Fußvolk als Maß
  southron(p, -10.6, 1.6, 0.25, 1, { robe: T.ROOF_R, scarf: T.TOWER_M, spear: true }); southron(p, -8, 2.4, 0.26, 1, { robe: T.TOWER_M, scarf: T.ROOF_R, spear: true }); southron(p, 8.4, 2.2, 0.26, 1, { robe: T.ROOF_RD, scarf: T.TOWER_M, spear: true }); southron(p, 15, 1.2, 0.25, 1, { robe: T.EARTH, scarf: T.ROOF_R, spear: true });
}

/** Was am Weg liegen bleibt: Zugtier im Geschirr, Brustkorb eines großen Tiers, gefallener Krieger. */
function bones(p, v) {
  const form = v % 3, s = v % 2 ? 1 : -1, at = (pts) => pts.map(([a, b, ...c]) => [a * s, b, ...c]);
  p.add(0, T.SHADOW, oval(0.3, 0.2, form === 1 ? 3.6 : 3, 0.55, 10));
  if (form === 0) {
    line(p, 1, T.BARK_D, at([[-3.6, 0.5], [2.6, -0.2]]), 0.24); shape(p, 1, T.BARK, oval(-2.6 * s, -0.5, 0.95, 1, 12), 0.12); p.add(3, T.EARTH, oval(-2.6 * s, -0.5, 0.6, 0.64, 10)); for (const a of [0.3, 1.4, 2.4]) line(p, 4, T.BARK_D, [[-2.6 * s, -0.5], [-2.6 * s + Math.cos(a) * 0.8, -0.5 - Math.sin(a) * 0.8]], 0.14);
    for (let i = 0; i < 5; i++) line(p, 3, T.WHITE_D, at([[-0.9 + i * 0.5, 0.3], [-1.2 + i * 0.5, -0.7 - (i === 2 ? 0.3 : 0)], [-0.7 + i * 0.52, -1.15]]), 0.2, 0.07);
    shape(p, 5, T.WHITE_D, at(chaikin([[1.7, -0.5], [2.4, -0.9], [2.9, -0.5], [3.4, 0.4], [3, 0.6], [2.2, 0.2]], 1)), 0.1); line(p, 7, T.STONE_L, at(chaikin([[2.3, -0.8], [2, -1.6], [2.8, -2]], 1, false)), 0.24, 0.05); p.add(7, T.BARK_D, at([[2.5, -0.4], [2.8, -0.3], [2.7, 0]]));
  } else if (form === 1) {
    for (let i = 0; i < 6; i++) { const x = -2.8 + i * 1, h = [1.4, 2, 2.3, 2, 1.5, 0.9][i]; line(p, 1, i % 2 ? T.STONE_L : T.WHITE_D, at(chaikin([[x, 0.3], [x - 0.5, -h * 0.6], [x + 0.1, -h], [x + 0.8, -h * 0.9]], 1, false)), 0.36, 0.08); }
    p.add(2, T.THATCH_D, chaikin([[-3.4, 0.5], [-1.6, -0.3], [0.6, 0], [2.6, -0.4], [3.6, 0.5]], 1)); // angewehter Staub
  } else {
    line(p, 1, T.BARK_D, at([[-1.6, 0.3], [-1.2, -2.9]]), 0.16); p.add(1, T.STONE, at([[-1.4, -2.8], [-1.15, -3.5], [-1, -2.8]])); p.add(1, T.ROOF_RD, at([[-1.25, -2.6], [-0.2, -2.3], [-0.5, -1.9], [0, -1.5], [-1.35, -1.7]])); // Speer mit Fetzen
    shape(p, 2, T.TOWER_M, oval(1.5 * s, -0.1, 1.15, 0.6, 13), 0.12); p.add(4, T.ROOF_RD, oval(1.45 * s, -0.14, 0.75, 0.36, 10)); line(p, 5, T.INK, at([[0.7, -0.4], [1.6, 0.1], [2, 0.3]]), 0.1);
    shape(p, 5, T.STONE, chaikin([[-0.5, 0.4], [-0.5, -0.4], [0, -0.8], [0.5, -0.4], [0.6, 0.4]], 1), 0.12); p.add(7, T.INK, [[-0.1, 0.4], [-0.1, -0.1], [0.4, -0.1], [0.4, 0.4]]);
    line(p, 5, T.WHITE_D, at([[-2.8, 0.5], [-1.9, 0.3]]), 0.2, 0.14); line(p, 5, T.WHITE_D, at([[-2.6, 0.1], [-2, 0.6]]), 0.18, 0.12);
  }
}

// ---------------------------------------------------------------------------------------------- Mordor
/** Scheibenrad aus drei Bohlen, wie es Knechte ohne Schmied bauen. */
function wheel(p, l, x, y, r) {
  shape(p, l, T.BARK, oval(x, y, r, r, 14), 0.16);
  p.add(l + 2, T.BARK_D, oval(x + r * 0.12, y + r * 0.1, r * 0.8, r * 0.82, 12)); p.add(l + 3, T.BARK, oval(x, y, r * 0.72, r * 0.74, 12));
  for (const d of [-0.3, 0.3]) line(p, l + 4, T.INK, [[x + d * r, y - r * 0.8], [x + d * r, y + r * 0.8]], 0.07);
  p.add(l + 5, T.INK, oval(x, y, r * 0.2, r * 0.2, 7));
}

/** Karren, fährt nach links. load: "sacks" | "straw" | "cage", men: Knechte ziehen statt der Ochsen */
function cart(p, x, y, load, men) {
  if (men) {
    p.group(); line(p, 0, T.BARK_D, [[x - 9, y - 1.9], [x - 2.6, y - 1.8]], 0.2);
    [[-8.8, -0.5, T.STONE], [-6.4, -0.6, T.SAND_D], [-7.8, 0.5, T.THATCH_D], [-5, 0.4, T.EARTH]].forEach(([dx, dy, tone], i) => thrall(p, x + dx, y + dy, 0.195 + (i % 2) * 0.012, -1, { tone }));
    p.group(); for (const d of [-7.9, -5.2]) line(p, 0, T.BARK, [[x + d, y - 0.9], [x + d + 1.6, y - 1.8], [x - 3, y - 1.9]], 0.09); // Stricke
  } else {
  ox(p, x - 6.6, y - 0.75, 0.25, -1, { coat: T.BARK_L, dark: T.BARK, horns: "draft", pose: "pull" });
  line(p, 0, T.BARK_D, [[x - 8.6, y - 2.6], [x - 2.6, y - 1.5]], 0.24); // Deichsel
  ox(p, x - 7.2, y + 0.1, 0.27, -1, { coat: load === "sacks" ? T.BARK : T.ROCK_D, horns: "draft", pose: "pull" });
  }
  p.group();
  wheel(p, 0, x - 1.7, y - 1.35, 1.1); wheel(p, 0, x + 2.5, y - 1.35, 1.1);
  p.group();
  if (load === "sacks") { // Säcke unter einer geflickten Plane, hinten offen
    for (const [dx, dy, r] of [[2.7, -3, 1.05], [1.5, -4, 1], [3, -4.3, 0.8]]) {
      shape(p, 0, T.SAND_D, blob(x + dx, y + dy, r, r * 0.78, 9, p.rng, 0.1), 0.13);
      p.add(2, T.EARTH, [[x + dx - r * 0.5, y + dy + r * 0.5], [x + dx + r * 0.8, y + dy - r * 0.2], [x + dx + r * 0.7, y + dy + r * 0.55]]);
    }
    shape(p, 3, T.STONE, chaikin([[x - 3.6, y - 1.9], [x - 3.3, y - 3.9], [x - 2, y - 5], [x - 0.4, y - 4.7], [x + 1, y - 5.2], [x + 1.7, y - 4.2], [x + 1.4, y - 2.9], [x + 2.1, y - 1.9]], 1), 0.15);
    p.add(5, T.ROCK_D, chaikin([[x - 0.2, y - 2], [x + 0.2, y - 3.6], [x + 0.9, y - 5], [x + 1.6, y - 4.2], [x + 1.3, y - 2.9], [x + 2, y - 2]], 1));
    p.add(5, T.THATCH_D, [[x - 2.4, y - 4], [x - 1.2, y - 4.2], [x - 1.1, y - 3.2], [x - 2.3, y - 3.1]]); // Flicken
    line(p, 6, T.INK, [[x - 3.4, y - 3], [x - 1, y - 2.6], [x + 1.6, y - 3.2]], 0.09);
  }
  if (load === "straw") {
    shape(p, 0, T.THATCH_D, chaikin([[x - 4, y - 1.9], [x - 3.2, y - 3.6], [x - 3.7, y - 4.3], [x - 2, y - 5.1], [x - 1.4, y - 5.8], [x + 0.6, y - 5.4], [x + 1.8, y - 5.7], [x + 3.2, y - 4.6], [x + 4, y - 4], [x + 3.6, y - 3.2], [x + 4.3, y - 1.8]], 1), 0.16);
    p.add(2, T.BARK, chaikin([[x + 0.8, y - 2.1], [x + 1.4, y - 4], [x + 1, y - 5.2], [x + 1.8, y - 5.6], [x + 3.2, y - 4.6], [x + 3.9, y - 4], [x + 3.5, y - 3.2], [x + 4.1, y - 1.9]], 1));
    p.add(2, T.THATCH, chaikin([[x - 3, y - 3.4], [x - 3, y - 4.2], [x - 1.4, y - 5.4], [x - 0.6, y - 4.8], [x - 1.6, y - 3.6]], 1));
    for (let i = 0; i < 9; i++) { const a = x - 3 + p.rng() * 6, b = y - 2.6 - p.rng() * 2; line(p, 3, T.HATCH, [[a, b], [a + 0.3, b - 0.8]], 0.1, 0.04); }
    line(p, 4, T.BARK_D, [[x - 0.7, y - 2.2], [x - 0.5, y - 5.5]], 0.16);
  }
  if (load === "cage") { // Verschleppte aus den tributpflichtigen Ländern
    p.add(0, T.SHADOW, rect(x - 2.9, y - 4.7, x + 3.1, y - 2));
    for (const [dx, h] of [[-1.7, 1.7], [-0.2, 2], [1.4, 1.6]]) { p.add(1, T.BARK_D, chaikin([[x + dx - 0.6, y - 2.1], [x + dx - 0.5, y - 1.7 - h * 0.7], [x + dx, y - 2 - h], [x + dx + 0.45, y - 1.8 - h * 0.7], [x + dx + 0.6, y - 2.1]], 1)); p.add(1, T.SAND_D, oval(x + dx - 0.08, y - 2.1 - h, 0.27, 0.33, 7)); }
    for (let i = 0; i <= 6; i++) line(p, 2, T.BARK_L, [[x - 2.9 + i, y - 2], [x - 2.9 + i + (p.rng() - 0.5) * 0.2, y - 4.9]], 0.17);
    shape(p, 3, T.BARK, [[x - 3.3, y - 4.7], [x + 3.5, y - 5], [x + 3.5, y - 4.6], [x - 3.3, y - 4.3]], 0.12);
  }
  p.group();
  shape(p, 0, T.STONE, [[x - 3.4, y - 2.5], [x + 3.7, y - 2.6], [x + 3.5, y - 1.5], [x - 3.2, y - 1.4]], 0.16); // Kasten aus grauem Holz
  p.add(2, T.ROCK_D, [[x - 3.3, y - 1.9], [x + 3.6, y - 2], [x + 3.5, y - 1.5], [x - 3.2, y - 1.4]]);
  for (const d of [-1.4, 0.8]) line(p, 3, T.INK, [[x + d, y - 2.5], [x + d, y - 1.5]], 0.07);
}

function grainTrain(p) {
  const road = (x) => -0.4 + x * 0.1 + Math.sin(x * 0.13 + 0.6) * 1.1; // steigt nach Nordwesten zur Lücke im Gebirge
  const xs = [-24, -18, -12, -6, 1, 8, 14, 20, 24.5];
  soil(p, 0, 0.4, 22, 2.4, T.EARTH);
  ruts(p, xs.map((x) => [x, road(x) + 0.3]), 1.2, 0.36); ruts(p, xs.map((x) => [x, road(x) + 0.9 + Math.sin(x * 0.3) * 0.5]), 1, 0.24);
  dust(p, -4, road(-4) - 1.6, 5, 1.7, T.SAND_D); dust(p, 12.6, road(12) - 1.8, 5, 1.9, T.SAND_D); dust(p, 22.6, road(22.6) - 1.4, 3.6, 1.6, T.SAND_D);
  orc(p, -20.6, road(-20.6) - 0.3, 0.215, -1, { spear: true });
  cart(p, -9.4, road(-9.4), "sacks");
  cart(p, 5, road(5), "cage");
  cart(p, 19.4, road(19.4), "straw", true);
  thrall(p, -19.2, road(-19) + 2.2, 0.195, -1, { sack: true });
  thrall(p, -16.7, road(-16) + 3.1, 0.195, -1, { sack: true, tone: T.STONE });
  thrall(p, -13.2, road(-13) + 2.5, 0.19, -1, { sack: true, tone: T.EARTH });
  orc(p, 9.4, road(9) + 2.6, 0.215, 1, { whip: true }); // treibt die Ziehenden an
  orc(p, -1.6, road(-1) + 2.9, 0.21, -1, { spear: true });
  thrall(p, 1.4, road(1) + 3.2, 0.195, -1, { tone: T.THATCH_D });
}

/** Schlackenpfeiler, auf dem ein geflügeltes Reittier der Nazgûl hockt. */
function fellBeast(p) {
  soil(p, 0, 1, 9, 1.8, T.ASH);
  prints(p, [[13, 2.6], [8, 1.8], [3.6, 1.6]], 0.9, 0.5, T.INK); // hierher geschleifte Beute
  p.group();
  const rock = [[-5.6, 1.2], [-4.6, -1.6], [-3.5, -2.4], [-3.2, -5.8], [-2.2, -6.4], [-1.8, -8.2], [1.6, -8.6], [2.4, -6.6], [3.4, -5.6], [3.6, -2.8], [5.2, -1.4], [6.2, 1.2], [2, 1.9], [-2, 1.8]];
  shape(p, 0, T.TOWER_M, rock, 0.36);
  p.add(2, T.MORD_D, [[0.4, 1.8], [1, -3], [0.2, -5.4], [0.8, -8.4], [1.6, -8.6], [2.4, -6.6], [3.4, -5.6], [3.6, -2.8], [5.2, -1.4], [6.2, 1.2], [2, 1.9]]);
  p.add(3, T.ASH, [[-3.3, -2.6], [-3, -5.6], [-2.1, -6.1], [-2.3, -3]]); p.add(3, T.ASH, [[-1.6, -7.8], [-0.2, -8.2], [-0.8, -5.2], [-1.4, -5.6]]);
  for (const c of [[[-2.4, -2.6], [-1.6, 0.8]], [[-0.4, -5], [-0.2, -1.4]], [[2.4, -4.8], [2.8, -0.4]]]) line(p, 4, T.INK, c, 0.24, 0.06);
  for (const [x, y, h] of [[-0.7, -7.6, 3.4], [0.35, -7.9, 4.6]]) line(p, 5, T.STONE, [[x, y], [x - 0.1, y + h]], 0.34, 0.05); // Kot
  const at = placed(0, -8.2, 1), hide = T.TOWER_M, skin = T.ROCK_D;
  // Hintere Schwinge, hoch aufgestellt
  p.group();
  const far = { root: [-1.6, -7.6], elbow: [-3.6, -11.4], wrist: [-1.8, -16.2], tips: [[-6.6, -18.4], [-10.2, -14.6], [-10.4, -10.8], [-7, -9.6]] };
  const near = { root: [-0.8, -7.4], elbow: [2.8, -11.2], wrist: [5.2, -15.4], tips: [[10.6, -13.4], [12.2, -8], [9.4, -3.2], [5.2, -1.6]] };
  const wing = (w, tone, dark, end) => {
    const sag = (a, b) => [0.2, 0.4, 0.6, 0.8].map((t) => { const pull = 0.28 * 4 * t * (1 - t); return [lerp(lerp(a[0], b[0], t), w.wrist[0], pull), lerp(lerp(a[1], b[1], t), w.wrist[1], pull)]; }); // die Haut hängt zwischen den Fingern durch
    const rim = [...w.tips, end];
    shape(p, 0, tone, at([w.root, w.elbow, w.wrist, ...rim.flatMap((b, i) => (i ? [...sag(rim[i - 1], b), b] : [b]))]), 0.3);
    for (const i of [0, 2]) p.add(2, dark, at([w.wrist, w.tips[i], ...sag(w.tips[i], w.tips[i + 1]).slice(0, 2)]));
    for (const t of w.tips) p.add(3, T.TOWER_D, at(tube([[...w.wrist, 0.5], [lerp(w.wrist[0], t[0], 0.5) + 0.3, lerp(w.wrist[1], t[1], 0.5) - 0.4, 0.34], [...t, 0.08]])));
    shape(p, 3, hide, at(tube([[...w.root, 1.7], [...w.elbow, 1], [...w.wrist, 0.6]])), 0.24);
    p.add(5, T.STONE_L, at(tube([[...w.wrist, 0.4], [w.wrist[0] - 0.7, w.wrist[1] - 1.1, 0.25], [w.wrist[0] - 0.3, w.wrist[1] - 1.9, 0.06]]))); // Daumenkralle
  };
  wing(far, T.MORD_M, T.MORD_D, [-2, -5]);
  // Schwanz, Rumpf, Hals
  p.group();
  shape(p, 0, hide, at(tube([[1.4, -2.6, 1.8], [3.6, -0.6, 1], [4.8, 2.2, 0.6], [4.2, 5, 0.35], [5, 7, 0.08]], 2)), 0.26);
  for (const d of [0.5, -1.3]) { shape(p, 0, hide, at(tube([[0.6 + d, -3.6, 2], [1 + d, -1.6, 1], [0 + d, -0.2, 0.7]])), 0.24); for (const c of [-0.55, 0.15]) shape(p, 2, hide, at(tube([[d + c * 0.6, -0.5, 0.5], [d + c, 0.1, 0.4], [d + c - 0.1, 0.9, 0.08]])), 0.12); }
  shape(p, 0, hide, at(tube([[1.9, -2.4, 1.6], [0.8, -4.2, 3.4], [-1, -6.6, 3.5], [-2.7, -8.2, 2.4], [-4.6, -9.6, 1.5], [-6.4, -9.2, 1.15], [-7.6, -7.8, 1.05], [-8.6, -6.8, 1.1]], 2)), 0.28);
  p.add(2, T.ROCK_M, at(tube([[-0.6, -4.2, 0.6], [-2.4, -6.6, 1], [-4.2, -8.8, 0.5], [-6.2, -8.7, 0.2]], 2))); // fahles Licht auf der nackten Haut
  shape(p, 3, hide, at([[-7.6, -7.9], [-6.8, -9.3], [-8.6, -8.3], [-9.6, -7.6], [-12.4, -5], [-10.4, -5.7], [-11.4, -4.2], [-9, -5.3], [-7.8, -6]]), 0.24); // Schnabelkopf mit Horn
  p.add(5, T.ROCK_M, at([[-9, -7.6], [-11.6, -5.5], [-9.4, -6.6]]));
  wing(near, skin, T.TOWER_M, [1.6, -3.4]);
  rubble(p, -4.4, 1.6, 2.4, 4, MAT.dark);
  p.group(); for (const [x, r] of [[5.4, 1], [6.3, 0.8], [7, 0.6]]) line(p, 0, T.WHITE_D, chaikin([[x, 1.7], [x - 0.5, 1.7 - r * 1.3], [x + 0.4, 1.6 - r * 1.8]], 1, false), 0.26, 0.08);
}

/** Bodenriss in der Ebene: Hier warfen Frodo und Sam alles Entbehrliche fort. */
function castOffGear(p) {
  soil(p, 0, 0, 8.6, 3.4, T.ROCK_D);
  prints(p, [[-9, -3.4], [-5.4, -2.8], [-1.6, -2.4]], 0.7, 0.3, T.INK); // zwei kommen, und gehen leichter weiter nach Süden
  prints(p, [[2, -2.6], [5.6, -2], [9.4, -0.4]], 0.75, 0.26, T.INK); prints(p, [[2.2, -3.2], [6, -2.7], [9.6, -1.2]], 0.75, 0.26, T.INK);
  p.flat(() => {
  p.group();
  shape(p, 0, T.MORD_D, [[-9, 0.7], [-6.6, 0.9], [-5, 1.5], [-3.2, 1.4], [-1.6, 2], [0.8, 1.9], [2.4, 2.6], [5.4, 2.5], [8.6, 3.2], [5, 3.3], [2, 3.2], [0.4, 2.7], [-2, 2.8], [-3.6, 2.1], [-6, 1.8]], 0.2);
  p.add(2, T.INK, [[-6, 1.2], [-3.4, 1.7], [-1.4, 2.2], [1, 2.2], [2.6, 2.9], [5.6, 2.9], [2, 3], [0.2, 2.5], [-2, 2.6], [-3.8, 1.9]]); line(p, 3, T.LAVA, [[-1.6, 2.4], [0.4, 2.35], [2, 2.85]], 0.12, 0.05); // ferne Glut
  for (const c of [[[-8.6, 0.65], [-6.6, 0.8], [-5, 1.4], [-3.2, 1.3], [-1.6, 1.9]], [[2.4, 2.5], [5.4, 2.4], [8, 3]]]) line(p, 3, T.STONE, c, 0.16, 0.06);
  });
  tufts(p, -7, 0.2, 1.6, 0.5, T.BARK);
  turned(p, 0.6, -1.3, 0, 0.95, (q) => {
    // Rundschild, an einen Stein gelehnt
    q.group();
    shape(q, 0, T.TOWER_M, [[-8, -0.1], [-7.7, -1.9], [-6.6, -2.7], [-5.4, -2], [-4.8, -0.2]], 0.18); q.add(2, T.ROCK_D, [[-7.8, -0.4], [-7.5, -1.8], [-6.6, -2.5], [-6.6, -1]]);
    shape(q, 3, T.STONE, oval(-5.7, -1.35, 1.45, 1.62, 18), 0.2); q.add(5, T.ROOF_RD, oval(-5.7, -1.35, 1.14, 1.3, 16)); q.add(6, T.TOWER_M, [[-6.7, -0.7], [-5.8, -1.3], [-5.3, -0.2], [-6, -0.1]]); shape(q, 6, T.STONE_L, oval(-5.7, -1.4, 0.42, 0.48, 10), 0.12); line(q, 7, T.INK, [[-5.2, -2.5], [-4.9, -1.7], [-5.1, -1.2]], 0.12, 0.03);
  });
  turned(p, 1.9, -0.1, 0.22, 0.8, (q) => {
    // Kochtopf mit Henkel, leicht gekippt
    q.group(); q.add(0, T.SHADOW, oval(1.8, 0.2, 1.5, 0.3, 10));
    line(q, 0, T.INK, chaikin([[0.6, -1.5], [0.7, -3], [2.5, -3.2], [2.8, -1.5]], 2, false), 0.17);
    shape(q, 1, T.STONE, chaikin([[0.5, -1.4], [2.9, -1.4], [3.05, -0.6], [2.6, 0.1], [0.8, 0.1], [0.35, -0.6]], 1), 0.17); q.add(3, T.ROCK_D, chaikin([[2, -1.3], [2.8, -1.3], [2.95, -0.6], [2.5, 0], [1.8, 0]], 1)); shape(q, 4, T.STONE_L, oval(1.7, -1.45, 1.22, 0.36, 14), 0.12); q.add(6, T.INK, oval(1.7, -1.4, 0.94, 0.24, 12)); q.add(6, T.TOWER_M, [[0.6, -0.4], [1.2, -0.1], [2, -0.2], [2.4, 0.05], [0.9, 0.05]]); // Ruß
  });
  turned(p, -0.8, -0.8, -1.05, 0.82, (q) => { // auf die Seite gerollt
    // Orkhelm: Nasenschiene und leerer Sehschlitz
    q.group(); q.add(0, T.SHADOW, oval(-1.9, 0.1, 1.5, 0.3, 10));
    shape(q, 1, T.ROCK_D, chaikin([[-3, 0], [-3.1, -1.2], [-2.6, -2.2], [-1.7, -2.6], [-0.8, -2.1], [-0.4, -1.1], [-0.5, 0], [-1.3, 0.2], [-2.2, 0.2]], 1), 0.18); q.add(3, T.TOWER_M, [[-1.4, 0.1], [-1.3, -2.4], [-0.8, -2], [-0.5, -1.1], [-0.6, 0]]); q.add(3, T.STONE_L, [[-2.8, -1.2], [-2.4, -2.1], [-1.9, -2.3], [-2.3, -1.2]]);
    q.add(4, T.INK, [[-2.7, -0.9], [-0.8, -0.9], [-0.9, -0.4], [-1.5, -0.3], [-1.6, 0.15], [-2, 0.15], [-2, -0.3], [-2.6, -0.4]]); shape(q, 5, T.STONE, [[-1.95, -1.5], [-1.55, -1.5], [-1.62, 0], [-1.88, 0]], 0.1); shape(q, 5, T.STONE, [[-1.95, -2.5], [-1.75, -3.7], [-1.5, -2.5]], 0.12); // Dorn
  });
  turned(p, 1.4, 0.9, 0.5, 0.85, (q) => {
    // Pfanne: von oben, langer Stiel
    q.group(); shape(q, 0, T.BARK_L, tube([[6, -0.9, 0.3], [8.6, -2, 0.42]], 0), 0.13); shape(q, 0, T.STONE, oval(5, -0.4, 1.35, 0.72, 16), 0.17); q.add(2, T.TOWER_M, oval(5.02, -0.36, 1.05, 0.5, 14)); line(q, 3, T.STONE_L, [[4.1, -0.5], [4.5, -0.75], [5.2, -0.82]], 0.13, 0.04); q.add(3, T.INK, oval(8.3, -1.88, 0.12, 0.1, 6));
  });
}

const THICKET = fx({ a: 0.6 });
/** Dornen des Morgai: verfilztes Gestrüpp, breiter als hoch. Lange Ranken liegen quer übereinander. */
function thorns(p, v) {
  const form = v % 3, wide = [3.2, 2.5, 3.5][form], high = [1.25, 1.6, 0.9][form], rim = [];
  p.add(0, T.SHADOW, oval(0.3, 0.25, wide, 0.5, 9));
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI, k = i % 2 ? 1.05 : 0.7 + p.rng() * 0.2; rim.push([-Math.cos(a) * wide * k, 0.2 - Math.sin(a) * high * k]); }
  p.add(1, T.MORD_D, chaikin(rim, 1), THICKET); // dunkles Inneres
  for (let i = 0; i < 9; i++) {
    const s = i % 2 ? 1 : -1, x = -s * wide * (0.2 + p.rng() * 0.7), e = x + s * wide * (0.7 + p.rng() * 0.7), h = high * (0.7 + p.rng() * 0.6), c = chaikin([[x, 0.2], [lerp(x, e, 0.3), -h], [lerp(x, e, 0.75), -h * 0.8], [e, 0.15 - p.rng() * 0.4]], 1, false);
    line(p, 2 + (i % 3), i % 3 ? T.BARK_D : T.ROCK_D, c, 0.24, 0.08);
    c.slice(1, -1).forEach(([a, b], n) => { const d = n % 2 ? 1 : -1; p.add(2 + (i % 3), T.ROCK_M, [[a - 0.08, b], [a + 0.08, b], [a + d * 0.24, b - 0.32]]); });
  }
  for (let i = 0; i < 4; i++) { const x = (v % 2 ? 1 : -1) * wide * 0.85 + (i - 1.5) * 0.35; line(p, 5, i % 2 ? T.ROCK_D : T.THATCH_D, [[x, 0.4], [x + (i - 1.5) * 0.16, -0.2 - p.rng() * 0.4]], 0.13, 0.03); }
}

// ---------------------------------------------------------------------------------------------- Harad und Umbar
function wellOfTheSouth(p) {
  soil(p, 0, 0.6, 10, 2.6, T.SAND);
  prints(p, [[13, -2.2], [8, -0.4], [4, 0.8]], 0.7, 0.3, T.SAND_D); prints(p, [[-13, 3.2], [-8, 2.4], [-2, 2.2]], 0.7, 0.3, T.SAND_D);
  // Sonnendach auf Stangen, gestreift in Schwarz und Rot
  p.group();
  for (const [x, y] of [[-9.6, -0.8], [-4.4, -1]]) line(p, 0, T.BARK, [[x, y], [x + 0.1, y - 3.5]], 0.2);
  p.add(0, T.SHADOW, [[-10, -0.6], [-4, -0.8], [-2.8, 0.7], [-9, 0.9]]);
  southron(p, -7.9, 0.2, 0.22, 1, { pose: "sit", robe: T.EARTH, scarf: T.WHITE_D }); southron(p, -5.8, 0, 0.21, -1, { pose: "sit", robe: T.ROOF_RD, scarf: T.TOWER_M });
  p.group();
  for (const [x, y] of [[-10, 1], [-3.3, 0.7]]) line(p, 0, T.BARK_L, [[x, y], [x + 0.1, y - 3.4]], 0.22);
  const top = [[-9.7, -4.4], [-7, -4], [-4.1, -4.6]], low = [[-10.4, -2.3], [-6.8, -1.75], [-2.7, -2.7]], mix = (a, t) => (t < 0.5 ? [lerp(a[0][0], a[1][0], t * 2), lerp(a[0][1], a[1][1], t * 2)] : [lerp(a[1][0], a[2][0], t * 2 - 1), lerp(a[1][1], a[2][1], t * 2 - 1)]);
  shape(p, 1, T.ROOF_R, [...top, ...low.slice().reverse()], 0.18);
  for (let i = 0; i < 4; i++) { const a = 0.1 + i * 0.24; p.add(3, T.TOWER_M, [mix(top, a), mix(top, a + 0.09), mix(low, a + 0.09), mix(low, a)]); }
  for (let i = 0; i < 9; i++) { const [x, y] = mix(low, i / 8.6); p.add(3, T.GOLD, [[x, y - 0.05], [x + 0.5, y - 0.02], [x + 0.25, y + 0.5]]); }
  // Alte Brunneneinfassung aus Quadern Gondors, geflickt mit Lehm
  p.group();
  shape(p, 0, T.STONE, [...domeRing(2, -0.4, 1.7, 0.6, 10), ...domeRing(2, 0.7, 1.7, -0.6, 10).reverse()], 0.2);
  p.add(2, T.STONE_L, [[0.3, -0.4], [1.6, 0.18], [1.6, 1.28], [0.3, 0.7]]); p.add(2, T.SAND, [[2.6, 0.17], [3.3, -0.05], [3.3, 1.02], [2.6, 1.26]]);
  p.add(3, T.INK, oval(2, -0.4, 1.35, 0.42, 14)); p.add(4, T.WATER, oval(1.9, -0.28, 0.9, 0.18, 10));
  for (const x of [1, 1.7, 2.6]) line(p, 4, T.HATCH, [[x, 0.05], [x, 1.2]], 0.08);
  // Schwengel mit Gegengewicht
  p.group();
  shape(p, 0, T.BARK, tube([[5.2, 1, 0.5], [5, -4.4, 0.36]], 0), 0.14); shape(p, 0, T.BARK_L, tube([[8.4, -2.7, 0.42], [5, -4.4, 0.36], [1.9, -6.2, 0.2]], 0), 0.12);
  shape(p, 2, T.ROCK_D, blob(8.3, -2.4, 0.75, 0.6, 7, p.rng, 0.12), 0.14); line(p, 2, T.BARK_D, [[1.9, -6.2], [2, -0.9]], 0.1); shape(p, 3, T.BARK, [[1.6, -1.6], [2.4, -1.6], [2.3, -0.8], [1.7, -0.8]], 0.1);
  southron(p, 0, 0.3, 0.24, 1, { pose: "reach", robe: T.SAND_D, scarf: T.ROOF_R });
  // Tränke und Tiere
  camel(p, 12, -0.5, 0.25, 1, { pose: "stand", pack: T.ROOF_RD });
  camel(p, 8.6, 1.9, 0.25, -1, { pose: "drink", coat: T.SAND });
  p.group(); shape(p, 0, T.BARK, [[3.9, 1.5], [6.8, 1.5], [6.5, 2.4], [4.2, 2.4]], 0.14); p.add(2, T.WATER_L, [[4.1, 1.5], [6.6, 1.5], [6.4, 1.8], [4.3, 1.8]]);
  camel(p, -1.8, 3.3, 0.24, -1, { pose: "kneel", pack: T.EARTH });
  southron(p, 1.6, 3.3, 0.24, -1, { robe: T.ROOF_R, scarf: T.TOWER_M, spear: true });
}

/** Säule der Númenorer über dem Hafen: Stumpf, gestürzte Trommeln, zerschlagene Kristallkugel. */
function fallenPillar(p) {
  p.group();
  const knoll = fx({ foot: { y: 4, len: 3.4 }, a: 0.8 }); // höchste Kuppe der Landzunge
  p.flat(() => {
  p.add(0, T.SAND_D, chaikin([[-13, 4], [-10.4, 1.6], [-7, -0.2], [-1, -1], [5, -0.6], [9.6, 0.8], [13.4, 4]], 2), knoll);
  p.add(1, T.SAND, chaikin([[-12, 4], [-9.8, 1.8], [-6.4, 0.2], [-1, -0.6], [1.4, 0.4], [-1, 4]], 2), knoll);
  });
  for (const [x, y, l] of [[-9.6, 2.8, 1.6], [9.4, 1.8, 1.8], [11, 3, 1.3], [-4, 3.1, 1.4]]) line(p, 2, T.HATCH, [[x - l, y + 0.5], [x, y], [x + l, y + 0.7]], 0.14, 0.04);
  tufts(p, 0, 2, 11, 1.8, T.MOSS);
  prints(p, [[12, 3.4], [7, 2.8], [2, 2.6]], 0.8, 0.3);
  // Drei runde Stufen, geborsten
  p.card(-2.4, 0.9, () => {
  p.group();
  for (let i = 0; i < 3; i++) {
    const r = 5.4 - i * 1.1, y = 0.9 - i * 0.75, ring = [...domeRing(-2.4, y - 0.6, r, r * 0.2, 14), ...domeRing(-2.4, y, r, -r * 0.2, 14).reverse()];
    shape(p, i * 3, T.WHITE, ring, 0.2);
    p.add(i * 3 + 2, T.WHITE_D, [...domeRing(-2.4, y - 0.6, r, -r * 0.2, 14), ...domeRing(-2.4, y, r, -r * 0.2, 14).reverse()]);
    for (const a of [0.24, 0.42, 0.63, 0.8]) { const x = -2.4 - Math.cos(a * Math.PI) * r, b = Math.sin(a * Math.PI) * r * 0.2; line(p, i * 3 + 2, T.HATCH, [[x, y - 0.6 + b], [x + 0.05, y + b]], 0.1); }
  }
  p.group(); p.add(0, T.STONE, [[1.2, 1.7], [2, -0.2], [2.9, 0], [3, 1.2]]); p.add(1, T.MOSS, blob(-6.2, 0.9, 0.9, 0.3, 8, p.rng, 0.25)); // Bruch in den Stufen
  // Stumpf mit Kanneluren
  p.group();
  const stump = [[-4.1, -1.1], [-4, -6.2], [-3.6, -7.9], [-3.2, -7.4], [-2.9, -8.2], [-2.4, -6.9], [-1.9, -6.6], [-1.5, -5.4], [-0.8, -4.9], [-0.7, -1.1], [-2.4, -0.75]];
  shape(p, 0, T.WHITE, stump, 0.24); p.add(2, T.WHITE_D, [[-1.9, -0.8], [-1.85, -6.5], [-1.5, -5.4], [-0.8, -4.9], [-0.7, -1.1]]);
  for (const x of [-3.6, -3.1, -2.5, -1.9, -1.3]) line(p, 3, T.HATCH, [[x, -1.1], [x, x < -2 ? -6.4 : -4.8]], 0.12, 0.08);
  line(p, 3, T.INK, [[-3.2, -7.3], [-2.9, -5.4], [-3.2, -4.4], [-2.6, -2.6]], 0.2, 0.05); // Riss vom Sturz
  for (const [x, h] of [[-3.8, 2.6], [-3.1, 1.7], [-2.5, 2.2], [-1.6, 1.3]]) p.add(3, T.SHADOW, [[x - 0.4, -0.9], [x - 0.1, -0.9 - h], [x + 0.35, -0.85]]); // Ruß alter Feuer
  }, { slim: 0.7 });
  // Gestürzte Trommeln, im Fall auseinandergerissen
  const drum = (x, y, len, r, a) => {
    const c = Math.cos(a), s = Math.sin(a), g = (pts) => pts.map(([u, w]) => [x + u * c - w * s, y + u * s + w * c]);
    p.flat(() => p.add(0, T.SHADOW, oval(x + 0.4, y + r, len * 0.62, r * 0.4, 10)));
    p.card(x, y + r, () => { p.group(); shape(p, 1, T.WHITE, g([[-len / 2, -r], [len / 2, -r], ...oval(len / 2, 0, r * 0.45, r, 12).slice(9), ...oval(len / 2, 0, r * 0.45, r, 12).slice(0, 4), [-len / 2, r]]), 0.2);
    p.add(3, T.WHITE_D, g([[-len / 2, r * 0.2], [len / 2, r * 0.2], [len / 2, r], [-len / 2, r]]));
    for (const w of [-0.6, -0.15, 0.35, 0.7]) line(p, 4, T.HATCH, g([[-len / 2, w * r], [len / 2, w * r]]), 0.1);
    shape(p, 4, T.STONE_L, g(oval(-len / 2, 0, r * 0.45, r, 12)), 0.14); p.add(6, T.STONE, g(oval(-len / 2 + 0.06, 0.1, r * 0.2, r * 0.45, 8))); }, { slim: 0.7 });
  };
  drum(3.6, -0.3, 3.4, 1.35, 0.16); drum(7.7, 0.9, 2.6, 1.3, -0.12); 
  // Die Kugel: Nur eine trübe Schale liegt noch im Gras
  p.group(); const [gx, gy] = [4.4, 3.2];
  p.add(0, T.SHADOW, oval(gx + 0.3, gy + 0.3, 1.5, 0.34, 10));
  shape(p, 1, T.STONE_L, chaikin([[gx - 1.2, gy + 0.1], [gx - 1.25, gy - 0.8], [gx - 0.7, gy - 1.5], [gx - 0.2, gy - 0.9], [gx + 0.5, gy - 0.7], [gx + 1.1, gy - 0.1], [gx + 0.6, gy + 0.4], [gx - 0.6, gy + 0.4]], 1), 0.13);
  p.add(3, T.STONE, [[gx - 0.3, gy - 0.6], [gx + 0.5, gy - 0.55], [gx + 1, gy - 0.05], [gx + 0.5, gy + 0.35], [gx - 0.5, gy + 0.35]]); p.add(4, T.WATER_L, [[gx - 1, gy - 0.6], [gx - 0.72, gy - 1.2], [gx - 0.62, gy - 0.5]]);
  for (const [x, y, q] of [[2.4, 3.3, 0.3], [6.6, 3.4, 0.34]]) shape(p, 5, T.STONE_L, [[x - q, y], [x - q * 0.2, y - q], [x + q, y - q * 0.2], [x + q * 0.3, y + q * 0.3]], 0.08);
  southron(p, -7.4, 1.7, 0.24, -1, { robe: T.TOWER_M, scarf: T.ROOF_R, spear: true }); // Wache der Korsaren blickt aufs Meer
}

// ---------------------------------------------------------------------------------------------- Rhûn
function kineOfAraw(p) {
  prints(p, [[-19, 4.6], [-9, 3], [0, 3.8], [9, 2.4], [18, 3.2]], 1.1, 0.36); prints(p, [[-17, 0.2], [-4, 1.4], [8, -0.4]], 1.1, 0.3); // Herdenpfad, quer zu allen Straßen
  soil(p, -1, 0.8, 18, 5.4, T.BARK_L); tufts(p, 0, 1, 17, 4);
  aurochs(p, 13.6, -3.4, 0.25, -1, { pose: "graze", cow: true });
  aurochs(p, -5.4, -3, 0.27, 1, { pose: "lie", cow: true });
  dust(p, -4.6, 0.8, 3, 1, T.THATCH_D);
  aurochs(p, 3, 0.8, 0.42, 1, { pose: "run" }); // der Leitstier setzt sich in Bewegung
  aurochs(p, -12.6, 1.2, 0.31, 1, { pose: "graze", cow: true });
  aurochs(p, 14.2, 3.8, 0.33, -1, { cow: true });
  aurochs(p, -7.6, 4.6, 0.19, -1, { cow: true, pose: "graze" }); // Jungtier
  tufts(p, 0, 4.4, 14, 0.8);
}

export const DETAILS = [
  {
    id: "mordor-mumak", x: 4180, y: 2486, stage: 1, scale: 1, up: 26, down: 4, half: 20, clear: true,
    name_de: "Mûmak der Haradrim", name_en: "Mûmak of the Haradrim",
    text_de: "Die Kriegselefanten aus dem Süden tragen Türme voller Bogenschützen. Hobbits kennen sie nur als Olifanten aus alten Reimen.",
    text_en: "The war beasts of the South carry towers full of archers. Hobbits know them only as Oliphaunts from old rhymes.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4", draw: mumak,
  },
  {
    id: "mordor-kornzug", x: 4524, y: 1946, stage: 1, scale: 1.55, up: 8.5, down: 6, half: 26, clear: true, on: "any",
    name_de: "Kornzug aus Nurn", name_en: "Grain train from Nurn",
    text_de: "Die Heere in Gorgoroth essen, was Knechte auf den Feldern am bitteren Núrnen-Meer ernten. Auf denselben Straßen kommen Beute und neue Gefangene aus den unterworfenen Ländern.",
    text_en: "The armies in Gorgoroth eat what slaves harvest beside the bitter Sea of Núrnen. The same roads carry plunder and new captives from the conquered lands.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 2", draw: grainTrain,
  },
  {
    id: "mordor-araws-rinder", x: 4893, y: 1484, stage: 2, scale: 0.95, up: 9.5, down: 6.5, half: 22, clear: true,
    name_de: "Araws weiße Rinder", name_en: "The Kine of Araw",
    text_de: "Wilde weiße Rinder am Meer von Rhûn. Man sagt, der Jäger Araw habe ihre Ahnen über das Meer gebracht. Aus einem ihrer Hörner ließ Vorondil das Horn machen, das zuletzt Boromir trug.",
    text_en: "Wild white oxen by the Sea of Rhûn. Araw the hunter is said to have brought their forebears over the sea. Vorondil had a horn made from one of theirs, last borne by Boromir.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1, und Anhang A", draw: kineOfAraw,
  },
  {
    id: "mordor-pfahldorf", x: 5004, y: 1481, stage: 2, scale: 0.72, up: 13, down: 6, half: 12, clear: true, on: "any",
    name_de: "Pfahlbauten am Meer von Rhûn", name_en: "Pile dwellings by the Sea of Rhûn",
    text_de: "Im Süden des Binnenmeers stehen die Häuser auf Pfählen, denn das Ufer ist flach und im Frühjahr überschwemmt. Die Leute hier fischen und räuchern. Vom Krieg im Westen hören sie erst, wenn jemand Vorräte dafür verlangt.",
    text_en: "In the south of the inland sea the houses stand on piles, for the shore is flat and floods in spring. The people here fish and smoke their catch. They hear of the war in the West only when someone demands supplies for it.",
    canon: "frei", source: "Frei ergänzt: Alltag am Meer von Rhûn, das Tolkien nennt, dessen Bewohner er aber kaum beschreibt", draw: pileVillage,
  },
  {
    id: "mordor-flugtier", x: 4406, y: 1825, stage: 2, scale: 0.42, up: 28, down: 3.5, half: 14, clear: true,
    name_de: "Horst der Flugtiere", name_en: "Eyrie of the fell beasts",
    text_de: "Nackt und ohne Federn, mit Häuten zwischen den Fingern der Schwingen: Sauron zog diese Tiere aus einer älteren Zeit groß und gab sie den Nazgûl, als deren Pferde in der Furt ertrunken waren.",
    text_en: "Naked and featherless, with hide stretched between the fingers of its wings: Sauron reared these creatures of an older world for the Nazgûl after their horses drowned at the ford.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 6", draw: fellBeast,
  },
  {
    id: "mordor-saeule-umbar", x: 3712, y: 2630, stage: 3, scale: 1, up: 9.5, down: 4.5, half: 14, clear: true,
    name_de: "Gestürzte Säule von Umbar", name_en: "The fallen pillar of Umbar",
    text_de: "Hier landete Ar-Pharazôn, um Sauron zu demütigen. Die weiße Säule trug eine Kugel aus Kristall, die weit über das Meer leuchtete. Als Sauron wiederkam, ließen seine Diener sie stürzen.",
    text_en: "Ar-Pharazôn landed here to humble Sauron. The white pillar bore a globe of crystal that shone far out to sea. When Sauron rose again, his servants threw it down.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A", draw: fallenPillar,
  },
  {
    id: "mordor-brunnen", x: 3950, y: 2549, stage: 3, scale: 1.1, up: 7.5, down: 4.5, half: 14.5, clear: true,
    name_de: "Brunnen an der Haradstraße", name_en: "Well on the Harad Road",
    text_de: "Wer nach Norden zieht, trinkt hier zum letzten Mal vor dem Harnen. Die unteren Steine setzten noch Leute aus Gondor, mit Lehm geflickt haben ihn die Menschen aus Harad. Karawanen und Kriegszüge teilen sich das Wasser.",
    text_en: "Travellers going north drink here for the last time before the Harnen. The lower stones were laid by folk of Gondor, and people of Harad have mended them with clay. Caravans and war bands share the water.",
    canon: "frei", source: "Frei ergänzt: Alltag an der Haradstraße, die Tolkien nennt, aber nicht beschreibt", draw: wellOfTheSouth,
  },
  {
    id: "mordor-abgelegt", x: 4286, y: 1796, stage: 4, scale: 0.95, up: 5, down: 4, half: 10, clear: true, days: [183, 100000],
    name_de: "Fortgeworfen vor dem Berg", name_en: "Cast away before the Mountain",
    text_de: "Orkhelm, Schild und Kettenhemd wurden zu schwer. Sam gab auch sein Kochgeschirr her, das er vom Auenland bis hierher getragen hatte. Zwei Fährten gehen leichter weiter.",
    text_en: "Orc helm, shield and mail had grown too heavy. Sam even gave up the cooking gear he had carried all the way from the Shire. Two trails go on, lighter than before.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 3", draw: castOffGear,
  },
  {
    id: "mordor-schlackenhuegel", x: 4242, y: 1687, stage: 1, scale: 0.78, up: 17.5, down: 7.5, half: 24, clear: true, days: [184, 186],
    name_de: "Heer des Westens auf den Schlackenhügeln", name_en: "Host of the West on the slag-hills",
    text_de: "Knapp sechstausend stehen auf zwei Hügeln aus Schlacke und Schutt, ringsum ein Vielfaches an Feinden. Sie können hier nicht siegen. Sie sollen das Auge festhalten, solange zwei Hobbits den Berg hinaufsteigen.",
    text_en: "Fewer than six thousand stand on two hills of slag and rubble, with many times their number around them. They cannot win here. They are to hold the Eye's gaze while two hobbits climb the Mountain.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 10", draw: armyOfTheWest,
  },
  {
    id: "mordor-rinnsal", x: 4238, y: 1796, stage: 3, scale: 0.55, up: 12, down: 4.5, half: 9, clear: true, days: [176, 180],
    name_de: "Rinnsal im Morgai", name_en: "Trickle in the Morgai",
    text_de: "Bitter und ölig, aber Wasser: Unter den Felsen des Morgai trinken Frodo und Sam zum ersten Mal in Mordor aus einem Bach. Danach führt ihr Weg nach Norden, wo unter Durthang Orks auf der Straße marschieren.",
    text_en: "Bitter and oily, but water: under the rocks of the Morgai, Frodo and Sam drink from a stream for the first time in Mordor. From here they go north, where orcs march on the road below Durthang.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 2", draw: trickle,
  },
  {
    id: "mordor-marschkolonne", x: 4278, y: 1757, stage: 3, scale: 0.85, up: 9.5, down: 6, half: 21, clear: true, days: [179, 183], on: "any",
    name_de: "Zwei zu kleine Orks", name_en: "Two orcs too small",
    text_de: "Eine Kolonne aus Durthang drängt durch die Isenmünde. In der Mitte laufen zwei, denen Helm und Schild zu groß sind. Der Treiber hält sie für Drückeberger. Erst im Gedränge am Tor kommen Frodo und Sam frei und wenden sich zum Berg.",
    text_en: "A column from Durthang pushes through the Isenmouthe. In its midst run two whose helms and shields are too large. The driver takes them for shirkers. Only in the crush at the gate do Frodo and Sam slip away and turn to the Mountain.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 2", draw: orcColumn,
  },
  {
    id: "mordor-schmieden", x: 4492, y: 1811, stage: 2, scale: 0.8, up: 24, down: 6, half: 19.5, clear: true,
    name_de: "Schmieden von Gorgoroth", name_en: "Forges of Gorgoroth",
    text_de: "Im Norden Mordors liegen Gruben und Schmieden dicht beieinander. Hier entstehen die Klingen für Saurons Heere, Tag und Nacht. Das Eisen kommt aus dem Aschengebirge, das Brot für die Arbeiter aus Nurn.",
    text_en: "In the north of Mordor mines and forges lie close together. Here the blades for Sauron's armies are made, day and night. The iron comes from the Ash Mountains, the bread for the workers from Nurn.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 2, Einzelheiten frei", draw: forges,
  },
  {
    id: "mordor-kornhafen", x: 4591, y: 1999, stage: 2, scale: 0.8, up: 14, down: 9, half: 17, clear: true, on: "any",
    name_de: "Kornhafen am Núrnen-Meer", name_en: "Grain quay on the Sea of Núrnen",
    text_de: "Das Wasser ist bitter, die Erde ringsum trägt trotzdem Korn. Kähne sammeln die Ernte der Felder ein, Knechte tragen sie zum Speicher. Von dort rollt sie nach Norden, wo die Heere warten.",
    text_en: "The water is bitter, yet the soil around it bears grain. Barges gather the harvest from the fields and slaves carry it to the storehouse. From there it rolls north, where the armies wait.",
    canon: "frei", source: "Frei ergänzt: Die Felder der Knechte am Núrnen-Meer nennt Buch VI, Kapitel 2, den Hafen nicht", draw: grainQuay,
  },
  {
    id: "mordor-meilenstein", x: 4070, y: 2305, stage: 3, scale: 0.8, up: 9.5, down: 4.5, half: 10, clear: true,
    name_de: "Meilenstein in Harondor", name_en: "Milestone in Harondor",
    text_de: "Gondor setzte ihn, als seine Straße noch bis zum Harnen bewacht war. Später fiel er um, jemand aus Harad richtete ihn auf und malte eine Schlange darüber. Wer vorbeikommt, legt trotzdem etwas für eine gute Reise hin.",
    text_en: "Gondor set it up when its road was still guarded as far as the Harnen. Later it fell, and someone from Harad raised it again and painted a serpent over it. Those who pass still leave something for a safe journey.",
    canon: "frei", source: "Frei ergänzt: Harondor als umstrittenes Land zwischen Gondor und Harad nennt Anhang A", draw: milestone,
  },
  {
    id: "mordor-gruft", x: 3930, y: 2652, stage: 3, scale: 0.95, up: 11.5, down: 5, half: 15, clear: true,
    name_de: "Gruft der Schwarzen Númenórer", name_en: "Tomb of the Black Númenóreans",
    text_de: "Die Herren von Umbar kamen aus Númenor und hielten zu Sauron, auch als ihre Heimat versunken war. Ihre Namen sind aus der Wand gemeißelt, die Gesichter der Könige zerschlagen. Wer es tat, weiß hier niemand mehr.",
    text_en: "The lords of Umbar came from Númenor and held to Sauron even after their homeland had drowned. Their names have been chiselled from the wall, the faces of the kings broken. No one here remembers who did it.",
    canon: "frei", source: "Frei ergänzt: Die Schwarzen Númenórer von Umbar nennt Anhang A, die Gruft nicht", draw: blackTomb,
  },
  {
    id: "mordor-wilde-muemakil", x: 4800, y: 3560, stage: 1, scale: 0.9, up: 24, down: 5.5, half: 32, clear: true,
    name_de: "Wilde Mûmakil", name_en: "Wild Mûmakil",
    text_de: "Ohne Turm und Tuch ziehen sie von Wasser zu Wasser, das Kalb in der Mitte. Ihre Pfade sind älter als die Straßen der Menschen. Im Norden halten viele sie für ein Märchen.",
    text_en: "Without tower or trappings they wander from water to water, the calf between them. Their paths are older than the roads of men. In the north many think them a fable.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4, die Herde in Freiheit frei ergänzt", draw: wildOliphaunts,
  },
  {
    id: "mordor-wagenburg", x: 5200, y: 1560, stage: 1, scale: 0.9, up: 15, down: 10, half: 23, clear: true,
    name_de: "Wagenburg der Ostlinge", name_en: "Wagon fort of the Easterlings",
    text_de: "Vor über tausend Jahren kamen die Wagenfahrer aus dem Osten und beherrschten lange das Land vor Mordor. Ihre Nachkommen leben noch so: Häuser auf Rädern, im Kreis gestellt, die Streitwagen außen, Herd und Herde innen.",
    text_en: "Over a thousand years ago the Wainriders came out of the East and long held the lands before Mordor. Their descendants still live this way: houses on wheels set in a ring, chariots outside, hearth and herd within.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, die heutigen Nachkommen frei ergänzt", draw: wagonFort,
  },
  {
    id: "mordor-zwergenhalle", x: 5874, y: 1247, stage: 2, scale: 0.66, up: 21, down: 5.5, half: 17, clear: true,
    name_de: "Zwergenhalle in den Orocarni", name_en: "Dwarf-hall in the Orocarni",
    text_de: "Vier der sieben Zwergenvölker erwachten weit im Osten, paarweise an zwei Orten. Im Westen kennt man kaum ihre Namen. Ihre Tore stehen offen für Händler, und die Wächter aus Stein tragen andere Bärte als die von Khazad-dûm.",
    text_en: "Four of the seven kindreds of the Dwarves awoke far in the East, in pairs at two places. In the West their names are hardly known. Their gates stand open to traders, and the stone guardians wear other beards than those of Khazad-dûm.",
    canon: "buch", source: "The Peoples of Middle-earth, Kapitel Of Dwarves and Men, Halle selbst frei", draw: eastDwarfHall,
  },
  {
    id: "mordor-korsarenwerft", x: 3738, y: 2685, stage: 2, scale: 0.8, up: 14, down: 6, half: 19.5, clear: true, on: "any",
    name_de: "Werft der Korsaren", name_en: "Corsair shipyard",
    text_de: "Am Südufer der Bucht wächst ein neuer Rumpf, zur Hälfte beplankt und schwarz geteert. Fünfzig große Schiffe und viele kleine fahren im Frühjahr gegen Gondors Küsten. Zurück kommt kaum eines unter eigener Flagge.",
    text_en: "On the south shore of the bay a new hull is growing, half planked and black with tar. Fifty great ships and many small ones sail against Gondor's coasts in spring. Hardly one returns under its own flag.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 9, und Anhang A. Der Platz der Werft ist frei gewählt", draw: corsairYard,
  },
  {
    id: "mordor-variags", x: 4924, y: 2332, stage: 2, scale: 0.8, up: 16, down: 7, half: 21, clear: true, days: [140, 172],
    name_de: "Lager der Variags von Khand", name_en: "Camp of the Variags of Khand",
    text_de: "Von ihnen ist kaum mehr bekannt als ihr Name und ihr Ziel: das Feld vor Minas Tirith. Hier rasten sie auf dem Weg nach Westen. Wer nach der Schlacht an diese Stelle kommt, findet nur noch leeren Boden.",
    text_en: "Little is known of them beyond their name and their goal: the field before Minas Tirith. Here they rest on the way west. Whoever comes to this place after the battle finds only empty ground.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 6. Lagerplatz und Aussehen frei ergänzt", draw: variagCamp,
  },
  {
    id: "mordor-weinfloesse", x: 4862, y: 1310, stage: 2, scale: 1, up: 11, down: 6.5, half: 15, clear: true, on: "water",
    name_de: "Weinflöße vor Dorwinion", name_en: "Wine rafts off Dorwinion",
    text_de: "Der Wein aus Dorwinion ist so stark, dass er selbst Elbenwachen schlafen legt. Voll gehen die Fässer den Fluss hinauf bis zum Waldlandreich. Leer und zu Flößen gebunden treiben sie wieder heim.",
    text_en: "The wine of Dorwinion is strong enough to put even elven guards to sleep. Full, the barrels go up the river as far as the Woodland Realm. Empty and lashed into rafts, they drift home again.",
    canon: "buch", source: "Der Hobbit, Kapitel 9. Die Heimfahrt bis Dorwinion ist frei ergänzt", draw: wineRafts,
  },
  {
    id: "mordor-faehrte", x: 4272, y: 1776, stage: 3, scale: 0.7, up: 9, down: 3.5, half: 8.5, clear: true, days: [178, 181],
    name_de: "Streit um eine Fährte", name_en: "Quarrel over a trail",
    text_de: "Der kleine Schnüffler hat die Spur verloren, der Krieger gibt ihm die Schuld. Beide wissen nicht, wen sie suchen: einen Elben, einen Zwerg, etwas Schlimmeres. Zwei Hobbits liegen im Dornbusch und hören jedes Wort.",
    text_en: "The small tracker has lost the scent, and the soldier blames him. Neither knows whom they are hunting: an Elf, a Dwarf, something worse. Two hobbits lie in the thorns and hear every word.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 2", draw: trackers,
  },
  {
    id: "mordor-freie-aecker", x: 4764, y: 2052, stage: 3, scale: 0.85, up: 13, down: 6.5, half: 20.5, clear: true, days: [220, 100000],
    name_de: "Freie Äcker in Nurn", name_en: "Free fields in Nurn",
    text_de: "Nach dem Krieg schenkte König Elessar den Knechten Mordors das Land am Núrnen-Meer. Nun wächst hier Kohl für die eigene Küche. Der Turm der Aufseher liegt am Feldrand und trägt Bohnen.",
    text_en: "After the war King Elessar gave the slaves of Mordor the land around the Sea of Núrnen. Now cabbage grows here for their own kitchens. The overseers' tower lies at the field's edge and carries beans.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 5, Einzelheiten frei ergänzt", draw: freeFields,
  },
  {
    id: "mordor-morgulblumen", x: 4211, y: 1862, stage: 4, scale: 0.75, up: 6.5, down: 5, half: 8.5, clear: true, days: [170, 100000], place: "Minas Morgul",
    name_de: "Zertretene Morgulblumen", name_en: "Trampled Morgul flowers",
    text_de: "Bleiche Blüten säumen das Wasser im Morgultal. Sie leuchten schwach und riechen nach Verwesung. Als das Heer auszog, marschierte es mitten hindurch. Am nächsten Abend standen die ersten wieder auf.",
    text_en: "Pale blossoms line the water in the Morgul Vale. They glimmer faintly and smell of decay. When the host marched out, it went straight through them. By the next evening the first had risen again.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 8. Dass sie sich aufrichten, ist frei ergänzt", draw: morgulFlowers,
  },
  {
    id: "mordor-kankras-beute", x: 4250, y: 1863, stage: 4, scale: 0.62, up: 9, down: 3, half: 7.5, clear: true,
    name_de: "Kankras alte Beute", name_en: "Shelob's old prey",
    text_de: "Kankra war lange vor Sauron hier. Sie fing Elben und Menschen, und als keine mehr kamen, nahm sie Orks. Was sie nicht fressen konnte, liegt noch da: ein geflügelter Helm, ein Schild, ein Schwert ohne Namen.",
    text_en: "Shelob was here long before Sauron. She caught Elves and Men, and when no more came she took Orcs. What she could not eat still lies here: a winged helm, a shield, a sword without a name.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 9. Fundort und Einzelheiten frei ergänzt", draw: spiderLarder,
  },
  {
    id: "mordor-stern", x: 4270, y: 1814, stage: 4, scale: 0.8, up: 4, down: 3.5, half: 6, clear: true, days: [176, 180],
    name_de: "Ein Stern über dem Morgai", name_en: "A star above the Morgai",
    text_de: "Für einen Augenblick reißt die Wolkendecke auf, und Sam sieht einen Stern. Hier steht er im Wasser. Der Schatten ist nur etwas Vorübergehendes, denkt Sam, und schläft zum ersten Mal seit Tagen ruhig ein.",
    text_en: "For a moment the clouds tear open and Sam sees a star. Here it stands in the water. The Shadow is only a passing thing, Sam thinks, and for the first time in days he falls asleep without fear.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 2. Das Spiegelbild im Wasser ist frei ergänzt", draw: starPool,
  },
  {
    id: "mordor-schlachtfeld", x: 4324, y: 1644, stage: 1, scale: 1, up: 17, down: 7, half: 27.5, clear: true, on: "any",
    name_de: "Das Feld von Dagorlad", name_en: "The field of Dagorlad",
    text_de: "Auf der Ebene vor dem Schwarzen Tor schlug das Letzte Bündnis Saurons Heer. Dreitausend Jahre später wächst hier noch immer kaum ein Halm. Rostige Speere stecken im Boden.",
    text_en: "On the plain before the Black Gate the Last Alliance broke Sauron’s host. Three thousand years later hardly a blade of grass grows here. Rusted spears still stand in the ground.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 2; Speere und Banner frei ergänzt", draw: battlePlain,
  },
  {
    id: "mordor-belagerungsturm", x: 4452, y: 1612, stage: 2, scale: 0.92, up: 17, down: 5, half: 17, clear: true, on: "any",
    name_de: "Gestürzter Belagerungsturm", name_en: "Fallen siege tower",
    text_de: "Auch die Wagenfahrer und die Balchoth zogen über diese Ebene gegen Gondor. Von ihren Zügen blieb zerbrochenes Gerät. Holz fault hier langsam, denn der Boden lässt kein Leben zu.",
    text_en: "The Wainriders and the Balchoth also crossed this plain against Gondor. Broken engines remain from their campaigns. Wood rots slowly here, for the soil allows no life.",
    canon: "frei", source: "Frei ergänzt, angelehnt an Anhang A des Herrn der Ringe", draw: siegeWreck,
  },
  {
    id: "mordor-salzufer", x: 4634, y: 2093, stage: 2, scale: 0.95, up: 9, down: 6.5, half: 23, clear: true, on: "any",
    name_de: "Salzufer am Núrnen-Meer", name_en: "Salt shore of Lake Núrnen",
    text_de: "Das Wasser des Núrnen-Meers ist dunkel und bitter, kein Fluss führt hinaus. An den Ufern bleibt Salz zurück. Knechte schaben es für Saurons Heere zusammen.",
    text_en: "The water of Lake Núrnen is dark and bitter, and no river leaves it. Salt is left along the shore. Slaves scrape it together for Sauron’s armies.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 2; Salzarbeit frei ergänzt", draw: saltRakers,
  },
  {
    id: "mordor-helm-buendnis", x: 4312, y: 1664, stage: 4, scale: 0.8, up: 9, down: 2.5, half: 7, clear: true,
    name_de: "Helm aus dem Letzten Bündnis", name_en: "Helm of the Last Alliance",
    text_de: "Vor dreitausend Jahren kämpften hier Elben und Menschen Seite an Seite gegen Sauron. Die Sümpfe haben sich seither über die Gräber geschoben. Dieser Helm blieb trocken, und ein Vogel hat ihn bezogen.",
    text_en: "Three thousand years ago Elves and Men fought here side by side against Sauron. Since then the marshes have crept over the graves. This helm stayed dry, and a bird has moved in.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 2, der Fund ist frei ergänzt", draw: oldHelm,
  },
  {
    id: "mordor-zwei-staebe", x: 5560, y: 1780, stage: 4, scale: 0.85, up: 10, down: 4, half: 8.5, clear: true,
    name_de: "Zwei Stäbe am kalten Feuer", name_en: "Two staves by a cold fire",
    text_de: "Fünf Zauberer kamen nach Mittelerde. Zwei von ihnen trugen Blau, gingen in den Osten und kehrten nie zurück. An diesem Feuer trennten sich ihre Spuren. Wer die Stäbe stehen ließ und warum, weiß niemand.",
    text_en: "Five wizards came to Middle-earth. Two of them wore blue, went into the East and never returned. At this fire their tracks parted. Who left the staves standing, and why, no one knows.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Teil 4, Kapitel 2. Der Rastplatz ist frei ergänzt", draw: blueStaves,
  },
];

/** Ödnis vor dem Schwarzen Tor: Asche und Schlacke statt Gras, die Flecken laufen ineinander. */
const WASTE_FX = fx({ soft: true, a: 0.6 });
function waste(p) {
  const wide = span(p, 34, 44), high = span(p, 13, 18);
  p.add(0, [T.EARTH, T.ROCK_D, T.ROCK_D][Math.floor(p.rng() * 3)], chaikin(blob(0, 0, wide, high, 14, p.rng, 0.2), 2), WASTE_FX);
  for (let i = 0; i < 3; i++) {
    const x = span(p, -14, 14), y = span(p, -5, 5), r = span(p, 0.3, 0.7);
    p.add(2, T.TOWER_D, blob(x, y, r * 1.7, r * 0.6, 7, p.rng, 0.3));
  }
}

export const SCATTER = [
  { id: "mordor-dagorlad", stage: 2, every: 24, scale: 0.8, up: 5.6, half: 3.4, shapes: [[4384, 1630, 120, 52]], variants: 10, draw: relic },
  { id: "mordor-oednis", stage: 1, every: 36, scale: 1, up: 13, down: 13, half: 3, under: true, flat: true, shapes: [[4205, 1693, 130, 52]], variants: 8, draw: waste },
  { id: "mordor-dornen", stage: 3, every: 13, scale: 0.9, up: 3.8, half: 3.8, shapes: [[4268, 1830, 34, 62], [4290, 1905, 44, 34]], variants: 9, draw: thorns },
  { id: "mordor-knochen", stage: 2, every: 46, scale: 0.85, up: 3.6, half: 4, variants: 6, shapes: [[4420, 1790, 180, 80], [4600, 2900, 420, 300]], draw: bones },
];
