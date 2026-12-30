/**
 * Figuren und Bauteile der Eisenberge. y = 0 ist der Boden, y nach oben negativ, Licht von links oben.
 * Leitmotiv: der schwere, gestufte Sturz über jedem Eingang, darunter Rostfahnen.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";

const ROST = fx({ feather: 0.35, a: 0.62 }), WEICH = fx({ soft: true, a: 0.6 });

/** Steinfarben [hell, mittel, dunkel]. Die ROCK-Töne färbt die Gegend hier leuchtend orange, STONE und ASH bleiben beim Grau des Hangs. */
const STEIN = [T.STONE_L, T.STONE, T.ASH];
export const fels = () => STEIN;

/**
 * Anschnitt: Hier ist der vorhandene Hang aufgehauen, ein eigener Berg ist es nicht. Schmale gebrochene Schattenkante um
 * den Bau, links oben ein Rest Licht, Klüfte bergauf, Schutt an beiden Füßen. w halbe Breite, h Höhe des Baus.
 */
const KANTE = {}, KLUFT = fx({ feather: 0.25, a: 0.5 }), SCHEIN = fx({ feather: 0.35, a: 0.6 });
export function nische(p, x, y, w, h, schutt = 5) {
  p.group();
  const f = (KANTE[`${y}/${h}`] ??= fx({ feather: 0.7, a: 0.62, foot: { y: y + h * 0.04, len: h * 0.5 } })), [hell, , dunkel] = fels(p), n = 11, rand = [];
  for (let i = 0; i <= n; i++) {
    const u = -1 + (2 * i) / n, k = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 3.2));
    rand.push([x + u * w * (1.1 + p.rng() * 0.12), y - h * k * (1.03 + p.rng() * 0.14)]);
  }
  p.add(0, dunkel, [[x - w * 1.16, y + h * 0.04], ...rand, [x + w * 1.16, y + h * 0.04]], f);
  line(p, 1, hell, rand.slice(1, 7).map(([a, b]) => [a - 0.15, b - 0.12]), 0.2, 0.05, SCHEIN);
  for (let i = 2; i < n - 1; i += 1 + Math.floor(p.rng() * 2)) { const [a, b] = rand[i], l = h * (0.08 + p.rng() * 0.16); line(p, 1, T.HATCH, [[a, b], [a + (a - x) * 0.05 + (p.rng() - 0.5) * 0.5, b - l * 0.6], [a + (a - x) * 0.1, b - l]], 0.16, 0.03, KLUFT); }
  p.group();
  for (let i = 0; i < schutt; i++) { const s = i % 2 ? 1 : -1, q = 0.45 + p.rng() * 0.75; stein(p, i * 3, x + s * w * (1.02 + p.rng() * 0.26), y + 0.1 + p.rng() * 0.7, q, q * 0.68); }
}
/** Staub der Berge auf behauenem Stein: ein Hauch Rost, damit der Bau nicht heller und grauer dasteht als der Hang. */
const STAUB = fx({ feather: 0.3, a: 0.2 });
export const staub = (p, ring, ton = T.ROOF_R) => { p.group(); p.add(0, ton, ring, STAUB); };
const RAUCH = [0.5, 0.42, 0.34, 0.26, 0.2, 0.14].map((a) => fx({ soft: true, a }));
/** Rauchfahne, die nach rechts wegzieht und sich auflöst. */
export function rauch(p, x, y, g = 1, fuss = 0) { // fuss: wo der Schornstein am Boden steht, sonst sinkt der Rauch beim Drehen zu Boden
  p.group();
  p.card(x, fuss + 0.05, () => { for (let i = 0; i < 6; i++) { const q = i * g; p.add(i, i % 2 ? T.SMOKE : T.ASH, blob(x + q * 0.35 + q * q * 0.16 / g, y - q * 1.15, (0.75 + i * 0.42) * g, (0.85 + i * 0.26) * g, 14, p.rng, 0.12), RAUCH[i]); } }, { fix: true });
}

