/**
 * Quellen (hires_springs.js): Wo ein Bach der Karte beginnt, läuft er stromauf in feine Rinnsale aus. Das Wasser zeichnen
 * dieselben Kartenebenen wie den Bach (springLayer in map_styles.js), nur immer schmaler. So passen Breite und Farbe in
 * jedem Zoom zusammen. Steine, Binsen und Moos am Rand kommen aus der Zeichnung.
 */

import { TONE as T, blob, fx, hashXY, lerp, mulberry32, stroke } from "./hires_art.js";
import { isBarren } from "./regions.js";
import { dataToLngLat } from "./proj.js";

const STEP = 0.4; // Abstand der Stützpunkte in Daten-Pixeln
const DAMP = fx({ soft: true, a: 0.32 }), BLADE = fx({ a: 0.85 }), MOSS = fx({ soft: true, a: 0.55 });

/** Rinnsal ab (x, y) in Richtung a: schwenkt erst langsam aus, damit der Übergang keinen Knick hat. */
function rill(rng, x, y, a, len, f0, wild = 1) {
  const n = Math.max(6, Math.round(len / STEP)), ph = rng() * 6, bend = (rng() - 0.5) * 0.9 * wild, pts = [[x, y]], f = [f0];
  for (let i = 1; i <= n; i++) {
    const t = i / n, turn = a + Math.min(1, t * 2.5) * (Math.sin(t * len * 0.75 + ph) * 0.55 * wild + bend * t);
    x += Math.cos(turn) * STEP; y += Math.sin(turn) * STEP;
    pts.push([x, y]); f.push(lerp(f0, 0.12, t ** 1.2));
  }
  return { pts, f, a };
}

/** Anfang jedes Bachs: lose Linienenden, an die kein anderes Wasser anschließt. In Mordor entspringt nichts Klares. */
export function springsOf(lines, wet) {
  const seen = new Map(), key = ([x, y]) => Math.round(x * 2) * 20000 + Math.round(y * 2);
  for (const { pts, props } of lines) for (const list of [pts, pts.slice().reverse()]) {
    const k = key(list[0]), e = seen.get(k);
    if (e) { e.n++; continue; }
    seen.set(k, { n: 1, at: list[0], to: list.find((q) => Math.hypot(q[0] - list[0][0], q[1] - list[0][1]) > 1.2) ?? list.at(-1), props });
  }
  const out = [];
  for (const { n, at: [x, y], to, props } of seen.values()) {
    if (n !== 1 || props.bitter) continue;
    const seed = hashXY(x, y, 0x4e11), rng = mulberry32(seed), a = Math.atan2(y - to[1], x - to[0]), kind = (seed >> 5) % 5;
    if (wet(x, y) || [1.5, 3, 5, 7].some((d) => wet(x + Math.cos(a) * d, y + Math.sin(a) * d))) continue; // Mündung, keine Quelle
    const rills = [rill(rng, x, y, a, 5 + rng() * 6, 1)];
    const main = rills[0], arms = [1, 2, 0, 3, 1][kind];
    for (let i = 0; i < arms; i++) {
      const j = Math.round(main.pts.length * (0.15 + 0.6 * ((i + rng() * 0.6) / arms))), side = i % 2 ? -1 : 1;
      rills.push(rill(rng, ...main.pts[j], a + side * (0.45 + rng() * 0.45), 2.2 + rng() * 3.4, main.f[j] * 0.75));
    }
    out.push({ x, y, kind, seed, rills, props: { w: props.w ?? 0, c: props.c ?? 0.4 } });
  }
  return out;
}

/**
 * Wasser als Kartenlinien: je zwei Stützpunkte ein Stück, f ist der Anteil an der Breite des Bachs. Gleich breite Stücke
 * teilen sich ein Objekt: Einzeln wären es 75.000, und jedes kostet in den Hintergrund-Prozessen von MapLibre Speicher.
 */
