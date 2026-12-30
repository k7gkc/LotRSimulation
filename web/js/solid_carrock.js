/**
 * Der Carrock (solid_carrock.js): ein einzelner, heller Fels mitten im Anduin, steil auf allen Seiten, oben flach getreten. Eine in
 * den Stein gehauene Treppe steigt von der Furt im Osten um die Südseite hinauf: Der Fels ist dafür eingeschnitten, die Stufen liegen
 * in der Kerbe. Darunter öffnet sich eine kleine Höhle, große flache Steine bilden die Furt zum Ostufer.
 * Maße in Daten-Pixeln. Das Land liegt auf 0, der Spiegel des Stroms 0,5 tiefer.
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { TAU, dice } from "./solid_parts.js";
import { Slope, boulder, noiseOf } from "./solid_slope.js";
import { stepStone } from "./solid_fords.js";
import { curve, turnTo } from "./solid_nature.js";

const HIGH = 3.9, LONG = 2.2, WIDE = 1.48, noise = noiseOf(dice(2941)); // im Strom gestreckt, damit das Wasser an beiden Seiten vorbeiläuft
const edge = (a) => (1 + 0.05 * Math.sin(3 * a + 1)) / Math.hypot(Math.cos(a) / WIDE, Math.sin(a) / LONG);
const STEEP = [[0, 1.16], [0.06, 1.02], [0.26, 0.97], [0.33, 0.87], [0.56, 0.85], [0.63, 0.78], [0.9, 0.76], [1, 0.66]];
const FROM = 0.2, TURN = 2.9, CUT = 0.5; // Winkel, an dem die Treppe beginnt, wie weit sie um den Fels läuft und wie tief sie eingeschnitten ist
const rib = (a, z) => noise(Math.cos(a) * 2.2 + 20, Math.sin(a) * 2.2 + 20 + z * 0.6) * 0.6 + (0.5 - Math.abs(noise(Math.cos(a) * 4.6 + 50, Math.sin(a) * 4.6 + 9 + z * 0.5))) * 0.7 + noise(Math.cos(a) * 9 + 3, Math.sin(a) * 9 + z * 1.8) * 0.25;
const wall = (a, z) => edge(a) * curve(STEEP, z / HIGH) + rib(a, z) * 0.36;
const crown = (a) => HIGH - 0.18 + 0.26 * Math.cos(a - 4.4) + noise(Math.cos(a) * 1.5 + 5, Math.sin(a) * 1.5 + 80) * 0.16; // die Kuppe fällt nach Süden etwas ab
/** Lage auf der Treppe, 0 am Fuß, 1 oben, außerhalb darüber hinaus. */
const climb = (a) => turnTo(FROM + TURN / 2, a) / TURN + 0.5;
/** Höhe der Kerbe in dieser Richtung. Hinter dem Fels läuft sie ohne Tiefe zurück zum Fuß. */
const notch = (a) => { const s = climb(a), back = (TAU / TURN - 1) / 2; return 0.1 + (HIGH - 0.35) * (s < 0 ? -s / back * 0.5 : s > 1 ? 1 - ((s - 1) / back) * 0.5 : s); };
const cutAt = (a) => { const s = climb(a); return s > -0.02 && s < 1.02 ? CUT : 0; };

