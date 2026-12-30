/** Streu-Elemente der Eisenberge: was die Hänge aus der Nähe erzählen. */

import { TONE as T, blob, chaikin, fx } from "../../hires_art.js";
import { line, oval, rect, shape } from "../../hires_kit.js";
import { anWand, fels, kiefer, schatten, stein, ziege } from "./motive_teile.js";

const id = (n) => `gebirge-eisenberge-${n}`;
const WIESE = fx({ soft: true, a: 0.22 }), FAECHER = fx({ soft: true, a: 0.3 }), GRUS = fx({ a: 0.55 }), LAUB = fx({ a: 0.9 }), MATTE = fx({ soft: true, a: 0.4 }), KIES = fx({ feather: 0.4, a: 0.6 });
const NASS = fx({ feather: 0.4, a: 0.62 }), DURCH = fx({ a: 0.55 }), GRUBE = fx({ feather: 0.5, a: 0.85 }), SAUM = fx({ feather: 0.3, a: 0.4 }), BANK = fx({ feather: 0.35, a: 0.72, foot: { y: 1, len: 1.9 } }), KOPF = fx({ feather: 0.18, a: 0.7 });

/** Rostrinnsal: dünnes Wasser, breiter roter Saum. */
function rinnsal(p, v) {
  const s = v % 2 ? 1 : -1, l = chaikin([[0, -4.6], [0.3 * s, -3], [0.1 * s, -1.4], [0.7 * s, 0.2], [0.5 * s, 1.6]], 2, false);
  line(p, 0, T.ROOF_RD, l, 0.2, 1.5, SAUM); line(p, 1, T.ROCK_D, l, 0.12, 0.5, SAUM); line(p, 2, T.WATER_L, l, 0.08, 0.2, DURCH);
}
/** Schuttfächer: läuft als Zunge aus der Rinne, oben feiner Grus, unten einzelne Blöcke. Farbe wie der Hang. */
function blockhalde(p) {
  const [hell, , dunkel] = fels(p), w = 2.6 + p.rng() * 1.4, zug = (p.rng() - 0.5) * 1.6;
  p.add(0, dunkel, [[-0.4, -4.4], [0.4, -4.3], [0.9 + zug * 0.4, -2.4], [w * 0.8 + zug, -0.5], [w + zug, 0.6], [w * 0.3 + zug, 1.1], [-w * 0.5 + zug, 1], [-w + zug, 0.4], [-w * 0.6 + zug * 0.6, -1.2], [-0.8, -2.8]], FAECHER);
  for (let i = 0; i < 26; i++) { const t = p.rng() ** 0.7, x = (p.rng() - 0.5) * 2 * (0.4 + t * w * 0.85) + zug * t, y = -4 + t * 4.6, g = 0.1 + t * 0.16; p.add(1, i % 3 ? dunkel : hell, [[x - g, y], [x - g * 0.3, y - g * 0.9], [x + g, y - g * 0.4], [x + g * 0.7, y + g * 0.3]], GRUS); }
  const n = 2 + Math.floor(p.rng() * 3), q = Array.from({ length: n }, () => [(p.rng() - 0.5) * w * 1.9 + zug, 0.1 + p.rng() * 1, 0.5 + p.rng() * 0.75]).sort((a, b) => a[1] - b[1]);
  q.forEach(([x, y, g], i) => stein(p, 3 + i * 3, x, y, g, g * (0.5 + p.rng() * 0.25)));
}
/** Schichtstufe: Felsband, das aus dem Gras steht und an den Enden versinkt. */
function schichtstufe(p, v) {
  const n = 7 + Math.floor(p.rng() * 3), w = 4.4 + p.rng() * 2, fall = (v % 2 ? 1 : -1) * 0.16, ober = [];
  for (let i = 0; i < n; i++) { // treppig gebrochene Oberkante, die an beiden Enden im Hang verschwindet
    const t = (i + (p.rng() - 0.5) * 0.7) / (n - 1), x = -w + 2 * w * t, h = 0.25 + Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) * (0.9 + p.rng() * 0.9), y = x * fall - h;
    ober.push([x, y], [x + (0.5 + p.rng() * 0.4) * ((2 * w) / n), y - 0.05 + p.rng() * 0.12]);
  }
  p.add(0, T.ROCK_D, [...ober, [w * 1.05, w * fall + 0.7], [w * 0.3, w * 0.3 * fall + 1.1], [-w * 0.4, -w * 0.4 * fall + 0.9], [-w * 1.05, -w * fall + 0.5]], BANK);
  for (let i = 0; i < n; i++) { // einzelne belichtete Köpfe und Klüfte
    const [x, y] = ober[2 * i], [u] = ober[2 * i + 1];
    if (p.rng() < 0.6) p.add(1, T.ROCK_M, [[x + 0.08, y + 0.1], [u - 0.05, y + 0.08], [u - 0.2, y + 0.45 + p.rng() * 0.3], [x + 0.15, y + 0.55]], KOPF);
    line(p, 2, T.INK, [[u + 0.05, y + 0.1], [u - 0.05 + p.rng() * 0.2, y + 0.8 + p.rng() * 0.5]], 0.12, 0.03, KOPF);
  }
}
/** Bänder und Schuttfächer gehören zur Südflanke. Gedreht würde aus der großen Felsfläche sonst ein eigener Klotz mit flachem Deckel. */
const amHang = (f) => (p, v) => anWand(p, 0, 0, () => f(p, v));
/** Kleine Gruppe Bergziegen. */
function ziegen(p) {
  const n = 2 + Math.floor(p.rng() * 3), q = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 2.7 + (p.rng() - 0.5), (p.rng() - 0.5) * 1.9]).sort((a, b) => a[1] - b[1]);
  q.forEach(([x, y], i) => ziege(p, x, y, i === n - 1 && n > 2 ? 1 : 1.45, p.rng() < 0.5 ? 1 : -1, { frisst: p.rng() < 0.55, fell: [T.WHITE_D, T.STONE, T.BARK_L][Math.floor(p.rng() * 3)] }));
}
function kiefern(p, v) {
  const n = 1 + (v % 3); for (let i = 0; i < n; i++) kiefer(p, (i - (n - 1) / 2) * 2.9 + (p.rng() - 0.5), i * 0.5 - 0.3, 5 + p.rng() * 2.4, { wind: 0.1 + p.rng() * 0.18, schirme: 3 + Math.floor(p.rng() * 2) });
}
/** Pinge: alte, eingefallene Schürfgrube mit überwachsenem Rand. */
function pinge(p) {
  p.add(0, T.HILL_D, blob(0, 0, 2.5, 1.25, 14, p.rng, 0.12), GRUBE); p.add(1, T.ROCK_D, blob(-0.1, 0, 1.7, 0.75, 12, p.rng, 0.12), GRUBE); p.add(2, T.INK, blob(-0.35, -0.14, 0.95, 0.34, 10, p.rng, 0.15), NASS);
  line(p, 3, T.HILL_L, [[-1.5, 0.75], [0, 1.05], [1.6, 0.7]], 0.28, 0.12, DURCH); for (let i = 0; i < 3; i++) stein(p, 4 + i * 3, 1.3 + p.rng() * 1.1, 0.4 + p.rng() * 0.8, 0.5, 0.36, [T.ROOF_R, T.ROCK_M, T.ROOF_RD]);
}
/** Steinmann als Wegzeichen. */
function steinmann(p) {
  schatten(p, 0.2, 0, 0.9, 0.18); let y = 0; for (let i = 0; i < 4; i++) { const w = (1.5 - i * 0.3) * (0.85 + p.rng() * 0.25), h = 0.32 + p.rng() * 0.16, x = (p.rng() - 0.5) * 0.24, d = (p.rng() - 0.5) * 0.1; shape(p, 1 + i * 3, i % 2 ? T.STONE : T.ROCK_M, [[x - w / 2, y - h * 0.1], [x - w * 0.46, y - h * 0.8 + d], [x - w * 0.1, y - h], [x + w * 0.42, y - h * 0.9 - d], [x + w / 2, y - h * 0.3], [x + w * 0.36, y]], 0.035); p.add(3 + i * 3, T.SHADOW, [[x + w * 0.1, y], [x + w * 0.15, y - h], [x + w * 0.45, y - h * 0.6], [x + w * 0.42, y - h * 0.15]]); y -= h * 0.92; }
}
/** Zähes Berggras und Heidekraut zwischen Steinen. */
function berggras(p, v) {
  for (let i = 0; i < 9; i++) { const x = (p.rng() - 0.5) * 3.4, y = (p.rng() - 0.5) * 1.1; for (const k of [-0.5, 0, 0.45]) line(p, 0, i % 3 ? T.HILL_D : T.THATCH_D, [[x, y], [x + k * 0.5, y - 0.45], [x + k + 0.2, y - 0.8 - p.rng() * 0.3]], 0.1, 0.03); }
  if (v % 2) for (let i = 0; i < 6; i++) p.add(1, T.ROOF_R, oval((p.rng() - 0.5) * 2.6, -0.4 - p.rng() * 0.6, 0.07, 0.055, 6)); stein(p, 2, 0.9, 0.35, 0.8, 0.45);
}
/** Erzbrocken und Hauspuren. */
function erzbrocken(p, v) {
  for (let i = 0; i < 4; i++) stein(p, i * 3, (p.rng() - 0.5) * 2.6, (p.rng() - 0.5) * 0.8, 0.45 + p.rng() * 0.4, 0.35 + p.rng() * 0.25, i % 2 ? [T.ROOF_R, T.ROOF_RD, T.ROCK_D] : [T.ROCK_L, T.ROOF_R, T.ROCK_D]);
  if (v % 3 === 0) { line(p, 14, T.BARK, [[-1.4, 0.6], [0.3, 0.3]], 0.12); line(p, 15, T.ASH, [[0.1, 0.02], [0.32, 0.3], [0.36, 0.66]], 0.16, 0.08); }
  if (v % 3 === 1) p.add(14, T.INK, rect(-1.3, 0.5, -0.8, 0.56), DURCH);
}

