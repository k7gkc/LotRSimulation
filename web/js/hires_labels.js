/**
 * Fester Platz für jede Schrift (hires_labels.js, läuft in hires_worker.js): Alle Zeichnungen, Wege und
 * Gewässer kommen in ein grobes Raster. Jeder Name bekommt den Platz, an dem er am wenigsten verdeckt.
 * Der Platz gilt für alle Zoomstufen, damit beim Zoomen nichts springt. Gezeichnet wird in overlay_fx.js.
 *
 * Städte    neben ihrer wirklich gezeichneten Fläche: darunter, darüber, rechts oder links
 * Flüsse    auf dem Lauf aus river_names.js, im breiten Strom auf dem Wasser, sonst daneben
 * Meere     nur auf Wasser
 * Übrige    im Umkreis ihres Punktes aus world_data.json
 */

import { DATA_H, DATA_W } from "./proj.js";
import { RIVERS } from "./river_names.js";

const CELL = 3; // Rastermaß in Daten-Pixeln
const W = Math.ceil(DATA_W / CELL), H = Math.ceil(DATA_H / CELL);
const PX_PER_K = 0.53; // Bildpunkte je Daten-Pixel bei Kartenzoom 1
const ZOOMS = [1.6, 3, 5, 9]; // hier wird geprüft, wie viel ein Name verdeckt
const LETTER = 0.5; // mittlere Buchstabenbreite im Verhältnis zur Schriftgröße
/** Wie schlimm es ist, etwas zu verdecken. */
const WEIGHT = { place: 90, detail: 60, small: 60, road: 30, water: 60, tree: 18, mountain: 24, ground: 5 };
const RADIUS = { reich: 60, region: 60, wald: 25, gebirge: 10, meer: 90, tal: 20, notiz: 26, subregion: 40 };
/** Bessere Ausgangspunkte als in world_data.json: x, y, dazu bei Bedarf die Neigung in Grad und wie weit der Name rücken darf. */
const HOME = { "Mückenwassermoore": [3266, 1018, -12, 3], Ithilien: [4152, 1978], Pelennor: [4113, 1880], "Rammas Echor": [4120.9, 1875, 84, 1.5], "Emyn Muil": [4080, 1582, -14], Fangorn: [3640, 1540, -12], "Totensümpfe": [4172, 1592, 14], Orocarni: [6318, 1436, 55], "Weißes Gebirge": [3872, 1808, 20], "Ered Lithui (Aschengebirge)": [4560, 1748], "Ephel Dúath (Schattengebirge)": [4236, 2050] };
const HOME_RADIUS = 10;
const CLOSE_RADIUS = 22; // Namen, die erst spät erscheinen, meinen eine kleine Gegend
const REPEAT = 420; // Bildpunkte zwischen zwei gleichen Flussnamen

/** Raster mit schneller Mittelwert-Abfrage für Kästen. */
class Cover {
  constructor() { this.cells = new Uint8Array(W * H); this.sum = null; }
  paint(x0, y0, x1, y1, w) {
    const cx1 = Math.min(W - 1, Math.floor(x1 / CELL)), cy1 = Math.min(H - 1, Math.floor(y1 / CELL));
    for (let y = Math.max(0, Math.floor(y0 / CELL)); y <= cy1; y++) {
      for (let x = Math.max(0, Math.floor(x0 / CELL)); x <= cx1; x++) if (this.cells[y * W + x] < w) this.cells[y * W + x] = w;
    }
  }
  close() {
    this.sum = new Int32Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) {
      let row = 0;
      for (let x = 0; x < W; x++) { row += this.cells[y * W + x]; this.sum[(y + 1) * (W + 1) + x + 1] = this.sum[y * (W + 1) + x + 1] + row; }
    }
    this.cells = null;
    return this;
  }
  mean([x0, y0, x1, y1]) {
    const a = Math.max(0, Math.min(W - 1, Math.floor(x0 / CELL))), b = Math.max(0, Math.min(H - 1, Math.floor(y0 / CELL)));
    const c = Math.max(a + 1, Math.min(W, Math.ceil(x1 / CELL))), d = Math.max(b + 1, Math.min(H, Math.ceil(y1 / CELL)));
    const s = this.sum, n = W + 1;
    return (s[d * n + c] - s[b * n + c] - s[d * n + a] + s[b * n + a]) / ((c - a) * (d - b));
  }
}

