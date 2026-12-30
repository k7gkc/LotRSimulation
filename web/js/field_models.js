/**
 * Modelle der Landschaft (field_models.js): Bäume, Höfe, Hecken, Felsen. Jedes gibt es einmal, field_layer.js zeigt es an vielen
 * Stellen in eigener Größe, Drehung und Farbe. Maße in Daten-Pixeln, der Fuß liegt bei 0. Ecken wie in solid_kit.js. Kronen und
 * Felsen haben an jeder Ecke eine eigene Richtung, damit sie rund wirken und nicht wie Kristalle.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { boulderMesh } from "./field_boulder.js";
import { RELICS } from "./field_relics.js";
import { WATER_MODELS } from "./field_water.js";

/** Stoffe, die es nur hier gibt. Die Farben dazu stehen in field_layer.js. */
export const SOIL = 9, HAY = 10, GOLD = 11, MIRK = 12, JUNGLE = 13, SNOWY = 14, TURF = 15, CLAY = 16, SLATE = 17, SILVER = 18, NEEDLE = 19, BLADE = 20;
const { STONE, ROCK, DARK, ROOF, GREEN } = STUFF;

/** Unregelmäßiger Ballen. wild: so weit weicht der Halbmesser ab. flat: Höhe zu Breite. */
function ball(b, [cx, cy, cz], r, { n = 7, m = 5, wild = 0.16, flat = 0.85, stuff = GREEN, rng, low = -0.75 } = {}) {
  const rows = [];
  for (let j = 0; j <= m; j++) {
    const t = Math.asin(low) + ((Math.PI / 2 - Math.asin(low)) * j) / m, tip = j === m, swell = 1 + (rng() - 0.5) * wild;
    rows.push(Array.from({ length: n }, (_, i) => { const a = ((i + (j % 2) / 2) / n) * Math.PI * 2, q = r * (tip ? 1 : swell + (rng() - 0.5) * wild), d = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), Math.sin(t)]; return { p: [cx + d[0] * q, cy + d[1] * q, cz + d[2] * q * flat], n: d }; }));
  }
  const put = (v, s, t) => b.data.push(...v.p, ...v.n, s, t, r, r, stuff, EDGE.NONE);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const k = (i + 1) % n, [a, c, d, e] = [rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]];
    put(a, 0, 0); put(c, 1, 0); put(e, 0, 1);
    if (j < m - 1) { put(c, 1, 0); put(d, 1, 1); put(e, 0, 1); }
  }
}
const stem = (b, r, high, top = 0.6, stuff = DARK) => b.loft([ring(5, r, -0.05), ring(5, r * top, high)], { stuff, edge: EDGE.NONE });
/** Schmales Blatt von p nach q, von überall zu sehen. */
function leafBlade(b, p, q, wide, stuff, up = 0.8) {
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, s = [(-dy / l) * wide / 2, (dx / l) * wide / 2], k = Math.sqrt(1 - up * up), n = [(dx / l) * k, (dy / l) * k, up];
  for (const [v, x, y, z] of [[0, p[0] - s[0], p[1] - s[1], p[2]], [0, p[0] + s[0], p[1] + s[1], p[2]], [1, ...q]]) b.data.push(x, y, z, ...n, 0.5, v, wide, l, stuff, EDGE.NONE);
}

