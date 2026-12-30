/**
 * Cirith Ungol als Körper (solid_cirithungol.js): der Turm am Osthang des Schattengebirges (buildCirithUngol) und der Fels (buildUngolRock): das
 * Sims unter dem Hof, die Kerbe im Grat mit zwei Hörnern, die Stiegen und Kankras Stollen. Die Berge selbst stehen im Gelände, hier kommt nur dazu, was
 * herausragt: das Felssims, auf dem der Hof liegt, und die Kerbe im Grat. Gondor baute den Turm als Wacht gegen Mordor, darum gutes
 * Mauerwerk mit geraden Lagen, inzwischen verrußt und an der Krone schadhaft. Alle Punkte stehen als Orte der Karte im Code.
 *
 * Stoffe: Am Turm ist STONE Mauerwerk, WALL dasselbe unter Ruß, ROOF altes Holz. Im Fels ist STONE der Fels, weil nur dieser Stoff
 * je Kartenstil einen eigenen Ton haben kann, WALL die Stufen, GREEN Erde und Schutt am Fuß, die in den Boden auslaufen.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, frameAt, house, opening, rubble, wallRun } from "./solid_parts.js";
import { boulder, noiseOf } from "./solid_slope.js";

const { STONE, DARK, FIRE, ROOF: WOOD, WALL: SOOT, GREEN: SOIL } = STUFF, ROCK = STUFF.STONE, STEP = STUFF.WALL;
const TOWER_AT = [4236.2, 1845.6], ROCK_AT = [4232.8, 1848.2]; // Lage der Körper, wie in orte/festungen.js
const clamp = (t) => Math.max(0, Math.min(1, t)), soft = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };

/** Höhe des Geländes in Achteln, alle zwei Daten-Pixel ab (4218, 1836), abgelesen aus gebirge.bin. */
const LAND = [
  [182, 166, 148, 133, 124, 109, 101, 100, 95, 91, 84, 68, 40, 20],
  [188, 154, 131, 115, 94, 81, 38, 36, 34, 47, 59, 48, 15, 3],
  [175, 143, 113, 90, 53, 2, 2, 2, 2, 2, 13, 41, 33, 24],
  [162, 129, 94, 50, 2, 2, 2, 2, 2, 2, 2, 14, 32, 15],
  [127, 106, 64, 15, 2, 2, 2, 2, 2, 2, 2, 6, 6, 1],
  [77, 76, 33, 15, 6, 2, 2, 2, 2, 2, 3, 9, 2, 0],
  [37, 44, 32, 22, 11, 7, 4, 4, 4, 6, 9, 5, 0, 0],
  [8, 10, 12, 21, 17, 12, 10, 10, 5, 6, 14, 2, 0, 0],
  [2, 2, 2, 4, 7, 2, 2, 2, 2, 2, 2, 1, 0, 0],
  [0, 0, 1, 2, 2, 4, 4, 2, 2, 1, 1, 1, 0, 0],
  [0, 1, 1, 6, 7, 11, 12, 3, 2, 2, 1, 0, 0, 0],
  [2, 3, 3, 13, 18, 21, 16, 5, 8, 8, 3, 0, 0, 0],
];
function ground(x, y) {
  const u = Math.max(0, Math.min(12.999, (x - 4218) / 2)), v = Math.max(0, Math.min(10.999, (y - 1836) / 2)), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j;
  return ((LAND[j][i] * (1 - s) + LAND[j][i + 1] * s) * (1 - t) + (LAND[j + 1][i] * (1 - s) + LAND[j + 1][i + 1] * s) * t) / 8;
}

