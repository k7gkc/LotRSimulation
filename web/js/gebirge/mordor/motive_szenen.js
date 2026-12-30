/** Die Szenen der Entdeckungen in den Gebirgen Mordors. Texte und Lage stehen in motive.js. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { MAT, archRing, line, oval, rect, rubble, ruinWall, shape, smoke, tufts, waterfall } from "../../hires_kit.js";
import { block, cedar, ember, haze, orc, ox, rockOf, shine, span, talus, wallRock, web, VEIL } from "./motive_stift.js";

const washes = {};
/** Auftrag, der nach unten ausläuft. */
const wash = (y, len) => (washes[`${y} ${len}`] ??= fx({ foot: { y, len } }));
const CLEFT = fx({ soft: true, a: 0.8 });
const ROCK = [T.STONE, T.ASH, T.STONE_L], DARK = [T.ASH, T.MORD_M, T.STONE], SANDY = [T.STONE, T.ROCK_D, T.SAND_D];

/** Oberer Ausgang von Kankras Lauer: ein Spalt, Fäden davor, Knochen im Schutt. */
export function lair(p) {
  wallRock(p, [[-8, -1.5], [-6.4, -6], [-4, -9.6], [-1.6, -11.4], [0.6, -9], [2.6, -12.4], [4.8, -7.4], [7.6, -2]], 2.4, 1.2, ROCK);
  p.group();
  p.add(0, T.INK, chaikin([[-2.2, 0.6], [-2.5, -3], [-1.6, -5.6], [-0.2, -7.6], [0.7, -5.2], [1.5, -2.6], [1.4, 0.7]], 1));
  p.add(1, T.TOWER_D, chaikin([[-2.6, 0.8], [-2.9, -3], [-1.9, -5.8], [-1.6, -4.6], [-2.1, -2.4], [-1.8, 0.8]], 1));
  web(p, -0.4, -3, 2.1, 3.4);
  for (const [a, b, c, d] of [[-3.4, -7.4, 0.2, -5.8], [2.6, -6.2, 0.6, -4], [-4.6, -2.4, -1.8, -1.4]]) line(p, 2, T.STONE_L, [[a, b], [(a + c) / 2, (b + d) / 2 + 0.5], [c, d]], 0.08, 0.05, VEIL);
  p.group(); talus(p, 0.4, 2.6, 11, 1.8, 10, ROCK);
  p.group(); for (const [x, y, a] of [[-3.4, 2, 0.2], [2.9, 2.3, -0.4], [0.8, 2.9, 0.1]]) { line(p, 0, T.SAND, [[x - 0.7, y - a], [x + 0.7, y + a]], 0.22, 0.16); p.add(1, T.SAND, oval(x + 0.8, y + a, 0.26, 0.2, 7)); }
}

/** Die Stiegen über dem Morgultal: Stufen im Fels, erst gerade, dann in Kehren, oben schwindelnd schmal. */
export function stairs(p) {
  wallRock(p, [[-7, -3], [-5.4, -9], [-3, -13.6], [-0.8, -17.4], [1.8, -15], [3.8, -18.6], [6, -10], [7.6, -3]], 3, 2.2, ROCK);
  p.group();
  const legs = [[[-4.6, 2], [-3.4, -4.2]], [[-3.4, -4.2], [1.6, -6.2]], [[1.6, -6.2], [-1.7, -8.8]], [[-1.7, -8.8], [2, -11]], [[2, -11], [0.4, -13]], [[0.4, -13], [2.6, -14.8]]];
  legs.forEach(([a, b], i) => {
    const w = lerp(1.1, 0.35, i / 5), n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / lerp(0.62, 0.4, i / 5));
    line(p, 0, T.INK, [[a[0], a[1] + w * 0.4], [b[0], b[1] + w * 0.4]], w * 1.7); line(p, 1, T.TOWER_M, [a, b], w * 1.2);
    for (let k = 0; k <= n; k++) { const x = lerp(a[0], b[0], k / n), y = lerp(a[1], b[1], k / n); if (p.rng() > 0.1) p.add(2, T.STONE, rect(x - w * 0.55, y - 0.1, x + w * 0.5, y + 0.09)); }
  });
  p.group(); talus(p, 1.4, 3, 11, 1.4, 7, ROCK);
}

