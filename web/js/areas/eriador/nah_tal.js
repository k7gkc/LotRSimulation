/**
 * Eriador aus der Nähe, Runde 2 der Gebirge: Orte und Szenen, die auf dem geformten Gelände stehen.
 * Hier bringt nichts mehr einen eigenen Berg mit. Fels ist nur, was behauen, gestürzt oder ausgewaschen ist, der Hang dahinter kommt aus dem Gelände.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { foliage } from "../../hires_fine.js";
import { MAT, bridge, clip, line, nature, offset, oval, rect, shape } from "../../hires_kit.js";
import { elfHall, elfSpire } from "../../hires_elves.js";
import { gableHouse, wallRun } from "../../hires_solids.js";
import { sight } from "../../hires_space.js";
import { fallenBlocks, mossy, oldColumn, oldWall } from "../../hires_masonry.js";
import { HAZE, PALE, SOFT, THIN, any, blades, board, fire, ground, horse, person, r, shade, side, stone, wicker, wisp } from "./nah_kit.js";
const D = (id, x, y, stage, scale, [up, down, half], name_de, name_en, text_de, text_en, canon, source, draw) => ({ id: `eriador-nah-${id}`, x, y, stage, scale, up, down, half, clear: true, name_de, name_en, text_de, text_en, canon, source, draw });

const DRY = [T.THATCH_D, T.LEAF_D, T.MOSS], GREEN = [T.LEAF_D, T.GRASS, T.MOSS];
/** Fels der Gegend, außerhalb der Gebirge grauer Stein. */
const rockOf = (p) => p.stone ?? { l: T.ROCK_M, d: T.ROCK_D, hi: T.STONE_L };
const tree = (p, kind, x, y, h) => nature(p, kind, x, y, h * (kind.startsWith("tree_pine") ? 0.48 : 0.72), h);

/** Loch im Hang: weicher Schatten, der in den Fels ausläuft, statt eines Rahmens. pts ist der Umriss von links unten nach rechts unten. */
export function hollow(p, pts, deep = T.TOWER_D) {
  const c = chaikin(pts, 1), m = rockOf(p), y = Math.max(...pts.map((q) => q[1]));
  p.group(); p.add(0, m.d, offset(c, 0.9), fx({ soft: true, a: 0.75 })); p.add(1, T.INK, offset(c, 0.08)); p.add(2, deep, c, fx({ foot: { y: y + 0.4, len: 0.8 } }));
  line(p, 3, m.hi, c.slice(1, Math.ceil(c.length * 0.55)).map(([x, v]) => [x - 0.16, v - 0.14]), 0.18, 0.05, THIN);
}
/** Schutt am Fuß des Hangs, nach unten und außen kleiner. */
export function scree(p, x, y, rx, ry, n) {
  const m = rockOf(p);
  p.group(); for (let i = 0; i < n; i++) { const u = r(p, -1, 1), v = p.rng(), w = lerp(0.8, 0.22, v) * r(p, 0.6, 1.1), a = x + u * rx * (0.5 + v * 0.5), b = y + v * ry; p.add(0, T.INK, blob(a, b, w * 0.62, w * 0.42, 6, p.rng, 0.25), THIN); p.add(1, m.l, blob(a, b, w * 0.55, w * 0.36, 6, p.rng, 0.25)); p.add(2, m.d, [[a, b - w * 0.3], [a + w * 0.5, b], [a + w * 0.2, b + w * 0.32], [a - w * 0.05, b + w * 0.2]], THIN); }
}

// ---------------------------------------------------------------------------------------------- Bruchtal
const PLASTER = { l: T.WHITE_D, s: T.STONE, hi: T.WHITE };
/**
 * Langes Haus der Elben von Bruchtal: verputzter Stein, schmale Bögen, weit überstehendes, leicht geschwungenes Dach.
 * o: tone, dark Dach, rh Dachhöhe, lit erleuchtete Bögen, porch Galerie davor
 */
