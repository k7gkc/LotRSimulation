/** Eigene Zeichnungen für die Städte in Lamedon und am Gilrain. */

import { TONE as T, chaikin } from "../../hires_art.js";
import { wallRun } from "../../hires_solids.js";
import { either, house, line, merlons, oval, path, rect, shape, smoke, tufts, MAT, ROOF } from "../../hires_kit.js";
import { folk, oldStone, steed } from "./figures.js";
import { stoneHouse } from "./villages.js";

const GREY = [T.STONE_L, T.STONE, T.STONE]; // Häuser der Städte: Bruchstein statt Kalkweiß
const SLATE = { l: T.STONE, d: T.ROCK_D };

/** Gedrungener Wehrturm: Gurtgesimse, Rundbogenfenster, flaches Dach mit Zinnen. */
function hall(p, x, y, h) {
  p.group();
  shape(p, 0, T.STONE_L, [[x - 2.4, y], [x - 2, y - h], [x + 2, y - h], [x + 2.4, y]], 0.16);
  p.add(2, T.STONE, [[x + 0.6, y - h], [x + 2, y - h], [x + 2.4, y], [x + 0.9, y]]);
  for (const f of [0.34, 0.68]) line(p, 3, T.HATCH, [[x - 2.3, y - h * f], [x + 2.3, y - h * f]], 0.16);
  for (const f of [0.5, 0.82]) p.add(4, T.INK, [[x - 0.6, y - h * f + 0.7], [x - 0.6, y - h * f - 0.3], [x - 0.3, y - h * f - 0.7], [x, y - h * f - 0.3], [x, y - h * f + 0.7]]);
  p.group(); shape(p, 0, T.STONE_L, rect(x - 2.7, y - h - 1.1, x + 2.7, y - h), 0.14); p.add(2, T.STONE, rect(x + 0.7, y - h - 1.1, x + 2.7, y - h));
  merlons(p, 3, MAT.stone, x - 2.7, x + 2.7, y - h - 1.1, 0.85);
}

const arc = (rx, ry, y, from, to, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [Math.cos(a) * rx, y + Math.sin(a) * ry]; });

function calembel(p) { // die grüne Einfriedung: eine ovale Mauer um Gärten und Häuser
  tufts(p, 0, 2, 17, 5);
  either(p, () => line(p, 0, T.STONE, arc(16, 6.4, -2, Math.PI, Math.PI * 2), 1.4), () => wallRun(p, oval(0, -2, 15.8, 6.4, 22), 1.9, MAT.stone, { size: 0.7, thick: 0.7, closed: true, ends: false }));
  p.flat(() => p.add(1, T.GRASS_L, oval(0, -2, 14.6, 5.4, 30)));
  house(p, -2.6, -5.4, 4.8, 2.4, MAT.stone, SLATE, { rh: 1.8, win: 1, door: false, gable: false });
  for (const [x, y, w, h] of [[-9, -4, 5, 3.2], [8.6, -3.6, 5.4, 3.4], [-7, 0.2, 4.4, 2.6]]) stoneHouse(p, x, y, w, h, GREY);
  house(p, 6, 1, 4.6, 2.2, MAT.stone, ROOF.thatch, { rh: 1.9, win: 1, door: true, gable: true });
  hall(p, 2.4, -1.6, 9);
  for (let i = 0; i < 14; i++) p.group().add(0, i % 2 ? T.LEAF_M : T.LEAF_D, oval(-12 + p.rng() * 24, -1 + p.rng() * 4, 0.9, 0.8, 9));
  either(p, () => { line(p, 2, T.STONE_L, arc(16, 6.4, -2, 0.12, Math.PI - 0.12), 2);
  for (let a = 0.2; a < Math.PI - 0.1; a += 0.17) p.add(3, T.STONE_L, rect(Math.cos(a) * 16 - 0.4, -2 + Math.sin(a) * 6.4 - 1.9, Math.cos(a) * 16 + 0.4, -2 + Math.sin(a) * 6.4 - 0.9)); }, () => {});
  p.panel(0, 4.4, () => { p.group(); p.add(0, T.BARK_D, [[-1.4, 4.4], [-1.4, 2.4], [0, 1.4], [1.4, 2.4], [1.4, 4.4]]); }, { near: 0.4 }); p.group();
  line(p, 1, T.EARTH, chaikin([[0, 4.4], [-1, 6], [1, 8]], 2, false), 1.4, 1.1);
  oldStone(p, 13, 6, 1.1);
}

