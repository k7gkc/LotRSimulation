/**
 * Minas Morgul als Körper (solid_morgul.js): einst Minas Ithil, die Festung des Mondes, heute leer und verdorben. Drei Mauerringe
 * steigen auf einem Felssitz zum Schattengebirge an, oben steht der Turm, dessen Haupt gegen den Schaft verdreht ist. Alle Fenster
 * sind schwarz. Vor dem Tor windet sich die Straße zur Brücke über den Morgulduin hinab. Maße: 1 = 0,36 Daten-Pixel.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { SITES } from "./solid_sites.js";

const TAU = Math.PI * 2, { gate: GATE } = SITES["Minas Morgul"];
const UP = -1.0; // dorthin steigt der Berg an, Nordosten
/** Ringe von unten nach oben: Halbmesser, Versatz zum Berg, Fuß, Boden dahinter, Ecken. */
const RINGS = [[15.8, 0.4, 5.6, 9, 13], [11, 2.9, 8.6, 12.4, 11], [6.6, 5, 12, 15.4, 9]], TOWER = 5.5;
const off = (d) => [Math.cos(UP) * d, Math.sin(UP) * d];
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const spot = (a, r, d = 0, side = 0) => { const [x, y] = off(d); return [x + Math.cos(a) * r - Math.sin(a) * side, y + Math.sin(a) * r + Math.cos(a) * side]; };

/** Dunkle Öffnung auf einer Wand: Mitte (x, y) unten, Blick nach a, spitz zulaufend. */
function hole(b, [x, y], z, a, wide, high, stuff = STUFF.DARK) {
  const at = (u, h) => [x - Math.sin(a) * u, y + Math.cos(a) * u, z + h], w = wide / 2;
  b.quad(at(-w, 0), at(w, 0), at(w, high * 0.62), at(-w, high * 0.62), stuff, EDGE.NONE).quad(at(-w, high * 0.62), at(w, high * 0.62), at(w * 0.08, high), at(-w * 0.08, high), stuff, EDGE.NONE);
}

/** Ein Zahn: leicht nach innen gebogen, spitz. */
function fang(b, [x, y], z, a, wide, high, bend = 0.25) {
  const at = (k, h, q) => ring(4, wide * k, z + h, { cx: x - Math.cos(a) * q, cy: y - Math.sin(a) * q, rot: a });
  b.loft([at(1, 0, 0), at(0.8, high * 0.5, high * bend * 0.3), at(0.06, high, high * bend)], { edge: EDGE.NONE });
}

/** Schlanker Mauerturm mit leerem Kranz. broken: oben abgebrochen. */
function turret(b, p, z0, z1, r, rng, { broken = false, a = 0 } = {}) {
  const n = 8, at = (q, z) => ring(n, q, z, { cx: p[0], cy: p[1], rot: a });
  if (broken) {
    const jag = at(r * 0.92, 0).map(([x, y], i) => [x, y, z1 - 0.4 + Math.cos(i * 0.785 + a * 5) * 1.1 + rng() * 0.4]);
    b.loft([at(r * 1.15, z0), at(r, z1 - 2), jag], { edge: EDGE.NONE }).loft([jag, jag.map(([x, y, z]) => [p[0] + (x - p[0]) * 0.65, p[1] + (y - p[1]) * 0.65, z - 0.1]), at(r * 0.6, z1 - 2)], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(at(r * 0.6, z1 - 2), STUFF.DARK);
    return;
  }
  b.loft([at(r * 1.15, z0), at(r * 0.9, z1), at(r * 1.25, z1 + r * 0.6), at(r * 1.25, z1 + r)], { edge: EDGE.ENDS }).cap(at(r * 1.25, z1 + r * 0.8), STUFF.DARK);
  if (!b.plain) for (let i = 0; i < 4; i++) { const c = a + (i / 4) * TAU; fang(b, [p[0] + Math.cos(c) * r * 1.1, p[1] + Math.sin(c) * r * 1.1], z1 + r * 0.9, c, r * 0.34, r * 1.5); }
  hole(b, [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r], z1 - 1.5, a, r * 0.5, 1.1);
}

/** Leeres Haus: hoch und schmal, schwarze Fensterhöhlen, oft ohne Dach. */
function house(b, p, z, a, wide, deep, high, rng) {
  if (rng() < 0.45) b.box([...p, z], a, wide, deep, high, { roof: 0.55 + rng() * 0.3, along: rng() < 0.6, edge: EDGE.NONE });
  else {
    const c = Math.cos(a), s = Math.sin(a), foot = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [p[0] + (c * v * deep - s * u * wide) / 2, p[1] + (s * v * deep + c * u * wide) / 2]), tall = foot.map(() => high * (0.62 + rng() * 0.5));
    const rim = foot.map(([x, y], i) => [x, y, z + tall[i]]), mid = [...p, z + high * 0.3];
    b.loft([foot.map(([x, y]) => [x, y, z]), rim], { edge: EDGE.NONE });
    b.loft([rim, foot.map(([x, y]) => [...lerp3([x, y, 0], [...p, 0], 0.22).slice(0, 2), z + high * 0.3])], { stuff: STUFF.WALL, edge: EDGE.NONE }).quad(...foot.map(([x, y]) => [...lerp3([x, y, 0], mid, 0.2).slice(0, 2), z + high * 0.3]), STUFF.DARK, EDGE.NONE);
  }
  for (const u of wide > 1.7 ? [-0.36, 0.36] : [0]) if (rng() < 0.85) hole(b, [p[0] + Math.cos(a) * (deep / 2 + 0.04) - Math.sin(a) * u, p[1] + Math.sin(a) * (deep / 2 + 0.04) + Math.cos(a) * u], z + high * 0.36, a, 0.3, 0.6);
}

