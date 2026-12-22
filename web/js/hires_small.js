/**
 * Kleinteile als Vektor (hires_small.js): Dörfer, Felder, Sümpfe, Dünen, Ruinen, Orklager, Brücken,
 * Mühlen. Jedes Stück entsteht aus seiner Koordinate, zwei Dörfer sehen daher nie gleich aus.
 *
 * hires_worker.js ruft buildSmall() für die Objekte im Kartenausschnitt. Die Tabelle SMALL ganz unten
 * ordnet Sprite-Anfänge den Zeichnungen zu. Lokale Koordinaten wie in hires_kit.js, etwa ±20 breit.
 * Die Bauteile sind schlichter als bei den benannten Orten, weil viele davon zugleich sichtbar sind.
 */

import { dataToLngLat } from "./proj.js";
import { TONE as T, hashXY, blob, chaikin, stroke, ribbon, lerp } from "./hires_art.js";
import {
  TAU, Pen, offset, rect, oval, shape, line, MAT, ROOF, archRing, domeRing, tower, ruinWall, rubble,
  smoke, ground, water, clip, nature, column, path, fence, crag, hobbitHole, boat,
} from "./hires_kit.js";

const pick = (p, list) => list[Math.floor(p.rng() * list.length) % list.length];
const span = (p, a, b) => a + p.rng() * (b - a);

// ---------------------------------------------------------------------------------------------- Dörfer
/** Schlichtes Haus: Traufseite oder (gable) Giebelseite. */
function cot(p, x, y, w, h, m, roof, o = {}) {
  p.group();
  const e = w / 2, t = y - h, rh = o.rh ?? h * 1.05;
  p.add(0, T.SHADOW, [[x - e, y], [x + e, y], [x + e + 1.3, y + 0.5], [x - e + 0.8, y + 0.6]]);
  if (o.chimney) shape(p, 1, T.ROCK_M, rect(x + e * 0.4, t - rh - 0.7, x + e * 0.4 + 0.8, t - rh * 0.4), 0.2);
  const y1 = t - rh;
  if (o.gable) {
    shape(p, 3, m.l, [[x - e, y], [x - e, t], [x, y1], [x + e, t], [x + e, y]], 0.26);
    p.add(5, m.d, [[x + e * 0.3, y], [x + e * 0.3, y1 + rh * 0.3], [x + e, t], [x + e, y]]);
  } else {
    shape(p, 3, m.l, rect(x - e, t, x + e, y), 0.26);
    p.add(5, m.d, rect(x + e * 0.4, t, x + e, y));
    p.add(5, m.d, rect(x - e, t, x + e, t + h * 0.2));
  }
  if (o.beams) for (const f of [-0.95, 0.95, -0.3, 0.32]) p.add(6, T.BARK_D, rect(x + e * f - 0.09, t + 0.1, x + e * f + 0.09, y));
  const dx = o.gable ? 0 : e * (o.door ?? 0.12), dw = Math.min(1.2, w * 0.24);
  p.add(6, T.INK, archRing(x + dx, y, dw + 0.3, h * 0.72)); p.add(7, T.BARK_D, archRing(x + dx, y, dw, h * 0.62));
  for (const f of o.gable ? [-0.62, 0.62] : [-0.6, 0.72]) {
    const s = Math.min(0.42, h * 0.16), wx = x + e * f, wy = t + h * 0.5;
    p.add(6, T.INK, rect(wx - s - 0.12, wy - s - 0.12, wx + s + 0.12, wy + s + 0.12)); p.add(7, T.WINDOW, rect(wx - s, wy - s, wx + s, wy + s));
  }
  if (o.gable) {
    for (const s of [-1, 1]) shape(p, 8, s < 0 ? roof.l : roof.d, [[x, y1 - 0.45], [x + s * (e + 0.6), t + 0.35], [x + s * (e + 0.3), t + 0.85], [x, y1 + 0.4]], 0.2);
  } else {
    const r = [[x - e - 0.5, t + 0.3], [x - e * 0.78, y1], [x + e * 0.78, y1], [x + e + 0.5, t + 0.3]];
    shape(p, 8, roof.l, r, 0.26);
    p.add(10, roof.d, [[x + e * 0.3, y1], r[2], r[3], [x + e * 0.45, t + 0.3]]);
    for (const f of [0.36, 0.7]) { const xx = lerp(e * 0.78, e + 0.5, f), yy = lerp(y1, t + 0.3, f); p.add(11, T.HATCH, rect(x - xx, yy, x + xx, yy + 0.09)); }
    for (let i = 0; i < w * 0.8; i++) { const f = p.rng() * 0.75, tx = x + (p.rng() - 0.5) * w * 0.95, yy = lerp(y1, t, f); p.add(11, T.HATCH, rect(tx, yy, tx + 0.08, yy + rh * 0.2)); }
  }
  if (o.chimney === "smoke") smoke(p, x + e * 0.4 + 0.4, y1 - 0.8, 0.75);
}

/** n Plätze ohne Überlappung, von hinten nach vorn sortiert. */
function plots(p, n, rx, ry, dx = 6, dy = 3) {
  const out = [];
  for (let tries = 0; tries < 90 && out.length < n; tries++) {
    const a = p.rng() * TAU, d = Math.sqrt(p.rng());
    const x = Math.cos(a) * rx * d, y = Math.sin(a) * ry * d;
    if (out.every((q) => Math.abs(q[0] - x) > dx || Math.abs(q[1] - y) > dy)) out.push([x, y]);
  }
  return out.sort((a, b) => a[1] - b[1]);
}

