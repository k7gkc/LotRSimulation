/** Schritt 6: Zwergensiedlungen am Fuß der Eisenhügel, vier Grundrisse. Schwere Bauten aus Stein. Licht von links. */

import { TONE as T, blob, fx, lerp } from "../../hires_art.js";
import { line, offset, oval, rect, shape, smoke, tufts } from "../../hires_kit.js";
import { figure, limb } from "./gestalten.js";

/**
 * Steinhaus in Schrägansicht: Treppengiebel vorn, Langseite nach hinten. (x, y) ist die Mitte des Giebels am Boden.
 * g Giebelbreite, s Länge der Seite, h Wandhöhe, r Giebelhöhe, f = 1 Seite rechts (im Schatten), -1 links (im Licht).
 */
function stoneHouse(p, x, y, { g = 4.4, s = 3.6, h = 2.5, r = 2.2, f = 1, fire = false, dark = false } = {}) {
  const e = g / 2, k = s * 0.24, q = (pts) => pts.map(([u, v]) => [x + u * f, y + v]);
  p.group();
  p.add(0, T.SHADOW, f > 0 ? q([[-e, 0], [e, 0.1], [e + s, -k], [e + s + 1.5, -k + 0.5], [e + 0.9, 0.75], [-e + 0.7, 0.6]]) : q([[-e - 1.4, 0.5], [-e, -0.2], [e, 0], [e, 0.45]]));
  // Langseite mit Strebepfeilern
  const side = q([[e - 0.2, 0], [e - 0.2, -h], [e + s, -h - k], [e + s, -k]]);
  shape(p, 1, T.STONE, side, 0.2);
  if (f > 0) p.add(2, T.HATCH, side);
  for (const t of [0.36, 0.72]) p.add(3, f > 0 ? T.HATCH : T.STONE_L, q([[e + s * t - 0.22, -k * t], [e + s * t - 0.16, -h * 0.8 - k * t], [e + s * t + 0.2, -h * 0.8 - k * t], [e + s * t + 0.34, -k * t]]));
  p.add(4, T.INK, q([[e + s * 0.5, -h * 0.4 - k * 0.5], [e + s * 0.5, -h * 0.75 - k * 0.5], [e + s * 0.6, -h * 0.75 - k * 0.6], [e + s * 0.6, -h * 0.4 - k * 0.6]]));
  // Schieferdach
  const top = [0.1, -h - r], roof = [top, [s, top[1] - k], [e + s + 0.35, -h - k + 0.35], [e + 0.35, -h + 0.35]];
  shape(p, 5, T.ASH, q(roof), 0.2);
  for (const t of [0.3, 0.55, 0.8]) line(p, 7, T.HATCH, q([[lerp(roof[0][0], roof[3][0], t), lerp(roof[0][1], roof[3][1], t)], [lerp(roof[1][0], roof[2][0], t), lerp(roof[1][1], roof[2][1], t)]]), 0.13);
  for (let i = 0; i < 6; i++) { const u = 0.12 + p.rng() * 0.8, t = p.rng() * 0.72, a = [lerp(lerp(roof[0][0], roof[1][0], u), lerp(roof[3][0], roof[2][0], u), t), lerp(lerp(roof[0][1], roof[1][1], u), lerp(roof[3][1], roof[2][1], u), t)]; line(p, 7, T.HATCH, q([a, [a[0] + 0.28, a[1] + 0.42]]), 0.12); }
  line(p, 7, T.STONE, q([[0.2, top[1] + 0.05], [s, top[1] - k + 0.05]]), 0.26);
  // Kamin, breit und gestuft
  const cx = s * 0.68, cy = top[1] - k * 0.68;
  shape(p, 8, T.STONE, q([[cx - 0.55, cy + 0.7], [cx - 0.5, cy - 1.1], [cx + 0.5, cy - 1.1], [cx + 0.55, cy + 0.9]]), 0.16);
  p.add(10, T.ROCK_D, [[x + cx * f + 0.1, y + cy + 0.8], [x + cx * f + 0.1, y + cy - 1.1], [x + cx * f + 0.5, y + cy - 1.1], [x + cx * f + 0.55, y + cy + 0.8]]);
  shape(p, 10, T.STONE_L, rect(x + cx * f - 0.7, y + cy - 1.4, x + cx * f + 0.7, y + cy - 1.05), 0.1);
  // Giebelwand, unten breiter
  p.group();
  const steps = [], n = 3;
  for (let i = 0; i < n; i++) { const v = -h - r * ((i + 0.55) / n); steps.push([-e * (1 - i / (n + 0.6)) - 0.05, v], [-e * (1 - (i + 1) / (n + 0.6)) - 0.05, v]); }
  const face = [[-e - 0.35, 0], [-e - 0.05, -h * 0.5], ...steps, ...steps.slice().reverse().map(([a, b]) => [-a, b]), [e + 0.05, -h * 0.5], [e + 0.35, 0]];
  shape(p, 0, T.STONE, q(face), 0.22);
  p.add(2, f > 0 ? T.STONE_L : T.STONE, [[-e - 0.35, 0], [-e - 0.05, -h * 0.5], ...steps, [-e * 0.12, -h - r * 0.86], [-e * 0.3, -h * 0.4], [-e * 0.2, 0]].map(([u, v]) => [x + u * f, y + v]));
  for (let i = 0; i < n; i++) { const [[a, v], [b]] = [steps[i * 2], steps[i * 2 + 1]]; for (const m of [-1, 1]) p.add(3, T.STONE_L, rect(x + Math.min(a * m, b * m) - 0.1, y + v - 0.06, x + Math.max(a * m, b * m) + 0.1, y + v + 0.16)); }
  p.add(3, T.HATCH, [[-e - 0.35, 0], [-e - 0.2, -h * 0.26], [e + 0.2, -h * 0.26], [e + 0.35, 0]].map(([u, v]) => [x + u, y + v]));
  p.add(3, T.HATCH, [[e * 0.62, 0], [e * 0.62, -h - r * 0.18], [e * 0.98, -h - r * 0.16], [e + 0.05, -h * 0.5], [e + 0.35, 0]].map(([u, v]) => [x + u, y + v]));
  for (let i = 0; i < 9; i++) { const u = (p.rng() - 0.5) * g * 0.86, v = -(0.35 + p.rng() * 0.62) * h; p.add(3, T.HATCH, rect(x + u, y + v, x + u + 0.6, y + v + 0.12)); }
  // Tür unter schwerem Sturz
  const d = Math.min(0.72, g * 0.17), dh = h * 0.8;
  shape(p, 4, T.STONE, [[x - d - 0.42, y], [x - d - 0.32, y - dh - 0.1], [x + d + 0.32, y - dh - 0.1], [x + d + 0.42, y]], 0.12);
  p.add(6, T.INK, [[x - d, y], [x - d * 0.82, y - dh + 0.2], [x + d * 0.82, y - dh + 0.2], [x + d, y]]);
  shape(p, 6, T.STONE_L, [[x - d - 0.7, y - dh], [x - d - 0.5, y - dh - 0.5], [x + d + 0.5, y - dh - 0.5], [x + d + 0.7, y - dh]], 0.12);
  p.add(8, dark ? T.INK : T.WINDOW, rect(x - 0.26, y - h - r * 0.42, x + 0.26, y - h - r * 0.02));
  if (!dark) p.add(8, T.WINDOW, rect(x - e * 0.8, y - h * 0.72, x - e * 0.8 + 0.42, y - h * 0.42));
  if (fire) smoke(p, x + cx * f, y + cy - 1.8, 0.8);
}