function talHaus(p, x, y, w, h, n, o = {}) {
  if (!p.spinning) return talHausArt(p, x, y, w, h, n, o);
  const same = p.south(() => talHausArt(p, x, y, w, h, n, o));
  gableHouse(p, x, y, w, h, { l: PLASTER.l, d: PLASTER.s }, { l: o.tone ?? T.ROOF_RD, d: o.dark ?? T.BARK_D }, { rh: (o.rh ?? 1.7) * 1.05, dep: 3.6, hip: 0.3, arches: true, over: 0.75, lit: Boolean(o.lit) });
  return same;
}
function talHausArt(p, x, y, w, h, n, o = {}) {
  const e = w / 2, rh = o.rh ?? 1.7, over = 0.75, dark = o.dark ?? T.BARK_D; shade(p, x + 0.6, y + 0.1, e * 1.05, 0.5); p.group();
  shape(p, 0, PLASTER.l, rect(x - e, y - h, x + e, y), 0.11); p.add(2, PLASTER.s, rect(x + e * 0.55, y - h, x + e, y), THIN); p.add(2, PLASTER.hi, rect(x - e, y - h, x - e * 0.6, y), PALE); p.add(3, T.SHADOW, rect(x - e, y - h, x + e, y - h + 0.55));
  for (let i = 0; i < n; i++) { const a = x - e + ((i + 0.5) * w) / n, b = Math.min(0.42, (w / n) * 0.24), t = y - h * 0.8, lit = o.lit?.includes(i), arch = (d) => [[a - b - d, y - 0.2 + d * 0.6], [a - b - d, t + 0.75], [a - b * 0.72 - d * 0.7, t + 0.3], [a, t - 0.1 - d], [a + b * 0.72 + d * 0.7, t + 0.3], [a + b + d, t + 0.75], [a + b + d, y - 0.2 + d * 0.6]];
    p.add(4, T.STONE_L, arch(0.13)); p.add(5, i % 2 ? T.TOWER_M : T.BARK_D, arch(0)); if (lit) p.add(6, T.THATCH, rect(a - b * 0.8, y - h * 0.42, a + b * 0.8, y - 0.24), PALE); p.add(7, T.STONE_L, rect(a - 0.05, t + 0.35, a + 0.05, y - 0.2), THIN); if (i) p.add(4, PLASTER.s, rect(x - e + (i * w) / n - 0.07, y - h + 0.5, x - e + (i * w) / n + 0.07, y), PALE); } // Pfeiler zwischen den Bögen
  const eave = y - h + 0.25, ridge = eave - rh, L = x - e - over, R = x + e + over, top = [[L, eave], [L + 0.9, eave - rh * 0.42], [L + 2.1, ridge], [R - 2.1, ridge], [R - 0.9, eave - rh * 0.42], [R, eave]];
  p.group(); shape(p, 0, o.tone ?? T.ROOF_RD, top, 0.11); p.add(2, dark, [[x + e * 0.45, ridge], [R - 2.1, ridge], [R - 0.9, eave - rh * 0.42], [R, eave], [x + e * 0.62, eave]], THIN);
  for (let k = 1; k < 4; k++) { const v = k / 4, yy = lerp(ridge, eave, v); line(p, 3, T.HATCH, [[lerp(L + 2.1, L + 0.2, v), yy], [x, yy + 0.05], [lerp(R - 2.1, R - 0.2, v), yy]], 0.06, 0.05); } for (let i = 0; i < w * 1.3; i++) { const u = r(p, L + 1.6, R - 1.6), v = r(p, 0.1, 0.8); line(p, 3, T.HATCH, [[u, lerp(ridge, eave, v)], [u + 0.04, lerp(ridge, eave, v + 0.2)]], 0.05); }
  for (let i = 0; i < w * 0.3; i++) p.add(4, T.MOSS, blob(r(p, L + 1.4, R - 1.8), r(p, ridge + 0.3, eave - 0.2), r(p, 0.3, 0.8), 0.16, 7, p.rng, 0.3), THIN); line(p, 4, T.STONE_L, [[L + 2, ridge], [R - 2, ridge]], 0.15, 0.13); line(p, 4, T.INK, [[L, eave], [x, eave + 0.06], [R, eave]], 0.09, 0.09);
  if (o.porch) { p.group(); for (let i = 0; i <= n; i++) { const a = x - e * 0.94 + (i * w * 0.94) / n; line(p, 0, T.INK, [[a, y + 0.6], [a, y - h * 0.72]], 0.3, 0.26); line(p, 1, T.WHITE, [[a, y + 0.6], [a, y - h * 0.72]], 0.2, 0.17); } shape(p, 2, o.tone ?? T.ROOF_RD, [[x - e - 0.4, y - h * 0.66], [x - e + 0.2, y - h * 0.98], [x + e - 0.2, y - h * 0.98], [x + e + 0.4, y - h * 0.66]], 0.09); p.add(3, dark, rect(x - e - 0.3, y - h * 0.72, x + e + 0.3, y - h * 0.65), THIN); }
}
/** Terrasse im Hang: Bruchsteinmauer mit Bewuchs, oben Gras. Der Fuß verliert sich. */
function terrasse(p, pts, h) {
  const xs = pts.map((q) => q[0]), front = Math.max(...pts.map((q) => q[1])) + h;
  p.panel((Math.min(...xs) + Math.max(...xs)) / 2, front, () => terrasseArt(p, pts, h), { front: true });
}
function terrasseArt(p, pts, h) {
  const c = chaikin(pts, 2, false), low = Math.max(...c.map((q) => q[1])) + h, f = fx({ foot: { y: low + 0.2, len: h * 0.4 } }); p.group();
  p.add(0, T.INK, [...c, ...c.map(([x, y]) => [x + 0.1, y + h]).reverse()], f); p.add(1, T.STONE, [...c.map(([x, y]) => [x, y + 0.1]), ...c.map(([x, y]) => [x, y + h]).reverse()], f);
  for (let i = 0; i < c.length * 1.6; i++) { const [x, y] = c[Math.floor(p.rng() * c.length)], v = r(p, 0.2, 0.9) * h, w = r(p, 0.3, 0.7); p.add(2, any(p, [T.STONE_L, T.ROCK_M, T.STONE_L]), rect(x - w, y + v - 0.2, x + w * 0.6, y + v + 0.12), fx({ a: 0.7, foot: f.foot })); }
  line(p, 3, T.STONE_L, c, 0.26, 0.24); for (const [x, y] of c) if (p.rng() < 0.55) p.add(4, any(p, [T.LEAF_D, T.MOSS, T.LEAF_M]), chaikin(blob(x + r(p, -0.4, 0.4), y + r(p, 0, h * 0.6), r(p, 0.2, 0.6), r(p, 0.2, 0.5), 7, p.rng, 0.3), 1), THIN);
}
/** Wasser, das den Hang in Stufen herabkommt: dunkle Kluft, Felsbänke an jeder Stufe, dazwischen dünne Schleier. q sind die Stufen von oben nach unten, w die Breite unten. */
export function cascade(p, q, w) {
  p.card(q.at(-1)[0], q.at(-1)[1], () => cascadeArt(p, q, w));
}
function cascadeArt(p, q, w) {
  const m = rockOf(p), n = q.length - 1, W = (i) => lerp(0.35, 1, i / n) * w, way = chaikin(q, 2, false), N = way.length - 1, at = (t) => way[Math.round(t * N)];
  p.group(); const cleft = (k, d) => chaikin([...way.filter((_, i) => i % 3 === 0).map(([x, y], i, l) => [x - lerp(0.5, 1, i / l.length) * w * k * r(p, 0.8, 1.3), y - d]), ...way.filter((_, i) => i % 3 === 0).map(([x, y], i, l) => [x + lerp(0.5, 1, i / l.length) * w * k * r(p, 0.9, 1.6), y - d]).reverse()], 1);
  p.add(0, m.d, cleft(1.9, 0.6), fx({ soft: true, a: 0.75 })); p.add(1, T.TOWER_M, cleft(0.95, 0.2), fx({ soft: true, a: 0.6 })); for (let i = 0; i < 16; i++) { const [x, y] = at(p.rng()), s = side(p), d = s * r(p, 0.8, 1.9) * w; line(p, 2, s < 0 ? m.hi : T.INK, [[x + d, y], [x + d * 1.06, y + r(p, 0.7, 1.7)]], 0.12, 0.03, PALE); }
  line(p, 3, T.WATER, way, 0.6 * w, 1.35 * w, THIN); line(p, 4, T.WATER_L, way.map(([x, y]) => [x - 0.08, y]), 0.4 * w, 1 * w, THIN);
  for (let k = 0; k < 18; k++) { const d = r(p, -0.55, 0.55) * w, i = Math.floor(r(p, 0, N * 0.75)), c = way.slice(i, i + Math.ceil(N * 0.24)); if (c.length > 1) line(p, 5, k % 3 ? T.FOAM : T.WHITE, c.map(([x, y], j) => [x + d * lerp(0.4, 1, (i + j) / N), y]), 0.07, 0.13, THIN); }
  for (let i = 1; i < n; i++) { const [x, y] = q[i], e = Math.max(0.5, W(i)); p.add(6, T.FOAM, chaikin([[x - e * 0.9, y + 0.16], [x - e * 0.4, y - 0.16], [x + e * 0.5, y - 0.12], [x + e * 0.95, y + 0.2], [x, y + 0.34]], 1), THIN); for (const s of [-1, 1]) { const u = x + s * e * r(p, 0.75, 1), k = e * r(p, 0.35, 0.6); p.add(7, m.d, [[u - k, y + 0.3], [u - k * 0.6, y - 0.3], [u + k * 0.5, y - 0.2], [u + k, y + 0.36]], THIN); line(p, 8, m.hi, [[u - k * 0.6, y - 0.3], [u + k * 0.4, y - 0.22]], 0.1, 0.04, PALE); } }
  const [x, y] = q[n]; p.add(9, T.FOAM, chaikin(blob(x, y - 0.1, w * 1.4, w * 0.5, 10, p.rng, 0.2), 1), fx({ soft: true, a: 0.5 }));
}
/** Bruchtal: das Haus auf drei Terrassen im Talgrund, hinter ihm Kiefern bis an den Hang, links kommt das Wasser vom Berg. */
export function rivendell(p) {
  cascade(p, [[-17.2, -20], [-16.6, -16.4], [-17, -12.4], [-15.9, -9.4], [-16, -6]], 0.95);
  p.group(); const rill = chaikin([[-16, -6], [-15, -3.6], [-15.6, -1.2], [-13.8, 1.4], [-13.2, 3.4]], 2, false); line(p, 0, T.RIVER_BANK, rill, 0.7, 1.2, THIN); line(p, 1, T.WATER, rill, 0.45, 0.9); line(p, 2, T.FOAM, rill.slice(2, 9), 0.14, 0.05, THIN);
  for (const [x, y, w] of [[-17.2, -5.6, 1.2], [-14.7, -5.4, 0.9], [-16.4, -2.2, 0.8], [-12.6, 1.8, 0.9]]) stone(p, x, y, w, w * 0.6, { moss: true });
  ground(p, 0, -2.2, 14.6, 5.8, T.HILL_D, fx({ soft: true, a: 0.5 })); p.flat(() => p.add(0, T.HILL_D, chaikin([[-12.4, -5.6], [-6, -8.4], [6, -8.6], [13, -6.6], [13.4, -0.6], [7, 1.6], [-7, 1.8], [-12.6, 0]], 2), fx({ feather: 1.4, a: 0.96 }))); // Rasen, unter ihm endet der Lauf der Karte
  // Wald zwischen Haus und Hang
  for (const [k, x, y, h] of [["tree_pine_1", -10.4, -9.8, 6.8], ["tree_pine_2", -6.2, -10.8, 7.4], ["tree_pine_1", -1.6, -11.2, 6.6], ["tree_pine_2", 3.4, -11.4, 7.6], ["tree_pine_1", 8.6, -10.4, 7], ["tree_pine_2", 12.8, -8.8, 6.2], ["tree_pine_1", -13.4, -8, 6], ["tree_pine_2", 15.6, -6.4, 5.4]]) tree(p, k, x, y, h);
  p.group(); for (const [x, y, w, h, a, b] of [[-8.2, -10, 1.9, 1.5, T.GOLD_D, T.GOLD], [6.2, -10.4, 1.8, 1.5, T.ROOF_R, T.GOLD_D], [11, -8.8, 1.6, 1.4, T.GOLD_D, T.THATCH]]) foliage(p, 0, [[x, y, w, h]], [a, T.BARK, b, T.BARK_D], p.rng);
  // Oberste Terrasse: Halle mit dem Feuer, daneben der Glockenturm
  terrasse(p, [[-11, -6], [-5, -6.7], [3, -6.8], [10.6, -6]], 1.7);
  talHaus(p, 7.2, -6.6, 6.6, 2.4, 5, { tone: T.STONE, dark: T.ROCK_D }); talHaus(p, -7.4, -6.4, 6, 2.2, 4, { tone: T.STONE, dark: T.ROCK_D, lit: [2] });
  p.group(); shape(p, 0, PLASTER.l, [[2.9, -7], [3.05, -13], [4.95, -13], [5.1, -7]], 0.1); p.add(2, PLASTER.s, [[4.2, -7], [4.2, -13], [4.95, -13], [5.1, -7]], THIN); p.add(3, T.BARK_D, chaikin([[3.5, -10.6], [3.5, -12.1], [4, -12.7], [4.5, -12.1], [4.5, -10.6]], 1)); p.add(3, T.TOWER_M, rect(3.8, -9.4, 4.15, -8.4)); shape(p, 4, T.BARK, chaikin([[2.3, -12.9], [3.2, -13.7], [4, -15.4], [4.8, -13.7], [5.7, -12.9]], 1), 0.1); p.add(6, T.BARK_D, chaikin([[4.1, -12.95], [4.1, -15.2], [4.8, -13.7], [5.7, -12.9]], 1), THIN);
  talHaus(p, -0.8, -6.2, 9.6, 3.4, 7, { tone: T.BARK, dark: T.BARK_D, rh: 2.3, lit: [3] });
  p.group(); for (const [x, y] of [[-3.8, -11.7]]) { shape(p, 0, T.STONE, rect(x - 0.4, y - 1.2, x + 0.4, y + 0.6), 0.08); p.add(2, T.ROCK_D, rect(x + 0.1, y - 1.2, x + 0.4, y + 0.6), THIN); } wisp(p, -3.7, -12.9, 3.4);
  // Mittlere Terrasse: Seitenflügel, Garten und Treppen
  terrasse(p, [[-13, -1.9], [-8, -2.6], [0, -3], [7, -2.7], [12.6, -1.8]], 1.6);
  talHaus(p, 8.4, -2.4, 7, 2.3, 5, { tone: T.BARK, lit: [3], porch: true }); talHaus(p, -9.4, -2.2, 5.6, 2.1, 4, { tone: T.THATCH_D, dark: T.BARK });
  p.group(); for (let i = 0; i < 5; i++) shape(p, i, i % 2 ? T.STONE_L : T.WHITE_D, rect(-4.7 - i * 0.1, -4.6 + i * 0.42, -3.1 + i * 0.1, -4.16 + i * 0.42), 0.05); for (let i = 0; i < 6; i++) shape(p, i, i % 2 ? T.STONE_L : T.WHITE_D, rect(3 - i * 0.1, -1.7 + i * 0.4, 4.5 + i * 0.1, -1.26 + i * 0.4), 0.05);
  p.group(); for (const [x, y, w] of [[-2.2, -3.2, 0.9], [0.2, -3.3, 0.8], [2.2, -3.2, 1], [-5.8, -2.9, 0.8]]) foliage(p, 0, [[x, y - 0.4, w, w * 0.7]], [T.LEAF_M, T.LEAF_D, T.LEAF_L, T.LEAF_D], p.rng); // Garten vor der Halle
  p.group(); for (let i = 0; i < 13; i++) { const x = r(p, -11, 11); if (Math.abs(x + 3.9) < 1.2 || Math.abs(x - 3.7) < 1.2) continue; const w = r(p, 0.45, 0.95); foliage(p, 0, [[x, -1.2 + r(p, -0.3, 0.7), w, w * 0.62]], any(p, [[T.LEAF_M, T.LEAF_D, T.LEAF_L, T.LEAF_D], [T.MOSS, T.LEAF_D, T.LEAF_L, T.LEAF_D], [T.GOLD_D, T.BARK, T.THATCH, T.BARK_D]]), p.rng); }
  // Vorhof des Rates: Mitte bei (0, -0.4), dort liegt die Klickfläche
  terrasse(p, [[-6.6, 0.5], [-3.6, 1], [0, 1.2], [3.6, 1], [6.4, 0.5]], 1.2); p.group(); p.add(0, T.STONE_L, oval(0, 0, 5.4, 1.2, 26), THIN); p.add(1, T.WHITE_D, oval(0, -0.1, 3.8, 0.8, 24)); p.add(2, T.STONE, oval(0, -0.1, 0.9, 0.24, 14));
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * 0.12), x = Math.cos(a) * 3.3, y = -0.1 + Math.sin(a) * 0.72; line(p, 3, T.INK, [[x, y], [x, y - 0.75]], 0.5, 0.42); line(p, 4, T.BARK_L, [[x, y], [x, y - 0.7]], 0.36, 0.3); }
  for (const s of [-1, 1]) { p.group(); const x = s * 7.2; line(p, 0, T.INK, [[x, 0.9], [x, -1.4]], 0.22, 0.16); line(p, 1, T.STONE_L, [[x, 0.9], [x, -1.4]], 0.13, 0.1); p.add(1, T.GLOW, oval(x, -1.6, 0.62, 0.62, 12), HAZE); p.add(2, T.WINDOW, oval(x, -1.6, 0.17, 0.24, 9)); line(p, 3, T.BARK_D, [[x - 0.26, -1.4], [x, -2], [x + 0.26, -1.4]], 0.07); }
  // Herbst in der Schlucht: gebrochene Farben, keine geschlossenen Kugeln
  p.group(); for (const [x, y, w, h, a, b] of [[-14.2, -3.4, 1.7, 1.4, T.GOLD_D, T.GOLD], [-13.6, -0.2, 1.4, 1.1, T.LEAF_Y, T.GOLD_D], [14, -2.8, 1.8, 1.5, T.ROOF_R, T.GOLD_D], [15.8, -0.4, 1.4, 1.1, T.GOLD_D, T.GOLD], [12.6, 0.6, 1.2, 0.9, T.LEAF_Y, T.THATCH]]) { line(p, 0, T.BARK_D, [[x, y + h * 1.5], [x + 0.05, y]], 0.3, 0.18); foliage(p, 1, [[x, y, w, h]], [a, T.BARK, b, T.BARK_D], p.rng); }
  // Bruinen vor dem Haus: Bett aus shore.js, weicher Uferkies statt einer Tuschekante
  p.streamed = true; const banks = (p.shore?.stream ?? [[[-16, 3.6], [0, 3], [16, 3.4]], [[-16, 5.6], [0, 6.2], [16, 5.4]]]).map((q) => chaikin(q, 2, false)), N = Math.min(banks[0].length, banks[1].length), squeeze = (q, o) => Array.from({ length: N }, (_, i) => { const v = i / (N - 1), k = 0.4 + 0.6 * Math.min(1, Math.sin(Math.PI * v) * 1.5), a = q[Math.round(v * (q.length - 1))], b = o[Math.round(v * (o.length - 1))]; return [lerp((a[0] + b[0]) / 2, a[0], k), lerp((a[1] + b[1]) / 2, a[1], k)]; }), north = squeeze(banks[0], banks[1]), south = squeeze(banks[1], banks[0]), bed = [...north, ...south.slice().reverse()]; p.group(); p.add(0, T.RIVER_BANK, offset(bed, 0.3), fx({ feather: 0.5, a: 0.6 })); p.add(1, T.RIVER, bed, fx({ feather: 0.12 }));
  for (let i = 0; i < 16; i++) { const v = r(p, 0.05, 0.95), k = (q) => q[Math.round(v * (q.length - 1))], [a, b] = k(north), [c, d] = k(south), u = r(p, 0.25, 0.75), x = lerp(a, c, u), y = lerp(b, d, u), l = r(p, 0.5, 1.4); line(p, 2, i % 3 ? T.WATER_L : T.FOAM, [[x - l, y + 0.06], [x, y - 0.05], [x + l, y]], 0.12, 0.03, THIN); }
  bridge(p, -4.6, 4.8, 4, 1.8, 2, MAT.stone, { rise: 1 });
  for (const [x, y, w] of [[-9, 3.1, 1.2], [-7.6, 3, 0.7], [7.8, 2.9, 1.1], [10.6, 2.8, 0.8], [-10.2, 6.1, 1], [9.4, 5.9, 1.2]]) stone(p, x, y, w, w * 0.55, { moss: p.rng() < 0.6 });
  for (const [k, x, y, h] of [["tree_pine_1", -17.6, 1.8, 6], ["tree_leaf_1", -12, 7, 4.6], ["tree_pine_2", 17.6, 2.2, 5.8], ["tree_leaf_4", 13.4, 6.8, 4.4]]) tree(p, k, x, y, h);
  blades(p, -13, -5, 2.8, 26, 0.9, GREEN); blades(p, 5.6, 14, 2.5, 26, 0.9, GREEN); blades(p, -9, 9, 7.2, 20, 0.9, GREEN);
}

