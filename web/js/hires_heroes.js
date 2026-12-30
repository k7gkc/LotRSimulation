/**
 * Barad-dûr und der Schicksalsberg als Körper (hires_heroes.js): Ist die Karte gedreht, stehen beide fest an ihrem Platz
 * und zeigen eine andere Seite. Beide sind nur zu sehen, wenn das Gelände
 * fehlt. Sonst ist der Schicksalsberg ein Berg darin (hires_doom.js) und Barad-dûr ein echter Körper (solid_tower.js).
 */

import { BARAD_DUR_FOOT_DY, BARAD_DUR_POS, BARAD_DUR_SCALE, TONE as T, blob, buildEye, buildHero, fx, lerp, mulberry32, ribbon } from "./hires_art.js";
import { DOOM_AXIS, DOOM_HIGH, DOOM_POOL, doomAt, doomMarks, doomSees } from "./hires_doom.js";
import { Pen, archRing, line, offset } from "./hires_kit.js";
import { DEPTH, layDown, sight } from "./hires_space.js";
import { body, lathe, upright } from "./hires_solids.js";
import { back } from "./view_dir.js";

const turned = () => sight.dir[1] !== 0 || sight.dir[0] < 0;
const west = ([a, b, z]) => a * -0.72 + b * 0.34 + z * 0.3; // Licht wie in hires_solids.js

// ---------------------------------------------------------------------------------------------- Barad-dûr
/** Ring mit abwechselnden Pfeilern und Nischen um (cx, cd). */
const fluted = (r, z, cx = 0, cd = 0, n = 16, deep = 0.13) => ({ z, pts: Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2, R = r * (i % 4 < 2 ? 1.04 : 1 - deep); return [cx + Math.cos(a) * R, cd + Math.sin(a) * R]; }) });
const plain = (r, z, cx, cd, n = 5) => ({ z, pts: Array.from({ length: n }, (_, i) => { const a = ((i + 0.2) / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cd + Math.sin(a) * r]; }) });
const wall = (n) => (west(n) > 0.05 ? T.TOWER_M : T.TOWER_D);
/** Strebetürme rings um den Schaft: [Osten, Süden, Höhe, Halbmesser]. */
const SPIRES = [[-18, 0, 25, 5.6], [18, 0, 25, 5.6], [-10, 12, 27, 4.8], [10, 12, 27, 4.8], [-10, -12, 27, 4.8], [10, -12, 27, 4.8]];

function darkTower(p) {
  body(p, 0, 0, (b) => {
    const piece = p.stage.open, near = ([x, d]) => d * b.c - x * b.s;
    p.add(0, T.SHADOW, Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return b.at(4 + Math.cos(a) * 31, Math.sin(a) * 20); }));
    upright(b, piece, 0, 30, () => p.add(1, T.ASH, blob(0, 0, 46, 40, 18, p.rng, 0.08), fx({ soft: true, a: 0.45 }))); // Aschedunst, vor dem sich der Umriss abhebt
    // Sockel aus Fels
    const base = (k, z) => ({ z, pts: Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, r = k * (i % 2 ? 1.05 : 0.93); return [Math.cos(a) * 26 * r, Math.sin(a) * 18 * r]; }) });
    lathe(p, b, 2, [base(1, 0), base(0.86, 4), base(0.72, 7)], wall, { foot: 3 });
    p.add(5, T.TOWER_D, base(0.72, 7).pts.map((q) => b.at(...q, 7)));
    let l = 6;
    const spire = ([x, d, h, r]) => {
      lathe(p, b, l, [plain(r, 1, x, d), plain(r * 0.62, h * 0.5, x * 0.96, d * 0.96), plain(r * 0.5, h * 0.72, x * 0.94, d * 0.94), plain(0.15, h, x * 0.9, d * 0.9)], wall, { ink: 0.5, each: ({ at, k, i }) => {
        if (k === 1) line(p, l + 2, T.INK, [at(0, 0), at(1, 0)], 0.5);
        if (k === 0 && i % 2 === 0) p.add(l + 2, T.LAVA, [at(0.4, 0.6), at(0.6, 0.6), at(0.6, 0.78), at(0.4, 0.78)]);
      } });
      l += 4;
    };
    const order = [...SPIRES].sort((q, r) => near(q) - near(r));
    for (const q of order) if (near(q) < 0) spire(q);
    // Schaft in drei Geschossen, jedes setzt mit einem Gesims ab
    const rings = [fluted(14, 2), fluted(11.4, 20), fluted(9.5, 34), fluted(8.4, 34.2), fluted(7.2, 48), fluted(6.2, 48.2), fluted(5.6, 58)];
    lathe(p, b, l, rings, wall, { ink: 0.6, each: ({ at, k, i, m }) => {
      if (k === 0 || k === 1 || k === 3 || k === 5) line(p, l + 3, T.INK, [at(0, 1), at(1, 1)], 0.8);
      if (k !== 2 && k !== 4 && i % 4 === 0 && west(m) > 0.4) line(p, l + 2, T.ROCK_M, [at(0.1, 0.04), at(0.1, 0.96)], 0.5, 0.35); // Streiflicht auf den Pfeilern
      if (k !== 2 && k !== 4 && i % 4 === 2) for (const h of k === 0 ? [0.55] : [0.3, 0.68]) if ((i / 4 + k + Math.round(h * 3)) % 2 < 1.5) p.add(l + 4, T.LAVA, [at(0.38, h), at(0.62, h), at(0.62, h + 0.16), at(0.38, h + 0.16)]);
    } });
    l += 6;
    // Tor nach Westen und Süden: Von beiden Seiten führt eine Straße heran
    for (const [x, d] of [[0, 1], [-1, 0]]) if (b.sees([x, d, 0])) p.add(l, T.INK, archRing(0, 0, 6, 12, true).map(([u, v]) => b.at(x * 13.4 + d * u, d * 13.4 - x * u, 3 - v)));
    l += 1;
    for (const q of order) if (near(q) >= 0) spire(q);
    // Gabelkrone, dazwischen das Auge
    const horn = (s) => {
      const path = [[3.5, 55, 2.6], [8, 59.5, 2.3], [11.2, 64, 1.8], [12, 69, 1.2], [11, 76, 0.1]];
      lathe(p, b, l, path.map(([x, z, r]) => plain(r, z, s * x, 0, 6)), wall, { ink: 0.5 });
      l += 3;
    };
    for (const s of b.s > 0 ? [1, -1] : [-1, 1]) horn(s);
    upright(b, piece, 0, 64.5, () => { const pen = { add: (sub, tone, ring, f) => p.add(l + sub, tone, ring, f) }; buildEye(pen, pen, 0, 0); });
  }, { half: 27, up: 76, deep: 1 });
}

