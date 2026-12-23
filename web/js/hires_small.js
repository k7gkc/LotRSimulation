/**
 * Kleinteile als Vektor (hires_small.js): Dörfer, Sümpfe, Dünen, Ruinen, Orklager, Brücken,
 * Mühlen. Jedes Stück entsteht aus seiner Koordinate, zwei Dörfer sehen daher nie gleich aus.
 *
 * hires_worker.js ruft buildSmall() für die Objekte im Kartenausschnitt. Die Tabelle SMALL ganz unten
 * ordnet Sprite-Anfänge den Zeichnungen zu. Lokale Koordinaten wie in hires_kit.js, etwa ±20 breit.
 * Die Bauteile sind schlichter als bei den benannten Orten, weil viele davon zugleich sichtbar sind.
 */

import { TONE as T, fx, placeFx, hashXY, blob, chaikin, stroke, ribbon, lerp } from "./hires_art.js";
import {
  TAU, Pen, offset, rect, oval, shape, line, MAT, ROOF, archRing, domeRing, tower, ruinWall, rubble,
  smoke, tufts, soil, water, clip, nature, column, crag, hobbitHole, boat,
} from "./hires_kit.js";
import { drawField } from "./hires_fields.js";
import { LINDON_ROOFS, elfTower, villageGaladhrim, villageLindon, villageSilvan } from "./hires_elves.js";
import { COATS, LEAFY, cot, hamlet, horse, pick, plots, span, windmill } from "./hires_hamlet.js";
import { villageDunland, villageDwarf, villageGondor, villageNorthmen, villageNurn, villageRohan } from "./hires_peoples.js";

// ---------------------------------------------------------------------------------------------- Dörfer
function villageMen(p) {
  const roofs = pick(p, [[ROOF.red, ROOF.thatch], [ROOF.red, ROOF.red, ROOF.wood], [ROOF.thatch, ROOF.thatch, ROOF.wood]]);
  const m = pick(p, [MAT.white, MAT.stone, MAT.wood]);
  const kind = p.rng();
  hamlet(p, {
    extras: ["well", "hay", "wood", "garden"],
    house: (q, x, y) => cot(q, x, y, span(q, 4.2, 5.8), span(q, 2.1, 2.7), m, pick(q, roofs), { gable: q.rng() < 0.3, chimney: q.rng() < 0.35 ? "smoke" : q.rng() < 0.6, beams: m !== MAT.stone, door: span(q, -0.2, 0.2) }),
    main: (q, x, y) => (kind < 0.3 ? windmill(q, x, y) : cot(q, x, y, 7.4, 3.6, m, roofs[0], { rh: 3.4, chimney: "smoke", beams: true, gable: kind > 0.75 })),
  });
}
function villageShire(p) {
  const doors = [T.DOOR, T.ROOF_R, T.ROOF_B, T.GOLD_D];
  hamlet(p, {
    n: pick(p, [2, 3, 3, 4, 5]), k: 1.35, plans: ["heap", "farms", "row", "green"], mainP: 0.16, extras: ["garden", "hay", "well"],
    house: (q, x, y) => hobbitHole(q, x, y, span(q, 7, 9), span(q, 3.8, 4.7), { door: pick(q, doors), chimney: q.rng() < 0.6, wins: q.rng() < 0.5 ? [-1, 1] : [q.rng() < 0.5 ? -1 : 1] }),
    main: windmill,
  });
}
function adobe(p, x, y, w, h, o = {}) {
  p.group(); const e = w / 2, t = y - h;
  p.add(0, T.SHADOW, [[x - e, y], [x + e, y], [x + e + 1.5, y + 0.6], [x - e + 1, y + 0.6]]);
  if (o.dome) { const r = domeRing(x, t, e * 0.72, e * 0.75, 10); shape(p, 1, o.dome.l, r, 0.24); p.add(3, o.dome.d, clip(r, x + e * 0.25, t - e, x + e * 0.2, t)); p.add(3, T.INK, rect(x - 0.07, t - e * 0.75 - 0.9, x + 0.07, t - e * 0.7)); }
  shape(p, 4, T.SAND, rect(x - e, t, x + e, y), 0.26); p.add(6, T.SAND_D, rect(x + e * 0.35, t, x + e, y)); shape(p, 6, T.SAND, rect(x - e - 0.18, t - 0.4, x + e + 0.18, t + 0.1), 0.16);
  for (let i = 0; i < 4; i++) p.add(8, T.BARK_D, rect(x - e * 0.75 + i * e * 0.5, t + 0.45, x - e * 0.75 + i * e * 0.5 + 0.2, t + 0.65)); // Balkenköpfe
  p.add(8, T.INK, archRing(x - e * 0.2, y, 1.2, h * 0.62, true)); p.add(8, T.INK, archRing(x + e * 0.6, y - h * 0.35, 0.55, 0.9));
  if (o.awning) { shape(p, 9, o.awning, [[x - e - 0.2, y - h * 0.62], [x - e - 2.6, y - h * 0.4], [x - e - 2.6, y - h * 0.4 + 0.45], [x - e - 0.2, y - h * 0.62 + 0.5]], 0.14); p.add(9, T.BARK_D, rect(x - e - 2.5, y - h * 0.35, x - e - 2.3, y)); }
}
function palm(p, x, y, h = 6) { nature(p, "tree_jungle_1", x, y, h * 0.75, h); }
function villageHarad(p) {
  const dome = pick(p, [ROOF.red, ROOF.blue, ROOF.gold, ROOF.red]);
  hamlet(p, {
    tuft: null, k: 1.15, trees: Math.floor(p.rng() * 5), extras: ["well", "wood"], plant: (x, y, h) => palm(p, x, y, h),
    house: (q, x, y) => adobe(q, x, y, span(q, 4, 6), span(q, 2.2, 3.8), { dome: q.rng() < 0.22 ? dome : null, awning: q.rng() < 0.3 ? pick(q, [T.ROOF_R, T.ROOF_B, T.GOLD]) : null }),
    main: (q, x, y) => { if (q.rng() < 0.4) tower(q, x + 4.4, y - 0.4, 1.7, 8.4, MAT.sand, { roof: dome, dome: true, roofH: 1.5, win: 2 }); adobe(q, x, y, 7, 4, { dome }); },
  });
}
function yurt(p, x, y, w, tone, dark) {
  p.group(); const e = w / 2, h = w * 0.36;
  p.add(0, T.SHADOW, oval(x + 0.7, y + 0.1, e * 1.1, 0.7, 12));
  shape(p, 1, T.WHITE, [[x - e, y - 0.2], [x - e, y - h], [x + e, y - h], [x + e, y - 0.2], [x + e * 0.5, y + 0.35], [x - e * 0.5, y + 0.35]], 0.24); p.add(3, T.WHITE_D, [[x + e * 0.4, y + 0.3], [x + e * 0.4, y - h], [x + e, y - h], [x + e, y - 0.2]]);
  p.add(3, tone, rect(x - e, y - h * 0.62, x + e, y - h * 0.4)); for (let i = 0; i < 6; i++) p.add(4, T.GOLD, [[x - e + (i + 0.2) * w / 6, y - h * 0.51], [x - e + (i + 0.5) * w / 6, y - h * 0.6], [x - e + (i + 0.8) * w / 6, y - h * 0.51], [x - e + (i + 0.5) * w / 6, y - h * 0.42]]);
  shape(p, 5, tone, [[x - e - 0.4, y - h + 0.1], [x - e * 0.2, y - h * 2], [x + e * 0.2, y - h * 2], [x + e + 0.4, y - h + 0.1]], 0.24); p.add(7, dark, [[x + e * 0.05, y - h * 2], [x + e * 0.2, y - h * 2], [x + e + 0.4, y - h + 0.1], [x + e * 0.35, y - h + 0.1]]);
  for (const f of [-0.6, -0.15, 0.3]) line(p, 8, T.HATCH, [[x + f * e * 0.3, y - h * 2], [x + f * e * 1.5, y - h + 0.1]], 0.09);
  p.add(6, T.INK, archRing(x - e * 0.1, y + 0.3, w * 0.24, h * 0.95)); p.add(7, T.BARK, archRing(x - e * 0.1, y + 0.3, w * 0.17, h * 0.85));
}
function villageRhun(p) {
  const c = pick(p, [[T.ROOF_R, T.ROOF_RD], [T.GOLD, T.GOLD_D], [T.ROOF_B, T.ROOF_BD]]);
  hamlet(p, {
    tuft: T.THATCH_D, extras: ["wood", "hay"], trees: 0, plans: ["green", "heap", "farms", "heap"], beast: { n: Math.floor(p.rng() * 4), draw: (x, y) => horse(p, x, y, pick(p, COATS)) },
    house: (q, x, y) => yurt(q, x, y, span(q, 4.6, 6), ...(q.rng() < 0.7 ? c : [T.THATCH, T.THATCH_D])),
    main: (q, x, y) => { yurt(q, x, y, 8, ...c); q.group(); q.add(0, T.INK, rect(x - 0.08, y - 9.4, x + 0.08, y - 5.6)); shape(q, 0, c[0], [[x, y - 9.4], [x + 2.6, y - 9], [x + 1.7, y - 8.5], [x + 2.6, y - 8], [x, y - 7.8]], 0.12); },
  });
}

