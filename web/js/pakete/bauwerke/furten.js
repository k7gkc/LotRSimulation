/**
 * Furten und Übergänge des Pakets Bauwerke. Das Wasser ist der Fluss der Karte: Hier stehen nur seine
 * Läufe (gemessen in Daten-Pixeln um den Ort), damit Kies, Trittsteine und Ufer an ihm entlang liegen.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, ROCK_OF, archRing, cliff, line, nature, oval, rect, rubble, shape, tufts } from "../../hires_kit.js";
import { between, hearth, palisade } from "../../areas/mordor/bau.js";
import { placed, steppeHorse, tube } from "../../areas/mordor/wesen.js";

const SCALE = 0.8; // Maßstab aller vier Orte, siehe index.js
const GRAVEL = fx({ soft: true, a: 0.55 }), WORN = fx({ a: 0.7 }), FOOT = fx({ a: 0.55 });
const run = (pts) => pts.map(([x, y]) => [x / SCALE, y / SCALE]);
const RIVER = {
  isen: run([[2.6, -13.9], [2.5, -11.3], [2, -9.3], [1.1, -7.9], [-1.1, -6.4], [-2, -4.9], [-1.9, -3.5], [-0.3, -1.9], [0.4, -0.1], [0.7, 2.2], [0.3, 4.1], [-1.3, 5.8], [-2.7, 6.3], [-3.9, 10.1]]),
  bruinen: run([[8.1, -8.1], [7.1, -4.8], [6.2, -3.3], [5.1, -2.3], [1.9, -1.4], [0.7, -0.7], [-0.4, 0.4], [-1.5, 2], [-2.5, 4], [-4.7, 7.2], [-8.9, 11.3]]),
  sarn: run([[5, -6], [1.2, -1.6], [-0.4, -0.3], [-2.3, 0.6], [-4.4, 1], [-10, 1]]),
  poros: run([[13, -3], [7.6, -0.6], [4, 0], [0.2, 0.1], [-2.5, 0.7], [-4.3, 1.7], [-5.6, 3.3], [-6.4, 3.8], [-13.4, 5.8]]),
};

/** Punkt am Lauf: f von 0 bis 1, off quer dazu (negativ = in Laufrichtung links). */
function beside(pts, f, off) {
  const t = f * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [lerp(a[0], b[0], t - i) + ((b[1] - a[1]) / l) * off, lerp(a[1], b[1], t - i) - ((b[0] - a[0]) / l) * off];
}
/** Kiesbänke zu beiden Seiten. Der Fluss dazwischen bleibt frei. */
function gravel(p, pts, f0, f1, wide, n, tone = T.STONE_L) {
  p.group();
  const N = 12, mid = (i) => Math.sin((i / N) * Math.PI);
  for (const s of [-1, 1]) {
    const inner = [], outer = [];
    for (let i = 0; i <= N; i++) { const f = lerp(f0, f1, i / N); inner.push(beside(pts, f, s * 0.75)); outer.push(beside(pts, f, s * (0.8 + wide * mid(i) * between(p, 0.75, 1.15)))); }
    p.add(0, tone, chaikin([...inner, ...outer.reverse()], 1), GRAVEL);
  }
  for (let i = 0; i < n; i++) { const [x, y] = beside(pts, lerp(f0, f1, p.rng()), (p.rng() < 0.5 ? -1 : 1) * between(p, 0.9, wide * 0.9)), r = between(p, 0.16, 0.42); p.add(1, i % 3 ? T.STONE : T.ROCK_D, blob(x, y, r, r * 0.62, 6, p.rng, 0.2)); }
}
/** Trittplatte: Oberseite hell, Kante nach vorn dunkel. */
function slab(p, x, y, rx, ry, h = 0.5, m = MAT.stone) {
  const top = blob(x, y, rx, ry, 8, p.rng, 0.14);
  p.group(); shape(p, 0, m.d, top.map(([a, b]) => [a, b + h]), 0.2); shape(p, 1, m.d, top, 0.16); p.add(3, m.l, top);
}
/** Findling mit Licht von links. */
function boulder(p, x, y, w, h, lean = 0) {
  p.group(); p.add(0, T.SHADOW, oval(x + w * 0.35, y, w * 0.75, h * 0.1 + 0.2, 12), FOOT);
  const at = (c) => c.map(([a, b]) => [x + (a + lean * b) * w, y - b * h]);
  const j = () => (p.rng() - 0.5) * 0.09, peak = -0.12 + j() * 2, ridge = 0.06 + j();
  const left = [[-0.52, 0], [-0.58 + j(), 0.3 + j()], [-0.44 + j(), 0.62 + j()], [peak, 1]], right = [[0.22 + j(), 0.9 + j()], [0.46 + j(), 0.52 + j()], [0.4, 0.34], [0.58, 0]], spine = [[ridge, 0.62], [ridge - 0.12, 0.34], [ridge + 0.04, 0]];
  shape(p, 1, T.STONE, at([...left, ...right]), 0.34); p.add(3, T.STONE_L, at([[-0.52, 0], ...left.slice(1), spine[0], [-0.26, 0.4], [-0.3, 0]])); p.add(3, T.ROCK_D, at([[0.22, 0.9], ...right.slice(1), ...spine.slice().reverse()]));
  line(p, 4, T.INK, at([[peak, 0.98], spine[0], spine[1]]), 0.14, 0.05); line(p, 4, T.HATCH, at([[-0.4, 0.5], [-0.24, 0.42], [-0.28, 0.2]]), 0.16, 0.05); p.add(4, T.MOSS, at([[peak, 1], [0.22, 0.9], [0.1, 0.84], [0, 0.9], [-0.1, 0.8]]));
}
/** Mensch in Mantel und Kapuze, von hinten oder der Seite, ohne Gesicht. Bei k = 0.25 etwa 2,8 hoch. */
function cloaked(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), sit = o.sit, tone = o.tone ?? T.PINE_D;
  p.group(); p.add(0, T.SHADOW, oval(x + 0.4, y, 3.2 * k, 0.7 * k, 10), FOOT);
  if (!sit) for (const l of [[[-0.9, -3, 1.4], [-1.2, 0, 1]], [[0.9, -3, 1.4], [1.4, 0, 1]]]) p.add(1, T.TOWER_D, at(tube(l, 0)));
  shape(p, 2, tone, at(chaikin(sit ? [[-3.4, 0], [-2.8, -3.6], [-1.8, -6], [-0.4, -7], [1.4, -6.2], [4.2, -3.4], [4.6, 0]] : [[-2.8, -1.4], [-2.1, -5.4], [-1.7, -8.2], [0, -9], [1.6, -8.2], [1.8, -5], [2.6, -1.6], [1, -2.2], [-0.8, -1.2]], 1)), 0.14); // Mantel
  p.add(4, T.SHADOW, at(sit ? [[1, 0], [0.4, -6.8], [1.4, -6.2], [4.2, -3.4], [4.6, 0]] : [[0.6, -1.8], [0.5, -8.6], [1.6, -8.2], [1.8, -5], [2.6, -1.6]]));
  const h = sit ? 2 : 0; shape(p, 5, tone, at(chaikin([[-1.3, -8.2 + h], [-1.2, -10.2 + h], [-0.2, -11.4 + h], [1, -10.8 + h], [1.5, -9.6 + h], [1.2, -8.3 + h]], 1)), 0.13); p.add(7, T.INK, at([[0.7, -8.6 + h], [0.6, -10.2 + h], [1.3, -9.8 + h], [1.2, -8.6 + h]])); // Kapuze
  if (o.bow) { shape(p, 7, tone, at(tube([[1, -7.6, 1.2], [2.4, -6.8, 0.9], [3.6, -7.2, 0.6]])), 0.1); line(p, 9, T.BARK_L, at(chaikin([[2.6, -1.4], [4.4, -4.6], [4.4, -9.2], [2.8, -12.6]], 2, false)), 0.24, 0.2); line(p, 9, T.STONE_L, at([[2.6, -1.4], [2.8, -12.6]]), 0.07); }
}