/** Rüstkammern unter den Wänden Udûns: Tore im Fels, Schienen aus Bohlen, Speerbündel. */
export function armoury(p) {
  haze(p, 0, 2, 13, 3, T.MORD_M);
  wallRock(p, [[-12, -1.4], [-10, -5.6], [-6, -8], [-2, -7], [2, -9], [6.4, -7.4], [10, -5], [12.4, -1]], 2.4, 3.4, ROCK);
  p.group();
  [[-7, 2.4, 4], [-0.8, 3, 5.2], [5.8, 2.4, 3.9]].forEach(([x, w, h], i) => {
    shape(p, 0, T.TOWER_D, archRing(x, 1, w + 0.9, h + 0.7, true), 0.16); p.add(2, T.INK, archRing(x, 1, w, h, true));
    if (i === 1) { shine(p, 3, x, -0.2, 1.5, 1.8); p.add(4, T.LAVA, oval(x + 0.3, 0.2, 0.34, 0.26, 8)); }
    else for (let k = 0; k < 5; k++) line(p, 4, T.TOWER_M, [[x - w * 0.4 + k * w * 0.2, 1], [x - w * 0.4 + k * w * 0.2, 1 - h * (k === 2 ? 0.92 : 0.74)]], 0.13);
  });
  for (let k = 0; k < 8; k++) line(p, 5, T.BARK_D, [[-2 + k * 0.1, 1.4 + k * 0.32], [0.6 + k * 0.1, 1.3 + k * 0.32]], 0.2); // Bohlenweg
  p.group(); for (let i = 0; i < 9; i++) line(p, 0, i % 3 ? T.BARK : T.BARK_D, [[8.3 + i * 0.16, 2.2], [9.4 + i * 0.05, -2.9 - p.rng() * 0.6]], 0.13, 0.09);
  line(p, 1, T.TOWER_D, [[8.6, 0], [10, -0.1]], 0.26);
  orc(p, 3.2, 3.2, 4.2, -1, { load: true }); orc(p, -4, 2.7, 4.3, 1, { spear: true, coat: T.TOWER_D });
  p.group(); talus(p, 0, 3.4, 22, 1, 9, ROCK);
}

/** Alte Straße im Graben zwischen Schattengebirge und Morgai. */
export function trenchRoad(p) {
  // Die Straße liegt am Grund und dreht sich mit der Karte, nur der Karren und die Blöcke stehen
  p.flat(() => {
    p.group();
    const road = [[-2.4, -10], [0.4, -5], [-0.6, 0], [1.5, 5], [0.6, 10.6]], at = (t) => { const s = t * 4, i = Math.min(3, Math.floor(s)); return [lerp(road[i][0], road[i + 1][0], s - i), lerp(road[i][1], road[i + 1][1], s - i)]; };
    line(p, 0, T.MORD_M, chaikin(road, 2, false), 2.2, 2.8);
    for (let i = 0; i < 70; i++) { if (p.rng() < 0.22) continue; const [x, y] = at((i + p.rng()) / 70.5), d = span(p, -0.95, 0.95), r = span(p, 0.32, 0.55); p.add(1, i % 3 ? T.STONE : T.ASH, [[x + d - r, y - 0.16], [x + d + r * 0.7, y - 0.24], [x + d + r, y + 0.16], [x + d - r * 0.8, y + 0.24]]); }
    for (const s of [-0.5, 0.45]) line(p, 2, T.SHADOW, chaikin(road.map(([x, y]) => [x + s, y]), 2, false), 0.24, 0.3); // Wagenspuren
  });
  // Gestürzter Karren mit gebrochenem Rad
  p.group(); p.add(0, T.SHADOW, oval(3.8, -1.2, 3, 0.5, 12));
  shape(p, 1, T.BARK, [[1.4, -1.6], [5.4, -3.4], [6, -2.2], [2.2, -0.8]], 0.14); for (const t of [0.3, 0.6]) line(p, 3, T.BARK_D, [[lerp(1.4, 5.4, t), lerp(-1.6, -3.4, t)], [lerp(2.2, 6, t), lerp(-0.8, -2.2, t)]], 0.1);
  line(p, 3, T.BARK_D, [[1.8, -1.2], [-0.8, 0]], 0.24, 0.14);
  const wheel = oval(5.7, -1.7, 1, 1.15, 16), hub = oval(5.7, -1.7, 0.72, 0.86, 16); p.add(4, T.INK, wheel); p.add(5, T.MORD_M, hub); for (let i = 0; i < 5; i++) line(p, 6, T.BARK_D, [[5.7, -1.7], hub[i * 3]], 0.14);
  p.group(); block(p, -4.4, -4.2, 1.2); block(p, -3.6, 4.4, 0.8); block(p, 4.6, 7, 1); talus(p, 4.4, 3.6, 3, 1.4, 5);
}

