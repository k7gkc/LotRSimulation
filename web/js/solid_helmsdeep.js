/**
 * Helms Klamm als Körper (solid_helmsdeep.js). Im Gelände liegt hier eine Kerbe zwischen zwei Felsstöcken, sie öffnet sich nach
 * Nordnordosten. Der Körper macht daraus die Klamm: Steilwände zu beiden Seiten, hinten der Fels über den Grotten. Vom westlichen
 * Stock springt der Hornfels vor, er trägt die Hornburg. Quer über die Öffnung steht der Klammwall, weiter draußen Helms Damm.
 * Den Boden der Klamm und den Bach zeigt die Karte selbst, der Körper lässt beides frei.
 * Maße in Daten-Pixeln um den Ort aus solid_sites.js, Höhen über der Ebene.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STRIDE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";
import { rock, shrub, walkLine } from "./solid_harbour.js";
import { DEEP, SITES } from "./solid_sites.js";

const TAU = Math.PI * 2, { at: AT } = SITES["Helm's Deep"];
const here = (list) => list.map(([x, y, ...z]) => [x - AT[0], y - AT[1], ...z]);
const clamp = (t) => Math.max(0, Math.min(1, t)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const BURG = here([[3564.1, 1641.9]])[0], TOP = 2.4; // Mitte der Hornburg und Höhe des Hornfelsens
const GATE = -1.85, ROCK_R = 3.05, OUTER = 2.55;
const WALL_LINE = here([[3566.2, 1642.5], [3568, 1642.75], [3570.2, 1643.05], [3572.6, 1643.45], [3575.6, 1644.1]]), WALL_TOP = 1.95, THICK = 0.72;
const DIKE = here([[3561.6, 1632.3], [3565, 1631.7], [3569, 1631.9], [3573.4, 1632.9], [3577.4, 1634.8], [3581, 1637.6], [3583.4, 1640.6], [3584.4, 1643.2]]);
const CAVE = here([[3573.3, 1647.3, 0.45]])[0], CAVE_DIR = 2.28; // Blick aus dem Berg nach Südwesten

const spot = ([cx, cy], a, r, side = 0) => [cx + Math.cos(a) * r - Math.sin(a) * side, cy + Math.sin(a) * r + Math.cos(a) * side];
/** Dunkler Bogen auf einer Wand: Mitte p am Boden z, Blick nach a. */
function arch(b, [x, y], z, a, wide, tall, stuff = STUFF.DARK) {
  const w = wide / 2, shape = [[-w, 0], [w, 0], [w, tall * 0.6], [w * 0.62, tall * 0.88], [0, tall], [-w * 0.62, tall * 0.88], [-w, tall * 0.6]].map(([u, h]) => [x - Math.sin(a) * u, y + Math.cos(a) * u, z + h]);
  for (let i = 1; i + 1 < shape.length; i++) b.quad(shape[0], shape[i], shape[i + 1], lerp3(shape[0], shape[i + 1], 0.01), stuff, EDGE.NONE);
}
const slit = (b, [x, y], z, a, w, h) => b.quad(...[[-w, 0], [w, 0], [w, h], [-w, h]].map(([u, v]) => [x - Math.sin(a) * u, y + Math.cos(a) * u, z + v]), STUFF.WINDOW, EDGE.NONE);

/** Rundturm mit auskragendem Zinnenkranz. */
function tower(b, [cx, cy], z0, z1, r, { n = 14, merlon = 7 } = {}) {
  const at = (q, z) => ring(n, q, z, { cx, cy }), from = b.data.length;
  b.loft([at(r * 1.14, z0), at(r, z0 + (z1 - z0) * 0.25), at(r * 0.98, z1 - 0.12), at(r * 1.07, z1), at(r * 1.07, z1 + 0.16)], { edge: EDGE.ENDS });
  softShade(b, from, ([x, y]) => [x - cx, y - cy]);
  b.loft([at(r * 1.07, z1 + 0.16), at(r * 0.85, z1 + 0.16), at(r * 0.85, z1 + 0.04)], { edge: EDGE.NONE }).cap(at(r * 0.85, z1 + 0.04), STUFF.WALL);
  for (let i = 0; i < merlon; i++) { const a = (i / merlon) * TAU; b.box([cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r * 0.96, z1 + 0.16], a, (r * 3.9) / merlon, r * 0.22, 0.12, { edge: EDGE.NONE }); }
}