/** Laubbaum, 1 hoch. */
function oak(plain) {
  const b = new Solid(), rng = mulberry32(11);
  stem(b, 0.045, 0.45);
  if (plain) { ball(b, [0, 0, 0.62], 0.38, { n: 6, m: 3, rng }); return b; }
  ball(b, [0.02, 0, 0.72], 0.28, { rng });
  for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.4, r = 0.2 + rng() * 0.05; ball(b, [Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0.5 + rng() * 0.1], r, { n: 6, m: 4, rng }); }
  return b;
}
/** Pappel oder Zypresse, schlank. */
function poplar(plain) {
  const b = new Solid(), rng = mulberry32(5);
  stem(b, 0.03, 0.2);
  ball(b, [0, 0, 0.5], 0.13, { n: plain ? 5 : 7, m: plain ? 3 : 6, flat: 3.7, wild: 0.3, rng, low: -0.9 });
  return b;
}
/** Nadelbaum: drei Schirme übereinander. */
function conifer(plain, stuff) {
  const b = new Solid(), rng = mulberry32(7), tiers = plain ? [[0.14, 0.24, 0.98]] : [[0.14, 0.25, 0.52], [0.36, 0.195, 0.74], [0.58, 0.135, 1]];
  stem(b, 0.028, 0.3);
  for (const [z, r, top] of tiers) {
    const n = plain ? 6 : 8, foot = ring(n, r, z, { rot: z * 7 }).map(([x, y, h], i) => { const q = i % 2 ? 0.78 : 1.06; return [x * q, y * q, h - (i % 2 ? 0 : 0.03) + rng() * 0.02]; }), up = 0.45, s = Math.sqrt(1 - up * up);
    foot.forEach((p, i) => { const q = foot[(i + 1) % n]; for (const [v, m, t] of [[p, p, 0], [q, q, 0], [[0, 0, top], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 1]]) { const l = Math.hypot(m[0], m[1]) || 1; b.data.push(...v, (m[0] / l) * s, (m[1] / l) * s, up, 0.5, t, r, top - z, stuff, EDGE.NONE); } });
  }
  return b;
}
const pine = (plain) => conifer(plain, NEEDLE), spruce = (plain) => conifer(plain, SNOWY);
/** Baum des Düsterwalds: krummer Stamm, schwere flache Krone, dicht am Nachbarn. */
function mirk(plain) {
  const b = new Solid(), rng = mulberry32(31);
  b.loft([ring(5, 0.075, -0.05), ring(5, 0.045, 0.25, { cx: 0.05 }), ring(5, 0.05, 0.5, { cx: -0.03, cy: 0.03 })], { stuff: DARK, edge: EDGE.NONE });
  if (plain) { ball(b, [0, 0, 0.68], 0.42, { n: 6, m: 3, flat: 0.68, stuff: MIRK, rng }); return b; }
  ball(b, [-0.03, 0, 0.76], 0.3, { flat: 0.7, stuff: MIRK, wild: 0.3, rng });
  for (let k = 0; k < 4; k++) { const a = k * 1.6 + 0.8, z = 0.52 + rng() * 0.12; ball(b, [Math.cos(a) * 0.27, Math.sin(a) * 0.27, z], 0.2 + rng() * 0.07, { n: 6, m: 4, flat: 0.62, wild: 0.3, stuff: MIRK, rng }); }
  for (const a of [0.3, 2.5, 4.4]) b.beam([0, 0, 0.3], [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.52], 0.03, 0.03, DARK);
  return b;
}
/** Mallorn: glatter silberner Stamm, hoch angesetzte goldene Krone. flet: mit Plattform der Galadhrim. */
function mallorn(plain, flet = false) {
  const b = new Solid(), rng = mulberry32(37);
  b.loft([ring(6, 0.055, -0.05), ring(6, 0.034, 0.12), ring(6, 0.022, 0.78)], { stuff: SILVER, edge: EDGE.NONE });
  if (flet) {
    b.loft([ring(8, 0.17, 0.44), ring(8, 0.19, 0.46)], { stuff: SILVER, edge: EDGE.ALL }).cap(ring(8, 0.19, 0.46), DARK);
    if (!plain) { b.loft([ring(6, 0.1, 0.46), ring(6, 0.1, 0.52)], { stuff: STUFF.WINDOW, edge: EDGE.ENDS }).loft([ring(6, 0.14, 0.52), ring(6, 0.015, 0.62)], { stuff: SILVER, edge: EDGE.ALL }); }
  }
  if (plain) { ball(b, [0, 0, 0.74], 0.27, { n: 6, m: 3, flat: 1.0, stuff: GOLD, rng, low: -0.6 }); return b; }
  ball(b, [0, 0, 0.84], 0.18, { stuff: GOLD, wild: 0.24, rng });
  for (let k = 0; k < 5; k++) { const a = k * 1.26, z = 0.62 + (k % 2) * 0.1; ball(b, [Math.cos(a) * 0.17, Math.sin(a) * 0.17, z], 0.13 + rng() * 0.03, { n: 6, m: 4, flat: 0.75, wild: 0.24, stuff: GOLD, rng }); b.beam([0, 0, z - 0.18], [Math.cos(a) * 0.16, Math.sin(a) * 0.16, z - 0.04], 0.014, 0.014, SILVER); }
  return b;
}
/** Uralter Baum Fangorns: mächtiger Stamm mit Wurzeln, weite Krone, Moos in den Ästen. */
function ancient(plain) {
  const b = new Solid(), rng = mulberry32(41);
  b.loft([ring(7, 0.17, -0.05, { flute: 0.35 }), ring(7, 0.1, 0.12), ring(7, 0.085, 0.45), ring(7, 0.12, 0.55)], { stuff: DARK, edge: EDGE.NONE });
  if (plain) { ball(b, [0, 0, 0.68], 0.46, { n: 7, m: 3, flat: 0.66, rng }); return b; }
  for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.2; b.beam([0, 0, 0.36], [Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.56], 0.05, 0.05, DARK); b.beam([Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0.03], [Math.cos(a) * 0.26, Math.sin(a) * 0.26, -0.04], 0.05, 0.05, DARK); ball(b, [Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0.6 + rng() * 0.08], 0.19 + rng() * 0.05, { n: 6, m: 4, flat: 0.7, wild: 0.3, rng }); }
  ball(b, [0, 0, 0.8], 0.3, { flat: 0.62, wild: 0.26, rng });
  return b;
}
/** Baumriese Fangorns: gedrehter, gegabelter Stamm, weite Äste, die Krone in ungleichen Stockwerken, Bartflechten darunter. */
function elder(plain) {
  const b = new Solid(), rng = mulberry32(53), lean = (z) => [Math.sin(z * 5) * 0.03, Math.cos(z * 4) * 0.02 - 0.02], bole = (r, z, rot, flute = 0) => { const [cx, cy] = lean(z); return ring(8, r, z, { cx, cy, rot, flute }); };
  b.loft([bole(0.21, -0.06, 0, 0.42), bole(0.13, 0.08, 0.2, 0.3), bole(0.1, 0.22, 0.4, 0.16), bole(0.095, 0.34, 0.6), bole(0.13, 0.42, 0.7)], { stuff: DARK, edge: EDGE.NONE });
  if (plain) { ball(b, [-0.12, 0.05, 0.62], 0.36, { n: 6, m: 3, flat: 0.6, rng }); ball(b, [0.2, -0.08, 0.72], 0.32, { n: 6, m: 3, flat: 0.66, rng }); return b; }
  for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3, l = 0.3 + rng() * 0.16; b.beam([Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.07], [Math.cos(a) * l, Math.sin(a) * l, -0.05], 0.045, 0.05, DARK); } // Wurzeln
  for (const [a, l, z, r] of [[0.3, 0.42, 0.66, 0.2], [1.5, 0.34, 0.54, 0.17], [2.5, 0.44, 0.72, 0.21], [3.7, 0.4, 0.58, 0.19], [4.6, 0.36, 0.78, 0.2], [5.6, 0.45, 0.6, 0.18]]) {
    const [x, y] = [Math.cos(a) * l, Math.sin(a) * l];
    b.beam([0, 0, 0.34], [x * 0.55, y * 0.55, z - 0.12], 0.05, 0.05, DARK); b.beam([x * 0.55, y * 0.55, z - 0.12], [x, y, z - 0.04], 0.034, 0.034, DARK);
    ball(b, [x, y, z], r, { n: 7, m: 4, flat: 0.62, wild: 0.36, rng }); ball(b, [x * 0.62, y * 0.62, z + 0.09], r * 0.8, { n: 6, m: 3, flat: 0.7, wild: 0.36, rng });
    for (let k = 0; k < 2; k++) { const q = a + (k - 0.5) * 0.5, [u, v] = [Math.cos(q) * l * 0.92, Math.sin(q) * l * 0.92]; leafBlade(b, [u, v, z - 0.08], [u * 1.02, v * 1.02, z - 0.27 - rng() * 0.08], 0.05, BLADE, 0.3); }
  }
  ball(b, [0.02, 0, 0.88], 0.24, { n: 7, m: 4, flat: 0.7, wild: 0.34, rng });
  return b;
}
/** Dschungelbaum: hoher Stamm, breiter Schirm in Stockwerken. */
function jungle(plain) {
  const b = new Solid(), rng = mulberry32(43);
  stem(b, 0.04, 0.7);
  ball(b, [0, 0, 0.8], 0.36, { n: plain ? 6 : 8, m: plain ? 3 : 4, flat: 0.5, wild: 0.26, stuff: JUNGLE, rng });
  if (!plain) for (const [x, y, z, r] of [[0.22, 0.1, 0.56, 0.2], [-0.2, -0.12, 0.5, 0.17]]) ball(b, [x, y, z], r, { n: 6, m: 3, flat: 0.5, wild: 0.3, stuff: JUNGLE, rng });
  return b;
}
/** Dattelpalme mit gebogenem Stamm. */
function palm(plain) {
  const b = new Solid(), top = [0.12, 0.04, 0.8], n = plain ? 5 : 9;
  b.loft([ring(4, 0.04, -0.05), ring(4, 0.03, 0.4, { cx: 0.04 }), ring(4, 0.025, 0.8, { cx: top[0], cy: top[1] })], { stuff: DARK, edge: EDGE.NONE });
  for (let k = 0; k < n; k++) { const a = (k / n) * 6.283, m = [top[0] + Math.cos(a) * 0.2, top[1] + Math.sin(a) * 0.2, 0.9 - (k % 2) * 0.05], e = [top[0] + Math.cos(a) * 0.4, top[1] + Math.sin(a) * 0.4, 0.66 - (k % 2) * 0.12]; leafBlade(b, [m[0], m[1], m[2]], top, 0.12, JUNGLE); leafBlade(b, m, e, 0.12, JUNGLE, 0.5); }
  return b;
}
/** Schirmakazie der Steppen von Harad. */
function acacia(plain) {
  const b = new Solid(), rng = mulberry32(47);
  for (const a of plain ? [0] : [0.4, 2.6, 4.7]) b.beam([0, 0, 0], [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.66], 0.05, 0.05, DARK);
  ball(b, [0, 0, 0.72], 0.5, { n: plain ? 7 : 9, m: 3, flat: 0.3, wild: 0.24, rng, low: -0.3 });
  if (!plain) ball(b, [0.2, 0.16, 0.86], 0.24, { n: 6, m: 3, flat: 0.32, rng, low: -0.3 });
  return b;
}
/** Toter Baum: Stamm und kahle Äste. */
function dead(plain) {
  const b = new Solid();
  b.loft([ring(5, 0.07, -0.05), ring(5, 0.045, 0.4, { cx: 0.03 }), ring(5, 0.008, 1, { cx: -0.06, cy: 0.04 })], { stuff: DARK, edge: EDGE.NONE });
  for (const [a, z, l, h] of plain ? [[0.4, 0.4, 0.34, 0.75], [3.2, 0.5, 0.3, 0.85]] : [[0.4, 0.35, 0.36, 0.7], [2.2, 0.45, 0.28, 0.72], [3.5, 0.5, 0.32, 0.88], [5.1, 0.58, 0.24, 0.92]]) { const m = [Math.cos(a) * l * 0.6, Math.sin(a) * l * 0.6, z + (h - z) * 0.45]; b.beam([0, 0, z], m, 0.035, 0.035, DARK); b.beam(m, [Math.cos(a + 0.4) * l, Math.sin(a + 0.4) * l, h], 0.018, 0.018, DARK); if (!plain) b.beam(m, [Math.cos(a - 0.7) * l, Math.sin(a - 0.7) * l, z + 0.12], 0.014, 0.014, DARK); }
  return b;
}
/** Büschel hohen Grases. */
function tuft(plain) {
  const b = new Solid(), n = plain ? 3 : 7;
  for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 + 0.3, r = 0.25 + (k % 3) * 0.12; leafBlade(b, [Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0], [Math.cos(a) * r, Math.sin(a) * r, 0.75 + (k % 2) * 0.25], 0.16, BLADE, 0.6); }
  return b;
}
const fruit = (plain) => { const b = new Solid(), rng = mulberry32(3); stem(b, 0.05, 0.4); ball(b, [0, 0, 0.66], 0.36, { n: plain ? 5 : 7, m: plain ? 3 : 4, rng }); return b; };
const bush = (plain) => { const b = new Solid(), rng = mulberry32(9); ball(b, [0, 0, 0.2], 0.46, { n: 6, m: 3, rng, low: -0.4 }); if (!plain) ball(b, [0.34, 0.14, 0.12], 0.3, { n: 6, m: 3, rng, low: -0.4 }); return b; };
/** Ein Stück Hecke, 1 lang. */
const hedge = () => { const b = new Solid(), rng = mulberry32(13); for (const x of [-0.27, 0.27]) ball(b, [x, 0, 0.12], 0.33, { n: 6, m: 3, flat: 0.95, rng, low: -0.35 }); return b; };

