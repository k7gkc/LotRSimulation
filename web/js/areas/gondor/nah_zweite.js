/** Zweite Runde: Entdeckungen für die leeren Strecken zwischen den Orten. Verlassene Lager, Grenzsteine, Dörfer, deren Leute fort sind. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { archRing, line, oval, rect, shape, smoke } from "../../hires_kit.js";
import { fallenBlocks, oldColumn, oldWall } from "../../hires_masonry.js";
import { folk, oldStone, steed, sub } from "./figures.js";
import { arrow, basket, bedroll, boulder, dryWall, ferns, fire, grass, helm, herb, jug, pack, pot, r, rail, rod, sack, shadow, shield, spears, stoneBlock, worn } from "./nah_bausteine.js";

const DIM = fx({ a: 0.5, soft: true }), WET = fx({ a: 0.8, feather: 0.25 });
const DRY = [T.THATCH_D, T.MOSS, T.HILL_D], GREEN = [T.MOSS, T.LEAF_D, T.HILL_D];

/** Steinhaus im Süden: Wände, Dach, geschlossene Läden. o: thatch, dark (kein Licht), rh. */
function cottage(p, x, y, w, h, o = {}) {
  shadow(p, x + 0.4, y, w * 0.62, 0.42); p.group();
  const l = x - w / 2, e = x + w / 2, rh = o.rh ?? h * 0.9;
  shape(p, 0, o.wall ?? T.STONE_L, [[l, y], [l, y - h], [e, y - h], [e, y]], 0.11); p.add(2, T.STONE, [[e - w * 0.2, y - h], [e, y - h], [e, y], [e - w * 0.24, y]]);
  for (let i = 0; i < w * 2.4; i++) { const a = r(p, l + 0.1, e - 0.6), b = r(p, y - h + 0.2, y - 0.2); line(p, 3, T.HATCH, [[a, b], [a + r(p, 0.25, 0.5), b]], 0.06); }
  const roof = o.thatch ? [T.THATCH, T.THATCH_D] : [T.ROCK_M, T.ROCK_D];
  shape(p, 5, roof[0], [[l - 0.4, y - h + 0.2], [l + 0.5, y - h - rh], [e - 0.5, y - h - rh], [e + 0.4, y - h + 0.2]], 0.11); p.add(7, roof[1], [[e - w * 0.3, y - h - rh], [e - 0.5, y - h - rh], [e + 0.4, y - h + 0.2], [e - w * 0.22, y - h + 0.2]]);
  for (const f of [0.35, 0.7]) line(p, 8, T.HATCH, [[l + 0.5 - f * 0.9, y - h - rh + f * rh], [e - 0.5 + f * 0.9, y - h - rh + f * rh]], 0.06);
  const d = x + (o.door ?? 0) * w; p.add(4, T.INK, rect(d - 0.48, y - 1.72, d + 0.48, y)); p.add(5, T.BARK, rect(d - 0.4, y - 1.64, d + 0.4, y)); line(p, 6, T.BARK_D, [[d, y - 1.6], [d, y]], 0.06);
  for (const f of o.wins ?? [0.3]) { const a = x + f * w; p.add(4, T.INK, rect(a - 0.42, y - h * 0.72, a + 0.42, y - h * 0.34)); if (o.dark) { p.add(5, T.BARK, rect(a - 0.36, y - h * 0.7, a + 0.36, y - h * 0.36)); line(p, 6, T.BARK_D, [[a, y - h * 0.7], [a, y - h * 0.36]], 0.07); } }
}

/** Verlassenes Winterlager der Hirten: Zeltstangen ohne Tuch, kalte Feuer, ein leerer Pferch. */
function herders(p) {
  worn(p, 0, 0.2, 6.6, 1.4, T.EARTH, 6);
  for (const [x, y, k, cloth] of [[-4.4, -0.7, 1, 0], [-0.6, -1.3, 0.85, 1]]) {
    shadow(p, x, y + 0.1, 2.1 * k); p.group();
    for (const a of [-2, -1.1, 0.2, 1.3, 2]) rod(p, 0, T.BARK_L, [[x + a * k, y + (Math.abs(a) < 1.2 ? 0.25 : 0) * k], [x - a * 0.12 * k, y - 3.9 * k]], 0.15, 0.1);
    line(p, 3, T.THATCH_D, [[x - 0.35 * k, y - 3.3 * k], [x + 0.35 * k, y - 3.25 * k]], 0.2);
    if (cloth) { shape(p, 4, T.SAND, chaikin([[x + 0.1, y - 3.4 * k], [x + 1.1 * k, y - 1.7 * k], [x + 2 * k, y - 0.1], [x + 1.1 * k, y - 0.35], [x + 0.7 * k, y - 1.1 * k], [x + 0.3, y - 1 * k]], 1), 0.09); line(p, 6, T.SAND_D, [[x + 0.4, y - 2.4 * k], [x + 1.3 * k, y - 0.5]], 0.1, 0.03); }
  }
  rail(p, [[2.2, -0.9], [3.6, -1.6], [5.4, -1.5], [6.4, -0.6]], 1.1); rail(p, [[6.4, -0.6], [5.9, 0.6], [4.6, 1]], 1.1);
  p.group(); rod(p, 0, T.BARK_L, [[2.3, 0.2], [4.1, 1.2]], 0.14); // ausgehängtes Gatter
  fire(p, -2.4, 0.9, 0.7, false); pot(p, -3.6, 1.2, 0.55); basket(p, 0.8, 0.8, 0.6);
  p.group(); for (let i = 0; i < 16; i++) p.add(0, i % 2 ? T.BARK_D : T.BARK, oval(r(p, 2.6, 6), r(p, -0.9, 0.7), 0.13, 0.08, 6));
  grass(p, 0, 1, 6.4, 0.6, 30, 0.8, DRY);
}

