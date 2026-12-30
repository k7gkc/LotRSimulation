/**
 * Bausteine der Blauen Berge: Fels, Schutt, Zwerge, Packpony, Steinbock, Robbe, Adler. Eigene Figuren, nur für dieses Gebirge.
 * Maß: 1 Einheit bei scale 0.5 ist ein halber Daten-Pixel. Licht von links oben, der Fuß jeder Fläche löst sich im Hang auf.
 */

import { TONE as T, blob, chaikin, fx, lerp, ribbon } from "../../hires_art.js";
import { clip, line, offset, oval, shape } from "../../hires_kit.js";

export const HAUCH = fx({ soft: true, a: 0.5 }), ZART = fx({ a: 0.5 }), HALB = fx({ a: 0.72 });
export const fuss = (y, len) => fx({ foot: { y, len } });
const setz = (x, y, k, s = 1) => (pts) => pts.map(([a, b]) => [x + a * k * s, y + b * k]);

/** Verfärbter Boden ohne Rand: Halde, Ruß, Moos. */
export const boden = (p, x, y, rx, ry, ton) => p.flat(() => { p.group(); p.add(0, ton, chaikin(blob(x, y, rx, ry, 14, p.rng, 0.2), 1), HAUCH); });

/** Öffnung im Berg: nur von vorn zu sehen. Den Berg dahinter liefert ein ruecken in TERRAIN, die Zeichnung bringt keinen Fels mit. */
export const oeffnung = (p, x, y, f) => p.panel(x, y, () => { p.group(); f(); }, { front: true });

/** Fels in der Farbe des Hangs, außerhalb der Gebirge grau. */
export const FELS = (p) => (p.stone ? [p.stone.l, p.stone.d, p.stone.hi] : [T.STONE, T.ROCK_D, T.STONE_L]);

/** Lose Blöcke, zum Rand hin kleiner und spärlicher. */
export function bloecke(p, x, y, rx, ry, n, g = 0.8, ton = FELS(p)) {
  p.group();
  const teile = Array.from({ length: n }, () => { const a = p.rng() * 6.283, d = Math.sqrt(p.rng()); return [x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, g * (1.15 - d * 0.7) * (0.6 + p.rng() * 0.7)]; }).sort((a, b) => a[1] - b[1]);
  teile.forEach(([bx, by, s], i) => {
    const w = () => (p.rng() - 0.5) * 0.3 * s, r = [[-1, 0.1], [-0.8, -0.6], [-0.15, -0.95], [0.55, -0.75], [1, -0.1], [0.6, 0.25], [-0.6, 0.28]].map(([a, b]) => [bx + a * s + w(), by + b * s + w()]);
    p.add(i * 4, T.SHADOW, oval(bx + s * 0.5, by + s * 0.2, s * 1.1, s * 0.3, 9));
    shape(p, i * 4, ton[0], r, 0.11);
    p.add(i * 4 + 2, ton[1], [r[3], r[4], r[5], [bx + s * 0.2, by + s * 0.25], [bx + s * 0.25, by - s * 0.35]], HALB);
    p.add(i * 4 + 2, ton[2], [r[1], r[2], [bx + s * 0.1, by - s * 0.5], [bx - s * 0.6, by - s * 0.25]], HALB);
  });
}

/** Zwerg: breit, kurz, Kapuze. haltung: "geht", "steht", "traegt", "zieht". Höhe rund 4,2 k. */
export function zwerg(p, x, y, k = 1, s = 1, mantel = T.BARK, haltung = "steht") {
  const at = setz(x, y, k, s), geht = haltung !== "steht", v = haltung === "zieht" ? 0.55 : 0;
  p.group();
  p.add(0, T.SHADOW, oval(x + 0.6 * k, y + 0.05 * k, 1.3 * k, 0.24 * k, 9));
  p.add(0, T.BARK_D, at([[-0.62, -1], [0, -1], [geht ? -0.5 : -0.1, 0], [geht ? -1.05 : -0.62, 0]]));
  p.add(0, T.BARK_D, at([[0, -1], [0.66, -1], [geht ? 1.05 : 0.68, 0], [geht ? 0.5 : 0.16, 0]]));
  const rumpf = chaikin([[-0.95 - v * 0.4, -0.7], [-0.92, -2], [-0.62 + v, -2.95], [0.5 + v, -3], [0.94 + v * 0.7, -2.2], [0.9, -0.72]], 1);
  shape(p, 1, mantel, at(rumpf), 0.1 * k);
  p.add(3, T.SHADOW, at([[0.3 + v, -2.9], [0.62 + v, -2.9], [0.94 + v * 0.7, -2.2], [0.88, -0.75], [0.25, -0.75]]));
  if (haltung === "traegt") shape(p, 4, T.EARTH, at(chaikin([[-1.5, -1.7], [-1.45, -3.2], [-0.55, -3.3], [-0.5, -1.7]], 1)), 0.09 * k);
  line(p, 5, mantel, at(haltung === "zieht" ? [[0.6 + v, -2.6], [1.5, -2], [2.1, -1.7]] : [[0.4, -2.6], [0.95, -1.9], [1.15, -1.3]]), 0.42 * k, 0.26 * k);
  p.add(6, T.STONE, at(chaikin([[0.28 + v, -3.4], [0.78 + v, -3.3], [0.85 + v, -2.5], [0.5 + v, -2.1], [0.24 + v, -2.7]], 1))); // Bart
  shape(p, 7, mantel, at(chaikin([[-0.42 + v, -2.9], [-0.52 + v, -3.6], [-0.1 + v, -4.15], [0.45 + v, -4], [0.72 + v, -3.45], [0.35 + v, -3.25], [0.2 + v, -2.85]], 1)), 0.09 * k);
}

