/**
 * Felder als Vektor (hires_fields.js). Umriss, Furchenrichtung und Frucht kommen aus dem Export
 * (tools/web_export/fields.py), jede Parzelle ist deshalb so geformt wie die Lücke, in der sie liegt.
 * Hier entstehen Farbe, Furchen, Bewuchs und Rand. Koordinaten relativ zur Mitte, in Daten-Pixeln.
 */

import { TONE as T, fx, blob, lerp, stroke } from "./hires_art.js";
import { rect, oval, shape, line, nature, domeRing, clip } from "./hires_kit.js";

const span = (p, a, b) => a + p.rng() * (b - a);
const WASH = [0.42, 0.52, 0.62].map((a) => fx({ a, feather: 0.7 })); // Lasuren verschiedener Dichte
const FAINT = fx({ a: 0.6 });

/** Reihen quer durch die Parzelle: Linien im Abstand gap, auf den Umriss gekürzt, leicht geschwungen. */
function rows(p, ring, dir, gap, inset = 0.5) {
  const c = Math.cos(dir), s = Math.sin(dir);
  const uv = ring.map(([x, y]) => [x * c + y * s, y * c - x * s]);
  const vs = uv.map((q) => q[1]), v0 = Math.min(...vs), v1 = Math.max(...vs), bow = span(p, -0.035, 0.035);
  const out = [];
  for (let v = v0 + gap * span(p, 0.4, 0.8); v < v1 - 0.3; v += gap * span(p, 0.88, 1.12)) {
    const cuts = [];
    uv.forEach((a, i) => {
      const b = uv[(i + 1) % uv.length];
      if ((a[1] > v) !== (b[1] > v)) cuts.push(a[0] + ((v - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    });
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const a = cuts[i] + inset, b = cuts[i + 1] - inset;
      if (b - a < 1) continue;
      const at = (f) => { const u = lerp(a, b, f), w = v + bow * (u - a) * (b - u) * 0.35; return [u * c - w * s, w * c + u * s]; };
      out.push({ at, len: b - a });
    }
  }
  return out.sort((a, b) => a.at(0.5)[1] - b.at(0.5)[1]);
}

function furrows(p, list, w = 0.13) {
  for (const { at, len } of list) {
    if (p.rng() < 0.12) continue; // die Feder setzt auch einmal ab
    const a = p.rng() * 0.1, b = 1 - p.rng() * 0.14;
    line(p, 2, T.HATCH, len > 5 ? [at(a), at(0.35), at(0.68), at(b)] : [at(a), at(b)], w, w * 0.45, FAINT);
  }
}
/** Setzt entlang der Reihen etwas im ungefähren Abstand step. */
function plant(p, list, step, put, skip = 0.12) {
  list.forEach(({ at, len }, r) => {
    const n = Math.max(1, Math.round(len / step));
    for (let i = 0; i < n; i++) if (p.rng() > skip) put(...at((i + 0.5 + span(p, -0.25, 0.25)) / n), i, r);
  });
}
function inside(ring, x, y) {
  let hit = false;
  ring.forEach(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length];
    if ((ay > y) !== (by > y) && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) hit = !hit;
  });
  return hit;
}
/** Bis zu n Stellen im Feld mit Abstand d, von hinten nach vorn. */
function spots(p, ring, n, d, k = 0.8) {
  const xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]), out = [];
  for (let t = 0; t < n * 9 && out.length < n; t++) {
    const x = span(p, Math.min(...xs), Math.max(...xs)), y = span(p, Math.min(...ys), Math.max(...ys));
    if (inside(ring, x / k, y / k) && out.every((q) => Math.hypot(q[0] - x, (q[1] - y) * 1.4) > d)) out.push([x, y]);
  }
  return out.sort((a, b) => a[1] - b[1]);
}

