/**
 * Zeichenweise der Natur (hires_fine.js): Laub aus Büscheln statt glatter Ballen, Tannen mit hängenden Zweigen, Fels mit
 * Strichen in Falllinie, Schraffur im Schatten. Dazu die Schatten am Boden und das Stück Shader für Stoff und Federstriche.
 * Den Boden selbst zeichnet ground_layer.js.
 */

import { TONE, blob, chaikin, grow, lerp, ribbon, stroke } from "./hires_art.js";

const TAU = Math.PI * 2;
// Eigene Nummern unter null: fx() steht beim Laden wegen des Ringbezugs mit hires_art.js noch nicht bereit
// min: Größe in Bildpunkten, unter der die Fläche in der Ferne wegbleibt (hires_worker.js)
const SHADE = { a: 0.55, id: -1, min: 7 }, LIGHT = { a: 0.6, id: -2, min: 3 }, FAINT = { a: 0.42, id: -3, min: 3 }, CAST = { soft: true, a: 0.85, id: -4 };
const PLANE = { a: 0.5, id: -5, min: 4 }, VEIL = { a: 0.3, id: -6, min: 4 }, FULL = { a: 1, id: -7, min: 3 }, LIMB = { a: 1, id: -8, min: 12 }, GLEAM = { a: 0.6, id: -9, min: 7 };

/** Schatten am Boden: fällt nach rechts und leicht nach vorn, weil das Licht von links hinten kommt. */
export function castShadow(acc, x, y, w, h) {
  const n = 10, tilt = 0.16;
  acc.add(0, TONE.SHADOW, Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU, u = Math.cos(a) * w, v = Math.sin(a) * h;
    return [x + w * 0.44 + u, y + h * 0.25 + v + u * tilt];
  }), CAST);
}

/** Wo ein Schatten den Gegenstand berührt: links im Umriss, weil das Licht von links kommt. */
export function contactOf(ring) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [lerp(x0, x1, 0.3), lerp(y0, y1, 0.42)];
}

// ---------------------------------------------------------------------------------------------- Laub
/** Unruhiger Umriss um mehrere Büschel: je Winkel zählt das Büschel, das am weitesten hinausreicht. */
function leafyRing(cx, cy, rx, ry, lobes, rng, n = 40) {
  const ring = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, dx = Math.cos(a), dy = Math.sin(a);
    let r = 0.2;
    for (const q of lobes) {
      const along = q.u * dx + q.v * dy, off = q.u * dy - q.v * dx, reach = q.r * q.r - off * off;
      if (reach > 0) r = Math.max(r, along + Math.sqrt(reach));
    }
    r *= (i % 2 ? 1.035 : 0.95) + (rng() - 0.5) * 0.09;
    ring.push([cx + dx * r * rx, cy + dy * r * ry]);
  }
  return ring;
}

/** Sichel aus Blattspitzen an einer Seite eines Büschels, from und to sind Winkel. */
function leafArc(x, y, rx, ry, from, to, depth, rng) {
  const out = [], back = [], n = 7;
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = lerp(from, to, t), r = 0.97 - rng() * 0.07;
    out.push([x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]);
    const inner = r - depth * Math.sin(Math.PI * t) * (i % 2 ? 1.25 : 0.7);
    back.push([x + Math.cos(a) * rx * inner, y + Math.sin(a) * ry * inner]);
  }
  return out.concat(back.reverse());
}

const leaf = (x, y, a, l) => {
  const dx = Math.cos(a) * l, dy = Math.sin(a) * l;
  return [[x - dx, y - dy], [x - dy * 0.42, y + dx * 0.42], [x + dx, y + dy], [x + dy * 0.42, y - dx * 0.42]];
};

