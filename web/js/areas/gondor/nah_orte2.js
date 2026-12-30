/**
 * Zweite Runde: weitere benannte Orte aus der Nähe. Grundzeichnung bleibt die aus places.js und towns.js, darüber liegt,
 * was man erst ab 11x sieht. Uferlinien sind Kopien aus places.js, dort sind sie nicht ausgeführt.
 */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { boat, line, oval, rect, shape } from "../../hires_kit.js";
import { shoreY } from "../../hires_harbour.js";
import { fallenBlocks } from "../../hires_masonry.js";
import { PLACES as OLD } from "./places.js";
import { TOWNS } from "./towns.js";
import { cart, folk, steed } from "./figures.js";
import { barrel, basket, bedroll, boulder, coil, crate, ferns, fire, grass, r, rail, rod, sack, shadow, shield, spears, stoneBlock, worn } from "./nah_bausteine.js";
import { filtered } from "./nah_korrekturen.js";

const SOFT = fx({ a: 0.5, soft: true }), WET = fx({ a: 0.8, feather: 0.25 });
const PELARGIR = [[-27.1, 13.2], [-24.4, 11.5], [-15.1, 9.4], [-10.3, 6.8], [-6.8, 3.7], [-3.2, 2.4], [0.7, 1.9], [1.8, 0.3], [8.8, -2.1], [11.2, -4.3], [19, -5.4], [21.6, -6.9], [27, -11.2]];
const HARLOND = [[-21.4, 6.1], [-15.9, 5.2], [-14.5, 3.4], [-12.5, 2.5], [12.7, 1.1], [18.2, -0.2], [22.3, -2.3], [25, -5]];

/** Möwe im Flug. */
const gull = (p, x, y, w = 0.9) => { line(p, 0, T.INK, chaikin([[x - w, y - 0.3], [x - w * 0.4, y - 0.42], [x, y], [x + w * 0.45, y - 0.46], [x + w, y - 0.26]], 1, false), 0.2, 0.09); line(p, 1, T.WHITE, chaikin([[x - w, y - 0.32], [x - w * 0.4, y - 0.44], [x, y - 0.02], [x + w * 0.45, y - 0.48], [x + w, y - 0.28]], 1, false), 0.12, 0.04); };
/** Stapel aus Balken, Stirnseiten zum Betrachter. */
function timber(p, x, y, n, k = 1) {
  shadow(p, x, y, n * 0.34 * k); p.group();
  for (let row = 0; row < 3; row++) for (let i = 0; i < n - row; i++) { const cx = x + (i - (n - row - 1) / 2) * 0.56 * k, cy = y - 0.26 * k - row * 0.47 * k; shape(p, row * 3, T.THATCH_D, oval(cx, cy, 0.27 * k, 0.26 * k, 10), 0.08); p.add(row * 3 + 2, T.BARK, oval(cx, cy, 0.11 * k, 0.11 * k, 7)); }
}
/** Wache mit Turmschild. */
const guard = (p, x, y, k) => { shadow(p, x, y, k * 0.9, k * 0.2); folk(p, x, y, k, T.TOWER_D, { spear: 5, helm: T.STONE_L, shield: T.TOWER_M }); };
/** Träger mit Last auf der Schulter. */
const porter = (p, x, y, k, c, load) => { shadow(p, x, y, k * 0.9, k * 0.2); folk(p, x, y, k, c, { hair: T.BARK_D, lean: 0.6 }); if (load === "sack") sack(p, x + 0.1, y - 3 * k, k * 0.9); else { p.group(); shape(p, 0, T.BARK_L, rect(x - 0.9 * k, y - 4.3 * k, x + 1 * k, y - 3.4 * k), 0.07); line(p, 2, T.BARK_D, [[x - 0.9 * k, y - 3.85 * k], [x + k, y - 3.85 * k]], 0.07); } };

