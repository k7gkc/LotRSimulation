/**
 * Dritte Runde: Lager, Werft und Flöße, dazu kleine Funde für hohe Zoomstufen.
 * Eingebunden in details.js. Figuren: wesen.js, Bauteile: bau.js.
 */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, shape, soil, tufts } from "../../hires_kit.js";
import { any, between, hearth, longTent, plume, scene } from "./bau.js";
import { banner } from "./szenen.js";
import { orc, ox, prints, ruts, southron, steppeHorse, thrall, tube } from "./wesen.js";

const HALB = fx({ a: 0.5 }), SCHEIN = fx({ soft: true, a: 0.5 });

// ---------------------------------------------------------------------------------------------- Große Szenen
/** Werft der Korsaren: ein Rumpf auf den Pallen, links beplankt, rechts noch Gerippe. */
export function corsairYard(p) {
  soil(p, 0, 1.6, 17, 4, T.EARTH);
  p.flat(() => {
  p.group(); p.add(0, T.SHADOW, [[-13, 1.2], [14, 1.2], [17, 0], [-9, -0.6]]);
  });
  p.card(0, 1.3, () => {
  for (const x of [-9, -5, -1, 3, 7]) shape(p, 1, T.BARK_D, [[x - 0.7, 1.3], [x - 0.5, -0.4], [x + 0.5, -0.4], [x + 0.7, 1.3]], 0.14); // Pallen
  const keel = (x) => -0.4 - Math.pow(Math.max(0, Math.abs(x + 1) - 7) / 7, 2) * 3.4, rim = (x) => -6 - Math.pow(Math.abs(x) / 13, 2.4) * (x > 0 ? 3.6 : 3);
  const span = (a, b, f) => Array.from({ length: 9 }, (_, i) => { const x = lerp(a, b, i / 8); return [x, f(x)]; });
  p.group(); // Innenseite und Spanten der offenen Hälfte
  p.add(0, T.BARK_D, [...span(1, 12.4, (x) => rim(x) + 1), ...span(12.4, 1, keel)]);
  for (let i = 0; i < 8; i++) { const x = 1.6 + i * 1.45; shape(p, 1, T.BARK_L, tube([[x, keel(x), 0.5], [x + 0.35, (keel(x) + rim(x)) / 2, 0.46], [x + 0.1, rim(x) - 0.5, 0.3]], 1), 0.1); }
  line(p, 3, T.BARK, span(0.6, 12.8, rim), 0.4, 0.34); line(p, 3, T.BARK, span(0.6, 12.2, (x) => lerp(keel(x), rim(x), 0.45)), 0.3, 0.26);
  p.group(); // beplankte Hälfte, geteert
  shape(p, 0, T.TOWER_M, [...span(-13, 2.2, rim), [1.4, -4.4], [2.6, -3.2], [1.6, -1.8], ...span(1.8, -12, keel)], 0.26); p.add(2, T.TOWER_D, [...span(-12.4, 1.6, (x) => lerp(keel(x), rim(x), 0.36)), ...span(1.8, -12, keel)]);
  for (const f of [0.36, 0.56, 0.76]) line(p, 3, T.INK, span(-12.4, 1.6, (x) => lerp(keel(x), rim(x), f)), 0.13); line(p, 4, T.ROOF_RD, span(-12.8, 2, (x) => rim(x) + 0.5), 0.5); line(p, 4, T.STONE, span(-13, 2.2, rim), 0.2);
  shape(p, 5, T.BARK, tube([[-12, -3.6, 0.8], [-14, -6.6, 0.8], [-14.6, -10.2, 0.6], [-13.4, -12, 0.5], [-12.2, -11.4, 0.2]], 2), 0.18); // Steven als Schlangenhals
  shape(p, 5, T.BARK, tube([[12.2, -3.2, 0.7], [13.8, -6, 0.7], [14, -10.4, 0.4]], 1), 0.16);
  p.group(); // Gerüst und Kran
  for (const x of [3.4, 8.6]) { line(p, 0, T.BARK_L, [[x, 1.8], [x + 0.2, -10]], 0.3, 0.24); } line(p, 1, T.BARK_L, [[2.6, -4.6], [10, -4.9]], 0.34); line(p, 1, T.BARK_L, [[3.4, 1.4], [8.7, -4.6]], 0.2);
  line(p, 2, T.BARK_L, [[3.5, -9.6], [-1.4, -11.8]], 0.3, 0.2); line(p, 2, T.BARK_D, [[-1.3, -11.7], [-1.2, -8.4]], 0.1); shape(p, 3, T.BARK_L, [[-3.2, -8.6], [0.8, -8.2], [0.8, -7.7], [-3.2, -8.1]], 0.12);
  }, { slim: 0.7 });
  scene([
    [-5, () => southron(p, 6, -4.9, 0.26, -1, { robe: T.STONE, scarf: T.ROOF_R, pose: "reach" })],
    [2.6, () => { p.group(); for (let i = 0; i < 4; i++) shape(p, i * 2, i % 2 ? T.BARK_L : T.THATCH_D, [[9.6 + i * 0.3, 3.4 - i * 0.6], [16 + i * 0.2, 2.8 - i * 0.6], [16.2 + i * 0.2, 3.3 - i * 0.6], [9.8 + i * 0.3, 3.9 - i * 0.6]], 0.12); }], // Planken
    [2.4, () => { hearth(p, -11.4, 3.2, 0.8); p.group(); shape(p, 0, T.TOWER_D, chaikin([[-12.6, 1.4], [-10.2, 1.4], [-10.4, 2.7], [-12.4, 2.7]], 1), 0.16); p.add(2, T.STONE, [[-12.4, 1.3], [-10.4, 1.3], [-10.6, 1.6], [-12.2, 1.6]]); plume(p, -11.4, 0.4, 1, T.SMOKE); }], // Pechkessel
    [3, () => southron(p, -8.8, 3.4, 0.28, -1, { robe: T.ROOF_RD, scarf: T.STONE_L, pose: "reach" })], [3.4, () => southron(p, 5.6, 3.6, 0.28, 1, { robe: T.EARTH, scarf: T.WHITE_D })], [3.6, () => southron(p, 0.4, 3.8, 0.28, -1, { robe: T.ROOF_BD, scarf: T.SAND })],
    [4.4, () => { p.group(); shape(p, 0, T.TOWER_D, chaikin([[-6.4, 5], [-5.6, 3.8], [-1.6, 3.9], [-0.8, 4.8], [-3, 5.5]], 1), 0.16); for (const x of [-5, -3.6, -2.2]) line(p, 2, T.ROCK_D, [[x, 4], [x + 0.3, 5.2]], 0.14); }], // schwarzes Segel, zusammengelegt
  ]);
}