/** Der Wind dreht sich langsam über das Land, alle Dünen einer Gegend stehen gleich. */
export const duneWind = (x, y) => Math.sin(x * 0.0061 + y * 0.0043) * 0.4 + Math.sin(x * 0.013 - y * 0.009) * 0.25;

// ---------------------------------------------------------------------------------------------- Sumpf, Sand, Eis
function reeds(p, x, y, n, h = 3.2) {
  p.group();
  for (let i = 0; i < n; i++) {
    const bx = x + (p.rng() - 0.5) * n * 0.42, hh = h * span(p, 0.6, 1.1), tx = bx + span(p, -0.7, 0.7);
    p.add(0, i % 2 ? T.LEAF_D : T.MOSS, stroke(bx, y, tx, y - hh, 0.2, 0.05));
    if (p.rng() < 0.45) { p.add(1, T.BARK_D, blob(tx, y - hh, 0.17, 0.62, 8, p.rng, 0.03)); p.add(0, T.BARK, stroke(tx, y - hh - 0.5, tx, y - hh - 1.1, 0.08)); }
  }
}
function marsh(p) {
  const n = 1 + Math.floor(p.rng() * 2.4);
  p.group(); p.add(0, T.MOSS, chaikin(blob(0, 0.4, 14.5, 5.8, 16, p.rng, 0.12), 1), BED_FX);
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0 : -6 + i * (12 / (n - 1)), y = span(p, -1.2, 2.2), rx = (n === 1 ? 9.6 : 5.6) * span(p, 0.8, 1.1), ry = rx * 0.28;
    water(p, chaikin(blob(x, y, rx, ry, 13, p.rng, 0.14), 2), x, y, rx, ry, 0.18);
    for (let k = 0; k < 3; k++) { const lx = x + span(p, -0.6, 0.6) * rx, ly = y + span(p, -0.3, 0.6) * ry; p.add(3, T.LEAF_M, oval(lx, ly, 0.75, 0.32, 9)); if (p.rng() < 0.4) p.add(4, T.WHITE, oval(lx, ly - 0.15, 0.28, 0.2, 6)); }
    reeds(p, x - rx * 0.85, y + ry * 0.2, 5); if (p.rng() < 0.7) reeds(p, x + rx * 0.8, y + ry * 0.5, 4, 2.6);
  }
  if (p.rng() < 0.18) nature(p, "dead_tree_1", span(p, -7, 7), -1, 5, 7);
}
const BED_FX = fx({ soft: true, a: 0.8 });
const POOL_FX = fx({ a: 0.6, feather: 1.6 }); // Moorwasser ohne Ufer
function marshFallen(p, v) {
  // Moorboden ohne Umriss, damit benachbarte Tümpel zu einer Fläche verschmelzen
  p.bed = true; p.group(); p.add(0, T.HILL_D, chaikin(blob(0, 0.6, span(p, 20, 26), span(p, 10, 13), 15, p.rng, 0.16), 1), BED_FX);
  const rx = span(p, 9, 14), ring = chaikin(blob(0, 0, rx, rx * span(p, 0.26, 0.42), 11, p.rng, 0.34), 2);
  p.group(); p.add(1, T.PINE_D, ring, POOL_FX);
  for (let i = 0; i < 5; i++) { const x = span(p, -0.7, 0.6) * rx, y = span(p, -0.24, 0.24) * rx; line(p, 2, T.PINE_L, [[x - 1.3, y], [x, y - 0.15], [x + 1.5, y + 0.05]], 0.16, 0.05); }
  const face = (x, y) => { p.add(4, T.MIST, oval(x, y, 2.6, 1.3, 14)); p.add(5, T.GHOST, oval(x, y, 1.15, 0.72, 12)); p.add(6, T.TOWER_D, oval(x - 0.4, y - 0.08, 0.24, 0.13, 7)); p.add(6, T.TOWER_D, oval(x + 0.4, y - 0.08, 0.24, 0.13, 7)); p.add(6, T.TOWER_D, oval(x, y + 0.36, 0.2, 0.08, 6)); };
  if (v % 4) face(-4.6, 0.6); if (v % 3) face(3.6, -0.9); if (v % 5 === 0) face(0.6, 2);
  p.group(); const x = span(p, 5, 8); // Schwert oder Speer im Wasser
  if (v % 5 > 2) { /* nur Wasser */ } else if (v % 2) { line(p, 0, T.INK, [[x, 1], [x + 0.7, -5]], 0.42); line(p, 1, T.STONE_L, [[x, 1], [x + 0.7, -5]], 0.22); line(p, 1, T.GOLD_D, [[x - 0.6, -3.6], [x + 1.6, -3.3]], 0.36); } else { line(p, 0, T.BARK_D, [[x, 1.4], [x - 1.2, -6]], 0.26); shape(p, 1, T.STONE, [[x - 1.6, -5.8], [x - 1.3, -7.6], [x - 0.7, -5.9]], 0.12); }
  for (const lx of [-8.4, 8.8]) { if (p.rng() < 0.6) continue; p.add(2, T.MIST, oval(lx, -2.6, 1.7, 1.9, 14)); p.add(3, T.GHOST, [[lx - 0.4, -1.8], [lx + 0.1, -3.7], [lx + 0.45, -1.8], [lx, -1.4]]); }
  reeds(p, -11, 1.6, 5, 2.8); reeds(p, 11, 2, 4, 2.4);
}
/** Dünen liegen auf Sand, der in den der Nachbarn übergeht. Der Wind dreht sich langsam übers Land. */
function dune(p, _, o) {
  p.bed = true; p.group(); p.add(0, T.SAND, chaikin(blob(0, 0.4, span(p, 17, 27), span(p, 7, 12), 15, p.rng, 0.2), 1), DUNE_BED);
  const wind = duneWind(o.x, o.y);
  const turn = (pts, x, y) => pts.map(([a, b]) => [x + a, y + b + a * wind * 0.55]);
  const kind = p.rng();
  const ripples = (x, y, w, n) => { for (let k = 0; k < n; k++) { const l = w * span(p, 0.3, 0.6), u = span(p, -0.4, 0.4) * w, v = (k - n / 2) * 1.5; line(p, 3, T.SAND_D, chaikin(turn([[u - l, v], [u - l * 0.3, v - 0.55], [u + l * 0.3, v + 0.15], [u + l, v - 0.3]], x, y), 1, false), 0.2, 0.06); } };
  if (kind < 0.3) { ripples(0, 0, span(p, 9, 15), 3 + Math.floor(p.rng() * 4)); return; } // flacher Sand, nur Riffeln
  if (kind < 0.55) { // langer Kamm in Schlangenlinie
    p.group(); const w = span(p, 12, 18), h = span(p, 1.6, 3), ph = p.rng() * TAU, f = span(p, 2.4, 4.4);
    const top = Array.from({ length: 13 }, (_, i) => { const u = i / 12, e = Math.sin(u * Math.PI); return [lerp(-w, w, u), Math.sin(u * f + ph) * 1.7 - h * e * (0.7 + 0.3 * Math.sin(u * 9 + ph))]; });
    const low = top.map(([x, y], i) => [x, y + (h * 0.95 + Math.sin(i * 1.3 + ph) * 0.35) * Math.sin((i / 12) * Math.PI) + 0.05]).reverse();
    p.add(1, T.SAND_D, turn(chaikin(top, 1, false).concat(chaikin(low, 1, false)), 0, 0), DUNE_SLIP); p.add(2, T.HATCH, ribbon(turn(chaikin(top, 1, false), 0, 0), 0.14, 0.18));
    ripples(0, h * 0.5 + 2, w * 0.6, 2); return;
  }
  const n = 1 + Math.floor(p.rng() * 4); // Sicheldünen, verschieden groß und locker gestreut
  for (const [x, y] of plots(p, n, 12, 5, 7, 2.6)) {
    p.group(); const w = span(p, 3.4, 8.5), h = w * span(p, 0.24, 0.4), c = span(p, -0.25, 0.3) * w;
    const crest = chaikin([[-w, 0.5], [-w * 0.55, -h * 0.55], [c, -h], [w * 0.55, -h * 0.5], [w, 0.7]], 2, false);
    p.add(0, T.SAND, turn(crest.concat([[w * 0.4, h * 0.25], [-w * 0.45, h * 0.2]]), x, y), DUNE_SLIP);
    p.add(1, T.SAND_D, turn(chaikin([[c, -h], [w * 0.55, -h * 0.5], [w, 0.7], [w * 0.5, h * 0.05], [c + w * 0.12, h * 0.12], [c - w * 0.12, -h * 0.3]], 2), x, y), DUNE_SLIP);
    p.add(2, T.HATCH, ribbon(turn(crest, x, y), 0.1, 0.2)); if (p.rng() < 0.6) ripples(x - w * 0.3, y + h * 0.5 + 0.8, w * 0.5, 2);
  }
}
const DUNE_BED = fx({ soft: true, a: 0.6 });
const DUNE_SLIP = fx({ a: 0.85, feather: 0.4 });
function iceFloe(p) {
  const n = 2 + Math.floor(p.rng() * 3);
  for (let i = 0; i < n; i++) {
    p.group(); const rx = span(p, 3, i ? 5.5 : 9), ry = rx * span(p, 0.3, 0.42), x = i ? span(p, -11, 11) : span(p, -3, 3), y = (i - n / 2) * 2.6;
    const top = blob(x, y, rx, ry, 7, p.rng, 0.2, p.rng());
    p.add(0, T.WATER_L, offset(top.map(([a, b]) => [a, b + 1.1]), 0.5)); shape(p, 1, T.SNOW_S, top.map(([a, b]) => [a, b + 0.8]), 0.16); shape(p, 2, T.SNOW, top, 0.12);
    line(p, 4, T.SNOW_S, [[x - rx * 0.4, y - ry * 0.4], [x, y], [x + rx * 0.1, y + ry * 0.5]], 0.18, 0.06);
    if (i === 0 && p.rng() < 0.4) { p.group(); const c = [[x - 2, y], [x - 1.2, y - 2.6], [x + 0.2, y - 3.8], [x + 1.2, y - 1.8], [x + 2, y + 0.2]]; shape(p, 0, T.SNOW, c, 0.18); p.add(2, T.SNOW_S, [[x + 0.2, y - 3.8], [x + 1.2, y - 1.8], [x + 2, y + 0.2], [x + 0.5, y + 0.1]]); }
  }
}
function oasis(p) {
  tufts(p, 0, 1, 14, 5); const rx = span(p, 4.6, 9), ry = rx * span(p, 0.26, 0.42), ring = chaikin(blob(0, 1, rx, ry, 11, p.rng, 0.24), 2);
  water(p, ring, 0, 1, rx * 0.95, ry * 0.9, 0.22);
  const palms = Array.from({ length: 2 + Math.floor(p.rng() * 6) }, () => { const a = span(p, 2.7, 6.7); return [Math.cos(a) * (rx + span(p, 1, 3)), 1 + Math.sin(a) * (ry + span(p, 0.6, 1.6)), span(p, 5.4, 9.4)]; });
  for (const [x, y, h] of palms.sort((a, b) => a[1] - b[1])) palm(p, x, y, h);
  nature(p, "bush_1", -4, 5, 3.6, 3); if (p.rng() < 0.5) { p.group(); const x = 3; shape(p, 0, pick(p, [T.ROOF_R, T.ROOF_B, T.WHITE]), [[x - 2.6, 6], [x, 2.6], [x + 2.6, 6]], 0.18); p.add(2, T.INK, [[x - 0.6, 6], [x, 3.6], [x + 0.6, 6]]); }
  reeds(p, 7.6, 3.2, 4, 2.2);
}