/** Felssporn mit Rippen, der Fuß läuft ins Gelände aus. ridge: Grat von links nach rechts, k: Punkt, an dem das Licht kippt. */
function spur(p, ridge, k, y) {
  const foot = fx({ foot: { y: y + 0.5, len: 2.4 } }), ring = [[ridge[0][0] - 1.0, y + 0.5], ...ridge, [ridge[ridge.length - 1][0] + 1.0, y + 0.5]];
  p.card((ring[0][0] + ring.at(-1)[0]) / 2, y + 0.5, () => {
  p.group();
  p.add(0, T.INK, offset(ring, 0.24), foot);
  p.add(1, T.ROCK_L, ring, foot);
  const split = ridge[k], right = ridge.slice(k);
  p.add(2, T.ROCK_M, [...right, ring[ring.length - 1], [split[0] + 1.6, y + 0.5], [split[0] + 0.5, lerp(split[1], y, 0.66)], [split[0] + 1.3, lerp(split[1], y, 0.33)]], foot);
  p.add(3, T.ROCK_D, [...right.slice(1), ring[ring.length - 1], [split[0] + 4.0, y + 0.5], [split[0] + 2.8, lerp(split[1], y, 0.6)]], foot);
  for (const [a, b] of ridge.slice(1, -1)) line(p, 4, T.HATCH, [[a + 0.2, b + 0.7], [a - 0.1, lerp(b, y, 0.42)], [a + 0.25, lerp(b, y, 0.7)]], 0.28, 0.1, foot);
  }, { fix: true }); // gedreht bleibt es ein gezeichneter Fels, kein glatter Block
}

