/**
 * Paket „Landschaft“. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/landschaft/.
 * Stand: Probe (3 Korrekturen umgesetzt) + Schritt 1 (5 Streu-Elemente + 3 Forodwaith-Entdeckungen).
 * Ausschließlich TONE (T.*) und p.rng().
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, rubble, shape, tufts, MAT } from "../../hires_kit.js";
import {
  drawAcacia, drawBrambleHedge, drawCaribou, drawDatePalm,
  drawHeatherPatch, drawLichenRock, driftPatch, windTufts,
} from "./nature.js";

// ---------------------------------------------------------------------------------------------- Streu 1: Schirmbäume Harad (Probe, überarbeitet)
/** 6 wirklich verschiedene Schirmakazien-Varianten (West→Ost-Windneigung), in lockeren Gruppen gestreut. */
function haradAcacias(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  if (kind === 0) {
    drawAcacia(p, -0.4, 0.4, 0.92, { lean: 0.34, h: 7.4, w: 6.8 });
  } else if (kind === 1) {
    drawAcacia(p, -2.6, 0.5, 0.84, { lean: 0.28, h: 7.2, w: 5.0 });
    drawAcacia(p, 2.8, 0.9, 0.58, { lean: 0.42, h: 5.6, w: 4.4 });
  } else if (kind === 2) {
    driftPatch(p, 0, 0.5, 0.6, 4.4, 0.75, T.SAND_D, 0.48);
    rubble(p, -2.0, 0.8, 1.3, 3, MAT.stone);
    drawAcacia(p, -0.2, 0.4, 0.68, {
      lean: 0.58, h: 4.6, w: 5.4, bend: 0.75,
      plates: [[-0.2, -3.5, 3.3, 0.72], [3.2, -3.9, 3.0, 0.78]],
    });
  } else if (kind === 3) {
    drawAcacia(p, 0.3, 0.5, 0.86, {
      lean: 0.2, h: 6.8, w: 4.8, dead: true,
      plates: [[2.4, -5.8, 3.4, 0.88], [0.2, -6.5, 2.1, 0.7]],
    });
  } else if (kind === 4) {
    const dune = chaikin([[-6.0, 1.2], [-2.5, -0.4], [1.4, -0.2], [5.8, 1.1]], 1);
    p.add(0, T.SAND_D, dune, fx({ soft: true, a: 0.68 }));
    windTufts(p, 1, -2.4, 0.4, 2.2, 4, T.THATCH, 0.45, 0.95);
    drawAcacia(p, 0.2, -0.1, 0.74, { lean: 0.44, h: 6.1, w: 4.5, bend: -0.35 });
  } else {
    drawAcacia(p, -0.6, 0.5, 0.96, {
      lean: 0.26, h: 7.0, w: 7.2,
      plates: [[-4.2, -5.9, 2.9, 0.86], [0.4, -6.8, 4.1, 1.0], [4.8, -5.6, 2.6, 0.78]],
    });
    windTufts(p, 0, 2.6, 0.9, 2.5, 3, T.LEAF_D, 0.35, 0.8);
  }
}

// ---------------------------------------------------------------------------------------------- Streu 2–4: Forodwaith (Schritt 1, bewusst sparsam)
/** Windgepeitschte Schneewehen & Eisrippen (flat: true, 6 Varianten). */
function forodwaithSnowdrifts(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  const ridge = (x0, y0, len, h, tilt = 0) => {
    const pts = chaikin([
      [x0 - len * 0.55, y0 + h * 0.45],
      [x0 - len * 0.2, y0 - h * 0.55 + tilt],
      [x0 + len * 0.28, y0 - h * 0.38 - tilt],
      [x0 + len * 0.58, y0 + h * 0.25],
    ], 1);
    p.add(0, T.SNOW_S, pts, fx({ soft: true, a: 0.58 }));
    line(p, 1, T.SNOW, [[x0 - len * 0.45, y0 + h * 0.1], [x0 - len * 0.12, y0 - h * 0.42 + tilt], [x0 + len * 0.45, y0 - h * 0.15]], 0.34, 0.1);
    line(p, 1, T.TOWER_M, [[x0 - len * 0.18, y0 + h * 0.28], [x0 + len * 0.36, y0 + h * 0.28]], 0.2, 0.06, fx({ soft: true, a: 0.42 }));
  };
  if (kind === 0) {
    ridge(0, 0, 9.2, 1.35, 0.1);
  } else if (kind === 1) {
    ridge(-1.8, -0.5, 6.4, 1.0, 0.2);
    ridge(2.1, 0.8, 5.8, 0.9, -0.15);
  } else if (kind === 2) {
    ridge(0.2, -0.2, 7.6, 1.1, 0.25);
    line(p, 2, T.WHITE, [[-4.8, 0.5], [-0.4, -0.1], [4.6, 0.25]], 0.22, 0.05);
  } else if (kind === 3) {
    ridge(-2.2, 0.3, 4.8, 0.85, 0.05);
    ridge(1.6, -0.4, 6.8, 1.25, -0.2);
    p.add(2, T.STONE, [[-0.6, 0.5], [-0.2, -0.3], [0.6, -0.1], [0.7, 0.55]]);
  } else if (kind === 4) {
    for (let i = 0; i < 3; i++) ridge((i - 1) * 2.8, (i % 2 ? 0.65 : -0.45), 4.6, 0.72, 0.12);
  } else {
    driftPatch(p, 0, 0, 0.1, 4.9, 1.3, T.SNOW_S, 0.48);
    line(p, 1, T.WHITE, [[-4.6, -0.2], [0.2, -0.75], [4.8, 0.1]], 0.36, 0.08);
    line(p, 1, T.TOWER_M, [[-2.0, 0.55], [3.2, 0.6]], 0.18, 0.06, fx({ soft: true, a: 0.42 }));
  }
}