function ethring(p) { // die Stadt am Übergang: eine Steinbrücke quer über den Lauf, der hier aus der Karte kommt
  tufts(p, -10, -1, 8, 4); tufts(p, 11, -4, 6, 4);
  for (const [x, y, w, h] of [[-12.4, -4.6, 5, 3.4], [-13, 2.4, 4.2, 2.4], [9.6, -5.6, 5.4, 3.2]]) stoneHouse(p, x, y, w, h, GREY);
  house(p, -8.4, 1.4, 4.6, 2.2, MAT.stone, ROOF.thatch, { rh: 1.9, win: 1, gable: false });
  house(p, 3.4, -5, 4.2, 2, MAT.stone, SLATE, { rh: 1.7, win: 1, gable: true });
  hall(p, -4.6, -3, 7.4);
  path(p, [[-3, -2], [0.2, 0.2], [0.8, 1.6]], 1.6, 1.8, T.SAND);
  const a = [0.4, 0.6], b = [5.4, 11], n = [-1.75, 0.84]; // Anfang, Ende, halbe Breite quer zur Brücke
  const at = (t, s, lift = 0) => [a[0] + (b[0] - a[0]) * t + n[0] * s, a[1] + (b[1] - a[1]) * t + n[1] * s - lift];
  const hump = (t) => Math.sin(t * Math.PI) * 1.5, ts = Array.from({ length: 11 }, (_, i) => i / 10);
  p.group(); // Stirnseite mit Bogen, darunter läuft das Wasser durch
  shape(p, 0, T.STONE, [...ts.map((t) => at(t, 1, hump(t))), ...ts.slice().reverse().map((t) => at(t, 1, hump(t) - 1.7))], 0.2);
  p.add(2, T.INK, [at(0.3, 1.04, hump(0.3) - 1.7), at(0.36, 1.04, hump(0.36) - 0.6), at(0.5, 1.04, hump(0.5) - 0.35), at(0.64, 1.04, hump(0.64) - 0.6), at(0.7, 1.04, hump(0.7) - 1.7)]);
  p.group(); shape(p, 0, T.STONE_L, [...ts.map((t) => at(t, 1, hump(t))), ...ts.slice().reverse().map((t) => at(t, -1, hump(t)))], 0.2);
  p.add(2, T.SAND, [...ts.map((t) => at(t, 0.55, hump(t))), ...ts.slice().reverse().map((t) => at(t, -0.55, hump(t)))]);
  p.group(); // Brüstungen und Eckpfosten
  for (const s of [-1, 1]) {
    line(p, 0, T.INK, ts.map((t) => at(t, s, hump(t) + 0.7)), 0.75); line(p, 1, T.WHITE_D, ts.map((t) => at(t, s, hump(t) + 0.7)), 0.5);
    for (const t of [0, 1]) { const [x, y] = at(t, s, hump(t)); shape(p, 2, T.STONE_L, rect(x - 0.55, y - 2, x + 0.55, y), 0.16); }
  }
  path(p, [b, [6.4, 12.6], [8.4, 13.4]], 1.8, 1.2, T.SAND);
  stoneHouse(p, 11.6, 8.4, 4.4, 2.4, GREY);
  folk(p, ...at(0.5, -0.2, hump(0.5)), 0.85, T.LEAF_D, { spear: 4.4, helm: T.STONE_L });
  steed(p, -5.6, 6.4, 0.72, -1, T.BARK_L, { graze: true });
  oldStone(p, -10, 6.6, 1.1, -0.3);
}

/** Wehrturm am Brückenkopf: gedrungen, Zinnen, Rundbogenfenster. */
function gateTower(p, x, y) {
  p.group();
  shape(p, 0, T.STONE_L, [[x - 1.9, y], [x - 1.6, y - 6], [x + 1.6, y - 6], [x + 1.9, y]], 0.18);
  p.add(2, T.STONE, [[x + 0.5, y - 6], [x + 1.6, y - 6], [x + 1.9, y], [x + 0.7, y]]);
  merlons(p, 3, MAT.stone, x - 2, x + 2, y - 6, 0.95);
  p.add(5, T.INK, [[x - 0.45, y - 3.2], [x - 0.45, y - 4.1], [x, y - 4.6], [x + 0.45, y - 4.1], [x + 0.45, y - 3.2]]);
}

