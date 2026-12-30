/**
 * Die Reisenden als Körper: Jede Gruppe der Karte steht aus der Nähe als kleine Schar im Gelände. Gezeichnet werden sie von
 * company_layer.js, hier entstehen nur die Modelle. Maße in Menschenhöhen: Ein Mensch ist 1 hoch, ein Hobbit 0,62.
 * x zeigt in Gehrichtung, y nach rechts, z nach oben. Eine Ecke hat 9 Zahlen: Ort, Richtung der Fläche, Farbe.
 */

export const POINT = 9;
const TAU = Math.PI * 2;
export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
export const C = Object.fromEntries(Object.entries({
  skin: "#d9a982", pale: "#c9c0a4", orc: "#5e5a44", boot: "#3c2d20", leather: "#6b4a2e", wood: "#7a5a38", steel: "#b9bec2", iron: "#5b5d60", dark: "#1d1b20", black: "#2a272c",
  lorien: "#6f7a5c", brown: "#6e5136", green: "#4f6b38", rust: "#8c4a2c", ochre: "#b08038", grey: "#8b8d8c", white: "#ece8dc", silver: "#cfd3d2", red: "#8e2f26", gold: "#c99a3c", blue: "#44546c", mark: "#3f6b43",
  curl: "#5a3a20", fair: "#d8b45e", night: "#2b221c", copper: "#9c4f24", hoar: "#dfdcd2", bay: "#6b452b", dun: "#a07c4e", snow: "#e6e2d8", bone: "#d8d0b4", moss: "#44503a", ghost: "#b9d6b4",
}).map(([k, v]) => [k, hex(v)]));

export class Model {
  constructor() { this.data = []; }
  /** Fläche aus drei oder vier Ecken. */
  face(points, color) {
    const [a, b, c] = points, u = b.map((v, i) => v - a[i]), w = (points[3] ?? c).map((v, i) => v - a[i]);
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(...n) || 1;
    n = n.map((v) => v / l);
    for (const p of points.length > 3 ? [a, b, c, a, c, points[3]] : [a, b, c]) this.data.push(...p, ...n, ...color);
    return this;
  }
  /** Mantel über Ringe [Mitte x, y, z, Halbmesser längs, quer]. */
  skin(rings, color, n = 7) {
    const at = ([x, y, z, r, q = r], i) => { const a = (i / n) * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * q, z]; };
    for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) this.face([at(rings[k], i), at(rings[k], i + 1), at(rings[k + 1], i + 1), at(rings[k + 1], i)], color);
    for (const r of [rings[0], rings.at(-1)]) if (r[3] > 0.02) for (let i = 1; i + 1 < n; i++) this.face([at(r, 0), at(r, i), at(r, i + 1)], color);
    return this;
  }
  /** Runder Stab von a nach b, r und s dick. */
  rod(a, b, r, color, s = r, n = 5) {
    const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1, t = d.map((v) => v / l), u = Math.abs(t[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1];
    let p = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
    const m = Math.hypot(...p); p = p.map((v) => v / m);
    const q = [t[1] * p[2] - t[2] * p[1], t[2] * p[0] - t[0] * p[2], t[0] * p[1] - t[1] * p[0]];
    const at = (o, w, i) => { const e = (i / n) * TAU, c = Math.cos(e) * w, f = Math.sin(e) * w; return o.map((v, k) => v + p[k] * c + q[k] * f); };
    for (let i = 0; i < n; i++) this.face([at(a, r, i), at(a, r, i + 1), at(b, s, i + 1), at(b, s, i)], color);
    return this;
  }
  /** Scheibe quer zur Richtung (dx, dy): ein Schild. */
  disc([x, y, z], [dx, dy], r, color, boss, tall = r) {
    const at = (k, i, out) => { const e = (i / 9) * TAU; return [x - dy * Math.cos(e) * r * k + dx * out, y + dx * Math.cos(e) * r * k + dy * out, z + Math.sin(e) * tall * k]; };
    for (let i = 0; i < 9; i++) { this.face([at(1, i, 0), at(1, i + 1, 0), at(0.42, i + 1, 0.03), at(0.42, i, 0.03)], color); this.face([at(0.42, i, 0.03), at(0.42, i + 1, 0.03), [x + dx * 0.06, y + dy * 0.06, z]], boss); }
    return this;
  }
  /** Setzt ein anderes Modell hinein: verschoben, gedreht, vergrößert. */
  put(other, x, y, { turn = 0, size = 1, z = 0 } = {}) {
    const c = Math.cos(turn), s = Math.sin(turn), d = other.data;
    for (let i = 0; i < d.length; i += POINT) {
      this.data.push(x + (d[i] * c - d[i + 1] * s) * size, y + (d[i] * s + d[i + 1] * c) * size, z + d[i + 2] * size, d[i + 3] * c - d[i + 4] * s, d[i + 3] * s + d[i + 4] * c, d[i + 5], d[i + 6], d[i + 7], d[i + 8]);
    }
    return this;
  }
}