/** Frecas Halle am Adorn: der Langbau längst eingesunken, Pfosten ragen aus dem Gras, der Herdstein liegt offen. */
function frecasHall(p) {
  p.group(); p.add(0, T.HILL_D, blob(0, -0.4, 6.6, 1.9, 22, p.rng, 0.08), DIM); // die Mulde des Hausgrunds
  shadow(p, 0, 0.6, 6, 0.5);
  p.group(); for (const [x, y, h, a] of [[-5.4, -1.5, 2.8, 0.1], [-3, -1.7, 1.2, -0.1], [-0.6, -1.8, 3.4, 0.15], [1.9, -1.7, 0.9, 0.2], [4.5, -1.5, 2.3, -0.25]]) { shape(p, 0, T.BARK, [[x - 0.3, y], [x - 0.24 + a, y - h * 0.85], [x + a, y - h], [x + 0.2 + a, y - h * 0.8], [x + 0.3, y]], 0.1); line(p, 2, T.BARK_D, [[x + 0.1 + a, y - h * 0.8], [x + 0.14, y]], 0.13); }
  rod(p.group(), 0, T.BARK, [[-0.3, -4.7], [4.4, -1.7]], 0.34, 0.26); // First, abgerutscht
  stoneBlock(p, -0.4, 0.2, 2.2, 0.45); p.group(); p.add(0, T.ASH, oval(-0.4, -0.27, 0.8, 0.13, 12), DIM);
  p.group(); for (const [x, y, h, a] of [[-5.8, 0.7, 1.9, -0.2], [-3.3, 1, 0.8, 0], [2.9, 1, 1.6, 0.2], [5.2, 0.7, 0.8, 0]]) { shape(p, 0, T.BARK, [[x - 0.32, y], [x - 0.26 + a, y - h * 0.8], [x + a, y - h], [x + 0.24 + a, y - h * 0.76], [x + 0.32, y]], 0.1); line(p, 2, T.MOSS, [[x - 0.2 + a, y - h * 0.75], [x - 0.24, y - h * 0.2]], 0.16, 0.05); }
  shield(p, 1.5, 0.9, 0.62, T.ROOF_RD, { flat: 0.4, broken: true, rim: T.ROCK_D, boss: T.TOWER_M });
  for (const x of [-4.6, 3.9]) ferns(p, x, -0.3, 0.55, 4); grass(p, 0, 0.9, 6, 0.5, 34, 0.9, DRY); grass(p, 0, -1.6, 5.4, 0.3, 16, 0.8, DRY);
}

/** Grenzstein am Meringbach: auf der einen Seite das Ross, auf der anderen der Baum, dazwischen ein Trampelpfad. */
function meringStone(p) {
  worn(p, 0.4, 0.4, 3.8, 0.8, T.EARTH); shadow(p, 0.5, 0.15, 1.9);
  stoneBlock(p, 0, 0.35, 3, 0.45);
  p.group(); shape(p, 0, T.STONE_L, [[-1.05, 0], [-0.95, -4.2], [-0.3, -4.75], [0.55, -4.5], [1, -4.1], [1.1, 0]], 0.13); p.add(2, T.STONE, [[0.3, 0], [0.24, -4.6], [0.55, -4.5], [1, -4.1], [1.1, 0]]); line(p, 3, T.HATCH, [[0.27, -4.55], [0.32, 0]], 0.08);
  for (const m of [1]) line(p, 3, T.ROCK_D, chaikin([[-0.7 * m, -2.2], [-0.62, -2.9], [-0.25, -3.35], [0.05, -3.2], [0, -2.95], [-0.3, -2.85], [-0.2, -2.2]], 1, false), 0.12, 0.08); line(p, 3, T.ROCK_D, [[-0.45, -3.2], [-0.4, -3.5]], 0.1, 0.04); // Rosskopf
  line(p, 3, T.ROCK_D, [[0.65, -2.1], [0.63, -3.3]], 0.1); for (const [a, b] of [[0.42, -3.15], [0.86, -3.15], [0.45, -2.75], [0.84, -2.75]]) line(p, 3, T.ROCK_D, [[0.64, b + 0.4], [a, b]], 0.07, 0.03); // Baum
  p.add(4, T.MOSS, blob(-0.6, -0.4, 0.5, 0.4, 9, p.rng, 0.35)); p.add(4, T.MOSS, blob(-0.4, -4.35, 0.4, 0.18, 8, p.rng, 0.3));
  boulder(p, -2.7, 0.7, 1.1, 0.6, undefined, 1); boulder(p, 2.8, 0.5, 0.9, 0.5);
  herb(p, -1.9, 0.9, 0.55, T.WHITE, { n: 4 }); grass(p, 0, 0.8, 3.8, 0.4, 24, 0.75, GREEN);
}