/** Wachburg Gondors am Außenhang: verlassen seit der Großen Pest. */
export function watchRuin(p) {
  wallRock(p, [[-9, 0.4], [-6.6, -2.6], [-1, -3.8], [4.4, -3.2], [9, 0.6]], 3.2, 3.6, [T.ROCK_D, T.MORD_M, T.STONE]);
  ruinWall(p, -7.4, -1.6, -1.8, 3, MAT.grey); 
  p.group();
  const t = [[-1.8, -2.4], [-1.6, -9.6], [-0.9, -11], [-0.2, -9.9], [0.5, -11.9], [1.3, -8.4], [2.3, -7.2], [2.5, -2.3]];
  shape(p, 0, T.STONE, t, 0.18); p.add(2, T.ROCK_D, [[1, -2.3], [0.9, -9.8], [1.3, -8.4], [2.3, -7.2], [2.5, -2.3]]);
  for (let r = 0; r < 7; r++) for (let i = 0; i < 3; i++) if (p.rng() < 0.6) line(p, 3, T.HATCH, [[-1.4 + i * 1.1 + (r % 2) * 0.4, -3.2 - r], [-0.7 + i * 1.1 + (r % 2) * 0.4, -3.2 - r]], 0.08);
  p.add(3, T.INK, archRing(-0.6, -2.5, 0.9, 1.7)); p.add(3, T.INK, archRing(0.1, -6.6, 0.42, 1.1));
  for (const [x, y] of [[-1.3, -4.2], [-0.9, -5], [-1.4, -3.3]]) p.add(4, T.MOSS, blob(x, y, 0.5, 0.35, 7, p.rng, 0.3));
  ruinWall(p, 2.6, 7, -1.3, 2.2, MAT.grey); rubble(p, 4, 1.6, 4.6, 9, MAT.grey);
  tufts(p, -2, 1.4, 7, 1.4, T.MOSS); cedar(p, -6.8, 1.6, 5.4, -0.14);
}

/** Zedern über einer Quelle auf der Seite Ithiliens. */
export function cedarSpring(p) {
  haze(p, 0, 1.6, 11, 3, T.HILL_D);
  wallRock(p, [[-6, -0.6], [-3.6, -4.2], [-0.4, -5.6], [2.8, -4.4], [6, -0.6]], 2, 2, [T.ROCK_D, T.MORD_M, T.STONE]);
  waterfall(p, 0.2, -4.4, 0.6, 0.9);
  p.group(); p.add(0, T.WATER, chaikin(blob(0.3, 1.5, 3, 0.95, 14, p.rng, 0.12), 1)); line(p, 1, T.WATER_L, [[-1.6, 1.4], [0, 1.2], [1.9, 1.5]], 0.16, 0.06); line(p, 1, T.WATER, [[2.6, 1.8], [5, 2.6], [8, 2.7]], 0.7, 0.3);
  // Einfassung aus der Zeit der Statthalter
  p.group(); for (let i = 0; i < 6; i++) { const x = -3 + i * 0.95; if (i !== 3) shape(p, 0, T.STONE, [[x, 1.9 + Math.sin(i) * 0.1], [x + 0.8, 2], [x + 0.75, 2.6], [x + 0.05, 2.5]], 0.1); }
  cedar(p, -6.6, 1.6, 10.5, -0.1); cedar(p, 5.8, 0.4, 8.2, 0.12); cedar(p, -9.2, 2.6, 6, -0.05);
  tufts(p, 0, 2.6, 9, 1, T.HILL_D);
}

/** Verlassene Schlucht voller Netze: Kankras Brut. */
export function brood(p) {
  p.group(); p.add(0, T.MORD_D, chaikin([[-6, 2], [-3.4, -2.6], [-0.6, -5.4], [1.2, -6], [2.2, -3.4], [3.6, -0.4], [5.6, 2.2]], 1), VEIL);
  block(p, -4.6, 1, 2.3, ROCK, 1.3); block(p, 4.2, 1.2, 2, ROCK, 1.5); block(p, 1.8, -4, 1.2, ROCK, 1.2);
  web(p, -0.6, -1.4, 3, 2.8); web(p, 1.6, 0.9, 1.7, 1.2);
  p.group(); // Eingesponnenes und eine lauernde Gestalt, nur Umriss
  shape(p, 0, T.STONE, chaikin([[-1.5, -0.6], [-0.9, -0.9], [-0.6, 0.2], [-0.9, 1.4], [-1.4, 1.2]], 1), 0.1); for (const y of [-0.3, 0.2, 0.7]) line(p, 2, T.HATCH, [[-1.4, y], [-0.7, y + 0.15]], 0.08);
  p.group(); p.add(1, T.INK, oval(2, -1.7, 0.75, 0.52, 10)); p.add(1, T.INK, oval(1.2, -1.5, 0.36, 0.3, 8));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(p, 0, T.INK, [[1.5, -1.6], [1.4 + (i - 1.4) * 0.75, -1.6 + s * (0.9 + (i % 2) * 0.15)], [1.4 + (i - 1.4) * 1.15, -1.6 + s * 1.5 + 0.3]], 0.14, 0.05);
}

