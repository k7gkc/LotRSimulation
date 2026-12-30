/**
 * Bauteile für den Süden Gondors und Umbar (solid_southparts.js): Pflaster in einem Umriss, Häuser mit flachem Dach, Fachwerk auf
 * Steinsockel, Palmen, Korsarengaleeren. Maße in Daten-Pixeln, y nach Süden.
 */

import { EDGE, STRIDE, STUFF, ring } from "./solid_kit.js";
import { TAU, frameAt, house, opening } from "./solid_parts.js";

/** Ebene Fläche in einem Umriss auf Höhe z, in Streifen von Rand zu Rand. */
export function pave(b, poly, z, { stuff = STUFF.GREEN, step = 0.8, sink = 0 } = {}) {
  let low = Infinity, high = -Infinity;
  for (const [, y] of poly) { low = Math.min(low, y); high = Math.max(high, y); }
  const cut = (yy) => { const hit = []; poly.forEach(([ax, ay], i) => { const [bx, by] = poly[(i + 1) % poly.length]; if (ay > yy !== by > yy) hit.push(ax + ((bx - ax) * (yy - ay)) / (by - ay)); }); return hit.sort((p, q) => p - q); };
  for (let y = low; y < high; y += step) {
    const e = Math.min(high, y + step), p = cut(y + 0.01), q = cut(e - 0.01);
    for (let k = 0; k + 1 < Math.min(p.length, q.length); k += 2) b.quad([p[k], y, z], [p[k + 1], y, z], [q[k + 1], e, z], [q[k], e, z], stuff, EDGE.NONE);
  }
  if (sink) poly.forEach(([x, y], i) => { const [p, q] = poly[(i + 1) % poly.length]; b.quad([x, y, z - sink], [p, q, z - sink], [p, q, z], [x, y, z], stuff, EDGE.NONE); });
}

/** Haus des Südens: Würfel mit Brüstung ums flache Dach, Tür nach a. upper: Aufbau auf dem Dach (Anteil der Breite), awning: Sonnensegel. */
export function flatHouse(b, [x, y, z = 0], a, wide, deep, high, { wall = STUFF.WALL, upper = 0, awning = 0, windows = 2, door = true, plain = false } = {}) {
  const at = frameAt([x, y, z], a), cut = (k, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at((u * wide * k) / 2, (v * deep * k) / 2, h)), E = plain ? EDGE.NONE : EDGE.ALL;
  if (plain) b.loft([cut(1, -0.15), cut(0.96, high)], { stuff: wall, edge: E }).cap(cut(0.96, high), STUFF.STONE);
  else b.loft([cut(1, -0.15), cut(0.96, high)], { stuff: wall, edge: E }).loft([cut(0.96, high), cut(0.8, high), cut(0.8, high - 0.09)], { stuff: wall, edge: EDGE.NONE }).cap(cut(0.8, high - 0.09), STUFF.STONE);
  if (upper) { const u = wide * 0.2, v = -deep * 0.16, s = frameAt([...at(u, v, high - 0.09)], a), box = (k, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => s((p * wide * upper * k) / 2, (q * deep * upper * k) / 2, h)); b.loft([box(1, 0), box(0.95, high * 0.6)], { stuff: wall, edge: E }).cap(box(0.95, high * 0.6), STUFF.STONE); }
  if (plain) return b;
  if (door) opening(b, at, -wide * 0.16, deep * 0.49, 0, 0.15, Math.min(0.34, high * 0.7), { shape: "bogen" });
  for (let i = 0; i < windows; i++) opening(b, at, wide * (i ? 0.3 : 0.1), deep * 0.485, high * 0.52, 0.08, 0.13, { stuff: STUFF.WINDOW });
  if (awning) b.quad(at(-wide * 0.42, deep * 0.49, high * 0.72), at(wide * 0.42, deep * 0.49, high * 0.72), at(wide * 0.42, deep * 0.49 + awning, high * 0.5), at(-wide * 0.42, deep * 0.49 + awning, high * 0.5), STUFF.ROOF, EDGE.NONE);
  return b;
}

