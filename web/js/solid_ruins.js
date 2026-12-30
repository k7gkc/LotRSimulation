/**
 * Osgiliath als Körper (solid_ruins.js): die zerstörte Hauptstadt zu beiden Seiten des Anduin, die große Brücke in der Mitte
 * gebrochen, am Westufer die Kuppel der Sterne. Kein Haus hat noch ein Dach, durch Türen und Fenster sieht man hindurch.
 * Maße in Daten-Pixeln um den Ort aus solid_sites.js, die Kais folgen der Uferlinie der Karte.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { quay, rock, shrub, walkLine } from "./solid_harbour.js";
import { SITES } from "./solid_sites.js";

const TAU = Math.PI * 2, { at: AT } = SITES.Osgiliath;
const here = (list) => list.map(([x, y]) => [x - AT[0], y - AT[1]]);
const WEST = here([[4131.1, 1865.4], [4131.3, 1868], [4131.8, 1871], [4132.1, 1874], [4132.1, 1880], [4132.1, 1883], [4131.8, 1886], [4130.9, 1888.6]]);
const EAST = here([[4136.3, 1868], [4137.2, 1871], [4137.8, 1874], [4137.9, 1877], [4137.9, 1883], [4137.1, 1886], [4136.3, 1888.8]]);
const ROADS = [here([[4122, 1883], [4124, 1881], [4126, 1880], [4129, 1880], [4132, 1879], [4138, 1879], [4143, 1878], [4145, 1877], [4148, 1875], [4152, 1872]]), here([[4121, 1862], [4123, 1870], [4123, 1878], [4121, 1884]])];
const BROOK = here([[4137.4, 1877], [4141.6, 1874], [4149.4, 1871]]);
const BRIDGE = 1.4, DECK = 0.95; // Achse der Brücke südlich der Mitte, Höhe der Fahrbahn am Ufer

const toLine = (line, x, y) => Math.min(...line.slice(1).map(([bx, by], i) => {
  const [ax, ay] = line[i], [dx, dy] = [bx - ax, by - ay], t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - dx * t, y - ay - dy * t);
}));

/**
 * Mauer von a nach b, oben abgebrochen. tops: Höhe an jeder Teilung. holes: Teilung -> [von, bis], dort ist die Mauer offen.
 */
export function brokenWall(b, a, e, tops, thick, { z = 0, holes = {}, stuff = STUFF.STONE } = {}) {
  const [dx, dy] = [e[0] - a[0], e[1] - a[1]], l = Math.hypot(dx, dy) || 1, [nx, ny] = [(-dy / l) * thick / 2, (dx / l) * thick / 2], n = tops.length - 1;
  const at = (i, side, h) => [a[0] + (dx * i) / n + nx * side, a[1] + (dy * i) / n + ny * side, z + h];
  const piece = (i, l0, l1, h0, h1) => {
    if (h0 - l0 < 0.02 && h1 - l1 < 0.02) return;
    for (const s of [-1, 1]) b.quad(at(i, s, l0), at(i + 1, s, l1), at(i + 1, s, h1), at(i, s, h0), stuff, EDGE.ENDS);
    b.quad(at(i, -1, h0), at(i + 1, -1, h1), at(i + 1, 1, h1), at(i, 1, h0), stuff, EDGE.NONE);
    b.quad(at(i, -1, l0), at(i, 1, l0), at(i, 1, h0), at(i, -1, h0), stuff, EDGE.NONE).quad(at(i + 1, -1, l1), at(i + 1, 1, l1), at(i + 1, 1, h1), at(i + 1, -1, h1), stuff, EDGE.NONE);
    if (l0 > 0) b.quad(at(i, -1, l0), at(i + 1, -1, l1), at(i + 1, 1, l1), at(i, 1, l0), stuff, EDGE.NONE);
  };
  for (let i = 0; i < n; i++) {
    const [h0, h1] = [tops[i], tops[i + 1]], hole = holes[i];
    if (!hole) { piece(i, 0, 0, h0, h1); continue; }
    if (hole[0] > 0) piece(i, 0, 0, Math.min(h0, hole[0]), Math.min(h1, hole[0]));
    if (Math.min(h0, h1) > hole[1] + 0.05) piece(i, hole[1], hole[1], h0, h1);
  }
  return b;
}

