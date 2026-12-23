/**
 * Paket „Landschaft“. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/landschaft/.
 * Stand: Probe (korrigiert) + Schritt 1 (4 Korrekturen umgesetzt) + Schritt 2 (4 Streu + 5 Entdeckungen).
 * Ausschließlich TONE (T.*) und p.rng().
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, rubble, shape, tufts, MAT } from "../../hires_kit.js";
import {
  drawAcacia, drawBrambleHedge, drawCaribou, drawCrane, drawDatePalm,
  drawDryGully, drawHeatherPatch, drawLichenRock, drawSteppeGrass,
  drawTermiteMound, driftPatch, windTufts,
} from "./nature.js";

// ---------------------------------------------------------------------------------------------- Streu 1: Schirmbäume Harad (Probe, gruppiert)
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

// ---------------------------------------------------------------------------------------------- Streu 2–4: Forodwaith (Schneewehen korrigiert: kein Rotton in Papier!)
/** Weiche, bogenförmige Schneewehen mit zarter grauer Schattenseite (OHNE T.TOWER_M — kein Rotton in Papier!). */
function forodwaithSnowdrifts(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  const arc = (cx, cy, len, h, bow = 0.5) => {
    const body = chaikin([
      [cx - len * 0.55, cy + h * 0.45],
      [cx - len * 0.25, cy - h * (0.45 + bow * 0.3)],
      [cx + len * 0.18, cy - h * (0.55 + bow * 0.2)],
      [cx + len * 0.58, cy + h * 0.32],
      [cx + len * 0.12, cy + h * 0.65],
      [cx - len * 0.28, cy + h * 0.62],
    ], 1);
    p.add(0, T.SNOW_S, body, fx({ soft: true, a: 0.72 }));
    p.add(1, T.STONE_L, chaikin([
      [cx - len * 0.36, cy + h * 0.25],
      [cx + len * 0.12, cy + h * 0.18],
      [cx + len * 0.52, cy + h * 0.36],
      [cx + len * 0.1, cy + h * 0.68],
      [cx - len * 0.28, cy + h * 0.6],
    ], 1), fx({ soft: true, a: 0.52 }));
    p.add(2, T.SNOW, chaikin([
      [cx - len * 0.5, cy + h * 0.22],
      [cx - len * 0.22, cy - h * (0.42 + bow * 0.26)],
      [cx + len * 0.16, cy - h * (0.48 + bow * 0.18)],
      [cx + len * 0.42, cy - h * 0.02],
      [cx - len * 0.12, cy + h * 0.08],
    ], 1), fx({ soft: true, a: 0.85 }));
    line(p, 2, T.WHITE, [[cx - len * 0.42, cy + h * 0.06], [cx - len * 0.12, cy - h * 0.42], [cx + len * 0.32, cy - h * 0.12]], 0.28, 0.08);
  };
  if (kind === 0) {
    arc(0, 0, 11.4, 2.1, 0.6);
  } else if (kind === 1) {
    arc(-2.2, -0.5, 7.6, 1.5, 0.7);
    arc(2.4, 0.9, 6.8, 1.35, 0.4);
  } else if (kind === 2) {
    arc(0, 0.1, 9.8, 1.8, 0.85);
    driftPatch(p, 0, 1.4, 0.85, 5.2, 1.0, T.STONE_L, 0.34);
  } else if (kind === 3) {
    arc(-2.4, 0.3, 6.2, 1.3, 0.5);
    arc(2.0, -0.4, 8.2, 1.9, 0.7);
    p.add(3, T.STONE, [[-0.5, 0.5], [-0.15, -0.35], [0.55, -0.1], [0.65, 0.55]]);
  } else if (kind === 4) {
    for (let i = 0; i < 3; i++) arc((i - 1) * 3.1, i % 2 ? 0.8 : -0.55, 5.6, 1.15, 0.55);
  } else {
    driftPatch(p, 0, 0, 0.15, 6.2, 1.65, T.SNOW_S, 0.52);
    arc(0.2, -0.2, 10.6, 1.75, 0.5);
  }
}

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

// ---------------------------------------------------------------------------------------------- Streu 5–6: Minhiriath & Enedwaith (Heide & Hecken korrigiert!)
function minhiriathHeather(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  const tones = [T.ROOF_RD, T.EARTH, T.THATCH_D, T.ROOF_R, T.SAND_D, T.ROCK_L];
  const t = tones[kind];
  if (kind === 0) {
    drawHeatherPatch(p, 0, 0, 5.8, 2.8, t);
  } else if (kind === 1) {
    drawHeatherPatch(p, -2.6, 0.2, 4.0, 2.0, t);
    drawHeatherPatch(p, 2.6, -0.3, 3.6, 1.9, T.THATCH_D);
  } else if (kind === 2) {
    drawHeatherPatch(p, -0.5, 0.1, 4.8, 2.4, t);
    line(p, 3, T.BARK_L, [[2.2, 0.45], [2.9, -0.95], [3.9, -0.65]], 0.18, 0.06);
  } else if (kind === 3) {
    driftPatch(p, 0, 0, 0.15, 6.0, 2.1, T.SAND_D, 0.48);
    windTufts(p, 2, 0, 0.2, 4.8, 7, T.THATCH, 0.48, 1.2);
    drawHeatherPatch(p, -0.6, -0.1, 3.8, 1.9, t);
  } else if (kind === 4) {
    drawHeatherPatch(p, -1.2, 0.1, 4.8, 2.3, t);
    rubble(p, 3.2, 0.4, 1.6, 3, MAT.grey);
  } else {
    drawHeatherPatch(p, -2.9, 0.25, 3.4, 1.7, T.ROOF_RD);
    drawHeatherPatch(p, 0.4, -0.25, 3.7, 1.85, T.THATCH_D);
    drawHeatherPatch(p, 3.4, 0.3, 2.8, 1.5, t);
  }
}

