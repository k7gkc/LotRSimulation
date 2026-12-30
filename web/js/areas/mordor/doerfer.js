/**
 * Namenlose Orte des Bereichs: Dörfer in Harad, Rhûn und Nurn, Lager der Orks. Eingebunden über SMALL in places.js.
 *
 * Jeder Grundriss erzählt eine Arbeit: Wasser holen, Färben, Dreschen, Pferde halten, Schmieden. Der Zufall wählt
 * Grundriss, Seite, Maße und Farben (hires_stamps.js teilt Bilder nur innerhalb einer Gegend, feiner darf nichts am Ort hängen), die Lage o.x, o.y entscheidet über Rundhütten und die Richtung der Rillen.
 */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rubble, shape, soil } from "../../hires_kit.js";
import { KALK, LEHM, any, awning, between, block, cast, hearth, hung, jars, longTent, longhouse, lowWall, palisade, palm, plume, rails, roundHut, scene, yurt } from "./bau.js";
import { regionOf, rowAt } from "../../regions.js";
import { grundriss } from "./grundriss.js";
import { camel, orc, ox, prints, ruts, southron, steppeHorse, thrall, tube } from "./wesen.js";

const BARAD_DUR = [4380, 1802];
/** Das Leitmotiv: Von jedem Ort, der Sauron dient, führen Rillen auf Barad-dûr zu. */
function tribute(p, o, len = 13, x0 = 0, y0 = 2) {
  const a = Math.atan2(BARAD_DUR[1] - (o?.y ?? 2400), BARAD_DUR[0] - (o?.x ?? 4380)), c = Math.cos(a), s = Math.sin(a) * 0.7;
  ruts(p, [[x0 - c * 3, y0 - s * 3], [x0 + c * len * 0.4 - s, y0 + s * len * 0.4 + c * 0.6], [x0 + c * len, y0 + s * len]], 1.1, 0.3);
}
const ROBES = [T.ROOF_R, T.WHITE_D, T.EARTH, T.ROOF_RD, T.GOLD_D, T.BARK_L], SCARVES = [T.TOWER_M, T.THATCH, T.ROOF_R, T.WHITE_D];
const man = (p, x, y, s = 1, o = {}) => southron(p, x, y, 0.28, s, { robe: any(p, ROBES), scarf: any(p, SCARVES), ...o });

// ---------------------------------------------------------------------------------------------- Harad
function well(p, x, y) {
  p.group();
  shape(p, 0, T.STONE, chaikin([[x - 1.5, y - 0.8], [x - 1.4, y + 0.3], [x, y + 0.7], [x + 1.4, y + 0.3], [x + 1.5, y - 0.8]], 1), 0.16);
  shape(p, 2, T.STONE_L, oval(x, y - 0.8, 1.5, 0.55, 12), 0.12); p.add(4, T.TOWER_D, oval(x, y - 0.78, 1.05, 0.34, 10));
  for (const u of [-1.3, 1.3]) line(p, 5, T.BARK, [[x + u, y - 0.5], [x + u * 0.9, y - 3.6]], 0.24);
  line(p, 6, T.BARK_D, [[x - 1.5, y - 3.5], [x + 1.5, y - 3.5]], 0.28); line(p, 6, T.BARK_D, [[x + 0.1, y - 3.4], [x + 0.1, y - 1]], 0.08);
}
const ERDE = { l: T.EARTH, d: T.BARK }; // roter Lehm: Der Sandton folgt dem Gras und wäre im Süden grün
/** Haus der Gegend: Lehmblock im Norden, Rundhütte im fernen Süden. */
function home(p, far, x, y, w = between(p, 4.6, 6), o = {}) {
  x += between(p, -0.8, 0.8); y += between(p, -0.4, 0.4); // kein Dorf wie das andere
  if (far) return roundHut(p, x, y, w * between(p, 0.36, 0.44), ERDE);
  const h = o.h ?? between(p, 3.2, 4.2), top = block(p, x, y, w, h, o.m ?? (p.rng() < 0.22 ? KALK : LEHM), { door: between(p, -1, 1), win: [[p.rng() < 0.5 ? -0.32 : 0.34, 0.5]], ...o });
  const [l, r, br] = top, cx = (l[0] + br[0]) / 2, cy = (l[1] + br[1]) / 2, k = p.rng();
  if (k < 0.24) { p.group(); p.add(0, any(p, [T.ROOF_RD, T.THATCH_D]), [[cx - w * 0.28, cy + 0.35], [cx + w * 0.1, cy + 0.35], [cx + w * 0.22, cy - 0.35], [cx - w * 0.16, cy - 0.35]]); } // Matte mit Datteln
  else if (k < 0.42) { p.group(); for (const u of [0, 0.7]) line(p, 0, T.BARK, [[r[0] - 1.5 + u - 0.5, y], [r[0] - 1.3 + u, r[1] - 1]], 0.13); for (let i = 1; i < 6; i++) line(p, 0, T.BARK, [[r[0] - 2 + i * 0.03, y - i * h * 0.18], [r[0] - 1.25 + i * 0.03, y - i * h * 0.18]], 0.1); } // Leiter aufs Dach
  else if (k < 0.6 && w > 5) block(p, cx - w * 0.1, cy + 0.2, w * 0.42, h * 0.55, LEHM, { door: 0.2, beams: false, ink: 0.16 }); // Dachkammer
  return top;
}
/** Hoher Speicher: Wehrturm und Kornkammer zugleich, oben das Sonnenband. */
function granary(p, x, y, w, h, m = LEHM) {
  const [l, r, br] = block(p, x, y, w, h, m, { batter: 0.1, door: 0, d: w * 0.7 });
  p.group();
  const n = 5; for (let i = 0; i < n; i++) { const a = lerp(l[0] + 0.3, r[0] - 0.3, i / n), b = lerp(l[0] + 0.3, r[0] - 0.3, (i + 1) / n); p.add(0, T.ROOF_RD, [[a, l[1] + 2.4], [(a + b) / 2, l[1] + 1.4], [b, l[1] + 2.4]]); }
  line(p, 0, T.ROOF_RD, [[l[0] - 0.1, l[1] + 2.6], [r[0] + 0.1, l[1] + 2.6]], 0.18);
  for (const f of [0.38, 0.6]) for (const u of [-0.22, 0.2]) p.add(1, T.BARK_D, [[x + u * w - 0.16, y - h * f], [x + u * w + 0.16, y - h * f], [x + u * w + 0.16, y - h * f - 0.9], [x + u * w - 0.16, y - h * f - 0.9]]);
  for (const [u, v] of [l, r, br]) shape(p, 2, m.l, [[u - 0.4, v + 0.1], [u, v - 1.3], [u + 0.4, v + 0.1]], 0.14); // Eckzinnen
}

/**
 * Grundriss nach Lage: ein Schachbrett aus Feldern der Größe size, in dem Nachbarfelder verschiedene Nummern haben. Reiner Zufall
 * setzte oft dreimal dasselbe Dorf nebeneinander. Die Zahlen sind so gewählt, dass sich in Sichtweite möglichst wenig wiederholt.
 */