/** Ein Mensch, Elb, Zwerg, Hobbit oder Ork. broad: Breite, sit: im Sattel, ohne Beine. */
function person({ coat = C.brown, cloak, legs = C.boot, skin = C.skin, hair = C.curl, hood, beard, helm, broad = 1, sit = false, robe = false, gear = [] }) {
  const m = new Model(), b = broad;
  if (robe) m.skin([[0, 0, 0, 0.17 * b, 0.19 * b], [0, 0, 0.45, 0.115 * b, 0.13 * b]], coat);
  else if (!sit) for (const s of [-1, 1]) { m.rod([0.03 * s, 0.065 * s * b, 0.46], [0.055 * s, 0.07 * s * b, 0.06], 0.055 * b, legs, 0.042 * b); m.rod([0.03 * s, 0.07 * s * b, 0.03], [0.05 * s + 0.1, 0.075 * s * b, 0.03], 0.04, C.boot, 0.03); }
  else for (const s of [-1, 1]) m.rod([0, 0.08 * s, 0.42], [0.1, 0.2 * s, 0.14], 0.06, legs, 0.04);
  m.skin([[0, 0, robe ? 0.42 : 0.34, 0.115 * b, 0.145 * b], [0, 0, 0.56, 0.092 * b, 0.115 * b], [0, 0, 0.74, 0.10 * b, 0.165 * b], [0, 0, 0.82, 0.045, 0.055]], coat);
  if (!robe) m.skin([[0, 0, 0.51, 0.103 * b, 0.128 * b], [0, 0, 0.55, 0.10 * b, 0.124 * b]], C.leather);
  for (const s of [-1, 1]) { m.rod([0, 0.16 * s * b, 0.76], [0.06, 0.20 * s * b, 0.58], 0.045 * b, coat, 0.04 * b); m.rod([0.06, 0.20 * s * b, 0.58], [0.17, 0.17 * s * b, 0.52], 0.038 * b, coat, 0.03); m.rod([0.17, 0.17 * s * b, 0.52], [0.205, 0.165 * s * b, 0.515], 0.032, skin); }
  m.skin([[0.01, 0, 0.82, 0.035], [0.015, 0, 0.865, 0.062, 0.055], [0.015, 0, 0.92, 0.072, 0.064], [0.01, 0, 0.975, 0.052, 0.048], [0.005, 0, 1.0, 0.01]], skin);
  if (hair && !hood) m.skin([[-0.03, 0, 0.83, 0.055, 0.068], [-0.018, 0, 0.92, 0.076, 0.078], [-0.008, 0, 0.98, 0.066, 0.062], [0, 0, 1.015, 0.015]], hair);
  if (beard) m.skin([[0.07, 0, 0.70, 0.02], [0.065, 0, 0.80, 0.055, 0.06], [0.055, 0, 0.885, 0.045, 0.058]], beard);
  if (hood) m.skin([[-0.02, 0, 0.77, 0.11, 0.12], [-0.025, 0, 0.88, 0.088, 0.09], [-0.03, 0, 0.98, 0.07, 0.066], [-0.055, 0, 1.05, 0.012]], hood);
  if (helm) m.skin([[-0.002, 0, 0.90, 0.086, 0.08], [0, 0, 0.97, 0.076, 0.07], [0, 0, 1.04, 0.012]], helm);
  if (cloak) { // fällt hinten von den Schultern, vorn offen
    const low = sit ? 0.12 : 0.07, at = (e, r, q, z, back) => [Math.cos(e) * r - back, Math.sin(e) * q, z], n = 8;
    const rows = [[0.07, 0.10, 0.83, 0], [0.135 * b, 0.19 * b, 0.72, 0.01], [0.17 * b, 0.21 * b, 0.42, 0.05], [0.22 * b, 0.25 * b, low, 0.10]];
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const e = (j) => 1.15 + ((TAU - 2.3) * j) / n; m.face([at(e(i), ...rows[k]), at(e(i + 1), ...rows[k]), at(e(i + 1), ...rows[k + 1]), at(e(i), ...rows[k + 1])], cloak); }
  }
  for (const g of gear) GEAR[g](m);
  return m;
}

