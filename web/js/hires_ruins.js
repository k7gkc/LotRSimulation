/**
 * Elbische Ruinen, vor allem in Eregion: Säulengang, Kuppelpavillon, Torbogen mit Stechpalmen, Brunnenhof, Turmstumpf
 * und Schmiedehalle. Eingebunden in hires_small.js, lokale Koordinaten wie dort.
 */

import { TONE as T, blob, chaikin, lerp } from "./hires_art.js";
import { MAT, archRing, column, domeRing, line, nature, oval, rect, rubble, shape, tufts, water } from "./hires_kit.js";

const between = (p, a, b) => a + p.rng() * (b - a);

/** Ranken und Moos auf Stein. */
function ivy(p, l, x, y, w, h, n = 5) { for (let i = 0; i < n; i++) p.add(l, i % 2 ? T.LEAF_D : T.LEAF_M, chaikin(blob(x + between(p, -w, w), y - p.rng() * h, between(p, 0.35, 0.8), between(p, 0.3, 0.6), 7, p.rng, 0.3), 1)); }
/** Umgestürzte Säule, in Trommeln zerbrochen. */
function fallen(p, x, y, n, s) {
  p.group(); for (let i = 0; i < n; i++) { const a = x + s * i * 1.75, b = y + i * 0.3 + (i % 2) * 0.12; p.add(0, T.SHADOW, oval(a + 0.3, b + 0.55, 0.95, 0.24, 9)); shape(p, 1, T.WHITE_D, [[a - 0.7, b - 0.55], [a + 0.6, b - 0.45], [a + 0.6, b + 0.5], [a - 0.7, b + 0.45]], 0.14); p.add(3, T.WHITE, rect(a - 0.62, b - 0.45, a + 0.55, b - 0.1)); shape(p, 4, T.STONE_L, oval(a + s * 0.62, b, 0.26, 0.5, 10), 0.12); }
}
/** Stechpalme, das Zeichen Eregions: dunkles Laub, rote Beeren. */
function holly(p, x, y, h) {
  nature(p, "tree_leaf_2", x, y, h * 0.7, h); p.group(); for (let i = 0; i < 6; i++) p.add(1, T.ROOF_R, oval(x + between(p, -0.17, 0.17) * h, y - h * between(p, 0.42, 0.62), 0.18, 0.18, 6));
}
function steps(p, w, n = 3) { p.group(); for (let i = n - 1; i >= 0; i--) { shape(p, (n - i) * 2, i % 2 ? T.STONE_L : T.WHITE_D, [[-w - i, i * 0.62], [-w - i + 0.4, i * 0.62 - 0.62], [w + i - 0.4, i * 0.62 - 0.62], [w + i, i * 0.62]], 0.14); } }

