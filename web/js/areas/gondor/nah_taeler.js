/** Runde 2 der Gebirge: Leben in den neuen Tälern südlich der Weißen Berge, und Höfe, die vom Grat in den Talgrund rücken. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { house, line, oval, rect, shape, smoke, MAT, ROOF } from "../../hires_kit.js";
import { blossoms, cart, folk, steed, sub } from "./figures.js";
import { basket, boulder, dryWall, ferns, grass, r, rail, rod, shadow, worn } from "./nah_bausteine.js";
import { SMALL as KLEIN } from "./nah_korrekturen.js";

const SOFT = fx({ a: 0.5, soft: true }), GREEN = [T.MOSS, T.LEAF_D, T.GRASS], DRY = [T.THATCH_D, T.MOSS, T.HILL_D];

// ---------------------------------------------------------------------------------------------- Höfe rücken ins Tal
/** Lage auf dem Hang -> Platz im Talgrund daneben, in Daten-Pixeln. */
const VALLEY = [[4007, 1903, 4001, 1909], [4046, 1925, 4058, 1927], [3721, 2090, 3730, 2112], [3671, 1819, 3652, 1816], [3910, 1888, 3908, 1891]];
const UNIT = 0.74; // Maßstab der Dörfer, siehe SMALL in hires_small.js
/** Das Dorf liegt auf der Karte schon um die Höhe des Hangs weiter oben, o.y enthält das. Der Talgrund liegt auf Höhe 0. */
function village(p, v, o) {
  const to = o && VALLEY.find(([x, y]) => Math.abs(x - o.x) < 16 && Math.abs(y - o.y) < 18);
  if (!to) return KLEIN.village_gondor(p, v, o);
  const dx = (to[2] - o.x) / UNIT, dy = (to[3] - o.y) / UNIT, add = p.add;
  // Der Dorfweg endet am Bergfuß: lange Bänder werden in schmalen Tälern gekürzt
  const long = (ring) => Math.max(...ring.map((q) => q[0])) - Math.min(...ring.map((q) => q[0])) > 18 ? 0.72 : 1;
  p.add = (l, tone, ring, f) => add.call(p, l, tone, ring && ((k) => ring.map(([x, y]) => [x * k + dx, y + dy]))(ring.length ? long(ring) : 1), f?.foot ? fx({ ...f, foot: { ...f.foot, y: f.foot.y + dy } }) : f);
  KLEIN.village_gondor(p, v, o);
  delete p.add;
}
export const SMALL = { village_gondor: village };

