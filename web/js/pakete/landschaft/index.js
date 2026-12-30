/**
 * Paket „Landschaft“. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/landschaft/.
 * Stand: Probe + Schritt 1–2 (4 Korrekturen, Eiswall entfernt) + Schritt 3 (5 neue Entdeckungen).
 * Ausschließlich TONE (T.*) und p.rng().
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, offset, oval, rect, rubble, shape, tufts, MAT } from "../../hires_kit.js";
import { foliage } from "../../hires_fine.js";
import {
  drawAcacia, drawBirch, drawBrambleHedge, drawCaribou, drawCrane, drawDatePalm,
  drawDryGully, drawHeatherPatch, drawLichenRock, drawSteppeGrass,
  drawSteppeHorse, drawTermiteMound, driftPatch, taper, windTufts,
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
  const tones = [T.MORD_M, T.ASH, T.EARTH, T.ROCK_M, T.MOSS, T.ROCK_L];
  const t = tones[kind];
  if (kind === 0) {
    drawHeatherPatch(p, 0, 0, 5.8, 2.8, t);
  } else if (kind === 1) {
    drawHeatherPatch(p, -2.6, 0.2, 4.0, 2.0, t);
    drawHeatherPatch(p, 2.6, -0.3, 3.6, 1.9, T.MOSS);
  } else if (kind === 2) {
    drawHeatherPatch(p, -0.5, 0.1, 4.8, 2.4, t);
    line(p, 3, T.BARK_L, [[2.2, 0.45], [2.9, -0.95], [3.9, -0.65]], 0.18, 0.06);
  } else if (kind === 3) {
    driftPatch(p, 0, 0, 0.15, 6.0, 2.1, T.MOSS, 0.36);
    windTufts(p, 2, 0, 0.2, 4.8, 7, T.LEAF_D, 0.48, 1.15);
    drawHeatherPatch(p, -0.6, -0.1, 3.8, 1.9, t);
  } else if (kind === 4) {
    drawHeatherPatch(p, -1.2, 0.1, 4.8, 2.3, t);
    rubble(p, 3.2, 0.4, 1.6, 3, MAT.grey);
  } else {
    drawHeatherPatch(p, -2.9, 0.25, 3.4, 1.7, T.MORD_M);
    drawHeatherPatch(p, 0.4, -0.25, 3.7, 1.85, T.ASH);
    drawHeatherPatch(p, 3.4, 0.3, 2.8, 1.5, T.MOSS);
  }
}

function minhiriathHedges(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  if (kind === 0) {
    drawBrambleHedge(p, 0, 0, 9.6, 1.05);
  } else if (kind === 1) {
    drawBrambleHedge(p, -1.0, 0.15, 7.6, 1.0);
    rubble(p, 4.2, 0.4, 1.3, 3, MAT.grey);
  } else if (kind === 2) {
    drawBrambleHedge(p, -2.6, 0.2, 5.4, 0.94);
    drawBrambleHedge(p, 2.8, -0.15, 5.2, 0.96);
  } else if (kind === 3) {
    drawBrambleHedge(p, 0.2, 0.1, 8.2, 1.02);
    line(p, 2, T.BARK_L, [[-1.1, 0.35], [-0.45, -2.6], [1.2, -3.9]], 0.26, 0.08);
    p.group(); foliage(p, 0, [[0.3, -3.4, 1.1, 0.7], [1.9, -3.7, 1.2, 0.75], [1.1, -4.4, 1.2, 0.8]], [T.LEAF_M, T.LEAF_D, T.LEAF_L, T.BARK_D], p.rng);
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
 * Forodwaith: Basaltfindling (Review-Korrektur):
 * Keine Lineal-Unterkante! Versinkt unregelmäßig im Schnee, Schneewehe an der Windseite (West/links),
 * Bodenschatten rechts, Schneekappe folgt exakt der Felskante.
 */
