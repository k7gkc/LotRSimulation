/**
 * Siedlungen der Elben: Die Karte setzt überall dieselben Dörfer mit Bauernhäusern. Wo Elben wohnen,
 * tauscht hires_worker.js sie über folkVillage() (hires_peoples.js) gegen diese Zeichnungen aus.
 * Galadhrim leben auf Fletts in den Mallornbäumen, Waldelben in Hütten am Boden und im Geäst,
 * die Elben von Lindon in weißen Häusern mit Dächern wie umgedrehte Schiffsrümpfe.
 * Lokale Koordinaten wie in hires_small.js.
 */

import { TONE as T, chaikin, lerp } from "./hires_art.js";
import { shape, line, rect, oval, archRing, nature, tufts, MAT, ROOF } from "./hires_kit.js";

export const isElven = (sprite) => /^village_(galadhrim|silvan|lindon)/.test(sprite);

/** So breit bleibt der Wald um eine Siedlung frei von nachwachsenden Bäumen (Daten-Pixel, siehe occupied()). */
export const ELVEN_WIDTH = 46;

const span = (p, a, b) => a + p.rng() * (b - a);
const pick = (p, list) => list[Math.floor(p.rng() * list.length)];

function lantern(p, x, y) {
  p.group();
  p.add(0, T.GLOW, oval(x, y, 0.7, 0.7, 12));
  p.add(1, T.WINDOW, oval(x, y, 0.26, 0.34, 9));
}

/** Plattform um einen Stamm, mit Geländer und auf Wunsch einem offenen Pavillon. */
function flet(p, x, y, half, m, rail) {
  p.group();
  for (const s of [-1, 1]) line(p, 0, T.BARK_D, [[x + s * half * 0.7, y + 0.5], [x + s * 0.4, y + 2.4]], 0.3); // Streben
  shape(p, 2, m.l, chaikin([[x - half, y], [x + half, y], [x + half * 0.84, y + 0.8], [x - half * 0.84, y + 0.8]], 1), 0.2);
  p.add(4, m.d, rect(x - half * 0.8, y + 0.42, x + half * 0.8, y + 0.7));
  for (let i = 0; i <= 5; i++) { const xx = lerp(x - half * 0.94, x + half * 0.94, i / 5); p.add(4, rail, rect(xx - 0.07, y - 0.9, xx + 0.07, y)); }
  p.add(5, rail, rect(x - half * 0.94, y - 1, x + half * 0.94, y - 0.82));
}

/** Kleines Haus mit geschwungenem, spitzem Dach und Bogentür. */
function lodge(p, x, y, w, h, m, roof) {
  p.group();
  const e = w / 2, t = y - h, top = t - w * 0.72;
  shape(p, 0, m.l, rect(x - e, t, x + e, y), 0.22);
  p.add(2, m.d, rect(x + e * 0.35, t, x + e, y));
  p.add(3, T.INK, archRing(x - e * 0.15, y, w * 0.3, h * 0.82, true));
  p.add(4, T.WINDOW, archRing(x - e * 0.15, y, w * 0.2, h * 0.68, true));
  const left = chaikin([[x - e - 0.7, t + 0.35], [x - e * 0.45, t - w * 0.24], [x, top]], 1, false);
  const right = chaikin([[x, top], [x + e * 0.45, t - w * 0.24], [x + e + 0.7, t + 0.35]], 1, false);
  shape(p, 5, roof.l, [...left, ...right.slice(1)], 0.24);
  p.add(7, roof.d, [...right, [x + e * 0.3, t + 0.35]]);
}

function ladder(p, x, y0, y1) {
  p.group();
  for (const s of [-0.4, 0.4]) line(p, 0, T.BARK, [[x + s, y0], [x + s * 0.8, y1]], 0.16);
  for (let y = y0 - 0.6; y > y1; y -= 0.85) p.add(1, T.BARK, rect(x - 0.4, y, x + 0.4, y + 0.16));
}

