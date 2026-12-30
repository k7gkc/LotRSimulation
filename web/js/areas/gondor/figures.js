/** Kleine Bausteine für den Bereich Rohan und Gondor: Menschen, Pferde, Karren, Stümpfe, Stämme, Hügel. */

import { TONE as T, blob, chaikin } from "../../hires_art.js";
import { domeRing, line, oval, rect, shape } from "../../hires_kit.js";

/**
 * Mensch im Mantel, gut sieben Köpfe hoch (etwa 4 Einheiten mal k). Das Gesicht liegt im Schatten.
 * o: spear (Länge), shield (Ton), hood (Ton), helm (Ton), hair (Ton), sit (sitzt auf Höhe y), lean
 */
export function folk(p, x, y, k, cloak, o = {}) {
  const q = (dx, dy) => [x + (dx - (o.lean ?? 0) * dy * 0.1) * k, y + dy * k];
  const w = (pts) => pts.map(([a, b]) => q(a, b));
  const up = o.sit ? 1.75 : 0; // im Sitzen rückt der Oberkörper um die Beinlänge herunter
  const s = (pts) => w(pts.map(([a, b]) => [a, b + up]));
  p.group();
  if (o.sit) { for (const d of [0, 0.3]) line(p, 0, T.BARK_D, w([[0.1 - d, -0.1], [0.95 - d, -0.15], [1.05 - d, 1.25]]), 0.26 * k, 0.17 * k); }
  else {
    line(p, 0, T.BARK_D, w([[-0.16, -1.8], [-0.26, -0.9], [-0.36, 0]]), 0.28 * k, 0.17 * k);
    line(p, 0, T.BARK_D, w([[0.16, -1.8], [0.24, -0.9], [0.42, 0]]), 0.28 * k, 0.17 * k);
  }
  const hem = o.sit ? -1.7 : -0.85;
  shape(p, 1, cloak, s([[-0.3, -3.3], [0.32, -3.3], [0.44, -2.6], [0.38, -1.9], [0.58, hem], [0.2, hem - 0.12], [-0.14, hem + 0.1], [-0.56, hem - 0.05], [-0.36, -1.9], [-0.46, -2.7]]), 0.1);
  p.add(3, T.SHADOW, s([[0.04, -3.28], [0.32, -3.3], [0.44, -2.6], [0.38, -1.9], [0.58, hem], [0.14, hem - 0.1]]));
  p.group();
  shape(p, 0, o.skin ?? T.SAND, s([[-0.2, -3.82], [0.02, -3.94], [0.24, -3.78], [0.22, -3.46], [0.02, -3.32], [-0.18, -3.48]]), 0.08);
  p.add(1, T.SHADOW, s([[-0.04, -3.8], [0.24, -3.78], [0.22, -3.46], [0.02, -3.32], [-0.04, -3.44]]));
  if (o.hood !== undefined) p.add(2, o.hood, s([[-0.34, -3.3], [-0.3, -3.84], [-0.04, -4.06], [0.3, -3.92], [0.36, -3.5], [0.2, -3.7], [-0.04, -3.82], [-0.2, -3.62]]));
  else if (o.helm !== undefined) { p.add(2, o.helm, s([[-0.28, -3.68], [-0.2, -3.94], [0.02, -4.26], [0.24, -3.94], [0.3, -3.68]])); line(p, 3, o.helm, s([[0.02, -3.72], [0.02, -3.5]]), 0.08 * k); }
  else p.add(2, o.hair ?? T.BARK, s([[-0.3, -3.46], [-0.28, -3.86], [0, -4.02], [0.28, -3.88], [0.28, -3.6], [0.1, -3.78], [-0.14, -3.72]]));
  if (o.spear) {
    line(p, 3, T.BARK_D, w([[0.66, o.sit ? 0.4 : 0], [0.66, -o.spear]]), 0.11 * k);
    p.add(4, T.STONE_L, w([[0.52, -o.spear + 0.05], [0.66, -o.spear - 0.7], [0.8, -o.spear + 0.05]]));
  }
  if (o.shield !== undefined) { shape(p, 5, o.shield, oval(...q(-0.4, -2.35 + up), 0.5 * k, 0.58 * k, 12), 0.1); p.add(7, T.GOLD, oval(...q(-0.4, -2.35 + up), 0.12 * k, 0.14 * k, 6)); }
}

/**
 * Pferd von der Seite, Blick nach s (1 rechts, -1 links). Widerrist bei 3,3 Einheiten mal k,
 * Kopf etwa zwei Fünftel davon, Beine mit Gelenken. o: graze, run, mane, leg
 */
