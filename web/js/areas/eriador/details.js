/** Entdeckungen und Streu-Elemente, Bereich Eriador. Felder und Regeln: ../README.md. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, ROOF, TAU, domeRing, fence, house, line, oval, rect, rubble, shape, tufts } from "../../hires_kit.js";

// ---------------------------------------------------------------------------------------------- Probe: Stufe 1
/** Zerbrochenes Schiff Arveduis im Packeis der Eisbucht von Forochel (ohne eigenen Teich). */
function forochelShipwreck(p) {
  // Wellenstriche direkt im Kartenwasser
  for (let i = 0; i < 6; i++) {
    const wx = -11 + i * 4.4 + (p.rng() - 0.5) * 1.4, wy = 1.8 + (p.rng() - 0.5) * 1.4;
    line(p, 0, i % 2 ? T.FOAM : T.INK, [[wx - 1.5, wy], [wx, wy - 0.25], [wx + 1.5, wy + 0.1]], 0.22, 0.06);
  }
  const floe = (cx, cy, rx, ry, tilt = 0) => {
    const ring = blob(cx, cy, rx, ry, 8, p.rng, 0.22, tilt);
    shape(p, 0, T.TOWER_M, ring.map(([x, y]) => [x, y + 0.38]), 0.16); // Eiskante / Schatten für Papier-Kontrast
    shape(p, 1, T.SNOW_S, ring, 0.2);
    p.add(3, T.SNOW, ring.map(([x, y]) => [lerp(cx, x, 0.82), lerp(cy - 0.25, y, 0.65)]));
  };
  floe(-9.6, 1.3, 3.6, 1.1, 0.1);
  floe(9.2, 1.5, 3.8, 1.15, -0.1);
  // Hinterer gebrochener Mast, Rahen und Takelage
  p.group();
  line(p, 0, T.INK, [[-3.4, -2.2], [-2.2, -9.8], [-1.3, -14.6]], 1.0, 0.42);
  line(p, 1, T.BARK_D, [[-3.4, -2.2], [-2.2, -9.8], [-1.3, -14.6]], 0.65, 0.22);
  line(p, 0, T.INK, [[2.6, -2.8], [6.0, -11.0]], 0.8, 0.32);
  line(p, 1, T.BARK_D, [[2.6, -2.8], [6.0, -11.0]], 0.48, 0.16);
  line(p, 0, T.INK, [[-4.8, -12.6], [3.6, -12.0]], 0.44, 0.26); // schiefe Rah
  // Zerfetztes Segel mit kräftigem Faltenwurf-Kontrast
  shape(p, 2, T.WHITE_D, chaikin([[-2.6, -12.9], [2.8, -12.2], [4.6, -8.8], [1.8, -8.5], [3.1, -6.0], [-0.8, -5.8], [-3.0, -8.6]], 1), 0.24);
  p.add(4, T.SNOW, chaikin([[-2.2, -12.3], [1.8, -11.7], [2.4, -9.5], [-2.0, -8.9]], 1));
  line(p, 5, T.INK, [[-1.6, -13], [-7.4, -3.2]], 0.14, 0.1);
  line(p, 5, T.INK, [[5.6, -10.6], [8.8, -1.8]], 0.14, 0.1);
  // Dunklerer Eichenrumpf mit hellem Schwanenbug (klarer Kontrast in Papier, Farbe und Nacht)
  p.group();
  const hull = chaikin([[-10.0, -2.6], [-8.8, 1.0], [-3.2, 2.0], [4.6, 0.8], [8.8, -2.6], [10.6, -5.6], [9.8, -6.6], [8.2, -5.7], [6.8, -3.7], [1.8, -2.5], [-4.6, -2.1], [-8.4, -4.0]], 1);
  shape(p, 0, T.BARK, hull, 0.32);
  p.add(2, T.BARK_D, chaikin([[-8.8, -0.4], [-3, 1.9], [4.4, 0.7], [8.0, -2.0], [5.8, -1.2], [-2.2, -0.1]], 1));
  p.add(2, T.STONE_L, chaikin([[5.4, -3.2], [8.2, -5.7], [9.8, -6.6], [10.5, -5.5], [8.4, -2.4], [6.2, -2.1]], 1)); // weißer Bug
  // Innenkante & Bruchstelle
  p.add(3, T.TOWER_D, chaikin([[-8.2, -3.5], [-3.4, -2.2], [2.4, -2.5], [6.4, -3.5], [5.2, -2.5], [-4, -1.7]], 1));
  line(p, 4, T.INK, [[-1.3, -2.5], [-0.4, -0.6], [-0.9, 1.5]], 0.45, 0.18);
  for (let i = 0; i < 4; i++) line(p, 4, T.BARK_L, [[-6.8, -1.3 + i * 0.56], [4.4, -1.5 + i * 0.46]], 0.14, 0.09);
  // Schneehaube auf dem Deck
  p.add(5, T.SNOW, chaikin([[-8.4, -4.0], [-4.8, -2.6], [-1.8, -2.9], [-4.6, -1.7], [-7.8, -2.5]], 1));
  // Eisschollen vorn
  p.group();
  floe(-3.8, 2.3, 4.4, 1.2, -0.05);
  floe(4.2, 2.0, 3.8, 1.0, 0.08);
}

// ---------------------------------------------------------------------------------------------- Probe: Stufe 2
/** Der Alte Weidenmann: verfeinerte Wurzeln, organische Krone und sanft geschwungene Ranken. */
function oldManWillow(p) {
  tufts(p, 0, 0.7, 7.2, 1.9);
  p.group();
  for (const [x, y] of [[-6.3, 1.2], [-3.5, 1.9], [-1.1, 1.5], [3.8, 1.8], [6.5, 0.9]]) {
    line(p, 0, T.INK, [[x * 0.25, -1.8], [x * 0.62, 0.2], [x, y]], 1.4, 0.28);
    line(p, 1, T.BARK_D, [[x * 0.25, -1.8], [x * 0.62, 0.2], [x, y]], 1.0, 0.18);
  }
  p.group();
  shape(p, 0, T.BARK, chaikin([[-2.7, 0.6], [-2.2, -3.2], [-3.1, -6.8], [-1.4, -8.5], [1.2, -8.7], [2.9, -6.5], [2.1, -3], [2.8, 0.6]], 1), 0.3);
  p.add(2, T.BARK_D, chaikin([[0.6, 0.6], [0.65, -4], [1.4, -8.5], [2.9, -6.5], [2.1, -3], [2.8, 0.6]], 1));
  p.add(2, T.BARK_L, chaikin([[-2.2, -0.6], [-1.9, -5.8], [-1.0, -7.8], [-1.0, -1.4]], 1));
  p.add(3, T.INK, [[-0.58, 0.35], [-1.0, -2.5], [-0.1, -4.6], [0.58, -2.3], [0.3, 0.35]]); // dunkler Spalt
  for (const s of [-1, 1]) line(p, 3, T.INK, [[s * 1.45 - 0.6, -5.9], [s * 1.35, -5.42], [s * 1.45 + 0.55, -5.9]], 0.25); // schlafende Augen
  // Weich gerundete Kronenpolster mit klarem Hell-Dunkel-Aufbau
  p.group();
  for (let i = 0; i < 6; i++) {
    const x = -5.0 + i * 2.0, y = -9.4 - Math.sin((i / 5) * Math.PI) * 2.3;
    const tone = i < 2 ? T.LEAF_L : i < 4 ? T.MOSS : T.PINE_D;
    shape(p, i < 2 ? 2 : 0, tone, chaikin(blob(x, y, 2.7, 2.1, 8, p.rng, 0.16), 2), 0.24);
  }
  // Sanft schwingende Weidenranken (verschieden lang, nach links und rechts geweht)
  p.group();
  for (let i = 0; i < 24; i++) {
    const t = i / 23, x = -7.0 + t * 14.0, y0 = -8.2 - Math.sin(t * Math.PI) * 2.2;
    const sway = (t - 0.5) * 1.4 + (p.rng() - 0.5) * 1.0, y1 = -4.2 + p.rng() * 3.8;
    const pts = chaikin([[x, y0], [x + sway * 0.45, lerp(y0, y1, 0.45)], [x + sway, y1]], 1, false);
    const tone = i % 3 === 0 ? T.LEAF_L : i % 2 ? T.PINE_D : T.LEAF_M;
    line(p, i % 3, tone, pts, 0.42, 0.1);
  }
}

/** Bockenburger Fähre am Brandywein: Holzsteg mit Uferanschluss, Prahm am Seil, Laterne. */
function buckleburyFerry(p) {
  // Sanfte Flusswellen direkt im Kartenwasser
  for (let i = 0; i < 6; i++) {
    const wx = -6.5 + i * 2.8 + (p.rng() - 0.5) * 0.8, wy = 1.1 + (p.rng() - 0.5) * 1.6;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.2, wy], [wx, wy - 0.18], [wx + 1.1, wy + 0.08]], 0.18, 0.05);
  }
  // Kleines steiniges Uferlager links, damit der Steg sauber im Land wurzelt
  p.group();
  tufts(p, -10.0, -0.4, 2.2, 1.3);
  shape(p, 0, T.ROCK_D, chaikin([[-11.6, 0.8], [-11.3, -1.6], [-9.2, -1.9], [-8.8, 0.4]], 1), 0.18);
  for (const x of [-9.4, -7.2, -5.0]) shape(p, 1, T.BARK_D, rect(x - 0.28, -2.5, x + 0.28, 1.4), 0.14);
  shape(p, 2, T.BARK_L, [[-11.0, -2.6], [-4.2, -2.6], [-3.9, -1.45], [-11.0, -1.45]], 0.22);
  for (let x = -10.4; x < -4.2; x += 0.85) line(p, 3, T.HATCH, [[x, -2.5], [x + 0.15, -1.5]], 0.12);
  // Laternenpfosten
  shape(p, 3, T.BARK_D, rect(-9.6, -7.6, -9.1, -2.5), 0.16);
  line(p, 3, T.BARK_D, [[-9.35, -7.4], [-7.6, -7.2]], 0.26, 0.18);
  p.add(4, T.GLOW, oval(-7.6, -6.3, 1.0, 1.0, 10));
  shape(p, 4, T.WINDOW, rect(-7.95, -6.85, -7.25, -5.75), 0.16);
  shape(p, 5, T.INK, [[-8.12, -6.85], [-7.6, -7.3], [-7.08, -6.85]], 0.08);
  // Östlicher Anleger-Pfosten und Führungsseil
  shape(p, 0, T.BARK_D, rect(9.0, -3.5, 9.7, 1.2), 0.16);
  line(p, 1, T.INK, [[-9.1, -4.4], [0.2, -3.3], [9.35, -2.8]], 0.2, 0.2);
  // Flacher hölzerner Prahm (kräftige Kanten in allen drei Stilen)
  p.group();
  const boat = [[-3.8, -0.4], [-2.5, 1.25], [5.8, 1.15], [7.2, -0.6], [6.4, -1.2], [-3.1, -1.1]];
  shape(p, 0, T.BARK, boat, 0.28);
  p.add(2, T.BARK_D, [[-2.6, 0.2], [-2.4, 1.15], [5.7, 1.05], [6.5, 0.1]]);
  p.add(2, T.BARK_L, [[-3.2, -1.0], [6.4, -1.1], [6.1, -0.2], [-2.9, -0.2]]);
  for (let x = -2.2; x <= 5.4; x += 1.5) line(p, 3, T.HATCH, [[x, -1.05], [x + 0.15, -0.2]], 0.12);
  // Geländer, Stakstange, Fässchen
  for (const x of [-2.4, 0.4, 3.2, 5.6]) shape(p, 3, T.BARK_D, rect(x - 0.17, -2.75, x + 0.17, -1.0), 0.1);
  line(p, 4, T.BARK_L, [[-2.5, -2.55], [5.8, -2.6]], 0.26, 0.26);
  line(p, 4, T.BARK_D, [[1.1, -0.9], [4.6, -5.8]], 0.24, 0.16);
  shape(p, 4, T.BARK_L, oval(-0.8, -1.5, 0.68, 0.8, 10), 0.18);
  p.add(5, T.INK, [[-1.44, -1.5], [-0.16, -1.5], [-0.16, -1.35], [-1.44, -1.35]]);
  // Bugwelle
  line(p, 5, T.FOAM, [[6.0, 0.9], [7.9, 0.1], [7.6, -0.6]], 0.28, 0.08);
}

// ---------------------------------------------------------------------------------------------- Probe: Stufe 3
/** Der Dreiviertelstein: hoher Hell-Dunkel-Kontrast zwischen linker und rechter Seite. */
function threeFarthingStone(p) {
  tufts(p, 0, 0.7, 6.0, 1.8);
  for (let i = 0; i < 6; i++) {
    const rx = (p.rng() - 0.5) * 8.4, ry = 0.2 + p.rng() * 1.1;
    shape(p, 0, i % 2 ? T.STONE : T.ROCK_D, blob(rx, ry, 0.46, 0.28, 6, p.rng, 0.2), 0.12);
  }
  p.group();
  const left = [[-3.1, 0.6], [-2.9, -4.4], [-1.6, -7.2], [0.1, -7.8], [0.3, 0.9]];
  const right = [[0.1, -7.8], [1.9, -7.0], [3.0, -4.1], [3.1, 0.5], [0.3, 0.9]];
  shape(p, 0, T.WHITE, left, 0.28);      // helle Sonnenseite (liest sich auch in Sepia scharf)
  shape(p, 0, T.ROCK_D, right, 0.28);    // tiefe Schattenseite
  line(p, 2, T.INK, [[0.1, -7.6], [0.3, 0.8]], 0.22, 0.16);
  for (let k = 0; k < 3; k++) {
    const y = -5.5 + k * 1.2;
    line(p, 3, T.INK, [[-2.0, y], [-0.5, y + 0.1]], 0.18, 0.13);
    line(p, 3, T.WHITE_D, [[0.85, y + 0.1], [2.25, y - 0.05]], 0.16, 0.11);
  }
  p.add(3, T.MOSS, chaikin([[-2.9, 0.5], [-2.9, -2.0], [-2.1, -2.8], [-1.4, -1.2], [-1.1, 0.6]], 1));
  // Hölzerner Wegweiser mit heller Tafel
  p.group();
  shape(p, 0, T.BARK_D, rect(4.2, -5.9, 4.8, 0.5), 0.18);
  shape(p, 1, T.STONE_L, [[3.2, -5.2], [6.2, -5.5], [6.8, -4.8], [6.1, -4.1], [3.2, -4.35]], 0.18);
  line(p, 2, T.HATCH, [[3.7, -4.8], [5.8, -4.85]], 0.14);
}

