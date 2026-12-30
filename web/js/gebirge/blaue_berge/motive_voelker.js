/** Blaue Berge: Spuren der Zwerge, Elben und Menschen. */

import { TONE as T, blob, chaikin, fx, lerp, ribbon } from "../../hires_art.js";
import { line, oval, rect, shape, smoke } from "../../hires_kit.js";
import { HALB, HAUCH, ZART, bloecke, boden, fuss, oeffnung, pony, windkiefer, zwerg } from "./motive_teile.js";

const GLUT = fx({ soft: true, a: 0.75 }), HOEHLE = fx({ a: 0.92 });

// ---------------------------------------------------------------------------------------------- Zwerge
function erzzug(p) {
  p.group();
  p.add(0, T.EARTH, ribbon([[-17, 0.9], [-9, 0.2], [0, 0.7], [8, 0], [17, -0.7]], 1.1, 0.7), ZART);
  zwerg(p, 13.4, -0.3, 0.95, 1, T.ROOF_BD, "geht");
  pony(p, 6.6, 0.1, 0.92, 1, T.BARK, 1);
  zwerg(p, 0.6, 0.6, 0.95, 1, T.BARK_L, "traegt");
  pony(p, -6, 0.4, 0.98, 1, T.THATCH_D);
  zwerg(p, -13.2, 0.8, 1, 1, T.ROOF_RD, "geht");
  line(p, 8, T.BARK_L, [[-12.6, 0.8], [-12, -4.6]], 0.2, 0.14);
}

function kohlenstollen(p) {
  boden(p, 4, 1.4, 9, 2.2, T.TOWER_D);
  oeffnung(p, -2, 0.8, () => {
  p.add(0, T.INK, [[-4.2, 0.6], [-3.9, -4.2], [-0.3, -4.4], [0, 0.6]]);
  for (const [a, b] of [[[-4.4, 0.8], [-4, -4.4]], [[0.1, 0.8], [-0.3, -4.6]], [[-4.9, -4.4], [0.5, -4.7]]]) { line(p, 1, T.INK, [a, b], 0.95, 0.85); line(p, 2, T.BARK_L, [a, b], 0.66, 0.58); }
  line(p, 3, T.GLOW, [[-2.2, -2.2], [-2, -2.6]], 1.6, 1.2); line(p, 4, T.WINDOW, [[-2.1, -2.2], [-2.1, -2.7]], 0.3, 0.2);
  });
  p.flat(() => { p.group(); for (const d of [-0.7, 0.7]) line(p, 1, T.ROCK_D, [[-2.1 + d, 0.5], [0.8 + d, 1.8], [5 + d, 2.4]], 0.16, 0.2); }); // Laufbohlen
  bloecke(p, 7.4, 1, 3.8, 1, 13, 0.75, [T.TOWER_M, T.TOWER_D, T.ASH]);
  p.group();
  shape(p, 0, T.BARK, [[2.4, 0.5], [2, -1.3], [5.2, -1.3], [4.8, 0.5]], 0.14);
  p.add(2, T.TOWER_D, chaikin([[2.2, -1.2], [2.9, -2.1], [4.2, -2], [5, -1.2]], 1)); p.add(2, T.SHADOW, rect(3.9, -1.2, 4.9, 0.4));
  for (const x of [2.8, 4.5]) shape(p, 3, T.ROCK_D, oval(x, 0.8, 0.5, 0.5, 9), 0.12);
  zwerg(p, 0.9, 1.4, 0.95, 1, T.ROOF_BD, "zieht");
  zwerg(p, -7.4, 1.3, 0.95, 1, T.BARK, "traegt");
}