function well(p, x, y) {
  p.group();
  shape(p, 0, T.STONE, [[x - 1, y], [x - 1, y - 1], [x + 1, y - 1], [x + 1, y]], 0.18); p.add(2, T.INK, oval(x, y - 1, 1, 0.32, 10)); p.add(3, T.WATER, oval(x, y - 0.95, 0.75, 0.2, 10));
  for (const s of [-0.85, 0.85]) p.add(4, T.BARK_D, rect(x + s - 0.1, y - 2.8, x + s + 0.1, y - 1));
  shape(p, 4, T.THATCH_D, [[x - 1.4, y - 2.6], [x, y - 3.7], [x + 1.4, y - 2.6]], 0.16);
}
function haystack(p, x, y, s = 1) {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.5 * s, y, 1.7 * s, 0.4 * s, 10));
  const r = domeRing(x, y, 1.35 * s, 2.1 * s, 9); shape(p, 1, T.THATCH, r, 0.18); p.add(3, T.THATCH_D, clip(r, x + 0.5 * s, y - 3, x + 0.3 * s, y));
  for (const f of [-0.5, 0, 0.45]) line(p, 4, T.HATCH, [[x + f * s, y - 0.2], [x + f * 0.5 * s, y - 1.5 * s]], 0.09);
}
function woodpile(p, x, y) {
  p.group(); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { shape(p, 0, T.BARK_L, oval(x + (i + r / 2) * 0.72, y - 0.35 - r * 0.6, 0.34, 0.32, 8), 0.12); p.add(2, T.BARK, oval(x + (i + r / 2) * 0.72, y - 0.35 - r * 0.6, 0.12, 0.11, 6)); }
}
function garden(p, x, y) {
  p.group(); for (let r = 0; r < 3; r++) { p.add(0, T.EARTH, rect(x - 1.7 + r * 0.2, y + r * 0.75, x + 1.7 + r * 0.2, y + 0.45 + r * 0.75)); for (let i = 0; i < 6; i++) p.add(1, i % 3 === r ? T.ROOF_R : T.LEAF_M, oval(x - 1.4 + i * 0.56 + r * 0.2, y + 0.1 + r * 0.75, 0.22, 0.24, 6)); }
}
function windmill(p, x, y) {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.8, y, 2.8, 0.6, 12));
  const b = [[x - 1.9, y], [x - 1.2, y - 6], [x + 1.2, y - 6], [x + 1.9, y]]; shape(p, 1, T.WHITE, b, 0.26); p.add(3, T.WHITE_D, clip(b, x + 0.5, y - 6, x + 0.5, y));
  p.add(4, T.INK, archRing(x, y, 1.3, 1.9)); p.add(5, T.BARK, archRing(x, y, 1, 1.7)); p.add(4, T.INK, oval(x, y - 3.4, 0.45, 0.5, 9));
  shape(p, 4, T.THATCH_D, [[x - 1.7, y - 5.8], [x, y - 8.2], [x + 1.7, y - 5.8]], 0.22);
  const a0 = p.rng() * 1.5, cx = x, cy = y - 6.2;
  for (let i = 0; i < 4; i++) {
    const a = a0 + (i * TAU) / 4, c = Math.cos(a), s = Math.sin(a);
    shape(p, 7, T.WHITE, [[cx + c * 1 - s * 0.1, cy + s * 1 + c * 0.1], [cx + c * 4.6 - s * 0.1, cy + s * 4.6 + c * 0.1], [cx + c * 4.6 - s * 1.2, cy + s * 4.6 + c * 1.2], [cx + c * 1 - s * 1, cy + s * 1 + c * 1]], 0.13);
    line(p, 9, T.BARK_D, [[cx, cy], [cx + c * 4.9, cy + s * 4.9]], 0.24);
  }
  p.add(10, T.BARK_D, oval(cx, cy, 0.42, 0.42, 9));
}
const EXTRAS = { well: (p, x, y) => well(p, x, y), hay: (p, x, y) => haystack(p, x, y, span(p, 0.8, 1.1)), wood: (p, x, y) => woodpile(p, x - 1, y), garden: (p, x, y) => garden(p, x, y - 0.6) };

