/** Streu-Elemente des Weißen Gebirges: was auf den Hängen liegt, wächst und kreist. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, shape } from "../../hires_kit.js";
import { fir, ibex, shade } from "./motive_figuren.js";

const DUST = fx({ soft: true, a: 0.5 });
const stone = (p, l, x, y, r, tone = T.ROCK_L) => { shape(p, l, tone, [[x - r, y], [x - r * 0.7, y - r * 0.75], [x, y - r], [x + r * 0.7, y - r * 0.7], [x + r, y - r * 0.1], [x + r * 0.6, y + r * 0.2], [x - r * 0.6, y + r * 0.2]], 0.12); p.add(l + 2, T.ROCK_D, [[x + r * 0.1, y - r * 0.4], [x + r * 0.7, y - r * 0.7], [x + r, y - r * 0.1], [x + r * 0.6, y + r * 0.2], [x + r * 0.2, y + r * 0.2]]); };

/** Felsnadel mit Nebenzacke, Fuß in Schutt. */
function needle(p, v) {
  p.group(); const h = 8 + p.rng() * 4, s = v % 2 ? 1 : -1, w = 1.7; shade(p, 0, 0, 3);
  shape(p, 1, T.STONE, [[-w, 0.3], [-w * 0.8, -h * 0.4], [-w * 0.45, -h * 0.7], [s * 0.3, -h], [w * 0.4, -h * 0.72], [w * 0.75, -h * 0.35], [w * 1.2, 0.3]], 0.24);
  p.add(3, T.ROCK_D, [[s * 0.3, -h], [w * 0.4, -h * 0.72], [w * 0.75, -h * 0.35], [w * 1.2, 0.3], [0.2, 0.3], [0.4, -h * 0.5]]);
  shape(p, 4, T.ROCK_M, [[s * 1.4, 0.4], [s * 2, -h * 0.34], [s * 2.5, -h * 0.46], [s * 3, -h * 0.2], [s * 3.5, 0.4]], 0.18);
  for (let i = 0; i < 5; i++) stone(p, 6, -4 + i * 2 + p.rng(), 0.7 + p.rng() * 0.6, 0.35 + p.rng() * 0.4);
}
/** Schuttfächer unter einer Rinne: oben schmal, unten breit, die groben Blöcke unten. */
function fan(p) {
  p.group(); p.add(0, T.ROCK_M, chaikin([[-0.5, -7], [0.7, -7.2], [2, -3], [5, 0], [1, 1.2], [-4.6, 0.4], [-1.8, -3]], 1), DUST);
  for (let i = 0; i < 16; i++) { const f = Math.sqrt(p.rng()), w = 0.6 + f * 4; stone(p, 1, (p.rng() - 0.5) * 2 * w, -6.8 + f * 7.4, 0.14 + f * 0.42, i % 3 ? T.ROCK_L : T.STONE_L); }
}
/** Latschen: niedrige, dunkle Polster der Bergkiefer. */
function dwarfPine(p) {
  p.group(); shade(p, 0, 0.2, 3.6, 0.7);
  for (let i = 0; i < 5; i++) {
    const x = (p.rng() + p.rng() - 1) * 3.4, y = -1.1 + i * 0.5, r = 0.75 + p.rng() * 0.75; // von hinten nach vorn, in ungleichen Polstern
    p.add(1 + i * 3, T.PINE_D, blob(x + 0.15, y - r * 0.5, r * 1.25, r * 0.72, 9, p.rng, 0.2)); p.add(2 + i * 3, T.PINE_M, blob(x - 0.2, y - r * 0.78, r * 0.9, r * 0.45, 9, p.rng, 0.24));
    for (let k = 0; k < 3; k++) line(p, 3 + i * 3, T.PINE_L, [[x - 0.5 + k * 0.5, y - r * 0.6], [x - 0.6 + k * 0.6, y - r * 1.35]], 0.14, 0.04);
  }
}
/** Wetterfichte oder toter Stamm an der Baumgrenze. */
const oldPine = (p, v) => (v % 3 ? fir(p, 0, 0, 6.6 + p.rng() * 2) : fir(p, 0, 0, 6, { dead: true }));
/** Zwei Steinböcke im Hang. */
function goats(p, v) { const d = v % 2 ? 1 : -1; ibex(p, -1.6, 0, 2.6, { dir: d, buck: v % 3 === 0, tone: T.ROCK_D }); ibex(p, 2, 1, 2.1, { dir: -d, tone: T.ROCK_D }); }
/** Alpenpflanzen in einer Felsritze. */
function flowers(p, v) {
  p.group(); stone(p, 0, -0.9, 0.2, 0.7); const c = [T.WHITE, T.GOLD, T.ROOF_B][v % 3];
  for (let i = 0; i < 7; i++) { const x = -0.8 + i * 0.42, h = 0.6 + p.rng() * 0.7; line(p, 3, T.LEAF_D, [[x, 0.3], [x + 0.1, 0.3 - h]], 0.1, 0.05); p.add(4, c, blob(x + 0.1, 0.25 - h, 0.24, 0.2, 7, p.rng, 0.22)); p.add(5, T.THATCH, blob(x + 0.1, 0.25 - h, 0.08, 0.07, 5, p.rng, 0)); }
}

const HIGH = [[3560, 1735, 60, 40], [3470, 1790, 34, 44], [3330, 1772, 90, 24], [3700, 1770, 40, 34], [3790, 1800, 60, 30], [3900, 1826, 60, 28], [4000, 1862, 60, 30]];
const LOW = [[3700, 1866, 46, 40], [3820, 1866, 40, 34], [3900, 1890, 56, 44], [4000, 1902, 56, 36], [3560, 1800, 70, 30], [3560, 1688, 50, 24]];
const DRUADAN = [[4036, 1820, 30, 13], [4058, 1838, 20, 9], [3676, 1748, 9, 5], [3847, 1784, 16, 9]];
const S = (id, stage, scale, up, half, every, shapes, draw, more = {}) => ({ id: `gebirge-weisse_berge-${id}`, stage, scale, up, half, every, shapes, draw, apart: true, ...more });

export const SCATTER = [
  S("felsnadel", 2, 0.42, 13, 5, 44, [...HIGH, [3120, 1940, 50, 90]], needle),
  S("schuttfaecher", 3, 0.55, 8, 6, 20, [...HIGH, ...LOW, [3120, 1960, 50, 120]], fan, { flat: true }),
  S("latschen", 3, 0.5, 3, 5.6, 15, [...LOW, [3940, 1796, 110, 24]], dwarfPine, { wood: true }),
  S("wetterfichte", 3, 0.62, 9, 3, 16, LOW, oldPine, { wood: true }),
  S("druadanfichten", 3, 0.6, 12, 3, 13, DRUADAN, (p) => fir(p, 0, 0, 7.5 + p.rng() * 3.5), { wood: true }),
  S("bergziegen", 4, 0.46, 6, 5, 34, [...HIGH, [3110, 1950, 40, 90]], goats),
  S("bergblumen", 5, 0.5, 2, 2.6, 7, [[3690, 1740, 20, 16], [3906, 1862, 18, 14], [4060, 1890, 18, 14], [3560, 1690, 18, 12], [3366, 1797, 14, 10]], flowers),
];