// ---------------------------------------------------------------------------------------------- Mordor
/** Spalte im Boden: läuft in jede Richtung, verzweigt sich, glüht manchmal. */
function crack(p) {
  const lava = p.rng() < 0.6, L = span(p, 9, 19), a0 = p.rng() * TAU, n = 6 + Math.floor(p.rng() * 5);
  const run = (x, y, a, len, steps) => {
    const pts = [[x, y]];
    for (let i = 0; i < steps; i++) { a += (i % 2 ? 1 : -1) * span(p, 0.35, 1.15); x += (Math.cos(a) * len) / steps; y += (Math.sin(a) * len * 0.6) / steps; pts.push([x, y]); }
    return pts;
  };
  const main = run(-Math.cos(a0) * L * 0.8, -Math.sin(a0) * L * 0.5, a0, L * 1.8, n), arms = [];
  for (let i = 1; i < n; i++) if (p.rng() < 0.45) arms.push(run(...main[i], a0 + (p.rng() < 0.5 ? -1 : 1) * span(p, 0.7, 1.3), span(p, 3, 7), 3));
  const rib = (q, w) => {
    const d = q.map((_, i) => w * (0.25 + 0.75 * Math.sin((i / (q.length - 1)) * Math.PI)));
    const at = (s) => q.map(([x, y], i) => { const [ax, ay] = q[Math.max(0, i - 1)], [bx, by] = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1; return [x - ((by - ay) / l) * d[i] * s, y + ((bx - ax) / l) * d[i] * s]; });
    return at(1).concat(at(-1).reverse());
  };
  p.group(); const w = span(p, 0.4, 0.68);
  if (lava) p.add(0, T.GLOW, rib(main, 2.6 * w));
  p.add(1, T.ASH, rib(main, 1.35 * w)); p.add(2, T.INK, rib(main, 0.95 * w));
  for (const q of arms) line(p, 2, T.INK, q, 0.8 * w, 0.1);
  if (lava) { p.add(3, T.LAVA, rib(main, 0.52 * w)); p.add(4, T.LAVA_H, rib(main, 0.2 * w)); for (const q of arms) if (p.rng() < 0.6) line(p, 3, T.LAVA, q.slice(0, 3), 0.34 * w, 0.06); }
}
/** Grube: unregelmäßiger Krater, mal mit Lava, mal Aschekegel, selten mit Förderkran. */
function pit(p) {
  p.group(); const rx = span(p, 5, 12.5), ry = rx * span(p, 0.34, 0.5), r = chaikin(blob(0, 0, rx, ry, 11, p.rng, 0.24, p.rng()), 1), lava = p.rng() < 0.45;
  const dx = span(p, -0.12, 0.12) * rx, at = (k, d) => r.map(([x, y]) => [x * k + dx * (1 - k), y * k + d]);
  p.add(0, T.ASH, offset(r, 1.4), PIT_RIM); shape(p, 1, T.ASH, r, 0.2);
  p.add(3, T.MORD_M, at(0.84, 0.3)); p.add(4, T.MORD_D, at(0.68, 0.5)); if (lava) { p.add(5, T.LAVA, at(0.42, 0.7)); p.add(6, T.LAVA_H, at(0.2, 0.7)); } else p.add(5, T.INK, at(0.44, 0.7));
  for (let i = 0; i < 6; i++) { const a = span(p, 0.2, 2.9); line(p, 5, T.HATCH, [[Math.cos(a) * rx * 0.84, Math.sin(a) * ry * 0.82], [Math.cos(a) * rx * 0.62, Math.sin(a) * ry * 0.6 + 0.4]], 0.28, 0.1); }
  if (p.rng() < 0.5) rubble(p, span(p, -0.6, 0.6) * rx, ry + 0.8, rx * 0.5, 3 + Math.floor(p.rng() * 4), MAT.dark);
  if (p.rng() < 0.3) { // Förderkran
    p.group(); const s = p.rng() < 0.5 ? -1 : 1, X = rx * 0.68 * s; p.add(0, T.INK, rect(X - 0.25, -6.8, X + 0.25, 0.8));
    line(p, 0, T.INK, [[X + 0.4 * s, -6.4], [X - 5.8 * s, -5.2]], 0.45); line(p, 0, T.HATCH, [[X - 5.6 * s, -5.2], [X - 5.6 * s, -0.6]], 0.14); const k = X - 5.6 * s; shape(p, 1, T.BARK, rect(k - 0.7, -0.8, k + 0.7, 0.4), 0.13);
  }
  if (lava || p.rng() < 0.3) smoke(p, dx, -1.4, span(p, 0.7, 1.3));
}
const PIT_RIM = fx({ a: 0.6, feather: 1.6 });
function orcCamp(p) {
  soil(p, 0, 0.8, 17, 6, T.ASH);
  p.group(); for (let i = 0; i < 11; i++) { const a = Math.PI + (i / 10) * Math.PI, x = Math.cos(a) * 16, y = Math.sin(a) * 5 + 0.6; shape(p, 0, T.BARK_D, [[x - 0.45, y], [x - 0.3 + span(p, -0.3, 0.3), y - span(p, 2.4, 3.6)], [x + 0.45, y]], 0.14); }
  const s = plots(p, 4 + Math.floor(p.rng() * 3), 12, 3.8, 5.6, 2.6);
  s.forEach(([x, y], i) => {
    if (i === 1) { p.group(); p.add(0, T.GLOW, oval(x, y - 0.6, 3.6, 2.2)); for (const k of [-1, 1]) line(p, 1, T.BARK_D, [[x - k * 1.3, y + 0.2], [x + k * 1.2, y - 0.4]], 0.45); p.add(2, T.LAVA, [[x - 1, y - 0.2], [x - 0.6, y - 1.8], [x - 0.2, y - 1.2], [x + 0.2, y - 2.8], [x + 0.6, y - 1.3], [x + 1, y - 0.2]]); p.add(3, T.LAVA_H, [[x - 0.5, y - 0.2], [x, y - 1.6], [x + 0.5, y - 0.2]]); return; }
    p.group(); const w = span(p, 2.3, 3), h = span(p, 4, 5.4), l = span(p, -0.4, 0.4), red = p.rng() < 0.2;
    p.add(0, T.SHADOW, oval(x + 0.6, y, w * 1.1, 0.6, 12)); for (const k of [-1, 1]) line(p, 0, T.INK, [[x + l, y - h + 0.5], [x + l + k * 0.7, y - h - 1.1]], 0.2, 0.1);
    shape(p, 1, red ? T.ROOF_RD : T.MORD_M, [[x - w, y], [x + l, y - h], [x + w, y], [x + w * 0.3, y + 0.4], [x - w * 0.4, y + 0.4]], 0.26); p.add(3, T.MORD_D, [[x + l, y - h], [x + w, y], [x + w * 0.3, y + 0.4], [x + 0.3, y + 0.3]]);
    p.add(4, T.INK, [[x - w * 0.55, y + 0.35], [x + l - 0.1, y - h * 0.55], [x + 0.1, y + 0.4]]); for (let k = 0; k < 2; k++) p.add(4, T.BARK, rect(x + span(p, 0.1, 0.9), y - span(p, 1, 2), x + 1.4, y - 0.8));
  });
  p.group(); const x = p.rng() < 0.5 ? -8 : 8; p.add(0, T.INK, rect(x - 0.12, -10, x + 0.12, 1)); shape(p, 0, T.ROOF_R, [[x, -9.8], [x + 3.4, -9.4], [x + 2.8, -8.4], [x + 3.2, -7], [x + 1.7, -7.6], [x, -6.8]], 0.15);
  p.add(2, T.INK, oval(x + 1.5, -8.4, 0.75, 0.48, 10)); p.add(3, T.LAVA_H, oval(x + 1.5, -8.4, 0.16, 0.4, 7));
}