/** Allgemeines Dorf: Plätze verteilen, Weg, Häuser und Beiwerk nach Tiefe gemischt zeichnen. */
function hamlet(p, o) {
  const n = o.n ?? 4 + Math.floor(p.rng() * 4);
  ground(p, 0, 0.6, 15 + n * 0.7, 5.4 + n * 0.25, o.soil ?? T.GRASS, o.tuft === undefined ? T.LEAF_D : o.tuft);
  const s = p.rng() < 0.5 ? -1 : 1;
  path(p, [[-17 * s, span(p, 1, 4)], [-6 * s, span(p, -1, 2)], [4 * s, span(p, 0.5, 3)], [17 * s, span(p, -2, 3)]], 1.2, 1);
  const spots = plots(p, n + 2, 13.5, 4.6, o.dx ?? 6, o.dy ?? 2.8);
  const first = Math.floor(spots.length * 0.35);
  spots.forEach(([x, y], i) => {
    if (i === first && o.main) o.main(p, x, y);
    else if (o.extras && (i === spots.length - 1 || i === 1)) EXTRAS[pick(p, o.extras)](p, x, y);
    else o.house(p, x, y);
  });
  for (let i = 0; i < (o.trees ?? 2); i++) { const k = i % 2 ? 1 : -1; nature(p, pick(p, o.tree ?? ["tree_leaf_1", "tree_leaf_2"]), k * s * span(p, 14.5, 18), span(p, -1.5, 3.5), 4.6, 6.4); }
}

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
    n: 3 + Math.floor(p.rng() * 2), soil: T.GRASS_L, dx: 8, dy: 3.6, extras: ["garden", "hay", "well"], trees: 3,
    house: (q, x, y) => hobbitHole(q, x, y, span(q, 7, 9), span(q, 3.8, 4.7), { door: pick(q, doors), chimney: q.rng() < 0.6, wins: q.rng() < 0.5 ? [-1, 1] : [q.rng() < 0.5 ? -1 : 1] }),
    main: p.rng() < 0.3 ? windmill : undefined,
  });
}
function villageGondor(p) {
  hamlet(p, {
    extras: ["well", "garden", "wood"], tree: ["tree_pine_1", "tree_leaf_1"],
    house: (q, x, y) => cot(q, x, y, span(q, 4.2, 5.6), span(q, 2.4, 3.2), q.rng() < 0.75 ? MAT.white : MAT.stone, q.rng() < 0.75 ? ROOF.blue : ROOF.dark, { rh: span(q, 1.7, 2.3), gable: q.rng() < 0.35, chimney: q.rng() < 0.35 }),
    main: (q, x, y) => { const f = q.rng() < 0.5; tower(q, x, y, 3.2, span(q, 7, 9.5), MAT.white, f ? { flag: T.WHITE, door: true } : { roof: ROOF.blue, roofH: 3.4, door: true }); },
  });
}
function villageRohan(p) {
  const pal = p.rng() < 0.55;
  if (pal) fence(p, -14, 14, -3.6, 1.8);
  hamlet(p, {
    soil: T.GRASS_L, extras: ["hay", "wood", "hay"], trees: pal ? 0 : 1,
    house: (q, x, y) => cot(q, x, y, span(q, 4.4, 5.8), span(q, 1.6, 2), MAT.wood, ROOF.thatch, { rh: span(q, 2.6, 3.2), gable: q.rng() < 0.4, chimney: false }),
    main: (q, x, y) => {
      cot(q, x, y, 8.6, 2.4, MAT.wood, ROOF.thatch, { rh: 3.8, gable: q.rng() < 0.5 });
      for (const k of [-1, 1]) line(q, 12, T.GOLD, [[x, y - 6.2], [x + k * 0.8, y - 7.3], [x + k * 1.5, y - 7.2]], 0.32, 0.12); // gekreuzte Pferdeköpfe
    },
  });
  p.group(); // Koppel mit Pferden
  const kx = p.rng() < 0.5 ? -11 : 11;
  for (let i = 0; i < 2; i++) horse(p, kx + i * 3.4 - 1.7, 6.4 + i * 0.5, i ? T.BARK : T.WHITE);
  fence(p, kx - 5, kx + 5, 7.8, 1.1);
}
function horse(p, x, y, tone) {
  p.group(); const s = p.rng() < 0.5 ? -1 : 1, q = (a, b) => [x + a * s, y + b];
  for (const a of [-0.85, -0.5, 0.55, 0.85]) p.add(0, T.INK, rect(x + a * s - 0.11, y - 0.95, x + a * s + 0.11, y));
  shape(p, 1, tone, [q(-1.1, -1.7), q(0.6, -1.7), q(1.3, -2.7), q(2, -2.5), q(1.9, -2.15), q(1.5, -2.1), q(1, -1), q(0.6, -0.8), q(-0.9, -0.8)], 0.13);
  line(p, 3, T.BARK_D, [q(-1.1, -1.6), q(-1.5, -1.2), q(-1.4, -0.6)], 0.25, 0.08); line(p, 3, T.BARK_D, [q(0.5, -1.7), q(1.2, -2.7)], 0.24);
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
    soil: T.SAND, tuft: null, dx: 6.2, trees: 0, extras: ["well"],
    house: (q, x, y) => adobe(q, x, y, span(q, 4, 6), span(q, 2.2, 3.8), { dome: q.rng() < 0.22 ? dome : null, awning: q.rng() < 0.3 ? pick(q, [T.ROOF_R, T.ROOF_B, T.GOLD]) : null }),
    main: (q, x, y) => { if (q.rng() < 0.4) tower(q, x + 4.4, y - 0.4, 1.7, 8.4, MAT.sand, { roof: dome, dome: true, roofH: 1.5, win: 2 }); adobe(q, x, y, 7, 4, { dome }); },
  });
  for (let i = 0; i < 2 + (p.rng() < 0.4 ? 1 : 0); i++) palm(p, [-16, 15.4, -10][i], [1.6, 3, 6][i] + span(p, -1, 1), span(p, 5.6, 8));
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
    soil: T.GRASS_L, tuft: T.THATCH_D, extras: ["wood", "hay"], trees: 0,
    house: (q, x, y) => yurt(q, x, y, span(q, 4.6, 6), ...(q.rng() < 0.7 ? c : [T.THATCH, T.THATCH_D])),
    main: (q, x, y) => { yurt(q, x, y, 8, ...c); q.group(); q.add(0, T.INK, rect(x - 0.08, y - 9.4, x + 0.08, y - 5.6)); shape(q, 0, c[0], [[x, y - 9.4], [x + 2.6, y - 9], [x + 1.7, y - 8.5], [x + 2.6, y - 8], [x, y - 7.8]], 0.12); },
  });
  horse(p, span(p, -14, -9), 6, T.BARK); if (p.rng() < 0.6) horse(p, span(p, 9, 14), 5.4, T.BARK_D);
}

