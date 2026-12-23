/**
 * Wege (hires_roads.js): macht aus den geraden Linien des Exports gewundene Straßen und Pfade und zeichnet
 * sie im Nahzoom als Vektor: ausgefahrenes Bett mit ungleichem Rand, zwei Wagenspuren, Pflaster in den
 * alten Reichen, Grasnarbe, Steine und Meilensteine. Fußpfade sind schmale, unterbrochene Trittspuren.
 * Die Übersicht zeigt dieselben Windungen als dünne Linien (map_styles.js, Ebenen "roads-*").
 */

import { dataToLngLat, lngLatToData } from "./proj.js";
import { blob, chaikin, fx, hashXY, mulberry32, ribbon, TONE as T } from "./hires_art.js";

const STEP = 1.4;      // Abstand der Stützpunkte (Daten-Pixel)
const CHUNK = 26;      // so viele Stützpunkte hat ein Zeichenstück
const ROAD_SORT = 6000; // über Feldern (0 bis 5632), unter Brücken (7000) und allem Aufrechten (ab 20000)
/** wind: Ausschlag der Windungen, w: Breite des Betts, beides in Daten-Pixeln. */
const KINDS = {
  haupt: { wind: 1.9, w: 1.3 },
  neben: { wind: 2.3, w: 0.86 },
  path: { wind: 2.6, w: 0.4 },
  fort_wall: { wind: 0, w: 0.9 },
};
/** Umwege um Orte, durch die der Export eine Straße legt: [x, y, Reichweite, Versatz x, Versatz y]. */
const DETOURS = [[4160, 1778, 24, 11, 0]]; // Henneth Annûn liegt versteckt neben der Straße
const A = Object.fromEntries([0.16, 0.3, 0.45, 0.6, 0.8].map((a) => [a, fx({ a })]));

/** Gepflasterte Straßen gibt es nur dort, wo Arnor und Gondor gebaut haben. */
const PAVED = /Oststraße|Grünweg|Weststraße|Ithilien|Harad-Straße|Küstenstraße/;
const DARK = /Mordor|Morgul|Saurons|Morgai/;

/** Glattes Rauschen entlang der Strecke, -1 bis 1. */
function waves(seed) {
  const rng = mulberry32(seed), parts = [[46, 1], [21, 0.55], [9.5, 0.22]].map(([len, k]) => [len * (0.85 + rng() * 0.3), k, rng() * 7]);
  return (s) => parts.reduce((sum, [len, k, ph]) => sum + Math.sin((s / len) * Math.PI * 2 + ph + 0.7 * Math.sin(s / (len * 1.7) + ph)) * k, 0) / 1.3;
}

/** Gleichmäßig verteilte Punkte auf einer geglätteten Linie: [x, y, Strecke]. */
function resample(pts) {
  const c = chaikin(pts, 2, false), out = [[...c[0], 0]];
  let s = 0, next = STEP;
  for (let i = 1; i < c.length; i++) {
    const [ax, ay] = c[i - 1], [bx, by] = c[i], l = Math.hypot(bx - ax, by - ay);
    while (l > 0 && next <= s + l) { const f = (next - s) / l; out.push([ax + (bx - ax) * f, ay + (by - ay) * f, next]); next += STEP; }
    s += l;
  }
  out.push([...c[c.length - 1], s]);
  return out;
}

/** Endet ein Weg an einem Ort, der ans Ufer gerückt ist, geht das letzte Stück mit. */
function follow(pts, moved) {
  const out = pts.map((q) => q.slice());
  for (const tip of [0, pts.length - 1]) {
    const m = moved.find(({ x, y }) => Math.hypot(pts[tip][0] - x, pts[tip][1] - y) < 14);
    if (!m) continue;
    pts.forEach(([x, y], i) => { const k = Math.max(0, 1 - Math.hypot(x - pts[tip][0], y - pts[tip][1]) / 30); out[i][0] += m.dx * k; out[i][1] += m.dy * k; });
  }
  return out;
}

