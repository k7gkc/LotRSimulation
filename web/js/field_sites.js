/**
 * Pflanzplan für die Landschaft aus Körpern (field_sites.js). Läuft in hires_worker.js, denn nur dort sind Wege, Wasser, Hänge
 * und Entdeckungen bekannt. Die Karte ist in Kacheln geteilt, gepflanzt wird erst, wenn man hinsieht. Wälder stehen dort, wo die
 * Karte Bäume zeichnet, und haben dieselbe Baumart. Dörfer und Höfe folgen field_lands.js. Jede Stelle würfelt für sich, deshalb
 * passen Kacheln aneinander und sehen bei jedem Laden gleich aus. Der Pelennor hat einen eigenen Plan: in der Mauer Äcker,
 * Obstgärten und Höfe mit Darre und Scheune, jenseits des Flusses der verwilderte Garten Ithilien.
 */

import { hashXY, mulberry32 } from "./hires_art.js";
import { DRY_WOOD, homeOf, landOf } from "./field_lands.js";
import { SITES } from "./solid_sites.js";

/** Ellipse mit eigenem Pflanzplan: Mitte und Halbmesser in Daten-Pixeln. */
export const FIELD = { at: [4118, 1884], r: [100, 78] };
export const KINDS = ["log", "oak", "poplar", "pine", "fruit", "bush", "hedge", "house", "barn", "oast", "stack", "rock", "plot", "ruin",
  "spruce", "mirk", "mallorn", "flet", "ancient", "elder", "jungle", "palm", "acacia", "dead", "tuft", "hobbit", "hall", "cottage", "clay", "tent", "hut", "elf", "stones", "boulder",
  "spire", "spirepair", "rotunda", "elfarcade", "elfring", "elfgate", "elfstub", "keep", "arches", "husk", "pillars", "fang", "fangs", "barrowdoor", "barrowstone", "barrowmark", // ab spire field_relics.js
  "bridge", "bridge3", "fall", "mill", "rapid"]; // field_water.js
export const PER = 10; // Zahlen je Standort: x, y, Höhe, Größe, Drehung, Farbe, ab welcher Vergrößerung, Zufall, Breite zu Tiefe, Farbzeile der Gegend
const K = Object.fromEntries(KINDS.map((k, i) => [k, i]));

export const edgeOf = (x, y) => Math.hypot((x - FIELD.at[0]) / FIELD.r[0], (y - FIELD.at[1]) / FIELD.r[1]);
/** Diese Zeichnungen ersetzt die Landschaft. Was einen eigenen Namen hat, bleibt. */
const GIVES_WAY = /^(tree_|dead_tree|bush|grass|rock|village|detail_tall|detail_gnarled|detail_mallorn|detail_fallen|detail_standing|detail_stone_bridge|detail_watermill)/, FARMED = /^(field_|vineyard)/;
/** Bäume, Hecken und Felsen aus der Streu wären neben den Körpern Riesen. */
const BIG_STREU = /busch|erle|weide|wacholder|ginster|dornstrauch|schopf|hecke|birken|schirmbaeume|kiefer|fichte|zedern|latschen|hain|stechpalme|hagebutten|weissdorn|hofrest|einoedhof|felsnase|findlinge|trollhoehen-felsen|harad-felsen|lorbeer|auwald|-gras$|federgras|suedgras|berggras|steppengras|streu-steppe|totholz|stuempfe|stumpf|farn/;
/** Elbentürme, kleine Ruinen und Gräber: je Bild (elven_spire_0, _1 ...) ein Modell aus field_relics.js. */
const RELICS = { elven_spire: ["spire", "rotunda", "spirepair"], ruin_elven: ["elfarcade", "elfring", "elfgate", "elfstub"], ruin_arnor: ["keep", "arches", "husk", "pillars"],
  angmar_spire: ["fang", "fangs"], barrow_eriador: ["barrowdoor", "barrowstone"], barrow_rohan: ["barrowmark"] };
const relicOf = (sprite) => { const [, name, n] = /^(.+)_(\d+)$/.exec(sprite) ?? [], list = RELICS[name]; return list && list[n % list.length]; };
export const isReplaced = (o) => (Boolean(relicOf(o.sprite)) || FARMED.test(o.sprite) || GIVES_WAY.test(o.sprite) && !o.f?.properties.name_de || o.sprite === "streu" && (BIG_STREU.test(o.d.id ?? "") || edgeOf(o.x, o.y) < 1));

const STEP = 0.25, W = (FIELD.r[0] * 2) / STEP, H = (FIELD.r[1] * 2) / STEP, X0 = FIELD.at[0] - FIELD.r[0], Y0 = FIELD.at[1] - FIELD.r[1];

