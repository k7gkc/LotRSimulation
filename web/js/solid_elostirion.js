/**
 * Elostirion als Körper (solid_elostirion.js): die drei weißen Türme auf den Turmbergen. Der höchste steht im Westen allein auf seinem
 * Hügel und schaut aufs Meer, die beiden kleineren stehen auf niedrigeren Kuppen östlich davon. Ein Pfad windet sich zur Pforte hinauf.
 * Es wohnt niemand mehr hier, nur ganz oben hinter dem Westfenster schimmert es. Maße in Daten-Pixeln um ELOSTIRION.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, rubble, steps } from "./solid_parts.js";
import { pane } from "./solid_lindon.js";
import { ribbon } from "./solid_slope.js";

export const ELOSTIRION = [2794, 1068.6];
/** Hügel: Mitte, Halbmesser, Höhe. Turm: Halbmesser am Fuß, Höhe. */
const HILLS = [{ at: [-1.5, 0.3], r: 3.2, h: 1.75, tower: [0.62, 5.5] }, { at: [1.9, -2.3], r: 2.1, h: 1.0, tower: [0.4, 2.8] }, { at: [3.1, 1.4], r: 1.95, h: 0.85, tower: [0.4, 2.4] }];
const bell = (t) => (t >= 1 ? 0 : (1 - t * t) ** 1.7);
/** Höhe des Bodens, oben auf jedem Hügel ein ebener Platz. */
const ground = (x, y) => { let z = 0; for (const { at: [p, q], r, h } of HILLS) z = Math.max(z, Math.min(h, h * 1.12 * bell(Math.hypot(x - p, (y - q) * 1.06) / r))); return z; };

/** Schlanker Turm: gekehlter Schaft, zwei Gesimse, oben die Kammer mit Umgang und hohem Fenster nach Westen, darauf eine flache Kuppel. */
function whiteTower(b, [x, y], z, r, high, { tall = false, plain = false } = {}) {
  const n = plain ? 8 : tall ? 16 : 12, at = (q, h, flute = 0) => ring(n, q, z + h, { cx: x, cy: y, flute }), room = r * (tall ? 2.1 : 1.8), neck = high - room, wide = (h) => r * (1.12 - 0.42 * Math.min(1, h / neck) ** 0.7), edge = plain ? EDGE.NONE : EDGE.ENDS;
  b.loft([at(r * 1.6, -0.5), at(r * 1.6, 0.1)], { stuff: STUFF.WALL, edge }).cap(at(r * 1.6, 0.1), STUFF.WALL);
  b.loft([at(r * 1.42, 0.08), at(r * 1.42, 0.24)], { stuff: STUFF.STONE, edge }).cap(at(r * 1.42, 0.24), STUFF.WALL);
  const cuts = plain ? [0, 0.5, 1] : [0, 0.12, 0.34, 0.6, 1], belts = plain ? [] : tall ? [0.34, 0.66] : [0.5];
  b.loft(cuts.map((t) => at(wide(t * neck), 0.2 + t * (neck - 0.35), 0)), { stuff: STUFF.STONE, edge: EDGE.NONE });
  for (const t of belts) { const h = t * neck, q = wide(h); b.loft([at(q, h - 0.06), at(q * 1.14, h), at(q * 1.14, h + 0.06), at(q, h + 0.1)], { stuff: STUFF.STONE, edge: EDGE.NONE }); }
  const k = wide(neck);
  b.loft([at(k * 0.98, neck - 0.18), at(k * 1.55, neck), at(k * 1.55, neck + 0.07)], { stuff: STUFF.STONE, edge }).cap(at(k * 1.55, neck + 0.07), STUFF.WALL);
  b.loft([at(k * 1.04, neck + 0.05), at(k * 1.0, high)], { stuff: STUFF.STONE, edge: EDGE.NONE });
  b.loft([at(k * 1.02, high - 0.02), at(k * 1.24, high + 0.02), at(k * 1.24, high + 0.08)], { stuff: STUFF.STONE, edge });
  b.loft([[1.14, 0.08], [1.04, 0.2], [0.76, 0.36], [0.36, 0.5], [0.07, 0.62], [0.01, tall ? 1.15 : 0.95]].map(([q, h]) => at(k * q, high + h * r * 1.6)), { stuff: STUFF.ROOF, edge: EDGE.NONE });
  if (plain) return;
  for (let i = 0; i < (tall ? 14 : 10); i++) { const a = (i / (tall ? 14 : 10)) * TAU; b.box([x + Math.cos(a) * k * 1.46, y + Math.sin(a) * k * 1.46, z + neck + 0.06], a, 0.04, 0.04, 0.16, { stuff: STUFF.STONE, edge: EDGE.NONE }); }
  const flat = Math.cos(Math.PI / n), WESTWARD = Math.PI;
  for (let i = 0; i < 4; i++) { const a = WESTWARD + (i * TAU) / 4; pane(b, frameAt([x, y, z], a), 0, k * 1.04 * flat + 0.02, neck + 0.14, k * (i ? 0.5 : 0.8), (room - 0.2) * (i ? 0.78 : 0.95), { spitz: true, stuff: tall && !i ? STUFF.WINDOW : STUFF.DARK }); }
  const door = Math.PI / 2; pane(b, frameAt([x, y, z], door), 0, r * 1.12 + 0.02, 0.24, r * 0.66, r * 1.35, { spitz: true });
  for (const [t, turn] of tall ? [[0.24, 0], [0.45, 0.5], [0.56, -0.4], [0.76, 0.1], [0.3, 2.4], [0.5, 3.0], [0.72, 2.7], [0.4, -2.1], [0.62, -1.7], [0.82, -2.4], [0.38, 1.4], [0.6, 1.7]] : [[0.36, 0], [0.7, 0.3], [0.4, 2.6], [0.66, 3.3], [0.34, -1.6], [0.72, -1.3]]) pane(b, frameAt([x, y, z], door + turn), 0, wide(t * neck) * 0.985 + 0.02, 0.2 + t * (neck - 0.35), r * 0.17, r * 0.62, { spitz: true });
  steps(b, [x, y + r * 2.5, z - 0.1], [x, y + r * 1.28, z + 0.24], r * 1.0, { n: 5 });
}