/** Eckpunkte der beiden Mauerringe um die Mitte der Burg: Richtung, Abstand. Sie folgen der Felskante, eine Seite schaut zum Tor. */
const OUTER_PLAN = [[-0.36, 2.55], [0.36, 2.55], [1.05, 2.72], [1.75, 2.4], [2.45, 2.7], [3.2, 2.45], [3.95, 2.78], [4.75, 2.5], [5.35, 2.62]].map(([a, r]) => [a + GATE, r]);
const INNER_PLAN = [[0.55, 1.55], [1.75, 1.62], [2.7, 1.82], [3.75, 1.86], [4.7, 1.6], [5.65, 1.55]].map(([a, r]) => [a + GATE, r]);

/** Mauerring mit Ecken: Brustwehr, Zinnen, Wehrgang. */
function curtain(b, plan, z0, z1) {
  const at = (q, z) => plan.map(([a, r]) => [...spot(BURG, a, r + q), z]), from = b.data.length;
  b.loft([at(0.16, z0), at(0.02, z0 + 0.45), at(0, z1), at(0.05, z1 + 0.04), at(0.05, z1 + 0.18)], { edge: EDGE.ALL });
  softShade(b, from, ([x, y]) => [x - BURG[0], y - BURG[1]]);
  b.loft([at(0.05, z1 + 0.18), at(-0.09, z1 + 0.18), at(-0.09, z1), at(-0.4, z1), at(-0.4, z0)], { edge: EDGE.NONE });
  const top = at(-0.02, z1 + 0.18);
  top.forEach((p, i) => {
    const q = top[(i + 1) % top.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 0.4), a = Math.atan2(p[0] - q[0], q[1] - p[1]);
    for (let k = 0; k < n; k++) b.box(lerp3(p, q, (k + 0.5) / n), a, 0.23, 0.13, 0.13, { edge: EDGE.NONE });
  });
}

/**
 * Glatte Quadermauern im Schatten: Der Zeichner legt dort Federstriche, die auf einer niedrigen, langen Mauer wie Bretter aussehen.
 * Deshalb rückt die Richtung der Flächen ab Stelle from so weit zum Himmelslicht, dass kaum noch gestrichelt wird.
 */
function softShade(b, from, outward) {
  const L = [-0.803, 0.201, 0.562], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  for (let o = from; o < b.data.length; o += STRIDE) {
    let n = b.data.slice(o + 3, o + 6);
    const out = outward(b.data.slice(o, o + 3));
    if (n[0] * out[0] + n[1] * out[1] < 0) n = n.map((v) => -v);
    const aim = 0.225 + 0.05 * dot(n, L);
    let lo = 0, hi = 3;
    if (dot(n, L) < aim) { for (let k = 0; k < 14; k++) { const t = (lo + hi) / 2, m = n.map((v, i) => v + L[i] * t); if (dot(m, L) / Math.hypot(...m) < aim) lo = t; else hi = t; } const m = n.map((v, i) => v + L[i] * hi), l = Math.hypot(...m); n = m.map((v) => v / l); }
    for (let i = 0; i < 3; i++) b.data[o + 3 + i] = n[i];
  }
}

/** Ecken eines Linienzugs im Raum abrunden, die Enden bleiben. */
const rounded = (line) => [line[0], ...line.slice(1).flatMap((p, i) => [lerp3(line[i], p, 0.25), lerp3(line[i], p, 0.75)]), line.at(-1)];