/** Stufen, die nach vorn breiter werden. */
function stairs(p, x, y, w, n, dx = 0, dy = 0.42) {
  p.group();
  for (let i = 0; i < n; i++) {
    const e = w / 2 + i * 0.22, a = x + dx * i, b = y + dy * i;
    p.add(i * 3, T.INK, rect(a - e - 0.12, b - 0.1, a + e + 0.12, b + dy + 0.12));
    p.add(i * 3 + 1, T.ROCK_D, rect(a - e, b, a + e, b + dy));
    p.add(i * 3 + 2, T.STONE_L, rect(a - e, b, a + e, b + dy * 0.55));
  }
}

/** Stützmauer aus Quadern mit heller Deckplatte. */
function terrace(p, x0, x1, y, h) {
  p.group();
  p.add(0, T.SHADOW, [[x0, y], [x1, y], [x1 + 1.2, y + 0.6], [x0 + 0.8, y + 0.6]]);
  shape(p, 1, T.STONE, [[x0 - 0.25, y], [x0, y - h], [x1, y - h], [x1 + 0.25, y]], 0.2);
  p.add(3, T.HATCH, [[lerp(x0, x1, 0.62), y], [lerp(x0, x1, 0.66), y - h], [x1, y - h], [x1 + 0.25, y]]);
  for (let r = 1; r * 0.62 < h; r++) { p.add(4, T.HATCH, rect(x0, y - r * 0.62, x1, y - r * 0.62 + 0.1)); for (let a = x0 + (r % 2 ? 0.6 : 1.3); a < x1 - 0.3; a += 1.3 + p.rng() * 0.6) p.add(4, T.HATCH, rect(a, y - r * 0.62, a + 0.1, y - (r - 1) * 0.62)); }
  shape(p, 5, T.STONE_L, rect(x0 - 0.2, y - h - 0.3, x1 + 0.2, y - h), 0.13);
}