// ---------------------------------------------------------------------------------------------- Felder
/** Parzelle als schräges Viereck mit Furchen; f(u, v) liefert Punkte im Feld. */
function parcel(p, c, tone, rows, crop) {
  p.group();
  const at = (u, v) => [lerp(lerp(c[0][0], c[1][0], u), lerp(c[3][0], c[2][0], u), v), lerp(lerp(c[0][1], c[1][1], u), lerp(c[3][1], c[2][1], u), v)];
  p.add(0, T.HATCH, offset(c, 0.22)); p.add(1, tone, c);
  for (let r = 0; r < rows; r++) {
    const v = (r + 0.5) / rows;
    line(p, 2, T.HATCH, [at(0.02, v), at(0.5, v + 0.004), at(0.98, v)], 0.16);
    if (crop) crop(at, v, r);
  }
  return at;
}
function fields(p) {
  const tilt = span(p, -0.2, 0.2), skew = span(p, -0.6, 0.6), n = 2 + Math.floor(p.rng() * 2), w = 30 / n;
  const rot = ([x, y]) => [x - y * skew, y * 0.8 + x * tilt];
  let last = -1;
  for (let i = 0; i < n; i++) for (const row of p.rng() < 0.55 ? [0, 1] : [2]) {
    const y0 = row === 1 ? 0.5 : -7, y1 = row === 0 ? -0.5 : 7, x0 = -15 + i * w + 0.4, x1 = -15 + (i + 1) * w - 0.4;
    let k = Math.floor(p.rng() * 4); if (k === last) k = (k + 1) % 4; last = k;
    const tone = [T.THATCH, T.GRASS, T.EARTH, T.GRASS_L][k];
    const rows = Math.max(4, Math.round((y1 - y0) / 1.5));
    parcel(p, [rot([x0, y0]), rot([x1, y0]), rot([x1, y1]), rot([x0, y1])], tone, rows, (at, v) => {
      const m = Math.round((x1 - x0) * (k === 2 ? 0.7 : 1.1));
      for (let j = 0; j < m; j++) {
        const [gx, gy] = at((j + 0.3 + p.rng() * 0.4) / m, v);
        if (k === 0) p.add(3, j % 3 ? T.THATCH_D : T.GOLD, stroke(gx, gy + 0.2, gx + 0.15, gy - 0.75, 0.16, 0.06));
        else if (k === 2) p.add(3, T.LEAF_M, oval(gx, gy, 0.26, 0.2, 6));
        else p.add(3, k === 1 ? T.LEAF_D : T.GRASS, stroke(gx, gy + 0.15, gx + 0.1, gy - 0.5, 0.18, 0.05));
      }
    });
  }
  // Hecke, Heuhaufen, Vogelscheuche
  p.group();
  for (let i = 0; i < 9; i++) { if (p.rng() < 0.25) continue; const [hx, hy] = rot([-15 + i * 3.8, 8]); shape(p, 0, T.LEAF_M, blob(hx, hy, 1.5, 0.9, 9, p.rng, 0.12), 0.18); p.add(2, T.LEAF_L, blob(hx - 0.4, hy - 0.3, 0.6, 0.3, 7, p.rng, 0.15)); }
  const e = p.rng();
  if (e < 0.4) { haystack(p, -4, 2, 1); haystack(p, -0.6, 3, 0.85); } else if (e < 0.65) {
    p.group(); p.add(0, T.BARK_D, rect(4.9, -3.6, 5.1, 1)); p.add(0, T.BARK_D, rect(3.6, -2.7, 6.4, -2.45)); shape(p, 1, T.ROOF_R, [[4.2, -2.9], [5.8, -2.9], [6, -1], [4, -1]], 0.13); shape(p, 1, T.THATCH, oval(5, -3.5, 0.5, 0.55, 9), 0.12); shape(p, 3, T.BARK, [[4.1, -3.8], [5, -5], [5.9, -3.8]], 0.12);
  }
}
function vineyard(p) {
  const s = span(p, -0.18, 0.18), rows = 5;
  p.group(); p.add(0, T.EARTH, chaikin([[-13, -5.4], [12, -5.4 + s * 6], [14, 5.4 + s * 6], [-14.5, 5.6]], 1));
  for (let r = 0; r < rows; r++) {
    p.group(); const y = -4 + r * 2.3;
    p.add(0, T.SHADOW, ribbon([[-12.6, y + 0.3], [12.8, y + 0.3 + s * 6]], 0.7, 0.7));
    for (let i = 0; i < 12; i++) {
      const x = -12 + i * 2.2 + span(p, -0.2, 0.2), yy = y + ((x + 12) / 25) * s * 6;
      p.add(1, T.BARK_D, rect(x - 0.1, yy - 1.5, x + 0.1, yy + 0.2));
      const b = blob(x, yy - 1.1, 1.05, 0.72, 8, p.rng, 0.16); p.add(2, T.INK, offset(b, 0.16)); p.add(3, i % 3 ? T.LEAF_M : T.LEAF_Y, b); p.add(4, T.LEAF_L, blob(x - 0.3, yy - 1.4, 0.4, 0.22, 6, p.rng, 0.2));
      if (p.rng() < 0.55) for (const [a, c] of [[0, 0], [0.26, 0], [0.13, 0.24]]) p.add(5, T.ROOF_RD, oval(x + a, yy - 0.95 + c, 0.16, 0.16, 6));
    }
  }
}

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
  p.group(); p.add(0, T.MOSS, chaikin(blob(0, 0.4, 12.5, 4.6, 16, p.rng, 0.12), 2));
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0 : -6 + i * (12 / (n - 1)), y = span(p, -1.2, 2.2), rx = (n === 1 ? 9.6 : 5.6) * span(p, 0.8, 1.1), ry = rx * 0.28;
    water(p, chaikin(blob(x, y, rx, ry, 13, p.rng, 0.14), 2), x, y, rx, ry, 0.18);
    for (let k = 0; k < 3; k++) { const lx = x + span(p, -0.6, 0.6) * rx, ly = y + span(p, -0.3, 0.6) * ry; p.add(3, T.LEAF_M, oval(lx, ly, 0.75, 0.32, 9)); if (p.rng() < 0.4) p.add(4, T.WHITE, oval(lx, ly - 0.15, 0.28, 0.2, 6)); }
    reeds(p, x - rx * 0.85, y + ry * 0.2, 5); if (p.rng() < 0.7) reeds(p, x + rx * 0.8, y + ry * 0.5, 4, 2.6);
  }
  if (p.rng() < 0.18) nature(p, "dead_tree_1", span(p, -7, 7), -1, 5, 7);
}
function marshFallen(p, v) {
  // Moorboden ohne Umriss, damit benachbarte Tümpel zu einer Fläche verschmelzen
  p.bed = true; p.group(); p.add(0, T.HILL_D, chaikin(blob(0, 0.6, span(p, 17, 22), span(p, 8, 10.5), 15, p.rng, 0.16), 2));
  const rx = span(p, 9, 14), ring = chaikin(blob(0, 0, rx, rx * span(p, 0.3, 0.42), 13, p.rng, 0.2), 2);
  p.group(); p.add(0, T.HATCH, offset(ring, 0.3)); p.add(1, T.PINE_D, ring);
  for (let i = 0; i < 5; i++) { const x = span(p, -0.7, 0.6) * rx, y = span(p, -0.24, 0.24) * rx; line(p, 2, T.PINE_L, [[x - 1.3, y], [x, y - 0.15], [x + 1.5, y + 0.05]], 0.16, 0.05); }
  const face = (x, y) => { p.add(4, T.MIST, oval(x, y, 2.6, 1.3, 14)); p.add(5, T.GHOST, oval(x, y, 1.15, 0.72, 12)); p.add(6, T.TOWER_D, oval(x - 0.4, y - 0.08, 0.24, 0.13, 7)); p.add(6, T.TOWER_D, oval(x + 0.4, y - 0.08, 0.24, 0.13, 7)); p.add(6, T.TOWER_D, oval(x, y + 0.36, 0.2, 0.08, 6)); };
  if (v % 4) face(-4.6, 0.6); if (v % 3) face(3.6, -0.9); if (v % 5 === 0) face(0.6, 2);
  p.group(); const x = span(p, 5, 8); // Schwert oder Speer im Wasser
  if (v % 5 > 2) { /* nur Wasser */ } else if (v % 2) { line(p, 0, T.INK, [[x, 1], [x + 0.7, -5]], 0.42); line(p, 1, T.STONE_L, [[x, 1], [x + 0.7, -5]], 0.22); line(p, 1, T.GOLD_D, [[x - 0.6, -3.6], [x + 1.6, -3.3]], 0.36); } else { line(p, 0, T.BARK_D, [[x, 1.4], [x - 1.2, -6]], 0.26); shape(p, 1, T.STONE, [[x - 1.6, -5.8], [x - 1.3, -7.6], [x - 0.7, -5.9]], 0.12); }
  for (const lx of [-8.4, 8.8]) { if (p.rng() < 0.6) continue; p.add(2, T.MIST, oval(lx, -2.6, 1.7, 1.9, 14)); p.add(3, T.GHOST, [[lx - 0.4, -1.8], [lx + 0.1, -3.7], [lx + 0.45, -1.8], [lx, -1.4]]); }
  reeds(p, -11, 1.6, 5, 2.8); reeds(p, 11, 2, 4, 2.4);
}
function dune(p) {
  const n = 1 + Math.floor(p.rng() * 3);
  for (let i = 0; i < n; i++) {
    p.group(); const w = span(p, 14, 23) / (i ? 1.6 : 1), h = w * span(p, 0.13, 0.2), x = i ? span(p, -9, 9) : 0, y = i * 2.8 - 1, s = 1, c = x + w * span(p, -0.1, 0.22);
    const crest = chaikin([[x - w * 0.62, y], [x - w * 0.25, y - h * 0.55], [c, y - h], [x + w * 0.38, y - h * 0.35], [x + w * 0.6, y]], 2, false);
    p.add(0, T.SAND, crest.concat([[x + w * 0.2, y + h * 0.28], [x - w * 0.3, y + h * 0.3]]));
    p.add(1, T.SAND_D, chaikin([[c, y - h], [x + w * 0.38, y - h * 0.35], [x + w * 0.6, y], [x + w * 0.3, y + h * 0.2], [c + w * 0.1 * s, y - h * 0.15], [c - w * 0.03, y - h * 0.5]], 1));
    p.add(2, T.HATCH, ribbon(crest, 0.12, 0.2));
    for (let k = 0; k < 3; k++) { const f = 0.25 + k * 0.24; line(p, 2, T.SAND_D, chaikin([[x - w * 0.42 + k, y - h * (0.32 - f * 0.4)], [x - w * 0.2, y - h * (0.42 - f * 0.4)], [x, y - h * (0.28 - f * 0.4)]], 1, false), 0.16, 0.05); }
  }
}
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
  ground(p, 0, 1, 14, 5, T.GRASS); const ring = chaikin(blob(0, 1, 8.4, 2.5, 13, p.rng, 0.12), 2);
  water(p, ring, 0, 1, 8, 2.3);
  for (const [x, y, h] of [[-9, 0, 9], [-5.6, -1.2, 7], [7.4, -0.6, 8.4], [10.4, 1.6, 6.6]]) if (p.rng() < 0.85) palm(p, x + span(p, -1, 1), y, h);
  nature(p, "bush_1", -4, 5, 3.6, 3); if (p.rng() < 0.5) { p.group(); const x = 3; shape(p, 0, pick(p, [T.ROOF_R, T.ROOF_B, T.WHITE]), [[x - 2.6, 6], [x, 2.6], [x + 2.6, 6]], 0.18); p.add(2, T.INK, [[x - 0.6, 6], [x, 3.6], [x + 0.6, 6]]); }
  reeds(p, 7.6, 3.2, 4, 2.2);
}