/** Nächster Punkt auf einem Linienzug [x, y, z]: Abstand und Höhe dort. */
function along(line, x, y) {
  let best = [99, 0];
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], c = line[i], dx = c[0] - a[0], dy = c[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)), px = x - a[0] - dx * t, py = y - a[1] - dy * t, d = Math.sqrt(px * px + py * py);
    if (d < best[0]) best = [d, a[2] + (c[2] - a[2]) * t];
  }
  return best;
}
/** Abstand zum Vieleck, innen 0. */
function outside(poly, x, y) {
  let inside = false, best = 99;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j], [cx, cy] = poly[i], dx = cx - ax, dy = cy - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
    if ((ay > y) !== (cy > y) && x < ((ax - cx) * (y - cy)) / (ay - cy) + cx) inside = !inside;
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return inside ? 0 : best;
}

/**
 * Fels als Netz über dem Gelände. height(x, y) in Orten der Karte. Gezeichnet wird nur, was herausragt, der Rand taucht unter den
 * Boden: So sitzt der Fels ohne Naht im Berg. Unter der Höhe low(x, y) liegt Erde. Das Licht läuft weich über die Flächen, sonst zerfiele er in Schuppen.
 */
function fell(b, [ox, oy], [x0, y0, x1, y1], step, height, low) {
  const nx = Math.round((x1 - x0) / step), ny = Math.round((y1 - y0) / step), W = nx + 1, H = [], up = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * step, y = y0 + j * step, g = ground(x, y), h = height(x, y); up.push(h - g); H.push(Math.max(h, g - 0.35)); }
  const slope = (i, j) => { const l = Math.max(0, i - 1), r = Math.min(nx, i + 1), t = Math.max(0, j - 1), d = Math.min(ny, j + 1), a = (H[j * W + l] - H[j * W + r]) / ((r - l) * step), c = (H[t * W + i] - H[d * W + i]) / ((d - t) * step), k = Math.sqrt(a * a + c * c + 1); return a * a + c * c < 0.01 ? [0.08, 0.04, 0.996] : [a / k, c / k, 1 / k]; }; // Ebenes bekommt eine feste Richtung, sonst zögen sich Pinselstriche quer über den Hof
  const N = H.map((_, o) => slope(o % W, Math.floor(o / W)));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const o = [j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i];
    if (Math.max(up[o[0]], up[o[1]], up[o[2]], up[o[3]]) < 0) continue;
    const flip = Math.abs(H[o[0]] - H[o[2]]) > Math.abs(H[o[1]] - H[o[3]]) ? 1 : 0, stuff = (H[o[0]] + H[o[2]]) / 2 < low(x0 + i * step, y0 + j * step) ? SOIL : ROCK; // über die flachere Diagonale teilen, das glättet Grate
    for (const c of [0, 1, 2, 0, 2, 3]) { const q = o[(c + flip) % 4], n = N[q]; b.data.push(x0 + (q % W) * step - ox, y0 + Math.floor(q / W) * step - oy, H[q], n[0], n[1], n[2], 0, 0, 0.3, 0.3, stuff, EDGE.NONE); }
  }
}

// ---------------------------------------------------------------------------------------------- Turm und Hof
const YARD = 1.25, GATE = 0.32; // Höhe des Hofs, Blick des Tors: Osten, etwas nach Süden
const PORCH = [4240.35, 1847.35]; // Mitte des Tors
const RIM = [[4231.9, 1842.0], [4231.5, 1844.0], [4232.1, 1847.1], [4233.7, 1849.3], [4236.0, 1850.1], [4238.8, 1849.7], [4240.05, 1848.25], [4240.65, 1846.45], [4240.6, 1844.0], [4240.8, 1842.4]]; // Hofmauer von der Wand im Westen bis zur Rippe im Nordosten
const SHELF = [...RIM, [4238, 1838.5], [4233, 1838.5]];
/** Vom Tor hinab zum Pfad in die Morgai. */
const DRIVE = [[4239.6, 1847.1, YARD], [4240.9, 1847.55, YARD], [4241.9, 1848.0, 0.95], [4242.7, 1849.0, 0.6], [4242.9, 1850.4, 0.3], [4242.6, 1852.0, 0.12], [4242.3, 1853.8, 0.04]];

