/** Zeichnungen für Isengart, Fangorn, Rohan und die Emyn Muil. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { foliage } from "../../hires_fine.js";
import { cliff, domeRing, line, oval, rect, ROCK_OF, rubble, shape, smoke, soil, tufts, water } from "../../hires_kit.js";
import { blossoms, cart, folk, log, mound, rider, steed, stump, oldStone } from "./figures.js";

const VEIL = fx({ a: 0.55, soft: true });

/** Gischt: helle, unregelmäßige Wolken, unten dicht, nach oben durchscheinend. */
function spray(p, x, y, rx, ry, n) {
  p.group();
  for (let i = 0; i < n; i++) p.add(0, T.FOAM, blob(x + (p.rng() - 0.5) * rx * 2.2, y - p.rng() * ry, 1 + p.rng() * 2.2, 0.7 + p.rng() * 1.3, 10, p.rng, 0.2), VEIL);
  for (let i = 0; i < n * 2; i++) p.add(1, T.FOAM, blob(x + (p.rng() - 0.5) * rx * 1.8, y - p.rng() * ry * 0.35, 0.35 + p.rng() * 0.8, 0.25 + p.rng() * 0.45, 8, p.rng, 0.2));
}

/** Fallendes Wasser: oben schmal an der Kante, unten breit, mit vielen Strähnen unterschiedlicher Länge. */
function cascade(p, top, bottom, y0, y1) {
  p.group();
  const edge = (s) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [lerp(top[s], bottom[s], t * t), lerp(y0, y1, t)]; });
  const ring = edge(0).concat(edge(1).reverse());
  p.add(0, T.INK, ring.map(([x, y]) => [x + (x < (top[0] + top[1]) / 2 ? -0.22 : 0.22), y]));
  p.add(1, T.WATER_L, ring);
  for (let i = 0; i < 30; i++) {
    const f = (i + 0.3 + p.rng() * 0.4) / 30, len = 0.25 + p.rng() * 0.65, s = p.rng() * (1 - len);
    const at = (t) => [lerp(lerp(top[0], top[1], f), lerp(bottom[0], bottom[1], f), t * t), lerp(y0, y1, t)];
    line(p, 2, i % 3 ? T.FOAM : T.WATER, [at(s), at(s + len * 0.5), at(s + len)], 0.36, 0.08);
  }
  for (let i = 0; i < 9; i++) p.add(3, T.FOAM, blob(lerp(top[0], top[1], (i + 0.5) / 9), y0 + (p.rng() - 0.3) * 0.7, 0.75, 0.32, 8, p.rng, 0.25)); // Kante
}

/** Rauros: Felsstufe zwischen See und Fluss, der Felsen Tol Brandir an der Kante, daneben die alte Treppe. */
export function rauros(p) {
  p.on(10, () => cliff(p, [[-3.2, -13.4], [-2.8, -20], [-1.3, -23.6], [-0.5, -29.4], [1, -26], [1.8, -21], [3.6, -13.4]], 0.2, ROCK_OF.rock)); // Tol Brandir
  cliff(p, [[-19, 1.4], [-16.6, -3], [-14, -8], [-11.4, -13], [-7.6, -15.6], [-4.6, -13.8], [-5.8, -9], [-5, -5], [-7.2, -2], [-8, 0.8]], -10);
  cliff(p, [[19.4, 1.4], [17, -4], [13.6, -9.4], [11, -14], [7, -16], [4.4, -13.8], [5.8, -10], [4.8, -5.4], [7.6, -2.4], [8.4, 0.8]], 12);
  cascade(p, [-4.6, 4.4], [-8.4, 8.6], -13.8, -0.4);
  cliff(p, [[-1.9, -0.4], [-1.2, -4], [0.3, -6.6], [1.1, -3.8], [2.2, -3], [2.6, -0.4]], 0.4); // Fels im Sturz
  p.group();
  for (let i = 0; i < 13; i++) { // die alte Treppe am Westufer
    const f = i / 12, x = -16 + f * 7 + Math.sin(f * Math.PI * 2) * 1.3, y = 0.2 - f * 12.4;
    shape(p, 0, T.STONE_L, rect(x - 0.9, y - 0.55, x + 0.9, y), 0.14);
  }
  spray(p, 0, 1.6, 8.6, 6.4, 13);
  rubble(p, -11.6, 1.6, 3, 5); rubble(p, 12, 1.6, 3, 5);
}

/** Scheiterhaufen der Uruk-hai am Waldrand, daneben der Grabhügel der Reiter mit ihren Speeren. */
export function urukPyre(p) {
  soil(p, -3, -0.4, 8.4, 3.2, T.EARTH);
  p.group();
  const heap = chaikin([[-8.6, 0.2], [-6.4, -2.8], [-3.6, -4.2], [-1, -2.8], [1.8, 0.2], [-2, 1], [-6, 0.9]], 1);
  shape(p, 0, T.TOWER_M, heap, 0.26);
  for (let i = 0; i < 18; i++) { const x = -7.4 + p.rng() * 7.6, y = -0.2 - p.rng() * 2.6 * (1 - Math.abs(x + 3.6) / 5.6); line(p, 2, i % 3 ? T.TOWER_D : T.HATCH, [[x - 0.9, y + (p.rng() - 0.5)], [x + 0.9, y + (p.rng() - 0.5)]], 0.34, 0.18); }
  for (let i = 0; i < 5; i++) p.add(3, i % 2 ? T.LAVA : T.GLOW, blob(-6 + p.rng() * 5, -0.6 - p.rng(), 0.28, 0.2, 7, p.rng, 0.3));
  p.group(); // Pfahl mit Helm, gebrochene Waffen
  line(p, 0, T.BARK, [[-3.4, -3.4], [-3, -8.2]], 0.4, 0.26);
  shape(p, 1, T.TOWER_D, domeRing(-3, -8, 0.95, 1.2, 8), 0.14);
  p.add(3, T.WHITE, [[-3.3, -8.7], [-2.7, -8.7], [-2.85, -8.1], [-3.15, -8.1]]); // weiße Hand
  for (const [a, b] of [[[-7.6, -0.6], [-9.6, -3.6]], [[-0.6, -1.4], [1.6, -4.2]], [[-5.6, -2.4], [-6.8, -5.4]]]) line(p, 1, T.BARK_D, [a, b], 0.24, 0.16);
  smoke(p, -4.6, -4.4, 1.15);
  p.group(); // Hügel der Gefallenen Rohans
  p.add(0, T.GRASS_L, domeRing(6.6, 1.2, 4.2, 3, 14));
  p.add(1, T.HILL_D, [[7.6, 1.2], [8.2, -1.6], [10, -0.6], [10.8, 1.2]]);
  p.add(2, T.INK, domeRing(6.6, 1.2, 4.2, 3, 14).map(([x, y]) => [x, y]).concat([[10.4, 0.9], [6.6, -1.55], [2.8, 0.9]]));
  for (const [x, lean, h] of [[4, -1.1, 3], [5.3, -0.2, 4.6], [6.5, 0.3, 3.8], [8, 0.1, 4.9], [9.2, 1.2, 3.2]]) {
    const y = -0.4 - Math.sin(((x - 2.4) / 8.4) * Math.PI) * 1.4, top = [x + lean, y - h];
    line(p, 3, T.BARK_D, [[x, y], top], 0.26);
    p.add(4, T.STONE_L, [[top[0] - 0.34, top[1] + 0.2], [top[0] + lean * 0.16, top[1] - 1], [top[0] + 0.34, top[1] + 0.2]]);
  }
  p.group(); shape(p, 0, T.LEAF_M, oval(7.6, -0.3, 1, 1.05, 12), 0.2); p.add(2, T.GOLD, oval(7.6, -0.3, 0.3, 0.32, 8)); // Rundschild der Mark
  tufts(p, 2, 1, 9, 1.4);
}