// ---------------------------------------------------------------------------------------------- Wetterspitze
/**
 * Frei stehender Hügel in der Malweise des Geländes: unten Gras wie ringsum, oben Fels, wenige ungleiche Rippen, links im Licht, rechts im Schatten, kein Tuscherand.
 * out ist der Umriss von links unten über den Gipfel nach rechts unten, ribs sind Rippen als Linien vom Gipfel zum Fuß mit der Breite ihrer Schattenseite.
 */
function spur(p, out, ribs, base) {
  const f = (a, o = {}) => fx({ a, foot: { y: base + 0.4, len: 5 }, ...o }), body = chaikin(out, 2), y0 = Math.min(...out.map((q) => q[1]));
  p.group(); p.add(0, T.HILL_D, offset(body, 1.6), fx({ soft: true, a: 0.45, foot: { y: base + 1.4, len: 9 } })); p.add(0, T.SHADOW, clip(offset(body, 2.4), 2, y0, 8, base + 3), fx({ soft: true, a: 0.8, foot: { y: base + 2, len: 6 } })); p.add(1, T.HILL_D, body, f(0.95, { feather: 0.5 }));
  p.add(2, T.ROCK_M, clip(body, -40, y0 + 8.4, 40, y0 + 7.2), fx({ a: 0.85, foot: { y: y0 + 8.6, len: 7 } })); // der Fels tritt nur oben hervor
  p.add(2, T.MOSS, clip(body, 40, y0 + 5, -40, y0 + 5), f(0.45, { feather: 1 }));
  for (const [u, v] of [[1.4, 3], [4.4, 9.4]]) p.add(3, T.ROCK_D, clip(body, u, y0 - 2, v, base + 2), f(0.42, { feather: 1.4 })); // Schattenseite
  for (const [q, w] of ribs) { const c = chaikin(q, 2, false), n = c.length - 1, side1 = c.map(([x, y], i) => [x + w * (0.2 + (i / n) ** 0.8) * (0.8 + 0.3 * Math.sin(i * 1.7)), y + 0.3 * (i / n)]), side2 = c.map(([x, y], i) => [x - w * 0.62 * (0.2 + (i / n) ** 0.8) * (0.8 + 0.3 * Math.sin(i * 2.3)), y + 0.2 * (i / n)]);
    p.add(4, T.CAIRN, [...c, ...side1.slice().reverse()], f(0.3, { feather: 0.6 })); p.add(4, T.ROCK_D, [...c, ...side1.map(([x, y], i) => [lerp(x, c[i][0], 0.3), y]).reverse()], f(0.68, { feather: 0.4 })); p.add(4, T.TOWER_M, [...c, ...side1.map(([x, y], i) => [lerp(x, c[i][0], 0.68), y]).reverse()], f(0.42, { feather: 0.3 })); p.add(5, T.GRASS_L, [...c, ...side2.slice().reverse()], f(0.4, { feather: 0.7 })); line(p, 6, T.STONE_L, c.slice(0, Math.ceil(n * 0.7)), 0.34, 0.05, THIN);
    for (let i = 1; i < n; i += 1) if (p.rng() < 0.7) { const [x, y] = c[i], d = r(p, 0.2, w * (0.3 + i / n)); line(p, 7, T.INK, [[x + d, y], [x + d * 1.12, y + r(p, 0.5, 1.3)]], 0.09, 0.02, PALE); } }
}
export function weathertop(p) {
  const y0 = sight.hills ? 0 : -15.2;
  if (!sight.hills) { // sonst steht der Hügel im Gelände: WETTERSPITZE in tools/web_export/export_gebirge.py
  p.card(0, 3, () => {
  spur(p, [[-25, 3.4], [-21.4, 2.6], [-18, 0.4], [-14.2, -0.8], [-12.6, -3.8], [-9.8, -5.4], [-9.2, -9.4], [-7.4, -11.4], [-7, -14], [-5.8, y0 - 0.2], [-2.4, y0 - 0.9], [1.2, y0 - 0.4], [4.6, y0 - 0.8], [6.4, y0 + 0.2], [7.2, -12.6], [9.8, -10.4], [10.2, -7], [13.6, -4.6], [14.6, -1.8], [19, -0.2], [21.4, 2.2], [26, 3.2], [19, 4.4], [15, 3.6], [10.4, 6], [5, 5], [0.4, 7], [-4.4, 5.4], [-9.4, 6.4], [-14.6, 4.2], [-19, 4.8]], [
    [[[-5.8, y0 + 0.8], [-8, -10.6], [-8.6, -8], [-11.6, -4.6], [-13.4, -1.4], [-17.6, 1.2], [-20.4, 3]], 2.3], [[[-2.6, y0 + 0.2], [-3.6, -11.8], [-2.8, -9.6], [-5, -6.6]], 1.5], [[[-4.6, -7.4], [-7, -3.6], [-6.4, -0.6], [-10, 4.6]], 2.4],
    [[[2.6, y0 + 0.4], [2.2, -11.6], [4, -8.8], [3.2, -5.2], [6, -2], [5.4, 1.2], [8, 4.8]], 3.1], [[[6, y0 + 1.2], [7.4, -10.8], [9.4, -8], [11.8, -4], [13.8, -2.6]], 2], [[[0.2, -5.6], [-0.6, -2.4], [1.2, 0.2], [0.2, 4.6]], 1.6],
  ], 5.8);
  p.group(); for (let i = 0; i < 190; i++) { const v = p.rng() ** 0.8, y = lerp(-13.6, 3.6, v), w = lerp(6.6, 19, ((y + 14) / 18) ** 1.5), u = r(p, -0.95, 0.95), x = u * w, l = r(p, 0.7, 1.9), t = u > 0.12 ? [T.INK, T.ROCK_D, T.HILL_D] : [T.HATCH, T.GRASS_L, T.STONE_L]; line(p, 0, v > 0.5 && p.rng() < 0.5 ? any(p, DRY) : any(p, t), [[x, y], [x + u * l * 0.35 + 0.05, y + l * 0.55], [x + u * l * 0.8, y + l]], 0.13, 0.03, PALE); }
  // Gras steigt in den Rinnen auf
  p.group(); for (let i = 0; i < 60; i++) { const v = p.rng() ** 0.7, y = lerp(-9, 4.4, v), w = lerp(8, 19, ((y + 15) / 20) ** 1.2), x = r(p, -w, w) * 0.9; line(p, 0, any(p, DRY), [[x, y], [x + x * 0.02, y - r(p, 0.4, 0.9)]], 0.12, 0.03, THIN); }
  for (const [x, y, w] of [[-7.4, -9.8, 1.6], [-4.2, -11.4, 1.3], [3.8, -11, 1.6], [7.6, -8.4, 1.7], [-9.6, -5, 1.2], [1.2, -7.4, 1.1], [10.6, -3.6, 1.3]]) stone(p, x, y, w, w * 0.6, { m: T.ROCK_M }); });
  // Steig in Kehren, nur ein Streifen heller Erde
  p.panel(0, 3, () => { const way = chaikin([[-12, 4.2], [-6, 2.6], [2, 0.6], [6.6, -2], [4.2, -4.6], [-1.4, -6.4], [-5, -8.6], [-4.2, -11], [-1.6, -13], [-0.6, y0]], 2, false); line(p, 0, T.ROCK_D, way.map(([x, y]) => [x + 0.1, y + 0.2]), 0.72, 0.34, PALE); line(p, 1, T.SAND_D, way, 0.56, 0.26, THIN); }, { front: true, near: 0.5 });
  }
  // Ring von Amon Sûl: hinten höher, vorn Grundsteine
  p.on(sight.hills ? 0 : 18.2, () => {
  p.flat(() => p.add(0, T.STONE, blob(0.2, y0 - 0.1, 5.8, 1, 22, p.rng, 0.05), fx({ a: 0.7, feather: 0.4 })));
  oldWall(p, -5.8, -2.4, y0 - 0.7, [[0, 1.6], [0.3, 3.6], [0.7, 3], [1, 1.2]], { course: 0.42, arches: [[-4.2, 0.9, 1.7]] }); oldWall(p, -1.5, 1.6, y0 - 1, [[0, 0.7], [0.4, 1.3], [0.7, 0.8], [1, 1.1]], { course: 0.4 }); oldWall(p, 2.4, 6, y0 - 0.7, [[0, 1], [0.35, 2.3], [0.62, 3], [1, 1.8]], { course: 0.42, arches: [[4.3, 0.9, 1.6]] });
  oldColumn(p, -1.7, y0 - 0.2, 0.5, 1.7); oldColumn(p, 2.2, y0 - 0.3, 0.5, 1); fire(p, 0.4, y0 + 0.2, 0.5);
  oldWall(p, -6.2, -3, y0 + 0.8, [[0, 1.1], [0.4, 0.7], [0.7, 1], [1, 0.4]], { course: 0.4 }); oldWall(p, 3.4, 6.4, y0 + 0.8, [[0, 0.4], [0.4, 0.9], [1, 1.2]], { course: 0.4 }); fallenBlocks(p, 0.4, y0 + 1.2, 3.4, 6); }, sight.hills ? 0 : 4);
  if (sight.hills) return;
  fallenBlocks(p, -7.6, -6.8, 1.6, 4); fallenBlocks(p, 8.6, -5.4, 1.6, 3);
  blades(p, -19, -7, 3.8, 30, 1, DRY); blades(p, 4, 18, 4, 34, 1, DRY); nature(p, "bush_1", 15.4, 3.6, 2.4, 1.9); nature(p, "bush_2", -16.6, 3.4, 2.2, 1.8); for (const [x, y, w] of [[-11, 4, 1.4], [9.6, 4.4, 1.2], [12.6, 3.8, 0.9]]) stone(p, x, y, w, w * 0.6, { moss: true });
}

