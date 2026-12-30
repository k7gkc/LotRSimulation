/** Kleinere Funde der Eisenberge: Handwerk, Boten, Erinnerung, Tiere. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";
import { block, boden, fels, kiefer, pfad, pony, rabe, rauch, schatten, stein, ziege, zwerg } from "./motive_teile.js";

const DURCH = fx({ a: 0.5 }), TIEF = fx({ feather: 0.7, a: 0.42 }), NASS = fx({ feather: 0.5, a: 0.85 });

/** Gestell mit Kettenhosen: Das feine Geflecht hängt zum Ölen, daneben die Werkbank. */
function kettenhosen(p) {
  boden(p, 0, 0.3, 5, 1.2);
  p.group(); schatten(p, -0.6, 0.1, 3, 0.4);
  for (const x of [-3, 1.4]) line(p, 1, T.BARK_D, [[x, 0.1], [x + 0.1, -4]], 0.26, 0.2); line(p, 2, T.BARK, [[-3.4, -3.85], [1.9, -3.95]], 0.24);
  for (const [x, l] of [[-2.2, 2.9], [-0.4, 3]]) {
    const hose = [[x - 0.6, -3.8], [x + 0.6, -3.8], [x + 0.62, -3.8 + l * 0.5], [x + 0.5, -3.8 + l], [x + 0.12, -3.8 + l], [x, -3.8 + l * 0.42], [x - 0.14, -3.8 + l], [x - 0.52, -3.8 + l], [x - 0.64, -3.8 + l * 0.5]];
    shape(p, 3, T.ASH, hose, 0.09); p.add(5, T.STONE_L, [[x - 0.56, -3.7], [x - 0.3, -3.7], [x - 0.34, -3.8 + l * 0.9], [x - 0.5, -3.8 + l * 0.9]], DURCH);
    for (let i = 0; i < 9; i++) line(p, 6, i % 2 ? T.STONE : T.TOWER_M, [[x - 0.54, -3.55 + i * 0.27], [x - 0.2, -3.48 + i * 0.27], [x + 0.2, -3.55 + i * 0.27], [x + 0.54, -3.48 + i * 0.27]], 0.055);
  }
  p.group(); block(p, 0, 3.4, 0.3, 1.8, 1); shape(p, 3, T.BARK_L, rect(2.2, -0.95, 4.6, -0.7), 0.08); shape(p, 5, T.ASH, oval(2.9, -1.1, 0.34, 0.2, 9), 0.06); line(p, 5, T.BARK_D, [[3.5, -1], [4.3, -1.2]], 0.12);
  zwerg(p, 2.4, 1.1, 2.5, 1, { rock: T.THATCH_D, arm: [0.3, -0.52], beuge: 0.2, haar: T.STONE_L });
}

/** Rabenstein: hohe Nadel mit Sitzstangen, unten wartet ein Bote. */
function rabenstein(p) {
  p.group(); schatten(p, 1, 0.1, 3, 0.6);
  const f = fx({ foot: { y: 0.6, len: 2.2 } }), n = [[-2.2, 0.6], [-1.9, -2.4], [-1.2, -5.2], [-1.3, -7], [-0.4, -9], [0.5, -8.4], [0.8, -6.2], [1.5, -3.4], [2.2, 0.6]];
  p.add(1, T.INK, n.map(([a, b]) => [a * 1.08, b * 1.02 - 0.05]), f); p.add(2, T.ROCK_M, n, f); p.add(3, T.ROCK_L, [[-1.9, -0.6], [-1.7, -2.4], [-1, -5.2], [-1.1, -6.9], [-0.4, -8.8], [-0.2, -5], [-0.7, -1]], f); p.add(3, T.ROCK_D, [[0.4, 0.6], [0.4, -4.6], [0.1, -8.6], [0.5, -8.4], [0.8, -6.2], [1.5, -3.4], [2.2, 0.6]], f);
  for (const [y, a, b] of [[-6.3, -2.6, -0.8], [-4.4, 0.8, 3]]) line(p, 4, T.BARK_D, [[a, y], [b, y + 0.1]], 0.2);
  for (let i = 0; i < 4; i++) p.add(5, T.WHITE_D, blob(-2.3 + i * 0.5, -5.4 + i * 0.7, 0.1, 0.5, 6, p.rng, 0.3), DURCH);
  rabe(p, -2.1, -6.45, 1.15, -1); rabe(p, 2.3, -4.5, 1.15, 1); rabe(p, 0, -9, 1.05, 1);
  zwerg(p, -3.6, 0.9, 2.5, 1, { rock: T.ROOF_BD, arm: [0.42, -0.84], last: true });
}