/** Pelargir: Leben auf dem Kai. Träger, Tretkran, Fässer aus dem Süden, Zollwache, Laternen, Netze und Möwen. */
function pelargir(p) {
  OLD.landmark_pelargir.draw(p);
  const Y = (x) => shoreY(PELARGIR, x);
  const k = Y(20.8) - 0.5; shadow(p, 20.8, k, 1.8); // Kran mit Laufrad
  p.group(); rod(p, 0, T.BARK, [[20, k], [20.9, k - 5.6]], 0.34, 0.28); rod(p, 0, T.BARK, [[21.8, k], [20.9, k - 5.6]], 0.34, 0.28); rod(p, 2, T.BARK_L, [[19.4, k - 4.4], [24.2, k - 6.8]], 0.36, 0.24); line(p, 1, T.INK, [[24.1, k - 6.7], [24.1, k - 3.2]], 0.09);
  shape(p, 4, T.SAND, [[23.3, k - 3.2], [24.9, k - 3.2], [24.8, k - 2], [23.4, k - 2]], 0.1); line(p, 6, T.BARK_D, [[24.1, k - 3.2], [24.1, k - 2]], 0.1);
  const w = oval(20.8, k - 1.5, 1.2, 1.25, 18); line(p, 4, T.INK, [...w, w[0]], 0.42); line(p, 5, T.THATCH_D, [...w, w[0]], 0.26); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; line(p, 4, T.BARK, [[20.8 - Math.cos(a) * 1.1, k - 1.5 - Math.sin(a) * 1.15], [20.8 + Math.cos(a) * 1.1, k - 1.5 + Math.sin(a) * 1.15]], 0.14); }
  for (const [x, u, what, s] of [[-20.4, 0.9, "barrel", 0.62], [-19.5, 0.8, "barrel", 0.58], [-12.6, 1.1, "crate", 0.6], [-11.7, 0.9, "crate", 0.5], [-6.1, 0.9, "sack", 0.6], [5.2, 0.8, "barrel", 0.6], [8.2, 1, "crate", 0.62], [11.8, 0.7, "sack", 0.6], [12.5, 0.6, "sack", 0.55], [17.6, 0.8, "barrel", 0.6], [18.4, 0.7, "barrel", 0.55]]) { const y = Y(x) - u + 0.5; if (what === "barrel") barrel(p, x, y, s); else if (what === "crate") crate(p, x, y, s); else sack(p, x, y, s); }
  porter(p, -16.6, Y(-16.6) - 0.3, 0.5, T.BARK, "sack"); porter(p, -9.6, Y(-9.6) - 0.3, 0.5, T.THATCH_D, "crate"); porter(p, 6.6, Y(6.6) - 0.3, 0.5, T.STONE, "sack"); porter(p, 15, Y(15) - 0.3, 0.5, T.ROOF_RD, "crate");
  guard(p, 2.8, Y(2.8) - 0.4, 0.52); guard(p, -22.6, Y(-22.6) - 0.4, 0.52); folk(p, 9.8, Y(9.8) - 0.4, 0.5, T.ROOF_BD, { hair: T.STONE_L }); // der Zollschreiber
  for (const x of [-13.8, -0.4, 14.2]) { const y = Y(x) - 0.4; p.group(); p.add(0, T.GLOW, oval(x, y - 2.9, 0.9, 0.9, 14), SOFT); line(p, 1, T.INK, [[x, y], [x, y - 2.6]], 0.17); shape(p, 2, T.WINDOW, rect(x - 0.24, y - 3.2, x + 0.24, y - 2.6), 0.08); } // Laternen
  coil(p, -17.7, Y(-17.7) + 0.2, 0.45); coil(p, 7.4, Y(7.4) + 0.2, 0.45); p.group(); for (const [x, u] of [[-20, 15], [-9, 14], [4, 13], [16, 17], [22, 12]]) gull(p, x, Y(x) - u, 0.75);
  p.group(); for (const [x, y] of [[-16.8, 13.8], [-4, 8.6], [6, 4.4], [15, 1]]) line(p, 0, T.WATER_L, chaikin([[x - 1.4, y], [x, y - 0.14], [x + 1.5, y + 0.05]], 1, false), 0.14, 0.04);
}