// ---------------------------------------------------------------------------------------------- Carn Dûm und Angmar
const GRIM = { l: T.ROCK_D, m: T.ROCK_M, d: T.TOWER_D, dd: T.TOWER_M }; // dunkler Fels der Berge von Angmar
/** Turm aus dem Eisenstein des Gebirges: verjüngt, Krone ausgebrochen, der Fuß geht in den Fels über. */
function grimTower(p, x, y, w, h, o = {}) {
  const e = w / 2, f = fx({ foot: { y: y + 0.6, len: h * 0.3 } }), k = 0.74, X = (u, v) => x + u * e * lerp(1.18, k, v ** 0.7), q = (u, v) => [X(u, v), y - h * v];
  const crown = [[-1, 0.93], [-0.72, 1], [-0.5, 0.95], [-0.16, 1.03], [0.1, 0.94], [0.36, 0.99], [0.62, 0.88], [1, 0.9]].map(([u, v]) => q(u, v + r(p, -0.02, 0.02))), body = [q(-1, 0), q(-1, 0.35), q(-1, 0.7), ...crown, q(1, 0.7), q(1, 0.35), q(1, 0)];
  p.group(); p.add(0, T.INK, offset(body, 0.12), f); p.add(1, GRIM.l, body, f); p.add(2, GRIM.d, [q(0.15, 0), q(0.12, 0.94), ...crown.slice(5), q(1, 0.7), q(1, 0.35), q(1, 0)], fx({ a: 0.62, foot: f.foot })); p.add(2, GRIM.m, [q(-0.96, 0.2), q(-0.94, 0.9), q(-0.62, 0.95), q(-0.7, 0.2)], fx({ a: 0.6, foot: f.foot }));
  for (let v = 0.12; v < 0.92; v += 0.62 / h) { if (p.rng() < 0.75) line(p, 3, T.INK, [q(r(p, -0.95, -0.2), v), q(r(p, 0.1, 0.95), v)], 0.07, 0.04, PALE); if (p.rng() < 0.5) line(p, 3, T.ASH, [q(-0.8, v + 0.01), q(r(p, -0.5, 0), v + 0.01)], 0.07, 0.03, THIN); }
  for (const v of o.slits ?? [0.66]) { const [a, b] = q(o.u ?? -0.1, v); p.add(4, T.INK, rect(a - 0.16, b - 0.7, a + 0.16, b)); if (o.lit) p.add(5, T.WINDOW, rect(a - 0.08, b - 0.55, a + 0.08, b - 0.1), THIN); }
  p.add(4, T.SNOW_S, [[crown[0][0], crown[0][1] + 0.1], crown[0], crown[1], crown[2], [crown[2][0], crown[2][1] + 0.24], [crown[1][0], crown[1][1] + 0.3]], THIN);
}
/** Carn Dûm: Bergfeste auf dem Felssims, die Mauern laufen beiderseits in den Hang. Keine eigenen Felszacken, der Kamm steht dahinter. */
export function carnDum(p) {
  p.group(); p.add(0, T.SHADOW, oval(1, 2.2, 14, 2, 24), HAZE); p.add(1, T.TOWER_M, chaikin(blob(0, 2, 13, 1.5, 16, p.rng, 0.16), 1), fx({ soft: true, a: 0.35 }));
  p.more(() => wallRun(p, [[-14.4, 1.4], [-11.6, -4.4], [-4, -7], [5, -7], [12, -4.6], [14.8, 1.2]], 4.6, { l: T.ROCK_D, d: T.TOWER_D }, { ruin: true, thick: 1.2 }));
  p.on(-1.6, () => { grimTower(p, -8.4, -1.6, 3.4, 9.4, { slits: [0.7] }); grimTower(p, 7.6, -1.8, 3.6, 11.6, { slits: [0.6, 0.78] }); });
  p.on(-2.6, () => { grimTower(p, -3.6, -2.4, 3.8, 14.4, { slits: [0.56, 0.76] }); grimTower(p, 3, -2.6, 4, 16.6, { slits: [0.5, 0.7, 0.84], lit: true }); }); grimTower(p, -0.4, -1.6, 5.4, 12.6, { slits: [0.52, 0.72], lit: true });
  const curtain = (x0, x1, y, crown, fade) => p.panel((x0 + x1) / 2, y + 0.6, () => { const f = fx({ foot: { y: y + 0.7, len: fade } }), top = crown.map(([u, h]) => [lerp(x0, x1, u), y - h]), ring = [...top, [x1, y + 0.6], [x0, y + 0.6]]; p.group(); p.add(0, T.INK, offset(ring, 0.1), f); p.add(1, GRIM.d, ring, f); p.add(1, GRIM.l, ring.map(([x, y], i) => [x - 0.1, y + (i < top.length ? 0.35 : 0)]), fx({ a: 0.55, foot: f.foot })); for (let i = 0; i < Math.abs(x1 - x0) / 1.05; i++) { const x = Math.min(x0, x1) + 0.3 + i * 1.05, u = (x - x0) / (x1 - x0), k = top.findIndex((_, a) => a && crown[a][0] >= u); if (k < 1 || p.rng() < 0.3) continue; const v = (u - crown[k - 1][0]) / (crown[k][0] - crown[k - 1][0]), t = y - lerp(crown[k - 1][1], crown[k][1], v); shape(p, 2, GRIM.d, [[x - 0.26, t + 0.3], [x - 0.24, t - r(p, 0.4, 0.8)], [x + 0.2, t - r(p, 0.4, 0.8)], [x + 0.26, t + 0.3]], 0.06); } for (let i = 0; i < Math.abs(x1 - x0) * 2; i++) { const u = r(p, 0.02, 0.92), v = r(p, 0.1, 0.8), x = lerp(x0, x1, u), H = 5 * v; if (H < crown[0][1] * 0.8) p.add(2, any(p, [GRIM.m, GRIM.d, GRIM.d]), rect(x, y - H - 0.3, x + r(p, 0.4, 1), y - H), fx({ a: 0.55, foot: f.foot })); } line(p, 3, T.ASH, top, 0.16, 0.12, THIN); });
  p.group(); curtain(-14.6, -3, 1.4, [[0, 0.6], [0.12, 2.4], [0.2, 2.2], [0.26, 3.4], [0.42, 3.8], [0.46, 3.2], [0.6, 4.4], [0.8, 4.8], [1, 5]], 2.6); curtain(3, 15, 1.2, [[0, 5.2], [0.2, 5], [0.24, 4.2], [0.44, 4.4], [0.58, 3.8], [0.66, 2.6], [0.8, 2.8], [0.92, 1.4], [1, 0.4]], 2.6);
  // Torbau: tiefer Schlund, darüber eine Reihe eiserner Dornen
  p.group(); const gate = [[-4.2, 2.4], [-3.5, -6.2], [-2.9, -7.1], [-2.3, -6.4], [-1.5, -7], [-0.6, -6.5], [0.5, -7.2], [1.4, -6.4], [2.5, -6.9], [3.4, -5.8], [4.2, 2.4]], g = fx({ foot: { y: 2.7, len: 1.4 } }); p.add(0, T.INK, offset(gate, 0.12), g); p.add(1, GRIM.d, gate, g); p.add(1, GRIM.l, gate, fx({ a: 0.5, foot: g.foot })); p.add(2, GRIM.d, clip(gate, 1.2, -7, 1, 3), g); p.add(2, GRIM.m, [[-3.3, -5], [-2.2, -6.4], [-1.2, -6.5], [-2.4, -4.6], [-3, 0]], THIN);
  p.add(3, T.INK, chaikin([[-1.9, 2.4], [-1.9, -2.4], [0, -4.6], [1.9, -2.4], [1.9, 2.4]], 1)); for (const x of [-1.2, -0.6, 0, 0.6, 1.2]) line(p, 4, T.ASH, [[x, -2.9 + Math.abs(x) * 0.8], [x, -0.4]], 0.1, 0.03, THIN); for (let i = 0; i < 26; i++) { const x = r(p, -3.2, 2.8), y = r(p, -5.8, 1.6); if (Math.abs(x) > 2.1 || y < -4.6) line(p, 4, i % 3 ? T.INK : GRIM.m, [[x, y], [x + r(p, 0.4, 0.9), y + 0.04]], 0.08, 0.04, THIN); }
  ground(p, 0.2, 3, 2.8, 0.7, T.ASH); scree(p, 0, 2.6, 13, 1.8, 46);
  fallenBlocks(p, -13.4, 1.8, 2, 6, GRIM); fallenBlocks(p, 13.6, 1.6, 2.2, 7, GRIM); fallenBlocks(p, 5, 2.4, 1.6, 4, GRIM);
}
/** Gram: drei Orkhöhlen im Hang, davor festgetretene Erde, Knochen und Schädelpfähle. */
export function mountGram(p) {
  p.panel(0, 0.9, () => { // Höhlenmünder im Hang: nur von vorn zu sehen
  hollow(p, [[-6.8, 0.6], [-6.5, -1], [-5.8, -1.8], [-5, -1.3], [-4.7, 0.6]]); hollow(p, [[-2, 0.8], [-1.8, -2], [-0.6, -3.6], [1, -3.2], [1.9, -1.4], [2, 0.8]]); hollow(p, [[4.4, 0.3], [4.6, -1.1], [5.3, -1.7], [6.2, -1], [6.4, 0.3]]);
  p.group(); p.add(0, T.GLOW, oval(0.3, -0.6, 1, 0.9, 12), HAZE); for (const x of [-1.6, 1.6]) line(p, 1, T.BARK_D, [[x, 0.9], [x * 0.86, -2.4]], 0.26, 0.2); line(p, 2, T.BARK_D, [[-1.9, -2.3], [1.8, -2.5]], 0.3, 0.24);
  }, { front: true });
  ground(p, 0.2, 1.5, 6.4, 0.9, T.ASH); scree(p, 0.6, 1.7, 7.4, 2, 34); p.group(); for (const [x, y] of [[-1.6, 1.9], [2.8, 1.8], [3.7, 1.5]]) line(p, 0, T.WHITE_D, [[x - 0.4, y], [x + 0.4, y - 0.12]], 0.12, 0.09);
  p.group(); for (const [x, h] of [[-3.2, 2.6], [3.3, 2.9]]) { line(p, 0, T.BARK_D, [[x, 1.5], [x + 0.16, 1.5 - h]], 0.18, 0.1); p.add(1, T.WHITE_D, oval(x + 0.16, 1.3 - h, 0.24, 0.28, 9)); p.add(2, T.INK, oval(x + 0.08, 1.3 - h, 0.06, 0.08, 6)); } wisp(p, 0.4, -3.4, 4.6); blades(p, -7.6, 7.6, 2.4, 22, 0.7, [T.THATCH_D, T.ASH]);
}

