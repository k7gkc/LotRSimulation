/**
 * Betten der Gewässer (bed_worker.js): eigener Hintergrund-Prozess für water_layer.js. Er schneidet Meer, Seen, Flüsse und
 * Bäche in Kacheln und baut je Kachel Schablone, Uferwände, Uferkarte und Strömung.
 *
 * Eingang: { url, all } Gewässer als GeoJSON, einmal nur in der Ebene, einmal vollständig, danach { key } je Kachel
 * Ausgang: { ready: [Kacheln mit Ufer] }, danach { key, data, polys, strips, walls, sheets, rims, shore, flow }
 */

import { lngLatToData } from "./proj.js";
import { riverNet } from "./river_net.js";
import { DEEP, FAR, FINE, NEAR, TILE, bankAt, bedDepth, bedWidth } from "./water_sites.js";

const TEXT = TILE * FINE, PAD = FAR; // Seite der Uferkarte, Rand beim Rechnen
let net = null, areas = [], courses = new Map(), strokes = new Map();
const tileKey = (x, y) => `${Math.floor(x / TILE)},${Math.floor(y / TILE)}`;

/** Ecken rund schneiden, sonst sieht man dem Ufer aus der Nähe seine Strecken an. */
const cut = (p, q) => [p.map((v, k) => v * 0.75 + q[k] * 0.25), p.map((v, k) => v * 0.25 + q[k] * 0.75)];
const roundRing = (r) => r.flatMap((p, i) => cut(p, r[(i + 1) % r.length]));
const roundLine = (l) => (l.length < 3 ? l : [l[0], ...l.slice(1).flatMap((q, i) => cut(l[i], q)), l.at(-1)]);

/** Vieleck auf ein Rechteck beschneiden. */
function clip(ring, [x0, y0, x1, y1]) {
  for (const [k, edge, sign] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) {
    const out = [];
    for (let i = 0, q = ring[ring.length - 1]; i < ring.length; i++) {
      const p = ring[i], a = (q[k] - edge) * sign >= 0, b = (p[k] - edge) * sign >= 0;
      if (a !== b) { const t = (edge - q[k]) / (p[k] - q[k]), m = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]; m[k] = edge; out.push(m); }
      if (b) out.push(p);
      q = p;
    }
    ring = out;
    if (!ring.length) break;
  }
  return ring;
}

/** Punkte eines Bachs: Ort und Weg bis zur Mündung. Wo der Weg fehlt, wird er aus den Nachbarn weitergezählt. */
function course(line) {
  const l = line.map((c) => [...lngLatToData(...c), net?.at(c) ?? NaN]), known = l.map((_, i) => i).filter((i) => l[i][2] >= 0);
  const gap = (i, j) => { let s = 0; for (let k = Math.min(i, j); k < Math.max(i, j); k++) s += Math.hypot(l[k + 1][0] - l[k][0], l[k + 1][1] - l[k][1]); return s; };
  const slope = known.length > 1 ? Math.sign(l[known.at(-1)][2] - l[known[0]][2]) || -1 : -1, from = known[0] ?? 0, base = known.length ? l[from][2] : 400;
  l.forEach((p, i) => { if (!(p[2] >= 0)) p[2] = Math.max(0, base + slope * gap(from, i) * Math.sign(i - from)); });
  return l;
}
/** Stück eines Bachs fein teilen: Mitte, Senkrechte und die Breite nach beiden Seiten, jede für sich. */
function banks([p, q, a, b, width, deep]) {
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.8)), out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, [x, y, d] = p.map((v, k) => v + (q[k] - v) * t), u = a[0] + (b[0] - a[0]) * t, v = a[1] + (b[1] - a[1]) * t, l = bankAt(x, y, 1), r = bankAt(x, y, -1);
    out.push({ d, left: [x + u * l, y + v * l], right: [x - u * r, y - v * r], half: (width / 4) * (l + r) });
  }
  return out.slice(1).map((e, i) => ({ s: out[i], e, deep }));
}

function load(features) {
  const near = new Set(), touch = (x, y) => { for (const i of [-PAD, 0, PAD]) for (const j of [-PAD, 0, PAD]) near.add(tileKey(x + i, y + j)); };
  for (const { properties: { kind, w, bitter }, geometry: { type, coordinates } } of features) {
    if (kind === "bitter" || bitter) continue; // das bittere Wasser von Mordor behält seine Salzkruste
    if (type === "Polygon") {
      const rings = coordinates.map((r) => roundRing(roundRing(r.map((c) => lngLatToData(...c)).slice(0, -1)))), box = [1e9, 1e9, -1e9, -1e9];
      for (const r of rings) r.forEach((p, i) => { const q = r[(i + 1) % r.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / TILE) || 1; for (let k = 0; k < n; k++) touch(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n); box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]); });
      areas.push({ rings, box, wide: kind === "sea" || kind === "lake" && Math.min(box[2] - box[0], box[3] - box[1]) > 4 * FAR });
    } else if (kind === "stream") {
      const width = bedWidth(w), deep = bedDepth(width);
      for (const line of coordinates) {
        const l = roundLine(course(line));
        const side = l.map((p, i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(-(b[1] - a[1]) / d) * width / 2, ((b[0] - a[0]) / d) * width / 2]; });
        for (let i = 1; i < l.length; i++) {
          const [p, q] = [l[i - 1], l[i]], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, key = tileKey(mx, my), piece = [p, q, side[i - 1], side[i], width, deep];
          if (!courses.has(key)) courses.set(key, []);
          courses.get(key).push(piece);
          near.add(key);
          for (const k of new Set([-1, 0, 1].flatMap((a) => [-1, 0, 1].map((b) => tileKey(mx + a * PAD, my + b * PAD))))) { if (!strokes.has(k)) strokes.set(k, []); strokes.get(k).push(piece); }
        }
      }
    }
  }
  postMessage({ ready: [...near] });
}