/** Ufergehölz im Talgrund: Erlen und Birken, davor hohes Gras. Birken nur einzeln. */
function auwald(p, v) {
  const n = 2 + (v % 3);
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 2.1 + (p.rng() - 0.5) * 0.8, y = (p.rng() - 0.5) * 1.1, birke = (v + i) % 4 === 0, h = birke ? 5 + p.rng() : 3 + p.rng() * 1.5, k = (p.rng() - 0.4) * 0.6;
    p.group(); schatten(p, x + 0.3, y, h * 0.26, 0.24);
    line(p, 1, T.INK, [[x, y], [x + k * 0.4, y - h * 0.5], [x + k, y - h * 0.86]], birke ? 0.36 : 0.44, 0.12); line(p, 2, birke ? T.WHITE_D : T.BARK, [[x, y], [x + k * 0.4, y - h * 0.5], [x + k, y - h * 0.86]], birke ? 0.24 : 0.3, 0.07);
    for (let j = 0; j < 4; j++) { // lockere Kronenballen, unten dunkel
      const a = x + k * 0.8 + (p.rng() - 0.5) * h * 0.34, b = y - h * (0.46 + j * 0.15), r = h * (0.2 - j * 0.025);
      p.add(3 + j * 3, T.LEAF_D, blob(a, b, r * 1.1, r * 0.86, 12, p.rng, 0.24)); p.add(4 + j * 3, birke ? T.LEAF_Y : T.LEAF_M, blob(a - r * 0.18, b - r * 0.16, r * 0.82, r * 0.58, 11, p.rng, 0.26), LAUB); p.add(5 + j * 3, birke ? T.LEAF_L : T.HILL_L, blob(a - r * 0.36, b - r * 0.34, r * 0.36, r * 0.22, 8, p.rng, 0.3), DURCH);
    }
  }
  p.group(); for (let i = 0; i < 10; i++) { const x = (p.rng() - 0.5) * n * 2.6, y = 0.3 + p.rng() * 0.8; line(p, 0, i % 3 ? T.HILL_D : T.THATCH_D, [[x, y], [x + 0.1, y - 0.5], [x + (p.rng() - 0.3) * 0.6, y - 0.9]], 0.1, 0.03); }
}
/** Schwemmland: Kiesbank mit feuchtem Saum, dahinter niedriges Grün. */
function schwemmland(p, v) {
  const w = 3 + p.rng() * 1.8, s = v % 2 ? 1 : -1;
  p.add(0, T.LEAF_M, blob(0, 0, w * 1.35, 1.5, 18, p.rng, 0.2), MATTE); p.add(1, T.LEAF_L, blob(-0.6 * s, -0.15, w * 0.9, 0.85, 16, p.rng, 0.24), MATTE);
  p.add(2, T.STONE, chaikin([[-w * 0.8, 0.5 * s], [-w * 0.2, 0.1 * s - 0.2], [w * 0.7, -0.4 * s], [w * 0.5, 0.1], [0, 0.65], [-w * 0.5, 0.75]], 2), KIES);
  for (let i = 0; i < 18; i++) { const x = (p.rng() - 0.5) * w * 1.3, y = 0.15 - x * 0.1 * s + (p.rng() - 0.5) * 0.6, g = 0.08 + p.rng() * 0.12; p.add(3, [T.STONE_L, T.STONE, T.ASH][i % 3], oval(x, y, g * 1.4, g, 7)); }
  for (let i = 0; i < 9; i++) { const x = (p.rng() - 0.5) * w * 2, y = -0.4 - p.rng() * 0.6; line(p, 4, i % 2 ? T.HILL_D : T.MOSS, [[x, y], [x + 0.05, y - 0.35], [x + 0.25, y - 0.6]], 0.1, 0.03); }
}