/** Rundturm, hohl und schräg abgebrochen. low, high: niedrigste und höchste Stelle der Bruchkante. */
function brokenTower(b, [cx, cy], r, low, high, turn, { stuff = STUFF.STONE, n = 16, rng } = {}) {
  const jag = Array.from({ length: n }, (_, i) => low + (high - low) * (0.5 + 0.5 * Math.cos((i / n) * TAU - turn)) + (rng() - 0.5) * (high - low) * 0.28);
  const at = (q, z) => ring(n, q, z, { cx, cy }), edge = (q) => ring(n, q, 0, { cx, cy }).map(([x, y], i) => [x, y, jag[i]]), half = at(r, 0).map(([x, y], i) => [x, y, Math.min(low * 0.6, jag[i])]);
  b.loft([at(r * 1.12, 0), at(r * 1.02, 0.18)], { stuff, edge: EDGE.ENDS }).loft([at(r * 1.02, 0.18), half, edge(r * 0.96)], { stuff, edge: EDGE.NONE });
  b.loft([edge(r * 0.96), edge(r * 0.72)], { stuff, edge: EDGE.ENDS }).loft([edge(r * 0.72), at(r * 0.72, low * 0.3)], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(at(r * 0.72, low * 0.3), STUFF.DARK);
  for (let k = 0; k < 3; k++) { const a = turn + (k - 1) * 0.75, z = low * 0.55 + k * 0.12, t = r * 0.1; b.quad(...[[-t, 0], [t, 0], [t, 0.3], [-t, 0.3]].map(([v, h]) => [cx + Math.cos(a) * r * 1.04 - Math.sin(a) * v, cy + Math.sin(a) * r * 1.04 + Math.cos(a) * v, z + h]), STUFF.DARK, EDGE.NONE); }
}

/** Ein ausgebranntes Haus: vier Mauern, eine Ecke steht am höchsten, Tür und Fenster offen. */
function shell(b, [cx, cy], angle, w, d, high, rng, plain) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)], at = (u, v) => [cx + c * u - s * v, cy + s * u + c * v], corner = [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)];
  const best = Math.floor(rng() * 4), tall = [0, 1, 2, 3].map((i) => high * [1, 0.62, 0.3, 0.58][(i - best + 4) % 4] * (0.85 + rng() * 0.3)), n = plain ? 3 : 5;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, tops = Array.from({ length: n + 1 }, (_, k) => { const t = k / n, mid = k && k < n ? (rng() - 0.55) * high * 0.3 : 0; return Math.max(0.08, tall[i] + (tall[j] - tall[i]) * t + mid); });
    const holes = plain ? {} : { [1 + Math.floor(rng() * 3)]: rng() < 0.4 ? [0, 0.42] : [0.26, 0.56] };
    brokenWall(b, corner[i], corner[j], tops, 0.13, { holes, stuff: STUFF.STONE });
  }
  b.quad(...corner.map(([x, y]) => [x, y, 0.03]), STUFF.WALL, EDGE.NONE);
  for (let k = 0; k < (plain ? 1 : 4); k++) rock(b, at((rng() - 0.5) * w * 0.8, (rng() - 0.5) * d * 0.8), 0.07 + rng() * 0.12, rng);
}