/** Kleine Rentier-Trupps in Forodwaith (5 Varianten, eigene Figur aus nature.js). */
function forodwaithReindeer(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 5)) % 5;
  if (kind === 0) {
    drawCaribou(p, -1.5, 0.2, 0.92, { dir: 1 });
    drawCaribou(p, 2.2, 0.6, 0.82, { dir: 1, graze: true, antler: false });
  } else if (kind === 1) {
    drawCaribou(p, 0, 0.3, 0.96, { dir: -1 });
  } else if (kind === 2) {
    drawCaribou(p, -2.1, 0.2, 0.9, { dir: 1 });
    drawCaribou(p, 1.2, 0.7, 0.86, { dir: 1, calf: true });
    drawCaribou(p, 3.3, 0.3, 0.88, { dir: 1, graze: true });
  } else if (kind === 3) {
    drawCaribou(p, -1.4, 0.3, 0.88, { dir: 1, graze: true });
    drawCaribou(p, 1.8, 0.1, 0.95, { dir: -1, antler: true });
  } else {
    drawCaribou(p, -0.8, 0.2, 0.9, { dir: 1, coat: T.ASH, mane: T.WHITE });
    drawCaribou(p, 2.4, 0.6, 0.66, { dir: 1, calf: true });
  }
}

/** Graue Schieferblöcke mit Flechten in Forodwaith (6 Varianten). */
function forodwaithLichenRocks(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  if (kind === 0) {
    drawLichenRock(p, 0, 0.2, 4.4, 2.9, 0.2);
  } else if (kind === 1) {
    drawLichenRock(p, -1.8, 0.2, 3.6, 2.6, -0.3);
    drawLichenRock(p, 1.9, 0.5, 2.5, 1.6, 0.25);
  } else if (kind === 2) {
    drawLichenRock(p, 0.4, 0.2, 5.2, 2.0, 0.4);
    rubble(p, -2.4, 0.5, 1.2, 3, MAT.grey);
  } else if (kind === 3) {
    drawLichenRock(p, -1.5, 0.4, 2.4, 1.9, 0.1);
    drawLichenRock(p, 0.6, 0.1, 3.2, 3.1, -0.15);
    drawLichenRock(p, 2.7, 0.5, 1.9, 1.2, 0.3);
  } else if (kind === 4) {
    driftPatch(p, 0, 0, 0.3, 3.8, 0.85, T.SNOW_S, 0.48);
    drawLichenRock(p, -0.4, 0.2, 4.0, 2.2, 0.5);
  } else {
    drawLichenRock(p, 0, 0.2, 3.0, 3.2, -0.4);
    windTufts(p, 3, 2.1, 0.3, 1.2, 2, T.THATCH_D, 0.45, 0.7);
  }
}

// ---------------------------------------------------------------------------------------------- Streu 5–6: Minhiriath & Enedwaith (Schritt 1)
/** Heidepolster & Wacholder (6 Varianten). */
function minhiriathHeather(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  const tones = [T.ROOF_RD, T.ROOF_R, T.THATCH_D, T.GOLD_D, T.MORD_M, T.LEAF_Y];
  const t = tones[kind];
  if (kind === 0) {
    drawHeatherPatch(p, 0, 0, 3.4, 1.5, t);
  } else if (kind === 1) {
    drawHeatherPatch(p, -1.8, 0.1, 2.4, 1.1, t);
    drawHeatherPatch(p, 1.8, -0.2, 2.1, 1.0, T.THATCH_D);
  } else if (kind === 2) {
    drawHeatherPatch(p, 0, 0.1, 2.8, 1.2, t);
    // Niedriger windgebeugter Wacholderbusch
    shape(p, 2, T.PINE_D, chaikin(blob(1.9, -0.5, 1.1, 0.8, 7, p.rng, 0.28), 1), 0.08);
    line(p, 3, T.BARK_D, [[1.3, 0.3], [1.9, -0.4]], 0.14, 0.06);
  } else if (kind === 3) {
    driftPatch(p, 0, 0, 0.1, 3.6, 1.1, T.GRASS, 0.42);
    windTufts(p, 1, 0, 0.1, 3.0, 6, T.THATCH_D, 0.48, 0.95);
    drawHeatherPatch(p, -0.6, -0.1, 2.0, 0.95, t);
  } else if (kind === 4) {
    drawHeatherPatch(p, -0.8, 0.1, 2.9, 1.3, t);
    rubble(p, 2.0, 0.3, 1.1, 2, MAT.grey);
  } else {
    drawHeatherPatch(p, -2.0, 0.2, 2.0, 0.9, T.ROOF_RD);
    drawHeatherPatch(p, 0.3, -0.2, 2.2, 1.0, T.THATCH_D);
    drawHeatherPatch(p, 2.4, 0.2, 1.6, 0.8, t);
  }
}

