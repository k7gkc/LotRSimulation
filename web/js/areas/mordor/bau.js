/**
 * Bauteile des Bereichs Mordor, Rhûn und Harad: Lehmblock, Zelt, Palme, Jurte, Palisade und Kleinteile.
 *
 * Alles ist schräg von oben gesehen: Vorderseite im Licht, rechte Seite im Schatten, dazu die Dachfläche.
 * Maß in Dörfern: ein Mensch ist etwa 3 hoch (k = 0.3), ein Haus 4 bis 5.
 */

import { TONE as T, chaikin, fx, lerp } from "../../hires_art.js";
import { either, line, oval, shape } from "../../hires_kit.js";
import { gableHouse } from "../../hires_solids.js";
import { tube } from "./wesen.js";

export const between = (p, a, b) => a + p.rng() * (b - a);
export const any = (p, list) => list[Math.floor(p.rng() * list.length)];
/** Von hinten nach vorn zeichnen: items sind [y, Funktion]. */
export const scene = (items) => items.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
const FOOT = fx({ a: 0.55 }), SMOKE = [0.5, 0.36, 0.22].map((a) => fx({ soft: true, a }));

export const LEHM = { l: T.SAND, d: T.SAND_D, roof: T.EARTH }, KALK = { l: T.WHITE_D, d: T.STONE, roof: T.SAND_D }, SCHWARZ = { l: T.TOWER_M, d: T.TOWER_D, roof: T.ROCK_D }, HELL = { l: T.STONE_L, d: T.STONE, roof: T.SAND_D };

/** Schlagschatten nach rechts hinten. */
export const cast = (p, x, y, w, h) => p.add(0, T.SHADOW, [[x - w * 0.4, y + 0.1], [x + w * 0.5, y + 0.35], [x + w * 0.5 + h * 0.5, y - 0.5], [x + w * 0.5, y - w * 0.22]], FOOT);

/**
 * Block mit flachem Dach und Brüstung. o: d (Tiefe), batter (Anzug der Mauer), door, win, beams, ink, plain (ohne Brüstung)
 * Rückgabe: die Ecken der Dachfläche [vorn links, vorn rechts, hinten rechts, hinten links].
 */