/** Der Festbaum bei Hobbingen: weiche Eichenkrone mit dunklem Schattenraum hinter bunten Wimpeln. */
function partyTree(p) {
  tufts(p, 0, 1.0, 9.8, 2.3);
  p.group();
  for (const [x, y] of [[-5.6, 1.4], [-2.8, 1.9], [2.8, 1.8], [5.7, 1.2]]) {
    line(p, 0, T.INK, [[x * 0.25, -1.2], [x * 0.6, 0.4], [x, y]], 1.3, 0.25);
    line(p, 1, T.BARK_D, [[x * 0.25, -1.2], [x * 0.6, 0.4], [x, y]], 0.9, 0.16);
  }
  shape(p, 0, T.BARK, chaikin([[-2.1, 0.8], [-1.7, -3.8], [-2.9, -6.9], [2.7, -6.9], [1.7, -3.8], [2.2, 0.8]], 1), 0.3);
  p.add(2, T.BARK_D, [[0.5, 0.8], [0.45, -3.8], [1.1, -6.9], [2.7, -6.9], [1.7, -3.8], [2.2, 0.8]]);
  // Weiche, geglättete Eichenkrone (dunkles Unterlaub für starken Sepia-Kontrast hinter Wimpeln)
  p.group();
  const lobes = [
    [-6.6, -8.5, 3.7, 2.8, T.PINE_D, 0], [6.4, -8.4, 3.7, 2.8, T.PINE_D, 0],
    [-2.4, -9.2, 4.4, 2.9, T.PINE_D, 0], [2.5, -9.1, 4.2, 2.8, T.PINE_D, 0],
    [-4.3, -11.4, 4.2, 3.1, T.LEAF_D, 2], [4.0, -11.2, 4.1, 3.0, T.LEAF_D, 2],
    [-0.2, -13.1, 4.7, 3.4, T.LEAF_M, 3], [-2.4, -12.0, 3.6, 2.6, T.LEAF_L, 4],
    [-4.8, -9.2, 2.9, 2.1, T.LEAF_M, 3],
  ];
  for (const [cx, cy, rx, ry, tone, lvl] of lobes) {
    shape(p, lvl, tone, chaikin(blob(cx, cy, rx, ry, 9, p.rng, 0.14), 2), 0.24);
  }
  // Kontrastreiche Wimpelketten (hell abwechselnd dunkel — auch auf Sepia sofort lesbar)
  p.group();
  const tones = [T.WHITE, T.INK, T.GOLD, T.ROOF_R];
  for (const [x0, y0, x1, y1, sag] of [[-7.9, -6.6, -1.4, -5.6, 1.5], [1.3, -5.6, 7.9, -6.6, 1.5]]) {
    const pts = Array.from({ length: 7 }, (_, i) => {
      const t = i / 6;
      return [lerp(x0, x1, t), lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag];
    });
    line(p, 0, T.INK, pts, 0.15, 0.15);
    for (let i = 0; i < 6; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      shape(p, 1, tones[(i + (x0 > 0 ? 2 : 0)) % 4], [[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2 + 1.35]], 0.12);
    }
  }
  // Warme Papierlaternen
  for (const lx of [-6.4, 6.2]) {
    line(p, 2, T.INK, [[lx, -6.4], [lx, -5.0]], 0.14);
    p.add(2, T.GLOW, oval(lx, -4.65, 0.8, 0.8, 8));
    shape(p, 3, T.WINDOW, oval(lx, -4.65, 0.42, 0.5, 8), 0.14);
  }
  // Festtische mit feinen Beinen und Tischtuch
  p.group();
  for (const tx of [-5.8, 5.4]) {
    shape(p, 0, T.BARK_D, rect(tx - 1.9, -0.3, tx - 1.45, 1.2), 0.12);
    shape(p, 0, T.BARK_D, rect(tx + 1.45, -0.3, tx + 1.9, 1.2), 0.12);
    shape(p, 1, T.WHITE_D, rect(tx - 2.3, -0.9, tx + 2.3, 0.15), 0.16);
    p.add(2, T.STONE_L, rect(tx - 2.3, -0.9, tx + 2.3, -0.35));
    p.add(3, T.GOLD_D, oval(tx - 0.7, -0.92, 0.32, 0.22, 6));
    p.add(3, T.ROOF_RD, oval(tx + 0.85, -0.92, 0.3, 0.22, 6));
  }
}

// ---------------------------------------------------------------------------------------------- Probe: Stufe 4 (Geheimnis 1)
/** Glorfindels Beryll: leuchtendes Elbenzeichen in dunkler Steinfuge (stark lesbar auch in Sepia). */
function glorfindelsBeryl(p) {
  tufts(p, 0, 0.8, 5.2, 1.6);
  for (const s of [-1, 1]) {
    line(p, 0, T.LEAF_D, [[s * 1.4, 0.6], [s * 2.8, -1.6], [s * 4.3, -2.5]], 0.38, 0.08);
    for (let k = 1; k <= 3; k++) line(p, 1, T.LEAF_M, [[s * (1.5 + k * 0.65), 0.3 - k * 0.7], [s * (2.4 + k * 0.6), -0.6 - k * 0.7]], 0.24, 0.06);
  }
  p.group();
  const rock = chaikin([[-3.5, 0.8], [-3.3, -2.6], [-1.3, -4.4], [1.7, -4.2], [3.6, -2.2], [3.5, 0.9]], 1);
  shape(p, 0, T.ROCK_M, rock, 0.26);
  p.add(2, T.TOWER_M, chaikin([[0.5, -4.1], [1.7, -4.2], [3.6, -2.2], [3.5, 0.9], [0.4, 0.9]], 1));
  p.add(2, T.MOSS, chaikin([[-3.3, 0.7], [-3.1, -1.3], [-1.8, -2.1], [-0.9, 0.8]], 1));
  // Dunkle Nische hinter dem Stein, damit der helle Beryll auch auf Papier strahlt
  p.group();
  shape(p, 0, T.TOWER_D, chaikin([[-1.3, -3.7], [-1.0, -5.8], [0.2, -6.5], [1.5, -5.8], [1.6, -3.6]], 1), 0.16);
  p.add(1, T.GLOW, oval(0.2, -4.9, 1.5, 1.5, 12));
  shape(p, 2, T.GHOST_D, [[0.2, -6.8], [1.35, -5.1], [0.2, -3.4], [-0.95, -5.1]], 0.22);
  p.add(4, T.GHOST, [[0.2, -6.5], [-0.75, -5.1], [0.2, -4.3]]);
  p.add(5, T.WHITE, [[0.18, -6.1], [-0.32, -5.1], [0.18, -4.95]]);
  // Zartes helles Band links und rechts
  line(p, 3, T.WHITE, [[-0.7, -4.2], [-2.0, -3.2], [-2.4, -1.7]], 0.22, 0.08);
  line(p, 3, T.WHITE, [[1.0, -4.1], [2.2, -2.9], [1.7, -1.4]], 0.22, 0.08);
}

// ---------------------------------------------------------------------------------------------- Paket A: Auenland, Alter Wald, Hügelgräberhöhen
/** Tom Bombadils Haus am Fuße der Hügelgräberhöhen mit blauem Tor, Rauch und Seerosen. */
function bombadilsHouse(p) {
  tufts(p, 0, 1.0, 9.6, 2.5);
  // Kleiner Gartenzaun links & rechts
  fence(p, -9.8, -5.2, 0.8, 1.4);
  fence(p, 5.2, 9.8, 0.8, 1.4);
  // Weiß-verputztes Steinhaus mit warmem Dach und Rauchsäule
  house(p, 0, 0.4, 9.2, 4.4, MAT.white, ROOF.gold, { rh: 3.6, win: 2, door: 0, chimney: "smoke", beams: true });
  // Blaue Haustür und leuchtendes Dachfenster
  p.group();
  shape(p, 0, T.ROOF_B, rect(-1.05, -2.55, 1.05, 0.4), 0.16);
  p.add(2, T.GOLD, oval(0.55, -1.05, 0.16, 0.16, 6));
  // Seerosen-Büschel am Wegesrand (hint an Goldbeere)
  for (const [lx, ly] of [[-7.2, 2.1], [-5.2, 2.4], [6.4, 2.2]]) {
    p.add(0, T.LEAF_D, oval(lx, ly, 0.85, 0.36, 8));
    p.add(1, T.WHITE, oval(lx, ly - 0.18, 0.34, 0.24, 6));
    p.add(2, T.GOLD, oval(lx, ly - 0.18, 0.14, 0.12, 6));
  }
  // Sonnenblumen-Beet neben dem Tor
  for (let i = 0; i < 3; i++) {
    const sx = -4.2 + i * 0.9;
    line(p, 0, T.LEAF_D, [[sx, 0.8], [sx + 0.08, -1.4]], 0.18, 0.1);
    p.add(1, T.GOLD, oval(sx + 0.08, -1.6, 0.42, 0.36, 7));
    p.add(2, T.BARK_D, oval(sx + 0.08, -1.6, 0.18, 0.15, 6));
  }
}

/** Offenes Hügelgrab mit schiefem Steintor, Nebelschwade und altem Schwert im Eingang. */
function openBarrow(p) {
  const foot = fx({ foot: { y: 1.0, len: 2.2 } });
  const mound = domeRing(0, 1.0, 9.6, 6.6, 18);
  p.add(0, T.GRASS, mound, foot);
  p.add(1, T.HILL_D, [[1.8, 1.0], [3.6, -4.6], [7.2, -3.2], [9.6, 1.0]], foot);
  p.add(1, T.GRASS_L, chaikin([[-7.2, -1.4], [-3.8, -5.2], [0.2, -5.4], [-3.4, -2.6]], 2), foot);
  tufts(p, 0, 1.2, 8.8, 1.8);
  // Schiefes Megalith-Tor in der Flanke des Hügels
  p.group();
  shape(p, 0, T.TOWER_D, [[-2.6, 1.0], [-2.2, -4.6], [2.2, -4.6], [2.6, 1.0]], 0.16); // dunkler Eingang
  shape(p, 1, T.STONE_L, [[-4.0, 1.2], [-3.5, -5.2], [-2.0, -5.0], [-2.2, 1.2]], 0.24);
  shape(p, 1, T.STONE, [[2.0, 1.2], [2.2, -5.0], [3.8, -5.2], [4.1, 1.2]], 0.24);
  shape(p, 2, T.STONE_L, [[-4.8, -4.8], [-4.2, -6.7], [4.0, -6.4], [4.9, -4.6]], 0.26); // Deckstein
  p.add(3, T.ROCK_D, [[0.8, -6.4], [4.0, -6.4], [4.9, -4.6], [0.6, -4.8]]);
  // Zerbrochener weißer Schimmer & altes Dolchschwert in der Öffnung
  p.add(2, T.MIST, chaikin([[-3.4, 0.8], [-1.6, -1.6], [1.4, -1.4], [3.8, 0.9], [1.0, 1.9], [-2.2, 1.6]], 2));
  line(p, 3, T.WHITE, [[0.2, 0.4], [-0.4, -2.6]], 0.34, 0.1);
  line(p, 3, T.GOLD, [[-1.0, -0.8], [0.7, -1.0]], 0.26, 0.22);
  // Schiefer Grabstein obenauf
  p.group();
  shape(p, 0, T.STONE, [[-0.6, -5.8], [-0.5, -9.2], [0.2, -9.9], [0.8, -9.0], [0.7, -5.8]], 0.2);
}

/** Schwarzer Reiter auf dem Ost-West-Hochweg (nur Tage 1–5 sichtbar). */
function blackRider(p) {
  tufts(p, 0, 0.8, 5.2, 1.2);
  p.group();
  // Pferd im schnaubenden Trab (dunkelbraun-schwarz mit klarem hellem Randlicht)
  for (const [x0, x1] of [[-3.4, -3.9], [-1.8, -1.1], [1.6, 2.4], [2.9, 3.8]]) {
    line(p, 0, T.INK, [[x0, -2.8], [(x0 + x1) / 2, -1.3], [x1, 0.5]], 0.62, 0.32);
  }
  shape(p, 1, T.TOWER_D, chaikin([[-3.8, -4.6], [-1.6, -5.2], [1.4, -4.9], [3.6, -5.0], [4.0, -3.0], [1.8, -2.4], [-1.6, -2.4], [-3.8, -3.2]], 2), 0.22);
  shape(p, 1, T.TOWER_D, chaikin([[2.6, -4.6], [4.2, -7.8], [5.8, -8.3], [6.6, -6.9], [5.4, -6.4], [4.4, -6.6], [3.8, -3.2]], 1), 0.22);
  line(p, 2, T.INK, [[-3.7, -4.4], [-5.2, -3.4], [-5.0, -1.5]], 0.6, 0.16); // Schweif
  // Verhüllter Nazgûl mit fliegendem Mantel (Mondlicht-Kante für Nacht-Lesbarkeit)
  p.group();
  shape(p, 0, T.INK, chaikin([[-4.8, -5.8], [-2.2, -7.6], [-0.4, -10.8], [1.1, -10.6], [1.5, -8.0], [0.2, -5.2], [-2.8, -4.6]], 2), 0.18);
  shape(p, 2, T.TOWER_M, chaikin([[-1.4, -9.8], [-0.2, -11.4], [1.0, -10.5], [0.3, -9.0]], 1), 0.16);
  line(p, 3, T.WHITE, [[-4.5, -6.0], [-1.9, -7.6], [0.1, -10.8]], 0.24, 0.1);
  line(p, 3, T.STONE_L, [[-3.4, -4.5], [2.4, -4.9], [4.6, -7.8]], 0.16, 0.08);
  p.add(3, T.LAVA, oval(0.55, -10.1, 0.16, 0.14, 6));
}

/** Gasthaus Zum Grünen Drachen in Wasserau mit Reetdach und Drachenschild. */
function greenDragon(p) {
  tufts(p, 0, 1.0, 8.6, 2.2);
  house(p, -0.8, 0.6, 9.6, 4.2, MAT.stone, ROOF.thatch, { rh: 3.4, win: 3, door: -0.2, chimney: "smoke", round: true, beams: true });
  // Wirtshaus-Galgen mit grünem Drachenschild
  p.group();
  shape(p, 0, T.BARK_D, rect(5.1, -6.6, 5.65, 0.8), 0.16);
  line(p, 0, T.BARK_D, [[5.4, -6.4], [8.2, -6.3]], 0.24, 0.18);
  shape(p, 1, T.WHITE, rect(5.9, -5.8, 8.3, -3.2), 0.18);
  p.add(2, T.PINE_D, chaikin([[6.3, -3.8], [6.6, -4.8], [7.2, -5.4], [7.9, -4.9], [7.6, -4.2], [7.1, -4.0]], 1));
  p.add(3, T.LEAF_L, chaikin([[6.5, -4.2], [6.9, -5.0], [7.5, -4.8], [7.1, -4.2]], 1));
  // Zwei kleine Bierfässer vor der Tür
  for (const bx of [-4.6, -3.5]) shape(p, 2, T.BARK_L, oval(bx, 0.4, 0.58, 0.72, 9), 0.14);
}

/** Bauer Maggots Hof: niedrige Hütte, Pilzbeet und zwei kleine Hofhunde. */
function maggotsFarm(p) {
  tufts(p, 0, 1.0, 9.0, 2.4);
  house(p, -2.4, 0.4, 7.6, 3.6, MAT.white, ROOF.thatch, { rh: 2.8, win: 2, door: 0.25, chimney: "smoke", beams: true });
  fence(p, 1.6, 8.4, 1.0, 1.1);
  // Pilzbeet mit weißen Kappen
  p.group();
  p.add(0, T.EARTH, chaikin([[2.2, 0.9], [2.4, -0.5], [7.8, -0.6], [8.0, 1.1]], 1));
  for (let i = 0; i < 6; i++) {
    const mx = 2.8 + i * 0.85, my = 0.2 + (i % 2) * 0.45;
    p.add(1, T.BARK_L, rect(mx - 0.14, my - 0.4, mx + 0.14, my + 0.1));
    shape(p, 2, T.SNOW, chaikin([[mx - 0.45, my - 0.3], [mx, my - 0.9], [mx + 0.45, my - 0.3]], 1), 0.12);
  }
  // Zwei kleine braune Hofhunde vor dem Zaun
  for (const [dx, s] of [[2.8, 1], [6.4, -1]]) {
    shape(p, 3, T.BARK_D, chaikin([[dx - 0.8 * s, 1.8], [dx - 0.4 * s, 1.1], [dx + 0.6 * s, 1.15], [dx + 0.9 * s, 0.7], [dx + 1.1 * s, 1.3], [dx + 0.5 * s, 1.9]], 1), 0.12);
  }
}