/** Dampfspalten im Schlackenfeld. */
export function fumaroles(p) {
  haze(p, 0, 0.6, 10, 3, T.MORD_D);
  ember(p, [[-7, 1], [-4.6, 0.2], [-3, 0.9], [-0.8, 0]], 0.22); ember(p, [[1.2, 1.8], [3, 1], [4.8, 1.6], [7, 0.8]], 0.26);
  p.group(); for (const [x, y, r] of [[-5.6, -0.2, 0.8], [-1.6, 1.6, 0.7], [2.4, -0.1, 1], [6.4, 2.2, 0.8], [0.2, -0.9, 0.6]]) block(p, x, y, r, DARK);
  for (const [x, y] of [[-4, 0.4], [3.4, 1.1]]) { p.group(); p.add(0, T.SAND_D, blob(x, y - 0.1, 0.9, 0.3, 9, p.rng, 0.3), VEIL); } // Schwefel am Rand
  smoke(p, -4.2, -0.6, 1); smoke(p, 3.2, 0.2, 1.3);
}

/** Erkaltete Lava, gewunden wie versteinerte Drachen. */
export function dragonLava(p) {
  haze(p, 0, 1, 14, 4, T.MORD_D);
  const flow = (pts, w0, w1, hot) => {
    p.group(); const c = chaikin(pts, 2, false);
    line(p, 0, T.INK, c.map(([x, y]) => [x + 0.2, y + 0.25]), w0 * 1.12, w1); line(p, 1, T.MORD_M, c, w0, w1 * 0.8);
    line(p, 2, T.ASH, c.map(([x, y], i) => [x - 0.1, y - lerp(w0, w1, i / c.length) * 0.24]), w0 * 0.34, w1 * 0.2);
    for (let i = 2; i < c.length - 1; i += 2) { const w = lerp(w0, w1, i / c.length) * 0.5, [x, y] = c[i], [a, b] = c[i + 1], l = Math.hypot(a - x, b - y) || 1, nx = -(b - y) / l, ny = (a - x) / l; line(p, 3, T.MORD_D, [[x + nx * w, y + ny * w], [x + (a - x) * 0.9, y + (b - y) * 0.9], [x - nx * w, y - ny * w]], 0.2, 0.12); } // Wülste wie Stricke
    if (hot) line(p, 4, T.LAVA, c.slice(3, 10), 0.24, 0.08);
  };
  flow([[-12, -5], [-7, -3.4], [-5.4, 0], [-1, 0.6], [1.6, -1.8], [5, -1], [7, 1.8], [11.6, 2]], 3, 1, true);
  flow([[-9, -4.6], [-9.4, -1], [-6.6, 2], [-2, 3.2], [2.6, 2.6]], 2, 0.6);
  flow([[1.4, -1.8], [3.4, -4], [7.6, -4.2], [9.6, -2.6]], 1.6, 0.4, true);
  p.group(); block(p, -3.4, -2.6, 0.9, DARK); block(p, 5.4, 3.2, 0.8, DARK);
}

/** Krater des Aschekegels. Der Kegel selbst ist Gelände (gebirge.js), hier nur Rand, Glut, Schlackenrinnen und Rauch. */
export function cinderCone(p) {
  p.group();
  for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(-2.6, 2.6, t), e = lerp(-7, 7, t) + span(p, -0.6, 0.6), k = span(p, 0.45, 0.9); line(p, 0, t < 0.5 ? T.MORD_M : T.INK, [[x, 0.4], [lerp(x, e, k * 0.5), lerp(0.6, 6, k * 0.4)], [lerp(x, e, k), lerp(0.6, 7, k)]], 0.24, 0.04, VEIL); }
  p.add(1, T.MORD_D, chaikin(blob(0, 0, 3, 0.85, 12, p.rng, 0.14), 1), VEIL); p.add(2, T.INK, chaikin(blob(0.1, 0.1, 2.3, 0.56, 12, p.rng, 0.12), 1));
  p.add(3, T.LAVA, oval(0.2, 0.26, 1.3, 0.22, 12)); shine(p, 4, 0.1, -0.3, 2.8, 1.2);
  line(p, 3, T.LAVA, [[1.2, 0.5], [2, 1.8], [1.7, 3]], 0.26, 0.05);
  smoke(p, 0.2, -0.6, 1.1);
}

