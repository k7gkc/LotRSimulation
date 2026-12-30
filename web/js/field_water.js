/**
 * Bauten und Stufen am Wasser als Körper (field_water.js): Brücken, Wasserfälle, Mühlen und der Quellgrund. Früher waren das
 * Zeichnungen, die sich beim Drehen der Karte zum Betrachter wandten. Jetzt steht alles fest im Gelände: Die Brücke liegt in
 * Richtung ihrer Straße, das Wasser fällt dorthin, wohin der Bach läuft, und von hinten sieht man die Rückseite.
 *
 * Zwei Teile: die Modelle (WATER_MODELS, für field_models.js) und der Plan, wo sie stehen (waterWorks, läuft in hires_worker.js).
 */

import { hashXY, mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid } from "./solid_kit.js";
import { archBridge } from "./solid_parts.js";
import { KINDS } from "./hires_roads.js";
import { SITES } from "./solid_sites.js";

/** Stoffe, die es nur hier gibt: fallendes Wasser, Gischt, Mauerwerk, Fahrbahn. Farben in field_layer.js. */
export const VEIL = 21, SPRAY = 22, MASONRY = 23, DECK = 24;

/** Brücke, 1 lang in Richtung x. Breite und Bögen passen zu einer Straße über einen Bach. */
const span = (arches) => (plain) => archBridge(new Solid(), [-0.5, 0], [0.5, 0], { wide: 0.36, arches, rise: arches > 1 ? 0.105 : 0.135, high: 0.008, water: -0.03, rail: arches > 1 ? 0.024 : 0.036, pier: arches > 1 ? 0.05 : 0.17, slab: 0.028, stuff: MASONRY, road: DECK, plain });

/** Fläche aus Punktreihen mit weichem Licht. at(k, i) gibt [x, y, z]. */
function sheet(b, rows, cols, at, stuff, face = () => [0.5, 0.5]) {
  const P = Array.from({ length: rows + 1 }, (_, k) => Array.from({ length: cols + 1 }, (_, i) => at(k, i)));
  const N = P.map((r, k) => r.map((_, i) => {
    const a = P[Math.max(0, k - 1)][i], c = P[Math.min(rows, k + 1)][i], d = r[Math.max(0, i - 1)], e = r[Math.min(cols, i + 1)], u = c.map((v, q) => v - a[q]), v = e.map((w, q) => w - d[q]);
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1, s = n[0] * 0.6 + n[2] < 0 ? -1 / l : 1 / l; n = n.map((q) => q * s); return n;
  }));
  const put = (k, i) => b.data.push(...P[k][i], ...N[k][i], ...face(k / rows, i / cols), 1, 1, stuff, EDGE.NONE);
  for (let k = 0; k < rows; k++) for (let i = 0; i < cols; i++) { put(k, i); put(k, i + 1); put(k + 1, i + 1); put(k, i); put(k + 1, i + 1); put(k + 1, i); }
}

/**
 * Wasserfall, 1 hoch, das Wasser 1 breit, es fällt in Richtung +x. Dahinter läuft ein Felsriegel in den Hang zurück (bis x = -1).
 * field_layer.js streckt ihn (stretch), damit er bis zur oberen Kante der Stufe reicht.
 */
