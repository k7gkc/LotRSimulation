/**
 * Die Brandyweinbrücke (Brandywine Bridge / Brücke der Steinbögen) als echter 3D-Körper (solid_brandywine.js):
 * - Große, alte Steinbrücke der Könige von Arnor aus grauen Quadern, 5,4 Daten-Pixel lang (samt Auffahrten 7,8),
 *   Fahrbahn 1,68 breit (~1,3× Oststraße) aus hellerem, abgetretenem Steinpflaster, niedrige Brüstung außen darauf,
 *   Scheitelhöhe 1,00 über dem Land.
 * - Fünf runde Bögen mit tiefen dunklen Öffnungen und kräftigen Pfeilern samt Eisbrechern: der mittlere Bogen hat
 *   1,38 lichte Weite (passt auch für breitere Flussbetten mit Kiesufern), die vier äußeren überspannen die Ufer.
 * - Auf den Auffahrten geht das graue Pflaster stufenlos in Breite und Farbton der Großen Oststraße über.
 * - Unter den Uferbögen Gras, Schilf und Bruchstein, das Wasser bleibt frei; am Ostufer eine Weide.
 * - Am Westufer etwas abgerückt und leicht gedreht: das Gasthaus an der Brücke mit Stall und Hof sowie zwei kleine
 *   Häuser mit gedämpften Dächern (ohne Tore oder Wachhäuser).
 * Maße in Daten-Pixeln um site.at [3068.84, 1039.80] (scale: 1).
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { dice, frameAt, house, jetty, rock, shrub, tree, wallRun } from "./solid_parts.js";
import { bedDepth, bedWidth } from "./water_sites.js";

const ROAD_ANGLE = Math.atan2(1040.11 - 1039.51, 3071.74 - 3066.18); // +0.1075 rad (Große Oststraße W -> O)
const [UX, UY] = [Math.cos(ROAD_ANGLE), Math.sin(ROAD_ANGLE)];
const WATER_Z = -bedDepth(bedWidth(2.0)); // -0.2324 (Spiegel des Brandywein)

/** Punkt im Straßen-Koordinatensystem: s längs (- West/Auenland, + Ost/Bockland), side quer (- Nord, + Süd), z Höhe. */
const onRoad = (s, side, z = 0) => [UX * s - UY * side, UY * s + UX * side, z];

/**
 * Fünfbogige Steinbrücke mit eigener Bogenfolge (mittlerer Bogen 1,38 weit, seitlich 0,78 und 0,58),
 * tiefen dunklen Bogenlaibungen, grauen Quadern, hellerem Steinpflaster und kräftigen Pfeilern mit Eisbrechern.
 * Wird auch für die ruhige Fassung (plain = true) so gebaut, dass Bögen, Pfeiler und Brüstung bei 8x klar zu lesen sind.
 */
