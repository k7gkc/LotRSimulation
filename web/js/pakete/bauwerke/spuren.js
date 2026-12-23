/** Entdeckungen am Weg des Krieges: was er liegen ließ, vor dem Schwarzen Tor, in Gorgoroth und in Harad. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, rubble, shape, soil, tufts } from "../../hires_kit.js";
import { between, jars } from "../../areas/mordor/bau.js";
import { halfling, orc, placed, prints, southron, tube, turned } from "../../areas/mordor/wesen.js";

const THIN = fx({ a: 0.55 }), STAIN = fx({ soft: true, a: 0.6 }), WORN = fx({ a: 0.8 }), WET = fx({ a: 0.6 });

/** Schutthaufen: flach, kantig und ungleich, wie abgekippt. */
function dump(p, x, y, w, h, m) {
  const foot = fx({ foot: { y: y + 0.7, len: h * 0.4 } }), j = () => (p.rng() - 0.5) * 0.12, peak = between(p, -0.16, 0.08);
  const at = (pts) => pts.map(([a, b]) => [x + a * w, y - b * h]);
  const left = [[-0.5, 0], [-0.4 + j() * 0.5, 0.3 + j()], [-0.27, 0.46 + j()], [-0.2 + j() * 0.4, 0.8 + j()], [peak, 1]], right = [[peak + 0.13, 0.9], [0.24, 0.66 + j()], [0.32 + j() * 0.4, 0.34 + j()], [0.5, 0.02]], low = [[0.2, -0.7 / h], [-0.24, -0.7 / h]];
  p.group(); p.add(0, T.INK, at([...left, ...right, ...low]).map(([a, b]) => [a + Math.sign(a - x) * 0.2, b - 0.18]), foot); p.add(1, m.l, at([...left, ...right, ...low]), foot);
  p.add(2, m.d, at([[peak, 1], ...right, low[0], [0.02, -0.4 / h], [0.12, 0.3], [0, 0.6]]), foot); p.add(3, m.hi, at([left[2], left[3], [peak, 1], [peak - 0.02, 0.7], [-0.16, 0.34]]), foot);
}

