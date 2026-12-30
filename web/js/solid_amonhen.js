/**
 * Amon Hen (solid_amonhen.js): der Hügel des Sehens am Westufer über dem Rauros. Auf der Kuppe ein gepflasterter Kreis mit den Resten
 * einer Brustwehr, darin der Hochsitz auf vier Pfeilern. Der alte Weg steigt in zwei Bögen von Süden herauf.
 *
 * Stoffe: STONE heller Königsstein, WALL Pflaster, GREEN Hang, ROCK Tannen. Die Höhen des Geländes stehen in LAND, abgelesen aus gebirge.bin.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, rubble, steps, tree } from "./solid_parts.js";
import { finer, noiseOf } from "./solid_slope.js";
import { along, fell, landOf, soft } from "./solid_hang.js";
import { bush, column, fallen, fir, mild, ragged } from "./solid_ruinen.js";

const AT = [4010.6, 1645.2], TOP = 3.8, FACE = 1.95; // FACE: der Sitz schaut nach Süden, den Fluss hinab
const LAND = landOf([
  "3 2 2 1 0 0 0 0 0 0 0 0 0 0 0",
  "7 3 1 1 0 0 0 0 0 0 0 0 0 0 0",
  "19 8 2 0 0 0 0 0 0 0 0 0 0 0 0",
  "30 16 11 11 10 5 1 1 1 1 1 0 0 1 0",
  "39 32 30 20 11 6 2 2 2 2 2 1 2 2 0",
  "55 51 37 14 4 3 2 2 2 2 3 4 4 2 0",
  "74 55 27 11 8 6 4 4 4 4 6 8 6 2 0",
  "73 42 24 15 12 10 7 7 7 7 9 12 8 2 0",
  "54 35 28 19 16 14 11 11 11 11 13 16 10 2 0",
  "47 40 33 24 20 18 15 15 15 15 17 20 12 2 0",
  "52 45 36 27 24 22 20 19 19 18 21 23 14 2 0",
  "55 50 41 32 28 26 24 24 23 22 24 26 20 8 1",
  "48 47 44 37 33 31 28 27 26 24 22 26 26 14 2",
  "51 52 50 43 38 35 28 24 23 19 12 15 22 14 2",
  "71 66 59 49 44 39 30 20 13 10 5 3 11 15 8",
  "81 74 65 56 51 46 38 25 10 4 2 0 3 10 9",
], 4004, 1638);
const PATH = [[1.7, 4.1, 2.35], [2.3, 3.6, 2.45], [1.2, 3.3, 2.75], [-1.0, 3.1, 3.05], [-1.9, 2.3, 3.45], [-0.9, 1.75, 3.7], [0.3, 1.2, TOP]];

export function buildAmonHen(plain = false) {
  const b = new Solid(), rng = dice(3019), noise = noiseOf(rng), o = { rng, plain }, way = finer(PATH, plain ? 2 : 5);
  const height = (x, y) => {
    const u = x - AT[0], v = y - AT[1], g = LAND(x, y), r = Math.hypot(u, v) + noise(u * 0.7, v * 0.7) * 0.35;
    let h = -0.3 + (TOP + 0.3) * (1 - soft((r - 1.75) / 3.15));
    const [d, z] = along(way, u, v);
    if (d < 1) h += (z - h) * soft((1 - d) / 0.45);
    return Math.hypot(u, v) > 4.3 ? -1 : Math.hypot(u, v) < 2 ? h : Math.max(h, g - 0.2) + noise(u * 1.4, v * 1.4) * 0.05;
  };
  fell(b, { at: AT, box: [AT[0] - 5, AT[1] - 5, AT[0] + 5, AT[1] + 5], step: plain ? 0.8 : 0.36, ground: LAND, height, stuffOf: () => STUFF.GREEN });
  mild(b);
  // Der Weg: Platten auf dem Hang
  const cut = way.map(([x, y], i) => { const [px, py] = way[Math.max(0, i - 1)], [qx, qy] = way[Math.min(way.length - 1, i + 1)], l = Math.hypot(qx - px, qy - py) || 1; return [-1, 1].map((k) => { const u = x - ((qy - py) / l) * 0.36 * k, v = y + ((qx - px) / l) * 0.36 * k; return [u, v, Math.max(height(u + AT[0], v + AT[1]), height(x + AT[0], y + AT[1])) + 0.08]; }); });
  for (let i = 0; i + 1 < cut.length; i++) b.quad(cut[i][0], cut[i + 1][0], cut[i + 1][1], cut[i][1], STUFF.WALL, plain ? EDGE.NONE : EDGE.ENDS);
  // Gepflasterter Kreis und Brustwehr mit Lücken
  const disc = (r, z) => ring(plain ? 14 : 28, r, z), arc = (a, e, r, tops) => tops.map((t, i) => { const q = a + ((e - a) * i) / (tops.length - 1); return [Math.cos(q) * r, Math.sin(q) * r, TOP - 0.3, TOP + t]; });
  b.loft([disc(2.12, TOP - 0.5), disc(2.05, TOP + 0.08)], { edge: EDGE.NONE }).cap(disc(2.05, TOP + 0.08), STUFF.WALL);
  for (const [a, e, tops] of [[2.2, 3.5, [0.4, 1.0, 1.05, 0.8]], [3.85, 5.2, [0.6, 1.05, 1.0, 1.05]], [5.5, 6.5, [1.0, 0.9, 0.4]], [0.45, 0.95, [0.8, 0.4]]]) ragged(b, arc(a, e, 1.93, tops), { ...o, thick: 0.24, step: 0.4, course: 0.12, jag: 0.08, batter: 0.03 });
  // Der Hochsitz: vier Pfeiler tragen eine Platte, darauf der Stuhl mit hoher Lehne
  const seat = frameAt([0, 0, TOP + 0.06], FACE), S = STUFF.STONE, E = plain ? EDGE.NONE : EDGE.ALL, H = 1.95;
  for (const u of [-1, 1]) for (const v of [-1, 1]) { b.box(seat(u * 0.72, v * 0.72, -0.05), FACE, 0.52, 0.52, 0.2, { stuff: S, edge: E }); b.box(seat(u * 0.72, v * 0.72, 0.1), FACE, 0.34, 0.34, H - 0.25, { stuff: S, edge: E }); b.box(seat(u * 0.72, v * 0.72, H - 0.2), FACE, 0.5, 0.5, 0.2, { stuff: S, edge: E }); }
  b.box(seat(0, 0, H), FACE, 2.2, 2.2, 0.2, { stuff: S, edge: E }).box(seat(0, 0, H + 0.2), FACE, 1.95, 1.95, 0.08, { stuff: STUFF.WALL, edge: EDGE.NONE });
  b.box(seat(0, -0.25, H + 0.26), FACE, 0.95, 0.85, 0.36, { stuff: S, edge: E }).box(seat(0, -0.62, H + 0.26), FACE, 1.05, 0.22, 1.4, { stuff: S, edge: E }).box(seat(0, -0.62, H + 1.64), FACE, 0.62, 0.22, 0.2, { stuff: S, edge: E });
  for (const u of [-0.46, 0.46]) b.box(seat(u, -0.2, H + 0.26), FACE, 0.18, 0.8, 0.66, { stuff: S, edge: E });
  steps(b, seat(0, -2.0, 0), seat(0, -1.1, H + 0.2), 0.62, { n: plain ? 3 : 9, stuff: S, plain });
  // Zwei Wegpfeiler am Fuß, einer gebrochen
  for (const [x, y, z, h, cap] of [[2.75, 3.85, 2.3, 1.5, 1], [1.25, 4.1, 2.35, 0.8, 0]]) column(b, [x, y, z], 0.16, h, { cap: !!cap, plain, sink: 0.4 });
  if (plain) return b;
  fallen(b, [-1.75, 0.2, TOP + 0.08], 1.2, 0.8, 0.09, rng, { parts: 2 }); rubble(b, [1.7, 1.5, TOP - 0.1], 0.5, 8, rng, { size: 0.17 });
  const put = (x, y) => [x, y, height(x + AT[0], y + AT[1]) - 0.06];
  for (const [x, y, h] of [[-3.1, 0.9, 1.35], [-2.5, -2.2, 1.3], [3.2, 0.6, 1.25], [2.9, -2.1, 1.15], [-3.1, 2.8, 1.2], [3.7, 1.9, 1.0], [0.4, -3.4, 1.2]]) tree(b, put(x, y), h, rng);
  for (const [a, r, h] of [[-2.7, 3.2, 1.1], [-2.35, 3.7, 1.0], [-2.0, 2.9, 0.95], [-1.75, 3.9, 1.1], [-1.4, 3.2, 1.0], [-1.1, 3.8, 1.05], [-0.75, 3.1, 0.95], [-0.45, 3.9, 1.1], [-0.1, 3.3, 0.9], [2.9, 3.8, 1.0], [2.5, 3.7, 0.9], [0.45, 4.0, 0.95], [-1.6, 4.3, 0.9], [-2.1, 4.2, 0.85]]) fir(b, put(Math.cos(a) * r, Math.sin(a) * r), h, rng); // vor allem im Norden, dort läge der Hang sonst kahl zwischen den Wäldern
  for (let i = 0; i < 9; i++) { const a = rng() * TAU, r = 2.6 + rng() * 1.6; bush(b, put(Math.cos(a) * r, Math.sin(a) * r), 0.12 + rng() * 0.1, rng); }
  return b;
}
