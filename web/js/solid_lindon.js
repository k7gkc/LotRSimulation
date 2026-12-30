/**
 * Bauteile für Lindon (solid_lindon.js): Ufer als Lineal, Kaimauer mit Bootsgewölben, Hallen mit Steil- oder Tonnendach, runde
 * Halle mit Kuppel, Leuchtturm und Elbenschiff. Genutzt von Forlond, Harlond und Elostirion. Verwandt mit den Grauen Anfurten
 * (solid_greyhavens.js), aber kleiner. Maße in Daten-Pixeln, Land liegt auf 0, der Wasserspiegel auf WATER.
 * STONE sind helle Mauern, WALL ist Pflaster und Kai, ROCK Holz, ROOF Dach, GREEN Laub.
 */

import { EDGE, STRIDE, STUFF, lerp3, ring } from "./solid_kit.js";
import { TAU, frameAt, lengthOf, walkLine } from "./solid_parts.js";
import { smooth } from "./solid_slope.js";
import { archAt } from "./solid_ruinen.js";

export const WATER = -0.5, DEEP = -0.95, QUAY = 0.24;
const FACE = -0.3; // so weit steht die Stirn der Kaimauer vor der Uferlinie der Karte
const { STONE, ROCK: WOOD, ROOF: TILE, WALL: PAVE, GREEN, DARK, WINDOW } = STUFF;

/** Uferlinie [x, y] der Karte. s läuft an ihr entlang, d landeinwärts. land: 1 liegt das Land rechts der Laufrichtung, -1 links. */
export function shoreOf(points, [ox, oy], land) {
  const pts = points.map(([x, y]) => [x - ox, y - oy]), line = Array.from({ length: (pts.length - 1) * 6 + 1 }, (_, i) => smooth(pts, i / 6)), total = lengthOf(line);
  const spot = (s) => walkLine(line, Math.max(0, Math.min(total - 1e-4, s)));
  const normal = (s) => { const [ax, ay] = spot(s - 0.8), [bx, by] = spot(s + 0.8), l = Math.hypot(bx - ax, by - ay) || 1; return [(-(by - ay) / l) * land, ((bx - ax) / l) * land]; };
  return { total, at: (s, d, z = 0) => { const [x, y] = spot(s), [nx, ny] = normal(s); return [x + nx * d, y + ny * d, z]; }, out: (s) => { const [nx, ny] = normal(s); return Math.atan2(-ny, -nx); } };
}

/** Prüft, ob ein Punkt landeinwärts des Ufers liegt. Die Stellen werden einmal gemessen, der Rasen fragt oft. */
export function inlandOf(bank, s0, s1) {
  const marks = []; for (let s = s0; s < s1; s += 0.6) marks.push([...bank.at(s, 0.5), bank.out(s)]);
  return (x, y) => { let best = 99, side = 0; for (const [p, q, , a] of marks) { const d = Math.hypot(x - p, y - q); if (d < best) { best = d; side = (x - p) * Math.cos(a) + (y - q) * Math.sin(a); } } return side < 0; };
}

/** Fläche mit rundem oder spitzem Bogen auf einer Wand. */
export function pane(b, at, u, v, z, wide, high, { spitz = false, stuff = DARK, plain = false } = {}) {
  const w = wide / 2, m = plain ? 4 : 8, pts = [at(u - w, v, z), at(u + w, v, z), ...Array.from({ length: m + 1 }, (_, k) => { const q = w * Math.cos((k / m) * Math.PI); return at(u + q, v, z + archAt(q, wide, high, spitz)); })];
  for (let k = 1; k + 1 < pts.length; k++) b.quad(pts[0], pts[k], pts[k + 1], lerp3(pts[0], pts[k + 1], 0.01), stuff, EDGE.NONE);
  return b;
}