/** Verwilderte Hecken & alte Lesesteinreste (6 Varianten). */
function minhiriathHedges(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  if (kind === 0) {
    drawBrambleHedge(p, 0, 0, 6.4, 0.92);
  } else if (kind === 1) {
    drawBrambleHedge(p, -1.0, 0.1, 4.8, 0.86);
    shape(p, 1, T.STONE, [[2.0, 0.35], [2.4, -0.6], [3.2, -0.5], [3.5, 0.4]], 0.09);
  } else if (kind === 2) {
    drawBrambleHedge(p, -1.8, 0.2, 3.6, 0.78);
    drawBrambleHedge(p, 2.0, -0.1, 3.4, 0.82);
  } else if (kind === 3) {
    drawBrambleHedge(p, 0.2, 0.1, 5.4, 0.88);
    // Alter krummer Weißdorn-Ast über der Hecke
    line(p, 2, T.BARK_D, [[-0.8, 0.2], [-0.4, -1.8], [0.8, -2.8]], 0.22, 0.07);
    shape(p, 3, T.LEAF_D, chaikin(blob(0.9, -2.8, 1.35, 0.85, 7, p.rng, 0.25), 1), 0.09);
  } else if (kind === 4) {
    rubble(p, -1.8, 0.3, 1.5, 3, MAT.grey);
    drawBrambleHedge(p, 0.8, 0.1, 4.6, 0.85);
  } else {
    drawBrambleHedge(p, -0.3, 0, 7.0, 0.82);
    windTufts(p, 3, 0.6, 0.5, 2.8, 4, T.LEAF_D, 0.42, 0.9);
  }
}

