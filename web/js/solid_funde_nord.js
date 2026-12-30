/**
 * Funde in Eriador, im Nebelgebirge, im Norden und in den Blauen Bergen (solid_funde_nord.js): Tore, Höhlen, Türme, Gräber. Jeder
 * steht für eine Entdeckung der Karte. Maße in Daten-Pixeln um site.at, z ist die Höhe über der Ebene, y zeigt nach Süden.
 *
 * Öffnungen im Berg (wall): STONE Fels des Gebirges, ROOF behauener Stein, WALL Schwarz im Schlund, ROCK Holz oder Eisen, GREEN Bewuchs.
 * Sie werden gebaut, als schauten sie nach Süden, und dann gedreht. Frei Stehendes: Stoffe siehe orte/funde_nord.js.
 */

import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, mound, opening, tree } from "./solid_parts.js";
import { boulder, noiseOf, rounded } from "./solid_slope.js";
import { fang, landOf } from "./solid_hang.js";
import { crag, dense, facing, flankOf, plate, reveal, turned } from "./solid_crag.js";
import { bush, column, fallen, fir, freeArch, ragged, stump } from "./solid_ruinen.js";
import { ball, evergreen } from "./solid_nature.js";
import { LAND } from "./solid_funde_nord_land.js";

const { STONE, ROCK, ROOF, WALL, GREEN, DARK, FIRE, WINDOW } = STUFF, S = Math.PI / 2, RAD = Math.PI / 180, NONE = EDGE.NONE;
const landAt = (name, [ox, oy]) => { const { x, y, rows } = LAND[name], g = landOf(rows, x, y); return (u, v) => g(u + ox, v + oy); };

/** Öffnung in einer Bergwand. face in Grad, sill Höhe der Schwelle, mouth Umriss [x, z] über der Schwelle, deco: was davor steht. */
function wall({ name, at, face, sill, mouth, seed, out = 1.05, side = 1.1, up = 0.8, rough = 1.0, deep = -0.38, lean = 0.55, deco = () => {} }) {
  const turn = face * RAD, into = facing(turn), land = landAt(name, at), slope = (x, y) => land(...into(x, y + out)), hole = mouth.map(([x, z]) => [x, z + sill]), mx = hole.reduce((m, p) => m + p[0] / hole.length, 0);
  const wide = (k) => hole.map(([x, z]) => [mx + (x - mx) * k, sill + (z - sill) * (1 + (k - 1) * 0.7)]);
  return (plain = false) => {
    const b = new Solid(), flank = flankOf(slope, { x0: -7, x1: 7, z0: sill - 1.2, z1: sill + 9, south: 1.2, north: -9 }), rim = wide(1.02).map(([x, z]) => [x, z < sill + 0.05 ? z - 0.6 : z]);
    crag(b, { rim: dense(rim, plain ? 0.8 : 0.24), front: (x, z) => 0.12 - Math.max(0, z - sill - 1.6) * lean, flank, noise: noiseOf(dice(seed)), side, up, down: 0.6, rings: plain ? 6 : 13, rough, stuffOf: () => STONE });
    reveal(b, hole, 0.3, wide(0.92), -0.3, STONE);
    const first = b.data.length;
    reveal(b, wide(0.92), -0.3, wide(0.88), deep, WALL); plate(b, wide(0.9), deep + 0.01, WALL);
    for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = 0; b.data[o + 4] = 0.25; b.data[o + 5] = 0.97; } // kein Glanz, keine Federstriche
    deco(b, { hole, sill, ground: slope, rng: dice(seed + 1), plain, flank });
    for (let o = 0; o < b.data.length; o += STRIDE) b.data[o + 1] += out;
    return turned(b, turn);
  };
}
/** Rahmen um eine Öffnung: offener Umriss vom linken zum rechten Fuß, wide breit, von y0 nach vorn bis y1. */
function frame(b, hole, sill, wide, y0, y1, stuff = ROOF, edge = EDGE.SIDES) {
  const n = hole.length, mx = hole.reduce((m, p) => m + p[0] / n, 0), top = Math.max(...hole.map((p) => p[1])) - sill, half = Math.max(...hole.map((p) => Math.abs(p[0] - mx)));
  const rim = hole.map(([x, z], i) => (i === 0 || i === n - 1 ? [mx + (x - mx) * (1 + wide / half), z - 0.4] : [mx + (x - mx) * (1 + wide / half), sill + (z - sill) * (1 + wide / top)])), inner = hole.map(([x, z], i) => (i === 0 || i === n - 1 ? [x, z - 0.4] : [x, z]));
  reveal(b, inner, y1, rim, y1, stuff, { edge, open: true }); reveal(b, inner, y0 - 0.3, inner, y1, stuff, { open: true }); reveal(b, rim, y1, rim, y0 - 0.5, stuff, { open: true });
}
/** Steine, die am Boden liegen. spots: [x, y, Umkreis]. */
const strew = (b, { ground, rng }, n, spots, stuff = STONE, big = 0.24) => { for (let i = 0; i < n; i++) { const [cx, cy, r] = spots[i % spots.length], a = rng() * TAU, d = Math.sqrt(rng()) * r, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.7; boulder(b, [x, y, ground(x, y) + 0.02], 0.08 + rng() ** 2 * big, rng, stuff); } };
const shrubs = (b, { ground, rng }, list, stuff = GREEN) => { for (const [x, y, r] of list) bush(b, [x, y, ground(x, y) - 0.05], r, rng, stuff); };
const block = (b, x, y, z, w, d, h, stuff = ROOF, a = S, edge = EDGE.SIDES) => b.box([x, y, z], a, w, d, h, { stuff, edge });
/** Zwergentor: gerade Pfosten, oben abgeschrägt. */
const dwarf = (w, h, cut = 0.28) => [[-w / 2, 0], [-w / 2, h * (1 - cut)], [-w * 0.26, h], [w * 0.26, h], [w / 2, h * (1 - cut)], [w / 2, 0]];
/** Feuerschale auf einem Pfahl. */
function brazier(b, [x, y, z], h) {
  b.loft([ring(5, 0.05, z - 0.2, { cx: x, cy: y }), ring(5, 0.04, z + h, { cx: x, cy: y }), ring(5, 0.15, z + h + 0.1, { cx: x, cy: y })], { stuff: ROCK, edge: NONE });
  b.loft([ring(5, 0.12, z + h + 0.09, { cx: x, cy: y }), ring(5, 0.09, z + h + 0.22, { cx: x, cy: y, rot: 0.5 }), ring(5, 0.01, z + h + 0.42, { cx: x, cy: y })], { stuff: FIRE, edge: NONE });
}