/** Querschnitt [u, z] längs v gezogen, an beiden Enden geschlossen. */
export function prism(b, at, outline, v0, v1, stuff, { edge = EDGE.NONE, ends = stuff } = {}) {
  const cut = (v) => outline.map(([u, z]) => at(u, v, z));
  b.loft([cut(v0), cut(v1)], { stuff, edge });
  if (ends !== null) for (const v of [v0, v1]) { const c = cut(v); for (let i = 1; i + 1 < c.length; i++) b.quad(c[0], c[i], c[i + 1], lerp3(c[0], c[i + 1], 0.01), ends, EDGE.NONE); }
  return b;
}

/** Kai längs des Ufers von s0 bis s1, deep breit. arches: Stellen der Bootsgewölbe. Vorn heller Deckstein, dahinter Platten. */
export function kai(b, bank, s0, s1, { deep = 1.2, arches = [], rng, plain = false } = {}) {
  const n = Math.max(2, Math.round((s1 - s0) / (plain ? 1.5 : 0.55))), q = bank.at, rows = plain ? 1 : Math.max(1, Math.round(deep / 0.55)), wide = typeof deep === "function" ? deep : () => deep;
  for (let i = 0; i < n; i++) {
    const a = s0 + ((s1 - s0) * i) / n, e = s0 + ((s1 - s0) * (i + 1)) / n, lay = (k) => FACE + 0.2, to = (s, t) => lay() + (wide(s) - lay()) * t, count = plain ? 1 : Math.max(1, Math.round((wide(a) - lay()) / 0.55) || rows);
    b.quad(q(a, FACE - 0.1, DEEP), q(e, FACE - 0.1, DEEP), q(e, FACE, QUAY - 0.09), q(a, FACE, QUAY - 0.09), PAVE, EDGE.NONE);
    b.quad(q(a, FACE - 0.05, QUAY - 0.09), q(e, FACE - 0.05, QUAY - 0.09), q(e, FACE - 0.05, QUAY), q(a, FACE - 0.05, QUAY), STONE, plain ? EDGE.NONE : EDGE.ENDS);
    b.quad(q(a, FACE - 0.05, QUAY), q(e, FACE - 0.05, QUAY), q(e, FACE + 0.2, QUAY), q(a, FACE + 0.2, QUAY), STONE, EDGE.NONE);
    for (let k = 0; k < count; k++) {
      const first = b.data.length, t = rng() * TAU, tilt = 0.02 + rng() * 0.06;
      b.quad(q(a, to(a, k / count), QUAY), q(e, to(e, k / count), QUAY), q(e, to(e, (k + 1) / count), QUAY), q(a, to(a, (k + 1) / count), QUAY), PAVE, EDGE.NONE);
      for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = 0.13 + Math.cos(t) * tilt; b.data[o + 4] = Math.sin(t) * tilt; b.data[o + 5] = 1; } // jede Platte liegt anders im Licht
    }
    b.quad(q(a, wide(a) + 0.12, -0.08), q(e, wide(e) + 0.12, -0.08), q(e, wide(e), QUAY), q(a, wide(a), QUAY), PAVE, EDGE.NONE);
  }
  for (const s of [s0, s1]) b.quad(q(s, FACE - 0.1, DEEP), q(s, 0.05, DEEP), q(s, 0.05, QUAY), q(s, FACE, QUAY), PAVE, EDGE.NONE).quad(q(s, 0, -0.08), q(s, wide(s), -0.08), q(s, wide(s), QUAY), q(s, 0, QUAY), PAVE, EDGE.NONE);
  if (!plain) for (const s of arches) { const at = frameAt(q(s, FACE - 0.09), bank.out(s)); pane(b, at, 0, 0.03, -0.75, 0.62, 0.9, {}); }
  return b;
}

/**
 * Halle, der First läuft nach vorn (Richtung a). wide: Breite des Giebels, deep: Länge. roof: Höhe des Dachs, round: Tonnendach statt Steildach.
 * front, side: Zahl der Bögen. gate: Höhe des Tors im Giebel. empty: niemand wohnt hier mehr, kein Licht.
 */