function paintObjects(all, hard, objects, places, ways) {
  for (const o of objects) {
    if (o.draw && o.props) continue; // benannte Orte kommen unten dazu
    if (o.sprite === "schiff") { for (const g of [all, hard]) g.paint(o.x - 7, o.y - 7, o.x + 7, o.y + 2, WEIGHT.small); continue; }
    if (o.d) {
      const s = o.scale, half = (o.d.half ?? 3) * s, w = o.sprite === "entdeckung" ? WEIGHT.detail : WEIGHT.ground;
      all.paint(o.x - half, o.y - (o.d.up ?? 3) * s, o.x + half, o.y + (o.d.down ?? 0) * s, w);
      if (w === WEIGHT.detail) hard.paint(o.x - half, o.y - (o.d.up ?? 3) * s, o.x + half, o.y, w);
      continue;
    }
    if (!o.w) continue;
    const kind = /^(mtn_|detail_alpine)/.test(o.sprite) ? "mountain" : /tree/.test(o.sprite) ? "tree" : /^(village|ruin|elven|barrow|orc_camp|angmar|detail_|mordor_)/.test(o.sprite) ? "small" : "ground";
    const hw = o.w * (kind === "tree" ? 0.25 : 0.42), hh = o.h * 0.42;
    all.paint(o.x - hw, o.y - hh, o.x + hw, o.y + hh, WEIGHT[kind]);
    if (kind === "small") hard.paint(o.x - hw, o.y - hh, o.x + hw, o.y + hh, WEIGHT.small);
  }
  for (const [x0, y0, x1, y1] of places) for (const g of [all, hard]) g.paint(x0, y0, x1, y1, WEIGHT.place);
  for (const { pts } of ways) for (const [x, y] of pts) all.paint(x - 1, y - 1, x + 1, y + 1, WEIGHT.road);
}

/** Schriftgröße wie in overlay_fx.js, ohne deren Feinheiten. */
const sizeAt = (lb, k) => Math.max(10, Math.min({ reich: 34, meer: 32, subregion: 15, fluss: 13, tal: 12, notiz: 11 }[lb.typ] ?? 20, lb.size * (0.68 + Math.min(k, 2.2) * 0.2)));
/** Kästen entlang eines schrägen Namens um (x, y). */
function textBoxes(x, y, w, h, angle) {
  const c = Math.cos(angle), s = Math.sin(angle), n = Math.abs(s) > 0.15 ? Math.min(7, Math.max(1, Math.round(w / h / 1.5))) : 1;
  const hw = ((w / n) * Math.abs(c) + h * Math.abs(s)) / 2, hh = ((w / n) * Math.abs(s) + h * Math.abs(c)) / 2;
  return Array.from({ length: n }, (_, i) => { const t = ((i + 0.5) / n - 0.5) * w; return [x + t * c - hw, y + t * s - hh, x + t * c + hw, y + t * s + hh]; });
}
const hits = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/** Namen, deren Seite feststeht, weil ringsum überall Gebirge ist. */
const FIXED_SIDE = { Schicksalsberg: "bottom", Wetterspitze: "bottom", "Barad-dûr": "bottom", "Cirith Ungol": "bottom", Caradhras: "top", Archet: "top", "Schlucht (Breeland)": "bottom" };

