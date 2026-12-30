/**
 * Der Stein von Erech (solid_erech.js): eine schwarze Kugel, halb in der Kuppe eines kahlen Hügels versunken, mannshoch und allein.
 * Der Hügel ist nur eine flache Welle in der Wiese, sein Fuß läuft ohne Rand aus. In der Nacht des Schwurs steht die Schar der
 * Toten ringsum auf dem Boden der Karte. Maße in Daten-Pixeln um den Ort aus orte/natur.js.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, soften } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";
import { shrub } from "./solid_harbour.js";

const HIGH = 0.8, BALL = 0.72, FLAT = 0.72; // schräg von oben gesehen wirkt eine wahre Kugel wie ein Ei, deshalb ist sie flacher
const noise = noiseOf(dice(3320));
/** Halbmesser des Hügels: nach Westen etwas weiter. Im Osten läuft er unter dem Weg aus, dort ist er so flach, dass der Weg sichtbar bleibt. */
const wide = (a) => 6.2 - 0.9 * Math.cos(a) - 0.2 * Math.cos(2 * a) + noise(Math.cos(a) * 1.7 + 9, Math.sin(a) * 1.7 + 4) * 1.1;
/** Höhe des Hügels: breite Kuppe, die flach ausläuft. */
const hill = (x, y) => { const d = Math.hypot(x, y) / wide(Math.atan2(y, x)); if (d >= 1) return 0; const t = 0.5 + 0.5 * Math.cos(d * Math.PI); return HIGH * t ** 1.25 + noise(x * 0.7, y * 0.7 + 30) * 0.07 * t; };

export function buildErech(plain = false) {
  const b = new Solid(), n = plain ? 20 : 48, R = plain ? 7 : 15, first = b.data.length;
  const at = (k) => Array.from({ length: n }, (_, i) => { const a = ((i + (k % 2) * 0.5) / n) * TAU, q = wide(a) * (1 - k / (R + 0.35)), x = Math.cos(a) * q, y = Math.sin(a) * q; return [x, y, k ? hill(x, y) : -0.02]; });
  const rows = [at(0).map(([x, y]) => [x * 1.16, y * 1.16, -0.62]), ...Array.from({ length: R + 1 }, (_, k) => at(k))]; // der äußerste Ring sinkt unter die Wiese, so blendet das Gras ganz aus
  b.loft(rows, { stuff: STUFF.GREEN, edge: EDGE.NONE }).cap(rows.at(-1), STUFF.GREEN);
  const e = 0.2; soften(b, first, (x, y) => [(hill(x + e, y) - hill(x - e, y)) / (2 * e), (hill(x, y + e) - hill(x, y - e)) / (2 * e)]);
  if (plain) return b;
  const rng = dice(61); // verwitterte Brocken im Hang und in der Wiese davor
  for (let i = 0; i < 22; i++) { const a = rng() * TAU, d = (0.28 + rng() * 0.8) * wide(a), x = Math.cos(a) * d, y = Math.sin(a) * d; if (x < 2.7) boulder(b, [x, y, hill(x, y) - 0.03], 0.06 + rng() * 0.1, rng); }
  return b;
}

/** Niedriges Gestrüpp am Auslauf des Hügels, ein eigener Körper, weil es nicht im Boden verblassen darf. */
export function buildErechScrub(plain = false) {
  const b = new Solid(), rng = dice(88);
  for (let i = 0; i < (plain ? 8 : 20); i++) { const a = rng() * TAU, d = (0.72 + rng() * 0.36) * wide(a), x = Math.cos(a) * d, y = Math.sin(a) * d; if (x < 2.6) shrub(b, [x, y], 0.1 + rng() * 0.12, rng); }
  return b;
}