export function hall(b, p, a, wide, deep, high, { roof = high, round = false, side = 4, gate = high * 0.9, gateWide = wide * 0.3, spitz = !round, empty = false, eave = 0.12, plain = false } = {}) {
  const at = frameAt(p, a), W = wide / 2, D = deep / 2, m = plain ? 4 : 10, light = (i) => (!empty && i % 2 === 0 ? WINDOW : DARK), base = 0.12;
  const rise = (k, lift) => (round ? Array.from({ length: m + 1 }, (_, i) => { const t = (i / m) * Math.PI; return [Math.cos(t) * W * k, high + lift + Math.sin(t) * roof]; }) : [[W * k, high + lift - (k - 1) * roof], [W * k * 0.45, high + lift + roof * 0.5], [0, high + lift + roof], [-W * k * 0.45, high + lift + roof * 0.5], [-W * k, high + lift - (k - 1) * roof]]); // das Steildach schwingt leicht ein
  b.box(at(0, 0, -0.3), a, wide + 0.2, deep + 0.2, 0.3 + base, { stuff: PAVE, edge: EDGE.NONE });
  prism(b, at, [[-W, base], [W, base], ...rise(1, 0)], -D, D, STONE, { edge: EDGE.NONE });
  const k = 1 + eave / W, over = rise(k, 0.03), under = rise(k, -0.05).reverse();
  prism(b, at, [...over, ...under], -D - eave * 0.8, D + eave * 0.8, TILE, { edge: plain || round ? EDGE.NONE : EDGE.ALL, ends: null });
  for (const v of [-D - eave * 0.8, D + eave * 0.8]) for (let i = 0; i + 1 < over.length; i++) { const u = under.length - 1 - i; b.quad(at(under[u][0], v, under[u][1]), at(under[u - 1][0], v, under[u - 1][1]), at(over[i + 1][0], v, over[i + 1][1]), at(over[i][0], v, over[i][1]), STONE, EDGE.NONE); } // heller Ortgang
  pane(b, at, 0, D + 0.012, base, gateWide, gate, { spitz, plain });
  if (plain) return b;
  const eye = high + roof * (round ? 0.42 : 0.3), back = frameAt(p, a + Math.PI);
  pane(b, back, 0, D + 0.012, base + high * 0.3, gateWide * 0.6, high * 0.8, { spitz, stuff: light(0) });
  for (const f of [at, back]) pane(b, f, 0, D + 0.014, Math.max(eye, base + (f === at ? gate : 0) + 0.08), Math.min(0.2, wide * 0.14), roof * 0.3, { spitz });
  for (const s of [-1, 1]) pane(b, at, s * (W + gateWide / 2) / 2, D + 0.012, base + high * 0.25, 0.13, high * 0.55, { spitz, stuff: light(s + 1) });
  for (const t of [-1, 1]) { const f = frameAt(p, a + (t * Math.PI) / 2); for (let i = 0; i < side; i++) { const u = (i - (side - 1) / 2) * (deep / side); pane(b, f, u, W + 0.012, base + high * 0.2, Math.min(0.2, (deep / side) * 0.5), high * 0.62, { spitz, stuff: light(i) }); if (i) b.box(f(u - deep / side / 2, W + 0.03, 0), a, 0.06, 0.07, high * 0.9, { stuff: STONE, edge: EDGE.NONE }); } }
  const [x, y, z] = at(0, D + eave * 0.6, high + roof); b.loft([ring(5, 0.045, z, { cx: x, cy: y }), ring(5, 0.05, z + 0.08, { cx: x, cy: y }), ring(5, 0.006, z + 0.34, { cx: x, cy: y })], { stuff: STONE, edge: EDGE.NONE });
  return b;
}