/** Packpony mit Erzkörben, Widerrist rund 5 k. */
export function pony(p, x, y, k = 1, s = 1, fell = T.BARK, schritt = 0) {
  const at = setz(x, y, k, s), b = (pts, w0, w1, t, l) => p.add(l, t, ribbon(at(pts), w0 * k, w1 * k));
  p.group();
  p.add(0, T.SHADOW, oval(x + 0.6 * k, y, 4.6 * k, 0.55 * k, 11));
  const q = schritt ? 0.6 : 0.15;
  b([[2.1, -2.6], [2.4 + q, -1.4], [2.2 + q, 0]], 0.95, 0.5, T.BARK_D, 0); b([[-2.4, -2.8], [-2.2 - q, -1.5], [-1.8 - q, 0]], 1.1, 0.5, T.BARK_D, 0);
  shape(p, 1, fell, at(chaikin([[-3.3, -3.4], [-3.2, -4.6], [-2.3, -5.1], [-0.6, -4.7], [1.3, -5], [2.3, -5.9], [3.1, -7.2], [3.5, -7.5], [3.9, -7], [5, -5.7], [5.05, -5.2], [4.5, -5.05], [3.7, -5.5], [3.2, -4.3], [2.6, -3.1], [0.9, -2.35], [-1.5, -2.3], [-2.8, -2.6]], 1)), 0.12 * k);
  b([[1.7, -2.9], [1.6 - q, -1.5], [1.4 - q * 1.6, 0]], 1, 0.52, fell, 3); b([[-2.7, -3.2], [-3.1 + q, -1.6], [-2.9 + q * 1.4, 0]], 1.25, 0.52, fell, 3);
  p.add(4, T.SHADOW, at(chaikin([[-2.8, -3.1], [0.6, -2.9], [2.7, -3.6], [2.4, -2.8], [0.8, -2.3], [-1.5, -2.25]], 1)));
  b([[3.3, -7.3], [2.5, -6.2], [1.9, -4.9]], 0.4, 0.6, T.BARK_D, 5); b([[-3.2, -4.7], [-3.8, -3.6], [-3.7, -1.9]], 0.4, 0.55, T.BARK_D, 5);
  shape(p, 6, T.THATCH_D, at(chaikin([[-1.9, -3], [-2, -4.9], [-0.9, -5.7], [0.5, -5.6], [1.1, -4.7], [0.9, -2.9]], 1)), 0.1 * k);
  p.add(8, T.ROCK_D, at(chaikin([[-1.7, -4.9], [-0.8, -5.9], [0.4, -5.8], [0.9, -4.9]], 1))); line(p, 9, T.BARK_D, at([[-0.5, -5.5], [-0.6, -2.7]]), 0.2 * k, 0.2 * k);
}

/** Steinbock, Widerrist rund 3,6 k, Hörner nach hinten geschwungen. */
export function steinbock(p, x, y, k = 1, s = 1, liegt = false) {
  const at = setz(x, y + (liegt ? 1.5 * k : 0), k, s), b = (pts, w0, w1, t, l) => p.add(l, t, ribbon(at(pts), w0 * k, w1 * k));
  p.group();
  p.add(0, T.SHADOW, oval(x + 0.5 * k, y, 2.7 * k, 0.35 * k, 9));
  if (!liegt) { b([[1.3, -2], [1.55, -1], [1.4, 0]], 0.6, 0.28, T.BARK_D, 0); b([[-1.6, -2.1], [-1.35, -1.1], [-1.2, 0]], 0.7, 0.28, T.BARK_D, 0); }
  shape(p, 1, T.BARK, at(chaikin([[-2.3, -2.4], [-2.2, -3.4], [-1.2, -3.6], [0.6, -3.5], [1.5, -3.9], [2, -4.9], [2.5, -5.1], [3.35, -4.35], [3.2, -4], [2.5, -4.05], [2.1, -2.9], [1.4, -1.8], [-1.2, -1.7]], 1)), 0.1 * k);
  if (!liegt) { b([[1, -2], [0.9, -1], [0.75, 0]], 0.65, 0.28, T.BARK, 3); b([[-1.8, -2.4], [-2.1, -1.2], [-1.95, 0]], 0.85, 0.28, T.BARK, 3); }
  p.add(3, T.SHADOW, at([[-2, -2.3], [1.5, -2.4], [1.3, -1.8], [-1.2, -1.7]]));
  for (const d of [0, 0.3]) b([[2.3 + d, -4.9], [2 + d, -6.1], [1.2 + d, -6.8], [0.4 + d, -6.6]], 0.42, 0.12, d ? T.EARTH : T.BARK_D, 4);
}

