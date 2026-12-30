/**
 * Dörfer im Küstenland um Umbar. Aus der Ferne sahen sie sich zu ähnlich: überall sandfarbene Würfel um einen Platz.
 * Jeder Ort an der Bucht bekommt hier eine eigene Arbeit und einen eigenen Umriss. Alle übrigen zeichnet weiter doerfer.js.
 */

import { TONE as T, chaikin } from "../../hires_art.js";
import { line, oval, shape, soil } from "../../hires_kit.js";
import { HELL, KALK, LEHM, between, block, cast, hung, jars, lowWall, palm, scene } from "./bau.js";
import { haradVillage } from "./doerfer.js";
import { HALB, reif } from "./nah_teile.js";
import { camel, prints, southron, tube } from "./wesen.js";

const leute = (p, x, y, s, robe, scarf, pose) => southron(p, x, y, 0.28, s, { robe, scarf, pose });

/** Fischerkahn auf dem Strand, der Bug zeigt nach s. */
function kahn(p, x, y, l, s, tone = T.BARK, band = T.ROOF_BD) {
  const at = (pts) => pts.map(([a, b]) => [x + a * l * s, y + b * l]);
  p.group(); p.add(0, T.SHADOW, at([[-0.46, 0.02], [0.5, 0.04], [0.62, -0.05], [-0.3, -0.08]]));
  shape(p, 1, tone, at(chaikin([[-0.52, -0.2], [-0.4, 0], [0.32, 0.03], [0.62, -0.3], [0.3, -0.19], [-0.3, -0.17]], 1)), 0.15);
  p.add(3, T.BARK_D, at(chaikin([[-0.44, -0.19], [-0.28, -0.12], [0.28, -0.13], [0.5, -0.25], [0.28, -0.19], [-0.28, -0.18]], 1)));
  line(p, 3, band, at([[-0.45, -0.1], [-0.36, -0.06], [0.32, -0.05], [0.52, -0.2]]), l * 0.045); line(p, 4, T.BARK_L, at([[-0.1, -0.18], [-0.08, -0.12]]), 0.2);
}
/** Kleine Wohnhäuser mit Tonnengewölbe: gekalkte Stirn, dahinter der runde Rücken. */
function gewoelbe(p, x, y, w, h, len, m = KALK, door = T.ROOF_BD) {
  const dx = len * 0.8, dy = -len * 0.36, bogen = (ox, oy, k = 1) => [-1, -0.92, -0.7, -0.38, 0, 0.38, 0.7, 0.92, 1].map((u) => [x + ox + u * w * 0.5 * k, y + oy - h * 0.55 - Math.sqrt(1 - u * u) * h * 0.45 * k]);
  const v = bogen(0, 0), b = bogen(dx, dy);
  p.group(); cast(p, x + dx * 0.5, y, w + dx, h);
  shape(p, 1, m.d, [[x + w * 0.5, y], ...v.slice(4).reverse(), ...b.slice(4), [x + dx + w * 0.5, y + dy]], 0.18); p.add(3, m.l, [...v.slice(3, 6), ...b.slice(3, 6).reverse()]);
  shape(p, 4, m.l, [[x - w * 0.5, y], ...v, [x + w * 0.5, y]], 0.18); line(p, 6, m.d, bogen(0, h * 0.09, 0.84), 0.14);
  p.add(6, door, [[x - w * 0.16, y], [x - w * 0.16, y - h * 0.44], [x, y - h * 0.56], [x + w * 0.16, y - h * 0.44], [x + w * 0.16, y]]); p.add(6, T.BARK_D, oval(x, y - h * 0.76, w * 0.05, w * 0.05, 7));
  for (const f of [0.35, 0.7]) line(p, 5, T.HATCH, b.slice(4).map(([u, t], i) => [u + (v[4 + i][0] - u) * f, t + (v[4 + i][1] - t) * f]), 0.09);
}
/** Ölbaum: gedrehter Stamm, silbriges Laub in lockeren Ballen. */
function oelbaum(p, x, y, h) {
  p.group(); p.add(0, T.SHADOW, oval(x + h * 0.22, y, h * 0.5, h * 0.12, 10));
  shape(p, 1, T.BARK, tube([[x, y, h * 0.17], [x + h * 0.06, y - h * 0.24, h * 0.1], [x - h * 0.08, y - h * 0.52, h * 0.08]], 1), 0.11); line(p, 2, T.BARK, [[x + h * 0.04, y - h * 0.22], [x + h * 0.2, y - h * 0.5]], h * 0.07, h * 0.04);
  for (const [a, b, r, t] of [[0.02, -0.52, 0.27, T.PINE_D], [-0.3, -0.62, 0.22, T.LEAF_D], [0.3, -0.62, 0.22, T.PINE_D], [-0.08, -0.82, 0.26, T.LEAF_D], [0.2, -0.82, 0.18, T.LEAF_D]]) shape(p, 3, t, chaikin(oval(x + a * h, y + b * h, r * h, r * h * between(p, 0.6, 0.78), 8), 1), 0.12);
  for (let i = 0; i < 7; i++) p.add(6, i % 2 ? T.PINE_L : T.MOSS, oval(x + between(p, -0.42, 0.22) * h, y - between(p, 0.6, 1) * h, h * 0.075, h * 0.04, 7));
}