/** Torhalle: aus dem Fels gehauene Front mit Pfeilern, abgetreppter Rahmen, tiefes Tor. */
function hall(p, x, y, w, h) {
  const e = w / 2;
  p.group();
  const step = (a, b, c) => [[x - a, y], [x - a, y - b], [x - a * 0.72, y - b], [x - a * 0.72, y - b - c], [x - a * 0.36, y - b - c], [x - a * 0.36, y - b - c * 2], [x + a * 0.36, y - b - c * 2], [x + a * 0.36, y - b - c], [x + a * 0.72, y - b - c], [x + a * 0.72, y - b], [x + a, y - b], [x + a, y]];
  shape(p, 0, T.STONE_L, step(e, h * 0.68, h * 0.15), 0.24);
  p.add(2, T.STONE, step(e, h * 0.68, h * 0.15).slice(6).concat([[x + e * 0.3, y]]));
  shape(p, 3, T.ROCK_D, step(e * 0.66, h * 0.5, h * 0.12), 0.14);
  line(p, 5, T.GOLD_D, step(e * 0.78, h * 0.57, h * 0.13), 0.17); // schmales Band aus dunklem Gold
  p.add(5, T.INK, [[x - e * 0.36, y], [x - e * 0.32, y - h * 0.46], [x - e * 0.16, y - h * 0.58], [x + e * 0.16, y - h * 0.58], [x + e * 0.32, y - h * 0.46], [x + e * 0.36, y]]);
  p.add(6, T.WINDOW, [[x - e * 0.13, y], [x - e * 0.11, y - h * 0.26], [x + e * 0.11, y - h * 0.26], [x + e * 0.13, y]]); // Feuer tief in der Halle
  for (const s of [-1, 1]) {
    shape(p, 7, s < 0 ? T.STONE_L : T.STONE, [[x + s * e * 0.56 - 0.5, y + 0.1], [x + s * e * 0.54 - 0.36, y - h * 0.56], [x + s * e * 0.54 + 0.36, y - h * 0.56], [x + s * e * 0.56 + 0.5, y + 0.1]], 0.14);
    shape(p, 9, T.STONE_L, rect(x + s * e * 0.55 - 0.62, y - h * 0.62, x + s * e * 0.55 + 0.62, y - h * 0.55), 0.1);
  }
}

/** Offene Schmiede: Pfeiler, schweres Dach, Esse mit Glut. */
function smithy(p, x, y) {
  p.group();
  p.add(0, T.SHADOW, [[x - 3.4, y], [x + 3.4, y], [x + 4.9, y + 0.8], [x - 2.4, y + 0.8]]);
  shape(p, 1, T.ROCK_D, rect(x - 3.1, y - 3.1, x + 3.1, y - 0.3), 0.2);
  p.add(3, T.INK, rect(x - 2.7, y - 2.8, x + 2.7, y - 0.4));
  p.add(4, T.GLOW, oval(x + 0.7, y - 1.2, 1.9, 1.2, 14));
  shape(p, 5, T.STONE, [[x - 0.4, y - 0.3], [x - 0.3, y - 1.3], [x + 1.7, y - 1.3], [x + 1.8, y - 0.3]], 0.12);
  p.add(7, T.LAVA, oval(x + 0.7, y - 1.42, 0.78, 0.28, 10)); p.add(8, T.LAVA_H, oval(x + 0.65, y - 1.5, 0.46, 0.17, 8));
  shape(p, 7, T.ASH, [[x - 2.0, y - 0.95], [x - 0.95, y - 0.95], [x - 1.2, y - 0.66], [x - 1.2, y - 0.3], [x - 1.65, y - 0.3], [x - 1.65, y - 0.66]], 0.09); // Amboss
  p.group();
  for (const a of [-3.0, 0, 3.0]) shape(p, 0, a < 0 ? T.STONE_L : T.STONE, [[x + a - 0.46, y], [x + a - 0.34, y - 3.0], [x + a + 0.34, y - 3.0], [x + a + 0.46, y]], 0.15);
  shape(p, 2, T.STONE, [[x + 1.2, y - 5.4], [x + 1.3, y - 7.4], [x + 2.7, y - 7.4], [x + 2.9, y - 5.0]], 0.18); p.add(4, T.ROCK_D, [[x + 2.0, y - 5.2], [x + 2.0, y - 7.4], [x + 2.7, y - 7.4], [x + 2.9, y - 5.0]]);
  shape(p, 4, T.STONE_L, rect(x + 1.05, y - 7.75, x + 2.95, y - 7.3), 0.1);
  shape(p, 5, T.ASH, [[x - 3.9, y - 2.8], [x - 2.8, y - 5.0], [x + 2.9, y - 5.0], [x + 3.9, y - 2.8]], 0.22);
  p.add(7, T.ROCK_D, [[x - 3.9, y - 2.8], [x - 2.8, y - 5.0], [x - 0.6, y - 5.0], [x - 1.0, y - 2.8]]);
  for (const t of [0.35, 0.68]) line(p, 8, T.HATCH, [[x - lerp(2.8, 3.9, t), y - lerp(5.0, 2.8, t)], [x + lerp(2.9, 3.9, t), y - lerp(5.0, 2.8, t)]], 0.13);
  shape(p, 8, T.STONE_L, rect(x - 3.0, y - 5.25, x + 3.0, y - 4.95), 0.1);
  smoke(p, x + 2.0, y - 8.1, 1.05);
}