function linhir(p) { // Flussstadt am Gilrain: das befestigte Tor am Nordufer und die Furt aus Trittsteinen
  tufts(p, -10, -5, 10, 4);
  for (const [x, y, w, h] of [[-14.4, -4.4, 5.2, 3.6], [1.6, -9.6, 5.4, 3.4]]) stoneHouse(p, x, y, w, h, GREY);
  house(p, -12, -9, 4.8, 2.6, MAT.stone, SLATE, { rh: 2, win: 2, door: false, gable: false });
  house(p, 7.2, -11, 4.2, 2.2, MAT.stone, ROOF.wood, { rh: 1.9, win: 1, gable: true });
  hall(p, -5.6, -7.6, 8.4);
  smoke(p, -13, -13, 0.55);
  p.group(); // Ufermauer mit Zinnen, schräg wie der Fluss
  const wallPts = [[-19, 1.6], [-12, -0.2], [-5.4, -2.4]];
  line(p, 0, T.INK, wallPts, 2.4); line(p, 1, T.STONE, wallPts, 2);
  line(p, 2, T.STONE_L, wallPts.map(([x, y]) => [x, y - 0.7]), 0.6);
  for (let i = 0; i < 8; i++) { const x = -18.4 + i * 1.75, y = x < -12 ? 1.6 + ((x + 19) / 7) * -1.8 : -0.2 + ((x + 12) / 6.6) * -2.2; shape(p, 4, T.STONE_L, rect(x - 0.45, y - 2, x + 0.45, y - 1.1), 0.1); }
  p.group(); // die Furt: flache Trittsteine in zwei Reihen, Schaum dahinter, Pfähle daneben
  for (let i = 0; i < 6; i++) {
    const x = -1.4 + i * 1.3, y = -1 + i * 2;
    for (const d of [-0.9, 0.9]) { const sx = x + d * 0.9, sy = y - d * 0.55; line(p, 0, T.FOAM, [[sx - 1.3, sy + 0.55], [sx, sy + 0.2], [sx + 1.3, sy + 0.6]], 0.3, 0.1); shape(p, 1, T.STONE_L, oval(sx, sy, 0.95, 0.6, 9), 0.16); p.add(3, T.STONE, oval(sx + 0.15, sy + 0.18, 0.6, 0.28, 8)); }
  }
  p.group(); for (const [x, y] of [[-3.2, 1.4], [0, 6.6], [2.6, -1.8], [5.8, 3.4], [7.8, 8.2]]) { line(p, 0, T.BARK_D, [[x, y], [x, y - 2.4]], 0.45); p.add(2, T.WHITE, rect(x - 0.3, y - 2.5, x + 0.3, y - 1.9)); }
  gateTower(p, -5, -1.6); gateTower(p, 1.6, -3.2);
  p.group(); shape(p, 0, T.STONE, [[-3.2, -5.4], [-0.2, -6.1], [-0.2, -4.6], [-3.2, -3.9]], 0.14); // Torbogen als Brücke zwischen den Türmen
  p.group(); for (let i = 0; i < 6; i++) line(p, 0, T.BARK_D, [[7 + i * 1.3, 11.6 - i * 0.6], [7 + i * 1.3, 9.6 - i * 0.6]], 0.6, 0.25); // Pfahlzaun am Südufer
  line(p, 1, T.BARK, [[7, 10.8], [13.5, 7.8]], 0.3);
  folk(p, -2.6, -0.8, 0.8, T.LEAF_D, { spear: 4.4, helm: T.STONE_L });
  oldStone(p, -17, 5, 1);
}

export const TOWNS = {
  "Calembel": { draw: calembel, scale: 0.62, up: 14, down: 6 },
  "Ethring": { draw: ethring, scale: 0.62, up: 14, down: 6 },
  "Linhir": { draw: linhir, scale: 0.62, up: 14, down: 6 },
};
