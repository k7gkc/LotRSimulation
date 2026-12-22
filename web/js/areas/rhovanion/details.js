/** Entdeckungen und Streu-Elemente, Bereich Nebelgebirge und Rhovanion. Felder und Regeln: ../README.md. */

import { TONE as T, chaikin } from "../../hires_art.js";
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
  p.add(12, T.INK, oval(.9,-9.2,.3,.3));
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

// Gedrungenes Pony beim Grasen: kurzer Hals, tiefer Bauch, schwerer Kopf, ein Huf entlastet.
function pony(p) {
  tufts(p, 0.1, 0.15, 5.2, 0.7);
  p.add(0, T.SHADOW, oval(0.1, 0.08, 4.4, 0.48, 12));
  const far = T.BARK_D, coat = T.BARK, ink = 0.12;
  // Hinterhand und entlasteter Vorderhuf
  shape(p, 1, far, limb([[-2.55, -4.15, 1.45], [-2.85, -2.55, 0.78], [-2.55, -1.15, 0.5], [-2.7, -0.35, 0.42], [-2.45, 0, 0.62]]), ink * 0.7);
  shape(p, 1, far, limb([[2.05, -4.05, 1.25], [2.35, -2.45, 0.68], [2.15, -1.05, 0.46], [2.35, -0.25, 0.4], [2.55, 0, 0.58]]), ink * 0.7);
  shape(p, 2, T.BARK_D, chaikin([[-3.55, -5.35], [-4.85, -5.55], [-5.7, -4.35], [-6.15, -2.55], [-5.85, -1.15], [-5.15, -2.35], [-4.55, -4.15], [-3.65, -5.05]], 1), ink * 0.55);
  shape(p, 3, coat, limb([[-2.15, -4.25, 1.55], [-2.05, -2.55, 0.82], [-2.25, -1.15, 0.52], [-2.05, -0.3, 0.44], [-1.85, 0, 0.66]]), ink);
  shape(p, 3, coat, limb([[1.7, -4.15, 1.35], [1.45, -2.5, 0.72], [1.65, -1.2, 0.48], [1.35, -0.55, 0.4], [1.15, -0.15, 0.52]]), ink);
  p.add(5, T.BARK_D, limb([[-2.15, -0.85, 0.5], [-1.85, 0, 0.66]]));
  shape(p, 4, coat, chaikin([
    [-3.75, -5.45], [-3.25, -6.45], [-1.35, -6.75], [0.55, -6.55], [2.15, -6.15],
    [2.85, -6.55], [3.15, -6.15], [3.55, -5.15], [4.15, -3.85],
    [4.85, -2.55], [5.55, -1.55], [5.95, -0.85], [5.55, -0.45],
    [4.75, -0.75], [4.15, -1.55], [3.45, -2.85], [2.55, -3.85],
    [1.35, -3.55], [-0.35, -3.35], [-2.15, -3.65], [-3.55, -4.35],
  ], 1), ink);
  p.add(6, T.SHADOW, chaikin([[-3.25, -4.15], [-1.35, -3.55], [0.85, -3.5], [2.35, -4.05], [1.85, -4.55], [-0.15, -4.25], [-2.25, -4.45]], 1));
  p.add(6, T.SHADOW, chaikin([[4.35, -2.35], [5.15, -1.45], [4.85, -0.95], [4.05, -1.75]], 1));
  shape(p, 7, T.BARK_D, chaikin([[2.55, -6.35], [2.15, -7.05], [2.65, -7.45], [3.25, -6.85], [3.45, -5.85], [2.85, -5.15], [2.15, -5.55]], 1), ink * 0.4);
  line(p, 8, T.BARK_D, [[3.35, -6.55], [3.45, -7.15]], 0.14, 0.05);
  line(p, 8, T.BARK_D, [[2.95, -6.7], [2.85, -7.25]], 0.14, 0.05);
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

// Gestreifte Markise und zwei kleine Segel.
function toys(p) {
  tufts(p, 0, 0, 5, .8);
  for (const x of [-4,4]) line(p, 0, T.BARK_D, [[x,0],[x,-8]], .52);
  shape(p, 1, T.BARK_L, rect(-4.7,-2.6,4.7,-.6));
  shape(p, 3, T.ROOF_R, [[-5.6,-6.9],[-4,-10],[4,-10],[5.6,-6.9]]);
  for (const i of [-1,0,1]) {
    p.add(5,T.WHITE,[[3*i-1,-6.9],[2.2*i-.65,-10],[2.2*i+.65,-10],[3*i+1,-6.9]]);
  }
  // Zwei kleine Segelschiffe auf der Verkaufstheke.
  for (const x of [-2,2]) {
    shape(p, 6, T.ROOF_BD, [[x-1.8,-3.5],[x+1.8,-3.5],[x+1,-2.7],[x-1,-2.7]], .18);
    line(p, 8, T.INK, [[x-.5,-3.5],[x-.5,-6.3]], .26);
    shape(p, 9, T.WHITE, [[x-.4,-6.2],[x+1.3,-3.9],[x-.4,-3.9]], .2);
  }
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
  const count = 4 + v % 3;
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * 1.7 + (p.rng() - 0.5) * 0.4;
    const y = -1.1 - p.rng() * 0.8;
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
  tufts(p, 0, 0.4, 8, 1.2, T.SNOW_S);
  shape(p, 0, T.SNOW, [[-9,0.4],[-7,-3.2],[-3,-4.6],[1,-3.4],[5,-5.2],[9,-2.2],[8.4,0.6],[-8.6,0.6]], 0.28);
  p.add(2, T.SNOW_S, [[-2,-1.2],[1,-3.2],[5,-4.6],[7,-2.4],[3,-1.4]]);
  line(p, 3, T.ROCK_D, [[-6,-0.2],[-2,-1.6],[2,-0.8]], 0.35, 0.16);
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

// Gesplitterte Torflügel und Geröll vor der Felswand.
function brokenDoors(p) {
  rubble(p, 0, 0.5, 6, 9, MAT.stone);
  shape(p, 1, T.STONE, [[-5.4,0],[-5.2,-6.4],[-0.4,-7.2],[-0.2,0]], 0.28);
  shape(p, 1, T.STONE_L, [[0.6,0.2],[0.2,-5.2],[4.8,-6.6],[5.4,-0.4]], 0.28);
  line(p, 3, T.INK, [[-4.2,-1.2],[-1.4,-5.6]], 0.28);
  line(p, 3, T.INK, [[1.4,-0.8],[4.2,-5.2]], 0.28);
  p.add(4, T.MOSS, [[-4.8,0.2],[-4.6,-1.6],[-3.4,-0.8],[-3.6,0.3]]);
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

// Zwei Baumringe und ein heller Flett auf dem Hügel.
function cerinAmroth(p) {
  tufts(p, 0, 0.6, 8, 1.6);
  shape(p, 0, T.GRASS, [[-8,0.8],[-6,-2.4],[0,-3.4],[6.4,-2.2],[8,0.8]], 0.2);
  for (const x of [-4.2, -1.4, 1.6, 4.4]) {
    line(p, 2, T.MALL_BARK, [[x,0.2],[x,-5.4]], 0.7, 0.35);
    shape(p, 3, T.MALL_M, oval(x, -6.4, 2.1, 1.5, 8), 0.18);
    p.add(5, T.MALL_L, oval(x-0.4, -6.7, 0.9, 0.55, 7));
  }
  shape(p, 6, T.WHITE, [[-2.2,-8.2],[2.2,-8.2],[1.6,-7.3],[-1.6,-7.3]], 0.2);
}

// Schwanenhals am Bug, schmales Boot auf dem Fluss.
function swanShip(p) {
  shape(p, 0, T.WHITE_D, [[-7.2,0.3],[-5.6,-1.2],[4.2,-1.3],[6.2,0.1],[4.4,1.15],[-5.4,1.05]], 0.26);
  shape(p, 2, T.WHITE, [[-1.2,-1.1],[-3.4,-3.6],[-0.4,-2.2],[2.6,-3.8],[1.2,-1.2]], 0.2);
  line(p, 3, T.WHITE, [[5.4,-1.1],[6.2,-3.2],[7.6,-4.4],[8.4,-3.6]], 0.7, 0.28);
  shape(p, 4, T.GOLD, [[8.1,-3.8],[9.2,-3.5],[8.2,-3.15]], 0.12);
  p.add(5, T.INK, oval(7.7, -4.15, 0.18, 0.18, 6));
  line(p, 3, T.GOLD, [[-4.2,-1],[3.4,-1.05]], 0.2);
}

// Gespanntes Seil mit einem hellen Knoten.
function ropeSpan(p) {
  line(p, 0, T.BARK_D, [[-7,-1.2],[0,-2.4],[7,-1.1]], 0.55, 0.4);
  line(p, 1, T.THATCH, [[-7,-1.2],[0,-2.4],[7,-1.1]], 0.28, 0.18);
  p.add(2, T.WHITE, oval(0, -2.4, 0.45, 0.38, 8));
}

// Drei schmale graue Boote nebeneinander.
function greyBoats(p) {
  for (const [x, y] of [[-4.2,0.2],[0,0.6],[4.1,0.1]]) {
    shape(p, 0, T.WHITE_D, [[x-2.4,y],[x-1.6,y-0.7],[x+1.7,y-0.65],[x+2.4,y],[x+1.5,y+0.55],[x-1.5,y+0.5]], 0.2);
    line(p, 2, T.BARK, [[x-0.8,y-0.15],[x+0.9,y-0.1]], 0.16);
  }
}

// In den Fels gehauene Stufen.
function carrockSteps(p) {
  for (let i = 0; i < 7; i++) {
    const x = -3.2 + i * 0.85, y = 0.3 - i * 0.85;
    shape(p, 0, i % 2 ? T.STONE : T.STONE_L, [[x,y],[x+1.5,y],[x+1.35,y-0.55],[x-0.1,y-0.5]], 0.14);
  }
}

// Drei geflochtene Körbe vor dem Hof, verschieden groß und versetzt.
function bigBee(p) {
  tufts(p, 0, 0.3, 6.4, 1.5, T.LEAF_M);
  for (const [x, y] of [[-4.6, 0.7], [-1.8, 1.15], [1.4, 0.85], [3.8, 0.45], [-0.2, 1.35]]) {
    line(p, 1, T.LEAF_D, [[x, y], [x + 0.1, y - 0.65]], 0.09, 0.04);
    p.add(2, T.LEAF_M, oval(x + 0.1, y - 0.78, 0.34, 0.18, 7));
  }
  const skep = (x, y, rx, ry) => {
    p.group();
    shape(p, 0, T.THATCH_D, oval(x, y - ry * 0.15, rx, ry, 14), 0.12);
    p.add(2, T.BARK_D, oval(x + rx * 0.28, y - ry * 0.05, rx * 0.55, ry * 0.72, 12));
    p.add(3, T.THATCH, oval(x - rx * 0.18, y - ry * 0.35, rx * 0.62, ry * 0.55, 12));
    for (let i = 1; i < 4; i++) {
      const yy = y - ry * 0.15 - ry * 0.55 + i * ry * 0.32;
      line(p, 4, T.BARK, [[x - rx * 0.78, yy], [x + rx * 0.72, yy + 0.04]], 0.06, 0.04);
    }
    p.add(5, T.INK, oval(x - rx * 0.08, y + ry * 0.35, rx * 0.16, ry * 0.12, 7));
  };
  skep(-2.5, -0.15, 1.55, 1.85);
  skep(0.35, -0.55, 1.85, 2.15);
  skep(2.85, -0.05, 1.35, 1.55);
  withy(p, -4.3, 0.35); withy(p, 4.4, 0.25);
  const bee = (x, y, s) => {
    shape(p, 8, T.GOLD_D, oval(x, y, 0.32 * s, 0.16 * s, 8), 0.06);
    p.add(9, T.BARK_D, oval(x - 0.08 * s, y, 0.06 * s, 0.12 * s, 6));
    p.add(9, T.WHITE_D, oval(x + 0.03 * s, y - 0.16 * s, 0.22 * s, 0.08 * s, 7));
  };
  bee(-1.2, -3.5, 1); bee(1.8, -3.9, 0.85); bee(0.2, -3.15, 0.7);
}

// Honigkuchen auf einem Brett.
function honeyCakes(p) {
  tufts(p, 0, 0.2, 3, 0.6);
  shape(p, 0, T.BARK_L, [[-3.2,0],[-3.2,-0.7],[3.2,-0.7],[3.2,0]], 0.2);
  for (const x of [-1.7, 0, 1.7]) {
    shape(p, 2, T.THATCH, oval(x, -1.35, 0.85, 0.55, 9), 0.16);
    p.add(4, T.GOLD, oval(x, -1.4, 0.28, 0.18, 6));
  }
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

// Weißer Hirsch mit Geweih.
function whiteDeer(p) {
  for (const x of [-1.6, -0.6, 1.1, 2]) line(p, 0, T.WHITE_D, [[x,-2.2],[x+0.1,0]], 0.38, 0.2);
  shape(p, 1, T.WHITE, [[-2.4,-2],[ -1.2,-3.1],[1.6,-3],[2.6,-2.2],[2.2,-1.3],[-1.8,-1.2]], 0.22);
  shape(p, 3, T.WHITE, [[1.8,-2.8],[2.6,-4.4],[3.5,-4.1],[3.2,-3.2],[2.2,-2.2]], 0.18);
  line(p, 4, T.THATCH, [[2.7,-4.3],[2.2,-5.6],[1.5,-5.2]], 0.22, 0.08);
  line(p, 4, T.THATCH, [[3.1,-4.2],[3.6,-5.5],[4.3,-5]], 0.22, 0.08);
  p.add(5, T.INK, oval(3.15, -3.7, 0.16, 0.16, 6));
}

// Dunkles Boot am Ufer, ohne eigenen Teich.
function elfBoat(p) {
  shape(p, 0, T.BARK_D, [[-4.2,0.2],[-3.2,-0.8],[3.4,-0.7],[4.3,0.2],[3.1,0.9],[-3.2,0.85]], 0.24);
  line(p, 2, T.BARK, [[-2.2,-0.2],[2.4,-0.15]], 0.18);
  line(p, 3, T.THATCH, [[0.2,-0.7],[0.2,-2.6]], 0.2);
}

// Kleine Feuer im Kreis, Funken darüber.
function elfFires(p) {
  for (const [x,y] of [[-3,0],[0,-0.6],[3.1,0.2],[-1.4,1.3],[1.8,1.2]]) {
    p.add(0, T.GLOW, oval(x, y-0.4, 0.7, 0.45, 8));
    shape(p, 1, T.LAVA, [[x-0.28,y],[x,y-1.15],[x+0.28,y]], 0.12);
    p.add(3, T.LAVA_H, [[x-0.1,y-0.15],[x,y-0.7],[x+0.1,y-0.15]]);
  }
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

// Fass im Fluss.
function floatingBarrel(p) {
  shape(p, 0, T.BARK, oval(0, -0.2, 2.3, 1.15, 12), 0.24);
  line(p, 2, T.BARK_D, [[-1.6,-0.2],[1.6,-0.2]], 0.18);
  line(p, 2, T.BARK_L, [[-1.3,-0.7],[1.3,-0.7]], 0.14);
  p.add(3, T.FOAM, oval(-2.4, 0.3, 0.7, 0.18, 7));
}

// Rauch und dunkle Speere vor der Feste.
function dolSally(p) {
  const figure = (x, banner) => {
    line(p, 0, T.INK, [[x - 0.35, 0], [x - 0.2, -1.5]], 0.28, 0.16);
    line(p, 0, T.INK, [[x + 0.35, 0], [x + 0.15, -1.5]], 0.28, 0.16);
    shape(p, 1, T.TOWER_D, [[x - 0.7, -1.4], [x - 0.55, -3.1], [x + 0.55, -3.1], [x + 0.7, -1.4]], 0.16);
    p.add(3, T.INK, oval(x, -3.45, 0.38, 0.38, 8));
    if (banner) {
      line(p, 2, T.BARK_D, [[x + 0.7, -1.2], [x + 0.7, -4.6]], 0.16);
      shape(p, 4, T.TOWER_M, [[x + 0.7, -4.5], [x + 2.3, -4.1], [x + 0.7, -3.5]], 0.12);
    }
  };
  figure(-3.2, false); figure(-0.6, true); figure(2.2, false);
  p.add(5, T.SMOKE, oval(0.4, -5.2, 2.2, 1, 10));
}

// Gesprengte Kette am Boden.
function brokenChain(p) {
  for (let i = 0; i < 5; i++) {
    const x = -3 + i * 1.15;
    shape(p, 0, T.ROCK_D, oval(x, -0.3 - (i%2)*0.25, 0.55, 0.32, 8), 0.14);
  }
  line(p, 2, T.STONE, [[1.6,-0.8],[3.4,-1.6]], 0.22);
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

// Drossel auf einem Stein, Schnecke daneben.
function thrush(p) {
  shape(p, 0, T.STONE, oval(0, -0.4, 2.2, 0.7, 9), 0.18);
  shape(p, 2, T.BARK, [[-0.8,-0.8],[-0.2,-2.3],[1.3,-2.1],[1.5,-1.2],[0.4,-0.7]], 0.18);
  shape(p, 4, T.THATCH, [[1.1,-2],[2.1,-1.7],[1.2,-1.45]], 0.12);
  p.add(5, T.INK, oval(0.9, -1.9, 0.14, 0.14, 6));
  p.add(3, T.STONE_L, oval(-1.3, -0.7, 0.35, 0.22, 7));
}

// Rabe auf einem Felszacken.
function raven(p) {
  shape(p, 0, T.ROCK_M, [[-2.4,0],[-1.6,-1.6],[1.8,-1.4],[2.5,0]], 0.2);
  shape(p, 2, T.INK, [[-0.8,-1.5],[-0.2,-3.1],[1.5,-2.8],[1.7,-1.8],[0.3,-1.4]], 0.16);
  shape(p, 4, T.TOWER_D, [[1.3,-2.7],[2.3,-2.4],[1.4,-2.15]], 0.1);
  p.add(5, T.GOLD, oval(1.15, -2.55, 0.12, 0.12, 5));
}

// Verwitterte Schilde an einem Pfahl.
function shieldPost(p) {
  tufts(p, 0, 0.2, 3, 0.6);
  line(p, 0, T.BARK_D, [[0,0],[0,-4.6]], 0.4);
  shape(p, 1, T.ROOF_B, oval(-1.1, -2.6, 1.15, 1.35, 10), 0.18);
  shape(p, 1, T.ROOF_R, oval(1.15, -2.3, 1.05, 1.25, 10), 0.18);
  p.add(3, T.GOLD, oval(-1.1, -2.6, 0.28, 0.28, 6));
}

// Lastkahn mit dunklem Segel.
function barge(p) {
  shape(p, 0, T.BARK_D, [[-5,0.2],[-3.8,-1],[4.2,-0.9],[5.2,0.3],[3.6,1.1],[-3.6,1]], 0.24);
  line(p, 2, T.BARK, [[0,-0.9],[0,-4.4]], 0.28);
  shape(p, 3, T.WHITE_D, [[0.2,-4.2],[2.8,-1.3],[0.2,-1.3]], 0.16);
}

// Helle Rippen im Wasser.
function dragonBones(p) {
  line(p, 0, T.WHITE, [[-4,0.1],[3.6,-0.2]], 0.45, 0.25);
  for (let i = 0; i < 5; i++) line(p, 1, T.WHITE_D, [[-2.6+i*1.2,-0.1],[-2.3+i*1.2,-1.7]], 0.28, 0.1);
  shape(p, 2, T.WHITE, [[3.2,-0.3],[4.6,-1.1],[5.2,-0.2],[4.2,0.4]], 0.16);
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
  for (let i = 0; i < 3; i++) {
    const x = (i-1)*1.1;
    line(p, 0, T.LEAF_D, [[x,0],[x,-0.8]], 0.14);
    p.add(1, T.LEAF_M, oval(x, -1.05, 0.45, 0.28, 7));
  }
  if (v % 2) p.add(2, T.WHITE, oval(0.2, -1.3, 0.22, 0.18, 6));
}
function silkBits(p, v) {
  line(p, 0, T.WHITE, [[-1.6,-0.2],[0.2,-1.4-v%2],[1.8,-0.4]], 0.16, 0.08);
  line(p, 1, T.WHITE_D, [[-0.8,-0.6],[0.6,-0.1]], 0.12);
}
function driftwood(p, v) {
  line(p, 0, T.BARK, [[-2.2,0],[1.8,-0.3-(v%2)*0.2]], 0.55, 0.28);
  line(p, 1, T.BARK_L, [[-1.4,-0.15],[0.6,-0.35]], 0.16);
}
function oreHeap(p, v) {
  shape(p, 0, T.ROCK_D, [[-2.2,0],[-1.2,-1.3],[0.4,-1.6],[2.1,-0.7],[1.8,0]], 0.2);
  p.add(2, T.STONE, [[-0.6,-0.4],[0.2,-1.1],[1.1,-0.5]]);
  if (v % 2) p.add(3, T.GOLD_D, oval(0.3, -0.7, 0.25, 0.16, 6));
}
function dryStalks(p, v) {
  for (let i = 0; i < 4; i++) line(p, 0, T.LEAF_Y, [[(i-1.5)*0.6,0],[(i-1.5)*0.6+0.2,-1.6-(i%2)]], 0.16, 0.06);
}


function stoneGiants(p) {
  rubble(p, -0.2, 0.7, 9.4, 16, MAT.stone);
  const block = (pts, tone, ink = 0.11) => shape(p, 2, tone, pts, ink);
  // Rechter Hang: nur ein kantiger Grat schaut heraus.
  block([[2.0, 0.5], [2.6, -3.6], [4.0, -7.8], [6.8, -10.4], [9.6, -8.2], [10.6, -3.4], [9.8, 0.7], [5.4, 0.9]], T.ROCK_D, 0.13);
  p.add(4, T.ROCK_M, [[6.4, -9.6], [9.2, -7.8], [9.8, -4.2], [7.0, -5.6]]);
  p.add(5, T.SNOW_S, [[6.8, -10.0], [8.8, -8.8], [8.2, -8.0], [6.6, -8.8]]);
  block([[4.2, -8.6], [4.6, -12.2], [5.8, -13.6], [7.4, -12.8], [7.6, -10.2], [6.4, -8.8]], T.ROCK_M, 0.11);
  p.add(4, T.ROCK_D, [[6.2, -13.2], [7.4, -12.8], [7.6, -10.2], [6.4, -10.4]]);
  block([[5.0, -13.2], [5.2, -15.0], [6.3, -15.6], [7.3, -14.6], [7.0, -13.2]], T.ROCK_L, 0.1);
  p.add(6, T.SNOW, [[5.4, -15.1], [6.4, -15.4], [6.9, -14.6], [5.8, -14.5]]);
  line(p, 5, T.INK, [[5.2, -11.8], [6.6, -11.0]], 0.08, 0.03);
  // Linker Fels: erst beim Wurf als Riese lesbar.
  block([[-8.4, 0.1], [-8.8, -3.2], [-7.6, -6.0], [-5.6, -5.6], [-5.2, -2.6], [-5.8, 0.1]], T.ROCK_D, 0.12);
  block([[-4.8, 0.1], [-4.6, -2.8], [-3.4, -6.2], [-1.4, -5.8], [-1.2, -2.4], [-2.0, 0.1]], T.ROCK_M, 0.12);
  block([[-8.8, -5.6], [-9.4, -9.8], [-8.0, -13.0], [-5.0, -13.8], [-2.0, -12.6], [-1.4, -8.8], [-2.4, -5.6]], T.ROCK_M, 0.12);
  p.add(4, T.ROCK_D, [[-4.6, -5.6], [-4.2, -12.8], [-2.0, -12.6], [-1.4, -8.8], [-2.4, -5.6]]);
  line(p, 5, T.INK, [[-7.6, -10.4], [-5.2, -9.0]], 0.09, 0.03);
  line(p, 5, T.INK, [[-8.0, -7.6], [-6.0, -6.6]], 0.08, 0.03);
  block([[-9.0, -12.2], [-10.6, -10.6], [-11.0, -8.2], [-9.8, -7.8], [-9.2, -10.0], [-8.0, -11.6]], T.ROCK_D, 0.1);
  block([[-2.0, -12.4], [0.4, -14.2], [2.2, -16.0], [3.2, -14.8], [1.6, -13.0], [-0.8, -11.6]], T.ROCK_L, 0.1);
  block([[2.6, -16.2], [3.8, -16.8], [4.8, -15.8], [4.2, -14.6], [2.8, -14.8]], T.STONE, 0.1);
  block([[-7.2, -13.4], [-7.6, -15.4], [-6.2, -16.4], [-4.4, -15.6], [-4.2, -13.6], [-5.6, -13.0]], T.ROCK_L, 0.1);
  p.add(6, T.SNOW, [[-7.0, -15.6], [-6.0, -16.2], [-4.8, -15.5], [-5.8, -15.0]]);
  p.add(6, T.SHADOW, [[-5.6, -15.4], [-4.6, -15.2], [-4.5, -13.8], [-5.5, -13.7]]);
  p.add(5, T.SNOW_S, [[-8.2, -12.8], [-6.6, -13.2], [-6.4, -12.4], [-8.0, -12.1]]);
  p.add(5, T.SNOW_S, [[-3.6, -6.0], [-2.2, -5.8], [-2.4, -5.0], [-3.8, -5.2]]);
}
function whiteStones(p) {
  for (const [x,y,r] of [[-2.4,0,0.7],[-0.6,-0.3,0.55],[1.2,0.1,0.65],[2.6,-0.2,0.45]]) {
    shape(p, 0, T.WHITE, oval(x, y-0.3, r, r*0.55, 8), 0.16);
  }
}

export const DETAILS = [
  {
    id: "rhovanion-adler", x: 3870, y: 996, stage: 1, scale: .64, up: 12, down: 1, half: 13,
    name_de: "Adler im Aufwind", name_en: "Eagle on the updraft",
    text_de: "Von den Osthängen spähen große Adler ins Tal. Einst holten sie Thorins Schar aus den brennenden Wipfeln. Weiter östlich liegt der Carrock.",
    text_en: "Great eagles watch the valley from the eastern slopes of the Misty Mountains. Once they carried Thorin’s company out of the burning treetops.",
    canon: "buch", source: "Der Hobbit, Kapitel 6", draw: eagle,
  },
  {
    id: "rhovanion-pony", x: 4004, y: 1024, stage: 3, scale: .38, up: 8, down: 1, half: 7,
    name_de: "Pony bei Beorns Hof", name_en: "Pony by Beorn’s hall",
    text_de: "Beorn lieh Ponys für den Weg zum Düsterwald. Am Waldrand mussten die Tiere umkehren. Dahinter beginnt der Elbenpfad.",
    text_en: "Beorn lent the travellers ponies for the journey to Mirkwood. At the forest edge they had to send the animals home.",
    canon: "buch", source: "Der Hobbit, Kapitel 7", draw: pony,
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
    id: "rhovanion-spielzeug", x: 4349, y: 904, place: "Dale", stage: 4, scale: .46, up: 11, down: 1, half: 6,
    name_de: "Spielzeug aus Thal", name_en: "Toys from Dale",
    text_de: "Spielzeug aus Thal gelangte bis ins Auenland. Hier hat ein Händler zwei kleine Segelboote unter seinem gestreiften Dach ausgestellt.",
    text_en: "Toys from Dale reached even the Shire. Here a trader displays two little sailing boats under a striped awning.",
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
    id: "rhovanion-schneewall", x: 3650, y: 1184, stage: 1, scale: 1.35, up: 6, down: 1, half: 10, clear: true, days: [109, 113],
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
    id: "rhovanion-passhoehle", x: 3888, y: 1032, stage: 2, scale: 1.01, up: 7, down: 1, half: 7, clear: true,
    name_de: "Höhle am Pass", name_en: "Cave on the pass",
    text_de: "In einer trockenen Höhle suchte Thorins Schar Schutz vor dem Gewitter. In der Nacht öffnete sich ein Spalt, und Orks drangen ein.",
    text_en: "Thorin’s company sheltered from the storm in a dry cave. In the night a crack opened and goblins came in.",
    canon: "buch", source: "Der Hobbit, Kapitel 4", draw: passCave,
  },
  {
    id: "rhovanion-westtor-bruch", x: 3606, y: 1318, stage: 3, scale: 0.8, up: 8, down: 1.5, half: 6, clear: true, days: [112, 400],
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
    id: "rhovanion-cerin-amroth", x: 3802, y: 1302, stage: 1, scale: 1.01, up: 10, down: 1.5, half: 9, clear: true,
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
    id: "rhovanion-schwanenschiff", x: 3864, y: 1388, stage: 2, scale: 1.01, up: 5, down: 1.5, half: 9, on: "water", days: [145, 148],
    name_de: "Schwanenschiff", name_en: "Swan ship",
    text_de: "Zum Abschied kommt ein Schiff mit Schwanenhals den Fluss herab. Celeborn und Galadriel bringen den Gefährten Geschenke.",
    text_en: "At the farewell a ship with a swan neck comes down the river. Celeborn and Galadriel bring gifts to the Company.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 8", draw: swanShip,
  },
  {
    id: "rhovanion-celebrant-seil", x: 3780, y: 1356, stage: 4, scale: 1.01, up: 3, down: 1, half: 8, on: "water", days: [116, 146],
    name_de: "Seil über dem Celebrant", name_en: "Rope over the Celebrant",
    text_de: "Über den schnellen Celebrant spannten die Elben ein Seil. Die Gefährten gingen hinüber, einer nach dem anderen.",
    text_en: "The Elves stretched a rope across the swift Celebrant. The Company crossed one by one.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 6", draw: ropeSpan,
  },
  {
    id: "rhovanion-elbenboote", x: 3884, y: 1396, stage: 3, scale: 0.9, up: 2.5, down: 1.2, half: 8, on: "water", days: [145, 147],
    name_de: "Graue Elbenboote", name_en: "Grey Elven boats",
    text_de: "Am Anleger liegen drei schmale graue Boote. In ihnen fahren die Gefährten den Anduin hinab.",
    text_en: "Three narrow grey boats lie at the landing. In them the Company travels down the Anduin.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 8", draw: greyBoats,
  },

  {
    id: "rhovanion-carrock-stufen", x: 3952, y: 1014, stage: 3, scale: 0.8, up: 7, down: 1, half: 5,
    name_de: "Stufen am Carrock", name_en: "Steps on the Carrock",
    text_de: "In den Felsen sind Stufen gehauen. Die Adler setzten Thorins Schar auf dem Stein ab. Von hier geht der Weg zu Beorns Hof.",
    text_en: "Steps are cut into the rock. The eagles set Thorin’s company down on the stone. From here the way leads to Beorn’s hall.",
    canon: "buch", source: "Der Hobbit, Kapitel 7", draw: carrockSteps,
  },
  {
    id: "rhovanion-biene", x: 4002, y: 1028, stage: 4, scale: 0.78, up: 4.6, down: 1.6, half: 6.2,
    name_de: "Beorns große Bienen", name_en: "Beorn’s great bees",
    text_de: "Über dem Klee bei Beorns Hof fliegen Bienen, größer als Hornissen. Ihr Honig steckt in fast allem, was er auftischt.",
    text_en: "Over the clover by Beorn’s hall fly bees larger than hornets. Their honey is in almost everything he serves.",
    canon: "buch", source: "Der Hobbit, Kapitel 7", draw: bigBee,
  },
  {
    id: "rhovanion-honigkuchen", x: 4006, y: 1020, stage: 4, scale: 0.9, up: 3, down: 1, half: 4,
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
    id: "rhovanion-weisser-hirsch", x: 4112, y: 1062, stage: 2, scale: 0.99, up: 7, down: 1, half: 6, clear: true,
    name_de: "Weißes Wild", name_en: "White deer",
    text_de: "Im Düsterwald zog weißes Wild an den hungrigen Zwergen vorbei. Sie schossen und trafen nichts.",
    text_en: "In Mirkwood white deer passed the hungry dwarves. They shot and hit nothing.",
    canon: "buch", source: "Der Hobbit, Kapitel 8", draw: whiteDeer,
  },
  {
    id: "rhovanion-waldboot", x: 4194, y: 1002, stage: 3, scale: 0.87, up: 3, down: 1, half: 5, on: "water",
    name_de: "Boot am Waldfluss", name_en: "Boat on the forest river",
    text_de: "Ein dunkler Fluss kreuzt den Pfad. Am anderen Ufer lag ein Boot, mit dem die Schar übersetzte.",
    text_en: "A dark river crosses the path. A boat lay on the far bank, and the company used it to cross.",
    canon: "buch", source: "Der Hobbit, Kapitel 8", draw: elfBoat,
  },
  {
    id: "rhovanion-elbenfeuer", x: 4208, y: 948, stage: 4, scale: 1.01, up: 3, down: 1, half: 5, clear: true,
    name_de: "Feuer der Waldelben", name_en: "Wood-elf fires",
    text_de: "Nachts brannten Feuer im Wald, und die Elben feierten. Sobald die Zwerge den Kreis betraten, erloschen die Lichter. Weiter geht es zu den Fässern.",
    text_en: "At night fires burned in the wood and the Elves feasted. As soon as the dwarves entered the ring, the lights went out. The barrels come next.",
    canon: "buch", source: "Der Hobbit, Kapitel 8", draw: elfFires,
  },
  {
    id: "rhovanion-kellertor", x: 4264, y: 924, stage: 3, scale: 0.8, up: 6, down: 1, half: 5, place: "Elvenking's Halls",
    name_de: "Kellertor", name_en: "Cellar door",
    text_de: "Unter den Hallen des Elbenkönigs liegt ein Keller. Durch sein Tor schaffte Bilbo die Zwerge in leere Fässer.",
    text_en: "Under the Elvenking’s halls lies a cellar. Through its door Bilbo got the dwarves into empty barrels.",
    canon: "buch", source: "Der Hobbit, Kapitel 9", draw: cellarDoor,
  },
  {
    id: "rhovanion-fass", x: 4221, y: 948, stage: 4, scale: 0.94, up: 2.5, down: 1, half: 3, on: "water",
    name_de: "Fass auf dem Waldfluss", name_en: "Barrel on the forest river",
    text_de: "Leere Fässer treiben den Waldfluss hinab zur Seestadt. In solchen Fässern entkamen die Zwerge.",
    text_en: "Empty barrels float down the forest river to Lake-town. In such barrels the dwarves escaped.",
    canon: "buch", source: "Der Hobbit, Kapitel 9", draw: floatingBarrel,
  },
  {
    id: "rhovanion-dol-ausfall", x: 4062, y: 1286, stage: 1, scale: 1.01, up: 7, down: 1, half: 6, days: [171, 183],
    name_de: "Ausfall aus Dol Guldur", name_en: "Sally from Dol Guldur",
    text_de: "Im März ziehen dunkle Scharen aus Dol Guldur gegen Lórien und das Waldlandreich. Die Angriffe werden zurückgeschlagen.",
    text_en: "In March dark hosts come out of Dol Guldur against Lórien and the Woodland Realm. The attacks are driven back.",
    canon: "buch", source: "Der Herr der Ringe, Anhang B", draw: dolSally,
  },
  {
    id: "rhovanion-kette", x: 4050, y: 1338, stage: 4, scale: 1.15, up: 2.5, down: 1, half: 4, clear: true,
    name_de: "Gesprengte Kette", name_en: "Broken chain",
    text_de: "Eine gesprengte Kette liegt bei Dol Guldur. Gandalf fand dort Thráin als Gefangenen. Die Kette selbst ist frei ergänzt.",
    text_en: "A broken chain lies by Dol Guldur. Gandalf found Thráin held captive there. The chain itself is freely added.",
    canon: "frei", source: "Frei ergänzt: Kette; Thráin in Dol Guldur: Der Hobbit, Kapitel 1", draw: brokenChain,
  },
  {
    id: "rhovanion-geheimtuer", x: 4316, y: 876, stage: 3, scale: 0.8, up: 7, down: 1, half: 5, clear: true,
    name_de: "Verborgene Tür", name_en: "Hidden door",
    text_de: "Rückblick: Am Durinstag zeigte der letzte Sonnenstrahl das Schlüsselloch. Später zerschlug Smaug diese Flanke; heute liegen hier Trümmer.",
    text_en: "Looking back: on Durin’s Day the last sunlight showed the keyhole. Later Smaug broke this flank; rubble lies here now.",
    canon: "buch", source: "Der Hobbit, Kapitel 11", draw: secretDoor,
  },
  {
    id: "rhovanion-drossel", x: 4304, y: 908, stage: 4, scale: 0.9, up: 3.5, down: 1, half: 3,
    name_de: "Drossel auf dem Stein", name_en: "Thrush on the stone",
    text_de: "Eine Drossel klopft eine Schnecke auf den Stein. Daran erinnert sich Bilbo an das Rätsel der Karte.",
    text_en: "A thrush knocks a snail against the stone. That reminds Bilbo of the riddle on the map.",
    canon: "buch", source: "Der Hobbit, Kapitel 11", draw: thrush,
  },
  {
    id: "rhovanion-rabe", x: 4330, y: 902, stage: 4, scale: 0.87, up: 4, down: 1, half: 3,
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
    id: "rhovanion-lastkahn", x: 4366, y: 978, stage: 3, scale: 0.84, up: 5, down: 1.2, half: 6, on: "water",
    name_de: "Lastkahn vor der Seestadt", name_en: "Barge off Lake-town",
    text_de: "Ein Kahn liegt vor der Pfahlstadt. Von hier geht der Weg den Fluss hinauf zum Berg.",
    text_en: "A barge lies off the lake town. From here the way goes up the river to the mountain.",
    canon: "buch", source: "Der Hobbit, Kapitel 10", draw: barge,
  },
  {
    id: "rhovanion-drachenknochen", x: 4368, y: 972, stage: 4, scale: 0.9, up: 3, down: 1, half: 6, on: "water",
    name_de: "Knochen im Langen See", name_en: "Bones in the Long Lake",
    text_de: "Wo der Drache in den See stürzte, liegen helle Knochen im Wasser.",
    text_en: "Where the dragon crashed into the lake, pale bones lie in the water.",
    canon: "buch", source: "Der Hobbit, Kapitel 14", draw: dragonBones,
  },
  {
    id: "rhovanion-grauer-stollen", x: 4192, y: 792, stage: 2, scale: 0.93, up: 5, down: 1, half: 5, clear: true,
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
    id: "rhovanion-steinriesen", x: 3836, y: 1018, stage: 2, scale: 0.82, up: 17, down: 1, half: 12, clear: true,
    name_de: "Steinriesen am Pass", name_en: "Stone-giants on the pass",
    text_de: "Im Gewitter warfen Steinriesen Felsbrocken über das Tal. Thorins Schar suchte Schutz unter einem Felsdach.",
    text_en: "In the storm stone-giants hurled boulders across the valley. Thorin’s company sought shelter under a rock.",
    canon: "buch", source: "Der Hobbit, Kapitel 4", draw: stoneGiants,
  },
  {
    id: "rhovanion-weisse-steine", x: 3876, y: 1404, stage: 4, scale: 0.87, up: 2, down: 1, half: 5,
    name_de: "Weiße Steine am Anleger", name_en: "White stones at the landing",
    text_de: "Am Anleger liegen weiße Steine. Von hier stießen die grauen Boote ab, als die Gefährten Lórien verließen.",
    text_en: "White stones lie at the landing. From here the grey boats put out when the Company left Lórien.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 8", draw: whiteStones,
  },
];

export const SCATTER = [
  { id: "rhovanion-elanor", stage: 3, every: 13, scale: 0.45, up: 2.2, half: 3.2, shapes: [[3824, 1322, 26, 18]], variants: 6, draw: elanor },

  { id: "rhovanion-schilf", stage: 3, every: 14, scale: 0.7, up: 3.2, half: 2.4, shapes: [[3972, 1120, 28, 40]], variants: 6, draw: reeds },
  { id: "rhovanion-passmale", stage: 4, every: 10, scale: 0.55, up: 1.6, half: 2.4, shapes: [[3840, 1040, 48, 32]], variants: 5, draw: screeMark },
  { id: "rhovanion-klee", stage: 4, every: 10, scale: 0.62, up: 1.6, half: 2.2, shapes: [[4016, 1040, 22, 16]], variants: 5, draw: clover },
  { id: "rhovanion-seide", stage: 4, every: 11, scale: 0.6, up: 2, half: 2.2, shapes: [[4155, 990, 30, 24]], variants: 5, draw: silkBits },
  { id: "rhovanion-treibholz", stage: 4, every: 8, scale: 0.55, up: 1.2, half: 1.4, on: "water", shapes: [[4365, 968, 12, 14]], variants: 5, draw: driftwood },
  { id: "rhovanion-erzhalde", stage: 3, every: 16, scale: 0.62, up: 2, half: 2.6, shapes: [[4620, 860, 70, 40]], variants: 5, draw: oreHeap },
  { id: "rhovanion-duerrhalm", stage: 3, every: 15, scale: 0.6, up: 2.2, half: 2, shapes: [[4300, 1440, 36, 24]], variants: 5, draw: dryStalks },
];