/** Mal für Náin: gebrochene Hacke im Steinhügel. */
function nainsMal(p) {
  p.group(); schatten(p, 0.8, 0.4, 5, 0.9);
  for (const [x, y, w, h] of [[-2.6, 0, 2.4, 1.6], [2.4, 0, 2.6, 1.7], [0, -0.2, 3, 2.3], [-1.2, -1.4, 2.2, 1.5], [1.2, -1.5, 2, 1.4], [-3.7, 0.7, 1.7, 1], [3.6, 0.8, 1.6, 1.1], [-1.4, 0.9, 2.2, 1.3], [1.2, 1, 2.3, 1.3]]) { p.group(); stein(p, 0, x, y, w, h, [T.STONE_L, T.STONE, T.ROCK_D]); }
  p.group(); shape(p, 0, T.STONE, [[-1.2, -2], [-1.1, -5.6], [-0.6, -6], [-0.6, -6.6], [0.6, -6.6], [0.6, -6], [1.1, -5.6], [1.2, -2]], 0.15); p.add(2, T.HATCH, [[0.3, -2], [0.3, -6.6], [0.6, -6.6], [0.6, -6], [1.1, -5.6], [1.2, -2]]);
  line(p, 3, T.ROCK_D, [[-0.5, -5.2], [0, -5.7], [0.5, -5.2]], 0.14); line(p, 3, T.ROCK_D, [[-0.5, -4.6], [0.5, -4.6]], 0.1); line(p, 3, T.ROCK_D, [[-0.4, -4], [0.3, -4]], 0.1);
  p.group(); line(p, 0, T.BARK, [[2.2, 0.2], [2.9, -2.9]], 0.24); line(p, 1, T.INK, [[1.9, -2.5], [2.9, -3], [3.9, -2.4]], 0.42, 0.24); line(p, 2, T.ASH, [[1.9, -2.5], [2.9, -3], [3.9, -2.4]], 0.28, 0.12); p.add(3, T.ROOF_R, blob(3.2, -2.8, 0.3, 0.12, 7, p.rng, 0.3), DURCH);
  zwerg(p, -4.6, 1.7, 2.4, 1, { rock: T.ROCK_D, kappe: T.ROCK_D, haar: T.STONE_L, arm: [0.18, -0.36], beuge: 0.25 });
}