export function placeLabels({ labels, cities, objects, places, frames, ways, ground }) {
  const all = new Cover(), hard = new Cover(), land = new Cover();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const wet = ground((x + 0.5) * CELL, (y + 0.5) * CELL);
      if (wet === 1 || wet === 2) all.cells[y * W + x] = WEIGHT.water; else land.cells[y * W + x] = WEIGHT.place;
    }
  }
  paintObjects(all, hard, objects, places, ways);
  for (const g of [all, hard, land]) g.close();

  const taken = ZOOMS.map(() => []); // schon vergebene Schriftkästen je Zoomstufe
  const crowd = (i, boxes) => (taken[i].some((t) => boxes.some((b) => hits(t, b))) ? 60 : 0);
  const cost = (g, i, boxes) => { let m = 0; for (const b of boxes) m += g.mean(b); return m / boxes.length + crowd(i, boxes); };
  const keep = (boxesAt, zooms) => zooms.forEach((i) => taken[i].push(...boxesAt(i)));
  const zoomsOf = (min, max) => { const z = ZOOMS.map((_, i) => i).filter((i) => ZOOMS[i] >= min && ZOOMS[i] <= max); return z.length ? z : [min > ZOOMS[3] ? 3 : 0]; };
  const best = (list, score) => list.reduce((a, c) => { const v = score(c); return !a || v < a.v ? { v, c } : a; }, null)?.c;

  // Städte: die Seite, an der nichts Wichtiges steht
  const citySpots = {};
  for (const c of [...cities].sort((a, b) => a.tier - b.tier)) {
    const key = c.key ?? c.name_de, art = frames[key]; // links, oben, rechts, unten, Mitte
    if (!art) continue;
    const text = c.name_de, home = c.label_pos === "top" ? "top" : "bottom", zooms = zoomsOf(c.tier <= 2 ? 1.6 : 3, 99);
    const boxesAt = (side) => (i) => {
      const px = ZOOMS[i] * PX_PER_K, h = 13 / px, w = (text.length * 13 * LETTER) / px, gap = 3 / px;
      const x = side === "left" ? art[0] - gap - w / 2 : side === "right" ? art[2] + gap + w / 2 : art[4];
      const y = side === "top" ? art[1] - gap - h / 2 : side === "bottom" ? art[3] + gap + h / 2 : art[1] * 0.35 + art[3] * 0.65;
      return [[c.x + x - w / 2, c.y + y - h / 2, c.x + x + w / 2, c.y + y + h / 2]];
    };
    const sides = art[2] > art[0] ? ["bottom", "top", "right", "left"] : ["bottom", "top"];
    const side = FIXED_SIDE[key] ?? (c.kind === "beacon_peak" ? "bottom" : null) ?? best(sides, (s) => zooms.reduce((v, i) => v + cost(all, i, boxesAt(s)(i)), 0) / zooms.length + (s === home ? 0 : s === "top" || s === "bottom" ? 10 : 24));
    citySpots[key] = side;
    keep(boxesAt(side), zooms);
  }

  // Flüsse: gerade Stücke des Laufs, Schrift auf dem Strom oder am Ufer
  const rivers = {};
  for (const lb of labels.filter((l) => l.typ === "fluss" && RIVERS[l.text])) {
    if (rivers[lb.text]) continue;
    const pts = resample(RIVERS[lb.text]), zooms = zoomsOf(lb.min_zoom ?? 0, 99), found = [];
    const spotCost = (at, side) => {
      let sum = 0, minK = 99;
      const wide = widthAt(pts, at, ground);
      for (const i of [...zooms].reverse()) {
        const px = ZOOMS[i] * PX_PER_K, sz = sizeAt(lb, ZOOMS[i]), reach = Math.round((lb.text.length * sz * (LETTER + 0.06)) / px / 2 / PITCH);
        if (at - reach < 0 || at + reach >= pts.length) break;
        const bend = turning(pts, at, reach);
        if (bend > 1.3) break;
        const onWater = wide * 2 * px > sz * 1.5, off = onWater ? 0 : wide + (sz * 0.8) / px, boxes = [];
        for (let j = -reach; j <= reach; j += Math.max(1, Math.round(sz / px / PITCH))) {
          const [x, y, nx, ny] = normalAt(pts, at + j), h = (sz * 0.5) / px, up = ny > 0 ? -side : side;
          boxes.push([x + nx * off * up - h, y + ny * off * up - h, x + nx * off * up + h, y + ny * off * up + h]);
        }
        sum += cost(onWater ? hard : all, i, boxes) + bend * 14;
        minK = ZOOMS[i];
      }
      const v = minK > 90 ? Infinity : sum / zooms.filter((i) => ZOOMS[i] >= minK).length + (minK > ZOOMS[zooms[0]] ? 6 : 0) - Math.min(12, wide * 2) + (side < 0 ? 2 : 0);
      return { v, minK };
    };
    const list = [];
    for (let at = 4; at < pts.length - 4; at += 2) for (const side of [1, -1]) { const { v, minK } = spotCost(at, side); if (v < Infinity) list.push({ at, side, v, minK }); }
    list.sort((a, b) => a.v - b.v);
    for (const s of list) {
      if (s.v > list[0].v + 25 || found.length > 7) break;
      if (found.every((f) => Math.abs(f.at - s.at) * PITCH > 110)) found.push({ ...s, wide: widthAt(pts, s.at, ground) });
    }
    // Der beste Platz kommt zuerst, die übrigen erscheinen, sobald am Bildschirm genug Abstand ist
    rivers[lb.text] = { pts, spots: found.map((s, n) => ({ at: s.at, side: s.side, wide: s.wide, minPx: Math.max(s.minK > ZOOMS[zooms[0]] ? s.minK * PX_PER_K * 0.8 : 0, ...found.slice(0, n).map((f) => REPEAT / Math.hypot(pts[f.at][0] - pts[s.at][0], pts[f.at][1] - pts[s.at][1]))) })) };
    for (const s of found) for (const i of zooms) { const [x, y] = pts[s.at], r = 20 / (ZOOMS[i] * PX_PER_K); taken[i].push([x - r, y - r, x + r, y + r]); }
  }

  // Länder, Gegenden, Meere: im Umkreis des Punktes
  const spots = labels.map(() => null);
  const order = labels.map((lb, i) => ({ lb, i })).filter(({ lb }) => lb.typ !== "fluss").sort((a, b) => b.lb.size - a.lb.size);
  for (const { lb: given, i: index } of order) {
    const lb = HOME[given.text] ? { ...given, x: HOME[given.text][0], y: HOME[given.text][1], angle: HOME[given.text][2] ?? given.angle } : given;
    const small = lb.typ === "meer" && lb.size <= 22; // kleine Buchten: Der Name passt erst näher dran hinein
    const zooms = zoomsOf(small ? 3 : lb.min_zoom ?? 0, lb.max_zoom ?? 99), g = lb.typ === "meer" ? land : /gebirge|wald|reich/.test(lb.typ) ? hard : all;
    const R = lb !== given ? (HOME[given.text]?.[3] ?? HOME_RADIUS) : (lb.min_zoom ?? 0) >= 2 ? Math.min(CLOSE_RADIUS, RADIUS[lb.typ] ?? 40) : RADIUS[lb.typ] ?? 40, step = Math.max(4, R / 12);
    const angle = ((lb.angle ?? 0) * Math.PI) / 180;
    const boxesAt = ([dx, dy]) => (i) => {
      const px = ZOOMS[i] * PX_PER_K, sz = sizeAt(lb, ZOOMS[i]);
      return textBoxes(lb.x + dx, lb.y + dy, (lb.text.length * sz * (LETTER + (lb.typ === "reich" ? 0.25 : 0.02))) / px, (sz * 1.2 + Math.abs(lb.curve ?? 0)) / px, angle);
    };
    const list = [];
    for (let dx = -R; dx <= R; dx += step) for (let dy = -R; dy <= R; dy += step) if (Math.hypot(dx, dy) <= R + 0.1) list.push([dx, dy]);
    list.push([0, 0]);
    const at = best(list, (q) => zooms.reduce((v, i) => v + cost(g, i, boxesAt(q)(i)), 0) / zooms.length + (Math.hypot(...q) / R) * 12);
    spots[index] = [lb.x + at[0], lb.y + at[1], lb.angle ?? 0];
    keep(boxesAt(at), zooms);
  }
  return { cities: citySpots, rivers, spots };
}

