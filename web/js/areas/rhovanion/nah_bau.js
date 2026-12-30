/** Bäume, Pflanzen, Häuser und Fels für den Blick aus der Nähe (Nebelgebirge und Rhovanion). Maße frei, y = 0 ist der Boden. */
import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { gableHouse } from "../../hires_solids.js";
import { TAU, clip, line, oval, rect, shape } from "../../hires_kit.js";
import { blades, ground, limb, place, shade, stone, stones } from "./nah_kit.js";

export const LAUB = { wald: [T.LEAF_D, T.PINE_D, T.LEAF_M, T.PINE_D], hell: [T.LEAF_M, T.LEAF_D, T.LEAF_L, T.PINE_D], gold: [T.MALL_M, T.GOLD_D, T.MALL_L, T.BARK], nacht: [T.MIRK_M, T.MIRK_D, T.PINE_M, T.INK] };
const FEATHER = fx({ a: 0.9, feather: 0.5 });

/** Laubkrone aus Büscheln [x, y, rx, ry], sparsam: gezackter Rand, Schatten rechts unten, Lichtflecken, einzelne Blätter. */
export function krone(p, clumps, [mid, dark, lit]) {
  const FX = fx({ a: 0.62 }), G = fx({ a: 0.7 });
  for (const [x, y, rx, ry] of clumps.slice().sort((a, b) => a[1] - b[1])) {
    p.group(); const n = rx < 1.2 ? 16 : 22, a0 = p.rng(), ring = Array.from({ length: n }, (_, i) => { const a = ((i + a0) / n) * TAU, k = (i % 2 ? 0.95 : 1.05) + Math.sin(a * 5 + a0 * 9) * 0.06 + (p.rng() - 0.5) * 0.05; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
    shape(p, 0, mid, ring, Math.min(0.13, rx * 0.06));
    p.add(2, dark, [...ring.slice(0, n * 0.42 | 0), ...oval(x - rx * 0.16, y - ry * 0.22, rx * 0.86, ry * 0.8, n).slice(0, n * 0.42 | 0).reverse()], FX);
    for (let i = 0; i < (rx < 1.2 ? 3 : 5); i++) { const u = x - rx * 0.62 + p.rng() * rx * 0.95, v = y - ry * (0.62 - p.rng() * 0.75), r = rx * (0.13 + p.rng() * 0.13); p.add(3, lit, [[u - r, v + r * 0.2], [u - r * 0.4, v - r * 0.42], [u + r * 0.3, v - r * 0.5], [u + r, v - r * 0.02], [u + r * 0.35, v - r * 0.02], [u - r * 0.1, v + r * 0.2]], G); p.add(3, dark, [[u - r * 0.5, v + r * 0.42], [u + r * 0.2, v + r * 0.24], [u + r * 1.1, v + r * 0.22], [u + r * 0.4, v + r * 0.62]], FX); }
    for (let i = 0; i < 4; i++) { const a = p.rng() * TAU, r = rx * 0.055, u = x + Math.cos(a) * rx * 1.07, v = y + Math.sin(a) * ry * 1.07; p.add(3, mid, [[u - r, v], [u, v - r * 0.7], [u + r, v + r * 0.2], [u, v + r * 0.5]]); }
  }
}
/** Stamm mit Wurzelanlauf und Ästen. Gibt die Astenden zurück. */
export function stamm(p, x, y, w, h, bark = T.BARK, dark = T.BARK_D, arms = [[-0.9, 1], [-0.3, 1.18], [0.45, 1.12], [1, 0.95]], spread = h * 0.3) {
  p.group(); const j = (k) => (p.rng() - 0.5) * k * w, fork = [x + j(0.5), y - h * 0.72], ends = [];
  for (const [a, b] of arms) { const e = [x + a * spread, y - h * b], m = [lerp(fork[0], e[0], 0.55) + j(0.4), lerp(fork[1], e[1], 0.35)]; shape(p, 0, a > 0.2 ? dark : bark, limb([[fork[0], fork[1] + w * 0.4, w * 0.62], [...m, w * 0.4], [...e, w * 0.12]]), 0.09); ends.push(e); }
  const body = chaikin([[x - w * 1.25, y + w * 0.16], [x - w * 0.62, y - h * 0.12], [x - w * 0.44, y - h * 0.4], [fork[0] - w * 0.42, fork[1] - w * 0.2], [fork[0] + w * 0.42, fork[1] - w * 0.2], [x + w * 0.46, y - h * 0.4], [x + w * 0.66, y - h * 0.12], [x + w * 1.35, y + w * 0.2], [x + w * 0.4, y - w * 0.04], [x - w * 0.1, y + w * 0.26], [x - w * 0.5, y]], 1);
  shape(p, 1, bark, body, 0.1); p.add(3, dark, chaikin([[x + w * 0.1, y], [x + w * 0.08, y - h * 0.4], [fork[0] + w * 0.12, fork[1]], [fork[0] + w * 0.42, fork[1] - w * 0.2], [x + w * 0.46, y - h * 0.4], [x + w * 0.66, y - h * 0.12], [x + w * 1.35, y + w * 0.2], [x + w * 0.4, y - w * 0.04]], 1));
  for (let i = 0; i < 6; i++) { const u = -0.34 + i * 0.13, b = p.rng() * 0.5; line(p, 4, T.HATCH, [[x + u * w, y - h * b], [x + (u + j(0.02)) * w, y - h * (b + 0.12)]], w * 0.07, w * 0.02); }
  return ends;
}
/** Laubbaum: Stamm, Äste, Krone aus Büscheln. o: laub, w, bark, dark, thin */
export function baum(p, x, y, h, o = {}) {
  const w = o.w ?? h * 0.075, r = o.r ?? h * 0.27; shade(p, x, y, r * 0.9, h * 0.035);
  const e = stamm(p, x, y, w, h * 0.7, o.bark, o.dark, undefined, r * 0.8);
  krone(p, [...e.map(([a, b]) => [a, b - h * 0.02, r * 0.55, h * 0.12]), [x, y - h * 0.86, r * 0.62, h * 0.13], ...(o.thin ? [] : [[x - r * 0.1, y - h * 0.7, r * 0.66, h * 0.13]])], o.laub ?? LAUB.wald);
}
/** Kahler, heller Baum mit feinem Geäst. */
export function kahl(p, x, y, h, bark = T.WHITE_D, dark = T.STONE, w = h * 0.06) {
  shade(p, x, y, h * 0.16, h * 0.025); const ends = stamm(p, x, y, w, h, bark, dark, [[-0.9, 0.95], [-0.55, 1.1], [-0.12, 1.22], [0.3, 1.16], [0.65, 1.02], [0.95, 0.88]], h * 0.26);
  p.group(); for (const [a, b] of ends) for (const s of [-1, 0.2, 1]) line(p, 0, bark, [[lerp(x, a, 0.72), lerp(y - h * 0.72, b, 0.72)], [a + s * h * 0.05, b - h * 0.02], [a + s * h * 0.075, b - h * (0.07 + p.rng() * 0.05)]], w * 0.18, w * 0.04);
}
/** Fichte in Etagen, unregelmäßig. o: tones, dead (kahl, verkohlt) */
export function fichte(p, x, y, h, o = {}) {
  const [d, m, l] = o.tones ?? [T.PINE_D, T.PINE_M, T.PINE_L]; if (!o.noShade) shade(p, x, y, h * 0.2, h * 0.03);
  p.group(); shape(p, 0, o.dead ? T.TOWER_D : T.BARK_D, limb([[x, y + 0.05, h * 0.06], [x + h * 0.01, y - h * 0.6, h * 0.035], [x, y - h, h * 0.008]]), 0.06);
  if (o.dead) { for (let i = 0; i < 11; i++) { const f = 0.25 + i * 0.064, s = i % 2 ? 1 : -1, r = h * 0.2 * (1.05 - f) * (0.7 + p.rng() * 0.5); line(p, 1, T.TOWER_D, [[x, y - h * f], [x + s * r * 0.6, y - h * f + r * 0.14], [x + s * r, y - h * f - r * 0.1]], h * 0.016, h * 0.004); } return; }
  for (let i = 0; i < 6; i++) { const f = 0.14 + i * 0.14, r = h * 0.225 * (1 - i * 0.145), t = y - h * (f + 0.27), b = y - h * f, pts = [[x, t]]; for (let k = 0; k <= 6; k++) pts.push([x + r - (k * r) / 3 + (p.rng() - 0.5) * r * 0.12, b + (k % 2 ? -h * 0.022 : h * 0.018) + Math.abs(k - 3) * h * 0.006]);
    p.group(); shape(p, 0, m, pts, 0.08); p.add(2, d, [[x, t], ...pts.slice(1, 4), [x + r * 0.05, b - h * 0.06]]); p.add(3, l, [[x - r * 0.06, t + h * 0.05], [x - r * 0.6, b - h * 0.03], [x - r * 0.32, b - h * 0.05]], FEATHER); }
}
/** Farnbüschel. */
export function farn(p, x, y, r, tone = T.LEAF_M, dark = T.LEAF_D) {
  p.group(); for (const [a, b] of [[-1, 0.55], [-0.62, 0.92], [-0.1, 1.1], [0.45, 1], [0.95, 0.6]]) { const tip = [x + a * r, y - b * r * 0.8], mid = [x + a * r * 0.45, y - b * r * 0.75]; line(p, 0, dark, chaikin([[x, y], mid, tip], 1, false), r * 0.07, r * 0.03);
    for (let i = 1; i < 6; i++) { const t = i / 6, q = [lerp(lerp(x, mid[0], t), lerp(mid[0], tip[0], t), t), lerp(lerp(y, mid[1], t), lerp(mid[1], tip[1], t), t)], l = r * 0.24 * (1.1 - t); for (const s of [-1, 1]) p.add(a > 0.2 ? 1 : 2, a > 0.2 ? dark : tone, [[q[0], q[1] - r * 0.03], [q[0] + s * l * 0.7, q[1] - l * 0.35 - r * 0.02], [q[0] + s * l, q[1] + l * 0.12], [q[0], q[1] + r * 0.05]]); } }
}
/** Rohrkolben und Schilf. */
export function schilf(p, x, y, rx, n, h) {
  p.group(); for (let i = 0; i < n; i++) { const a = x + (p.rng() + p.rng() - 1) * rx, b = y + (p.rng() - 0.5) * rx * 0.2, hh = h * (0.65 + p.rng() * 0.45), l = (p.rng() - 0.3) * hh * 0.2; line(p, i, i % 3 ? T.LEAF_M : T.HILL_D, [[a, b], [a + l * 0.3, b - hh * 0.6], [a + l, b - hh]], h * 0.05, h * 0.012); if (i % 3 === 0) p.add(i + 1, T.BARK, oval(a + l * 0.92, b - hh * 0.93, h * 0.035, h * 0.11, 8)); else line(p, i, T.LEAF_L, [[a, b], [a - l, b - hh * 0.5], [a - l * 2.2 - h * 0.08, b - hh * 0.62]], h * 0.04, h * 0.01); }
}
/** Gelbe Schwertlilie: Schwertblätter, Stängel, hängende Blütenblätter. */
export function iris(p, x, y, h) {
  p.group(); for (const [a, b] of [[-0.24, 0.72], [-0.1, 0.9], [0.13, 0.8], [0.26, 0.6]]) p.add(a > 0 ? 0 : 1, a > 0 ? T.LEAF_D : T.LEAF_M, [[x + a * h * 0.18 - h * 0.025, y], [x + a * h * 0.6 - h * 0.03, y - b * h * 0.55], [x + a * h, y - b * h], [x + a * h * 0.6 + h * 0.03, y - b * h * 0.5], [x + a * h * 0.18 + h * 0.025, y]]);
  line(p, 2, T.LEAF_D, [[x, y], [x + h * 0.02, y - h * 0.95]], h * 0.03); const c = [x + h * 0.02, y - h * 0.97], u = h * 0.12;
  p.add(3, T.GOLD_D, chaikin([[c[0], c[1]], [c[0] + u * 0.9, c[1] - u * 0.1], [c[0] + u * 1.05, c[1] + u * 0.8], [c[0] + u * 0.4, c[1] + u * 0.6]], 1)); p.add(4, T.GOLD, chaikin([[c[0], c[1]], [c[0] - u * 0.9, c[1] - u * 0.1], [c[0] - u * 1.05, c[1] + u * 0.8], [c[0] - u * 0.35, c[1] + u * 0.6]], 1)); p.add(4, T.GOLD, chaikin([[c[0] - u * 0.22, c[1] + u * 0.1], [c[0] - u * 0.3, c[1] - u * 0.8], [c[0], c[1] - u * 1.1], [c[0] + u * 0.3, c[1] - u * 0.8], [c[0] + u * 0.22, c[1] + u * 0.1]], 1));
}

const lay = (a, b, c, d, u, v) => { const e = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], f = [lerp(d[0], c[0], u), lerp(d[1], c[1], u)]; return [lerp(e[0], f[0], v), lerp(e[1], f[1], v)]; };
/**
 * Bohlenhaus der Nordmenschen: Langseite im Licht, Giebel rechts im Schatten, gekreuzte Giebelbretter.
 * w Gesamtbreite. o: roof "gras" | "schindel" | "stroh" | "reet", door (Lage 0..1 oder null), lit, wallTone, h, rh, moss, smoke
 */
export function halle(p, x, y, w, o = {}) {
  if (!p.spinning) return halleArt(p, x, y, w, o);
  const same = p.south(() => halleArt(p, x, y, w, o));
  const roof = { gras: [T.MOSS, T.HILL_D], schindel: [T.BARK_L, T.BARK], stroh: [T.THATCH_D, T.BARK], reet: [T.HILL_D, T.LEAF_D], blei: [T.TOWER_M, T.TOWER_D], ziegel: [T.ROOF_RD, T.BARK_D] }[o.roof ?? "schindel"];
  gableHouse(p, x, y, w * 0.86, o.h ?? w * 0.2, { l: o.wallTone ?? T.BARK_L, d: o.wallDark ?? T.BARK }, { l: roof[0], d: roof[1] }, { rh: o.rh ?? w * 0.27, dep: w * 0.5, win: (o.win ?? [0]).length, door: o.door === null ? 0 : 1, lit: o.lit, over: w * 0.035 });
  return same;
}
function halleArt(p, x, y, w, o = {}) {
  const h = o.h ?? w * 0.2, rh = o.rh ?? w * 0.27, d = o.d ?? w * 0.3, L = x - w / 2, C = x + w / 2 - d, R = x + w / 2, up = d * 0.16, ink = Math.min(0.16, w * 0.014), wt = o.wallTone ?? T.BARK_L, wd = o.wallDark ?? T.BARK;
  shade(p, x + w * 0.05, y, w * 0.52, w * 0.06); p.group();
  shape(p, 0, wt, [[L, y], [L, y - h], [C, y - h], [C, y]], ink); const apex = [C + d / 2, y - h - rh - up / 2];
  shape(p, 0, wd, [[C, y], [C, y - h], apex, [R, y - h - up], [R, y - up]], ink);
  for (let i = 1; i < 4; i++) line(p, 2, T.HATCH, [[L, y - (h * i) / 4], [C, y - (h * i) / 4]], ink * 0.8); // liegende Bohlen
  if (!o.fern) for (let i = 1; i < 6; i++) { const u = i / 6, top = u < 0.5 ? lerp(y - h, apex[1], u * 2) : lerp(apex[1], y - h - up, u * 2 - 1); line(p, 2, T.INK, [[C + d * u, y - up * u], [C + d * u, top]], ink * 0.7); }
  for (const u of [0, 0.5, 1]) shape(p, 3, T.BARK, rect(lerp(L, C, u) - w * 0.012, y - h, lerp(L, C, u) + w * 0.012, y), ink * 0.6); // Pfosten
  if (o.door !== null) { const a = lerp(L, C, o.door ?? 0.3), dw = Math.min(w * 0.1, h * 0.5); shape(p, 4, T.BARK_D, rect(a - dw / 2, y - h * 0.82, a + dw / 2, y), ink); line(p, 6, T.BARK, [[a, y - h * 0.8], [a, y]], ink * 0.7); shape(p, 5, T.STONE, [[a - dw * 0.8, y + h * 0.06], [a - dw * 0.6, y - h * 0.03], [a + dw * 0.6, y - h * 0.03], [a + dw * 0.8, y + h * 0.06]], ink * 0.6); }
  for (const u of o.win ?? [0.72]) { const a = lerp(L, C, u); shape(p, 4, o.lit ? T.WINDOW : T.BARK_D, rect(a - w * 0.022, y - h * 0.72, a + w * 0.022, y - h * 0.4), ink * 0.8); }
  p.group(); const ov = w * 0.035, a = [L - ov, y - h + ov * 0.7], b = [C + ov * 0.2, y - h + ov * 0.9], c = [apex[0], apex[1] - ov * 0.3], e = [L + d / 2 - ov * 0.8, apex[1] - ov * 0.1 + (p.rng() - 0.5) * w * 0.012];
  const roof = { gras: [T.MOSS, T.HILL_D, T.GRASS_L], schindel: [T.BARK_L, T.BARK, T.THATCH_D], stroh: [T.THATCH_D, T.BARK, T.THATCH], reet: [T.HILL_D, T.BARK, T.THATCH_D], blei: [T.TOWER_M, T.TOWER_D, T.ASH], ziegel: [T.ROOF_RD, T.BARK_D, T.ROOF_R] }[o.roof ?? "schindel"];
  shape(p, 0, roof[0], [a, b, c, e], ink);
  const rows = o.fern ? 4 : 6; for (let r = 1; r < rows; r++) { const v = r / rows, q = (u) => lay(a, b, c, e, u, v);
    if (o.roof === "gras") { for (let i = 0; i < 9; i++) { const [gx, gy] = q((i + p.rng()) / 9.5); line(p, 3, i % 2 ? roof[1] : roof[2], [[gx, gy], [gx + w * 0.006, gy - w * 0.028]], w * 0.008, w * 0.002); } }
    else { line(p, 2, T.HATCH, [q(0.01), q(0.99)], ink * 0.9); if (!o.fern && o.roof !== "stroh" && o.roof !== "reet") for (let i = 0; i < 12; i++) { const u = (i + (r % 2) * 0.5 + 0.2) / 12.6, g = q(u), k = lay(a, b, c, e, u, v - 1 / rows); line(p, 2, T.HATCH, [g, k], ink * 0.7); if (p.rng() < 0.16) { const m = lay(a, b, c, e, u + 0.075, v), n = lay(a, b, c, e, u + 0.075, v - 1 / rows); p.add(1, p.rng() < 0.5 ? roof[1] : roof[2], [g, m, n, k]); } } } }
  if (o.moss) for (let i = 0; i < 4; i++) { const g = lay(a, b, c, e, 0.1 + p.rng() * 0.8, 0.12 + p.rng() * 0.3); p.add(3, T.MOSS, blob(g[0], g[1], w * 0.05, w * 0.016, 8, p.rng, 0.3)); }
  line(p, 4, T.INK, [e, c], ink * 2.6); line(p, 5, roof[2], [e, c], ink * 1.4);
  // Ortgang mit gekreuzten Brettern
  const k = w * 0.055; for (const [f, g] of [[b, [c[0] + k * 0.6, c[1] - k]], [[R + ov * 0.5, y - h - up + ov * 0.9], [c[0] - k * 0.6, c[1] - k]]]) { line(p, 6, T.INK, [f, g], w * 0.03); line(p, 7, o.trim ?? T.BARK_L, [f, g], w * 0.017); }
  if (o.smoke !== undefined) { p.group(); p.add(0, T.BARK_D, oval(lerp(e[0], c[0], 0.4), lerp(e[1], c[1], 0.4), w * 0.03, w * 0.012, 8)); }
  return { ridge: [lerp(e[0], c[0], 0.4), lerp(e[1], c[1], 0.4)], left: L, corner: C, right: R };
}
/** Flechtzaun oder Lattenzaun entlang von Punkten. */
export function zaun(p, pts, h, step, tone = T.BARK_L) {
  p.group(); let carry = 0; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const f of [0.4, 0.78]) line(p, 1, tone, [[a[0], a[1] - h * f], [b[0], b[1] - h * (f + 0.03)]], h * 0.12); for (let t = carry; t < len; t += step) { const x = lerp(a[0], b[0], t / len), y = lerp(a[1], b[1], t / len), hh = h * (0.92 + p.rng() * 0.2); shape(p, 2, tone, [[x - h * 0.06, y], [x - h * 0.05, y - hh], [x + h * 0.06, y - hh * 0.96], [x + h * 0.07, y]], h * 0.03); carry = t + step - len; } }
}
/** Felswand oder Block mit klaren Flächen. pts: Umriss (oben herum), split: x der Lichtkante. */
export function fels(p, pts, split, o = {}) {
  if (p.stone && !o.eigen) return hang(p, pts, split, p.stone);
  const m = o.tone ?? p.stone?.l ?? T.ROCK_M, d = o.dark ?? p.stone?.d ?? T.ROCK_D, l = o.lit ?? p.stone?.hi ?? T.ROCK_L, ink = o.ink ?? 0.16, ys = pts.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), H = y1 - y0, f = o.foot === false ? null : fx({ foot: { y: y1, len: H * 0.16 } });
  p.group(); p.add(0, T.INK, pts.map(([x, y]) => [x + (x > split ? ink : -ink) * 0.7, y - ink * 0.8]), f); p.add(1, m, pts, f);
  const s = [split + H * 0.1, y0 - 1, split - H * 0.12, y1 + 1], right = clip(pts, ...s); if (right.length > 2) p.add(2, d, right, f);
  const xs = pts.map((q) => q[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), n = o.n ?? Math.max(4, Math.round((x1 - x0) / (H * 0.16)));
  const top = (x) => { let best = y1; pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]; if (ax > x !== bx > x) best = Math.min(best, ay + ((x - ax) / (bx - ax)) * (by - ay)); }); return best; };
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + 0.25 + p.rng() * 0.5) / n), t = top(x), h = y1 - t; if (h < H * 0.18) continue; const len = h * (0.3 + p.rng() * 0.45), b = (p.rng() - 0.5) * H * 0.07, w = H * 0.012 + 0.03, from = t + h * p.rng() * 0.25;
    if (x < split && i % 2) p.add(3, l, [[x - H * 0.07, from + H * 0.02], [x, from], [x - H * 0.005, from + len * 0.6], [x - H * 0.05, from + len * 0.85]], f);
    p.add(4, x < split ? d : T.INK, [[x, from], [x + w * 1.6, from + len * 0.35], [x + b, from + len], [x - w, from + len * 0.45]], f); if (i % 3 === 0 && x < x1 - H * 0.3) p.add(4, T.HATCH, [[x, from + len * 0.4], [x + H * 0.12, from + len * 0.5], [x + H * 0.13, from + len * 0.53], [x, from + len * 0.46]], f); }
}
/**
 * Fels im Gebirge: Der Berg ist als Gelände schon da. Hier tritt nur blanker Stein aus dem Hang, in dessen Farben, ohne Umriss,
 * oben und an den Seiten weich, unten im Schutt. m: { l, d, hi }.
 */