/** Kornwagen aus Thal: Menschen bringen Säcke, Zwerge zahlen mit Eisen. */
function kornwagen(p) {
  boden(p, 0, 0.6, 8.6, 1.7); pfad(p, [[-9.5, 1.4], [-2, 1.1], [9, 1.6]], 1, 0.7);
  p.group(); schatten(p, 0.4, 0.5, 4, 0.6);
  shape(p, 1, T.BARK_L, [[-3.2, -1], [-3.5, -2.3], [2.6, -2.3], [2.4, -1]], 0.13); for (const y of [-1.45, -1.85]) line(p, 3, T.HATCH, [[-3.3, y], [2.5, y]], 0.09);
  for (const [x, y] of [[-2.4, -2.4], [-1, -2.5], [0.4, -2.4], [1.7, -2.4], [-1.7, -3.3], [-0.2, -3.4], [1, -3.2]]) { shape(p, 4, T.THATCH, chaikin([[x - 0.72, y + 0.1], [x - 0.6, y - 0.75], [x - 0.12, y - 1], [x + 0.5, y - 0.72], [x + 0.72, y + 0.1]], 1), 0.1); p.add(6, T.SHADOW, [[x + 0.1, y], [x + 0.2, y - 0.8], [x + 0.5, y - 0.72], [x + 0.68, y]]); }
  for (const x of [-2.2, 1.5]) { shape(p, 7, T.BARK, oval(x, -0.45, 1, 1, 14), 0.13); p.add(9, T.EARTH, oval(x, -0.45, 0.72, 0.72, 12)); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4 + 0.2; line(p, 10, T.BARK, [[x - Math.cos(a) * 0.8, -0.45 - Math.sin(a) * 0.8], [x + Math.cos(a) * 0.8, -0.45 + Math.sin(a) * 0.8]], 0.12); } }
  line(p, 6, T.BARK_D, [[2.4, -1.2], [4.8, -1.3]], 0.16); pony(p, 5.6, 0.6, 2.2, 1, { fell: T.BARK_L });
  // Mann aus dem Norden: größer, schmal, langer Mantel
  p.group(); schatten(p, -5, 1.2, 0.7, 0.18);
  shape(p, 1, T.BARK_D, [[-5.3, 1.2], [-5.2, 0], [-4.5, 0], [-4.4, 1.2], [-4.75, 1.2], [-4.85, 0.4], [-4.95, 1.2]], 0.07); shape(p, 3, T.MOSS, [[-5.35, -1.55], [-4.45, -1.55], [-4.3, 0.4], [-5.5, 0.4]], 0.08); p.add(5, T.SHADOW, [[-4.8, -1.55], [-4.45, -1.55], [-4.3, 0.4], [-4.7, 0.4]]);
  shape(p, 5, T.SAND_D, oval(-4.88, -1.9, 0.25, 0.31, 9), 0.06); p.add(7, T.THATCH_D, [[-5.16, -1.7], [-5.15, -2.1], [-4.85, -2.26], [-4.65, -2.05], [-4.95, -1.95], [-5, -1.6]]); line(p, 7, T.MOSS, [[-4.5, -1.3], [-4.1, -0.7], [-3.7, -0.9]], 0.24, 0.16);
  zwerg(p, -7, 1.4, 2.3, 1, { rock: T.ROOF_RD, arm: [0.46, -0.5] });
  p.group(); for (let i = 0; i < 4; i++) shape(p, i, T.ASH, rect(-8.9 + (i % 2) * 0.15, 1.3 - i * 0.3, -7.9 + (i % 2) * 0.15, 1.56 - i * 0.3), 0.06);
}

/** Pferch der Kampfwidder unter einem Felsdach. */
function widder(p) {
  p.south(() => { p.group(); p.add(0, T.INK, chaikin([[-5.6, -1.2], [-4.6, -2.7], [-1.4, -3.4], [1.8, -2.8], [4.6, -3], [5.6, -1.2]], 1), DURCH); }); // Schatten des Felsdachs, nur von vorn zu sehen
  boden(p, 0, 0.2, 7.4, 1.9);
  ziege(p, -3.4, -0.5, 1.75, 1, { widder: true, fell: T.STONE_L }); ziege(p, 1.4, -0.9, 1.7, -1, { widder: true, fell: T.WHITE_D }); ziege(p, 3.9, 0.5, 1.9, 1, { widder: true, fell: T.STONE, frisst: true }); ziege(p, -0.9, 0.9, 1.95, -1, { widder: true, fell: T.WHITE_D });
  p.group(); for (let i = 0; i < 8; i++) { const x = -7 + i * 2, y = 2 - Math.abs(i - 3.5) * 0.25; line(p, 1, T.BARK_D, [[x, y], [x + 0.08, y - 1.4]], 0.28, 0.22); if (i < 7) for (const k of [0.45, 1.05]) line(p, 0, T.BARK, [[x, y - k], [x + 2, 2 - Math.abs(i - 2.5) * 0.25 - k]], 0.2); }
  zwerg(p, 6.6, 1, 2.4, -1, { rock: T.BARK, arm: [0.4, -0.56], haar: T.ROOF_R });
}