function shelf(noise) {
  return (x, y) => {
    const rough = noise(x * 1.1, y * 1.1) * 0.6 + noise(x * 2.7 + 9, y * 2.7) * 0.35, d = outside(SHELF, x, y), t = d / (1.15 + 0.5 * rough);
    let h = d <= 0.12 ? YARD : t >= 1 ? -1 : YARD * (1 - t) ** 1.2 + noise(x * 3.4, y * 3.4 + 20) * 0.12 * soft(t * 3);
    if (y < 1844.6 && x < 4241.6) { // Fels hinter dem Turm, er steigt in Rippen zur Nordwand an
      const k = 1844.1 - y + noise(x * 0.8, 40) * 0.5, side = Math.max(0, 4233.4 - x, x - 4239.0), rib = 0.5 - Math.abs(noise(x * 1.5 + y * 0.25, y * 0.35 + 7)) * 1.6;
      h = Math.max(h, YARD + k * 0.62 + (rib * 0.55 + rough * 0.45) * soft(k / 1.5) - side * (0.8 + 0.5 * rough));
    }
    const [r, z] = along(DRIVE, x, y), ramp = z - 0.05 - Math.max(0, r - 0.4) * (0.75 + 0.35 * rough);
    return x > 4240.4 ? Math.max(Math.min(h, r < 0.7 ? z - 0.05 : 99), ramp) : h;
  };
}

const HALF = Math.PI / 4;
/**
 * Stockwerk auf quadratischem Grund, eine Kante nach Osten, eine nach Süden: geböschter Fuß, Gesims, Brustwehr mit Zinnen.
 * gone(u, v) sagt, wo eine Zinne fehlt.
 */