export function steed(p, x, y, k, s, coat, o = {}) {
  const at = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
  const mane = o.mane ?? T.INK, r = o.run ? 1 : 0;
  const leg = (tone, a, knee, hoof, lift = 0) => {
    const pts = at([[a, -2.3], [a + knee, -1.15 - lift * 0.4], [a + hoof, -lift]]);
    line(p, 0, T.BARK_D, pts, 0.42 * k, 0.2 * k); // dünne dunkle Kontur, damit helle Beine tragen
    line(p, 1, tone, pts, 0.26 * k, 0.1 * k);
  };
  p.group(); // abgewandte Beine
  leg(o.leg ?? T.BARK_D, -1.5, -0.3 + r * 0.5, 0.05 + r * 1.1); leg(o.leg ?? T.BARK_D, 1.35, 0.1 - r * 0.2, -0.05 - r * 1);
  p.group();
  leg(o.leg ?? coat, -2, -0.42 - r * 0.5, -0.1 - r * 1.2); leg(o.leg ?? coat, 1.8, 0.12 + r * 0.8, 0.02 + r * 1.3, r * 0.5);
  shape(p, 2, coat, chaikin(at([[-2.4, -3.05], [-1.6, -3.35], [-0.3, -3.02], [1, -3.34], [2, -3], [2.3, -2.4], [1.7, -1.95], [0.4, -1.9], [-1, -2.05], [-2, -2], [-2.5, -2.5]]), 2), 0.12);
  p.add(4, T.SHADOW, chaikin(at([[-2.1, -2.2], [-0.6, -2.35], [1.4, -2.25], [2.2, -2.45], [1.7, -1.95], [0.4, -1.9], [-1, -2.05], [-2, -2]]), 1));
  const neck = o.graze
    ? [[1.1, -3.3], [2.4, -2.85], [3.15, -1.7], [2.85, -1.35], [2.3, -2], [1.5, -2.3]]
    : [[0.9, -3.3], [1.9, -4.15], [2.75, -4.72], [3.1, -4.5], [2.75, -3.75], [2.35, -2.6]];
  shape(p, 3, coat, chaikin(at(neck), 1), 0.12);
  const head = o.graze
    ? [[2.75, -1.8], [3.2, -1.75], [3.55, -0.75], [3.5, -0.2], [3.15, -0.15], [2.8, -1]]
    : [[2.65, -4.68], [3.1, -4.76], [3.55, -4.3], [4.05, -3.72], [3.88, -3.44], [3.55, -3.56], [2.95, -4.1]];
  shape(p, 5, coat, chaikin(at(head), 1), 0.1);
  const ear = o.graze ? [[2.8, -1.75], [2.62, -2.2], [3.05, -1.85]] : [[2.68, -4.65], [2.72, -5.14], [2.98, -4.74]];
  shape(p, 6, coat, at(ear), 0.08);
  line(p, 7, mane, at(o.graze ? [[1.3, -3.35], [2.45, -2.95], [3.1, -1.85]] : [[1.05, -3.36], [1.9, -4.24 - r * 0.15], [2.72, -4.82]]), 0.34 * k, 0.12 * k);
  line(p, 0, mane, at([[-2.3, -3], [-2.95 - r * 0.6, -2.55], [-3.05 - r * 1.1, -1.15 - r * 1.2]]), 0.52 * k, 0.08 * k);
}

/** Reiter mit Speer und Helm oder Kapuze, der Mantel liegt auf der Kruppe. */
export function rider(p, x, y, k, s, coat, cloak, o = {}) {
  steed(p, x, y, k, s, coat, o);
  p.group();
  shape(p, 0, cloak, [[x - 0.1 * s * k, y - 4.4 * k], [x - 1.7 * s * k, y - 3.4 * k], [x - 2.2 * s * k, y - 2.5 * k], [x - 0.9 * s * k, y - 2.9 * k]], 0.08);
  folk(p, x - 0.1 * s * k, y - 3.1 * k, k * 0.95, cloak, { sit: true, spear: o.spear, hood: o.hood, helm: o.helm ?? (o.hood === undefined ? T.STONE_L : undefined) });
}