/** Tor der Ork-Hauptstadt: ein hoher Zwergenbogen im Fuß des Gundabad, geborsten und mit Pfählen und Eisen zugestellt. */
export const ORK = [3735.5, 780];
export const buildGundabad = wall({ name: "ORK", at: ORK, face: 70, sill: 3.4, mouth: [[-1.75, 0], [-1.75, 2.5], [-1.2, 3.6], [0, 4.4], [1.2, 3.6], [1.75, 2.5], [1.75, 0]], seed: 1977, out: 1.25, side: 1.4, up: 1.1, deep: -0.45, deco(b, g) {
  const { hole, sill, ground, rng, plain } = g;
  frame(b, hole, sill, 0.42, 0.2, 0.62); // der alte Bogen
  for (const s of [-1, 1]) { // Pfeiler der Zwerge, der rechte ist oben abgebrochen
    const h = s < 0 ? 4.6 : 2.9; block(b, s * 2.6, 0.45, sill - 0.5, 0.72, 0.9, h + 0.5); block(b, s * 2.6, 0.5, sill - 0.5, 0.95, 1.15, 0.85); if (s < 0) block(b, s * 2.6, 0.48, sill + h, 0.95, 1.1, 0.3);
    for (const z of s < 0 ? [1.5, 2.7, 3.9] : [1.5]) block(b, s * 2.6, 0.48, sill + z, 0.8, 1.0, 0.12, ROOF, S, NONE);
  }
  for (const s of [-1, 1]) { // Torflügel aus Bohlen und Eisen, halb offen
    const q = frameAt([s * 1.62, 0.15, sill], S), open = s < 0 ? 0.55 : 1.05, at = (u, z) => q(-s * u * Math.cos(open), u * Math.sin(open), z), w = 1.5, h = 2.7;
    b.quad(at(0, 0), at(w, 0), at(w, h + 0.5), at(0, h), ROCK, EDGE.ALL); if (!plain) for (const z of [0.4, 1.4, 2.4]) b.beam(at(0, z), at(w, z), 0.09, 0.12, WALL);
  }
  // Eisenzähne im Bogen und Spitzen auf dem Pfeiler
  for (let i = -2; i <= 2; i++) { const x = i * 0.5, top = sill + 4.3 - Math.abs(i) * 0.5; b.loft([ring(4, 0.02, top - 0.95, { cx: x, cy: 0.35 }), ring(4, 0.1, top, { cx: x, cy: 0.35 })], { stuff: ROCK, edge: NONE }); }
  for (const x of [-2.85, -2.6, -2.35]) fang(b, [x, 0.7, sill + 4.8], S, 0.8, 0.08, 0.15, { stuff: ROCK, plain: true });
  // Pfahlreihen links und rechts des Wegs, schräg nach vorn geneigt
  for (const s of [-1, 1]) for (let i = 0; i < (plain ? 4 : 8); i++) { const t = i / (plain ? 4 : 8), x = s * (1.5 + t * 2.6), y = 2.5 - t * 1.1 + rng() * 0.2; fang(b, [x, y, ground(x, y)], S + s * 0.2, 0.95 + rng() * 0.45, 0.085, 0.42, { stuff: ROCK, plain }); }
  for (const s of [-1, 1]) brazier(b, [s * 1.35, 1.75, ground(s * 1.35, 1.75)], 1.0);
  strew(b, g, plain ? 5 : 20, [[2.9, 1.3, 0.9], [-2.9, 1.5, 0.8], [2.2, 0.9, 0.6]], ROOF, 0.34); strew(b, g, plain ? 4 : 14, [[-3.6, 1.3, 1.0], [3.8, 1.4, 1.0]]);
  if (plain) return;
  for (const [x, y, h] of [[-3.7, 2.1, 1.9], [3.6, 2.3, 1.6]]) { const z = ground(x, y); b.beam([x, y, z - 0.2], [x + 0.06, y, z + h], 0.08, 0.08, ROCK).beam([x - 0.3, y, z + h * 0.72], [x + 0.35, y, z + h * 0.78], 0.06, 0.06, ROCK); b.quad([x - 0.24, y + 0.04, z + h * 0.3], [x + 0.2, y + 0.04, z + h * 0.24], [x + 0.28, y + 0.04, z + h * 0.74], [x - 0.24, y + 0.04, z + h * 0.7], WALL, NONE); } // zerrissene Banner
} });

/** Halle des Grauen Volkes: Vorhalle mit vier Pfeilern, leer, eine Säule liegt davor. */
export const HALLE = [4123.5, 755.5];
export const buildGreyHall = wall({ name: "HALLE", at: HALLE, face: 80, sill: 0.6, mouth: dwarf(3.5, 2.5, 0.22), seed: 2210, deco(b, g) {
  const { hole, sill, plain, rng } = g;
  frame(b, hole, sill, 0.34, 0.2, 0.55);
  for (const x of plain ? [-0.6, 0.6] : [-1.45, -0.55, 0.55, 1.45]) { const h = Math.abs(x) > 1 ? 1.95 : 2.35; block(b, x, 0.1, sill - 0.1, 0.3, 0.34, h); if (!plain) { block(b, x, 0.12, sill - 0.1, 0.44, 0.46, 0.34); block(b, x, 0.12, sill + h - 0.4, 0.44, 0.46, 0.2); } }
  block(b, 0, 0.42, sill + 2.72, 2.6, 0.5, 0.34); block(b, 0, 0.36, sill + 3.06, 1.5, 0.45, 0.26); // Giebel in Stufen
  for (let k = 0; k < 3; k++) block(b, 0, 0.85 + k * 0.22, sill - 0.5, 3.7 + k * 0.4, 0.5, 0.42 - k * 0.14);
  strew(b, g, plain ? 4 : 14, [[-2.6, 1.4, 0.7], [2.7, 1.3, 0.8]]);
  if (plain) return;
  fallen(b, [1.2, 2.1, g.ground(1.2, 2.1) - 0.04], 0.35, 1.7, 0.17, rng, { stuff: ROOF }); shrubs(b, g, [[-2.4, 0.9, 0.22], [2.6, 0.8, 0.26], [-3.1, 1.3, 0.2]]);
} });

/** Verlassener Stollen: ein Mundloch mit Türstock aus Holz, davor die alte Halde. */
export const STOLLEN = [4190.5, 757.5];
export const buildAdit = wall({ name: "ADIT", at: STOLLEN, face: 75, sill: 0.45, mouth: [[-0.62, 0], [-0.56, 1.5], [0.56, 1.5], [0.62, 0]], seed: 758, deco(b, g) {
  const { sill, ground, rng, plain } = g;
  for (const y of plain ? [0.4] : [0.42, -0.1]) { for (const s of [-1, 1]) b.beam([s * 0.74, y, sill - 0.3], [s * 0.64, y, sill + 1.55], 0.17, 0.17, ROCK); block(b, 0, y, sill + 1.5, 1.75, 0.2, 0.2, ROCK); }
  strew(b, g, plain ? 6 : 34, [[1.75, 1.5, 0.75], [1.8, 1.6, 0.4], [1.7, 1.5, 0.9], [-1.5, 1.0, 0.6]], STONE, 0.3); // die Halde
  if (plain) return;
  for (const x of [-0.2, 0.2]) b.beam([x, -0.3, sill + 0.03], [x + 0.2, 1.5, ground(x + 0.2, 1.5) + 0.05], 0.05, 0.05, WALL); // Gleis aus Holz
  for (let i = 1; i < 7; i++) { const t = i / 6.5, y = -0.3 + t * 1.8, x = t * 0.2; b.box([x, y, sill + (ground(0.2, 1.5) - sill) * t - 0.03], S, 0.6, 0.09, 0.05, { stuff: ROCK, edge: NONE }); }
  const q = frameAt([-1.3, 1.45, ground(-1.3, 1.45)], 0.5); b.loft([[-0.34, 0.12], [0.34, 0.12], [0.42, 0.45], [-0.42, 0.45]].reduce(([lo, up], [u, z], i) => { (i < 2 ? lo : up).push(q(u, -0.2, z), q(u, 0.2, z)); return [lo, up]; }, [[], []]).map(([a, c, e, f]) => [a, e, f, c]).map((r, i) => (i ? [r[1], r[0], r[3], r[2]] : r)), { stuff: ROCK, edge: EDGE.ALL }); // umgekippte Lore
  shrubs(b, g, [[-1.9, 0.6, 0.22], [2.3, 0.6, 0.2]]);
} });

