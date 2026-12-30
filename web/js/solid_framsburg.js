/**
 * Framsburg (solid_framsburg.js): die verlassene Burg der Éothéod im Winkel zweier Flüsse. Kein Stein der Könige, sondern Erde und Holz:
 * ein grasbewachsener Ringwall mit Resten der Pfahlwand, ein schiefes Tor, auf dem Hügel die große Halle. Ihr First ist gebrochen, die
 * Sparren stehen wie Rippen, nur am Westgiebel liegt noch Stroh. Über dem Giebel kreuzen sich die Pferdeköpfe.
 *
 * Stoffe: GREEN Erde und Gras, WALL altes Holz, ROOF vermoostes Stroh, STONE Feldstein, ROCK ausgetretener Weg.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, rubble, tree } from "./solid_parts.js";
import { noiseOf } from "./solid_slope.js";
import { along, fell, soft } from "./solid_hang.js";
import { bush, graph, mild, panel } from "./solid_ruinen.js";

const { WALL, ROOF, STONE, ROCK, GREEN, DARK } = STUFF, SOUTH = Math.PI / 2, KNOLL = [-0.1, -0.9], HILL = 1.0, FACE = SOUTH - 0.45;
const GATE = 1.45, turn = (a) => Math.atan2(Math.sin(a), Math.cos(a)), CREST = (a) => 4.0 + 0.18 * Math.cos(a * 2 + 0.6); // GATE: Winkel des Tors
const PATH = [[0.7, 5.2, 0], [0.5, 3.9, 0], [0.7, 2.6, 0], [0.7, 1.5, 0], [0.5, 0.5, 0]];

export function buildFramsburg(plain = false) {
  const b = new Solid(), rng = dice(1977), noise = noiseOf(rng);
  const height = (x, y) => {
    const r = Math.hypot(x, y), a = Math.atan2(y, x), gate = Math.abs(turn(a - GATE)), slump = Math.abs(turn(a + 2.75));
    if (r > 5.2) return -1;
    const crest = 1.05 * soft((gate - 0.16) / 0.16) * (1 - 0.72 * (1 - soft((slump - 0.12) / 0.25))) + noise(x * 0.8, y * 0.8) * 0.12;
    const bank = crest * (1 - soft(Math.abs(r - CREST(a)) / 0.95)), hill = HILL * (1 - soft((Math.hypot((x - KNOLL[0]) / 1.35, y - KNOLL[1]) - 1.45) / 0.95));
    const h = Math.max(bank, hill, r < 4 ? 0.1 : 0) + noise(x * 1.3, y * 1.3) * 0.04;
    return h > 0.05 ? h : -1;
  };
  fell(b, { at: [0, 0], box: [-5.4, -5.4, 5.4, 5.4], step: plain ? 0.72 : 0.33, ground: () => 0, height, stuffOf: (x, y) => (along(PATH, x, y)[0] < 0.36 + noise(x * 2, y * 2) * 0.1 ? ROCK : GREEN) });
  mild(b, 0, 0.7);
  const lay = (x, y) => Math.max(0, height(x, y));
  // Pfahlwand auf dem Wall: in Gruppen stehen geblieben, unterschiedlich hoch abgefault
  const stake = (x, y, z, high, r, lean = 0, dir = 0) => { const at = (q, h) => ring(plain ? 3 : 5, q, z + h, { cx: x + Math.cos(dir) * lean * h, cy: y + Math.sin(dir) * lean * h }); b.loft([at(r, -0.2), at(r * 0.95, high * 0.86), at(0.015, high)], { stuff: WALL, edge: EDGE.NONE }); };
  for (let i = 0, n = plain ? 26 : 84; i < n; i++) {
    const a = (i / n) * TAU, stands = noise(Math.cos(a) * 2.1 + 5, Math.sin(a) * 2.1) + 0.12;
    if (Math.abs(turn(a - GATE)) < 0.27 || stands < 0 || Math.abs(turn(a + 2.75)) < 0.22) continue;
    const r = CREST(a), x = Math.cos(a) * r, y = Math.sin(a) * r;
    stake(x, y, lay(x, y), Math.min(1.15, 0.45 + stands * 2.2) * (0.8 + rng() * 0.3), plain ? 0.17 : 0.125, rng() * 0.16, a + rng() - 0.5);
  }
  // Tor: zwei starke Pfosten, der Sturz hängt an einer Seite herab
  const post = (a) => [Math.cos(a) * 4.05, Math.sin(a) * 4.05], [L, R] = [post(GATE + 0.25), post(GATE - 0.25)];
  for (const [[x, y], h] of [[L, 2.25], [R, 1.75]]) { b.box([x, y, -0.2], GATE, 0.3, 0.3, h + 0.2, { stuff: WALL, edge: plain ? EDGE.NONE : EDGE.ALL }); b.box([x, y, h * 0.72], GATE, 0.38, 0.38, 0.1, { stuff: WALL, edge: EDGE.NONE }); }
  b.beam([L[0] - 0.25, L[1], 2.2], [R[0] + 0.1, R[1] + 0.35, 0.95], 0.2, 0.22, WALL);
  // Die Halle: u längs von West nach Ost, v nach Süden
  const at = (u, v, z) => frameAt([KNOLL[0], KNOLL[1], HILL], FACE)(-u, v, z), W = 1.25, EAVE = 1.0, LONG = 2.65;
  const ridge = graph([[-LONG, 2.65], [0.2, 2.45], [0.45, 2.0], [LONG, 0.95]]), eave = graph([[-LONG, EAVE], [0.4, EAVE * 0.95], [LONG, 0.55]]);
  b.quad(at(-LONG, -W, 0.05), at(LONG, -W, 0.05), at(LONG, W, 0.05), at(-LONG, W, 0.05), ROCK, EDGE.NONE);
  const side = (s) => (u, v, z) => at(u, s * W + v, z), end = (s) => (u, v, z) => at(s * LONG + v, u, z), o = { rng, plain, deep: 0.24, course: 0.12, jag: 0.1, crown: STONE };
  panel(b, side(1), -LONG, -0.35, graph([[-LONG, 0.75], [-0.9, 0.7], [-0.35, 0.4]]), o); panel(b, side(1), 0.45, LONG, graph([[0.45, 0.35], [1.4, 0.55], [LONG, 0.3]]), o);
  panel(b, side(-1), -LONG, LONG, graph([[-LONG, 0.8], [0, 0.7], [1.3, 0.3], [LONG, 0.5]]), o); panel(b, end(-1), -W, W, () => 0.8, o); panel(b, end(1), -W, W, graph([[-W, 0.5], [0, 0.25], [W, 0.35]]), o);
  const beams = plain ? [-LONG, -1.1, 0.4, LONG - 0.1] : [-LONG, -1.95, -1.25, -0.55, 0.15, 0.9, 1.65, LONG - 0.1];
  for (const u of beams) for (const s of [-1, 1]) {
    if (u === 1.65 && s > 0) continue; // dieser Sparren liegt unten
    b.beam(at(u, s * W * 0.98, 0), at(u, s * W * 0.98, eave(u) + 0.05), 0.15, 0.15, WALL);
    b.beam(at(u, s * (W + 0.28), eave(u) - 0.16), at(u + (u > 0.4 ? 0.12 : 0), 0, ridge(u)), 0.13, 0.14, WALL);
  }
  b.beam(at(-LONG - 0.25, 0, 2.7), at(0.32, 0, 2.46), 0.17, 0.18, WALL).beam(at(0.5, 0.08, 1.98), at(LONG + 0.2, 0.05, 0.9), 0.17, 0.18, WALL); // der gebrochene First
  for (const s of [-1, 1]) b.beam(at(-LONG, s * W, EAVE + 0.05), at(0.3, s * W, EAVE), 0.13, 0.13, WALL);
  // Stroh am Westende, unten ausgefranst; ein Stück ist im Osten abgerutscht
  const thatch = (s, from, to, n, low, drop = 0) => { for (let i = 0; i < n; i++) { const u0 = from + ((to - from) * i) / n, u1 = from + ((to - from) * (i + 1)) / n, t = low[i % low.length], q = (u, k, up) => at(u, s * (W + 0.36) * k, eave(u) - 0.2 + (ridge(u) - eave(u) + 0.26) * (1 - k) + up - drop); b.quad(q(u0, 0, 0.12), q(u1, 0, 0.12), q(u1, t, 0.12), q(u0, t, 0.12), ROOF, plain ? EDGE.NONE : EDGE.ENDS).quad(q(u0, 0, 0), q(u1, 0, 0), q(u1, t, 0), q(u0, t, 0), DARK, EDGE.NONE).quad(q(u0, t, 0), q(u1, t, 0), q(u1, t, 0.12), q(u0, t, 0.12), ROOF, EDGE.NONE); if (i === n - 1) b.quad(q(u1, 0, 0), q(u1, t, 0), q(u1, t, 0.12), q(u1, 0, 0.12), ROOF, EDGE.NONE); } };
  thatch(1, -LONG - 0.15, -1.0, 4, [1, 1, 0.82, 0.5]); thatch(-1, -LONG - 0.15, -0.4, 5, [1, 1, 1, 0.8, 0.45]); thatch(-1, 1.2, 2.3, 3, [0.9, 1, 0.8]);
  // Gekreuzte Giebelbretter mit Pferdeköpfen
  for (const s of [-1, 1]) { const x = -LONG - 0.24, neck = at(x, -s * 0.5, 3.35); b.beam(at(x, s * (W + 0.35), EAVE - 0.1), neck, 0.12, 0.2, WALL); b.beam(neck, at(x, -s * 0.98, 3.3), 0.13, 0.2, WALL); if (!plain) b.beam(at(x, -s * 0.42, 3.38), at(x, -s * 0.4, 3.62), 0.07, 0.09, WALL); }
  // Wachturm aus Balken, hat sich geneigt
  const tower = [-2.3, -3.15], base = lay(...tower), leg = (u, v, h) => [tower[0] + u * (0.62 - h * 0.07) + h * 0.12, tower[1] + v * (0.62 - h * 0.07) + h * 0.03, base + h], legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], tall = [3.7, 3.1, 3.6, 2.3];
  legs.forEach(([u, v], i) => { b.beam(leg(u, v, -0.4), leg(u, v, tall[i]), 0.16, 0.16, WALL); const [p, q] = legs[(i + 1) % 4]; for (const h of [1.05, 2.2]) b.beam(leg(u, v, h), leg(p, q, h), 0.1, 0.11, WALL); if (!plain && i !== 2) b.beam(leg(u, v, 0.15), leg(p, q, 1.05), 0.08, 0.08, WALL); });
  for (let i = 0; i < 5; i++) if (i !== 3) { const v = -0.9 + i * 0.42; b.beam(leg(-1.25, v, 2.32), leg(1.25, v, 2.32), 0.26, 0.07, WALL); }
  // Hütte im Hof: nur noch das Gerippe
  const hut = frameAt([-2.5, 1.75, 0.08], 0.9); for (const u of [-0.5, 0, 0.5]) for (const s of [-1, 1]) if (!(u === 0.5 && s > 0)) b.beam(hut(u, s * 0.5, 0), hut(u, 0, 0.95 - (u + 0.5) * 0.25), 0.09, 0.09, WALL);
  b.beam(hut(-0.6, 0, 0.98), hut(0.6, 0, 0.7), 0.09, 0.1, WALL); b.quad(hut(-0.55, -0.6, 0.06), hut(-0.02, -0.6, 0.06), hut(-0.02, 0, 0.92), hut(-0.55, 0, 1.0), ROOF, EDGE.NONE);
  if (plain) return b;
  b.beam(at(1.1, 0.4, 0.12), at(2.5, 1.9, -0.1), 0.13, 0.14, WALL).beam(at(0.6, -0.5, 0.12), at(1.9, 0.5, 0.2), 0.13, 0.14, WALL); // gestürzte Sparren
  for (let i = 0; i < 6; i++) { const a = -2.75 + (rng() - 0.5) * 0.5, r = 4.2 + rng() * 0.6, x = Math.cos(a) * r, y = Math.sin(a) * r, t = rng() * 3; b.beam([x, y, 0.3], [x + Math.cos(t) * 0.8, y + Math.sin(t) * 0.8, 0.2], 0.12, 0.12, WALL); }
  rubble(b, at(1.6, 1.7, -0.15), 0.6, 10, rng, { size: 0.17 }); rubble(b, [2.3, 1.3, 0.1], 0.4, 6, rng, { size: 0.16 });
  tree(b, at(1.1, -0.35, 0), 1.9, rng); // im Saal ist ein Baum aufgegangen
  for (const [x, y, h] of [[-3.6, -2.9, 1.3], [4.3, 1.9, 1.15]]) tree(b, [x, y, lay(x, y) - 0.05], h, rng);
  for (let i = 0; i < 12; i++) { const a = rng() * TAU, r = 2.9 + rng() * 1.9, x = Math.cos(a) * r, y = Math.sin(a) * r; if (along(PATH, x, y)[0] > 0.6) bush(b, [x, y, lay(x, y) - 0.03], 0.1 + rng() * 0.1, rng); }
  return b;
}