/** Bild an einer Wand, die nach Süden schaut: Tor, Felsbank, Wasserfall. Von der Seite und von hinten steht dort nur der Berg. */
export const anWand = (p, x, y, f) => p.panel(x, y, f, { front: true });

/** Getretener oder verfärbter Boden. */
export const boden = (p, x, y, rx, ry, ton = T.EARTH) => { p.group(); p.add(0, ton, blob(x, y, rx, ry, 16, p.rng, 0.2), WEICH); };
export const schatten = (p, x, y, rx, ry = rx * 0.28) => p.add(0, T.SHADOW, oval(x + rx * 0.35, y, rx, ry, 12));

/** Rostfahne, die am Fels herabläuft. */
export function rost(p, l, x, y, w, h, ton = T.ROOF_RD) {
  const n = 2 + Math.floor(p.rng() * 2);
  for (let i = 0; i < n; i++) {
    const a = x + (p.rng() - 0.5) * w, k = h * (0.5 + p.rng() * 0.5), b = w * (0.12 + p.rng() * 0.12);
    p.add(l, ton, [[a - b, y], [a + b, y], [a + b * 0.7, y + k * 0.6], [a + b * 0.2, y + k], [a - b * 0.5, y + k * 0.55]], ROST);
  }
}

/** Ein Weg, der an den Enden verschwindet. */
const PFAD = fx({ feather: 0.35, a: 0.7 });
export function pfad(p, pts, w0, w1, ton = T.EARTH) { p.group(); line(p, 0, ton, chaikin(pts, 2, false), w0, w1, PFAD); }

/** Behauener Block mit heller Oberseite und dunkler rechter Seite. */
export function block(p, l, x, y, w, h, ton = T.STONE, licht = T.STONE_L) {
  shape(p, l, ton, [[x - w / 2, y], [x - w / 2 + 0.05, y - h], [x + w / 2 - 0.05, y - h], [x + w / 2, y]], 0.14);
  p.add(l + 2, licht, rect(x - w / 2 + 0.06, y - h, x + w / 2 - 0.06, y - h + Math.min(0.28, h * 0.3)));
  p.add(l + 2, T.HATCH, [[x + w * 0.2, y], [x + w * 0.26, y - h], [x + w / 2 - 0.05, y - h], [x + w / 2, y]]);
}

/** Eingang mit gestuftem Sturz, das Leitmotiv. w lichte Breite, h lichte Höhe. */
export function sturz(p, x, y, w, h, o = {}) {
  p.group();
  const e = w / 2, d = Math.max(0.35, w * 0.24), st = o.stein ?? T.STONE;
  for (const m of [-1, 1]) block(p, 0, x + m * (e + d / 2), y, d, h, st);
  p.add(3, T.INK, [[x - e, y], [x - e * 0.92, y - h], [x + e * 0.92, y - h], [x + e, y]]);
  if (o.licht) p.add(4, o.licht, [[x - e * 0.45, y], [x - e * 0.35, y - h * 0.55], [x + e * 0.3, y - h * 0.55], [x + e * 0.45, y]], fx({ feather: 0.3, a: 0.8 }));
  if (o.tor) { // schwere Flügel, einer steht offen
    shape(p, 4, T.BARK_D, rect(x - e * 0.96, y - h * 0.96, x - e * 0.1, y), 0.1);
    for (const t of [0.25, 0.7]) p.add(6, T.ROCK_D, rect(x - e * 0.96, y - h * t - 0.12, x - e * 0.1, y - h * t));
  }
  const s = o.stufen ?? 3;
  for (let i = 0; i < s; i++) block(p, 6 + i * 3, x, y - h - i * d * 0.75, w + d * 2.6 - i * d * 1.15, d * 0.78, st);
}