/** Schwarzgrundtal in der Nacht des Durchzugs: Läden zu, kein Licht, Vieh losgebunden, ein Krug in Scherben. */
function shutHouse(p) {
  worn(p, 0.8, 0.5, 5, 1, T.EARTH);
  cottage(p, -1.4, 0, 6.2, 2.6, { dark: true, door: 0.02, wins: [-0.31, 0.33], rh: 2 });
  p.group(); rod(p, 0, T.BARK_L, [[-2.1, -0.95], [-0.5, -0.8]], 0.18); // Balken vor der Tür
  p.group(); rod(p, 0, T.BARK, [[4, 0.4], [4, -3.4]], 0.24); rod(p, 0, T.BARK, [[5.7, 0.4], [5.7, -3.4]], 0.24); rod(p, 2, T.BARK, [[3.6, -3.3], [6.1, -3.3]], 0.26); shape(p, 4, T.GOLD_D, chaikin([[4.4, -1.5], [4.6, -2.7], [4.85, -3.05], [5.1, -2.7], [5.3, -1.5]], 1), 0.1); line(p, 6, T.INK, [[4.85, -1.5], [4.95, -1.15]], 0.16); line(p, 6, T.THATCH, chaikin([[4.9, -1.2], [5.3, -0.6], [5, 0.2]], 1, false), 0.08); // die Glocke hängt noch
  p.group(); for (const [x, y, a] of [[1.9, 1, 0], [2.4, 1.2, 1], [2.2, 0.8, 2]]) shape(p, 0, T.ROOF_R, [[x, y], [x + 0.3, y - 0.2 - a * 0.05], [x + 0.36, y + 0.08]], 0.06); p.add(0, T.WATER, blob(2.6, 1.1, 0.7, 0.13, 9, p.rng, 0.3), WET);
  basket(p, 3, 1, 0.55, T.THATCH); p.group(); for (let i = 0; i < 7; i++) p.add(0, T.THATCH, oval(r(p, 3.2, 4.6), r(p, 0.8, 1.4), 0.12, 0.08, 6));
  const k = sub(p, -5.6, 0.9, 0.8).group(); shape(k, 0, T.BARK_L, chaikin([[-0.9, -0.7], [-0.7, -1.3], [0.5, -1.35], [1, -1.75], [1.45, -1.6], [1.35, -1.3], [0.9, -1.1], [0.8, -0.6]], 1), 0.09); for (const x of [-0.7, -0.45, 0.45, 0.7]) line(k, 0, T.BARK_D, [[x, -0.8], [x, 0]], 0.16, 0.1); line(k, 3, T.THATCH, chaikin([[0.95, -1.2], [1.4, -0.5], [2.2, -0.1]], 1, false), 0.08); line(k, 3, T.INK, [[1.1, -1.7], [0.95, -2.1]], 0.08, 0.03); // Ziege mit abgerissenem Strick
  grass(p, -1, 1.1, 5.6, 0.3, 24, 0.7, GREEN);
}

/** Vor Linhir: weggeworfene Waffen beider Seiten, ein umgestürztes Boot, die Fußspuren führen alle fort vom Fluss. */
function flight(p) {
  worn(p, 0, 0.3, 5.6, 1.1, T.EARTH);
  shadow(p, -2.6, 0.2, 2.8); p.group(); shape(p, 0, T.BARK, chaikin([[-5.3, 0.1], [-4.7, -1.1], [-3.2, -1.7], [-1.6, -1.6], [-0.2, -0.9], [0.3, 0.1]], 2), 0.12); p.add(2, T.BARK_D, chaikin([[-4.9, 0], [-3.4, -0.6], [-1.4, -0.55], [0.1, 0], [-2.4, 0.15]], 1)); line(p, 3, T.INK, chaikin([[-5.2, -0.1], [-3.2, -0.95], [-1.4, -0.95], [0.1, -0.2]], 2, false), 0.08); line(p, 3, T.BARK_L, chaikin([[-4.8, -1], [-3.1, -1.6], [-1.5, -1.5]], 1, false), 0.14, 0.05); // gekentertes Boot
  shield(p, 1.7, 0.4, 0.8, T.ROOF_RD, { flat: 0.5, boss: T.GOLD, rim: T.GOLD_D }); shield(p, 3.7, 0.9, 0.75, T.TOWER_D, { flat: 0.5, rim: T.STONE });
  p.group(); rod(p, 0, T.BARK, [[0.8, 1.2], [4.6, 0.1]], 0.14); p.add(2, T.STONE_L, [[4.5, 0.02], [5.3, -0.1], [4.65, 0.28]]); rod(p, 0, T.BARK, [[2.6, 1.4], [5.6, 1.1]], 0.13); p.add(2, T.STONE_L, [[5.5, 1], [6.2, 1.05], [5.55, 1.24]]);
  line(p, 1, T.INK, chaikin([[2.2, -0.4], [3.1, -0.55], [3.8, -0.2]], 2, false), 0.3, 0.08); line(p, 2, T.STONE_L, chaikin([[2.2, -0.4], [3.1, -0.55], [3.8, -0.2]], 2, false), 0.18, 0.04); // Krummsäbel
  helm(p, 0.8, 1.3, 0.55, 1, true);
  p.group(); for (let i = 0; i < 18; i++) { const f = i / 17, x = -1 + f * 6.6, y = 1.5 - f * 2.4 + (i % 2) * 0.34; p.add(0, T.BARK, oval(x, y, 0.17, 0.09, 7), DIM); }
  grass(p, 0, 1.3, 5.6, 0.4, 24, 0.7, GREEN);
}

