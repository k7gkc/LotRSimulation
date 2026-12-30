/**
 * Forlond als Körper (solid_forlond.js): der Hafen am Nordufer des Golfs von Lhûn. Ein langer Kai mit Bootsgewölben, dahinter die hohe
 * Halle der Schiffer mit steilem Dach, zu beiden Seiten lange Säulengänge. Am Westende führt eine Mole zum Leuchtturm. Der östliche
 * Gang hat kein Dach mehr, ein Schiff liegt noch vertäut: Es ist stiller geworden. Maße in Daten-Pixeln um FORLOND.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, frameAt, steps } from "./solid_parts.js";
import { DEEP, QUAY, WATER, arcade, elfBoat, fir, hall, inlandOf, kai, lampOf, lantern, lawn, shoreOf } from "./solid_lindon.js";

export const FORLOND = [2476.1, 1027];
const BANK = shoreOf([[2465.5, 1034.1], [2467.2, 1031.5], [2468.5, 1029.3], [2469.5, 1028.3], [2470.5, 1027.8], [2472.5, 1027.2], [2474.5, 1027.2], [2477.5, 1028], [2481.5, 1029.6], [2484.5, 1030.4], [2486.5, 1031.4], [2490.5, 1033.9]], FORLOND, -1);
const FROM = 10.0, TO = 17.7, MID = 13.9, TOWER = [-0.2, 3.4], HIGH = 3.1; // Strecke am Ufer, die der Kai einnimmt

/** Mole vom Kai zum Leuchtturm, leicht gebogen. */
function mole(b, plain) {
  const [ax, ay] = BANK.at(FROM + 0.55, -0.1), [ex, ey] = TOWER, n = plain ? 3 : 6, w = 0.36, mid = [(ax + ex) / 2 - 0.35, (ay + ey) / 2], put = (t) => [0, 1].map((k) => (1 - t) ** 2 * [ax, ay][k] + 2 * t * (1 - t) * mid[k] + t * t * [ex, ey][k]);
  const cut = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, [x, y] = put(t), [px, py] = put(Math.max(0, t - 0.05)), [qx, qy] = put(Math.min(1, t + 0.05)), l = Math.hypot(qx - px, qy - py), nx = -(qy - py) / l, ny = (qx - px) / l, at = (s, z) => [x + nx * s, y + ny * s, z]; return [at(-w - 0.12, DEEP), at(-w, QUAY), at(w, QUAY), at(w + 0.12, DEEP)]; });
  for (let i = 0; i < n; i++) { const [p, q] = [cut[i], cut[i + 1]]; b.quad(p[0], q[0], q[1], p[1], STUFF.WALL, EDGE.NONE).quad(p[3], q[3], q[2], p[2], STUFF.WALL, EDGE.NONE).quad(p[1], q[1], q[2], p[2], STUFF.WALL, plain ? EDGE.NONE : EDGE.SIDES); }
  const head = (r, z) => ring(plain ? 8 : 12, r, z, { cx: ex, cy: ey });
  b.loft([head(0.92, DEEP), head(0.8, QUAY)], { stuff: STUFF.WALL, edge: EDGE.NONE }).loft([head(0.84, QUAY - 0.08), head(0.84, QUAY + 0.05)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(head(0.84, QUAY + 0.05), STUFF.WALL);
}

export function buildForlond(plain = false) {
  const b = new Solid(), rng = dice(41), out = BANK.out(MID), at = (u, d) => frameAt(BANK.at(MID, d, QUAY), out)(u, 0, 0);
  kai(b, BANK, FROM, TO, { deep: 1.35, arches: [11.3, 12.5, 15.4], rng, plain });
  mole(b, plain);
  lantern(b, [...TOWER, QUAY + 0.05], 0.36, HIGH, { door: -Math.PI / 2, plain });
  const heart = frameAt(BANK.at(MID, 0, 0.12), out); // u nach Westen, v zum Wasser
  hall(b, heart(0, -2.25), out, 1.9, 2.5, 1.15, { roof: 1.55, side: 5, gate: 1.35, gateWide: 0.62, plain });
  for (const s of [-1, 1]) { // Strebepfeiler mit Spitze an den Ecken des Giebels
    const [x, y, z] = heart(s * 1.02, -1.02, 0); b.box([x, y, z - 0.2], out, 0.22, 0.26, 1.65, { stuff: STUFF.STONE, edge: EDGE.NONE });
    if (!plain) b.loft([ring(4, 0.17, z + 1.45, { cx: x, cy: y, rot: out + Math.PI / 4 }), ring(4, 0.005, z + 2.1, { cx: x, cy: y })], { stuff: STUFF.ROOF, edge: EDGE.NONE });
  }
  steps(b, heart(0, -0.1, 0.12), heart(0, -0.95, 0.24), 1.0, { n: 4, plain });
  // Westlicher Gang mit Dach und niedriger Halle dahinter, der östliche steht offen
  const west = frameAt(BANK.at(MID, 0, 0.1), out);
  arcade(b, west, 1.2, 3.75, -1.15, plain ? 3 : 6, 0.62, { spitz: true, roofTo: -1.75, lift: 0.3, plain });
  hall(b, west(2.55, -2.15), out + Math.PI / 2, 1.1, 2.4, 0.95, { roof: 0.72, side: 5, gate: 0.6, gateWide: 0.3, plain });
  const east = frameAt(BANK.at(MID, 0, 0.1), out);
  arcade(b, east, -3.8, -1.25, -1.25, plain ? 3 : 6, 0.62, { spitz: true, plain });
  if (!plain) arcade(b, frameAt(BANK.at(MID, 0, 0.1), out), -3.8, -2.7, -2.25, 3, 0.62, { spitz: true });
  hall(b, east(-1.95, -2.75), out - 0.05, 0.95, 1.3, 0.75, { roof: 0.85, side: 3, gate: 0.6, gateWide: 0.26, empty: true, plain });
  if (!plain) {
    steps(b, BANK.at(17.3, -0.62, DEEP + 0.15), BANK.at(16.0, -0.62, QUAY), 0.42, { n: 8 }); // hinab ans Wasser
    for (const s of [10.7, 11.9, 13.2, 14.6, 16.0, 17.3]) { const [x, y] = BANK.at(s, 0.02); b.loft([ring(6, 0.075, QUAY, { cx: x, cy: y }), ring(6, 0.06, QUAY + 0.15, { cx: x, cy: y }), ring(6, 0.09, QUAY + 0.2, { cx: x, cy: y })], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(ring(6, 0.09, QUAY + 0.2, { cx: x, cy: y }), STUFF.STONE); } // Poller
  }
  elfBoat(b, BANK.at(14.1, -1.0, WATER), out + Math.PI / 2, 2.3, { plain });
  if (!plain) elfBoat(b, BANK.at(11.6, -0.85, WATER), out - Math.PI / 2 + 0.12, 1.1, { mast: false });
  return b;
}

/** Wiese hinter den Hallen, sie läuft im Boden aus. */
export function buildForlondGreen(plain = false) {
  const b = new Solid();
  return lawn(b, [[0, -1.4, 3.1], [-2, -1.3, 2.3], [2, -0.6, 2.2]], 0.13, { mask: inlandOf(BANK, 6, 22), plain });
}
/** Tannen im Windschatten der Hallen. */
export function buildForlondTrees(plain = false) {
  const b = new Solid(), rng = dice(12), at = frameAt(BANK.at(MID, 0, 0.04), BANK.out(MID));
  for (const [u, v, h] of [[3.5, -2.95, 1.3], [2.8, -3.2, 1.05], [1.2, -3.55, 1.5], [0.3, -3.8, 1.15], [-0.95, -3.7, 1.35], [-2.9, -3.15, 1.2], [-3.5, -2.7, 0.95], [-3.2, -1.75, 0.7]]) if (!plain || h > 1.15) fir(b, at(u, v), h, rng, { plain });
  return b;
}
export function buildForlondLight(plain = false) { return lampOf(new Solid(), [...TOWER, QUAY + 0.05], 0.36, HIGH, plain); }