/** Höhle am Pass: trocken, niedrig, ganz ohne Menschenwerk. */
export const PASS = [3875, 1032.5];
export const buildPassCave = wall({ name: "PASS", at: PASS, face: 90, sill: 0.3, mouth: [[-0.95, 0], [-1.05, 0.55], [-0.7, 1.15], [-0.1, 1.55], [0.5, 1.3], [0.95, 0.7], [1.05, 0]], seed: 1032, deco(b, g) {
  strew(b, g, g.plain ? 5 : 20, [[-1.6, 0.8, 0.6], [1.7, 0.8, 0.7], [0.9, 1.8, 0.8]]);
  if (!g.plain) shrubs(b, g, [[-2.1, 0.9, 0.24], [2.3, 0.9, 0.22], [1.5, 1.5, 0.15]]);
} });

/** Troll zu Stein erstarrt, gebückt, grob wie Fels. */
function stoneTroll(b, [x, y, z], a, h, rng, plain) {
  const q = frameAt([x, y, z], a), first = b.data.length, lump = (u, v, w, r, flat = 1) => ball(b, q(u * h, v * h, w * h), r * h, rng, { stuff: STONE, flat, n: plain ? 5 : 7, m: 3 });
  const limb = (p, e, r) => b.loft([p, e].map(([u, v, w], i) => ring(5, r * h * (i ? 0.8 : 1), 0).map(([c, s]) => q(u * h + c, v * h + s, w * h))), { stuff: STONE, edge: NONE });
  for (const s of [-1, 1]) { limb([s * 0.17, 0.02, -0.1], [s * 0.13, 0, 0.42], 0.12); limb([s * 0.4, 0.2, 0.22], [s * 0.3, 0.06, 0.74], 0.085); }
  lump(0, 0.02, 0.52, 0.25, 1.1); lump(0, 0.08, 0.7, 0.27, 0.85); lump(0, 0.24, 0.88, 0.13);
  rounded(b, first, 0.3);
}
/** Trollhöhle in den Ettenöden: der Türstein lehnt daneben, Knochen, davor ein Troll aus Stein. */
export const TROLL_N = [3603, 869.5];
export const buildEttenCave = wall({ name: "TROLL_N", at: TROLL_N, face: 85, sill: 0.6, mouth: [[-1.0, 0], [-1.05, 1.1], [-0.6, 1.9], [0.25, 2.1], [0.9, 1.6], [1.1, 0.7], [1.0, 0]], seed: 869, deco(b, g) {
  const { sill, ground, rng, plain } = g, tilt = (u, z, d) => [1.75 + u, 0.75 - z * 0.18 + d, sill - 0.25 + z], slab = [[-0.6, 0], [0.65, 0], [0.8, 1.0], [0.35, 1.75], [-0.4, 1.7], [-0.75, 0.9]];
  for (const d of [0.14, -0.14]) for (let i = 1; i + 1 < slab.length; i++) b.quad(tilt(...slab[0], d), tilt(...slab[i], d), tilt(...slab[i + 1], d), lerp3(tilt(...slab[0], d), tilt(...slab[i + 1], d), 0.01), ROOF, NONE);
  slab.forEach((p, i) => { const e = slab[(i + 1) % slab.length]; b.quad(tilt(...p, 0.14), tilt(...e, 0.14), tilt(...e, -0.14), tilt(...p, -0.14), ROOF, NONE); });
  stoneTroll(b, [-1.35, 2.0, ground(-1.35, 2.0)], -S + 0.7, 1.75, rng, plain);
  strew(b, g, plain ? 3 : 12, [[-2.1, 0.8, 0.6], [2.7, 1.1, 0.7]]);
  if (!plain) for (let i = 0; i < 9; i++) { const x = (rng() - 0.4) * 2.2, y = 1.0 + rng() * 1.1, a = rng() * 3, z = ground(x, y) + 0.03; b.beam([x, y, z], [x + Math.cos(a) * 0.26, y + Math.sin(a) * 0.26, z + 0.03], 0.045, 0.045, GREEN); } // Knochen
} });

/** Die Trollhöhle östlich der Straße: schwere Steintür, halb aufgezogen, davor Töpfe und ein vergrabener Schatz. */
export const TROLL_E = [3558, 1020];
export const buildTrollHoard = wall({ name: "TROLL_E", at: TROLL_E, face: 90, sill: 0.85, mouth: [[-0.75, 0], [-0.82, 1.2], [-0.4, 1.75], [0.35, 1.8], [0.8, 1.25], [0.78, 0]], seed: 1022, deco(b, g) {
  const { sill, ground, rng, plain } = g, q = frameAt([0.85, 0.25, sill - 0.12], 0.45); // Tür in der Angel rechts
  const p = (u, z, d) => q(-d, u, z), leaf = [[0, 0], [1.4, 0], [1.4, 1.3], [1.0, 1.75], [0, 1.75]];
  for (const d of [0, 0.2]) for (let i = 1; i + 1 < leaf.length; i++) b.quad(p(...leaf[0], d), p(...leaf[i], d), p(...leaf[i + 1], d), lerp3(p(...leaf[0], d), p(...leaf[i + 1], d), 0.01), ROOF, NONE);
  leaf.forEach((u, i) => { const e = leaf[(i + 1) % leaf.length]; b.quad(p(...u, 0), p(...e, 0), p(...e, 0.2), p(...u, 0.2), ROOF, EDGE.SIDES); });
  strew(b, g, plain ? 3 : 12, [[-1.8, 0.9, 0.6], [2.2, 0.8, 0.6]]);
  if (plain) return;
  for (const [x, y, r] of [[-1.05, 1.15, 0.17], [-0.75, 1.45, 0.12], [-1.4, 1.4, 0.11]]) { const z = ground(x, y); b.loft([ring(7, r * 0.6, z - 0.04, { cx: x, cy: y }), ring(7, r, z + r * 0.7, { cx: x, cy: y }), ring(7, r * 0.75, z + r * 1.5, { cx: x, cy: y })], { stuff: ROCK, edge: NONE }).cap(ring(7, r * 0.75, z + r * 1.5, { cx: x, cy: y }), DARK); }
  shrubs(b, g, [[-2.2, 0.7, 0.25], [2.6, 0.9, 0.28], [-1.9, 1.6, 0.18], [1.9, 1.9, 0.2]]);
} });

/** Zwergenhallen der Blauen Berge: bewohnt, scharf geschnittenes Portal im Schiefer, Fenster mit Licht. */
export const BLAU = [2655, 1044.5];
export const buildBlueHalls = wall({ name: "BLAU", at: BLAU, face: 92, sill: 0.45, mouth: dwarf(1.9, 2.5, 0.3), seed: 1044, deco(b, g) {
  const { hole, sill, plain, ground } = g;
  frame(b, hole, sill, 0.52, 0.15, 0.5); frame(b, hole, sill, 0.24, 0.4, 0.74); // zwei Rahmen hintereinander
  for (const s of [-1, 1]) { block(b, s * 1.95, 0.5, sill - 0.5, 0.62, 0.75, 3.1); block(b, s * 1.95, 0.52, sill - 0.5, 0.82, 0.95, 0.85); block(b, s * 1.95, 0.5, sill + 2.6, 0.8, 0.9, 0.2); block(b, s * 1.95, 0.5, sill + 2.8, 0.45, 0.55, 0.26);
    const at = frameAt([s * 1.95, 0.5, sill], S); opening(b, at, 0, 0.375, 1.35, 0.2, 0.62, { stuff: WINDOW }); }
  const at = frameAt([0, 0.02, sill], S); // Torflügel, darüber ein Fenster
  for (const s of [-1, 1]) block(b, s * 0.46, 0.0, sill - 0.05, 0.86, 0.12, 1.75, ROCK);
  opening(b, at, 0, 0.05, 1.86, 0.7, 0.36, { stuff: WINDOW });
  for (let k = 0; k < (plain ? 1 : 3); k++) block(b, 0, 1.0 + k * 0.24, sill - 0.6, 2.6 + k * 0.5, 0.52, 0.55 - k * 0.15);
  strew(b, g, plain ? 2 : 10, [[-3.0, 1.0, 0.6], [3.0, 1.0, 0.6]]);
  if (plain) return;
  for (const s of [-1, 1]) brazier(b, [s * 1.6, 2.0, ground(s * 1.6, 2.0)], 0.75);
  shrubs(b, g, [[-3.3, 0.8, 0.26], [3.4, 0.9, 0.28], [2.8, 1.7, 0.18]]);
} });