/** Fischerort: Kähne auf dem Sand, Netze an Stangen, niedrige gekalkte Häuser. */
function fischer(p, s) {
  p.group(); p.add(0, T.SAND, chaikin([[-14, 2.6], [-5, 1], [6, 1.4], [14, 2.4], [10, 5.6], [-8, 5.8]], 2), HALB);
  scene([
    [-5, () => gewoelbe(p, s * -7.4, -4.6, 5, 4, 3.4, LEHM)], [-4.6, () => block(p, s * 0.4, -4.2, 6, 3.4, KALK, { d: 3, door: -0.4, win: [[0.3, 0.5]] })], [-3.4, () => block(p, s * 7.8, -3.2, 5, 3, HELL, { d: 2.8, door: 0.3 })],
    [-1.4, () => { // Netze zum Trocknen
      p.group(); const a = [-4.6, 0.4, 5.2]; for (const x of a) line(p, 0, T.BARK, [[x, -0.2], [x + 0.1, -5.4]], 0.26);
      for (const [x0, x1] of [[a[0], a[1]], [a[1], a[2]]]) { const m = (x0 + x1) / 2; p.add(1, T.THATCH_D, chaikin([[x0, -5.2], [m, -4.6], [x1, -5.2], [x1 - 0.3, -1.6], [m, -0.8], [x0 + 0.3, -1.7]], 1), HALB); for (let i = 0; i < 6; i++) { line(p, 2, T.BARK_D, [[x0 + i * 0.85, -5], [x0 + 0.9 + i * 0.7, -1.3]], 0.08); line(p, 2, T.BARK_D, [[x1 - i * 0.85, -5], [x1 - 0.9 - i * 0.7, -1.3]], 0.08); } for (let i = 0; i < 5; i++) p.add(3, T.ROOF_RD, oval(x0 + 0.6 + i, -5 + Math.sin(i * 0.8) * 0.5, 0.2, 0.17, 7)); }
    }],
    [0.4, () => leute(p, s * -6.8, 0.6, s, T.ROOF_BD, T.WHITE_D, "reach")], [2, () => kahn(p, s * -8.6, 2.6, 8, s)], [3, () => kahn(p, s * 7.4, 3, 9, -s, T.BARK_L, T.ROOF_RD)], [4.6, () => kahn(p, s * -1, 4.9, 8.4, s, T.EARTH, T.WHITE_D)],
    [2.4, () => leute(p, s * 1.6, 2.2, -s, T.EARTH, T.ROOF_R, "sit")], [3.4, () => jars(p, s * 2.6, 3, 3)],
  ]);
}
/** Ein Dorf im Skelett eines Baus der Númenórer: helle Säulen und ein gebrochener Bogen, dazwischen Lehmhütten. */
function ruine(p, s) {
  const saeule = (x, y, h) => { p.group(); cast(p, x, y, 1.8, h); shape(p, 1, T.STONE_L, [[x - 1.1, y], [x - 0.8, y - 0.8], [x - 0.7, y - h + 0.4], [x - 0.3, y - h - 0.3], [x + 0.2, y - h + 0.2], [x + 0.7, y - h - 0.2], [x + 0.8, y - 0.8], [x + 1.1, y]], 0.18); p.add(3, T.STONE, [[x + 0.2, y], [x + 0.2, y - h + 0.2], [x + 0.7, y - h], [x + 0.8, y - 0.8], [x + 1.1, y]]); for (const u of [-0.4, 0]) line(p, 4, T.HATCH, [[x + u, y - 1], [x + u, y - h + 0.6]], 0.1); };
  p.group(); shape(p, 0, T.STONE, [[-11.4, 3.8], [-9.6, -2.6], [10.2, -2.9], [12.2, 3.6]], 0.16); for (let i = 0; i < 4; i++) line(p, 2, T.HATCH, [[-10.4 + i * 0.3, 2.2 - i * 1.4], [11.2 - i * 0.4, 2 - i * 1.4]], 0.1); for (let i = 0; i < 9; i++) line(p, 2, T.HATCH, [[-8.8 + i * 2.3, 3.6], [-7.8 + i * 2, -2.6]], 0.09); p.add(3, T.SAND_D, chaikin([[-11.6, 4], [-6, 2.2], [2, 3], [8, 1.8], [12.4, 3.9], [2, 5]], 2)); // alter Boden, vom Sand halb verdeckt
  scene([
    [-3.2, () => { for (const [x, h] of [[-8.4, 9], [-4.4, 10.6], [-0.4, 10.8]]) saeule(x * s, -2.8, h); p.group(); shape(p, 0, T.STONE_L, [[-9.6 * s, -11.6], [-3.2 * s, -13.2], [-3.4 * s, -14.4], [-9.4 * s, -13.2]].map(([x, y]) => [x, y + 0.4]), 0.18); shape(p, 0, T.STONE_L, chaikin([[-1.2 * s, -13.2], [0.8 * s, -13.2], [3 * s, -12], [3.6 * s, -10.4], [2.8 * s, -10.8], [1.4 * s, -11.8], [-0.8 * s, -12]], 1), 0.18); }],
    [-2.6, () => saeule(8.6 * s, -2.4, 6.4)], [-1, () => block(p, s * -6.2, -0.6, 5.2, 3.2, LEHM, { d: 2.6, door: 0.4 })], [-0.6, () => block(p, s * 3.4, -0.4, 5.6, 3.6, LEHM, { d: 2.8, door: -0.4, win: [[0.32, 0.5]] })],
    [-0.4, () => hung(p, s * 9.8 - 2.2, s * 9.8 + 2.2, 0.4, 3, [T.ROOF_BD, T.WHITE_D, T.ROOF_RD])], [2.6, () => { p.group(); for (const [x, y, w] of [[-9.2, 3.4, 3.2], [-5.8, 4, 2.2]]) { shape(p, 0, T.STONE_L, chaikin([[x * s - w / 2, y], [x * s - w / 2, y - 1.4], [x * s + w / 2, y - 1.6], [x * s + w / 2, y + 0.1]], 1), 0.16); p.add(2, T.STONE, oval(x * s + w / 2 * s, y - 0.75, 0.4, 0.74, 10)); } }], // gestürzte Trommeln
    [2.4, () => leute(p, s * -1.6, 2.4, s, T.ROOF_R, T.WHITE_D)], [3.4, () => block(p, s * 7.4, 3.8, 4.8, 2.8, LEHM, { d: 2.2, door: 0 })], [3.2, () => jars(p, s * 1.4, 3.4, 3)],
  ]);
}
/** Salzgärten: ein Netz flacher Becken, weiße Kegel, eine Hütte für das Werkzeug. */
function salzgarten(p, s) {
  p.group(); shape(p, 0, T.EARTH, chaikin([[-13, 3.8], [-10.4, -3.4], [6.6, -4], [9, 4], [-2, 4.8]].map(([x, y]) => [x * s, y]), 1), 0.14);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const y0 = -3 + r * 2.4, y1 = y0 + 1.9, q = (u, y) => [s * (-9.8 - (y + 3) * 0.36 + u * (16 + (y + 3) * 0.66)), y], a = i / 5 + 0.012, b = (i + 1) / 5 - 0.012, t = (r * 2 + i) % 4; p.add(2, t === 0 ? T.WHITE_D : t === 3 ? T.WATER_L : T.WATER, [q(a, y0), q(b, y0), q(b, y1), q(a, y1)]); if (t !== 0) p.add(3, T.WHITE_D, [q(a, y0), q(b, y0), q(b, y0 + 0.24), q(a, y0 + 0.24)]); }
  const kegel = (x, y, h) => { p.group(); p.add(0, T.SHADOW, [[x - h * 0.7, y], [x + h * 0.8, y], [x + h * 1.3, y - h * 0.3]]); shape(p, 1, T.WHITE, chaikin([[x - h * 0.8, y], [x - h * 0.1, y - h], [x + h * 0.14, y - h], [x + h * 0.8, y], [x, y + h * 0.16]], 1), 0.14); p.add(3, T.STONE_L, [[x + h * 0.1, y - h], [x + h * 0.8, y], [x + h * 0.14, y + h * 0.1]]); };
  scene([
    [-4.4, () => block(p, s * 9.8, -3.4, 5.4, 3.4, HELL, { d: 3, door: 0, win: [[0.32, 0.5]] })], [-0.6, () => kegel(s * 10.6, 0.6, 2.8)], [1.6, () => kegel(s * 8, 2.4, 2.2)], [2.8, () => kegel(s * 12, 3.4, 2.4)],
    [0.2, () => { leute(p, s * -4.2, 0.4, s, T.WHITE_D, T.ROOF_R, "reach"); p.group(); line(p, 0, T.BARK_L, [[s * -3.2, -1.8], [s * -0.4, 0.4]], 0.16); line(p, 0, T.BARK_L, [[s * -0.8, 0.7], [s * -0.1, 0.1]], 0.24); }], [3, () => leute(p, s * 1.6, 3, -s, T.EARTH, T.WHITE_D)],
    [4.4, () => camel(p, s * 6.4, 5.4, 0.27, -s, { pack: T.WHITE_D, coat: T.SAND_D })],
  ]);
}
/** Ölgarten: Stufen aus Bruchstein am Hang, alte Bäume, oben das Haus mit der Presse. */
function oelgarten(p, s) {
  const stufe = (y, x0, x1, h) => { p.group(); p.add(0, T.MOSS, chaikin([[x0, y], [x1, y - 0.2], [x1 + 0.6, y - 2.6], [x0 + 0.8, y - 2.6]], 1), HALB); shape(p, 1, T.STONE, [[x0, y + h], [x0 + 0.2, y], [(x0 + x1) / 2, y + 0.3], [x1, y - 0.1], [x1 + 0.2, y + h - 0.2], [(x0 + x1) / 2, y + h + 0.3]], 0.15); for (let i = 0; i < 12; i++) { const x = x0 + 0.6 + i * ((x1 - x0 - 1) / 12); line(p, 3, T.HATCH, [[x, y + 0.3 + (i % 2) * 0.4], [x + 0.9, y + 0.35 + (i % 2) * 0.4]], 0.1); } };
  scene([
    [-6, () => block(p, s * 1.6, -5.4, 6.4, 4, KALK, { d: 3, door: -0.5, win: [[0.1, 0.5], [0.34, 0.5]] })], [-5.6, () => block(p, s * 7.4, -5, 4, 2.8, LEHM, { d: 2.6, door: 0 })], [-5.2, () => oelbaum(p, s * -6.4, -4.8, 6)],
    [-4, () => stufe(-3.6, -9.6, 9.8, 1.3)], [-1.4, () => { oelbaum(p, s * -8, -1.2, 5.6); oelbaum(p, s * -1.6, -1, 6.4); oelbaum(p, s * 5.4, -1.3, 5.8); }], [-0.4, () => stufe(0, -11.6, 11.6, 1.4)],
    [2.4, () => { oelbaum(p, s * -5, 2.8, 6); oelbaum(p, s * 9, 2.5, 6.2); }], [2.8, () => { p.group(); shape(p, 0, T.STONE_L, oval(s * 2, 2.4, 2.4, 0.9, 16), 0.16); shape(p, 2, T.STONE, oval(s * 2, 1.4, 1, 1.1, 14), 0.14); line(p, 4, T.BARK, [[s * 2, 1.4], [s * 5.4, 1.9]], 0.28); }], // Ölmühle
    [3, () => leute(p, s * 5.8, 3.2, -s, T.ROOF_RD, T.THATCH, "reach")], [3.6, () => jars(p, s * -1.6, 4, 4)], [4, () => stufe(4, -9.4, 10, 1)],
  ]);
}
/** Turmhäuser: jede Sippe baut höher als die nächste. Dunkler Stein, weiße Bänder. */
function tuerme(p, s) {
  const turm = (x, y, w, h, m) => { const [l, r, br] = block(p, x, y, w, h, m, { batter: 0.07, d: w * 0.8, door: 0, beams: false }); p.group(); for (const f of [0.52, 0.72, 0.88]) line(p, 0, T.WHITE_D, [[x - w / 2 + 0.07 * h * f + 0.1, y - h * f], [x + w / 2 - 0.07 * h * f - 0.1, y - h * f]], 0.3); for (const [f, n] of [[0.6, 2], [0.79, 2]]) for (let i = 0; i < n; i++) { const u = x + (i - 0.5) * w * 0.3; p.add(1, T.BARK_D, [[u - 0.24, y - h * f], [u - 0.24, y - h * f - 0.8], [u, y - h * f - 1.1], [u + 0.24, y - h * f - 0.8], [u + 0.24, y - h * f]]); } for (const [u, v] of [l, r, br]) shape(p, 2, m.l, [[u - 0.4, v + 0.1], [u, v - 1.1], [u + 0.4, v + 0.1]], 0.12); };
  const BRAUN = { l: T.EARTH, d: T.BARK, roof: T.SAND_D };
  scene([
    [-4.6, () => turm(s * -5.6, -4.2, 4.4, 12.4, BRAUN)], [-3.8, () => turm(s * 3, -3.4, 4.6, 15.2, HELL)], [-2.6, () => turm(s * 9, -2.2, 4, 9.6, BRAUN)], [-1.6, () => block(p, s * -1.2, -1.2, 4.6, 2.8, LEHM, { d: 2.4, door: 0.3 })],
    [0.8, () => turm(s * -9.6, 1.2, 4, 8.2, HELL)], [1.8, () => lowWall(p, -6.4, 3, 9.8, 3.2, 1.6)], [1.6, () => leute(p, s * 3.2, 1.6, -s, T.ROOF_R, T.TOWER_M)], [1.2, () => palm(p, s * 6.4, 1.6, 7, s * 0.6)],
    [4.4, () => camel(p, s * -4, 5, 0.27, s, { pack: T.ROOF_RD, coat: T.SAND_D })],
  ]);
}
/** Reeperbahn: ein langes, offenes Dach, darunter laufen die Stränge für die Schiffe Umbars zusammen. */
function seiler(p, s) {
  const x0 = -12.4, x1 = 12.4;
  scene([
    [-5, () => block(p, s * -7.6, -4.8, 5.6, 3.6, KALK, { d: 2.8, door: 0.2 })], [-4.8, () => block(p, s * 6.4, -4.9, 6, 3.2, LEHM, { d: 2.8, door: -0.4 })],
    [-1, () => {
      p.group(); p.add(0, T.SHADOW, [[x0, 1.2], [x1, 1.2], [x1 + 2, -0.6], [x0 + 1.4, -0.8]]); for (let i = 0; i < 7; i++) line(p, 1, T.BARK_D, [[x0 + 1.4 + i * 4, -1], [x0 + 1.4 + i * 4, -4]], 0.24);
      for (const [y, t] of [[-0.6, T.THATCH_D], [-0.1, T.THATCH], [0.5, T.THATCH_D]]) line(p, 2, t, [[x0 + 0.8, y], [x1 - 0.6, y + 0.1]], 0.24);
      for (let i = 0; i < 7; i++) line(p, 3, T.BARK, [[x0 + i * 4.1, 1.2], [x0 + i * 4.1, -2.8]], 0.32); shape(p, 4, T.THATCH_D, [[x0 - 0.6, -2.5], [x0 + 1, -4.8], [x1 + 1.6, -5], [x1 + 0.6, -2.7]], 0.2); p.add(6, T.THATCH, [[x0 + 1, -4.7], [x1 + 1.6, -4.9], [x1 + 1.2, -4.1], [x0 + 0.5, -3.9]]); for (let i = 0; i < 14; i++) line(p, 7, T.HATCH, [[x0 + 1.4 + i * 1.8, -4.7], [x0 + 0.4 + i * 1.8, -2.7]], 0.09);
    }],
    [1, () => { p.group(); const x = s * 12.4; shape(p, 0, T.BARK, [[x - 1, 1.6], [x - 0.8, -2.2], [x + 0.8, -2.2], [x + 1, 1.6]], 0.15); reif(p, 2, T.BARK_L, x, -0.9, 1.1, 1.3, 0.3); }], [0.8, () => leute(p, s * 9.4, 1, s, T.EARTH, T.ROOF_R, "reach")], [1.4, () => leute(p, s * -2.6, 1.4, -s, T.WHITE_D, T.ROOF_BD)],
    [4, () => { for (const [x, y, n] of [[-8, 4.2, 4], [-4.4, 4.6, 3], [3.8, 4.2, 5]]) { p.group(); p.add(0, T.SHADOW, oval(x * s + 0.5, y + 0.1, 1.9, 0.6, 12)); for (let i = 0; i < n; i++) shape(p, 1 + i * 2, i % 2 ? T.THATCH_D : T.THATCH, oval(x * s, y - i * 0.5, 1.6, 0.56, 14), 0.11); p.add(12, T.BARK_D, oval(x * s, y - (n - 1) * 0.5, 0.7, 0.24, 10)); } }], // Taurollen
    [4.2, () => leute(p, s * 8, 4.4, -s, T.ROOF_BD, T.THATCH, "sit")],
  ]);
}
/** Weißes Gewölbedorf: gekalkte Tonnen dicht an dicht, blaue Türen, ein Feigenbaum. */
function gewoelbedorf(p, s) {
  scene([
    [-6, () => { gewoelbe(p, s * -6.8, -5.6, 5, 4.8, 3.4); gewoelbe(p, s * 1, -5.8, 5.4, 5.4, 3.4, KALK, T.BARK_D); }], [-4.4, () => gewoelbe(p, s * 8, -4.2, 4.8, 4.4, 3.2)],
    [-1, () => gewoelbe(p, s * -10, -0.4, 4.6, 4.2, 2.8, KALK, T.BARK_D)], [-0.8, () => gewoelbe(p, s * -3.2, -0.6, 5.2, 4.8, 3)], [1, () => oelbaum(p, s * 4.6, 1.6, 7)], [1.4, () => gewoelbe(p, s * 10.4, 2, 5, 4.6, 2.8)],
    [2, () => hung(p, s * -1 - 2.4, s * -1 + 2.4, 2.8, 2.8, [T.ROOF_R, T.WHITE_D, T.GOLD_D])], [3.4, () => leute(p, s * 5.6, 3.6, -s, T.ROOF_RD, T.WHITE_D, "sit")], [4, () => gewoelbe(p, s * -7, 4.4, 5, 4.4, 2.6, HELL)], [3.8, () => jars(p, s * 2, 4.4, 4)],
  ]);
}

