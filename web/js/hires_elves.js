/**
 * Siedlungen der Elben: Die Karte setzt überall dieselben Dörfer mit Bauernhäusern. Wo Elben wohnen,
 * tauscht hires_worker.js sie über folkVillage() (hires_peoples.js) gegen diese Zeichnungen aus.
 * Galadhrim leben auf Fletts in den Mallornbäumen, Waldelben in Hütten am Boden und im Geäst,
 * die Elben von Lindon in weißen Häusern mit Dächern wie umgedrehte Schiffsrümpfe.
 * Lokale Koordinaten wie in hires_small.js.
 */

import { TONE as T, chaikin, fx, lerp } from "./hires_art.js";
import { shape, line, rect, offset, oval, archRing, nature, tufts, MAT, ROOF, either } from "./hires_kit.js";
import { gableHouse } from "./hires_solids.js";

export const isElven = (sprite) => /^village_(galadhrim|silvan|lindon)/.test(sprite);

/** So breit bleibt der Wald um eine Siedlung frei von nachwachsenden Bäumen (Daten-Pixel, siehe occupied()). */
export const ELVEN_WIDTH = 46;

const span = (p, a, b) => a + p.rng() * (b - a);
const pick = (p, list) => list[Math.floor(p.rng() * list.length)];

function lantern(p, x, y) {
  p.card(x, y + 1.6, () => lanternArt(p, x, y));
}
function lanternArt(p, x, y) {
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
  either(p, () => lodgeArt(p, x, y, w, h, m, roof), () => gableHouse(p, x, y, w, h, m, roof, { gable: true, rh: w * 0.62, win: 0, dep: w * 1.2 }));
}
function lodgeArt(p, x, y, w, h, m, roof) {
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
    p.card(x, y, () => {
    nature(p, `tree_mallorn_${Math.floor(p.rng() * 4)}`, x, y, h * 0.72, h);
    const fy = y - h * span(p, 0.27, 0.34), half = span(p, 3, 3.7);
    ladder(p, x + (p.rng() < 0.5 ? -1 : 1) * half * 0.62, y, fy);
    flet(p, x, fy, half, MAT.white, T.WHITE);
    lodge(p, x, fy, half * 1.05, 2, MAT.white, pick(p, [ROOF.blue, ROOF.blue, ROOF.gold]));
    lantern(p, x - half * 0.85, fy + 1.7);
    if (p.rng() < 0.6) lantern(p, x + half * 0.85, fy + 1.7);
    });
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
    things.push([y, () => p.card(x, y, () => {
      nature(p, `tree_mirkwood_${Math.floor(p.rng() * 3)}`, x, y, h * 0.7, h);
      if (!lookout) return;
      const fy = y - h * 0.33;
      ladder(p, x - s * 1.6, y, fy);
      flet(p, x, fy, 2.7, MAT.wood, T.BARK_L);
      lantern(p, x - s * 2.4, fy + 1.6);
    })]);
  }
  things.sort((a, b) => a[0] - b[0]).forEach((t) => t[1]());
}

/** Schlanker Elbenturm: geschwungener Schaft, Umgang mit Bögen, Dach wie eine geschlossene Blüte. */
export function elfTower(p, x, y, w, h) {
  elfSpire(p, x, y, w * 0.72, h * 1.08);
}

const PEARL = { l: T.WHITE, d: T.WHITE_D };
const AIR = fx({ a: 0.82 }), GLAZE = fx({ a: 0.32 }), HAIR = fx({ a: 0.55 }), VEIL = fx({ a: 0.45 }), LAMP = fx({ a: 0.8 });
export const SILVER = { l: T.STONE_L, d: T.STONE, wash: T.ROOF_B }, MOTHER_OF_PEARL = { l: T.WHITE_D, d: T.STONE, wash: T.WATER_L };