function minhiriathHedges(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  if (kind === 0) {
    drawBrambleHedge(p, 0, 0, 9.6, 1.05);
  } else if (kind === 1) {
    drawBrambleHedge(p, -1.0, 0.15, 7.6, 1.0);
    shape(p, 1, T.STONE_L, [[3.2, 0.45], [3.6, -0.95], [4.9, -0.82], [5.3, 0.5]], 0.1);
  } else if (kind === 2) {
    drawBrambleHedge(p, -2.6, 0.2, 5.4, 0.94);
    drawBrambleHedge(p, 2.8, -0.15, 5.2, 0.96);
  } else if (kind === 3) {
    drawBrambleHedge(p, 0.2, 0.1, 8.2, 1.02);
    line(p, 2, T.BARK_L, [[-1.1, 0.35], [-0.45, -2.6], [1.2, -3.9]], 0.26, 0.08);
    p.add(3, T.LEAF_M, chaikin(blob(1.25, -3.85, 1.55, 0.98, 7, p.rng, 0.3), 1), fx({ soft: true, a: 0.84 }));
  } else if (kind === 4) {
    rubble(p, -2.8, 0.4, 2.1, 4, MAT.grey);
    drawBrambleHedge(p, 1.2, 0.1, 7.2, 0.98);
  } else {
    drawBrambleHedge(p, -0.2, 0, 10.2, 0.96);
    windTufts(p, 3, 0.8, 0.6, 3.8, 5, T.THATCH_D, 0.42, 1.1);
  }
}

// ---------------------------------------------------------------------------------------------- Streu 7–10: Schritt 2 (Braune Lande, Ostebene, Rhûn, Harad)
/** Braune Lande: trockene, rissige Erosionsrinnen (flat: true, 6 Varianten). */
function brownLandsGullies(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  if (kind === 0) {
    drawDryGully(p, 0, 0, 7.8, 0.65);
  } else if (kind === 1) {
    drawDryGully(p, -1.2, -0.4, 5.8, 0.45);
    drawDryGully(p, 1.8, 0.7, 4.6, -0.5);
  } else if (kind === 2) {
    driftPatch(p, 0, 0, 0.1, 4.2, 1.1, T.STONE_L, 0.44);
    drawDryGully(p, 0, 0, 6.8, -0.55);
  } else if (kind === 3) {
    drawDryGully(p, -0.4, 0, 6.2, 0.8);
    windTufts(p, 2, 1.8, -0.3, 1.6, 3, T.BARK_D, 0.45, 0.68);
  } else if (kind === 4) {
    for (let i = 0; i < 3; i++) line(p, 1, T.BARK_D, [[-3.4 + i * 2.2, 0.6], [-2.4 + i * 2.2, -0.3], [-1.5 + i * 2.2, 0.2]], 0.14, 0.05);
    driftPatch(p, 0, 0, 0.1, 4.4, 1.2, T.EARTH, 0.42);
  } else {
    drawDryGully(p, 0.2, 0.1, 8.2, 0.4);
    rubble(p, -2.6, 0.4, 1.1, 2, MAT.stone);
  }
}

/** Ebene östlich des Düsterwalds: Steppengras im Wind (6 Varianten). */
function eastPlainSteppeGrass(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  if (kind === 0) drawSteppeGrass(p, 0, 0, 5.6, 2.5, 0.92);
  else if (kind === 1) { drawSteppeGrass(p, -2.0, 0.2, 3.8, 2.1, 0.84); drawSteppeGrass(p, 2.2, -0.2, 3.4, 2.3, 0.8); }
  else if (kind === 2) { drawSteppeGrass(p, 0, 0.1, 6.4, 1.9, 0.86); }
  else if (kind === 3) { drawSteppeGrass(p, -0.8, 0.2, 4.6, 2.7, 0.95); rubble(p, 2.6, 0.3, 0.9, 2, MAT.grey); }
  else if (kind === 4) { driftPatch(p, 0, 0, 0.2, 3.8, 0.85, T.GRASS, 0.34); drawSteppeGrass(p, 0, 0.1, 5.0, 2.2, 0.88); }
  else { drawSteppeGrass(p, -1.6, -0.2, 3.4, 2.4, 0.82); drawSteppeGrass(p, 1.8, 0.35, 3.6, 1.8, 0.78); }
}

/** Rhûn: ruhige Steppenkraniche (5 Varianten, eigene Figur drawCrane). */
function rhunCranes(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 5)) % 5;
  if (kind === 0) {
    drawCrane(p, -1.6, 0.3, 0.88, { dir: 1, pose: "stand" });
    drawCrane(p, 1.9, 0.5, 0.82, { dir: -1, pose: "wade" });
  } else if (kind === 1) {
    drawCrane(p, -0.8, 0.2, 0.92, { dir: 1, pose: "stand" });
    drawCrane(p, 2.4, -0.8, 0.76, { dir: 1, pose: "fly" });
  } else if (kind === 2) {
    drawCrane(p, 0, 0.3, 0.9, { dir: -1, pose: "preen" });
  } else if (kind === 3) {
    drawCrane(p, -2.0, 0.4, 0.84, { dir: 1, pose: "wade" });
    drawCrane(p, 0.8, 0.2, 0.88, { dir: 1, pose: "stand" });
    drawCrane(p, 3.2, 0.5, 0.8, { dir: -1, pose: "wade" });
  } else {
    drawCrane(p, -1.0, -0.6, 0.82, { dir: 1, pose: "fly" });
    drawCrane(p, 2.2, 0.4, 0.88, { dir: 1, pose: "stand" });
  }
}

