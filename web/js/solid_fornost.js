/**
 * Fornost Erain (solid_fornost.js): die verlassene Königsstadt am Südhang der Nordhöhen. Drei Mauerringe steigen den Hang hinauf, die
 * Tore stehen leer, der Grünweg läuft als Königsstraße durch alle drei. Oben der gespaltene Bergfried und die Halle ohne Dach.
 * Seit tausend Jahren wächst Gras in den Straßen. buildFornost ist das Mauerwerk, buildFornostHill der Hang mit den Terrassen.
 * Alle Mauern sind aus Quadern in waagrechten Lagen gesetzt (ashlar), die Lagen passen zur Quaderhöhe row in orte/ruinen.js.
 *
 * Stoffe: STONE grauer Stein Arnors, WALL bemooste Bruchkanten und Pflaster, GREEN Gras, ROOF Königsstraße, ROCK der Grünweg vor dem Tor.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, frameAt, rubble, steps, tree } from "./solid_parts.js";
import { noiseOf, smooth } from "./solid_slope.js";
import { along, fell, outside, soft } from "./solid_hang.js";
import { ashlar, bush, column, fallen, freeArch, graph, keep, mild, panel } from "./solid_ruinen.js";

const ROW = 0.4, SOUTH = Math.PI / 2, LOW = 0.7, MID = 2.1, HIGH = 3.7; // Höhen der drei Höfe
const LOWER = [[-7.0, -1.4], [-6.5, 2.4], [-4.3, 4.9], [-0.8, 6.2], [3.2, 6.2], [5.8, 4.2], [6.9, 0.8], [6.3, -2.6], [4.2, -5.6], [0, -6.8], [-4.6, -5.4]];
const MIDDLE = [[-4.9, -2.4], [-4.2, 0.6], [-1.6, 2.1], [2.2, 2.1], [4.6, 0.3], [4.8, -2.8], [3.4, -5.4], [0, -6.5], [-3.6, -5.2]];
const UPPER = [[-2.9, -3.4], [-2.3, -1.7], [2.2, -1.7], [2.9, -3.4], [2.5, -5.6], [0, -6.3], [-2.4, -5.6]];
/** Königsstraße vom Ende des Grünwegs durch die Tore, dazu eine Gasse nach Westen und eine nach Osten. */
const STREET = [[3.9, 10.6, 0.04], [3.1, 8.6, 0.1], [2.0, 6.9, 0.5], [1.7, 5.4, LOW], [1.0, 3.4, LOW], [0.3, 2.3, MID], [0.0, 0.2, MID], [0, -1.2, HIGH]];
const LANES = [[[1.4, 4.4, LOW], [-2.6, 3.7, LOW], [-5.2, 1.4, LOW], [-5.7, -1.6, LOW]], [[1.4, 4.2, LOW], [4.4, 2.6, LOW], [5.6, 0, LOW], [5.4, -2.4, LOW]]];

function terraces(noise) {
  const bank = (poly, z, wide) => (x, y, base) => { const d = outside(poly, x, y); return base + (z - base) * (1 - soft(d / (wide + noise(x * 0.7, y * 0.7) * 0.3))); };
  const rings = [bank(LOWER, LOW, 3.2), bank(MIDDLE, MID, 0.95), bank(UPPER, HIGH, 0.95)];
  return (x, y) => {
    let h = -0.12;
    for (const r of rings) h = r(x, y, h);
    const [d, z] = along(STREET, x, y);
    if (d < 1) h += (z - h) * soft((1 - d) / 0.5);
    return h + noise(x * 1.1, y * 1.1) * 0.07 * soft((h + 0.1) * 2);
  };
}

