/** Kleine Bausteine für den Bereich Rohan und Gondor: Menschen, Pferde, Karren, Stümpfe, Stämme, Hügel. */

import { TONE as T, blob, chaikin } from "../../hires_art.js";
import { domeRing, line, oval, rect, shape } from "../../hires_kit.js";

/**
 * Gestalt im Mantel, etwa 3,4 Einheiten mal k hoch. o: spear (Länge), shield (Ton), hood (Ton),
 * sit (sitzt auf Höhe y), lean (Neigung), skin
 */
export function folk(p, x, y, k, cloak, o = {}) {
  const q = (dx, dy) => [x + (dx - (o.lean ?? 0) * dy * 0.12) * k, y + dy * k];
  const w = (pts) => pts.map(([a, b]) => q(a, b));
  const low = o.sit ? 0.5 : 0;
  p.group();
  if (!o.sit) for (const d of [-0.3, 0.3]) line(p, 0, T.BARK_D, [q(d, -0.9), q(d * 1.3, 0)], 0.3 * k);
  else line(p, 0, T.BARK_D, [q(0.1, -0.3), q(1.1, -0.2), q(1.2, 0.6)], 0.34 * k);
  shape(p, 1, cloak, w([[-0.75, -0.6 + low], [-0.45, -2.3 + low], [0.45, -2.3 + low], [0.78, -0.6 + low]]), 0.18);
  p.add(3, T.SHADOW, w([[0.1, -2.3 + low], [0.45, -2.3 + low], [0.78, -0.6 + low], [0.2, -0.6 + low]]));
  p.group();
  shape(p, 0, o.skin ?? T.SAND, oval(...q(0, -2.75 + low), 0.46 * k, 0.48 * k, 9), 0.16);
  if (o.hood !== undefined) p.add(2, o.hood, domeRing(...q(0, -2.8 + low), 0.56 * k, 0.6 * k, 8));
  if (o.spear) {
    line(p, 3, T.BARK_D, [q(0.85, 0), q(0.85, -o.spear)], 0.18);
    p.add(4, T.STONE_L, w([[0.62, -o.spear + 0.1], [0.85, -o.spear - 0.8], [1.08, -o.spear + 0.1]]));
  }
  if (o.shield !== undefined) { shape(p, 5, o.shield, oval(...q(-0.55, -1.5 + low), 0.6 * k, 0.66 * k, 10), 0.16); p.add(7, T.GOLD, oval(...q(-0.55, -1.5 + low), 0.18 * k, 0.2 * k, 6)); }
}

/** Pferd von der Seite, Blick nach s (1 rechts, -1 links). k = 1 entspricht den Pferden auf der Weide. */
export function steed(p, x, y, k, s, coat, o = {}) {
  const at = (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
  const mane = o.mane ?? T.INK, run = o.run ? 0.8 : 0;
  p.group();
  [-1.9, -1.2, 1.3, 2].forEach((a, i) => line(p, 0, o.leg ?? T.BARK_D, at([[a, -1.8], [a + 0.1 + (i % 2 ? run : -run) * 0.4, -0.9], [a + (i % 2 ? run : -run), 0]]), 0.42 * k, 0.26 * k));
  p.group();
  shape(p, 0, coat, chaikin(at([[-2.6, -3], [-1, -3.4], [1, -3.2], [2.4, -3.3], [2.5, -1.9], [0.6, -1.5], [-1.4, -1.5], [-2.6, -2]]), 2), 0.2);
  const neck = o.graze ? [[1.8, -3.1], [3.4, -2], [4.2, -0.5], [3.7, -0.1], [3.1, -0.8], [1.9, -1.9]] : [[1.6, -3], [2.6, -5], [3.4, -5.4], [4.5, -4.4], [4.2, -4], [3.2, -4.2], [2.5, -2]];
  shape(p, 0, coat, chaikin(at(neck), 1), 0.2);
  line(p, 2, mane, at(o.graze ? [[1.9, -3.2], [3.4, -2.2], [4, -1]] : [[1.4, -3.3], [2.4, -5], [3.2, -5.5]]), 0.5 * k, 0.2 * k);
  line(p, 2, mane, at([[-2.5, -3], [-3.3, -2.4 - run], [-3.4 - run, -1]]), 0.6 * k, 0.12 * k);
}

/** Reiter mit Speer und Mantel. */
export function rider(p, x, y, k, s, coat, cloak, o = {}) {
  steed(p, x, y, k, s, coat, o);
  folk(p, x - 0.2 * s * k, y - 2.7 * k, k * 0.95, cloak, { sit: true, spear: o.spear, hood: o.hood });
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

/** Grasbewachsener Hügel, rechte Flanke im Schatten, Fuß im Gelände. */
export function mound(p, x, y, rx, ry, tone = T.GRASS) {
  p.group();
  shape(p, 0, tone, domeRing(x, y, rx, ry, 16), 0.2);
  p.add(2, T.HILL_D, domeRing(x, y, rx, ry, 16).filter(([q]) => q > x + rx * 0.3).concat([[x + rx * 0.45, y]]));
  p.add(3, T.GRASS_L, chaikin([[x - rx * 0.75, y - ry * 0.35], [x - rx * 0.4, y - ry * 0.85], [x + rx * 0.1, y - ry * 0.9], [x - rx * 0.3, y - ry * 0.55]], 2));
}

/** Weiße Sternblumen, locker gestreut. */
export function blossoms(p, x, y, rx, ry, n, tone = T.WHITE) {
  p.group();
  for (let i = 0; i < n; i++) {
    const a = p.rng() * Math.PI * 2, d = Math.sqrt(p.rng());
    p.add(0, tone, oval(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 0.2, 0.17, 6));
  }
}

