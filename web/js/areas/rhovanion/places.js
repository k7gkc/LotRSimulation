/** Benannte Orte, Bereich Nebelgebirge und Rhovanion. Aufbau und Koordinaten: siehe hires_places.js. */

import { TONE as T, blob, chaikin, fx, stroke, ribbon, lerp } from "../../hires_art.js";
import { foliage } from "../../hires_fine.js";
import {
  TAU, offset, rect, oval, shape, line, MAT, ROOF, archRing, opening, flag, domeRing, tower, house,
  smoke, tufts, water, pond, cliff, DARK_ROCK, crag, nature, column, ruinWall, path, fence, boat, bridge,
} from "../../hires_kit.js";
import { hang } from "./nah_bau.js";
import { stoneAt } from "../../ranges.js";
import { ravenhill } from "../../hires_small.js";

/** Fels des Berges ringsum. Orte kennen nur den Namen ihres Gebirges, deshalb die Farben über die Lage. */
const berg = (x, y) => { const s = stoneAt(x, y); return s ? { l: T[s.l], d: T[s.d], hi: T[s.hi] } : { l: T.ROCK_M, d: T.ROCK_D, hi: T.ROCK_L }; };

function lothlorien(p) {
  tufts(p, 0, 2, 20, 6.6);
  const tree = (x, y, h, w, decks) => {
    p.group(); p.add(0, T.SHADOW, oval(x + 1, y, w * 0.35, 0.7));
    const tr = [[x - 1.5, y + 0.3], [x - 0.7, y - 2.2], [x - 0.5, y - h * 0.86], [x + 0.5, y - h * 0.86], [x + 0.7, y - 2.2], [x + 1.5, y + 0.3], [x, y - 0.35]];
    shape(p, 0, T.MALL_BARK, tr); p.add(2, T.STONE, [[x + 0.12, y - 0.35], [x + 0.12, y - h * 0.86], [x + 0.5, y - h * 0.86], [x + 0.7, y - 2.2], [x + 1.5, y + 0.3]]);
    for (const s of [-1, 1]) { line(p, 0, T.INK, [[x, y - h * 0.48], [x + s * w * 0.28, y - h * 0.7]], 0.7, 0.4); line(p, 1, T.MALL_BARK, [[x, y - h * 0.48], [x + s * w * 0.28, y - h * 0.7]], 0.42, 0.2); }
    p.group();
    const bl = [];
    for (let i = 0; i < 12; i++) bl.push([x + (p.rng() - 0.5) * w * 0.9, y - h * (0.7 + p.rng() * 0.28), w * (0.16 + p.rng() * 0.08)]);
    bl.sort((a, b) => a[1] - b[1]);
    foliage(p, 0, bl.map(([bx, by, r]) => [bx, by, r * 1.12, r * 0.8]), [T.MALL_M, T.BARK_L, T.MALL_L, T.BARK], p.rng);
    if (decks) {
      for (const [f, fw] of decks) {
        const fy = y - h * f;
        p.group();
        shape(p, 0, T.WHITE_D, chaikin([[x - fw, fy], [x + fw, fy], [x + fw * 0.85, fy + 0.55], [x - fw * 0.85, fy + 0.55]], 1), 0.14);
        p.add(2, T.WHITE, rect(x - fw, fy - 0.18, x + fw, fy));
        shape(p, 3, T.WHITE, [[x - fw * 0.7, fy], [x - fw * 0.55, fy - 1.5], [x + fw * 0.55, fy - 1.5], [x + fw * 0.7, fy]], 0.1);
        p.add(4, T.WHITE_D, [[x + 0.1, fy], [x + 0.15, fy - 1.5], [x + fw * 0.55, fy - 1.5], [x + fw * 0.7, fy]]);
        p.add(5, T.GLOW, oval(x + fw * 0.75, fy + 0.7, 0.35, 0.35, 8));
      }
      p.group();
      for (let i = 0; i < 10; i++) { const yy = y - 1.1 - (i * h * decks[0][0]) / 11; line(p, 0, T.WHITE, [[x - 0.85, yy], [x + 0.85, yy - 0.75]], 0.18); }
    }
  };
  tree(-12.8, -3.2, 20, 10.4); tree(12.6, -3.0, 21, 11);
  tree(-6.2, -0.4, 24, 11.2, [[0.38, 2.8]]); tree(8.2, 0.2, 22, 10.8, [[0.4, 2.6]]);
  tree(0.4, 1.6, 30, 14.2, [[0.28, 3.0], [0.5, 3.8]]);
  p.group(); for (let i = 0; i < 18; i++) { const x = -16 + p.rng() * 32, y = 2.8 + p.rng() * 4.2; p.add(0, i % 2 ? T.WHITE : T.GOLD_D, oval(x, y, 0.16, 0.14, 5)); }
}