/** Hornfels und Hornburg: außen ein Ring auf der Felskante, innen der höhere Ring mit Hof, Halle und Turm. */
function hornburg(b, rng) {
  const N = 40, wild = Array.from({ length: N }, () => rng() - 0.5), [cx, cy] = BURG;
  const level = (r, z, k, j) => Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU, q = r + wild[(i + j) % N] * k + wild[(i * 3 + j) % N] * k * 0.5; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.97, z + (z > 0.3 && z < TOP - 0.05 ? wild[(i + 5 * j) % N] * 0.35 : 0)]; });
  b.loft([level(ROCK_R + 0.75, 0, 0.7, 0), level(ROCK_R + 0.38, 0.55, 0.6, 1), level(ROCK_R + 0.3, 0.8, 0.5, 1), level(ROCK_R + 0.08, 1.6, 0.42, 2), level(ROCK_R, 1.8, 0.32, 2), level(ROCK_R - 0.14, TOP, 0.14, 3)], { stuff: STUFF.ROCK, edge: EDGE.NONE }).cap(level(ROCK_R - 0.14, TOP, 0.14, 3), STUFF.ROCK);
  curtain(b, OUTER_PLAN, TOP - 0.3, TOP + 0.82); curtain(b, INNER_PLAN, TOP - 0.1, TOP + 1.42);
  b.cap(ring(28, OUTER - 0.3, TOP + 0.04, { cx, cy }), STUFF.WALL);
  // Großes Tor: zwei Türme, Torhaus, dunkler Bogen
  for (const s of [-1, 1]) tower(b, spot(BURG, GATE, OUTER + 0.02, s * 0.62), TOP - 0.7, TOP + 1.18, 0.33, { merlon: 6 });
  b.box([...spot(BURG, GATE, OUTER), TOP - 0.3], GATE, 0.8, 0.5, 1.4, { edge: EDGE.ALL });
  arch(b, spot(BURG, GATE, OUTER + 0.27), TOP - 0.02, GATE, 0.5, 0.78);
  // Tor des inneren Rings versetzt, niemand läuft geradeaus durch
  const turn = GATE + 1.15;
  b.box([...spot(BURG, turn, 1.38), TOP], turn, 0.66, 0.5, 1.52, { edge: EDGE.ALL }); arch(b, spot(BURG, turn, 1.65), TOP + 0.04, turn, 0.36, 0.6);
  // Kleine Türme im äußeren Ring
  for (const i of [2, 4, 6, 7]) tower(b, spot(BURG, OUTER_PLAN[i][0], OUTER_PLAN[i][1] - 0.05), TOP - 0.6, TOP + 1.1, 0.33, { merlon: 6 });
  // Der hohe Turm steht hinten am Berg, die Halle davor im Hof
  const keep = spot(BURG, 2.5, 0.62), at = (r, z) => ring(18, r, z, { cx: keep[0], cy: keep[1] });
  b.loft([at(0.92, TOP), at(0.78, TOP + 0.5), at(0.74, TOP + 1.9), at(0.78, TOP + 1.94), at(0.78, TOP + 2.02), at(0.72, TOP + 2.06)], { edge: EDGE.ENDS });
  tower(b, keep, TOP + 2, TOP + 3.75, 0.7, { n: 18, merlon: 9 });
  const [hx, hy] = keep; // Treppenturm an der Seite, er überragt die Plattform. Hier hängt das Horn Helms
  tower(b, [hx - 0.3, hy + 0.28], TOP + 3.6, TOP + 4.45, 0.28, { n: 12, merlon: 6 });
  for (const [z, a] of [[1.2, -1.2], [1.2, 0.6], [1.9, -2.4], [1.9, 1.7], [2.9, -1.7], [2.9, 0.1], [2.9, 2.2], [2.9, 3.6]]) slit(b, spot(keep, a, z < 2 ? 0.775 : 0.725), TOP + z, a, 0.05, 0.24);
  arch(b, spot(keep, -0.7, 0.83), TOP + 0.04, -0.7, 0.26, 0.42);
  b.box([...spot(BURG, -0.55, 0.62), TOP], 0.35, 1.45, 0.72, 0.62, { roof: 0.5, along: true, edge: EDGE.ALL });
  b.box([...spot(BURG, 1.35, 0.98), TOP], 1.2, 0.75, 0.46, 0.42, { roof: 0.32, along: true, edge: EDGE.ALL });
  // Hintere Pforte mit Treppe in die Klamm, dazu das Pförtchen zum Fels hin
  const back = 0.95;
  arch(b, spot(BURG, back, OUTER + 0.06), TOP, back, 0.32, 0.5); arch(b, spot(BURG, GATE - 0.75, OUTER + 0.06), TOP, GATE - 0.75, 0.26, 0.44);
  const STEPS = 12;
  for (let i = 0; i < STEPS; i++) { const t = (i + 0.5) / STEPS, [x, y] = spot(BURG, back - t * 0.42, OUTER + 0.3 + t * 0.95); b.box([x, y, 0], back - 0.55, 0.46, (1.75 / STEPS) * 1.15, 0.35 + (TOP - 0.42) * (1 - t), { stuff: STUFF.WALL, edge: EDGE.ENDS }); }
  // Rampe zum Großen Tor, ein gemauerter Damm im Bogen
  const mid = spot(BURG, GATE, OUTER + 0.2), path = [[...mid, TOP], [...spot(BURG, GATE, OUTER + 1.5, 0.05), TOP - 0.35], [...spot(BURG, GATE, OUTER + 2.8, -0.2), 1.2], [...spot(BURG, GATE, OUTER + 4, -0.55), 0.5], [...spot(BURG, GATE, OUTER + 5, -0.95), 0.05]];
  const M = 20, soft = rounded(rounded(path)), lane = (t) => { const q = t * (soft.length - 1), i = Math.min(soft.length - 2, Math.floor(q)); return lerp3(soft[i], soft[i + 1], q - i); };
  const rim = (k, s, dz = 0) => { const p = lane(k / M), a = lane(Math.max(0, k - 1) / M), e = lane(Math.min(M, k + 1) / M), l = Math.hypot(e[0] - a[0], e[1] - a[1]), w = 0.42 + (k / M) ** 3 * 0.12; return [p[0] - ((e[1] - a[1]) / l) * w * s, p[1] + ((e[0] - a[0]) / l) * w * s, Math.max(0.02, p[2] + dz)]; };
  for (let k = 0; k < M; k++) {
    b.quad(rim(k, -1), rim(k + 1, -1), rim(k + 1, 1), rim(k, 1), STUFF.WALL, EDGE.NONE);
    for (const s of [-1, 1]) {
      const [p, q] = [rim(k, s * 1.12), rim(k + 1, s * 1.12)], up = k < M * 0.8 ? 0.13 : 0.02;
      b.quad([rim(k, s * 1.3)[0], rim(k, s * 1.3)[1], 0], [rim(k + 1, s * 1.3)[0], rim(k + 1, s * 1.3)[1], 0], [q[0], q[1], q[2] + up], [p[0], p[1], p[2] + up], STUFF.STONE, EDGE.ENDS);
      b.quad([p[0], p[1], p[2] + up], [q[0], q[1], q[2] + up], rim(k + 1, s, up), rim(k, s, up), STUFF.STONE, EDGE.NONE).quad(rim(k, s), rim(k + 1, s), rim(k + 1, s, up), rim(k, s, up), STUFF.STONE, EDGE.NONE);
    }
  }
}