/** Niedergetrampelte Spur der Uruk-hai, darin eine Spange in Blattform. */
export function elvenBrooch(p) {
  soil(p, 0, 0, 12, 2.6, T.EARTH);
  p.group();
  for (let i = 0; i < 30; i++) { // schwere Stiefel in zwei ungleichen Reihen, alle nach Westen
    const x = -11 + i * 0.76 + (p.rng() - 0.5) * 0.7, y = (i % 2 ? 0.9 : -0.8) + (p.rng() - 0.5) * 0.9 + Math.sin(x * 0.3) * 0.5;
    if (Math.abs(x) < 2.1) continue;
    p.add(0, T.HATCH, oval(x, y, 0.62, 0.34, 8)); p.add(0, T.HATCH, oval(x + 0.82, y + 0.03, 0.28, 0.25, 6));
  }
  tufts(p, -6, -1.6, 3.4, 0.9); tufts(p, 7, 1.6, 3, 0.8); tufts(p, 0, 0.6, 2.4, 0.9, T.LEAF_M);
  p.group(); // Weggeworfenes am Rand: ein zerbrochener Orkpfeil, eine leere Flasche
  line(p, 0, T.INK, [[-9, 2.6], [-6.2, 1.9]], 0.26); line(p, 0, T.INK, [[-5.6, 2.3], [-4.2, 3]], 0.26, 0.12);
  p.add(1, T.TOWER_D, [[-9.6, 2.8], [-8.8, 2.1], [-8.6, 2.9]]);
  shape(p, 2, T.BARK, chaikin([[5.2, -2.3], [6.6, -2.9], [7.8, -2.2], [6.4, -1.5]], 2), 0.16); line(p, 4, T.BARK_D, [[5.3, -2.3], [4.4, -2.6]], 0.3);
  p.group(); p.add(0, T.HATCH, oval(0.1, 0.15, 3.9, 2, 18)); p.add(1, T.EARTH, oval(0.1, 0.1, 3.2, 1.6, 18)); // niedergetretene Mulde
  p.group(); // Die Spange liegt obenauf, groß und in Tusche gefasst
  const leaf = chaikin([[-1.8, 0.3], [-0.6, -0.95], [0.8, -1.05], [2, -0.2], [0.7, 0.75], [-0.6, 0.75]], 2).map(([x, y]) => [x * 1.55, y * 1.55 - 0.3]);
  shape(p, 0, T.WHITE, leaf, 0.6);
  p.add(2, T.LEAF_M, leaf.map(([x, y]) => [x * 0.78, y * 0.72 - 0.07]));
  p.add(3, T.LEAF_D, leaf.filter(([, y]) => y > -0.3).map(([x, y]) => [x * 0.72, y * 0.66 - 0.07]));
  line(p, 4, T.WHITE, [[-2.6, 0.1], [0, -0.35], [2.8, -0.6]], 0.3, 0.14);
  for (const x of [-0.6, 0.7]) for (const d of [-0.8, 0.7]) line(p, 4, T.WHITE, [[x - 0.4, -0.35], [x + 0.4, d - 0.35]], 0.18, 0.07);
  p.group(); // ein Funke Sonne auf dem Silber
  for (const [a, b] of [[1.3, 0], [0, 1.3]]) line(p, 0, T.WHITE, [[2.2 - a, -2.1 - b], [2.2, -2.1], [2.2 + a, -2.1 + b]], 0.04, 0.3);
}

/** Isengarts Raubbau: Stümpfe, gefällte Stämme, liegengebliebenes Werkzeug. */
export function felled(p, v) {
  switch (v % 6) {
    case 0: stump(p, -1.6, 0, 1.1); stump(p, 1.8, 0.8, 0.75); break;
    case 1: log(p, -3.2, 0.2, 6, -0.22); stump(p, 2.6, 0.9, 0.8); break;
    case 2: stump(p, 0, 0.2, 1.15); line(p, 6, T.BARK_L, [[0.2, -1.8], [2, -3.8]], 0.34); shape(p, 7, T.STONE, [[-0.4, -2.3], [0.5, -1.6], [0.9, -2.2], [0.3, -2.9]], 0.14); break;
    case 3: log(p, -3, 0.6, 5.4, -0.05); log(p, -2.4, -0.5, 4.8, -0.05); log(p, -2, -1.5, 4.2, -0.05); break;
    case 4: stump(p, -2, 0.4, 0.7); stump(p, 0.6, -0.8, 0.95); stump(p, 2.4, 0.7, 0.6); break;
    default: stump(p, -2.4, 0, 0.9); log(p, 0, 0.9, 3.6, -0.5); p.group(); for (let i = 0; i < 9; i++) p.add(0, T.THATCH, rect(-1.4 + p.rng() * 3, -0.2 + p.rng() * 1.4, -1 + p.rng() * 3, 0.2 + p.rng() * 1.4)); break;
  }
}