function fall(plain) {
  const b = new Solid(), rng = mulberry32(83), cols = plain ? 8 : 16, path = [[-0.78, 0.5], [-0.56, 0.86], [-0.34, 1.0], [-0.16, 0.96], [-0.09, 0.72], [-0.05, 0.4], [0.0, 0.12], [0.07, -0.35]];
  const jag = Array.from({ length: path.length * (cols + 1) }, () => rng() - 0.5);
  sheet(b, path.length - 1, cols, (k, i) => {
    const v = (i / cols) * 2 - 1, side = Math.max(0, Math.abs(v) - 0.42) / 0.58, [x, z] = path[k], q = jag[k * (cols + 1) + i], bank = Math.min(1, side * 4) * (1 - side) * 0.32;
    return [x - side * side * 0.35 + q * 0.09 * Math.min(1, side * 3 + 0.3), v * (0.86 + 0.16 * Math.abs(jag[i])) + q * 0.12, z * (1 - side ** 1.7 * 0.9) + bank * Math.max(0, z) + q * 0.24 * Math.min(1, side * 3 + 0.2) - side ** 4 * 0.5];
  }, STUFF.ROCK);
  const run = [[-0.62, 0.9], [-0.45, 1.03], [-0.28, 1.04], [-0.12, 0.99], [-0.02, 0.78], [0.03, 0.45], [0.09, 0.14], [0.14, -0.1]], n = plain ? 4 : 10;
  sheet(b, run.length - 1, n, (k, i) => { const v = i / n - 0.5, [x, z] = run[k]; return [x + 0.03 * (1 - 4 * v * v), v * [0.42, 0.6, 0.8, 0.92, 1, 1.04, 1.12, 1.2][k], z]; }, VEIL, (t, u) => [u, t]);
  const m = plain ? 7 : 14, rim = Array.from({ length: m }, (_, i) => { const a = (i / m) * Math.PI * 2, r = 0.62 * (0.85 + rng() * 0.3); return [0.3 + Math.cos(a) * r * 0.75, Math.sin(a) * r, 0.05]; });
  for (let i = 0; i < m; i++) for (const [p, s] of [[[0.3, 0, 0.09], 0], [rim[i], 1], [rim[(i + 1) % m], 1]]) b.data.push(...p, 0, 0, 1, s, 0.5, 1, 1, SPRAY, EDGE.NONE);
  for (const [x, y, r] of plain ? [[0.25, -0.72, 0.17], [0.3, 0.7, 0.14]] : [[0.22, -0.74, 0.17], [0.3, 0.72, 0.15], [0.6, -0.5, 0.1], [0.55, 0.42, 0.08], [0.1, 0.98, 0.12]]) stone(b, x, y, r, rng);
  return b;
}

/** Stromschnelle: Das Wasser, 1 breit, geht über ein paar flache Steine und schäumt dahinter. Es fließt in Richtung +x. */
function rapid(plain) {
  const b = new Solid(), rng = mulberry32(311), run = [[-0.42, 0.03, 0.55], [-0.2, 0.1, 0.8], [-0.02, 0.12, 0.92], [0.12, 0.05, 0.96], [0.34, 0.03, 0.86], [0.7, 0.02, 0.5]], n = plain ? 3 : 8;
  sheet(b, run.length - 1, n, (k, i) => { const v = i / n - 0.5, [x, z, w] = run[k]; return [x + 0.1 * Math.cos(v * 9 + 1) * (k > 0 && k < 5 ? 1 : 0.4), v * w, z - 0.05 * Math.abs(v)]; }, VEIL, (t, u) => [u, t]);
  for (const [x, y, r] of plain ? [[-0.05, -0.58, 0.15], [0.02, 0.6, 0.17]] : [[-0.08, -0.6, 0.15], [0.02, 0.6, 0.18], [0.3, -0.66, 0.1], [-0.3, 0.64, 0.11], [0.0, -0.2, 0.09], [0.06, 0.24, 0.08], [0.55, 0.6, 0.09]]) stone(b, x, y, r, rng);
  return b;
}
function stone(b, x, y, r, rng) {
  const n = 7, a0 = rng() * 6, ring = (q, z) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2; return [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, z * r]; }), rows = [ring(1, -0.4), ring(1.05, 0.25), ring(0.75, 0.75), ring(0.05, 0.95)];
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const p of [rows[k][i], rows[k][j], rows[k + 1][j], rows[k][i], rows[k + 1][j], rows[k + 1][i]]) { const d = [p[0] - x, p[1] - y, p[2] - 0.1 * r], l = Math.hypot(...d) || 1; b.data.push(...p, d[0] / l, d[1] / l, d[2] / l, 0.5, 0.5, 1, 1, STUFF.ROCK, EDGE.NONE); } }
}