function sheep(p, x, y) {
  p.group(); const s = p.rng() < 0.5 ? -1 : 1;
  p.add(0, T.INK, rect(x - 0.4, y - 0.4, x - 0.25, y)); p.add(0, T.INK, rect(x + 0.25, y - 0.4, x + 0.4, y));
  shape(p, 1, T.WHITE, blob(x, y - 0.65, 0.75, 0.45, 8, p.rng, 0.1), 0.12); p.add(3, T.BARK_D, oval(x + s * 0.75, y - 0.75, 0.24, 0.22, 7));
}
function cow(p, x, y) {
  p.group(); const s = p.rng() < 0.5 ? -1 : 1, q = (a, b) => [x + a * s, y + b], tone = p.rng() < 0.5 ? T.BARK : T.WHITE_D;
  for (const a of [-0.8, -0.45, 0.45, 0.75]) p.add(0, T.INK, rect(x + a * s - 0.09, y - 0.7, x + a * s + 0.09, y));
  shape(p, 1, tone, [q(-1, -1.5), q(0.9, -1.55), q(1.5, -1.3), q(1.9, -0.8), q(1.55, -0.65), q(1, -0.7), q(-0.95, -0.6)], 0.12);
}
function hay(p, x, y, s) {
  p.group(); p.add(0, T.SHADOW, oval(x + 0.4 * s, y, 1.5 * s, 0.35 * s, 10));
  const r = domeRing(x, y, 1.2 * s, 1.9 * s, 9); shape(p, 1, T.THATCH, r, 0.16); p.add(3, T.THATCH_D, clip(r, x + 0.4 * s, y - 3, x + 0.3 * s, y));
}
function hut(p, x, y) {
  p.group(); const w = span(p, 1.3, 1.8), tone = p.rng() < 0.5 ? T.ROOF_R : T.THATCH;
  p.add(0, T.SHADOW, [[x - w, y], [x + w + 1, y + 0.4], [x - w + 0.6, y + 0.4]]);
  shape(p, 1, T.WHITE, rect(x - w, y - 1.7, x + w, y), 0.18); p.add(3, T.WHITE_D, rect(x + w * 0.4, y - 1.7, x + w, y)); p.add(3, T.INK, rect(x - w * 0.5, y - 1.1, x - w * 0.05, y));
  shape(p, 4, tone, [[x - w - 0.4, y - 1.6], [x - w * 0.6, y - 3], [x + w * 0.6, y - 3], [x + w + 0.4, y - 1.6]], 0.18);
}
function scarecrow(p, x, y) {
  p.group(); p.add(0, T.BARK_D, rect(x - 0.08, y - 3.4, x + 0.08, y)); p.add(0, T.BARK_D, rect(x - 1.1, y - 2.6, x + 1.1, y - 2.4));
  shape(p, 1, T.BARK_L, [[x - 0.6, y - 2.7], [x + 0.6, y - 2.7], [x + 0.75, y - 1.2], [x - 0.75, y - 1.2]], 0.12); p.add(3, T.THATCH, oval(x, y - 3.2, 0.4, 0.42, 9)); p.add(4, T.BARK, [[x - 0.7, y - 3.4], [x, y - 4.3], [x + 0.7, y - 3.4]]);
}

const CROPS = {
  wheat(p, ring, dir) {
    p.add(1, p.rng() < 0.3 ? T.LEAF_Y : T.THATCH, ring, WASH[1 + (p.rng() < 0.4)]);
    const list = rows(p, ring, dir, span(p, 1.15, 1.6)); furrows(p, list);
    if (p.rng() < 0.3) { for (const [x, y] of spots(p, ring, 2 + Math.floor(p.rng() * 4), 2.8, 0.7)) hay(p, x, y, span(p, 0.6, 0.95)); return; }
    plant(p, list, 1, (x, y) => p.add(3, p.rng() < 0.6 ? T.THATCH_D : T.GOLD, stroke(x, y + 0.2, x + span(p, 0, 0.3), y - span(p, 0.5, 0.95), 0.17, 0.06)), 0.25);
  },
  meadow(p, ring) {
    p.add(1, p.rng() < 0.5 ? T.GRASS_L : T.GRASS, ring, WASH[Math.floor(p.rng() * 2)]);
    for (const [x, y] of spots(p, ring, 14, 1.6)) for (const k of [-0.2, 0, 0.2]) p.add(2, T.LEAF_M, stroke(x + k, y, x + k * 2.2, y - 0.75, 0.15, 0.04));
    if (p.rng() < 0.35) for (const [x, y] of spots(p, ring, 2, 4, 0.6)) hay(p, x, y, span(p, 0.6, 0.85));
  },
  plough(p, ring, dir) {
    p.add(1, T.EARTH, ring, WASH[1 + (p.rng() < 0.5)]);
    for (const { at } of rows(p, ring, dir, span(p, 0.9, 1.25))) line(p, 2, T.BARK, [at(0.02), at(0.5), at(0.98)], 0.22, 0.14, FAINT);
  },
  veg(p, ring, dir) {
    p.add(1, T.EARTH, ring, WASH[1]);
    const mix = [T.LEAF_M, T.LEAF_L, T.MOSS, T.GRASS], bed = 2 + Math.floor(p.rng() * 3);
    plant(p, rows(p, ring, dir, span(p, 1.35, 1.75), 0.8), 1.05, (x, y, i, r) => p.add(3, mix[Math.floor(r / bed) % 4], blob(x, y, 0.38, 0.28, 7, p.rng, 0.2)));
    if (p.rng() < 0.1) scarecrow(p, span(p, -1, 1), 0.6);
  },
  flower(p, ring, dir) {
    p.add(1, T.GRASS, ring, WASH[1]);
    const tone = [T.GOLD, T.WHITE, T.ROOF_B, T.ROOF_R][Math.floor(p.rng() * 4)], list = rows(p, ring, dir, 1.35, 0.7);
    plant(p, list, 0.9, (x, y) => p.add(2, T.LEAF_M, stroke(x, y + 0.3, x, y - 0.3, 0.16, 0.08)), 0.1);
    plant(p, list, 0.9, (x, y) => p.add(3, tone, oval(x, y - 0.35, 0.24, 0.2, 6)), 0.25);
  },
  orchard(p, ring) {
    p.add(1, T.GRASS_L, ring, WASH[0]);
    const kind = p.rng() < 0.5 ? T.ROOF_R : p.rng() < 0.5 ? T.WHITE : T.GOLD;
    for (const [x, y] of spots(p, ring, 5 + Math.floor(p.rng() * 9), span(p, 2.7, 3.6), 0.85)) {
      p.group(); const r = span(p, 1, 1.5), c = blob(x, y - r * 1.35, r, r * 0.9, 9, p.rng, 0.14);
      p.add(0, T.SHADOW, oval(x + 0.4, y, r * 0.9, 0.3, 9)); p.add(0, T.BARK_D, rect(x - 0.15, y - r, x + 0.15, y));
      shape(p, 1, p.rng() < 0.7 ? T.LEAF_M : T.LEAF_Y, c, 0.17); p.add(3, T.LEAF_D, clip(c, x + r * 0.35, y - 4, x + r * 0.1, y)); p.add(3, T.LEAF_L, blob(x - r * 0.35, y - r * 1.7, r * 0.35, r * 0.25, 7, p.rng, 0.15));
      for (let i = 0; i < 4; i++) p.add(4, kind, oval(x + span(p, -0.65, 0.65) * r, y - r * span(p, 0.9, 1.9), 0.16, 0.16, 6));
    }
  },
  pasture(p, ring) {
    p.add(1, T.GRASS_L, ring, WASH[0]); p.fenced = true;
    const beast = p.rng() < 0.55 ? sheep : cow;
    for (const [x, y] of spots(p, ring, 2 + Math.floor(p.rng() * 6), 2.4, 0.75)) beast(p, x, y);
  },
  vine(p, ring, dir) {
    p.add(1, p.rng() < 0.6 ? T.EARTH : T.GRASS, ring, WASH[0]);
    const list = rows(p, ring, dir, span(p, 1.75, 2.3), 0.9), old = p.rng() < 0.3;
    for (const { at } of list) line(p, 2, T.SHADOW, [at(0), at(0.5), at(1)].map(([x, y]) => [x + 0.2, y + 0.35]), 0.55);
    plant(p, list, 1.35, (x, y) => {
      const w = span(p, 0.55, 0.85), b = blob(x, y - 0.45, w, span(p, 0.4, 0.58), 8, p.rng, 0.18);
      p.add(3, T.BARK_D, stroke(x, y + 0.25, x, y - 0.4, 0.16)); p.add(4, old && p.rng() < 0.5 ? T.LEAF_Y : p.rng() < 0.65 ? T.LEAF_M : T.MOSS, b);
      p.add(5, T.LEAF_L, blob(x - w * 0.3, y - 0.65, w * 0.4, 0.16, 6, p.rng, 0.2)); if (p.rng() < 0.35) p.add(6, T.ROOF_RD, oval(x + 0.2, y - 0.25, 0.17, 0.2, 6));
    }, 0.08);
    if (p.rng() < 0.16) hut(p, span(p, -2, 2), 1);
  },
};