/** Weiches Rauschen von 0 bis 1, Flecken etwa so groß wie size. */
function patch(x, y, size, seed) {
  const h = (i, j) => { let n = Math.imul(i + seed * 31, 374761393) ^ Math.imul(j - seed * 17, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const u = x / size, v = y / size, i = Math.floor(u), j = Math.floor(v), s = (t) => t * t * (3 - 2 * t), f = s(u - i), g = s(v - j);
  return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g;
}
const inside = (ring, x, y) => { let on = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; };

/** Baut Äcker und Höfe nach den Sitten einer Gegend (land, siehe field_lands.js). */
function makeFarm({ put, free, block, lift, rng, tree, land }) {
  /** Ein Acker oder Obstgarten mit Hecken am Rand, l lang, d tief, um t gedreht. */
  const field = (px, py, l, d, t, orchard) => {
    const [q, w] = [Math.cos(t), Math.sin(t)], on = (e, f) => [px + q * e - w * f, py + w * e + q * f];
    const corners = [-0.5, 0, 0.5].flatMap((e) => [-0.5, 0, 0.5].map((f) => on(e * l, f * d)));
    if (!corners.every(([x, y]) => free(x, y, 0.2) && lift(x, y) < 1.1)) return false;
    put("plot", px, py, l, { rot: t, hue: orchard ? 0.45 : rng(), long: d / l, from: 0 });
    if (orchard) for (let e = -0.38; e < 0.4; e += 0.5 / l) for (let f = -0.34; f < 0.4; f += 0.42 / d) put(land.fruit, ...on(e * l + (rng() - 0.5) * 0.08, f * d + (rng() - 0.5) * 0.08), 0.52 + rng() * 0.12, { from: rng() < 0.3 ? 3 : 5.5 });
    else if (rng() < 0.45) for (let k = 0; k < 4; k++) put("stack", ...on((rng() - 0.5) * l * 0.7, (rng() - 0.5) * d * 0.6), 0.3 + rng() * 0.08, { from: 8 });
    for (const [e, f, turn, len] of [[0, -0.54, 0, l], [0, 0.54, 0, l], [-0.53, 0, 1.571, d], [0.53, 0, 1.571, d]]) {
      if (!land.hedge || rng() < 0.25) continue;
      const n = Math.round(len / 0.62);
      for (let k = 0; k < n; k++) {
        const m = (k + 0.5) / n - 0.5, [x, y] = turn ? on(e * l, m * d) : on(m * l, f * d);
        if (rng() < 0.12 || !free(x, y, 0.1)) continue;
        if (rng() < 0.13) put(land.tree, x, y, 0.95 + rng() * 0.45, { from: 5 + rng() * 2 }); else put("hedge", x, y, 0.5, { rot: t + turn, from: 5 });
      }
    }
    for (let e = -0.5; e <= 0.5; e += 0.3 / l) for (let f = -0.5; f <= 0.5; f += 0.3 / d) block(...on(e * l, f * d), 0.28);
    return true;
  };
  /** Ein Hof: Haus, Scheune, Darre, darum Äcker, Hecken und ein Obstgarten. */
  const farm = (cx, cy, rich) => {
    const a = land.front ? (rng() - 0.5) * 1.3 : rng() * 6.283, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
    put(land.home, cx, cy, (land.big ?? 0.95) + rng() * 0.2, { rot: a, from: 0 });
    const barn = at(0.15, 1.35); if (land.barn && free(...barn, 0.4)) { put(land.barn, ...barn, 0.9 + rng() * 0.25, { rot: a + (rng() < 0.5 ? 0 : 1.571), from: 5 }); block(...barn, 0.6); }
    const oast = at(-1.15, 0.85); if (land.oast && rich && rng() < 0.6 && free(...oast, 0.25)) { put("oast", ...oast, 1, { from: 6 }); block(...oast, 0.35); }
    block(cx, cy, 0.8);
    const sides = [[2.9, 0.2], [-3.0, 0.1], [0.1, -2.3], [0.3, 3.5]].sort(() => rng() - 0.5).slice(0, rich ? land.sides : 2);
    sides.forEach(([u, v], n) => field(...at(u, v), 2.6 + rng() * 0.9, 1.7 + rng() * 0.6, a + (rng() - 0.5) * 0.12, n === 0 && rng() < land.orchard));
    for (let k = 0; k < 3; k++) { const [x, y] = at(-1.2 + rng() * 2.6, -0.95 - rng() * 0.3); tree(rng() < 0.4 ? land.tall : land.tree, x, y, 1.1 + rng() * 0.5, { from: k ? 5 : 0 }); }
  };
  return { field, farm };
}

/** Der Pelennor mit Ithilien und Lossarnach. env: lift(x, y), wet(x, y), ways, details, replaced. */
function plantPelennor({ lift, rise = lift, wet, ways, details, replaced, rowOf }) {
  const rng = mulberry32(3019), out = KINDS.map(() => []), full = new Uint8Array(W * H), wood = new Uint8Array(W * H);
  const { walls } = SITES.Rammas, home = [...walls[0], ...walls[1], [4094, 1890], [4094, 1864], [4104, 1862]];
  const each = (x, y, r, f) => { for (let j = Math.max(0, Math.floor((y - r - Y0) / STEP)); j <= Math.min(H - 1, (y + r - Y0) / STEP); j++) for (let i = Math.max(0, Math.floor((x - r - X0) / STEP)); i <= Math.min(W - 1, (x + r - X0) / STEP); i++) if (Math.hypot(X0 + (i + 0.5) * STEP - x, Y0 + (j + 0.5) * STEP - y) <= r) f(j * W + i); };
  const block = (x, y, r, sheet = full) => each(x, y, r, (i) => { sheet[i] = 1; });
  const free = (x, y, r, sheet = full) => { if (edgeOf(x, y) > 1) return false; let ok = true; each(x, y, Math.max(r, STEP), (i) => { if (sheet[i]) ok = false; }); return ok; };
  const along = (pts, step, f) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(l / step)); for (let k = 0; k < n; k++) f(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, (bx - ax) / (l || 1), (by - ay) / (l || 1)); } };

  // Wo nichts stehen kann: Wasser, steiler Fels, Wege, Mauer, Städte, Entdeckungen
  for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) {
    const x = X0 + (i + 1) * STEP, y = Y0 + (j + 1) * STEP;
    if (wet(x, y) || lift(x, y) > 6 || Math.abs(lift(x + 1.5, y) - lift(x - 1.5, y)) + Math.abs(lift(x, y + 1.5) - lift(x, y - 1.5)) > 1.7) for (const q of [0, 1, W, W + 1]) full[j * W + i + q] = 1;
  }
  const roads = ways.filter((w) => w.kind && w.pts.some(([x, y]) => edgeOf(x, y) < 1));
  for (const w of roads) along(w.pts, 0.4, (x, y) => block(x, y, w.props.kind === "path" ? 0.4 : 0.65));
  for (const wall of walls) along(wall, 0.4, (x, y) => block(x, y, 0.5));
  block(...SITES["Minas Tirith"].at, SITES["Minas Tirith"].ring + 1.2);
  for (const [x, y, r] of [[4128, 1877, 8], [4141, 1877, 9], [4115, 1895, 3], [4120, 1894.5, 4], [4126, 1893, 4], ...Object.values(SITES).filter((s) => s.clear && edgeOf(...s.at) < 1).map((s) => [...s.at, 6]), [...SITES["Minas Morgul"].at, 10]]) block(x, y, r);
  for (const d of details) {
    const k = d.scale ?? 1, w = (d.half ?? 4) * k, g = d.ground ?? d.y;
    if (edgeOf(d.x, g) > 1.1 || d.id === "gondor-rammas") continue;
    for (let t = -1; t <= 1; t += 0.25) for (const q of [0.2, 1.1, 2]) block(d.x + t * w, g + q, 0.7); // davor bleibt frei, sonst verdeckt ein Baum die Zeichnung
  }

  const put = (kind, x, y, size, { rot = rng() * 6.283, hue = rng(), from = 0, long = 1 } = {}) => {
    const z = Math.max(0, rise(x, y));
    out[K[kind]].push(x, y, z < 0.05 ? 0 : z, size, rot, hue, from, rng(), long, rowOf(x, y));
  };
  const tree = (kind, x, y, size, opt) => { if (!free(x, y, 0.2)) return false; block(x, y, size * 0.2); put(kind, x, y, size, opt); return true; };

  // Die Bäume und Dörfer der Übersicht bleiben an ihrem Platz, daraus wächst alles Weitere
  const villages = [];
  for (const o of replaced) {
    const x = o.x, y = o.ground ?? o.y;
    if (/^village/.test(o.sprite)) villages.push([x, y]);
    else if (/^ruin/.test(o.sprite)) { if (free(x, y, 1.2)) { put("ruin", x, y, 1); block(x, y, 1.6); } }
    else if (/^(tree_|detail_(tall|gnarled))/.test(o.sprite) && !o.late && free(x, y, 0.3)) { put(/pine|tall/.test(o.sprite) ? "pine" : "oak", x, y, Math.min(2.5, (o.h || 5) * 0.4)); block(x, y, 0.5); }
  }

  const { field, farm } = makeFarm({ put, free, block, lift, rng, tree, land: { home: "house", barn: "barn", oast: true, fruit: "fruit", tree: "oak", tall: "poplar", hedge: true, orchard: 0.7, sides: 4 } });
  for (const [vx, vy] of villages) for (let k = 0, n = 0; k < 40 && n < 7; k++) {
    const r = 0.6 + Math.sqrt(rng()) * 3.2, q = rng() * 6.283, x = vx + Math.cos(q) * r, y = vy + Math.sin(q) * r * 0.9;
    if (free(x, y, 0.75)) { put(n % 3 === 2 ? "barn" : "house", x, y, 0.95 + rng() * 0.2, { from: n < 3 ? 0 : 4 }); block(x, y, 0.8); n++; }
  }
  const farms = [], spread = (n, gap, where, rich) => { for (let k = 0; k < n; k++) { const x = X0 + rng() * W * STEP, y = Y0 + rng() * H * STEP; if (!where(x, y) || !free(x, y, 1.1) || lift(x, y) > 0.8 || edgeOf(x, y) > 0.9 || farms.some(([a, b, g]) => Math.hypot(a - x, b - y) < Math.max(g, gap))) continue; farms.push([x, y, gap]); farm(x, y, rich); } };
  const yard = (x, y) => inside(home, x, y);
  spread(9000, 4.3, yard, true);
  spread(2500, 9, (x, y) => !yard(x, y) && x < 4128 && y > 1896, true); // Lossarnach und das Ufer im Süden
  spread(700, 15, (x, y) => x < 4132 && y < 1862, false); // Anórien, nur vereinzelt

  // Zwischen den Höfen liegt in der Mauer Acker an Acker
  for (let k = 0; k < 5000; k++) {
    const x = 4094 + rng() * 30, y = 1859 + rng() * 40, t = patch(x, y, 22, 3) * 3 + (rng() < 0.5 ? 0 : 1.571);
    if (yard(x, y)) field(x, y, (k < 2500 ? 1.7 : 1.1) + rng() * (k < 2500 ? 1.3 : 0.5), (k < 2500 ? 1.1 : 0.8) + rng() * 0.6, t, rng() < 0.16);
  }

  // Bäume an den Straßen der Ebene
  for (const w of roads) if (w.props.kind === "haupt") { let n = 0; along(w.pts, 1.5, (x, y, dx, dy) => { n++; if (x > 4126 || patch(x, y, 16, 5) < 0.45) return; const side = n % 2 ? 1.15 : -1.15; tree("poplar", x - dy * side, y + dx * side, 1.35 + rng() * 0.4, { from: n % 4 < 2 ? 3 : 5 }); }); }

  // Wälder: Ithilien im Osten, der Drúadanwald im Nordwesten, sonst kleine Haine
  for (let k = 0; k < 26000; k++) {
    const x = X0 + rng() * W * STEP, y = Y0 + rng() * H * STEP, east = x > 4136, druadan = x < 4104 && y < 1858, p = patch(x, y, 15, 1) * 0.65 + patch(x, y, 6, 2) * 0.35, h = lift(x, y);
    const need = yard(x, y) ? 0.74 : east ? 0.47 : druadan ? 0.4 : 0.62;
    if (p < need || h > 4.5) continue;
    if (!free(x, y, 0.34, wood) || !free(x, y, 0.25)) continue;
    const deep = Math.min(1, (p - need) * 6), kind = east ? (rng() < 0.3 ? "pine" : rng() < 0.22 ? "poplar" : "oak") : druadan ? (rng() < 0.45 ? "pine" : "oak") : h > 0.8 ? "pine" : "oak";
    const size = (kind === "oak" ? 1.15 : 1.4) * (0.75 + 0.35 * deep + rng() * 0.3);
    block(x, y, (0.36 + rng() * 0.25), wood);
    put(kind, x, y, size, { from: rng() < 0.14 ? 0 : 2.6 + rng() * 5, hue: Math.min(1, rng() * 0.7 + p * 0.4) });
  }
  // Büsche und Felsen, zum Hang hin mehr
  for (let k = 0; k < 5200; k++) {
    const x = X0 + rng() * W * STEP, y = Y0 + rng() * H * STEP, h = lift(x, y), stony = h > 0.25 && h < 5;
    if (yard(x, y) && rng() < 0.6 || !free(x, y, 0.25) || !free(x, y, 0.2, wood)) continue;
    if (stony ? rng() < 0.6 : patch(x, y, 9, 7) > 0.72) { const big = rng() ** 3; put("rock", x, y, 0.28 + big * 0.75, { from: big > 0.4 ? 3 : 6 + rng() * 3 }); block(x, y, 0.3 + big * 0.5); }
    else if (patch(x, y, 11, 8) > 0.42) { put("bush", x, y, 0.32 + rng() * 0.25, { from: 6 + rng() * 5 }); block(x, y, 0.25); }
  }
  return out;
}

