/**
 * Dunharg als Körper (solid_dunharrow.js). Die Felsstufe und das ebene Firienfeld macht das Gelände (weisse_berge/gebirge.js), hier
 * stehen die Dinge darauf: der Stiegenweg, der in Kehren die Südwand hinaufführt, an jeder Kehre ein Púkel-Mann, oben das
 * Heerlager mit dem Zelt des Königs und die Doppelreihe alter Steine, die über das Feld auf den dunklen Dimholt zuläuft.
 * Maße in Daten-Pixeln um den Ort, z über der Ebene.
 *
 * STONE verwitterter Stein, ROCK Weg und Stützmauern, WALL Zelttuch, ROOF grünes Tuch und Banner, GREEN Tannen.
 */

import { EDGE, STUFF, Solid, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, rock } from "./solid_parts.js";
import { ribbon, smooth } from "./solid_slope.js";
import { fir } from "./solid_deadpaths.js";

export const HOLD = [3680, 1733], TOP = 5.6; // Mitte und Höhe des Firienfelds, siehe TERRAIN
const here = ([x, y, ...z]) => [x - HOLD[0], y - HOLD[1], ...z];
/** Der Stiegenweg: vom Pfad im Hargtal in drei Zügen hinauf. */
const STAIR = [[3670.6, 1744, 0], [3676, 1744, 0.8], [3682, 1743.7, 1.6], [3685.4, 1743.2, 2.05], [3685.6, 1742.4, 2.2], [3681, 1742, 2.8], [3675.6, 1741.8, 3.5], [3673, 1741.2, 3.85], [3673.2, 1740.4, 4], [3677, 1739.9, 4.7], [3681, 1739.2, 5.4], [3682.6, 1738, 5.6], [3682.8, 1736.6, 5.62]];

/** Púkel-Mann: hockt mit gekreuzten Armen, der Kopf sitzt ohne Hals auf den Schultern. a: Blickrichtung. */
function pukel(b, [x, y, z], a, k, rng, plain) {
  const at = frameAt([x, y, z], a), n = plain ? 6 : 10, lump = (u, v, h, r, tall) => { const c = at(u * k, v * k, h * k), l = (q, t) => ring(n, r * k * q * (0.95 + rng() * 0.1), c[2] + t * tall * k, { cx: c[0], cy: c[1] }); b.loft([l(0.86, 0), l(1.04, 0.3), l(0.94, 0.7), l(0.5, 0.96), l(0.05, 1)], { stuff: STUFF.STONE, edge: EDGE.NONE }); };
  b.box([x, y, z - 0.5], a, 0.95 * k, 0.85 * k, 0.6, { stuff: STUFF.ROCK, edge: EDGE.NONE });
  lump(0, -0.05, 0.08, 0.42, 0.72); lump(0, 0.02, 0.66, 0.25, 0.42);
  for (const s of [-1, 1]) lump(s * 0.25, 0.26, 0.08, 0.17, 0.36);
  if (plain) return;
  for (const s of [-1, 1]) b.beam(at(s * 0.38 * k, 0.05 * k, 0.48 * k), at(-s * 0.05 * k, 0.4 * k, 0.4 * k), 0.13 * k, 0.12 * k, STUFF.STONE);
  for (const s of [-1, 1]) b.quad(at((s * 0.09 - 0.04) * k, 0.275 * k, 0.86 * k), at((s * 0.09 + 0.04) * k, 0.275 * k, 0.86 * k), at((s * 0.09 + 0.03) * k, 0.26 * k, 0.92 * k), at((s * 0.09 - 0.03) * k, 0.26 * k, 0.92 * k), STUFF.DARK, EDGE.NONE); // Augenhöhlen, fast abgewittert
}