export function block(p, x, y, w, h, m = LEHM, o = {}) {
  if (!p.spinning) return blockArt(p, x, y, w, h, m, o);
  const same = p.south(() => blockArt(p, x, y, w, h, m, o));
  gableHouse(p, x, y, w, h, m, { l: m.roof, d: m.d }, { rh: 0, dep: (o.d ?? w * 0.5) * 1.5, win: (o.win ?? []).length, door: o.door === false ? 0 : 1, over: 0 });
  return same;
}
function blockArt(p, x, y, w, h, m = LEHM, o = {}) {
  const d = o.d ?? w * 0.5, dx = d * 0.55, dy = -d * 0.42, b = (o.batter ?? 0.06) * h, a = x - w / 2, c = x + w / 2, t = y - h, ink = o.ink ?? 0.2;
  const top = [[a + b, t], [c - b, t], [c - b + dx, t + dy], [a + b + dx, t + dy]];
  p.group(); cast(p, x + dx * 0.6, y, w, h);
  shape(p, 1, m.l, [[a, y], top[0], top[3], top[2], [c + dx, y + dy], [c, y]], ink);
  p.add(3, m.d, [[c, y], top[1], top[2], [c + dx, y + dy]]);
  const cx = (top[0][0] + top[2][0]) / 2, cy = (top[0][1] + top[2][1]) / 2, inset = o.plain ? 1 : 0.86;
  p.add(3, o.plain ? m.roof : m.l, top); if (!o.plain) p.add(4, m.roof, top.map(([u, v]) => [lerp(cx, u, inset), lerp(cy, v, inset * 0.94) + 0.12]));
  line(p, 4, T.HATCH, [top[0], top[1]], 0.1);
  if (o.beams !== false) { const n = Math.max(2, Math.round(w / 1.3)); for (let i = 0; i < n; i++) { const bx = lerp(a + b + 0.5, c - b - 0.5, i / (n - 1)); p.add(4, T.BARK, [[bx - 0.14, t + 0.62], [bx + 0.14, t + 0.62], [bx + 0.24, t + 1], [bx - 0.02, t + 1]]); } }
  if (o.door !== false) { const u = x + (o.door ?? 0) * w * 0.3, dh = Math.min(2.5, h * 0.62); p.add(5, m.d, [[u - 0.85, y], [u - 0.8, y - dh - 0.25], [u + 0.8, y - dh - 0.25], [u + 0.85, y]]); p.add(6, T.BARK_D, [[u - 0.6, y], [u - 0.55, y - dh], [u + 0.55, y - dh], [u + 0.6, y]]); }
  for (const [u, v] of o.win ?? []) p.add(5, T.BARK_D, [[x + u * w - 0.24, y - h * v], [x + u * w + 0.24, y - h * v], [x + u * w + 0.22, y - h * v - 0.75], [x + u * w - 0.22, y - h * v - 0.75]]);
  return top;
}
/** Hofmauer von (x0, y0) nach (x1, y1). */
export function lowWall(p, x0, y0, x1, y1, h, m = LEHM) {
  p.group();
  shape(p, 0, y1 > y0 + 0.2 || y1 < y0 - 0.2 ? m.d : m.l, [[x0, y0], [x0, y0 - h], [lerp(x0, x1, 0.4), lerp(y0, y1, 0.4) - h * 1.06], [x1, y1 - h * 0.94], [x1, y1]], 0.16);
  p.add(2, m.l, [[x0, y0 - h], [lerp(x0, x1, 0.4), lerp(y0, y1, 0.4) - h * 1.06], [x1, y1 - h * 0.94], [x1, y1 - h * 0.94 - 0.3], [lerp(x0, x1, 0.4) + 0.35, lerp(y0, y1, 0.4) - h * 1.06 - 0.3], [x0 + 0.35, y0 - h - 0.3]]);
}
/** Tuch auf vier Stangen oder vor einer Wand. */
export function awning(p, x, y, w, h, tone, stripe = T.SAND) {
  p.group();
  for (const u of [-w / 2, w / 2]) line(p, 0, T.BARK, [[x + u, y], [x + u, y - h]], 0.2);
  p.add(0, T.SHADOW, [[x - w / 2, y], [x + w / 2, y], [x + w / 2 + 0.8, y - 1.3], [x - w / 2 + 0.8, y - 1.3]], FOOT);
  const back = [[x - w / 2 + 0.7, y - h - 1.2], [x + 0.6, y - h - 0.9], [x + w / 2 + 0.7, y - h - 1.3]], front = [[x + w / 2 + 0.1, y - h + 0.1], [x, y - h + 0.45], [x - w / 2 - 0.1, y - h]];
  shape(p, 1, tone, [...back, ...front], 0.15);
  for (const f of [0.22, 0.62]) { const at = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; p.add(3, stripe, [at(back[0], back[2], f), at(back[0], back[2], f + 0.14), at(front[2], front[0], f + 0.14), at(front[2], front[0], f)].map(([u, v]) => [u, v + 0.16])); }
}
/** Rundhütte des fernen Südens: Lehmring, tief gezogenes Dach aus Gras. */
export function roundHut(p, x, y, r, m = LEHM) {
  p.group(); cast(p, x, y, r * 2, r * 1.6);
  const h = r * 1.1;
  shape(p, 1, m.l, [[x - r, y - 0.3], [x - r * 0.95, y - h], [x + r * 0.95, y - h], [x + r, y - 0.3], [x + r * 0.55, y + 0.3], [x - r * 0.55, y + 0.3]], 0.2);
  p.add(3, m.d, [[x + r * 0.25, y + 0.35], [x + r * 0.25, y - h], [x + r * 0.95, y - h], [x + r, y - 0.3], [x + r * 0.55, y + 0.3]]);
  p.add(4, T.BARK_D, [[x - r * 0.45, y + 0.3], [x - r * 0.42, y - h * 0.75], [x - r * 0.02, y - h * 0.75], [x, y + 0.3]]);
  shape(p, 5, T.THATCH_D, chaikin([[x - r * 1.45, y - h * 0.72], [x - r * 0.7, y - h * 1.7], [x - 0.1, y - h * 2.5], [x + 0.2, y - h * 2.5], [x + r * 0.8, y - h * 1.7], [x + r * 1.45, y - h * 0.72], [x, y - h * 0.5]], 1), 0.2);
  p.add(7, T.THATCH, chaikin([[x - r * 1.25, y - h * 0.8], [x - r * 0.6, y - h * 1.7], [x, y - h * 2.4], [x - r * 0.15, y - h * 1.4], [x - r * 0.35, y - h * 0.66]], 1));
  for (const u of [-0.8, -0.3, 0.25, 0.75]) line(p, 8, T.HATCH, [[x + u * r * 0.25, y - h * 2.1], [x + u * r * 1.3, y - h * 0.7]], 0.09, 0.05);
}
/** Dattelpalme: gebogener Stamm, hängende Wedel. */
export function palm(p, x, y, h, lean = 0) {
  p.group(); p.add(0, T.SHADOW, oval(x + h * 0.25, y, h * 0.3, h * 0.07, 9), FOOT);
  const tx = x + lean * h * 0.3, ty = y - h;
  shape(p, 1, T.BARK_L, tube([[x, y, 0.7], [x + lean * h * 0.04, y - h * 0.5, 0.42], [tx, ty, 0.36]]), 0.12);
  for (let i = 1; i < 6; i++) { const f = i / 6, u = x + lean * h * 0.3 * f * f; line(p, 3, T.BARK_D, [[u - 0.2, y - h * f], [u + 0.22, y - h * f - 0.12]], 0.09); }
  p.group();
  const r = h * 0.44;
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (i / 10) + (p.rng() - 0.5) * 0.25, c = Math.cos(a), s = Math.sin(a), l = r * between(p, 0.85, 1.15);
    const a1 = [tx + c * l * 0.4, ty - s * l * 0.5 - 0.5, h * 0.055], a2 = [tx + c * l * 0.85, ty - s * l * 0.42 + l * 0.02, h * 0.07], end = [tx + c * l * 1.12, ty - s * l * 0.1 + l * 0.42 * (0.5 + Math.abs(c)), 0.04];
    shape(p, i % 2 ? 2 : 0, c > 0.1 ? T.LEAF_D : T.LEAF_M, tube([[tx, ty, 0.16], a1, a2, end]), 0.08);
  }
  p.add(4, T.EARTH, oval(tx + 0.2, ty + 0.35, 0.4, 0.45, 7));
}
/** Niedriges Zelt aus gewebten Bahnen, vorn offen. s: Richtung */
export function longTent(p, x, y, w, h, tone, stripe, s = 1) {
  const at = (pts) => pts.map(([a, b]) => [x + a * w * s, y + b * h]);
  p.group(); cast(p, x, y, w * 0.9, h);
  for (const [a, b] of [[-0.6, 0.12], [0.62, 0.12]]) line(p, 1, T.BARK, [...at([[a, b]]), ...at([[a * 0.62, -0.7]])], 0.08); // Spannseile
  shape(p, 1, tone, at([[-0.5, 0], [-0.44, -0.46], [-0.28, -0.98], [-0.14, -0.8], [0.02, -1.08], [0.16, -0.82], [0.3, -0.94], [0.46, -0.4], [0.52, 0]]), 0.18);
  p.add(3, T.SHADOW, at([[0.02, -1.05], [0.16, -0.82], [0.3, -0.94], [0.46, -0.4], [0.52, 0], [0.2, 0]]));
  for (const a of [-0.36, -0.02, 0.3]) p.add(4, stripe, at([[a - 0.03, -0.72], [a + 0.03, -0.78], [a + 0.06, -0.02], [a - 0.02, -0.02]]));
  p.add(5, T.TOWER_D, at([[-0.24, 0], [-0.2, -0.56], [0, -0.66], [0.14, -0.5], [0.16, 0]])); // Schatten unter dem Tuch
  for (const a of [-0.2, 0.06]) line(p, 6, T.BARK_L, at([[a, 0], [a, -0.62]]), 0.13);
}
/** Filzzelt der Steppe: Scherengitter, gewölbtes Dach, Rauchkranz. band: Ton des Zackenbandes */
export function yurt(p, x, y, r, felt = T.STONE_L, band = T.ROOF_RD) {
  const h = r * 0.72, dark = felt === T.STONE_L ? T.STONE : T.BARK;
  p.group(); cast(p, x, y, r * 2, r * 1.5);
  shape(p, 1, felt, [[x - r, y - 0.35], [x - r, y - h], [x + r, y - h], [x + r, y - 0.35], [x + r * 0.55, y + 0.3], [x - r * 0.55, y + 0.3]], 0.2);
  p.add(3, dark, [[x + r * 0.3, y + 0.35], [x + r * 0.3, y - h], [x + r, y - h], [x + r, y - 0.35], [x + r * 0.55, y + 0.3]]);
  shape(p, 4, felt, chaikin([[x - r * 1.08, y - h + 0.15], [x - r * 0.8, y - h * 1.55], [x - r * 0.22, y - h * 2.05], [x + r * 0.22, y - h * 2.05], [x + r * 0.8, y - h * 1.55], [x + r * 1.08, y - h + 0.15], [x, y - h + 0.5]], 1), 0.2);
  p.add(6, dark, chaikin([[x + r * 0.2, y - h * 2], [x + r * 0.8, y - h * 1.5], [x + r * 1.04, y - h + 0.1], [x + r * 0.35, y - h + 0.42], [x + r * 0.4, y - h * 1.4]], 1));
  const n = 7; for (let i = 0; i < n; i++) { const a = -0.95 + (1.9 * i) / n, b = a + 1.9 / n, e = (u) => y - h + 0.42 - u * u * 0.3; p.add(7, band, [[x + a * r, e(a)], [x + ((a + b) / 2) * r, e(a) - r * 0.24], [x + b * r, e(b)]]); }
  for (const u of [-0.55, 0, 0.55]) line(p, 7, T.HATCH, [[x + u * r * 0.3, y - h * 1.95], [x + u * r * 1.25, y - h * 1.15]], 0.09);
  p.add(8, T.BARK_D, oval(x, y - h * 2.02, r * 0.24, r * 0.09, 9));
  p.add(8, band, [[x - r * 0.24, y + 0.32], [x - r * 0.24, y - h * 0.86], [x + r * 0.24, y - h * 0.86], [x + r * 0.24, y + 0.32]]); p.add(9, T.BARK_D, [[x - r * 0.14, y + 0.32], [x - r * 0.14, y - h * 0.72], [x + r * 0.16, y - h * 0.72], [x + r * 0.16, y + 0.32]]);
}
/** Langbau mit Satteldach: Giebel vorn links, Traufseite nach rechts hinten. roof/wall: { l, d } */
export function longhouse(p, x, y, w, len, h, rh, wall, roof, o = {}) {
  const dx = len * 0.86, dy = -len * 0.3, a = x - (w + dx) / 2, c = a + w, m = a + w / 2, e = 0.45;
  p.group(); cast(p, x + dx * 0.1, y, w + dx * 0.8, h);
  shape(p, 1, wall.d, [[c, y], [c, y - h], [c + dx, y - h + dy], [c + dx, y + dy]], 0.18);
  shape(p, 1, wall.l, [[a, y], [a, y - h], [m, y - h - rh], [c, y - h], [c, y]], 0.18);
  for (let i = 1; i < 5; i++) line(p, 3, T.HATCH, [[a + (w * i) / 5, y], [a + (w * i) / 5, y - h - rh * (1 - Math.abs(i / 2.5 - 1)) * 0.8]], 0.08);
  for (const f of [0.3, 0.62]) { const u = c + dx * f, v = y + dy * f; p.add(3, T.BARK_D, [[u - 0.3, v - h * 0.3], [u + 0.4, v - h * 0.3 - 0.2], [u + 0.4, v - h * 0.72 - 0.2], [u - 0.3, v - h * 0.72]]); }
  p.add(4, T.BARK_D, [[m - w * 0.14, y], [m - w * 0.14, y - h * 0.82], [m + w * 0.14, y - h * 0.82], [m + w * 0.14, y]]);
  shape(p, 5, roof.d, [[m, y - h - rh - 0.2], [m + dx, y - h - rh + dy - 0.2], [c + dx + e, y - h + dy + e * 0.9], [c + e, y - h + e * 0.9]], 0.2); // rechte Dachseite, im Schatten
  shape(p, 5, roof.l, [[a - e, y - h + e * 0.9], [m, y - h - rh - 0.2], [m, y - h - rh + 0.35], [a - e + 0.35, y - h + e * 1.2]], 0.12); shape(p, 5, roof.d, [[c + e, y - h + e * 0.9], [m, y - h - rh - 0.2], [m, y - h - rh + 0.35], [c + e - 0.35, y - h + e * 1.2]], 0.12); // Ortgang
  p.add(7, roof.l, [[m + 0.1, y - h - rh - 0.1], [m + dx, y - h - rh + dy - 0.1], [m + dx + w * 0.16, y - h - rh * 0.68 + dy], [m + w * 0.16, y - h - rh * 0.68]]);
  for (const f of [0.2, 0.42, 0.66, 0.86]) line(p, 8, T.HATCH, [[m + dx * f + 0.1, y - h - rh + dy * f], [c + e + dx * f - 0.1, y - h + dy * f + 0.3]], 0.09);
  if (o.patch) { const f = between(p, 0.3, 0.6); p.add(8, o.patch, [[m + dx * f + w * 0.14, y - h - rh * 0.7 + dy * f], [m + dx * (f + 0.16) + w * 0.14, y - h - rh * 0.7 + dy * (f + 0.16)], [m + dx * (f + 0.15) + w * 0.36, y - h - rh * 0.26 + dy * (f + 0.15)], [m + dx * f + w * 0.37, y - h - rh * 0.24 + dy * f]]); }
  if (o.horns) for (const s of [-1, 1]) shape(p, 8, T.BARK, tube([[m - s * 0.3, y - h - rh + 0.4, 0.34], [m + s * 0.7, y - h - rh - 1.2, 0.26], [m + s * 0.5, y - h - rh - 1.9, 0.08]]), 0.1);
}
/** Feuerstelle. big: Schmiedefeuer */
export function hearth(p, x, y, r = 0.7) {
  p.group(); p.add(0, T.ASH, oval(x, y, r * 1.5, r * 0.6, 9));
  p.add(1, T.LAVA, chaikin([[x - r * 0.7, y + 0.1], [x - r * 0.5, y - r * 0.7], [x - r * 0.1, y - r * 0.4], [x + r * 0.15, y - r * 1.4], [x + r * 0.6, y - r * 0.4], [x + r * 0.7, y + 0.1]], 1)); p.add(2, T.LAVA_H, chaikin([[x - r * 0.3, y + 0.05], [x + r * 0.1, y - r * 0.8], [x + r * 0.35, y + 0.05]], 1));
}
export function plume(p, x, y, s, tone = T.SMOKE) {
  p.group(); [[0, 0, 0.7, 0], [0.7, -1.7, 1.1, 1], [1.9, -3.4, 1.6, 2]].forEach(([a, b, r, i]) => p.add(0, tone, chaikin(oval(x + a * s, y + b * s, r * s, r * s * 0.8, 7), 1), SMOKE[i]));
}
/** Angespitzte Pfähle entlang einer Linie, schief und ungleich. */
export function palisade(p, pts, h, tone = T.BARK, step = 0.62) {
  either(p, () => palisadeArt(p, pts, h, tone, step), () => { // gedreht steht jeder Pfahl für sich, sonst kippt der Ring als Ganzes
    let k = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, (by - ay) * 2.2) / step));
      for (let j = 0; j < n; j++) { const x = lerp(ax, bx, j / n), y = lerp(ay, by, j / n), g = h * (0.95 + 0.18 * Math.sin(++k * 2.7)), t = 0.24 * Math.sin(k * 1.9); p.card(x, y, () => { shape(p, 0, j % 3 ? tone : T.ROCK_D, [[x - 0.28, y], [x - 0.24 + t, y - g * 0.8], [x + t * 1.2, y - g], [x + 0.24 + t, y - g * 0.8], [x + 0.28, y]], 0.12); line(p, 2, T.BARK_D, [[x - 0.34, y - h * 0.45], [x + 0.34, y - h * 0.45]], 0.16); }); }
    }
  });
}
function palisadeArt(p, pts, h, tone, step) {
  p.group();
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step));
    for (let j = 0; j < n; j++) { const x = lerp(ax, bx, j / n), y = lerp(ay, by, j / n), k = h * between(p, 0.75, 1.15), t = between(p, -0.25, 0.25); if (p.rng() < 0.05) continue; shape(p, 0, j % 3 ? tone : T.ROCK_D, [[x - 0.28, y], [x - 0.24 + t, y - k * 0.8], [x + t * 1.2, y - k], [x + 0.24 + t, y - k * 0.8], [x + 0.28, y]], 0.12); }
    line(p, 2, T.BARK_D, [[ax, ay - h * 0.45], [bx, by - h * 0.45]], 0.16);
  }
}
/** Koppelzaun aus zwei Stangen. */
export function rails(p, pts, h = 1.3) {
  p.group();
  for (let i = 0; i < pts.length - 1; i++) { for (const f of [0.45, 0.9]) line(p, 0, T.BARK, [[pts[i][0], pts[i][1] - h * f], [pts[i + 1][0], pts[i + 1][1] - h * f]], 0.17); line(p, 1, T.BARK_D, [[pts[i][0], pts[i][1]], [pts[i][0] + 0.05, pts[i][1] - h * 1.15]], 0.26, 0.2); }
}
/** Wäsche, Garn oder Fische an einer Leine. */
export function hung(p, x0, x1, y, h, tones) {
  p.group(); for (const x of [x0, x1]) line(p, 0, T.BARK, [[x, y], [x, y - h]], 0.2);
  line(p, 0, T.BARK_D, [[x0, y - h], [(x0 + x1) / 2, y - h + 0.25], [x1, y - h]], 0.08);
  tones.forEach((t, i) => { const a = lerp(x0, x1, (i + 0.2) / tones.length), b = lerp(x0, x1, (i + 0.9) / tones.length), l = h * between(p, 0.5, 0.75); shape(p, 1, t, [[a, y - h + 0.15], [b, y - h + 0.15], [b + 0.1, y - h + l], [(a + b) / 2, y - h + l - 0.15], [a + 0.1, y - h + l]], 0.1); });
}
export const jars = (p, x, y, n) => { p.group(); for (let i = 0; i < n; i++) { const u = x + i * 0.85, v = y + (i % 2) * 0.35, r = between(p, 0.32, 0.46); shape(p, 0, i % 3 ? T.ROOF_RD : T.EARTH, chaikin([[u - r * 0.5, v], [u - r, v - r * 1.3], [u - r * 0.4, v - r * 2.3], [u + r * 0.4, v - r * 2.3], [u + r, v - r * 1.3], [u + r * 0.5, v]], 1), 0.1); } };