/** Fachwerkhaus auf hohem Steinsockel, der erste Stock ragt etwas vor. */
export function timberHouse(b, [x, y, z = 0], a, wide, deep, high, { base = 0.3, roof = high * 1.0, gable = false, plain = false } = {}) {
  const at = frameAt([x, y, z], a);
  b.box([x, y, z - 0.25], a, wide * 0.94, deep * 0.94, base + 0.25, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
  house(b, [x, y, z + base], a, wide, deep, high, { roof, base: 0, sink: 0.02, gable, door: false, chimney: !plain, windows: plain ? 0 : 2, plain });
  if (plain) return b;
  opening(b, at, 0, deep * 0.47, 0, 0.17, base * 0.95);
  for (const side of [0, 1]) { const f = side ? frameAt([x, y, z], a + Math.PI) : at, v = deep / 2 + 0.015, bar = (u, w, h0, h1) => b.quad(f(u - w, v, h0), f(u + w, v, h0), f(u + w, v, h1), f(u - w, v, h1), STUFF.ROCK, EDGE.NONE); for (const u of [-0.48, -0.16, 0.16, 0.48]) bar(u * wide, 0.018, base, base + high); bar(0, wide * 0.49, base, base + 0.04); bar(0, wide * 0.49, base + high - 0.04, base + high); }
  return b;
}

/** Dattelpalme: schlanker, leicht gebogener Stamm, oben Wedel. */
export function palm(b, [x, y, z = 0], high, rng, { plain = false } = {}) {
  const a = rng() * TAU, bend = high * 0.16, top = [x + Math.cos(a) * bend, y + Math.sin(a) * bend, z + high], at = (t, r) => ring(4, r, z + high * t, { cx: x + Math.cos(a) * bend * t * t, cy: y + Math.sin(a) * bend * t * t });
  b.loft([at(-0.1, 0.05), at(0.5, 0.035), at(1, 0.03)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  const n = plain ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * TAU + rng() * 0.4, l = high * (0.36 + rng() * 0.1), c = Math.cos(t), s = Math.sin(t), w = high * 0.055, p = (d, h, k) => [top[0] + c * d - s * w * k, top[1] + s * d + c * w * k, top[2] + h];
    b.quad(p(0, 0, -0.4), p(0, 0, 0.4), p(l * 0.55, high * 0.09, 1), p(l * 0.55, high * 0.09, -1), STUFF.GREEN, EDGE.NONE).quad(p(l * 0.55, high * 0.09, -1), p(l * 0.55, high * 0.09, 1), p(l, -high * 0.12, 0.15), p(l, -high * 0.12, -0.15), STUFF.GREEN, EDGE.NONE);
  }
  return b;
}

/**
 * Galeere der Korsaren: langer, flacher Rumpf mit Rammsporn und hohem Heck, Riemen, zwei schräge Rahen mit dunklem Tuch. put(u nach vorn,
 * v quer, z über Wasser). ROCK ist Holz, GREEN das Tuch, ROOF der Streifen an der Bordwand. sail: gesetzt, sonst an der Rah zusammengerollt.
 */
export function corsairShip(b, put, long, { sail = true, oars = true, plain = false } = {}) {
  const w = long * 0.075, keel = [[-0.5, 0.5, 0.36], [-0.42, 0.8, 0.22], [-0.2, 1, 0.13], [0.1, 1, 0.12], [0.34, 0.72, 0.14], [0.46, 0.2, 0.2]];
  const rib = ([u, k, h]) => [put(u * long, -w * k, h * long), put(u * long, -w * k * 0.62, -0.16), put(u * long, w * k * 0.62, -0.16), put(u * long, w * k, h * long)];
  for (let i = 0; i + 1 < keel.length; i++) { const p = rib(keel[i]), q = rib(keel[i + 1]); for (const k of [0, 1, 2]) b.quad(p[k], q[k], q[k + 1], p[k + 1], STUFF.ROCK, plain ? EDGE.NONE : EDGE.ENDS); const deck = (r, h) => [[r[0][0], r[0][1], r[0][2] - h], [r[3][0], r[3][1], r[3][2] - h]], [a, c] = deck(p, long * 0.025), [d, e] = deck(q, long * 0.025); b.quad(a, d, e, c, STUFF.WALL, EDGE.NONE); }
  b.beam(put(0.44 * long, 0, 0.02 * long), put(0.62 * long, 0, 0.035 * long), 0.06, 0.06, STUFF.ROOF); // Sporn
  for (const [u, h] of [[-0.12, 0.62], [0.2, 0.52]]) {
    const foot = put(u * long, 0, 0.1 * long), top = put(u * long, 0, h * long), low = put((u + 0.2) * long, 0, h * long * 0.42), peak = put((u - 0.22) * long, 0, h * long * 1.16);
    b.beam(foot, top, 0.05, 0.05, STUFF.ROCK).beam(low, peak, 0.04, 0.04, STUFF.ROCK);
    if (sail) { const belly = put((u - 0.13) * long, w * 1.3, h * long * 0.62), tack = put((u - 0.17) * long, w * 0.5, h * long * 0.3); b.quad(low, belly, peak, peak.map((v, k) => v + (belly[k] - v) * 0.01), STUFF.GREEN, EDGE.NONE).quad(low, tack, belly, belly.map((v, k) => v + (tack[k] - v) * 0.01), STUFF.GREEN, EDGE.NONE).quad(tack, peak, belly, belly.map((v, k) => v + (peak[k] - v) * 0.01), STUFF.GREEN, EDGE.NONE); }
    else b.beam(put((u + 0.15) * long, 0, h * long * 0.5), put((u - 0.17) * long, 0, h * long * 1.02), 0.1, 0.1, STUFF.GREEN);
  }
  if (oars && !plain) for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const u = (-0.3 + i * 0.08) * long; b.quad(put(u, s * w * 0.95, 0.1 * long), put(u + 0.025, s * w * 0.95, 0.1 * long), put(u - 0.07 * long + 0.03, s * w * 2.9, -0.02), put(u - 0.07 * long, s * w * 2.9, -0.02), STUFF.WALL, EDGE.NONE); }
  return b;
}

/** Hebt oder senkt, was seit first gebaut wurde. */
export const lift = (b, first, dz) => { for (let o = first; o < b.data.length; o += STRIDE) b.data[o + 2] += dz; };

/**
 * Hügel als Fächer weicher Flächen um hub: rows sind Reihen [Abstand, Stufe], angles die Winkel, height(x, y, stufe) die Höhe. Gleicher
 * Abstand mit zwei Stufen gibt eine senkrechte Stützmauer (STONE). Die Richtung der Flächen folgt gedämpft (calm) dem Hang.
 */
export function fanHill(b, [hx, hy], rows, angles, height, { calm = 0.35, stuffOf = () => STUFF.GREEN, cliff = STUFF.STONE, plain = false } = {}) {
  const at = ([d, step], a) => { const x = hx + Math.cos(a) * d, y = hy + Math.sin(a) * d; return [x, y, height(x, y, step)]; };
  for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k + 1 < angles.length; k++) {
    const p = at(rows[i], angles[k]), q = at(rows[i], angles[k + 1]), r = at(rows[i + 1], angles[k + 1]), s = at(rows[i + 1], angles[k]), wall = rows[i][0] === rows[i + 1][0];
    if (Math.max(p[2], q[2], r[2], s[2]) <= 0) continue;
    if (wall) { if (p[2] - s[2] > 0.14 || q[2] - r[2] > 0.14) b.quad(s, r, q, p, cliff, plain ? EDGE.NONE : EDGE.ENDS); continue; }
    const first = b.data.length, step = rows[i][1]; b.quad(p, q, r, s, stuffOf((p[0] + r[0]) / 2, (p[1] + r[1]) / 2, step), EDGE.NONE);
    for (let o = first; o < b.data.length; o += STRIDE) {
      const x = b.data[o], y = b.data[o + 1], e = 0.12, gx = ((height(x - e, y, step) - height(x + e, y, step)) / (2 * e)) * calm, gy = ((height(x, y - e, step) - height(x, y + e, step)) / (2 * e)) * calm, l = Math.hypot(gx, gy, 1);
      b.data[o + 3] = gx / l; b.data[o + 4] = gy / l; b.data[o + 5] = 1 / l;
    }
  }
}

