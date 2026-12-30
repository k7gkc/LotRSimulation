/**
 * Entdeckungen und Streu-Elemente (hires_details.js): Dinge, die erst beim Hineinzoomen erscheinen.
 * Die Zeichnungen liegen in areas/<bereich>/details.js, hier steht, wo und wann sie auf die Karte kommen.
 * Die Felder der Einträge erklärt web/js/areas/README.md.
 */

import { dataToLngLat } from "./proj.js";
import { TONE, hashXY, placeFx } from "./hires_art.js";
import { Pen } from "./hires_kit.js";
import { around, layDown, lying } from "./hires_space.js";
import { stoneAt } from "./ranges.js";
import { shoreOf } from "./shore.js";
import { bareOf } from "./solid_sites.js";

/** Kartenzoom, ab dem Stufe 1 bis 6 eingeblendet wird. */
export const STAGE_ZOOM = Object.freeze([3, 4.5, 6.5, 8.5, 11, 16]);
export const STAGE_FADE = 1.12; // voll sichtbar ab Schwelle mal diesem Wert
/** Mindestabstand der Streu-Elemente je Stufe in Daten-Pixeln, sonst wird der Ausschnitt zu voll. */
export const MIN_EVERY = Object.freeze([36, 22, 13, 8, 5, 4]);
const LATE = 2; // die ersten drei Einblend-Stufen im Shader gehören den Symbolen aus dem Export
const COVERING = /^(tree|dead_tree|bush|grass|rock|hill|detail_)/; // weicht vor einer Entdeckung mit `clear`
const LONELY = /^(mtn|village)_/; // weicht nur bei `clear: "all"`, benannte Orte bleiben immer
const VARIANTS = 6;

export const inDays = (d, day) => !d.days || (day >= d.days[0] && day < d.days[1]);

/** Zeichnet einen Eintrag in lokalen Koordinaten, (0, 0) ist die Mitte der Grundlinie. */
export function drawDetail(d, seed, v = seed % 97) {
  return around(() => {
  const pen = new Pen(seed);
  pen.shore = shoreOf(d.id);
  const stone = stoneAt(d.x, d.ground ?? d.y);
  if (stone) pen.stone = { l: TONE[stone.l], d: TONE[stone.d], hi: TONE[stone.hi] };
  if (pen.stage) pen.stage.plan = d.plan ?? 1;
  d.draw(pen, v);
  return pen;
  });
}

/** Zeichenfunktion für hires_worker.js: legt den Eintrag o.d bei (o.x, o.y) ab. */
function buildDetail(o, out) {
  const { d } = o, oblique = d.flat && (d.up ?? 0) + (d.down ?? 0) < 1.2 * (d.half ?? 0); // schräg gesehen gezeichnet: breiter als tief
  const items = oblique ? drawDetail({ ...d, draw: (p, v) => p.flat(() => d.draw(p, v)) }, o.seed, o.v) : d.flat ? lying(() => drawDetail(d, o.seed, o.v)) : drawDetail(d, o.seed, o.v);
  layDown(items, out, (sk) => o.sort * 1024 + sk, o.x, o.y, o.scale, placeFx);
}

export const detailBox = ({ x, y, scale = 1, half, up, down = 0 }) => [x - half * scale, y - up * scale, x + half * scale, y + down * scale];
const sortOf = (d, y) => Math.round(d.flat ? y : 20000 + y);

export function detailObjects(details) {
  return details.map((d) => ({
    d, x: d.x, y: d.y, seed: hashXY(d.x, d.y, 0x51ed27), scale: d.scale ?? 1, sprite: "entdeckung", tier: 0,
    late: LATE + d.stage, sort: sortOf(d, d.ground ?? d.y), draw: buildDetail,
  }));
}

/** Verdeckt ein Symbol aus dem Export eine Entdeckung mit `clear`? Dann fällt es in allen Zoomstufen weg. */
export function clearedBy(details) {
  const boxes = details.filter((d) => d.clear).map(detailBox), lonely = details.filter((d) => d.clear === "all").map(detailBox);
  const kind = (sprite) => (COVERING.test(sprite) ? boxes : LONELY.test(sprite) ? lonely : []);
  return (o) => kind(o.sprite).some(([x0, y0, x1, y1]) => o.x + o.w * 0.35 > x0 && o.x - o.w * 0.35 < x1 && o.y + o.h * 0.45 > y0 + (y1 - y0) * 0.3 && o.y - o.h * 0.4 < y1);
}

/** Bodenkarte aus export_ground.py: halbe Auflösung, 2 Bit je Punkt. 0 Land, 1 Wasser, 2 Fluss, 3 Straße. */
export async function loadGround(url) {
  const res = await fetch(url);
  if (!res.ok) return null;
  const bytes = new Uint8Array(await res.arrayBuffer());
  return (x, y) => {
    const i = (y >> 1) * 4096 + (x >> 1);
    return x < 0 || y < 0 || x >= 8192 || y >= 5632 ? 1 : (bytes[i >> 2] >> ((i & 3) * 2)) & 3;
  };
}