export function springFeatures(springs) {
  const alike = new Map(), line = (pts, properties) => {
    const key = `${properties.kind} ${properties.f} ${properties.w} ${properties.c}`;
    if (!alike.has(key)) alike.set(key, { type: "Feature", properties, geometry: { type: "MultiLineString", coordinates: [] } });
    alike.get(key).geometry.coordinates.push(pts.map((q) => dataToLngLat(...q)));
  };
  for (const { rills, props } of springs) for (const { pts, f } of rills) {
    line(pts, { ...props, kind: "damp", f: f[0] * 0.6 });
    for (let i = 0; i + 1 < pts.length; i++) line(pts.slice(i, i + 2), { ...props, kind: "rill", f: Math.round((f[i] + f[i + 1]) * 50) / 100 });
  }
  return [...alike.values()];
}

/** Was am Quellgrund wächst und liegt: je Quelle anders, mal Findlinge, mal Binsen, mal nur feuchtes Moos. */
export function buildSpring(o, out) {
  const rng = mulberry32(o.seed ^ 0x55), base = o.sort * 1024, barren = o.burnt || isBarren(o.row), add = (l, tone, ring, f = null) => out.raw(base + l, tone, [ring], f);
  for (const { pts } of o.rills) {
    const [x, y] = pts[Math.round(pts.length * 0.7)], [ex, ey] = pts.at(-1), r = 1 + pts.length * 0.06;
    add(0, barren ? T.SAND_D : T.HILL_D, blob((x + ex) / 2, (y + ey) / 2, r * 1.3, r * 0.8, 12, rng, 0.25), DAMP);
    if (!barren) for (let i = 0; i < 3; i++) add(1, T.MOSS, blob(lerp(x, ex, rng()) + (rng() - 0.5) * 1.4, lerp(y, ey, rng()) + (rng() - 0.5), 0.5 + rng() * 0.5, 0.25 + rng() * 0.2, 9, rng, 0.3), MOSS);
  }
  const beside = (t, d) => { const { pts } = o.rills[Math.floor(rng() * o.rills.length)], i = Math.max(1, Math.min(pts.length - 1, Math.round(pts.length * t))), [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1, s = rng() < 0.5 ? -d : d; return [bx - ((by - ay) / l) * s, by + ((bx - ax) / l) * s]; };
  const stones = [2, 0, 6, 1, 3][o.kind], reeds = barren ? 0 : [3, 7, 1, 4, 2][o.kind], things = [];
  for (let i = 0; i < stones; i++) { const s = 0.2 + rng() * (o.kind === 2 ? 0.5 : 0.25); things.push([...beside(0.45 + rng() * 0.55, s + 0.25 + rng() * 0.5), s]); }
  for (let i = 0; i < reeds; i++) things.push([...beside(0.25 + rng() * 0.75, 0.35 + rng() * 0.6), 0]);
  things.sort((a, b) => a[1] - b[1]).forEach(([x, y, s], i) => {
    const l = 4 + i * 3;
    if (!s) { for (const k of [-0.7, -0.3, 0.1, 0.5]) add(l, k > 0 ? T.LEAF_D : T.GRASS, stroke(x + k * 0.25, y, x + k * 0.8, y - 0.6 - rng() * 0.5, 0.13, 0.03), BLADE); return; }
    const j = () => (rng() - 0.5) * 0.2 * s, at = (a, b, g = 0) => [x + a * (s + g) + j(), y + b * (s + g) + j()], ring = (g) => [at(-1, 0, g), at(-0.75, -0.65, g), at(-0.1, -0.95, g), at(0.65, -0.68, g), at(1, -0.1, g), at(0.7, 0.24, g), at(-0.7, 0.24, g)];
    add(l, T.INK, ring(0.07)); add(l + 1, T.ROCK_L, ring(0)); add(l + 2, T.ROCK_M, [at(-0.05, -0.9), at(0.65, -0.68), at(0.98, -0.1), at(0.7, 0.2), at(0.15, 0.2)]);
  });
}