function schmelzofen(p) {
  boden(p, 1, 1.2, 10, 2, T.TOWER_M);
  p.group();
  const f = fuss(1.4, 2), ofen = [[-4.2, 1], [-3.4, -4], [-2.5, -7.4], [-2.4, -9.8], [1.2, -10], [1.5, -7.2], [2.6, -3.8], [3.4, 1]];
  shape(p, 0, T.STONE, ofen, 0.18);
  p.add(2, T.ROCK_D, [[0.2, -9.9], [1.2, -10], [1.5, -7.2], [2.6, -3.8], [3.4, 1], [0.6, 1]], HALB);
  for (let r = 0; r < 9; r++) { const y = 0.2 - r * 1.1, h = 3.7 - r * 0.2; for (let i = 0; i < 4; i++) { const x = lerp(-h, h - 0.7, (i + (r % 2) * 0.5) / 4) + p.rng() * 0.4; line(p, 3, T.HATCH, [[x, y], [x + 0.9 + p.rng() * 0.6, y - 0.08]], 0.12, 0.05); } }
  p.add(3, T.TOWER_D, [[-2.4, -9.8], [1.2, -10], [0.9, -9.2], [-2.1, -9]], f); // verrußte Gicht
  p.add(4, T.INK, chaikin([[-2.2, 1], [-2, -1.6], [-0.7, -2.4], [0.5, -1.5], [0.7, 1]], 1)); p.add(5, T.LAVA, chaikin([[-1.7, 0.9], [-1.5, -0.8], [-0.7, -1.4], [0.1, -0.7], [0.3, 0.9]], 1)); p.add(6, T.LAVA_H, oval(-0.7, 0.3, 0.6, 0.5, 9));
  p.add(6, T.GLOW, oval(-0.6, 0.9, 3.4, 1.2, 14), GLUT);
  line(p, 7, T.LAVA, [[-0.8, 0.9], [-1.4, 1.7], [-3, 2.1]], 0.5, 0.2);
  p.group();
  shape(p, 0, T.BARK, [[4.4, 0.6], [4.2, -1.8], [7.4, -2.6], [7.6, 0.6]], 0.14); line(p, 2, T.BARK_D, [[4.3, -0.6], [7.5, -1]], 0.2, 0.2); line(p, 2, T.ROCK_D, [[3, -0.6], [4.5, -0.6]], 0.45, 0.6); // Blasebalg
  zwerg(p, 9, 0.9, 1, -1, T.BARK_L, "zieht");
  zwerg(p, -6.4, 1.5, 1, 1, T.ROOF_RD);
  line(p, 9, T.BARK_L, [[-5.4, -0.2], [-2.4, 0.9]], 0.18, 0.14);
  bloecke(p, -10, 0.6, 2.2, 0.9, 9, 0.7, [T.TOWER_M, T.TOWER_D, T.ASH]);
  smoke(p, -0.6, -10.6, 1.25);
}

function nogrod(p) {
  boden(p, 0, 1.6, 15, 2.4, T.MOSS);
  oeffnung(p, 0, 1, () => p.add(0, T.INK, [[-4.6, 1], [-4.2, -6.4], [-2.8, -8], [2.4, -7.7], [3.8, -6], [4.3, 1]], fx({ a: 0.85 }))); // Torhöhle, halb verschüttet
  const pf = (x, y0, h, d) => p.card(x, y0, () => { p.group(); const r = [[x - 1.2, y0], [x - 0.9 + d, y0 - h], [x + 1 + d, y0 - h - 0.5], [x + 1.3, y0]]; shape(p, 2, T.STONE_L, r, 0.15); p.add(4, T.ROCK_D, [[x + 0.3, y0], [x + 0.3 + d, y0 - h - 0.3], r[2], r[3]], HALB); for (let i = 1; i < 4; i++) line(p, 5, T.HATCH, [[x - 1 + (d * i) / 4, y0 - (h * i) / 4], [x + 0.2 + (d * i) / 4, y0 - (h * i) / 4 - 0.5], [x + 1.1 + (d * i) / 4, y0 - (h * i) / 4 + 0.1]], 0.16, 0.12); });
  pf(-5.6, 1, 8.6, 0.2); pf(5.2, 1, 5.4, 0.9);
  oeffnung(p, -3, 1, () => {
  shape(p, 6, T.STONE, [[-7, -7.8], [-6.8, -9.4], [0.4, -8.4], [1.4, -7.2], [0.2, -6.6]], 0.15); // gebrochener Sturz
  line(p, 8, T.GOLD_D, [[-6.2, -8.6], [-5.2, -9], [-4.3, -8.1], [-3.4, -8.7], [-2.5, -7.8], [-1.6, -8.3]], 0.17, 0.1);
  });
  bloecke(p, 1.6, 0.6, 6.4, 1.7, 20, 1.15);
  p.group();
  shape(p, 40, T.STONE_L, [[7.8, 1.6], [7.2, 0.2], [12.4, -1.3], [13, 0.1]], 0.14); p.add(43, T.ROCK_D, [[7.8, 1.6], [13, 0.1], [12.8, -0.5], [7.6, 0.9]], HALB); // gestürzter Pfeiler
  windkiefer(p, -10.6, 0.6, 4);
}