/** Das Steinkarrental: eine vergessene breite Straße, Karrenspuren im Pflaster, Bäume wachsen hindurch, am Rand ein liegen gebliebener Block. */
function stonewain(p) {
  p.group(); const road = chaikin([[-7.6, 1.4], [-3.6, 0.5], [1, 0.4], [4.6, -0.6], [7.6, -1.9]], 3, false); line(p, 0, T.HILL_D, road, 2.1, 1.3, DIM);
  p.group(); for (let i = 1; i < road.length - 1; i++) for (const d of [-0.72, -0.24, 0.24, 0.72]) { if (p.rng() < 0.34) continue; const [x, y] = road[i]; shape(p, 0, i % 3 ? T.STONE : T.STONE_L, blob(x + r(p, -0.15, 0.15), y + d + r(p, -0.08, 0.08), 0.46, 0.2, 7, p.rng, 0.16), 0.055); }
  for (const d of [-0.42, 0.42]) line(p, 3, T.ROCK_D, road.slice(2, -2).map(([x, y]) => [x, y + d]), 0.16, 0.08, DIM); // Rillen der Karrenräder
  shadow(p, -4, -0.6, 1.9); stoneBlock(p, -4.2, -0.7, 3, 1.7, [T.WHITE_D, T.STONE, T.STONE_L], 0.05); p.group(); for (const x of [-5.1, -4.4]) p.add(0, T.INK, oval(x, -1.55, 0.12, 0.17, 7)); p.add(1, T.MOSS, blob(-4.9, -2.3, 0.7, 0.2, 9, p.rng, 0.3));
  p.group(); const w = [3.1, -2.1]; line(p, 0, T.INK, [...oval(...w, 1.05, 1.15, 20), [w[0] + 1.05, w[1]]], 0.46); line(p, 1, T.BARK, [...oval(...w, 1.05, 1.15, 20), [w[0] + 1.05, w[1]]], 0.3); for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.2; line(p, 1, T.BARK_L, [[w[0] - Math.cos(a), w[1] - Math.sin(a) * 1.1], [w[0] + Math.cos(a), w[1] + Math.sin(a) * 1.1]], 0.16); } // Karrenrad am Rand
  const sapling = (x, y, h) => { p.group(); line(p, 0, T.BARK_D, chaikin([[x, y], [x + 0.1, y - h * 0.5], [x - 0.1, y - h]], 1, false), 0.2, 0.08); for (let i = 0; i < 9; i++) p.add(i % 3 ? 1 : 2, i % 3 ? T.LEAF_D : T.LEAF_M, blob(x + r(p, -0.8, 0.8), y - h * r(p, 0.6, 1.1), 0.5, 0.32, 8, p.rng, 0.3)); };
  sapling(0.4, 0.3, 3); sapling(5.4, -0.6, 2.4); sapling(-1.8, 1, 1.8); ferns(p, -6.2, -0.2, 0.7, 4); ferns(p, 1.8, -1.2, 0.6, 4); grass(p, 0, 1.4, 6.4, 0.4, 28, 0.7, GREEN);
}

/** Hirgon: Der Bote liegt am Weg, der rote Pfeil noch in der Faust, sein Mantel ist über ihn gebreitet. */
function redArrow(p) {
  worn(p, 0, 0.3, 4, 0.9, T.EARTH); shadow(p, 0.2, 0.3, 2.6);
  const q = sub(p, 0, 0.3, 1.05).group();
  line(q, 0, T.INK, chaikin([[1.3, -0.2], [2.2, -0.35], [3, 0]], 1, false), 0.44, 0.34);
  shape(q, 1, T.TOWER_D, chaikin([[-2.1, 0.12], [-1.9, -0.55], [-0.9, -0.85], [0.5, -0.72], [1.6, -0.35], [1.7, 0.12], [-0.2, 0.22]], 1), 0.1);
  for (const c of [[[-1.4, -0.65], [-0.6, -0.3], [-0.4, 0.1]], [[-0.2, -0.76], [0.6, -0.3], [0.7, 0.1]]]) line(q, 3, T.INK, chaikin(c, 1, false), 0.08, 0.03);
  line(q, 4, T.STONE_L, [[-1.5, -0.35], [-1.38, -0.1]], 0.1); for (const [a, b] of [[-1.62, -0.42], [-1.3, -0.44]]) line(q, 4, T.STONE_L, [[-1.44, -0.24], [a, b]], 0.06, 0.03); // der weiße Baum am Mantel
  line(q, 1, T.TOWER_M, [[-1.3, 0], [-1.9, 0.55], [-2.4, 0.6]], 0.3, 0.2); q.add(2, T.SAND, oval(-2.5, 0.62, 0.18, 0.15, 8));
  p.group(); line(p, 0, T.BARK_D, [[-3.7, 1.35], [-1.7, 0.6]], 0.12); for (const t of [0.17, -0.17]) p.add(1, T.TOWER_D, [[-1.75, 0.62], [-1.5, 0.45 + t], [-1.05, 0.28 + t], [-1.2, 0.42]]); p.add(1, T.LAVA, [[-3.6, 1.2], [-4.4, 1.62], [-3.52, 1.42]]); line(p, 1, T.LAVA, [[-3.65, 1.33], [-3.1, 1.12]], 0.13); // rot bemalte Spitze
  helm(p, 2.9, 0.9, 0.6, 1, true); steed(p, 5.2, -1.2, 0.85, 1, T.STONE_L, { graze: true });
  p.group(); arrow(p, 0, [0.5, -2], [0.3, -0.3], T.TOWER_D); arrow(p, 0, [1.4, -1.8], [1, -0.2], T.TOWER_D); grass(p, 0.4, 1.1, 5, 0.4, 26, 0.75, GREEN);
}

