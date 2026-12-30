/** Korrekturen aus der Durchsicht: vorhandene Motive im richtigen Maß, ohne harte Sockel, an der passenden Stelle. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { archRing, line, nature, oval, rubble, shape, tufts } from "../../hires_kit.js";
import { drum, fallenBlocks, oldColumn, oldWall } from "../../hires_masonry.js";
import { cart, folk, oldStone, rider, sub } from "./figures.js";
import { coastBeacon, druedainWatch, ringFort } from "./draw_west.js";
import { rauros } from "./draw_rohan.js";
import { bedroll, bow, dryWall, fern, ferns, grass, quiver, r, rod, shadow, stoneBlock, worn } from "./nah_bausteine.js";
import { SMALL as PAKET } from "../../pakete/stimmung/doerfer.js";
import { GONDOR as SPOTS, versionAt } from "../../pakete/stimmung/verteilung.js";
import { tarlangNeck } from "../../pakete/bauwerke/motive.js";

/** Waldkauz: gedrungen, großer runder Kopf ohne Ohren, Gesicht halb abgewandt. Etwa 2 Einheiten mal k hoch. */
export function owl(p, x, y, k, s = 1) {
  const q = sub(p, x, y, k, s); q.group();
  shape(q, 0, T.BARK_L, chaikin([[-0.45, 0], [-0.68, -0.7], [-0.6, -1.3], [-0.5, -1.75], [-0.1, -2.05], [0.35, -1.95], [0.55, -1.55], [0.5, -1.1], [0.42, -0.5], [0.15, 0]], 1), 0.09);
  q.add(2, T.BARK, chaikin([[-0.62, -1.2], [-0.2, -1.25], [0.02, -0.6], [-0.2, 0.35], [-0.42, 0.3], [-0.66, -0.6]], 1)); // Flügel und Schwanz
  q.add(2, T.SAND, chaikin([[0.02, -1.85], [0.42, -1.8], [0.55, -1.5], [0.4, -1.2], [0.05, -1.25], [-0.08, -1.55]], 1)); // Schleier
  for (const a of [0.1, 0.4]) q.add(3, T.INK, oval(a, -1.55, 0.085, 0.1, 7));
  line(q, 3, T.BARK_D, [[0.27, -1.5], [0.29, -1.32]], 0.1, 0.03);
  for (let i = 0; i < 4; i++) line(q, 3, T.BARK_D, [[0.12 + (i % 2) * 0.16, -1 + i * 0.2], [0.13 + (i % 2) * 0.16, -0.86 + i * 0.2]], 0.07, 0.03);
}

function owlGlide(p, x, y, k, s) {
  const q = sub(p, x, y, k, s); q.group();
  for (const [d, tone] of [[-1, T.BARK], [1, T.BARK_L]]) {
    shape(q, 0, tone, chaikin([[0.1 * d, -0.35], [1.1 * d, -0.85], [2.1 * d, -0.75], [2.7 * d, -0.2], [2.2 * d, -0.15], [1.4 * d, 0.05], [0.4 * d, 0.25]], 1), 0.08);
    for (const a of [1.2, 1.7, 2.2]) line(q, 2, T.BARK_D, [[a * d, -0.6], [(a + 0.12) * d, -0.12]], 0.07, 0.03);
  }
  shape(q, 3, T.BARK_L, chaikin([[-0.3, -0.5], [0, -0.8], [0.32, -0.5], [0.25, 0.4], [0.3, 0.8], [-0.28, 0.8], [-0.22, 0.4]], 1), 0.08);
  q.add(5, T.SAND, oval(0.02, -0.5, 0.2, 0.18, 8)); q.add(6, T.INK, oval(-0.06, -0.5, 0.05, 0.06, 6)); q.add(6, T.INK, oval(0.1, -0.5, 0.05, 0.06, 6));
}

/** Mauerstumpf der Flussfeste, oben sitzt ein Kauz, ein zweiter gleitet ab. */
function owls(p) {
  p.group();
  shape(p, 0, T.WHITE_D, [[-3.6, 0.2], [-3.5, -3], [-2.8, -3.1], [-2.7, -4.2], [-1.4, -4.1], [-1.3, -5.2], [0.4, -5.2], [0.5, -4.4], [1.5, -4.3], [1.6, -2.8], [2.6, -2.6], [2.8, -1.4], [3.6, -1.2], [3.8, 0.2]], 0.12);
  p.add(2, T.STONE, [[0.9, -4.35], [1.5, -4.3], [1.6, -2.8], [2.6, -2.6], [2.8, -1.4], [3.6, -1.2], [3.8, 0.2], [0.8, 0.2]]);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = -3.2 + j * 1.5 + (i % 2) * 0.7, y = -0.6 - i * 0.85; if (x < 2.6 - i * 0.5 && x > -3.4 + i * 0.4) line(p, 3, T.HATCH, [[x, y], [x + 0.8, y]], 0.07); }
  p.add(4, T.INK, [[-1, -1.7], [-1, -3], [-0.8, -3.3], [-0.6, -3], [-0.6, -1.7]]); // Scharte
  for (const [x, y] of [[-2.9, -0.3], [2.4, -0.4]]) p.add(4, T.MOSS, blob(x, y, 0.7, 0.3, 8, p.rng, 0.4));
  rubble(p, 3.4, 0.5, 1.4, 5);
  owl(p, -0.5, -5.2, 0.85); owlGlide(p, 3.6, -6.6, 0.85, 1);
  tufts(p, 0, 0.5, 4.6, 0.4);
}

