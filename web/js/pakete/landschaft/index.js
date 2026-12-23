/**
 * Paket „Landschaft“. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/landschaft/.
 * Probe (3 Motive):
 *  - Streu-Element: landschaft-harad-schirmbaeume (6 verschiedene Schirmakazien-Varianten)
 *  - Entdeckung im fernen Süden: landschaft-harad-oasenquelle (reine Natur-Oase ohne Bauten)
 *  - Dorf im Auenland: Longbottom (Tabakscheune / Trockendarre & niedrige Smials)
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, rubble, shape, tufts, MAT } from "../../hires_kit.js";
import { drawAcacia, drawDatePalm, driftPatch, windTufts } from "./nature.js";

// ---------------------------------------------------------------------------------------------- Probe 1: Streu-Element (Schirmbäume Harad)
/** 6 wirklich verschiedene Schirmakazien-Varianten (West→Ost-Windneigung). */
function haradAcacias(p, v) {
  const kind = (v ?? Math.floor(p.rng() * 6)) % 6;
  if (kind === 0) {
    // Breite, klassische Schirmakazie im Wind
    drawAcacia(p, -0.4, 0.4, 0.92, { lean: 0.34, h: 7.4, w: 6.8 });
  } else if (kind === 1) {
    // Ungleiches Baum-Paar (alt und jung)
    drawAcacia(p, -2.6, 0.5, 0.84, { lean: 0.28, h: 7.2, w: 5.0 });
    drawAcacia(p, 2.8, 0.9, 0.58, { lean: 0.42, h: 5.6, w: 4.4 });
  } else if (kind === 2) {
    // Niedrige, windgepeitschte Dornakazie mit freiliegenden Wurzeln & Stein
    driftPatch(p, 0, 0.5, 0.6, 4.4, 0.75, T.SAND_D, 0.48);
    rubble(p, -2.0, 0.8, 1.3, 3, MAT.sand ?? MAT.stone);
    drawAcacia(p, -0.2, 0.4, 0.68, {
      lean: 0.58, h: 4.6, w: 5.4, bend: 0.75,
      plates: [[-0.2, -3.5, 3.3, 0.72], [3.2, -3.9, 3.0, 0.78]],
    });
  } else if (kind === 3) {
    // Alter halb abgestorbener Baumstumpf mit lebendem Seitenarm
    drawAcacia(p, 0.3, 0.5, 0.86, {
      lean: 0.2, h: 6.8, w: 4.8, dead: true,
      plates: [[2.4, -5.8, 3.4, 0.88], [0.2, -6.5, 2.1, 0.7]],
    });
  } else if (kind === 4) {
    // Junge schräge Akazie auf niedriger Sandrippe mit Savannengras
    const dune = chaikin([[-6.0, 1.2], [-2.5, -0.4], [1.4, -0.2], [5.8, 1.1]], 1);
    p.add(0, T.SAND_D, dune, fx({ soft: true, a: 0.68 }));
    windTufts(p, 1, -2.4, 0.4, 2.2, 4, T.THATCH, 0.45, 0.95);
    drawAcacia(p, 0.2, -0.1, 0.74, { lean: 0.44, h: 6.1, w: 4.5, bend: -0.35 });
  } else {
    // Kräftige dreikronige Schatten-Akazie
    drawAcacia(p, -0.6, 0.5, 0.96, {
      lean: 0.26, h: 7.0, w: 7.2,
      plates: [
        [-4.2, -5.9, 2.9, 0.86],
        [0.4, -6.8, 4.1, 1.0],
        [4.8, -5.6, 2.6, 0.78],
      ],
    });
    windTufts(p, 0, 2.6, 0.9, 2.5, 3, T.LEAF_D, 0.35, 0.8);
  }
}