/** Säulengang: Stümpfe und ganze Säulen, dazwischen noch einzelne Bogen. */
function arcade(b, a, e, n, high, rng) {
  const at = (i) => [a[0] + ((e[0] - a[0]) * i) / n, a[1] + ((e[1] - a[1]) * i) / n], full = Array.from({ length: n + 1 }, () => rng() < 0.62);
  for (let i = 0; i <= n; i++) {
    const [cx, cy] = at(i), h = full[i] ? high : high * (0.2 + rng() * 0.5), pole = (r, z) => ring(8, r, z, { cx, cy });
    b.loft([pole(0.15, 0), pole(0.15, 0.07), pole(0.1, 0.09), pole(0.085, h)], { edge: EDGE.NONE }).cap(pole(0.085, h));
    if (full[i]) b.loft([pole(0.09, h - 0.07), pole(0.15, h), pole(0.15, h + 0.05)], { edge: EDGE.NONE }).cap(pole(0.15, h + 0.05));
    if (i < n && full[i] && full[i + 1]) { // Bogen aus vier Stücken
      const f = at(i + 1), q = (t, z) => [cx + (f[0] - cx) * t, cy + (f[1] - cy) * t, h + z];
      [[0, 0], [0.2, 0.17], [0.5, 0.25], [0.8, 0.17], [1, 0]].forEach(([t, z], k, l) => k && b.beam(q(l[k - 1][0], l[k - 1][1] + 0.02), q(t, z + 0.02), 0.13, 0.12, STUFF.STONE));
    }
  }
}

/** Kuppel der Sterne: Säulenkranz, Tambour, die Schale nach Osten aufgerissen, zwei Rippen ragen ins Leere. */
function dome(b, [cx, cy], rng, plain) {
  const N = 24, at = (r, z) => ring(N, r, z, { cx, cy }), R = 1.75, base = 1.15, hurt = 1.05, off = (i) => Math.abs(Math.atan2(Math.sin((i / N) * TAU - hurt), Math.cos((i / N) * TAU - hurt)));
  b.loft([at(2.35, 0), at(2.35, 0.1), at(2.15, 0.1), at(2.15, 0.2)], { edge: EDGE.ENDS }).cap(at(2.15, 0.2), STUFF.WALL);
  const p = (i, r, z) => [cx + Math.cos((i / N) * TAU) * r, cy + Math.sin((i / N) * TAU) * r, z];
  for (let i = 0; i < N; i++) { // Tambour, jede zweite Fläche ein Bogenfenster
    const gone = off(i + 0.5) < 0.5, h = gone ? 0.35 + rng() * 0.35 : base;
    brokenWall(b, p(i, R, 0), p(i + 1, R, 0), [h, gone ? h * 0.8 : h], 0.14, { z: 0.2, holes: i % 2 || gone ? {} : { 0: [0.12, 0.8] } });
  }
  for (let i = 0; i < 12; i++) { // Säulen davor
    const [x, y] = p(i * 2 + 0.5, 2.02, 0), h = off(i * 2 + 0.5) < 0.6 ? 0.3 + rng() * 0.4 : base - 0.08, pole = (r, z) => ring(8, r, z + 0.2, { cx: x, cy: y });
    b.loft([pole(0.09, 0), pole(0.075, h)], { edge: EDGE.NONE }).cap(pole(0.075, h));
  }
  for (let i = 0; i < N; i++) if (off(i + 0.5) > 0.72) for (const [r0, z0, r1, z1] of [[1.72, base + 0.12, 2.16, base + 0.12], [2.16, base + 0.12, 2.16, base + 0.26], [2.16, base + 0.26, 1.7, base + 0.26]]) b.quad(p(i, r0, z0), p(i + 1, r0, z0), p(i + 1, r1, z1), p(i, r1, z1), STUFF.STONE, EDGE.ENDS);
  const M = 8, arc = (k, thin = 0) => { const a = (k / M) * (Math.PI / 2) * 0.97; return [(R - 0.02 - thin) * Math.cos(a), base + 0.24 + (1.75 - thin) * Math.sin(a)]; };
  for (let k = 0; k < M; k++) for (let i = 0; i < N; i++) {
    if (off(i + 0.5) < 1.15 - k * 0.07 + Math.sin(i * 0.9 + k * 1.1) * 0.2) continue; // der Riss
    for (const thin of [0, 0.1]) { const [r0, z0] = arc(k, thin), [r1, z1] = arc(k + 1, thin); b.quad(p(i, r0, z0), p(i + 1, r0, z0), p(i + 1, r1, z1), p(i, r1, z1), thin ? STUFF.WALL : STUFF.ROOF, thin || plain ? EDGE.NONE : i % 3 ? EDGE.NONE : EDGE.SIDES); }
  }
  for (const [i, upto] of [[1, 6], [4, 4], [7, 7]]) for (let k = 0; k < upto; k++) { const [r0, z0] = arc(k), [r1, z1] = arc(k + 1); b.beam(p(i, r0, z0 - 0.05), p(i, r1, z1 - 0.05), 0.11, 0.1, STUFF.STONE); }
  for (let k = 0; k < (plain ? 5 : 16); k++) { const a = hurt + (rng() - 0.5) * 1.7, r = 0.5 + rng() * 2.5; rock(b, [cx + Math.cos(a) * r, cy + Math.sin(a) * r, r < 2 ? 0.2 : 0], 0.09 + rng() * 0.18, rng); }
}

