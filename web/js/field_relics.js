/**
 * Kleine Bauten der Alten Welt als Modelle der Landschaft (field_relics.js): Elbentürme in Lindon, Ruinen aus Eregion und Arnor,
 * die schwarzen Zähne Angmars, Hügelgräber. field_sites.js stellt sie dorthin, wo die Karte ihre Bilder hat, field_layer.js
 * zeichnet sie. Jedes Modell gibt es einmal, Größe und Drehung kommen vom Standort. Bausteine aus solid_ruinen.js und
 * solid_lindon.js, Maße in Daten-Pixeln, der Fuß reicht etwas in den Boden, damit er am Hang nicht schwebt.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { frameAt } from "./solid_parts.js";
import { column, fallen, freeArch, graph, husk, panel, stump } from "./solid_ruinen.js";
import { pane } from "./solid_lindon.js";

/** Farben der Landschaft, wie in field_models.js: Rasen, grauer Stein, Halme. Die Dächer Lindons sind ROCK: SLATE wäre dort grelles Blau. */
const TURF = 15, GREY = 18, BLADE = 20;
const { STONE, ROCK, DARK, GREEN, WINDOW } = STUFF;
const front = (x = 0, y = 0, z = 0, a = Math.PI / 2) => frameAt([x, y, z], a);
const drum = (b, [x, y], list, stuff, n, edge = EDGE.NONE) => b.loft(list.map(([r, z]) => ring(n, r, z, { cx: x, cy: y })), { stuff, edge });
/** Efeu oder Busch: ein paar flache Ballen. */
function leaves(b, spots) {
  for (const [x, y, z, r] of spots) {
    const rows = [[0.55, -0.6], [1, -0.1], [0.8, 0.45], [0.05, 0.75]].map(([k, h]) => ring(6, r * k, z + r * h, { cx: x, cy: y, rot: h * 3 }));
    const first = b.data.length; b.loft(rows, { stuff: GREEN, edge: EDGE.NONE });
    for (let o = first; o < b.data.length; o += 12) { const d = [b.data[o] - x, b.data[o + 1] - y, b.data[o + 2] - z], l = Math.hypot(...d) || 1; for (let i = 0; i < 3; i++) b.data[o + 3 + i] = d[i] / l; }
  }
}
/** Die Bauteile setzen ihre Mauerkronen in WALL, die Landschaft kennt dafür nur Stein: alles in einen Stoff umfärben. */
function repaint(b, from, to) { for (let o = 10; o < b.data.length; o += 12) if (from.includes(b.data[o])) b.data[o] = to; return b; }