/** Legt Windungen in die Wege. An Anfang und Ende, an Kreuzungen und Brücken bleiben sie auf ihrer Linie. */
export function windRoads(features, bridges, moved = []) {
  const lines = features.filter((f) => f.geometry.type === "LineString").map((f) => ({ f, pts: resample(follow(f.geometry.coordinates.map((c) => lngLatToData(...c)), moved)) }));
  const ends = lines.flatMap(({ pts }) => [pts[0], pts[pts.length - 1]]);
  const fixed = bridges.map((o) => [o.x, o.y]).concat(ends.map(([x, y]) => [x, y]));
  return lines.map(({ f, pts }, n) => {
    const kind = KINDS[f.properties.kind], wind = kind?.wind ?? 0, off = waves(n * 7919 + 17);
    const total = pts[pts.length - 1][2];
    const bent = pts.map(([x, y, s], i) => {
      if (!wind) return [x, y, s];
      const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1;
      let calm = Math.min(1, s / 14, (total - s) / 14);
      for (const [px, py] of fixed) calm = Math.min(calm, Math.max(0, (Math.hypot(px - x, py - y) - 5) / 12));
      const d = off(s) * wind * calm;
      const p = [x - ((by - ay) / l) * d, y + ((bx - ax) / l) * d, s];
      for (const [cx, cy, reach, dx, dy] of DETOURS) { const k = Math.exp(-(((x - cx) / reach) ** 2) - ((y - cy) / reach) ** 2); p[0] += dx * k; p[1] += dy * k; }
      return p;
    });
    return { n, props: f.properties, kind, pts: bent, feature: { ...f, geometry: { type: "LineString", coordinates: bent.map(([x, y]) => dataToLngLat(x, y)) } } };
  });
}

/** Zeichenstücke für hires_worker.js. Über offenem Wasser (Bodenkarte ground, 1) wird kein Weg gezeichnet. */
export function roadObjects(ways, ground) {
  const out = [];
  for (const w of ways) {
    if (!w.kind) continue; // Grenzen der Viertel im Auenland sind keine Wege
    const wet = (i) => ground && ground(w.pts[i][0], w.pts[i][1]) === 1, last = w.pts.length - 1;
    for (let i = 0, to; i < last; i = to) {
      to = i + 1;
      if (wet(i)) continue;
      while (to < last && to < i + CHUNK && !wet(to)) to++;
      const [x, y] = w.pts[(i + to) >> 1];
      out.push({ x, y, way: w, from: i, to, sprite: "weg", tier: 0, sort: ROAD_SORT + (w.props.kind === "haupt" ? 2 : w.props.kind === "neben" ? 1 : 0), draw: buildRoad });
    }
  }
  return out;
}

