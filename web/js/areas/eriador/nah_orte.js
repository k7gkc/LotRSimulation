/** Eriador aus der Nähe: überarbeitete Orte, namenlose Dörfer und Gräber. Grundriss und Maß wie in places.js. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { foliage } from "../../hires_fine.js";
import { MAT, ROOF, TAU, archRing, clip, fence, house, line, nature, offset, oval, path, pond, rect, shape, smoke, tufts } from "../../hires_kit.js";
import { fallenBlocks, mossy, oldColumn, oldWall, outcrop, drum } from "../../hires_masonry.js";
import { villageMen } from "../../hires_small.js";
import { ruinElven } from "../../hires_ruins.js";
import { PLACES as OLD, SMALL as OLD_SMALL } from "./places.js";
import { HAZE, PALE, SOFT, THIN, any, barrel, blades, board, crate, ground, r, shade, stone, tool, wicker } from "./nah_kit.js";
import { elostirion, hollinRuin, lastBridge, ostInEdhil, tharbad } from "./nah_zwei.js";

const GREENS = [T.LEAF_M, T.LEAF_D, T.LEAF_L, T.LEAF_D];
const shrub = (p, x, y, w, h = w * 0.7, tones = GREENS) => { p.group(); p.add(0, T.SHADOW, oval(x + w * 0.2, y, w * 0.6, h * 0.16, 10), THIN); foliage(p, 1, [[x, y - h * 0.45, w * 0.5, h * 0.5]], tones, p.rng); };
/** Blumen vor einer Wand: kurze Stiele, kleine gebrochene Köpfe. */
const border = (p, x0, x1, y, n, tones = [T.WHITE_D, T.ROOF_R, T.GOLD_D, T.ROOF_B]) => { blades(p, x0, x1, y, n * 2, 0.7); p.group(); for (let i = 0; i < n; i++) p.add(0, any(p, tones), oval(r(p, x0, x1), y - r(p, 0.3, 0.75), 0.11, 0.09, 6)); };

// ---------------------------------------------------------------------------------------------- Auenland
/** Smial im Hang: der Rasen hat Halme und Rippen, die Front ist aus Ziegel und Holz, davor wächst etwas. */
export function smial(p, x, y, w, h, o = {}) {
  const f = fx({ foot: { y: y + 0.2, len: h * 0.42 } }), j = () => r(p, -0.03, 0.03) * w;
  const mound = chaikin([[x - w * 0.56, y + 0.2], [x - w * 0.45 + j(), y - h * 0.44], [x - w * 0.22 + j(), y - h * 0.86], [x + w * 0.06 + j(), y - h], [x + w * 0.32 + j(), y - h * 0.72], [x + w * 0.56, y + 0.2]], 2);
  if (o.chimney) { // steht hinter der Kuppe im Rasen
    const cx = x + w * (o.cx ?? 0.2), t = y - h - 0.7; p.group(); if (o.smoke) smoke(p, cx + 0.3, t - 0.7, 0.62); p.card(cx, y - 0.4, () => { p.group();
    shape(p, 0, T.ROOF_RD, [[cx, y - h * 0.6], [cx + 0.05, t], [cx + 0.62, t], [cx + 0.66, y - h * 0.6]], 0.11); p.add(2, T.BARK_D, rect(cx + 0.36, t, cx + 0.62, y - h * 0.6), PALE);
    for (let i = 0; i < 4; i++) p.add(3, T.HATCH, rect(cx + 0.04, t + 0.3 + i * 0.32, cx + 0.62, t + 0.34 + i * 0.32)); shape(p, 3, T.ROCK_M, rect(cx - 0.1, t - 0.22, cx + 0.74, t), 0.08); });
  }
  p.card(x, y - 0.3, () => { p.group(); p.add(0, T.INK, offset(mound, 0.12), f); p.add(1, o.hill ?? T.HILL_M, mound, f); p.add(2, T.HILL_D, clip(mound, x + w * 0.24, y - h, x + w * 0.12, y), f);
  p.add(2, T.HILL_L, chaikin([[x - w * 0.42, y - h * 0.36], [x - w * 0.2, y - h * 0.8], [x + w * 0.02, y - h * 0.9], [x - w * 0.14, y - h * 0.58]], 2), fx({ soft: true, a: 0.7 }));
  p.group(); for (let i = 0; i < w * 5; i++) { const u = r(p, -0.44, 0.44), v = r(p, 0.3, 0.92) * (1 - (u * 2) ** 2 * 0.86), gx = x + u * w, gy = y - h * v, k = r(p, 0.25, 0.55); line(p, 0, u > 0.16 ? T.LEAF_D : any(p, [T.LEAF_D, T.GRASS, T.LEAF_M]), [[gx, gy], [gx + 0.05, gy - k * 0.6], [gx + r(p, -0.1, 0.2), gy - k]], 0.09, 0.02, THIN); } });
  // Front: Ziegelbogen, darin die runde Tür
  const R = o.r ?? Math.min(h * 0.27, 1.7), dy = y - R * 1.02, fw = R * 2.5;
  p.panel(x, y, () => {
  p.group(); p.add(0, T.INK, offset(archRing(x, y, fw, R * 2.42), 0.09)); p.add(1, T.THATCH_D, archRing(x, y, fw, R * 2.42)); p.add(2, T.BARK, archRing(x, y, fw, R * 2.42).filter(([a]) => a > x + fw * 0.2).concat([[x + fw * 0.2, y]]), PALE);
  for (let i = 1; i < 12; i++) { const a = Math.PI * (i / 12), c = -Math.cos(a), s = Math.sin(a); line(p, 3, T.HATCH, [[x + c * R * 1.02, dy - s * R * 1.02], [x + c * R * 1.24, dy - s * R * 1.36]], 0.06); }
  const door = oval(x, dy, R * 0.8, R * 0.8, 24);
  p.add(4, T.BARK_D, oval(x, dy, R * 0.98, R * 0.98, 24)); p.add(5, T.BARK_L, oval(x - R * 0.02, dy - R * 0.02, R * 0.91, R * 0.91, 24)); p.add(6, T.INK, oval(x, dy, R * 0.83, R * 0.83, 24));
  p.add(7, o.door ?? T.DOOR, door); p.add(8, T.SHADOW, clip(door, x + R * 0.25, dy - R, x + R * 0.1, dy + R)); p.add(8, T.SHADOW, chaikin([[x - R * 0.76, dy - R * 0.1], [x - R * 0.5, dy - R * 0.66], [x + R * 0.1, dy - R * 0.78], [x + R * 0.6, dy - R * 0.5], [x, dy - R * 0.55], [x - R * 0.5, dy - R * 0.3]], 1));
  for (const u of [-0.48, -0.24, 0, 0.24, 0.48]) { const hh = Math.sqrt(0.62 - u * u) * R; p.add(9, T.HATCH, rect(x + u * R - 0.025, dy - hh, x + u * R + 0.025, dy + hh)); }
  for (const v of [-0.38, 0.36]) line(p, 10, T.TOWER_M, [[x - R * 0.7, dy + v * R], [x - R * 0.1, dy + v * R * 0.96]], R * 0.09, R * 0.03); // Angelbänder
  p.add(10, T.GOLD_D, oval(x, dy, R * 0.1, R * 0.1, 10)); p.add(11, T.GOLD, oval(x - R * 0.03, dy - R * 0.03, R * 0.05, R * 0.05, 8));
  shape(p, 9, T.STONE_L, [[x - R * 0.95, y + 0.16], [x - R * 0.84, y - 0.1], [x + R * 0.84, y - 0.1], [x + R * 0.98, y + 0.16]], 0.07);
  for (const s of o.wins ?? [-1, 1]) {
    const wx = x + s * Math.max(w * 0.28, R * 1.9), wr = R * 0.42, wy = y - R * 1.05; p.group();
    p.add(0, T.BARK_D, oval(wx, wy, wr * 1.42, wr * 1.42, 18)); p.add(1, T.THATCH_D, oval(wx - 0.03, wy - 0.03, wr * 1.26, wr * 1.26, 18)); p.add(2, T.BARK_D, oval(wx, wy, wr, wr, 16)); p.add(3, T.WINDOW, oval(wx, wy, wr * 0.96, wr * 0.96, 16), fx({ a: 0.62 }));
    p.add(4, T.INK, rect(wx - 0.04, wy - wr, wx + 0.04, wy + wr)); p.add(4, T.INK, rect(wx - wr, wy - 0.04, wx + wr, wy + 0.04)); p.add(4, T.SHADOW, clip(oval(wx, wy, wr, wr, 16), wx - wr, wy - wr * 0.2, wx + wr, wy - wr * 0.5));
    shape(p, 5, T.BARK, rect(wx - wr * 1.2, wy + wr * 1.25, wx + wr * 1.2, wy + wr * 1.6), 0.06); border(p, wx - wr * 1.1, wx + wr * 1.1, wy + wr * 1.35, 5);
  } }, { front: true, near: 0.3 });
  if (o.bush !== false) { shrub(p, x - w * 0.47, y + 0.35, w * 0.17, w * 0.14); shrub(p, x + w * 0.45, y + 0.4, w * 0.14, w * 0.11, [T.LEAF_D, T.PINE_D, T.LEAF_M, T.PINE_D]); }
  blades(p, x - w * 0.55, x - R * 1.1, y + 0.3, w * 1.2, 0.7); blades(p, x + R * 1.1, x + w * 0.55, y + 0.3, w * 1.2, 0.7);
}