/** Der Klammwall: glatt, unten vorgeneigt, oben ein Gang für vier Mann. Drei Türme, am Fuß der Durchlass des Bachs. */
function deepingWall(b) {
  const total = WALL_LINE.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - WALL_LINE[i][0], y - WALL_LINE[i][1]), 0), n = 20;
  const at = (s, d, z) => { const [x, y, dx, dy] = walkLine(WALL_LINE, s); return [x + dy * d, y - dx * d, z]; }, H = THICK / 2; // d > 0: Feindseite
  const drain = DEEP.culvert, holes = [0.34, 0.2]; // Lage und halbe Breite, Höhe
  const s0 = total * drain;
  for (let i = 0; i < n; i++) {
    const [p, q] = [(i / n) * total, ((i + 1) / n) * total], face = (d0, z0, d1, z1, stuff, edge = EDGE.NONE) => b.quad(at(p, d0, z0), at(q, d0, z0), at(q, d1, z1), at(p, d1, z1), stuff, edge);
    const from = b.data.length, [, , dx, dy] = walkLine(WALL_LINE, (p + q) / 2);
    face(H + 0.2, 0, H + 0.05, 0.75, STUFF.STONE, EDGE.NONE); face(H + 0.05, 0.75, H + 0.1, WALL_TOP + 0.02, STUFF.STONE, EDGE.NONE); // oben leicht überhängend
    face(H + 0.1, WALL_TOP + 0.02, H + 0.1, WALL_TOP + 0.24, STUFF.STONE, EDGE.ENDS); softShade(b, from, () => [dy, -dx]);
    face(H + 0.1, WALL_TOP + 0.24, H - 0.03, WALL_TOP + 0.24, STUFF.STONE); face(H - 0.03, WALL_TOP, H - 0.03, WALL_TOP + 0.24, STUFF.STONE);
    face(-H, WALL_TOP, H, WALL_TOP, STUFF.WALL, EDGE.ENDS); face(-H - 0.06, 0, -H, WALL_TOP + 0.08, STUFF.STONE, EDGE.ENDS);
  }
  const angle = (s) => { const [, , dx, dy] = walkLine(WALL_LINE, s); return Math.atan2(-dx, dy); };
  for (let k = 0; k < total / 0.36; k++) { const s = (k + 0.5) * 0.36; b.box([...at(s, H + 0.035, 0).slice(0, 2), WALL_TOP + 0.24], angle(s), 0.21, 0.13, 0.14, { edge: EDGE.NONE }); }
  for (const t of [0.24, 0.64, 0.9]) tower(b, at(total * t, 0.16, 0).slice(0, 2), 0, WALL_TOP + 0.62, 0.46);
  // Durchlass: gemauerter Bogen außen und innen
  for (const [d, back] of [[H + 0.235, 0], [-H - 0.09, Math.PI]]) { const a = angle(s0) + back, p = at(s0, d, 0).slice(0, 2), q = at(s0, d - Math.sign(d) * 0.03, 0).slice(0, 2); arch(b, q, 0, a, holes[0] * 2 + 0.24, 0.72, STUFF.WALL); arch(b, p, 0, a, holes[0] * 2, 0.56); }
  // Treppe vom Wehrgang zur Hornburg und eine hinunter in die Klamm
  const S = 6;
  for (let i = 0; i < S; i++) { const s = 0.95 - (i / S) * 0.8; b.box([...at(s, 0, 0).slice(0, 2), WALL_TOP - 0.05], angle(s), 0.8 / S + 0.03, THICK * 0.8, 0.05 + ((i + 1) / S) * (TOP - WALL_TOP + 0.05), { stuff: STUFF.WALL, edge: EDGE.ENDS }); }
  for (let i = 0; i < S * 2; i++) { const s = total * 0.7 + (i / (S * 2)) * 1.5; b.box([...at(s, -H - 0.24, 0).slice(0, 2), 0], angle(s), 1.5 / (S * 2) + 0.02, 0.4, WALL_TOP * (1 - (i + 0.5) / (S * 2)), { stuff: STUFF.WALL, edge: EDGE.ENDS }); }
}

