/**
 * Eigener Zeichenkasten für die Motive der übrigen Gebirge: Fels, Wetterbäume, Menschen, Tiere, Feuer.
 * Maß: Ein Mensch ist bei k = 1 zehn Einheiten hoch. s = 1 blickt nach rechts, -1 nach links. Licht von links oben.
 * Gesichter gibt es nicht, Haltung und Umriss tragen.
 */
import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { TAU, cliff, line, oval, passOn, shape } from "../../hires_kit.js";

export const SOFT = fx({ soft: true, a: 0.75 }), FAINT = fx({ soft: true, a: 0.45 }), GLEAM = fx({ soft: true, a: 0.9 }), THIN = fx({ a: 0.55 }), VEIL = fx({ a: 0.3 });
export const GREY = { l: T.STONE, d: T.ROCK_D, hi: T.STONE_L }, WARM = { l: T.ROCK_M, d: T.ROCK_D, hi: T.ROCK_L };
export const SANDY = { l: T.SAND, d: T.SAND_D, hi: T.WHITE }, BLACK = { l: T.MORD_M, d: T.MORD_D, hi: T.ASH }, ICE = { l: T.SNOW, d: T.SNOW_S, hi: T.FOAM };
export const RED = { l: T.BARK_L, d: T.ROOF_RD, hi: T.SAND_D };

/** Versetzt, spiegelt und dreht Punkte. */
export const place = (x, y, k = 1, s = 1, r = 0) => (pts) => pts.map(([a, b]) => [x + (a * Math.cos(r) - b * Math.sin(r)) * k * s, y + (a * Math.sin(r) + b * Math.cos(r)) * k]);
/** Glied mit wechselnder Breite: [[x, y, Breite]]. */
export function limb(raw) {
  const l = [], r = [], pts = raw.length < 3 ? raw : raw.flatMap((q, i) => { // Gelenke runden, sonst wirken Glieder und Äste geknickt
    if (!i || i === raw.length - 1) return [q];
    const mid = (o) => q.map((v, n) => lerp(v, o[n], 0.24)); return [mid(raw[i - 1]), q.map((v, n) => v * 0.7 + (raw[i - 1][n] + raw[i + 1][n]) * 0.15), mid(raw[i + 1])];
  });
  pts.forEach(([x, y, w], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = ((b[1] - a[1]) / d) * w * 0.5, ny = ((b[0] - a[0]) / d) * w * 0.5;
    l.push([x - nx, y + ny]); r.push([x + nx, y - ny]);
  });
  return l.concat(r.reverse());
}
export const smooth = (pts, n = 2) => chaikin(pts, n);
export const curve = (pts, n = 2) => chaikin(pts, n, false);