/** Zug der Leute von Edoras nach Helms Klamm: von rechts unten nach links oben, Reiter vorn und hinten. */
export function refugees(p) {
  p.group();
  for (let i = 0; i < 16; i++) p.add(0, T.SMOKE, blob(17 - i * 2.2 + p.rng() * 3, 6 - i * 0.95 + p.rng() * 1.5, 1 + p.rng() * 1.4, 0.6 + p.rng() * 0.7, 9, p.rng, 0.2));
  const at = (i) => [-17 + i * 2.3, -7.6 + i * 1.02];
  const row = ["rider", "walk", "cart", "walk", "walk", "wagon", "walk", "rider", "walk", "cart", "walk", "walk", "wagon", "walk", "rider"];
  const cloaks = [T.THATCH_D, T.BARK_L, T.ROOF_BD, T.LEAF_M, T.ROOF_RD, T.STONE];
  row.forEach((kind, i) => {
    const [x, y] = at(i), jx = (p.rng() - 0.5) * 1.2, jy = (p.rng() - 0.5) * 1.2;
    if (kind === "rider") rider(p, x, y, 0.72, -1, i % 2 ? T.BARK : T.BARK_L, T.LEAF_D, { spear: 5 });
    else if (kind === "cart") cart(p, x, y, 0.78, -1);
    else if (kind === "wagon") cart(p, x, y, 0.82, -1, T.WHITE_D);
    else {
      folk(p, x + jx, y + jy, 0.9, cloaks[i % 6], { lean: -1, hood: i % 3 ? T.BARK : undefined });
      folk(p, x + jx + 1.4, y + jy + 1.1, p.rng() < 0.5 ? 0.6 : 0.85, cloaks[(i + 2) % 6], { lean: -1 });
    }
  });
  oldStone(p, -19, -4.6, 1.3, 0.3);
}

/** Gräber der Reiter an den Furten: Hügel im Ring weißer Steine, darauf Speere und das Banner der Mark. */
export function fordMound(p) {
  tufts(p, 0, 1, 10, 2.4);
  mound(p, 0, 0, 7.6, 4.6);
  p.group();
  for (const [x, h, lean] of [[-4.8, 3.2, -0.8], [-3, 4, -0.3], [-1.2, 4.6, 0.2], [1.8, 4.2, 0.1], [3.4, 3.4, 0.5], [5, 3, 0.9]]) {
    const y = -4.4 * Math.sin(Math.acos(Math.min(0.98, Math.abs(x) / 7.6))) + 0.4;
    line(p, 0, T.BARK_D, [[x, y], [x + lean, y - h]], 0.24);
    p.add(1, T.STONE_L, [[x + lean - 0.3, y - h + 0.2], [x + lean * 1.15, y - h - 0.9], [x + lean + 0.3, y - h + 0.2]]);
  }
  p.group();
  line(p, 0, T.BARK_D, [[0.3, -4.3], [0.3, -11]], 0.3);
  shape(p, 1, T.LEAF_M, [[0.4, -10.9], [4.6, -10.4], [3.6, -9.4], [4.8, -8.4], [0.4, -8]], 0.16);
  line(p, 3, T.WHITE, chaikin([[1.1, -9], [1.9, -9.8], [2.8, -9.4], [3, -10.1]], 1, false), 0.42, 0.2); // das weiße Pferd
  p.group();
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * (0.02 + (0.96 * i) / 14), x = -Math.cos(a) * 9, y = 0.1 + Math.sin(a) * 2.2;
    shape(p, 0, T.WHITE_D, blob(x, y, 0.62, 0.5, 6, p.rng, 0.2), 0.14);
  }
  oldStone(p, 10.4, 1.6, 1, 0.3);
}

/** Kahlschlag vor Isengart: Stümpfe, Stapel, Sägebock und ein qualmender Meiler. */
export function lumberYard(p) {
  soil(p, 0, -0.5, 19, 7.4, T.EARTH);
  soil(p, 3, 0, 11, 4.2, T.HILL_D);
  for (const [x, y, k] of [[-14, -4, 1], [-9, -6, 0.8], [-2, -6.4, 1.1], [6, -5.6, 0.75], [13, -4.6, 0.95], [-16, 0.6, 0.85], [-11, -1.6, 1.15], [16, 0.4, 0.8], [-4.6, -2.4, 0.7], [9.6, -2.2, 1], [-8, 4.6, 0.9], [2.4, 5.6, 0.75], [13.4, 4, 1.05]]) stump(p, x, y, k);
  p.group(); // Meiler
  shape(p, 0, T.TOWER_M, domeRing(2, -0.6, 3.6, 3.4, 12), 0.24);
  p.add(2, T.TOWER_D, domeRing(2, -0.6, 3.6, 3.4, 12).filter(([x]) => x > 3).concat([[3.4, -0.6]]));
  p.add(3, T.LAVA, oval(1, -1.2, 0.5, 0.36, 7)); p.add(3, T.GLOW, oval(1, -1.2, 1, 0.7, 9));
  smoke(p, 2, -4.4, 1.2);
  log(p, -15, 3.4, 6.4, -0.08); log(p, -14.2, 2.2, 5.8, -0.08); log(p, -13.4, 1, 5, -0.08);
  log(p, 7.4, 2.4, 5.4, 0.24); log(p, -3.4, 3.6, 4.6, -0.3);
  p.group(); // Sägebock mit Stamm und Schrotsäge
  for (const x of [-6.6, -1.8]) { line(p, 0, T.BARK_D, [[x - 0.8, 1.6], [x + 0.5, -0.8]], 0.3); line(p, 0, T.BARK_D, [[x + 0.8, 1.6], [x - 0.5, -0.8]], 0.3); }
  log(p, -8.4, -0.6, 8, 0);
  p.group();
  shape(p, 0, T.STONE, [[-5.4, -3], [-2.8, -1.4], [-3, -0.8], [-5.6, -2.4]], 0.14);
  for (let i = 0; i < 6; i++) p.add(2, T.INK, [[-5.4 + i * 0.42, -2.3 + i * 0.25], [-5.2 + i * 0.42, -1.9 + i * 0.25], [-5 + i * 0.42, -2.05 + i * 0.25]]);
  cart(p, 11.6, 1.4, 0.95, 1);
  p.group(); for (let i = 0; i < 26; i++) p.add(0, T.THATCH, rect(...(() => { const x = -10 + p.rng() * 20, y = -3 + p.rng() * 8; return [x, y, x + 0.45, y + 0.24]; })()));
}