function storey(b, f, half, z0, z1, { deep = 0.4, plain, rng }) {
  const cut = (k, z) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => f(u * half * k, v * half * k, z)), tall = z1 - z0;
  b.loft([cut(1.1, z0 - deep), cut(1.035, z0 + tall * 0.2), cut(1, z0 + tall * 0.21), cut(0.965, z1 - 0.2)], { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
  b.loft([cut(0.965, z1 - 0.2), cut(1.05, z1 - 0.1), cut(1.05, z1 + 0.08), cut(0.91, z1 + 0.08), cut(0.91, z1 - 0.06)], { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(cut(0.935, z1 - 0.05), SOOT);
  if (plain) return;
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { // Eckpfeiler, sie enden in einem Absatz unter dem Gesims
    const slab = (k, w, z) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => f(u * half * k + p * w, v * half * k + q * w, z)), w = half * 0.11 + 0.03;
    b.loft([slab(1.03, w * 1.15, z0 - deep), slab(1.0, w, z0 + tall * 0.3), slab(0.985, w, z1 - 0.34), slab(0.955, w * 0.7, z1 - 0.2)], { stuff: STONE, edge: EDGE.SIDES });
  }
  const mid = z0 + tall * 0.56, out = 1 - 0.035 * 0.45; // Gurt auf halber Höhe
  b.loft([cut(out, mid - 0.04), cut(out + 0.05 / half, mid), cut(out + 0.05 / half, mid + 0.06), cut(out - 0.01, mid + 0.1)], { stuff: STONE, edge: EDGE.ENDS });
  const n = Math.max(3, Math.round((half * 2) / 0.52)), gap = (half * 2) / n;
  for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) {
    if (rng() < 0.12) continue; // ausgebrochen
    const u = (i - (n - 1) / 2) * gap, r = half * 0.99, [p, q] = [[u, r], [r, -u], [-u, -r], [-r, u]][s];
    b.box(f(p, q, z1 + 0.05), HALF + s * (Math.PI / 2), gap * 0.6, 0.15, 0.2 - rng() * 0.07, { stuff: STONE, edge: EDGE.NONE });
  }
}
/** Fenster: dunkler Bogen in hellem Gewände, darunter eine Bank, darüber Ruß. side: 0 Südost, 1 Nordost, 2 Nordwest, 3 Südwest. */
function pane(b, f, half, side, u, z, high, { lit = false, wide = 0.19, soot = 0.22 } = {}) {
  const at = (p, v, h) => { const [q, r] = [[p, v], [v, -p], [-p, -v], [-v, p]][side]; return f(q, r, h); }, turn = HALF - side * (Math.PI / 2);
  if (soot) b.quad(at(u - wide * 0.8, half + 0.018, z + high), at(u + wide * 0.8, half + 0.018, z + high), at(u + wide * 1.1, half + 0.008, z + high + soot), at(u - wide * 0.7, half + 0.008, z + high + soot), SOOT, EDGE.NONE);
  for (const s of [-1, 1]) b.box(at(u + s * wide * 0.72, half + 0.01, z - 0.02), turn, wide * 0.4, 0.09, high * 0.9, { stuff: STONE, edge: EDGE.SIDES });
  b.box(at(u, half + 0.02, z - 0.08), turn, wide * 2.3, 0.14, 0.07, { stuff: STONE, edge: EDGE.ENDS });
  opening(b, at, u, half + 0.012, z, wide, high, { shape: "bogen", stuff: lit ? STUFF.WINDOW : DARK });
}

/** Der Turm: drei Stockwerke, jedes zum Berg hin zurückgesetzt, darauf der runde Aufsatz mit dem roten Fenster. */
function keep(b, plain, rng) {
  const [cx, cy] = [4236.0 - TOWER_AT[0], 1845.5 - TOWER_AT[1]], back = (d) => frameAt([cx - d * Math.SQRT1_2, cy - d * Math.SQRT1_2, 0], HALF), z = [YARD, 3.05, 4.32, 5.1];
  const floors = [[back(0), 1.72], [back(0.36), 1.28], [back(0.68), 0.88]];
  floors.forEach(([f, half], k) => storey(b, f, half, z[k], z[k + 1], { deep: k ? 0.1 : 0.8, plain, rng }));
  const [f1, h1] = floors[0], door = (u, v, h) => f1(u, v, h);
  opening(b, door, 0.1, h1 * 1.035 + 0.02, YARD, 0.62, 0.86, { shape: "bogen" });
  if (!plain) {
    b.box(f1(0.1, h1 + 0.2, YARD - 0.1), HALF, 0.95, 0.42, 0.18, { stuff: STONE, edge: EDGE.ENDS });
    for (const s of [-1, 1]) b.box(f1(0.1 + s * 0.42, h1 * 1.02, YARD), HALF, 0.13, 0.2, 0.92, { stuff: STONE, edge: EDGE.SIDES });
    for (const [side, u, lit] of [[0, -0.95, 0], [0, 0.98, 1], [1, -0.85, 0], [1, 0.1, 1], [1, 0.95, 0], [3, -0.8, 0], [3, 0.15, 0], [3, 0.95, 1], [2, 0.5, 0]]) pane(b, f1, h1 * 0.985, side, u, YARD + 1.13, 0.4, { lit });
    for (const [side, u, lit] of [[0, -0.5, 0], [0, 0.5, 1], [1, -0.45, 0], [1, 0.5, 0], [3, -0.45, 1], [3, 0.5, 0], [2, 0, 0]]) pane(b, floors[1][0], floors[1][1] * 0.985, side, u, z[1] + 0.3, 0.36, { lit, soot: 0 });
    for (const side of [0, 1, 2, 3]) pane(b, floors[2][0], floors[2][1] * 0.985, side, 0, z[2] + 0.12, 0.28, { lit: side === 1, soot: 0 });
  }
  const [tx, ty] = back(0.78)(0, 0), n = plain ? 7 : 12, at = (r, h) => ring(n, r, h, { cx: tx, cy: ty, rot: 0.13 }), top = z[3];
  b.loft([at(0.56, top - 0.1), at(0.5, top + 0.44), at(0.6, top + 0.52), at(0.6, top + 0.6), at(0.48, top + 0.6), at(0.48, top + 0.52)], { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ENDS }).cap(at(0.48, top + 0.53), SOOT);
  for (const a of plain ? [0.6] : [0.13, 1.7, 3.8]) { const w = frameAt([tx, ty, 0], a); opening(b, w, 0, 0.54, top + 0.04, plain ? 0.42 : 0.3, 0.38, { shape: "bogen", stuff: FIRE }); }
  if (!plain) for (let i = 0; i < 6; i++) { const a = 0.13 + (i / 6) * Math.PI * 2; if (i !== 2) b.box([tx + Math.cos(a) * 0.54, ty + Math.sin(a) * 0.54, top + 0.59], a, 0.2, 0.1, 0.14, { stuff: STONE, edge: EDGE.NONE }); }
}

/** Sitzende Wächter am Tor: Thron, Leib und drei Köpfe, nur grob zu erkennen. */
function watcher(b, [x, y, z], a, plain) {
  const f = frameAt([x, y, z], a);
  b.box(f(0, 0, -0.3), a, 0.42, 0.46, 0.5, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL }).box(f(0, -0.17, 0.15), a, 0.42, 0.12, 0.62, { stuff: STONE, edge: EDGE.NONE });
  if (plain) return;
  const at = (r, v, h) => ring(6, r, z + h, { cx: f(0, v)[0], cy: f(0, v)[1], rot: a });
  b.box(f(0, 0.14, 0.18), a, 0.3, 0.2, 0.12, { stuff: SOOT, edge: EDGE.NONE }).loft([at(0.17, -0.02, 0.18), at(0.18, -0.03, 0.42), at(0.1, -0.02, 0.58)], { stuff: SOOT, edge: EDGE.NONE });
  for (const t of [-1.5, 0, 1.5]) { const h = frameAt(f(0, -0.02, 0.56), a + t); b.loft([[h(-0.07, 0.02, 0), h(0.07, 0.02, 0), h(0.07, 0.02, 0.17), h(-0.07, 0.02, 0.17)], [h(-0.012, 0.24, -0.02), h(0.012, 0.24, -0.02), h(0.012, 0.24, 0.03), h(-0.012, 0.24, 0.03)]], { stuff: SOOT, edge: EDGE.NONE }); }
}

