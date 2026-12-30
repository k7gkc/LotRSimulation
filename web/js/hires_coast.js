/**
 * Küste (hires_coast.js): prüft gegen die gezeichnete Uferlinie statt gegen das grobe Bodenraster.
 *   waterMask    liegt ein Punkt im Wasser? Ein Bit je Daten-Pixel, gefüllt aus den Flächen der Karte
 *   openMouths   öffnet die Uferlinie, wo ein Bach mündet, und führt sie als Trichter an den Bach heran
 *   brookMask    dasselbe für die Bäche
 *   moorAt       legt eine Kaimauer oder einen Bootsstrand an die Uferlinie
 *   nearest      sucht den nächsten Platz, der eine Bedingung erfüllt
 *   tideLines    Tiefenlinien im Núrnen-Meer
 *   wavesWithLand  lässt Wellenlinien ohne Ufer weg
 */

import { dataToLngLat, lngLatToData, DATA_H, DATA_W } from "./proj.js";

const WATER = new Set(["sea", "lake", "river_body", "bitter"]);

export function waterMask(features) {
  const W = DATA_W, H = DATA_H, bits = new Uint8Array((W * H) >> 3);
  for (const { properties: { kind }, geometry } of features) {
    if (!WATER.has(kind)) continue;
    const rows = new Map(); // Zeile -> Schnittpunkte mit dem Umriss, gerade und ungerade Abschnitte wechseln sich ab
    for (const ring of geometry.coordinates) {
      let [ax, ay] = lngLatToData(...ring[0]);
      for (let i = 1; i < ring.length; i++) {
        const [bx, by] = lngLatToData(...ring[i]), lo = Math.max(0, Math.ceil(Math.min(ay, by) - 0.5)), hi = Math.min(H - 1, Math.ceil(Math.max(ay, by) - 0.5) - 1);
        for (let y = lo; y <= hi; y++) { let r = rows.get(y); if (!r) rows.set(y, r = []); r.push(ax + ((bx - ax) * (y + 0.5 - ay)) / (by - ay)); }
        ax = bx; ay = by;
      }
    }
    for (const [y, xs] of rows) {
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const end = Math.min(W, Math.ceil(xs[i + 1] - 0.5));
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x < end; x++) {
          const k = y * W + x;
          if (!(k & 7) && x + 8 <= end) { bits[k >> 3] = 255; x += 7; } else bits[k >> 3] |= 1 << (k & 7);
        }
      }
    }
  }
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i >= W || j >= H) return true; const k = j * W + i; return ((bits[k >> 3] >> (k & 7)) & 1) === 1; };
}

// ---------------------------------------------------------------------------------------------- Mündungen
/** Halbe Breite eines Bachs in Daten-Pixeln, passend zu streamWidth in map_styles.js. */
const halfWidth = (w) => (0.5 + 1.6 * w) / 10;

function findMouths(features, wet) {
  const out = [];
  for (const { properties: { kind, w = 1, bitter }, geometry } of features) {
    if (kind !== "stream" || bitter) continue;
    for (const line of geometry.coordinates) {
      const pts = line.map((c) => lngLatToData(...c));
      for (let i = 1; i < pts.length; i++) {
        const sea = wet(...pts[i]);
        if (sea === wet(...pts[i - 1])) continue;
        let [a, b] = sea ? [pts[i - 1], pts[i]] : [pts[i], pts[i - 1]]; // a an Land, b im Wasser
        for (let k = 0; k < 7; k++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (wet(...m)) b = m; else a = m; }
        if (out.some((q) => Math.hypot(q.x - b[0], q.y - b[1]) < 5)) continue;
        const half = halfWidth(w), inland = sea ? pts.slice(0, i).reverse() : pts.slice(i);
        out.push({ x: b[0], y: b[1], half, r: half * 1.7 + 0.7, inland, cuts: [], end: pts.length });
      }
    }
  }
  return out;
}