/** Ein Ent türmt Blöcke und Stämme quer in den Isen, davor staut sich das Wasser. */
export function entDam(p) {
  water(p, chaikin([[-10, -9], [-2, -11], [8, -9.4], [10, -4.6], [2, -2.6], [-8, -3.6]], 2), 0, -6.4, 8.4, 3.6);
  log(p, -9.6, -2.6, 7, 0.14, 1.1); log(p, 0.6, -1.8, 7.4, -0.2, 1.1);
  p.group();
  for (let i = 0; i < 17; i++) {
    const x = -9 + i * 1.15, y = -2.4 + Math.sin(i * 0.5) * 0.9 + (i % 2) * 0.9;
    shape(p, i % 2 ? 2 : 0, i % 3 ? T.STONE : T.STONE_L, blob(x, y, 1.25 + p.rng() * 0.5, 0.95 + p.rng() * 0.4, 7, p.rng, 0.22), 0.2);
  }
  ent(p, 9, 3.4, 0.62, true); ent(p, 12.4, 2.2, 0.55);
  p.group(); line(p, 0, T.WATER_L, chaikin([[-3, -0.6], [-4, 2], [-2.4, 4.4]], 2, false), 1.2, 0.5);
  rubble(p, -7, 2, 2.6, 5); tufts(p, 2, 3, 10, 2);
}

/** Ein Ent, etwa 12 Einheiten mal s hoch. carry: hält einen Felsblock. */
export function ent(p, x, y, s, carry = false) {
  const q = (dx, dy) => [x + dx * s, y + dy * s], w = (pts) => pts.map(([a, b]) => q(a, b));
  p.group(); p.add(0, T.SHADOW, oval(x + 0.6 * s, y, 2.2 * s, 0.42 * s));
  p.group();
  const limb = (pts, w0, w1) => { line(p, 0, T.INK, w(pts), (w0 + 0.24) * s, (w1 + 0.16) * s); line(p, 1, T.BARK, w(pts), w0 * s, w1 * s); };
  const twigs = (a, b, dir) => { for (const [c, d] of [[1, -0.5], [1.2, 0.1], [0.8, 0.6]]) limb([[a, b], [a + dir * c * 0.9, b + d]], 0.16, 0.05); }; // lange Zweigfinger
  if (carry) { limb([[-0.7, -8], [-2.6, -7.2], [-4, -7.8]], 0.62, 0.34); limb([[-0.7, -7], [-2.4, -5.6], [-4, -6]], 0.62, 0.34); }
  else { limb([[-0.8, -8], [-2, -6], [-2.1, -3.6]], 0.6, 0.26); twigs(-2.1, -3.6, -0.5); limb([[0.8, -8], [2.2, -7], [2.7, -8.8]], 0.6, 0.26); twigs(2.7, -8.8, 0.5); }
  shape(p, 2, T.BARK, w([[-2, 0.1], [-1.1, -0.5], [-0.8, -2.2], [-0.95, -5], [-1.15, -7.9], [-0.7, -8.8], [-0.75, -10.4], [-0.3, -11], [0.5, -10.9], [0.8, -10.2], [0.7, -8.8], [1.2, -7.9], [0.95, -5], [0.85, -2.2], [1.1, -0.5], [2.1, 0.1], [0.6, -0.15], [0.1, -2.6], [-0.5, -0.1]]), 0.2 * s);
  p.add(4, T.BARK_D, w([[0.2, -10.9], [0.5, -10.9], [0.8, -10.2], [0.7, -8.8], [1.2, -7.9], [0.95, -5], [0.85, -2.2], [1.1, -0.5], [2.1, 0.1], [0.6, -0.15], [0.3, -2.8], [0.5, -6]]));
  for (const [a, b] of [[-0.65, 0], [-0.25, 0.4], [0.12, 0.1]]) line(p, 5, T.HATCH, w([[a, -7.6 + b], [a - 0.1, -5], [a + 0.12, -2.8]]), 0.12 * s, 0.05 * s); // Rindenfurchen
  line(p, 6, T.INK, w([[-0.62, -9.95], [-0.12, -9.8]]), 0.2 * s, 0.1 * s); line(p, 6, T.INK, w([[0.2, -9.8], [0.68, -9.98]]), 0.2 * s, 0.1 * s); // Brauen
  line(p, 6, T.BARK_L, w([[0.02, -9.8], [-0.08, -9.05]]), 0.2 * s, 0.26 * s); // Nase wie ein Aststumpf
  for (let i = 0; i < 9; i++) { const a = -0.6 + i * 0.15; line(p, 7, [T.MOSS, T.ROCK_M, T.LEAF_D][i % 3], w([[a, -8.9], [a * 1.3, -7.6], [a * 0.7 + (p.rng() - 0.5) * 0.3, -6.4 - p.rng() * 0.9]]), 0.2 * s, 0.04 * s); } // Bart aus Zweigen und Moos
  p.group(); for (let i = 0; i < 9; i++) { const a = -0.6 + i * 0.15; line(p, 0, i % 3 ? T.BARK_D : T.MOSS, w([[a, -10.7], [a * 2 + (p.rng() - 0.5) * 0.4, -11.7 - p.rng() * 0.6]]), 0.16 * s, 0.03 * s); if (i % 2) p.add(1, T.LEAF_D, oval(...q(a * 2, -11.7 - p.rng() * 0.4), 0.26 * s, 0.13 * s, 6)); }
  if (carry) shape(p, 2, T.STONE_L, blob(...q(-4.7, -7), 1.3 * s, 1.15 * s, 7, p.rng, 0.2), 0.24);
}