/** Öffnung auf einer Wand quer zu y: Mitte u, unten z. side: -1 oder 1. */
const hole = (b, u, z, w, h, y, stuff) => b.quad([u - w / 2, y, z], [u + w / 2, y, z], [u + w / 2, y, z + h], [u - w / 2, y, z + h], stuff, EDGE.NONE);
/** Gehöft: Steinhaus mit Schornstein und niedrigem Anbau. */
function house(plain) {
  const b = new Solid(), deep = 0.27;
  // Dach mit Überstand: Das Haus ist etwas schmaler als sein Dach
  b.loft([[[-0.55, -deep, 0], [0.55, -deep, 0], [0.55, deep, 0], [-0.55, deep, 0]], [[-0.55, -deep, 0.42], [0.55, -deep, 0.42], [0.55, deep, 0.42], [-0.55, deep, 0.42]]], { stuff: STONE, edge: EDGE.SIDES });
  gable(b, 0.62, 0.35, 0.36, 0.78, 0.55, deep, 0.42);
  if (plain) return b;
  b.box([0.3, 0, 0.6], 0, 0.1, 0.11, 0.34, { stuff: STONE, edge: EDGE.ALL });
  b.box([-0.72, 0.03, 0], 0, 0.4, 0.34, 0.26, { stuff: STONE, roof: 0.16 });
  for (const y of [-deep - 0.004, deep + 0.004]) { hole(b, 0, 0, 0.12, 0.27, y, DARK); for (const u of [-0.34, 0.33]) hole(b, u, 0.16, 0.1, 0.12, y, STUFF.WINDOW); }
  return b;
}
/** Satteldach: halbe Länge, halbe Breite, Traufe, First, dazu die Giebelwand darunter. */
function gable(b, l, w, eave, top, wall, deep, high, tiles = ROOF, side = STONE) {
  const p = [-l, 0, top], q = [l, 0, top];
  b.quad([-l, -w, eave], [l, -w, eave], q, p, tiles, EDGE.ALL).quad([l, w, eave], [-l, w, eave], p, q, tiles, EDGE.ALL);
  for (const x of [-wall, wall]) b.quad([x, -deep, high], [x, deep, high], [x, 0.004, top - 0.05], [x, -0.004, top - 0.05], side, EDGE.NONE);
}
/** Scheune: höheres Dach, großes Tor. */
function barn(plain) {
  const b = new Solid();
  b.loft([[[-0.6, -0.32, 0], [0.6, -0.32, 0], [0.6, 0.32, 0], [-0.6, 0.32, 0]], [[-0.6, -0.32, 0.34], [0.6, -0.32, 0.34], [0.6, 0.32, 0.34], [-0.6, 0.32, 0.34]]], { stuff: DARK, edge: EDGE.SIDES });
  gable(b, 0.66, 0.42, 0.28, 0.88, 0.6, 0.32, 0.34);
  if (!plain) for (const y of [-0.326, 0.326]) hole(b, 0.1, 0, 0.3, 0.3, y, HAY);
  return b;
}
/** Darre: runder Turm mit Kegeldach und Haube. */
function oast() {
  const b = new Solid();
  b.loft([ring(8, 0.24, 0), ring(8, 0.22, 0.55)], { stuff: STONE, edge: EDGE.ENDS }).loft([ring(8, 0.28, 0.52), ring(8, 0.05, 1.05)], { stuff: ROOF, edge: EDGE.ENDS });
  return b.loft([ring(5, 0.05, 1.03), ring(5, 0.03, 1.2)], { stuff: STONE, edge: EDGE.NONE }).cap(ring(5, 0.03, 1.2), STONE);
}
const stack = () => { const b = new Solid(), rng = mulberry32(2); ball(b, [0, 0, 0.25], 0.5, { n: 7, m: 4, flat: 1.5, wild: 0.08, stuff: HAY, rng, low: -0.35 }); return b; };
const rock = (plain) => { const b = new Solid(), rng = mulberry32(21); ball(b, [0, 0, 0.12], 0.55, { n: plain ? 5 : 7, m: 3, flat: 0.8, wild: 0.42, stuff: ROCK, rng, low: -0.4 }); if (!plain) ball(b, [0.5, 0.22, 0.02], 0.26, { n: 5, m: 3, wild: 0.4, stuff: ROCK, rng, low: -0.3 }); return b; };
/** Felsblock aus einem Foto (field_boulder.js). Richtungen je Ecke gemittelt, damit er rund wirkt wie die übrigen Felsen. */
function boulder(plain) {
  const b = new Solid(), { v, f } = boulderMesh(plain), n = new Float32Array(v.length), at = (i) => v.slice(i * 3, i * 3 + 3);
  for (let t = 0; t < f.length; t += 3) {
    const [p, q, r] = [at(f[t]), at(f[t + 1]), at(f[t + 2])], u = q.map((x, i) => x - p[i]), w = r.map((x, i) => x - p[i]), c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) n[f[t + k] * 3 + i] += c[i];
  }
  for (const i of f) { const m = n.subarray(i * 3, i * 3 + 3), l = Math.hypot(...m) || 1; b.data.push(...at(i), m[0] / l, m[1] / l, m[2] / l, 0.5, 0.5, 1, 1, ROCK, EDGE.NONE); }
  return b;
}
/** Acker, 1 mal 1, liegt flach. */
const plot = () => new Solid().quad([-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], SOIL, EDGE.NONE);
/** Hobbithöhle: grasbewachsener Hügel, runde Tür und runde Fenster nach vorn, Schornstein. */
function hobbit(plain) {
  const b = new Solid(), rng = mulberry32(53), front = 0.6;
  ball(b, [0, -0.24, 0], 0.85, { n: plain ? 8 : 12, m: plain ? 3 : 5, flat: 0.62, wild: 0.07, stuff: TURF, rng, low: 0 });
  // Stirnwand vor dem Hügel, oben rund
  const arc = Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (1 - i / 7); return [Math.cos(a) * 0.6, front, Math.sin(a) * 0.44]; }), base = [0, front, 0];
  for (let i = 0; i < 7; i++) b.quad(base, arc[i + 1], arc[i], lerpTo(base, arc[i]), STONE, EDGE.NONE);
  for (let i = 0; i < 7; i++) { const [p, q] = [arc[i], arc[i + 1]]; b.quad([p[0], p[1], p[2]], [q[0], q[1], q[2]], [q[0], 0.1, q[2] + 0.03], [p[0], 0.1, p[2] + 0.03], TURF, EDGE.NONE); }
  const disc = (u, z, r, stuff, y) => { const c = [u, y, z], m = plain ? 6 : 10; for (let i = 0; i < m; i++) { const f = (k) => [u + Math.cos((k / m) * 6.283) * r, y, z + Math.sin((k / m) * 6.283) * r]; b.quad(c, f(i), f(i + 1), lerpTo(c, f(i + 1)), stuff, EDGE.NONE); } };
  disc(0, 0.17, 0.165, DARK, front + 0.004); disc(0, 0.17, 0.13, SLATE, front + 0.008);
  for (const u of [-0.37, 0.37]) { if (!plain) disc(u, 0.17, 0.085, DARK, front + 0.004); disc(u, 0.17, 0.065, STUFF.WINDOW, front + 0.008); }
  if (!plain) b.box([0.3, -0.15, 0.42], 0, 0.1, 0.1, 0.24, { stuff: STONE, edge: EDGE.ALL }).box([0, 0.8, 0], 1.571, 0.05, 0.3, 0.02, { stuff: STONE });
  return b;
}
const lerpTo = (a, b) => a.map((v, i) => v + (b[i] - v) * 0.01);
/** Halle in Rohan: lang, Holzwände, steiles Strohdach, gekreuzte Giebelbretter. */
function hall(plain) {
  const b = new Solid(), d = 0.28;
  b.loft([[[-0.75, -d, 0], [0.75, -d, 0], [0.75, d, 0], [-0.75, d, 0]], [[-0.75, -d, 0.26], [0.75, -d, 0.26], [0.75, d, 0.26], [-0.75, d, 0.26]]], { stuff: DARK, edge: EDGE.ALL });
  gable(b, 0.84, 0.42, 0.17, 0.85, 0.75, d, 0.26, HAY, DARK);
  if (plain) return b;
  for (const x of [-0.85, 0.85]) for (const s of [-1, 1]) b.beam([x, 0.1 * s, 0.7], [x, -0.12 * s, 1.0], 0.035, 0.035, GOLD);
  for (const x of [-0.752, 0.752]) b.quad([x, -0.09, 0], [x, 0.09, 0], [x, 0.09, 0.3], [x, -0.09, 0.3], STUFF.WINDOW, EDGE.NONE);
  return b.box([0, 0, 0.8], 0, 0.16, 0.14, 0.1, { stuff: DARK, roof: 0.06, tiles: HAY });
}
/** Bauernhaus der Menschen des Nordens: Steinsockel, Fachwerk, vorkragender Giebel. */
function cottage(plain) {
  const b = new Solid(), box = (w, d, z, h, stuff) => b.loft([[[-w, -d, z], [w, -d, z], [w, d, z], [-w, d, z]], [[-w, -d, z + h], [w, -d, z + h], [w, d, z + h], [-w, d, z + h]]], { stuff, edge: EDGE.ALL });
  box(0.42, 0.29, 0, 0.26, ROCK); box(0.46, 0.33, 0.26, 0.26, STONE);
  gable(b, 0.54, 0.42, 0.44, 0.98, 0.46, 0.33, 0.52);
  if (plain) return b;
  b.box([-0.25, 0.05, 0.7], 0, 0.11, 0.11, 0.4, { stuff: ROCK, edge: EDGE.ALL });
  for (const y of [-0.334, 0.334]) { for (const u of [-0.45, -0.15, 0.15, 0.45]) hole(b, u, 0.26, 0.035, 0.26, y, DARK); for (const u of [-0.3, 0.3]) hole(b, u, 0.34, 0.1, 0.11, y, STUFF.WINDOW); }
  for (const y of [-0.294, 0.294]) hole(b, 0, 0, 0.13, 0.23, y, DARK);
  return b;
}
/** Lehmhaus des Südens: zwei Würfel, Brüstung, Kuppel. */
function clay(plain) {
  const b = new Solid(), cube = (x, y, w, h, stuff = CLAY) => b.box([x, y, 0], 0, w, w * 0.9, h, { stuff, edge: EDGE.ALL });
  cube(0, 0, 0.75, 0.48); cube(0.55, 0.12, 0.5, 0.32);
  b.loft([ring(8, 0.24, 0.48), ring(8, 0.19, 0.62), ring(8, 0.03, 0.74)], { stuff: STONE, edge: EDGE.NONE });
  if (plain) return b;
  for (const y of [-0.342, 0.342]) { hole(b, 0.02, 0, 0.14, 0.26, y, DARK); hole(b, -0.22, 0.22, 0.08, 0.1, y, STUFF.WINDOW); }
  for (const [x, y] of [[-0.33, -0.28], [0.33, -0.28], [-0.33, 0.28], [0.33, 0.28]]) b.box([x, y, 0.48], 0, 0.08, 0.08, 0.08, { stuff: CLAY });
  return b;
}
/** Rundes Filzzelt der Steppe. */
function tent(plain) {
  const b = new Solid(), n = plain ? 7 : 10;
  b.loft([ring(n, 0.42, 0), ring(n, 0.42, 0.28)], { stuff: STONE, edge: EDGE.ENDS }).loft([ring(n, 0.48, 0.26), ring(n, 0.08, 0.6)], { stuff: HAY, edge: EDGE.ALL }).cap(ring(n, 0.08, 0.6), DARK);
  if (!plain) b.box([0, 0.42, 0], 0, 0.16, 0.06, 0.25, { stuff: DARK });
  return b;
}
/** Rundhütte aus Feldsteinen, Dach aus Schilf bis fast zum Boden. */
function hut(plain) {
  const b = new Solid(), n = plain ? 7 : 9;
  b.loft([ring(n, 0.4, 0), ring(n, 0.38, 0.22)], { stuff: ROCK, edge: EDGE.ENDS }).loft([ring(n, 0.54, 0.16), ring(n, 0.3, 0.5), ring(n, 0.02, 0.85)], { stuff: HAY, edge: EDGE.ENDS });
  if (!plain) b.box([0, 0.42, 0], 0, 0.2, 0.14, 0.26, { stuff: DARK, roof: 0.1, tiles: HAY });
  return b;
}
/** Elbenhaus: schlanke Säulen, geschwungenes Dach, Licht dazwischen. */
function elf(plain) {
  const b = new Solid(), n = 8;
  b.loft([ring(n, 0.55, 0), ring(n, 0.52, 0.08)], { stuff: STONE, edge: EDGE.ENDS }).cap(ring(n, 0.52, 0.08), STUFF.WALL);
  b.loft([ring(n, 0.28, 0.08), ring(n, 0.28, 0.55)], { stuff: STUFF.WINDOW, edge: EDGE.SIDES });
  if (!plain) ring(n, 0.45, 0).forEach(([x, y]) => b.loft([ring(4, 0.03, 0.08, { cx: x, cy: y }), ring(4, 0.022, 0.55, { cx: x, cy: y })], { stuff: SILVER, edge: EDGE.NONE }));
  return b.loft([ring(n, 0.6, 0.52), ring(n, 0.34, 0.68), ring(n, 0.14, 0.95), ring(n, 0.01, 1.45)], { stuff: SLATE, edge: EDGE.ALL });
}
/** Steinkreis aus alter Zeit. */
function stones(plain) {
  const b = new Solid(), rng = mulberry32(59);
  for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283, h = 0.55 + rng() * 0.45, x = Math.cos(a), y = Math.sin(a), lean = (rng() - 0.5) * 0.16; if (k === 4) { b.box([x, y, 0], a + 0.4, 0.8, 0.26, 0.2, { stuff: ROCK, edge: plain ? EDGE.NONE : EDGE.ALL }); continue; } b.loft([ring(4, 0.18, -0.05, { cx: x, cy: y, rot: a }), ring(4, 0.13, h, { cx: x + lean, cy: y, rot: a })], { stuff: ROCK, edge: EDGE.ALL }).cap(ring(4, 0.13, h, { cx: x + lean, cy: y, rot: a }), ROCK); }
  return b;
}
/** Rest eines Gebäudes aus alter Zeit: zwei Mauern, drei Säulen, Blöcke. */
function ruin() {
  const b = new Solid(), rng = mulberry32(17);
  b.box([-0.7, -0.2, 0], 0, 0.16, 1.5, 0.75, { stuff: STONE, edge: EDGE.ALL }).box([-0.7, 0.75, 0], 0, 0.16, 0.5, 0.35, { stuff: STONE, edge: EDGE.ALL }).box([-0.2, -0.95, 0], 1.571, 0.16, 1.0, 0.5, { stuff: STONE, edge: EDGE.ALL });
  for (const [x, y, h] of [[0.1, 0.1, 0.95], [0.1, 0.75, 0.4], [0.75, 0.1, 0.62]]) b.loft([ring(7, 0.1, 0, { cx: x, cy: y }), ring(7, 0.085, h, { cx: x, cy: y })], { stuff: STONE, edge: EDGE.NONE }).cap(ring(7, 0.085, h, { cx: x, cy: y }), STONE);
  for (let k = 0; k < 6; k++) b.box([(rng() - 0.3) * 1.8, (rng() - 0.3) * 1.8, 0], rng() * 6, 0.18, 0.14, 0.1 + rng() * 0.06, { stuff: STONE, edge: EDGE.ALL });
  return b;
}