/** Vor dem Sporn des Dunklen Turms: Reste der siebenjährigen Belagerung. */
export function siegeRelics(p) {
  haze(p, 0, 1, 11, 3, T.ASH, true);
  p.group(); p.add(0, T.INK, chaikin([[-4.6, 0.8], [-2.4, -0.1], [1.8, -0.2], [4.8, 0.7], [2.6, 1.7], [-2.4, 1.8]], 1), VEIL); // Einschlag
  block(p, 0.2, 0.9, 3, DARK, 1); // der geschleuderte Stein
  p.group(); for (const [a, b, c, d] of [[1.8, 1.4, 4.2, 2.2], [-1.6, 1.6, -4.4, 2.4], [2, 0.2, 4.6, -0.8]]) line(p, 0, T.INK, [[a, b], [(a + c) / 2, (b + d) / 2 + 0.3], [c, d]], 0.2, 0.04);
  // Hoher Helm und Schild der Dúnedain, dazu ein gebrochener Speer
  p.group(); shape(p, 0, T.STONE_L, chaikin([[-6.6, 2], [-6.8, 0.8], [-6, -0.5], [-5.2, 0.4], [-5, 1.9]], 1), 0.12); p.add(2, T.STONE, [[-5.8, -0.2], [-5.2, 0.4], [-5, 1.9], [-5.7, 1.9]]); line(p, 3, T.STONE_L, [[-6.6, 1], [-7.6, 0], [-7.9, -0.9]], 0.26, 0.06);
  shape(p, 4, T.TOWER_M, oval(6.6, 1.5, 1.7, 0.95, 16), 0.14); p.add(6, T.STONE, oval(6.4, 1.4, 1.2, 0.62, 14)); line(p, 7, T.INK, [[5.4, 1.1], [6.6, 1.6], [7.4, 1.2]], 0.16, 0.05);
  line(p, 7, T.BARK, [[3.2, 3.2], [8.6, 2.8]], 0.18); line(p, 7, T.BARK_D, [[-3.4, 3], [-9, 3.4]], 0.16, 0.1);
  for (const [x, y] of [[-8.6, 1.2], [9, 0.4], [-1.8, 3.4]]) block(p, x, y, 0.6, DARK);
}

/** Kettenaufzug: Ausleger über der Wand, Korb mit Eisen. */
export function hoist(p) {
  wallRock(p, [[-8, -4], [-6, -10.6], [-2, -12], [1.4, -11], [2.2, -5], [4, -0.4], [8, 0.6]], 3, -1.4, ROCK);
  p.group();
  for (const x of [-4.4, -1]) line(p, 0, T.BARK_D, [[x, -10.8], [x + 0.9, -16]], 0.42, 0.34);
  line(p, 1, T.BARK, [[-4.8, -13.4], [6.4, -17.4]], 0.5, 0.36); line(p, 1, T.BARK_D, [[-1, -11.4], [3.6, -16.3]], 0.3);
  shape(p, 2, T.TOWER_M, oval(6.1, -17, 0.6, 0.6, 12), 0.12); shape(p, 2, T.BARK, oval(-4.2, -13, 1.1, 1.1, 14), 0.14); for (let i = 0; i < 4; i++) { const a = i * 0.8; line(p, 4, T.BARK_D, [[-4.2 - Math.cos(a) * 1.5, -13 - Math.sin(a) * 1.5], [-4.2 + Math.cos(a) * 1.5, -13 + Math.sin(a) * 1.5]], 0.16); }
  line(p, 3, T.TOWER_D, [[-4.2, -14.1], [6.1, -17.5]], 0.12);
  for (let i = 0; i < 21; i++) p.add(4, i % 2 ? T.STONE : T.TOWER_M, oval(6.5, -16.4 + i * 0.6, i % 2 ? 0.12 : 0.2, 0.34, 7)); // Kettenglieder
  shape(p, 5, T.BARK_D, [[5, -3.7], [8, -3.7], [7.6, -1.5], [5.4, -1.5]], 0.14); for (const y of [-3, -2.3]) line(p, 7, T.BARK, [[5.1, y], [7.8, y]], 0.12); for (let i = 0; i < 5; i++) p.add(6, T.STONE, blob(5.5 + i * 0.5, -3.8, 0.34, 0.28, 6, p.rng, 0.2));
  orc(p, -5.8, -10.5, 4, 1, { bend: 0.4 }); orc(p, -2.6, -11.6, 4, -1, { bend: 0.4, coat: T.TOWER_D }); orc(p, 9.2, 1.4, 4, -1);
  p.group(); talus(p, 6, 2.8, 8, 1.4, 8, ROCK);
}