function forodwaithBasalt(p) {
  // Bodenschatten nach rechts (Ost) und weiche Schneemulde
  driftPatch(p, 0, 3.4, 2.0, 12.6, 2.8, T.SHADOW, 0.36, 0.04);
  driftPatch(p, 0, -1.2, 1.8, 13.8, 3.0, T.SNOW_S, 0.54, -0.02);

  // Großer gespaltener Hauptblock (unregelmäßig in den Schnee versinkender Fuß!)
  const main = [
    [-8.0, 1.8], [-7.2, -3.2], [-4.2, -8.8], [-0.5, -10.5], [2.4, -7.8], [3.6, -2.0],
    [4.4, 2.1], [1.6, 2.6], [-2.2, 1.9], [-5.8, 2.5],
  ];
  shape(p, 1, T.ROCK_D, main, 0.14);
  p.add(2, T.STONE, [[-7.2, -3.2], [-4.2, -8.8], [-0.5, -10.5], [-0.9, -2.8], [-6.6, 1.0]]);
  p.add(2, T.TOWER_D, [[-0.5, -10.5], [2.4, -7.8], [3.6, -2.0], [4.3, 2.0], [-0.9, -2.8]]);
  line(p, 3, T.INK, [[-2.4, -9.2], [-1.7, -4.4], [-2.0, 1.4]], 0.16, 0.07);
  // Schneekappe folgt exakt der oberen linken Felskante (kein aufgelegter ovaler Fleck!)
  p.add(3, T.SNOW, [
    [-7.15, -3.25], [-4.15, -8.85], [-0.5, -10.52], [1.65, -8.45],
    [0.6, -7.9], [-0.55, -9.3], [-3.5, -7.5], [-6.15, -2.8],
  ]);

  // Kleinerer abgesprengter Nebenblock rechts (ebenfalls unregelmäßiger Fuß)
  const side = [[5.2, 2.2], [5.8, -2.8], [8.2, -4.9], [10.3, -2.4], [10.8, 1.7], [8.4, 2.5]];
  shape(p, 1, T.ROCK_D, side, 0.12);
  p.add(2, T.STONE, [[5.8, -2.8], [8.2, -4.9], [7.8, -0.4], [5.4, 1.6]]);
  p.add(2, T.TOWER_D, [[8.2, -4.9], [10.3, -2.4], [10.7, 1.7], [7.8, -0.4]]);
  p.add(3, T.SNOW, [[5.8, -2.82], [8.2, -4.9], [9.4, -3.45], [8.0, -3.65], [6.4, -2.1]]);
  rubble(p, 3.8, 2.1, 2.0, 3, MAT.dark);

  // Schneewehe auf der Windseite (West/links) schwappt weich über den Felsfuß!
  const drift = chaikin([
    [-12.2, 2.2], [-8.4, 0.2], [-3.8, 0.8], [1.2, 1.8], [5.4, 1.4],
    [11.4, 1.8], [9.2, 3.1], [2.4, 3.4], [-4.8, 3.0], [-10.8, 3.1],
  ], 1);
  p.add(4, T.SNOW_S, drift, fx({ soft: true, a: 0.72 }));
  p.add(5, T.SNOW, chaikin([[-11.6, 2.0], [-8.2, 0.05], [-3.6, 0.75], [-1.2, 1.9], [-6.8, 2.6]], 1), fx({ soft: true, a: 0.86 }));
}

// ---------------------------------------------------------------------------------------------- Schritt 2 — 5 Entdeckungen (Kahlhieb & Terrassen korrigiert!)
/** Minhiriath: Kahlhieb (Korrektur 3) — graubraunes altes Holz, schmale Schnittflächen (keine Pilze!), grüner/moosiger Boden. */
function minhiriathFelledForest(p) {
  driftPatch(p, 0, -0.4, 0.6, 14.5, 4.2, T.MOSS, 0.44);
  driftPatch(p, 0, 0.8, 1.0, 11.2, 2.8, T.EARTH, 0.42);

  // 10 kleine, niedrige, graubraune Stümpfe (KEIN Rot, KEINE weiße Pilzkappe!)
  const stumps = [
    [-9.8, -0.4, 0.88, 0.68], [-7.6, -1.6, 1.05, 0.82], [-6.1, 0.4, 0.78, 0.58],
    [-3.4, 1.4, 0.96, 0.74], [-1.8, -1.2, 1.15, 0.9], [-0.2, 0.6, 0.82, 0.62],
    [1.8, -0.8, 0.92, 0.7], [3.8, 1.2, 1.06, 0.78], [5.6, -1.5, 0.8, 0.64],
    [8.2, 0.2, 0.96, 0.74],
  ];
  for (const [sx, sy, rw, h] of stumps) {
    shape(p, 2, T.BARK_D, [[sx - rw * 1.15, sy + 0.3], [sx - rw * 0.82, sy - h * 0.45], [sx - rw * 0.74, sy - h], [sx + rw * 0.74, sy - h], [sx + rw * 0.88, sy - h * 0.35], [sx + rw * 1.16, sy + 0.32]], 0.08);
    p.add(3, T.ASH, [[sx - rw * 0.74, sy - h], [sx + 0.1, sy - h], [sx + 0.15, sy + 0.25], [sx - rw * 0.88, sy + 0.25]]);
    p.add(3, T.EARTH, oval(sx, sy - h, rw * 0.72, rw * 0.18, 8));
  }

  for (const [pts, w0, w1] of [
    [[[-5.4, 2.2], [-1.2, 1.4], [1.6, 2.1]], 0.64, 0.4],
    [[[2.8, -1.8], [6.4, -0.8], [8.8, -1.2]], 0.54, 0.34],
    [[[-10.4, 1.8], [-7.2, 2.6]], 0.5, 0.32],
  ]) {
    line(p, 3, T.BARK_D, pts, w0, w1);
    line(p, 4, T.ASH, pts.map(([x, y]) => [x, y - 0.12]), w0 * 0.38, w1 * 0.36);
  }

  for (const [tx, ty, hh] of [[-4.8, -1.4, 2.1], [0.8, 0.2, 2.5], [4.6, 0.4, 1.9], [7.4, -1.8, 2.3], [-8.8, 1.2, 1.7]]) {
    line(p, 4, T.BARK_D, [[tx, ty + 0.3], [tx + 0.18, ty - hh * 0.75]], 0.12, 0.05);
    p.add(5, T.LEAF_M, chaikin(blob(tx + 0.22, ty - hh * 0.85, 0.78, 0.58, 7, p.rng, 0.28), 1), fx({ soft: true, a: 0.86 }));
    p.add(6, T.LEAF_L, oval(tx + 0.05, ty - hh * 0.98, 0.38, 0.24, 5));
  }
  windTufts(p, 4, 0, 1.8, 8.5, 6, T.LEAF_D, 0.42, 0.85);
}