/** Lager der Variags von Khand auf dem Marsch: breite schwarze Zelte, Pferde an der Leine. */
export function variagCamp(p) {
  soil(p, 0, 0.8, 19, 5, T.EARTH); ruts(p, [[20, 5.4], [8, 4.8], [-6, 5.6], [-20, 4.6]], 1.8, 0.34, T.BARK);
  longTent(p, -10, -2.6, 9.6, 5, T.TOWER_M, T.ROOF_R); longTent(p, 10.4, -2.2, 9, 4.6, T.TOWER_M, T.GOLD_D, -1); longTent(p, 0.2, -3.8, 13, 7.6, T.ROOF_RD, T.GOLD_D);
  const wolf = (at, l) => { p.add(l, T.WHITE_D, at([[0.16, 0.5], [0.3, 0.26], [0.4, 0.4], [0.6, 0.4], [0.7, 0.26], [0.84, 0.5], [0.62, 0.66], [0.5, 0.9], [0.38, 0.66]])); p.add(l + 1, T.INK, at([[0.34, 0.5], [0.44, 0.56], [0.36, 0.58]])); p.add(l + 1, T.INK, at([[0.66, 0.5], [0.56, 0.56], [0.64, 0.58]])); };
  banner(p, 5.4, -2.6, 11, 5, T.INK, wolf);
  for (const x of [-5.4, -4.6]) { p.group(); line(p, 0, T.BARK_D, [[x, -2], [x - 0.1, -11 + (x + 5) * 2]], 0.24); for (let i = 0; i < 4; i++) line(p, 1, i % 2 ? T.BARK : T.INK, chaikin([[x - 0.1, -10.8 + (x + 5) * 2], [x - 0.5 + i * 0.4, -9.4 + (x + 5) * 2], [x - 0.9 + i * 0.5, -7.6 + (x + 5) * 2]], 1, false), 0.3, 0.08); } // Rossschweife
  const items = [[1.4, () => hearth(p, -1.8, 1.4, 1)], [0.6, () => { p.group(); for (const x of [6.6, 17.6]) line(p, 0, T.BARK_D, [[x, 1.6], [x, -1.6]], 0.26); line(p, 0, T.THATCH_D, [[6.6, -1.4], [12, -0.9], [17.6, -1.4]], 0.14); }]];
  [[8.6, 1.4, T.BARK_D, 1], [11.2, 1.7, T.STONE, 1], [13.8, 1.5, T.BARK, 1], [16.2, 1.8, T.ROCK_D, 1]].forEach(([x, y, c, d], i) => items.push([y, () => steppeHorse(p, x, y, 0.29, d, { coat: c, pose: i % 2 ? "graze" : "stand", rug: i === 1 ? T.ROOF_R : undefined })]));
  const krieger = (x, y, d, o = {}) => items.push([y, () => { southron(p, x, y, 0.3, d, { robe: any(p, [T.TOWER_M, T.ROOF_RD, T.BARK]), scarf: any(p, [T.ROCK_D, T.GOLD_D]), ...o }); if (o.axe) { p.group(); line(p, 0, T.BARK, [[x + d * 0.9, y - 1.2], [x + d * 1.7, y - 4.4]], 0.17); shape(p, 1, T.STONE_L, [[x + d * 1.5, y - 4.4], [x + d * 2.6, y - 4.7], [x + d * 2.5, y - 3.2], [x + d * 1.4, y - 3.6]], 0.1); } }]);
  krieger(-4, 1.6, 1, { pose: "sit" }); krieger(0.4, 1.7, -1, { pose: "sit" }); krieger(-1.6, 3, 1, { pose: "sit" });
  krieger(-13, 2.4, 1, { pose: "reach", axe: true }); krieger(-7.4, 2.7, -1, { pose: "reach", axe: true }); krieger(4.6, 3.6, 1, { spear: true }); krieger(-16.4, 1.4, -1, { spear: true });
  scene(items);
}