/** Emyn Arnen: der verlassene Sitz am Hang, Treppe und Torbogen stehen noch, im Garten blüht es weiter. */
function stewardsHouse(p) {
  shadow(p, 0, 0.3, 6, 0.6);
  oldWall(p, -6, -1.4, -0.6, [[0, 2], [0.2, 3.4], [0.45, 3], [0.7, 4.2], [1, 3.4]], { arches: [[-4.6, 0.9, 1.7], [-2.7, 0.9, 1.7]], moss: 0.6 });
  p.group(); const o = archRing(0.6, -0.4, 3.6, 4.4), i = archRing(0.6, -0.4, 2.2, 3.4); shape(p, 0, T.WHITE_D, o.concat(i.slice().reverse()), 0.12); p.add(2, T.STONE, [[2.05, -0.4], [2.05, -2.9], [2.4, -2.9], [2.4, -0.4]]);
  for (const a of [0.35, 0.85, 1.35, 1.85, 2.4, 2.8]) line(p, 3, T.HATCH, [[0.6 + Math.cos(a) * 1.12, -2.9 - Math.sin(a) * 1.05], [0.6 + Math.cos(a) * 1.78, -3 - Math.sin(a) * 1.75]], 0.07);
  oldWall(p, 2.6, 6, -0.5, [[0, 2.6], [0.3, 1.6], [0.6, 2], [1, 0.7]], { moss: 0.6 });
  for (let s = 0; s < 4; s++) stoneBlock(p, 0.6, 0.1 + s * 0.4, 2.6 + s * 0.45, 0.38, [s % 2 ? T.STONE_L : T.WHITE_D, T.STONE, T.WHITE]);
  oldColumn(p, -3.4, 1, 0.55, 1.7); fallenBlocks(p, 4.4, 1, 1.5, 5);
  p.group(); for (let n = 0; n < 22; n++) { const f = n / 21, x = lerp(-6, -2.2, f), y = -1 - Math.sin(f * 5) * 0.8 - f * 2; p.add(n % 2, n % 2 ? T.LEAF_M : T.LEAF_D, oval(x + r(p, -0.2, 0.2), y + r(p, -0.25, 0.25), 0.24, 0.18, 7)); }
  for (const [x, y, t] of [[-5.4, 1.2, T.WHITE], [-2, 1.6, T.GOLD], [3, 1.7, T.WHITE], [5.8, 1.3, T.ROOF_B]]) herb(p, x, y, 0.6, t, { n: 4 }); grass(p, 0, 1.6, 6, 0.4, 26, 0.7, GREEN);
}

/** Die Straße nach Harad: breite Spuren der Mûmakil, ein zerbrochener Wegstein mit überschmiertem Zeichen. */
function southRoad(p) {
  worn(p, 0, 0.2, 7, 1.5, T.SAND_D, 7);
  p.group(); for (const [x, y] of [[-6, 0.7], [-3.6, -0.5], [-1, 0.6], [1.6, -0.6], [4.2, 0.4], [6.6, -0.8]]) { p.add(0, T.EARTH, blob(x, y, 1.05, 0.5, 14, p.rng, 0.07), DIM); shape(p, 1, T.BARK, blob(x, y, 0.82, 0.36, 14, p.rng, 0.06), 0.07); p.add(3, T.BARK_D, blob(x + 0.08, y - 0.05, 0.62, 0.22, 12, p.rng, 0.06)); for (const a of [-0.45, 0, 0.45]) shape(p, 4, T.SAND_D, oval(x + 0.72 + Math.abs(a) * -0.2, y + a * 0.5, 0.13, 0.1, 7), 0.04); } // Tritte groß wie Wagenräder
  shadow(p, -3, -1.5, 1.4); oldStone(p, -3.2, -1.5, 1.05, 0.25); p.group(); line(p, 0, T.LAVA, chaikin([[-3.65, -2.6], [-3.1, -2.95], [-2.65, -2.55], [-3.1, -2.25], [-3.65, -2.6]], 1, false), 0.13); p.add(0, T.LAVA, oval(-3.13, -2.6, 0.12, 0.2, 8));
  p.group(); for (const [a, b] of [[[2.8, -1.8], [5, -2.6]], [[3.5, -2.9], [4, -1.3]]]) rod(p, 0, T.BARK, [a, b], 0.3, 0.1); for (let i = 0; i < 8; i++) p.add(3, i % 2 ? T.LEAF_D : T.MOSS, blob(r(p, 3.6, 5.6), r(p, -2.8, -1.6), 0.45, 0.24, 8, p.rng, 0.3)); // niedergetretener Baum
  p.group(); line(p, 0, T.ROOF_R, chaikin([[0.4, 1.4], [1.1, 1.1], [1.9, 1.5]], 1, false), 0.2, 0.06); p.add(1, T.GOLD, oval(0.35, 1.42, 0.14, 0.12, 7)); grass(p, 0, 1.6, 6.8, 0.3, 18, 0.6, DRY);
}