export function stufen(p, x, y, w, n, h = 0.34) {
  p.group();
  for (let i = 0; i < n; i++) { const e = w / 2 + i * 0.2, b = y + i * h; p.add(i * 3, T.INK, rect(x - e - 0.08, b - 0.04, x + e + 0.08, b + h + 0.08)); p.add(i * 3 + 1, T.STONE, rect(x - e, b, x + e, b + h)); p.add(i * 3 + 2, T.STONE_L, rect(x - e, b, x + e, b + h * 0.45)); }
}

/** Zwerg: breit, kurzbeinig, Bart bis zum Gürtel. h Höhe, s = 1 blickt nach rechts. o: rock, kappe, haar, geraet, arm [x, y], last, sitzt, beuge */
export function zwerg(p, x, y, h, s, o = {}) {
  const b = o.beuge ?? 0, at = (pts) => pts.map(([a, c]) => [x + (a + (c < -0.28 ? b * (-c - 0.28) : 0)) * h * s, y + c * h]), ink = 0.05 + h * 0.018;
  const rock = o.rock ?? T.ROOF_RD, bart = o.haar ?? T.BARK;
  p.group();
  schatten(p, x, y, h * 0.26, h * 0.06);
  if (!o.sitzt) {
    shape(p, 1, T.BARK_D, at([[0.04, -0.3], [0.18, -0.3], [0.2, -0.05], [0.3, 0], [0.1, 0]]), ink);
    shape(p, 1, T.BARK_D, at([[-0.17, -0.3], [-0.02, -0.3], [-0.04, -0.05], [0.05, 0], [-0.17, 0]]), ink);
  } else shape(p, 1, T.BARK_D, at([[-0.1, -0.3], [0.2, -0.32], [0.3, -0.12], [0.36, 0], [0.18, 0], [0.12, -0.14], [-0.12, -0.16]]), ink);
  if (o.last) shape(p, 1, T.BARK, at([[-0.17, -0.7], [-0.36, -0.66], [-0.42, -0.42], [-0.34, -0.3], [-0.16, -0.32]]), ink);
  p.group();
  shape(p, 0, rock, at([[-0.17, -0.7], [0.15, -0.71], [0.24, -0.5], [0.23, -0.2], [0, -0.17], [-0.23, -0.2], [-0.25, -0.5]]), ink);
  p.add(2, T.SHADOW, at([[0.06, -0.7], [0.15, -0.71], [0.24, -0.5], [0.23, -0.2], [0.08, -0.18]].map(([a, c]) => [s > 0 ? a : -a, c])));
  p.add(2, T.BARK_D, at([[-0.24, -0.41], [0.23, -0.41], [0.23, -0.36], [-0.24, -0.36]]));
  // Kopf im Schatten, Bart, Kappe
  shape(p, 3, T.SAND_D, at([[-0.08, -0.72], [-0.1, -0.88], [0.08, -0.9], [0.14, -0.8], [0.1, -0.71]]), ink * 0.7);
  shape(p, 5, bart, at([[-0.06, -0.79], [0.14, -0.79], [0.2, -0.6], [0.13, -0.4], [0.05, -0.47], [-0.05, -0.62]]), ink * 0.7);
  shape(p, 7, o.kappe ?? T.ROCK_D, at([[-0.14, -0.8], [-0.13, -0.92], [-0.02, -1], [0.1, -0.95], [0.16, -0.85]]), ink * 0.8);
  // Arm und Gerät
  const [ax, ay] = o.arm ?? [0.32, -0.45];
  p.group();
  const hand = at([[ax, ay]])[0];
  if (o.geraet === "hacke") { line(p, 0, T.BARK, at([[ax - 0.06, ay + 0.42], [ax + 0.05, ay - 0.62]]), h * 0.055); line(p, 1, T.ASH, at([[ax - 0.16, ay - 0.5], [ax + 0.05, ay - 0.62], [ax + 0.26, ay - 0.5]]), h * 0.085, h * 0.04); }
  if (o.geraet === "speer") { line(p, 0, T.BARK, at([[ax, 0], [ax + 0.02, -1.45]]), h * 0.04); p.add(1, T.STONE_L, at([[ax - 0.04, -1.42], [ax + 0.02, -1.66], [ax + 0.08, -1.42]])); }
  if (o.geraet === "stange") line(p, 0, T.BARK, at([[ax - 0.1, ay + 0.1], [ax + 0.75, ay + 0.12]]), h * 0.05);
  line(p, 2, T.INK, [...at([[0.02, -0.63], [0.16, -0.5]]), hand], h * 0.12, h * 0.09);
  line(p, 3, rock, [...at([[0.02, -0.63], [0.16, -0.5]]), hand], h * 0.09, h * 0.06);
}