const GEAR = {
  staff: (m) => { m.rod([0.21, 0.18, 0], [0.21, 0.18, 1.12], 0.022, C.wood); m.skin([[0.21, 0.18, 1.08, 0.02], [0.21, 0.18, 1.15, 0.045], [0.21, 0.18, 1.22, 0.01]], C.white); },
  hat: (m) => m.skin([[0, 0, 0.955, 0.19], [0, 0, 0.975, 0.18], [0, 0, 0.985, 0.085], [-0.03, 0, 1.13, 0.05], [-0.09, 0, 1.26, 0.008]], C.grey, 9),
  sword: (m) => { m.rod([0.2, 0.17, 0.44], [0.2, 0.17, 0.56], 0.018, C.leather); m.rod([0.2, 0.1, 0.565], [0.2, 0.24, 0.565], 0.015, C.gold); m.rod([0.2, 0.17, 0.57], [0.33, 0.17, 1.1], 0.024, C.steel, 0.008, 4); },
  blade: (m) => { m.rod([0.2, 0.17, 0.5], [0.42, 0.19, 0.72], 0.022, C.steel, 0.006, 4); }, // Stich und die Klingen aus dem Hügelgrab
  bow: (m) => { const p = (t) => [0.2 + 0.13 * (1 - t * t), -0.19, 0.56 + t * 0.46]; for (let i = -3; i < 3; i++) m.rod(p(i / 3), p((i + 1) / 3), 0.016, C.wood); m.rod(p(-1), p(1), 0.004, C.white); m.rod([-0.11, -0.06, 0.45], [-0.12, 0.1, 0.88], 0.045, C.leather); },
  axe: (m) => { m.rod([0.2, 0.17, 0.22], [0.24, 0.17, 1.0], 0.022, C.wood); m.face([[0.23, 0.17, 0.98], [0.40, 0.17, 1.05], [0.40, 0.17, 0.78], [0.22, 0.17, 0.86]], C.steel); m.face([[0.23, 0.17, 0.98], [0.08, 0.17, 1.03], [0.07, 0.17, 0.80], [0.22, 0.17, 0.86]], C.steel); },
  spear: (m) => { m.rod([0.2, 0.18, 0], [0.24, 0.18, 1.5], 0.017, C.wood); m.rod([0.24, 0.18, 1.48], [0.245, 0.18, 1.66], 0.032, C.steel, 0.004, 4); },
  pennon: (m) => { m.rod([0.2, 0.18, 0.1], [0.24, 0.18, 1.75], 0.017, C.wood); m.face([[0.23, 0.18, 1.72], [0.23, 0.18, 1.48], [-0.22, 0.20, 1.56], [-0.22, 0.20, 1.64]], C.mark); },
  round: (m) => m.disc([0.08, -0.25, 0.6], [0.25, -0.968], 0.19, C.mark, C.gold),
  horn: (m) => { m.disc([-0.16, 0, 0.62], [-1, 0], 0.18, C.red, C.gold); m.rod([0.06, -0.2, 0.42], [0.16, -0.23, 0.5], 0.05, C.bone, 0.02); }, // Boromir: Schild auf dem Rücken, das Horn an der Seite
  hand: (m) => m.disc([0.12, -0.25, 0.55], [0.5, -0.866], 0.17, C.black, C.white, 0.27),
  tower: (m) => m.disc([0.12, -0.25, 0.55], [0.5, -0.866], 0.15, C.black, C.ghost, 0.24),
  crown: (m) => { for (let i = 0; i < 7; i++) { const e = (i / 7) * TAU; m.rod([Math.cos(e) * 0.075, Math.sin(e) * 0.07, 0.96], [Math.cos(e) * 0.12, Math.sin(e) * 0.11, 1.24], 0.022, C.iron, 0.002, 4); } },
  banner: (m) => { m.rod([0.2, 0.18, 0], [0.2, 0.18, 2.0], 0.02, C.wood); m.face([[0.2, 0.18, 1.96], [0.2, 0.18, 1.25], [-0.32, 0.2, 1.18], [-0.32, 0.2, 1.9]], C.black); m.disc([-0.06, 0.21, 1.6], [0, 1], 0.13, C.ghost, C.ghost); m.disc([-0.06, 0.17, 1.6], [0, -1], 0.13, C.ghost, C.ghost); },
};