// ---------------------------------------------------------------------------------------------- Talböden
/** Heinze: Pfahl mit Querhölzern, darüber hängt das Heu. */
function hayRack(p, x, y, k) {
  shadow(p, x + 0.5 * k, y, 1.3 * k, 0.24 * k); p.group(); rod(p, 0, T.BARK, [[x, y], [x + 0.05 * k, y - 3.5 * k]], 0.18 * k);
  const hay = Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI; return [x - Math.cos(a) * (1.15 - 0.35 * Math.sin(a)) * k + r(p, -0.1, 0.1) * k, y - (0.55 + Math.sin(a) * 2.5) * k + r(p, -0.1, 0.1) * k]; });
  shape(p, 2, T.THATCH_D, hay, 0.09); p.add(4, T.THATCH, chaikin([[x - 0.95 * k, y - 0.8 * k], [x - 0.75 * k, y - 2 * k], [x - 0.1 * k, y - 2.9 * k], [x + 0.1 * k, y - 1.8 * k], [x - 0.2 * k, y - 0.7 * k]], 1));
  for (let i = 0; i < 9; i++) { const a = r(p, -0.95, 0.95), b = r(p, 0.7, 2); line(p, 5, i % 3 ? T.BARK_L : T.SAND, [[x + a * k, y - b * k], [x + (a * 1.12 + r(p, -0.1, 0.1)) * k, y - (b - 0.6) * k]], 0.07 * k, 0.02); }
}
/** Heumahd: Heinzen in Reihen, zwei Leute mit Rechen, ein beladener Karren. */
function hayMeadow(p) {
  p.group(); for (let i = 0; i < 3; i++) p.add(0, T.THATCH, chaikin([[-8, -2.4 + i * 1.9], [-2, -2.8 + i * 1.9], [6, -2.5 + i * 1.9], [6.4, -2.1 + i * 1.9], [-2, -2.3 + i * 1.9], [-8, -2 + i * 1.9]], 2), SOFT);
  for (const [x, y, k] of [[-6.6, -2.4, 0.85], [-3.6, -2.7, 0.88], [-0.4, -2.6, 0.85], [-7.2, 0.4, 1], [-3.4, 0.3, 1.02]]) hayRack(p, x, y, k);
  const q = sub(p, 4.6, 1.2, 0.74); cart(q, 0, 0, 0.8, 1); shape(q.group(), 0, T.THATCH_D, chaikin([[-3, -2.2], [-2.8, -3.8], [-0.6, -4.7], [1.8, -4.1], [2.6, -2.4], [0, -1.9]], 2), 0.12); q.add(2, T.THATCH, chaikin([[-2.5, -2.6], [-2.1, -3.7], [-0.6, -4.3], [0.2, -3.4], [-0.6, -2.5]], 1));
  for (const [x, y, s, c] of [[0.2, 1.2, 1, T.STONE_L], [-1.4, 2.6, -1, T.ROOF_B]]) { shadow(p, x, y, 0.8, 0.18); folk(p, x, y, 0.72, c, { hood: T.THATCH, lean: 0.3 * s }); p.group(); rod(p, 0, T.BARK_L, [[x + 0.5 * s, y - 1.9], [x + 2 * s, y + 0.1]], 0.1); line(p, 1, T.BARK, [[x + 1.6 * s, y + 0.2], [x + 2.4 * s, y]], 0.12); }
  grass(p, 0, 2.6, 8, 0.7, 34, 0.6, GREEN);
}
/** Flache Kiesbank mit Weidenschösslingen und angeschwemmtem Holz. */
function gravel(p, x, y, w, h) {
  p.group(); p.add(0, T.STONE, blob(x, y, w, h, 18, p.rng, 0.22), SOFT); p.add(1, T.SAND, blob(x - w * 0.1, y - h * 0.1, w * 0.7, h * 0.6, 14, p.rng, 0.25), SOFT);
  p.group(); for (let i = 0; i < w * 7; i++) { const a = r(p, 0, 6.283), d = Math.sqrt(p.rng()) * 0.92, k = r(p, 0.1, 0.27), u = x + Math.cos(a) * w * d, z = y + Math.sin(a) * h * d; shape(p, 0, [T.STONE_L, T.STONE, T.ROCK_M, T.WHITE_D][i % 4], blob(u, z, k, k * 0.62, 7, p.rng, 0.2), 0.04); }
}
/** Zwei behauene Stämme über den Bergbach, mit Handlauf. Darauf eine Frau mit Kiepe. */
function footbridge(p) {
  gravel(p, -5, 1.6, 2.6, 0.9); gravel(p, 5.2, -1.6, 2.4, 0.8);
  for (const x of [-4.4, 4.4]) for (const d of [-0.7, 0.5]) boulder(p, x + d, 0.5 - Math.abs(d) * 0.3, 1.2, 0.85, undefined, 0.3);
  p.group(); for (const [y, l] of [[-0.55, 0], [-0.05, 3]]) { shape(p, l, T.BARK_L, [[-4.9, y - 0.3], [0, y - 0.62], [4.9, y - 0.3], [4.9, y + 0.12], [0, y - 0.16], [-4.9, y + 0.12]], 0.09); for (let i = 0; i < 6; i++) line(p, l + 2, T.BARK, [[-4.4 + i * 1.6, y - 0.18 - (1 - Math.abs(-4.4 + i * 1.6) / 4.9) * 0.2], [-3.5 + i * 1.6, y - 0.16 - (1 - Math.abs(-3.5 + i * 1.6) / 4.9) * 0.2]], 0.06); }
  shadow(p, 0.6, -0.4, 0.7, 0.14); folk(p, 0.6, -0.35, 0.72, T.ROOF_RD, { hood: T.STONE_L }); basket(p, 0.05, -1.1, 0.55);
  rail(p, [[-4.6, 0.15], [-1.6, -0.15], [1.6, -0.15], [4.6, 0.15]], 1.2);
  ferns(p, -6.4, 0, 0.6, 4); grass(p, 5.6, 0.7, 1.8, 0.5, 14, 0.7, GREEN); grass(p, -4.8, -0.9, 1.8, 0.4, 12, 0.7, GREEN);
}
/** Kleine Mühle aus Feldstein, das Rad links am Bach, davor ein Esel mit Säcken. */
function hillMill(p) {
  worn(p, 2.4, 1.4, 4, 0.7, T.EARTH, 5);
  house(p, 1.2, 0, 5.2, 3, MAT.stone, ROOF.thatch, { rh: 2.4, win: 1, door: true, gable: true });
  p.group(); const R = 1.75, cx = -2.7, cy = -1.1, ring = (k) => oval(cx, cy, R * k, R * k, 24); // Rad vor der Wand
  p.add(0, T.INK, ring(1.05)); p.add(1, T.BARK, ring(1)); p.add(2, T.BARK_D, ring(0.76));
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.2, c = Math.cos(a), s = Math.sin(a); line(p, 3, T.BARK_L, [[cx, cy], [cx + c * R, cy + s * R]], 0.15); line(p, 4, T.BARK_D, [[cx + c * R * 0.84 - s * 0.28, cy + s * R * 0.84 + c * 0.28], [cx + c * R * 1.12, cy + s * R * 1.12]], 0.18); }
  p.add(5, T.BARK_L, oval(cx, cy, 0.24, 0.24, 10));
  p.group(); rod(p, 0, T.BARK, [[-6.4, -3.6], [-2.8, -3.05]], 0.34); for (const x of [-6, -4.4]) rod(p, 0, T.BARK_D, [[x, -3.4], [x, 0.4]], 0.16); line(p, 3, T.WATER_L, chaikin([[-2.8, -3], [-1.5, -2.4], [-1.05, -1]], 2, false), 0.3, 0.16); for (let i = 0; i < 5; i++) p.add(4, T.FOAM, oval(-2.6 + r(p, -1.2, 1.2), 0.8 + r(p, -0.15, 0.2), 0.32, 0.12, 8)); // Gerinne
  shadow(p, 5.4, 1.5, 1.1, 0.2); steed(p, 5.4, 1.5, 0.42, -1, T.ROCK_M, {}); p.group(); for (const x of [5.1, 5.9]) shape(p, 0, T.SAND, chaikin([[x - 0.42, 0.45], [x - 0.36, -0.35], [x + 0.36, -0.35], [x + 0.44, 0.45]], 1), 0.06);
  folk(p, 3.9, 1.6, 0.72, T.WHITE_D, { hair: T.BARK_D }); grass(p, 0, 1.9, 6.4, 0.6, 26, 0.7, GREEN);
}
/** Bienenkörbe aus Stroh unter einem Wetterdach auf der Trockenmauer, davor blüht die Wiese. */
function beeGarden(p) {
  dryWall(p, [[-6.2, -0.6], [0, -1], [6.2, -0.6]], 1.25); p.group(); for (const x of [-5.6, 0, 5.6]) rod(p, 0, T.BARK, [[x, -0.7], [x, -4.4]], 0.2);
  for (let i = 0; i < 6; i++) { const x = -4.7 + i * 1.85, y = -2.1 - (1 - Math.abs(x) / 6) * 0.2; p.group(); shape(p, 0, T.THATCH, chaikin([[x - 0.72, y], [x - 0.7, y - 0.75], [x - 0.3, y - 1.4], [x + 0.3, y - 1.4], [x + 0.7, y - 0.75], [x + 0.72, y]], 2), 0.08); for (const d of [0.3, 0.62, 0.94]) line(p, 2, T.THATCH_D, chaikin([[x - 0.68 + d * 0.25, y - d], [x, y - d + 0.14], [x + 0.68 - d * 0.25, y - d]], 1, false), 0.07); p.add(3, T.INK, oval(x, y - 0.14, 0.17, 0.12, 8)); }
  p.group(); shape(p, 0, T.THATCH_D, [[-6.6, -4], [-5.6, -5.3], [5.6, -5.3], [6.6, -4]], 0.12); for (let i = 0; i < 17; i++) line(p, 2, i % 2 ? T.BARK_L : T.THATCH, [[-5.6 + i * 0.7, -5.2], [-6.2 + i * 0.77, -4.1]], 0.07, 0.03);
  for (const [t, n] of [[T.WHITE, 15], [T.GOLD, 13], [T.ROOF_R, 9], [T.ROOF_B, 9]]) { p.group(); for (let i = 0; i < n; i++) { const x = r(p, -6.6, 6.6), y = r(p, 0.5, 2.6); line(p, 0, T.LEAF_D, [[x, y], [x, y - 0.5]], 0.06); p.add(1, t, oval(x, y - 0.56, 0.17, 0.13, 7)); } }
  p.group(); for (let i = 0; i < 12; i++) p.add(0, T.INK, oval(r(p, -5.4, 5.4), r(p, -3.4, 0.2), 0.055, 0.045, 5));
  folk(p, 4, 0.9, 0.74, T.LEAF_D, { hood: T.THATCH }); smoke(p, 3.1, -0.4, 0.2); grass(p, 0, 2.4, 7, 0.6, 34, 0.6, GREEN);
}
/** Sennhütte mit niedrigem Steindach: Käselaibe auf dem Brett, Milcheimer, Ziegen und ein Hund. */
function dairyHut(p) {
  worn(p, 0.6, 1.2, 4.4, 0.7, T.EARTH, 5);
  p.group(); shape(p, 0, T.STONE, [[-5.4, 0], [-5.3, -1.9], [0.2, -1.9], [0.3, 0]], 0.12); for (let i = 0; i < 16; i++) { const x = r(p, -5, -0.2), y = r(p, -1.6, -0.2); line(p, 2, i % 2 ? T.HATCH : T.STONE_L, [[x, y], [x + 0.5, y + r(p, -0.06, 0.06)]], 0.07); }
  p.add(3, T.INK, [[-3.1, 0], [-3.05, -1.4], [-2.1, -1.4], [-2.05, 0]]); shape(p, 4, T.ROCK_M, [[-5.9, -1.7], [-4.8, -3.3], [-0.3, -3.3], [0.8, -1.7]], 0.12); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = -5.2 + j * 0.32 + i * (1 - j * 0.09), y = -1.9 - j * 0.48; line(p, 6, j % 2 ? T.STONE_L : T.HATCH, [[x, y], [x + 0.6, y]], 0.09); } p.add(6, T.MOSS, blob(-4, -2.7, 0.8, 0.26, 9, p.rng, 0.3)); smoke(p, -1.4, -3.4, 0.26);
  p.group(); rod(p, 0, T.BARK_L, [[1.1, -1.1], [4.3, -1.1]], 0.2); for (const x of [1.4, 4]) rod(p, 0, T.BARK, [[x, -1], [x, 0.3]], 0.15); for (const x of [1.7, 2.65, 3.6]) { shape(p, 2, T.THATCH, oval(x, -1.45, 0.42, 0.24, 12), 0.07); p.add(4, T.SAND, oval(x, -1.55, 0.36, 0.13, 10)); }
  for (const x of [1.4, 2.3]) { p.group(); shape(p, 0, T.BARK_L, [[x - 0.3, 1.1], [x - 0.36, 0.45], [x + 0.36, 0.45], [x + 0.3, 1.1]], 0.06); p.add(2, T.WHITE, oval(x, 0.46, 0.3, 0.09, 9)); }
  folk(p, 0.2, 1.2, 0.72, T.STONE, { hood: T.LEAF_D });
  for (const [x, y, s, c] of [[5.4, 1.4, -1, T.WHITE_D], [7, 0.7, 1, T.STONE_L], [-7, 1.2, 1, T.BARK_L]]) goat(p, x, y, s, c);
  dryWall(p, [[5, -1.4], [7.4, -1.1], [8.4, -0.2]], 0.8); grass(p, 0, 1.9, 8, 0.6, 34, 0.6, GREEN);
}
function goat(p, x, y, s, c) {
  const q = sub(p, x, y, 0.62, s); shadow(p, x, y, 0.9, 0.16); q.group(); for (const a of [-0.9, -0.6, 0.6, 0.9]) line(q, 0, T.BARK_D, [[a, -0.9], [a + 0.05, 0]], 0.18, 0.12);
  shape(q, 1, c, chaikin([[-1.1, -0.8], [-1.1, -1.6], [0, -1.7], [0.8, -1.8], [1.2, -2.5], [1.8, -2.3], [1.9, -2], [1.4, -1.8], [1.1, -0.9], [0, -0.7]], 1), 0.09); line(q, 3, T.INK, chaikin([[1.3, -2.5], [1.1, -3], [0.7, -3.1]], 1, false), 0.12, 0.05); line(q, 3, c, [[1.7, -2], [1.65, -1.5]], 0.14, 0.04);
}

