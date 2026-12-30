/**
 * Festungen am Hang (solid_hang.js): Fels, der ohne Naht aus dem Gelände wächst, Wehrmauern und Türme, die sich ihm anpassen.
 * Genutzt von Carach Angren, Durthang und Carn Dûm. Höhen stehen als kleine Tabelle beim Ort, abgelesen aus gebirge.bin.
 * Maße in Daten-Pixeln, z ist die Höhe über der Ebene.
 */

import { EDGE, STUFF, lerp3, ring } from "./solid_kit.js";

const TAU = Math.PI * 2;
export const clamp = (t) => Math.max(0, Math.min(1, t));
export const soft = (t) => { const k = clamp(t); return k * k * (3 - 2 * k); };

/** Gelände aus einer Tabelle: je Zeile die Höhen in Zehnteln, Schritt 1, ab (x0, y0). Gibt ground(x, y) in Orten der Karte zurück. */
export function landOf(rows, x0, y0) {
  const Z = rows.map((r) => r.split(" ").map((v) => v / 10)), w = Z[0].length - 1.001, h = Z.length - 1.001;
  return (x, y) => {
    const u = Math.max(0, Math.min(w, x - x0)), v = Math.max(0, Math.min(h, y - y0)), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j;
    return (Z[j][i] * (1 - s) + Z[j][i + 1] * s) * (1 - t) + (Z[j + 1][i] * (1 - s) + Z[j + 1][i + 1] * s) * t;
  };
}

/** Nächster Punkt auf einem Linienzug [x, y, z]: Abstand, Höhe dort und Strecke bis dahin. */
export function along(line, x, y) {
  let best = [99, 0, 0], way = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], c = line[i], dx = c[0] - a[0], dy = c[1] - a[1], l2 = dx * dx + dy * dy, t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l2), px = x - a[0] - dx * t, py = y - a[1] - dy * t, d = Math.sqrt(px * px + py * py), l = Math.sqrt(l2);
    if (d < best[0]) best = [d, a[2] + (c[2] - a[2]) * t, way + l * t];
    way += l;
  }
  return best;
}
/** Abstand zum Vieleck, innen 0. */
export function outside(poly, x, y) {
  let inside = false, best = 1e9;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j], [cx, cy] = poly[i], dx = cx - ax, dy = cy - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)), px = x - ax - dx * t, py = y - ay - dy * t;
    if ((ay > y) !== (cy > y) && x < ((ax - cx) * (y - cy)) / (ay - cy) + cx) inside = !inside;
    best = Math.min(best, px * px + py * py);
  }
  return inside ? 0 : Math.sqrt(best);
}

/**
 * Fels und Erde als Netz über dem Gelände. height(x, y) in Orten der Karte. Gezeichnet wird nur, was herausragt, der Rand taucht
 * unter den Boden: So sitzt der Fels ohne Naht im Berg. stuffOf(x, y, z, steil) wählt den Stoff. Das Licht läuft weich über die Flächen.
 */
