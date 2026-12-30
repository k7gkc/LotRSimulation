/** Musterplatz (solid_muster.js): alle Teile aus solid_parts.js nebeneinander. Steht nicht auf der Karte, nur auf /koerper.html. */

import { STUFF, Solid } from "./solid_kit.js";
import { archBridge, dice, frameAt, house, jetty, mound, opening, palisade, rock, rubble, steps, tower, tree, wallRun } from "./solid_parts.js";

export function buildMuster(plain = false) {
  const b = new Solid(), rng = dice(1);
  mound(b, [-3.4, -2.6], 1.5, 1.1, 0.7, { turn: 0.3, plain });
  const door = frameAt([-3.3, -1.6, 0], Math.PI / 2);
  b.box([-3.3, -1.7, -0.1], Math.PI / 2, 0.7, 0.3, 0.45, { stuff: STUFF.WALL });
  if (!plain) opening(b, door, 0, 0.05, 0.02, 0.26, 0.26, { shape: "rund" });
  house(b, [-0.6, -3], Math.PI / 2, 0.9, 0.6, 0.35, { plain });
  house(b, [0.9, -3], Math.PI / 2, 0.6, 1.1, 0.35, { gable: true, plain });
  ["zinnen", "dach", "bruch", "flach"].forEach((top, i) => tower(b, [2.3 + i * 0.95, -2.9], 0.3, 1.5, { top, plain }));
  wallRun(b, [[-4.4, 0], [-2.4, 0.3], [-0.8, -0.3]], { gaps: [[1.4, 2.0]], plain });
  palisade(b, [[0.2, -0.4], [2, 0], [3.4, -0.6]], { gaps: [[1.3, 1.8]], plain });
  archBridge(b, [-4.2, 2.2], [0.2, 2.2], { arches: 3, plain });
  jetty(b, [1, 2.2, 0.2], [3.2, 1.8, 0.2], { plain });
  steps(b, [4.4, 2.4, 0], [4.4, 1.2, 0.7], 0.6, { plain });
  rubble(b, [4.2, 0.4], 0.6, plain ? 5 : 16, rng);
  for (let k = 0; k < 4; k++) tree(b, [-3.6 + k * 0.8, 3.7], 0.7 + k * 0.1, rng, { plain });
  if (!plain) for (let k = 0; k < 4; k++) rock(b, [1 + k * 0.6, 3.6], 0.12 + k * 0.05, rng);
  return b;
}