/** Ränder: Hecke, Zaun, Bruchsteinmauer oder nichts, nie rundherum und nie auf jeder Seite gleich. */
function border(p, ring) {
  p.group();
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = p.rng();
    const at = (d) => [lerp(a[0], b[0], d / len), lerp(a[1], b[1], d / len)];
    if (len < 2) return;
    if (p.fenced && k < 0.85) {
      for (let d = 0; d < len; d += 1.5) { const [x, y] = at(d); p.add(0, T.BARK_D, stroke(x, y + 0.2, x, y - 0.95, 0.2)); }
      for (const h of [0.35, 0.75]) line(p, 1, T.BARK_L, [a, b].map(([x, y]) => [x, y - h]), 0.17);
    } else if (k < 0.34) {
      for (let d = span(p, 0, 1.5); d < len; d += span(p, 0.8, 2.6)) {
        const [x, y] = at(d), r = span(p, 0.45, 1.05), c = blob(x, y - r * 0.35, r, r * 0.66, 8, p.rng, 0.18);
        shape(p, 0, p.rng() < 0.7 ? T.LEAF_M : T.MOSS, c, 0.14); p.add(2, T.LEAF_L, blob(x - r * 0.3, y - r * 0.6, r * 0.4, r * 0.2, 6, p.rng, 0.2));
      }
    } else if (k < 0.42) {
      for (let d = 0.3; d < len; d += span(p, 0.6, 1)) { const [x, y] = at(d); shape(p, 0, p.rng() < 0.5 ? T.STONE : T.STONE_L, blob(x, y - 0.15, 0.42, 0.28, 6, p.rng, 0.2), 0.11); }
    }
  });
  if (p.rng() < 0.2) { // ein Baum im Eck
    const [x, y] = ring[Math.floor(p.rng() * ring.length)], h = span(p, 4, 6.5);
    nature(p, `tree_leaf_${Math.floor(p.rng() * 9)}`, x, y, h * 0.75, h);
  }
}

export function drawField(p, _, { ring: flat, crop, dir }) {
  const ring = [];
  for (let i = 0; i < flat.length; i += 2) ring.push([flat[i], flat[i + 1]]);
  p.group(); CROPS[crop](p, ring, dir); border(p, ring);
}
