/**
 * Wege (hires_roads.js): zeichnet Straßen und Pfade
 * im Nahzoom als Vektor: ausgefahrenes Bett mit ungleichem Rand, zwei Wagenspuren, Pflaster in den
 * alten Reichen, Grasnarbe, Steine und Meilensteine. Fußpfade sind schmale, unterbrochene Trittspuren.
 * Die Übersicht zeigt dieselben Linien dünn (map_styles.js, Ebenen "roads-*"). Der Verlauf steht in assets/karte_stil/wege.json.
 */

import { lngLatToData } from "./proj.js";
import { blob, fx, hashXY, mulberry32, ribbon, TONE as T } from "./hires_art.js";

const CHUNK = 26;      // so viele Stützpunkte hat ein Zeichenstück
const ROAD_SORT = 6000; // über Feldern (0 bis 5632), unter Brücken (7000) und allem Aufrechten (ab 20000)
/** w: Breite des Betts in Daten-Pixeln. */
const KINDS = {
  haupt: { w: 1.3 },
  neben: { w: 0.86 },
  path: { w: 0.4 },
  fort_wall: { w: 0.9 },
};
/** Ab hier (x in Daten-Pixeln) steigt der Weg von Minas Morgul als Treppe zum Pass. */
const STAIRS_FROM = 4219, VALE_SOIL = fx({ soft: true, a: 0.42 });
const A = Object.fromEntries([0.16, 0.3, 0.45, 0.6, 0.8].map((a) => [a, fx({ a })]));

/** Gepflasterte Straßen gibt es nur dort, wo Arnor und Gondor gebaut haben. */
const PAVED = /Oststraße|Grünweg|Weststraße|Ithilien|Harad-Straße|Küstenstraße/;
const DARK = /Mordor|Morgul|Saurons|Morgai/;

/** Wege aus roads.geojson. Ihre Windungen stehen dort schon fest (tools/web_export/wege.py), hier wird nichts mehr verbogen. */
export const readRoads = (features) => features.map((f) => ({
  n: f.properties.wind, props: f.properties, kind: KINDS[f.properties.kind], pts: f.geometry.coordinates.map((c) => lngLatToData(...c)),
}));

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
  const vale = /^Morgul/.test(props.name); // der fahle Weg durchs Morgultal, hinter der Stadt als Treppe
  const half = vale ? 0.62 : kind.w / 2, soil = dark ? T.ASH : T.EARTH;

  if (vale) for (let i = from; i < to; i += 5) if (pts[i][0] > 4186) out.raw((ROAD_SORT - 1) * 1024, T.MORD_M, [blob(pts[i][0], pts[i][1] + 2.5, 11, 6.5, 18, rng, 0.12)], VALE_SOIL); // toter Boden im Tal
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
    dashes(4, 9, 1, (a, b) => add(1, dark ? T.ASH : T.EARTH, side(a, b, 0.02, 0.34, 0.2), 0.8));
    dashes(2, 6, 4, (a, b) => add(2, T.INK, side(a, b, half * (rng() < 0.5 ? -1 : 1), 0.07, 0.03), 0.45));
  } else {
    const main = props.kind === "haupt";
    add(0, soil, band(from, to, half * 1.75), 0.16);
    add(1, soil, band(from, to, half * 1.35), 0.3);
    add(2, dark ? T.ASH : T.EARTH, band(from, to, half));
    add(3, vale ? T.STONE : dark ? T.MORD_M : T.SAND, band(from, to, half * 0.8), main || vale ? 0.8 : 0.6);
    if (vale) for (let i = from; i < to; i++) if (pts[i][0] > STAIRS_FROM) for (const k of [0, 0.5]) { // Stufen
      const p = (d) => { const [ax, ay] = at(i, d), [bx, by] = at(i + 1, d); return [ax + (bx - ax) * k, ay + (by - ay) * k]; };
      add(6, T.INK, ribbon([p(-half), p(half)], 0.14, 0.14), 0.8);
    }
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
