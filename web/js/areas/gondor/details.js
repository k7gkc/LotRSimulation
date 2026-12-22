/** Entdeckungen und Streu-Elemente, Bereich Rohan und Gondor. Felder und Regeln: ../README.md. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { TAU, cliff, domeRing, line, oval, rect, rubble, shape, smoke, soil, tufts } from "../../hires_kit.js";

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
function rauros(p) {
  cliff(p, [[-3.2, -13.4], [-2.8, -20], [-1.3, -23.6], [-0.5, -29.4], [1, -26], [1.8, -21], [3.6, -13.4]], 0.2, { l: T.ROCK_D, d: T.BARK_D, hi: T.ROCK_M }); // Tol Brandir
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

/** Galeere der Korsaren von der Seite, Bug nach links (s = -1) oder rechts. */
function galley(p, x, y, k, s) {
  const q = (dx, dy) => [x + dx * k * s, y + dy * k];
  const w = (pts) => pts.map(([a, b]) => q(a, b));
  p.group();
  for (let i = 0; i < 7; i++) line(p, 0, T.BARK_D, w([[-4 + i * 1.25, -0.8], [-5 + i * 1.25, 1.3]]), 0.24 * k, 0.12 * k); // Riemen
  p.group();
  shape(p, 0, T.TOWER_M, w([[-6.4, -3.4], [-5, -1.8], [3.6, -1.7], [6.6, -3], [8.2, -2.4], [5.6, -0.2], [4, 0.5], [-3.8, 0.5], [-5.4, -0.6]]), 0.24);
  p.add(2, T.TOWER_D, w([[-5.4, -0.6], [4.8, -0.6], [4, 0.5], [-3.8, 0.5]]));
  p.add(3, T.ROOF_R, w([[-5, -1.5], [4.6, -1.4], [4.5, -1], [-4.9, -1.1]]));
  shape(p, 2, T.TOWER_M, w([[-6.4, -3.4], [-6.8, -4.6], [-4.4, -4.4], [-4.2, -1.8]]), 0.18); // Heckaufbau
  for (const d of [-6, -5]) p.add(4, T.WINDOW, oval(...q(d, -3.3), 0.3 * k, 0.34 * k, 7)); // Hecklichter, nachts zu sehen
  p.group();
  line(p, 0, T.BARK_D, w([[0, -1.6], [0, -11.4]]), 0.45 * k);
  line(p, 1, T.BARK_D, w([[-4, -9.8], [4.2, -10.2]]), 0.3 * k);
  shape(p, 2, T.TOWER_D, w([[-3.8, -9.8], [4, -10.1], [4.6, -7], [3.6, -3.6], [-3.2, -3.4], [-2.6, -6.6]]), 0.2);
  for (const d of [-1.4, 1.2]) line(p, 4, T.ASH, w([[d, -9.8], [d + 0.7, -6.8], [d + 0.2, -3.6]]), 0.16 * k);
  p.add(4, T.ROOF_R, w([[0, -11.4], [2.8, -11], [1.6, -10.7], [2.6, -10.2], [0, -10.6]]));
}

function blackShips(p) {
  galley(p, -9, -6.6, 0.72, 1);
  galley(p, 9.4, -3.6, 0.82, 1);
  galley(p, -2, 1.4, 1, 1);
  p.group();
  for (const [x, y, w] of [[-2, 2.6, 7], [9.6, -2.6, 6], [-9, -5.8, 5]]) for (const d of [-0.5, 0.5]) line(p, 0, T.FOAM, [[x + d * w - 2, y + 0.2], [x + d * w, y - 0.1], [x + d * w + 2.2, y + 0.3]], 0.3, 0.08);
}

