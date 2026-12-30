/**
 * Gemeinsame Teile für Übergänge (solid_fords.js): flaches Wasser über Kies, Trittsteine, Wegsteine, Speere, Schilf und alte
 * Bogenbrücken, auch gebrochene. Der Boden einer Furt ist ein eigener Körper mit `lawn`: GREEN ist dort Kies oder Erde und läuft
 * weich in die Karte aus. Land liegt auf 0, der Spiegel des Flusses darunter (bedDepth in water_sites.js). Maße in Daten-Pixeln.
 */

import { EDGE, STRIDE, STUFF, ring } from "./solid_kit.js";
import { TAU, frameAt, mound } from "./solid_parts.js";

/** Punkt und Richtung an der Stelle t (0 bis 1) einer glatten Linie durch line. */
export function along(line, t) {
  const n = line.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, p = (k) => line[Math.max(0, Math.min(n, k))], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
  const mix = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f ** 3);
  const slope = (k) => 0.5 * (c[k] - a[k] + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f), [dx, dy] = [slope(0), slope(1)], l = Math.hypot(dx, dy) || 1;
  return [mix(0), mix(1), dx / l, dy / l];
}

/** Deckel wie b.cap(), nur ein Dreieck je Seite: Der zweite Splitter in der Mitte ist nie zu sehen. */
export function lid(b, rim, stuff) {
  const mid = rim.reduce((m, p) => m.map((v, i) => v + p[i] / rim.length), [0, 0, 0]);
  rim.forEach((p, i) => { const q = rim[(i + 1) % rim.length], from = b.data.length; b.quad(p, q, mid, mid.map((v, k) => v + (p[k] - v) * 0.01), stuff, EDGE.NONE); if (b.data.length > from) b.data.length = from + 3 * STRIDE; });
}

/** Eine Ecke Wasser: Abstand vom Ufer und Gischt sagen dem Shader, wie es aussieht (water_look.js). */
export function wetQuad(b, pts, shore, foam = [0, 0, 0, 0]) {
  let o = b.data.length;
  b.quad(...pts, STUFF.WATER, EDGE.NONE);
  if (b.data.length === o) return;
  for (const k of [0, 1, 2, 0, 2, 3]) { b.data[o + 3] = 0; b.data[o + 4] = 0; b.data[o + 5] = 1; b.data[o + 6] = shore[k]; b.data[o + 7] = foam[k]; o += STRIDE; }
}

/** Flaches Wasser längs einer Linie. half(t): halbe Breite, foamy(t, s): Gischt, s von -1 bis 1 quer dazu. */
export function shallows(b, line, half, { z = 0.05, n = 18, foamy = () => 0 } = {}) {
  const cross = [-1, -0.72, -0.36, 0, 0.36, 0.72, 1], cut = (t) => { const [x, y, dx, dy] = along(line, t), w = half(t); return cross.map((s) => ({ p: [x - dy * s * w, y + dx * s * w, z], shore: 0.02 + (1 - Math.abs(s)) * w, foam: foamy(t, s) })); };
  for (let i = 0, a = cut(0); i < n; i++) { const e = cut((i + 1) / n); for (let k = 0; k + 1 < cross.length; k++) { const q = [a[k], a[k + 1], e[k + 1], e[k]]; wetQuad(b, q.map((v) => v.p), q.map((v) => v.shore), q.map((v) => v.foam)); } a = e; }
}

/** Lauf eines Flusses, der an einer Furt breiter wird. half(t, side): halbe Breite je Seite, side -1 oder 1 wie s in shallows(). */
const edgeAt = (line, half, t, side, more = 0) => { const [x, y, dx, dy] = along(line, t), w = half(t, side) + more; return [x - dy * side * w, y + dx * side * w]; };

/**
 * Flaches Wasser mit ungleichen Ufern. Der Uferabstand, nach dem water_look.js seine Striche legt, hat hier keinen Grat in der Mitte: Er
 * steigt vom einen Ufer rasch, vom anderen langsam, und die tiefste Stelle pendelt. Mit einem Grat wie in shallows() zeichnen die Bögen
 * über flachem Wasser Pfeile. deep: größter Uferabstand, überall gleich, damit die Striche den ganzen Lauf entlangziehen.
 */