/** Der Hohe Hag: dichte dornige Grenzmauer aus Büschen mit kleinem Tunnel-Torbogen. */
function highHay(p) {
  tufts(p, 0, 1.0, 10.6, 2.0);
  p.group();
  // Dichte grüne Heckenwand links und rechts
  for (let i = 0; i < 11; i++) {
    const x = -9.6 + i * 1.92;
    if (Math.abs(x) < 1.8) continue;
    shape(p, i % 2, i % 3 === 0 ? T.PINE_D : i % 2 ? T.LEAF_D : T.LEAF_M, chaikin(blob(x, -2.0 - (i % 2) * 0.5, 1.65, 2.5, 8, p.rng, 0.16), 1), 0.2);
  }
  // Bogen-Tor mit Laterne und Holzflügel
  p.group();
  shape(p, 0, T.STONE_L, [[-2.4, 0.8], [-2.2, -5.0], [2.2, -5.0], [2.4, 0.8]], 0.22);
  shape(p, 1, T.TOWER_D, [[-1.35, 0.8], [-1.35, -3.4], [0, -4.3], [1.35, -3.4], [1.35, 0.8]], 0.14);
  line(p, 2, T.BARK_L, [[-1.1, 0.6], [-1.1, -3.1], [0, -3.9]], 0.22, 0.16);
  p.add(3, T.GLOW, oval(0, -5.3, 0.75, 0.75, 8));
  shape(p, 3, T.WINDOW, oval(0, -5.3, 0.34, 0.4, 8), 0.12);
}

/** Lichtung des Freudenfeuers am Ostrand des Alten Waldes. */
function bonfireGlade(p) {
  tufts(p, 0, 0.9, 8.2, 2.1);
  // Verbrannte Aschenstelle, weich ins Gras laufend
  p.add(0, T.ASH, chaikin(blob(0, 0.2, 4.0, 1.25, 12, p.rng, 0.14), 1), fx({ soft: true, a: 0.7 }));
  // Rundes Steinkränzchen und zwei verkohlte Stämme
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    shape(p, 1, i % 2 ? T.ROCK_M : T.STONE_L, blob(Math.cos(a) * 2.8, 0.2 + Math.sin(a) * 0.7, 0.55, 0.38, 6, p.rng, 0.2), 0.12);
  }
  line(p, 2, T.BARK_D, [[-2.0, 0.4], [2.1, -0.3]], 0.55, 0.45);
  line(p, 2, T.BARK_D, [[-1.7, -0.4], [1.8, 0.6]], 0.5, 0.4);
  // Züngelndes Feuer mit sparsamem Schein
  p.group();
  p.add(0, T.GLOW, oval(0, -1.8, 2.4, 2.2, 12));
  shape(p, 1, T.LAVA, chaikin([[-1.3, 0.1], [-1.5, -2.0], [-0.6, -4.4], [0.1, -2.8], [0.7, -4.8], [1.4, -2.2], [1.2, 0.1]], 1), 0.14);
  p.add(2, T.LAVA_H, chaikin([[-0.6, 0.0], [-0.4, -2.3], [0.2, -3.2], [0.65, -1.4], [0.55, 0.0]], 1));
  // Drei kleine alte Steinsitze im Halbkreis
  for (const sx of [-6.0, 5.8]) shape(p, 0, T.STONE, [[-0.8 + sx, 0.5], [-0.7 + sx, -0.9], [0.8 + sx, -0.9], [0.85 + sx, 0.5]], 0.16);
}

/** Sandymans Mühlenrad am Wasser mit Spritzwasser und Mehlsäcken. */
function sandymanWheel(p) {
  tufts(p, 0, 1.0, 6.2, 1.6);
  // Kleine Mühlen-Seitenwand
  p.group();
  shape(p, 0, T.STONE, rect(-4.4, -5.6, 0.4, 0.6), 0.22);
  p.add(2, T.ROCK_D, rect(-1.1, -5.6, 0.4, 0.6));
  shape(p, 2, T.ROOF_R, [[-4.8, -5.2], [-2.0, -7.8], [0.9, -5.2]], 0.2);
  p.add(3, T.WINDOW, rect(-3.5, -4.2, -2.1, -2.8));
  // Großes hölzernes Wasserrad mit Speichen
  p.group();
  p.add(0, T.INK, oval(2.2, -1.6, 3.0, 3.0, 22));
  p.add(1, T.BARK_D, oval(2.2, -1.6, 2.7, 2.7, 22));
  p.add(2, T.INK, oval(2.2, -1.6, 2.0, 2.0, 20));
  p.add(3, T.BARK_L, oval(2.2, -1.6, 0.55, 0.55, 10));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    line(p, 3, T.BARK_L, [[2.2, -1.6], [2.2 + Math.cos(a) * 2.85, -1.6 + Math.sin(a) * 2.85]], 0.22, 0.16);
  }
  // Weißer Schaum am Radfuß & zwei Mehlsäcke links
  line(p, 4, T.FOAM, [[0.1, 1.1], [2.3, 1.5], [4.7, 0.9]], 0.34, 0.12);
  shape(p, 4, T.WHITE, oval(-4.2, 0.2, 0.72, 0.85, 8), 0.14);
  shape(p, 4, T.WHITE_D, oval(-2.9, 0.4, 0.65, 0.76, 8), 0.14);
}

/** Bilbos weißes Gartentor mit rundem Pfosten und kleinem Abschiedszettel (Tage 0–30). */
function bilbosGate(p) {
  tufts(p, 0, 0.8, 6.0, 1.5);
  // Kleiner Steinpfad
  p.add(0, T.EARTH, chaikin([[-1.8, 1.2], [-1.0, -0.6], [1.0, -0.6], [1.8, 1.2]], 1), fx({ soft: true, a: 0.7 }));
  // Weiße Zaunflügel und runder Bogen
  p.group();
  for (const s of [-1, 1]) {
    shape(p, 0, T.WHITE, rect(s * 3.1 - 0.35, -4.6, s * 3.1 + 0.35, 0.8), 0.18);
    shape(p, 1, T.WHITE_D, rect(s * 3.1 - 0.5, -5.0, s * 3.1 + 0.5, -4.4), 0.14);
  }
  // Offen stehendes Tor
  shape(p, 1, T.WHITE, [[-2.7, -3.4], [-0.4, -3.2], [-0.4, 0.4], [-2.7, 0.6]], 0.16);
  for (const y of [-2.4, -1.2]) line(p, 2, T.BARK_D, [[-2.7, y], [-0.4, y + 0.1]], 0.14);
  // Kleiner Pergamentzettel am rechten Pfosten
  shape(p, 2, T.GOLD, rect(2.55, -3.4, 3.65, -2.0), 0.12);
  line(p, 3, T.INK, [[2.75, -2.9], [3.45, -2.9]], 0.1);
  line(p, 3, T.INK, [[2.75, -2.5], [3.35, -2.5]], 0.1);
  // Blumenkübel links und rechts
  for (const tx of [-4.4, 4.4]) {
    shape(p, 1, T.ROOF_RD, [[tx - 0.6, -0.4], [tx + 0.6, -0.4], [tx + 0.45, 0.8], [tx - 0.45, 0.8]], 0.14);
    p.add(2, T.LEAF_M, oval(tx, -0.9, 0.65, 0.5, 8));
    p.add(3, T.ROOF_R, oval(tx - 0.25, -1.0, 0.22, 0.2, 6));
    p.add(3, T.GOLD, oval(tx + 0.25, -0.85, 0.2, 0.18, 6));
  }
}

/** Gildors verlassenes Elbenlager im Wald über den Grünen Hügeln (Geheimnis 2). */
function gildorsCamp(p) {
  tufts(p, 0, 0.8, 5.6, 1.7);
  // Verglimmender Kreis mit hellem Sternenschein
  p.add(0, T.ASH, chaikin(blob(0, 0.2, 2.8, 1.0, 10, p.rng, 0.15), 1), fx({ soft: true, a: 0.65 }));
  p.add(1, T.GLOW, oval(0, -0.5, 1.6, 1.2, 10));
  p.add(2, T.WHITE, oval(0, -0.1, 0.65, 0.35, 8));
  // Kleine schlanke Elbenlaterne an einem krummen Zweig
  line(p, 0, T.BARK_D, [[3.4, 0.8], [3.1, -3.2], [1.9, -4.4]], 0.34, 0.14);
  p.add(1, T.GLOW, oval(1.9, -3.7, 0.85, 0.85, 10));
  shape(p, 2, T.WHITE, [[1.9, -4.3], [2.28, -3.7], [1.9, -3.1], [1.52, -3.7]], 0.14);
  // Gefallene goldene Herbstblätter ringsum
  for (let i = 0; i < 6; i++) {
    const lx = -3.8 + i * 1.45, ly = 0.5 + (p.rng() - 0.5) * 0.9;
    p.add(2, i % 2 ? T.GOLD : T.MALL_L, oval(lx, ly, 0.42, 0.24, 6));
  }
  // Vergessener heller Wanderstab
  line(p, 2, T.WHITE_D, [[-3.8, 0.6], [-1.8, -3.8]], 0.22, 0.14);
}

// ---------------------------------------------------------------------------------------------- Paket B: Bree, Mückenwasser, Wetterberge, Trollhöhen, Bruchtal
/** Die Flut an der Furt des Bruinen: schäumende Wasserwand in Gestalt weißer Pferde (Tage 26–29). */
function bruinenFlood(p) {
  for (let i = 0; i < 6; i++) {
    const wx = -11 + i * 4.4, wy = 1.6 + (p.rng() - 0.5) * 1.4;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.8, wy], [wx, wy - 0.35], [wx + 1.8, wy + 0.15]], 0.36, 0.08);
  }
  // Schäumende Welle als Basis
  p.group();
  shape(p, 0, T.WATER, chaikin([[-13, 1.4], [-10, -2.6], [-5, -3.2], [2, -2.4], [8, -3.5], [12.5, -1.2], [13.5, 1.8]], 2), 0.24);
  p.add(2, T.WATER_L, chaikin([[-11, 0.4], [-7, -2.4], [-1, -2.0], [6, -2.8], [11.5, -0.4], [10.8, 1.2], [-9, 1.2]], 2));
  // Drei aufbäumende Pferdeköpfe aus Gischt
  for (const [hx, hy, s] of [[-6.8, -1.8, 0.95], [0.2, -2.8, 1.15], [7.0, -1.9, 0.92]]) {
    const q = (dx, dy) => [hx + dx * s, hy + dy * s];
    shape(p, 3, T.WHITE, chaikin([q(-3.2, 2.2), q(-2.8, -2.6), q(-1.0, -6.2), q(1.4, -7.2), q(3.8, -5.0), q(3.0, -3.8), q(1.2, -4.6), q(0.4, -2.2), q(1.6, 2.2)], 2), 0.22);
    p.add(5, T.FOAM, chaikin([q(-2.6, -2.0), q(-1.6, -5.8), q(0.2, -6.8), q(-0.2, -4.2)], 1));
    line(p, 5, T.WATER_L, [q(-3.4, -2.6), q(-1.6, -6.2), q(-2.2, -7.6)], 0.55, 0.14); // Mähne
    p.add(6, T.WATER, oval(...q(1.6, -5.5), 0.24 * s, 0.2 * s, 6));
  }
}

/** Verborgenes Waldläuferlager südlich des Grünwegs (frei ergänzt). */
function rangerCamp(p) {
  tufts(p, 0, 0.9, 7.6, 2.0);
  // Verdeckte Feuerstelle mit schwacher Glut
  p.add(0, T.ASH, chaikin(blob(0, 0.4, 2.4, 0.9, 10, p.rng, 0.15), 1), fx({ soft: true, a: 0.7 }));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    shape(p, 1, T.ROCK_D, oval(Math.cos(a) * 1.9, 0.4 + Math.sin(a) * 0.5, 0.42, 0.28, 6), 0.1);
  }
  p.add(2, T.GLOW, oval(0, -0.1, 0.9, 0.7, 8));
  p.add(3, T.LAVA, oval(0, 0.15, 0.35, 0.24, 6));
  // Provisorisches Zelt / gespannter dunkler Mantel zwischen Stöcken
  p.group();
  line(p, 0, T.BARK_D, [[-6.2, 1.0], [-4.8, -5.8]], 0.36, 0.2);
  line(p, 0, T.BARK_D, [[-0.4, 1.0], [-1.8, -5.8]], 0.36, 0.2);
  shape(p, 1, T.PINE_D, chaikin([[-7.4, 0.8], [-5.2, -5.6], [-1.8, -5.4], [-3.8, 0.9]], 1), 0.22);
  p.add(2, T.MIRK_D, [[-5.0, -5.2], [-3.2, -5.2], [-3.8, 0.9], [-5.4, 0.8]]);
  // Angelehnter Köcher & Bogen
  line(p, 2, T.BARK, [[4.6, 0.6], [3.4, -5.6]], 0.26, 0.14);
  line(p, 3, T.WHITE_D, [[4.6, 0.6], [3.4, -5.6]], 0.08, 0.08);
  shape(p, 2, T.BARK_D, rect(5.2, -2.6, 6.2, 0.8), 0.14);
  for (const fx0 of [5.4, 5.7, 6.0]) line(p, 3, T.WHITE, [[fx0, -2.6], [fx0 + 0.2, -3.9]], 0.12, 0.06);
}

/** Wirtshausschild des Tänzelnden Ponys in Bree auf geschmiedetem Ausleger. */
function ponySign(p) {
  tufts(p, 0, 0.8, 3.6, 1.0);
  shape(p, 0, T.BARK_D, rect(-3.8, -8.8, -3.0, 0.8), 0.2);
  line(p, 1, T.INK, [[-3.1, -8.1], [3.2, -8.1]], 0.36, 0.24);
  line(p, 1, T.INK, [[-3.0, -6.2], [-0.4, -8.1]], 0.22, 0.16);
  // Hängende Kettchen und goldenes Schild
  for (const cx of [-1.2, 2.2]) p.add(2, T.INK, rect(cx - 0.08, -8.1, cx + 0.08, -6.8));
  shape(p, 2, T.GOLD, [[-1.9, -6.9], [2.9, -6.9], [2.9, -2.9], [0.5, -1.6], [-1.9, -2.9]], 0.24);
  p.add(4, T.GOLD_D, [[1.4, -6.8], [2.8, -6.8], [2.8, -3.0], [0.5, -1.7], [0.8, -4.4]]);
  // Steigendes weißes Pony in der Mitte
  shape(p, 5, T.WHITE, chaikin([[-0.8, -3.2], [-0.4, -4.6], [0.2, -5.8], [1.4, -6.2], [1.9, -5.2], [1.1, -4.9], [0.9, -4.2], [1.8, -3.5], [1.1, -3.2], [0.4, -3.8], [-0.2, -2.9]], 1), 0.14);
}

/** Schiefe Torfhütte in den Mückenwassermooren. */
function midgewaterHut(p) {
  tufts(p, 0, 0.9, 7.2, 2.0, T.MIRK_M);
  p.add(0, T.WATER, chaikin([[-6.4, 1.4], [-2.2, 1.0], [2.8, 1.7], [6.6, 1.1], [4.0, 2.3], [-4.8, 2.2]], 1), fx({ soft: true, a: 0.6 }));
  house(p, 0, 0.4, 6.4, 3.0, MAT.darkwood, ROOF.thatch, { rh: 3.1, win: 1, door: -0.25, lit: false });
  // Rohrkolben links und rechts
  for (const rx of [-5.8, -4.7, 4.9, 5.9]) {
    line(p, 2, T.LEAF_D, [[rx, 1.4], [rx + (rx > 0 ? 0.3 : -0.3), -2.4]], 0.18, 0.08);
    p.add(3, T.BARK_D, oval(rx + (rx > 0 ? 0.25 : -0.25), -2.0, 0.28, 0.58, 6));
  }
}