/** Totenhügel vor Helms Klamm: aufgetürmte Steine über den Orks, ohne einen Halm. */
export function deathDown(p) {
  soil(p, 0, 0.4, 13, 4, T.HILL_L);
  p.group();
  const hill = chaikin([[-10, 0.6], [-7, -4], [-2.6, -7], [2, -6.6], [6.8, -3.6], [10, 0.6], [0, 2]], 1);
  shape(p, 0, T.ROCK_D, hill, 0.3);
  p.group();
  for (let i = 0; i < 46; i++) {
    const f = p.rng(), a = p.rng() - 0.5, y = 0.8 - f * 6.8, x = a * 18 * (1 - f * 0.86);
    shape(p, Math.floor(i / 12) * 2, x > 2 ? T.ROCK_D : i % 3 ? T.ROCK_M : T.STONE, blob(x, y, 0.9 + p.rng() * 0.6, 0.6 + p.rng() * 0.4, 6, p.rng, 0.25, p.rng()), 0.18);
  }
  p.group(); // zerbrochene Schilde und Speere der Belagerer
  for (const [x, y] of [[-11.4, 1.4], [8.4, 2.4], [11.6, 0.2]]) { shape(p, 0, T.TOWER_M, oval(x, y, 1.05, 0.7, 9), 0.16); p.add(2, T.WHITE, [[x - 0.2, y - 0.45], [x + 0.25, y - 0.45], [x + 0.12, y + 0.1], [x - 0.1, y + 0.1]]); }
  for (const [a, b] of [[[-9, 1.8], [-12.6, -0.8]], [[10, 1.6], [12, -2.4]]]) line(p, 1, T.BARK_D, [a, b], 0.24);
  for (const [x, y] of [[-0.4, -7.2], [5, -5]]) { p.group(); shape(p, 0, T.INK, [[x - 0.9, y], [x - 0.2, y - 0.8], [x + 0.6, y - 0.9], [x + 1.2, y - 0.6], [x + 0.6, y - 0.4], [x + 0.3, y], [x - 0.4, y + 0.1]], 0.06); line(p, 2, T.INK, [[x, y], [x, y + 0.6]], 0.14); }
}

/** Frisches Königsgrab unter Simbelmynë, davor der König und der Zauberer. */
export function freshBarrow(p) {
  tufts(p, -1, 1.4, 9, 2);
  mound(p, -1.4, 0, 6.6, 5);
  p.group(); // Steintor in den Hügel
  shape(p, 0, T.STONE_L, [[-3.8, 0.2], [-3.6, -2.8], [-1.4, -3.9], [0.8, -2.8], [1, 0.2]], 0.22);
  shape(p, 2, T.INK, [[-2.6, 0.2], [-2.5, -2], [-1.4, -2.7], [-0.3, -2], [-0.2, 0.2]], 0.1);
  line(p, 4, T.HATCH, [[-3.4, -2.6], [-1.4, -3.5], [0.6, -2.6]], 0.18);
  blossoms(p, -5, -1.8, 2.4, 1.4, 16); blossoms(p, 2.4, -1.6, 2, 1.4, 12); blossoms(p, -1.4, -4.4, 3, 0.6, 9);
  folk(p, 4.6, 1.6, 1.15, T.LEAF_D, { lean: -1.4 });
  p.add(2, T.GOLD, [[3.6, -2.1], [3.9, -2.6], [4.2, -2.2], [4.5, -2.6], [4.7, -2]]); // Stirnreif
  folk(p, 7.4, 2, 1.25, T.WHITE, { spear: 4.6, skin: T.SAND });
  blossoms(p, 3, 2, 3, 0.8, 8);
  oldStone(p, -9.4, 1.2, 1, 0.3);
}

