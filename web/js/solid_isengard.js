/**
 * Isengart als Körper (solid_isengard.js), wie es unter Saruman aussah: der Ring aus gewachsenem Fels, der sich im Norden und
 * Westen an die Ausläufer des Methedras lehnt, das einzige Tor im Süden als Tunnel durch die Wand, innen Türen und Fenster im
 * Fels. Gepflasterte Wege laufen zwischen Pfeilern und Ketten zur Mitte, dazwischen Schächte unter Steinkuppeln. In der Mitte
 * der Orthanc: vier vielkantige Pfeiler, zu einem verwachsen, oben vier Hörner. Seine Tür liegt im Osten zwischen zwei Pfeilern.
 * Maße in Daten-Pixeln um den Ort aus solid_sites.js. ROOF ist hier der schwarze Stein des Orthanc, GREEN der nackte Boden.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { SITES } from "./solid_sites.js";

const TAU = Math.PI * 2, { gate: GATE, ring: R } = SITES.Isengard, EAST = 0;
const HIGH = 1.7; // Höhe der Wand
/** Der Boden im Ring ist eine flache Schale. */
const ground = (r) => 0.1 + 0.42 * Math.max(0, (r - 7.2) / (R - 7.7)) ** 1.5, FLOOR = ground(R - 0.8);
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const spot = (a, r, side = 0) => [Math.cos(a) * r - Math.sin(a) * side, Math.sin(a) * r + Math.cos(a) * side];
const soft = (t) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/** Stehende Fläche mit Rundbogen: Mitte p am Boden z, Blick nach a. */
function arch(b, [x, y], z, a, wide, high, stuff = STUFF.DARK) {
  const w = wide / 2, shape = [[-w, 0], [w, 0], [w, high * 0.62], [w * 0.7, high * 0.88], [0, high], [-w * 0.7, high * 0.88], [-w, high * 0.62]].map(([u, h]) => [x - Math.sin(a) * u, y + Math.cos(a) * u, z + h]);
  for (let i = 1; i + 1 < shape.length; i++) b.quad(shape[0], shape[i], shape[i + 1], shape[0].map((v, k) => v + (shape[i + 1][k] - v) * 0.01), stuff, EDGE.NONE);
}