export function buildCarrock(plain = false) {
  const b = new Solid(), rng = dice(2942), n = plain ? 26 : 76, m = plain ? 3 : 7;
  const rows = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU, z0 = notch(a), deep = cutAt(a), at = (r, z) => [Math.cos(a) * r, Math.sin(a) * r, z], out = [at(wall(a, 0) * 1.05, -0.95)];
    for (let k = 0; k <= m; k++) out.push(at(wall(a, (k / m) * z0), (k / m) * z0));
    for (let k = 0; k <= m; k++) { const z = z0 + (k / m) * (Math.max(crown(a), z0 + 0.12) - z0); out.push(at(Math.max(0.4, wall(a, z) - deep * (1 - 0.5 * (k / m) ** 2)), z)); }
    const top = out.at(-1), r = Math.hypot(top[0], top[1]);
    for (const q of [0.7, 0.35, 0.02]) out.push(at(r * q, HIGH - 0.18 + (top[2] - HIGH + 0.18) * q + noise(Math.cos(a) * r * q * 1.6 + 70, Math.sin(a) * r * q * 1.6) * 0.1));
    return out;
  });
  new Slope(rows, true).draw(b, (j) => (j > 2 * m + 4 ? STUFF.WALL : STUFF.STONE));
  // Stufen: Auftritt, Stirn und Wange liegen in der Kerbe
  const N = plain ? 6 : 17, lines = plain ? EDGE.NONE : EDGE.ENDS;
  for (let k = 0; k < N; k++) {
    const a0 = FROM + (k / N) * TURN, a1 = FROM + ((k + 1) / N) * TURN, z = notch((a0 + a1) / 2) + 0.12, rise = (HIGH / N) * 1.05, p = (a, r, h) => [Math.cos(a) * r, Math.sin(a) * r, h];
    const o0 = wall(a0, z) + 0.03, o1 = wall(a1, z) + 0.03, i0 = o0 - CUT - 0.12, i1 = o1 - CUT - 0.12;
    b.quad(p(a0, i0, z), p(a0, o0, z), p(a1, o1, z), p(a1, i1, z), STUFF.WALL, lines);
    b.quad(p(a0, i0, z - rise), p(a0, o0, z - rise), p(a0, o0, z), p(a0, i0, z), STUFF.WALL, EDGE.NONE);
    if (plain) { b.quad(p(a0, o0, z - rise - 0.12), p(a1, o1, z - rise - 0.12), p(a1, o1, z), p(a0, o0, z), STUFF.STONE, EDGE.NONE); continue; }
    // Außen blieb beim Hauen ein niedriger Rand aus Fels stehen, er steigt ohne Stufen mit
    const e0 = notch(a0) + 0.24, e1 = notch(a1) + 0.24, w = 0.13;
    b.quad(p(a0, o0 + 0.03, e0 - 0.62), p(a1, o1 + 0.03, e1 - 0.62), p(a1, o1, e1), p(a0, o0, e0), STUFF.STONE, EDGE.NONE);
    b.quad(p(a0, o0 - w, e0), p(a0, o0, e0), p(a1, o1, e1), p(a1, o1 - w, e1), STUFF.STONE, EDGE.NONE);
    b.quad(p(a1, o1 - w, e1 - 0.4), p(a0, o0 - w, e0 - 0.4), p(a0, o0 - w, e0), p(a1, o1 - w, e1), STUFF.STONE, EDGE.NONE);
  }
  // Kleine Höhle am Fuß, unter der Treppe
  const h = 1.95, c = [Math.cos(h), Math.sin(h)], out = (u, z) => { const r = wall(h, 0.3) + 0.1 - z * 0.05; return [c[0] * r - c[1] * u, c[1] * r + c[0] * u, z]; };
  const arch = [[-0.3, -0.05], [-0.31, 0.28], [-0.18, 0.55], [0.04, 0.62], [0.22, 0.48], [0.3, 0.2], [0.29, -0.05]];
  for (let i = 0; i + 1 < arch.length; i++) { const [p, q, s] = [[0, -0.05], arch[i], arch[i + 1]].map(([u, z]) => out(u, z)); b.quad(p, q, s, s.map((v, j) => v + (p[j] - v) * 0.01), STUFF.DARK, EDGE.NONE); }
  if (plain) return b;
  // Der Fuß löst sich in Blöcke auf: dicht am Fels groß, zum Wasser und zur Insel hin klein
  for (let i = 0; i < 58; i++) {
    const a = rng() * TAU, d = rng() ** 1.6, r = wall(a, 0) + d * (Math.sin(a) > 0.5 ? 1.1 : 0.5), s = (0.3 - 0.2 * d) * (0.6 + rng() * 0.6);
    if (Math.abs(turnTo(a, FROM)) < 0.3 || Math.abs(turnTo(a, h)) < 0.2 && d < 0.5) continue;
    boulder(b, [Math.cos(a) * r, Math.sin(a) * r, (Math.sin(a) > 0.75 && r > 2 ? -0.1 : -0.58) + rng() * 0.08], s, rng, STUFF.STONE);
  }
  // Gras und Gebüsch in den Absätzen und an der Südseite, wo der Fels auf die Insel trifft
  const tuft = (x, y, z, r, tall = 1) => { const at = (k, u) => Array.from({ length: 6 }, (_, i) => { const w = (i / 6) * TAU, q = r * k * (0.8 + rng() * 0.4); return [x + Math.cos(w) * q, y + Math.sin(w) * q, z + u * r * tall]; }); b.loft([at(0.8, -0.3), at(1, 0.4), at(0.6, 0.95), at(0.05, 1.15)], { stuff: STUFF.GREEN, edge: EDGE.NONE }); };
  for (let i = 0; i < 9; i++) { const a = 0.85 + rng() * 0.65, r = wall(a, 0) + 0.15 + rng() * 0.9; if (Math.abs(turnTo(a, h)) > 0.24) tuft(Math.cos(a) * r, Math.sin(a) * r, 0, 0.12 + rng() * 0.12); }
  for (let i = 0; i < 6; i++) { const a = rng() * TAU, q = 0.5 + rng() * 0.4, r = wall(a, HIGH) * q; tuft(Math.cos(a) * r, Math.sin(a) * r, HIGH - 0.2 + (crown(a) - HIGH + 0.18) * q, 0.12 + rng() * 0.12, 0.35); }
  return b;
}

/** Die Furt: flache Steine vom Fuß der Treppe zum Ostufer. */
export function buildCarrockFord(plain = false) {
  const b = new Solid(), rng = dice(77), line = [[1.78, 0.45], [2.2, 0.72], [2.68, 0.95], [3.08, 1.12], [3.48, 1.2]];
  for (const [x, y] of line) stepStone(b, [x, y], 0.22 + rng() * 0.05, -0.36 + rng() * 0.05, rng, { stuff: STUFF.WALL, turn: rng() * 3, plain });
  return b;
}