// ---------------------------------------------------------------------------------------------- Lindon
/** Schlanker Turm mit Umgang und Schieferdach. */
function tower(b, p, r, high, plain) {
  const n = plain ? 6 : 9, neck = high * 0.74, k = r * 0.72;
  drum(b, p, [[r * 1.6, -0.3], [r * 1.6, 0.1], [r * 1.1, 0.12], [r * 0.82, neck * 0.5], [k, neck - 0.1], [r * 1.25, neck], [r * 1.25, neck + 0.07], [k, neck + 0.07], [k, high]], STONE, n);
  drum(b, p, [[r * 1.1, high - 0.03], [r * 1.12, high + 0.03], [r * 0.6, high + r * 1.1], [r * 0.22, high + r * 2.2], [0.008, high + r * 3.4]], ROCK, n);
  if (plain) return;
  for (let i = 0; i < 4; i++) pane(b, front(...p, 0, i * 1.571), 0, k + 0.012, neck + 0.14, r * 0.55, high - neck - 0.22, { spitz: true, stuff: i % 2 ? WINDOW : DARK });
  for (const [t, a] of [[0.05, 1.571], [0.42, 1.571], [0.62, 0], [0.5, 3.4], [0.3, 4.7]]) pane(b, front(...p, 0, a), 0, r * (1.12 - 0.42 * t) + 0.012, 0.1 + neck * t, t < 0.1 ? r * 0.7 : r * 0.28, t < 0.1 ? 0.42 : 0.26, { spitz: true });
}
/** Halle mit Steildach, First längs x. */
function slateHall(b, [x, y], l, d, high, roof, plain) {
  const at = (u, v, z) => [x + u, y + v, z], L = l / 2, D = d / 2, o = 0.08;
  b.loft([[at(-L, -D, -0.3), at(L, -D, -0.3), at(L, D, -0.3), at(-L, D, -0.3)], [at(-L, -D, high), at(L, -D, high), at(L, D, high), at(-L, D, high)]], { stuff: STONE, edge: EDGE.SIDES });
  const e = high - 0.05;
  for (const s of [-1, 1]) { b.quad(at(-L - o, s * (D + o), e), at(L + o, s * (D + o), e), at(L + o, s * D * 0.45, high + roof * 0.48), at(-L - o, s * D * 0.45, high + roof * 0.48), ROCK, EDGE.ALL).quad(at(-L - o, s * D * 0.45, high + roof * 0.48), at(L + o, s * D * 0.45, high + roof * 0.48), at(L + o, 0, high + roof), at(-L - o, 0, high + roof), ROCK, EDGE.SIDES); }
  for (const s of [-1, 1]) for (const v of [-1, 1]) b.quad(at(s * L, v * D, high - 0.02), at(s * L, 0, high - 0.02), at(s * L, 0, high + roof * 0.97), at(s * L, v * D * 0.45, high + roof * 0.46), STONE, EDGE.NONE);
  if (plain) return;
  for (const a of [1.571, -1.571]) for (let i = 0; i < 4; i++) pane(b, front(x, y, 0, a), (i - 1.5) * (l / 4), D + 0.012, 0.12, 0.2, high * 0.72, { spitz: true, stuff: i % 3 ? DARK : WINDOW });
  for (const a of [0, Math.PI]) pane(b, front(x, y, 0, a), 0, L + 0.012, 0.06, 0.3, high * 1.1, { spitz: true });
}
function spire(plain) {
  const b = new Solid();
  tower(b, [-0.45, -0.1], 0.3, 2.9, plain); slateHall(b, [0.55, 0.15], 1.3, 0.75, 0.6, 0.75, plain);
  if (!plain) leaves(b, [[1.35, 0.55, 0.15, 0.2], [-0.95, 0.35, 0.12, 0.18]]);
  return b;
}
function spirePair(plain) {
  const b = new Solid();
  tower(b, [-0.75, 0], 0.24, 2.2, plain); tower(b, [0.75, 0.1], 0.27, 2.75, plain);
  if (plain) { b.box([0, 0.05, 0.85], 0, 0.22, 1.2, 0.16, { stuff: STONE }); return b; }
  freeArch(b, front(0, 0.05, 0), 1.0, 0.98, { thick: 0.16, deep: 0.2, spitz: true, stuff: STONE }); // Bogenbrücke zwischen den Türmen
  b.box([0, 0.05, 1.1], 0, 0.24, 1.1, 0.07, { stuff: STONE, edge: EDGE.ALL });
  leaves(b, [[0.1, -0.75, 0.15, 0.22]]);
  return b;
}
function rotunda(plain) {
  const b = new Solid(), n = plain ? 8 : 12;
  drum(b, [0, 0], [[1.12, -0.3], [1.12, 0.08], [0.98, 0.08], [0.98, 0.18]], STONE, n, EDGE.ENDS).cap(ring(n, 0.98, 0.18), STONE);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.39; column(b, [Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0.18], 0.07, 0.95, { stuff: STONE, plain }); }
  drum(b, [0, 0], [[0.74, 1.12], [0.94, 1.12], [0.94, 1.24]], STONE, n, plain ? EDGE.NONE : EDGE.ENDS);
  drum(b, [0, 0], [[1.02, 1.22], [0.66, 1.5], [0.26, 1.86], [0.01, 2.5]], ROCK, n, plain ? EDGE.NONE : EDGE.SIDES);
  if (!plain) { drum(b, [0, 0], [[0.3, 0.18], [0.24, 0.42], [0.32, 0.48]], STONE, 8).cap(ring(8, 0.32, 0.48), ROCK); leaves(b, [[1.25, 0.4, 0.12, 0.2], [-1.2, -0.3, 0.14, 0.22]]); }
  return repaint(b, [STUFF.WALL], STONE);
}