// ---------------------------------------------------------------------------------------------- Blaue Berge
/** Tor der Zwergenhallen: glatt behauene Stirn im gewachsenen Hang, davor ein Absatz mit Stufen und der Schutt von damals. */
export function dwarfGate(p) {
  const m = rockOf(p), f = fx({ foot: { y: 1.5, len: 1.1 } }), front = [[-5, 1.2], [-5.2, -3], [-4.6, -6.4], [-3.2, -8], [-0.6, -8.8], [2.6, -8.4], [4.4, -6.8], [5.2, -3.4], [5, 1.2]];
  p.panel(0, 1.2, () => { // Nische im Berg: von hinten und von der Seite steht dort der Berg selbst
  p.group(); p.add(0, m.d, offset(chaikin(front, 1), 1.5), fx({ soft: true, a: 0.72 })); p.add(1, m.d, front, fx({ a: 0.55, feather: 0.8, foot: f.foot })); p.add(1, m.l, front.map(([x, y]) => [x * 0.9, y * 0.94]), fx({ a: 0.6, feather: 0.7, foot: f.foot })); p.add(2, m.d, [[2.2, -8.5], [4.4, -6.8], [5.2, -3.4], [5, 1.2], [3.6, 1.2], [3.4, -6]], fx({ a: 0.7, foot: f.foot })); p.add(2, m.hi, [[-5, -3], [-4.4, -6.2], [-3.2, -7.8], [-2.6, -7.4], [-3.6, -5.6], [-4.2, -1.4]], PALE); for (let i = 0; i < 26; i++) { const a = r(p, -2.9, -0.2), k = r(p, 0.86, 1.06), x = Math.cos(a) * 5 * k, y = -1.6 + Math.sin(a) * 6.8 * k; line(p, 3, i % 3 ? T.INK : m.hi, [[x, y], [x + r(p, -0.3, 0.5), y + r(p, 0.7, 1.7)]], 0.12, 0.03, PALE); }
  for (let i = 0; i < 16; i++) { const x = r(p, -4.8, 4.6), y = r(p, -7.4, 0.6); if (Math.abs(x) < 3.6 && y > -7) continue; line(p, 3, T.INK, [[x, y], [x + r(p, -0.3, 0.3), y + r(p, 0.6, 1.5)]], 0.09, 0.03, PALE); } // Meißelspuren am Rand
  p.group(); for (let i = 0; i < 4; i++) { const w = 3.3 - i * 0.5, h = 6.6 - i * 0.68, c = w * 0.34, q = [[-w, 1.2], [-w, -h + c], [-w + c, -h], [w - c, -h], [w, -h + c], [w, 1.2]]; p.add(i * 3, T.INK, offset(q, 0.06)); p.add(i * 3 + 1, [m.l, m.d, T.TOWER_M, T.TOWER_D][i], q); p.add(i * 3 + 2, m.d, [[w - 0.42, 1.2], [w - 0.42, -h + c], [w - c - 0.2, -h + 0.1], [w - c, -h], [w, -h + c], [w, 1.2]], PALE); }
  p.group(); for (const s of [-1, 1]) shape(p, 0, T.BARK_D, [[s * 1.75, 1.2], [s * 1.75, -3.6], [s * 1.1, -4.3], [s * 0.5, -4], [s * 0.6, 1.1]], 0.07); p.add(2, T.GLOW, oval(0, 0, 0.7, 1.4, 12), HAZE); // Flügel stehen einen Spalt offen
  line(p, 2, T.GOLD_D, Array.from({ length: 13 }, (_, i) => [-1.9 + i * 0.32, -6.24 + (i % 2) * 0.3]), 0.09, 0.09, THIN);
  p.group(); for (let i = 0; i < 4; i++) shape(p, i, i % 2 ? m.hi : m.l, [[-2.9 - i * 0.4, 0.9 + i * 0.34], [2.9 + i * 0.4, 0.9 + i * 0.34], [3 + i * 0.4, 1.26 + i * 0.34], [-3 - i * 0.4, 1.26 + i * 0.34]], 0.06);
  }, { front: true });
  scree(p, -6.4, 0.8, 2.6, 1.8, 13); scree(p, 6.8, 0.6, 2.8, 2, 15); for (const [k, x, y, h] of [["tree_pine_1", -8.8, 1.2, 4.6], ["tree_pine_2", -10.4, 2, 3.6], ["tree_pine_1", 9.6, 1.4, 5]]) tree(p, k, x, y, h); person(p, 3.9, 2.2, 1.9, -1, T.ROOF_BD, { hood: true, legs: T.BARK }); blades(p, -11, -4.4, 2.4, 20, 0.8, GREEN); blades(p, 4.6, 11, 2.4, 20, 0.8, GREEN);
}
/** Wasserfall der Blauen Berge: fällt in drei Stufen durch die Kerbe am Talschluss und läuft als Bach weiter. */
export function blueFall(p) {
  cascade(p, [[-0.6, -15.4], [-0.2, -11.6], [-1, -10.6], [-0.4, -5.8], [0.4, -5], [0.1, 0.2]], 1.6);
  p.group(); p.add(0, T.WATER, chaikin([[-2.9, 0.8], [-0.6, 0.1], [2.6, 0.5], [3, 1.3], [0.8, 1.9], [-2.4, 1.6]], 2), fx({ feather: 0.35 })); for (let i = 0; i < 10; i++) p.add(1, T.FOAM, oval(r(p, -1.5, 1.7), r(p, 0.3, 0.9), r(p, 0.2, 0.5), 0.12, 8), THIN); line(p, 1, T.WHITE, [[-1.8, 1.3], [0, 1.5], [1.8, 1.25]], 0.1, 0.03, THIN);
  const m = rockOf(p), o = { m: m.l, l: m.hi, d: m.d }; for (const [x, y, s] of [[-3.4, 1, 1.6], [-2.5, 1.8, 0.9], [3.2, 1.1, 1.7], [2.3, 1.9, 0.9], [4.6, 1.8, 1], [-1.9, -5.2, 1], [1.8, -4.8, 1.1]]) stone(p, x, y, s, s * 0.6, { ...o, moss: true });
  for (const [k, x, y, h] of [["tree_pine_1", -5.4, 0.8, 4.4], ["tree_pine_2", -7, 1.6, 3.4], ["tree_pine_1", 5.8, 0.8, 4.8], ["tree_pine_2", 7.6, 1.6, 3.6], ["tree_pine_1", -3.8, -6, 3.2]]) tree(p, k, x, y, h); blades(p, -8, 8, 2.2, 30, 0.9, GREEN);
}
/** Stollen der Zwerge im hohen Norden: Loch im verschneiten Hang, geborstene Zimmerung, eine Spur im Schnee. */
export function dwarfMine(p) {
  p.panel(0, 1, () => { hollow(p, [[-1.9, 0.9], [-1.8, -1.8], [-1, -2.7], [0.9, -2.7], [1.7, -1.8], [1.8, 0.9]]); const b = (q, w) => { line(p, 4, T.INK, q, w + 0.13, w + 0.1); line(p, 5, T.BARK, q, w, w * 0.9); line(p, 6, T.SNOW_S, q.map(([x, y]) => [x - 0.06, y - w * 0.3]), w * 0.3, w * 0.2, THIN); }; b([[-1.6, 1], [-1.4, -2.2]], 0.34); b([[1.5, 1], [1.4, -2.1]], 0.34); b([[-1.9, -2.2], [1.9, -2.4]], 0.38); b([[-0.7, 1], [0.6, -1.9]], 0.22); }, { front: true });
  p.group(); p.add(0, T.SNOW, chaikin([[-5.2, 1.6], [-3.4, 0.5], [-1.7, 0.6], [-0.4, 1.2], [1.4, 0.8], [3.2, 0.4], [5.4, 1.6], [2, 2.2], [-3, 2.2]], 2), fx({ soft: true, a: 0.95 })); p.south(() => { for (const [x, y, w] of [[-3, -1.6, 1], [2.9, -2, 0.9], [0.2, -3.4, 1.5]]) p.add(1, T.SNOW, chaikin([[x - w, y + 0.14], [x - w * 0.4, y - 0.24], [x + w * 0.5, y - 0.2], [x + w, y + 0.12], [x, y + 0.24]], 1), THIN); }); for (let i = 0; i < 9; i++) p.add(2, T.ROCK_M, oval(0.1 + i * 0.34 + (i % 2) * 0.1, 1 + i * 0.13 + (i % 2) * 0.12, 0.13, 0.07, 7), THIN);
  scree(p, -3.6, 1.4, 1.8, 1, 8);
}