/** Säulengang: n Bögen von u0 bis u1 auf der Linie v. at: Rahmen. roofTo: bis dorthin reicht das Pultdach nach hinten, ohne Angabe steht er offen. */
export function arcade(b, at, u0, u1, v, n, high, { spitz = false, deep = 0.13, roofTo = null, lift = 0.22, plain = false } = {}) {
  const bay = (u1 - u0) / n, open = bay * 0.74, m = plain ? 4 : 8, top = high + 0.12, w = deep / 2;
  for (let i = 0; i < n; i++) {
    const c = u0 + bay * (i + 0.5), cut = Array.from({ length: m + 1 }, (_, k) => { const q = -Math.cos((k / m) * Math.PI) * (open / 2); return [q, archAt(q, open, high, spitz)]; });
    const cols = [[-bay / 2, 0.0], [-open / 2, 0.0], ...cut, [open / 2, 0.0], [bay / 2, 0.0]];
    for (let k = 0; k + 1 < cols.length; k++) {
      const [p, h0] = cols[k], [q, h1] = cols[k + 1];
      if (q - p < 1e-6) { b.quad(at(c + p, v - w, Math.min(h0, h1)), at(c + p, v + w, Math.min(h0, h1)), at(c + p, v + w, Math.max(h0, h1)), at(c + p, v - w, Math.max(h0, h1)), STONE, EDGE.NONE); continue; }
      for (const s of [-w, w]) b.quad(at(c + p, v + s, h0), at(c + q, v + s, h1), at(c + q, v + s, top), at(c + p, v + s, top), STONE, EDGE.NONE);
      if (h0 > 0.01) b.quad(at(c + p, v - w, h0), at(c + q, v - w, h1), at(c + q, v + w, h1), at(c + p, v + w, h0), PAVE, EDGE.NONE);
    }
  }
  for (const u of [u0, u1]) b.quad(at(u, v - w, 0), at(u, v + w, 0), at(u, v + w, top), at(u, v - w, top), STONE, EDGE.NONE);
  b.loft([[u0 - 0.04, v - w - 0.04], [u1 + 0.04, v - w - 0.04], [u1 + 0.04, v + w + 0.04], [u0 - 0.04, v + w + 0.04]].map(([p, q]) => [at(p, q, top), at(p, q, top + 0.06)]).reduce((r, [lo, hi]) => (r[0].push(lo), r[1].push(hi), r), [[], []]), { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ENDS });
  if (roofTo === null) return b.quad(at(u0, v - w, top + 0.06), at(u1, v - w, top + 0.06), at(u1, v + w, top + 0.06), at(u0, v + w, top + 0.06), PAVE, EDGE.NONE);
  return b.quad(at(u0 - 0.04, v + w + 0.08, top + 0.05), at(u1 + 0.04, v + w + 0.08, top + 0.05), at(u1 + 0.04, roofTo, top + lift), at(u0 - 0.04, roofTo, top + lift), TILE, plain ? EDGE.NONE : EDGE.ALL);
}

