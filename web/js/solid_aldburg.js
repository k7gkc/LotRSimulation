/**
 * Aldburg in der Folde (solid_aldburg.js): der alte Sitz Eorls, älter und bäuerlicher als Edoras. Ein niedriger Wall mit Pfahlwand
 * auf ebenem Grund unter den Weißen Bergen, das Tor nach Norden zur Großen Weststraße. Hinten die Halle Eorls mit Rossköpfen an den
 * Giebeln, davor Höfe unter Stroh, Ställe, Koppeln mit Pferden und Heu.
 * Maße in Daten-Pixeln um site.at. ROOF ist Stroh, WALL dunkles Holz, STONE Feldstein, ROCK Erde und helles Holz, GREEN Gras.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, house, palisade, tree } from "./solid_parts.js";
import { rampart } from "./solid_fords.js";
import { well } from "./solid_breeland.js";

const S = Math.PI / 2, N = -S;
const RX = 5.5, RY = 4.6, GATE = 0.17; // Halbmesser des Walls, halbe Öffnung des Tors im Bogenmaß
const wobble = (a) => 1 + 0.05 * Math.sin(a * 2 + 0.7) + 0.035 * Math.sin(a * 5 + 1.9);
const at = (a, k = 1) => [Math.cos(a) * RX * k * wobble(a), Math.sin(a) * RY * k * wobble(a)];

/** Pfosten, die sich über dem Giebel kreuzen, mit Rossköpfen. */
export function horseHeads(b, o, half, top, run, eave) {
  for (const e of [-1, 1]) for (const s of [-1, 1]) b.beam(o(e * half, s * run * 0.5, top - (top - eave) * 0.5), o(e * half, -s * run * 0.22, top + 0.26), 0.05, 0.05, STUFF.ROCK), b.beam(o(e * half, -s * run * 0.22, top + 0.24), o(e * (half + 0.16), -s * run * 0.3, top + 0.2), 0.05, 0.06, STUFF.ROCK);
}

/** Strohgedecktes Langhaus. */
export function hall(b, [x, y], a, wide, deep, high, plain, heads = false) {
  const roof = deep * 0.62;
  house(b, [x, y, 0], a, wide, deep, high, { roof, base: 0.08, over: 0.1, chimney: false, windows: wide > 2 ? 4 : 2, plain });
  if (heads && !plain) horseHeads(b, frameAt([x, y, 0.08], a), wide / 2 + 0.1, high + roof, deep, high);
}

/** Weidezaun aus zwei Stangen. */
export function fence(b, line) {
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 0.5));
    for (const z of [0.13, 0.24]) b.beam([ax, ay, z], [bx, by, z], 0.025, 0.03, STUFF.ROCK);
    for (let k = 0; k < n; k++) { const x = ax + ((bx - ax) * k) / n, y = ay + ((by - ay) * k) / n; b.beam([x, y, -0.08], [x, y, 0.3], 0.04, 0.04, STUFF.ROCK); }
  }
}

/** Pferd: Rumpf, Hals, Kopf und Beine. */
export function horse(b, [x, y], a, k = 1, stuff = STUFF.WALL) {
  const o = frameAt([x, y, 0], a), q = (u, v, z) => o(v * k, u * k, z * k);
  b.beam(q(-0.13, 0, 0.23), q(0.13, 0, 0.24), 0.1 * k, 0.11 * k, stuff); b.beam(q(0.12, 0, 0.26), q(0.21, 0, 0.38), 0.055 * k, 0.07 * k, stuff); b.beam(q(0.19, 0, 0.38), q(0.28, 0, 0.33), 0.045 * k, 0.05 * k, stuff);
  for (const u of [-0.11, 0.1]) for (const v of [-0.03, 0.03]) b.beam(q(u, v, 0), q(u, v, 0.2), 0.026 * k, 0.03 * k, stuff);
}