/** Kegelrobbe auf dem Fels, Kopf rechts gehoben. */
export function robbe(p, x, y, k = 1, s = 1, ton = T.ROCK_M) {
  const at = setz(x, y, k, s);
  p.group();
  p.add(0, T.SHADOW, oval(x + 0.4 * k, y + 0.1 * k, 3.4 * k, 0.4 * k, 10));
  shape(p, 1, ton, at(chaikin([[-3.7, -0.5], [-3.2, -0.15], [-1.5, 0.1], [1.4, 0.1], [2.1, -0.4], [2.7, -1.3], [3.4, -1.45], [3.3, -1.9], [2.6, -2.25], [1.9, -1.9], [1, -1.45], [-0.8, -1.35], [-2.4, -0.8], [-3.5, -0.75], [-4.1, -1.1]], 1)), 0.1 * k);
  p.add(3, T.SHADOW, at(chaikin([[-2.6, -0.3], [1.4, -0.4], [2.2, -0.8], [1.6, 0.05], [-1.4, 0.05]], 1)));
  p.add(4, T.ROCK_D, at([[0.7, -0.5], [1.4, -0.45], [0.5, 0.3], [0, 0.2]]));
}

/** Steinadler im Segelflug, von schräg unten. */
export function adler(p, x, y, k = 1, s = 1) {
  const at = setz(x, y, k, s);
  p.group();
  shape(p, 0, T.BARK_D, at([[0.8, -0.2], [0.2, -0.7], [-0.9, -1.5], [-2.7, -1.9], [-4.4, -1.4], [-4.7, -0.9], [-4.1, -1], [-4.3, -0.5], [-3.6, -0.7], [-3.5, -0.3], [-2, -0.5], [-0.8, 0.1], [-0.9, 1.1], [-0.2, 1.5], [0.3, 0.6], [1.3, 0.3], [2.6, 0.2], [3.9, 0.7], [4, 0.2], [4.6, 0.4], [4.3, -0.2], [2.9, -0.8], [1.4, -0.7], [1.1, -0.9]]), 0.08 * k);
  p.add(2, T.THATCH_D, at([[0.6, -0.4], [1.2, -0.85], [1.35, -0.55], [1, 0]]), HALB);
}

/** Windkiefer: Stamm und Krone vom Seewind nach rechts gedrückt. h = Höhe. */
export function windkiefer(p, x, y, h = 6) {
  const k = h / 6, at = setz(x, y, k), n = 3 + Math.floor(p.rng() * 2), schief = 1.6 + p.rng() * 1.4;
  p.group();
  p.add(0, T.SHADOW, oval(x + 1.8 * k, y, 2.6 * k, 0.35 * k, 9));
  const stamm = [[0, 0], [0.15, -1.5], [schief * 0.35, -3], [schief, -4.8]];
  p.add(0, T.INK, ribbon(at(stamm), 0.95 * k, 0.4 * k)); p.add(1, T.BARK, ribbon(at(stamm), 0.7 * k, 0.24 * k));
  line(p, 1, T.BARK_D, at([[0.1, -1.7], [-0.9, -2.5], [-1.3, -2.3]]), 0.22 * k, 0.06 * k); // toter Ast auf der Wetterseite
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), cx = lerp(schief * 0.5 + 1.1, schief + 0.7, t), cy = lerp(-3.1, -5.4, t), w = lerp(1.9, 1.2, t) * (0.85 + p.rng() * 0.3);
    const r = blob(cx, cy, w, 0.62, 12, p.rng, 0.2).map(([a, b]) => [a + (a > cx ? 0.5 : 0), b > cy ? cy + (b - cy) * 0.6 : b]);
    shape(p, 2 + i * 3, T.PINE_D, at(r), 0.1 * k);
    p.add(4 + i * 3, T.PINE_M, at(blob(cx - 0.25, cy - 0.16, w * 0.72, 0.36, 9, p.rng, 0.2)));
  }
}

/** Schräge Teile rechts der Lichtkante dunkel nachziehen. */
export const schatten = (p, l, ring, x, y0, y1, ton = T.SHADOW, f = null) => { const c = clip(ring, x, y0, x, y1); if (c.length > 2) p.add(l, ton, c, f); };