/** Krone: Büschel in Tiefe gestaffelt, Licht von links oben, dunkle Lücken mit Ästen darin. */
function crown(acc, sub, cx, cy, rx, ry, count, tones, rng, leaves = 34) {
  const [mid, dark, bright, gap = TONE.PINE_D] = tones, lobes = [{ u: 0, v: -0.05, r: 0.62 }], spin = rng() * TAU;
  for (let i = 0; i < count; i++) {
    const a = spin + (i / count) * TAU + (rng() - 0.5) * 0.5, d = lerp(0.46, 0.66, rng());
    lobes.push({ u: Math.cos(a) * d, v: Math.sin(a) * d * 0.92, r: lerp(0.3, 0.46, rng()) * (Math.sin(a) > 0.5 ? 0.82 : 1) });
  }
  const ring = leafyRing(cx, cy, rx, ry, lobes, rng), ink = Math.max(0.1, rx * 0.028);
  acc.add(sub, TONE.INK, grow(ring, ink * 1.5).map(([x, y]) => [x + ink * 0.9, y + ink])); // Feder drückt im Schatten stärker
  acc.add(sub + 1, mid, ring);
  acc.add(sub + 2, dark, leafArc(cx, cy, rx * 0.95, ry * 0.95, -0.35, 2.6, 0.62, rng), SHADE); // Eigenschatten der ganzen Krone
  lobes.sort((a, b) => a.v - b.v).forEach((q, i) => {
    const x = cx + q.u * rx, y = cy + q.v * ry, bx = q.r * rx, by = q.r * ry, lit = 0.5 - (q.u * 0.6 + q.v * 0.7) * 0.7, l = sub + 3 + Math.min(i, 9);
    acc.add(l, dark, leafArc(x, y, bx, by, 0.05 + rng() * 0.3, 2.5 + rng() * 0.3, lerp(0.5, 0.26, lit), rng), SHADE);
    acc.add(l, bright, leafArc(x, y, bx * 0.94, by * 0.94, 3.3 + rng() * 0.3, 5 + rng() * 0.4, lerp(0.16, 0.6, lit), rng), GLEAM);
  });
  for (let i = 0; i < 4; i++) { // Lücken, in denen man ins Dunkle sieht
    const a = rng() * TAU, d = rng() * 0.6, x = cx + Math.cos(a) * rx * d, y = cy + ry * (0.12 + Math.sin(a) * d * 0.6), s = rx * lerp(0.05, 0.1, rng());
    acc.add(sub + 13, gap, blob(x, y, s * 1.5, s * 0.8, 7, rng, 0.4), LIGHT);
    acc.add(sub + 14, TONE.BARK_D, stroke(x - s, y + s * 0.7, x + s * 0.9, y - s * 0.7, s * 0.34, s * 0.16));
  }
  const s = Math.max(rx, ry) * 0.055;
  for (let i = 0; i < leaves; i++) { // einzelne Blätter, im Licht hell, im Schatten dunkel, am Rand lose
    const a = rng() * TAU, edge = i >= leaves - 6, d = !edge ? Math.sqrt(rng()) * 0.86 : lerp(0.98, 1.08, rng());
    const u = Math.cos(a) * d, v = Math.sin(a) * d, lit = u * 0.6 + v * 0.75 < (rng() - 0.5) * 0.7;
    acc.add(sub + 15, edge ? mid : lit ? bright : dark, leaf(cx + u * rx * 0.94, cy + v * ry * 0.94, rng() * Math.PI, s * lerp(0.7, 1.3, rng())), edge ? FULL : LIGHT);
  }
}

/** Mehrere Büschel [x, y, rx, ry] als eine Krone, für Bäume an Orten. */
export function foliage(acc, sub, clumps, tones, rng) {
  for (const [x, y, rx, ry] of clumps) crown(acc, sub, x, y, rx, ry, 6, tones, rng, 12);
}

/** Stamm mit Wurzelanlauf und Ästen, die in die Krone greifen. */
function trunk(acc, x, y, tw, th, top, spread, rng, bark = TONE.BARK, dark = TONE.BARK_D) {
  const lean = top[0] - x, mid = [x + lean * 0.35 + (rng() - 0.5) * tw * 0.5, y - th * 0.55], fork = [x + lean * 0.75, y - th];
  const left = [[x - tw * 1.25, y + tw * 0.12], [x - tw * 0.62, y - th * 0.16], [mid[0] - tw * 0.42, mid[1]], [fork[0] - tw * 0.36, fork[1]]];
  const right = [[x + tw * 1.3, y + tw * 0.2], [x + tw * 0.6, y - th * 0.14], [mid[0] + tw * 0.42, mid[1]], [fork[0] + tw * 0.36, fork[1]]];
  const body = [...left, ...right.slice().reverse(), [x + tw * 0.3, y - tw * 0.06], [x - tw * 0.2, y + tw * 0.16]];
  const limbs = [-0.9, -0.2, 0.55, 1].map((k) => [fork, [fork[0] + spread * k * 0.45, lerp(fork[1], top[1], 0.45)], [fork[0] + spread * k, lerp(fork[1], top[1], 0.75 + rng() * 0.3)]]);
  for (const path of limbs) { acc.add(1, TONE.INK, ribbon(path, tw * 0.56, tw * 0.2), LIMB); acc.add(2, dark, ribbon(path, tw * 0.42, tw * 0.1), LIMB); }
  acc.add(1, TONE.INK, grow(body, Math.max(0.08, tw * 0.1)));
  acc.add(2, bark, body);
  acc.add(3, dark, [right[0], right[1], right[2], right[3], [fork[0], fork[1]], [mid[0] + tw * 0.06, mid[1]], [x + tw * 0.12, y - th * 0.14], [x + tw * 0.4, y]], LIGHT);
  for (let i = 0; i < 4; i++) { const t = rng() * 0.75, bx = x + lean * 0.4 * t + (rng() - 0.6) * tw * 0.5; acc.add(3, TONE.INK, stroke(bx, y - th * t, bx + tw * 0.05, y - th * (t + 0.18), tw * 0.09, tw * 0.03), LIGHT); } // Borke
}

export const SOUTH_Y = 2300;
const HABITS = [
  { part: 0.34, rx: 0.5, ry: 0.37, th: 0.2, lobes: 7 },               // Ulme, Linde
  { part: 0.26, rx: 0.62, ry: 0.33, th: 0.17, lobes: 9, thick: 1.4 }, // alte Eiche
  { part: 0.16, rx: 0.4, ry: 0.42, th: 0.18, lobes: 7 },              // hoch gewachsen
  { part: 0.12, rx: 0.15, ry: 0.47, th: 0.07, lobes: 6, slim: true }, // Pappel, im Süden Zypresse
  { part: 0.12, rx: 0.36, ry: 0.36, th: 0.27, lobes: 6, thick: 0.6, birch: true },
];