/** Weiches Rauschen 0 bis 1, PATCH Daten-Pixel je Zelle: So entstehen Nester und leere Stellen statt eines Rasters. */
const PATCH = 34;
function patchy(x, y, seed) {
  const u = x / PATCH, v = y / PATCH, i = Math.floor(u), j = Math.floor(v), s = (t) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j);
  const at = (q, w) => (hashXY(q, w, seed) & 1023) / 1023;
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}

/** Verteilt die Streu-Elemente. taken(x, y, rand) sagt, ob dort schon etwas steht, takenInWood dasselbe ohne die Bäume (für `wood`). */
export function scatterObjects(entries, ground, taken, takenInWood = taken) {
  const out = [], cells = new Map(), CELL = 24;
  /** Liegt in der Nähe schon ein anderes Streu-Element? Nur für Einträge mit `apart`, sonst verschöbe sich das Vorhandene. */
  const near = (x, y, w) => {
    for (let i = Math.floor((x - w - 8) / CELL); i <= (x + w + 8) / CELL; i++) for (let j = Math.floor((y - 12) / CELL); j <= (y + 12) / CELL; j++)
      for (const [qx, qy, qw, up] of cells.get(i * 100000 + j) ?? []) if (Math.abs(qx - x) < qw + w && y > qy - up && y < qy + up) return true;
    return false;
  };
  entries.forEach((d, i) => {
    const n = d.n ?? i;
    const every = Math.max(d.every * (d.apart ? 0.78 : 1), MIN_EVERY[d.stage - 1]), scale = d.scale ?? 1, want = d.on === "water" ? 1 : 0;
    const looks = Array.from({ length: d.variants ?? VARIANTS }, (_, v) => ({ d, x: 0, y: 0, seed: hashXY(v + 1, n + 1, 0x77a3), v, scale: 1, sort: 0, draw: buildDetail }));
    const seen = new Set(); // sich überschneidende Ellipsen zählen einmal
    for (const [cx, cy, rx, ry] of d.shapes) {
      for (let gx = Math.floor((cx - rx) / every); gx <= (cx + rx) / every; gx++) {
        for (let gy = Math.floor((cy - ry) / every); gy <= (cy + ry) / every; gy++) {
          const h = hashXY(gx * 7 + 3, gy * 11 + 5, 0x1f35 + n * 977), key = gx * 100000 + gy;
          const x = (gx + 0.15 + (0.7 * (h & 255)) / 255) * every, y = (gy + 0.15 + (0.7 * ((h >>> 8) & 255)) / 255) * every;
          const edge = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (seen.has(key) || edge > 1 || bareOf(x, y) || (!d.under && (1 - edge) * 2.5 < ((h >>> 16) & 255) / 255)) continue; // zum Rand hin lichter, Boden bleibt lückenlos
          const w = (d.half ?? 2) * scale;
          if (d.under ? ground(x, y) === 1 : ground(x, y) !== want || ground(x - w, y) !== want || ground(x + w, y) !== want || (d.wood ? takenInWood : taken)(x, y, w)) continue;
          if (d.apart && (patchy(x, y, 0x2b17 + n * 131) < 0.42 + 0.0008 * (h & 255) || near(x, y, w * 0.8))) continue;
          seen.add(key);
          if (!d.under) {
            const c = Math.floor(x / CELL) * 100000 + Math.floor(y / CELL);
            if (!cells.has(c)) cells.set(c, []);
            cells.get(c).push([x, y, w * 0.8, Math.min(6, (d.up ?? 3) * scale * 0.7) + 1]);
          }
          out.push({ d, x, y, scale: scale * (0.85 + (0.3 * (h >>> 24)) / 255), sprite: "streu", tier: 3, late: LATE + d.stage, sort: sortOf(d, y), look: looks[(h >>> 20) % looks.length] });
        }
      }
    }
  });
  return out;
}

/** Klickflächen mit den Texten für die Info-Karte. */
export function detailHits(details) {
  return details.map((d) => {
    const [x0, y0, x1, y1] = d.box ? d.box.map((v, i) => v + (i % 2 ? d.y : d.x)) : detailBox(d);
    const { id, area, stage, name_de, name_en, text_de, text_en, source, canon } = d;
    const [from, to] = d.days ?? [-1e6, 1e6];
    return {
      type: "Feature",
      properties: { detail: id, area, stage, name_de, name_en, text_de, text_en, source, canon, from, to },
      geometry: { type: "Polygon", coordinates: [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]].map(([a, b]) => dataToLngLat(a, b))] },
    };
  });
}