export function buildFornostHill(plain = false) {
  const b = new Solid(), rng = dice(1974), noise = noiseOf(rng), height = terraces(noise);
  fell(b, { at: [0, 0], box: [-10.8, -10.4, 10.4, 10.8], step: plain ? 0.68 : 0.3, ground: () => 0, height: (x, y) => { const h = height(x, y); return h > 0.02 ? h : -1; }, stuffOf: (x, y, z, steep) => {
    const worn = noise(x * 1.9 + 7, y * 1.9);
    if (outside(LOWER, x, y) === 0 && LANES.some((l) => along(l, x, y)[0] < 0.3 + worn * 0.2)) return noise(x * 0.9 + 3, y * 0.9 + 7) > 0.22 ? STUFF.GREEN : STUFF.WALL; // Gassen, stellenweise zugewachsen
    return STUFF.GREEN;
  } });
  mild(b);
  // Königsstraße als eigenes Band, damit ihre Ränder glatt laufen
  const total = STREET.slice(1).reduce((l, p, i) => l + Math.hypot(p[0] - STREET[i][0], p[1] - STREET[i][1]), 0), n = plain ? 14 : 44, bend = (t) => smooth(STREET, t * (STREET.length - 1), false);
  const cut = (i) => { const t = i / n, [x, y] = bend(t), [px, py] = bend(Math.max(0, t - 0.01)), [qx, qy] = bend(Math.min(1, t + 0.01)), l = Math.hypot(qx - px, qy - py) || 1, w = 0.5 - 0.1 * t + noise(t * total, 3) * 0.05; return [-1, 0, 1].map((k) => { const u = x - ((qy - py) / l) * w * k, v = y + ((qx - px) / l) * w * k; return [u, v, Math.max(height(u, v), height(x, y)) + 0.07]; }); };
  const first = b.data.length;
  for (let i = 0; i < n; i++) { const p = cut(i), q = cut(i + 1); for (const k of [0, 1]) { const grown = noise(i * 0.31 + k * 9, 21) + (k ? 0.05 : 0); if (!plain && i / n > 0.3 && grown > 0.34) continue; b.quad(p[k], q[k], q[k + 1], p[k + 1], i / n < 0.2 + grown * 0.12 ? STUFF.ROCK : STUFF.ROOF, EDGE.NONE); } } // draußen Erde wie der Grünweg, drinnen Platten, dazwischen Gras
  for (let q = first; q < b.data.length; q += STRIDE) [b.data[q + 3], b.data[q + 4], b.data[q + 5]] = [0.08, 0.04, 0.996]; // eine Richtung für alle Platten, sonst zeigten sich helle und dunkle Querstreifen
  return b;
}