export function buildLeafTree(acc, { x, y: cy, w, h }, rng, variant) {
  let k = rng(), habit = HABITS[0];
  for (const q of HABITS) { habit = q; if ((k -= q.part) < 0) break; }
  if (habit.birch && cy > SOUTH_Y) habit = HABITS[1]; // im warmen Süden wachsen keine Birken
  const y = cy + h * 0.46, rx = w * habit.rx * lerp(0.86, 1.12, rng()), ry = h * habit.ry * lerp(0.9, 1.08, rng());
  const th = h * habit.th * lerp(0.85, 1.2, rng()), tw = w * 0.062 * (habit.thick ?? 1), cx = x + (rng() - 0.5) * w * 0.12, top = [cx, y - th - ry * 0.86];
  castShadow(acc, x, y, Math.max(rx * 0.95, w * 0.2), h * 0.075);
  trunk(acc, x, y, tw, th + ry * 0.2, top, rx * 0.6, rng, habit.birch ? TONE.WHITE_D : TONE.BARK, habit.birch ? TONE.STONE : TONE.BARK_D);
  const tones = habit.slim ? [TONE.PINE_M, TONE.PINE_D, TONE.LEAF_M]
    : variant === "y" ? [TONE.LEAF_Y, TONE.LEAF_D, TONE.LEAF_L] : rng() < 0.3 ? [TONE.LEAF_D, TONE.PINE_D, TONE.LEAF_M] : [TONE.LEAF_M, TONE.LEAF_D, TONE.LEAF_L];
  crown(acc, 5, cx, top[1], rx, ry, habit.lobes, tones, rng, h < 9 ? 14 : 34);
}

export function buildBush(acc, { x, y: cy, w, h }, rng) {
  const y = cy + h * 0.4;
  castShadow(acc, x, y, w * 0.34, h * 0.1);
  for (const [dx, k] of [[-0.24, 0.7], [0.2, 0.85]]) crown(acc, 1, x + dx * w, y - h * 0.26 * k, w * 0.3 * k, h * 0.3 * k, 5, [rng() < 0.5 ? TONE.MOSS : TONE.LEAF_M, TONE.LEAF_D, TONE.GRASS, TONE.LEAF_D], rng, 12);
}

// ---------------------------------------------------------------------------------------------- Nadelbäume
export function buildPine(acc, { x, y: cy, w, h }, rng, snow) {
  const y = cy + h * 0.46, hw = w * 0.42 * lerp(0.72, 1.08, rng()), H = h * lerp(0.92, 1.04, rng()), foot = y - h * 0.09, lean = (rng() - 0.5) * w * 0.08, rows = 9 + Math.floor(rng() * 3);
  castShadow(acc, x, y, hw * 0.95, h * 0.05);
  acc.add(1, TONE.INK, stroke(x, y + 0.1, x + lean, y - H * 0.5, w * 0.11, w * 0.06));
  acc.add(2, TONE.BARK_D, stroke(x, y, x + lean, y - H * 0.5, w * 0.085, w * 0.04));
  // Jeder Quirl hängt außen durch, dazwischen springt der Umriss zum Stamm zurück
  const side = (s) => {
    const pts = [];
    for (let i = 0; i < rows; i++) {
      const t = (i + 0.6) / rows, r = hw * Math.pow(t, 0.86) * lerp(0.72, 1.1, rng()), yy = lerp(y - H, foot, t), cx = x + lean * (1 - t), drop = H * 0.035 * (0.6 + t);
      pts.push([cx + s * r * 0.42, yy - drop * 1.3], [cx + s * r * 0.8, yy], [cx + s * r, yy + drop], [cx + s * r * 0.62, yy + drop * 0.55]);
    }
    return pts;
  };
  const L = side(-1), R = side(1), tip = [x + lean, y - H * 1.03], ring = [tip, ...R, ...L.slice().reverse()], ink = Math.max(0.1, w * 0.022);
  acc.add(3, TONE.INK, grow(ring, ink * 1.4).map(([a, b]) => [a + ink * 0.8, b + ink * 0.9]));
  acc.add(4, TONE.PINE_M, ring);
  acc.add(5, TONE.PINE_D, [tip, ...R, ...R.slice().reverse().filter((_, i) => i % 2).map(([a, b], i) => [lerp(x + lean * 0.4, a, i % 2 ? 0.05 : 0.3), b])], LIGHT);
  for (let i = 0; i < rows * 3; i++) { // Zweige: links im Licht, rechts dunkel, alle hängen nach außen
    const t = lerp(0.12, 0.97, rng()), s = rng() < 0.55 ? -1 : 1, r = hw * Math.pow(t, 0.86) * rng() * 0.75, bx = x + lean * (1 - t) + s * r, by = lerp(y - H, foot, t), l = hw * lerp(0.14, 0.3, rng());
    acc.add(6, s < 0 ? TONE.PINE_L : TONE.INK, ribbon([[bx, by], [bx + s * l * 0.6, by + l * 0.22], [bx + s * l, by + l * 0.55]], w * 0.035, w * 0.012), s < 0 ? LIGHT : FAINT);
  }
  if (snow) for (let i = 0; i < rows; i++) { const t = (i + 0.4) / rows, r = hw * Math.pow(t, 0.86), yy = lerp(y - H, foot, t); acc.add(7, TONE.SNOW, ribbon([[x - r * 0.75, yy + H * 0.012], [x - r * 0.3, yy - H * 0.02], [x + r * 0.2, yy - H * 0.012]], w * 0.02, w * 0.06), FULL); }
}