/** Abraumhalden vor dem Tor: Von Osten führt ein Karrenweg hinauf, nach Westen wird über die Kante gekippt. */
export function slagMounds(p) {
  const GREY = { l: T.ASH, d: T.MORD_M, hi: T.STONE }, RUST = { l: T.BARK, d: T.BARK_D, hi: T.EARTH }, DARK = { l: T.MORD_M, d: T.MORD_D, hi: T.ASH };
  p.group(); p.add(0, T.ASH, chaikin(blob(0, 1, 19, 4.6, 18, p.rng, 0.2), 1), STAIN);
  for (const [x, y, w, h, m] of [[-15, -3.4, 7, 2.6, DARK], [-9.4, -4.2, 6, 2.2, RUST], [13.6, -4.6, 8, 2.8, DARK]]) dump(p, x, y, w, h, m);
  // Große Halde: oben eben gefahren, rechts die lange Auffahrt, links die Kippkante
  const foot = fx({ foot: { y: 2.4, len: 3 } }), seam = fx({ a: 0.42, foot: { y: 2, len: 6 } });
  const crest = [[-6.4, -9.6], [-3.4, -10], [-0.6, -9.5], [2.2, -9.7], [4.4, -8.2], [8.4, -5.8], [12.4, -2.8], [16.6, 0.4]], face = [[-13.4, 1.4], [-11.2, -0.4], [-9.8, -2.8], [-8.4, -5], [-7.6, -7.6]], base = [[17.4, 1.4], [11, 2.3], [2, 2.5], [-7, 2.3]];
  p.group(); p.add(0, T.INK, [...face, ...crest, ...base].map(([a, b]) => [a + (b > -9 ? Math.sign(a) * 0.24 : 0), b - 0.28]), foot); p.add(1, T.ASH, [...face, ...crest, ...base], foot);
  p.add(2, T.MORD_M, [[-0.6, -9.5], [2.2, -9.7], [4.4, -8.2], [8.4, -5.8], [12.4, -2.8], [16.6, 0.4], [17.4, 1.4], [11, 2.3], [5, 2.4], [3.4, -1], [1, -4.2]], foot);
  p.add(3, T.STONE, [[-13, 1.3], [-11, -0.3], [-9.6, -2.8], [-8.2, -5], [-7.4, -7.6], [-6.3, -9.4], [-5.2, -9.2], [-6, -6.4], [-7.6, -3], [-9.4, 0.4]], foot);
  for (const [t, a, b] of [[T.BARK, [-4.6, -9.6], [-5.8, 1.6]], [T.MORD_D, [-2.6, -9.6], [-1.6, 2]], [T.EARTH, [-0.8, -9.2], [0.8, 0.6]]]) { const w = between(p, 0.9, 1.5), n = [lerp(a[0], b[0], 0.45) + 0.5, lerp(a[1], b[1], 0.45)]; p.add(3, t, chaikin([[a[0] - 0.3, a[1]], [a[0] + 0.4, a[1]], [n[0] + w * 0.4, n[1]], [b[0] + w * 1.3, b[1]], [b[0] - w, b[1]], [n[0] - w * 0.6, n[1]]], 1), seam); } // jede Fuhre eine andere Erde
  for (const c of [[[5.4, -7.2], [5, -4], [6.4, -0.6]], [[9.4, -4.8], [8.8, -2.6], [10.2, 0.4]], [[2.4, -9], [2.8, -6.4], [2, -4]]]) line(p, 4, T.INK, c, 0.18, 0.34, THIN);
  line(p, 5, T.EARTH, chaikin([[-5.6, -9.5], [2, -9.4], [5, -7.6], [9, -5.1], [13, -2.2], [17, 0.7]], 1, false), 0.7, 1.1, WORN); // Fahrspur
  // Kippbühne an der Kante, darauf der Karren, die Ladung rutscht noch
  p.group(); for (const [a, b] of [[[-7.8, -9.4], [-6.6, -6.2]], [[-6.2, -9.4], [-6.4, -7]]]) line(p, 0, T.BARK_D, [a, b], 0.4); shape(p, 1, T.BARK, [[-9, -9.9], [-3.6, -10.2], [-3.6, -9.6], [-9, -9.3]], 0.18);
  shape(p, 2, T.BARK, [[-8.8, -10.6], [-7.8, -12.9], [-4.9, -11.9], [-5.6, -9.9]], 0.22); p.add(4, T.BARK_D, [[-7.4, -10.2], [-6.6, -12.3], [-4.9, -11.9], [-5.6, -9.9]]); shape(p, 5, T.BARK_L, oval(-6, -10.7, 0.95, 0.95, 13), 0.18); p.add(7, T.BARK_D, oval(-6, -10.7, 0.3, 0.3, 8)); line(p, 2, T.BARK_D, [[-5, -11.2], [-2.6, -12.4]], 0.3, 0.2);
  for (let i = 0; i < 16; i++) { const f = p.rng(); p.add(4, i % 3 ? T.ASH : T.LAVA, blob(lerp(-9, -11.4, f) + between(p, -0.6, 0.6), lerp(-9.8, 0, f), between(p, 0.24, 0.5), 0.3, 5, p.rng, 0.2)); }
  orc(p, -2.2, -9.6, 0.24, -1, { coat: T.BARK_D }); orc(p, 9.8, -4.4, 0.24, -1, { coat: T.ROCK_D });
  // Kleine Haufen in Reihen davor, wie Gräber
  for (const [x, y, w, h, m] of [[-15.4, 2, 5.6, 2, GREY], [14.6, 3, 6, 2, RUST], [-9.6, 3.4, 5.4, 2.2, RUST], [8.6, 3.8, 6, 2.4, DARK], [-3.4, 4.4, 6, 2.2, DARK], [2.8, 4.6, 5, 1.8, GREY]]) dump(p, x, y, w, h, m);
  p.group(); for (const [x, y, r] of [[-6.2, 4.8, 1.8], [12, 4.6, 1.5]]) p.add(0, T.LEAF_Y, blob(x, y, r, r * 0.26, 10, p.rng, 0.2), THIN); // Schwefel
  rubble(p, 0, 5.2, 6, 7, { l: T.ASH, d: T.MORD_M });
}