/** Gemüsebeet mit Reihen, Stangenbohnen und einer Gießkanne am Ende. */
function kitchenGarden(p, x, y, w, rows = 3) {
  ground(p, x, y, w * 0.6, rows * 0.42, T.EARTH, fx({ soft: true, a: 0.7 })); p.group();
  for (let i = 0; i < rows; i++) { const yy = y - rows * 0.26 + i * 0.62; line(p, 0, T.BARK, [[x - w / 2, yy + 0.1], [x, yy + 0.06], [x + w / 2, yy + 0.12]], 0.16, 0.12, PALE); for (let k = 0; k < w * 1.7; k++) { const gx = x - w / 2 + (k + 0.3 + p.rng() * 0.4) / 1.7; p.add(1, i % 2 ? T.LEAF_M : T.LEAF_D, chaikin(blob(gx, yy - 0.1, 0.2, 0.16, 7, p.rng, 0.3), 1)); p.add(2, T.LEAF_L, oval(gx - 0.06, yy - 0.17, 0.07, 0.05, 5), THIN); } }
}

function hobbiton(p) {
  tufts(p, 0, 2, 21, 7.4); p.group(); // Der Bühl, die Flanken voller Halme, darunter Hecken
  const hill = chaikin([[-19, 0], [-13, -5.6], [-6, -9.4], [3, -10], [10, -7], [18, 0]], 2);
  shape(p, 0, T.HILL_M, hill, 0.26); p.add(2, T.HILL_D, clip(hill, 9, -11, 5, 1), p.foot); p.add(3, T.HILL_L, chaikin([[-14, -4], [-7, -8.4], [0, -9], [-6, -5.6]], 2), fx({ soft: true, a: 0.75 }));
  p.group(); for (let i = 0; i < 150; i++) { const u = r(p, -0.86, 0.86), x = u * 18 - 0.4, y = -9.4 * (1 - u * u) * r(p, 0.1, 0.97), k = r(p, 0.35, 0.75); line(p, 0, x > 7 ? T.LEAF_D : any(p, [T.LEAF_D, T.GRASS, T.LEAF_M]), [[x, y], [x + 0.06, y - k * 0.6], [x + r(p, -0.1, 0.25), y - k]], 0.1, 0.02, THIN); }
  nature(p, "tree_leaf_1", -6.6, -8.6, 6, 8); nature(p, "tree_leaf_2", 13.6, -1.8, 5, 6.6);
  for (const [x, y, w] of [[-11.4, -4.2, 2.1], [-9.6, -5.2, 1.7], [8.8, -5.2, 2], [10.6, -3.6, 1.6]]) shrub(p, x, y, w);
  smial(p, 1, -3, 12, 6.8, { r: 1.75, chimney: true, smoke: true, bush: false }); shrub(p, -4.6, -2.5, 1.9); shrub(p, 6.8, -2.5, 2.1); border(p, -2.8, -1.2, -2.6, 9); border(p, 3.2, 4.8, -2.6, 9);
  smial(p, -13, 0.4, 7.4, 3.9, { door: T.ROOF_BD, chimney: true, wins: [1] });
  smial(p, 12.4, 1.2, 7.6, 4, { door: T.GOLD_D, wins: [-1] });
  path(p, [[1, -3], [2.4, 0], [-1.4, 2.6], [0, 8]], 0.9, 1.5); path(p, [[-13, 0.6], [-9, 2.4], [-1.4, 2.8], [6, 3], [12.4, 1.6]], 0.6, 0.7);
  p.group(); for (const x of [-0.9, 3.3]) { shape(p, 0, T.BARK, rect(x - 0.17, -2.7, x + 0.17, -1.2), 0.08); p.add(2, T.THATCH_D, rect(x - 0.24, -2.84, x + 0.24, -2.68)); }
  shape(p, 0, T.BARK_L, [[-0.7, -2.3], [0.5, -2.05], [0.5, -0.95], [-0.7, -1.3]], 0.07); for (const u of [-0.4, -0.1, 0.2]) line(p, 2, T.HATCH, [[u, -2.24], [u, -1.1]], 0.05); line(p, 2, T.TOWER_M, [[-0.68, -2], [0.3, -1.8]], 0.07, 0.03); // Gartentor, steht offen
  fence(p, 3.4, 8.8, -1.4, 0.8); fence(p, -6.4, -1, -1.4, 0.8); blades(p, 3.2, 9, -1.3, 14, 0.6); blades(p, -6.6, -0.8, -1.3, 14, 0.6);
  smial(p, -7.4, 5, 7, 3.6, { door: T.ROOF_RD, chimney: true, wins: [-1] });
  // Mühle: der Graben mündet in den Mühlteich der Karte
  pond(p, 12.6, 7, 4.6, 1.2);
  house(p, 7.8, 5.8, 4, 3, MAT.stone, ROOF.thatch, { rh: 2.4, win: 2, chimney: true });
  p.group(); const [cx, cy, R] = [10.8, 5.2, 1.85]; p.add(0, T.INK, oval(cx, cy, R, R, 26)); p.add(1, T.BARK, oval(cx, cy, R * 0.94, R * 0.94, 26)); p.add(2, T.BARK_D, oval(cx, cy, R * 0.76, R * 0.76, 24));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; line(p, 3, T.BARK_L, [[cx, cy], [cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92]], 0.15, 0.12); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; line(p, 4, T.BARK_L, [[cx + Math.cos(a) * R * 0.76, cy + Math.sin(a) * R * 0.76], [cx + Math.cos(a) * R * 1.05, cy + Math.sin(a) * R * 1.05]], 0.12, 0.1); }
  p.add(5, T.TOWER_M, oval(cx, cy, 0.2, 0.2, 10)); for (let i = 0; i < 4; i++) p.add(6, T.FOAM, oval(cx + r(p, -1, 1.6), 6.9 + r(p, -0.15, 0.2), r(p, 0.2, 0.5), 0.1, 8), THIN);
  crate(p, 5, 6.2, 0.9, 0.7); wicker(p, 4, 6.5, 0.8, 0.5, [T.SAND, T.THATCH]);
  nature(p, "tree_leaf_1", -15, 6.4, 5.6, 7); kitchenGarden(p, -2.6, 7, 3.2, 3); tool(p, -0.8, 7.3, 1.5, 0.3, "spade");
  // Vor Beutelsend: Bank, Werkzeug, Körbe
  board(p, -3.4, -1.9, -2.3, 0.42); tool(p, 4.5, -2.6, 1.6, -0.35, "rake"); wicker(p, 5.5, -2.2, 0.7, 0.45, [T.ROOF_R, T.LEAF_L]);
}

/** Wasserau: Häuser am Weiher. Der Weiher ist unregelmäßig und von Binsen gesäumt, keine blaue Scheibe. */
function bywater(p) {
  tufts(p, 0, 1.4, 15, 4.2);
  const ring = chaikin([[-9.4, 3.2], [-7.4, 2.1], [-3.4, 2.4], [0.6, 1.6], [5, 2.2], [8.8, 2.5], [10.2, 3.6], [7.4, 5], [3, 5.2], [-0.6, 4.7], [-4.2, 5.5], [-8, 4.8]], 2), mid = (k) => ring.map(([x, y]) => [lerp(0.6, x, k), lerp(3.5, y, k)]);
  p.group(); p.add(0, T.EARTH, offset(ring, 0.5), SOFT); p.add(1, T.RIVER_BANK, offset(ring, 0.08), fx({ a: 0.55 })); p.add(2, T.RIVER, ring); p.add(3, T.WATER, mid(0.72), fx({ soft: true, a: 0.55 }));
  for (let i = 0; i < 9; i++) { const x = r(p, -6.5, 7.5), y = r(p, 2.8, 4.5), l = r(p, 0.5, 1.1); line(p, 4, T.WATER_L, [[x - l, y], [x, y - 0.08], [x + l, y + 0.03]], 0.09, 0.03); }
  for (const [a, b, y] of [[-9.6, -5, 2.6], [4, 9.6, 2.5], [-8.4, -3, 5.4], [2, 8, 5.2]]) { blades(p, a, b, y, 22, 1.5, [T.LEAF_D, T.MOSS, T.LEAF_M]); p.group(); for (let i = 0; i < 5; i++) { const x = r(p, a, b); p.add(0, T.BARK, oval(x, y - r(p, 1.1, 1.5), 0.08, 0.26, 7)); } }
  house(p, -5.2, -0.6, 5.4, 2.8, MAT.stone, ROOF.thatch, { rh: 2.4, win: 2, chimney: "smoke", round: true }); house(p, 5.8, -0.4, 5, 2.6, MAT.white, ROOF.thatch, { rh: 2.2, win: 2, chimney: true, round: true });
  smial(p, -11, 1.4, 6.6, 3.3, { wins: [1] }); smial(p, 11.2, 1.4, 6.4, 3.2, { door: T.GOLD_D, wins: [-1] });
  p.group(); for (const x of [-1.2, 0, 1.2]) line(p, 0, T.BARK_D, [[x, 3.8], [x, 2.6]], 0.16); shape(p, 1, T.BARK_L, [[-1.7, 1], [0.9, 1], [1.7, 2.9], [-1.5, 2.9]], 0.1); for (const v of [1.4, 1.8, 2.2, 2.6]) line(p, 3, T.HATCH, [[-1.6, v], [1.4 - (2.9 - v) * 0.3, v]], 0.05); // Steg
  tool(p, 2.2, 0.2, 1.7, 0.3, "rake"); barrel(p, -8.3, 0, 0.8, 1); shrub(p, 8.8, 0, 1.4); border(p, -7.6, -6, -0.3, 7); nature(p, "tree_leaf_2", 13, -2, 4.4, 5.8);
}