/** Köhlerplatz am Nordhang: rauchender Meiler, gestapeltes Holz, Stümpfe. */
function koehler(p) {
  boden(p, 0, 0.4, 8, 2.2, T.ASH);
  kiefer(p, -7, -0.8, 7.4); kiefer(p, 7.6, -0.4, 6.6, { wind: 0.12 });
  p.group(); schatten(p, 0.6, 0.4, 3.8, 0.7);
  const m = chaikin([[-3.6, 0.4], [-2.9, -1.8], [-1.3, -3.4], [0.5, -3.7], [2.2, -2.7], [3.3, -0.8], [3.7, 0.4]], 1); shape(p, 1, T.BARK, m, 0.16); p.add(3, T.BARK_L, chaikin([[-3, -0.2], [-2.5, -1.8], [-1.2, -3.1], [0, -3.3], [-0.9, -1.8], [-1.5, -0.2]], 1), DURCH); p.add(3, T.SHADOW, chaikin([[1, 0.4], [1.2, -2], [0.8, -3.6], [2.2, -2.7], [3.3, -0.8], [3.7, 0.4]], 1));
  for (let i = 0; i < 8; i++) p.add(4, T.INK, oval(-2.4 + i * 0.68, -0.3 - (i % 2) * 0.35, 0.14, 0.12, 6)); p.add(4, T.LAVA, oval(-1.1, -0.45, 0.16, 0.12, 6));
  rauch(p, 0.3, -4, 1.1);
  p.group(); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const x = 4.4 + i * 0.62 + r * 0.31, y = 1.4 - r * 0.52; shape(p, r * 3, T.BARK, oval(x, y, 0.31, 0.29, 9), 0.07); p.add(r * 3 + 2, T.BARK_L, oval(x, y, 0.2, 0.19, 8)); }
  for (const [x, y] of [[-4.8, 1.5], [-5.9, 0.7], [-3.4, 2]]) { shape(p, 12, T.BARK, [[x - 0.42, y], [x - 0.32, y - 0.6], [x + 0.32, y - 0.6], [x + 0.42, y]], 0.08); p.add(14, T.THATCH, oval(x, y - 0.6, 0.33, 0.14, 9)); }
  zwerg(p, -2.6, 1.6, 2.4, 1, { geraet: "stange", rock: T.ROCK_D, arm: [0.3, -0.5] });
}

/** Bergsee in einer Mulde des Hochkamms. */
function bergsee(p) {
  p.group(); // der See füllt nur die Mulde, die Wände ringsum sind das Gelände
  const ufer = chaikin([[-6.4, 0.1], [-5.4, -1.4], [-3, -1.6], [-1.8, -2.3], [0.8, -2], [2.4, -2.4], [4.6, -1.5], [5.8, -0.6], [4.8, 0.5], [3.6, 0.7], [2.6, 1.7], [0.2, 1.3], [-2, 1.9], [-4.2, 1.1]], 2);
  p.add(0, T.ROOF_RD, ufer.map(([a, b]) => [a * 1.13, b * 1.2 + 0.1]), fx({ feather: 0.7, a: 0.28 })); p.add(1, fels(p)[2], ufer.map(([a, b]) => [a * 1.05, b * 1.08]), NASS);
  p.add(2, T.WATER, ufer); p.add(3, T.INK, ufer.map(([a, b]) => [a * 0.9, b * 0.82 - 0.12]), TIEF);
  p.add(4, T.INK, chaikin([[-5, -1.3], [-1.8, -2.2], [0.8, -1.9], [2.4, -2.3], [5, -1.2], [2.4, -0.7], [0.2, -1.1], [-2.4, -0.5]], 1), TIEF); // Spiegelung der Wände
  for (let i = 0; i < 6; i++) { const x = -2.8 + p.rng() * 5.6, y = -0.3 + p.rng() * 1.2; line(p, 5, T.WATER_L, [[x - 0.7, y], [x, y - 0.05], [x + 0.7, y]], 0.08, 0.03, DURCH); }
  for (const [x, y, w] of [[-5.8, 1, 1.3], [-4.9, 1.7, 0.8], [5.6, 0.7, 1.3], [1.8, 2, 0.8], [2, 0.3, 0.6], [-3.6, -1.7, 0.9], [3.4, -2, 0.9]]) { p.group(); stein(p, 0, x, y, w, w * 0.62); }
  ziege(p, -1, 2.8, 1.7, -1, { frisst: true, fell: T.STONE_L });
}