// ---------------------------------------------------------------------------------------------- Ruinen & Türme
function ruinArnor(p, v) {
  tufts(p, 0, 0.8, 14, 4.4); const k = v % 4;
  if (k !== 1) ruinWall(p, -12, -3.4, 0, 4.4, MAT.stone, { fall: true, ivy: true, arches: k === 2 ? 2 : 0 });
  if (k === 0 || k === 3) { // Turmstumpf mit Bruchkante
    p.group(); const r = [[-2.6, 1], [-2.2, -9], [-1.4, -8], [-0.8, -10.4], [0.4, -7.6], [1.2, -8.4], [2.2, -5.4], [2.8, 1]]; shape(p, 0, T.STONE_L, r, 0.3); p.add(2, T.STONE, clip(r, 0.9, -11, 0.7, 1));
    for (let i = 0; i < 9; i++) { const x = span(p, -2, 1.6), y = span(p, -6.6, 0); p.add(3, T.HATCH, rect(x, y, x + 0.9, y + 0.1)); } p.add(4, T.INK, archRing(-0.5, 1, 1.4, 2.6)); p.add(4, T.INK, archRing(-0.7, -4, 0.7, 1.4)); p.add(5, T.MOSS, blob(1.7, -2, 0.9, 1.5, 9, p.rng, 0.25));
  } else { // freistehender Bogen
    p.group(); const a = archRing(0, 1, 7.4, 8.4), b = archRing(0, 1, 4.4, 6.6); shape(p, 0, T.STONE_L, a.concat(b.slice().reverse()), 0.28); for (let i = 1; i < 8; i++) { const w = (i / 8) * Math.PI, c = Math.cos(w), s = Math.sin(w); line(p, 2, T.HATCH, [[-c * 2.2, -3.4 - s * 2.2], [-c * 3.7, -3.7 - s * 3.7]], 0.13); }
  }
  ruinWall(p, 5, 11.4, 1.6, 3, MAT.stone, { ivy: k !== 0 }); if (k === 1) for (const x of [-10, -7]) { p.group(); column(p, x, 1, 1.2, span(p, 2, 5), MAT.stone); }
  rubble(p, 1, 3.4, 9, 7); if (p.rng() < 0.6) nature(p, "tree_leaf_1", -13.4, 2.6, 4.6, 6.4);
}
function ruinElven(p) {
  tufts(p, 0, 0.8, 13, 4.2); p.group(); shape(p, 0, T.WHITE, [[-9, 1], [-7.6, -1.4], [7.6, -1.4], [9, 1]], 0.24); p.add(2, T.WHITE_D, rect(-9, 1, 9, 1.8));
  const hs = [-6.6, -3.3, 0, 3.3, 6.6].map(() => (p.rng() < 0.35 ? span(p, 2, 4.5) : span(p, 7, 8)));
  hs.forEach((h, i) => { p.group(); column(p, -6.6 + i * 3.3, 0, 1, h); }); p.group();
  for (let i = 0; i < 4; i++) if (hs[i] > 6 && hs[i + 1] > 6) { const x = -4.95 + i * 3.3, y = -Math.min(hs[i], hs[i + 1]) - 0.3; const a = domeRing(x, y, 2.1, 2.1, 9), b = domeRing(x, y, 1.45, 1.4, 9); shape(p, 0, T.WHITE, a.concat(b.reverse()), 0.18); }
  for (let i = 0; i < 6; i++) { const x = span(p, -8, 8); p.add(4, i % 2 ? T.LEAF_M : T.MOSS, blob(x, span(p, -1.6, 1), 1, 0.6, 8, p.rng, 0.25)); if (p.rng() < 0.5) p.add(5, T.WHITE, oval(x, 0.3, 0.2, 0.18, 6)); }
  rubble(p, 3, 3, 7, 5, MAT.white); nature(p, "tree_leaf_2", p.rng() < 0.5 ? -12 : 12, 2.4, 5.4, 7.4);
}
function mound(p, x, y, w, h, tone = T.HILL_M) {
  p.group(); const r = domeRing(x, y, w / 2, h, 14); const f = fx({ foot: { y: y + 0.2, len: h * 0.45 } }); p.add(1, T.INK, offset(r, 0.18), f); p.add(2, tone, r, f); p.add(3, T.HILL_D, clip(r, x + w * 0.2, y - h, x + w * 0.12, y), f); p.add(4, T.HILL_L, chaikin([[x - w * 0.36, y - h * 0.5], [x - w * 0.12, y - h * 0.9], [x + w * 0.06, y - h * 0.86], [x - w * 0.14, y - h * 0.55]], 2), f);
}
function barrowEriador(p) {
  mound(p, 5.6, -1.4, 13, 5.4); mound(p, -3, 1.2, 17, 7.2);
  p.group(); shape(p, 0, T.STONE, [[-6, 1.4], [-5.8, -2.6], [-4.4, -2.7], [-4.4, 1.4]], 0.22); shape(p, 0, T.STONE, [[-1.8, 1.4], [-1.8, -2.7], [-0.4, -2.5], [-0.2, 1.4]], 0.22); p.add(1, T.INK, rect(-4.4, -2.6, -1.8, 1.4)); shape(p, 2, T.STONE_L, [[-6.6, -2.5], [-6.2, -4], [0, -4.1], [0.4, -2.6]], 0.22); p.add(3, T.MIST, oval(-3.1, 0.6, 2, 1.2, 12));
  p.group(); const l = span(p, -0.5, 0.5); shape(p, 0, T.STONE, [[-3.2, -5.6], [-3 + l, -9.6], [-2 + l, -9.8], [-1.6, -5.6]], 0.2); for (const x of [-9.6, 8.4, 11.6]) { p.group(); const h = span(p, 2, 3.8); shape(p, 0, T.STONE, [[x - 0.7, 2.6], [x - 0.5, 2.6 - h], [x + 0.4, 2.4 - h], [x + 0.8, 2.6]], 0.18); }
  p.group(); for (let i = 0; i < 3; i++) p.add(0, T.MIST, blob(span(p, -9, 9), 2.8, 5, 0.8, 12, p.rng, 0.1));
}
function barrowRohan(p, v, o, n = 3 + Math.floor(p.rng() * 3)) {
  for (let i = 0; i < n; i++) {
    const x = -11 + (i * 22) / (n - 1), y = i % 2 ? 2.6 : -1; mound(p, x, y, 8.4, 4.2, T.GRASS); p.group(); // Simbelmynë
    for (let k = 0; k < 14; k++) { const a = p.rng() * Math.PI, d = Math.sqrt(p.rng()) * 0.85, fx = x + Math.cos(a) * 4 * d, fy = y - Math.sin(a) * 4 * d; p.add(0, T.WHITE, oval(fx, fy, 0.24, 0.21, 6)); p.add(1, T.GOLD, oval(fx, fy, 0.08, 0.08, 5)); }
  }
}
/** Steinkreis: aufrechte und umgestürzte Steine auf einer Ellipse, manchmal mit Decksteinen. */
function stoneCircle(p) {
  const n = 7 + Math.floor(p.rng() * 4), rx = span(p, 7, 9.5), ry = rx * 0.4, king = p.rng() < 0.4;
  tufts(p, 0, 0.2, rx * 1.1, ry * 1.2);
  const st = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + 0.2; return [Math.cos(a) * rx, Math.sin(a) * ry, i]; }).sort((a, b) => a[1] - b[1]);
  for (const [x, y, i] of st) {
    p.group(); const w = span(p, 0.8, 1.2), h = span(p, 2.8, 5), l = span(p, -0.5, 0.5);
    if (p.rng() < 0.16) { shape(p, 0, T.STONE, blob(x, y, 1.9, 0.65, 8, p.rng, 0.12), 0.2); continue; }
    const r = [[x - w, y + 0.3], [x - w * 0.8 + l, y - h * 0.8], [x - w * 0.3 + l, y - h], [x + w * 0.5 + l, y - h * 0.94], [x + w * 0.85 + l, y - h * 0.7], [x + w, y + 0.3]];
    shape(p, 0, T.STONE_L, r, 0.24); p.add(2, T.STONE, clip(r, x + w * 0.2 + l, y - h, x + w * 0.15, y)); if (i % 3 === 0) p.add(3, T.MOSS, blob(x - w * 0.3, y - h * 0.3, 0.5, 0.7, 8, p.rng, 0.2));
  }
  if (king) { // hoher Stein in der Mitte, einst mit Zeichen versehen
    p.group(); const l = span(p, -0.7, 0.7), r = [[-1.3, 1.2], [-1.05 + l * 0.6, -4.4], [l, -7], [1 + l * 0.6, -4.2], [1.4, 1.2]];
    shape(p, 0, T.STONE_L, r, 0.26); p.add(2, T.STONE, [[l, -7], [1 + l * 0.6, -4.2], [1.4, 1.2], [0.4, 1.2]]);
    for (const y of [-3.8, -2.6, -1.5]) line(p, 3, T.HATCH, [[-0.6 + l * 0.4, y], [0, y - 0.5], [0.3, y + 0.2]], 0.16); p.add(3, T.MOSS, blob(-0.6, 0.2, 0.8, 0.9, 8, p.rng, 0.2));
  } else rubble(p, 0, 0.4, 2, 3);
}
function angmarSpire(p) {
  rubble(p, 0, 1, 8, 6, MAT.dark);
  for (const [x, h, w] of [[-4.6, 10, 2.6], [4.8, 8.6, 2.4], [0, 17, 3.8]]) { p.group(); const hh = h * span(p, 0.85, 1.1), l = span(p, -0.8, 0.8), r = [[x - w, 1], [x - w * 0.55, -hh * 0.45], [x - w * 0.62, -hh * 0.5], [x + l, -hh], [x + w * 0.42, -hh * 0.52], [x + w * 0.62, -hh * 0.4], [x + w, 1]]; shape(p, 0, T.TOWER_M, r, 0.3); p.add(2, T.TOWER_D, clip(r, x + l, -hh, x + 0.2, 1)); p.add(3, T.SNOW_S, [[x + l, -hh], [x - w * 0.3, -hh * 0.72], [x, -hh * 0.76]]); for (const f of [0.2, 0.36]) p.add(4, T.GHOST, archRing(x - 0.3, -hh * f, 0.5, 1.2, true)); }
}
/** Elbenbauten: Turmpaar mit Brücke, Einzelturm, Halle mit Kuppel, kleine Stadt oder Säulenrund. */
function elvenSpire(p) {
  tufts(p, 0, 1, 11, 3.4); const kind = Math.floor(p.rng() * 5), s = p.rng() < 0.5 ? -1 : 1, roof = pick(p, LINDON_ROOFS);
  const spire = (x, y, w, h, o = {}) => elfTower(p, x, y, w, h, roof, { roofH: w * span(p, 1.7, 2.5), ...o });
  const hall = (x, y, w, h) => {
    p.group(); shape(p, 0, T.WHITE, rect(x - w, y - h, x + w, y), 0.24); p.add(2, T.WHITE_D, rect(x + w * 0.4, y - h, x + w, y));
    for (let i = 0; i < 3; i++) p.add(3, T.INK, archRing(x + (i - 1) * w * 0.58, y, w * 0.3, h * 0.72, true));
    const d = domeRing(x, y - h, w * 0.8, w * 0.62, 14); shape(p, 4, roof.l, d, 0.22); p.add(6, roof.d, clip(d, x + w * 0.3, y - h * 3, x + w * 0.2, y)); p.add(6, T.GOLD, stroke(x, y - h - w * 0.6, x, y - h - w * 0.6 - 1.6, 0.3, 0.06));
  };
  if (kind === 0) {
    const h = span(p, 8, 12), y = -h * span(p, 0.45, 0.62);
    p.group(); shape(p, 0, T.WHITE, [[-3.4, y], [3.4, y], [3.4, y + 0.8], [0, y + 0.35], [-3.4, y + 0.8]], 0.2);
    spire(-3.6 * s, 0, 2.2, h); spire(3.6 * s, 0.6, 2.6, h * span(p, 0.7, 1.25), { door: true });
  } else if (kind === 1) { spire(0, 0.6, span(p, 3.2, 4.2), span(p, 13, 18), { door: true }); if (p.rng() < 0.5) hall(4.6 * s, 1.6, 2, 2); }
  else if (kind === 2) { spire(-5 * s, -0.6, 2, span(p, 6, 10)); hall(0.6 * s, 0.8, span(p, 3.4, 4.6), span(p, 3.2, 4.2)); }
  else if (kind === 3) {
    for (const [x, y] of plots(p, 4 + Math.floor(p.rng() * 3), 8.5, 3, 3.4, 1.4)) if (p.rng() < 0.65) spire(x, y, span(p, 1.5, 2.6), span(p, 4, 11)); else cot(p, x, y, span(p, 3, 4), span(p, 1.8, 2.4), MAT.white, roof, { rh: 1.8 });
  } else {
    const n = 6 + Math.floor(p.rng() * 3);
    p.group(); shape(p, 0, T.WHITE, oval(0, 0.6, 7, 2.3, 20), 0.22);
    for (const a of Array.from({ length: n }, (_, i) => (i / n) * TAU + 0.3).sort((a, b) => Math.sin(a) - Math.sin(b))) { p.group(); column(p, Math.cos(a) * 6, 0.6 + Math.sin(a) * 1.7, 0.8, span(p, 4.6, 5.4)); }
    spire(0, 0.6, 1.8, span(p, 7, 10));
  }
  for (let i = 0; i < Math.floor(p.rng() * 4); i++) { const h = span(p, 5, 7.5); nature(p, pick(p, ["tree_pine_1", ...LEAFY.slice(0, 5)]), (i % 2 ? 1 : -1) * span(p, 8, 11), span(p, 0, 3), h * 0.7, h); }
}
function spiderweb(p) {
  p.group(); const n = 9, r = 7.6, a0 = p.rng(), at = (i, d) => { const a = a0 + (i / n) * TAU; return [Math.cos(a) * r * d, Math.sin(a) * r * d * 0.92 - 4]; }, len = Array.from({ length: n + 1 }, () => span(p, 0.8, 1.15)); len[n] = len[0];
  for (let i = 0; i < n; i++) line(p, 0, T.FOAM, [at(i, 0), at(i, len[i])], 0.17, 0.12);
  for (const d of [0.18, 0.34, 0.52, 0.7, 0.87]) for (let i = 0; i < n; i++) { if (p.rng() < 0.08) continue; const a = at(i, d * len[i]), b = at(i + 1, d * len[i + 1]), m = at(i + 0.5, d * 0.86); line(p, 0, T.FOAM, chaikin([a, m, b], 1, false), 0.13); }
  if (p.rng() < 0.5) { const [x, y] = at(2, 0.5); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) line(p, 1, T.INK, [[x, y], [x + s * (1 + i * 0.1), y - 1 + i * 0.6], [x + s * 1.7, y - 0.3 + i * 0.7]], 0.17, 0.08); p.add(2, T.INK, oval(x, y + 0.35, 0.62, 0.8, 10)); p.add(2, T.INK, oval(x, y - 0.5, 0.4, 0.38, 8)); }
  else { const [x, y] = at(4, 0.55); shape(p, 1, T.WHITE_D, oval(x, y, 0.55, 1.4, 10), 0.14); for (const f of [-0.7, 0, 0.6]) line(p, 3, T.HATCH, [[x - 0.5, y + f], [x + 0.5, y + f + 0.25]], 0.1); }
}