/** Kacheln: grob von Weitem mit dem, was früh erscheint, fein für alles Weitere. */
export const TILES = [{ size: 128, from: 0, to: 5 }, { size: 64, from: 5, to: 99 }];
const PAD = 16, BIN = 32, THICK = 10; // so weit wird über den Rand mitgerechnet; Fächer der Ablage; ab dieser Vergrößerung stehen alle Bäume da
const FARM_CELL = 15, DEEP_WOOD = /mirkwood|ancient|jungle|mallorn/; // dort sind Lichtungen selten

/**
 * Alte Wälder, die weiter reichen als die einzelnen Bäume der Kartendaten: Umriss, Baumart, Lichtungen [x, y, Halbmesser].
 * Hier steht geschlossener Wald. Wasser, Wege, Orte und Fels bleiben von selbst frei.
 */
const GROVES = [
  { sprite: "tree_ancient", open: [[3640, 1514, 9]], line: [[3596, 1470], [3640, 1445], [3696, 1406], [3752, 1406], [3764, 1450], [3758, 1520], [3748, 1572], [3722, 1612], [3690, 1636], [3630, 1620], [3584, 1590], [3592, 1540]] }, // Fangorn
  { sprite: "tree_mallorn", open: [[3822, 1332.5, 8.6]], line: [[3764, 1236], [3788, 1218], [3862, 1328], [3849, 1361], [3814, 1366], [3770, 1387], [3728, 1387], [3738, 1350], [3756, 1318], [3758, 1276]] }, // das Naith von Lórien rund um Caras Galadhon
  { sprite: "tree_leaf", open: [[3656.2, 1059.5, 11]], line: [[3624, 1070], [3634, 1066], [3640, 1072], [3640, 1082], [3632, 1090], [3621, 1084]] }, // lichter Wald vor dem Eingang ins Tal von Bruchtal
  { sprite: "tree_leaf", open: [[3656.2, 1059.5, 11]], line: [[3668, 1050], [3692, 1050], [3692, 1074], [3676, 1070], [3668, 1064]] }, // und im oberen Tal
];
const within = (line, x, y) => { let hit = false; for (let i = 0, j = line.length - 1; i < line.length; j = i++) { const [a, b] = line[i], [c, d] = line[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit; } return hit; };

/** env wie oben, dazu keep: [x, y, rx, ry] Flächen, die frei bleiben, nameOf(x, y) Gegend, rowOf(x, y) Farbzeile, barren(x, y). */
export function makePlanter(env) {
  const { lift, rise = lift, bog = () => 0, wet, ways, details, replaced, keep, nameOf, rowOf, barren, works: built = [] } = env, bins = new Map();
  const bin = (kind, x, y) => { const k = `${kind}${Math.floor(x / BIN)},${Math.floor(y / BIN)}`; return bins.get(k) ?? bins.set(k, []).get(k); };
  const near = function* (kind, x0, y0, x1, y1) { for (let j = Math.floor(y0 / BIN); j <= Math.floor(y1 / BIN); j++) for (let i = Math.floor(x0 / BIN); i <= Math.floor(x1 / BIN); i++) yield* bins.get(`${kind}${i},${j}`) ?? []; };
  for (const w of ways) if (w.kind) for (let i = 1; i < w.pts.length; i++) {
    const [a, b] = [w.pts[i - 1], w.pts[i]], seg = [a, b, w.props.kind === "path" ? 0.4 : 0.65, w.props.kind], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (BIN / 2)) || 1, seen = new Set();
    for (let k = 0; k <= n; k++) { const l = bin("way", a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n); if (!seen.has(l)) { seen.add(l); l.push(seg); } }
  }
  for (const d of details) {
    const k = d.scale ?? 1, w = (d.half ?? 4) * k, g = d.ground ?? d.y;
    if (d.flat || d.id === "gondor-rammas") continue;
    for (let t = -1; t <= 1.01; t += Math.min(1, 1.2 / w)) bin("keep", d.x + t * w, g).push([d.x + t * w, g + 0.9, 0.9, 1.4]); // davor bleibt frei, sonst verdeckt ein Baum die Zeichnung
  }
  for (const q of keep) bin("keep", q[0], q[1]).push(q);
  /** Ein Grabhügel liegt neben dem Weg, nicht darauf: so weit abrücken, bis sein Fuß frei ist. */
  const beside = (x, y, r) => {
    for (let turn = 0; turn < 6; turn++) {
      let best = null;
      for (const [a, b, w] of near("way", x - r - 2, y - r - 2, x + r + 2, y + r + 2)) {
        const ux = b[0] - a[0], uy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy || 1))), dx = x - a[0] - ux * t, dy = y - a[1] - uy * t, d = Math.hypot(dx, dy);
        if (d < r + w && (!best || d < best.d)) best = { d, w, dx: d > 0.01 ? dx / d : 0, dy: d > 0.01 ? dy / d : 1 };
      }
      if (!best) break;
      x += best.dx * (r + best.w - best.d + 0.1); y += best.dy * (r + best.w - best.d + 0.1);
    }
    return [x, y];
  };
  const relics = replaced.filter((o) => relicOf(o.sprite)).map((o) => {
    const barrow = /^barrow/.test(o.sprite), size = (barrow ? 1.15 : o.f?.properties.name_de === "Cair Andros" ? 0.6 : 1.05) * (o.scale || 1), ground = o.ground ?? o.y;
    const [x, y] = barrow ? beside(o.x, ground + 1.4, size * 2.4) : [o.x, ground + 1.4];
    let v = y;
    if (barrow) for (let k = 0; k < 6 && Math.max(...[0, 1.57, 3.14, 4.71].map((a) => lift(x + Math.cos(a) * size * 2.6, v + Math.sin(a) * size * 2.6))) > 1.4; k++) v -= 1; // nicht halb in einer Klippe
    return { kind: relicOf(o.sprite), x, ground: v - 1.4, y: v, size };
  }); // Ruinen bleiben kleiner als die Orte daneben
  for (const { x, ground } of relics) bin("keep", x, ground + 2.25).push([x, ground + 2.25, 6.5, 4.25]); // genau der freie Platz, den vorher die Zeichnung hatte (BASE in hires_worker.js): So bleibt ringsum alles, wie es war
  for (const o of built) if (o.keep) bin("keep", o.x, o.y).push([o.x, o.y, o.keep, o.keep]);
  for (const o of replaced) {
    const q = { x: o.x, y: o.ground ?? o.y + (o.h || 0) * 0.4, sprite: o.sprite, h: o.h || 6, late: o.late };
    if (/^(tree_|dead_tree|detail_(tall|gnarled|mallorn))/.test(o.sprite)) bin("tree", q.x, q.y).push(q);
    else if (/^(village|field_|vineyard|detail_standing)/.test(o.sprite)) bin("farm", q.x, q.y).push(q);
  }
  for (const { sprite, line, open } of GROVES) { // Saat für den dichten Wald, je Feld ein Punkt. late: steht nicht selbst da
    const S = 6, [xs, ys] = [0, 1].map((k) => line.map((p) => p[k]));
    for (let y = Math.min(...ys); y < Math.max(...ys); y += S) for (let x = Math.min(...xs); x < Math.max(...xs); x += S) {
      const h = hashXY(x, y, 0x6d1), u = x + ((h & 255) / 255) * S, v = y + (((h >>> 8) & 255) / 255) * S;
      if (within(line, u, v) && !wet(u, v) && !open.some(([a, b, r]) => Math.hypot(u - a, v - b) < r)) bin("tree", u, v).push({ x: u, y: v, sprite, h: 6, late: true });
    }
  }
  let pelennor = null;
  const rows = new Map(), rowAt = (x, y) => { const k = Math.floor(x / 5) * 4096 + Math.floor(y / 5); let r = rows.get(k); if (r === undefined) { if (rows.size > 60000) rows.clear(); rows.set(k, r = rowOf(x, y)); } return r; };

  /** Alles, was in Kachel (i, j) der Stufe level steht: eine Liste je Modell, nach dem Erscheinen geordnet. */
  function plant(level, i, j) {
    const { size, from: first, to: last } = TILES[level], x0 = i * size, y0 = j * size, x1 = x0 + size, y1 = y0 + size, out = KINDS.map(() => []);
    const RX = x0 - PAD, RY = y0 - PAD, N = (size + PAD * 2) / STEP, full = new Uint8Array(N * N);
    const each = (x, y, rx, ry, f) => { const a = Math.max(0, Math.floor((x - rx - RX) / STEP)), b = Math.min(N - 1, Math.floor((x + rx - RX) / STEP)), d = Math.min(N - 1, Math.floor((y + ry - RY) / STEP)); for (let v = Math.max(0, Math.floor((y - ry - RY) / STEP)); v <= d; v++) for (let u = a; u <= b; u++) { const p = (RX + (u + 0.5) * STEP - x) / rx, q = (RY + (v + 0.5) * STEP - y) / ry; if (p * p + q * q <= 1 && f(v * N + u) === false) return false; } return true; };
    const block = (x, y, r, ry = r) => each(x, y, r, ry, (k) => { full[k] = 1; });
    const open = (x, y) => { const h = lift(x, y); return h < 6 && !wet(x, y) && (h < 0.1 || Math.abs(lift(x + 1.5, y) - lift(x - 1.5, y)) + Math.abs(lift(x, y + 1.5) - lift(x, y - 1.5)) < 1.7); };
    const free = (x, y, r) => each(x, y, Math.max(r, STEP), Math.max(r, STEP), (k) => full[k] === 0) && open(x, y) && (r < 0.3 || open(x - r, y) && open(x + r, y) && open(x, y - r) && open(x, y + r)) && edgeOf(x, y) >= 1;
    for (const [[ax, ay], [bx, by], r] of near("way", RX, RY, x1 + PAD, y1 + PAD)) { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.4) || 1; for (let k = 0; k <= n; k++) block(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, r); }
    for (const [x, y, rx, ry] of near("keep", RX - 24, RY - 24, x1 + PAD + 24, y1 + PAD + 24)) block(x, y, rx, ry);

    let rng = null;
    const put = (kind, x, y, scale, { rot = rng() * 6.283, hue = rng(), from = 0, long = 1 } = {}) => {
      const seed = rng();
      if (from < first || from >= last || x < x0 || x >= x1 || y < y0 || y >= y1) return;
      const z = Math.max(0, rise(x, y));
      out[K[kind]].push([x, y, z < 0.05 ? 0 : z, scale, rot, hue, from, seed, long, rowAt(x, y)]);
    };
    const tree = (kind, x, y, scale, opt) => { if (!free(x, y, 0.2)) return false; block(x, y, scale * 0.2); put(kind, x, y, scale, opt); return true; };
    const works = (land) => makeFarm({ put, free, block, lift, rng, tree, land });

    // Dörfer und Felder der Karte: an ihrem Platz, im Maß der Städte und gebaut wie bei diesem Volk
    const settled = [...near("farm", RX - 6, RY - 6, x1 + PAD + 6, y1 + PAD + 6)].filter((o) => edgeOf(o.x, o.y) >= 1).sort((a, b) => a.y - b.y || a.x - b.x);
    for (const o of settled) {
      rng = mulberry32(hashXY(o.x, o.y, 0x41c7));
      if (/^detail_standing/.test(o.sprite)) { if (free(o.x, o.y, 0.9)) { put("stones", o.x, o.y, 1.1, { from: 0 }); block(o.x, o.y, 1.6); } continue; }
      const land = homeOf(o.sprite, nameOf(o.x, o.y)), { field, farm } = works(land);
      if (/^village/.test(o.sprite)) {
        const want = 7 + Math.floor(rng() * 6);
        for (let k = 0, n = 0; k < 60 && n < want; k++) {
          const r = 0.4 + Math.sqrt(rng()) * 4, q = rng() * 6.283, x = o.x + Math.cos(q) * r, y = o.y + Math.sin(q) * r * 0.85;
          if (!free(x, y, 0.75)) continue;
          put(land.barn && n % 4 === 3 ? land.barn : land.home, x, y, (land.big ?? 0.95) + rng() * 0.2, { rot: land.front ? (rng() - 0.5) * 1.3 : undefined, from: n < 3 ? 0 : 3 + rng() * 3 });
          block(x, y, 0.85); n++;
        }
        for (let k = 0; k < land.trees; k++) { const q = rng() * 6.283, r = 1.5 + rng() * 4; tree(rng() < 0.4 ? land.tall : land.tree, o.x + Math.cos(q) * r, o.y + Math.sin(q) * r, 1.15 + rng() * 0.5, { from: k < 2 ? 0 : 5 }); }
      } else farm(o.x, o.y, true);
      if (land.sides) for (let k = 0, q = rng() * 6.283; k < land.sides + 2; k++, q += 1.0 + rng() * 0.3) field(o.x + Math.cos(q) * 6.6, o.y + Math.sin(q) * 5.8, 2.6 + rng() * 0.9, 1.7 + rng() * 0.6, q + 1.571 + (rng() - 0.5) * 0.3, rng() < land.orchard * 0.4);
    }
    // Einzelhöfe, je Gegend verschieden dicht
    for (let b = Math.floor((RX + 4) / FARM_CELL); b * FARM_CELL < x1 + PAD; b++) for (let c = Math.floor((RY + 4) / FARM_CELL); c * FARM_CELL < y1 + PAD; c++) {
      rng = mulberry32(hashXY(b, c, 0x5e11));
      const dice = rng(), x = (b + 0.3 + rng() * 0.4) * FARM_CELL, y = (c + 0.3 + rng() * 0.4) * FARM_CELL;
      if (dice > 0.8 || x < RX + 5 || y < RY + 5 || x > x1 + PAD - 5 || y > y1 + PAD - 5) continue;
      const land = landOf(nameOf(x, y));
      if (!land.farms || dice > land.farms * (0.5 + patch(x, y, 60, 11)) || !free(x, y, 1) || lift(x, y) > 0.9 || bog(x, y) > 0.12 || barren(x, y) === "dry" || settled.some((o) => Math.hypot(o.x - x, o.y - y) < 12)) continue;
      works(land).farm(x, y, dice < land.farms * 0.7);
    }

    // Wälder
    const wood = [...near("tree", x0 - 16, y0 - 16, x1 + 16, y1 + 16)], beds = new Map();
    for (const t of wood) { const k = Math.floor(t.x / 16) * 4096 + Math.floor(t.y / 16); (beds.get(k) ?? beds.set(k, []).get(k)).push(t); }
    for (const t of wood) if (!t.late) { rng = mulberry32(hashXY(t.x, t.y, 0x7a3)); if (t.x >= x0 && t.x < x1 && t.y >= y0 && t.y < y1 && free(t.x, t.y, 0.3)) { const [kind, tall] = treeOf(t.sprite, rng, 0.5, DRY_WOOD.has(nameOf(t.x, t.y))); put(kind, t.x, t.y, tall * (1.25 + rng() * 0.35), { from: 0 }); block(t.x, t.y, 0.45); } }
    const G = 1.5;
    if (wood.length) for (let b = Math.floor(x0 / G); b * G < x1; b++) for (let c = Math.floor(y0 / G); c * G < y1; c++) {
      const h = hashXY(b, c, 0x1b7), u = (h & 1023) / 1023, from = Math.max(2.4, THICK * u ** 0.7);
      if (from < first || from >= last) continue;
      const x = (b + 0.1 + (((h >>> 10) & 255) / 255) * 0.8) * G, y = (c + 0.1 + (((h >>> 18) & 255) / 255) * 0.8) * G;
      let best = null, d = 16, count = 0;
      for (let q = Math.floor((x - 14) / 16); q <= Math.floor((x + 14) / 16); q++) for (let w = Math.floor((y - 14) / 16); w <= Math.floor((y + 14) / 16); w++) for (const t of beds.get(q * 4096 + w) ?? []) { const e = Math.hypot(t.x - x, t.y - y); if (e < 14) count++; if (e < d) { d = e; best = t; } }
      if (!best) continue;
      const p = patch(x, y, 11, 1) * 0.6 + patch(x, y, 4, 2) * 0.4;
      if (count < 4 ? d > 0.7 + p * 2 : d > 3.6 + p * 5 || p < (DEEP_WOOD.test(best.sprite) ? (best.late && /mallorn/.test(best.sprite) ? 0.1 : 0.2) : 0.3)) continue; // allein stehende Bäume bekommen nur ein paar Nachbarn
      if (!free(x, y, 0.25)) continue;
      if (best.late && (wet(x - 1.4, y) || wet(x + 1.4, y) || wet(x, y - 1.3) || wet(x, y - 2.5) || wet(x, y + 1.3))) continue; // im geschlossenen Wald bleibt das Ufer frei, sonst verschwinden die Bäche unter den Kronen
      rng = mulberry32(h);
      const deep = count < 4 ? 0.3 : Math.min(1, count / 9) * Math.min(1, (p - 0.2) * 2.5), [kind, tall] = treeOf(best.sprite, rng, deep, DRY_WOOD.has(nameOf(best.x, best.y)));
      if (/ancient/.test(best.sprite) && u > 0.72) { // Unterholz im alten Wald: gestürzte Stämme, tote Bäume, Farn und Büsche
        const what = rng();
        if (what < 0.5) { put(what < 0.09 ? "log" : what < 0.13 ? "dead" : what < 0.32 ? "bush" : "tuft", x, y, what < 0.09 ? 1.3 + rng() : what < 0.13 ? 1.5 : 0.45 + rng() * 0.4, { from: from + 2 }); continue; }
      }
      // Am Rand Jungwuchs, innen hohe Kronen, dazwischen Gruppen alter und junger Bäume: So wölbt sich der Wald
      const stand = 0.82 + 0.42 * patch(x, y, 9, 3), old = rng();
      put(kind, x, y, tall * (0.55 + 0.42 * deep + rng() * 0.3 + (old > 0.93 ? 0.35 : 0)) * stand, { from, hue: Math.min(1, rng() * 0.6 + p * 0.4) });
    }
    // Moor: tote Stämme stehen und liegen im Wasser, an den Rändern Büsche und hohes Gras
    for (let b = Math.floor(x0 / 2.6); b * 2.6 < x1; b++) for (let c = Math.floor(y0 / 2.6); c * 2.6 < y1; c++) {
      const h = hashXY(b, c, 0x3b9), x = (b + (h & 255) / 255) * 2.6, y = (c + ((h >>> 8) & 255) / 255) * 2.6, w = bog(x, y);
      if (w < 0.08 || !free(x, y, 0.2)) continue;
      rng = mulberry32(h);
      const dice = rng(), group = patch(x, y, 12, 21);
      if (w > 0.4 && dice < 0.42 * group) put("dead", x, y, 0.7 + rng() * 0.9, { from: 2.4 + rng() * 5 });
      else if (w > 0.3 && dice < 0.12) put("log", x, y, 0.8 + rng() * 0.8, { from: 5 + rng() * 5 });
      else if (dice > 0.45) for (let k = 0; k < 3; k++) put("tuft", x + (rng() - 0.5) * 1.6, y + (rng() - 0.5) * 1.6, 0.4 + rng() * 0.35, { from: 6 + rng() * 7 });
      else if (w < 0.5 && dice < 0.22) put("bush", x, y, 0.35 + rng() * 0.3, { from: 5 + rng() * 6 });
    }
    // Unterholz, Gras und Felsen
    if (level) for (let b = Math.floor(x0 / 2.2); b * 2.2 < x1; b++) for (let c = Math.floor(y0 / 2.2); c * 2.2 < y1; c++) {
      const h = hashXY(b, c, 0x99d), x = (b + ((h & 255) / 255)) * 2.2, y = (c + (((h >>> 8) & 255) / 255)) * 2.2, dice = ((h >>> 16) & 1023) / 1023;
      if (dice > 0.62 || !free(x, y, 0.2)) continue;
      rng = mulberry32(h);
      const z = lift(x, y), land = landOf(nameOf(x, y)), waste = barren(x, y), stony = z > 0.25 ? 0.4 : land.rocks;
      if (rng() < stony * (0.3 + patch(x, y, 13, 7))) { const big = rng() ** 3, tall = rng() < 0.3; put(tall ? "boulder" : "rock", x, y, (0.24 + big * 0.7) * (tall ? 0.8 : 1), { from: big > 0.4 ? 5 : 7 + rng() * 7 }); block(x, y, 0.3 + big * 0.5); }
      else if (waste) continue;
      else if (dice < land.bushes && patch(x, y, 11, 8) > 0.42) put("bush", x, y, 0.3 + rng() * 0.25, { from: 7 + rng() * 7 });
      else if (rng() < land.grass && z < 1.5 && patch(x, y, 7, 9) > 0.36) put("tuft", x, y, 0.3 + rng() * 0.22, { from: 9 + rng() * 9 });
    }

    for (const o of built) if (o.from >= first && o.from < last && o.x >= x0 && o.x < x1 && o.y >= y0 && o.y < y1) out[K[o.kind]].push([o.x, o.y, o.z ?? Math.max(0, rise(o.x, o.y)), o.size, o.rot, o.hue, o.from, 0.5, o.long, rowAt(o.x, o.y)]);
    for (const o of relics) if (o.x >= x0 && o.x < x1 && o.y >= y0 && o.y < y1) { rng = mulberry32(hashXY(o.x, o.y, 0x2e1c)); put(o.kind, o.x, o.y, o.size, /^barrow/.test(o.kind) ? { rot: (rng() - 0.5) * 0.5, hue: 1 } : { rot: (rng() - 0.5) * 1.6 }); }

    // Was der eigene Plan des Pelennor hier vorsieht
    if (Math.abs((x0 + x1) / 2 - FIELD.at[0]) < FIELD.r[0] + size / 2 && Math.abs((y0 + y1) / 2 - FIELD.at[1]) < FIELD.r[1] + size / 2) {
      pelennor ??= plantPelennor({ ...env, rowOf: rowAt, replaced: replaced.filter((o) => !relicOf(o.sprite) && edgeOf(o.x, o.ground ?? o.y) < 1) });
      pelennor.forEach((l, k) => { for (let o = 0; o < l.length; o += PER) if (l[o] >= x0 && l[o] < x1 && l[o + 1] >= y0 && l[o + 1] < y1 && l[o + 6] >= first && l[o + 6] < last && !relics.some((r) => Math.hypot(l[o] - r.x, l[o + 1] - r.y) < 3)) out[k].push(l.slice(o, o + PER)); });
    }
    const counts = out.map((l) => l.length), data = new Float32Array(counts.reduce((a, b) => a + b, 0) * PER);
    let o = 0;
    for (const l of out) for (const v of l.sort((a, b) => a[6] - b[6])) { data.set(v, o); o += PER; }
    return { counts, data };
  }

  /** Waldboden: wo geschlossener Wald steht, je 4 Daten-Pixel 0 bis 255. Dieselbe Regel wie oben bei den Wäldern. */
  plant.floor = () => {
    const S = 4, w = 2048, h = 1408, out = new Uint8Array(w * h), done = new Uint8Array(w * h);
    const all = [...bins].filter(([k]) => k.startsWith("tree")).flatMap(([, l]) => l);
    for (const t of all) for (let b = Math.floor((t.y - 8.6) / S); b <= (t.y + 8.6) / S; b++) for (let a = Math.floor((t.x - 8.6) / S); a <= (t.x + 8.6) / S; a++) {
      const o = b * w + a, x = (a + 0.5) * S, y = (b + 0.5) * S;
      if (a < 0 || b < 0 || a >= w || b >= h || done[o]) continue;
      done[o] = 1;
      let d = 99, count = 0, best = null;
      for (const q of near("tree", x - 14, y - 14, x + 14, y + 14)) { const e = Math.hypot(q.x - x, q.y - y); if (e < 14) count++; if (e < d) { d = e; best = q; } }
      const p = patch(x, y, 11, 1) * 0.6 + patch(x, y, 4, 2) * 0.4;
      if (count < 4 || d > 3.6 + p * 5 || p < 0.24 || lift(x, y) > 5 || wet(x, y) || edgeOf(x, y) < 1) continue;
      if ([...near("keep", x - 24, y - 24, x + 24, y + 24)].some(([u, v, rx, ry]) => Math.hypot((x - u) / rx, (y - v) / ry) < 1)) continue;
      out[o] = /mallorn/.test(best.sprite) ? 105 : /mirkwood/.test(best.sprite) ? 88 : Math.min(255, 130 + count * 14);
    }
    const soft = new Uint8Array(w * h);
    for (let b = 1; b < h - 1; b++) for (let a = 1; a < w - 1; a++) { const o = b * w + a; if (done[o] || done[o - 1] || done[o + 1] || done[o - w] || done[o + w]) soft[o] = (4 * out[o] + 2 * (out[o - 1] + out[o + 1] + out[o - w] + out[o + w]) + out[o - w - 1] + out[o - w + 1] + out[o + w - 1] + out[o + w + 1]) / 16; }
    return soft;
  };
  return plant;
}