/** Scheiterhaufen der Uruk-hai am Waldrand, daneben der Grabhügel der Reiter mit ihren Speeren. */
function urukPyre(p) {
  soil(p, -3, -0.4, 8.4, 3.2, T.ASH);
  p.group();
  const heap = chaikin([[-8.6, 0.2], [-6.4, -2.8], [-3.6, -4.2], [-1, -2.8], [1.8, 0.2], [-2, 1], [-6, 0.9]], 1);
  shape(p, 0, T.TOWER_M, heap, 0.26);
  for (let i = 0; i < 18; i++) { const x = -7.4 + p.rng() * 7.6, y = -0.2 - p.rng() * 2.6 * (1 - Math.abs(x + 3.6) / 5.6); line(p, 2, i % 3 ? T.TOWER_D : T.ASH, [[x - 0.9, y + (p.rng() - 0.5)], [x + 0.9, y + (p.rng() - 0.5)]], 0.34, 0.18); }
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

/** Der sitzende Steinkönig am Scheideweg: Orks haben ihm einen rohen Kopf aufgesetzt, der alte liegt blumenbekränzt daneben. */
function crossroadsKing(p) {
  tufts(p, 0, 0.8, 8, 2);
  p.group();
  shape(p, 0, T.STONE, rect(-4.6, -2.2, 1.6, 0.6), 0.26);
  p.add(2, T.ROCK_D, rect(0, -2.2, 1.6, 0.6));
  shape(p, 2, T.STONE_L, rect(-4.2, -9.6, -2.8, -2.2), 0.24); // Lehne
  p.group(); // Sitzfigur ohne eigenen Kopf
  shape(p, 0, T.STONE_L, [[-3.2, -2.2], [-3.4, -8], [-2.4, -9.2], [-0.4, -9], [0.2, -7], [-0.4, -5.4], [1.4, -5.2], [1.6, -2.2], [0.6, -2.2], [0.4, -4], [-1.2, -4], [-1, -2.2]], 0.24);
  p.add(2, T.STONE, [[-1.4, -9.1], [-0.4, -9], [0.2, -7], [-0.4, -5.4], [-1.4, -5.6]]);
  line(p, 3, T.HATCH, [[-2.4, -8], [-2.2, -5.6], [-2.6, -2.6]], 0.16);
  line(p, 3, T.HATCH, [[-1.6, -6.6], [-0.2, -5.8], [1, -5]], 0.16);
  p.group(); // der rohe Ersatzkopf mit dem roten Auge
  shape(p, 0, T.ROCK_M, blob(-1.8, -10.4, 1.2, 1.25, 7, p.rng, 0.22), 0.22);
  p.add(2, T.ROOF_R, oval(-1.4, -10.5, 0.5, 0.3, 8));
  p.add(3, T.INK, rect(-1.48, -10.8, -1.32, -10.2));
  p.group(); // der alte Kopf, umgestürzt
  const head = chaikin([[2.6, -0.2], [2.6, -2.2], [4, -3.2], [5.6, -2.6], [6.2, -1], [5.4, 0.4], [3.6, 0.6]], 1);
  shape(p, 0, T.STONE_L, head, 0.26);
  p.add(2, T.STONE, [[4.8, -3], [5.6, -2.6], [6.2, -1], [5.4, 0.4], [4.4, 0.5], [5, -1.2]]);
  line(p, 3, T.INK, [[3.3, -1.4], [3.9, -1.2]], 0.2); line(p, 3, T.INK, [[4.5, -1.1], [5, -1]], 0.2);
  line(p, 3, T.HATCH, [[4.1, -1.4], [4.3, -0.4], [4, -0.2]], 0.16);
  for (let i = 0; i < 12; i++) { // Kranz aus Ranken und Blüten um die Stirn
    const a = Math.PI * (0.02 + 0.96 * (i / 11)), x = 4.4 - Math.cos(a) * 2, y = -1.9 - Math.sin(a) * 1.25;
    p.add(4, T.MOSS, oval(x, y, 0.45, 0.3, 7));
    p.add(5, i % 2 ? T.WHITE : T.GOLD, oval(x + 0.05, y - 0.15, 0.24, 0.22, 6));
  }
}

/** Púkel-Männer: hockende Steinfiguren an den Kehren des Weges, jede anders verwittert. */
function pukelMen(p) {
  const man = (x, y, k, lean) => {
    const q = (dx, dy) => [x + (dx + lean * -dy * 0.06) * k, y + dy * k];
    const w = (pts) => pts.map(([a, b]) => q(a, b));
    p.group();
    shape(p, 0, T.STONE, chaikin(w([[-2.2, 0], [-2.6, -1.4], [-1.4, -2], [-1.6, -3.4], [-0.9, -4.4], [0.9, -4.4], [1.6, -3.4], [1.4, -2], [2.6, -1.4], [2.2, 0]]), 1), 0.24);
    p.add(2, T.ROCK_D, w([[0.5, -4.3], [1.6, -3.4], [1.4, -2], [2.6, -1.4], [2.2, 0], [0.8, 0], [1.2, -2]]));
    line(p, 3, T.HATCH, w([[-1.5, -2], [-0.2, -1.1], [1.3, -1.9]]), 0.3, 0.3); // Arme über dem Bauch
    line(p, 3, T.HATCH, w([[-0.8, -3.5], [-0.2, -3.6]]), 0.22); line(p, 3, T.HATCH, w([[0.3, -3.6], [0.9, -3.5]]), 0.22);
    line(p, 3, T.HATCH, w([[-0.5, -2.7], [0.6, -2.7]]), 0.16);
    p.add(4, T.MOSS, blob(...q(-1.7, -1), 0.6 * k, 0.4 * k, 7, p.rng, 0.3));
  };
  line(p, 0, T.EARTH, chaikin([[-8, 2.4], [-2, 1], [4.6, -0.6], [1, -3.4], [-4, -4.6]], 2, false), 1.3, 0.8, fx({ a: 0.75, feather: 0.4 }));
  man(-3.6, -4.8, 0.82, -1);
  man(6.4, -0.2, 0.95, 1);
  man(-6.4, 1.4, 1.15, 0);
  rubble(p, -6, 1.8, 2.6, 5);
  tufts(p, 0, 0, 9, 3.6);
}

/** Niedergetrampelte Spur der Uruk-hai, darin eine Spange in Blattform. */
function elvenBrooch(p) {
  soil(p, 0, 0, 12, 2.6, T.EARTH);
  p.group();
  for (let i = 0; i < 30; i++) { // schwere Stiefel in zwei ungleichen Reihen, alle nach Westen
    const x = -11 + i * 0.76 + (p.rng() - 0.5) * 0.7, y = (i % 2 ? 0.9 : -0.8) + (p.rng() - 0.5) * 0.9 + Math.sin(x * 0.3) * 0.5;
    if (Math.abs(x) < 2.1) continue;
    p.add(0, T.HILL_D, oval(x, y, 0.62, 0.34, 8)); p.add(0, T.HILL_D, oval(x + 0.82, y + 0.03, 0.28, 0.25, 6));
  }
  tufts(p, -6, -1.6, 3.4, 0.9); tufts(p, 7, 1.6, 3, 0.8); tufts(p, 0, 0.6, 2.4, 0.9, T.LEAF_M);
  p.group(); // Die Spange liegt obenauf, in Tusche gefasst
  const leaf = chaikin([[-1.8, 0.3], [-0.6, -0.95], [0.8, -1.05], [2, -0.2], [0.7, 0.75], [-0.6, 0.75]], 2);
  shape(p, 0, T.WHITE, leaf, 0.45);
  p.add(2, T.LEAF_D, leaf.map(([x, y]) => [x * 0.74, y * 0.68 - 0.02]));
  line(p, 3, T.WHITE, [[-1.7, 0.25], [0, -0.05], [1.8, -0.2]], 0.18, 0.09);
  for (const x of [-0.4, 0.45]) for (const d of [-0.5, 0.45]) line(p, 3, T.WHITE, [[x - 0.25, -0.05], [x + 0.25, d - 0.05]], 0.12, 0.05);
  p.group(); // ein Funkeln
  const star = [[0, -1.5], [0.26, -0.26], [1.5, 0], [0.26, 0.26], [0, 1.5], [-0.26, 0.26], [-1.5, 0], [-0.26, -0.26]].map(([x, y]) => [x + 1.2, y - 1.3]);
  shape(p, 0, T.SNOW, star, 0.16);
}

/** Isengarts Raubbau: Stümpfe, gefällte Stämme, liegengebliebenes Werkzeug. */
function felled(p, v) {
  const stump = (x, y, k) => {
    p.group();
    shape(p, 0, T.BARK, [[x - 1.5 * k, y], [x - 0.9 * k, y - 0.4], [x - 0.8 * k, y - 1.7 * k], [x + 0.8 * k, y - 1.7 * k], [x + 0.9 * k, y - 0.4], [x + 1.6 * k, y + 0.1]], 0.2);
    p.add(2, T.BARK_D, [[x + 0.2 * k, y - 1.7 * k], [x + 0.8 * k, y - 1.7 * k], [x + 0.9 * k, y - 0.4], [x + 1.6 * k, y + 0.1], [x + 0.3 * k, y]]);
    shape(p, 3, T.THATCH, oval(x, y - 1.7 * k, 0.82 * k, 0.36 * k, 10), 0.14);
  };
  const log = (x, y, len, a) => {
    const c = Math.cos(a), d = Math.sin(a), e = [x + c * len, y + d * len];
    p.group();
    line(p, 0, T.INK, [[x, y], e], 1.6, 1.4);
    line(p, 1, T.BARK_L, [[x, y], e], 1.25, 1.05);
    line(p, 2, T.BARK_D, [[x, y + 0.34], [e[0], e[1] + 0.3]], 0.4, 0.3);
    shape(p, 3, T.THATCH, oval(x, y, 0.42, 0.66, 9), 0.12);
  };
  switch (v % 6) {
    case 0: stump(-1.6, 0, 1.1); stump(1.8, 0.8, 0.75); break;
    case 1: log(-3.2, 0.2, 6, -0.22); stump(2.6, 0.9, 0.8); break;
    case 2: stump(0, 0.2, 1.15); line(p, 6, T.BARK_L, [[0.2, -1.8], [2, -3.8]], 0.34); shape(p, 7, T.STONE, [[-0.4, -2.3], [0.5, -1.6], [0.9, -2.2], [0.3, -2.9]], 0.14); break;
    case 3: log(-3, 0.6, 5.4, -0.05); log(-2.4, -0.5, 4.8, -0.05); log(-2, -1.5, 4.2, -0.05); break;
    case 4: stump(-2, 0.4, 0.7); stump(0.6, -0.8, 0.95); stump(2.4, 0.7, 0.6); break;
    default: stump(-2.4, 0, 0.9); log(0, 0.9, 3.6, -0.5); p.group(); for (let i = 0; i < 9; i++) p.add(0, T.THATCH, rect(-1.4 + p.rng() * 3, -0.2 + p.rng() * 1.4, -1 + p.rng() * 3, 0.2 + p.rng() * 1.4)); break;
  }
}

function snowmanesHowe(p) {
  const foot = fx({ foot: { y: 0.6, len: 1.6 } });
  p.add(0, T.GRASS, domeRing(0, 0.6, 7, 4.4, 16), foot);
  p.add(1, T.HILL_D, [[2, 0.6], [3.4, -2.8], [5.6, -1.6], [7, 0.6]], foot);
  p.add(1, T.GRASS_L, chaikin([[-5, -1], [-2, -3.4], [1, -3.6], [-2, -2]], 2), foot);
  tufts(p, 0, -0.4, 6, 2);
  p.group();
  shape(p, 0, T.STONE_L, [[-1.1, -3.2], [-1, -6.6], [0, -7.4], [1, -6.6], [1.1, -3.2]], 0.26);
  line(p, 2, T.HATCH, [[-0.5, -5.6], [0.5, -5.6]], 0.14); line(p, 2, T.HATCH, [[-0.5, -4.8], [0.5, -4.8]], 0.14);
}

/** Pferd von der Seite. v bestimmt Fell, Blickrichtung und ob es grast. */
function horse(p, v) {
  const s = v % 2 ? 1 : -1, coat = [T.BARK, T.BARK_L, T.WHITE_D, T.BARK_D][v % 4], graze = v % 3 === 0;
  const at = (pts) => pts.map(([x, y]) => [x * s, y]);
  for (const x of [-1.9, -1.2, 1.3, 2]) line(p, 0, T.BARK_D, at([[x, -1.8], [x + 0.1, -0.9], [x, 0]]), 0.42, 0.26);
  p.group();
  shape(p, 0, coat, chaikin(at([[-2.6, -3], [-1, -3.4], [1, -3.2], [2.4, -3.3], [2.5, -1.9], [0.6, -1.5], [-1.4, -1.5], [-2.6, -2]]), 2), 0.2);
  const neck = graze ? [[1.8, -3.1], [3.4, -2], [4.2, -0.5], [3.7, -0.1], [3.1, -0.8], [1.9, -1.9]] : [[1.6, -3], [2.6, -5], [3.4, -5.4], [4.5, -4.4], [4.2, -4], [3.2, -4.2], [2.5, -2]];
  shape(p, 0, coat, chaikin(at(neck), 1), 0.2);
  line(p, 2, T.INK, at(graze ? [[1.9, -3.2], [3.4, -2.2], [4, -1]] : [[1.4, -3.3], [2.4, -5], [3.2, -5.5]]), 0.5, 0.2); // Mähne
  line(p, 2, T.INK, at([[-2.5, -3], [-3.3, -2.2], [-3.2, -1]]), 0.5, 0.12);
}

export const DETAILS = [
  {
    id: "gondor-rauros", x: 4031, y: 1680, stage: 1, scale: 0.85, up: 31, down: 3.5, half: 20, clear: true, on: "any",
    name_de: "Die Rauros-Fälle", name_en: "Falls of Rauros",
    text_de: "Hier stürzt der Anduin vom Nen Hithoel in die Tiefe. An der Kante ragt der unbetretene Felsen Tol Brandir, und eine alte Treppe führt am Ufer um den Fall herum.",
    text_en: "Here the Anduin plunges from Nen Hithoel. On the brink stands the untrodden rock of Tol Brandir, and an ancient stair leads down the bank around the fall.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 9 und 10", draw: rauros,
  },
  {
    id: "gondor-schwarze-schiffe", x: 4070, y: 2050, stage: 1, scale: 0.62, up: 16, down: 4, half: 17, on: "water", days: [166, 173],
    name_de: "Die schwarzen Schiffe", name_en: "The Black Ships",
    text_de: "Die Flotte der Korsaren aus Umbar liegt vor Pelargir und bedroht die alte Hafenstadt. Bald wird sie unter anderen Herren den Fluss hinauffahren.",
    text_en: "The fleet of the Corsairs of Umbar lies off Pelargir and threatens the old harbour city. Soon it will sail up the river under new masters.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 6 und 9", draw: blackShips,
  },
  {
    id: "gondor-uruk-haufen", x: 3668, y: 1601, stage: 2, scale: 0.75, up: 14, down: 2.5, half: 11.5, clear: true, days: [159, 560],
    name_de: "Der verbrannte Haufen", name_en: "The Burned Pile",
    text_de: "Éomers Reiter haben die Uruk-hai am Rand von Fangorn gestellt. Noch raucht der Scheiterhaufen. Ihre eigenen Toten ruhen daneben unter einem Hügel voller Speere.",
    text_en: "Éomer's riders caught the Uruk-hai at the eaves of Fangorn. The pyre still smokes. Their own dead lie close by under a mound set with spears.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 2", draw: urukPyre,
  },
  {
    id: "gondor-scheideweg", x: 4157, y: 1876, stage: 3, scale: 0.95, up: 12, down: 2.5, half: 8, clear: true,
    name_de: "Der König am Scheideweg", name_en: "The King at the Cross-roads",
    text_de: "Orks haben dem steinernen König den Kopf abgeschlagen und einen groben Klotz mit rotem Auge aufgesetzt. Das alte Haupt liegt im Gras, und Ranken haben es bekränzt.",
    text_en: "Orcs struck off the stone king's head and set a rough lump with a red eye in its place. The old head lies in the grass, and trailing flowers have crowned it.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 7", draw: crossroadsKing,
  },
  {
    id: "gondor-pukel-maenner", x: 3691, y: 1722, stage: 3, scale: 0.95, up: 10, down: 3, half: 10, clear: true,
    name_de: "Die Púkel-Männer", name_en: "The Púkel-men",
    text_de: "An den Kehren des Weges nach Dunharg hocken steinerne Gestalten, älter als Rohan. Wer sie gemacht hat, weiß in der Mark niemand mehr.",
    text_en: "Squat stone figures sit at the turns of the road to Dunharrow, older than Rohan itself. No one in the Mark remembers who made them.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 3", draw: pukelMen,
  },
  {
    id: "gondor-elbenbrosche", x: 3784, y: 1584, stage: 4, scale: 0.65, up: 3.5, down: 3, half: 14, flat: true, days: [157, 161],
    name_de: "Eine Spange im Gras", name_en: "A Brooch in the Grass",
    text_de: "Mitten in der Spur der Uruk-hai liegt eine Spange wie ein grünes Blatt. Ein Gefangener hat sie fallen lassen, als Zeichen für alle, die ihm folgen.",
    text_en: "In the middle of the Uruk trail lies a brooch like a green leaf. A captive let it fall as a sign for those who might follow.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 2", draw: elvenBrooch,
  },
  {
    id: "gondor-schneemaehnes-grab", x: 4124, y: 1856, stage: 3, scale: 0.55, up: 8, down: 1.5, half: 7.5, clear: true, days: [176, 100000],
    name_de: "Schneemähnes Grab", name_en: "Snowmane's Howe",
    text_de: "Nach der Schlacht auf dem Pelennor wurde hier König Théodens Pferd begraben. Auf dem Hügel wächst das Gras besonders grün.",
    text_en: "King Théoden's horse was buried here after the battle on the Pelennor. The grass grows greener on this mound.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 6", draw: snowmanesHowe,
  },
];

export const SCATTER = [
  { id: "gondor-stuempfe", stage: 3, every: 13, scale: 0.85, up: 4.5, half: 3.6, shapes: [[3508, 1566, 30, 44], [3552, 1556, 34, 40], [3604, 1552, 42, 30], [3586, 1590, 46, 24]], variants: 12, draw: felled },
  { id: "gondor-pferde", stage: 2, every: 38, scale: 0.7, up: 5.6, half: 4, shapes: [[3850, 1625, 170, 62]], variants: 12, draw: horse },
];