// ---------------------------------------------------------------------------------------------- Brücken, Mühlen, Furten
/** Steinbrücke in Fahrbahnrichtung `dir` (Bogenmaß, y nach unten), über den echten Flusslauf gelegt. */
export function stoneBridge(p, dir = 0, len = 13, width = 3.2, arches = 1) {
  let c = Math.cos(dir), s = Math.sin(dir); if (c < 0) { c = -c; s = -s; }
  const n = 16, rise = len * 0.17, sq = 0.8, half = width / 2;
  const at = (f, side, lift = 0) => [c * len * (f - 0.5) - s * half * side, (s * len * (f - 0.5) + c * half * side) * sq - Math.sin(f * Math.PI) * rise - lift];
  const edge = (side, lift = 0) => Array.from({ length: n + 1 }, (_, i) => at(i / n, side, lift));
  const nearSide = 1; // c >= 0, also liegt side = +1 vorn
  p.group(); const g = (f, side) => [c * len * (f - 0.5) - s * half * side, (s * len * (f - 0.5) + c * half * side) * sq];
  p.add(0, T.SHADOW, [g(0, -1), g(1, -1), g(1, 1.7), g(0, 1.7)]);
  // Stirnseite mit Bögen, sichtbar je nach Neigung
  const face = edge(nearSide, -0.2), base = Array.from({ length: n + 1 }, (_, i) => { const q = g(i / n, nearSide); return [q[0], q[1] + 0.9]; });
  shape(p, 1, T.STONE, face.concat(base.slice().reverse()), 0.26);
  if (c > 0.45) for (let k = 0; k < arches; k++) {
    const f0 = 0.2 + (0.6 * k) / arches + 0.03, f1 = 0.2 + (0.6 * (k + 1)) / arches - 0.03, under = [];
    for (let i = 0; i <= 8; i++) { const f = lerp(f0, f1, i / 8), q = g(f, nearSide); under.push([q[0], q[1] + 0.9 - Math.sin((i / 8) * Math.PI) * (rise * 0.8 + 0.5)]); }
    p.add(3, T.INK, offset(under, 0.2)); p.add(4, T.WATER, under);
  }
  shape(p, 5, T.STONE_L, edge(-1).concat(edge(1).reverse()), 0.24); // Fahrbahn
  for (let i = 1; i < n; i++) line(p, 7, T.HATCH, [at(i / n, -0.8), at(i / n, 0.8)], 0.1);
  shape(p, 8, T.STONE, edge(-1, 0.75).concat(edge(-1).reverse()), 0.16); shape(p, 10, T.STONE_L, edge(1, 0.8).concat(edge(1, -0.2).reverse()), 0.2);
  for (const f of [0.02, 0.98]) for (const side of [-1, 1]) { const [x, y] = at(f, side); shape(p, side < 0 ? 8 : 12, T.STONE_L, rect(x - 0.45, y - 1.5, x + 0.45, y + 0.3), 0.16); }
}
function bridgeSymbol(p, v, o) { stoneBridge(p, o.dir ?? 0, o.span ?? 11, 3, (o.span ?? 0) > 15 ? 3 : 1); }