/** Pferd, Widerrist auf 0,82. mane auch für den Schweif. */
function horse(coat, mane, cloth) {
  const m = new Model();
  const along = (rows, c) => { const n = 8, at = ([x, z, w, h], i) => { const e = (i / n) * TAU; return [x, Math.cos(e) * w, z + Math.sin(e) * h]; }; for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) m.face([at(rows[k], i), at(rows[k], i + 1), at(rows[k + 1], i + 1), at(rows[k + 1], i)], c); };
  along([[-0.62, 0.68, 0.02, 0.02], [-0.56, 0.68, 0.14, 0.16], [-0.35, 0.68, 0.18, 0.2], [0, 0.65, 0.165, 0.18], [0.3, 0.69, 0.165, 0.2], [0.46, 0.76, 0.1, 0.16], [0.52, 0.8, 0.02, 0.05]], coat);
  if (cloth) along([[-0.2, 0.67, 0.19, 0.2], [0.16, 0.67, 0.19, 0.2]], cloth);
  m.rod([0.38, 0, 0.76], [0.66, 0, 1.14], 0.115, coat, 0.075, 7);
  m.rod([0.62, 0, 1.17], [0.92, 0, 0.98], 0.078, coat, 0.045, 7);
  for (const s of [-1, 1]) m.rod([0.63, 0.04 * s, 1.2], [0.63, 0.05 * s, 1.3], 0.025, coat, 0.004, 4);
  m.face([[0.3, 0, 0.92], [0.60, 0, 1.25], [0.50, 0, 1.22], [0.18, 0, 0.88]], mane);
  m.rod([-0.6, 0, 0.78], [-0.74, 0, 0.32], 0.05, mane, 0.03);
  for (const [x, s, f] of [[0.32, 1, 0.14], [0.34, -1, -0.04], [-0.42, 1, -0.08], [-0.40, -1, 0.1]]) { m.rod([x, 0.1 * s, 0.58], [x + f, 0.1 * s, 0.3], 0.062, coat, 0.038); m.rod([x + f, 0.1 * s, 0.3], [x + f * 0.4, 0.1 * s, 0], 0.036, mane, 0.04); }
  return m;
}
const rider = (who, coat, mane, cloth) => horse(coat, mane, cloth).put(person({ ...who, sit: true }), -0.03, 0, { z: 0.44 });

