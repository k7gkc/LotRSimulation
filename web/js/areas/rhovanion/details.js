/** Entdeckungen und Streu-Elemente, Bereich Nebelgebirge und Rhovanion. Felder und Regeln: ../README.md. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { horse } from "../../hires_figures.js";
import { coldDrake, heathDragon, scathaBones } from "./drachen.js";
import { MAT, TAU, line, mirror, oval, rect, rubble, shape, tufts } from "../../hires_kit.js";

// Schräg von unten: gespreizte Handschwingen, kurzer Fächer und Hakenschnabel.
function eagle(p) {
  for (const side of [-1, 1]) {
    const wing = pts => mirror(pts, side);
    shape(p, 0, T.BARK_D, wing([[0,-4], [3,-7], [7,-8], [12,-11], [10,-8.6],
      [12.4,-9], [9.8,-7.1], [12,-7.3], [9,-5.6], [10.8,-5.6], [7,-4], [2,-2.6]]));
    p.add(2, T.BARK_L, wing([[1,-4], [3,-6.8], [7,-7.8], [9,-8.6], [6,-6], [4,-6]]));
    line(p, 3, T.THATCH, wing([[2,-5.5],[3,-6.8],[7,-7.8],[11.6,-10.7]]), .38, .1);
    for (let i = 3; i < 8; i++) line(p, 3, T.INK, wing([[i,-5.7], [i+.6,-3-i*.17]]), .25, .08);
  }
  shape(p, 4, T.BARK, [[-1,-3], [1,-3], [2,0], [0,.5], [-2,0]]);
  shape(p, 6, T.BARK_D, oval(0,-4.4,1.6,3));
  shape(p, 8, T.THATCH, chaikin([[-1.1,-5], [-1.5,-9.5], [.4,-10.4], [2,-9.8], [2,-8.3], [.5,-5.5]], 1));
  shape(p, 10, T.GOLD, [[1.6,-9.6], [3.4,-9], [3.1,-7.9], [2.6,-8.6], [1.4,-8.6]], .2);
}

// Bein mit wechselnder Breite, eigene Hilfsform für Tiere.
function limb(pts) {
  const a = [], b = [];
  pts.forEach(([x, y, w], i) => {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1;
    const nx = (-(p1[1] - p0[1]) / len) * w * 0.5, ny = ((p1[0] - p0[0]) / len) * w * 0.5;
    a.push([x + nx, y + ny]); b.push([x - nx, y - ny]);
  });
  return a.concat(b.reverse());
}

// Drei kurze Flechtstriche, Leitmotiv des Bereichs.
function withy(p, x, y) {
  line(p, 5, T.BARK_D, [[x, y], [x + 0.08, y - 0.85]], 0.1, 0.06);
  line(p, 6, T.BARK_L, [[x - 0.28, y - 0.22], [x + 0.32, y - 0.38]], 0.07, 0.04);
  line(p, 6, T.BARK_L, [[x - 0.24, y - 0.52], [x + 0.3, y - 0.66]], 0.07, 0.04);
}

// Zwei Ponys auf Beorns Wiese: eines grast, das andere hebt den Kopf und sieht zum Wald hinüber.
function ponies(p) {
  tufts(p, -1, -2.4, 9, 1);
  horse(p, 4.6, -2.2, 0.8, 1, T.BARK_L, { pony: true, mane: T.BARK_D, dark: T.BARK });
  horse(p, -3.6, 0.4, 0.9, -1, T.BARK, { pony: true, graze: true, mane: T.INK });
  tufts(p, -2, 1.1, 8, 1);
}

// Offene Plattform zwischen den Astgabeln.
function flet(p) {
  tufts(p, 0, 0, 4, 1);
  shape(p, 0, T.MALL_BARK, [[-3,0],[-1,-2],[-.8,-10],[-4,-15],[0,-12],[3,-17],[1,-9],[1,-2],[2,0]]);
  for (const [x,y] of [[-3,-15],[3,-16],[0,-18]]) {
    p.group();
    shape(p, 0, T.MALL_M, chaikin([[x-4,y],[x-2,y-3],[x+2,y-3],[x+4,y],[x+1,y+2],[x-3,y+1]], 2));
    p.add(2, T.MALL_L, oval(x-1,y-1,2,1));
  }
  p.group();
  for (const side of [-1,1]) {
    line(p, 0, T.BARK_D, [[0,-4],[side*4,-9]], .65);
    line(p, 1, T.WHITE_D, [[side*5,-9],[side*5,-12]], .32);
  }
  shape(p, 2, T.BARK_L, [[-6,-9.5],[6,-9.5],[4.6,-8.2],[-4.6,-8.2]]);
  line(p, 4, T.WHITE, [[-5,-11.8],[0,-10.6],[5,-11.8]], .32);
  for (const x of [2,3.6]) line(p, 4, T.BARK_D, [[x,-9],[x+.5,0]], .25);
  for (let i=1; i<9; i++) line(p, 4, T.BARK_D, [[2+i/18,-9+i],[3.6+i/18,-9+i]], .24);
}

// Heller Ast, von dem der Fangfaden herabhängt.
function spider(p) {
  line(p, 0, T.INK, [[-12,-18.2],[-6,-16.2],[0,-17.2],[8,-15.6]], 2.1,.7);
  line(p, 1, T.BARK_L, [[-12,-18.2],[-6,-16.2],[0,-17.2],[8,-15.6]], 1.45,.35);
  line(p, 2, T.THATCH, [[-11,-18.4],[-5,-16.5],[0,-17.4]], .4,.12);
  line(p, 2, T.BARK, [[-3,-16.4],[2.2,-20.4]], 1.05,.28);
  line(p, 3, T.WHITE, [[0,-17.1],[0,-9.2]], .42);
  for (const side of [-1,1]) {
    for (let i=0; i<4; i++) {
      const leg = mirror([[1,-8+i],[5+i*.85,-13+i*3],[8+i*.65,-10+i*3.4]], side);
      line(p, 1, T.TOWER_D, leg, 1.25, .48);
      line(p, 2, T.ROCK_L, leg, .42, .16);
    }
    line(p, 3, T.BARK_D, mirror([[.7,-4],[1.4,-2.6],[.4,-1.6]],side), .7,.12);
  }
  shape(p, 4, T.ROCK_M, oval(0,-9,3,3.9));
  p.add(5, T.TOWER_D, oval(.14,-8.8,2.74,3.67));
  p.add(6,T.ROCK_M, [[-2,-10],[0,-11.6],[2,-10],[0,-10.4]]);
  shape(p, 7, T.TOWER_M, oval(0,-5,2.1,1.9));
  for (const x of [-.8,.8]) p.add(9,T.GOLD,oval(x,-4.5,.4,.4));
}

// Marktstand in Thal: schlichtes Schindeldach, zwei kleine Boote, Kisten daneben.
function toys(p) {
  tufts(p, 0, 0.2, 5.4, 0.8);
  for (const x of [-3.6, 3.6]) line(p, 0, T.BARK_D, [[x, 0.1], [x, -6.6]], 0.22, 0.12);
  shape(p, 1, T.BARK, [[-4.4, -0.1], [-4.4, -2.5], [4.4, -2.5], [4.4, -0.1]], 0.14);
  p.add(2, T.BARK_D, [[1.2, -0.1], [1.2, -2.5], [4.4, -2.5], [4.4, -0.1]]);
  shape(p, 3, T.THATCH_D, [[-5.0, -6.2], [-3.4, -8.1], [3.4, -8.1], [5.0, -6.2]], 0.12);
  p.add(4, T.THATCH, [[-4.4, -6.3], [-3.1, -7.8], [0.2, -7.8], [-0.6, -6.3]]);
  for (const x of [-1.7, 1.6]) {
    shape(p, 6, T.BARK_L, [[x - 1.2, -2.55], [x + 1.2, -2.55], [x + 0.85, -3.05], [x - 0.85, -3.05]], 0.08);
    line(p, 7, T.BARK_D, [[x - 0.15, -3.05], [x - 0.15, -4.7]], 0.1, 0.05);
    shape(p, 8, T.WHITE_D, [[x - 0.05, -4.55], [x + 0.9, -3.2], [x - 0.05, -3.2]], 0.06);
  }
  shape(p, 2, T.BARK_D, rect(4.6, -1.5, 6.1, -0.1), 0.1);
  withy(p, -4.8, 0.15);
}

// Gebrochene Spitze, schattige rechte Flanke.
function durinsStone(p) {
  tufts(p, 0, 0.8, 6, 1.6);
  rubble(p, 0, 0.8, 4.6, 7, MAT.stone);
  shape(p, 0, T.STONE_L, [[-1.8,0],[-1.5,-8],[1.5,-8],[1.9,0]], .46);
  p.add(2, T.ROCK_D, [[.6,0],[.4,-8],[1.5,-8],[1.9,0]]);
  p.group();
  shape(p, 0, T.STONE_L, [[-1.5, -7.6], [-1.2, -9.4], [-0.3, -8.6], [0.4, -10.2], [1.4, -8.8], [1.5, -7.6]], 0.24); // abgebrochen
  for (let i = 0; i < 4; i++) line(p, 2, T.HATCH, [[-0.7, -2 - i * 1.4], [-0.2, -2.5 - i * 1.4], [0.4, -1.9 - i * 1.4]], 0.14); // verwitterte Runen
  p.add(3, T.MOSS, [[-1.1, 0.4], [-1.1, -2.6], [-0.7, -1.4], [-0.4, 0.4]]);
}

// Lockere Elanor-Sterne und Niphredil-Kelche auf kurzen Stielen.
function elanor(p, v) {
  const count = 3 + v % 2;
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * 1.15 + (p.rng() - 0.5) * 0.25;
    const y = -0.85 - p.rng() * 0.45;
    line(p, 0, T.LEAF_D, [[x, 0], [x + 0.1, y]], 0.12, 0.06);
    if ((v + i) % 3 === 0) {
      shape(p, 2, T.WHITE, [[x - 0.28, y + 0.1], [x - 0.12, y - 0.28], [x + 0.22, y - 0.22], [x + 0.26, y + 0.12], [x, y + 0.2]], 0.08);
    } else {
      shape(p, 2, T.GOLD, Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 0.16 : 0.42; return [x + Math.sin(k * TAU / 10) * r, y - Math.cos(k * TAU / 10) * r]; }), 0.08);
    }
  }
}


// Schneewächte quer über den Pass, nur in den Tagen des Übergangs.
function snowWall(p) {
  tufts(p, 0, 0.45, 8.4, 1.3, T.SNOW_S);
  shape(p, 0, T.SNOW, chaikin([
    [-9.4, 0.55], [-8.8, -1.4], [-7.2, -3.6], [-5.0, -4.5], [-2.6, -3.6],
    [-0.4, -5.1], [2.2, -4.2], [4.6, -5.4], [7.0, -3.8], [8.9, -1.6],
    [8.5, 0.55], [-8.8, 0.7],
  ], 1), 0.14);
  shape(p, 1, T.SNOW, chaikin([
    [-8.6, 0.5], [-7.4, -1.8], [-5.2, -2.8], [-3.0, -1.9], [-1.6, 0.45],
  ], 1), 0.1);
  shape(p, 1, T.SNOW, chaikin([
    [1.4, 0.5], [2.8, -2.2], [5.0, -3.1], [7.2, -2.0], [8.0, 0.45],
  ], 1), 0.1);
  p.add(2, T.SNOW_S, chaikin([[-7.6, -0.2], [-6.2, -2.4], [-4.4, -2.0], [-5.0, -0.15], [-6.8, 0.15]], 1));
  p.add(2, T.SNOW_S, chaikin([[-2.2, -0.1], [-0.8, -3.4], [1.0, -2.6], [0.2, -0.2], [-1.4, 0.2]], 1));
  p.add(2, T.SNOW_S, chaikin([[3.0, -0.15], [4.4, -3.6], [6.4, -2.8], [5.6, -0.1], [3.8, 0.2]], 1));
  p.add(3, T.ROCK_L, chaikin([[-6.6, -3.4], [-5.2, -4.3], [-3.8, -3.5], [-5.0, -2.9]], 1));
  p.add(3, T.ROCK_M, chaikin([[4.0, -4.2], [5.2, -5.2], [6.6, -4.0], [5.4, -3.5]], 1));
  line(p, 4, T.STONE, [[-0.55, 0.5], [-0.15, -1.2], [0.35, -0.15], [0.85, -2.0], [1.25, 0.45]], 0.34, 0.16);
  p.add(5, T.ROCK_D, oval(-0.35, -0.55, 0.16, 0.1, 6));
  p.add(5, T.ROCK_D, oval(0.55, -1.15, 0.14, 0.09, 6));
}

// Geborstener Turmstumpf auf dem Grat, die Treppe darunter verschüttet.
function brokenTower(p) {
  tufts(p, 0, 0.5, 5, 1);
  rubble(p, 0, 0.6, 5.2, 8, MAT.stone);
  shape(p, 0, T.STONE, [[-3.2,0],[-2.8,-7.4],[-1.2,-8.6],[1.6,-7.8],[3.1,-5.2],[2.6,0]], 0.32);
  p.add(2, T.ROCK_D, [[0.4,0],[0.6,-7.6],[1.6,-7.8],[3.1,-5.2],[2.6,0]]);
  p.add(3, T.INK, [[-1.1,-2.2],[-0.9,-4.6],[0.5,-4.4],[0.4,-2.1]]);
  line(p, 4, T.HATCH, [[-2.2,-6.2],[1.8,-5.4]], 0.18);
}

// Niedriger Höhlenschlund unter einem Felsdach.
function passCave(p) {
  tufts(p, 0, 0.4, 6, 1.1);
  shape(p, 0, T.ROCK_M, [[-6.4,0.4],[-5.6,-3.8],[-2,-6.2],[2.4,-6],[5.8,-3.2],[6.2,0.5]], 0.3);
  shape(p, 2, T.INK, [[-2.2,0.2],[-2,-2.6],[0,-3.8],[2.1,-2.5],[2.2,0.2]], 0.22);
  p.add(4, T.ROCK_D, [[-5.2,-1.2],[-4.4,-3.4],[-2.6,-2.2],[-3.2,-0.6]]);
}

// Gesplitterte Türflügel mit Resten der Zeichnung, davor eine entwurzelte Stechpalme.
function brokenDoors(p) {
  rubble(p, 0, 0.55, 6.4, 11, MAT.stone);
  shape(p, 1, T.STONE, [
    [-5.7, 0.15], [-5.55, -6.5], [-4.7, -7.15], [-3.5, -6.55], [-2.55, -7.05],
    [-1.15, -6.2], [-0.35, -6.7], [-0.15, -2.4], [-0.55, -0.15], [-1.7, 0.2],
  ], 0.14);
  shape(p, 1, T.STONE_L, [
    [0.55, 0.25], [0.35, -3.8], [1.15, -5.9], [2.4, -6.55], [3.7, -5.85],
    [5.15, -6.35], [5.55, -4.6], [5.35, -0.35], [3.9, 0.3],
  ], 0.14);
  p.add(2, T.ROCK_D, [[-5.15, -0.05], [-4.95, -5.9], [-3.55, -6.15], [-3.35, -0.2]]);
  p.add(2, T.STONE, [[1.55, -0.1], [1.7, -5.3], [3.15, -5.55], [3.35, -0.15]]);
  line(p, 3, T.INK, [[-5.2, -1.1], [-3.4, -3.4], [-1.0, -5.6]], 0.12, 0.05);
  line(p, 3, T.INK, [[-4.6, -5.9], [-3.8, -4.2], [-2.2, -6.3]], 0.1, 0.04);
  line(p, 3, T.INK, [[1.1, -0.7], [2.8, -3.2], [4.9, -5.4]], 0.12, 0.05);
  line(p, 4, T.HATCH, [[-4.7, -2.6], [-2.5, -2.85]], 0.07, 0.035);
  line(p, 4, T.HATCH, [[-4.55, -3.5], [-2.35, -3.7]], 0.06, 0.03);
  line(p, 4, T.HATCH, [[-4.4, -4.35], [-2.55, -4.5]], 0.06, 0.03);
  line(p, 4, T.HATCH, [[1.85, -2.4], [4.15, -2.7]], 0.07, 0.035);
  line(p, 4, T.HATCH, [[2.05, -3.35], [4.35, -3.55]], 0.06, 0.03);
  p.add(5, T.MOSS, [[-5.35, 0.2], [-5.05, -1.15], [-4.15, -0.35]]);
  line(p, 6, T.BARK_D, [[-2.4, 0.85], [-0.4, 0.55], [1.6, 0.75]], 0.22, 0.11);
  line(p, 6, T.BARK, [[-0.3, 0.6], [0.7, -0.85], [1.9, -0.15]], 0.14, 0.07);
  line(p, 6, T.EARTH, [[-2.2, 0.9], [-3.3, 1.15], [-1.4, 1.2], [-2.5, 0.65]], 0.12, 0.06);
  line(p, 6, T.EARTH, [[-2.3, 0.85], [-3.0, 0.4], [-1.5, 1.25]], 0.08, 0.04);
  const holly = (x, y, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    const R = (pts) => pts.map(([px, py]) => [x + px * c - py * s, y + px * s + py * c]);
    shape(p, 7, T.LEAF_D, R([[0, 0], [0.42, -0.28], [0.88, -0.05], [0.5, 0.08], [0.82, 0.28], [0.28, 0.18]]), 0.035);
  };
  holly(0.9, -0.55, -0.5);
  holly(1.55, -1.15, 0.15);
  holly(2.15, -0.45, 0.7);
  holly(1.35, 0.05, -0.15);
  holly(2.35, -0.95, 0.35);
  p.add(8, T.LEAF_M, oval(1.6, -0.55, 0.2, 0.12, 6));
}

// Breite Wolfsspuren und ein zerbrochener Speer im Schnee.
function wolfTracks(p) {
  for (const [x,y] of [[-4,0.2],[-1.6,-0.6],[1.2,0.1],[3.6,-0.8]]) {
    p.add(0, T.INK, oval(x, y, 0.55, 0.32, 7));
    p.add(1, T.ROCK_D, oval(x+0.15, y-0.55, 0.28, 0.18, 6));
  }
  line(p, 2, T.BARK_D, [[-5.2,-1.4],[2.4,-2.6]], 0.42, 0.18);
  line(p, 3, T.STONE, [[2.2,-2.5],[4.6,-3.1]], 0.22, 0.08);
}

// Hügel mit zwei Baumringen und einem hohen Flett.
function cerinAmroth(p) {
  tufts(p, 0, 0.7, 8.4, 1.7);
  shape(p, 0, T.GRASS, chaikin([[-8.2, 0.9], [-6.4, -1.6], [-2.2, -3.2], [2.4, -3.4], [6.6, -1.8], [8.2, 0.9]], 1), 0.16);
  p.add(1, T.GRASS_L, chaikin([[-4.2, -0.4], [-1.4, -2.2], [2.2, -2.0], [4.0, -0.2], [1.2, 0.4], [-2.4, 0.3]], 1));
  const mallorn = (x, y, h) => {
    line(p, 2, T.MALL_BARK, [[x, y], [x + 0.1, y - h]], 0.38, 0.18);
    shape(p, 3, T.MALL_M, oval(x, y - h - 0.7, 1.55, 1.15, 8), 0.12);
    p.add(4, T.MALL_L, oval(x - 0.35, y - h - 0.95, 0.7, 0.45, 7));
  };
  for (const [x, y, h] of [[-5.4, 0.2, 4.6], [-3.6, -1.6, 5.0], [-0.6, -2.4, 5.2], [2.6, -1.8, 4.8], [5.2, 0.1, 4.5], [3.4, 0.6, 4.2], [-2.8, 0.7, 4.3]]) mallorn(x, y, h);
  for (const [x, y, h] of [[-2.2, -0.6, 6.4], [0.4, -1.0, 6.8], [2.0, -0.2, 6.2]]) mallorn(x, y, h);
  shape(p, 6, T.WHITE_D, [[-1.5, -8.6], [1.7, -8.6], [1.3, -7.7], [-1.2, -7.7]], 0.12);
  line(p, 7, T.WHITE, [[-1.3, -7.85], [1.4, -7.85]], 0.08, 0.05);
}

// Alte Draufsicht, nur noch für das Waldboot, bis es drankommt.
function hull(p, x, y, len, beam, tone, dark, inner) {
  const bow = x + len * 0.5, stern = x - len * 0.48;
  shape(p, 0, tone, chaikin([
    [stern, y - beam * 0.18], [stern + len * 0.1, y - beam * 0.72], [x - len * 0.08, y - beam * 0.95],
    [x + len * 0.16, y - beam * 0.78], [bow, y - beam * 0.08], [bow - len * 0.05, y + beam * 0.28],
    [x + len * 0.1, y + beam * 0.72], [x - len * 0.14, y + beam * 0.82], [stern + len * 0.08, y + beam * 0.52],
    [stern, y + beam * 0.1],
  ], 1), 0.12);
  p.add(2, dark, chaikin([
    [x + len * 0.02, y + beam * 0.08], [bow - len * 0.08, y + beam * 0.14],
    [x + len * 0.08, y + beam * 0.64], [x - len * 0.1, y + beam * 0.7], [x - len * 0.04, y + beam * 0.22],
  ], 1));
  p.add(3, inner, chaikin([
    [stern + len * 0.14, y - beam * 0.08], [x - len * 0.06, y - beam * 0.48], [x + len * 0.12, y - beam * 0.4],
    [bow - len * 0.16, y - beam * 0.02], [x + len * 0.06, y + beam * 0.28], [x - len * 0.1, y + beam * 0.34],
    [stern + len * 0.12, y + beam * 0.08],
  ], 1));
  for (const k of [-0.34, 0.02, 0.32]) {
    line(p, 4, dark, [[stern + len * 0.16, y + beam * k], [bow - len * 0.18, y + beam * (k - 0.05)]], 0.06, 0.035);
  }
  p.add(5, T.FOAM, oval(x - len * 0.04, y + beam * 0.62, len * 0.28, beam * 0.08, 7));
}

// Seitenansicht: Bordwand mit Planken, hochgezogener Bug und Heck, schmale Innenseite.
function sideHull(p, x, y, len, h, tone, dark, inner, dir = 1) {
  const X = (dx) => x + dir * dx;
  const bow = X(len * 0.5), stern = X(-len * 0.48);
  shape(p, 0, tone, [
    [X(-len * 0.46), y - h * 0.05],
    [stern, y - h * 0.95],
    [X(-len * 0.36), y - h * 0.72],
    [X(-len * 0.08), y - h * 0.48],
    [X(len * 0.18), y - h * 0.52],
    [X(len * 0.48), y - h * 1.15],
    [bow, y - h * 0.28],
    [X(len * 0.4), y + h * 0.12],
    [X(len * 0.05), y + h * 0.28],
    [X(-len * 0.4), y + h * 0.1],
  ], 0.1);
  p.add(1, dark, [
    [X(len * 0.08), y - h * 0.42],
    [X(len * 0.42), y - h * 0.85],
    [X(len * 0.38), y - h * 0.15],
    [X(len * 0.12), y + h * 0.16],
  ]);
  line(p, 2, dark, [[X(-len * 0.38), y - h * 0.42], [X(len * 0.36), y - h * 0.5]], 0.045, 0.03);
  line(p, 2, dark, [[X(-len * 0.38), y - h * 0.18], [X(len * 0.36), y - h * 0.24]], 0.045, 0.03);
  line(p, 2, dark, [[X(-len * 0.36), y + h * 0.02], [X(len * 0.34), y - h * 0.02]], 0.04, 0.025);
  p.add(3, inner, [
    [X(-len * 0.34), y - h * 0.78],
    [X(-len * 0.05), y - h * 0.5],
    [X(len * 0.38), y - h * 0.95],
    [X(len * 0.34), y - h * 0.7],
    [x, y - h * 0.34],
    [X(-len * 0.32), y - h * 0.55],
  ]);
  p.add(4, T.FOAM, oval(x - dir * len * 0.02, y + h * 0.22, len * 0.26, h * 0.07, 7));
}

// Kurzer weißer Rumpf: der Bug steigt auf und wird in einer Kurve zum Hals.
function swanShip(p) {
  shape(p, 0, T.WHITE_D, chaikin([
    [-3.7, -0.15], [-3.85, -1.05], [-3.15, -0.72], [-1.4, -0.55], [0.6, -0.58],
    [2.05, -0.95], [2.55, -2.05], [2.85, -3.15], [3.55, -3.95], [4.45, -4.05],
    [4.95, -3.5], [4.35, -3.15], [3.55, -3.4], [3.15, -2.45], [2.95, -1.35],
    [2.45, -0.25], [1.3, 0.22], [-0.4, 0.38], [-2.4, 0.22], [-3.55, -0.05],
  ], 2), 0.1);
  p.add(1, T.STONE, chaikin([
    [0.4, -0.35], [2.2, -0.55], [2.7, -1.35], [2.35, -0.15], [1.1, 0.18], [0.2, 0.05],
  ], 1));
  p.add(2, T.WHITE, chaikin([
    [-3.15, -0.62], [-1.2, -0.42], [0.8, -0.45], [2.15, -0.72], [2.55, -1.35],
    [2.15, -0.95], [0.6, -0.28], [-1.3, -0.22], [-2.9, -0.38],
  ], 1));
  for (const y of [-0.28, -0.02, 0.18]) {
    line(p, 3, T.STONE, [[-3.1, y - 0.08], [1.6, y - 0.02]], 0.04, 0.025);
  }
  // Geschnitzte Flügel an der Bordwand, keine Schale auf dem Deck.
  for (const [x0, y0] of [[-2.5, -0.38], [-1.35, -0.36], [-0.2, -0.36], [0.95, -0.4]]) {
    line(p, 4, T.WHITE, [[x0, y0], [x0 + 0.7, y0 - 0.38], [x0 + 1.25, y0 - 0.12]], 0.09, 0.04);
    line(p, 4, T.GOLD_D, [[x0 + 0.1, y0 + 0.1], [x0 + 0.85, y0 - 0.16]], 0.04, 0.022);
  }
  line(p, 5, T.GOLD_D, [[-3.2, -0.58], [1.9, -0.72]], 0.06, 0.035);
  shape(p, 6, T.GOLD, [[4.75, -3.6], [5.7, -3.32], [4.75, -3.08]], 0.06);
  p.add(7, T.FOAM, oval(-0.3, 0.32, 2.1, 0.1, 7));
}

// Zwei Bäume, gespannte Seile, eine Gestalt geht hinüber.
function ropeSpan(p) {
  const tree = (x, lean) => {
    shape(p, 0, T.MALL_BARK, [
      [x - 0.34, 0.5], [x - 0.22, -2.5], [x + lean - 0.08, -5.55],
      [x + lean + 0.28, -5.55], [x + 0.32, -2.4], [x + 0.44, 0.5],
    ], 0.08);
    shape(p, 1, T.MALL_M, [
      [x - 2.15, -5.45], [x - 1.85, -6.55], [x - 0.95, -7.15], [x - 0.15, -7.55],
      [x + 0.85, -7.25], [x + 1.75, -6.55], [x + 2.15, -5.55], [x + 1.45, -4.85],
      [x + 0.35, -4.55], [x - 0.85, -4.7], [x - 1.75, -5.05],
    ], 0.1);
    p.add(2, T.MALL_L, [[x - 1.15, -6.15], [x - 0.45, -7.15], [x + 0.45, -6.55], [x - 0.25, -5.75]]);
    p.add(2, T.MALL_M, [[x + 0.55, -5.65], [x + 1.45, -6.25], [x + 1.7, -5.35], [x + 0.75, -5.05]]);
    line(p, 2, T.MALL_BARK, [[x + lean * 0.3, -3.8], [x - 1.35, -5.35]], 0.11, 0.05);
    line(p, 2, T.MALL_BARK, [[x + lean * 0.2, -3.2], [x + 1.4, -5.05]], 0.1, 0.045);
  };
  tree(-7.3, 0.25);
  tree(7.45, -0.2);
  line(p, 3, T.BARK_D, [[-7.0, -2.55], [-2.2, -3.15], [2.4, -3.35], [7.15, -2.45]], 0.09, 0.055);
  line(p, 3, T.BARK, [[-7.0, -1.75], [-2.0, -2.25], [2.6, -2.45], [7.15, -1.7]], 0.075, 0.045);
  line(p, 4, T.THATCH, [[-7.0, -2.55], [0.1, -3.3], [7.15, -2.45]], 0.035, 0.022);
  const x = 0.15;
  line(p, 5, T.MIRK_D, [[x - 0.18, -2.35], [x - 0.42, -1.15], [x - 0.28, -0.15]], 0.09, 0.045);
  line(p, 5, T.MIRK_D, [[x + 0.16, -2.3], [x + 0.38, -1.05], [x + 0.55, -0.2]], 0.09, 0.045);
  shape(p, 6, T.MIRK_D, chaikin([
    [x - 0.42, -2.25], [x - 0.38, -3.35], [x - 0.12, -3.85], [x + 0.28, -3.8],
    [x + 0.4, -3.25], [x + 0.36, -2.2], [x + 0.1, -2.05],
  ], 1), 0.05);
  shape(p, 7, T.MIRK_D, chaikin([[x - 0.22, -3.75], [x - 0.18, -4.35], [x + 0.16, -4.4], [x + 0.22, -3.8]], 1), 0.04);
  line(p, 6, T.MIRK_D, [[x - 0.28, -3.15], [x - 0.85, -2.55]], 0.07, 0.035);
  line(p, 6, T.MIRK_D, [[x + 0.3, -3.1], [x + 0.7, -2.5]], 0.07, 0.035);
}

function turn(pts, x, y, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return pts.map(([px, py]) => [x + (px - x) * c - (py - y) * s, y + (px - x) * s + (py - y) * c]);
}

// Langes schlankes Elbenboot, etwa fünfmal so lang wie hoch, Bug nach links.
function elfHull(p, x, y, len, tone, inner, ang = 0) {
  const h = len / 5;
  const bow = x - len * 0.5, stern = x + len * 0.46;
  const R = (pts) => turn(pts, x, y, ang);
  shape(p, 0, tone, chaikin(R([
    [stern, y - h * 0.12], [stern - len * 0.04, y - h * 0.42], [x + len * 0.18, y - h * 0.32],
    [x - len * 0.12, y - h * 0.3], [bow + len * 0.06, y - h * 0.48], [bow, y - h * 0.08],
    [bow + len * 0.08, y + h * 0.22], [x, y + h * 0.32], [stern - len * 0.06, y + h * 0.16],
  ]), 2), 0.08);
  p.add(1, T.STONE, chaikin(R([
    [x + len * 0.05, y - h * 0.18], [stern - len * 0.08, y - h * 0.28],
    [stern - len * 0.1, y + h * 0.08], [x + len * 0.08, y + h * 0.18],
  ]), 1));
  p.add(2, inner, chaikin(R([
    [stern - len * 0.1, y - h * 0.28], [x, y - h * 0.2], [bow + len * 0.12, y - h * 0.32],
    [bow + len * 0.16, y - h * 0.12], [x, y - h * 0.06], [stern - len * 0.12, y - h * 0.1],
  ]), 1));
  line(p, 3, T.STONE, R([[stern - len * 0.12, y - h * 0.08], [bow + len * 0.14, y - h * 0.12]]), 0.03, 0.02);
  const oar = R([[x - len * 0.28, y - h * 0.05], [x + len * 0.22, y + h * 0.08]]);
  line(p, 5, T.BARK_D, oar, 0.05, 0.03);
  const bundle = R([[x - 0.15, y - h * 0.02]])[0];
  p.add(6, T.THATCH_D, oval(bundle[0], bundle[1], 0.42, 0.18, 7));
}

// Zwei Boote ans Ufer gezogen, leicht verschieden gedreht, eines liegt im Wasser.
function greyBoats(p) {
  elfHull(p, -3.5, -1.25, 6.3, T.WHITE_D, T.INK, -0.42);
  elfHull(p, -2.9, 1.2, 6.0, T.STONE_L, T.ROCK_D, 0.34);
  elfHull(p, 3.15, 0.05, 6.5, T.WHITE_D, T.INK, -0.05);
  line(p, 7, T.BARK_D, [[-6.35, -0.15], [-6.15, -2.45]], 0.11, 0.06);
  line(p, 8, T.BARK, [[-6.15, -2.05], [-4.35, -1.2]], 0.05, 0.03);
}

// Winzige Klickfläche: das Motiv selbst steht in der Ortszeichnung.
function placeMark(p) {
  p.add(0, T.STONE, oval(0, -0.1, 0.3, 0.2, 8));
}

// Drei Strohkörbe: unten flach, oben gewölbt, mit Strohringen und Flugloch.
function bigBee(p) {
  tufts(p, 0, 0.3, 7.2, 1.5, T.LEAF_M);
  for (const [x, y] of [[-5.2, 0.75], [-2.4, 1.2], [1.6, 0.9], [4.6, 0.5], [-0.4, 1.4]]) {
    line(p, 1, T.LEAF_D, [[x, y], [x + 0.1, y - 0.65]], 0.09, 0.04);
    p.add(2, T.LEAF_M, oval(x + 0.1, y - 0.78, 0.34, 0.18, 7));
  }
  const skep = (x, base, w, h) => {
    p.group();
    const top = base - h;
    shape(p, 0, T.THATCH, [
      [x - w, base], [x - w * 0.98, base - h * 0.28], [x - w * 0.82, base - h * 0.58],
      [x - w * 0.42, top + h * 0.12], [x, top], [x + w * 0.42, top + h * 0.12],
      [x + w * 0.82, base - h * 0.58], [x + w * 0.98, base - h * 0.28], [x + w, base],
    ], 0.12);
    p.add(2, T.THATCH_D, [[x + w * 0.15, base], [x + w * 0.2, base - h * 0.55], [x + w * 0.55, top + h * 0.22], [x + w * 0.92, base - h * 0.3], [x + w, base]]);
    for (let i = 1; i <= 4; i++) {
      const yy = base - h * (i / 5.2);
      const half = w * (1 - (i / 5.2) * 0.55);
      line(p, 4, T.BARK, [[x - half, yy], [x + half * 0.92, yy]], 0.07, 0.04);
    }
    p.add(5, T.INK, oval(x - w * 0.12, base - 0.18, 0.16, 0.1, 7));
  };
  skep(-3.5, 0.2, 1.25, 3.1);
  skep(0.2, -0.2, 1.45, 3.6);
  skep(3.7, 0.3, 1.15, 2.8);
  withy(p, -5.1, 0.4); withy(p, 5.1, 0.3);
  const bee = (x, y, s) => {
    shape(p, 8, T.GOLD_D, oval(x, y, 0.32 * s, 0.16 * s, 8), 0.06);
    p.add(9, T.BARK_D, oval(x - 0.08 * s, y, 0.06 * s, 0.12 * s, 6));
    p.add(9, T.WHITE_D, oval(x + 0.03 * s, y - 0.16 * s, 0.22 * s, 0.08 * s, 7));
  };
  bee(-1.4, -3.7, 1); bee(1.9, -4.1, 0.85); bee(0.3, -3.3, 0.7);
}

// Brett mit Honigkuchen auf einem niedrigen Tisch vor dem Hof.
function honeyCakes(p) {
  tufts(p, 0, 0.2, 4.2, 0.7);
  for (const x of [-2.4, 2.4]) line(p, 0, T.BARK_D, [[x, 0.15], [x, -1.15]], 0.16, 0.1);
  shape(p, 1, T.BARK_L, [[-3.4, -1.05], [-3.4, -1.7], [3.4, -1.7], [3.4, -1.05]], 0.16);
  shape(p, 2, T.BARK, [[-2.8, -1.7], [-2.8, -2.15], [2.8, -2.15], [2.8, -1.7]], 0.12);
  for (const x of [-1.5, 0.1, 1.6]) {
    shape(p, 3, T.THATCH, oval(x, -2.55, 0.72, 0.42, 9), 0.12);
    p.add(4, T.THATCH_D, oval(x + 0.15, -2.5, 0.28, 0.16, 7));
  }
  withy(p, -3.6, 0.2);
}

// Hohe gelbe Schwertlilien im Ried.
function irisBeds(p) {
  const groups = [[-5.2, 0.2], [-1.4, -0.6], [2.8, 0.4], [5.6, -0.3]];
  for (const [gx, gy] of groups) {
    for (let i = 0; i < 3; i++) {
      const x = gx + (i - 1) * 0.7, h = 2.6 + (i % 2) * 0.5;
      line(p, 0, T.LEAF_D, [[x, gy], [x + 0.12, gy - h]], 0.22, 0.08);
      shape(p, 2, T.GOLD, [[x - 0.55, gy - h + 0.2], [x, gy - h - 0.7], [x + 0.55, gy - h + 0.15], [x, gy - h + 0.35]], 0.12);
    }
  }
}

// Wachhaus aus dunklem Holz an der Furt.
function fordWatch(p) {
  tufts(p, 0, 0.3, 4.5, 0.8);
  shape(p, 0, T.BARK, [[-3.6,0],[-3.6,-3.4],[3.2,-3.4],[3.6,0]], 0.28);
  p.add(2, T.BARK_D, [[0.4,0],[0.6,-3.4],[3.2,-3.4],[3.6,0]]);
  shape(p, 3, T.BARK_D, [[-4.2,-3.2],[0,-6.1],[4.2,-3.2]], 0.24);
  p.add(5, T.THATCH, [[-3.4,-3.4],[0,-5.6],[0.2,-5.2],[-3.1,-3.2]]);
  p.add(4, T.INK, [[-0.7,0],[-0.7,-1.9],[0.55,-1.9],[0.55,0]]);
  p.add(6, T.WINDOW, [[1.5,-1.5],[1.5,-2.4],[2.4,-2.4],[2.4,-1.5]]);
  line(p, 4, T.BARK_L, [[-2.6,-0.4],[-2.6,-3.1]], 0.16);
}

// Niedriges Holzhaus mit Strohdach am Waldrand.
function rhosgobel(p) {
  tufts(p, 0, 0.4, 6, 1);
  shape(p, 0, T.BARK, [[-4.8,0],[-4.8,-3.3],[4.4,-3.3],[4.8,0]], 0.28);
  p.add(2, T.BARK_D, [[0.6,0],[0.8,-3.3],[4.4,-3.3],[4.8,0]]);
  shape(p, 3, T.THATCH, [[-5.6,-3],[0,-6.6],[5.6,-3]], 0.24);
  p.add(5, T.THATCH_D, [[0,-6.4],[5.2,-3.1],[4.4,-3],[0,-5.8]]);
  p.add(4, T.INK, [[-0.75,0],[-0.75,-2],[0.7,-2],[0.7,0]]);
  p.add(6, T.WINDOW, [[-3.2,-1.3],[-3.2,-2.3],[-2.1,-2.3],[-2.1,-1.3]]);
  line(p, 4, T.BARK_L, [[-3.6,-0.2],[-3.6,-3]], 0.16);
  line(p, 4, T.BARK_L, [[2.8,-0.2],[2.8,-3]], 0.16);
}

// Weißes Bündel an einem Ast.
function silkBundle(p) {
  line(p, 0, T.BARK_L, [[-6,-8],[0,-7.2],[6,-8.1]], 1.2, 0.4);
  line(p, 1, T.WHITE, [[0,-7.2],[0,-4.6]], 0.32);
  shape(p, 2, T.WHITE_D, oval(0, -3.2, 1.5, 2.1, 10), 0.22);
  line(p, 4, T.WHITE, [[-1.1,-3.6],[1.1,-2.6]], 0.18);
}

// Weißer Hirsch im Schritt: geschwungener Hals, Brust, Geweih mit Enden.
function whiteDeer(p) {
  tufts(p, 0, 0.25, 6.2, 0.85, T.LEAF_D);
  p.add(0, T.SHADOW, oval(0.05, 0.12, 4.6, 0.32, 10));
  const far = T.WHITE_D, coat = T.WHITE, ink = 0.055;
  shape(p, 1, far, limb([[-2.05, -3.55, 0.5], [-2.55, -2.05, 0.24], [-2.2, -0.7, 0.16], [-2.55, 0.06, 0.2]]), ink);
  shape(p, 1, far, limb([[1.45, -3.25, 0.42], [2.05, -1.85, 0.22], [1.7, -0.65, 0.15], [2.1, 0.06, 0.18]]), ink);
  shape(p, 2, coat, limb([[-1.5, -3.7, 0.55], [-1.05, -2.1, 0.26], [-1.5, -0.75, 0.17], [-1.15, 0.06, 0.2]]), ink);
  shape(p, 2, coat, limb([[1.05, -3.4, 0.46], [0.55, -1.9, 0.23], [1.05, -0.7, 0.16], [0.7, 0.06, 0.18]]), ink);
  shape(p, 3, coat, chaikin([
    [-3.35, -3.25], [-3.05, -4.35], [-1.55, -4.7], [0.35, -4.55], [1.35, -4.75],
    [1.55, -5.55], [1.95, -6.35], [2.55, -6.75], [3.35, -6.5], [3.55, -6.15],
    [3.05, -5.95], [2.45, -5.7], [2.05, -5.05], [1.75, -4.05], [1.2, -3.25],
    [-0.15, -3.0], [-1.85, -3.1], [-3.05, -3.3],
  ], 2), ink);
  p.add(4, T.WHITE_D, chaikin([[0.85, -4.45], [1.55, -4.05], [1.5, -3.3], [0.7, -3.2], [0.4, -3.9]], 1));
  p.add(4, T.WHITE_D, chaikin([[-3.15, -3.55], [-2.55, -4.15], [-1.7, -3.85], [-2.35, -3.25]], 1));
  shape(p, 5, coat, [[2.2, -6.6], [2.05, -7.25], [2.55, -6.85]], 0.04);
  line(p, 6, T.BARK, [[2.35, -6.7], [1.7, -8.05], [0.85, -7.7]], 0.1, 0.04);
  line(p, 6, T.BARK, [[1.85, -7.55], [1.35, -8.45]], 0.065, 0.028);
  line(p, 6, T.BARK, [[1.55, -7.9], [0.95, -8.55]], 0.055, 0.022);
  line(p, 6, T.BARK, [[2.15, -7.35], [2.55, -8.25]], 0.06, 0.025);
  line(p, 6, T.BARK, [[2.7, -6.6], [3.45, -8.0], [4.35, -7.6]], 0.1, 0.04);
  line(p, 6, T.BARK, [[3.25, -7.5], [3.75, -8.4]], 0.065, 0.028);
  line(p, 6, T.BARK, [[3.55, -7.85], [4.15, -8.5]], 0.055, 0.022);
  line(p, 6, T.BARK, [[3.05, -7.3], [2.7, -8.2]], 0.06, 0.025);
  p.add(1, T.LEAF_D, oval(-3.7, 0.38, 0.2, 0.1, 6));
  p.add(1, T.LEAF_D, oval(-4.45, 0.55, 0.16, 0.09, 6));
}

// Dunkles Boot am Waldfluss, ohne eigenen Teich.
function elfBoat(p) {
  hull(p, 0, 0.15, 8.4, 1.45, T.BARK_D, T.INK, T.BARK);
  line(p, 6, T.BARK_L, [[0.3, -0.35], [0.15, -2.35]], 0.12, 0.06);
}

// Ein Feuer mit Glut, vier sitzende Gestalten im Kreis, Lichtschein.
function elfFires(p) {
  p.add(0, T.GLOW, oval(0.05, -0.35, 1.15, 0.7, 10));
  line(p, 1, T.BARK_D, [[-0.7, 0.18], [0.15, -0.05], [0.75, 0.2]], 0.1, 0.05);
  line(p, 1, T.BARK, [[-0.45, 0.28], [0.55, 0.08]], 0.08, 0.04);
  p.add(2, T.LAVA, oval(0.05, 0.02, 0.42, 0.18, 8));
  shape(p, 3, T.LAVA, [[-0.22, 0.12], [-0.08, -0.95], [0.12, -0.28], [0.28, -1.15], [0.34, 0.12]], 0.05);
  p.add(4, T.LAVA_H, [[-0.06, 0.04], [0.04, -0.62], [0.16, 0.04]]);
  p.add(4, T.LAVA_H, oval(-0.18, 0.08, 0.1, 0.06, 6));
  const sit = (x, y, face, s) => {
    line(p, 5, T.MIRK_D, [[x - 0.12 * face, y - 0.05], [x - 0.55 * face * s, y + 0.22]], 0.09, 0.045);
    shape(p, 6, T.MIRK_D, chaikin([
      [x - 0.4 * s, y], [x - 0.36 * s, y - 0.85 * s], [x - 0.12 * s, y - 1.2 * s],
      [x + 0.28 * s, y - 1.15 * s], [x + 0.4 * s, y - 0.7 * s], [x + 0.34 * s, y],
    ], 1), 0.045);
    shape(p, 7, T.MIRK_D, chaikin([
      [x - 0.16 * s, y - 1.15 * s], [x - 0.14 * s, y - 1.55 * s], [x + 0.12 * s, y - 1.58 * s],
      [x + 0.18 * s, y - 1.18 * s],
    ], 1), 0.04);
    line(p, 7, T.MIRK_D, [[x + 0.1 * face * s, y - 0.95 * s], [x + 0.42 * face * s, y - 0.55 * s]], 0.06, 0.03);
  };
  sit(-2.05, 0.2, 1, 1.05);
  sit(-0.25, -1.7, 1, 0.95);
  sit(2.1, -0.15, -1, 1.0);
  sit(0.35, 1.65, -1, 0.92);
}

// Steintor im Hang, davor ein Fass.
function cellarDoor(p) {
  tufts(p, 0, 0.3, 4, 0.7);
  shape(p, 0, T.STONE, [[-3.6,0],[-3.4,-4.6],[3.2,-4.8],[3.6,0]], 0.28);
  p.add(2, T.ROCK_D, [[0.5,0],[0.6,-4.7],[3.2,-4.8],[3.6,0]]);
  shape(p, 3, T.STONE_L, [[-3.8,-4.4],[0,-5.6],[3.8,-4.5],[3.2,-4.1],[-3.2,-4]], 0.18);
  shape(p, 4, T.INK, [[-1.35,0],[-1.35,-3.2],[1.25,-3.2],[1.25,0]], 0.18);
  line(p, 5, T.BARK, [[-1.2,-1.5],[1.1,-1.5]], 0.16);
  shape(p, 6, T.BARK, oval(2.7, -0.75, 1.2, 0.72, 10), 0.18);
  p.add(8, T.BARK_D, oval(3.05, -0.7, 0.45, 0.55, 8));
  line(p, 7, T.BARK_L, [[1.7,-0.75],[3.6,-0.75]], 0.14);
}

// Leere Fässer mit Dauben und Reifen, treibend auf dem Waldfluss.
function floatingBarrel(p) {
  const barrel = (x, y, s, tone) => {
    shape(p, 0, tone, [
      [x - 1.55 * s, y - 0.55 * s], [x - 1.15 * s, y - 0.85 * s], [x + 1.15 * s, y - 0.85 * s],
      [x + 1.55 * s, y - 0.55 * s], [x + 1.55 * s, y + 0.15 * s], [x + 1.15 * s, y + 0.42 * s],
      [x - 1.15 * s, y + 0.42 * s], [x - 1.55 * s, y + 0.15 * s],
    ], 0.1);
    p.add(1, T.BARK_L, oval(x - 1.35 * s, y - 0.2 * s, 0.28 * s, 0.48 * s, 8));
    p.add(2, T.BARK_D, [[x + 0.2 * s, y - 0.8 * s], [x + 1.15 * s, y - 0.8 * s], [x + 1.5 * s, y - 0.5 * s], [x + 1.5 * s, y + 0.12 * s], [x + 1.1 * s, y + 0.38 * s], [x + 0.25 * s, y + 0.38 * s]]);
    for (const dx of [-0.7, -0.25, 0.2, 0.65]) line(p, 3, T.BARK_D, [[x + dx * s, y - 0.78 * s], [x + dx * s, y + 0.32 * s]], 0.05, 0.03);
    line(p, 4, T.ROCK_D, [[x - 1.35 * s, y - 0.42 * s], [x + 1.35 * s, y - 0.42 * s]], 0.08, 0.05);
    line(p, 4, T.ROCK_D, [[x - 1.4 * s, y + 0.02 * s], [x + 1.4 * s, y + 0.02 * s]], 0.08, 0.05);
    p.add(5, T.FOAM, oval(x - 1.5 * s, y + 0.32 * s, 0.32 * s, 0.1 * s, 6));
  };
  barrel(-2.5, 0.2, 1, T.BARK);
  barrel(0.5, -0.15, 1.08, T.BARK_D);
  barrel(3.15, 0.25, 0.86, T.BARK);
}

// Dunkle Schar vor der Feste: gehende Gestalten, Speere, zerfetztes Zeichen, Rauch.
function dolSally(p) {
  tufts(p, 0, 0.3, 6.5, 0.7, T.LEAF_D);
  const figure = (x, y, h, stride, banner) => {
    line(p, 1, T.TOWER_D, [[x - 0.15, y - h * 0.42], [x - 0.35 - stride, y]], 0.16, 0.08);
    line(p, 1, T.TOWER_D, [[x + 0.12, y - h * 0.42], [x + 0.4 + stride, y]], 0.16, 0.08);
    shape(p, 2, T.TOWER_D, [[x - 0.38, y - h * 0.4], [x - 0.28, y - h * 0.78], [x + 0.32, y - h * 0.78], [x + 0.4, y - h * 0.4]], 0.07);
    shape(p, 3, T.INK, oval(x + 0.02, y - h * 0.9, 0.22, 0.26, 7), 0.05);
    line(p, 4, T.BARK_D, [[x + 0.28, y - h * 0.35], [x + 0.55, y - h - 0.55]], 0.08, 0.04);
    if (banner) shape(p, 5, T.TOWER_M, [[x + 0.55, y - h - 0.45], [x + 1.9, y - h - 0.05], [x + 0.55, y - h + 0.35]], 0.06);
  };
  figure(-3.6, 0.15, 3.0, 0.15, false);
  figure(-1.3, -0.1, 3.35, -0.1, true);
  figure(1.2, 0.2, 2.9, 0.2, false);
  figure(3.4, 0.05, 2.6, -0.05, false);
  p.add(6, T.SMOKE, oval(-0.4, -5.5, 2.4, 0.95, 10));
  p.add(7, T.SMOKE, oval(1.5, -6.3, 1.5, 0.65, 9));
}

// Gesprengte Kette mit einzelnen Gliedern an einem geborstenen Pfahl.
function brokenChain(p) {
  rubble(p, 0, 0.3, 4.2, 7, MAT.stone);
  shape(p, 1, T.ROCK_D, [[-0.55, 0.1], [-0.45, -3.4], [0.35, -3.6], [0.55, 0.1]], 0.1);
  line(p, 2, T.INK, [[-0.2, -3.2], [0.15, -2.4]], 0.08, 0.04);
  for (let i = 0; i < 5; i++) {
    const x = 0.55 + i * 0.85, y = -2.55 + i * 0.42;
    shape(p, 3, T.ROCK_D, oval(x, y, 0.42, 0.26, 10), 0.07);
    p.add(4, T.STONE, oval(x, y, 0.22, 0.12, 8));
  }
  line(p, 5, T.STONE, [[4.5, -0.55], [5.4, -1.2]], 0.12, 0.06);
}

// Schmale Tür in der Felswand, Schlüsselstein darüber.
function secretDoor(p) {
  rubble(p, 0, 0.4, 5.5, 10, MAT.stone);
  shape(p, 1, T.ROCK_M, [[-4.6,0.2],[-3.2,-3.4],[-0.4,-4.6],[2.8,-3.2],[4.6,0.3]], 0.26);
  p.add(3, T.ROCK_D, [[0.4,0],[1.2,-3.4],[2.8,-3.2],[4.6,0.3]]);
  shape(p, 4, T.STONE, [[-1.6,-0.2],[-1.2,-2.2],[1.4,-2],[1.7,-0.1]], 0.18);
  p.add(6, T.INK, oval(0.2, -1.1, 0.2, 0.2, 6));
  shape(p, 5, T.STONE_L, [[-2.4,-0.4],[-1.6,-1.5],[-0.6,-0.6]], 0.14);
}

// Drossel auf einem Stein: Kopf, Brust, Flügel, Schwanz und Beine.
function thrush(p) {
  rubble(p, 0.2, 0.3, 3.4, 6, MAT.stone);
  shape(p, 1, T.STONE, [[-2.4, 0.15], [-1.8, -0.85], [1.6, -0.95], [2.5, -0.15], [1.4, 0.35], [-1.6, 0.3]], 0.12);
  p.add(2, T.ROCK_D, [[0.4, 0.2], [0.8, -0.85], [1.6, -0.95], [2.5, -0.15], [1.4, 0.35]]);
  line(p, 3, T.BARK_D, [[-0.05, -1.15], [-0.25, -0.2]], 0.07, 0.04);
  line(p, 3, T.BARK_D, [[0.4, -1.1], [0.6, -0.15]], 0.07, 0.04);
  shape(p, 4, T.BARK, chaikin([
    [-1.85, -1.25], [-2.15, -1.7], [-1.55, -1.95], [-0.85, -1.7],
    [-0.15, -2.15], [0.35, -2.85], [0.95, -3.05], [1.35, -2.65],
    [1.15, -2.15], [0.55, -1.85], [0.85, -1.25], [0.25, -1.05],
    [-0.55, -1.15], [-1.15, -1.05],
  ], 1), 0.08);
  p.add(5, T.THATCH, chaikin([[-0.15, -1.85], [0.25, -2.35], [0.7, -2.15], [0.45, -1.55], [-0.05, -1.45]], 1));
  p.add(6, T.BARK_D, chaikin([[-0.35, -2.05], [0.15, -2.55], [0.55, -2.25], [0.15, -1.85]], 1));
  shape(p, 7, T.THATCH_D, [[1.2, -2.75], [1.95, -2.5], [1.25, -2.3]], 0.06);
  p.add(5, T.STONE_L, oval(-1.55, -0.85, 0.28, 0.18, 7));
}

// Rabe auf einem Felszacken: Kopf, Brust, angelegter Flügel, Schwanz, Beine.
function raven(p) {
  shape(p, 0, T.ROCK_M, [[-2.6, 0.1], [-1.8, -1.7], [1.5, -1.55], [2.7, 0.05], [1.2, 0.4], [-1.5, 0.35]], 0.12);
  p.add(2, T.ROCK_D, [[0.3, 0.2], [0.7, -1.5], [1.5, -1.55], [2.7, 0.05], [1.2, 0.4]]);
  line(p, 3, T.INK, [[-0.05, -1.7], [-0.3, -0.25]], 0.08, 0.04);
  line(p, 3, T.INK, [[0.45, -1.65], [0.7, -0.2]], 0.08, 0.04);
  shape(p, 4, T.INK, chaikin([
    [-2.15, -1.75], [-2.55, -2.35], [-1.85, -2.65], [-1.05, -2.35],
    [-0.25, -2.85], [0.25, -3.65], [0.95, -3.9], [1.45, -3.4],
    [1.2, -2.8], [0.55, -2.45], [0.9, -1.75], [0.25, -1.5],
    [-0.65, -1.6], [-1.35, -1.5],
  ], 1), 0.08);
  p.add(5, T.TOWER_D, chaikin([[-0.35, -2.45], [0.15, -3.05], [0.7, -2.75], [0.4, -2.05], [-0.15, -1.95]], 1));
  p.add(6, T.INK, chaikin([[-0.55, -2.7], [0.05, -3.25], [0.55, -2.9], [0.1, -2.4]], 1));
  shape(p, 7, T.TOWER_D, [[1.3, -3.5], [2.25, -3.2], [1.35, -2.95]], 0.06);
}

// Verwitterte Schilde am Pfahl, einer liegt im Gras.
function shieldPost(p) {
  tufts(p, 0, 0.25, 4.2, 0.8);
  line(p, 0, T.BARK_D, [[-0.2, 0.1], [0.1, -4.8]], 0.28, 0.16);
  shape(p, 1, T.ROOF_B, oval(-1.15, -2.7, 1.05, 1.25, 10), 0.14);
  shape(p, 1, T.ROOF_R, oval(1.2, -2.15, 0.95, 1.15, 10), 0.14);
  p.add(3, T.GOLD_D, oval(-1.15, -2.7, 0.22, 0.22, 6));
  shape(p, 2, T.ROOF_RD, oval(2.5, 0.15, 1.15, 0.42, 9), 0.1);
  withy(p, 0.15, 0.05);
}

// Lastkahn mit gebogenem Rumpf, Fässern, Ballen und Rahsegel.
function barge(p) {
  shape(p, 0, T.BARK_D, chaikin([
    [-3.3, -0.15], [-3.45, -0.95], [-2.7, -0.7], [-1.2, -0.55], [0.8, -0.58],
    [2.5, -0.72], [3.35, -1.15], [3.55, -0.35], [3.15, 0.15], [1.4, 0.38],
    [-0.6, 0.42], [-2.5, 0.22], [-3.25, -0.02],
  ], 2), 0.1);
  p.add(1, T.INK, chaikin([[0.6, -0.4], [2.6, -0.55], [3.15, -0.15], [2.4, 0.22], [0.8, 0.18]], 1));
  p.add(2, T.BARK, chaikin([
    [-2.7, -0.62], [-0.8, -0.42], [1.2, -0.45], [2.6, -0.62], [2.85, -0.95],
    [2.2, -0.55], [0.4, -0.28], [-1.4, -0.25], [-2.6, -0.4],
  ], 1));
  line(p, 3, T.INK, [[-2.8, -0.28], [2.6, -0.32]], 0.04, 0.025);
  line(p, 3, T.INK, [[-2.7, -0.02], [2.5, -0.05]], 0.035, 0.02);
  const barrel = (x, y) => {
    shape(p, 4, T.BARK, chaikin([
      [x - 0.32, y], [x - 0.42, y - 0.4], [x - 0.3, y - 0.82], [x + 0.3, y - 0.82], [x + 0.42, y - 0.4], [x + 0.32, y],
    ], 1), 0.07);
    p.add(5, T.BARK_D, chaikin([[x + 0.04, y], [x + 0.1, y - 0.78], [x + 0.38, y - 0.4], [x + 0.3, y]], 1));
    line(p, 6, T.INK, [[x - 0.36, y - 0.28], [x + 0.36, y - 0.28]], 0.04, 0.025);
    line(p, 6, T.INK, [[x - 0.34, y - 0.58], [x + 0.34, y - 0.58]], 0.035, 0.02);
  };
  barrel(-1.7, -0.35);
  barrel(-0.7, -0.32);
  shape(p, 4, T.THATCH_D, chaikin([[0.15, -0.35], [0.05, -0.95], [0.45, -1.2], [1.15, -1.15], [1.4, -0.7], [1.25, -0.32]], 1), 0.07);
  line(p, 5, T.BARK, [[0.35, -0.85], [1.15, -0.8]], 0.04, 0.025);
  shape(p, 4, T.THATCH, chaikin([[1.45, -0.32], [1.4, -0.85], [1.85, -1.05], [2.35, -0.85], [2.3, -0.3]], 1), 0.07);
  line(p, 7, T.BARK, [[0.15, -0.7], [0.2, -2.85]], 0.1, 0.05);
  line(p, 7, T.BARK_D, [[-0.85, -2.55], [1.25, -2.55]], 0.07, 0.04);
  shape(p, 8, T.WHITE_D, [[-0.8, -2.5], [1.2, -2.5], [1.15, -1.35], [-0.75, -1.35]], 0.08);
  p.add(9, T.FOAM, oval(0, 0.38, 1.8, 0.1, 7));
}

// Mächtiger Brustkorb und langer Schädel, halb unter Wasser, dunkler Ton.
function dragonBones(p) {
  line(p, 0, T.ROCK_D, [[-6.6, -2.7], [-3.8, -3.05], [-0.8, -2.7]], 0.34, 0.18);
  const rib = (x, bow) => {
    shape(p, 1, T.ROCK_M, limb([
      [x, -2.7, 0.3], [x - bow, -1.55, 0.22], [x - bow * 0.55, -0.35, 0.16], [x + 0.05, 0.45, 0.12],
    ]), 0.045);
  };
  rib(-5.85, 0.7);
  rib(-4.7, 0.95);
  rib(-3.55, 1.1);
  rib(-2.4, 1.0);
  rib(-1.3, 0.75);
  shape(p, 2, T.ROCK_D, [
    [-0.45, -2.45], [0.45, -3.15], [1.55, -2.45], [2.15, -3.05], [2.85, -2.35],
    [4.4, -2.15], [6.3, -1.75], [8.2, -1.15], [9.55, -0.45], [9.85, 0.05],
    [8.9, 0.2], [7.2, -0.05], [5.6, 0.15], [3.8, -0.05], [2.2, -0.45],
    [0.7, -0.95], [-0.25, -1.5],
  ], 0.08);
  line(p, 3, T.ROCK_M, [[1.7, -2.25], [3.6, -2.05], [5.8, -1.65], [7.9, -1.05], [9.1, -0.4]], 0.1, 0.05);
  p.add(4, T.INK, [[5.85, -1.5], [6.55, -1.65], [6.7, -1.2], [6.0, -1.1]]);
  line(p, 3, T.ROCK_D, [[4.8, 0.05], [6.9, 0.7], [9.15, 0.2]], 0.12, 0.055);
  line(p, 3, T.ROCK_M, [[2.3, -2.95], [2.7, -3.55], [3.15, -2.85]], 0.1, 0.04);
  line(p, 2, T.ROCK_M, [[-2.15, -2.9], [-3.45, -4.25], [-1.05, -3.65]], 0.15, 0.065);
  line(p, 5, T.FOAM, [[-5.9, 0.3], [-2.4, 0.5], [1.4, 0.35], [5.6, 0.48]], 0.07, 0.035);
}

// Verlassener Stollenmund mit Geröll.
function greyAdit(p) {
  rubble(p, 0, 0.4, 4.5, 7, MAT.stone);
  shape(p, 1, T.ROCK_M, [[-4.4,0.3],[-3.6,-3.8],[3.4,-4],[4.4,0.3]], 0.28);
  p.add(3, T.ROCK_D, [[0.6,0.2],[0.8,-3.9],[3.4,-4],[4.4,0.3]]);
  shape(p, 4, T.BARK_D, [[-2.3,0],[-2.3,-2.8],[2.2,-2.8],[2.2,0]], 0.2);
  shape(p, 5, T.INK, [[-1.5,0],[-1.5,-2.3],[1.4,-2.3],[1.4,0]], 0.16);
  line(p, 6, T.BARK, [[-2.1,-1.3],[2,-1.3]], 0.16);
  line(p, 6, T.BARK_L, [[-2.3,-2.8],[2.2,-2.8]], 0.18);
}

// Karren mit Eisenbeschlag.
function ironCart(p) {
  shape(p, 0, T.BARK, [[-3.2,-1.1],[3.2,-1.1],[2.8,-2.6],[-2.8,-2.6]], 0.22);
  shape(p, 2, T.ROCK_D, oval(-1.8, -0.3, 0.85, 0.85, 10), 0.18);
  shape(p, 2, T.ROCK_D, oval(1.8, -0.3, 0.85, 0.85, 10), 0.18);
  line(p, 4, T.STONE, [[-3.2,-1.8],[3.2,-1.8]], 0.2);
  line(p, 3, T.BARK_D, [[3.2,-1.6],[4.6,-2.4]], 0.22);
}

// Niedriger Steinwall, von dürrem Gras überwachsen.
function gardenWall(p) {
  tufts(p, 0, 0.3, 6, 0.8, T.LEAF_Y);
  shape(p, 1, T.STONE, [[-6,0],[-5.6,-1.3],[-1,-1.1],[-0.4,-1.6],[2.2,-1],[5.6,-1.4],[6,0]], 0.22);
  p.add(3, T.MOSS, [[-3.2,-0.2],[-2.4,-1],[ -1.2,-0.3]]);
  line(p, 4, T.LEAF_Y, [[2.4,-0.2],[2.8,-1.8]], 0.16);
}

// Streu: Schilf, Male, Klee, Fäden, Treibholz, Halde, dürre Halme.
function reeds(p, v) {
  for (let i = 0; i < 4 + v % 3; i++) {
    const x = (i - 2) * 0.7;
    line(p, 0, T.LEAF_D, [[x,0.2],[x+0.3,-2.4-(i%2)]], 0.22, 0.08);
    p.add(1, T.THATCH_D, oval(x+0.3, -2.6-(i%2), 0.18, 0.45, 6));
  }
}
function screeMark(p, v) {
  rubble(p, 0, 0.2, 2.2, 4 + v % 3, MAT.stone);
  line(p, 2, T.INK, [[-1.2,-0.2],[1.1,-0.8]], 0.16);
}
function clover(p, v) {
  for (let i = 0; i < 4 + v % 2; i++) {
    const x = (i - 1.6) * 0.7 + (v % 3) * 0.05, y = -0.08 - (i % 2) * 0.12;
    for (const a of [0.4, 2.3, 4.2]) {
      p.add(1, i % 2 ? T.LEAF_M : T.LEAF_D, oval(x + Math.cos(a) * 0.16, y + Math.sin(a) * 0.1, 0.18, 0.12, 6));
    }
  }
}
function silkBits(p, v) {
  line(p, 0, T.WHITE, [[-1.6,-0.2],[0.2,-1.4-v%2],[1.8,-0.4]], 0.16, 0.08);
  line(p, 1, T.WHITE_D, [[-0.8,-0.6],[0.6,-0.1]], 0.12);
}
function driftwood(p, v) {
  line(p, 0, T.BARK, [[-1.15, 0.05], [1.05, -0.15 - (v % 2) * 0.1]], 0.28, 0.14);
  line(p, 1, T.BARK_L, [[-0.7, -0.05], [0.35, -0.18]], 0.08);
}
function oreHeap(p, v) {
  shape(p, 0, T.ROCK_D, [[-2.2,0],[-1.2,-1.3],[0.4,-1.6],[2.1,-0.7],[1.8,0]], 0.2);
  p.add(2, T.STONE, [[-0.6,-0.4],[0.2,-1.1],[1.1,-0.5]]);
  if (v % 2) p.add(3, T.GOLD_D, oval(0.3, -0.7, 0.25, 0.16, 6));
}
function dryStalks(p, v) {
  for (let i = 0; i < 4; i++) line(p, 0, T.LEAF_Y, [[(i-1.5)*0.6,0],[(i-1.5)*0.6+0.2,-1.6-(i%2)]], 0.16, 0.06);
}


// Ein dunkler Gipfel, dessen Umriss Schulter und erhobenen Arm andeutet.
function stoneGiants(p) {
  rubble(p, 0.2, 0.8, 8.5, 14, MAT.stone);
  shape(p, 1, T.ROCK_D, [
    [-9.2, 0.6], [-8.6, -4.2], [-7.2, -8.4], [-5.4, -11.2], [-3.2, -12.6],
    [-1.4, -12.2], [0.2, -13.8], [1.6, -16.4], [3.4, -17.6], [4.6, -16.2],
    [3.8, -13.6], [4.8, -11.4], [6.6, -9.2], [8.4, -5.6], [9.2, -1.4], [8.6, 0.7],
  ], 0.14);
  p.add(3, T.ROCK_M, [[-6.4, -7.6], [-4.2, -11.4], [-1.6, -11.8], [-2.8, -8.2], [-5.2, -5.4]]);
  p.add(3, T.INK, [[1.8, -12.8], [3.2, -16.6], [4.2, -15.8], [3.2, -12.4], [4.4, -10.2], [2.6, -10.6]]);
  p.add(4, T.ROCK_D, [[4.2, -8.4], [6.8, -5.2], [7.6, -1.2], [5.4, -2.4], [4.6, -6.2]]);
  line(p, 5, T.INK, [[-4.8, -9.4], [-2.2, -8.2]], 0.1, 0.04);
  line(p, 5, T.INK, [[-3.6, -6.2], [-1.4, -5.4]], 0.08, 0.03);
  shape(p, 6, T.ROCK_M, [[5.6, -18.8], [7.4, -19.6], [8.6, -18.2], [7.8, -16.8], [6.0, -17.0]], 0.1);
  p.add(7, T.ROCK_D, [[7.0, -19.2], [8.4, -18.2], [7.6, -17.2], [6.6, -17.8]]);
  for (const [x, y, r] of [[2.2, -1.2, 0.55], [3.6, -0.4, 0.4], [0.8, -0.2, 0.35], [4.8, -1.6, 0.3], [-1.4, 0.1, 0.45]]) {
    shape(p, 8, T.ROCK_D, oval(x, y, r, r * 0.55, 7), 0.08);
  }
}
function whiteStones(p) {
  for (const [x,y,r] of [[-2.4,0,0.7],[-0.6,-0.3,0.55],[1.2,0.1,0.65],[2.6,-0.2,0.45]]) {
    shape(p, 0, T.WHITE, oval(x, y-0.3, r, r*0.55, 8), 0.16);
  }
}

export const DETAILS = [
  {
    id: "rhovanion-feuerdrache", x: 4470, y: 716, stage: 1, scale: 1.1, up: 22, down: 7.5, half: 30.5, clear: true, on: "any",
    name_de: "Schläfer in der Dürren Heide", name_en: "Sleeper on the Withered Heath",
    text_de: "In der Dürren Heide zwischen den letzten Ausläufern der Grauen Berge brüteten einst die Drachen. Einige leben noch, doch in keinem brennt das alte Feuer heiß genug für einen Ring der Macht.",
    text_en: "On the Withered Heath, between the last spurs of the Grey Mountains, dragons once bred. A few still live, but none holds the old fire that could melt a Ring of Power.",
    canon: "buch", source: "Der Hobbit, Kapitel 1; Der Herr der Ringe, Buch I, Kapitel 2", draw: heathDragon,
  },
  {
    id: "rhovanion-kaltdrache", x: 4226, y: 666, stage: 1, scale: 1.1, up: 23, down: 7.5, half: 30.5, clear: true, on: "any",
    name_de: "Kaltdrache vor Dáins Tor", name_en: "Cold-drake at Dáin’s gate",
    text_de: "Vor den Toren seiner Halle in den Grauen Bergen erschlug ein großer Kaltdrache König Dáin I. und seinen Sohn Frór. Danach verließ Durins Volk das Gebirge.",
    text_en: "Before the doors of his hall in the Grey Mountains a great cold-drake slew King Dáin I and his son Frór. After that Durin’s Folk left these mountains.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A III", draw: coldDrake,
  },
  {
    id: "rhovanion-scatha", x: 4014, y: 790, stage: 1, scale: 1.05, up: 18.5, down: 6.5, half: 30.5, clear: true, on: "any",
    name_de: "Scathas Gebein", name_en: "Bones of Scatha",
    text_de: "Der große Lindwurm Scatha hauste in den Grauen Bergen, bis Fram ihn erschlug. Um den Hort stritt Fram mit den Zwergen. Aus ihm stammt das Horn, das Éowyn später Merry schenkt.",
    text_en: "The great worm Scatha haunted the Grey Mountains until Fram slew him. Fram and the Dwarves quarrelled over the hoard. From it came the horn that Éowyn later gave to Merry.",
    canon: "buch", source: "Der Herr der Ringe, Anhang A II; Buch VI, Kapitel 6", draw: scathaBones,
  },
  {
    id: "rhovanion-adler", x: 3870, y: 996, stage: 1, scale: .64, up: 12, down: 1, half: 13,
    name_de: "Adler im Aufwind", name_en: "Eagle on the updraft",
    text_de: "Von den Osthängen spähen große Adler ins Tal. Einst holten sie Thorins Schar aus den brennenden Wipfeln. Weiter östlich liegt der Carrock.",
    text_en: "Great eagles watch the valley from the eastern slopes of the Misty Mountains. Once they carried Thorin’s company out of the burning treetops.",
    canon: "buch", source: "Der Hobbit, Kapitel 6", draw: eagle,
  },
  {
    id: "rhovanion-pony", x: 3991, y: 1011, stage: 3, scale: .42, up: 14, down: 2.5, half: 14,
    name_de: "Beorns Ponys", name_en: "Beorn’s ponies",
    text_de: "Beorn lieh Ponys für den Weg zum Düsterwald. Am Waldrand mussten die Tiere umkehren. Dahinter beginnt der Elbenpfad.",
    text_en: "Beorn lent the travellers ponies for the journey to Mirkwood. At the forest edge they had to send the animals home.",
    canon: "buch", source: "Der Hobbit, Kapitel 7", draw: ponies,
  },
  {
    id: "rhovanion-flett", x: 3774, y: 1349, stage: 2, scale: .69, up: 22, down: 2, half: 8, clear: true,
    name_de: "Wachtflett", name_en: "Watch flet",
    text_de: "Am Rand von Lothlórien führt eine Strickleiter zu einem offenen Baumplatz. Von dort aus bewachen die Elben die Zugänge zum Wald.",
    text_en: "At the edge of Lothlórien a rope ladder leads to an open platform in the branches. From here the Elves guard the approaches to the wood.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 6", draw: flet,
  },
  {
    id: "rhovanion-spinne", x: 4130, y: 966, stage: 3, scale: .72, up: 22, down: 1, half: 13, clear: true,
    name_de: "Spinne am Seidenfaden", name_en: "Spider on a silk thread",
    text_de: "Abseits des Pfades jagen große Spinnen und hängen die Beute in die Äste. Wer weitergeht, sieht später die Feuer der Waldelben.",
    text_en: "Great spiders hunt away from the Elf-path. They wrap their prey in silk and hang it from the branches.",
    canon: "buch", source: "Der Hobbit, Kapitel 8", draw: spider,
  },
  {
    id: "rhovanion-spielzeug", x: 4349, y: 904, place: "Dale", stage: 4, scale: .46, up: 11, down: 1, half: 7,
    name_de: "Spielzeug aus Thal", name_en: "Toys from Dale",
    text_de: "Spielzeug aus Thal gelangte bis ins Auenland. Hier hat ein Händler zwei kleine Segelboote unter einem schlichten Schindeldach ausgestellt.",
    text_en: "Toys from Dale reached even the Shire. Here a trader displays two little sailing boats under a plain shingle roof.",
    canon: "frei", source: "Frei ergänzt: Stand und Boote; Spielzeug aus Thal: Der Herr der Ringe, Buch I, Kapitel 1", draw: toys,
  },
  {
    id: "rhovanion-durins-stein", x: 3735, y: 1323, stage: 3, scale: 0.74, up: 11, down: 2, half: 6, clear: true,
    name_de: "Durins Stein", name_en: "Durin's Stone",
    text_de: "Die geborstene Säule erinnert an Durin den Unsterblichen. Auf dem Weg aus Moria zeigte Gimli Frodo und Sam den Stein.",
    text_en: "The broken pillar commemorates Durin the Deathless. On the way out of Moria, Gimli showed the stone to Frodo and Sam.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 6", draw: durinsStone,
  },

  {
    id: "rhovanion-schneewall", x: 3634, y: 1170, stage: 1, scale: 1.35, up: 6.4, down: 1, half: 10, clear: true, days: [109, 113],
    name_de: "Schneewall am Rothorn", name_en: "Snow wall on the Redhorn",
    text_de: "Im Januar liegt tiefer Schnee auf dem Pass. Die Gefährten kommen nicht hinüber und kehren um.",
    text_en: "In January deep snow lies on the pass. The Company cannot cross and turns back.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 3", draw: snowWall,
  },
  {
    id: "rhovanion-durinsturm", x: 3709, y: 1344, stage: 2, scale: 0.9, up: 10, down: 1.5, half: 6, clear: true, days: [124, 400],
    name_de: "Geborstener Durinsturm", name_en: "Broken tower of Durin",
    text_de: "Auf dem Silbergipfel stand Durins Turm. Nach dem Kampf mit dem Balrog ist der Turm zerbrochen und die Treppe verschüttet.",
    text_en: "Durin’s Tower stood on the Silvertine. After the fight with the Balrog the tower is broken and the stair is choked.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 5", draw: brokenTower,
  },
  {
    id: "rhovanion-passhoehle", x: 3873, y: 1032, stage: 2, scale: 1.01, up: 7, down: 1, half: 7, clear: true,
    name_de: "Höhle am Pass", name_en: "Cave on the pass",
    text_de: "In einer trockenen Höhle suchte Thorins Schar Schutz vor dem Gewitter. In der Nacht öffnete sich ein Spalt, und Orks drangen ein.",
    text_en: "Thorin’s company sheltered from the storm in a dry cave. In the night a crack opened and goblins came in.",
    canon: "buch", source: "Der Hobbit, Kapitel 4", draw: passCave,
  },
  {
    id: "rhovanion-westtor-bruch", x: 3608, y: 1316, stage: 3, scale: 0.72, up: 8.2, down: 1.5, half: 6.6, clear: true, days: [112, 400], place: "West Gate", on: "any",
    name_de: "Zertrümmertes Westtor", name_en: "Broken West-gate",
    text_de: "Nach dem Angriff aus dem Wasser schlug der Wächter die Türen zu. Dahinter lagen Felsen und entwurzelte Bäume.",
    text_en: "After the attack from the water the Watcher slammed the doors. Behind them lay rocks and uprooted trees.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 4", draw: brokenDoors,
  },
  {
    id: "rhovanion-gundabad-spur", x: 3787, y: 791, stage: 3, scale: 1.15, up: 4, down: 1, half: 6, clear: true,
    name_de: "Spuren bei Gundabad", name_en: "Tracks near Gundabad",
    text_de: "Am Fuß des Gundabad liegen Wolfsspuren und ein zerbrochener Speer. Die genaue Stelle der Spur ist frei gewählt.",
    text_en: "Wolf tracks and a broken spear lie below Gundabad. The exact spot of the trace is freely chosen.",
    canon: "frei", source: "Frei ergänzt: Spuren; Gundabad und der Krieg: Der Hobbit, Kapitel 17", draw: wolfTracks,
  },
  {
    id: "rhovanion-cerin-amroth", x: 3802, y: 1302, stage: 1, scale: 1.01, up: 10.4, down: 1.5, half: 9.2, clear: true,
    name_de: "Cerin Amroth", name_en: "Cerin Amroth",
    text_de: "Auf dem Hügel stehen zwei Baumringe. Haldir führte Frodo und Sam auf das hohe Flett, von dem sie weit über Lórien sahen.",
    text_en: "Two rings of trees stand on the hill. Haldir led Frodo and Sam onto the high flet, from which they looked out across Lórien.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 6", draw: cerinAmroth,
  },
  {
    id: "rhovanion-erzkarren", x: 4696, y: 804, stage: 4, scale: 0.9, up: 4, down: 1, half: 5,
    name_de: "Karren der Eisenberge", name_en: "Cart of the Iron Hills",
    text_de: "Ein Karren mit Eisenbeschlag steht am Weg. Dass er den Zwergen der Eisenberge gehört, ist frei ergänzt.",
    text_en: "A cart with iron fittings stands by the road. That it belongs to the Dwarves of the Iron Hills is freely added.",
    canon: "frei", source: "Frei ergänzt: Karren; Eisenberge: Der Herr der Ringe, Anhang A", draw: ironCart,
  },
  {
    id: "rhovanion-schwanenschiff", x: 3875, y: 1394, stage: 2, scale: 1.01, up: 5.2, down: 1.2, half: 6.2, on: "water", clear: true, days: [145, 148],
    name_de: "Schwanenschiff", name_en: "Swan ship",
    text_de: "Zum Abschied kommt ein Schiff mit Schwanenhals den Fluss herab. Celeborn und Galadriel bringen den Gefährten Geschenke.",
    text_en: "At the farewell a ship with a swan neck comes down the river. Celeborn and Galadriel bring gifts to the Company.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 8", draw: swanShip,
  },
  {
    id: "rhovanion-celebrant-seil", x: 3794, y: 1358, stage: 4, scale: 1.01, up: 7.6, down: 1, half: 9.6, on: "water", days: [116, 146],
    name_de: "Seil über dem Celebrant", name_en: "Rope over the Celebrant",
    text_de: "Über den schnellen Celebrant spannten die Elben ein Seil. Die Gefährten gingen hinüber, einer nach dem anderen.",
    text_en: "The Elves stretched a rope across the swift Celebrant. The Company crossed one by one.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 6", draw: ropeSpan,
  },
  {
    id: "rhovanion-elbenboote", x: 3907, y: 1398, stage: 3, scale: 1.05, up: 3.6, down: 2.4, half: 7.4, on: "water", days: [145, 147],
    name_de: "Graue Elbenboote", name_en: "Grey Elven boats",
    text_de: "Am Anleger liegen drei schmale graue Boote. In ihnen fahren die Gefährten den Anduin hinab.",
    text_en: "Three narrow grey boats lie at the landing. In them the Company travels down the Anduin.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 8", draw: greyBoats,
  },

  {
    id: "rhovanion-carrock-stufen", x: 3970, y: 994, stage: 3, scale: 1, up: 10, down: 3, half: 5, place: "The Carrock", on: "any",
    name_de: "Stufen am Carrock", name_en: "Steps on the Carrock",
    text_de: "In den Felsen sind Stufen gehauen. Die Adler setzten Thorins Schar auf dem Stein ab. Von hier geht der Weg zu Beorns Hof.",
    text_en: "Steps are cut into the rock. The eagles set Thorin’s company down on the stone. From here the way leads to Beorn’s hall.",
    canon: "buch", source: "Der Hobbit, Kapitel 7", draw: placeMark,
  },
  {
    id: "rhovanion-biene", x: 4002, y: 1028, stage: 4, scale: 0.78, up: 5.2, down: 1.6, half: 8.2,
    name_de: "Beorns große Bienen", name_en: "Beorn’s great bees",
    text_de: "Über dem Klee bei Beorns Hof fliegen Bienen, größer als Hornissen. Ihr Honig steckt in fast allem, was er auftischt.",
    text_en: "Over the clover by Beorn’s hall fly bees larger than hornets. Their honey is in almost everything he serves.",
    canon: "buch", source: "Der Hobbit, Kapitel 7", draw: bigBee,
  },
  {
    id: "rhovanion-honigkuchen", x: 4006, y: 1020, stage: 4, scale: 0.9, up: 3.6, down: 1, half: 4.4,
    name_de: "Honigkuchen", name_en: "Honey cakes",
    text_de: "Beorn gab den Reisenden haltbare Kuchen mit, in denen Honig war. Ein Brett davon steht noch am Hof.",
    text_en: "Beorn gave the travellers lasting cakes made with honey. A board of them still stands by the hall.",
    canon: "buch", source: "Der Hobbit, Kapitel 7", draw: honeyCakes,
  },
  {
    id: "rhovanion-schwertel", x: 3942, y: 1148, stage: 1, scale: 1.01, up: 8, down: 1, half: 8,
    name_de: "Schwertelfelder", name_en: "Gladden Fields",
    text_de: "Hohe gelbe Schwertlilien stehen im Ried am Anduin. Hier verlor Isildur den Ring, als Orks ihn und seine Leute überfielen.",
    text_en: "Tall yellow irises stand in the reeds by the Anduin. Here Isildur lost the Ring when Orcs attacked him and his men.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Das Verhängnis der Schwertelfelder", draw: irisBeds,
  },
  {
    id: "rhovanion-furtwache", x: 3978, y: 1102, stage: 2, scale: 0.9, up: 7, down: 1, half: 5,
    name_de: "Hütte an der Alten Furt", name_en: "Hut by the Old Ford",
    text_de: "An der Alten Furt steht eine kleine Holzhütte. Dass hier eine Wache sitzt, ist frei ergänzt.",
    text_en: "A small wooden hut stands by the Old Ford. That a watch is kept here is freely added.",
    canon: "frei", source: "Frei ergänzt: Wachhütte; die Alte Furt liegt am Waldweg", draw: fordWatch,
  },
  {
    id: "rhovanion-rhosgobel", x: 4078, y: 1148, stage: 2, scale: 0.93, up: 7, down: 1, half: 6, clear: true,
    name_de: "Haus am Waldrand", name_en: "House at the forest edge",
    text_de: "Rhosgobel liegt am westlichen Rand des Düsterwalds. Das einzelne Haus hier ist frei gesetzt, die Lage nur ungefähr.",
    text_en: "Rhosgobel lies on the western edge of Mirkwood. The single house here is freely placed, the site only approximate.",
    canon: "frei", source: "Frei ergänzt: Lage und Haus; Rhosgobel: Der Herr der Ringe, Buch II, Kapitel 2", draw: rhosgobel,
  },
  {
    id: "rhovanion-netzbuendel", x: 4162, y: 982, stage: 3, scale: 0.9, up: 9, down: 1, half: 7, clear: true,
    name_de: "Eingesponnene Beute", name_en: "Prey wrapped in silk",
    text_de: "Abseits des Pfades hängen die Spinnen ihre Beute in weiße Bündel gewickelt an die Äste.",
    text_en: "Away from the path the spiders hang their prey from the branches, wrapped in white bundles.",
    canon: "buch", source: "Der Hobbit, Kapitel 8", draw: silkBundle,
  },
  {
    id: "rhovanion-weisser-hirsch", x: 4112, y: 1062, stage: 2, scale: 0.99, up: 8.8, down: 1, half: 6.8, clear: true,
    name_de: "Weißes Wild", name_en: "White deer",
    text_de: "Im Düsterwald zog weißes Wild an den hungrigen Zwergen vorbei. Sie schossen und trafen nichts.",
    text_en: "In Mirkwood white deer passed the hungry dwarves. They shot and hit nothing.",
    canon: "buch", source: "Der Hobbit, Kapitel 8", draw: whiteDeer,
  },
  {
    id: "rhovanion-waldboot", x: 4194, y: 1002, stage: 3, scale: 0.87, up: 3.2, down: 1.2, half: 5.2, on: "water",
    name_de: "Boot am Waldfluss", name_en: "Boat on the forest river",
    text_de: "Ein dunkler Fluss kreuzt den Pfad. Am anderen Ufer lag ein Boot, mit dem die Schar übersetzte.",
    text_en: "A dark river crosses the path. A boat lay on the far bank, and the company used it to cross.",
    canon: "buch", source: "Der Hobbit, Kapitel 8", draw: elfBoat,
  },
  {
    id: "rhovanion-elbenfeuer", x: 4208, y: 948, stage: 4, scale: 1.01, up: 3.8, down: 2.4, half: 5.4, clear: true,
    name_de: "Feuer der Waldelben", name_en: "Wood-elf fires",
    text_de: "Nachts brannten Feuer im Wald, und die Elben feierten. Sobald die Zwerge den Kreis betraten, erloschen die Lichter. Weiter geht es zu den Fässern.",
    text_en: "At night fires burned in the wood and the Elves feasted. As soon as the dwarves entered the ring, the lights went out. The barrels come next.",
    canon: "buch", source: "Der Hobbit, Kapitel 8", draw: elfFires,
  },
  {
    id: "rhovanion-kellertor", x: 4264, y: 924, stage: 3, scale: 1, up: 6, down: 3, half: 5, place: "Elvenking's Halls", on: "any",
    name_de: "Kellertor", name_en: "Cellar door",
    text_de: "Unter den Hallen des Elbenkönigs liegt ein Keller. Durch sein Tor schaffte Bilbo die Zwerge in leere Fässer.",
    text_en: "Under the Elvenking’s halls lies a cellar. Through its door Bilbo got the dwarves into empty barrels.",
    canon: "buch", source: "Der Hobbit, Kapitel 9", draw: placeMark,
  },
  {
    id: "rhovanion-fass", x: 4221, y: 948, stage: 4, scale: 0.94, up: 2.8, down: 1.2, half: 5.2, on: "water",
    name_de: "Fass auf dem Waldfluss", name_en: "Barrel on the forest river",
    text_de: "Leere Fässer treiben den Waldfluss hinab zur Seestadt. In solchen Fässern entkamen die Zwerge.",
    text_en: "Empty barrels float down the forest river to Lake-town. In such barrels the dwarves escaped.",
    canon: "buch", source: "Der Hobbit, Kapitel 9", draw: floatingBarrel,
  },
  {
    id: "rhovanion-dol-ausfall", x: 4062, y: 1286, stage: 1, scale: 1.01, up: 7.4, down: 1, half: 6.4, days: [171, 183],
    name_de: "Ausfall aus Dol Guldur", name_en: "Sally from Dol Guldur",
    text_de: "Im März ziehen dunkle Scharen aus Dol Guldur gegen Lórien und das Waldlandreich. Die Angriffe werden zurückgeschlagen.",
    text_en: "In March dark hosts come out of Dol Guldur against Lórien and the Woodland Realm. The attacks are driven back.",
    canon: "buch", source: "Der Herr der Ringe, Anhang B", draw: dolSally,
  },
  {
    id: "rhovanion-kette", x: 4050, y: 1338, stage: 4, scale: 1.15, up: 4.2, down: 1, half: 5.6, clear: true,
    name_de: "Gesprengte Kette", name_en: "Broken chain",
    text_de: "Eine gesprengte Kette liegt bei Dol Guldur. Gandalf fand dort Thráin als Gefangenen. Die Kette selbst ist frei ergänzt.",
    text_en: "A broken chain lies by Dol Guldur. Gandalf found Thráin held captive there. The chain itself is freely added.",
    canon: "frei", source: "Frei ergänzt: Kette; Thráin in Dol Guldur: Der Hobbit, Kapitel 1", draw: brokenChain,
  },
  {
    id: "rhovanion-geheimtuer", x: 4308, y: 882, stage: 3, scale: 0.8, up: 7, down: 1, half: 5, clear: true,
    name_de: "Verborgene Tür", name_en: "Hidden door",
    text_de: "Rückblick: Am Durinstag zeigte der letzte Sonnenstrahl das Schlüsselloch. Später zerschlug Smaug diese Flanke; heute liegen hier Trümmer.",
    text_en: "Looking back: on Durin’s Day the last sunlight showed the keyhole. Later Smaug broke this flank; rubble lies here now.",
    canon: "buch", source: "Der Hobbit, Kapitel 11", draw: secretDoor,
  },
  {
    id: "rhovanion-drossel", x: 4300, y: 884, stage: 4, scale: 0.9, up: 4.2, down: 1, half: 4,
    name_de: "Drossel auf dem Stein", name_en: "Thrush on the stone",
    text_de: "Eine Drossel klopft eine Schnecke auf den Stein. Daran erinnert sich Bilbo an das Rätsel der Karte.",
    text_en: "A thrush knocks a snail against the stone. That reminds Bilbo of the riddle on the map.",
    canon: "buch", source: "Der Hobbit, Kapitel 11", draw: thrush,
  },
  {
    id: "rhovanion-rabe", x: 4328, y: 894, stage: 4, scale: 0.87, up: 4.8, down: 1, half: 3.8,
    name_de: "Rabe am Berg", name_en: "Raven by the mountain",
    text_de: "Die Raben des Erebor bringen Nachrichten. Einer sitzt auf einem Stein unter dem Rabenberg.",
    text_en: "The ravens of Erebor carry news. One sits on a stone below Ravenhill.",
    canon: "buch", source: "Der Hobbit, Kapitel 15", draw: raven,
  },
  {
    id: "rhovanion-schildpfahl", x: 4324, y: 908, stage: 2, scale: 1.04, up: 6, down: 1, half: 4,
    name_de: "Schilde am Pfahl", name_en: "Shields on a post",
    text_de: "Zwei verwitterte Schilde hängen an einem Pfahl vor dem Berg. Die Aufstellung ist frei ergänzt, die Schlacht steht im Buch.",
    text_en: "Two weathered shields hang on a post before the mountain. The arrangement is freely added; the battle is in the book.",
    canon: "frei", source: "Frei ergänzt: Pfahl und Schilde; Schlacht der Fünf Heere: Der Hobbit, Kapitel 17", draw: shieldPost,
  },
  {
    id: "rhovanion-lastkahn", x: 4366, y: 978, stage: 3, scale: 0.84, up: 3.8, down: 1.2, half: 4.6, on: "water",
    name_de: "Lastkahn vor der Seestadt", name_en: "Barge off Lake-town",
    text_de: "Ein Kahn liegt vor der Pfahlstadt. Von hier geht der Weg den Fluss hinauf zum Berg.",
    text_en: "A barge lies off the lake town. From here the way goes up the river to the mountain.",
    canon: "buch", source: "Der Hobbit, Kapitel 10", draw: barge,
  },
  {
    id: "rhovanion-drachenknochen", x: 4364, y: 948, stage: 4, scale: 0.95, up: 4.4, down: 1.2, half: 10.0, on: "water",
    name_de: "Knochen im Langen See", name_en: "Bones in the Long Lake",
    text_de: "Nördlich der Seestadt ragen dunkle Knochen aus dem Langen See. Der Schädel und der Brustkorb liegen halb unter Wasser.",
    text_en: "North of the lake town, dark bones rise from the Long Lake. The skull and ribcage lie half under water.",
    canon: "buch", source: "Der Hobbit, Kapitel 14", draw: dragonBones,
  },
  {
    id: "rhovanion-grauer-stollen", x: 4190, y: 758, stage: 2, scale: 0.93, up: 5, down: 1, half: 5, clear: true,
    name_de: "Verlassener Stollen", name_en: "Deserted adit",
    text_de: "In den Grauen Bergen bauten Zwerge. Der offene Stollen hier ist frei ergänzt, die alten Hallen nennt der Anhang.",
    text_en: "Dwarves worked in the Grey Mountains. The open adit here is freely added; the appendix names the old halls.",
    canon: "frei", source: "Frei ergänzt: Stollenmund; Graue Berge: Der Herr der Ringe, Anhang A", draw: greyAdit,
  },
  {
    id: "rhovanion-gartenwall", x: 4288, y: 1455, stage: 3, scale: 0.87, up: 3, down: 1, half: 7,
    name_de: "Verwehter Gartenwall", name_en: "Drifted garden wall",
    text_de: "In den Braunen Landen liegt ein niedriger Steinwall unter dürrem Gras. Die Gärten der Entfrauen sind verloren; dieser Wall ist frei ergänzt.",
    text_en: "In the Brown Lands a low stone wall lies under dry grass. The gardens of the Entwives are lost; this wall is freely added.",
    canon: "frei", source: "Frei ergänzt: Wall; Braune Lande: Der Herr der Ringe, Buch III, Kapitel 4", draw: gardenWall,
  },

  {
    id: "rhovanion-steinriesen", x: 3862, y: 1046, stage: 2, scale: 0.95, up: 20, down: 1, half: 10, clear: true,
    name_de: "Steinriesen am Pass", name_en: "Stone-giants on the pass",
    text_de: "Im Gewitter warfen Steinriesen Felsbrocken über das Tal. Thorins Schar suchte Schutz unter einem Felsdach.",
    text_en: "In the storm stone-giants hurled boulders across the valley. Thorin’s company sought shelter under a rock.",
    canon: "buch", source: "Der Hobbit, Kapitel 4", draw: stoneGiants,
  },
  {
    id: "rhovanion-weisse-steine", x: 3884, y: 1410, stage: 4, scale: 0.87, up: 2, down: 1, half: 5,
    name_de: "Weiße Steine am Anleger", name_en: "White stones at the landing",
    text_de: "Am Anleger liegen weiße Steine. Von hier stießen die grauen Boote ab, als die Gefährten Lórien verließen.",
    text_en: "White stones lie at the landing. From here the grey boats put out when the Company left Lórien.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 8", draw: whiteStones,
  },
];

export const SCATTER = [
  { id: "rhovanion-elanor", stage: 3, every: 13, scale: 0.45, up: 2.2, half: 3.4, shapes: [[3824, 1322, 26, 18]], variants: 6, draw: elanor },

  { id: "rhovanion-schilf", stage: 3, every: 14, scale: 0.7, up: 3.2, half: 2.4, shapes: [[3972, 1120, 28, 40]], variants: 6, draw: reeds },
  { id: "rhovanion-passmale", stage: 4, every: 10, scale: 0.55, up: 1.6, half: 2.4, shapes: [[3840, 1040, 48, 32]], variants: 5, draw: screeMark },
  { id: "rhovanion-klee", stage: 4, every: 10, scale: 0.62, up: 1.6, half: 2.2, shapes: [[4016, 1040, 22, 16]], variants: 5, draw: clover },
  { id: "rhovanion-seide", stage: 4, every: 11, scale: 0.6, up: 2, half: 2.2, shapes: [[4155, 990, 30, 24]], variants: 5, draw: silkBits },
  { id: "rhovanion-treibholz", stage: 4, every: 8, scale: 0.55, up: 1.2, half: 1.6, on: "water", shapes: [[4365, 968, 12, 14]], variants: 5, draw: driftwood },
  { id: "rhovanion-erzhalde", stage: 3, every: 16, scale: 0.62, up: 2, half: 2.6, shapes: [[4620, 860, 70, 40]], variants: 5, draw: oreHeap },
  { id: "rhovanion-duerrhalm", stage: 3, every: 15, scale: 0.6, up: 2.2, half: 2, shapes: [[4300, 1440, 36, 24]], variants: 5, draw: dryStalks },
];
