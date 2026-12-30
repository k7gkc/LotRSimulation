/**
 * Amon Lhaw (solid_amonlhaw.js): der Hügel des Hörens am Ostufer, das Gegenstück zum Amon Hen, gleich groß und aus demselben Stein.
 * Auf der Kuppe der gepflasterte Kreis, darin der Sitz auf seiner Platte. Hinter ihm wölbt sich eine hohe steinerne Schale, die den
 * Schall vom Wasser her sammelt; ihre Ostseite ist ausgebrochen. Der alte Weg steigt vom Ufer im Westen herauf.
 *
 * Stoffe: STONE heller Königsstein, WALL Pflaster, GREEN Hang. Die Höhen des Geländes stehen in LAND, abgelesen aus gebirge.bin.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, rubble, steps, tree } from "./solid_parts.js";
import { shrub } from "./solid_harbour.js";
import { boulder, finer, noiseOf } from "./solid_slope.js";
import { along, fell, landOf, soft } from "./solid_hang.js";
import { column, fallen, ragged } from "./solid_ruinen.js";

const AT = [4048.3, 1646.6], TOP = 3.6, FACE = 2.15; // FACE: der Sitz lauscht nach Südwesten über den See
const LAND = landOf([
  "1 2 2 3 3 4 5 7 8 10 26 28 22 19 26",
  "1 2 2 3 3 5 7 9 12 14 23 16 18 20 22",
  "2 3 4 4 5 5 6 6 11 18 17 18 18 19 20",
  "3 5 5 5 5 5 5 5 9 17 18 18 18 18 18",
  "3 5 5 5 5 5 5 5 6 15 18 18 18 18 18",
  "3 5 5 5 5 5 5 5 5 11 18 18 18 18 18",
  "3 5 5 5 5 5 5 5 5 8 17 18 18 18 18",
  "3 5 5 5 5 5 5 5 5 7 16 18 18 18 18",
  "3 5 5 5 5 5 5 5 5 8 17 18 18 18 18",
  "3 5 5 5 5 5 5 5 5 8 17 18 18 18 18",
  "4 5 5 5 5 5 5 5 5 9 17 18 18 18 18",
  "4 5 5 5 5 5 5 5 5 10 18 18 18 18 18",
  "5 5 5 5 5 5 5 5 5 10 18 18 18 18 18",
  "5 5 5 5 5 5 5 5 5 11 18 18 18 18 18",
  "5 6 6 7 7 7 7 7 7 13 18 18 18 18 18",
  "4 8 11 14 16 16 16 16 16 18 18 18 18 18 18",
  "3 6 11 15 17 18 18 18 18 18 18 18 18 18 18",
], 4043, 1638);
const PATH = [[-4.6, 1.9, 0.3], [-3.7, 2.7, 0.8], [-2.4, 3.2, 1.6], [-0.9, 3.0, 2.4], [0.4, 2.6, 3.0], [0.1, 1.9, 3.45], [-0.7, 1.3, TOP]];

export function buildAmonLhaw(plain = false) {
  const b = new Solid(), rng = dice(3020), noise = noiseOf(rng), o = { rng, plain }, way = finer(PATH, plain ? 2 : 5);
  const height = (x, y) => {
    const u = x - AT[0], v = y - AT[1], g = LAND(x, y), r = Math.hypot(u, v) + noise(u * 0.7, v * 0.7) * 0.4;
    let h = -0.2 + (TOP + 0.2) * (1 - soft((r - 1.7) / 4.3)) ** 1.45;
    const [d, z] = along(way, u, v);
    if (d < 1) h += (z - h) * soft((1 - d) / 0.45);
    return Math.hypot(u, v) > 5.9 ? -1 : Math.hypot(u, v) < 2 ? h : Math.max(h, g - 0.2) + noise(u * 1.4, v * 1.4) * 0.06;
  };
  fell(b, { at: AT, box: [AT[0] - 6, AT[1] - 6, AT[0] + 6, AT[1] + 6], step: plain ? 0.9 : 0.375, ground: LAND, height, stuffOf: () => STUFF.GREEN });
  // Der Weg: Platten auf dem Hang, viele fehlen
  const cut = way.map(([x, y], i) => { const [px, py] = way[Math.max(0, i - 1)], [qx, qy] = way[Math.min(way.length - 1, i + 1)], l = Math.hypot(qx - px, qy - py) || 1; return [-1, 1].map((k) => { const u = x - ((qy - py) / l) * 0.33 * k, v = y + ((qx - px) / l) * 0.33 * k; return [u, v, Math.max(height(u + AT[0], v + AT[1]), height(x + AT[0], y + AT[1])) + 0.07]; }); });
  for (let i = 0; i + 1 < cut.length; i++) if (plain || i > 3 && rng() > 0.2) b.quad(cut[i][0], cut[i + 1][0], cut[i + 1][1], cut[i][1], STUFF.WALL, plain ? EDGE.NONE : EDGE.ENDS);
  // Gepflasterter Kreis, von der Brustwehr stehen nur Stücke
  const disc = (r, z) => ring(plain ? 14 : 28, r, z), arc = (a, e, r, tops) => tops.map((t, i) => { const q = a + ((e - a) * i) / (tops.length - 1); return [Math.cos(q) * r, Math.sin(q) * r, TOP - 0.3, TOP + t]; });
  b.loft([disc(2.12, TOP - 0.5), disc(2.05, TOP + 0.08)], { edge: EDGE.NONE }).cap(disc(2.05, TOP + 0.08), STUFF.WALL);
  for (const [a, e, tops] of [[2.6, 3.7, [0.35, 0.9, 1.0, 0.5]], [4.2, 4.9, [0.7, 0.95, 0.4]], [0.2, 1.05, [0.75, 0.85, 0.3]]]) ragged(b, arc(a, e, 1.93, tops), { ...o, thick: 0.24, step: 0.4, course: 0.12, jag: 0.08, batter: 0.03 });
  // Platte auf niedrigem Sockelbau, davor breite Stufen
  const seat = frameAt([0, 0, TOP + 0.06], FACE), S = STUFF.STONE, E = plain ? EDGE.NONE : EDGE.ALL, H = 0.95;
  b.box(seat(0, -0.2, -0.05), FACE, 2.1, 1.75, 0.22, { stuff: S, edge: E }).box(seat(0, -0.2, 0.15), FACE, 1.85, 1.5, H - 0.32, { stuff: S, edge: E }).box(seat(0, -0.2, H - 0.18), FACE, 2.05, 1.7, 0.18, { stuff: S, edge: E }).box(seat(0, -0.2, H), FACE, 1.85, 1.5, 0.05, { stuff: STUFF.WALL, edge: EDGE.NONE });
  steps(b, seat(0, 1.55, 0), seat(0, 0.65, H), 0.95, { n: plain ? 3 : 6, stuff: S, plain });
  b.box(seat(0, -0.25, H), FACE, 0.86, 0.7, 0.36, { stuff: S, edge: E });
  for (const u of [-0.42, 0.42]) b.box(seat(u, -0.2, H), FACE, 0.16, 0.7, 0.62, { stuff: S, edge: E });
  // Die Schale: Platten im Halbrund hinter dem Sitz, nach oben leicht nach vorn geneigt, zur Mitte am höchsten. Rechts abgebrochen
  const M = plain ? 6 : 12, tall = (t) => (2.15 - 1.0 * Math.abs(t) ** 2.2) * (t > 0.3 ? 1 - (t - 0.3) * 0.95 : 1) + (plain ? 0 : Math.sin(t * 23) * 0.05);
  const shell = (t, r, z) => { const q = t * 1.75, lean = 1 - 0.13 * (z / 2.1) ** 2; return seat(Math.sin(q) * r * lean, -0.05 - Math.cos(q) * r * lean, H + z); };
  for (let k = 0; k < M; k++) {
    const t0 = -1 + (2 * k) / M, t1 = t0 + 2 / M, h0 = tall((t0 + t1) / 2), R = 0.92, Q = 0.74, levels = plain ? 1 : 3;
    for (let j = 0; j < levels; j++) {
      const z0 = (j / levels) * h0 - (j ? 0 : 0.05), z1 = ((j + 1) / levels) * h0;
      b.quad(shell(t1, R, z0), shell(t0, R, z0), shell(t0, R, z1), shell(t1, R, z1), S, EDGE.NONE).quad(shell(t0, Q, z0), shell(t1, Q, z0), shell(t1, Q, z1), shell(t0, Q, z1), S, EDGE.NONE);
    }
    b.quad(shell(t0, R, h0), shell(t0, Q, h0), shell(t1, Q, h0), shell(t1, R, h0), STUFF.WALL, EDGE.NONE);
    const near = [t0, t1].map((t) => t), low = [k ? tall(t0 - 1 / M) : -0.05, k + 1 < M ? tall(t1 + 1 / M) : -0.05];
    near.forEach((t, s) => { if (low[s] >= h0) return; const e = [shell(t, R, low[s]), shell(t, Q, low[s]), shell(t, Q, h0), shell(t, R, h0)]; if (s) b.quad(e[1], e[0], e[3], e[2], S, EDGE.NONE); else b.quad(...e, S, EDGE.NONE); });
  }
  // Zwei Pfeiler neben den Stufen, einer gebrochen
  for (const [u, v, h, cap] of [[-1.15, 1.05, 1.5, 1], [1.15, 1.05, 0.6, 0]]) column(b, seat(u, v, 0), 0.15, h, { cap: !!cap, plain, sink: 0.3 });
  if (plain) return b;
  fallen(b, seat(1.2, 0.7, 0.04), FACE - 2.2, 1.1, 0.12, rng, { parts: 3 }); rubble(b, seat(1.35, -0.7, 0), 0.6, 13, rng, { size: 0.2 });
  const put = (x, y) => [x, y, Math.max(height(x + AT[0], y + AT[1]), LAND(x + AT[0], y + AT[1])) - 0.06];
  for (const [x, y, h] of [[-3.0, -0.6, 1.1], [-2.6, -2.4, 1.2], [3.0, 1.8, 1.15], [2.6, 2.7, 0.95], [-3.8, 0.7, 0.85], [0.6, -3.5, 1.1], [1.9, 3.7, 0.9]]) tree(b, put(x, y), h, rng);
  // Steine und Büsche verwischen den Fuß
  for (let i = 0; i < 26; i++) { const a = rng() * TAU, r = 2.7 + rng() * 2.4, p = put(Math.cos(a) * r, Math.sin(a) * r); if (along(way, p[0], p[1])[0] < 0.45) continue; if (i % 2) shrub(b, p, 0.11 + rng() * 0.13, rng); else boulder(b, [p[0], p[1], p[2] + 0.02], 0.08 + rng() * 0.13, rng, STUFF.ROCK); }
  return b;
}