/** Furten des Isen: halbrunde Schanze der Rohirrim am Westufer, schon einmal überrannt. Am Ostufer die Warte mit dem Banner. */
export function fordsOfIsen(p) {
  const R = RIVER.isen;
  gravel(p, R, 0.3, 0.95, 4.4, 46);
  // Schanze: hinten sieht man die Innenseite, vorn die Böschung, die ohne Kante ins Gras ausläuft
  const crest = (pts, h) => pts.map(([x, y], i) => [x, y - h + (i % 2 ? 0.25 : 0)]);
  const back = [[-3.6, -3.4], [-5.6, -4.8], [-8.6, -5.8], [-12, -5.6], [-15, -4.6], [-17, -2.8]], front = [[-16.4, 2], [-14.4, 3], [-11.4, 3.6], [-8, 3.4], [-5.6, 2.6]];
  palisade(p, crest(back, 0.8), 3, T.BARK_L, 0.85);
  p.group(); shape(p, 0, T.EARTH, [...crest(back, 1.1), [-17.6, -1.6], [-14.6, -3.4], [-11.8, -4.4], [-8.6, -4.6], [-5.8, -3.8], [-3.2, -2.4]], 0.2); p.add(2, T.BARK, [[-17.6, -1.6], [-14.6, -3.4], [-11.8, -4.4], [-8.6, -4.6], [-5.8, -3.8], [-3.2, -2.4], [-5.8, -4.3], [-8.6, -5.2], [-11.8, -5], [-14.8, -4]]);
  p.group(); p.add(0, T.EARTH, chaikin(oval(-10, -0.8, 6, 2.6, 12), 1), GRAVEL); p.add(1, T.ASH, oval(-7.4, -0.6, 1.1, 0.45, 9)); // zertretener Hof, altes Feuer
  shape(p, 1, T.THATCH_D, [[-13.4, -0.8], [-12.6, -3.2], [-9.8, -3.8], [-8.8, -1.4], [-10.4, -1.9], [-11.6, -0.8]], 0.22); p.add(3, T.BARK_D, [[-11, -3.5], [-9.8, -3.8], [-8.8, -1.4], [-10.4, -1.9]]); line(p, 3, T.BARK, [[-12.8, -0.2], [-10.4, -5]], 0.3);
  // Bresche im Westen: Pfähle nach innen gedrückt, die Erde ausgeschwemmt
  p.group(); p.add(0, T.EARTH, chaikin([[-19, 0.6], [-17.6, -1.4], [-14.6, -0.6], [-13, 0.8], [-15.4, 2]], 1), WORN); for (const [x, y, a, b] of [[-18.4, 0.6, 3.6, -1.4], [-17.6, 1.4, 3, -2.2], [-16.4, 0.2, 3.2, 0.5]]) shape(p, 1, T.BARK_L, tube([[x, y, 0.6], [x + a, y + b, 0.28]], 0), 0.14);
  p.group(); const foot = fx({ foot: { y: 6.6, len: 3 } });
  p.add(0, T.EARTH, [...crest(front, 1.5), [-4.4, 2.6], [-3.8, 4.4], [-6, 5.8], [-10.4, 6.6], [-15, 5.8], [-18, 3.8], [-17.2, 2]], foot); p.add(1, T.HILL_D, [[-17.2, 2.8], [-14.6, 3.2], [-11.4, 4], [-7.8, 3.7], [-4.2, 3], [-3.8, 4.4], [-6, 5.8], [-10.4, 6.6], [-15, 5.8], [-18, 3.8]], foot);
  line(p, 2, T.INK, crest(front, 1.5), 0.3, 0.2); for (const [x, y] of [[-15, 2.6], [-13, 3], [-10.6, 3.4], [-8, 3], [-6, 2.4]]) line(p, 2, T.HATCH, [[x, y], [x - 0.3, y + 1.4]], 0.24, 0.05);
  palisade(p, crest(front, 0.9).slice(1), 2.6, T.BARK, 0.95);
  // Trittsteine schräg durch das flache Wasser
  for (const [x, y, r] of [[-4, 0.7, 0.8], [-2.2, -0.2, 1.15], [-1.1, 0.8, 0.6], [-0.2, -0.9, 0.9], [2, -1.1, 1.2], [4, -2.4, 0.85], [5.3, -2, 0.6]]) slab(p, x, y, r, r * 0.5, 0.4, MAT.grey);
  // Ostufer: Warte auf vier Pfosten, Banner der Mark
  p.group(); for (const x of [6.4, 10.6]) line(p, 0, T.BARK_D, [[x + 0.8, -5.2], [x + 0.4, -10]], 0.42);
  for (const [a, b] of [[6, 6.4], [10, 9.8]]) shape(p, 1, T.BARK_L, tube([[a, -3.6, 0.62], [b, -9.6, 0.5]], 0), 0.2); line(p, 3, T.BARK, [[6.2, -4.6], [9.8, -8.4]], 0.34); line(p, 3, T.BARK, [[10, -4.6], [6.3, -8.4]], 0.34);
  shape(p, 4, T.BARK, [[5.2, -9], [11.6, -9.2], [11.6, -10], [5.2, -9.8]], 0.2); for (let i = 0; i < 6; i++) shape(p, 6, i % 2 ? T.BARK_L : T.BARK, rect(5.4 + i * 1.02, -11.5, 6.2 + i * 1.02, -9.8), 0.14);
  for (const x of [5.9, 10.9]) line(p, 6, T.BARK_D, [[x, -11], [x, -13.8]], 0.3); shape(p, 7, T.THATCH, [[4.6, -13.2], [7, -16], [10, -16], [12.2, -13.2]], 0.26); p.add(9, T.THATCH_D, [[8.8, -16], [10, -16], [12.2, -13.2], [9.4, -13.2]]);
  p.group(); line(p, 0, T.BARK_D, [[4, -2.4], [3.8, -13.6]], 0.34, 0.24); shape(p, 1, T.LEAF_D, [[3.9, -13.4], [1.8, -13], [-0.4, -13.6], [0.4, -11.9], [-0.6, -10.2], [1.8, -10], [3.9, -10.2]], 0.2);
  p.add(3, T.WHITE, [[0.35, -12.1], [0.75, -12.75], [1.15, -12.8], [1.5, -12.1], [2.5, -12.1], [3.3, -12.5], [3, -11.8], [3.2, -11.2], [3.55, -10.6], [3.2, -10.7], [2.7, -11.3], [1.7, -11.3], [1, -10.9], [0.5, -10.95], [1.1, -11.5], [1, -12.1], [0.6, -11.9]]); // Pferd
  // Was von früheren Kämpfen liegen blieb
  const shield = (x, y, t) => { p.group(); shape(p, 0, t, oval(x, y, 1, 0.66, 12), 0.2); p.add(2, T.GOLD_D, oval(x - 0.05, y - 0.06, 0.32, 0.22, 8)); line(p, 2, T.INK, [[x + 0.3, y - 0.5], [x + 0.6, y + 0.3]], 0.18, 0.05); };
  shield(-3.4, 3.6, T.LEAF_D); shield(4, 1.8, T.ROOF_RD);
  p.group(); for (const [x, y, a, b] of [[-4.6, 5, 0.9, -3.4], [3.2, 3.8, -0.8, -3]]) { line(p, 0, T.BARK_D, [[x, y], [x + a, y + b]], 0.26); line(p, 0, T.BARK_L, [[x + a + 1, y + 0.4], [x + a + 3, y + 0.1]], 0.24); }
  tufts(p, -10, 5, 7, 1); tufts(p, 7.6, -2.8, 4, 1);
}

