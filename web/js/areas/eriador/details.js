/** Entdeckungen und Streu-Elemente, Bereich Eriador. Felder und Regeln: ../README.md. */

import { TONE as T, blob, chaikin, lerp } from "../../hires_art.js";
import { TAU, line, oval, rect, shape, tufts } from "../../hires_kit.js";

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

// ---------------------------------------------------------------------------------------------- Streu-Element: 8 Varianten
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
    id: "eriador-bockenburger-faehre", x: 3070, y: 1080, stage: 2, scale: 0.68, up: 9, down: 3, half: 12, on: "water",
    name_de: "Bockenburger Fähre", name_en: "Bucklebury Ferry",
    text_de: "Ein flacher Holzprahm verbindet Bockland am Seil über den Brandywein mit dem Ostviertel. In einer nebligen Herbstnacht führt von hier ein dunkler Pfad in den Alten Wald.",
    text_en: "A flat timber raft crosses the Brandywine on a taut rope to Buckland. On a misty autumn night a dark path leads from this landing into the Old Forest.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 5", draw: buckleburyFerry,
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
    id: "eriador-glorfindels-beryll", x: 3512, y: 1045, stage: 4, scale: 0.58, up: 7.5, down: 2, half: 6, clear: true,
    name_de: "Glorfindels Beryll", name_en: "Glorfindel's Beryl",
    text_de: "Ein unscheinbarer blaugrüner Stein liegt nahe der Letzten Brücke im Moos — ein Elbenzeichen, dass die Furt des Bruinen im Osten frei ist.",
    text_en: "An unassuming blue-green stone rests in the moss near the Last Bridge — an Elven token marking that the Ford of Bruinen to the east is clear.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 12", draw: glorfindelsBeryl,
  },
];

export const SCATTER = [
  { id: "eriador-wiesenblumen", stage: 3, every: 17, scale: 0.6, up: 3, half: 3.5, variants: 8, shapes: [[2985, 1050, 150, 95]], draw: meadowFlowers },
];
