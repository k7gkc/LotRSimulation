/**
 * Bree als echter 3D-Körper (solid_bree.js): Leitstück für das Breeland.
 * Exportiert wiederverwendbare Bauteile für Stadel, Schlucht und Archet:
 *   breeHouse, breeHedge, breeGate, woodpile, shed
 * Nutzt hobbitHole aus solid_auenland.js (keine zweite Hobbithöhle!).
 * Maße in Daten-Pixeln um site.at [3205.2, 1052.8] (Kreuzung Große Oststraße / Grünweg).
 */

import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { TAU, dice, frameAt, house, opening, soften, walkLine, lengthOf } from "./solid_parts.js";
import { hobbitHole, orchardTree } from "./solid_auenland.js";

/** Umriss-Wobble für den Breeberg (weich und unregelmäßig). */
function hillWobble(a) {
  return 1
    + 0.07 * Math.cos(a * 2 + 0.4)
    + 0.05 * Math.sin(a * 3 - 0.8)
    + 0.03 * Math.cos(a * 5 + 1.1);
}

/** Höhe des Breebergs (im Nordosten der Kreuzung, Westhang für das Dorf). */
function hillHeight(x, y) {
  const dx = (x - 2.05) / 2.95, dy = (y + 1.25) / 2.85;
  const r = Math.hypot(dx, dy) / hillWobble(Math.atan2(dy, dx));
  if (r >= 1.06) return 0;
  const t = r / 1.06;
  return 1.76 * (1 - t * t) ** 1.65;
}

/** Baut den Breeberg mit versetzten Ringen (keine Strahlen von der Mitte nach außen). */
function buildBreeHill(b, plain) {
  const cx = 2.05, cy = -1.25, rx = 2.95, ry = 2.85;
  const n = plain ? 20 : 32;
  const radii = plain ? [1.04, 0.80, 0.54, 0.28] : [1.04, 0.89, 0.74, 0.58, 0.42, 0.26, 0.12];
  const first = b.data.length;
  const rings = radii.map((rn, k) => {
    const shift = (k % 2) * (Math.PI / n);
    return Array.from({ length: n }, (_, i) => {
      const a = shift + (i / n) * TAU;
      const w = hillWobble(a);
      const x = cx + Math.cos(a) * rx * rn * w;
      const y = cy + Math.sin(a) * ry * rn * w;
      const z = k === 0 ? -0.16 : hillHeight(x, y) - (rn > 0.92 ? 0.04 : 0);
      return [x, y, z];
    });
  });
  b.loft(rings, { stuff: STUFF.GREEN, edge: EDGE.NONE }).cap(rings.at(-1), STUFF.GREEN, EDGE.NONE);
  const eps = 0.20;
  soften(b, first, (x, y) => [
    -(hillHeight(x + eps, y) - hillHeight(x - eps, y)) / (2 * eps),
    -(hillHeight(x, y + eps) - hillHeight(x, y - eps)) / (2 * eps),
  ], STUFF.GREEN);
}

/** Dichte Breeland-Hecke mit kleinem Graben davor (wiederverwendbar für Stadel, Schlucht, Archet). */
export function breeHedge(b, line, { high = 0.38, thick = 0.26, ditch = true, zFn = () => 0, plain = false } = {}) {
  const total = lengthOf(line);
  const n = Math.max(2, Math.round(total / (plain ? 0.65 : 0.40)));
  for (let i = 0; i < n; i++) {
    const [ax, ay, dx, dy] = walkLine(line, (i / n) * total);
    const [bx, by] = walkLine(line, ((i + 1) / n) * total);
    const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
    const len = Math.hypot(bx - ax, by - ay);
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    const z0 = zFn(mx, my);
    // Dichte grüne Hecke
    b.box([mx, my, z0 - 0.14], ang, len * 1.08, thick, high + 0.14, { stuff: STUFF.GREEN, edge: EDGE.NONE });
    // Dunkler Graben außen neben der Hecke (nur in der genauen Fassung)
    if (ditch && !plain) {
      const ox = -dy * (thick * 0.85), oy = dx * (thick * 0.85);
      b.box([mx + ox, my + oy, z0 - 0.08], ang, len * 1.04, 0.20, 0.09, { stuff: STUFF.DARK, edge: EDGE.NONE });
    }
  }
  return b;
}