/** Verdorbene Steinfigur am Brückenkopf, halb Mensch, halb Tier. */
function figure(b, [x, y], z, a) {
  const c = Math.cos(a), s = Math.sin(a), at = (r, h, fwd = 0, n = 6) => ring(n, r, z + h, { cx: x + c * fwd, cy: y + s * fwd, rot: a });
  b.loft([at(0.62, -0.6), at(0.62, 0.55)], { edge: EDGE.ENDS }).cap(at(0.62, 0.55));
  b.loft([at(0.46, 0.55), at(0.4, 1.1), at(0.5, 1.6, 0.12), at(0.2, 1.95, 0.3), at(0.27, 2.2, 0.42), at(0.04, 2.45, 0.6)], { edge: EDGE.NONE });
  for (const t of [-1, 1]) b.beam([x - s * 0.36 * t, y + c * 0.36 * t, z + 1.45], [x - s * 0.62 * t - c * 0.3, y + c * 0.62 * t - s * 0.3, z + 2.3], 0.16, 0.12, STUFF.STONE); // Flügelstümpfe
}

/** plain: ruhige Fassung für weiter weg. */
export function buildMorgul(plain = false) {
  const b = Object.assign(new Solid(), { plain }), rng = mulberry32(2002);

  // Felssitz: zum Tal ein zerklüfteter Absturz, zum Berg hin hoch und breit
  const M = 76, rib = Array.from({ length: M }, (_, i) => { const u = (i / M) * TAU; return 0.8 * Math.sin(u * 7 + 0.6) + 0.55 * Math.sin(u * 16 + 2) + (rng() - 0.5) * 1.1; });
  const rock = (r, z, wild, lift = 0) => ring(M, 1, 0).map(([x, y], i) => {
    const a = (i / M) * TAU, up = Math.max(0, Math.cos(a - UP)), q = r + up * lift * 1.1 + (rib[i] + (rng() - 0.5) * 0.7) * wild;
    return [x * q, y * q, z + up * lift + (rng() - 0.5) * wild * 0.6];
  });
  const seat = [rock(23.6, -1.8, 1.9), rock(21.2, 0.9, 1.5, 0.6), rock(20.4, 2.9, 0.9, 1.4), rock(19.2, 3.3, 1.2, 2), rock(18.3, 5.5, 0.5, 2.6), rock(16.6, 6.1, 0.15, 2.6)];
  b.loft(seat, { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(seat.at(-1), STUFF.ROCK);
  for (const [a, r, w, h] of [[UP - 0.75, 17.6, 3, 11], [UP - 0.2, 18.4, 3.8, 14.5], [UP + 0.42, 18, 3.4, 12], [UP + 0.95, 17.6, 2.6, 8.5]]) { // Felszacken im Rücken
    const [cx, cy] = spot(a, r), at = (k, z) => ring(9, w * k, z, { cx: cx - Math.cos(UP) * (1 - k) * 0.6, cy, rot: a }).map(([x, y, q], i) => [x + Math.sin(i * 2.4 + a * 9) * w * 0.14 * k, y + Math.cos(i * 1.7 + a * 5) * w * 0.14 * k, q + Math.sin(i * 3.1 + a) * h * 0.04]);
    b.loft([at(1.25, -1), at(0.95, h * 0.4), at(0.62, h * 0.66), at(0.32, h * 0.86), at(0.04, h)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  }

  // Mauerringe: vieleckig, geböscht, oben spitze Zähne statt Zinnen, manche ausgebrochen
  const gates = [GATE, GATE - 0.75, GATE + 0.6];
  RINGS.forEach(([r, d, foot, floor, n], i) => {
    const [cx, cy] = off(d), rot = gates[i] + Math.PI / n, at = (q, z) => ring(n, q / Math.cos(Math.PI / n), z, { cx, cy, rot }), top = floor + 1.3; // die Mitte einer Seite schaut zum Tor
    b.loft([at(r + 0.9, foot - 0.8), at(r + 0.25, foot + (floor - foot) * 0.55), at(r, floor + 0.3), at(r + 0.3, floor + 0.55), at(r + 0.3, top)], { edge: EDGE.ALL });
    b.loft([at(r + 0.3, top), at(r - 0.35, top), at(r - 0.35, floor)], { edge: EDGE.NONE }).cap(at(r - 0.3, floor), STUFF.WALL);
    const face = (k, u) => { const [p, q] = [at(r, 0)[k], at(r, 0)[(k + 1) % n]]; return lerp3(p, q, u); }, wide = 2 * r * Math.tan(Math.PI / n);
    for (let k = 0; k < n; k++) {
      const a = rot + ((k + 0.5) / n) * TAU, many = Math.max(3, Math.round(wide / (plain ? 2.6 : 1.35)));
      for (let t = 0; t < many; t++) { if (rng() < 0.14) continue; const p = face(k, (t + 0.5) / many); fang(b, p, top - 0.05, a, plain ? 0.62 : 0.4, 0.95 + rng() * 0.45, 0.12); }
      if (!plain && apart(a, gates[i]) > 0.1) for (const u of [0.32, 0.68]) if (rng() < 0.75) { const p = face(k, u); hole(b, [p[0] + Math.cos(a) * 0.3, p[1] + Math.sin(a) * 0.3], floor - 1.5, a, 0.3, 0.95); }
      const c = rot + (k / n) * TAU, [x, y] = at(r + 0.15, 0)[k];
      if (k % 2 === 0 || k === n - 1) turret(b, [x, y], foot - 0.6, floor + [3, 3.6, 2.6][i] + rng() * 0.9, [1.05, 0.92, 0.75][i], rng, { broken: (k * 7 + i * 3) % 5 === 1, a: c });
    }
  });

  // Das Tor: ein schwarzer Schlund im äußersten Ring, Zähne von oben, zwei gekrümmte Wangen
  const [, , gz] = RINGS[0], front = RINGS[0][0] + 0.95;
  b.box([...spot(GATE, front - 1.1), gz - 0.6], GATE, 5.2, 2.6, 6.9, { edge: EDGE.ALL });
  hole(b, spot(GATE, front + 0.24), gz + 0.6, GATE, 3.1, 5.2);
  for (const u of [-1, -0.36, 0.36, 1]) { const p = spot(GATE, front + 0.3, 0, u), h = 3.75 - Math.abs(u) * 0.8, at = (s, z) => [p[0] - Math.sin(GATE) * s, p[1] + Math.cos(GATE) * s, gz + z]; b.quad(at(-0.05, h), at(0.05, h), at(0.24, h + 1.15), at(-0.24, h + 1.15), STUFF.STONE, EDGE.NONE); }
  for (const s of [-1, 1]) {
    turret(b, spot(GATE, front - 0.6, 0, s * 3.4), gz - 1.6, gz + 6.8, 1.3, rng, { a: GATE });
    b.fin([[front - 0.2, gz - 0.8], [front + 1.5, gz - 0.8], [front + 1.1, gz + 2.6], [front + 0.2, gz + 5]], GATE, 0.7, { cx: -Math.sin(GATE) * s * 2.15, cy: Math.cos(GATE) * s * 2.15 });
  }
  RINGS.slice(1).forEach(([r, d, foot], i) => { const a = gates[i + 1]; b.box([...spot(a, r + 0.2, d), foot - 0.6], a, 2.6, 1.6, 5.6, { edge: EDGE.ALL }); hole(b, spot(a, r + 1.05, d), foot + 0.55, a, 1.4, 2.6); });

  // Häuser zwischen den Ringen, nach Westen und Süden dicht, zum Berg hin wird es eng
  for (let i = 0; i < 2; i++) {
    const [r, d, , z] = RINGS[i], [r1, d1] = RINGS[i + 1], [ox, oy] = off(d1 - d);
    for (let a = 0; a < TAU - 0.08;) {
      const inner = Math.max(...[0].map(() => { const c = Math.cos(a) * ox + Math.sin(a) * oy; return c + Math.sqrt(Math.max(0, c * c - (ox * ox + oy * oy) + (r1 + 1.3) ** 2)); })), room = r - 1 - inner; // so weit reicht hier der nächste Ring
      const wide = 1.4 + rng() * 0.9, rows = room > 4.2 ? 2 : room > 1.5 ? 1 : 0, mid = inner + room / 2, c = a + wide / 2 / mid;
      a += (wide + (rng() < 0.25 ? 0.8 : 0.22)) / mid;
      for (let q = 0; q < rows; q++) {
        const deep = Math.min(2.4, room / rows - 0.35), at = inner + (room / rows) * (q + 0.5);
        if (apart(c, gates[i]) * at < 1.7 || apart(c, gates[i + 1]) * at < 1.5 || rng() < 0.08) continue;
        house(b, spot(c, at, d), z, c, wide * (at / mid) * 0.95, deep, 1.7 + rng() * 1.5 - q * -0.3, rng);
      }
    }
  }

  // Der Turm: hell und schlank, der Schaft leicht gewunden, das Haupt sitzt verdreht darauf
  const [tx, ty] = off(TOWER), N = 10, FLOOR = RINGS[2][3];
  const t = (r, z, twist = 0, flute = 0) => ring(N, r, z, { cx: tx, cy: ty, rot: GATE + Math.PI / N + twist, flute });
  b.loft([t(3.9, FLOOR), t(3.5, FLOOR + 1.4), t(2.75, FLOOR + 2.2)], { edge: EDGE.ALL });
  for (let k = 0; k < 5; k++) { const a = GATE + Math.PI / N + (k / 5) * TAU; b.fin([[4.5, FLOOR], [4.3, FLOOR + 2.4], [2.6, FLOOR + 6.4], [2, FLOOR + 6.4], [2, FLOOR]], a, 0.55, { cx: tx, cy: ty }); }
  const shaft = [[2.75, 0], [2.45, 0.02], [2.25, 0.05], [2.1, 0.1], [2, 0.17]], tall = 12.2, base = FLOOR + 2.2;
  b.loft(shaft.map(([r, w], k) => t(r, base + (k / 4) * tall, w)), { edge: EDGE.ALL, each: ({ k, i, at, angle }) => { // ungezählte schwarze Löcher, die nach innen schauen
    if (plain ? (i + k) % 3 : rng() > 0.62) return;
    const v = 0.2 + rng() * 0.35, q = (u, w) => at(u, w, 0.06); b.quad(q(0.36, v), q(0.64, v), q(0.6, v + 0.3), q(0.4, v + 0.3), STUFF.DARK, EDGE.NONE); void angle;
  } });
  const neck = base + tall, H = 0.31; // so weit ist das Haupt gegen den Schaft verdreht
  b.loft([t(2, neck, 0.17), t(1.72, neck + 0.45, 0.2), t(1.72, neck + 0.75, H)], { edge: EDGE.ENDS });
  b.loft([t(1.72, neck + 0.75, H), t(2.95, neck + 1.7, H, 0.06), t(3.15, neck + 3.6, H + 0.05, 0.06), t(2.75, neck + 4.7, H + 0.1, 0.06), t(2.95, neck + 5, H + 0.1), t(2.95, neck + 5.4, H + 0.1)], { edge: EDGE.ALL }).cap(t(2.6, neck + 5.1, H + 0.1), STUFF.DARK);
  for (let k = 0; k < 5; k++) { const a = GATE + H + 0.05 + (k / 5) * TAU; for (const s of [-1, 1]) hole(b, [tx + Math.cos(a + s * 0.27) * 3.06, ty + Math.sin(a + s * 0.27) * 3.06], neck + 2.35, a + s * 0.27, 0.95, 1.6); } // Höhlen wie Augen
  for (let k = 0; k < N; k++) { const a = GATE + H + 0.1 + ((k + 0.5) / N) * TAU; fang(b, [tx + Math.cos(a) * 2.6, ty + Math.sin(a) * 2.6], neck + 5.3, a, 0.52, k % 2 ? 1.7 : 2.9, 0.3); }

  // Der Aufgang windet sich vom Tor zur Brücke hinab
  const [bx, by] = [-7.4, 21.2], g = spot(GATE, front + 0.3), way = [[...g, gz + 0.35], [...spot(GATE, front + 2.2), gz], [-9.8, 18.5, 4.4], [-13.2, 17.9, 3.2], [-14.6, 19.3, 2.3], [-13.4, 20.8, 1.5], [-10, 21, 0.8], [bx, by, 0.42]], half = 0.8;
  const side = way.map((p, i) => { const q = way[Math.max(0, i - 1)], r = way[Math.min(way.length - 1, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; });
  const edgeAt = (i, s, z, w = half) => [way[i][0] + side[i][0] * s * w, way[i][1] + side[i][1] * s * w, z];
  for (let i = 0; i + 1 < way.length; i++) {
    const [z0, z1] = [way[i][2], way[i + 1][2]];
    b.quad(edgeAt(i, -1, z0), edgeAt(i + 1, -1, z1), edgeAt(i + 1, 1, z1), edgeAt(i, 1, z0), STUFF.WALL, EDGE.NONE);
    for (const s of [-1, 1]) { // Damm aus Fels, oben eine niedrige Mauer
      b.quad(edgeAt(i, s, -1.2, half + 0.7 + z0 * 0.18 + rng() * 0.3), edgeAt(i + 1, s, -1.2, half + 0.7 + z1 * 0.18), edgeAt(i + 1, s, z1), edgeAt(i, s, z0), STUFF.ROCK, EDGE.NONE);
      b.quad(edgeAt(i, s, z0 - 0.1), edgeAt(i + 1, s, z1 - 0.1), edgeAt(i + 1, s, z1 + 0.24), edgeAt(i, s, z0 + 0.24), STUFF.STONE, EDGE.NONE);
    }
  }
  // Die weiße Brücke: ein Bogen über dem Bach
  const far = 32.4, S = plain ? 6 : 12, deck = (u) => 0.42 + Math.sin(u * Math.PI) * 1.15, low = (u) => Math.max(-0.6, deck(u) - 0.45 - Math.pow(Math.abs(u * 2 - 1), 2.4) * 1.7), p = (u, s, z) => [bx + s * 1.15 + u * 0.9, by + (far - by) * u, z];
  for (let i = 0; i < S; i++) {
    const [u, v] = [i / S, (i + 1) / S];
    b.quad(p(u, -1, deck(u)), p(v, -1, deck(v)), p(v, 1, deck(v)), p(u, 1, deck(u)), STUFF.WALL, EDGE.NONE).quad(p(u, -1, low(u)), p(v, -1, low(v)), p(v, 1, low(v)), p(u, 1, low(u)), STUFF.DARK, EDGE.NONE);
    for (const s of [-1, 1]) b.quad(p(u, s, low(u)), p(v, s, low(v)), p(v, s, deck(v) + 0.42), p(u, s, deck(u) + 0.42), STUFF.STONE, EDGE.NONE).quad(p(u, s, deck(u) + 0.42), p(v, s, deck(v) + 0.42), p(v, s * 0.84, deck(v) + 0.42), p(u, s * 0.84, deck(u) + 0.42), STUFF.STONE, EDGE.NONE);
  }
  for (const u of [-0.03, 1.03]) for (const s of [-1.5, 1.5]) { const [x, y] = p(u, s, 0); figure(b, [x, y], 0.3, s > 0 ? Math.PI : 0); }

  // Bleiche Blumen auf den Wiesen am Bach
  for (let k = 0; !plain && k < 300; k++) {
    const x = -24 + rng() * 44, y = 21.8 + rng() * 11, bed = Math.sin(x * 0.7) + Math.sin(x * 0.31 + y * 0.9);
    if (bed < 0.25 || Math.abs(x + 7) < 2.6 || Math.hypot(x, y) < 21.6 || Math.abs(y - brookAt(x)) < 1.3) continue;
    const r = 0.13 + rng() * 0.12, h = 0.28 + rng() * 0.25; b.cap(ring(5, r, h, { cx: x, cy: y, rot: rng() * 3 }), STUFF.GREEN);
  }
  return b;
}
const { at: AT, scale: K, brook: BROOK } = SITES["Minas Morgul"];
/** Lage des Bachs vor der Stadt in den Maßen des Körpers. */
function brookAt(x) {
  const X = AT[0] + x * K, i = Math.max(1, BROOK.findIndex(([a]) => a <= X)), [a, c] = [BROOK[i - 1], BROOK[i]];
  return (a[1] + ((c[1] - a[1]) * (X - a[0])) / (c[0] - a[0] || 1) - AT[1]) / K;
}