/** Harlond: Bauholz und Steine für die Stadt, ein beladener Karren, Träger, Wachen am Kai und Möwen. */
function harlond(p) {
  OLD.icon_harbor_ship.draw(p);
  const Y = (x) => shoreY(HARLOND, x);
  timber(p, 15.6, Y(15.6) - 1, 5, 1); timber(p, 18.4, Y(18.4) - 1.3, 4, 0.9);
  for (const [x, y, w, h] of [[-17.4, 3.2, 1.7, 0.85], [-15.7, 3, 1.5, 0.8], [-16.6, 2.3, 1.6, 0.8]]) stoneBlock(p, x, y, w, h, [T.WHITE_D, T.STONE, T.WHITE]); // behauene Steine
  shadow(p, 0.8, -1.2, 2.4); cart(p, 0.8, -1.2, 0.72, -1, null); sack(p, 0.4, -2.6, 0.7); sack(p, 1.6, -2.6, 0.65);
  porter(p, -7.8, Y(-7.8) - 0.4, 0.72, T.BARK, "sack"); porter(p, -5, Y(-5) - 0.3, 0.72, T.THATCH_D, "crate"); porter(p, 6.4, Y(6.4) - 0.3, 0.72, T.STONE, "sack");
  guard(p, -14, -0.6, 0.74); guard(p, 9.4, -2.2, 0.74); coil(p, -10.4, Y(-10.4) - 0.2, 0.6); crate(p, 13, Y(13) - 0.7, 0.6); basket(p, -0.6, Y(-0.6) - 0.5, 0.65, T.STONE_L);
  p.group(); line(p, 0, T.BARK_D, [[-13, -2.2], [-13, -8]], 0.22, 0.17); shape(p, 1, T.TOWER_D, chaikin([[-12.9, -7.9], [-11, -7.6], [-9.4, -7.9], [-9.7, -6.6], [-11, -6.4], [-12.9, -6.2]], 1), 0.1); line(p, 3, T.WHITE, [[-11.4, -6.6], [-11.4, -7.4]], 0.14); for (const s of [-1, 1]) line(p, 3, T.WHITE, [[-11.4, -7], [-11.4 + s * 0.45, -7.45]], 0.11, 0.05); // Fahne der Stadt
  p.group(); for (const [x, y] of [[-4, -9.4], [3, -10.4], [16, -6], [-19, -1.5]]) gull(p, x, y); for (const x of [-11.6, 7]) { p.add(3, T.WHITE, oval(x, Y(x) - 1.7, 0.34, 0.2, 9)); p.add(3, T.WHITE, oval(x + 0.28, Y(x) - 1.95, 0.15, 0.14, 7)); }
  grass(p, -18, 1.4, 3, 1.2, 12, 0.7);
}