// ---------------------------------------------------------------------------------------------- Eregion: schlanke Spitzbögen aus hellem Stein
function elfArcade(plain) {
  const b = new Solid(), rng = mulberry32(61), at = front(0, 0, 0);
  panel(b, at, -1.5, 1.5, graph([[-1.5, 0.5], [-1.2, 1.7], [0.2, 1.95], [0.62, 1.75], [1.0, 0.95], [1.5, 0.35]]), { deep: 0.2, holes: [-1.0, -0.2, 0.6].map((u) => ({ u, wide: 0.52, high: 1.35, spitz: true })), step: 0.2, course: 0.12, jag: 0.06, rng, plain });
  if (!plain) { fallen(b, [0.7, 0.55, 0], 0.5, 1.0, 0.1, rng); leaves(b, [[-1.35, 0.1, 0.5, 0.24], [-1.4, 0.12, 0.2, 0.26], [1.3, 0.2, 0.15, 0.2]]); }
  return repaint(b, [STUFF.WALL], STONE);
}
function elfRing(plain) {
  const b = new Solid(), rng = mulberry32(67), n = 9, high = [1.45, 1.45, 1.45, 1.45, 1.1, 0.5, 0.28, 0.75, 1.45], spot = (i, r = 1.05) => { const a = (i / n) * 6.283; return [Math.cos(a) * r, Math.sin(a) * r]; };
  drum(b, [0, 0], [[1.4, -0.3], [1.4, 0.06], [1.25, 0.06], [1.25, 0.16]], STONE, plain ? 9 : 14, EDGE.ENDS).cap(ring(plain ? 9 : 14, 1.25, 0.16), STONE);
  high.forEach((h, i) => column(b, [...spot(i), 0.16], 0.1, h, { cap: h > 1.4, stuff: STONE, plain }));
  for (const i of [8, 0, 1, 2]) { const j = (i + 1) % n, [p, q] = [spot(i), spot(j)]; b.beam([...p, 1.6], [...q, 1.6], 0.24, 0.17, STONE); } // Rest des Gebälks
  if (!plain) { fallen(b, [-0.2, -0.5, 0.16], 2.5, 0.95, 0.09, rng); leaves(b, [[1.15, 0.15, 0.5, 0.2], [0.9, 0.75, 1.75, 0.2], [-1.3, 0.5, 0.15, 0.22]]); }
  return repaint(b, [STUFF.WALL], STONE);
}
function elfGate(plain) {
  const b = new Solid(), at = front(0, 0, 0);
  freeArch(b, at, 1.05, 2.0, { thick: 0.24, deep: 0.34, spitz: true, stuff: STONE, plain });
  for (let i = 0; i < 3; i++) b.box([0, 0.42 + i * 0.2, -0.2], 1.571, 1.3 + i * 0.14, 0.22, 0.38 - i * 0.07, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ENDS });
  if (plain) return b;
  freeArch(b, front(0, -0.75, 0), 1.05, 2.0, { thick: 0.2, deep: 0.24, spitz: true, upto: 0.56, stuff: STONE }); // vom zweiten Bogen steht nur eine Hälfte
  leaves(b, [[0.72, 0.1, 0.35, 0.22], [0.74, 0.08, 0.8, 0.17], [-0.8, 0.3, 0.12, 0.2]]);
  return repaint(b, [STUFF.WALL], STONE);
}
function elfStub(plain) {
  const b = new Solid(), rng = mulberry32(71);
  stump(b, [-0.35, 0, 0], 0.42, 2.3, { low: 1.0, turn: 2.6, sides: plain ? 7 : 10, taper: 0.74, wall: 0.12, sink: 0.3, slits: [[1.571, 0.02, 0.26, 0.5, true], [1.2, 0.85, 0.12, 0.34, true], [0, 0.6, 0.12, 0.34, true]], stuff: STONE, rng, plain });
  panel(b, front(0.75, 0.05, 0), -0.75, 0.75, graph([[-0.75, 1.0], [0, 0.8], [0.75, 0.25]]), { deep: 0.18, holes: [{ u: -0.2, wide: 0.4, high: 0.62, spitz: true }], step: 0.2, course: 0.12, jag: 0.06, rng, plain });
  if (!plain) leaves(b, [[0.0, 0.3, 0.2, 0.22], [1.45, 0.2, 0.12, 0.2], [-0.75, 0.2, 0.5, 0.18]]);
  return repaint(b, [STUFF.WALL], STONE);
}

