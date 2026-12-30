/**
 * Körper abspecken (solid_lean.js): Spitzen, Bögen und Deckel sind aus Vierecken gebaut, deren zweite Hälfte oft keine Fläche hat.
 * lean() nimmt diese Splitter heraus. Zu sehen ist davon nichts, bei großen Orten spart es rund ein Zehntel der Dreiecke.
 */

import { STRIDE } from "./solid_kit.js";

const LEAST = 1e-4; // kleinste Fläche in Datenpunkten², bei 24x ein Hundertstel Bildpunkt

export function lean(b) {
  const d = b.data, keep = [], tri = STRIDE * 3;
  for (let o = 0; o < d.length; o += tri) {
    const u = [0, 1, 2].map((i) => d[o + STRIDE + i] - d[o + i]), v = [0, 1, 2].map((i) => d[o + 2 * STRIDE + i] - d[o + i]);
    if (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2 >= LEAST) for (let i = 0; i < tri; i++) keep.push(d[o + i]);
  }
  b.data = keep;
  return b;
}