/** Orkstollen: gestütztes Mundloch, Abraumzunge, Wachfeuer. */
export function adit(p) {
  wallRock(p, [[-8, -0.6], [-6, -4.6], [-2.6, -7.4], [0.8, -8.6], [4, -6], [7.6, -0.4]], 2, 1.6, ROCK);
  p.group(); p.add(0, T.INK, [[-2.2, 0.6], [-2, -3.6], [1.4, -3.9], [1.8, 0.6]]);
  for (const [a, b] of [[[-2.4, 0.8], [-2, -4]], [[1.9, 0.8], [1.4, -4.2]], [[-2.8, -3.8], [2.2, -4.2]]]) { line(p, 1, T.INK, [a, b], 0.62); line(p, 2, T.BARK, [a, b], 0.42); }
  line(p, 2, T.BARK_D, [[-1.2, 0.6], [-1, -3.4]], 0.24);
  p.group(); p.add(0, T.MORD_M, chaikin([[-1.6, 0.8], [1.6, 0.8], [5, 2.6], [8.4, 4.6], [1, 5], [-3, 3.6]], 2), wash(5.2, 3)); talus(p, 2.6, 4.6, 10, 3.4, 16, ROCK);
  p.group(); shine(p, 0, -5, 1.2, 2.2, 1.2); for (const a of [-0.7, 0, 0.7]) line(p, 1, T.BARK_D, [[-5 + a, 1.6], [-5 - a * 0.3, 0.7]], 0.22); p.add(2, T.LAVA, chaikin([[-5.5, 1.3], [-5.2, 0], [-4.9, 0.5], [-4.7, -0.5], [-4.4, 1.3]], 1)); p.add(3, T.LAVA_H, chaikin([[-5.2, 1.3], [-5, 0.6], [-4.7, 1.3]], 1));
  orc(p, -6.8, 1.9, 4.2, 1, { spear: true }); orc(p, 3.6, 1.6, 4.2, 1, { load: true, coat: T.TOWER_D });
}

/** Klamm mit Quellfall. dry: trockener Süden. */
const gorge = (dry) => (p) => {
  const tones = dry ? [T.ROCK_D, T.MORD_M, T.SAND_D] : [T.ROCK_D, T.MORD_D, T.STONE];
  wallRock(p, [[-7, -0.8], [-5.4, -6.4], [-2.6, -10], [-0.9, -8], [0.9, -8.2], [3, -11.2], [5.6, -6], [7.4, -0.6]], 2, 2.4, tones);
  p.group(); p.add(0, T.INK, chaikin([[-1, -6], [0.9, -6.2], [1.7, -3.4], [2, 0.6], [-1.9, 0.8], [-1.6, -3.4]], 1), CLEFT);
  waterfall(p, -0.1, -5.2, -3, 0.55); p.group(); block(p, -1, -2.8, 0.8, tones); block(p, 1.3, -2.9, 0.7, tones); waterfall(p, 0.3, -2.8, 0.8, 0.75);
  p.group(); p.add(0, T.WATER, chaikin(blob(0.3, 1.5, 2.5, 0.8, 12, p.rng, 0.15), 1)); line(p, 1, T.WATER_L, [[-1, 1.4], [0.4, 1.2], [1.6, 1.5]], 0.16, 0.05);
  p.group(); for (const [x, y, r] of [[-2.8, 1.6, 0.9], [3.3, 1.7, 1], [-4.6, 2.3, 0.6], [1.7, 2.6, 0.5]]) block(p, x, y, r, tones);
  if (dry) tufts(p, 0, 2.6, 6, 0.8, T.HILL_D); else { cedar(p, -5.8, 0.6, 5.2, -0.2); cedar(p, 6, 0.2, 4.4, 0.2); }
};
export const porosSpring = gorge(false), harnenSpring = gorge(true);