/** Schlanker weißer Turm mit Laterne oben. Das Licht selbst baut lampOf als eigener Körper. */
export function lantern(b, [x, y, z], r, high, { door = 0, sides = 10, tip = r * 2.4, plain = false } = {}) {
  const n = plain ? 6 : sides, at = (q, h) => ring(n, q, z + h, { cx: x, cy: y }), room = r * 1.9, neck = high - room;
  b.loft([at(r * 1.5, -0.4), at(r * 1.5, 0.14)], { stuff: PAVE, edge: EDGE.NONE }).cap(at(r * 1.5, 0.14), PAVE);
  b.loft([at(r * 1.14, 0.12), at(r * 0.84, neck * 0.4), at(r * 0.7, neck - 0.16), at(r * 1.25, neck), at(r * 1.25, neck + 0.07)], { stuff: STONE, edge: EDGE.NONE }).cap(at(r * 1.25, neck + 0.07), PAVE);
  if (!plain) for (let i = 0; i < 6; i++) { const q = (i / 6) * TAU + 0.3; b.box([x + Math.cos(q) * r * 0.86, y + Math.sin(q) * r * 0.86, z + neck + 0.05], q, r * 0.17, r * 0.17, room - 0.05, { stuff: STONE, edge: EDGE.NONE }); }
  b.loft([at(r * 1.05, high - 0.03), at(r * 1.1, high + 0.04), at(r * 0.72, high + tip * 0.3), at(r * 0.26, high + tip * 0.62), at(0.008, high + tip)], { stuff: TILE, edge: EDGE.NONE });
  if (plain) return b;
  pane(b, frameAt([x, y, z], door), 0, r * 1.13, 0.14, r * 0.85, 0.42, { spitz: true });
  for (const [t, turn] of [[0.34, 0], [0.62, 0], [0.48, Math.PI], [0.74, Math.PI], [0.4, Math.PI / 2], [0.6, -Math.PI / 2]]) pane(b, frameAt([x, y, z], door + turn), 0, r * (t < 0.4 ? 1.14 - 0.75 * t : 0.9 - 0.2 * t) + 0.015, neck * t, r * 0.26, r * 0.85, { spitz: true });
  return b;
}
/** Lampe in der Laterne eines Turms, in einen eigenen Körper mit pale: Sie leuchtet nachts silbern. */
export function lampOf(b, [x, y, z], r, high, plain = false) {
  const at = (k, h) => ring(plain ? 6 : 8, r * k, z + high - r * 1.9 + h * r, { cx: x, cy: y });
  return b.loft([at(0.4, 0.2), at(0.66, 0.5), at(0.66, 1.3), at(0.3, 1.7)], { stuff: STONE, edge: EDGE.NONE }).cap(at(0.3, 1.7), STONE);
}

/** Elbenschiff mit hohem Steven, die Segel am Mast gerafft. a: Fahrtrichtung, bare: Rumpf im Bau, nur Spanten über den Planken. z: Höhe der Wasserlinie. */
export function elfBoat(b, [x, y, z = WATER], a, long, { bare = false, mast = true, plain = false } = {}) {
  const at = frameAt([x, y, z], a), L = long / 2, W = long * 0.13, N = plain ? 6 : 12, us = Array.from({ length: N + 1 }, (_, i) => -1 + (2 * i) / N);
  const half = (u) => W * Math.max(0.04, 1 - Math.abs(u) ** 2.4) ** 0.8, rail = (u) => long * (0.09 + 0.06 * u * u + 0.12 * Math.max(0, u) ** 4), keel = (u) => -long * 0.08 * (1 - Math.abs(u) ** 3), skin = (u, k, w, t) => at(k * half(u) * w, u * L, keel(u) + (rail(u) - keel(u)) * t);
  const P = bare ? [[0.05, 0], [0.62, 0.22], [0.92, 0.58]] : [[0.05, 0], [0.62, 0.22], [0.92, 0.58], [1.02, 1]];
  for (const k of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j + 1 < P.length; j++) b.quad(skin(us[i], k, ...P[j]), skin(us[i + 1], k, ...P[j]), skin(us[i + 1], k, ...P[j + 1]), skin(us[i], k, ...P[j + 1]), STONE, !plain && j === P.length - 2 ? EDGE.ENDS : EDGE.NONE);
  if (bare) for (let i = 1; i < N; i++) for (const k of [-1, 1]) b.beam(skin(us[i], k, 0.9, 0.55), skin(us[i], k, 1.02, 1.05), 0.05, 0.05, WOOD);
  else for (let i = 0; i < N; i++) b.quad(skin(us[i], -1, 0.9, 0.7), skin(us[i + 1], -1, 0.9, 0.7), skin(us[i + 1], 1, 0.9, 0.7), skin(us[i], 1, 0.9, 0.7), WOOD, EDGE.NONE);
  const post = (list) => b.loft(list.map(([u, h, t]) => [[-t, 0], [0, -t], [t, 0], [0, t]].map(([p, q]) => at(q * long, u * L + p * long, h * long))), { stuff: STONE, edge: EDGE.NONE });
  post([[0.86, 0.02, 0.022], [1.02, 0.17, 0.026], [1.1, 0.3, 0.02], [1.1, 0.4, 0.014], [1.03, 0.45, 0.006]]); post([[-0.88, 0.02, 0.02], [-1.02, 0.13, 0.02], [-1.07, 0.22, 0.013], [-1.02, 0.28, 0.006]]);
  if (bare || !mast) return b;
  const top = long * 0.86, pole = (r, h) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([p, q]) => at(q, 0.05 * L + p, h)), yard = top * 0.86;
  b.loft([pole(long * 0.012, 0.02), pole(long * 0.005, top)], { stuff: WOOD, edge: EDGE.NONE });
  b.loft([-1, -0.5, 0, 0.5, 1].map((k) => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([p, q]) => at(k * W * 1.7, 0.05 * L + 0.04 + p * long * 0.018, yard + q * long * (0.016 + 0.01 * (1 - k * k))))), { stuff: PAVE, edge: EDGE.NONE });
  if (!plain) for (const [u, v] of [[0.92, 0], [-0.9, 0], [-0.2, 0.9], [-0.2, -0.9]]) b.beam(at(v * W, u * L, rail(u)), at(0, 0.05 * L, top * 0.96), 0.014, 0.014, WOOD);
  return b;
}

