/**
 * Umbar als Körper (solid_umbar.js): der Hafen der Korsaren am Nordufer der Bucht. Alt und dunkel ist das Werk der Númenórer: Stadtmauer,
 * Kaianlagen, die Molen mit den beiden Türmen und der Sperrkette, die Burg auf der oberen Terrasse. Hell und eng ist, was später
 * dazwischen gebaut wurde: Häuser aus Lehm und Sandstein mit flachen Dächern, Sonnensegel, die langen Hallen der Galeeren.
 *
 * Vier Körper um denselben Punkt: buildUmbarOld (Númenórer), buildUmbarTown, buildUmbarShips, buildUmbarPalms.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, house, opening, wallRun } from "./solid_parts.js";
import { boulder, ribbon } from "./solid_slope.js";
import { thicket } from "./solid_fords.js";
import { lean } from "./solid_lean.js";
import { WATER, afloat, banner, gateHouse, gondorTower, inside, pier, seaQuay, toLine } from "./solid_gondorsea.js";
import { corsairShip, flatHouse, palm, pave } from "./solid_southparts.js";

const HALF = Math.PI / 2, LOW = 0.14, HIGH = 1.05, QUAY = 0.3; // Unterstadt, Terrasse, Kai
const BASIN = [[-10.6, 2.6], [-8.6, 2.0], [-6.4, 1.8], [-4.7, 2.2], [-3.2, 3.4], [-1.8, 4.7]], FRONT = [[-1.8, 4.7], [1.0, 5.1], [4.5, 5.1], [7.8, 4.6], [10.2, 3.7]]; // Kai am Becken und an der Bucht
const WALL = [[-10.6, 2.6], [-10.9, -0.9], [-9.4, -4.0], [-5.6, -6.7], [-0.6, -7.8], [4.6, -7.0], [8.4, -4.2], [10.1, -0.6], [10.2, 3.7]];
const STEP = [[-9.75, -3.35], [-6.2, -2.7], [-2.6, -2.1], [1.4, -2.0], [5.2, -2.6], [9.0, -3.1]]; // Stützmauer der Terrasse
const TERRACE = [...STEP, [8.4, -4.2], [4.6, -7.0], [-0.6, -7.8], [-5.6, -6.7], [-9.4, -4.0]], TOWN = [...WALL, ...[...FRONT].reverse(), ...[...BASIN].reverse().slice(1)];
const KEEP = [0.9, -4.9], GATE = [9.25, -2.4], STAIR = [-0.6, -1.95];
const STREETS = [[GATE, [7.6, -1.3], [4.4, -0.4], [1.4, 0.2], [-0.6, 0.4], [-4.0, 0.0], [-8.0, -0.4], [-9.8, -0.6]], [[-0.6, -0.5], [-0.5, 2.2], [-0.2, 4.4]], [[-6.2, -0.2], [-6.0, 1.6]], [[-8.2, -4.2], [-5.0, -4.3], [-1.6, -3.4], [0.2, -3.0], [3.6, -3.8], [6.6, -4.2]]];

/** Licht hinter einem Fenster, groß genug, um es auch aus der Ferne zu sehen: am Tag eine dunkle Luke, nachts warm. */
const lit = (b, at, u, v, h, w, tall) => b.quad(at(u - w / 2, v, h), at(u + w / 2, v, h), at(u + w / 2, v, h + tall), at(u - w / 2, v, h + tall), STUFF.WINDOW, EDGE.NONE);
/** Laterne an einem Pfosten, von allen Seiten zu sehen. */
function lantern(b, [x, y, z], high, plain) {
  const box = (r, h) => ring(4, r, z + h, { cx: x, cy: y, rot: 0.4 });
  if (!plain) b.loft([box(0.045, -0.05), box(0.03, high)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  b.loft([box(0.075, high), box(0.12, high + 0.07), box(0.11, high + 0.22)], { stuff: STUFF.WINDOW, edge: EDGE.NONE }).loft([box(0.15, high + 0.22), box(0.01, high + 0.36)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
}

export function buildUmbarOld(plain = false) {
  const b = new Solid(), S = STUFF.STONE, E = plain ? EDGE.NONE : EDGE.ALL;
  seaQuay(b, BASIN, { side: 1, wide: 0.9, high: QUAY, step: 0.9, plain }); seaQuay(b, FRONT, { side: 1, wide: 0.9, high: QUAY, step: 1.0, plain });
  // Zwei Molen umfassen das Becken, zwischen ihren Türmen hängt die Kette
  pier(b, [[-10.5, 2.6], [-11.2, 4.4], [-10.9, 6.2], [-9.6, 7.5], [-8.3, 7.9]], { wide: 0.95, high: 0.4, parapet: 1, plain }); pier(b, [[-1.9, 4.6], [-2.1, 6.3], [-3.2, 7.6], [-4.8, 8.1]], { wide: 0.95, high: 0.4, parapet: -1, plain });
  for (const [x, y] of [[-8.0, 7.95], [-5.1, 8.15]]) gondorTower(b, [x, y, 0.35], 0.68, 2.3, { sides: 8, sink: 1.35, turn: 0.2, lights: [[1.57, 1.4], [-1.57, 1.2]], plain });
  for (let i = 0; i < (plain ? 4 : 11); i++) { const n = plain ? 4 : 11, at = (t) => [-7.4 + 1.7 * t, 7.97 + 0.16 * t, 0.55 - Math.sin(Math.PI * t) * 0.72]; b.beam(at(i / n), at((i + 0.82) / n), 0.1, i % 2 ? 0.07 : 0.13, STUFF.ROCK); }
  // Stadtmauer: im Süden niedrig, hinter der Terrasse höher
  const part = (line, z, high, gaps = []) => wallRun(b, line.map(([x, y]) => [x, y, z]), { high, thick: 0.44, sink: z + 0.25, gaps, plain });
  part(WALL.slice(0, 3), 0, 1.25); part(WALL.slice(2, 7), HIGH, 0.95); const g = Math.hypot(GATE[0] - WALL[6][0], GATE[1] - WALL[6][1]); part(WALL.slice(6), 0, 1.25, [[g - 0.62, g + 0.62]]);
  WALL.forEach(([x, y], i) => { const up = i > 1 && i < 7, end = i === 0 || i === 8; gondorTower(b, [x, y, up ? 0.5 : 0], end ? 0.72 : 0.6, end ? 2.1 : up ? 2.2 : 1.85, { sides: 4, turn: Math.atan2(y + 1, x), sink: 1.1, band: false, lights: [[Math.atan2(y + 1, x), 1.3]], plain }); });
  gateHouse(b, [...GATE, 0.02], -0.42, { wide: 0.8, high: 1.35, r: 0.46, tall: 2.0, deep: 0.9, plain });
  // Stützmauer der Terrasse, aus Blöcken und mit Strebepfeilern, davor die breite Treppe
  for (let i = 0; i + 1 < STEP.length; i++) { const [p, q] = [STEP[i], STEP[i + 1]]; b.quad([p[0], p[1] + 0.16, -0.1], [q[0], q[1] + 0.16, -0.1], [...q, HIGH + 0.14], [...p, HIGH + 0.14], S, plain ? EDGE.NONE : EDGE.ENDS).quad([...p, HIGH + 0.14], [...q, HIGH + 0.14], [q[0], q[1] - 0.2, HIGH + 0.14], [p[0], p[1] - 0.2, HIGH + 0.14], S, EDGE.NONE); }
  if (!plain) for (const [x, y] of [[-8.0, -3.0], [-6.2, -2.7], [-4.4, -2.4], [-2.6, -2.1], [1.4, -2.0], [3.3, -2.3], [5.2, -2.6], [7.0, -2.85]]) b.loft([[[x - 0.17, y + 0.34, -0.1], [x + 0.17, y + 0.34, -0.1], [x + 0.17, y, -0.1], [x - 0.17, y, -0.1]], [[x - 0.13, y + 0.1, HIGH], [x + 0.13, y + 0.1, HIGH], [x + 0.13, y - 0.1, HIGH], [x - 0.13, y - 0.1, HIGH]]], { stuff: S, edge: E });
  const m = plain ? 3 : 8; for (let k = 0; k < m; k++) b.box([STAIR[0], STAIR[1] + 1.35 - (k + 0.5) * (1.5 / m), -0.1], 0, 1.3, 1.5 / m, 0.1 + LOW + ((HIGH - LOW) * (k + 1)) / m, { stuff: S, edge: plain ? EDGE.NONE : EDGE.ENDS });
  // Die Burg: gewaltiger Sockel, darauf der kantige Hauptbau mit Strebepfeilern, an einer Ecke der hohe Turm
  const sq = (r, z, [x, y] = KEEP) => ring(4, r * Math.SQRT2, z, { cx: x, cy: y, rot: Math.PI / 4 + 0.08 }), at = frameAt([...KEEP, 0], 0.08 + HALF);
  b.loft([sq(1.95, 0.8), sq(1.8, 1.75), sq(1.88, 1.8), sq(1.88, 1.92)], { stuff: S, edge: E }).cap(sq(1.88, 1.92), STUFF.WALL);
  b.loft([sq(1.28, 1.9), sq(1.14, 4.35), sq(1.27, 4.5), sq(1.27, 4.72)], { stuff: S, edge: E }).cap(sq(1.27, 4.72), STUFF.WALL);
  const T = at(-0.95, -0.95).slice(0, 2); b.loft([sq(0.62, 1.9, T), sq(0.54, 6.3, T), sq(0.68, 6.5, T), sq(0.68, 6.75, T)], { stuff: S, edge: E }).cap(sq(0.68, 6.75, T), STUFF.WALL);
  if (!plain) for (let k = 0; k < 4; k++) {
    const a = 0.08 + (k * TAU) / 4, f = frameAt([...KEEP, 0], a), t = frameAt([...T, 0], a);
    for (const u of [-1.12, -0.38, 0.38, 1.12]) b.loft([[f(u - 0.12, 1.55, 1.9), f(u + 0.12, 1.55, 1.9), f(u + 0.12, 1.2, 1.9), f(u - 0.12, 1.2, 1.9)], [f(u - 0.1, 1.2, 4.2), f(u + 0.1, 1.2, 4.2), f(u + 0.1, 1.1, 4.2), f(u - 0.1, 1.1, 4.2)]], { stuff: S, edge: EDGE.SIDES });
    for (const u of [-0.75, 0, 0.75]) opening(b, f, u, 1.215, 2.95, 0.2, 0.8, { shape: "bogen", stuff: STUFF.WINDOW });
    for (const u of [-1.05, -0.35, 0.35, 1.05]) b.box(f(u, 1.16, 4.72), a, 0.36, 0.2, 0.26, { stuff: S, edge: EDGE.NONE });
    for (const u of [-0.5, 0.5]) b.box(t(u, 0.56, 6.75), a, 0.3, 0.2, 0.34, { stuff: S, edge: EDGE.NONE });
    opening(b, t, 0, 0.6, 5.2, 0.16, 0.6, { shape: "bogen", stuff: STUFF.WINDOW });
    for (const s of [-1, 1]) b.box(f(s * 1.72, 1.72, 1.92), a, 0.36, 0.36, 0.5, { stuff: S, edge: EDGE.NONE });
  }
  opening(b, at, 0, 1.93, HIGH, 0.6, 0.72, { shape: "bogen" });
  if (plain) for (const a of [0.08, 0.08 + HALF]) { const f = frameAt([...KEEP, 0], a); for (const u of [-0.6, 0.6]) lit(b, f, u, 1.24, 2.95, 0.3, 0.7); }
  // Laternen am Hafen: auf den Molen, am Kai, am Tor und neben der Treppe
  for (const [x, y, z, h] of [[-11.0, 5.4, 0.4, 0.62], [-9.3, 7.55, 0.4, 0.62], [-2.3, 6.6, 0.4, 0.62], [-3.9, 7.8, 0.4, 0.62], [-8.9, 1.85, QUAY, 0.55], [-5.4, 1.75, QUAY, 0.55], [-2.6, 3.7, QUAY, 0.55], [0.2, 4.75, QUAY, 0.55], [2.4, 4.8, QUAY, 0.55], [9.1, 3.8, QUAY, 0.55], [9.95, -3.1, 0, 0.9], [-1.45, -0.9, LOW, 0.6]]) lantern(b, [x, y, z], h, plain);
  // Schwarzes Tuch über Burg und Sperre
  banner(b, [...T, 6.7], 1.5, 0.3, STUFF.ROOF, 1.05); banner(b, [-8.0, 7.95, 2.7], 1.0, 0.3, STUFF.ROOF, 0.8); banner(b, [-5.1, 8.15, 2.7], 1.0, 0.3, STUFF.ROOF, 0.8);
  return lean(b);
}

/** Halle der Galeeren: langes Dach auf Mauern, zum Wasser offen, davor die Rampe. */
function shed(b, [x, y], a, wide, deep, plain) {
  house(b, [x, y, LOW], a, wide, deep, 0.62, { gable: true, roof: wide * 0.42, wall: STUFF.WALL, door: false, windows: 0, chimney: false, plain });
  const at = frameAt([x, y, LOW + 0.06], a); opening(b, at, 0, deep / 2, 0, wide * 0.76, 0.66, { shape: "bogen" });
  b.quad(at(-wide * 0.34, deep / 2, 0.13), at(wide * 0.34, deep / 2, 0.13), at(wide * 0.34, deep / 2 + 1.5, -0.75), at(-wide * 0.34, deep / 2 + 1.5, -0.75), STUFF.ROCK, EDGE.NONE);
}

export function buildUmbarTown(plain = false) {
  const b = new Solid(), rng = dice(1944), rng2 = dice(1945);
  pave(b, [[-4.4, 1.5], [-4.4, 2.1], [-3.0, 3.35], [-1.7, 4.6], [1.0, 5.0], [4.5, 5.0], [7.8, 4.5], [10.1, 3.6], [10.1, 1.5]], LOW - 0.02, { step: plain ? 1.1 : 0.55 }); // unter dem Pflaster am Kai, sonst scheint in den Zwickeln Wasser durch
  pave(b, TOWN, LOW, { step: plain ? 1.5 : 0.75 }); pave(b, TERRACE, HIGH, { step: plain ? 1.5 : 0.75 });
  STREETS.forEach((line, i) => { if (!plain || i < 2) ribbon(b, line.map(([x, y]) => [x, y, (i === 3 ? HIGH : LOW) + 0.025]), i ? 0.5 : 0.72, { stuff: STUFF.STONE }); });
  const HALLS = [3.3, 4.55, 5.8, 7.05]; for (const x of HALLS) shed(b, [x, 3.55 - (x - 3.3) * 0.07], HALF - 0.08, 1.12, 2.5, plain);
  for (const x of [3.3, 5.8]) { const at = frameAt([x, 3.55 - (x - 3.3) * 0.07, LOW + 0.06], HALF - 0.08); lit(b, at, 0.05, 1.29, 0.1, 0.34, 0.3); lit(b, frameAt([x, 3.55 - (x - 3.3) * 0.07, LOW], -HALF - 0.08), 0, 1.27, 0.34, 0.2, 0.24); } // in zwei Hallen wird noch gearbeitet
  // Häuser: unten dicht an dicht, auf der Terrasse größer und mit Höfen
  const free = (x, y, r) => toLine([...WALL], x, y) > r + 0.32 && toLine(BASIN, x, y) > r + 0.95 && toLine(FRONT, x, y) > r + 0.95 && toLine(STEP, x, y) > r + 0.2 && !STREETS.some((l) => toLine(l, x, y) < r + 0.14) && !(x > 2.6 && x < 7.8 && y > 1.9) && Math.hypot(x - STAIR[0], y + 1.0) > r + 0.8 && Math.hypot(x - KEEP[0], y - KEEP[1]) > r + 2.35;
  for (let j = 0; j < 16; j++) for (let i = 0; i < 28; i++) {
    const x = -10.6 + i * 0.8 + (j % 2) * 0.4 + (rng() - 0.5) * 0.16, y = -7.4 + j * 0.8 + (rng() - 0.5) * 0.16, up = inside(TERRACE, x, y), w = (up ? 0.76 : 0.66) + rng() * 0.16, d = 0.6 + rng() * 0.16, h = 0.36 + rng() ** 2 * 0.8, pick = rng(), t = (Math.floor(rng() * 4) * TAU) / 4 + 0.05 * x;
    if (!inside(TOWN, x, y) || !free(x, y, 0.36) || pick > 0.88 || (plain && pick > 0.55)) continue;
    flatHouse(b, [x, y, up ? HIGH : LOW], t, w, d, h, { wall: pick < 0.36 ? STUFF.WALL : STUFF.STONE, upper: !plain && pick > 0.62 ? 0.46 : 0, awning: pick < 0.3 ? 0.26 : 0, windows: pick > 0.5 ? 2 : 1, plain });
    if ((i * 5 + j * 3) % 7 < 2) for (const k of [0, 1, 2, 3]) if ((i + k) % 2 || k === 1) { const f = frameAt([x, y, up ? HIGH : LOW], (k * TAU) / 4 + 0.05 * x), deep = ((Math.round((t - 0.05 * x) / HALF) + k) % 2 ? w : d) / 2; lit(b, f, (rng2() - 0.5) * 0.2, deep + 0.012, h * 0.5, 0.17, Math.min(0.22, h * 0.42)); } // in jedem dritten bis vierten Haus brennt Licht
  }
  // Kuppel des Bades und Markt mit Sonnensegeln am Becken
  const dome = (x, y, z, r) => { const n = plain ? 7 : 12, rim = (q, h) => ring(n, q, z + h, { cx: x, cy: y }); b.loft([rim(r, 0), rim(r, r * 0.7)], { stuff: STUFF.WALL, edge: EDGE.NONE }).loft([rim(r * 0.94, r * 0.7), rim(r * 0.82, r * 1.15), rim(r * 0.5, r * 1.5), rim(0.02, r * 1.66)], { stuff: STUFF.STONE, edge: EDGE.NONE }); };
  dome(-3.7, -5.4, HIGH, 0.5); dome(-7.9, -2.0, LOW, 0.42);
  // Vor dem Osttor und am Weg nach Westen: Hütten derer, die in der Stadt keinen Platz fanden
  for (const [x, y, t, w] of [[11.1, -2.6, 2.6, 0.7], [11.9, -3.5, 2.6, 0.62], [10.9, -4.3, 2.4, 0.66], [12.3, -1.9, 3.0, 0.6], [12.8, -2.9, 2.8, 0.7], [11.7, -5.0, 2.3, 0.58], [-12.0, -1.7, 0.2, 0.66], [-12.7, -2.6, 0.3, 0.6], [-11.8, -3.3, 0.4, 0.62]]) flatHouse(b, [x, y, 0], t, w, 0.62, 0.4 + rng() * 0.16, { wall: rng() < 0.4 ? STUFF.WALL : STUFF.STONE, awning: 0.22, windows: 1, plain });
  if (plain) return lean(b);
  for (const [x, y, a] of [[-7.4, 1.05, 0.1], [-8.5, 1.15, 0.2], [-5.1, 1.35, -0.2], [0.6, 3.75, 0], [1.6, 3.8, 0.1]]) { const at = frameAt([x, y, LOW], a), top = [at(-0.34, -0.24, 0.42), at(0.34, -0.24, 0.42), at(0.34, 0.26, 0.3), at(-0.34, 0.26, 0.3)]; b.quad(...top, STUFF.ROOF, EDGE.NONE); for (const p of top) b.beam([p[0], p[1], LOW], p, 0.03, 0.03, STUFF.ROCK); b.box(at(0, 0, 0), a, 0.42, 0.2, 0.14, { stuff: STUFF.ROCK, edge: EDGE.NONE }); }
  for (let i = 0; i < 16; i++) { const x = -1.2 + rng() * 3.6, s = 0.12 + rng() * 0.08; b.box([x, 4.45 + rng() * 0.3, QUAY], rng() * 3, s, s * (1 + rng()), s, { stuff: STUFF.ROCK, edge: EDGE.ALL }); }
  return lean(b);
}

export function buildUmbarShips(plain = false) {
  const b = new Solid(), put = (x, y, a, long, o) => corsairShip(b, afloat([x, y], a), long, { ...o, plain });
  put(-8.7, 3.6, 1.45, 2.3, { sail: false, oars: false }); put(-7.2, 3.4, 1.5, 2.4, { sail: false, oars: false }); put(-5.6, 3.5, 1.65, 2.3, { sail: false, oars: false });
  put(-6.5, 6.1, 0.1, 2.5, { sail: true, oars: true });
  put(0.7, 6.0, 0.05, 2.7, { sail: true, oars: false }); if (!plain) { put(8.9, 5.2, -0.3, 2.0, { sail: false, oars: false }); put(-12.7, 7.2, 2.8, 2.4, { sail: true, oars: true }); }
  return b;
}

export function buildUmbarPalms(plain = false) {
  const b = new Solid(), rng = dice(77);
  for (const [x, y, z, h] of [[-2.9, -4.3, HIGH, 1.05], [-1.8, -5.9, HIGH, 0.95], [3.6, -5.3, HIGH, 1.0], [5.0, -5.2, HIGH, 0.9], [-9.0, 0.7, LOW, 0.95], [-3.4, 1.6, LOW, 0.9], [1.4, 2.6, LOW, 1.0], [8.9, 1.9, LOW, 0.9], [-12.2, -0.6, 0, 1.05], [-12.6, 0.3, 0, 0.85], [11.6, 1.2, 0, 1.0], [12.0, 0.3, 0, 0.8], [6.6, -7.3, 0, 0.95], [-8.0, -6.8, 0, 0.9]].slice(0, plain ? 7 : 14)) palm(b, [x, y, z], h, rng, { plain });
  // Dornbusch und Geröll am Fuß der Landmauer, dicht am Stein und nach außen lichter
  const land = WALL.slice(0, 8);
  for (let i = 0, n = plain ? 4 : 34; i < n; i++) {
    const s = rng() * (land.length - 1), k = Math.min(land.length - 2, Math.floor(s)), t = s - k, [ax, ay] = land[k], [bx, by] = land[k + 1], x = ax + (bx - ax) * t, y = ay + (by - ay) * t, l = Math.hypot(bx - ax, by - ay), out = 0.5 + rng() ** 2 * 1.9, p = [x + ((by - ay) / l) * out, y - ((bx - ax) / l) * out];
    if (Math.hypot(p[0] - GATE[0], p[1] - GATE[1]) < 1.3 || p[1] > 0.9) continue; // Tor und Ufer bleiben frei
    if (i % 3) thicket(b, [...p, 0], 0.13 + rng() * 0.17, rng, { lobes: 2 + (i % 2), stuff: STUFF.GREEN, plain: true }); else boulder(b, [...p, -0.05], 0.1 + rng() * 0.17, rng, STUFF.STONE);
  }
  return lean(b);
}
