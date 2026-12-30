/** Benannte Orte des Pakets Bauwerke. Koordinaten und Licht: siehe hires_places.js. */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { DARK_ROCK, MAT, ROCK_OF, archRing, cliff, either, line, nature, oval, rect, rubble, ruinWall, shape, soil, tufts, wall } from "../../hires_kit.js";
import { around, body, gableHouse, lathe, turret, upright, wallRun } from "../../hires_solids.js";
import { stoneAt } from "../../ranges.js";
import { gondorHouse } from "../../hires_peoples.js";
import { palisade } from "../../areas/mordor/bau.js";
import { orc, ruts, tube } from "../../areas/mordor/wesen.js";

const HAZE = fx({ soft: true, a: 0.6 }), DIM = fx({ soft: true, a: 0.35 }), FIRE = fx({ soft: true, a: 0.5 }), RUST = fx({ a: 0.6 }), SMUDGE = fx({ a: 0.35 }), MOUND = fx({ a: 0.6, foot: { y: 3.6, len: 6 } });

/** Eisenzahn: dicker Fuß, zur Spitze gekrümmt. Die helle Kante links trägt ihn vor dunklem Grund. */
function fang(p, l, x, y, h, bend, w) {
  const at = (f, k) => [x + bend * f * f, y - h * f, w * k];
  shape(p, l, T.TOWER_M, tube([at(0, 1), at(0.4, 0.86), at(0.75, 0.52), at(1, 0.06)], 1), 0.2);
  line(p, l + 2, T.STONE_L, [[x - w * 0.34, y - 0.1], [x - w * 0.28 + bend * 0.16, y - h * 0.4], [x - w * 0.1 + bend * 0.6, y - h * 0.78], [x + bend * 0.98, y - h * 0.97]], w * 0.2, 0.05);
}

/** Warte aus altem Stein, die sich nach innen neigt. Oben sitzt ein eiserner Kranz der Orks. */
function jawTower(p, x, y, w, h, s, slits) {
  either(p, () => jawTowerArt(p, x, y, w, h, s, slits), () => jawTowerBody(p, x, y, w, h, s, slits));
}
/** Die Warte als Körper: Schaft und Kranz neigen sich zum Tor, ringsum Eisenzähne. */
function jawTowerBody(p, x, y, w, h, s, slits) {
  const cd = -w * 0.35, ring = (r, f) => { const g = around(r * w, f * h, cd); return { z: g.z, pts: g.pts.map(([a, d]) => [a + s * f * f * w * 0.42, d]) }; };
  const tone = ([a, d]) => { const v = a * -0.72 + d * 0.34; return v > 0.5 ? T.STONE : v > 0.02 ? T.ROCK_D : T.TOWER_M; };
  body(p, x, y, (b) => {
    const piece = p.stage.open, lean = s * 0.95 * w * 0.42;
    lathe(p, b, 0, [ring(0.56, 0), ring(0.44, 0.3), ring(0.39, 0.62), ring(0.37, 0.84)], tone, { ink: 0.3, each: ({ at, k, i }) => {
      for (const f of [0.02, 0.5]) line(p, 3, T.HATCH, [at(0, f), at(1, f)], 0.13);
      if (i % 2 && slits[k]) { const slit = (e, z0, z1) => [[-e, z0], [-e, z1], [e, z1], [e, z0]].map(([u, v]) => at(0.5 + u / (w * 0.36), 0.4 + v / (h * 0.3))); p.add(4, T.INK, slit(0.36, 0, 1.7)); p.add(5, T.LAVA, slit(0.14, 0.2, 1.4)); }
    } });
    lathe(p, b, 6, [ring(0.4, 0.8), ring(0.58, 0.88), ring(0.57, 0.99)], tone, { ink: 0.24 });
    const top = ring(0.57, 0.99), mid = b.at(lean, cd)[1], teeth = top.pts.map(([a, d], i) => ({ a, d, v: b.at(a, d), k: [0.2, 0.32, 0.16, 0.26][i % 4] })).sort((q, r) => q.v[1] - r.v[1]);
    const bite = (q, l) => upright(b, piece, q.d, top.z, () => fang(p, l, 0, 0, h * q.k, (b.at(lean, cd)[0] - q.v[0]) * 0.35, w * 0.24), q.a);
    teeth.filter((q) => q.v[1] < mid).forEach((q) => bite(q, 8));
    shape(p, 11, T.TOWER_D, top.pts.map((q) => b.at(...q, top.z)), 0.2);
    teeth.filter((q) => q.v[1] >= mid).forEach((q) => bite(q, 13));
  }, { half: w / 2, up: h });
}
function jawTowerArt(p, x, y, w, h, s, slits) {
  const at = (pts) => pts.map(([a, b]) => [x + s * (a * w + b * b * w * 0.42), y - b * h]);
  p.group();
  const edge = [[-0.62, 0], [-0.46, 0.3], [-0.4, 0.62], [-0.38, 0.84]], other = [[0.38, 0.84], [0.4, 0.62], [0.46, 0.3], [0.62, 0]];
  const lit = s > 0 ? edge : other, dim = s > 0 ? other : edge, mid = [[0.1 * s, 0], [0.06 * s, 0.4], [0.04 * s, 0.84]];
  shape(p, 0, T.ROCK_D, at([...edge, ...other]), 0.3);
  p.add(2, T.TOWER_M, at(s > 0 ? [...mid, ...dim] : [...dim, ...mid.slice().reverse()]));
  line(p, 3, T.STONE_L, at(lit), 0.3, 0.22);
  for (const f of [0.13, 0.27, 0.42, 0.56, 0.7]) { // Lagerfugen, dazwischen versetzte Stöße
    line(p, 3, T.HATCH, at([[-0.52, f], [0.52, f]]), 0.13);
    for (const u of [-0.3, -0.05, 0.22]) if (p.rng() < 0.7) line(p, 3, T.HATCH, at([[u + p.rng() * 0.12, f], [u + p.rng() * 0.12, f + 0.12]]), 0.1);
  }
  for (const [u, f] of slits) { const [cx, cy] = at([[u, f]])[0]; p.add(4, T.INK, [[cx - 0.36, cy], [cx - 0.3, cy - 1.7], [cx + 0.3, cy - 1.7], [cx + 0.36, cy]]); p.add(5, T.LAVA, [[cx - 0.14, cy - 0.2], [cx - 0.1, cy - 1.4], [cx + 0.14, cy - 1.4], [cx + 0.16, cy - 0.2]]); }
  p.group(); // Kranz: Balken, Blechschürze, Haken
  shape(p, 0, T.TOWER_M, at([[-0.4, 0.8], [-0.62, 0.88], [-0.6, 0.99], [0.6, 0.99], [0.62, 0.88], [0.4, 0.8]]), 0.24);
  line(p, 2, T.STONE, at([[-0.6, 0.985], [0.6, 0.985]]), 0.24);
  p.add(2, T.EARTH, at([[-0.2, 0.97], [0, 0.97], [-0.06, 0.86]]), RUST); p.add(2, T.EARTH, at([[0.3, 0.97], [0.44, 0.97], [0.4, 0.88]]), RUST);
  for (const [u, k, b] of [[-0.44, 0.2, 0.2], [0.04, 0.16, 0.3], [0.5, 0.32, 0.6]]) { const [cx, cy] = at([[u, 0.97]])[0]; fang(p, 3, cx, cy, h * k, s * b * w * 0.62, w * 0.26); }
}

