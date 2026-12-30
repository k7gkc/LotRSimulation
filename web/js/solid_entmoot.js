/**
 * Das Entthing im Fangorn (solid_entmoot.js), Derndingle: kein Bauwerk, sondern eine runde Mulde im Wald. Ein sanfter Rand mit
 * einem dichten Ring aus immergrünen Bäumen, der Grund kahl und grasig, in der Mitte drei Birken. Wege führen durch Lücken hinab.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, soften } from "./solid_parts.js";
import { noiseOf } from "./solid_slope.js";
import { ball, evergreen, turnTo } from "./solid_nature.js";

const noise = noiseOf(dice(1524)), CREST = 3.35, HIGH = 0.95, GAPS = [[1.25, 0.24], [3.5, 0.22], [5.6, 0.2]]; // Richtung und halbe Breite der Zugänge
const open = (a) => Math.max(...GAPS.map(([g, w]) => Math.exp(-((turnTo(a, g) / w) ** 2))));
/** Höhe des Bodens: außen flach ansteigend, innen steiler hinab zur Wiese. */
const land = (x, y) => { const a = Math.atan2(y, x), r = Math.hypot(x, y) * (1 + noise(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5) * 0.07), h = HIGH * (1 - 0.72 * open(a)) * (1 + 0.2 * noise(Math.cos(a) * 2 + 30, Math.sin(a) * 2 + 9)); const t = r > CREST ? Math.max(0, 1 - (r - CREST) / 1.45) : Math.max(0, 1 - (CREST - r) / 1.25); return h * t * t * (3 - 2 * t); };

export function buildDell(plain = false) {
  const b = new Solid(), n = plain ? 24 : 56, radii = plain ? [4.9, 4.1, 3.4, 2.7, 1.9] : [4.95, 4.55, 4.15, 3.8, 3.45, 3.15, 2.85, 2.55, 2.25, 1.9], first = b.data.length;
  b.loft(radii.map((r) => ring(n, r, 0).map(([x, y]) => [x, y, land(x, y)])), { stuff: STUFF.GREEN, edge: EDGE.NONE });
  const e = 0.12;
  return soften(b, first, (x, y) => [-(land(x + e, y) - land(x - e, y)) / (2 * e), -(land(x, y + e) - land(x, y - e)) / (2 * e)]);
}

export function buildDellTrees(plain = false) {
  const b = new Solid(), rng = dice(3019), n = plain ? 26 : 44;
  for (let i = 0; i < n; i++) {
    const a = ((i + rng() * 0.6) / n) * TAU, r = CREST + (i % 2 ? 0.32 : -0.12) + (rng() - 0.5) * 0.3, x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (open(a) > 0.55) continue;
    evergreen(b, [x, y, land(x, y) - 0.03], (plain ? 1.15 : 0.95) + rng() * 0.5, rng, { tall: 0.95 + rng() * 0.35, plain });
  }
  if (!plain) for (let i = 0; i < 26; i++) { const a = rng() * TAU, r = CREST - 0.55 + rng() * 1.4, x = Math.cos(a) * r, y = Math.sin(a) * r; if (open(a) < 0.5) ball(b, [x, y, land(x, y) + 0.08], 0.14 + rng() * 0.1, rng, { n: 6, m: 3 }); }
  return b;
}

/** Drei Birken: STONE ist die weiße Rinde, WALL das Laub. */
export function buildBirches(plain = false) {
  const b = new Solid(), rng = dice(3);
  for (const [x, y, h, lean] of [[-0.3, 0.12, 1.75, -0.12], [0.34, 0.2, 1.6, 0.14], [0.04, -0.34, 1.9, 0.03]]) {
    const bole = (r, t) => ring(plain ? 4 : 6, r, t * h - 0.08, { cx: x + lean * t * h * 0.6, cy: y }), up = (t) => [x + lean * t * h * 0.6, y, t * h];
    b.loft([bole(0.075, 0), bole(0.055, 0.3), bole(0.035, 0.7), bole(0.01, 0.95)], { stuff: STUFF.STONE, edge: EDGE.NONE });
    if (!plain) for (const t of [0.1, 0.19, 0.27, 0.36]) b.loft([bole(0.074 - t * 0.05, t), bole(0.074 - t * 0.05, t + 0.018)], { stuff: STUFF.DARK, edge: EDGE.NONE });
    for (const [t, r] of plain ? [[0.75, 0.36]] : [[0.62, 0.27], [0.76, 0.27], [0.9, 0.19]]) { const p = up(t); ball(b, [p[0] + (rng() - 0.5) * 0.2, p[1] + (rng() - 0.5) * 0.2, p[2]], r, rng, { flat: 1.05, stuff: STUFF.WALL, n: 7, m: 4 }); }
    if (!plain) for (let k = 0; k < 4; k++) { const a = rng() * TAU, p = up(0.5 + rng() * 0.25); ball(b, [p[0] + Math.cos(a) * 0.26, p[1] + Math.sin(a) * 0.26, p[2]], 0.14, rng, { flat: 1.3, stuff: STUFF.WALL, n: 6, m: 3 }); }
  }
  return b;
}