/** Wassermühle: Haus auf steinernem Sockel, das Rad an der Seite +y, wo der Bach läuft. */
function mill(plain) {
  const b = new Solid();
  b.box([0, 0, -0.1], 0, 0.78, 1.15, 0.42, { stuff: MASONRY, edge: EDGE.ALL }).box([0, 0, 0.32], 0, 0.72, 1.08, 0.26, { stuff: STUFF.WALL, roof: 0.42, tiles: STUFF.ROOF, along: false, edge: EDGE.ALL });
  b.beam([0.1, 0.3, 0.3], [0.1, 0.66, 0.3], 0.06, 0.06, STUFF.DARK);
  const n = plain ? 8 : 14, R = 0.4, at = (a, r, y) => [0.1 + Math.cos(a) * r, y, 0.33 + Math.sin(a) * r];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, c = ((i + 1) / n) * Math.PI * 2;
    for (const y of [0.46, 0.62]) b.quad(at(a, R * 0.82, y), at(c, R * 0.82, y), at(c, R, y), at(a, R, y), STUFF.DARK, EDGE.NONE);
    b.quad(at(a, R * 0.8, 0.45), at(a, R * 0.8, 0.63), at(a, R * 1.08, 0.63), at(a, R * 1.08, 0.45), STUFF.DARK, EDGE.NONE); // Schaufel
    if (!plain && i % 2 === 0) b.quad(at(a - 0.05, 0.03, 0.54), at(a + 0.05, 0.03, 0.54), at(a + 0.04, R * 0.85, 0.54), at(a - 0.04, R * 0.85, 0.54), STUFF.DARK, EDGE.NONE);
  }
  if (!plain) for (const [x, y, w, h] of [[-0.3, -0.361, 0.12, 0.13], [0.2, -0.361, 0.12, 0.13]]) b.quad([x - w / 2, y, 0.4], [x + w / 2, y, 0.4], [x + w / 2, y, 0.4 + h], [x - w / 2, y, 0.4 + h], STUFF.WINDOW, EDGE.NONE);
  return b;
}

/** still, faint: siehe field_models.js. stretch: Der Farbwert des Standorts ist hier die Länge in x, geteilt durch 4. */
export const WATER_MODELS = {
  bridge: { make: span(1), still: true }, bridge3: { make: span(3), still: true },
  fall: { make: fall, still: true, stretch: true, faint: true }, rapid: { make: rapid, still: true }, mill: { make: mill },
};

const STEP = 1.2, DROP = 1.3; // wie in hires_flow.js: Abstand der Stützpunkte, ab dieser Höhe zählt eine Stufe als Wasserfall