function dolGuldur(p) {
  p.group(); p.add(0, T.ASH, blob(0.4, -9, 25, 21, 18, p.rng, 0.1), fx({ soft: true, a: 0.5 })); // Dunst, vor dem sich die schwarzen Türme abheben
  cliff(p, [[-17, 4], [-13, -4], [-8, -9], [-2, -11], [6, -10], [12, -5], [17, 4]], 3, DARK_ROCK);
  for (const [x, y, h, w] of [[-8.4, -5, 8, 3.2], [8.6, -5, 9, 3.4], [-4, -8, 11, 3.4], [4.6, -8, 9.6, 3.4]]) tower(p, x, y, w, h, MAT.dark, { roof: p.rng() < 0.6 ? ROOF.dark : null, roofH: 4.4, pointed: true });
  tower(p, 0.4, -8, 5, 15.4, MAT.dark, { taper: 0.7, roof: null, win: 4, pointed: true });
  p.group(); for (const s of [-1, 0, 1]) shape(p, 0, T.TOWER_M, [[0.4 + s * 1.3 - 0.5, -23], [0.4 + s * 1.3 + 0.5, -23], [0.4 + s * 2.1, -27 + Math.abs(s)]], 0.2); p.add(2, T.MIST, oval(0.4, -19, 2.6, 3)); p.add(3, T.GHOST, oval(0.4, -19.4, 0.6, 1));
  ruinWall(p, -12, -2, -2.4, 4.6, MAT.dark, { arches: 3, pointed: true }); ruinWall(p, 1.6, 12.4, -2.2, 4.4, MAT.dark, { arches: 3, pointed: true, fall: true });
  bridge(p, -5, 5, 1.4, 3, 3, MAT.dark, {});
  p.group(); for (let i = 0; i < 9; i++) { const x = -14 + i * 3.4; line(p, 0, T.BARK_D, [[x, 4.4], [x + 1.4, 1.4], [x - 0.4, -1], [x + 0.8, -3.2]], 0.5, 0.12); } // Dornen
  nature(p, "tree_mirkwood_1", -15.4, 5, 6, 9); nature(p, "tree_mirkwood_2", 15.6, 5, 6, 9); nature(p, "dead_tree_1", 9.4, 5.4, 4, 5.6);
}

function goblinTown(p) {
  hang(p, [[-15, 4], [-13, -7], [-6, -13.4], [4, -14], [12, -8], [15, 4]], 4, berg(3806, 1040));
  p.group(); const riss = [[-7.4, 3.4], [-7.8, -1.2], [-6, -5.4], [-4.6, -6], [-3.2, -9.4], [-0.6, -9], [1, -10.4], [3.4, -7.8], [4.6, -7.4], [6.4, -3.8], [7.2, -0.6], [7, 3.4]]; // gebrochener Spalt statt Torbogen
  p.add(0, T.TOWER_D, riss.map(([x, y]) => [x * 1.07, y * 1.05 + 0.1]), fx({ a: 0.7, feather: 0.6 })); p.add(1, T.INK, riss);
  p.group();
  for (const [x0, y0, x1, y1] of [[-6.6, 0.4, 1, -1.6], [6.8, 1.4, -1.4, 0], [-5.6, -3.6, 4, -4.6], [5.4, -5.6, -1, -7.2]]) { line(p, 0, T.INK, [[x0, y0], [x1, y1]], 0.75); line(p, 1, T.BARK_L, [[x0, y0], [x1, y1]], 0.42); for (let i = 0; i < 7; i++) { const x = lerp(x0, x1, i / 6), y = lerp(y0, y1, i / 6); line(p, 0, T.BARK, [[x, y], [x + 0.2, y + 2.6]], 0.2); } }
  for (const [x, y] of [[-4.6, -4], [3.4, -5], [-5.6, 0], [5.8, 1], [0, -0.8]]) { p.add(2, T.GLOW, oval(x, y - 1.1, 1.3, 1.3)); p.add(3, T.LAVA, [[x - 0.24, y - 0.6], [x, y - 1.9], [x + 0.24, y - 0.6]]); p.add(4, T.LAVA_H, [[x - 0.1, y - 0.6], [x, y - 1.3], [x + 0.1, y - 0.6]]); }
  for (const [x, y, w] of [[-3, 3, 3], [2.6, 3.2, 3.2]]) house(p, x, y, w, 1.4, MAT.darkwood, ROOF.wood, { gable: true, rh: 1.6, win: 0 });
}

