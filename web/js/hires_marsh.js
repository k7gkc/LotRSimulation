/**
 * Sümpfe und Moore als Vektor (hires_marsh.js), auch die Totensümpfe.
 *
 * Ein Sumpf der Karte besteht aus vielen Stücken nebeneinander. Damit sie zu einer Fläche zusammenwachsen,
 * liegen Boden, Ufer und Wasser auf den Ebenen 0, 1 und 2: buildSmall() schiebt sie mit MARSH_LAYERS unter alles,
 * was in den Nachbarstücken steht. Darüber kommen Bulten, Schilf, totes Holz und Dunst, von hinten nach vorn.
 */

import { TONE as T, fx, blob, chaikin, stroke, ribbon, lerp } from "./hires_art.js";
import { TAU, offset, oval, shape, line, nature } from "./hires_kit.js";

/** Abstand der untersten drei Ebenen zum Stück, in Daten-Pixeln nach Norden sortiert. */
export const MARSH_LAYERS = [66, 46, 26];

const BED = fx({ soft: true, a: 0.5 }), WIDE = fx({ soft: true, a: 0.42 }), BANK = fx({ a: 0.42, feather: 1.1 }), POOL = fx({ a: 0.92, feather: 0.5 });
const DEEP = fx({ a: 0.5, feather: 1.8 }), SKY = fx({ a: 0.5, feather: 1.5 }), HAZE = fx({ soft: true, a: 0.2 }), PALE = fx({ soft: true, a: 0.42 }), WET = fx({ a: 0.45 });

const LIVE = { bed: [T.MOSS, T.HILL_D], bank: T.EARTH, water: T.WATER, deep: T.WATER, sky: T.WATER_L, blades: [T.LEAF_D, T.LEAF_M, T.GRASS_L, T.THATCH], tuft: T.LEAF_D, reed: [T.LEAF_D, T.MOSS, T.THATCH] };
const FROST = { bare: true, bed: [T.ROCK_L, T.ROCK_L], bank: T.ROCK_M, water: T.WATER_L, deep: T.WATER, sky: T.WHITE, blades: [T.THATCH_D, T.BARK_L, T.ROCK_M, T.THATCH], tuft: T.BARK_L, reed: [T.THATCH_D, T.BARK_L, T.ROCK_M] };
const DEAD = { bed: [T.THATCH_D, T.HILL_D], bank: T.BARK_D, water: T.PINE_M, deep: T.PINE_D, sky: T.SNOW_S, blades: [T.HILL_D, T.THATCH_D, T.BARK_L, T.HILL_M], tuft: T.BARK_D, reed: [T.THATCH_D, T.BARK_L, T.HILL_D] };

const any = (p, a, b) => a + p.rng() * (b - a);

/** Wasserfläche: Abbruchkante am hinteren Ufer, dunkle Tiefe, Himmel im vorderen Teil. */
function pool(p, c, ring) {
  return p.flat(() => poolArt(p, c, ring), "moor");
}
function poolArt(p, c, ring) {
  p.base = 0;
  p.add(1, c.bank, offset(ring, 0.75).map(([x, y]) => [x, y - 0.35]), BANK);
  p.add(2, c.water, ring, POOL);
  const xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2 };
}

/** Spiegelungen: ruhige, waagerechte Striche. */
function shine(p, c, { x, y, rx, ry }) {
  p.group();
  p.add(0, c.deep, blob(x - rx * 0.1, y - ry * 0.3, rx * 0.66, ry * 0.42, 14, p.rng, 0.2), DEEP);
  p.add(1, c.sky, blob(x + rx * 0.15, y + ry * 0.34, rx * 0.5, ry * 0.26, 12, p.rng, 0.22), SKY);
  for (let i = 0; i < 2 + rx * 0.4; i++) {
    const a = p.rng() * TAU, d = Math.sqrt(p.rng()) * 0.7, wx = x + Math.cos(a) * rx * d, wy = y + Math.sin(a) * ry * d, l = any(p, 0.5, 1.6);
    line(p, 2, i % 3 ? c.sky : T.FOAM, [[wx - l, wy], [wx, wy - 0.06], [wx + l, wy]], 0.13, 0.04);
  }
}

