/** Entdeckungen und Streu-Elemente, Bereich Eriador. Felder und Regeln: ../README.md. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, ROOF, TAU, domeRing, fence, house, line, oval, rect, rubble, shape, tufts } from "../../hires_kit.js";

/** Unregelmäßiger organischer Moosfleck (vermeidet gleichmäßige Sechsecke/Ovale). */
function mossPatch(p, l, cx, cy, rx, ry, tone = T.MOSS) {
  const n = 8 + Math.floor(p.rng() * 4), pts = [], rot = p.rng() * TAU;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU + (p.rng() - 0.5) * 0.28;
    const f = 0.55 + p.rng() * 0.72 + (i % 3 === 0 ? 0.16 : -0.08);
    pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]);
  }
  p.add(l, tone, chaikin(pts, 1));
  if (p.rng() < 0.72) {
    const sa = p.rng() * TAU;
    const sx = cx + Math.cos(sa) * rx * 0.92, sy = cy + Math.sin(sa) * ry * 0.85;
    const sat = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * TAU, f = 0.58 + p.rng() * 0.68;
      return [sx + Math.cos(a) * rx * 0.35 * f, sy + Math.sin(a) * ry * 0.35 * f];
    });
    p.add(l, tone, chaikin(sat, 1));
  }
}

// ---------------------------------------------------------------------------------------------- Probe: Stufe 1
/** Zerbrochenes Schiff Arveduis im Packeis: geknickter Rumpf in Schräglage, geknickter Mast, zerfetztes Segel. */
function forochelShipwreck(p) {
  for (let i = 0; i < 6; i++) {
    const wx = -11 + i * 4.4 + (p.rng() - 0.5) * 1.2, wy = 1.9 + (p.rng() - 0.5) * 1.2;
    line(p, 0, i % 2 ? T.FOAM : T.INK, [[wx - 1.5, wy], [wx, wy - 0.25], [wx + 1.5, wy + 0.1]], 0.18, 0.05);
  }
  const floe = (cx, cy, rx, ry, tilt = 0) => {
    const ring = blob(cx, cy, rx, ry, 7, p.rng, 0.26, tilt);
    shape(p, 0, T.TOWER_M, ring.map(([x, y]) => [x, y + 0.36]), 0.12);
    shape(p, 1, T.SNOW_S, ring, 0.14);
    p.add(3, T.SNOW, ring.map(([x, y]) => [lerp(cx, x, 0.8), lerp(cy - 0.22, y, 0.62)]));
  };
  floe(-9.8, 1.4, 3.5, 1.15, 0.18);
  floe(9.6, 1.6, 3.8, 1.2, -0.2);
  // Geknickter Hauptmast (feinere Kontur, gesplitterter Stumpf & Takelage)
  p.group();
  line(p, 0, T.INK, [[-3.8, -3.4], [-1.8, -9.2], [-1.1, -10.4]], 0.84, 0.48);
  line(p, 1, T.BARK_D, [[-3.8, -3.4], [-1.8, -9.2], [-1.1, -10.4]], 0.56, 0.3);
  line(p, 0, T.INK, [[-1.1, -10.2], [3.6, -7.2], [6.4, -4.6]], 0.56, 0.22);
  line(p, 1, T.BARK_D, [[-1.1, -10.2], [3.6, -7.2], [6.4, -4.6]], 0.34, 0.12);
  // Nur ein kleiner schlaff herabhängender, vergrauter Segelfetzen
  shape(p, 2, T.WHITE_D, [[0.0, -9.4], [2.4, -7.8], [2.1, -5.2], [0.9, -6.1], [0.2, -4.8], [-0.4, -7.4]], 0.12);
  line(p, 3, T.INK, [[-1.8, -9.2], [-8.8, -3.6]], 0.1, 0.08);
  line(p, 3, T.INK, [[3.6, -7.2], [1.4, -0.8]], 0.1, 0.06);
  // Auseinandergebrochener Rumpf mit sichtbaren Spanten & gebrochenen Planken
  p.group();
  const stern = [[-10.4, -4.6], [-8.8, 0.6], [-2.0, 2.2], [-0.4, 0.2], [-1.6, -1.6], [-0.8, -3.1], [-2.6, -3.4], [-9.4, -5.6]];
  shape(p, 0, T.BARK, stern, 0.2);
  p.add(2, T.BARK_D, [[-8.6, -0.6], [-2.0, 2.1], [-0.5, 0.3], [-7.4, -1.8]]);
  p.add(3, T.TOWER_D, [[-9.2, -5.3], [-2.4, -3.3], [-1.4, -1.8], [-8.4, -3.8]]);
  for (const [rx, ry] of [[-1.5, -2.5], [-0.9, -1.4], [-0.6, -0.2]]) line(p, 4, T.BARK_L, [[rx, ry], [rx + 0.9, ry - 0.85]], 0.16, 0.06);
  p.add(4, T.SNOW, chaikin([[-9.8, -4.8], [-6.2, -3.6], [-3.8, -4.0], [-7.6, -5.4]], 1));
  const bow = [[1.4, 0.8], [2.4, -1.2], [1.5, -2.5], [3.6, -2.0], [9.4, -4.8], [10.4, -4.0], [8.8, 0.2], [2.8, 2.2]];
  shape(p, 0, T.BARK, bow, 0.2);
  p.add(2, T.STONE_L, [[6.4, -3.3], [9.4, -4.8], [10.3, -4.0], [8.4, -0.6], [6.6, -1.0]]);
  p.add(2, T.TOWER_D, [[1.4, 0.8], [2.4, -1.2], [1.5, -2.5], [3.8, -1.8], [3.0, 1.4]]);
  for (let i = 0; i < 3; i++) line(p, 4, T.BARK_L, [[-8.2, -2.6 + i * 0.75], [-2.2, -0.7 + i * 0.65]], 0.12, 0.06);
  line(p, 4, T.BARK_D, [[0.6, -0.2], [1.8, -1.9]], 0.18, 0.06);
  // Scharfe Eisschollen & kleine Splitter im Bruch
  p.group();
  floe(-0.2, 2.1, 2.5, 1.45, 0.35);
  floe(-4.8, 2.4, 3.8, 1.05, -0.06);
  floe(5.2, 2.1, 3.6, 1.0, 0.1);
}

// ---------------------------------------------------------------------------------------------- Probe: Stufe 2
/** Der Alte Weidenmann (Stilrunde): ohne Gesicht/Punktaugen — bedrohlich durch gedrehte Rinde, Spalt & Wurzelkrallen. */
function oldManWillow(p) {
  tufts(p, 0, 0.8, 7.2, 1.9, T.LEAF_D);
  p.group();
  for (const [x, y] of [[-6.4, 1.2], [-3.6, 1.9], [-1.0, 1.5], [3.6, 1.8], [6.4, 0.9]]) {
    line(p, 0, T.INK, [[x * 0.22, -1.8], [x * 0.6, 0.15], [x, y]], 1.25, 0.24);
    line(p, 1, T.BARK_D, [[x * 0.22, -1.8], [x * 0.6, 0.15], [x, y]], 0.9, 0.15);
  }
  p.group();
  shape(p, 0, T.BARK, chaikin([[-2.8, 0.6], [-2.1, -3.4], [-3.2, -6.9], [-1.5, -8.5], [1.2, -8.7], [2.9, -6.4], [2.0, -3.0], [2.9, 0.6]], 1), 0.22);
  p.add(2, T.BARK_D, chaikin([[0.55, 0.6], [0.65, -4], [1.3, -8.5], [2.9, -6.4], [2.0, -3.0], [2.9, 0.6]], 1));
  p.add(2, T.BARK_L, chaikin([[-2.3, -0.6], [-1.9, -5.8], [-1.0, -7.8], [-1.0, -1.4]], 1));
  // Tiefer gewundener Rindenspalt & feine Borkenfurchen (KEINE Augen, KEIN Gesicht!)
  p.add(3, T.INK, chaikin([[-0.5, 0.45], [-0.95, -2.2], [-0.15, -4.9], [0.55, -2.4], [0.3, 0.45]], 1));
  for (const fx0 of [-1.7, -1.2, 1.1, 1.7]) line(p, 3, T.HATCH, [[fx0, -0.6], [fx0 * 0.85, -3.8], [fx0 * 1.1, -6.6]], 0.14, 0.06);
  p.group();
  for (let i = 0; i < 6; i++) {
    const x = -5.0 + i * 2.0, y = -9.4 - Math.sin((i / 5) * Math.PI) * 2.3;
    const tone = i < 2 ? T.MOSS : i < 4 ? T.LEAF_D : T.PINE_D;
    shape(p, i < 2 ? 2 : 0, tone, chaikin(blob(x, y, 2.7, 2.1, 8, p.rng, 0.16), 2), 0.18);
  }
  p.group();
  for (let i = 0; i < 24; i++) {
    const t = i / 23, x = -7.0 + t * 14.0, y0 = -8.2 - Math.sin(t * Math.PI) * 2.2;
    const sway = (t - 0.5) * 1.4 + (p.rng() - 0.5) * 1.0, y1 = -4.2 + p.rng() * 3.8;
    line(p, i % 3, i % 3 === 0 ? T.LEAF_M : i % 2 ? T.PINE_D : T.LEAF_D, chaikin([[x, y0], [x + sway * 0.45, lerp(y0, y1, 0.45)], [x + sway, y1]], 1, false), 0.34, 0.08);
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
  // Laternenpfosten (dezenterer Lichtschein)
  shape(p, 3, T.BARK_D, rect(-9.6, -7.6, -9.1, -2.5), 0.14);
  line(p, 3, T.BARK_D, [[-9.35, -7.4], [-7.6, -7.2]], 0.22, 0.15);
  p.add(4, T.GLOW, oval(-7.6, -6.3, 0.72, 0.72, 10));
  shape(p, 4, T.WINDOW, rect(-7.88, -6.75, -7.32, -5.85), 0.12);
  shape(p, 5, T.INK, [[-8.06, -6.75], [-7.6, -7.18], [-7.14, -6.75]], 0.08);
  // Östlicher Anleger-Pfosten und feineres Führungsseil
  shape(p, 0, T.BARK_D, rect(9.0, -3.5, 9.7, 1.2), 0.14);
  line(p, 1, T.INK, [[-9.1, -4.4], [0.2, -3.35], [9.35, -2.8]], 0.12, 0.12);
  // Flacher hölzerner Prahm (abgenutzte Bohlen, feinere Kontur)
  p.group();
  const boat = [[-3.8, -0.4], [-2.5, 1.25], [5.8, 1.15], [7.2, -0.6], [6.4, -1.2], [-3.1, -1.1]];
  shape(p, 0, T.BARK, boat, 0.18);
  p.add(2, T.BARK_D, [[-2.6, 0.2], [-2.4, 1.15], [5.7, 1.05], [6.5, 0.1]]);
  p.add(2, T.BARK_L, [[-3.2, -1.0], [6.4, -1.1], [6.1, -0.2], [-2.9, -0.2]]);
  for (let x = -2.2; x <= 5.4; x += 1.25) line(p, 3, T.HATCH, [[x, -1.05], [x + 0.18, -0.18]], 0.1);
  // Geländer, Stakstange, Fässchen
  for (const x of [-2.4, 0.4, 3.2, 5.6]) shape(p, 3, T.BARK_D, rect(x - 0.16, -2.75, x + 0.16, -1.0), 0.08);
  line(p, 4, T.BARK_L, [[-2.5, -2.55], [5.8, -2.6]], 0.2, 0.2);
  line(p, 4, T.BARK_D, [[1.1, -0.9], [4.6, -5.8]], 0.2, 0.12);
  shape(p, 4, T.BARK_L, oval(-0.8, -1.5, 0.65, 0.76, 10), 0.14);
  p.add(5, T.INK, [[-1.4, -1.5], [-0.2, -1.5], [-0.2, -1.38], [-1.4, -1.38]]);
  // Bugwelle
  line(p, 5, T.FOAM, [[6.0, 0.9], [7.9, 0.1], [7.6, -0.6]], 0.28, 0.08);
}

// ---------------------------------------------------------------------------------------------- Probe: Stufe 3
/** Der Dreiviertelstein: verwitterter Kalkstein & eingesunkenes Pflaster (Leitmotiv, weicherer Hell-Dunkel-Übergang). */
function threeFarthingStone(p) {
  tufts(p, 0, 0.7, 6.0, 1.8, T.LEAF_D);
  // Eingesunkene Pflasterplatten (Arnor-Leitmotiv)
  for (let i = 0; i < 6; i++) {
    const rx = (p.rng() - 0.5) * 8.2, ry = 0.25 + p.rng() * 1.1;
    shape(p, 0, i % 2 ? T.STONE : T.STONE_L, oval(rx, ry, 0.62, 0.26, 6), 0.1);
  }
  p.group();
  const left = [[-3.0, 0.6], [-2.8, -4.3], [-1.5, -7.1], [0.15, -7.6], [0.3, 0.85]];
  const right = [[0.15, -7.6], [1.85, -6.9], [2.95, -4.0], [3.05, 0.5], [0.3, 0.85]];
  shape(p, 0, T.STONE_L, left, 0.2);
  shape(p, 0, T.STONE, right, 0.2);
  p.add(2, T.ROCK_D, [[1.35, -7.1], [2.95, -4.0], [3.05, 0.5], [1.1, 0.75]]);
  line(p, 2, T.HATCH, [[0.15, -7.4], [0.3, 0.75]], 0.16, 0.12);
  for (let k = 0; k < 3; k++) {
    const y = -5.4 + k * 1.2;
    line(p, 3, T.HATCH, [[-1.9, y], [-0.6, y + 0.08]], 0.14, 0.1);
    line(p, 3, T.STONE_L, [[0.85, y + 0.1], [2.15, y - 0.05]], 0.12, 0.08);
  }
  p.add(3, T.MOSS, chaikin([[-2.8, 0.5], [-2.8, -2.0], [-2.0, -2.8], [-1.3, -1.2], [-1.0, 0.6]], 1));
  // Schlichter verwitterter Wegweiser
  p.group();
  shape(p, 0, T.BARK_D, rect(4.2, -5.8, 4.75, 0.5), 0.14);
  shape(p, 1, T.STONE_L, [[3.3, -5.1], [6.1, -5.4], [6.6, -4.75], [6.0, -4.1], [3.3, -4.35]], 0.14);
  line(p, 2, T.HATCH, [[3.8, -4.78], [5.7, -4.82]], 0.12);
}

/** Der Festbaum bei Hobbingen (Runde 4): alter knorriger Baum mit tief unregelmäßiger Krone, kleinen Tischen & leisem Zelt. */
function partyTree(p) {
  tufts(p, 0, 1.0, 9.8, 2.3, T.LEAF_D);
  // Breite, verwitterte Wurzeln & knorriger, leicht gedrehter alter Stamm
  p.group();
  for (const [x, y] of [[-5.2, 1.3], [-2.5, 1.8], [0.4, 1.9], [3.1, 1.6], [5.4, 1.1]]) {
    line(p, 0, T.INK, [[x * 0.22, -1.6], [x * 0.58, 0.2], [x, y]], 1.05, 0.16);
    line(p, 1, T.BARK_D, [[x * 0.22, -1.6], [x * 0.58, 0.2], [x, y]], 0.78, 0.12);
  }
  shape(p, 0, T.BARK, chaikin([[-2.1, 0.9], [-1.5, -2.6], [-2.2, -5.8], [-1.1, -8.2], [1.4, -7.9], [1.8, -5.4], [1.3, -2.5], [2.3, 0.9]], 1), 0.16);
  p.add(2, T.BARK_D, [[0.3, 0.9], [0.35, -4.6], [0.9, -7.9], [1.8, -5.4], [1.3, -2.5], [2.3, 0.9]]);
  // Sichtbare, weit ausladende Äste in die Lücken der Krone
  for (const pts of [
    [[-1.0, -5.8], [-4.2, -8.2], [-7.2, -9.2]],
    [[-0.4, -7.2], [-2.4, -10.8], [-3.8, -13.1]],
    [[0.8, -6.5], [3.6, -8.9], [6.4, -10.2]],
    [[0.4, -7.4], [2.0, -11.4], [2.8, -13.0]],
  ]) line(p, 2, T.BARK_D, pts, 0.78, 0.2);
  // Tief unregelmäßige, zerteilte Laubkrone mit Luftlücken (keine Bilderbuch-Kugel!)
  p.group();
  const sprays = [
    [-7.6, -9.6, 3.1, 1.8, T.PINE_D, 0], [-4.4, -8.8, 2.5, 1.6, T.LEAF_D, 1],
    [-4.8, -12.6, 3.3, 2.0, T.PINE_D, 0], [-2.6, -13.6, 2.9, 1.9, T.LEAF_D, 2],
    [0.2, -11.4, 2.4, 1.6, T.LEAF_D, 1], [3.2, -13.2, 3.0, 1.8, T.PINE_D, 0],
    [6.6, -10.4, 3.2, 1.9, T.PINE_D, 0], [4.1, -9.2, 2.4, 1.5, T.LEAF_D, 1],
    [-6.2, -10.6, 2.3, 1.4, T.LEAF_M, 3], [-3.2, -13.2, 2.2, 1.3, T.LEAF_L, 4],
    [2.6, -12.4, 2.3, 1.3, T.LEAF_M, 3], [5.8, -10.9, 2.1, 1.2, T.LEAF_M, 3],
  ];
  for (const [cx, cy, rx, ry, tone, lvl] of sprays) {
    shape(p, lvl, tone, chaikin(blob(cx, cy, rx, ry, 7, p.rng, 0.28), 1), 0.13);
  }
  // Zurückhaltende Leinen-Wimpelschnur (nur kurz links/rechts gespannt)
  p.group();
  const tones = [T.WHITE_D, T.STONE_L, T.GOLD_D];
  for (const [x0, y0, x1, y1, sag] of [[-7.0, -7.8, -1.9, -6.7, 1.0], [1.7, -6.7, 6.8, -7.6, 0.9]]) {
    const pts = Array.from({ length: 5 }, (_, i) => {
      const t = i / 4;
      return [lerp(x0, x1, t), lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag];
    });
    line(p, 0, T.INK, pts, 0.09, 0.09);
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      shape(p, 1, tones[i % 3], [[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2 + 0.72]], 0.07);
    }
  }
  // Kleines, zurückhaltendes Leinenzelt seitlich rechts & niedrige Holztische links
  p.group();
  shape(p, 0, T.WHITE_D, [[4.0, 0.9], [4.4, -1.7], [6.4, -2.5], [8.5, -1.6], [8.9, 0.9]], 0.12);
  p.add(2, T.STONE_L, [[6.4, -2.5], [8.5, -1.6], [8.9, 0.9], [6.4, 0.9]]);
  p.add(2, T.BARK_D, [[5.6, 0.9], [5.8, -0.7], [7.0, -0.7], [7.2, 0.9]]);
  for (const tx of [-6.0, -3.2]) {
    shape(p, 0, T.BARK_D, rect(tx - 1.1, 0.15, tx - 0.85, 1.0), 0.08);
    shape(p, 0, T.BARK_D, rect(tx + 0.85, 0.15, tx + 1.1, 1.0), 0.08);
    shape(p, 1, T.WHITE_D, rect(tx - 1.28, -0.32, tx + 1.28, 0.24), 0.1);
    p.add(2, T.STONE_L, rect(tx - 1.28, -0.32, tx + 1.28, -0.05));
  }
}

// ---------------------------------------------------------------------------------------------- Probe: Stufe 4 (Geheimnis 1)
/** Winziger Klickflächen-Anker für Motive, die bereits fest in places.js gezeichnet sind (keine Doppelzeichnung). */
const placeAnchor = (p) => p.add(0, T.STONE_L, oval(0, 0, 0.3, 0.2, 6));

// ---------------------------------------------------------------------------------------------- Paket A: Auenland, Alter Wald, Hügelgräberhöhen
/** Tom Bombadils Haus: eingewachsenes Steinhaus mit Moosdach, blauer Tür und Seerosen. */
function bombadilsHouse(p) {
  tufts(p, 0, 1.0, 9.6, 2.5, T.LEAF_D);
  fence(p, -9.8, -5.2, 0.85, 1.25);
  fence(p, 5.2, 9.8, 0.75, 1.3);
  house(p, 0, 0.4, 9.2, 4.3, MAT.stone, ROOF.thatch, { rh: 3.5, win: 2, door: 0, chimney: "smoke", beams: true });
  p.group();
  // Moosfleck am alten Dach & blaue Haustür
  mossPatch(p, 0, -2.4, -5.0, 1.4, 0.58);
  shape(p, 1, T.ROOF_B, rect(-1.02, -2.5, 1.02, 0.4), 0.12);
  p.add(2, T.GOLD_D, oval(0.55, -1.05, 0.14, 0.14, 6));
  // Seerosen-Büschel am Wegesrand (dezenter)
  for (const [lx, ly] of [[-7.2, 2.1], [-5.2, 2.4], [6.4, 2.2]]) {
    p.add(0, T.LEAF_D, oval(lx, ly, 0.82, 0.34, 8));
    p.add(1, T.WHITE_D, oval(lx, ly - 0.16, 0.3, 0.22, 6));
    p.add(2, T.GOLD_D, oval(lx, ly - 0.16, 0.12, 0.1, 6));
  }
  for (let i = 0; i < 3; i++) {
    const sx = -4.2 + i * 0.9;
    line(p, 0, T.LEAF_D, [[sx, 0.8], [sx + 0.1, -1.35]], 0.14, 0.08);
    p.add(1, T.GOLD_D, oval(sx + 0.1, -1.5, 0.38, 0.32, 7));
    p.add(2, T.BARK_D, oval(sx + 0.1, -1.5, 0.16, 0.14, 6));
  }
}

