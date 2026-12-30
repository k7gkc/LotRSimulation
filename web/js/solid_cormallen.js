/**
 * Das Feld von Cormallen (solid_cormallen.js): eine Wiese in Ithilien, an ihrem Rand Buchen und Lorbeer. Nur solange das Heer nach
 * dem Sieg dort lagert, stehen Zelte und die Banner Gondors und Rohans darauf. Maße in Daten-Pixeln um die Mitte der Wiese.
 */

import { EDGE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { TAU, dice, frameAt } from "./solid_parts.js";
import { evergreen, oak } from "./solid_nature.js";

export function buildCormallenTrees(plain = false) {
  const b = new Solid(), rng = dice(1419);
  for (const [x, y, h] of [[-4.1, -1.7, 1.45], [-3.2, -3.1, 1.6], [-1.3, -3.9, 1.35], [1.1, -4.0, 1.55], [3.2, -3.0, 1.5], [4.3, -1.2, 1.35], [4.2, 1.7, 1.3], [-4.6, 0.7, 1.25]]) oak(b, [x, y], h, rng, { plain });
  for (const [x, y, h] of [[-4.8, -0.6, 0.6], [-2.3, -3.7, 0.65], [0, -4.3, 0.6], [2.3, -3.8, 0.7], [4.0, -2.1, 0.6], [4.8, 0.4, 0.65]]) evergreen(b, [x, y], h, rng, { plain });
  return b;
}

const POLE = STUFF.ROCK;
const mast = (b, [x, y], h, r = 0.03) => b.loft([ring(5, r, -0.05, { cx: x, cy: y }), ring(5, r * 0.7, h, { cx: x, cy: y })], { stuff: POLE, edge: EDGE.NONE });
/** Banner am Querholz, vom Wind leicht gebauscht. */
function flag(b, [x, y], h, a, stuff) {
  mast(b, [x, y], h);
  const w = 0.36, l = 0.78, at = frameAt([x, y, 0], a), cut = (t) => [-1, 0, 1].map((s) => at((s * w) / 2, 0.05 + Math.sin(t * 2.6) * 0.09 + (s ? 0 : 0.03), h - 0.06 - t * l));
  b.beam(at(-w * 0.6, 0.04, h - 0.07), at(w * 0.6, 0.04, h - 0.07), 0.03, 0.03, POLE);
  for (let i = 0; i < 4; i++) { const p = cut(i / 4), q = cut((i + 1) / 4); for (const s of [0, 1]) b.quad(q[s], q[s + 1], p[s + 1], p[s], stuff, EDGE.NONE); }
}
/** Rundes Zelt mit senkrechter Wand und spitzem Dach. Ohne Tusche an den Bahnen: In dieser Größe deckte sie das helle Tuch zu. */
function pavilion(b, [x, y], r, wall, roof, a, plain, cloth) {
  const n = plain ? 8 : 14, lay = (q, z) => ring(n, q, z, { cx: x, cy: y });
  b.loft([lay(r, -0.04), lay(r * 0.98, wall)], { stuff: cloth, edge: EDGE.NONE });
  b.loft([lay(r * 1.1, wall - 0.05), lay(r * 0.62, wall + roof * 0.36), lay(r * 0.26, wall + roof * 0.72), lay(0.015, wall + roof)], { stuff: cloth, edge: EDGE.NONE });
  const at = frameAt([x, y, 0], a), d = r * 1.0;
  b.quad(at(-0.13, d, 0), at(0.13, d, 0), at(0.02, d + 0.005, wall * 0.95), at(-0.02, d + 0.005, wall * 0.95), STUFF.DARK, EDGE.NONE);
}
/** Kleines Firstzelt. */
function tent(b, [x, y], a, wide, long, high, plain, cloth) {
  const at = frameAt([x, y, 0], a), w = wide / 2, l = long / 2, sag = (u, z, v) => at(u, v, z);
  for (const s of [-1, 1]) b.quad(sag(s * w, -0.02, l), sag(s * w, -0.02, -l), sag(s * w * 0.42, high * 0.5, -l), sag(s * w * 0.42, high * 0.5, l), cloth, EDGE.NONE).quad(sag(s * w * 0.42, high * 0.5, l), sag(s * w * 0.42, high * 0.5, -l), sag(0, high, -l), sag(0, high, l), cloth, plain ? EDGE.NONE : EDGE.ENDS);
  for (const v of [-l, l]) { const p = [at(-w, v, -0.02), at(-w * 0.42, v, high * 0.5), at(0, v, high), at(w * 0.42, v, high * 0.5), at(w, v, -0.02)]; for (let i = 1; i < 4; i++) b.quad(p[0], p[i], p[i + 1], lerp3(p[0], p[i + 1], 0.01), cloth, EDGE.NONE); }
  b.quad(at(-w * 0.34, l + 0.01, 0), at(w * 0.34, l + 0.01, 0), at(0.01, l + 0.01, high * 0.72), at(-0.01, l + 0.01, high * 0.72), STUFF.DARK, EDGE.NONE);
}

export function buildCormallenCamp(plain = false) {
  const b = new Solid(), rng = dice(186), S = Math.PI / 2;
  pavilion(b, [-0.2, -1.7], 0.78, 0.55, 0.95, S, plain, STUFF.STONE); // das Zelt des Königs
  pavilion(b, [-2.35, -1.05], 0.5, 0.42, 0.62, S - 0.5, plain, STUFF.WALL); pavilion(b, [1.95, -1.25], 0.52, 0.42, 0.66, S + 0.45, plain, STUFF.WALL);
  for (const [x, y, a] of [[-3.2, 0.5, S - 0.5], [-2.7, 1.75, S - 0.25], [3.05, 0.3, S + 0.55], [2.7, 1.6, S + 0.2]]) tent(b, [x, y], a, 0.7, 0.72, 0.44, plain, rng() > 0.5 ? STUFF.STONE : STUFF.WALL);
  flag(b, [-1.25, -1.05], 2.0, S, STUFF.ROOF); flag(b, [0.85, -1.05], 2.0, S, STUFF.GREEN);
  if (plain) return b;
  flag(b, [-1.9, 0.2], 1.45, S, STUFF.GREEN); flag(b, [1.75, 0.2], 1.45, S, STUFF.ROOF);
  for (const [x, y] of [[-0.85, 0.75], [0.65, 0.8]]) { // Tafeln und Bänke auf dem Gras
    b.box([x, y, 0.16], S, 1.15, 0.24, 0.035, { stuff: POLE, edge: EDGE.ENDS });
    for (const u of [-0.45, 0.45]) b.box([x + u, y, -0.03], S, 0.05, 0.18, 0.19, { stuff: POLE, edge: EDGE.NONE });
    for (const v of [-0.24, 0.24]) b.box([x, y + v, -0.02], S, 1.1, 0.08, 0.11, { stuff: POLE, edge: EDGE.NONE });
  }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; b.box([-0.1 + Math.cos(a) * 0.16, 1.75 + Math.sin(a) * 0.16, -0.03], a, 0.09, 0.07, 0.08, { stuff: POLE, edge: EDGE.NONE }); } // Feuerstelle
  b.loft([ring(5, 0.09, 0.02, { cx: -0.1, cy: 1.75 }), ring(5, 0.015, 0.24, { cx: -0.1, cy: 1.75 })], { stuff: STUFF.FIRE, edge: EDGE.NONE });
  return b;
}