/** Tarlangs Hals wie bisher, nur die Straße so schmal und erdig wie die der Karte, an die sie unten anschließt. */
function tarlang(p) {
  const road = chaikin([[0.2, -5.7], [1.4, -4.4], [-1.6, -2.8], [-1.8, -1.6], [2.6, -0.2], [3.4, 1.4], [4.6, 3.6], [9, 8]], 2, false);
  const long = (ring) => ring.length > 24;
  tarlangNeck(new Proxy(p, { get: (o, key) => (key !== "add" ? (typeof o[key] === "function" ? o[key].bind(o) : o[key]) : (l, tone, ring, f) => {
    if (tone === T.SAND && long(ring)) line(o, l, T.ROCK_M, road, 0.8, 0.95);
    else if (tone === T.INK && f && long(ring)) line(o, l, T.ROCK_D, road, 1.05, 1.2);
    else if (tone === T.HILL_M || tone === T.HILL_L || (tone === T.INK && !f && size(ring)[0] > 10 && size(ring)[2] < -4)) return; // den Sattel macht das Gelände
    else o.add(l, tone, ring, f);
  }), set: (o, key, v) => { o[key] = v; return true; } }));
}

const SOFT = fx({ a: 0.5, soft: true }), WET = fx({ a: 0.8, feather: 0.25 });
/** Zeichnet die alte Fassung, change(tone, ring) lässt eine Fläche weg (false) oder ändert Ton und Verlauf. */
export function filtered(p, old, change) {
  old(new Proxy(p, {
    get: (o, key) => (key === "add" ? (l, tone, ring, f) => { const c = ring ? change(tone, ring) : undefined; if (c !== false) o.add(l, c?.tone ?? tone, ring, c?.fx ?? f); } : typeof o[key] === "function" ? o[key].bind(o) : o[key]),
    set: (o, key, v) => { o[key] = v; return true; },
  }));
}
const size = (ring) => { const xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), Math.max(...ys)]; };