// ---------------------------------------------------------------------------------------------- Probe-Entdeckung (überarbeitet): Felsenquelle in Harad
/** Felsenquelle in Harad (Korrektur: canon "frei", kräftigeres Ufer & Glanzlinien für Papier!). Keine Bauten! */
function haradOasisSpring(p) {
  const foot = fx({ foot: { y: 3.4, len: 2.2 } });

  driftPatch(p, 0, 0.4, 2.0, 14.5, 4.2, T.SAND_D, 0.58, 0.03);
  driftPatch(p, 0, -4.5, 0.4, 8.8, 2.8, T.SAND, 0.52, -0.05);
  driftPatch(p, 0, 2.2, 1.4, 7.6, 2.6, T.MOSS, 0.44, 0.02);

  // Geschichtete Sandstein-Felsrippe links im Hintergrund
  const ridge = [
    [-14.2, 1.8], [-12.6, -2.4], [-10.4, -6.8], [-7.4, -9.2],
    [-4.2, -8.4], [-1.8, -5.2], [0.4, -1.6], [1.6, 1.6],
  ];
  line(p, 0, T.INK, ridge, 0.17, 0.08);
  p.add(1, T.SAND_D, ridge, foot);
  p.add(2, T.SAND, [[-12.6, -2.4], [-10.4, -6.8], [-7.4, -9.2], [-6.8, -3.4], [-11.4, 0.2]]);
  p.add(2, T.ROCK_M, [[-7.4, -9.2], [-4.2, -8.4], [-3.8, -3.0], [-6.8, -3.4]]);
  p.add(2, T.ROCK_D, [[-4.2, -8.4], [-1.8, -5.2], [0.4, -1.6], [-2.8, 0.8], [-3.8, -3.0]]);
  p.add(2, T.EARTH, [[-13.8, 1.6], [-11.4, 0.2], [-6.8, -3.4], [-2.8, 0.8], [-4.4, 2.0]], foot);
  line(p, 3, T.INK, [[-9.6, -6.2], [-8.8, -3.4], [-9.2, -0.4]], 0.1, 0.04);
  line(p, 3, T.INK, [[-5.6, -7.2], [-5.2, -3.8], [-4.6, -1.2]], 0.1, 0.04);
  // Quellrinne aus dem Fels
  line(p, 3, T.WATER_L, [[-4.4, -2.2], [-3.8, -0.4], [-2.9, 1.1]], 0.44, 0.76, fx({ soft: true, a: 0.88 }));
  line(p, 4, T.FOAM, [[-4.3, -1.9], [-3.7, -0.2], [-2.8, 1.2]], 0.22, 0.36);

  // Natürliches Quellbecken mit klarem Uferrand & hellen Glanzlinien (trägt auch in Sepia/Papier!)
  const pool = chaikin([
    [-6.8, 2.4], [-4.8, 0.8], [-1.4, 0.4], [2.4, 0.9], [5.8, 1.8],
    [6.6, 3.0], [4.2, 4.1], [0.2, 4.3], [-4.4, 3.7],
  ], 1);
  p.add(1, T.EARTH, pool.map(([x, y]) => [lerp(0.2, x, 1.1), lerp(2.4, y, 1.16)]), fx({ soft: true, a: 0.76 }));
  shape(p, 2, T.WATER, pool, 0.14);
  // Schattiger Nord-/Felsrand & dunklere Uferkante für Kontrast in Papier
  p.add(3, T.ROOF_BD, chaikin([[-5.8, 1.9], [-3.4, 0.9], [-0.4, 0.75], [2.8, 1.3], [1.6, 2.4], [-3.8, 2.8]], 1), fx({ soft: true, a: 0.56 }));
  line(p, 3, T.BARK_D, [[-6.5, 2.3], [-4.8, 0.85], [-1.4, 0.42], [2.4, 0.92], [5.7, 1.82]], 0.18, 0.12);
  // Klare Wasser-Glanzlinien (in Papier als helle Striche sofort als Wasser lesbar)
  line(p, 4, T.FOAM, [[-4.6, 2.3], [-2.2, 2.05], [0.4, 2.3]], 0.26, 0.08);
  line(p, 4, T.WHITE, [[-2.0, 3.0], [1.2, 2.85], [4.2, 3.1]], 0.24, 0.07);
  line(p, 4, T.FOAM, [[-3.2, 1.25], [-1.1, 1.15], [0.9, 1.48]], 0.2, 0.06);
  line(p, 4, T.WATER_L, [[-4.0, 3.35], [-1.4, 3.55], [2.2, 3.5]], 0.18, 0.06);

  windTufts(p, 5, -6.2, 2.2, 1.4, 4, T.PINE_D, 0.25, 1.65);
  windTufts(p, 5, 5.4, 2.5, 1.7, 5, T.LEAF_D, 0.3, 1.45);
  windTufts(p, 5, -1.8, 4.1, 2.4, 4, T.LEAF_M, 0.28, 1.0);
  rubble(p, -5.8, 1.6, 2.0, 4, MAT.stone);

  p.group();
  drawDatePalm(p, -2.6, 0.6, 12.2, 0.18, 0.92);
  drawDatePalm(p, 1.4, 0.9, 10.6, 0.26, 0.82);
  drawDatePalm(p, -5.6, 0.4, 8.8, 0.12, 0.74);

  p.group();
  drawAcacia(p, 8.6, 2.1, 0.82, { lean: 0.34, h: 6.4, w: 5.8 });

  for (let i = 0; i < 6; i++) {
    const sx = 6.6 + i * 1.5, sy = 3.7 + Math.sin(i * 0.7) * 0.5 + (i % 2) * 0.25;
    p.add(1, T.BARK_D, oval(sx, sy, 0.36, 0.22, 6), fx({ soft: true, a: 0.6 }));
  }
  windTufts(p, 1, 11.4, 3.2, 2.6, 4, T.THATCH_D, 0.46, 0.9);
}