/** Welcher Ort welche Arbeit hat: Boote, Salz und Taue nur nahe am Wasser. Nachbarn unterscheiden sich. */
const ORTE = [
  [fischer, [3677, 2643], [3608, 2551], [3701, 2694], [3942, 2474], [3482, 2820]],
  [ruine, [3719, 2597], [3780, 2684], [3562, 2699]],
  [salzgarten, [3620, 2609], [4020, 2475], [3632, 2695], [3440, 2910]],
  [oelgarten, [3750, 2591], [3847, 2678], [3544, 2776], [3880, 2517]],
  [tuerme, [3775, 2616], [3890, 2685], [3859, 2935]],
  [seiler, [3751, 2636], [3686, 2551]],
  [gewoelbedorf, [3819, 2634], [3759, 2712], [3418, 2996]],
].flatMap(([draw, ...stellen]) => stellen.map(([x, y]) => ({ draw, x, y })));

export function kuestendorf(p, v, o) {
  const ort = o && ORTE.find((q) => Math.hypot(q.x - o.x, q.y - o.y) < 12);
  if (!ort) return haradVillage(p, v, o);
  const s = p.rng() < 0.5 ? -1 : 1;
  soil(p, 0, 0.4, 12, 4.6, T.SAND_D);
  prints(p, [[-s * 14, 4.8], [-s * 6, 3], [0, 2.4], [s * 7, 3], [s * 14, 1.6]], 1.1, 0.26, T.BARK);
  ort.draw(p, s);
}