/** Verlassenes Lagerfeuer der Ringgeister unterhalb der Wetterspitze (Tage 12–16, Spur Station 4). */
function weathertopCamp(p) {
  tufts(p, 0, 0.8, 6.4, 1.8);
  rubble(p, 0, 0.6, 5.2, 7, MAT.grey);
  p.add(0, T.ASH, chaikin(blob(0, 0.3, 3.2, 1.1, 10, p.rng, 0.16), 1), fx({ soft: true, a: 0.72 }));
  // Kalte verglimmende Glut und zwei zerbrochene Mauerstücke
  p.add(1, T.GLOW, oval(0, -0.3, 1.3, 0.9, 10));
  p.add(2, T.LAVA, oval(0, 0.05, 0.48, 0.26, 7));
  shape(p, 0, T.ROCK_M, [[-5.6, 0.7], [-5.4, -3.2], [-3.8, -4.2], [-2.8, -2.1], [-3.2, 0.7]], 0.22);
  shape(p, 0, T.TOWER_M, [[3.0, 0.7], [3.2, -2.6], [4.9, -3.5], [5.8, -1.8], [5.4, 0.7]], 0.22);
  // Schmale dunkle Klinge im Boden & zerrissener schwarzer Fetzen
  line(p, 3, T.INK, [[-1.6, 0.4], [-2.4, -2.8]], 0.26, 0.08);
  line(p, 3, T.WHITE_D, [[-2.0, -0.2], [-2.3, -2.5]], 0.1, 0.04);
  shape(p, 3, T.TOWER_D, chaikin([[1.6, -2.0], [3.2, -3.0], [2.8, -0.6], [1.4, -0.8]], 1), 0.12);
}

/** Elronds Ratsrund in Bruchtal: lichte Marmorterrasse mit Bogenbrüstung und Herbstlaub. */
function rivendellCouncil(p) {
  // Weiches Herbstblatt-Polster statt hartem Sockel
  for (let i = 0; i < 6; i++) p.add(0, i % 2 ? T.GOLD : T.MALL_L, oval(-6.6 + i * 2.6, 1.2 + (p.rng() - 0.5) * 0.6, 0.7, 0.3, 6));
  // Helle geschwungene Elbenterrasse
  p.group();
  const base = chaikin([[-7.8, 0.9], [-6.6, -1.0], [6.6, -1.0], [7.8, 0.9], [0, 1.8]], 2);
  shape(p, 0, T.WHITE, base, 0.22);
  p.add(2, T.WHITE_D, chaikin([[-7.2, 0.6], [0, 1.5], [7.2, 0.6], [5.8, 1.4], [-5.8, 1.4]], 1));
  // Ring aus elf geschnitzten Holzstühlen um einen flachen Tisch
  shape(p, 3, T.STONE_L, oval(0, -0.5, 2.5, 0.85, 16), 0.16);
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI, sx = -Math.cos(a) * 4.8, sy = -0.3 - Math.sin(a) * 1.4;
    shape(p, 2 + (i > 4 ? 1 : 0), T.BARK_L, rect(sx - 0.34, sy - 1.5, sx + 0.34, sy), 0.12);
  }
  // Schlanke Elbenbögen im Hintergrund
  p.group();
  for (const ax of [-6.0, 0.0, 6.0]) shape(p, 0, T.WHITE, rect(ax - 0.42, -5.8, ax + 0.42, -1.0), 0.18);
  line(p, 1, T.WHITE, [[-6.0, -5.6], [-3.0, -7.8], [0.0, -5.6], [3.0, -7.8], [6.0, -5.6]], 0.72, 0.62);
  line(p, 2, T.GOLD, [[-6.0, -5.6], [-3.0, -7.8], [0.0, -5.6], [3.0, -7.8], [6.0, -5.6]], 0.18, 0.18);
  // Goldene Herbstkrone seitlich
  p.add(3, T.GOLD_D, chaikin(blob(-6.8, -5.8, 2.6, 2.0, 8, p.rng, 0.18), 1));
  p.add(4, T.GOLD, chaikin(blob(-7.4, -6.5, 1.7, 1.3, 7, p.rng, 0.16), 1));
}

/** Verborgene Trollhöhle in den Trollhöhen mit Kessel, angelehnter Holztür und Goldglanz. */
function trollCave(p) {
  tufts(p, 0, 1.0, 8.6, 2.0);
  rubble(p, 0, 0.9, 6.8, 7, MAT.grey);
  // Felswand mit dunklem Höhlenschlund
  p.group();
  const rock = chaikin([[-8.6, 1.0], [-7.4, -4.8], [-3.0, -8.2], [3.2, -7.9], [7.8, -4.2], [8.8, 1.0]], 1);
  shape(p, 0, T.ROCK_M, rock, 0.28);
  p.add(2, T.ROCK_D, chaikin([[1.6, -7.7], [3.2, -7.9], [7.8, -4.2], [8.8, 1.0], [1.4, 1.0]], 1));
  shape(p, 2, T.TOWER_D, [[-3.1, 1.0], [-2.8, -3.0], [-0.4, -5.0], [2.4, -3.6], [2.9, 1.0]], 0.18);
  // Angeworfene Holztür rechts, schimmernder Schatz & eiserner Kessel davor
  shape(p, 3, T.BARK, [[2.2, 0.8], [3.4, -2.8], [5.4, -2.2], [4.2, 1.0]], 0.18);
  p.add(4, T.GOLD, chaikin([[-1.8, 0.8], [-0.6, -0.3], [1.2, -0.1], [2.0, 0.9]], 1));
  shape(p, 4, T.TOWER_D, oval(-4.2, 0.3, 1.5, 1.15, 12), 0.18);
  p.add(5, T.INK, oval(-4.2, -0.5, 1.15, 0.36, 10));
}

/** Verfallener Arnor-Wachturm auf dem Nordkamm der Wetterberge. */
function weatherHillsPost(p) {
  tufts(p, 0, 1.0, 6.2, 1.8);
  rubble(p, 0, 0.9, 5.2, 8, MAT.stone);
  shape(p, 0, T.STONE_L, [[-2.8, 0.9], [-2.4, -7.4], [-1.0, -8.8], [0.2, -6.9], [1.4, -8.0], [2.5, -5.4], [2.8, 0.9]], 0.24);
  p.add(2, T.ROCK_D, [[0.5, -7.2], [1.4, -8.0], [2.5, -5.4], [2.8, 0.9], [0.6, 0.9]]);
  p.add(3, T.TOWER_D, [[-0.8, 0.9], [-0.8, -2.4], [0.0, -3.2], [0.8, -2.4], [0.8, 0.9]]);
  for (let i = 0; i < 3; i++) line(p, 3, T.HATCH, [[-2.0, -1.5 - i * 1.8], [0.2, -1.5 - i * 1.8]], 0.14);
}

/** Verfallener Königsbogen / Grabmal von Fornost Erain. */
function fornostTomb(p) {
  tufts(p, 0, 1.0, 7.6, 2.0);
  rubble(p, 0, 0.9, 6.4, 8, MAT.white);
  p.group();
  for (const s of [-1, 1]) shape(p, 0, s < 0 ? T.WHITE : T.WHITE_D, rect(s * 3.8 - 0.75, -6.6, s * 3.8 + 0.75, 0.9), 0.22);
  shape(p, 1, T.STONE_L, [[-5.0, -6.4], [-3.8, -8.4], [3.6, -8.2], [4.9, -6.4]], 0.22);
  // Kleiner Steinsarkophag im Bogen
  shape(p, 2, T.STONE_L, [[-2.0, 0.8], [-1.8, -1.6], [1.8, -1.6], [2.0, 0.8]], 0.2);
  line(p, 3, T.GOLD_D, [[-1.0, -1.0], [0.0, -1.9], [1.0, -1.0]], 0.22, 0.16); // verblichene Krone
}

/** Elbenlaternen am Wasserfallweg von Bruchtal. */
function elvenLanterns(p) {
  tufts(p, 0, 0.8, 5.2, 1.4);
  // Geschwungener weißer Astbogen mit zwei leuchtenden Sternenlaternen
  line(p, 0, T.WHITE, [[-3.6, 0.8], [-2.8, -5.0], [0.0, -7.2], [2.8, -5.0], [3.6, 0.8]], 0.56, 0.42);
  line(p, 1, T.GOLD, [[-2.8, -5.0], [0.0, -7.2], [2.8, -5.0]], 0.16, 0.16);
  for (const [lx, ly] of [[-2.2, -3.5], [2.2, -3.5]]) {
    line(p, 2, T.INK, [[lx, -5.2], [lx, ly - 0.6]], 0.12);
    p.add(2, T.GLOW, oval(lx, ly, 1.25, 1.25, 10));
    shape(p, 3, T.WINDOW, [[lx, ly - 0.85], [lx + 0.52, ly], [lx, ly + 0.85], [lx - 0.52, ly]], 0.16);
  }
  p.add(4, T.GOLD, chaikin(blob(0.0, -7.2, 1.8, 1.0, 7, p.rng, 0.2), 1));
}

/** Elbenschmiede in Bruchtal: das Neuschmieden von Andúril (Tage 80–96). */
function andurilForge(p) {
  tufts(p, 0, 0.8, 5.8, 1.5);
  shape(p, 0, T.ROCK_D, [[-3.2, 0.8], [-2.6, -2.6], [2.6, -2.6], [3.2, 0.8]], 0.22);
  p.add(1, T.GLOW, oval(-1.6, -2.2, 1.8, 1.6, 10));
  shape(p, 2, T.LAVA, chaikin([[-2.6, -2.2], [-2.2, -4.6], [-1.3, -3.8], [-0.8, -5.2], [-0.4, -2.2]], 1), 0.12);
  // Amboss mit hell schimmernder Klinge
  shape(p, 2, T.TOWER_D, [[0.4, -0.6], [1.4, -0.6], [1.2, -2.0], [3.8, -2.0], [4.2, -2.8], [0.2, -2.8]], 0.2);
  line(p, 3, T.WHITE, [[-0.6, -3.0], [3.8, -3.0]], 0.34, 0.12); // leuchtende Klinge
  line(p, 4, T.GOLD, [[0.1, -3.7], [0.1, -2.3]], 0.22, 0.22); // Parierstange
}

/** Bandobras „Bullenrasslers“ Gedenkstein und Eichenkeule bei Grünfeld (Geheimnis 3). */
function bullroarerClub(p) {
  tufts(p, 0, 0.8, 5.0, 1.5);
  shape(p, 0, T.STONE_L, [[-1.6, 0.7], [-1.4, -3.6], [0.0, -4.8], [1.3, -3.4], [1.5, 0.7]], 0.22);
  p.add(2, T.ROCK_D, [[0.2, -4.5], [1.3, -3.4], [1.5, 0.7], [0.2, 0.7]]);
  // Große angelehnte Eichenkeule
  line(p, 3, T.INK, [[-3.2, 0.7], [-0.8, -4.6]], 0.48, 0.96);
  line(p, 4, T.BARK, [[-3.2, 0.7], [-0.8, -4.6]], 0.28, 0.68);
  // Winziges Loch im Rasen mit weißem Kügelchen
  p.add(2, T.INK, oval(3.1, 0.55, 0.65, 0.28, 8));
  p.add(3, T.WHITE, oval(2.2, 0.1, 0.28, 0.24, 6));
}

// ---------------------------------------------------------------------------------------------- Weitere Streu-Elemente: Bruchtal/Trollhöhen & Mückenwasser
/** Dichte Herbstbuchen- und Kiefernhaine für Bruchtal, Trollhöhen, Chetwald & Eryn Vorn (8 Gruppen-Varianten). */
function autumnWoodsGrove(p, v) {
  const kind = v % 8;
  const pine = (px, h, w) => {
    line(p, 0, T.BARK_D, [[px, 0.5], [px, -h * 0.45]], 0.6, 0.24);
    for (let t = 0; t < 3; t++) {
      const y = -h * 0.92 + t * (h * 0.24), ww = w * (0.62 + t * 0.26);
      shape(p, 1 + t, t === 2 ? T.PINE_D : t === 1 ? T.PINE_M : T.PINE_L, [[px, y - h * 0.26], [px + ww, y + h * 0.12], [px - ww, y + h * 0.12]], 0.15);
    }
  };
  const beech = (bx, h, rx, body, hi) => {
    line(p, 0, T.BARK_D, [[bx, 0.5], [bx, -h * 0.42]], 0.72, 0.28);
    shape(p, 1, body, chaikin(blob(bx, -h * 0.58, rx, rx * 0.72, 8, p.rng, 0.16), 1), 0.18);
    p.add(3, hi, chaikin(blob(bx - rx * 0.28, -h * 0.7, rx * 0.55, rx * 0.44, 6, p.rng, 0.14), 1));
  };
  if (kind < 3) { // Herbstbuchen-Gruppe (keine einsamen Lollipop-Bäume!)
    beech(-2.6, 5.2, 2.3, kind === 1 ? T.ROOF_RD : T.GOLD_D, kind === 1 ? T.ROOF_R : T.GOLD);
    beech(2.4, 4.8, 2.2, T.LEAF_Y, T.MALL_L);
    beech(0.0, 6.2, 2.6, kind === 2 ? T.LEAF_D : T.GOLD_D, kind === 2 ? T.LEAF_L : T.GOLD);
  } else if (kind < 6) { // Dichte Kiefern- & Herbstbuchengruppe
    pine(-2.5, 6.2, 2.0);
    pine(2.4, 5.8, 1.9);
    beech(0.1, 4.9, 2.4, kind === 4 ? T.ROOF_R : T.GOLD_D, T.GOLD);
  } else if (kind === 6) { // Moosiger Fels + zwei Kiefern dahinter
    pine(-2.1, 6.0, 1.9);
    pine(2.2, 5.4, 1.8);
    shape(p, 3, T.ROCK_M, chaikin([[-1.9, 0.6], [-1.5, -1.5], [0.4, -2.0], [1.9, -1.0], [2.0, 0.6]], 1), 0.18);
    p.add(4, T.GOLD, oval(-0.6, -1.0, 0.8, 0.42, 6));
  } else { // Lichte Birken- & Kieferngruppe
    pine(2.0, 6.0, 2.0);
    for (const [bx, body, hi] of [[-2.4, T.MALL_L, T.GOLD], [-0.4, T.LEAF_M, T.LEAF_L]]) {
      line(p, 0, T.WHITE_D, [[bx, 0.5], [bx + 0.15, -3.4]], 0.42, 0.18);
      shape(p, 1, body, chaikin(blob(bx, -3.8, 1.85, 1.45, 7, p.rng, 0.16), 1), 0.16);
      p.add(3, hi, oval(bx - 0.5, -4.2, 0.9, 0.65, 6));
    }
  }
}

/** Mückenwassermoore: Schilf, Rohrkolben, Moorpfützen und blasses Wollgras (hellere Spitzen für Nacht). */
function midgewaterReeds(p, v) {
  const kind = v % 8;
  if (kind < 3) {
    for (let i = -1; i <= 1; i++) {
      const x = i * 1.15, h = 2.6 + (i === 0 ? 0.9 : 0);
      line(p, 0, T.LEAF_M, [[x, 0.6], [x + i * 0.35, -h]], 0.22, 0.09);
      p.add(1, T.BARK, oval(x + i * 0.28, -h + 0.55, 0.28, 0.65, 6));
    }
  } else if (kind < 5) {
    p.add(0, T.WATER_L, chaikin(blob(0, 0.2, 2.8, 0.9, 10, p.rng, 0.18), 1), fx({ soft: true, a: 0.72 }));
    for (let i = -2; i <= 2; i += 2) line(p, 1, T.LEAF_L, [[i * 0.9, 0.4], [i * 1.0, -1.6]], 0.2, 0.06);
  } else if (kind < 7) {
    for (let i = 0; i < 3; i++) {
      const x = -1.2 + i * 1.2, h = 1.9 + p.rng() * 0.7;
      line(p, 0, T.LEAF_M, [[x, 0.5], [x + (i - 1) * 0.3, -h]], 0.18, 0.07);
      p.add(1, T.WHITE, oval(x + (i - 1) * 0.3, -h, 0.34, 0.3, 6));
    }
  } else {
    line(p, 0, T.BARK, [[-2.0, 0.6], [0.0, -0.7], [1.9, 0.2]], 0.48, 0.2);
    p.add(1, T.LEAF_L, oval(-0.2, -0.7, 0.75, 0.34, 6));
  }
}