/** Harad: verwitterte Termitenhügel (6 Varianten). */
function haradTermiteMounds(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  if (kind === 0) {
    drawTermiteMound(p, 0, 0.2, 3.4, 4.8, 0.08);
  } else if (kind === 1) {
    drawTermiteMound(p, -1.6, 0.2, 2.8, 4.4, -0.1);
    drawTermiteMound(p, 1.9, 0.5, 2.1, 2.7, 0.14);
  } else if (kind === 2) {
    drawTermiteMound(p, -0.4, 0.2, 4.2, 3.2, 0.06);
  } else if (kind === 3) {
    drawTermiteMound(p, -2.1, 0.4, 2.1, 2.8, 0.1);
    drawTermiteMound(p, 0.5, 0.1, 3.0, 5.2, -0.06);
    drawTermiteMound(p, 2.8, 0.5, 1.7, 2.1, 0.15);
  } else if (kind === 4) {
    driftPatch(p, 0, 0.2, 0.3, 4.2, 0.9, T.SAND_D, 0.5);
    drawTermiteMound(p, 0.2, 0.2, 2.9, 4.2, 0.18);
  } else {
    drawTermiteMound(p, -1.2, 0.2, 2.4, 3.8, -0.12);
    windTufts(p, 2, 1.9, 0.4, 1.6, 3, T.THATCH_D, 0.45, 0.8);
  }
}