/** Helms Damm: alter Erdwall, vom Gras überwachsen und eingesunken, davor der Graben. Lücken für Weg und Bach. */
function dike(b, rng, plain) {
  const total = DIKE.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - DIKE[i][0], y - DIKE[i][1]), 0), n = Math.round(total / (plain ? 1.4 : 0.5)), worn = Array.from({ length: n + 1 }, () => rng() - 0.5);
  const tall = (i) => { const [x, y] = walkLine(DIKE, (i / n) * total); return DEEP.breaches.reduce((h, [gx, gy, w]) => h * smooth(w, w + 0.8, Math.hypot(x + AT[0] - gx, y + AT[1] - gy)), 1) * Math.min(1, (i + 0.3) / 2, (n - i) / 3); };
  const at = (i, d, z) => { const [x, y, dx, dy] = walkLine(DIKE, (i / n) * total), h = tall(i); return [x + dy * d * (0.55 + 0.45 * h) + worn[i] * 0.16, y - dx * d * (0.55 + 0.45 * h), Math.max(0.015, z * h * (1 + worn[i] * 0.3))]; }; // d > 0: Feindseite
  const cut = [[-1.15, 0], [-0.7, 0.42], [-0.18, 0.78], [0.2, 0.74], [0.62, 0.22], [0.85, 0.02]], ditch = [[0.85, 0.02], [1.5, 0.02]], lip = [[1.5, 0.02], [1.75, 0.16], [2.2, 0]];
  for (let i = 0; i < n; i++) {
    if (tall(i) + tall(i + 1) < 0.02) continue;
    for (const [line, stuff] of [[cut, STUFF.GREEN], [ditch, STUFF.ROCK], [lip, STUFF.GREEN]]) for (let k = 0; k + 1 < line.length; k++) { const [[d0, z0], [d1, z1]] = [line[k], line[k + 1]]; b.quad(at(i, d0, z0), at(i + 1, d0, z0), at(i + 1, d1, z1), at(i, d1, z1), stuff, EDGE.NONE); }
  }
}