/** Punkt und Richtung in Entfernung d landeinwärts. Kurze Stücke werden geradeaus verlängert. */
function along({ x, y, inland }, d) {
  let a = [x, y], left = d, dir = null;
  for (const b of inland) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-6) continue;
    dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    if (l >= left) return { at: [a[0] + dir[0] * left, a[1] + dir[1] * left], dir };
    left -= l; a = b;
  }
  return dir && { at: a, dir, short: left };
}

export function openMouths(features, wet) {
  const mouths = findMouths(features, wet), cells = new Map(), cell = (x, y) => Math.floor(x / 16) * 4096 + Math.floor(y / 16);
  for (const m of mouths) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = cell(m.x + i * 16, m.y + j * 16); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(m); }
  /** Reststück zwischen zwei Mündungen: zu kurz für ein Ufer, sähe aus wie ein loser Strich im Wasser. */
  const short = (run) => { let l = 0; for (let i = 1; i < run.length; i++) { const [a, b] = [lngLatToData(...run[i - 1]), lngLatToData(...run[i])]; l += Math.hypot(b[0] - a[0], b[1] - a[1]); } return l < 7; };
  const geo = (pts) => pts.map((q) => dataToLngLat(...q));
  const out = features.map((f) => {
    if (f.properties.kind !== "shore") return f;
    const lines = [];
    for (const line of f.geometry.coordinates) {
      let run = [], prev = null, cut = false;
      let from = false; // begann das Stück an einer Mündung?
      const close = (to) => { if (run.length > 1 && !(from && to && short(run))) lines.push(run); run = []; };
      for (const c of line) {
        const q = lngLatToData(...c), hits = prev ? (cells.get(cell(...q)) ?? cells.get(cell(...prev)) ?? []) : [];
        if (!prev) { cut = (cells.get(cell(...q)) ?? []).some((m) => Math.hypot(q[0] - m.x, q[1] - m.y) < m.r); if (!cut) run.push(c); prev = q; continue; }
        const dx = q[0] - prev[0], dy = q[1] - prev[1], A = dx * dx + dy * dy || 1e-9, cross = [];
        for (const m of hits) { // Schnittpunkte der Strecke mit dem Kreis der Mündung
          const ex = prev[0] - m.x, ey = prev[1] - m.y, B = ex * dx + ey * dy, D = B * B - A * (ex * ex + ey * ey - m.r * m.r);
          if (D <= 0) continue;
          for (const t of [(-B - Math.sqrt(D)) / A, (-B + Math.sqrt(D)) / A]) if (t > 0 && t < 1) cross.push([t, m]);
        }
        for (const [t, m] of cross.sort((a, b) => a[0] - b[0])) {
          const p = [prev[0] + dx * t, prev[1] + dy * t], g = dataToLngLat(...p);
          m.cuts.push({ p, props: f.properties });
          if (cut) { run = [g]; from = true; } else { run.push(g); close(true); }
          cut = !cut;
        }
        if (!cut) run.push(c);
        prev = q;
      }
      close();
    }
    return { ...f, geometry: { ...f.geometry, coordinates: lines } };
  });
  for (const m of mouths) {
    const deep = along(m, m.r * 1.6 + 1.2);
    if (!deep || m.cuts.length < 2) continue;
    const { at: [ex, ey], dir: [ux, uy] } = deep, [vx, vy] = [m.x - ex, m.y - ey], l = Math.hypot(vx, vy) || 1, nx = -vy / l, ny = vx / l;
    const side = (c) => (c.p[0] - m.x) * nx + (c.p[1] - m.y) * ny, sorted = m.cuts.sort((a, b) => side(a) - side(b)), ends = [sorted[0], sorted.at(-1)];
    if (side(ends[0]) >= 0 || side(ends[1]) <= 0) continue;
    // Vom Schnittpunkt mit der Küste in einem Bogen an den Rand des Bachs
    const banks = ends.map(({ p }, i) => {
      const s = i ? 1 : -1, tip = [ex + -uy * -s * m.half * 0.9, ey + ux * -s * m.half * 0.9], knee = [ex + (m.x - ex) * 0.6 + nx * s * m.half * 1.1, ey + (m.y - ey) * 0.6 + ny * s * m.half * 1.1];
      return Array.from({ length: 9 }, (_, k) => { const t = k / 8, u = 1 - t; return [u * u * p[0] + 2 * u * t * knee[0] + t * t * tip[0], u * u * p[1] + 2 * u * t * knee[1] + t * t * tip[1]]; });
    });
    const sea = [m.x + (vx / l) * m.r * 0.8, m.y + (vy / l) * m.r * 0.8], ring = [...banks[0], ...banks[1].slice().reverse(), sea];
    out.push({ type: "Feature", properties: { kind: "mouth" }, geometry: { type: "Polygon", coordinates: [geo([...ring, ring[0]])] } });
    banks.forEach((b, i) => {
      const s = i ? 1 : -1, [px, py] = b[4];
      if (wet(px + nx * s * 1.3, py + ny * s * 1.3)) return; // außen ist auch Wasser: kein Ufer
      out.push({ type: "Feature", properties: ends[i].props, geometry: { type: "MultiLineString", coordinates: [geo(i ? b.slice().reverse() : b)] } });
    });
  }
  return { features: out, count: mouths.length };
}