/** Hofmauer mit Tor: zwei gedrungene Türme, dazwischen der Bogen. */
function court(b, plain, rng) {
  const at = ([x, y], z = YARD) => [x - TOWER_AT[0], y - TOWER_AT[1], z], g = frameAt(at(PORCH, 0), GATE), wall = { high: 0.72, thick: 0.26, sink: 0.7, plain };
  const [s, n] = [g(0.75, 0), g(-0.75, 0)];
  wallRun(b, [...RIM.slice(0, 6).map((p) => at(p)), [s[0], s[1], YARD]], wall);
  wallRun(b, [[n[0], n[1], YARD], ...RIM.slice(8).map((p) => at(p))], wall);
  for (const u of [-0.68, 0.68]) {
    b.box(g(u, 0, YARD - 0.9), GATE, 0.56, 0.8, 2.15, { stuff: STONE, edge: plain ? EDGE.NONE : EDGE.ALL });
    if (!plain) for (const [p, q] of [[-0.2, 0.32], [0.2, 0.32], [-0.2, -0.32], [0.2, -0.32]]) b.box(g(u + p, q, YARD + 1.24), GATE, 0.15, 0.13, 0.14, { stuff: STONE, edge: EDGE.NONE });
    watcher(b, g(u * 1.12, 0.78, YARD - 0.1), GATE, plain);
  }
  b.box(g(0, 0, YARD + 0.78), GATE, 0.86, 0.6, 0.3, { stuff: SOOT, edge: plain ? EDGE.NONE : EDGE.ALL });
  for (const v of [0.12, -0.12]) b.quad(g(-0.42, v, YARD), g(0.42, v, YARD), g(0.42, v, YARD + 0.8), g(-0.42, v, YARD + 0.8), DARK, EDGE.NONE);
  if (plain) return;
  for (const u of [-0.25, 0, 0.25]) b.box(g(u, 0.17, YARD), GATE, 0.05, 0.05, 0.8, { stuff: WOOD, edge: EDGE.NONE }); // Fallgitter
  house(b, at([4233.0, 1845.0]), Math.PI / 2 - 0.15, 1.15, 0.7, 0.4, { roof: 0.3, wall: STONE, tiles: WOOD, chimney: false, windows: 1 });
  house(b, at([4237.2, 1849.15]), -Math.PI / 2 - 0.1, 1.3, 0.6, 0.36, { roof: 0.26, wall: STONE, tiles: WOOD, chimney: false, windows: 1 });
  rubble(b, at([4233.9, 1848.0]), 0.5, 9, rng, { size: 0.14 }); rubble(b, at([4239.3, 1844.4]), 0.5, 7, rng, { size: 0.15 });
}

