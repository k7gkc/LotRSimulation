/**
 * Eigene Natur- und Landschafts-Bausteine für Paket „Landschaft“.
 * Leitmotiv: Wind von West nach Ost (leicht geneigte Kronen, Halme, Schnee- und Sandfahnen).
 * Ausschließlich TONE (T.*) und p.rng().
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";
import { foliage } from "../../hires_fine.js";

/** Lockeres Gras- oder Steppenbüschel mit leicht nach rechts (Wind) geneigten Halmen. */
export function windTufts(p, layer, cx, cy, rx, n, tone = T.THATCH_D, lean = 0.35, h = 1.0) {
  for (let i = 0; i < n; i++) {
    const x = cx + (p.rng() - 0.5) * rx * 2;
    const y = cy + (p.rng() - 0.5) * rx * 0.25;
    const blades = 2 + Math.floor(p.rng() * 2);
    for (let b = 0; b < blades; b++) {
      const hh = (0.55 + p.rng() * 0.7) * h;
      const dx = (b - (blades - 1) * 0.5) * 0.35 + lean * hh;
      line(p, layer, tone, [[x + (b - 1) * 0.14, y], [x + dx * 0.55, y - hh * 0.55], [x + dx, y - hh]], 0.11, 0.03);
    }
  }
}