/** Zugpony der Berge: kurzer Hals, tiefer Rumpf. h Widerrist. */
export function pony(p, x, y, h, s, o = {}) {
  const at = (pts) => pts.map(([a, c]) => [x + a * h * s, y + c * h]), fell = o.fell ?? T.BARK, ink = 0.05 + h * 0.02;
  p.group();
  schatten(p, x, y, h * 0.62, h * 0.09);
  for (const [a, k] of [[0.34, 0.06], [-0.44, -0.05]]) shape(p, 1, T.BARK_D, at([[a - 0.08, -0.45], [a + 0.08, -0.45], [a + 0.05 + k, -0.12], [a + 0.09 + k, 0], [a - 0.04 + k, 0], [a - 0.03 + k, -0.2]]), ink * 0.7);
  p.group();
  for (const [a, k] of [[0.42, -0.04], [-0.54, 0.05]]) shape(p, 0, fell, at([[a - 0.1, -0.5], [a + 0.1, -0.5], [a + 0.05 + k, -0.16], [a + 0.1 + k, 0], [a - 0.06 + k, 0], [a - 0.05 + k, -0.2]]), ink * 0.7);
  shape(p, 1, T.BARK_D, at([[-0.66, -0.92], [-0.8, -0.72], [-0.8, -0.26], [-0.7, -0.4], [-0.64, -0.7]]), ink * 0.6);
  shape(p, 2, fell, at(chaikin([[-0.66, -0.9], [-0.4, -1.02], [0, -0.92], [0.36, -1], [0.62, -1.24], [0.78, -1.42], [0.82, -1.34], [1.06, -1.06], [1.02, -0.96], [0.86, -0.98], [0.72, -0.86], [0.56, -0.5], [0.2, -0.4], [-0.3, -0.4], [-0.62, -0.5]], 1)), ink);
  p.add(4, T.SHADOW, at(chaikin([[-0.6, -0.6], [0, -0.56], [0.54, -0.62], [0.52, -0.5], [0.2, -0.4], [-0.3, -0.4]], 1)));
  shape(p, 4, T.BARK_D, at([[0.76, -1.46], [0.6, -1.36], [0.34, -1.04], [0.44, -0.94], [0.62, -1.1], [0.76, -1.28]]), ink * 0.5);
  if (o.last) { shape(p, 6, T.THATCH_D, at([[-0.34, -1.02], [-0.3, -1.3], [0.16, -1.32], [0.22, -1], [0.16, -0.64], [-0.3, -0.62]]), ink * 0.8); line(p, 8, T.BARK_D, at([[-0.06, -1.3], [-0.06, -0.62]]), h * 0.04); p.add(8, T.SHADOW, at([[0.02, -1.31], [0.16, -1.32], [0.22, -1], [0.16, -0.64], [0.02, -0.63]])); }
}