/** Fels des Hangs, aus dem Isenmünde und Durthang wachsen. Mit p.stone läuft sein Fuß weich in das Gelände aus. */
function hangfels(p, x, y, outline, split) {
  const s = stoneAt(x, y), old = p.stone;
  if (s) p.stone = { l: T[s.l], d: T[s.d], hi: T[s.hi] };
  cliff(p, outline, split, p.stone ?? DARK_ROCK);
  p.stone = old;
}

/** Isenmünde: zwei Gebirgsarme mit alten Warten, dazwischen ein Wall mit Zähnen aus Eisen, davor der Graben mit der einen Brücke. */
export function carachAngren(p) {
  p.group(); p.add(0, T.ASH, chaikin(oval(1, -8, 15, 7, 14), 1), HAZE); p.add(1, T.STONE, chaikin(oval(1, -8, 10, 4, 12), 1), DIM); // Rauch aus Udûn hinter dem Wall
  p.group(); for (const [x, y, rx, ry] of [[-3.6, -11, 2.2, 3.4], [-2.4, -15.4, 2.8, 3.2], [-0.4, -19.4, 3.8, 2.6], [5.4, -11.6, 1.8, 3], [6.6, -15.4, 2.6, 2.6]]) p.add(0, T.ASH, chaikin(oval(x, y, rx, ry, 9), 1), DIM); // Rauchfahnen, vom Wind nach Osten gezogen
  soil(p, 1, 4, 19, 4.6, T.MORD_D);
  p.on(9, () => jawTower(p, -12.2, -6.4, 5, 12, 1, [[-0.1, 0.24], [-0.04, 0.56]]));
  p.on(10.6, () => jawTower(p, 14.6, -8, 5.8, 15, -1, [[0.14, 0.2], [0.08, 0.44], [0.02, 0.68]]));

  // Wall: Böschung aus Schlacke, darauf Quader. Er hängt in der Mitte durch wie ein Unterkiefer
  p.more(() => wallRun(p, [[-12, 2.8], [1, 2.8], [13.8, 2.8]], 7.2, { l: T.TOWER_M, d: T.TOWER_D }, { thick: 3.4, size: 1 }));
  const crest = (x) => -4.4 - Math.pow(Math.abs(x - 1.4) / 11, 2) * 2.6, X = Array.from({ length: 15 }, (_, i) => lerp(-11, 13.6, i / 14));
  p.group();
  shape(p, 0, T.TOWER_M, [...X.map((x) => [x, crest(x)]), [14, 3], [-12, 3]], 0.3);
  p.add(2, T.ROCK_D, [...X.map((x) => [x, crest(x)]), ...X.slice().reverse().map((x) => [x, crest(x) + 2.3])]);
  line(p, 3, T.STONE_L, X.map((x) => [x, crest(x) + 0.1]), 0.34); line(p, 3, T.INK, X.map((x) => [x, crest(x) + 2.3]), 0.18);
  for (let i = 0; i < 24; i++) { const x = -10.6 + i * 1.02; p.add(3, T.HATCH, [[x, crest(x) + 0.4], [x + 0.13, crest(x) + 0.4], [x + 0.13, crest(x) + 1.3], [x, crest(x) + 1.3]]); }
  for (let i = 0; i < 22; i++) { const x = -10 + p.rng() * 23, y = -1.6 + p.rng() * 2.4; line(p, 3, i % 3 ? T.HATCH : T.ASH, [[x, y], [x - 0.3 + p.rng() * 0.6, y + 1 + p.rng()]], 0.2, 0.05); } // Rinnen in der Schlacke
  p.group(); // obere Zahnreihe: ungleich, zur Mitte gekrümmt, ein Zahn ist abgebrochen
  for (const [x, h, w] of [[-9.4, 5.8, 1.7], [-6.8, 4.2, 1.4], [-4.6, 5.4, 1.5], [-2.2, 1.5, 1.4], [5.4, 5, 1.5], [7.7, 3.7, 1.3], [10, 6, 1.7], [12.2, 4.4, 1.4]]) fang(p, 0, x, crest(x) + 0.6, h, (1.6 - x) * 0.26, w);

  // Tor: niedriger Schlund, Fallgitter halb gesenkt
  p.group();
  shape(p, 0, T.ROCK_D, [[-1.6, 3], [-1.1, -4.4], [0, -6.6], [2.8, -6.6], [3.9, -4.4], [4.4, 3]], 0.28); line(p, 2, T.STONE_L, [[-1.5, 2.8], [-1, -4.4], [0.05, -6.4], [2.7, -6.4]], 0.28, 0.2);
  p.add(2, T.INK, [[-0.6, 3], [-0.3, -2.6], [0.5, -4.4], [2.3, -4.4], [3.1, -2.6], [3.4, 3]]); p.add(3, T.LAVA, oval(1.5, 1.4, 1.2, 1.5, 12), FIRE);
  for (const x of [0.2, 0.95, 1.75, 2.5]) p.add(4, T.STONE, [[x - 0.15, -4.1], [x + 0.15, -4.1], [x + 0.15, -1.2], [x, -0.3], [x - 0.15, -1.2]]);
  line(p, 4, T.STONE, [[-0.3, -2.4], [3.1, -2.4]], 0.2);

  // Graben: ein gebrochener Riss von Fels zu Fels, ohne geschlossenen Rand
  p.group();
  const far = [[-15, 3.4], [-11, 2.6], [-7.4, 3.2], [-3, 2.7], [1.6, 3.1], [6, 2.6], [10, 3.2], [14, 2.7], [19, 3.8]], near = [[17, 5.2], [13.4, 5.4], [10.6, 6.5], [6.4, 6.1], [2.6, 7], [-2.6, 6.3], [-6, 6.7], [-9.4, 5.4], [-12.6, 5.2]];
  p.add(0, T.INK, [...far, ...near]); p.add(1, T.TOWER_D, [...far, ...near.map(([x, y]) => [x + 0.2, y - 1.1])]);
  for (let i = 0; i < near.length - 1; i++) line(p, 2, i % 3 ? T.ASH : T.ROCK_D, [near[i], near[i + 1]], 0.34, 0.2); // Kante des Aushubs, nur vorn
  for (const [x, h] of [[-10.4, 2.9], [-7.6, 3.8], [-4.8, 3], [-2.4, 3.9], [6.8, 3.8], [9.2, 2.9], [11.8, 3.8], [14.4, 2.9]]) fang(p, 4, x, 5.6 - Math.abs(x - 1) * 0.05, h, (x < 1 ? -1 : 1) * 0.8, 1); // Gegenzähne im Graben

  // Fels vor den Enden von Wall und Graben. Die Warten wachsen daraus hervor
  p.card(-13.6, 2.8, () => hangfels(p, 4256, 1752, [[-19, 6.4], [-17.8, 0], [-16.6, -4.6], [-14.8, -8.4], [-13, -6.6], [-11.4, -7.4], [-9.6, -3.4], [-9.8, 0.6], [-8.4, 4.4], [-9.4, 6.4]], -13.2), { near: 1, slim: 0.8 });
  p.card(16.4, 2.8, () => hangfels(p, 4256, 1752, [[11.4, 6.6], [10.6, 3.6], [12.2, 0.4], [12, -4.6], [13.4, -8.8], [15, -8], [17, -10.6], [18.4, -5.8], [20.4, -3.4], [22, 6.6]], 15.4), { near: 1, slim: 0.8 });


  // Die eine Brücke
  p.group();
  shape(p, 0, T.TOWER_M, [[2.8, 4.6], [5.6, 4.6], [5.5, 7.4], [3.4, 7.4]], 0.2);
  shape(p, 2, T.STONE, [[0, 2.9], [3, 2.9], [7.2, 7.6], [3.6, 7.6]], 0.26); p.add(4, T.ROCK_D, [[2, 2.9], [3, 2.9], [7.2, 7.6], [5.9, 7.6]]);
  for (const f of [0.2, 0.42, 0.64, 0.86]) line(p, 5, T.HATCH, [[lerp(0, 3.6, f), lerp(2.9, 7.6, f)], [lerp(3, 7.2, f), lerp(2.9, 7.6, f)]], 0.12);
  for (const [a, b] of [[[0, 2.8], [3.6, 7.5]], [[3, 2.8], [7.2, 7.5]]]) line(p, 6, T.STONE_L, [a, b], 0.24, 0.32);
  ruts(p, [[5.6, 7.4], [8, 8.4], [12, 9]], 1.1, 0.26, T.ASH);
  orc(p, 4.4, 6.6, 0.2, -1, { spear: true, edge: T.STONE }); orc(p, 8.8, 8, 0.2, -1, { spear: true, edge: T.STONE });
}