/** Schlichtes Holztor mit kleinem Torhaus über einer Straße (wiederverwendbar für Breeland-Orte). */
export function breeGate(b, [x, y, z = 0], angle, { gap = 0.72, plain = false } = {}) {
  const at = frameAt([x, y, z], angle);
  const side = gap * 0.5 + 0.16;
  // Zwei niedrige Torpfeiler / kleine Wachhäuschen neben der Straße (Straße bleibt völlig frei!)
  for (const sgn of [-1, 1]) {
    const [px, py] = at(sgn * side, 0, 0);
    b.box([px, py, z - 0.14], angle, 0.28, 0.34, 0.18, { stuff: STUFF.STONE, edge: EDGE.NONE });
    b.box([px, py, z + 0.02], angle, 0.26, 0.32, 0.52, {
      stuff: STUFF.ROCK, roof: 0.20, tiles: STUFF.ROOF, along: false, edge: plain ? EDGE.NONE : EDGE.SIDES,
    });
  }
  // Schlichter Holz-Querbalken über dem Durchgang
  b.box([x, y, z + 0.44], angle, gap + 0.38, 0.26, 0.16, {
    stuff: STUFF.ROCK, roof: 0.16, tiles: STUFF.ROOF, along: true, edge: plain ? EDGE.NONE : EDGE.ALL,
  });
  return b;
}

/** Solides Steinhaus der Menschen im Breeland mit gedämpftem Ziegel- oder dunklem Reetdach. */
export function breeHouse(b, [x, y, z = 0], angle, {
  wide = 0.78, deep = 0.48, high = 0.34, roof = 0.28,
  tiles = STUFF.ROOF, gable = false, windows = 2, chimney = true, plain = false,
} = {}) {
  return house(b, [x, y, z], angle, wide, deep, high, {
    roof, base: 0.06, sink: 0.16, over: 0.055,
    wall: STUFF.STONE, tiles, gable, chimney, door: true, windows, plain,
  });
}

/** Kleiner Holzschuppen. */
export function shed(b, [x, y, z = 0], angle, { plain = false } = {}) {
  if (plain) return b;
  b.box([x, y, z - 0.08], angle, 0.38, 0.26, 0.26, {
    stuff: STUFF.ROCK, roof: 0.12, tiles: STUFF.WALL, along: true, edge: EDGE.NONE,
  });
  return b;
}

/** Kleiner Holzstapel neben einem Haus oder Hof. */
export function woodpile(b, [x, y, z = 0], angle, { plain = false } = {}) {
  if (plain) return b;
  b.box([x, y, z - 0.04], angle, 0.24, 0.14, 0.14, { stuff: STUFF.ROCK, edge: EDGE.SIDES });
  return b;
}