export function riffle(b, line, half, { z = 0.05, n = 30, deep = 1.2, swing = 0.5, foamy = () => 0, plain = false } = {}) {
  const cross = plain ? [-1, -0.6, 0, 0.6, 1] : [-1, -0.84, -0.6, -0.3, 0, 0.3, 0.6, 0.84, 1];
  const cut = (t) => {
    const [x, y, dx, dy] = along(line, t), peak = swing * Math.sin(t * 6.5 + 0.8);
    return cross.map((s) => { const w = half(t, s < 0 ? -1 : 1), d = s < peak ? (s + 1) / (peak + 1) : (1 - s) / (1 - peak); return { p: [x - dy * s * w, y + dx * s * w, z], shore: 0.02 + deep * d * (1.25 - 0.25 * d), foam: foamy(t, s) }; });
  };
  for (let i = 0, a = cut(0); i < n; i++) { const e = cut((i + 1) / n); for (let k = 0; k + 1 < cross.length; k++) { const q = [a[k], a[k + 1], e[k + 1], e[k]]; wetQuad(b, q.map((v) => v.p), q.map((v) => v.shore), q.map((v) => v.foam)); } a = e; }
}

/** Alle Flächen ab first schauen nach oben: flacher Boden ohne Schattenkanten. */
const facingUp = (b, first) => { for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = 0; b.data[o + 4] = 0; b.data[o + 5] = 1; } };

/** Kiesufer längs des Laufs auf einer Seite: beginnt unter dem Wasser und läuft nach wide(t) in die Wiese aus. */
export function gravelShore(b, line, half, side, wide, { n = 30, high = 0.052, stuff = STUFF.GREEN } = {}) {
  const first = b.data.length, cut = (t) => { const w = wide(t); return [[-0.1, high], [w * 0.4, high], [w, -0.02]].map(([d, z]) => [...edgeAt(line, half, t, side, d), z]); };
  for (let i = 0, a = cut(0); i < n; i++) { const e = cut((i + 1) / n); for (let k = 0; k < 2; k++) b.quad(a[k], e[k], e[k + 1], a[k + 1], stuff, EDGE.NONE); a = e; }
  facingUp(b, first);
}

/** Kiesbank im flachen Wasser: gestreckt, das eine Ende stumpf, das andere spitz, ringsum ein nasser dunkler Saum. z: Wasserspiegel. */
export function gravelBar(b, [x, y], long, wide, turn, rng, { z = 0.05, n = 22, high = 0.05, plain = false } = {}) {
  const m = plain ? Math.ceil(n / 2) : n, c = Math.cos(turn), s = Math.sin(turn), p = rng() * 6, q = rng() * 6, first = b.data.length;
  const at = (k, h) => Array.from({ length: m }, (_, i) => { const a = (i / m) * TAU, wob = 0.9 + 0.1 * Math.sin(a * 3 + p) + 0.07 * Math.sin(a * 7 + q), u = Math.cos(a) * (long * wob - (1 - k) * 0.3), v = Math.sin(a) * (wide * wob * (1 - 0.35 * Math.cos(a)) - (1 - k) * 0.3) + 0.12 * wide * Math.sin(u * 2.2 + q); return [x + c * u - s * v, y + s * u + c * v, z + h]; });
  b.loft([at(1, 0.004), at(0.72, high * 0.6)], { stuff: STUFF.WALL, edge: EDGE.NONE }).loft([at(0.72, high * 0.6), at(0.3, high)], { stuff: STUFF.GREEN, edge: EDGE.NONE }); lid(b, at(0.3, high), STUFF.GREEN);
  facingUp(b, first);
}