/** Lagerfugen mit versetzten Stößen, auf einem Mauerstück ohne Schräge. */
function joints(p, l, x0, x1, y0, y1, step) {
  for (let y = y0, i = 0; y > y1; y -= step, i++) { line(p, l, T.HATCH, [[x0, y], [x1, y]], 0.12); for (let x = x0 + 0.5 + (i % 2) * 0.8; x < x1 - 0.2; x += 1.7) if (p.rng() < 0.6) line(p, l, T.HATCH, [[x, y], [x, y - step]], 0.1); }
}
/** Bretter kreuz und quer vor einem Loch. */
function planks(p, l, x0, x1, y0, y1, n) {
  for (let i = 0; i < n; i++) { const y = lerp(y0, y1, (i + 0.5) / n), t = (p.rng() - 0.5) * 1.1; shape(p, l, i % 2 ? T.BARK_L : T.BARK, [[x0 - 0.3, y + t], [x1 + 0.3, y - t], [x1 + 0.35, y - t + 0.62], [x0 - 0.2, y + t + 0.62]], 0.12); }
}

/** Durthang: Bergfried Gondors auf einem Felssporn. Krone abgebrochen, Lücken mit Brettern und Pfählen geflickt, Unrat am Hang. */
function durthangKeep(p) {
  p.group();
  const crown = [[-9.4, -19.4], [-10, -20], [-10, -21.6], [-8.8, -21.6], [-8.8, -20.8], [-7.6, -20.8], [-7.6, -21.6], [-6.4, -21.6], [-6.4, -20.6], [-5.2, -20.2], [-4.8, -18.2], [-3.4, -17.8], [-3.2, -15.6], [-1.4, -15.2], [-1, -13.4]];
  shape(p, 0, T.STONE, [[-10, -2], [-9.4, -19.4], ...crown.slice(1), [-0.6, -2]], 0.42);
  p.add(2, T.ROCK_D, [[-3.4, -2], [-3.6, -17.8], [-3.4, -17.8], ...crown.slice(12), [-0.6, -2]]);
  line(p, 3, T.STONE_L, [[-9.75, -2.4], [-9.2, -19.2]], 0.42, 0.34); line(p, 3, T.INK, [[-3.4, -2], [-3.5, -17.6]], 0.16);
  joints(p, 3, -9.2, -3.6, -4, -18.6, 1.7);
  p.add(4, T.STONE_L, [[-9.6, -10.8], [-0.9, -10.8], [-0.9, -10.2], [-9.65, -10.2]]); // Gesims Gondors
  for (const [x, shut] of [[-8, false], [-6.2, true], [-4.5, false]]) { p.add(4, T.STONE_L, archRing(x, -11, 1.5, 4.7)); p.add(5, T.INK, archRing(x, -11, 1, 4.2)); if (shut) planks(p, 6, x - 0.6, x + 0.6, -14.6, -11.2, 3); }
  p.add(5, T.INK, archRing(-2, -11, 0.8, 3)); for (const [x, y] of [[-7.4, -6], [-5, -7.4]]) { p.add(5, T.INK, archRing(x, y, 0.9, 1.9)); p.add(6, T.LAVA, archRing(x, y - 0.15, 0.5, 1.3)); }
  for (const c of [[[-8.6, -15], [-8.5, -18.2], [-7.6, -19.4], [-7.4, -15.6]], [[-5, -15], [-4.9, -17.4], [-4.1, -17], [-4, -15.4]]]) p.add(6, T.INK, c, SMUDGE); // Ruß über den Bögen
  line(p, 6, T.INK, [[-4.9, -18], [-5.6, -15.8], [-5.2, -13], [-6, -9.6], [-5.6, -8]], 0.3, 0.06);
  p.add(6, T.EARTH, chaikin([[-9.8, -2], [-9.7, -7], [-8.6, -4.6], [-7, -5.4], [-5.8, -3.2], [-3.4, -4.4], [-0.6, -3], [-0.6, -2]], 1), SMUDGE); // Dreck, der an der Mauer hochsteht
}