/** Bulte: Grasbüschel auf einem Sockel, das im Wasser oder auf nassem Boden steht. */
function tussock(p, c, x, y, s) {
  p.group();
  p.add(0, T.SHADOW, oval(x + s * 0.25, y + s * 0.12, s * 1.1, s * 0.34, 12));
  p.add(1, c.tuft, blob(x, y - s * 0.1, s * 0.72, s * 0.34, 10, p.rng, 0.16));
  const n = 8 + Math.floor(p.rng() * 4);
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1 + any(p, -0.1, 0.1), h = s * (1.25 - Math.abs(u) * 0.55) * any(p, 0.75, 1.1), bx = x + u * s * 0.42, tx = x + u * s * 1.25;
    p.add(i % 2 ? 2 : 3, c.blades[Math.floor(p.rng() * c.blades.length)], ribbon([[bx, y], [lerp(bx, tx, 0.4), y - h * 0.72], [tx, y - h * (1 - Math.abs(u) * 0.4)]], s * 0.2, 0.03));
  }
}

/** Schilfgürtel entlang eines Uferstücks, alle Halme im selben Wind. */
function reedBelt(p, c, x, y, w, h) {
  p.group();
  p.add(0, c.tuft, blob(x, y, w * 0.55, 0.4, 12, p.rng, 0.2), WET);
  for (let i = 0; i < w * 2.4; i++) {
    const u = p.rng() - 0.5, bx = x + u * w, by = y + any(p, -0.35, 0.35), hh = h * any(p, 0.6, 1.1) * (1 - Math.abs(u) * 0.6), tx = bx + hh * 0.16 + any(p, -0.2, 0.2);
    p.add(1, c.reed[i % 3], ribbon([[bx, by], [bx + (tx - bx) * 0.3, by - hh * 0.6], [tx, by - hh]], 0.2, 0.05));
    if (i % 5 === 0) line(p, 2, T.BARK_D, [[tx - 0.05, by - hh + 0.1], [tx + 0.06, by - hh - 0.75]], 0.3, 0.24);
    else if (i % 4 === 0) p.add(2, c.reed[2], [[tx, by - hh + 0.3], [tx + 0.6, by - hh + 0.25], [tx + 0.12, by - hh - 0.5]]);
  }
}

/** Versunkener Stamm oder Stumpf. */
function snag(p, x, y) {
  p.group();
  const d = p.rng() < 0.5 ? -1 : 1, l = any(p, 2.2, 4), lift = any(p, 0.6, 2.2);
  shape(p, 0, T.BARK_D, ribbon([[x, y], [x + d * l * 0.5, y - lift * 0.4], [x + d * l, y - lift]], 0.85, 0.3), 0.14);
  line(p, 2, T.BARK_L, [[x + d * 0.3, y - 0.25], [x + d * l * 0.8, y - lift * 0.85]], 0.16, 0.05);
  line(p, 1, T.BARK_D, [[x + d * l * 0.55, y - lift * 0.45], [x + d * l * 0.5, y - lift * 0.45 - 1.3]], 0.3, 0.08);
}

/** Grundriss eines Stücks: Tümpel, Priel, Seggenried oder Röhricht. Liefert Wasserflächen und freie Ufer. */
function layout(p, c, w, h) {
  const kind = p.rng(), waters = [], tilt = any(p, -0.16, 0.16);
  const lake = (x, y, rx, ry) => waters.push(pool(p, c, chaikin(blob(x, y + x * tilt, rx, ry, 11, p.rng, 0.3), 2)));
  if (kind < 0.36) { // ein größerer Tümpel mit Buchten und kleine daneben
    lake(any(p, -w * 0.2, w * 0.2), 0, w * any(p, 0.4, 0.56), h * any(p, 0.36, 0.52));
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; lake(s * w * any(p, 0.62, 0.86), any(p, -0.5, 0.5) * h, w * any(p, 0.1, 0.2), h * any(p, 0.12, 0.2)); }
  } else if (kind < 0.68) { // gewundener Priel mit totem Arm
    const f = p.rng() * TAU, n = 9;
    const way = Array.from({ length: n }, (_, i) => { const u = (i / (n - 1)) * 2 - 1; return [u * w * 0.96, Math.sin(u * any(p, 3, 3.6) + f) * h * 0.42 + u * w * tilt]; });
    const smooth = chaikin(way, 2, false), side = (s) => smooth.map(([x, y], i) => { const t = i / (smooth.length - 1); return [x, y + s * h * (0.05 + 0.15 * Math.sin(t * Math.PI) * (1 + 0.5 * Math.sin(t * 11 + f)))]; });
    waters.push(pool(p, c, side(-1).concat(side(1).reverse())));
    lake(any(p, -0.5, 0.5) * w, (p.rng() < 0.5 ? -1 : 1) * h * 0.66, w * any(p, 0.18, 0.3), h * any(p, 0.12, 0.2));
  } else { // viele kleine Schlenken
    const n = 4 + Math.floor(p.rng() * 3);
    for (let i = 0; i < n; i++) lake(lerp(-w, w, (i + 0.5) / n) * 0.86, any(p, -0.6, 0.6) * h, w * any(p, 0.1, 0.24), h * any(p, 0.12, 0.26));
  }
  return { waters, dense: kind >= 0.68 };
}