/** Nadelhohl: zwei Smials über dem Bach, davor Birken und Holzstapel. */
function needlehole(p) {
  tufts(p, 0, 1.4, 12, 3.4); path(p, [[-10, 2.6], [-4, 1.6], [3, 1.4], [9, 2.8]], 0.7, 0.8);
  nature(p, "tree_pine_1", -9.6, -0.6, 3, 6); nature(p, "tree_pine_2", 9.4, -0.8, 2.8, 5.6);
  smial(p, -4.4, 0.6, 8, 4, { door: T.ROOF_BD, chimney: true, smoke: true, wins: [-1, 1] }); smial(p, 4.8, 1.2, 7, 3.5, { door: T.THATCH_D, chimney: true, wins: [1] });
  p.group(); for (let i = 0; i < 9; i++) shape(p, i % 3, T.BARK_L, oval(-9 + (i % 5) * 0.52 + (i > 4 ? 0.26 : 0), 1.5 - (i > 4 ? 0.44 : 0), 0.25, 0.23, 9), 0.06);
  kitchenGarden(p, 0.4, 3.6, 4.2, 2); tool(p, 1.6, 0.9, 1.6, -0.2, "hoe");
}

const DOORS = [T.DOOR, T.ROOF_BD, T.GOLD_D, T.ROOF_RD, T.THATCH_D];
/** Namenlose Auenland-Weiler: Grundrisse wechseln, kein eigener Teich. */
function shireHamlet(p, v = 0) {
  const k = v % 3, d = any(p, DOORS), e = any(p, DOORS); tufts(p, 0, 1.4, 12.6, 3.2);
  if (k === 0) { path(p, [[-12, 2.8], [-2.5, 1.4], [5.5, 1.8], [12.5, 3.2]], 0.7, 0.9); smial(p, -5.6, 0.4, 9, 4.3, { door: d, chimney: true, smoke: true }); smial(p, 5.8, 1.2, 7.6, 3.6, { door: e, chimney: true, wins: [-1] }); kitchenGarden(p, -8.6, 3.2, 4, 3); nature(p, "tree_leaf_1", 11, -0.8, 3.8, 5.2); }
  else if (k === 1) { smial(p, 0, -0.4, 13, 5.4, { door: d, chimney: true, smoke: true }); for (let i = 0; i < 12; i++) if (i !== 5 && i !== 6) stone(p, -9 + i * 1.65, 2 + Math.sin((i / 11) * Math.PI) * 0.6, 1.5, 0.8, { moss: i % 3 === 0 }); path(p, [[0, -0.2], [0.4, 1.8], [-0.8, 3.8]], 0.8, 1); nature(p, "tree_leaf_2", -10.4, -0.1, 4, 5.4); }
  else { smial(p, -8, 1.2, 6.6, 3.2, { door: d, chimney: true, wins: [1] }); smial(p, 1, -0.6, 8.4, 4, { door: e, chimney: true, smoke: true }); smial(p, 9, 1.6, 6, 2.9, { wins: [-1] }); path(p, [[-9, 1.8], [-3, 2.4], [2, 1.4], [9, 2.4]], 0.6, 0.6); kitchenGarden(p, -2.4, 3.6, 4.4, 2); }
}

/** Die Auenland-Dörfer mit Namen: jedes mit eigener Reihe von Smials und etwas, das nur dort steht. */
const hamlet = (holes, extra) => (p) => {
  tufts(p, 0, 1.4, 12, 3.4); path(p, holes.map(([x, y]) => [x, y + 0.9]), 0.6, 0.7);
  for (const [x, y, w, d, o] of [...holes].sort((a, b) => a[1] - b[1])) smial(p, x, y, w, w * 0.5, { door: d, chimney: w > 6, ...o });
  extra(p);
};
const NAMED = {
  Waymeet: hamlet([[-7, -2.2, 6.4, T.GOLD_D, { wins: [-1] }], [3.4, -2.8, 6.8, T.ROOF_BD, { smoke: true }], [-4, 2.4, 7.2, T.ROOF_RD, {}], [7.4, 1.8, 6.6, T.DOOR, { wins: [1] }]], (p) => { p.group(); line(p, 0, T.BARK_D, [[1.4, 3.6], [1.4, -0.2]], 0.18, 0.14); for (const [y, s] of [[0.1, 1], [0.6, -1], [1.1, 1]]) shape(p, 1, T.BARK_L, [[1.4 - s * 0.2, y], [1.4 + s * 1.4, y - 0.06], [1.4 + s * 1.7, y + 0.13], [1.4 + s * 1.4, y + 0.32], [1.4 - s * 0.2, y + 0.3]], 0.06); board(p, 2.4, 4, 3.4, 0.45); blades(p, 0.6, 2.2, 3.7, 7, 0.7); }), // Wegkreuz
  Tuckborough: hamlet([[-5.6, -2.8, 7, T.GOLD_D, {}], [3.6, -3, 7.6, T.DOOR, { smoke: true }], [-1.2, 1.8, 9, T.ROOF_RD, { smoke: true }], [8.4, 1.4, 5.4, T.THATCH_D, { wins: [-1] }]], (p) => { shrub(p, -8.6, 2.4, 1.8); wicker(p, 4.6, 2.8, 0.8, 0.5, [T.LEAF_L, T.GOLD_D]); kitchenGarden(p, -7, 4, 4, 2); }),
  Budgeford: hamlet([[-6, 0.6, 7.4, T.ROOF_BD, { smoke: true }], [2.6, -2, 6.6, T.ROOF_RD, {}], [6, 2.4, 6.2, T.DOOR, { wins: [-1] }]], (p) => { fence(p, -10.4, -6.6, 2.6, 0.8); barrel(p, -1.4, 1.4, 0.8, 1); barrel(p, -0.6, 1.7, 0.7, 0.9); nature(p, "tree_leaf_1", 10, -1.6, 3.6, 5); }),
  Pincup: hamlet([[-4.6, -1, 7.2, T.DOOR, { smoke: true }], [4.4, 1, 6.6, T.GOLD_D, {}]], (p) => { nature(p, "tree_leaf_2", -9, -0.4, 3.4, 5); for (let i = 0; i < 6; i++) stone(p, -1.8 + i * 0.9, 3 - i * 0.1, 0.9, 0.6, { moss: i % 2 }); }),
  Nobottle: hamlet([[-4.8, 0.4, 7.8, T.ROOF_BD, {}], [4.4, -1.4, 6.4, T.THATCH_D, { smoke: true }]], (p) => { kitchenGarden(p, 4.4, 2.8, 5, 3); tool(p, 7.4, 2.4, 1.6, -0.3, "hoe"); nature(p, "tree_leaf_4", -9.4, 0, 3, 4.8); }),
  Oatbarton: hamlet([[-5, 0.4, 7, T.GOLD_D, { smoke: true }], [4.8, -0.6, 7, T.ROOF_RD, {}]], (p) => { p.group(); for (const [x, y] of [[-0.6, 2.8], [0.9, 3.1], [2.3, 2.7]]) { for (const d of [-0.34, -0.12, 0.12, 0.34]) line(p, 0, T.THATCH, [[x + d, y], [x + d * 0.3, y - 0.8], [x + d * 1.3, y - 1.4]], 0.2, 0.09); line(p, 1, T.THATCH_D, [[x - 0.2, y - 0.8], [x + 0.2, y - 0.8]], 0.12); } shrub(p, 9, 0.6, 1.8); }), // Hafergarben
  Brockenborings: hamlet([[-4.4, -1.4, 7, T.DOOR, {}], [4.8, 0.8, 7.4, T.ROOF_RD, { smoke: true }]], (p) => { for (const [x, y, w] of [[-8.6, 1.6, 2], [-7, 2.3, 1.3], [-0.2, 2.8, 1.5], [1.2, 3.2, 1]]) stone(p, x, y, w, w * 0.62, { moss: true }); shade(p, -4, 2.4, 1.6, 0.3); p.group(); p.add(0, T.EARTH, chaikin([[-5.4, 2.5], [-4.6, 1.5], [-3.4, 1.4], [-2.6, 2.5]], 1)); p.add(1, T.INK, oval(-4, 2.2, 0.5, 0.36, 10)); }), // Dachsbau
  Greenfields: hamlet([[-4.8, 0.2, 7, T.ROOF_BD, { smoke: true }], [4.6, -0.8, 6.8, T.DOOR, {}]], (p) => { stone(p, 0.4, 2.8, 1.5, 2.2, { moss: true }); p.group(); for (let i = 0; i < 3; i++) line(p, 0, T.INK, [[0, 1.4 + i * 0.35], [0.5, 1.36 + i * 0.35]], 0.06, 0.04, THIN); border(p, -1, 1.8, 3, 9, [T.WHITE_D, T.GOLD_D]); }), // Gedenkstein der Schlacht
  Longbottom: hamlet([[-6, -0.4, 7.4, T.GOLD_D, { smoke: true }], [4.4, -1.8, 6.6, T.ROOF_RD, {}]], (p) => { p.group(); for (const x of [3, 5.6, 8.2]) line(p, 0, T.BARK_D, [[x, 3.2], [x, 0.4]], 0.16, 0.13); shape(p, 1, T.THATCH_D, [[2.2, 0.8], [3.4, -0.4], [8, -0.4], [9, 0.8]], 0.1); for (let i = 0; i < 9; i++) { const x = 3.3 + i * 0.6; p.add(0, i % 2 ? T.LEAF_Y : T.BARK_L, chaikin([[x - 0.18, 0.8], [x + 0.18, 0.8], [x + 0.24, 1.8], [x, 2.4], [x - 0.24, 1.8]], 1)); } blades(p, 2.4, 9, 3.3, 14, 0.7); }), // Trockendach für Pfeifenkraut
};