/** Der alte Grenzstein Gondors mit drei Kerben, schief und halb versunken: das Leitmotiv des Bereichs. */
export function oldStone(p, x, y, k = 1, lean = 0.3) {
  const q = (dx, dy) => [x + (dx - dy * lean * 0.3) * k, y + dy * k];
  p.group();
  shape(p, 0, T.STONE_L, [q(-0.55, 0.1), q(-0.5, -1.7), q(-0.2, -2.15), q(0.25, -2.05), q(0.5, -1.55), q(0.55, 0.1)], 0.12);
  p.add(2, T.ROCK_D, [q(0.14, -2.06), q(0.25, -2.05), q(0.5, -1.55), q(0.55, 0.1), q(0.16, 0.1)]);
  for (const h of [-1.55, -1.15, -0.75]) line(p, 3, T.INK, [q(-0.34, h), q(0.08, h - 0.06)], 0.1 * k);
  p.add(4, T.MOSS, [q(-0.7, 0.2), q(-0.5, -0.5), q(-0.1, -0.2), q(0.3, -0.4), q(0.6, 0.2)]);
}

/** Planwagen oder offener Karren, Deichsel nach s. */
export function cart(p, x, y, k, s, cover = null) {
  const at = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
  p.group();
  line(p, 0, T.BARK_D, at([[2.2, -1.3], [4.4, -0.7]]), 0.24 * k);
  shape(p, 0, T.BARK_L, at([[-2.4, -2.2], [2.4, -2.2], [2.2, -1], [-2.2, -1]]), 0.18);
  if (cover !== null) { shape(p, 2, cover, chaikin(at([[-2.3, -2.2], [-2.2, -3.8], [-1, -4.6], [1, -4.6], [2.2, -3.8], [2.3, -2.2]]), 1), 0.2); for (const a of [-0.9, 0.5]) line(p, 4, T.HATCH, at([[a, -4.5], [a - 0.1, -2.3]]), 0.14); }
  else for (const [a, b, r] of [[-1.2, -2.7, 0.8], [0.2, -2.9, 0.95], [1.4, -2.6, 0.7]]) shape(p, 2, a > 0 ? T.THATCH_D : T.SAND, oval(...at([[a, b]])[0], r * k, r * 0.75 * k, 9), 0.16);
  p.group();
  for (const a of [-1.3, 1.3]) {
    const [cx, cy] = at([[a, -0.95]])[0];
    shape(p, 0, T.BARK, oval(cx, cy, 0.95 * k, 0.95 * k, 12), 0.18);
    for (let i = 0; i < 3; i++) { const w = (i * Math.PI) / 3; line(p, 2, T.BARK_D, [[cx - Math.cos(w) * 0.85 * k, cy - Math.sin(w) * 0.85 * k], [cx + Math.cos(w) * 0.85 * k, cy + Math.sin(w) * 0.85 * k]], 0.14); }
  }
}

/** Nur Klickfläche: das Bild steht in places.js im Ort. Die winzige Fläche liegt verdeckt darunter. */
export const inPlace = (p) => p.add(0, T.STONE, oval(0, -0.6, 0.15, 0.1, 8));

export function stump(p, x, y, k) {
  p.group();
  shape(p, 0, T.BARK, [[x - 1.5 * k, y], [x - 0.9 * k, y - 0.4], [x - 0.8 * k, y - 1.7 * k], [x + 0.8 * k, y - 1.7 * k], [x + 0.9 * k, y - 0.4], [x + 1.6 * k, y + 0.1]], 0.2);
  p.add(2, T.BARK_D, [[x + 0.2 * k, y - 1.7 * k], [x + 0.8 * k, y - 1.7 * k], [x + 0.9 * k, y - 0.4], [x + 1.6 * k, y + 0.1], [x + 0.3 * k, y]]);
  shape(p, 3, T.THATCH, oval(x, y - 1.7 * k, 0.82 * k, 0.36 * k, 10), 0.14);
}

export function log(p, x, y, len, a, k = 1) {
  const c = Math.cos(a), d = Math.sin(a), e = [x + c * len, y + d * len];
  p.group();
  line(p, 0, T.INK, [[x, y], e], 1.6 * k, 1.4 * k);
  line(p, 1, T.BARK_L, [[x, y], e], 1.25 * k, 1.05 * k);
  line(p, 2, T.BARK_D, [[x, y + 0.34 * k], [e[0], e[1] + 0.3 * k]], 0.4 * k, 0.3 * k);
  shape(p, 3, T.THATCH, oval(x, y, 0.42 * k, 0.66 * k, 9), 0.12);
}