// ---------------------------------------------------------------------------------------------- Arnor: schwere graue Quader, Rundbögen
const grey = (b) => repaint(repaint(b, [STONE], ROCK), [STUFF.WALL], GREY); // dunkler Stein, helle Bruchkanten
function arnorKeep(plain) {
  const b = new Solid(), rng = mulberry32(73);
  stump(b, [-0.5, -0.1, 0], 0.72, 2.0, { low: 0.75, turn: 3.6, taper: 0.93, wall: 0.18, sink: 0.35, slits: [[1.571, 0.02, 0.34, 0.6, false], [Math.PI, 0.85, 0.16, 0.36, false], [1.571, 0.95, 0.14, 0.32, false]], rng, plain });
  panel(b, front(0.85, 0.2, 0), -0.95, 0.95, graph([[-0.95, 0.85], [-0.3, 0.6], [0.2, 0.7], [0.95, 0.2]]), { deep: 0.26, step: 0.24, course: 0.16, jag: 0.1, rng, plain });
  if (!plain) { for (let k = 0; k < 6; k++) b.box([0.2 + rng() * 1.2, 0.5 + rng() * 0.5, -0.05], rng() * 6, 0.18, 0.15, 0.17, { stuff: STONE, edge: EDGE.ALL }); leaves(b, [[-1.05, 0.35, 0.3, 0.22], [1.6, 0.3, 0.12, 0.2]]); }
  return grey(b);
}
function arnorArches(plain) {
  const b = new Solid(), rng = mulberry32(79);
  panel(b, front(0, 0, 0), -1.7, 1.7, graph([[-1.7, 0.4], [-1.35, 1.3], [0.35, 1.4], [0.7, 0.8], [1.1, 0.95], [1.7, 0.3]]), { deep: 0.32, holes: [-0.95, -0.1, 0.82].map((u) => ({ u, wide: 0.56, high: u > 0.5 ? 1.5 : 0.95 })), step: 0.24, course: 0.16, jag: 0.08, rng, plain });
  if (!plain) { for (let k = 0; k < 7; k++) b.box([0.5 + rng() * 1.1, 0.25 + rng() * 0.55, -0.05], rng() * 6, 0.2, 0.16, 0.18, { stuff: STONE, edge: EDGE.ALL }); leaves(b, [[-1.6, 0.15, 0.3, 0.24], [-0.5, 0.18, 0.95, 0.2], [-0.52, 0.18, 0.6, 0.17]]); }
  return grey(b);
}
function arnorHusk(plain) {
  const b = new Solid(), rng = mulberry32(83);
  husk(b, [0, 0, 0], Math.PI / 2, 1.9, 1.35, 1.25, { rng, thick: 0.22, plain });
  if (!plain) { b.box([0.1, 0, -0.05], 0.5, 0.2, 0.9, 0.16, { stuff: DARK }); leaves(b, [[-1.05, 0.5, 0.25, 0.24], [0.4, -0.1, 0.2, 0.26]]); }
  return grey(b);
}
function arnorPillars(plain) {
  const b = new Solid(), rng = mulberry32(89), H = [1.5, 1.5, 0.95, 1.5, 0.35];
  b.box([0, 0, -0.3], Math.PI / 2, 2.9, 1.3, 0.4, { stuff: STONE, edge: EDGE.ALL });
  H.forEach((h, i) => { column(b, [-1.15 + i * 0.58, 0.38, 0.1], 0.13, h, { cap: h > 1.4, plain }); if (i % 2 === 0) column(b, [-1.15 + i * 0.58, -0.4, 0.1], 0.13, [1.2, 0, 0.5, 0, 0.8][i], { cap: false, plain }); });
  b.beam([-1.32, 0.38, 1.6], [-0.4, 0.38, 1.6], 0.3, 0.2, STONE);
  if (!plain) { fallen(b, [0.35, 0.85, 0], 0.25, 1.2, 0.13, rng); leaves(b, [[-1.5, 0.1, 0.12, 0.24], [0.1, -0.2, 0.2, 0.2]]); }
  return grey(b);
}