/** Schlanker Nadelbaum, wie er an den Küsten Lindons steht. */
export function fir(b, [x, y, z = 0], high, rng, { plain = false } = {}) {
  const n = plain ? 5 : 7, rot = rng() * TAU, at = (r, h) => ring(n, high * r, z + high * h, { cx: x, cy: y, rot });
  if (!plain) b.loft([at(0.04, -0.1), at(0.03, 0.2)], { stuff: DARK, edge: EDGE.NONE });
  return b.loft([at(0.08, 0.1), at(0.2, 0.17), at(0.14, 0.42), at(0.17, 0.44), at(0.09, 0.7), at(0.11, 0.72), at(0.005, 1)], { stuff: GREEN, edge: EDGE.NONE });
}

/** Rasen, der die Hallen mit der Wiese verbindet: weiche Fläche um Punkte [x, y, Halbmesser], Höhe high, läuft auf 0 aus. mask(x, y): dort liegt keiner. */
export function lawn(b, spots, high, { step = 0.45, mask = () => true, plain = false } = {}) {
  const d = plain ? step * 1.8 : step, ease = (t) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q); };
  const h = (x, y) => high * Math.max(...spots.map(([p, q, r]) => ease((r - Math.hypot(x - p, y - q)) / (r * 0.55)))) - 0.03;
  let lo = [9, 9], hi = [-9, -9];
  for (const [p, q, r] of spots) { lo = [Math.min(lo[0], p - r), Math.min(lo[1], q - r)]; hi = [Math.max(hi[0], p + r), Math.max(hi[1], q + r)]; }
  for (let x = lo[0]; x < hi[0]; x += d) for (let y = lo[1]; y < hi[1]; y += d) {
    const c = [[x, y], [x + d, y], [x + d, y + d], [x, y + d]], z = c.map(([p, q]) => h(p, q));
    if (z.every((v) => v <= -0.025) || !c.every(([p, q]) => mask(p, q))) continue;
    const first = b.data.length;
    b.quad(...c.map((p, i) => [...p, z[i]]), GREEN, EDGE.NONE);
    for (let o = first; o < b.data.length; o += STRIDE) { const [p, q] = [b.data[o], b.data[o + 1]], e = 0.1, sx = (h(p - e, q) - h(p + e, q)) / (2 * e), sy = (h(p, q - e) - h(p, q + e)) / (2 * e), l = Math.hypot(sx, sy, 1); b.data[o + 3] = sx / l; b.data[o + 4] = sy / l; b.data[o + 5] = 1 / l; }
  }
  return b;
}
