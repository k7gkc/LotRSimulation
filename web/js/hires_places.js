/**
 * Wahrzeichen als Vektor (hires_places.js): Minas Tirith, Bruchtal, Isengart, Hobbingen und alle
 * weiteren benannten Orte aus symbols*.geojson, jeder mit eigener Zeichnung.
 *
 * Aufbau: je Ort eine Zeichenfunktion aus den Bauteilen von hires_kit.js, ganz unten die Tabelle
 * PLACES (Sprite -> Zeichnung, Größe). Der Ablauf entspricht hires_art.js: Der Hintergrund-Prozess
 * (hires_worker.js) ruft buildPlaces(), Farben kommen aus dem Ton-Code.
 *
 * Lokale Koordinaten: (0, 0) = Mitte der Grundlinie, x nach rechts, y nach unten, etwa ±20 breit.
 * Licht kommt von links oben. Eine Einheit entspricht `scale` Daten-Pixeln.
 */

import { dataToLngLat } from "./proj.js";
import { TONE as T, placeFx, hashXY, blob, chaikin, stroke, ribbon, lerp } from "./hires_art.js";
import {
  TAU, Pen, offset, INK, rect, oval, mirror, shape, line, MAT, ROOF, archRing, opening, flag,
  domeRing, tower, wall, ringWall, house, smoke, tufts, soil, water, pond, waterfall, cliff, clip,
  DARK_ROCK, crag, nature, column, ruinWall, rubble, path, fence, boat, bridge, hobbitHole,
} from "./hires_kit.js";
import { stoneBridge, ford, eorlsMound, harlond, namedVillage, ravenhill } from "./hires_small.js";

// ---------------------------------------------------------------------------------------------- Gondor
function minasTirith(p) {
  // Mindolluin im Rücken der Stadt
  crag(p, 9, -1, 15, 31, "snow");
  crag(p, -8, 0, 14, 24, "sharp");
  tufts(p, 0, 3.4, 23, 5);
  const L = 7;
  const lv = (i) => {
    const f = i / (L - 1);
    return { rx: lerp(19.5, 4.6, Math.pow(f, 0.86)), y: lerp(0, -19.5, f), ry: lerp(6, 1.6, f), h: 2.5 };
  };
  for (let i = L - 1; i >= 0; i--) {
    const { rx, y, ry, h } = lv(i);
    if (i === L - 1) {
      // Zitadelle mit dem Weißen Turm
      house(p, -2.5, y - 0.6, 3.4, 1.8, MAT.white, ROOF.blue, { rh: 1.2, win: 2, door: false });
      house(p, 2.6, y - 0.6, 3.2, 1.6, MAT.white, ROOF.blue, { rh: 1.1, win: 2, door: false });
      tower(p, 0, y - 0.4, 2.5, 8.2, MAT.white, { taper: 0.7, roof: null, win: 3, pointed: true });
      for (const s of [-1, 1]) { p.group(); shape(p, 0, s < 0 ? T.WHITE : T.WHITE_D, [[s * 0.55, y - 8.4], [s * 1.35, y - 8.4], [s * 0.95, y - 10.4]], 0.15); }
      tower(p, 0, y - 8.4, 1.2, 2.6, MAT.white, { taper: 0.75, roof: MAT.white, roofH: 3.8, win: 1, flag: T.INK });
    }
    // Dächer hinter der Mauer, zur nächsten Stufe hin
    const n = Math.round(rx * 0.95);
    for (let k = 0; k < n; k++) {
      const a = Math.PI * (0.07 + (0.86 * (k + 0.5)) / n);
      if (Math.abs(Math.cos(a)) * rx < 1.8) continue;
      const hx = -Math.cos(a) * rx * 0.93, hy = y + Math.sin(a) * ry - h * 0.55;
      if (p.rng() < 0.14) tower(p, hx, hy, 0.95, 2.6 + p.rng(), MAT.white, { roof: ROOF.blue, roofH: 1.2, win: 1 });
      else house(p, hx, hy, 1.2 + p.rng() * 0.6, 1.3 + p.rng() * 0.6, MAT.white, p.rng() < 0.3 ? ROOF.blue : MAT.stone, { rh: 0.7, win: 1, door: false, gable: p.rng() < 0.4, lit: p.rng() < 0.6 });
    }
    const at = ringWall(p, 0, y, rx, ry, h, i === 0 ? MAT.stone : MAT.white, { size: 0.55, n: 26 });
    // Tore wechseln je Ring die Seite, im untersten Ring steht das Große Tor
    if (i > 0 && i < L - 1) {
      const q = at(Math.PI * (i % 2 ? 0.34 : 0.67));
      p.group(); opening(p, 0, q[0], q[1], 0.9, 1.6, T.INK, false, T.WHITE_D);
    }
  }
  // Felskiel, der die Stadt teilt
  const t = lv(L - 1), b = lv(0);
  p.group();
  const front = (l) => l.y + l.ry;
  shape(p, 0, T.WHITE, [[-0.9, front(t) - 2.6], [0, front(t) - 3], [0, front(b) - 1.2], [-2.5, front(b) - 2.6]], 0.3);
  shape(p, 0, T.WHITE_D, [[0.9, front(t) - 2.6], [0, front(t) - 3], [0, front(b) - 1.2], [2.5, front(b) - 2.6]], 0.3);
  for (let i = 1; i < 14; i++) p.add(2, T.HATCH, rect(-lerp(0.8, 2, i / 14), lerp(front(t) - 2, front(b) - 3, i / 14), lerp(0.4, 1.2, p.rng()), lerp(front(t) - 2, front(b) - 3, i / 14) + 0.1));
  // Großes Tor
  for (const s of [-1, 1]) tower(p, s * 2.5, b.y + b.ry + 0.4, 2, 4.4, MAT.stone, { win: 1 });
  wall(p, -1.7, 1.7, b.y + b.ry + 0.4, 3.4, MAT.stone, { size: 0.5 });
  p.group(); opening(p, 0, 0, b.y + b.ry + 0.4, 1.7, 2.5, T.BARK_D, false, T.INK);
  path(p, [[0, b.y + b.ry + 0.4], [1, 8.2], [4, 9.4], [9, 9.6]], 1.4, 0.8);
}

function osgiliath(p) {
  tufts(p, -12, 1, 8.5, 5); tufts(p, 12, 1, 8.5, 5);
  water(p, chaikin([[-5.5, -9], [4.5, -9], [6.5, -2], [6, 6.5], [-6, 6.5], [-6.8, -1]], 2), 0, -1, 5, 6);
  // Ostufer und Westufer: Ruinen der alten Hauptstadt
  ruinWall(p, -18, -9, -4, 5, MAT.stone, { arches: 3, pointed: true });
  ruinWall(p, 9, 18, -4, 5, MAT.stone, { arches: 3, pointed: true, fall: true });
  // Kuppel der Sterne, aufgebrochen
  p.group();
  const d = domeRing(-12.5, -6.5, 4.4, 5, 16);
  shape(p, 0, T.WHITE, [...d.slice(0, 8), [-12.2, -9.4], [-11.2, -9.9], [-10.6, -8.2], [-9.4, -8.6], [-8.4, -6.5]], 0.3);
  p.add(2, T.WHITE_D, [[-12.2, -9.4], [-11.2, -9.9], [-10.6, -8.2], [-9.4, -8.6], [-8.4, -6.5], [-12, -6.5]]);
  for (const f of [-15.3, -14, -12.7]) line(p, 3, T.HATCH, [[f, -6.6], [f + 0.8, -9.2], [-12.4, -11]], 0.12);
  wall(p, -17.3, -7.8, -3.6, 3, MAT.white, { cren: false });
  p.group(); for (let i = 0; i < 4; i++) opening(p, 0, -15.8 + i * 2.2, -3.7, 1, 2.1, T.INK, false, T.WHITE_D);
  bridge(p, -10, 10, -0.5, 4.2, 5, MAT.stone, { rise: 1, gap: [0.35, 0.65] });
  tower(p, -10.4, 3.2, 3.2, 9, MAT.stone, { door: true });
  tower(p, 10.6, 3.2, 3.2, 6.2, MAT.stone, { roof: null, door: true });
  ruinWall(p, 9, 12.2, -2.7, 2.6, MAT.stone, { fall: true });
  ruinWall(p, -18, -13, 3, 3.6, MAT.stone, { arches: 1, ivy: true });
  ruinWall(p, 13.4, 19, 3, 3.8, MAT.stone, { arches: 2, ivy: true });
  rubble(p, 13, 4.2, 5, 12); rubble(p, -13.5, 4.4, 5, 10); rubble(p, 0.4, 2.6, 1.8, 5);
}

function minasMorgul(p) {
  crag(p, -13, 1, 10, 22, "mordor"); crag(p, 13, 1, 11, 24, "mordor");
  p.group();
  for (let i = 0; i < 4; i++) p.add(i, T.MIST, oval(0, -13, 15 - i * 3, 17 - i * 3.4, 28));
  soil(p, 0, 2.6, 17, 4, T.MORD_M); tufts(p, 0, 2.6, 17, 4, T.GHOST_D);
  tower(p, 0, -0.6, 5, 19.4, MAT.ghost, { taper: 0.62, roof: null, lit: false, win: 4, pointed: true });
  // Drehende Turmkrone
  p.group();
  for (const s of [-1, -0.35, 0.35, 1]) shape(p, 0, s < 0 ? T.GHOST : T.GHOST_D, [[s * 2 - 0.5, -19.6], [s * 2 + 0.5, -19.6], [s * 2.7, -23.4 + Math.abs(s)]], 0.18);
  shape(p, 2, T.GHOST_D, rect(-2.4, -20.4, 2.4, -19.4));
  p.add(4, T.GHOST, oval(0, -17.4, 0.9, 1.2)); p.add(5, T.FOAM, oval(0, -17.4, 0.45, 0.65));
  for (const [x, h] of [[-9.4, 9.5], [9.4, 9], [-5.4, 11.5], [5.6, 11]]) tower(p, x, -1, 2.8, h, MAT.ghost, { roof: ROOF.ghost, roofH: 4.6, lit: false, pointed: true, win: 2 });
  ringWall(p, 0, -2, 13, 4, 4.4, MAT.ghost, { size: 0.8 });
  p.group();
  for (let i = 0; i < 9; i++) { const x = -10.4 + i * 2.6; if (Math.abs(x) > 2) opening(p, 0, x, 0.3 + (1 - Math.abs(x) / 13) * 1.2, 0.6, 1.4, T.GHOST, true); }
  opening(p, 0, 0, 2, 2.8, 4, T.INK, true, T.GHOST);
  // Brücke über den Morgulduin mit bleichen Blumen
  water(p, ribbon(chaikin([[-16, 5.8], [-6, 4.6], [5, 6], [16, 4.8]], 2, false), 2.2, 2.2), 0, 5.2, 13, 0.8);
  p.group();
  shape(p, 0, T.STONE, [[-1.5, 2], [1.5, 2], [2.3, 7.4], [-2.3, 7.4]]);
  p.add(2, T.ROCK_D, [[0.4, 2], [1.5, 2], [2.3, 7.4], [0.7, 7.4]]);
  p.group();
  for (let i = 0; i < 16; i++) { const x = (i < 8 ? -1 : 1) * (3.4 + p.rng() * 10), y = 3 + p.rng() * 1; p.add(0, T.GHOST, oval(x, y, 0.32, 0.26, 6)); p.add(1, T.FOAM, oval(x, y, 0.13, 0.11, 5)); }
}

function cirithUngol(p) {
  cliff(p, [[-19, 3], [-17, -8], [-12, -17], [-8, -21], [-5, -13], [-1, -10], [3, -13], [8, -24], [12, -18], [16, -9], [19, 3]], -2, DARK_ROCK);
  // Stiegen im Fels
  p.group();
  for (let i = 0; i < 17; i++) shape(p, 0, i % 2 ? T.ASH : T.STONE, rect(-9.5 + i * 0.42 - (i > 9 ? (i - 9) * 0.84 : 0), 2 - i * 0.78, -7.5 + i * 0.42 - (i > 9 ? (i - 9) * 0.84 : 0), 2.5 - i * 0.78), 0.1);
  // Dreistufiger Turm
  wall(p, -2, 13, 1.5, 5.2, MAT.dark, {});
  tower(p, 11.8, 1.5, 3.4, 8, MAT.dark, { lit: true });
  tower(p, 5, -3.4, 8.4, 5.4, MAT.dark, { lit: true, win: 1 });
  tower(p, 5, -9.6, 5.6, 5, MAT.dark, { lit: true, win: 1 });
  tower(p, 5, -15.4, 3, 6.4, MAT.dark, { roof: null, lit: true, win: 1 });
  p.group();
  for (const s of [-1, 0, 1]) shape(p, 0, s > 0 ? T.TOWER_D : T.TOWER_M, [[5 + s * 1.1 - 0.5, -21.6], [5 + s * 1.1 + 0.5, -21.6], [5 + s * 1.7, -24.6]], 0.2);
  p.add(2, T.LAVA, oval(5, -20.2, 0.55, 0.7)); p.add(3, T.LAVA_H, oval(5, -20.2, 0.25, 0.4));
  p.group(); opening(p, 0, 4.4, 1.5, 2.6, 3.6, T.INK, true, T.ASH);
  // Kankras Lauer mit Netz
  p.group();
  opening(p, 0, -12.6, 2.4, 4.4, 5.2, T.INK, false, T.ASH);
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.08 + i * 0.14); line(p, 2, T.STONE_L, [[-12.6, 0.2], [-12.6 - Math.cos(a) * 2.3, 0.2 - Math.sin(a) * 2.8]], 0.08); }
  for (const r of [0.8, 1.5, 2.1]) line(p, 2, T.STONE_L, Array.from({ length: 9 }, (_, i) => [-12.6 - Math.cos((i / 8) * Math.PI) * r, 0.2 - Math.sin((i / 8) * Math.PI) * r * 1.15]), 0.08);
}