/** Bruinen-Furt: Trittplatten, Kies mit Hufspuren, ein niedriger Uferabsatz und eine schlanke Wegleuchte der Elben. */
function bruinenFord(p) {
  ground(p, -8, 3.6, 4.4, 1.6, T.SAND_D); ground(p, 1.6, 5, 4, 1.4, T.SAND_D); p.group();
  for (let i = 0; i < 70; i++) { const w = i % 2, x = w ? r(p, -12, -6.4) : r(p, -0.4, 5), y = (w ? 3.8 : 5.4) + r(p, -1.5, 1.5) - (w ? 0 : (x - 2) * 0.12), k = r(p, 0.1, 0.3); shape(p, 0, any(p, [T.STONE, T.STONE_L, T.ROCK_M, T.WHITE_D]), oval(x, y, k, k * 0.6, 7), 0.05); } // Kies
  for (const [x, y, w] of [[-5.9, 4.1, 1.7], [-4.4, 4.5, 2], [-2.6, 4.7, 2.2], [-0.8, 5.2, 1.9]]) { p.group(); p.add(0, T.INK, chaikin(blob(x, y + 0.16, w * 0.52, w * 0.2, 10, p.rng, 0.1), 1), THIN); shape(p, 1, T.STONE_L, chaikin(blob(x, y, w * 0.5, w * 0.19, 10, p.rng, 0.1), 1), 0.08); p.add(3, T.WHITE_D, chaikin(blob(x - 0.1, y - 0.06, w * 0.34, w * 0.1, 8, p.rng, 0.15), 1), THIN); line(p, 3, T.FOAM, [[x - w * 0.6, y + 0.34], [x, y + 0.42], [x + w * 0.5, y + 0.3]], 0.1, 0.03); }
  for (const [x, y, w, h] of [[8.6, 2.4, 4.4, 3.2], [13.4, 2.6, 6, 4.2], [18.6, 2.4, 5.4, 3.4], [23, 2.4, 4, 2.2], [11, -1.6, 5, 2.6], [17, -1.8, 5.6, 2.8]].sort((a, b) => a[1] - b[1])) outcrop(p, x, y, w, h);
  p.group(); line(p, 0, T.EARTH, chaikin([[0.8, 5.5], [4.6, 5.5], [8, 4.8], [10, 2.8], [10.9, 0], [11.8, -2.8], [13.2, -5.2]], 2, false), 1, 0.45, SOFT);
  p.group(); const neck = [[14.6, -2.6], [14.9, -5], [14.4, -7], [13.2, -7.7], [12.4, -7.2]]; line(p, 0, T.INK, chaikin(neck, 2, false), 0.36, 0.16); line(p, 1, T.WHITE_D, chaikin(neck, 2, false), 0.25, 0.09); for (const [a, b] of [[13.7, -4.2], [15.6, -4]]) line(p, 1, T.STONE_L, [[14.7, -2.7], [(a + 14.7) / 2, -3.2], [a, b]], 0.22, 0.03); line(p, 2, T.INK, [[12.4, -7.2], [12.4, -6.7]], 0.06); p.add(1, T.GLOW, oval(12.4, -6.2, 1.2, 1.2, 14), HAZE); shape(p, 3, T.WINDOW, [[12.4, -6.8], [12.68, -6.3], [12.55, -5.7], [12.4, -5.5], [12.25, -5.7], [12.12, -6.3]], 0.07); // Wegleuchte
  p.group(); const log = chaikin([[-15, 5], [-12.6, 5.5], [-10.6, 6.2]], 1, false); line(p, 0, T.INK, log, 0.3, 0.74); line(p, 1, T.STONE_L, log, 0.2, 0.6); line(p, 2, T.STONE, log.map(([x, y]) => [x, y + 0.12]), 0.08, 0.2); for (const [a, b] of [[-9.6, 5.3], [-9.4, 6.2], [-9.9, 7]]) line(p, 1, T.STONE_L, [[-10.7, 6.2], [(a - 10.7) / 2, (b + 6.2) / 2 + 0.1], [a, b]], 0.26, 0.05); // Treibholz
  stone(p, -9, 3, 1.5, 3.4, { moss: true }); p.group(); for (let i = 0; i < 4; i++) line(p, 0, T.INK, [[-9.4, 0.7 + i * 0.42], [-9.1, 0.5 + i * 0.42], [-8.95, 0.8 + i * 0.42]], 0.07, 0.04, THIN);
  p.group(); for (let i = 0; i < 9; i++) { const x = -13.4 + i * 0.86 + (i % 2) * 0.2, y = 4.3 + (i % 2) * 0.42 - i * 0.03; line(p, 0, T.BARK_D, [[x + 0.14, y - 0.1], [x - 0.08, y - 0.13], [x - 0.12, y + 0.03], [x + 0.12, y + 0.08]], 0.06, 0.06, THIN); } // Hufspuren
  nature(p, "tree_leaf_4", 20.6, -4, 3, 5); shrub(p, 9, -3.4, 1.8); shrub(p, 22.6, 0.4, 2); blades(p, 6.4, 25, 3, 60, 1.1); blades(p, -14.6, -7.6, 2.4, 20, 0.9);
}

// ---------------------------------------------------------------------------------------------- Bockland und Bree
/** Brandyweinbrücke: breite alte Steinbrücke Arnors auf fünf Bögen, niedrige Brüstung, keine Türme. */
function brandywineBridge(p) {
  const x0 = -15.5, x1 = 15.5, deck = (x) => -1.2 - Math.cos((x / 15.5) * Math.PI * 0.5) * 1.5, xs = Array.from({ length: 21 }, (_, i) => lerp(x0, x1, i / 20)), low = 3, open = [];
  p.group(); for (let i = 0; i < 5; i++) { const w = i === 2 ? 5 : i % 4 ? 4.6 : 3.8, x = [-11.6, -6, 0, 6, 11.6][i]; open.push([x, w, low - deck(x) - 1.5 - Math.abs(x) * 0.03]); }
  const face = xs.map((x) => [x, deck(x)]).concat([[x1, low - 0.8]], ...open.slice().reverse().map(([x, w, h]) => archRing(x, low, w, h).reverse()), [[x0, low - 0.8]]);
  p.add(0, T.INK, offset(face, 0.17)); p.add(1, T.STONE, face); p.add(2, T.STONE_L, xs.map((x) => [x, deck(x)]).concat(xs.slice().reverse().map((x) => [x, deck(x) + 0.7])), THIN);
  for (const [x, w, h] of open) { const a = archRing(x, low, w, h), b = archRing(x, low, w + 0.8, h + 0.5); p.add(3, T.STONE_L, b.concat(a.slice().reverse()), THIN); p.add(4, T.ROCK_D, clip(archRing(x, low, w, h).concat(archRing(x + 0.7, low, w, h).reverse()), x - w * 0.1, 9, x - w * 0.1, -9), PALE); for (let k = 1; k < 9; k++) { const t = (k / 9) * Math.PI, r0 = w / 2, sy = low - h + r0; line(p, 5, T.HATCH, [[x - Math.cos(t) * r0, sy - Math.sin(t) * r0], [x - Math.cos(t) * (r0 + 0.4), sy - Math.sin(t) * (r0 + 0.45)]], 0.07); } }
  for (const x of [-8.9, -3.1, 3.1, 8.9]) { shape(p, 5, T.STONE, [[x - 0.62, low + 0.5], [x - 0.5, low - 2], [x, low - 2.7], [x + 0.5, low - 2], [x + 0.62, low + 0.5]], 0.1); p.add(7, T.ROCK_M, [[x + 0.05, low + 0.5], [x + 0.05, low - 2.6], [x + 0.5, low - 2], [x + 0.62, low + 0.5]], THIN); } // Eisbrecher
  for (let i = 0; i < 34; i++) { const x = r(p, x0, x1 - 1), y = deck(x) + r(p, 0.8, 1.9); p.add(6, T.HATCH, rect(x, y, x + r(p, 0.5, 1), y + 0.06)); }
  p.group(); for (let i = 0; i < 26; i++) { const x = lerp(x0, x1 - 1.1, i / 25), y = deck(x + 0.5); if (i === 17) continue; shape(p, i % 2, i % 5 ? T.STONE_L : T.STONE, [[x, y + 0.1], [x, y - 0.62 - r(p, 0, 0.1)], [x + 1.12, y - 0.62 - r(p, 0, 0.1)], [x + 1.12, y + 0.1]], 0.08); } // Brüstung, ein Stein fehlt
  for (const [x, y] of [[-12.6, 1.6], [4.2, 0.6], [9.4, 1.2], [-3.6, 1.6]]) mossy(p, x, y, 0.9, 0.4);
  for (const x of [-15.3, 15.3]) { p.group(); const y = deck(x); shape(p, 0, T.STONE, [[x - 0.55, y + 1.8], [x - 0.5, y - 1.5], [x, y - 1.9], [x + 0.5, y - 1.5], [x + 0.55, y + 1.8]], 0.1); p.add(2, T.ROCK_M, [[x + 0.05, y + 1.8], [x + 0.05, y - 1.85], [x + 0.5, y - 1.5], [x + 0.55, y + 1.8]], THIN); }
  p.group(); line(p, 0, T.BARK_D, [[-14.2, -1.8], [-14.2, -4.4], [-13.5, -4.5]], 0.14, 0.1); p.add(1, T.GLOW, oval(-13.5, -4, 0.7, 0.7, 12), HAZE); shape(p, 2, T.WINDOW, rect(-13.66, -4.3, -13.34, -3.8), 0.07);
  blades(p, -17, -13.6, 2.8, 14, 1.1); blades(p, 13.6, 17, 2.8, 14, 1.1);
}