function ground(p, c, w, h) {
  p.flat(() => groundArt(p, c, w, h), "moor");
}
function groundArt(p, c, w, h) {
  p.bed = true;
  if (c.bare) { p.add(0, c.bed[0], chaikin(blob(0, 0.4, w * 1.2, h * 1.2, 15, p.rng, 0.18), 1), HAZE); return; } // im Schnee kein Boden ringsum
  p.add(0, c.bed[p.rng() < 0.4 ? 0 : 1], chaikin(blob(0, 0.4, w * 2.3, h * 3, 15, p.rng, 0.2), 1), WIDE); // reicht bis unter die Nachbarn
  p.add(0, c.bed[0], chaikin(blob(0, 0.4, w * 1.35, h * 1.5, 15, p.rng, 0.18), 1), BED);
  p.add(0, c.bed[1], chaikin(blob(any(p, -0.3, 0.3) * w, any(p, -0.2, 0.4) * h, w * 0.8, h * 0.8, 13, p.rng, 0.24), 1), BED);
}

/** Bewuchs an den Ufern, von hinten nach vorn gezeichnet. extra = weitere [y, zeichne]. */
function growth(p, c, w, h, { waters, dense }, extra, reedHeight) {
  const todo = [...extra];
  for (const q of waters) {
    todo.push([q.y - 99, () => shine(p, c, q)]);
    const big = q.rx > w * 0.3;
    for (let i = 0; i < (big ? 4 : 1); i++) {
      const a = any(p, 0, TAU), x = q.x + Math.cos(a) * q.rx * 0.95, y = q.y + Math.sin(a) * q.ry * 0.95;
      if (p.rng() < 0.55) { const len = any(p, 2.6, 5.4); todo.push([y, () => reedBelt(p, c, x, y, len, reedHeight * any(p, 0.8, 1.15))]); } else todo.push([y, () => tussock(p, c, x, y, any(p, 1, 1.7))]);
    }
  }
  for (let i = 0; i < (dense ? 11 : 6); i++) { const x = any(p, -1.05, 1.05) * w, y = any(p, -0.95, 0.95) * h * (1 - Math.abs(x / w) * 0.4); todo.push([y, () => tussock(p, c, x, y, any(p, 0.8, 1.6))]); }
  if (p.rng() < 0.3) { const x = any(p, -0.7, 0.7) * w, y = any(p, -0.4, 0.5) * h; todo.push([y, () => snag(p, x, y)]); }
  todo.sort((a, b) => a[0] - b[0]);
  for (const [, draw] of todo) draw();
}

const FALLEN = [4078, 1535, 4225, 1770]; // Gebiet der Totensümpfe: hier wächst keine Seerose

export const FROZEN = 725; // nördlich davon liegt Schnee: zugefrorene Tümpel mit dürrem Halm

/** Lebendiger Sumpf: Schilf, Seerosen, hier und da eine alte Weide. */
export function marsh(p, v, o) {
  if (o && o.x > FALLEN[0] && o.y > FALLEN[1] && o.x < FALLEN[2] && o.y < FALLEN[3]) { marshFallen(p, v); return; }
  const w = any(p, 11, 15), h = any(p, 4.6, 6.4), cold = o?.y < FROZEN, c = cold ? FROST : LIVE;
  ground(p, c, w, h);
  const plan = layout(p, c, w, h), extra = [], main = plan.waters[0];
  if (!cold && p.rng() < 0.4) extra.push([main.y + 0.1, () => { // Seerosen in einer Bucht
    p.group();
    const x = main.x + any(p, -0.4, 0.4) * main.rx, y = main.y + main.ry * 0.25;
    for (let i = 0; i < 6; i++) { const lx = x + any(p, -1.8, 1.8), ly = y + any(p, -0.5, 0.5); p.add(0, i % 2 ? T.LEAF_M : T.LEAF_D, oval(lx, ly, 0.5, 0.2, 9)); if (i % 3 === 0) p.add(1, T.WHITE, oval(lx + 0.1, ly - 0.12, 0.2, 0.15, 6)); }
  }]);
  if (!cold && p.rng() < 0.14) { const x = any(p, -0.8, 0.8) * w; extra.push([-h * 0.4, () => nature(p, "tree_leaf_3", x, -h * 0.4, 5, 6.4)]); }
  growth(p, c, w, h, plan, extra, 3.4);
}