/** Leere Weinfässer, zu Flößen gebunden, treiben heim nach Dorwinion. */
export function wineRafts(p) {
  const fass = (x, y, r, turn) => { const h = r * 1.9; shape(p, 0, T.BARK_L, chaikin(turn ? [[x - h * 0.6, y - r * 0.8], [x, y - r * 1.05], [x + h * 0.6, y - r * 0.8], [x + h * 0.6, y + r * 0.4], [x - h * 0.6, y + r * 0.4]] : [[x - r * 0.7, y + 0.2], [x - r, y - h * 0.4], [x - r * 0.7, y - h * 0.9], [x + r * 0.7, y - h * 0.9], [x + r, y - h * 0.4], [x + r * 0.7, y + 0.2]], 1), 0.15); if (turn) { for (const u of [-0.34, 0.34]) line(p, 2, T.ROCK_D, [[x + u * h, y - r * 0.95], [x + u * h, y + r * 0.4]], 0.18); p.add(2, T.BARK, [[x - h * 0.6, y], [x + h * 0.6, y], [x + h * 0.6, y + r * 0.4], [x - h * 0.6, y + r * 0.4]]); } else { p.add(2, T.BARK, oval(x, y - h * 0.88, r * 0.66, r * 0.24, 10)); for (const u of [0.25, 0.65]) line(p, 2, T.ROCK_D, [[x - r * 0.9, y - h * u], [x + r * 0.9, y - h * u]], 0.16); } };
  const floss = (x, y, n, mann, segel) => {
    p.group(); p.add(0, T.SHADOW, oval(x + 0.6, y + 0.7, n * 1.15, 1.1, 14), HALB);
    p.card(x, y + 0.7, () => {
    for (let r = 0; r < 2; r++) { p.group(); for (let i = 0; i < n; i++) fass(x + (i - (n - 1) / 2) * 2 + r * 0.5, y - 1 + r * 1.3, 0.92, true); }
    p.group(); for (const v of [-1.9, 0]) line(p, 0, T.BARK_D, [[x - n * 1.02, y + v], [x + n * 1.1, y + v + 0.1]], 0.3);
    p.group(); fass(x - n * 0.5, y - 1.7, 0.8, false); fass(x - n * 0.5 + 1.9, y - 1.6, 0.8, false);
    if (mann) { southron(p, x + n * 0.55, y - 0.9, 0.27, 1, { robe: T.LEAF_D, scarf: T.THATCH_D, pose: "reach" }); p.group(); line(p, 0, T.BARK_L, [[x + n * 0.55 + 0.7, y - 4.4], [x + n * 0.55 + 2.7, y + 1.8]], 0.22, 0.18); }
    if (segel) { p.group(); line(p, 0, T.BARK, [[6.4, -1.4], [6.4, -9]], 0.26, 0.18); shape(p, 1, T.THATCH, [[6.6, -8.8], [10.4, -7.8], [10.2, -5], [6.6, -4.4]], 0.18); p.add(3, T.ROOF_RD, chaikin([[7.6, -7.4], [8.4, -7.6], [9.2, -7.2], [8.9, -6.2], [8.3, -5.6], [7.7, -6.3]], 1)); } // Segel mit Traube
    }, { slim: 0.7 });
    p.group(); p.flat(() => { line(p, 0, T.FOAM, [[x - n * 1.5, y + 0.9], [x - n * 0.6, y + 1.3], [x + n * 0.4, y + 1.15]], 0.2, 0.05); line(p, 0, T.FOAM, [[x + n * 1.1, y + 0.5], [x + n * 1.35, y + 0.9]], 0.2, 0.05); });
  };
  floss(-7, -4.4, 4, true); p.flat(() => line(p, 0, T.THATCH_D, chaikin([[-2.8, -4.8], [-0.4, -2.6], [1.6, -0.6]], 1, false), 0.16));
  floss(5.6, 0.6, 5, true, true); floss(-8.6, 4.2, 3, false); p.flat(() => line(p, 0, T.THATCH_D, chaikin([[-5.4, 3.6], [-2.4, 3.2], [0.4, 1]], 1, false), 0.16));
}