// ---------------------------------------------------------------------------------------------- Probe-Entdeckung: Felsenquelle in Harad
function haradOasisSpring(p) {
  const foot = fx({ foot: { y: 3.4, len: 2.2 } });
  driftPatch(p, 0, 0.4, 2.0, 14.5, 4.2, T.SAND_D, 0.58, 0.03);
  driftPatch(p, 0, -4.5, 0.4, 8.8, 2.8, T.SAND, 0.52, -0.05);
  driftPatch(p, 0, 2.2, 1.4, 7.6, 2.6, T.MOSS, 0.44, 0.02);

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
  line(p, 3, T.WATER_L, [[-4.4, -2.2], [-3.8, -0.4], [-2.9, 1.1]], 0.44, 0.76, fx({ soft: true, a: 0.88 }));
  line(p, 4, T.FOAM, [[-4.3, -1.9], [-3.7, -0.2], [-2.8, 1.2]], 0.22, 0.36);

  const pool = chaikin([
    [-6.8, 2.4], [-4.8, 0.8], [-1.4, 0.4], [2.4, 0.9], [5.8, 1.8],
    [6.6, 3.0], [4.2, 4.1], [0.2, 4.3], [-4.4, 3.7],
  ], 1);
  p.add(1, T.EARTH, pool.map(([x, y]) => [lerp(0.2, x, 1.1), lerp(2.4, y, 1.16)]), fx({ soft: true, a: 0.76 }));
  shape(p, 2, T.WATER, pool, 0.14);
  p.add(3, T.ROOF_BD, chaikin([[-5.8, 1.9], [-3.4, 0.9], [-0.4, 0.75], [2.8, 1.3], [1.6, 2.4], [-3.8, 2.8]], 1), fx({ soft: true, a: 0.56 }));
  line(p, 3, T.BARK_D, [[-6.5, 2.3], [-4.8, 0.85], [-1.4, 0.42], [2.4, 0.92], [5.7, 1.82]], 0.18, 0.12);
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

// ---------------------------------------------------------------------------------------------- Schritt 1 Entdeckungen (Gletscherspalte & Eiswall neu!)
/** Langer, gezackter Bodenriss im Eis von Forodwaith (KEINE aufragenden Spitzen, KEIN Teich!). */
function forodwaithCrevasse(p) {
  // Weicher Schneesaum rund um den Bruch (nur kühle Grau-/Schneetöne, kein Rotton!)
  driftPatch(p, 0, 0, 0.2, 16.5, 3.8, T.SNOW_S, 0.55, -0.06);
  // Gezackte, diagonal verlaufende Spalte
  const chasm = [
    [-14.8, 1.8], [-11.4, 0.6], [-7.8, 0.2], [-3.8, -1.2], [0.4, -0.7],
    [4.6, -2.0], [9.4, -1.4], [14.2, -2.4],
    [10.2, -0.7], [5.8, -0.6], [1.6, 0.8], [-2.8, 0.6], [-6.9, 1.5], [-10.8, 1.6],
  ];
  shape(p, 1, T.TOWER_D, chasm, 0.12);
  // Innere tiefe Schattenlinie & dunkler Spaltgrund
  line(p, 2, T.INK, [[-13.4, 1.55], [-8.8, 0.8], [-3.4, -0.2], [1.2, 0.05], [6.4, -1.25], [12.4, -1.95]], 0.72, 0.22);
  // Helle, kalte Bruchkante entlang der nördlichen Lippe (auch in Papier & Nacht stark lesbar)
  line(p, 3, T.WHITE, [[-14.4, 1.65], [-11.2, 0.48], [-7.6, 0.05], [-3.7, -1.35], [0.5, -0.82], [4.7, -2.14], [9.5, -1.52], [13.9, -2.52]], 0.42, 0.12);
  // Schattiger Gegenhang an der Südkante
  line(p, 3, T.STONE_L, [[-10.8, 1.72], [-6.8, 1.64], [-2.7, 0.74], [1.7, 0.94], [5.9, -0.46], [10.3, -0.58]], 0.34, 0.1);
  // Feine abzweigende Nebenrisse in den gefrorenen Boden
  for (const seg of [
    [[-8.2, 0.15], [-9.2, -1.6], [-8.6, -2.8]],
    [[-3.6, -1.2], [-4.8, -2.8], [-6.0, -3.6]],
    [[-1.6, 0.65], [-0.8, 2.3], [-1.5, 3.3]],
    [[3.8, -1.65], [3.2, -3.2], [4.4, -4.1]],
    [[5.8, -0.55], [7.2, 1.1], [8.8, 1.8]],
    [[9.6, -1.45], [11.2, -0.1]],
  ]) {
    line(p, 3, T.TOWER_D, seg, 0.16, 0.04);
    line(p, 4, T.WHITE, seg.map(([x, y]) => [x - 0.12, y - 0.12]), 0.1, 0.03);
  }
}

function forodwaithReindeerHerd(p) {
  driftPatch(p, 0, -0.5, 1.4, 14.8, 2.9, T.SNOW_S, 0.44, 0.02);
  for (let i = 0; i < 8; i++) {
    const tx = -12.6 + i * 3.1, ty = 1.6 + Math.sin(i * 0.6) * 0.4;
    line(p, 1, T.STONE, [[tx, ty], [tx + 1.4, ty - 0.1]], 0.14, 0.06, fx({ soft: true, a: 0.48 }));
  }
  drawCaribou(p, -10.8, 0.2, 0.88, { dir: 1, antler: true });
  drawCaribou(p, -6.2, 1.1, 0.94, { dir: 1, graze: true, coat: T.ASH, mane: T.WHITE });
  drawCaribou(p, -2.0, -0.4, 0.78, { dir: 1, antler: false });
  drawCaribou(p, 1.4, 1.4, 0.68, { dir: 1, calf: true });
  drawCaribou(p, 4.9, 0.1, 1.02, { dir: 1, antler: true, coat: T.ROCK_M });
  drawCaribou(p, 9.8, 0.9, 0.85, { dir: -1, graze: true });
  line(p, 5, T.WHITE, [[-11.6, 1.9], [-4.2, 1.5], [4.6, 1.8], [11.8, 1.4]], 0.24, 0.06, fx({ soft: true, a: 0.55 }));
}

/**
 * Packeiswall an der Eisbucht (Korrektur 2):
 * Komplett an Land bei (3179, 546), folgt diagonal (SW→NO) dem echten Küstenverlauf.
 * Zusammenhängender Wall in kühlem Weiß & Grau (kein Beige, keine Papierfetzen).
 */
function forodwaithIceShore(p) {
  // Schmaler kühler Schneesockel entlang der Diagonalen (von links-unten nach rechts-oben)
  const base = chaikin([
    [-11.2, 8.8], [-5.2, 2.2], [1.4, -3.8], [8.8, -8.4],
    [11.4, -6.2], [4.6, -1.2], [-1.8, 4.6], [-8.4, 10.4],
  ], 1);
  p.add(0, T.SNOW_S, base, fx({ soft: true, a: 0.72 }));
  p.add(1, T.WHITE, base.map(([x, y]) => [x - 0.55, y - 0.55]), fx({ soft: true, a: 0.88 }));

  // Zusammenhängender, flach gestaffelter Eiswall in reinem kühlem Weiß & Eisgrau (KEIN Braun!)
  const ridge = chaikin([
    [-10.2, 8.4], [-7.2, 4.2], [-3.8, 0.8], [0.2, -2.6], [4.4, -5.6], [9.8, -8.2],
    [10.8, -6.4], [5.8, -2.8], [1.6, 0.4], [-2.8, 3.8], [-7.8, 9.2],
  ], 1);
  p.add(2, T.SNOW_S, ridge);
  line(p, 2, T.STONE_L, ridge, 0.24, 0.14);
  const facets = [
    [[-9.8, 8.2], [-6.8, 4.0], [-4.2, 2.4], [-7.6, 7.2]],
    [[-6.4, 3.6], [-2.6, 0.2], [0.4, -0.6], [-3.8, 2.8]],
    [[-1.8, -0.8], [2.4, -4.2], [5.2, -4.2], [1.2, -0.6]],
    [[3.0, -4.6], [7.2, -7.2], [9.8, -7.6], [5.8, -4.4]],
  ];
  facets.forEach((f, i) => {
    p.add(3, i % 2 ? T.WHITE : T.SNOW, f);
    line(p, 4, T.STONE, [f[1], f[2]], 0.12, 0.05, fx({ soft: true, a: 0.58 }));
  });
  line(p, 4, T.WHITE, [[-9.6, 8.0], [-5.2, 2.4], [1.0, -3.2], [8.8, -7.6]], 0.26, 0.1);
}

// ---------------------------------------------------------------------------------------------- Schritt 2 — 5 Entdeckungen (3 korrigiert!)
/** Minhiriath: Kahlhieb (Korrektur 2) — viele kleine, niedrige Stümpfe in Gruppen, liegende Stämme & junger Aufwuchs. */
function minhiriathFelledForest(p) {
  driftPatch(p, 0, -0.4, 0.6, 14.5, 4.2, T.EARTH, 0.56);
  drawHeatherPatch(p, -7.8, 1.4, 4.2, 1.8, T.ROOF_RD);
  drawHeatherPatch(p, 7.2, 0.8, 4.0, 1.7, T.THATCH_D);

  // 11 kleine, niedrige, flache Stümpfe in unregelmäßigen Gruppen (KEINE Vulkankegel!)
  const stumps = [
    [-9.8, -0.4, 0.88, 0.72], [-7.6, -1.6, 1.05, 0.88], [-6.1, 0.4, 0.78, 0.62],
    [-3.4, 1.4, 0.96, 0.78], [-1.8, -1.2, 1.18, 0.96], [-0.2, 0.6, 0.82, 0.65],
    [1.8, -0.8, 0.92, 0.74], [3.8, 1.2, 1.08, 0.84], [5.6, -1.5, 0.8, 0.68],
    [8.2, 0.2, 0.98, 0.78], [10.2, 1.6, 0.72, 0.58],
  ];
  for (const [sx, sy, rw, h] of stumps) {
    shape(p, 2, T.BARK, [[sx - rw * 1.15, sy + 0.3], [sx - rw * 0.85, sy - h * 0.4], [sx - rw * 0.75, sy - h], [sx + rw * 0.75, sy - h], [sx + rw * 0.88, sy - h * 0.35], [sx + rw * 1.18, sy + 0.32]], 0.08);
    shape(p, 3, T.ASH, oval(sx, sy - h, rw * 0.78, rw * 0.34, 8), 0.07);
    p.add(4, T.STONE_L, oval(sx - 0.08, sy - h, rw * 0.44, rw * 0.18, 6));
  }

  // Drei liegende, verwitterte Stämme in verschiedenen Winkeln
  for (const [pts, w0, w1] of [
    [[[-5.4, 2.2], [-1.2, 1.4], [1.6, 2.1]], 0.68, 0.44],
    [[[2.8, -1.8], [6.4, -0.8], [8.8, -1.2]], 0.56, 0.36],
    [[[-10.4, 1.8], [-7.2, 2.6]], 0.52, 0.34],
  ]) {
    line(p, 3, T.BARK_D, pts, w0, w1);
    line(p, 4, T.ASH, pts.map(([x, y]) => [x, y - 0.14]), w0 * 0.42, w1 * 0.4);
  }

  // Junger Aufwuchs: schlanke grüne Schösslinge & Gras zwischen den Stümpfen
  for (const [tx, ty, hh] of [[-4.8, -1.4, 2.1], [0.8, 0.2, 2.5], [4.6, 0.4, 1.9], [7.4, -1.8, 2.3], [-8.8, 1.2, 1.7]]) {
    line(p, 4, T.BARK, [[tx, ty + 0.3], [tx + 0.18, ty - hh * 0.75]], 0.12, 0.05);
    p.add(5, T.LEAF_M, chaikin(blob(tx + 0.22, ty - hh * 0.85, 0.78, 0.58, 7, p.rng, 0.28), 1), fx({ soft: true, a: 0.88 }));
    p.add(6, T.LEAF_L, oval(tx + 0.05, ty - hh * 0.98, 0.38, 0.24, 5));
  }
  windTufts(p, 4, 0, 1.8, 8.5, 6, T.THATCH_D, 0.42, 0.85);
}

/** Enedwaith: Salzsumpf (Korrektur 2) — mehrere kleine unregelmäßige Wasserlachen mit Schilfrand & Salzkrusten. */
function enedwaithSaltMarsh(p) {
  driftPatch(p, 0, 0, 0.6, 14.5, 4.6, T.EARTH, 0.62);
  driftPatch(p, 0, -2.2, 0.1, 10.2, 3.2, T.MOSS, 0.48);
  driftPatch(p, 0, 3.0, 1.2, 9.6, 2.8, T.SAND_D, 0.44);

  // 5 kleine, unregelmäßige, weich in den Boden übergehende Wasserlachen (KEIN blauer Balken!)
  const pools = [
    [-8.6, 0.8, 3.4, 1.45, -0.18],
    [-2.8, -1.4, 2.9, 1.25, 0.22],
    [1.6, 1.6, 3.8, 1.5, -0.1],
    [7.4, -0.6, 3.1, 1.35, 0.15],
    [-4.8, 2.6, 2.2, 0.95, 0.08],
  ];
  for (const [px, py, rx, ry, tilt] of pools) {
    // Helle Salzkruste rund um die Lache
    p.add(1, T.STONE_L, chaikin(blob(px, py, rx * 1.28, ry * 1.32, 9, p.rng, 0.28, tilt), 1), fx({ soft: true, a: 0.72 }));
    p.add(2, T.WHITE, chaikin(blob(px - 0.15, py - 0.1, rx * 1.12, ry * 1.12, 8, p.rng, 0.26, tilt), 1), fx({ soft: true, a: 0.56 }));
    // Flache Wasserfläche
    p.add(3, T.WATER, chaikin(blob(px, py, rx * 0.94, ry * 0.9, 8, p.rng, 0.26, tilt), 1), fx({ soft: true, a: 0.88 }));
    line(p, 4, T.FOAM, [[px - rx * 0.45, py - ry * 0.1], [px + rx * 0.25, py + ry * 0.08]], 0.16, 0.06);
  }

  // Zarte Schilf- & Binsengruppen an den Uferrändern
  for (const [rx, ry, n] of [[-11.2, 0.6, 4], [-5.8, -0.4, 5], [-0.4, -1.2, 4], [4.4, 0.8, 5], [9.8, -0.8, 4], [-2.4, 2.8, 4], [5.2, 2.4, 4]]) {
    windTufts(p, 5, rx, ry, 1.4, n, T.PINE_D, 0.34, 1.45);
    windTufts(p, 5, rx + 0.35, ry + 0.1, 1.1, 2, T.THATCH_D, 0.4, 1.1);
  }
}

/** Minhiriath: verlassener Wildwechsel & alte Karrenrillen durch Heidekraut. */
function minhiriathTrail(p) {
  drawHeatherPatch(p, -6.2, 0.4, 4.4, 1.8, T.ROOF_RD);
  drawHeatherPatch(p, 5.8, -0.4, 4.2, 1.6, T.THATCH_D);
  const rut1 = chaikin([[-12.2, 1.6], [-5.2, 0.8], [1.8, -0.2], [8.8, -0.8], [12.4, -1.6]], 1);
  const rut2 = rut1.map(([x, y]) => [x, y + 1.35]);
  line(p, 1, T.EARTH, rut1, 0.95, 0.65, fx({ soft: true, a: 0.68 }));
  line(p, 1, T.EARTH, rut2, 0.9, 0.6, fx({ soft: true, a: 0.64 }));
  line(p, 2, T.BARK_D, rut1, 0.22, 0.12, fx({ soft: true, a: 0.55 }));
  line(p, 2, T.BARK_D, rut2, 0.2, 0.1, fx({ soft: true, a: 0.5 }));
  shape(p, 2, T.STONE_L, [[-2.6, -1.2], [-2.1, -2.5], [-1.3, -2.4], [-1.1, -1.1]], 0.09);
  for (let i = 0; i < 6; i++) {
    p.add(2, T.BARK_D, oval(-7.2 + i * 2.5, 1.4 - i * 0.42, 0.22, 0.13, 5), fx({ soft: true, a: 0.55 }));
  }
}

/** Braune Lande: Terrassen der alten Gärten (Korrektur 2) — 4 sanft geschwungene, versetzte Stufen mit Schatten & Mauerresten. */
function brownLandsTerraces(p) {
  driftPatch(p, 0, 0, 0.8, 15.2, 5.4, T.EARTH, 0.56);
  const steps = [
    [-4.6, -9.8, 7.2, -1.5, -0.2],
    [-1.7, -12.8, 9.8, -2.0, 0.3],
    [1.3, -10.8, 12.2, -1.8, -0.35],
    [4.2, -8.2, 10.2, -1.3, 0.25],
  ];
  for (const [yy, x0, x1, arch, tilt] of steps) {
    const mid = lerp(x0, x1, 0.48);
    const topEdge = chaikin([
      [x0, yy + 1.1],
      [lerp(x0, mid, 0.5), yy + arch * 0.65 + tilt],
      [mid, yy + arch],
      [lerp(mid, x1, 0.5), yy + arch * 0.55 - tilt],
      [x1, yy + 0.9],
    ], 1);
    const botEdge = topEdge.map(([x, y], i) => {
      const fade = i === 0 || i === topEdge.length - 1 ? 0.55 : 1.38;
      return [x, y + fade];
    });
    const shelf = topEdge.map(([x, y], i) => {
      const fade = i === 0 || i === topEdge.length - 1 ? 0.35 : 1.15;
      return [x, y - fade];
    });
    p.add(1, T.SAND, [...topEdge, ...shelf.slice().reverse()], fx({ soft: true, a: 0.68 }));
    p.add(2, T.BARK_D, [...topEdge, ...botEdge.slice().reverse()], fx({ soft: true, a: 0.68 }));
    line(p, 3, T.INK, topEdge, 0.2, 0.08);
    const segA = topEdge.slice(1, Math.max(3, Math.floor(topEdge.length * 0.46)));
    const segB = topEdge.slice(Math.max(4, Math.floor(topEdge.length * 0.6)), topEdge.length - 1);
    if (segA.length > 1) {
      line(p, 3, T.STONE_L, segA, 0.48, 0.28);
      line(p, 4, T.STONE, segA.map(([x, y]) => [x, y + 0.22]), 0.28, 0.16);
    }
    if (segB.length > 1) {
      line(p, 3, T.STONE_L, segB, 0.44, 0.24);
      line(p, 4, T.STONE, segB.map(([x, y]) => [x, y + 0.22]), 0.24, 0.14);
    }
  }
  line(p, 4, T.BARK_D, [[-6.8, -5.0], [-6.4, -7.1], [-5.2, -8.2]], 0.42, 0.12);
  line(p, 4, T.ASH, [[-6.5, -6.7], [-8.0, -7.7]], 0.2, 0.06);
  windTufts(p, 4, 3.6, -3.4, 3.4, 4, T.THATCH_D, 0.45, 0.85);
  windTufts(p, 4, -4.2, 2.2, 3.6, 4, T.BARK_D, 0.45, 0.8);
}

/** Braune Lande: ausgedörrter Rissboden mit dürren Disteln (HdR II, 9). */
function brownLandsCrackedEarth(p) {
  driftPatch(p, 0, 0, 0.8, 13.8, 3.8, T.EARTH, 0.6);
  driftPatch(p, 0, -2.2, 0.2, 7.2, 2.2, T.STONE_L, 0.45);
  // Verästeltes Trockenriss-Netz
  const cracks = [
    [[-11.8, 1.2], [-6.4, -0.2], [-1.2, 0.8], [4.6, -0.6], [11.2, 0.5]],
    [[-6.4, -0.2], [-4.8, -2.6], [-2.0, -3.2]],
    [[-1.2, 0.8], [0.4, 2.8], [3.8, 3.0]],
    [[4.6, -0.6], [6.8, -2.4], [9.8, -2.1]],
    [[-8.2, 0.5], [-9.4, 2.4]],
  ];
  for (const c of cracks) {
    line(p, 2, T.BARK_D, c, 0.34, 0.12);
    line(p, 3, T.INK, c, 0.14, 0.05);
    line(p, 3, T.STONE_L, c.map(([x, y]) => [x, y - 0.22]), 0.14, 0.05, fx({ soft: true, a: 0.65 }));
  }
  // Vereinzelte verdorrte Distelhalme im Wind
  windTufts(p, 3, -5.2, -1.2, 2.2, 4, T.BARK_D, 0.5, 1.05);
  windTufts(p, 3, 4.4, 1.6, 2.4, 4, T.THATCH_D, 0.48, 0.9);
}

// ---------------------------------------------------------------------------------------------- Probe-Dorf: Longbottom / Langgrund (bereits freigegeben)
function placeLongbottom(p) {
  driftPatch(p, 0, 0.0, 1.5, 14.2, 3.5, T.EARTH, 0.52, 0.02);
  driftPatch(p, 0, -9.2, 0.8, 6.2, 2.8, T.GRASS, 0.46, -0.04);
  tufts(p, 0, 1.7, 13.8, 2.2, T.LEAF_D);

  p.group();
  const hillL = chaikin([[-15.2, 1.8], [-14.2, -3.4], [-10.8, -5.8], [-6.6, -5.2], [-3.8, -2.4], [-2.8, 1.6]], 1);
  shape(p, 0, T.HILL_M, hillL, 0.13);
  p.add(1, T.GRASS, chaikin([[-14.2, -2.2], [-10.8, -5.6], [-6.6, -5.0], [-4.8, -2.0], [-9.6, -1.2]], 1));
  p.add(2, T.HILL_D, chaikin([[-7.4, -4.8], [-4.4, -2.0], [-3.2, 1.6], [-6.8, 1.7]], 1));
  shape(p, 2, T.STONE_L, chaikin([[-12.8, 1.55], [-12.4, -1.4], [-9.6, -2.2], [-6.6, -1.3], [-6.2, 1.55]], 1), 0.1);
  shape(p, 3, T.BARK_D, oval(-9.5, 0.4, 1.18, 1.24, 12), 0.09);
  p.add(4, T.DOOR, oval(-9.5, 0.4, 0.98, 1.04, 12));
  line(p, 5, T.BARK_D, [[-9.85, -0.5], [-9.85, 1.3]], 0.07, 0.06);
  line(p, 5, T.BARK_D, [[-9.15, -0.5], [-9.15, 1.3]], 0.07, 0.06);
  p.add(5, T.GOLD, oval(-8.86, 0.44, 0.13, 0.13, 6));
  for (const wx of [-11.55, -7.45]) {
    shape(p, 3, T.BARK_D, oval(wx, 0.2, 0.56, 0.56, 9), 0.08);
    p.add(4, T.WINDOW, oval(wx, 0.2, 0.4, 0.4, 9));
  }
  shape(p, 3, T.ROOF_RD, rect(-10.1, -6.9, -9.15, -5.0), 0.1);
  line(p, 4, T.SMOKE, [[-9.62, -7.0], [-9.0, -8.3], [-8.0, -9.1]], 0.48, 0.95, fx({ soft: true, a: 0.44 }));

  p.group();
  shape(p, 1, T.STONE, rect(-3.0, 0.2, 5.6, 1.55), 0.12);
  shape(p, 2, T.BARK_D, rect(-2.8, -4.6, 5.4, 0.25), 0.13);
  p.add(3, T.BARK, rect(-2.7, -4.5, 1.8, 0.2));
  for (let i = 0; i < 3; i++) {
    const yy = -3.7 + i * 1.1;
    line(p, 4, T.INK, [[-2.4, yy], [5.0, yy]], 0.12, 0.1);
  }
  for (const bx of [-1.7, -0.5, 3.0, 4.1]) {
    p.add(4, T.GOLD_D, [[bx - 0.34, -3.55], [bx + 0.34, -3.55], [bx + 0.2, -1.2], [bx - 0.2, -1.2]]);
  }
  shape(p, 4, T.INK, rect(0.65, -2.55, 2.2, 0.28), 0.09);
  line(p, 5, T.BARK_L, [[0.7, -2.5], [0.7, 0.26]], 0.11, 0.1);
  line(p, 5, T.BARK_L, [[2.15, -2.5], [2.15, 0.26]], 0.11, 0.1);
  const roof = [[-3.85, -4.1], [-2.55, -7.2], [1.3, -8.3], [5.15, -7.2], [6.45, -4.1]];
  shape(p, 4, T.THATCH, roof, 0.15);
  p.add(5, T.THATCH_D, [[1.3, -8.25], [5.15, -7.2], [6.35, -4.15], [1.2, -4.15]]);
  for (let i = 0; i < 5; i++) {
    const rx = -2.6 + i * 1.85;
    line(p, 5, T.EARTH, [[rx, -4.25], [rx + (i < 2 ? 0.55 : -0.45), -7.1]], 0.1, 0.05);
  }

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
    id: "landschaft-forodwaith-gletscherspalte", x: 3620, y: 540, stage: 2, scale: 0.88, up: 5.5, down: 6.5, half: 20.5, clear: true, flat: true,
    name_de: "Gletscherspalte in Forodwaith", name_en: "Ice Crevasse in Forodwaith",
    text_de: "In der endlosen Frostöde des Nordens reißt eine lange, gezackte Spalte den gefrorenen Boden auf. Feine Nebenrisse laufen ins helle Eis.",
    text_en: "Across the endless frozen waste of the North, a long jagged fissure splits the frozen ground, branching with fine cracks into the pale ice.",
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
    id: "landschaft-forodwaith-eiswall-kueste", x: 3179, y: 546, stage: 3, scale: 0.78, up: 10.5, down: 12.0, half: 13.0, clear: true, flat: true,
    name_de: "Packeiswall an der Eisbucht", name_en: "Pack-ice Ridge on the Ice-bay",
    text_de: "An der gefrorenen Ostküste der Eisbucht von Forochel schiebt der Sturm flache Eisschollen und gebleichtes Treibholz zu einem niedrigen, breiten Wall zusammen.",
    text_en: "Along the frozen eastern shore of the Ice-bay of Forochel, winter gales thrust flat ice slabs and bleached driftwood into a low, wide ridge.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii (belegt: vereiste Küste der Eisbucht von Forochel; genaue Stelle frei gewählt)",
    draw: forodwaithIceShore,
  },
  {
    id: "landschaft-minhiriath-kahlhieb", x: 3060, y: 1420, stage: 2, scale: 0.84, up: 6.5, down: 6.5, half: 18.5, clear: true,
    name_de: "Alter Kahlhieb in Minhiriath", name_en: "Old Felling in Minhiriath",
    text_de: "Zwischen Heidekraut liegen alte Stämme und viele kleine Stümpfe neben jungem Aufwuchs. Die gewaltigen Wälder zwischen Brandywine und Grauflut fielen vor Jahrtausenden unter den Äxten der Númenórer.",
    text_en: "Fallen logs and clusters of low stumps lie amid heather and young saplings. The vast forests between Brandywine and Greyflood fell millennia ago to Númenórean axes.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Die Geschichte von Galadriel und Celeborn (belegt: Entwaldung Minhiriaths; genaue Stelle frei gewählt)",
    draw: minhiriathFelledForest,
  },
  {
    id: "landschaft-enedwaith-salzsumpf", x: 3235, y: 1555, stage: 3, scale: 0.84, up: 6.0, down: 7.5, half: 18.0, clear: true, flat: true,
    name_de: "Salzsumpf in Enedwaith", name_en: "Salt Marsh in Enedwaith",
    text_de: "Kleine, flache Wasserlachen mit weißen Salzkrusten und Schilfrändern durchziehen das windoffene Tiefland von Enedwaith.",
    text_en: "Small shallow pools rimmed with pale salt crusts and reeds scatter across the windswept lowlands of Enedwaith.",
    canon: "buch", source: "Nachrichten aus Mittelerde (belegt: Flussniederungen und Küstenmarschen Enedwaiths; genaue Stelle frei gewählt)",
    draw: enedwaithSaltMarsh,
  },
  {
    id: "landschaft-minhiriath-wildwechsel", x: 3320, y: 1410, stage: 4, scale: 0.78, up: 4.5, down: 4.5, half: 14.5, clear: true, flat: true,
    name_de: "Wildwechsel und Karrenspur", name_en: "Game Trail and Cart Ruts",
    text_de: "Verwaschene Radspuren kreuzen einen alten Wildwechsel im Heidekraut. Seit die Gehöfte Minhiriaths verlassen wurden, ziehen hier nur noch Tiere vorbei.",
    text_en: "Faded wheel ruts cross an old game trail through low heather. Since the homesteads of Minhiriath were abandoned, only wild beasts pass this way.",
    canon: "frei", source: "Frei ergänzt (passend zum entvölkerten Minhiriath in HdR Anhang A, I.iii)",
    draw: minhiriathTrail,
  },
  {
    id: "landschaft-braune-lande-terrassen", x: 4165, y: 1465, stage: 2, scale: 0.88, up: 9.0, down: 7.5, half: 19.0, clear: true,
    name_de: "Verwehte Terrassen", name_en: "Drifted Terraces",
    text_de: "Niedrige, zerbrochene Erdstufen und zwei verdorrte Baumstümpfe zeugen von Gärten, die einst östlich des Anduin grünten, ehe die Entfrauen verschwanden.",
    text_en: "Low, broken earthen steps and two withered stumps remain of gardens that once flourished east of the Anduin before the Entwives vanished.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 4 (belegt: verlorene Gärten der Entfrauen in den Braunen Landen; konkrete Form frei ergänzt)",
    draw: brownLandsTerraces,
  },
  {
    id: "landschaft-braune-lande-rissboden", x: 4345, y: 1485, stage: 3, scale: 0.8, up: 5.5, down: 6.0, half: 17.5, clear: true, flat: true,
    name_de: "Ausgedörrter Rissboden", name_en: "Parched Cracked Earth",
    text_de: "Soweit das Auge reicht, klafft verdorrter, aufgebrochener Boden unter dem Wind. Nur einzelne dürre Disteln klammern sich an die kargen Risse.",
    text_en: "As far as the eye can see, withered ground splits beneath the dry wind. Only a few dead thistles cling to the barren cracks.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 9 (belegt: verbrannte, leblose Braune Lande; genaue Stelle frei gewählt)",
    draw: brownLandsCrackedEarth,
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
    id: "landschaft-forodwaith-schneewehen", stage: 2, every: 46, scale: 0.92, up: 3.0, down: 2.5, half: 7.8, flat: true, variants: 6,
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
    id: "landschaft-minhiriath-heide", stage: 3, every: 32, scale: 0.96, up: 4.8, down: 4.2, half: 8.6, flat: true, variants: 6,
    shapes: [[3120, 1390, 110, 75], [3310, 1480, 100, 80], [3190, 1560, 110, 65]],
    draw: minhiriathHeather,
  },
  {
    id: "landschaft-minhiriath-hecken", stage: 3, every: 36, scale: 0.98, up: 5.5, down: 2.5, half: 7.8, variants: 6,
    shapes: [[3120, 1390, 110, 75], [3310, 1480, 100, 80], [3190, 1560, 110, 65]],
    draw: minhiriathHedges,
  },
  {
    id: "landschaft-braune-lande-rinnen", stage: 3, every: 28, scale: 0.78, up: 2.5, down: 2.2, half: 5.5, flat: true, variants: 6,
    shapes: [[4230, 1480, 130, 75]],
    draw: brownLandsGullies,
  },
  {
    id: "landschaft-ostebene-steppengras", stage: 3, every: 22, scale: 0.74, up: 3.6, down: 1.6, half: 4.8, variants: 6,
    shapes: [[4600, 1220, 145, 160]],
    draw: eastPlainSteppeGrass,
  },
  {
    id: "landschaft-rhun-kraniche", stage: 3, every: 52, scale: 0.82, up: 5.2, down: 1.6, half: 4.8, variants: 5,
    shapes: [[5560, 1880, 210, 190]],
    draw: rhunCranes,
  },
  {
    id: "landschaft-harad-termitenhuegel", stage: 3, every: 42, scale: 0.8, up: 6.2, down: 1.6, half: 4.8, variants: 6,
    shapes: [[4620, 3620, 210, 180], [4960, 3960, 190, 170]],
    draw: haradTermiteMounds,
  },
];

export const REDRAW = {};

export const PLACES = {
  Longbottom: { draw: placeLongbottom, scale: 0.62, up: 12, down: 6 },
};

export const SMALL = {};