// ---------------------------------------------------------------------------------------------- Harlond
/** Elbenhalle auf niedrigem Sockel. */
export function harlond(p) {
  const inlet = [[-8.6, -12.4], [-8.8, -9], [-8.6, -5], [-7.7, -2.1], [-6.2, 1], [-3.4, 2.6], [1.6, 2.4], [3, -0.4], [4.5, -3.6], [7.1, -7.8], [9.8, -15]], hall = (x, y, w, h, o) => elfHall(p, x, y, w, h, o), roof = { l: T.STONE_L, d: T.STONE, wash: T.ROOF_B };
  ground(p, 0, 1.4, 17, 8.4, T.STONE_L, fx({ soft: true, a: 0.3 }));
  // Westufer: zwei Stufen vom Hang zum Wasser, das Licht steht auf der oberen
  terrasse(p, [[-19, -4.4], [-16.4, -6.4], [-13, -7], [-10.4, -6.2]], 1.5); tree(p, "tree_leaf_2", -18, -6, 6); elfSpire(p, -13.6, -6.4, 1.5, 10.4); hall(-16.4, -1.6, 6, 2.2, { roof }); terrasse(p, [[-19.6, 0.2], [-15.6, -0.8], [-12, -0.6], [-9.6, 0.6]], 1.4);
  hall(13.4, -4.4, 7.6, 2.4, { roof }); hall(11.4, 1.6, 9.4, 3, { gable: true, bays: 7 });
  const edge = chaikin(inlet, 2, false), out = edge.map(([x, y]) => { const dx = x + 1.6, dy = (y + 6) * 0.45, l = Math.hypot(dx, dy) || 1; return [x + (dx / l) * 1.5, y + (dy / l) * 1.5]; });
  p.flat(() => { p.group(); shape(p, 0, T.STONE_L, [...edge, ...out.slice().reverse()], 0.13); for (let i = 1; i < edge.length - 1; i++) line(p, 2, T.STONE, [edge[i], out[i]], 0.09, 0.05); line(p, 3, T.WHITE, edge, 0.26, 0.26); line(p, 3, T.TOWER_D, edge.map(([x, y]) => [x - (x + 1.6) * 0.05, y - 0.25]), 0.14, 0.14); });
  p.group();
  for (const i of [6, 14, 26, 34]) if (edge[i]) { const [x, y] = out[i]; line(p, 4, T.INK, [[x, y], [x, y - 0.8]], 0.34, 0.28); line(p, 5, T.STONE_L, [[x, y], [x, y - 0.75]], 0.22, 0.18); } // Poller
  bridge(p, -3.6, 0.6, 3, 1.6, 1, MAT.white, { rise: 0.6 }); hall(-9.4, 7.2, 8.8, 2.8, { gable: true }); hall(6.6, 7.6, 7.4, 2.5, { roof });
  for (const [k, x, y, h] of [[5, 18.4, 3.2, 6], [3, -15.6, 8.4, 5.6], [1, 1.4, 9.4, 4.6]]) tree(p, `tree_leaf_${k}`, x, y, h); blades(p, -18, -10, 3, 26, 0.9, GREEN); blades(p, 5, 17, 9, 26, 0.9, GREEN);
}