/**
 * Bruinen-Furt: flache helle Platten im Fluss, dahinter das Steilufer mit der Wegleuchte der Elben.
 * An den Tagen 26 bis 29 liegt die Flut (eriador-bruinen-flut) nördlich von y = 2. Übergang, Kies und Wegstein liegen deshalb südlich davon.
 */
export function fordOfBruinen(p) {
  const R = RIVER.bruinen;
  gravel(p, R, 0.68, 0.98, 3.2, 34);
  // Steilufer: ein langer, gestufter Absatz, der nach Osten ins Gelände ausläuft
  cliff(p, [[6, 1.4], [7.4, -2.4], [9, -5], [12.4, -6.2], [16, -5.6], [19.6, -6.4], [23, -4.2], [25, -1], [27, 1.6]], 14.6, ROCK_OF.rock);
  p.group(); p.add(0, T.HILL_M, chaikin([[8.4, -4.6], [9.4, -5.8], [12.4, -6.8], [16, -6.2], [19.6, -7], [23, -4.8], [21, -4.8], [18.4, -5], [15, -4], [12, -4.6], [10, -3.6]], 1));
  cliff(p, [[4.2, 4], [5.2, 1.6], [7, 0], [8.4, 0.8], [9.4, 3.8]], 6.4, ROCK_OF.rock); cliff(p, [[11.4, 4.4], [12.2, 0.8], [14.6, -0.8], [18, 0], [21, 1.8], [23.4, 4.4]], 15.6, ROCK_OF.rock);
  // Weg: ausgetretene Erde, in einem Bogen durch den Einschnitt nach oben
  p.group(); const way = chaikin([[0.8, 5.5], [4.6, 5.5], [8, 4.8], [10, 2.8], [10.9, 0], [11.8, -2.8], [13.2, -5.2]], 2, false); line(p, 0, T.EARTH, way, 1.1, 0.5, WORN);
  for (const [x, y] of [[10.3, 2.3], [10.6, 1.1], [10.9, -0.1], [11.3, -1.4]]) line(p, 2, T.STONE, [[x - 0.45, y], [x + 0.45, y - 0.06]], 0.2); // Stufen
  for (const [x, y, r] of [[-5.9, 4.1, 0.9], [-4.4, 4.5, 1.05], [-2.6, 4.7, 1.15], [-0.8, 5.2, 1]]) slab(p, x, y, r, r * 0.42, 0.16, MAT.white);
  // Wegleuchte der Elben: ein schlanker Hals, der sich über den Weg neigt, unten Blätter aus Silber
  p.group(); const neck = [[15.6, -5, 0.95], [16, -8.4, 0.72], [15.4, -12, 0.56], [13.6, -14.2, 0.46], [11.8, -13.8, 0.36], [11.6, -12.8, 0.14]];
  shape(p, 0, T.WHITE, tube(neck, 2), 0.24); p.add(2, T.WHITE_D, tube(neck.slice(0, 5).map(([x, y, w]) => [x + w * 0.26, y + w * 0.1, w * 0.42]), 2));
  for (const [a, b, c, d] of [[15.5, -5, 13.6, -8], [15.8, -5, 17.8, -7.6]]) shape(p, 2, T.WHITE_D, tube([[a, b, 0.7], [(a + c) / 2 - 0.1, (b + d) / 2 + 0.4, 0.6], [c, d, 0.08]], 1), 0.18);
  shape(p, 2, T.WHITE_D, tube([[15.8, -10.8, 0.5], [17.2, -12.4, 0.42], [17.6, -14, 0.06]], 1), 0.16);
  line(p, 4, T.INK, [[11.6, -12.8], [11.6, -11.8]], 0.12); shape(p, 5, T.WINDOW, [[11.6, -12], [12.2, -11.2], [12, -9.8], [11.6, -9.4], [11.2, -9.8], [11, -11.2]], 0.2); p.add(7, T.GLOW, oval(11.6, -10.8, 2.2, 2.2, 14), fx({ soft: true, a: 0.6 }));
  nature(p, "tree_leaf_1", 20.4, -5, 3.6, 5.6);
  // Westufer: Treibholz der letzten Flut, gebleicht, mit dem Wurzelteller talab
  const log = (pts) => pts.map(([x, y, ...w]) => [x - 3.4, y + 2.6, ...w]);
  p.group(); p.add(0, T.SHADOW, log(oval(-9.6, 4.6, 5, 0.6, 12)), FOOT);
  shape(p, 1, T.STONE_L, tube(log([[-15, 2.2, 0.5], [-11, 3.2, 1.2], [-7.4, 4.2, 1.7], [-5.8, 4.6, 2]]), 1), 0.26); line(p, 3, T.STONE, log([[-13, 3], [-9, 4.1], [-6, 5.1]]), 0.4, 0.5);
  for (const [a, b, c, d] of [[-6, 3.8, -4.4, 1.6], [-5.4, 4.2, -3.2, 3], [-5.4, 5, -3.4, 5.8], [-6, 5.4, -5, 7], [-11.4, 3, -12.6, 0.4], [-9.4, 3.4, -8.8, 1.4]]) shape(p, 2, T.STONE_L, tube(log([[a, b, 0.7], [(a + c) / 2 + 0.2, (b + d) / 2, 0.45], [c, d, 0.12]]), 1), 0.18);
  // Alter Wegstein, die Zeichen zum Fluss gekehrt
  p.group(); shape(p, 0, T.STONE, [[-9.6, 3.4], [-9.7, 0.6], [-9, -0.6], [-8.2, 0.6], [-8, 3.4]], 0.24); p.add(2, T.ROCK_D, [[-8.7, 3.4], [-8.7, -0.2], [-8.2, 0.6], [-8, 3.4]]); line(p, 3, T.INK, [[-9.3, 2.2], [-9, 1.2], [-8.9, 2], [-9.3, 0.7]], 0.13);
  rubble(p, 3.6, 3.6, 1.2, 4); tufts(p, -11, 4, 5, 1.4); tufts(p, 13, 4, 6, 1);
}

