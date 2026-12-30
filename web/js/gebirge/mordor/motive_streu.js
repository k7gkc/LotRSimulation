/** Streu-Elemente der Gebirge Mordors: was an den Hängen liegt, wächst und raucht. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { block, cedar, haze, pick, rockOf, span, VEIL } from "./motive_stift.js";

/** Morgai: niedriger Dornbusch, grau und verfilzt, lange Stacheln. */
export function thornbush(p) {
  p.add(0, T.SHADOW, oval(0.4, 0.1, 2.4, 0.4, 10));
  const n = 7 + Math.floor(p.rng() * 5);
  for (let i = 0; i < n; i++) {
    const s = span(p, -1, 1), h = span(p, 0.9, 2.3), a = [s * 0.4, 0], b = [s * 1.5, -h], c = [s * 2.5, -h * span(p, 0.35, 0.9)];
    line(p, 1, i % 3 ? T.BARK_D : T.BARK, chaikin([a, b, c], 1, false), 0.2, 0.05);
    for (const t of [0.35, 0.7]) { const x = a[0] + (b[0] - a[0]) * t, y = b[1] * t; line(p, 2, T.BARK, [[x, y], [x + span(p, -0.5, 0.5), y - 0.45]], 0.1, 0.02); }
  }
  for (let i = 0; i < 4; i++) p.add(3, T.MOSS, blob(span(p, -1.6, 1.6), span(p, -1.6, -0.4), 0.24, 0.16, 6, p.rng, 0.3), VEIL);
}

/** Schattengebirge: Gruppe schwarzer Felsnadeln. */
export function needles(p) {
  const n = 3 + Math.floor(p.rng() * 3);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 1.5 + span(p, -0.4, 0.4), h = span(p, 2.4, 6.4) * (i === 1 ? 1.15 : 0.8), w = span(p, 0.6, 1.1), l = span(p, -0.5, 0.7), y = span(p, -0.3, 0.5);
    const ring = [[x - w, y], [x - w * 0.7, y - h * 0.4], [x - w * 0.3 + l * 0.6, y - h * 0.72], [x + l, y - h], [x + w * 0.45 + l * 0.5, y - h * 0.6], [x + w * 0.6, y - h * 0.3], [x + w * 1.1, y]], f = fx({ foot: { y: y + 0.05, len: h * 0.4 } });
    p.group(); p.add(0, T.ASH, ring, f); p.add(1, T.MORD_M, [[x + l, y - h], [x + w * 0.45 + l * 0.5, y - h * 0.6], [x + w * 0.6, y - h * 0.3], [x + w * 1.1, y], [x + w * 0.1, y], [x + l * 0.4, y - h * 0.5]], f);
    line(p, 2, T.STONE, [[x + l, y - h], [x - w * 0.3 + l * 0.6, y - h * 0.7], [x - w * 0.6, y - h * 0.4]], 0.05, 0.16);
  }
}

/** Steinschlag: ein großer Block, kleine in seiner Bahn. */
export const rockfall = (tones) => (p) => {
  for (let i = 0; i < 6; i++) block(p, span(p, -2.6, 2.6), span(p, -0.9, 0.7), span(p, 0.2, 0.55), tones, 0.8);
  p.group(); block(p, span(p, -1, 1), 0.3, span(p, 0.8, 1.3), tones, 1);
};

/** Schwarzes Glas: scharfe Splitter mit hellem Rand. */
export function glass(p) {
  haze(p, 0, 0, 2.2, 0.8, T.MORD_D);
  for (let i = 0; i < 6; i++) {
    const x = span(p, -1.7, 1.7), y = span(p, -0.4, 0.4), h = span(p, 0.5, 1.7), l = span(p, -0.6, 0.6);
    p.add(1, T.TOWER_D, [[x - 0.35, y], [x + l, y - h], [x + 0.4, y + 0.05]]); line(p, 2, pick(p, [T.STONE, T.ASH, T.STONE_L]), [[x + l, y - h], [x - 0.3, y]], 0.09, 0.03);
  }
}