/** Der Stein, ein eigener Körper mit weichem Licht. Er sinkt etwas schief in die Erde, um ihn liegt ein Kranz nackten Bodens. */
export function buildErechStone(plain = false) {
  const b = new Solid(), n = plain ? 10 : 22, m = plain ? 5 : 11, z0 = hill(0, 0) - 0.04, first = b.data.length;
  const at = (k) => { const a = -0.42 + (k / m) * (Math.PI / 2 + 0.42 - 0.04); return ring(n, BALL * Math.cos(a), z0 + BALL * FLAT * Math.sin(a)); };
  const rows = Array.from({ length: m + 1 }, (_, k) => at(k));
  b.loft(rows, { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(rows.at(-1), STUFF.STONE);
  for (let o = first; o < b.data.length; o += STRIDE) { const v = [b.data[o], b.data[o + 1], (b.data[o + 2] - z0) / FLAT], l = Math.hypot(...v) || 1; for (let i = 0; i < 3; i++) b.data[o + 3 + i] = v[i] / l; }
  const bare = (r, up) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, q = r * (1 + noise(Math.cos(a) * 1.4 + 20, Math.sin(a) * 1.4 + r) * 0.4), x = Math.cos(a) * q, y = Math.sin(a) * q; return [x, y, hill(x, y) + up]; });
  b.loft([bare(1.08, -0.02), bare(0.9, 0.03), bare(0.55, 0.06)], { stuff: STUFF.WALL, edge: EDGE.NONE });
  return b;
}

/**
 * Die Schar am Stein: bleiche Gestalten in lockeren Reihen rings um den Hügel, alle zum Stein gewandt, mit den Füßen auf dem Boden.
 * STONE Tuch, ROCK Speere, dazu am Stein der Träger mit dem dunklen Banner (WALL, ROOF).
 */
export function buildErechHost(plain = false) {
  const b = new Solid(), rng = dice(3019), n = plain ? 4 : 6;
  const shade = (x, y, z, high, cloth) => {
    const a = Math.atan2(-y, -x), c = Math.cos(a), s = Math.sin(a);
    const at = (w, d, h) => Array.from({ length: n }, (_, i) => { const q = (i / n) * TAU, v = Math.cos(q) * d * high, u = Math.sin(q) * w * high; return [x + c * v - s * u, y + s * v + c * u, z + h * high]; }); // breite Schultern, von der Seite schmal
    b.loft([at(0.17, 0.15, -0.04), at(0.13, 0.1, 0.45), at(0.19, 0.1, 0.76), at(0.06, 0.06, 0.85)], { stuff: cloth, edge: EDGE.NONE }).loft([at(0.05, 0.05, 0.83), at(0.085, 0.09, 0.92), at(0.02, 0.02, 1.03)], { stuff: cloth, edge: EDGE.NONE });
    return [x - s * 0.25 * high, y + c * 0.25 * high];
  };
  for (const [row, count] of [[0.5, 13], [0.7, 19], [0.9, 25]]) for (let i = 0; i < count; i++) {
    const a = ((i + rng() * 0.6) / count) * TAU, d = row * wide(a) * (0.95 + rng() * 0.12), x = Math.cos(a) * d, y = Math.sin(a) * d, z = hill(x, y);
    if (rng() < 0.12 || Math.abs(a - 1.5) < 0.22 || x > 2.7 && x < 4.6 || y < -5) continue; // nach Süden bleibt eine Gasse, der Weg bleibt frei
    const [u, v] = shade(x, y, z, 0.72 + rng() * 0.12, STUFF.STONE);
    if (rng() < 0.7) b.beam([u, v, z], [u + 0.01, v + (rng() - 0.5) * 0.06, z + 1.02], 0.03, 0.03, STUFF.ROCK);
  }
  const z = hill(0.35, 1.15), [u, v] = shade(0.35, 1.15, z, 0.66, STUFF.WALL);
  b.beam([u, v, z], [u + 0.01, v, z + 1.7], 0.045, 0.045, STUFF.WALL);
  b.quad([u, v, z + 1.05], [u + 0.72, v + 0.1, z + 1.0], [u + 0.66, v + 0.1, z + 1.56], [u, v, z + 1.64], STUFF.ROOF, EDGE.NONE);
  return b;
}