// ---------------------------------------------------------------------------------------------- Paket C: Lindon, Blaue Berge, Eregion, Dunland, Minhiriath, Angmar, Forochel
/** Weißes Elben-Schwanenschiff im Golf von Lhûn (ohne eigenen Teich). */
function lhunSwanShip(p) {
  for (let i = 0; i < 6; i++) {
    const wx = -11 + i * 4.4, wy = 1.9 + (p.rng() - 0.5) * 1.1;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.6, wy], [wx, wy - 0.25], [wx + 1.5, wy + 0.1]], 0.22, 0.06);
  }
  p.group();
  const hull = chaikin([[-10.4, -2.0], [-8.8, 1.5], [4.6, 1.6], [8.8, -1.6], [10.8, -5.8], [9.9, -6.9], [8.0, -5.8], [6.4, -3.2], [2.4, -1.8], [-6.6, -1.5], [-8.8, -3.2]], 1);
  shape(p, 0, T.WHITE, hull, 0.28);
  p.add(2, T.WHITE_D, chaikin([[-8.6, 0.2], [4.4, 1.4], [8.2, -1.5], [6.0, -0.4], [-6.6, -0.3]], 1));
  p.add(2, T.GOLD, [[-8.8, -1.5], [6.2, -1.7], [6.2, -1.1], [-8.8, -0.9]]); // feine Goldleiste
  // Hoher Mast mit geblähtem weißem Segel
  p.group();
  shape(p, 0, T.BARK_L, rect(-0.35, -16.0, 0.35, -1.5), 0.18);
  shape(p, 1, T.WHITE, chaikin([[0.2, -15.2], [6.8, -10.8], [5.8, -3.4], [0.2, -3.0], [1.6, -8.8]], 2), 0.22);
  p.add(3, T.WHITE_D, chaikin([[3.2, -12.6], [6.6, -10.6], [5.6, -3.6], [3.0, -3.4]], 1));
  shape(p, 1, T.ROOF_B, chaikin([[-0.4, -13.6], [-4.8, -7.8], [-3.8, -3.4], [-0.4, -3.2]], 1), 0.2); // blaues Vorsegel (Kontrast in Papier!)
  line(p, 3, T.GOLD, [[0.1, -15.9], [2.6, -16.4], [1.8, -15.4], [0.1, -15.2]], 0.22, 0.14);
}

/** Schneemenschen-Lager der Lossoth am Kap von Forochel. */
function lossothCamp(p) {
  tufts(p, 0, 1.0, 9.5, 2.0, T.SNOW_S);
  // Drei Schneehütten (Iglus) mit dunklem Eingang & Schatten
  for (const [ix, rx, ry] of [[-6.8, 3.6, 2.9], [1.0, 4.4, 3.6], [7.6, 3.0, 2.5]]) {
    const dome = domeRing(ix, 0.8, rx, ry, 14);
    shape(p, 0, T.SNOW, dome, 0.22);
    p.add(2, T.SNOW_S, [[ix + rx * 0.18, 0.8], [ix + rx * 0.45, 0.8 - ry * 0.85], [ix + rx, 0.8]]);
    p.add(3, T.TOWER_D, [[ix - 0.85, 0.8], [ix - 0.75, -0.7], [ix + 0.75, -0.7], [ix + 0.85, 0.8]]);
  }
  // Kleines Lagerfeuer & Schlitten vorn
  p.add(3, T.GLOW, oval(-2.4, 1.2, 1.2, 0.9, 10));
  p.add(4, T.LAVA, chaikin([[-2.9, 1.4], [-2.5, -0.4], [-1.9, 1.4]], 1));
  line(p, 3, T.BARK_D, [[3.2, 1.8], [7.8, 1.5], [8.5, 0.9]], 0.34, 0.2);
}

/** Monumentales Zwergentor in den Blauen Bergen (Ered Luin). */
function blueMountainsHall(p) {
  tufts(p, 0, 1.0, 10.6, 2.0, T.PINE_D);
  // Blaugraue Schiefer-Felswand (gestaffelt und kantig — typisch Ered Luin)
  p.group();
  const cliff = [[-11.2, 1.0], [-10.0, -7.8], [-5.2, -13.6], [0.4, -15.2], [5.8, -13.0], [10.2, -6.8], [11.4, 1.0]];
  shape(p, 0, T.ROOF_B, cliff, 0.3);
  p.add(2, T.ROOF_BD, [[0.6, -15.1], [5.8, -13.0], [10.2, -6.8], [11.4, 1.0], [1.8, 1.0]]);
  p.add(2, T.STONE_L, [[-9.4, -6.8], [-5.2, -13.6], [-1.2, -14.5], [-4.8, -7.2]]);
  // Geometrisches Zwergentor mit Pfeilern, Runenband und zwei Laternen
  p.group();
  shape(p, 0, T.STONE_L, [[-5.6, 1.0], [-5.6, -7.4], [5.6, -7.4], [5.6, 1.0]], 0.26);
  shape(p, 1, T.TOWER_D, [[-3.1, 1.0], [-3.1, -5.0], [0.0, -6.2], [3.1, -5.0], [3.1, 1.0]], 0.18);
  for (const x of [-4.4, 4.4]) shape(p, 2, T.ROOF_BD, rect(x - 0.55, -7.4, x + 0.55, 1.0), 0.16);
  line(p, 3, T.GOLD, [[-5.2, -7.9], [5.2, -7.9]], 0.28, 0.28);
  for (const lx of [-4.4, 4.4]) {
    p.add(3, T.GLOW, oval(lx, -3.4, 0.85, 0.85, 8));
    p.add(4, T.WINDOW, rect(lx - 0.28, -3.8, lx + 0.28, -3.0));
  }
  // Zwei kleine Gebirgskifern links und rechts
  for (const tx of [-8.8, 8.8]) shape(p, 3, T.PINE_D, [[tx, -4.6], [tx + 1.8, 1.0], [tx - 1.8, 1.0]], 0.16);
}

/** Ruinen einer Elbenschmiede in Eregion (Gwaith-i-Mírdain). */
function eregionForge(p) {
  tufts(p, 0, 1.0, 8.4, 2.1);
  rubble(p, 0, 0.9, 6.8, 8, MAT.white);
  p.group();
  for (const [x, h] of [[-5.4, 7.6], [-1.2, 9.4], [3.2, 6.0]]) shape(p, 0, T.WHITE, rect(x - 0.75, 0.9 - h, x + 0.75, 0.9), 0.2);
  line(p, 1, T.WHITE_D, [[-5.4, -6.6], [-3.3, -9.2], [-1.2, -8.4]], 0.65, 0.55); // gebrochener Spitzbogen
  // Kalte Schmiede-Esse und Stechpalme (Symbol Eregions!)
  shape(p, 2, T.ROCK_D, [[-3.6, 0.9], [-3.2, -2.0], [0.6, -2.0], [1.0, 0.9]], 0.2);
  p.add(3, T.PINE_D, chaikin(blob(5.4, -1.2, 2.2, 1.8, 8, p.rng, 0.2), 1));
  for (const [hx, hy] of [[4.8, -1.5], [5.8, -0.8], [5.2, -0.6]]) p.add(4, T.ROOF_R, oval(hx, hy, 0.22, 0.2, 6));
}

/** Kleiner Weiler der Dunländer aus Holz, Stein und Torfdächern. */
function dunlandHamlet(p) {
  tufts(p, 0, 1.0, 10.0, 2.2);
  house(p, -4.6, 0.6, 6.2, 2.8, MAT.grey, ROOF.thatch, { rh: 2.6, win: 1, door: 0.2, lit: false });
  house(p, 3.8, 0.8, 7.0, 3.0, MAT.darkwood, ROOF.thatch, { rh: 2.9, win: 2, door: -0.25, chimney: "smoke" });
  fence(p, -9.4, -1.2, 1.2, 1.1);
  // Niedrige Trockensteinmauer rechts
  shape(p, 2, T.ROCK_D, [[7.6, 1.0], [8.0, -0.5], [10.4, -0.4], [10.8, 1.1]], 0.16);
}

/** Schlankes altes Boot auf dem Abendrotsee (Nenuial) bei Annúminas (ohne eigenen Teich). */
function nenuialBoat(p) {
  for (let i = 0; i < 6; i++) {
    const wx = -8 + i * 3.2, wy = 1.4 + (p.rng() - 0.5) * 1.1;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.3, wy], [wx, wy - 0.2], [wx + 1.2, wy + 0.08]], 0.18, 0.05);
  }
  p.group();
  const hull = chaikin([[-7.2, -1.4], [-5.2, 1.1], [4.4, 1.1], [7.2, -1.8], [6.4, -2.3], [4.0, -0.2], [-4.8, -0.2], [-6.5, -1.9]], 1);
  shape(p, 0, T.BARK_L, hull, 0.24);
  p.add(2, T.BARK_D, [[-5.0, 0.2], [4.3, 1.0], [6.2, -0.7], [-4.6, 0.1]]);
  // Eingezogener Mast & kleines weiß-goldenes Wimpelchen
  shape(p, 2, T.BARK_D, rect(-0.24, -8.8, 0.24, -0.2), 0.14);
  shape(p, 3, T.WHITE, [[0.18, -8.5], [3.6, -5.2], [3.0, -1.4], [0.18, -1.2]], 0.18);
  line(p, 4, T.GOLD, [[0.2, -8.6], [2.4, -8.9], [1.6, -8.0]], 0.2, 0.12);
}

/** Zerbrochene Brücke von Tharbad im Gwathló (ohne eigenen Teich). */
function tharbadBrokenBridge(p) {
  for (let i = 0; i < 7; i++) {
    const wx = -10.5 + i * 3.5, wy = 1.6 + (p.rng() - 0.5) * 1.4;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.5, wy], [wx, wy - 0.25], [wx + 1.4, wy + 0.1]], 0.22, 0.06);
  }
  p.group();
  // Linker eingestürzter Steinbogen
  shape(p, 0, T.STONE_L, [[-11.2, 1.2], [-11.2, -5.0], [-4.2, -5.4], [-2.2, -3.4], [-3.8, 1.2], [-5.2, 1.2], [-5.6, -2.6], [-8.8, -2.6], [-9.4, 1.2]], 0.24);
  // Rechter Pfeilerstumpf
  shape(p, 0, T.STONE, [[3.4, 1.2], [2.8, -3.2], [4.6, -5.2], [11.2, -4.8], [11.2, 1.2], [9.4, 1.2], [8.8, -2.4], [5.8, -2.4], [5.2, 1.2]], 0.24);
  p.add(2, T.ROCK_D, [[7.8, -4.8], [11.2, -4.8], [11.2, 1.2], [9.4, 1.2], [8.8, -2.4], [7.8, -2.4]]);
  // Schäumende Strömung in der Lücke
  line(p, 3, T.FOAM, [[-2.6, 0.8], [0.0, 1.6], [2.8, 0.6]], 0.38, 0.12);
}

/** Schwarm schwarzer Crebain am Himmel über Eregion (Tage 105–111, heller Saum für Nacht). */
function crebainFlock(p) {
  const birds = [[-4.2, -5.4, 1.0], [-1.8, -6.9, 1.15], [1.2, -6.0, 1.05], [3.6, -4.6, 0.9], [-2.6, -3.5, 0.85], [0.6, -3.8, 1.1], [2.8, -2.2, 0.8], [-0.4, -1.8, 0.78]];
  for (const [bx, by, s] of birds) {
    line(p, 0, T.STONE_L, [[bx - 1.55 * s, by + 0.28 * s], [bx - 0.55 * s, by - 0.8 * s], [bx, by - 0.05 * s], [bx + 0.6 * s, by - 0.8 * s], [bx + 1.6 * s, by + 0.28 * s]], 0.28 * s, 0.08 * s);
    line(p, 1, T.INK, [[bx - 1.5 * s, by + 0.4 * s], [bx - 0.55 * s, by - 0.65 * s], [bx, by + 0.1 * s], [bx + 0.6 * s, by - 0.65 * s], [bx + 1.55 * s, by + 0.4 * s]], 0.42 * s, 0.1 * s);
  }
}

/** Drei weiße Schwäne auf dem Schwanenfleet (ohne eigenen Teich). */
function swanfleetSwans(p) {
  for (const [sx, sy, dir] of [[-3.4, 0.6, 1], [0.8, -0.4, 1], [3.6, 0.9, -1]]) {
    line(p, 0, T.FOAM, [[sx - 1.5 * dir, sy + 0.5], [sx + 1.4 * dir, sy + 0.4]], 0.2, 0.06);
    shape(p, 1, T.WHITE, chaikin([[sx - 1.3 * dir, sy + 0.3], [sx - 0.7 * dir, sy - 0.9], [sx + 0.9 * dir, sy - 0.7], [sx + 1.4 * dir, sy + 0.2], [sx, sy + 0.5]], 1), 0.16);
    line(p, 2, T.WHITE, [[sx + 0.9 * dir, sy - 0.3], [sx + 1.5 * dir, sy - 1.9], [sx + 1.9 * dir, sy - 2.1]], 0.42, 0.26);
    p.add(3, T.INK, oval(sx + 2.0 * dir, sy - 2.1, 0.16, 0.12, 5));
  }
}

/** Eishöhle König Arveduis an der Steilküste von Forochel. */
function arveduiCave(p) {
  const cliff = chaikin([[-6.4, 1.0], [-5.8, -4.6], [-2.0, -7.2], [2.4, -7.0], [5.8, -4.2], [6.4, 1.0]], 1);
  shape(p, 0, T.SNOW_S, cliff, 0.26);
  p.add(2, T.ROOF_BD, chaikin([[1.0, -6.9], [2.4, -7.0], [5.8, -4.2], [6.4, 1.0], [1.2, 1.0]], 1));
  p.add(2, T.SNOW, chaikin([[-5.4, -4.4], [-2.0, -7.2], [1.4, -6.8], [-2.2, -5.0]], 1));
  // Dunkle Höhlenöffnung mit Eiszapfen & schwachem Glutpunkt
  shape(p, 2, T.TOWER_D, [[-2.4, 1.0], [-2.0, -2.6], [0.0, -4.2], [2.0, -2.6], [2.4, 1.0]], 0.16);
  for (const ix of [-1.2, -0.2, 0.8]) p.add(3, T.SNOW, [[ix - 0.24, -3.4], [ix + 0.24, -3.4], [ix, -1.7]]);
  p.add(3, T.GLOW, oval(0.0, 0.0, 0.9, 0.7, 8));
  p.add(4, T.WINDOW, oval(0.0, 0.15, 0.28, 0.24, 6));
}

/** Dunkler Runen-Menhir an der Grenze zu Angmar. */
function angmarMenhir(p) {
  tufts(p, 0, 0.8, 4.6, 1.2, T.ASH);
  shape(p, 0, T.TOWER_M, [[-2.0, 0.8], [-1.6, -5.8], [-0.2, -8.8], [1.3, -6.4], [2.1, 0.8]], 0.24);
  p.add(2, T.TOWER_D, [[0.1, -8.2], [1.3, -6.4], [2.1, 0.8], [0.2, 0.8]]);
  // Kühle verblasste Eisen-Runen & Schneeanwehung
  for (let i = 0; i < 3; i++) line(p, 3, T.GHOST, [[-0.8, -1.6 - i * 1.8], [-0.2, -2.3 - i * 1.8], [-0.6, -2.8 - i * 1.8]], 0.14);
  p.add(3, T.SNOW, chaikin([[-1.8, -5.4], [-0.2, -8.8], [0.5, -7.2], [-0.8, -5.0]], 1));
}