const HOBBIT = 0.62, hobbit = (coat, hair, more = {}) => person({ coat, hair, legs: C.leather, broad: 1.18, ...more });
const elven = { cloak: C.lorien };
const FRODO = () => hobbit(C.rust, C.night, { ...elven, gear: ["blade"] }), SAM = () => hobbit(C.ochre, C.fair, elven);
const MERRY = () => hobbit(C.gold, C.curl, elven), PIPPIN = () => hobbit(C.blue, C.copper, elven);
const ARAGORN = () => person({ coat: C.moss, cloak: C.dark, hair: C.night, gear: ["sword"] });
const LEGOLAS = () => person({ coat: C.green, cloak: C.lorien, hair: C.fair, broad: 0.92, gear: ["bow"] });
const GIMLI = () => person({ coat: C.iron, cloak: C.brown, beard: C.copper, helm: C.iron, broad: 1.55, gear: ["axe"] });
const BOROMIR = () => person({ coat: C.red, cloak: C.blue, hair: C.copper, gear: ["horn", "sword"] });
const GREY = () => person({ coat: C.grey, cloak: C.grey, robe: true, hair: C.hoar, beard: C.hoar, gear: ["hat", "staff"] });
const WRAITH = { coat: C.black, cloak: C.dark, hood: C.dark, skin: C.dark, hair: null, legs: C.dark };
const orc = (gear) => person({ coat: C.iron, skin: C.orc, hair: null, helm: C.black, broad: 1.1, gear });

/** Kauert, Hände am Boden. */
function gollum() {
  const m = new Model(), s = C.pale;
  m.rod([-0.14, 0, 0.26], [0.16, 0, 0.40], 0.075, s, 0.085, 7);
  for (const k of [-1, 1]) { m.rod([-0.14, 0.07 * k, 0.24], [0.08, 0.15 * k, 0.28], 0.034, s); m.rod([0.08, 0.15 * k, 0.28], [-0.05, 0.13 * k, 0.03], 0.028, s); m.rod([0.15, 0.09 * k, 0.38], [0.24, 0.16 * k, 0.2], 0.026, s); m.rod([0.24, 0.16 * k, 0.2], [0.34, 0.12 * k, 0.02], 0.022, s); }
  m.skin([[0.26, 0, 0.36, 0.05], [0.28, 0, 0.42, 0.085, 0.078], [0.27, 0, 0.5, 0.08, 0.074], [0.25, 0, 0.545, 0.02]], s);
  for (const k of [-1, 1]) m.rod([0.345, 0.032 * k, 0.455], [0.37, 0.034 * k, 0.455], 0.017, C.dark, 0.012);
  m.skin([[-0.13, 0, 0.17, 0.09], [-0.12, 0, 0.27, 0.1]], C.brown);
  return m;
}

/** Schwarzes Schiff der Korsaren, auf dem Wasser. */
function ship() {
  const m = new Model(), rows = [[-1.7, 0.85, 0.1], [-1.35, 0.6, 0.42], [-0.6, 0.45, 0.56], [0.5, 0.45, 0.54], [1.3, 0.62, 0.3], [1.85, 0.98, 0.03]];
  for (let k = 0; k + 1 < rows.length; k++) for (const s of [-1, 1]) {
    const [a, h, w] = rows[k], [b, j, v] = rows[k + 1];
    m.face([[a, 0.45 * w * s, 0], [b, 0.45 * v * s, 0], [b, v * s, j], [a, w * s, h]], C.dark).face([[a, 0, h - 0.12], [b, 0, j - 0.12], [b, v * s, j - 0.05], [a, w * s, h - 0.05]], C.wood);
    m.rod([a, w * s, h], [b, v * s, j], 0.03, C.leather);
  }
  for (const [x, h, w] of [[0.55, 2.3, 0.85], [-0.55, 2.6, 0.95]]) {
    m.rod([x, 0, 0.3], [x, 0, h + 0.2], 0.045, C.wood);
    m.rod([x, -w, h], [x, w, h], 0.03, C.wood);
    for (let i = 0; i < 4; i++) { const z = (t) => h - t * (h - 0.8), b = (t) => 0.32 * Math.sin(t * Math.PI), k = 1 - i * 0.02; m.face([[x + b(i / 4), -w * k, z(i / 4)], [x + b(i / 4), w * k, z(i / 4)], [x + b((i + 1) / 4), w * k, z((i + 1) / 4)], [x + b((i + 1) / 4), -w * k, z((i + 1) / 4)]], C.black); }
  }
  for (let i = -4; i <= 3; i++) for (const s of [-1, 1]) m.rod([i * 0.28, 0.5 * s, 0.36], [i * 0.28 - 0.12, 1.1 * s, 0.02], 0.016, C.wood);
  return m;
}