/** Die Ringwand: außen Klippe, oben ein schmaler Grat, innen glatt behauen. Am Tor ist sie dicker und höher. */
function ringWall(b, rng, plain) {
  const N = plain ? 96 : 240, bump = Array.from({ length: N }, () => rng() - 0.5);
  const wave = (a) => 0.45 * Math.sin(a * 5 + 0.6) + 0.3 * Math.sin(a * 13 + 2) + 0.25 * Math.sin(a * 29 + 4) + 0.2 * Math.sin(a * 47 + 1);
  // out: 1 außen, -1 innen. Außen laufen Rippen die Wand hinab, innen ist sie glatt
  const at = (r, z, wild, { lift = 0, out = 1 } = {}) => Array.from({ length: N }, (_, i) => {
    const a = GATE + ((i + 0.5) / N) * TAU, g = soft((0.3 - apart(a, GATE)) / 0.14), k = wild * (1 - g * 0.7);
    return [...spot(a, r + out * g * 0.55 + (wave(a) * 0.6 + bump[i] * 0.3) * k), z + lift * (g * 0.35 + (1 - g) * (0.2 * Math.sin(a * 4 + 1) + 0.13 * Math.sin(a * 9 + 3) + 0.015 * bump[(i * 7) % N]))];
  });
  const crest = at(R - 0.12, HIGH, 0.14, { lift: 1 }), back = at(R - 0.62, HIGH - 0.04, 0.05, { lift: 1, out: -1 });
  b.loft([at(R + 0.62, -0.3, 0.6), at(R + 0.38, 0.4, 0.5), at(R + 0.22, 0.62, 0.42), at(R + 0.08, 1.35, 0.32, { lift: 0.6 }), crest], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  b.loft([crest, back], { stuff: STUFF.ROCK, edge: EDGE.NONE }).loft([back, at(R - 0.78, 0, 0.03, { out: -1 })], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  // Kammern im Fels: Türen unten, Fenster in zwei Reihen darüber
  const M = plain ? 0 : 58;
  for (let k = 0; k < M; k++) {
    const a = GATE + ((k + 0.5) / M) * TAU; // leicht vor der Wand, die nach oben zurückweicht
    if (apart(a, GATE) < 0.34) continue;
    const face = (z) => spot(a, R - 0.83 + 0.14 * (z / HIGH) - 0.05);
    if (k % 3 === 0) arch(b, face(0.2), FLOOR, a, 0.24, 0.46);
    else if (rng() < 0.75) arch(b, face(0.35), 0.34, a, 0.11, 0.2, STUFF.WINDOW);
    if (rng() < 0.7) arch(b, face(0.95), 0.9, a, 0.11, 0.22, STUFF.WINDOW);
  }
}

/** Felsrücken vom Ring zum Berg: setzt so hoch an wie die Wand und verschwindet am Ende im Hang. bend: so weit biegt er ab. */
function spur(b, a, to, wide, high, bend, plain) {
  const M = plain ? 7 : 16, S = plain ? 8 : 22, from = R - 0.3;
  const at = (i, j) => { // i längs, j quer über den Rücken. Rinnen laufen vom Grat zu beiden Seiten hinab
    const t = i / M, s = (j / S) * 2 - 1, d = Math.abs(s), gully = Math.sin(t * 17 + s * 2 + a) * 0.5 + Math.sin(t * 31 + s * 5) * 0.3, w = wide * (1 + 0.35 * t + 0.13 * gully);
    const top = (HIGH - 0.1 + (high - HIGH) * t + 0.1 * Math.sin(t * 9 + a * 3)) * (1 - 0.85 * soft((t - 0.55) / 0.45)), hill = (1 - d ** 2.2) ** 0.8 * (1 + 0.16 * gully * Math.min(1, d * 2));
    return [...spot(a, from + (to - from) * t, s * w + bend * t * t + 0.12 * gully), d === 1 ? -0.15 : top * hill];
  };
  for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) b.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), STUFF.ROCK, EDGE.NONE);
}

/** Im Südwesten greift der Berg über die Wand: Schutt und Fels laufen in den Ring hinein. */
function scree(b, plain) {
  const M = plain ? 8 : 20, S = plain ? 4 : 9, at = (i, j) => {
    const a = 2.0 + (i / M) * 0.95, t = j / S, edge = Math.sin((i / M) * Math.PI) ** 0.7, r = R - 0.4 - 2.4 * t * edge * (1 + 0.12 * Math.sin(i * 1.7)), z = ground(r) - 0.06 + (1.25 + 0.12 * Math.sin(i * 1.1)) * edge * (1 - t) ** 1.6 * (1 + 0.14 * Math.sin(i * 2.3 + j));
    return [...spot(a, r), z];
  };
  for (let i = 0; i < M; i++) for (let j = 0; j < S; j++) b.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), STUFF.ROCK, EDGE.NONE);
}