function belegost(p) {
  oeffnung(p, 0, 0, () => {
  for (let i = 0; i < 5; i++) { const x = -7 + i * 2.7, h = 1.3 + p.rng() * 0.5, y = -6.2 + Math.abs(i - 2) * 0.3; if (i === 3) continue; p.add(0, T.INK, [[x - 0.55, y], [x - 0.55, y - h], [x - 0.2, y - h - 0.5], [x + 0.35, y - h - 0.5], [x + 0.6, y - h], [x + 0.6, y]], HOEHLE); }
  p.add(1, T.INK, [[-3, -4], [-2.9, -6], [-2.2, -6.7], [-1.4, -6.7], [-0.7, -6], [-0.6, -4]], HOEHLE);
  });
  p.flat(() => { p.group(); for (let i = 0; i < 11; i++) { const t = i / 10, x = lerp(9.4, -1.4, t), y = lerp(1.4, -4, t), w = lerp(3, 1.5, t); if (i === 6) continue; shape(p, 2 + i * 0, i % 2 ? T.STONE : T.STONE_L, [[x - w / 2, y], [x - w / 2, y - 0.5], [x + w / 2, y - 0.65], [x + w / 2, y - 0.1]], 0.09); } });
  bloecke(p, -8, 0.6, 5.4, 1.4, 16, 1);
  p.group();
  shape(p, 0, T.STONE, [[10.6, 1], [10.8, -3.4], [11.6, -4.3], [12.4, -3.2], [13.4, -3.8], [13.8, 1]], 0.14); p.add(2, T.ROCK_D, [[12.4, -3.2], [13.4, -3.8], [13.8, 1], [12.3, 1]], HALB); // Turmstumpf
  windkiefer(p, -13, -0.6, 3.4);
}

function zwergenstrasse(p) {
  const weg = chaikin([[-16, 4.4], [-10, 3.6], [-4, 1.4], [-6, -1.6], [0, -3.6], [6, -3.2], [9, -6], [16, -7.6]], 2, false);
  p.group();
  p.add(0, T.EARTH, ribbon(weg, 3.4, 1.8), HAUCH);
  for (let i = 1; i < weg.length - 1; i++) {
    const [x, y] = weg[i], [bx, by] = weg[i + 1], d = Math.hypot(bx - x, by - y) || 1, nx = -(by - y) / d, ny = (bx - x) / d, w = lerp(1.35, 0.75, i / weg.length);
    for (const s of [-0.62, 0.05, 0.7]) {
      if (p.rng() < 0.24) continue; // ausgebrochene Platten
      const cx = x + nx * s * w + (p.rng() - 0.5) * 0.3, cy = y + ny * s * w * 0.8, r = 0.62 * w;
      shape(p, 1, p.rng() < 0.4 ? T.STONE : T.STONE_L, [[cx - r, cy + 0.2 * w], [cx - r * 0.9, cy - 0.26 * w], [cx + r * 0.85, cy - 0.3 * w], [cx + r, cy + 0.18 * w]], 0.09);
    }
  }
  for (const [x, y] of [[-12.6, 1.8], [-7.6, -2.6], [2.8, -5.4], [11, -4.4]]) { p.add(5, T.SHADOW, oval(x + 0.6, y, 1, 0.24, 9)); shape(p, 6, T.STONE, [[x - 0.5, y], [x - 0.45, y - 1.8], [x + 0.1, y - 2.3], [x + 0.5, y - 1.7], [x + 0.55, y]], 0.12); p.add(8, T.ROCK_D, [[x + 0.1, y], [x + 0.1, y - 2.2], [x + 0.5, y - 1.7], [x + 0.55, y]], HALB); }
}

function zweiVaeter(p) {
  oeffnung(p, 0, 0.5, () => {
  for (const x of [-4.2, 3.6]) {
    p.add(0, T.INK, [[x - 2.4, 0.4], [x - 2.4, -4.6], [x - 1.3, -6], [x + 1.3, -6], [x + 2.4, -4.6], [x + 2.4, 0.4]]);
    line(p, 1, T.STONE_L, [[x - 2.7, 0.5], [x - 2.7, -4.8], [x - 1.4, -6.4], [x + 1.4, -6.4]], 0.5, 0.4); line(p, 1, T.STONE, [[x + 1.4, -6.4], [x + 2.7, -4.8], [x + 2.7, 0.5]], 0.4, 0.5);
    shape(p, 2, T.STONE, [[x - 1.8, 0.2], [x - 1.8, -1], [x + 1.6, -1.2], [x + 1.8, 0.2]], 0.12); p.add(4, T.STONE_L, [[x - 1.8, -1], [x - 1.2, -1.6], [x + 1.2, -1.7], [x + 1.6, -1.2]]); // leeres Lager aus Stein
  }
  line(p, 5, T.GOLD_D, [[-1.4, -3.6], [-0.9, -4.4], [-0.3, -3.6], [0.2, -4.4], [0.8, -3.6]], 0.16, 0.16);
  for (let i = 0; i < 3; i++) shape(p, 5, i % 2 ? T.STONE : T.STONE_L, rect(-7.4 - i * 0.7, 0.5 + i * 0.5, 6.8 + i * 0.7, 1 + i * 0.5), 0.09);
  });
  bloecke(p, 9, 1.2, 2.6, 0.7, 6, 0.8);
}