/** Offenes Hügelgrab: rissiges Megalith-Tor, eingesunkenes Pflaster (Leitmotiv) und altes Schwert. */
function openBarrow(p) {
  const foot = fx({ foot: { y: 1.0, len: 2.2 } });
  const mound = domeRing(0, 1.0, 9.6, 6.6, 18);
  p.add(0, T.GRASS, mound, foot);
  p.add(1, T.HILL_D, [[1.8, 1.0], [3.6, -4.6], [7.2, -3.2], [9.6, 1.0]], foot);
  p.add(1, T.GRASS_L, chaikin([[-7.2, -1.4], [-3.8, -5.2], [0.2, -5.4], [-3.4, -2.6]], 2), foot);
  tufts(p, 0, 1.2, 8.8, 1.8, T.LEAF_D);
  for (const [px, py] of [[-4.8, 1.5], [-1.8, 1.8], [2.4, 1.7]]) shape(p, 0, T.STONE, oval(px, py, 0.8, 0.28, 6), 0.1);
  // Schiefes verwittertes Megalith-Tor mit Riss & Moos
  p.group();
  shape(p, 0, T.TOWER_D, [[-2.6, 1.0], [-2.2, -4.6], [2.2, -4.6], [2.6, 1.0]], 0.14);
  shape(p, 1, T.STONE_L, [[-4.0, 1.2], [-3.5, -5.2], [-2.0, -5.0], [-2.2, 1.2]], 0.18);
  shape(p, 1, T.STONE, [[2.0, 1.2], [2.2, -5.0], [3.8, -5.2], [4.1, 1.2]], 0.18);
  shape(p, 2, T.STONE_L, [[-4.8, -4.8], [-4.2, -6.7], [4.0, -6.4], [4.9, -4.6]], 0.18);
  p.add(3, T.ROCK_D, [[0.8, -6.4], [4.0, -6.4], [4.9, -4.6], [0.6, -4.8]]);
  line(p, 3, T.INK, [[-0.8, -6.5], [-0.4, -5.4], [-0.9, -4.8]], 0.14, 0.08);
  mossPatch(p, 3, -3.4, -5.8, 0.95, 0.45);
  p.add(2, T.MIST, chaikin([[-3.4, 0.8], [-1.6, -1.6], [1.4, -1.4], [3.8, 0.9], [1.0, 1.9], [-2.2, 1.6]], 2), fx({ soft: true, a: 0.45 }));
  line(p, 3, T.WHITE_D, [[0.2, 0.4], [-0.4, -2.5]], 0.28, 0.08);
  line(p, 3, T.GOLD_D, [[-0.95, -0.8], [0.65, -1.0]], 0.22, 0.18);
  p.group();
  shape(p, 0, T.STONE, [[-0.6, -5.8], [-0.5, -9.2], [0.2, -9.9], [0.8, -9.0], [0.7, -5.8]], 0.16);
}

// ---------------------------------------------------------------------------------------------- Eigene Figuren (Stilrunde — nicht aus hires_figures.js!)
/** Dünne, maßstabsgetreue Kontur für unsere Figuren: wächst behutsam mit der Größe. */
const figInk = (k) => Math.min(0.18, 0.08 + k * 0.09);

/**
 * Eigenes Pferd in natürlichen Proportionen (Schulter, Brust, Widerrist, langer gerader Kopf ~2/5 Widerristhöhe,
 * schlanke gegliederte Beine mit Fessel & Huf, kein Punktauge). s=1 nach rechts, -1 nach links; y=0 Boden.
 */
function eriadorHorse(p, x, y, k, s, coat, o = {}) {
  const m = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
  const w = figInk(k), shade = o.dark ?? T.TOWER_D, mane = o.mane ?? T.INK, rim = o.rim ?? null;
  p.group();
  p.add(0, T.SHADOW, oval(x + 0.3 * s * k, y, 5.4 * k, 0.55 * k, 10));
  // Ferne Beine (hinten & vorn), schlank zulaufend mit Gelenkknick
  const rearFar = [[-3.1, -5.6], [-3.8, -3.5], [-4.3, -1.7], [-3.9, 0]];
  const frontFar = [[3.3, -5.4], [4.0, -3.2], [4.7, -1.5], [5.1, -0.1]];
  for (const pts of [rearFar, frontFar]) line(p, 0, shade, m(pts), 0.72 * k, 0.36 * k);
  // Schweif in ruhiger Biegung
  line(p, 0, mane, m([[-4.3, -8.5], [-5.5, -7.8], [-5.9, -5.2], [-5.5, -3.0]]), 0.78 * k, 0.18 * k);
  // Rumpf, schräge Schulter, hoher Widerrist, geschwungener Hals & schmaler Kopf
  const outline = chaikin([
    [-4.3, -8.6], [-2.8, -9.1], [-0.4, -8.9], [1.6, -9.6], [2.9, -9.6], [3.9, -11.4], [5.0, -12.8],
    [5.8, -13.1], [6.4, -14.1], [6.6, -13.0], [7.8, -11.5], [8.7, -10.1], [8.5, -9.4], [7.7, -9.4],
    [6.6, -10.2], [5.6, -10.2], [4.4, -7.8], [3.8, -5.5], [1.4, -4.9], [-1.8, -5.1], [-3.8, -5.8], [-4.6, -7.2],
  ], 1);
  if (rim !== null) line(p, 1, rim, m([[-4.2, -8.7], [-2.6, -9.2], [1.6, -9.7], [2.9, -9.7], [5.0, -12.9], [6.2, -13.9], [8.6, -10.0]]), 0.24 * k, 0.1 * k);
  shape(p, 1, coat, m(outline), w);
  // Bauch- und Backenschatten für echte Körpertiefe
  p.add(3, T.SHADOW, m(chaikin([[-3.8, -6.2], [-1.6, -5.6], [1.8, -5.4], [3.6, -6.0], [3.5, -5.4], [1.4, -4.9], [-1.8, -5.1], [-3.8, -5.8]], 1)));
  p.add(3, T.SHADOW, m([[5.9, -11.8], [7.3, -10.4], [6.6, -10.1], [5.5, -10.9]]));
  // Nahe Beine (im Schritt leicht versetzt, deutlicher Huf)
  const rearNear = [[-3.7, -5.9], [-4.4, -3.7], [-5.2, -1.9], [-4.8, 0]];
  const frontNear = [[2.6, -5.5], [2.4, -3.2], [2.1, -1.5], [2.4, 0]];
  for (const pts of [rearNear, frontNear]) {
    line(p, 2, T.INK, m(pts), 0.92 * k, 0.44 * k);
    line(p, 3, coat, m(pts), 0.72 * k, 0.34 * k);
    p.add(4, T.INK, m([[pts[3][0] - 0.32, 0], [pts[3][0] + 0.42, 0], [pts[3][0] + 0.28, -0.45], [pts[3][0] - 0.24, -0.45]]));
  }
  // Mähne entlang des Kammbogens
  line(p, 3, mane, m([[5.6, -13.1], [4.3, -11.7], [3.0, -9.9]]), 0.76 * k, 0.3 * k);
  if (o.tack !== undefined) {
    shape(p, 4, o.tack, m([[-1.0, -9.1], [1.8, -9.5], [2.0, -7.2], [-0.8, -6.9]]), w * 0.7);
    line(p, 5, o.rein ?? T.INK, m([[7.9, -9.9], [5.2, -9.2], [2.4, -9.9]]), 0.16 * k);
  }
}

/**
 * Eigene menschliche / elbische Gestalt (~7,5 Köpfe hoch, geneigte natürliche Haltung, Gesicht im Schatten).
 * s=1 nach rechts, -1 nach links; y=0 Boden; o: tall (Elb), cloak, trim, staff, lantern, stride.
 */
function eriadorFigure(p, x, y, k, s, cloak, o = {}) {
  const h = o.tall ? 13.6 : 12.0, lean = o.lean ?? 0.05;
  const m = (pts) => pts.map(([a, b]) => [x + (a - b * lean) * s * k, y + b * k]);
  const w = figInk(k), st = o.stride ?? 0.45;
  p.group();
  p.add(0, T.SHADOW, oval(x + 0.2 * s * k, y, 1.9 * k, 0.38 * k, 8));
  for (const d of [-1, 1]) p.add(0, T.INK, m([[d * st - 0.35, -1.2], [d * st - 0.28, 0], [d * st + 0.52, 0], [d * st + 0.3, -1.2]]));
  // Schmaler, asymmetrisch fallender Reisemantel
  const mantle = chaikin([
    [-1.65 - st * 0.6, -0.7], [-1.35, -h * 0.45], [-1.25, -h * 0.72], [-0.6, -h * 0.81],
    [0.55, -h * 0.81], [1.15, -h * 0.71], [1.25, -h * 0.42], [1.35 + st * 0.3, -0.7], [0.2, -0.5], [-0.9, -0.8],
  ], 1);
  shape(p, 1, cloak, m(mantle), w);
  // Licht- und Schattenseite (Licht von links oben)
  p.add(3, T.SHADOW, m([[-1.6 - st * 0.5, -0.8], [-1.25, -h * 0.72], [-0.4, -h * 0.79], [-0.5, -0.65]]));
  if (o.trim !== undefined) line(p, 3, o.trim, m([[0.85, -h * 0.72], [0.95, -h * 0.42], [1.15 + st * 0.2, -0.8]]), 0.22 * k, 0.14 * k);
  // Kopf mit Kapuze — kein Gesicht, kein Punktauge
  const hood = chaikin([[-0.95, -h * 0.79], [-0.88, -h * 0.93], [-0.15, -h], [0.65, -h * 0.95], [0.76, -h * 0.84], [0.3, -h * 0.78]], 1);
  shape(p, 2, cloak, m(hood), w * 0.9);
  p.add(4, T.INK, m([[0.22, -h * 0.94], [0.68, -h * 0.9], [0.64, -h * 0.82], [0.2, -h * 0.81]])); // Gesichtsschatten
  if (o.staff) line(p, 4, T.BARK_L, m([[1.65, 0], [1.55, -h * 0.78], [1.7, -h * 1.08]]), 0.26 * k, 0.15 * k);
  if (o.lantern) {
    const [lx, ly] = m([[2.05, -h * 0.62]])[0];
    line(p, 4, T.INK, m([[1.15, -h * 0.66], [2.05, -h * 0.66]]), 0.14 * k);
    p.add(4, T.GLOW, oval(lx, ly + 0.55 * k, 0.95 * k, 0.95 * k, 9));
    shape(p, 5, T.WINDOW, [[lx, ly], [lx + 0.36 * k, ly + 0.55 * k], [lx, ly + 1.05 * k], [lx - 0.36 * k, ly + 0.55 * k]], 0.1 * k);
  }
}

/**
 * Eigenes Tier 3 — Schwan in ruhiger Wasserhaltung (langer gebogener S-Hals, schattierter Flügelbogen, kein Punktauge).
 */
function eriadorSwan(p, x, y, k, s) {
  const m = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
  const w = figInk(k);
  p.group();
  line(p, 0, T.FOAM, m([[-3.8, 0.25], [3.6, 0.15]]), 0.28 * k, 0.08 * k);
  // Spiegelung im dunklen Wasser
  p.add(0, T.WATER_L, m(chaikin([[-3.2, 0.5], [0, 0.8], [3.0, 0.5], [0, 0.25]], 1)));
  // Rumpf & leicht aufgestelltes Flügelgefieder
  shape(p, 1, T.WHITE, m(chaikin([[-3.4, -0.1], [-2.2, -1.6], [0.2, -1.9], [2.4, -1.1], [3.0, -0.1], [1.6, 0.35], [-2.0, 0.35]], 1)), w);
  p.add(3, T.WHITE_D, m(chaikin([[-2.8, -0.5], [-1.0, -1.7], [0.9, -1.5], [-0.4, -0.2], [-2.2, 0.0]], 1)));
  // Eleganter S-Hals & schmaler Kopf mit dunklem Schnabelansatz (ohne Punktauge)
  line(p, 2, T.INK, m([[2.0, -0.7], [2.8, -2.0], [2.5, -3.5], [3.1, -4.4]]), 0.9 * k, 0.5 * k);
  line(p, 3, T.WHITE, m([[2.0, -0.7], [2.8, -2.0], [2.5, -3.5], [3.1, -4.4]]), 0.66 * k, 0.36 * k);
  shape(p, 4, T.WHITE, m(chaikin([[2.7, -4.5], [3.4, -4.8], [4.0, -4.4], [3.5, -4.0], [2.8, -4.1]], 1)), w * 0.7);
  p.add(5, T.BARK_D, m([[3.9, -4.45], [4.55, -4.2], [3.85, -4.0]]));
}

/** Eigenes Schaf in natürlichen Proportionen (schmaler Kopf, schlanke Beine, gestuftes Vlies, kein Wollball). */
function eriadorSheep(p, x, y, k, s, graze = false) {
  const m = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
  const w = figInk(k);
  p.group();
  p.add(0, T.SHADOW, oval(x, y, 2.8 * k, 0.38 * k, 8));
  for (const lx of [-1.7, -1.0, 1.0, 1.6]) line(p, 0, T.TOWER_D, m([[lx, -1.8], [lx + 0.08, 0]]), 0.38 * k, 0.22 * k);
  shape(p, 1, T.WHITE, m(chaikin([[-2.3, -2.5], [-1.7, -3.5], [0.2, -3.6], [1.9, -3.3], [2.3, -2.3], [1.7, -1.5], [-1.6, -1.5], [-2.4, -2.0]], 1)), w);
  p.add(3, T.WHITE_D, m(chaikin([[-2.2, -2.0], [-1.5, -1.5], [1.7, -1.5], [2.2, -2.1], [0.4, -2.1], [-1.4, -2.2]], 1)));
  // Kopf & gesenktes Ohr
  const head = graze
    ? [[1.8, -2.7], [2.7, -1.7], [3.3, -0.7], [2.8, -0.4], [2.2, -1.2], [1.6, -2.1]]
    : [[1.7, -2.8], [2.4, -3.7], [3.4, -3.3], [3.2, -2.7], [2.3, -2.5], [1.7, -2.2]];
  shape(p, 2, T.STONE_L, m(chaikin(head, 1)), w * 0.8);
  p.add(4, T.TOWER_M, m(graze ? [[2.8, -1.1], [3.3, -0.7], [2.8, -0.4], [2.5, -0.9]] : [[2.7, -3.5], [3.4, -3.3], [3.2, -2.7], [2.5, -2.8]]));
}

/** Eigener schlanker Hütehund (wachsam liegend/stehend, ohne Kastenform). */
function eriadorHound(p, x, y, k, s) {
  const m = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
  const w = figInk(k);
  p.group();
  p.add(0, T.SHADOW, oval(x, y, 2.2 * k, 0.3 * k, 8));
  for (const lx of [-1.4, -0.8, 0.9, 1.4]) line(p, 0, T.BARK_D, m([[lx, -1.3], [lx + 0.08, 0]]), 0.3 * k, 0.16 * k);
  line(p, 0, T.BARK_D, m([[-1.8, -1.8], [-2.7, -2.3], [-3.0, -1.7]]), 0.34 * k, 0.12 * k);
  shape(p, 1, T.BARK, m(chaikin([[-1.8, -1.9], [-0.4, -2.1], [1.2, -2.3], [1.9, -2.9], [2.7, -2.5], [2.5, -2.0], [1.7, -1.8], [1.2, -1.2], [-1.3, -1.2], [-1.9, -1.6]], 1)), w);
  p.add(3, T.WHITE_D, m([[1.0, -1.6], [1.8, -2.0], [2.5, -2.0], [1.8, -1.5]])); // heller Kragen für Nacht
  p.add(3, T.STONE_L, m([[-1.6, -2.0], [-0.2, -2.2], [1.2, -2.4], [1.9, -3.0]]));
}

/** Eigener gleitender Vogel (spitze geschwungene Schwingen & schlanker Rumpf, kein V-Haken). */
function eriadorBird(p, x, y, span, coat, edge, rim = null, o = {}) {
  const k = span / 18;
  const pts = [
    [-9, -0.6], [-5.2, -2.6], [-1.2, -1.6], [0, -2.6], [1.2, -1.6], [5.4, -2.5], [9, -0.5],
    [5.8, -0.9], [1.8, 0.2], [0.8, 2.2], [0, 2.6], [-0.8, 2.2], [-1.8, 0.2], [-5.8, -0.9],
  ].map(([a, b]) => [x + a * k, y + b * k]);
  if (rim !== null) line(p, 0, rim, [[-8.8, -0.7], [-5.1, -2.85], [0, -1.9], [5.2, -2.75], [8.8, -0.6]].map(([a, b]) => [x + a * k, y + b * k]), (o.rimW ?? 0.38) * k, 0.14 * k);
  shape(p, 1, coat, pts, Math.max(0.1, (o.inkW ?? 0.14) * k));
  p.add(3, edge, [[-8.8, -0.5], [-5.2, -2.2], [-1.4, -0.8], [-5.8, -0.8]].map(([a, b]) => [x + a * k, y + b * k]));
  p.add(3, edge, [[8.8, -0.5], [5.2, -2.1], [1.4, -0.8], [5.8, -0.8]].map(([a, b]) => [x + a * k, y + b * k]));
}

/** Schwarzer Reiter (freigegebener Maßstab — nur heller Mondsaum für Nacht leicht verdeutlicht). */
function blackRider(p) {
  tufts(p, 0, 0.7, 5.2, 1.0);
  p.add(0, T.EARTH, chaikin([[-6.4, 0.7], [0, 0.35], [6.6, 0.7]], 1), fx({ soft: true, a: 0.48 }));
  eriadorHorse(p, 0, 0, 0.68, 1, T.TOWER_D, { dark: T.INK, mane: T.INK, rim: T.WHITE_D, tack: T.TOWER_M, rein: T.WHITE_D });
  p.group();
  const cloak = chaikin([
    [1.1, -6.4], [1.0, -9.2], [0.6, -10.5], [-0.35, -10.6], [-1.3, -9.1], [-2.8, -6.6],
    [-3.7, -5.0], [-2.4, -4.9], [-0.9, -5.9], [0.2, -5.5], [0.9, -4.1], [1.4, -4.3],
  ], 1);
  shape(p, 0, T.INK, cloak, 0.14);
  p.add(2, T.TOWER_M, [[-0.5, -10.1], [-1.5, -8.5], [-3.2, -5.6], [-2.5, -5.5], [-0.8, -8.6]]);
  shape(p, 2, T.TOWER_D, chaikin([[-0.5, -10.2], [-0.3, -11.4], [0.45, -11.8], [1.1, -11.1], [1.05, -10.1], [0.35, -9.9]], 1), 0.12);
  p.add(4, T.INK, [[0.35, -11.3], [1.0, -11.0], [0.95, -10.2], [0.32, -10.2]]);
  line(p, 4, T.WHITE, [[-3.5, -5.05], [-1.3, -9.0], [-0.35, -11.2], [0.45, -11.8]], 0.24, 0.1); // leicht deutlicherer Mondlicht-Saum für Nacht
  line(p, 3, T.TOWER_D, [[0.9, -8.6], [2.4, -7.8], [3.5, -7.1]], 0.44, 0.24);
}

/** Gasthaus Zum Grünen Drachen in Wasserau: gedrungenes Stein-Fachwerkhaus mit Reetdach und kleinem Schild. */
function greenDragon(p) {
  tufts(p, 0, 1.0, 8.6, 2.2, T.LEAF_D);
  house(p, -0.8, 0.6, 9.6, 4.1, MAT.grey, ROOF.thatch, { rh: 3.4, win: 3, door: -0.2, chimney: "smoke", round: true, beams: true });
  p.group();
  shape(p, 0, T.BARK_D, rect(5.1, -6.0, 5.55, 0.8), 0.12);
  line(p, 0, T.BARK_D, [[5.35, -5.85], [7.8, -5.8]], 0.2, 0.14);
  shape(p, 1, T.WHITE_D, rect(5.8, -5.3, 7.6, -3.5), 0.14);
  p.add(2, T.PINE_D, chaikin([[6.1, -3.9], [6.4, -4.6], [6.8, -5.0], [7.3, -4.6], [7.1, -4.1]], 1));
  for (const bx of [-4.6, -3.5]) shape(p, 2, T.BARK_L, oval(bx, 0.4, 0.54, 0.68, 9), 0.12);
}

/** Bauer Maggots Hof: niedrige Hütte, natürliches Pilzbeet und zwei eigene schlanke Hofhunde. */
function maggotsFarm(p) {
  tufts(p, 0, 1.0, 9.0, 2.4, T.LEAF_D);
  house(p, -2.4, 0.4, 7.6, 3.6, MAT.white, ROOF.thatch, { rh: 2.8, win: 2, door: 0.25, chimney: "smoke", beams: true });
  fence(p, 1.6, 8.4, 0.95, 1.05);
  p.group();
  p.add(0, T.EARTH, chaikin([[2.2, 0.9], [2.4, -0.45], [7.8, -0.55], [8.0, 1.0]], 1), fx({ soft: true, a: 0.72 }));
  for (let i = 0; i < 6; i++) {
    const mx = 2.8 + i * 0.85, my = 0.25 + (i % 2) * 0.4;
    p.add(1, T.BARK_L, rect(mx - 0.12, my - 0.36, mx + 0.12, my + 0.1));
    shape(p, 2, T.WHITE_D, chaikin([[mx - 0.4, my - 0.28], [mx, my - 0.78], [mx + 0.4, my - 0.28]], 1), 0.1);
  }
  // Zwei eigene schlanke Hofhunde statt runder Klötze
  eriadorHound(p, 3.0, 1.95, 0.65, 1);
  eriadorHound(p, 6.8, 1.85, 0.62, -1);
}

/** Der Hohe Hag: dichte verfilzte Dornenhecke statt gleichmäßiger Kugeln, mit kleinem Tunnel-Torbogen. */
function highHay(p) {
  tufts(p, 0, 1.0, 10.6, 2.0, T.LEAF_D);
  p.group();
  // Verfilzte, unregelmäßige Heckenbänke links und rechts
  shape(p, 0, T.PINE_D, chaikin([[-10.4, 0.9], [-10.0, -3.4], [-7.8, -4.6], [-5.2, -3.8], [-2.5, -4.2], [-2.2, 0.9]], 1), 0.18);
  shape(p, 0, T.PINE_D, chaikin([[2.2, 0.9], [2.6, -4.0], [5.4, -4.7], [8.0, -3.7], [10.1, -3.2], [10.4, 0.9]], 1), 0.18);
  for (let i = 0; i < 10; i++) {
    const x = i < 5 ? -9.2 + i * 1.55 : 2.9 + (i - 5) * 1.55;
    p.add(2, i % 2 ? T.LEAF_D : T.MIRK_M, chaikin(blob(x, -1.8 - (i % 3) * 0.65, 1.35, 1.25, 7, p.rng, 0.22), 1));
    line(p, 3, T.BARK_D, [[x, -0.4], [x + (i % 2 ? 0.45 : -0.45), -3.2]], 0.14, 0.05);
  }
  p.group();
  shape(p, 0, T.STONE_L, [[-2.4, 0.8], [-2.2, -4.8], [2.2, -4.8], [2.4, 0.8]], 0.18);
  shape(p, 1, T.TOWER_D, [[-1.35, 0.8], [-1.35, -3.3], [0, -4.1], [1.35, -3.3], [1.35, 0.8]], 0.12);
  line(p, 2, T.BARK_L, [[-1.1, 0.6], [-1.1, -3.0], [0, -3.8]], 0.18, 0.12);
  p.add(3, T.GLOW, oval(0, -5.1, 0.6, 0.6, 8));
  shape(p, 3, T.WINDOW, oval(0, -5.1, 0.28, 0.34, 8), 0.1);
}