/** Gondors Stein, seit Jahrhunderten im Rauch von Udûn: dunkel wie der Fels ringsum. */
const SOOTED = new Map([[T.STONE_L, T.ASH], [T.STONE, T.TOWER_M], [T.ROCK_D, T.TOWER_D], [T.WHITE, T.ASH], [T.WHITE_D, T.TOWER_M]]);
export function durthang(p) {
  const add = p.add;
  p.add = (l, tone, ...rest) => add.call(p, l, SOOTED.get(tone) ?? tone, ...rest);
  try { keepAndWall(p); } finally { p.add = add; }
}
function keepAndWall(p) {
  p.card(-3, 3, () => { p.group(); for (const [x, y, rx, ry] of [[-2.4, -21, 1.6, 2.4], [-0.6, -24.4, 2.4, 2.2], [2.4, -27, 3.2, 1.8]]) p.add(0, T.ASH, chaikin(oval(x, y, rx, ry, 9), 1), DIM); }, { d: 3, z: 0, mirror: false, fix: true }); // Kochfeuer im offenen Turm
  // Bergfried
  p.on(5, () => {
  either(p, () => durthangKeep(p), () => turret(p, -5.2, -2, 9, 17.4, MAT.stone, { win: 4, lit: true, taper: 0.92 }));
  // Brettergang der Orks: um die Krone genagelt, ungleich, mit durchhängendem Hautdach
  p.card(-5.2, -2, () => {
  p.group();
  for (const [a, b] of [[-9.7, -12.4], [-9.5, -10.4], [-6.4, -6.8]]) line(p, 0, T.BARK_D, [[a, -15.4], [b, -17.8]], 0.36);
  for (let i = 0; i < 11; i++) { const x = -13 + i * 0.78, y = -17.6 + i * 0.09, k = 0.4 + p.rng() * 1.2; if (i === 7) continue; shape(p, 0, i % 3 ? T.BARK : T.BARK_L, [[x, y + k * 0.5], [x + 0.1, y - 2.2 - k * 0.5], [x + 0.72, y - 2.3 - k * 0.4], [x + 0.74, y + k * 0.7]], 0.16); }
  line(p, 2, T.BARK_D, [[-13.2, -18.2], [-4.4, -17.4]], 0.34); p.add(3, T.INK, rect(-11.4, -19.4, -10, -18.8));
  shape(p, 3, T.EARTH, [[-13.8, -19.6], [-12.4, -20.4], [-11, -20.5], [-9.4, -21.8], [-8, -21], [-8.4, -20], [-9.4, -19.4], [-10.2, -19.9], [-11.4, -19.2], [-12.2, -19.7], [-13.2, -18.8]], 0.22); p.add(5, T.BARK, [[-9.4, -21.8], [-8, -21], [-8.4, -20], [-9.4, -19.4], [-10, -20.6]]);
  line(p, 5, T.BARK_D, [[-6.2, -20.4], [-5.7, -26.6]], 0.34, 0.22); shape(p, 6, T.ROOF_RD, [[-5.8, -26.2], [-4, -25.9], [-1.8, -26.3], [-2.6, -25.3], [-1.4, -24.6], [-3.2, -24.4], [-2.9, -23.3], [-4.3, -23.8], [-4.8, -22.4], [-6, -23.2]], 0.18); // zerfetztes Feldzeichen
  }, { near: 0.4 });

  }); p.on(2, () => {
  // Ringmauer mit Tor, rechts der gekappte Rundturm
  p.more(() => { turret(p, 11.3, 0.8, 4.8, 8.6, MAT.stone, { taper: 0.92, win: 2 }); gableHouse(p, 3.8, 1.2, 10.4, 6.8, MAT.stone, MAT.stone, { rh: 0, dep: 2, cren: true, win: 0, door: false }); });
  p.south(() => { p.group();
  shape(p, 0, T.STONE, [[8.6, 0], [9, -8.6], [9.8, -8.4], [10.4, -9.8], [11.4, -9.4], [12, -7.6], [13.2, -7.2], [13.6, 0.8]], 0.36); p.add(2, T.ROCK_D, [[11.4, 0.6], [11.5, -9.3], [12, -7.6], [13.2, -7.2], [13.6, 0.8]]); p.add(3, T.STONE_L, [[8.8, -5.4], [13.3, -5.2], [13.3, -4.7], [8.8, -4.9]]); joints(p, 3, 9, 11.4, -1.4, -8, 1.6); });
  p.card(11.3, 0.8, () => { p.group();
  for (const x of [8.4, 13.4]) line(p, 4, T.BARK, [[x, -4], [x, -11.8]], 0.36); shape(p, 5, T.EARTH, [[7, -10.4], [8.4, -12], [10.2, -11.2], [13.4, -12.2], [15, -9.4], [14, -8.4], [13.4, -9.9], [12, -9.2], [10.8, -10.2], [9.2, -9.6], [8, -10.2], [7.4, -9.2]], 0.22); p.add(7, T.BARK, [[10.2, -11.2], [13.4, -12.2], [15, -9.4], [14, -8.4], [13.4, -9.9], [12, -9.2], [11, -10.2]]); }, { near: 0.4 }); // Häute als Notdach, vom Wind zerrissen
  p.panel(3.8, 1.5, () => { p.group();
  shape(p, 0, T.STONE, [[-1.4, 1], [-1.4, -6.4], [4.4, -6.2], [4.7, -4.4], [5.4, -4], [5.6, 1.4], [9, 1.6], [9, -5.6], [7.8, -5.8], [7.6, -3.6], [6.8, -3], [6.4, 1.4]], 0.34);
  p.add(2, T.ROCK_D, [[-1.4, 1], [-1.4, -1], [5.5, -0.6], [5.6, 1.4]]); joints(p, 3, -1.2, 4.2, -1.6, -6, 1.5);
  for (const x of [-1.2, 0.6, 3.4, 7.9]) shape(p, 0, T.STONE, rect(x, x > 7 ? -6.6 : -7.4, x + 1.1, x > 7 ? -5.6 : -6.2), 0.22);
  p.add(3, T.STONE_L, archRing(1.4, 1.2, 3.5, 5.6)); p.add(4, T.INK, archRing(1.4, 1.2, 2.6, 5)); shape(p, 5, T.BARK, [[0.1, 1.2], [0.1, -2.4], [1.3, -2], [1.4, 1.5]], 0.14); }, { front: true, near: 0.5 }); // hoher Rundbogen, ein Torflügel hängt noch
  palisade(p, [[4.8, 1.4], [7.6, 1.6]], 5.6, T.BARK, 0.7); // Bresche, mit Pfählen gestopft
  });
  // Sporn: Das Mauerwerk wächst aus dem Fels
  p.card(0, 3.8, () => hangfels(p, 4192, 1744, [[-17, 6.6], [-15.4, 1.6], [-13, -1.4], [-10.8, -3.6], [-7.6, -2.6], [-3.6, -1.8], [-1.6, 0.6], [2.4, 1.2], [5.4, 1], [9, 1.4], [13, 0.2], [14.6, 2.4], [17, 6.6]], -5), { near: 1, slim: 0.7, d: 3.8, z: 0 });
  p.group();
  for (const [x, w] of [[-3.2, 1.5], [6.4, 1.2]]) p.add(1, T.EARTH, chaikin([[x - 0.4, -1.4], [x + 0.6, -1.2], [x + w, 2.4], [x + w * 1.4, 5], [x - w, 5.2], [x - 0.6, 2]], 1), RUST); // Unrat, über die Mauer gekippt
  p.group(); const way = chaikin([[1.4, 1.2], [1.8, 2.8], [-1.4, 4], [-0.4, 6]], 2, false); line(p, 0, T.EARTH, way, 1.6, 2.4, RUST);
  // Hütten aus Häuten vor dem Tor
  for (const [x, y, k, d] of [[-11.4, 4.8, 0.95, 1], [9.4, 5, 1.2, -1], [13, 4.4, 0.8, 1]]) {
    const at = (pts) => pts.map(([a, b]) => [x + a * k * d, y + b * k]);
    p.group(); for (const [a, c] of [[-1, 0.5], [1.2, -0.9]]) line(p, 0, T.BARK_D, at([[a, -1.6], [c, -4.3]]), 0.24);
    shape(p, 0, T.EARTH, at(chaikin([[-3, 0], [-2.4, -1.7], [-0.9, -3], [0.1, -2.8], [1, -3.2], [2.4, -1.5], [3.2, 0.1], [0.4, 0.3]], 1)), 0.22); p.add(2, T.BARK, at([[0.2, 0.2], [0.1, -2.7], [1, -3], [2.3, -1.4], [3, 0.1]])); p.add(3, T.INK, at([[-0.9, 0.2], [-0.5, -1.6], [0.3, -1.5], [0.6, 0.2]])); p.add(3, T.BARK_D, at([[1, -1.4], [1.9, -1.2], [1.7, -0.4], [1, -0.5]]));
  }
  orc(p, 3.4, 4.4, 0.2, -1, { spear: true, edge: T.STONE }); orc(p, -4.6, 5.4, 0.2, 1, { edge: T.STONE });
}