/** Trümmer von Nogrod: das Tor steht schief, der Sturz ist gebrochen, Blöcke versperren den Eingang. */
export const NOGROD = [2668.5, 1006.5];
export const buildNogrod = wall({ name: "NOGROD", at: NOGROD, face: 80, sill: 1.6, mouth: [[-1.3, 0], [-1.35, 1.9], [-0.75, 2.6], [0.35, 2.9], [1.1, 1.95], [1.25, 0]], seed: 1006, deco(b, g) {
  const { hole, sill, rng, plain } = g;
  frame(b, hole.slice(0, 4), sill, 0.36, 0.2, 0.6); // links steht der Bogen noch, rechts nur der Pfostenrest
  block(b, 1.5, 0.45, sill - 0.5, 0.5, 0.6, 1.5); block(b, -2.05, 0.5, sill - 0.5, 0.62, 0.8, 3.3); block(b, -2.05, 0.52, sill - 0.5, 0.85, 1.0, 0.8);
  { const at = (u, v, z) => [1.0 + u * 0.8, 0.9 + v, sill + 0.15 + (u + 0.9) * 0.62 + z], c = [[-0.95, -0.2], [0.95, -0.2], [0.95, 0.2], [-0.95, 0.2]]; b.loft([c.map(([u, v]) => at(u, v, 0)), c.map(([u, v]) => at(u, v, 0.4))], { stuff: ROOF, edge: EDGE.ALL }).cap(c.map(([u, v]) => at(u, v, 0.4)), ROOF); } // der Sturz lehnt am Pfosten
  for (const [x, y, z, r] of [[-0.55, 0.5, 0, 0.5], [0.3, 0.55, 0, 0.55], [-0.1, 0.3, 0.45, 0.42], [0.75, 0.2, 0.4, 0.4], [-0.8, 0.95, -0.1, 0.32]]) boulder(b, [x, y, sill + z - 0.08], r, rng, rng() < 0.5 ? ROOF : STONE);
  strew(b, g, plain ? 4 : 18, [[-0.4, 1.7, 1.0], [2.2, 1.3, 0.8], [-2.6, 1.3, 0.7]], ROOF, 0.28);
  if (!plain) shrubs(b, g, [[-2.9, 1.1, 0.26], [2.7, 0.9, 0.24], [-1.5, 1.5, 0.18]]);
} });

/** Stufen von Belegost: eine Treppe an der Wand empor, die an einem Absatz endet, daneben leere Fensterhöhlen. */
export const BELEGOST = [2651.5, 843.5];
export const buildBelegost = wall({ name: "BELEGOST", at: BELEGOST, face: 82, sill: 0.7, mouth: dwarf(1.25, 1.8, 0.3), seed: 843, side: 2.4, up: 1.9, lean: 0.3, deco(b, g) {
  const { hole, sill, plain, ground, flank } = g, n = plain ? 5 : 11, front = (x, z) => Math.min(0.75, Math.max(flank(x, z), -0.6) + 0.25);
  frame(b, hole, sill, 0.26, 0.2, 0.5);
  for (const [x, z] of plain ? [[-1.3, 2.5], [0, 2.75]] : [[-2.15, 1.5], [-1.3, 2.5], [0, 2.75]]) { // Fensterhöhlen
    const y = front(x, sill + z), c = dwarf(0.52, 0.8).map(([u, h]) => [u + x, h + sill + z]); frame(b, c, sill + z, 0.13, y - 0.3, y + 0.12); plate(b, c, y - 0.02, DARK);
  }
  for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = 0.95 + t * 2.5, z = sill + (t + 0.5 / n) * 2.3; block(b, x, 0.55 - t * 0.15, sill - 0.9, 2.5 / n + 0.02, 0.85, z - sill + 0.9, ROOF, S, plain ? NONE : EDGE.ENDS); }
  block(b, 3.75, 0.2, sill - 0.9, 0.62, 1.1, 3.2); // Absatz ohne Ziel
  strew(b, g, plain ? 3 : 12, [[-2.0, 1.2, 0.8], [2.3, 1.6, 0.8]], ROOF);
  if (!plain) { for (const s of [-1, 1]) block(b, s * 0.95, 1.35, ground(s * 0.95, 1.35) - 0.2, 0.3, 0.3, s < 0 ? 0.95 : 0.55); shrubs(b, g, [[-2.9, 1.0, 0.24], [1.6, 1.5, 0.2], [-1.3, 1.5, 0.16]]); }
} });

/* ---------- Frei Stehendes auf dem Boden ---------- */

/** Mallorn: heller Stamm, lockere goldene Krone. ROOF Laub, WALL Rinde. */
function mallorn(b, [x, y, z], high, rng, plain) {
  const n = plain ? 5 : 7, first = b.data.length; b.loft([[1.5, -0.12], [1, 0.05], [0.8, 0.35], [0.5, 0.75]].map(([k, t]) => ring(n, high * 0.035 * k, z + high * t, { cx: x, cy: y })), { stuff: WALL, edge: NONE });
  const m = plain ? 3 : 6, turn = rng() * TAU, puffs = [[0, 0, 0.88, 0.17]];
  for (let k = 0; k < m; k++) { const a = turn + (k / m) * TAU + rng() * 0.4, up = 0.6 + (k % 2) * 0.14 + rng() * 0.05; puffs.push([Math.cos(a) * 0.17, Math.sin(a) * 0.17, up, 0.13 + rng() * 0.04]); }
  if (!plain) for (const [u, v, h] of puffs.slice(1)) b.beam([x, y, z + high * (h - 0.22)], [x + u * high, y + v * high, z + high * h], high * 0.014, high * 0.014, WALL);
  puffs.forEach(([u, v, h, r], k) => ball(b, [x + u * high, y + v * high, z + h * high], r * high * (plain ? 1.25 : 1), rng, { stuff: ROOF, flat: 0.75, n: plain ? 5 : 7, m: 3 }));
  rounded(b, first, 0.25);
}
/** Baum ohne Laub, schneeweiße Rinde, schön gewachsen. */
function bare(b, [x, y, z], high, rng, plain) {
  const twig = (p, a, l, r, up) => { const q = [p[0] + Math.cos(a) * l * 0.55, p[1] + Math.sin(a) * l * 0.55, p[2] + l * up]; b.loft([ring(3, r, p[2], { cx: p[0], cy: p[1] }), ring(3, r * 0.45, q[2], { cx: q[0], cy: q[1] })], { stuff: WALL, edge: NONE }); return q; };
  b.loft([[1.5, -0.12], [1, 0.05], [0.55, 0.7]].map(([k, t]) => ring(5, high * 0.042 * k, z + high * t, { cx: x, cy: y })), { stuff: WALL, edge: NONE });
  const n = plain ? 4 : 8, turn = rng() * TAU; for (let k = 0; k < n; k++) { const a = turn + k * 2.4, q = twig([x, y, z + high * (0.36 + 0.38 * (k / n))], a, high * (0.42 - 0.18 * (k / n)), high * 0.026, 0.85); if (!plain) for (const s of [-0.7, 0.7]) twig(q, a + s, high * 0.19, high * 0.015, 0.8); }
}
/** Cerin Amroth: Der Hügel ist das Gelände selbst. Außen ein Ring weißer kahler Bäume, innen Mellyrn in Gold, in der Mitte der hohe Baum mit dem Flett. */
export const CERIN = [3800, 1302];
const cerinLand = landAt("CERIN", CERIN);
export function buildCerinAmroth(plain = false) {
  const b = new Solid(), rng = dice(1302);
  const put = (a, r) => { const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.95; return [x, y, cerinLand(x, y)]; };
  for (let i = 0; i < 13; i++) { if (i === 3) continue; bare(b, put((i / 13) * TAU + (rng() - 0.5) * 0.16, 4.0 + rng() * 0.35), 2.1 + rng() * 0.5, rng, plain); } // nach Süden eine Lücke für den Weg
  for (let i = 0; i < 8; i++) mallorn(b, put((i / 8) * TAU + 0.2 + (rng() - 0.5) * 0.16, 2.15 + rng() * 0.25), 2.7 + rng() * 0.5, rng, plain);
  const top = put(0, 0), z = top[2]; mallorn(b, top, 4.9, rng, plain);
  const deck = (r, h) => ring(plain ? 6 : 12, r, z + h); b.loft([deck(0.62, 2.42), deck(0.72, 2.5)], { stuff: ROCK, edge: NONE }).cap(deck(0.72, 2.5), ROCK); // das weiße Flett
  if (plain) return b;
  b.beam([0.3, 0.75, z - 0.1], [0.16, 0.34, z + 2.45], 0.03, 0.03, ROCK).beam([0.48, 0.7, z - 0.1], [0.34, 0.3, z + 2.45], 0.03, 0.03, ROCK);
  for (let i = 1; i < 12; i++) { const t = i / 12, y = 0.72 - t * 0.4, x = 0.39 - t * 0.14; b.beam([x - 0.09, y, z + t * 2.45], [x + 0.09, y, z + t * 2.45], 0.025, 0.025, ROCK); }
  for (let i = 0; i < 70; i++) { const p = put(rng() * TAU, 0.6 + rng() * 4.6); b.box([p[0], p[1], p[2]], rng() * 3, 0.05, 0.05, 0.1, { stuff: i % 3 ? WALL : ROOF, edge: NONE }); } // Elanor und Niphredil
  return b;
}