export function buildElostirion(plain = false) {
  const b = new Solid(), rng = dice(5);
  HILLS.forEach(({ at, h, tower: [r, high] }, i) => whiteTower(b, at, h - 0.04, r, high, { tall: !i, plain }));
  if (plain) return b;
  const [hx, hy] = HILLS[0].at, top = HILLS[0].h; // niedrige Brüstung um den Platz des hohen Turms, nach Süden offen
  for (let i = 0; i < 18; i++) { const a = Math.PI / 2 + 0.42 + (i / 18) * (TAU - 0.84), e = a + (TAU - 0.84) / 18, m = (a + e) / 2, R = 1.32; if (i === 11 || i === 12) continue; const x = hx + Math.cos(m) * R, y = hy + Math.sin(m) * R; b.box([x, y, ground(x, y) - 0.25], m, 0.4, 0.1, 0.25 + 0.17, { stuff: STUFF.STONE, edge: EDGE.ENDS }); }
  rubble(b, [hx + 1.45, hy - 0.9, top - 0.25], 0.3, 6, rng, { size: 0.13 });
  return b;
}

/** Die drei grünen Kuppen mit dem Pfad. WALL ist der ausgetretene Weg. */
export function buildElostirionHills(plain = false) {
  const b = new Solid(), noise = dice(3), wave = Array.from({ length: 6 }, () => noise() * TAU), h = (x, y) => { const g = ground(x, y); return g > 0 ? g + 0.05 * Math.sin(x * 2.1 + wave[0]) * Math.sin(y * 1.8 + wave[1]) * Math.min(1, g * 3) * (1 - Math.min(1, g / 1.3) ** 4) - 0.02 : -0.06; };
  const d = plain ? 0.75 : 0.36, e = 0.12;
  for (let x = -5; x < 4.9; x += d) for (let y = -4.2; y < 4.3; y += d) {
    const c = [[x, y], [x + d, y], [x + d, y + d], [x, y + d]], z = c.map((p) => h(...p));
    if (z.every((v) => v < 0)) continue;
    const first = b.data.length; b.quad(...c.map((p, i) => [...p, z[i]]), STUFF.GREEN, EDGE.NONE);
    for (let o = first; o < b.data.length; o += 12) { const [p, q] = [b.data[o], b.data[o + 1]], sx = (h(p - e, q) - h(p + e, q)) / (2 * e), sy = (h(p, q - e) - h(p, q + e)) / (2 * e), l = Math.hypot(sx, sy, 1); b.data[o + 3] = sx / l; b.data[o + 4] = sy / l; b.data[o + 5] = 1 / l; }
  }
  const [hx, hy] = HILLS[0].at, path = Array.from({ length: plain ? 10 : 34 }, (_, i, all) => { const t = i / (plain ? 9 : 33), r = 1.2 + (1 - t) * 1.35, a = Math.PI / 2 + Math.sin((1 - t) * 6.6) * 0.75 * (0.25 + 0.75 * (1 - t)) * (t > 0.96 ? 0.4 : 1), x = hx + Math.cos(a) * r, y = hy + Math.sin(a) * r; return [x, y, h(x, y) + 0.045]; });
  ribbon(b, path, plain ? 0.26 : 0.22, { stuff: STUFF.WALL });
  return b;
}
