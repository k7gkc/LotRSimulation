/**
 * Der Harlond als Körper (solid_harbour.js): Landeplatz von Minas Tirith am Anduin, unterhalb des Großen Tors. Kai aus hellem
 * Stein, drei Lagerhallen mit dem Giebel zum Fluss, Kran, Stege und Schiffe. Dazu Bausteine, die auch andere Uferorte nutzen:
 * Kaimauer, Steine, Büsche. Maße in Daten-Pixeln um den Ort aus solid_sites.js. ROCK ist hier Holz, GREEN ist Tuch.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { SITES } from "./solid_sites.js";

/** Punkt auf einem Linienzug nach der Strecke s, dahinter die Richtung. */
export function walkLine(line, s) {
  for (let i = 1; ; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], l = Math.hypot(bx - ax, by - ay);
    if (s <= l || i === line.length - 1) { const t = Math.min(1, s / l); return [ax + (bx - ax) * t, ay + (by - ay) * t, (bx - ax) / l, (by - ay) / l]; }
    s -= l;
  }
}
const lengthOf = (line) => line.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - line[i][0], y - line[i][1]), 0);

/**
 * Kaimauer längs der Uferlinie. side: 1 legt das Land links der Laufrichtung, -1 rechts. gaps: [von, bis] in Strecke, dort fehlt sie.
 */
export function quay(b, line, { side = 1, wide = 0.6, high = 0.4, gaps = [], step = 0.55, stuff = STUFF.STONE, plain = false } = {}) {
  const total = lengthOf(line), n = Math.round(total / step), at = (i, d, z) => { const [x, y, dx, dy] = walkLine(line, (i / n) * total); return [x + dy * side * d, y - dx * side * d, z]; };
  const open = (i) => i < 0 || i >= n || gaps.some(([a, e]) => { const s = ((i + 0.5) / n) * total; return s > a && s < e; });
  for (let i = 0; i < n; i++) {
    if (open(i)) continue;
    const j = i + 1, lip = 0.08;
    b.quad(at(i, -lip, 0), at(j, -lip, 0), at(j, 0, high), at(i, 0, high), stuff, EDGE.ENDS);
    b.quad(at(i, 0, high), at(j, 0, high), at(j, wide, high), at(i, wide, high), STUFF.WALL, plain ? EDGE.NONE : EDGE.ENDS);
    b.quad(at(i, wide, 0), at(j, wide, 0), at(j, wide, high), at(i, wide, high), stuff, EDGE.NONE);
    for (const [k, ii] of [[i, i - 1], [j, j]]) if (open(ii)) b.quad(at(k, -lip, 0), at(k, wide, 0), at(k, wide, high), at(k, 0, high), stuff, EDGE.SIDES);
  }
  return b;
}