/** Schar aus [Modell, vorn, rechts, Größe]. */
const band = (list) => list.reduce((m, [who, x, y, size = 1]) => m.put(who, x, y, { size }), new Model());
const small = (list) => new Model().put(band(list), 0, 0, { size: 0.72 }); // das Heer dahinter zeigt schon armies.js
const H = HOBBIT;

/** Graues Elbenboot mit denen, die darin sitzen: [Modell, vorn, Größe]. */
function boat(crew) {
  const m = new Model(), rows = [[-1.0, 0.42, 0.02], [-0.75, 0.24, 0.2], [0, 0.2, 0.29], [0.75, 0.24, 0.2], [1.08, 0.5, 0.02]];
  for (let k = 0; k + 1 < rows.length; k++) for (const s of [-1, 1]) { const [a, h, w] = rows[k], [b, j, v] = rows[k + 1]; m.face([[a, 0.4 * w * s, 0], [b, 0.4 * v * s, 0], [b, v * s, j], [a, w * s, h]], C.silver).rod([a, w * s, h], [b, v * s, j], 0.022, C.wood); }
  m.face([[-0.9, -0.1, 0.09], [-0.9, 0.1, 0.09], [0.9, 0.1, 0.09], [0.9, -0.1, 0.09]], C.wood);
  for (const [who, x, size] of crew) m.put(who, x, 0, { size, z: 0.1 - 0.3 * size });
  m.rod([-0.35, 0.05, 0.62], [-0.6, 0.62, 0.02], 0.018, C.wood);
  return m;
}

