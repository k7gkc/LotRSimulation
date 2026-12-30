/**
 * Boden und Bewuchs der Gegenden (Paket Stimmung): Totholz, Moor, Heide, Wiesen, Geröll und die düsteren Reste in Mordor,
 * Angmar und dem Düsterwald. Jede Zeichnung ist ein Streu-Element, (0, 0) ist die Mitte der Grundlinie.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { column, line, oval, rect, rubble, shape, smoke } from "../../hires_kit.js";
import { bird } from "../../hires_figures.js";
import { foliage } from "../../hires_fine.js";
import { taper, windTufts } from "../landschaft/nature.js";

const SOFT = fx({ soft: true, a: 0.5 }), FAINT = fx({ a: 0.55 }), VEIL = fx({ soft: true, a: 0.8 });
export const r = (p, a, b) => a + p.rng() * (b - a);
export const any = (p, list) => list[Math.floor(p.rng() * list.length) % list.length];
export const side = (p) => (p.rng() < 0.5 ? -1 : 1);
/** Weicher Fleck am Boden, ohne Rand. */
export const patch = (p, x, y, rx, ry, tone, f = SOFT) => { p.group(); p.add(0, tone, chaikin(blob(x, y, rx, ry, 11, p.rng, 0.24), 1), f); };
/** Halm oder dünner Zweig. */
export const blade = (p, l, x, y, dx, h, tone, w = 0.13) => line(p, l, tone, [[x, y], [x + dx * 0.4, y - h * 0.6], [x + dx, y - h]], w, 0.03);
/** Punkte in einer Ellipse, von hinten nach vorn. */
export const spread = (p, n, rx, ry, x = 0, y = 0) => Array.from({ length: n }, () => { const a = p.rng() * Math.PI * 2, d = Math.sqrt(p.rng()); return [x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d]; }).sort((a, b) => a[1] - b[1]);
/** Stein mit heller Ober- und dunkler Schattenseite. */
export function stone(p, x, y, w, h, { l = T.ROCK_L, m = T.ROCK_M, d = T.ROCK_D, moss = null } = {}) {
  const e = w / 2, k = r(p, -0.18, 0.18) * w, top = [[x - e, y - h * 0.3], [x - e * 0.55, y - h * r(p, 0.75, 0.95)], [x + k, y - h], [x + e * 0.6, y - h * r(p, 0.6, 0.85)], [x + e, y - h * 0.25]];
  p.group();
  p.add(0, T.SHADOW, oval(x + e * 0.32, y + 0.04, e * 1.25, h * 0.2 + 0.14, 12));
  shape(p, 1, m, [...top, [x + e * 0.8, y], [x - e * 0.85, y]], 0.13);
  p.add(3, l, [top[0], top[1], top[2], [x + k * 0.5 - e * 0.1, y - h * 0.55]]);
  p.add(3, d, [top[2], top[3], top[4], [x + e * 0.8, y], [x + e * 0.15, y], [x + k * 0.5 + e * 0.15, y - h * 0.5]]);
  if (moss !== null) p.add(4, moss, chaikin([top[0], top[1], top[2], [x + k * 0.4, y - h * 0.78], [x - e * 0.5, y - h * 0.62]], 1), FAINT);
  if (w > 1.8) for (let i = 0, n = Math.round(w * 2.2); i < n; i++) blade(p, 5, x + lerp(-e * 0.95, e * 0.95, i / (n - 1)), y + r(p, 0.05, 0.2), r(p, -0.2, 0.3), r(p, 0.25, 0.65), m === T.ROCK_M && l === T.ROCK_L ? T.GRASS : d, 0.11); // der Fuß verschwindet im Boden
}