function argonath(p) {
  cliff(p, [[-20, 4], [-19, -9], [-15, -12], [-9, -10], [-6, -4], [-5, 4]], -11);
  cliff(p, [[20, 4], [19, -10], [14, -12], [9, -10], [6, -4], [5, 4]], 13);
  water(p, chaikin([[-3.6, -11], [3.6, -11], [5.6, -3], [8, 6], [-8, 6], [-5.6, -3]], 2), 0, -1, 4.4, 6);
  for (const s of [-1, 1]) {
    const at = (pts) => mirror(pts, s).map(([x, y]) => [x + s * 0, y]);
    const lit = s < 0;
    p.group();
    // Sockel und Gewand
    shape(p, 0, T.STONE, at([[5.2, 3], [5.6, -3], [14.6, -3], [15, 3]]));
    p.add(2, T.ROCK_D, at([[lit ? 5.2 : 11, 3], [lit ? 5.6 : 11, -3], [lit ? 8 : 14.6, -3], [lit ? 8 : 15, 3]]));
    p.group();
    shape(p, 0, T.STONE_L, at([[6.4, -3], [7, -13], [7.4, -19.4], [9, -20.8], [11.4, -20.8], [13, -19.2], [13.4, -12], [14, -3]]));
    p.add(2, T.STONE, at(lit ? [[6.4, -3], [7, -13], [7.4, -19.4], [9, -20.8], [9.2, -12], [8.8, -3]] : [[11.4, -3], [11, -12], [11.4, -20.8], [13, -19.2], [13.4, -12], [14, -3]]));
    for (const x of [7.6, 9.2, 10.5, 11.8, 12.8]) line(p, 3, T.HATCH, at([[x, -3.2], [x + 0.2, -8], [x - 0.2, -12.5]]), 0.22, 0.08);
    shape(p, 3, T.STONE, at([[7, -13], [13.4, -12.2], [13.4, -11.3], [7, -12]]), 0.12);
    // Erhobener Arm zum Fluss, die andere Hand trägt die Axt
    p.group();
    shape(p, 0, T.STONE_L, at([[8.4, -19.8], [7.4, -17.4], [4.2, -18.6], [2.9, -21.4], [2.3, -23.6], [3.3, -24], [4.6, -20.8]]), 0.28);
    for (let i = 0; i < 4; i++) p.add(2, T.INK, stroke(s * (2.3 + i * 0.28), -23.9, s * (2.5 + i * 0.28), -22.9, 0.1, 0.05));
    shape(p, 2, T.STONE, at([[13, -19], [14.8, -14.6], [13.6, -11.4], [12.4, -12], [13.2, -14.4], [12, -17]]), 0.22);
    shape(p, 4, T.ROCK_D, at([[13, -16], [13.5, -16], [13.7, -7], [13.2, -7]]), 0.12);
    shape(p, 4, T.STONE, at([[13.5, -16.4], [15.6, -17.4], [15.8, -14], [13.6, -14.6]]), 0.16);
    // Kopf mit Helm, Bart und Krone
    p.group();
    shape(p, 0, T.STONE_L, at([[8.7, -20.6], [8.5, -24], [9.4, -25.4], [11, -25.4], [11.9, -24], [11.7, -20.8], [10.2, -19]]));
    p.add(2, T.STONE, at([[10.6, -20], [10.8, -25.4], [11.9, -24], [11.7, -20.8]]));
    shape(p, 2, T.STONE, at([[8.2, -24.2], [8.5, -27.4], [9.4, -26], [10.2, -28.2], [11, -26], [11.9, -27.4], [12.2, -24.2]]), 0.18);
    p.add(4, T.INK, rect(s * 9.5 - 0.3, -23.4, s * 9.5 + 0.3, -23.1)); p.add(4, T.INK, rect(s * 10.9 - 0.3, -23.4, s * 10.9 + 0.3, -23.1));
    for (const x of [9.4, 10.2, 11]) line(p, 4, T.HATCH, at([[x, -21.8], [x, -19.9]]), 0.16, 0.05);
  }
  boat(p, 0.4, 3.4, 0.42);
}

function cityGondor(p, o) {
  if (o.ground) soil(p, 0, 2, 20, 5.4, o.ground); else tufts(p, 0, 2, 20, 5.4);
  if (o.behind) o.behind();
  for (const [x, y, h] of [[-9, -4.6, 6], [9.4, -4.6, 6.4], [-3.4, -5.4, 8], [4.2, -5.6, 7]]) tower(p, x, y, 2.6, h, MAT.white, { roof: o.roof, roofH: 3.4 });
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 7; i++) {
      const x = -12.4 + i * 4 + r * 0.8 + (p.rng() - 0.5), y = -3.4 + r * 2 + (p.rng() - 0.5) * 0.4;
      house(p, x, y, 2.8 + p.rng() * 0.8, 2 + p.rng() * 0.6, MAT.white, p.rng() < 0.65 ? o.roof : ROOF.red, { gable: p.rng() < 0.35, win: 2, door: false, rh: 1.7 });
    }
  }
}

function dolAmroth(p) {
  pond(p, 0, 3, 23, 6);
  cliff(p, [[-15, 3], [-14, -5], [-9, -8], [10, -9], [15, -5], [17, 3], [6, 5], [-7, 5]], 5);
  for (let i = 0; i < 6; i++) house(p, -10.4 + i * 4.1, -5.2 - (i % 2) * 0.6, 3.2, 2.2, MAT.white, i % 3 ? ROOF.blue : ROOF.red, { win: 2, door: false, rh: 1.8 });
  tower(p, -7, -8, 3, 9, MAT.white, { roof: ROOF.blue, roofH: 5 });
  tower(p, 7.4, -8, 3, 8.4, MAT.white, { roof: ROOF.blue, roofH: 5 });
  tower(p, 0, -8, 5, 10, MAT.white, { win: 2, lit: true });
  tower(p, 0, -18.8, 2.8, 4.6, MAT.white, { roof: ROOF.blue, roofH: 5.4, flag: T.ROOF_B });
  ringWall(p, 0, -5.4, 13.6, 3.4, 3, MAT.white, {});
  for (const x of [-12.6, 12.6]) tower(p, x, -3.4, 2.6, 6, MAT.white, {});
  p.group(); opening(p, 0, 0, -2, 1.9, 2.6, T.BARK_D, true, T.WHITE_D);
  boat(p, -17, 3.4, 0.75); boat(p, 14.4, 7, 0.9); // Schwanenschiff-Hafen
  p.group(); for (let i = 0; i < 12; i++) p.add(0, T.FOAM, blob(-13 + i * 2.4, 4.6 + Math.sin(i) * 0.5, 0.9, 0.22, 8, p.rng, 0.15));
}

function pelargir(p) {
  cityGondor(p, { roof: ROOF.blue, ground: T.EARTH });
  tower(p, 0, -5, 4, 12, MAT.white, { roof: ROOF.blue, dome: true, lit: true });
  water(p, chaikin([[-22, 1.8], [22, 1.6], [20, 7.6], [0, 9], [-20, 7.6]], 2), 0, 5, 18, 2.6);
  bridge(p, -12, 12, 0.6, 2, 7, MAT.stone, {});
  for (const x of [-13.4, 13.4]) tower(p, x, 3, 3.2, 7, MAT.white, { door: true });
  boat(p, -8, 5.6, 0.95); boat(p, 1, 7, 1.1); boat(p, 10, 5.6, 0.9, T.ROOF_R);
}

function smallTown(p, seedVar) {
  tufts(p, 0, 1, 15, 4.8);
  nature(p, "tree_leaf_1", -13, 0, 4.4, 6); nature(p, "tree_leaf_2", 13, 1, 4, 5.4);
  const r = seedVar % 2 ? ROOF.red : ROOF.blue;
  tower(p, -3 + (seedVar % 5), -2.4, 3.4, 7.4 + (seedVar % 3), MAT.white, { roof: r, roofH: 4, lit: true, flag: T.ROOF_B });
  for (let i = 0; i < 6; i++) house(p, -9 + i * 3.7 + p.rng(), -1.6 + (i % 2) * 2.2, 3.4 + p.rng(), 2.2 + p.rng() * 0.5, MAT.white, p.rng() < 0.6 ? r : ROOF.thatch, { gable: p.rng() < 0.4, chimney: i === 2 ? "smoke" : p.rng() < 0.5, win: 2, door: p.rng() - 0.5 });
  ringWall(p, 0, 0.2, 13, 3.4, 1.7, MAT.stone, { size: 0.5 });
  p.group(); opening(p, 0, 0, 3.6, 1.7, 2.1, T.BARK_D, false, T.STONE);
}

function rohanTown(p) {
  tufts(p, 0, 1, 15, 4.8);
  house(p, 0, -1.6, 9, 3, MAT.wood, ROOF.thatch, { rh: 4, win: 4, beams: true, chimney: "smoke" });
  for (let i = 0; i < 6; i++) house(p, -10 + i * 4, 1.4 + (i % 2) * 1.2 - (i === 2 || i === 3 ? 0 : 1), 3.6, 1.8, MAT.wood, ROOF.thatch, { rh: 2, win: 2, gable: i % 3 === 0 });
  fence(p, -13, -2, 4.6, 1.6); fence(p, 2, 13, 4.6, 1.6);
  p.group(); flag(p, 0, -1.6, 4.4, 4, T.DOOR); flag(p, 0, 1.6, 4.4, 4, T.DOOR);
}

// ---------------------------------------------------------------------------------------------- Rohan & Isengart
function edoras(p) {
  crag(p, -14, 0, 10, 17, "snow"); crag(p, 14, -1, 11, 19, "snow");
  p.group();
  const hill = chaikin([[-19, 3], [-14, -3], [-8, -8.6], [-3, -10.6], [4, -10.6], [9, -8], [15, -2.4], [19, 3], [8, 6], [-8, 6]], 2);
  shape(p, 0, T.HILL_M, hill, 0.35);
  p.add(2, T.HILL_D, clip(hill, 6, -12, 1.5, 7), p.foot);
  p.add(3, T.HILL_L, chaikin([[-14, -2.2], [-8, -7.6], [-3.4, -9.4], [-6, -5], [-10, -1.4]], 2), p.foot);
  path(p, [[0, 6.4], [-4, 3], [5, 0], [-3.6, -3.4], [1.6, -6.4], [0, -9]], 1.7, 0.9);
  // Goldene Halle
  p.group(); shape(p, 0, T.STONE, [[-7.4, -9], [-6.6, -10.4], [6.6, -10.4], [7.4, -9]]);
  for (let i = 0; i < 3; i++) p.add(2, T.HATCH, rect(-7, -10 + i * 0.4, 7, -9.9 + i * 0.4));
  house(p, 0, -10.4, 11.4, 3.2, MAT.wood, ROOF.gold, { rh: 4.8, win: 6, door: 0 });
  p.group();
  for (const s of [-1, 1]) { // gekreuzte Pferdeköpfe am First
    line(p, 0, T.INK, [[s * 4.2, -18], [s * 5.2, -19.6], [s * 6.2, -19.4]], 0.65, 0.4);
    line(p, 1, T.GOLD, [[s * 4.2, -18], [s * 5.2, -19.6], [s * 6.1, -19.4]], 0.38, 0.2);
  }
  for (let i = 0; i < 6; i++) { const x = -4.8 + i * 1.92; if (Math.abs(x) > 0.5) shape(p, 2, T.GOLD, rect(x - 0.16, -13.4, x + 0.16, -10.4), 0.1); }
  smoke(p, 1, -18.4, 0.9);
  for (const [x, y, w, g] of [[-9, -5.4, 4, 1], [9, -5, 4.2, 0], [-12, -1.2, 4.2, 0], [-6.6, -1.8, 3.6, 1], [7.6, -0.6, 4, 1], [12.4, -0.4, 4, 0], [-9.6, 2.4, 4, 0], [9.6, 3, 4.2, 0], [-5.2, -5.6, 3, 0], [5.4, -4.4, 3, 1]]) {
    house(p, x, y, w, 1.6, MAT.wood, ROOF.thatch, { rh: 2.1, win: 2, gable: Boolean(g), chimney: p.rng() < 0.4 ? "smoke" : false });
  }
  // Palisade mit Tor
  p.group();
  for (let i = 0; i <= 46; i++) {
    const a = (i / 46) * Math.PI, x = -Math.cos(a) * 18, y = 2.4 + Math.sin(a) * 3.6;
    if (Math.abs(x) < 1.5) continue;
    shape(p, 0, i % 2 ? T.BARK_L : T.BARK, [[x - 0.26, y], [x - 0.26, y - 1.9], [x, y - 2.5], [x + 0.26, y - 1.9], [x + 0.26, y]], 0.13);
  }
  for (const s of [-1, 1]) tower(p, s * 2.3, 6.4, 1.7, 4.4, MAT.wood, { roof: ROOF.thatch, roofH: 1.8, win: 1, flag: T.DOOR });
  // Hügelgräber mit Simbelmynë
  for (const x of [-15.4, -11.4, 11.6, 15.6]) {
    p.group();
    shape(p, 0, T.GRASS, domeRing(x, 8, 1.7, 1.5, 9), 0.18);
    p.add(2, T.LEAF_D, domeRing(x, 8, 1.7, 1.5, 9).filter(([q]) => q > x + 0.3).concat([[x + 0.5, 8]]));
    for (let i = 0; i < 9; i++) p.add(3, T.WHITE, oval(x - 1.1 + p.rng() * 2.2, 7.3 + p.rng() * 0.6, 0.16, 0.14, 5));
  }
}

function helmsDeep(p) {
  crag(p, 0, -5, 15, 24, "snow");
  cliff(p, [[-21, 4], [-21, -14], [-17, -19], [-13, -15], [-10, -8], [-8.6, 0], [-9, 4]], -14);
  cliff(p, [[21, 4], [21, -16], [16, -20], [12, -14], [9.6, -7], [11, 4]], 14);
  p.group(); // Klamm und Eingang der Höhlen
  p.add(0, T.ROCK_D, [[-9, -5], [10, -6], [11, 2], [-9, 2]]);
  opening(p, 1, 5.2, -4.6, 3.4, 4.6, T.INK, false, T.ROCK_M);
  tufts(p, 0, 3.6, 19, 4);
  // Klammwall
  wall(p, -2, 14, 1.4, 6, MAT.stone, { size: 0.9 });
  p.group(); opening(p, 0, 7.4, 1.4, 1.8, 1.7, T.WATER, false, T.ROCK_D);
  water(p, ribbon(chaikin([[7.4, 1.2], [8.4, 3], [5, 5], [6, 7.4]], 2, false), 1.4, 2), 6.6, 4.4, 1, 2, 0.15);
  // Hornburg auf ihrem Felsen
  cliff(p, [[-13, 3], [-12.4, -3], [-10, -5], [-3, -5], [-1, -2], [-0.4, 3]], -5);
  tower(p, -10.4, -4.4, 3, 6.8, MAT.stone, {});
  wall(p, -11.6, -1.8, -4, 4, MAT.stone, {});
  tower(p, -3, -4, 3.2, 7.4, MAT.stone, {});
  tower(p, -7, -6, 4.8, 13.4, MAT.stone, { win: 3, lit: true, flag: T.DOOR });
  p.group(); opening(p, 0, -6.8, -4, 1.7, 2.6, T.BARK_D, false, T.INK);
  // Rampe
  p.group();
  shape(p, 0, T.STONE, [[-7.8, -4], [-5.8, -4], [-1.6, 4.6], [-4.6, 5.2]]);
  p.add(2, T.ROCK_D, [[-5.8, -4], [-1.6, 4.6], [-1.6, 5.4], [-6.2, -3.2]]);
  for (let i = 1; i < 8; i++) p.add(3, T.HATCH, stroke(lerp(-7.8, -4.6, i / 8), lerp(-4, 5.2, i / 8), lerp(-5.8, -1.6, i / 8), lerp(-4, 4.6, i / 8), 0.1));
}