const KINDS = [
  (p, s) => { // Säulengang, zur Hälfte gestürzt
    steps(p, 8.6); const hs = [7.6, 7.4, 7.8, between(p, 3.4, 5), between(p, 1.6, 2.6)]; hs.forEach((h, i) => { p.group(); column(p, s * (-7 + i * 3.4), -0.8, 1.05, h); });
    p.panel(s * -3.4, -0.8, () => { p.group(); shape(p, 0, T.WHITE, [[s * -8.2, -9.4], [s * -8.2, -8], [s * 0.7, -8.1], [s * 1.5, -8.8], [s * 0.6, -9.5]], 0.2); p.add(2, T.WHITE_D, [[s * -8.2, -8.4], [s * -8.2, -8], [s * 0.7, -8.1], [s * 1, -8.4]]); for (let i = 0; i < 5; i++) p.add(3, T.STONE, archRing(s * (-7.4 + i * 1.7), -8.45, 0.9, 0.62)); });
    p.group(); ivy(p, 0, -s * 7, -0.8, 0.9, 7, 8); fallen(p, s * 4.6, 1.9, 3, s);
  },
  (p, s) => { // Rundtempel mit aufgebrochener Kuppel
    p.group(); shape(p, 0, T.WHITE_D, oval(0, 0.6, 7.6, 2.5, 24), 0.2); shape(p, 2, T.WHITE, oval(0, 0.1, 6.8, 2.1, 24), 0.16);
    for (const x of [-3.4, 0.4, 3.6]) { p.group(); column(p, x, -1.2, 0.75, 6.4); }
    p.card(0, 0.3, () => { p.group(); const d = domeRing(0, -7.2, 6, 4.4, 18), n = d.length; shape(p, 0, T.WHITE_D, [...(s > 0 ? d.slice(0, Math.ceil(n * 0.62)) : d.slice(Math.floor(n * 0.38))), [s * 1.2, -9.8], [s * 2.4, -8.6], [s * 1.6, -7.9]], 0.2);
    p.add(2, T.STONE_L, [[-s * 1.4, -11.2], [s * 0.6, -11.2], [s * 1.2, -9.8], [s * 1.6, -7.9], [-s * 0.6, -7.6]]); for (const u of [-4, -2]) line(p, 3, T.HATCH, chaikin([[s * u, -7.4], [s * u * 0.7, -9.6], [s * u * 0.2, -11.2]], 1, false), 0.15, 0.06);
    shape(p, 4, T.WHITE, [[-6.4, -7.9], [6.4, -7.9], [6.2, -7], [-6.2, -7]], 0.18); }, { fix: true });
    for (const x of [-5.4, -1.8, 2, 5.4]) { p.group(); column(p, x, 1 - Math.abs(x) * 0.1, 0.9, 7.6 - Math.abs(x) * 0.08); }
    p.group(); ivy(p, 0, s * 5.2, 0.4, 0.8, 6, 7); rubble(p, s * 6, 2.8, 3, 5, MAT.white);
  },
  (p, s) => { // Torbogen, zwei Stechpalmen stehen Wache
    p.group(); p.add(0, T.STONE_L, chaikin([[-3, 0.6], [-2.2, -0.6], [2.2, -0.6], [3, 0.6], [4.6, 4], [-4.2, 4]], 1)); for (let i = 0; i < 6; i++) line(p, 1, T.HATCH, [[-2.8 - i * 0.2, 0.4 + i * 0.6], [2.8 + i * 0.2, 0.5 + i * 0.6]], 0.12);
    p.group(); const a = archRing(0, 0.6, 11, 13.4), b = archRing(0, 0.6, 7, 10.8); shape(p, 0, T.WHITE, a.concat(b.slice().reverse()), 0.24); p.add(2, T.WHITE_D, archRing(0, 0.6, 7.8, 11.2).concat(b.slice().reverse()));
    for (let i = 1; i < 12; i++) { const w = (i / 12) * Math.PI, c = Math.cos(w), q = Math.sin(w); line(p, 3, T.HATCH, [[-c * 3.8, -6.6 - q * 3.8], [-c * 5.3, -7 - q * 5.4]], 0.13); } for (const y of [-1.6, -3.4, -5.2]) for (const k of [-1, 1]) line(p, 3, T.HATCH, [[k * 3.7, y], [k * 5.4, y - 0.1]], 0.13);
    shape(p, 4, T.WHITE, [[-0.8, -13.6], [0, -14.6], [0.8, -13.6], [0.5, -11.4], [-0.5, -11.4]], 0.16); p.add(6, T.GOLD_D, [[0, -13.8], [0.35, -12.9], [0, -12], [-0.35, -12.9]]);
    ivy(p, 5, s * 4.7, 0.2, 0.7, 8, 9); p.group(); shape(p, 0, T.WHITE_D, [[s * 6, 0.8], [s * 6, -3.4], [s * 7.4, -2.6], [s * 8.6, -3], [s * 9.4, -1], [s * 10.6, 0.8]], 0.2); holly(p, -8, 1.6, 7.6); holly(p, s * 9, 3, 6);
  },
  (p, s) => { // Brunnenhof mit Bildsäule
    p.group(); shape(p, 0, T.STONE_L, [[-10, 2.8], [-7.4, -3.4], [7.4, -3.4], [10, 2.8]], 0.2); for (const f of [0.2, 0.4, 0.6, 0.8]) line(p, 2, T.HATCH, [[lerp(-10, -7.4, f), lerp(2.8, -3.4, f)], [lerp(10, 7.4, f), lerp(2.8, -3.4, f)]], 0.12); for (const u of [-0.6, -0.2, 0.2, 0.6]) line(p, 2, T.HATCH, [[u * 10, 2.8], [u * 7.4, -3.4]], 0.12);
    for (const [x, h] of [[-7, 6.4], [-3.6, between(p, 2, 6)], [3.6, 6.6], [7, between(p, 1.6, 3)]]) { p.group(); column(p, x, -3, 0.9, h); }
    p.group(); shape(p, 0, T.WHITE, oval(0, 0.4, 4.6, 1.7, 22), 0.2); water(p, oval(0, 0.2, 3.8, 1.25, 20), 0, 0.2, 3.6, 1.1, 0.14);
    p.group(); shape(p, 0, T.WHITE_D, [[-0.9, 0.3], [-0.7, -1.6], [0.7, -1.6], [0.9, 0.3]], 0.16); shape(p, 2, T.WHITE, chaikin([[-0.9, -1.6], [-0.6, -4], [-0.75, -5.4], [-0.3, -6], [0.3, -6], [0.75, -5.4], [0.55, -4], [1, -1.6]], 1), 0.16); p.add(4, T.STONE_L, chaikin([[0.1, -1.6], [0.1, -5.8], [0.7, -5.4], [0.5, -4], [0.95, -1.6]], 1)); line(p, 4, T.WHITE, [[0.5, -5.3], [s * 1.8, -6.4]], 0.4, 0.26); // Kopf fehlt, die Hand hält noch den Hammer
    line(p, 5, T.STONE, [[s * 1.8, -5.8], [s * 1.9, -7.6]], 0.24); p.add(6, T.STONE, rect(Math.min(s * 1.3, s * 2.5), -8, Math.max(s * 1.3, s * 2.5), -7.3)); ivy(p, 6, 0, 0.6, 0.8, 1.6, 4); tufts(p, 0, 2.8, 9, 0.8); rubble(p, s * 8, 3.2, 3, 4, MAT.white);
  },
  (p, s) => { // Turmstumpf mit offener Wendeltreppe
    p.group(); const r = [[-3.6, 1], [-3, -9.6], [-2.2, -11.8], [-1.4, -10.4], [-0.6, -12.6], [0.4, -9.2], [1.4, -7.8], [2, -5], [3, -3.8], [3.5, 1]].map(([x, y]) => [s * x, y]); shape(p, 0, T.WHITE, r, 0.24);
    p.add(2, T.WHITE_D, [[0.9, 1], [1, -8.2], [1.4, -7.8], [2, -5], [3, -3.8], [3.5, 1]].map(([x, y]) => [s * x, y])); p.add(3, T.INK, chaikin([[-0.5, -11.4], [0.3, -9.2], [1.2, -7.6], [1.8, -5.2], [0.6, -5.4], [-0.6, -7.6]].map(([x, y]) => [s * x, y]), 1));
    for (let i = 0; i < 5; i++) p.add(4, T.STONE_L, [[-0.3 + i * 0.36, -8.8 + i * 0.72], [0.5 + i * 0.32, -8.4 + i * 0.72], [0.5 + i * 0.32, -8 + i * 0.72], [-0.3 + i * 0.36, -8.4 + i * 0.72]].map(([x, y]) => [s * x, y]));
    for (const y of [-2.4, -5.4]) { p.add(4, T.INK, archRing(-s * 1.6, y, 0.9, 1.9, true)); } line(p, 4, T.HATCH, [[-s * 3.3, -3.6], [s * 2.4, -3.8]], 0.2); line(p, 4, T.HATCH, [[-s * 3.1, -7.2], [-s * 0.8, -7.4]], 0.2); ivy(p, 5, -s * 2.6, 0.8, 0.6, 7, 8);
    p.group(); shape(p, 0, T.WHITE_D, [[4.4, 2.2], [4.8, -0.2], [8.8, 0.2], [10.6, 1.6], [9.4, 3]].map(([x, y]) => [s * x, y]), 0.2); for (const u of [5.8, 7.4, 8.8]) line(p, 2, T.HATCH, [[s * u, 0], [s * (u + 0.2), 2.6]], 0.13); p.add(2, T.INK, oval(s * 7.8, 1.4, 0.4, 0.8, 9)); rubble(p, s * 5, 3.6, 4, 5, MAT.white); holly(p, -s * 7.6, 1.8, 6.4);
  },
  (p, s) => { // Schmiedehalle: offene Wand, kalte Esse
    p.group(); shape(p, 0, T.WHITE_D, [[-8.6, -1], [-8.4, -7.6], [-6.4, -9.4], [-4.8, -8], [-2.6, -10.4], [0.4, -10.8], [2, -8.4], [4.6, -7.4], [6.4, -4.6], [8.2, -4], [8.6, -1]].map(([x, y]) => [s * x, y]), 0.22);
    for (const x of [-6, -2.4, 1.2]) { p.add(2, T.INK, archRing(s * x, -1.6, 1.9, 5.2, true)); p.add(3, T.LEAF_D, chaikin(blob(s * x, -2, 0.9, 0.7, 8, p.rng, 0.3), 1)); }
    p.group(); shape(p, 0, T.STONE_L, [[-9.4, 2], [-8.6, -1], [8.6, -1], [9.6, 2]], 0.18); for (const u of [-0.5, 0, 0.5]) line(p, 2, T.HATCH, [[u * 17, -1], [u * 19, 2]], 0.12);
    p.group(); shape(p, 0, T.STONE, [[s * 2.6, 0.8], [s * 2.8, -2.2], [s * 6.2, -2.2], [s * 6.4, 0.8]], 0.2); p.add(2, T.INK, archRing(s * 4.5, 0.7, 1.9, 1.9)); shape(p, 2, T.STONE_L, [[s * 3.2, -2.2], [s * 3.8, -6.6], [s * 5.2, -7.2], [s * 5.8, -2.2]], 0.18);
    p.group(); shape(p, 0, T.TOWER_M, [[-s * 2.8, 0.1], [-s * 1, 0], [-s * 0.4, 0.3], [-s * 1.3, 0.8], [-s * 1.4, 1.4], [-s * 0.9, 1.8], [-s * 2.7, 1.8], [-s * 2.2, 1.4], [-s * 2.3, 0.8]], 0.14); // Amboss
    column(p, -s * 7.6, 1.4, 0.9, between(p, 5, 7.4)); fallen(p, -s * 5.4, 2.9, 3, s); p.group(); ivy(p, 0, -s * 7, -1, 1.6, 6, 8); if (p.rng() < 0.6) holly(p, s * 10, 2.4, 6);
  },
];
/** Die Art wechselt mit dem Ort, damit Nachbarn verschieden sind. */
export function ruinElven(p, v, o) { tufts(p, 0, 0.8, 12, 3.8); KINDS[(Math.floor(o.x / 20) + 2 * Math.floor(o.y / 20)) % KINDS.length](p, p.rng() < 0.5 ? -1 : 1); }