/** Verwitterter Grenzstein von Cardolan in der Weite von Minhiriath (frei ergänzt). */
function cardolanMarker(p) {
  tufts(p, 0, 0.8, 5.2, 1.4, T.LEAF_Y);
  rubble(p, 0, 0.7, 4.4, 5, MAT.stone);
  shape(p, 0, T.STONE_L, [[-1.6, 0.7], [-1.4, -4.4], [-0.4, -5.6], [1.0, -4.8], [1.5, 0.7]], 0.22);
  p.add(2, T.ROCK_D, [[0.2, -5.1], [1.0, -4.8], [1.5, 0.7], [0.2, 0.7]]);
  p.add(3, T.MOSS, oval(-0.9, -0.6, 0.65, 0.85, 6));
  for (let i = 0; i < 2; i++) line(p, 3, T.HATCH, [[-0.8, -2.6 - i * 1.2], [0.0, -2.6 - i * 1.2]], 0.14);
}

// ---------------------------------------------------------------------------------------------- Weitere Streu-Elemente: Blaue Berge, Angmar, Forochel
/** Blaue Berge (Ered Luin): verwitterte schiefergrau-blaue Felsgruppen, Runensteine & Felstannen (8 Varianten). */
function blueMountainsCrags(p, v) {
  const kind = v % 8;
  if (kind < 3) { // Natürliche schiefergraue Doppel-Klippen statt blauer Dreiecke
    const h = 4.2 + kind * 1.0, hw = 3.2 + (kind % 2) * 0.6;
    shape(p, 0, T.STONE, [[-hw, 0.6], [-hw * 0.6, -h * 0.65], [-0.4, -h], [0.8, -h * 0.6], [hw * 0.55, -h * 0.78], [hw, 0.6]], 0.22);
    p.add(2, T.ROOF_BD, [[-0.4, -h], [0.8, -h * 0.6], [hw * 0.55, -h * 0.78], [hw, 0.6], [0.1, 0.6]]);
    p.add(2, T.SNOW_S, [[-hw * 0.5, -h * 0.55], [-0.4, -h], [-0.7, -h * 0.35]]);
  } else if (kind < 5) { // smaragdgrüne Bergtanne
    const h = 5.4 + (kind - 3) * 1.1;
    line(p, 0, T.BARK_D, [[0, 0.6], [0, -h * 0.6]], 0.55, 0.24);
    for (let t = 0; t < 3; t++) shape(p, 1 + t, t === 2 ? T.PINE_D : T.PINE_M, [[0, -h + t * 1.4], [1.7 + t * 0.6, -h + 2.2 + t * 1.3], [-1.7 - t * 0.6, -h + 2.2 + t * 1.3]], 0.16);
  } else if (kind === 5) { // kleiner Zwergen-Runenstein
    shape(p, 0, T.STONE_L, [[-1.0, 0.6], [-0.85, -3.2], [0.85, -3.2], [1.0, 0.6]], 0.18);
    line(p, 2, T.GOLD, [[-0.4, -2.1], [0.0, -2.5], [0.4, -2.1]], 0.16);
    line(p, 2, T.GOLD, [[0.0, -2.5], [0.0, -0.8]], 0.16);
  } else { // zerbrochene Schieferplatten im Moos
    shape(p, 0, T.ROCK_M, [[-2.4, 0.6], [-1.6, -1.2], [1.8, -0.9], [2.4, 0.6]], 0.18);
    p.add(1, T.MOSS, oval(-0.8, -0.7, 0.7, 0.35, 6));
  }
}

/** Angmar & Ettenöden: eisenschwarze steile Schieferspitzen mit hellem Frostsaum (8 Varianten). */
function angmarSpikes(p, v) {
  const kind = v % 8;
  if (kind < 4) {
    const h = 5.0 + (kind % 3) * 1.3, lean = (kind - 1.5) * 0.6;
    shape(p, 0, T.STONE, [[-2.2, 0.6], [-0.8 + lean * 0.5, -h * 0.7], [lean, -h], [1.0 + lean * 0.4, -h * 0.6], [2.3, 0.6]], 0.24);
    p.add(2, T.TOWER_D, [[lean, -h], [1.0 + lean * 0.4, -h * 0.6], [2.3, 0.6], [0.2, 0.6]]);
    p.add(3, T.SNOW_S, [[-0.8 + lean * 0.5, -h * 0.7], [lean, -h], [-0.2, -h * 0.35]]);
  } else if (kind < 6) {
    for (let i = 0; i < 4; i++) shape(p, i, i % 2 ? T.STONE : T.TOWER_M, oval((i - 1.5) * 0.7, 0.3 - (i === 1 || i === 2 ? 0.55 : 0), 0.75, 0.44, 6), 0.12);
    p.add(4, T.SNOW, oval(0, -0.6, 0.9, 0.28, 6));
  } else {
    for (const sx of [-1.2, 0.4, 1.8]) line(p, 0, T.STONE_L, [[sx, 0.6], [sx + 0.3, -2.6]], 0.38, 0.12);
  }
}

/** Eisbucht von Forochel: driftende Packeis-Schollen & kleine Eisberge (8 Varianten, on: water). */
function forochelIceFloes(p, v) {
  const kind = v % 8;
  if (kind < 4) { // flache Packeis-Scholle mit dunkler Unterkante für Papier-Kontrast
    const rx = 2.6 + (kind % 3) * 1.1, ry = 1.0 + (kind % 2) * 0.35;
    const ring = blob(0, 0.2, rx, ry, 7, p.rng, 0.22, (kind - 1.5) * 0.1);
    shape(p, 0, T.TOWER_M, ring.map(([x, y]) => [x, y + 0.42]), 0.14);
    shape(p, 1, T.SNOW_S, ring, 0.18);
    p.add(3, T.SNOW, ring.map(([x, y]) => [x * 0.78, y * 0.68 - 0.15]));
  } else if (kind < 7) { // kleiner gezackter Eisberg
    const h = 3.0 + (kind - 4) * 0.9;
    shape(p, 0, T.SNOW, [[-2.6, 0.4], [-1.6, -h * 0.8], [0.2, -h], [1.9, -h * 0.55], [2.8, 0.4]], 0.2);
    p.add(2, T.ROOF_B, [[0.2, -h], [1.9, -h * 0.55], [2.8, 0.4], [0.3, 0.4]]);
    line(p, 3, T.FOAM, [[-3.1, 0.5], [0.0, 0.8], [3.2, 0.4]], 0.22, 0.06);
  } else { // zerbrochene Eiskristall-Linie auf dem Wasser
    line(p, 0, T.FOAM, [[-3.0, 0.2], [0.0, -0.3], [3.0, 0.3]], 0.26, 0.08);
    shape(p, 1, T.SNOW, oval(-1.0, -0.1, 1.1, 0.5, 6), 0.14);
  }
}

// ---------------------------------------------------------------------------------------------- Streu-Elemente: 8 Sorten
/** Alter Wald: dichte Baumgruppen aus knorrigen Eichen, Unterholz & Farnen (8 echte Varianten). */
function oldForestGrove(p, v) {
  const kind = v % 8;
  const oak = (ox, h, w, tone, hi) => {
    line(p, 0, T.INK, [[ox, 0.4], [ox + 0.2, -h * 0.65]], 0.85, 0.36);
    line(p, 1, T.BARK_D, [[ox, 0.4], [ox + 0.2, -h * 0.65]], 0.58, 0.22);
    shape(p, 2, tone, chaikin(blob(ox + 0.15, -h * 0.72, w, w * 0.76, 8, p.rng, 0.18), 1), 0.2);
    p.add(4, hi, chaikin(blob(ox - w * 0.25, -h * 0.86, w * 0.52, w * 0.42, 6, p.rng, 0.14), 1));
  };
  if (kind < 4) { // Dichtes 2–3-Bäume-Gehölz statt Einzelbaum
    tufts(p, 0, 0.6, 5.2, 1.0);
    oak(-2.4 + (kind % 2) * 0.4, 4.4 + (kind % 2) * 0.9, 2.5, T.PINE_D, T.LEAF_M);
    oak(2.2 - (kind % 2) * 0.3, 4.0 + ((kind + 1) % 2) * 1.1, 2.4, kind === 1 ? T.MIRK_M : T.LEAF_D, T.LEAF_L);
    if (kind % 2 === 0) oak(0.1, 5.8, 2.8, T.LEAF_D, T.LEAF_L);
    p.add(5, T.MOSS, chaikin(blob(0, 0.2, 2.6, 0.9, 7, p.rng, 0.2), 1));
  } else if (kind === 4) { // dichtes Farn- und Buschdickicht
    for (const bx of [-2.4, 0, 2.4]) shape(p, 0, bx ? T.PINE_D : T.LEAF_D, chaikin(blob(bx, -0.8, 1.7, 1.3, 7, p.rng, 0.2), 1), 0.18);
    for (let i = -2; i <= 2; i++) line(p, 2, T.LEAF_L, [[0, 0.4], [i * 1.1, -1.6]], 0.24, 0.06);
  } else if (kind === 5) { // Bemooster Baumstumpf + junger Trieb
    oak(2.0, 4.2, 2.2, T.LEAF_D, T.LEAF_M);
    shape(p, 1, T.BARK_D, [[-2.6, 0.5], [-2.3, -1.5], [-0.4, -1.4], [-0.1, 0.5]], 0.16);
    shape(p, 2, T.BARK_L, oval(-1.35, -1.45, 0.95, 0.38, 7), 0.12);
    p.add(3, T.MOSS, oval(-2.0, 0.1, 0.6, 0.32, 6));
  } else if (kind === 6) { // Fliegenpilz-Büschel unterm Strauch
    shape(p, 0, T.PINE_D, chaikin(blob(0.4, -1.3, 2.5, 1.6, 8, p.rng, 0.18), 1), 0.18);
    for (const [mx, h] of [[-2.2, 1.1], [-0.9, 1.45], [0.2, 1.0]]) {
      p.add(1, T.WHITE, rect(mx - 0.14, 0.4 - h, mx + 0.14, 0.4));
      shape(p, 2, T.ROOF_R, chaikin([[mx - 0.55, 0.4 - h], [mx, -0.25 - h], [mx + 0.55, 0.4 - h]], 1), 0.12);
    }
  } else { // Liegende Mooswurzel + Farn + Baum dahinter
    oak(-0.8, 4.8, 2.6, T.PINE_D, T.MOSS);
    line(p, 3, T.BARK_D, [[-3.2, 0.6], [-0.2, -0.2], [2.8, 0.5]], 0.65, 0.3);
    p.add(4, T.MOSS, chaikin([[-2.2, 0.0], [-0.4, -0.5], [1.0, -0.1], [-0.8, 0.3]], 1));
  }
}

/** Hügelgräberhöhen & Wetterberge: neblige Grabhügel, Menhire und Dolmen (8 Varianten). */
function barrowMenhirs(p, v) {
  const kind = v % 8;
  if (kind < 3) { // Stehende Menhire (unterschiedlich hoch und schief)
    const lean = (kind - 1) * 0.6, h = 3.6 + kind * 0.85;
    tufts(p, 0, 0.5, 1.9, 0.7);
    shape(p, 0, kind === 1 ? T.STONE_L : T.STONE, [[-0.85, 0.5], [-0.65 + lean, -h + 0.6], [lean, -h], [0.75 + lean, -h + 0.8], [0.95, 0.5]], 0.2);
    p.add(2, T.ROCK_D, [[0.1 + lean * 0.5, -h + 0.2], [0.75 + lean, -h + 0.8], [0.95, 0.5], [0.15, 0.5]]);
  } else if (kind < 5) { // Flacher Grabhügel mit kleinem Eingang
    const foot = fx({ foot: { y: 0.6, len: 1.0 } });
    p.add(0, T.HILL_M, domeRing(0, 0.6, 3.6, 2.0, 12), foot);
    p.add(1, T.HILL_D, [[0.8, 0.6], [1.6, -1.2], [3.6, 0.6]], foot);
    if (kind === 4) p.add(2, T.TOWER_D, [[-0.55, 0.6], [-0.45, -0.8], [0.45, -0.8], [0.55, 0.6]]);
  } else if (kind === 5) { // Kleiner Dolmen (zwei Steine + Deckplatte)
    shape(p, 0, T.STONE, [[-1.6, 0.5], [-1.5, -2.0], [-0.8, -2.0], [-0.9, 0.5]], 0.16);
    shape(p, 0, T.ROCK_D, [[0.8, 0.5], [0.9, -1.9], [1.6, -1.9], [1.5, 0.5]], 0.16);
    shape(p, 1, T.STONE_L, [[-2.0, -1.9], [-1.8, -2.7], [1.9, -2.5], [2.0, -1.8]], 0.18);
  } else if (kind === 6) { // Umgestürzter Grenzstein mit Moos
    shape(p, 0, T.STONE, [[-2.1, 0.4], [-1.8, -0.6], [1.6, -0.5], [2.0, 0.5]], 0.16);
    p.add(1, T.MOSS, oval(-0.7, -0.35, 0.7, 0.3, 6));
  } else { // Steinhaufen (Cairn)
    for (let i = 0; i < 5; i++) shape(p, i, i % 2 ? T.STONE_L : T.ROCK_M, oval((i - 2) * 0.48, 0.3 - (i === 2 ? 0.8 : i === 1 || i === 3 ? 0.35 : 0), 0.6, 0.38, 6), 0.12);
  }
}
/** Auenland-Wiesenblumen in 8 deutlich verschiedenen Sorten mit geschwungenen Stielen und Blattbasis. */
function meadowFlowers(p, v) {
  const kind = v % 8;
  const stem = (x, y, h, lean = 0.25) => {
    const pts = chaikin([[x, y], [x + lean * 0.35, y - h * 0.55], [x + lean, y - h]], 1, false);
    line(p, 0, T.LEAF_D, pts, 0.19, 0.08);
    return pts[pts.length - 1];
  };
  const baseLeaves = (x, y, w = 0.6) => {
    p.add(0, T.LEAF_D, chaikin([[x - w, y + 0.1], [x - w * 0.3, y - 0.35], [x, y + 0.15], [x + w * 0.35, y - 0.3], [x + w, y + 0.1]], 1));
  };
  if (kind === 0) { // Gänseblümchen
    for (let i = 0; i < 4; i++) {
      const x = -1.9 + i * 1.25, y = (p.rng() - 0.5) * 1.2, h = 1.0 + p.rng() * 0.65;
      baseLeaves(x, y, 0.45);
      const [tx, ty] = stem(x, y, h, (i - 1.5) * 0.22);
      for (let k = 0; k < 5; k++) p.add(1, T.WHITE, oval(tx + Math.cos((k / 5) * TAU) * 0.32, ty + Math.sin((k / 5) * TAU) * 0.25, 0.2, 0.16, 6));
      p.add(2, T.INK, oval(tx, ty, 0.15, 0.13, 6));
    }
  } else if (kind === 1) { // Klatschmohn mit geschwungenen Stielen & Blättern
    for (let i = 0; i < 3; i++) {
      const x = -1.5 + i * 1.5, y = 0.3 + (i === 1 ? -0.35 : 0.15), h = 1.65 + (i === 1 ? 0.5 : 0);
      baseLeaves(x, y, 0.55);
      const [tx, ty] = stem(x, y, h, (i - 1) * 0.45);
      p.add(1, T.INK, blob(tx, ty - 0.12, 0.62, 0.48, 8, p.rng, 0.18));
      p.add(2, T.ROOF_R, blob(tx, ty - 0.16, 0.52, 0.4, 8, p.rng, 0.16));
      p.add(3, T.INK, oval(tx, ty - 0.12, 0.18, 0.15, 6));
    }
  } else if (kind === 2) { // Blaue Glockenblumen / Lupinen
    for (let i = 0; i < 3; i++) {
      const x = -1.5 + i * 1.5, y = 0.4, h = 2.0 + (i === 1 ? 0.45 : 0);
      baseLeaves(x, y, 0.48);
      const [tx, ty] = stem(x, y, h, (i - 1) * 0.22);
      for (let b = 0; b < 4; b++) p.add(1, b % 2 ? T.ROOF_B : T.WHITE_D, oval(tx + (b % 2 ? 0.24 : -0.24), ty + b * 0.36, 0.26, 0.2, 6));
    }
  } else if (kind === 3) { // Hahnenfuß im dichten Grasbüschel
    for (let i = 0; i < 6; i++) line(p, 0, T.LEAF_D, [[-2 + i * 0.8, 0.6], [-2 + i * 0.8 + (p.rng() - 0.5) * 0.9, -1.2]], 0.2, 0.06);
    for (let i = 0; i < 4; i++) {
      const x = (p.rng() - 0.5) * 4.0, y = -0.55 - p.rng() * 1.05;
      p.add(1, T.INK, oval(x, y, 0.36, 0.3, 6));
      p.add(2, i % 2 ? T.GOLD : T.WHITE, oval(x, y, 0.28, 0.22, 6));
    }
  } else if (kind === 4) { // Niedriger Klee-Teppich
    for (let i = 0; i < 5; i++) {
      const x = -2.0 + i * 1.0, y = (p.rng() - 0.5) * 1.0;
      p.add(0, T.PINE_D, oval(x, y, 0.52, 0.3, 7));
      if (i % 2 === 0) p.add(1, i % 4 ? T.ROOF_R : T.WHITE, oval(x, y - 0.42, 0.3, 0.24, 6));
    }
  } else if (kind === 5) { // Hohe Wiesen-Kerbel / Dolden
    for (let i = 0; i < 2; i++) {
      const x = -1.1 + i * 2.2, h = 2.0 + p.rng() * 0.4;
      baseLeaves(x, 0.4, 0.55);
      const [tx, ty] = stem(x, 0.4, h, i ? 0.38 : -0.38);
      for (let d = 0; d < 5; d++) p.add(1, T.WHITE, oval(tx + (d - 2) * 0.34, ty - 0.1 + Math.abs(d - 2) * 0.08, 0.2, 0.16, 6));
    }
  } else if (kind === 6) { // Gemischter Wegrand-Strauß
    baseLeaves(0, 0.5, 1.3);
    const [a0, a1] = stem(-1.2, 0.4, 2.0, -0.45); p.add(1, T.ROOF_B, oval(a0, a1, 0.38, 0.32, 6));
    const [b0, b1] = stem(0.1, 0.5, 1.5, 0.1); p.add(1, T.GOLD, oval(b0, b1, 0.38, 0.3, 6));
    const [c0, c1] = stem(1.4, 0.3, 1.75, 0.42); p.add(1, T.WHITE, oval(c0, c1, 0.36, 0.28, 6));
  } else { // Pusteblumen / Löwenzahn
    for (let i = 0; i < 3; i++) {
      const x = -1.5 + i * 1.5, h = 1.4 + p.rng() * 0.45;
      baseLeaves(x, 0.45, 0.58);
      const [tx, ty] = stem(x, 0.45, h, (i - 1) * 0.32);
      p.add(1, T.INK, oval(tx, ty, 0.46, 0.4, 9));
      p.add(2, i === 1 ? T.GOLD : T.SNOW, oval(tx, ty, 0.38, 0.34, 9));
    }
  }
}