/** Abstand vom Ufer auf der Kachel samt Rand, dazu offenes Meer oder nicht, und an Land der Abstand zu Flüssen und zu Bächen. */
function shoreMap(cuts, pieces, [x0, y0]) {
  const n = TEXT + 2 * PAD * FINE, c = new OffscreenCanvas(n, n), g = c.getContext("2d", { willReadFrequently: true });
  g.setTransform(FINE, 0, 0, FINE, (PAD - x0) * FINE, (PAD - y0) * FINE);
  for (const { rings, wide } of [...cuts].sort((a, b) => b.wide - a.wide)) {
    g.beginPath();
    for (const r of rings) { r.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); }
    g.fillStyle = wide ? "#0000ff" : "#ff0000"; g.fill("evenodd");
  }
  const wide = g.getImageData(0, 0, n, n).data; // ohne Bäche
  g.strokeStyle = g.fillStyle = "#ff0000"; g.lineWidth = 0.06;
  for (const { s: a, e: b } of pieces) { g.beginPath(); g.moveTo(...a.left); g.lineTo(...b.left); g.lineTo(...b.right); g.lineTo(...a.right); g.closePath(); g.fill(); g.stroke(); }
  const px = g.getImageData(0, 0, n, n).data, D = Math.SQRT2;
  g.clearRect(x0 - PAD, y0 - PAD, n / FINE, n / FINE); g.lineCap = "round"; // breite Striche: Sie sagen auch dem Land daneben, wie breit der nächste Bach ist
  for (const { s: a, e: b } of [...pieces].sort((p, q) => p.s.half - q.s.half)) { g.strokeStyle = `rgb(0,${Math.round(Math.min(1, a.half) * 255)},0)`; g.lineWidth = 2 * (a.half + NEAR); g.beginPath(); g.moveTo((a.left[0] + a.right[0]) / 2, (a.left[1] + a.right[1]) / 2); g.lineTo((b.left[0] + b.right[0]) / 2, (b.left[1] + b.right[1]) / 2); g.stroke(); }
  const size = pieces.length ? g.getImageData(0, 0, n, n).data : null;
  /** Entfernung in Bildpunkten zum nächsten Punkt, an dem share() null ist. Am Rand zählt, wie viel eines Bildpunkts bedeckt ist. */
  const spread = (share, far) => {
    const d = new Float32Array(n * n);
    for (let i = 0; i < d.length; i++) { const a = share(i); d[i] = a >= 1 ? far : Math.max(0, a - 0.5); }
    for (let y = 1; y < n; y++) for (let x = 1, o = y * n + 1; x < n - 1; x++, o++) if (d[o] > 0.5) d[o] = Math.min(d[o], d[o - 1] + 1, d[o - n] + 1, d[o - n - 1] + D, d[o - n + 1] + D);
    for (let y = n - 2; y >= 0; y--) for (let x = n - 2, o = y * n + x; x > 0; x--, o--) if (d[o] > 0.5) d[o] = Math.min(d[o], d[o + 1] + 1, d[o + n] + 1, d[o + n + 1] + D, d[o + n - 1] + D);
    return d;
  };
  const far = FAR * FINE, near = NEAR * FINE, d = spread((i) => px[i * 4 + 3] / 255, far), river = spread((i) => 1 - wide[i * 4 + 3] / 255, near), brook = pieces.length ? spread((i) => 1 - (px[i * 4 + 3] - wide[i * 4 + 3]) / 255, near) : null;
  const m = TEXT + 2, out = new Uint8Array(m * m * 4), from = PAD * FINE - 1; // ein Bildpunkt Rand, damit benachbarte Kacheln gleich ineinander übergehen
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const o = (y + from) * n + x + from, t = (y * m + x) * 4; out[t] = (d[o] / far) * 255; out[t + 1] = px[o * 4 + 2] || (size && !wide[o * 4 + 3] ? size[o * 4 + 1] : 0); out[t + 2] = (river[o] / near) * 255; out[t + 3] = brook ? (brook[o] / near) * 255 : 255; }
  const inTile = (v) => Math.max(0, Math.min(n - 1, Math.floor((v + PAD) * FINE))), index = (x, y) => inTile(y - y0) * n + inTile(x - x0);
  return { out, at: (x, y) => d[index(x, y)] / FINE, inRiver: (x, y) => river[index(x, y)] === 0, land: (x, y) => Math.min(river[index(x, y)], brook ? brook[index(x, y)] : near) / FINE };
}

