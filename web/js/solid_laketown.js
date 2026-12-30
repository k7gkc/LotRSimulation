/**
 * Seestadt als Körper (solid_laketown.js): Esgaroth, die Holzstadt auf Pfählen im Langen See. Bohlenstege umgeben ein Marktbecken, in
 * das von Süden Boote einfahren. Dicht gedrängte Häuser mit steilen Dächern, im Norden die große Halle, ein Wachturm am Ostrand. Ein
 * langer Steg führt zum Westufer. Südlich ragen verkohlte Pfähle der alten Stadt aus dem Wasser.
 *
 * Maße in Daten-Pixeln um site.at. Das Land liegt auf 0, der Wasserspiegel auf WATER, die Bohlen auf DECK.
 */

import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, jetty, opening, ship, steps } from "./solid_parts.js";

const WATER = -0.5, LOW = -0.72, DECK = 0.16;
const PARTS = 30; // Abschnitte rings um das Becken
/** Außenrand: Die Stege springen vor und zurück, wie sie nach und nach angebaut wurden. */
const JUT = [0.1, 0.1, -0.12, -0.12, 0.05, 0.05, 0.22, 0, 0, 0.2, 0.2, -0.1, -0.1, 0.12, 0.12, 0.12, -0.15, -0.15, 0.1, 0.1, 0, 0.25, 0.25, 0, 0, -0.12, 0.14, 0.14, 0, 0];
const POOL = [0.1, 0.55]; // Mitte des Marktbeckens
const CANAL = [6, 7, 8]; // hier fahren die Boote ein, im Süden
const angleOf = (i) => (i / PARTS) * TAU;
const outer = (a, jut = 0) => { const c = Math.cos(a), s = Math.sin(a), r = 1 / (Math.abs(c / 3.35) ** 3 + Math.abs(s / 3.75) ** 3) ** (1 / 3) + jut; return [c * r, s * r]; };
const inner = (a) => { const c = Math.cos(a), s = Math.sin(a), r = 1 / (Math.abs(c / 1.3) ** 3 + Math.abs(s / 1.0) ** 3) ** (1 / 3); return [POOL[0] + c * r, POOL[1] + s * r]; };
const up = ([x, y], z) => [x, y, z];
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** Runder Pfahl vom Grund bis z. */
const pile = (b, [x, y], z, r = 0.055, stuff = STUFF.DARK) => b.loft([ring(5, r, LOW, { cx: x, cy: y }), ring(5, r * 0.92, z, { cx: x, cy: y })], { stuff, edge: EDGE.NONE });

/** Die Bohlenstege auf ihren Pfählen, darunter ist es dunkel. */
function decks(b, plain) {
  for (let i = 0; i < PARTS; i++) {
    if (CANAL.includes(i)) continue;
    const [a, e] = [angleOf(i), angleOf(i + 1)], out = [outer(a, JUT[i]), outer(e, JUT[i])], ins = [inner(a), inner(e)], n = plain ? 1 : 5;
    for (let k = 0; k < n; k++) { // Bohlen, jede liegt eine Spur anders im Licht
      const [t, u] = [k / n, (k + 1) / n], first = b.data.length, tilt = ((i * 7 + k * 5) % 6) / 6 - 0.4;
      b.quad(up(mix(ins[0], out[0], t), DECK), up(mix(ins[1], out[1], t), DECK), up(mix(ins[1], out[1], u), DECK), up(mix(ins[0], out[0], u), DECK), STUFF.ROCK, plain ? EDGE.NONE : EDGE.ENDS);
      for (let o = first; o < b.data.length; o += STRIDE) { b.data[o + 3] = 0.1 + tilt * 0.16; b.data[o + 4] = tilt * 0.08; b.data[o + 5] = 1; }
    }
    for (const [p, q] of [out, [ins[1], ins[0]]]) b.quad(up(p, DECK - 0.13), up(q, DECK - 0.13), up(q, DECK + 0.01), up(p, DECK + 0.01), STUFF.ROCK, EDGE.NONE);
    const back = (p, q, t) => mix(p, q, t); // dunkler Raum unter den Bohlen
    b.quad(up(back(out[0], ins[0], 0.1), WATER - 0.1), up(back(out[1], ins[1], 0.1), WATER - 0.1), up(back(out[1], ins[1], 0.1), DECK - 0.1), up(back(out[0], ins[0], 0.1), DECK - 0.1), STUFF.DARK, EDGE.NONE);
    b.quad(up(back(ins[1], out[1], 0.12), WATER - 0.1), up(back(ins[0], out[0], 0.12), WATER - 0.1), up(back(ins[0], out[0], 0.12), DECK - 0.1), up(back(ins[1], out[1], 0.12), DECK - 0.1), STUFF.DARK, EDGE.NONE);
    // Seitenwand, wo der Nachbar kürzer ist oder die Einfahrt beginnt
    for (const [side, j] of [[0, (i + PARTS - 1) % PARTS], [1, (i + 1) % PARTS]]) {
      const open = CANAL.includes(j), from = open ? ins[side] : outer(side ? e : a, Math.min(JUT[i], JUT[j]));
      if (!open && JUT[j] >= JUT[i]) continue;
      b.quad(up(from, open ? WATER - 0.1 : DECK - 0.13), up(out[side], open ? WATER - 0.1 : DECK - 0.13), up(out[side], DECK), up(from, DECK), open ? STUFF.DARK : STUFF.ROCK, EDGE.NONE);
      if (open) b.quad(up(from, DECK - 0.13), up(out[side], DECK - 0.13), up(out[side], DECK + 0.012), up(from, DECK + 0.012), STUFF.ROCK, EDGE.NONE);
    }
    if (plain) { pile(b, out[0], DECK, 0.07); continue; }
    for (const t of [0.08, 0.55]) { const [x, y] = mix(...out, t); pile(b, [x * 0.985, y * 0.985], i % 3 || t > 0.5 ? DECK - 0.02 : DECK + 0.22, 0.06, STUFF.WALL); }
    if (i % 2) pile(b, mix(...ins, 0.5), DECK + (i % 4 === 1 ? 0.18 : 0), 0.05, STUFF.WALL);
  }
}