// ---------------------------------------------------------------------------------------------- Besondere Bäume
/** Düsterwald: verdrehter Stamm auf Wurzeln, schwere dunkle Krone, Flechten hängen herab. */
export function buildMirkwood(acc, { x, y: cy, w, h }, rng) {
  const y = cy + h * 0.46, bend = (rng() - 0.5) * w * 0.4, tw = w * 0.15, top = [x + bend * 0.7, y - h * 0.6];
  castShadow(acc, x, y, w * 0.42, h * 0.07);
  const path = [[x, y], [x + bend * 0.5, y - h * 0.18], [x + bend * 0.1, y - h * 0.34], top];
  const roots = [-1, -0.45, 0.5, 1.05].map((k) => [[x + k * tw * 0.3, y - h * 0.08], [x + k * tw * 1.1, y - h * 0.01], [x + k * tw * 2.1, y + h * 0.02 * rng()]]);
  const limbs = [-1, 0.9].map((k) => [path[2], [path[2][0] + k * w * 0.18, y - h * 0.44], [path[2][0] + k * w * 0.36, y - h * lerp(0.46, 0.56, rng())]]);
  for (const r of [...roots, ...limbs]) acc.add(1, TONE.INK, ribbon(r, tw * 0.72, tw * 0.16), LIMB);
  acc.add(1, TONE.INK, ribbon(path, tw * 1.5, tw * 0.8));
  for (const r of [...roots, ...limbs]) acc.add(2, TONE.BARK_D, ribbon(r, tw * 0.52, tw * 0.08), LIMB);
  acc.add(2, TONE.BARK_D, ribbon(path, tw * 1.25, tw * 0.62));
  acc.add(3, TONE.BARK, ribbon(path.map(([a, b]) => [a - tw * 0.3, b]), tw * 0.26, tw * 0.08), LIGHT);
  const tones = [TONE.MIRK_D, TONE.PINE_D, TONE.MIRK_M, TONE.INK], side = rng() < 0.5 ? -1 : 1;
  crown(acc, 4, top[0] + side * w * 0.2, top[1] + h * 0.06, w * 0.3, h * 0.17, 6, tones, rng, 12);
  crown(acc, 20, top[0] - side * w * 0.06, top[1] - h * 0.1, w * 0.45, h * 0.27, 8, tones, rng, 26);
  for (let i = 0; i < 7; i++) {
    const a = top[0] + (rng() - 0.5) * w * 0.75, b = top[1] + h * lerp(0.04, 0.12, rng()), l = h * lerp(0.05, 0.14, rng());
    acc.add(36, TONE.MIRK_D, ribbon([[a, b], [a + w * 0.01, b + l * 0.6], [a - w * 0.01, b + l]], w * 0.022, w * 0.004), LIMB);
  }
}

/** Uralte Eiche mit hohlem Stamm, im Alten Wald und in Fangorn. */
export function buildAncient(acc, { x, y: cy, w, h }, rng) {
  const y = cy + h * 0.47, tw = w * 0.13, th = h * 0.36, cx = x + (rng() - 0.5) * w * 0.08, tones = [TONE.LEAF_D, TONE.PINE_D, TONE.LEAF_M];
  castShadow(acc, x, y, w * 0.52, h * 0.08);
  for (const k of [-1, -0.5, 0.6, 1.1]) { // Wurzeln greifen weit aus
    const r = [[x + k * tw * 0.6, y - h * 0.07], [x + k * tw * 1.5, y - h * 0.015], [x + k * tw * 2.4, y + h * 0.015]];
    acc.add(1, TONE.INK, ribbon(r, tw * 0.7, tw * 0.14)); acc.add(2, k < 0 ? TONE.BARK : TONE.BARK_D, ribbon(r, tw * 0.52, tw * 0.08));
  }
  trunk(acc, x, y, tw, th, [cx, y - h * 0.68], w * 0.4, rng);
  acc.add(4, TONE.INK, blob(x - tw * 0.1, y - th * 0.42, tw * 0.24, th * 0.14, 9, rng, 0.2));
  const side = rng() < 0.5 ? -1 : 1;
  crown(acc, 5, cx + side * w * 0.26, y - h * 0.5, w * 0.27, h * 0.15, 6, tones, rng, 12);
  crown(acc, 21, cx - side * w * 0.05, y - h * 0.68, w * 0.52, h * 0.29, 10, tones, rng, 40);
}