/** Der Stein im Drúadan-Wald: Kränze und Trommeln, daneben eine der alten hockenden Wachfiguren. */
function heralds(p) {
  worn(p, 0, 0.3, 4.6, 0.9, T.EARTH); ferns(p, -4.6, 0, 0.8, 5); ferns(p, 4.7, 0, 0.8, 5);
  for (const [x, s] of [[-2.4, 1], [2.5, -1]]) { shadow(p, x, 0.1, 1.2); const q = sub(p, x, 0.1, 1, s).group(); shape(q, 0, T.ROCK_M, chaikin([[-1, 0.1], [-1.05, -1.1], [-0.65, -1.8], [-0.6, -2.6], [0, -3], [0.6, -2.6], [0.65, -1.8], [1.05, -1.1], [1, 0.1]], 1), 0.13); q.add(2, T.ROCK_D, chaikin([[0.2, -2.95], [0.6, -2.6], [0.65, -1.8], [1.05, -1.1], [1, 0.1], [0.35, 0.1], [0.4, -1.5]], 1)); for (const a of [-0.24, 0.24]) line(q, 3, T.INK, [[a - 0.14, -2.35], [a + 0.12, -2.32]], 0.1); line(q, 3, T.INK, [[-0.2, -1.95], [0.2, -1.95]], 0.09); line(q, 3, T.INK, chaikin([[-0.85, -1], [-0.2, -0.7], [0, -0.85], [0.2, -0.7], [0.85, -1]], 1, false), 0.1); q.add(4, T.MOSS, blob(-0.6, -1.5, 0.35, 0.3, 8, p.rng, 0.3)); }
  p.group(); for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283; p.add(i % 2, i % 3 ? T.LEAF_D : T.LEAF_M, oval(-2.4 + Math.cos(a) * 0.72, -1.2 + Math.sin(a) * 0.34, 0.24, 0.16, 7)); } for (const a of [0.6, 1.5, 2.6]) p.add(3, T.GOLD, oval(-2.4 + Math.cos(a) * 0.72, -1.2 + Math.sin(a) * 0.34, 0.12, 0.1, 6)); // Blätterkranz
  p.group(); rod(p, 0, T.BARK_L, [[0.1, 0.4], [0.1, -5]], 0.17, 0.13); shape(p, 2, T.TOWER_D, [[0.2, -4.9], [2.3, -4.7], [1.9, -3.9], [2.3, -3.1], [0.2, -3]], 0.1); line(p, 4, T.WHITE, [[1, -3.3], [1, -4.1]], 0.12); for (const [a, b] of [[0.7, -4.35], [1.3, -4.35], [0.62, -3.95], [1.38, -3.95]]) line(p, 4, T.WHITE, [[1, -3.7], [a, b]], 0.08, 0.03);
  const d = sub(p, 0.3, 1.1, 0.75).group(); shape(d, 0, T.BARK, [[-0.9, -1.3], [0.9, -1.3], [0.6, 0], [-0.6, 0]], 0.1); shape(d, 2, T.SAND, oval(0, -1.3, 0.9, 0.27, 16), 0.08); for (const a of [-0.6, -0.2, 0.2, 0.6]) line(d, 2, T.THATCH, [[a, -1.1], [a * 0.75 + 0.15, -0.1]], 0.07); // Trommel
  grass(p, 0, 0.9, 4.6, 0.4, 26, 0.75, GREEN);
}

/** Hof im Hinterland von Anfalas: Die Männer sind mit dem Aufgebot fort, Frau und Kind bringen das Heu ein. */
function emptyVillage(p) {
  worn(p, 0.6, 0.5, 5.8, 1, T.EARTH); cottage(p, -2.8, 0, 5, 2.1, { thatch: true, door: -0.16, wins: [0.26], rh: 2 }); smoke(p, -1.4, -4.1, 0.45);
  shadow(p, 3.4, 0, 1.6); p.group(); shape(p, 0, T.THATCH, chaikin([[1.9, 0.1], [2, -1.5], [2.7, -2.7], [3.3, -3.2], [3.9, -2.7], [4.7, -1.4], [4.8, 0.1]], 1), 0.12); p.add(2, T.THATCH_D, chaikin([[3.5, -3.1], [3.9, -2.7], [4.7, -1.4], [4.8, 0.1], [3.8, 0.1], [4, -1.4]], 1)); for (let i = 0; i < 16; i++) { const x = r(p, 2.2, 4.5), y = r(p, -2.2, -0.1); line(p, 3, T.HATCH, [[x, y], [x + r(p, -0.1, 0.2), y + 0.4]], 0.06); } rod(p, 4, T.BARK, [[3.3, -2.9], [3.35, -4]], 0.15, 0.1);
  folk(p, 1.3, 0.8, 0.92, T.ROOF_BD, { hood: T.WHITE_D }); p.group(); rod(p, 0, T.BARK_L, [[1.9, 0.9], [2.2, -2.8]], 0.11); for (const a of [-0.2, 0, 0.2]) line(p, 2, T.BARK_L, [[2.2, -2.7], [2.25 + a, -3.2]], 0.08);
  folk(p, 5.6, 1, 0.62, T.THATCH_D, { hair: T.BARK_D }); basket(p, 6.3, 1.1, 0.5, T.THATCH);
  p.group(); for (const x of [-5.9, -5.5]) line(p, 0, T.BARK_L, [[x, 0.3], [x + 0.2, -2.1]], 0.1); line(p, 0, T.STONE, chaikin([[-5.3, -2], [-4.9, -2.3], [-4.7, -1.9]], 1, false), 0.13, 0.04); // Sense und Rechen, an die Wand gelehnt
  dryWall(p, [[-6.4, 1.6], [-3.6, 1.8], [-0.8, 1.7]], 0.8); grass(p, 0, 1.6, 6, 0.3, 24, 0.7, DRY);
}