// ---------------------------------------------------------------------------------------------- Schritt 1 — 3 Entdeckungen in Forodwaith (sparsam)
/** Blaue Gletscherspalte im Permafrost von Forodwaith. */
function forodwaithCrevasse(p) {
  driftPatch(p, 0, 0.2, 1.2, 13.5, 3.8, T.SNOW_S, 0.58, -0.05);
  // Schräger Bruch im Eisboden
  const rim = chaikin([
    [-12.2, 0.4], [-8.4, -2.0], [-2.8, -2.6], [3.6, -1.8], [9.2, -0.8], [12.4, 0.8],
    [8.2, 2.0], [1.8, 2.4], [-4.8, 1.8], [-9.8, 1.4],
  ], 1);
  p.add(1, T.SNOW, rim, fx({ foot: { y: 2.2, len: 1.8 } }));
  // Dunkle tiefe Eisspalte (trägt auch in Papier & Nacht durch helle Bruchkanten)
  const chasm = chaikin([
    [-9.6, 0.2], [-6.2, -1.1], [-1.2, -1.3], [4.6, -0.8], [8.8, 0.1],
    [6.4, 1.0], [1.2, 1.2], [-3.8, 0.9], [-7.8, 0.7],
  ], 1);
  shape(p, 2, T.ROOF_BD, chasm, 0.14);
  p.add(3, T.TOWER_D, chaikin([[-6.4, -0.2], [-1.4, -0.8], [4.8, -0.3], [3.6, 0.6], [-2.6, 0.7]], 1));
  line(p, 4, T.WATER_L, [[-8.6, 0.1], [-3.8, -0.6], [1.4, -0.5], [6.6, 0.1]], 0.22, 0.08);
  // Aufgepresste Eisschollen entlang der Nordkante
  for (const [sx, hw, h] of [[-6.8, 2.2, 4.4], [-1.6, 2.8, 6.2], [4.2, 2.5, 4.9]]) {
    const slab = [[sx - hw, -1.1], [sx - hw * 0.4, -1.1 - h], [sx + hw * 0.35, -1.1 - h * 0.82], [sx + hw, -1.0]];
    shape(p, 3, T.SNOW_S, slab, 0.13);
    p.add(4, T.WHITE, [[sx - hw, -1.1], [sx - hw * 0.4, -1.1 - h], [sx + 0.1, -1.1 - h * 0.45], [sx - hw * 0.35, -1.05]]);
    p.add(4, T.WATER_L, [[sx - hw * 0.4, -1.1 - h], [sx + hw * 0.35, -1.1 - h * 0.82], [sx + hw, -1.0], [sx + 0.1, -1.05]]);
  }
  line(p, 5, T.WHITE, [[-10.2, 0.5], [-4.4, 1.0], [1.8, 1.15], [8.8, 0.4]], 0.28, 0.09);
}

/** Weit auseinandergezogener Rentierzug über die verschneite Ebene Forodwaiths. */
function forodwaithReindeerHerd(p) {
  driftPatch(p, 0, -0.5, 1.4, 14.8, 2.9, T.SNOW_S, 0.44, 0.02);
  // Gestaffelte Spur im Schnee
  for (let i = 0; i < 8; i++) {
    const tx = -12.6 + i * 3.1, ty = 1.6 + Math.sin(i * 0.6) * 0.4;
    line(p, 1, T.TOWER_M, [[tx, ty], [tx + 1.4, ty - 0.1]], 0.14, 0.06, fx({ soft: true, a: 0.45 }));
  }
  // 6 ungleich große, natürlich verteilte Tiere (keine Reihe!)
  drawCaribou(p, -10.8, 0.2, 0.88, { dir: 1, antler: true });
  drawCaribou(p, -6.2, 1.1, 0.94, { dir: 1, graze: true, coat: T.ASH, mane: T.WHITE });
  drawCaribou(p, -2.0, -0.4, 0.78, { dir: 1, antler: false });
  drawCaribou(p, 1.4, 1.4, 0.68, { dir: 1, calf: true });
  drawCaribou(p, 4.9, 0.1, 1.02, { dir: 1, antler: true, coat: T.ROCK_M });
  drawCaribou(p, 9.8, 0.9, 0.85, { dir: -1, graze: true });
  // Leise West→Ost-Schneefahne
  line(p, 5, T.WHITE, [[-11.6, 1.9], [-4.2, 1.5], [4.6, 1.8], [11.8, 1.4]], 0.24, 0.06, fx({ soft: true, a: 0.55 }));
}

/** Eiswall und Treibholz an der gefrorenen Ostküste der Eisbucht von Forochel. */
function forodwaithIceShore(p) {
  // Westseite: kaltes Wasser & Schaum (wie ground.bin bei 3200, 515)
  driftPatch(p, 0, -5.8, 1.4, 6.2, 2.2, T.WATER, 0.55);
  line(p, 1, T.FOAM, [[-11.2, 1.8], [-7.4, 1.1], [-3.8, 1.9]], 0.24, 0.08);
  driftPatch(p, 0, 4.4, 1.2, 7.6, 2.4, T.SNOW_S, 0.52);
  // Aufgeschobene Packeis-Schollen entlang der Uferkante
  for (const [sx, sy, hw, h, tilt] of [[-5.6, 1.2, 3.0, 5.2, -0.25], [-1.2, 0.9, 3.6, 6.8, 0.18], [3.6, 1.3, 3.2, 4.4, 0.3], [7.2, 1.5, 2.4, 3.2, -0.1]]) {
    const slab = [[sx - hw, sy], [sx - hw * 0.45 + tilt * 3, sy - h], [sx + hw * 0.4 + tilt * 2, sy - h * 0.82], [sx + hw, sy + 0.3]];
    shape(p, 2, T.SNOW_S, slab, 0.13);
    p.add(3, T.WHITE, [[sx - hw, sy], [sx - hw * 0.45 + tilt * 3, sy - h], [sx + 0.1, sy - h * 0.4], [sx - hw * 0.2, sy + 0.1]]);
    p.add(3, T.WATER_L, [[sx - hw * 0.45 + tilt * 3, sy - h], [sx + hw * 0.4 + tilt * 2, sy - h * 0.82], [sx + hw, sy + 0.3], [sx + 0.2, sy + 0.2]]);
  }
  // Angespülte, gebleichte Treibholzstämme im Eis
  line(p, 4, T.BARK_D, [[-3.2, 2.0], [1.8, 1.4], [4.6, 2.2]], 0.52, 0.32);
  line(p, 5, T.ASH, [[-2.9, 1.85], [1.6, 1.3], [4.2, 2.05]], 0.22, 0.12);
  line(p, 4, T.BARK, [[2.6, 2.5], [6.4, 1.6]], 0.38, 0.22);
}