export const DETAILS = [
  {
    id: "eriador-schiffswrack-forochel", x: 2890, y: 520, stage: 1, scale: 0.9, up: 16, down: 4, half: 14, on: "water",
    name_de: "Wrack im Eis von Forochel", name_en: "Wreck in the Ice of Forochel",
    text_de: "Hier zerbrach ein großes Schiff im Packeis, das den letzten König Arthedains aus der Eisbucht retten sollte. Zwischen den Schollen ragt noch der gebrochene Mast empor.",
    text_en: "Here a great ship broke apart in the pack ice after trying to rescue the last king of Arthedain. Its snapped mast still juts above the drifting floes.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii", draw: forochelShipwreck,
  },
  {
    id: "eriador-alter-weidenmann", x: 3112, y: 1090, stage: 2, scale: 0.75, up: 14, down: 2.5, half: 8, clear: true,
    name_de: "Der Alte Weidenmann", name_en: "Old Man Willow",
    text_de: "Die uralte Weide an der Weidenwinde lullt Wanderer in den Schlaf und schließt sie in ihren Spalten ein. Wer hier entkommt, erreicht bald die windigen Hügelgräberhöhen im Osten.",
    text_en: "The ancient willow by the Withywindle lulls travellers to sleep and traps them in its cleft. Those who escape soon reach the windy Barrow-downs to the east.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 6", draw: oldManWillow,
  },
  {
    id: "eriador-bockenburger-faehre", x: 3069, y: 1084, stage: 2, scale: 0.68, up: 9, down: 3, half: 12, on: "water",
    name_de: "Bockenburger Fähre", name_en: "Bucklebury Ferry",
    text_de: "Ein flacher Holzprahm verbindet Bockland am Seil über den Brandywein mit dem Ostviertel. In einer nebligen Herbstnacht führt von hier ein dunkler Pfad in den Alten Wald.",
    text_en: "A flat timber raft crosses the Brandywine on a taut rope to Buckland. On a misty autumn night a dark path leads from this landing into the Old Forest.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 5", draw: buckleburyFerry,
  },
  {
    id: "eriador-tom-bombadils-haus", x: 3122, y: 1068, stage: 2, scale: 0.62, up: 15, down: 3, half: 11, clear: true,
    name_de: "Tom Bombadils Haus", name_en: "Tom Bombadil's House",
    text_de: "Am Ostrand des Alten Waldes steht das friedliche Haus von Tom Bombadil und Goldbeere mit blauer Tür, rauchendem Schornstein und hellen Seerosen im Garten.",
    text_en: "On the eastern edge of the Old Forest stands the peaceful house of Tom Bombadil and Goldberry with a blue door, smoking chimney and pale water-lilies.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 7", draw: bombadilsHouse,
  },
  {
    id: "eriador-huenengrab-huegelgraeber", x: 3158, y: 1092, stage: 2, scale: 0.62, up: 11, down: 2.5, half: 11, clear: true,
    name_de: "Offenes Hügelgrab", name_en: "Open Barrow",
    text_de: "Zwischen Nebel und kahlen Hügeln gähnt der Steineingang eines uralten Königsgrabes aus Arnor. Die geretteten Hobbits ziehen weiter nach Bree und zu den Höhen der Wetterspitze.",
    text_en: "Amid mist and bare downs yawns the stone doorway of an ancient king's tomb of Arnor. The rescued hobbits press onward to Bree and the heights of Weathertop.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 8", draw: openBarrow,
  },
  {
    id: "eriador-schwarzer-reiter-hochweg", x: 3145, y: 1048, stage: 2, scale: 0.66, up: 12, down: 2, half: 8, on: "road", clear: true, days: [1, 5],
    name_de: "Schwarzer Reiter auf dem Hochweg", name_en: "Black Rider on the Road",
    text_de: "Auf den Spuren des Rings galoppiert eine vermummte Gestalt in dunklem Mantel lautlos über die Große Oststraße in Richtung Bree.",
    text_en: "Hunting for the Ring, a hooded figure in a dark cloak rides silently along the Great East Road toward Bree.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 3", draw: blackRider,
  },
  {
    id: "eriador-dreiviertelstein", x: 3025, y: 1056, stage: 3, scale: 0.62, up: 9, down: 2.5, half: 8, on: "road", clear: true,
    name_de: "Der Dreiviertelstein", name_en: "The Three-Farthing Stone",
    text_de: "Fast in der genauen Mitte des Auenlands stoßen an diesem alten Grenzstein an der Großen Oststraße das West-, Ost- und Südviertel zusammen.",
    text_en: "Nearly at the exact center of the Shire, this weathered marker beside the Great East Road joins the Westfarthing, Eastfarthing and Southfarthing.",
    canon: "buch", source: "Der Herr der Ringe, Prolog & Buch I, Kapitel 3", draw: threeFarthingStone,
  },
  {
    id: "eriador-festbaum-hobbingen", x: 2972, y: 1020, stage: 3, scale: 0.58, up: 18, down: 3, half: 11, clear: true, place: "Hobbiton",
    name_de: "Der Festbaum", name_en: "The Party Tree",
    text_de: "Unter der mächtigen Eiche westlich von Beutelsend feiern die Hobbits ihre großen Feste mit Wimpeln, Laternen und langen Tischen voller Speisen.",
    text_en: "Beneath the mighty oak west of Bag End, Hobbits hold their grand feasts with pennants, lanterns and long laden tables.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 1", draw: partyTree,
  },
  {
    id: "eriador-gruener-drache", x: 3013, y: 1044, stage: 3, scale: 0.52, up: 14.5, down: 2.5, half: 10, clear: true, place: "Bywater",
    name_de: "Zum Grünen Drachen", name_en: "The Green Dragon",
    text_de: "Im behaglichen Gasthaus von Wasserau treffen sich Bauern und Müller bei dunklem Bier am Kaminfeuer, bevor die weiten Wege in die Welt rufen.",
    text_en: "In the cosy inn of Bywater, farmers and millers gather for dark ale by the hearth before the wide roads call them away.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 2", draw: greenDragon,
  },
  {
    id: "eriador-bauernhof-maggot", x: 3052, y: 1084, stage: 3, scale: 0.54, up: 13.5, down: 2.5, half: 10.5, clear: true,
    name_de: "Bauer Maggots Hof", name_en: "Farmer Maggot's Farm",
    text_de: "Im sumpfigen Bruchland am Brandywein wachsen die berühmten Pilze des streitbaren Bauern, streng bewacht von seinen wachsamen Hofhunden.",
    text_en: "In the marshy Marish by the Brandywine grow the famous mushrooms of the stout farmer, fiercely guarded by his watchful hounds.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 4", draw: maggotsFarm,
  },
  {
    id: "eriador-hoher-hag", x: 3095, y: 1072, stage: 3, scale: 0.5, up: 7, down: 2.2, half: 11.5, clear: true,
    name_de: "Der Hohe Hag", name_en: "The High Hay",
    text_de: "Die hohe, dichte Hecke schützt Bockland vor den wandernden Bäumen des Alten Waldes. Durch ein schmales Tunnel-Tor führt ein Pfad ins Dickicht.",
    text_en: "The tall, thick hedge shields Buckland from the wandering trees of the Old Forest. A narrow arched gate leads into the gloom.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 5–6", draw: highHay,
  },
  {
    id: "eriador-lichtung-freudenfeuer", x: 3098, y: 1052, stage: 3, scale: 0.54, up: 7, down: 2.2, half: 8.5, clear: true,
    name_de: "Lichtung des Freudenfeuers", name_en: "Bonfire Glade",
    text_de: "Mitten im Alten Wald erinnert eine verkohlte Lichtung an die alte Abwehr der Bockländer, als sie die allzu nahen Bäume einst mit Feuer zurückdrängten.",
    text_en: "Deep in the Old Forest a charred clearing recalls how the Bucklanders once drove back encroaching trees with fire.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 6", draw: bonfireGlade,
  },
  {
    id: "eriador-muehlenrad-sandyman", x: 2997, y: 1028, stage: 4, scale: 0.54, up: 9, down: 2.2, half: 6.5, clear: true, place: "Hobbiton",
    name_de: "Sandymans Mühlenrad", name_en: "Sandyman's Millwheel",
    text_de: "Das schwere Holzrad der alten Mühle am Wasser dreht sich seit Generationen und treibt die Mühlsteine des Auenlands an.",
    text_en: "The heavy wooden wheel of the old mill by the Water has turned for generations, grinding grain for the Shire.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 2", draw: sandymanWheel,
  },
  {
    id: "eriador-bilbos-gartentor", x: 2985, y: 1029, stage: 4, scale: 0.54, up: 6.5, down: 2, half: 6, clear: true, place: "Hobbiton", days: [0, 30],
    name_de: "Bilbos Gartentor", name_en: "Bilbo's Garden Gate",
    text_de: "Nach dem großen Abschiedsfest steht das weiße Tor von Beutelsend halb offen, und am Pfosten flattert ein hastig geschriebener Zettel.",
    text_en: "After the great farewell feast the white gate of Bag End stands ajar, a hastily written note pinned to its post.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 1–2", draw: bilbosGate,
  },
  {
    id: "eriador-gildors-feuerstelle", x: 3032, y: 1086, stage: 4, scale: 0.56, up: 6, down: 2, half: 6, clear: true,
    name_de: "Gildors Lagerplatz", name_en: "Gildor's Campfire",
    text_de: "In den stillen Wäldern der Grünen Hügel glimmt noch sanft ein Sternenlicht der wandernden Elben, zwischen gefallenen goldenen Blättern.",
    text_en: "In the quiet woods of the Green Hills a gentle starlight of wandering Elves still lingers among fallen golden leaves.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 3", draw: gildorsCamp,
  },
  {
    id: "eriador-glorfindels-beryll", x: 3512, y: 1045, stage: 4, scale: 0.58, up: 7.5, down: 2, half: 6, clear: true,
    name_de: "Glorfindels Beryll", name_en: "Glorfindel's Beryl",
    text_de: "Ein unscheinbarer blaugrüner Stein liegt nahe der Letzten Brücke im Moos — ein Elbenzeichen, dass die Furt des Bruinen im Osten frei ist.",
    text_en: "An unassuming blue-green stone rests in the moss near the Last Bridge — an Elven token marking that the Ford of Bruinen to the east is clear.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 12", draw: glorfindelsBeryl,
  },
  // --- Paket B ---
  {
    id: "eriador-bruinen-flut", x: 3610, y: 1079, stage: 1, scale: 0.9, up: 13, down: 4, half: 14, on: "water", place: "Ford of Bruinen", days: [26, 29],
    name_de: "Die Flut an der Furt", name_en: "The Flood at the Ford",
    text_de: "Auf Elronds Ruf stürzt der Bruinen als weiße Welle mit reitenden Wasserrossen talab und fegt die verfolgenden Ringgeister hinweg. Die Reise führt sicher hinauf nach Bruchtal.",
    text_en: "At Elrond's command the Bruinen surges down in white horse-crested waves, sweeping away the pursuing Ringwraiths. The path now opens safely to Rivendell.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 12", draw: bruinenFlood,
  },
  {
    id: "eriador-waldlaufer-lager-gruenweg", x: 3172, y: 1142, stage: 2, scale: 0.68, up: 9, down: 2.5, half: 9, clear: true,
    name_de: "Lager der Waldläufer", name_en: "Rangers' Camp",
    text_de: "Ein versteckter Unterschlupf aus dunklem Tuch, niedriger Glut und einem Köcher erinnert an die stillen Dúnedain, die die Grenzen von Eriador unbemerkt bewachen.",
    text_en: "A hidden shelter of dark cloth, low embers and a quiver marks the silent Dúnedain who watch Eriador's borders unseen.",
    canon: "frei", source: "Frei ergänzt, passend zu den Dúnedain-Wachen in HdR Anhang A", draw: rangerCamp,
  },
  {
    id: "eriador-pony-schild-bree", x: 3208, y: 1044, stage: 3, scale: 0.56, up: 10, down: 2, half: 5.5, clear: true, place: "Bree",
    name_de: "Schild des Tänzelnden Ponys", name_en: "Sign of the Prancing Pony",
    text_de: "Über dem Gasthofstor von Bree hängt das berühmte Wirtshausschild mit dem steigenden weißen Pony, ein sicherer Rastplatz für Reisende aus Ost und West.",
    text_en: "Above the inn doorway of Bree swings the painted sign of a rearing white pony, a welcome halt for travellers from east and west.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 9", draw: ponySign,
  },
  {
    id: "eriador-mueckenwasser-huette", x: 3260, y: 1020, stage: 3, scale: 0.58, up: 8, down: 2.5, half: 8.5, clear: true,
    name_de: "Torfhütte im Mückenwasser", name_en: "Midgewater Hut",
    text_de: "Zwischen Schilf, Tümpeln und Schwärmen winziger Stechmücken kauert eine verfallene Hütte alter Moorjäger abseits der Großen Oststraße.",
    text_en: "Among reeds, pools and clouds of biting midges crouches a weathered turf hut left by marsh hunters far off the Great East Road.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 11", draw: midgewaterHut,
  },
  {
    id: "eriador-nazgul-lager-wetterspitze", x: 3356, y: 1068, stage: 3, scale: 0.58, up: 7, down: 2.2, half: 7.5, clear: true, days: [12, 16],
    name_de: "Lager unter der Wetterspitze", name_en: "Camp below Weathertop",
    text_de: "Unter den zerbrochenen Mauern von Amon Sûl glimmt noch das Feuer einer unheimlichen Nacht. Verwundete Reisende fliehen von hier ostwärts in Richtung der Letzten Brücke.",
    text_en: "Beneath the broken walls of Amon Sûl embers linger from a perilous night. From here wounded travellers flee eastward toward the Last Bridge.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 11", draw: weathertopCamp,
  },
  {
    id: "eriador-ratsrund-bruchtal", x: 3648, y: 1060, stage: 3, scale: 0.52, up: 9, down: 2.5, half: 9.5, clear: true, place: "Rivendell",
    name_de: "Elronds Ratsrund", name_en: "Elrond's Council Terrace",
    text_de: "Auf einer lichten Marmorterrasse zwischen herbstlichen Bäumen versammeln sich Elben, Zwerge, Menschen und Hobbits, um über das Schicksal des Rings zu beraten.",
    text_en: "On a bright marble terrace amid autumn trees, Elves, Dwarves, Men and Hobbits gather to debate the fate of the Ring.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 2", draw: rivendellCouncil,
  },
  {
    id: "eriador-trollhoehle", x: 3558, y: 1022, stage: 3, scale: 0.54, up: 9, down: 2.5, half: 9.5, clear: true,
    name_de: "Die Trollhöhle", name_en: "The Trolls' Cave",
    text_de: "Hinter einer windschiefen Holztür im Fels versteckten die drei Steintrolle einst ihren Kessel und geraubte Schätze aus dem Norden.",
    text_en: "Behind a crooked wooden door in the cliff the three stone trolls once hid their cauldron and stolen northern treasure.",
    canon: "buch", source: "Der Hobbit, Kapitel 2", draw: trollCave,
  },
  {
    id: "eriador-wachturm-amon-sul-vorposten", x: 3292, y: 996, stage: 3, scale: 0.56, up: 10, down: 2.2, half: 6.5, clear: true,
    name_de: "Wachturm der Wetterberge", name_en: "Weather Hills Watchtower",
    text_de: "Auf dem windigen Kamm nördlich der Straße zeugt dieser zerbrochene Steinturm von den alten Grenzfesten des versunkenen Nordreichs Arnor.",
    text_en: "On the windy ridge north of the road this broken stone tower recalls the border forts of the fallen northern realm of Arnor.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii", draw: weatherHillsPost,
  },
  {
    id: "eriador-koenigsgruft-fornost", x: 3176, y: 916, stage: 3, scale: 0.56, up: 10, down: 2.2, half: 7.5, clear: true,
    name_de: "Königsgruft von Fornost", name_en: "Royal Tomb of Fornost",
    text_de: "In den stillen Ruinen der einstigen Königsstadt Arthedains steht ein verwitterter Marmorbogen über einem leeren Grabstein aus fernen Tagen.",
    text_en: "In the quiet ruins of Arthedain's former capital a weathered marble arch still stands above an ancient carved tomb.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii", draw: fornostTomb,
  },
  {
    id: "eriador-elbenlaternen-bruchtal", x: 3642, y: 1046, stage: 4, scale: 0.54, up: 9, down: 2, half: 5.5, clear: true, place: "Rivendell",
    name_de: "Elbenlaternen am Wasserfall", name_en: "Elven Lanterns by the Falls",
    text_de: "Zarte Sternenlaternen hängen an einem weißen Bogen über dem Pfad und weisen in der Dämmerung den Weg hinab ins Tal von Imladris.",
    text_en: "Delicate star-lanterns hang from a white arch above the path, guiding twilight visitors down into the valley of Imladris.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 1", draw: elvenLanterns,
  },
  {
    id: "eriador-elbenschmiede-anduril", x: 3656, y: 1054, stage: 4, scale: 0.54, up: 7, down: 2, half: 5.5, clear: true, place: "Rivendell", days: [80, 96],
    name_de: "Schmieden von Andúril", name_en: "Reforging of Andúril",
    text_de: "Vor dem Aufbruch der Gefährten fügen Elbenschmiede im hellen Feuer die zerbrochenen Bruchstücke von Narsil zu einer neuen Klinge zusammen.",
    text_en: "Before the Fellowship departs, Elven smiths reforge the broken shards of Narsil into a bright new blade beside the hearth.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 3", draw: andurilForge,
  },
  {
    id: "eriador-bullenrasslers-keule", x: 3026, y: 967, stage: 4, scale: 0.56, up: 7, down: 2, half: 5, clear: true,
    name_de: "Bullenrasslers Gedenkstein", name_en: "Bullroarer's Marker",
    text_de: "Ein unscheinbarer Stein mit schwerer Eichenkeule und kleinem Erdloch erinnert an den riesenhaften Hobbit Bandobras Tuk und die Schlacht von Grünfeld.",
    text_en: "An unassuming stone beside a heavy oak club and a small turf hole recalls giant Bandobras Took and the Battle of Greenfields.",
    canon: "buch", source: "Der Hobbit, Kapitel 1", draw: bullroarerClub,
  },
  // --- Paket C ---
  {
    id: "eriador-schwanenschiff-lhun", x: 2600, y: 1085, stage: 1, scale: 0.92, up: 18, down: 3.5, half: 12, on: "water",
    name_de: "Schwanenschiff im Golf von Lhûn", name_en: "Swan-ship in the Gulf of Lune",
    text_de: "Mit weißem Schwanenbug und geblähtem Segel gleitet ein Elbenschiff aus den Grauen Anfurten hinaus aufs offene Meer gen Westen.",
    text_en: "With white swan-prow and billowing sail an Elven ship glides out from the Grey Havens toward the open sea in the West.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 9", draw: lhunSwanShip,
  },
  {
    id: "eriador-lossoth-lager", x: 3040, y: 585, stage: 1, scale: 0.9, up: 7, down: 3, half: 12, clear: true,
    name_de: "Lager der Lossoth", name_en: "Camp of the Lossoth",
    text_de: "Die Schneemenschen von Forochel errichten halbrunde Schneehütten an der gefrorenen Bucht und reisen auf leichten Schlitten über das Eis.",
    text_en: "The Snowmen of Forochel build rounded snow-huts along the frozen bay and travel across the ice on slender sleds.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii", draw: lossothCamp,
  },
  {
    id: "eriador-zwergenhallen-blaue-berge", x: 2660, y: 1045, stage: 1, scale: 0.85, up: 17, down: 3, half: 13, clear: true,
    name_de: "Zwergenhallen der Blauen Berge", name_en: "Dwarven Halls of Ered Luin",
    text_de: "In den blaugrauen Schieferwänden von Ered Luin führen streng geschnittene Felsportale in die stillen Exilhallen der Zwerge.",
    text_en: "Into the blue-grey slate cliffs of Ered Luin sharply carved rock portals open into the quiet exiled halls of the Dwarves.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, III", draw: blueMountainsHall,
  },
  {
    id: "eriador-elbenschmiede-eregion", x: 3440, y: 1265, stage: 2, scale: 0.68, up: 11, down: 2.5, half: 9, clear: true,
    name_de: "Schmiederuine in Eregion", name_en: "Elven Forge Ruin in Eregion",
    text_de: "Zwischen immergrünen Stechpalmen zeugen schlanke weiße Bögen und eine kalte Esse von der Kunst der einstigen Elbenschmiede von Hollin.",
    text_en: "Among evergreen hollies slender white arches and a cold hearth recall the craft of the former Elven-smiths of Hollin.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 4", draw: eregionForge,
  },
  {
    id: "eriador-dunlaender-weiler", x: 3412, y: 1465, stage: 2, scale: 0.66, up: 12.5, down: 2.5, half: 12, clear: true,
    name_de: "Weiler der Dunländer", name_en: "Dunlending Hamlet",
    text_de: "Niedrige Stein- und Torfhütten mit Trockenmauern und rauchenden Herden ducken sich in die rauen Hügel von Dunland.",
    text_en: "Low stone and turf huts with drystone walls and smoking hearths crouch among the rugged hills of Dunland.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A & F", draw: dunlandHamlet,
  },
  {
    id: "eriador-nenuial-boot", x: 2985, y: 908, stage: 2, scale: 0.72, up: 10, down: 3, half: 9, on: "water",
    name_de: "Boot auf dem Abendrotsee", name_en: "Boat on Lake Evendim",
    text_de: "Ein schlankes altes Segelboot treibt still auf dem dunklen Wasser des Nenuial unweit der versunkenen Terrassen von Annúminas.",
    text_en: "A slender wooden boat drifts quietly on the dark waters of Nenuial not far from the sunken terraces of Annúminas.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii", draw: nenuialBoat,
  },
  {
    id: "eriador-zerbrochene-bruecke-tharbad", x: 3298, y: 1309, stage: 2, scale: 0.66, up: 8, down: 3, half: 12.5, on: "water", place: "Tharbad",
    name_de: "Zerbrochene Brücke von Tharbad", name_en: "Broken Bridge of Tharbad",
    text_de: "Vom einst stolzen Übergang der Großen Straße über den Gwathló ragen nur noch zerbrochene Steinbögen aus der weißen Strömung.",
    text_en: "Of the once-proud crossing of the Great Road over the Gwathló, only shattered stone arches still stand in the white current.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Die Geschichte von Galadriel und Celeborn", draw: tharbadBrokenBridge,
  },
  {
    id: "eriador-crebain-schwarm-eregion", x: 3510, y: 1368, stage: 4, scale: 0.6, up: 8, down: 1.5, half: 6.5, days: [105, 111],
    name_de: "Schwarm der Crebain", name_en: "Flock of Crebain",
    text_de: "Dunkle Krähenschwärme aus Dunland kreisen dicht über Eregion und spähen auf der Suche nach den Gefährten über die Ebene.",
    text_en: "Dark flocks of crows from Dunland wheel tightly above Eregion, scanning the empty plains for the Fellowship.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 3", draw: crebainFlock,
  },
  {
    id: "eriador-schwaene-schwanenfleet", x: 3434, y: 1335, stage: 4, scale: 0.62, up: 3.5, down: 2.5, half: 6.5, on: "water",
    name_de: "Schwäne im Schwanenfleet", name_en: "Swans of Swanfleet",
    text_de: "In den stillen Marscharmen des Nîn-in-Eilph ziehen weiße Schwäne lautlos ihre Bahnen zwischen Schilf und Nebel.",
    text_en: "In the quiet marsh channels of Nîn-in-Eilph white swans glide silently between reeds and mist.",
    canon: "buch", source: "Nachrichten aus Mittelerde", draw: swanfleetSwans,
  },
  {
    id: "eriador-arveduis-eishoehle", x: 2820, y: 560, stage: 4, scale: 0.56, up: 8, down: 2, half: 7, clear: true,
    name_de: "Arveduis Eishöhle", name_en: "Arvedui's Ice Cave",
    text_de: "In einer vereisten Uferhöhle an der Spitze von Forochel fand der letzte König von Arthedain Schutz vor dem Schneesturm des Nordens.",
    text_en: "Inside an icy coastal cave near the cape of Forochel the last king of Arthedain sheltered from the northern blizzard.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii", draw: arveduiCave,
  },
  {
    id: "eriador-angmar-rune-menhir", x: 3440, y: 725, stage: 4, scale: 0.58, up: 10, down: 2, half: 5, clear: true,
    name_de: "Eisen-Menhir von Angmar", name_en: "Iron Menhir of Angmar",
    text_de: "Ein dunkler, schneeverwehter Spitzstein trägt verblasste kühle Runen an den Hängen des einstigen Reichs des Hexenkönigs.",
    text_en: "A dark snow-drifted obelisk bears faint cold runes on the slopes of the former realm of the Witch-king.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii", draw: angmarMenhir,
  },
  {
    id: "eriador-arnor-grenzstein-minhiriath", x: 3130, y: 1270, stage: 4, scale: 0.58, up: 7, down: 2, half: 5, clear: true,
    name_de: "Grenzstein von Cardolan", name_en: "Cardolan Border Marker",
    text_de: "Abseits aller Wege ragt in den weiten Ebenen von Minhiriath ein letzter bemooster Stein aus den Tagen des alten Nordreichs.",
    text_en: "Far from any road on the wide plains of Minhiriath stands a lone mossy pillar from the days of the old North-kingdom.",
    canon: "frei", source: "Frei ergänzt als Grenzspur des zerfallenen Teilreichs Cardolan", draw: cardolanMarker,
  },
];