/** Bergziege oder Widder. h Widerrist, o: widder (gewundenes Horn), frisst, fell */
export function ziege(p, x, y, h, s, o = {}) {
  const at = (pts) => pts.map(([a, c]) => [x + a * h * s, y + c * h]), fell = o.fell ?? T.WHITE_D, ink = 0.04 + h * 0.03;
  p.group();
  schatten(p, x, y, h * 0.55, h * 0.1);
  for (const a of [-0.44, -0.3, 0.26, 0.4]) line(p, a === -0.3 || a === 0.26 ? 1 : 2, a === -0.3 || a === 0.26 ? T.BARK_D : T.BARK, at([[a, -0.5], [a + 0.02, -0.24], [a - 0.01, 0]]), h * 0.13, h * 0.07);
  shape(p, 3, fell, at(chaikin([[-0.6, -0.92], [-0.2, -0.98], [0.3, -1], [0.52, -0.86], [0.48, -0.5], [0.1, -0.4], [-0.4, -0.42], [-0.62, -0.6]], 1)), ink);
  p.add(5, T.SHADOW, at([[-0.55, -0.56], [0.48, -0.62], [0.42, -0.46], [0.1, -0.4], [-0.4, -0.42]]));
  const [kx, ky] = o.frisst ? [0.78, -0.3] : [0.72, -1.22];
  shape(p, 5, fell, at([[0.3, -0.96], [lerp(0.42, kx, 0.6), lerp(-1, ky, 0.55) - 0.06], [kx - 0.12, ky - 0.14], [kx + 0.06, ky - 0.12], [kx + 0.26, ky + 0.12], [kx + 0.16, ky + 0.2], [kx - 0.04, ky + 0.16], [lerp(0.5, kx, 0.5), lerp(-0.6, ky, 0.5) + 0.1], [0.5, -0.56]]), ink * 0.8);
  if (o.widder) { const c = at([[kx - 0.04, ky - 0.02]])[0]; line(p, 8, T.THATCH_D, Array.from({ length: 9 }, (_, i) => { const a = -1.2 - i * 0.62, r = h * (0.24 - i * 0.017); return [c[0] + Math.cos(a) * r * s, c[1] + Math.sin(a) * r]; }), h * 0.13, h * 0.05); }
  else line(p, 8, T.BARK_D, at([[kx - 0.02, ky - 0.1], [kx - 0.14, ky - 0.4], [kx - 0.34, ky - 0.56]]), h * 0.09, h * 0.03);
}

/** Bergkiefer: schiefer Stamm, flache Nadelschirme, vom Wind nach rechts gedrückt. */
export function kiefer(p, x, y, h, o = {}) {
  const lean = (o.wind ?? 0.18) * h, w = h * 0.34;
  p.group();
  p.add(0, T.SHADOW, oval(x + h * 0.28, y, h * 0.34, h * 0.06, 12));
  const stamm = [[x, y], [x + lean * 0.15, y - h * 0.35], [x + lean * 0.7, y - h * 0.72], [x + lean, y - h * 0.94]];
  line(p, 1, T.INK, stamm, h * 0.085, h * 0.03); line(p, 2, T.BARK, stamm, h * 0.062, h * 0.02);
  const n = o.schirme ?? 4;
  for (let i = 0; i < n; i++) {
    const t = 0.42 + (0.56 * i) / (n - 1), cx = x + lean * t + (p.rng() - 0.38) * w * 0.7, cy = y - h * t, r = w * (1.05 - i * 0.17) * (0.8 + p.rng() * 0.35);
    line(p, 3 + i * 4, T.BARK_D, [[x + lean * t * 0.9, cy + h * 0.06], [cx, cy]], h * 0.03, h * 0.015);
    const ring = Array.from({ length: 19 }, (_, k) => { const a = (k / 19) * Math.PI * 2, q = (k % 2 ? 0.74 : 1.02) + p.rng() * 0.22; return [cx + Math.cos(a) * r * q, cy + Math.sin(a) * r * (Math.sin(a) > 0 ? 0.22 : 0.46) * q]; });
    shape(p, 4 + i * 4, T.PINE_D, ring, 0.1);
    p.add(6 + i * 4, T.PINE_M, ring.map(([a, b]) => [cx + (a - cx) * 0.78 - r * 0.12, cy + (b - cy) * 0.7 - r * 0.08]));
    p.add(7 + i * 4, T.PINE_L, ring.slice(9, 16).concat([[cx - r * 0.1, cy - r * 0.08]]).map(([a, b]) => [cx + (a - cx) * 0.72 - r * 0.1, cy + (b - cy) * 0.66 - r * 0.06]));
  }
}