/** Freie Äcker: Wer Knecht war, pflügt für sich. Der alte Wachturm liegt daneben. */
export function freeFields(p) {
  const feld = (x, y, w, h, tone, rows, kraut) => p.flat(() => { p.group(); shape(p, 0, tone, chaikin([[x - w, y + h], [x - w * 0.86, y - h], [x + w * 0.94, y - h * 0.9], [x + w, y + h * 0.9]], 1), 0.16); for (let i = 1; i < rows; i++) { const v = y - h + (i / rows) * h * 2; line(p, 2, kraut ? T.LEAF_M : T.BARK_D, [[x - w * 0.86, v], [x, v + 0.15], [x + w * 0.9, v]], kraut ? 0.4 : 0.22); if (kraut) for (let k = 0; k < 9; k++) p.add(3, k % 3 ? T.LEAF_L : T.LEAF_M, oval(x - w * 0.8 + k * w * 0.2, v - 0.25, 0.34, 0.36, 6)); } });
  soil(p, 0, 0, 18, 5.4, T.EARTH);
  feld(-8.4, -2.6, 7.4, 2.1, T.BARK, 5, true); feld(7.4, 2.6, 9, 2.6, T.BARK, 7, false);
  // Hütte, Dach frisch gedeckt, Tür offen
  p.group(); p.add(0, T.SHADOW, [[4, -2.4], [12.6, -2.4], [15, -3.6], [11, -4]]); shape(p, 1, T.STONE_L, [[4.4, -2.4], [4.4, -5], [10.8, -5], [10.8, -2.4]], 0.18); shape(p, 2, T.THATCH, [[3.4, -4.6], [5.6, -8], [10, -8], [12, -4.6]], 0.2); p.add(4, T.THATCH_D, [[8.6, -4.6], [8.4, -8], [10, -8], [12, -4.6]]); p.add(4, T.BARK_D, rect(6.4, -4.2, 7.8, -2.4)); for (const x of [4.8, 6.2, 7.6]) line(p, 5, T.THATCH_D, [[x, -4.8], [x + 0.6, -7.6]], 0.13); plume(p, 9.6, -8.4, 0.9, T.SMOKE);
  // Zerbrochener Wachturm der Treiber, als Rankgerüst benutzt
  p.flat(() => { p.group(); line(p, 0, T.TOWER_M, [[-16.4, 3.6], [-9, 1.4]], 0.5, 0.4); line(p, 0, T.TOWER_M, [[-16, 5], [-8.6, 2.8]], 0.5, 0.4); for (let i = 0; i < 5; i++) line(p, 1, T.ROCK_D, [[-15.4 + i * 1.6, 3.2 - i * 0.46], [-15 + i * 1.6, 4.8 - i * 0.46]], 0.3); for (let i = 0; i < 7; i++) p.add(2, i % 2 ? T.LEAF_L : T.LEAF_M, oval(-15.4 + i * 1.1, 3.8 - i * 0.3 + between(p, -0.4, 0.4), 0.6, 0.46, 7)); });
  scene([
    [2.2, () => ox(p, 5.4, 2.6, 0.36, 1, { horns: "draft", coat: T.BARK_L, dark: T.BARK })], [2.3, () => { p.group(); line(p, 0, T.BARK_D, [[3.6, 0.8], [0.4, 1.6], [-0.2, 2.6]], 0.26); line(p, 0, T.BARK_D, [[0.4, 1.8], [-1.2, 0.2]], 0.24); shape(p, 1, T.STONE, [[-0.4, 2.2], [0.7, 2.3], [0.2, 3.1]], 0.1); }], [2.4, () => thrall(p, -1.8, 2.8, 0.34, 1, { tone: T.STONE_L })],
    [-0.4, () => thrall(p, -4.6, -0.3, 0.32, -1, { tone: T.LEAF_D })], [-2.2, () => southron(p, 3, -1.6, 0.32, -1, { robe: T.ROOF_BD, scarf: T.WHITE_D })], [-1.4, () => southron(p, 1.8, -1.2, 0.19, 1, { robe: T.ROOF_R, scarf: T.BARK })],
    [5, () => { p.group(); shape(p, 0, T.TOWER_M, chaikin([[-3.4, 5.6], [-3.2, 4.8], [-2.4, 4.7], [-2.2, 5.5]], 1), 0.12); for (let i = 0; i < 4; i++) p.add(2, i % 2 ? T.STONE : T.ROCK_D, oval(-1.8 + i * 0.7, 5.3 + (i % 2) * 0.2, 0.42, 0.26, 8)); }], // Fußeisen, weggeworfen
  ]);
}