// --- Flussläufe ---
const PITCH = 4; // Abstand der Stützpunkte in Daten-Pixeln

function resample(line) {
  const out = [];
  let left = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i], len = Math.hypot(bx - ax, by - ay);
    for (let t = left; t < len; t += PITCH) out.push([ax + ((bx - ax) * t) / len, ay + ((by - ay) * t) / len]);
    left = (left - len) % PITCH;
    if (left < 0) left += PITCH;
  }
  return out;
}
const clampAt = (pts, i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
function normalAt(pts, i) {
  const [ax, ay] = clampAt(pts, i - 3), [bx, by] = clampAt(pts, i + 3), l = Math.hypot(bx - ax, by - ay) || 1, [x, y] = clampAt(pts, i);
  return [x, y, -(by - ay) / l, (bx - ax) / l];
}
/** Größte Richtungsänderung unter dem Namen in Bogenmaß. */
function turning(pts, at, reach) {
  let lo = 0, hi = 0, turn = 0, last = null;
  for (let j = -reach; j <= reach; j += 2) {
    const [, , nx, ny] = normalAt(pts, at + j), a = Math.atan2(ny, nx);
    if (last !== null) { turn += Math.atan2(Math.sin(a - last), Math.cos(a - last)); lo = Math.min(lo, turn); hi = Math.max(hi, turn); }
    last = a;
  }
  return hi - lo;
}
/** Halbe Breite des Flusses an dieser Stelle. */
function widthAt(pts, at, ground) {
  const all = [];
  for (let j = -6; j <= 6; j += 2) {
    const [x, y, nx, ny] = normalAt(pts, at + j);
    let w = 0;
    for (const s of [1, -1]) for (let r = 1; r < 24; r++) { const c = ground(x + nx * r * s, y + ny * r * s); if (c !== 1 && c !== 2) break; w++; }
    all.push(w / 2);
  }
  return Math.max(1, all.sort((a, b) => a - b)[2]);
}