// ---------------------------------------------------------------------------------------------- Angmar: schwarze gebrochene Zähne
function fang(b, [x, y], r, high, lean, rot, plain) {
  const n = 4, cut = (k, h, o = 0) => ring(n, r * k, h, { cx: x + lean * h, cy: y, rot: rot + o }), top = cut(0.5, high * 0.8).map(([p, q, h], i) => [p, q, h + high * [0.24, 0.02, 0.1, -0.12][i]]);
  b.loft([cut(1.25, -0.35), cut(1.05, 0.25), cut(0.84, high * 0.4), cut(0.62, high * 0.62), top], { stuff: ROCK, edge: EDGE.SIDES }).cap(top, ROCK);
  if (plain) return;
  for (let i = 0; i < n; i++) { const a = rot + (i / n) * 6.283, p = (k, h) => [x + lean * h + Math.cos(a) * r * k, y + Math.sin(a) * r * k, h]; b.beam(p(1.5, -0.2), p(0.85, high * 0.36), 0.14, 0.16, ROCK); } // Rippen wie Klauen
}
function angmarFang(plain) {
  const b = new Solid(), rng = mulberry32(97);
  fang(b, [-0.1, 0], 0.6, 3.0, 0.05, 0.5, plain);
  panel(b, front(0.95, 0.15, 0), -0.7, 0.7, graph([[-0.7, 1.1], [0.1, 0.55], [0.7, 0.3]]), { deep: 0.28, step: 0.22, course: 0.18, jag: 0.12, stuff: ROCK, crown: ROCK, rng, plain });
  if (!plain) for (let k = 0; k < 6; k++) b.box([rng() * 1.8 - 0.4, 0.5 + rng() * 0.6, -0.05], rng() * 6, 0.2, 0.17, 0.2, { stuff: ROCK });
  return b;
}
function angmarFangs(plain) {
  const b = new Solid();
  fang(b, [-0.75, 0], 0.46, 2.3, -0.06, 0.3, plain); fang(b, [0.7, 0.1], 0.4, 1.5, 0.1, 1.0, plain);
  b.box([0, 0.05, -0.3], 0, 0.3, 1.1, 0.95, { stuff: ROCK });
  if (!plain) for (const [x, h] of [[-0.3, 0.3], [0.05, 0.42], [0.36, 0.26]]) b.loft([ring(4, 0.11, 0.6, { cx: x, cy: 0.05 }), ring(4, 0.01, 0.65 + h, { cx: x, cy: 0.05 })], { stuff: ROCK, edge: EDGE.NONE });
  return b;
}