// ---------------------------------------------------------------------------------------------- Kleine Funde
/** Zwei Orks streiten über die Fährte: der Schnüffler am Boden, der Krieger mit dem Speer. */
export function trackers(p) {
  soil(p, 0, 0.8, 7, 2, T.EARTH); prints(p, [[-8, 2.6], [-4, 1.8], [-1, 2.2]], 0.8, 0.26, T.INK);
  p.group(); for (const [x, y, r] of [[5.6, 0.2, 1.3], [6.8, 0.8, 0.9]]) { shape(p, y > 0.5 ? 2 : 0, T.ROCK_D, [[x - r, y + 0.4], [x - r * 0.7, y - r], [x + r * 0.3, y - r * 1.3], [x + r, y - r * 0.4], [x + r, y + 0.4]], 0.16); p.add(y > 0.5 ? 4 : 2, T.STONE, [[x - r * 0.8, y], [x - r * 0.6, y - r * 0.9], [x, y - r * 1.1], [x - r * 0.2, y]]); }
  // Schnüffler: klein, hockend, die Hand am Boden, Bogen auf dem Rücken
  p.group(); p.add(0, T.SHADOW, oval(-1.8, 1.8, 2.6, 0.36, 10));
  shape(p, 0, T.BARK_D, tube([[-2.7, -0.2, 0.9], [-1.5, 0.1, 0.8], [-2.1, 1.3, 0.5], [-1.4, 1.7, 0.5]]), 0.11);
  shape(p, 1, T.BARK, tube([[-3, -0.2, 1.1], [-1.9, -0.7, 0.9], [-2.7, 1.2, 0.55], [-1.9, 1.7, 0.6]]), 0.12);
  shape(p, 3, T.EARTH, chaikin([[-3.6, 0.2], [-3.8, -1.2], [-3, -2.7], [-1.9, -3.1], [-1.4, -2.4], [-2, -1.2], [-2.3, 0.2]], 1), 0.15); p.add(5, T.BARK, [[-3.5, 0.1], [-3.7, -1.2], [-3.2, -2.1], [-2.8, -0.8], [-2.9, 0.1]]);
  shape(p, 5, T.BARK, chaikin([[-1.9, -3.2], [-1.6, -4], [-0.7, -4], [0, -3.3], [0.35, -2.9], [0, -2.5], [-0.9, -2.3], [-1.7, -2.5]], 1), 0.13); shape(p, 7, T.BARK, [[-1.4, -3.4], [-2.8, -4.3], [-1.3, -2.8]], 0.1); p.add(7, T.INK, oval(0.12, -2.85, 0.16, 0.13, 6)); p.add(7, T.WINDOW, [[-0.7, -3.4], [-0.25, -3.25], [-0.65, -3.15]]); // Kopf mit breiter Nase, Ohr
  shape(p, 7, T.BARK, tube([[-1.9, -2.4, 0.7], [-0.6, -1, 0.5], [0, 1.2, 0.36], [0.5, 1.7, 0.42]], 1), 0.12);
  p.group(); line(p, 0, T.BARK_L, chaikin([[-4.6, 0], [-4.7, -2], [-3.6, -3.8], [-2.4, -4.6]], 2, false), 0.22, 0.14); line(p, 0, T.STONE_L, [[-4.6, 0], [-2.4, -4.6]], 0.07);
  orc(p, 3, 1.6, 0.52, -1, { spear: true, coat: T.STONE, edge: T.STONE_L });
  p.group(); shape(p, 0, T.STONE_L, [[-0.4, 2.8], [0.8, 2.4], [1.8, 2.7], [1, 3.4]], 0.12); p.add(2, T.STONE, [[0.6, 3.1], [1, 2.5], [1.7, 2.7], [1, 3.3]]); // Fetzen im Staub
}

/** Wasserloch, in dem ein Stern steht, obwohl der Himmel zu ist. */
export function starPool(p) {
  soil(p, 0, 0.4, 5.4, 1.9, T.MORD_M);
  p.flat(() => {
  p.group(); shape(p, 0, T.TOWER_D, chaikin([[-3.8, 0.5], [-2.4, -0.9], [0.8, -1.2], [3.4, -0.4], [3.8, 0.7], [1.6, 1.7], [-1.8, 1.7]], 2), 0.24); p.add(2, T.ROOF_BD, chaikin([[-3.1, 0.5], [-1.9, -0.5], [0.8, -0.8], [2.9, -0.1], [3, 0.7], [1.2, 1.3], [-1.6, 1.3]], 2));
  p.add(3, T.WATER_L, oval(0.3, 0.3, 1.7, 0.8, 14), SCHEIN); p.add(4, T.SNOW, [[0.3, -0.6], [0.4, 0.2], [1.1, 0.3], [0.4, 0.4], [0.3, 1.1], [0.2, 0.4], [-0.5, 0.3], [0.2, 0.2]]);
  for (const c of [[[-2.4, 0.7], [-1.4, 0.95]], [[1.7, 0.75], [2.5, 0.6]]]) line(p, 4, T.WATER, c, 0.12);
  });
  p.group(); for (const [x, y, h, d] of [[-3.8, 0.4, 3.4, 1], [-3.3, 0.9, 2.4, -1], [3.9, 0.6, 2.8, -1]]) { line(p, 0, T.BARK_D, chaikin([[x, y], [x + d * 0.4, y - h * 0.6], [x + d * 1.3, y - h]], 1, false), 0.26, 0.07); line(p, 0, T.BARK_D, [[x + d * 0.3, y - h * 0.5], [x - d * 0.7, y - h * 0.8]], 0.16, 0.05); } // Dornen
  p.group(); for (const [x, y, r] of [[-2, 1.9, 0.8], [0.2, 2.2, 0.6], [2.6, 1.7, 0.9]]) { shape(p, 0, T.ROCK_D, chaikin([[x - r, y + 0.2], [x - r * 0.6, y - r * 0.7], [x + r * 0.4, y - r * 0.8], [x + r, y + 0.2]], 1), 0.14); p.add(2, T.STONE, [[x - r * 0.7, y], [x - r * 0.4, y - r * 0.6], [x + r * 0.2, y - r * 0.7], [x - r * 0.1, y - 0.1]]); }
  prints(p, [[-5, 3], [-2.6, 2.6], [-0.8, 2.5]], 0.6, 0.22, T.INK);
}