/** Wassermühle: Rad zeigt zum Fluss (o.side = -1 links, 1 rechts vom Haus). */
function watermill(p, v, o) {
  const s = o.side ?? 1, x = -4.4 * s; tufts(p, x, 0.6, 8, 3);
  cot(p, x, 0.6, 6.4, 3.8, MAT.stone, pick(p, [ROOF.thatch, ROOF.red]), { rh: 3, chimney: "smoke", door: -0.4 * s });
  p.group(); const wx = 0, wy = -0.9, r = 2.7; p.add(0, T.INK, oval(wx, wy, r + 0.25, r + 0.25, 24)); p.add(1, T.BARK, oval(wx, wy, r, r, 24)); p.add(2, T.INK, oval(wx, wy, r * 0.74, r * 0.74, 22)); p.add(3, T.STONE, oval(wx, wy, r * 0.68, r * 0.68, 22));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, c = Math.cos(a), q = Math.sin(a); line(p, 4, T.BARK_L, [[wx, wy], [wx + c * r, wy + q * r]], 0.24); line(p, 4, T.BARK_D, [[wx + c * r * 0.86 - q * 0.5, wy + q * r * 0.86 + c * 0.5], [wx + c * r * 1.08 + q * 0.4, wy + q * r * 1.08 - c * 0.4]], 0.32); } p.add(5, T.BARK_D, oval(wx, wy, 0.5, 0.5, 10));
  for (let i = 0; i < 5; i++) p.add(6, T.FOAM, blob(wx + span(p, -1.8, 1.8), wy + r + span(p, -0.1, 0.5), 0.7, 0.28, 8, p.rng, 0.15)); if (p.rng() < 0.6) nature(p, "tree_leaf_2", x - 5 * s, 1.4, 4.4, 6);
}