/** Die Brücke von einem Ufer her: s = -1 von Westen, 1 von Osten. Bogen auf Pfeilern, am Bruch hängt der letzte in der Luft. */
function halfBridge(b, s, from, to, rng, plain) {
  const W = 0.86, S = 8;
  const at = (d, side, z) => [s * (from + (to - from) * d), BRIDGE + side * W, z], top = (d) => DECK + 0.6 * Math.sin(Math.min(1, d) * Math.PI / 2);
  const low = (d) => { const t = (d * 2) % 1; return d >= 1 ? top(1) - 0.2 : Math.max(0.02, top(d) - 0.17 - (top(d) - 0.12) * Math.pow(Math.abs(t * 2 - 1), 2.6)); };
  const ragged = (side) => 1 + (side < 0 ? 0.05 : -0.09);
  for (let i = 0; i < S * 2; i++) {
    const [d0, d1] = [i / (S * 2), (i + 1) / (S * 2)], last = i === S * 2 - 1, e = (side) => (last ? d1 * ragged(side) : d1);
    const l0 = low(d0 + 1e-4), l1 = last ? top(1) - 0.24 : low(d1 - 1e-4);
    for (const side of [-1, 1]) {
      b.quad(at(d0, side, l0), at(e(side), side, l1), at(e(side), side, top(d1)), at(d0, side, top(d0)), STUFF.STONE, EDGE.NONE);
      b.quad(at(d0, side, top(d0)), at(e(side), side, top(d1)), at(e(side), side * 1.09, top(d1)), at(d0, side * 1.09, top(d0)), STUFF.STONE, EDGE.SIDES);
    }
    b.quad(at(d0, -1, top(d0)), at(e(-1), -1, top(d1)), at(e(1), 1, top(d1)), at(d0, 1, top(d0)), STUFF.WALL, last ? EDGE.SIDES : EDGE.NONE);
    b.quad(at(d0, -1, l0), at(e(-1), -1, l1), at(e(1), 1, l1), at(d0, 1, l0), STUFF.DARK, EDGE.NONE);
    if (last) b.quad(at(e(-1), -1, l1), at(e(1), 1, l1), at(e(1), 1, top(d1)), at(e(-1), -1, top(d1)), STUFF.WALL, EDGE.NONE);
    for (const side of [-1, 1]) if (rng() < 0.72 && !(last && side > 0)) { const h = 0.12 + rng() * 0.1; brokenWall(b, at(d0, side * 0.95, 0), at(d1, side * 0.95, 0), [top(d0) + h, top(d1) + h * (0.6 + rng() * 0.5)], 0.09, { stuff: STUFF.STONE }); }
  }
  for (const d of [0.5]) { // Pfeiler mit Eisbrecher gegen den Strom
    const [px] = at(d, 0, 0), q = (k, z) => [[-0.2, -W - 0.1], [0, -W - 0.42], [0.2, -W - 0.1], [0.2, W + 0.1], [0, W + 0.3], [-0.2, W + 0.1]].map(([x, y]) => [px + x * k, BRIDGE + y * k, z]);
    b.loft([q(1.15, 0), q(1, 0.12), q(1, top(d) - 0.3)], { stuff: STUFF.STONE, edge: EDGE.SIDES }).cap(q(1, top(d) - 0.3));
  }
  // Einst standen Häuser und Türme auf der Brücke
  for (const [d, side] of plain ? [[0.4, -1]] : [[0.24, 1], [0.44, -1], [0.78, 1]]) { const [x, y] = at(d, side * 0.66, 0), w = 0.3, z = top(d) - 0.02; brokenWall(b, [x - w, y], [x + w, y], [0.5, 0.75 + rng() * 0.3, 0.4, 0.15].map((v) => v * (0.8 + rng() * 0.4)), 0.09, { z, holes: { 1: [0.14, 0.4] } }); }
}