/** Abgeworfener Kriegsturm in der Schneise eines Mûmak, obenauf ein Bogenschütze aus Harad. */
export function trailArcher(p) {
  // Schneise mit Trittgruben, sie zieht von links vorn nach rechts hinten
  const way = chaikin([[-18, 5], [-10, 3.8], [-2, 3.2], [6, 0.4], [12, -2.6], [18, -4.4]], 2, false);
  p.group(); line(p, 0, T.EARTH, way, 6, 3.4, fx({ soft: true, a: 0.9 }));
  way.forEach(([x, y], i) => { if (i % 2) return; const s = i % 4 ? 1 : -1, r = lerp(1.35, 0.8, i / way.length); p.add(1, T.BARK, oval(x, y + s * r * 0.95, r, r * 0.5, 12), THIN); p.add(2, T.BARK_D, oval(x + 0.1, y + s * r * 0.95 - 0.12, r * 0.74, r * 0.32, 11), THIN); });
  // Umgerissene Bäume: der Stumpf steht noch, der Stamm liegt von der Schneise weg
  for (const [x, y, d] of [[-10.4, 0.6, -1], [11.2, -4.8, 1]]) {
    const at = placed(x, y, 1, d);
    p.group(); p.add(0, T.SHADOW, oval(x + d * 4, y + 0.7, 4.6, 0.6, 12), THIN);
    for (const [a, b, r] of [[6, -0.2, 1.7], [7.4, 0.3, 1.5], [6.8, -1, 1.3]]) shape(p, 1, T.LEAF_D, at(blob(a, b, r, r * 0.66, 9, p.rng, 0.24)), 0.18); p.add(3, T.LEAF_M, at(blob(6.2, -0.9, 1.3, 0.5, 9, p.rng, 0.24)));
    shape(p, 3, T.BARK, at(tube([[1.2, 0.1, 0.95], [3.6, 0, 0.8], [6.2, -0.1, 0.4]], 0)), 0.18); p.add(5, T.BARK_L, at([[1.2, -0.3], [6, -0.3], [3.6, 0]])); p.add(5, T.BARK_L, at([[1.2, -0.4], [0.5, -0.2], [1, 0], [0.4, 0.3], [1.2, 0.6]])); line(p, 2, T.BARK, at([[4.2, -0.2], [5, -1.7]]), 0.3, 0.1);
    p.group(); shape(p, 0, T.BARK, at([[-1, 0.5], [-0.7, -1.4], [-0.35, -1], [-0.1, -2.1], [0.2, -1.2], [0.5, -1.5], [0.6, -0.2], [1, 0.5]]), 0.2); p.add(2, T.BARK_L, at([[-0.6, -1.2], [-0.35, -0.9], [-0.1, -1.9], [0.1, -1.1], [-0.2, 0.2]]));
  }
  // Kriegsturm: zwei Stockwerke aus Balken, zur Seite gesackt, die Traggurte liegen lose
  p.group(); p.add(0, T.SHADOW, oval(1.6, 1.6, 8, 1.2, 16), THIN);
  turned(p, 0, 1.6, -0.2, 1, (q) => {
    q.group(); q.add(0, T.TOWER_D, rect(-4.6, -5.4, 4.4, -0.4)); // dunkles Inneres
    for (const x of [-4.6, -1.6, 1.4, 4.4]) shape(q, 1, T.BARK, rect(x - 0.32, -6, x + 0.32, 0.2), 0.18);
    shape(q, 3, T.ROOF_R, [[-5, -3.4], [4.8, -3.4], [4.7, -0.5], [3.4, -1.2], [2.6, 0.1], [1.2, -0.8], [-0.2, 0.3], [-1.6, -0.7], [-3, 0.1], [-4.2, -0.9], [-5, -0.2]], 0.24); q.add(5, T.ROOF_RD, [[1.8, -3.4], [4.8, -3.4], [4.7, -0.5], [3.4, -1.2], [2.6, 0.1], [2, -0.4]]);
    for (let i = 0; i < 6; i++) q.add(6, T.GOLD, [[-4.5 + i * 1.6, -1.6], [-3.7 + i * 1.6, -2.9], [-2.9 + i * 1.6, -1.6]]);
    shape(q, 6, T.BARK_L, rect(-5.4, -6.4, 5.2, -5.4), 0.22); line(q, 8, T.BARK, [[-5.2, -5.6], [5, -5.6]], 0.2);
    for (const x of [-3.4, -0.4, 2.6]) shape(q, 4, T.BARK, rect(x - 0.28, -10, x + 0.28, -6.2), 0.16); line(q, 4, T.BARK_D, [[-3.4, -6.6], [-0.4, -9.4]], 0.26);
    shape(q, 6, T.BARK_L, [[-4, -10.6], [3.2, -10.6], [3.2, -9.8], [0.6, -9.9], [0.2, -9.5], [-0.4, -9.9], [-4, -9.8]], 0.2);
    for (const [x, t] of [[-3.8, T.GOLD_D], [-1.2, T.ROOF_RD]]) { shape(q, 7, t, oval(x + 0.6, -7.6, 0.95, 1.15, 13), 0.18); q.add(9, T.TOWER_D, oval(x + 0.6, -7.6, 0.3, 0.36, 8)); } // Rundschilde an der Brüstung
    line(q, 7, T.BARK_D, [[3.2, -10.2], [6, -8.2], [6.6, -5]], 0.2, 0.12);
  });
  // Gerissener Gurt vorn
  p.group();
  line(p, 0, T.BARK_D, chaikin([[-5, 2.4], [-7.4, 4.4], [-5.6, 5.8], [-2.6, 5]], 2, false), 0.42, 0.3); shape(p, 1, T.GOLD_D, oval(-2.2, 4.9, 0.55, 0.42, 9), 0.14);
  // Schütze auf der Plattform, Bogen gespannt nach Norden
  const sx = -2.8, sy = -7.9, k = 0.34; southron(p, sx, sy, k, -1, { robe: T.ROOF_BD, scarf: T.SAND, pose: "reach" });
  const at = placed(sx, sy, k, -1); p.group(); line(p, 0, T.INK, at(chaikin([[2.4, -2.2], [4.7, -4.4], [5, -7.4], [4.4, -10.6], [2, -13.2]], 2, false)), 0.38, 0.3); line(p, 1, T.BARK_L, at(chaikin([[2.4, -2.2], [4.7, -4.4], [5, -7.4], [4.4, -10.6], [2, -13.2]], 2, false)), 0.22, 0.18); line(p, 1, T.WHITE_D, at([[2.4, -2.2], [0.6, -7.6], [2, -13.2]]), 0.07); line(p, 2, T.INK, at([[0.4, -7.7], [7.4, -7.3]]), 0.12); p.add(2, T.STONE_L, at([[7, -8], [8.4, -7.2], [7, -6.7]]));
  p.group(); shape(p, 0, T.BARK, at([[-2, -4.4], [-3.4, -8.6], [-2.2, -9.2], [-1, -5]]), 0.12); for (const d of [0, 0.5, 1]) line(p, 1, T.WHITE_D, at([[-3.2 + d, -8.8], [-3.7 + d, -10.4]]), 0.12); // Köcher
  tufts(p, 0, 6, 15, 1, T.HILL_D);
}