/** Enedwaith: Salzsumpf (Korrektur 2) — mehrere kleine unregelmäßige Wasserlachen mit Schilfrand & Salzkrusten. */
function enedwaithSaltMarsh(p) {
  driftPatch(p, 0, 0, 0.6, 14.5, 4.6, T.MOSS, 0.4);
  driftPatch(p, 0, -2.2, 0.1, 10.2, 3.2, T.MOSS, 0.48);
  driftPatch(p, 0, 3.0, 1.2, 9.6, 2.8, T.THATCH_D, 0.2);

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
    p.add(1, T.STONE_L, chaikin(blob(px, py, rx * 1.28, ry * 1.32, 9, p.rng, 0.28, tilt), 1), fx({ soft: true, a: 0.42 }));
    p.add(2, T.WHITE, chaikin(blob(px - 0.15, py - 0.1, rx * 1.12, ry * 1.12, 8, p.rng, 0.26, tilt), 1), fx({ soft: true, a: 0.3 }));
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
  drawHeatherPatch(p, -6.2, 0.4, 4.4, 1.8, T.MORD_M);
  drawHeatherPatch(p, 5.8, -0.4, 4.2, 1.6, T.ASH);
  const rut1 = chaikin([[-12.2, 1.6], [-5.2, 0.8], [1.8, -0.2], [8.8, -0.8], [12.4, -1.6]], 1);
  const rut2 = rut1.map(([x, y]) => [x, y + 1.35]);
  p.add(1, T.EARTH, taper(rut1, 0.95), fx({ a: 0.45 }));
  p.add(1, T.EARTH, taper(rut2, 0.9), fx({ a: 0.42 }));
  p.add(2, T.BARK_D, taper(rut1, 0.22), fx({ a: 0.5 }));
  p.add(2, T.BARK_D, taper(rut2, 0.2), fx({ a: 0.46 }));
  shape(p, 2, T.STONE_L, [[-2.6, -1.2], [-2.1, -2.5], [-1.3, -2.4], [-1.1, -1.1]], 0.09);
  for (let i = 0; i < 6; i++) {
    p.add(2, T.BARK_D, oval(-7.2 + i * 2.5, 1.4 - i * 0.42, 0.22, 0.13, 5), fx({ soft: true, a: 0.55 }));
  }
}

// Hang der Terrassen: Umriss von links nach rechts, oben eine unregelmäßige Kuppe
const TERRACE_SLOPE = chaikin([
  [-19, 6.2], [-15.6, 3.4], [-12.8, -0.8], [-9.4, -4.2], [-5.4, -5.6], [-0.8, -6.6],
  [4.6, -5.9], [8.6, -3.4], [12.8, 0.2], [15.4, 3.2], [19, 5.8],
], 2, false);

/** Schnittpunkt des Hangs mit der Höhe y, links (dir = 1) oder rechts (dir = -1). */
function slopeX(y, dir) {
  const pts = dir > 0 ? TERRACE_SLOPE : [...TERRACE_SLOPE].reverse();
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (y0 >= y && y1 < y) return lerp(x0, x1, (y0 - y) / (y0 - y1));
  }
  return 0;
}

const SLOPE_FOOT = fx({ foot: { y: 6.6, len: 5.2 } });
const STEP_LIT = fx({ a: 0.6 }), STEP_DARK = fx({ a: 0.42 }), SLOPE_SHADE = fx({ a: 0.5, foot: { y: 6.2, len: 5 } });

/**
 * Braune Lande: Terrassen der alten Gärten. Der Hang ist ein Körper mit Licht- und Schattenseite, die Stufen
 * laufen um ihn herum und enden an seinem Umriss. Von den Trockenmauern stehen nur noch kurze Stücke.
 */