// ---------------------------------------------------------------------------------------------- Elben und Menschen
function dolmed(p) { // Wegstein der Zwerge vor dem Berg: Pfeiler mit Berglinie, zwei Trittstufen
  boden(p, 0, 0.6, 7, 1.4, T.MOSS);
  p.group();
  p.add(0, T.SHADOW, oval(1.8, 0.2, 3, 0.5, 12));
  const r = [[-1.7, 0.4], [-1.5, -5.6], [-0.9, -7.4], [0.5, -7.9], [1.4, -6.4], [1.8, 0.4]];
  shape(p, 1, T.STONE, r, 0.14); p.add(3, T.ROCK_D, [[0.7, 0.4], [0.6, -7.7], [1.4, -6.4], [1.8, 0.4]], HALB); p.add(3, T.MOSS, chaikin([[-1.7, 0.4], [-1.6, -1.6], [-0.7, -0.9], [0.4, 0.4]], 1), HALB);
  line(p, 4, T.HATCH, [[-1.1, -4.2], [-0.5, -5.8], [-0.1, -5.1], [0.4, -4.2]], 0.2, 0.16); // der Berg, eingemeißelt
  for (let i = 0; i < 3; i++) line(p, 4, T.HATCH, [[-1, -3.4 + i * 0.8], [0.3, -3.5 + i * 0.8]], 0.13, 0.1);
  for (const [x, y, w] of [[-4.6, 0.7, 1.5], [4.4, 0.9, 1.3]]) shape(p, 5, T.STONE, [[x - w, y], [x - w * 0.8, y - 0.8], [x + w * 0.8, y - 0.9], [x + w, y]], 0.1);
  bloecke(p, 4, -0.4, 2.4, 0.6, 6, 0.6);
}

function rerir(p) { // Mauerring einer Bergwache, nur noch kniehoch, Schnee in den Fugen
  p.group();
  const ring = (a) => [Math.cos(a) * 6.4, Math.sin(a) * 2];
  for (let i = 0; i < 22; i++) {
    const a = i * 0.2856 + 3.3, [x, y] = ring(a), h = 0.9 + Math.max(0, Math.sin(i * 0.9)) * 2.4 * (y < 0.4 ? 1 : 0.35);
    if (i % 7 === 5) continue;
    const l = Math.round((y + 2) * 10);
    shape(p, l, i % 3 ? T.STONE : T.WHITE_D, [[x - 0.95, y + 0.3], [x - 0.9, y - h], [x + 0.8, y - h - 0.15], [x + 0.95, y + 0.25]], 0.1);
    p.add(l + 2, T.ROCK_D, [[x + 0.3, y + 0.3], [x + 0.3, y - h - 0.05], [x + 0.8, y - h - 0.15], [x + 0.95, y + 0.25]], HALB); p.add(l + 3, T.SNOW, [[x - 0.9, y - h + 0.15], [x - 0.8, y - h - 0.2], [x + 0.75, y - h - 0.35], [x + 0.8, y - h - 0.05]]);
  }
  bloecke(p, 5.4, 2, 3, 0.7, 8, 0.7);
}

function noldorfeste(p) {
  boden(p, 0, 1, 12, 2, T.MOSS);
  p.group();
  const turm = [[-7.4, 1], [-7, -8.6], [-6, -11.6], [-5.4, -9.8], [-4.4, -10.8], [-3.6, -7.4], [-3.2, 1]];
  shape(p, 0, T.WHITE_D, turm, 0.16); p.add(2, T.STONE, [[-5, 1], [-5, -10.2], [-4.4, -10.8], [-3.6, -7.4], [-3.2, 1]], HALB);
  p.add(3, T.INK, [[-6.1, -5.4], [-6.1, -7], [-5.8, -7.8], [-5.5, -7], [-5.5, -5.4]], HALB);
  const mauer = [[-3.4, 1], [-3.4, -3.4], [-1.6, -4.2], [0, -3], [1.6, -3.6], [2.6, -1.8], [4, -2.2], [5, 1]];
  shape(p, 1, T.WHITE_D, mauer, 0.15); p.add(3, T.STONE, [[-3.4, 1], [-3.4, -0.4], [4.6, -0.2], [5, 1]], HALB);
  line(p, 4, T.INK, [[6.2, 1.2], [6.4, -3.4], [7.8, -6.6]], 1.25, 0.85); line(p, 5, T.WHITE_D, [[6.2, 1.2], [6.4, -3.4], [7.8, -6.6]], 0.95, 0.6); // Rest eines Spitzbogens
  line(p, 4, T.INK, [[11, 1.2], [10.9, -2.6]], 1.25, 1); line(p, 5, T.STONE, [[11, 1.2], [10.9, -2.6]], 0.95, 0.75);
  for (let i = 0; i < 7; i++) p.add(6, T.MOSS, oval(-7 + p.rng() * 12, -0.3 - p.rng() * 2.2, 0.5 + p.rng() * 0.6, 0.3, 8), HALB);
  bloecke(p, 7, 1.2, 5, 0.8, 11, 0.7, [T.WHITE_D, T.STONE, T.WHITE]);
}