/** Framsburg: verlassene Burg der Éothéod. Vom Saal steht noch das Balkenwerk, über dem Tor hängt ein Drachenschädel. */
export function framsburg(p) {
  p.group(); // Burghügel
  p.add(0, T.HILL_M, chaikin([[-17, 2], [-13.4, -1], [-9.6, -3.2], [-3, -4.2], [4, -4], [10, -2.8], [14, -0.6], [17, 2], [8, 3.6], [-7, 3.6]], 2), MOUND); p.add(1, T.HILL_L, chaikin([[-14, 0.4], [-9.6, -3], [-3, -4], [-5, -1.6], [-9, 1.2]], 1), MOUND); p.add(1, T.HILL_D, chaikin([[6, -3.4], [10, -2.6], [14, -0.4], [12, 2], [7, 1.4]], 1), MOUND);
  line(p, 2, T.INK, chaikin([[-13, -1.2], [-9.6, -3.2], [-3, -4.2], [4, -4], [10, -2.8], [13, -1]], 2, false), 0.24, 0.14);
  // Saal: Steinsockel, Pfosten, Firstbalken, der nach rechts abgesackt ist
  p.group();
  shape(p, 0, T.BARK_D, [[-7.4, -2.8], [-7.2, -6.4], [6.6, -5.4], [6.8, -2.6]], 0.26); // dunkles Inneres
  const ridge = (x) => (x < 1 ? lerp(-10, -9.4, (x + 7) / 8) : lerp(-9, -5.6, (x - 1) / 6)), eave = (x) => (x < 1 ? -5.8 : lerp(-5.8, -4, (x - 1) / 6));
  shape(p, 2, T.MOSS, [[-7.6, -5.4], [-6.9, -10], [-3.6, -9.8], [-3.9, -8.4], [-3, -7.6], [-3.6, -6.6], [-2.9, -5.5]], 0.26); p.add(4, T.THATCH_D, [[-7.4, -5.6], [-6.8, -9.6], [-5.6, -9.7], [-6, -5.6]]); // Rest der Dachhaut
  shape(p, 2, T.MOSS, [[2.6, -4.6], [3.2, -7.4], [6.2, -5.8], [7.6, -3.6], [5, -3.4]], 0.24); // abgerutschtes Dach
  for (const x of [-2.4, -1, 0.4, 1.8]) { line(p, 4, T.INK, [[x - 0.5, eave(x)], [x, ridge(x)]], 0.72, 0.6); line(p, 5, T.STONE_L, [[x - 0.5, eave(x)], [x, ridge(x)]], 0.46, 0.36); } // Sparren wie Rippen
  line(p, 6, T.INK, [[-7, -10], [1.2, -9.4], [0.8, -9]], 0.86); line(p, 7, T.STONE_L, [[-7, -10], [1, -9.4]], 0.56); line(p, 6, T.INK, [[1.5, -8.8], [6.6, -5.8]], 0.8); line(p, 7, T.STONE, [[1.6, -8.8], [6.5, -5.8]], 0.5); // gebrochener First
  for (const x of [-7, -4.6, -1.9, 0.9, 3.6, 6.4]) shape(p, 7, T.STONE, rect(x - 0.32, eave(x), x + 0.32, -2.6), 0.18);
  shape(p, 9, T.STONE, [[-8, -2], [-7.9, -3.8], [-3.6, -3.6], [-3.2, -2.9], [0, -3], [0.6, -3.8], [4.4, -3.3], [7.2, -2.6], [7.3, -1.8]], 0.24); // Sockel
  // Giebelbretter als Pferdehälse, das Zeichen der Éothéod
  p.group(); for (const s of [-1, 1]) { const at = (pts) => pts.map(([a, b, w]) => [-7 + s * a, b, w]); shape(p, 0, s < 0 ? T.STONE_L : T.STONE, at(tube([[2.3, -5.8, 0.5], [0.1, -9.9, 0.55], [-0.6, -11.3, 0.75], [-1, -12, 0.6], [-1.7, -11.9, 0.55], [-2.3, -11.2, 0.35]], 1)), 0.2); p.add(2, s < 0 ? T.STONE_L : T.STONE, at([[-0.6, -11.9], [-0.7, -12.8], [-1.1, -12.1]])); for (const k of [0, 1, 2]) line(p, 2, T.BARK_D, at([[-0.7 + k * 0.32, -12 + k * 0.6], [-0.1 + k * 0.32, -11.9 + k * 0.6]]), 0.2, 0.06); }
  nature(p, "tree_leaf_2", 5.2, -2.8, 3.6, 6.4); // im Saal ist ein Baum aufgegangen
  // Ringmauer aus Feldstein, davor der Rest der Pfahlwand
  ruinWall(p, -14.4, -3.4, 1.6, 3.4, MAT.grey, { ivy: true }); ruinWall(p, 3.4, 14, 1.8, 3, MAT.grey, { fall: true });
  palisade(p, [[-14.8, 2], [-10.8, 2.6]], 3.4, T.BARK, 0.9); palisade(p, [[11, 2.6], [13.4, 2.4]], 2.4, T.BARK, 1.1);
  // Tor: zwei Pfosten, darüber der Schädel des Wurms
  p.group(); for (const [x, t] of [[-2.8, 0.1], [2.8, -0.3]]) shape(p, 0, T.BARK_L, [[x - 0.6, 2.4], [x - 0.5 + t, -4.2], [x + 0.5 + t, -4.4], [x + 0.6, 2.4]], 0.26);
  shape(p, 2, T.BARK, [[-3.8, -3.4], [3.6, -3.8], [3.6, -3], [-3.8, -2.6]], 0.22);
  // Schädel: flach und lang wie bei einem Krokodil, vom Wetter gebleicht, am Balken festgekettet
  const worm = (pts) => pts.map(([a, b]) => [a * 0.62 + 0.1, (b + 3) * 0.56 - 3.1]);
  shape(p, 4, T.WHITE_D, worm([[-5.2, -2.4], [-4.8, -3.4], [-3, -3.7], [-1.2, -4.1], [-0.2, -5], [1, -5.2], [2.6, -6.4], [2.8, -5.2], [4.6, -5.6], [3.8, -4.2], [3.6, -2.8], [2, -2.2], [-1.2, -2.1], [-4.4, -1.8]]), 0.22);
  p.add(6, T.INK, worm([[0.4, -3.7], [0.6, -4.5], [1.4, -4.7], [2.1, -4.2], [1.9, -3.5], [1.1, -3.3]])); p.add(6, T.INK, worm([[2.6, -4.6], [3.5, -4.7], [3, -3.4], [2.5, -3.4]])); p.add(6, T.INK, worm([[-4.6, -3], [-4, -3.2], [-3.8, -2.8]])); p.add(6, T.STONE, worm([[-4.4, -1.8], [-1.2, -2.1], [2, -2.2], [3.6, -2.8], [2.4, -2.9], [-1, -2.7], [-4.6, -2.3]]));
  for (let i = 0; i < 8; i++) { const x = -4.2 + i * 0.7; p.add(6, T.WHITE, worm([[x - 0.2, -2], [x + 0.2, -2], [x + 0.1, -0.9 + (i % 3) * 0.3]])); }
  for (const x of [-1.7, 1.7]) line(p, 5, T.INK, [[x, -3.6], [x + 0.1, -2.6]], 0.2);
  p.group(); line(p, 0, T.EARTH, chaikin([[0, 0.6], [0.3, 2.4], [-0.8, 4.4]], 2, false), 2.4, 1.4, RUST); rubble(p, 7.4, 2.8, 3, 7, MAT.grey); tufts(p, 0, 2.6, 15, 1.6);
}