/** Gräber der Bergmenschen: drei Hügel, einer steht offen. */
export const GRAEBER = [3606, 744];
export function buildHillGraves(plain = false) {
  const b = new Solid(), rng = dice(734), slab = (x, y, a, w, h, lean = 0.1) => { const at = frameAt([x, y, 0], a); b.loft([[1, -0.2, 0], [0.95, h * 0.6, lean * 0.6], [0.6, h, lean]].map(([k, z, v]) => [[-w / 2, -0.09], [w / 2, -0.09], [w / 2, 0.09], [-w / 2, 0.09]].map(([u, q]) => at(u * k, q + v, z))), { stuff: STONE, edge: plain ? NONE : EDGE.SIDES }); const c = [[-w / 2, -0.09], [w / 2, -0.09], [w / 2, 0.09], [-w / 2, 0.09]].map(([u, q]) => at(u * 0.6, q + lean, h)); b.cap(c, STONE); };
  mound(b, [-1.9, -0.9, 0], 2.0, 1.75, 0.95, { plain }); mound(b, [1.9, -1.3, 0], 1.75, 1.5, 0.8, { turn: 0.4, plain }); mound(b, [0.75, 1.7, 0], 1.6, 1.4, 0.72, { turn: -0.3, plain });
  // offene Kammer im größten Hügel: zwei Tragsteine, Deckstein, Schwarz dahinter
  const at = frameAt([-1.75, 0.35, 0], S + 0.1); for (const s of [-1, 1]) b.box(at(s * 0.42, -0.1, -0.2), S + 0.1, 0.24, 0.85, 0.95, { stuff: STONE, edge: EDGE.SIDES }); b.box(at(0, -0.12, 0.72), S + 0.1, 1.35, 0.95, 0.2, { stuff: STONE, edge: EDGE.ALL });
  opening(b, at, 0, 0.05, 0, 0.62, 0.72); slab(-0.75, 1.0, 0.7, 0.6, 0.35, 0.45);
  slab(1.6, 0.2, S - 0.2, 0.42, 1.05, -0.14); slab(0.6, 3.15, S + 0.15, 0.38, 0.9, 0.16); slab(-3.6, 0.5, S + 0.4, 0.36, 0.8, -0.2);
  if (plain) return b;
  for (let i = 0; i < 24; i++) { const [cx, cy, r] = [[-1.9, -0.9, 1.9], [1.9, -1.3, 1.6], [0.75, 1.7, 1.45]][i % 3], a = rng() * TAU; if (i % 3 === 0 && Math.abs(a - S) < 0.6) continue; boulder(b, [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.88, 0], 0.1 + rng() * 0.12, rng, STONE); }
  for (const [x, y] of [[-3.2, -2.0], [3.4, 0.1], [2.4, 2.4], [-0.4, 3.0]]) bush(b, [x, y, -0.03], 0.18 + rng() * 0.1, rng, ROCK);
  return b;
}

/** Schmiederuine in Eregion: schlanke weiße Bögen, die kalte Esse, Stechpalmen. */
export const EREGION = [3443.5, 1265];
export function buildEregionForge(plain = false) {
  const b = new Solid(), rng = dice(1265);
  for (const [x, y, a, upto] of [[-1.05, -1.1, S, 1], [0.55, -1.1, S, 1], [1.75, 0.1, 0, 0.62], [-1.9, 0.25, 0, 1]]) freeArch(b, frameAt([x, y, 0], a), 1.25, 2.1, { spitz: true, thick: 0.17, deep: 0.26, upto, plain });
  ragged(b, [[-1.9, -1.1, 0, 0.9], [-1.9, -0.45, 0, 0.55]], { thick: 0.24, rng, plain }); ragged(b, [[1.3, -1.1, 0, 1.1], [1.85, -1.1, 0, 0.7], [1.85, -0.6, 0, 0.35]], { thick: 0.24, rng, plain }); ragged(b, [[-1.9, 0.95, 0, 0.5], [-1.9, 1.5, 0, 0.3], [-1.0, 1.55, 0, 0.18]], { thick: 0.24, rng, plain });
  // Esse mit Rauchfang, davor der Amboss
  b.box([-0.25, -0.62, -0.1], S, 1.0, 0.65, 0.55, { stuff: WALL, edge: EDGE.SIDES }); b.box([-0.25, -0.58, 0.44], S, 0.66, 0.4, 0.02, { stuff: DARK, edge: NONE });
  const flue = (w, d, z, y) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [-0.25 + u, y + v, z]); b.loft([flue(0.48, 0.3, 1.05, -0.68), flue(0.2, 0.17, 1.55, -0.82), flue(0.18, 0.15, 2.5, -0.84)], { stuff: STONE, edge: EDGE.SIDES }).cap(flue(0.18, 0.15, 2.5, -0.84), DARK); for (const s of [-1, 1]) b.box([-0.25 + s * 0.4, -0.86, 0.4], S, 0.1, 0.12, 0.7, { stuff: STONE, edge: NONE });
  b.box([0.35, 0.35, -0.1], 0.6, 0.26, 0.2, 0.32, { stuff: ROOF, edge: NONE }).box([0.35, 0.35, 0.2], 0.6, 0.46, 0.18, 0.12, { stuff: ROOF, edge: EDGE.SIDES });
  for (const [x, y, h] of plain ? [[-2.6, -1.6, 1.8], [2.5, 0.9, 1.6]] : [[-2.6, -1.6, 1.8], [2.6, 0.95, 1.6], [2.4, -1.75, 1.4], [-2.6, 1.6, 1.3]]) evergreen(b, [x, y, 0], h, rng, { leaf: ROCK, plain });
  if (plain) return b;
  fallen(b, [0.5, 1.5, 0], 0.25, 1.5, 0.13, rng); for (let i = 0; i < 14; i++) boulder(b, [(rng() - 0.5) * 4.6, (rng() - 0.4) * 3.6, 0], 0.07 + rng() * 0.11, rng, STONE);
  for (const [x, y] of [[-1.3, 2.0], [1.5, 1.7], [2.1, -0.8]]) bush(b, [x, y, -0.03], 0.18 + rng() * 0.08, rng, ROCK);
  return b;
}