/** Gesicht unter Wasser, nur als Schimmer. */
function corpse(p, x, y, k) {
  p.flat(() => corpseArt(p, x, y, k));
}
function corpseArt(p, x, y, k) {
  p.group();
  p.add(0, T.STONE_L, oval(x, y, 1.9 * k, 0.95 * k, 16), PALE); p.add(1, T.STONE_L, oval(x, y, k, 0.56 * k, 14), WET);
  for (const s of [-0.36, 0.36]) p.add(2, T.TOWER_D, oval(x + s * k, y - 0.08 * k, 0.2 * k, 0.1 * k, 7), WET);
  p.add(2, T.TOWER_D, oval(x, y + 0.27 * k, 0.17 * k, 0.05 * k, 6), WET);
}
/** Irrlicht: kleine Flamme über dem Wasser und ihr Spiegelbild. */
function candle(p, x, y) {
  p.group(); p.add(0, T.MIST, oval(x, y - 1.7, 2, 2.2, 16)); p.add(1, T.GHOST, oval(x, y + 0.5, 0.2, 0.7, 8), WET);
  p.add(2, T.GHOST, chaikin([[x - 0.34, y - 1.2], [x - 0.22, y - 1.9], [x + 0.08, y - 2.9], [x + 0.3, y - 1.8], [x + 0.32, y - 1.2], [x, y - 0.9]], 2)); p.add(3, T.FOAM, oval(x, y - 1.35, 0.13, 0.3, 7));
}

/** Totensümpfe: schwarzes Wasser, fahles Gras, selten ein Licht und darunter etwas Bleiches. */
export function marshFallen(p, v) {
  const w = any(p, 13, 18), h = any(p, 5.4, 7.6), c = DEAD;
  ground(p, c, w, h);
  const plan = layout(p, c, w, h), extra = [], main = plan.waters[0];
  const x0 = main.x + any(p, -0.35, 0.35) * main.rx, x1 = main.x - main.rx * any(p, 0.2, 0.6);
  if (v % 5 < 2) extra.push([-98, () => corpse(p, x0, main.y + main.ry * 0.1, 0.95)]);
  if (v % 4 === 0) extra.push([main.y + 0.2, () => candle(p, x1, main.y)]);
  if (v % 9 === 0) { const x = main.x + main.rx * 0.5, y = main.y + main.ry * 0.3; extra.push([y, () => { p.group(); line(p, 0, T.INK, [[x, y], [x + 0.6, y - 4.4]], 0.4); line(p, 1, T.STONE, [[x, y], [x + 0.6, y - 4.4]], 0.2); line(p, 1, T.BARK_L, [[x - 0.5, y - 3.3], [x + 1.4, y - 3.1]], 0.3); }]); }
  if (v % 11 === 3) { const x = any(p, -0.7, 0.7) * w; extra.push([-h * 0.3, () => nature(p, "dead_tree_1", x, -h * 0.3, 5, 6.6)]); }
  growth(p, c, w, h, plan, extra, 2.8);
  if (v % 3 === 0) { p.group(); p.add(0, T.STONE_L, blob(any(p, -5, 5), any(p, -2, 1), w * 0.8, 1.3, 14, p.rng, 0.2), HAZE); } // Dunstschleier
}

/** Der benannte Ort: ein weiter, schwarzer See mit vielen Lichtern, aus denselben Teilen gezeichnet. */
export function deadMarshes(p) {
  const c = DEAD, waters = [], extra = [];
  ground(p, c, 20, 8);
  for (const [x, y, rx, ry] of [[-10, -2.8, 8.4, 2.5], [8.4, -3.4, 9, 2.6], [-3, 2.8, 10, 2.8], [13, 3.4, 6.4, 1.9], [-17, 3, 4, 1.4]]) waters.push(pool(p, c, chaikin(blob(x, y, rx, ry, 13, p.rng, 0.26), 2)));
  waters.forEach((q, i) => {
    const x = q.x + any(p, -0.3, 0.3) * q.rx, y = q.y + 0.1, lx = q.x - q.rx * 0.5, ly = q.y - 0.2;
    if (i < 4) extra.push([-98, () => corpse(p, x, y, 1.1)]);
    if (i !== 2) extra.push([ly, () => candle(p, lx, ly)]);
  });
  extra.push([-0.1, () => nature(p, "dead_tree_1", -19, 0, 5, 7.4)], [-1.1, () => nature(p, "dead_tree_2", 19, -1, 5, 7)]);
  growth(p, c, 20, 7.4, { waters, dense: true }, extra, 2.8);
}
