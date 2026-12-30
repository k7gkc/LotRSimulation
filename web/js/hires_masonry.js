/**
 * Altes Mauerwerk (hires_masonry.js): Ruinen aus einzelnen Steinen statt aus glatten Platten. Die Bruchkante ergibt sich
 * aus den Lagen, Moos liegt nur auf freien Oberseiten, der Fuß steckt im Boden. Für die Reste des Nordreichs.
 * Lokale Koordinaten wie in hires_kit.js.
 */

import { TONE as T, blob, chaikin, fx, lerp } from "./hires_art.js";
import { either, archRing, line, offset, oval, shape } from "./hires_kit.js";
import { ruinRun } from "./hires_solids.js";

export const OLD = { l: T.STONE, m: T.STONE_L, d: T.ROCK_M, dd: T.ROCK_D };
const OWN = fx({ own: true }), SHADE = fx({ a: 0.5 }), SOFT = fx({ a: 0.7 }), THIN = fx({ a: 0.55 });

const heightAt = (crown, u) => {
  for (let i = 1; i < crown.length; i++) if (u <= crown[i][0]) { const [a, h] = crown[i - 1], [b, g] = crown[i]; return lerp(h, g, (u - a) / (b - a || 1)); }
  return crown.at(-1)[1];
};

/**
 * Mauerrest von x0 bis x1 mit Fußlinie y. crown: [[0..1, Höhe], ...] ist die Bruchkante.
 * o: arches [[Mitte, Breite, Höhe]] offene Spitzbögen (Rundbogen mit o.round), course Lagenhöhe, moss 0..1, m Baustoff
 */
export function oldWall(p, x0, x1, y, crown, o = {}) {
  let blocks;
  either(p, () => { blocks = oldWallArt(p, x0, x1, y, crown, o); }, () => ruinRun(p, x0, x1, y, Math.max(...crown.map((q) => q[1])), o.m ?? OLD, { crown: (u) => heightAt(crown, u), holes: o.arches, round: o.round, course: o.course, thick: 0.9 }));
  return blocks;
}
function oldWallArt(p, x0, x1, y, crown, o = {}) {
  const m = o.m ?? OLD, ch = o.course ?? 0.62, arches = o.arches ?? [], w = x1 - x0, rows = Math.ceil(Math.max(...crown.map((q) => q[1])) / ch), blocks = [];
  const open = (x, yy) => arches.some(([ax, aw, ah]) => { const d = Math.abs(x - ax) / (aw / 2 + 0.25), top = yy / (ah + 0.2); return top < 1 && d < (top < 0.55 ? 1 : 1 - (top - 0.55) / 0.5); });
  for (let r = 0; r < rows; r++) {
    let x = x0;
    while (x < x1 - 0.05) {
      let b = Math.min(x1, x + ch * (x === x0 && r % 2 ? 0.8 : 1.3 + p.rng() * 1.3));
      if (x1 - b < ch * 0.7) b = x1;
      const mid = (x + b) / 2;
      if ((r + 0.5) * ch <= Math.min(heightAt(crown, (lerp(x, b, 0.15) - x0) / w), heightAt(crown, (lerp(x, b, 0.85) - x0) / w)) && !open(mid, (r + 0.5) * ch)) blocks.push([r, x, b, y - r * ch]);
      x = b;
    }
  }
  const covered = (r, a, b) => blocks.some(([q, c, d]) => q === r + 1 && c < b - 0.2 && d > a + 0.2);
  p.group();
  const feet = blocks.filter((q) => q[0] === 0); // je zusammenhängendem Fuß eine Kante, an der Schatten und Gras ansetzen
  for (let i = 0; i < feet.length;) {
    let j = i; while (j + 1 < feet.length && feet[j + 1][1] - feet[j][2] < 0.1) j++;
    const tall = heightAt(crown, ((feet[i][1] + feet[j][2]) / 2 - x0) / w);
    p.add(0, T.INK, [[feet[i][1] - 0.1, y - ch], [feet[j][2] + 0.1, y - ch], [feet[j][2] + 0.1, y + 0.08], [feet[i][1] - 0.1, y + 0.08]], fx({ tall }));
    i = j + 1;
  }
  for (const [r, a, b, yb] of blocks) {
    const t = yb - ch, j = () => (p.rng() - 0.5) * 0.13, dark = a > x0 + w * 0.74, top = !covered(r, a, b), g = p.rng();
    // Freie Steine sind abgewittert: eine Ecke fehlt, die Oberkante ist uneben
    const chip = top ? ch * (0.15 + p.rng() * 0.5) : 0, left = top && p.rng() < 0.5, c0 = left ? chip : top ? j() : 0, c1 = left || !top ? (top ? j() : 0) : chip;
    const ring = (e, s = 0) => [[a - e, t + c0 - s], [lerp(a, b, 0.35), t + (top ? Math.min(c0, 0) + j() * 0.6 : 0) - s], [lerp(a, b, 0.7), t + (top ? Math.min(c1, 0) : 0) - s], [b + e, t + c1 - s], [b + e, yb + e * 0.5], [a - e, yb + e * 0.5]];
    p.add(0, T.INK, ring(0.09, 0.09), OWN);
    p.add(1, dark ? m.dd : m.d, ring(0));
    p.add(2, dark ? (g < 0.75 ? m.d : m.l) : g < 0.7 ? m.l : g < 0.9 ? m.m : m.d, [[a + 0.03, t + 0.04 + c0], [b - 0.05, t + 0.04 + c1], [b - 0.05 + j() * 0.3, yb - 0.05], [a + 0.03, yb - 0.04 + j() * 0.3]]);
    if (top) p.add(3, dark ? m.l : m.m, [[a + 0.03, t + 0.02 + c0], [b - 0.06, t + 0.02 + c1], [b - 0.1, t + 0.17 + c1], [a + 0.1, t + 0.17 + c0]], SOFT);
    if (top && p.rng() < (o.moss ?? 0.4)) p.add(5, T.MOSS, chaikin([[a + 0.1, t + 0.16], [lerp(a, b, 0.3), t - 0.16], [lerp(a, b, 0.7), t - 0.12], [b - 0.05, t + 0.12], [lerp(a, b, 0.6), t + 0.34]], 1));
  }
  for (const [ax, aw, ah] of arches) { // Bogensteine, soweit die Mauer noch darüber steht
    if (heightAt(crown, (ax - x0) / w) < ah + 0.3) continue;
    const pointed = !o.round, inner = archRing(ax, y, aw, ah, pointed), outer = archRing(ax, y, aw + ch, ah + ch * 0.62, pointed), band = outer.concat(inner.slice().reverse());
    p.add(3, T.INK, offset(band, 0.06), OWN); p.add(4, m.l, band);
    p.add(5, m.d, outer.slice(-3).concat(inner.slice(-3).reverse()), SHADE);
    for (let i = 1; i < 7; i++) { const a = (i / 7) * Math.PI, c = -Math.cos(a), s = Math.sin(a); line(p, 6, T.HATCH, [[ax + c * aw * 0.5, y - ah * 0.55 - s * ah * 0.36], [ax + c * (aw * 0.5 + ch * 0.45), y - ah * 0.55 - s * (ah * 0.36 + ch * 0.5)]], 0.09); }
  }
  return blocks;
}