/** Das Gasthaus "Zum Tänzelnden Pony": drei Stockwerke, zwei Flügel in den Hang, Torbogen zum Hof, Schild. */
function prancingPony(b, [x, y, z], plain) {
  const angle = Math.PI / 2; // Vorderseite schaut nach Süden zur Großen Oststraße
  const at = frameAt([x, y, z], angle);

  // Hauptflügel an der Straße (3 Stockwerke, samt Dach ~1.12 -> <= 1.2)
  const mainW = 1.62, mainD = 0.72, mainH = 0.72, roofH = 0.36;
  b.box([x, y, z - 0.18], angle, mainW + 0.08, mainD + 0.08, 0.24, { stuff: STUFF.STONE, edge: EDGE.NONE });
  b.box([x, y, z + 0.04], angle, mainW, mainD, mainH, {
    stuff: STUFF.WALL, roof: roofH, tiles: STUFF.ROOF, along: true, edge: plain ? EDGE.NONE : EDGE.ALL,
  });

  // Zwei Seitenflügel nach hinten (Norden) an den Hang, sauber über der Böschung
  for (const sgn of [-1, 1]) {
    const [wx, wy] = at(sgn * 0.62, -0.58, 0);
    b.box([wx, wy, z - 0.18], angle, 0.56, 0.70, 0.26, { stuff: STUFF.STONE, edge: EDGE.NONE });
    b.box([wx, wy, z + 0.06], angle, 0.52, 0.66, 0.62, {
      stuff: STUFF.WALL, roof: 0.30, tiles: STUFF.ROOF, along: false, edge: plain ? EDGE.NONE : EDGE.SIDES,
    });
  }

  if (plain) return b;

  // Dunkler Torbogen zum Innenhof
  opening(b, at, 0, mainD / 2, 0.04, 0.34, 0.42, { shape: "bogen", stuff: STUFF.DARK });

  // Warme Fenster in drei Stockwerken
  for (const rowZ of [0.22, 0.44, 0.62]) {
    for (const u of [-0.54, -0.26, 0.26, 0.54]) {
      if (rowZ < 0.3 && Math.abs(u) < 0.35) continue;
      opening(b, at, u, mainD / 2, rowZ, 0.11, 0.13, { stuff: STUFF.WINDOW });
    }
  }

  // Zwei solide Schornsteine
  for (const sgn of [-1, 1]) {
    const [cx, cy] = at(sgn * 0.52, -0.10, 0);
    b.box([cx, cy, z + mainH + 0.12], angle, 0.12, 0.12, 0.36, { stuff: STUFF.STONE, edge: EDGE.SIDES });
  }

  // Ausleger und Wirtshausschild über dem Eingang (gut erkennbar, gedämpfte Farben)
  const beamEnd = at(0, mainD / 2 + 0.30, 0.56);
  b.beam(at(0, mainD / 2, 0.56), beamEnd, 0.04, 0.04, STUFF.ROCK);
  b.box([beamEnd[0], beamEnd[1] - 0.08, z + 0.38], angle, 0.05, 0.22, 0.18, { stuff: STUFF.ROCK, edge: EDGE.ALL });
}

/** Prüft, ob ein Punkt auf einer der beiden großen Straßen (Oststraße/Grünweg) liegt. */
function onMainRoad(x, y) {
  return Math.abs(y - 0.10) < 0.72 || Math.abs(x + 0.20) < 0.68;
}