/** Cair Andros: gedämpfte Wiese, Kapelle aus Zelten der Besatzung, Wachen auf der Mauer, Brandung am Bug, Boote am Steg. */
function cairAndros(p) {
  filtered(p, OLD["Cair Andros"].draw, (t) => (t === T.HILL_M ? { tone: T.HILL_D } : t === T.HILL_D ? { tone: T.MOSS } : undefined));
  grass(p, 0.4, 11, 6, 7, 60, 0.75, [T.MOSS, T.LEAF_D, T.HILL_M]);
  for (const x of [-3.6, -1.4, 2.8, 4.8]) { p.group(); p.add(0, T.TOWER_D, [[x - 0.3, 0.6], [x - 0.22, -0.4], [x + 0.22, -0.4], [x + 0.3, 0.6]]); p.add(1, T.STONE_L, oval(x, -0.62, 0.2, 0.26, 9)); line(p, 0, T.INK, [[x + 0.42, 0.6], [x + 0.45, -1.8]], 0.09); }
  guard(p, -0.8, 5, 0.62); guard(p, 2.2, 5, 0.62); fire(p, -2.8, 12.6, 0.55); folk(p, -4.2, 12.4, 0.62, T.LEAF_D, { sit: true, hood: T.MOSS }); spears(p, 4.2, 13.2, 0.55, 4); crate(p, 8.6, 11, 0.55); barrel(p, 9.7, 11.1, 0.55); coil(p, 11.4, 11.4, 0.45);
  p.group(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.add(0, T.FOAM, blob(-1.3 + s * (0.7 + i * 0.95), -25.4 + i * 1.7, 1 - i * 0.12, 0.5, 11, p.rng, 0.2), WET); // die Strömung bricht am Bug
  p.group(); for (const [x, y] of [[-3.6, -21.4], [3.2, -17.4], [-6.2, -9]]) p.add(0, T.MOSS, blob(x, y, 0.8, 0.35, 9, p.rng, 0.3), WET); for (const [x, y] of [[-8, -21], [7, -23], [10, -8]]) gull(p, x, y, 0.8);
}

/** Linhir: Netze am Ufer, Schilde an der Mauer, Karren und Leute an der Furt, Zeichen des Kampfes erst ab dem Fluss. */
function linhir(p) {
  TOWNS.Linhir.draw(p);
  for (const [x, y] of [[-15.8, 0.8], [-13.4, 0.2], [-9.6, -0.9], [-7.4, -1.6]]) shield(p, x, y + 0.6, 0.5, x < -12 ? T.ROOF_BD : T.TOWER_M, {});
  p.group(); for (const x of [-16.6, -13.8, -11]) line(p, 0, T.BARK_D, [[x, 5.2], [x + 0.1, 2.9]], 0.16); for (let i = 0; i < 4; i++) line(p, 1, T.INK, chaikin([[-16.6, 3.1 + i * 0.42], [-15.2, 3.6 + i * 0.42], [-13.8, 3 + i * 0.42], [-12.4, 3.5 + i * 0.42], [-11, 3.1 + i * 0.42]], 1, false), 0.055); for (let i = 1; i < 12; i++) line(p, 1, T.INK, [[-16.6 + i * 0.47, 3.3], [-16.5 + i * 0.47, 4.8]], 0.045); // Netze zum Trocknen
  folk(p, -9.6, 4.2, 0.72, T.STONE, { sit: true, hair: T.STONE_L }); basket(p, -8.2, 4.4, 0.7, T.STONE_L); barrel(p, -18.2, 3.6, 0.6); guard(p, -6.8, 0.6, 0.72);
  shadow(p, 11.4, 12.4, 2.4); cart(p, 11.4, 12.4, 0.66, -1, T.SAND); folk(p, 8.4, 12.6, 0.72, T.BARK, { hood: T.THATCH_D }); p.group(); for (const [x, y] of [[-2, -14.6], [6, -15.6]]) gull(p, x, y, 0.8); grass(p, -12, 5.6, 6, 0.6, 30, 0.7);
}

/** Calembel: gedämpfter Hof, Markt vor der Halle, Gänse, Wäsche, Beete, Wache am Tor. */
function calembel(p) {
  filtered(p, TOWNS.Calembel.draw, (t, ring) => (t === T.GRASS_L && ring.length >= 28 ? { tone: T.HILL_D } : undefined));
  worn(p, 0.4, 1.2, 4.6, 1.4, T.EARTH, 6); grass(p, 0, -0.6, 12, 3, 40, 0.65, [T.MOSS, T.LEAF_D, T.HILL_M]);
  for (const [x, y, t] of [[-3.8, 1.8, T.ROOF_RD], [2.8, 2.2, T.THATCH]]) { shadow(p, x, y, 1.4); p.group(); for (const d of [-1.1, 1.1]) line(p, 0, T.BARK_D, [[x + d, y], [x + d, y - 2]], 0.15); shape(p, 2, T.BARK_L, rect(x - 1.2, y - 0.95, x + 1.2, y - 0.6), 0.07); shape(p, 1, t, [[x - 1.5, y - 1.8], [x - 1, y - 2.7], [x + 1, y - 2.7], [x + 1.5, y - 1.8]], 0.09); for (let i = 0; i < 4; i++) p.add(4, i % 2 ? T.GOLD_D : T.LEAF_M, oval(x - 0.8 + i * 0.5, y - 1.08, 0.2, 0.16, 8)); }
  folk(p, -1.7, 2.4, 0.66, T.LEAF_D, { hair: T.BARK_D }); folk(p, 0.6, 2.2, 0.66, T.STONE, { hood: T.ROOF_BD }); basket(p, -0.6, 2.7, 0.55, T.GOLD_D);
  p.group(); for (const [x, y, s] of [[8.8, 2.4, 1], [9.9, 2, 1], [10.6, 2.6, -1]]) { shape(p, 0, T.WHITE, oval(x, y - 0.35, 0.42, 0.25, 11), 0.06); line(p, 2, T.WHITE, [[x + s * 0.3, y - 0.45], [x + s * 0.45, y - 1]], 0.14, 0.11); line(p, 2, T.GOLD_D, [[x + s * 0.45, y - 1], [x + s * 0.7, y - 0.95]], 0.09); } // Gänse
  for (const s of [-1, 1]) guard(p, s * 2.3, 5, 0.68); boulder(p, -10.6, 5.6, 1.4, 0.7, undefined, 1); ferns(p, 11, 5.4, 0.8, 4);
}

/** Ethring: die Brücke bekommt Widerlager an beiden Ufern, dazu Müller, Waschfrau, Weide und Fischreuse. */
function ethring(p) {
  TOWNS.Ethring.draw(p);
  for (const [x, y, w] of [[-2.3, 2.6, 3], [2.8, 0.4, 2.6], [2.6, 13, 3], [8.6, 10.9, 2.8]]) { boulder(p, x, y, w, 1.1, undefined, 0.6); boulder(p, x + w * 0.45, y + 0.5, w * 0.5, 0.7); } // Uferpackung
  fallenBlocks(p, -4.4, 4.2, 1.4, 4); p.group(); for (const [x, y] of [[0.2, 6.2], [2.4, 8.6], [6.4, 5]]) line(p, 0, T.FOAM, chaikin([[x - 1.1, y + 0.1], [x, y - 0.12], [x + 1.2, y + 0.1]], 1, false), 0.18, 0.05);
  folk(p, -4.6, 3, 0.75, T.ROOF_BD, { sit: true, hood: T.WHITE_D }); basket(p, -6, 3.2, 0.75, T.WHITE); folk(p, 6.6, -3.8, 0.75, T.THATCH_D, { hair: T.BARK_D }); sack(p, 7.8, -3.9, 0.7); sack(p, 8.7, -3.7, 0.6);
  p.group(); rail(p, [[-9.4, 7.6], [-6.6, 8], [-3.8, 7.6]], 1); steed(p, -8, 7, 0.55, 1, T.BARK, { graze: true }); grass(p, -9, 7, 4.6, 1.2, 30, 0.75); grass(p, 11, 10.4, 3.6, 1, 20, 0.75); ferns(p, 9.4, -1.6, 0.8, 4);
}

/** Amon Hen: alte Pflasterung mit Gras in den Fugen, Risse und Moos am Hochsitz, Laub, Farn und gestürzte Brüstung. */
function amonHen(p) {
  filtered(p, OLD["Amon Hen"].draw, (t) => (t === T.HILL_M ? { tone: T.HILL_D } : undefined));
  p.group(); for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283, c = Math.cos(a), s = Math.sin(a); line(p, 0, T.HATCH, [[c * 3.2, -6.6 + s * 0.75], [c * 6, -6.6 + s * 1.42]], 0.11, 0.09); } const ring = oval(0, -6.6, 4.6, 1.1, 24); line(p, 0, T.HATCH, [...ring, ring[0]], 0.1);
  for (let i = 0; i < 9; i++) { const a = r(p, 0, 6.283); p.add(1, T.MOSS, blob(Math.cos(a) * 5, -6.6 + Math.sin(a) * 1.15, 0.7, 0.2, 9, p.rng, 0.35), WET); }
  p.group(); for (const pts of [[[-1.4, -12.6], [-1, -11.4], [-1.5, -10.2]], [[0.4, -9.6], [0.1, -8.6], [0.6, -7.4]], [[1.4, -12.2], [1.7, -11]]]) line(p, 0, T.INK, chaikin(pts, 1, false), 0.13, 0.04); p.add(1, T.MOSS, blob(-1.4, -7.4, 0.9, 0.35, 10, p.rng, 0.35)); p.add(1, T.MOSS, blob(-2, -12.5, 0.6, 0.22, 9, p.rng, 0.35)); line(p, 1, T.WHITE_D, [[-2.1, -12.4], [1.8, -12.4]], 0.14, 0.05);
  p.group(); for (let i = 0; i < 30; i++) p.add(0, [T.LEAF_Y, T.THATCH_D, T.BARK_L][i % 3], blob(r(p, -8, 8), r(p, -4.6, 2.6), 0.24, 0.13, 7, p.rng, 0.3));
  for (const [x, y] of [[-6.4, -2.4], [6.2, -2], [-11.4, 3.6], [10.2, 4]]) ferns(p, x, y, 0.95, 5); fallenBlocks(p, -6.8, 0.6, 2.4, 5); fallenBlocks(p, 5.4, 1.6, 2, 4); grass(p, 0, 0.6, 12, 3, 60, 0.85, [T.MOSS, T.LEAF_D, T.THATCH_D]);
}