/** Holzhaus mit steilem Dach, das weit übersteht. Giebelbretter kreuzen sich am First. */
function timber(b, [x, y], a, wide, deep, high, roof, { gable = true, tiles = STUFF.ROOF, plain = false, lit = true } = {}) {
  const z = DECK, at = frameAt([x, y, z], a), turned = gable ? (u, v, h) => at(v, u, h) : at, [half, run] = gable ? [deep / 2, wide / 2] : [wide / 2, deep / 2], over = 0.07, eave = high - (over / run) * roof + 0.012, top = high + roof + 0.012, w = half + 0.08;
  b.box([x, y, z - 0.03], a, wide, deep, high + 0.03, { stuff: STUFF.WALL, roof, tiles, along: !gable, edge: plain ? EDGE.NONE : EDGE.SIDES });
  if (plain) return;
  for (const s of [-1, 1]) b.quad(turned(-w, s * (run + over), eave), turned(w, s * (run + over), eave), turned(w, 0, top), turned(-w, 0, top), tiles, EDGE.ALL);
  for (const e of [-1, 1]) for (const s of [-1, 1]) b.beam(turned(e * w, s * run * 0.2, high + roof * 0.82), turned(e * w, -s * run * 0.14, high + roof + 0.13), 0.035, 0.035, STUFF.ROCK);
  for (const [turn, side, far] of [[0, wide, deep], [Math.PI, wide, deep], [Math.PI / 2, deep, wide], [-Math.PI / 2, deep, wide]]) { const wall = frameAt([x, y, z], a + turn); for (const u of [-0.36, 0.02, 0.38]) opening(b, wall, u * side, far / 2 - 0.006, 0, 0.018, high); }
  opening(b, at, wide * 0.14, deep / 2, 0.03, Math.min(0.15, wide * 0.26), Math.min(0.3, high * 0.66));
  opening(b, at, -wide * 0.24, deep / 2, high * 0.42, 0.11, high * 0.3, { stuff: lit ? STUFF.WINDOW : STUFF.DARK });
  if (gable) opening(b, at, 0, deep / 2, high + roof * 0.16, 0.09, roof * 0.3, { stuff: lit ? STUFF.WINDOW : STUFF.DARK });
  opening(b, frameAt([x, y, z], a + Math.PI), 0, deep / 2, high * 0.42, 0.11, high * 0.3, { stuff: STUFF.WINDOW });
}