export const SCATTER = [
  { id: "eriador-wiesenblumen", stage: 3, every: 17, scale: 0.6, up: 3, half: 3.5, variants: 8, shapes: [[2985, 1050, 150, 95]], draw: meadowFlowers },
  { id: "eriador-alter-wald-hain", stage: 2, every: 22, scale: 0.85, up: 9, half: 6, variants: 8, shapes: [[3116, 1082, 42, 48], [3086, 1094, 22, 24]], draw: oldForestGrove },
  { id: "eriador-huegelgrab-menhire", stage: 2, every: 26, scale: 0.8, up: 6, half: 4.2, variants: 8, shapes: [[3155, 1072, 42, 46], [3292, 1014, 45, 36]], draw: barrowMenhirs },
  { id: "eriador-bruchtal-hain", stage: 2, every: 22, scale: 0.88, up: 9, half: 6, variants: 8, shapes: [[3615, 1065, 58, 46], [3534, 1022, 66, 48], [3246, 1030, 34, 28], [2860, 1455, 78, 48]], draw: autumnWoodsGrove },
  { id: "eriador-mueckenwasser-binsen", stage: 3, every: 15, scale: 0.65, up: 4.5, half: 3.2, variants: 8, shapes: [[3258, 1020, 42, 32]], draw: midgewaterReeds },
  { id: "eriador-blaue-berge-felsen", stage: 2, every: 26, scale: 0.85, up: 8, half: 4.2, variants: 8, shapes: [[2640, 880, 95, 220], [2660, 1230, 110, 95]], draw: blueMountainsCrags },
  { id: "eriador-angmar-zacken", stage: 2, every: 28, scale: 0.88, up: 9, half: 4.2, variants: 8, shapes: [[3470, 725, 165, 95], [3545, 910, 65, 45]], draw: angmarSpikes },
  { id: "eriador-forochel-eisschollen", stage: 1, every: 40, scale: 0.9, up: 4.5, down: 2.2, half: 5, on: "water", variants: 8, shapes: [[2830, 490, 220, 75]], draw: forochelIceFloes },
];