// ---------------------------------------------------------------------------------------------- Gräber
/** Runder Grashügel, rx mal ry, h hoch. */
function knoll(b, rx, ry, h, plain, power = 1.4) {
  const n = plain ? 12 : 20, m = plain ? 3 : 6, rows = Array.from({ length: m + 1 }, (_, i) => { const t = 1 - (i / m) * 0.94; return ring(n, 1, 0).map(([x, y]) => [x * rx * t, y * ry * t, i ? h * (1 - t * t) ** power : -0.25]); }), first = b.data.length;
  b.loft(rows, { stuff: TURF, edge: EDGE.NONE }).cap(rows.at(-1), TURF);
  for (let o = first; o < b.data.length; o += 12) { const [x, y] = [b.data[o] / rx, b.data[o + 1] / ry], r2 = Math.min(0.98, x * x + y * y), k = 2 * h * power * (1 - r2) ** (power - 1), d = [(k * x) / rx, (k * y) / ry, 1], l = Math.hypot(...d); for (let i = 0; i < 3; i++) b.data[o + 3 + i] = d[i] / l; }
  for (let k = 0; k < (plain ? 0 : 44); k++) { // Halme am Fuß nehmen dem Rand die Härte
    const a = k * 2.4, q = 0.86 + (k % 5) * 0.05, x = Math.cos(a) * rx * q, y = Math.sin(a) * ry * q, lean = ((k % 3) - 1) * 0.07;
    for (const [v, u, z] of [[0, -0.035, -0.05], [0, 0.035, -0.05], [1, lean, 0.2 + (k % 4) * 0.05]]) b.data.push(x + u, y, z, 0, 0.5, 0.85, 0.5, v, 0.07, 0.3, BLADE, EDGE.NONE);
  }
  return (x, y) => h * Math.max(0, 1 - (x / rx) ** 2 - (y / ry) ** 2) ** power;
}
/** Hügelgrab mit dunklem Eingang zwischen drei Steinen. */
function barrowDoor(plain) {
  const b = new Solid(); knoll(b, 2.4, 0.95, 1.0, plain, 1);
  for (const x of [-0.36, 0.36]) b.box([x, 0.66, -0.2], Math.PI / 2, 0.2, 0.7, 0.72, { stuff: GREY, edge: EDGE.ALL });
  b.box([0, 0.66, 0.52], Math.PI / 2, 1.1, 0.74, 0.17, { stuff: GREY, edge: EDGE.ALL });
  b.quad([-0.27, 0.86, -0.1], [0.27, 0.86, -0.1], [0.27, 0.86, 0.53], [-0.27, 0.86, 0.53], DARK, EDGE.NONE);
  if (!plain) for (const [x, y, h] of [[-0.95, 1.0, 0.4], [-0.62, 1.2, 0.28], [0.7, 1.2, 0.34], [1.05, 0.98, 0.24]]) b.box([x, y, -0.1], x, 0.16, 0.14, h, { stuff: GREY, edge: EDGE.ALL });
  return b;
}
/** Hügelgrab mit stehendem Stein auf der Kuppe und Steinen am Fuß. */
function barrowStone(plain) {
  const b = new Solid(), rng = mulberry32(101), z = knoll(b, 2.3, 0.95, 0.9, plain, 1);
  b.loft([ring(4, 0.24, 0.7, { cx: 0.1 }), ring(4, 0.16, 1.65, { cx: 0.16 }), ring(4, 0.06, 1.95, { cx: 0.2 })], { stuff: GREY, edge: EDGE.NONE });
  if (!plain) for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + rng() * 0.3, x = Math.cos(a) * 2.2, y = Math.sin(a) * 0.98; b.loft([ring(4, 0.15, -0.1, { cx: x, cy: y, rot: a }), ring(4, 0.1, z(x, y) + 0.2 + rng() * 0.2, { cx: x, cy: y, rot: a })], { stuff: GREY, edge: EDGE.NONE }).cap(ring(4, 0.1, z(x, y) + 0.4, { cx: x, cy: y, rot: a }), GREY); }
  return b;
}
/** Grabhügel der Könige der Mark: steil, glatt, an den Hängen weiße Blumen. */
function barrowMark(plain) {
  const b = new Solid(), rng = mulberry32(103), z = knoll(b, 1.75, 1.05, 1.2, plain, 1), n = plain ? 14 : 46;
  for (let k = 0; k < n; k++) { const a = rng() * 6.283, r = 0.35 + rng() * 0.58, x = Math.cos(a) * r * 1.7, y = Math.sin(a) * r * 1.0, s = (plain ? 0.07 : 0.045) + rng() * 0.03, h = z(x, y); b.loft([ring(4, s, h, { cx: x, cy: y, rot: a }), ring(4, s * 0.3, h + s * 1.1, { cx: x, cy: y })], { stuff: STONE, edge: EDGE.NONE }); }
  return b;
}

export const RELICS = {
  spire: { make: spire }, spirepair: { make: spirePair }, rotunda: { make: rotunda },
  elfarcade: { make: elfArcade }, elfring: { make: elfRing }, elfgate: { make: elfGate }, elfstub: { make: elfStub },
  keep: { make: arnorKeep }, arches: { make: arnorArches }, husk: { make: arnorHusk }, pillars: { make: arnorPillars },
  fang: { make: angmarFang }, fangs: { make: angmarFangs },
  barrowdoor: { make: barrowDoor }, barrowstone: { make: barrowStone }, barrowmark: { make: barrowMark },
};