// ---------------------------------------------------------------------------------------------- Wald
/** Umgestürzter Stamm: Wurzelteller, abgebrochene Äste, Moos auf dem Rücken. o.dark für tote Wälder */
export function fallenTrunk(p, o = {}) {
  const s = side(p), len = r(p, 6, 9), tilt = r(p, -0.16, 0.16), w = r(p, 1.1, 1.6), bark = o.dark ? T.BARK_D : T.BARK, at = (f, d = 0) => [s * (f - 0.45) * len, f * len * tilt - w * 0.5 + d];
  patch(p, 0.4, 0.3, len * 0.6, 0.9, T.SHADOW);
  p.group();
  line(p, 0, T.INK, [at(0), at(0.5), at(1)], w + 0.26, w * 0.5 + 0.2); line(p, 1, bark, [at(0), at(0.5), at(1)], w, w * 0.5);
  line(p, 2, T.BARK_D, [at(0, w * 0.3), at(0.5, w * 0.24), at(1, w * 0.12)], w * 0.36, w * 0.14);
  for (const f of [0.18, 0.4, 0.63]) line(p, 3, T.HATCH, [at(f, -w * 0.18), at(f + 0.14, -w * 0.12)], 0.1, 0.05);
  const [x, y] = at(0);
  for (let i = 0; i < 7; i++) { const a = -1.7 + i * 0.56 + r(p, -0.15, 0.15), l = r(p, 0.9, 1.9); line(p, 1, T.BARK_D, [[x, y], [x - s * Math.cos(a) * l * 0.55 - s * 0.2, y + Math.sin(a) * l * 0.6], [x - s * Math.cos(a + 0.3) * l, y + Math.sin(a) * l]], 0.42, 0.08); }
  shape(p, 4, o.dark ? T.MORD_M : T.BARK_L, blob(x - s * 0.1, y, 0.45, w * 0.55, 8, p.rng, 0.1), 0.12);
  for (const f of [0.5, 0.72, 0.9]) if (p.rng() < 0.75) { const [bx, by] = at(f, -w * 0.3), h = r(p, 1, 2.2); line(p, 3, bark, [[bx, by], [bx + s * h * 0.4, by - h * 0.55], [bx + s * h * 0.5, by - h]], 0.28, 0.06); }
  for (let i = 0; i < 3; i++) { const [bx, by] = at(r(p, 0.1, 0.8), -w * 0.42); p.add(4, o.dark ? T.ASH : T.MOSS, blob(bx, by, r(p, 0.5, 1.1), 0.22, 7, p.rng, 0.25)); }
  if (o.fungi) for (let i = 0; i < 4; i++) { const [bx, by] = at(r(p, 0.2, 0.8), w * 0.05); p.add(5, T.WHITE_D, [[bx - 0.3, by], [bx - 0.18, by - 0.2], [bx + 0.18, by - 0.2], [bx + 0.3, by]]); }
}
/** Lichtung: heller Grasfleck mit Farn, Baumstumpf und ein paar Blüten. */
export function glade(p) {
  patch(p, 0, 0, 7, 2.6, T.GRASS_L); patch(p, -1, -0.2, 4, 1.4, T.GRASS_L);
  p.group();
  for (const [x, y] of spread(p, 16, 6, 2)) blade(p, 0, x, y, r(p, -0.3, 0.4), r(p, 0.6, 1.2), any(p, [T.LEAF_M, T.LEAF_L, T.GRASS]));
  for (const [x, y] of spread(p, 12, 5, 1.6)) p.add(1, any(p, [T.WHITE, T.WHITE, T.GOLD, T.ROOF_B]), oval(x, y - r(p, 0.5, 0.9), 0.17, 0.14, 6));
  if (p.rng() < 0.5) fern(p, side(p) * r(p, 4, 5.4), 0.6, 0.8);
}
/** Farnwedel, die aus einer Mitte überhängen. */
export function fern(p, x, y, k = 1, tone = T.LEAF_M) {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.2, y + 0.05, 1.5 * k, 0.3 * k, 9));
  for (let i = 0; i < 5; i++) {
    const a = lerp(-1.25, 1.25, i / 4) + r(p, -0.1, 0.1), l = (2.4 - Math.abs(a) * 0.5) * k, tip = [x + Math.sin(a) * l * 1.15, y - Math.cos(a) * l * 0.85 + Math.abs(a) * 0.5 * k], mid = [x + Math.sin(a) * l * 0.45, y - Math.cos(a) * l * 0.75];
    const c = chaikin([[x, y], mid, tip], 1, false);
    line(p, 1 + (i % 2), i % 2 ? T.LEAF_D : tone, c, 0.12 * k, 0.03);
    for (let j = 1; j < c.length - 1; j++) for (const d of [-1, 1]) { const [cx, cy] = c[j], q = (1 - j / c.length) * 0.62 * k; line(p, 1 + (i % 2), i % 2 ? T.LEAF_D : tone, [[cx, cy], [cx + d * q * 0.8, cy + q * 0.35]], 0.17 * k, 0.03); }
  }
}
export function ferns(p) { for (const [x, y] of [[-2.6, -0.5], [2.4, -0.3], [r(p, -0.6, 0.6), 0.6]]) fern(p, x, y, r(p, 0.65, 1.05), any(p, [T.LEAF_M, T.LEAF_L, T.GRASS])); }
/** Fahle Pilze im Halbkreis, im Düsterwald mit einem Schimmer. */
export function toadstools(p, o = {}) {
  if (o.glow) patch(p, 0, -0.3, 3.4, 1.4, T.MIST, VEIL);
  p.group();
  const n = 5 + Math.floor(p.rng() * 4), a0 = p.rng() * 6;
  const at = Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * 5; return [Math.cos(a) * r(p, 1.8, 2.7), Math.sin(a) * 0.95]; }).sort((a, b) => a[1] - b[1]);
  for (const [x, y] of at) {
    const h = r(p, 0.6, 1.4), w = h * r(p, 0.42, 0.6);
    line(p, 0, T.WHITE_D, [[x, y], [x + 0.05, y - h * 0.7]], 0.24, 0.2);
    shape(p, 1, o.cap ?? T.WHITE_D, chaikin([[x - w, y - h * 0.62], [x - w * 0.6, y - h], [x + w * 0.6, y - h], [x + w, y - h * 0.62], [x, y - h * 0.55]], 1), 0.1);
    p.add(3, T.SHADOW, [[x + w * 0.1, y - h * 0.98], [x + w * 0.65, y - h * 0.95], [x + w, y - h * 0.62], [x + w * 0.2, y - h * 0.6]]);
  }
}
/** Kokon der großen Spinnen: eingesponnene Beute zwischen zwei toten Stämmen, Fäden bis zum Boden. */
export function cocoon(p) {
  const s = side(p);
  p.group(); p.add(0, T.SHADOW, oval(0.6, 0.1, 4.2, 0.55, 12));
  for (const [x, h, l] of [[-3, r(p, 6, 8), 0.4], [3, r(p, 5, 7.4), -0.5]]) { line(p, 1, T.INK, [[x, 0.1], [x + l, -h * 0.5], [x + l * 0.4, -h]], 0.85, 0.3); line(p, 2, T.BARK_D, [[x, 0.1], [x + l, -h * 0.5], [x + l * 0.4, -h]], 0.62, 0.16); line(p, 2, T.BARK_D, [[x + l, -h * 0.6], [x + l - Math.sign(x) * 1.5, -h * 0.82]], 0.3, 0.05); }
  for (let i = 0; i < 6; i++) line(p, 3, T.WHITE_D, chaikin([[-2.8, -r(p, 2.4, 6)], [s * 0.4, -r(p, 2, 4)], [2.8, -r(p, 2.4, 5.4)]], 1, false), 0.07, 0.05, FAINT);
  const body = chaikin([[-0.8, -4.4], [0.1, -5], [0.9, -4.3], [1.05, -2.6], [0.5, -1], [-0.3, -0.9], [-0.95, -2.4]], 1).map(([x, y]) => [x + s * 0.3, y]);
  shape(p, 4, T.WHITE_D, body, 0.13); p.add(6, T.SHADOW, body.filter(([x]) => x > s * 0.3).concat([[s * 0.3 + 0.1, -2.6]]));
  for (let i = 0; i < 4; i++) line(p, 7, T.WHITE, [[s * 0.3 - 0.9, -4 + i * 0.85], [s * 0.3 + 0.9, -3.5 + i * 0.8]], 0.1);
}
/** Toter Baum mit Krähen. */
export function crowTree(p) {
  const s = side(p), h = r(p, 7, 9.5), sway = r(p, -0.7, 0.7);
  p.group(); p.add(0, T.SHADOW, oval(1, 0.1, 2.6, 0.4, 10));
  const limbs = [[[-0.2, 0.2], [sway * 0.4, -h * 0.4], [sway, -h]], [[sway * 0.4, -h * 0.42], [s * 1.8, -h * 0.6], [s * 3.3, -h * 0.72]], [[sway * 0.6, -h * 0.6], [-s * 1.5, -h * 0.74], [-s * 2.6, -h * 0.98]], [[s * 1.8, -h * 0.6], [s * 2.3, -h * 0.82]], [[sway * 0.8, -h * 0.78], [s * 1.2, -h * 0.98]]];
  limbs.forEach((l, i) => { line(p, 1, T.INK, l, i ? 0.5 : 1.15, 0.16); line(p, 2, i ? T.BARK_D : T.BARK, l, i ? 0.34 : 0.92, 0.07); });
  line(p, 3, T.BARK_D, [[0.25, 0.1], [sway * 0.4 + 0.2, -h * 0.4]], 0.3, 0.1);
  for (const q of [limbs[1][2], limbs[2][2], limbs[1][1]].slice(0, 1 + Math.floor(p.rng() * 3))) bird(p, q[0], q[1], r(p, 0.17, 0.21), side(p), T.TOWER_D);
}
/** Efeu und Wurzeln über einem Findling: der Alte Wald und Fangorn holen sich alles zurück. */
export function rootStone(p) {
  const w = r(p, 3.4, 5); stone(p, 0, 0, w, r(p, 2.2, 3.4), { moss: T.MOSS });
  p.group();
  for (const s of [-1, 1]) { line(p, 0, T.INK, chaikin([[s * 0.4, -2.6], [s * w * 0.42, -1.6], [s * w * 0.62, 0.2], [s * w * 0.95, 0.5]], 2, false), 0.62, 0.12); line(p, 1, T.BARK, chaikin([[s * 0.4, -2.6], [s * w * 0.42, -1.6], [s * w * 0.62, 0.2], [s * w * 0.95, 0.5]], 2, false), 0.42, 0.06); }
  foliage(p, 2, [[r(p, -1, 1), -2.7, 1.2, 0.55]], [T.LEAF_M, T.LEAF_D, T.LEAF_L], p.rng);
}

