/**
 * Eigene Natur- und Landschafts-Bausteine für Paket „Landschaft“.
 * Leitmotiv: Wind von West nach Ost (leicht geneigte Kronen, Halme, Schnee- und Sandfahnen).
 * Ausschließlich TONE (T.*) und p.rng().
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { TAU, line, oval, rect, shape } from "../../hires_kit.js";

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
 * klar vom kugeligen Baum abgehoben. o: lean, h, w, split, twin, dead.
 */
export function drawAcacia(p, cx, cy, s = 1, o = {}) {
  const lean = (o.lean ?? 0.32) * s;
  const h = (o.h ?? 7.4) * s;
  const w = (o.w ?? 6.2) * s;
  const topX = cx + lean * h;
  const topY = cy - h;
  const inkW = Math.min(0.14, 0.07 + s * 0.06);

  // Feiner nach rechts geworfener Baumschatten
  driftPatch(p, 0, cx + w * 0.34, cy + 0.35 * s, w * 0.68, 0.62 * s, T.SHADOW, 0.36, 0.04);

  // Trockene Sandfahne & Savannengras an den Wurzeln
  windTufts(p, 0, cx, cy + 0.1 * s, 1.9 * s, 3, T.THATCH_D, 0.42, 0.85 * s);

  // Knorriger Stamm + offene Gabeläste (mit Rinden-Schattenseite rechts)
  const midX = cx + lean * h * 0.45 + (o.bend ?? 0.35) * s;
  const midY = cy - h * 0.48;
  const rootL = cx - 0.9 * s, rootR = cx + 0.8 * s;
  const trunk = [
    [rootL, cy + 0.15 * s],
    [cx - 0.32 * s + lean * h * 0.22, cy - h * 0.28],
    [midX - 0.22 * s, midY],
    [topX - 0.18 * s, topY + h * 0.18],
    [topX + 0.18 * s, topY + h * 0.18],
    [midX + 0.24 * s, midY],
    [cx + 0.34 * s + lean * h * 0.22, cy - h * 0.26],
    [rootR, cy + 0.18 * s],
  ];
  shape(p, 1, T.BARK, trunk, inkW);
  line(p, 2, T.BARK_D, [[cx + 0.22 * s, cy + 0.05 * s], [midX + 0.14 * s, midY], [topX + 0.12 * s, topY + h * 0.2]], 0.22 * s, 0.12 * s);

  // Astgabeln hinauf unter die Schirmplatten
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

  // Optional verdorrter Seitenast
  if (o.dead) {
    line(p, 2, T.ASH, [[midX, midY - 0.1 * s], [midX - 1.9 * s, midY - 1.4 * s], [midX - 2.6 * s, midY - 2.2 * s]], 0.2 * s, 0.06 * s);
    line(p, 2, T.BARK_D, [[midX - 1.4 * s, midY - 1.0 * s], [midX - 1.2 * s, midY - 2.0 * s]], 0.12 * s, 0.04 * s);
  }

  // Flache, schirmartige Laubetagen (Unterseite dunkel, Oberkante warmes Olivgrün/Sonnenrand)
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
    // Dunkle schattige Unterkante
    line(p, 4, T.PINE_D, [[px - rx * 0.72, py + ry * 0.34], [px, py + ry * 0.48], [px + rx * 0.66, py + ry * 0.3]], 0.28 * s, 0.12 * s);
  }
}

/**
 * Dattelpalme (Oase Harad): gebogener, geringelter Stamm, überhängende gefiederte Wedel & Dattelbüschel.
 */
export function drawDatePalm(p, cx, cy, h = 11, lean = 0.22, s = 1) {
  const hs = h * s;
  const tx = cx + hs * lean;
  const ty = cy - hs;
  const mx = cx + hs * lean * 0.42;
  const my = cy - hs * 0.52;
  const inkW = Math.min(0.14, 0.08 + s * 0.05);

  // Stamm mit leichter Ringelung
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

  // Dattelbüschel unter der Krone
  for (const dx of [-0.55, 0.52]) {
    p.add(3, T.GOLD_D, oval(tx + dx * s, ty + 0.85 * s, 0.42 * s, 0.68 * s, 6));
  }

  // Überhängende Wedel (im Wind rechts weiter ausgeschwungen)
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
    // Hauptrippe
    line(p, 4, T.LEAF_D, [[tx, ty], [kx, ky], [ex, ey]], 0.24 * s, 0.07 * s);
    // Gefiederte Seitenblätter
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