/** Aufbruch aus dem Tal des Ringló: Speere und Schilde vor dem Haus, ein Packpferd, eine Frau reicht den Mantel. */
function ringloMen(p) {
  worn(p, 0, 0.5, 5.8, 1.1, T.EARTH); cottage(p, -3.2, -0.3, 4.6, 2.3, { door: 0.12, wins: [-0.26], rh: 1.7 });
  spears(p, 0.6, 0, 0.85, 5); for (const [x, t] of [[-0.3, T.ROOF_BD], [1.5, T.WHITE_D]]) shield(p, x, 0.3, 0.55, t, { boss: T.STONE_L, rim: T.STONE });
  shadow(p, 4.5, 0.2, 2); steed(p, 4.4, 0.2, 0.88, 1, T.BARK, {}); sack(p, 4.1, -2.35, 0.7); pack(p, 4.9, -2.4, 0.55);
  folk(p, -1.6, 1, 0.95, T.STONE, { helm: T.STONE_L }); folk(p, -2.8, 1.1, 0.9, T.ROOF_RD, { hair: T.BARK_D }); folk(p, 2.4, 1.2, 0.98, T.LEAF_D, { helm: T.STONE_L, spear: 5.2 });
  bedroll(p, 0.6, 1.3, 0.65, T.STONE); jug(p, -4.2, 1.1, 0.55); grass(p, 0, 1.6, 5.8, 0.3, 24, 0.7, GREEN);
}