// ---------------------------------------------------------------------------------------------- Füße an Land
/**
 * Versatz, mit dem ein Ort der halben Breite w am Ufer liegt: Kante bei y + deck trocken, bei y + face Wasser.
 * need: an wie vielen von sechs Stellen vorn Wasser stehen muss. brook: Bäche, die nicht hindurchlaufen dürfen. null: kein Platz.
 */
export function moorAt(wet, brook, free, x, y, w, deck, face, need = 5) {
  const at = [-1, -0.6, -0.2, 0.2, 0.6, 1], count = (test, px, py) => at.reduce((n, k) => n + (test(px + k * w, py) ? 1 : 0), 0);
  let best = null, score = 0;
  for (let dy = -14; dy <= 14; dy++) for (let dx = -18; dx <= 18; dx += 1.5) {
    const px = x + dx, py = y + dy;
    if (count(wet, px, py + deck - 5) || count(brook, px, py + deck - 4) || count(brook, px, py + deck - 1)) continue;
    const over = count(wet, px, py + deck), front = count(wet, px, py + face);
    if (over > 2 || front < need || !free(px, py)) continue;
    const s = count((a, b) => wet(a, b) && wet(a, b + 3), px, py + face) * 6 - Math.hypot(dx, dy) - over * 5;
    if (s > score) { score = s; best = [dx, dy]; }
  }
  return best;
}

/** Bäche als Maske, wie waterMask: Hier soll kein Haus und kein Baumstamm stehen. */
export function brookMask(features) {
  const bits = new Uint8Array((DATA_W * DATA_H) >> 3);
  for (const { properties: { kind, w = 1 }, geometry } of features) {
    if (kind !== "stream") continue;
    const r = halfWidth(w) + 0.35;
    for (const line of geometry.coordinates) {
      let [ax, ay] = lngLatToData(...line[0]);
      for (let i = 1; i < line.length; i++) {
        const [bx, by] = lngLatToData(...line[i]), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.6));
        for (let j = 0; j <= n; j++) for (const [ox, oy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
          const px = Math.floor(ax + ((bx - ax) * j) / n + ox), py = Math.floor(ay + ((by - ay) * j) / n + oy), k = py * DATA_W + px;
          if (px >= 0 && py >= 0 && px < DATA_W && py < DATA_H) bits[k >> 3] |= 1 << (k & 7);
        }
        ax = bx; ay = by;
      }
    }
  }
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), k = j * DATA_W + i; return i >= 0 && j >= 0 && i < DATA_W && j < DATA_H && ((bits[k >> 3] >> (k & 7)) & 1) === 1; };
}

/**
 * Ufer des Núrnen-Meers. tide: Tiefenlinien nur dort, wo es breit ist, in den schmalen Flussarmen lägen sie übereinander (Wasser rechts
 * der Linie). salt: Salzkruste, mit groben Schritten geführt, sonst wirft der breite Strich an engen Spitzen Zacken.
 */