/** Graureiher im Flachwasser: schmal, auf hohen Beinen, der Hals als S. Keine Wasserscheibe, nur Ringe um die Beine. */
function greyHeron(p) {
  p.group(); for (const [w, y] of [[1.5, 0.05], [2.4, 0.25]]) for (const s of [-1, 1]) line(p, 0, T.FOAM, chaikin([[s * w * 0.3, y + 0.12], [s * w * 0.8, y + 0.05], [s * w, y - 0.05]], 1, false), 0.09, 0.03);
  for (const [a, b] of [[0.15, 0.05], [0.5, 0.65]]) line(p, 1, T.INK, [[a, -1.9], [b + 0.12, -0.95], [b, 0.05]], 0.13, 0.09);
  shape(p, 2, T.STONE_L, chaikin([[-0.6, -2.7], [0, -3.1], [0.9, -2.8], [2, -1.9], [1, -1.75], [0, -1.8], [-0.5, -2.1]], 2), 0.09); p.add(4, T.ROCK_M, chaikin([[0.2, -2.9], [0.9, -2.75], [2.1, -1.8], [1, -1.95], [0.2, -2.3]], 1)); line(p, 5, T.TOWER_M, [[0.9, -2.15], [2.1, -1.8]], 0.13, 0.05);
  const neck = chaikin([[-0.4, -2.6], [-1, -3.1], [-0.6, -3.9], [-0.9, -4.6], [-1.1, -4.9]], 2, false); line(p, 5, T.INK, neck, 0.42, 0.3); line(p, 6, T.WHITE_D, neck, 0.27, 0.2);
  shape(p, 7, T.WHITE_D, oval(-1.2, -5, 0.33, 0.22, 10), 0.07); line(p, 9, T.GOLD_D, [[-1.45, -4.98], [-2.6, -4.72]], 0.16, 0.04); line(p, 9, T.INK, chaikin([[-1.35, -5.12], [-0.9, -5.1], [-0.3, -4.75]], 1, false), 0.11, 0.03);
  p.group(); for (let i = 0; i < 9; i++) { const x = 2.6 + r(p, -0.5, 0.8); line(p, 0, i % 2 ? T.LEAF_D : T.MOSS, [[x, 0.3], [x + r(p, -0.2, 0.3), -r(p, 1.6, 3)]], 0.13, 0.04); } for (const x of [2.7, 3.2]) line(p, 1, T.BARK, [[x, -2.6], [x + 0.04, -3.3]], 0.24);
}
/** Meilenstein: das alte Pflaster nur noch in Resten, kein Streifen im Gras. */
function mile(p) {
  worn(p, 0.6, 1.1, 5.6, 0.8, T.EARTH, 6);
  p.group(); for (const [x, y] of [[-5.4, 1.5], [-4.2, 1.1], [-2.8, 1.5], [0.8, 1.2], [2.3, 1.6], [3.6, 1.2], [5.2, 1.7]]) shape(p, 0, T.STONE, blob(x, y, 0.62, 0.28, 8, p.rng, 0.15), 0.06);
  shadow(p, -0.8, 0.2, 1.3); oldStone(p, -1, 0.2, 1.5, 0.35); shadow(p, 3.4, 0.3, 2);
  drum(p, 3.2, 0.3, 0.5, 3.2); folk(p, -5, 0.2, 0.85, T.BARK_L, { hood: T.BARK, lean: 1.4 }); p.group(); line(p, 0, T.BARK_D, [[-4, -2.6], [-3.6, 0.2]], 0.1); grass(p, 0, 0.9, 6, 0.8, 34, 0.7);
}
/** Wallburg: dieselben Wälle, aber trockenes Berggras statt heller Scheiben. */
const wallburg = (p) => { filtered(p, ringFort, (t, ring) => { const w = size(ring)[0]; return ring.length === 30 ? (t === T.GRASS_L ? { tone: T.HILL_M, fx: SOFT } : t === T.GRASS ? { tone: T.HILL_M } : undefined) : t === T.SAND && w > 0.8 ? { tone: T.EARTH, fx: SOFT } : undefined; }); grass(p, 0, -4.4, 6, 1.6, 30, 0.7, [T.MOSS, T.HILL_D, T.THATCH_D]); grass(p, 0, 2, 13, 2.4, 40, 0.8, [T.MOSS, T.HILL_D, T.THATCH_D]); ferns(p, -8, -4.6, 0.6, 4); };
/** Küstenfeuer: ruhige Glut im Korb statt roter Zungen. */
function beacon(p) {
  filtered(p, coastBeacon, (t) => (t === T.LAVA || t === T.LAVA_H ? false : undefined));
  p.group(); p.add(0, T.GLOW, oval(-0.3, -14, 3, 2.4, 18), SOFT);
  for (const [x, h, w] of [[-1.1, 1.3, 0.5], [-0.3, 2.3, 0.65], [0.6, 1.6, 0.5]]) { p.add(1, T.LAVA_H, chaikin([[x - w, -13.1], [x - w * 0.8, -13.1 - h * 0.5], [x + 0.1, -13.1 - h], [x + w * 0.6, -13.1 - h * 0.5], [x + w, -13.1]], 2)); p.add(2, T.WINDOW, chaikin([[x - w * 0.5, -13.1], [x, -13.1 - h * 0.55], [x + w * 0.5, -13.1]], 1)); }
  line(p, 3, T.TOWER_D, [[-2.2, -13.15], [1.6, -13.15]], 0.24);
}
/** Rauros: die Treppe ist in den Fels getreten und läuft im Zickzack, der Gischt steht als Schleier vor dem Fuß. */
function falls(p) {
  filtered(p, rauros, (t, ring) => {
    const [w, h, y] = size(ring), x = ring[0][0];
    if (x < -6 && x > -20 && h < 1 && h > 0.4 && w > 1.5 && w < 2.6 && y < 1 && (t === T.STONE_L || t === T.INK)) return false; // lose Blöcke der alten Fassung
    return t === T.FOAM && y > -5.4 && w < 7 && h < 4 && h > 0.5 && w / h < 3.2 ? { fx: fx({ a: 0.32, soft: true }) } : undefined;
  });
  p.group(); const zig = [[-14.6, 0.6], [-11.4, -1.4], [-14.2, -4], [-10.4, -6.2], [-12.4, -8.6], [-9.4, -10.8], [-8.6, -13]];
  for (let i = 1; i < zig.length; i++) { const [a, b] = [zig[i - 1], zig[i]]; line(p, 0, T.INK, [[a[0], a[1] + 0.2], [b[0], b[1] + 0.2]], 1.15, 0.95); line(p, 1, T.STONE, [a, b], 0.85, 0.68); for (let k = 0; k < 8; k++) { const f = (k + 0.5) / 8, x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f); line(p, 2, T.ROCK_L, [[x - 0.2, y - 0.38], [x + 0.2, y - 0.34]], 0.16); line(p, 3, T.ROCK_D, [[x + 0.05, y - 0.36], [x + 0.03, y + 0.36]], 0.09); } }
  p.group(); for (let i = 0; i < 9; i++) p.add(0, T.FOAM, blob(-8 + i * 2 + r(p, -0.5, 0.5), 0.6 - r(p, 0, 1.8), r(p, 2, 3.4), r(p, 0.8, 1.7), 14, p.rng, 0.12), fx({ a: 0.4, soft: true }));
  for (const [x, y] of [[-6, -20], [7, -19], [2.6, -12.4]]) line(p, 1, T.WHITE, [[x - 0.8, y - 0.3], [x, y], [x + 0.8, y - 0.36]], 0.16, 0.06); // Möwen im Aufwind
}
/** Edhellond: Kai aus weißem Stein am Ufer, breite Stufen steigen zu einer zerfallenen Säulenhalle, das letzte Schiff liegt vertäut. Wasser malt die Karte. */
function haven(p) {
  worn(p, -7, -0.6, 10, 2.6, T.WHITE_D, 8);
  shadow(p, -12.6, -5.2, 5, 0.6); stoneBlock(p, -12.6, -5, 9.6, 0.6, [T.WHITE, T.WHITE_D, T.WHITE]); stoneBlock(p, -12.6, -5.6, 8.8, 0.45, [T.WHITE_D, T.STONE, T.WHITE]); // Stufenbau
  const slim = (x, h, cap) => { p.group(); shape(p, 0, T.WHITE, [[x - 0.42, -6], [x - 0.3, -6 - h], [x + 0.3, -6 - h + (cap ? 0 : 0.5)], [x + 0.42, -6]], 0.12); p.add(2, T.WHITE_D, [[x + 0.05, -6], [x + 0.03, -6 - h], [x + 0.3, -6 - h + 0.5], [x + 0.42, -6]]); line(p, 3, T.HATCH, [[x - 0.14, -6.2], [x - 0.1, -5.7 - h]], 0.07); shape(p, 2, T.WHITE_D, [[x - 0.62, -5.8], [x - 0.5, -6.3], [x + 0.5, -6.3], [x + 0.62, -5.8]], 0.09); if (cap) shape(p, 4, T.WHITE, chaikin([[x - 0.75, -6.7 - h], [x - 0.35, -6 - h], [x + 0.35, -6 - h], [x + 0.75, -6.7 - h]], 1), 0.09); };
  for (const [x, h, c] of [[-16.2, 6.4, 1], [-13.8, 6.4, 1], [-11.4, 4, 0], [-9.2, 2.2, 0]]) slim(x, h, c);
  p.group(); const bow2 = Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i / 12) * Math.PI; return [-15 + Math.cos(a) * 1.25, -13 - Math.sin(a) * 1.9]; }); line(p, 0, T.INK, bow2, 0.78, 0.78); line(p, 1, T.WHITE, bow2, 0.54, 0.54); // der eine Bogen, der noch steht
  line(p, 0, T.INK, chaikin([[-13.8, -13], [-13.4, -14.2], [-12.6, -15]], 1, false), 0.74, 0.6); line(p, 1, T.WHITE, chaikin([[-13.8, -13], [-13.4, -14.2], [-12.6, -15]], 1, false), 0.5, 0.34);
  for (let i = 0; i < 6; i++) { const w = 4.4 + i * 0.5, x = -8.4 + i * 1.1, y = -4 + i * 0.62; stoneBlock(p, x, y, w, 0.5, i % 2 ? [T.WHITE_D, T.STONE, T.WHITE] : [T.WHITE, T.WHITE_D, T.WHITE]); } // Stufen hinunter
  p.group(); shape(p, 0, T.STONE, [[-6.4, -0.2], [4.6, 0.4], [4.4, 2], [-6.2, 1.3]], 0.13); shape(p, 2, T.WHITE, [[-6.4, -0.9], [4.8, -0.3], [4.6, 0.6], [-6.4, 0]], 0.11); for (let i = 0; i < 7; i++) line(p, 4, T.HATCH, [[-5 + i * 1.4, -0.8 + i * 0.075], [-5.1 + i * 1.4, 1.1 + i * 0.09]], 0.07); for (const [x, y] of [[-3, 1.2], [1.4, 1.4], [3.6, 1.6]]) p.add(5, T.MOSS, blob(x, y, 0.8, 0.22, 9, p.rng, 0.3)); // Kaimauer bis ins Wasser
  p.group(); for (const x of [0.6, 3.9]) { shape(p, 0, T.WHITE_D, [[x - 0.24, -0.1], [x - 0.18, -1.3], [x + 0.18, -1.3], [x + 0.24, -0.1]], 0.09); p.add(2, T.WHITE, oval(x, -1.35, 0.28, 0.2, 9)); }
  p.group(); line(p, 0, T.BARK_L, chaikin([[3.9, -0.8], [5, 0.3], [6.4, -0.2]], 2, false), 0.11);
  shape(p, 1, T.WHITE_D, chaikin([[6, 0.4], [7.6, 2.4], [10.4, 2.8], [13.4, 2.2], [15.2, 0.2], [12.4, 1.1], [9, 1.2]], 2), 0.13); p.add(3, T.STONE, chaikin([[7.4, 2], [10.4, 2.7], [13.2, 2.1], [10.4, 2]], 1)); line(p, 4, T.HATCH, chaikin([[7, 1.5], [10.4, 2.1], [14, 1.2]], 1, false), 0.08);
  const n = chaikin([[6.3, 0.9], [5.2, -0.6], [5.6, -2], [6.4, -2.7], [5.6, -3]], 2, false); line(p, 4, T.INK, n, 0.72, 0.34); line(p, 5, T.WHITE, n, 0.5, 0.2); line(p, 4, T.INK, [[5.7, -3], [4.7, -2.75]], 0.2, 0.05);
  rod(p, 2, T.BARK_L, [[10.6, 1.6], [10.6, -7]], 0.2, 0.13); shape(p, 5, T.SNOW, chaikin([[10.75, -6.6], [13.6, -3.2], [14.4, -0.2], [12.4, -0.5], [10.75, -0.3]], 1), 0.1); p.add(7, T.SNOW_S, chaikin([[10.75, -5], [12.2, -2.4], [12.6, -0.5], [10.75, -0.3]], 1)); // graues Segel
  p.group(); for (const [x, y, w] of [[7.6, 3.2, 1.8], [12.6, 3, 2], [4, 2.5, 1.2]]) line(p, 0, T.FOAM, chaikin([[x - w, y], [x, y - 0.15], [x + w, y + 0.1]], 1, false), 0.2, 0.05);
  oldColumn(p, -16.6, -1.2, 0.8, 1.6); drum(p, -13.6, -1, 0.5, 2.2); fallenBlocks(p, -10.6, 0.4, 2.2, 5); ferns(p, -17.4, -2.6, 0.8, 4); grass(p, -12, -0.4, 6, 1.6, 40, 0.8);
}