// ---------------------------------------------------------------------------------------------- Wiese, Heide, Moor
/** Blumenwiese, tones: Blütenfarben der Gegend. Die Blüten stehen in Schwaden, nicht gleichmäßig. */
export function meadow(p, tones, grass = T.LEAF_M) {
  patch(p, 0, 0, 7.4, 2.4, T.GRASS_L);
  for (let c = 0; c < 3; c++) {
    const cx = r(p, -5, 5), cy = r(p, -1.3, 1.3), tone = tones[c % tones.length];
    p.group();
    for (const [x, y] of spread(p, 6, 2.2, 0.8, cx, cy)) blade(p, 0, x, y + 0.2, r(p, -0.2, 0.4), r(p, 0.7, 1.4), grass);
    for (const [x, y] of spread(p, 11, 2.3, 0.75, cx, cy)) p.add(1, p.rng() < 0.8 ? tone : any(p, tones), oval(x, y - r(p, 0.5, 1.2), r(p, 0.15, 0.23), r(p, 0.12, 0.18), 6));
  }
}
/** Heidekraut mit Ginster und blankem Stein. */
export function heath(p, o = {}) {
  patch(p, 0, 0, 6.6, 2, o.soil ?? T.HILL_D);
  for (const [x, y] of spread(p, 9, 6, 1.6)) { // Horste aus feinen Zweigen, die Blüte sitzt an den Spitzen
    const k = r(p, 0.6, 1.25), n = Math.round(13 * k);
    p.group(); p.add(0, T.SHADOW, oval(x + 0.4 * k, y + 0.1, 1.3 * k, 0.28 * k, 10));
    p.add(1, T.LEAF_D, blob(x, y - 0.22 * k, 0.95 * k, 0.3 * k, 10, p.rng, 0.25), FAINT);
    for (let i = 0; i < n; i++) {
      const u = lerp(-1, 1, (i + p.rng()) / n), h = k * r(p, 0.6, 1.15) * (1 - u * u * 0.45), bx = x + u * 0.8 * k, tx = bx + u * 0.5 * k, ty = y - h;
      blade(p, 2 + (i % 2), bx, y + 0.08, tx - bx, h, any(p, [T.LEAF_D, T.LEAF_M, T.THATCH_D]), 0.12);
      if (i % 3) p.add(5, o.bloom ?? (i % 2 ? T.ROOF_RD : T.MORD_M), [[tx - 0.1, ty + 0.34 * k], [tx - 0.02, ty - 0.05], [tx + 0.12, ty + 0.3 * k]], fx({ a: 0.75 }));
    }
  }
  if (p.rng() < 0.5) stone(p, r(p, -4, 4), 0.9, r(p, 1.2, 2.2), r(p, 0.7, 1.3), { moss: T.MOSS });
}
/** Moorauge: schwarzes Wasser, schwimmender Rand, Wollgras und Binsen. o.light: ein Licht über dem Wasser */
export function bog(p, o = {}) {
  const w = r(p, 3.2, 5), h = w * r(p, 0.24, 0.34);
  patch(p, 0, 0, w * 1.45, h * 1.9, T.MOSS);
  p.group(); const ring = chaikin(blob(0, 0, w, h, 13, p.rng, 0.2), 2);
  p.add(0, T.EARTH, ring.map(([x, y]) => [x * 1.12, y * 1.25]), fx({ a: 0.4, feather: 0.8 })); // nasser Torfrand statt einer Kante
  p.add(1, o.water ?? T.WATER, ring, fx({ a: o.water ? 0.85 : 0.75, feather: 0.45 })); if (!o.water) p.add(2, T.MIRK_D, ring.map(([x, y]) => [x * 0.8 + w * 0.05, y * 0.7 + h * 0.08]), fx({ a: 0.4, feather: 0.5 }));
  p.add(3, T.WATER_L, chaikin(blob(-w * 0.25, -h * 0.25, w * 0.42, h * 0.2, 9, p.rng, 0.2), 1), FAINT);
  for (let i = 0; i < 3; i++) { const y = r(p, -h * 0.5, h * 0.6), x = r(p, -w * 0.5, w * 0.3); line(p, 3, T.FOAM, [[x, y], [x + r(p, 0.8, 1.8), y]], 0.08, 0.02, FAINT); }
  p.group();
  for (let i = 0; i < 22; i++) { const a = p.rng() * 6.28, q = r(p, 0.95, 1.2), x = Math.cos(a) * w * q, y = Math.sin(a) * h * q + 0.2; blade(p, 0, x, y, r(p, -0.4, 0.5), r(p, 0.8, 2), any(p, [T.LEAF_D, T.THATCH_D, T.MOSS])); }
  if (o.cotton) for (let i = 0; i < 6; i++) { const x = side(p) * r(p, 0.75, 1.15) * w, y = r(p, -0.4, 0.8), q = r(p, 1.2, 1.9); blade(p, 0, x, y, 0.2, q, T.LEAF_D, 0.09); p.add(1, T.WHITE, blob(x + 0.2, y - q, 0.24, 0.2, 6, p.rng, 0.2)); }
  if (o.light) { patch(p, 0.3, -1.3, 1.5, 1.2, T.MIST, VEIL); p.group(); p.add(0, T.GHOST, oval(0.3, -1.2, 0.24, 0.42, 8)); p.add(1, T.WHITE, oval(0.3, -1.12, 0.1, 0.2, 6)); }
}
/** Hohes Gras, vom Wind gekämmt. */
export function windGrass(p, tone = T.THATCH_D, back = T.GRASS_L) {
  patch(p, 0.4, 0, 6.4, 1.6, back); p.group();
  for (let row = 0; row < 3; row++) windTufts(p, row, r(p, -1, 1), row * 0.7 - 0.6, 5.4, 9, any(p, [tone, tone, T.LEAF_L]), 0.8, r(p, 1.3, 2));
}