/** Modell und Höhe zu einem gezeichneten Baum. deep: wie tief im Wald, 0 bis 1. */
function treeOf(sprite, rng, deep, dry = false) {
  const dice = rng();
  if (dry && /leaf/.test(sprite)) return dice < 0.7 ? ["acacia", 1.15] : dice < 0.8 ? ["palm", 1.2] : ["oak", 0.95];
  if (/pine_snow/.test(sprite)) return ["spruce", 1.35];
  if (/pine/.test(sprite)) return dice < 0.1 ? ["oak", 1.05] : ["pine", 1.45];
  if (/mirkwood/.test(sprite)) return dice < 0.22 ? ["pine", 1.8] : dice < 0.28 ? ["dead", 1.3] : ["mirk", 1.5 + 0.3 * deep];
  if (/mallorn_flet/.test(sprite)) return ["flet", 3.3];
  if (/mallorn/.test(sprite)) return dice < 0.06 ? ["flet", 3.2] : dice < 0.26 ? ["oak", 1.2] : ["mallorn", 2.5 + 0.5 * deep];
  if (/ancient|gnarled/.test(sprite)) return dice < 0.16 ? ["oak", 1.7] : dice < 0.22 ? ["pine", 2.3] : dice < 0.24 ? ["dead", 1.8] : dice < 0.4 ? ["elder", 2.5 + 0.7 * deep] : ["ancient", 1.9 + 0.6 * deep];
  if (/jungle/.test(sprite)) return dice < 0.22 ? ["palm", 1.3] : ["jungle", 1.5 + 0.3 * deep];
  if (/dead/.test(sprite)) return ["dead", 1.2];
  return dice < 0.1 ? ["poplar", 1.45] : ["oak", 1.2];
}