// ---------------------------------------------------------------------------------------------- Probe-Dorf (überarbeitet): Longbottom / Langgrund
/**
 * Langgrund (Longbottom) — Korrektur:
 * - Hobbit-Smials deutlich größer, damit es klar als Hobbit-Dorf wirkt (nicht bloß als Scheune).
 * - Runde Türen ohne Augen-Effekt: dünner Holzrahmen, farbige Tür (Grün/Rost), kleiner Messingknauf am Rand.
 * - Tabakscheune mit schlichtem, tief gezogenem Strohdach ohne fernöstlichen Aufsatz.
 */
function placeLongbottom(p) {
  driftPatch(p, 0, 0.0, 1.5, 14.2, 3.5, T.EARTH, 0.52, 0.02);
  driftPatch(p, 0, -9.2, 0.8, 6.2, 2.8, T.GRASS, 0.46, -0.04);
  tufts(p, 0, 1.7, 13.8, 2.2, T.LEAF_D);

  // Links: großes, warmes Hobbit-Smial tief im Hang
  p.group();
  const hillL = chaikin([[-15.2, 1.8], [-14.2, -3.4], [-10.8, -5.8], [-6.6, -5.2], [-3.8, -2.4], [-2.8, 1.6]], 1);
  shape(p, 0, T.HILL_M, hillL, 0.13);
  p.add(1, T.GRASS, chaikin([[-14.2, -2.2], [-10.8, -5.6], [-6.6, -5.0], [-4.8, -2.0], [-9.6, -1.2]], 1));
  p.add(2, T.HILL_D, chaikin([[-7.4, -4.8], [-4.4, -2.0], [-3.2, 1.6], [-6.8, 1.7]], 1));
  // Fassade im Hang (gedeckter Putz/Lehm, dünner Holzrahmen um farbige runde Tür, Knauf seitlich)
  shape(p, 2, T.STONE_L, chaikin([[-12.8, 1.55], [-12.4, -1.4], [-9.6, -2.2], [-6.6, -1.3], [-6.2, 1.55]], 1), 0.1);
  shape(p, 3, T.BARK_D, oval(-9.5, 0.4, 1.18, 1.24, 12), 0.09);
  p.add(4, T.DOOR, oval(-9.5, 0.4, 0.98, 1.04, 12));
  line(p, 5, T.BARK_D, [[-9.85, -0.5], [-9.85, 1.3]], 0.07, 0.06);
  line(p, 5, T.BARK_D, [[-9.15, -0.5], [-9.15, 1.3]], 0.07, 0.06);
  p.add(5, T.GOLD, oval(-8.86, 0.44, 0.13, 0.13, 6));
  // Zwei kleine warme Rundfenster seitlich
  for (const wx of [-11.55, -7.45]) {
    shape(p, 3, T.BARK_D, oval(wx, 0.2, 0.56, 0.56, 9), 0.08);
    p.add(4, T.WINDOW, oval(wx, 0.2, 0.4, 0.4, 9));
  }
  shape(p, 3, T.ROOF_RD, rect(-10.1, -6.9, -9.15, -5.0), 0.1);
  line(p, 4, T.SMOKE, [[-9.62, -7.0], [-9.0, -8.3], [-8.0, -9.1]], 0.48, 0.95, fx({ soft: true, a: 0.44 }));

  // Mitte: rustikale Tabakscheune mit schlichtem, tief gezogenem Strohdach (OHNE Aufsatz!)
  p.group();
  shape(p, 1, T.STONE, rect(-3.0, 0.2, 5.6, 1.55), 0.12);
  shape(p, 2, T.BARK_D, rect(-2.8, -4.6, 5.4, 0.25), 0.13);
  p.add(3, T.BARK, rect(-2.7, -4.5, 1.8, 0.2));
  for (let i = 0; i < 3; i++) {
    const yy = -3.7 + i * 1.1;
    line(p, 4, T.INK, [[-2.4, yy], [5.0, yy]], 0.12, 0.1);
  }
  // Hängende Pfeifenkraut-Bündel im Schatten
  for (const bx of [-1.7, -0.5, 3.0, 4.1]) {
    p.add(4, T.GOLD_D, [[bx - 0.34, -3.55], [bx + 0.34, -3.55], [bx + 0.2, -1.2], [bx - 0.2, -1.2]]);
  }
  // Schlichte offene Scheunentür
  shape(p, 4, T.INK, rect(0.65, -2.55, 2.2, 0.28), 0.09);
  line(p, 5, T.BARK_L, [[0.7, -2.5], [0.7, 0.26]], 0.11, 0.1);
  line(p, 5, T.BARK_L, [[2.15, -2.5], [2.15, 0.26]], 0.11, 0.1);
  // Schlichtes, tief gezogenes Giebel-Strohdach ohne First-Gaube
  const roof = [[-3.85, -4.1], [-2.55, -7.2], [1.3, -8.3], [5.15, -7.2], [6.45, -4.1]];
  shape(p, 4, T.THATCH, roof, 0.15);
  p.add(5, T.THATCH_D, [[1.3, -8.25], [5.15, -7.2], [6.35, -4.15], [1.2, -4.15]]);
  for (let i = 0; i < 5; i++) {
    const rx = -2.6 + i * 1.85;
    line(p, 5, T.EARTH, [[rx, -4.25], [rx + (i < 2 ? 0.55 : -0.45), -7.1]], 0.1, 0.05);
  }

  // Rechts: zweites größeres Hobbit-Smial mit rostbrauner Tür
  p.group();
  const hillR = chaikin([[6.0, 1.85], [6.8, -2.6], [10.4, -4.5], [13.8, -3.4], [15.0, 1.8]], 1);
  shape(p, 0, T.HILL_D, hillR, 0.12);
  p.add(1, T.HILL_M, chaikin([[6.9, -2.4], [10.2, -4.4], [12.0, -1.6], [7.4, -0.4]], 1));
  shape(p, 2, T.STONE_L, chaikin([[8.0, 1.65], [8.3, -0.7], [10.6, -1.35], [12.9, -0.6], [13.2, 1.65]], 1), 0.1);
  shape(p, 3, T.BARK_D, oval(10.55, 0.65, 0.96, 1.0, 11), 0.08);
  p.add(4, T.ROOF_RD, oval(10.55, 0.65, 0.78, 0.82, 11));
  line(p, 5, T.BARK_D, [[10.55, -0.1], [10.55, 1.4]], 0.07, 0.06);
  p.add(5, T.GOLD, oval(11.08, 0.68, 0.11, 0.11, 6));
  shape(p, 3, T.BARK_D, oval(12.25, 0.5, 0.44, 0.44, 8), 0.08);
  p.add(4, T.WINDOW, oval(12.25, 0.5, 0.3, 0.3, 8));
  shape(p, 3, T.STONE, rect(9.9, -5.2, 10.7, -3.8), 0.09);

  // Fass & schlichter Holzzaun
  shape(p, 5, T.BARK_L, oval(-2.2, 1.25, 0.66, 0.78, 9), 0.1);
  line(p, 6, T.INK, [[-2.82, 1.0], [-1.58, 1.0]], 0.09, 0.08);
  line(p, 6, T.INK, [[-2.82, 1.5], [-1.58, 1.5]], 0.09, 0.08);
  for (const fx0 of [-5.2, -4.0, 6.4, 7.6]) {
    line(p, 3, T.BARK_D, [[fx0, 1.9], [fx0 + 0.05, 0.6]], 0.16, 0.12);
  }
  line(p, 3, T.BARK_L, [[-5.4, 1.12], [-3.8, 1.08]], 0.12, 0.1);
  line(p, 3, T.BARK_L, [[6.2, 1.2], [7.8, 1.14]], 0.12, 0.1);
}