/** Lichtung des Freudenfeuers: unregelmäßiger Ring verkohlter Stümpfe & umgestürzter Stämme um kalte Asche. */
function bonfireGlade(p) {
  tufts(p, 0, 1.0, 8.8, 2.5);
  // Heller abgestufter Aschefleck (im Nacht-Stil klar lesbar, in Papier & Farbe ruhig aschgrau)
  p.add(0, T.STONE, chaikin(blob(0, 0.35, 5.2, 1.9, 14, p.rng, 0.16), 1), fx({ soft: true, a: 0.72 }));
  p.add(1, T.ASH, chaikin(blob(0.2, 0.25, 3.8, 1.3, 12, p.rng, 0.18), 1), fx({ soft: true, a: 0.85 }));
  p.add(2, T.TOWER_D, chaikin(blob(-0.1, 0.15, 2.0, 0.7, 9, p.rng, 0.2), 1), fx({ soft: true, a: 0.7 }));
  // Zwei umgestürzte verkohlte Stämme in schrägem Winkel am Aschefleck
  line(p, 3, T.STONE_L, [[-3.1, 0.8], [-0.4, -0.35]], 0.68, 0.48);
  line(p, 4, T.TOWER_D, [[-3.0, 0.82], [-0.45, -0.3]], 0.5, 0.34);
  line(p, 3, T.STONE_L, [[1.4, 1.15], [4.3, -0.15]], 0.64, 0.42);
  line(p, 4, T.TOWER_D, [[1.45, 1.15], [4.2, -0.1]], 0.46, 0.3);
  // Unregelmäßig im Kreis verteilte, unterschiedlich hohe verkohlte Stümpfe (helle Schnittflächen für Nacht!)
  const stump = (sx, sy, h, w, lean) => {
    shape(p, 2, T.TOWER_D, [[sx - w, sy + 0.55], [sx - w * 0.78 + lean, sy - h], [sx + w * 0.15 + lean, sy - h - 0.55], [sx + w * 0.72 + lean, sy - h + 0.25], [sx + w, sy + 0.55]], 0.18);
    p.add(4, T.STONE_L, [[sx - w * 0.78 + lean, sy - h], [sx + w * 0.15 + lean, sy - h - 0.55], [sx + w * 0.72 + lean, sy - h + 0.25], [sx - w * 0.15 + lean, sy - h + 0.38]]); // helle Schnitt-/Aschekante
    line(p, 4, T.WHITE_D, [[sx - w * 0.88, sy + 0.4], [sx - w * 0.72 + lean, sy - h + 0.1]], 0.16, 0.09); // Lichtsaum links
  };
  // Hinterer Bogen, weiter hinten & höher/tiefer gemischt
  stump(-4.8, -0.95, 2.5, 0.95, -0.25);
  stump(-1.4, -1.6, 3.6, 1.1, 0.18);
  stump(2.6, -1.45, 1.75, 0.88, 0.22);
  // Seitlicher & vorderer Bogen (deutlich rund angeordnet, nicht als Reihe!)
  stump(-6.5, 0.85, 1.4, 0.85, -0.35);
  stump(6.0, 0.7, 2.9, 1.05, 0.3);
  stump(-0.9, 1.75, 1.15, 0.75, -0.15);
  // Vereinzeltes junges Grün aus der kalten Asche
  for (const [gx, gy] of [[-4.0, 0.9], [0.8, 0.5], [4.9, 1.1], [-2.5, -0.9]]) {
    line(p, 5, T.LEAF_L, [[gx, gy], [gx + 0.35, gy - 1.15]], 0.18, 0.05);
  }
}

/** Beutelsends Gartentor bei Frodos Aufbruch im Herbst 3018 (feineres gealtertes Holztor). */
function bilbosGate(p) {
  tufts(p, 0, 0.8, 6.0, 1.5, T.LEAF_D);
  p.add(0, T.EARTH, chaikin([[-1.8, 1.2], [-1.0, -0.6], [1.0, -0.6], [1.8, 1.2]], 1), fx({ soft: true, a: 0.6 }));
  p.group();
  for (const s of [-1, 1]) {
    shape(p, 0, T.WHITE_D, rect(s * 3.1 - 0.26, -4.5, s * 3.1 + 0.26, 0.8), 0.12);
    shape(p, 1, T.STONE_L, rect(s * 3.1 - 0.4, -4.85, s * 3.1 + 0.4, -4.35), 0.1);
  }
  shape(p, 1, T.WHITE_D, [[-2.8, -3.3], [-0.45, -3.1], [-0.45, 0.35], [-2.8, 0.55]], 0.12);
  for (const y of [-2.3, -1.2]) line(p, 2, T.BARK_D, [[-2.8, y], [-0.45, y + 0.1]], 0.1);
  // Kleineres Reisebündel & schlanker Wanderstab
  shape(p, 2, T.BARK, oval(1.4, 0.15, 0.68, 0.52, 8), 0.12);
  line(p, 3, T.BARK_D, [[2.3, 0.6], [1.35, -4.1]], 0.18, 0.1);
  for (const tx of [-4.4, 4.4]) {
    shape(p, 1, T.ROOF_RD, [[tx - 0.52, -0.35], [tx + 0.52, -0.35], [tx + 0.4, 0.75], [tx - 0.4, 0.75]], 0.1);
    p.add(2, T.LEAF_D, oval(tx, -0.82, 0.58, 0.46, 8));
    p.add(3, T.ROOF_RD, oval(tx - 0.22, -0.92, 0.18, 0.16, 6));
  }
}

/** Gildors verlassenes Elbenlager: sparsame Glut, abgelegter Umhang & ruhige Laterne. */
function gildorsCamp(p) {
  tufts(p, 0, 0.8, 5.6, 1.7, T.LEAF_D);
  p.add(0, T.ASH, chaikin(blob(0, 0.2, 2.5, 0.9, 10, p.rng, 0.15), 1), fx({ soft: true, a: 0.6 }));
  p.add(1, T.GLOW, oval(0, -0.35, 1.15, 0.85, 10));
  p.add(2, T.WHITE_D, oval(0, -0.05, 0.45, 0.24, 8));
  // Zusammengefalteter grauer Elbenumhang neben dem Kreis
  shape(p, 1, T.STONE, chaikin([[-3.4, 0.9], [-2.5, 0.1], [-1.0, 0.25], [-1.3, 1.1], [-2.9, 1.15]], 1), 0.12);
  p.add(3, T.LEAF_D, [[-2.4, 0.2], [-1.1, 0.3], [-1.3, 1.0], [-2.2, 0.8]]);
  line(p, 0, T.BARK_D, [[3.4, 0.8], [3.1, -3.1], [2.0, -4.2]], 0.26, 0.1);
  p.add(1, T.GLOW, oval(2.0, -3.55, 0.65, 0.65, 10));
  shape(p, 2, T.WHITE, [[2.0, -4.05], [2.3, -3.55], [2.0, -3.05], [1.7, -3.55]], 0.1);
  for (let i = 0; i < 6; i++) {
    const lx = -3.8 + i * 1.45, ly = 0.5 + (p.rng() - 0.5) * 0.9;
    p.add(2, i % 2 ? T.GOLD_D : T.MALL_L, oval(lx, ly, 0.38, 0.22, 6));
  }
  line(p, 2, T.WHITE_D, [[-3.8, 0.6], [-1.9, -3.5]], 0.18, 0.1);
}

// ---------------------------------------------------------------------------------------------- Paket B: Bree, Mückenwasser, Wetterberge, Trollhöhen, Bruchtal
/** Die Flut an der Furt des Bruinen (Runde 4): dunkle Wasserwand, aus deren Kamm Pferdeköpfe erst hervorbrechen. */
function bruinenFlood(p) {
  p.group();
  const wallBody = chaikin([
    [-13.8, 2.5], [-12.2, 0.2], [-9.2, -3.4], [-4.6, -5.2], [0.8, -6.2],
    [6.4, -5.6], [11.2, -3.8], [13.6, -0.8], [13.8, 2.6],
  ], 1);
  shape(p, 0, T.ROOF_BD, wallBody, 0.14);
  p.add(2, T.WATER, chaikin([
    [-12.8, 2.3], [-10.8, -0.8], [-6.8, -3.8], [-1.8, -4.8], [4.6, -4.9], [10.6, -2.8], [12.8, 2.3],
  ], 1));
  for (const [yOff, s] of [[-0.4, 0.8], [-2.2, 0.65], [-3.8, 0.5]]) {
    line(p, 3, T.WATER_L, [[-10.4 * s, yOff + 1.4], [-3.2 * s, yOff - 0.6], [5.8 * s, yOff - 0.4], [11.2 * s, yOff + 1.2]], 0.55, 0.14);
  }
  const crestBreak = (hx, hy, s) => {
    const q = (dx, dy) => [hx + dx * s, hy + dy * s];
    p.add(4, T.WATER_L, chaikin([q(3.6, 1.4), q(2.0, -0.8), q(-0.6, -1.6), q(-2.8, -0.2), q(-3.4, 1.5)], 1));
    shape(p, 5, T.FOAM, chaikin([
      q(2.8, 1.2), q(1.9, -1.0), q(0.7, -2.8),
      q(-0.3, -3.8), q(-0.5, -4.7), q(-1.1, -3.8),
      q(-1.9, -3.4), q(-3.4, -2.1), q(-3.9, -1.4), q(-3.1, -1.0), q(-2.0, -1.5),
      q(-1.3, -0.4), q(-2.2, 0.7), q(-2.9, 1.1), q(-1.2, 1.2),
    ], 1), 0.11);
    line(p, 6, T.WATER_L, [q(-0.8, -3.1), q(0.9, -2.0), q(2.2, 0.2)], 0.28 * s, 0.08 * s);
    line(p, 6, T.WHITE, [q(-0.1, -3.6), q(1.8, -4.1), q(3.9, -3.2)], 0.42 * s, 0.06 * s);
    line(p, 6, T.FOAM, [q(0.6, -2.5), q(2.6, -2.9), q(4.4, -1.8)], 0.34 * s, 0.06 * s);
  };
  crestBreak(-6.6, -3.1, 0.88);
  crestBreak(-0.2, -4.7, 1.04);
  crestBreak(5.8, -4.0, 0.9);
  line(p, 6, T.WHITE, [[-11.8, -0.2], [-7.2, -3.4], [-1.0, -4.8], [5.4, -4.2], [11.6, -2.2]], 0.56, 0.24);
  for (let i = 0; i < 6; i++) {
    const wx = -11.4 + i * 4.5, wy = 2.0 + (p.rng() - 0.5) * 0.65;
    line(p, 6, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.9, wy + 0.1], [wx - 0.2, wy - 0.26], [wx + 1.8, wy + 0.12]], 0.24, 0.06);
  }
}

/** Verborgenes Waldläuferlager südlich des Grünwegs: tiefes Tuchdach, kleine Glut, Köcher. */
function rangerCamp(p) {
  tufts(p, 0, 0.9, 7.6, 2.0, T.LEAF_D);
  p.add(0, T.ASH, chaikin(blob(0, 0.4, 2.1, 0.8, 10, p.rng, 0.15), 1), fx({ soft: true, a: 0.68 }));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    shape(p, 1, T.ROCK_D, oval(Math.cos(a) * 1.65, 0.4 + Math.sin(a) * 0.45, 0.38, 0.25, 6), 0.08);
  }
  p.add(2, T.GLOW, oval(0, 0.0, 0.68, 0.5, 8));
  p.add(3, T.LAVA, oval(0, 0.18, 0.26, 0.18, 6));
  // Tiefes durchhängendes Manteldach (realistisches Waldläufer-Biwak)
  p.group();
  line(p, 0, T.BARK_D, [[-6.8, 1.0], [-5.2, -3.8]], 0.26, 0.14);
  line(p, 0, T.BARK_D, [[-1.6, 1.0], [-2.2, -3.6]], 0.26, 0.14);
  shape(p, 1, T.PINE_D, chaikin([[-7.8, 0.85], [-6.6, -1.6], [-5.2, -3.7], [-3.6, -3.2], [-2.2, -3.5], [-1.0, -0.8], [-3.6, 0.9]], 1), 0.16);
  p.add(2, T.MIRK_D, [[-5.0, -3.3], [-3.4, -3.1], [-3.6, 0.9], [-5.4, 0.8]]);
  line(p, 2, T.BARK, [[4.6, 0.6], [3.4, -5.2]], 0.2, 0.1);
  line(p, 3, T.WHITE_D, [[4.6, 0.6], [3.4, -5.2]], 0.07, 0.07);
  shape(p, 2, T.BARK_D, rect(5.2, -2.5, 6.0, 0.8), 0.12);
  for (const fx0 of [5.4, 5.65, 5.9]) line(p, 3, T.WHITE_D, [[fx0, -2.5], [fx0 + 0.18, -3.65]], 0.1, 0.05);
}

/** Schiefe, bemooste Torfhütte in den Mückenwassermooren. */
function midgewaterHut(p) {
  tufts(p, 0, 0.9, 7.2, 2.0, T.MIRK_M);
  p.add(0, T.WATER, chaikin([[-6.4, 1.4], [-2.2, 1.0], [2.8, 1.7], [6.6, 1.1], [4.0, 2.3], [-4.8, 2.2]], 1), fx({ soft: true, a: 0.58 }));
  house(p, 0, 0.4, 6.4, 2.9, MAT.darkwood, ROOF.thatch, { rh: 3.0, win: 1, door: -0.25, lit: false });
  mossPatch(p, 2, -1.1, -3.9, 1.4, 0.52);
  for (const rx of [-5.8, -4.7, 4.9, 5.9]) {
    line(p, 2, T.LEAF_D, [[rx, 1.4], [rx + (rx > 0 ? 0.3 : -0.3), -2.4]], 0.14, 0.06);
    p.add(3, T.BARK_D, oval(rx + (rx > 0 ? 0.25 : -0.25), -2.0, 0.24, 0.52, 6));
  }
}

/** Verlassenes Lagerfeuer unter der Wetterspitze: eingesunkenes Pflaster, ruhige Glut, zerbrochene Mauer. */
function weathertopCamp(p) {
  tufts(p, 0, 0.8, 6.4, 1.8, T.LEAF_D);
  rubble(p, 0, 0.6, 5.2, 6, MAT.grey);
  for (const [px, py] of [[-2.4, 1.2], [2.2, 1.0]]) shape(p, 0, T.STONE, oval(px, py, 0.72, 0.26, 6), 0.1);
  p.add(0, T.ASH, chaikin(blob(0, 0.3, 3.0, 1.0, 10, p.rng, 0.16), 1), fx({ soft: true, a: 0.68 }));
  p.add(1, T.GLOW, oval(0, -0.2, 0.95, 0.68, 10));
  p.add(2, T.LAVA, oval(0, 0.08, 0.36, 0.2, 7));
  shape(p, 0, T.ROCK_M, [[-5.6, 0.7], [-5.4, -3.2], [-3.8, -4.2], [-2.8, -2.1], [-3.2, 0.7]], 0.16);
  shape(p, 0, T.TOWER_M, [[3.0, 0.7], [3.2, -2.6], [4.9, -3.5], [5.8, -1.8], [5.4, 0.7]], 0.16);
  line(p, 3, T.INK, [[-1.6, 0.4], [-2.4, -2.7]], 0.2, 0.06);
  line(p, 3, T.WHITE_D, [[-2.0, -0.2], [-2.3, -2.4]], 0.08, 0.03);
  shape(p, 3, T.TOWER_D, chaikin([[1.6, -2.0], [3.2, -3.0], [2.8, -0.6], [1.4, -0.8]], 1), 0.1);
}

/** Verborgene Trollhöhle (Runde 4, korrigiert): stark asymmetrischer Hang (links flach auslaufend, rechts Felsbruch) mit Steintür & Wurzeln. */
function trollCave(p) {
  const foot = fx({ foot: { y: 1.5, len: 1.8 } });
  p.group();
  const hillBack = chaikin([[-9.4, 1.5], [-8.8, -1.1], [-6.6, -2.8], [-3.8, -5.2], [-0.4, -7.6], [3.6, -8.3], [6.8, -6.2], [8.8, -2.6], [9.3, 1.5]], 1);
  p.add(0, T.HILL_M, hillBack, foot);
  p.add(1, T.HILL_D, chaikin([[2.2, -8.1], [6.8, -6.2], [8.8, -2.6], [9.3, 1.5], [2.4, 1.5]], 1), foot);
  p.add(1, T.GRASS_L, chaikin([[-8.6, 0.2], [-5.6, -3.2], [-2.2, -6.0], [1.4, -7.4], [-0.8, -4.8], [-5.2, -1.8]], 1), foot);
  p.group();
  const rock = [
    [-6.6, 1.3], [-6.1, -1.8], [-4.8, -4.2], [-2.6, -5.9], [0.2, -7.4],
    [2.8, -7.1], [5.4, -5.8], [7.2, -3.4], [8.1, -0.8], [8.5, 1.3],
  ];
  line(p, 0, T.INK, rock, 0.2, 0.1);
  p.add(1, T.ROCK_M, rock);
  p.add(2, T.STONE_L, [[-4.8, -4.2], [-2.6, -5.9], [-2.4, -3.1], [-4.6, -1.8]]);
  p.add(2, T.STONE, [[-6.5, 1.2], [-6.0, -1.8], [-4.6, -1.8], [-4.0, 1.2]]);
  p.add(2, T.STONE_L, [[-2.6, -5.9], [0.2, -7.4], [0.8, -4.6], [-2.4, -3.1]]);
  p.add(2, T.ROCK_D, [[0.2, -7.4], [2.8, -7.1], [3.6, -3.8], [0.8, -4.6]]);
  p.add(2, T.ROCK_D, [[2.8, -7.1], [5.4, -5.8], [5.0, -2.4], [3.6, -3.8]]);
  p.add(2, T.TOWER_M, [[5.4, -5.8], [7.2, -3.4], [8.0, -0.8], [8.4, 1.2], [4.8, 1.2], [5.0, -2.4]]);
  for (const seg of [
    [[-4.7, -3.6], [-4.2, -1.2], [-4.4, 0.8]],
    [[-2.5, -5.6], [-2.1, -3.0]],
    [[3.1, -6.7], [3.8, -3.6], [4.4, -0.8]],
    [[5.8, -4.8], [6.8, -1.6]],
  ]) line(p, 3, T.HATCH, seg, 0.12, 0.05);
  p.add(3, T.HILL_M, chaikin([[-5.2, -3.8], [-2.8, -6.3], [0.4, -7.7], [3.8, -7.3], [5.9, -5.6], [3.4, -5.4], [-0.4, -6.0], [-3.8, -4.6]], 1));
  mossPatch(p, 4, -4.2, -3.8, 1.2, 0.52);
  mossPatch(p, 4, 4.2, -5.4, 1.0, 0.45);
  mossPatch(p, 4, 0.2, -6.7, 1.1, 0.42);
  for (const [rx0, xm, rx1, ry1] of [[-3.8, -4.7, -5.4, -1.3], [-1.8, -2.5, -2.8, -2.2], [4.6, 5.6, 6.2, -1.4]]) {
    line(p, 4, T.INK, [[rx0, -5.8], [xm, -3.9], [rx1, ry1]], 0.34, 0.09);
    line(p, 5, T.BARK_D, [[rx0, -5.8], [xm, -3.9], [rx1, ry1]], 0.22, 0.06);
  }
  p.group();
  shape(p, 0, T.TOWER_D, [[-2.4, 1.2], [-2.2, -2.4], [-0.8, -4.2], [1.4, -4.4], [2.7, -2.8], [3.0, 1.2]], 0.12);
  p.add(1, T.INK, [[-1.8, 1.2], [-1.6, -2.1], [-0.5, -3.5], [1.3, -3.6], [2.2, -2.2], [2.4, 1.2]]);
  p.add(2, T.GOLD_D, chaikin([[-1.0, 1.0], [-0.1, 0.2], [1.3, 0.25], [1.9, 1.05]], 1));
  shape(p, 2, T.STONE_L, [[2.2, 1.2], [2.6, -3.1], [5.1, -2.8], [4.7, 1.2]], 0.14);
  p.add(4, T.ROCK_D, [[3.8, -2.9], [5.1, -2.8], [4.7, 1.2], [3.5, 1.1]]);
  line(p, 4, T.HATCH, [[2.9, -1.6], [4.0, -1.3], [4.3, -0.5]], 0.11, 0.05);
  rubble(p, -5.4, 1.35, 2.8, 6, MAT.grey);
  rubble(p, 6.7, 1.35, 2.4, 6, MAT.grey);
  tufts(p, 0, 1.3, 8.6, 1.3, T.LEAF_D);
  shape(p, 4, T.TOWER_D, oval(-3.4, 0.55, 1.25, 0.9, 10), 0.12);
  p.add(5, T.INK, oval(-3.4, -0.1, 0.92, 0.25, 9));
  shape(p, 4, T.PINE_D, chaikin(blob(-7.2, -1.9, 1.6, 1.1, 8, p.rng, 0.24), 1), 0.12);
  p.add(5, T.LEAF_D, chaikin(blob(-7.7, -2.2, 0.9, 0.65, 7, p.rng, 0.2), 1));
}