const pick = (p, list, o, [size, a, b, ox, oy], art) => (o ? list[grundriss(art, o) ?? (Math.floor((o.x + ox) / size) * a + Math.floor((o.y + oy) / size) * b) % list.length] : any(p, list));

/** Herberge der Karawanen: vier Flügel um einen Hof, vorn das hohe Tor. */
function caravanserai(p, far) {
  const m = far ? ERDE : p.rng() < 0.4 ? KALK : LEHM, arch = (x, y, w, h) => { p.add(4, m.d, [[x - w * 0.7, y], [x - w * 0.7, y - h * 0.75], [x, y - h * 1.15], [x + w * 0.7, y - h * 0.75], [x + w * 0.7, y]]); p.add(5, T.BARK_D, [[x - w * 0.5, y], [x - w * 0.5, y - h * 0.68], [x, y - h], [x + w * 0.5, y - h * 0.68], [x + w * 0.5, y]]); };
  block(p, 0.6, -4.4, 19, 3.6, m, { d: 3.4, door: false, beams: false, batter: 0.03 }); for (let i = 0; i < 7; i++) arch(-7.2 + i * 2.5, -4.4, 1.3, 2.4);
  block(p, -9.4, 2, 3.2, 3.4, m, { d: 9.4, door: false, beams: false }); block(p, 10.2, 2, 3.2, 3.4, m, { d: 9.4, door: false, beams: false });
  return () => {
    for (const x of [-6, 6.8]) block(p, x, 3.4, 8.4, 2.9, m, { d: 2.2, door: false, beams: false, win: [[-0.3, 0.55], [0.05, 0.55], [0.36, 0.55]] });
    block(p, 0.4, 4, 4.4, 5.6, m, { d: 2.6, door: false, beams: false, batter: 0.04 }); arch(0.4, 4, 2.2, 3.8);
    p.group(); for (const u of [-1.6, -0.5, 0.6, 1.7]) shape(p, 0, m.l, [[0.4 + u - 0.36, -1.5], [0.4 + u, -2.7], [0.4 + u + 0.36, -1.5]], 0.12);
    line(p, 1, T.ROOF_RD, [[-1.5, -0.7], [2.3, -0.7]], 0.3);
  };
}
/** Taubenturm: runder Lehmkegel mit Fluglöchern und Sitzstangen. */
function dovecote(p, x, y, w, h, m) {
  p.group(); cast(p, x, y, w, h);
  shape(p, 1, m.l, [[x - w * 0.52, y], [x - w * 0.4, y - h * 0.62], [x - w * 0.34, y - h * 0.86], [x - w * 0.42, y - h * 0.88], [x - w * 0.42, y - h * 0.94], [x + w * 0.42, y - h * 0.94], [x + w * 0.42, y - h * 0.88], [x + w * 0.34, y - h * 0.86], [x + w * 0.4, y - h * 0.62], [x + w * 0.52, y]], 0.2);
  p.add(3, m.d, [[x + w * 0.12, y], [x + w * 0.1, y - h * 0.94], [x + w * 0.42, y - h * 0.94], [x + w * 0.42, y - h * 0.88], [x + w * 0.34, y - h * 0.86], [x + w * 0.4, y - h * 0.62], [x + w * 0.52, y]]);
  for (const u of [-0.36, -0.12, 0.12, 0.36]) shape(p, 3, u > 0.1 ? m.d : m.l, [[x + u * w - 0.24, y - h * 0.93], [x + u * w - 0.18, y - h * 0.93 - 0.8], [x + u * w + 0.18, y - h * 0.93 - 0.8], [x + u * w + 0.24, y - h * 0.93]], 0.12);
  for (const [f, n] of [[0.42, 4], [0.58, 3], [0.74, 2]]) for (let i = 0; i < n; i++) { const u = x + (i - (n - 1) / 2) * w * 0.2; p.add(4, T.BARK_D, oval(u, y - h * f, 0.2, 0.26, 7)); line(p, 5, T.BARK, [[u - 0.05, y - h * f + 0.36], [u - 0.5, y - h * f + 0.5]], 0.1); }
  p.add(4, T.BARK_D, [[x - w * 0.2, y], [x - w * 0.18, y - 1.6], [x + w * 0.02, y - 1.6], [x + w * 0.03, y]]);
}
const HARAD = [
  // Höfe um den Brunnen
  (p, s, far) => scene([
    [-5.4, () => home(p, far, -s * 5.6, -5.4, 5.6)], [-6, () => home(p, far, s * 1.6, -6, 5.2)], [-3.6, () => home(p, far, s * 8.6, -3.6, 5.4)],
    [-0.6, () => home(p, far, -s * 10.2, -0.6, 5)], [-1.4, () => well(p, 0.4, -1.4)], [-0.9, () => man(p, s * 2.9, -0.9, -s, { pose: "reach" })], [0.6, () => man(p, -s * 2.4, 0.6, s)],
    [3.6, () => home(p, far, -s * 6.4, 3.6, 6, { h: 3.4 })], [3.2, () => home(p, far, s * 8.8, 3.2, 5.6, { h: 3.6 })], [2.4, () => jars(p, s * 2.6, 2.6, 4)], [-2.2, () => palm(p, -s * 3.4, -2.6, 7.4, s)], [4.4, () => man(p, s * 1.4, 4.6, s)],
  ]),
  // Zeltlager mit Lasttieren
  (p, s, far) => {
    const cloth = any(p, [[T.BARK_D, T.ROOF_RD], [T.TOWER_M, T.SAND_D], [T.ROOF_RD, T.TOWER_M]]);
    scene([
      [-4.8, () => longTent(p, -s * 5.4, -4.8, 9.4, 4, cloth[0], cloth[1], s)], [-3.6, () => longTent(p, s * 6.6, -3.6, 8.6, 3.7, cloth[0], cloth[1], -s)], [3.2, () => longTent(p, -s * 8, 3.2, 8.6, 3.8, any(p, [T.BARK, T.ROOF_RD]), T.SAND, s)],
      [0.4, () => hearth(p, 0.2, 0.2, 0.6)], [-0.2, () => man(p, -s * 1.9, 0, s, { pose: "sit" })], [0.5, () => man(p, s * 2.3, 0.6, -s, { pose: "sit" })], [1.6, () => man(p, -s * 0.8, 2, s, { pose: "sit" })],
      [2.2, () => camel(p, s * 7, 2.2, 0.27, s, { coat: far ? T.BARK_L : T.SAND_D, pack: T.ROOF_RD })], [4.4, () => camel(p, s * 10.6, 4.4, 0.27, -s, { pose: "kneel", coat: far ? T.BARK_L : T.SAND_D, pack: T.EARTH })], [4.9, () => camel(p, s * 3.6, 5, 0.27, s, { pose: "kneel", coat: far ? T.THATCH_D : T.SAND })],
      [-1, () => { p.group(); line(p, 0, T.BARK_D, [[s * 1, -1.6], [s * 1, -9.6]], 0.24); shape(p, 1, T.ROOF_R, [[s * 1, -9.4], [s * 3.6, -9], [s * 5.4, -9.5], [s * 4.6, -8.5], [s * 5.2, -7.8], [s * 3, -7.7], [s * 1, -7.9]], 0.12); line(p, 3, T.TOWER_M, chaikin([[s * 1.5, -8.6], [s * 2.2, -8.9], [s * 2.9, -8.3], [s * 3.7, -8.8], [s * 4.3, -8.4]], 1, false), 0.3, 0.12); }], // Schlangenbanner
    ]);
  },
  // Befestigter Speicher
  (p, s, far) => scene([
    [-4.6, () => home(p, far, s * 7.4, -4.6, 5.4)], [-3, () => granary(p, -s * 1.6, -3, between(p, 5.2, 6.2), between(p, 8.4, 10.4), far ? ERDE : LEHM)], [-3.8, () => home(p, far, -s * 8.6, -3.8, 5.2)],
    [-2.9, () => lowWall(p, -10.4, 3, -3.2, 3, 1.9, far ? ERDE : LEHM)], [3.1, () => lowWall(p, 1.4, 3, 10.6, 3, 1.9, far ? ERDE : LEHM)], [2.8, () => { for (const x of [-3, 1.2]) block(p, x, 3.2, 1.7, 3.4, far ? ERDE : LEHM, { door: false, beams: false, d: 1.4 }); }],
    [0.4, () => home(p, far, s * 8.4, 1, 4.8, { h: 3 })], [0.6, () => jars(p, -s * 7.6, 0.8, 4)], [1, () => man(p, -s * 3.6, 1, s)], [4.6, () => camel(p, -s * 5.4, 5.4, 0.27, s, { coat: far ? T.BARK_L : T.SAND_D, pack: T.THATCH_D })], [5, () => man(p, -s * 1.2, 5.6, s, { spear: true })],
  ]),
  // Palmgarten hinter Mauern
  (p, s, far) => {
    p.group(); p.add(0, T.LEAF_D, chaikin([[-9.4, -3.6], [2.6, -4], [3.6, 2.2], [-9, 2.8]].map(([a, b]) => [a * s, b]), 1)); for (let i = 0; i < 5; i++) line(p, 1, i % 2 ? T.WATER : T.LEAF_M, [[s * -8.6, -2.7 + i * 1.15], [s * 2.8, -3 + i * 1.15]], i % 2 ? 0.28 : 0.6);
    scene([
      [-4.4, () => far || lowWall(p, Math.min(-s * 10, s * 3.6), -4.2, Math.max(-s * 10, s * 3.6), -4.2, 1.5)], [-3.2, () => palm(p, -s * 7.4, -3, 8.4, -s * 0.6)], [-2.6, () => palm(p, -s * 1.4, -2.4, 9.2, s * 0.5)], [-0.6, () => palm(p, -s * 4.6, -0.4, 7.6, s)], [1, () => palm(p, s * 1.6, 1, 8, -s * 0.8)], [1.8, () => palm(p, -s * 7.8, 1.8, 7.2, s * 0.4)],
      [0.9, () => man(p, -s * 2.6, 1.2, s, { pose: "reach" })], [-2.8, () => home(p, far, s * 8, -2.8, 6)], [3.2, () => home(p, far, s * 8.6, 3.2, 5.4, { h: 3.4 })], [3.6, () => far || lowWall(p, Math.min(-s * 9.8, s * 3.2), 3.4, Math.max(-s * 9.8, s * 3.2), 3.4, 1.3)], [4.8, () => man(p, s * 2.6, 5.2, -s)],
    ]);
  },
  // Marktgasse unter Tüchern
  (p, s, far) => {
    p.group(); p.add(0, far ? T.BARK_L : T.SAND_D, chaikin([[-14, 1.4], [-6, 0], [5, 0.6], [14, -0.6], [14, 1.6], [4, 3], [-7, 2.4], [-14, 3]], 1));
    scene([
      ...[-10, -4.2, 1.8, 7.8].map((x, i) => [-2.4 + (i % 2) * 0.5, () => home(p, far, x * s, -2.4 + (i % 2) * 0.5, between(p, 4.8, 5.6), { h: between(p, 3.4, 5) })]),
      [-1.4, () => awning(p, -s * 7, -0.2, 4.4, 2.8, T.ROOF_R)], [-1.3, () => awning(p, s * 4.6, 0, 4.6, 2.7, any(p, [T.ROOF_RD, T.GOLD_D]), T.TOWER_M)],
      [-0.6, () => jars(p, -s * 8, 0.3, 3)], [-0.5, () => man(p, s * 4.4, 0.1, -s, { pose: "sit" })], [1.2, () => man(p, -s * 4, 1.4, -s)], [1.7, () => man(p, s * 1.2, 1.9, s)], [1.9, () => camel(p, s * 9.6, 2.4, 0.27, -s, { coat: far ? T.BARK_L : T.SAND_D, pack: T.ROOF_RD })],
      [6, () => home(p, far, -s * 6.6, 6.2, 5.6, { h: 3 })], [6.3, () => home(p, far, s * 3.4, 6.5, 5.2, { h: 3.1 })],
    ]);
  },
  // Färber und Töpfer
  (p, s, far) => scene([
    [-4.6, () => home(p, far, -s * 6.4, -4.6, 6)], [-4.2, () => home(p, far, s * 1, -4.2, 5.2)],
    [-2.6, () => { p.group(); const x = s * 8.2; shape(p, 0, T.SAND_D, chaikin([[x - 2.6, -2.2], [x - 2.3, -4.6], [x - 0.8, -6.6], [x + 0.8, -6.6], [x + 2.3, -4.6], [x + 2.6, -2.2], [x, -1.8]], 1), 0.2); p.add(2, T.EARTH, chaikin([[x + 0.6, -2], [x + 0.9, -6.2], [x + 2.2, -4.6], [x + 2.5, -2.2]], 1)); p.add(3, T.TOWER_D, chaikin([[x - 0.9, -1.9], [x - 0.8, -3.4], [x + 0.4, -3.4], [x + 0.5, -1.9]], 1)); p.add(4, T.LAVA, [[x - 0.5, -1.9], [x - 0.2, -2.6], [x + 0.2, -1.9]]); plume(p, x, -7.2, 0.9); }],
    [-0.6, () => hung(p, -s * 9.6 - 2.4, -s * 9.6 + 3.4, 0, 3.6, [T.ROOF_R, T.GOLD_D, T.ROOF_RD, T.WHITE_D])], [2.2, () => hung(p, -s * 4 - 2.4, -s * 4 + 3, 2.4, 3.4, [T.GOLD_D, T.ROOF_R, T.EARTH])],
    [0.6, () => { p.group(); [[0.4, -0.2, T.ROOF_RD], [3, 0.3, T.GOLD_D], [1.4, 1.3, T.ROOF_B]].forEach(([a, b, t]) => { shape(p, 0, T.STONE_L, oval(s * a + 0.6, b, 1.1, 0.5, 11), 0.14); p.add(2, t, oval(s * a + 0.6, b + 0.02, 0.8, 0.32, 10)); }); }],
    [0.7, () => man(p, s * 5.6, 1, -s, { pose: "reach" })], [2, () => jars(p, s * 7.4, 2.4, 5)], [4.8, () => home(p, far, s * 3, 5.4, 5.4, { h: 3.2 })], [3.2, () => man(p, -s * 8.4, 3.6, s)],
  ]),
  // Herberge der Karawanen
  (p, s, far) => {
    const front = caravanserai(p, far), coat = far ? T.BARK_L : T.SAND_D;
    scene([[-2.4, () => camel(p, -s * 4.4, -2, 0.25, s, { coat, pack: T.ROOF_RD })], [-1.4, () => camel(p, s * 3.8, -1, 0.25, -s, { coat, pose: "kneel" })], [-0.6, () => man(p, -s * 0.6, -0.8, s)], [3, front], [5, () => man(p, -s * 3.6, 5.2, s)], [5.4, () => camel(p, -s * 8, 5.8, 0.27, s, { coat, pack: T.EARTH })], [5.2, () => jars(p, s * 5, 5, 4)]]);
  },
  // Taubentürme und Dreschplatz
  (p, s, far) => {
    const m = far ? ERDE : LEHM;
    p.group(); p.add(0, T.THATCH_D, oval(s * 3.6, 2, 5.2, 1.9, 20)); p.add(1, T.THATCH, oval(s * 3.6, 1.9, 4.6, 1.6, 20)); for (let i = 0; i < 16; i++) { const a = p.rng() * 6.28, d = p.rng(); line(p, 2, T.THATCH_D, [[s * 3.6 + Math.cos(a) * 4.2 * d, 1.9 + Math.sin(a) * 1.4 * d], [s * 3.6 + Math.cos(a) * 4.2 * d + 0.7, 1.8 + Math.sin(a) * 1.4 * d]], 0.12); }
    scene([[-4.6, () => dovecote(p, -s * 3.4, -4.4, 4.4, 9, m)], [-3.8, () => dovecote(p, s * 1.6, -3.8, 3.8, 7.4, m)], [-5, () => home(p, far, s * 8.2, -4.8, 5)], [-1.4, () => home(p, far, -s * 9.4, -1, 5.2)], [1.4, () => ox(p, s * 2.4, 1.6, 0.25, s, { horns: "draft", coat: T.BARK_L, dark: T.BARK })], [1.8, () => man(p, s * 0.2, 2, s, { pose: "reach" })], [2.6, () => man(p, s * 7.6, 2.9, -s)], [4, () => home(p, far, -s * 5.6, 4.2, 5.4, { h: 3.2 })], [3.6, () => jars(p, s * 9.4, 3.6, 3)]]);
  },
];
export function haradVillage(p, v, o) {
  const s = p.rng() < 0.5 ? -1 : 1, far = Boolean(o) && regionOf(rowAt(o.x, o.y)) === regionOf(rowAt(4800, 4150)); // Gegend „Ferner Süden“
  soil(p, 0, 0.4, 12, 4.6, far ? T.EARTH : T.SAND_D);
  prints(p, [[-s * 14, 4.6], [-s * 6, 2.4], [0, 1.4], [s * 7, 2.2], [s * 14, 0.6]], 1.2, 0.3, T.BARK); // Pfad quer durch den Ort
  pick(p, HARAD, o, [62, 7, 3, 60, 31], "harad")(p, s, far);
}