/** Säulenstumpf aus Trommeln, oben schräg abgebrochen. */
export function oldColumn(p, x, y, w, h, m = OLD) {
  p.card(x, y, () => oldColumnArt(p, x, y, w, h, m));
}
function oldColumnArt(p, x, y, w, h, m = OLD) {
  const n = Math.max(1, Math.round(h / (w * 1.1))), dh = h / n, e = w / 2;
  p.group();
  shape(p, 0, m.m, [[x - e * 1.4, y], [x - e * 1.3, y - w * 0.3], [x + e * 1.3, y - w * 0.3], [x + e * 1.4, y]], 0.12);
  for (let i = 0; i < n; i++) {
    const d = (p.rng() - 0.5) * w * 0.1, b = y - w * 0.3 - i * dh, t = b - dh, cut = i === n - 1 ? w * (0.15 + p.rng() * 0.3) : 0, l = 2 + i * 3;
    shape(p, l, m.l, [[x + d - e, b], [x + d - e, t], [x + d + e, t + cut], [x + d + e, b]], 0.12);
    p.add(l + 2, m.d, [[x + d + e * 0.25, b], [x + d + e * 0.25, t + cut * 0.6], [x + d + e, t + cut], [x + d + e, b]], SOFT);
    if (!cut) p.add(l + 2, m.d, [[x + d - e, t + 0.14], [x + d + e, t + 0.14], [x + d + e, t], [x + d - e, t]], SHADE);
  }
}

/** Umgestürzte Säulentrommel, halb im Gras versunken. dir: wohin die Schnittfläche zeigt. */
export function drum(p, x, y, r, len, dir = 1, m = OLD) {
  p.panel(x, y, () => drumArt(p, x, y, r, len, dir, m));
}
function drumArt(p, x, y, r, len, dir = 1, m = OLD) {
  p.group();
  p.add(0, T.SHADOW, oval(x + r * 0.5, y + 0.05, len * 0.62 + r, r * 0.36, 12));
  shape(p, 1, m.l, [[x - len / 2, y - r * 1.5], [x + len / 2, y - r * 1.5], [x + len / 2, y], [x - len / 2, y]], 0.12);
  p.add(3, m.d, [[x - len / 2, y - r * 0.65], [x + len / 2, y - r * 0.65], [x + len / 2, y], [x - len / 2, y]], SOFT);
  shape(p, 4, m.m, oval(x + (dir * len) / 2, y - r * 0.75, r * 0.42, r * 0.75, 14), 0.12);
  p.add(6, m.d, oval(x + (dir * len) / 2, y - r * 0.75, r * 0.14, r * 0.26, 8));
  if (p.rng() < 0.6) p.add(6, T.MOSS, chaikin([[x - len * 0.3, y - r * 1.42], [x - len * 0.05, y - r * 1.66], [x + len * 0.2, y - r * 1.45], [x, y - r * 1.2]], 1));
}