export function buildCirithUngol(plain = false) {
  const b = new Solid(), rng = dice(3019);
  keep(b, plain, rng); court(b, plain, rng);
  return b;
}

// ---------------------------------------------------------------------------------------------- Der Pass
/** Von der Morgul-Straße die gerade Stiege hinauf, in Kehren zur Kerbe und jenseits hinab bis zur Straße unter dem Turm. */
const STAIR = [[4221.3, 1855.7, 0.1], [4222.3, 1853.5, 0.62], [4223.5, 1851.4, 1.65], [4224.5, 1851.9, 2.15], [4225.3, 1851.2, 2.55], [4224.9, 1850.2, 3.0], [4225.9, 1849.7, 3.0], [4227.0, 1849.4, 2.75], [4228.0, 1849.3, 2.15], [4229.1, 1849.6, 1.75], [4229.9, 1850.6, 1.55], [4230.6, 1851.8, 1.05], [4231.4, 1852.8, 0.62], [4232.2, 1853.6, 0.36]];
const TOP = 7; // hier ist die Kerbe
const HORNS = [{ x: 4226.4, y: 1847.3, r: 2.3, top: 5.7, lean: [0.35, 0.5], seed: 3 }, { x: 4227.5, y: 1851.6, r: 2.0, top: 4.9, lean: [0.1, -0.45], seed: 11 }];
const CRESTS = [[[4223.4, 1846.4, 3.6], [4224.6, 1846.9, 3.7], [4226.4, 1847.3, 3.4]], [[4226.6, 1848.2, 2.9], [4227.4, 1851.0, 2.9]]];
const HOLES = [{ x: 4225.55, y: 1849.05, a: 2.0, z: 3.0, wide: 0.62, high: 0.72 }, { x: 4228.05, y: 1847.6, a: 0.5, z: 1.45, wide: 0.7, high: 0.8 }]; // Kankras Stollen: unten bei der Stiege, oben hinter der Kerbe

function notch(noise) {
  return (x, y) => {
    const rough = noise(x * 1.2, y * 1.2) * 0.6 + noise(x * 2.9 + 5, y * 2.9) * 0.4;
    let h = -1;
    for (const { x: hx, y: hy, r, top, lean, seed } of HORNS) { // Horn: oben steil und schief, unten breit
      const d0 = Math.min(1, Math.hypot(x - hx, y - hy) / r), px = x - hx - lean[0] * (1 - d0), py = y - hy - lean[1] * (1 - d0), a = Math.atan2(py, px), rib = Math.abs(Math.sin(a * 2.5 + seed)) * 0.34 + Math.abs(Math.sin(a * 6 + seed * 2)) * 0.14, t = Math.hypot(px, py) / (r * (1.12 - rib + 0.14 * rough));
      if (t < 1) h = Math.max(h, top * (1 - t) ** 1.25 * (1 + 0.1 * rough));
    }
    for (const c of CRESTS) { const [d, z] = along(c, x, y), k = d * (1.5 + 0.5 * rough); h = Math.max(h, z + rough * 0.4 - k - 0.3 * k * k); }
    const [d, z] = along(STAIR, x, y), bed = soft((0.8 - d) / 0.42);
    h += (z - 0.05 - h) * bed;
    for (const o of HOLES) { const dx = x - o.x, dy = y - o.y, v = dx * Math.cos(o.a) + dy * Math.sin(o.a), u = -dx * Math.sin(o.a) + dy * Math.cos(o.a); if (v > 0 && v < 0.9 && Math.abs(u) < 0.5) h = Math.min(h, o.z + 0.1 * Math.abs(u)); else if (v <= 0 && v > -0.6 && Math.abs(u) < 0.75) h = Math.max(h, o.z + o.high + 0.3 - Math.abs(u) * 0.5); }
    return h;
  };
}