function brownLandsTerraces(p) {
  const body = [...TERRACE_SLOPE, [12, 7], [-12, 7.2]];
  p.add(0, T.INK, offset(body, 0.1), SLOPE_FOOT);
  p.add(1, T.EARTH, body, SLOPE_FOOT);
  // Schattenseite rechts, die Grenze springt an jeder Stufe
  p.add(2, T.ROCK_D, [
    ...TERRACE_SLOPE.filter(([x]) => x > 2.4), [12, 7], [6.4, 6.8], [7.6, 3.6], [5.2, 2.6], [6.2, -0.4], [3.6, -1.6], [4.2, -4.4],
  ], SLOPE_SHADE);

  // Stufen: Höhe am Rand, Durchhang in der Mitte, Höhe der Böschung, erhaltene Mauerstücke [von, bis]
  const steps = [
    [-3.9, 1.0, 0.75, [[0.14, 0.34], [0.52, 0.6]]],
    [-1.2, 1.6, 1.0, [[0.08, 0.2], [0.3, 0.52], [0.78, 0.86]]],
    [1.6, 2.1, 1.1, [[0.2, 0.27], [0.42, 0.66]]],
  ];
  for (const [y, sag, h, walls] of steps) {
    const x0 = slopeX(y, 1), x1 = slopeX(y, -1);
    const at = (t) => [lerp(x0, x1, t), y + sag * (1 - (2 * t - 1) ** 2) + Math.sin(t * 17 + y) * 0.13];
    const n = 18, edge = Array.from({ length: n + 1 }, (_, i) => at(i / n));
    const swell = (i) => Math.sin((i / n) * Math.PI) ** 0.6;
    p.add(3, T.SAND_D, [...edge, ...edge.map(([x, yy], i) => [x, yy - 0.95 * swell(i)]).reverse()], STEP_LIT);
    p.add(3, T.BARK_D, [...edge, ...edge.map(([x, yy], i) => [x, yy + h * swell(i)]).reverse()], STEP_DARK);
    for (const [a, b] of walls) {
      const count = Math.max(2, Math.round(((b - a) * (x1 - x0)) / 0.8));
      for (let i = 0; i <= count; i++) {
        const [x, yy] = at(lerp(a, b, i / count));
        const r = 0.36 + p.rng() * 0.14, end = i === 0 || i === count;
        shape(p, 4, i % 3 === 1 ? T.ROCK_D : T.STONE, blob(x, yy + (end ? 0.55 : 0.3), r, r * 0.74, 6, p.rng, 0.18), 0.1);
        if (!end && p.rng() < 0.55) shape(p, 6, T.STONE, blob(x + 0.3, yy - 0.18, r * 0.8, r * 0.6, 6, p.rng, 0.18), 0.1);
      }
      // Herabgefallene Steine unter dem Mauerende
      const [fx0, fy0] = at(b);
      shape(p, 4, T.ROCK_D, blob(fx0 + 0.7, fy0 + h + 0.25, 0.26, 0.2, 5, p.rng, 0.2), 0.08);
    }
  }

  // Letzte Strünke der Pflanzreihen, ungleich verteilt
  p.group();
  for (const [x, y, s, l] of [[-7.2, -3.5, 1.0, 0.3], [-1.4, -3.3, 0.72, -0.2], [-9.0, 0.0, 0.85, 0.1], [5.4, 0.1, 1.05, 0.35], [-2.8, 3.4, 0.8, -0.3]]) {
    line(p, 0, T.BARK_D, [[x, y], [x + l * 0.4, y - 0.8 * s], [x + l, y - 1.7 * s]], 0.36 * s, 0.14 * s);
    line(p, 0, T.BARK_D, [[x + l * 0.4, y - 0.8 * s], [x + l * 0.4 - 0.6 * s, y - 1.5 * s], [x + l * 0.4 - 0.75 * s, y - 2.1 * s]], 0.16 * s, 0.05);
    line(p, 0, T.BARK_D, [[x + l * 0.8, y - 1.4 * s], [x + l + 0.65 * s, y - 2.0 * s]], 0.13 * s, 0.05);
  }
  windTufts(p, 1, -13.4, 4.6, 2.0, 3, T.THATCH_D, 0.45, 0.78);
  windTufts(p, 1, 11.8, 4.2, 1.8, 3, T.THATCH_D, 0.45, 0.72);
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
    line(p, 3, T.STONE_L, c.map(([x, y]) => [x, y - 0.24]), 0.12, 0.05, fx({ a: 0.55 }));
  }
  // Vereinzelte verdorrte Distelhalme im Wind
  windTufts(p, 3, -5.2, -1.2, 2.2, 4, T.BARK_D, 0.5, 1.05);
  windTufts(p, 3, 4.4, 1.6, 2.4, 4, T.THATCH_D, 0.48, 0.9);
}