function elvenkingHalls(p) {
  p.card(0, 3, () => { // Hügel und Bäume sind ein Stück, sonst schweben die Bäume beim Drehen über dem Hang
    hang(p, [[-21, 3], [-18, -7], [-10, -13], [0, -15.4], [10, -13.4], [18, -7], [21, 3]], 5, { l: T.HILL_D, d: T.PINE_D, hi: T.HILL_D }); // bewaldeter Hügel, Stein nur um das Tor
    for (const [x, y, w] of [[-14, -6, 6], [-7.6, -11.6, 6.4], [1, -13.4, 6.6], [9, -11.6, 6.4], [15, -5.6, 6]]) nature(p, "tree_leaf_1", x, y, w, w * 1.3);
  });
  hang(p, [[-12, 3], [-10.6, -6], [-5, -11], [4, -11.4], [10.4, -6.4], [12.4, 3]], 3, { l: T.STONE, d: T.ROCK_D, hi: T.STONE_L });
  p.group(); // Tor zwischen Baumsäulen
  opening(p, 0, 0, 1.4, 6.4, 9.4, T.BARK_D, true, T.STONE_L); p.add(2, T.WINDOW, archRing(0, 1.4, 3.2, 6, true)); p.add(3, T.GLOW, archRing(0, 1.4, 5, 8, true));
  p.group(); for (const s of [-1, 1]) for (const x of [4.4, 7.8, 11.2]) { column(p, s * x, 1.4, 1.2, 8.4 - x * 0.35, MAT.stone); for (const k of [-1, 1]) line(p, 1, T.BARK_L, [[s * x, 1.4 - 6 + x * 0.3], [s * x + k * 1.5, -7.4 + x * 0.35]], 0.5, 0.15); }
  water(p, ribbon(chaikin([[-20, 4.6], [-7, 3.6], [6, 4.8], [20, 3.8]], 2, false), 3.8, 3.8), 0, 4.2, 17, 1.4);
  bridge(p, -4, 4, 2.6, 2.6, 1, MAT.stone, { rise: 0.8 }); nature(p, "tree_mirkwood_1", -17, 7, 6, 9); nature(p, "tree_mirkwood_2", 17, 7, 6, 9);
  p.group(); // Kellertor am Hang, davor ein Fass
  shape(p, 0, T.STONE, [[-16.4, 3.2], [-16.1, -0.6], [-12.2, -0.8], [-11.8, 3.2]], 0.16);
  p.add(2, T.ROCK_D, [[-13.6, 3.2], [-13.4, -0.7], [-12.2, -0.8], [-11.8, 3.2]]);
  shape(p, 3, T.INK, [[-15.2, 3.1], [-15.2, 0.6], [-13.2, 0.6], [-13.2, 3.1]], 0.12);
  shape(p, 4, T.BARK, oval(-11.2, 2.6, 1.15, 0.7, 10), 0.12);
}