/** Bleiche Blumen des Morgultals, quer hindurch die Schneise des Heeres. */
export function morgulFlowers(p) {
  soil(p, 0, 0.6, 7.4, 2.8, T.PINE_D);
  p.group(); p.add(0, T.GHOST_D, oval(0, 0, 7, 2.6, 16), SCHEIN); shape(p, 1, T.TOWER_M, chaikin([[-7, 2.4], [-2.4, 0.6], [2, -0.2], [6.6, -1.8], [7.2, -0.8], [2.8, 1.2], [-1.6, 2.2], [-6, 3.6]], 2), 0); 
  // Kelche auf dünnen Stielen, in Büscheln, ohne Kontur: Man soll einen Schimmer sehen, keine einzelne Blüte
  const kelch = (x, y, r, lie) => { const hx = x + (lie ? 1.1 : 0.25) * r, hy = y - (lie ? 0.35 : 2.2) * r, q = (pts) => pts.map(([a, b]) => (lie ? [hx - b * r, hy + a * r * 0.7] : [hx + a * r, hy + b * r])); p.group(); line(p, 0, T.PINE_M, chaikin([[x, y], [x - 0.15 * r, y - (lie ? 0.3 : 1.2) * r], [hx, hy]], 1, false), 0.13 * r + 0.03, 0.07); if (!lie) p.add(0, T.PINE_M, [[x, y], [x + 0.75 * r, y - 1.3 * r], [x + 0.2 * r, y - 0.4 * r]]); p.add(1, lie ? T.STONE : T.WHITE_D, q([[-0.12, 0.1], [-0.5, -0.5], [-0.75, -1.1], [-0.3, -0.85], [0, -1.25], [0.3, -0.85], [0.75, -1.1], [0.5, -0.5], [0.12, 0.1]])); p.add(2, lie ? T.ROCK_D : T.GHOST_D, q([[0, 0], [-0.22, -0.5], [0, -0.95], [0.22, -0.5]])); };
  const beds = []; for (let i = 0; i < 20; i++) { const x = -6.4 + i * 0.66 + between(p, -0.3, 0.3), m = 0.75 - x * 0.24, up = i % 2; beds.push([x, m + (up ? -between(p, 1.3, 2.7) : between(p, 1.2, 2.5)), between(p, 0.95, 1.25)]); }
  for (let i = 0; i < 9; i++) { const x = -5.4 + i * 1.4, y = 2.2 - i * 0.42 + (i % 2) * 0.5; p.group(); p.add(0, T.INK, chaikin([[x, y], [x + 0.35, y - 0.26], [x + 0.8, y - 0.22], [x + 0.85, y + 0.04], [x + 0.35, y + 0.14]], 1), HALB); } // Eisenschuhe
  for (let i = 0; i < 7; i++) kelch(-5 + i * 1.7, 1.9 - i * 0.4 + between(p, -0.3, 0.3), 1, true);
  scene(beds.map(([x, y, r]) => [y, () => kelch(x, y, r, false)]));
}

/** Alte Beute: Bündel im Netz, Rüstzeug aus drei Zeitaltern. */
export function spiderLarder(p) {
  soil(p, 0, 0.6, 6.6, 2, T.TOWER_D);
  p.group(); shape(p, 0, T.MORD_M, [[-6.4, 0.8], [-6, -4], [-4, -7.2], [-0.6, -8.6], [3.2, -7.6], [5.6, -4.6], [6.4, 0.8]], 0.3); p.add(2, T.INK, chaikin([[-4.6, 0.8], [-4.4, -3.6], [-2.4, -6.2], [0.6, -6.8], [3.4, -5], [4.4, -2], [4.6, 0.8]], 1)); p.add(2, T.ROCK_D, [[-5.8, -0.6], [-5.6, -3.9], [-3.9, -6.8], [-1, -8.1], [-3.4, -5.6], [-4.8, -3.4]]);
  p.group(); const c = [0, -3.2], ends = [[-4.4, -3.6], [-2.6, -6], [0.6, -6.8], [3.3, -5.1], [4.4, -2], [-4.5, -0.4]]; for (const e of ends) line(p, 0, T.STONE_L, [c, e], 0.12, 0.1); for (const f of [0.35, 0.62, 0.86]) for (let i = 0; i < 5; i++) { const o = i === 5 ? 0 : i, a = ends[o], b = ends[(o + 1) % 5]; if (i < 4) line(p, 0, T.STONE_L, [[lerp(c[0], a[0], f), lerp(c[1], a[1], f)], [lerp(c[0], (a[0] + b[0]) / 2, f * 0.9), lerp(c[1], (a[1] + b[1]) / 2, f * 0.9)], [lerp(c[0], b[0], f), lerp(c[1], b[1], f)]], 0.09); }
  const bundle = (x, y, h, lean) => { p.group(); line(p, 0, T.STONE_L, [[x + lean, y - h], [x + lean * 1.4, y - h - 1.8]], 0.12); shape(p, 0, T.STONE_L, tube([[x, y, 0.9], [x + lean * 0.4, y - h * 0.4, 1.7], [x + lean * 0.8, y - h * 0.8, 1.2], [x + lean, y - h, 0.6]], 2), 0.17); p.add(2, T.STONE, tube([[x + 0.45, y, 0.4], [x + lean * 0.4 + 0.5, y - h * 0.4, 0.6], [x + lean * 0.8 + 0.3, y - h * 0.8, 0.4]], 1)); for (let i = 1; i < 6; i++) line(p, 3, T.ROCK_D, [[x - 0.75, y - i * h * 0.15], [x + 0.8, y - i * h * 0.15 - 0.4]], 0.1, 0.06); };
  bundle(-2.6, 0.2, 3.6, -0.3); bundle(2.7, 0.3, 3, 0.4);
  p.group(); shape(p, 0, T.STONE_L, chaikin([[-1.5, 1.6], [-1.6, 0.4], [-0.9, -0.6], [0, -1.3], [0.7, -0.4], [0.9, 0.6], [0.6, 1.6]], 1), 0.16); p.add(2, T.STONE, [[0, 1.5], [0.1, -1], [0.7, -0.4], [0.9, 0.6], [0.6, 1.6]]); shape(p, 3, T.GOLD, [[-1.4, 0.6], [-2.4, -1.4], [-0.9, -0.1]], 0.1); p.add(3, T.GOLD, [[-1.5, 0.6], [0.8, 0.5], [0.8, 0.8], [-1.5, 0.9]]); // geflügelter Helm
  p.group(); shape(p, 0, T.TOWER_M, oval(4.4, 1.2, 1.3, 1.1, 12), 0.18); p.add(2, T.ROOF_R, oval(4.4, 1.2, 0.5, 0.42, 8)); line(p, 3, T.STONE_L, [[1.4, 2.2], [3.4, 1.6]], 0.26, 0.05); line(p, 4, T.GOLD_D, [[1.9, 1.7], [2.2, 2.4]], 0.2);
  p.group(); line(p, 0, T.WHITE_D, chaikin([[-5.4, 1.6], [-4, 1.1], [-2.4, 1.5]], 1, false), 0.3, 0.2); for (let i = 0; i < 5; i++) line(p, 1, T.WHITE_D, chaikin([[-5 + i * 0.55, 1.3], [-5.3 + i * 0.55, 0.4], [-4.7 + i * 0.55, -0.1]], 1, false), 0.17, 0.06); line(p, 0, T.WHITE_D, [[-3.4, 2.3], [-1.8, 2.1]], 0.24); // Gerippe
}