export function buildFornost(plain = false) {
  const b = new Solid(), rng = dice(2851), o = { rng, plain };
  // Unterer Ring: weit, an drei Stellen eingestürzt
  ashlar(b, [[0.6, 6.15, 0, 2.4], [-0.8, 6.1, 0, 2.3], [-2.6, 5.4, 0, 2.0], [-3.2, 5.2, 0, 1.0]], { ...o, thick: 0.56, both: true });
  ashlar(b, [[-4.2, 4.75, 0, 1.5], [-5.3, 3.5, 0, 2.2], [-6.4, 2.3, 0, 2.3], [-6.8, 0.2, 0, 1.9], [-6.9, -1.4, 0, 1.2], [-6.4, -2.4, 0, 1.0]], { ...o, thick: 0.56, both: true });
  ashlar(b, [[3.1, 6.1, 0, 2.5], [4.6, 5.1, 0, 2.2], [5.7, 4.15, 0, 2.4], [6.4, 2.4, 0, 1.4], [6.6, 1.8, 0, 0.95]], { ...o, thick: 0.56, both: true });
  ashlar(b, [[6.8, 0.6, 0, 1.6], [6.5, -1.4, 0, 2.2], [6.2, -2.6, 0, 2.1], [5.2, -4.2, 0, 1.6], [4.2, -5.4, 0, 2.3]], { ...o, thick: 0.56, both: true });
  // Mittlerer Ring mit eigener Futtermauer über dem unteren Hof
  ashlar(b, [[-0.7, 2.05, 0.4, 3.4], [-1.7, 2.0, 0.4, 3.2], [-3.0, 1.25, 0.4, 2.5], [-4.1, 0.55, 0.4, 3.0], [-4.75, -2.3, 0.4, 3.3], [-3.5, -5.1, 0.4, 2.7]], { ...o, thick: 0.48, both: true });
  ashlar(b, [[1.3, 2.05, 0.4, 3.5], [2.3, 2.0, 0.4, 3.0], [3.5, 1.1, 0.4, 2.3], [4.5, 0.3, 0.4, 2.8], [4.7, -2.7, 0.4, 3.2], [3.4, -5.2, 0.4, 3.4]], { ...o, thick: 0.48, both: true });
  // Oberburg
  ashlar(b, [[-0.8, -1.75, 1.8, 4.6], [-2.2, -1.75, 1.8, 4.9], [-2.8, -3.4, 1.8, 4.4], [-2.35, -5.5, 1.8, 4.7], [0, -6.2, 1.8, 4.2], [2.4, -5.5, 1.8, 4.8], [2.8, -3.4, 1.8, 4.3], [2.15, -1.75, 1.8, 5.0], [0.8, -1.75, 1.8, 4.6]], { ...o, thick: 0.42, both: true });
  // Torrest: zwei eckige Türme, der Bogen dazwischen steht noch
  const gate = frameAt([1.9, 6.15, LOW - 0.1], SOUTH);
  keep(b, gate(1.3, 0, 0), 0.82, 4.2, { ...o, low: 2.4, turn: 2.6, belts: [2.0], slits: [[SOUTH, 0.75, 0.24, 0.75], [Math.PI, 0.75, 0.24, 0.75]], sink: 1 });
  keep(b, gate(-1.35, 0, 0), 0.82, 2.9, { ...o, low: 1.2, turn: 3.6, slits: [[SOUTH, 0.55, 0.24, 0.55]], sink: 1 });
  panel(b, gate, -0.6, 0.6, graph([[-0.6, 2.4], [0, 2.4], [0.6, 2.8]]), { ...o, deep: 0.8, course: ROW, holes: [{ u: 0, wide: 0.94, high: 1.6 }], jag: 0 });
  // Türme im Ring: rund wirkende Ecktürme an der Unterstadt, dazu niedrige Stümpfe, wo die Mauer fällt
  keep(b, [-6.2, 2.75, LOW - 0.3], 0.85, 3.3, { ...o, sides: 8, low: 1.5, turn: 2.4, belts: [1.2], slits: [[SOUTH, 1.5, 0.2, 0.55], [SOUTH + Math.PI / 4, 1.5, 0.2, 0.55]] });
  keep(b, [5.75, 4.05, LOW - 0.3], 0.85, 2.5, { ...o, sides: 8, low: 1.1, turn: -0.6 });
  keep(b, [-6.75, -1.5, LOW - 0.5], 0.75, 2.0, { ...o, low: 0.9, turn: -2.2 });
  keep(b, [6.2, -2.7, LOW - 0.5], 0.75, 2.7, { ...o, low: 1.4, turn: -0.5 });
  keep(b, [4.2, -5.4, LOW - 0.5], 0.75, 2.9, { ...o, low: 1.5, turn: -1.2 });
  keep(b, [-4.55, -0.3, MID - 0.5], 0.8, 3.9, { ...o, low: 2.2, turn: -2.4, belts: [1.6], slits: [[Math.PI, 2.0, 0.22, 0.6], [SOUTH, 0.7, 0.22, 0.6]], sink: 1.4 });
  keep(b, [4.6, -1.2, MID - 0.5], 0.8, 2.9, { ...o, low: 1.6, turn: 0.4, slits: [[0, 0.8, 0.22, 0.6]], sink: 1.4 });
  // Bergfried: Zwei Seiten ragen noch auf, die beiden anderen sind in den Hof gestürzt
  keep(b, [-1.25, -4.55, HIGH - 0.2], 1.15, 5.6, { ...o, wall: 0.42, low: 1.9, turn: -2.5, belts: [1.6], sink: 1, slits: [[SOUTH, 0.5, 0.28, 0.8], [Math.PI, 0.6, 0.28, 0.8], [Math.PI, 2.6, 0.28, 0.85], [-SOUTH, 0.6, 0.28, 0.8], [-SOUTH, 2.6, 0.28, 0.85]] });
  // Königshalle: Giebel mit hohen Fenstern, Bogenreihen an den Seiten
  const hall = frameAt([1.25, -3.9, HIGH - 0.02], SOUTH), arcade = (n, from, gap, wide, high) => Array.from({ length: n }, (_, i) => ({ u: from + i * gap, wide, high }));
  panel(b, (u, v, z) => hall(u, v - 1.45, z), -1.0, 1.0, graph([[-1, 1.5], [-0.5, 2.5], [0, 3.0], [0.45, 2.4], [0.62, 1.5], [1, 1.2]]), { ...o, deep: 0.3, course: ROW / 2, holes: [{ u: -0.42, wide: 0.34, high: 1.75, low: 0.5 }, { u: 0.12, wide: 0.34, high: 2.1, low: 0.5 }], jag: 0.08 });
  panel(b, (u, v, z) => hall(u, v + 1.45, z), -1.0, 1.0, graph([[-1, 0.8], [-0.4, 1.5], [0.3, 1.3], [1, 1.9]]), { ...o, deep: 0.3, course: ROW / 2, holes: [{ u: 0, wide: 0.6, high: 1.1 }], jag: 0.1 });
  for (const [s, tops] of [[1, [[-1.45, 1.4], [0, 1.6], [0.8, 0.7], [1.45, 1.8]]], [-1, [[-1.45, 1.7], [-0.5, 1.5], [0.4, 1.7], [1.45, 0.9]]]]) panel(b, (u, v, z) => hall(s * (1 - v), u, z), -1.45, 1.45, graph(tops), { ...o, deep: 0.28, course: ROW / 2, holes: arcade(3, -0.92, 0.92, 0.52, 1.05), jag: 0.1 });
  // Mittlerer Hof: leeres Tor, Säulengang, Treppen
  freeArch(b, frameAt([0.3, 2.0, LOW + 0.3], SOUTH), 1.05, 2.7, { thick: 0.34, deep: 0.55, sink: 0.6, plain });
  freeArch(b, frameAt([0, -1.75, MID + 0.5], SOUTH), 0.95, 2.4, { thick: 0.28, deep: 0.45, sink: 0.6, upto: 0.72, plain });
  steps(b, [0.75, 3.25, LOW - 0.05], [0.35, 2.1, MID], 1.0, { n: 7, stuff: STUFF.WALL, plain }); steps(b, [0, -0.45, MID - 0.05], [0, -1.7, HIGH], 0.9, { n: 8, stuff: STUFF.WALL, plain });
  for (const [i, h, cap] of [[0, 1.5, 1], [1, 1.5, 1], [2, 0.6, 0], [3, 1.15, 0], [4, 1.5, 1]]) column(b, [-3.9 + i * 0.62, -0.9 - i * 0.16, MID], 0.13, h, { cap: !!cap, plain });
  if (!plain) { b.box([-3.59, -0.98, MID + 1.5], SOUTH - 0.25, 0.9, 0.26, 0.17, { stuff: STUFF.STONE }); fallen(b, [-2.3, -0.4, MID], 0.5, 1.2, 0.12, rng); }
  // Häuser der Unterstadt längs der Gassen, zwei im mittleren Hof
  const homes = [[-1.4, 4.75, 1.72, 1.5, 0.95, 1.15], [-3.4, 2.85, -1.1, 1.3, 0.9, 1.0], [-5.55, 0.2, 0.1, 1.3, 0.85, 1.2], [-5.6, -2.0, 0.05, 1.1, 0.9, 0.8], [3.7, 4.5, 2.35, 1.35, 0.9, 1.1], [5.65, 1.4, 3.0, 1.15, 0.85, 1.0], [5.5, -3.0, 3.3, 1.2, 0.85, 1.1]];
  for (const [x, y, a, w, d, h] of homes) home(b, [x, y, LOW], a, w, d, h, o);
  home(b, [3.2, -0.4, MID], 2.6, 1.3, 0.95, 1.1, o); home(b, [-1.9, 0.9, MID], -1.3, 1.2, 0.85, 0.95, o);
  if (plain) return b;
  for (const [x, y, z, r, n] of [[-0.1, -3.4, HIGH, 0.7, 10], [3.6, 0.6, MID - 0.6, 0.6, 7]]) rubble(b, [x, y, z], r, n, rng, { size: 0.22 });
  for (const [x, y, z, h] of [[-4.6, 3.1, LOW, 1.15], [4.9, -4.1, LOW, 1.2], [2.6, 0.7, MID, 1.0], [-3.2, -3.9, MID, 1.25], [2.35, 4.9, LOW, 0.85]]) tree(b, [x, y, z - 0.05], h, rng);
  // Der Übergang ins Land: Quader aus den Lücken liegen im Gras, dazwischen Büsche und Bäume, nach außen immer weniger
  const height = terraces(noiseOf(dice(1974))), put = (x, y) => [x, y, Math.max(0, height(x, y)) - 0.04], off = (x, y) => along(STREET, x, y)[0] > 0.9;
  const breach = [[-3.8, 5.0], [6.9, 1.2], [-6.0, -3.4], [-3.0, -5.9], [3.0, 6.8]]; // hier ist der Ring gefallen
  for (const [x, y] of breach) for (let i = 0; i < 13; i++) { const a = Math.atan2(y, x) + (rng() - 0.5) * 0.5, r = Math.hypot(x, y) + (rng() ** 1.6) * 2.3 - 0.4, s = 0.42 - (r - 6) * 0.07, p = put(Math.cos(a) * r, Math.sin(a) * r); if (off(p[0], p[1])) b.box([p[0], p[1], p[2] - s * 0.3], rng() * 6.3, s * (0.9 + rng() * 0.7), s * 0.8, s * (0.7 + rng() * 0.4), { stuff: STUFF.STONE, edge: EDGE.NONE }); }
  for (let i = 0; i < 46; i++) { const a = rng() * 6.283, r = 6.5 + rng() ** 1.4 * 3.3, p = put(Math.cos(a) * r, Math.sin(a) * r * 0.96); if (off(p[0], p[1])) bush(b, p, 0.15 + rng() * 0.13, rng); }
  for (let i = 0; i < 16; i++) { const [x, y] = [LOWER, MIDDLE][i % 2][Math.floor(rng() * 9)], p = put(x * 0.86 + rng() - 0.5, y * 0.86 + rng() - 0.5); if (off(p[0], p[1])) bush(b, p, 0.14 + rng() * 0.1, rng); }
  for (const [x, y, h] of [[-2.4, 7.1, 0.95], [8.2, -0.6, 0.95], [-7.9, 1.0, 1.0], [-7.3, 3.9, 0.8], [7.4, 3.6, 0.85], [-5.6, 6.0, 0.75], [5.2, 7.0, 0.8]]) tree(b, put(x, y), h, rng);
  return b;
}

/** Grundmauern eines Hauses: Eine Ecke steht am höchsten, vorn die Türöffnung. Halbe Lagen, sonst sähe das Haus wie ein Turm aus. */
function home(b, [x, y, z], a, wide, deep, high, { rng, plain }) {
  const at = frameAt([x, y, 0], a), w = wide / 2, d = deep / 2, best = Math.floor(rng() * 4), tall = [0, 1, 2, 3].map((i) => z + high * [1.1, 0.7, 0.3, 0.6][(i - best + 4) % 4]);
  const line = [[-w, d], [w, d], [w, -d], [-w, -d], [-w, d]].map(([u, v], i) => { const [p, q] = at(u, v); return [p, q, z, tall[i % 4]]; });
  ashlar(b, line, { thick: 0.18, row: ROW / 2, block: 0.44, jag: 0.12, batter: 0, ink: false, holes: [{ i: 0, u: w, wide: 0.34, from: z, to: z + 0.62 }], rng, plain });
}