/** Barren mit Prägung, zum Abholen gestapelt. */
function barren(p) {
  p.group(); schatten(p, 0.3, 0.1, 2.2, 0.3); for (const x of [-1.2, 1.1]) shape(p, 1, T.BARK, rect(x - 0.25, -0.3, x + 0.25, 0.1), 0.06);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) {
    const x = -1.55 + i * 1.02 + r * 0.51, y = -0.3 - r * 0.5, l = 3 + r * 5; shape(p, l, T.ASH, [[x - 0.48, y], [x - 0.36, y - 0.46], [x + 0.36, y - 0.46], [x + 0.48, y]], 0.06); p.add(l + 2, T.STONE, [[x - 0.36, y - 0.46], [x + 0.36, y - 0.46], [x + 0.38, y - 0.36], [x - 0.39, y - 0.36]]);
    if ((i + r) % 2) line(p, l + 3, T.TOWER_D, [[x - 0.14, y - 0.12], [x, y - 0.27], [x + 0.14, y - 0.12]], 0.05); if (i === 0 && r < 2) p.add(l + 3, T.ROOF_R, blob(x - 0.2, y - 0.1, 0.14, 0.08, 6, p.rng, 0.3), DURCH);
  }
  p.group(); line(p, 0, T.BARK, [[2.2, 0.2], [3.1, -0.9]], 0.13); shape(p, 1, T.ASH, [[2.8, -0.9], [3.1, -1.2], [3.5, -0.8], [3.2, -0.55]], 0.06);
}

/** Marschgepäck: Tragkorb, Schild und Hacke an einem Stein. */
function gepaeck(p) {
  p.group(); schatten(p, 0.2, 0.2, 2.2, 0.3); stein(p, 1, -0.7, 0, 2.6, 2);
  p.group(); line(p, 0, T.BARK, [[-2, 0.3], [-1, -2.9]], 0.16); line(p, 1, T.ASH, [[-1.7, -2.6], [-1, -2.9], [-0.2, -2.5]], 0.28, 0.12);
  shape(p, 2, T.ROOF_BD, oval(-0.5, -0.55, 0.92, 0.98, 14), 0.1); p.add(4, T.ASH, oval(-0.5, -0.55, 0.24, 0.26, 9)); for (let i = 0; i < 6; i++) p.add(4, T.GOLD_D, oval(-0.5 + Math.cos(i * 1.047) * 0.68, -0.55 + Math.sin(i * 1.047) * 0.73, 0.07, 0.07, 6)); p.add(5, T.SHADOW, [[-0.2, 0.36], [0.1, -1.2], [0.35, -0.8], [0.4, -0.3], [0.2, 0.15]]);
  p.group(); shape(p, 0, T.THATCH_D, [[0.7, 0.3], [0.55, -1.3], [1.9, -1.35], [1.85, 0.3]], 0.09); for (let i = 0; i < 4; i++) line(p, 2, T.BARK, [[0.62, -1 + i * 0.36], [1.86, -1.05 + i * 0.36]], 0.07); shape(p, 3, T.BARK, chaikin([[0.45, -1.2], [0.7, -1.7], [1.5, -1.85], [2, -1.5], [1.95, -1.15]], 1), 0.08); line(p, 5, T.BARK_D, [[0.75, -0.1], [0.4, -0.7], [0.65, -1.2]], 0.1);
}