function celeborn(p) {
  boden(p, 0, 0.8, 11, 2, T.MOSS);
  p.group();
  shape(p, 0, T.STONE_L, chaikin([[-9.4, 0.5], [-8.6, -0.7], [8, -0.8], [9.4, 0.3], [6.4, 1.4], [-6.6, 1.4]], 1), 0.09);
  p.add(1, T.MOSS, chaikin(blob(4.6, 0.5, 3.4, 0.6, 11, p.rng, 0.3), 1), HALB);
  shape(p, 2, T.ROCK_M, [[-7.2, -0.2], [-7.2, -6.6], [0.3, -6.6], [0.3, -0.2]], 0.08); p.add(3, T.SHADOW, [[-7.2, -0.2], [-7.2, -6.6], [0.3, -6.6], [0.3, -0.2]]); // Rückwand
  shape(p, 4, T.WINDOW, chaikin([[-4.3, -0.3], [-4.3, -3.6], [-3.5, -5], [-2.7, -3.6], [-2.7, -0.3]], 1), 0.12, T.WHITE_D); p.add(5, T.LEAF_D, [[-4.2, -0.3], [-4.2, -3.5], [-3.5, -4.6], [-2.8, -3.5], [-2.8, -0.3]], HALB);
  const saeule = (x, h, l, bruch) => { shape(p, l, T.WHITE, [[x - 0.42, 0.3], [x - 0.3, -h], [x + 0.3, -h - (bruch ? 0.7 : 0)], [x + 0.42, 0.3]], 0.1); p.add(l + 2, T.STONE, [[x + 0.1, 0.3], [x + 0.08, -h], [x + 0.3, -h - (bruch ? 0.7 : 0)], [x + 0.42, 0.3]], HALB); shape(p, l + 3, T.WHITE_D, [[x - 0.65, 0.5], [x - 0.55, 0.05], [x + 0.55, 0.05], [x + 0.65, 0.5]], 0.07); if (!bruch) shape(p, l + 3, T.WHITE_D, [[x - 0.35, -h + 0.3], [x - 0.7, -h - 0.25], [x + 0.7, -h - 0.25], [x + 0.35, -h + 0.3]], 0.07); };
  saeule(-7, 6.4, 8); saeule(-3.4, 6.4, 8); saeule(0.2, 6.4, 8); saeule(3.8, 3.4, 8, true); saeule(7.2, 5, 8, true);
  shape(p, 12, T.WHITE_D, [[-8, -6.6], [-8, -7.4], [0.9, -7.4], [1.5, -7], [1, -6.6]], 0.1); // Gebälk, rechts abgebrochen
  shape(p, 13, T.ROOF_BD, [[-8.5, -7.4], [-7.2, -8.6], [-3.6, -10.3], [-1.4, -9.3], [-0.9, -8.5], [0.2, -8.2], [0.7, -7.4]], 0.11); p.add(15, T.ROOF_B, [[-8, -7.5], [-7, -8.5], [-3.6, -10.1], [-4.4, -7.5]], HALB);
  for (let i = 0; i < 5; i++) line(p, 16, T.HATCH, [[-3.6 + (i - 2) * 0.35, -9.9 + Math.abs(i - 2) * 0.2], [-3.6 + (i - 2) * 1.6, -7.5]], 0.12, 0.08);
  p.group(); bloecke(p, 5.4, 1.1, 2.2, 0.5, 6, 0.6, [T.WHITE_D, T.STONE, T.WHITE]);
  p.group(); // Efeu steigt an drei Säulen und über das Dach
  for (const [x, h] of [[-7, 7.6], [0.2, 5], [3.8, 2.9]]) for (let i = 0; i < 9; i++) { const t = i / 8; p.add(1, i % 3 ? T.LEAF_D : T.LEAF_M, blob(x + Math.sin(i * 1.4) * 0.45, -h * t, 0.55 - t * 0.2, 0.42 - t * 0.12, 7, p.rng, 0.35)); }
}