/** Wachfeuer auf dem Kamm über Nurn. */
export function ridgeWatch(p) {
  wallRock(p, [[-9, -0.6], [-5, -3.2], [-1, -4], [3.4, -3.4], [9, -0.4]], 2.8, 2.6, [T.ASH, T.MORD_M, T.STONE]);
  p.group(); // Gerüst aus rohem Holz
  for (const [a, b] of [[-2.4, -1.5], [1.4, 0.6]]) line(p, 0, T.BARK_D, [[a, -3.3], [b, -11]], 0.42, 0.3);
  line(p, 1, T.BARK, [[-2.2, -5.4], [0.9, -8.4]], 0.24); line(p, 1, T.BARK, [[1.2, -5.2], [-1.6, -8.6]], 0.24);
  shape(p, 2, T.BARK, [[-2.7, -10.6], [1.9, -10.9], [2, -10.2], [-2.6, -9.9]], 0.12); for (let i = 0; i < 6; i++) line(p, 3, T.BARK_D, [[-2.4 + i * 0.8, -10.4], [-2.6 + i * 0.86, -12 - p.rng() * 0.7]], 0.26, 0.05);
  orc(p, -0.5, -10.7, 3.8, -1, { spear: true });
  p.group(); shine(p, 0, 5, -3.6, 3, 2); shape(p, 1, T.TOWER_D, [[4, -3.2], [6, -3.2], [5.5, -1.9], [4.5, -1.9]], 0.1); p.add(3, T.LAVA, chaikin([[4.1, -3.2], [4.4, -4.8], [4.8, -4.1], [5.2, -5.6], [5.6, -4.2], [5.9, -3.2]], 1)); p.add(4, T.LAVA_H, chaikin([[4.6, -3.2], [5.1, -4.4], [5.5, -3.2]], 1));
  smoke(p, 5.2, -6, 1);
}

/** Abgabenzug aus dem Süden am Pass. */
export function tribute(p) {
  haze(p, 0, 0.6, 16, 2.6, T.SAND_D, true);
  p.group(); for (const s of [-0.4, 0.8]) line(p, 0, T.SHADOW, chaikin([[-16, 2 + s], [-6, 0.4 + s], [5, 0.6 + s], [16, -1.2 + s]], 2, false), 0.2, 0.2);
  const cart = (x, y) => {
    p.group(); p.add(0, T.SHADOW, oval(x + 0.4, y + 0.1, 3.2, 0.5, 12));
    shape(p, 1, T.EARTH, chaikin([[x - 2.6, y - 1.8], [x - 2.3, y - 3.6], [x - 0.6, y - 4.3], [x + 1.4, y - 3.9], [x + 2.5, y - 1.8]], 1), 0.14); p.add(3, T.SHADOW, [[x + 0.4, y - 4], [x + 1.4, y - 3.8], [x + 2.4, y - 1.8], [x + 0.6, y - 1.8]]);
    for (const a of [-1.4, 0, 1.2]) line(p, 3, T.BARK_D, [[x + a, y - 4], [x + a + 0.1, y - 1.8]], 0.12);
    shape(p, 4, T.BARK, rect(x - 2.8, y - 1.9, x + 2.8, y - 1.1), 0.12);
    for (const a of [-1.7, 1.7]) { p.add(6, T.INK, oval(x + a, y - 0.8, 0.95, 0.95, 14)); p.add(7, T.BARK, oval(x + a, y - 0.8, 0.72, 0.72, 14)); p.add(8, T.BARK_D, oval(x + a, y - 0.8, 0.2, 0.2, 7)); }
    line(p, 6, T.BARK_D, [[x + 2.8, y - 1.5], [x + 5, y - 1.8]], 0.18);
  };
  cart(-9.4, 1.6); ox(p, -4.2, 1.3, 3.8, 1); cart(3.6, 1); ox(p, 8.8, 0.4, 3.8, 1);
  orc(p, -0.8, 1.6, 4.2, 1, { spear: true }); orc(p, 12, -0.2, 4.4, 1, { spear: true, coat: T.ROOF_RD }); orc(p, -13.4, 2.8, 4.1, 1, { load: true, coat: T.EARTH });
}