/** Busch aus mehreren ungleichen Kuppen. tall: Höhe zu Breite, lobes: Zahl der Kuppen, stuff: Ton. */
export function thicket(b, [x, y, z = 0], r, rng, { tall = 1, lobes = 3, stuff = STUFF.ROOF, turn = rng() * TAU, plain = false } = {}) {
  const c = Math.cos(turn), s = Math.sin(turn), m = plain ? 5 : 7;
  for (let i = 0; i < (plain ? Math.min(2, lobes) : lobes); i++) {
    const u = (i - (lobes - 1) / 2) * r * 0.85 + (rng() - 0.5) * r * 0.4, v = (rng() - 0.5) * r * 0.7, k = r * (0.55 + rng() * 0.45), h = k * tall * (0.9 + rng() * 0.6), px = x + c * u - s * v, py = y + s * u + c * v, rot = rng() * TAU, bump = Array.from({ length: m }, () => 0.72 + rng() * 0.5), ox = (rng() - 0.5) * k * 0.5, oy = (rng() - 0.5) * k * 0.5;
    const at = (w, f) => Array.from({ length: m }, (_, j) => { const a = rot + (j / m) * TAU; return [px + ox * f + Math.cos(a) * k * w * bump[j], py + oy * f + Math.sin(a) * k * w * bump[(j + (f > 0.6 ? 2 : 0)) % m], z + h * f * (0.9 + 0.2 * bump[(j + 1) % m])]; });
    b.loft(plain ? [at(0.9, -0.05), at(0.9, 0.5), at(0.1, 1)] : [at(0.75, -0.05), at(1, 0.4), at(0.68, 0.82), at(0.08, 1.02)], { stuff, edge: EDGE.NONE });
  }
}

/** Fläche, die ringsum weich ausläuft: Umriss outline(a) = Halbmesser im Winkel a. Mit lawn um 0.14 geht sie in den Boden über. */
export function spill(b, [cx, cy], outline, { high = 0.16, n = 26, stuff = STUFF.GREEN, sink = 0.02 } = {}) {
  const first = b.data.length, at = (k, z) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, r = outline(a) * k; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; });
  b.loft([at(1, -sink), at(0.86, high * 0.45), at(0.66, high)], { stuff, edge: EDGE.NONE }); lid(b, at(0.66, high), stuff);
  for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = 0; b.data[o + 4] = 0; b.data[o + 5] = 1; }
}

/** Trittstein: flache Platte mit unregelmäßigem Rand, reicht bis unter das Wasser. */
export function stepStone(b, [x, y], r, z, rng, { stuff = STUFF.STONE, long = 1.35, turn = 0, plain = false } = {}) {
  const n = plain ? 5 : 8, bump = Array.from({ length: n }, () => 0.84 + rng() * 0.3), c = Math.cos(turn), s = Math.sin(turn), tip = (rng() - 0.5) * 0.05;
  const at = (k, h) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, u = Math.cos(a) * r * long * k * bump[i], v = Math.sin(a) * r * k * bump[i]; return [x + c * u - s * v, y + s * u + c * v, h + (h > 0 ? tip * Math.cos(a) : 0)]; });
  b.loft([at(1.04, -0.5), at(1, z)], { stuff, edge: plain ? EDGE.NONE : EDGE.ENDS }); lid(b, at(1, z), stuff);
}

/** Aufrechter Stein: Wegstein, Grenzstein, Pfeilerrest. lean: Neigung nach a. */
export function standingStone(b, [x, y, z = 0], a, wide, high, { deep = wide * 0.6, lean = 0, tip = 0.7, stuff = STUFF.STONE, plain = false } = {}) {
  const at = frameAt([x, y, z], a), cut = (k, h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => at((u * wide * k) / 2, (v * deep * k) / 2 + lean * h, h));
  b.loft([cut(1, -0.3), cut(0.94, high * 0.82), cut(tip, high)], { stuff, edge: plain ? EDGE.NONE : EDGE.ALL }).cap(cut(tip, high), stuff);
}