/** Dampf aus einer Ritze. */
export function vent(p) {
  line(p, 1, T.INK, [[-1, 0.1], [-0.2, -0.1], [0.4, 0.15], [1.1, 0]], 0.26, 0.08); if (p.rng() < 0.6) line(p, 2, T.LAVA, [[-0.5, 0], [0.3, 0.06]], 0.12, 0.04);
  for (let i = 0; i < 4; i++) p.add(3 + i, T.SMOKE, blob(i * 0.35 + span(p, -0.2, 0.2), -0.7 - i * 1.05, 0.4 + i * 0.24, 0.42 + i * 0.16, 10, p.rng, 0.15), VEIL);
}

/** Verkrüppelte Zeder am Außenhang, dazu Ginster. */
export function crippled(p) {
  cedar(p, 0, 0, span(p, 3.2, 5.6), span(p, -0.3, 0.3));
  p.group(); for (let i = 0; i < 3; i++) p.add(0, i ? T.HILL_D : T.MOSS, blob(span(p, -2, 2), span(p, 0, 0.5), 0.5, 0.3, 8, p.rng, 0.3), VEIL);
}

/** Aasvögel über dem Hang, ein bis drei. */
export function carrion(p) {
  const n = 1 + Math.floor(p.rng() * 3);
  for (let i = 0; i < n; i++) {
    const x = (i - 1) * 1.7 + span(p, -0.4, 0.4), y = -2 - span(p, 0, 2), s = span(p, 0.8, 1.2), t = span(p, -0.25, 0.25), at = (a, b) => [x + a * s, y + (b + a * t) * s];
    p.add(0, T.TOWER_D, [at(-1.5, -0.5), at(-0.8, -0.55), at(-0.2, -0.15), at(0.2, -0.15), at(0.8, -0.6), at(1.5, -0.45), at(0.8, -0.2), at(0.25, 0.2), at(0.3, 0.6), at(-0.25, 0.6), at(-0.25, 0.2), at(-0.8, -0.2)]);
  }
}

/** Aschewehe im Windschatten der Rippen. */
export function drift(p) {
  haze(p, 0, 0, span(p, 3, 5), span(p, 0.8, 1.4), T.STONE, true);
  for (let i = 0; i < 4; i++) { const y = span(p, -0.8, 0.8), x = span(p, -1.6, 0.4), l = span(p, 1.4, 3); line(p, 1, i % 2 ? T.ASH : T.STONE_L, [[x, y], [x + l * 0.5, y - 0.22], [x + l, y + 0.05]], 0.14, 0.03, VEIL); }
}

/** Khand: verwitterte Sandsteintürme, gebankt, oben gebrochen. */
export function pillar(p) {
  const n = 2 + Math.floor(p.rng() * 3), [l, d, hi] = rockOf(p, [T.SAND_D, T.ROCK_D, T.SAND]);
  for (let i = 0; i < n; i++) {
    const x = i * 1.5 - (n - 1) * 0.75 + span(p, -0.3, 0.3), h = span(p, 2, 5) * (i === 1 ? 1.2 : 0.8), w = span(p, 0.55, 0.95), y = span(p, -0.3, 0.4), f = fx({ foot: { y: y + 0.1, len: h * 0.4 } });
    const L = [], R = []; for (let k = 0; k <= 4; k++) { const t = k / 4, q = w * (1.3 - 0.75 * t) * span(p, 0.86, 1.14); L.push([x - q, y - h * t]); R.unshift([x + q * 1.05, y - h * t * 0.94]); }
    p.group(); p.add(0, T.SHADOW, oval(x + w, y + 0.1, w * 1.8, 0.24, 9)); p.add(1, l, [...L, ...R], f); p.add(2, d, [[x + w * 0.15, y - h * 0.97], ...R, [x + w * 0.3, y], [x, y - h * 0.5]], f);
    line(p, 3, hi, L.slice(1), 0.08, 0.16); for (const t of [0.3, 0.52, 0.76]) line(p, 4, T.HATCH, [[x - w * (1.2 - 0.75 * t), y - h * t], [x + w * (1.1 - 0.75 * t), y - h * t - 0.06]], 0.09, 0.05);
  }
}
