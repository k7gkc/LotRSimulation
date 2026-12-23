/** Benannte Orte, Bereich Eriador. Aufbau und Koordinaten: siehe hires_places.js. */

import { TONE as T, blob, chaikin, fx, ribbon, stroke } from "../../hires_art.js";
import {
  TAU, rect, oval, shape, line, MAT, ROOF, archRing, opening, tower, wall, house, smoke, tufts,
  water, pond, waterfall, cliff, clip, crag, nature, column, ruinWall, rubble, path, fence, boat, bridge,
  hobbitHole,
} from "../../hires_kit.js";
import { ruinedCity } from "../../hires_commons.js";
import { shipHouse } from "../../hires_elves.js";
import { stoneBridge } from "../../hires_small.js";

/** Unregelmäßiger organischer Moosfleck (vermeidet gleichmäßige Sechsecke/Ovale). */
function mossPatch(p, l, cx, cy, rx, ry, tone = T.MOSS) {
  const n = 8 + Math.floor(p.rng() * 4), pts = [], rot = p.rng() * TAU;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU + (p.rng() - 0.5) * 0.28;
    const f = 0.56 + p.rng() * 0.72 + (i % 3 === 0 ? 0.16 : -0.08);
    pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]);
  }
  p.add(l, tone, chaikin(pts, 1));
  if (p.rng() < 0.7) {
    const sa = p.rng() * TAU;
    const sx = cx + Math.cos(sa) * rx * 0.95, sy = cy + Math.sin(sa) * ry * 0.85;
    const sat = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * TAU, f = 0.6 + p.rng() * 0.65;
      return [sx + Math.cos(a) * rx * 0.36 * f, sy + Math.sin(a) * ry * 0.36 * f];
    });
    p.add(l, tone, chaikin(sat, 1));
  }
}

/** Schlankes graues Elbenschiff mit Schwanenhals-Bug (für Elbenhäfen). */
function harbourGreyShip(p, x, y, k = 1, s = 1, sail = true) {
  if (p.shore && !p.shore.boats) return; // liegt sonst an Land, Schiffe dort zeichnet hires_ships.js
  const m = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
  p.group();
  line(p, 0, T.FOAM, m([[-7.4, 0.7], [0, 1.0], [7.2, 0.5]]), 0.28 * k, 0.08 * k);
  // Schlanker, tief liegender grauer Rumpf mit vorwärts blickendem Schwanenhals am Bug
  const hull = chaikin([
    [-7.6, -1.6], [-6.8, -0.3], [-4.8, 0.65], [3.6, 0.65], [6.2, -0.35],
    [7.6, -2.1], [8.1, -3.5], [7.9, -4.6], [8.4, -5.0], [8.5, -5.5], [7.8, -5.8],
    [7.2, -5.4], [7.1, -4.5], [7.2, -3.3], [6.3, -1.7], [4.6, -0.9], [-5.2, -0.8], [-6.8, -1.9],
  ], 1);
  shape(p, 0, T.STONE_L, m(hull), 0.16 * k);
  p.add(2, T.GOLD_D, m([[8.4, -5.45], [9.0, -5.2], [8.4, -4.98]]));
  p.add(2, T.STONE, m([[-6.4, 0.0], [3.6, 0.6], [6.0, -0.35], [4.5, -0.05], [-5.4, -0.15]]));
  line(p, 2, T.WHITE_D, m([[-6.6, -0.8], [4.8, -0.85], [6.4, -1.8]]), 0.16 * k, 0.1 * k);
  // Mast & fein geschwungenes graues Segel
  shape(p, 1, T.BARK_D, m([[-0.18, -9.8], [0.18, -9.8], [0.18, -0.75], [-0.18, -0.75]]), 0.08 * k);
  line(p, 1, T.INK, m([[0, -9.5], [-6.4, -1.4]]), 0.09 * k, 0.05 * k);
  line(p, 1, T.INK, m([[0, -9.5], [5.8, -1.8]]), 0.09 * k, 0.05 * k);
  if (sail) {
    shape(p, 2, T.WHITE_D, m(chaikin([[0.15, -9.2], [4.4, -6.2], [3.8, -1.8], [0.15, -1.7], [1.1, -5.2]], 1)), 0.12 * k);
    p.add(3, T.STONE_L, m([[2.1, -7.2], [4.2, -6.0], [3.7, -2.0], [1.8, -2.0]]));
  } else {
    // Gerefftes graues Segel an der Rah
    line(p, 2, T.BARK_D, m([[-2.8, -7.2], [3.0, -7.0]]), 0.2 * k, 0.14 * k);
    shape(p, 3, T.STONE_L, m(chaikin([[-2.6, -7.1], [-1.1, -5.9], [1.2, -5.9], [2.7, -6.9], [0.1, -6.7]], 1)), 0.1 * k);
  }
}

/** Niedrige, offene Elbenhalle mit Bögen und flachem grauem Schieferdach (ohne Märchenspitzen). */
function elvenPortHall(p, x, y, w, h, arches, roofTone = T.STONE, roofDark = T.ROCK_D) {
  p.group();
  shape(p, 0, T.WHITE, rect(x - w / 2, y - h, x + w / 2, y), 0.15);
  p.add(2, T.WHITE_D, rect(x + w * 0.25, y - h, x + w / 2, y));
  for (let i = 0; i < arches; i++) {
    const ax = x - w / 2 + ((i + 0.5) * w) / arches;
    opening(p, 2, ax, y - 0.1, (w / arches) * 0.56, h * 0.72, i === Math.floor(arches / 2) ? T.TOWER_D : T.ROCK_D, true, T.WHITE_D);
  }
  const e = w / 2 + 0.75, rh = Math.min(2.1, h * 0.62);
  shape(p, 3, roofTone, [[x - e, y - h + 0.18], [x - w * 0.42, y - h - rh], [x + w * 0.42, y - h - rh], [x + e, y - h + 0.18]], 0.15);
  p.add(5, roofDark, [[x + w * 0.08, y - h - rh], [x + w * 0.42, y - h - rh], [x + e, y - h + 0.18], [x + w * 0.12, y - h + 0.16]]);
  line(p, 5, T.STONE_L, [[x - w * 0.42, y - h - rh], [x + w * 0.42, y - h - rh]], 0.12, 0.12);
}