/** Verfallener Arnor-Wachturm mit Rissen, Moos & eingesunkenen Stufen (Leitmotiv). */
function weatherHillsPost(p) {
  tufts(p, 0, 1.0, 6.2, 1.8, T.LEAF_D);
  rubble(p, 0, 0.9, 5.2, 8, MAT.stone);
  for (const [sx, sy] of [[-1.6, 1.2], [0.4, 1.4]]) shape(p, 0, T.STONE, oval(sx, sy, 0.72, 0.25, 6), 0.1);
  shape(p, 0, T.STONE_L, [[-2.8, 0.9], [-2.4, -7.4], [-1.0, -8.8], [0.2, -6.9], [1.4, -8.0], [2.5, -5.4], [2.8, 0.9]], 0.18);
  p.add(2, T.ROCK_D, [[0.5, -7.2], [1.4, -8.0], [2.5, -5.4], [2.8, 0.9], [0.6, 0.9]]);
  p.add(3, T.TOWER_D, [[-0.8, 0.9], [-0.8, -2.4], [0.0, -3.2], [0.8, -2.4], [0.8, 0.9]]);
  mossPatch(p, 3, -2.0, -1.0, 0.68, 0.92);
  for (let i = 0; i < 3; i++) line(p, 3, T.HATCH, [[-2.0, -1.5 - i * 1.8], [0.2, -1.5 - i * 1.8]], 0.12);
}

/** Königsgruft von Fornost (Runde 4): grasbewachsener Grabhügel mit Felskammer & rissigen Pfeilern. */
function fornostTomb(p) {
  const foot = fx({ foot: { y: 1.1, len: 1.6 } });
  const mound = chaikin([[-7.3, 1.1], [-6.8, -2.8], [-4.2, -6.2], [-0.4, -7.8], [3.8, -6.8], [6.6, -3.4], [7.3, 1.1]], 1);
  p.add(0, T.HILL_M, mound, foot);
  p.add(1, T.HILL_D, chaikin([[1.6, -7.2], [3.8, -6.8], [6.6, -3.4], [7.3, 1.1], [1.6, 1.1]], 1), foot);
  p.add(1, T.GRASS_L, chaikin([[-6.2, -2.2], [-3.8, -5.6], [-0.6, -7.2], [-1.8, -4.4]], 1), foot);
  mossPatch(p, 2, -4.6, -3.2, 1.3, 0.55);
  mossPatch(p, 2, 4.4, -2.6, 1.1, 0.45);
  for (const [px, py] of [[-4.2, 1.25], [-1.4, 1.5], [1.8, 1.4], [4.6, 1.2]]) {
    shape(p, 0, T.STONE, oval(px, py, 0.78, 0.25, 6), 0.09);
  }
  p.group();
  shape(p, 0, T.TOWER_D, [[-2.6, 1.0], [-2.5, -4.2], [2.5, -4.2], [2.6, 1.0]], 0.12);
  p.add(1, T.INK, [[-1.6, 1.0], [-1.5, -3.2], [0, -3.9], [1.5, -3.2], [1.6, 1.0]]);
  for (const [px, h, lean] of [[-3.1, 5.2, -0.08], [3.0, 4.8, 0.1]]) {
    shape(p, 2, px < 0 ? T.STONE_L : T.STONE, [[px - 0.65, 1.0], [px - 0.58 + lean, 1.0 - h], [px + 0.6 + lean, 1.0 - h], [px + 0.65, 1.0]], 0.12);
    line(p, 3, T.HATCH, [[px - 0.2, -1.8], [px + 0.35, -1.2]], 0.1, 0.05);
  }
  shape(p, 2, T.STONE_L, [[-4.2, -4.0], [-3.8, -5.5], [3.8, -5.2], [4.3, -3.8]], 0.14);
  p.add(3, T.ROCK_D, [[0.6, -5.3], [3.8, -5.2], [4.3, -3.8], [0.5, -4.0]]);
  line(p, 4, T.INK, [[-0.9, -5.4], [-0.4, -4.6], [-0.8, -4.0]], 0.11, 0.06);
  for (let s = 0; s < 2; s++) shape(p, 3, s ? T.STONE : T.STONE_L, rect(-2.2 - s * 0.4, 0.7 + s * 0.3, 2.2 + s * 0.4, 1.05 + s * 0.3), 0.09);
  rubble(p, -4.8, 1.0, 1.6, 4, MAT.stone);
  rubble(p, 4.8, 1.0, 1.5, 4, MAT.stone);
  tufts(p, 0, 1.15, 7.0, 1.4, T.LEAF_D);
}

/** Elbenschmiede in Bruchtal (Runde 4): schlanker Spitzbogen, ruhige Kohlenglut statt Comic-Flamme, Klinge auf Amboss. */
function andurilForge(p) {
  tufts(p, 0, 0.8, 5.8, 1.4, T.LEAF_D);
  p.group();
  const outer = chaikin([[-4.7, 0.75], [-4.5, -3.8], [-3.1, -6.2], [0.0, -7.2], [3.1, -6.2], [4.5, -3.8], [4.7, 0.75]], 1);
  const inner = chaikin([[3.7, 0.75], [3.6, -3.4], [2.4, -5.3], [0.0, -6.2], [-2.4, -5.3], [-3.6, -3.4], [-3.7, 0.75]], 1);
  shape(p, 0, T.STONE_L, outer.concat(inner), 0.13);
  line(p, 2, T.WHITE_D, outer.slice(1, -1), 0.12, 0.08);
  shape(p, 1, T.ROCK_D, [[-3.3, 0.75], [-3.0, -2.0], [-0.2, -2.0], [0.1, 0.75]], 0.12);
  p.add(2, T.TOWER_D, [[-2.9, -2.0], [-2.5, -2.5], [-0.6, -2.5], [-0.3, -2.0]]);
  p.add(3, T.GLOW, oval(-1.6, -2.1, 1.55, 1.0, 10));
  p.add(4, T.ASH, chaikin([[-2.6, -1.95], [-1.9, -2.5], [-0.8, -2.4], [-0.5, -1.95]], 1));
  p.add(5, T.LAVA, chaikin([[-2.1, -2.0], [-1.6, -2.35], [-1.0, -2.0]], 1));
  p.add(5, T.LAVA_H, oval(-1.6, -2.05, 0.42, 0.18, 7));
  shape(p, 2, T.TOWER_D, [[0.65, 0.4], [1.35, 0.4], [1.18, -1.1], [2.9, -1.1], [3.35, -1.65], [0.4, -1.65]], 0.12);
  line(p, 3, T.WHITE, [[0.15, -1.86], [3.3, -1.86]], 0.22, 0.06);
  line(p, 4, T.GOLD_D, [[0.7, -2.35], [0.7, -1.35]], 0.15, 0.15);
  eriadorFigure(p, 3.85, 0.75, 0.4, -1, T.STONE, { tall: true, trim: T.WHITE_D, lean: 0.1 });
}

/** Bandobras „Bullenrasslers“ Gedenkstein (Runde 4): flacher, rund gescheuerter Findling statt Keil-Stele. */
function bullroarerClub(p) {
  const foot = fx({ foot: { y: 0.9, len: 1.4 } });
  p.add(0, T.HILL_M, chaikin([[-5.2, 0.9], [-3.0, -1.4], [0.6, -1.7], [4.0, -0.7], [5.4, 0.9]], 2), foot);
  tufts(p, 0, 0.8, 5.2, 1.4, T.LEAF_D);
  const boulder = chaikin([[-2.3, 0.65], [-2.5, -0.8], [-1.6, -2.2], [0.2, -2.5], [1.9, -1.7], [2.4, -0.2], [1.9, 0.65]], 1);
  shape(p, 1, T.STONE_L, boulder, 0.14);
  p.add(3, T.ROCK_D, chaikin([[0.2, -2.4], [1.9, -1.7], [2.4, -0.2], [1.9, 0.65], [0.1, 0.65]], 1));
  mossPatch(p, 3, -1.1, -1.5, 1.0, 0.52);
  mossPatch(p, 3, 1.1, 0.25, 0.72, 0.34);
  line(p, 3, T.BARK_D, [[-3.7, 0.8], [-1.7, -0.3], [0.2, -0.6]], 0.34, 0.52);
  line(p, 4, T.BARK, [[-3.6, 0.74], [-1.7, -0.34], [0.15, -0.62]], 0.2, 0.3);
  p.add(2, T.TOWER_D, oval(3.2, 0.65, 0.58, 0.22, 8));
}

// ---------------------------------------------------------------------------------------------- Weitere Streu-Elemente: Bruchtal/Trollhöhen & Mückenwasser
/** Tal von Bruchtal (Runde 4): zarte Herbstlaub-Fächer, Goldfarn & bemooste Schieferkanten (kein Ei mit Fleck!). */
function autumnAccents(p, v) {
  const kind = v % 6;
  if (kind < 2) {
    const tone = kind === 0 ? T.GOLD_D : T.ROOF_RD;
    for (let i = -2; i <= 2; i++) {
      line(p, 0, i % 2 ? tone : T.GOLD, [[0, 0.4], [i * 0.75, -0.9], [i * 1.25, -1.45]], 0.18, 0.04);
    }
  } else if (kind < 4) {
    for (let i = 0; i < 6; i++) {
      const lx = (p.rng() - 0.5) * 4.2, ly = (p.rng() - 0.5) * 1.3;
      line(p, 0, i % 2 ? T.GOLD : T.ROOF_R, [[lx - 0.25, ly], [lx + 0.25, ly - 0.15]], 0.22, 0.06);
    }
  } else if (kind === 4) {
    shape(p, 0, T.ROCK_M, [[-1.9, 0.5], [-1.6, -0.8], [-0.4, -1.5], [1.2, -1.1], [2.0, 0.5]], 0.13);
    p.add(2, T.ROCK_D, [[0.1, -1.3], [1.2, -1.1], [2.0, 0.5], [0.2, 0.5]]);
    mossPatch(p, 3, -0.6, -0.8, 0.85, 0.36, T.GOLD_D);
  } else {
    for (let i = 0; i < 3; i++) {
      const x = -1.2 + i * 1.2, h = 1.0 + p.rng() * 0.45;
      line(p, 0, T.BARK_D, [[x, 0.45], [x + (i - 1) * 0.28, -h]], 0.12, 0.04);
      p.add(1, i % 2 ? T.WHITE_D : T.MALL_L, oval(x + (i - 1) * 0.28, -h - 0.1, 0.24, 0.18, 6));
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
/** Elben-Schwanenschiff im Golf von Lhûn: schlanker Rumpf & eleganter Schwanenhals am Bug (kein Holzschuh). */
function lhunSwanShip(p) {
  for (let i = 0; i < 6; i++) {
    const wx = -11.5 + i * 4.6, wy = 1.85 + (p.rng() - 0.5) * 0.9;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.8, wy], [wx, wy - 0.22], [wx + 1.6, wy + 0.1]], 0.2, 0.05);
  }
  // Lange, schlanke Wasserlinie & feines Kielwasser
  line(p, 0, T.FOAM, [[-11.8, 0.95], [-6.8, 1.35], [5.8, 1.3], [9.6, 0.85]], 0.32, 0.08);
  p.group();
  // Schlanker, tief liegender Elben-Rumpf mit hohem, vorwärts blickendem S-Schwanenhals am Bug
  const hull = chaikin([
    [-11.6, -2.5], [-10.4, -0.5], [-7.4, 0.95], [5.4, 0.95], [8.8, -0.35],
    [10.8, -2.5], [11.6, -4.7], [11.3, -6.6], [12.1, -7.1], [12.2, -7.8], [11.4, -8.3],
    [10.6, -7.8], [10.3, -6.4], [10.5, -4.5], [9.5, -2.4], [7.6, -1.2],
    [4.0, -0.9], [-7.2, -0.8], [-9.9, -1.9], [-10.8, -3.1],
  ], 1);
  shape(p, 0, T.WHITE_D, hull, 0.16);
  // Schwanen-Schnabel nach vorn (Richtung offenes Meer) & dezenter Flügelrelief-Schwung
  p.add(2, T.GOLD_D, [[12.0, -7.75], [13.0, -7.45], [12.0, -7.15]]);
  p.add(2, T.STONE_L, chaikin([[-9.4, 0.1], [5.2, 0.9], [8.6, -0.4], [6.6, -0.05], [-7.8, -0.15]], 1));
  line(p, 3, T.WHITE, [[-8.6, -0.9], [6.2, -0.95], [9.5, -2.5], [10.5, -4.8], [10.4, -6.6]], 0.22, 0.1);
  // Flacher geschnitzter Schwanenflügel-Süllrand mittschiffs
  line(p, 3, T.STONE, [[1.6, -1.0], [5.8, -2.1], [8.2, -1.4]], 0.42, 0.16);
  // Schlanker Mast, feine Takelage & geblähtes elfenbein-graues Segel
  p.group();
  shape(p, 0, T.BARK_L, rect(-0.22, -16.4, 0.22, -0.9), 0.1);
  line(p, 1, T.INK, [[-0.15, -15.8], [-10.2, -2.1]], 0.09, 0.05);
  line(p, 1, T.INK, [[0.15, -15.8], [8.6, -2.0]], 0.09, 0.05);
  shape(p, 2, T.WHITE, chaikin([[0.15, -15.4], [6.4, -10.8], [5.6, -3.2], [0.15, -2.8], [1.4, -8.8]], 2), 0.14);
  p.add(3, T.WHITE_D, chaikin([[2.8, -12.6], [6.2, -10.5], [5.4, -3.4], [2.6, -3.1]], 1));
  shape(p, 2, T.STONE_L, chaikin([[-0.25, -13.6], [-4.6, -7.8], [-3.8, -3.1], [-0.25, -2.9]], 1), 0.12);
  line(p, 3, T.GOLD_D, [[0.1, -16.2], [2.6, -16.6], [1.9, -15.7], [0.1, -15.5]], 0.14, 0.08);
}

/** Schneemenschen-Lager der Lossoth: Schneehütten, weicherer Schnee, eigener Reisender & Kufenschlitten. */
function lossothCamp(p) {
  tufts(p, 0, 1.0, 9.5, 2.0, T.SNOW_S);
  for (const [ix, rx, ry] of [[-6.8, 3.6, 2.9], [1.0, 4.4, 3.6], [7.6, 3.0, 2.5]]) {
    const dome = domeRing(ix, 0.8, rx, ry, 14);
    shape(p, 0, T.SNOW, dome, 0.14);
    p.add(2, T.SNOW_S, [[ix + rx * 0.18, 0.8], [ix + rx * 0.45, 0.8 - ry * 0.85], [ix + rx, 0.8]]);
    p.add(3, T.TOWER_D, [[ix - 0.85, 0.8], [ix - 0.75, -0.7], [ix + 0.75, -0.7], [ix + 0.85, 0.8]]);
  }
  p.add(3, T.GLOW, oval(-2.4, 1.2, 0.85, 0.65, 10));
  p.add(4, T.LAVA, chaikin([[-2.8, 1.4], [-2.45, -0.2], [-2.0, 1.4]], 1));
  // Schlitten auf Kufen & kleine eigene Figur im Pelzmantel
  line(p, 3, T.BARK_D, [[3.2, 1.8], [7.8, 1.5], [8.5, 0.9]], 0.24, 0.14);
  line(p, 3, T.BARK, [[3.4, 1.35], [7.5, 1.1]], 0.22, 0.2);
  eriadorFigure(p, -3.9, 1.5, 0.34, 1, T.BARK, { trim: T.SNOW_S, staff: true, stride: 0.25, lean: 0.04 });
}

/** Zwergenhallen der Blauen Berge (Runde 4, final): entsättigtes kühles Schiefergrau wie die Blauen Berge, unregelmäßige Gipfel. */
function blueMountainsHall(p) {
  const foot = fx({ foot: { y: 1.5, len: 2.2 } });
  const crest = [
    [-12.6, 1.4], [-11.8, -2.6], [-10.8, -6.2], [-9.2, -7.8], [-8.0, -11.4],
    [-6.1, -10.8], [-5.2, -13.4], [-3.1, -12.6], [-1.6, -15.2], [0.9, -15.9],
    [2.6, -13.8], [4.1, -14.2], [5.4, -11.2], [7.8, -12.2], [9.4, -8.4],
    [11.2, -5.2], [12.1, -1.8], [12.6, 1.4],
  ];
  p.group();
  line(p, 0, T.INK, crest, 0.22, 0.12);
  p.add(1, T.STONE, crest, foot);
  // 9+ kantige Schieferfacetten im kühlen, entsättigten Graublau (passend zu Ered Luin — kein grelles Kobaltblau!)
  p.add(2, T.WHITE_D, [[-9.2, -7.8], [-8.0, -11.4], [-6.1, -10.8], [-6.6, -6.2]]);
  p.add(2, T.SNOW_S, [[-11.8, -2.6], [-10.8, -6.2], [-9.2, -7.8], [-6.6, -6.2], [-6.4, -1.8], [-9.2, 1.4]], foot);
  p.add(2, T.SNOW_S, [[-6.1, -10.8], [-5.2, -13.4], [-3.1, -12.6], [-3.2, -9.2], [-5.8, -7.6]]);
  p.add(2, T.WHITE_D, [[-3.1, -12.6], [-1.6, -15.2], [0.9, -15.9], [-0.4, -10.1], [-3.2, -9.2]]);
  p.add(2, T.TOWER_M, [[0.9, -15.9], [2.6, -13.8], [4.1, -14.2], [3.6, -9.4], [-0.4, -10.1]]);
  p.add(2, T.ASH, [[4.1, -14.2], [5.4, -11.2], [6.2, -7.4], [3.6, -9.4]]);
  p.add(2, T.STONE, [[5.4, -11.2], [7.8, -12.2], [7.6, -6.8], [6.2, -7.4]]);
  p.add(2, T.TOWER_M, [[7.8, -12.2], [9.4, -8.4], [11.2, -5.2], [8.8, -2.6], [7.6, -6.8]]);
  p.add(2, T.TOWER_D, [[8.8, -2.6], [11.2, -5.2], [12.1, -1.8], [12.5, 1.4], [6.8, 1.4]], foot);
  for (const seg of [
    [[-10.4, -5.2], [-6.6, -4.4]],
    [[-8.0, -11.2], [-6.8, -6.2], [-6.4, -1.8]],
    [[-5.2, -13.0], [-4.8, -8.8]],
    [[-0.8, -15.4], [-0.4, -10.2]],
    [[4.1, -13.8], [3.8, -9.6]],
    [[7.8, -11.8], [7.6, -6.8], [8.6, -2.4]],
    [[7.8, -4.8], [10.8, -4.1]],
  ]) line(p, 3, T.HATCH, seg, 0.12, 0.05);
  p.add(3, T.SNOW, [[-1.6, -15.1], [0.8, -15.8], [0.1, -13.6], [-1.8, -13.2]]);
  p.add(3, T.SNOW, [[-5.6, -12.2], [-5.2, -13.3], [-4.0, -12.0]]);
  p.add(3, T.SNOW_S, [[6.8, -11.6], [7.8, -12.1], [8.6, -10.2], [7.2, -10.4]]);
  p.add(2, T.STONE_L, [[-12.0, 1.4], [-8.8, -2.6], [-5.8, -0.4], [-5.8, 1.4]], foot);
  p.add(2, T.ROCK_D, [[5.8, 1.4], [6.2, -0.8], [9.4, -2.6], [12.1, 1.4]], foot);
  rubble(p, -8.9, 1.35, 2.8, 6, MAT.grey);
  rubble(p, 8.9, 1.35, 2.8, 6, MAT.grey);
  p.group();
  shape(p, 0, T.STONE, [[-5.6, 1.1], [-5.6, -8.0], [5.6, -8.0], [5.6, 1.1]], 0.14);
  p.add(2, T.TOWER_M, [[1.8, -8.0], [5.6, -8.0], [5.6, 1.1], [1.8, 1.1]]);
  shape(p, 1, T.STONE_L, [[-6.5, -7.8], [-6.5, -9.2], [6.5, -9.2], [6.5, -7.8]], 0.14);
  p.add(2, T.SNOW_S, [[-5.4, -9.2], [-5.4, -10.1], [5.4, -10.1], [5.4, -9.2]]);
  line(p, 3, T.GOLD_D, [[-5.6, -8.5], [-4.6, -8.9], [-3.6, -8.1], [-2.6, -8.9], [-1.6, -8.1], [0, -8.9], [1.6, -8.1], [2.6, -8.9], [3.6, -8.1], [4.6, -8.9], [5.6, -8.5]], 0.15, 0.15);
  shape(p, 1, T.STONE_L, [[-3.5, 1.1], [-3.5, -5.8], [-2.2, -7.0], [2.2, -7.0], [3.5, -5.8], [3.5, 1.1]], 0.12);
  shape(p, 2, T.TOWER_D, [[-2.7, 1.1], [-2.7, -5.2], [-1.6, -6.2], [1.6, -6.2], [2.7, -5.2], [2.7, 1.1]], 0.1);
  p.add(3, T.INK, [[-1.9, 1.1], [-1.9, -4.6], [-1.1, -5.4], [1.1, -5.4], [1.9, -4.6], [1.9, 1.1]]);
  for (const x of [-4.5, 4.5]) {
    shape(p, 2, x < 0 ? T.STONE_L : T.STONE, rect(x - 0.72, -7.8, x + 0.72, 1.1), 0.12);
    p.add(3, T.GLOW, oval(x, -4.0, 0.85, 0.85, 8));
    p.add(4, T.WINDOW, rect(x - 0.24, -4.45, x + 0.24, -3.55));
  }
  for (let s = 0; s < 3; s++) shape(p, 3, s % 2 ? T.STONE : T.STONE_L, rect(-3.6 - s * 0.55, 0.7 + s * 0.34, 3.6 + s * 0.55, 1.06 + s * 0.34), 0.1);
}