const FREE = "Frei ergänzt: ", LEB = "Lossarnach & Lebennin";
const D = (id, x, y, stage, up, down, half, de, en, text_de, text_en, source, draw, more = {}) => ({ id: `gondor-nah-${id}`, x, y, stage, scale: 0.55, up, down, half, clear: true, name_de: de, name_en: en, text_de, text_en, canon: "frei", source: FREE + source, draw, ...more });
export const DETAILS = [
  D("heumahd", 3923, 1911, 4, 6.4, 3.4, 9, "Heu im Tal des Gilrain", "Hay in the Vale of the Gilrain",
    "Zwischen den Graten bleibt ein schmaler, grüner Boden. Was hier im Sommer trocknet, bringt die Herden durch den Winter.",
    "Between the ridges lies a narrow green floor. What dries here in summer will bring the herds through winter.", "bewohnte Täler südlich der Weißen Berge", hayMeadow),
  D("steg-celos", 3994, 1930, 5, 4, 2.6, 8, "Steg über den Celos", "Footbridge over the Celos",
    "Zwei Stämme und ein Geländer, mehr braucht es im Sommer nicht. Nach der Schneeschmelze liegt oft nur noch die Kiesbank da.",
    "Two trunks and a rail are enough in summer. After the thaw often only the gravel bank is left.", "Bergbäche Gondors", footbridge, { on: "any" }),
  D("talmuehle", 3645, 1805, 4, 6, 2.6, 7.4, "Mühle im Schwarzgrund", "A Mill in Blackroot Vale",
    "Das Rad läuft Tag und Nacht. Zum Stein von Erech ist es nicht weit. Nach Einbruch der Dunkelheit kommt kein Mahlgast mehr.",
    "The wheel turns day and night. The Stone of Erech is not far off, and no one brings grain after dark.", "Tal des Morthond, die Scheu vor Erech nach Buch V, Kapitel 2", hillMill, { on: "any" }),
  D("bienen", 4072, 1914, 5, 5.8, 3, 7.4, "Bienenkörbe in Lossarnach", "Beehives in Lossarnach",
    "Lossarnach ist das Land der Blumentäler. Der Honig von hier steht in Minas Tirith auf vielen Tischen.",
    "Lossarnach is the land of flowering vales. Its honey stands on many a table in Minas Tirith.", "Blumentäler Lossarnachs nach Buch V, Kapitel 1", beeGarden, { place: LEB }),
  D("sennhuette", 3752, 1859, 5, 5.1, 2.6, 9, "Sennhütte in Lamedon", "A Dairy Hut in Lamedon",
    "Steindach, Käselaibe auf dem Brett und Ziegen, die nicht auf den Hirten hören. Wer über Tarlangs Hals kommt, bekommt hier Milch.",
    "A roof of stone, cheeses on the board and goats that heed no herdsman. Whoever comes over Tarlang's Neck is given milk here.", "Hirten in den Tälern von Lamedon", dairyHut),
];