// ---------------------------------------------------------------------------------------------- Mordor
function crack(p) {
  const pts = [[-13, span(p, -2, 2)]]; for (let i = 1; i <= 7; i++) pts.push([-13 + i * 3.7, span(p, -2.6, 2.6)]);
  const lava = p.rng() < 0.65, rib = (q, w) => {
    const d = q.map((_, i) => w * Math.sin((i / (q.length - 1)) * Math.PI));
    return [...q.map(([x, y], i) => [x, y - d[i]]), ...q.map(([x, y], i) => [x, y + d[i]]).reverse()];
  };
  p.group(); if (lava) p.add(0, T.GLOW, rib(pts, 2.2)); p.add(1, T.ASH, rib(pts, 1.5)); p.add(2, T.INK, rib(pts, 1.05)); if (lava) { p.add(3, T.LAVA, rib(pts, 0.6)); p.add(4, T.LAVA_H, rib(pts, 0.24)); }
  for (let i = 1; i < 7; i++) if (p.rng() < 0.75) { const [x, y] = pts[i], s = i % 2 ? 1 : -1, q = [[x, y], [x + span(p, 0.4, 1.8), y + s * 1.8], [x + span(p, -0.6, 2.4), y + s * span(p, 2.8, 4.6)]]; line(p, 2, T.INK, q, 0.75, 0.1); if (lava) line(p, 3, T.LAVA, q.slice(0, 2), 0.3, 0.06); }
}
function pit(p) {
  p.group(); const r = chaikin(blob(0, 0, 11, 4.4, 13, p.rng, 0.14), 1), lava = p.rng() < 0.55;
  p.add(0, T.SHADOW, offset(r, 1)); shape(p, 1, T.ASH, r, 0.3); const at = (k, d) => r.map(([x, y]) => [x * k, y * k + d]);
  p.add(3, T.MORD_M, at(0.84, 0.3)); p.add(4, T.MORD_D, at(0.7, 0.5)); if (lava) { p.add(5, T.LAVA, at(0.44, 0.7)); p.add(6, T.LAVA_H, at(0.24, 0.7)); } else p.add(5, T.INK, at(0.46, 0.7));
  for (let i = 0; i < 6; i++) { const a = span(p, 0.2, 2.9); line(p, 5, T.HATCH, [[Math.cos(a) * 9.2, Math.sin(a) * 3.6], [Math.cos(a) * 6.8, Math.sin(a) * 2.6 + 0.4]], 0.28, 0.1); }
  if (p.rng() < 0.6) { p.group(); for (const [a, b] of [[7.4, -6.8], [7.4, 0.6]]) p.add(0, T.INK, rect(a - 0.25, b, a + 0.25, 0.8)); line(p, 0, T.INK, [[7.8, -6.4], [1.6, -5.2]], 0.45); line(p, 0, T.HATCH, [[1.8, -5.2], [1.8, -0.6]], 0.14); shape(p, 1, T.BARK, rect(1.1, -0.8, 2.5, 0.4), 0.13); } // Förderkran
  smoke(p, -2, -1.4, 1.2);
}
function orcCamp(p) {
  ground(p, 0, 0.8, 17, 6, T.ASH, null);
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
  ground(p, 0, 0.8, 14, 4.4, T.GRASS); const k = v % 4;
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
  ground(p, 0, 0.8, 13, 4.2, T.GRASS_L); p.group(); shape(p, 0, T.WHITE, [[-9, 1], [-7.6, -1.4], [7.6, -1.4], [9, 1]], 0.24); p.add(2, T.WHITE_D, rect(-9, 1, 9, 1.8));
  const hs = [-6.6, -3.3, 0, 3.3, 6.6].map(() => (p.rng() < 0.35 ? span(p, 2, 4.5) : span(p, 7, 8)));
  hs.forEach((h, i) => { p.group(); column(p, -6.6 + i * 3.3, 0, 1, h); }); p.group();
  for (let i = 0; i < 4; i++) if (hs[i] > 6 && hs[i + 1] > 6) { const x = -4.95 + i * 3.3, y = -Math.min(hs[i], hs[i + 1]) - 0.3; const a = domeRing(x, y, 2.1, 2.1, 9), b = domeRing(x, y, 1.45, 1.4, 9); shape(p, 0, T.WHITE, a.concat(b.reverse()), 0.18); }
  for (let i = 0; i < 6; i++) { const x = span(p, -8, 8); p.add(4, i % 2 ? T.LEAF_M : T.MOSS, blob(x, span(p, -1.6, 1), 1, 0.6, 8, p.rng, 0.25)); if (p.rng() < 0.5) p.add(5, T.WHITE, oval(x, 0.3, 0.2, 0.18, 6)); }
  rubble(p, 3, 3, 7, 5, MAT.white); nature(p, "tree_leaf_2", p.rng() < 0.5 ? -12 : 12, 2.4, 5.4, 7.4);
}
function mound(p, x, y, w, h, tone = T.HILL_M) {
  p.group(); const r = domeRing(x, y, w / 2, h, 14); p.add(0, T.SHADOW, oval(x + 0.8, y, w * 0.54, 0.8, 14)); shape(p, 1, tone, r, 0.26); p.add(3, T.HILL_D, clip(r, x + w * 0.2, y - h, x + w * 0.12, y)); p.add(4, T.HILL_L, chaikin([[x - w * 0.36, y - h * 0.5], [x - w * 0.12, y - h * 0.9], [x + w * 0.06, y - h * 0.86], [x - w * 0.14, y - h * 0.55]], 2));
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
  const n = 7 + Math.floor(p.rng() * 4), rx = span(p, 7, 9.5), ry = rx * 0.4, trilith = p.rng() < 0.4;
  p.group(); p.add(0, T.SHADOW, oval(0.4, 0.6, rx * 1.2, ry * 1.35, 20)); p.add(1, T.GRASS, chaikin(blob(0, 0.2, rx * 1.15, ry * 1.25, 16, p.rng, 0.06), 1));
  const st = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + 0.2; return [Math.cos(a) * rx, Math.sin(a) * ry, i]; }).sort((a, b) => a[1] - b[1]);
  for (const [x, y, i] of st) {
    p.group(); const w = span(p, 0.8, 1.2), h = span(p, 2.8, 5), l = span(p, -0.5, 0.5);
    if (p.rng() < 0.16) { shape(p, 0, T.STONE, blob(x, y, 1.9, 0.65, 8, p.rng, 0.12), 0.2); continue; }
    const r = [[x - w, y + 0.3], [x - w * 0.8 + l, y - h * 0.8], [x - w * 0.3 + l, y - h], [x + w * 0.5 + l, y - h * 0.94], [x + w * 0.85 + l, y - h * 0.7], [x + w, y + 0.3]];
    shape(p, 0, T.STONE_L, r, 0.24); p.add(2, T.STONE, clip(r, x + w * 0.2 + l, y - h, x + w * 0.15, y)); if (i % 3 === 0) p.add(3, T.MOSS, blob(x - w * 0.3, y - h * 0.3, 0.5, 0.7, 8, p.rng, 0.2));
  }
  if (trilith) { p.group(); for (const x of [-2, 2]) { shape(p, 0, T.STONE_L, rect(x - 0.8, -4.6, x + 0.8, 1), 0.24); p.add(2, T.STONE, rect(x + 0.2, -4.6, x + 0.8, 1)); } shape(p, 3, T.STONE_L, [[-3.4, -5.9], [3.3, -6], [3.5, -4.6], [-3.5, -4.5]], 0.24); } else rubble(p, 0, 0.4, 2, 3);
}
function angmarSpire(p) {
  rubble(p, 0, 1, 8, 6, MAT.dark);
  for (const [x, h, w] of [[-4.6, 10, 2.6], [4.8, 8.6, 2.4], [0, 17, 3.8]]) { p.group(); const hh = h * span(p, 0.85, 1.1), l = span(p, -0.8, 0.8), r = [[x - w, 1], [x - w * 0.55, -hh * 0.45], [x - w * 0.62, -hh * 0.5], [x + l, -hh], [x + w * 0.42, -hh * 0.52], [x + w * 0.62, -hh * 0.4], [x + w, 1]]; shape(p, 0, T.TOWER_M, r, 0.3); p.add(2, T.TOWER_D, clip(r, x + l, -hh, x + 0.2, 1)); p.add(3, T.SNOW_S, [[x + l, -hh], [x - w * 0.3, -hh * 0.72], [x, -hh * 0.76]]); for (const f of [0.2, 0.36]) p.add(4, T.GHOST, archRing(x - 0.3, -hh * f, 0.5, 1.2, true)); }
}
function elvenSpire(p) {
  ground(p, 0, 1, 11, 3.4, T.GRASS_L); const h = span(p, 11, 15), s = p.rng() < 0.5 ? -1 : 1;
  tower(p, -4.6 * s, 0, 2.3, h * 0.62, MAT.white, { roof: ROOF.blue, roofH: 3.4, pointed: true, lit: true, win: 2 }); if (p.rng() < 0.6) tower(p, 4.8 * s, 0.2, 2.1, h * 0.46, MAT.white, { roof: ROOF.blue, roofH: 3, pointed: true, lit: true, win: 1 });
  tower(p, 0, 0.6, 3.4, h, MAT.white, { taper: 0.76, roof: ROOF.blue, roofH: 5, pointed: true, lit: true, door: true, win: 3 });
  nature(p, "tree_leaf_1", -8.4, 2, 4.4, 6); nature(p, "tree_pine_1", 8.6, 2, 3.6, 6.8);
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
  const s = o.side ?? 1, x = -4.4 * s; ground(p, x, 0.6, 8, 3, T.GRASS);
  cot(p, x, 0.6, 6.4, 3.8, MAT.stone, pick(p, [ROOF.thatch, ROOF.red]), { rh: 3, chimney: "smoke", door: -0.4 * s });
  p.group(); const wx = 0, wy = -0.9, r = 2.7; p.add(0, T.INK, oval(wx, wy, r + 0.25, r + 0.25, 24)); p.add(1, T.BARK, oval(wx, wy, r, r, 24)); p.add(2, T.INK, oval(wx, wy, r * 0.74, r * 0.74, 22)); p.add(3, T.STONE, oval(wx, wy, r * 0.68, r * 0.68, 22));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, c = Math.cos(a), q = Math.sin(a); line(p, 4, T.BARK_L, [[wx, wy], [wx + c * r, wy + q * r]], 0.24); line(p, 4, T.BARK_D, [[wx + c * r * 0.86 - q * 0.5, wy + q * r * 0.86 + c * 0.5], [wx + c * r * 1.08 + q * 0.4, wy + q * r * 1.08 - c * 0.4]], 0.32); } p.add(5, T.BARK_D, oval(wx, wy, 0.5, 0.5, 10));
  for (let i = 0; i < 5; i++) p.add(6, T.FOAM, blob(wx + span(p, -1.8, 1.8), wy + r + span(p, -0.1, 0.5), 0.7, 0.28, 8, p.rng, 0.15)); if (p.rng() < 0.6) nature(p, "tree_leaf_2", x - 5 * s, 1.4, 4.4, 6);
}