/** Kantiger Steinblock im Gelände, vorne vom Boden verschluckt. */
const FUSS = {};
export function stein(p, l, x, y, w, h, ton = fels(p)) {
  const j = () => (p.rng() - 0.5) * 0.16, at = (a, b) => [x + (a + j()) * w, y - (b + j() * 0.7) * h], f = (FUSS[`${Math.round(y * 5)}/${Math.round(h * 5)}`] ??= fx({ foot: { y: y + h * 0.12, len: h * 0.5 } }));
  const a = at(-0.5, 0), b = at(-0.42, 0.62), c = at(-0.08, 1), d = at(0.3, 0.86), e = at(0.5, 0.2), g = [x + 0.48 * w, y + h * 0.1], k = [x - 0.44 * w, y + h * 0.1], m = at(0.08, 0.52);
  p.add(l, T.INK, [a, b, c, d, e, g, k].map(([u, v]) => [x + (u - x) * 1.06, y - h * 0.45 + (v - y + h * 0.45) * 1.07]), f);
  p.add(l + 1, ton[1], [a, b, c, d, e, g, k], f);
  p.add(l + 2, ton[0], [b, c, d, m, [lerp(a[0], m[0], 0.55), lerp(b[1], m[1], 0.8)]], f);
  p.add(l + 2, ton[2], [d, e, g, [x + 0.1 * w, y + h * 0.1], m], f);
}

/** Lore auf Holzrädern, s = 1 fährt nach rechts. */
export function lore(p, x, y, g, erz = true) {
  p.group();
  schatten(p, x, y, g * 0.9, g * 0.14);
  if (erz) for (let i = 0; i < 5; i++) shape(p, 1, i % 2 ? T.ROOF_RD : T.ROOF_R, blob(x + (i - 2) * g * 0.24, y - g * (0.92 + (i % 2) * 0.12), g * 0.2, g * 0.18, 6, p.rng, 0.2), 0.07);
  shape(p, 3, T.BARK, [[x - g * 0.72, y - g * 0.92], [x + g * 0.72, y - g * 0.92], [x + g * 0.52, y - g * 0.25], [x - g * 0.52, y - g * 0.25]], 0.1);
  p.add(5, T.ASH, rect(x - g * 0.74, y - g * 0.95, x + g * 0.74, y - g * 0.82)); p.add(5, T.SHADOW, [[x + g * 0.2, y - g * 0.82], [x + g * 0.7, y - g * 0.82], [x + g * 0.52, y - g * 0.25], [x + g * 0.2, y - g * 0.25]]);
  for (const a of [-0.36, 0.36]) { shape(p, 6, T.BARK_D, oval(x + a * g, y - g * 0.18, g * 0.2, g * 0.2, 9), 0.08); p.add(8, T.ASH, oval(x + a * g, y - g * 0.18, g * 0.06, g * 0.06, 6)); }
}

/** Rabe, sitzend. */
export function rabe(p, x, y, h, s) {
  const at = (pts) => pts.map(([a, c]) => [x + a * h * s, y + c * h]);
  p.group();
  shape(p, 0, T.TOWER_D, at(chaikin([[-0.9, 0.18], [-0.4, -0.35], [-0.05, -0.75], [0.18, -1], [0.42, -0.98], [0.52, -0.86], [0.86, -0.8], [0.54, -0.72], [0.42, -0.4], [0.16, -0.08], [-0.2, 0]], 1)), 0.05);
  p.add(2, T.ROCK_D, at([[-0.6, 0], [-0.1, -0.6], [0.12, -0.5], [-0.16, -0.12]]));
  for (const a of [-0.02, 0.12]) line(p, 1, T.INK, at([[a, -0.1], [a + 0.02, 0.14]]), h * 0.07);
}