function isengard(p) {
  crag(p, -14, -5, 9, 15, "crag"); crag(p, 15, -5, 9, 16, "crag");
  soil(p, 0, 0, 20, 8, T.EARTH);
  // hintere Ringhälfte
  p.group();
  const back = Array.from({ length: 23 }, (_, i) => [-Math.cos((i / 22) * Math.PI) * 18.5, -1 - Math.sin((i / 22) * Math.PI) * 6.6]);
  shape(p, 0, T.ROCK_D, back.map(([x, y]) => [x, y - 2.2]).concat(back.slice().reverse()));
  p.group(); p.add(0, T.EARTH, oval(0, -0.6, 17.4, 6.2, 30)); p.add(1, T.HATCH, oval(0, -0.6, 7, 2.4, 24)); p.add(2, T.EARTH, oval(0, -0.6, 6.4, 2.1, 24));
  p.group();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; line(p, 0, T.HATCH, [[Math.cos(a) * 6.6, -0.6 + Math.sin(a) * 2.2], [Math.cos(a) * 16.4, -0.6 + Math.sin(a) * 5.8]], 0.4, 0.55); }
  // Schächte und Schmiedefeuer
  const pits = [[-11, -2.6], [-7.6, 2.4], [-13, 1], [11.4, -2.4], [8.4, 2.5], [13, 1.2], [-5.4, -4.2], [6, -4.3]];
  pits.forEach(([x, y], i) => {
    p.group();
    p.add(0, T.INK, oval(x, y, 1.6, 0.75)); p.add(1, T.LAVA, oval(x, y + 0.12, 1.15, 0.48)); p.add(2, T.LAVA_H, oval(x, y + 0.2, 0.55, 0.22));
    if (i % 3 === 0) smoke(p, x, y - 0.6, 0.7);
    if (i % 3 === 1) { shape(p, 3, T.BARK, [[x - 1.8, y], [x - 0.2, y - 2.8], [x + 0.2, y - 2.8], [x - 1.4, y]], 0.12); shape(p, 3, T.BARK, [[x + 1.8, y], [x + 0.2, y - 2.8], [x - 0.2, y - 2.8], [x + 1.4, y]], 0.12); p.add(5, T.INK, rect(x - 0.05, y - 2.6, x + 0.05, y - 0.2)); }
  });
  // Orthanc: vier verschmolzene Pfeiler mit Hörnern
  p.group();
  const by = 0.6;
  shape(p, 0, T.TOWER_M, [[-3.6, by], [-2.7, by - 4], [-2.4, by - 19], [-3, by - 21.4], [3, by - 21.4], [2.4, by - 19], [2.7, by - 4], [3.6, by]], 0.35);
  p.add(2, T.TOWER_D, [[0.7, by], [0.6, by - 21.4], [3, by - 21.4], [2.4, by - 19], [2.7, by - 4], [3.6, by]]);
  for (const x of [-1.5, 0.2, 1.7]) line(p, 3, T.INK, [[x * 1.4, by], [x, by - 5], [x * 0.9, by - 20.8]], 0.28, 0.14);
  p.add(3, T.ASH, [[-3.2, by - 0.4], [-2.4, by - 5], [-2.1, by - 18.6], [-1.8, by - 18.6], [-2, by - 5], [-2.6, by - 0.4]]);
  for (const [x, dx] of [[-2.5, -1], [-0.9, -0.3], [0.9, 0.3], [2.5, 1]]) shape(p, 4, x < 0 ? T.TOWER_M : T.TOWER_D, [[x - 0.6, by - 21.2], [x + 0.6, by - 21.2], [x + dx * 1.1, by - 26.4 + Math.abs(dx)]], 0.25);
  for (const [x, y] of [[-1.1, 7], [1, 10], [-1, 13], [1, 16], [-0.7, 18.6]]) opening(p, 6, x, by - y, 0.42, 1.2, T.WINDOW, true);
  opening(p, 6, 0, by - 2.6, 1.1, 2, T.INK, true, T.ASH);
  for (let i = 0; i < 7; i++) p.add(6, i % 2 ? T.ASH : T.TOWER_D, rect(-0.6 - i * 0.16, by - 2.6 + i * 0.46, 0.6 + i * 0.16, by - 2.1 + i * 0.46));
  // vordere Ringhälfte mit Tor
  ringWall(p, 0, 0, 18.8, 6.8, 2.8, MAT.grey, { cren: false, n: 30 });
  for (const s of [-1, 1]) tower(p, s * 2.4, 7.4, 2.2, 5, MAT.grey, {});
  p.group(); opening(p, 0, 0, 7.2, 2.2, 2.9, T.INK, false, T.ROCK_D);
}

function entmoot(p) {
  tufts(p, 0, 1, 19, 7);
  for (const [x, y, w] of [[-15, -3, 8], [-9, -5, 9], [9, -5, 9], [15, -3, 8], [0, -6, 9]]) nature(p, "tree_ancient_1", x, y, w, w * 1.75);
  p.group(); p.add(0, T.GRASS_L, oval(0, 1.6, 9.6, 3.4, 24)); p.add(1, T.HATCH, oval(0, 1.6, 3, 0.9, 18)); p.add(2, T.STONE_L, oval(0, 1.4, 2.6, 0.7, 18));
  // Ents im Kreis
  for (const [x, y, s] of [[-9.6, 0.6, 1.05], [-4.8, -1.4, 0.95], [1, -2, 1], [6.4, -1, 1.1], [10.6, 1.6, 0.95], [-6.4, 5, 1.2], [5.4, 5.4, 1.15]]) {
    const q = (dx, dy) => [x + dx * s, y + dy * s];
    p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y, 2 * s, 0.5 * s));
    const body = [q(-1.5, 0), q(-0.5, -1), q(-0.95, -4), q(-0.8, -6.6), q(0.8, -6.6), q(1, -4), q(0.5, -1), q(1.6, 0), q(0.5, -0.2), q(0, -1.6), q(-0.5, -0.2)];
    for (const d of [-1, 1]) {
      line(p, 0, T.INK, [q(d * 0.8, -5), q(d * 2.1, -4), q(d * 2.5, -2.2 - (d > 0 ? 2.6 : 0))], 0.95 * s, 0.6 * s);
      line(p, 1, T.BARK, [q(d * 0.8, -5), q(d * 2.1, -4), q(d * 2.5, -2.3 - (d > 0 ? 2.4 : 0))], 0.6 * s, 0.28 * s);
    }
    shape(p, 0, T.BARK, body, 0.22);
    p.add(2, T.BARK_D, [q(0.2, -6.6), q(0.8, -6.6), q(1, -4), q(0.5, -1), q(1.6, 0), q(0.5, -0.2), q(0.2, -2)]);
    p.add(3, T.WINDOW, oval(...q(-0.34, -5.7), 0.17 * s, 0.2 * s, 7)); p.add(3, T.WINDOW, oval(...q(0.34, -5.7), 0.17 * s, 0.2 * s, 7));
    p.add(3, T.MOSS, [q(-0.6, -5), q(0.6, -5), q(0.35, -3.6), q(0, -2.8), q(-0.35, -3.6)]);
    p.group();
    for (let i = 0; i < 5; i++) shape(p, 0, i % 2 ? T.LEAF_M : T.LEAF_D, blob(...q(-1.2 + i * 0.6, -7.1 - (i % 2) * 0.7), 0.95 * s, 0.75 * s, 8, p.rng, 0.15), 0.16);
  }
}

function hobbiton(p) {
  tufts(p, 0, 2, 21, 7.4);
  // Der Bühl mit Beutelsend und dem Baum obenauf
  p.group();
  const hill = chaikin([[-19, 0], [-13, -5.6], [-6, -9.4], [3, -10], [10, -7], [18, 0]], 2);
  shape(p, 0, T.HILL_M, hill, 0.3); p.add(2, T.HILL_D, clip(hill, 9, -11, 5, 1), p.foot); p.add(3, T.HILL_L, chaikin([[-14, -4], [-7, -8.4], [0, -9], [-6, -5.6]], 2), p.foot);
  nature(p, "tree_leaf_1", -6.6, -8.6, 6, 8);
  nature(p, "tree_leaf_2", 13.6, -1.8, 5, 6.6);
  hobbitHole(p, 1, -3, 12, 7.2, { chimney: true });
  hobbitHole(p, -13, 0.4, 7.4, 4, { door: T.ROOF_B, chimney: true, wins: [1] });
  hobbitHole(p, 12.4, 1.4, 7.6, 4.2, { door: T.GOLD_D, wins: [-1] });
  path(p, [[1, -3], [2.4, 0], [-1.4, 2.6], [0, 8]], 1, 1.6);
  path(p, [[-13, 0.6], [-9, 2.4], [-1.4, 2.8], [6, 3], [12.4, 1.6]], 0.7, 0.7);
  hobbitHole(p, -7.4, 5, 7, 3.7, { door: T.ROOF_R, chimney: true, wins: [-1] });
  fence(p, 3.4, 8.8, -1.4, 1); fence(p, -6.4, -1, -1.4, 1);
  // Mühle am Wasser
  pond(p, 11.4, 7, 7, 1.7);
  house(p, 7.8, 5.8, 4, 3, MAT.stone, ROOF.thatch, { rh: 2.4, win: 2, chimney: true });
  p.group(); p.add(0, T.INK, oval(10.8, 5.2, 1.95, 1.95, 20)); p.add(1, T.BARK, oval(10.8, 5.2, 1.7, 1.7, 20)); p.add(2, T.INK, oval(10.8, 5.2, 1.3, 1.3, 18)); p.add(3, T.THATCH_D, oval(10.8, 5.2, 0.4, 0.4, 10));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; line(p, 3, T.BARK_L, [[10.8, 5.2], [10.8 + Math.cos(a) * 1.9, 5.2 + Math.sin(a) * 1.9]], 0.18); }
  // Festbaum und Gemüsebeete
  nature(p, "tree_leaf_1", -15, 6.4, 5.6, 7);
  p.group();
  for (let r = 0; r < 3; r++) { p.add(0, T.EARTH, rect(-4 + 0.2 * r, 6.4 + r * 0.7, -1.4, 6.75 + r * 0.7)); for (let i = 0; i < 5; i++) p.add(1, T.LEAF_D, oval(-3.6 + i * 0.5, 6.4 + r * 0.7, 0.2, 0.2, 6)); }
}

function bree(p) {
  p.group();
  const hill = chaikin([[-3, -3], [4, -11], [11, -13], [18, -8], [21, 0], [2, 1]], 2);
  shape(p, 0, T.HILL_M, hill, 0.3); p.add(2, T.HILL_D, clip(hill, 14, -14, 10, 1), p.foot);
  tufts(p, 0, 1.8, 20, 6);
  nature(p, "tree_leaf_2", 13, -6.6, 5, 6.4); nature(p, "tree_leaf_1", 7.4, -7, 4.6, 6);
  for (const [x, y, w] of [[13.6, -4, 4], [8.6, -4.2, 3.8], [-15, -1.6, 4.4], [17, -0.8, 4]]) house(p, x, y, w, 2.2, MAT.stone, p.rng() < 0.5 ? ROOF.thatch : ROOF.red, { rh: 2, win: 2, chimney: p.rng() < 0.7 ? "smoke" : true, beams: true });
  // Das Gasthaus Zum Tänzelnden Pony
  house(p, 6.6, 0.4, 7, 5, MAT.white, ROOF.red, { rh: 3.6, win: 4, beams: true, door: false, chimney: "smoke" });
  house(p, -6.2, 0.4, 7, 5, MAT.white, ROOF.red, { rh: 3.6, win: 4, beams: true, door: false, chimney: true });
  house(p, 0.2, 1.2, 8.4, 7, MAT.white, ROOF.red, { gable: true, rh: 4.6, win: 4, beams: true, door: false });
  p.group();
  opening(p, 0, 0.2, 1.2, 3, 3.8, T.BARK_D, false, T.INK); p.add(2, T.WINDOW, archRing(0.2, 1.2, 1.6, 2.6));
  for (const x of [-1.8, 0.2, 2.2]) { p.add(2, T.INK, rect(x - 0.62, -8, x + 0.62, -6.4)); p.add(3, T.WINDOW, rect(x - 0.48, -7.86, x + 0.48, -6.54)); p.add(4, T.INK, rect(x - 0.05, -7.9, x + 0.05, -6.5)); }
  // Schild mit steigendem Pony
  shape(p, 4, T.BARK, rect(4, -4.8, 7, -4.55), 0.08); shape(p, 4, T.GOLD, rect(4.8, -4.3, 7, -1.9), 0.16);
  p.add(6, T.INK, rect(5, -4.6, 5.08, -4.2)); p.add(6, T.INK, rect(6.7, -4.6, 6.78, -4.2));
  p.add(6, T.WHITE, chaikin([[5.3, -2.3], [5.35, -3.1], [5.8, -3.4], [5.95, -4], [6.4, -3.7], [6.2, -3.3], [6.6, -3], [6.1, -2.9], [5.9, -2.5], [5.75, -2.15], [5.65, -2.7]], 1));
  house(p, -12.6, 3.4, 5, 2.4, MAT.stone, ROOF.thatch, { rh: 2.4, win: 2, chimney: true });
  house(p, 13, 3.4, 5, 2.4, MAT.white, ROOF.thatch, { rh: 2.4, win: 2, beams: true, chimney: "smoke" });
  // Hecke, Tor und Straße
  p.group();
  for (let i = 0; i <= 26; i++) { const a = Math.PI * (0.06 + (0.88 * i) / 26), x = -Math.cos(a) * 19.4; if (Math.abs(x) < 2) continue; shape(p, 0, i % 3 ? T.LEAF_D : T.LEAF_M, blob(x, 3 + Math.sin(a) * 3.6, 1.05, 0.95, 8, p.rng, 0.14), 0.16); }
  path(p, [[0.2, 1.4], [0.6, 4], [-0.6, 6.2], [0, 9]], 1.6, 2.2);
  p.group(); for (const s of [-1, 1]) shape(p, 0, T.BARK, rect(s * 2 - 0.3, 3.8, s * 2 + 0.3, 7.2), 0.16); shape(p, 0, T.BARK_L, rect(-2.6, 3.4, 2.6, 4), 0.16);
}