/** Fischgerippe: Kopf links, Schwanz rechts. l: Länge */
function fish(p, x, y, l, a) {
  turned(p, x, y, a, l / 10, (q) => {
    const w = 0.28;
    q.group(); line(q, 0, T.INK, [[-3.4, 0], [0, -0.2], [4, 0.1]], w * 2.6, w * 2); line(q, 1, T.WHITE, [[-3.4, 0], [0, -0.2], [4, 0.1]], w * 1.5, w * 0.9);
    for (let i = 0; i < 6; i++) { const u = -2.4 + i * 1, h = 2 - Math.abs(i - 1.4) * 0.34; for (const s of [-1, 1]) { const c = [[u, -0.1], [u + 0.5, s * h * 0.6], [u + 1.1, s * h]]; line(q, 0, T.INK, c, w * 2.1, w * 1.1); line(q, 1, T.WHITE, c, w * 1.1, w * 0.4); } }
    shape(q, 2, T.WHITE, [[-3.2, -1.1], [-4.6, -1], [-6.3, -0.1], [-5, 0.3], [-5.8, 0.8], [-4.4, 1.1], [-3.2, 0.9], [-3.6, 0]], w); q.add(4, T.INK, [[-4.9, -0.6], [-4.2, -0.7], [-3.9, -0.2], [-4.3, -0.05]]); line(q, 4, T.HATCH, [[-3.7, -0.9], [-4, 0], [-3.7, 0.8]], 0.2);
    shape(q, 2, T.WHITE_D, [[3.8, -0.2], [6, -1.7], [5.3, 0], [6.1, 1.6], [3.8, 0.4]], w * 0.9);
  });
}
/** Gollums Mahlzeit: drei Gerippe, der Größe nach auf einem flachen Stein, nasse Abdrücke führen zum Sumpf. */
export function fishBones(p) {
  soil(p, 0, 1, 9, 3.2, T.BARK);
  // Schilf dahinter
  p.group(); for (const [x, h, t] of [[-7.6, 6, -0.7], [-6.7, 7, 0.2], [-5.9, 5, 0.9], [6.9, 5.6, 0.7], [7.7, 6.4, -0.2]]) { line(p, 0, T.PINE_D, [[x, 0.4], [x + t * 0.4, -h * 0.5], [x + t, -h + 0.5]], 0.3, 0.12); if (h > 5.5) p.add(1, T.BARK, tube([[x + t * 0.8, -h + 1.5, 0.5], [x + t, -h + 0.1, 0.42]], 0)); }
  // Stein mit zwei Stufen
  p.group(); p.add(0, T.SHADOW, oval(0.6, 2.4, 6.8, 0.9, 14), THIN);
  const top = [[-5.8, -1.2], [-3.6, -3.4], [0.6, -4], [4.6, -3.2], [6, -1.2], [4.4, 0.6], [0.2, 1.1], [-4, 0.7]];
  shape(p, 1, T.ROCK_D, [[-5.8, -1.2], [-4, 0.7], [0.2, 1.1], [4.4, 0.6], [6, -1.2], [5.8, 0.9], [4.2, 2.4], [0, 2.9], [-4.2, 2.4], [-5.9, 0.7]], 0.24); shape(p, 2, T.STONE, top, 0.22); p.add(4, T.STONE_L, [[-5.4, -1.2], [-3.4, -3.1], [0.4, -3.7], [1.6, -3.5], [-2, -2.8], [-4, -1]]); p.add(4, T.MOSS, blob(4.7, -1.7, 0.9, 0.7, 9, p.rng, 0.25));
  p.add(3, T.HATCH, blob(1, -0.8, 3.4, 1.4, 12, p.rng, 0.2)); // nass
  fish(p, -0.4, -2.5, 6.4, -0.05); fish(p, 0.6, -1, 4.6, 0.04); fish(p, 1.4, 0.15, 3.1, -0.04);
  // Lange Finger, breite Zehen: Abdrücke zurück ins Wasser
  for (const [x, y, k, a] of [[-4, 3.7, 1, 3.3], [-6, 3, 0.95, 2.9], [-7.9, 3.9, 0.9, 3.2], [6.9, 3, 0.8, 0.2]]) turned(p, x, y, a, k, (q) => {
    q.group(); q.add(0, T.INK, chaikin([[-1.1, -0.2], [-0.4, -0.42], [0.4, -0.5], [0.5, 0.5], [-0.4, 0.4], [-1.1, 0.2]], 1), WET); // Ballen und Ferse, davor lange Zehen
    for (const [v, l] of [[-0.42, 0.8], [-0.14, 1.05], [0.14, 1], [0.42, 0.75]]) q.add(0, T.INK, tube([[0.55, v, 0.2], [0.55 + l, v * 1.6, 0.24]], 0), WET);
  });
  tufts(p, 0, 3.4, 8, 0.8, T.PINE_D);
}