/** Mallorn: glatter silberner Stamm, goldenes Laub in Stockwerken. */
export function buildMallorn(acc, { x, y: cy, w, h }, rng) {
  const y = cy + h * 0.47, tw = w * 0.055, gold = [TONE.MALL_M, TONE.BARK_L, TONE.MALL_L, TONE.BARK];
  castShadow(acc, x, y, w * 0.4, h * 0.06);
  trunk(acc, x, y, tw, h * 0.5, [x, y - h * 0.8], w * 0.3, rng, TONE.MALL_BARK, TONE.STONE);
  const side = rng() < 0.5 ? -1 : 1;
  crown(acc, 5, x + side * w * 0.22, y - h * 0.5, w * 0.27, h * 0.12, 6, gold, rng, 12);
  crown(acc, 21, x - side * w * 0.16, y - h * 0.6, w * 0.34, h * 0.15, 7, gold, rng, 16);
  crown(acc, 37, x, y - h * 0.77, w * 0.38, h * 0.2, 8, gold, rng, 26);
}

/** Süden: Palme mit gefiederten Wedeln oder Schirmakazie. */
export function buildJungle(acc, { x, y: cy, w, h }, rng) {
  const y = cy + h * 0.46;
  castShadow(acc, x, y, w * 0.36, h * 0.05);
  if (rng() < 0.38) {
    const lean = (rng() - 0.5) * w * 0.44, path = [[x, y], [x + lean * 0.25, y - h * 0.25], [x + lean * 0.65, y - h * 0.5], [x + lean, y - h * 0.72]], [tx, ty] = path[3];
    acc.add(1, TONE.INK, ribbon(path, w * 0.12, w * 0.075)); acc.add(2, TONE.BARK, ribbon(path, w * 0.09, w * 0.05));
    acc.add(3, TONE.BARK_D, ribbon(path.map(([a, b]) => [a + w * 0.02, b]), w * 0.04, w * 0.02), LIGHT);
    for (let i = 1; i < 9; i++) { const t = i / 9, a = x + lean * t * t * lerp(1, 0.9, t), b = y - h * 0.72 * t; acc.add(3, TONE.INK, stroke(a - w * 0.035, b, a + w * 0.035, b + h * 0.008, w * 0.01), FAINT); }
    const n = 8 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * 1.12 + (i / (n - 1)) * Math.PI * 1.24 + (rng() - 0.5) * 0.15, len = w * lerp(0.42, 0.56, rng()), dx = Math.cos(a) * len, dy = Math.sin(a) * len * 0.5;
      const rib = (t) => [tx + dx * t, ty + dy * t + len * 0.42 * t * t], up = [], low = [];
      for (let j = 0; j <= 7; j++) { const t = j / 7, [u, v] = rib(t), b = w * 0.075 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)); up.push([u, v - b * 0.35]); low.push([u + dx * 0.02, v + b * (j % 2 ? 1.5 : 0.7)]); }
      const ring = up.concat(low.reverse()), lit = dx < 0 || i % 3 === 0;
      acc.add(4 + (i % 3) * 3, TONE.INK, grow(ring, Math.max(0.08, w * 0.012)));
      acc.add(5 + (i % 3) * 3, lit ? TONE.JUNG_L : TONE.JUNG_M, ring);
      acc.add(6 + (i % 3) * 3, TONE.PINE_D, ribbon([rib(0), rib(0.5), rib(0.95)], w * 0.014, w * 0.004), LIGHT);
    }
    acc.add(14, TONE.BARK_D, blob(tx, ty + h * 0.012, w * 0.05, h * 0.028, 7, rng, 0.1));
    return;
  }
  const lean = (rng() - 0.5) * w * 0.24, tones = [rng() < 0.3 ? TONE.MOSS : TONE.JUNG_M, TONE.LEAF_D, TONE.JUNG_L], n = 1 + Math.floor(rng() * 3), side = rng() < 0.5 ? -1 : 1;
  trunk(acc, x, y, w * 0.05, h * 0.36, [x + lean, y - h * 0.62], w * 0.4, rng);
  for (let i = 0; i < n; i++) crown(acc, 5 + i * 16, x + lean + (n > 1 ? side * (i % 2 ? -1 : 1) * w * lerp(0.14, 0.26, rng()) : 0), y - h * (0.54 + i * 0.11), w * (n > 1 ? 0.36 : 0.52), h * lerp(0.08, 0.11, rng()), 8, tones, rng, 14);
}