/** Furt: Trittsteine im flachen Wasser. */
const SHALLOW = fx({ feather: 1.6, a: 0.6 });
export function ford(p, dir = 0) {
  p.group(); p.add(0, T.WATER_L, chaikin(blob(0, 0, 5.6, 2.8, 14, p.rng, 0.16), 2), SHALLOW); // seichte Stelle im Fluss der Karte
  for (let i = 0; i < 8; i++) { const x = span(p, -6, 6), y = span(p, -2.6, 2.6); line(p, 2, T.FOAM, [[x - 1, y], [x, y - 0.2], [x + 1, y]], 0.17, 0.05); }
  const c = Math.cos(dir), s = Math.sin(dir); for (let i = 0; i < 7; i++) { const f = -8.4 + i * 2.8, x = c * f + span(p, -0.4, 0.4), y = s * f * 0.7 + span(p, -0.4, 0.4); const b = blob(x, y, 1.1, 0.66, 7, p.rng, 0.12); p.add(3, T.FOAM, offset(b, 0.42)); shape(p, 4, T.STONE, b, 0.16); p.add(6, T.STONE_L, blob(x - 0.2, y - 0.18, 0.6, 0.28, 6, p.rng, 0.12)); }
  for (const k of [-1, 1]) { p.group(); const x = c * 10 * k, y = s * 7 * k - 0.6; shape(p, 0, T.STONE, [[x - 0.7, y + 1], [x - 0.5, y - 2.4], [x + 0.4, y - 2.6], [x + 0.7, y + 1]], 0.2); } reeds(p, -5, -3, 4, 2.4); reeds(p, 6, 3.6, 4, 2.4);
}
export function eorlsMound(p) { mound(p, 0, 1, 26, 9, T.GRASS); barrowRohan(p, 0, null, 4); p.group(); shape(p, 0, T.STONE_L, [[-1.4, -7.8], [-1, -13.6], [0, -14.6], [1, -13.4], [1.4, -7.8]], 0.24); p.add(2, T.STONE, [[0.2, -14.4], [1, -13.4], [1.4, -7.8], [0.3, -7.8]]); p.add(3, T.GOLD, oval(-0.1, -11.4, 0.55, 0.55, 12)); }
export function harlond(p) {
  tufts(p, -4, -1.6, 15, 4); water(p, chaikin(blob(3, 4, 15, 4, 18, p.rng, 0.05), 1), 3, 4, 15, 3.6);
  for (const [x, w] of [[-13, 5], [-7, 5.6], [-0.6, 5], [5.4, 4.6]]) cot(p, x, -0.6, w, 3, MAT.stone, ROOF.blue, { rh: 2.2 });
  p.group(); shape(p, 0, T.STONE_L, [[-14, 0.6], [11, 0.6], [11, 2.6], [-14, 2.6]], 0.26); p.add(2, T.STONE, rect(-14, 1.5, 11, 2.6)); for (const x of [-9, 3]) { shape(p, 3, T.BARK_L, rect(x - 0.9, 1.4, x + 0.9, 7.4), 0.2); for (let i = 0; i < 7; i++) p.add(5, T.HATCH, rect(x - 0.9, 2 + i * 0.8, x + 0.9, 2.1 + i * 0.8)); } boat(p, -3.4, 5.4, 0.9); boat(p, 9, 6.4, 1.05);
}
export function cormallen(p) {
  tufts(p, 0, 0.6, 17, 6); for (const [x, y, t] of [[-10, -1.4, T.WHITE], [9.6, -1.8, T.ROOF_B], [-4, -2.6, T.GOLD], [3.6, -2.4, T.WHITE]]) { p.group(); shape(p, 0, t, [[x - 2.6, y], [x - 1.8, y - 2.2], [x, y - 4.4], [x + 1.8, y - 2.2], [x + 2.6, y]], 0.22); p.add(2, T.INK, archRing(x, y, 1.2, 2.2, true)); p.add(2, T.HATCH, [[x, y - 4.4], [x + 1.8, y - 2.2], [x + 2.6, y], [x + 1.4, y]]); p.add(3, T.INK, rect(x - 0.06, y - 6, x + 0.06, y - 4.3)); p.add(3, T.GOLD, [[x, y - 6], [x + 1.5, y - 5.6], [x, y - 5.2]]); }
  p.group(); for (let i = 0; i < 46; i++) p.add(0, i % 4 ? T.GOLD : T.WHITE, oval(span(p, -13, 13), span(p, 0, 5), 0.24, 0.2, 6)); // Blumen
  nature(p, "tree_leaf_1", -15, 2.4, 6, 8); nature(p, "tree_leaf_2", 15, 2, 6, 8);
}
export function ravenhill(p) { crag(p, 0, 2, 11, 15, "snow"); p.group(); shape(p, 0, T.STONE, [[-3.6, -9.6], [-3.2, -14], [3.2, -14], [3.6, -9.6]], 0.26); p.add(2, T.INK, archRing(0, -9.8, 1.6, 2.6)); for (let i = 0; i < 4; i++) shape(p, 0, T.STONE_L, rect(-3.3 + i * 1.8, -15, -2.2 + i * 1.8, -13.9), 0.16); for (const [x, y] of [[6, -16], [8.4, -13.6], [-7, -15]]) line(p, 3, T.INK, [[x - 1.4, y - 0.6], [x, y], [x + 1.4, y - 0.7]], 0.32, 0.1); }
/** Dorf an einem benannten Ort, im Stil der Gegend. */
export function namedVillage(p, v, props) {
  const n = props.name_en;
  if (n === "Field of Cormallen") cormallen(p);
  else if (n === "Tumladen") villageGondor(p);
  else if (n === "Grimslade") villageRohan(p);
  else if (n === "Staddle") villageMen(p);
  else villageShire(p);
}