/** Speer, im Boden steckend, nach a geneigt. */
export function spear(b, [x, y, z = 0], high, a, lean, { flag = 0, wood = STUFF.ROCK, iron = STUFF.STONE, cloth = STUFF.ROOF, plain = false } = {}) {
  const at = (h) => [x + Math.cos(a) * lean * h, y + Math.sin(a) * lean * h, z + h], pole = (r, h) => { const [cx, cy, cz] = at(h); return ring(4, r, cz, { cx, cy }); };
  b.loft([pole(0.028, -0.1), pole(0.022, high)], { stuff: wood, edge: EDGE.NONE }).loft(plain ? [pole(0.045, high), pole(0.004, high + 0.26)] : [pole(0.02, high), pole(0.05, high + 0.08), pole(0.004, high + 0.26)], { stuff: iron, edge: EDGE.NONE });
  if (flag) { const p = at(high * 0.94), q = at(high * 0.94 - flag * 0.6), out = [Math.cos(0.5) * flag, Math.sin(0.5) * flag]; b.quad(q, [q[0] + out[0] * 0.8, q[1] + out[1] * 0.8, q[2] + 0.05], [p[0] + out[0], p[1] + out[1], p[2] - 0.06], p, cloth, EDGE.NONE); }
}

/** Schilf: ein Büschel schmaler Halme. */
export function reeds(b, [x, y, z = 0], high, rng, { n = 5, stuff = STUFF.ROCK } = {}) {
  for (let i = 0; i < n; i++) {
    const a = rng() * TAU, d = rng() * high * 0.35, [px, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d], h = high * (0.65 + rng() * 0.5), t = rng() * TAU, w = 0.028, [ox, oy] = [Math.cos(t) * w, Math.sin(t) * w], l = high * 0.22;
    b.quad([px - ox, py - oy, z - 0.05], [px + ox, py + oy, z - 0.05], [px + Math.cos(a) * l + ox * 0.2, py + Math.sin(a) * l + oy * 0.2, z + h], [px + Math.cos(a) * l, py + Math.sin(a) * l, z + h], stuff, EDGE.NONE);
  }
}

/** Grabhügel: rund und grün, mit deutlicher Schulter. Gibt seine Höhe an (x, y) zurück. */
export const barrow = (b, p, r, h, opts) => mound(b, p, r, r * 0.92, h, opts);

/**
 * Alte Bogenbrücke auf der Achse von a nach e. deck(s): Höhe der Fahrbahn an der Strecke s, arches: [von, bis] je Öffnung, low: so tief
 * reichen die Pfeiler, breaks: [von, bis] ohne Brücke. rail: Höhe der Brüstung, ragged: so weit fehlt sie an den Bruchkanten.
 */