/** Schornstein mit einer schmalen Rauchfahne, die nach Osten zieht. */
function hearth(b, [x, y, z], tall, rng) {
  b.box([x, y, z - 0.25], 0.3, 0.12, 0.12, 0.42, { stuff: STUFF.ROCK, edge: EDGE.SIDES });
  const sway = rng() * TAU, path = (t) => [x + t * t * tall * 0.75 + Math.sin(sway + t * 8) * 0.1 * t, y + Math.cos(sway + t * 7) * 0.07 * t, z + 0.16 + t * tall];
  for (const [from, to, r] of [[0, 0.46, 0.026], [0.5, 0.76, 0.036], [0.82, 1, 0.026]]) b.loft(Array.from({ length: 6 }, (_, i) => { // reißt nach oben ab
    const k = i / 5, [cx, cy, h] = path(from + (to - from) * k); return ring(5, 0.004 + r * Math.sin(Math.PI * (0.1 + k * 0.86)) * (0.8 + 0.4 * ((i * 3 + 1) % 2)), h, { cx, cy });
  }), { stuff: STUFF.STONE, edge: EDGE.NONE });
}

/** Große Halle am Becken: hohes, geschwungenes Dach in zwei Stufen, Vorbau auf Pfosten, Dachreiter. */
function greatHall(b, [x, y], a, plain) {
  const at = frameAt([x, y, DECK], a), W = 1.05, D = 0.52, H = 0.62, edge = plain ? EDGE.NONE : EDGE.ALL;
  b.box([x, y, DECK - 0.03], a, W * 2, D * 2, H, { stuff: STUFF.WALL, edge: plain ? EDGE.NONE : EDGE.SIDES });
  const line = [[D + 0.14, H - 0.1], [D * 0.55, H + 0.36], [0, H + 0.98]]; // Dach, unten flacher
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const [[v0, z0], [v1, z1]] = [line[k], line[k + 1]], w = W + 0.1; b.quad(at(-w, s * v0, z0), at(w, s * v0, z0), at(w, s * v1, z1), at(-w, s * v1, z1), STUFF.ROOF, edge); }
  for (const e of [-1, 1]) { b.quad(at(e * W, -D, H - 0.04), at(e * W, D, H - 0.04), at(e * W, D * 0.55, H + 0.35), at(e * W, -D * 0.55, H + 0.35), STUFF.WALL, EDGE.NONE).quad(at(e * W, -D * 0.55, H + 0.35), at(e * W, D * 0.55, H + 0.35), at(e * W, 0.01, H + 0.96), at(e * W, -0.01, H + 0.96), STUFF.WALL, EDGE.NONE); }
  // Vorbau zum Becken
  b.quad(at(-0.42, D + 0.42, 0.5), at(0, D + 0.42, 0.92), at(0, 0.1, 1.0), at(-0.42, D, 0.52), STUFF.ROOF, edge).quad(at(0.42, D + 0.42, 0.5), at(0, D + 0.42, 0.92), at(0, 0.1, 1.0), at(0.42, D, 0.52), STUFF.ROOF, edge);
  const [cx, cy, cz] = at(0, 0, H + 0.84); b.box([cx, cy, cz], a, 0.3, 0.3, 0.3, { stuff: STUFF.WALL, roof: 0.34, along: false, edge: EDGE.NONE });
  if (plain) return;
  for (const u of [-0.36, 0.36]) b.box(at(u, D + 0.36, 0), a, 0.07, 0.07, 0.56, { stuff: STUFF.ROCK, edge: EDGE.NONE });
  opening(b, at, 0, D, 0, 0.36, 0.46, { shape: "bogen" });
  for (const u of [-0.82, -0.55, 0.55, 0.82]) { opening(b, at, u, D, 0.18, 0.14, 0.3, { stuff: STUFF.WINDOW }); opening(b, frameAt([x, y, DECK], a + Math.PI), u, D, 0.2, 0.13, 0.26, { stuff: STUFF.WINDOW }); }
  for (const turn of [Math.PI / 2, -Math.PI / 2]) opening(b, frameAt([x, y, DECK], a + turn), 0, W, 0.62, 0.24, 0.36, { stuff: STUFF.WINDOW });
  for (const e of [-1, 1]) for (const s of [-1, 1]) b.beam(at(e * (W + 0.1), s * 0.13, H + 0.86), at(e * (W + 0.12), -s * 0.12, H + 1.2), 0.045, 0.045, STUFF.ROCK);
}