function build(key) {
  const [i, j] = key.split(",").map(Number), box = [i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE], over = 0.04, wide = [box[0] - PAD, box[1] - PAD, box[2] + PAD, box[3] + PAD], tight = [box[0] - over, box[1] - over, box[2] + over, box[3] + over];
  const cuts = areas.filter((a) => a.box[0] < wide[2] && a.box[2] > wide[0] && a.box[1] < wide[3] && a.box[3] > wide[1]).map((a) => ({ wide: a.wide, rings: a.rings.map((r) => clip(r, wide)).filter((r) => r.length > 2) })).filter((a) => a.rings.length);
  const { out, at, land, inRiver } = shoreMap(cuts, (strokes.get(key) ?? []).flatMap(banks), box), data = [], put = (x, y, z, w, d = 0, u = 0) => data.push(x, y, z, w, d, u), count = () => data.length / 6, polys = [];
  for (const a of cuts) {
    const fans = [];
    for (const r of a.rings) { const q = clip(r, tight); if (q.length < 3) continue; fans.push([count(), q.length]); for (const p of q) put(...p, 0, 0); }
    if (fans.length) polys.push(fans);
  }
  const frame = count();
  for (const [x, y] of [[0, 1], [2, 1], [2, 3], [0, 1], [2, 3], [0, 3]]) put(tight[x], tight[y], 0, 0);
  const mine = (courses.get(key) ?? []).flatMap(banks);
  const strips = [count(), 0], strip = (z) => { for (const { s, e, deep } of mine) { const [a, b, c, d] = [[s.left, s, 1], [s.right, s, -1], [e.right, e, -1], [e.left, e, 1]]; for (const [p, { d: way, half }, side] of [a, b, c, a, c, d]) put(...p, z ? -deep : 0, z ? -half : 0, way, side * half); } }; // Spiegel: hinter der Tiefe steht die halbe Breite, dann Weg und Abstand von der Mitte
  strip(false); strips[1] = count() - strips[0];
  const sheets = [count(), 0]; strip(true); sheets[1] = count() - sheets[0];
  const walls = [count(), 0], wall = (p, q, deep, sides) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, [u, v] = [(q[1] - p[1]) / l * 0.7, (p[0] - q[0]) / l * 0.7]; if (sides.every((s) => at(x + u * s, y + v * s) > 0)) return; for (const [c, z] of [[p, 0], [q, 0], [q, 1], [p, 0], [q, 1], [p, 1]]) put(...c, -z * deep, 1 + z); }; // nur wo dahinter Land liegt, mitten im Wasser steht keine Wand
  const rim = ([x, y]) => x === wide[0] || x === wide[2] || y === wide[1] || y === wide[3], inside = (p, q) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return x >= box[0] && x < box[2] && y >= box[1] && y < box[3]; };
  for (const a of cuts) for (const r of a.rings) r.forEach((p, k) => { const q = r[(k + 1) % r.length]; if (inside(p, q) && !(rim(p) && rim(q))) wall(p, q, DEEP, [1, -1]); });
  for (const { s, e, deep } of mine) for (const [a, b, out] of [[s.left, e.left, -1], [s.right, e.right, 1]]) if (!inRiver((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) wall(a, b, deep, [out]); // im Fluss selbst hat der Bach kein Ufer mehr
  walls[1] = count() - walls[0];
  const rims = [count(), 0], R = 2; // Uferstreifen auf dem Land, nur Felder dicht am Wasser
  for (let y = box[1]; y < box[3]; y += R) for (let x = box[0]; x < box[2]; x += R) {
    let hit = false; for (let v = 0; v <= R && !hit; v += 0.5) for (let u = 0; u <= R && !hit; u += 0.5) { const l = land(x + u, y + v); hit = l > 0 && l < NEAR * 0.9; }
    if (hit) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) put(x + a * R, y + b * R, 0, 0);
  }
  rims[1] = count() - rims[0];
  const buf = new Float32Array(data);
  const flow = net?.tile(i, j) ?? null;
  postMessage({ key, data: buf, polys, frame, strips, sheets, walls, rims, flow, shore: { side: TEXT + 2, data: out } }, [buf.buffer, out.buffer]);
}

onmessage = async ({ data: { url, all, key } }) => {
  try {
    if (url) net = await fetch(all).then((r) => r.json()).then((g) => riverNet(g.features)).catch(() => null);
    if (url) load((await (await fetch(url)).json()).features);
    else build(key);
  } catch (e) { postMessage({ key, error: String(e?.message || e) }); }
};