/** Fletts der Galadhrim: zwei bis vier bewohnte Mallornbäume. */
export function villageGaladhrim(p) {
  const n = pick(p, [2, 3, 3, 4]), wide = 4.6 * n;
  tufts(p, 0, 1, wide, 4.4);
  const trees = Array.from({ length: n }, (_, i) => [lerp(-wide, wide, n > 1 ? i / (n - 1) : 0.5) + span(p, -1.2, 1.2), span(p, -3.4, 3.4), span(p, 19, 25)])
    .sort((a, b) => a[1] - b[1]);
  for (const [x, y, h] of trees) {
    nature(p, `tree_mallorn_${Math.floor(p.rng() * 4)}`, x, y, h * 0.72, h);
    const fy = y - h * span(p, 0.27, 0.34), half = span(p, 3, 3.7);
    ladder(p, x + (p.rng() < 0.5 ? -1 : 1) * half * 0.62, y, fy);
    flet(p, x, fy, half, MAT.white, T.WHITE);
    lodge(p, x, fy, half * 1.05, 2, MAT.white, pick(p, [ROOF.blue, ROOF.blue, ROOF.gold]));
    lantern(p, x - half * 0.85, fy + 1.7);
    if (p.rng() < 0.6) lantern(p, x + half * 0.85, fy + 1.7);
  }
}

/** Waldelben: Holzhütten mit Laubdach zwischen den Bäumen, dazu ein Ausguck im Geäst. */
export function villageSilvan(p) {
  const n = pick(p, [2, 3, 3, 4]), wide = 3.6 * n, things = [];
  tufts(p, 0, 1, wide + 2, 4.6);
  for (let i = 0; i < n; i++) {
    const x = lerp(-wide, wide, n > 1 ? i / (n - 1) : 0.5) + span(p, -1, 1), y = (i % 2 ? 2.6 : -1.6) + span(p, -0.8, 0.8), w = span(p, 4.4, 5.6);
    things.push([y, () => { lodge(p, x, y, w, span(p, 2.2, 2.8), pick(p, [MAT.wood, MAT.darkwood]), ROOF.green); lantern(p, x + w * 0.72, y - 1.9); }]);
  }
  for (const s of [-1, 1]) {
    const x = s * (wide + span(p, 3.6, 5)), y = span(p, -2.5, 3), h = span(p, 13, 17), lookout = s === 1 || p.rng() < 0.4;
    things.push([y, () => {
      nature(p, `tree_mirkwood_${Math.floor(p.rng() * 3)}`, x, y, h * 0.7, h);
      if (!lookout) return;
      const fy = y - h * 0.33;
      ladder(p, x - s * 1.6, y, fy);
      flet(p, x, fy, 2.7, MAT.wood, T.BARK_L);
      lantern(p, x - s * 2.4, fy + 1.6);
    }]);
  }
  things.sort((a, b) => a[0] - b[0]).forEach((t) => t[1]());
}

/** Schlanker Elbenturm: geschwungener Schaft, Umgang mit Bögen, Dach wie eine geschlossene Blüte. */
export function elfTower(p, x, y, w, h, roof, o = {}) {
  const e = w / 2, t = y - h, rh = o.roofH ?? w * 2.1;
  p.group();
  const side = (s) => chaikin([[x + s * e * 1.35, y], [x + s * e * 0.95, y - h * 0.18], [x + s * e * 0.74, y - h * 0.6], [x + s * e * 0.7, t]], 2, false);
  const right = side(1);
  shape(p, 0, T.WHITE, [...side(-1), ...right.slice().reverse()], 0.24);
  p.add(2, T.WHITE_D, [[x + e * 0.35, y], [x + e * 0.2, t], ...right.slice().reverse()]);
  const rows = Math.max(1, Math.round(h / 4.6));
  for (let i = 0; i < rows; i++) { const wy = y - h * ((i + 0.62) / (rows + 0.35)), ww = Math.min(0.62, w * 0.22); p.add(3, T.INK, archRing(x - e * 0.12, wy, ww + 0.22, ww * 3.4, true)); p.add(4, T.WINDOW, archRing(x - e * 0.12, wy, ww, ww * 3, true)); }
  if (o.door) p.add(3, T.INK, archRing(x, y, w * 0.36, w * 0.85, true));
  p.group(); // Umgang
  shape(p, 0, T.WHITE, chaikin([[x - e * 0.7, t + 0.7], [x - e * 1.15, t], [x + e * 1.15, t], [x + e * 0.7, t + 0.7]], 1), 0.2);
  p.add(1, T.WHITE, rect(x - e * 0.66, t - w * 0.62, x + e * 0.66, t)); for (const f of [-0.42, 0, 0.42]) p.add(2, T.INK, archRing(x + e * f, t, e * 0.3, w * 0.56, true));
  const b = t - w * 0.55, half = [[e * 1.12, 0], [e * 0.98, -rh * 0.1], [e * 0.56, -rh * 0.3], [e * 0.2, -rh * 0.62], [0, -rh]];
  const at = (s) => chaikin(half.map(([a, c]) => [x + s * a, b + c]), 1, false);
  p.group(); shape(p, 0, roof.l, [...at(-1), ...at(1).reverse().slice(1)], 0.24);
  p.add(2, roof.d, [[x + e * 0.36, b], [x + e * 0.12, b - rh * 0.5], ...at(1).reverse()]);
  line(p, 3, T.GOLD, [[x, b - rh + 0.3], [x, b - rh - 1.2]], 0.24, 0.07);
}