/** Zug von Männern in zwei lockeren Reihen. look(i) gibt Mantelfarbe und Ausrüstung. */
const column2 = (p, x0, x1, n, look, k = 0.95) => { for (const row of [0, 1]) for (let i = 0; i < n; i++) { const f = (i + (row ? 0.5 : 0)) / n, x = lerp(x0, x1, f) + r(p, -0.4, 0.4), y = (row ? 1.6 : -0.7) + r(p, -0.35, 0.35), [c, o] = look(i * 2 + row); shadow(p, x + 0.2, y, 0.75 * k, 0.16); folk(p, x, y, k * r(p, 0.94, 1.05), c, o); } };
/** Hirluins Schar: dreihundert in Grün, hier die Spitze des Zuges mit dem Fürsten. */
function hirluin(p) {
  worn(p, 0, 1, 14, 1.6, T.EARTH, 9);
  column2(p, -15, 4, 6, (i) => [i % 3 ? T.LEAF_D : T.PINE_M, { spear: 5.2, hood: i % 2 ? T.PINE_L : undefined, helm: i % 2 ? undefined : T.STONE, shield: i % 3 === 1 ? T.PINE_M : undefined, lean: 0.5 }]);
  shadow(p, 9.4, 0.8, 3); rider(p, 9.4, 0.8, 1.12, 1, T.WHITE_D, T.PINE_D, { hair: T.GOLD_D, helm: T.STONE_L });
  p.group(); rod(p, 0, T.BARK_D, [[6.2, 0.6], [6.2, -9.6]], 0.2, 0.15); shape(p, 2, T.LEAF_D, chaikin([[6.1, -9.4], [4.2, -9], [2.4, -9.3], [0.6, -8.8], [1.8, -7.7], [0.8, -6.5], [2.8, -6.8], [4.6, -6.4], [6.1, -6.6]], 1), 0.12); p.add(4, T.PINE_D, chaikin([[4.4, -8.9], [3.4, -9.1], [3, -6.8], [4, -6.6]], 1), SOFT); line(p, 5, T.WHITE_D, chaikin([[2.2, -7.5], [3, -8.2], [3.8, -7.6], [4.6, -8.3], [5.4, -7.5]], 2, false), 0.2, 0.1); folk(p, 6.8, 1.2, 1, T.PINE_M, { helm: T.STONE_L });
  grass(p, 0, 1.6, 14, 1.4, 60, 0.7);
}
/** Aufgebot aus Anfalas: Jäger, Hirten, Leute aus kleinen Dörfern, dahinter ein Karren. Nur vorn zwei Männer aus Golasgils Haus. */
function anfalas(p) {
  worn(p, 0, 1, 16, 1.6, T.EARTH, 9);
  shadow(p, -14.4, 0.4, 3); cart(p, -14.6, 0.4, 0.8, 1, T.SAND_D);
  const coats = [T.BARK, T.BARK_L, T.STONE, T.THATCH_D, T.TOWER_M, T.MOSS, T.BARK_D];
  column2(p, -9.4, 9.6, 6, (i) => [coats[i % 7], { hood: i % 3 === 0 ? T.BARK_D : undefined, hair: i % 2 ? T.BARK : T.TOWER_M, spear: i % 4 === 1 ? 4.6 : undefined, lean: 0.7 }]);
  bow(p, -5.2, 1.3, 0.85); bow(p, 2.6, 0, 0.85); p.group(); for (const [x, y] of [[-2.2, 0.6], [6.4, 1.2]]) { line(p, 0, T.BARK_D, [[x, y], [x + 0.5, y - 4.4]], 0.14); line(p, 1, T.STONE_L, chaikin([[x + 0.5, y - 4.3], [x + 1, y - 4.6], [x + 1.3, y - 4.1]], 1, false), 0.17, 0.04); } // Sensen, gerade geschmiedet
  for (const [x, y] of [[12.4, -0.2], [14.6, 1.4]]) { shadow(p, x, y, 0.9, 0.2); folk(p, x, y, 1.02, T.ROOF_BD, { spear: 5.4, shield: T.ROOF_B, helm: T.STONE_L }); }
  grass(p, 0, 1.8, 16, 1.2, 60, 0.7);
}
/** Bogenschützen vom Schwarzgrund: eine Reihe Schützen, zwei Strohscheiben am Hang, Köcher und Mäntel im Gras. */
function archers(p) {
  worn(p, -9, 1.6, 5.6, 2.2, T.EARTH, 6); worn(p, 11, 1.8, 3.4, 1.4, T.EARTH, 5);
  const shooter = (x, y, drawn, c) => { shadow(p, x + 0.3, y, 0.9, 0.2); folk(p, x, y, 1.02, c, { hood: T.TOWER_M }); p.group(); const h = y - 3; line(p, 0, T.SAND, [[x + 0.1, h], [x + 1.7, h - 0.06]], 0.2, 0.15); rod(p, 1, T.BARK_L, chaikin([[x + 1.5, h - 2], [x + 2.05, h - 1], [x + 2.1, h], [x + 2.05, h + 1], [x + 1.5, h + 2]], 2, false), 0.13, 0.13, 0.08); line(p, 0, T.INK, drawn ? [[x + 1.5, h - 2], [x + 0.2, h], [x + 1.5, h + 2]] : [[x + 1.5, h - 2], [x + 1.5, h + 2]], 0.06); if (drawn) line(p, 3, T.INK, [[x + 0.2, h], [x + 2.9, h - 0.08]], 0.1); };
  shooter(-13.4, -0.8, true, T.BARK_D); shooter(-11, 0.6, false, T.TOWER_D); shooter(-8.6, 2, true, T.BARK); shooter(-6, 3.5, true, T.TOWER_D);
  quiver(p, -14.4, 1.8, 0.8, 1, T.WHITE_D); bedroll(p, -12.6, 2.9, 0.8, T.STONE);
  for (const [x, y, k] of [[9.2, 0.6, 1.05], [13, 2.6, 1]]) { shadow(p, x + 0.3, y, 2 * k); p.group(); for (const d of [-1.2, 1.2]) rod(p, 0, T.BARK, [[x + d * k, y], [x + d * 0.3 * k, y - 4.4 * k]], 0.2); shape(p, 2, T.THATCH, oval(x, y - 2.4 * k, 1.55 * k, 1.7 * k, 22), 0.12); for (const f of [0.78, 0.55, 0.32]) { const e = oval(x, y - 2.4 * k, 1.55 * k * f, 1.7 * k * f, 18); line(p, 4, T.THATCH_D, [...e, e[0]], 0.11); } p.add(5, T.BARK_D, oval(x, y - 2.4 * k, 0.26 * k, 0.29 * k, 10)); for (const [a, b] of [[-0.2, 0.3], [0.35, -0.4], [0.1, 0.1]]) { line(p, 6, T.BARK_D, [[x + a - 1.3, y - 2.4 * k + b - 0.14], [x + a, y - 2.4 * k + b]], 0.09); p.add(7, T.WHITE_D, [[x + a - 1.35, y - 2.4 * k + b - 0.32], [x + a - 0.95, y - 2.4 * k + b - 0.12], [x + a - 1.35, y - 2.4 * k + b + 0.02]]); } }
  folk(p, -3.4, 0.2, 0.98, T.STONE, { hair: T.STONE_L }); grass(p, 0, 2.4, 14, 2, 60, 0.75);
}