export function buildOsgiliath(plain = false) {
  const b = new Solid(), rng = mulberry32(3320);
  // Kaimauern an beiden Ufern, zweimal in den Strom gebrochen
  for (const [line, s, gaps] of [[WEST, -1, [[5.6, 7.4], [17.6, 18.9]]], [EAST, 1, [[2.4, 4.2], [8, 9.3], [16.5, 18]]]]) {
    quay(b, line, { side: s, wide: 0.62, high: 0.4, gaps, plain });
    for (const [g0, g1] of gaps) for (let k = 0; k < (plain ? 3 : 9); k++) { const [x, y] = walkLine(line, g0 + rng() * (g1 - g0)); rock(b, [x + s * (rng() - 0.6) * 1.1, y], 0.1 + rng() * 0.17, rng); }
  }
  // Brücke, Brückentürme, Reste der Mitte im Wasser
  halfBridge(b, -1, 3.1, 0.95, rng, plain); halfBridge(b, 1, 2.8, 1.15, rng, plain);
  for (const [x, y, r] of [[-0.35, 1.0, 0.24], [0.35, 1.7, 0.3], [-0.15, 2.2, 0.2], [0.6, 2.75, 0.15], [0.1, 0.45, 0.16]]) rock(b, [x, y], r, rng);
  for (const [x, y, r, lo, hi, a] of [[-3.75, 0.05, 0.62, 2.3, 3.5, 2.6], [-3.75, 2.75, 0.62, 0.9, 1.9, 3.6], [3.5, 2.8, 0.6, 1.5, 2.5, 0.4], [3.5, 0.02, 0.6, 0.5, 1.2, 5.4]]) brokenTower(b, [x, y], r, lo, hi, a, { rng });
  dome(b, [-7.6, -4.7], rng, plain);
  // Große Halle im Osten: Langhaus mit offenen Fenstern, der Giebel steht noch
  const hall = [6.6, 5.2], [hw, hd] = [2.9, 1.7];
  for (const s of [-1, 1]) brokenWall(b, [hall[0] - hw / 2, hall[1] + (s * hd) / 2], [hall[0] + hw / 2, hall[1] + (s * hd) / 2], Array.from({ length: 11 }, (_, i) => (s < 0 ? 1.35 : 0.75) - i * 0.055 + (rng() - 0.5) * 0.28), 0.13, { holes: { 1: [0.25, 0.7], 3: [0.25, 0.7], 5: [0.25, 0.62], 7: [0.25, 0.6] } });
  brokenWall(b, [hall[0] - hw / 2, hall[1] - hd / 2], [hall[0] - hw / 2, hall[1] + hd / 2], [1.3, 1.65, 2.05, 2.3, 1.5, 0.8], 0.14, { holes: { 2: [0, 0.75] } });
  brokenWall(b, [hall[0] + hw / 2, hall[1] - hd / 2], [hall[0] + hw / 2, hall[1] + hd / 2], [0.8, 0.45, 0.2, 0.3, 0.5], 0.13);
  arcade(b, [-10, -0.6], [-5, -0.8], 7, 0.8, rng); arcade(b, [-9.4, 4.3], [-5.6, 4.0], 5, 0.75, rng); arcade(b, [5.2, -5.9], [9.2, -7.4], 6, 0.78, rng);
  for (const [x, y, r, lo, hi, a] of [[-5.6, -9.4, 0.5, 0.8, 1.8, 1.2], [-8.9, 7.6, 0.46, 0.6, 1.5, 4], [5.1, 9.1, 0.5, 0.7, 1.7, 2.2], [9.9, 3.2, 0.44, 0.5, 1.4, 0.2]]) brokenTower(b, [x, y], r, lo, hi, a, { rng, n: 12 });

  // Häuserzeilen längs der Kais, nach außen lichter
  const taken = [[-7.6, -4.7, 2.7], [...hall, 2], [-7.5, -0.7, 0.9], [-9, -0.6, 0.9], [-6, -0.7, 0.9], [-7.5, 4.2, 0.9], [-9, 4.3, 0.8], [-6, 4.1, 0.8], [7.2, -6.7, 1], [5.7, -6, 0.9], [8.7, -7.2, 0.9], [-3.75, 0, 0.9], [-3.75, 2.8, 0.9], [3.5, 2.8, 0.9], [3.5, 0, 0.9], [-5.6, -9.4, 0.8], [-8.9, 7.6, 0.8], [5.1, 9.1, 0.8], [9.9, 3.2, 0.8]];
  const spots = [];
  for (const [line, s] of [[WEST, -1], [EAST, 1]]) for (const off of [1.85, 3.95, 6.05, 8.15, 10.2]) for (let y = -10.8; y < 10.8; y += 1.95) {
    const yy = y + (rng() - 0.5) * 0.4, edge = line.reduce((m, p) => (Math.abs(p[1] - yy) < Math.abs(m[1] - yy) ? p : m)), x = edge[0] + s * (off + (rng() - 0.5) * 0.35), w = 1.35 + rng() * 0.6, d = 1.2 + rng() * 0.5, r = Math.max(w, d) / 2;
    const roll = rng(), high = (0.85 + rng() * 0.95) * (1.1 - off * 0.045);
    if (roll > 1.3 - off * 0.055 - Math.abs(yy) * 0.025 || (s < 0 && x < -11)) continue;
    if (ROADS.some((l) => toLine(l, x, yy) < r + 0.4) || toLine(BROOK, x, yy) < r + 0.35 || taken.some(([a, c, q]) => Math.hypot(x - a, yy - c) < q + r * 0.72)) continue;
    spots.push([x, yy]); shell(b, [x, yy], (rng() - 0.5) * 0.16, w, d, high, rng, plain);
  }
  // Gestrüpp und Trümmer zwischen den Mauern
  for (const [x, y] of spots) for (let k = 0; k < (plain ? 1 : 3); k++) {
    const p = [x + (rng() - 0.5) * 2.6, y + (rng() - 0.5) * 2.6];
    if (ROADS.some((l) => toLine(l, ...p) < 0.5) || toLine(BROOK, ...p) < 0.4 || Math.abs(p[0]) < 3.4) continue;
    if (rng() < 0.6) shrub(b, p, 0.18 + rng() * 0.18, rng); else rock(b, p, 0.06 + rng() * 0.1, rng);
  }
  if (!plain) for (const [x, y, a] of [[-5.1, 1.0, 0.4], [-5.2, 1.9, -0.3], [-5.0, 2.6, 0.2]]) for (const t of [-0.5, 0.5]) for (const k of [-0.22, 0, 0.22]) b.beam([x + Math.sin(a) * k - t * 0.3, y + k * 1.2, 0], [x + Math.sin(a) * k + t * 0.3, y + k * 1.2, 0.36], 0.035, 0.035, STUFF.ROCK); // Verhau der Waldläufer
  return b;
}