/** Ein Steinblock, unregelmäßig. at: [x, y, z?]. */
export function rock(b, [cx, cy, z = 0], r, rng) {
  const n = 6, rot = rng() * 6, bump = Array.from({ length: n }, () => 0.75 + rng() * 0.5), at = (k, h) => ring(n, r * k, z + h, { cx, cy, rot }).map(([x, y, q], i) => [cx + (x - cx) * bump[i], cy + (y - cy) * bump[i], q + (h > 0 ? (bump[i] - 1) * r * 0.5 : 0)]);
  return b.loft([at(1, 0), at(0.85, r * 0.75)], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(at(0.85, r * 0.75), STUFF.WALL);
}
export function shrub(b, [cx, cy], r, rng) {
  const at = (k, h) => ring(7, r * k * (0.9 + rng() * 0.2), h * r, { cx, cy, rot: rng() });
  return b.loft([at(0.7, 0), at(1, 0.6), at(0.65, 1.2), at(0.05, 1.45)], { stuff: STUFF.GREEN, edge: EDGE.NONE });
}

/** Schiff: Mitte, Fahrtrichtung, Länge. mast: Höhe, sail: Segel gesetzt oder am Baum aufgerollt. */
export function ship(b, [cx, cy], angle, long, { mast = 0, sail = false } = {}) {
  const wide = long * 0.27, [c, s] = [Math.cos(angle), Math.sin(angle)], at = (u, v, z) => [cx + c * u - s * v, cy + s * u + c * v, z], N = 9;
  const rim = (k, z, sheer) => { // Umriss wie eine Linse, Bug und Heck hochgezogen
    const half = (sgn) => Array.from({ length: N }, (_, i) => { const t = -1 + (2 * i) / (N - 1), u = sgn > 0 ? t : -t; return at(u * long * 0.5 * (0.86 + 0.14 * k), sgn * wide * 0.5 * k * Math.pow(1 - Math.abs(u) ** 2.4, 0.8), z + sheer * Math.abs(u) ** 2.6); });
    return [...half(1), ...half(-1)];
  }, h = long * 0.11;
  b.loft([rim(0.72, 0, 0), rim(1, h, h * 1.3)], { stuff: STUFF.ROCK, edge: EDGE.ENDS }).loft([rim(1, h, h * 1.3), rim(0.86, h, h * 1.2), rim(0.8, h * 0.45, h * 0.5)], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(rim(0.8, h * 0.45, h * 0.5), STUFF.ROCK);
  for (const u of [-0.24, 0.02, 0.26]) b.beam(at(u * long, -wide * 0.42, h * 0.85), at(u * long, wide * 0.42, h * 0.85), long * 0.045, h * 0.18, STUFF.ROCK);
  if (!mast) return b;
  const m = 0.04 * long, pole = (r, z) => ring(6, r, z, { cx: at(m, 0, 0)[0], cy: at(m, 0, 0)[1] });
  b.loft([pole(long * 0.014, h * 0.4), pole(long * 0.007, mast)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  const yard = mast * 0.84, y = (v, z) => at(m + long * 0.02, v, z);
  b.beam(y(-wide * 0.95, yard), y(wide * 0.95, yard), long * 0.014, long * 0.014, STUFF.ROCK);
  if (!sail) return b.beam(y(-wide * 0.85, yard - long * 0.035), y(wide * 0.85, yard - long * 0.035), long * 0.032, long * 0.035, STUFF.GREEN);
  const S = 4, belly = (k, v) => at(m + long * (0.03 + 0.1 * Math.sin((k / S) * Math.PI * 0.85)), v * wide * (0.9 + 0.08 * (1 - k / S)), h * 1.7 + (yard - h * 1.7) * (k / S));
  for (let k = 0; k < S; k++) b.quad(belly(k, -1), belly(k, 1), belly(k + 1, 1), belly(k + 1, -1), STUFF.GREEN, EDGE.SIDES);
  return b;
}

const { at: AT } = SITES.Harlond;
const SHORE = [[4113.2, 1895.35], [4114.5, 1895.55], [4117, 1896], [4120, 1896], [4123, 1895.7], [4124.6, 1895], [4126, 1894.3], [4127.4, 1893.1]].map(([x, y]) => [x - AT[0], y - AT[1]]);
const HIGH = 0.3; // Kai über dem Wasser

export function buildHarlond(plain = false) {
  const b = new Solid(), rng = mulberry32(1511), shoreY = (x) => { const i = Math.max(1, SHORE.findIndex(([a]) => a >= x)), [ax, ay] = SHORE[i - 1], [bx, by] = SHORE[i]; return ay + ((by - ay) * (x - ax)) / (bx - ax); };
  quay(b, SHORE, { side: 1, wide: 1.15, high: HIGH, plain });
  // Lagerhallen: Mauern aus Bruchstein, Schieferdach, Tor und Ladeluke zum Fluss
  // Der First läuft am Fluss entlang, über dem Tor sitzt ein Zwerchgiebel mit dem Balken für den Flaschenzug
  const front = (x, y, w, h, z0, stuff) => b.quad([x - w / 2, y, z0], [x + w / 2, y, z0], [x + w / 2, y, z0 + h], [x - w / 2, y, z0 + h], stuff, EDGE.ALL);
  for (const [x, w, d, h, r] of [[-3.5, 2.0, 1.45, 0.8, 0.5], [-1.1, 2.25, 1.55, 0.92, 0.55], [1.25, 1.9, 1.4, 0.76, 0.48]]) {
    const face = shoreY(x) - 1.3, cy = face - d / 2, hd = d / 2, eave = 0.12, low = h - eave * (r / hd), over = w / 2 + 0.1;
    b.box([x, cy, 0], Math.PI / 2, w, d, h, { stuff: STUFF.STONE, edge: EDGE.ALL });
    for (const s of [-1, 1]) {
      for (const t of [0, 0.05]) b.quad([x - over, cy + s * (hd + eave), low + t], [x + over, cy + s * (hd + eave), low + t], [x + over, cy, h + r + t], [x - over, cy, h + r + t], STUFF.ROOF, t ? EDGE.ALL : EDGE.NONE);
      b.quad([x + (s * w) / 2, cy - hd, h], [x + (s * w) / 2, cy + hd, h], [x + (s * w) / 2, cy + 0.01, h + r], [x + (s * w) / 2, cy - 0.01, h + r], STUFF.STONE, EDGE.SIDES);
      if (!plain) for (let k = 0; k < 4; k++) if (s < 0 || k % 3 === 0) b.box([x + ((k - 1.5) / 3) * w * 0.94, cy + s * (hd + 0.04), 0], Math.PI / 2, 0.12, 0.12, h * 0.78, { stuff: STUFF.WALL }); // Strebepfeiler
    }
    const g = w * 0.2, top = h + r * 0.78; // Zwerchgiebel
    b.quad([x - g, face + 0.02, 0], [x + g, face + 0.02, 0], [x + g, face + 0.02, h + 0.1], [x - g, face + 0.02, h + 0.1], STUFF.STONE, EDGE.SIDES).quad([x - g, face + 0.02, h + 0.1], [x + g, face + 0.02, h + 0.1], [x + 0.01, face + 0.02, top], [x - 0.01, face + 0.02, top], STUFF.STONE, EDGE.SIDES);
    for (const s of [-1, 1]) b.quad([x + s * (g + 0.08), face + 0.1, h + 0.04], [x + s * (g + 0.08), cy + hd * 0.7, h + 0.04], [x, cy + hd * 0.1, top + 0.04], [x, face + 0.1, top + 0.04], STUFF.ROOF, EDGE.ALL);
    front(x, face + 0.035, g * 1.45, h * 0.7, 0, STUFF.ROCK); front(x, face + 0.05, 0.025, h * 0.68, 0, STUFF.DARK);
    front(x, face + 0.035, 0.2, 0.2, h * 0.92, STUFF.DARK); b.beam([x, face, top - 0.12], [x, face + 0.34, top - 0.12], 0.05, 0.05, STUFF.ROCK);
    for (const s of [-1, 1]) front(x + s * w * 0.35, face + 0.015, 0.13, 0.22, h * 0.48, STUFF.WINDOW);
  }
  // Haus des Hafenmeisters und Wachturm mit Feuerschale am Ostende
  b.box([3.15, shoreY(3.15) - 1.95, 0], Math.PI / 2 - 0.3, 1.25, 1.0, 0.62, { stuff: STUFF.WALL, roof: 0.42, along: true, edge: EDGE.ALL });
  const T = [4.55, shoreY(4.55) - 1.2], round = (r, z) => ring(14, r, z, { cx: T[0], cy: T[1] });
  b.loft([round(0.56, 0), round(0.46, 0.25), round(0.42, 1.75), round(0.54, 1.9), round(0.54, 2.1)], { edge: EDGE.ENDS }).cap(round(0.54, 2.0), STUFF.WALL);
  if (!plain) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; b.box([T[0] + Math.cos(a) * 0.48, T[1] + Math.sin(a) * 0.48, 2.1], a, 0.24, 0.1, 0.15, { edge: EDGE.NONE }); }
  b.loft([round(0.08, 2), round(0.08, 2.2), round(0.22, 2.34)], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(round(0.2, 2.33), STUFF.FIRE);
  // Kran: drehbarer Turm mit Laufrad und Ausleger über dem Wasser
  const K = [2.55, shoreY(2.55) - 0.55], up = (x, y, z) => [K[0] + x, K[1] + y, HIGH + z];
  for (const [x, y] of [[-0.24, -0.24], [0.24, -0.24], [0.24, 0.24], [-0.24, 0.24]]) b.beam(up(x, y, 0), up(x * 0.4, y * 0.4, 1.45), 0.07, 0.07, STUFF.ROCK);
  b.beam(up(-0.1, -0.65, 1.2), up(0.15, 1.35, 1.75), 0.09, 0.09, STUFF.ROCK).beam(up(0, 0.05, 0.65), up(0.09, 0.9, 1.58), 0.06, 0.06, STUFF.ROCK);
  const wheel = (r, x) => Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return up(x, -0.05 + Math.cos(a) * r, 0.42 + Math.sin(a) * r); });
  b.loft([wheel(0.36, 0.3), wheel(0.36, 0.46)], { stuff: STUFF.ROCK, edge: EDGE.ALL }).cap(wheel(0.36, 0.46), STUFF.ROCK, EDGE.SIDES);
  b.beam(up(0.13, 1.28, 0.62), up(0.15, 1.3, 1.7), 0.02, 0.02, STUFF.DARK).box(up(0.13, 1.28, 0.34), 0.3, 0.3, 0.3, 0.28, { stuff: STUFF.GREEN, edge: EDGE.ALL });
  // Zwei Stege auf Pfählen, Treppe zum Wasser
  for (const [x, l] of [[-5.0, 1.7], [-0.35, 1.9]]) {
    const y = shoreY(x) - 0.1;
    b.box([x, y + l / 2, 0.2], Math.PI / 2, 0.5, l, 0.06, { stuff: STUFF.ROCK, edge: EDGE.ALL });
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) b.box([x + s * 0.24, y + 0.35 + (k * (l - 0.45)) / 3, 0], 0, 0.07, 0.07, 0.38, { stuff: STUFF.ROCK, edge: EDGE.NONE });
  }
  for (let i = 0; i < 4; i++) b.box([-2.5, shoreY(-2.5) + 0.05 + i * 0.1, 0], Math.PI / 2, 0.8, 0.12, HIGH - (i + 1) * 0.065, { stuff: STUFF.WALL, edge: EDGE.NONE });
  // Schiffe: längs am Steg, eines mit gesetztem Segel auf dem Weg
  ship(b, [-3.7, shoreY(-3.7) + 1.35], 0.05, 2.0, { mast: 1.7 }); ship(b, [1.35, shoreY(1.35) + 1.3], -0.06, 2.3, { mast: 1.95 });
  ship(b, [5.1, shoreY(5.1) + 1.95], -0.62, 1.9, { mast: 1.75, sail: true });
  for (const [x, y, a] of [[-5.75, 0.7, 1.5], [-0.95, 0.85, 1.62], [3.35, 0.55, -0.2]]) ship(b, [x, shoreY(x) + y], a, 0.85);
  if (plain) return b;
  // Was umgeschlagen wird: Kisten, Fässer, Säcke, behauene Steine, Bauholz. Poller am Rand
  for (let x = -6.4; x < 6; x += 1.05) { const y = shoreY(x) - 0.12, p = (r, z) => ring(6, r, HIGH + z, { cx: x, cy: y }); b.loft([p(0.05, 0), p(0.045, 0.14), p(0.065, 0.16), p(0.065, 0.2)], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(p(0.065, 0.2), STUFF.ROCK); }
  for (const x of [-4.55, -2.0, -0.5, 0.0, 1.25, 3.2]) for (let k = 0; k < 4; k++) {
    const cx = x + (rng() - 0.5) * 0.6, cy = shoreY(x) - 0.45 - rng() * 0.45, s = 0.13 + rng() * 0.08, kind = rng();
    if (kind < 0.45) b.box([cx, cy, HIGH], rng(), s, s, s, { stuff: STUFF.ROCK, edge: EDGE.ALL });
    else if (kind < 0.75) { const p = (r, z) => ring(8, r, HIGH + z, { cx, cy }); b.loft([p(s * 0.42, 0), p(s * 0.52, s * 0.6), p(s * 0.42, s * 1.2)], { stuff: STUFF.ROCK, edge: EDGE.ENDS }).cap(p(s * 0.42, s * 1.2), STUFF.ROCK); }
    else { const p = (r, z) => ring(7, r, HIGH + z, { cx, cy }); b.loft([p(s * 0.6, 0), p(s * 0.65, s * 0.5), p(s * 0.2, s * 0.9)], { stuff: STUFF.GREEN, edge: EDGE.NONE }).cap(p(s * 0.2, s * 0.9), STUFF.GREEN); }
  }
  for (let k = 0; k < 6; k++) b.box([-6.1 + (k % 3) * 0.34, shoreY(-6) - 1.75 + Math.floor(k / 3) * 0.36, 0], 0.05 * (k % 2), 0.3, 0.26, 0.2, { stuff: STUFF.WALL, edge: EDGE.ALL });
  for (let k = 0; k < 7; k++) { const y = shoreY(3.3) - 3.5 + (k % 4) * 0.13 + (k > 3 ? 0.06 : 0), z = k > 3 ? 0.11 : 0; b.beam([2.2, y, z], [3.7, y + 0.05, z], 0.11, 0.11, STUFF.ROCK); }
  const pole = [-5.7, shoreY(-5.7) - 1.35], F = (u, z) => [pole[0] + u, pole[1] + u * 0.25, z]; // Fahne der Stadt
  b.loft([ring(5, 0.035, 0, { cx: pole[0], cy: pole[1] }), ring(5, 0.02, 1.95, { cx: pole[0], cy: pole[1] })], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  b.quad(F(0, 1.45), F(0.7, 1.4), F(0.62, 1.82), F(0, 1.9), STUFF.DARK, EDGE.NONE);
  return b;
}