/** Abraum, Erz oder Kohle als Haufen. */
function heap(p, x, y, w, h, tones) {
  p.group();
  p.add(0, T.SHADOW, oval(x + 0.5, y + 0.1, w * 1.05, 0.5, 14));
  const ring = blob(x, y, w, h, 13, p.rng, 0.12).map(([a, b]) => [a, Math.min(b, y + 0.25)]);
  shape(p, 1, tones[0], ring, 0.18);
  p.add(3, tones[1], ring.map(([a, b]) => [lerp(x - w * 0.3, a, 0.6), lerp(y - h * 0.25, b, 0.62)]));
  for (let i = 0; i < 7; i++) { const a = x + (p.rng() - 0.5) * w * 1.9, b = y + 0.15 - p.rng() * h * 0.6; shape(p, 4, tones[i % 2], blob(a, b, 0.3, 0.24, 5, p.rng, 0.2), 0.09); }
}

/** Stollenmund mit Stempeln und Sturz, davor eine Karrenspur. */
function adit(p, x, y) {
  p.group();
  p.add(0, T.INK, [[x - 1.7, y], [x - 1.5, y - 3.0], [x - 0.6, y - 3.8], [x + 0.8, y - 3.6], [x + 1.6, y - 2.9], [x + 1.8, y]]);
  p.add(1, T.WINDOW, oval(x - 1.0, y - 2.1, 0.17, 0.24, 7));
  for (const s of [-1, 1]) shape(p, 2, s < 0 ? T.BARK_L : T.BARK, limb([[x + s * 1.65, y + 0.1, 0.6], [x + s * 1.4, y - 3.0, 0.5]]), 0.14);
  shape(p, 4, T.BARK_L, [[x - 2.2, y - 2.9], [x - 2.1, y - 3.5], [x + 2.2, y - 3.4], [x + 2.3, y - 2.8]], 0.15);
}

const dwarf = (p, x, y, s, tone) => figure(p, x, y, 2.0, s, { coat: tone, dark: T.BARK_D, hood: T.ROCK_D, robe: 0.3 });

// ---------------------------------------------------------------------------------------------- Grundrisse
/** Torhalle im Felssporn, Treppe zum Vorplatz, zwei Häuser davor. */
function gateHall(p) {
  spur(p, [[-8.6, -4.0], [-7.0, -6.6], [-5.2, -7.4], [-3.9, -10.6], [-1.6, -12.4], [1.0, -11.2], [3.0, -11.9], [5.0, -8.8], [7.0, -7.6], [8.8, -4.0]], 4, -2.4);
  hall(p, -0.4, -2.0, 8.4, 7.6);
  stairs(p, -0.4, -1.95, 3.0, 4);
  stoneHouse(p, -9.0, 1.6, { g: 4.2, s: 3.2, f: -1, fire: true });
  stoneHouse(p, 7.2, 2.2, { g: 4.6, s: 3.8 });
  dwarf(p, 2.6, 1.4, -1, T.ROOF_RD);
  dwarf(p, -3.8, 2.0, 1, T.THATCH_D);
}