/** Zelt: First quer zur Blickrichtung a, der Eingang als dunkler Schlitz im Giebel. */
function tent(b, [x, y], a, wide, long, high, stuff, plain) {
  const at = frameAt([x, y, TOP], a), w = wide / 2, l = long / 2, low = -0.12, sag = plain ? 0 : 0.04;
  const L = [at(-w, l, low), at(-w, -l, low)], Q = [at(w, l, low), at(w, -l, low)], T = [at(0, l, high), at(0, -l, high)], M = at(0, 0, high - sag), ml = at(-w, 0, low), mr = at(w, 0, low);
  b.quad(L[0], ml, M, T[0], stuff, EDGE.NONE).quad(ml, L[1], T[1], M, stuff, EDGE.NONE).quad(mr, Q[0], T[0], M, stuff, EDGE.NONE).quad(Q[1], mr, M, T[1], stuff, EDGE.NONE);
  for (const [p, q, t] of [[L[0], Q[0], T[0]], [Q[1], L[1], T[1]]]) b.quad(p, q, t, t.map((v, i) => v + (p[i] - v) * 0.01), stuff, EDGE.SIDES);
  if (plain) return;
  b.quad(at(-w * 0.26, l + 0.012, 0), at(w * 0.26, l + 0.012, 0), at(0.01, l + 0.012, high * 0.74), at(-0.01, l + 0.012, high * 0.74), STUFF.DARK, EDGE.NONE);
  for (const s of [-1, 1]) b.beam(at(0, s * l, high - 0.03), at(0, s * (l + 0.24), -0.05), 0.012, 0.012, STUFF.DARK); // Spannseile
}

/** Spitzes Rundzelt um einen Mast, von jeder Seite als Zelt zu erkennen. */
function bell(b, [x, y], a, r, high, stuff, plain) {
  const n = plain ? 6 : 9, at = (q, z) => ring(n, r * q, TOP + z, { cx: x, cy: y, rot: a });
  b.loft([at(1, -0.12), at(0.94, high * 0.2), at(0.42, high * 0.62), at(0.03, high)], { stuff, edge: plain ? EDGE.NONE : EDGE.SIDES });
  if (plain) return;
  const c = frameAt([x, y, TOP], a);
  b.quad(c(-0.09, r * 1.0, -0.02), c(0.09, r * 1.0, -0.02), c(0.02, r * 0.72, high * 0.42), c(-0.02, r * 0.72, high * 0.42), STUFF.DARK, EDGE.NONE);
}

/** Rundes Prunkzelt mit Banner. */
function pavilion(b, [x, y], r, plain) {
  const at = (q, z) => ring(plain ? 8 : 14, r * q, TOP + z, { cx: x, cy: y });
  b.loft([at(1, -0.1), at(0.96, 0.62)], { stuff: STUFF.WALL, edge: plain ? EDGE.NONE : EDGE.SIDES }).loft([at(1.1, 0.58), at(1.06, 0.72)], { stuff: STUFF.ROOF, edge: EDGE.ENDS }).loft([at(1.06, 0.72), at(0.5, 1.12), at(0.05, 1.62)], { stuff: STUFF.WALL, edge: plain ? EDGE.NONE : EDGE.SIDES });
  b.beam([x, y, TOP + 1.5], [x + 0.01, y, TOP + 2.35], 0.03, 0.03, STUFF.DARK);
  b.quad([x, y, TOP + 1.95], [x + 0.62, y + 0.1, TOP + 1.9], [x + 0.55, y + 0.1, TOP + 2.24], [x, y, TOP + 2.32], STUFF.ROOF, EDGE.NONE);
  if (!plain) b.quad([x - r * 0.22, y + r * 0.99, TOP], [x + r * 0.22, y + r * 0.99, TOP], [x + r * 0.16, y + r * 0.98, TOP + 0.5], [x - r * 0.16, y + r * 0.98, TOP + 0.5], STUFF.DARK, EDGE.NONE);
}