// ---------------------------------------------------------------------------------------------- Kleinteile ohne Namen
/** Die acht Ruinen am Anduin, jede eine andere: [x, y, Fassung]. */
const RUINS = [[4104, 1810, 0], [4148, 1812, 1], [4120, 1826, 2], [4119, 1845, 3], [4149, 1850, 4], [4148, 1865, 5], [4153, 1884, 6], [4149, 1897, 7]];
function ruin(p, v, o) {
  const k = versionAt(RUINS, o, v, 8), tree = (x, y, h, s = "tree_leaf_1") => nature(p, s, x, y, h * 0.76, h); tufts(p, 0, 1.2, 12, 3);
  if (k === 0) { oldWall(p, -11.6, -4.6, -2.4, [[0, 1.6], [0.3, 4.6], [0.6, 4], [0.85, 1.8], [1, 0.9]], { arches: [[-9, 1.4, 2.4]], moss: 0.5 }); for (const [x, y, h] of [[3.6, 3, 3.4], [6.6, 2.6, 4.6], [9.6, 2.2, 1.4]]) oldColumn(p, x, y, 1, h); fallenBlocks(p, -6, 0.4, 2.4, 4); fallenBlocks(p, 6, 4.4, 4, 6); } // dazwischen fließt ein Bach
  else if (k === 1) { p.group(); const D = Array.from({ length: 17 }, (_, i) => { const a = Math.PI - (i / 16) * Math.PI * 0.66; return [Math.cos(a) * 5, -4 - Math.sin(a) * 5]; }); shape(p, 0, T.STONE, [[-5, 0.4], ...D, [2, -6.6], [1.2, -5], [2.6, -3.8], [5, -3.4], [5, 0.4]], 0.16); p.add(2, T.ROCK_M, [[1.6, 0.4], [1.2, -4.6], [2.6, -3.7], [5, -3.4], [5, 0.4]]); p.add(2, T.STONE_L, chaikin([[-4.6, -4.2], [-3.8, -6.6], [-1.8, -8.4], [-0.8, -8.2], [-2.6, -6.4], [-3.2, -4.2]], 1), SOFT); for (const [x, y, w] of [[-3.6, -7.2, 1], [-4.6, -1, 0.8], [1, -7.8, 0.9], [3.8, -3.2, 1.1]]) p.add(3, T.MOSS, blob(x, y, w, w * 0.5, 10, p.rng, 0.35), WET); line(p, 3, T.HATCH, [[-5, -3.9], [4.8, -3.4]], 0.18); for (const x of [-3.2, 0, 3.2]) { p.add(4, T.INK, archRing(x, 0.4, 1.3, 2.8)); } for (const a of [2.6, 2.1, 1.7]) line(p, 3, T.HATCH, [[Math.cos(a) * 5, -4 - Math.sin(a) * 5], [Math.cos(a) * 1.6 - 0.4, -4]], 0.1); fallenBlocks(p, 6.6, 1.4, 3, 7); oldWall(p, -10.4, -6, 1, [[0, 0.8], [0.5, 1.8], [1, 1.2]]); }
  else if (k === 2) { oldWall(p, -4, 4, 0.4, [[0, 1.4], [0.25, 3.2], [0.6, 2], [1, 0.8]], { moss: 0.7 }); tree(6.6, 0.8, 8.5); for (let i = 0; i < 4; i++) stoneBlock(p, -7 + i * 0.3, 1.8 - i * 0.5, 4.4 - i * 0.7, 0.5); oldColumn(p, -6.2, -0.2, 0.9, 3); ferns(p, 2, 1.8, 0.9, 5); }
  else if (k === 3) { for (const [x, h] of [[-8, 4.6], [-5, 4.8], [-2, 2], [1, 4], [4, 0.9]]) oldColumn(p, x, 0.4 + (x + 8) * 0.08, 1.05, h); stoneBlock(p, -6.5, -4.4, 4.6, 0.7); drum(p, 7.4, 1.4, 0.7, 3); drum(p, 2.4, 2.6, 0.6, 2.2, -1); }
  else if (k === 4) { p.group(); const a = archRing(-2, 0.6, 7.6, 8.6), b = archRing(-2, 0.6, 5, 7); shape(p, 0, T.STONE_L, a.concat(b.slice().reverse()), 0.16); p.add(2, T.STONE, [[0.5, 0.6], [0.5, -3.8], [1.8, -3.8], [1.8, 0.6]]); for (let i = 1; i < 9; i++) { const w = (i / 9) * Math.PI, c = Math.cos(w), s = Math.sin(w); line(p, 3, T.HATCH, [[-2 - c * 2.5, -3.9 - s * 2.5], [-2 - c * 3.8, -4.2 - s * 3.8]], 0.1); } for (let i = 0; i < 9; i++) p.add(4, i % 2 ? T.LEAF_M : T.LEAF_D, blob(-5.2 + r(p, -0.5, 0.6), -r(p, 0, 6), 0.7, 0.45, 8, p.rng, 0.3)); oldWall(p, 3, 9, 1, [[0, 2.8], [0.4, 1.4], [1, 0.6]]); fallenBlocks(p, 5, 2.6, 4, 6); }
  else if (k === 5) { p.group(); const t = [[-3.4, 0.6], [-3, -7.4], [-2, -6.6], [-1.2, -8], [0, -5], [0.8, -5.4], [1.8, -3], [3, -2.4], [3.4, 0.6]]; shape(p, 0, T.STONE_L, t, 0.16); p.add(2, T.STONE, [[0.6, 0.6], [0.4, -5.2], [0.8, -5.4], [1.8, -3], [3, -2.4], [3.4, 0.6]]); for (let i = 0; i < 14; i++) { const x = r(p, -2.8, 2), y = r(p, -4.6, 0); line(p, 3, T.HATCH, [[x, y], [x + 0.7, y]], 0.09); } for (let i = 0; i < 7; i++) line(p, 4, T.WHITE_D, [[-2.2 + i * 0.5, -1 - i * 0.55], [-1.5 + i * 0.5, -1 - i * 0.55]], 0.22); p.add(4, T.INK, archRing(1.9, 0.6, 1.3, 2.3)); oldWall(p, 5, 10, 1.4, [[0, 1], [0.5, 1.8], [1, 0.6]]); fallenBlocks(p, -6.6, 1.6, 2.6, 6); tree(-9.8, 0.4, 6.6); } // Rundturm, innen sieht man die Treppe
  else if (k === 6) { stoneBlock(p, 0, 1, 6, 1, [T.STONE_L, T.STONE, T.WHITE_D]); stoneBlock(p, 0, 0, 4.6, 1.2); p.group(); for (const x of [-0.8, 0.8]) shape(p, 0, T.STONE_L, chaikin([[x - 0.7, -1.2], [x - 0.6, -3.4 - (x > 0 ? 1.6 : 0)], [x + 0.5, -3.1 - (x > 0 ? 2.2 : 0)], [x + 0.6, -1.2]], 1), 0.12); drum(p, 5.6, 1.8, 0.8, 2.8); oldWall(p, -10, -5.4, 1.2, [[0, 0.8], [0.4, 1.6], [1, 0.9]], { moss: 0.7 }); ferns(p, 4, 0.4, 0.8, 4); } // Sockel, vom Standbild sind nur die Beine da
  else { oldWall(p, -9, 9, -1.4, [[0, 1], [0.12, 2.6], [0.3, 1.6], [0.5, 2.2], [0.7, 0.8], [0.88, 2], [1, 0.9]], { arches: [[-5.6, 1.4, 1.6], [4.4, 1.4, 1.6]], moss: 0.8 }); oldWall(p, -7.4, -2, 2.2, [[0, 1.2], [1, 0.5]]); tree(1, 0.8, 9); fallenBlocks(p, 5, 1.8, 3, 6); }
  if (p.rng() < 0.6) fern(p, r(p, -9, 9), 3, 0.9, 0.4);
}
/** Ölgarten: Trockenmauern im Hang statt einer grünen Kuppel. */
function olives(p) {
  const s = p.rng() < 0.5 ? -1 : 1; worn(p, 0, 0, 12, 4, T.HILL_D, 8); worn(p, -2, 1.6, 9, 2, T.EARTH, 6);
  for (const [row, y, w] of [[0, -3.4, 7], [1, -0.6, 9.6], [2, 2.6, 11.6]]) {
    const x0 = -w + (row === 2 && s < 0 ? 7 : 0), x1 = w - (row === 2 && s > 0 ? 7 : 0);
    dryWall(p, [[x0, y + 0.5], [(x0 + x1) / 2, y], [x1, y + 0.6]], 0.95);
    for (let x = x0 + 1.4; x < x1 - 0.8; x += 2.9) { const a = x + r(p, -0.4, 0.4), b = y - 0.7 + r(p, -0.2, 0.2); shadow(p, a + 0.4, b, 1, 0.2); p.group(); line(p, 0, T.BARK, chaikin([[a, b], [a + 0.25, b - 0.7], [a - 0.1, b - 1.5]], 1, false), 0.36, 0.18); for (let i = 0; i < 5; i++) p.add(1, T.PINE_M, blob(a + r(p, -0.8, 0.8), b - 1.9 + r(p, -0.45, 0.35), 0.62, 0.42, 8, p.rng, 0.28)); for (let i = 0; i < 4; i++) p.add(2, i % 2 ? T.PINE_L : T.MOSS, blob(a - 0.25 + r(p, -0.5, 0.5), b - 2.2 + r(p, -0.3, 0.2), 0.42, 0.24, 7, p.rng, 0.3)); }
  }
  PRESS(p, s * 7.2, 4); folk(p, s * 2, 4.6, 0.75, T.STONE, { hair: T.BARK_D }); grass(p, 0, 3.6, 12, 1.4, 34, 0.7, [T.MOSS, T.HILL_D, T.THATCH_D]);
}
/** Kelterhaus mit flachem Ziegeldach. */
function PRESS(p, x, y) { shadow(p, x + 0.4, y, 3.2, 0.5); p.group(); shape(p, 0, T.WHITE_D, [[x - 2.6, y], [x - 2.6, y - 2.4], [x + 2.6, y - 2.4], [x + 2.6, y]], 0.14); p.add(2, T.STONE, [[x + 1.5, y - 2.4], [x + 2.6, y - 2.4], [x + 2.6, y], [x + 1.4, y]]); shape(p, 3, T.ROOF_RD, [[x - 3, y - 2.2], [x - 2, y - 3.8], [x + 2, y - 3.8], [x + 3, y - 2.2]], 0.13); p.add(5, T.BARK, [[x - 2, y - 3.7], [x + 1, y - 3.7], [x + 1.6, y - 2.3], [x - 2.8, y - 2.3]], SOFT); p.add(6, T.BARK_D, archRing(x - 0.4, y, 1.2, 1.7)); }

