/**
 * Ethring als Körper (solid_ethring.js): Flussort am Ringló, ohne Mauer. Zwei Wassermühlen stehen am Ufer, dazwischen führt ein Steg
 * hinüber. Die Häuser haben hohe Steinsockel gegen das Hochwasser, darüber Fachwerk und Strohdach, und liegen um den Anger.
 *
 * buildEthringGround (Wege und Anger, nacktes Erdreich), buildEthring, buildEthringTrees.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { dice, frameAt, jetty, opening, tree } from "./solid_parts.js";
import { ribbon } from "./solid_slope.js";
import { toLine } from "./solid_gondorsea.js";
import { riffle, spill } from "./solid_fords.js";
import { well } from "./solid_breeland.js";
import { millWheel, timberHouse } from "./solid_southparts.js";

const FLOW = [[9.3, 0.4], [7.2, 1.6], [0.8, 4.7], [-1.3, 6.0], [-3.4, 7.4]], UP = Math.atan2(-6.4, -3.1), OVER = UP + Math.PI; // Ringló, Richtung vom Fluss zum Ort und zurück
const river = (t, d) => [7.2 - 6.4 * t + Math.cos(UP) * d, 1.6 + 3.1 * t + Math.sin(UP) * d];
const LANES = [[[-4.6, -1.3], [-2.4, -0.7], [-0.4, 0.2], [1.6, 0.1], [3.4, -0.9], [4.6, -2.4]], [[-0.4, 0.2], [0.6, 1.6], river(0.72, 1.0)], [[-0.4, 0.2], [-0.9, -2.0], [-0.6, -4.3]]];

export function buildEthringGround(plain = false) {
  const b = new Solid();
  LANES.forEach((l, i) => { if (!plain || i < 2) ribbon(b, l.map(([x, y]) => [x, y, 0.03 + i * 0.004]), 0.42, { stuff: STUFF.GREEN }); });
  spill(b, [-0.2, 0.3], (a) => 1.15 + 0.12 * Math.cos(3 * a), { high: 0.045, sink: 0.01, n: plain ? 12 : 22 });
  for (const t of [0.4, 1.0]) spill(b, river(t, 0.75), () => 1.0, { high: 0.03, sink: 0.01, n: plain ? 9 : 16 });
  // Wehr: über den Mühlen ist der Bach breiter, darunter schäumt er
  for (const t of [0.36, 0.96]) riffle(b, [river(t - 0.12, 0), river(t, 0.05), river(t + 0.14, 0)], (k) => 0.36 + 0.16 * Math.sin(Math.PI * k), { z: 0.06, n: plain ? 4 : 12, deep: 0.6, plain, foamy: (k) => (k > 0.55 && k < 0.75 ? 0.28 : 0.03) });
  return b;
}

/** Mühle am Ufer: Steinsockel, Fachwerk, Rad im Wasser, Sackluke unter dem Giebel. */
function mill(b, t, rng, plain) {
  const p = river(t, 1.28), f = frameAt([...p, 0], OVER);
  timberHouse(b, [...p, 0], OVER, 1.05, 1.0, 0.72, { base: 0.5, roof: 0.72, gable: true, plain });
  b.loft([[f(-0.62, 0.5, -0.05), f(0.62, 0.5, -0.05), f(0.62, 0.86, -0.05), f(-0.62, 0.86, -0.05)], [f(-0.62, 0.5, 0.22), f(0.62, 0.5, 0.22), f(0.62, 0.78, 0.22), f(-0.62, 0.78, 0.22)]], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS });
  millWheel(b, f(0, 1.0, 0.52), OVER, 0.56, 0.26, { plain });
  b.beam(f(0, 0.4, 0.52), f(0, 0.9, 0.52), 0.1, 0.1, STUFF.ROCK);
  if (!plain) { opening(b, frameAt([...p, 0], UP), 0, 0.5, 0.5, 0.3, 0.5); opening(b, f, 0, 0.5, 1.26, 0.18, 0.2); b.beam(f(0, 0.45, 1.66), f(0, 0.78, 1.66), 0.05, 0.05, STUFF.ROCK); for (let i = 0; i < 4; i++) b.box([...frameAt([...p, 0], UP)(-0.5 + i * 0.2, 0.75, 0).slice(0, 2), 0], rng() * 3, 0.13, 0.15, 0.15, { stuff: STUFF.WALL, edge: EDGE.NONE }); }
}

