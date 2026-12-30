/**
 * Wohin das Wasser fließt (river_net.js): misst für jeden Fluss und Bach den Weg auf dem Wasser bis zum Meer oder zum
 * letzten See. Dieser Weg wird flussabwärts kürzer. Daraus wissen water_layer.js und water_look.js, wo bei einem Strich
 * vorn ist, und die Zeichnung hängt am Fluss statt am Bildschirm. Läuft in bed_worker.js.
 */

import { lngLatToData } from "./proj.js";
import { TILE } from "./water_sites.js";

export const CELL = 2, SIDE = TILE / CELL; // Seite eines Feldes in Daten-Pixeln, Felder je Kachel
const W = 4096, H = 2816, NONE = 65535, FINE = 4; // Felder der Karte, noch kein Weg, Teile je Daten-Pixel
const OPEN = 36, LAKE = 2, SEA = 1;               // offenes Meer: so weit vom Land (Drittel eines Feldes)
const keyOf = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;

/** Vielecke mit Löchern in das Raster füllen. */
function fill(mask, rings, kind) {
  const rows = new Map();
  for (const r of rings) r.forEach((p, i) => {
    const q = r[(i + 1) % r.length], [a, b] = p[1] < q[1] ? [p, q] : [q, p];
    for (let y = Math.max(0, Math.ceil(a[1] / CELL - 0.5)); y < H && (y + 0.5) * CELL < b[1]; y++) { if (!rows.has(y)) rows.set(y, []); rows.get(y).push((a[0] + ((b[0] - a[0]) * ((y + 0.5) * CELL - a[1])) / (b[1] - a[1])) / CELL); }
  });
  for (const [y, xs] of rows) { xs.sort((a, b) => a - b); for (let i = 1; i < xs.length; i += 2) mask.fill(kind, y * W + Math.max(0, Math.ceil(xs[i - 1] - 0.5)), y * W + Math.min(W, Math.ceil(xs[i] - 0.5))); }
}