/** Quellhall: eine Felsbucht unter dem Hang, Wasser fällt als Vorhang davor, zwei Steinschalen leuchten. */
export function wellingHall(p) {
  soil(p, 0, 4, 15, 4.6, T.GRASS_L); // freier, heller Boden vor dem Haus
  cliff(p, [[-10.6, 0.4], [-10, -5], [-7.6, -9], [-3.6, -10.6], [0.6, -9.8], [5, -10.8], [8.6, -8.2], [10.4, -3.8], [10.8, 0.4]], 1, ROCK_OF.rock);
  p.group(); // Grasnarbe und Gesträuch auf dem Hang
  for (const [x, y, rx] of [[-7.8, -8.8, 2.2], [-4.4, -10.5, 2.4], [-0.6, -10.2, 1.8], [3.6, -10.7, 2.3], [7.6, -9, 2.2]]) shape(p, 0, T.MOSS, blob(x, y, rx, 0.9, 11, p.rng, 0.25), 0.14);
  p.group(); // die Nische
  shape(p, 0, T.ROCK_D, chaikin([[-5.6, 0.2], [-5.4, -4.6], [-3.4, -7.4], [0, -8.2], [3.4, -7.4], [5.4, -4.6], [5.6, 0.2]], 1), 0.14);
  p.add(2, T.SHADOW, chaikin([[-4.4, 0.2], [-4.2, -4.2], [-2.4, -6.4], [0.4, -6.9], [3.2, -5.8], [4.4, -3], [4.4, 0.2]], 1));
  line(p, 3, T.ROCK_L, chaikin([[-4.6, -7], [-2, -8], [0.6, -8.3], [4.4, -7.2]], 2, false), 0.6, 0.3); // die Lippe
  p.group(); // der Wasservorhang
  p.add(0, T.WATER_L, [[-4.2, -7.6], [-2, -8.1], [0.6, -8.3], [3.8, -7.5], [4, -0.4], [-4.4, -0.4]], fx({ a: 0.38 }));
  for (let i = 0; i < 26; i++) {
    const f = (i + p.rng() * 0.8) / 26, x = -4.1 + f * 8, top = -8 + Math.abs(f - 0.55) * 1.3, s = p.rng() * 0.45, len = 0.35 + p.rng() * 0.6;
    const a = lerp(top, -0.4, s), b = lerp(top, -0.4, Math.min(1, s + len));
    line(p, 1, i % 3 ? T.WATER_L : T.FOAM, [[x, a], [x + (f - 0.5) * 0.16, (a + b) / 2], [x + (f - 0.5) * 0.34, b]], i % 3 ? 0.2 : 0.14, 0.06);
  }
  p.group(); // Becken und Abfluss
  shape(p, 0, T.WATER, chaikin([[-5.2, -0.3], [-2, -1.1], [2, -1.1], [5, -0.3], [2.4, 0.5], [0.8, 0.6], [1.6, 2], [3, 3.8], [1.2, 3.8], [-0.2, 2], [-0.8, 0.7], [-3.4, 0.5]], 1), 0.1);
  for (let i = 0; i < 16; i++) p.add(2, T.FOAM, blob(-4 + p.rng() * 8, -0.7 + p.rng() * 0.6, 0.25 + p.rng() * 0.45, 0.16 + p.rng() * 0.2, 8, p.rng, 0.2));
  line(p, 3, T.WATER_L, [[0, 0.4], [0.8, 2], [2, 3.6]], 0.2, 0.08);
  const trunk = (x, y, h, w, lean) => { // alter Stamm mit Wurzeln und einem Ast ins Dach
    p.group();
    const top = x + lean;
    line(p, 0, T.INK, [[top, y - h * 0.62], [top + lean * 1.3, y - h * 0.9], [top + lean * 2.4, y - h]], w * 0.9, 0.3);
    line(p, 1, T.BARK, [[top, y - h * 0.62], [top + lean * 1.3, y - h * 0.9], [top + lean * 2.4, y - h]], w * 0.6, 0.14);
    shape(p, 2, T.BARK, [[x - w * 1.3, y + 0.2], [x - w * 0.5, y - 1], [x - w * 0.34 + lean * 0.5, y - h * 0.55], [top - w * 0.3, y - h * 0.86], [top + w * 0.35, y - h * 0.86], [x + w * 0.45 + lean * 0.5, y - h * 0.55], [x + w * 0.55, y - 1], [x + w * 1.4, y + 0.3], [x + w * 0.3, y - 0.1]], 0.16);
    p.add(4, T.BARK_D, [[x + w * 0.05, y - 0.8], [x + lean * 0.5 + w * 0.05, y - h * 0.55], [top + w * 0.35, y - h * 0.86], [x + w * 0.45 + lean * 0.5, y - h * 0.55], [x + w * 0.55, y - 1], [x + w * 1.4, y + 0.3]]);
    line(p, 5, T.HATCH, [[x - w * 0.2, y - 1.2], [x - w * 0.1 + lean * 0.5, y - h * 0.5]], 0.14);
  };
  trunk(-7, -0.6, 10, 1, 0.5); trunk(7, -0.6, 10, 1, -0.5);
  trunk(-10.2, 1.6, 10.8, 1.3, 0.6); trunk(10.2, 1.6, 10.8, 1.3, -0.6);
  p.group(); // die Kronen beugen sich von beiden Seiten zum Dach: dunkler und dichter als der Wald ringsum
  const crown = [[-12, -9.4], [-9.8, -11.6], [-7, -12], [-4.2, -12.8], [12, -9.4], [9.8, -11.6], [7, -12], [4.2, -12.8], [-1.4, -13.2], [1.6, -13.4], [-8, -9.8], [8, -9.8], [-11, -10.6], [11, -10.6], [-5.6, -11.4], [5.6, -11.4]];
  foliage(p, 0, crown.map(([x, y]) => [x, y, 2.7, 2]), [T.LEAF_D, T.PINE_D, T.PINE_L], p.rng);
  const bowl = (x, y, glow, light) => { // weite Schale auf gedrungenem Fuß, das Wasser darin leuchtet
    p.group();
    p.add(0, glow, oval(x, y + 0.3, 3.6, 1.2), fx({ a: 0.8, soft: true }));
    for (const [w, h, a] of [[2, 3.2, 0.5], [1.5, 4.8, 0.4], [1, 6.2, 0.3]]) p.add(0, glow, [[x - 1.5, y - 2.9], [x - w, y - 2.9 - h * 0.6], [x - w * 0.3, y - 2.9 - h], [x + w * 0.4, y - 2.9 - h * 0.85], [x + w, y - 2.9 - h * 0.5], [x + 1.5, y - 2.9]], fx({ a, soft: true }));
    p.group();
    shape(p, 0, T.STONE, [[x - 1.1, y + 0.2], [x - 0.7, y - 0.4], [x - 0.6, y - 1.1], [x + 0.6, y - 1.1], [x + 0.7, y - 0.4], [x + 1.1, y + 0.2]], 0.16);
    shape(p, 2, T.STONE_L, chaikin([[x - 2.3, y - 2.9], [x - 1.9, y - 1.6], [x - 0.8, y - 0.9], [x + 0.8, y - 0.9], [x + 1.9, y - 1.6], [x + 2.3, y - 2.9]], 1, false), 0.16);
    p.add(4, T.STONE, chaikin([[x + 0.8, y - 2.8], [x + 2.2, y - 2.8], [x + 1.9, y - 1.6], [x + 0.8, y - 0.95]], 1));
    line(p, 5, T.HATCH, [[x - 1.9, y - 2.1], [x, y - 1.8], [x + 1.9, y - 2.1]], 0.14);
    shape(p, 6, T.STONE, oval(x, y - 2.9, 2.35, 0.62, 16), 0.12);
    p.add(8, light, oval(x, y - 2.9, 1.8, 0.4, 14));
    p.add(9, T.WHITE, oval(x - 0.4, y - 2.95, 0.8, 0.14, 8));
  };
  bowl(-4.6, 2.4, T.GLOW, T.GOLD); bowl(5, 2.4, T.GHOST_D, T.GHOST);
  tufts(p, 0, 2.6, 11, 1.4);
  ent(p, -13.4, 3.4, 0.52);
}

/** Treibgut vor dem zerbrochenen Tor, obenauf zwei Hobbits beim Rauchen. */
export function flotsam(p) {
  water(p, chaikin([[-12, -3.6], [-4, -5.6], [8, -4.8], [12.6, -1], [8, 2.6], [-6, 3], [-12.6, 0.6]], 2), 0, -1, 10.6, 3.6);
  const barrel = (x, y, k, tip) => {
    p.group();
    const ring = chaikin([[x - 1.3 * k, y - 0.6 * k], [x - 0.8 * k, y - 1.15 * k], [x + 0.8 * k, y - 1.15 * k], [x + 1.3 * k, y - 0.6 * k], [x + 0.8 * k, y], [x - 0.8 * k, y]], 1).map(([a, b]) => [a, b + (a - x) * tip]);
    shape(p, 0, T.BARK_L, ring, 0.18);
    for (const d of [-0.6, 0.6]) line(p, 2, T.BARK_D, [[x + d * k, y - 1.1 * k + d * tip * k], [x + d * k, y - 0.05 * k + d * tip * k]], 0.2);
  };
  barrel(-8.6, -1.4, 1, 0.15); barrel(-5.4, 1.6, 0.9, -0.2); barrel(8.6, 0.4, 1.05, 0.1); barrel(6.4, -2.6, 0.8, -0.1);
  log(p, -10.4, 1, 4.6, -0.3, 0.8); log(p, 3.6, 1.6, 5, 0.12, 0.8);
  p.group(); for (const [x, y, w, h] of [[-9.4, -3, 1.6, 1.2], [10, -2, 1.3, 1.1]]) { shape(p, 0, T.THATCH, rect(x, y - h, x + w, y), 0.16); line(p, 2, T.BARK_D, [[x, y - h], [x + w, y]], 0.14); }
  p.group(); // Blöcke vom Tor
  shape(p, 0, T.ROCK_M, [[-4, 0.6], [-3.6, -2.6], [-0.4, -3.2], [3.6, -2.8], [4.4, 0.4], [0, 1.2]], 0.24);
  p.add(2, T.ROCK_D, [[1.6, -3], [3.6, -2.8], [4.4, 0.4], [1.8, 0.9]]);
  folk(p, -1.8, -3.1, 0.66, T.LEAF_D, { sit: true, hair: T.BARK });
  folk(p, 1.4, -2.9, 0.66, T.THATCH_D, { sit: true, hair: T.THATCH_D, lean: -1 });
  p.group(); line(p, 0, T.BARK_D, [[-1.6, -4.2], [-0.8, -4.3]], 0.14); smoke(p, -0.7, -4.7, 0.34);
  barrel(-2.4, 3, 1, 0);
}