/** Ruinen einer Elbenschmiede in Eregion (Runde 4): gebrochenes Maßwerk, kalte Esse & Stechpalme als Baum. */
function eregionForge(p) {
  tufts(p, 0, 1.0, 8.8, 2.0, T.LEAF_D);
  rubble(p, -1.6, 0.9, 5.6, 8, MAT.white);
  p.group();
  shape(p, 0, T.STONE_L, [[-6.8, 0.9], [-6.6, -5.8], [-4.8, -8.8], [-2.8, -10.0], [-1.4, -9.2], [-2.4, -8.2], [-4.0, -7.4], [-5.2, -5.4], [-5.4, 0.9]], 0.14);
  shape(p, 0, T.WHITE_D, [[0.8, 0.9], [0.9, -4.6], [-0.4, -7.4], [-1.2, -8.4], [0.2, -8.9], [1.9, -6.2], [2.4, -3.4], [2.5, 0.9]], 0.14);
  p.add(2, T.ROCK_D, [[1.4, -6.2], [2.4, -3.4], [2.5, 0.9], [1.5, 0.9]]);
  line(p, 2, T.WHITE_D, [[-4.9, -4.8], [-3.2, -6.4], [-2.8, -9.4]], 0.24, 0.12);
  line(p, 2, T.STONE_L, [[-3.2, -6.4], [-1.8, -5.2]], 0.2, 0.08);
  mossPatch(p, 3, -6.0, -2.0, 0.72, 0.95);
  mossPatch(p, 3, 1.6, -1.6, 0.65, 0.72);
  shape(p, 2, T.ROCK_M, [[-4.2, 0.9], [-4.0, -2.2], [-0.6, -2.4], [-0.2, 0.9]], 0.14);
  p.add(3, T.TOWER_D, [[-3.3, 0.9], [-3.1, -1.1], [-1.2, -1.2], [-1.0, 0.9]]);
  p.add(4, T.ASH, chaikin([[-3.5, 0.95], [-2.1, 0.2], [-0.8, 0.95]], 1));
  p.group();
  line(p, 0, T.BARK_D, [[5.6, 0.9], [5.4, -3.4], [5.8, -6.2]], 0.62, 0.18);
  line(p, 1, T.BARK, [[5.5, -3.2], [3.6, -4.8]], 0.3, 0.08);
  line(p, 1, T.BARK, [[5.6, -3.8], [7.6, -5.1]], 0.3, 0.08);
  for (const [hx, hy, rx, ry, t] of [
    [5.6, -7.2, 2.2, 2.4, T.PINE_D], [4.0, -5.2, 1.8, 1.4, T.PINE_D], [7.1, -5.2, 1.7, 1.4, T.MIRK_D],
    [5.1, -7.5, 1.4, 1.5, T.PINE_M], [4.4, -5.4, 1.0, 0.9, T.LEAF_D],
  ]) shape(p, 2, t, chaikin(blob(hx, hy, rx, ry, 8, p.rng, 0.26), 1), 0.12);
  for (const [bx, by] of [[4.7, -6.4], [6.2, -5.8], [5.3, -4.9], [6.8, -4.8]]) p.add(3, T.ROOF_R, oval(bx, by, 0.16, 0.14, 5));
}

/** Weiler der Dunländer (Stilleitfaden §4): runde Lehm-/Flechtwerkhütten mit dunklem Kegeldach & Palisade. */
function dunlandHamlet(p) {
  tufts(p, 0, 1.0, 10.6, 2.2, T.LEAF_D);
  // Niedrige zugespitzte Holzpalisade links & hinten
  for (let i = 0; i < 12; i++) {
    const px = -10.8 + i * 0.92;
    if (px > -2.4 && px < 0.8) continue;
    const h = 2.6 + (i % 3) * 0.45;
    shape(p, 0, i % 2 ? T.BARK_D : T.BARK, [[px - 0.3, 0.9], [px - 0.28, -h], [px, -h - 0.55], [px + 0.28, -h], [px + 0.3, 0.9]], 0.1);
  }
  const roundHut = (cx, cy, rw, rh, roofH) => {
    p.group();
    // Runde Flechtwerk-/Lehmwand
    shape(p, 0, T.STONE, [[cx - rw, cy], [cx - rw, cy - rh], [cx + rw, cy - rh], [cx + rw, cy]], 0.14);
    p.add(2, T.ROCK_D, [[cx + rw * 0.25, cy - rh], [cx + rw, cy - rh], [cx + rw, cy], [cx + rw * 0.25, cy]]);
    p.add(2, T.TOWER_D, [[cx - rw * 0.28, cy], [cx - rw * 0.26, cy - rh * 0.72], [cx + rw * 0.26, cy - rh * 0.72], [cx + rw * 0.28, cy]]);
    // Dunkles kegelförmiges Stroh-/Torfdach
    shape(p, 3, T.THATCH_D, chaikin([[cx - rw * 1.28, cy - rh * 0.82], [cx - rw * 0.6, cy - rh - roofH * 0.55], [cx, cy - rh - roofH], [cx + rw * 0.62, cy - rh - roofH * 0.55], [cx + rw * 1.28, cy - rh * 0.82]], 1), 0.16);
    p.add(4, T.BARK_D, [[cx, cy - rh - roofH], [cx + rw * 0.62, cy - rh - roofH * 0.55], [cx + rw * 1.26, cy - rh * 0.82], [cx + rw * 0.25, cy - rh * 0.82]]);
  };
  roundHut(-4.8, 0.9, 2.7, 2.4, 3.6);
  roundHut(4.0, 1.1, 3.2, 2.7, 4.1);
  // Schlichtes Geweih-/Schädelzeichen an einem Holzpfahl vor dem Tor
  line(p, 3, T.BARK_D, [[0.0, 1.2], [0.0, -3.2]], 0.2, 0.12);
  line(p, 4, T.WHITE_D, [[-0.85, -3.3], [0.0, -2.7], [0.85, -3.3]], 0.14, 0.08);
  shape(p, 2, T.ROCK_D, [[8.2, 1.2], [8.5, -0.35], [10.8, -0.25], [11.1, 1.25]], 0.12);
}

/** Schlankes altes Boot auf dem Abendrotsee mit geflicktem Segel. */
function nenuialBoat(p) {
  for (let i = 0; i < 6; i++) {
    const wx = -8 + i * 3.2, wy = 1.4 + (p.rng() - 0.5) * 1.1;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.3, wy], [wx, wy - 0.2], [wx + 1.2, wy + 0.08]], 0.16, 0.04);
  }
  p.group();
  const hull = chaikin([[-7.2, -1.2], [-5.2, 1.05], [4.4, 1.05], [7.2, -1.6], [6.4, -2.1], [4.0, -0.15], [-4.8, -0.15], [-6.5, -1.7]], 1);
  shape(p, 0, T.BARK_L, hull, 0.18);
  p.add(2, T.BARK_D, [[-5.0, 0.2], [4.3, 0.95], [6.2, -0.65], [-4.6, 0.1]]);
  shape(p, 2, T.BARK_D, rect(-0.2, -8.8, 0.2, -0.2), 0.1);
  line(p, 2, T.INK, [[0, -8.5], [-5.6, -1.2]], 0.1, 0.06);
  shape(p, 3, T.WHITE_D, [[0.18, -8.4], [3.5, -5.2], [2.9, -1.4], [0.18, -1.2]], 0.12);
  p.add(4, T.STONE_L, [[1.3, -4.4], [2.4, -4.2], [2.2, -2.8], [1.2, -3.0]]); // Flicken im Segel
  line(p, 4, T.GOLD_D, [[0.2, -8.5], [2.4, -8.8], [1.6, -7.9]], 0.16, 0.1);
}

/** Zerbrochene Brücke von Tharbad im Gwathló: gebrochene Bögen mit Quader-Mauerwerk, Strompfeilern & Treibgut. */
function tharbadBrokenBridge(p) {
  for (let i = 0; i < 7; i++) {
    const wx = -11.2 + i * 3.7, wy = 1.65 + (p.rng() - 0.5) * 1.1;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.6, wy], [wx, wy - 0.24], [wx + 1.5, wy + 0.1]], 0.2, 0.05);
  }
  const courses = (x0, x1, yTop, yBot) => {
    for (let y = yTop + 0.9; y < yBot - 0.3; y += 0.95) {
      line(p, 3, T.HATCH, [[x0 + 0.25, y], [x1 - 0.25, y]], 0.1, 0.08);
    }
  };
  p.group();
  // Linker Brückenkopf: ganzer flacher Steinbogen + abgebrochener Mittelbogenansatz
  shape(p, 0, T.STONE_L, [
    [-12.2, 1.3], [-12.2, -4.6], [-11.4, -4.9], [-9.2, -4.8], [-6.0, -5.0],
    [-4.1, -4.7], [-2.0, -5.4], [-1.3, -4.5], [-2.8, -3.5], [-3.8, -1.9], [-4.0, 1.3],
    [-5.8, 1.3], [-6.1, -1.9], [-7.5, -3.2], [-9.0, -1.9], [-9.4, 1.3],
  ], 0.18);
  // Schattenseite & Strombrecher des linken Pfeilers
  p.add(2, T.ROCK_D, [[-5.8, -4.9], [-4.1, -4.7], [-3.8, -1.9], [-4.0, 1.3], [-5.8, 1.3], [-5.9, -2.0]]);
  shape(p, 2, T.STONE, [[-6.1, 1.3], [-5.9, -1.1], [-4.8, -1.8], [-3.9, -1.1], [-3.8, 1.3]], 0.12);
  // Keilsteine (Voussoirs) am linken Bogen und am abgebrochenen Stumpf
  for (let i = 0; i < 6; i++) {
    const a = Math.PI - (i / 5) * Math.PI;
    line(p, 3, T.INK, [[-7.55 + Math.cos(a) * 1.45, -1.7 + Math.sin(a) * 1.5], [-7.55 + Math.cos(a) * 2.05, -1.7 + Math.sin(a) * 2.05]], 0.1, 0.08);
  }
  line(p, 3, T.INK, [[-3.5, -2.7], [-2.6, -3.9], [-1.8, -4.7]], 0.12, 0.09);
  courses(-12.0, -9.4, -4.7, 1.2);
  courses(-5.8, -4.1, -4.6, 1.0);
  // Rechter Brückenkopf: weiter auskragender, gebrochener Spitzbogen mit Quaderwerk
  shape(p, 0, T.STONE, [
    [1.6, -4.8], [3.6, -5.2], [7.2, -4.8], [10.6, -5.0], [12.2, -4.5], [12.2, 1.3],
    [9.4, 1.3], [9.0, -1.8], [7.6, -3.1], [6.2, -1.8], [5.8, 1.3],
    [3.8, 1.3], [3.7, -1.9], [2.7, -3.6], [1.1, -4.1],
  ], 0.18);
  p.add(2, T.ROCK_D, [[9.0, -4.9], [12.2, -4.5], [12.2, 1.3], [9.4, 1.3], [9.0, -1.8]]);
  shape(p, 2, T.STONE_L, [[3.8, 1.3], [3.9, -1.0], [4.9, -1.7], [5.9, -1.0], [6.0, 1.3]], 0.12);
  for (let i = 0; i < 6; i++) {
    const a = Math.PI - (i / 5) * Math.PI;
    line(p, 3, T.INK, [[7.6 + Math.cos(a) * 1.4, -1.6 + Math.sin(a) * 1.45], [7.6 + Math.cos(a) * 1.98, -1.6 + Math.sin(a) * 1.95]], 0.1, 0.08);
  }
  courses(9.4, 12.0, -4.7, 1.2);
  courses(4.0, 5.7, -4.7, 1.0);
  // Unregelmäßiges Moos auf dem feuchten Mauerwerk
  mossPatch(p, 3, -10.2, -4.6, 1.05, 0.45);
  mossPatch(p, 3, 10.6, -4.5, 0.88, 0.4);
  // Eingestürzte Quaderblöcke, Treibgut & Gischt in der Lücke
  for (const [bx, by, bw] of [[-2.0, 1.0, 0.8], [-0.2, 1.25, 0.65], [2.0, 0.95, 0.72]]) {
    shape(p, 3, T.STONE_L, [[bx - bw, by + 0.3], [bx - bw * 0.7, by - 0.55], [bx + bw * 0.8, by - 0.4], [bx + bw, by + 0.3]], 0.12);
  }
  line(p, 4, T.BARK_D, [[-1.5, 0.45], [0.9, 0.15]], 0.28, 0.14);
  line(p, 4, T.FOAM, [[-3.1, 1.1], [0.0, 1.85], [3.2, 0.95]], 0.28, 0.08);
}

/** Schwarm schwarzer Crebain (eigene gleitende Vogelsilhouetten, klarer Mondlicht-Saum für Nacht). */
function crebainFlock(p) {
  const birds = [[-4.2, -5.4, 3.3], [-1.8, -6.8, 3.8], [1.2, -5.9, 3.5], [3.6, -4.5, 3.0], [-2.6, -3.4, 2.8], [0.6, -3.7, 3.4], [2.8, -2.2, 2.7], [-0.4, -1.8, 2.5]];
  for (const [bx, by, sp] of birds) eriadorBird(p, bx, by, sp, T.INK, T.TOWER_D, T.WHITE_D, { rimW: 0.95 });
}

/** Drei elegante Schwäne im Schwanenfleet (eigene Tierfigur, ohne Punktaugen) zwischen zartem Schilf. */
function swanfleetSwans(p) {
  for (const rx of [-5.8, 5.4, 6.2]) line(p, 0, T.LEAF_D, [[rx, 1.2], [rx + 0.3, -2.0]], 0.16, 0.05);
  eriadorSwan(p, -3.2, 0.7, 0.72, 1);
  eriadorSwan(p, 0.6, -0.35, 0.66, 1);
  eriadorSwan(p, 3.8, 1.0, 0.62, -1);
}

/** Alte Zwergenstollen im eisigen Norden (Runde 4, final): schroffer, gezackter Schieferfels mit Schneebändern (keine Kuppel!). */
function arveduiCave(p) {
  const foot = fx({ foot: { y: 1.2, len: 1.8 } });
  const crest = [
    [-7.4, 1.1], [-6.8, -1.8], [-5.9, -4.6], [-4.8, -4.2], [-3.8, -6.8],
    [-2.4, -5.8], [-1.2, -7.9], [0.5, -6.4], [2.1, -7.7], [3.6, -5.9],
    [4.9, -6.3], [6.2, -3.1], [7.2, 1.1],
  ];
  p.group();
  line(p, 0, T.INK, crest, 0.2, 0.1);
  p.add(1, T.STONE, crest, foot);
  p.add(2, T.SNOW_S, [[-5.9, -4.6], [-4.8, -4.2], [-3.8, -6.8], [-2.8, -3.6], [-5.4, -2.0]]);
  p.add(2, T.STONE_L, [[-7.2, 1.1], [-6.7, -1.8], [-5.4, -2.0], [-3.6, 1.1]], foot);
  p.add(2, T.WHITE_D, [[-3.8, -6.8], [-2.4, -5.8], [-1.2, -7.9], [-1.4, -4.2], [-2.8, -3.6]]);
  p.add(2, T.TOWER_M, [[-1.2, -7.9], [0.5, -6.4], [2.1, -7.7], [1.8, -3.8], [-1.4, -4.2]]);
  p.add(2, T.TOWER_D, [[2.1, -7.7], [3.6, -5.9], [4.9, -6.3], [6.2, -3.1], [7.1, 1.1], [3.0, 1.1], [1.8, -3.8]], foot);
  for (const seg of [[[-3.8, -6.6], [-3.1, -2.2]], [[2.1, -7.4], [3.2, -3.4], [3.8, -0.6]], [[4.6, -5.8], [5.4, -2.4]]]) line(p, 3, T.HATCH, seg, 0.11, 0.05);
  p.add(3, T.SNOW, [[-3.8, -6.7], [-2.4, -5.8], [-1.2, -7.8], [-2.1, -5.1]]);
  p.add(3, T.SNOW_S, [[1.6, -7.2], [2.1, -7.6], [3.5, -6.0], [2.5, -5.4]]);
  shape(p, 2, T.STONE_L, [[-3.0, 1.0], [-3.0, -4.4], [3.0, -4.4], [3.0, 1.0]], 0.14);
  shape(p, 3, T.TOWER_D, [[-2.0, 1.0], [-2.0, -3.4], [2.0, -3.4], [2.0, 1.0]], 0.11);
  p.add(4, T.SNOW, chaikin([[-3.2, -4.3], [-1.7, -4.75], [0.8, -4.55], [3.15, -4.3], [2.5, -3.9], [-2.4, -3.95]], 1));
  p.add(4, T.SNOW_S, chaikin([[-3.0, 1.05], [-2.5, -0.35], [-1.1, 0.25], [-0.4, 1.05]], 1));
  p.add(4, T.SNOW, chaikin([[1.6, 1.05], [2.3, 0.1], [3.2, 0.35], [3.5, 1.05]], 1));
  p.add(4, T.GLOW, oval(0.0, 0.15, 0.58, 0.42, 8));
  p.add(5, T.WINDOW, oval(0.0, 0.22, 0.18, 0.15, 6));
  rubble(p, -4.8, 1.15, 1.6, 4, MAT.grey);
  rubble(p, 4.9, 1.15, 1.6, 4, MAT.grey);
}

/** Dunkler Eisen-Menhir von Angmar (Runde 4): schlanke, schief gespaltene Felsnadel (kein Einheitskeil!). */
function angmarMenhir(p) {
  tufts(p, 0, 0.8, 4.6, 1.2, T.ASH);
  p.add(0, T.SNOW_S, chaikin([[-4.0, 0.9], [-2.2, 0.1], [1.8, -0.2], [3.8, 0.9]], 1), fx({ soft: true, a: 0.72 }));
  shape(p, 1, T.TOWER_M, [[-1.6, 0.85], [-1.1, -3.8], [-0.2, -8.8], [0.4, -9.8], [0.9, -6.2], [1.5, -7.8], [2.0, -4.2], [1.1, 0.85]], 0.15);
  p.add(3, T.TOWER_D, [[0.3, -9.4], [0.9, -6.2], [1.5, -7.8], [2.0, -4.2], [1.1, 0.85], [0.0, 0.85]]);
  p.add(3, T.SNOW_S, [[-1.1, -3.8], [-0.2, -8.8], [0.3, -9.5], [-0.2, -4.6]]);
  for (const [rx, ry, h] of [[-2.4, 0.8, 1.3], [2.2, 0.75, 1.8]]) {
    shape(p, 2, T.TOWER_D, [[rx - 0.4, ry], [rx, ry - h], [rx + 0.45, ry]], 0.1);
  }
}