// ---------------------------------------------------------------------------------------------- Rhûn und Khand
/** Wohnwagen mit Filzhaube. */
export function wagon(p, x, y, s, felt, band) {
  const at = (pts) => pts.map(([a, b]) => [x + a * s, y + b]);
  p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y, 4, 0.6, 10));
  shape(p, 1, felt, at(chaikin([[-3.1, -2], [-3.3, -4], [-2.4, -5.5], [0, -6], [2.4, -5.5], [3.3, -4], [3.1, -2]], 1)), 0.2);
  p.add(3, felt === T.STONE_L ? T.STONE : T.BARK_D, [[x + 1.1, y - 2], [x + 1.3, y - 5.7], [x + 2.4, y - 5.4], [x + 3.2, y - 4], [x + 3, y - 2]]);
  for (const a of [-1.9, -0.4, 1.2]) line(p, 4, T.HATCH, at([[a, -2.2], [a * 1.05, -4.4], [a * 0.8, -5.7]]), 0.1);
  for (let i = 0; i < 7; i++) p.add(4, band, at([[-3.1 + i * 0.88, -2.2], [-2.66 + i * 0.88, -3.1], [-2.22 + i * 0.88, -2.2]]));
  shape(p, 5, T.BARK, at([[-3.5, -2.2], [3.5, -2.2], [3.3, -1.3], [-3.3, -1.3]]), 0.16); line(p, 6, T.BARK, at([[3.3, -1.6], [6, -0.2]]), 0.24);
  for (const a of [-2.1, 2.1]) { shape(p, 7, T.BARK_D, oval(x + a, y - 1.1, 1.15, 1.15, 13), 0.12); p.add(9, T.EARTH, oval(x + a, y - 1.1, 0.8, 0.8, 11)); for (const r of [0, 1.05, 2.1]) line(p, 10, T.BARK_D, [[x + a - Math.cos(r) * 0.9, y - 1.1 - Math.sin(r) * 0.9], [x + a + Math.cos(r) * 0.9, y - 1.1 + Math.sin(r) * 0.9]], 0.17); }
}
/** Rossschweif auf hoher Stange, darüber eine Bronzescheibe. */
export function tail(p, x, y, h) {
  p.group(); line(p, 0, T.BARK_D, [[x, y], [x, y - h]], 0.26); shape(p, 1, T.GOLD_D, oval(x, y - h, 0.62, 0.62, 10), 0.12); line(p, 2, T.BARK, [[x - 1.1, y - h + 1], [x + 1.1, y - h + 1]], 0.2);
  for (const [u, t] of [[-0.9, T.TOWER_M], [0.1, T.ROOF_RD], [0.95, T.TOWER_M]]) for (const d of [-0.22, 0, 0.24]) p.add(3, d ? t : T.BARK_D, tube([[x + u + d * 0.4, y - h + 1, 0.22], [x + u + d * 1.6 + 0.2, y - h + 2.6, 0.34], [x + u + d * 1.2 + 0.7, y - h + 4 + d, 0.06]]));
}
const FELTS = [T.STONE_L, T.STONE_L, T.THATCH_D], BANDS = [T.ROOF_RD, T.ROOF_RD, T.GOLD_D, T.ROOF_BD], COATS = [T.BARK, T.BARK_L, T.ROCK_D, T.SAND_D, T.BARK_D];
const HOLZ = { l: T.BARK_L, d: T.BARK }, STROH = { l: T.THATCH_D, d: T.BARK }, SCHINDEL = { l: T.BARK, d: T.BARK_D }, GRAU = { l: T.STONE, d: T.ROCK_D };
const nag = (p, x, y, s, o = {}) => steppeHorse(p, x, y, 0.27, s, { coat: any(p, COATS), ...o });
const rider = (p, x, y, s, o = {}) => southron(p, x, y, 0.28, s, { robe: any(p, [T.ROOF_RD, T.BARK, T.ROOF_BD, T.GOLD_D]), scarf: any(p, [T.BARK_D, T.STONE_L, T.ROCK_D]), ...o });