/** Wachturm aus Balken mit Umgang und Glocke. */
function lookout(b, [x, y], plain) {
  const sq = (w, z) => [[-w, -w], [w, -w], [w, w], [-w, w]].map(([u, v]) => [x + u, y + v, z]), edge = plain ? EDGE.NONE : EDGE.SIDES;
  b.loft([sq(0.27, DECK - 0.03), sq(0.2, 1.75)], { stuff: STUFF.WALL, edge }).loft([sq(0.32, 1.75), sq(0.32, 1.83)], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(sq(0.32, 1.83), STUFF.ROCK);
  if (plain) b.loft([sq(0.18, 1.8), sq(0.18, 2.2)], { stuff: STUFF.DARK, edge: EDGE.NONE });
  else {
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.box([x + u * 0.24, y + v * 0.24, 1.8], 0, 0.06, 0.06, 0.42, { stuff: STUFF.ROCK, edge: EDGE.NONE });
    b.loft([ring(6, 0.11, 1.95, { cx: x, cy: y }), ring(6, 0.03, 2.14, { cx: x, cy: y })], { stuff: STUFF.STONE, edge: EDGE.NONE });
    for (const a of [0, 1.57, 3.14, 4.71]) opening(b, frameAt([x, y, 0], a), 0, 0.235, 1.0, 0.1, 0.24, { stuff: a === 1.57 ? STUFF.WINDOW : STUFF.DARK });
    opening(b, frameAt([x, y, 0], Math.PI), 0, 0.27, DECK, 0.17, 0.32);
  }
  b.loft([sq(0.38, 2.18), sq(0.2, 2.5), sq(0.008, 3.0)], { stuff: STUFF.ROOF, edge });
}

/** Boot aus den gemeinsamen Bauteilen, auf den Wasserspiegel gesetzt. */
function afloat(b, x, y, a, long, o) { const first = b.data.length; ship(b, [x, y], a, long, o); for (let k = first; k < b.data.length; k += STRIDE) b.data[k + 2] += WATER - 0.03; }

export function buildLaketown(plain = false) {
  const b = new Solid(), rng = dice(2770);
  decks(b, plain);
  greatHall(b, [0.15, -1.75], Math.PI / 2, plain);
  lookout(b, [2.72, 0.35], plain);
  if (!plain) for (const [x, y] of [[-0.45, -1.98], [0.8, -1.6]]) hearth(b, [x, y, 1.35], 0.95, rng);
  const taken = [[-0.75, -1.75, 0.72], [0.15, -1.75, 0.72], [1.05, -1.75, 0.72], [2.72, 0.35, 0.36], [-3.0, 0.75, 0.42], [0.15, -0.8, 0.42]];
  let count = 0;
  // außen zwei Reihen, am Becken eine, dicht wie gewachsen
  for (const [t, turn, tall] of [[0.8, 0, 1], [0.2, Math.PI, 0.86], [0.5, 0, 1.12]]) for (let a = 0.02; a < TAU;) {
    const i = Math.floor((a / TAU) * PARTS) % PARTS, [x, y] = mix(inner(a), outer(a, JUT[i]), t), wide = 0.48 + rng() * 0.22, deep = 0.5 + rng() * 0.16, r = Math.max(wide, deep) * 0.52, step = 0.05;
    const nearCanal = [6, 9].some((k) => { const [p, q] = [inner(angleOf(k)), outer(angleOf(k), 0)], dx = q[0] - p[0], dy = q[1] - p[1], u = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - p[0] - dx * u, y - p[1] - dy * u) < r + 0.05; });
    if (CANAL.includes(i) || nearCanal || taken.some(([u, v, q]) => Math.hypot(u - x, v - y) < q + r * 0.94)) { a += step; continue; }
    taken.push([x, y, r * 0.94]);
    const look = Math.abs(x / 3.35) ** 3 > Math.abs(y / 3.75) ** 3 ? (x > 0 ? 0 : Math.PI) : (y > 0 ? Math.PI / 2 : -Math.PI / 2); // Fronten parallel zum Außenrand
    timber(b, [x, y], look + turn + (rng() - 0.5) * 0.16, wide, deep, (0.36 + rng() * 0.2) * tall, 0.42 + rng() * 0.16, { gable: rng() < 0.72, tiles: rng() < 0.24 ? STUFF.GREEN : STUFF.ROOF, plain, lit: rng() < 0.75 });
    if (!plain && t !== 0.5 && ++count % 4 === 1) hearth(b, [x, y, DECK + 0.98 * tall], 0.6 + rng() * 0.35, rng);
    a += step;
  }
  // Marktstege: Treppen zum Wasser, Kisten und Fässer
  if (!plain) {
    for (const [x, y, dx, dy] of [[POOL[0] - 1.27, POOL[1], 1, 0], [POOL[0] + 0.45, POOL[1] - 0.97, 0, 1]]) steps(b, [x + dx * 0.34, y + dy * 0.34, WATER - 0.06], [x, y, DECK], 0.34, { n: 5, stuff: STUFF.ROCK });
    for (const [a, t] of [[0.25, 0.1], [0.5, 0.09], [2.4, 0.08], [2.75, 0.1], [3.7, 0.09], [5.5, 0.1], [5.75, 0.08]]) { const [x, y] = mix(inner(a), outer(a), t); b.loft([ring(6, 0.055, DECK, { cx: x, cy: y }), ring(6, 0.065, DECK + 0.07, { cx: x, cy: y }), ring(6, 0.05, DECK + 0.14, { cx: x, cy: y })], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(ring(6, 0.05, DECK + 0.14, { cx: x, cy: y }), STUFF.ROCK); b.box([x + 0.15, y + 0.04, DECK], a, 0.12, 0.1, 0.1, { stuff: STUFF.WALL, edge: EDGE.NONE }); }
  }
  // Übergang über die Einfahrt, hoch genug für ein Boot
  const [w, e] = [mix(inner(angleOf(9)), outer(angleOf(9)), 0.62), mix(inner(angleOf(6)), outer(angleOf(6)), 0.62)], mid = mix(w, e, 0.5);
  jetty(b, [...w, DECK], [...mid, DECK + 0.34], { wide: 0.3, low: DECK - 0.1, plain }); jetty(b, [...mid, DECK + 0.34], [...e, DECK], { wide: 0.3, low: DECK - 0.1, plain });
  // langer Steg zum Westufer mit Torhaus, die Pfähle stehen im Wasser
  jetty(b, [-3.1, 0.75, DECK], [-7.3, 0.95, DECK], { wide: 0.46, low: LOW, plain }); jetty(b, [-7.3, 0.95, DECK], [-8.5, 1.0, 0.03], { wide: 0.5, low: -0.2, plain });
  for (const s of [-1, 1]) b.box([-3.75, 0.78 + s * 0.27, LOW], 0, 0.12, 0.34, 1.6, { stuff: STUFF.WALL, edge: EDGE.NONE });
  b.box([-3.75, 0.78, 0.76], 0, 0.7, 0.42, 0.16, { stuff: STUFF.WALL, roof: 0.34, along: false, edge: plain ? EDGE.NONE : EDGE.SIDES });
  // Boote
  afloat(b, 0.0, 0.75, 0.35, 0.95);
  afloat(b, 4.0, -1.3, 1.45, 0.95);
  if (!plain) { afloat(b, 0.62, 0.2, -0.5, 0.6); afloat(b, -0.55, 0.28, 1.2, 0.55); afloat(b, 0.35, 3.4, 1.7, 0.85); afloat(b, -3.95, -0.7, 1.7, 0.7); afloat(b, -3.85, 2.2, 1.35, 0.62); afloat(b, 3.95, 1.9, 1.75, 0.7); }
  return b;
}

/** Verkohlte Pfähle und Balken der Stadt, die der Drache verbrannte. */
export function buildOldPiles(plain = false) {
  const b = new Solid(), rng = dice(2941), spots = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) if (rng() < 0.72) spots.push([-2.3 + i * 0.78 + (rng() - 0.5) * 0.3, j * 0.72 - 0.9 + (rng() - 0.5) * 0.3, rng()]);
  spots.forEach(([x, y, h], i) => {
    if (plain && i % 2) return;
    const top = WATER + 0.14 + h * h * 0.62, lean = (rng() - 0.5) * 0.24, r = 0.055 + rng() * 0.03;
    b.loft([ring(5, r * 1.1, LOW, { cx: x, cy: y }), ring(5, r, WATER + (top - WATER) * 0.6, { cx: x + lean * 0.4, cy: y }), ring(5, r * 0.25, top, { cx: x + lean, cy: y + lean * 0.4 })], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  });
  if (!plain) for (const [p, q] of [[1, 2], [8, 9], [10, 11], [14, 15]]) if (spots[q] && Math.hypot(spots[p][0] - spots[q][0], spots[p][1] - spots[q][1]) < 1.1) b.beam([spots[p][0], spots[p][1], WATER + 0.1], [spots[q][0], spots[q][1], WATER - 0.04], 0.08, 0.07, STUFF.ROCK);
  return b;
}