// ------------------------------------------------------------------------------------------ Boden und Fels
export function shade(p, x, y, rx, ry) { p.group(); p.add(0, T.SHADOW, oval(x + rx * 0.14, y + ry * 0.2, rx, ry), SOFT); }
export function ground(p, x, y, rx, ry, tone = T.EARTH, faint = false) { p.group(); p.add(0, tone, smooth(blob(x, y, rx, ry, 14, p.rng, 0.2), 1), faint ? FAINT : SOFT); }
export function gleam(p, x, y, rx, ry) { p.group(); p.add(0, T.GLOW, oval(x, y, rx, ry), GLEAM); }
/** Farbe des Hangs unter dem Motiv, außerhalb der Gebirge die eigene Palette. */
export const hang = (p, m = GREY) => p.stone ?? m;
/** Ein Motiv am Fels bleibt beim Drehen ganz: Es steht als ein Bauteil im Hang und zeigt immer seine Vorderseite. */
export const ganz = (art) => (p) => p.card(0, 1, () => art(p), { fix: true }); // fix: hires_rock.js macht sonst aus bemaltem Fels einen Körper ohne Bild
/** Derselbe Stift, versetzt und skaliert um den Nullpunkt: Teile eines Motivs rücken an ihren Hang. */
export const versetzt = (p, dx, dy, k = 1) => Object.assign(passOn({ rng: () => p.rng(), stone: p.stone, range: p.range, shore: p.shore, group() { p.group(); return this; }, add: (l, tone, ring, f) => p.add(l, tone, ring?.map(([x, y]) => [x * k + dx, y * k + dy]), f) }), { card: (x, y, f, o) => p.card(x * k + dx, y * k + dy, f, o), panel: (x, y, f, o) => p.panel(x * k + dx, y * k + dy, f, o), flat: (f, key) => p.flat(f, key) });
/** Schuttfuß in Hangfarbe: weicher Boden und lose Steine, damit ein Motiv im Hang sitzt. */
export function schutt(p, x, y, rx, n = 7, m = GREY, r = 0.9) {
  const s = hang(p, m);
  p.group(); p.add(0, s.d, smooth(blob(x + rx * 0.06, y, rx, rx * 0.16, 14, p.rng, 0.24), 1), FAINT);
  steine(p, x, y, rx * 0.95, n, r, s);
}
/** Felswand aus grobem Umriss, dazu Bänder im Gestein: strata = Neigung der Schichten oder null. */
export function wand(p, outline, split, m = GREY, strata = null) {
  cliff(p, outline, split, hang(p, m));
  if (strata === null) return;
  const xs = outline.map((q) => q[0]), ys = outline.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const edge = (y) => { const c = []; outline.forEach(([ax, ay], i) => { const [bx, by] = outline[(i + 1) % outline.length]; if (ay > y !== by > y) c.push(ax + ((y - ay) / (by - ay)) * (bx - ax)); }); c.sort((a, b) => a - b); let w = [0, 0]; for (let i = 0; i + 1 < c.length; i += 2) if (c[i + 1] - c[i] > w[1] - w[0]) w = [c[i], c[i + 1]]; return w; }; // breitestes Stück, Lücken bleiben frei
  for (let y = y0 + (y1 - y0) * 0.16; y < y1 - 2; y += 1.7 + p.rng() * 1.8) {
    const [a, b] = edge(y), from = lerp(a, b, 0.04 + p.rng() * 0.3), to = lerp(a, b, 0.6 + p.rng() * 0.34);
    if (!(to - from > 2)) continue;
    line(p, 5, T.HATCH, curve([0, 0.3, 0.65, 1].map((t) => [lerp(from, to, t), y + (t - 0.5) * strata * (x1 - x0) * 0.1 + (p.rng() - 0.5) * 0.5]), 1), 0.26, 0.08);
  }
}
/** Kantiger Stein, r = halbe Breite. */
export function stein(p, x, y, r, h = 0.8, m = GREY) {
  m = hang(p, m);
  const j = () => (p.rng() - 0.5) * 0.18 * r, q = (a, b) => [x + a * r + j(), y + b * r * h + j() * 0.6];
  const [a, b, c, d, e, f] = [q(-1, 0.06), q(-0.8, -0.6), q(-0.18, -1), q(0.52, -0.8), q(0.96, -0.12), q(0.6, 0.18)], g = q(-0.55, 0.2), n = q(0.1, -0.34);
  p.group();
  shape(p, 0, m.l, [a, b, c, d, e, f, g], Math.min(0.2, r * 0.14));
  p.add(2, m.hi, [b, c, n, [lerp(a[0], n[0], 0.4), lerp(a[1], n[1], 0.4)]]);
  p.add(2, m.d, [d, e, f, [n[0], f[1]], n]);
}
export function steine(p, x, y, rx, n, r = 0.8, m = GREY) {
  const s = Array.from({ length: n }, () => [x + (p.rng() + p.rng() - 1) * rx, y + (p.rng() - 0.5) * rx * 0.32, r * (0.5 + p.rng() * 0.8)]).sort((a, b) => a[1] - b[1]);
  for (const [a, b, c] of s) stein(p, a, b, c, 0.7 + p.rng() * 0.25, m);
}
/** Halme in Büscheln. */
export function halme(p, x, y, rx, ry, n, h = 1.1, tone = T.LEAF_D) {
  p.group();
  for (let i = 0; i < n; i++) {
    const a = p.rng() * TAU, d = Math.sqrt(p.rng()), gx = x + Math.cos(a) * rx * d, gy = y + Math.sin(a) * ry * d;
    for (const k of [-0.5, 0.05, 0.6]) { const hh = h * (0.6 + p.rng() * 0.5); line(p, 0, tone, [[gx + k * h * 0.2, gy], [gx + k * h * 0.35, gy - hh * 0.6], [gx + k * h * 0.8, gy - hh]], h * 0.13, h * 0.03); }
  }
}