function dwarvenGate(p, west) {
  hang(p, west ? [[-17, 4], [-15.4, -8], [-9, -15.4], [2, -16.4], [10, -14], [15.4, -7], [17, 4]] : [[-15, 4], [-12.6, -8], [-7, -14.6], [2, -16], [9, -13.4], [13.4, -7], [15, 4]], 4, { ...(west ? berg(3628, 1296) : berg(3695, 1297)), l: T.ROCK_M, hi: T.ROCK_M });
  if (west) {
    p.group(); // Tür von Durin aus Ithildin zwischen zwei Stechpalmen
    p.add(0, T.MIST, oval(0, -4, 6, 7.6)); p.add(1, T.INK, offset(archRing(0, 2.4, 7, 11.4), 0.25)); p.add(2, T.ROCK_D, archRing(0, 2.4, 7, 11.4));
    const arc = (r, y) => Array.from({ length: 13 }, (_, i) => [-Math.cos((i / 12) * Math.PI) * r, y - Math.sin((i / 12) * Math.PI) * r]);
    line(p, 3, T.FOAM, [[-3, 2.2], ...arc(3, -5.6), [3, 2.2]], 0.2); line(p, 3, T.FOAM, [[-2.4, 2.2], ...arc(2.4, -5.6), [2.4, 2.2]], 0.12); p.add(3, T.FOAM, rect(-0.06, -4.2, 0.06, 2.3));
    for (const s of [-1, 1]) { line(p, 3, T.FOAM, [[s * 1.7, 2.2], [s * 1.6, -2], [s * 1.2, -4]], 0.2, 0.1); for (let i = 0; i < 6; i++) line(p, 3, T.FOAM, [[s * 1.6, -1.6 - i * 0.35], [s * (1.6 + Math.cos(i) * 0.6), -2.4 - i * 0.4]], 0.1, 0.05); }
    for (let i = 0; i < 7; i++) p.add(3, T.FOAM, star(-1.5 + i * 0.5, -6.6 - Math.sin((i / 6) * Math.PI) * 0.8, 0.18)); p.add(4, T.FOAM, star(0, -2.6, 0.72, 8)); // sieben Sterne und Stern Feanors
    nature(p, "tree_pine_1", -6.4, 3.4, 4.6, 9.6); nature(p, "tree_pine_2", 6.4, 3.4, 4.6, 9.6);
    pond(p, 0, 6, 10, 3); p.group(); for (const x of [-8, 5.6, 9.6]) { line(p, 0, T.INK, [[x, 6.4], [x + 0.7, 4.4], [x - 0.2, 3.2], [x + 0.6, 2.4]], 0.75, 0.3); line(p, 1, T.GHOST_D, [[x, 6.4], [x + 0.7, 4.4], [x - 0.2, 3.2], [x + 0.6, 2.5]], 0.45, 0.12); } // Wächter im Wasser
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

function dale(p) { // Steinstadt am Fluss, dunkle Schieferdächer, Kai nach vorn
  const stoneHouse = (x, y, w, h) => {
    p.group();
    shape(p, 0, T.STONE, [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], 0.12);
    p.add(2, T.ROCK_D, [[x + w * 0.12, y], [x + w * 0.16, y - h], [x + w / 2, y - h], [x + w / 2, y]]);
    shape(p, 3, T.TOWER_D, [[x - w / 2 - 0.25, y - h + 0.1], [x, y - h - 1.5], [x + w / 2 + 0.25, y - h + 0.1]], 0.1);
    p.add(4, T.INK, [[x - 0.28, y], [x - 0.28, y - 1.15], [x + 0.28, y - 1.15], [x + 0.28, y]]);
    p.add(5, T.WINDOW, rect(x - w * 0.28, y - h * 0.62, x - w * 0.12, y - h * 0.38));
  };
  shape(p, 0, T.STONE, [[-2.2, -5.4], [-2.2, -11.2], [2.2, -11.2], [2.2, -5.4]], 0.14);
  shape(p, 2, T.TOWER_D, [[-2.6, -11.0], [0, -13.4], [2.6, -11.0]], 0.12);
  p.add(3, T.WINDOW, rect(-0.4, -9.4, 0.4, -8.2));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 + r; i++) {
    const x = (i - (3 + r) / 2) * 4.1 + (p.rng() - 0.5) * 0.5;
    if (r === 0 && Math.abs(x) < 2.2) continue;
    stoneHouse(x, -4.4 + r * 2.4, 3.6, 2.1 + p.rng() * 0.4);
  }
  for (const s of [-1, 1]) {
    p.group(); shape(p, 0, T.STONE_L, [[s * 2.2, 2.2], [s * 11.2, 0.6], [s * 11.2, 3.2], [s * 2.2, 4.8]]);
    p.add(2, T.ROCK_D, [[s * 2.2, 4.1], [s * 11.2, 2.5], [s * 11.2, 3.2], [s * 2.2, 4.8]]);
    tower(p, s * 11.6, 3.4, 2.1, 4.8, MAT.stone, { roof: ROOF.dark, roofH: 2.1 });
  }
  tufts(p, 0, 5.6, 15, 8.5);
  for (const s of [-1, 1]) tower(p, s * 2.1, 5.0, 2.0, 4.8, MAT.stone, { roof: ROOF.dark, roofH: 2.2 });
  p.group(); opening(p, 0, 0, 4.8, 1.9, 2.5, T.BARK_D, false, T.STONE_L);
  p.group();
  shape(p, 0, T.STONE, [[-9.5, 6.2], [9.5, 6.2], [8.6, 7.4], [-8.6, 7.4]], 0.12);
  for (let x = -8; x <= 8; x += 2.2) p.add(2, T.FOAM, oval(x, 7.6, 0.7, 0.16, 6));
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
  p.group(); // Stufen in den Fels gehauen, dem Hang folgend
  for (let i = 0; i < 14; i++) {
    const f = i / 13, x = -5.6 + f * 7.2, y = 2.6 - f * 16.4;
    shape(p, 0, i % 2 ? T.STONE : T.STONE_L, [[x, y], [x + 1.55, y + 0.15], [x + 1.35, y + 0.7], [x - 0.15, y + 0.55]], 0.1);
    p.add(2, T.ROCK_D, [[x + 0.9, y + 0.2], [x + 1.45, y + 0.25], [x + 1.3, y + 0.62], [x + 0.8, y + 0.55]]);
  }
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


function framsburg(p) {
  tufts(p, 0, 1.6, 16, 4.4);
  shape(p, 0, T.BARK, [[-9.2,0],[-8.6,-5.6],[-2.4,-7.2],[3.8,-6.2],[8.8,-4.4],[9.2,0]], 0.32);
  p.add(2, T.BARK_D, [[1.4,0],[1.8,-6],[3.8,-6.2],[8.8,-4.4],[9.2,0]]);
  shape(p, 3, T.THATCH_D, [[-7.2,-5.8],[-2.2,-9],[2.8,-6.2],[-1.8,-5]], 0.24);
  p.add(5, T.THATCH, [[-6.4,-5.9],[-2.4,-8.4],[-1.6,-7.8],[-5.6,-5.6]]);
  shape(p, 4, T.BARK, [[-10.6,0.3],[-10.6,-3.2],[-8.4,-3.2],[-8.4,0.3]], 0.2);
  shape(p, 4, T.BARK_D, [[8.2,-0.2],[8.4,-4.2],[10.8,-3.4],[10.6,0.3]], 0.2);
  p.add(6, T.INK, [[-1.4,0],[-1.4,-2.8],[1,-2.8],[1,0]]);
  line(p, 5, T.BARK_L, [[-7.2,-1.2],[-7.2,-5.2]], 0.22);
  line(p, 5, T.BARK_L, [[5.2,-0.8],[5.2,-4.8]], 0.22);
  for (const x of [-7.4, -4.6, -1.8, 6.6, 8.8]) line(p, 1, T.BARK_D, [[x, 0.6], [x + 0.2, -2.2]], 0.32, 0.14);
  line(p, 2, T.BARK_D, [[-8.2,-2.1],[ -2.2,-2.4]], 0.18);
}

// Drei kurze Flechtstriche, dasselbe Leitmotiv wie in den Entdeckungen.
function withy(p, x, y) {
  line(p, 5, T.BARK_D, [[x, y], [x + 0.08, y - 0.9]], 0.1, 0.06);
  line(p, 6, T.BARK_L, [[x - 0.3, y - 0.24], [x + 0.34, y - 0.4]], 0.07, 0.04);
  line(p, 6, T.BARK_L, [[x - 0.26, y - 0.55], [x + 0.32, y - 0.7]], 0.07, 0.04);
}

// Nordmenschen am Anduin: vier Anlagen, Bohlenbau, Grasdach, schlichtes Giebelkreuz.
function villageNorth(p) {
  tufts(p, 0, 1.8, 15.2, 5.6);
  const plan = Math.floor(p.rng() * 4);
  const layouts = [
    [
      { x: -7.8, y: -2.4, long: true, w: 10.0 },
      { x: 7.2, y: 1.4, long: false, w: 5.4 },
      { x: -1.2, y: 3.2, long: true, w: 7.2 },
    ],
    [
      { x: -6.8, y: -0.2, long: false, w: 6.2 },
      { x: 0.2, y: -2.6, long: false, w: 6.6 },
      { x: 7.0, y: -0.4, long: false, w: 6.0 },
      { x: -0.4, y: 3.0, long: true, w: 8.4 },
    ],
    [
      { x: -8.4, y: -1.6, long: true, w: 7.6 },
      { x: 0.4, y: -1.8, long: true, w: 7.4 },
      { x: 8.2, y: -1.2, long: true, w: 6.8 },
    ],
    [
      { x: -7.0, y: -2.6, long: false, w: 5.6 },
      { x: 6.6, y: -2.2, long: false, w: 5.8 },
      { x: -6.4, y: 2.8, long: true, w: 7.0 },
      { x: 5.8, y: 3.0, long: true, w: 6.6 },
    ],
  ];
  const houses = layouts[plan].map((h) => ({ ...h, x: h.x + (p.rng() - 0.5) * 0.4, y: h.y + (p.rng() - 0.5) * 0.25 }));
  houses.sort((a, b) => a.y - b.y);
  for (const h of houses) {
    const wallH = 2.3 + p.rng() * 0.35, rh = 2.6 + p.rng() * 0.45;
    const wall = p.rng() < 0.5 ? T.BARK : T.BARK_D;
    p.group();
    if (h.long) {
      shape(p, 0, wall, [[h.x - h.w / 2, h.y], [h.x - h.w / 2, h.y - wallH], [h.x + h.w / 2, h.y - wallH], [h.x + h.w / 2, h.y]], 0.15);
      p.add(2, T.BARK_D, [[h.x + h.w * 0.12, h.y], [h.x + h.w * 0.16, h.y - wallH], [h.x + h.w / 2, h.y - wallH], [h.x + h.w / 2, h.y]]);
      for (let k = 1; k < 3; k++) line(p, 3, T.BARK_D, [[h.x - h.w / 2 + 0.2, h.y - wallH * k / 3], [h.x + h.w / 2 - 0.2, h.y - wallH * k / 3]], 0.07, 0.04);
      shape(p, 4, T.THATCH_D, [[h.x - h.w / 2 - 0.5, h.y - wallH + 0.15], [h.x - h.w / 2 + 0.8, h.y - wallH - rh], [h.x + h.w / 2 + 0.3, h.y - wallH - rh + 0.35], [h.x + h.w / 2 + 0.55, h.y - wallH + 0.15]], 0.15);
      p.add(6, T.LEAF_Y, [[h.x - h.w / 2 + 0.6, h.y - wallH - rh + 0.35], [h.x + h.w / 2 - 0.2, h.y - wallH - rh + 0.55], [h.x + h.w / 2 - 0.6, h.y - wallH - rh + 1.15], [h.x - h.w / 2 + 1.0, h.y - wallH - rh + 0.95]]);
      p.add(5, T.INK, [[h.x - 0.4, h.y], [h.x - 0.4, h.y - 1.35], [h.x + 0.35, h.y - 1.35], [h.x + 0.35, h.y]]);
    } else {
      const w = h.w * 0.72;
      shape(p, 0, wall, [[h.x - w / 2, h.y], [h.x - w / 2, h.y - wallH], [h.x + w / 2, h.y - wallH], [h.x + w / 2, h.y]], 0.15);
      p.add(2, T.BARK_D, [[h.x + 0.2, h.y], [h.x + 0.25, h.y - wallH], [h.x + w / 2, h.y - wallH], [h.x + w / 2, h.y]]);
      shape(p, 4, T.THATCH, [[h.x - w / 2 - 0.45, h.y - wallH + 0.1], [h.x, h.y - wallH - rh], [h.x + w / 2 + 0.45, h.y - wallH + 0.1]], 0.15);
      p.add(6, T.LEAF_Y, [[h.x - 0.3, h.y - wallH - rh + 0.4], [h.x + w / 2 - 0.2, h.y - wallH + 0.05], [h.x + 0.4, h.y - wallH - 0.3]]);
      p.add(5, T.INK, [[h.x - 0.35, h.y], [h.x - 0.35, h.y - 1.3], [h.x + 0.3, h.y - 1.3], [h.x + 0.3, h.y]]);
      if (p.rng() < 0.7) {
        line(p, 7, T.BARK_L, [[h.x, h.y - wallH - rh + 0.15], [h.x, h.y - wallH - rh - 0.85]], 0.11, 0.06);
        line(p, 7, T.BARK_L, [[h.x - 0.45, h.y - wallH - rh - 0.32], [h.x + 0.45, h.y - wallH - rh - 0.32]], 0.09, 0.05);
      }
    }
  }
  fence(p, -12.6, -4.2, 4.6, 1.15);
  fence(p, 3.4, 12.2, 5.0, 1.15);
  withy(p, -12.4, 4.6); withy(p, 12.0, 5.0);
  p.group();
  for (let i = 0; i < 5; i++) shape(p, 0, i % 2 ? T.BARK : T.BARK_L, rect(-11.4, 2.2 - i * 0.38, -8.2, 2.5 - i * 0.38), 0.08);
  if (p.rng() < 0.6) boat(p, 11.6, 2.2, 0.42);
  path(p, [[-1.4, 1.2], [0.6, 3.4], [-0.8, 5.6], [1.8, 7.2]], 0.7, 1.15);
}

// Eisenberge: vier Anlagen, behauene Tore, Stufen, Schornsteine.
function villageDwarf(p) {
  tufts(p, 0, 1.4, 13.5, 4.2);
  const plan = Math.floor(p.rng() * 4);
  const layouts = [
    [
      { x: -7.2, y: -1.8, w: 9.2, h: 4.4, peak: true },
      { x: 6.8, y: 1.6, w: 6.4, h: 3.2, peak: false },
    ],
    [
      { x: -5.8, y: -0.4, w: 6.6, h: 3.4, peak: false },
      { x: 0.4, y: -2.4, w: 7.2, h: 3.8, peak: true },
      { x: 6.6, y: -0.2, w: 6.2, h: 3.3, peak: false },
      { x: 0.2, y: 3.2, w: 5.8, h: 2.8, peak: true },
    ],
    [
      { x: -8.0, y: 0.6, w: 7.0, h: 3.6, peak: true },
      { x: 1.0, y: -2.2, w: 9.4, h: 4.4, peak: false },
      { x: 8.0, y: 2.4, w: 5.2, h: 2.6, peak: true },
    ],
    [
      { x: -6.4, y: -2.4, w: 6.4, h: 3.5, peak: false },
      { x: 6.2, y: -2.0, w: 6.6, h: 3.6, peak: true },
      { x: -7.0, y: 2.8, w: 5.6, h: 2.8, peak: true },
      { x: 5.4, y: 3.0, w: 7.4, h: 3.2, peak: false },
    ],
  ];
  const halls = layouts[plan].map((h) => ({ ...h, x: h.x + (p.rng() - 0.5) * 0.35, y: h.y + (p.rng() - 0.5) * 0.2 }));
  halls.sort((a, b) => a.y - b.y);
  for (const h of halls) {
    p.group();
    shape(p, 0, T.STONE, [[h.x - h.w / 2, h.y], [h.x - h.w / 2, h.y - h.h], [h.x + h.w / 2, h.y - h.h], [h.x + h.w / 2, h.y]], 0.14);
    p.add(2, T.ROCK_D, [[h.x + h.w * 0.12, h.y], [h.x + h.w * 0.16, h.y - h.h], [h.x + h.w / 2, h.y - h.h], [h.x + h.w / 2, h.y]]);
    if (h.peak) shape(p, 3, T.STONE_L, [[h.x - h.w / 2 - 0.3, h.y - h.h], [h.x, h.y - h.h - 1.6], [h.x + h.w / 2 + 0.3, h.y - h.h]], 0.1);
    else shape(p, 3, T.STONE_L, [[h.x - h.w / 2 - 0.2, h.y - h.h], [h.x - h.w / 2 + 0.4, h.y - h.h - 0.65], [h.x + h.w / 2 - 0.2, h.y - h.h - 0.5], [h.x + h.w / 2 + 0.25, h.y - h.h]], 0.1);
    shape(p, 4, T.STONE_L, [[h.x - 0.85, h.y], [h.x - 0.7, h.y - 1.7], [h.x + 0.7, h.y - 1.7], [h.x + 0.85, h.y]], 0.08);
    p.add(5, T.INK, [[h.x - 0.4, h.y], [h.x - 0.4, h.y - 1.35], [h.x + 0.4, h.y - 1.35], [h.x + 0.4, h.y]]);
    shape(p, 5, T.ROCK_D, rect(h.x + h.w * 0.22, h.y - h.h - 1.5, h.x + h.w * 0.22 + 0.55, h.y - h.h + 0.1), 0.08);
    if (p.rng() < 0.7) p.add(6, T.SMOKE, oval(h.x + h.w * 0.28, h.y - h.h - 2.0, 0.55, 0.35, 7));
    for (let i = 0; i < 3; i++) shape(p, 6, i % 2 ? T.STONE : T.STONE_L, rect(h.x - 1.25, h.y + 0.12 + i * 0.32, h.x + 1.25, h.y + 0.4 + i * 0.32), 0.05);
  }
  withy(p, -11.2, 3.8); withy(p, 11.0, 4.2);
  path(p, [[-0.4, 1.4], [0.8, 3.6], [-0.2, 5.8]], 0.7, 1.1);
}

function oldFord(p) {
  for (let i = 0; i < 7; i++) {
    const x = -8.4 + i * 2.8, y = (i % 2) * 0.45;
    shape(p, 0, i % 2 ? T.STONE : T.STONE_L, oval(x, y, 1.55, 0.78, 9), 0.2);
    p.add(2, T.ROCK_D, oval(x + 0.35, y + 0.12, 0.62, 0.3, 7));
    p.add(3, T.FOAM, oval(x - 0.7, y + 0.35, 0.7, 0.16, 7));
  }
}

/** Schlüssel: Bild aus dem Export oder englischer Name eines Ortes, der sonst eine Standard-Zeichnung hätte. */
export const PLACES = {
  landmark_lothlorien: { draw: lothlorien, scale: 1.1, up: 27, down: 9 },
  landmark_dol_guldur: { draw: dolGuldur, scale: 0.85, up: 27, down: 6 },
  landmark_elvenking_halls: { rocky: true, draw: elvenkingHalls, scale: 0.8, up: 22, down: 7 },
  landmark_dwarven_gate: { rocky: true, draw: (p, v, props) => dwarvenGate(p, /west/i.test(props.name_en || "")), scale: 0.72, up: 24, down: 8 },
  landmark_goblin_town: { rocky: true, draw: goblinTown, scale: 0.62, up: 23, down: 4 },
  landmark_dale: { draw: dale, scale: 0.42, up: 21, down: 6 },
  landmark_laketown: { draw: laketown, scale: 0.6, up: 13, down: 6, half: 9 },
  landmark_carrock: { plan: 0.34, draw: carrock, scale: 0.55, up: 19, down: 8 },
  landmark_beorns_house: { draw: beornsHouse, scale: 0.55, up: 13, down: 8 },
  "Ravenhill": { draw: ravenhill, scale: 0.36, up: 17, down: 4 },
  Framsburg: { draw: framsburg, scale: 1.15, up: 11, down: 3 },
  "Old Ford": { draw: oldFord, scale: 1.15, up: 3, down: 3, half: 11 },
};

export const SMALL = {
  village_north: villageNorth,
  village_dwarf: villageDwarf,
};