/** Bree: viele kleine Steinhäuser am Hang, das Gasthaus am Tor nur eines davon, davor Wall und Hecke. */
function bree(p) {
  p.group(); const hill = chaikin([[-6, -2.6], [2, -10], [9, -12.6], [15, -8.6], [18, 0], [0, 1]], 2);
  shape(p, 0, T.HILL_M, hill, 0.26); p.add(2, T.HILL_D, clip(hill, 12.6, -14, 8.6, 1), p.foot); p.group(); for (let i = 0; i < 70; i++) { const x = r(p, -2, 15), y = r(p, -9.6, -3); if (y < -11 + Math.abs(x - 8) * 0.95) continue; line(p, 0, T.LEAF_D, [[x, y], [x + 0.2, y - 0.6]], 0.1, 0.02, THIN); }
  tufts(p, 0, 1.8, 18, 6); nature(p, "tree_leaf_2", 11.6, -7, 4.6, 6); nature(p, "tree_leaf_1", 4.6, -8, 4, 5.4); nature(p, "tree_leaf_4", -9.8, -4, 3.6, 5);
  const cot = (x, y, w, h, m, roof, o = {}) => house(p, x, y, w, h, m, roof, { rh: h * 0.95, win: 2, beams: m !== MAT.stone, chimney: true, ...o });
  for (const [x, y, w, k] of [[1.6, -5.4, 2.9, 0], [8.2, -6.2, 3, 1], [12.8, -4.2, 3.2, 0], [5, -4.4, 3.2, 2], [-3.4, -4.2, 3.2, 1], [9.4, -3, 3.4, 0], [-7.6, -2.8, 3.4, 0], [-12, -1.6, 3.6, 2], [13.6, -0.8, 3.4, 1]]) cot(x, y, w, 1.8, k === 1 ? MAT.white : MAT.stone, k === 2 ? ROOF.wood : k ? ROOF.red : ROOF.thatch, { chimney: k ? true : "smoke", gable: k === 2 });
  // Zum Tänzelnden Pony: drei Stockwerke zur Straße, zwei Flügel, dazwischen der Torbogen in den Hof
  house(p, 5.4, 0.6, 5, 3.6, MAT.white, ROOF.red, { rh: 2.6, win: 4, beams: true, door: false, chimney: "smoke" });
  house(p, 0.4, 1.2, 5.6, 5.4, MAT.white, ROOF.red, { gable: true, rh: 3.2, win: 3, beams: true, door: false, chimney: true });
  p.group(); for (const x of [-1.4, 0.4, 2.2]) { p.add(0, T.INK, rect(x - 0.42, -5.9, x + 0.42, -4.8)); p.add(1, T.WINDOW, rect(x - 0.32, -5.8, x + 0.32, -4.9), fx({ a: 0.7 })); p.add(2, T.INK, rect(x - 0.03, -5.8, x + 0.03, -4.9)); }
  p.add(0, T.INK, archRing(0.4, 1.2, 2.3, 3)); p.add(1, T.BARK_D, archRing(0.4, 1.2, 2, 2.8)); p.add(2, T.EARTH, [[-0.4, 1.2], [0, -0.2], [0.9, -0.2], [1.3, 1.2]], PALE); p.add(2, T.GLOW, oval(0.4, -0.6, 0.8, 0.8, 12), HAZE); // Durchgang in den Hof
  line(p, 3, T.BARK_D, [[2.9, -3.7], [4.9, -3.6]], 0.16, 0.12); shape(p, 3, T.BARK, rect(3.2, -3.45, 4.7, -1.95), 0.09); p.add(5, T.GOLD_D, offset(rect(3.2, -3.45, 4.7, -1.95), -0.1)); p.add(6, T.BARK_D, offset(rect(3.2, -3.45, 4.7, -1.95), -0.17)); p.add(7, T.WHITE, chaikin([[3.5, -2.2], [3.6, -2.75], [3.85, -2.95], [4, -3.25], [4.3, -3.05], [4.1, -2.85], [4.4, -2.7], [4.05, -2.6], [3.95, -2.3], [3.82, -2.15], [3.75, -2.5]], 1));
  barrel(p, -2, 1.7, 0.7, 0.9); barrel(p, -2.8, 1.9, 0.7, 0.9, { tone: T.BARK }); barrel(p, -2.4, 2.2, 0.66, 0.85); p.group(); p.add(0, T.GLOW, oval(1.9, -1.4, 0.8, 0.8, 12), HAZE); shape(p, 1, T.WINDOW, rect(1.76, -1.7, 2.04, -1.2), 0.07); board(p, 5.4, 7.2, 1.4, 0.45);
  cot(-6.6, 1.4, 3.8, 2.1, MAT.stone, ROOF.thatch, { chimney: "smoke" }); cot(-11.4, 2.4, 3.8, 2.1, MAT.white, ROOF.thatch); cot(10.4, 2.2, 3.8, 2.1, MAT.stone, ROOF.thatch); wicker(p, 8, 2.6, 0.7, 0.5, [T.LEAF_L, T.GOLD_D]); shrub(p, -8.8, 2, 1.4);
  // Wall mit Hecke, davor der Graben. Das Tor steht auf der Straße
  const rim = (a) => [-Math.cos(a) * 15.6, 3 + Math.sin(a) * 3.4]; p.group();
  const arc = Array.from({ length: 27 }, (_, i) => rim(Math.PI * (0.05 + (0.9 * i) / 26))), wing = [arc.filter(([x]) => x < -2.3), arc.filter(([x]) => x > 2.3)];
  for (const w of wing) { line(p, 0, T.BARK, w.map(([x, y]) => [x + 0.2, y + 1]), 1.1, 1.1, SOFT); line(p, 1, T.HILL_D, w.map(([x, y]) => [x, y + 0.5]), 1.1, 1.1, THIN); }
  for (const w of wing) for (const [x, y] of w) { p.group(); foliage(p, 0, [[x, y - 0.3, 0.95 + r(p, -0.1, 0.15), 0.8 + r(p, -0.1, 0.2)]], [T.LEAF_D, T.PINE_D, T.LEAF_M, T.PINE_D], p.rng); }
  path(p, [[0.4, 1.4], [0.6, 4], [-0.4, 6.2], [0, 9]], 1.4, 2); p.group();
  for (const s of [-1, 1]) { shape(p, 0, T.BARK, rect(s * 1.9 - 0.26, 3.6, s * 1.9 + 0.26, 7), 0.12); p.add(2, T.BARK_D, rect(s * 1.9 + 0.04, 3.6, s * 1.9 + 0.26, 7), THIN); } shape(p, 0, T.BARK_L, rect(-2.5, 3.3, 2.5, 3.8), 0.12);
  for (const s of [-1, 1]) { shape(p, 0, T.BARK_L, [[s * 1.65, 4.6], [s * 0.8, 4.9], [s * 0.8, 7.3], [s * 1.65, 6.9]], 0.09); line(p, 2, T.TOWER_M, [[s * 1.62, 5.2], [s * 0.85, 5.5]], 0.09); line(p, 2, T.TOWER_M, [[s * 1.62, 6.3], [s * 0.85, 6.6]], 0.09); } // offene Torflügel
  house(p, -4.2, 6.4, 1.7, 1.4, MAT.stone, ROOF.thatch, { rh: 1.2, win: 1, door: 0.4 }); // Torwärter
}