// ------------------------------------------------------------------------------------------ Bäume
/** Knorriger Stamm mit Ästen: pts = [[x, y, Breite]], äste = Liste gleicher Form. */
export function stamm(p, pts, aeste = [], tone = T.BARK, dark = T.BARK_D) {
  p.group();
  for (const a of aeste) shape(p, 0, tone, limb(a), 0.16);
  shape(p, 0, tone, limb(pts), 0.2);
  p.add(2, dark, limb(pts.map(([x, y, w]) => [x + w * 0.24, y, w * 0.46])));
  for (let i = 0; i < pts.length - 1; i++) line(p, 3, T.HATCH, [[pts[i][0] - pts[i][2] * 0.2, pts[i][1]], [pts[i + 1][0] - pts[i + 1][2] * 0.1, pts[i + 1][1]]], 0.18, 0.06);
}
/** Flache, windgeschorene Nadelpolster. */
export function polster(p, list, tones = [T.PINE_D, T.PINE_M, T.PINE_L]) {
  p.group();
  for (const [x, y, rx, ry] of list) {
    const ring = [];
    for (let i = 0; i <= 14; i++) { const a = Math.PI + (i / 14) * Math.PI, k = i % 2 ? 1.08 : 0.88; ring.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
    for (let i = 7; i >= 0; i--) ring.push([x - rx + (i / 7) * 2 * rx, y + ry * (i % 2 ? 0.34 : 0.08)]);
    p.add(0, T.INK, ring.map(([a, b]) => [x + (a - x) * 1.04, y + (b - y) * 1.1]));
    p.add(1, tones[0], ring);
    p.add(2, tones[1], ring.map(([a, b]) => [x + (a - x) * 0.86 - rx * 0.07, y + (b - y) * 0.74 - ry * 0.16]));
    for (let i = 0; i < 5; i++) { const cx = x - rx * 0.62 + i * rx * 0.24, cy = y - ry * (0.42 + p.rng() * 0.3); line(p, 3, tones[2], [[cx - rx * 0.12, cy + ry * 0.12], [cx, cy], [cx + rx * 0.13, cy + ry * 0.1]], 0.26, 0.1); }
  }
}

// ------------------------------------------------------------------------------------------ Menschen
const POSE = {
  stand: { hip: [0, -4.9], neck: [0.1, -8.1], head: [0.3, -9.2], fv: [0.6, 0], fh: [-0.6, 0], hv: [0.8, -4.5], hh: [-0.7, -4.6] },
  walk: { hip: [0, -4.8], neck: [0.5, -8], head: [0.85, -9.05], fv: [1.6, 0], fh: [-1.6, -0.1], hv: [1.4, -5], hh: [-0.9, -5] },
  climb: { hip: [-0.4, -4.3], neck: [1, -7.1], head: [1.6, -8], fv: [1.7, -1.1], fh: [-1.5, 0], hv: [2.7, -7.4], hh: [2.1, -5.4] },
  sit: { hip: [-0.4, -1.3], neck: [0.1, -4.4], head: [0.5, -5.4], fv: [2.5, 0], fh: [2, 0], hv: [1.8, -2.6], hh: [1.5, -2.9] },
  bow: { hip: [-0.5, -4.6], neck: [1.9, -6.8], head: [2.75, -7.3], fv: [0.6, 0], fh: [-0.7, 0], hv: [2.7, -3.6], hh: [2.3, -3.9] },
  lift: { hip: [0, -4.8], neck: [-0.1, -8], head: [0.15, -9.1], fv: [0.9, 0], fh: [-0.9, 0], hv: [1.3, -10.6], hh: [0.4, -10.8] },
  lie: { hip: [0, -0.8], neck: [3.2, -0.8], head: [4.4, -0.7], fv: [-4.6, -0.2], fh: [-4.2, -0.6], hv: [1.9, 0], hh: [3.7, -0.1] },
};
const knee = (a, b, l, sign) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)) * sign; return [(a[0] + b[0]) / 2 - (dy / d) * h, (a[1] + b[1]) / 2 + (dx / d) * h]; };
/** o: pose, coat, legs, cloak, hood, helm, hair, beard, stout, robe, skin. Gibt Kopf und nahe Hand zurück. */
export const mensch = (p, x, y, k, s, o) => p.card(x, y, () => menschArt(p, x, y, k, s, o));
function menschArt(p, x, y, k, s, o = {}) {
  const q = typeof o.pose === "object" ? { ...POSE.stand, ...o.pose } : POSE[o.pose ?? "stand"], at = place(x, y, k, s), w = o.stout ?? 1, ink = 0.16 * k, coat = o.coat ?? T.BARK_L, dark = o.dark ?? T.BARK_D, skin = o.skin ?? T.SAND_D;
  const sh = [q.neck[0], q.neck[1] + 0.5], bend = q === POSE.lie ? 0.4 : -1;
  const leg = (f, t) => { const kn = knee(q.hip, f, Math.max(2.5, Math.hypot(f[0] - q.hip[0], f[1] - q.hip[1]) * 0.51), bend); shape(p, 0, t, at(limb([[...q.hip, 1.5 * w], [...kn, 1.1 * w], [f[0], f[1] - 0.3, 0.75]])), ink); shape(p, 0, T.BARK_D, at([[f[0] - 0.45, f[1] - 0.8], [f[0] + 0.4, f[1] - 0.8], [f[0] + 1.15, f[1]], [f[0] - 0.5, f[1]]]), ink * 0.7); };
  const arm = (h, t) => { const e = knee(sh, h, Math.max(1.9, Math.hypot(h[0] - sh[0], h[1] - sh[1]) * 0.51), 1); shape(p, 0, t, at(limb([[...sh, 1.2 * w], [...e, 0.95], [...h, 0.7]])), ink); p.add(1, skin, at(oval(h[0], h[1], 0.38, 0.38, 8))); };
  p.group(); arm(q.hh, dark); leg(q.fh, o.legs ?? T.BARK);
  if (!o.robe) leg(q.fv, o.legs ?? T.BARK);
  p.group();
  if (o.cloak !== undefined) { const b = q.hip[0] - 1.9 * w; shape(p, 0, o.cloak, at(smooth([[sh[0] + 0.5, sh[1] - 0.7], [sh[0] - 1.1 * w, sh[1] + 0.1], [b - 0.2, q.hip[1] + 0.4], [b - 0.5, Math.min(-0.6, q.hip[1] + 3.6)], [q.hip[0] + 0.3, Math.min(-0.5, q.hip[1] + 3.9)], [q.hip[0] + 0.9, q.hip[1]]], 1)), ink); }
  p.group();
  const hem = o.robe ? -0.2 : Math.min(-0.5, q.hip[1] + 1.7), body = q === POSE.lie
    ? [[sh[0] + 0.3, sh[1] - 1.2], [sh[0] + 0.4, sh[1] + 0.5], [-1.4, 0], [-1.6, -1.3]]
    : [[sh[0] - 0.95 * w, sh[1] - 0.1], [sh[0], sh[1] - 0.6], [sh[0] + 1 * w, sh[1]], [q.hip[0] + 1.05 * w, q.hip[1]], [q.hip[0] + (o.robe ? 1.8 : 1.35) * w, hem], [q.hip[0] - (o.robe ? 1.7 : 1.3) * w, hem], [q.hip[0] - 1 * w, q.hip[1]]];
  shape(p, 0, coat, at(body), ink);
  if (q !== POSE.lie) { p.add(2, dark, at(s > 0 ? [[sh[0] + 0.35, sh[1] - 0.3], body[2], body[3], body[4], [q.hip[0] + 0.5, hem], [q.hip[0] + 0.3, q.hip[1]]] : [[sh[0] - 0.35, sh[1] - 0.2], body[0], body[6], body[5], [q.hip[0] - 0.5, hem], [q.hip[0] - 0.3, q.hip[1]]]), THIN); line(p, 3, T.BARK_D, at([[q.hip[0] - 1.05 * w, q.hip[1] - 0.1], [q.hip[0] + 1.1 * w, q.hip[1] - 0.05]]), 0.34 * k); }
  p.group();
  const [hx, hy] = q.head;
  shape(p, 0, skin, at(oval(hx, hy, 0.82, 0.98, 12)), ink);
  if (o.beard !== undefined) p.add(2, o.beard, at([[hx - 0.3, hy + 0.2], [hx + 0.9, hy + 0.1], [hx + 1, hy + 1.2], [hx + 0.35, hy + 2.7], [hx - 0.4, hy + 1.3]]));
  if (o.hood !== undefined) shape(p, 2, o.hood, at([[hx + 0.55, hy - 1.05], [hx - 0.35, hy - 1.3], [hx - 1.2, hy - 0.5], [hx - 1.3, hy + 1.2], [hx + 0.2, hy + 1.25], [hx + 0.15, hy - 0.1]]), ink);
  else if (o.helm !== undefined) shape(p, 2, o.helm, at([[hx - 0.98, hy + 0.35], [hx - 0.95, hy - 0.5], [hx, hy - 1.6], [hx + 0.95, hy - 0.5], [hx + 0.95, hy - 0.1], [hx - 0.2, hy - 0.1], [hx - 0.3, hy + 0.5]]), ink);
  else p.add(2, o.hair ?? T.BARK_D, at([[hx + 0.75, hy - 0.6], [hx + 0.1, hy - 1.15], [hx - 0.75, hy - 0.85], [hx - 1.05, hy], [hx - 0.95, hy + 0.9], [hx - 0.35, hy + 0.6], [hx - 0.1, hy - 0.35]]));
  p.group(); arm(q.hv, coat);
  return { head: at([q.head])[0], hand: at([q.hv])[0], far: at([q.hh])[0] };
}