/** Wasserrad: Radkranz, Speichen und Schaufeln, die Achse zeigt nach a. */
export function millWheel(b, [x, y, z], a, r, wide, { n = 10, plain = false } = {}) {
  const at = frameAt([x, y, z], a), p = (t, q, v) => at(Math.cos(t) * q, v, Math.sin(t) * q), m = plain ? 6 : n;
  for (let i = 0; i < m; i++) {
    const t = (i / m) * TAU, u = ((i + 1) / m) * TAU;
    for (const v of [-wide / 2, wide / 2]) b.quad(p(t, r * 0.82, v), p(u, r * 0.82, v), p(u, r, v), p(t, r, v), STUFF.ROCK, plain ? EDGE.NONE : EDGE.ENDS);
    b.quad(p(t, r * 0.7, -wide / 2), p(t, r * 0.7, wide / 2), p(t, r * 1.08, wide / 2), p(t, r * 1.08, -wide / 2), STUFF.ROCK, EDGE.NONE);
    if (!plain && i % 2 === 0) b.beam(p(t, 0, wide / 2), p(t, r * 0.9, wide / 2), 0.045, 0.045, STUFF.ROCK);
  }
  b.beam(at(0, -wide * 1.6, 0), at(0, wide * 0.8, 0), 0.09, 0.09, STUFF.ROCK);
  return b;
}
