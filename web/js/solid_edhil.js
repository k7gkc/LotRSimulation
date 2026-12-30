/**
 * Ost-in-Edhil (solid_edhil.js): die Stadt der Elbenschmiede in Eregion. Von der Halle der Mírdain stehen nur die hohen Spitzbögen, wie
 * Rippen hintereinander. Davor ein runder Platz mit dem achtstrahligen Stern, ringsum schlanke Bogengänge, dazwischen Stechpalmen,
 * die niemand mehr schneidet. Anders als in Arnor gibt es keine Quader und keine dicken Mauern: alles ist dünn, hoch und geschwungen.
 *
 * Stoffe: STONE fast weißer Stein, WALL Platten, ROOF dunkle Einlegearbeit des Sterns, ROCK Laub der Stechpalmen, GREEN Gras.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, rubble, steps } from "./solid_parts.js";
import { noiseOf } from "./solid_slope.js";
import { fell, soft } from "./solid_hang.js";
import { bush, column, fallen, freeArch, stump } from "./solid_ruinen.js";

const SOUTH = Math.PI / 2, LOW = 0.3, PLAZA = [-0.5, 1.7], STAGE = 0.62;

/** Stechpalme: dichter, dunkler Kegel auf kurzem Stamm. */
function holly(b, [x, y, z], high, rng, plain) {
  const n = plain ? 5 : 8, at = (r, h, k = 0) => ring(n, r, z + high * h, { cx: x, cy: y, rot: k }).map(([p, q, t]) => [p + (rng() - 0.5) * r * 0.22, q + (rng() - 0.5) * r * 0.22, t + (rng() - 0.5) * high * 0.03]);
  b.loft([ring(5, high * 0.045, z - 0.1, { cx: x, cy: y }), ring(5, high * 0.04, z + high * 0.2, { cx: x, cy: y })], { stuff: STUFF.DARK, edge: EDGE.NONE });
  const tiers = plain ? [[at(high * 0.2, 0.12), at(high * 0.24, 0.32), at(0.02, 1)]] : [[at(high * 0.13, 0.1), at(high * 0.27, 0.2), at(high * 0.12, 0.52)], [at(high * 0.12, 0.42, 0.3), at(high * 0.21, 0.48, 0.3), at(high * 0.07, 0.78, 0.3)], [at(high * 0.08, 0.7, 0.6), at(high * 0.13, 0.75, 0.6), at(0.015, 1.02)]];
  for (const t of tiers) b.loft(t, { stuff: STUFF.ROCK, edge: EDGE.NONE });
}