/** { at(lng, lat): Weg bis zur Mündung in Daten-Pixeln, tile(i, j): Weg und Stärke der Strömung je Feld samt Rand }. */
export function riverNet(features) {
  const mask = new Uint8Array(W * H), deep = new Uint8Array(W * H), way = new Uint16Array(W * H).fill(NONE);
  for (const { properties: { kind, bitter }, geometry: { type, coordinates } } of features) if (type === "Polygon" && kind !== "bitter" && !bitter) fill(mask, coordinates.map((r) => r.map((c) => lngLatToData(...c)).slice(0, -1)), kind === "sea" ? SEA : kind === "lake" ? LAKE : 3);
  for (let o = 0; o < mask.length; o++) if (mask[o]) deep[o] = o < W || o % W === 0 ? 250 : Math.min(250, deep[o - 1] + 3, deep[o - W] + 3, deep[o - W - 1] + 4, deep[o - W + 1] + 4);
  for (let o = mask.length - W - 2; o >= 0; o--) if (mask[o]) deep[o] = Math.min(deep[o], deep[o + 1] + 3, deep[o + W] + 3, deep[o + W + 1] + 4, deep[o + W - 1] + 4);

  // Bäche: jeder Punkt ist ein Knoten, dazu die Wasserfläche, an die er stößt
  const ids = new Map(), pts = [], links = [], breadth = [];
  const node = (c, w) => { const [x, y] = lngLatToData(...c), k = keyOf(x, y); let n = ids.get(k); if (n === undefined) { ids.set(k, (n = pts.length)); pts.push([x, y]); links.push([]); breadth.push(w); } else breadth[n] = Math.max(breadth[n], w); return n; };
  for (const { properties: { kind, w }, geometry } of features) if (kind === "stream") for (const l of geometry.coordinates) l.reduce((p, c) => { const n = node(c, w); if (p >= 0 && p !== n) { const d = Math.max(1, Math.round(Math.hypot(pts[n][0] - pts[p][0], pts[n][1] - pts[p][1]) * FINE)); links[p].push(n, d); links[n].push(p, d); } return n; }, -1);
  const shoreOf = pts.map(([x, y]) => { const u = Math.floor(x / CELL), v = Math.floor(y / CELL); for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const o = (v + j) * W + u + i; if (mask[o]) return o; } return -1; });
  const landing = new Map(); shoreOf.forEach((o, n) => { if (o >= 0) { if (!landing.has(o)) landing.set(o, []); landing.get(o).push(n); } });
  const far = new Uint16Array(pts.length).fill(NONE), M = W * H, steps = [[1, 8], [-1, 8], [W, 8], [-W, 8], [W + 1, 11], [W - 1, 11], [-W + 1, 11], [-W - 1, 11]];
  const queue = [];
  const reach = (id, d) => { if (id < M ? way[id] <= d : far[id - M] <= d) return; if (id < M) way[id] = d; else far[id - M] = d; (queue[d] ??= []).push(id); };
  const spread = () => {
    for (let d = 0; d < queue.length && d < NONE - 99; d++) for (let i = 0; i < (queue[d]?.length ?? 0); i++) {
      const id = queue[d][i];
      if (id < M) { if (way[id] !== d) continue; for (const [s, c] of steps) if (mask[id + s] && deep[id + s] < OPEN) reach(id + s, d + c); for (const n of landing.get(id) ?? []) reach(M + n, d); }
      else { const n = id - M; if (far[n] !== d) continue; for (let k = 0; k < links[n].length; k += 2) reach(M + links[n][k], d + links[n][k + 1]); if (shoreOf[n] >= 0) reach(shoreOf[n], d); }
    }
    queue.length = 0;
  };
  // Zuerst vom offenen Meer aus, dann von den Seen ohne Abfluss, zuletzt vom breitesten Ende jedes übrigen Laufs
  for (let o = W; o < mask.length - W; o++) if (mask[o] === SEA && deep[o] >= OPEN) reach(o, 0);
  spread();
  const lakes = []; for (let o = 0; o < mask.length; o++) if (mask[o] && mask[o] < 3 && way[o] === NONE && deep[o] >= 9) lakes.push(o);
  for (const o of lakes.sort((a, b) => deep[b] - deep[a])) if (way[o] === NONE) { reach(o, 0); spread(); }
  const ends = pts.map((_, n) => n).filter((n) => far[n] === NONE).sort((a, b) => breadth[b] - breadth[a] || links[a].length - links[b].length);
  for (const n of ends) if (far[n] === NONE) { reach(M + n, 400); spread(); }
  for (let o = W; o < mask.length - W; o++) if (mask[o] === 3 && way[o] === NONE) { reach(o, 400); spread(); }

  const pad = 8, m = SIDE + 2 * pad;
  /** Weg und Stärke auf der Kachel, über das Ufer hinaus fortgesetzt und geglättet. Leer, wenn hier nichts fließt. */
  const tile = (i, j) => {
    let d = new Float32Array(m * m).fill(-1), s = new Float32Array(m * m), any = false;
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
      const u = i * SIDE + x - pad, v = j * SIDE + y - pad, o = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || !mask[o]) continue;
      const a = way[o] === NONE ? 0 : way[o] / FINE, wide = (deep[o] / 3) * CELL, k = y * m + x;
      d[k] = a; s[k] = Math.min(1, Math.max(0, (a - 16) / 50)) * Math.min(1, Math.max(0, (18 - wide) / 8)) * (mask[o] === LAKE ? 0.3 : 1); any ||= s[k] > 0;
    }
    if (any) for (let round = 0; round < 7; round++) {
      const e = d.slice(), f = s.slice();
      for (let y = 1; y < m - 1; y++) for (let x = 1; x < m - 1; x++) {
        const k = y * m + x; if (round > 3 ? d[k] < 0 : d[k] >= 0) continue; // erst über das Ufer hinaus, dann glätten
        let a = 0, b = 0, n = 0; for (const q of [k, k - 1, k + 1, k - m, k + m, k - m - 1, k - m + 1, k + m - 1, k + m + 1]) if (d[q] >= 0 && (round < 4 || Math.abs(d[q] - d[k]) < 12)) { a += d[q]; b += s[q]; n++; }
        if (n) { e[k] = a / n; f[k] = b / n; }
      }
      d = e; s = f;
    }
    const n = SIDE + 2; let out = null;
    if (any) { // Halbe Genauigkeit reicht nur nah bei null, darum zählt jede Kachel von ihrer Mitte aus
      const base = Math.round(d.reduce((a, b) => a + Math.max(0, b), 0) / Math.max(1, d.reduce((a, b) => a + (b >= 0), 0)) / 64) * 64, data = new Float32Array(n * n * 2);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y + pad - 1) * m + x + pad - 1; data[(y * n + x) * 2] = Math.max(0, d[k]) - base; data[(y * n + x) * 2 + 1] = d[k] < 0 ? 0 : s[k]; }
      out = { side: n, base, data };
    }
    return out;
  };
  return { at: (c) => { const n = ids.get(keyOf(...lngLatToData(...c))); return n === undefined || far[n] === NONE ? null : far[n] / FINE; }, tile };
}
