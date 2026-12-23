/**
 * Eigene Natur- und Landschafts-Bausteine für Paket „Landschaft“.
 * Leitmotiv: Wind von West nach Ost (leicht geneigte Kronen, Halme, Schnee- und Sandfahnen).
 * Ausschließlich TONE (T.*) und p.rng().
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";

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
 * o: dir (1|-1), graze, antler (boolean), calf.
 */
export function drawCaribou(p, cx, cy, s = 1, o = {}) {
  const dir = o.dir ?? 1;
  const k = (o.calf ? 0.68 : 1) * s;
  const map = (pts) => pts.map(([x, y]) => [cx + x * dir * k, cy + y * k]);
  const inkW = Math.min(0.11, 0.055 + k * 0.05);
  const coat = o.coat ?? T.ROCK_M;
  const mane = o.mane ?? T.SNOW_S;
  const dark = T.ROCK_D;

  // Weicher Bodenschatten im Schnee
  p.add(0, T.SHADOW, oval(cx + 0.2 * k, cy + 0.15 * k, 2.2 * k, 0.36 * k, 8), fx({ soft: true, a: 0.42 }));

  // Schlanke Beine (hinten abgedunkelt, leicht gespreizte Gangstellung)
  const stride = o.graze ? 0.15 : 0.45;
  for (const [bx, fx0, w] of [[-1.35, -1.65 - stride * 0.5, 0.22], [1.0, 1.35 + stride * 0.5, 0.2]]) {
    line(p, 1, dark, map([[bx, -1.8], [bx - 0.15, -0.9], [fx0, 0.05]]), w * k, 0.12 * k);
  }
  for (const [bx, fx0, w] of [[-1.05, -0.95 + stride * 0.4, 0.25], [1.3, 1.15 - stride * 0.4, 0.22]]) {
    line(p, 2, coat, map([[bx, -1.85], [bx + 0.1, -0.9], [fx0, 0.05]]), w * k, 0.13 * k);
  }

  // Tiefer Brustkorb & kurzer Stummelschwanz
  const neck = o.graze
    ? [[1.8, -2.55], [2.45, -1.95], [2.85, -1.05], [3.2, -0.82], [3.05, -0.52], [2.4, -0.62], [1.75, -1.55]]
    : [[1.65, -2.75], [2.35, -3.25], [3.0, -3.18], [3.18, -2.86], [2.7, -2.65], [2.05, -2.2], [1.75, -1.65]];
  const body = chaikin([
    [-1.7, -2.55], [-0.9, -2.95], [0.25, -2.82], [1.25, -2.95], ...neck,
    [1.1, -1.52], [0.0, -1.56], [-1.15, -1.62], [-1.85, -1.95],
  ], 1);
  shape(p, 2, coat, map(body), inkW);

  // Heller Winter-Halskragen & schattige Bauchlinie
  p.add(3, mane, map(o.graze
    ? [[1.2, -2.4], [1.9, -2.3], [2.35, -1.2], [1.65, -1.35]]
    : [[1.1, -2.55], [1.95, -2.9], [2.25, -2.15], [1.35, -1.65]]));
  p.add(3, T.SHADOW, map([[-1.5, -1.9], [-0.4, -1.68], [0.85, -1.62], [1.35, -1.85], [0.1, -1.98]]));
  p.add(3, mane, map([[-1.95, -2.25], [-1.62, -2.45], [-1.52, -2.05]]));

  // Nach vorn geschwungenes Rentier-Geweih (bei Bullen/Kühen außer Kälbern)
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
  p.add(2, T.TOWER_M, [[cx - hw * 0.15, cy - h], [cx + hw * 0.45, cy - h * (0.82 + tilt * 0.1)], [cx + hw, cy + 0.35], [cx + 0.1, cy + 0.45]]);
  // Blasse Flechtenpolster (rostig & graugrün, nie grell)
  for (let i = 0; i < 3; i++) {
    const fx0 = cx + (p.rng() - 0.5) * w * 0.52;
    const fy0 = cy - h * (0.25 + p.rng() * 0.5);
    p.add(3, i % 2 ? T.MOSS : T.THATCH_D, chaikin(blob(fx0, fy0, 0.42 + p.rng() * 0.22, 0.24 + p.rng() * 0.12, 6, p.rng, 0.26), 1), fx({ soft: true, a: 0.72 }));
  }
  // Angewehter Schneesaum links/oben
  line(p, 3, T.SNOW, [[cx - hw * 0.72, cy - h * 0.56], [cx - hw * 0.15, cy - h * 0.96], [cx + hw * 0.2, cy - h * 0.86]], 0.24, 0.08);
}