/** Helm aus dem Letzten Bündnis, halb im Moor, ein Vogelnest darin. */
export function oldHelm(p) {
  soil(p, 0, 0.7, 6, 2, T.EARTH); tufts(p, 0, 0.4, 6, 1.4, T.THATCH_D);
  p.group(); shape(p, 0, T.BARK_L, tube([[4.6, 1, 0.3], [3.4, -6.4, 0.26]], 0), 0.1); shape(p, 1, T.STONE, [[3, -6.2], [3.1, -8.6], [3.8, -6.4]], 0.12); // Speer der Elben, blattförmig
  const at = (pts) => pts.map(([a, b]) => [a * 0.97 - b * 0.2 - 0.4, b * 0.97 + a * 0.2 + 0.2]); // zur Seite gesunken
  p.group(); shape(p, 0, T.STONE, at(chaikin([[-2.3, 1.8], [-2.7, -0.4], [-2.6, -2.6], [-1.7, -4.4], [-0.2, -5.4], [1.4, -4.8], [2.5, -3], [2.7, -1], [2.2, 0.6], [1.7, 2], [0.9, 1.7], [-0.9, 1.9]], 1)), 0.24);
  p.add(2, T.ROCK_D, at(chaikin([[-2.2, 1.6], [-2.6, -0.4], [-2.5, -2.6], [-1.6, -4.3], [-1, -4.7], [-1.4, -2.4], [-1.3, 1.8]], 1))); p.add(2, T.STONE_L, at(chaikin([[0.8, -4.6], [1.7, -3.9], [2.3, -2.6], [1.6, -2.4], [1.1, -3.4]], 1)));
  shape(p, 3, T.STONE_L, at([[-0.5, -5.2], [0.1, -7.4], [0.7, -5.2]]), 0.12); shape(p, 3, T.GOLD_D, at([[-2.7, -2.3], [2.6, -2.5], [2.65, -1.9], [-2.7, -1.7]]), 0.1);
  p.add(4, T.INK, at([[-0.7, -1.3], [0.5, -1.1], [0.55, -0.5], [-0.4, -0.5]])); p.add(4, T.INK, at([[1.1, -1.1], [2.5, -1.4], [2.2, -0.6], [1.15, -0.5]])); p.add(4, T.INK, at([[0.66, 0.2], [1, 0.2], [1.1, 1.8], [0.55, 1.8]])); shape(p, 5, T.GOLD_D, at([[0.6, -2], [1.05, -2], [1.08, 0.3], [0.6, 0.3]]), 0.08); // Augenschlitze, Nasensteg
  for (const x of [-1.8, -0.4, 1.9]) p.add(5, T.WHITE_D, at([[x, -2.5], [x + 0.26, -2.1], [x, -1.7], [x - 0.26, -2.1]])); for (const [x, y] of [[-1.9, 0.8], [0.4, -3.6]]) p.add(5, T.EARTH, at(oval(x, y, 0.5, 0.36, 7)), HALB); line(p, 5, T.INK, at([[1.5, -4.4], [1.2, -3.2], [1.5, -2.7]]), 0.16, 0.05);
  p.group(); for (let i = 0; i < 6; i++) line(p, 0, i % 2 ? T.THATCH : T.THATCH_D, at([[-0.4 + i * 0.12, -0.7], [-0.9 + i * 0.3, -0.2 + (i % 2) * 0.4]]), 0.12, 0.04); // Halme aus dem Augenschlitz
  p.group(); shape(p, 0, T.BARK, chaikin([[-1.5, -4.35], [-1.1, -5.25], [-0.2, -5.35], [0.3, -4.75], [-0.2, -4.25], [-0.9, -4.15]], 1), 0.1); shape(p, 1, T.BARK, [[-1.3, -4.45], [-2.5, -5.05], [-1.1, -4.85]], 0.08); p.add(2, T.THATCH, [[-0.5, -4.35], [-0.1, -4.85], [0.2, -4.65], [-0.2, -4.25]]); line(p, 2, T.BARK_D, [[0.2, -4.85], [0.7, -4.95]], 0.12, 0.04); p.add(3, T.INK, oval(-0.1, -4.95, 0.1, 0.1, 5)); // Zaunkönig
  p.group(); p.add(0, T.MOSS, chaikin([[-3.8, 1.8], [-3.4, 0.7], [-2.4, 0.9], [-1.4, 1.6], [-2.4, 2]], 1)); p.add(0, T.MOSS, chaikin([[1.6, 1.9], [2, 0.9], [3, 1.1], [3.4, 1.8]], 1));
}