/** Grasbewachsener Grabhügel: ungleicher, weicher Umriss, Schatten rechts, Halme statt Glanzfleck. */
export function mound(p, x, y, rx, ry, tone = T.GRASS) {
  const lean = (p.rng() - 0.5) * 0.36, bump = [0.62 + p.rng() * 0.24, 0.86 + p.rng() * 0.2, 0.9 + p.rng() * 0.18, 0.55 + p.rng() * 0.28];
  const crest = chaikin([[x - rx, y], [x - rx * (0.76 - lean * 0.3), y - ry * bump[0]], [x + rx * (lean - 0.3), y - ry * bump[1]], [x + rx * (lean + 0.22), y - ry * bump[2]], [x + rx * (0.76 + lean * 0.2), y - ry * bump[3]], [x + rx, y]], 3, false);
  const hill = [...crest, ...chaikin([[x + rx, y], [x + rx * 0.45, y + ry * 0.14], [x - rx * 0.1, y + ry * 0.07], [x - rx * 0.62, y + ry * 0.15], [x - rx, y]], 2, false)];
  const top = (q) => crest.reduce((a, c) => (Math.abs(c[0] - q) < Math.abs(a[0] - q) ? c : a))[1];
  p.group();
  shape(p, 0, tone, hill, 0.09);
  p.add(2, T.HILL_D, [...crest.filter(([q]) => q > x + rx * 0.3), ...chaikin([[x + rx, y], [x + rx * 0.45, y + ry * 0.12], [x + rx * 0.55, y - ry * 0.28], [x + rx * 0.34, y - ry * 0.56]], 2, false)]);
  const blade = (bx, by, t, h) => line(p, 3, t, [[bx, by], [bx + (p.rng() - 0.5) * 0.45, by - h]], 0.17, 0.04);
  for (let i = 0; i < rx * 5; i++) { const q = x + (p.rng() - 0.5) * rx * 1.7, t = top(q); blade(q, t + (y - t) * p.rng() + 0.3, p.rng() < 0.55 ? T.HILL_D : T.GRASS_L, 0.4 + p.rng() * 0.5); }
  for (let i = 0; i < rx * 1.6; i++) { const q = x + (p.rng() - 0.5) * rx * 1.9; blade(q, top(q) + 0.25, T.LEAF_D, 0.45 + p.rng() * 0.35); blade(q + 0.3, y + ry * 0.12 + p.rng() * 0.3, T.LEAF_D, 0.5 + p.rng() * 0.45); }
}

/** Simbelmynë: Polster aus Laub mit kleinen weißen Sternen, in Büscheln statt gleichmäßig getupft. */
export function simbelmyne(p, x, y, rx, ry, clumps = 4) {
  p.group();
  for (let c = 0; c < clumps; c++) {
    const cx = x + (p.rng() - 0.5) * rx * 1.4, cy = y - ry * (0.12 + p.rng() * 0.55) * Math.max(0.3, 1 - Math.abs(cx - x) / rx);
    for (let i = 0; i < 5; i++) line(p, 0, T.LEAF_M, [[cx + (p.rng() - 0.5) * 1.6, cy + 0.4], [cx + (p.rng() - 0.5) * 2, cy - 0.2 - p.rng() * 0.3]], 0.2, 0.05);
    for (let i = 0; i < 4 + Math.floor(p.rng() * 4); i++) {
      const fx = cx + (p.rng() - 0.5) * 1.7, fy = cy + (p.rng() - 0.6) * 0.8, a = p.rng();
      for (let k = 0; k < 3; k++) { const w = a + (k * Math.PI) / 3; line(p, 1, T.WHITE, [[fx - Math.cos(w) * 0.22, fy - Math.sin(w) * 0.22], [fx + Math.cos(w) * 0.22, fy + Math.sin(w) * 0.22]], 0.09); }
    }
  }
}

/** Weiße Sternblumen, locker gestreut. */
export function blossoms(p, x, y, rx, ry, n, tone = T.WHITE) {
  p.group();
  for (let i = 0; i < n; i++) {
    const a = p.rng() * Math.PI * 2, d = Math.sqrt(p.rng());
    p.add(0, tone, oval(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 0.2, 0.17, 6));
  }
}


/** Verkleinerter Stift: zeichnet eine Figur mit eigener Grundlinie an die Stelle (x, y) im Maßstab k, s = -1 spiegelt. */
export function sub(p, x, y, k = 1, s = 1) {
  return {
    rng: p.rng,
    group() { p.group(); return this; },
    add(l, tone, ring, f = null) { if (ring) p.add(l, tone, ring.map(([a, b]) => [x + a * k * s, y + b * k]), f); },
  };
}