/** Haus auf Pfählen mit Steg, dazu Reusen und trocknender Fisch. */
function stilts(p, x, y, w, len, s) {
  p.group(); for (const [a, b] of [[-w * 0.9, 0], [-w * 0.2, 0.3], [w * 0.5, 0], [w * 1.1, -0.7], [w * 0.1, -1]]) line(p, 0, T.BARK_D, [[x + a, y + b], [x + a, y - 2.8]], 0.36, 0.3);
  shape(p, 1, T.STONE, [[x - w * 1.15, y - 2.1], [x + w * 0.55, y - 2.1], [x + w * 1.4, y - 3], [x - w * 0.4, y - 3]], 0.16); p.add(3, T.ROCK_D, [[x - w * 1.15, y - 2.1], [x + w * 0.55, y - 2.1], [x + w * 0.55, y - 1.75], [x - w * 1.15, y - 1.75]]);
  longhouse(p, x, y - 2.3, w, len, 2, 2.2, HOLZ, STROH, { patch: p.rng() < 0.5 ? T.THATCH : null });
  p.group(); for (const u of [0, 0.6]) line(p, 0, T.BARK, [[x - w * 0.9 + u - s * 0.8, y + 0.9], [x - w * 0.8 + u, y - 2.2]], 0.15);
}
/** Halb eingegrabenes Haus: nur der grasbewachsene First schaut heraus, vorn die Holzwand. */
function sod(p, x, y, w) {
  const h = w * 0.42, e = w * 0.3;
  p.group(); p.add(0, T.SHADOW, oval(x + 0.8, y, w * 0.58, 0.8, 12));
  shape(p, 1, T.MOSS, chaikin([[x - w * 0.5, y], [x - w * 0.36, y - h * 0.62], [x - e * 0.6, y - h], [x + w * 0.24, y - h * 1.06], [x + w * 0.44, y - h * 0.5], [x + w * 0.56, y]], 1), 0.2);
  p.add(3, T.LEAF_D, chaikin([[x + w * 0.06, y], [x + w * 0.1, y - h * 0.8], [x + w * 0.24, y - h * 1.02], [x + w * 0.44, y - h * 0.5], [x + w * 0.56, y]], 1), SODE);
  shape(p, 4, T.BARK_L, [[x - w * 0.42, y + 0.2], [x - w * 0.34, y - h * 0.5], [x - w * 0.16, y - h * 0.92], [x + w * 0.02, y - h * 0.5], [x + w * 0.08, y + 0.2]], 0.18); p.add(6, T.BARK_D, [[x - w * 0.24, y + 0.2], [x - w * 0.23, y - h * 0.52], [x - w * 0.09, y - h * 0.52], [x - w * 0.08, y + 0.2]]);
  line(p, 6, T.BARK, [[x - w * 0.4, y - h * 0.3], [x - w * 0.16, y - h * 0.98], [x + w * 0.07, y - h * 0.3]], 0.34);
  for (let i = 0; i < 7; i++) { const u = lerp(-0.1, 0.42, p.rng()), v = lerp(0.3, 0.9, p.rng()); line(p, 5, T.GRASS_L, [[x + u * w, y - h * v], [x + u * w + 0.15, y - h * v - 0.6]], 0.12, 0.04); }
}
const SODE = fx({ a: 0.5 });
/** Heuschober um eine Stange. */
function rick(p, x, y, w, h) {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.5, y, w * 0.6, 0.5, 10)); line(p, 0, T.BARK_D, [[x, y - h * 0.8], [x + 0.1, y - h - 1]], 0.2);
  shape(p, 1, T.THATCH_D, chaikin([[x - w * 0.42, y], [x - w * 0.54, y - h * 0.4], [x - w * 0.3, y - h * 0.8], [x, y - h], [x + w * 0.3, y - h * 0.8], [x + w * 0.54, y - h * 0.4], [x + w * 0.42, y]], 1), 0.18);
  p.add(3, T.THATCH, chaikin([[x - w * 0.4, y - h * 0.3], [x - w * 0.24, y - h * 0.76], [x, y - h * 0.94], [x - w * 0.04, y - h * 0.5], [x - w * 0.16, y - h * 0.12]], 1));
  for (const u of [-0.2, 0.08, 0.3]) line(p, 4, T.HATCH, [[x + u * w * 0.4, y - h * 0.8], [x + u * w * 1.2, y - h * 0.2]], 0.1);
}
/** Ziehbrunnen: Gabelpfosten, langer Schwingbaum mit Gegengewicht. */
function sweep(p, x, y, s) {
  p.group(); line(p, 0, T.BARK_D, [[x, y], [x, y - 5]], 0.4, 0.3); line(p, 1, T.BARK, [[x - s * 3.4, y - 2.6], [x + s * 5, y - 8]], 0.36, 0.2); shape(p, 2, T.STONE, oval(x - s * 3.3, y - 2.4, 0.7, 0.6, 8), 0.12);
  line(p, 1, T.BARK_D, [[x + s * 4.9, y - 7.9], [x + s * 4.8, y - 1.2]], 0.1); shape(p, 2, T.BARK_L, [[x + s * 4.8 - 1.2, y + 0.4], [x + s * 4.8 - 1.2, y - 0.9], [x + s * 4.8 + 1.2, y - 0.9], [x + s * 4.8 + 1.2, y + 0.4]], 0.16); p.add(4, T.BARK_D, oval(x + s * 4.8, y - 0.9, 0.95, 0.26, 10));
}
const RHUN = [
  // Wagenburg
  (p, s) => {
    const felt = any(p, FELTS), band = any(p, BANDS);
    scene([[-6, () => wagon(p, -s * 4.4, -6, s, felt, band)], [-5.4, () => wagon(p, s * 4.6, -5.2, s, T.THATCH_D, band)], [-1, () => wagon(p, s * 10.4, -0.6, s, felt, any(p, BANDS))], [-1.4, () => wagon(p, -s * 10.4, -1.2, -s, T.STONE_L, band)], [4.2, () => wagon(p, -s * 5.8, 4.4, s, T.THATCH_D, any(p, BANDS))],
      [-1.8, () => tail(p, s * 1, -1.8, 8)], [-0.4, () => hearth(p, 0.4, 0, 0.8)], [-0.2, () => rider(p, -s * 2.6, -0.2, s, { pose: "sit" })], [0.8, () => rider(p, s * 3, 0.6, -s, { pose: "sit" })], [2, () => rider(p, -s * 0.4, 2.2, s)], [4, () => ox(p, s * 4.6, 4.4, 0.27, s, { pose: "graze", horns: "draft", coat: T.BARK, dark: T.BARK_D })], [5, () => ox(p, s * 9.4, 5, 0.26, -s, { pose: "lie", horns: "draft", coat: T.ROCK_D })]]);
  },
  // Langhäuser am Dorfanger
  (p, s) => scene([[-5, () => longhouse(p, -s * 5.4, -4.6, 4.6, 6.6, 2.4, 3.4, HOLZ, SCHINDEL, { horns: true })], [-3.6, () => longhouse(p, s * 7, -3, 4, 5.2, 2.2, 2.9, HOLZ, STROH, { horns: true, patch: T.THATCH })], [3.4, () => longhouse(p, -s * 7, 3.6, 3.9, 4.8, 2.1, 2.8, HOLZ, STROH, {})], [-0.6, () => tail(p, s * 0.6, -0.6, 7)], [0.6, () => rider(p, s * 2.6, 0.8, -s)], [1.2, () => hearth(p, -s * 0.4, 1.4, 0.6)], [3.4, () => hung(p, s * 5.4, s * 5.4 + 4.6, 3, 3, [T.BARK_L, T.STONE, T.BARK])], [4.4, () => nag(p, s * 3, 4.8, s, { rug: T.ROOF_RD })]]),
  // Pferdekoppel
  (p, s) => {
    const x = (a) => a * s;
    scene([[-5.6, () => yurt(p, -s * 8.2, -4.8, 3.1, T.STONE_L, any(p, BANDS))], [0.4, () => yurt(p, -s * 9.2, 1.4, 3.4, any(p, FELTS), any(p, BANDS))], [-4.4, () => rails(p, [[x(-3.4), -2.6], [x(0), -5], [x(4.6), -5.6], [x(9.4), -4.6], [x(12), -1.6]])], [-2.6, () => nag(p, s * 2.4, -2.8, s, { pose: "graze" })], [-1.8, () => nag(p, s * 7.6, -2, -s)], [0.6, () => nag(p, s * 4.4, 0.6, -s, { pose: "graze" })], [1.2, () => nag(p, s * 9.4, 1.2, s, { pose: "graze" })], [0.8, () => rider(p, -s * 0.4, 1, s, { pose: "reach" })], [3.6, () => rails(p, [[x(12), -1.6], [x(11), 2], [x(6.6), 3.8], [x(1.6), 3.6], [x(-2), 1.6]])], [4.6, () => rider(p, -s * 4.6, 4.8, s)], [5, () => nag(p, -s * 1.4, 5.4, -s, { rug: any(p, [T.ROOF_RD, T.GOLD_D]) })]]);
  },
  // Filzzelte um das Feldzeichen
  (p, s) => scene([[-5.2, () => yurt(p, -s * 5, -5, 3.2, any(p, FELTS), any(p, BANDS))], [-4.6, () => yurt(p, s * 3.6, -5.4, 2.8, T.STONE_L, any(p, BANDS))], [-1, () => yurt(p, s * 9.6, -1.6, 3.2, any(p, FELTS), any(p, BANDS))], [1.6, () => yurt(p, -s * 9, 1.4, 2.9, T.STONE_L, any(p, BANDS))], [-1.2, () => tail(p, 0, -1.2, 8.4)], [0.4, () => hearth(p, s * 2, 0.6, 0.7)], [0.6, () => rider(p, s * 4.6, 0.8, -s, { pose: "sit" })], [1.4, () => rider(p, -s * 1, 1.6, s)], [2.4, () => rider(p, -s * 3, 2.6, s, { spear: true })], [4.6, () => nag(p, s * 6.4, 4.4, s, { pose: "graze" })], [5.2, () => wagon(p, -s * 3.6, 6, s, T.THATCH_D, any(p, BANDS))]]),
  // Grubenhäuser unter Grassoden, Ziehbrunnen, Heuschober
  (p, s) => scene([[-4.8, () => sod(p, -s * 5.6, -4.4, 8)], [-3.8, () => sod(p, s * 5.4, -3.6, 7.2)], [2.4, () => sod(p, -s * 7.6, 2.6, 7)], [-0.8, () => sweep(p, s * 0.6, -0.4, s)], [0.2, () => rider(p, s * 2.8, 0.4, -s, { pose: "reach" })], [1.6, () => rick(p, s * 7.8, 1.8, 3.2, 4.4)], [2.8, () => rick(p, s * 4.4, 3, 2.6, 3.4)], [3.6, () => ox(p, -s * 0.6, 4, 0.26, s, { pose: "graze", horns: "draft", coat: T.EARTH, dark: T.BARK })], [3.2, () => rider(p, s * 9.8, 3.6, -s)]]),
];
export function rhunVillage(p, v, o) {
  const s = p.rng() < 0.5 ? -1 : 1;
  soil(p, 0, 0.6, 11, 4, T.EARTH);
  tribute(p, o, 13, s * 2, 2.6);
  pick(p, RHUN, o, [70, 4, 3, 44, 17], "rhun")(p, s);
}
/** Fischer am Meer von Rhûn: Häuser auf Pfählen, links im Wasser, rechts am Ufer. */
export function pileVillage(p) {
  scene([[-4.6, () => stilts(p, -3.4, -4, 3.8, 4.4, 1)], [-1.6, () => stilts(p, 6.6, -1.4, 3.6, 4, 1)], [2.6, () => stilts(p, -4.4, 3.4, 4, 4.4, 1)], [1, () => { p.group(); shape(p, 0, T.STONE, [[-0.2, -4.8], [2.2, -3.6], [2.6, -3.9], [0.2, -5.2]], 0.12); }], [2.8, () => hung(p, 3, 7.8, 3, 3, [T.STONE_L, T.STONE, T.STONE_L, T.STONE, T.STONE_L])], [4, () => rider(p, 2.4, 4.2, 1, { pose: "reach" })], [4.4, () => jars(p, 6.6, 4.8, 3)], [2.2, () => rider(p, 9.4, 2.6, -1)]]);
}