/** Toter Baum: gewundener Stamm, Äste gabeln sich zweimal. */
export function buildDeadTree(acc, { x, y: cy, w, h }, rng) {
  const y = cy + h * 0.46, lean = (rng() - 0.5) * w * 0.34, path = [[x, y], [x + lean * 0.7, y - h * 0.26], [x + lean * 0.4, y - h * 0.48], [x + lean, y - h * 0.8]];
  castShadow(acc, x, y, w * 0.3, h * 0.04);
  const limb = (p, wide) => { acc.add(1, TONE.INK, ribbon(p, wide * 1.35 + 0.08, wide * 0.4)); acc.add(2, TONE.BARK_D, ribbon(p, wide, wide * 0.14)); };
  limb(path, w * 0.13);
  acc.add(3, TONE.BARK, ribbon(path.map(([a, b]) => [a - w * 0.022, b]), w * 0.03, w * 0.008), LIGHT);
  for (const k of [-1, 1]) limb([[x, y - h * 0.05], [x + k * w * 0.12, y - h * 0.005], [x + k * w * 0.2, y + h * 0.015]], w * 0.05);
  for (let i = 0, n = 5 + Math.floor(rng() * 3); i < n; i++) {
    const t = lerp(0.42, 0.94, i / n), a = x + lean * (t < 0.6 ? 0.55 : t), b = y - h * 0.8 * t, s = i % 2 ? 1 : -1, l = w * lerp(0.44, 0.2, t) * lerp(0.8, 1.2, rng());
    const mid = [a + s * l * 0.55, b - h * 0.05], end = [a + s * l, b - h * lerp(0.1, 0.2, rng())];
    limb([[a, b], mid, end], w * lerp(0.055, 0.03, t));
    limb([mid, [mid[0] + s * l * 0.3, mid[1] - h * 0.01], [mid[0] + s * l * 0.62, mid[1] + h * (rng() - 0.6) * 0.09]], w * 0.02);
    if (rng() < 0.7) limb([end, [end[0] - s * l * 0.1, end[1] - h * 0.05], [end[0] + s * l * 0.12, end[1] - h * 0.09]], w * 0.013);
  }
}

// ---------------------------------------------------------------------------------------------- Kleines am Boden
/** Ein Büschel Laub für Obstbäume, Hecken und Reben. Zeichnet mit jedem Stift, der add() kennt. */
export function clump(acc, sub, x, y, rx, ry, [mid, dark, bright], rng) {
  const n = 15, spin = rng() * TAU, bulge = 2 + Math.floor(rng() * 2);
  const ring = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, r = (i % 2 ? 1.04 : 0.9) * (1 + 0.1 * Math.sin(a * bulge + spin)) + (rng() - 0.5) * 0.1; return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; });
  acc.add(sub, TONE.INK, grow(ring, 0.1).map(([a, b]) => [a + 0.05, b + 0.06]));
  acc.add(sub + 1, mid, ring);
  acc.add(sub + 2, dark, leafArc(x, y, rx * 0.96, ry * 0.96, -0.3, 2.5, 0.6, rng), LIGHT);
  acc.add(sub + 2, bright, leafArc(x, y, rx * 0.9, ry * 0.9, 3.3, 5, 0.5, rng), LIGHT);
  for (let i = 0; i < 6; i++) { const a = rng() * TAU, d = Math.sqrt(rng()) * 0.75; acc.add(sub + 3, Math.cos(a) + Math.sin(a) < 0 ? bright : dark, leaf(x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, rng() * Math.PI, rx * 0.16), LIGHT); }
}

export function buildGrass(acc, { x, y: cy, w, h }, rng) {
  const y = cy + h * 0.4, n = 8 + Math.floor(rng() * 4);
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1) - 0.5) * 2, bx = x + u * w * 0.2 + (rng() - 0.5) * w * 0.05, l = h * lerp(0.4, 0.85, rng()) * (1 - Math.abs(u) * 0.3), s = (u * 0.7 + (rng() - 0.5) * 0.5) * w * 0.32;
    acc.add(1, i % 3 ? TONE.GRASS : TONE.LEAF_M, ribbon([[bx, y], [bx + s * 0.35, y - l * 0.6], [bx + s, y - l]], Math.max(0.16, w * 0.032), 0.03), LIGHT);
  }
}

/** Felsblock mit gebrochenen Flächen, Rissen und Moos am Fuß. */
export function buildRock(acc, { x, y: cy, w, h }, rng) {
  const y = cy + h * 0.38, n = 1 + Math.floor(rng() * 2.4), any = (a, b) => a + rng() * (b - a);
  castShadow(acc, x, y, w * 0.4, h * 0.09);
  for (let i = 0; i < n; i++) {
    const s = i ? any(0.4, 0.66) : 1, cx = x + (i ? (i % 2 ? 1 : -1) * w * any(0.26, 0.38) : (rng() - 0.5) * w * 0.1), b = y + i * h * 0.04, rx = w * 0.34 * s, H = h * any(0.52, 0.72) * s, q = (u, v) => [cx + u * rx, b - v * H], k = 1 + i * 5;
    const ring = [q(-1, 0.02), q(-0.92, any(0.3, 0.45)), q(-0.55, any(0.68, 0.84)), q(any(-0.2, 0), 1), q(0.38, any(0.82, 0.94)), q(0.8, any(0.46, 0.62)), q(1.02, 0.04), q(0.4, -0.08), q(-0.45, -0.07)];
    const inner = q(any(0, 0.2), any(0.48, 0.62)), low = q(0.12, -0.08);
    acc.add(k, TONE.INK, grow(ring, Math.max(0.1, w * 0.022)).map(([a, c]) => [a + 0.05, c + 0.03]));
    acc.add(k + 1, TONE.ROCK_M, ring);
    acc.add(k + 2, TONE.ROCK_D, [ring[4], ring[5], ring[6], ring[7], low, inner]);
    acc.add(k + 2, TONE.ROCK_L, [ring[1], ring[2], ring[3], ring[4], inner, q(-0.5, 0.5)], LIGHT);
    for (let j = 0; j < 7; j++) { const u = any(-0.7, 0.8), v = any(0.15, 0.7); acc.add(k + 3, TONE.INK, ribbon([q(u, v), q(u + any(-0.04, 0.08), v - 0.12), q(u + any(-0.06, 0.12), v - any(0.18, 0.3))], w * 0.014, 0.02), u > 0.1 ? LIGHT : FAINT); }
    for (let j = 0; j < 5; j++) acc.add(k + 4, TONE.MOSS, blob(cx + any(-0.95, 0.95) * rx, b - any(-0.06, 0.08) * H, rx * any(0.08, 0.2), H * any(0.03, 0.08), 7, rng, 0.35), LIGHT);
  }
}