/** Wo ein Bach eine Stufe hinabfällt: Kante und Fuß, unabhängig von der Blickrichtung. lines: [{ pts, w }]. */
export function stepsOf(lines, lift, finds = []) {
  const out = [], tracks = [];
  for (const { pts, w } of lines) {
    if (!pts.some(([x, y]) => lift(x, y) > 0.1)) continue;
    const p = [];
    tracks.push({ p, w });
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP)); for (let k = i > 1 ? 1 : 0; k <= n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, y = a[1] + ((b[1] - a[1]) * k) / n; p.push([x, y, lift(x, y)]); } }
    for (let i = 0; i + 3 < p.length; i++) {
      const [top, foot] = p[i][2] > p[i + 3][2] ? [p[i], p[i + 3]] : [p[i + 3], p[i]];
      if (top[2] - foot[2] < DROP || out.some((q) => Math.hypot(q.foot[0] - foot[0], q.foot[1] - foot[1]) < 7)) continue;
      const dir = p[i][2] > p[i + 3][2] ? -1 : 1, first = dir < 0 ? i : i + 3, floor = foot[2] + (top[2] - foot[2]) * 0.55; // Buckel im Bachbett sind kein Fall: Oberhalb muss es oben bleiben
      let back = false; for (let k = 1, s = 0; k < 14 && s < 9; k++) { const q = p[first + dir * k]; if (!q) break; s += STEP; if (q[2] < floor) back = true; }
      if (back) continue;
      out.push({ top, foot, w });
    }
  }
  for (const d of finds) { // Entdeckungen an einem Bach: seine steilsten Stücke in der Nähe. Ohne Bach ein eigener Fall am Hang
    const [count, wide] = FALL_FINDS[d.id], near = (q) => Math.hypot(q[0] - d.x, q[1] - (d.ground ?? d.y)) < 13, steep = [];
    for (const { p } of tracks) for (let i = 0; i + 2 < p.length; i++) if (near(p[i + 1])) { const [top, foot] = p[i][2] > p[i + 2][2] ? [p[i], p[i + 2]] : [p[i + 2], p[i]]; steep.push({ top, foot, up: top[2] - foot[2] }); }
    if (!steep.length) { out.push(...cascade(d, FALL_FINDS[d.id], lift)); continue; }
    let n = 0;
    for (const { top, foot, up } of steep.sort((a, b) => b.up - a.up)) if (n < count && (up > 0.35 || !n) && !out.some((q) => Math.hypot(q.foot[0] - foot[0], q.foot[1] - foot[1]) < 4.4)) { out.push({ top: [top[0], top[1], Math.max(top[2], foot[2] + 1.25)], foot, wide }); n++; }
  }
  return out;
}

/** Entdeckungen, deren Bild ein Wasserfall am Hang war: so viele Stufen, so breit. Sie folgen jetzt dem Gelände bergauf. */
export const FALL_FINDS = {
  "gebirge-nebelgebirge-schattenbachtreppe": [4, 1.5], "gebirge-nebelgebirge-treppenfall": [2, 1.1], "gebirge-nebelgebirge-nimrodel": [3, 1.3], "gebirge-nebelgebirge-bruinenfall": [2, 1.7], "gebirge-nebelgebirge-isenquelle": [3, 1.0],
  "gebirge-weisse_berge-schneeborn": [2, 1.1], "eriador-blaue-berge-wasserfall": [2, 1.5], "gebirge-rand-cuivienen": [2, 1.6], "gebirge-rand-nebelfall": [3, 1.8], "gebirge-mordor-porosquelle": [2, 1.0], "gebirge-mordor-harnenquelle": [2, 1.0],
};

/** Kleine Brücken, die es auf der Karte nicht gab: am Ausgang der Pfade der Toten. [x, y, Länge, Breite] */
const FOOTBRIDGES = [[3667.6, 1781.2, 2.5, 1.0]];

/** Gezeichnete Mühlen, die jetzt als Körper am Bach stehen. */
export const MILL_FINDS = new Set(["gondor-nah-talmuehle"]);

function cascade(d, [count, wide], lift) {
  const out = [], x0 = d.x, y0 = d.ground ?? d.y;
  let best = null;
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, h = lift(x0 + Math.cos(a) * 6, y0 + Math.sin(a) * 6) + lift(x0 + Math.cos(a) * 3, y0 + Math.sin(a) * 3); if (!best || h > best.h) best = { h, a }; }
  const u = [Math.cos(best.a), Math.sin(best.a)], at = (s) => [x0 + u[0] * s, y0 + u[1] * s, lift(x0 + u[0] * s, y0 + u[1] * s)];
  for (let i = 0, s = 0; i < count; i++) {
    const foot = at(s); let e = s + 1.6;
    while (e < s + 5 && at(e)[2] - foot[2] < 2.2) e += 0.4;
    const top = at(e); if (top[2] - foot[2] < 1.4) top[2] = foot[2] + 1.4;
    out.push({ top, foot, w: 0, wide: wide * (1 - i * 0.14) });
    s = e + 0.3;
  }
  return out;
}