/** Bogengang: schlanke Säulen, spitze Bögen, dahinter kühler Schatten und hier und da ein Licht. */
function arcade(p, l, x0, x1, y, h, n) {
  const bay = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const cx = x0 + bay * (i + 0.5), w = bay * 0.74;
    p.add(l, T.STONE, offset(archRing(cx, y, w, h, true), 0.1)); // Leibung
    p.add(l + 1, T.ROOF_BD, archRing(cx, y, w, h, true), AIR);
    if (i % 3 === 1) p.add(l + 2, T.WINDOW, archRing(cx, y, w * 0.4, h * 0.5, true), LAMP);
    p.add(l + 3, T.WHITE, rect(cx - bay * 0.5 - 0.07, y - h * 0.62, cx - bay * 0.5 + 0.07, y));
  }
}
/** Steiles, hohl gezogenes Dach mit feinen Rippen, an den Firstenden eine Nadel. */
function sweptRoof(p, l, x, t, e, rh, roof) {
  const half = [[e + 0.6, 0.16], [e * 0.98, -rh * 0.08], [e * 0.86, -rh * 0.4], [e * 0.78, -rh * 0.76], [e * 0.74, -rh]];
  const side = (s) => chaikin(half.map(([a, b]) => [x + s * a, t + b]), 2, false), left = side(-1), right = side(1), ring = [...left, ...right.slice().reverse()];
  shape(p, l, roof.l, ring, 0.13);
  if (roof.wash) p.add(l + 2, roof.wash, ring, GLAZE);
  p.add(l + 2, roof.d, [...right, [x + e * 0.34, t - rh], [x + e * 0.44, t + 0.16]], VEIL);
  const n = Math.max(4, Math.round(e * 1.6));
  for (let i = -n; i <= n; i++) line(p, l + 3, T.HATCH, [[x + (i / n) * e * 0.72, t - rh], [x + (i / n) * e * 0.8, t - rh * 0.4], [x + (i / n) * e, t + 0.1]], 0.07, 0.05, HAIR);
  line(p, l + 4, T.WHITE, [[x - e * 0.76, t - rh], [x + e * 0.76, t - rh]], 0.2);
  for (const s of [-1, 1]) line(p, l + 4, T.WHITE, [[x + s * e * 0.74, t - rh + 0.1], [x + s * e * 0.74, t - rh - 0.95]], 0.18, 0.04);
}
/** Giebel in Blattform, hoch und spitz. glass: mit Maßwerkfenster, sonst eine silberne Blattrippe. */
function ogee(p, l, x, y, w, h, glass, roof) {
  const half = [[w * 0.5, 0.1], [w * 0.52, -h * 0.2], [w * 0.42, -h * 0.44], [w * 0.17, -h * 0.68], [w * 0.05, -h * 0.86], [0, -h * 1.06]], at = (s, k) => chaikin(half.map(([a, b]) => [x + s * a * k, y + b * k]), 2, false);
  shape(p, l, T.WHITE, [...at(-1, 1), ...at(1, 1).reverse().slice(1)], 0.12);
  p.add(l + 2, T.WHITE_D, [...at(1, 0.97), [x + w * 0.1, y - h * 0.4], [x + w * 0.2, y]], VEIL);
  const inner = [...at(-1, 0.7), ...at(1, 0.7).reverse().slice(1)].map(([a, b]) => [a, Math.min(b, y - 0.05)]);
  if (!glass) { p.add(l + 3, roof.l, inner); if (roof.wash) p.add(l + 4, roof.wash, inner, GLAZE); line(p, l + 5, T.STONE, [[x, y], [x, y - h * 0.66]], 0.09, 0.03); return; }
  p.add(l + 3, T.STONE, offset(inner, 0.07)); p.add(l + 4, T.ROOF_BD, inner, AIR);
  p.add(l + 5, T.WINDOW, archRing(x, y - 0.05, w * 0.16, h * 0.3, true), LAMP);
  line(p, l + 6, T.WHITE, [[x, y - h * 0.28], [x, y - h * 0.66]], 0.09, 0.06);
  for (const s of [-1, 1]) line(p, l + 6, T.WHITE, chaikin([[x + s * w * 0.18, y], [x + s * w * 0.17, y - h * 0.24], [x, y - h * 0.42], [x - s * w * 0.1, y - h * 0.5]], 2, false), 0.08, 0.05);
}