export function tideLines(features, wet) {
  const lines = [], salt = [];
  for (const { properties: { kind }, geometry } of features) {
    if (kind !== "bitter") continue;
    for (const ring of geometry.coordinates) {
      const pts = ring.map((q) => lngLatToData(...q));
      let last = null;
      const coarse = pts.filter((q) => { if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 4) return false; last = q; return true; });
      salt.push([...coarse, coarse[0]].map((q) => dataToLngLat(...q)));
      const wide = (i, s) => {
        const a = pts[Math.max(0, i - 3)], b = pts[Math.min(pts.length - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * s, ny = ((b[0] - a[0]) / l) * s;
        return [2, 5, 8, 11, 14].every((d) => wet(pts[i][0] + nx * d, pts[i][1] + ny * d));
      };
      const right = pts.filter((_, i) => wide(i, 1)).length >= pts.filter((_, i) => wide(i, -1)).length ? 1 : -1;
      let run = [];
      const close = () => { if (run.length > 6) lines.push(right > 0 ? run : run.reverse()); run = []; };
      ring.forEach((q, i) => { if (wide(i, right)) run.push(q); else close(); });
      close();
    }
  }
  return [["tide", lines], ["salt", salt]].filter(([, l]) => l.length).map(([kind, coordinates]) => ({ type: "Feature", properties: { kind }, geometry: { type: "MultiLineString", coordinates } }));
}

/** So weit liegt die Wellenlinie 1 bis 5 höchstens vor dem Ufer, in Daten-Pixeln. */
const WAVE_REACH = [0, 6.5, 12.5, 19, 29, 41];
const RIPPLE_REACH = [0, 3, 4.5]; // ebenso die feinen Linien am Flussufer
const ROUND = Array.from({ length: 40 }, (_, i) => [Math.cos((i * Math.PI) / 20), Math.sin((i * Math.PI) / 20)]);

/** Wellenlinien nur dort, wo wirklich ein Ufer liegt: Sonst bleiben Ringe um Inseln stehen, die es nicht gibt. */
export function wavesWithLand(features, wet) {
  return features.map((f) => {
    const { kind, n } = f.properties, ripple = kind === "ripple", far = ripple ? RIPPLE_REACH[n] : WAVE_REACH[/^wave_(\d)/.exec(kind)?.[1]];
    if (!far) return f;
    const shore = ([lng, lat]) => {
      const [x, y] = lngLatToData(lng, lat);
      for (let r = far; r > 0; r -= 1) for (const [c, s] of ROUND) if (!wet(x + c * r, y + s * r)) return true;
      return false;
    };
    const lines = f.geometry.type === "LineString" ? [f.geometry.coordinates] : f.geometry.coordinates, out = [];
    for (const line of lines) {
      const near = line.map(shore), keep = near.map((v, i) => v || (near[i - 1] && near[i + 1]));
      let run = [];
      const close = () => { // Reste einer gekappten Linie erst ab einer gewissen Länge, sonst treiben Schnipsel im Meer
        const p = run.map((q) => lngLatToData(...q));
        if (run.length === line.length || p.reduce((d, q, i) => (i ? d + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0) > (ripple ? 12 : 40)) out.push(run);
        run = [];
      };
      line.forEach((q, i) => { if (keep[i]) run.push(q); else close(); });
      close();
    }
    return { ...f, geometry: { type: "MultiLineString", coordinates: out } };
  });
}

const TURNS = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8);

/** Kleinster Versatz [dx, dy] bis reach, mit dem ok(dx, dy) gilt. null: kein Platz in der Nähe. */
export function nearest(ok, reach) {
  if (ok(0, 0)) return [0, 0];
  for (let d = 1.5; d <= reach; d += 1.5) for (const a of TURNS) { const dx = Math.cos(a) * d, dy = Math.sin(a) * d; if (ok(dx, dy)) return [dx, dy]; }
  return null;
}