function rivendell(p) {
  crag(p, -7, -8, 9, 15, "snow"); crag(p, 7, -8, 10, 17, "snow");
  cliff(p, [[-21, 4], [-21, -13], [-18, -18], [-13, -16], [-9.6, -9], [-9.4, -2], [-11, 4]], -15);
  cliff(p, [[21, 4], [21, -14], [17, -19], [12.6, -16], [9.4, -9], [9.6, -2], [11, 4]], 14);
  waterfall(p, -11.6, -13, 3, 1.8); waterfall(p, 11.6, -13, 3, 2);
  waterfall(p, -15.8, -15.6, -6, 1); waterfall(p, 16, -16, -5, 1.1);
  cliff(p, [[-10, 3], [-9.6, -5], [-6, -7], [6, -7], [9.8, -5], [10, 3]], 3);
  nature(p, "tree_pine_1", -8.4, -5, 2.6, 6); nature(p, "tree_pine_2", 8.6, -5, 2.6, 6);
  // Elronds Haus: gestaffelte Hallen mit Bogenreihen
  tower(p, -4.8, -6, 2.4, 7.6, MAT.white, { roof: ROOF.red, roofH: 3.6, pointed: true, lit: true });
  tower(p, 5, -6, 2.4, 6.6, MAT.white, { roof: ROOF.red, roofH: 3.4, pointed: true, lit: true });
  tower(p, 0.4, -7, 3.4, 10, MAT.white, { roof: ROOF.gold, roofH: 4.6, pointed: true, lit: true });
  const hall = (x, y, w, h, n, roof) => {
    house(p, x, y, w, h, MAT.white, roof, { rh: h * 0.62, win: 0, door: false });
    p.group();
    for (let i = 0; i < n; i++) opening(p, 0, x - w / 2 + ((i + 0.5) * w) / n, y - 0.15, (w / n) * 0.6, h * 0.78, i % 3 === 1 ? T.WINDOW : T.ROCK_D, true, T.WHITE_D);
  };
  hall(-5.6, -3, 6.4, 3, 5, ROOF.red); hall(5.6, -2.8, 6.4, 3, 5, ROOF.gold); hall(0, -1.6, 7.4, 3.8, 5, ROOF.red);
  // Terrasse mit Rat, Ring aus Sitzen
  p.group(); shape(p, 0, T.WHITE_D, chaikin([[-6.4, -1.4], [6.4, -1.4], [5, 0.8], [-5, 0.8]], 1)); p.add(2, T.WHITE, oval(0, -0.4, 3.6, 0.7)); for (let i = 0; i < 9; i++) p.add(3, T.BARK, oval(-Math.cos((i / 8) * Math.PI) * 3, -0.6 + Math.sin((i / 8) * Math.PI) * 0.7, 0.2, 0.2, 6));
  water(p, chaikin([[-14, 2.4], [-6, 2], [6, 2], [14, 2.4], [16, 5.4], [6, 7.8], [-7, 7.6], [-16, 5.2]], 2), 0, 4.8, 12, 2.2);
  bridge(p, -7, 7, 3.4, 2.4, 3, MAT.white, { rise: 1.6 });
  for (const [x, y, w] of [[-8.4, 0.6, 3.6], [8.6, 0.8, 3.6], [-17.6, 4.6, 4.6], [17.8, 4.8, 4.6], [-13.8, 6.8, 3.6], [14.4, 7, 3.6]]) nature(p, Math.abs(x) > 15 ? "tree_pine_1" : "tree_leaf_1", x, y, w, w * 1.45);
}

function lothlorien(p) {
  tufts(p, 0, 2, 20, 6.6);
    const tree = (x, y, h, w, flet) => {
    p.group(); p.add(0, T.SHADOW, oval(x + 1, y, w * 0.4, 0.8));
    const tr = [[x - 1.7, y + 0.3], [x - 0.75, y - 2], [x - 0.55, y - h * 0.84], [x + 0.55, y - h * 0.84], [x + 0.75, y - 2], [x + 1.7, y + 0.3], [x, y - 0.4]];
    shape(p, 0, T.MALL_BARK, tr); p.add(2, T.STONE, [[x + 0.15, y - 0.4], [x + 0.15, y - h * 0.84], [x + 0.55, y - h * 0.84], [x + 0.75, y - 2], [x + 1.7, y + 0.3]]);
    for (const s of [-1, 1]) { line(p, 0, T.INK, [[x, y - h * 0.5], [x + s * w * 0.3, y - h * 0.72]], 0.8, 0.5); line(p, 1, T.MALL_BARK, [[x, y - h * 0.5], [x + s * w * 0.3, y - h * 0.72]], 0.5, 0.25); }
    p.group();
    const bl = [];
    for (let i = 0; i < 11; i++) bl.push([x + (p.rng() - 0.5) * w * 0.85, y - h * (0.72 + p.rng() * 0.26), w * (0.17 + p.rng() * 0.08)]);
    bl.sort((a, b) => a[1] - b[1]);
    const rings = bl.map(([bx, by, r]) => chaikin(blob(bx, by, r, r * 0.72, 10, p.rng, 0.14), 1));
    rings.forEach((r) => p.add(0, T.INK, offset(r, 0.25)));
    rings.forEach((r) => p.add(1, T.MALL_M, r));
    bl.forEach(([bx, by, r]) => { p.add(2, T.GOLD_D, chaikin(blob(bx + r * 0.25, by + r * 0.35, r * 0.6, r * 0.25, 9, p.rng, 0.15), 1)); p.add(3, T.MALL_L, chaikin(blob(bx - r * 0.22, by - r * 0.24, r * 0.52, r * 0.26, 9, p.rng, 0.18), 1)); });
    for (let i = 0; i < 26; i++) { const lx = x + (p.rng() - 0.5) * w, ly = y - h * (0.62 + p.rng() * 0.4); p.add(4, i % 2 ? T.MALL_L : T.GOLD_D, [[lx, ly - 0.24], [lx + 0.16, ly], [lx, ly + 0.24], [lx - 0.16, ly]]); }
    if (flet) {
      for (const [f, fw] of flet) {
        const fy = y - h * f;
        p.group();
        shape(p, 0, T.WHITE_D, chaikin([[x - fw, fy], [x + fw, fy], [x + fw * 0.8, fy + 0.7], [x - fw * 0.8, fy + 0.7]], 1), 0.2);
        for (let i = 0; i <= 6; i++) p.add(2, T.WHITE, rect(x - fw + (i / 6) * fw * 2 - 0.07, fy - 0.8, x - fw + (i / 6) * fw * 2 + 0.07, fy));
        p.add(2, T.WHITE, rect(x - fw, fy - 0.9, x + fw, fy - 0.75));
        house(p, x, fy, fw * 1.05, 1.7, MAT.white, ROOF.blue, { gable: true, rh: 1.4, win: 0, door: 0 });
        p.group(); for (const s of [-1, 1]) { p.add(0, T.GLOW, oval(x + s * fw * 0.8, fy + 1.5, 0.6, 0.6, 12)); p.add(1, T.WINDOW, oval(x + s * fw * 0.8, fy + 1.5, 0.24, 0.3, 9)); }
      }
    }
    // Wendeltreppe
    if (flet) { p.group(); for (let i = 0; i < 9; i++) { const yy = y - 1 - (i * h * flet[0][0]) / 10; line(p, 0, T.WHITE, [[x - 0.95, yy], [x + 0.95, yy - 0.9]], 0.24); } }
  };
  tree(-12.6, -3, 17, 10); tree(12.4, -3, 18, 10.6);
  tree(-6.4, -0.6, 21, 11, [[0.42, 2.6]]); tree(8, 0, 19, 10.6, [[0.45, 2.5]]);
  tree(0.6, 1.4, 27, 14, [[0.3, 2.8], [0.52, 3.6]]);
  // Galadriels Spiegel
  p.group();
  shape(p, 0, T.STONE, [[-7.6, 6.4], [-7.2, 4.4], [-5.2, 4.4], [-4.8, 6.4]]); p.add(2, T.ROCK_D, [[-6, 6.4], [-6, 4.4], [-5.2, 4.4], [-4.8, 6.4]]);
  p.group(); p.add(0, T.INK, oval(-6.2, 4.2, 2.4, 0.85)); p.add(1, T.STONE_L, oval(-6.2, 4.2, 2.15, 0.68)); p.add(2, T.WATER, oval(-6.2, 4.2, 1.7, 0.46)); p.add(3, T.FOAM, oval(-6.6, 4.1, 0.7, 0.13));
  p.group(); for (let i = 0; i < 26; i++) { const x = -17 + p.rng() * 34, y = 2.6 + p.rng() * 4.6; p.add(0, i % 2 ? T.WHITE : T.GOLD, oval(x, y, 0.2, 0.17, 5)); }
}

function weathertop(p) {
  p.group();
  const hill = [[-20, 3], [-15, -3.4], [-10, -9], [-6.8, -14.6], [-4, -16], [5, -16.2], [8, -13.6], [11, -8], [16, -2.6], [20, 3], [6, 5], [-8, 5]];
  shape(p, 0, T.HILL_M, hill, 0.4);
  p.add(2, T.HILL_D, clip(hill, 4, -17, 1, 6), p.foot);
  cliff(p, [[-7.6, -9], [-6.6, -14.4], [-4, -16], [5, -16.2], [7.8, -13.4], [8.6, -9], [5, -7.6], [1, -9.4], [-3.4, -7.8]], 2);
  p.group(); for (let i = 0; i < 34; i++) { const x = -15 + p.rng() * 30, y = -1 + p.rng() * 4 - (1 - Math.abs(x) / 15) * 4; for (const k of [-0.2, 0.2]) p.add(0, T.GRASS_L, stroke(x + k, y, x + k * 2, y - 0.8, 0.16, 0.04)); }
  path(p, [[-9, 4], [-3, 1.4], [6, -1.6], [2, -5], [-4, -7.6], [-2, -12], [0, -15.6]], 1.1, 0.5);
  // Ruinenkranz von Amon Sûl
  p.group(); p.add(0, T.STONE, oval(0.5, -16.2, 6.4, 1.3, 20));
  ruinWall(p, -5.6, -1.6, -16.6, 4.6, MAT.stone, { arches: 1, pointed: true }); ruinWall(p, 2.4, 6.2, -16.6, 5.4, MAT.stone, { arches: 1, pointed: true, fall: true });
  ruinWall(p, -5.6, -3.4, -15.4, 2.4, MAT.stone, {}); ruinWall(p, 4, 6.8, -15.4, 2.2, MAT.stone, {});
  p.group(); for (const [x, h] of [[-2, 3.6], [0.6, 2], [3, 3]]) column(p, x, -15.4, 0.8, h, MAT.stone);
  rubble(p, 0.4, -14.8, 5, 9);
  p.group(); p.add(0, T.GLOW, oval(0.4, -15.4, 1.6, 1.2)); p.add(1, T.LAVA, [[-0.1, -15], [0.2, -16.2], [0.45, -15.6], [0.8, -16.6], [1, -15]]); p.add(2, T.LAVA_H, [[0.2, -15], [0.45, -15.7], [0.75, -15]]);
  nature(p, "rock_1", -13, 3, 3, 2.6); nature(p, "rock_2", 12.6, 3.4, 3.4, 2.8); nature(p, "bush_1", 16, 3.4, 3, 2.6);
}

function ruinedCity(p, o = {}) {
  tufts(p, 0, 1.6, 19, 5.6);
  if (o.lake) pond(p, 0, 5, 20, 4);
  if (o.river) water(p, ribbon(chaikin([[-3, -8], [-1, -3], [1, 2], [-1, 9]], 2, false), 4, 7), 0, 0, 2.4, 7);
  ruinWall(p, -17, -8, -4, 5, MAT.stone, { arches: 3, pointed: o.elven }); ruinWall(p, 8, 17, -4, 5.4, MAT.stone, { arches: 3, pointed: o.elven, fall: true });
  if (o.keep) { tower(p, 0, -4, 5.6, 8.6, MAT.stone, { roof: null, door: true }); ruinWall(p, -2.5, 2.5, -12.4, 2.6, MAT.stone, { fall: true }); }
  if (o.dome) {
    p.group(); const d = domeRing(0, -7, 5.4, 5.4, 16);
    shape(p, 0, T.WHITE, [...d.slice(0, 10), [2, -10.4], [3.4, -9.8], [3.6, -8], [5.4, -7]], 0.3); p.add(2, T.WHITE_D, [d[8], d[9], [2, -10.4], [3.4, -9.8], [3.6, -8], [5.4, -7], [1, -7]]);
    wall(p, -5.6, 5.6, -3.4, 3.8, MAT.white, { cren: false }); p.group(); for (let i = 0; i < 5; i++) opening(p, 0, -4.4 + i * 2.2, -3.5, 1.2, 2.8, T.INK, true, T.WHITE_D);
  }
  if (o.elven) { p.group(); for (let i = 0; i < 9; i++) column(p, -13 + i * 3.2, 0.4 + (i % 2) * 0.8, 0.9, 3 + p.rng() * 5.4, MAT.white); p.group(); line(p, 0, T.INK, [[-4, -6], [-2.6, -8.6], [0, -9.6], [2.6, -8.6], [4, -6]], 1.3); line(p, 1, T.WHITE, [[-4, -6], [-2.6, -8.6], [0, -9.6], [2.6, -8.6], [4, -6]], 0.8); for (const x of [-4, 4]) column(p, x, 0.6, 1.1, 6.8, MAT.white); nature(p, "bush_1", -9, 3, 3.6, 3); nature(p, "bush_2", 9, 3.4, 3.6, 3); }
  if (o.river) bridge(p, -8, 8, 0, 4, 4, MAT.stone, { rise: 0.8, gap: [0.5, 0.75] });
  tower(p, -11.4, 1.6, 3, 7.6, MAT.stone, { roof: null, door: true }); tower(p, 11.8, 1.8, 3.2, 5.4, MAT.stone, { roof: null });
  if (o.walls !== false) { ruinWall(p, -18, -13, 2.6, 3.4, MAT.stone, { ivy: true }); ruinWall(p, 13.6, 18.4, 2.8, 3, MAT.stone, { ivy: true, fall: true }); }
  rubble(p, -7, 3.2, 5, 11); rubble(p, 8, 3.6, 5, 11);
  nature(p, "tree_leaf_1", -16.6, 4.6, 4.4, 6); nature(p, "bush_1", 15.6, 5, 3.2, 2.8);
}