// ---------------------------------------------------------------------------------------------- Fels
/**
 * Zeichnung über einem fertigen Berg, tools kommt aus buildMassif(). Wenige Striche, jeder mit einer Aufgabe:
 * Jeder Berg bekommt ein oder zwei Motive, der Rest der Flanke bleibt frei. So unterscheiden sich Nachbarn.
 */
export function rockDetail(acc, sub, { meadow, wild = 1, smooth, M, top, shaded, main, hw, light, dark, bright, snowLine }, rng) {
  const any = (a, b) => a + rng() * (b - a), flow = (u, f) => main.u + (u - main.u) * (1 + 0.42 * (1 - f)), pen = Math.min(0.34, hw * 0.017);
  const low = (u, f) => top(u) < 0.2 || top(u) * f < meadow * 0.9; // auf den Matten wächst Gras
  const stroke = (pts, a, b, look = FULL) => acc.add(sub + 1, TONE.INK, ribbon(pts, pen * a, pen * b), look);
  for (let i = 0; i < 6; i++) { // wenige große Nebenflächen, oben schmal, unten breit
    const u = any(-0.65, 0.65), f = any(0.42, 0.9), l = any(0.2, 0.36), w = any(0.05, 0.11), h = top(u) * f, s = shaded(u), up = h > snowLine;
    if (low(u, f - l * 0.5)) continue;
    const tone = up ? (s ? TONE.SNOW : TONE.SNOW_S) : i % 2 ? (s ? light : dark) : (s ? TONE.INK : bright);
    acc.add(sub, tone, [M(u, f), M(u + w, f - l * 0.35), M(flow(u, f) + w * 0.5, f - l), M(flow(u, f) - w * 0.5, f - l * 0.6)], s && !(i % 2) ? VEIL : PLANE);
  }
  const motif = {
    gully() { // eine lange Rinne vom Kamm ins Tal, unten verzweigt
      const u = main.u + any(0.06, 0.36) * (rng() < 0.65 ? 1 : -1), f = any(0.7, 0.92), l = any(0.34, 0.58), mid = lerp(u, flow(u, f - l), 0.4) + any(-0.03, 0.03);
      if (low(u, f - l * 0.4)) return;
      const b = M(mid, f - l * 0.5);
      stroke([M(u, f), b, M(flow(u, f - l) - 0.03, f - l)], 0.5, 1.7);
      if (rng() < 0.6) stroke([b, M(flow(u, f - l) + any(0.05, 0.1), f - l * 0.86)], 1, 0.4);
    },
    fan() { // ein Bündel Striche an einer Stelle der Schattenseite, nach außen kürzer
      const u0 = main.u + any(0.08, 0.3), f0 = any(0.52, 0.82), n = 3 + Math.floor(rng() * 3), gap = any(0.035, 0.055);
      for (let i = 0; i < n; i++) {
        const u = u0 + i * gap, f = f0 - i * any(0.02, 0.06), l = any(0.2, 0.28) * (1 - i / (n + 1));
        if (low(u, f - l) || u > 0.9) continue;
        stroke([M(u, f), M(lerp(u, flow(u, f - l), 0.3), f - l * 0.5), M(lerp(u, flow(u, f - l), 0.7), f - l)], 1, 0.25);
      }
    },
    ledge() { // zwei, drei Absätze quer im Fels, jeder ein kurzer gebrochener Zug
      const u0 = any(-0.4, 0.2), f0 = any(0.45, 0.7);
      for (let i = 0; i < 2 + Math.floor(rng() * 2); i++) {
        const u = u0 + i * any(0.06, 0.16), f = f0 - i * any(0.1, 0.16), w = any(0.1, 0.2);
        if (low(u, f) || low(u + w, f)) continue;
        stroke([M(u, f), M(u + w * 0.45, f - 0.035), M(u + w, f - 0.015)], 1.1, 0.35);
      }
    },
    spur() { // Rippe auf der Lichtseite: ein einzelner geknickter Zug
      const u = main.u - any(0.1, 0.34), f = any(0.6, 0.84), l = any(0.24, 0.4), k = any(-0.05, 0.05);
      if (low(u, f - l)) return;
      stroke([M(u, f), M(lerp(u, flow(u, f - l), 0.35) + k, f - l * 0.45), M(flow(u, f - l), f - l)], 1.3, 0.3, LIGHT);
    },
  };
  // Rundes, altes Gebirge zeichnet weich, zerrissenes bekommt ein Motiv mehr
  const deck = smooth ? ["gully", "spur", "fan", "spur"] : ["gully", "fan", "ledge", "spur", "gully", "fan"], first = Math.floor(rng() * deck.length);
  const count = smooth ? 1 : 1 + (rng() < 0.6 ? 1 : 0) + (wild > 3 ? 1 : 0);
  for (let i = 0; i < count; i++) motif[deck[(first + i) % deck.length]]();
}