/** Schattenfell: der weiße Fürst der Rösser, Mähne und Schweif im Wind. */
export function shadowfax(p) {
  tufts(p, 0, 0.6, 7, 1.6);
  steed(p, 0, 0, 1.45, -1, T.WHITE, { mane: T.STONE, leg: T.WHITE_D, run: true });
  p.group();
  line(p, 0, T.STONE, chaikin([[-2.6, -6.8], [-1.2, -6.2], [0.6, -5.4]], 2, false), 0.5, 0.06);
  line(p, 0, T.STONE, chaikin([[-3.6, -6.9], [-2, -7], [-0.4, -6.4]], 2, false), 0.34, 0.05);
  oldStone(p, 7.6, 0.6, 0.9, -0.4);
}

/** Zerschnittene Fesseln, ein Blatt von Mallorn, Krumen und zwei kleine Fußspuren zum Wald. */
export function cutCords(p) {
  soil(p, 0, 0, 7.4, 3, T.HILL_L);
  p.group();
  for (const [x, y, r] of [[-2.8, 0.4, 1.4], [1.8, 1, 1.2]]) {
    const coil = Array.from({ length: 12 }, (_, i) => { const a = i * 0.55; return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55]; });
    line(p, 0, T.INK, coil, 0.56); line(p, 1, T.THATCH, coil, 0.32);
    line(p, 2, T.THATCH_D, [[x + r, y], [x + r + 1.1, y - 0.5]], 0.34, 0.1);
  }
  p.group();
  const leaf = chaikin([[-0.9, -0.9], [0.2, -2], [2, -1.5], [1, -0.4]], 2);
  shape(p, 0, T.GOLD, leaf, 0.2); line(p, 2, T.GOLD_D, [[-1.2, -0.7], [1.5, -1.5]], 0.16, 0.06);
  p.group(); for (let i = 0; i < 9; i++) p.add(0, T.WHITE, oval(0.2 + p.rng() * 2.4, -0.6 + p.rng() * 1.2, 0.18, 0.14, 5));
  p.group(); // bloße Füße, nach Nordwesten
  for (let i = 0; i < 8; i++) {
    const x = -2.4 - i * 0.66, y = -0.9 - i * 0.32 + (i % 2) * 0.7;
    p.add(0, T.HATCH, oval(x, y, 0.34, 0.22, 7));
    for (const d of [-0.18, 0.02, 0.22]) p.add(0, T.HATCH, oval(x - 0.42, y - 0.12 + d, 0.09, 0.08, 5));
  }
  oldStone(p, 5.6, -0.4, 0.7, 0.5);
}

/** An der Tür der Halle abgelegt: Speere, Schild, Axt, Bogen und ein langes Schwert. */
export function weaponRack(p) {
  soil(p, 0, 0, 7, 2, T.STONE);
  p.group();
  for (const x of [-4.6, 4.2]) line(p, 0, T.BARK_D, [[x, 0.4], [x, -3.4]], 0.6);
  line(p, 1, T.BARK, [[-5, -3], [4.6, -3]], 0.5);
  p.group();
  for (const x of [-3.6, -2.6]) { line(p, 0, T.BARK_L, [[x, 0.2], [x + 0.5, -7]], 0.24); p.add(1, T.STONE_L, [[x + 0.2, -6.8], [x + 0.6, -8.2], [x + 0.8, -6.8]]); }
  line(p, 2, T.BARK_D, [[-1.2, 0], [-0.4, -4.4]], 0.34); shape(p, 3, T.STONE, [[-0.9, -4.6], [0.2, -5], [0.7, -3.8], [-0.2, -3.6]], 0.14); // Axt
  line(p, 2, T.INK, [[1, -0.2], [2, -5]], 0.6); line(p, 3, T.STONE_L, [[1, -0.2], [1.9, -4.6]], 0.3); line(p, 3, T.GOLD, [[1.3, -4.6], [2.6, -4.3]], 0.3); // Schwert
  line(p, 2, T.BARK_L, chaikin([[2.8, 0], [4.4, -2.2], [3.6, -4.8]], 2, false), 0.3); line(p, 3, T.INK, [[2.8, 0], [3.6, -4.8]], 0.08); // Bogen
  shape(p, 4, T.LEAF_M, oval(-3.4, -0.9, 1.5, 1.4, 14), 0.2); p.add(6, T.GOLD, oval(-3.4, -0.9, 0.4, 0.38, 8));
  folk(p, 6.6, 0.8, 1.05, T.LEAF_D, { spear: 5, hood: T.GOLD_D, shield: T.LEAF_M });
}