// ---------------------------------------------------------------------------------------------- Nurn
/** Wachgerüst mit Aufseher. */
function scaffold(p, x, y, h) {
  p.group(); for (const [a, b] of [[-1.2, 0], [1.2, 0.2], [1.9, -0.7], [-0.4, -0.8]]) line(p, 0, T.BARK_D, [[x + a * 1.2, y + b], [x + a * 0.8, y - h]], 0.26); line(p, 1, T.BARK, [[x - 1.3, y - 0.8], [x + 1, y - h * 0.7]], 0.17); line(p, 1, T.BARK, [[x + 1.4, y - 0.8], [x - 0.9, y - h * 0.7]], 0.17);
  shape(p, 2, T.ROCK_D, [[x - 1.6, y - h], [x + 1.4, y - h], [x + 2.2, y - h - 0.7], [x - 0.8, y - h - 0.7]], 0.14);
  orc(p, x + 0.3, y - h - 0.2, 0.25, -1, { spear: true });
  p.group(); line(p, 0, T.BARK_D, [[x - 1.3, y - h], [x - 1.2, y - h - 4.6]], 0.2); line(p, 0, T.BARK_D, [[x + 1.4, y - h - 0.1], [x + 1.5, y - h - 4]], 0.2); shape(p, 1, T.ROCK_D, [[x - 2, y - h - 4.4], [x + 2, y - h - 3.7], [x + 2.6, y - h - 4.4], [x - 1.2, y - h - 5.1]], 0.14);
}
const barrack = (p, x, y, len = 7.4) => longhouse(p, x, y, 2.8, len, 1.7, 1.5, GRAU, { l: T.ROCK_M, d: T.ROCK_D }, { patch: p.rng() < 0.6 ? any(p, [T.THATCH_D, T.BARK]) : null });
function stubble(p, x, y, w, h) { // abgeerntete Reihen
  p.group(); for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) if (p.rng() < 0.8) { const u = x + (j - 4) * w * 0.12 + i * 0.4, a = y + (i - 1.5) * h * 0.28; line(p, 0, T.THATCH_D, [[u, a], [u + 0.12, a - 0.55]], 0.14, 0.05); }
}
function corn(p, x, y, n) { // Garben: unten gespreizt, in der Mitte gebunden, oben Ähren
  p.group();
  for (let i = 0; i < n; i++) {
    const u = x + i * 1.5 + (i % 2) * 0.3, v = y + (i % 2) * 0.7, l = i % 2 ? 4 : 0;
    shape(p, l, T.THATCH_D, chaikin([[u - 0.75, v], [u - 0.22, v - 1.2], [u - 0.62, v - 2], [u - 0.2, v - 2.35], [u + 0.25, v - 2.3], [u + 0.62, v - 1.9], [u + 0.22, v - 1.2], [u + 0.75, v]], 1), 0.12);
    for (const d of [-0.4, 0, 0.35]) line(p, l + 2, T.THATCH, [[u + d * 1.3, v - 0.1], [u + d * 0.4, v - 1.2], [u + d * 1.1, v - 2.1]], 0.1);
    line(p, l + 3, T.BARK_D, [[u - 0.3, v - 1.2], [u + 0.3, v - 1.2]], 0.16);
  }
}