/** Grenzstein von Cardolan (Runde 4): umgestürzte, zerbrochene Säule halb im Gras (kein stehender Keil!). */
function cardolanMarker(p) {
  tufts(p, 0, 0.8, 5.4, 1.4, T.LEAF_Y);
  shape(p, 0, T.STONE_L, [[-3.8, 0.7], [-3.7, -1.6], [-2.8, -2.0], [-1.9, -1.1], [-1.8, 0.7]], 0.14);
  p.add(2, T.ROCK_D, [[-2.7, -1.8], [-1.9, -1.1], [-1.8, 0.7], [-2.6, 0.7]]);
  shape(p, 1, T.STONE_L, [[-1.4, 0.45], [-0.8, -0.75], [3.6, -0.25], [3.9, 0.65], [3.1, 1.1], [-1.2, 0.9]], 0.14);
  p.add(3, T.ROCK_D, [[0.8, -0.5], [3.6, -0.25], [3.9, 0.65], [3.1, 1.1], [0.6, 0.9]]);
  mossPatch(p, 3, -0.3, -0.35, 0.9, 0.42);
  mossPatch(p, 3, 2.2, 0.4, 0.8, 0.35);
  line(p, 4, T.HATCH, [[0.8, 0.1], [1.9, 0.25]], 0.11, 0.06);
  rubble(p, -1.8, 0.95, 1.4, 3, MAT.stone);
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

// ---------------------------------------------------------------------------------------------- Ideenrunde (Probe: 4 Entdeckungen)
/** Felsinsel Himling (Runde 4, korrigiert): füllt die Insel ohne gerade Wasserkante oder Brandung im Gras; Fuß läuft mit Geröll & Gras aus. */
function himlingIsland(p) {
  const foot = fx({ foot: { y: 2.0, len: 2.4 } });
  p.add(0, T.HILL_M, chaikin([[-12.2, 1.9], [-9.8, 0.2], [-3.0, -0.6], [4.2, -0.4], [10.4, 0.4], [12.3, 1.9], [6.4, 2.8], [-5.8, 2.7]], 1), foot);
  const cliff = [
    [-11.8, 1.7], [-10.4, -1.6], [-9.2, -4.8], [-7.8, -7.2], [-6.2, -6.5],
    [-4.6, -10.2], [-2.8, -12.6], [-0.8, -13.5], [1.4, -11.9], [3.6, -12.4],
    [5.8, -9.2], [7.8, -6.8], [9.4, -3.8], [10.9, -1.0], [11.9, 1.6],
    [8.2, 2.2], [2.4, 1.8], [-3.8, 2.3], [-8.8, 1.9],
  ];
  p.group();
  line(p, 0, T.INK, cliff.slice(0, 15), 0.2, 0.1);
  p.add(1, T.ROCK_M, cliff, foot);
  p.add(2, T.STONE_L, [[-7.8, -7.2], [-6.2, -6.5], [-5.0, -3.0], [-9.2, -4.8]]);
  p.add(2, T.STONE, [[-10.4, -1.6], [-9.2, -4.8], [-5.0, -3.0], [-4.8, 1.9], [-11.6, 1.6]], foot);
  p.add(2, T.STONE_L, [[-4.6, -10.2], [-2.8, -12.6], [-0.8, -13.5], [-1.4, -7.4], [-4.5, -6.8]]);
  p.add(2, T.STONE, [[-5.0, -3.0], [-4.5, -6.8], [-1.4, -7.4], [-1.0, -1.6], [-4.8, 1.9]]);
  p.add(2, T.ROCK_D, [[-0.8, -13.5], [1.4, -11.9], [2.4, -6.4], [-1.4, -7.4]]);
  p.add(2, T.ROCK_D, [[1.4, -11.9], [3.6, -12.4], [5.8, -9.2], [3.2, -5.8], [2.4, -6.4]]);
  p.add(2, T.TOWER_M, [[3.2, -5.8], [5.8, -9.2], [7.8, -6.8], [6.6, -2.0], [2.4, -1.4]]);
  p.add(2, T.TOWER_M, [[6.6, -2.0], [7.8, -6.8], [9.4, -3.8], [10.9, -1.0], [11.8, 1.5], [6.2, 1.8]], foot);
  for (const seg of [
    [[-4.6, -10.0], [-4.3, -6.0], [-4.7, -0.4]],
    [[-1.0, -13.2], [-1.4, -7.2], [-0.9, -0.8]],
    [[2.4, -11.6], [3.0, -5.6], [2.6, 0.2]],
    [[6.6, -7.6], [6.4, -2.0], [6.6, 0.9]],
  ]) line(p, 3, T.HATCH, seg, 0.12, 0.05);
  mossPatch(p, 3, -5.8, -6.8, 1.25, 0.55, T.LEAF_D);
  mossPatch(p, 3, -2.8, -11.2, 1.0, 0.42, T.LEAF_D);
  mossPatch(p, 3, -6.4, 1.6, 2.2, 0.72, T.GRASS);
  mossPatch(p, 3, 4.2, 1.5, 2.0, 0.65, T.LEAF_D);
  rubble(p, -8.0, 1.8, 2.6, 5, MAT.grey);
  rubble(p, 7.6, 1.7, 2.6, 5, MAT.grey);
  rubble(p, -0.4, 1.9, 2.2, 4, MAT.stone);
  p.group();
  shape(p, 0, T.STONE_L, [[-3.8, -11.4], [-3.6, -14.8], [-2.1, -15.3], [-1.6, -13.2], [-0.5, -13.8], [0.1, -11.9]], 0.14);
  p.add(2, T.ROCK_D, [[-2.1, -15.3], [-1.6, -13.2], [-0.5, -13.8], [0.1, -11.9], [-2.0, -11.8]]);
  shape(p, 0, T.STONE, [[1.8, -11.8], [2.1, -14.1], [3.3, -13.8], [3.5, -11.4]], 0.13);
  p.add(2, T.ROCK_D, [[2.6, -13.9], [3.3, -13.8], [3.5, -11.4], [2.6, -11.4]]);
  rubble(p, -0.2, -11.2, 2.2, 4, MAT.stone);
  tufts(p, -5.8, 1.8, 5.2, 0.8, T.LEAF_D);
  for (const [bx, by] of [[-7.6, -14.0], [6.8, -13.2]]) eriadorBird(p, bx, by, 2.6, T.WHITE_D, T.INK);
}

/** Hafenruine Lond Daer: verwitterte númenorische Kaimauer, schiefe Slipanlage & eigene Möwen. */
function londDaerRuin(p) {
  tufts(p, 0, 1.0, 10.6, 2.0, T.LEAF_Y);
  for (let i = 0; i < 6; i++) {
    const wx = -9.5 + i * 3.9, wy = 2.0 + (p.rng() - 0.5) * 0.6;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.4, wy], [wx, wy - 0.2], [wx + 1.3, wy + 0.08]], 0.18, 0.05);
  }
  p.group();
  shape(p, 0, T.STONE_L, [[-11.0, 1.2], [-10.8, -4.8], [-5.2, -5.2], [-3.8, -2.2], [-4.6, 1.2]], 0.18);
  p.add(2, T.ROCK_D, [[-6.8, -5.0], [-5.2, -5.2], [-3.8, -2.2], [-4.6, 1.2], [-6.6, 1.2]]);
  line(p, 3, T.HATCH, [[-9.6, -3.2], [-6.8, -2.8]], 0.12);
  shape(p, 0, T.WHITE_D, [[-10.4, -4.8], [-10.0, -9.8], [-7.8, -10.8], [-6.8, -8.4], [-6.6, -4.9]], 0.18);
  p.add(2, T.ROCK_D, [[-8.2, -10.4], [-6.8, -8.4], [-6.6, -4.9], [-8.0, -4.9]]);
  p.group();
  for (const x of [-1.2, 2.2, 5.6, 8.8]) shape(p, 0, T.BARK_D, rect(x - 0.26, -2.6 + (x + 1.2) * 0.16, x + 0.26, 1.5), 0.12);
  shape(p, 1, T.BARK_L, [[-2.0, -2.6], [9.6, -0.4], [9.4, 0.7], [-2.2, -1.5]], 0.16);
  for (let i = 0; i < 6; i++) line(p, 2, T.HATCH, [[-1.2 + i * 1.8, -2.3 + i * 0.34], [-1.2 + i * 1.8, -1.3 + i * 0.34]], 0.1);
  rubble(p, -2.6, 1.2, 2.6, 5, MAT.stone);
  shape(p, 2, T.STONE, rect(-6.0, -6.6, -5.2, -4.8), 0.12);
  for (const [bx, by] of [[2.8, -7.8], [6.6, -6.2]]) eriadorBird(p, bx, by, 2.6, T.WHITE_D, T.INK);
}

/** Elben-Pilger (korrigiert): natürliche Gruppe in gedecktem Grau & Salbeigrün (keine Buntstifte in Reihe). */
function elvenPilgrims(p) {
  tufts(p, 0, 0.9, 8.8, 1.8, T.LEAF_D);
  // Geschwungener ausgetretener Pfad & eingesunkener Arnor-Pflasterstein (Leitmotiv)
  p.add(0, T.EARTH, chaikin([[-9.0, 1.0], [-2.4, 0.3], [4.2, 0.7], [9.2, 0.4]], 1), fx({ soft: true, a: 0.56 }));
  for (const [px, py] of [[-6.4, 0.85], [-1.2, 0.55], [3.8, 0.78]]) shape(p, 0, T.STONE, oval(px, py, 0.6, 0.22, 6), 0.1);
  shape(p, 1, T.STONE_L, [[-8.1, 0.65], [-8.0, -2.0], [-7.3, -2.5], [-6.75, -1.9], [-6.65, 0.65]], 0.12);
  p.add(3, T.ROCK_D, [[-7.25, -2.35], [-6.75, -1.9], [-6.65, 0.65], [-7.2, 0.65]]);
  // Gruppe mit Abstand und Staffelung: einer voraus, zwei dicht beieinander, einer etwas zurück
  eriadorFigure(p, -5.0, 0.35, 0.54, -1, T.STONE, { tall: true, trim: T.STONE_L, staff: true, lantern: true, stride: 0.62, lean: 0.09 });
  eriadorFigure(p, -1.0, 0.65, 0.5, -1, T.LEAF_D, { tall: true, trim: T.STONE_L, stride: 0.3, lean: 0.03 });
  eriadorFigure(p, 0.6, 0.05, 0.57, -1, T.PINE_M, { tall: true, trim: T.MOSS, staff: true, stride: 0.52, lean: 0.07 });
  eriadorFigure(p, 5.1, 0.45, 0.49, 1, T.ROCK_M, { tall: true, trim: T.STONE_L, lantern: true, stride: 0.25, lean: 0.02 }); // blickt kurz zurück
}

/** Realistische Schafherde im Westviertel (eigene Tiere + eigener Hütehund) an verwitterter Trockenmauer. */
function shireSheepFlock(p) {
  tufts(p, 0, 1.0, 9.6, 2.0, T.LEAF_D);
  p.group();
  for (let i = 0; i < 10; i++) {
    const sx = -9.0 + i * 2.0, sy = -1.7 - Math.sin((i / 9) * Math.PI) * 0.6;
    shape(p, 0, i % 2 ? T.STONE : T.STONE_L, blob(sx, sy, 1.15, 0.62, 6, p.rng, 0.16), 0.12);
  }
  mossPatch(p, 2, -5.0, -2.0, 1.0, 0.38);
  mossPatch(p, 2, 4.4, -1.9, 0.92, 0.35);
  // Vier natürlich proportionierte Schafe (verschiedene Größe & Haltung)
  eriadorSheep(p, -6.0, 0.9, 0.86, 1, true);
  eriadorSheep(p, -2.0, 0.5, 0.92, 1, false);
  eriadorSheep(p, 1.8, 1.1, 0.82, -1, true);
  eriadorSheep(p, 5.2, 0.65, 0.88, -1, false);
  eriadorHound(p, 8.2, 1.35, 0.8, -1);
  line(p, 3, T.BARK_L, [[-8.9, 1.0], [-8.0, -4.2]], 0.2, 0.12);
}

// ---------------------------------------------------------------------------------------------- Ideenrunde (Rest: 8 Entdeckungen)
/** Vorwerke von Carn Dûm: dunkles Tal-Torhaus mit zwei verfallenen Wachtürmen. */
function carnDumOutworks(p) {
  const foot = fx({ foot: { y: 1.2, len: 2.0 } });
  p.add(0, T.ASH, chaikin(blob(0, 0.8, 11.4, 1.8, 12, p.rng, 0.14), 1), fx({ soft: true, a: 0.6 }));
  tufts(p, 0, 1.0, 9.5, 1.8, T.ASH);
  // Verfallene niedrige Sperrmauer links und rechts
  p.group();
  shape(p, 0, T.TOWER_M, [[-11.2, 1.0], [-11.0, -4.6], [-8.8, -5.4], [-7.0, -4.0], [-4.2, -4.2], [-4.2, 1.0]], 0.24);
  shape(p, 0, T.TOWER_M, [[4.2, 1.0], [4.2, -4.2], [7.2, -4.8], [9.2, -3.6], [11.2, -4.6], [11.4, 1.0]], 0.24);
  p.add(2, T.TOWER_D, [[7.2, -4.8], [11.2, -4.6], [11.4, 1.0], [7.2, 1.0]], foot);
  // Zwei asymmetrische, spitze Angmar-Flankentürme mit frosthellem Sims
  for (const [tx, h, tilt] of [[-5.6, 11.4, -0.35], [5.8, 9.2, 0.45]]) {
    shape(p, 1, T.TOWER_M, [[tx - 2.1, 1.1], [tx - 1.5 + tilt, -h], [tx + 0.2 + tilt, -h - 1.1], [tx + 1.6 + tilt, -h + 0.4], [tx + 2.1, 1.1]], 0.18);
    p.add(3, T.TOWER_D, [[tx + 0.2 + tilt, -h - 1.0], [tx + 1.6 + tilt, -h + 0.4], [tx + 2.1, 1.1], [tx + 0.3, 1.1]]);
    p.add(4, T.SNOW_S, [[tx - 1.6 + tilt, -h + 0.1], [tx + 0.2 + tilt, -h - 0.9], [tx + 1.4 + tilt, -h + 0.2], [tx - 1.2 + tilt, -h + 0.8]]);
    p.add(4, T.WINDOW, rect(tx - 0.2, -h * 0.55, tx + 0.2, -h * 0.44));
  }
  shape(p, 1, T.STONE, [[-4.0, 1.1], [-4.0, -5.6], [4.0, -5.6], [4.0, 1.1]], 0.16);
  shape(p, 2, T.INK, [[-2.4, 1.1], [-2.4, -3.6], [0, -4.8], [2.4, -3.6], [2.4, 1.1]], 0.12);
  for (const bx of [-1.4, -0.5, 0.5, 1.4]) line(p, 3, T.STONE_L, [[bx, 1.0], [bx, -4.2]], 0.1, 0.08);
}

/** Gram-Berg (Runde 4): schroffes, dunkles Angmar-Massiv mit 8+ Facetten, Klüften & unregelmäßigen Höhlen. */
function mountGram(p) {
  const foot = fx({ foot: { y: 1.3, len: 2.2 } });
  const crest = [
    [-11.4, 1.2], [-10.2, -2.6], [-8.8, -6.2], [-6.8, -7.4], [-4.8, -11.6],
    [-2.4, -10.8], [-0.4, -13.5], [1.8, -11.4], [4.2, -12.0], [6.6, -8.2],
    [9.2, -5.0], [10.8, -1.6], [11.4, 1.2],
  ];
  p.group();
  line(p, 0, T.INK, crest, 0.22, 0.12);
  p.add(1, T.TOWER_M, crest, foot);
  p.add(2, T.STONE, [[-8.8, -6.2], [-6.8, -7.4], [-5.2, -3.2], [-9.4, -2.4]]);
  p.add(2, T.ROCK_M, [[-4.8, -11.6], [-2.4, -10.8], [-2.6, -6.2], [-5.4, -6.0]]);
  p.add(2, T.STONE, [[-2.4, -10.8], [-0.4, -13.5], [-0.8, -7.4], [-2.6, -6.2]]);
  p.add(2, T.TOWER_D, [[-0.4, -13.5], [1.8, -11.4], [2.6, -5.8], [-0.8, -7.4]]);
  p.add(2, T.TOWER_D, [[1.8, -11.4], [4.2, -12.0], [5.8, -6.6], [2.6, -5.8]]);
  p.add(2, T.ASH, [[4.2, -12.0], [6.6, -8.2], [9.2, -5.0], [6.4, -2.2], [5.8, -6.6]]);
  p.add(2, T.TOWER_D, [[6.4, -2.2], [9.2, -5.0], [10.8, -1.6], [11.3, 1.2], [5.8, 1.2]], foot);
  for (const seg of [
    [[-4.4, -11.0], [-3.2, -5.2], [-3.8, 0.2]],
    [[-0.4, -13.1], [-0.8, -7.2]],
    [[3.6, -11.2], [4.6, -5.4], [5.2, -1.2]],
  ]) line(p, 3, T.INK, seg, 0.14, 0.05);
  p.add(3, T.SNOW_S, [[-4.6, -11.4], [-2.4, -10.8], [-0.4, -13.4], [-1.8, -10.2]]);
  p.add(3, T.SNOW_S, [[3.4, -11.8], [4.2, -11.9], [5.2, -9.8], [3.8, -9.8]]);
  for (const [cx, cy, rw, rh] of [[-4.6, -1.4, 1.3, 1.8], [0.4, 0.7, 1.9, 2.4], [5.2, -1.8, 1.2, 1.6]]) {
    shape(p, 3, T.INK, [[cx - rw, cy + 1.0], [cx - rw * 0.85, cy - rh * 0.6], [cx - 0.15, cy - rh], [cx + rw * 0.75, cy - rh * 0.5], [cx + rw, cy + 1.0]], 0.1);
  }
  p.add(4, T.GLOW, oval(0.4, 0.85, 0.7, 0.52, 8));
  p.add(5, T.LAVA, oval(0.4, 1.0, 0.26, 0.18, 6));
  rubble(p, 0.2, 1.25, 8.2, 7, MAT.dark);
}

/** Ettenöden: ausgerissener Baum als Trollkeule neben sanft eingedrückten Spuren im Gras. */
function ettenmoorsClub(p) {
  tufts(p, 0, 1.0, 8.6, 2.0, T.LEAF_D);
  for (const [fx0, fy0] of [[-6.2, 1.0], [-2.0, 0.25], [3.0, 1.2]]) {
    p.add(0, T.HILL_D, chaikin(blob(fx0, fy0, 1.25, 0.56, 7, p.rng, 0.2), 1), fx({ soft: true, a: 0.72 }));
    p.add(1, T.EARTH, oval(fx0, fy0 + 0.08, 0.85, 0.36, 7), fx({ soft: true, a: 0.65 }));
  }
  p.group();
  line(p, 0, T.INK, [[-6.4, -0.6], [-1.0, -2.8], [5.6, -4.6]], 1.25, 0.6);
  line(p, 1, T.BARK, [[-6.4, -0.6], [-1.0, -2.8], [5.6, -4.6]], 0.94, 0.4);
  line(p, 2, T.BARK_L, [[-6.2, -0.9], [-1.0, -3.1], [5.2, -4.9]], 0.24, 0.12);
  for (const [wx, wy] of [[-8.0, 0.4], [-8.2, -1.6], [-6.8, -2.4]]) line(p, 2, T.BARK_D, [[-6.4, -0.6], [wx, wy]], 0.36, 0.1);
  for (const [bx, by] of [[4.8, -6.2], [7.2, -5.0], [6.6, -3.0]]) line(p, 2, T.BARK_D, [[5.4, -4.5], [bx, by]], 0.28, 0.08);
}

/** Steilküste von Eryn Vorn (Runde 4): zerklüftete Küstenwand & Brandungsnadeln in 4 Tönen. */
function erynVornCliffs(p) {
  const foot = fx({ foot: { y: 1.5, len: 1.8 } });
  for (let i = 0; i < 6; i++) {
    const wx = -9.8 + i * 4.0, wy = 1.9 + (p.rng() - 0.5) * 0.6;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.5, wy], [wx, wy - 0.24], [wx + 1.4, wy + 0.1]], 0.24, 0.06);
  }
  for (const [sx, h, hw] of [[-7.0, 9.2, 2.3], [-2.8, 5.8, 1.8]]) {
    const sp = [[sx - hw, 1.5], [sx - hw * 0.7, -h * 0.5], [sx - hw * 0.15, -h], [sx + hw * 0.45, -h * 0.75], [sx + hw, 1.5]];
    shape(p, 0, T.STONE, sp, 0.15);
    p.add(2, T.STONE_L, [[sx - hw * 0.7, -h * 0.5], [sx - hw * 0.15, -h], [sx, -h * 0.3], [sx - hw * 0.5, 1.4]]);
    p.add(2, T.ROCK_D, [[sx - hw * 0.15, -h], [sx + hw * 0.45, -h * 0.75], [sx + hw, 1.5], [sx + 0.1, 1.5]]);
    p.add(3, T.TOWER_D, [[sx - hw, 1.5], [sx - hw * 0.9, 0.3], [sx + hw * 0.9, 0.3], [sx + hw, 1.5]]);
  }
  const crest = [[0.6, 1.5], [1.2, -3.6], [1.9, -7.8], [3.8, -9.4], [5.8, -11.0], [8.2, -9.8], [10.4, -8.8], [11.3, -4.2], [11.5, 1.5]];
  line(p, 0, T.INK, crest, 0.2, 0.1);
  p.add(1, T.ROCK_M, crest, foot);
  p.add(2, T.STONE_L, [[1.9, -7.8], [3.8, -9.4], [4.2, -3.6], [1.2, -3.6]]);
  p.add(2, T.STONE, [[1.0, 1.4], [1.2, -3.6], [4.2, -3.6], [3.6, 1.4]]);
  p.add(2, T.ROCK_D, [[3.8, -9.4], [5.8, -11.0], [7.2, -4.8], [4.2, -3.6]]);
  p.add(2, T.TOWER_M, [[5.8, -11.0], [8.2, -9.8], [10.4, -8.8], [11.3, -4.2], [7.2, -4.8]]);
  p.add(2, T.TOWER_D, [[7.2, -4.8], [11.3, -4.2], [11.5, 1.4], [6.4, 1.4]], foot);
  p.add(3, T.TOWER_D, [[0.6, 1.5], [1.0, 0.1], [11.4, 0.1], [11.5, 1.5]]);
  for (const [tx, ty] of [[4.2, -9.8], [7.2, -10.2], [9.4, -9.0]]) {
    line(p, 3, T.BARK_D, [[tx, ty + 0.5], [tx + 0.3, ty - 2.6]], 0.24, 0.08);
    shape(p, 4, T.PINE_D, chaikin(blob(tx + 0.3, ty - 2.8, 1.5, 1.1, 7, p.rng, 0.25), 1), 0.1);
  }
}

/** Wasserfall in den Blauen Bergen (Runde 4, final): entsättigtes Schiefergrau, zackiger Absatz & feine Fallsträhnen. */
function blueMountainsWaterfall(p) {
  const foot = fx({ foot: { y: 1.5, len: 2.0 } });
  const crest = [
    [-10.6, 1.4], [-9.9, -4.2], [-8.8, -8.8], [-7.2, -8.2], [-5.8, -11.9],
    [-3.4, -12.3], [-1.4, -10.4], [1.4, -10.6], [3.2, -12.2], [5.4, -10.6],
    [7.4, -10.8], [9.6, -6.4], [10.6, 1.4],
  ];
  line(p, 0, T.INK, crest, 0.2, 0.1);
  p.add(1, T.STONE, crest, foot);
  p.add(2, T.SNOW_S, [[-8.8, -8.8], [-7.2, -8.2], [-5.8, -11.9], [-3.4, -12.3], [-2.8, -5.8], [-8.9, -4.6]]);
  p.add(2, T.STONE_L, [[-9.9, -4.2], [-8.9, -4.6], [-2.8, -5.8], [-2.6, 1.3], [-10.4, 1.3]], foot);
  p.add(2, T.ASH, [[1.4, -10.6], [3.2, -12.2], [5.4, -10.6], [4.8, -5.4], [2.0, -5.2]]);
  p.add(2, T.TOWER_M, [[5.4, -10.6], [7.4, -10.8], [9.6, -6.4], [6.2, -3.0], [4.8, -5.4]]);
  p.add(2, T.TOWER_D, [[6.2, -3.0], [9.6, -6.4], [10.5, 1.3], [3.6, 1.3]], foot);
  for (const seg of [[[-9.0, -6.6], [-2.8, -6.0]], [[-9.6, -3.1], [-2.6, -2.5]], [[2.8, -7.2], [8.8, -6.5]], [[3.0, -3.4], [9.8, -2.7]]]) {
    line(p, 3, T.HATCH, seg, 0.13, 0.05);
  }
  // Dunkler Felsspalt hinter mehrsträhnigem, entsättigtem Wasserfall
  p.add(2, T.TOWER_D, [[-1.5, -10.5], [1.5, -10.6], [2.1, 1.2], [-2.0, 1.2]]);
  for (const [dx, w] of [[-1.1, 0.34], [-0.35, 0.42], [0.45, 0.36], [1.15, 0.28]]) {
    line(p, 3, T.WATER_L, [[dx * 0.85, -10.4], [dx * 1.15, -4.4], [dx * 1.35, 1.1]], w, w * 1.25);
    line(p, 4, T.FOAM, [[dx * 0.85, -10.3], [dx * 1.15, -4.4], [dx * 1.35, 1.0]], w * 0.45, w * 0.65);
  }
  p.add(4, T.MIST, chaikin(blob(0.1, 0.9, 4.4, 1.25, 10, p.rng, 0.16), 1), fx({ soft: true, a: 0.62 }));
  rubble(p, -5.6, 1.3, 2.6, 5, MAT.grey);
  rubble(p, 5.8, 1.3, 2.4, 5, MAT.grey);
  for (let i = 0; i < 4; i++) line(p, 5, T.FOAM, [[-3.4 + i * 2.2, 1.4], [-2.1 + i * 2.2, 1.2]], 0.18, 0.05);
}