function laiquendi(p) {
  p.group();
  const stein = (x, y, h, d) => { p.add(0, T.SHADOW, oval(x + 0.8, y, 1.4, 0.28, 9)); const r = chaikin([[x - 0.9, y], [x - 0.7 + d, y - h * 0.7], [x + d, y - h], [x + 0.7 + d, y - h * 0.65], [x + 0.95, y]], 1); shape(p, 1, T.STONE_L, r, 0.13); p.add(3, T.ROCK_D, [[x + 0.3, y], [x + 0.3 + d, y - h * 0.85], [x + 0.7 + d, y - h * 0.65], [x + 0.9, y]], HALB); line(p, 4, T.LEAF_D, [[x - 0.2, y - 0.6], [x - 0.3 + d * 0.5, y - h * 0.5], [x + d - 0.05, y - h * 0.82]], 0.16, 0.08); for (let i = 1; i < 4; i++) for (const s of [-1, 1]) line(p, 4, T.LEAF_D, [[x - 0.25 + d * 0.4, y - h * 0.2 * i], [x - 0.25 + s * 0.45 + d * 0.4, y - h * 0.2 * i - 0.5]], 0.13, 0.04); };
  stein(-3.6, 0, 5.4, -0.3); stein(0.6, 0.6, 7, 0.2); stein(4.2, 0.1, 3.6, 0.5);
  for (let i = 0; i < 12; i++) { const x = -5.4 + p.rng() * 11, y = 0.2 + p.rng() * 0.9; for (const d of [-0.4, 0, 0.4]) line(p, 9, T.LEAF_D, [[x, y], [x + d, y - 0.9 - p.rng() * 0.5]], 0.14, 0.04); }
}

function rastDerMenschen(p) {
  boden(p, 0, 0.6, 6, 1.4, T.EARTH);
  bloecke(p, -4.6, -1.4, 1.8, 0.7, 9, 0.75);
  p.group();
  for (let r = 0, l = 0; r < 4; r++) for (let i = 0; i < 6 - r - (r > 1 ? 1 : 0); i++, l += 2) { const x = -7 + r * 0.45 + i * 0.95 + p.rng() * 0.2, y = -0.1 - r * 0.62 - Math.sin(i * 0.6) * 0.3; shape(p, l, (i + r) % 3 ? T.STONE : T.ROCK_M, oval(x, y, 0.55 + p.rng() * 0.12, 0.38, 8), 0.1); if (i > 2) p.add(l + 1, T.SHADOW, oval(x + 0.2, y + 0.08, 0.34, 0.26, 7)); } // Windschutz aus Lesesteinen
  p.group();
  p.add(0, T.TOWER_D, oval(2, 0.3, 1.9, 0.6, 14), HAUCH);
  Array.from({ length: 11 }, (_, i) => [2 + Math.cos(i * 0.571) * 2.3, 0.3 + Math.sin(i * 0.571) * 0.85]).sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => shape(p, 1 + i, i % 3 ? T.STONE : T.STONE_L, oval(x, y - 0.15, 0.42 + p.rng() * 0.16, 0.34, 8), 0.1));
  p.group();
  for (let i = 0; i < 5; i++) shape(p, i * 2, i % 2 ? T.STONE_L : T.STONE, oval(6.4 + (p.rng() - 0.5) * 0.3, 0.2 - i * 0.72, 1.05 - i * 0.16, 0.42, 9), 0.1); // Steinmann am Weg
}

function lossoth(p) {
  p.group();
  for (const d of [0, 1.1]) line(p, 0, T.SNOW_S, [[-13, 2 + d * 0.6], [-6, 1.4 + d * 0.7], [1, 0.5 + d * 0.7]], 0.34, 0.26, HALB);
  const mensch = (x, y, v, ton) => { p.group(); p.add(0, T.SHADOW, oval(x + 0.7, y, 1.3, 0.22, 9)); line(p, 0, T.BARK_D, [[x - 0.2, y - 1.8], [x - 0.7, y]], 0.62, 0.5); line(p, 0, T.BARK_D, [[x + 0.2, y - 1.8], [x + 0.8, y]], 0.62, 0.5); shape(p, 1, ton, chaikin([[x - 0.95, y - 1.4], [x - 0.8 + v * 0.5, y - 3.3], [x + v - 0.1, y - 4], [x + 0.75 + v, y - 3.4], [x + 0.95, y - 1.4]], 1), 0.1); p.add(3, T.SHADOW, [[x + 0.3 + v * 0.5, y - 3.6], [x + 0.75 + v, y - 3.3], [x + 0.9, y - 1.5], [x + 0.2, y - 1.5]]); shape(p, 4, ton, chaikin([[x - 0.45 + v, y - 3.5], [x - 0.5 + v, y - 4.6], [x + 0.1 + v, y - 5], [x + 0.75 + v, y - 4.5], [x + 0.6 + v, y - 3.6]], 1), 0.09); line(p, 6, T.WHITE_D, [[x + 0.3 + v, y - 4.8], [x + 0.78 + v, y - 4.3], [x + 0.55 + v, y - 3.6]], 0.2, 0.16); };
  line(p, 2, T.BARK_D, [[2.6, -0.9], [5.4, -1.9], [8, -2.3]], 0.12, 0.12);
  p.group();
  for (const d of [0, 0.8]) line(p, d ? 6 : 0, T.BARK_L, [[-4.6, 0.6 + d], [1.6, 0.4 + d], [2.7, -0.7 + d]], 0.3, 0.2);
  shape(p, 1, T.EARTH, chaikin([[-4.2, 0.4], [-4.1, -1.5], [-2, -2.3], [0.4, -1.9], [1.3, 0.3]], 1), 0.13); p.add(3, T.SHADOW, chaikin([[-0.8, 0.3], [-0.6, -2], [0.4, -1.9], [1.3, 0.3]], 1)); for (const x of [-3, -0.9]) line(p, 4, T.BARK_D, [[x - 0.1, -1.9], [x + 0.1, 0.3]], 0.17, 0.17);
  mensch(8.4, 0, 0.7, T.THATCH_D); mensch(-6.2, 1.4, 0.4, T.BARK_L);
  line(p, 9, T.BARK, [[-5.2, 1.4], [-4.4, -3.6]], 0.17, 0.12);
}