const NURN = [
  // Barackenzeile mit Zählplatz
  (p, s) => scene([[-6, () => barrack(p, -4.6, -4.8)], [-5.4, () => barrack(p, 4, -5)], [-2, () => barrack(p, -5.8, -1)], [-1.6, () => barrack(p, 2.8, -1.2)], [1, () => scaffold(p, s * 9.8, 2, 4.4)], ...[0, 1, 2, 3, 4].map((i) => [2.4 + (i % 2) * 0.5, () => thrall(p, -s * 5.6 + s * i * 1.9, 2.6 + (i % 2) * 0.7, between(p, 0.23, 0.27), s, { tone: any(p, [T.SAND_D, T.STONE, T.EARTH]) })]), [3.8, () => orc(p, s * 5, 3.6, 0.27, -s, { whip: true })]]),
  // Speicher und Karren für den Zug nach Norden
  (p, s) => scene([[-5.4, () => barrack(p, -s * 6.4, -4.6)], [-3.6, () => { p.group(); for (const a of [-2, 0.2, 2.4]) line(p, 0, T.BARK_D, [[s * 4.6 + a, -2.4], [s * 4.6 + a, -4.6]], 0.5); longhouse(p, s * 4.6, -3.8, 4.4, 5, 3.4, 2.4, GRAU, { l: T.ROCK_M, d: T.ROCK_D }, { patch: T.THATCH_D }); }], [0, () => barrack(p, -s * 7.6, 0.8, 6)],
    [0.8, () => corn(p, s * 5.4, 1, 4)], [1.4, () => thrall(p, s * 2.6, 1, 0.27, s, { sack: true })], [2, () => thrall(p, -s * 0.4, 1.8, 0.26, s, { sack: true, tone: T.STONE })], [2.6, () => thrall(p, -s * 2.8, 2.6, 0.27, s, { sack: true, tone: T.EARTH })], [4.4, () => ox(p, s * 6.6, 4.6, 0.27, s, { horns: "draft", coat: T.ROCK_D })], [3, () => orc(p, s * 1, 4.4, 0.27, -s, { spear: true })]]),
  // Feldarbeit unter Aufsicht
  (p, s) => { stubble(p, s * 3.6, 0, 16, 6); scene([[-5.6, () => barrack(p, -s * 6, -4.6)], [-5, () => barrack(p, s * 4.6, -5.6, 6.4)], [-0.4, () => scaffold(p, -s * 8.4, 1.4, 4)], [-1.2, () => thrall(p, s * 0.6, -1, 0.26, s)], [0.2, () => thrall(p, s * 4, 0.2, 0.25, s, { tone: T.STONE })], [1.4, () => thrall(p, s * 1.8, 1.8, 0.27, s, { tone: T.EARTH })], [2.6, () => corn(p, s * 7, 2.2, 3)], [3.4, () => thrall(p, -s * 2.6, 3.4, 0.26, s, { sack: true })]]); },
];
export function nurnVillage(p, v, o) {
  soil(p, 0, 0.4, 11, 3.8, T.EARTH);
  tribute(p, o, 14, 0, 0); // nach Norden, zum Turm
  pick(p, NURN, o, [58, 2, 1, 25, 4], "nurn")(p, p.rng() < 0.5 ? -1 : 1);
}