/** Furt: Trittsteine im flachen Wasser. */
export function ford(p, dir = 0) {
  p.group(); p.add(0, T.WATER_L, chaikin(blob(0, 0, 9, 4.4, 14, p.rng, 0.08), 2)); p.add(1, T.WATER, chaikin(blob(0, 0, 7.4, 3.3, 14, p.rng, 0.1), 2));
  for (let i = 0; i < 8; i++) { const x = span(p, -6, 6), y = span(p, -2.6, 2.6); line(p, 2, T.FOAM, [[x - 1, y], [x, y - 0.2], [x + 1, y]], 0.17, 0.05); }
  const c = Math.cos(dir), s = Math.sin(dir); for (let i = 0; i < 7; i++) { const f = -8.4 + i * 2.8, x = c * f + span(p, -0.4, 0.4), y = s * f * 0.7 + span(p, -0.4, 0.4); const b = blob(x, y, 1.1, 0.66, 7, p.rng, 0.12); p.add(3, T.FOAM, offset(b, 0.42)); shape(p, 4, T.STONE, b, 0.16); p.add(6, T.STONE_L, blob(x - 0.2, y - 0.18, 0.6, 0.28, 6, p.rng, 0.12)); }
  for (const k of [-1, 1]) { p.group(); const x = c * 10 * k, y = s * 7 * k - 0.6; shape(p, 0, T.STONE, [[x - 0.7, y + 1], [x - 0.5, y - 2.4], [x + 0.4, y - 2.6], [x + 0.7, y + 1]], 0.2); } reeds(p, -5, -3, 4, 2.4); reeds(p, 6, 3.6, 4, 2.4);
}
export function eorlsMound(p) { mound(p, 0, 1, 26, 9, T.GRASS); barrowRohan(p, 0, null, 4); p.group(); shape(p, 0, T.STONE_L, [[-1.4, -7.8], [-1, -13.6], [0, -14.6], [1, -13.4], [1.4, -7.8]], 0.24); p.add(2, T.STONE, [[0.2, -14.4], [1, -13.4], [1.4, -7.8], [0.3, -7.8]]); p.add(3, T.GOLD, oval(-0.1, -11.4, 0.55, 0.55, 12)); }
export function harlond(p) {
  ground(p, -4, -1.6, 15, 4, T.GRASS); water(p, chaikin(blob(3, 4, 15, 4, 18, p.rng, 0.05), 1), 3, 4, 15, 3.6);
  for (const [x, w] of [[-13, 5], [-7, 5.6], [-0.6, 5], [5.4, 4.6]]) cot(p, x, -0.6, w, 3, MAT.stone, ROOF.blue, { rh: 2.2 });
  p.group(); shape(p, 0, T.STONE_L, [[-14, 0.6], [11, 0.6], [11, 2.6], [-14, 2.6]], 0.26); p.add(2, T.STONE, rect(-14, 1.5, 11, 2.6)); for (const x of [-9, 3]) { shape(p, 3, T.BARK_L, rect(x - 0.9, 1.4, x + 0.9, 7.4), 0.2); for (let i = 0; i < 7; i++) p.add(5, T.HATCH, rect(x - 0.9, 2 + i * 0.8, x + 0.9, 2.1 + i * 0.8)); } boat(p, -3.4, 5.4, 0.9); boat(p, 9, 6.4, 1.05);
}
export function cormallen(p) {
  ground(p, 0, 0.6, 17, 6, T.GRASS_L); for (const [x, y, t] of [[-10, -1.4, T.WHITE], [9.6, -1.8, T.ROOF_B], [-4, -2.6, T.GOLD], [3.6, -2.4, T.WHITE]]) { p.group(); shape(p, 0, t, [[x - 2.6, y], [x - 1.8, y - 2.2], [x, y - 4.4], [x + 1.8, y - 2.2], [x + 2.6, y]], 0.22); p.add(2, T.INK, archRing(x, y, 1.2, 2.2, true)); p.add(2, T.HATCH, [[x, y - 4.4], [x + 1.8, y - 2.2], [x + 2.6, y], [x + 1.4, y]]); p.add(3, T.INK, rect(x - 0.06, y - 6, x + 0.06, y - 4.3)); p.add(3, T.GOLD, [[x, y - 6], [x + 1.5, y - 5.6], [x, y - 5.2]]); }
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
  ["village_shire", villageShire, 0.74, 3], ["village_gondor", villageGondor, 0.74, 3], ["village_rohan", villageRohan, 0.74, 3],
  ["village_harad", villageHarad, 0.7, 3], ["village_rhun", villageRhun, 0.7, 3], ["village_", villageMen, 0.74, 3],
  ["field_patch", fields, 0.95, 0], ["vineyard", vineyard, 0.8, 0],
  ["marsh_fallen", marshFallen, 0.55, 0], ["marsh_", marsh, 0.62, 0], ["dune", dune, 1.45, 1], ["ice_floe", iceFloe, 0.9, 0], ["oasis", oasis, 0.6, 1],
  ["mordor_crack", crack, 0.8, 0], ["mordor_pit", pit, 0.62, 0], ["orc_camp", orcCamp, 0.6, 3],
  ["ruin_arnor", ruinArnor, 0.56, 3], ["ruin_elven", ruinElven, 0.58, 3], ["barrow_eriador", barrowEriador, 0.62, 3], ["barrow_rohan", barrowRohan, 0.55, 2],
  ["angmar_spire", angmarSpire, 0.65, 5], ["elven_spire", elvenSpire, 0.62, 6], ["spiderweb", spiderweb, 0.7, 2],
  ["detail_standing_stones", stoneCircle, 0.6, 2],
  ["detail_stone_bridge", bridgeSymbol, 0.5, 0], ["detail_watermill", watermill, 0.5, 0],
];
const BED_DY = 45; // Moorboden liegt unter allen Tümpeln der Nachbarschaft
const spec = (sprite) => SMALL.find(([k]) => sprite.startsWith(k));