/** Felsbilder im Sandstein: Reiter, Sonne und Hornvieh, halb verwittert. */
export function carvings(p) {
  wallRock(p, [[-9, -0.4], [-7.6, -5.6], [-3, -7.6], [2, -7.2], [6.4, -6.4], [9, -0.6]], 2.4, 5.4, SANDY);
  p.group(); for (const y of [-5.6, -1.4]) line(p, 0, T.ROCK_D, chaikin([[-8, y], [-3, y - 0.5], [2, y - 0.2], [6.8, y + 0.2]], 1, false), 0.16, 0.1, VEIL);
  p.group(); p.add(0, rockOf(p, SANDY)[2], chaikin([[-7.6, -4.6], [-4, -5.8], [1.6, -5.9], [6, -6.4], [6.6, -3], [5.2, -0.4], [-1, 0], [-6.8, -0.6]], 1), fx({ soft: true, a: 0.75 }));
  const cut = (pts, w = 0.34) => line(p, 1, T.ROOF_RD, pts, w, w * 0.7);
  for (let i = 0; i < 3; i++) { const x = -5.6 + i * 3.1, y = -2.4 - (i % 2) * 0.4; cut([[x - 0.9, y - 0.7], [x, y - 0.85], [x + 0.9, y - 0.7], [x + 1.4, y - 1.4]], 0.4); for (const a of [-0.8, -0.4, 0.5, 0.9]) cut([[x + a, y - 0.7], [x + a - 0.2, y + 0.1]], 0.16); if (i < 2) { cut([[x, y - 0.9], [x + 0.05, y - 2]], 0.28); cut([[x - 0.5, y - 1.5], [x + 1.5, y - 1.9]], 0.12); } else { cut([[x + 1.4, y - 1.4], [x + 1.2, y - 2.2]], 0.14); cut([[x + 1.4, y - 1.4], [x + 2, y - 2]], 0.14); } }
  const s = [3.9, -4.6]; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; cut([[s[0] + Math.cos(a) * 0.8, s[1] + Math.sin(a) * 0.8], [s[0] + Math.cos(a) * 1.3, s[1] + Math.sin(a) * 1.3]], 0.13); } p.add(1, T.ROOF_RD, oval(s[0], s[1], 0.5, 0.5, 11));
  p.group(); talus(p, 0, 2.6, 15, 1.6, 10, SANDY);
}

/** Aschelawine an der Südseite des Aschengebirges. */
export function ashSlide(p) {
  p.group();
  const [, , pale] = rockOf(p, ROCK), veil = fx({ soft: true, a: 0.5 });
  for (const [x, w, y0, y1] of [[-3.8, 2.6, -11, 2.6], [0.2, 3, -12, 3.4], [4, 2.4, -10, 2.8]]) p.add(0, pale, chaikin([[x - w * 0.5, y0], [x + w * 0.5, y0 - 0.6], [x + w * 0.9 + x * 0.3, (y0 + y1) / 2], [x * 1.7 + w * 1.4, y1], [x * 1.7 - w * 1.3, y1 + 0.3], [x * 1.2 - w * 0.8, (y0 + y1) / 2]], 2), veil); // drei Zungen heller Asche
  for (const w of [[[-6, -9.6], [-5, -11.4], [-3.2, -12.4], [-1.6, -11.6]], [[0.8, -11.6], [2.4, -12.4], [4.4, -11.4], [5.4, -9.8]]]) line(p, 3, T.INK, w, 0.08, 0.3, VEIL); // Anriss
  for (let i = 0; i < 16; i++) { const t = i / 15, x = lerp(-5.4, 5.4, t), e = lerp(-8.6, 8.4, t), a = span(p, 0.05, 0.5), b = a + span(p, 0.12, 0.4), s = span(p, -0.5, 0.5); line(p, 3, T.HATCH, [[lerp(x, e, a), lerp(-12, 3, a)], [lerp(x, e, (a + b) / 2) + s, lerp(-12, 3, (a + b) / 2)], [lerp(x, e, b), lerp(-12, 3, b)]], 0.15, 0.03, VEIL); }
  p.group(); for (let i = 0; i < 13; i++) block(p, lerp(-9, 9, i / 12) + span(p, -0.7, 0.7), 3.4 + Math.sin(i * 1.3) * 0.9, span(p, 0.3, 1.05));
  for (const [x, y, r] of [[-1.4, -3.4, 0.6], [4.4, -1.6, 0.5], [1, 0.4, 0.8]]) block(p, x, y, r);
  p.group(); line(p, 0, T.BARK_D, [[5.4, 1.6], [6.2, -1.2], [7.4, -2.2]], 0.34, 0.08); line(p, 0, T.BARK_D, [[6, -0.3], [5.2, -1.8]], 0.18, 0.05); // begrabener Baum
}