/** Je Zeichen aus map_tokens.js: Modell am Tag day und der Halbmesser, den es braucht. */
const COMPANIES = {
  fellowship: (day) => {
    const four = [[FRODO(), 0.15, -0.2, H], [SAM(), -0.4, 0.1, H], [MERRY(), 0.05, 0.42, H], [PIPPIN(), -0.55, 0.62, H]];
    if (day < 6) return [band(four), 0.9];
    if (day < 27) return [band([...four, [ARAGORN(), 0.75, 0.15]]), 1.1];
    if (day > 146.3 && day < 154.95) return [band([[boat([[ARAGORN(), -0.5, 0.9], [FRODO(), 0.1, H], [SAM(), 0.55, H]]), 0.9, 0], [boat([[BOROMIR(), -0.5, 0.9], [MERRY(), 0.1, H], [PIPPIN(), 0.55, H]]), -0.8, 0.46], [boat([[LEGOLAS(), -0.4, 0.9], [GIMLI(), 0.35, 0.7]]), -1.0, -0.46]]), 1.7]; // auf dem Anduin
    const rest = [[ARAGORN(), 0.6, 0.55], [LEGOLAS(), -0.15, 0.95], [GIMLI(), 0.5, -0.55, 0.74], [BOROMIR(), -0.75, -0.55]];
    return [band([...four, ...rest, ...(day < 114.6 ? [[GREY(), 1.05, 0.0, 1.03]] : [])]), 1.5];
  },
  frodo_sam: () => [band([[FRODO(), 0.2, -0.22, H], [SAM(), -0.2, 0.24, H]]), 0.6],
  hunters: () => [band([[ARAGORN(), 0.4, 0], [LEGOLAS(), -0.15, 0.5], [GIMLI(), -0.25, -0.5, 0.74]]), 0.9],
  merry_pippin: () => [band([[MERRY(), 0.1, -0.22, H], [PIPPIN(), -0.05, 0.24, H]]), 0.55],
  pippin: () => [band([[hobbit(C.black, C.copper, { cloak: C.dark, gear: ["blade"] }), 0, 0, H]]), 0.4],
  merry: () => [band([[hobbit(C.mark, C.curl, { cloak: C.brown, gear: ["blade", "round"] }), 0, 0, H]]), 0.4],
  gandalf: (day) => { const who = { coat: C.white, cloak: C.white, robe: true, hair: C.hoar, beard: C.hoar, gear: ["staff"] }; return day < 158 ? [person(who), 0.45] : [rider({ ...who, robe: false, legs: C.white }, C.snow, C.silver), 0.85]; },
  black_riders: () => [band([[rider(WRAITH, C.black, C.dark), 0.5, 0], [rider(WRAITH, C.black, C.dark), -0.6, 0.62], [rider(WRAITH, C.black, C.dark), -0.7, -0.62]]), 1.5],
  witch_king: () => [rider({ ...WRAITH, gear: ["crown", "sword"] }, C.black, C.dark, C.iron), 0.9],
  gollum: () => [gollum(), 0.35],
  uruk_hai: () => [small([[orc(["hand", "spear"]), 0.6, 0], [orc(["hand", "sword"]), 0.05, 0.55], [orc(["hand", "spear"]), 0, -0.55], [orc(["hand", "spear"]), -0.6, 0.28], [orc(["hand", "sword"]), -0.65, -0.3]]), 1.1],
  morgul_host: () => [small([[orc(["tower", "banner"]), 0.55, 0, 0.92], [orc(["tower", "spear"]), 0, 0.5, 0.9], [orc(["tower", "spear"]), 0, -0.5, 0.92], [orc(["tower", "sword"]), -0.55, 0.25, 0.88], [orc(["tower", "spear"]), -0.6, -0.3, 0.9]]), 1.1],
  corsair_black: () => [band([[ship(), 0, 0, 0.48]]), 0.9],
  faramir: () => [band([[person({ coat: C.green, cloak: C.moss, hair: C.copper, gear: ["bow"] }), 0.3, 0], [person({ coat: C.brown, cloak: C.moss, hood: C.moss, gear: ["spear"] }), -0.3, 0.42]]), 0.75],
  rohan_riders: () => [band([[rider({ coat: C.gold, cloak: C.mark, hair: C.hoar, helm: C.gold, gear: ["sword"] }, C.snow, C.silver, C.mark), 0.4, -0.35], [rider({ coat: C.mark, cloak: C.brown, hair: C.fair, broad: 0.9 }, C.dun, C.fair, C.gold), -0.45, 0.4]]), 1.3],
  rohan_eomer: () => [band([[rider({ coat: C.mark, cloak: C.brown, helm: C.steel, gear: ["pennon"] }, C.bay, C.night, C.gold), 0.6, 0], [rider({ coat: C.brown, cloak: C.mark, helm: C.steel, gear: ["round", "spear"] }, C.dun, C.fair), -0.6, 0.62], [rider({ coat: C.brown, cloak: C.mark, helm: C.steel, gear: ["round", "spear"] }, C.bay, C.night), -0.7, -0.62]]), 1.5],
};
COMPANIES.corsair_gondor = COMPANIES.corsair_black;

/** Wechselt nur, wenn sich die Schar ändert. */
export const stageOf = (token, day) => (token === "fellowship" ? (day < 6 ? 0 : day < 27 ? 1 : day < 114.6 ? 2 : day > 146.3 && day < 154.95 ? 4 : 3) : token === "gandalf" ? Number(day >= 158) : 0);
export function buildCompany(token, day) {
  const make = COMPANIES[token];
  if (!make) return null;
  const [model, reach] = make(day);
  return { verts: new Float32Array(model.data), reach };
}
const reaches = new Map();
export function buildReach(token, day) { const key = `${token}${stageOf(token, day)}`; if (!reaches.has(key)) reaches.set(key, buildCompany(token, day)?.reach ?? 1); return reaches.get(key); }
export const hasCompany = (token) => token in COMPANIES;