/** Éowyn auf der Stufe vor Meduseld: schlank, im Profil, beide Hände auf dem Schwertknauf, das Haar im Wind. */
export function shieldmaiden(p) {
  soil(p, 0, 0.4, 7.4, 2, T.STONE);
  p.group(); // Stufen der Halle
  for (let i = 0; i < 3; i++) shape(p, i * 2, i % 2 ? T.STONE : T.STONE_L, rect(-6.4 + i * 1.1, 0.8 - (i + 1) * 0.8, -2.2 + i * 0.3, 0.8 - i * 0.8), 0.12);
  p.group(); // geschnitzter Pfosten
  shape(p, 0, T.BARK, rect(-5.3, -9.6, -4.4, -1.6), 0.14);
  for (let y = -8.8; y < -2; y += 1.2) line(p, 2, T.GOLD_D, [[-5.3, y], [-4.4, y - 0.6]], 0.14);
  line(p, 2, T.BARK_D, [[-5.4, -9.4], [-6.2, -10.4], [-6, -11]], 0.4, 0.18);
  p.group(); // Banner: weißes Pferd auf Grün, in Fetzen auslaufend
  line(p, 0, T.BARK_D, [[4.4, 0.2], [4.4, -12.4]], 0.28);
  shape(p, 1, T.LEAF_D, chaikin([[4.5, -12.2], [6.4, -12.6], [8.6, -11.8], [8, -11], [8.8, -10.2], [8.2, -9.2], [6.4, -9.6], [4.5, -9]], 1), 0.14);
  steed(p, 6.4, -9.9, 0.42, -1, T.WHITE, { run: true, mane: T.WHITE, leg: T.WHITE });
  p.group(); // Haar weht nach hinten
  for (const [dy, len, w] of [[0, 2.6, 0.42], [0.35, 3.1, 0.34], [0.8, 2.3, 0.28]]) line(p, 0, T.GOLD, chaikin([[-0.1, -8.3 + dy * 0.4], [-0.9, -7.5 + dy], [-1.5, -6.6 + dy], [-0.4 - len, -6.2 + dy * 1.4]], 2, false), w, 0.06);
  p.group(); // Kleid: enge Taille, weiter Saum in Falten
  shape(p, 0, T.WHITE, chaikin([[-0.55, -7.2], [0.4, -7.25], [0.62, -6.2], [0.34, -4.9], [0.7, -3], [1.35, -0.2], [0.5, 0.1], [-0.3, -0.2], [-1.5, 0.15], [-1.15, -2], [-0.55, -4.9], [-0.78, -6.3]], 1), 0.14);
  p.add(2, T.WHITE_D, chaikin([[0.2, -4.9], [0.7, -3], [1.35, -0.2], [0.5, 0.1], [0.25, -2.4]], 1));
  for (const pts of [[[-0.2, -4.7], [-0.5, -2.4], [-0.85, -0.1]], [[0.05, -4.2], [0, -2], [-0.1, -0.2]]]) line(p, 3, T.HATCH, pts, 0.1, 0.16);
  line(p, 4, T.GOLD_D, [[-0.55, -5], [0.36, -4.9]], 0.2); // Gürtel
  p.group(); // Kopf im Profil, Blick den Reitern nach
  shape(p, 0, T.SAND, [[-0.34, -8.15], [-0.16, -8.45], [0.16, -8.46], [0.36, -8.2], [0.38, -7.98], [0.54, -7.82], [0.34, -7.74], [0.3, -7.5], [0.06, -7.38], [-0.12, -7.55], [-0.14, -7.22], [-0.34, -7.25]], 0.08);
  p.add(2, T.GOLD, chaikin([[-0.5, -7.6], [-0.44, -8.4], [-0.02, -8.72], [0.36, -8.42], [0.3, -8.24], [-0.02, -8.3], [-0.18, -7.9], [-0.22, -7.3]], 1));
  p.group(); // Arme zum Schwert, langer offener Ärmel
  shape(p, 0, T.WHITE_D, chaikin([[-0.2, -6.9], [0.36, -6.7], [0.7, -5.6], [1.55, -5.35], [1.6, -4.95], [1.05, -4.1], [0.5, -5], [-0.1, -5.9]], 1), 0.1);
  line(p, 3, T.SAND, [[1.5, -5.2], [1.95, -5.15]], 0.3, 0.2);
  p.group(); // das Schwert, Spitze auf dem Stein
  line(p, 0, T.INK, [[2, -5], [2, 0.3]], 0.34, 0.14); line(p, 1, T.STONE_L, [[2, -4.8], [2, 0.1]], 0.2, 0.06);
  line(p, 2, T.GOLD_D, [[1.45, -4.75], [2.55, -4.75]], 0.22); line(p, 2, T.BARK_D, [[2, -4.8], [2, -5.6]], 0.24); p.add(3, T.GOLD, oval(2, -5.75, 0.22, 0.22, 8));
}

/** Koppel vor der Stadt: eine Stute mit Fohlen und ein Bursche mit Heu. */
export function foalPen(p) {
  tufts(p, 0, 0.6, 9, 3);
  const rail = (a, b) => { line(p, 1, T.BARK_L, [[a[0], a[1] - 1.6], [b[0], b[1] - 1.6]], 0.26); line(p, 1, T.BARK_L, [[a[0], a[1] - 0.8], [b[0], b[1] - 0.8]], 0.26); line(p, 2, T.BARK_D, [a, [a[0], a[1] - 2.1]], 0.4); };
  p.group(); for (let i = 0; i < 4; i++) rail([-9 + i * 4.5, -3.6], [-4.5 + i * 4.5, -3.6]);
  rail([9, -3.6], [10, 1.6]); rail([-9, -3.6], [-10, 1.6]);
  steed(p, -2.4, -0.6, 0.95, 1, T.BARK_L, { graze: true });
  steed(p, 3.6, 0.2, 0.55, -1, T.SAND, { run: true, mane: T.BARK_D });
  folk(p, 7.4, 0.2, 0.75, T.THATCH_D, {});
  shape(p, 8, T.THATCH, blob(6, 0.4, 1.3, 0.7, 9, p.rng, 0.3), 0.14);
  p.group(); for (let i = 0; i < 3; i++) rail([-10 + i * 6.6, 2.2], [-3.4 + i * 6.6, 2.2]);
  oldStone(p, 11, 2.4, 0.9, 0.3);
}

/** Die Grotten hinter der Klamm: im Höhlentor der Hornburg funkeln Kristalle. Steht im Bild von Helms Klamm (places.js). */
export function caveGlint(p, x, y) {
  p.group(); p.add(0, T.GLOW, oval(x, y - 1.7, 1.5, 1.8, 16));
  for (const [a, b, h, w, t] of [[-1.1, 0, 2, 0.34, T.GHOST], [-0.5, 0, 1.2, 0.3, T.WATER_L], [0.8, 0, 2.4, 0.38, T.WATER_L], [1.3, 0, 1.1, 0.26, T.WHITE], [0.2, 0, 0.8, 0.24, T.GHOST]]) shape(p, 2, t, [[x + a - w, y + b], [x + a - w * 0.7, y + b - h * 0.8], [x + a, y + b - h], [x + a + w * 0.7, y + b - h * 0.8], [x + a + w, y + b]], 0.08);
  for (const [a, b] of [[-0.7, -3], [0.4, -3.6], [1, -2.9]]) p.add(5, T.WHITE, [[x + a, y + b - 0.3], [x + a + 0.12, y + b], [x + a, y + b + 0.3], [x + a - 0.12, y + b]]);
  folk(p, x - 2.2, y, 0.55, T.ROOF_RD, { hood: T.STONE }); // der Zwerg am Eingang
}