// ---------------------------------------------------------------------------------------------- Orklager
/** Bau aus Häuten über schiefen Stangen, tief und dunkel. */
/** Unterschlupf aus Häuten. fix: Er bleibt ein Zelt und wird gedreht nicht zum Felsblock. */
function lair(p, x, y, w, h) { p.card(x, y, () => lairArt(p, x, y, w, h), { fix: true }); }
function lairArt(p, x, y, w, h) {
  const m = p.rng() < 0.5 ? -1 : 1, at = (pts) => pts.map(([a, b]) => [x + a * w * m, y + b * h * 0.86]);
  p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y, w * 0.6, w * 0.12, 9));
  for (const [a, b] of [[-0.3, -0.98], [0.02, -1.2], [0.3, -0.84], [0.44, -0.5]]) line(p, 1, T.BARK_D, at([[a * 0.8, -0.2], [a + between(p, -0.05, 0.05), b]]), 0.3, 0.1); // Spieße ragen durch die Haut
  shape(p, 2, any(p, [T.BARK, T.ROCK_D, T.TOWER_M]), at([[-0.54, 0], [-0.5, -0.4], [-0.34, -0.76], [-0.2, -0.66], [0, -0.96], [0.12, -0.7], [0.26, -0.66], [0.4, -0.34], [0.56, 0.02], [0.32, -0.06], [0.1, 0.05], [-0.24, -0.04]]), 0.2);
  p.add(4, T.TOWER_D, at(m > 0 ? [[0, -0.96], [0.12, -0.7], [0.26, -0.66], [0.4, -0.34], [0.56, 0.02], [0.32, -0.06], [0.1, -0.3]] : [[-0.54, 0], [-0.5, -0.4], [-0.34, -0.76], [-0.2, -0.66], [-0.26, -0.3], [-0.24, -0.04]]));
  p.add(5, any(p, [T.THATCH_D, T.STONE, T.BARK_L]), at([[-0.16, -0.2], [-0.12, -0.56], [0, -0.6], [0.02, -0.24]])); line(p, 6, T.INK, at([[-0.15, -0.38], [0.01, -0.42]]), 0.08);
  p.add(6, T.INK, at([[0.08, 0.04], [0.06, -0.36], [0.2, -0.46], [0.3, -0.04]]));
}
function spears(p, x, y, n) { p.group(); for (let i = 0; i < n; i++) { const u = x + (i - n / 2) * 0.7, t = (n / 2 - i) * 0.35 + between(p, -0.3, 0.3); line(p, 0, T.BARK_D, [[u, y], [u + t, y - 4]], 0.15); p.add(1, T.STONE, [[u + t - 0.18, y - 3.9], [u + t + 0.05, y - 5], [u + t + 0.22, y - 3.9]]); } line(p, 2, T.BARK, [[x - n * 0.4, y - 2.2], [x + n * 0.4, y - 2.2]], 0.22); }
function rag(p, x, y, h, s) { p.group(); line(p, 0, T.BARK_D, [[x, y], [x + s * 0.3, y - h]], 0.24, 0.16); shape(p, 1, T.ROOF_RD, [[x + s * 0.3, y - h], [x + s * 2.8, y - h + 0.4], [x + s * 2.2, y - h + 1.2], [x + s * 3, y - h + 2], [x + s * 1.6, y - h + 1.9], [x + s * 1.4, y - h + 2.8], [x + s * 0.2, y - h + 2.4]], 0.12); }
const ORCS = [
  // Pferch hinter Palisaden
  (p, s) => scene([[-5, () => palisade(p, [[-10.4, -1], [-7.6, -4.2], [-2, -5.8], [4.6, -5.6], [9, -3.6], [10.8, -0.6]], 3.4)], [-3, () => lair(p, -s * 4.4, -2.4, 6, 4)], [-2.4, () => lair(p, s * 3.4, -2, 6.6, 4.4)], [0.2, () => hearth(p, 0, 0.4, 0.9)], [0.6, () => orc(p, -s * 2.4, 0.8, 0.27, s)], [1.2, () => orc(p, s * 2.6, 1, 0.26, -s)], [1.8, () => spears(p, s * 6.6, 1.6, 5)], [3.6, () => palisade(p, [[-10.4, -1], [-9, 2.2], [-3.4, 4.2]], 3)], [3.8, () => palisade(p, [[2, 4.4], [7.6, 3], [10.8, -0.6]], 3)], [4.4, () => orc(p, -0.6, 4.8, 0.28, s, { spear: true })], [-4, () => rag(p, -s * 0.6, -4.6, 6.6, s)]]),
  // Schmiede im Graben
  (p, s) => {
    p.flat(() => { p.group(); shape(p, 0, T.MORD_D, chaikin([[-9.6, 0.6], [-6, -1.8], [1, -2.2], [7, -1.4], [9.8, 1], [5, 3], [-5, 3.2]], 1), 0.22); p.add(2, T.MORD_M, chaikin([[-8.4, 1.2], [-4, 0], [3, -0.2], [8.4, 1.2], [4.6, 2.7], [-4.6, 2.8]], 1)); });
    scene([[-3.4, () => lair(p, -s * 7, -2.8, 6, 3.8)], [-3, () => lair(p, s * 7.6, -2.4, 5.6, 3.6)], [0.4, () => { p.card(s * 0.6, 1.3, () => { p.group(); const x = s * 0.6; shape(p, 0, T.ROCK_D, [[x - 3.2, 1.3], [x - 2.9, -0.8], [x - 2.1, -1.4], [x - 2.2, -3], [x - 1.2, -3.4], [x - 1.4, -4.7], [x - 0.5, -4.2], [x + 0.1, -5.2], [x + 0.8, -4], [x + 1.5, -4.3], [x + 1.6, -2.7], [x + 2.6, -2], [x + 2.7, -0.4], [x + 3.4, 1.3]], 0.24); p.add(2, T.TOWER_D, [[x + 0.6, 1.3], [x + 1, -1.6], [x + 0.3, -3], [x + 0.1, -5.2], [x + 0.8, -4], [x + 1.5, -4.3], [x + 1.6, -2.7], [x + 2.6, -2], [x + 2.7, -0.4], [x + 3.4, 1.3]]); for (const [a, b, e] of [[-2.4, -0.6, 1.2], [-1.6, -2.6, 0.9], [-0.6, -3.6, 0.8]]) line(p, 3, T.INK, [[x + a, b], [x + a + e, b + 0.3]], 0.12); p.add(3, T.LAVA, [[x - 1.1, 1.1], [x - 1.2, -0.2], [x - 0.3, -0.9], [x + 0.5, -0.3], [x + 0.6, 1.1]]); p.add(4, T.LAVA_H, [[x - 0.6, 1.1], [x - 0.5, 0.2], [x, -0.1], [x + 0.2, 1.1]]); }, { fix: true }); const x = s * 0.6; p.flat(() => line(p, 4, T.LAVA, [[x - 0.4, 1.1], [x - 1.2, 1.9], [x - 3.2, 2.1]], 0.4, 0.16)); plume(p, x, -5.8, 1.1, T.ASH); }], [1.6, () => orc(p, -s * 2.8, 1.8, 0.28, s, { whip: false })], [2.2, () => { p.group(); shape(p, 0, T.TOWER_M, [[s * 4 - 1, 2.6], [s * 4 - 0.6, 1.6], [s * 4 - 1.5, 1], [s * 4 + 1.2, 0.9], [s * 4 + 0.6, 1.6], [s * 4 + 1, 2.6]], 0.14); }], [2.3, () => orc(p, s * 5.8, 2.4, 0.27, -s, { whip: false })], [3.8, () => { rubble(p, -s * 7, 3.8, 2.6, 7, { l: T.ROCK_D, d: T.TOWER_D }); }], [4.4, () => spears(p, s * 8.4, 4.4, 5)]]);
  },
  // Marschlager
  (p, s) => scene([...[[-7.4, -4], [-1.6, -4.8], [4.4, -4.4], [9, -1.2], [-9.2, 0.8]].map(([a, b]) => [b, () => lair(p, a * s, b, between(p, 4.4, 5.6), between(p, 3, 3.8))]), [-0.6, () => hearth(p, -s * 1.6, 0, 0.8)], [0, () => orc(p, -s * 4, 0.4, 0.27, s)], [0.6, () => orc(p, s * 1, 0.8, 0.26, -s)], [0.2, () => rag(p, s * 4.2, 0.4, 7, -s)], [2.6, () => spears(p, s * 7, 3, 6)], [3.4, () => palisade(p, [[-10, 3], [-5, 4.6], [0.4, 5]], 2.2)], [3.6, () => orc(p, s * 3.4, 3.8, 0.28, s, { spear: true })]]),
  // Posten: zwei Unterschlupfe, ein Feuer, ein Wächter
  (p, s) => scene([[-2.6, () => lair(p, -s * 3.6, -2.4, 5, 3.4)], [-1.4, () => lair(p, s * 3, -1.2, 4.4, 3)], [0.6, () => hearth(p, -s * 0.8, 0.8, 0.7)], [1.2, () => orc(p, s * 1.6, 1.4, 0.26, -s, { spear: true })], [1.8, () => spears(p, -s * 4.6, 2, 3)]]),
];
export function orcLager(p, v, o) {
  const nr = grundriss("orks", o);
  if (nr === 4) return; // weniger Lager, dafür in Gruppen
  const a = p.rng() * 6.28, c = Math.cos(a), b = Math.sin(a) * 0.6; // Lager liegen rings um den Turm, die Rille darf überallhin laufen
  soil(p, 0, 0.4, nr === 3 ? 7 : 11, nr === 3 ? 2.8 : 4, T.TOWER_D); ruts(p, [[-c * 4, 1 - b * 4], [c * 6 - b, 1 + b * 6 + c * 0.6], [c * 14, 1 + b * 14]], 1.1, 0.3, T.INK); pick(p, ORCS, o, [62, 1, 2, 2, 36], "orks")(p, p.rng() < 0.5 ? -1 : 1);
}