/** Umgestürzter Baum: Stamm halb im Boden, Wurzelteller, ein paar Aststümpfe. */
function log(plain) {
  const b = new Solid(), rng = mulberry32(47);
  b.beam([-0.5, 0, 0.05], [0.5, 0.06, 0.09], 0.11, 0.11, DARK);
  if (plain) return b;
  for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.3; b.beam([-0.48, 0, 0.07], [-0.56 - rng() * 0.05, Math.cos(a) * 0.17, 0.09 + Math.sin(a) * 0.17], 0.035, 0.035, DARK); }
  for (const [x, y, z] of [[0.1, 0.22, 0.26], [0.3, -0.16, 0.24], [0.42, 0.16, 0.3]]) b.beam([x - 0.08, 0.03, 0.08], [x + 0.06, y, z], 0.035, 0.035, DARK);
  return b;
}

/** still: wächst in der Ferne nicht mit, weil es am Boden anschließt. flat: liegt am Boden. faint: wirft keinen Schatten. */
export const MODELS = {
  oak: { make: oak }, poplar: { make: poplar }, pine: { make: pine }, fruit: { make: fruit }, bush: { make: bush }, hedge: { make: hedge, still: true },
  house: { make: house }, barn: { make: barn }, oast: { make: oast }, stack: { make: stack }, rock: { make: rock }, boulder: { make: boulder }, plot: { make: plot, still: true, flat: true }, ruin: { make: ruin },
  spruce: { make: spruce }, mirk: { make: mirk }, mallorn: { make: mallorn }, flet: { make: (plain) => mallorn(plain, true) }, ancient: { make: ancient }, elder: { make: elder }, jungle: { make: jungle }, palm: { make: palm }, acacia: { make: acacia }, dead: { make: dead }, tuft: { make: tuft, faint: true },
  log: { make: log },
  hobbit: { make: hobbit }, hall: { make: hall }, cottage: { make: cottage }, clay: { make: clay }, tent: { make: tent }, hut: { make: hut }, elf: { make: elf }, stones: { make: stones },
  ...RELICS, // Elbentürme, kleine Ruinen und Gräber
  ...WATER_MODELS, // Brücken, Wasserfälle, Mühlen
};