/** Tarnost: Stadt im Schutz eines zerbrochenen Riesenbogens aus der Zeit der Seekönige. Auf dem Bogenrest sitzt die Wache. */
export function tarnost(p) {
  cliff(p, [[-16, 4], [-14.4, -0.6], [-12.4, -4], [-6, -5], [2, -4.4], [9, -5], [12.8, -2.4], [15, 0.6], [16.4, 4]], -8, ROCK_OF.rock);
  const C = [1.4, -11], arc = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (lerp(a0, a1, i / n) * Math.PI) / 180; return [C[0] - Math.cos(a) * r, C[1] - Math.sin(a) * r]; });
  // Linker Pfeiler mit dem Bogenrest, der ins Leere ragt
  const ring = [[-12, -3.6], [-11.6, -20], [-9.4, -20.4], [-9, -21.4], [-5, -21.6], [-4.4, -20.8], [-1.6, -21.2], [-0.6, -20.2], [1.2, -20.8], [1.8, -19.4], [3.6, -19.8], [3.2, -18.2], ...arc(7, 104, 0, 9), [-5.6, -3.4]];
  p.card(-8.6, -3.4, () => { p.group(); shape(p, 0, T.STONE_L, ring, 0.44);
  p.add(2, T.STONE, [...arc(8.1, 100, 0, 9), [-6.7, -3.4], [-5.6, -3.4], ...arc(7, 0, 104, 9)]); // Laibung im Schatten
  line(p, 3, T.WHITE_D, [[-11.75, -4], [-11.35, -19.8]], 0.5, 0.4); line(p, 3, T.WHITE_D, ring.slice(2, 12), 0.36); line(p, 4, T.INK, arc(9.2, 98, 2, 10), 0.18);
  for (let a = 10; a < 98; a += 11) line(p, 4, T.HATCH, [arc(8.1, a, a, 1)[0], arc(9.2, a, a, 1)[0]], 0.16); // Keilsteine
  joints(p, 3, -11.4, -8.4, -5.4, -19, 2); p.add(4, T.STONE, rect(-11.7, -12, -8, -11.4));
  p.add(4, T.INK, archRing(-9.7, -13.6, 1.3, 3.6)); line(p, 4, T.INK, [[-3.6, -20.6], [-4.4, -18.6], [-3.6, -17.6]], 0.26, 0.05);
  p.add(5, T.MOSS, chaikin([[-9, -21.2], [-6.8, -21.4], [-7, -19.8], [-7.6, -18.4], [-8.2, -19.8]], 1)); p.add(5, T.MOSS, chaikin([[1.6, -19.4], [3.4, -19.6], [2.8, -17.4], [2.2, -18]], 1)); }, { slim: 0.36 });
  p.on(25.2, () => gondorHouse(p, -7.6, -21.2, 3, 1.9, { lit: 0, rh: 1.2 }), 0.5); // Wachhaus auf dem Bogen
  // Rechter Pfeiler: Stumpf, darauf ein Turmhaus
  p.group(); shape(p, 0, T.STONE_L, [[8.2, -3.8], [8.3, -9.4], [9.2, -9.8], [9.6, -9], [12.2, -9.2], [12.6, -3]], 0.4); p.add(2, T.STONE, [[11, -3.2], [11, -9.1], [12.2, -9.2], [12.6, -3]]); joints(p, 3, 8.5, 11, -5, -9, 1.8);
  gondorHouse(p, 10.3, -9, 3.6, 4.4, { lit: 1, rh: 1.6 });
  // Häuser in drei Stufen am Hang unter dem Bogen, klein gegen das alte Mauerwerk
  const rows = [
    [[-3.4, -6, 2.7, 2.2], [0, -6.6, 2.4, 3.5], [3, -6.2, 2.8, 2], [6, -5.6, 2.3, 2.6]],
    [[-6.2, -3.2, 2.6, 2.3], [-2.8, -2.8, 3.4, 1.9], [0.8, -3.2, 2.4, 2.7], [4.2, -2.6, 3, 2.2], [7.6, -2.4, 2.4, 3], [10.8, -2, 2.8, 2]],
    [[-11, 0.2, 2.8, 2.2], [-7.4, 0.6, 3.2, 2], [-4, 0.8, 2.2, 2.9], [4.4, 1, 3, 2], [7.8, 0.9, 2.3, 2.8], [11.2, 0.8, 3, 2]],
  ];
  p.group(); for (const c of [[[-6, -5.4], [-4, -7.2], [6, -7.4], [8.4, -5.2], [8, -3], [-6, -3]], [[-12.4, -1.4], [-8.4, -3.8], [12, -3.6], [13.6, -0.6], [12, 1], [-12, 1]]]) { p.add(0, T.ROCK_M, chaikin(c, 1)); line(p, 1, T.HATCH, chaikin(c.slice(0, 4), 1, false), 0.2); }
  rows.forEach((row, r) => { row.forEach(([x, y, w, h], i) => gondorHouse(p, x, y, w, h, { lit: (i * 2 + r) % 3 ? undefined : 0, rh: 0.9 + (i % 2) * 0.4, flat: (i + r * 2) % 5 === 3 })); if (r < 2) nature(p, "tree_pine_4", [4.6, 9.2][r], [-4.4, -1.4][r], 1.1, 3.6); });
  nature(p, "tree_pine_4", -9.2, 1.4, 1.2, 3.8); nature(p, "tree_leaf_2", 13, 1.6, 2.4, 3.2);
  // Stadtmauer aus alten Quadern, sie folgt dem Hang
  wall(p, -13.8, -2.2, 2, 2.4, MAT.stone, { size: 0.55, y1: 3.4 }); wall(p, 1.6, 14, 3.4, 2.4, MAT.stone, { size: 0.55, y1: 2.2 });
  p.group(); shape(p, 0, T.STONE_L, [[-2.5, 3.8], [-2.3, -0.4], [2, -0.4], [2.2, 3.8]], 0.32); p.add(2, T.STONE, [[0.9, 3.8], [0.9, -0.4], [2, -0.4], [2.2, 3.8]]); for (const x of [-2.3, -1, 0.3, 1.4]) shape(p, 0, T.STONE_L, rect(x, -1, x + 0.6, -0.3), 0.18); p.add(3, T.INK, archRing(-0.4, 3.8, 1.5, 2.9));
  p.group(); line(p, 0, T.SAND, chaikin([[-0.2, 3.8], [0, 5], [-2.4, 6.4]], 2, false), 1.6, 1.1, RUST);
  for (const [x, y, a] of [[4.6, 4.8, 0.3], [7.4, 5.4, -0.4], [6, 6.2, 0.9]]) { const c = Math.cos(a), d = Math.sin(a); p.group(); shape(p, 0, T.STONE, [[-1, -0.6], [0.9, -0.7], [1.1, 0.5], [-0.8, 0.7]].map(([u, v]) => [x + u * c - v * d, y + u * d + v * c]), 0.2); } // herabgestürzte Keilsteine
  tufts(p, 0, 4.6, 14, 1.4);
}
