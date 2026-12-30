/**
 * Bausteine für Orte am Wasser (hires_harbour.js): Kai, Böschung und Steg folgen der echten Uferlinie der Karte.
 * Alle Linien stehen in den Einheiten der Zeichnung (Ort = 0,0), von links nach rechts.
 */

import { TONE as T, chaikin, fx } from "./hires_art.js";
import { line, oval, rect, shape } from "./hires_kit.js";

const SOFT = fx({ feather: 3, a: 0.3 }), WET = fx({ a: 0.5 });

/** Höhe der Uferlinie an der Stelle x, damit Häuser und Schiffe ihr folgen. */
export function shoreY(edge, x) {
  for (let i = 1; i < edge.length; i++) {
    const [ax, ay] = edge[i - 1], [bx, by] = edge[i];
    if (x <= bx || i === edge.length - 1) return ay + ((by - ay) * (x - ax)) / (bx - ax || 1);
  }
  return edge[0][1];
}

/**
 * Kaimauer entlang einer Uferlinie.
 * back  Versatz der Innenkante [dx, dy], face Höhe der sichtbaren Mauer (0, wenn das Wasser oberhalb liegt)
 * gaps  Bereiche [x0, x1], in denen die Mauer fehlt: Bachmündung oder eingestürzt
 */
export function quay(p, edge, o) {
  return p.flat(() => quayArt(p, edge, o));
}
function quayArt(p, edge, { back = [0, -1.5], face = 2, top = T.STONE_L, wall = T.STONE, arches = false, gaps = [] } = {}) {
  const fine = chaikin(edge, 2, false), runs = [[]];
  for (const q of fine) {
    if (gaps.some(([a, b]) => q[0] > a && q[0] < b)) { if (runs.at(-1).length) runs.push([]); } else runs.at(-1).push(q);
  }
  p.group();
  for (const run of runs) {
    if (run.length < 2) continue;
    const inner = run.map(([x, y]) => [x + back[0], y + back[1]]);
    if (face) {
      shape(p, 0, wall, [...run, ...run.map(([x, y]) => [x, y + face]).reverse()], 0.18);
      for (let i = 1; i < run.length - 1; i++) {
        if (arches) { if (i % 3 === 1) line(p, 2, T.TOWER_D, [[run[i][0], run[i][1] + face], [run[i][0], run[i][1] + face * 0.4]], 0.8, 0.5); }
        else line(p, 2, T.HATCH, [[run[i][0], run[i][1] + face * (i % 2 ? 0.1 : 0.5)], [run[i][0], run[i][1] + face * (i % 2 ? 0.5 : 0.95)]], 0.12, 0.12);
      }
      if (!arches) line(p, 2, T.HATCH, run.map(([x, y]) => [x, y + face * 0.5]), 0.1, 0.1);
      line(p, 3, T.WATER, run.map(([x, y]) => [x, y + face - 0.12]), 0.5, 0.5, WET); // nasser Fuß
      line(p, 4, T.FOAM, run.map(([x, y]) => [x + 0.2, y + face + 0.3]), 0.18, 0.12);
    }
    shape(p, 5, top, [...run, ...inner.slice().reverse()], 0.16);
    for (let i = 1; i < run.length - 1; i += 2) line(p, 7, wall, [run[i], inner[i]], 0.1, 0.06);
  }
}

/** Uferstreifen ohne Mauer: heller Kies, Steine im Flachwasser und Schilf. Verbindet einen Ort mit dem Ufer daneben. */
export function bank(p, edge, { side = -1, reeds = 6, stones = 9, tone = T.SAND_D } = {}) {
  const fine = chaikin(edge, 2, false);
  p.group();
  p.add(0, tone, [...fine, ...fine.map(([x, y]) => [x, y + side * 2.4]).reverse()], SOFT);
  const at = () => fine[Math.floor(p.rng() * fine.length)];
  for (let i = 0; i < stones; i++) {
    const [x, y] = at(), r = 0.35 + p.rng() * 0.55, sy = y - side * (p.rng() * 1.3 - 0.3);
    shape(p, 1, i % 3 ? T.ROCK_L : T.ROCK_M, oval(x, sy, r, r * 0.62, 8), 0.12);
    line(p, 3, T.FOAM, [[x - r * 1.5, sy + r * 0.7], [x + r * 1.5, sy + r * 0.65]], 0.12, 0.05);
  }
  for (let i = 0; i < reeds; i++) {
    const [x, y] = at();
    p.card(x, y + 0.2, () => { for (let k = -2; k <= 2; k++) line(p, 4, k % 2 ? T.PINE_D : T.LEAF_D, [[x + k * 0.28, y + 0.2], [x + k * 0.42, y - 1.5 - p.rng() * 0.8]], 0.16, 0.05); });
  }
}

/** Gepflasterter Platz hinter dem Kai, läuft ohne Rand in die Wiese aus. */
export function pavement(p, ring, tone = T.STONE_L, a = 0.4) {
  return p.flat(() => pavementArt(p, ring, tone, a));
}
function pavementArt(p, ring, tone = T.STONE_L, a = 0.4) {
  p.group();
  p.add(0, tone, chaikin(ring, 2), fx({ feather: 3, a }));
}

/** Holzsteg vom Kai ins Wasser, auf Pfählen. */
export function jetty(p, x, y, len, w = 1.4) {
  return p.flat(() => jettyArt(p, x, y, len, w));
}
function jettyArt(p, x, y, len, w = 1.4) {
  p.group();
  for (const s of [-1, 1]) for (let k = 0.45; k <= 1; k += 0.27) line(p, 0, T.BARK_D, [[x + (s * w) / 2, y + len * k], [x + (s * w) / 2, y + len * k + 1]], 0.26, 0.2);
  shape(p, 1, T.BARK_L, rect(x - w / 2, y, x + w / 2, y + len), 0.14);
  for (let k = 0.7; k < len; k += 0.75) line(p, 3, T.BARK_D, [[x - w / 2, y + k], [x + w / 2, y + k]], 0.1, 0.1);
  line(p, 3, T.FOAM, [[x - w, y + len + 1.1], [x + w, y + len + 1]], 0.16, 0.06);
}

/** Säule oder Mauerrest, der im Wasser steht: Ring aus Schaum und eine helle Spiegelung. */
export function drowned(p, x, y, w = 1) {
  return p.flat(() => drownedArt(p, x, y, w));
}
function drownedArt(p, x, y, w = 1) {
  p.group();
  line(p, 0, T.WATER_L, [[x, y + 0.2], [x + 0.1, y + 1.8]], w * 0.8, 0.15, WET);
  line(p, 1, T.FOAM, [[x - w * 1.3, y + 0.1], [x - w * 0.3, y + 0.42], [x + w * 0.8, y + 0.36], [x + w * 1.4, y]], 0.2, 0.08);
}