/** Letzte Rast: zwei aneinander gelehnte Schollen, darunter der Schlafende und der Wachende. */
export function lastRest(p) {
  p.group(); p.add(0, T.ASH, chaikin(blob(0, 1, 9.4, 2.6, 16, p.rng, 0.16), 1), STAIN);
  // Zwei Schollen, die eine lehnt an der anderen: darunter ist es windstill
  p.group(); p.add(0, T.SHADOW, oval(3, 1.6, 8, 0.8, 13), THIN);
  shape(p, 1, T.ROCK_D, [[3.4, 1.6], [3, -2.4], [4.4, -5.8], [6.6, -6.6], [8.6, -4.2], [9.8, 1.4], [7, 2]], 0.32); p.add(3, T.STONE, [[3.5, 0.6], [3.2, -2.4], [4.5, -5.6], [6.4, -6.4], [5.6, -3.4], [5.4, 0.8]]); p.add(3, T.MORD_D, [[7.4, -5.4], [8.6, -4.2], [9.8, 1.4], [7.6, 1.8]]);
  p.add(4, T.INK, [[-6, 0.2], [-4.6, -3], [4, -4.6], [3.6, 1]], fx({ soft: true, a: 0.4 })); // Schatten unter der Scholle
  shape(p, 5, T.STONE, [[-8.4, -2.6], [-7.6, -4.4], [-3, -6.4], [1.6, -8.4], [5.6, -9], [7.4, -7.4], [6.2, -5.8], [2, -5], [-2.6, -3.4], [-6, -1.8]], 0.32); p.add(7, T.ROCK_D, [[-8.2, -2.7], [-3, -4.8], [2, -6.6], [7.2, -7.3], [6.2, -5.8], [2, -5], [-2.6, -3.4], [-6, -1.9]]); for (const c of [[[-3.4, -6], [-2.6, -4.8], [-3, -3.6]], [[2.8, -8.4], [3.2, -7], [2.6, -5.4]]]) line(p, 8, T.INK, c, 0.2, 0.08);
  line(p, 8, T.LAVA, [[-7.5, -4.4], [-3, -6.4], [1.6, -8.4], [5.5, -9]], 0.18, 0.08, fx({ a: 0.75 })); // Widerschein des Berges
  halfling(p, -0.9, 1.5, 0.74, -1, { pose: "lie", cloak: T.STONE, hair: T.BARK_D });
  p.group(); shape(p, 0, T.PINE_D, chaikin([[-1.6, 1.3], [-1.3, 0.1], [0.2, -0.5], [1.7, 0.2], [2.2, 1.4], [0.2, 1.8]], 1), 0.16); p.add(2, T.SHADOW, [[-1.4, 1.3], [0.2, 0.9], [2.1, 1.2], [0.2, 1.7]]); // Sams Mantel über seinen Füßen
  halfling(p, -5.4, 1.2, 0.8, 1, { pose: "sit", cloak: T.THATCH_D, hair: T.THATCH });
  p.group(); shape(p, 0, T.BARK, chaikin([[-1.6, 3], [-1.1, 2.4], [0, 2.4], [0.4, 2.8], [1, 2.8], [1, 3.1], [0.4, 3.1], [0, 3.5], [-1.1, 3.5]], 1), 0.14); // leere Flasche, liegend
  shape(p, 0, T.LEAF_D, [[2.2, 2.9], [2.9, 2.55], [3.7, 2.8], [2.9, 3.15]], 0.1); // Blatt vom Wegbrot
  prints(p, [[-10, 3.4], [-7.6, 2.8], [-5.6, 2.2]], 0.8, 0.3, T.INK);
  rubble(p, 6.8, 2.2, 1.8, 5, { l: T.STONE, d: T.ROCK_D });
}