// ---------------------------------------------------------------------------------------------- Schritt 3 — 4 weitere neue Entdeckungen (insgesamt 5 mit Basaltfindling!)
/** Ebene östlich des Düsterwalds: kleine Gruppe wilder Steppenpferde im Windgras. */
function eastPlainWildHorses(p) {
  driftPatch(p, 0, 0, 0.8, 12.6, 2.6, T.THATCH_D, 0.34);
  drawSteppeGrass(p, -8.4, 1.4, 4.6, 2.0, 0.82);
  drawSteppeGrass(p, 7.6, 0.8, 4.8, 2.2, 0.84);
  drawSteppeHorse(p, -7.2, 0.4, 0.94, { dir: 1, coat: T.THATCH_D });
  drawSteppeHorse(p, -2.4, 1.2, 0.86, { dir: 1, graze: true, coat: T.EARTH });
  drawSteppeHorse(p, 2.2, 0.1, 1.0, { dir: 1, coat: T.BARK });
  drawSteppeHorse(p, 6.8, 1.3, 0.84, { dir: -1, graze: true, coat: T.SAND_D });
}

/**
 * Ebene östlich des Düsterwalds: Birkensenke (Review-Korrektur):
 * Unregelmäßiges Ufer, gedämpftes Wasser, Schilf auf einer Seite, mehrstämmige luftige Birken
 * teils HINTER und teils VOR dem Weiher.
 */
function eastPlainBirchHollow(p) {
  driftPatch(p, 0, -0.5, 1.2, 14.2, 4.2, T.MOSS, 0.46);
  driftPatch(p, 0, 1.6, 2.2, 10.6, 2.8, T.EARTH, 0.4);

  // Hintere Birkenreihe (mehrstämmig, verschiedene Höhen & Neigung)
  drawBirch(p, -7.4, 0.6, 9.2, 0.96, { lean: 0.14, multi: 2 });
  drawBirch(p, -2.2, 0.1, 10.4, 1.0, { lean: -0.08, multi: 3 });
  drawBirch(p, 3.2, 0.5, 8.2, 0.9, { lean: 0.18, multi: 2 });

  // Unregelmäßiger, gedämpfter Weiher (keine glatte blaue Scheibe!)
  const pool = chaikin([
    [-6.6, 2.1], [-4.2, 0.9], [-0.4, 1.2], [3.2, 0.7], [6.4, 1.9],
    [4.6, 3.2], [0.8, 3.5], [-3.8, 3.1],
  ], 1);
  p.add(1, T.EARTH, pool.map(([x, y]) => [lerp(0, x, 1.14), lerp(2.1, y, 1.2)]), fx({ soft: true, a: 0.6 }));
  p.add(2, T.ROOF_BD, pool, fx({ soft: true, a: 0.68 }));
  p.add(3, T.WATER, pool.map(([x, y]) => [lerp(0.2, x, 0.86), lerp(2.1, y, 0.84)]), fx({ soft: true, a: 0.55 }));
  line(p, 4, T.STONE_L, [[-4.0, 1.9], [-0.4, 2.05], [3.2, 1.8]], 0.22, 0.06, fx({ soft: true, a: 0.55 }));

  // Schilf nur an der linken/westlichen Uferseite
  windTufts(p, 5, -6.0, 2.2, 1.8, 5, T.PINE_D, 0.34, 1.55);
  windTufts(p, 5, -4.4, 2.9, 1.4, 4, T.THATCH_D, 0.38, 1.2);

  // Vordere Birken (overlapping vor dem Weiher!)
  p.group();
  drawBirch(p, 6.2, 2.6, 7.6, 0.88, { lean: 0.22, multi: 2 });
  drawBirch(p, -8.2, 3.0, 6.8, 0.84, { lean: 0.1, multi: 0 });
}

/**
 * Ein Zeugenberg: Umriss `ring`, Bodenhöhe `y`, gebrochene Felskante `ridge` von oben nach unten als Grenze
 * zwischen Licht und Schatten. Unten löst sich alles in den Boden auf, auch die Tuschelinie.
 */
function rockTower(p, ring, y, ridge, bands) {
  p.group();
  const foot = fx({ foot: { y, len: 2.6 } }), shade = fx({ a: 0.34, foot: { y, len: 2.6 } });
  p.add(0, T.INK, offset(ring, 0.085), foot);
  p.add(1, T.SAND, ring, foot);
  const [tx, ty] = ridge[0];
  const right = ring.slice(ring.findIndex(([x, yy]) => x === tx && yy === ty));
  p.add(2, T.SAND_D, [...right, ...ridge.slice().reverse()], foot);
  // Dunklere Schattenseite, daneben ein schmaler Streifen Halbschatten entlang der Kante
  p.add(3, T.BARK_D, [...right, ...ridge.map(([x, yy], i) => [x + 0.55 + (i % 2) * 0.5, yy]).reverse()], shade);
  for (const b of bands) line(p, 4, T.BARK_D, b, 0.13, 0.05, fx({ a: 0.7 }));
}