/** Haus in Lindon: heller Bogengang, darüber ein Dach wie ein umgedrehter Schiffsrumpf. */
export function shipHouse(p, x, y, w, h, roof, dir) {
  const e = w / 2, t = y - h;
  p.group(); p.add(0, T.SHADOW, [[x - e, y], [x + e, y], [x + e + 1.2, y + 0.5], [x - e + 0.8, y + 0.5]]);
  shape(p, 1, T.WHITE, rect(x - e, t, x + e, y), 0.22); p.add(3, T.WHITE_D, rect(x + e * 0.5, t, x + e, y));
  const n = Math.max(3, Math.round(w / 1.5));
  for (let i = 0; i < n; i++) p.add(4, i % 2 ? T.WINDOW : T.INK, archRing(x - e + (w * (i + 0.5)) / n, y, (w / n) * 0.52, h * 0.82, true));
  const top = t - w * 0.34, q = (a, b) => [x + a * dir, b];
  const hull = chaikin([q(-e - 0.7, t + 0.25), q(-e * 0.86, t - w * 0.22), q(-e * 0.2, top), q(e * 0.6, top - 0.1), q(e * 0.98, top - 0.7), q(e * 1.22, top - 1.8), q(e * 1.16, t - 0.5), q(e + 0.5, t + 0.25)], 2);
  shape(p, 5, roof.l, hull, 0.24);
  p.add(7, roof.d, chaikin([q(-e - 0.4, t + 0.2), q(-e * 0.3, t - w * 0.12), q(e * 0.9, t - w * 0.13), q(e * 1.14, t - 0.4), q(e + 0.5, t + 0.2)], 1));
  line(p, 8, T.HATCH, chaikin([q(-e * 0.82, t - w * 0.17), q(0, t - w * 0.25), q(e, t - w * 0.24)], 1, false), 0.12);
}

export const LINDON_ROOFS = [{ l: T.ROOF_B, d: T.ROOF_BD }, { l: T.WATER_L, d: T.WATER }, { l: T.STONE_L, d: T.STONE }, { l: T.LEAF_M, d: T.LEAF_D }];

/** Lindon: zwei bis vier Schiffsdach-Häuser unter Birken, oft ein schlanker Turm. */
export function villageLindon(p) {
  const n = pick(p, [2, 2, 3, 3, 4]), wide = 3.4 * n, roof = pick(p, LINDON_ROOFS), things = [];
  tufts(p, 0, 1, wide + 3, 4.6);
  for (let i = 0; i < n; i++) {
    const x = lerp(-wide, wide, i / (n - 1)) + span(p, -1, 1), y = (i % 2 ? 2.8 : -1.8) + span(p, -0.8, 0.8), w = span(p, 5, 6.6), dir = p.rng() < 0.5 ? -1 : 1;
    things.push([y, () => { shipHouse(p, x, y, w, span(p, 1.9, 2.4), roof, dir); if (p.rng() < 0.5) lantern(p, x - dir * w * 0.7, y - 1.4); }]);
  }
  if (p.rng() < 0.6) { const x = span(p, -wide * 0.5, wide * 0.5), h = span(p, 9, 13); things.push([-4, () => elfTower(p, x, -4, span(p, 1.9, 2.5), h, roof)]); }
  for (let i = 0; i < 2 + Math.floor(p.rng() * 3); i++) { const x = (i % 2 ? 1 : -1) * (wide + span(p, 3.5, 6)), y = span(p, -3, 4), h = span(p, 5.5, 8.5); things.push([y, () => nature(p, `tree_leaf_${Math.floor(p.rng() * 6)}`, x, y, h * 0.62, h)]); }
  things.sort((a, b) => a[0] - b[0]).forEach((t) => t[1]());
}