/** Band entlang einer offenen Linie, das an beiden Enden spitz ausläuft (Rinne, Spur). */
export function taper(pts, w) {
  const c = chaikin(pts, 2, false), n = c.length - 1, up = [], low = [];
  c.forEach(([x, y], i) => {
    const [ax, ay] = c[Math.max(0, i - 1)], [bx, by] = c[Math.min(n, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1;
    const h = (w / 2) * Math.sin((i / n) * Math.PI) ** 0.5;
    up.push([x - ((by - ay) / l) * h, y + ((bx - ax) / l) * h]);
    low.push([x + ((by - ay) / l) * h, y - ((bx - ax) / l) * h]);
  });
  return [...up, ...low.reverse()];
}

/** Organischer weicher Bodenfleck (Sandverwehung, Feuchte, Moos, Trockenriss-Grund). */
export function driftPatch(p, layer, cx, cy, rx, ry, tone, alpha = 0.62, tilt = 0) {
  const pts = blob(cx, cy, rx, ry, 9, p.rng, 0.22, tilt);
  p.add(layer, tone, chaikin(pts, 1), fx({ soft: true, a: alpha }));
}

/**
 * Schirmakazie (Harad-Savanne): dünner knorriger Stamm, flache mehrschichtige Kronenplatte,
 * klar vom kugeligen Baum abgehoben. o: lean, h, w, dead, bend, plates, branches.
 */
export function drawAcacia(p, cx, cy, s = 1, o = {}) {
  const lean = (o.lean ?? 0.32) * s;
  const h = (o.h ?? 7.4) * s;
  const w = (o.w ?? 6.2) * s;
  const topX = cx + lean * h;
  const topY = cy - h;
  const inkW = Math.min(0.14, 0.07 + s * 0.06);

  driftPatch(p, 0, cx + w * 0.34, cy + 0.35 * s, w * 0.68, 0.62 * s, T.SHADOW, 0.36, 0.04);
  windTufts(p, 0, cx, cy + 0.1 * s, 1.9 * s, 3, T.THATCH_D, 0.42, 0.85 * s);

  const midX = cx + lean * h * 0.45 + (o.bend ?? 0.35) * s;
  const midY = cy - h * 0.48;
  const trunk = [
    [cx - 0.9 * s, cy + 0.15 * s],
    [cx - 0.32 * s + lean * h * 0.22, cy - h * 0.28],
    [midX - 0.22 * s, midY],
    [topX - 0.18 * s, topY + h * 0.18],
    [topX + 0.18 * s, topY + h * 0.18],
    [midX + 0.24 * s, midY],
    [cx + 0.34 * s + lean * h * 0.22, cy - h * 0.26],
    [cx + 0.8 * s, cy + 0.18 * s],
  ];
  shape(p, 1, T.BARK, trunk, inkW);
  line(p, 2, T.BARK_D, [[cx + 0.22 * s, cy + 0.05 * s], [midX + 0.14 * s, midY], [topX + 0.12 * s, topY + h * 0.2]], 0.22 * s, 0.12 * s);

  const branches = o.branches ?? [
    [-w * 0.62, topY + h * 0.07],
    [-w * 0.18, topY - h * 0.04],
    [w * 0.32, topY + h * 0.02],
    [w * 0.72, topY + h * 0.1],
  ];
  for (const [bx, by] of branches) {
    const startX = lerp(midX, topX, 0.45);
    const startY = lerp(midY, topY, 0.38);
    const ctrlX = lerp(startX, topX + bx, 0.55);
    const ctrlY = lerp(startY, by, 0.35) + 0.25 * s;
    line(p, 2, T.BARK_D, [[startX, startY], [ctrlX, ctrlY], [topX + bx * 0.85, by + 0.22 * s]], 0.24 * s, 0.09 * s);
  }

  if (o.dead) {
    line(p, 2, T.ASH, [[midX, midY - 0.1 * s], [midX - 1.9 * s, midY - 1.4 * s], [midX - 2.6 * s, midY - 2.2 * s]], 0.2 * s, 0.06 * s);
    line(p, 2, T.BARK_D, [[midX - 1.4 * s, midY - 1.0 * s], [midX - 1.2 * s, midY - 2.0 * s]], 0.12 * s, 0.04 * s);
  }

  const plates = o.plates ?? [
    [topX - w * 0.48, topY + 0.18 * s, w * 0.46, 0.88 * s],
    [topX + w * 0.05, topY - 0.42 * s, w * 0.62, 1.05 * s],
    [topX + w * 0.56, topY + 0.34 * s, w * 0.4, 0.8 * s],
  ];
  for (const [px, py, rx, ry] of plates) {
    const pad = chaikin([
      [px - rx, py + ry * 0.25],
      [px - rx * 0.72, py - ry * 0.58],
      [px - rx * 0.15, py - ry * 0.92],
      [px + rx * 0.42, py - ry * 0.78],
      [px + rx, py - ry * 0.1],
      [px + rx * 0.82, py + ry * 0.48],
      [px + rx * 0.12, py + ry * 0.55],
      [px - rx * 0.58, py + ry * 0.46],
    ], 1);
    shape(p, 3, T.LEAF_D, pad, inkW);
    p.add(4, T.LEAF_M, pad.map(([x, y]) => [lerp(px, x, 0.92), lerp(py - ry * 0.22, y - ry * 0.2, 0.65)]));
    p.add(5, T.LEAF_Y, chaikin([
      [px - rx * 0.76, py - ry * 0.25],
      [px - rx * 0.35, py - ry * 0.8],
      [px + rx * 0.22, py - ry * 0.74],
      [px + rx * 0.52, py - ry * 0.32],
    ], 1));
    line(p, 4, T.PINE_D, [[px - rx * 0.72, py + ry * 0.34], [px, py + ry * 0.48], [px + rx * 0.66, py + ry * 0.3]], 0.28 * s, 0.12 * s);
  }
}

/** Dattelpalme (Oase Harad): gebogener, geringelter Stamm, überhängende gefiederte Wedel & Dattelbüschel. */
export function drawDatePalm(p, cx, cy, h = 11, lean = 0.22, s = 1) {
  const hs = h * s;
  const tx = cx + hs * lean;
  const ty = cy - hs;
  const mx = cx + hs * lean * 0.42;
  const my = cy - hs * 0.52;
  const inkW = Math.min(0.14, 0.08 + s * 0.05);

  const trunk = [[cx - 0.55 * s, cy + 0.2 * s], [mx - 0.36 * s, my], [tx - 0.28 * s, ty], [tx + 0.28 * s, ty], [mx + 0.4 * s, my], [cx + 0.62 * s, cy + 0.2 * s]];
  shape(p, 2, T.BARK, trunk, inkW);
  line(p, 3, T.BARK_D, [[cx + 0.28 * s, cy + 0.1 * s], [mx + 0.2 * s, my], [tx + 0.18 * s, ty]], 0.2 * s, 0.11 * s);
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const rx = lerp(cx, tx, t) + Math.sin(t * Math.PI) * (mx - lerp(cx, tx, 0.5));
    const ry = lerp(cy, ty, t);
    const rw = lerp(0.54, 0.28, t) * s;
    line(p, 3, T.BARK_D, [[rx - rw, ry], [rx + rw, ry - 0.08 * s]], 0.11 * s, 0.08 * s);
  }

  for (const dx of [-0.55, 0.52]) {
    p.add(3, T.GOLD_D, oval(tx + dx * s, ty + 0.85 * s, 0.42 * s, 0.68 * s, 6));
  }

  const fronds = [
    [-4.8, -0.5, 2.2], [-4.2, -2.5, 1.4], [-2.5, -3.9, 0.8],
    [0.6, -4.1, 0.7], [2.8, -3.3, 1.2], [4.9, -1.6, 2.0], [5.4, 0.3, 2.6],
  ];
  fronds.forEach(([fx0, fy0, droop], i) => {
    const ex = tx + fx0 * s;
    const ey = ty + fy0 * s + droop * s;
    const kx = tx + fx0 * 0.54 * s;
    const ky = ty + fy0 * 0.92 * s;
    const tone = i % 3 === 0 ? T.PINE_D : (i % 2 === 0 ? T.LEAF_M : T.LEAF_D);
    line(p, 4, T.LEAF_D, [[tx, ty], [kx, ky], [ex, ey]], 0.24 * s, 0.07 * s);
    const seg = chaikin([
      [tx, ty - 0.1 * s],
      [kx - 0.35 * s, ky - 0.55 * s],
      [ex, ey],
      [kx + 0.25 * s, ky + 0.62 * s],
    ], 1);
    shape(p, 4, tone, seg, inkW * 0.8);
    if (fy0 < -1.5) {
      line(p, 5, T.LEAF_L, [[tx, ty - 0.12 * s], [kx, ky - 0.25 * s], [lerp(kx, ex, 0.75), lerp(ky, ey, 0.75) - 0.1 * s]], 0.14 * s, 0.05 * s);
    }
  });
}

/**
 * Eigene Tierfigur: Rentier / Karibu der Nordöde (Forodwaith).
 * Nicht aus hires_figures.js übernommen. Kein Gesicht, keine Punktaugen.
 */
export function drawCaribou(p, cx, cy, s = 1, o = {}) {
  const dir = o.dir ?? 1;
  const k = (o.calf ? 0.68 : 1) * s;
  const map = (pts) => pts.map(([x, y]) => [cx + x * dir * k, cy + y * k]);
  const inkW = Math.min(0.11, 0.055 + k * 0.05);
  const coat = o.coat ?? T.ROCK_M;
  const mane = o.mane ?? T.SNOW_S;
  const dark = T.ROCK_D;

  p.add(0, T.SHADOW, oval(cx + 0.2 * k, cy + 0.15 * k, 2.2 * k, 0.36 * k, 8), fx({ soft: true, a: 0.42 }));

  const stride = o.graze ? 0.15 : 0.45;
  for (const [bx, fx0, w] of [[-1.35, -1.65 - stride * 0.5, 0.22], [1.0, 1.35 + stride * 0.5, 0.2]]) {
    line(p, 1, dark, map([[bx, -1.8], [bx - 0.15, -0.9], [fx0, 0.05]]), w * k, 0.12 * k);
  }
  for (const [bx, fx0, w] of [[-1.05, -0.95 + stride * 0.4, 0.25], [1.3, 1.15 - stride * 0.4, 0.22]]) {
    line(p, 2, coat, map([[bx, -1.85], [bx + 0.1, -0.9], [fx0, 0.05]]), w * k, 0.13 * k);
  }

  const neck = o.graze
    ? [[1.8, -2.55], [2.45, -1.95], [2.85, -1.05], [3.2, -0.82], [3.05, -0.52], [2.4, -0.62], [1.75, -1.55]]
    : [[1.65, -2.75], [2.35, -3.25], [3.0, -3.18], [3.18, -2.86], [2.7, -2.65], [2.05, -2.2], [1.75, -1.65]];
  const body = chaikin([
    [-1.7, -2.55], [-0.9, -2.95], [0.25, -2.82], [1.25, -2.95], ...neck,
    [1.1, -1.52], [0.0, -1.56], [-1.15, -1.62], [-1.85, -1.95],
  ], 1);
  shape(p, 2, coat, map(body), inkW);

  p.add(3, mane, map(o.graze
    ? [[1.2, -2.4], [1.9, -2.3], [2.35, -1.2], [1.65, -1.35]]
    : [[1.1, -2.55], [1.95, -2.9], [2.25, -2.15], [1.35, -1.65]]));
  p.add(3, T.SHADOW, map([[-1.5, -1.9], [-0.4, -1.68], [0.85, -1.62], [1.35, -1.85], [0.1, -1.98]]));
  p.add(3, mane, map([[-1.95, -2.25], [-1.62, -2.45], [-1.52, -2.05]]));

  if (o.antler !== false && !o.calf) {
    const base = o.graze ? [2.6, -1.3] : [2.35, -3.22];
    const tipA = o.graze ? [3.4, -2.45] : [1.65, -4.75];
    const tipB = o.graze ? [2.4, -2.65] : [2.95, -4.35];
    const mid = o.graze ? [2.95, -1.95] : [2.05, -4.1];
    line(p, 4, T.BARK_D, map([base, mid, tipA]), 0.14 * k, 0.05 * k);
    line(p, 4, T.BARK_D, map([base, [base[0] + 0.35, base[1] - 0.5], tipB]), 0.11 * k, 0.04 * k);
    line(p, 4, T.BARK_D, map([mid, [mid[0] + 0.35, mid[1] - 0.35]]), 0.09 * k, 0.04 * k);
  }
}

/**
 * Eigene Tierfigur: Steppenkranich (Rhûn). Ruhige, schlanke Haltung ohne Gesicht/Punktaugen.
 * o: dir (1|-1), pose ("stand" | "wade" | "preen" | "fly").
 */
export function drawCrane(p, cx, cy, s = 1, o = {}) {
  const dir = o.dir ?? 1;
  const k = s;
  const map = (pts) => pts.map(([x, y]) => [cx + x * dir * k, cy + y * k]);
  const inkW = Math.min(0.1, 0.05 + k * 0.04);
  const pose = o.pose ?? "stand";

  if (pose === "fly") {
    line(p, 1, T.BARK_D, map([[-2.4, -2.6], [-0.8, -2.2]]), 0.1 * k, 0.06 * k);
    shape(p, 2, T.WHITE, map(chaikin([[-1.0, -2.3], [0.2, -2.7], [1.4, -2.4], [2.4, -2.6], [1.4, -2.0], [-0.2, -1.95]], 1)), inkW);
    line(p, 2, T.THATCH_D, map([[2.3, -2.5], [3.3, -2.42]]), 0.09 * k, 0.03 * k);
    shape(p, 3, T.STONE_L, map(chaikin([[-0.2, -2.3], [-0.9, -4.1], [-0.1, -4.7], [0.9, -3.5], [0.4, -2.2]], 1)), inkW * 0.85);
    line(p, 4, T.TOWER_D, map([[-0.85, -4.05], [-0.05, -4.62], [0.55, -3.95]]), 0.18 * k, 0.08 * k);
    return;
  }

  p.add(0, T.SHADOW, oval(cx + 0.15 * k, cy + 0.08 * k, 1.3 * k, 0.25 * k, 8), fx({ soft: true, a: 0.36 }));
  // Lange stelzartige Beine
  line(p, 1, T.TOWER_D, map([[-0.25, -2.1], [-0.35, -1.0], [-0.55, 0.05]]), 0.1 * k, 0.06 * k);
  line(p, 2, T.BARK_D, map([[0.25, -2.1], [0.35, -1.0], [pose === "wade" ? 0.85 : 0.4, 0.05]]), 0.1 * k, 0.06 * k);

  // Schlanker Körper & dunkler Schwanzbausch
  const body = chaikin([[-1.35, -2.15], [-0.65, -2.75], [0.55, -2.65], [1.15, -2.25], [0.65, -1.85], [-0.65, -1.82]], 1);
  shape(p, 2, T.STONE_L, map(body), inkW);
  p.add(3, T.TOWER_D, map([[-1.42, -2.1], [-0.85, -2.42], [-0.55, -2.0], [-1.05, -1.82]]));
  p.add(3, T.WHITE, map([[-0.45, -2.68], [0.5, -2.6], [0.9, -2.28], [-0.25, -2.22]]));

  // Geschwungener Hals & langer Schnabel
  const neck = pose === "wade"
    ? [[0.85, -2.35], [1.45, -2.0], [1.9, -1.2], [2.15, -0.75]]
    : pose === "preen"
      ? [[0.85, -2.38], [1.25, -3.1], [0.65, -3.45], [-0.05, -2.8]]
      : [[0.85, -2.38], [1.12, -3.35], [1.02, -4.15], [1.48, -4.25]];
  line(p, 3, T.WHITE, map(neck), 0.34 * k, 0.2 * k);
  line(p, 3, T.INK, map(neck.slice(0, 3)), 0.08 * k, 0.05 * k);
  if (pose === "stand") {
    line(p, 4, T.THATCH_D, map([[1.42, -4.22], [2.35, -4.05]]), 0.1 * k, 0.03 * k);
    p.add(4, T.TOWER_D, map([[0.9, -4.25], [1.25, -4.45], [1.45, -4.18], [1.0, -4.08]]));
  } else if (pose === "wade") {
    line(p, 4, T.THATCH_D, map([[2.12, -0.78], [2.75, -0.25]]), 0.1 * k, 0.03 * k);
  }
}

/** Frostgespaltener Felsblock mit Flechten (Forodwaith). */
export function drawLichenRock(p, cx, cy, w = 4.2, h = 2.8, tilt = 0) {
  const hw = w * 0.5;
  const pts = [
    [cx - hw, cy + 0.3],
    [cx - hw * 0.78, cy - h * (0.62 - tilt * 0.15)],
    [cx - hw * 0.15, cy - h],
    [cx + hw * 0.45, cy - h * (0.82 + tilt * 0.1)],
    [cx + hw * 0.92, cy - h * 0.3],
    [cx + hw, cy + 0.35],
    [cx + hw * 0.2, cy + 0.52],
    [cx - hw * 0.55, cy + 0.44],
  ];
  driftPatch(p, 0, cx + hw * 0.25, cy + 0.42, hw * 1.15, 0.45, T.SHADOW, 0.34);
  shape(p, 1, T.STONE, pts, 0.11);
  p.add(2, T.STONE_L, [[cx - hw * 0.78, cy - h * (0.62 - tilt * 0.15)], [cx - hw * 0.15, cy - h], [cx + 0.1, cy - h * 0.25], [cx - hw * 0.6, cy + 0.28]]);
  p.add(2, T.ROCK_D, [[cx - hw * 0.15, cy - h], [cx + hw * 0.45, cy - h * (0.82 + tilt * 0.1)], [cx + hw, cy + 0.35], [cx + 0.1, cy + 0.45]]);
  for (let i = 0; i < 3; i++) {
    const fx0 = cx + (p.rng() - 0.5) * w * 0.52;
    const fy0 = cy - h * (0.25 + p.rng() * 0.5);
    p.add(3, i % 2 ? T.MOSS : T.THATCH_D, chaikin(blob(fx0, fy0, 0.42 + p.rng() * 0.22, 0.24 + p.rng() * 0.12, 6, p.rng, 0.26), 1), fx({ soft: true, a: 0.72 }));
  }
  line(p, 3, T.SNOW, [[cx - hw * 0.72, cy - h * 0.56], [cx - hw * 0.15, cy - h * 0.96], [cx + hw * 0.2, cy - h * 0.86]], 0.24, 0.08);
}

/**
 * Heideflecken (Minhiriath / Enedwaith — Korrektur 3):
 * Größe beibehalten, aber deutlich entsättigt: gedecktes Purpurbraun/Graubraun mit etwas Grün
 * dazwischen — kein Rot mehr, keine Glut!
 */
export function drawHeatherPatch(p, cx, cy, rx = 5.4, ry = 2.6, tone = T.MORD_M) {
  const base = chaikin(blob(cx, cy, rx * 1.12, ry * 0.78, 10, p.rng, 0.34), 1);
  p.add(0, T.EARTH, base, fx({ soft: true, a: 0.52 }));
  const lobes = 3 + Math.floor(p.rng() * 2);
  for (let i = 0; i < lobes; i++) {
    const lx = cx + (i - (lobes - 1) * 0.5) * rx * 0.56 + (p.rng() - 0.5) * 1.1;
    const ly = cy + (p.rng() - 0.5) * ry * 0.65;
    const pr = 1.45 + p.rng() * 0.85;
    // Abwechseln zwischen gedecktem Purpurbraun/Graubraun und ruhigem Grün/Moos
    const bodyTone = i % 3 === 0 ? T.MOSS : (i % 2 ? tone : T.ASH);
    p.add(1, bodyTone, chaikin(blob(lx, ly, pr * 1.38, pr * 0.62, 8, p.rng, 0.36), 1), fx({ soft: true, a: 0.62 }));
    p.add(2, i % 2 ? T.LEAF_D : T.ROCK_M, chaikin(blob(lx - pr * 0.16, ly - pr * 0.12, pr * 0.84, pr * 0.4, 7, p.rng, 0.32), 1), fx({ soft: true, a: 0.5 }));
    for (let d = 0; d < 5; d++) {
      const dx = lx + (p.rng() - 0.5) * pr * 2.1;
      const dy = ly + (p.rng() - 0.5) * pr * 0.76;
      p.add(3, d % 3 === 0 ? T.ROCK_L : (d % 2 ? T.THATCH_D : T.ASH), oval(dx, dy, 0.22, 0.14, 5), fx({ soft: true, a: 0.68 }));
    }
  }
  windTufts(p, 3, cx, cy + 0.2, rx * 0.88, 5, T.LEAF_D, 0.42, 1.0);
}

/**
 * Verwilderte Dornenhecke (Minhiriath / Enedwaith — Korrektur 2):
 * Etwa doppelt so groß und kräftiger, aber weiter lückenhaft und wild mit sichtbaren Ästen
 * und hellen Lesestein-Resten.
 */
export function drawBrambleHedge(p, cx, cy, len = 9.4, s = 1.15) {
  driftPatch(p, 0, cx, cy + 0.3 * s, len * 0.52, 0.75 * s, T.EARTH, 0.48);
  // Lesesteine am Fuß: unregelmäßig, halb im Gras
  for (let i = 0; i < 7; i++) {
    const sx = cx + (i / 6 - 0.5) * len * 0.92 * s + (p.rng() - 0.5) * 0.7 * s, w = (0.3 + p.rng() * 0.42) * s, h = w * (0.7 + p.rng() * 0.5), y = cy + (0.3 + p.rng() * 0.2) * s;
    const ring = [[sx - w, y], [sx - w * 0.8, y - h * 0.6], [sx - w * 0.2, y - h], [sx + w * 0.6, y - h * 0.8], [sx + w, y - h * 0.2], [sx + w * 0.9, y]];
    shape(p, 1, i % 3 ? T.STONE : T.ROCK_L, ring, 0.07);
    p.add(3, T.ROCK_M, [[sx + w * 0.1, y - h * 0.75], [sx + w * 0.6, y - h * 0.8], [sx + w, y - h * 0.2], [sx + w * 0.9, y], [sx + w * 0.25, y]], fx({ a: 0.55 }));
  }
  // Dornsträucher: Laub in Büscheln wie bei allen Gehölzen der Karte, einzelne Ranken ragen heraus
  for (const [ox, k] of [[-0.36, 1], [-0.07, 1.2], [0.25, 0.9]]) {
    const bx = cx + ox * len * s + (p.rng() - 0.5) * 0.6 * s, by = cy + 0.1 * s, r = (0.95 + p.rng() * 0.35) * s * k;
    p.group();
    for (const q of [-1, 0.2, 1]) line(p, 0, T.BARK, [[bx + q * r * 0.3, by], [bx + q * r * 0.9, by - r * 1.15], [bx + q * r * 1.7, by - r * 0.75]], 0.13 * s, 0.03 * s);
    foliage(p, 1, [[bx - r * 0.45, by - r * 0.4, r * 0.95, r * 0.46], [bx + r * 0.5, by - r * 0.6, r * 0.9, r * 0.52]], [T.LEAF_M, T.LEAF_D, T.LEAF_L, T.BARK_D], p.rng);
  }
  p.group();
  windTufts(p, 4, cx, cy + 0.38 * s, len * 0.46, 4, T.THATCH_D, 0.42, 0.95 * s);
}

/** Windgepeitschtes Steppengras (Ebene östlich des Düsterwalds). */
export function drawSteppeGrass(p, cx, cy, w = 5.4, h = 2.6, s = 1) {
  driftPatch(p, 0, cx, cy + 0.2 * s, w * 0.56, 0.52 * s, T.THATCH_D, 0.32);
  const clumps = 3 + Math.floor(p.rng() * 2);
  for (let i = 0; i < clumps; i++) {
    const bx = cx + (i - (clumps - 1) * 0.5) * (w * 0.32) + (p.rng() - 0.5) * 0.6 * s;
    const by = cy + (p.rng() - 0.5) * 0.45 * s;
    for (let b = 0; b < 4; b++) {
      const hh = (0.55 + p.rng() * 0.58) * h * s;
      const lean = (0.55 + p.rng() * 0.45) * hh;
      const tone = b % 3 === 0 ? T.LEAF_Y : (b % 2 ? T.THATCH : T.THATCH_D);
      line(p, 1, tone, [[bx + (b - 1.5) * 0.16 * s, by], [bx + lean * 0.48, by - hh * 0.68], [bx + lean, by - hh * 0.88]], 0.13 * s, 0.03 * s);
    }
  }
}

/** Verwitterter Termitenhügel aus roter/ockerfarbener Erde (Harad). */
export function drawTermiteMound(p, cx, cy, w = 3.2, h = 4.6, lean = 0.08) {
  driftPatch(p, 0, cx + w * 0.2, cy + 0.25, w * 0.95, 0.55, T.SAND_D, 0.56);
  const hw = w * 0.5;
  const pts = chaikin([
    [cx - hw, cy + 0.2],
    [cx - hw * 0.72, cy - h * 0.42],
    [cx - hw * 0.34 + lean * h, cy - h * 0.88],
    [cx + lean * h, cy - h],
    [cx + hw * 0.28 + lean * h, cy - h * 0.82],
    [cx + hw * 0.76, cy - h * 0.34],
    [cx + hw, cy + 0.22],
  ], 1);
  shape(p, 1, T.ROOF_R, pts, 0.11);
  p.add(2, T.SAND_D, [[cx - hw * 0.72, cy - h * 0.42], [cx - hw * 0.34 + lean * h, cy - h * 0.88], [cx + lean * h, cy - h], [cx - 0.1, cy - h * 0.2], [cx - hw * 0.65, cy + 0.16]]);
  p.add(2, T.ROOF_RD, [[cx + lean * h, cy - h], [cx + hw * 0.28 + lean * h, cy - h * 0.82], [cx + hw * 0.76, cy - h * 0.34], [cx + hw * 0.94, cy + 0.2], [cx + 0.15, cy + 0.18]]);
  // Verwitterte Regenrinnen / Rippen
  line(p, 3, T.INK, [[cx - 0.25, cy - h * 0.72], [cx - 0.45, cy - h * 0.18]], 0.08, 0.04);
  line(p, 3, T.INK, [[cx + 0.3, cy - h * 0.68], [cx + 0.55, cy - h * 0.12]], 0.08, 0.04);
  windTufts(p, 3, cx - hw * 0.6, cy + 0.2, 0.9, 2, T.THATCH_D, 0.42, 0.7);
}

/** Trockene Erosionsrinne mit rissiger Lehmkruste (Braune Lande). */
export function drawDryGully(p, cx, cy, len = 7.4, bend = 0.6) {
  const pts = [
    [cx - len * 0.5, cy + 0.25],
    [cx - len * 0.18, cy - bend * 0.55],
    [cx + len * 0.16, cy + bend * 0.45],
    [cx + len * 0.5, cy - 0.2],
  ];
  p.add(0, T.EARTH, taper(pts, 1.2), fx({ a: 0.4 }));
  p.add(1, T.BARK_D, taper(pts, 0.34), fx({ a: 0.65 }));
  line(p, 2, T.STONE_L, [[pts[0][0] + 0.4, pts[0][1] - 0.45], [pts[1][0], pts[1][1] - 0.42], [pts[2][0], pts[2][1] - 0.4]], 0.16, 0.05, fx({ a: 0.5 }));
  // Feine abzweigende Trockenrisse
  line(p, 2, T.BARK_D, [[pts[1][0], pts[1][1]], [pts[1][0] - 0.5, pts[1][1] + 1.05]], 0.1, 0.04);
  line(p, 2, T.BARK_D, [[pts[2][0], pts[2][1]], [pts[2][0] + 0.6, pts[2][1] - 0.95]], 0.1, 0.04);
}

/**
 * Eigene Tierfigur: Wildpferd der Oststeppe (Ebene östlich des Düsterwalds).
 * Nicht aus hires_figures.js übernommen. Kein Gesicht, keine Punktaugen.
 */
export function drawSteppeHorse(p, cx, cy, s = 1, o = {}) {
  const dir = o.dir ?? 1;
  const k = s;
  const map = (pts) => pts.map(([x, y]) => [cx + x * dir * k, cy + y * k]);
  const coat = o.coat ?? T.THATCH_D;
  const mane = T.BARK_D;
  const inkW = Math.min(0.11, 0.055 + k * 0.045);

  p.add(0, T.SHADOW, oval(cx + 0.15 * k, cy + 0.1 * k, 2.3 * k, 0.36 * k, 8), fx({ soft: true, a: 0.38 }));
  // Dunkle Beine (hinten leicht versetzt)
  for (const [bx, fx0] of [[-1.35, -1.55], [1.1, 1.25]]) {
    line(p, 1, mane, map([[bx, -1.65], [bx - 0.08, -0.85], [fx0, 0.05]]), 0.24 * k, 0.13 * k);
  }
  for (const [bx, fx0] of [[-1.02, -0.92], [1.38, 1.15]]) {
    line(p, 2, coat, map([[bx, -1.65], [bx + 0.08, -0.82], [fx0, 0.05]]), 0.26 * k, 0.14 * k);
    line(p, 2, mane, map([[fx0, -0.35], [fx0, 0.05]]), 0.16 * k, 0.13 * k);
  }
  // Kurzer dunkler Schweif
  line(p, 1, mane, map([[-1.75, -2.3], [-2.25, -1.65], [-2.35, -0.85]]), 0.28 * k, 0.1 * k);
  // Gedrungener Steppenpferd-Rumpf & kräftiger Hals
  const neck = o.graze
    ? [[1.75, -2.4], [2.4, -1.85], [2.85, -0.9], [3.1, -0.65], [2.85, -0.35], [2.3, -0.52], [1.7, -1.4]]
    : [[1.6, -2.65], [2.25, -3.28], [2.95, -3.05], [3.15, -2.65], [2.65, -2.42], [2.05, -2.1], [1.7, -1.5]];
  const body = chaikin([
    [-1.72, -2.4], [-0.85, -2.75], [0.4, -2.62], [1.35, -2.72], ...neck,
    [1.1, -1.38], [-0.2, -1.32], [-1.25, -1.45], [-1.85, -1.9],
  ], 1);
  shape(p, 2, coat, map(body), inkW);
  p.add(3, T.SHADOW, map([[-1.45, -1.7], [-0.15, -1.45], [1.1, -1.48], [1.35, -1.75], [0.1, -1.88]]));
  // Dunkle Stehmähne & Aalstrich
  line(p, 3, mane, map(o.graze ? [[1.2, -2.55], [2.15, -1.9], [2.75, -1.0]] : [[1.1, -2.65], [1.9, -3.15], [2.38, -3.22]]), 0.28 * k, 0.18 * k);
}

/**
 * Birke: ein bis drei schlanke, gebogene Stämme aus einem Fuß, schmale hohe Krone. Die Äste sitzen über die
 * obere Hälfte verteilt und hängen, das Laub ist in kleine Büschel aufgelöst.
 */
export function drawBirch(p, cx, cy, h = 8.4, s = 1, o = {}) {
  const lean = o.lean ?? 0.16;
  const stems = o.multi ? (o.multi === 3 ? [-0.34, 0.04, 0.36] : [-0.24, 0.28]) : [0];
  driftPatch(p, 0, cx + 1.2 * s, cy + 0.22 * s, (1.9 + stems.length * 0.65) * s, 0.45 * s, T.SHADOW, 0.32);

  stems.forEach((stLean, idx) => {
    const sh = h * (idx === 0 ? 1 : (idx === 1 ? 0.82 : 0.68)) * s;
    const bx = cx + (stLean * 1.1) * s;
    const ldir = lean + stLean * 0.85;
    const tx = bx + sh * ldir;
    const ty = cy - sh;
    const mx = bx + sh * ldir * 0.46 + (idx % 2 ? -0.3 : 0.28) * s;
    const my = cy - sh * 0.52;

    // Schlanker, leicht gebogener weißer Birkenstamm
    line(p, 1, T.WHITE, [[bx, cy + 0.18 * s], [mx, my], [tx, ty + 0.8 * s]], (idx === 0 ? 0.38 : 0.28) * s, 0.1 * s);
    line(p, 2, T.STONE, [[bx + 0.12 * s, cy + 0.12 * s], [mx + 0.08 * s, my]], 0.12 * s, 0.06 * s);
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const rx = lerp(bx, tx, t) + Math.sin(t * Math.PI) * (mx - lerp(bx, tx, 0.5));
      const ry = lerp(cy, ty + 0.8 * s, t);
      line(p, 2, T.INK, [[rx - 0.14 * s, ry], [rx + 0.14 * s, ry - 0.04 * s]], 0.06 * s, 0.04 * s);
    }

    // Äste über die obere Hälfte des Stamms: unten lang und hängend, zur Spitze hin kurz
    const n = idx === 0 ? 9 : 7;
    for (let i = 0; i < n; i++) {
      const t = lerp(0.4, 0.98, i / (n - 1)), dir = (i + idx) % 2 ? 1 : -1;
      const ax = t < 0.5 ? lerp(bx, mx, t * 2) : lerp(mx, tx, t * 2 - 1);
      const ay = t < 0.5 ? lerp(cy, my, t * 2) : lerp(my, ty + 0.8 * s, t * 2 - 1);
      const len = lerp(1.75, 0.45, (t - 0.4) / 0.58) * (0.8 + p.rng() * 0.4) * s;
      const ex = ax + dir * len + 0.16 * s, ey = ay - 0.35 * s + len * 0.6;
      line(p, 2, T.BARK, [[ax, ay], [ax + dir * len * 0.55, ay - 0.5 * s], [ex, ey]], 0.08 * s, 0.03 * s);
      // Lockeres Laub am hängenden Ende, zwischen den Büscheln bleibt Luft
      const tones = dir < 0 ? [T.LEAF_M, T.LEAF_L, T.LEAF_Y] : [T.LEAF_D, T.LEAF_M, T.LEAF_Y];
      for (let k = 0; k < 6; k++) {
        const u = lerp(0.35, 1.08, k / 5), r = (0.25 + p.rng() * 0.17) * s;
        const lx = ax + dir * len * u + (p.rng() - 0.5) * 0.42 * s;
        const ly = lerp(ay - 0.45 * s, ey, u * u) + (p.rng() - 0.35) * 0.6 * s;
        p.add(3 + (k % 2), tones[Math.floor(p.rng() * 3)], blob(lx, ly, r * 0.85, r * 1.1, 6, p.rng, 0.28));
      }
    }
  });
}