/** Häuser auf zwei Stützmauern übereinander, Treppe dazwischen. */
function terraces(p) {
  spur(p, [[-11.0, -5.6], [-8.8, -8.4], [-6.4, -9.2], [-4.6, -11.8], [-2.0, -10.6], [0.4, -11.4], [3.2, -9.2], [6.0, -8.6], [8.2, -5.8]], 3, -3.6);
  stoneHouse(p, -6.4, -3.9, { g: 3.8, s: 3.4, h: 2.2, r: 1.9 });
  stoneHouse(p, 2.8, -4.0, { g: 4.4, s: 3.6, h: 2.3, r: 2.1, fire: true });
  terrace(p, -9.6, 8.8, -2.2, 1.7);
  stairs(p, -1.0, -3.9, 1.7, 4);
  stoneHouse(p, -7.6, 1.3, { g: 4.6, s: 3.4, h: 2.5, r: 2.1, fire: true });
  stoneHouse(p, 6.0, 1.2, { g: 4.0, s: 3.6, h: 2.3, r: 1.9 });
  terrace(p, -11.4, 11.6, 3.2, 1.9);
  stairs(p, 0.4, 1.3, 2.2, 5);
  dwarf(p, 0.2, -0.1, -1, T.THATCH_D);
}

/** Schmiedehof: Esse in der Mitte, Häuser im Winkel, Hofmauer mit Tor. */
function forge(p) {
  stoneHouse(p, -7.2, -2.6, { g: 4.4, s: 4.2, h: 2.5, r: 2.2 });
  smithy(p, 4.0, -1.8);
  stoneHouse(p, -9.4, 2.2, { g: 4.0, s: 2.8, h: 2.3, r: 2.0, f: -1, fire: true });
  heap(p, 9.4, 0.4, 2.0, 1.5, [T.MORD_M, T.ASH]);
  dwarf(p, 0.0, 0.2, 1, T.ROOF_RD);
  dwarf(p, 6.9, 0.7, -1, T.THATCH_D);
  terrace(p, -5.4, -1.6, 4.0, 1.5);
  terrace(p, 2.0, 10.4, 4.0, 1.5);
  for (const x of [-1.3, 1.7]) { // Torpfeiler
    p.group();
    shape(p, 0, x < 0 ? T.STONE_L : T.STONE, [[x - 0.75, 4.1], [x - 0.6, 0.9], [x + 0.6, 0.9], [x + 0.75, 4.1]], 0.18);
    shape(p, 2, T.STONE_L, [[x - 0.9, 0.9], [x - 0.6, 0.2], [x + 0.6, 0.2], [x + 0.9, 0.9]], 0.13);
    line(p, 4, T.GOLD_D, [[x - 0.55, 1.5], [x + 0.55, 1.5]], 0.16);
  }
}

/** Stollen im Fels, davor Abraum und Winde, links die Häuser der Bergleute. */
function mine(p) {
  spur(p, [[-1.4, -3.4], [0.4, -6.6], [2.0, -7.2], [3.4, -10.2], [5.8, -11.4], [7.6, -9.6], [9.4, -9.0], [10.6, -6.0], [12.2, -3.4]], 4, -1.8);
  adit(p, 5.0, -1.2);
  stoneHouse(p, -6.0, -2.4, { g: 4.0, s: 3.6, h: 2.4, r: 2.0, fire: true });
  p.group();
  for (const d of [-0.34, 0.34]) line(p, 0, T.HATCH, [[5.0 + d, -1.0], [4.4 + d * 1.3, 1.0], [1.8 + d * 1.5, 3.2]], 0.18, 0.24);
  heap(p, 9.8, 1.6, 2.7, 2.0, [T.ROCK_D, T.ROCK_M]);
  heap(p, 7.4, 3.0, 1.5, 0.95, [T.ASH, T.ROCK_D]);
  stoneHouse(p, -8.8, 2.4, { g: 4.6, s: 3.6, h: 2.5, r: 2.2 });
  heap(p, -2.9, 3.6, 1.5, 1.05, [T.ASH, T.ROCK_D]);
  // Winde
  p.group();
  p.add(0, T.SHADOW, [[-1.0, 0.0], [2.2, 0.0], [3.4, 0.6], [0.0, 0.6]]);
  for (const [a, b] of [[-1.1, 0.6], [2.1, 0.6]]) shape(p, 0, T.BARK, limb([[a, 0.1, 0.42], [b, -4.0, 0.34]]), 0.13);
  shape(p, 2, T.BARK_L, rect(-0.4, -2.6, 1.5, -1.9), 0.13); line(p, 4, T.THATCH_D, [[0.5, -2.0], [0.55, -0.6]], 0.16);
  shape(p, 4, T.BARK_D, rect(0.1, -0.95, 1.0, -0.1), 0.12);
  dwarf(p, 3.2, -0.2, -1, T.ROOF_RD);
}