function smallRuin(p, v) {
  tufts(p, 0, 1.4, 14, 4.4);
  if (v % 2) { p.group(); shape(p, 0, T.HILL_M, chaikin([[-13, 2], [-7, -4], [0, -6.4], [7, -4], [13, 2]], 2)); }
  const y = v % 2 ? -4 : -1.4;
  ruinWall(p, -8, -2, y, 4.6, MAT.stone, { arches: 2 }); tower(p, 3, y + 0.6, 3.8, 7.4, MAT.stone, { roof: null, door: true }); ruinWall(p, 1.4, 4.6, y - 6.6, 2, MAT.stone, { fall: true });
  ruinWall(p, 5.4, 9.6, y + 1.4, 3, MAT.stone, { fall: true, ivy: true });
  p.group(); for (let i = 0; i < 4; i++) column(p, -9 + i * 2.8, 2.6, 0.8, 1.6 + p.rng() * 2.6, MAT.stone);
  rubble(p, 2, 3.4, 8, 14); nature(p, "bush_2", 11, 3, 3, 2.6);
}

/** Stein von Erech: schwarze Kugel auf kahlem Hügel, halb in der Erde. */
function erech(p) {
  p.group();
  const hill = chaikin([[-17, 3], [-10, -2.6], [-4, -5], [4, -5], [10, -2.6], [17, 3], [0, 5]], 2);
  shape(p, 0, T.HILL_M, hill); p.add(2, T.HILL_D, clip(hill, 5, -6, 2, 6), p.foot); p.add(3, T.HILL_L, chaikin([[-10, -1.8], [-4, -4.4], [1, -4.6], [-4, -2.4]], 2), p.foot);
  p.group(); p.add(0, T.SHADOW, oval(0.8, -3.6, 5, 1.1)); p.add(0, T.MIST, oval(0, -8, 7.4, 7)); p.add(1, T.MIST, oval(0, -8, 6, 5.8));
  p.group();
  const ball = domeRing(0, -6, 4.2, 5, 20).concat([[4, -4.6], [2.6, -3.6], [-2.6, -3.6], [-4, -4.6]]);
  shape(p, 0, T.TOWER_M, ball); p.add(2, T.TOWER_D, clip(ball, 1.8, -12, 0.4, -3)); p.add(3, T.ASH, chaikin([[-3, -7.4], [-1.8, -9.8], [-0.6, -10.2], [-1.8, -8]], 2));
  path(p, [[-7, 4], [2, 2], [-3, -0.4], [0, -3.4]], 1.1, 0.6);
  p.group(); for (const [x, y, h] of [[-12, 1.4, 3], [-8, -0.8, 3.6], [8, -0.8, 3.4], [12.4, 1.4, 2.8]]) { shape(p, 0, T.STONE_L, [[x - 0.8, y], [x - 0.5, y - h], [x + 0.4, y - h - 0.3], [x + 0.8, y]], 0.22); p.add(2, T.ROCK_D, [[x + 0.15, y], [x + 0.1, y - h - 0.2], [x + 0.4, y - h - 0.3], [x + 0.8, y]]); }
  nature(p, "dead_tree_1", 15, 3.4, 4, 5.6);
}

/** Amon Hen: Hochsitz des Sehens auf bewaldetem Hügel. */
function amonHen(p) {
  p.group();
  const hill = chaikin([[-17, 3], [-11, -4], [-5, -7.6], [5, -7.8], [11, -4], [17, 3], [0, 5]], 2);
  shape(p, 0, T.HILL_M, hill); p.add(2, T.HILL_D, clip(hill, 6, -9, 2, 6), p.foot);
  for (const [x, y] of [[-12, -1], [-8.4, -3.6], [9, -3.6], [12.6, -0.6]]) nature(p, "tree_leaf_1", x, y, 5, 7);
  p.group(); p.add(0, T.INK, oval(0, -6.6, 6.4, 1.7, 24)); p.add(1, T.STONE_L, oval(0, -6.6, 6.1, 1.45, 24));
  p.group();
  shape(p, 0, T.STONE, rect(-2.2, -12.6, 2.2, -7)); p.add(2, T.ROCK_D, rect(0.8, -12.6, 2.2, -7)); shape(p, 3, T.STONE_L, [[-2.6, -8.4], [2.6, -8.4], [3, -6.6], [-3, -6.6]], 0.22);
  for (const s of [-1, 1]) shape(p, 5, s < 0 ? T.STONE_L : T.STONE, rect(s * 2.4 - 0.5, -10, s * 2.4 + 0.5, -6.8), 0.2);
  for (let i = 0; i < 9; i++) shape(p, 7, i % 2 ? T.STONE : T.STONE_L, rect(-1.3 - i * 0.14, -6 + i * 0.95, 1.3 + i * 0.14, -5 + i * 0.95), 0.14);
  p.group(); for (const [x, h] of [[-5.4, 3.4], [-4, 5], [4, 4.2], [5.4, 2]]) column(p, x, -6.2, 0.8, h, MAT.stone);
  ruinWall(p, -15, -10, 3, 2.8, MAT.stone, { ivy: true }); ruinWall(p, 9, 14, 3.2, 2.6, MAT.stone, { fall: true }); rubble(p, 0, 4, 9, 8);
}

function dunharrow(p) {
  cliff(p, [[-18, 3], [-16, -8], [-11, -14], [-4, -13], [3, -16], [10, -13], [16, -7], [18, 3]], 3);
  p.group(); shape(p, 0, T.GRASS, chaikin([[-13, -9], [-6, -10.6], [6, -10.8], [13, -8.4], [7, -7], [-7, -7]], 2), 0.25);
  for (const [x, y, r] of [[-7, -8.4, 0], [-3.4, -8.8, 1], [0.4, -9, 0], [4.4, -8.6, 1], [8, -8.2, 0]]) house(p, x, y, 2, 0.5, MAT.white, r ? ROOF.green : MAT.white, { gable: true, rh: 1.8, win: 0, door: 0 });
  path(p, [[-11, 4], [11, 2], [-9, -0.4], [9, -2.6], [-6, -4.6], [5, -6.4], [0, -8]], 1.2, 0.6);
  p.group(); for (const [x, y] of [[11.6, 2], [-9.8, -0.6], [9.8, -3], [-6.8, -5]]) { shape(p, 0, T.STONE, chaikin([[x - 0.7, y], [x - 0.6, y - 1.6], [x - 0.3, y - 2.5], [x + 0.3, y - 2.5], [x + 0.6, y - 1.6], [x + 0.7, y]], 1), 0.18); }
}

function ghostGate(p) {
  crag(p, -9, 0, 12, 20, "crag"); crag(p, 10, 0, 12, 22, "crag");
  cliff(p, [[-12, 3], [-10, -8], [-6, -14], [0, -16.6], [6, -14.6], [10, -8], [12, 3]], 3);
  p.group(); for (let i = 0; i < 4; i++) p.add(i, T.MIST, oval(0, -2, 8.4 - i * 1.5, 8 - i * 1.5, 24));
  p.group(); // Dunkles Tor mit Runen und Schädeln
  shape(p, 0, T.STONE, [[-4.6, 2.6], [-4, -7], [-2.4, -9.6], [2.4, -9.6], [4, -7], [4.6, 2.6]]); p.add(2, T.ROCK_D, [[1.4, -9.6], [2.4, -9.6], [4, -7], [4.6, 2.6], [2.6, 2.6]]);
  opening(p, 3, 0, 2.6, 4.6, 8.6, T.INK, true, T.GHOST_D); p.add(5, T.MIST, archRing(0, 2.6, 3.6, 5.4, true)); p.add(6, T.MIST, archRing(0, 2.6, 2.2, 3.4, true));
  for (let i = 0; i < 9; i++) p.add(5, T.GHOST, stroke(-3.3 + Math.abs(i - 4) * 0 + i * 0.82, -7.4 - (4 - Math.abs(i - 4)) * 0.32, -3 + i * 0.82, -8.1 - (4 - Math.abs(i - 4)) * 0.32, 0.13));
  for (const x of [-6, -7.6, 6, 7.6]) { p.add(5, T.INK, oval(x, 2.2, 0.72, 0.68, 10)); p.add(6, T.STONE_L, oval(x, 2.1, 0.56, 0.54, 10)); for (const s of [-1, 1]) p.add(7, T.INK, oval(x + s * 0.2, 2.1, 0.13, 0.15, 6)); }
  p.group(); // Heer der Toten
  for (const [x, y, s] of [[-2.6, 3.8, 1], [0, 4.6, 1.15], [2.6, 3.9, 1]]) {
    p.add(0, T.MIST, chaikin([[x - 1 * s, y], [x - 0.75 * s, y - 2.6 * s], [x, y - 3.6 * s], [x + 0.75 * s, y - 2.6 * s], [x + 1 * s, y], [x, y - 0.5]], 2)); p.add(1, T.GHOST, chaikin([[x - 0.55 * s, y - 0.4], [x - 0.5 * s, y - 2.3 * s], [x + 0.5 * s, y - 2.3 * s], [x + 0.55 * s, y - 0.4], [x, y - 1]], 1)); p.add(1, T.GHOST, oval(x, y - 2.9 * s, 0.36 * s, 0.42 * s, 10)); p.add(2, T.INK, oval(x - 0.12 * s, y - 2.9 * s, 0.07, 0.1, 5)); p.add(2, T.INK, oval(x + 0.12 * s, y - 2.9 * s, 0.07, 0.1, 5)); line(p, 2, T.GHOST, [[x + 0.9 * s, y], [x + 0.9 * s, y - 4.6 * s]], 0.13);
  }
  nature(p, "dead_tree_1", -12.6, 3.6, 4.4, 6.4); nature(p, "dead_tree_2", 12.8, 3.8, 4, 6);
}

function hennethAnnun(p) {
  cliff(p, [[-17, 3], [-16, -8], [-12, -14], [-4, -17], [5, -16.6], [12, -13], [16, -7], [17, 3]], 5);
  p.group(); opening(p, 0, 0, 1.6, 11, 12, T.INK, false, T.ROCK_D);
  // Zuflucht hinter dem Wasser
  p.group(); for (const x of [-4, 4]) { p.add(0, T.GLOW, oval(x, -1.6, 1.5, 1.5)); p.add(1, T.LAVA, [[x - 0.3, -1], [x, -2.4], [x + 0.3, -1]]); p.add(2, T.LAVA_H, [[x - 0.15, -1], [x, -1.8], [x + 0.15, -1]]); }
  waterfall(p, 0, -14, 3, 5.6);
  pond(p, 0, 4.4, 14, 3.6);
  p.group(); for (let i = 0; i < 12; i++) p.add(0, T.FOAM, blob(-4.4 + p.rng() * 8.8, 2.8 + p.rng() * 1.6, 0.5 + p.rng() * 0.6, 0.3, 9, p.rng, 0.12));
  for (const [x, y, w] of [[-13.4, 3.6, 5], [13.4, 3.6, 5], [-9, -11.6, 4.6], [9.6, -12, 4.6], [-16, -4.4, 4], [15.4, -4, 4]]) nature(p, x < 0 ? "tree_leaf_1" : "tree_pine_1", x, y, w, w * 1.4);
  for (const x of [-9.4, -7.6, 8.4]) nature(p, "bush_1", x, 4.4, 3, 2.6);
}

function deadMarshes(p) {
  tufts(p, 0, 0, 22, 9);
  for (const [x, y, rx, ry] of [[-9, -2.6, 7.6, 2.7], [8.6, -3, 8, 2.8], [-3, 2.6, 8.6, 2.7], [12, 3, 6, 2], [-15, 2.6, 4, 1.5], [0.4, -6, 5, 1.4]]) {
    pond(p, x, y, rx, ry);
    // bleiches Gesicht unter Wasser und Irrlicht
    p.group();
    const fx = x + (p.rng() - 0.5) * rx * 0.6;
    p.add(0, T.WATER_L, oval(fx, y + 0.2, 1.15, 0.62, 14)); p.add(1, T.STONE_L, oval(fx, y + 0.2, 0.8, 0.44, 14)); for (const s of [-1, 1]) p.add(2, T.ROCK_D, oval(fx + s * 0.25, y + 0.12, 0.13, 0.08, 6)); p.add(2, T.ROCK_D, rect(fx - 0.18, y + 0.36, fx + 0.18, y + 0.42));
    const lx = x - rx * 0.45, ly = y - 1.9;
    p.add(3, T.MIST, oval(lx, ly, 1.8, 2)); p.add(4, T.MIST, oval(lx, ly, 1.1, 1.3)); p.add(5, T.GHOST, chaikin([[lx - 0.36, ly + 0.5], [lx - 0.3, ly - 0.2], [lx, ly - 1.2], [lx + 0.3, ly - 0.2], [lx + 0.36, ly + 0.5]], 2)); p.add(6, T.FOAM, oval(lx, ly + 0.2, 0.17, 0.3, 8));
  }
  p.group();
  for (let i = 0; i < 46; i++) { // Schilf
    const x = -20 + p.rng() * 40, y = -7 + p.rng() * 14; if ((x / 22) ** 2 + (y / 9) ** 2 > 0.9) continue;
    const h = 1.6 + p.rng() * 1.9, b = (p.rng() - 0.5) * 0.8;
    line(p, 0, T.LEAF_D, [[x, y], [x + b * 0.4, y - h * 0.6], [x + b, y - h]], 0.18, 0.06); if (i % 3 === 0) line(p, 1, T.BARK_D, [[x + b * 0.8, y - h * 0.8], [x + b, y - h * 1.12]], 0.32, 0.26);
  }
  nature(p, "dead_tree_1", -18, 0, 5, 7.4); nature(p, "dead_tree_2", 18.4, -1, 5, 7);
}