/** Verwildertes Heide- oder Erika-Polster (Minhiriath / Enedwaith). */
export function drawHeatherPatch(p, cx, cy, rx = 3.2, ry = 1.4, tone = T.ROOF_RD) {
  driftPatch(p, 0, cx, cy + 0.2, rx * 1.15, ry * 0.68, T.HILL_D, 0.48);
  const clusters = 2 + Math.floor(p.rng() * 2);
  for (let i = 0; i < clusters; i++) {
    const lx = cx + (i - (clusters - 1) * 0.5) * rx * 0.75 + (p.rng() - 0.5) * 0.6;
    const ly = cy + (p.rng() - 0.5) * ry * 0.35;
    const cr = 0.85 + p.rng() * 0.55;
    const bush = chaikin(blob(lx, ly, cr * 1.25, cr * 0.68, 7, p.rng, 0.24), 1);
    shape(p, 1, T.PINE_D, bush, 0.08);
    // Feine gedeckte Blüten-Sprenkel (Erika / Ginster, keine einzelnen Stiele)
    for (let d = 0; d < 6; d++) {
      const dx = lx + (p.rng() - 0.5) * cr * 1.8;
      const dy = ly - 0.1 + (p.rng() - 0.5) * cr * 0.75;
      p.add(2, d % 3 === 0 ? T.THATCH_D : tone, oval(dx, dy, 0.16, 0.11, 5), fx({ soft: true, a: 0.78 }));
    }
  }
  windTufts(p, 2, cx, cy + 0.25, rx * 0.9, 3, T.LEAF_D, 0.42, 0.85);
}

/** Verwilderte Dornenhecke mit Lesestein-Resten (Minhiriath / Enedwaith). */
export function drawBrambleHedge(p, cx, cy, len = 6.2, s = 1) {
  driftPatch(p, 0, cx, cy + 0.35 * s, len * 0.56, 0.65 * s, T.SHADOW, 0.36);
  const segs = 4;
  for (let i = 0; i < segs; i++) {
    const bx = cx + (i - (segs - 1) * 0.5) * (len / segs) + (p.rng() - 0.5) * 0.5 * s;
    const by = cy - 0.15 * s + (p.rng() - 0.5) * 0.25 * s;
    const r = (0.95 + p.rng() * 0.5) * s;
    shape(p, 1, i % 2 ? T.MIRK_M : T.PINE_D, chaikin(blob(bx, by, r * 1.15, r * 0.78, 7, p.rng, 0.26), 1), 0.09);
    // Feine trockene Ranken / Dornzweige (West→Ost geneigt)
    line(p, 2, T.BARK_D, [[bx - r * 0.5, by + 0.2 * s], [bx + r * 0.1, by - r * 0.65], [bx + r * 0.75, by - r * 0.45]], 0.12 * s, 0.04 * s);
    if (i === 1) {
      shape(p, 1, T.STONE, [[bx - 0.9 * s, cy + 0.4 * s], [bx - 0.4 * s, cy - 0.35 * s], [bx + 0.4 * s, cy - 0.25 * s], [bx + 0.6 * s, cy + 0.45 * s]], 0.09);
    }
  }
  windTufts(p, 2, cx, cy + 0.35 * s, len * 0.45, 3, T.LEAF_D, 0.38, 0.75 * s);
}