/** Argonath: Risse, Flechten und Wasserspuren an den Königen, Büsche in den Spalten, Vögel um die Häupter, das Boot auf dem Fluss. */
function argonath(p) {
  filtered(p, OLD.landmark_argonath.draw, (t, ring) => (ring.every(([x, y]) => Math.abs(x) < 3 && y > -2 && y < 5) ? false : undefined)); // das Boot stand im Gras
  boat(p, 1, -5.2, 0.4);
  for (const s of [-1, 1]) {
    const X = s * 10.4; p.group();
    for (const pts of [[[1.9, -18.6], [1.3, -16.4], [1.9, -14.8]], [[-1.7, -11.6], [-1.1, -9], [-1.7, -6.4], [-1.3, -4.2]], [[2.9, -9], [2.5, -6.6], [3.1, -4.2]], [[-3, -15.2], [-2.7, -12.4], [-3.2, -10]]]) line(p, 0, T.INK, chaikin(pts.map(([x, y]) => [X + x, y]), 1, false), 0.15, 0.04);
    for (const [x, y, w] of [[-1.6, -19.4, 0.8], [2.4, -18.2, 0.6], [-2.6, -5, 0.9], [1.2, -3.4, 1.1], [-3.6, -3.2, 0.9]]) { p.add(1, T.MOSS, blob(X + x, y, w, w * 0.36, 10, p.rng, 0.35), WET); p.add(2, T.THATCH_D, blob(X + x + 0.3, y + 0.24, w * 0.4, w * 0.2, 8, p.rng, 0.35), WET); }
    for (const x of [-2.2, 0.2, 1.9]) line(p, 1, T.ROCK_M, [[X + x, -8], [X + x + 0.1, -3]], 0.26, 0.08, SOFT); // Wasserspuren
    for (const [x, y] of [[-4.4, -2.7], [4, -2.6], [4.6, 0.6]]) for (let i = 0; i < 5; i++) p.add(3, i % 2 ? T.LEAF_M : T.LEAF_D, blob(X + x + r(p, -0.6, 0.6), y - r(p, 0, 0.6), 0.45, 0.3, 8, p.rng, 0.3));
  }
  p.group(); for (const [x, y] of [[-14.6, -25.6], [-6.6, -27], [-4.6, -22], [6.2, -24.6], [15.4, -26.4], [3, -19]]) line(p, 0, T.TOWER_D, chaikin([[x - 0.9, y - 0.36], [x - 0.3, y - 0.3], [x, y], [x + 0.35, y - 0.34], [x + 0.95, y - 0.3]], 1, false), 0.17, 0.05);
}