/** Pfeifenkraut-Garten in Langgrund: natürliche Blattbüschel & leicht schiefes Trockengestell. */
function longbottomPipeweed(p) {
  tufts(p, 0, 1.0, 8.8, 2.0, T.LEAF_D);
  for (let r = 0; r < 3; r++) {
    const yy = -1.6 + r * 1.45;
    p.add(0, T.EARTH, rect(-7.6 + r * 0.3, yy - 0.32, 3.2 + r * 0.2, yy + 0.32));
    for (let i = 0; i < 6; i++) {
      const lx = -6.8 + r * 0.3 + i * 1.8 + (p.rng() - 0.5) * 0.25;
      p.add(1, i % 2 ? T.LEAF_D : T.LEAF_M, blob(lx, yy - 0.2, 0.7, 0.42, 7, p.rng, 0.2));
      p.add(2, T.LEAF_L, oval(lx - 0.2, yy - 0.34, 0.3, 0.2, 6));
    }
  }
  shape(p, 1, T.BARK_D, [[4.45, -5.2], [4.9, -5.2], [4.82, 1.2], [4.38, 1.2]], 0.12);
  shape(p, 1, T.BARK_D, [[8.25, -4.95], [8.7, -4.95], [8.65, 1.2], [8.2, 1.2]], 0.12);
  line(p, 2, T.BARK_L, [[4.2, -4.85], [8.9, -4.65]], 0.26, 0.22);
  for (const bx of [5.4, 6.6, 7.8]) p.add(2, T.GOLD_D, [[bx - 0.4, -4.55], [bx + 0.4, -4.45], [bx + 0.22, -2.0], [bx - 0.24, -2.05]]);
  shape(p, 3, T.BARK_L, oval(6.5, 0.6, 0.86, 1.0, 10), 0.14);
  p.add(4, T.INK, rect(5.7, 0.5, 7.3, 0.65));
}

/** Schwarm weißer Küstenmöwen (dunkle Federkante für Papier, weißer Körper für Farbe/Nacht). */
function lhunGulls(p) {
  for (let i = 0; i < 5; i++) {
    const wx = -6.4 + i * 3.2, wy = 1.6 + (p.rng() - 0.5) * 0.6;
    line(p, 0, i % 2 ? T.FOAM : T.WATER_L, [[wx - 1.2, wy], [wx, wy - 0.2], [wx + 1.1, wy + 0.08]], 0.18, 0.05);
  }
  for (const [bx, by, sp] of [[-4.4, -4.8, 3.6], [-1.2, -6.2, 4.0], [2.4, -5.1, 3.4], [4.8, -3.2, 2.9], [-2.0, -2.5, 3.1]]) {
    eriadorBird(p, bx, by, sp, T.WHITE, T.INK, T.INK, { inkW: 0.48, rimW: 0.72 });
  }
}

/** Meilenstein des Nordreichs (Runde 4): gedrungene, gestufte Säulentrommel statt Keil-Stele. */
function arnorMilestone(p) {
  tufts(p, 0, 0.8, 5.2, 1.5);
  for (const [px, py] of [[-3.4, 0.9], [-1.8, 1.2], [1.6, 1.1], [3.3, 0.8]]) shape(p, 0, T.STONE, oval(px, py, 0.82, 0.3, 6), 0.1);
  shape(p, 1, T.STONE, [[-2.0, 0.8], [-2.0, 0.05], [2.0, 0.05], [2.0, 0.8]], 0.12);
  shape(p, 1, T.STONE_L, [[-1.45, 0.15], [-1.4, -3.5], [0.0, -3.9], [1.4, -3.4], [1.45, 0.15]], 0.14);
  p.add(3, T.ROCK_D, [[0.2, -3.8], [1.4, -3.4], [1.45, 0.15], [0.2, 0.15]]);
  p.add(3, T.STONE_L, oval(0, -3.55, 1.38, 0.42, 12));
  mossPatch(p, 3, -0.95, 0.1, 0.72, 0.48);
  const sx = -0.22, sy = -1.9;
  p.add(4, T.ROCK_D, oval(sx, sy, 0.72, 0.72, 10));
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i / 7) * TAU, len = i === 0 ? 0.84 : 0.65;
    line(p, 5, T.WHITE, [[sx, sy], [sx + Math.cos(a) * len, sy + Math.sin(a) * len]], 0.14, 0.03);
  }
  p.add(5, T.WHITE, oval(sx, sy, 0.18, 0.18, 7));
}

// ---------------------------------------------------------------------------------------------- Ideenrunde (4 neue Streu-Elemente)
/** Uferweiden an der Weidenwinde (Runde 4): schlanke gekrümmte Uferbäume mit fein fallenden Zweigvorhängen (keine Quallenform!). */
function withywindleWillows(p, v) {
  const kind = v % 6, s = kind % 2 ? 1 : -1;
  tufts(p, 0, 0.6, 2.8, 0.8, T.LEAF_D);
  line(p, 0, T.BARK_D, [[0, 0.6], [s * 0.4, -1.6], [s * 1.1, -3.4], [s * 2.0, -4.4]], 0.56, 0.18);
  line(p, 1, T.BARK_D, [[s * 0.9, -3.1], [-s * 0.4, -4.1]], 0.28, 0.08);
  for (const [cx, cy, rx, ry, t] of [
    [s * 1.5, -4.4, 1.35, 0.9, T.LEAF_D], [s * 0.1, -4.1, 1.1, 0.8, T.MOSS], [s * 2.2, -3.7, 0.95, 0.7, T.PINE_D],
  ]) p.add(2, t, chaikin(blob(cx, cy, rx, ry, 7, p.rng, 0.24), 1));
  for (const dx of [-0.5, 0.1, 0.8, 1.5, 2.2]) {
    const x = s * dx, len = 1.6 + p.rng() * 1.9;
    line(p, 3, dx > 1 ? T.LEAF_L : T.LEAF_M, [[x, -4.0], [x + s * 0.18, -4.0 + len * 0.55], [x + s * 0.06, -4.0 + len]], 0.14, 0.04);
  }
}

/** Minhiriath (Runde 4): tief verwitterte Baumstümpfe mit gespreizten Wurzeln, Holzringen & Moos (keine Trapeze!). */
function minhiriathStumps(p, v) {
  const kind = v % 6;
  if (kind < 3) {
    for (const dx of [-1.8, -0.7, 0.9, 1.9]) {
      line(p, 0, T.BARK_D, [[dx * 0.35, -0.5], [dx, 0.55]], 0.46, 0.12);
    }
    shape(p, 1, T.BARK, chaikin([[-1.35, 0.3], [-1.0, -0.9], [0.95, -0.95], [1.4, 0.35]], 1), 0.11);
    p.add(2, T.BARK_L, oval(0, -0.82, 0.92, 0.28, 9));
    p.add(3, T.HATCH, oval(0, -0.82, 0.52, 0.15, 7));
    mossPatch(p, 3, -0.65, -0.25, 0.72, 0.38);
  } else if (kind < 5) {
    line(p, 0, T.BARK_D, [[-2.4, 0.5], [0.1, -0.15], [2.4, 0.4]], 0.56, 0.24);
    line(p, 1, T.LEAF_D, [[-1.6, 0.45], [-2.1, -0.95]], 0.16, 0.04);
    mossPatch(p, 2, -0.2, -0.2, 0.95, 0.36);
  } else {
    for (const dx of [-1.4, 0.0, 1.5]) line(p, 0, T.BARK_D, [[0, -0.45], [dx, 0.55]], 0.36, 0.1);
    mossPatch(p, 1, -0.1, -0.35, 0.85, 0.34);
    for (const mx of [-0.5, 0.45]) { p.add(2, T.WHITE_D, rect(mx - 0.08, -0.7, mx + 0.08, 0.0)); p.add(3, T.STONE_L, oval(mx, -0.72, 0.24, 0.15, 6)); }
  }
}

/** Schwanenfleet: Nebelbänke mit zarten Schilfrändern (besser lesbar in Papier/Farbe). */
function swanfleetMist(p, v) {
  const kind = v % 6;
  if (kind < 3) {
    p.add(0, T.MIST, chaikin(blob(0, 0, 3.6 + (kind % 2) * 1.1, 0.95 + (kind % 3) * 0.15, 10, p.rng, 0.2), 1), fx({ soft: true, a: 0.52 }));
    line(p, 1, T.STONE_L, [[-2.8, 0.3], [0, 0.1], [2.9, 0.35]], 0.16, 0.05);
  } else {
    p.add(0, T.MIST, chaikin(blob(0, 0.2, 3.1, 0.88, 9, p.rng, 0.18), 1), fx({ soft: true, a: 0.5 }));
    for (const rx of [-1.25, -0.1, 1.15]) line(p, 1, T.LEAF_D, [[rx, 0.45], [rx + 0.12, -1.25]], 0.14, 0.05);
  }
}

/** Ettenöden & Hochland: verschieden geschichtete Steinmännchen als Wegzeichen (6 Varianten). */
function highlandCairns(p, v) {
  const n = 3 + (v % 3);
  for (let i = 0; i < n; i++) {
    const r = 1.0 - i * 0.22;
    shape(p, i, i % 2 ? T.STONE_L : T.ROCK_M, oval((i % 2 ? 0.12 : -0.1), 0.35 - i * 0.55, r, r * 0.52, 7), 0.14);
  }
}
/** Alter Wald (Runde 4): Wurzeln, Jahresringe, Farne, Pilze & Moos (keine Trapez-Klötze!). */
function oldForestFloor(p, v) {
  const kind = v % 6;
  if (kind === 0) {
    for (let i = -2; i <= 2; i++) line(p, 0, i % 2 ? T.PINE_D : T.LEAF_D, [[0, 0.45], [i * 0.85, -1.2], [i * 1.35, -1.8]], 0.22, 0.05);
  } else if (kind === 1) {
    for (const dx of [-1.7, -0.6, 0.7, 1.8]) line(p, 0, T.BARK_D, [[dx * 0.35, -0.8], [dx, 0.55]], 0.48, 0.14);
    shape(p, 1, T.BARK, chaikin([[-1.2, 0.2], [-0.95, -1.25], [0.95, -1.2], [1.25, 0.25]], 1), 0.12);
    p.add(2, T.BARK_L, oval(0, -1.15, 0.9, 0.32, 9));
    p.add(3, T.HATCH, oval(0, -1.15, 0.52, 0.18, 7));
    mossPatch(p, 3, -0.75, 0.05, 0.68, 0.36);
  } else if (kind === 2) {
    for (const [mx, h] of [[-1.0, 0.8], [0.0, 1.15], [0.95, 0.72]]) {
      p.add(0, T.WHITE_D, rect(mx - 0.11, 0.4 - h, mx + 0.11, 0.4));
      shape(p, 1, T.ROOF_RD, chaikin([[mx - 0.44, 0.4 - h], [mx, -0.18 - h], [mx + 0.44, 0.4 - h]], 1), 0.09);
      p.add(2, T.WHITE_D, oval(mx - 0.12, 0.16 - h, 0.08, 0.06, 5));
    }
  } else if (kind === 3) {
    line(p, 0, T.BARK_D, [[-2.5, 0.5], [-0.4, -0.25], [2.4, 0.4]], 0.58, 0.24);
    mossPatch(p, 1, -0.5, -0.25, 0.95, 0.38);
    line(p, 2, T.LEAF_D, [[1.4, 0.35], [2.0, -0.95]], 0.16, 0.04);
  } else if (kind === 4) {
    shape(p, 0, T.ROCK_M, [[-1.6, 0.5], [-1.3, -1.0], [-0.1, -1.6], [1.4, -0.9], [1.6, 0.5]], 0.13);
    p.add(2, T.ROCK_D, [[0.1, -1.5], [1.4, -0.9], [1.6, 0.5], [0.2, 0.5]]);
    mossPatch(p, 3, -0.5, -0.8, 0.85, 0.45, T.PINE_D);
  } else {
    for (let i = 0; i < 4; i++) { const x = -1.5 + i * 1.0; line(p, 0, T.MIRK_M, [[x, 0.5], [x + (i - 1.5) * 0.25, -1.1]], 0.18, 0.05); }
  }
}

/** Hügelgräberhöhen & Wetterberge (Runde 4): 8 echte verschiedene Steinformen (kein Einheitskeil!). */
function barrowMenhirs(p, v) {
  const kind = v % 8;
  if (kind === 0) {
    shape(p, 0, T.STONE, chaikin([[-1.3, 0.55], [-1.4, -1.2], [-0.2, -2.0], [1.1, -1.3], [1.3, 0.55]], 1), 0.14);
    mossPatch(p, 2, -0.4, -1.1, 0.72, 0.38);
  } else if (kind === 1) {
    shape(p, 0, T.STONE_L, [[-1.2, 0.5], [-0.9, -2.8], [-0.2, -2.4], [-0.15, 0.5]], 0.13);
    shape(p, 0, T.ROCK_D, [[0.15, 0.5], [0.35, -3.4], [1.1, -2.2], [1.0, 0.5]], 0.13);
  } else if (kind === 2) {
    shape(p, 0, T.STONE, [[-1.2, 0.5], [-1.1, -1.5], [0.0, -2.1], [1.15, -1.1], [1.2, 0.5]], 0.14);
    p.add(2, T.ROCK_D, [[0.1, -2.0], [1.15, -1.1], [1.2, 0.5], [0.2, 0.5]]);
  } else if (kind < 5) {
    const foot = fx({ foot: { y: 0.6, len: 1.0 } });
    p.add(0, T.HILL_M, domeRing(0, 0.6, 3.6, 1.9, 12), foot);
    p.add(1, T.HILL_D, [[0.8, 0.6], [1.6, -1.1], [3.6, 0.6]], foot);
    if (kind === 4) p.add(2, T.TOWER_D, [[-0.55, 0.6], [-0.45, -0.8], [0.45, -0.8], [0.55, 0.6]]);
  } else if (kind === 5) {
    shape(p, 0, T.STONE, [[-1.6, 0.5], [-1.45, -1.9], [-0.8, -1.9], [-0.9, 0.5]], 0.13);
    shape(p, 0, T.ROCK_D, [[0.8, 0.5], [0.95, -1.4], [1.55, -1.4], [1.5, 0.5]], 0.13);
    shape(p, 1, T.STONE_L, [[-2.0, -1.95], [1.8, -1.2], [2.0, -1.9], [-1.8, -2.65]], 0.14);
  } else if (kind === 6) {
    shape(p, 0, T.STONE, [[-2.1, 0.45], [-1.8, -0.5], [1.6, -0.45], [2.0, 0.5]], 0.13);
    mossPatch(p, 1, -0.7, -0.3, 0.72, 0.34);
  } else {
    for (let i = 0; i < 5; i++) shape(p, i, i % 2 ? T.STONE_L : T.ROCK_M, oval((i - 2) * 0.48, 0.3 - (i === 2 ? 0.72 : i === 1 || i === 3 ? 0.32 : 0), 0.56, 0.34, 6), 0.1);
  }
}