/** Tor: Bogen im Fels, eiserne Flügel stehen offen, dahinter der dunkle Gang. Außen und innen gleich. */
function gateway(b, plain) {
  for (const s of [1, -1]) {
    const r = s > 0 ? R + 0.98 : R - 1.5, look = s > 0 ? GATE : GATE + Math.PI, at = (u, v, z) => [...spot(GATE, r + s * v, u), z];
    for (const u of [-0.82, 0.82]) b.loft([0, 1.05, 1.5].map((z, i) => ring(6, [0.36, 0.29, 0.24][i], z, { cx: at(u, -0.12, 0)[0], cy: at(u, -0.12, 0)[1], rot: GATE })), { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(ring(6, 0.24, 1.5, { cx: at(u, -0.12, 0)[0], cy: at(u, -0.12, 0)[1], rot: GATE }), STUFF.STONE);
    b.box(at(0, -0.3, FLOOR), GATE, 1.6, 0.6, 1.48, { stuff: STUFF.STONE, edge: EDGE.SIDES });
    arch(b, at(0, 0.02, 0).slice(0, 2), FLOOR, look, 1.0, 1.18);
    if (!plain) for (const u of [-1, 1]) b.quad(at(u * 0.5, 0.03, FLOOR), at(u * 0.72, 0.42, FLOOR), at(u * 0.72, 0.42, 0.85), at(u * 0.5, 0.03, 0.85), STUFF.ROOF, EDGE.ALL); // Eisenflügel
  }
}

/** Weg vom Ring zur Mitte, zu beiden Seiten Pfeiler aus Stein und Eisen, mit Ketten verbunden. */
function avenue(b, a, r0, r1, wide, plain) {
  const n = plain ? 4 : 9, at = (r, u, z) => [...spot(a, r, u), z], w = wide / 2, step = plain ? 1.8 : 0.9, many = Math.floor((r1 - r0 - 0.3) / step);
  for (let i = 0; i < n; i++) { const [p, q] = [r0 + ((r1 - r0) * i) / n, r0 + ((r1 - r0) * (i + 1)) / n]; const [g, h] = [ground(p) + 0.03, ground(q) + 0.03]; b.quad(at(p, -w, g), at(p, w, g), at(q, w, h), at(q, -w, h), STUFF.WALL, plain ? EDGE.NONE : EDGE.SIDES); }
  for (const s of [-1, 1]) for (let i = 0; i <= many; i++) {
    const r = r0 + 0.25 + i * step, u = s * (w + 0.12), [cx, cy] = spot(a, r, u), z0 = ground(r), post = (q, z) => ring(4, q, z0 + z, { cx, cy, rot: a + Math.PI / 4 });
    b.loft([post(0.095, 0), post(0.075, 0.5), post(0.02, 0.6)], { stuff: i % 3 === 1 ? STUFF.ROOF : STUFF.STONE, edge: EDGE.NONE });
    if (plain || i === many) continue;
    const link = (t) => at(r + step * t, u, z0 + 0.43 - 0.62 * t * (1 - t));
    for (const [t, e] of [[0, 0.3], [0.3, 0.7], [0.7, 1]]) b.beam(link(t), link(e), 0.03, 0.035, STUFF.DARK);
  }
}

/** Schacht: flache Steinkuppel, durch deren Luken es glüht, oder offene Grube unter einem Förderbock. */
function shaft(b, [cx, cy], r, open, turn, plain) {
  const n = plain ? 8 : 14, z0 = ground(Math.hypot(cx, cy)) - 0.03, at = (q, z) => ring(n, r * q, z0 + z, { cx, cy });
  if (open) {
    b.loft([at(1.3, 0), at(1.22, 0.12), at(0.98, 0.12), at(0.94, 0.04)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(at(0.96, 0.05), STUFF.DARK);
    const [c, s] = [Math.cos(turn), Math.sin(turn)], P = (u, v, z) => [cx + c * u - s * v, cy + s * u + c * v, z0 + z], h = 0.92;
    b.cap(ring(10, r * 0.42, z0 + 0.06, { cx: cx + c * r * 0.2, cy: cy + s * r * 0.2 }), STUFF.FIRE); // Glut in der Tiefe, zur Seite versetzt
    if (plain) return;
    for (const u of [-1, 1]) for (const v of [-1, 1]) b.beam(P(u * r * 1.2, v * r * 0.9, 0), P(u * r * 1.05, 0, h), 0.06, 0.06, STUFF.DARK); // zwei Böcke, darüber die Welle mit Trommel
    b.beam(P(-r * 1.3, 0, h), P(r * 1.3, 0, h), 0.07, 0.07, STUFF.DARK).beam(P(-r * 0.4, 0, h - 0.05), P(r * 0.4, 0, h - 0.05), 0.17, 0.17, STUFF.STONE).beam(P(0, 0, 0.1), P(0.01, 0, h), 0.025, 0.025, STUFF.DARK);
    return;
  }
  b.loft([at(1.25, 0), at(1.2, 0.09), at(1.02, 0.12), at(0.86, 0.24), at(0.62, 0.33), at(0.34, 0.38), at(0.3, 0.45)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(at(0.3, 0.45), STUFF.STONE);
  if (!plain) for (let k = 0; k < 5; k++) { const a = turn + (k / 5) * TAU; arch(b, [cx + Math.cos(a) * r * 1.07, cy + Math.sin(a) * r * 1.07], z0 + 0.09, a, r * 0.46, 0.15, k % 2 ? STUFF.DARK : STUFF.FIRE); }
}

/** Querschnitt des Orthanc: vier Pfeiler im Abstand d von der Achse, jeder mit Halbmesser q und sechs sichtbaren Flächen. */
const PIERS = [1, 3, 5, 7].map((k) => (k * Math.PI) / 4), SIDE = 1.79; // so weit reicht jeder Pfeiler bis zur Rinne herum
const piers = (d, q, z) => PIERS.flatMap((a) => Array.from({ length: 7 }, (_, i) => { const w = a - SIDE + (i / 6) * 2 * SIDE; return [Math.cos(a) * d + Math.cos(w) * q, Math.sin(a) * d + Math.sin(w) * q, z]; }));

function orthanc(b, plain) {
  // Fuß wie aus dem Boden gewachsen, dann fast senkrecht, oben leicht ausladend
  const body = [[1.12, 0.96, -0.2], [0.98, 0.84, 0.25], [0.84, 0.72, 0.8], [0.73, 0.63, 1.7], [0.66, 0.57, 3.2], [0.63, 0.54, 4.7], [0.65, 0.55, 5.7], [0.71, 0.58, 6.3]].map((v) => piers(...v));
  b.loft(body, { stuff: STUFF.ROOF, edge: EDGE.NONE });
  b.cap(ring(16, 1.02, 6.22), STUFF.ROOF); // die Plattform zwischen den Hörnern
  const root = (r, z, wild) => Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * TAU; return [...spot(a, r + wild * (Math.sin(a * 4 - Math.PI / 2) * 0.5 + Math.sin(a * 9 + 1) * 0.35 + Math.sin(a * 17) * 0.25)), z]; });
  b.loft([root(2.12, 0.05, 0.22), root(1.88, 0.2, 0.2), root(1.6, 0.34, 0.12)], { stuff: STUFF.ROOF, edge: EDGE.NONE }); // schwarzer Fels, aus dem er wächst
  // Hörner: jeder Pfeiler löst sich, lehnt nach außen und läuft in eine Klinge aus
  for (const a of PIERS) {
    const cut = (d, long, wide, z, tilt = 0) => Array.from({ length: 8 }, (_, i) => { const w = (i / 8) * TAU + Math.PI / 8, u = Math.cos(w) * long; return [...spot(a, d + u, Math.sin(w) * wide), z + u * tilt]; });
    const horn = [cut(0.71, 0.56, 0.56, 6.1), cut(0.82, 0.46, 0.45, 6.6, 0.2), cut(0.97, 0.31, 0.27, 7.3, 0.5), cut(1.08, 0.16, 0.12, 8.0, 0.8), cut(1.12, 0.01, 0.01, 8.7)];
    b.loft(horn, { stuff: STUFF.ROOF, edge: EDGE.NONE });
  }
  // Hohe Fenster in tiefen Laibungen, unregelmäßig in den Pfeilern
  const at = (a, w, z, out) => { const t = Math.max(0, Math.min(1, (z - 1.7) / 3)), d = 0.73 - 0.1 * t, q = (0.63 - 0.09 * t) * 0.966 + out; return [Math.cos(a) * d + Math.cos(w) * q, Math.sin(a) * d + Math.sin(w) * q]; };
  if (!plain) for (const [k, i, z] of [[0, 2, 2.1], [0, 3, 3.6], [0, 2, 5.0], [1, 3, 2.5], [1, 2, 3.9], [1, 3, 5.3], [2, 3, 1.9], [2, 2, 3.3], [2, 3, 4.7], [3, 2, 2.8], [3, 3, 4.2], [3, 2, 5.4]]) {
    const w = PIERS[k] - SIDE + ((i + 0.5) / 6) * 2 * SIDE;
    arch(b, at(PIERS[k], w, z + 0.2, 0.03), z, w, 0.13, 0.46, STUFF.WINDOW);
  }
  // Treppe, Tür und Balkon im Osten, im Winkel zwischen zwei Pfeilern
  const DOOR = 1.15, n = plain ? 5 : 13, face = 1.12;
  b.box([...spot(EAST, 0.75), 0], EAST, 0.95, 0.72, 2.15, { stuff: STUFF.ROOF, edge: EDGE.NONE });
  arch(b, spot(EAST, face), DOOR, EAST, 0.44, 0.78);
  for (let i = 0; i < n; i++) { const d = 1.9 / n; b.box([...spot(EAST, face + 0.3 + d * (i + 0.5)), 0], EAST, 0.8 + i * (0.5 / n), d, DOOR * (1 - (i + 0.5) / n), { stuff: STUFF.ROOF, edge: plain ? EDGE.NONE : EDGE.SIDES }); }
  b.box([...spot(EAST, face + 0.12), 0], EAST, 0.86, 0.4, DOOR, { stuff: STUFF.ROOF, edge: EDGE.NONE });
  b.box([...spot(EAST, face + 0.16), 2.15], EAST, 0.92, 0.5, 0.08, { stuff: STUFF.ROOF, edge: EDGE.ALL }); // Balkon
  arch(b, spot(EAST, 1.0), 2.24, EAST, 0.3, 0.55);
  if (!plain) for (const [p, q] of [[[-0.44, 0.0], [-0.44, 0.4]], [[-0.44, 0.4], [0.44, 0.4]], [[0.44, 0.4], [0.44, 0.0]]]) {
    const P = ([u, v], z) => [...spot(EAST, face + v, u), z];
    b.beam(P(p, 2.47), P(q, 2.47), 0.03, 0.03, STUFF.DARK);
    for (let k = 0; k <= 4; k++) { const [x, y] = P([p[0] + ((q[0] - p[0]) * k) / 4, p[1] + ((q[1] - p[1]) * k) / 4], 0); b.box([x, y, 2.23], 0, 0.022, 0.022, 0.25, { stuff: STUFF.DARK, edge: EDGE.NONE }); }
  }
}

/** plain: ruhige Fassung für weiter weg, ohne Fenster, Ketten und Gerüste. */
export function buildIsengard(plain = false) {
  const b = new Solid(), rng = mulberry32(2953);
  const bowl = [7.2, 7.8, 8.4, R - 0.5].map((r) => ring(plain ? 32 : 64, r, ground(r)));
  b.cap(bowl[0], STUFF.GREEN).loft(bowl, { stuff: STUFF.GREEN, edge: EDGE.NONE });
  ringWall(b, rng, plain);
  for (const v of [[-1.45, 13.4, 3.6, 2.2, 0.3], [-3.0, 15.4, 2.3, 2.4, -0.5]]) spur(b, ...v, plain);
  scree(b, plain);
  gateway(b, plain);
  b.cap(ring(32, 2.45, 0.12), STUFF.WALL);
  for (let k = 0; k < 8; k++) avenue(b, GATE + (k * TAU) / 8, k === 6 ? 3.5 : 2.4, k ? R - 0.95 : R - 1.5, k ? 0.42 : 0.86, plain);
  for (let k = 0; k < 8; k++) for (const [r, u] of [[4.4, 0.03], [6.2, -0.15], [6.4, 0.16], [7.8, -0.02]]) {
    const a = GATE + ((k + 0.5) * TAU) / 8 + u + (rng() - 0.5) * 0.08, big = 0.4 + rng() * 0.2, kind = rng(), turn = rng() * TAU, far = r + (rng() - 0.5) * 0.5;
    if (kind > 0.1 && !(far > 6.6 && apart(a, 2.45) < 0.5)) shaft(b, spot(a, far), big, kind < 0.32, turn, plain);
  }
  orthanc(b, plain);
  return b;
}