const own = PAKET.gondor.village_gondor;
export const SMALL = {
  ruin_arnor: ruin,
  village_gondor: (p, v, o) => { const wild = o && o.x > 4130 && o.y < 2150, sea = o && o.coast !== -1 && o.y > 1985 && o.x < 4060; return !wild && !sea && versionAt(SPOTS, o, v, 7) === 5 ? olives(p) : own(p, v, o); },
};

export const REDRAW = {
  "gondor-baldor": { scale: 0.55 },
  "gondor-reiher": { draw: greyHeron, x: 4041, y: 1635, scale: 0.4, stage: 5, up: 6, down: 1, half: 4 },
  "gondor-meilenstein": { draw: mile, scale: 0.6 },
  "gondor-wallburg": { draw: wallburg }, "gondor-kuestenfeuer": { draw: beacon },
  "gondor-rauros": { draw: falls }, "gondor-edhellond": { draw: haven },
  "gondor-tarlang": { draw: tarlang },
  "gondor-eulen": { draw: owls, stage: 5, scale: 0.5, up: 9, down: 2, half: 7 },
  "gondor-feuerwache": { x: 3953, y: 1793, scale: 0.55 },
  "gondor-druedain-wache": { draw: druedainWatch, scale: 0.44, up: 8, down: 4, half: 10 },
  "gondor-schuetzen": { scale: 0.46, draw: archers },
  "gondor-anfalas-zug": { x: 3506, y: 1972, scale: 0.46, draw: anfalas },
  "gondor-hirluin": { scale: 0.46, draw: hirluin },
  "gondor-schattenfell": { scale: 0.5, stage: 4 },
  "gondor-elbenbrosche": { scale: 0.34, stage: 5 },
  "gondor-setzling": { x: 4082, y: 1886, scale: 0.42, stage: 5 },
  "gondor-eowyn": { scale: 0.34, stage: 4 },
  "gondor-gollum": { scale: 0.42, stage: 5 },
  "gondor-kaninchen": { x: 4163, y: 1812, scale: 0.42, stage: 5 },
  "gondor-schwarze-schiffe": { x: 4089, y: 2042, scale: 0.5 },
  "gondor-boromirs-boot": { x: 4118, y: 1993, scale: 0.5 },
  "gondor-boote": { x: 4009, y: 1655, scale: 0.3, stage: 3, place: "Amon Hen" },
};