// ---------------------------------------------------------------------------------------------- Probe 2: Entdeckung (Ferner Süden, reine Natur)
/** Felsenquelle in Harad: Sandsteinrippe, klares Becken, Dattelpalmen, Schilf, Akazie & Tierspuren. Keine Bauten! */
function haradOasisSpring(p) {
  const foot = fx({ foot: { y: 3.4, len: 2.2 } });

  // Warme Sandfahnen rund um die Senke (löst sich weich in die Wüste auf)
  driftPatch(p, 0, 0.4, 2.0, 14.5, 4.2, T.SAND_D, 0.58, 0.03);
  driftPatch(p, 0, -4.5, 0.4, 8.8, 2.8, T.SAND, 0.52, -0.05);
  driftPatch(p, 0, 2.2, 1.4, 7.6, 2.6, T.MOSS, 0.42, 0.02);

  // Geschichtete Sandstein-Felsrippe links im Hintergrund (mit Quellspalt)
  const ridge = [
    [-14.2, 1.8], [-12.6, -2.4], [-10.4, -6.8], [-7.4, -9.2],
    [-4.2, -8.4], [-1.8, -5.2], [0.4, -1.6], [1.6, 1.6],
  ];
  line(p, 0, T.INK, ridge, 0.16, 0.08);
  p.add(1, T.SAND_D, ridge, foot);
  p.add(2, T.SAND, [[-12.6, -2.4], [-10.4, -6.8], [-7.4, -9.2], [-6.8, -3.4], [-11.4, 0.2]]);
  p.add(2, T.ROCK_M, [[-7.4, -9.2], [-4.2, -8.4], [-3.8, -3.0], [-6.8, -3.4]]);
  p.add(2, T.ROCK_D, [[-4.2, -8.4], [-1.8, -5.2], [0.4, -1.6], [-2.8, 0.8], [-3.8, -3.0]]);
  p.add(2, T.EARTH, [[-13.8, 1.6], [-11.4, 0.2], [-6.8, -3.4], [-2.8, 0.8], [-4.4, 2.0]], foot);
  // Quarz- und Verwitterungsrisse
  line(p, 3, T.INK, [[-9.6, -6.2], [-8.8, -3.4], [-9.2, -0.4]], 0.1, 0.04);
  line(p, 3, T.INK, [[-5.6, -7.2], [-5.2, -3.8], [-4.6, -1.2]], 0.1, 0.04);
  // Quellrinne aus dem Fels
  line(p, 3, T.WATER_L, [[-4.4, -2.2], [-3.8, -0.4], [-2.9, 1.1]], 0.42, 0.72, fx({ soft: true, a: 0.84 }));
  line(p, 4, T.FOAM, [[-4.3, -1.9], [-3.7, -0.2], [-2.8, 1.2]], 0.18, 0.34, fx({ soft: true, a: 0.78 }));

  // Natürliches Quellbecken (unregelmäßig geschwungen, kein runder Teich!)
  const pool = chaikin([
    [-6.8, 2.4], [-4.8, 0.8], [-1.4, 0.4], [2.4, 0.9], [5.8, 1.8],
    [6.6, 3.0], [4.2, 4.1], [0.2, 4.3], [-4.4, 3.7],
  ], 1);
  p.add(1, T.EARTH, pool.map(([x, y]) => [lerp(0.2, x, 1.1), lerp(2.4, y, 1.16)]), fx({ soft: true, a: 0.72 }));
  p.add(2, T.WATER, pool, fx({ soft: true, a: 0.92 }));
  p.add(3, T.ROOF_BD, chaikin([[-5.4, 1.9], [-3.2, 1.0], [-0.4, 0.9], [2.6, 1.4], [1.4, 2.6], [-3.4, 2.9]], 1), fx({ soft: true, a: 0.48 }));
  line(p, 4, T.WATER_L, [[-3.6, 2.2], [-0.4, 1.8], [3.6, 2.4]], 0.4, 0.16, fx({ soft: true, a: 0.72 }));
  line(p, 5, T.FOAM, [[-2.6, 1.2], [-1.0, 1.1], [0.4, 1.5]], 0.16, 0.06);
  // Schilf und feuchtes Gras am Quellrand
  windTufts(p, 5, -6.2, 2.2, 1.4, 4, T.PINE_D, 0.25, 1.65);
  windTufts(p, 5, 5.4, 2.5, 1.7, 5, T.LEAF_D, 0.3, 1.45);
  windTufts(p, 5, -1.8, 4.1, 2.4, 4, T.LEAF_M, 0.28, 1.0);
  rubble(p, -5.8, 1.6, 2.0, 4, MAT.stone);

  // Gruppe aus drei ungleichen Dattelpalmen (West→Ost leicht geneigt)
  p.group();
  drawDatePalm(p, -2.6, 0.6, 12.2, 0.18, 0.92);
  drawDatePalm(p, 1.4, 0.9, 10.6, 0.26, 0.82);
  drawDatePalm(p, -5.6, 0.4, 8.8, 0.12, 0.74);

  // Knorrige Akazie am trockenen Ostufer
  p.group();
  drawAcacia(p, 8.6, 2.1, 0.82, { lean: 0.34, h: 6.4, w: 5.8 });

  // Stille Tierspuren, die vom Wasser in den heißen Sand rechts hinausführen
  for (let i = 0; i < 6; i++) {
    const sx = 6.6 + i * 1.5, sy = 3.7 + Math.sin(i * 0.7) * 0.5 + (i % 2) * 0.25;
    p.add(1, T.BARK_D, oval(sx, sy, 0.36, 0.22, 6), fx({ soft: true, a: 0.6 }));
  }
  windTufts(p, 1, 11.4, 3.2, 2.6, 4, T.THATCH_D, 0.46, 0.9);
}