export function hang(p, pts, split, m) {
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0, cx = (x0 + x1) / 2;
  const enger = (k, h) => pts.map(([x, y]) => [cx + (x - cx) * k, y1 - (y1 - y) * h]), foot = { y: y1, len: H * 0.3 };
  p.group(); p.add(0, m.d, enger(1.02, 1), fx({ soft: true, a: 0.26 })); p.add(1, m.l, enger(0.86, 0.9), fx({ a: 0.5, feather: H * 0.2, foot }));
  const right = clip(enger(0.84, 0.88), split + H * 0.1, y0 - 1, split - H * 0.12, y1 + 1); if (right.length > 2) p.add(2, m.d, right, fx({ a: 0.42, feather: H * 0.16, foot }));
  const n = Math.max(5, Math.round((W / H) * 7)), F = fx({ a: 0.75, foot }), G = fx({ a: 0.55, foot });
  for (let i = 0; i < n; i++) { // Klüfte laufen den Hang hinab, zur Seite hin kürzer
    const u = (i + 0.2 + p.rng() * 0.6) / n, x = lerp(x0 + W * 0.1, x1 - W * 0.1, u), k = Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** 0.6, t = y1 - H * (0.35 + 0.5 * k) * (0.75 + p.rng() * 0.25), len = H * (0.2 + p.rng() * 0.32), b = (p.rng() - 0.5) * H * 0.08, w = H * 0.011 + 0.03;
    p.add(3, x < split ? m.d : T.HATCH, [[x, t], [x + w * 1.7, t + len * 0.35], [x + b, t + len], [x - w, t + len * 0.45]], G);
    if (x < split && i % 2) p.add(4, m.hi, [[x - H * 0.07, t + H * 0.03], [x - H * 0.01, t], [x - H * 0.015, t + len * 0.55], [x - H * 0.05, t + len * 0.8]], F);
  }
}
/** Dunkle Öffnung im Fels mit unregelmäßigem Rand. */
export function schlund(p, x, y, w, h, lit = false) { p.group(); const r = [[-0.5, 0], [-0.46, -0.45], [-0.3, -0.86], [0.02, -1], [0.3, -0.8], [0.44, -0.4], [0.52, 0]].map(([a, b]) => [x + a * w + (p.rng() - 0.5) * w * 0.07, y + b * h]); shape(p, 0, T.TOWER_D, r, 0.16); p.add(2, T.INK, chaikin(r.map(([a, b]) => [lerp(x + w * 0.06, a, 0.75), lerp(y, b, 0.82)]), 1)); if (lit) { p.add(3, T.LAVA, chaikin([[x - w * 0.16, y], [x - w * 0.1, y - h * 0.3], [x + w * 0.1, y - h * 0.36], [x + w * 0.2, y]], 1), fx({ soft: true, a: 0.6 })); } line(p, 4, T.ROCK_L, r.slice(1, 4), 0.14, 0.05); }
export { blades, ground, place, stone, stones };