const B = "Der Herr der Ringe, Buch ";
export const DETAILS = [
  {
    id: "gondor-nah-winterlager", x: 3900, y: 1692, stage: 4, scale: 0.52, up: 4.6, down: 2, half: 7,
    name_de: "Leeres Lager im Ostemnet", name_en: "Empty Camp in the Eastemnet",
    text_de: "Die Hirten der Mark lebten hier in Zelten, selbst im Winter. Nun sind sie mit ihren Herden über den Fluss nach Westen gezogen. Die Asche ist kalt, das Gatter liegt im Gras.",
    text_en: "The herdsmen of the Mark lived here in tents, even in winter. Now they have gone west over the river with their herds. The ashes are cold, the gate lies in the grass.",
    canon: "buch", source: `${B}III, Kapitel 2`, draw: herders,
  },
  {
    id: "gondor-nah-freca", x: 3314, y: 1747, stage: 4, scale: 0.55, up: 5.4, down: 1.8, half: 6.8, clear: true,
    name_de: "Frecas Hausgrund", name_en: "Freca's Garth",
    text_de: "Freca besaß Land zu beiden Seiten des Adorn und hielt sich für mächtig genug, von König Helm die Tochter für seinen Sohn Wulf zu fordern. Helm antwortete mit der Faust. Von der Halle blieben Pfosten.",
    text_en: "Freca held land on both sides of the Adorn and thought himself great enough to demand King Helm's daughter for his son Wulf. Helm answered with his fist. Of the hall only posts remain.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A II; die Reste der Halle sind ergänzt", draw: frecasHall,
  },
  {
    id: "gondor-nah-mering", x: 3860, y: 1763, stage: 5, scale: 0.55, up: 5.2, down: 1.4, half: 4.2, clear: true,
    name_de: "Der Stein am Grenzbach", name_en: "The Stone by the Boundary Stream",
    text_de: "Glanhír nennt man den Bach in Gondor, Mering in der Mark. Beides heißt Grenze. Seit Cirion das Land im Westen an Eorl gab, trennt der Bach die beiden Reiche.",
    text_en: "In Gondor the stream is called Glanhír, in the Mark the Mering. Both mean boundary. Since Cirion gave the land to the west to Eorl it has parted the two realms.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Cirion und Eorl; der Stein ist ergänzt", draw: meringStone,
  },
  {
    id: "gondor-nah-schwarzgrund", x: 3626, y: 1829, stage: 5, scale: 0.52, up: 5.4, down: 1.6, half: 6.6, clear: true, days: [168, 171],
    name_de: "Kein Licht im Schwarzgrundtal", name_en: "No Light in Blackroot Vale",
    text_de: "Am Abend, als Aragorn mit den Toten durch das Tal ritt, löschten die Leute die Lichter und schlossen die Türen. Wer noch draußen war, lief schreiend über die Felder. Weit unten läuteten Glocken.",
    text_en: "On the evening Aragorn rode through the vale with the Dead, folk put out their lights and shut their doors. Those still outside ran crying over the fields. Far below, bells were ringing.",
    canon: "buch", source: `${B}V, Kapitel 2`, draw: shutHouse,
  },
  {
    id: "gondor-nah-linhir-flucht", x: 3871, y: 2036, stage: 5, scale: 0.52, up: 2.8, down: 2, half: 6.6, clear: true, days: [171, 176],
    name_de: "Am Gilrain", name_en: "By the Gilrain",
    text_de: "Männer aus Lamedon hielten die Furten gegen Umbar und Harad. Als die Toten kamen, ließen Freund und Feind die Waffen fallen und flohen. Nur Angbor, der Herr von Lamedon, blieb stehen.",
    text_en: "Men of Lamedon held the fords against Umbar and Harad. When the Dead came, friend and foe alike threw down their weapons and fled. Only Angbor, lord of Lamedon, stood his ground.",
    canon: "buch", source: `${B}V, Kapitel 9`, draw: flight,
  },
  {
    id: "gondor-nah-steinkarren", x: 4087, y: 1838, stage: 5, scale: 0.55, up: 4, down: 2, half: 7.8, clear: true,
    name_de: "Die vergessene Karrenstraße", name_en: "The Forgotten Wain-road",
    text_de: "Hier fuhren einst die Steinwagen von den Brüchen zur Stadt. Gondor hat den Weg vergessen, der Wald nicht. Ghân-buri-Ghân führte die Reiter der Mark auf ihm am Feind vorbei.",
    text_en: "Here the stone-wains once rolled from the quarries to the City. Gondor forgot the road, the forest did not. By it Ghân-buri-Ghân led the Riders of the Mark past the enemy.",
    canon: "buch", source: `${B}V, Kapitel 5`, draw: stonewain,
  },
  {
    id: "gondor-nah-hirgon", x: 4080, y: 1814, stage: 5, scale: 0.52, up: 4.6, down: 2, half: 7.6, clear: true, days: [171, 176],
    name_de: "Der Bote mit dem roten Pfeil", name_en: "The Errand-rider",
    text_de: "Hirgon brachte die Zusage der Mark nicht mehr heim. Vor der Außenmauer stieß er auf den Feind, wandte sich nach Westen und fiel. So wusste Denethor nicht, dass Rohan schon ritt.",
    text_en: "Hirgon never brought home the promise of the Mark. Before the outer wall he met the enemy, turned back west and fell. And so Denethor did not know that Rohan was already riding.",
    canon: "buch", source: `${B}V, Kapitel 5`, draw: redArrow,
  },
  {
    id: "gondor-nah-emyn-arnen", x: 4150, y: 1923, stage: 4, scale: 0.52, up: 5.6, down: 2.2, half: 7, clear: true,
    name_de: "Der alte Sitz in Emyn Arnen", name_en: "The Old Seat in Emyn Arnen",
    text_de: "Aus diesen Hügeln stammte Húrin, von dem die Truchsesse sich herleiten. Seit Ithilien leer steht, wohnt hier niemand. Nach dem Krieg ziehen Faramir und Éowyn in diese Hügel.",
    text_en: "From these hills came Húrin, from whom the Stewards trace their line. Since Ithilien was deserted no one has lived here. After the war Faramir and Éowyn will make their home among these hills.",
    canon: "buch", source: `Der Herr der Ringe, Anhang A I und Buch VI, Kapitel 5; die Ruine ist ergänzt`, draw: stewardsHouse,
  },
  {
    id: "gondor-nah-haradstrasse", x: 4118, y: 2080, stage: 4, scale: 0.55, up: 4, down: 2, half: 7.8, clear: true, days: [164, 185],
    name_de: "Spuren aus dem Süden", name_en: "Tracks out of the South",
    text_de: "Tritte, groß wie Wagenräder, führen nach Norden. Den Wegstein hat jemand mit einem roten Auge beschmiert. Harad hat dem Dunklen Turm sein Wort gegeben und hält es.",
    text_en: "Footprints broad as cartwheels lead north. Someone has daubed a red eye on the waystone. Harad has given its word to the Dark Tower, and keeps it.",
    canon: "frei", source: "Frei ergänzt (belegt: Mûmak und Südländer auf dem Marsch in Buch IV, Kapitel 4; erfunden: Spuren und Wegstein)", draw: southRoad,
  },
  {
    id: "gondor-nah-herolde", x: 4038, y: 1792, stage: 5, scale: 0.55, up: 5.4, down: 1.6, half: 7.6, clear: "all", off_mountain: true, days: [220, 100000],
    name_de: "Der Wald gehört Ghân-buri-Ghân", name_en: "The Forest is Ghân-buri-Ghân's",
    text_de: "Im Sommer nach dem Krieg ließ König Elessar hier ausrufen, dass der Drúadan-Wald für immer Ghân und seinem Volk gehört. Aus den Bäumen antworteten nur die Trommeln.",
    text_en: "In the summer after the war King Elessar had it proclaimed here that the Drúadan Forest belongs to Ghân and his people for ever. From the trees only the drums made answer.",
    canon: "buch", source: `${B}VI, Kapitel 6; im Buch erst im Juli, hier am Ende der Zeitleiste`, draw: heralds,
  },
  {
    id: "gondor-nah-heuernte", x: 3388, y: 2000, stage: 4, scale: 0.52, up: 6.4, down: 2.2, half: 7.4, clear: true, days: [158, 185],
    name_de: "Die Männer sind fort", name_en: "The Men are Gone",
    text_de: "Jäger, Hirten und Männer aus kleinen Dörfern folgten Golasgil in die Stadt, viele ohne rechte Waffen. Wer blieb, füttert das Vieh, flickt das Dach und sieht nach Osten.",
    text_en: "Hunters, herdsmen and men of little villages followed Golasgil to the City, many without proper arms. Those who stayed feed the beasts, mend the roof and look to the east.",
    canon: "frei", source: "Frei ergänzt (belegt: das Aufgebot aus Anfalas in Buch V, Kapitel 1; erfunden: der Hof)", draw: emptyVillage,
  },
  {
    id: "gondor-nah-ringlo", x: 3808, y: 1899, stage: 5, scale: 0.52, up: 6, down: 2, half: 8.2, clear: true, days: [160, 168],
    name_de: "Aufbruch aus dem Ringló-Tal", name_en: "Setting Out from Ringló Vale",
    text_de: "Dervorin, der Sohn des Herrn vom Ringló-Tal, führt dreihundert Mann zu Fuß nach Minas Tirith. In den Höfen werden Schilde geflickt und Mäntel gereicht.",
    text_en: "Dervorin, son of the lord of Ringló Vale, leads three hundred men on foot to Minas Tirith. In the farmsteads shields are mended and cloaks handed over.",
    canon: "buch", source: `${B}V, Kapitel 1`, draw: ringloMen,
  },
];