export function buildAldburg(plain = false) {
  const b = new Solid(), rng = dice(2485), n = plain ? 22 : 44;
  // Wall mit Pfahlwand, im Norden offen
  const line = Array.from({ length: n + 1 }, (_, i) => at(N + GATE + ((TAU - 2 * GATE) * i) / n));
  rampart(b, line, { high: 0.42, wide: 1.25, n: plain ? 24 : 48, plain });
  palisade(b, line.map(([x, y], i) => [x, y, 0.36 * Math.min(1, Math.min(i, n - i) / 2)]), { high: 0.52, rng, plain });
  // Torhaus: zwei Türme aus Balken, darüber ein Steg
  const [gl, gr] = [at(N - GATE), at(N + GATE)];
  for (const [x, y] of [gl, gr]) b.box([x, y, -0.15], 0, 0.5, 0.5, 1.15, { stuff: STUFF.WALL, roof: 0.42, tiles: STUFF.ROOF, along: true, edge: plain ? EDGE.NONE : EDGE.SIDES });
  b.beam([gl[0], gl[1], 0.78], [gr[0], gr[1], 0.78], 0.3, 0.1, STUFF.WALL);
  // Straße vom Tor zur Halle
  const road = [[(gl[0] + gr[0]) / 2, gl[1] - 1.5], [0, -3.0], [0.15, -1.4], [-0.1, 0.4], [0, 1.2]];
  for (let i = 0; i + 1 < road.length; i++) { const [p, q] = [road[i], road[i + 1]], w = i ? 0.24 : 0.2; b.quad([p[0] - w, p[1], 0.018], [p[0] + w, p[1], 0.018], [q[0] + 0.24, q[1], 0.018], [q[0] - 0.24, q[1], 0.018], STUFF.ROCK, EDGE.NONE); }
  // Eorls Halle auf einer Stufe aus Feldstein, die Tür nach Norden
  b.box([0, 2.15, -0.1], N, 4.1, 2.0, 0.3, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
  const big = frameAt([0, 2.15, 0.2], N); house(b, [0, 2.15, 0.2], N, 3.5, 1.35, 0.62, { roof: 0.98, base: 0.06, over: 0.16, chimney: false, windows: 6, plain });
  house(b, [0, 1.42, 0.2], N, 0.9, 0.5, 0.5, { gable: true, roof: 0.5, base: 0.06, over: 0.08, chimney: false, windows: 0, plain });
  if (!plain) { horseHeads(b, big, 1.92, 1.66, 1.3, 0.68); for (let i = 0; i < 3; i++) b.box([0, 1.02 - i * 0.12, -0.1], N, 0.9, 0.14, 0.28 - i * 0.07, { stuff: STUFF.STONE, edge: EDGE.NONE }); }
  // Höfe und Häuser
  for (const [x, y, a, w, d, h, k] of [[-2.7, 0.6, 0.15, 1.7, 0.8, 0.4, 1], [2.8, 0.5, Math.PI - 0.15, 1.7, 0.8, 0.4, 1], [-1.5, -1.3, 0.1, 1.2, 0.66, 0.34], [1.6, -1.4, Math.PI - 0.1, 1.2, 0.66, 0.34], [-3.6, -1.2, 0.35, 1.3, 0.68, 0.34], [-2.6, -2.7, S - 0.3, 1.2, 0.64, 0.32], [2.4, -2.9, S + 0.35, 1.15, 0.62, 0.32], [-4.1, 1.5, 0, 1.1, 0.6, 0.32], [3.1, 2.6, Math.PI, 1.3, 0.66, 0.34]]) hall(b, [x, y], a, w, d, h, plain, k);
  // Ställe und Koppel im Osten, darin Pferde
  hall(b, [4.1, 1.5], Math.PI, 1.6, 0.6, 0.3, plain);
  const yard = [[3.0, -0.5], [4.6, -0.5], [4.75, -1.8], [3.6, -2.4], [2.95, -1.8], [3.0, -0.5]];
  if (!plain) fence(b, yard);
  for (const [x, y, a] of [[3.6, -1.1, 0.4], [4.2, -1.5, 2.4], [3.5, -1.9, 1.3], ...(plain ? [] : [[4.2, -0.8, 5.2], [0.7, -2.4, 3.0]])]) horse(b, [x, y], a, 1.25);
  // Koppel vor dem Wall im Westen
  if (!plain) { fence(b, [[-6.6, -3.6], [-8.6, -3.2], [-8.8, -0.8], [-6.9, -0.6], [-6.6, -3.6]]); for (const [x, y, a] of [[-7.6, -2.6, 0.8], [-7.2, -1.5, 3.4], [-8.1, -1.7, 2.0]]) horse(b, [x, y], a, 1.25); }
  // Heu, Brunnen, Bäume
  for (const [x, y, r] of [[-3.5, 0.1, 0.22], [4.6, 0.5, 0.24], [-4.5, 0.4, 0.2], [2.1, -0.4, 0.18]]) { const k = plain ? 6 : 9, q = (m, z) => ring(k, r * m, z, { cx: x, cy: y }); b.loft([q(0.9, -0.05), q(1.05, r * 0.7), q(0.85, r * 1.2), q(0.1, r * 1.9)], { stuff: STUFF.ROOF, edge: EDGE.NONE }); }
  well(b, [-0.75, -0.5, 0], 0.3, { plain });
  for (const [x, y, h] of [[-1.7, 3.3, 0.95], [1.9, 3.5, 0.9], [-3.2, 2.8, 0.9], [6.7, 0.9, 1.0], [6.3, -2.4, 0.95], [-6.5, 1.9, 1.0]]) tree(b, [x, y, 0], h, rng, { plain });
  // Standarte vor der Halle
  b.beam([0.75, 0.75, -0.1], [0.75, 0.75, 1.5], 0.04, 0.04, STUFF.ROCK).quad([0.77, 0.75, 1.46], [1.25, 0.7, 1.42], [1.22, 0.7, 1.12], [0.77, 0.75, 1.1], STUFF.GREEN, EDGE.NONE);
  return b;
}