const id = (n) => `gebirge-eisenberge-${n}`;
export const FUNDE = [
  { id: id("kettenhosen"), x: 4649, y: 917, stage: 5, scale: 0.6, up: 4.6, down: 1.4, half: 5.2, clear: true,
    name_de: "Geschmeidiges Eisen", name_en: "Pliant Iron", text_de: "Beinkleider aus feinem, biegsamem Metallgeflecht. Wie man sie macht, wussten nur Dáins Leute, und sie behielten es für sich.",
    text_en: "Leg-coverings of fine, flexible metal mesh. Only Dáin's people knew how to make them, and they kept it to themselves.", canon: "buch", source: "Der Hobbit, Kapitel 17", draw: kettenhosen },
  { id: id("rabenstein"), x: 4478, y: 868, stage: 4, scale: 0.55, up: 10.6, down: 1.2, half: 5, clear: true,
    name_de: "Rabenstein", name_en: "Ravens' Stone", text_de: "Raben vom Erebor brachten Thorins Botschaft zu Dáin. Der Stein, an dem sie erwartet werden, ist unsere Zutat.",
    text_en: "Ravens of Erebor carried Thorin's message to Dáin. The stone where they are awaited is our addition.", canon: "buch", source: "Der Hobbit, Kapitel 15 (Raben als Boten)", draw: rabenstein },
  { id: id("nains-mal"), x: 4709, y: 877, stage: 3, scale: 0.6, up: 7, down: 2, half: 7, clear: true,
    name_de: "Mal für Náin", name_en: "Memorial to Náin", text_de: "Náin, Grórs Sohn, fiel vor dem Osttor von Moria durch Azog. Sein Sohn Dáin rächte ihn. Dass die Eisenberge ihm ein Mal setzten, ist erfunden.",
    text_en: "Náin son of Grór fell to Azog before the East-gate of Moria. His son Dáin avenged him. That the Iron Hills raised him a memorial is invented.", canon: "frei", source: "Frei ergänzt: Denkmal; Náins Tod nach Der Herr der Ringe, Anhang A III", draw: nainsMal },
  { id: id("kornwagen"), x: 4585, y: 953, stage: 3, scale: 0.55, up: 4.6, down: 2, half: 10, clear: true,
    name_de: "Korn gegen Eisen", name_en: "Grain for Iron", text_de: "Zwerge bauten selten selbst an. Von den Menschen des Nordens kamen Korn und Vieh, zurück gingen Werkzeug und Waffen.",
    text_en: "Dwarves seldom farmed. Grain and cattle came from the Men of the North; tools and weapons went back.", canon: "buch", source: "The Peoples of Middle-earth, Of Dwarves and Men", draw: kornwagen },
  { id: id("widder"), x: 4786, y: 948, stage: 3, scale: 0.58, up: 6.8, down: 2.2, half: 8.6, clear: true,
    name_de: "Widderpferch", name_en: "Ram Fold", text_de: "Unter dem Felsdach stehen die Widder, auf denen Dáins Reiter im Film kämpfen. Im Buch kommen seine Zwerge zu Fuß.",
    text_en: "Under the overhang stand the rams that Dáin's riders use in the film. In the book his Dwarves come on foot.", canon: "film", source: "Der Hobbit: Die Schlacht der Fünf Heere", draw: widder },
  { id: id("koehler"), x: 4668, y: 818, stage: 3, scale: 0.6, up: 13, down: 3, half: 12, clear: true,
    name_de: "Köhlerplatz", name_en: "Charcoal Burners", text_de: "Die Öfen brauchen Kohle. Im Bergwald des Nordhangs schwelt ein Meiler, ringsum stehen nur noch Stümpfe.",
    text_en: "The furnaces need charcoal. In the wood on the northern slope a kiln smoulders among the stumps.", canon: "frei", source: "Frei ergänzt: Holzkohle für die Schmelzöfen", draw: koehler },
  { id: id("bergsee"), x: 4832, y: 945, stage: 2, scale: 0.72, up: 3.4, down: 3.4, half: 7.6, clear: true,
    name_de: "Eisenauge", name_en: "Iron Tarn", text_de: "Ein stiller See in einer Mulde des Hochkamms, mit rostrotem Rand. Ziegen kommen am Abend zum Trinken.",
    text_en: "A still tarn in a hollow of the high ridge, rimmed with rust. Goats come to drink at evening.", canon: "frei", source: "Frei ergänzt: Bergsee, passend zum Eisen der Berge", draw: bergsee },
  { id: id("barren"), x: 4693, y: 939, stage: 6, scale: 0.55, up: 2.6, down: 0.6, half: 3.8, clear: true,
    name_de: "Gestempelte Barren", name_en: "Stamped Ingots", text_de: "Roheisen, gewogen und gezeichnet, wartet auf die Träger. Der Winkel ist die Marke der Hütte.",
    text_en: "Raw iron, weighed and marked, waits for the bearers. The chevron is the furnace's stamp.", canon: "frei", source: "Frei ergänzt: Handel mit Eisen", draw: barren },
  { id: id("gepaeck"), x: 4467, y: 911, stage: 6, scale: 0.6, up: 3.2, down: 0.6, half: 2.6, clear: true,
    name_de: "Marschgepäck", name_en: "Marching Load", text_de: "Rundschild, Hacke und ein schwerer Tragkorb mit Vorräten. So beladen gingen Dáins Zwerge schneller, als man es ihnen zutraute.",
    text_en: "Round shield, mattock and a heavy pack of supplies. Laden like this, Dáin's Dwarves still marched faster than anyone expected.", canon: "buch", source: "Der Hobbit, Kapitel 17", draw: gepaeck },
];