// ------------------------------------------------------------------------------------------ Tiere
/** Vierbeiner, Rumpf etwa 8 lang und bei k = 1 sechs hoch. o: fell, dark, neck (Kopf dx, dy ab Schulter), horn(p, at, kx, ky), shaggy, bulk, legs, tail */
export const tier = (p, x, y, k, s, o) => p.card(x, y, () => tierArt(p, x, y, k, s, o));
function tierArt(p, x, y, k, s, o = {}) {
  const at = place(x, y, k, s), f = o.fell ?? T.BARK_L, d = o.dark ?? T.BARK_D, b = o.bulk ?? 1, L = o.legs ?? 3.2, ink = 0.16 * k, [nx, ny] = o.neck ?? [2.2, -2.2], step = o.step ?? 0.5;
  const top = -L - 2.6 * b, leg = (lx, t, dx) => shape(p, 0, t, at(limb([[lx, -L - 0.5, 1.5 * b], [lx + dx * 0.3 - 0.15, -L * 0.52, 0.72 * b], [lx + dx, -0.35, 0.5 * b], [lx + dx + 0.15, 0, 0.72 * b]])), ink);
  p.group(); leg(-2.7, d, -step * 0.6); leg(2.7, d, step);
  p.group();
  shape(p, 0, f, at(smooth([[-3.9, top + 0.9], [-3.1, top], [-0.5, top + 0.35], [2.4, top - 0.25], [3.7, top + 0.8], [3.8, -L - 0.4], [2.2, -L + 0.25], [-0.6, -L - 0.05 * b], [-2.8, -L + 0.1], [-4.1, -L - 0.7]], 2)), ink);
  p.add(2, d, at(smooth([[-3.8, -L - 1], [-0.6, -L - 0.7], [3.6, -L - 0.9], [2.4, -L + 0.2], [-0.6, -L - 0.02], [-2.8, -L + 0.05]], 1)), THIN);
  if (o.shaggy) for (let i = 0; i < 15; i++) { const gx = -3.6 + i * 0.5; shape(p, 2, i % 3 ? f : d, at([[gx - 0.45, -L - 0.5], [gx + 0.45, -L - 0.5], [gx + 0.1, -L + 1 + p.rng() * 0.9]]), 0); }
  line(p, 1, d, at(o.tail ?? [[-3.9, top + 1], [-4.6, top + 1.7], [-4.5, top + 3.2]]), 0.55 * k, 0.25 * k);
  const kx = 3 + nx, ky = top + 0.9 + ny;
  p.group(); leg(-3.1, f, step); leg(3.1, f, -step * 0.4);
  p.group(); shape(p, 0, f, at(limb([[2.6, top + 1.5, 2.7 * b], [3 + nx * 0.55, top + 0.9 + ny * 0.6, 1.7 * b], [kx, ky, 1.25 * b]])), ink);
  if (o.horn) o.horn(at, kx, ky, k);
  shape(p, 1, f, at([[kx - 0.75, ky - 0.75], [kx + 0.45, ky - 0.75], [kx + 1.95 * b, ky + 0.55], [kx + 1.8 * b, ky + 1.15], [kx + 0.6, ky + 1.05], [kx - 0.65, ky + 0.7]]), ink);
  p.add(3, T.INK, at(oval(kx + 0.45, ky - 0.1, 0.15, 0.15, 6)));
  shape(p, 3, d, at([[kx - 0.6, ky - 0.6], [kx - 1.5, ky - 0.95], [kx - 0.95, ky - 0.15]]), ink * 0.6);
}
/** Fliegender Vogel, Spannweite 2r. */
export const vogel = (p, x, y, ...o) => p.card(x, y, () => vogelArt(p, x, y, ...o), { d: 1, z: 1 - y }); // fliegt über der Mitte, statt beim Drehen zur Seite zu wandern
function vogelArt(p, x, y, r, s = 1, tone = T.BARK, dark = T.BARK_D) {
  const at = place(x, y, r, s);
  p.group();
  shape(p, 0, dark, at([[0.02, -0.02], [-0.3, -0.42], [-0.72, -0.62], [-1.05, -0.56], [-0.9, -0.4], [-0.62, -0.24], [-0.34, 0.02]]), r * 0.02);
  shape(p, 0, tone, at([[-0.52, 0.12], [-0.26, 0.02], [0.12, -0.07], [0.34, -0.06], [0.44, 0.01], [0.2, 0.1], [-0.2, 0.14], [-0.56, 0.24]]), r * 0.02);
  shape(p, 0, tone, at([[0.18, 0], [0.3, -0.4], [0.62, -0.74], [1, -0.8], [0.92, -0.62], [0.64, -0.36], [0.38, -0.08], [-0.02, 0.06]]), r * 0.02);
  for (const t of [0.35, 0.55, 0.75]) line(p, 2, T.HATCH, at([[lerp(0.1, 0.9, t), lerp(-0.02, -0.66, t)], [lerp(0.2, 1, t), lerp(-0.2, -0.8, t)]]), r * 0.03, r * 0.01);
}