// ---------------------------------------------------------------------------------------------- Probe 3: Dorf im Auenland (Longbottom / Langgrund)
/**
 * Langgrund (Longbottom): Das große Kennzeichen ist die luftige Tabakscheune (Trockendarre) mit
 * hängenden Pfeifenkraut-Bündeln unter tiefem Strohdach — flankiert von zwei flachen Hobbit-Smials.
 * Kein zweites Beet unter dem Dorf, da eriador-pfeifenkraut-langgrund direkt südwestlich liegt.
 */
function placeLongbottom(p) {
  // Ausgetretener Lehmhof & sanfte Wiesenbüschel (keine Sockelscheibe)
  driftPatch(p, 0, 0.2, 1.4, 13.5, 3.4, T.EARTH, 0.56, 0.02);
  driftPatch(p, 0, -9.2, 0.8, 5.4, 2.4, T.GRASS, 0.48, -0.05);
  tufts(p, 0, 1.6, 13.2, 2.2, T.LEAF_D);

  // Links: niedriges Hobbit-Smial tief im grasbewachsenen Hang
  p.group();
  const hillL = chaikin([[-14.2, 1.6], [-13.2, -2.0], [-10.4, -3.6], [-6.8, -3.4], [-4.2, -1.6], [-3.4, 1.5]], 1);
  shape(p, 0, T.HILL_M, hillL, 0.12);
  p.add(1, T.GRASS, chaikin([[-13.2, -1.2], [-10.4, -3.5], [-6.8, -3.3], [-4.8, -1.5], [-8.8, -0.8]], 1));
  p.add(2, T.HILL_D, chaikin([[-7.4, -3.2], [-4.6, -1.5], [-3.6, 1.4], [-6.4, 1.5]], 1));
  // Kleine runde Fassade (deutlich kleiner als der Hügel)
  shape(p, 2, T.STONE_L, oval(-9.2, 0.4, 2.1, 1.35, 10), 0.11);
  shape(p, 3, T.DOOR, oval(-9.2, 0.65, 0.72, 0.78, 10), 0.1);
  p.add(4, T.WINDOW, oval(-10.55, 0.45, 0.34, 0.34, 8));
  p.add(4, T.WINDOW, oval(-7.85, 0.45, 0.34, 0.34, 8));
  // Kleiner gemauerter Schornstein & feiner Rauchfaden
  shape(p, 3, T.ROOF_RD, rect(-9.8, -4.6, -8.9, -2.8), 0.1);
  line(p, 4, T.SMOKE, [[-9.35, -4.7], [-8.8, -6.2], [-7.9, -7.2], [-6.8, -7.7]], 0.55, 1.15, fx({ soft: true, a: 0.5 }));

  // Mitte-rechts: rustikale Tabakscheune / Trockendarre (Kennzeichen von Langgrund!)
  p.group();
  // Steinsockel & dunkle Balkenwände mit Lüftungslamellen
  shape(p, 1, T.STONE, rect(-3.8, 0.2, 7.2, 1.55), 0.12);
  shape(p, 2, T.BARK_D, rect(-3.5, -5.6, 6.9, 0.25), 0.14);
  p.add(3, T.BARK, rect(-3.4, -5.5, 2.2, 0.18));
  // Waagerechte Lüftungsschlitze & hängende Pfeifenkraut-Bündel im Halbschatten
  for (let i = 0; i < 4; i++) {
    const yy = -4.5 + i * 1.15;
    line(p, 4, T.INK, [[-3.1, yy], [6.5, yy]], 0.13, 0.11);
  }
  for (const bx of [-2.2, -0.9, 0.4, 3.6, 4.9, 6.0]) {
    p.add(4, T.GOLD_D, [[bx - 0.38, -4.3], [bx + 0.38, -4.3], [bx + 0.22, -1.7], [bx - 0.24, -1.7]]);
    line(p, 5, T.BARK_D, [[bx, -4.3], [bx, -2.0]], 0.08, 0.05);
  }
  // Offene Scheunentür (Holzbohlen, leicht schattig)
  shape(p, 4, T.INK, rect(1.3, -2.7, 3.0, 0.28), 0.1);
  line(p, 5, T.BARK_L, [[1.35, -2.65], [1.35, 0.25]], 0.12, 0.1);
  line(p, 5, T.BARK_L, [[2.95, -2.65], [2.95, 0.25]], 0.12, 0.1);
  // Steiles, verwittertes Strohdach mit kleiner First-Gaube zum Trocknen
  const roof = chaikin([[-4.6, -5.2], [-2.8, -8.8], [1.7, -9.9], [6.4, -8.7], [8.0, -5.2]], 1);
  shape(p, 4, T.THATCH, roof, 0.15);
  p.add(5, T.THATCH_D, [[1.7, -9.8], [6.4, -8.7], [7.9, -5.3], [1.5, -5.3]]);
  for (let i = 0; i < 6; i++) {
    const rx = -3.4 + i * 1.9;
    line(p, 5, T.EARTH, [[rx, -5.4], [rx + (i < 3 ? 0.6 : -0.5), -8.6]], 0.11, 0.05);
  }
  // Lüftungs-Firstdach
  shape(p, 6, T.BARK_D, rect(0.4, -10.5, 3.0, -9.6), 0.1);
  shape(p, 7, T.THATCH_D, [[0.0, -10.5], [1.7, -11.4], [3.4, -10.5]], 0.11);

  // Rechts: zweites kleines Hobbit-Hügelhaus & Holzzaun
  p.group();
  const hillR = chaikin([[7.8, 1.8], [8.8, -1.6], [11.6, -2.8], [14.2, -1.4], [14.8, 1.8]], 1);
  shape(p, 0, T.HILL_D, hillR, 0.11);
  p.add(1, T.HILL_M, chaikin([[8.8, -1.5], [11.4, -2.7], [12.4, -0.6], [9.2, 0.6]], 1));
  shape(p, 2, T.STONE_L, oval(11.3, 0.65, 1.65, 1.05, 9), 0.1);
  shape(p, 3, T.BARK, oval(11.3, 0.85, 0.56, 0.62, 8), 0.09);
  p.add(4, T.WINDOW, oval(12.3, 0.68, 0.25, 0.25, 7));

  // Kleines Holzfass & Karrenstange neben der Scheune
  shape(p, 5, T.BARK_L, oval(-2.5, 1.25, 0.7, 0.82, 9), 0.1);
  line(p, 6, T.INK, [[-3.15, 1.0], [-1.85, 1.0]], 0.09, 0.08);
  line(p, 6, T.INK, [[-3.15, 1.5], [-1.85, 1.5]], 0.09, 0.08);
  // Schlichter Holzzaun links und rechts
  for (const fx0 of [-6.0, -4.6, 8.2, 9.4]) {
    line(p, 3, T.BARK_D, [[fx0, 1.9], [fx0 + 0.06, 0.5]], 0.18, 0.14);
  }
  line(p, 3, T.BARK_L, [[-6.2, 1.05], [-4.3, 1.0]], 0.14, 0.12);
  line(p, 3, T.BARK_L, [[8.0, 1.15], [9.6, 1.08]], 0.14, 0.12);
}