export function buildEdhil(plain = false) {
  const b = new Solid(), rng = dice(1697), noise = noiseOf(rng), o = { rng, plain };
  const height = (x, y) => { const r = Math.hypot(x, y * 1.04) + noise(x * 0.6, y * 0.6) * 0.4, h = LOW * (1 - soft((r - 5.0) / 1.0)) + noise(x * 0.9, y * 0.9) * 0.05; return h > 0.05 && r < 6 ? h : -1; };
  fell(b, { at: [0, 0], box: [-6.4, -6.4, 6.4, 6.4], step: plain ? 0.75 : 0.36, ground: () => 0, height, stuffOf: (x, y) => { const r = Math.hypot(x, y); return r < 4.7 && (Math.abs(r - 4.2) < 0.5 || Math.abs(x + 0.5) < 0.7 && y > 3) && noise(x * 0.9, y * 0.9 + 8) > -0.05 ? STUFF.WALL : STUFF.GREEN; } });
  // Der Platz mit dem Stern
  const disc = (r, z, n = plain ? 16 : 32) => ring(n, r, z, { cx: PLAZA[0], cy: PLAZA[1] });
  b.loft([disc(2.35, 0), disc(2.32, STAGE - 0.16), disc(2.12, STAGE - 0.16), disc(2.1, STAGE)], { edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(disc(2.1, STAGE), STUFF.WALL);
  const ray = (a, long, half, z) => { const q = (r, t) => [PLAZA[0] + Math.cos(a + t) * r, PLAZA[1] + Math.sin(a + t) * r, z]; b.quad(q(0, 0), q(half * 2.1, -0.39), q(long, 0), q(half * 2.1, 0.39), STUFF.ROOF, EDGE.NONE); };
  for (let i = 0; i < 8; i++) ray((i / 8) * TAU + SOUTH, i % 2 ? 1.3 : 1.85, 0.32, STAGE + 0.02 + (i % 2) * 0.006);
  steps(b, [PLAZA[0], 4.75, LOW], [PLAZA[0], 3.75, STAGE], 1.3, { n: plain ? 2 : 4, stuff: STUFF.STONE, plain });
  // Halle der Mírdain: fünf hohe Bögen hintereinander, die hinteren tragen noch den First
  const hall = frameAt([2.55, -1.75, LOW], 1.95), W = 2.7, H = 4.7, row = [[-2.7, 0, 1], [-1.45, 0, 1], [-0.2, 0, 1], [1.05, 0, 0.62], [2.3, 0, 1]];
  for (const [v, from, upto] of row) freeArch(b, (u, w, z) => hall(u, v + w, z), W, H - (v > 2 ? 0.7 : 0), { thick: 0.19, deep: 0.3, spitz: true, from, upto, plain });
  freeArch(b, (u, w, z) => hall(u, 1.05 + w, z), W, H, { thick: 0.19, deep: 0.3, spitz: true, from: 0.86, upto: 1, plain });
  b.beam(hall(0, -2.85, H + 0.12), hall(0, -0.05, H + 0.12), 0.2, 0.2, STUFF.STONE);
  if (!plain) for (const s of [-1, 1]) { b.beam(hall(s * (W / 2 + 0.06), -2.85, 2.3), hall(s * (W / 2 + 0.06), -0.05, 2.3), 0.14, 0.14, STUFF.STONE); for (const v of [-2.08, -0.83]) freeArch(b, frameAt(hall(s * (W / 2 + 0.05), v, 0), 1.95 + SOUTH), 0.82, 1.9, { thick: 0.1, deep: 0.14, spitz: true }); }
  b.quad(hall(-W / 2, -2.85, 0.05), hall(W / 2, -2.85, 0.05), hall(W / 2, 2.45, 0.05), hall(-W / 2, 2.45, 0.05), STUFF.WALL, EDGE.NONE);
  // Der Nadelturm: schlank, mit Blütenkranz, darüber zerbrochen
  const T = [-3.35, -2.5, LOW - 0.1], crown = (r, z) => ring(plain ? 6 : 10, r, T[2] + z, { cx: T[0], cy: T[1], rot: 0 });
  stump(b, T, 0.72, 7.4, { ...o, sides: 10, rot: 0, low: 5.5, turn: 2.5, taper: 0.62, wall: 0.14, belts: [0.2], slits: [[1.25, 0.15, 0.4, 1.1, true], [1.25, 2.1, 0.2, 0.75, true], [2.5, 2.7, 0.2, 0.75, true], [0.3, 1.8, 0.2, 0.75, true], [1.25, 4.75, 0.18, 0.5, true]] });
  b.loft([crown(0.5, 3.55), crown(0.62, 3.95), crown(0.98, 4.25), crown(0.98, 4.35), crown(0.5, 4.36)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS });
  if (!plain) for (let i = 0; i < 5; i++) { const a = 0.25 + (i / 5) * TAU; b.beam([T[0] + Math.cos(a) * 1.15, T[1] + Math.sin(a) * 1.15, 0.1], [T[0] + Math.cos(a) * 0.56, T[1] + Math.sin(a) * 0.56, 2.6], 0.16, 0.2, STUFF.STONE); }
  // Bogengänge auf dem Außenring, mit Lücken; [Winkel, stehen von, bis]
  const R = 5.15, gang = [[2.02, 0, 1], [2.26, 0, 1], [2.5, 0, 0.55], [2.98, 0.6, 1], [3.22, 0, 1], [3.46, 0, 1], [-1.75, 0, 1], [-1.51, 0, 1], [-1.27, 0, 0.4], [0.1, 0.55, 1], [0.34, 0, 1], [0.58, 0, 1], [0.82, 0, 1], [1.06, 0, 0.5]];
  for (const [a, from, upto] of gang) freeArch(b, frameAt([Math.cos(a) * R, Math.sin(a) * R, LOW - 0.05], a), 1.0, 2.25, { thick: 0.13, deep: 0.2, spitz: true, from, upto, plain });
  if (!plain) for (const [p, q] of [[1.9, 2.38], [3.1, 3.58], [-1.87, -1.39], [0.22, 0.94]]) for (let k = 0; k < 3; k++) { const s = (t) => { const a = p + ((q - p) * t) / 3; return [Math.cos(a) * R, Math.sin(a) * R, LOW + 2.36]; }; b.beam(s(k), s(k + 1), 0.24, 0.1, STUFF.STONE); }
  // Säulen der Straße zum Fluss
  for (const [x, y, h, cap] of [[-1.45, 4.1, 2.2, 1], [0.45, 4.1, 1.1, 0], [-1.45, 5.3, 0.8, 0], [0.45, 5.3, 2.2, 1], [-2.75, 2.9, 1.5, 0], [-2.9, 0.9, 2.2, 1]]) column(b, [x, y, LOW], 0.105, h, { cap: !!cap, plain });
  // Stechpalmen
  for (const [x, y, h] of [[-4.0, 2.9, 1.9], [2.6, 3.7, 1.7], [-1.0, -1.5, 2.1], [4.7, -2.6, 1.6], [-4.75, -0.6, 1.4], [-0.9, -4.2, 1.8], [4.3, 1.5, 1.35]]) holly(b, [x, y, LOW - 0.08], h, rng, plain);
  if (plain) return b;
  fallen(b, [1.1, 2.6, LOW], 0.7, 1.7, 0.1, rng); fallen(b, [-3.3, 4.0, LOW], 5.6, 1.3, 0.1, rng); fallen(b, [3.7, 0.9, LOW], 2.6, 1.5, 0.12, rng);
  rubble(b, [2.0, 0.4, LOW], 0.6, 8, rng, { size: 0.16 }); rubble(b, [-2.6, -1.6, LOW], 0.5, 8, rng, { size: 0.18 });
  for (let i = 0; i < 24; i++) { const a = rng() * TAU, r = 5.2 + rng() * 1.4; bush(b, [Math.cos(a) * r, Math.sin(a) * r, 0], 0.09 + rng() * 0.1, rng, STUFF.ROCK); }
  for (let i = 0; i < 18; i++) { const a = rng() * TAU, r = 5.1 + rng() ** 1.6 * 1.6, s = 0.12 + rng() * 0.14; b.box([Math.cos(a) * r, Math.sin(a) * r, -0.05], rng() * 6, s * 1.5, s, s * 0.8, { stuff: STUFF.STONE, edge: EDGE.NONE }); } // Steine im Gras
  return b;
}