// ---------------------------------------------------------------------------------------------- Schicksalsberg
const ash = (n) => (west(n) > 0.02 ? T.MORD_M : T.MORD_D);

function doom(p) {
  const marks = doomMarks();
  body(p, 0, 0, (b) => {
    const piece = p.stage.open, N = 32, W = 0.4, at = (a, t, up = 0) => { const [x, d, z] = doomAt(a, t); return b.at(x, d, z + up); };
    const seen = (a, t) => doomSees([b.c, b.s], a, t);
    const teeth = Array.from({ length: N }, () => p.rng()), edge = (i) => (teeth[i] - 0.5) * 1.8 - 0.9 * Math.abs(Math.sin((i / N) * Math.PI * 2 - 0.6)); // der Rand ist zerbrochen
    const spur = teeth.map((v, i) => (i % 4 === 1 ? 0.03 + v * 0.07 : 0)); // Rücken am Fuß greifen in die Ebene
    const ring = (t) => ({ z: 0, pts: Array.from({ length: N }, (_, i) => {
      const [x, d, z] = doomAt((i / N) * Math.PI * 2, t), rib = 1 + (i % 2 ? 0.045 : -0.045) * Math.min(1, t * 3) + (p.rng() - 0.5) * (0.05 + 0.06 * t) + spur[i] * Math.max(0, t - 0.7) * 3.3;
      return [x * rib, d * rib, t === 0 ? z + edge(i) : z];
    }) });
    const rim = ring(0), rings = [ring(1), ring(0.88), ring(0.72), ring(0.52), ring(0.32), ring(0.14), rim];
    // Krater: hinten die Innenwand, unten die Glut. Die vordere Wand deckt ihren Rand
    const lip = rim.pts.map((q) => b.at(...q));
    p.add(0, T.INK, offset(lip, W));
    p.add(1, T.MORD_D, lip);
    const pool = (r, z) => Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2, k = r * (1 + 0.06 * Math.sin(i * 2.3)); return b.at(Math.cos(a) * k, Math.sin(a) * k, z); });
    p.add(2, T.LAVA, pool(3.6, DOOM_POOL + 0.4));
    p.add(3, T.LAVA_H, pool(2.2, DOOM_POOL + 0.5));
    lathe(p, b, 6, rings, ash, { ink: W, foot: 9 });
    // Grate, Rinnen, Straße und Lava liegen auf dem Hang. Gezeichnet wird, was auf unserer Seite ist
    const draw = (l, tone, pts, w0, w1) => {
      let part = [];
      const flush = (from) => { if (part.length > 1) p.add(l, tone, ribbon(part, lerp(w0, w1, from[0]), lerp(w0, w1, from[1]))); part = []; };
      let start = 0;
      pts.forEach(([a, t], i) => { const f = i / (pts.length - 1); if (seen(a, t)) { if (!part.length) start = f; part.push(at(a, t)); } else flush([start, f]); });
      flush([start, 1]);
    };
    for (const { pts, bright, w } of marks.ridges) { // laufen oben und unten spitz aus
      const [a] = pts[3], lit = Math.cos(a) * -0.72 + Math.sin(a) * 0.34 > 0, l = bright ? 9 : 10, tone = bright ? (lit ? T.ASH : T.MORD_M) : lit ? T.MORD_D : T.INK;
      if (!seen(a)) continue;
      const wide = pts.map(([u, t], i) => (w * Math.sin((Math.PI * (i + 0.15)) / (pts.length - 0.7)) ** 0.8) / Math.max(4, doomAt(u, t).slice(0, 2).reduce((m, v) => Math.hypot(m, v), 0)) / 2);
      p.add(l, tone, [...pts.map(([u, t], i) => at(u - wide[i], t)), ...pts.map(([u, t], i) => at(u + wide[i], t)).reverse()]);
    }
    draw(12, T.INK, marks.road, 1.7, 0.9);
    draw(13, T.ASH, marks.road, 1.1, 0.5);
    for (const { pts, w } of marks.lava) { draw(14, T.LAVA, pts, w, w * 0.45); draw(15, T.LAVA_H, pts.slice(0, 4), w * 0.42, 0.16); }
    // Sammath Naur
    const [a, t] = marks.door;
    if (seen(a)) {
      const [x, d, z] = doomAt(a, t), on = (r) => r.map(([u, v]) => b.at(x - Math.sin(a) * u, d + Math.cos(a) * u, z - v)), flip = (r) => r.map(([u, v]) => [-u, v]);
      p.add(16, T.LAVA, on(blob(0, -2, 2.8, 2.8, 14, p.rng, 0)), fx({ soft: true, a: 0.5 }));
      p.add(17, T.INK, on(flip(archRing(0, 0, 2.7, 4.2, true))));
      p.add(18, T.LAVA, on(flip(archRing(0, 0, 1.1, 2.9, true))));
    }
    upright(b, piece, 0, DOOM_HIGH + 4, () => p.add(20, T.SMOKE, blob(1, 0, 4.4, 2.6, 16, p.rng, 0.1), fx({ soft: true, a: 0.4 })));
  }, { half: 34, up: DOOM_HIGH, deep: 1 });
}