/** Schlanker Turm der Anfurten: der Schaft wächst wie ein Stängel, oben tragen offene Blätter ein Licht. */
export function elfSpire(p, x, y, w, h) {
  p.card(x, y, () => elfSpireArt(p, x, y, w, h));
}
function elfSpireArt(p, x, y, w, h) {
  const e = w / 2, t = y - h, side = (s) => chaikin([[x + s * e * 1.5, y], [x + s * e * 0.92, y - h * 0.12], [x + s * e * 0.62, y - h * 0.5], [x + s * e * 0.5, t + 0.6], [x + s * e * 0.78, t]], 2, false);
  p.group();
  shape(p, 0, T.WHITE, [...side(-1), ...side(1).reverse()], 0.13);
  p.add(2, T.WHITE_D, [...side(1), [x + e * 0.14, t], [x + e * 0.2, y]], VEIL);
  for (const f of [-0.35, 0.2]) line(p, 3, T.STONE, [[x + e * f * 1.4, y - 0.3], [x + e * f, y - h * 0.4], [x + e * f * 0.8, t + 0.5]], 0.07, 0.04, HAIR);
  for (const f of [0.3, 0.62]) p.add(4, T.ROOF_BD, archRing(x - e * 0.05, y - h * f, e * 0.42, h * 0.12, true), AIR);
  p.add(5, T.GLOW, oval(x, t - w * 0.7, w * 0.9, w * 0.9, 14)); p.add(6, T.WINDOW, oval(x, t - w * 0.55, w * 0.17, w * 0.32, 10));
  const leaf = (s, k, a) => { const o = chaikin([[x + s * e * 0.5, t + 0.1], [x + s * e * (1.15 * k), t - w * 0.7], [x + s * e * a, t - w * 1.7]], 2, false), i = chaikin([[x + s * e * 0.22, t + 0.1], [x + s * e * (0.75 * k), t - w * 0.7], [x + s * e * a, t - w * 1.7]], 2, false); return [...o, ...i.reverse()]; };
  for (const s of [-1, 1]) shape(p, 7, s < 0 ? T.WHITE : T.WHITE_D, leaf(s, 1, 0.12), 0.09);
  line(p, 9, T.WHITE, [[x, t - w * 1.4], [x, t - w * 2.7]], w * 0.16, 0.03); line(p, 7, T.INK, [[x, t - w * 1.4], [x, t - w * 2.75]], w * 0.16 + 0.12, 0.05);
}

/** Elbenhalle am Wasser. o: bays, roof, gable (Ziergiebel), rh (Dachhöhe) */
export function elfHall(p, x, y, w, h, o = {}) {
  either(p, () => elfHallArt(p, x, y, w, h, o), () => gableHouse(p, x, y, w, h, PEARL, o.roof ?? SILVER, { arches: true, pointed: true, rh: (o.rh ?? Math.min(h * 0.95, w * 0.3)) * 1.25, dep: Math.min(w * 0.7, 5), trim: T.WHITE, over: 0.5, glass: T.ROOF_BD }));
}
function elfHallArt(p, x, y, w, h, o = {}) {
  const e = w / 2, t = y - h, rh = o.rh ?? Math.min(h * 0.95, w * 0.3), roof = o.roof ?? SILVER, n = o.bays ?? Math.max(3, Math.round(w / 1.25));
  p.group();
  shape(p, 0, T.STONE_L, [[x - e - 0.35, y], [x - e - 0.2, y - 0.4], [x + e + 0.2, y - 0.4], [x + e + 0.35, y]], 0.12); // Stufe
  shape(p, 2, T.WHITE, rect(x - e, t, x + e, y - 0.3), 0.12);
  p.add(4, T.WHITE_D, rect(x + e * 0.55, t, x + e, y - 0.3), VEIL);
  arcade(p, 5, x - e + 0.15, x + e - 0.15, y - 0.32, h * 0.8, n);
  line(p, 9, T.STONE, [[x - e, t + h * 0.12], [x + e, t + h * 0.12]], 0.09); // Gesims
  sweptRoof(p, 10, x, t, e, rh, roof);
  const leaves = Math.max(1, Math.round(w / 3.6)), gw = o.gable ? Math.min(w * 0.3, 3.6) : 0; // kleine Blattgiebel in Reihe, in der Mitte der große
  for (let i = 0; i < leaves; i++) { const u = leaves > 1 ? i / (leaves - 1) - 0.5 : 0, gx = x + u * w * 0.7; if (!o.gable || Math.abs(gx - x) > gw * 0.5 + 0.7) ogee(p, 16, gx, t + 0.16, 1.5, rh * 0.92, false, roof); }
  if (o.gable) ogee(p, 24, x, t + 0.16, gw, rh * 1.5 + 0.7, true, roof);
}