// ---------------------------------------------------------------------------------------------- Stein
/** Geröllzunge am Bergfuß. */
export function scree(p, m) {
  patch(p, 0, 0.1, 6, 1.8, m?.d ?? T.ROCK_D);
  for (const [x, y] of spread(p, 9, 5.2, 1.5)) { const w = r(p, 0.6, 1.9) * (1 - Math.abs(x) / 12); stone(p, x, y, w, w * r(p, 0.55, 0.85), m); }
}
/** Findlinge, bemoost oder mit Schneehaube. */
export function boulders(p, o = {}) {
  const w = r(p, 3, 4.6); stone(p, 0, 0, w, w * r(p, 0.6, 0.85), o.m ?? { moss: T.MOSS });
  if (o.snow) { p.group(); p.add(0, T.SNOW, chaikin([[-w * 0.42, -w * 0.4], [-w * 0.2, -w * 0.72], [w * 0.1, -w * 0.78], [w * 0.34, -w * 0.52], [w * 0.1, -w * 0.5], [-w * 0.1, -w * 0.42]], 1)); }
  stone(p, side(p) * w * 0.72, 0.5, w * 0.42, w * 0.3, o.m ?? { moss: T.MOSS });
  if (!o.bare) { p.group(); for (let i = 0; i < 9; i++) blade(p, 0, r(p, -w, w), r(p, 0.2, 0.8), r(p, -0.2, 0.3), r(p, 0.5, 1), T.LEAF_D); }
}
/** Harscher Schnee auf Fels, mit Eiszapfen an der Windseite. */
export const frostRock = (p) => boulders(p, { m: { l: T.SNOW, m: T.ROCK_M, d: T.ROCK_D }, snow: true, bare: true });