function stoneBowBridge(b, { plain = false } = {}) {
  const halfLen = 2.70; // Gesamtlänge der Steinbrücke samt Widerlagern: 5,40
  const roadHalf = 0.46; // Fahrbahn so breit wie die Oststraße (0,78) samt Saum
  const railThick = 0.12;
  const outerHalf = roadHalf + railThick; // Gesamtbreite 1,16
  const deckEnd = 0.06, rise = 0.88; // Scheitel = 0,94 über dem Land
  const railH = 0.22;
  const baseZ = WATER_Z - 0.20; // Pfeiler reichen sicher unter den Wasserspiegel (-0,43)

  const deck = (s) => deckEnd + rise * Math.sin(((s + halfLen) / (2 * halfLen)) * Math.PI);

  // Fünf Bögen [von, bis] symmetrisch um s = 0:
  // Widerlager [-2.70..-2.49], Bogen1 [-2.49..-1.91] (0.58), Pfeiler [-1.91..-1.71] (0.20),
  // Bogen2 [-1.71..-0.93] (0.78), Hauptpfeiler [-0.93..-0.69] (0.24),
  // Mittelbogen [-0.69..+0.69] (1.38 >= 1.3!), Hauptpfeiler [+0.69..+0.93], ...
  const arches = [
    [-2.49, -1.91],
    [-1.71, -0.93],
    [-0.69, 0.69],
    [0.93, 1.71],
    [1.91, 2.49],
  ];
  const piers = [
    [-1.81, 0.20, 0.26], // [Mitte, Breite, Ausladung Eisbrecher]
    [-0.81, 0.24, 0.36],
    [0.81, 0.24, 0.36],
    [1.81, 0.20, 0.26],
  ];

  // Unterkante entlang s (Pfeiler bis baseZ, darüber halbrunde Bögen mit hoher, dunkler Öffnung)
  const seg = plain ? 5 : 8;
  const slab = 0.14;
  const cols = [[-halfLen, baseZ]];
  for (const [a0, a1] of arches) {
    cols.push([a0, baseZ]);
    const span = a1 - a0;
    // Bogenansatz (Kämpfer) knapp über Wasser/Ufer, Scheitel bis deck(s) - slab
    const springZ = Math.abs((a0 + a1) * 0.5) < 0.1 ? WATER_Z + 0.04 : -0.02;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, s = a0 + span * t;
      const crown = Math.max(0.08, deck(s) - slab - springZ);
      const z = springZ + crown * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2));
      cols.push([s, z]);
    }
    cols.push([a1, baseZ]);
  }
  cols.push([halfLen, baseZ]);

  for (let i = 1; i < cols.length; i++) {
    const [s0, z0] = cols[i - 1], [s1, z1] = cols[i];
    if (s1 - s0 < 1e-6) continue;
    const d0 = deck(s0), d1 = deck(s1);
    // Seitenwände (grauer Quaderstein)
    for (const side of [-outerHalf, outerHalf]) {
      b.quad(onRoad(s0, side, z0), onRoad(s1, side, z1), onRoad(s1, side, d1), onRoad(s0, side, d0), STUFF.STONE, EDGE.NONE);
    }
    // Tiefe, dunkle Bogenleibung (Gewölbe-Untersicht)
    b.quad(onRoad(s0, -outerHalf, z0), onRoad(s0, outerHalf, z0), onRoad(s1, outerHalf, z1), onRoad(s1, -outerHalf, z1), STUFF.DARK, EDGE.NONE);
    // Fahrbahn aus hellerem, abgetretenem Steinpflaster (STUFF.ROCK)
    b.quad(onRoad(s0, -roadHalf, d0), onRoad(s0, roadHalf, d0), onRoad(s1, roadHalf, d1), onRoad(s1, -roadHalf, d1), STUFF.WALL, EDGE.NONE);
    // Niedrige Steinbrüstung außen auf der Fahrbahn (außen, innen, Krone)
    for (const sign of [-1, 1]) {
      const o = sign * outerHalf, inn = sign * roadHalf;
      b.quad(onRoad(s0, o, d0), onRoad(s1, o, d1), onRoad(s1, o, d1 + railH), onRoad(s0, o, d0 + railH), STUFF.STONE, plain ? EDGE.NONE : EDGE.ENDS);
      b.quad(onRoad(s0, inn, d0), onRoad(s1, inn, d1), onRoad(s1, inn, d1 + railH), onRoad(s0, inn, d0 + railH), STUFF.STONE, EDGE.NONE);
      b.quad(onRoad(s0, o, d0 + railH), onRoad(s1, o, d1 + railH), onRoad(s1, inn, d1 + railH), onRoad(s0, inn, d0 + railH), STUFF.STONE, EDGE.ENDS);
    }
  }

  // Stirnflächen der Widerlager an beiden Enden (unter den Auffahrten geschlossen)
  for (const s of [-halfLen, halfLen]) {
    const d = deck(s);
    b.quad(onRoad(s, -outerHalf, baseZ), onRoad(s, outerHalf, baseZ), onRoad(s, outerHalf, d), onRoad(s, -outerHalf, d), STUFF.STONE, EDGE.NONE);
  }

  // Kräftige Pfeiler mit dreieckigen Eisbrechern auf Nord- und Südseite (auch in plain sichtbar!)
  for (const [ps, pw, jut] of piers) {
    const topZ = deck(ps) * 0.62, hw = pw * 0.56;
    for (const side of [-1, 1]) {
      // Nordseite (gegen den Strom) etwas weiter ausladend
      const cut = side < 0 ? jut * 1.15 : jut * 0.85;
      const foot = [onRoad(ps - hw, side * outerHalf, baseZ), onRoad(ps, side * (outerHalf + cut), baseZ), onRoad(ps + hw, side * outerHalf, baseZ)];
      const head = [onRoad(ps - hw * 0.9, side * outerHalf, topZ), onRoad(ps, side * (outerHalf + cut * 0.72), topZ), onRoad(ps + hw * 0.9, side * outerHalf, topZ)];
      const cap = [onRoad(ps - hw * 0.85, side * outerHalf, topZ + 0.14), onRoad(ps, side * (outerHalf + cut * 0.12), topZ + 0.14), onRoad(ps + hw * 0.85, side * outerHalf, topZ + 0.14)];
      b.loft([foot, head, cap], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
    }
    // Kleine Brüstungskanzel / Pfeilervorlage bis zur Brüstungskrone (nur nah)
    if (!plain) {
      for (const side of [-1, 1]) {
        const [px, py] = onRoad(ps, side * (outerHalf + 0.04), 0);
        b.box([px, py, deck(ps) - 0.12], ROAD_ANGLE, 0.14, pw * 0.95, railH + 0.16, { stuff: STUFF.STONE, edge: EDGE.SIDES });
      }
    }
  }

  // Kräftige Eckpfeiler an den vier Brückenenden (markieren den Übergang von Brücke zu Auffahrt)
  for (const s of [-halfLen, halfLen]) {
    for (const side of [-1, 1]) {
      const [px, py] = onRoad(s, side * (roadHalf + railThick * 0.55), 0);
      b.box([px, py, deckEnd - 0.04], ROAD_ANGLE, 0.24, 0.24, railH + 0.14, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
    }
  }

  // Gesimsband unter der Brüstung + abgetretene Pflasterfugen (nur nah)
  if (!plain) {
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const s0 = -halfLen + (2 * halfLen * i) / steps, s1 = -halfLen + (2 * halfLen * (i + 1)) / steps;
      const d0 = deck(s0), d1 = deck(s1);
      for (const sign of [-1, 1]) {
        const o0 = sign * outerHalf, o1 = sign * (outerHalf + 0.06);
        b.quad(onRoad(s0, o0, d0 - 0.04), onRoad(s1, o0, d1 - 0.04), onRoad(s1, o1, d1 + 0.01), onRoad(s0, o1, d0 + 0.01), STUFF.STONE, EDGE.ENDS);
      }
    }
  }
}