// ---------------------------------------------------------------------------------------------- Arnor
/** Fornost Erain: Königsburg auf drei Terrassen am Fuß der Höhen, seit tausend Jahren verlassen. */
function fornost(p) {
  tufts(p, 0, 1.6, 19, 5.6); const f = fx({ foot: { y: 3, len: 7 } });
  p.group(); const hill = chaikin([[-19, 3], [-14, -1.6], [-7, -5.4], [2, -6.4], [9, -4.4], [15, -0.8], [19, 3]], 2); p.add(0, T.HILL_D, hill, fx({ soft: true, a: 0.5, foot: f.foot })); p.add(1, T.MOSS, hill.map(([x, y]) => [x * 0.86, y + 0.7]), fx({ a: 0.32, feather: 1.6, foot: f.foot })); for (let i = 0; i < 60; i++) { const x = r(p, -13, 13), y = r(p, -4, 1.6); line(p, 2, T.LEAF_D, [[x, y], [x + 0.2, y - 0.7]], 0.1, 0.02, THIN); }
  // Oberburg: gespaltener Bergfried und Halle ohne Dach
  oldWall(p, -3.2, 3.4, -4.6, [[0, 5.2], [0.12, 8.6], [0.26, 9.2], [0.38, 6.4], [0.5, 4.2], [0.62, 5.4], [0.8, 7.4], [0.92, 6.6], [1, 3]], { arches: [[0.1, 1.7, 3]], round: true });
  oldWall(p, 4.4, 10, -3.4, [[0, 1.4], [0.2, 3.6], [0.5, 3.2], [0.76, 2], [1, 0.6]], { arches: [[6.4, 1.1, 2]] }); oldWall(p, -9.4, -4.2, -3.6, [[0, 0.8], [0.3, 2.4], [0.7, 3.8], [1, 2.2]], { arches: [[-6, 1.1, 2.2]] });
  fallenBlocks(p, 1, -3.4, 4, 8);
  // Mittlere Terrasse: Säulengang und Treppe
  for (const [x, h] of [[-8.6, 3.2], [-6, 1.4], [-3.4, 2.6], [5.2, 2.2], [7.8, 3.6]]) oldColumn(p, x, -0.6, 0.9, h); drum(p, 10.4, 0, 0.5, 1.8, -1);
  p.group(); for (let i = 0; i < 6; i++) { const w = 1.7 + i * 0.16, y = -1.9 + i * 0.66; shape(p, i, i % 2 ? T.STONE : T.STONE_L, [[-w + 0.6, y], [w + 0.6, y - 0.05], [w + 0.66, y + 0.5], [-w + 0.54, y + 0.5]], 0.08); } for (const [x, y] of [[-0.6, 0], [1.6, 1]]) mossy(p, x, y, 0.7, 0.22);
  // Untere Mauer mit dem Tor des Königs
  oldWall(p, -16.4, -3.2, 3, [[0, 1], [0.1, 2.6], [0.3, 3.4], [0.45, 2.2], [0.62, 3], [0.8, 5.6], [0.95, 6], [1, 4.8]], { arches: [[-12.4, 1.2, 1.9]] }); oldWall(p, 4, 16.6, 3.2, [[0, 4.6], [0.06, 5.4], [0.22, 3.2], [0.4, 1.6], [0.6, 2.8], [0.8, 1.2], [1, 0.5]], { arches: [[10.6, 1.2, 1.9]] });
  fallenBlocks(p, 2.4, 3.8, 4, 9); fallenBlocks(p, -10, 3.8, 5, 6); fallenBlocks(p, 13, 4, 3.4, 5);
  nature(p, "tree_leaf_1", -17, 4.4, 4.2, 5.8); nature(p, "bush_1", 15.8, 5, 3, 2.6); nature(p, "tree_leaf_4", 11.6, -3.4, 3, 4.4); blades(p, -16, -4, 3.4, 40, 1); blades(p, 4, 17, 3.6, 40, 1);
}

/** Hügelgräber der Höhen: fünf Grundformen nach Lage. Die Karte lässt sich ähnliche Gräber eine Zeichnung teilen, zu sehen sind deshalb nur drei. */
const BARROWS = [[3162, 1035, 0], [3138, 1041, 1], [3162, 1074, 2], [3132, 1080, 3], [3157, 1103, 4]];
function barrow(p, v = 0, o) {
  const k = o ? BARROWS.reduce((a, b) => (Math.hypot(b[0] - o.x, b[1] - o.y) < Math.hypot(a[0] - o.x, a[1] - o.y) ? b : a))[2] : v % 5;
  const mound = (x, y, w, h, skew = 0) => {
    const f = fx({ foot: { y: y + 0.3, len: h * 0.62 } }), c = chaikin([[x - w * 0.54, y + 0.3], [x - w * 0.4, y - h * 0.42], [x - w * 0.18 + skew, y - h * 0.9], [x + w * 0.08 + skew, y - h], [x + w * 0.33, y - h * 0.62], [x + w * 0.54, y + 0.3]], 2); p.group();
    p.add(0, T.INK, offset(c, 0.13), f); p.add(1, T.HILL_M, c, f); p.add(2, T.HILL_D, clip(c, x + w * 0.2 + skew, y - h, x + w * 0.06, y), f); p.add(2, T.HILL_L, chaikin([[x - w * 0.34, y - h * 0.4], [x - w * 0.16 + skew, y - h * 0.82], [x + skew, y - h * 0.9], [x - w * 0.08, y - h * 0.55]], 2), fx({ soft: true, a: 0.6 }));
    p.group(); for (let i = 0; i < w * 3.4; i++) { const u = r(p, -0.42, 0.42), gy = y - h * r(p, 0.1, 0.95) * (1 - (2 * u) ** 2 * 0.9); line(p, 0, any(p, [T.LEAF_D, T.THATCH_D, T.MOSS]), [[x + u * w, gy], [x + u * w + 0.3, gy - r(p, 0.4, 0.8)]], 0.1, 0.02, THIN); }
  };
  const slab = (x, y, w, h, lean) => { p.group(); const c = [[x - w / 2, y], [x - w * 0.42 + lean * 0.7, y - h * 0.8], [x - w * 0.1 + lean, y - h], [x + w * 0.4 + lean, y - h * 0.86], [x + w / 2, y]]; p.add(0, T.SHADOW, oval(x + w * 0.6, y, w * 0.9, 0.22, 10), THIN); shape(p, 1, T.STONE, c, 0.12); p.add(3, T.ROCK_D, [c[2], c[3], c[4], [x + w * 0.08, y]], THIN); p.add(3, T.STONE_L, [c[1], c[2], [x - w * 0.02 + lean * 0.5, y - h * 0.5], [x - w * 0.36, y - h * 0.3]], THIN); };
  const gate = (x, y, w, h) => { slab(x - w * 0.62, y, 1, h, 0.1); slab(x + w * 0.62, y, 1, h * 0.95, -0.12); p.group(); p.add(0, T.INK, [[x - w * 0.42, y], [x - w * 0.36, y - h * 0.86], [x + w * 0.36, y - h * 0.86], [x + w * 0.42, y]]); shape(p, 1, T.STONE_L, [[x - w * 1.05, y - h * 0.8], [x - w * 0.95, y - h * 1.1], [x + w * 0.9, y - h * 1.17], [x + w * 1.02, y - h * 0.84]], 0.12); p.add(3, T.MOSS, chaikin([[x - w * 0.8, y - h * 1.08], [x - w * 0.2, y - h * 1.2], [x + w * 0.3, y - h * 1.12], [x - w * 0.2, y - h * 0.98]], 1), THIN); };
  if (k === 0) { mound(5, -1.6, 11, 3.6); mound(-3.4, 1, 17, 6, -0.6); slab(-4, -4.6, 1.1, 3.4, 0.3); gate(-3.6, 1.4, 1.7, 2.6); }
  else if (k === 1) { mound(0, 1, 21, 4.2, 1.6); slab(-9.4, 2, 0.9, 2.2, -0.4); slab(8.4, 2.2, 0.9, 1.6, 0.5); slab(0.4, -3, 1, 2.6, -0.2); } // geschlossen, langgestreckt
  else if (k === 2) { mound(-7, -1.2, 9, 3); mound(6.4, -1.6, 10, 4); mound(0, 1.4, 12, 4.8, 0.4); for (const [x, h] of [[-2.6, 1.6], [2.4, 2]]) slab(x, 2.4, 0.8, h, r(p, -0.3, 0.3)); }
  else if (k === 3) { mound(0, 1, 16, 5.6, 0.8); p.group(); p.add(0, T.EARTH, chaikin([[-3.6, 1.2], [-2.6, -2.4], [-0.4, -3.6], [1.4, -2], [2.2, 1.4]], 2), THIN); p.add(1, T.BARK_D, chaikin([[-2.2, 1.2], [-1.4, -1.4], [-0.3, -2.2], [0.8, -1], [1.2, 1.2]], 2), SOFT); gate(-0.4, 0.6, 1.2, 1.9); for (let i = 0; i < 6; i++) stone(p, -4 + i * 1.5 + r(p, -0.4, 0.4), 2 + r(p, -0.4, 0.6), r(p, 0.6, 1.2), r(p, 0.4, 0.7)); } // aufgebrochen
  else { mound(-1, 1, 18, 5.2, -1); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + (i / 6) * 0.8); slab(-1 - Math.cos(a) * 10.4, 1.6 + Math.sin(a) * 1.9, 0.9, r(p, 1.2, 2.8), r(p, -0.4, 0.4)); } } // Steinkranz
  blades(p, -10, 10, 2.6, 34, 0.9, [T.LEAF_D, T.THATCH_D, T.MOSS]);
}