/** Holzspielzeug auf einer Lehmmauer: Ein Bein ist ein Zweig, der Stoßzahn mit Garn geflickt. */
export function carvedOliphaunt(p) {
  // Mauer, an der rechten Seite abgebröckelt
  p.group(); p.add(0, T.SHADOW, oval(1, 2.6, 9, 0.8, 14), THIN);
  shape(p, 1, T.SAND, [[-8.6, 2.6], [-8.4, -0.4], [-7.6, -1.4], [5.8, -1.4], [7, -0.6], [7.2, 0.6], [8.6, 1.2], [9, 2.6]], 0.28); p.add(3, T.SAND_D, [[-8.4, 0], [-3, 0.2], [2, 0], [6.8, 0.2], [7.2, 0.6], [8.6, 1.2], [9, 2.6], [-8.6, 2.6]]); for (const [x, y] of [[-6, 1.2], [-1.6, 1.4], [3, 1.1]]) line(p, 4, T.BARK, [[x, y], [x + 1.8, y]], 0.16, 0.08, THIN); line(p, 4, T.BARK, [[4.6, -1.2], [5, 0], [4.4, 1.2]], 0.2, 0.06);
  // Rumpf mit Schnitzkanten: große Flächen, kein Fell, kein Auge
  const b = -1; p.group(); p.add(0, T.SHADOW, oval(0.6, b + 0.1, 5, 0.42, 13), THIN);
  shape(p, 0, T.BARK_D, [[1.8, b - 3], [3, b - 3], [2.9, b], [1.7, b]], 0.2); line(p, 0, T.BARK_D, [[-2, b - 2.8], [-1.7, b]], 0.42); // hintere Beine
  p.group(); shape(p, 0, T.BARK, [[-3.8, b - 2.4], [-4.2, b - 5], [-3.2, b - 6.6], [-0.6, b - 7.1], [2, b - 6.7], [3.8, b - 5.2], [4.1, b - 2.6], [2.6, b - 2.2], [-1.6, b - 2.1]], 0.3);
  p.add(2, T.BARK_L, [[-3.9, b - 4.9], [-3.1, b - 6.4], [-0.6, b - 6.9], [1.9, b - 6.5], [1, b - 5.2], [-2, b - 4.9]]); p.add(2, T.BARK_D, [[-3.6, b - 2.5], [-1, b - 3.2], [2.6, b - 3.2], [4, b - 3.4], [4, b - 2.7], [2.6, b - 2.3], [-1.6, b - 2.2]]);
  for (const c of [[[-2.6, b - 4.4], [0, b - 4.6], [2.8, b - 4.2]], [[-2, b - 3.7], [1, b - 3.9]]]) line(p, 3, T.HATCH, c, 0.14, 0.05);
  shape(p, 3, T.BARK, [[-3.4, b - 2.8], [-1.9, b - 2.6], [-1.9, b], [-3.5, b]], 0.22); p.add(5, T.BARK_L, [[-3.3, b - 2.6], [-2.7, b - 2.6], [-2.8, b - 0.2], [-3.4, b - 0.2]]);
  line(p, 3, T.INK, [[3.2, b - 2.7], [3.7, b]], 0.56, 0.5); line(p, 4, T.BARK_L, [[3.2, b - 2.7], [3.7, b]], 0.32, 0.28); line(p, 4, T.BARK_L, [[3.45, b - 1.4], [4.2, b - 1.9]], 0.2, 0.1); // Bein aus einem Zweig
  line(p, 3, T.BARK_D, [[4, b - 5], [4.8, b - 3.6], [4.7, b - 2.6]], 0.26, 0.16); // Schwanz aus Schnur
  // Decke und Türmchen
  shape(p, 4, T.ROOF_R, [[-1.9, b - 7], [1.7, b - 6.9], [1.9, b - 4.3], [-1.8, b - 4.4]], 0.2); for (let i = 0; i < 3; i++) p.add(6, T.GOLD, [[-1.5 + i * 1.1, b - 4.8], [-1 + i * 1.1, b - 5.7], [-0.5 + i * 1.1, b - 4.8]]);
  shape(p, 6, T.THATCH_D, [[-1.5, b - 6.9], [-1.6, b - 8.7], [-0.9, b - 8.7], [-0.9, b - 8.2], [-0.3, b - 8.2], [-0.3, b - 8.7], [0.4, b - 8.7], [0.4, b - 8.2], [0.9, b - 8.2], [1, b - 8.7], [1.5, b - 8.7], [1.4, b - 6.9]], 0.2);
  // Kopf nach links, Rüssel gesenkt
  p.group(); shape(p, 0, T.BARK, [[-3.4, b - 7], [-5, b - 7.4], [-6.3, b - 6.4], [-7, b - 4.4], [-7.3, b - 2.2], [-8.2, b - 1], [-7.6, b - 0.4], [-6.3, b - 1.6], [-5.7, b - 3.7], [-4.4, b - 3.4], [-3.2, b - 4.4]], 0.28); p.add(2, T.BARK_L, [[-4.9, b - 7.1], [-6.1, b - 6.3], [-6.8, b - 4.4], [-7.1, b - 2.4], [-6.5, b - 2.5], [-6, b - 4.4], [-5.2, b - 5.8]]);
  shape(p, 3, T.BARK, [[-4.6, b - 6.6], [-3, b - 6.8], [-2.3, b - 5.4], [-2.9, b - 3.6], [-4, b - 4]], 0.22); p.add(5, T.BARK_D, [[-3.2, b - 6.2], [-2.6, b - 5.4], [-3, b - 4], [-3.7, b - 4.3]]);
  shape(p, 4, T.WHITE, tube([[-5.2, b - 3.9, 0.7], [-6.4, b - 2.6, 0.62], [-8.2, b - 2.6, 0.46], [-9.2, b - 3.8, 0.12]], 1), 0.18); for (const d of [0, 0.3, 0.6]) line(p, 6, T.ROOF_R, [[-6.9 - d, b - 3], [-6.8 - d, b - 2.1]], 0.2); line(p, 6, T.ROOF_R, chaikin([[-7.2, b - 2.2], [-7, b - 1.4], [-7.5, b - 0.8]], 1, false), 0.14); // rotes Garn
  jars(p, 6.2, 2.9, 3);
  // Kleine Fußspuren im Sand davor
  prints(p, [[9.4, 3.4], [5, 3.3], [0, 3.1], [-4, 3]], 1.1, 0.34, T.BARK);
}