const E = (kurz, x, y, stage, scale, [half, up, down], de, en, tde, ten, canon, source, draw, mehr = {}) => ({ id: `gebirge-blaue_berge-${kurz}`, x, y, stage, scale, half, up, down, name_de: de, name_en: en, text_de: tde, text_en: ten, canon, source, draw, clear: true, ...mehr });

export const VOELKER = [
  E("dolmed", 2650, 918, 2, 0.5, [8, 9, 2.4], "Berg Dolmed", "Mount Dolmed", "Die höchste Höhe dieser Berge. Belegost lag nördlich davon, Nogrod im Süden. Der alte Wegstein der Zwerge trägt seinen Umriss.", "The greatest height of these mountains. Belegost lay to the north of it, Nogrod to the south. The old Dwarven waystone bears its outline.",
    "buch", "Das Silmarillion, Kapitel 10 (belegt: der Berg zwischen beiden Städten; ergänzt: Lage auf dieser Karte und der Wegstein)", dolmed),
  E("rerir", 2606, 680, 2, 0.5, [9.6, 6, 3.4], "Berg Rerir", "Mount Rerir", "Drei Kämme treffen sich an diesem Berg. An seinem Hang hielten die Noldor einst eine Feste, übrig ist ein Mauerring im Schnee.", "Three ridges meet at this mountain. On its slope the Noldor once held a fortress; a ring of wall in the snow is all that remains.",
    "buch", "Das Silmarillion, Kapitel 14 und 18 (belegt: Noldorfeste am Rerir; ergänzt: Lage auf dieser Karte und der Mauerring)", rerir),
  E("erzzug", 2684, 868, 3, 0.42, [18, 7.8, 2], "Erzzug der Zwerge", "Dwarves with Ore Ponies", "Zwei beladene Ponys, drei Zwerge. Wer in diesen Jahren durch das Auenland nach Westen zieht, ist oft auf dem Weg zu den Gruben hier.", "Two laden ponies, three Dwarves. Many who pass west through the Shire in these years are bound for the mines here.",
    "buch", "Der Herr der Ringe, Buch I, Kapitel 2 (belegt: Zwerge unterwegs zu ihren Bergwerken in den Blauen Bergen; ergänzt: dieser Zug)", erzzug),
  E("kohlenstollen", 2657, 904, 3, 0.5, [14.6, 9.6, 3.8], "Kohlenstollen", "Coal Working", "Kein Mithril, kein Gold. Im Exil gruben Durins Leute auch nach Kohle, wenn es sonst nichts zu verdienen gab.", "No mithril, no gold. In exile Durin's folk dug even for coal when there was nothing better to earn.",
    "buch", "Der Hobbit, Kapitel 1 (belegt: Kohlenabbau in den Jahren der Not; ergänzt: der Ort)", kohlenstollen),
  E("schmelzofen", 2644, 752, 2, 0.52, [12.6, 17.8, 3], "Schmelzofen der Vertriebenen", "Furnace of the Exiles", "Eisen gab dieses Gebirge her, viel mehr nicht. Thráin und Thorin schmiedeten es zu Dingen, die sich verkaufen ließen.", "Iron these mountains gave, and little else. Thráin and Thorin worked it into things that could be sold.",
    "buch", "Der Herr der Ringe, Anhang A, III (belegt: Arbeit vor allem in Eisen; ergänzt: der Ofen)", schmelzofen),
  E("nogrod", 2666, 1006, 2, 0.56, [17.4, 14, 4.2], "Trümmer von Nogrod", "Ruins of Nogrod", "Ein Tor, das niemand mehr durchschreitet. Nogrod zerbrach mit dem Land im Westen, am Ende des Ersten Zeitalters.", "A gate no one passes any more. Nogrod was broken with the land to the west at the end of the First Age.",
    "buch", "Das Silmarillion, Kapitel 10; Der Herr der Ringe, Anhang A, III (belegt: Zerstörung; ergänzt: Lage und Form der Reste)", nogrod),
  E("belegost", 2654, 843, 2, 0.56, [15.6, 14.6, 2.6], "Stufen von Belegost", "Stairs of Belegost", "Fensterhöhlen im Fels und eine Treppe ohne Ziel. Aus Belegost stammten die ersten Kettenhemden aus verbundenen Ringen.", "Empty windows in the rock and a stair that leads nowhere. Belegost first made mail of linked rings.",
    "buch", "Das Silmarillion, Kapitel 10 (belegt: Stadt am Osthang der Blauen Berge und ihre Kettenhemden; ergänzt: Lage und Form der Reste)", belegost),
  E("zwergenstrasse", 2628, 796, 3, 0.55, [16.6, 9, 6], "Alte Zwergenstraße", "Old Dwarf-road", "Platten, breiter als ein Wagen, dazwischen Gras. Über den Pass zog einst der Handel nach Beleriand, heute endet der Weg am Meer.", "Slabs wider than a cart, grass between them. Trade once crossed this pass into Beleriand; now the road ends at the sea.",
    "buch", "Das Silmarillion, Kapitel 10 (belegt: Straße der Zwerge über das Gebirge; ergänzt: dieser Abschnitt)", zwergenstrasse, { flat: true }),
  E("zwei-vaeter", 2648, 872, 3, 0.5, [12.4, 10.6, 3], "Kammer der zwei Väter", "Chamber of the Two Fathers", "Zwei leere Lager aus Stein. Zwei der sieben Väter der Zwerge sollen im Norden dieses Gebirges erwacht sein.", "Two empty beds of stone. Two of the seven fathers of the Dwarves are said to have woken in the north of these mountains.",
    "buch", "The Peoples of Middle-earth, „Of Dwarves and Men“ (belegt: Erwachen zweier Väter in den nördlichen Ered Luin; ergänzt: die Kammer)", zweiVaeter),
  E("noldorfeste", 2583, 691, 2, 0.55, [14, 12.4, 3.2], "Vergessene Feste der Noldor", "Forgotten Noldorin Fort", "Weißer Stein, wo sonst nur Zwerge bauten. Caranthirs Leute stiegen im Ersten Zeitalter in diese Berge und trafen hier auf die Zwerge.", "White stone where otherwise only Dwarves built. In the First Age Caranthir's people climbed into these mountains and met the Dwarves here.",
    "buch", "Das Silmarillion, Kapitel 13 und 18 (belegt: Begegnung mit den Zwergen in den Blauen Bergen, Caranthirs Feste am Rerir; ergänzt: diese zweite, kleinere Feste)", noldorfeste),
  E("celeborn", 2736, 1198, 3, 0.5, [11.8, 11.2, 2.8], "Halle im Laub", "Hall in the Leaves", "Fünf schlanke Säulen, zwei davon gebrochen, und ein Rest blaues Dach. Südlich des Lhûn wohnte Celeborn eine Zeit lang, ehe er weiter nach Osten zog.", "Five slender columns, two of them broken, and a remnant of blue roof. South of the Lune Celeborn dwelt for a time before he went further east.",
    "buch", "Der Herr der Ringe, Anhang B, Zweites Zeitalter (belegt: Celeborn südlich des Lhûn; ergänzt: der Ort)", celeborn),
  E("laiquendi", 2578, 940, 4, 0.45, [6.6, 7.6, 1.8], "Steine der Grünelben", "Stones of the Green-elves", "Drei Steine mit Ranken aus gemeißelten Blättern. Hier stieg Denethors Volk aus dem Gebirge nach Ossiriand hinab.", "Three stones with vines of carved leaves. Here Denethor's people came down from the mountains into Ossiriand.",
    "buch", "Das Silmarillion, Kapitel 10 (belegt: Zug der Nandor über die Blauen Berge; ergänzt: die Steine)", laiquendi),
  E("rast-der-menschen", 2632, 882, 4, 0.45, [7.8, 4.4, 2], "Rast der ersten Menschen", "Rest of the First Men", "Ein Windschutz, ein Feuerring, ein Steinmann. Über solche Pässe kam Bëors Volk in den Westen.", "A windbreak, a hearth ring, a cairn. Over passes like this the people of Bëor came into the West.",
    "buch", "Das Silmarillion, Kapitel 17 (belegt: Bëors Volk über die Blauen Berge; ergänzt: der Rastplatz)", rastDerMenschen),
  E("lossoth", 2790, 612, 4, 0.48, [13.4, 5.4, 2.8], "Schlitten der Lossoth", "Sledge of the Lossoth", "Die Schneemenschen vom Forochel kennen die Berge am Eis. Einst brachten sie hierher Nahrung für einen verlorenen König.", "The Snowmen of Forochel know the mountains by the ice. Once they brought food here to a lost king.",
    "buch", "Der Herr der Ringe, Anhang A, I (iii) (belegt: Hilfe für Arvedui bei den alten Zwergenminen im Norden; ergänzt: der Schlitten)", lossoth),
];