function buildRoad(o, out) {
  const { way, from, to } = o, { pts, props, kind } = way;
  const rng = mulberry32(hashXY(o.x, o.y, 0x2a61)), dark = DARK.test(props.name), paved = PAVED.test(props.name);
  const add = (l, tone, ring, a) => { if (ring.length > 2) out.raw(o.sort * 1024 + l, tone, [ring], a ? A[a] : null); };
  // Seitlicher Versatz d am Stützpunkt i. Hängt nur an der Strecke, damit die Stücke nahtlos aneinander passen.
  const normal = (i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1;
    return [-(by - ay) / l, (bx - ax) / l];
  };
  const at = (i, d) => { const [nx, ny] = normal(i), [x, y] = pts[i]; return [x + nx * d, y + ny * d]; };
  const rough = (i, side) => 1 + 0.16 * Math.sin(i * 1.9 + side * 2.1 + way.n) + 0.13 * Math.sin(i * 0.73 + side * 4 + way.n);
  const band = (a, b, half) => {
    const l = [], r = [];
    for (let i = a; i <= b; i++) { l.push(at(i, -half * rough(i, 1))); r.push(at(i, half * rough(i, 2))); }
    return l.concat(r.reverse());
  };
  const side = (a, b, d, w, w1 = w) => ribbon(Array.from({ length: b - a + 1 }, (_, k) => at(a + k, d * rough(a + k, d < 0 ? 1 : 2))), w, w1);
  /** Unterbrochener Strich: [Anfang, Ende] in Stützpunkten. */
  const dashes = (min, max, gap, visit) => { for (let i = from; i < to;) { const e = Math.min(to, i + min + Math.floor(rng() * (max - min + 1))); if (e > i) visit(i, e); i = e + Math.floor(rng() * (gap + 1)); } };
  const half = kind.w / 2, soil = dark ? T.ASH : T.EARTH;

  if (props.kind === "fort_wall") { // Mauer der Rammas: Schatten, Krone, Zinnen
    add(0, T.SHADOW, band(from, to, half * 1.5).map(([x, y]) => [x + 0.3, y + 0.4]), 0.6);
    add(1, T.INK, band(from, to, half));
    add(2, T.STONE, band(from, to, half * 0.76));
    add(3, T.STONE_L, side(from, to, -half * 0.25, half * 0.6));
    for (let i = from; i < to; i++) if (i % 2 === 0) add(4, T.INK, blob(...at(i, half * 0.45), 0.1, 0.1, 5, rng, 0.1), 0.6);
    return;
  }
  if (props.kind === "path") { // Trittspur: mal deutlich, mal vom Gras überwachsen
    add(0, soil, band(from, to, half * 1.5), 0.3);
    dashes(4, 9, 1, (a, b) => add(1, dark ? T.MORD_D : T.EARTH, side(a, b, 0.02, 0.34, 0.2), 0.8));
    dashes(2, 6, 4, (a, b) => add(2, T.INK, side(a, b, half * (rng() < 0.5 ? -1 : 1), 0.07, 0.03), 0.45));
  } else {
    const main = props.kind === "haupt";
    add(0, soil, band(from, to, half * 1.75), 0.16);
    add(1, soil, band(from, to, half * 1.35), 0.3);
    add(2, dark ? T.ASH : T.EARTH, band(from, to, half));
    add(3, dark ? T.MORD_M : T.SAND, band(from, to, half * 0.8), main ? 0.8 : 0.6);
    for (const d of [-half, half]) dashes(5, 12, main ? 1 : 3, (a, b) => add(5, T.INK, side(a, b, d, 0.12, 0.05), 0.6)); // Rand, Feder setzt ab
    if (paved) { // Reste des alten Pflasters
      for (let i = from; i < to; i++) {
        if (rng() < 0.42) continue;
        const d = (rng() - 0.5) * half * 1.25, r = 0.13 + rng() * 0.09, [x, y] = at(i, d);
        add(4, rng() < 0.6 ? T.STONE_L : T.STONE, blob(x, y, r * 1.3, r * 0.85, 5, rng, 0.18, rng() * 3), 0.8);
      }
    }
    for (const d of [-0.42, 0.42]) dashes(6, 14, 3, (a, b) => add(6, dark ? T.MORD_D : T.EARTH, side(a, b, d * half, main ? 0.13 : 0.1, 0.06), 0.8)); // Wagenspuren
    if (!dark) dashes(2, 5, 9, (a, b) => add(7, T.GRASS, side(a, b, 0, 0.12, 0.04), 0.45)); // Grasnarbe
  }
  // Wegrand: Grasbüschel, Feldsteine, selten ein Meilenstein
  for (let i = from; i < to; i++) {
    const r = rng(), s = rng() < 0.5 ? -1 : 1, [x, y] = at(i, s * (half * 1.5 + 0.2 + rng() * 0.5));
    if (r < 0.16 && !dark) for (const t of [-0.16, 0, 0.17]) add(8, t ? T.GRASS : T.LEAF_D, [[x + t - 0.05, y], [x + t * 2.1, y - 0.5 - rng() * 0.25], [x + t + 0.05, y]]);
    else if (r < 0.27) { const q = 0.13 + rng() * 0.15; add(8, T.INK, blob(x, y, q * 1.35, q, 6, rng, 0.14)); add(9, dark ? T.ROCK_D : T.STONE, blob(x - 0.02, y - 0.03, q * 1.1, q * 0.75, 6, rng, 0.14)); }
  }
  if (paved && hashXY(from, way.n, 0x51) % 3 === 0) {
    const [x, y] = at((from + to) >> 1, -half * 2 - 0.5), h = 1.25;
    add(10, T.SHADOW, blob(x + 0.35, y + 0.03, 0.65, 0.18, 8, rng, 0.05));
    add(11, T.INK, [[x - 0.33, y + 0.06], [x - 0.31, y - h], [x, y - h - 0.26], [x + 0.31, y - h], [x + 0.33, y + 0.06]]);
    add(12, T.STONE_L, [[x - 0.25, y], [x - 0.24, y - h + 0.02], [x, y - h - 0.17], [x + 0.24, y - h + 0.02], [x + 0.25, y]]);
    add(13, T.STONE, [[x + 0.06, y], [x + 0.06, y - h - 0.1], [x + 0.24, y - h + 0.02], [x + 0.25, y]]);
  }
}