/**
 * Flache Auffahrt: verjüngt sich von Brückenbreite (1,68) auf Straßenbreite (1,30) und geht vom grauen Steinpflaster
 * (STUFF.ROCK) am Brückenansatz weich in den warmen Farbton der Großen Oststraße (STUFF.WALL) über.
 */
function approachRamp(b, sOuter, sBridge, zDeck, { plain = false } = {}) {
  const sMid = sOuter + (sBridge - sOuter) * 0.52;
  const zMid = zDeck * 0.44;
  const wOuter = 0.4; // halbe Breite der gezeichneten Großen Oststraße
  const wMid = 0.43;
  const wBridge = 0.46; // halbe Fahrbahnbreite der Steinbrücke

  // Äußerer Teil (sOuter -> sMid): Straßenfarbe (STUFF.WALL), Kante leicht unter 0 für nahtlosen Übergang
  b.quad(onRoad(sOuter, -wOuter, -0.004), onRoad(sOuter, wOuter, -0.004), onRoad(sMid, wMid, zMid), onRoad(sMid, -wMid, zMid), STUFF.WALL, EDGE.NONE);
  // Innerer Teil (sMid -> sBridge): dieselbe Straßenfarbe, damit der Weg ohne Bruch auf die Brücke läuft
  b.quad(onRoad(sMid, -wMid, zMid), onRoad(sMid, wMid, zMid), onRoad(sBridge, wBridge, zDeck), onRoad(sBridge, -wBridge, zDeck), STUFF.WALL, EDGE.NONE);

  // Seitliche Bruchstein-Wangenmauern, die von der Brückenbrüstung sanft ins Gras auslaufen
  for (const sign of [-1, 1]) {
    const r0 = sign * wOuter, r1 = sign * wMid, r2 = sign * wBridge;
    const k0 = sign * (wOuter + 0.08), k1 = sign * (wMid + 0.12), k2 = sign * (wBridge + 0.14);
    const o0 = sign * (wOuter + 0.18), o1 = sign * (wMid + 0.24), o2 = sign * (wBridge + 0.28);
    const z0 = 0.01, z1 = zMid + 0.10, z2 = zDeck + 0.18;
    // Innenkante
    b.quad(onRoad(sOuter, r0, -0.004), onRoad(sMid, r1, zMid), onRoad(sMid, r1, z1), onRoad(sOuter, r0, z0), STUFF.STONE, EDGE.NONE);
    b.quad(onRoad(sMid, r1, zMid), onRoad(sBridge, r2, zDeck), onRoad(sBridge, r2, z2), onRoad(sMid, r1, z1), STUFF.STONE, EDGE.NONE);
    // Krone
    b.quad(onRoad(sOuter, r0, z0), onRoad(sMid, r1, z1), onRoad(sMid, k1, z1), onRoad(sOuter, k0, z0), STUFF.STONE, plain ? EDGE.NONE : EDGE.ENDS);
    b.quad(onRoad(sMid, r1, z1), onRoad(sBridge, r2, z2), onRoad(sBridge, k2, z2), onRoad(sMid, k1, z1), STUFF.STONE, plain ? EDGE.NONE : EDGE.ENDS);
    // Außenböschung weich in den Boden
    b.quad(onRoad(sOuter, o0, -0.06), onRoad(sMid, o1, -0.06), onRoad(sMid, k1, z1), onRoad(sOuter, k0, z0), STUFF.STONE, EDGE.NONE);
    b.quad(onRoad(sMid, o1, -0.06), onRoad(sBridge, o2, -0.06), onRoad(sBridge, k2, z2), onRoad(sMid, k1, z1), STUFF.STONE, EDGE.NONE);
  }
}