/** Königsgruft: verwitterter Marmorbogen über einem leeren Grabstein, zwei Säulenstümpfe. */
export const GRUFT = [3172.5, 918.5];
export function buildKingsTomb(plain = false) {
  const b = new Solid(), rng = dice(916), z = 0.2;
  for (const [w, d, h] of [[2.5, 1.9, 0.1], [2.0, 1.45, 0.22]]) b.box([0, 0, z - 0.4], S, w, d, h + 0.4, { stuff: WALL, edge: plain ? NONE : EDGE.ALL });
  freeArch(b, frameAt([0, -0.35, z + 0.2], S), 1.35, 1.95, { thick: 0.27, deep: 0.42, plain }); for (const s of [-1, 1]) b.box([s * 0.82, -0.35, z + 0.2], S, 0.42, 0.56, 0.24, { stuff: STONE, edge: EDGE.SIDES });
  b.box([0, 0.22, z + 0.2], S, 0.56, 0.95, 0.3, { stuff: STONE, edge: EDGE.SIDES }).box([0.05, 0.22, z + 0.5], S + 0.12, 0.68, 1.06, 0.1, { stuff: WALL, edge: EDGE.ALL }); // verschobene Platte
  for (const [x, y, h] of [[-1.05, 0.62, 0.85], [1.05, 0.62, 0.45]]) column(b, [x, y, z + 0.1], 0.13, h, { cap: false, plain });
  if (plain) return b;
  fallen(b, [1.5, 1.0, 0.1], 0.5, 1.0, 0.12, rng); for (let i = 0; i < 10; i++) { const a = rng() * TAU; boulder(b, [Math.cos(a) * (1.5 + rng() * 0.6), Math.sin(a) * (1.2 + rng() * 0.5), 0.1], 0.07 + rng() * 0.1, rng, STONE); }
  for (const [x, y] of [[-1.5, -0.9], [1.6, -0.7], [-1.6, 0.9], [0.6, 1.4]]) bush(b, [x, y, 0.05], 0.15 + rng() * 0.09, rng, ROCK);
  return b;
}

/** Lager der Lossoth: halbrunde Schneehütten mit Kriechgang, ein Schlitten, ein Gestell zum Trocknen. */
export const LOSSOTH = [3037, 584];
export function buildLossothCamp(plain = false) {
  const b = new Solid(), rng = dice(585), z = 0.25;
  for (const [x, y, r, a] of [[-0.3, -1.5, 1.05, S], [-2.2, 0.1, 0.85, 0.5], [2.0, -0.4, 0.9, 2.5], [-1.0, 1.9, 0.72, -0.4], [1.5, 1.8, 0.78, 3.6]]) {
    const first = b.data.length, n = plain ? 8 : 16, m = plain ? 3 : 6, cut = (t) => ring(n, r * Math.cos(t) ** 0.85, z + r * 0.82 * Math.sin(t), { cx: x, cy: y, rot: a }), rows = [ring(n, r * 1.12, z - 0.5, { cx: x, cy: y, rot: a }), ...Array.from({ length: m }, (_, k) => cut((k / m) * S * 0.97))];
    b.loft(rows, { stuff: STONE, edge: NONE }).cap(rows.at(-1), STONE); rounded(b, first, 0.3);
    const at = frameAt([x, y, z], a), arc = (v, k) => Array.from({ length: 7 }, (_, i) => { const w = (i / 6) * Math.PI; return at(Math.cos(w) * r * 0.42 * k, v, Math.sin(w) * r * 0.55 * k); }), g0 = arc(r * 0.7, 1), g1 = arc(r * 1.4, 1), in1 = arc(r * 1.405, 0.7);
    for (let i = 0; i < 6; i++) b.quad(g1[i], g1[i + 1], g0[i + 1], g0[i], STONE, NONE); for (let i = 1; i < 6; i++) { b.quad(g1[0], g1[i], g1[i + 1], lerp3(g1[0], g1[i + 1], 0.01), WALL, NONE); b.quad(in1[0], in1[i], in1[i + 1], lerp3(in1[0], in1[i + 1], 0.01), WINDOW, NONE); }
  }
  if (plain) return b;
  { const q = frameAt([0.35, 0.75, z], 0.3); for (const s of [-0.16, 0.16]) b.beam(q(s, -0.55, 0.03), q(s, 0.5, 0.03), 0.04, 0.05, ROCK).beam(q(s, 0.5, 0.03), q(s, 0.72, 0.24), 0.04, 0.05, ROCK); for (let i = 0; i < 5; i++) b.beam(q(-0.2, -0.45 + i * 0.22, 0.13), q(0.2, -0.45 + i * 0.22, 0.13), 0.09, 0.03, ROCK); b.box(q(0, -0.15, 0.16), 0.3, 0.3, 0.5, 0.18, { stuff: ROOF, edge: NONE }); } // Schlitten mit Fellen
  for (const x of [2.9, 3.7]) b.beam([x, 1.0, z - 0.2], [x, 1.0, z + 0.75], 0.05, 0.05, ROCK); b.beam([2.8, 1.0, z + 0.7], [3.8, 1.0, z + 0.7], 0.04, 0.04, ROCK); for (const x of [3.05, 3.3, 3.55]) b.quad([x - 0.08, 1.01, z + 0.3], [x + 0.08, 1.01, z + 0.3], [x + 0.09, 1.01, z + 0.7], [x - 0.09, 1.01, z + 0.7], ROOF, NONE);
  for (let i = 0; i < 9; i++) { const a = rng() * TAU, r = 2.9 + rng() * 0.8; ball(b, [Math.cos(a) * r, Math.sin(a) * r * 0.85, z - 0.06], 0.16 + rng() * 0.12, rng, { stuff: STONE, flat: 0.5, n: 6, m: 3 }); }
  return b;
}