/** Wachtürme Angmars, verschieden zerstört. Auch hier teilen sich mehrere eine Zeichnung, die häufigste ist die niedrige Ruine (5). */
const SPIRES = [[3445, 632], [3415, 680], [3456, 688], [3401, 698], [3464, 703], [3440, 706]];
function angmarSpire(p, v = 0, o) {
  const k = o ? SPIRES.reduce((a, b, i) => (Math.hypot(b[0] - o.x, b[1] - o.y) < Math.hypot(SPIRES[a][0] - o.x, SPIRES[a][1] - o.y) ? i : a), 0) : v % 6;
  const M = { l: T.TOWER_M, m: T.ASH, d: T.TOWER_D, dd: T.MORD_D }, snow = (x, y, w) => { p.group(); p.add(0, T.SNOW_S, chaikin([[x - w, y + 0.1], [x - w * 0.6, y - 0.3], [x + w * 0.3, y - 0.36], [x + w, y + 0.12], [x, y + 0.22]], 1), THIN); };
  const horn = (x, y, w, h, lean) => { const f = fx({ foot: { y: y + 0.4, len: h * 0.2 } }), c = [[x - w, y + 0.4], [x - w * 0.62 + lean * 0.4, y - h * 0.5], [x - w * 0.3 + lean * 0.8, y - h * 0.82], [x + lean, y - h], [x + w * 0.28 + lean * 0.7, y - h * 0.7], [x + w * 0.66 + lean * 0.3, y - h * 0.36], [x + w, y + 0.4]]; p.group(); p.add(0, T.INK, offset(c, 0.16), f); p.add(1, T.MORD_M, c, f); p.add(2, T.ASH, [c[1], c[2], c[3], [x + lean * 0.5, y - h * 0.45], [x - w * 0.3, y - h * 0.2]], fx({ a: 0.8, foot: f.foot })); p.add(2, T.MORD_D, [c[3], c[4], c[5], c[6], [x + w * 0.1, y + 0.4], [x + lean * 0.5, y - h * 0.5]], f); };
  const slit = (x, y, h, lit) => { p.group(); if (lit) p.add(0, T.MIST, oval(x, y, h * 0.8, h, 12), HAZE); p.add(1, T.INK, offset(archRing(x, y + h / 2, h * 0.34, h, true), 0.06)); if (lit) p.add(2, T.GHOST_D, archRing(x, y + h / 2, h * 0.28, h * 0.9, true)); };
  ground(p, 0, 0.8, 9, 1.7, T.ASH);
  if (k === 0) { oldWall(p, -2.4, 2.2, 0.8, [[0, 11], [0.16, 13.4], [0.34, 12], [0.6, 9.4], [0.8, 11.6], [1, 8.6]], { m: M, moss: 0, arches: [[-0.2, 1.1, 2.4]] }); oldWall(p, 2.4, 6.6, 1.2, [[0, 3.8], [0.4, 2.2], [1, 0.8]], { m: M, moss: 0 }); slit(-0.4, -5.2, 1.2, true); slit(-0.3, -8, 0.9); fallenBlocks(p, -5, 1.4, 2.4, 5, M); }
  else if (k === 1) { oldWall(p, -3, 2.8, 0.8, [[0, 7], [0.14, 8.2], [0.3, 7.4], [0.5, 5.4], [0.74, 3.6], [1, 1.4]], { m: M, moss: 0, arches: [[-0.6, 1.4, 2.6]] }); fallenBlocks(p, 4.4, 1.2, 3.6, 8, M); }
  else if (k === 2) { horn(0, 0.8, 4.2, 11, 1.8); oldWall(p, -7.6, -3.4, 1, [[0, 0.8], [0.6, 2.6], [1, 3.6]], { m: M, moss: 0 }); slit(-0.4, -3.6, 1.4); slit(0.6, -6.6, 1, true); }
  else if (k === 3) { horn(4.6, 0.4, 2.6, 7.6, 1.6); oldWall(p, -7, -3.6, 0.8, [[0, 4.6], [0.3, 6.8], [0.7, 6], [1, 3]], { m: M, moss: 0 }); oldWall(p, -2.4, 1.4, 1, [[0, 1.4], [0.4, 3.4], [0.8, 4.6], [1, 3.8]], { m: M, moss: 0, arches: [[-0.6, 1, 1.9]] }); slit(-5.4, -3.4, 0.9); }
  else if (k === 5) { oldWall(p, -6.6, 6.4, 1, [[0, 1.4], [0.12, 5.8], [0.24, 6.6], [0.34, 3], [0.6, 2], [0.76, 4.4], [0.9, 8.2], [1, 6]], { m: M, moss: 0, arches: [[0.4, 2, 1.7]] }); fallenBlocks(p, 0, 1.8, 5, 7, M); }
  else { horn(1, 0.8, 5, 6, -2.4); p.group(); for (const [x, y, a] of [[-6, 1.2, 0.4], [-3.4, 1.7, -0.3], [5.4, 1.4, 0.2]]) shape(p, 0, T.MORD_M, [[x - 1.5, y], [x - 1.2, y - 0.9 - a], [x + 1.4, y - 0.8 + a], [x + 1.6, y]], 0.12); fallenBlocks(p, -2, 1.4, 5, 8, M); } // gestürzt
  for (let i = 0; i < 4; i++) snow(r(p, -7, 7), 1.2 + r(p, -0.2, 0.6), r(p, 0.6, 1.4)); blades(p, -8, 8, 1.7, 16, 0.8, [T.THATCH_D, T.ASH, T.BARK]);
}

