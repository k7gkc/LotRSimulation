/** Benannte Orte, Bereich Mordor, Rhun und Harad. Aufbau und Koordinaten: siehe hires_places.js. */

import { TONE as T, chaikin, ribbon } from "../../hires_art.js";
import {
  rect, oval, shape, line, MAT, ROOF, opening, flag, tower, wall, ringWall, tufts, soil, water,
  pond, cliff, DARK_ROCK, crag, nature, boat,
} from "../../hires_kit.js";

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

function umbar(p) {
  pond(p, 0, 4, 23, 5.8); soil(p, 0, -0.6, 20, 4.8, T.SAND);
  tower(p, 0, -4, 6.6, 9.4, MAT.sand, { roof: ROOF.gold, dome: true, roofH: 5, lit: true });
  for (const [x, h] of [[-7.4, 11], [7.6, 10.4], [-13, 8], [13.2, 8.2]]) tower(p, x, -2.4, 2.4, h, MAT.sand, { roof: Math.abs(x) > 10 ? ROOF.red : ROOF.gold, dome: true, roofH: 2.6, lit: true });
  for (let i = 0; i < 8; i++) { const x = -13.4 + i * 3.8; p.group(); shape(p, 0, T.SAND, rect(x - 1.6, -3.4 + (i % 2), x + 1.6, 0.2 + (i % 2))); p.add(2, T.SAND_D, rect(x + 0.5, -3.4 + (i % 2), x + 1.6, 0.2 + (i % 2))); opening(p, 3, x - 0.6, 0.2 + (i % 2), 0.8, 1.7, T.INK, true); p.add(3, T.WINDOW, rect(x + 0.4, -2.2 + (i % 2), x + 1, -1.5 + (i % 2))); }
  wall(p, -17, 17, 2.4, 2.8, MAT.sand, {}); for (const x of [-16.6, -5.6, 5.6, 16.6]) tower(p, x, 3, 2.8, 5.6, MAT.sand, {}); p.group(); opening(p, 0, 0, 2.4, 2.6, 3, T.WATER, true, T.SAND_D);
  nature(p, "tree_jungle_1", -19, 2.4, 4.6, 6.4); nature(p, "tree_jungle_2", 19, 2.6, 4.6, 6.4); boat(p, -10, 6.4, 1.05, T.TOWER_D); boat(p, 1, 7.4, 1.2, T.TOWER_D); boat(p, 11.6, 6.2, 1, T.TOWER_D); // schwarze Segel der Korsaren
}

/** Schlüssel: Bild aus dem Export oder englischer Name eines Ortes, der sonst eine Standard-Zeichnung hätte. */
export const PLACES = {
  landmark_minas_morgul: { draw: minasMorgul, scale: 0.8, up: 25, down: 8 },
  landmark_cirith_ungol: { draw: cirithUngol, scale: 0.62, up: 26, down: 4 },
  landmark_black_gate: { draw: blackGate, scale: 0.8, up: 21, down: 7 },
  landmark_umbar: { draw: umbar, scale: 0.9, up: 20, down: 10 },
  closeup_dead_marshes: { draw: deadMarshes, scale: 0.85, up: 10, down: 9 },
};