export function fell(b, { at: [ox, oy], box: [x0, y0, x1, y1], step, ground, height, stuffOf = () => STUFF.ROCK }) {
  const nx = Math.round((x1 - x0) / step), ny = Math.round((y1 - y0) / step), W = nx + 1, H = [], up = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * step, y = y0 + j * step, g = ground(x, y), h = height(x, y, g); up.push(h - g); H.push(Math.max(h, g - 0.35)); }
  const N = H.map((_, o) => {
    const i = o % W, j = (o - i) / W, l = Math.max(0, i - 1), r = Math.min(nx, i + 1), t = Math.max(0, j - 1), d = Math.min(ny, j + 1), a = (H[j * W + l] - H[j * W + r]) / ((r - l) * step), c = (H[t * W + i] - H[d * W + i]) / ((d - t) * step), k = Math.sqrt(a * a + c * c + 1);
    return a * a + c * c < 0.01 ? [0.08, 0.04, 0.996] : [a / k, c / k, 1 / k]; // Ebenes bekommt eine feste Richtung, sonst zögen sich Pinselstriche quer darüber
  });
  let kind = Array.from({ length: nx * ny }, (_, c) => { const i = c % nx, j = (c - i) / nx, o = j * W + i; return stuffOf(x0 + (i + 0.5) * step, y0 + (j + 0.5) * step, (H[o] + H[o + W + 1]) / 2, 1 - N[o][2]); });
  for (let pass = 0; pass < 2; pass++) kind = kind.map((k, c) => { // einzelne Felder folgen ihren Nachbarn, sonst lägen Quadrate im Fels
    const i = c % nx, near = [i ? kind[c - 1] : k, i + 1 < nx ? kind[c + 1] : k, kind[c - nx] ?? k, kind[c + nx] ?? k];
    if (near.filter((q) => q === k).length > 1) return k;
    return near.find((q, m) => q !== k && near.indexOf(q) !== m) ?? k;
  });
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const o = [j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i];
    if (Math.max(up[o[0]], up[o[1]], up[o[2]], up[o[3]]) < 0) continue;
    const flip = Math.abs(H[o[0]] - H[o[2]]) > Math.abs(H[o[1]] - H[o[3]]) ? 1 : 0, stuff = kind[j * nx + i]; // über die flachere Diagonale teilen, das glättet Grate
    for (const c of [0, 1, 2, 0, 2, 3]) { const q = o[(c + flip) % 4], n = N[q]; b.data.push(x0 + (q % W) * step - ox, y0 + Math.floor(q / W) * step - oy, H[q], n[0], n[1], n[2], 0, 0, 0.3, 0.3, stuff, EDGE.NONE); }
  }
}

/**
 * Wehrmauer längs einer Linie [x, y, Fuß, Krone]. Außen liegt rechts der Laufrichtung (y zeigt nach Süden). Wehrgang mit Brustwehr außen,
 * dort Zinnen. gone: Anteil fehlender Zinnen. Wechselt die Krone von Punkt zu Punkt, bricht die Mauer ab.
 */