export const isSmallSprite = (sprite) => Boolean(spec(sprite));

/** Zeichnet ein Kleinteil in Daten-Pixel und hängt die Features an `out`. o wie in hires_art.js. */
export function buildSmall(o, out) {
  const [, draw, base, dy] = spec(o.sprite);
  let seed = hashXY(o.x, o.y, 0x51ed27); // Bits durchmischen, sonst ähneln sich Nachbarn
  seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d);
  seed = (seed ^ (seed >>> 13)) >>> 0;
  const p = new Pen(seed);
  draw(p, seed % 97, o);
  const scale = base * (0.85 + 0.15 * (o.scale ?? 1));
  for (const { sk, tone, polys } of p.items.values()) {
    if (out.raw) {
      out.raw((o.sort - (p.bed && sk === 0 ? BED_DY : 0)) * 1024 + sk, tone,
        polys.map((ring) => ring.map(([lx, ly]) => [o.x + lx * scale, o.y + dy + ly * scale])));
      continue;
    }
    out.push({
      type: "Feature",
      properties: { t: tone, sk: (o.sort - (p.bed && sk === 0 ? BED_DY : 0)) * 1024 + sk },
      geometry: {
        type: "MultiPolygon",
        coordinates: polys.map((ring) => {
          const r = ring.map(([lx, ly]) => dataToLngLat(o.x + lx * scale, o.y + dy + ly * scale).map((q) => Math.round(q * 1e6) / 1e6));
          r.push(r[0]);
          return [r];
        }),
      },
    });
  }
}