export function buildEthring(plain = false) {
  const b = new Solid(), rng = dice(371);
  mill(b, 0.4, rng, plain); mill(b, 1.0, rng, plain);
  // Steg über den Ringló, mit Geländer
  const a = river(0.72, 1.15), e = river(0.72, -1.15), q = frameAt([...a, 0], OVER); jetty(b, [...a, 0.3], [...e, 0.3], { wide: 0.46, low: 0, plain });
  for (const s of [-1, 1]) { b.beam(q(s * 0.22, 0, 0.58), q(s * 0.22, 2.3, 0.58), 0.045, 0.045, STUFF.ROCK); if (!plain) for (let i = 0; i < 5; i++) b.beam(q(s * 0.22, i * 0.57, 0.28), q(s * 0.22, i * 0.57, 0.6), 0.05, 0.05, STUFF.ROCK); }
  for (const s of [0, 1]) { const f = frameAt([...(s ? e : a), 0], s ? OVER : UP); b.loft([[f(-0.23, -0.05, 0.3), f(0.23, -0.05, 0.3), f(0.23, -0.05, 0.02), f(-0.23, -0.05, 0.02)], [f(-0.23, 0.5, 0.06), f(0.23, 0.5, 0.06), f(0.23, 0.5, 0.02), f(-0.23, 0.5, 0.02)]], { stuff: STUFF.ROCK, edge: EDGE.NONE }); }
  // Großes Haus am Anger, die übrigen an den Wegen, jedes etwas anders gedreht
  timberHouse(b, [-1.9, 1.15, 0], -0.55, 1.5, 0.9, 0.66, { base: 0.34, roof: 0.72, plain });
  for (const [x, y, t, w, d] of [[-3.7, -1.95, 1.3, 0.84, 0.66], [-2.55, -1.6, 1.4, 0.76, 0.62], [-3.5, -0.2, -1.3, 0.8, 0.64], [-1.75, -2.7, 0.1, 0.8, 0.64], [-1.7, -3.7, 0.2, 0.74, 0.6], [0.15, -3.2, 3.0, 0.84, 0.66], [0.3, -2.1, 3.1, 0.76, 0.62], [1.35, -0.95, 1.7, 0.88, 0.66], [2.55, -1.35, 2.0, 0.78, 0.62], [3.5, -2.3, 2.5, 0.74, 0.62], [2.55, 0.65, -1.7, 0.8, 0.62], [4.35, -0.7, -2.4, 0.78, 0.62], [-3.4, 1.7, -0.3, 0.76, 0.6], [1.5, -3.9, 2.6, 0.72, 0.6]].slice(0, plain ? 10 : 14)) timberHouse(b, [x, y, 0], t, w, d, 0.42 + rng() * 0.12, { base: 0.26 + rng() * 0.08, roof: 0.46 + rng() * 0.08, plain });
  timberHouse(b, [...river(0.5, -1.75), 0], UP + 0.3, 0.74, 0.6, 0.42, { base: 0.26, roof: 0.46, plain });
  if (plain) return b;
  well(b, [0.05, 0.75, 0], 0.4);
  // Zäune um die Gärten, Holzstapel und Netze zum Trocknen
  for (const [l, close] of [[[[-4.7, 0.4], [-4.6, 1.5], [-4.0, 2.4], [-2.8, 2.6]], 0], [[[0.8, -1.4], [0.9, -2.7], [2.2, -3.1], [2.8, -2.5]], 0]]) for (let i = 0; i + 1 < l.length; i++) { const [p, r] = [l[i], l[i + 1]]; b.beam([...p, 0.2], [...r, 0.2], 0.035, 0.05, STUFF.ROCK); for (const k of [0, 0.5]) b.box([p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k, 0], 0, 0.05, 0.05, 0.28, { stuff: STUFF.ROCK, edge: EDGE.NONE }); }
  for (const [x, y, t] of [[-2.9, -2.5, 0.2], [3.4, 0.25, 1.1]]) for (let i = 0; i < 3; i++) b.box([x, y + i * 0.1, 0], t, 0.5 - i * 0.08, 0.12, 0.2, { stuff: STUFF.ROCK, edge: EDGE.ALL });
  return b;
}

export function buildEthringTrees(plain = false) {
  const b = new Solid(), rng = dice(19);
  for (const [x, y, h] of [[-0.7, -0.35, 1.05], [-4.7, -0.7, 0.9], [-2.9, -3.3, 0.85], [0.9, -4.9, 0.95], [4.9, -1.9, 0.9], [-4.1, 3.4, 0.85], [-2.2, 3.4, 0.8], [2.9, -3.6, 0.85], [5.7, 0.2, 0.85], [3.4, 5.1, 0.9], [1.7, 6.0, 0.8], [6.0, 3.9, 0.85]].filter(([x, y]) => toLine(FLOW, x, y) > 0.75).slice(0, plain ? 3 : 12)) tree(b, [x, y, 0], h, rng, { plain: true });
  return b;
}