/** Felsnase, die aus dem Hang wächst: gebrochene Platten, der Fuß verliert sich im Gras. */
export function outcrop(p, x, y, w, h, tones = [T.ROCK_M, T.ROCK_L, T.ROCK_D]) {
  p.card(x, y, () => outcropArt(p, x, y, w, h, tones));
}
function outcropArt(p, x, y, w, h, tones = [T.ROCK_M, T.ROCK_L, T.ROCK_D]) {
  const e = w / 2, k = (p.rng() - 0.55) * 0.5, j = (a) => (p.rng() - 0.5) * a, f = fx({ foot: { y: y + h * 0.12, len: h * 0.34 } });
  const top = [[x - e, y], [x - e * (0.92 + j(0.1)), y - h * (0.5 + j(0.25))], [x - e * (0.6 + j(0.2)), y - h * (0.84 + j(0.2))], [x + e * k, y - h], [x + e * (k + 0.42), y - h * (0.88 + j(0.16))], [x + e * 0.8, y - h * (0.6 + j(0.3))], [x + e, y - h * 0.08]];
  const ring = [...top, [x + e * 0.6, y + h * 0.12], [x - e * 0.6, y + h * 0.12]], mid = [x + e * (k + 0.1), y - h * 0.42];
  p.group();
  p.add(0, T.INK, offset(ring, 0.09), f); p.add(1, tones[0], ring, f);
  p.add(2, tones[1], [top[1], top[2], top[3], [lerp(top[3][0], mid[0], 0.6), lerp(top[3][1], mid[1], 0.6)], [x - e * 0.4, y - h * 0.56]], fx({ a: 0.7, foot: f.foot }));
  p.add(2, tones[2], [top[3], top[4], top[5], top[6], [x + e * 0.6, y + h * 0.12], [x + e * 0.12, y + h * 0.1], mid], f);
  line(p, 3, T.INK, [top[3], mid, [x + e * 0.05, y - h * 0.05]], 0.15, 0.04, THIN);
  for (let i = 0; i < 3; i++) { const u = lerp(-0.7, 0.8, p.rng()), v = 0.2 + p.rng() * 0.35; line(p, 3, T.INK, [[x + e * u, y - h * v], [x + e * (u + 0.06), y - h * (v - 0.12)], [x + e * (u + 0.02), y - h * (v - 0.2)]], 0.12, 0.03, THIN); }
}

/** Grasnarbe mit einzelnen Halmen vor einem Fuß, damit nichts wie abgeschnitten endet. */
export function turf(p, x0, x1, y, h = 0.8, tone = T.GRASS) {
  p.panel((x0 + x1) / 2, y, () => turfArt(p, x0, x1, y, h, tone));
}
function turfArt(p, x0, x1, y, h = 0.8, tone = T.GRASS) {
  p.group();
  for (let x = x0; x < x1; x += 0.35 + p.rng() * 0.7) { const s = h * (0.5 + p.rng() * 0.7), d = (p.rng() - 0.4) * 0.6, q = y + (p.rng() - 0.4) * 0.5; line(p, 0, p.rng() < 0.4 ? T.LEAF_D : tone, [[x, q], [x + d * 0.4, q - s * 0.6], [x + d, q - s]], 0.15, 0.03, SOFT); }
}

/** Trümmerblöcke eines Mauersturzes: eckig, verkippt, nach vorn kleiner. */
export function fallenBlocks(p, x, y, rx, n, m = OLD) {
  p.group();
  const list = Array.from({ length: n }, () => [x + (p.rng() + p.rng() - 1) * rx, y + (p.rng() - 0.4) * 1.3]).sort((a, b) => a[1] - b[1]);
  list.forEach(([bx, by], i) => {
    const w = 0.55 + p.rng() * 0.6, h = w * 0.62, a = (p.rng() - 0.5) * 0.7, c = Math.cos(a), s = Math.sin(a), q = (u, v) => [bx + u * c - v * s, by + u * s + v * c], l = i * 3;
    p.card(bx, by, () => {
    shape(p, l, p.rng() < 0.7 ? m.l : m.m, [q(-w / 2, -h), q(w / 2, -h), q(w / 2, 0), q(-w / 2, 0)], 0.11);
    p.add(l + 2, m.d, [q(-w / 2, -h * 0.4), q(w * 0.25, -h * 0.45), q(w * 0.25, -h), q(w / 2, -h), q(w / 2, 0), q(-w / 2, 0)], SOFT);
    });
  });
  p.group();
}
export const mossy = (p, x, y, rx, ry) => { p.group(); p.add(0, T.MOSS, blob(x, y, rx, ry, 11, p.rng, 0.25), THIN); };
