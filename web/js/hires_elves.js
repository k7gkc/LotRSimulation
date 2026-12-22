/**
 * Siedlungen der Elben: Die Karte setzt überall dieselben Dörfer mit Bauernhäusern. Wo Elben wohnen,
 * tauscht hires_worker.js sie über elvenVillage() gegen diese Zeichnungen aus.
 * Galadhrim leben auf Fletts in den Mallornbäumen, Waldelben in Hütten am Boden und im Geäst.
 * Lokale Koordinaten wie in hires_small.js.
 */

import { TONE as T, chaikin, lerp } from "./hires_art.js";
import { shape, line, rect, oval, archRing, nature, tufts, MAT, ROOF } from "./hires_kit.js";

/** Wohngebiete als Ellipsen [x, y, Halbachse x, Halbachse y] in Daten-Pixeln. */
const HOMES = [
  ["village_galadhrim", [3790, 1345, 95, 60]], // Lothlórien
  ["village_silvan", [4175, 870, 130, 95]],    // Waldlandreich im nördlichen Düsterwald
];

/** So breit bleibt der Wald um eine Siedlung frei von nachwachsenden Bäumen (Daten-Pixel, siehe occupied()). */
export const ELVEN_WIDTH = 46;

/** Sprite der Elbensiedlung an dieser Stelle, sonst null. */
export const elvenVillage = (x, y) => HOMES.find(([, [cx, cy, rx, ry]]) => Math.hypot((x - cx) / rx, (y - cy) / ry) < 1)?.[0] ?? null;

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