// ---------------------------------------------------------------------------------------------- Exporte
export const DETAILS = [
  {
    id: "landschaft-harad-oasenquelle", x: 4360, y: 3140, stage: 1, scale: 0.92, up: 15, down: 6.5, half: 17.5, clear: true,
    name_de: "Felsenquelle in Harad", name_en: "Rock Spring in Harad",
    text_de: "Zwischen rissigem Sandstein tritt klares Wasser hervor und nährt Dattelpalmen, Schilf und eine schief gewachsene Akazie. Im weichen Sand verlieren sich Spuren wilder Tiere in der Hitze.",
    text_en: "Clear water rises from cracked sandstone, nourishing date palms, reeds, and a wind-bent acacia. Tracks of wild beasts fade away into the warm shifting sand.",
    canon: "frei", source: "Frei ergänzt (belegt: heiße Öden Harads in HdR Buch IV, Kap. 3–4; erfunden: diese Felsenquelle)",
    draw: haradOasisSpring,
  },
  {
    id: "landschaft-forodwaith-gletscherspalte", x: 3620, y: 540, stage: 2, scale: 0.88, up: 9, down: 6.5, half: 17.5, clear: true,
    name_de: "Gletscherspalte in Forodwaith", name_en: "Ice Crevasse in Forodwaith",
    text_de: "In der endlosen Frostöde des Nordens reißt eine tiefe Spalte den gefrorenen Boden auf. Scharfe Eisschollen türmen sich gegen den Westwind.",
    text_en: "Across the endless frozen waste of the North, a deep crevasse splits the ground. Jagged slabs of blue-white ice pile up against the western wind.",
    canon: "frei", source: "Frei ergänzt (belegt: eisige Nordöde Forodwaith in HdR Anhang A, I.iii; erfunden: diese Spalte)",
    draw: forodwaithCrevasse,
  },
  {
    id: "landschaft-forodwaith-rentierzug", x: 4380, y: 570, stage: 1, scale: 0.86, up: 7, down: 5.5, half: 19, clear: true,
    name_de: "Rentierzug in der Nordöde", name_en: "Reindeer Herd of the North",
    text_de: "Weit auseinandergezogen zieht eine kleine Herde über die karge Tundra von Forodwaith und scharrt nach Flechten unter dem harten Schnee.",
    text_en: "Strung wide across the bleak tundra of Forodwaith, a small herd moves onward, scraping for lichen beneath the wind-packed snow.",
    canon: "frei", source: "Frei ergänzt (belegt: Forodwaith und die Lossoth in HdR Anhang A, I.iii; Rentiere selbst nicht namentlich genannt)",
    draw: forodwaithReindeerHerd,
  },
  {
    id: "landschaft-forodwaith-eiswall-kueste", x: 3200, y: 515, stage: 3, scale: 0.78, up: 8, down: 3.5, half: 11.5, clear: true,
    name_de: "Packeiswall an der Eisbucht", name_en: "Pack-ice Ridge on the Ice-bay",
    text_de: "An der gefrorenen Ostküste der Eisbucht von Forochel schiebt der Sturm Eisschollen und gebleichtes Treibholz zu einem scharfen Wall zusammen.",
    text_en: "Along the frozen eastern shore of the Ice-bay of Forochel, winter gales thrust broken ice floes and bleached driftwood into a jagged ridge.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii (belegt: vereiste Küste der Eisbucht von Forochel; genaue Stelle frei gewählt)",
    draw: forodwaithIceShore,
  },
];