/** Bree: Breeberg, Graben + Hecke im Halbkreis, 2 Tore, Tänzelndes Pony, Steinhäuser, Hobbithöhlen. */
export function buildBree(plain = false) {
  const b = new Solid();
  const rng = dice(3019);
  const zOf = hillHeight;

  // a) Der Breeberg im Nordosten der Kreuzung
  buildBreeHill(b, plain);

  // b) Graben und dichte Hecke im Halbkreis um den Ort (mit Lücken für Oststraße im Westen & Grünweg im Süden/Norden!)
  const westArc = [
    [-0.95, -4.45], [-2.55, -3.95], [-3.85, -2.75], [-4.45, -1.25], [-4.50, -0.68],
  ];
  const swArc = [
    [-4.50, 0.48], [-4.15, 2.05], [-3.15, 3.45], [-1.75, 4.25], [-0.58, 4.45],
  ];
  const seArc = [
    [0.52, 4.45], [2.15, 4.10], [3.55, 3.15], [4.35, 1.85], [4.55, 0.72],
  ];
  breeHedge(b, westArc, { zFn: zOf, plain });
  breeHedge(b, swArc, { zFn: zOf, plain });
  breeHedge(b, seArc, { zFn: zOf, plain });

  // Zwei schlichte Holztore mit Torhaus an West- und Südeinfahrt (Straßen laufen frei hindurch!)
  breeGate(b, [-4.48, -0.10, 0], Math.PI, { gap: 0.78, plain });
  breeGate(b, [-0.02, 4.45, 0], Math.PI / 2, { gap: 0.78, plain });

  // c) Das Tänzelnde Pony direkt nordöstlich der Kreuzung (nah an eriador-pony-schild-bree: 3207/1051)
  prancingPony(b, [1.45, -1.25, zOf(1.45, -1.25) * 0.48], plain);

  // d) Unten an den Straßen: Steinhäuser der Menschen (locker gestreut, keine Reihen)
  const cottages = [
    [-2.15, -1.35, Math.PI / 2 + 0.14, 0.84, 0.50, 0.36, 0.28, false],
    [-3.15, -1.95, Math.PI / 2 - 0.22, 0.72, 0.46, 0.30, 0.24, true],
    [-1.95, 1.45, -Math.PI / 2 + 0.18, 0.88, 0.52, 0.36, 0.28, false],
    [-3.05, 1.75, -Math.PI / 2 - 0.28, 0.70, 0.44, 0.29, 0.24, true],
    [-1.75, 2.75, 0.16, 0.78, 0.48, 0.32, 0.26, false],
    [-2.85, 2.95, -0.32, 0.68, 0.44, 0.28, 0.22, false],
    [1.35, 1.35, -Math.PI / 2 - 0.12, 0.86, 0.50, 0.35, 0.27, false],
    [2.55, 1.55, -Math.PI / 2 + 0.26, 0.76, 0.46, 0.32, 0.25, true],
    [1.15, 2.85, -0.22, 0.80, 0.48, 0.33, 0.26, false],
    [2.25, 2.95, 0.35, 0.70, 0.44, 0.29, 0.23, false],
    [3.45, 2.05, 0.52, 0.74, 0.46, 0.30, 0.24, true],
    [-1.35, -2.65, 0.20, 0.74, 0.46, 0.30, 0.24, false],
    [-2.45, -3.05, -0.18, 0.68, 0.42, 0.28, 0.22, true],
    [0.95, -3.25, Math.PI / 2 + 0.25, 0.72, 0.45, 0.30, 0.24, false],
  ];
  for (const [hx, hy, ang, w, d, h, r, g] of cottages) {
    if (onMainRoad(hx, hy)) continue;
    breeHouse(b, [hx, hy, zOf(hx, hy) * 0.82], ang, {
      wide: w, deep: d, high: h, roof: r, gable: g, windows: 2, plain,
    });
  }

  // Weiter oben am Westhang des Breebergs: kleine Hobbithöhlen (aus solid_auenland.js wiederverwendet!)
  if (!plain) {
    const holes = [
      [2.65, -2.05, Math.PI + 0.32, 1.28, 0.58, 2],
      [3.15, -0.75, Math.PI - 0.18, 1.22, 0.56, 2],
      [1.85, -2.95, Math.PI / 2 + 0.75, 1.18, 0.54, 1],
      [1.45, -2.35, Math.PI - 0.22, 1.20, 0.54, 2],
      [2.85, 0.35, Math.PI - 0.55, 1.24, 0.56, 1],
    ];
    for (const [hx, hy, ang, hw, hh, wins] of holes) {
      hobbitHole(b, [hx, hy, zOf(hx, hy) - 0.10], ang, {
        wide: hw, high: hh, doorSize: 0.36, windows: wins, hasMound: false,
        chimney: true, garden: true, hedge: rng() < 0.5, gate: false, plain, rng,
      });
    }
  }

  // e) Gärten, Schuppen, Holzstapel, wenige Bäume
  if (!plain) {
    shed(b, [-2.55, 0.85, 0], 0.18, { plain });
    shed(b, [2.05, 0.95, 0], -0.25, { plain });
    shed(b, [0.85, 2.25, 0], 0.30, { plain });
    woodpile(b, [-1.55, 1.95, 0], 0.12, { plain });
    woodpile(b, [2.85, 2.45, 0], -0.22, { plain });
    woodpile(b, [2.35, -0.85, zOf(2.35, -0.85) * 0.4], 0.10, { plain });

    const trees = [
      [-3.55, -0.95, 0.60], [-3.65, 2.55, 0.56], [3.55, -2.85, 0.62],
      [4.25, -1.35, 0.58], [2.95, 3.35, 0.54], [-0.95, -3.75, 0.56],
    ];
    for (const [tx, ty, th] of trees) {
      orchardTree(b, [tx, ty, zOf(tx, ty) - 0.04], th, rng, { plain });
    }
  }

  return b;
}