/** Eingang zu den Grotten von Aglarond: dunkler Spalt in der Wand der Bucht, Trümmer und Fackeln davor. */
function cave(b, rng, plain) {
  const [x, y, z] = CAVE, at = (u, out, h) => [x + Math.cos(CAVE_DIR) * out - Math.sin(CAVE_DIR) * u, y + Math.sin(CAVE_DIR) * out + Math.cos(CAVE_DIR) * u, z + h];
  const mouth = [[-0.62, -0.4], [0.6, -0.4], [0.66, 0.5], [0.4, 1.05], [0.05, 1.34], [-0.34, 1.0], [-0.6, 0.45]], frame = mouth.map(([u, h], i) => [u * 1.6 + (i % 2 ? 0.1 : -0.08), h < 0 ? h : h * 1.36 + 0.06]);
  for (let i = 0; i < mouth.length; i++) { // Felsrahmen, der aus der Wand tritt und nach innen einfällt
    const j = (i + 1) % mouth.length; if (i === 0) continue;
    b.quad(at(frame[i][0] * 1.3, -0.9, frame[i][1] * 1.2), at(frame[j][0] * 1.3, -0.9, frame[j][1] * 1.2), at(...[frame[j][0], 0.12, frame[j][1]]), at(...[frame[i][0], 0.12, frame[i][1]]), STUFF.ROCK, EDGE.NONE);
    b.quad(at(frame[i][0], 0.12, frame[i][1]), at(frame[j][0], 0.12, frame[j][1]), at(mouth[j][0], -0.12, mouth[j][1]), at(mouth[i][0], -0.12, mouth[i][1]), STUFF.ROCK, EDGE.NONE);
  }
  for (let i = 1; i + 1 < mouth.length; i++) { const [p, q, r] = [mouth[0], mouth[i], mouth[i + 1]].map(([u, h]) => at(u, -0.12, h)); b.quad(p, q, r, lerp3(p, r, 0.01), STUFF.DARK, EDGE.NONE); }
  if (plain) return;
  for (const s of [-1, 1]) { const [px, py, pz] = at(s * 1.12, 0.3, -0.5), p = (r, h) => ring(5, r, pz + h, { cx: px, cy: py }); b.loft([p(0.03, 0), p(0.025, 0.85), p(0.075, 0.95)], { stuff: STUFF.ROOF, edge: EDGE.NONE }).loft([p(0.06, 0.95), p(0.07, 1.03), p(0.005, 1.2)], { stuff: STUFF.FIRE, edge: EDGE.NONE }); }
}

/**
 * Zeichen für die Ferne: Bei 1x ist die Burg nur gut ein Dutzend Bildpunkte breit. Deshalb stehen hier Fels, Ring, hoher Turm und Wall
 * kräftiger und ohne Kleinkram da, die Burg gut anderthalbmal so groß. Ab etwa 5x steht die echte Burg an derselben Stelle.
 */