/** Zwei Stäbe am kalten Feuer, ein blaues Tuch, Spuren in zwei Richtungen. */
export function blueStaves(p) {
  soil(p, 0, 0.8, 6.8, 2.2, T.EARTH);
  prints(p, [[-1.6, 1.8], [-4.4, 2.6], [-8, 2]], 0.9, 0.3, T.BARK_D); prints(p, [[1.8, 1.6], [4.6, 2.4], [8, 3.4]], 0.9, 0.3, T.BARK_D);
  p.group(); shape(p, 0, T.STONE, chaikin([[-5.6, 0.4], [-5, -3.4], [-3.4, -5], [-1.6, -4.4], [0.4, -5.4], [2.6, -4.6], [4.4, -2.4], [5, 0.3]], 1), 0.26); p.add(2, T.ASH, [[1.4, 0.3], [1.6, -5], [2.6, -4.6], [4.4, -2.4], [5, 0.3]]); p.add(2, T.STONE_L, chaikin([[-5, -0.6], [-4.6, -3.2], [-3.3, -4.6], [-2.2, -4.2], [-3.6, -2.6]], 1));
  p.group(); for (const [x0, y0, x1, y1, k] of [[-2.6, 0.8, -1.8, -8.2, 0], [1.6, 0.9, 0.2, -7.6, 1]]) { shape(p, 0, k ? T.BARK_L : T.BARK, tube([[x0, y0, 0.42], [(x0 + x1) / 2 + 0.15, (y0 + y1) / 2, 0.38], [x1, y1, 0.46]], 1), 0.13); if (k) shape(p, 2, T.BARK_L, tube([[x1, y1, 0.4], [x1 - 0.7, y1 - 0.8, 0.34], [x1 - 0.1, y1 - 1.6, 0.3], [x1 + 0.7, y1 - 0.9, 0.2]], 2), 0.12); else shape(p, 2, T.BARK, chaikin([[x1 - 0.4, y1 + 0.3], [x1 - 0.7, y1 - 0.5], [x1 - 0.2, y1 - 1.2], [x1 + 0.5, y1 - 0.9], [x1 + 0.5, y1 - 0.1]], 1), 0.13); } // Stäbe
  p.group(); shape(p, 0, T.ROOF_B, chaikin([[2, -4.6], [3.4, -4.2], [4.6, -2], [5, 0.6], [4, 0.2], [3.4, 1], [2.6, 0], [2.2, -2]], 1), 0.18); p.add(2, T.ROOF_BD, chaikin([[3.4, -3.6], [4.4, -2], [4.8, 0.3], [4, 0], [3.6, -1.6]], 1)); line(p, 3, T.WHITE_D, [[2.3, -2], [2.7, -0.2], [3.4, 0.7]], 0.14); // Mantel
  p.group(); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; shape(p, Math.sin(a) > 0 ? 2 : 0, i % 2 ? T.STONE : T.STONE_L, oval(-0.4 + Math.cos(a) * 1.5, 1.5 + Math.sin(a) * 0.62, 0.42, 0.34, 7), 0.1); } p.add(1, T.TOWER_D, oval(-0.4, 1.5, 1.15, 0.42, 10)); line(p, 1, T.ASH, [[-1.2, 1.4], [0.3, 1.6]], 0.26); line(p, 1, T.BARK_D, [[-0.6, 1.7], [0.2, 1.2]], 0.24);
  p.group(); shape(p, 0, T.BARK_L, chaikin([[-4.6, 1.9], [-4.7, 1.2], [-3.4, 1.2], [-3.5, 1.9], [-4, 2.1]], 1), 0.12); p.add(2, T.BARK_D, oval(-4.05, 1.25, 0.56, 0.18, 8)); // Schale
}