/** Sarn-Furt: ein steiniger Übergang zwischen Findlingen, dahinter versteckt die Wache der Waldläufer. */
export function sarnFord(p) {
  const R = RIVER.sarn;
  gravel(p, R, 0, 1, 3, 34, T.STONE);
  p.group(); line(p, 0, T.EARTH, chaikin([[9.6, -2], [6, 0.4], [2.6, 1.4], [-0.6, 1.2], [-3.6, 3.6], [-6.4, 5.4], [-10.4, 6]], 2, false), 1.6, 0.15, WORN); // Pfad von der Straße herunter
  boulder(p, -7.4, -1, 5.4, 6.2, -0.06); boulder(p, 5.8, -3.8, 6.6, 8, 0.05);
  // Unterstand: Tarnplane am großen Findling, Glut unter Steinen, kein Rauch
  p.group(); line(p, 0, T.BARK_D, [[-2.4, -2.8], [-2, -6.4]], 0.32); shape(p, 1, T.PINE_D, [[-3.2, -5.6], [-1.8, -6.8], [2.4, -9], [4, -8.4], [3.4, -3.8], [1.4, -4.8], [-0.6, -4.6]], 0.26); p.add(3, T.PINE_M, [[-3.2, -5.6], [-1.8, -6.8], [2.4, -9], [1.2, -6.4], [-0.6, -5.4]]); p.add(3, T.LEAF_D, [[1.6, -7.8], [2.8, -8], [2.4, -6.6], [1.4, -6.8]]);
  for (const [a, b] of [[[-3.2, -5.6], [-4.6, -3.2]], [[-0.6, -4.6], [-1.2, -2.8]]]) line(p, 3, T.BARK_L, [a, b], 0.14);
  p.group(); p.add(0, T.INK, [[-1.6, -3], [-0.8, -4.6], [1.4, -4.8], [3, -4], [3, -2.8]], fx({ a: 0.55 }));
  cloaked(p, 0.9, -2.3, 0.32, -1, { sit: true, tone: T.BARK }); hearth(p, -1.6, -1.6, 0.42); rubble(p, -1.6, -1.2, 0.9, 5);
  // Wache am linken Stein, Bogen in der Hand
  cloaked(p, -4, 0.4, 0.36, 1, { tone: T.LEAF_D, bow: true });
  steppeHorse(p, 13.2, -4.4, 0.3, -1, { coat: T.BARK_D, dark: T.TOWER_D, pose: "graze" });
  // Grenzstein mit dem Stern der Dúnedain
  boulder(p, 6.6, 4.2, 3.2, 5.2, 0.04);
  p.group(); const star = Array.from({ length: 12 }, (_, i) => { const r = i % 2 ? 0.34 : 1; return [6.2 + Math.sin((i * Math.PI) / 6) * r, 1.6 - Math.cos((i * Math.PI) / 6) * r]; }); p.add(0, T.INK, star.map(([x, y]) => [x + 0.12, y + 0.14])); p.add(1, T.WHITE, star);
  // Übergang: breite, rohe Blöcke, einer gekippt
  for (const [x, y, rx, ry] of [[-5.2, 2.8, 1.5, 0.8], [-2.6, 1.7, 1.7, 0.9], [0.5, 0.4, 1.7, 0.9], [3.1, 1.5, 1.4, 0.75]]) slab(p, x, y, rx, ry, 0.9, MAT.grey);
  boulder(p, -9.8, 3.8, 2.6, 2.2); boulder(p, 2.4, 4.4, 2, 1.5);
  tufts(p, -4, 3.6, 8, 2, T.HILL_D); tufts(p, 6, -2.6, 6, 1.4, T.HILL_D);
}