/** Schilfbüschel am Ufer (nur in der genauen Fassung). */
function reeds(b, [cx, cy], rng, count = 6) {
  for (let i = 0; i < count; i++) {
    const x = cx + (rng() - 0.5) * 0.42, y = cy + (rng() - 0.5) * 0.46;
    const h = 0.22 + rng() * 0.18, lean = (rng() - 0.5) * 0.09, w = 0.026;
    b.quad([x - w, y, -0.14], [x + w, y, -0.14], [x + lean + w * 0.3, y + lean * 0.5, h - 0.10], [x + lean - w * 0.3, y + lean * 0.5, h - 0.10], STUFF.GREEN, EDGE.NONE);
  }
}

/** Weide am Flussufer: knorriger dunkler Stamm und breite, weiche Laubkrone. */
function willow(b, [cx, cy], high, rng, plain) {
  const trunk = (r, z, dx = 0) => ring(5, r, z, { cx: cx + dx, cy });
  b.loft([trunk(high * 0.075, -0.10, 0), trunk(high * 0.055, high * 0.35, -0.03), trunk(high * 0.04, high * 0.58, -0.05)], { stuff: STUFF.ROOF, edge: EDGE.NONE });
  const canopy = (px, py, pz, rx, ry, rz) => {
    const rot = rng() * Math.PI * 2, seg = plain ? 6 : 8;
    const at = (k, h) => ring(seg, 1, pz + h * rz, { rot }).map(([u, v, z]) => [px + u * rx * k, py + v * ry * k, z]);
    b.loft([at(0.75, -0.55), at(1.0, -0.15), at(0.92, 0.28), at(0.55, 0.72), at(0.10, 0.92)], { stuff: STUFF.GREEN, edge: EDGE.NONE });
  };
  canopy(cx - 0.04, cy, high * 0.62, high * 0.44, high * 0.42, high * 0.38);
  if (!plain) {
    for (const [dx, dy, dz, r] of [[-0.22, -0.14, 0.50, 0.26], [0.20, -0.12, 0.52, 0.25], [-0.14, 0.20, 0.48, 0.24], [0.16, 0.18, 0.50, 0.24]]) {
      canopy(cx + dx * high, cy + dy * high, dz * high, r * high, r * high, r * 1.15 * high);
    }
  }
}

/**
 * Baut die große, alte Brandyweinbrücke mit Auffahrten, Uferbewuchs unter den Seitenbögen, Weide,
 * Gasthaus an der Brücke und kleinen Häusern am Westufer.
 */