/** Auenland-Wiesenblumen (Runde 4): deutlich kleiner, zart & in Gruppen (keine großen Mohn-Lollipops!). */
function meadowFlowers(p, v) {
  const kind = v % 8;
  const stem = (x, y, h, lean = 0.18) => {
    const pts = chaikin([[x, y], [x + lean * 0.35, y - h * 0.55], [x + lean, y - h]], 1, false);
    line(p, 0, T.LEAF_D, pts, 0.12, 0.04);
    return pts[pts.length - 1];
  };
  if (kind === 0) {
    for (let i = 0; i < 6; i++) {
      const x = (p.rng() - 0.5) * 4.4, y = (p.rng() - 0.5) * 1.4, [tx, ty] = stem(x, y, 0.55 + p.rng() * 0.45, (p.rng() - 0.5) * 0.3);
      p.add(1, T.WHITE, oval(tx, ty, 0.2, 0.15, 6));
      p.add(2, T.GOLD_D, oval(tx, ty, 0.09, 0.08, 5));
    }
  } else if (kind === 1) {
    for (let i = 0; i < 5; i++) {
      const x = -2.0 + i * 1.0 + (p.rng() - 0.5) * 0.3, y = (p.rng() - 0.5) * 1.0;
      const [tx, ty] = stem(x, y, 0.8 + p.rng() * 0.45, (p.rng() - 0.5) * 0.35);
      p.add(1, T.ROOF_R, oval(tx, ty, 0.24, 0.18, 6));
      p.add(2, T.INK, oval(tx, ty, 0.08, 0.06, 5));
    }
  } else if (kind === 2) {
    for (let i = 0; i < 5; i++) {
      const x = (p.rng() - 0.5) * 4.0, y = (p.rng() - 0.5) * 1.0;
      const [tx, ty] = stem(x, y, 0.9 + p.rng() * 0.5, (p.rng() - 0.5) * 0.25);
      p.add(1, i % 2 ? T.ROOF_B : T.WHITE_D, oval(tx, ty, 0.19, 0.16, 6));
    }
  } else if (kind === 3) {
    for (let i = 0; i < 6; i++) line(p, 0, T.LEAF_D, [[-2 + i * 0.8, 0.55], [-2 + i * 0.8 + (p.rng() - 0.5) * 0.8, -0.85]], 0.14, 0.04);
    for (let i = 0; i < 5; i++) p.add(1, i % 2 ? T.GOLD : T.WHITE_D, oval((p.rng() - 0.5) * 3.8, -0.35 - p.rng() * 0.75, 0.18, 0.14, 6));
  } else if (kind === 4) {
    for (let i = 0; i < 6; i++) {
      const x = -2.1 + i * 0.85, y = (p.rng() - 0.5) * 1.0;
      p.add(0, T.PINE_D, oval(x, y, 0.42, 0.22, 6));
      if (i % 2 === 0) p.add(1, i % 4 ? T.ROOF_RD : T.WHITE_D, oval(x, y - 0.25, 0.18, 0.14, 5));
    }
  } else if (kind === 5) {
    for (let i = 0; i < 3; i++) {
      const [tx, ty] = stem(-1.4 + i * 1.4, 0.35, 1.15 + p.rng() * 0.35, (i - 1) * 0.25);
      for (let d = 0; d < 4; d++) p.add(1, T.WHITE_D, oval(tx + (d - 1.5) * 0.2, ty, 0.13, 0.1, 5));
    }
  } else if (kind === 6) {
    for (const [bx, h, c] of [[-1.3, 0.9, T.ROOF_B], [-0.4, 0.7, T.WHITE_D], [0.4, 1.0, T.GOLD], [1.3, 0.8, T.ROOF_RD]]) {
      const [tx, ty] = stem(bx, 0.4, h, bx * 0.14);
      p.add(1, c, oval(tx, ty, 0.2, 0.15, 6));
    }
  } else {
    for (let i = 0; i < 4; i++) {
      const [tx, ty] = stem(-1.5 + i * 1.0, 0.4, 0.75 + p.rng() * 0.4, (p.rng() - 0.5) * 0.3);
      p.add(1, i % 2 ? T.SNOW : T.GOLD_D, oval(tx, ty, 0.22, 0.18, 7));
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
    id: "eriador-dreiviertelstein", x: 3022, y: 1034, stage: 3, scale: 0.62, up: 9, down: 2.5, half: 8, on: "road", clear: true,
    name_de: "Der Dreiviertelstein", name_en: "The Three-Farthing Stone",
    text_de: "Fast in der Mitte des Auenlands steht dieser alte Grenzstein direkt an der Großen Oststraße, wo West-, Ost- und Südviertel aneinanderstoßen.",
    text_en: "Nearly at the center of the Shire, this weathered marker stands right beside the Great East Road where the West-, East- and Southfarthings meet.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 8", draw: threeFarthingStone,
  },
  {
    id: "eriador-festbaum-hobbingen", x: 2978, y: 1050, stage: 3, scale: 0.58, up: 18, down: 3, half: 11, clear: true, place: "Hobbiton",
    name_de: "Der Festbaum", name_en: "The Party Tree",
    text_de: "Unter dem großen Baum auf der Festwiese unterhalb von Beutelsend feiern die Hobbits ihre großen Feste mit Wimpeln, Laternen und langen Tischen voller Speisen.",
    text_en: "Beneath the great tree on the Party Field below Bag End, Hobbits hold their grand feasts with pennants, lanterns and long laden tables.",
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
    id: "eriador-lichtung-freudenfeuer", x: 3098, y: 1052, stage: 3, scale: 0.54, up: 6, down: 2.5, half: 10, clear: true,
    name_de: "Lichtung des Freudenfeuers", name_en: "Bonfire Glade",
    text_de: "Mitten im Alten Wald erinnert eine verkohlte Lichtung mit schwarzen Stümpfen an die alte Abwehr der Bockländer, die hier einst die Bäume mit Feuer zurückdrängten.",
    text_en: "Deep in the Old Forest a charred clearing ringed by blackened stumps recalls how the Bucklanders once drove back encroaching trees with fire.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 6", draw: bonfireGlade,
  },
  {
    id: "eriador-muehlenrad-sandyman", x: 2998, y: 1037, stage: 4, scale: 0.54, up: 4.5, down: 4.5, half: 4.5, on: "any", place: "Hobbiton",
    name_de: "Sandymans Mühlenrad", name_en: "Sandyman's Millwheel",
    text_de: "Das schwere Holzrad der alten Mühle am Wasser dreht sich seit Generationen und treibt die Mühlsteine des Auenlands an.",
    text_en: "The heavy wooden wheel of the old mill by the Water has turned for generations, grinding grain for the Shire.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 2", draw: placeAnchor,
  },
  {
    id: "eriador-bilbos-gartentor", x: 2990, y: 1046, stage: 4, scale: 0.54, up: 6.5, down: 2, half: 6, clear: true, days: [0, 30],
    name_de: "Gartentor von Beutelsend", name_en: "Garden Gate of Bag End",
    text_de: "Im Herbst 3018 steht das weiße Gartentor von Beutelsend offen — ein zurückgelassenes Reisebündel und der Wanderstab künden von Frodos stillem Aufbruch.",
    text_en: "In the autumn of 3018 the white garden gate of Bag End stands ajar — a resting pack and walking-stick mark Frodo's quiet departure.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 3 (belegt: Frodos Aufbruch; ergänzt: Motiv des Bündels am Tor)", draw: bilbosGate,
  },
  {
    id: "eriador-gildors-feuerstelle", x: 3032, y: 1086, stage: 4, scale: 0.56, up: 6, down: 2, half: 6, clear: true,
    name_de: "Gildors Lagerplatz", name_en: "Gildor's Campfire",
    text_de: "In den stillen Wäldern der Grünen Hügel glimmt noch sanft ein Sternenlicht der wandernden Elben, zwischen gefallenen goldenen Blättern.",
    text_en: "In the quiet woods of the Green Hills a gentle starlight of wandering Elves still lingers among fallen golden leaves.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 3 (belegt: Gildors Rastplatz; ergänzt: Laterne und Stab)", draw: gildorsCamp,
  },
  {
    id: "eriador-glorfindels-beryll", x: 3494, y: 1046, stage: 4, scale: 0.62, up: 5, down: 3, half: 5, on: "any", place: "Last Bridge",
    name_de: "Glorfindels Beryll", name_en: "Glorfindel's Beryl",
    text_de: "Ein unscheinbarer blaugrüner Stein liegt mitten auf der Letzten Brücke — ein Elbenzeichen, dass die Furt des Bruinen im Osten frei ist.",
    text_en: "An unassuming blue-green stone lies right upon the Last Bridge — an Elven token marking that the Ford of Bruinen to the east is clear.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 12", draw: placeAnchor,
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
    id: "eriador-pony-schild-bree", x: 3207, y: 1051, stage: 3, scale: 0.56, up: 6, down: 3.5, half: 6.8, on: "any", place: "Bree",
    name_de: "Schild des Tänzelnden Ponys", name_en: "Sign of the Prancing Pony",
    text_de: "Über dem Gasthofstor von Bree hängt das berühmte Wirtshausschild mit dem steigenden weißen Pony, ein sicherer Rastplatz für Reisende aus Ost und West.",
    text_en: "Above the inn doorway of Bree swings the painted sign of a rearing white pony, a welcome halt for travellers from east and west.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 9", draw: placeAnchor,
  },
  {
    id: "eriador-mueckenwasser-huette", x: 3260, y: 1020, stage: 3, scale: 0.58, up: 8, down: 2.5, half: 8.5, clear: true,
    name_de: "Torfhütte im Mückenwasser", name_en: "Midgewater Hut",
    text_de: "Zwischen Schilf, Tümpeln und Schwärmen winziger Stechmücken kauert eine verfallene Hütte alter Moorjäger abseits der Großen Oststraße.",
    text_en: "Among reeds, pools and clouds of biting midges crouches a weathered turf hut left by marsh hunters far off the Great East Road.",
    canon: "frei", source: "Frei ergänzt (belegt: Mückenwassermoore in HdR Buch I, Kap. 11; erfunden: diese Torfhütte)", draw: midgewaterHut,
  },
  {
    id: "eriador-nazgul-lager-wetterspitze", x: 3356, y: 1068, stage: 3, scale: 0.58, up: 7, down: 2.2, half: 7.5, clear: true, days: [12, 16],
    name_de: "Lager unter der Wetterspitze", name_en: "Camp below Weathertop",
    text_de: "Unter den zerbrochenen Mauern von Amon Sûl glimmt noch das Feuer einer unheimlichen Nacht. Verwundete Reisende fliehen von hier ostwärts in Richtung der Letzten Brücke.",
    text_en: "Beneath the broken walls of Amon Sûl embers linger from a perilous night. From here wounded travellers flee eastward toward the Last Bridge.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 11", draw: weathertopCamp,
  },
  {
    id: "eriador-ratsrund-bruchtal", x: 3649, y: 1063, stage: 3, scale: 0.52, up: 6, down: 4, half: 8, on: "any", place: "Rivendell",
    name_de: "Elronds Ratsrund", name_en: "Elrond's Council Terrace",
    text_de: "Auf einer lichten Marmorterrasse zwischen herbstlichen Bäumen versammeln sich Elben, Zwerge, Menschen und Hobbits, um über das Schicksal des Rings zu beraten.",
    text_en: "On a bright marble terrace amid autumn trees, Elves, Dwarves, Men and Hobbits gather to debate the fate of the Ring.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 2", draw: placeAnchor,
  },
  {
    id: "eriador-trollhoehle", x: 3558, y: 1022, stage: 3, scale: 0.54, up: 9, down: 2.5, half: 9.5, clear: true,
    name_de: "Die Trollhöhle", name_en: "The Trolls' Cave",
    text_de: "Hinter einer schweren Steintür im Fels versteckten die drei Steintrolle einst ihren Kessel und geraubte Schätze aus dem Norden.",
    text_en: "Behind a heavy stone door in the cliff the three stone trolls once hid their cauldron and stolen northern treasure.",
    canon: "buch", source: "Der Hobbit, Kapitel 2", draw: trollCave,
  },
  {
    id: "eriador-wachturm-amon-sul-vorposten", x: 3292, y: 996, stage: 3, scale: 0.56, up: 10, down: 2.2, half: 6.5, clear: true,
    name_de: "Wachturm der Wetterberge", name_en: "Weather Hills Watchtower",
    text_de: "Auf dem windigen Kamm nördlich der Straße zeugt dieser zerbrochene Steinturm von den alten Grenzfesten des versunkenen Nordreichs Arnor.",
    text_en: "On the windy ridge north of the road this broken stone tower recalls the border forts of the fallen northern realm of Arnor.",
    canon: "frei", source: "Frei ergänzt (belegt: befestigte Wetterberge in HdR Anhang A, I.iii; erfunden: dieser einzelne Turm)", draw: weatherHillsPost,
  },
  {
    id: "eriador-koenigsgruft-fornost", x: 3176, y: 916, stage: 3, scale: 0.56, up: 10, down: 2.2, half: 7.5, clear: true,
    name_de: "Königsgruft von Fornost", name_en: "Royal Tomb of Fornost",
    text_de: "In den stillen Ruinen der einstigen Königsstadt Arthedains steht ein verwitterter Marmorbogen über einem leeren Grabstein aus fernen Tagen.",
    text_en: "In the quiet ruins of Arthedain's former capital a weathered marble arch still stands above an ancient carved tomb.",
    canon: "frei", source: "Frei ergänzt (belegt: Ruinenstadt Fornost in HdR Anhang A, I.iii; erfunden: dieses einzelne Grabmal)", draw: fornostTomb,
  },
  {
    id: "eriador-elbenlaternen-bruchtal", x: 3641, y: 1062, stage: 4, scale: 0.54, up: 5, down: 3, half: 5, on: "any", place: "Rivendell",
    name_de: "Elbenlaternen am Wasserfall", name_en: "Elven Lanterns by the Falls",
    text_de: "Zarte Sternenlaternen hängen an einem weißen Bogen über dem Pfad und weisen in der Dämmerung den Weg hinab ins Tal von Imladris.",
    text_en: "Delicate star-lanterns hang from a white arch above the path, guiding twilight visitors down into the valley of Imladris.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 1", draw: placeAnchor,
  },
  {
    id: "eriador-elbenschmiede-anduril", x: 3654, y: 1082, stage: 4, scale: 0.58, up: 7, down: 2, half: 5.5, clear: true, days: [80, 96],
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
    canon: "frei", source: "Frei ergänzt (belegt: Schlacht von Grünfeld in Der Hobbit, Kap. 1; erfunden: dieser Gedenkstein)", draw: bullroarerClub,
  },
  // --- Paket C ---
  {
    id: "eriador-schwanenschiff-lhun", x: 2600, y: 1085, stage: 1, scale: 0.92, up: 18, down: 3.5, half: 14, on: "water",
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
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 4 (belegt: Ruinen der Elbenschmiede von Eregion; ergänzt: konkrete Form dieser Einzelruine)", draw: eregionForge,
  },
  {
    id: "eriador-dunlaender-weiler", x: 3412, y: 1465, stage: 2, scale: 0.66, up: 12.5, down: 2.5, half: 12, clear: true,
    name_de: "Weiler der Dunländer", name_en: "Dunlending Hamlet",
    text_de: "Niedrige Stein- und Torfhütten mit Trockenmauern und rauchenden Herden ducken sich in die rauen Hügel von Dunland.",
    text_en: "Low stone and turf huts with drystone walls and smoking hearths crouch among the rugged hills of Dunland.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A & F (belegt: Besiedlung Dunlands; ergänzt: Lage und Grundriss dieses Weilers)", draw: dunlandHamlet,
  },
  {
    id: "eriador-nenuial-boot", x: 2985, y: 908, stage: 2, scale: 0.72, up: 10, down: 3, half: 9, on: "water",
    name_de: "Boot auf dem Abendrotsee", name_en: "Boat on Lake Evendim",
    text_de: "Ein schlankes altes Segelboot treibt still auf dem dunklen Wasser des Nenuial unweit der versunkenen Terrassen von Annúminas.",
    text_en: "A slender wooden boat drifts quietly on the dark waters of Nenuial not far from the sunken terraces of Annúminas.",
    canon: "frei", source: "Frei ergänzt (belegt: Abendrotsee Nenuial in HdR Anhang A, I.iii; erfunden: dieses einzelne Segelboot)", draw: nenuialBoat,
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
    name_de: "Arveduis Zuflucht im Norden", name_en: "Arvedui's Northern Refuge",
    text_de: "Auf der Flucht aus Arthedain versteckte sich König Arvedui zunächst in alten verlassenen Zwergenstollen des Nordens, bevor er bei den Lossoth an der Eisbucht unterkam.",
    text_en: "Fleeing Arthedain, King Arvedui first hid in abandoned old dwarven mines of the north before taking shelter with the Lossoth by the Ice Bay.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii (belegt: Zwergenstollen und Zuflucht bei den Lossoth; ergänzt: genaue Lage an der Bucht)", draw: arveduiCave,
  },
  {
    id: "eriador-angmar-rune-menhir", x: 3440, y: 725, stage: 4, scale: 0.58, up: 10, down: 2, half: 5, clear: true,
    name_de: "Eisen-Menhir von Angmar", name_en: "Iron Menhir of Angmar",
    text_de: "Ein dunkler, schneeverwehter Spitzstein trägt verblasste kühle Runen an den Hängen des einstigen Reichs des Hexenkönigs.",
    text_en: "A dark snow-drifted obelisk bears faint cold runes on the slopes of the former realm of the Witch-king.",
    canon: "frei", source: "Frei ergänzt (belegt: Reich Angmar in HdR Anhang A, I.iii; erfunden: dieser Runen-Menhir)", draw: angmarMenhir,
  },
  {
    id: "eriador-arnor-grenzstein-minhiriath", x: 3130, y: 1270, stage: 4, scale: 0.58, up: 7, down: 2, half: 5, clear: true,
    name_de: "Grenzstein von Cardolan", name_en: "Cardolan Border Marker",
    text_de: "Abseits aller Wege ragt in den weiten Ebenen von Minhiriath ein letzter bemooster Stein aus den Tagen des alten Nordreichs.",
    text_en: "Far from any road on the wide plains of Minhiriath stands a lone mossy pillar from the days of the old North-kingdom.",
    canon: "frei", source: "Frei ergänzt als Grenzspur des zerfallenen Teilreichs Cardolan", draw: cardolanMarker,
  },
  // --- Ideenrunde (Probe: 4 Entdeckungen) ---
  {
    id: "eriador-himling", x: 2370, y: 692, stage: 1, scale: 0.92, up: 16, down: 3, half: 12, clear: "all",
    name_de: "Felsinsel Himling", name_en: "Isle of Himling",
    text_de: "Einsam ragt die graue Klippeninsel weit draußen im Meer empor — der letzte Gipfel eines versunkenen Landes, gekrönt von verwitterten Mauerresten aus der Ersten Zeit.",
    text_en: "Far out at sea this grey crag island rises alone — the last peak of a drowned realm, crowned by weathered walls from the Elder Days.",
    canon: "buch", source: "Nachrichten aus Mittelerde / Das Silmarillion (belegt: Insel Himling mit Festungsrest)", draw: himlingIsland,
  },
  {
    id: "eriador-lond-daer", x: 3055, y: 1552, stage: 1, scale: 0.88, up: 12, down: 3, half: 12, clear: true,
    name_de: "Hafenruine Lond Daer", name_en: "Ruins of Lond Daer",
    text_de: "An der Mündung des Gwathló zeugen eingestürzte Quader und eine morsche Slipanlage von den großen númenorischen Holzschiffen, für die einst die Wälder von Minhiriath fielen.",
    text_en: "At the mouth of the Gwathló, tumbled blocks and a rotting slipway recall the great Númenórean ships for which the woods of Minhiriath were felled.",
    canon: "buch", source: "Nachrichten aus Mittelerde (belegt: Hafenruine Lond Daer an der Gwathló-Mündung)", draw: londDaerRuin,
  },
  {
    id: "eriador-pilger-turmberge", x: 2850, y: 1085, stage: 2, scale: 0.68, up: 9, down: 2.2, half: 9, clear: true,
    name_de: "Elben-Pilger zu den Turmbergen", name_en: "Elven Pilgrims to the Towers",
    text_de: "Im Herbst ziehen stille Gruppen von Elben mit Sternenlaternen und schlanken Stäben westwärts auf die weißen Türme und die Grauen Anfurten zu.",
    text_en: "In autumn quiet companies of Elves walk westward with star-lanterns and slender staffs toward the white towers and the Grey Havens.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 2–3", draw: elvenPilgrims,
  },
  {
    id: "eriador-schafherde-auenland", x: 2955, y: 1004, stage: 3, scale: 0.56, up: 6.5, down: 2.5, half: 10.5, clear: true,
    name_de: "Schafherde im Westviertel", name_en: "Flock in the Westfarthing",
    text_de: "Hinter einer niedrigen bemoosten Trockenmauer grasen friedliche Schafe des Auenlands, bewacht von einem kleinen Hund und einem Hirtenstab.",
    text_en: "Behind a low mossy drystone wall peaceful Shire sheep graze, watched over by a small dog and a shepherd's crook.",
    canon: "buch", source: "Der Herr der Ringe, Prolog (belegt: ländliche Landwirtschaft im Auenland; ergänzt: konkrete Herde)", draw: shireSheepFlock,
  },
  // --- Ideenrunde (Rest: 8 Entdeckungen) ---
  {
    id: "eriador-vorwerke-carn-dum", x: 3412, y: 690, stage: 1, scale: 0.88, up: 12.5, down: 2.5, half: 12, clear: "all",
    name_de: "Vorwerke von Carn Dûm", name_en: "Outworks of Carn Dûm",
    text_de: "Im eisigen Tal vor der Festung Angmars sperren zerfallene Wachtürme und ein finsteres Torhaus den Zugang zu den Hängen von Carn Dûm.",
    text_en: "In the icy valley before the fortress of Angmar shattered watchtowers and a grim gatehouse bar the approach to Carn Dûm.",
    canon: "frei", source: "Frei ergänzt (belegt: Reich Angmar und Carn Dûm in HdR Anhang A, I.iii; erfunden: diese Vorwerke)", draw: carnDumOutworks,
  },
  {
    id: "eriador-gram-berg", x: 3545, y: 823, stage: 2, scale: 0.72, up: 14, down: 2.5, half: 12, clear: "all",
    name_de: "Gram-Berg", name_en: "Mount Gram",
    text_de: "In den dunklen Höhlen dieses schroffen Nordgipfels hausten einst Orks, von denen der Überfall auf das Auenland und Grünfeld ausging.",
    text_en: "In the dark caves of this bleak northern peak once dwelt goblins who launched the raid on the Shire and Greenfields.",
    canon: "buch", source: "Der Hobbit, Kapitel 1 & HdR Anhang A, I.iii", draw: mountGram,
  },
  {
    id: "eriador-ettentoeden-keule", x: 3560, y: 896, stage: 2, scale: 0.68, up: 7.5, down: 2.5, half: 9.5, clear: true,
    name_de: "Trollspuren in den Ettenöden", name_en: "Troll Tracks in the Ettenmoors",
    text_de: "Im rauen Hochland nördlich der Trollhöhen liegen tiefe Fußabdrücke neben einem ausgerissenen Baum, der wohl einem Troll als Keule diente.",
    text_en: "In the rough uplands north of the Trollshaws deep footprints lie beside an uprooted tree left behind like a troll's club.",
    canon: "buch", source: "Der Herr der Ringe, Buch I, Kapitel 12 (belegt: Trolle in den Ettenöden; ergänzt: konkrete Spur)", draw: ettenmoorsClub,
  },
  {
    id: "eriador-eryn-vorn-steilkueste", x: 2824, y: 1480, stage: 2, scale: 0.7, up: 14.5, down: 2.5, half: 12, clear: "all",
    name_de: "Steilküste von Eryn Vorn", name_en: "Cliffs of Eryn Vorn",
    text_de: "Schroffe Felsnadeln trotzen der westlichen Brandung unterhalb des dunklen Kaps, auf dem der letzte kleine Rest der alten Wälder Minhiriaths steht.",
    text_en: "Stark sea-stacks face the western surf beneath the dark cape where the last remnant of Minhiriath's ancient woods survives.",
    canon: "buch", source: "Nachrichten aus Mittelerde", draw: erynVornCliffs,
  },
  {
    id: "eriador-blaue-berge-wasserfall", x: 2645, y: 1232, stage: 2, scale: 0.68, up: 12.5, down: 2.5, half: 11, clear: "all",
    name_de: "Wasserfall in den Blauen Bergen", name_en: "Blue Mountains Waterfall",
    text_de: "Ein schmales weißes Band stürzt über die dunklen Schieferstufen von Ered Luin hinab in ein nebeliges Felsenbecken.",
    text_en: "A slender ribbon of white water plunges down the dark slate ledges of Ered Luin into a misty rock basin.",
    canon: "frei", source: "Frei ergänzt als Landschaftsdetail der Blauen Berge", draw: blueMountainsWaterfall,
  },
  {
    id: "eriador-pfeifenkraut-langgrund", x: 3022, y: 1126, stage: 3, scale: 0.56, up: 6, down: 2.5, half: 9.5, clear: true,
    name_de: "Pfeifenkrautgarten in Langgrund", name_en: "Pipe-weed Garden at Longbottom",
    text_de: "Im warmen Südviertel pflegen die Hobbits saubere Beetreihen voller duftendem Pfeifenkraut und hängen die Blätter zum Trocknen auf.",
    text_en: "In the warm Southfarthing Hobbits tend neat rows of fragrant pipe-weed and hang the broad leaves to dry on wooden racks.",
    canon: "buch", source: "Der Herr der Ringe, Prolog, Kapitel 2", draw: longbottomPipeweed,
  },
  {
    id: "eriador-kuestenmoewen-lhun", x: 2505, y: 1072, stage: 3, scale: 0.64, up: 7.5, down: 2.5, half: 7, on: "water",
    name_de: "Möwen über dem Golf von Lhûn", name_en: "Gulls over the Gulf of Lune",
    text_de: "Weiße Küstenmöwen kreisen im Salzwind über den Wellen des Golfs — ihr Ruf erinnert die Elben stets an die ferne See im Westen.",
    text_en: "White sea-gulls wheel in the salt wind above the gulf — their cry forever stirring the Elves' longing for the far West.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 9", draw: lhunGulls,
  },
  {
    id: "eriador-nordreich-meilenstein", x: 3198, y: 1192, stage: 4, scale: 0.58, up: 6.5, down: 2, half: 5, on: "road", clear: true,
    name_de: "Meilenstein des Nordreichs", name_en: "Milestone of the North-kingdom",
    text_de: "Zwischen eingesunkenen Pflastersteinen am alten Grünweg zeigt ein bemooster Grenzstein noch schwach den verblassten Stern von Arnor.",
    text_en: "Among sunken paving stones along the old Greenway a mossy marker still bears the faint star of Arnor.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A, I.iii (belegt: alte Nord-Süd-Straße; ergänzt: einzelner Meilenstein)", draw: arnorMilestone,
  },
];

export const SCATTER = [
  { id: "eriador-wiesenblumen", stage: 3, every: 17, scale: 0.6, up: 3, half: 3.5, variants: 8, shapes: [[2985, 1050, 150, 95]], draw: meadowFlowers },
  { id: "eriador-alter-wald-hain", stage: 3, every: 15, scale: 0.62, up: 3, half: 3.2, variants: 6, shapes: [[3114, 1082, 34, 44]], draw: oldForestFloor },
  { id: "eriador-huegelgrab-menhire", stage: 2, every: 26, scale: 0.8, up: 6, half: 4.2, variants: 8, shapes: [[3155, 1072, 42, 46], [3292, 1014, 45, 36]], draw: barrowMenhirs },
  { id: "eriador-bruchtal-hain", stage: 3, every: 16, scale: 0.64, up: 3.5, half: 3.2, variants: 6, shapes: [[3625, 1068, 42, 36], [3548, 1030, 52, 34]], draw: autumnAccents },
  { id: "eriador-mueckenwasser-binsen", stage: 3, every: 15, scale: 0.65, up: 4.5, half: 3.2, variants: 8, shapes: [[3258, 1020, 42, 32]], draw: midgewaterReeds },
  { id: "eriador-forochel-eisschollen", stage: 1, every: 40, scale: 0.9, up: 4.5, down: 2.2, half: 5, on: "water", variants: 8, shapes: [[2830, 490, 220, 75]], draw: forochelIceFloes },
  { id: "eriador-weidenwinde-weiden", stage: 3, every: 15, scale: 0.62, up: 6, half: 3.6, variants: 6, shapes: [[3104, 1106, 36, 30]], draw: withywindleWillows },
  { id: "eriador-minhiriath-stuempfe", stage: 2, every: 28, scale: 0.72, up: 3, half: 3.2, variants: 6, shapes: [[3130, 1460, 110, 90]], draw: minhiriathStumps },
  { id: "eriador-schwanenfleet-nebel", stage: 3, every: 18, scale: 0.85, up: 2, down: 2, half: 5, flat: true, variants: 6, shapes: [[3445, 1345, 55, 36]], draw: swanfleetMist },
  { id: "eriador-hochland-steinmaennchen", stage: 4, every: 14, scale: 0.6, up: 3, half: 2.2, variants: 6, shapes: [[3560, 1130, 50, 48]], draw: highlandCairns },
];