/** Die Tür gehört an den Fuß des Dwimorbergs, nicht in die Wiese. */
export const REDRAW = {
  "gondor-baldor": { x: 3684, y: 1767, scale: 0.55 },
  "gondor-wilder-mann": { scale: 0.48 }, // war so hoch wie ein Haus
};

// ---------------------------------------------------------------------------------------------- Streu in den Tälern
const bank = (p, v) => { gravel(p, 0, 0, 2 + (v % 3) * 0.4, 0.75); if (v % 2) { p.group(); for (let i = 0; i < 6; i++) { const x = r(p, -1, 1.2); line(p, 0, T.BARK, [[x, 0], [x + r(p, -0.4, 0.4), -1.7]], 0.08, 0.03); for (let j = 0; j < 3; j++) p.add(1, T.LEAF_L, blob(x + r(p, -0.4, 0.4), -r(p, 0.7, 1.8), 0.24, 0.11, 6, p.rng, 0.3)); } } else { p.group(); rod(p, 0, T.STONE_L, chaikin([[-1.7, 0], [0, -0.4], [1.5, -0.15]], 1, false), 0.2, 0.08); } };
const racks = (p, v) => { for (let i = 0; i < 2 + (v % 2); i++) hayRack(p, -2.3 + i * 2.4, (i % 2) * 0.5, 0.85); grass(p, 0, 0.6, 3.6, 0.4, 12, 0.5, DRY); };
const stream = [[3906, 1880, 14, 14], [3916, 1906, 9, 24], [3886, 1904, 7, 20], [3988, 1912, 9, 26], [4020, 1914, 8, 30], [4064, 1920, 8, 26], [3806, 1876, 10, 14], [3762, 1836, 8, 14], [3650, 1796, 12, 16], [3725, 1884, 9, 24]];
export const SCATTER = [
  { id: "gondor-nah-kiesbaenke", stage: 5, every: 11, scale: 0.6, up: 2, half: 2.6, shapes: stream, variants: 8, draw: bank },
  { id: "gondor-nah-heinzen", stage: 4, every: 17, scale: 0.55, up: 3.4, half: 3.8, apart: true, shapes: [[3922, 1912, 9, 26], [3985, 1932, 12, 18], [4024, 1925, 8, 22], [3818, 1884, 14, 14], [3740, 1850, 18, 10], [3654, 1812, 16, 10]], variants: 6, draw: racks },
];