export function buildBrandywine(plain = false) {
  const b = new Solid(), rng = dice(30180925);

  // a) DIE GROSSE STEINBRÜCKE (5,4 lang, 5 Bögen, Scheitel 1,00, Mittelbogen 1,38 weit)
  stoneBowBridge(b, { plain });

  // b) DIE AUFFAHRTEN (zusammen mit der Brücke 7,8 lang; Übergang von grauem Pflaster zur Oststraße)
  approachRamp(b, -3.90, -2.70, 0.24, { plain });
  approachRamp(b, 3.90, 2.70, 0.24, { plain });

  // c) UFER & UNTER DEN BÖGEN: Gras, Schilf, Bruchstein an den Uferbögen; das Wasser in der Mitte (-0.69..+0.69) bleibt frei!
  // Weiche Grasböschungen unter den vier äußeren Uferbögen (laufen flach ins Gras aus, lassen den Mittelbogen frei)
  for (const s of [-1, 1]) {
    const a0 = s * 0.96, a1 = s * 2.48;
    const p0 = onRoad(a0, -1.25, -0.02), p1 = onRoad(a1, -1.25, 0.04), p2 = onRoad(a1, 1.25, 0.04), p3 = onRoad(a0, 1.25, -0.02);
    b.quad(p0, p1, p2, p3, STUFF.GREEN, EDGE.NONE);
  }
  willow(b, [1.85, 2.15], 1.02, rng, plain);
  tree(b, onRoad(-6.45, -2.85, 0), 0.86, rng, { plain });

  if (!plain) {
    // Schilf und Bruchstein an den Uferbögen beiderseits des Stroms (halten den Mittelbogen -0.69..+0.69 frei)
    for (const [rx, ry] of [[-1.25, -1.35], [-1.35, 1.45], [1.25, -1.30], [1.35, 1.45], [-0.95, -2.10], [0.95, 2.20]]) {
      reeds(b, [rx, ry], rng, 6);
    }
    for (const [rx, ry, r] of [
      [-1.12, -1.05, 0.14], [-1.55, -0.95, 0.11], [-1.18, 1.12, 0.13], [-1.62, 1.02, 0.10],
      [1.10, -1.02, 0.14], [1.58, -0.92, 0.11], [1.15, 1.15, 0.13], [1.65, 1.08, 0.11],
      [-0.88, -1.75, 0.10], [0.92, 1.85, 0.11],
    ]) {
      rock(b, [rx, ry, -0.04], r, rng);
    }
    // Grasbüschel / Ufersträucher unter und neben den äußeren Bögen
    for (const [sx, sy, sr] of [[-2.15, -1.15, 0.24], [-2.10, 1.25, 0.22], [2.15, -1.10, 0.24], [2.25, 1.30, 0.24]]) {
      shrub(b, [sx, sy, 0], sr, rng);
    }
    // Kleiner Holzsteg am Westufer südlich der Brücke
    jetty(b, [-0.98, 2.45, 0.04], [-0.46, 2.48, WATER_Z + 0.08], { wide: 0.24, stuff: STUFF.ROOF, low: WATER_Z - 0.14, plain });
  }

  // d) GASTHAUS AN DER BRÜCKE & HÄUSER AM WESTUFER (abgerückt vom Bauwerk, leicht gedreht, gedämpfte Dächer)
  // Keine Tore und keine Wachhäuser!
  const innAngle = ROAD_ANGLE + Math.PI / 2 + 0.14; // leicht schräg zur Straße
  const innPos = onRoad(-5.25, -2.35, 0);
  house(b, innPos, innAngle, 1.62, 0.70, 0.32, { roof: 0.38, base: 0.05, wall: STUFF.WALL, tiles: STUFF.ROOF, windows: 4, chimney: true, plain });

  // Stallflügel im rechten Winkel westlich am Hof
  const stablePos = onRoad(-6.28, -1.78, 0);
  house(b, stablePos, innAngle - Math.PI / 2, 0.76, 0.46, 0.22, { roof: 0.26, base: 0.04, wall: STUFF.STONE, tiles: STUFF.ROOF, door: true, windows: 1, chimney: false, plain });

  // Niedrige Hofmauer mit breiter Einfahrt zur Straße + Hofplatz
  const innF = frameAt(innPos, innAngle);
  wallRun(b, [innF(-0.85, 0.92, 0), innF(0.85, 0.92, 0), innF(0.85, 0.12, 0)], { high: 0.14, thick: 0.07, sink: 0.08, gaps: [[0.55, 1.20]], merlons: false, stuff: STUFF.STONE, plain });
  b.quad(innF(-0.78, 0.36, 0.005), innF(0.78, 0.36, 0.005), innF(0.78, 0.86, 0.005), innF(-0.78, 0.86, 0.005), STUFF.WALL, EDGE.NONE);

  // Zwei kleine Häuser südlich der Straße am Westufer (abgerückt, leicht gedreht, gedämpfte Dächer)
  const southFace = ROAD_ANGLE - Math.PI / 2;
  house(b, onRoad(-4.85, 2.15, 0), southFace - 0.16, 0.86, 0.56, 0.26, { roof: 0.30, base: 0.05, wall: STUFF.WALL, tiles: STUFF.ROOF, windows: 2, chimney: true, plain });
  house(b, onRoad(-6.05, 2.45, 0), southFace + 0.18, 0.74, 0.50, 0.24, { roof: 0.28, base: 0.05, wall: STUFF.STONE, tiles: STUFF.ROOF, windows: 2, chimney: true, plain });

  // Kleine Hof-Laterne am Gasthaus (kein Tor!)
  if (!plain) {
    b.box(innF(0.74, 0.84, 0), innAngle, 0.06, 0.06, 0.30, { stuff: STUFF.ROOF, edge: EDGE.NONE });
    b.box(innF(0.74, 0.84, 0.30), innAngle, 0.09, 0.09, 0.09, { stuff: STUFF.WINDOW, edge: EDGE.NONE });
  }

  return b;
}