// ---------------------------------------------------------------------------------------------- Mordor & Dunkle Orte
function blackGate(p) {
  crag(p, -18, 2, 10, 20, "mordor"); crag(p, 18, 2, 10, 21, "mordor");
  soil(p, 0, 3, 21, 4.6, T.MORD_M);
  wall(p, -12, 12, 2, 10, MAT.dark, { size: 1.2 });
  p.group(); // eiserne Torflügel
  shape(p, 0, T.TOWER_D, rect(-6.6, -6.4, 6.6, 2)); for (let i = 0; i <= 12; i++) p.add(2, i % 6 ? T.ASH : T.INK, rect(-6.4 + i * 1.05, -6.4, -6.4 + i * 1.05 + (i % 6 ? 0.14 : 0.3), 2));
  for (const y of [-5, -2, 1]) { shape(p, 3, T.TOWER_M, rect(-6.6, y - 0.32, 6.6, y + 0.32), 0.12); for (let i = 0; i < 13; i++) p.add(5, T.ASH, oval(-6.1 + i * 1.02, y, 0.14, 0.14, 6)); }
  p.add(6, T.INK, rect(-0.12, -6.4, 0.12, 2));
  p.group(); for (let i = 0; i < 9; i++) shape(p, 0, T.TOWER_M, [[-6.6 + i * 1.5, -7.8], [-5.4 + i * 1.5, -7.8], [-6 + i * 1.5, -10.6]], 0.16); shape(p, 0, T.TOWER_M, rect(-7, -8.2, 7, -6.4));
  // Türme der Zähne
  for (const s of [-1, 1]) {
    tower(p, s * 11.4, 3, 7, 15, MAT.dark, { taper: 0.72, lit: true, win: 3, roof: null });
    p.group(); for (const k of [-1, 0, 1]) shape(p, 0, k > 0 ? T.TOWER_D : T.TOWER_M, [[s * 11.4 + k * 1.8 - 0.9, -11.8], [s * 11.4 + k * 1.8 + 0.9, -11.8], [s * 11.4 + k * 2.7, -17.6 + Math.abs(k) * 1.6]], 0.28);
    p.add(2, T.GLOW, oval(s * 11.4, -9.6, 1.6, 1.6)); p.add(3, T.LAVA, oval(s * 11.4, -9.6, 0.9, 1.1)); p.add(4, T.LAVA_H, oval(s * 11.4, -9.6, 0.4, 0.7));
  }
  p.group(); for (const s of [-1, 1]) flag(p, 0, s * 7.8, -8, 5, T.LAVA, s);
  p.group(); for (let i = 0; i < 26; i++) { const x = -15 + p.rng() * 30, y = 4 + p.rng() * 2.4; p.add(0, T.INK, rect(x - 0.12, y - 0.8, x + 0.12, y)); p.add(0, T.INK, oval(x, y - 0.95, 0.19, 0.19, 6)); line(p, 0, T.INK, [[x + 0.24, y], [x + 0.24, y - 2]], 0.07); }
}

function darkFort(p, v) {
  crag(p, -8 + (v % 5), 1, 9, 13, "mordor"); soil(p, 0, 2.4, 15, 3.6, T.MORD_M);
  wall(p, -10.6, 10.6, 2, 4.4, MAT.dark, {});
  const kx = (v % 7) - 3, kh = 8.6 + (v % 5);
  tower(p, kx, -0.6, 6, kh, MAT.dark, { taper: 0.78, lit: true });
  for (const x of [-10.4, 10.4]) { tower(p, x, 2.4, 3.2, 8, MAT.dark, { roof: ROOF.dark, roofH: 4, lit: true }); }
  p.group(); opening(p, 0, 0, 2, 2.6, 3.4, T.INK, true, T.ASH); for (let i = 0; i < 4; i++) p.add(3, T.ASH, rect(-0.9 + i * 0.6, -0.6, -0.8 + i * 0.6, 2)); flag(p, 3, kx, -kh - 1.6, 3.4, T.LAVA);
  p.group(); for (let i = 0; i < 9; i++) shape(p, 0, T.BARK_D, [[-12 + i * 3, 5], [-11.6 + i * 3, 5], [-12.4 + i * 3, 2.8]], 0.12);
}

function dolGuldur(p) {
  cliff(p, [[-17, 4], [-13, -4], [-8, -9], [-2, -11], [6, -10], [12, -5], [17, 4]], 3, DARK_ROCK);
  for (const [x, y, h, w] of [[-8.4, -5, 8, 3.2], [8.6, -5, 9, 3.4], [-4, -8, 11, 3.4], [4.6, -8, 9.6, 3.4]]) tower(p, x, y, w, h, MAT.dark, { roof: p.rng() < 0.6 ? ROOF.dark : null, roofH: 4.4, pointed: true });
  tower(p, 0.4, -8, 5, 15.4, MAT.dark, { taper: 0.7, roof: null, win: 4, pointed: true });
  p.group(); for (const s of [-1, 0, 1]) shape(p, 0, T.TOWER_M, [[0.4 + s * 1.3 - 0.5, -23], [0.4 + s * 1.3 + 0.5, -23], [0.4 + s * 2.1, -27 + Math.abs(s)]], 0.2); p.add(2, T.MIST, oval(0.4, -19, 2.6, 3)); p.add(3, T.GHOST, oval(0.4, -19.4, 0.6, 1));
  ruinWall(p, -12, -2, -2.4, 4.6, MAT.dark, { arches: 3, pointed: true }); ruinWall(p, 1.6, 12.4, -2.2, 4.4, MAT.dark, { arches: 3, pointed: true, fall: true });
  bridge(p, -5, 5, 1.4, 3, 3, MAT.dark, {});
  p.group(); for (let i = 0; i < 9; i++) { const x = -14 + i * 3.4; line(p, 0, T.BARK_D, [[x, 4.4], [x + 1.4, 1.4], [x - 0.4, -1], [x + 0.8, -3.2]], 0.5, 0.12); } // Dornen
  nature(p, "tree_mirkwood_1", -15.4, 5, 6, 9); nature(p, "tree_mirkwood_2", 15.6, 5, 6, 9); nature(p, "dead_tree_1", 9.4, 5.4, 4, 5.6);
}

function carnDum(p) {
  crag(p, -11, 2, 11, 24, "sharp"); crag(p, 12, 2, 11, 22, "sharp"); crag(p, 1, 0, 11, 18, "sharp");
  wall(p, -11, 11, 2, 5.6, MAT.dark, {}); tower(p, 0, -1.6, 6, 13, MAT.dark, { taper: 0.74, roof: null, win: 3, pointed: true });
  p.group(); for (const s of [-1, 0, 1]) shape(p, 0, s > 0 ? T.TOWER_D : T.TOWER_M, [[s * 1.6 - 0.7, -14.4], [s * 1.6 + 0.7, -14.4], [s * 2.4, -19.4 + Math.abs(s) * 1.4]], 0.22);
  for (const x of [-10.6, -5.6, 5.6, 10.6]) tower(p, x, 2.6, 2.8, Math.abs(x) > 8 ? 8 : 9.6, MAT.dark, { roof: ROOF.blue, roofH: 4.4, pointed: true });
  p.group(); opening(p, 0, 0, 2, 2.8, 4, T.INK, true, T.ROCK_M);
  p.group(); p.add(0, T.SNOW, chaikin(blob(0, 4, 17, 1.7, 20, p.rng, 0.1), 1)); for (let i = 0; i < 24; i++) { const x = -10.6 + i * 0.92; if (Math.abs(x) > 1.6) p.add(1, T.SNOW, [[x - 0.2, -3.6], [x + 0.2, -3.6], [x, -2.4 + p.rng() * 0.8]]); }
}

function goblinTown(p) {
  crag(p, -10, 2, 11, 21, "crag"); crag(p, 10, 2, 11, 23, "crag"); cliff(p, [[-14, 4], [-12, -7], [-5, -13], [4, -13.6], [11, -8], [14, 4]], 4);
  p.group(); opening(p, 0, 0, 3.4, 15, 12.6, T.INK, false, T.ROCK_D);
  p.group();
  for (const [x0, y0, x1, y1] of [[-6.6, 0.4, 1, -1.6], [6.8, 1.4, -1.4, 0], [-5.6, -3.6, 4, -4.6], [5.4, -5.6, -1, -7.2]]) { line(p, 0, T.INK, [[x0, y0], [x1, y1]], 0.75); line(p, 1, T.BARK_L, [[x0, y0], [x1, y1]], 0.42); for (let i = 0; i < 7; i++) { const x = lerp(x0, x1, i / 6), y = lerp(y0, y1, i / 6); line(p, 0, T.BARK, [[x, y], [x + 0.2, y + 2.6]], 0.2); } }
  for (const [x, y] of [[-4.6, -4], [3.4, -5], [-5.6, 0], [5.8, 1], [0, -0.8]]) { p.add(2, T.GLOW, oval(x, y - 1.1, 1.3, 1.3)); p.add(3, T.LAVA, [[x - 0.24, y - 0.6], [x, y - 1.9], [x + 0.24, y - 0.6]]); p.add(4, T.LAVA_H, [[x - 0.1, y - 0.6], [x, y - 1.3], [x + 0.1, y - 0.6]]); }
  for (const [x, y, w] of [[-3, 3, 3], [2.6, 3.2, 3.2]]) house(p, x, y, w, 1.4, MAT.darkwood, ROOF.wood, { gable: true, rh: 1.6, win: 0 });
}

// ---------------------------------------------------------------------------------------------- Elben, Zwerge, Menschen
function greyHavens(p) {
  cliff(p, [[-20, 2], [-19, -9], [-15, -13], [-9, -9], [-6, -2], [-7, 3]], -13); cliff(p, [[20, 2], [19, -8], [14, -12], [10, -8], [8, -2], [9, 3]], 14);
  water(p, chaikin([[-9, -5], [8, -5], [20, 1.6], [20, 7.6], [0, 9.4], [-20, 7.6], [-20, 1.6]], 2), 0, 3, 16, 4.6);
  for (const [x, y, h, w] of [[-14, -3, 9, 2.8], [-9.6, -1.6, 12, 3], [10.4, -1.8, 10, 3], [15, -2.6, 8, 2.8]]) tower(p, x, y, w, h, MAT.white, { roof: ROOF.blue, roofH: 5, pointed: true, lit: true });
  for (const [x, y] of [[-16.6, 0], [-12, 1], [12.8, 1], [17.4, 0.2]]) { house(p, x, y, 4.4, 2.8, MAT.white, ROOF.blue, { rh: 2, win: 0, door: false }); p.group(); for (let i = 0; i < 3; i++) opening(p, 0, x - 1.4 + i * 1.4, y, 0.8, 2, T.ROCK_D, true, T.WHITE_D); }
  bridge(p, -19, -6, 1.6, 1.6, 5, MAT.white, {}); bridge(p, 7, 19.6, 1.8, 1.6, 5, MAT.white, {});
  for (const x of [-5.4, 6.4]) tower(p, x, 3.4, 1.8, 6.4, MAT.white, { roof: ROOF.gold, roofH: 2, lit: true, win: 1 });
  // Weißes Schiff mit Schwanenbug
  p.group();
  shape(p, 0, T.WHITE, chaikin([[-4.6, 3], [-3.4, 5.6], [3, 5.6], [5, 3.4], [5.6, 0.8], [6.7, 0.6], [6.3, 0], [5.2, 0], [4.4, 1.6], [3, 3.2], [-2, 3.4]], 1)); p.add(2, T.WHITE_D, [[-3.9, 4.6], [-3.3, 5.5], [2.9, 5.5], [4.4, 4.2]]);
  p.add(2, T.BARK, rect(-0.14, -8, 0.14, 3.4)); shape(p, 2, T.WHITE, chaikin([[0.2, -7.6], [3.8, -4], [3.4, 1.4], [0.2, 2]], 1), 0.18); p.add(4, T.WHITE_D, [[2, -5.6], [3.6, -3.6], [3.3, 1.2], [2, 1.6]]); shape(p, 2, T.WHITE_D, [[-0.2, -6.4], [-3, 1.6], [-0.2, 2]], 0.18);
  boat(p, -13, 6.4, 0.6); boat(p, 14, 6.2, 0.6);
  p.group(); for (let i = 0; i < 7; i++) line(p, 0, T.INK, [[-3 + i * 2.6, -10 - (i % 3)], [-2.5 + i * 2.6, -10.5 - (i % 3)], [-2 + i * 2.6, -10 - (i % 3)]], 0.14); // Möwen
}

function smallHarbor(p, v) {
  const s = v % 2 ? 1 : -1;
  tufts(p, 0, -1, 15, 4); pond(p, 0, 4, 17, 3.8);
  tower(p, -7 * s, -1.4, 3, 8.6 + (v % 4), MAT.white, { roof: ROOF.blue, roofH: 4.4, lit: true, pointed: true });
  for (const x of [-1.8, 2.8, 7.6]) house(p, x * s, -0.6, 4.2, 2.2 + p.rng(), MAT.white, p.rng() < 0.7 ? ROOF.blue : ROOF.thatch, { rh: 2.2, win: 2, door: 0.2 });
  wall(p, -11, 11, 1.4, 1.6, MAT.stone, { cren: false }); bridge(p, s > 0 ? 5 : -13, s > 0 ? 13 : -5, 2.8, 1.4, 4, MAT.stone, {}); boat(p, -5 * s, 4.4, 0.8); boat(p, 5 * s, 6.2, 0.95);
}

function elostirion(p) {
  p.group(); const hill = chaikin([[-19, 3], [-12, -3], [-5, -5.6], [4, -6], [12, -3], [19, 3], [0, 5.6]], 2);
  shape(p, 0, T.HILL_M, hill); p.add(2, T.HILL_D, clip(hill, 7, -7, 3, 6), p.foot); p.add(3, T.HILL_L, chaikin([[-12, -2], [-5, -5], [2, -5.4], [-4, -2.6]], 2), p.foot);
  tower(p, -11, -1.6, 3, 10, MAT.white, { roof: ROOF.blue, roofH: 4.4, pointed: true, lit: true }); tower(p, 11.4, -1.4, 3, 9, MAT.white, { roof: ROOF.blue, roofH: 4.2, pointed: true, lit: true });
  tower(p, 0, -4.6, 4.4, 17, MAT.white, { taper: 0.72, roof: ROOF.blue, roofH: 5.4, pointed: true, lit: true, door: true, win: 4 });
  p.group(); p.add(0, T.GLOW, oval(0, -20.4, 2.4, 2.4)); p.add(1, T.WINDOW, oval(0, -20.4, 0.7, 0.9)); // der Palantír
  path(p, [[-4, 5], [3, 2], [-2, -1.6], [0, -4.6]], 1.2, 0.7); for (const x of [-15, 15.4, 6.8]) nature(p, "tree_leaf_2", x, 2.4, 4, 5.4);
}