/** Feuchte Wiese im Talgrund: nur weiche Farbe unter allem anderen, damit das Tal grün am Bach liegt. */
function talwiese(p, v) {
  const s = v % 2 ? 1 : -1;
  p.add(0, T.LEAF_M, blob(0, 0, 7.6, 6.6, 20, p.rng, 0.3), WIESE); p.add(1, T.LEAF_L, blob(2 * s, 1.4, 4.4, 3.8, 18, p.rng, 0.32), WIESE); p.add(2, T.PINE_L, blob(-2.4 * s, -1.6, 3, 2.6, 16, p.rng, 0.34), WIESE);
}

const HOCH = [[4506, 878, 22, 24], [4606, 886, 40, 30], [4664, 892, 40, 22], [4740, 906, 40, 28], [4804, 950, 46, 34], [4856, 984, 44, 22]];
const GRUND = [[4549, 893, 15, 28], [4553, 930, 11, 26], [4650, 862, 30, 6], [4744, 872, 44, 6], [4700, 936, 12, 12], [4852, 916, 26, 12], [4640, 930, 7, 13]];
export const STREU = [
  { id: id("rinnsal"), stage: 4, scale: 0.6, up: 5, down: 2, half: 2.6, every: 25, flat: true, shapes: [[4660, 882, 90, 40], [4790, 930, 60, 34]], draw: rinnsal },
  { id: id("schichtstufe"), stage: 3, scale: 0.68, up: 4.5, down: 1, half: 7.6, every: 21, apart: true, shapes: HOCH, variants: 9, draw: amHang(schichtstufe) },
  { id: id("blockhalde"), stage: 4, scale: 0.62, up: 5, down: 1.4, half: 5, every: 19, apart: true, shapes: HOCH, variants: 9, draw: amHang(blockhalde) },
  { id: id("kiefern"), stage: 3, scale: 0.72, up: 8, down: 1.2, half: 5.4, every: 14, apart: true, wood: true, shapes: [[4610, 826, 80, 22], [4712, 828, 52, 20], [4570, 926, 18, 24], [4520, 912, 16, 24], [4728, 944, 26, 14]], variants: 9, draw: kiefern },
  { id: id("talwiese"), stage: 3, scale: 1, up: 9, down: 9, half: 10, every: 13, flat: true, under: true, shapes: GRUND, variants: 8, draw: talwiese },
  { id: id("auwald"), stage: 4, scale: 0.62, up: 6.4, down: 1.2, half: 5, every: 9, apart: true, shapes: GRUND, variants: 9, draw: auwald },
  { id: id("schwemmland"), stage: 4, scale: 0.8, up: 1.8, down: 1.8, half: 6.6, every: 11, flat: true, shapes: GRUND, variants: 8, draw: schwemmland },
  { id: id("ziegen"), stage: 4, scale: 0.62, up: 3, down: 1.2, half: 6, every: 30, apart: true, shapes: [[4490, 884, 50, 28], [4790, 940, 60, 36], [4880, 876, 44, 30], [4600, 932, 40, 16]], draw: ziegen },
  { id: id("pinge"), stage: 5, scale: 0.62, up: 1.6, down: 1.6, half: 2.9, every: 13, flat: true, shapes: [[4664, 896, 50, 22], [4600, 912, 26, 16]], draw: pinge },
  { id: id("steinmann"), stage: 5, scale: 0.55, up: 2.2, half: 1.1, every: 24, shapes: [[4490, 880, 46, 20], [4610, 884, 60, 20], [4780, 926, 50, 26]], draw: steinmann },
  { id: id("berggras"), stage: 5, scale: 0.6, up: 1.4, half: 2.4, every: 8, apart: true, shapes: [[4470, 890, 30, 18], [4600, 902, 34, 16], [4860, 884, 34, 20], [4820, 960, 26, 16]], variants: 8, draw: berggras },
  { id: id("erzbrocken"), stage: 6, scale: 0.6, up: 1, half: 1.9, every: 7, apart: true, shapes: [[4668, 904, 30, 14], [4646, 872, 16, 8], [4720, 928, 16, 8]], draw: erzbrocken },
];