export function curtain(b, line, { thick = 0.6, batter = 0.12, parapet = 0.24, pitch = 0.46, gone = 0.1, stuff = STUFF.STONE, walk = STUFF.STONE, rng, plain = false } = {}) {
  const n = line.length, w = thick / 2, side = line.map((_, i) => { const a = line[Math.max(0, i - 1)], c = line[Math.min(n - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const at = (i, s, z) => [line[i][0] + side[i][0] * s, line[i][1] + side[i][1] * s, z], edge = plain ? EDGE.NONE : EDGE.SIDES;
  const cut = (i) => { const [, , f, t] = line[i]; return [at(i, -w - batter * 0.4, f), at(i, w + batter, f), at(i, w, f + (t - f) * 0.5), at(i, w, t - 0.06), at(i, w + 0.07, t), at(i, w + 0.07, t + parapet), at(i, w - 0.12, t + parapet), at(i, w - 0.12, t), at(i, -w, t)]; };
  const cuts = line.map((_, i) => cut(i));
  b.loft(cuts, { stuff, edge });
  for (const c of [cuts[0], cuts.at(-1)]) for (let i = 1; i + 1 < c.length; i++) b.quad(c[0], c[i], c[i + 1], lerp3(c[0], c[i + 1], 0.01), stuff, EDGE.NONE);
  for (let i = 0; i + 1 < n; i++) b.quad(at(i, w - 0.12, line[i][3] + 0.015), at(i + 1, w - 0.12, line[i + 1][3] + 0.015), at(i + 1, -w, line[i + 1][3] + 0.015), at(i, -w, line[i][3] + 0.015), walk, EDGE.NONE);
  if (plain || !pitch) return b;
  for (let i = 0; i + 1 < n; i++) {
    const p = line[i], q = line[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(l / pitch)), a = Math.atan2(q[0] - p[0], -(q[1] - p[1]));
    for (let k = 0; k < m; k++) { if (rng() < gone) continue; const t = (k + 0.5) / m, c = lerp3(at(i, w - 0.03, p[3] + parapet - 0.02), at(i + 1, w - 0.03, q[3] + parapet - 0.02), t); b.box(c, a, pitch * 0.58, 0.18, 0.2 - rng() * 0.05, { stuff, edge: EDGE.NONE }); }
  }
  return b;
}

/** Turm mit n Ecken: geböschter Fuß, Gesims, vorkragende Brustwehr mit Zinnen. broken: so tief ist die Krone ausgebrochen (0 bis 1). */
export function bastion(b, [x, y, z], r, high, { n = 8, rot = TAU / 16, taper = 0.88, sink = 0.6, lip = 1.14, belts = [0.55], broken = 0, stuff = STUFF.STONE, deck = STUFF.STONE, rng, plain = false } = {}) {
  const at = (q, h) => ring(n, q, z + h, { cx: x, cy: y, rot }), edge = plain ? EDGE.NONE : EDGE.ALL, wide = (h) => r * (1 - (1 - taper) * clamp(h / high)), foot = [at(r * 1.14, -sink), at(r * 1.05, high * 0.12)];
  if (broken) {
    const turn = rng() * TAU, rim = Array.from({ length: n }, (_, i) => high * (1 - broken * (0.5 + 0.5 * Math.sin((i / n) * TAU + turn)) * (0.7 + rng() * 0.5))), low = Math.min(...rim) - 0.25;
    const lift = (q) => ring(n, q, 0, { cx: x, cy: y, rot }).map(([a, c], i) => [a, c, z + rim[i]]);
    b.loft([...foot, at(wide(low), Math.max(low, high * 0.14)), lift(r * taper), lift(r * taper * 0.7), at(r * taper * 0.66, low - 0.2)], { stuff, edge: plain ? EDGE.NONE : EDGE.SIDES }).cap(at(r * taper * 0.66, low - 0.2), STUFF.DARK);
    return b;
  }
  const top = r * taper, out = top * lip, body = plain ? [] : belts.flatMap((t) => [at(wide(high * t), high * t - 0.05), at(wide(high * t) + 0.06, high * t), at(wide(high * t) + 0.06, high * t + 0.08), at(wide(high * t), high * t + 0.12)]);
  b.loft([...foot, ...body, at(top, high - 0.16), at(out, high), at(out, high + 0.26), at(out - 0.14, high + 0.26), at(out - 0.14, high + 0.02)], { stuff, edge }).cap(at(out - 0.13, high + 0.05), deck);
  if (plain) return b;
  for (let i = 0; i < n; i++) for (const t of n > 6 ? [0] : [0.02, 0.5]) { if (rng() < 0.08) continue; const a = rot + ((i + t) / n) * TAU, q = (t ? Math.cos(Math.PI / n) : 1) * (out - 0.09); b.box([x + Math.cos(a) * q, y + Math.sin(a) * q, z + high + 0.24], a, Math.min(0.34, out * 0.42), 0.17, 0.2, { stuff, edge: EDGE.NONE }); }
  return b;
}

/** Zahn oder Dorn aus Eisen: steht bei [x, y, z], neigt sich in Richtung a um lean und krümmt sich wieder auf. */
export function fang(b, [x, y, z], a, high, wide, lean, { stuff = STUFF.ROOF, plain = false } = {}) {
  const c = Math.cos(a), s = Math.sin(a), at = (r, t) => { const d = lean * Math.sin(t * Math.PI * 0.75); return ring(4, r, z + high * t, { cx: x + c * d, cy: y + s * d, rot: a }); };
  return b.loft(plain ? [at(wide, -0.1), at(0.02, 1)] : [at(wide, -0.15), at(wide * 0.82, 0.35), at(wide * 0.5, 0.7), at(0.015, 1)], { stuff, edge: EDGE.NONE });
}