/** Steinbruch: Stufen im Fels, ein Hebebaum über dem behauenen Block, davor zwei Häuser. */
function quarry(p) {
  spur(p, [[-11.4, -3.6], [-9.6, -7.4], [-7.6, -7.8], [-5.2, -10.8], [-2.4, -10.2], [-0.2, -8.2], [2.4, -7.6], [4.2, -3.6]], 3, -2.0);
  terrace(p, -8.8, 1.6, -3.4, 1.5); terrace(p, -6.8, 3.4, -1.2, 1.7);
  p.group(); // Hebebaum mit Seil
  for (const [a, b] of [[3.2, 5.0], [6.8, 5.1]]) shape(p, 0, T.BARK, limb([[a, 1.2, 0.42], [b, -5.6, 0.34]]), 0.13);
  shape(p, 2, T.BARK_L, limb([[1.0, -3.4, 0.34], [5.0, -5.4, 0.44], [8.2, -6.8, 0.3]]), 0.13);
  line(p, 4, T.THATCH_D, [[1.2, -3.4], [1.2, -0.7]], 0.16); line(p, 4, T.THATCH_D, [[8.0, -6.7], [8.4, 0.6]], 0.13);
  const block = (x, y, w, h) => { p.group(); shape(p, 0, T.STONE_L, rect(x - w / 2, y - h, x + w / 2, y), 0.15); p.add(2, T.STONE, rect(x + w * 0.2, y - h, x + w / 2, y)); shape(p, 0, T.WHITE_D, [[x - w / 2, y - h], [x - w / 2 + 0.6, y - h - 0.5], [x + w / 2 + 0.6, y - h - 0.5], [x + w / 2, y - h]], 0.12); };
  block(1.2, 0.8, 2.2, 1.5); block(-1.8, 2.6, 1.8, 1.1); block(0.6, 3.2, 1.6, 1.0);
  stoneHouse(p, -7.8, 2.4, { g: 4.4, s: 3.4, fire: true }); stoneHouse(p, 9.6, 1.8, { g: 4.0, s: 3.2 });
  dwarf(p, 3.0, 2.4, -1, T.THATCH_D); dwarf(p, 6.0, 3.0, 1, T.ROOF_RD);
}

/** Die fünf Siedlungen der Eisenberge [x, y, Grundriss], jede mit eigenem. Eine neue erbt den der nächsten. */
const TOWNS = [[4571, 884, gateHall], [4665, 921, mine], [4616, 845, terraces], [4489, 853, quarry], [4748, 969, forge]];
export function dwarfTown(p, v = 0, o = null) {
  tufts(p, 0, 2.4, 13, 3.4, T.HILL_D);
  const far = (t) => Math.hypot(t[0] - o.x, t[1] - o.y), town = o ? TOWNS.reduce((a, b) => (far(b) < far(a) ? b : a)) : TOWNS[v % TOWNS.length];
  town[2](p);
}