/** Rhûn: drei Zeugenberge aus Sandstein auf verschiedenen Höhen, dazwischen Schutt vom selben Stein. */
function rhunRockTowers(p) {
  const ground = fx({ feather: 1.6, a: 0.42 });
  p.add(0, T.SAND_D, chaikin(blob(0.4, 2.1, 15.4, 2.3, 11, p.rng, 0.16), 2), ground);

  // Hinten rechts: halb eingestürzter Block mit Abbruchkante
  rockTower(p, [
    [3.6, 0.9], [4.3, -1.9], [5.0, -3.4], [5.3, -5.6], [6.6, -6.5], [7.5, -5.4], [8.5, -5.1], [9.0, -3.3], [10.3, -2.2], [10.7, -0.6], [11.9, 0.9],
  ], 1.0, [[6.6, -6.5], [6.9, -4.6], [6.1, -3.2], [7.2, -1.6], [6.6, 0.9]],
  [[[5.2, -3.7], [6.2, -3.3], [8.8, -3.5]], [[4.6, -1.5], [6.9, -1.2], [10.2, -1.6]]]);

  // Links: breiter Tafelberg
  rockTower(p, [
    [-14.6, 2.1], [-13.4, -0.4], [-12.9, -2.6], [-12.1, -3.4], [-11.7, -5.9], [-10.6, -6.9], [-8.2, -6.7], [-6.4, -7.3], [-5.3, -6.5], [-5.0, -4.2], [-4.2, -3.1], [-3.9, -0.8], [-2.7, 2.1],
  ], 2.2, [[-8.2, -6.7], [-7.4, -4.9], [-8.4, -3.7], [-7.2, -1.9], [-7.9, 0.2], [-7.0, 2.1]],
  [[[-11.9, -4.6], [-8.0, -4.3], [-5.0, -4.7]], [[-13.0, -2.2], [-10.2, -1.7], [-7.4, -1.9]], [[-7.2, -2.0], [-4.1, -2.3]]]);

  // Vorn: hoher, schiefer Turm, die harte Deckschicht kragt nach rechts aus
  rockTower(p, [
    [-3.6, 3.5], [-2.7, 1.0], [-2.5, -1.8], [-1.7, -2.6], [-1.9, -5.4], [-1.2, -6.2], [-1.5, -9.4], [-2.2, -10.0], [-1.9, -12.1], [0.2, -12.9], [2.4, -12.4], [4.1, -12.7], [4.4, -11.2], [3.0, -10.3], [2.2, -8.6], [2.5, -6.0], [3.0, -5.0], [2.7, -2.4], [3.6, -1.2], [3.8, 1.2], [5.2, 3.5],
  ], 3.6, [[0.2, -12.9], [0.8, -11.6], [0.1, -10.2], [0.9, -8.2], [0.2, -6.0], [1.1, -4.2], [0.4, -1.6], [1.3, 0.6], [0.8, 3.5]],
  [[[-2.1, -10.4], [0.4, -10.1], [3.1, -10.4]], [[-1.8, -5.8], [0.4, -5.5], [2.6, -5.9]], [[-2.4, -2.1], [0.6, -1.6], [2.8, -2.0]]]);

  // Abgebrochene Blöcke und Schutt im Ton des Felsens
  p.group();
  shape(p, 0, T.SAND, [[8.0, 2.7], [8.5, 1.3], [9.9, 1.0], [10.9, 1.9], [10.6, 2.8]], 0.11);
  p.add(2, T.SAND_D, [[9.5, 2.75], [9.3, 1.7], [9.9, 1.0], [10.9, 1.9], [10.6, 2.8]]);
  rubble(p, 6.0, 2.0, 2.6, 5, MAT.sand);
  rubble(p, -5.6, 3.0, 2.4, 4, MAT.sand);
  rubble(p, -12.4, 2.6, 1.8, 3, MAT.sand);
  windTufts(p, 0, 12.6, 2.2, 1.4, 2, T.THATCH_D, 0.45, 0.75);
}

const SALT_RIM = fx({ feather: 0.9, a: 0.75 }), SALT_CRUST = fx({ feather: 0.7, a: 0.85 }), SALT_CRACK = fx({ a: 0.5 }), SALT_PLATE = fx({ a: 0.4 });