/** Henneth Annûn: grauer Fels statt rötlichem, hinter dem Schleier Vorräte, Lager und Waldläufer der Wache. */
const MORDOR = new Map([[T.MORD_M, T.ROCK_M], [T.MORD_D, T.ROCK_D]]);
function hennethAnnun(p) {
  filtered(p, OLD.closeup_henneth_annun.draw, (t) => (MORDOR.has(t) ? { tone: MORDOR.get(t) } : undefined));
  bedroll(p, -4.6, 0, 0.75, T.MOSS); barrel(p, 4.9, -0.1, 0.65); barrel(p, 5.6, 0.2, 0.55); spears(p, -2.6, -0.4, 0.62, 4); shadow(p, 3.4, 0, 0.8); folk(p, 3.4, 0, 0.78, T.LEAF_D, { hood: T.MOSS });
  shadow(p, -8.6, 3.4, 0.9); folk(p, -8.6, 3.4, 0.82, T.LEAF_M, { hood: T.LEAF_D, spear: 4.8 }); shadow(p, 10.6, 3.2, 0.9); folk(p, 10.6, 3.2, 0.82, T.MOSS, { hood: T.LEAF_D });
  p.group(); for (const pts of [[[-12, -9], [-11, -6], [-12, -3]], [[-6.8, -14], [-7.4, -11], [-6.8, -8.6]], [[8, -13], [8.8, -9.6], [8, -6]], [[12.6, -8], [12, -4.6], [12.8, -1.6]]]) line(p, 0, T.INK, chaikin(pts, 1, false), 0.17, 0.05);
  for (const [x, y, w] of [[-10.4, -11.6, 1.6], [6.6, -14, 1.7], [-13.4, -1.4, 1.3], [12.4, -0.6, 1.4], [-5.8, -5, 0.8], [6, -8, 0.8]]) p.add(1, T.MOSS, blob(x, y, w, w * 0.32, 11, p.rng, 0.35), WET);
  for (const [x, y] of [[-12, 3.4], [6.8, 3], [13.2, 4.6], [-6.4, 5.6]]) ferns(p, x, y, 1, 5); boulder(p, -10.8, 5.4, 1.8, 0.9, undefined, 1); boulder(p, 11.6, 5.6, 1.6, 0.8, undefined, 1);
}

const near = (key, draw, base = OLD) => ({ [key]: { ...base[key], draw } });
export const PLACES = {
  ...near("landmark_pelargir", pelargir), ...near("icon_harbor_ship", harlond), ...near("Cair Andros", cairAndros), ...near("Linhir", linhir, TOWNS), ...near("Calembel", calembel, TOWNS),
  ...near("Ethring", ethring, TOWNS), ...near("Amon Hen", amonHen), ...near("landmark_argonath", argonath), ...near("closeup_henneth_annun", hennethAnnun),
};