// ---------------------------------------------------------------------------------------------- Steintrolle
function stoneTrolls(p) {
  tufts(p, 0, 1.6, 17, 5.6); for (const [x, y] of [[-14, -1.6], [-8.6, -3.8], [9.4, -3.8], [14.4, -1.6]]) nature(p, "tree_leaf_1", x, y, 6.6, 9.6);
  const rock = (ring, split) => { const c = chaikin(ring, 1); shape(p, 0, T.STONE, c, 0.15); p.add(2, T.ROCK_M, clip(c, split + 1, -20, split - 0.6, 3)); p.add(3, T.ROCK_D, clip(c, split + 2.3, -20, split + 1, 3), THIN); return c; };
  const wear = (pts) => { for (const q of pts) line(p, 6, T.INK, q, 0.12, 0.03, THIN); }, lichen = (list) => { for (const [x, y, w, t] of list) p.add(5, t ?? T.MOSS, chaikin(blob(x, y, w, w * 0.45, 9, p.rng, 0.3), 1), THIN); };
  // Links: vornübergebeugt, die Hände auf den Knien. Der Kopf ist kaum mehr als ein Felsbuckel
  shade(p, -6.2, 1.2, 3.8, 0.8); p.group(); rock([[-9.4, 1.2], [-9.2, -2.8], [-9.6, -5.8], [-8.4, -8.6], [-6, -9.6], [-3.9, -9], [-2.5, -9.4], [-1.9, -8], [-2.6, -6.7], [-3.6, -6.4], [-3.4, -4.4], [-2.9, -2.6], [-3.2, 1.2], [-5.4, 1.2], [-6, -2], [-6.8, -2], [-7, 1.2]], -5.4);
  p.group(); shape(p, 0, T.STONE, chaikin([[-7.6, -7.6], [-6.2, -7.8], [-5, -5.6], [-3.6, -3.6], [-3.9, -2.7], [-5, -3.1], [-6.8, -5]], 1), 0.12); wear([[[-8.6, -7], [-8, -5], [-8.3, -3.4]], [[-5.8, -9.2], [-5.4, -8.2]], [[-6.4, -6.6], [-5.6, -5.2]], [[-4.6, -1.6], [-4.2, 0.2]]]); lichen([[-7.4, -8.6, 1.2], [-3, -8.8, 0.6, T.LEAF_Y], [-8.7, -1.4, 0.6]]);
  // Mitte: aufrecht, ein Arm erhoben, der halbe Unterarm ist abgebrochen
  shade(p, 0.2, 0.2, 4, 0.9); p.group(); rock([[-3, 0], [-2.9, -4], [-3.5, -7.4], [-3, -10.2], [-1.4, -11.2], [-1.2, -12.8], [0, -13.8], [1.3, -13.3], [1.6, -11.6], [2.6, -11.6], [3.6, -13.4], [4.4, -15], [5.2, -14.4], [4.8, -12.6], [3.6, -9.6], [2.8, -7.4], [2.8, -3.6], [3, 0], [0.9, 0], [0.4, -3.4], [-0.3, -3.4], [-0.8, 0]], 0.4);
  p.group(); wear([[[-2.4, -9], [-1.8, -7], [-2.2, -5]], [[0.2, -10.4], [0.6, -8.4], [0.1, -6.6]], [[2.4, -10.8], [1.6, -9.6]], [[-0.4, -12.6], [0.4, -12.4], [0.9, -12.7]], [[1.6, -4.6], [1.9, -2]]]); lichen([[-2.2, -10.4, 1.1], [0, -13.5, 0.8, T.LEAF_Y], [3.9, -13.4, 0.5], [1.4, -6, 0.7], [-1.8, -1.4, 0.7]]);
  p.add(6, T.STONE_L, [[4.4, -15], [5.2, -14.4], [4.9, -14.1], [4.3, -14.5]]); // frischer Bruch
  // Rechts: hockt breit da, hinter dem Ohr ein altes Vogelnest
  shade(p, 7, 1.4, 3.8, 0.8); p.group(); rock([[3.9, 1.2], [4, -2], [3.8, -5], [4.6, -7.6], [5.6, -8.6], [5.5, -10.2], [6.6, -11.2], [8, -10.8], [8.5, -9.4], [8.2, -8.4], [9.6, -7.6], [10.4, -5], [10, -2], [10.2, 1.2], [7.8, 1.2], [7.4, -1.6], [6.6, -1.6], [6.2, 1.2]], 7.2);
  p.group(); wear([[[5, -6.6], [5.6, -5], [5.2, -3.4]], [[8.4, -7], [8.9, -5.2], [8.6, -3.6]], [[6.2, -9.9], [6.9, -9.7]], [[6.8, -7.6], [7.2, -5.8]]]); lichen([[5.2, -7.6, 0.9], [9.2, -7, 0.8], [6.8, -10.9, 0.6, T.LEAF_Y]]);
  p.group(); for (let i = 0; i < 12; i++) { const x = r(p, 8, 9.2), y = -9.2 + r(p, -0.3, 0.15); line(p, i % 2, i % 3 ? T.BARK_D : T.THATCH_D, [[x - 0.5, y + r(p, -0.12, 0.12)], [x, y + 0.12], [x + 0.5, y + r(p, -0.15, 0.12)]], 0.09, 0.04); } p.add(2, T.BARK_D, oval(8.6, -9.5, 0.42, 0.13, 10));
  // Kalte Feuerstelle, vom Gras fast geschlossen
  ground(p, 0.2, 4, 2.4, 0.8, T.ASH); for (let i = 0; i < 7; i++) stone(p, 0.2 + Math.cos((i / 7) * TAU) * 1.7, 4.2 + Math.sin((i / 7) * TAU) * 0.6, r(p, 0.6, 0.9), r(p, 0.4, 0.6), { moss: i % 2 });
  for (const [a, b, y] of [[-10, -2.4, 1.5], [-3.4, 3.4, 0.4], [3.4, 11, 1.5], [-2.4, 2.8, 4.8]]) blades(p, a, b, y, 20, 1.1);
}

// ---------------------------------------------------------------------------------------------- Einzelheiten an fertigen Orten
/** Zeichnet einen Ort unverändert und ergänzt, was man erst von nahem sieht. */
const plus = (id, more, before = null) => ({ ...OLD[id], draw: (p, v, props) => { before?.(p); OLD[id].draw(p, v, props); more(p); } });

function annuminasNear(p) { // Mosaikboden des Königshauses, geborsten und vom Gras angehoben
  p.group(); const T2 = [T.WHITE_D, T.STONE_L, T.ROOF_B, T.STONE, T.WHITE]; for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) { if (p.rng() < 0.24) continue; const x = 1.2 + i * 0.92 + k * 0.34, y = 4.2 + k * 0.52, d = r(p, -0.06, 0.06); p.add(0, T.INK, [[x - 0.03, y - 0.03], [x + 0.83, y + d - 0.03], [x + 1.1, y + 0.47 + d], [x + 0.27, y + 0.47]], PALE); p.add(1, (i + k) % 3 === 0 ? T.ROOF_B : any(p, T2), [[x, y], [x + 0.8, y + d], [x + 1.04, y + 0.43 + d], [x + 0.25, y + 0.43]]); }
  for (let i = 0; i < 4; i++) line(p, 2, T.INK, [[r(p, 2, 9), 4.2], [r(p, 2, 9), 5], [r(p, 3, 10), 5.7]], 0.08, 0.03, THIN); blades(p, 1, 11, 5.9, 20, 0.8); blades(p, 2, 9, 4.8, 9, 0.6);
}
function michelDelvingNear(p) { // Mathomhaus: Kisten und Trödel vor der Tür
  crate(p, 0.2, -3.2, 1, 0.8); crate(p, 1.1, -2.9, 0.8, 0.6, T.BARK); barrel(p, -6.6, -3.2, 0.7, 0.9); tool(p, -5.6, -3.4, 1.8, 0.3, "axe"); board(p, -9.2, -7.6, 1.9, 0.4); wicker(p, 5, 3.4, 0.8, 0.5, [T.LEAF_L, T.LEAF_M]); shrub(p, 9, 2.8, 1.4); shrub(p, -13, 1.8, 1.8); border(p, -8.6, -6.8, 1.3, 7); border(p, 7.4, 9, -1.1, 7);
}
function bucklandNear(p) {
  board(p, -9.6, -8.2, 1.6, 0.42); wicker(p, 0.2, 2, 0.8, 0.5, [T.ROOF_R, T.LEAF_L]); barrel(p, 9, 1.9, 0.8, 1); barrel(p, 9.9, 2.1, 0.7, 0.9); tool(p, 0.9, 1.3, 1.7, 0.25, "fork"); shrub(p, -10.4, 1.8, 1.6); shrub(p, 13, 0.8, 1.8); border(p, -8.6, -7.2, 1.2, 6); border(p, 6.8, 8.4, 1.5, 6); shrub(p, 3.8, -2.8, 1.5);
  p.group(); line(p, 0, T.BARK_D, [[-14, -2.2], [-14, 1.6]], 0.13); line(p, 0, T.BARK_D, [[-10.8, -2.2], [-10.8, 1.4]], 0.13); line(p, 0, T.INK, [[-14, -1.9], [-12.4, -1.5], [-10.8, -1.9]], 0.05); for (const [x, w, h, t] of [[-13.4, 0.6, 1, T.WHITE_D], [-12.6, 0.7, 1.2, T.ROOF_B], [-11.8, 0.5, 0.9, T.WHITE]]) shape(p, 1, t, [[x, -1.7], [x + w, -1.62], [x + w - 0.06, -1.62 + h], [x + w * 0.4, -1.5 + h], [x + 0.04, -1.66 + h]], 0.05); // Wäsche
}

export const PLACES = {
  landmark_hobbiton: { ...OLD.landmark_hobbiton, draw: hobbiton },
  landmark_bree: { ...OLD.landmark_bree, draw: bree },
  landmark_fornost: { ...OLD.landmark_fornost, draw: fornost },
  landmark_stone_trolls: { ...OLD.landmark_stone_trolls, up: 16, draw: stoneTrolls },
  landmark_annuminas: plus("landmark_annuminas", annuminasNear),
  "Michel Delving": plus("Michel Delving", michelDelvingNear),
  Bucklebury: plus("Bucklebury", bucklandNear),
  Bywater: { ...OLD.Bywater, draw: bywater, scale: 0.4 },
  ...Object.fromEntries(Object.entries(NAMED).map(([name, draw]) => [name, { draw, scale: 0.58, up: 10, down: 8 }])),
  "Ford of Bruinen": { draw: bruinenFord, scale: 0.8, up: 15.5, down: 10, half: 26 },
  Needlehole: { draw: needlehole, scale: 0.58, up: 10, down: 8 },
  "Brandywine Bridge": { ...OLD["Brandywine Bridge"], draw: brandywineBridge },
  "Last Bridge": { ...OLD["Last Bridge"], draw: lastBridge },
  landmark_tharbad: { ...OLD.landmark_tharbad, draw: tharbad },
  landmark_ost_edhil: { ...OLD.landmark_ost_edhil, draw: ostInEdhil },
  landmark_elostirion: { ...OLD.landmark_elostirion, draw: elostirion },
};
export const SMALL = {
  village_shire: shireHamlet, barrow_eriador: barrow, angmar_spire: angmarSpire,
  village_: (p, v, o) => (o && o.x < 2740 ? OLD_SMALL.village_lindon(p, v, o) : villageMen(p, v, o)), // in Lindon wohnen Elben
  ruin_elven: (p, v, o) => (o && Math.hypot(o.x - 3467, o.y - 1306) < 6 ? hollinRuin(p) : ruinElven(p, v, o ?? { x: 0, y: 0 })), // sonst stehen hier zwei gleiche Brunnen
};