function elvenkingHalls(p) {
  cliff(p, [[-18, 2], [-16, -8], [-9, -14], [0, -16], [9, -14.4], [16, -8], [18, 2]], 5);
  for (const [x, y, w] of [[-14, -6, 6], [-7.6, -11.6, 6.4], [1, -13.4, 6.6], [9, -11.6, 6.4], [15, -5.6, 6]]) nature(p, "tree_leaf_1", x, y, w, w * 1.3);
  p.group(); // Tor zwischen Baumsäulen
  opening(p, 0, 0, 1.4, 6.4, 9.4, T.BARK_D, true, T.STONE_L); p.add(2, T.WINDOW, archRing(0, 1.4, 3.2, 6, true)); p.add(3, T.GLOW, archRing(0, 1.4, 5, 8, true));
  p.group(); for (const s of [-1, 1]) for (const x of [4.4, 7.8, 11.2]) { column(p, s * x, 1.4, 1.2, 8.4 - x * 0.35, MAT.stone); for (const k of [-1, 1]) line(p, 1, T.BARK_L, [[s * x, 1.4 - 6 + x * 0.3], [s * x + k * 1.5, -7.4 + x * 0.35]], 0.5, 0.15); }
  water(p, ribbon(chaikin([[-20, 4.6], [-7, 3.6], [6, 4.8], [20, 3.8]], 2, false), 3.8, 3.8), 0, 4.2, 17, 1.4);
  bridge(p, -4, 4, 2.6, 2.6, 1, MAT.stone, { rise: 0.8 }); nature(p, "tree_mirkwood_1", -17, 7, 6, 9); nature(p, "tree_mirkwood_2", 17, 7, 6, 9);
}

function dwarvenGate(p, west) {
  crag(p, -11, 1, 12, 22, "snow"); crag(p, 11, 1, 12, 24, "snow");
  cliff(p, [[-14, 4], [-12, -9], [-6, -16], [2, -17], [9, -14], [13, -7], [14, 4]], 4);
  if (west) {
    p.group(); // Tür von Durin aus Ithildin zwischen zwei Stechpalmen
    p.add(0, T.MIST, oval(0, -4, 6, 7.6)); p.add(1, T.INK, offset(archRing(0, 2.4, 7, 11.4), 0.25)); p.add(2, T.ROCK_D, archRing(0, 2.4, 7, 11.4));
    const arc = (r, y) => Array.from({ length: 13 }, (_, i) => [-Math.cos((i / 12) * Math.PI) * r, y - Math.sin((i / 12) * Math.PI) * r]);
    line(p, 3, T.FOAM, [[-3, 2.2], ...arc(3, -5.6), [3, 2.2]], 0.2); line(p, 3, T.FOAM, [[-2.4, 2.2], ...arc(2.4, -5.6), [2.4, 2.2]], 0.12); p.add(3, T.FOAM, rect(-0.06, -4.2, 0.06, 2.3));
    for (const s of [-1, 1]) { line(p, 3, T.FOAM, [[s * 1.7, 2.2], [s * 1.6, -2], [s * 1.2, -4]], 0.2, 0.1); for (let i = 0; i < 6; i++) line(p, 3, T.FOAM, [[s * 1.6, -1.6 - i * 0.35], [s * (1.6 + Math.cos(i) * 0.6), -2.4 - i * 0.4]], 0.1, 0.05); }
    for (let i = 0; i < 7; i++) p.add(3, T.FOAM, star(-1.5 + i * 0.5, -6.6 - Math.sin((i / 6) * Math.PI) * 0.8, 0.18)); p.add(4, T.FOAM, star(0, -2.6, 0.72, 8)); // sieben Sterne und Stern Feanors
    nature(p, "tree_pine_1", -6.4, 3.4, 4.6, 9.6); nature(p, "tree_pine_2", 6.4, 3.4, 4.6, 9.6);
    pond(p, 0, 6, 15, 2.7); p.group(); for (const x of [-8, 5.6, 9.6]) { line(p, 0, T.INK, [[x, 6.4], [x + 0.7, 4.4], [x - 0.2, 3.2], [x + 0.6, 2.4]], 0.75, 0.3); line(p, 1, T.GHOST_D, [[x, 6.4], [x + 0.7, 4.4], [x - 0.2, 3.2], [x + 0.6, 2.5]], 0.45, 0.12); } // Wächter im Wasser
    return;
  }
  p.group(); // Osttor: Pfeilerhalle mit Treppe
  shape(p, 0, T.STONE, [[-7.4, 2], [-7, -9], [-3, -12.6], [3, -12.6], [7, -9], [7.4, 2]]); p.add(2, T.ROCK_D, [[2, 2], [2, -12.6], [3, -12.6], [7, -9], [7.4, 2]]);
  opening(p, 3, 0, 2, 5.4, 9.6, T.INK, false, T.STONE_L); p.add(5, T.GLOW, archRing(0, 2, 3, 5)); p.add(5, T.HATCH, rect(-6.6, -9.2, 6.6, -9)); for (let i = 0; i < 12; i++) p.add(5, T.INK, stroke(-5 + i * 0.9, -9.6, -4.6 + i * 0.9, -10.3, 0.13));
  for (const s of [-1, 1]) { p.group(); shape(p, 0, T.STONE_L, [[s * 4.4, 2], [s * 4.5, -4], [s * 4, -6.4], [s * 5, -8.2], [s * 6.2, -6.4], [s * 6, -4], [s * 6.4, 2]], 0.2); p.add(2, T.ROCK_D, [[s * 4.7, -4.4], [s * 5.9, -4.4], [s * 5.7, -1.6], [s * 5.3, 0], [s * 4.9, -1.6]]); p.add(3, T.INK, rect(s * 5.1 - 0.5, -5.8, s * 5.1 + 0.5, -5.5)); } // Zwergenwächter
  p.group(); for (let i = 0; i < 6; i++) shape(p, 0, i % 2 ? T.STONE : T.STONE_L, rect(-3.4 - i * 0.7, 2 + i * 0.62, 3.4 + i * 0.7, 2.6 + i * 0.62), 0.12);
}

function star(x, y, r, n = 5) {
  return Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * TAU - Math.PI / 2, q = i % 2 ? r * 0.42 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
}

function dale(p) { // steht direkt im Gelände: kein Hügel, kein geschlossener Mauerring
  tower(p, 0, -6, 3, 9.4, MAT.sand, { roof: ROOF.red, roofH: 4.4, lit: true, flag: T.GOLD });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5 + r; i++) { const x = (i - (4 + r) / 2) * 3.9 + (p.rng() - 0.5) * 0.8; if (r === 0 && Math.abs(x) < 1.6) continue; house(p, x, -5 + r * 2.6, 3.4, 2.4 + p.rng() * 0.6, p.rng() < 0.6 ? MAT.sand : MAT.white, p.rng() < 0.7 ? ROOF.red : ROOF.blue, { rh: 2, win: 2, gable: p.rng() < 0.45, chimney: p.rng() < 0.25 ? "smoke" : false, door: p.rng() - 0.5 }); }
  for (const s of [-1, 1]) { // Stadtmauer nur nach vorn, in geraden Stücken
    p.group(); shape(p, 0, MAT.sand.l, [[s * 2, 2], [s * 11.5, 0.4], [s * 11.5, 3.4], [s * 2, 5]]); p.add(2, MAT.sand.d, [[s * 2, 4.3], [s * 11.5, 2.7], [s * 11.5, 3.4], [s * 2, 5]]);
    for (let i = 0; i < 7; i++) { const x = s * (3 + i * 1.3), y = 2 - (Math.abs(x) - 2) * 0.168; shape(p, 3, MAT.sand.l, rect(x - 0.35, y - 0.6, x + 0.35, y + 0.1), 0.12); }
    tower(p, s * 12, 3.6, 2.3, 5, MAT.sand, { roof: ROOF.red, roofH: 2.4 });
  }
  tufts(p, 0, 5.4, 15, 9);
  for (const s of [-1, 1]) tower(p, s * 2.2, 5.2, 2.2, 5, MAT.sand, { roof: ROOF.red, roofH: 2.6 }); p.group(); opening(p, 0, 0, 5, 2, 2.7, T.BARK_D, false, T.SAND_D);
  p.group(); for (let i = 0; i < 9; i++) { const x = -8 + i * 2; line(p, 0, T.INK, [[x, -0.4], [x, 0.1]], 0.05); p.add(1, [T.ROOF_R, T.GOLD, T.ROOF_B][i % 3], [[x - 0.3, -0.4], [x + 0.3, -0.4], [x, 0.3]]); }
}

/** Pfahlstadt im Langen See: kein eigenes Wasser, die Pfähle stehen im See der Karte, ein Steg führt ans Westufer. */
function laketown(p) {
  const stilts = (x0, x1, y) => {
    p.group();
    for (let x = x0; x <= x1; x += 1.6) {
      p.add(0, T.INK, rect(x - 0.17, y, x + 0.17, y + 1.7)); p.add(1, T.BARK_D, rect(x - 0.08, y, x + 0.08, y + 1.6));
      line(p, 1, T.FOAM, [[x - 0.6, y + 1.8], [x + 0.7, y + 1.75]], 0.14, 0.05);
    }
    shape(p, 2, T.BARK_L, rect(x0 - 0.5, y - 0.35, x1 + 0.5, y + 0.25), 0.18);
    for (let x = x0; x <= x1; x += 0.8) p.add(4, T.HATCH, rect(x, y - 0.35, x + 0.07, y + 0.25));
  };
  stilts(-5, 6, -4.4);
  for (const [i, x] of [-3.8, 0.4, 4.6].entries()) house(p, x, -4.8, 3.6, i === 1 ? 4 : 2.6, MAT.wood, i % 2 ? ROOF.wood : ROOF.thatch, { rh: 2.6, win: 2, gable: i % 2 === 0, chimney: i === 2 ? "smoke" : false, beams: true });
  stilts(-8, 8, 0.6);
  for (const [i, x] of [-6.6, -2.4, 2.4, 6.4].entries()) house(p, x, 0.2, 3.6, 2.3 + p.rng() * 0.8, i % 2 ? MAT.wood : MAT.darkwood, i % 3 ? ROOF.wood : ROOF.thatch, { rh: 2.4, win: 2, gable: i % 2 === 1, beams: true });
  p.group(); line(p, 0, T.INK, [[-8, 0.6], [-17, -0.4]], 0.9); line(p, 1, T.BARK_L, [[-8, 0.6], [-17, -0.4]], 0.55);
  for (let x = -16; x < -8; x += 1.8) p.add(0, T.INK, rect(x - 0.12, 0, x + 0.12, 1.5));
  boat(p, -2.4, 5, 0.5); boat(p, 5, 4.4, 0.45);
}

function carrock(p) {
  water(p, chaikin([[-19, -3], [-6, -6], [8, -5.4], [19, -2], [18, 5], [5, 7.6], [-9, 7.4], [-19, 4]], 2), 0, 1, 15, 5);
  cliff(p, [[-9, 4], [-9.6, -2], [-7, -8], [-6.4, -14], [-2, -17.4], [4, -17], [6.6, -12], [8, -5], [9.6, 0], [8.4, 4.4], [0, 6]], 1.4);
  p.group(); for (let i = 0; i < 20; i++) { const f = i / 19, x = -6.4 + f * 9 + Math.sin(f * 6) * 1.2, y = 3.4 - f * 20; shape(p, 0, i % 2 ? T.STONE : T.STONE_L, rect(x, y, x + 1.7 - f * 0.6, y + 0.55), 0.1); }
  p.group(); p.add(0, T.GRASS, chaikin(blob(0.8, -17.2, 4.6, 0.8, 14, p.rng, 0.12), 1)); nature(p, "bush_1", 3, -16.6, 2.6, 2.2); p.group(); for (let i = 0; i < 16; i++) p.add(0, T.FOAM, blob(-10 + p.rng() * 20, 4.6 + p.rng() * 1.8, 0.8, 0.25, 8, p.rng, 0.15)); nature(p, "rock_1", -13.6, 4, 3, 2.4); nature(p, "rock_2", 13.4, 4.4, 3.4, 2.6);
}

function beornsHouse(p) {
  tufts(p, 0, 1.6, 19, 6.4);
  for (const [x, y] of [[-15.6, -2], [-9.4, -4], [10, -4], [15.8, -2]]) nature(p, "tree_ancient_2", x, y, 6.4, 9.4);
  house(p, 0, 0, 15, 4, MAT.darkwood, ROOF.thatch, { rh: 5, win: 5, beams: true, chimney: "smoke" });
  p.group(); for (const s of [-1, 1]) { line(p, 0, T.INK, [[s * 5.8, -8.8], [s * 7.2, -11]], 0.8, 0.4); line(p, 1, T.BARK_L, [[s * 5.8, -8.8], [s * 7.1, -10.9]], 0.5, 0.2); }
  for (const x of [-13.4, -10.8, 11, 13.6]) { p.group(); shape(p, 0, T.THATCH, domeRing(x, 2.6, 1.15, 2, 10), 0.18); for (const y of [0.9, 1.5, 2.1]) p.add(2, T.THATCH_D, rect(x - 0.95, y + 0.1, x + 0.95, y + 0.22)); p.add(3, T.INK, oval(x, 2.1, 0.28, 0.24, 8)); for (let i = 0; i < 4; i++) p.add(4, T.INK, oval(x + (p.rng() - 0.5) * 3.4, -0.2 - p.rng() * 1.6, 0.11, 0.09, 5)); } // Bienenkörbe
  fence(p, -17, -2.6, 5.4, 1.3); fence(p, 2.6, 17, 5.4, 1.3); path(p, [[0, 0.2], [0.5, 3], [0, 8]], 1.4, 2); p.group(); for (let i = 0; i < 34; i++) p.add(0, [T.ROOF_R, T.WHITE, T.GOLD, T.ROOF_B][i % 4], oval((p.rng() - 0.5) * 32, 3.2 + p.rng() * 1.6, 0.2, 0.17, 5));
}