// ---------------------------------------------------------------------------------------------- Tabelle
/** Sprite-Anfang -> Zeichnung. scale: Daten-Pixel je Einheit, dy: Grundlinie unter der Bildmitte. */
const SMALL = [
  ["village_galadhrim", villageGaladhrim, 0.74, 3], ["village_silvan", villageSilvan, 0.74, 3], ["village_lindon", villageLindon, 0.74, 3], // Reihenfolge zählt: vor "village_"
  ["village_north", villageNorthmen, 0.74, 3], ["village_dwarf", villageDwarf, 0.74, 3], ["village_dunland", villageDunland, 0.74, 3], ["village_nurn", villageNurn, 0.74, 3],
  ["village_shire", villageShire, 0.74, 3], ["village_gondor", villageGondor, 0.74, 3], ["village_rohan", villageRohan, 0.74, 3],
  ["village_harad", villageHarad, 0.7, 3], ["village_rhun", villageRhun, 0.7, 3], ["village_", villageMen, 0.74, 3],
  ["field_patch", drawField, 1, 0], ["vineyard", drawField, 1, 0],
  ["marsh_fallen", marshFallen, 0.55, 0], ["marsh_", marsh, 0.62, 0], ["dune", dune, 1.45, 1], ["ice_floe", iceFloe, 0.9, 0], ["oasis", oasis, 0.6, 1],
  ["mordor_crack", crack, 0.8, 0], ["mordor_pit", pit, 0.62, 0], ["orc_camp", orcCamp, 0.6, 3],
  ["ruin_arnor", ruinArnor, 0.56, 3], ["ruin_elven", ruinElven, 0.58, 3], ["barrow_eriador", barrowEriador, 0.62, 3], ["barrow_rohan", barrowRohan, 0.55, 2],
  ["angmar_spire", angmarSpire, 0.65, 5], ["elven_spire", elvenSpire, 0.62, 6], ["spiderweb", spiderweb, 0.7, 2],
  ["detail_standing_stones", stoneCircle, 0.6, 2],
  ["detail_stone_bridge", bridgeSymbol, 0.5, 0], ["detail_watermill", watermill, 0.5, 0],
];
const BED_DY = 45; // Moorboden liegt unter allen Tümpeln der Nachbarschaft
/** Diese Sorten darf ein Bereich in seinem Gebiet selbst zeichnen, siehe areas/README.md. */
export const OWN_KINDS = SMALL.map(([k]) => k).filter((k) => /^(village|ruin|barrow|orc_camp|angmar_spire|elven_spire|detail_standing)/.test(k));
const spec = (sprite) => SMALL.find(([k]) => sprite.startsWith(k));

export const isSmallSprite = (sprite) => Boolean(spec(sprite));

/** Zeichnet ein Kleinteil in Daten-Pixeln nach out.raw(). o wie in hires_art.js. */
export function buildSmall(o, out) {
  const [kind, standard, base, dy] = spec(o.sprite), draw = o.own?.[kind] ?? standard;
  let seed = hashXY(o.x, o.y, 0x51ed27); // Bits durchmischen, sonst ähneln sich Nachbarn
  seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d);
  seed = (seed ^ (seed >>> 13)) >>> 0;
  const p = new Pen(seed);
  draw(p, seed % 97, o);
  const scale = base * (0.85 + 0.15 * (o.scale ?? 1));
  for (const { sk, tone, polys, fx: f } of p.items.values()) {
    out.raw((o.sort - (p.bed && sk === 0 ? BED_DY : 0)) * 1024 + sk, tone,
      polys.map((ring) => ring.map(([lx, ly]) => [o.x + lx * scale, o.y + dy + ly * scale])), placeFx(f, o.y + dy, scale));
  }
}