/** Rundbau, dessen Dach sich wie eine Knospe aus Blättern schließt. */
export function elfDome(p, x, y, w, h, o = {}) {
  p.card(x, y, () => elfDomeArt(p, x, y, w, h, o), { mirror: false });
}
function elfDomeArt(p, x, y, w, h, o = {}) {
  const e = w / 2, t = y - h, rh = o.rh ?? w * 0.86, roof = o.roof ?? SILVER;
  p.group();
  shape(p, 0, T.STONE_L, [[x - e - 0.4, y], [x - e - 0.15, y - 0.4], [x + e + 0.15, y - 0.4], [x + e + 0.4, y]], 0.12);
  shape(p, 2, T.WHITE, rect(x - e, t, x + e, y - 0.3), 0.12); p.add(4, T.WHITE_D, rect(x + e * 0.45, t, x + e, y - 0.3), VEIL);
  arcade(p, 5, x - e + 0.1, x + e - 0.1, y - 0.32, h * 0.8, o.bays ?? 5);
  shape(p, 9, T.WHITE, [[x - e - 0.35, t - 0.22], [x + e + 0.35, t - 0.22], [x + e, t + 0.14], [x - e, t + 0.14]], 0.1);
  const bud = (k, lean = 0) => { const half = [[e * 0.98 * k, 0], [e * 1.04 * k, -rh * 0.26], [e * 0.72 * k, -rh * 0.58], [e * 0.2 * k, -rh * 0.86], [0, -rh * 1.08]], at = (q) => chaikin(half.map(([a, b]) => [x + q * a - lean * (b / rh) * (1 + b / (rh * 1.08)) * e, t - 0.2 + b]), 2, false); return [...at(-1), ...at(1).reverse().slice(1)]; };
  shape(p, 11, roof.l, bud(1), 0.13); if (roof.wash) p.add(13, roof.wash, bud(1), GLAZE);
  p.add(13, roof.d, bud(1).filter(([a]) => a >= x + e * 0.12), VEIL);
  for (const k of [0.68, 0.3]) { const q = bud(k); line(p, 14, T.WHITE, q, k > 0.5 ? 0.15 : 0.12, 0.12); line(p, 13, T.HATCH, q.map(([a, b]) => [a + 0.1, b + 0.08]), 0.16, 0.1); }
  line(p, 15, T.WHITE, [[x, t - rh], [x, t - rh * 1.08 - 1.5]], 0.2, 0.04);
}

/** Freistehendes Hafentor: zwei schlanke Pfeiler, ein Kielbogen, durch den man das Wasser sieht. */
export function elfGate(p, x, y, w, h) {
  p.panel(x, y, () => elfGateArt(p, x, y, w, h));
}
function elfGateArt(p, x, y, w, h) {
  const e = w / 2, half = [[e, 0], [e * 0.92, -h * 0.42], [e * 0.76, -h * 0.62], [e * 0.3, -h * 0.76], [0, -h * 0.94]], inner = half.map(([a, b], i) => [a - [0.75, 0.55, 0.5, 0.3, 0][i], b + [0, 0, 0.35, 0.6, 1.1][i]]);
  const at = (list, s) => chaikin(list.map(([a, b]) => [x + s * a, y + b]), 2, false);
  p.group();
  for (const s of [-1, 1]) shape(p, 0, T.STONE_L, [[x + s * (e + 0.35), y + 0.1], [x + s * (e + 0.2), y - 0.7], [x + s * (e - 0.95), y - 0.7], [x + s * (e - 1.1), y + 0.1]], 0.11);
  shape(p, 2, T.WHITE, [...at(half, -1), ...at(half, 1).reverse().slice(1), ...at(inner, 1), ...at(inner, -1).reverse().slice(1)], 0.13);
  p.add(4, T.WHITE_D, [...at(half, 1), ...at(inner, 1).reverse()], VEIL);
  for (const s of [-1, 1]) line(p, 5, T.STONE, at(half.map(([a, b]) => [a - 0.32, b + 0.2]), s), 0.08, 0.05);
  p.add(5, T.GLOW, oval(x, y - h * 0.95, 1, 1, 14)); // Stern auf dem Scheitel
  p.add(6, T.WHITE, [[0, -1], [0.16, -0.16], [0.7, 0], [0.16, 0.16], [0, 1], [-0.16, 0.16], [-0.7, 0], [-0.16, -0.16]].map(([a, b]) => [x + a, y - h - 0.2 + b]));
}

/** Haus in Lindon: heller Bogengang unter einem geschwungenen Dach. dir bestimmt, ob ein Ziergiebel davor steht. */
export function shipHouse(p, x, y, w, h, roof, dir) {
  elfHall(p, x, y, w, h, { roof: { ...roof, wash: roof.wash ?? null }, gable: dir > 0 });
}

export const LINDON_ROOFS = [SILVER, MOTHER_OF_PEARL, { l: T.WATER_L, d: T.WATER, wash: T.WHITE_D }, { l: T.STONE_L, d: T.LEAF_D, wash: T.LEAF_M }];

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