export function oldBridge(b, a, e, { wide = 1.2, deck, arches = [], breaks = [], low = -0.95, spring = -0.3, rail = 0.16, ragged = 0.5, stuff = STUFF.STONE, road = STUFF.WALL, slab = 0.13, cutwater = 0.3, plain = false } = {}) {
  const dx = e[0] - a[0], dy = e[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, w = wide / 2, at = (s, v, z) => [a[0] + ux * s - uy * v, a[1] + uy * s + ux * v, z];
  const seg = plain ? 5 : 10, under = (s) => { const q = arches.find(([p, r]) => s >= p && s <= r); if (!q) return low; const t = (2 * (s - q[0])) / (q[1] - q[0]) - 1, crown = deck((q[0] + q[1]) / 2) - slab - spring; return spring + crown * Math.sqrt(Math.max(0, 1 - t * t)); };
  const stops = new Set([0, l]);
  for (let s = 0.5; s < l; s += plain ? 1.6 : 0.8) stops.add(s);
  for (const [p, r] of arches) for (let i = 0; i <= seg; i++) { const t = 0.5 - 0.5 * Math.cos((i / seg) * Math.PI); stops.add(p + (r - p) * t); }
  for (const p of breaks.flat()) stops.add(p);
  const list = [...stops].filter((s) => s >= 0 && s <= l).sort((p, q) => p - q), gone = (s) => breaks.some(([p, r]) => s > p && s < r), edgeOf = (s) => Math.min(9, ...breaks.flat().map((p) => Math.abs(p - s)));
  for (let i = 1; i < list.length; i++) {
    const s0 = list[i - 1], s1 = list[i], mid = (s0 + s1) / 2;
    if (s1 - s0 < 1e-4 || gone(mid)) continue;
    const open = arches.some(([p, r]) => mid > p && mid < r), z0 = open ? under(s0) : low, z1 = open ? under(s1) : low, [d0, d1] = [deck(s0), deck(s1)];
    for (const v of [-w, w]) b.quad(at(s0, v, z0), at(s1, v, z1), at(s1, v, d1), at(s0, v, d0), stuff, EDGE.NONE);
    if (open) b.quad(at(s0, -w, z0), at(s0, w, z0), at(s1, w, z1), at(s1, -w, z1), STUFF.DARK, EDGE.NONE);
    b.quad(at(s0, -w, d0), at(s0, w, d0), at(s1, w, d1), at(s1, -w, d1), road, EDGE.NONE);
    for (const s of [s0, s1]) if (breaks.flat().some((p) => Math.abs(p - s) < 1e-4) || s === 0 || s === l) b.quad(at(s, -w, open ? under(s) : low), at(s, w, open ? under(s) : low), at(s, w, deck(s)), at(s, -w, deck(s)), stuff, EDGE.ENDS);
    for (const v of [-1, 1]) {
      const h0 = rail * Math.min(1, edgeOf(s0) / ragged), h1 = rail * Math.min(1, edgeOf(s1) / ragged), o = v * w, q = v * (w - 0.12);
      if (h0 + h1 < 0.03) continue;
      b.quad(at(s0, o, d0), at(s1, o, d1), at(s1, o, d1 + h1), at(s0, o, d0 + h0), stuff, EDGE.NONE).quad(at(s0, q, d0), at(s1, q, d1), at(s1, q, d1 + h1), at(s0, q, d0 + h0), stuff, EDGE.NONE).quad(at(s0, o, d0 + h0), at(s1, o, d1 + h1), at(s1, q, d1 + h1), at(s0, q, d0 + h0), stuff, plain ? EDGE.NONE : EDGE.ENDS);
    }
  }
  if (cutwater) for (let i = 0; i + 1 < arches.length; i++) { // Strompfeiler mit spitzer Nase
    const [s0, s1] = [arches[i][1], arches[i + 1][0]], m = (s0 + s1) / 2, top = spring + (deck(m) - spring) * 0.62;
    if (gone(m)) continue;
    for (const v of [-1, 1]) { const cut = (k, z) => [at(s0, v * w * 0.98, z), at(m, v * (w + cutwater * k), z), at(s1, v * w * 0.98, z)]; b.loft([cut(1.05, low), cut(1, top), cut(0.1, top + 0.2)], { stuff, edge: plain ? EDGE.NONE : EDGE.SIDES }); }
  }
  return at;
}

/** Alter Erdwall längs einer Linie, grün überwachsen, an beiden Enden auslaufend. dip(t): Anteil der Höhe an der Stelle t. */
export function rampart(b, line, { high = 0.55, wide = 1.3, n = 14, dip = () => 1, stuff = STUFF.GREEN, plain = false } = {}) {
  const m = plain ? Math.ceil(n / 2) : n, rows = plain ? [-1, -0.4, 0.4, 1] : [-1, -0.66, -0.34, -0.12, 0.12, 0.34, 0.66, 1], first = b.data.length, tall = (t) => high * Math.min(1, Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 2.2) * dip(t), shape = (s) => (1 - s * s) ** 1.3;
  const cut = (t) => { const [x, y, dx, dy] = along(line, t); return rows.map((s) => ({ p: [x - dy * s * wide * 0.5, y + dx * s * wide * 0.5, Math.abs(s) === 1 ? -0.03 : tall(t) * shape(s)], n: [-dy, dx, s, tall(t)] })); };
  for (let i = 0, a = cut(0); i < m; i++) {
    const e = cut((i + 1) / m);
    for (let k = 0; k + 1 < rows.length; k++) {
      const q = [a[k], a[k + 1], e[k + 1], e[k]]; let o = b.data.length;
      b.quad(...q.map((v) => v.p), stuff, EDGE.NONE);
      if (b.data.length > o) for (const j of [0, 1, 2, 0, 2, 3]) { const [nx, ny, s, h] = q[j].n, g = (5.2 * h * s * Math.max(0, 1 - s * s) ** 0.3) / wide, l = Math.hypot(g, 1); b.data[o + 3] = (nx * g) / l; b.data[o + 4] = (ny * g) / l; b.data[o + 5] = 1 / l; o += STRIDE; }
    }
    a = e;
  }
  return first;
}

/**
 * Steiles Ufer längs einer Linie auf einer Seite (side: -1 oder 1): unten Fels, oben Gras, das nach außen ins Land ausläuft. inner(t): Abstand
 * des Fußes von der Linie, high(t): Höhe, out(t): Breite bis zum Auslauf. Mit high = 0 bleibt eine Lücke, etwa für die Straße.
 */
export function steepBank(b, line, side, { n = 26, inner, high, out, rng, rock = STUFF.ROCK, grass = STUFF.GREEN, plain = false }) {
  const m = plain ? Math.ceil(n / 2) : n, cut = (t) => {
    const [x, y, dx, dy] = along(line, t), h = high(t), q = inner(t), w = out(t), j = () => (h > 0.06 ? (rng() - 0.5) * 0.16 : 0), at = (d, z) => [x - dy * side * d, y + dx * side * d, z];
    const face = [at(q, -0.45), at(q + 0.05 + j(), h * 0.42), at(q + 0.24 + j(), h * 0.5), at(q + 0.34 + j(), h * 0.92), at(q + 0.52, h)], back = [0.3, 0.6, 0.85].map((k) => at(q + 0.52 + (w - 0.52) * k, h * (1 - k) ** 1.25)), foot = at(q + w, -0.03);
    return { p: [...face, ...back, foot], dir: [-dy * side, dx * side], h, w };
  };
  for (let i = 0, a = cut(0); i < m; i++) {
    const e = cut((i + 1) / m);
    if (a.h > 0.02 || e.h > 0.02) for (let k = 0; k + 1 < a.p.length; k++) {
      const top = k >= 4; let o = b.data.length, corner = 0;
      b.quad(a.p[k], e.p[k], e.p[k + 1], a.p[k + 1], top ? grass : rock, EDGE.NONE);
      for (; o < b.data.length; o += STRIDE) {
        if (top) { const v = [a, e, e, a, e, a][corner++ % 6], g = (0.08 * v.h) / Math.max(0.6, v.w), l = Math.hypot(g, 1); b.data[o + 3] = (v.dir[0] * g) / l; b.data[o + 4] = (v.dir[1] * g) / l; b.data[o + 5] = 1 / l; }
        else if (-b.data[o + 3] * a.dir[0] - b.data[o + 4] * a.dir[1] + b.data[o + 5] * 0.8 < 0) for (const c of [3, 4, 5]) b.data[o + c] *= -1; // zum Fluss und nach oben gekehrt
      }
    }
    a = e;
  }
}

/** Kiefer: kahler Stamm, darüber Schirme aus Zweigen. */
export function pine(b, [x, y, z = 0], high, rng, { needles = STUFF.GREEN, sides = 6, plain = false } = {}) {
  const trunk = (r, h) => ring(4, r, z + h, { cx: x, cy: y }), n = plain ? 2 : 4;
  b.loft([trunk(high * 0.04, -0.2), trunk(high * 0.015, high * 0.9)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  for (let k = 0; k < n; k++) {
    const t = k / n, low = high * (0.26 + 0.66 * t), r = high * 0.21 * (1 - t * 0.7) * (0.9 + rng() * 0.2), rot = rng() * 6, tall = high * (plain ? 0.44 : 0.29), skirt = ring(sides, 1, z + low, { rot }).map(([a, c, q]) => { const w = r * (0.8 + rng() * 0.4); return [x + a * w, y + c * w, q - rng() * high * 0.03]; });
    b.loft([skirt, ring(sides, r * 0.42, z + low + tall * 0.5, { cx: x, cy: y, rot }), ring(sides, 0.012, z + Math.min(high, low + tall), { cx: x, cy: y, rot })], { stuff: needles, edge: EDGE.NONE });
  }
}