/** Schmiede in Bruchtal, in der Andúril entsteht: offene Halle auf schlanken Säulen, helles Feuer. */
export const SCHMIEDE = [3658, 1077.3];
export function buildAndurilForge(plain = false) {
  const b = new Solid(), rng = dice(1082), land = landAt("SCHMIEDE", SCHMIEDE), z = Math.max(land(-0.9, 0.7), land(0.9, 0.7), land(0, 0)) + 0.06, eave = z + 1.4;
  b.box([0, 0, z - 1.0], S, 2.3, 1.6, 1.0, { stuff: STONE, edge: plain ? NONE : EDGE.ALL });
  for (const x of [-0.95, 0, 0.95]) for (const y of [-0.62, 0.62]) if (x || y < 0) column(b, [x, y, z], 0.055, 1.4, { plain });
  const slope = b.data.length, half = (s) => { for (let k = 0; k < 3; k++) { const p = (t) => [s * (1.0 - t) * 0.98, eave + 0.85 * t ** 1.5]; const [y0, z0] = p(k / 3), [y1, z1] = p((k + 1) / 3); b.quad([-1.35, y0, z0], [1.35, y0, z0], [1.25 - k * 0.04, y1, z1], [-1.25 + k * 0.04, y1, z1], ROOF, NONE); } }; half(-1); half(1); rounded(b, slope, 0.4); // geschwungenes Dach
  b.box([-0.55, -0.3, z], S, 0.75, 0.5, 0.42, { stuff: WALL, edge: EDGE.SIDES }).box([-0.55, -0.42, z + 0.42], S, 0.42, 0.26, 1.75, { stuff: WALL, edge: EDGE.SIDES });
  const at = frameAt([-0.55, -0.05, z], S); opening(b, at, 0, 0.012, 0.1, 0.4, 0.28, { shape: "bogen", stuff: FIRE }); b.box([-0.55, -0.12, z + 0.42], S, 0.56, 0.2, 0.05, { stuff: FIRE, edge: NONE });
  b.box([0.35, 0.05, z], S, 0.2, 0.18, 0.24, { stuff: ROCK, edge: NONE }).box([0.35, 0.05, z + 0.24], S, 0.44, 0.15, 0.1, { stuff: ROCK, edge: EDGE.SIDES }); b.beam([0.12, 0.06, z + 0.345], [0.72, 0.03, z + 0.345], 0.05, 0.015, WINDOW); // Amboss, darauf die Klinge
  if (!plain) { for (const [x, y, r] of [[-1.5, 0.9, 0.2], [1.5, 0.75, 0.22], [1.45, -0.9, 0.24], [-1.55, -0.7, 0.2]]) bush(b, [x, y, land(x, y) - 0.05], r, rng, GREEN); tree(b, [1.95, -0.2, land(1.95, -0.2)], 1.15, rng); tree(b, [-1.95, -0.1, land(-1.95, -0.1)], 1.0, rng); }
  return b;
}

/* ---------- Auf den Höhen ---------- */

/** Reste einer Mauer, deren Fuß dem Gelände folgt: Punkte [x, y, Höhe über dem Boden]. */
const remnant = (b, land, pts, opts) => ragged(b, pts.map(([x, y, h]) => { const z = land(x, y); return [x, y, z - 0.5, z + h]; }), opts);

/** Turm von Rhudaur: eckiger Bergfried mit ausgebrochener Krone, daran ein Stück Ringmauer. */
export const RHUDAUR = [3651.5, 993];
export function buildRhudaurTower(plain = false) {
  const b = new Solid(), rng = dice(990), land = landAt("RHUDAUR", RHUDAUR), z = land(0, 0) - 0.3;
  stump(b, [0, 0, z], 1.25, 4.1, { low: 2.2, turn: -2.2, sides: 4, rot: Math.PI / 4 + 0.15, wall: 0.3, sink: 2.4, slits: plain ? [] : [[S + 0.15, 1.5, 0.17, 0.5], [0.15, 1.8, 0.17, 0.5], [S + 0.15, 0.2, 0.42, 0.8]], belts: [0.62], rng, plain });
  remnant(b, land, [[1.0, 0.3, 1.3], [2.0, 0.6, 0.9], [2.9, 0.2, 0.55], [3.5, -0.4, 0.2]], { thick: 0.34, rng, plain }); remnant(b, land, [[-1.0, 0.4, 1.0], [-1.9, 0.9, 0.7], [-2.6, 0.7, 0.2]], { thick: 0.34, rng, plain });
  for (let i = 0; i < (plain ? 4 : 18); i++) { const a = rng() * TAU, r = 1.3 + rng() * 1.6, x = Math.cos(a) * r, y = Math.sin(a) * r; boulder(b, [x, y, land(x, y)], 0.1 + rng() * 0.17, rng, STONE); }
  if (!plain) for (const [x, y] of [[-1.5, 1.4], [1.7, 1.3], [2.6, -0.7], [-2.2, -0.6]]) bush(b, [x, y, land(x, y) - 0.06], 0.18 + rng() * 0.1, rng, GREEN);
  return b;
}

/** Leerer Wachturm Angmars: schlank, schwarz, mit Hörnern an der Krone, das Tor steht offen. */
export const WACHT = [3640.5, 726.5];
export function buildAngmarWatch(plain = false) {
  const b = new Solid(), rng = dice(728), land = landAt("WACHT", WACHT), z = land(0, 0) - 0.5, n = 6, at = (r, h) => ring(n, r, z + h, { rot: 0.3 });
  b.loft([at(1.35, -2.6), at(1.15, 0.3), at(0.86, 0.7), at(0.72, 3.4), at(1.02, 3.75), at(1.02, 4.1), at(0.86, 4.1), at(0.84, 3.85)], { stuff: STONE, edge: plain ? NONE : EDGE.ALL }).cap(at(0.84, 3.85), DARK);
  for (let i = 0; i < n; i++) { if (i === 2) continue; const a = 0.3 + (i / n) * TAU; fang(b, [Math.cos(a) * 0.93, Math.sin(a) * 0.93, z + 4.05], a, i % 2 ? 0.75 : 1.05, 0.15, 0.22, { stuff: STONE, plain }); }
  const q = frameAt([0, 0, z], S + 0.05); opening(b, q, 0, 0.86, 0.45, 0.42, 0.95, { shape: "bogen" }); if (!plain) for (const [a, h] of [[S, 2.3], [0.3, 2.7], [Math.PI, 2.1], [-S, 2.5]]) opening(b, frameAt([0, 0, z], a), 0, 0.76, h, 0.13, 0.5);
  remnant(b, land, [[0.9, 0.5, 0.8], [1.7, 1.0, 0.35]], { thick: 0.3, rng, plain }); remnant(b, land, [[-0.9, 0.5, 0.9], [-1.7, 0.9, 0.3]], { thick: 0.3, rng, plain });
  for (let i = 0; i < (plain ? 3 : 14); i++) { const a = rng() * TAU, r = 1.3 + rng() * 1.1, x = Math.cos(a) * r, y = Math.sin(a) * r; boulder(b, [x, y, land(x, y)], 0.1 + rng() * 0.16, rng, STONE); }
  return b;
}

/** Wachturm der Wetterberge: runder Turm Arnors, halb eingestürzt, auf einer Kuppe des Kamms. */
export const VORPOSTEN = [3296, 998.5];
export function buildWeatherPost(plain = false) {
  const b = new Solid(), rng = dice(996), land = landAt("VORPOSTEN", VORPOSTEN), z = land(0, 0) - 0.4;
  stump(b, [0, 0, z], 1.05, 3.0, { low: 1.1, turn: -0.6, sides: 12, wall: 0.28, sink: 2.2, slits: plain ? [] : [[S, 0.35, 0.36, 0.7], [0.2, 1.5, 0.15, 0.42]], belts: [0.9], rng, plain });
  remnant(b, land, [[-1.0, 0.5, 0.6], [-1.9, 0.8, 0.45], [-2.5, 0.3, 0.15]], { thick: 0.28, rng, plain });
  for (let i = 0; i < (plain ? 4 : 18); i++) { const a = rng() * TAU, r = 1.15 + rng() * 1.5, x = Math.cos(a) * r, y = Math.sin(a) * r; boulder(b, [x, y, land(x, y)], 0.09 + rng() * 0.15, rng, STONE); }
  if (!plain) for (const [x, y] of [[1.4, 1.0], [-1.4, -0.9], [0.4, 1.7], [2.1, -0.4]]) bush(b, [x, y, land(x, y) - 0.05], 0.16 + rng() * 0.09, rng, GREEN);
  return b;
}