/** Wo der Weg bei (x, y) über das Wasser geht: Mitte, Richtung und wie breit das Wasser dort ist. */
function crossing(ways, wet, x, y) {
  let best = null;
  for (const w of ways) {
    if (!w.kind) continue;
    let run = null;
    const end = () => { if (run) { const [a, b] = [run[0], run.at(-1)], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(mx - x, my - y); if (d < 9 && (!best || d < best.d)) best = { d, way: w, x: mx, y: my, dir: Math.atan2(b[1] - a[1], b[0] - a[0]) || run.dir, wide: Math.hypot(b[0] - a[0], b[1] - a[1]) }; } run = null; };
    for (let i = 1; i < w.pts.length; i++) {
      const [a, b] = [w.pts[i - 1], w.pts[i]];
      if (Math.hypot(a[0] - x, a[1] - y) > 24) { end(); continue; }
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.ceil(l / 0.3);
      for (let k = 0; k < n; k++) { const p = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; if (wet(...p)) { (run ??= []).push(p); run.dir ??= Math.atan2(b[1] - a[1], b[0] - a[0]); } else end(); }
    }
    end();
  }
  return best;
}

/** Alle Stellen, an denen ein Weg über Wasser geht: Dort steht immer eine Brücke, sonst bräche er am Ufer ab. Ausgenommen: Übergänge der 3D-Orte und breite Ströme (Fähren). */
function crossings(ways, wet) {
  const out = [], sites = Object.values(SITES);
  for (const way of ways) {
    if (!way.kind || way.kind === KINDS.fort_wall) continue;
    let run = null;
    const end = () => {
      if (run && !run.open) {
        const [a, b] = [run[0], run.at(-1)], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, wide = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (wide < 8.5 && !out.some((q) => Math.hypot(q.x - x, q.y - y) < 4.5) && !sites.some((s) => s.at && Math.hypot(s.at[0] - x, s.at[1] - y) < (s.gap ? 7 : Math.min(6, s.bare ?? s.clear ?? 4)))) out.push({ way, x, y, wide, dir: wide > 0.2 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : run.dir });
      }
      run = null;
    };
    for (let i = 1; i < way.pts.length; i++) {
      const [a, b] = [way.pts[i - 1], way.pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.ceil(l / 0.3);
      for (let k = 0; k < n; k++) { const p = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; if (wet(...p)) { if (!run) { run = []; run.dir = Math.atan2(b[1] - a[1], b[0] - a[0]); run.open = i === 1 && k === 0; } run.push(p); } else end(); }
    }
    run = null; // ein Weg, der im Wasser endet, führt zu einem Anleger
  }
  return out;
}

/** Alle Bauten am Wasser: [{ kind, x, y, z, size, rot, hue, long, from, keep }]. wet: Wasser und Bäche, ways: Wege. */
export function waterWorks({ objects, lines, springs, details, wet, lift, ways }) {
  const out = [], add = (kind, x, y, size, o) => out.push({ kind, x, y, size, rot: 0, hue: 0.4, long: 1, from: 0, keep: 0, ...o });
  /** Brücke, so breit wie ihr Weg samt Brüstung. Sie beginnt und endet auf Wegeshöhe. */
  const bridge = (x, y, water, dir, kind) => {
    const small = kind === KINDS.path, deck = kind.w * 1.12 + (small ? 0.12 : 0.2), long = Math.max(small ? 1.7 : 2.6, Math.min(10.5, water + (small ? 1.1 : 1.9)));
    add(long > 6.4 ? "bridge3" : "bridge", x, y, long, { rot: dir, long: deck / (long * 0.36), keep: long * 0.45 });
  };
  for (const o of [...objects, ...details.filter((d) => MILL_FINDS.has(d.id)).map((d) => ({ ...d, mill: true }))]) {
    const x = o.x, y = o.ground ?? o.y;
    if (o.sprite === "detail_stone_bridge") {
      const at = crossing(ways, wet, x, y);
      if (!at) bridge(x, y, 4, o.dir ?? 0, KINDS.neben);
    }
    if (o.sprite === "detail_watermill" || o.mill) {
      let hit = null;
      for (let r = 0.4; r < 7 && !hit; r += 0.3) for (let k = 0; k < 20 && !hit; k++) { const a = (k / 20) * Math.PI * 2; if (wet(x + Math.cos(a) * r, y + Math.sin(a) * r)) hit = { a, r }; }
      const s = 1.25, a = hit?.a ?? 1.57, d = hit ? hit.r - 0.62 * s : 0;
      add("mill", x + Math.cos(a) * d, y + Math.sin(a) * d, s, { rot: a - Math.PI / 2, keep: 1.6 });
    }
  }
  for (const { way, x, y, wide, dir } of crossings(ways, wet)) bridge(x, y, wide, dir, way.kind);
  for (const [x, y, long, wide] of FOOTBRIDGES) { const at = crossing(ways, wet, x, y); add("bridge", at?.x ?? x, at?.y ?? y, long, { rot: at?.dir ?? Math.PI / 2, long: wide / (long * 0.36), keep: 1.4 }); }
  const falls = stepsOf(lines, lift, details.filter((d) => FALL_FINDS[d.id]));
  for (const { top, foot, w, wide = 0.95 + (w ?? 0) * 0.7 } of falls) {
    if (top[2] - foot[2] < Math.hypot(foot[0] - top[0], foot[1] - top[1]) * 0.95) { // sanfter Hang: Stromschnellen statt einer Felsstufe
      const rot = Math.atan2(foot[1] - top[1], foot[0] - top[0]), size = Math.min(1.15, wide * 0.72);
      for (const t of [0.02, 0.5, 0.98]) { const x = top[0] + (foot[0] - top[0]) * t, y = top[1] + (foot[1] - top[1]) * t; add("rapid", x, y, size * (0.85 + 0.15 * Math.cos(t * 9)), { z: lift(x, y), rot, keep: 1.5 }); }
      continue;
    }
    const dx = foot[0] - top[0], dy = foot[1] - top[1], run = Math.hypot(dx, dy) || 1, x = foot[0] - dx * 0.24, y = foot[1] - dy * 0.24, z = Math.max(foot[2], Math.min(lift(x, y), foot[2] + (top[2] - foot[2]) * 0.4)) - 0.1, up = Math.max(0.9, (top[2] - z) * 0.8);
    add("fall", x, y, up, { z, rot: Math.atan2(dy, dx), long: wide / up, hue: Math.min(1, (run * 0.44) / up / 4), keep: 1.5 });
  }
  for (const s of springs) { // Findlinge und Binsen am Quellgrund, je Quelle anders
    const rng = mulberry32(hashXY(s.x, s.y, 0x55e)), stones = [3, 1, 6, 2, 4][s.kind], reeds = [4, 8, 2, 6, 3][s.kind];
    for (let i = 0; i < stones + reeds; i++) {
      const { pts } = s.rills[Math.floor(rng() * s.rills.length)], j = Math.max(1, Math.floor((0.3 + rng() * 0.7) * (pts.length - 1))), [ax, ay] = pts[j - 1], [bx, by] = pts[j] ?? pts[j - 1], l = Math.hypot(bx - ax, by - ay) || 1, side = (rng() < 0.5 ? -1 : 1) * (0.35 + rng() * 0.6);
      add(i < stones ? "rock" : "tuft", bx - ((by - ay) / l) * side, by + ((bx - ax) / l) * side, i < stones ? 0.24 + rng() * 0.4 : 0.35 + rng() * 0.25, { rot: rng() * 6.28, hue: rng(), from: 5 + rng() * 5 });
    }
  }
  return out;
}