/** Übergänge des Poros: Grenztor Gondors. Der östliche Pfeiler ist gebrochen und liegt mit Nische und Spitze quer über dem Fluss. */
export function crossingsOfPoros(p) {
  const R = RIVER.poros;
  gravel(p, R, 0.02, 0.85, 3.2, 36, T.SAND);
  // Grab der Zwillinge am Ufer: ein Hügel mit zwei Kuppen und zwei hellen Steinen
  p.group(); const foot = fx({ foot: { y: -6, len: 2.6 } });
  p.add(0, T.HILL_D, chaikin([[6.8, -6.4], [8.2, -8.6], [10, -10.4], [11.8, -9.2], [13.6, -10.8], [15.6, -8.8], [16.8, -6.4]], 2), foot); p.add(1, T.LEAF_D, chaikin([[10.6, -10.2], [11.8, -9.2], [12, -5.6], [9.8, -5.6]], 1), foot); p.add(1, T.LEAF_D, chaikin([[14, -10.4], [15.4, -8.8], [16.6, -6.4], [14.2, -6.4]], 1), foot);
  line(p, 2, T.INK, chaikin([[7.4, -7.4], [8.2, -8.6], [10, -10.4], [11.8, -9.2], [13.6, -10.8], [15.6, -8.8], [16.2, -7.4]], 2, false), 0.26, 0.14);
  for (const x of [9.9, 13.6]) shape(p, 3, T.WHITE_D, [[x - 0.5, -10], [x - 0.4, -12.6], [x, -13.2], [x + 0.4, -12.6], [x + 0.5, -10]], 0.2);
  // Westlicher Pfeiler, noch aufrecht
  const pylon = (x, y, w, top, crown) => p.card(x, y + 0.5, () => {
    p.group(); p.add(0, T.SHADOW, [[x, y + 0.4], [x + w, y + 0.6], [x + w + 3, y - 0.8], [x + w * 0.5, y - 1]], FOOT);
    shape(p, 1, T.STONE, [[x - w * 0.72, y + 0.5], [x - w * 0.66, y - 1.1], [x + w * 0.66, y - 1.1], [x + w * 0.72, y + 0.5]], 0.28); p.add(3, T.ROCK_D, [[x + w * 0.2, y + 0.5], [x + w * 0.2, y - 1.1], [x + w * 0.66, y - 1.1], [x + w * 0.72, y + 0.5]]);
    p.group(); shape(p, 0, T.STONE_L, [[x - w / 2, y - 1.1], ...top, [x + w / 2, y - 1.1]], 0.36); p.add(2, T.STONE, [[x + w * 0.16, y - 1.1], ...top.filter(([a]) => a >= x + w * 0.1), [x + w / 2, y - 1.1]]);
    line(p, 3, T.WHITE, [[x - w / 2 + 0.2, y - 1.3], [top[0][0] + 0.2, top[0][1] + 0.2]], 0.34, 0.26);
    if (crown) crown();
  }, { slim: 0.8 });
  pylon(-6, -4.6, 4, [[-7.7, -15.6], [-4.3, -15.6]], () => {
    p.add(3, T.INK, archRing(-6.3, -6.6, 2.1, 6)); p.add(4, T.TOWER_M, archRing(-6.3, -6.6, 1.8, 5.7)); // Nische mit dem Weißen Baum
    line(p, 5, T.WHITE, [[-6.3, -6.8], [-6.3, -10.2]], 0.36, 0.2); for (const s of [-1, 1]) for (const [y, w] of [[-8.2, 0.7], [-9.2, 0.6]]) line(p, 5, T.WHITE, [[-6.3, y + 0.5], [-6.3 + s * w, y - 0.7]], 0.22, 0.08);
    for (const y of [-13.6, -14.2]) line(p, 4, T.HATCH, [[-7.6, y], [-4.4, y]], 0.16);
    p.group(); shape(p, 0, T.STONE_L, [[-8.6, -15.4], [-8.4, -16.6], [-3.6, -16.6], [-3.4, -15.4]], 0.28); shape(p, 0, T.STONE_L, [[-7.8, -16.6], [-6, -19.4], [-4.2, -16.6]], 0.3); p.add(2, T.STONE, [[-6, -19.4], [-4.2, -16.6], [-5.6, -16.6]]); p.add(2, T.STONE, [[-5, -16.6], [-3.6, -16.6], [-3.4, -15.4], [-5, -15.4]]);
    p.add(3, T.ROCK_D, [[-4.8, -16.8], [-3.4, -15.2], [-4.2, -13.8], [-4.6, -15]]); // abgeschlagene Ecke
  });
  // Östlicher Pfeiler: Stumpf, Schaft quer durch den Fluss gebrochen
  pylon(5, -4, 4, [[3.2, -8.4], [4, -9.6], [4.8, -8], [5.6, -8.4], [6.7, -6.4]], null);
  // u läuft am Schaft entlang, v quer dazu: v < 0 ist die Oberseite im Licht, v > 0 die Vorderseite mit der Nische
  const lying = (x, y, a) => (pts) => pts.map(([u, v, ...w]) => [x + u * Math.cos(a) - v * 0.28, y + u * Math.sin(a) + v, ...w]);
  const shaft = (at, len, w, open) => { // open: Ende ohne Bruchkante, weil dort die Krone sitzt
    const end = open ? [[len, -1.1], [len, w]] : [[len - 0.3, -1.1], [len + 0.6, -0.5], [len - 0.2, 0.3], [len + 0.9, 1.1], [len + 0.1, w * 0.7], [len + 0.5, w]], start = [[0.2, w], [-0.5, w * 0.72], [0.4, w * 0.45], [-0.4, 0.1], [0.3, -0.4], [-0.1, -1.1]];
    p.group(); p.add(0, T.SHADOW, at([[-0.4, w], [len + 0.4, w], [len + 1.4, w + 0.9], [0.4, w + 0.8]]), FOOT);
    shape(p, 1, T.STONE, at([...end, ...start]), 0.32); p.add(3, T.STONE_L, at([[-0.1, -1.1], [len - (open ? 0 : 0.3), -1.1], [len + (open ? 0 : 0.3), -0.1], [0, -0.1]])); line(p, 4, T.WHITE, at([[0.1, -0.1], [len - 0.2, -0.1]]), 0.2, 0.14);
  };
  const low = lying(7.4, -1.6, 0.46), high = lying(14, 2.2, 0.62);
  shaft(low, 6, 2.6, false);
  p.add(4, T.TOWER_M, low([[1, 0.4], [3.9, 0.4], [4.8, 1.25], [3.9, 2.1], [1, 2.1]])); line(p, 5, T.WHITE, low([[1.1, 1.25], [4, 1.25]]), 0.32, 0.18); for (const s of [-1, 1]) for (const u of [2.1, 3]) line(p, 5, T.WHITE, low([[u, 1.25], [u + 0.8, 1.25 + s * 0.6]]), 0.2, 0.08); // Nische mit dem Baum, nun auf der Seite
  shaft(high, 2.6, 2.5, true); line(p, 5, T.HATCH, high([[1.5, 0], [1.5, 2.4]]), 0.16); line(p, 5, T.HATCH, high([[2, 0], [2, 2.4]]), 0.16);
  p.group(); shape(p, 0, T.STONE, high([[3.7, -0.9], [6.1, 1], [3.7, 3]]), 0.28); p.add(2, T.STONE_L, high([[3.7, -0.9], [6.1, 1], [3.7, 0.6]])); shape(p, 3, T.STONE, high([[2.6, -1.7], [3.8, -1.7], [3.8, 3.2], [2.6, 3.2]]), 0.28); p.add(5, T.STONE_L, high([[2.6, -1.7], [3.8, -1.7], [3.8, -0.4], [2.6, -0.4]])); // Krone und Spitze
  // Straßenplatten vor und hinter dem Wasser
  for (const [x, y] of [[0.6, -4.6], [-0.8, -3.2], [-2.2, -1.6], [-4.4, 3.2], [-4.4, 4.9], [-4.2, 6.7]]) slab(p, x, y, 1.25, 0.6, 0.25);
  // Südufer: Standarten der Haradrim, eine davon frisch
  const standard = (x, y, h, t, torn) => {
    const a = x + t, b = y - h;
    p.group(); line(p, 0, T.BARK_D, [[x, y], [a, b]], 0.36, 0.26); shape(p, 1, T.GOLD, [[a - 0.45, b + 0.2], [a, b - 2], [a + 0.45, b + 0.2]], 0.16); line(p, 1, T.BARK, [[a - 1.9, b + 0.9], [a + 1.9, b + 0.7]], 0.3);
    shape(p, 2, T.ROOF_R, torn ? [[a - 1.7, b + 1], [a + 1.7, b + 0.9], [a + 1.3, b + 2.8], [a + 0.7, b + 2.2], [a, b + 4], [a - 0.7, b + 2.8], [a - 1.5, b + 3.4]] : [[a - 1.7, b + 1], [a + 1.7, b + 0.9], [a + 1.8, b + 5.6], [a + 0.8, b + 4.9], [a, b + 6.2], [a - 0.9, b + 5], [a - 1.8, b + 5.8]], 0.2);
    if (!torn) p.add(4, T.INK, tube([[a - 0.9, b + 4.4, 0.24], [a + 0.7, b + 3.8, 0.36], [a - 0.7, b + 2.8, 0.36], [a + 0.5, b + 1.8, 0.4], [a + 1, b + 2.1, 0.1]], 2)); // schwarze Schlange
  };
  standard(-0.2, 9.4, 7, 0.2, false); standard(-10, 9, 6.4, -0.7, true);
  rubble(p, 13.4, 1.8, 0.9, 5); rubble(p, 8, -0.4, 1.2, 4); tufts(p, -9, -2.8, 5, 1.4, T.HILL_D); tufts(p, 6, 7, 7, 1.2, T.THATCH_D);
}
