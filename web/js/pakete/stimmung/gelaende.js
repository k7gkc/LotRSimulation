/**
 * Kleine Geländeformen und Gehölze (Paket Stimmung): Felsnasen, alte Wälle, Kopfweiden, Birken, Ginster,
 * Wacholder, Hecken und Binsen. Sie füllen leere Flächen, ohne aufzufallen, und wachsen ohne Sockel aus dem Boden.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { foliage } from "../../hires_fine.js";
import { OLD, fallenBlocks, oldWall, outcrop, turf } from "../../hires_masonry.js";
import { any, blade, patch, r, side, spread } from "./boden.js";

const FAINT = fx({ a: 0.5 });
const shade = (p, x, y, w, h) => { p.group(); p.add(0, T.SHADOW, oval(x + w * 0.44, y + h * 0.2, w, h, 14)); };

/** Felsrippe, die in drei, vier Nasen aus der Grasnarbe tritt. */
export function rockRib(p, tones) {
  const s = side(p), n = 3 + Math.floor(p.rng() * 2);
  shade(p, 0.6, 0.3, 5.4, 0.7);
  const list = Array.from({ length: n }, (_, i) => [s * lerp(-4.2, 4, i / (n - 1)) + r(p, -0.5, 0.5), r(p, -0.5, 0.7), r(p, 2.4, 4.2), r(p, 1.3, 3)]).sort((a, b) => a[1] - b[1]);
  for (const [x, y, w, h] of list) outcrop(p, x, y, w, h, tones);
  turf(p, -5.4, 5.4, 0.9, 0.7);
}
/** Rest eines alten Grenzwalls: flacher Damm, oben ein paar Steine und Büsche. */
export function dyke(p) {
  const s = side(p), top = chaikin([[-9, 0.9], [-6.4, -0.8], [-2, -1.6], [2.4, -1.3], [6, -0.9], [9, 0.9]].map(([x, y]) => [s * x, y]), 2, false), foot = fx({ a: 0.7, foot: { y: 1.9, len: 2.8 } });
  shade(p, 0.6, 1, 8, 0.7); p.group();
  p.add(0, T.GRASS_L, [...top, [s * 7, 1.9], [s * -7, 1.9]], foot); p.add(1, T.HILL_D, [...top.filter(([x]) => x * s > 0.5), [s * 7, 1.9], [s * 1.5, 1.9]], fx({ a: 0.3, feather: 0.8 }));
  line(p, 1, T.INK, top.slice(3, -3).map(([x, y]) => [x, y - 0.04]), 0.09, 0.03, FAINT); // nur der Rücken bekommt einen feinen Strich
  for (let i = 0; i < 22; i++) { const x = r(p, -7, 7), y = r(p, -0.8, 0.7); line(p, 2, i % 3 ? T.HILL_D : T.HILL_L, [[x, y], [x + 0.15, y + r(p, 0.4, 0.9)]], 0.12, 0.03, FAINT); }
  if (p.rng() < 0.6) oldWall(p, s * 2 - 2, s * 2 + 1.8, -1.05, [[0, 0.6], [0.5, 1.2], [1, 0.6]], { course: 0.5, moss: 0.8 }); else fallenBlocks(p, s * 2, -0.9, 1.8, 4, OLD);
  bush(p, s * -4.4, -0.6, 1.5, [T.LEAF_M, T.LEAF_D, T.LEAF_L]); turf(p, -8, 8, 1.6, 0.8);
}
function bush(p, x, y, k, tones, small = false) { // small: ein Laubballen statt drei, für Reihen und Gruppen
  shade(p, x, y, k * 0.9, k * 0.18); p.group();
  foliage(p, 0, small ? [[x, y - k * 0.5, k * 0.98, k * 0.56]] : [[x - k * 0.45, y - k * 0.42, k * 0.62, k * 0.46], [x + k * 0.5, y - k * 0.4, k * 0.6, k * 0.42], [x, y - k * 0.66, k * 0.7, k * 0.5]], [...tones, T.BARK_D], p.rng);
}
/** Kopfweide: knorriger Stamm, daraus ein Schopf dünner Ruten. */
export function pollard(p) {
  const n = 1 + Math.floor(p.rng() * 2.4), s = side(p);
  for (let k = 0; k < n; k++) {
    const x = s * (k * 5.2 - (n - 1) * 2.6), y = (k % 2) * 0.6, h = r(p, 2.6, 3.4), l = r(p, -0.4, 0.4);
    shade(p, x, y, 2, 0.36); p.group();
    shape(p, 0, T.BARK, [[x - 0.95, y + 0.1], [x - 0.6, y - h * 0.4], [x + l - 0.95, y - h * 0.86], [x + l - 0.7, y - h * 1.08], [x + l + 0.7, y - h * 1.1], [x + l + 1, y - h * 0.84], [x + 0.62, y - h * 0.38], [x + 1, y + 0.1]], 0.13);
    p.add(2, T.BARK_D, [[x + 0.1, y], [x + 0.2, y - h * 0.5], [x + l + 0.2, y - h], [x + l + 0.95, y - h * 0.86], [x + 0.6, y - h * 0.38], [x + 0.95, y + 0.05]], fx({ a: 0.7 }));
    for (let i = 0; i < 3; i++) line(p, 3, T.INK, [[x + r(p, -0.4, 0.4), y - h * r(p, 0.1, 0.3)], [x + l * 0.6 + r(p, -0.4, 0.4), y - h * r(p, 0.5, 0.8)]], 0.1, 0.03, FAINT);
    for (let i = 0; i < 17; i++) {
      const a = lerp(-1.35, 1.35, i / 16) + r(p, -0.08, 0.08), len = r(p, 2.4, 3.8), bx = x + l + Math.sin(a) * 0.7, by = y - h * 1.02, tx = bx + Math.sin(a) * len, ty = by - Math.cos(a) * len * 0.85 + Math.abs(a) * 0.5;
      const mid = [lerp(bx, tx, 0.55) + Math.sin(a) * 0.2, lerp(by, ty, 0.55) - 0.35]; line(p, 4, T.BARK_L, [[bx, by], mid, [tx, ty]], 0.16, 0.04);
      for (let q = 0; q < 6; q++) { const f = 0.35 + q * 0.13, lx = lerp(bx, tx, f) + r(p, -0.25, 0.25), ly = lerp(by, ty, f) - Math.sin(f * Math.PI) * 0.35; p.add(5 + (q % 2), any(p, [T.LEAF_L, T.LEAF_M, T.LEAF_M, T.LEAF_D]), [[lx - 0.14, ly], [lx, ly - 0.12], [lx + 0.4 * Math.sign(a || 1), ly + 0.22], [lx, ly + 0.14]]); }
    }
  }
  turf(p, -4, 4, 0.5, 0.8);
}
/** Birkengruppe: weiße, leicht geneigte Stämme, lichtes Laub. */
export function birches(p, tones = [T.LEAF_L, T.LEAF_M, T.LEAF_Y]) {
  const list = spread(p, 3, 3.2, 0.9);
  for (const [x, y] of list) {
    const h = r(p, 6.4, 8.6), l = r(p, -0.9, 0.9), at = (f) => [x + l * f * f, y - h * f];
    shade(p, x, y, 1.9, 0.3); p.group();
    line(p, 0, T.INK, [at(0), at(0.4), at(0.8)], 0.52, 0.2); line(p, 1, T.WHITE_D, [at(0), at(0.4), at(0.8)], 0.38, 0.1);
    for (let i = 0; i < 7; i++) { const [bx, by] = at(r(p, 0.05, 0.6)); line(p, 2, T.INK, [[bx - 0.14, by], [bx + r(p, 0, 0.12), by + 0.03]], 0.09, 0.05); }
    for (const [f, k] of [[0.5, -1], [0.58, 1], [0.68, -0.7]]) { const [bx, by] = at(f); line(p, 1, T.BARK_D, [[bx, by], [bx + k * 0.7, by - 0.7], [bx + k * 1.3, by - 0.9]], 0.13, 0.04); }
    foliage(p, 3, [[at(0.62)[0] - 0.8, at(0.62)[1], 0.85, 0.7], [at(0.68)[0] + 0.75, at(0.68)[1], 0.85, 0.75], [at(0.86)[0], at(0.86)[1], 1.05, 1.15], [at(1)[0], at(1)[1], 0.6, 0.8]], [...tones, T.LEAF_D], p.rng);
  }
  turf(p, -3.6, 3.6, 0.8, 0.8);
}
/** Ginster oder Weißdorn: niedriger Strauch voller Blüten. */
export function broom(p, bloom = T.GOLD) {
  for (const [x, y] of spread(p, 3 + Math.floor(p.rng() * 3), 4.4, 1.2)) {
    const k = r(p, 1.1, 1.9); bush(p, x, y, k, [T.LEAF_D, T.PINE_D, T.LEAF_M], true);
    for (let i = 0; i < 16; i++) { const a = r(p, -2.9, -0.25), d = r(p, 0.3, 0.95); p.add(30, bloom, oval(x + Math.cos(a) * k * d, y - k * 0.42 + Math.sin(a) * k * 0.7 * d, 0.13, 0.11, 6)); }
  }
}
/** Wacholder: schmale dunkle Säulen, dazwischen Steine. */
export function juniper(p) {
  for (const [x, y] of spread(p, 3 + Math.floor(p.rng() * 3), 4, 1.2)) {
    const h = r(p, 2.6, 5), w = h * r(p, 0.17, 0.24); shade(p, x, y, w * 1.6, 0.26); p.group();
    foliage(p, 0, [[x, y - h * 0.24, w, h * 0.22], [x + r(p, -0.1, 0.1), y - h * 0.5, w * 0.9, h * 0.24], [x + r(p, -0.15, 0.15), y - h * 0.78, w * 0.58, h * 0.24]], [T.PINE_M, T.PINE_D, T.PINE_L, T.BARK_D], p.rng);
  }
  outcrop(p, side(p) * r(p, 2, 4), 0.9, r(p, 1.2, 2), r(p, 0.6, 1)); turf(p, -4, 4, 1, 0.6);
}
/** Lange, lückige Hecke, wie sie alte Feldränder nachzeichnet. */
export function hedge(p) {
  const s = side(p), tilt = r(p, -0.1, 0.1), gap = r(p, 0.3, 0.7);
  for (let i = 0; i < 9; i++) { const u = i / 8; if (Math.abs(u - gap) < 0.07) continue; bush(p, s * lerp(-7, 7, u) + r(p, -0.3, 0.3), (u - 0.5) * 14 * tilt + r(p, -0.2, 0.2), r(p, 1, 1.7), p.rng() < 0.3 ? [T.LEAF_L, T.LEAF_D, T.LEAF_Y] : [T.LEAF_M, T.LEAF_D, T.LEAF_L], true); }
  turf(p, -7.4, 7.4, 0.5, 0.7);
}
/** Feuchte Senke mit Binsenhorsten. */
export function rushes(p) {
  patch(p, 0, 0.2, 5, 1.5, T.HILL_D);
  for (const [x, y] of spread(p, 7, 4.8, 1.3)) { p.group(); for (let i = 0; i < 11; i++) { const d = r(p, -1, 1); blade(p, i % 3, x + d * 0.3, y, d * 0.9, r(p, 0.9, 2), any(p, [T.LEAF_D, T.GRASS, T.PINE_M, T.THATCH_D]), 0.12); } for (let i = 0; i < 2; i++) p.add(4, T.BARK, oval(x + r(p, -0.7, 0.7), y - r(p, 1, 1.7), 0.09, 0.2, 7)); }
}
/** Stück der alten Nordstraße: Platten, die aus dem Gras schauen. */
export function oldPaving(p) {
  const tilt = r(p, -0.12, 0.12); p.group();
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) {
    if (p.rng() < 0.38) continue;
    const x = -5.6 + i * 1.35 + (row % 2) * 0.6 + r(p, -0.1, 0.1), y = (row - 1) * 0.62 + x * tilt, w = r(p, 0.45, 0.6), j = () => r(p, -0.07, 0.07);
    const ring = [[x - w + j(), y - 0.2 + j()], [x + w * 0.9 + j(), y - 0.22 + j()], [x + w + j(), y + 0.2 + j()], [x - w * 0.9 + j(), y + 0.23 + j()]]; p.add(0, T.INK, ring.map(([a, b]) => [x + (a - x) * 1.1, y + (b - y) * 1.25]), FAINT); p.add(1, any(p, [T.STONE, T.STONE, T.STONE_L, T.ROCK_M]), ring, fx({ a: 0.85 }));
  }
  turf(p, -6, 6, 0, 0.6); turf(p, -5, 5, 1, 0.6);
}