// ------------------------------------------------------------------------------------------ Feuer und Rauch
export function feuer(p, x, y, r = 1) {
  gleam(p, x, y - r * 0.6, r * 4.5, r * 2.6); p.group();
  for (const [a, b] of [[-1.2, 0.9], [1.1, -0.9], [-0.4, 0.2]]) shape(p, 0, T.BARK_D, limb([[x + a * r, y + 0.2 * r, 0.42 * r], [x + b * r, y - 0.3 * r, 0.32 * r]]), 0.08 * r);
  p.add(2, T.LAVA, smooth([[x - 0.9 * r, y], [x - 0.75 * r, y - 1.2 * r], [x - 0.3 * r, y - 0.9 * r], [x + 0.1 * r, y - 2.6 * r], [x + 0.5 * r, y - 1.1 * r], [x + 0.95 * r, y - 1.4 * r], [x + 0.85 * r, y]], 1));
  p.add(3, T.LAVA_H, smooth([[x - 0.5 * r, y], [x - 0.3 * r, y - 0.8 * r], [x + 0.1 * r, y - 1.7 * r], [x + 0.35 * r, y - 0.7 * r], [x + 0.5 * r, y]], 1));
}
export function rauch(p, x, y, h, w = 1) {
  p.group();
  for (let i = 0; i < 7; i++) { const t = i / 6; p.add(i, T.SMOKE, blob(x + Math.sin(i * 1.3) * w * 0.7 + t * w * 2.4, y - t * h, w * (0.5 + t * 1.3), w * (0.4 + t * 0.9), 11, p.rng, 0.14)); }
}