export const SCATTER = [
  {
    id: "landschaft-harad-schirmbaeume", stage: 2, every: 29, scale: 0.85, up: 9, down: 2, half: 7.5, variants: 6,
    shapes: [
      [4380, 3145, 85, 65], [4640, 3070, 80, 60], [4560, 3310, 95, 70],
      [4890, 3260, 80, 65], [4840, 3530, 85, 70], [4240, 3330, 75, 55],
    ],
    draw: haradAcacias,
  },
  {
    id: "landschaft-forodwaith-schneewehen", stage: 2, every: 46, scale: 0.88, up: 2.2, down: 1.8, half: 5.5, flat: true, variants: 6,
    shapes: [[3550, 560, 290, 100], [4250, 590, 360, 110], [4880, 580, 260, 95]],
    draw: forodwaithSnowdrifts,
  },
  {
    id: "landschaft-forodwaith-rentiere", stage: 2, every: 58, scale: 0.78, up: 5.2, down: 1.5, half: 4.5, variants: 5,
    shapes: [[4020, 600, 220, 85], [4720, 590, 210, 80]],
    draw: forodwaithReindeer,
  },
  {
    id: "landschaft-forodwaith-flechtenfels", stage: 3, every: 34, scale: 0.72, up: 4.2, down: 1.2, half: 3.8, variants: 6,
    shapes: [[3480, 640, 190, 75], [4120, 660, 210, 70], [4860, 650, 190, 70]],
    draw: forodwaithLichenRocks,
  },
  {
    id: "landschaft-minhiriath-heide", stage: 3, every: 26, scale: 0.72, up: 3.0, down: 2.2, half: 5.2, variants: 6,
    shapes: [[3120, 1390, 110, 75], [3310, 1480, 100, 80], [3190, 1560, 110, 65]],
    draw: minhiriathHeather,
  },
  {
    id: "landschaft-minhiriath-hecken", stage: 3, every: 32, scale: 0.74, up: 3.8, down: 1.2, half: 4.4, variants: 6,
    shapes: [[3120, 1390, 110, 75], [3310, 1480, 100, 80], [3190, 1560, 110, 65]],
    draw: minhiriathHedges,
  },
];

export const REDRAW = {};

export const PLACES = {
  Longbottom: { draw: placeLongbottom, scale: 0.62, up: 12, down: 6 },
};

export const SMALL = {};