export function buildDunharrow(plain = false) {
  const b = new Solid(), rng = dice(3018), line = STAIR.map(here), n = plain ? 26 : 96, way = Array.from({ length: n + 1 }, (_, i) => smooth(line, (i / n) * (line.length - 1))).map(([x, y, z]) => [x, y, z + 0.12]);
  ribbon(b, way, plain ? 0.54 : 0.46, { stuff: STUFF.ROCK, skirt: 0.5 });
  if (!plain) for (let i = 2; i < n - 8; i += 2) { const [x, y, z] = way[i], [u, v] = way[i + 1], l = Math.hypot(u - x, v - y) || 1; rock(b, [x - ((v - y) / l) * 0.3, y + ((u - x) / l) * 0.3, z - 0.03], 0.055 + rng() * 0.03, rng); } // Randsteine
  for (const [x, y, z, a, k] of [[3686.7, 1743, 2.0, 2.0, 0.95], [3672, 1741.2, 3.7, 1.4, 0.95], [3669.6, 1743.6, 0.1, 1.2, 1.1], [3681.6, 1737.9, TOP, 1.7, 0.85], [3683.7, 1737.6, TOP, 1.4, 0.85]]) pukel(b, here([x, y, z]), a, k, rng, plain);
  // Das Lager: Reihen um den Platz des Königs, die Gassen bleiben offen
  const king = here([3677.2, 1731.2]), free = [[...king, 1.75], [...here([3677, 1734]), 1.1], [...here([3682.6, 1736.4]), 1.7]];
  pavilion(b, king, 0.82, plain);
  for (let r = 0; r < 6; r++) for (let k = 0; k < 9; k++) {
    const x = 3672.4 + k * 1.55 + (r % 2) * 0.7 + (rng() - 0.5) * 0.3, y = 1727.2 + r * 1.62 + (rng() - 0.5) * 0.24, p = here([x, y]), row = (y - 1727) / 10, dice_ = rng();
    if (x < 3673.4 + Math.max(0, 1731.6 - y) * 1.35 || x > 3686.6 || x > 3683.6 && y > 1732.4 || y > 1736.8 || free.some(([u, v, d]) => Math.hypot(p[0] - u, p[1] - v) < d)) continue;
    const face = Math.PI / 2 + (rng() - 0.5) * 1.5, cloth = (dice_ * 7.3) % 1 < 0.16 ? STUFF.ROOF : STUFF.WALL;
    if (dice_ > 0.42) bell(b, p, face, 0.38 + rng() * 0.08, 0.74 + rng() * 0.14, cloth, plain); else tent(b, p, face, 0.72 + rng() * 0.12, 0.95 + rng() * 0.2, 0.62 + rng() * 0.1 - row * 0.04, cloth, plain);
  }
  if (!plain) for (const [x, y] of [[3675.3, 1735.2], [3680.6, 1734.6], [3679.8, 1729.3], [3684, 1729.9]]) { // Feuerstellen
    const [u, v] = here([x, y]); for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU; rock(b, [u + Math.cos(a) * 0.17, v + Math.sin(a) * 0.17, TOP - 0.02], 0.05, rng); }
    b.loft([ring(5, 0.1, TOP, { cx: u, cy: v }), ring(5, 0.05, TOP + 0.16, { cx: u, cy: v }), ring(5, 0.004, TOP + 0.3, { cx: u, cy: v })], { stuff: STUFF.FIRE, edge: EDGE.NONE });
  }
  // Die Steine: zwei Reihen quer über das Feld, schwarz und schief, manche gefallen, zuletzt nur noch Stümpfe
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
    const t = i / 8, x = 3683.6 + t * 9.4 + (rng() - 0.5) * 0.2, y = 1737.4 - t * 4.6 + s * 0.55, [u, v] = here([x, y]), h = (0.45 + rng() * 0.6) * (rng() < 0.16 ? 0.35 : 1), a = rng() * 3, dx = (rng() - 0.5) * 0.24, dy = (rng() - 0.5) * 0.2, q = (r, z, f) => ring(5, r, TOP + z, { cx: u + dx * f, cy: v + dy * f, rot: a });
    b.loft([q(0.19, -0.3, 0), q(0.17, h * 0.5, 0.5), q(0.12, h * 0.9, 0.9), q(0.03, h, 1)], { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.SIDES });
  }
  for (let k = 0; k < (plain ? 16 : 38); k++) { const x = 3691.6 + rng() * 3.6, y = 1728 + rng() * 9.4; if (Math.abs(y - (1737.4 - ((x - 3683.6) / 9.4) * 4.6)) > 0.8) fir(b, [...here([x, y]), TOP + (x - 3691) * 0.7 - 0.4], 1.3 + rng() * 0.9, rng, plain, STUFF.GREEN); } // der Rand des Dimholt
  return b;
}