/** Khand: Salzsenke mit klarem, gebuchtetem Rand. Die Kruste ist über die ganze Fläche in ungleiche Platten gerissen. */
function khandSaltSteppe(p) {
  const pan = chaikin([
    [-15.4, 0.9], [-12.6, -1.9], [-8.2, -1.7], [-4.4, -3.5], [1.2, -3.0],
    [5.6, -3.9], [10.6, -2.1], [15.4, 0.1], [13.0, 2.7], [8.4, 2.6],
    [3.6, 4.3], [-1.8, 3.4], [-7.0, 4.2], [-12.4, 2.8],
  ], 2);
  p.add(0, T.SAND_D, pan.map(([x, y]) => [x * 1.05, y * 1.13 + 0.05]), SALT_RIM);
  p.add(1, T.STONE_L, pan, SALT_CRUST);

  // Schollen wachsen um ungleich gestreute Kerne, die Risse liegen auf ihren Grenzen
  const inside = (x, y) => {
    let odd = false;
    for (let i = 0, j = pan.length - 1; i < pan.length; j = i++) {
      const [ax, ay] = pan[i], [bx, by] = pan[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) odd = !odd;
    }
    return odd;
  };
  const FLAT = 1.7; // Die Fläche liegt schräg im Blick: senkrecht gestaucht
  const seeds = [];
  for (let r = -1; r < 7; r++) {
    for (let c = -1; c < 13; c++) {
      if (p.rng() < 0.16) continue; // fehlende Kerne geben große Platten
      seeds.push([-15.2 + (c + (r % 2 ? 0.5 : 0)) * 2.6 + (p.rng() - 0.5) * 1.9, (-3.9 + r * 1.42 + (p.rng() - 0.5) * 0.95) * FLAT]);
    }
  }
  seeds.forEach(([sx, sy], n) => {
    let cell = [[sx - 5, sy - 5, -1], [sx + 5, sy - 5, -1], [sx + 5, sy + 5, -1], [sx - 5, sy + 5, -1]]; // x, y, Nachbar der folgenden Kante
    seeds.forEach(([ox, oy], m) => {
      if (m === n || Math.hypot(ox - sx, oy - sy) > 10) return;
      const side = ([x, y]) => (x - (sx + ox) / 2) * (ox - sx) + (y - (sy + oy) / 2) * (oy - sy);
      const next = [];
      cell.forEach((a, i) => {
        const b = cell[(i + 1) % cell.length], da = side(a), db = side(b), t = da / (da - db);
        if (da <= 0) next.push(a);
        if (da <= 0 !== db <= 0) next.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), da <= 0 ? m : a[2]]);
      });
      cell = next;
    });
    const ring = cell.map(([x, y]) => [x, y / FLAT]);
    if (ring.length > 2 && ring.every(([x, y]) => inside(x, y)) && p.rng() < 0.4) p.add(2, p.rng() < 0.6 ? T.SNOW_S : T.STONE, ring, SALT_PLATE);
    cell.forEach(([, , m], i) => {
      if (m <= n) return; // jede Grenze nur einmal
      const a = ring[i], b = ring[(i + 1) % ring.length];
      if (!inside(...a) && !inside(...b)) return;
      let [q, w] = inside(...a) ? [a, b] : [b, a];
      if (!inside(...w)) { // am Rand der Pfanne auslaufen
        let t = 1;
        while (t > 0 && !inside(lerp(q[0], w[0], t), lerp(q[1], w[1], t))) t -= 0.08;
        w = [lerp(q[0], w[0], t), lerp(q[1], w[1], t)];
      }
      const mid = [(q[0] + w[0]) / 2 + (p.rng() - 0.5) * 0.3, (q[1] + w[1]) / 2 + (p.rng() - 0.5) * 0.18];
      line(p, 3, T.BARK_D, [q, mid, w], 0.1 + p.rng() * 0.06, 0.06, SALT_CRACK);
    });
  });
  // Karges Dorngestrüpp am Rand
  for (const [bx, by] of [[-14.0, 2.4], [12.6, -1.9], [-6.2, -2.9], [6.8, 3.6]]) {
    line(p, 4, T.BARK_D, [[bx, by + 0.3], [bx - 0.6, by - 1.0]], 0.13, 0.04);
    line(p, 4, T.BARK_D, [[bx, by + 0.3], [bx + 0.75, by - 0.85]], 0.12, 0.04);
    windTufts(p, 4, bx, by + 0.2, 1.2, 3, T.THATCH_D, 0.42, 0.8);
  }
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
    id: "landschaft-forodwaith-basaltfindling", x: 4920, y: 520, stage: 2, scale: 0.86, up: 11.5, down: 6.0, half: 18.5, clear: true,
    name_de: "Gesprengter Basaltfindling", name_en: "Split Basalt Boulder",
    text_de: "Ein dunkler, vom ewigen Frost gespaltener Basaltblock ragt einsam aus den weißen Weiten von Forodwaith und bietet spärlichen Schutz vor dem Nordsturm.",
    text_en: "A dark basalt monolith split by endless frost rises alone from the pale wastes of Forodwaith, offering scant shelter from the northern gale.",
    canon: "frei", source: "Frei ergänzt (belegt: eisige Nordöde Forodwaith in HdR Anhang A, I.iii; erfunden: dieser Findling)",
    draw: forodwaithBasalt,
  },
  {
    id: "landschaft-minhiriath-kahlhieb", x: 3051, y: 1420, stage: 2, scale: 0.84, up: 6.5, down: 6.5, half: 18.5, clear: true,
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
    id: "landschaft-braune-lande-terrassen", x: 4165, y: 1465, stage: 2, scale: 0.9, up: 10.5, down: 8, half: 19.5, clear: true,
    name_de: "Verwehte Terrassen", name_en: "Drifted Terraces",
    text_de: "Niedrige, zerbrochene Erdstufen und ein paar verdorrte Strünke zeugen von Gärten, die einst östlich des Anduin grünten, ehe die Entfrauen verschwanden.",
    text_en: "Low, broken earthen steps and a few withered stumps remain of gardens that once flourished east of the Anduin before the Entwives vanished.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 4 (belegt: verlorene Gärten der Entfrauen in den Braunen Landen; konkrete Form frei ergänzt)",
    draw: brownLandsTerraces,
  },
  {
    id: "landschaft-braune-lande-rissboden", x: 4339, y: 1485, stage: 3, scale: 0.8, up: 5.5, down: 6.0, half: 17.5, clear: true, flat: true,
    name_de: "Ausgedörrter Rissboden", name_en: "Parched Cracked Earth",
    text_de: "Soweit das Auge reicht, klafft verdorrter, aufgebrochener Boden unter dem Wind. Nur einzelne dürre Disteln klammern sich an die kargen Risse.",
    text_en: "As far as the eye can see, withered ground splits beneath the dry wind. Only a few dead thistles cling to the barren cracks.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 9 (belegt: verbrannte, leblose Braune Lande; genaue Stelle frei gewählt)",
    draw: brownLandsCrackedEarth,
  },
  {
    id: "landschaft-ostebene-wildpferde", x: 4440, y: 1360, stage: 2, scale: 0.84, up: 5.5, down: 4.5, half: 14.0, clear: true,
    name_de: "Wildpferde der Ostebene", name_en: "Wild Horses of the East Plain",
    text_de: "Eine kleine Herde gedrungener Steppenpferde grast im wehenden Grasland östlich des Düsterwalds und hält Abstand zu jedem Weg.",
    text_en: "A small band of sturdy steppe horses grazes across the windswept plains east of Mirkwood, keeping clear of every road.",
    canon: "frei", source: "Frei ergänzt (weite Ebenen östlich des Düsterwalds)",
    draw: eastPlainWildHorses,
  },
  {
    id: "landschaft-ostebene-birkensenke", x: 4488, y: 1160, stage: 3, scale: 0.84, up: 13.5, down: 6.0, half: 16.5, clear: true,
    name_de: "Birkensenke in der Lichtung", name_en: "Birch Hollow in the Clearing",
    text_de: "In einer kleinen Lichtung am Rand der nördlichen Wälder sammelt eine Senke Regenwasser zwischen Schilf und mehrstämmigen Birken.",
    text_en: "In a small clearing near the northern woods, a shallow hollow gathers rainwater amid reeds and slender multi-stemmed birches.",
    canon: "frei", source: "Frei ergänzt (Landschaftsdetail östlich des Düsterwalds)",
    draw: eastPlainBirchHollow,
  },
  {
    id: "landschaft-rhun-felstuerme", x: 5660, y: 1830, stage: 1, scale: 0.9, up: 15.5, down: 4.5, half: 17.5, clear: true,
    name_de: "Sandsteintürme in Rhûn", name_en: "Sandstone Pillars of Rhûn",
    text_de: "Vom Wind geschliffene Zeugenberge ragen einsam über die baumlose Steppe von Rhûn. Ihre dunklen Schattenseiten zeigen den Lauf der Sonne über die Weite.",
    text_en: "Wind-carved sandstone pillars rise solitary above the treeless steppe of Rhûn, casting sharp shadows across the open land.",
    canon: "frei", source: "Frei ergänzt (Oststeppe Rhûns, ohne Bauten)",
    draw: rhunRockTowers,
  },
  {
    id: "landschaft-khand-salzsteppe", x: 5180, y: 2240, stage: 2, scale: 0.88, up: 5.5, down: 6.5, half: 19.5, clear: true, flat: true,
    name_de: "Salzsenke in Khand", name_en: "Salt Basin in Khand",
    text_de: "Eine aufgebrochene Salzpfanne glitzert stumpf zwischen kargen Dornsträuchern in den weiten Ebenen von Khand.",
    text_en: "A cracked salt pan glimmers dully among sparse thorn scrub across the open plains of Khand.",
    canon: "frei", source: "Frei ergänzt (erfundene Salzsenke in Khand; in Anhang A nicht näher beschrieben)",
    draw: khandSaltSteppe,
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