function stoneTrolls(p) {
  tufts(p, 0, 1.6, 17, 5.6); for (const [x, y] of [[-14, -1.6], [-8.6, -3.6], [9, -3.6], [14.4, -1.6]]) nature(p, "tree_leaf_1", x, y, 6.6, 9.6);
  for (const [x, y, s, d] of [[-6.4, 1, 1.05, 1], [6.6, 1.2, 1.1, -1], [0, -0.6, 1.2, 1]]) {
    const q = (dx, dy) => [x + dx * s * d, y + dy * s];
    p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y + 0.2, 3.6 * s, 0.8));
    shape(p, 0, T.STONE, chaikin([q(-2.4, 0), q(-2.7, -3), q(-3, -6), q(-1.9, -8), q(1.7, -8.2), q(2.6, -6), q(2.4, -3), q(2.6, 0), q(0.8, 0), q(0.3, -2), q(-0.4, -2), q(-0.7, 0)], 1));
    p.add(2, T.ROCK_D, chaikin([q(0.8, -8), q(1.7, -8.2), q(2.6, -6), q(2.4, -3), q(2.6, 0), q(0.8, 0), q(1, -4)].map((a) => a), 1));
    shape(p, 0, T.STONE, chaikin([q(2, -7), q(4.4, -5.2), q(5.2, -3.4), q(4, -3), q(3.2, -4.6), q(1.6, -5.4)], 1)); shape(p, 0, T.STONE, chaikin([q(-1.5, -8), q(-1.6, -10.4), q(-0.4, -11.3), q(1.2, -10.8), q(1.7, -9.6), q(1.3, -8)], 1));
    p.add(3, T.INK, oval(...q(0.2, -9.8), 0.2, 0.18, 6)); p.add(3, T.INK, oval(...q(1, -9.8), 0.2, 0.18, 6)); line(p, 3, T.INK, [q(0, -8.8), q(0.7, -9), q(1.3, -8.7)], 0.16); shape(p, 3, T.STONE_L, chaikin([q(0.4, -9.6), q(1, -9.4), q(0.8, -9)], 1), 0.1);
    for (let i = 0; i < 4; i++) p.add(4, T.MOSS, blob(...q(-1.8 + p.rng() * 3.2, -1 - p.rng() * 6.6), 0.7, 0.42, 8, p.rng, 0.25)); for (let i = 0; i < 5; i++) { const c = q(-1.8 + p.rng() * 3.2, -1.4 - p.rng() * 5.4); line(p, 4, T.HATCH, [c, [c[0] + 0.3, c[1] + 0.7], [c[0], c[1] + 1.3]], 0.13, 0.05); }
  }
  p.group(); for (let i = 0; i < 7; i++) shape(p, 0, i % 2 ? T.STONE : T.ROCK_M, oval(Math.cos((i / 7) * TAU) * 1.7, 4.2 + Math.sin((i / 7) * TAU) * 0.7, 0.45, 0.34, 8), 0.12); line(p, 2, T.BARK_D, [[-1, 4.5], [1, 4]], 0.36); line(p, 2, T.BARK_D, [[-0.9, 3.9], [1, 4.6]], 0.36);
}

function umbar(p) {
  pond(p, 0, 4, 23, 5.8); soil(p, 0, -0.6, 20, 4.8, T.SAND);
  tower(p, 0, -4, 6.6, 9.4, MAT.sand, { roof: ROOF.gold, dome: true, roofH: 5, lit: true });
  for (const [x, h] of [[-7.4, 11], [7.6, 10.4], [-13, 8], [13.2, 8.2]]) tower(p, x, -2.4, 2.4, h, MAT.sand, { roof: Math.abs(x) > 10 ? ROOF.red : ROOF.gold, dome: true, roofH: 2.6, lit: true });
  for (let i = 0; i < 8; i++) { const x = -13.4 + i * 3.8; p.group(); shape(p, 0, T.SAND, rect(x - 1.6, -3.4 + (i % 2), x + 1.6, 0.2 + (i % 2))); p.add(2, T.SAND_D, rect(x + 0.5, -3.4 + (i % 2), x + 1.6, 0.2 + (i % 2))); opening(p, 3, x - 0.6, 0.2 + (i % 2), 0.8, 1.7, T.INK, true); p.add(3, T.WINDOW, rect(x + 0.4, -2.2 + (i % 2), x + 1, -1.5 + (i % 2))); }
  wall(p, -17, 17, 2.4, 2.8, MAT.sand, {}); for (const x of [-16.6, -5.6, 5.6, 16.6]) tower(p, x, 3, 2.8, 5.6, MAT.sand, {}); p.group(); opening(p, 0, 0, 2.4, 2.6, 3, T.WATER, true, T.SAND_D);
  nature(p, "tree_jungle_1", -19, 2.4, 4.6, 6.4); nature(p, "tree_jungle_2", 19, 2.6, 4.6, 6.4); boat(p, -10, 6.4, 1.05, T.TOWER_D); boat(p, 1, 7.4, 1.2, T.TOWER_D); boat(p, 11.6, 6.2, 1, T.TOWER_D); // schwarze Segel der Korsaren
}

function cairAndros(p) {
  water(p, chaikin([[-9, -12], [9, -12], [15, -4], [16, 5], [5, 8.4], [-6, 8.4], [-16, 5], [-15, -4]], 2), 0, -1, 13, 8);
  cliff(p, [[-11, 1], [-7, -5], [0, -7], [7, -5], [11, 1], [6, 4.4], [0, 6.4], [-6, 4.4]], 3); for (const x of [-8, 8.2]) nature(p, "tree_leaf_1", x, 0.4, 4, 5.4);
  wall(p, -7.4, 7.4, 0.6, 4, MAT.white, {}); tower(p, 0, -3, 4, 8.6, MAT.white, { lit: true, flag: T.INK }); for (const x of [-7.2, 7.2]) tower(p, x, 1.2, 2.6, 6.6, MAT.white, {}); p.group(); opening(p, 0, 0, 0.6, 1.8, 2.6, T.BARK_D, false, T.WHITE_D);
  p.group(); for (let i = 0; i < 9; i++) p.add(0, T.FOAM, blob(-7 + i * 1.8, 6.2 - Math.abs(i - 4) * 0.5, 0.9, 0.25, 8, p.rng, 0.15)); boat(p, 11.4, 6, 0.5);
}

// ---------------------------------------------------------------------------------------------- Tabelle
/**
 * Sprite -> Zeichnung. scale: Daten-Pixel je Einheit, up/down: Höhe über und Tiefe unter der
 * Grundlinie in Einheiten (für den Abstand der Beschriftung in overlay_fx.js).
 * `v` in draw(p, v, props) ist ein fester Zufallswert je Ort, damit gleiche Typen verschieden aussehen.
 */
const PLACES = {
  landmark_minas_tirith: { draw: minasTirith, scale: 0.85, up: 38, down: 9 },
  landmark_osgiliath: { draw: osgiliath, scale: 0.58, up: 14, down: 7 },
  landmark_minas_morgul: { draw: minasMorgul, scale: 0.8, up: 25, down: 8 },
  landmark_cirith_ungol: { draw: cirithUngol, scale: 0.62, up: 26, down: 4 },
  landmark_argonath: { draw: argonath, scale: 0.8, up: 29, down: 7 },
  landmark_dol_amroth: { draw: dolAmroth, scale: 0.85, up: 32, down: 10 },
  landmark_pelargir: { draw: pelargir, scale: 0.85, up: 21, down: 10 },
  landmark_edoras: { draw: edoras, scale: 0.95, up: 21, down: 9 },
  landmark_helms_deep: { draw: helmsDeep, scale: 0.95, up: 30, down: 8 },
  landmark_isengard: { draw: isengard, scale: 0.9, up: 27, down: 9 },
  landmark_hobbiton: { draw: hobbiton, scale: 1.1, up: 18, down: 9 },
  landmark_bree: { draw: bree, scale: 0.95, up: 14, down: 9 },
  landmark_rivendell: { draw: rivendell, scale: 1.05, up: 26, down: 9 },
  landmark_lothlorien: { draw: lothlorien, scale: 1.1, up: 27, down: 9 },
  landmark_weathertop: { draw: weathertop, scale: 0.85, up: 23, down: 6 },
  landmark_annuminas: { draw: (p) => ruinedCity(p, { dome: true, lake: true }), scale: 0.75, up: 13, down: 9 },
  landmark_fornost: { draw: (p) => ruinedCity(p, { keep: true }), scale: 0.75, up: 15, down: 7 },
  landmark_tharbad: { draw: (p) => ruinedCity(p, { river: true, walls: false }), scale: 0.75, up: 10, down: 9 },
  landmark_ost_edhil: { draw: (p) => ruinedCity(p, { elven: true }), scale: 0.75, up: 11, down: 7 },
  landmark_ghost_pass: { draw: ghostGate, scale: 0.6, up: 22, down: 6 },
  landmark_black_gate: { draw: blackGate, scale: 0.8, up: 21, down: 7 },
  landmark_dol_guldur: { draw: dolGuldur, scale: 0.85, up: 27, down: 6 },
  landmark_carn_dum: { draw: carnDum, scale: 0.85, up: 24, down: 6 },
  landmark_grey_havens: { draw: greyHavens, scale: 0.85, up: 19, down: 9 },
  landmark_elostirion: { draw: elostirion, scale: 0.75, up: 28, down: 6 },
  landmark_elvenking_halls: { draw: elvenkingHalls, scale: 0.8, up: 22, down: 7 },
  landmark_dwarven_gate: { draw: (p, v, props) => dwarvenGate(p, /west/i.test(props.name_en || "")), scale: 0.72, up: 24, down: 8 },
  landmark_goblin_town: { draw: goblinTown, scale: 0.62, up: 23, down: 4 },
  landmark_dale: { draw: dale, scale: 0.42, up: 21, down: 6 },
  landmark_laketown: { draw: laketown, scale: 0.6, up: 13, down: 6, half: 9 },
  landmark_carrock: { draw: carrock, scale: 0.55, up: 19, down: 8 },
  landmark_beorns_house: { draw: beornsHouse, scale: 0.55, up: 13, down: 8 },
  landmark_stone_trolls: { draw: stoneTrolls, scale: 0.55, up: 14, down: 7 },
  landmark_umbar: { draw: umbar, scale: 0.9, up: 20, down: 10 },
  landmark_atlas_town: { draw: (p, v, props) => (props.name_en === "Aldburg" ? rohanTown(p) : smallTown(p, v)), scale: 0.62, up: 14, down: 6 },
  landmark_atlas_harbor: { draw: smallHarbor, scale: 0.68, up: 17, down: 8 },
  landmark_atlas_ruin: { draw: (p, v, props) => ({ Dunharrow: dunharrow, Erech: erech, "Amon Hen": amonHen }[props.name_en] || smallRuin)(p, v), scale: 0.62, up: 13, down: 6 },
  landmark_atlas_fort: { draw: (p, v, props) => (props.name_en === "Cair Andros" ? cairAndros(p) : darkFort(p, v)), scale: 0.55, up: 15, down: 6 },
  closeup_entmoot: { draw: entmoot, scale: 0.8, up: 22, down: 8 },
  closeup_dead_marshes: { draw: deadMarshes, scale: 0.85, up: 10, down: 9 },
  icon_village_dot: { draw: namedVillage, scale: 0.58, up: 10, down: 8 },
  icon_ford_mark: { draw: (p, v, props) => (/bridge/i.test(props.name_en) ? stoneBridge(p, 0, 22, 4, 3) : ford(p)), scale: 0.6, up: 8, down: 6 },
  icon_ruin: { draw: eorlsMound, scale: 0.6, up: 15, down: 5 },
  icon_harbor_ship: { draw: harlond, scale: 0.55, up: 9, down: 9 },
  icon_beacon_peak: { draw: ravenhill, scale: 0.36, up: 17, down: 4 }, // nur Rabenberg, die Leuchtfeuer zeichnet hires_art.js
  closeup_henneth_annun: { draw: hennethAnnun, scale: 0.55, up: 18, down: 8 },
};

/** Die Übersichts-Symbole sitzen 8 Daten-Pixel über dem Ort, damit ihr Fuß auf ihm steht. */
const GROUND_DY = 8;
const groundDy = (sprite) => (sprite.startsWith("icon_") ? 0 : GROUND_DY);

export const isPlaceSprite = (sprite) => Object.hasOwn(PLACES, sprite);

/** Gehört ein Symbol zu den benannten Orten? Leuchtfeuer-Gipfel haben eine eigene Zeichnung. */
export const isPlace = (props) => isPlaceSprite(props.sprite) && (props.sprite !== "icon_beacon_peak" || props.name_en === "Ravenhill");

/** Platzbedarf der Zeichnungen je Ort in Daten-Pixeln, damit die Beschriftung daneben steht. */
export function placeExtents(places) {
  const out = {};
  for (const { props } of places) {
    const { scale, up, down } = PLACES[props.sprite];
    out[props.name_de] = { up: up * scale, down: down * scale };
  }
  return out;
}

/** Zeichnet einen Ort in lokalen Koordinaten: Liste aus { sk, tone, polys }. */
export function drawPlace(props, x, y) {
  let seed = hashXY(x, y, 0x2f6e2b1);
  if (props.sprite.startsWith("icon_")) seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) >>> 0; // sonst gleichen sich Nachbardörfer
  const pen = new Pen(seed);
  PLACES[props.sprite].draw(pen, seed % 97, props);
  return [...pen.items.values()];
}

/** Zeichnet einen Ort in Daten-Pixeln nach out.raw(). Orte liegen über Bergen und Wäldern. */
export function buildPlace({ x, y, props, rank }, out) {
  const { scale } = PLACES[props.sprite];
  const gy = y + groundDy(props.sprite);
  for (const { sk, tone, polys, fx: f } of drawPlace(props, x, y)) {
    out.raw(60000 * 1024 + rank * 8192 + sk, tone, polys.map((ring) => ring.map(([lx, ly]) => [x + lx * scale, gy + ly * scale])), placeFx(f, gy, scale));
  }
}

/** Unsichtbare Klickflächen der Orte als GeoJSON-Features. places: [{ x, y, props }]. */
export function placeHits(places) {
  return places.map(({ x, y, props }) => {
    const { scale, up, down } = PLACES[props.sprite];
    const gy = y + groundDy(props.sprite), hw = 18 * scale;
    const { name_de, name_en, cat, sprite, tier } = props;
    const ring = [[x - hw, gy - up * scale], [x + hw, gy - up * scale], [x + hw, gy + down * scale], [x - hw, gy + down * scale], [x - hw, gy - up * scale]];
    return { type: "Feature", properties: { name_de, name_en, cat, sprite, tier }, geometry: { type: "Polygon", coordinates: [ring.map(([a, b]) => dataToLngLat(a, b))] } };
  });
}