function farSign(b) {
  const [cx, cy] = BURG, S = 1.6, foot = 2.3;
  const plan = (k, z) => OUTER_PLAN.map(([a, r]) => [...spot(BURG, a, r * S * k), z]);
  const mass = (rings, middle) => { const from = b.data.length; b.loft(rings, { edge: EDGE.ALL }); softShade(b, from, ([x, y]) => [x - middle[0], y - middle[1]]); b.cap(rings.at(-1), STUFF.STONE); };
  const drum = (p, r, z0, z1) => { const at = (q, z) => ring(10, q, z, { cx: p[0], cy: p[1] }); mass([at(r, z0), at(r * 0.94, z1 - 0.7), at(r * 1.2, z1 - 0.55), at(r * 1.2, z1)], p); };
  b.loft([plan(1.34, 0), plan(1.2, 1.1), plan(1.04, foot)], { stuff: STUFF.ROCK, edge: EDGE.NONE });
  const from = b.data.length, rim = foot + 1.9;
  b.loft([plan(1, foot), plan(0.96, rim), plan(0.8, rim)], { edge: EDGE.ALL });
  softShade(b, from, ([x, y]) => [x - cx, y - cy]);
  b.loft([plan(0.8, rim), plan(0.78, foot + 0.7)], { stuff: STUFF.DARK, edge: EDGE.NONE }).cap(plan(0.78, foot + 0.7), STUFF.ROCK); // Hof, dunkler als die Mauern
  for (const i of [2, 4, 6, 7]) drum(spot(BURG, OUTER_PLAN[i][0], OUTER_PLAN[i][1] * S * 0.95), 0.75, foot - 0.3, foot + 2.7);
  for (const s of [-1, 1]) drum(spot(BURG, GATE, OUTER * S, s * 1.15), 0.72, foot - 0.6, foot + 2.9);
  arch(b, spot(BURG, GATE, OUTER * S + 0.3), foot - 0.1, GATE, 1.1, 1.5);
  drum(spot([cx, cy], 2.5, 0.9), 1.45, foot + 1.5, foot + 7);
  const [first, last] = [WALL_LINE[0], WALL_LINE.at(-1)], a = Math.atan2(last[1] - first[1], last[0] - first[0]), l = Math.hypot(last[0] - first[0], last[1] - first[1]) + 1.5;
  const on = (t, q = 0) => [first[0] + Math.cos(a) * l * t - Math.sin(a) * q, first[1] + Math.sin(a) * l * t + Math.cos(a) * q], start = b.data.length;
  b.box([...on(0.5), 0], a, l, 1.3, 4.1, { edge: EDGE.ALL });
  softShade(b, start, ([x, y]) => [x - on(0.5)[0], y - on(0.5)[1]]);
  for (const t of [0.55, 1]) drum(on(t), 0.85, 0, 5);
}

/** Hornburg und Klammwall. In der Übersicht stehen sie vergrößert da, der Fels ringsum nicht. */
export function buildHelmsDeep(plain = false) {
  const b = new Solid(), rng = mulberry32(3019);
  if (plain) { farSign(b); return b; }
  hornburg(b, rng);
  deepingWall(b);
  // Blöcke und Gestrüpp am Fuß des Hornfelsens
  for (let k = 0; k < 26; k++) { const a = rng() * TAU, p = spot(BURG, a, ROCK_R + 0.6 + rng() * 0.9); if (Math.abs(Math.atan2(Math.sin(a - GATE), Math.cos(a - GATE))) > 0.5) (rng() < 0.7 ? rock : shrub)(b, p, 0.1 + rng() * 0.16, rng); }
  return b;
}

/** Was zum Gelände gehört und immer im wahren Maßstab bleibt: Eingang der Grotten, Helms Damm. */
export function buildDeepRock(plain = false) {
  const b = new Solid(), rng = mulberry32(2758);
  cave(b, rng, plain);
  dike(b, rng, plain);
  return b;
}