// ---------------------------------------------------------------------------------------------- Talböden
/** Rothirsch oder Hirschkuh. h ist die Schulterhöhe. o: antlers, drink */
function deer(p, x, y, h, s, o = {}) {
  const k = h / 3, m = (pts) => pts.map(([a, b]) => [x + a * k * s, y + b * k]), coat = o.coat ?? T.BARK_L; shade(p, x, y, 1.9 * k, 0.24); p.group();
  for (const [a, b] of [[-1.25, -1.35], [-0.95, -0.85], [0.95, 1.1], [0.7, 0.62]]) line(p, 0, T.BARK_D, m([[a, -1.5], [(a + b) / 2 + 0.08, -0.8], [b, 0]]), 0.24 * k, 0.11 * k);
  shape(p, 1, coat, m(chaikin([[-1.6, -2.3], [-0.8, -2.75], [0.5, -2.7], [1.2, -2.9], [1.25, -1.9], [0.6, -1.4], [-0.7, -1.45], [-1.5, -1.6]], 2)), 0.06); p.add(3, T.BARK, m(chaikin([[-1.4, -1.7], [-0.6, -1.7], [0.9, -1.75], [0.6, -1.42], [-0.7, -1.46]], 1)), PALE); p.add(3, T.SAND_D, m(oval(-1.52, -2, 0.2, 0.32, 9)), THIN);
  const neck = o.drink ? [[0.9, -2.5], [1.7, -1.6], [2.1, -0.5]] : [[0.9, -2.4], [1.4, -3.2], [1.62, -3.9]], [hx, hy] = neck[2]; line(p, 1, T.INK, m(neck), 0.86 * k, 0.46 * k); line(p, 2, coat, m(neck), 0.76 * k, 0.38 * k);
  const dir = o.drink ? [0.36, 0.42] : [0.72, 0.14]; line(p, 3, coat, m([[hx - 0.12, hy], [hx + dir[0], hy + dir[1]]]), 0.42 * k, 0.24 * k); p.add(4, T.BARK_D, m(oval(hx + dir[0], hy + dir[1], 0.12, 0.1, 7))); line(p, 3, T.BARK, m([[hx - 0.15, hy - 0.1], [hx - 0.6, hy - 0.32]]), 0.2 * k, 0.05 * k);
  if (o.antlers) for (const d of [0, 0.3]) { const q = [[hx - 0.1 + d, hy - 0.15], [hx - 0.7 + d, hy - 1], [hx - 0.5 + d * 1.6, hy - 2]]; line(p, 4, T.INK, m(q), 0.15 * k, 0.06 * k); for (const [v, l] of [[0.35, 0.6], [0.7, 0.55]]) line(p, 4, T.INK, m([[hx - 0.6 + d, hy - 0.2 - v * 1.6], [hx - 0.6 + d + l, hy - 0.6 - v * 1.7]]), 0.1 * k, 0.03 * k); }
}
/** Rotwild an einer Furt der Ettenöden: der Hirsch sichert, die Kühe trinken. */
function deerAtFord(p) {
  ground(p, 1, 0.6, 8, 1.3, T.STONE_L); scree(p, 2, 0.8, 7, 1, 16); deer(p, -4, 0, 3.5, 1, { antlers: true, coat: T.BARK }); deer(p, 1.4, 0.9, 2.9, 1, { drink: true }); deer(p, 5.2, 0.2, 2.8, -1, {}); deer(p, -0.6, -1.2, 2.7, -1, { drink: true }); blades(p, -8, -1, 1.7, 26, 0.9, DRY); blades(p, 3, 8.6, 1.8, 18, 0.9, DRY);
}
/** Sommerweide im Tal: Pferch aus Lesesteinen, Hütte mit Grasdach, Ziegen davor. */
function summerPasture(p) {
  ground(p, 0.6, 0.6, 9, 1.8, T.EARTH, fx({ soft: true, a: 0.3 })); const wall = (q) => { p.group(); chaikin(q, 1, false).forEach(([x, y], i, l) => { const n = l[i + 1]; if (!n) return; const k = Math.max(1, Math.round(Math.hypot(n[0] - x, n[1] - y) / 0.62)); for (let j = 0; j < k; j++) for (const v of [0, 0.5]) { const a = lerp(x, n[0], j / k) + r(p, -0.1, 0.1), b = lerp(y, n[1], j / k) - v, w = r(p, 0.32, 0.46); p.add(v ? 2 : 0, T.INK, blob(a, b, w + 0.05, 0.33, 7, p.rng, 0.2), THIN); p.add(v ? 3 : 1, any(p, [T.STONE, T.ROCK_M, T.STONE_L]), blob(a, b - 0.03, w, 0.28, 7, p.rng, 0.2)); } }); };
  wall([[-0.6, -1.4], [3, -2.4], [6.8, -2], [8.4, -0.6]]);
  // Hütte: niedrige Steinwand, das Dach aus Grassoden zieht bis fast zum Boden
  shade(p, -5, 0.2, 3, 0.5); p.group(); shape(p, 0, T.STONE, rect(-7.4, -1.5, -2.6, 0.3), 0.1); for (let i = 0; i < 16; i++) { const x = r(p, -7.2, -3.4), y = r(p, -1.3, 0); p.add(2, any(p, [T.STONE_L, T.ROCK_M]), rect(x, y, x + r(p, 0.4, 0.8), y + 0.24), PALE); } p.add(3, T.TOWER_D, rect(-5.4, -1.3, -4.4, 0.3)); shape(p, 4, T.MOSS, chaikin([[-8.2, -1.2], [-7.2, -2.9], [-5.4, -3.6], [-3.4, -3.2], [-1.9, -1.2]], 1), 0.1); p.add(6, T.LEAF_D, chaikin([[-4.2, -1.24], [-4.4, -3.4], [-3.4, -3.2], [-1.9, -1.2]], 1), PALE); for (let i = 0; i < 26; i++) { const x = r(p, -7.4, -2.6), y = -1.5 - (1 - ((x + 5) / 3) ** 2) * r(p, 0, 1.9); line(p, 7, any(p, DRY), [[x, y], [x + 0.1, y - 0.5]], 0.09, 0.03, THIN); } wisp(p, -6.2, -3.4, 3);
  for (const [x, y, s, c] of [[1.6, -0.3, 1, T.STONE_L], [4.4, -0.8, -1, T.BARK_L], [6, 0.3, 1, T.WHITE_D], [2.8, 1, -1, T.BARK]]) { const m = (q) => q.map(([a, b]) => [x + a * s, y + b]); p.group(); p.add(0, T.SHADOW, oval(x + 0.2, y, 0.9, 0.15, 9), THIN); for (const d of [-0.5, -0.3, 0.3, 0.5]) line(p, 0, T.BARK_D, m([[d, -0.6], [d, 0]]), 0.12, 0.08); shape(p, 1, c, m(chaikin([[-0.8, -1.1], [-0.3, -1.24], [0.6, -1.2], [0.75, -0.7], [-0.7, -0.6]], 1)), 0.05); shape(p, 2, c, m(chaikin([[0.55, -1.2], [0.85, -1.7], [1.35, -1.36], [0.9, -0.9]], 1)), 0.05); line(p, 3, T.BARK_D, m([[0.9, -1.66], [0.72, -2.1], [0.4, -2.2]]), 0.11, 0.03); }
  wall([[0.4, 1.9], [3.4, 2.4], [7.4, 1.8], [8.6, 0.2]]); person(p, -1.4, 1, 4, 1, T.BARK, { hood: true, legs: T.THATCH_D }); p.group(); line(p, 0, T.BARK_L, [[-0.5, 1.1], [-0.3, -3.2]], 0.14, 0.1); blades(p, -8.6, 8.8, 2.8, 40, 0.8, DRY);
}
/** Zwerge auf dem Talweg am Fuß der Blauen Berge: zwei Ponys mit Lasten, einer führt, einer geht hinterher. */
function dwarfTrain(p) {
  ground(p, 0, 0.6, 9, 0.9, T.EARTH); const pack = (x, y, s) => { horse(p, x, y, 2.7, s, x < 0 ? T.BARK : T.BARK_L); p.group(); p.add(0, T.INK, chaikin(blob(x - 0.1, y - 2.7, 1.16, 0.82, 10, p.rng, 0.1), 1)); p.add(1, T.THATCH_D, chaikin(blob(x - 0.1, y - 2.7, 1.06, 0.72, 10, p.rng, 0.1), 1)); p.add(2, T.ROOF_RD, chaikin([[x - 0.9, y - 2.9], [x, y - 3.5], [x + 0.8, y - 2.9], [x + 0.6, y - 2.6], [x - 0.8, y - 2.6]], 1)); line(p, 3, T.BARK_D, [[x - 0.4, y - 3.4], [x - 0.5, y - 1.7]], 0.1); line(p, 3, T.BARK_D, [[x + 0.4, y - 3.3], [x + 0.4, y - 1.7]], 0.1); };
  pack(-2.6, 0.4, 1); pack(2.4, 0, 1); person(p, 6, 0.4, 3.3, 1, T.ROOF_BD, { hood: true, legs: T.BARK_D }); person(p, -6.2, 0.6, 3.2, 1, T.ROOF_RD, { hood: true, legs: T.BARK_D }); p.group(); line(p, 0, T.THATCH_D, [[4.5, -2.2], [5.2, -1.5], [5.8, -1.6]], 0.08); line(p, 0, T.BARK_L, [[-5.4, 0.7], [-5.2, -2.8]], 0.14, 0.12); shape(p, 1, T.STONE_L, [[-5.8, -2.5], [-5.2, -3], [-4.6, -2.6], [-5.2, -2.3]], 0.05); blades(p, -9, 9, 1.7, 34, 0.7, GREEN);
}
/** Talwiese hinter Bruchtal: Elbenpferde ohne Zaun, ein Bewohner des Tals bei ihnen. */
function valleyMeadow(p) {
  ground(p, 0, 0.4, 9.6, 1.9, T.LEAF_L, fx({ soft: true, a: 0.3 })); horse(p, -5, -0.4, 3.6, 1, T.WHITE_D, { graze: true }); horse(p, 5.4, -0.8, 3.6, -1, T.STONE_L); horse(p, 1.6, 1.4, 3.7, -1, T.BARK_L, { graze: true }); person(p, -1.4, 0.2, 4.4, 1, T.ROOF_BD, { hair: T.TOWER_D }); blades(p, -9.4, 9.4, 2.4, 60, 1, GREEN); p.group(); for (let i = 0; i < 26; i++) p.add(0, any(p, [T.WHITE, T.LEAF_Y, T.WHITE_D]), oval(r(p, -9, 9), r(p, 0.6, 2.4), 0.12, 0.1, 6));
}
const LR = "Der Herr der Ringe, ";
export const TAL = [
  D("rotwild-ettenoeden", 3564, 908, 5, 0.5, [7.4, 2.4, 9.4], "Rotwild an der Furt", "Red Deer at the Ford", "Im Norden der Trollhöhen lebt niemand, der jagt. Das Rotwild kommt bei Tag an die Quellbäche des Weißquell und scheut nur, was nachts aus den Felsen kriecht.", "North of the Trollshaws lives no one who hunts. The red deer come by day to the headstreams of the Hoarwell and fear only what creeps from the rocks at night.", "frei", "Ergänzung passend zu " + LR + "Buch I, Kapitel 12", deerAtFord),
  D("sommerweide-dunland", 3507, 1470, 5, 0.5, [7.4, 3.2, 11.4], "Sommerweide der Dunländer", "Dunlending Summer Pasture", "Im Sommer treiben die Leute von Dunland ihre Ziegen in die Täler am Fuß des Nebelgebirges. Eine Hütte, ein Pferch aus Lesesteinen, mehr braucht es bis zum ersten Schnee nicht.", "In summer the folk of Dunland drive their goats into the valleys below the Misty Mountains. A hut and a pen of field stones are all they need until the first snow.", "frei", "Ergänzung passend zu " + LR + "Anhang F I", summerPasture),
  D("zwerge-talweg", 2664, 1059, 5, 0.5, [4.6, 2, 10.8], "Zwerge auf dem Talweg", "Dwarves on the Valley Road", "Seit Erebor verloren ging, lebten viele von Durins Volk in den Blauen Bergen. Eisen und Schmiedearbeit bringen sie auf Ponys hinunter und kehren mit Korn zurück.", "After Erebor was lost, many of Durin's folk lived in the Blue Mountains. They bring iron and smithwork down on ponies and return with grain.", "buch", LR + "Anhang A III (belegt: Zwerge in den Blauen Bergen; ergänzt: diese Reise)", dwarfTrain),
  D("talwiese-bruchtal", 3674, 1058, 5, 0.5, [6.4, 2.8, 11.4], "Talwiese über Bruchtal", "Meadow above Rivendell", "Oberhalb des Hauses weitet sich das Tal. Hier grasen die Pferde aus Elronds Haus ohne Zaun und Zaumzeug, und wer sie braucht, ruft sie beim Namen.", "Above the house the valley widens. Here the horses of Elrond's house graze without fence or bridle, and whoever needs one calls it by name.", "frei", "Ergänzung passend zu " + LR + "Buch II, Kapitel 1 und 3", valleyMeadow),
];