// ---------------------------------------------------------------------------------------------- Ausgabe
/** Um diese Punkte drehen sich die beiden und ihre Namen. */
export const FEET = { Schicksalsberg: DOOM_AXIS, "Barad-dûr": [BARAD_DUR_POS[0], BARAD_DUR_POS[1] + BARAD_DUR_FOOT_DY] };
const scaled = (f, y, k) => (f?.foot ? fx({ ...f, foot: { y: y + f.foot.y * k, len: f.foot.len * k } }) : f);

/** Wie buildHero(): von Süden die Zeichnung, sonst der Körper. */
export function buildLandmark(o, out) {
  if (!o.volcano && !turned()) { buildHero(o, out); return; }
  const p = new Pen(o.volcano ? 4309 : 7), [x, y] = o.volcano ? FEET.Schicksalsberg : FEET["Barad-dûr"];
  (o.volcano ? doom : darkTower)(p);
  layDown(p.result(), out, (sk) => (o.volcano ? 21820 : 21812) * 1024 + sk, x, y, o.volcano ? 1 : BARAD_DUR_SCALE, scaled);
}

/** Dasselbe als Flächen der Karte für die Übersicht. props: Eigenschaften jeder Fläche. */
export function landmarkFeatures(o, dir, toLngLat, props) {
  const was = sight.dir, out = [], [fx0, fy0] = o.volcano ? FEET.Schicksalsberg : FEET["Barad-dûr"];
  sight.dir = dir;
  try {
    buildLandmark(o, { raw: (sk, t, polys, f) => {
      if (f?.soft || t === T.SHADOW) return; // die Übersicht kennt keine weichen Ränder
      const coordinates = polys.map((ring) => { const r = ring.map(([x, y]) => { const [dx, dy] = back(dir, x - fx0, y - fy0); return toLngLat(fx0 + dx, fy0 + dy); }); r.push(r[0]); return [r]; });
      out.push({ type: "Feature", properties: { t, sk, ...props }, geometry: { type: "MultiPolygon", coordinates } });
    } });
  } finally { sight.dir = was; }
  return out;
}