// ---------------------------------------------------------------------------------------------- Dunkle Orte
/** Rest eines Kampfes: Schild, gebrochener Speer, Helm. Halb im Boden, von Gras oder Asche gefressen. */
export function relics(p, o = {}) {
  const s = side(p), rust = o.rust ?? T.ROOF_RD;
  patch(p, 0, 0.1, 4.6, 1.3, o.soil ?? T.EARTH); p.group();
  shape(p, 0, T.BARK_D, chaikin([[s * -2.9, 0.5], [s * -3.3, -0.6], [s * -2.4, -1.5], [s * -1.2, -1.3], [s * -0.8, -0.1], [s * -1.6, 0.6]], 1), 0.14);
  p.add(2, rust, oval(s * -2.1, -0.45, 0.42, 0.36, 9)); line(p, 2, T.HATCH, [[s * -3.1, -0.1], [s * -1, -0.6]], 0.12);
  line(p, 1, T.INK, [[s * 0.2, 0.5], [s * 1, -2.9]], 0.32, 0.26); line(p, 2, T.BARK, [[s * 0.2, 0.5], [s * 1, -2.9]], 0.2, 0.16);
  shape(p, 3, T.STONE, [[s * 0.85, -2.7], [s * 1.12, -3.9], [s * 1.3, -2.8]], 0.1);
  if (p.rng() < 0.7) { const x = s * 2.6; shape(p, 3, T.STONE, chaikin([[x - 0.8, 0.4], [x - 0.75, -0.5], [x, -1.1], [x + 0.75, -0.4], [x + 0.8, 0.4]], 1), 0.13); p.add(5, T.ROCK_D, [[x + 0.1, -0.95], [x + 0.7, -0.3], [x + 0.75, 0.35], [x + 0.2, 0.35]]); p.add(5, T.INK, rect(x - 0.55, -0.15, x + 0.1, 0.06)); }
  p.group(); for (let i = 0; i < 10; i++) blade(p, 0, r(p, -4, 4), r(p, 0.3, 0.9), r(p, -0.2, 0.3), r(p, 0.4, 1), o.grass ?? T.THATCH_D);
}
/** Warnpfahl der Orks: Knochen und Lumpen an einem schiefen Pfosten. */
export function warnPost(p) {
  const l = r(p, -0.7, 0.7), h = r(p, 5, 6.6);
  stone(p, r(p, -0.8, 0.8), 0.3, 1.7, 0.8, { l: T.ROCK_M, m: T.MORD_M, d: T.MORD_D });
  p.group(); line(p, 0, T.INK, [[0, 0.2], [l, -h]], 0.6, 0.4); line(p, 1, T.BARK_D, [[0, 0.2], [l, -h]], 0.4, 0.24);
  line(p, 1, T.BARK_D, [[l * 0.75 - 1.5, -h * 0.74], [l * 0.8 + 1.5, -h * 0.82]], 0.3, 0.24);
  for (const [x, len] of [[-1.3, 1.7], [-0.5, 1], [1.2, 2.1]]) p.add(2, x > 0 ? T.BARK : T.MORD_M, chaikin([[l * 0.78 + x - 0.3, -h * 0.78], [l * 0.78 + x + 0.35, -h * 0.8], [l * 0.78 + x + 0.3 + r(p, 0, 0.4), -h * 0.78 + len], [l * 0.78 + x - 0.05, -h * 0.78 + len * 0.8]], 1));
  const [x, y] = [l, -h - 0.2]; // Tierschädel mit Hörnern
  shape(p, 4, T.WHITE_D, chaikin([[x - 0.38, y - 0.4], [x + 0.36, y - 0.5], [x + 0.34, y + 0.05], [x + 0.2, y + 0.66], [x - 0.12, y + 0.7], [x - 0.3, y + 0.1]], 1), 0.1); p.add(6, T.SHADOW, [[x + 0.02, y - 0.45], [x + 0.36, y - 0.5], [x + 0.34, y + 0.05], [x + 0.2, y + 0.66], [x + 0.04, y + 0.68]]);
  for (const s of [-1, 1]) { line(p, 3, T.BARK, chaikin([[x + s * 0.3, y - 0.35], [x + s * 0.8, y - 0.4], [x + s * 1, y - (s > 0 ? 0.6 : 1)]], 1, false), 0.2, 0.05); p.add(7, T.INK, oval(x + s * 0.17, y - 0.12, 0.09, 0.12, 6)); }
}
/** Schlackehaufen mit glimmendem Riss. */
export function slag(p) {
  patch(p, 0.3, 0.2, 5, 1.5, T.MORD_D); p.group();
  const h = r(p, 1.8, 3), top = chaikin([[-4, 0.3], [-2.4, -h * 0.6], [-0.6, -h], [1, -h * 0.8], [2.6, -h * 0.45], [4.2, 0.4]], 1, false);
  shape(p, 0, T.MORD_M, [...top, [1, 0.7], [-2, 0.6]], 0.15); p.add(2, T.MORD_D, [[-0.4, -h], [1, -h * 0.8], [2.6, -h * 0.45], [4.2, 0.4], [1, 0.7], [0.5, -h * 0.3]]);
  for (let i = 0; i < 5; i++) p.add(3, T.ASH, blob(r(p, -2.8, 0.4), -r(p, 0, h * 0.6), 0.45, 0.26, 6, p.rng, 0.3));
  if (p.rng() < 0.7) { const c = [[-1.6, -0.1], [-0.7, -h * 0.35], [-0.9, -h * 0.55], [0.1, -h * 0.75]]; line(p, 4, T.LAVA, c, 0.34, 0.08); line(p, 5, T.LAVA_H, c, 0.13, 0.04); }
}
/** Erdspalte, aus der Rauch steigt. */
export function vent(p) {
  patch(p, 0, 0, 4.4, 1.4, T.ASH); p.group();
  shape(p, 0, T.MORD_D, taper([[-3, 0.2], [-1.2, -0.3], [0.4, 0.25], [2.9, -0.2]], 1), 0.12); p.add(2, T.LAVA, taper([[-2, 0.15], [-0.9, -0.2], [0.4, 0.2], [1.8, 0]], 0.42)); p.add(3, T.LAVA_H, taper([[-1.2, -0.08], [0.4, 0.16], [1, 0.08]], 0.18));
  smoke(p, r(p, -0.6, 0.6), -0.6, r(p, 0.7, 1.05));
}
/** Schwarzer Dorn, der im Ödland als Einziges wächst. */
export function blackThorn(p, tone = T.MORD_M) {
  p.group(); p.add(0, T.SHADOW, oval(0.4, 0.1, 3, 0.45, 10));
  for (let i = 0; i < 9; i++) {
    const a = lerp(-1.3, 1.3, i / 8) + r(p, -0.15, 0.15), l = r(p, 2, 3.8), q = [Math.sin(a) * l * 0.5 + r(p, -0.4, 0.4), -Math.cos(a) * l * 0.75], e = [Math.sin(a) * l * 1.05, -Math.cos(a) * l];
    line(p, 1, i % 2 ? T.INK : tone, chaikin([[r(p, -0.4, 0.4), 0.1], q, e], 1, false), 0.26, 0.04);
    for (const f of [0.45, 0.75]) { const x = e[0] * f, y = e[1] * f; line(p, 1, tone, [[x, y], [x + r(p, -0.5, 0.5), y - 0.45]], 0.12, 0.02); }
  }
}
/** Rissiger, toter Boden mit einem Rest Knochen. */
export function deadEarth(p, o = {}) {
  patch(p, 0, 0, 6.4, 2, o.soil ?? T.HILL_D); p.group();
  for (let i = 0; i < 6; i++) { const x = r(p, -4.6, 2.6), y = r(p, -1.2, 1.2), l = r(p, 1.2, 2.6); line(p, 0, T.HATCH, [[x, y], [x + l * 0.4, y + r(p, -0.4, 0.4)], [x + l, y + r(p, -0.3, 0.3)]], 0.16, 0.03); line(p, 0, T.HATCH, [[x + l * 0.4, y], [x + l * 0.6, y + side(p) * 0.6]], 0.11, 0.02); }
  if (o.bones && p.rng() < 0.6) { // Rippen
    const x = r(p, -2, 2); line(p, 1, T.WHITE_D, [[x - 1.7, 0.2], [x + 1.7, 0]], 0.22, 0.12);
    for (let i = 0; i < 5; i++) line(p, 2, T.WHITE, chaikin([[x - 1.4 + i * 0.65, 0.1], [x - 1.2 + i * 0.65, -0.9 - Math.sin(i / 4 * 3) * 0.7], [x - 0.8 + i * 0.65, -1.1 - Math.sin(i / 4 * 3) * 0.7]], 1, false), 0.18, 0.05);
  }
}
/** Bleiche Blumen im Morgultal, schön und falsch: Sie leuchten. */
export function paleFlowers(p) {
  patch(p, 0, -0.5, 5, 1.8, T.MIST, VEIL); p.group();
  for (const [x, y] of spread(p, 9, 4.4, 1.1)) {
    const h = r(p, 1.2, 2.4), dx = r(p, -0.5, 0.5); blade(p, 0, x, y, dx, h, T.GHOST_D, 0.16);
    for (const a of [-1, 0, 1]) p.add(1, a ? T.WHITE_D : T.WHITE, [[x + dx, y - h + 0.1], [x + dx + a * 0.42 - 0.14, y - h - 0.35], [x + dx + a * 0.5, y - h - 0.62 + Math.abs(a) * 0.25], [x + dx + a * 0.32 + 0.14, y - h - 0.25]]);
  }
}
/** Sockel und Säulenstumpf, halb im Boden. m: Steinfarbe */
export function brokenColumn(p, m) {
  const s = side(p), h = r(p, 2.6, 5); p.group(); p.add(0, T.SHADOW, oval(0.6, 0.1, 2.6, 0.5, 10));
  shape(p, 1, m.d, rect(-1.5, -0.7, 1.5, 0.1), 0.14); column(p, 0, -0.6, 1.5, h, m);
  shape(p, 5, m.l, [[-0.75, -h - 0.6], [-0.4, -h - 1.1], [0.1, -h - 0.7], [0.5, -h - 1.2], [0.75, -h - 0.5]], 0.12);
  shape(p, 5, m.l, [[s * 1.9, -0.6], [s * 4.8, -0.2], [s * 4.7, 0.8], [s * 1.9, 0.5]], 0.14); p.add(7, m.d, oval(s * 1.95, -0.05, 0.3, 0.56, 9));
  rubble(p, 0, 0.8, 3, 4, m);
}