/** Hügel: Höhenstriche am Hang und Gras auf dem Rücken. */
export function hillDetail(acc, sub, { x, w, h, baseY, rise }, rng) {
  for (let i = 0; i < 5; i++) { // Licht liegt in mehreren weichen Streifen auf der linken Seite
    const t = lerp(0.14, 0.5, rng()), top = rise(t), px = x - w * 0.5 + w * t, py = baseY - top * lerp(0.5, 0.86, rng()), l = w * lerp(0.05, 0.12, rng());
    acc.add(sub - 1, TONE.HILL_L, chaikin([[px - l, py + l * 0.42], [px - l * 0.2, py - l * 0.1], [px + l, py - l * 0.3], [px + l * 0.5, py + l * 0.12], [px - l * 0.4, py + l * 0.44]], 2), FAINT);
  }
  for (let i = 0; i < 60; i++) {
    const t = lerp(0.05, 0.95, rng()), top = rise(t), f = lerp(0.2, 0.96, rng()), px = x - w * 0.5 + w * t, py = baseY - top * f, s = t > 0.5, l = h * lerp(0.03, 0.08, rng());
    if (top < h * 0.08) continue;
    acc.add(sub, s ? TONE.HILL_D : rng() < 0.5 ? TONE.HILL_D : TONE.HILL_L, ribbon([[px, py], [px + (t - 0.5) * l * 1.8, py + l]], w * 0.0045, w * 0.0015), LIGHT);
  }
}

// ---------------------------------------------------------------------------------------------- Shader
/** Ton -> Art der Fläche: 1 Fels, 2 Laub, 3 Mauerwerk, 4 Holz und Dach, 5 Boden. Plus 10, wenn er Schatten bedeutet, plus 100, wenn er selbst einen wirft. */
export function materials() {
  const T = TONE, m = new Float32Array(128), set = (v, ...t) => t.forEach((i) => { m[i] = v; });
  set(1, T.ROCK_M, T.ROCK_L, T.MORD_M, T.ASH, T.CAIRN); set(11, T.ROCK_D, T.MORD_D);
  set(2, T.LEAF_M, T.LEAF_L, T.LEAF_Y, T.PINE_M, T.PINE_L, T.MIRK_M, T.MOSS); set(12, T.LEAF_D, T.PINE_D, T.MIRK_D);
  set(3, T.WHITE, T.STONE_L, T.TOWER_M); set(13, T.WHITE_D, T.STONE, T.TOWER_D);
  set(4, T.BARK, T.BARK_L, T.ROOF_R, T.ROOF_B, T.THATCH); set(14, T.BARK_D, T.ROOF_RD, T.ROOF_BD, T.THATCH_D);
  set(5, T.HILL_M, T.HILL_L, T.GRASS, T.GRASS_L, T.EARTH); set(15, T.HILL_D);
  const lying = new Set([T.SHADOW, T.SMOKE, T.MIST, T.GLOW, T.WATER, T.WATER_L, T.FOAM, T.RIVER, T.RIVER_BANK, T.EARTH, T.HATCH, T.GRASS, T.GRASS_L]);
  for (const t of Object.values(T)) if (!lying.has(t)) m[t] += 100;
  return m;
}

/** GLSL: eine Lage Federstriche. px = Bildpunkte je Daten-Pixel. */
export const FINE_GLSL = `
uniform float u_px;
float hatch(vec2 p, float angle, float gap, float width) {
  if (gap * u_px < 2.6) return 0.0;                                             // zu fein für den Bildschirm
  float c = cos(angle), s = sin(angle);
  vec2 q = vec2(c * p.x + s * p.y, -s * p.x + c * p.y);
  q.y += (noise(q * vec2(0.35, 0.8)) - 0.5) * gap * 0.9;                       // von Hand gezogen
  float row = floor(q.y / gap), d = abs(fract(q.y / gap) - 0.5) * gap;
  float press = noise(vec2(q.x * 0.9 / gap * 0.35, row * 7.3));                // Strich setzt ab
  float w = width * smoothstep(0.34, 0.72, press);
  return (1.0 - smoothstep(w, w + 1.3 / u_px, d)) * smoothstep(2.6, 5.0, gap * u_px) * step(0.02, w);
}`;