// ---------------------------------------------------------------------------------------------- Exporte
export const DETAILS = [
  {
    id: "landschaft-harad-oasenquelle", x: 4360, y: 3140, stage: 1, scale: 0.92, up: 15, down: 6.5, half: 17.5, clear: true,
    name_de: "Felsenquelle in Harad", name_en: "Rock Spring in Harad",
    text_de: "Zwischen rissigem Sandstein tritt klares Wasser hervor und nährt Dattelpalmen, Schilf und eine schief gewachsene Akazie. Im weichen Sand verlieren sich Spuren wilder Tiere in der Hitze.",
    text_en: "Clear water rises from cracked sandstone, nourishing date palms, reeds, and a wind-bent acacia. Tracks of wild beasts fade away into the warm shifting sand.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 3–4 (Oasen und Öden von Harad; genaue Lage und Form frei gewählt)",
    draw: haradOasisSpring,
  },
];

export const SCATTER = [
  {
    id: "landschaft-harad-schirmbaeume", stage: 2, every: 38, scale: 0.85, up: 9, down: 2, half: 7.5, variants: 6,
    shapes: [[4420, 3160, 260, 210], [4880, 3420, 220, 190]],
    draw: haradAcacias,
  },
];

export const REDRAW = {};

export const PLACES = {
  Longbottom: { draw: placeLongbottom, scale: 0.62, up: 12, down: 6 },
};

export const SMALL = {};