/** Horst der Adler: eine schräge Felsplatte ragt aus dem Grat, hinten eine Zacke, vorn das Nest aus Ästen. */
export const HORST = [3847, 981];
export function buildEyrie(plain = false) {
  const b = new Solid(), rng = dice(986), noise = noiseOf(dice(987)), land = landAt("HORST", HORST), z = land(0, 0), first = b.data.length, n = plain ? 9 : 18;
  // Umriss der Platte: breit am Grat, nach Osten schmaler, der Rand gebrochen
  const rim = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, k = 1 + 0.3 * noise(Math.cos(a) * 2.1 + 9, Math.sin(a) * 2.1 + 4); return [Math.cos(a) * 2.2 * k + 0.45, Math.sin(a) * 1.35 * k]; });
  const cut = (k, h, dx, tilt = 0) => rim.map(([x, y]) => [(x - 0.45) * k + dx, y * k, z + h + (x * 0.16 - y * 0.05) * tilt + 0.12 * noise(x * 2 + h, y * 2)]), top = cut(0.96, 0.62, 0.45, 1);
  b.loft([cut(1.15, -2.4, -0.1), cut(0.8, -0.7, 0), cut(0.86, 0, 0.2, 0.6), cut(1, 0.34, 0.45, 1), top], { stuff: STONE, edge: NONE }).cap(top, STONE);
  const spike = (x, y, r, h, lean) => { const at = (k, t) => ring(6, r * k, z + 0.2 + h * t, { cx: x + lean * t, cy: y, rot: x * 5 }).map(([p, q, w], i) => [p + 0.2 * r * noise(i * 1.7, t * 3 + x), q + 0.2 * r * noise(i * 1.3 + 30, t * 3), w]); b.loft([at(1.2, -0.4), at(0.95, 0.35), at(0.6, 0.75), at(0.1, 1)], { stuff: STONE, edge: NONE }); };
  spike(-1.15, -0.25, 0.75, 1.9, -0.15); spike(-0.55, -0.95, 0.5, 1.15, 0.05); spike(-1.5, 0.6, 0.45, 0.95, -0.1);
  rounded(b, first, 0.7);
  const [cx, cy, h0] = [1.05, 0.05, z + 0.78], round = (r, h) => ring(plain ? 7 : 11, r, h0 + h, { cx, cy }).map(([x, y, w], i) => [x, y * 0.85, w + 0.06 * Math.sin(i * 2.4)]);
  b.loft([round(0.62, -0.12), round(0.82, 0.1), round(0.78, 0.2), round(0.5, 0.16), round(0.3, 0.06)], { stuff: ROCK, edge: NONE }).cap(round(0.3, 0.06), ROOF);
  if (!plain) for (let i = 0; i < 80; i++) { const a = rng() * TAU, r = 0.58 + rng() * 0.32, t = a + S + (rng() - 0.5) * 1.1, l = 0.24 + rng() * 0.3, h = h0 - 0.06 + rng() * 0.28, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.85; b.beam([x - Math.cos(t) * l, y - Math.sin(t) * l, h], [x + Math.cos(t) * l, y + Math.sin(t) * l, h + (rng() - 0.4) * 0.14], 0.045, 0.045, i % 3 ? ROCK : ROOF); }
  if (!plain) for (const [x, y, h] of [[-2.2, 0.9, 0.8], [2.5, 1.2, 0.7], [-1.9, -1.4, 0.75]]) fir(b, [x, y, land(x, y) - 0.1], h, rng, GREEN);
  return b;
}

/** Turm auf dem Silberzinken: aus dem Gipfelfels gehauen, die Krone zertrümmert, Schnee auf den Mauern. ROCK Schnee. */
export const DURIN = [3709, 1331];
export function buildDurinsTower(plain = false) {
  const b = new Solid(), rng = dice(1331), land = landAt("DURIN", DURIN), z = land(0, 0) - 0.5;
  stump(b, [0, 0, z], 1.0, 3.3, { low: 1.7, turn: 0.5, sides: 10, wall: 0.28, sink: 3.4, slits: plain ? [] : [[S, 0.55, 0.42, 0.85], [Math.PI, 1.7, 0.15, 0.45], [S - 0.7, 2.0, 0.15, 0.4]], belts: [0.6], rng, plain });
  for (let i = 0; i < (plain ? 4 : 16); i++) { const a = rng() * TAU, r = 1.2 + rng() * 1.5, x = Math.cos(a) * r, y = Math.sin(a) * r; boulder(b, [x, y, land(x, y)], 0.1 + rng() * 0.2, rng, STONE); }
  for (let i = 0; i < (plain ? 3 : 8); i++) { const a = 0.4 + (i / 8) * TAU, x = Math.cos(a) * 1.3, y = Math.sin(a) * 1.2; ball(b, [x, y, land(x, y) - 0.02], 0.28 + rng() * 0.16, rng, { stuff: ROCK, flat: 0.45, n: 6, m: 3 }); } // Schneewehen am Fuß
  return b;
}

/** Schattenbachtreppe: ausgetretene Stufen am Ostufer des Bachs, zwei Absätze, oben zwei alte Pfeiler. */
export const STUFEN = [3714, 1285.5];
export function buildDimrillStair(plain = false) {
  const b = new Solid(), rng = dice(1282), land = landAt("STUFEN", STUFEN), way = [[-0.9, -3.0], [-0.55, -1.7], [0.2, -0.3], [0.75, 1.0], [1.55, 2.6]], n = plain ? 9 : 24;
  const spot = (t) => { const k = Math.min(way.length - 2, Math.floor(t * (way.length - 1))), f = t * (way.length - 1) - k; return [way[k][0] + (way[k + 1][0] - way[k][0]) * f, way[k][1] + (way[k + 1][1] - way[k][1]) * f, Math.atan2(way[k + 1][1] - way[k][1], way[k + 1][0] - way[k][0])]; };
  let low = Infinity;
  for (let i = 0; i < n; i++) {
    const [x, y, a] = spot((i + 0.5) / n), rest = !plain && (i % 8 === 0); low = Math.min(low, land(x, y) + 0.1); // nie wieder bergauf
    b.box([x, y, low - 0.6], a, rest ? 1.25 : 0.95 + rng() * 0.12, 6.0 / n + 0.06, 0.6, { stuff: STONE, edge: plain ? NONE : EDGE.ENDS });
    if (!plain && i % 3 === 1) for (const s of [-1, 1]) if (rng() < 0.7) { const p = x - Math.sin(a) * s * 0.66, q = y + Math.cos(a) * s * 0.66; b.box([p, q, land(p, q) - 0.2], a + (rng() - 0.5) * 0.3, 0.2, 0.42, 0.36 + rng() * 0.16, { stuff: STONE, edge: NONE }); } // Randsteine
  }
  for (const [x, y, h] of [[-1.65, -2.85, 1.35], [-0.15, -3.0, 0.75]]) { const z = land(x, y); b.box([x, y, z - 0.3], S, 0.44, 0.44, 0.52, { stuff: STONE, edge: EDGE.ALL }).box([x, y, z + 0.2], S, 0.3, 0.3, h, { stuff: STONE, edge: EDGE.SIDES }); if (h > 1) b.box([x, y, z + 0.2 + h], S, 0.42, 0.42, 0.14, { stuff: STONE, edge: EDGE.ALL }); }
  for (let i = 0; i < (plain ? 3 : 12); i++) { const [x, y, a] = spot(rng()), s = 0.95 + rng() * 0.4, p = x - Math.sin(a) * s, q = y + Math.cos(a) * s * (rng() < 0.75 ? -1 : 1); boulder(b, [p, q, land(p, q)], 0.09 + rng() * 0.14, rng, STONE); }
  if (!plain) for (const [x, y, h] of [[1.5, -0.7, 1.1], [2.5, 1.2, 1.3], [0.7, -2.6, 0.9]]) fir(b, [x, y, land(x, y) - 0.1], h, rng, GREEN);
  return b;
}