export function buildUngolRock(plain = false) {
  const b = new Solid(), rng = dice(1300), noise = noiseOf(rng), ledge = shelf(noise), pass = notch(noise), [ox, oy] = ROCK_AT, here = ([x, y, z = 0]) => [x - ox, y - oy, z];
  const earth = (x, y) => (outside(SHELF, x, y) > 0.2 ? 0.72 + noise(x * 1.6, y * 1.6) * 0.3 + soft((x - 4240.6) / 0.8) * 0.6 : 0);
  fell(b, ROCK_AT, [4229.8, 1838.0, 4244.4, 1854.2], plain ? 0.5 : 0.2, ledge, earth);
  fell(b, ROCK_AT, [4220.4, 1844.8, 4233.2, 1856.4], plain ? 0.4 : 0.18, pass, (x, y) => 0.6 + 0.2 * Math.sin(x * 3 + y * 2));
  for (const o of HOLES) opening(b, frameAt(here([o.x, o.y]), o.a), 0, 0.14, o.z - 0.05, o.wide, o.high, { shape: "bogen" });
  for (let i = 1; i < STAIR.length; i++) { // Stufen: bis zur Kerbe dicht, unten an der Straße fehlen viele
    const p = STAIR[i - 1], q = STAIR[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / (plain ? 0.5 : 0.21)), a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    for (let k = 0; k < n; k++) {
      if (rng() < (i > TOP + 2 ? 0.35 : 0.07)) continue;
      const t = (k + 0.5) / n;
      b.box(here([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t - 0.22]), a + (rng() - 0.5) * 0.12, 0.5 + rng() * 0.12, l / n, 0.26, { stuff: STEP, edge: plain ? EDGE.NONE : EDGE.ENDS });
    }
  }
  if (plain) return b;
  for (const o of HOLES) { // Brocken am Rand, Fäden davor
    const f = frameAt(here([o.x, o.y, o.z]), o.a);
    for (const u of [-0.5, 0.52]) boulder(b, f(u, 0.2, -0.05), 0.2 + rng() * 0.1, rng, ROCK);
    for (const [u, w] of [[-0.24, 0.26], [0.22, -0.3], [0.05, 0.1]]) b.beam(f(u, 0.2, 0.02), f(w, 0.17, o.high - 0.06), 0.022, 0.022, STEP);
  }
  const scree = (x, y, h) => boulder(b, here([x, y, h - 0.03]), 0.08 + rng() * 0.16, rng, ROCK);
  for (let i = 0; i < 40; i++) {
    const x = 4230.4 + rng() * 10.5, y = 1846 + rng() * 6, d = outside(SHELF, x, y);
    if (d > 0.5 && d < 2 && along(DRIVE, x, y)[0] > 0.7) scree(x, y, Math.max(ledge(x, y), ground(x, y)));
  }
  for (let i = 0; i < 26; i++) { const x = 4222 + rng() * 9, y = 1847 + rng() * 7, h = Math.max(pass(x, y), ground(x, y)); if (h < 2.2 && along(STAIR, x, y)[0] > 0.6) scree(x, y, h); }
  return b;
}