// ---------------------------------------------------------------------------------------------- Flussufer: Streu
/** Kiesbank mit Treibholz, wo der Fluss im Frühjahr höher steht. */
function gravelBar(p) {
  const s = side(p); p.group(); p.add(0, T.ROCK_M, chaikin(blob(0, 0, 3.6, 0.8, 13, p.rng, 0.24), 1), fx({ soft: true, a: 0.4 })); for (let i = 0; i < 22; i++) { const u = r(p, -1, 1), x = u * 3.1, y = r(p, -0.5, 0.5) * (1 - u * u * 0.6), w = r(p, 0.14, 0.36); p.add(1, any(p, [T.STONE, T.ROCK_M, T.ROCK_D]), blob(x, y, w, w * 0.6, 7, p.rng, 0.2)); }
  if (p.rng() < 0.6) { const q = [[-1.8 * s, 0.2], [0, -0.3], [1.9 * s, -0.5]]; line(p, 2, T.INK, q, 0.34, 0.14); line(p, 3, T.STONE_L, q, 0.24, 0.07); line(p, 3, T.STONE, [[0.4 * s, -0.34], [0.9 * s, -1]], 0.12, 0.03); } blades(p, -3.4, 3.4, 0.5, 9, 0.8, DRY);
}
/** Erle oder Birke am Wasser, der Stamm steht auf Stelzwurzeln. */
function alder(p) {
  const s = side(p), h = r(p, 4.6, 6.2), birch = p.rng() < 0.35; shade(p, 0.4, 0, 2, 0.35); p.group(); for (const [d, k] of [[-0.7, 1], [0, 0.86], [0.75, 0.94]]) { const q = [[d * 0.3, 0.1], [d * 0.7, -h * 0.4 * k], [d * 1.3 + 0.2 * s, -h * 0.8 * k]]; line(p, 0, T.INK, q, 0.34, 0.12); line(p, 1, birch ? T.WHITE_D : T.BARK, q, 0.24, 0.07); } for (const x of [-0.9, -0.4, 0.5, 1]) line(p, 1, T.BARK_D, [[x * 0.3, -0.5], [x, 0.3]], 0.16, 0.05);
  const c = birch ? [T.LEAF_L, T.LEAF_M, T.LEAF_Y, T.LEAF_D] : [T.LEAF_M, T.LEAF_D, T.LEAF_L, T.LEAF_D]; foliage(p, 2, [[-0.9, -h * 0.56, 1.25, h * 0.17], [0.9, -h * 0.62, 1.3, h * 0.18], [0.1, -h * 0.82, 1.15, h * 0.17]], c, p.rng); blades(p, -2, 2, 0.3, 9, 0.9, GREEN);
}
/** Alte Silberweide über dem Schilf der unteren Flüsse: breite Krone, die Zweige hängen, der Stamm lehnt sich zum Wasser. */
function willow(p) {
  const s = side(p), h = r(p, 4.6, 5.8), tones = [T.MOSS, T.LEAF_D, T.LEAF_L, T.LEAF_D]; shade(p, 0.4, 0, 2.6, 0.4); p.group(); const q = [[0, 0.2], [0.05 * s, -h * 0.26], [0.4 * s, -h * 0.5], [0.3 * s, -h * 0.72]]; line(p, 0, T.INK, q, 0.86, 0.4); line(p, 1, T.BARK_D, q, 0.72, 0.28); line(p, 2, T.BARK_L, q.map(([x, y]) => [x - 0.2, y]), 0.14, 0.05, THIN); for (const d of [-1, 1]) line(p, 1, T.BARK_D, [[0.2 * s, -h * 0.42], [d * 1.2, -h * 0.72]], 0.32, 0.1);
  foliage(p, 3, [[-1.7, -h * 0.5, 1, h * 0.2], [1.75, -h * 0.48, 1.05, h * 0.2], [-0.9, -h * 0.7, 1.35, h * 0.2], [1, -h * 0.68, 1.35, h * 0.2], [0.05, -h * 0.84, 1.3, h * 0.16]], tones, p.rng);
  p.group(); for (let i = 0; i < 34; i++) { const u = lerp(-1, 1, (i + p.rng()) / 34), x = u * 2.5, y = -h * (0.4 + 0.3 * (1 - u * u) * p.rng()), l = h * r(p, 0.12, 0.26) * (0.5 + Math.abs(u) * 0.7); line(p, 0, any(p, [T.LEAF_D, T.MOSS, T.LEAF_D, T.LEAF_L]), [[x, y - 0.3], [x * 1.03, y + l * 0.6], [x * 1.03 + r(p, -0.1, 0.1), y + l]], 0.3, 0.07, THIN); }
  p.group(); for (let i = 0; i < 11; i++) { const x = r(p, 0.9, 3) * -s, l = r(p, 1, 1.9); line(p, 0, i % 2 ? T.LEAF_D : T.MOSS, [[x, 0.3], [x + 0.08, -l * 0.6], [x + r(p, -0.2, 0.4), -l]], 0.12, 0.03); if (i % 4 === 0) line(p, 1, T.BARK, [[x + 0.1, -l * 0.9], [x + 0.12, -l * 1.2]], 0.18, 0.14); } blades(p, -2.4, 2.4, 0.4, 9, 0.8, GREEN);
}
/** Zwergwacholder und Findling im Hochland. */
function juniper(p) {
  shade(p, 0.2, 0.1, 2.2, 0.34); const w = r(p, 1.1, 1.6); stone(p, -1.4, 0, w, w * 0.65, { moss: true }); p.group(); foliage(p, 0, [[0.5, -0.6, 1.2, 0.7], [1.5, -0.4, 0.8, 0.5]], [T.PINE_M, T.PINE_D, T.MOSS, T.PINE_D], p.rng); line(p, 1, T.STONE_L, [[0.9, -0.7], [1.5, -1.5], [2, -1.6]], 0.12, 0.03); blades(p, -2.4, 2.6, 0.4, 14, 0.8, DRY);
}
const COURSE = {
  mitheithelOben: [[3614, 896], [3604, 927], [3583, 937], [3563, 947], [3541, 960], [3527, 976], [3519, 985], [3517, 994]], mitheithel: [[3517, 994], [3504, 1025], [3494, 1060], [3489, 1089], [3489, 1110], [3485, 1137], [3477, 1168], [3469, 1196], [3437, 1215], [3405, 1232], [3376, 1251], [3345, 1282]],
  bruinen: [[3617, 1075], [3604, 1088], [3593, 1104], [3579, 1116], [3553, 1136], [3530, 1156], [3502, 1178], [3476, 1185]], ettentoeden: [[3535, 852], [3548, 880], [3557, 905], [3560, 930], [3563, 947]],
  lhun: [[2823, 885], [2824, 915], [2813, 943], [2793, 969], [2758, 992], [2750, 1020]], baranduin: [[3116, 1127], [3133, 1145], [3136, 1160], [3121, 1185], [3087, 1210], [3043, 1236], [3003, 1253], [2976, 1270], [2977, 1323], [2927, 1324], [2864, 1322], [2860, 1351]], gwathlo: [[3233, 1371], [3197, 1409], [3172, 1427], [3155, 1456], [3109, 1483]],
};
/** Kette kleiner Ellipsen entlang eines Flusslaufs, damit die Dinge am Ufer stehen und nicht im Land. */
const banks = (rad, ...names) => names.flatMap((n) => COURSE[n].slice(1).flatMap((b, i) => { const a = COURSE[n][i], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 11)); return Array.from({ length: k }, (_, j) => [Math.round(lerp(a[0], b[0], j / k)), Math.round(lerp(a[1], b[1], j / k)), rad, rad]); }));
const S = (id, stage, every, scale, [up, down, half], draw, shapes, o = {}) => ({ id: `eriador-nah-${id}`, stage, every, scale, up, down, half, draw, shapes, variants: 5, ...o });
/** Ein Raster je Durchgang ist am schmalen Ufer zu licht, mehrere mit eigenem Zufall geben Gruppen und Lücken. */
const often = (n, id, ...rest) => Array.from({ length: n }, (_, i) => S(i ? `${id}-${i + 1}` : id, ...rest));
export const UFER = [
  ...often(3, "ufer-kies", 5, 6, 0.5, [1.4, 1, 3.8], gravelBar, banks(5, "mitheithelOben", "mitheithel", "bruinen", "ettentoeden")),
  ...often(3, "ufer-wacholder", 4, 8, 0.72, [2, 0.8, 2.8], juniper, banks(11, "mitheithelOben", "ettentoeden")),
  ...often(3, "ufer-erle", 3, 13, 0.8, [6.4, 0.6, 2.6], alder, banks(12, "mitheithel", "bruinen", "lhun"), { wood: true }),
  ...often(3, "ufer-erlenbusch", 4, 8, 0.62, [6.4, 0.6, 2.6], alder, banks(10, "mitheithel", "bruinen", "lhun"), { wood: true }),
  ...often(2, "ufer-weidenbusch", 4, 8, 0.66, [6, 0.8, 3.1], willow, banks(10, "baranduin", "gwathlo")),
  ...often(3, "ufer-weide", 3, 13, 0.84, [6, 0.8, 3.1], willow, banks(12, "baranduin", "gwathlo")),
];