/** Heller Steinkai mit gewölbten Uferbögen. */
function stoneQuay(p, x0, x1, y, h, arches) {
  p.group();
  shape(p, 0, T.WHITE_D, rect(x0, y - h, x1, y + 0.3), 0.15);
  p.add(2, T.STONE_L, rect(x0, y - h, x1, y - h + 0.55));
  const w = x1 - x0;
  for (let i = 0; i < arches; i++) {
    const ax = x0 + ((i + 0.5) * w) / arches;
    opening(p, 2, ax, y + 0.25, (w / arches) * 0.52, h * 0.72, T.TOWER_D, false, T.STONE);
  }
  for (const bx of [x0 + 0.7, x1 - 0.7]) {
    shape(p, 3, T.STONE, rect(bx - 0.22, y - h - 0.55, bx + 0.22, y - h + 0.08), 0.08);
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
  // Schild mit steigendem Pony (gut erkennbar, direkt in Bree eingebaut)
  shape(p, 4, T.BARK_D, rect(3.9, -4.95, 7.15, -4.65), 0.1);
  p.add(5, T.INK, rect(5.0, -4.7, 5.1, -4.2)); p.add(5, T.INK, rect(6.72, -4.7, 6.82, -4.2));
  shape(p, 4, T.GOLD_D, rect(4.75, -4.28, 7.08, -1.8), 0.14);
  p.add(5, T.BARK_D, rect(4.92, -4.1, 6.9, -1.98));
  p.add(6, T.WHITE, chaikin([[5.25, -2.25], [5.4, -3.05], [5.82, -3.38], [6.02, -3.95], [6.46, -3.65], [6.22, -3.26], [6.62, -2.92], [6.12, -2.85], [5.92, -2.42], [5.75, -2.14], [5.62, -2.68]], 1));
  // Fässer & warme Laterne am Gasthofstor
  shape(p, 4, T.BARK_L, oval(-2.4, 0.9, 0.45, 0.58, 8), 0.1);
  shape(p, 4, T.BARK, oval(-3.3, 1.0, 0.42, 0.52, 8), 0.1);
  p.add(4, T.GLOW, oval(2.2, -2.1, 0.72, 0.72, 8));
  p.add(5, T.WINDOW, rect(2.0, -2.35, 2.4, -1.85));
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
  // Letztes Heimeliges Haus: langes, offenes Talhaus mit Terrassen, Galerien & flachen Schiefer-/Kupferdächern (keine Burg!)
  const openHall = (x, y, w, h, n, roofTone, roofDark, o = {}) => {
    p.group();
    shape(p, 0, T.WHITE, rect(x - w / 2, y - h, x + w / 2, y), 0.14);
    p.add(2, T.WHITE_D, rect(x + w * 0.28, y - h, x + w / 2, y));
    // Offene Säulengalerie / weite Veranda-Bögen mit warmem Herdschimmer
    for (let i = 0; i < n; i++) {
      const ax = x - w / 2 + ((i + 0.5) * w) / n;
      opening(p, 2, ax, y - 0.12, (w / n) * 0.64, h * 0.78, i % 2 === 0 ? T.WINDOW : T.BARK_D, true, T.WHITE_D);
      if (i % 2 === 0) p.add(3, T.GLOW, oval(ax, y - h * 0.36, 0.55, 0.55, 7));
    }
    // Weit auskragendes, ruhiges Satteldach statt steiler Burgtürme
    const e = w / 2 + 1.0, rh = o.rh ?? 1.9;
    shape(p, 3, roofTone, chaikin([[x - e, y - h + 0.22], [x - w * 0.38, y - h - rh * 0.76], [x, y - h - rh], [x + w * 0.38, y - h - rh * 0.76], [x + e, y - h + 0.22]], 1), 0.14);
    p.add(5, roofDark, [[x, y - h - rh], [x + w * 0.38, y - h - rh * 0.76], [x + e, y - h + 0.22], [x + 0.3, y - h + 0.16]]);
    line(p, 5, T.GOLD_D, [[x - e * 0.96, y - h + 0.2], [x, y - h - rh + 0.12], [x + e * 0.96, y - h + 0.2]], 0.12, 0.12);
    if (o.balcony) {
      shape(p, 4, T.WHITE_D, rect(x - w * 0.54, y - 0.15, x + w * 0.54, y + 0.55), 0.1);
      for (let i = 0; i < Math.floor(w / 1.4); i++) {
        const bx = x - w * 0.48 + i * 1.4;
        line(p, 5, T.WHITE, [[bx, y - 0.15], [bx, y + 0.5]], 0.1, 0.1);
      }
    }
  };
  // Obere ruhige Wohngalerie an den Hang gelehnt (lang und horizontal, keine Zinnen/Türme)
  p.group();
  shape(p, 0, T.STONE_L, rect(-11.4, -7.4, 11.4, -6.1), 0.12); // lange obere Felsterrasse
  openHall(-6.8, -7.2, 8.2, 2.5, 6, T.STONE, T.ROCK_D, { rh: 1.45 });
  openHall(6.8, -7.2, 8.2, 2.5, 6, T.STONE, T.ROCK_D, { rh: 1.45 });
  openHall(0.0, -7.6, 10.6, 3.6, 7, T.ROOF_RD, T.BARK_D, { rh: 2.3, balcony: true });
  // Mittlere Terrasse & offene Seitenhallen ins Tal gestuft
  p.group();
  shape(p, 0, T.WHITE_D, rect(-12.6, -2.5, 12.6, -1.3), 0.12);
  openHall(-6.2, -2.4, 7.6, 2.8, 5, T.STONE, T.ROCK_D, { rh: 1.65 });
  openHall(6.2, -2.4, 7.6, 2.8, 5, T.STONE, T.ROCK_D, { rh: 1.65 });
  openHall(0.0, -1.8, 8.4, 3.1, 5, T.GOLD_D, T.THATCH_D, { rh: 1.9, balcony: true });
  // Untere Terrasse mit Ratsrund exakt an (0, -0.4) — Klickfläche eriador-ratsrund-bruchtal (3649, 1063)
  p.group();
  shape(p, 0, T.WHITE_D, chaikin([[-6.4, -1.4], [6.4, -1.4], [5, 0.8], [-5, 0.8]], 1));
  p.add(2, T.WHITE, oval(0, -0.4, 3.6, 0.7));
  for (let i = 0; i < 9; i++) p.add(3, T.BARK, oval(-Math.cos((i / 8) * Math.PI) * 3, -0.6 + Math.sin((i / 8) * Math.PI) * 0.7, 0.2, 0.2, 6));
  // Westlaternen-Bogen exakt an (-7.2, -1.6) — Klickfläche eriador-elbenlaternen-bruchtal (3641, 1062)
  line(p, 2, T.WHITE, [[-8.6, 0.6], [-8.2, -2.5], [-7.2, -3.5], [-6.2, -2.5], [-5.8, 0.6]], 0.34, 0.26);
  line(p, 3, T.GOLD, [[-8.2, -2.5], [-7.2, -3.5], [-6.2, -2.5]], 0.12, 0.12);
  for (const [lx, ly] of [[-7.2, -1.6], [7.2, -1.6], [-2.8, 0.9], [2.8, 0.9]]) { p.add(3, T.GLOW, oval(lx, ly, 0.75, 0.75, 8)); p.add(4, T.WINDOW, oval(lx, ly, 0.28, 0.34, 8)); }
  // Goldene & kupferfarbene Herbstkronen in den Schluchten von Imladris
  p.group();
  for (const [tx, ty, rx, ry, body, hi] of [
    [-14.5, -1.8, 3.4, 2.3, T.GOLD_D, T.GOLD],
    [14.2, -1.4, 3.2, 2.2, T.ROOF_R, T.MALL_L],
    [-10.6, 0.8, 2.6, 1.8, T.ROOF_RD, T.GOLD],
    [10.8, 1.0, 2.8, 1.9, T.GOLD_D, T.MALL_L],
    [-18.6, 1.6, 2.4, 1.8, T.LEAF_Y, T.GOLD],
    [18.8, 1.8, 2.5, 1.8, T.ROOF_R, T.GOLD],
  ]) {
    shape(p, 0, body, chaikin(blob(tx, ty, rx, ry, 8, p.rng, 0.16), 2), 0.18);
    p.add(2, hi, chaikin(blob(tx - rx * 0.28, ty - ry * 0.25, rx * 0.56, ry * 0.52, 7, p.rng, 0.14), 1));
  }
  // Feiner Wasserfallnebel über dem Bruinen
  p.group();
  for (const [mx, my, rx] of [[-11.2, 3.0, 3.2], [11.4, 3.2, 3.4], [0.2, 5.4, 5.0]]) p.add(0, T.MIST, chaikin(blob(mx, my, rx, 1.1, 10, p.rng, 0.16), 1));
  water(p, chaikin([[-14, 2.4], [-6, 2], [6, 2], [14, 2.4], [16, 5.4], [6, 7.8], [-7, 7.6], [-16, 5.2]], 2), 0, 4.8, 12, 2.2);
  bridge(p, -7, 7, 3.4, 2.4, 3, MAT.white, { rise: 1.6 });
  for (const [x, y, w] of [[-8.4, 0.6, 3.6], [8.6, 0.8, 3.6], [-17.6, 4.6, 4.6], [17.8, 4.8, 4.6], [-13.8, 6.8, 3.6], [14.4, 7, 3.6]]) nature(p, Math.abs(x) > 15 ? "tree_pine_1" : "tree_leaf_1", x, y, w, w * 1.45);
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

function carnDum(p) {
  // Schroffe dunkle Felszacken statt blauer Schlossdächer
  crag(p, -11, 2, 11, 24, "sharp"); crag(p, 12, 2, 11, 22, "sharp"); crag(p, 1, 0, 11, 19, "sharp");
  // Eingewachsene dunkle Bastionsmauer aus Eisenstein
  p.group();
  shape(p, 0, T.TOWER_M, [[-12.2, 2.6], [-11.6, -4.4], [-8.4, -5.2], [-5.2, -3.6], [5.4, -3.8], [8.6, -5.0], [11.8, -4.0], [12.2, 2.6]], 0.2);
  p.add(2, T.TOWER_D, [[1.4, -3.7], [8.6, -5.0], [11.8, -4.0], [12.2, 2.6], [1.4, 2.6]]);
  // Zentrale dunkle Felsfeste mit gezackten Steinzinnen (keine spitzen blauen Dächer!)
  shape(p, 1, T.TOWER_M, [[-5.0, 1.4], [-4.2, -11.4], [-3.2, -14.6], [-1.8, -12.8], [-0.4, -18.8], [0.9, -15.6], [2.4, -19.6], [3.6, -12.4], [4.6, -11.0], [5.0, 1.4]], 0.22);
  p.add(3, T.TOWER_D, [[0.3, -17.6], [2.4, -19.6], [3.6, -12.4], [4.6, -11.0], [5.0, 1.4], [0.4, 1.4]]);
  for (const [sy, x0, x1] of [[-12.8, -3.4, -0.8], [-9.2, -3.8, 3.6], [-5.8, -4.4, 4.2]]) {
    line(p, 3, T.INK, [[x0, sy], [x1, sy + 0.35]], 0.14, 0.08);
  }
  // Dunkle Fels-Flankentürme mit abgebrochenen/gezackten Kronen
  for (const [tx, w, h, s] of [[-10.2, 2.7, 9.6, -1], [-5.6, 2.4, 11.2, -1], [5.8, 2.4, 10.6, 1], [10.4, 2.7, 8.8, 1]]) {
    shape(p, 1, T.TOWER_M, [[tx - w, 2.4], [tx - w * 0.78, -h], [tx - w * 0.25, -h - 2.1], [tx + w * 0.35, -h - 0.7], [tx + w * 0.78, -h - 1.6], [tx + w, 2.4]], 0.18);
    p.add(3, T.TOWER_D, [[tx + s * 0.1, -h - 1.2], [tx + w * 0.78, -h - 1.6], [tx + w, 2.4], [tx + s * 0.1, 2.4]]);
    p.add(4, T.WINDOW, rect(tx - 0.16, -h * 0.56, tx + 0.16, -h * 0.42));
  }
  // Tiefes Torhaus mit spitzbogigem dunklem Tor
  p.group();
  opening(p, 0, 0, 2.4, 3.0, 4.4, T.INK, true, T.ROCK_D);
  for (const wy of [-7.8, -11.2]) p.add(2, T.WINDOW, rect(-0.2, wy - 0.55, 0.2, wy));
  // Sparsame kalte Schneebänder auf dunklen Felssimsen
  p.group();
  p.add(0, T.SNOW_S, chaikin(blob(0, 3.1, 13, 0.9, 18, p.rng, 0.3), 1), { a: 0.4, feather: 1.4 });
  for (const [sx, sy, sw] of [[-9.6, -3.6, 1.8], [-6.2, -4.1, 1.6], [5.6, -4.2, 1.6], [9.4, -3.4, 1.9], [-1.8, -13.4, 1.1]]) {
    p.add(1, T.SNOW, [[sx - sw, sy], [sx + sw, sy - 0.15], [sx + sw * 0.7, sy + 0.55], [sx - sw * 0.6, sy + 0.45]]);
  }
}

/** Mithlond an der Mündung des Lhûn, in Daten-Pixeln gezeichnet: beide Ufer folgen der Uferlinie der Karte. */
const MITHLOND = [2726, 1045]; // Ort samt Versatz aus shore.js
const WEST_SHORE = [[2694, 1062.1], [2699.6, 1058.8], [2705.6, 1057.6], [2712.3, 1054.8], [2721.4, 1049], [2729.1, 1045.7], [2736.2, 1039.8], [2740, 1033.8], [2742.3, 1028.1]];
const EAST_SHORE = [[2752.6, 1033.2], [2750.9, 1037.8], [2748, 1042], [2741, 1049.2], [2738, 1053.5], [2735.8, 1058.2], [2731.6, 1061.6], [2725.5, 1065.7], [2720.5, 1068.6]];
const mith = (pts) => pts.map(([x, y]) => [x - MITHLOND[0], y - MITHLOND[1]]);

/** Kai entlang eines Ufers: helle Platten, Fugen quer dazu, auf der Schauseite eine Mauer mit dunklen Bögen. */
function shoreQuay(p, shore, inland, face) {
  const edge = chaikin(mith(shore), 2, false), back = edge.map(([x, y]) => [x + inland[0], y + inland[1]]);
  p.group();
  if (face) {
    shape(p, 0, T.STONE, [...edge, ...edge.map(([x, y]) => [x, y + face]).reverse()], 0.16);
    for (let i = 3; i < edge.length - 2; i += 3) line(p, 2, T.TOWER_D, [[edge[i][0], edge[i][1] + face * 0.95], [edge[i][0], edge[i][1] + face * 0.35]], 0.5, 0.3);
    line(p, 3, T.FOAM, edge.map(([x, y]) => [x + 0.2, y + face + 0.35]), 0.18, 0.18);
  }
  shape(p, 4, T.STONE_L, [...edge, ...back.slice().reverse()], 0.14);
  for (let i = 1; i < edge.length - 1; i += 2) line(p, 6, T.STONE, [edge[i], back[i]], 0.1, 0.06);
  line(p, 7, T.WHITE, edge, 0.3, 0.3);
}

/** Steinerner Steg vom Kai ins Wasser. */
function stonePier(p, x0, y0, x1, y1) {
  const [[ax, ay], [bx, by]] = mith([[x0, y0], [x1, y1]]);
  p.group();
  shape(p, 0, T.STONE, [[ax - 0.8, ay], [bx - 0.8, by], [bx - 0.8, by + 0.9], [bx + 0.9, by + 0.9], [bx + 0.9, by], [ax + 0.9, ay]], 0.14);
  shape(p, 2, T.STONE_L, [[ax - 0.8, ay], [bx - 0.8, by], [bx + 0.9, by], [ax + 0.9, ay]], 0.1);
  line(p, 4, T.FOAM, [[bx - 1.5, by + 1.2], [bx + 1.7, by + 1.15]], 0.16, 0.08);
  for (const s of [0.55, 1]) line(p, 5, T.BARK_D, [[ax + (bx - ax) * s + 0.6, ay + (by - ay) * s], [ax + (bx - ax) * s + 0.6, ay + (by - ay) * s - 0.9]], 0.2, 0.16);
}

/** Schlanker Leuchtpfeiler mit offener Laterne. */
function harbourLight(p, x, y, h) {
  const [[lx, ly]] = mith([[x, y]]);
  p.group();
  shape(p, 0, T.STONE, [[lx - 1.5, ly + 0.4], [lx - 1.2, ly - 0.8], [lx + 1.2, ly - 0.8], [lx + 1.5, ly + 0.4]], 0.12);
  shape(p, 1, T.WHITE, [[lx - 0.8, ly - 0.7], [lx - 0.5, ly - h], [lx + 0.5, ly - h], [lx + 0.8, ly - 0.7]], 0.12);
  p.add(3, T.WHITE_D, [[lx + 0.15, ly - 0.7], [lx + 0.1, ly - h], [lx + 0.5, ly - h], [lx + 0.8, ly - 0.7]]);
  p.add(3, T.GLOW, oval(lx, ly - h - 0.9, 0.9, 0.9, 10));
  p.add(4, T.WINDOW, rect(lx - 0.28, ly - h - 1.4, lx + 0.28, ly - h));
  shape(p, 4, T.STONE, [[lx - 0.9, ly - h - 1.4], [lx, ly - h - 2.3], [lx + 0.9, ly - h - 1.4]], 0.1);
}

/** Pflaster und Gärten hinter dem Kai, damit die Häuser zusammengehören. */
function harbourGround(p, ring) {
  p.group();
  p.add(0, T.STONE_L, chaikin(mith(ring), 2), fx({ feather: 4, a: 0.16 }));
}

function greyHavens(p) {
  const at = (x, y) => mith([[x, y]])[0];
  const slate = { l: T.STONE, d: T.ROCK_D }, pale = { l: T.STONE_L, d: T.STONE };
  const hall = (x, y, w, h, n, roof = slate) => elvenPortHall(p, ...at(x, y), w, h, n, roof.l, roof.d);
  const home = (x, y, w, h, dir, roof = slate) => shipHouse(p, ...at(x, y), w, h, roof, dir); // Dach wie ein umgedrehter Rumpf
  const tree = (kind, x, y, h) => nature(p, `tree_leaf_${kind}`, ...at(x, y), h * 0.6, h);
  const ship = (x, y, k, s, sail) => harbourGreyShip(p, ...at(x, y), k, s, sail);
  // Westufer: vom Hang zum Wasser gestaffelt, in der Mitte Círdans Halle mit dem Turm
  harbourGround(p, [[2692, 1060], [2693, 1046], [2706, 1034], [2724, 1025], [2740, 1021], [2742, 1030], [2734, 1041], [2720, 1049], [2706, 1057]]);
  tree(1, 2719, 1026, 6); tree(3, 2705, 1034, 6.4);
  home(2739, 1025.6, 5.4, 2, 1, pale);
  home(2727.6, 1029.4, 7.4, 2.4, 1);
  home(2712.6, 1033, 7.6, 2.4, -1, pale);
  tree(5, 2694, 1043, 6.6); tree(2, 2721, 1035.6, 5.4);
  home(2700.6, 1043, 8, 2.6, -1);
  hall(2733.4, 1036.6, 9.4, 3, 6);
  harbourLight(p, 2708.6, 1044.4, 13);
  hall(2717.4, 1041, 10.4, 3, 6, pale);
  hall(2717.4, 1045.4, 15.4, 3.8, 8);
  tree(4, 2728.4, 1042.4, 5); tree(2, 2694.4, 1055, 5.6);
  hall(2703, 1053.4, 12.6, 3.4, 7);
  shoreQuay(p, WEST_SHORE, [-1.1, -1.4], 1.5);
  // Ostufer: mit dem Rücken zum Strom
  harbourGround(p, [[2752, 1038], [2760, 1040], [2758, 1050], [2748, 1062], [2734, 1077], [2724, 1077], [2722, 1069], [2734, 1062], [2741, 1052]]);
  shoreQuay(p, EAST_SHORE, [1.3, 1.1], 0);
  home(2756.6, 1044.6, 6.6, 2.3, 1, pale);
  tree(1, 2749.6, 1049.4, 5.4);
  hall(2747, 1057, 9.6, 2.9, 6);
  tree(4, 2755.4, 1055, 6); tree(3, 2742, 1064.6, 5.6);
  home(2735.4, 1067.6, 7.6, 2.4, -1);
  home(2743.4, 1069, 6, 2.2, 1, pale);
  tree(2, 2737.6, 1076, 5.6);
  home(2729, 1075.6, 7, 2.3, 1, pale);
  // Stege und Schiffe im Strom
  ship(2744, 1039.6, 0.34, 1, false);
  stonePier(p, 2729.6, 1046.8, 2732, 1051);
  ship(2727.4, 1055.4, 0.46, -1, false);
  stonePier(p, 2712.6, 1056, 2715, 1060);
  ship(2714.6, 1065.4, 0.46, 1, true);
  stonePier(p, 2697.6, 1061, 2700, 1066);
  harbourLight(p, 2700.1, 1066.2, 7.4);
  ship(2707.6, 1074.6, 0.6, -1, true);
  harbourLight(p, 2722, 1069.4, 6);
}

function elostirion(p) {
  p.group();
  const hill = chaikin([[-19, 3], [-12, -3], [-5, -5.6], [4, -6], [12, -3], [19, 3], [0, 5.6]], 2);
  shape(p, 0, T.HILL_M, hill); p.add(2, T.HILL_D, clip(hill, 7, -7, 3, 6), p.foot); p.add(3, T.HILL_L, chaikin([[-12, -2], [-5, -5], [2, -5.4], [-4, -2.6]], 2), p.foot);
  // Schlichter weißer Elbenturm ohne Spitzdach (flache offene Wehrplatte/Galerie)
  const whiteTower = (tx, ty, w, h, hasBeacon = false) => {
    p.group();
    const tw = w * 0.68;
    shape(p, 0, T.WHITE, [[tx - w / 2, ty], [tx - tw / 2, ty - h], [tx + tw / 2, ty - h], [tx + w / 2, ty]], 0.16);
    p.add(2, T.WHITE_D, [[tx + w * 0.12, ty], [tx + tw * 0.12, ty - h], [tx + tw / 2, ty - h], [tx + w / 2, ty]]);
    // Schlichte offene Galerie / flache Krone statt spitzem Dach
    shape(p, 2, T.STONE_L, rect(tx - tw / 2 - 0.35, ty - h - 0.65, tx + tw / 2 + 0.35, ty - h + 0.08), 0.12);
    for (let i = 0; i < 3; i++) {
      const mx = tx - tw / 2 - 0.15 + i * (tw * 0.5 + 0.15);
      shape(p, 3, T.WHITE, rect(mx - 0.22, ty - h - 1.15, mx + 0.22, ty - h - 0.62), 0.08);
    }
    // Hohe schmale Bogenfenster
    for (let r = 0; r < (hasBeacon ? 4 : 2); r++) {
      const wy = ty - h * (0.24 + r * (hasBeacon ? 0.18 : 0.32));
      p.add(3, T.TOWER_D, rect(tx - 0.18, wy - 0.72, tx + 0.18, wy + 0.2));
    }
    if (hasBeacon) {
      opening(p, 2, tx, ty - 0.05, 1.05, 2.2, T.TOWER_D, true, T.WHITE_D);
      // Ruhiger Schimmer des Palantír im offenen obersten Fenster
      p.add(4, T.GLOW, oval(tx, ty - h + 1.05, 1.45, 1.45, 10));
      p.add(5, T.WINDOW, oval(tx, ty - h + 1.05, 0.42, 0.54, 8));
    }
  };
  // Zwei kleinere schlanke weiße Begleittürme + hoher schlanker Elostirion in der Mitte
  whiteTower(-10.4, -1.2, 2.6, 12.2, false);
  whiteTower(10.8, -0.8, 2.4, 10.6, false);
  whiteTower(0.0, -4.4, 3.3, 21.8, true);
  path(p, [[-4, 5], [3, 2], [-2, -1.6], [0, -4.4]], 1.2, 0.7);
  for (const x of [-15, 15.4, 6.8]) nature(p, "tree_leaf_2", x, 2.4, 4, 5.4);
}

function stoneTrolls(p) {
  tufts(p, 0, 1.6, 17, 5.6);
  for (const [x, y] of [[-14, -1.6], [-8.6, -3.6], [9, -3.6], [14.4, -1.6]]) nature(p, "tree_leaf_1", x, y, 6.6, 9.6);
  // Drei massige, gebückte Gestalten aus verwittertem Fels (keine runden Lebkuchenmänner, keine Punktaugen!)
  const rockTroll = (x, y, s, leanDir, h) => {
    const q = (dx, dy) => [x + dx * s * leanDir, y + dy * s];
    p.group();
    p.add(0, T.SHADOW, oval(x + 0.5 * leanDir, y + 0.35, 3.9 * s, 0.95 * s, 10));
    // Schwerer gebeugter Steinkörper, breiter gebeugter Rücken, in die Schultern gesunkener Felskopf
    const body = chaikin([
      q(-3.1, 0.2), q(-3.4, -3.2), q(-3.9, -6.2), q(-2.8, -h + 0.8),
      q(-0.2, -h - 0.6), q(2.4, -h + 0.1), q(3.7, -h + 2.1),
      q(3.2, -4.8), q(2.9, -2.0), q(3.2, 0.2),
      q(1.2, 0.2), q(0.6, -2.3), q(-0.6, -2.2), q(-1.1, 0.2),
    ], 1);
    shape(p, 0, T.STONE, body, 0.22);
    // Tiefere Schattenseite & Verwitterungsstufen
    p.add(2, T.ROCK_D, chaikin([
      q(0.4, -h + 0.2), q(2.4, -h + 0.1), q(3.7, -h + 2.1), q(3.2, -4.8),
      q(2.9, -2.0), q(3.2, 0.2), q(1.2, 0.2), q(0.7, -3.8),
    ], 1));
    p.add(2, T.STONE_L, chaikin([q(-2.6, -h + 0.8), q(-0.4, -h - 0.5), q(1.0, -h + 0.1), q(-0.8, -h + 1.8), q(-2.8, -5.6)], 1));
    // Massiger, herabhängender Steinarm (grob & ungleich, nicht abstehend wie Keks)
    shape(p, 1, T.STONE, chaikin([q(2.2, -h + 2.2), q(4.4, -h + 3.2), q(4.9, -3.4), q(3.8, -2.4), q(2.6, -4.2)], 1), 0.18);
    p.add(3, T.ROCK_D, [q(3.3, -4.0), q(4.9, -3.4), q(3.8, -2.4), q(2.8, -3.4)]);
    // Felsiger, vorgebeugter Schädel mit Schattenfurche statt Augenpunkten/Mund
    shape(p, 2, T.ROCK_M, chaikin([q(0.4, -h - 0.2), q(1.6, -h - 1.5), q(3.3, -h - 0.9), q(3.7, -h + 0.6), q(2.6, -h + 1.6), q(1.1, -h + 1.4)], 1), 0.18);
    p.add(4, T.TOWER_D, chaikin([q(1.9, -h - 0.4), q(3.4, -h - 0.2), q(3.3, -h + 0.45), q(1.8, -h + 0.3)], 1)); // Schatten unter Brauenwulst
    // Tiefe Wetterrisse & gebrochene Schichtkanten
    for (let i = 0; i < 6; i++) {
      const rx = -2.4 + p.rng() * 4.8, ry = -1.6 - p.rng() * (h - 2.6);
      line(p, 4, T.HATCH, [q(rx, ry), q(rx + (p.rng() - 0.4) * 0.8, ry + 0.9), q(rx + 0.2, ry + 1.65)], 0.14, 0.05);
    }
    // Unregelmäßiges Moos auf Rücken & Schultern
    for (let i = 0; i < 3; i++) {
      mossPatch(p, 4, x + (-1.6 + p.rng() * 2.8) * s * leanDir, y + (-h + 0.8 + p.rng() * 3.8) * s, 0.85 * s, 0.45 * s);
    }
  };
  rockTroll(-6.6, 1.1, 1.02, 1, 8.8);
  rockTroll(6.8, 1.2, 1.06, -1, 9.2);
  rockTroll(0.1, -0.4, 1.16, 1, 10.2);
  // Erloschene Feuerstelle aus Steinen und verfaulten Balken
  p.group();
  for (let i = 0; i < 7; i++) shape(p, 0, i % 2 ? T.STONE : T.ROCK_M, oval(Math.cos((i / 7) * TAU) * 1.7, 4.2 + Math.sin((i / 7) * TAU) * 0.7, 0.45, 0.34, 8), 0.12);
  line(p, 2, T.BARK_D, [[-1, 4.5], [1, 4]], 0.36); line(p, 2, T.BARK_D, [[-0.9, 3.9], [1, 4.6]], 0.36);
}

// ---------------------------------------------------------------------------------------------- Eigene Zeichnungen für Orte mit Standard-Vorlage
/** Forlond (Nordhafen von Lindon): helle Steinkais, Bögen, niedrige Hallen & graue Elbenschiffe. */
function forlond(p) {
  tufts(p, 0, -1.2, 16, 3.2, T.PINE_D);
  water(p, chaikin([[-18, 1.2], [18, 1.2], [19, 6.8], [0, 8.2], [-19, 6.8]], 2), 0, 4.4, 15, 3.0);
  // Durchgehender heller Steinkai mit Uferbögen
  stoneQuay(p, -16.2, 16.2, 1.9, 2.3, 9);
  // Niedrige Hallen mit ruhigen grauen Schieferdächern (keine Märchenspitzen!)
  elvenPortHall(p, -8.8, -0.4, 9.8, 3.1, 5, T.STONE, T.ROCK_D);
  elvenPortHall(p, 8.8, -0.4, 9.8, 3.0, 5, T.STONE, T.ROCK_D);
  elvenPortHall(p, 0.0, -0.8, 7.6, 3.8, 4, T.STONE_L, T.STONE);
  // Schlichter Kai-Laternenpfeiler mit offenem Helm
  shape(p, 2, T.WHITE, rect(-0.7, -7.2, 0.7, -0.4), 0.12);
  p.add(3, T.GLOW, oval(0, -8.0, 0.8, 0.8, 8));
  p.add(4, T.WINDOW, rect(-0.28, -8.4, 0.28, -7.5));
  shape(p, 4, T.STONE, [[-1.0, -8.5], [0, -9.1], [1.0, -8.5]], 0.1);
  // Zwei graue Elbenschiffe
  harbourGreyShip(p, -8.6, 5.4, 0.68, 1, false);
  harbourGreyShip(p, 7.8, 6.0, 0.78, -1, true);
  nature(p, "tree_pine_1", -14.8, -0.8, 3.6, 5.8);
  nature(p, "tree_pine_2", 14.6, -0.6, 3.6, 5.6);
}

/** Harlond (Südhafen von Lindon): helle Steinkais, Bögen, niedrige Hallen & graue Schiffe. */
function harlondLindon(p) {
  tufts(p, 0, -1.0, 16, 3.0);
  water(p, chaikin([[-18, 1.4], [18, 1.4], [18.5, 6.6], [0, 8.0], [-18.5, 6.6]], 2), 0, 4.4, 15, 2.8);
  stoneQuay(p, -15.8, 15.8, 2.0, 2.2, 8);
  // Niedrige Hallen mit gedämpften, warmgrauen Elbendächern (ohne Kuppeltürme & Spitzdächer)
  elvenPortHall(p, -8.4, -0.2, 9.4, 2.9, 5, T.STONE_L, T.STONE);
  elvenPortHall(p, 0.2, -0.6, 8.6, 3.5, 5, T.GOLD_D, T.THATCH_D);
  elvenPortHall(p, 8.8, -0.2, 9.0, 2.9, 5, T.STONE_L, T.STONE);
  harbourGreyShip(p, -7.2, 5.6, 0.74, 1, true);
  harbourGreyShip(p, 7.8, 5.2, 0.64, -1, false);
  // Goldene Küstenbäume statt einheitlichem Grün
  for (const tx of [-14.8, 14.8]) {
    shape(p, 0, T.GOLD_D, chaikin(blob(tx, -3.2, 2.4, 1.9, 8, p.rng, 0.16), 1), 0.18);
    p.add(2, T.GOLD, chaikin(blob(tx - 0.6, -3.7, 1.3, 1.0, 7, p.rng, 0.14), 1));
  }
}

/** Michelbinge: Hauptort des Auenlands mit Mathomhaus-Kuppel, Kreidehügel und Lockholes. */
function michelDelving(p) {
  tufts(p, 0, 1.4, 16, 4.2);
  const hill = chaikin([[-16, 1.2], [-10, -4.6], [0, -6.8], [10, -4.2], [16, 1.2]], 2);
  shape(p, 0, T.STONE_L, hill, 0.24); // weiße Kreidehöhen (White Downs)
  p.add(2, T.HILL_M, chaikin([[-13, -1.6], [-6, -5.6], [3, -6.0], [11, -2.6], [5, -1.8], [-8, -1.4]], 2), p.foot);
  // Mathomhaus mit rundem Kuppeldach oben
  tower(p, -3.2, -3.8, 5.2, 4.8, MAT.white, { roof: ROOF.green, roofH: 2.6, dome: true, lit: true, door: true });
  hobbitHole(p, 6.2, -1.6, 7.8, 4.0, { door: T.ROOF_R, chimney: true, wins: [-1, 1] });
  hobbitHole(p, -9.8, 1.0, 7.4, 3.8, { door: T.ROOF_B, chimney: true, wins: [1] });
  hobbitHole(p, 2.6, 2.6, 7.2, 3.6, { door: T.GOLD_D, wins: [-1] });
  // Kleine runde Häuser & Weg
  house(p, 11.4, 2.2, 4.0, 2.2, MAT.white, ROOF.red, { rh: 2.0, win: 2, door: 0, round: true });
  path(p, [[-3.2, -3.8], [-1.0, 0.8], [2.4, 5.2]], 1.0, 1.4);
  nature(p, "tree_leaf_1", -13.6, 2.6, 4.4, 5.8);
}

/** Wasserau: Weiher, Holzsteg und freundliche Hobbithäuser mit Reetdächern. */
function bywater(p) {
  tufts(p, 0, 1.4, 15, 4.2);
  pond(p, 0.6, 3.4, 11.0, 2.8);
  house(p, -5.2, -0.6, 5.4, 2.8, MAT.stone, ROOF.thatch, { rh: 2.4, win: 2, chimney: "smoke", round: true });
  house(p, 5.8, -0.4, 5.0, 2.6, MAT.white, ROOF.red, { rh: 2.2, win: 2, chimney: true, round: true });
  hobbitHole(p, -10.8, 1.6, 6.8, 3.4, { door: T.DOOR, wins: [1] });
  hobbitHole(p, 11.0, 1.8, 6.6, 3.3, { door: T.GOLD_D, wins: [-1] });
  bridge(p, -3.4, 4.6, 2.4, 1.4, 2, MAT.wood, { rise: 0.7 });
  nature(p, "tree_leaf_2", 12.6, -2.0, 4.4, 5.8);
}

/** Bockenburg: Großbau von Brandyhall tief im grünen Bockhügel mit gestaffelten Türen. */
function bucklebury(p) {
  tufts(p, 0, 1.4, 16, 4.2);
  const hill = chaikin([[-16, 1.8], [-11, -5.8], [-2, -8.8], [8, -7.2], [15.5, 1.8]], 2);
  shape(p, 0, T.HILL_M, hill, 0.28);
  p.add(2, T.HILL_D, clip(hill, 6, -9, 3, 2), p.foot);
  // Mehrstöckige Eingänge von Brandyhall
  hobbitHole(p, -5.6, 0.8, 8.6, 4.2, { door: T.DOOR, chimney: true, wins: [-1, 1] });
  hobbitHole(p, 4.8, 1.2, 8.8, 4.4, { door: T.ROOF_R, chimney: true, wins: [-1, 1] });
  hobbitHole(p, -0.6, -3.2, 7.2, 3.4, { door: T.GOLD_D, wins: [-1, 1] });
  fence(p, -13.4, -9.2, 2.6, 1.1);
  fence(p, 9.2, 13.6, 2.6, 1.1);
  nature(p, "tree_leaf_1", -12.4, -1.6, 4.6, 6.4);
  nature(p, "tree_leaf_2", 12.0, -1.8, 4.4, 6.0);
}

/** Brandyweinbrücke: lange steinerne Bogenbrücke mit Zwillings-Torhäusern & Laternen. */
function brandywineBridge(p) {
  water(p, ribbon(chaikin([[-1.8, -7.0], [-0.4, 0], [0.8, 6.5]], 2, false), 6.2, 8.4), 0, 0, 4.0, 5.2);
  bridge(p, -15.5, 15.5, -0.4, 3.2, 5, MAT.stone, { rise: 1.4 });
  for (const gx of [-11.8, 11.8]) {
    tower(p, gx, -0.8, 2.8, 5.6, MAT.white, { roof: ROOF.blue, roofH: 2.2, lit: true });
    p.add(3, T.GLOW, oval(gx * 0.72, -1.8, 0.7, 0.7, 8));
    p.add(4, T.WINDOW, oval(gx * 0.72, -1.8, 0.25, 0.32, 8));
  }
}

/** Letzte Brücke: Steinbrücke mit kleinem, fein gefasstem blaugrünem Beryll Glorfindels auf der Brüstung. */
function lastBridge(p) {
  stoneBridge(p, 0, 22, 4, 3);
  p.group();
  p.add(0, T.TOWER_D, oval(0, -2.0, 0.9, 0.8, 8));
  p.add(1, T.GLOW, oval(0, -2.0, 1.35, 1.25, 10));
  shape(p, 2, T.GHOST_D, [[0, -3.2], [0.85, -2.0], [0, -0.95], [-0.85, -2.0]], 0.16);
  p.add(4, T.GHOST, [[0, -2.95], [-0.62, -2.0], [0, -1.4]]);
  p.add(5, T.WHITE, [[0, -2.65], [-0.28, -2.05], [0, -1.85]]);
}

// ---------------------------------------------------------------------------------------------- Eigene Dörfer & Ruinen (SMALL)
/** Eigene Hobbithöhle (NICHT aus hires_kit.js!): flach in den Hang gezogen, kleine Fassade, gedämpfte Töne. */
function ownSmial(p, x, y, w, h, doorTone, o = {}) {
  const foot = fx({ foot: { y, len: h * 0.55 } });
  const mound = chaikin([
    [x - w * 0.55, y + 0.3], [x - w * 0.42, y - h * 0.52], [x - w * 0.12, y - h * 0.96],
    [x + w * 0.22, y - h * 0.88], [x + w * 0.44, y - h * 0.42], [x + w * 0.56, y + 0.3],
  ], 2);
  p.group();
  p.add(0, T.INK, mound.map(([a, b]) => [a, b - 0.08]), foot);
  p.add(1, o.hillTone ?? T.HILL_M, mound, foot);
  p.add(2, T.HILL_D, clip(mound, x + w * 0.18, y - h, x + w * 0.1, y), foot);
  p.add(2, T.GRASS_L, chaikin([[x - w * 0.36, y - h * 0.42], [x - w * 0.14, y - h * 0.82], [x + w * 0.08, y - h * 0.78], [x - w * 0.12, y - h * 0.45]], 1), foot);
  // Dezenter Rauchfang aus dunklem Ziegel/Stein, leicht schief
  if (o.chimney) {
    const cx = x + w * 0.16;
    shape(p, 2, T.BARK_D, [[cx, y - h * 0.82], [cx + 0.08, y - h - 0.95], [cx + 0.68, y - h - 0.9], [cx + 0.62, y - h * 0.78]], 0.11);
    p.add(3, T.STONE_L, rect(cx - 0.04, y - h - 1.12, cx + 0.78, y - h - 0.9));
    if (o.smoke) smoke(p, cx + 0.38, y - h - 1.35, 0.62);
  }
  // Kleine geduckte Fassade (deutlich schmaler als der Rasenhügel!)
  const fw = w * 0.28, fh = h * 0.42;
  const fx0 = x + (o.shift ?? 0) * w * 0.08;
  shape(p, 3, T.THATCH_D, [[fx0 - fw * 0.65, y], [fx0 - fw * 0.56, y - fh * 0.8], [fx0, y - fh * 1.12], [fx0 + fw * 0.56, y - fh * 0.8], [fx0 + fw * 0.65, y]], 0.11);
  // Niedrige runde Holztür
  const r = Math.min(fh * 0.52, 0.92), dy = y - r;
  p.add(4, T.BARK_D, oval(fx0, dy, r * 1.15, r * 1.15, 14));
  p.add(5, doorTone, oval(fx0, dy, r * 0.92, r * 0.92, 14));
  p.add(6, T.GOLD_D, oval(fx0 + r * 0.28, dy, 0.14, 0.14, 6));
  // Kleine seitliche Rundfenster tief im Hang
  for (const s of o.wins ?? [-1, 1]) {
    const wx = fx0 + s * (fw * 0.98), wy = y - r * 0.95, wr = r * 0.48;
    p.add(4, T.BARK_D, oval(wx, wy, wr * 1.25, wr * 1.25, 10));
    p.add(5, o.lit ? T.WINDOW : T.STONE_L, oval(wx, wy, wr * 0.88, wr * 0.88, 10));
    p.add(6, T.INK, rect(wx - 0.04, wy - wr * 0.88, wx + 0.04, wy + wr * 0.88));
  }
}

/** Eigenes Auenland-Dorf: 3 deutlich verschiedene Hang-Siedlungen mit eigenen Smials, Trockenmauer & Nutzgarten. */
function smallShireVillage(p, v) {
  const mode = (v ?? Math.floor(p.rng() * 3)) % 3;
  const muted = [T.DOOR, T.BARK_D, T.GOLD_D, T.ROOF_RD];
  const d1 = muted[Math.floor(p.rng() * muted.length)], d2 = muted[(Math.floor(p.rng() * 3) + 1) % muted.length];
  tufts(p, 0, 1.4, 12.6, 3.2, T.LEAF_D);
  if (mode === 0) { // Zwei geduckte Smials am sanften Hohlweg + Bohnengarten
    path(p, [[-12, 2.8], [-2.5, 1.2], [5.5, 1.6], [12.5, 3.2]], 0.8, 1.0, T.EARTH);
    ownSmial(p, -5.8, 0.2, 11.4, 4.3, d1, { chimney: true, smoke: true, wins: [1], lit: true });
    ownSmial(p, 6.2, 1.1, 9.8, 3.6, d2, { chimney: true, wins: [-1] });
    for (let r = 0; r < 3; r++) {
      p.add(1, T.EARTH, rect(-9.8, 1.9 + r * 0.62, -5.4, 2.2 + r * 0.62));
      for (let i = 0; i < 4; i++) p.add(2, T.LEAF_D, oval(-9.2 + i * 1.1, 1.95 + r * 0.62, 0.22, 0.16, 6));
    }
    fence(p, -10.2, -5.0, 1.65, 0.85);
    nature(p, "tree_leaf_1", 11.0, -0.8, 3.8, 5.2);
  } else if (mode === 1) { // Großer gestaffelter Hang-Bau mit kleinem Schuppen & Trockenmauer
    ownSmial(p, -1.6, -0.2, 13.8, 4.9, d1, { chimney: true, smoke: true, wins: [-1, 1], lit: true, hillTone: T.GRASS });
    ownSmial(p, 8.2, 1.8, 8.0, 3.1, d2, { chimney: false, wins: [-1], shift: -1 });
    for (let i = 0; i < 6; i++) shape(p, 2, i % 2 ? T.STONE : T.STONE_L, oval(-10.2 + i * 1.35, 1.8 + Math.sin(i * 0.6) * 0.35, 0.72, 0.4, 6), 0.1);
    nature(p, "tree_leaf_2", -10.4, -0.2, 3.8, 5.0);
  } else { // Drei kleine versetzte Erdhöhlen um einen schmalen Hofplatz
    path(p, [[-11, 2.6], [-2, 1.9], [4, 2.5], [11.5, 1.4]], 0.7, 0.9, T.EARTH);
    ownSmial(p, -6.8, -0.1, 9.2, 3.6, d2, { chimney: true, wins: [1], lit: true });
    ownSmial(p, 1.8, -0.6, 8.6, 3.4, d1, { chimney: true, smoke: true, wins: [-1] });
    ownSmial(p, 7.6, 2.0, 7.4, 2.8, T.DOOR, { wins: [-1], lit: true });
    fence(p, -4.2, 1.0, 2.4, 0.8);
    nature(p, "bush_1", -11.4, 1.2, 2.6, 2.1);
  }
}

/** Eigene Arnor-Ruine (3 echte Umrisse, KEINE Zinnen!): großer offener gebrochener Spitzbogen + schräge Abbruchkante. */
function smallArnorRuin(p, v) {
  const mode = (v ?? Math.floor(p.rng() * 3)) % 3;
  tufts(p, 0, 1.4, 12.2, 2.8, T.LEAF_D);
  // Eingesunkenes Nordreich-Pflaster (Leitmotiv)
  for (let i = 0; i < 6; i++) {
    shape(p, 0, i % 2 ? T.STONE : T.STONE_L, oval(-7.2 + i * 2.8 + (p.rng() - 0.5) * 0.9, 1.2 + (p.rng() - 0.5) * 0.8, 0.92, 0.3, 6), 0.1);
  }
  if (mode === 0) { // Großer, offener, gebrochener Spitzbogen mit schräg abfallender Mauer
    p.group();
    // Linker Pfeiler & schräg wegbrechender Mauerflügel
    shape(p, 0, T.STONE_L, [[-10.2, 1.0], [-9.4, -2.4], [-6.8, -4.6], [-4.8, -8.2], [-2.6, -9.2], [-2.8, -4.4], [-4.2, -1.8], [-4.4, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[-4.8, -8.2], [-2.6, -9.2], [-2.8, -4.4], [-4.2, -1.8], [-4.4, 1.0], [-5.3, 1.0]]);
    // Rechter Pfeiler mit offener Spitze (Landschaft scheint durch den Bogen!)
    shape(p, 0, T.STONE, [[3.6, 1.0], [3.4, -2.6], [1.8, -5.8], [0.4, -8.0], [2.4, -8.6], [4.8, -5.2], [6.4, -2.8], [8.8, -1.2], [9.2, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[2.4, -8.6], [4.8, -5.2], [6.4, -2.8], [8.8, -1.2], [9.2, 1.0], [4.6, 1.0]]);
    // Oberer Bogenansatz links (gerissen, nicht geschlossen — zeigt echte Ruine)
    shape(p, 1, T.STONE_L, [[-2.8, -9.2], [-0.8, -10.8], [0.3, -9.6], [-1.0, -8.4], [-2.8, -7.8]], 0.16);
    mossPatch(p, 3, -5.4, -2.6, 1.0, 0.55);
    mossPatch(p, 3, 5.4, -1.2, 0.9, 0.45);
    for (const [ax, ay] of [[-7.2, -1.8], [-5.2, -5.4], [3.9, -4.0]]) line(p, 3, T.HATCH, [[ax, ay], [ax + 0.9, ay + 0.2]], 0.12);
    rubble(p, 0.4, 1.3, 4.2, 6, MAT.stone);
  } else if (mode === 1) { // Zwei verwitterte Torpfeiler mit fehlendem Sturz & schrägem Mauerstumpf
    p.group();
    shape(p, 0, T.STONE_L, [[-6.8, 1.0], [-6.6, -7.6], [-5.2, -9.4], [-3.8, -7.4], [-3.6, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[-5.0, -9.0], [-3.8, -7.4], [-3.6, 1.0], [-4.8, 1.0]]);
    shape(p, 0, T.STONE, [[3.8, 1.0], [4.0, -5.8], [5.4, -6.8], [6.6, -4.8], [8.6, -2.2], [9.2, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[5.4, -6.8], [6.6, -4.8], [8.6, -2.2], [9.2, 1.0], [5.4, 1.0]]);
    // Gestürzte Säulentrommel schräg im Gras zwischen den Pfeilern
    shape(p, 1, T.STONE_L, [[-1.6, 1.0], [1.6, 0.3], [1.9, 1.5], [-1.3, 2.1]], 0.16);
    p.add(2, T.STONE, oval(-1.45, 1.55, 0.34, 0.56, 8));
    mossPatch(p, 3, -5.8, -1.6, 0.85, 0.5);
    rubble(p, -0.5, 1.4, 6.2, 6, MAT.stone);
  } else { // Hang-Apsis mit offenem rundem Restbogen & gestürztem Schlussstein
    p.group();
    shape(p, 0, T.STONE_L, [[-9.6, 1.0], [-8.8, -5.4], [-5.4, -8.8], [-2.2, -7.4], [-0.4, -4.2], [-2.4, -4.0], [-3.8, -6.4], [-5.6, -6.6], [-6.6, -3.6], [-6.8, 1.0]], 0.2);
    p.add(2, T.ROCK_D, [[-5.4, -8.8], [-2.2, -7.4], [-0.4, -4.2], [-2.4, -4.0], [-3.8, -6.4]]);
    shape(p, 0, T.STONE, [[3.0, 1.0], [3.6, -2.8], [6.2, -4.2], [8.8, -2.0], [9.6, 1.0]], 0.18);
    mossPatch(p, 3, -7.6, -2.0, 0.9, 0.6);
    mossPatch(p, 3, 6.2, -1.6, 0.9, 0.48);
    rubble(p, 0.8, 1.4, 5.4, 7, MAT.stone);
  }
  nature(p, "bush_1", -9.8, 1.2, 2.5, 2.0);
}

/** Eigene Fassungen namenloser Dörfer und Ruinen im Bereich Eriador (Stilrunde). */
export const SMALL = {
  village_shire: smallShireVillage,
  ruin_arnor: smallArnorRuin,
};

/** Schlüssel: Bild aus dem Export oder englischer Name eines Ortes, der sonst eine Standard-Zeichnung hätte. */
export const PLACES = {
  landmark_hobbiton: { draw: hobbiton, scale: 1.1, up: 18, down: 9 },
  landmark_bree: { draw: bree, scale: 0.95, up: 14, down: 9 },
  landmark_rivendell: { draw: rivendell, scale: 1.05, up: 26, down: 9 },
  landmark_weathertop: { draw: weathertop, scale: 0.85, up: 23, down: 6 },
  landmark_annuminas: { draw: (p) => ruinedCity(p, { dome: true, lake: true }), scale: 0.75, up: 13, down: 9 },
  landmark_fornost: { draw: (p) => ruinedCity(p, { keep: true }), scale: 0.75, up: 15, down: 7 },
  landmark_tharbad: { draw: (p) => ruinedCity(p, { river: true, walls: false }), scale: 0.75, up: 10, down: 9 },
  landmark_ost_edhil: { draw: (p) => ruinedCity(p, { elven: true }), scale: 0.75, up: 11, down: 7 },
  landmark_carn_dum: { draw: carnDum, scale: 0.85, up: 24, down: 6 },
  landmark_grey_havens: { draw: greyHavens, scale: 1, up: 26, down: 32, half: 36 },
  landmark_elostirion: { draw: elostirion, scale: 0.75, up: 28, down: 6 },
  landmark_stone_trolls: { draw: stoneTrolls, scale: 0.55, up: 14, down: 7 },
  // Eigene Zeichnungen für bisherige Standard-Orte:
  Forlond: { draw: forlond, scale: 0.7, up: 17, down: 8 },
  "Harlond (Lindon)": { draw: harlondLindon, scale: 0.7, up: 17, down: 8 },
  "Michel Delving": { draw: michelDelving, scale: 0.62, up: 11, down: 6 },
  Bywater: { draw: bywater, scale: 0.6, up: 10, down: 7 },
  Bucklebury: { draw: bucklebury, scale: 0.62, up: 11, down: 6 },
  "Brandywine Bridge": { draw: brandywineBridge, scale: 0.66, up: 9, down: 7 },
  "Last Bridge": { draw: lastBridge, scale: 0.6, up: 8, down: 6 },
};
