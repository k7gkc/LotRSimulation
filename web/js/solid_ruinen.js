/**
 * Bausatz für Ruinen (solid_ruinen.js): Mauern mit offenen Bögen und gebrochener Krone, hohle Turmstümpfe, Säulen, freie Bögen,
 * aufgerissene Kuppeln. Genutzt von Fornost, Annúminas, Amon Hen und Ost-in-Edhil. Jeder Ort gibt eigene Maße, Bogenformen
 * und Farben vor, damit Arnor anders aussieht als Eregion. Große Formen zuerst: Trümmer sind nur Beiwerk.
 * Maße in Daten-Pixeln, z ist die Höhe über der Ebene.
 */

import { EDGE, STRIDE, STUFF, lerp3, ring } from "./solid_kit.js";
import { TAU, frameAt } from "./solid_parts.js";

const { STONE, DARK, WALL } = STUFF, clamp = (t) => Math.max(0, Math.min(1, t));
/** Höhe aus Stützpunkten [Stelle, Höhe]. */
export const graph = (pts) => (u) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < u) i++; const [a, p] = pts[i - 1], [c, q] = pts[i]; return p + (q - p) * clamp((u - a) / (c - a || 1)); };
/** Unterkante eines Bogens an der Stelle u, gemessen von seiner Mitte. spitz: gotisch schlank, sonst rund. */
export const archAt = (u, wide, high, spitz = false) => {
  const w = wide / 2, t = Math.min(1, Math.abs(u) / w);
  return spitz ? high - w * 1.7 + w * 1.7 * Math.sqrt(Math.max(0, 1 - ((t + 0.55) / 1.55) ** 2)) / Math.sqrt(1 - (0.55 / 1.55) ** 2) : high - w + w * Math.sqrt(1 - t * t);
};

/**
 * Mauerscheibe mit offenen Bögen. at: Rahmen aus frameAt, die Mauer läuft längs u von from bis to, v ist ihre Dicke.
 * top(u): Krone. holes: [{ u, wide, high, low, spitz }], durch sie sieht man hindurch. course: Höhe einer Steinlage, in solchen Stufen bricht
 * die Krone ab. jag: so weit schwankt der Bruch.
 */
export function panel(b, at, from, to, top, { deep = 0.24, holes = [], sink = 0.3, step = 0.26, course = 0.13, jag = 0.12, stuff = STONE, crown = WALL, rng, plain = false } = {}) {
  const cuts = [from, to], n = Math.max(1, Math.round((to - from) / (plain ? step * 2.4 : step)));
  for (let i = 1; i < n; i++) cuts.push(from + ((to - from) * i) / n);
  for (const { u, wide } of holes) for (let k = 0, m = plain ? 4 : 8; k <= m; k++) cuts.push(u - (wide / 2) * Math.cos((k / m) * Math.PI));
  const us = [...new Set(cuts.map((u) => +u.toFixed(3)))].filter((u) => u >= from && u <= to).sort((p, q) => p - q), w = deep / 2, bays = [];
  let slot = NaN, off = 0;
  for (let i = 0; i + 1 < us.length; i++) {
    const [p, q] = [us[i], us[i + 1]], m = (p + q) / 2, hole = holes.find((o) => Math.abs(m - o.u) < o.wide / 2), cell = Math.floor((m - from) / step);
    if (cell !== slot) { slot = cell; off = plain ? 0 : (rng() - 0.5) * 2 * jag; }
    const h = Math.max(0, Math.round((top(m) + off) / course) * course);
    bays.push({ p, q, h, sill: hole ? hole.low ?? 0 : null, l0: hole ? archAt(p - hole.u, hole.wide, hole.high, hole.spitz) : null, l1: hole ? archAt(q - hole.u, hole.wide, hole.high, hole.spitz) : null });
  }
  const slab = (p, q, z0, z1, h0, h1, lid) => {
    if (h0 - z0 < 0.01 && h1 - z1 < 0.01) return;
    for (const v of [-w, w]) b.quad(at(p, v, z0), at(q, v, z1), at(q, v, h1), at(p, v, h0), stuff, EDGE.NONE);
    b.quad(at(p, -w, h0), at(q, -w, h1), at(q, w, h1), at(p, w, h0), lid, EDGE.NONE);
    if (z0 > 0.01) b.quad(at(p, -w, z0), at(q, -w, z1), at(q, w, z1), at(p, w, z0), stuff, EDGE.NONE);
  };
  const post = (u, z0, z1) => { if (z1 - z0 > 0.02) b.quad(at(u, -w, z0), at(u, w, z0), at(u, w, z1), at(u, -w, z1), stuff, plain ? EDGE.NONE : EDGE.SIDES); };
  bays.forEach((o, i) => {
    if (o.sill === null) slab(o.p, o.q, -sink, -sink, o.h, o.h, crown);
    else { if (o.sill > 0) slab(o.p, o.q, -sink, -sink, Math.min(o.sill, o.h), Math.min(o.sill, o.h), crown); if (o.h > Math.max(o.l0, o.l1)) slab(o.p, o.q, o.l0, o.l1, o.h, o.h, crown); }
    const e = bays[i - 1], solid = (k, edge) => (k ? (k.sill === null ? [[-sink, k.h]] : [[-sink, Math.min(k.sill, k.h)], [k.h > Math.max(k.l0, k.l1) ? k[edge] : k.h, k.h]]) : [[-sink, -sink]]);
    if (e && e.sill === o.sill && Math.abs(e.h - o.h) < 0.01) return; // gleiche Höhe, keine Stufe
    const A = solid(e, "l1"), B = solid(o, "l0");
    if ((e ? e.sill : null) === o.sill || !e) post(o.p, Math.min(e ? e.h : -sink, o.h), Math.max(e ? e.h : -sink, o.h));
    else { const [full, open] = e.sill === null ? [A, B] : [B, A]; post(o.p, Math.max(-sink, open[0][1]), Math.min(full[0][1], open[1][0])); if (full[0][1] > open[1][1]) post(o.p, open[1][1], full[0][1]); }
  });
  post(to, -sink, bays.at(-1).h);
  return b;
}

/**
 * Ringmauer längs [x, y, Fuß, Krone], gebrochen in Steinlagen. Wechselt die Krone von Punkt zu Punkt, fällt die Mauer dort ab.
 * batter: Böschung am Fuß. Unter 0.12 über dem Fuß bleibt nur ein Streifen Steine.
 */
export function ragged(b, line, { thick = 0.46, step = 0.5, course = 0.16, jag = 0.18, batter = 0.1, stuff = STONE, crown = WALL, rng, plain = false } = {}) {
  const pts = [line[0]];
  for (let i = 1; i < line.length; i++) { const p = line[i - 1], q = line[i], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / (plain ? step * 3 : step))); for (let k = 1; k <= n; k++) pts.push(lerp3(p, q, k / n)); }
  const side = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l]; }), w = thick / 2;
  const at = (i, s, z) => [pts[i][0] + side[i][0] * s, pts[i][1] + side[i][1] * s, z];
  let before = null;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i], pts[i + 1]], h = Math.round(((p[3] + q[3]) / 2 + (plain ? 0 : (rng() - 0.5) * 2 * jag)) / course) * course;
    for (const s of [-1, 1]) b.quad(at(i, s * (w + batter), p[2]), at(i + 1, s * (w + batter), q[2]), at(i + 1, s * w, h), at(i, s * w, h), stuff, EDGE.NONE);
    b.quad(at(i, -w, h), at(i + 1, -w, h), at(i + 1, w, h), at(i, w, h), crown, EDGE.NONE);
    const low = before ?? p[2];
    if (Math.abs(low - h) > 0.01) b.quad(at(i, -w - (before === null ? batter : 0), Math.min(low, h)), at(i, w + (before === null ? batter : 0), Math.min(low, h)), at(i, w, Math.max(low, h)), at(i, -w, Math.max(low, h)), stuff, plain ? EDGE.NONE : EDGE.SIDES);
    before = h;
  }
  const e = pts.length - 1;
  b.quad(at(e, -w - batter, pts[e][2]), at(e, w + batter, pts[e][2]), at(e, w, before), at(e, -w, before), stuff, plain ? EDGE.NONE : EDGE.SIDES);
  return b;
}

/**
 * Quadermauer längs [x, y, Fuß, Krone], Lage für Lage gesetzt: Jede Lage ist ein eigenes Band mit waagrechter Fuge, die Stöße springen um einen
 * halben Stein, und die Krone bricht in ganzen Steinen ab. crown(x, y): Krone statt der Werte in line. holes: [{ i, u, wide, from, to }], offen im Stück i um
 * die Stelle u (Strecke). ink: jede zweite Lage bekommt getuschte Fugen. batter: Böschung außen, das ist rechts der Laufrichtung (y zeigt nach Süden), both: auch innen.
 */
export function ashlar(b, line, { thick = 0.5, row = 0.4, block = 0.84, jag = 0.3, batter = 0.1, both = false, sink = 0.3, closed = false, crown = null, holes = [], ink = true, stuff = STONE, lid = WALL, rng, plain = false } = {}) {
  const n = line.length, m = closed ? n : n - 1, w = thick / 2, high = plain ? row * 2 : row, long = plain ? block * 2 : block, shake = Array.from({ length: 24 }, () => (rng() - 0.5) * 2 * jag);
  const right = (i) => { const p = line[(i + n) % n], q = line[(i + 1 + n) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
  const mitre = line.map((_, i) => { const p = right(!closed && i === 0 ? 0 : i - 1), q = right(!closed && i === n - 1 ? n - 2 : i), k = Math.max(0.5, 1 + p[0] * q[0] + p[1] * q[1]); return [(p[0] + q[0]) / k, (p[1] + q[1]) / k]; });
  const legs = Array.from({ length: m }, (_, i) => {
    const p = line[i], q = line[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return { p, q, l, tip: (s) => (crown ? crown(p[0] + ((q[0] - p[0]) * s) / l, p[1] + ((q[1] - p[1]) * s) / l) : p[3] + ((q[3] - p[3]) * s) / l) + shake[(i * 7 + Math.floor((s / long) * 2)) % 24] * (plain ? 0 : 1) };
  });
  const meets = (i, end, z) => { const o = legs[closed ? (i + m) % m : i]; return !!o && o.tip(end ? o.l - 0.1 : 0.1) > z + high / 2; }; // an der Ecke steht die Nachbarmauer, dort braucht es keine Stirn
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % n, { p, q, l, tip } = legs[i], foot = Math.min(p[2], q[2]);
    let most = foot; for (let k = 0; k <= 12; k++) most = Math.max(most, tip((l * k) / 12));
    const off = (side, z) => side * (w + (side > 0 || both ? batter * clamp(1 - (z - foot) / (most - foot || 1)) : 0));
    const at = (s, side, z) => { const d = off(side, z), t = s / l; return [p[0] + mitre[i][0] * d + (q[0] + mitre[j][0] * d - p[0] - mitre[i][0] * d) * t, p[1] + mitre[i][1] * d + (q[1] + mitre[j][1] * d - p[1] - mitre[i][1] * d) * t, z]; };
    const own = holes.filter((h) => h.i === i), runs = (k) => { // stehende Stücke einer Lage
      const z = (k + 0.5) * high, cuts = [0, l, ...own.flatMap((h) => [h.u - h.wide / 2, h.u + h.wide / 2])], out = [];
      for (let s = (k % 2 ? 0.5 : 1) * long; s < l - 0.12; s += long) if (s > 0.12) cuts.push(s);
      cuts.sort((x, y) => x - y);
      for (let c = 0; c + 1 < cuts.length; c++) {
        const [s0, s1] = [cuts[c], cuts[c + 1]], mid = (s0 + s1) / 2;
        if (s1 - s0 < 1e-3 || z > tip(mid) || own.some((h) => Math.abs(mid - h.u) < h.wide / 2 && z > h.from && z < h.to)) continue;
        if (out.length && Math.abs(out.at(-1)[1] - s0) < 1e-6) out.at(-1)[1] = s1; else out.push([s0, s1]);
      }
      return out;
    };
    const first = Math.floor(foot / high);
    for (let k = first, now = runs(k), next; now.length || k * high < most; k++, now = next) {
      next = runs(k + 1);
      const z0 = k === first ? foot - sink : k * high, z1 = (k + 1) * high;
      for (const [s0, s1] of now) {
        for (const side of [-1, 1]) b.quad(at(s0, side, z0), at(s1, side, z0), at(s1, side, z1), at(s0, side, z1), stuff, plain || !ink || k % 2 ? EDGE.NONE : EDGE.ENDS);
        for (const s of [s0, s1]) if (!(s === 0 && meets(i - 1, true, z1)) && !(s === l && meets(i + 1, false, z1))) b.quad(at(s, -1, z0), at(s, 1, z0), at(s, 1, z1), at(s, -1, z1), stuff, EDGE.NONE);
        let from = s0; // Auflager, soweit die nächste Lage fehlt
        const cap = (s, e) => { if (e - s > 0.01) b.quad(at(s, -1, z1), at(e, -1, z1), at(e, 1, z1), at(s, 1, z1), lid, EDGE.NONE); };
        for (const [e0, e1] of next) if (e1 > from && e0 < s1) { cap(from, e0); from = Math.max(from, e1); }
        cap(from, s1);
      }
    }
  }
  return b;
}

/**
 * Turmstumpf aus Quadern, innen offen und zugewachsen. r: Abstand der Mauer von der Mitte. Die Krone steht zur Seite turn hoch (high) und fällt
 * gegenüber in Steinlagen auf low. slits: Schlitze [Winkel, Höhe, Breite, Höhe des Fensters]. belts: Gesimse in Höhen über dem Fuß.
 */
export function keep(b, [x, y, z], r, high, { low = high * 0.4, turn = 0, sides = 4, face = Math.PI / 2, wall = 0.4, row = 0.4, block = 0.84, batter = r * 0.1, jag = 0.22, sink = 0.6, slits = [], belts = [], floor = STUFF.GREEN, rng, plain = false } = {}) {
  const rot = face + Math.PI / sides, mid = r - wall / 2, line = ring(sides, mid / Math.cos(Math.PI / sides), z, { cx: x, cy: y, rot }).reverse().map(([p, q]) => [p, q, z, 0]);
  const crown = (p, q) => { const t = 0.5 + 0.5 * Math.cos(Math.atan2(q - y, p - x) - turn); return z + low + (high - low) * clamp(t * 1.25 - 0.2) ** 1.5; };
  ashlar(b, line, { thick: wall, row, block, jag, batter, sink, closed: true, crown, rng, plain });
  b.cap(ring(sides, (r - wall) / Math.cos(Math.PI / sides), z + low * 0.6, { cx: x, cy: y, rot }), floor);
  if (plain) return b;
  const outer = (h) => r + batter * clamp(1 - h / high);
  for (const h of belts) { const at = (k, t) => ring(sides, (outer(h) + k) / Math.cos(Math.PI / sides), z + h + t, { cx: x, cy: y, rot }); b.loft([at(0, 0), at(0.07, 0.03), at(0.07, 0.13), at(0, 0.17)], { stuff: STONE, edge: EDGE.NONE }); }
  for (const [a, h, wide, tall] of slits) {
    const f = frameAt([x, y, z + h], a), v = outer(h) + 0.025, pts = [[-wide / 2, 0], [wide / 2, 0], ...Array.from({ length: 5 }, (_, k) => { const u = (wide / 2) * Math.cos((k / 4) * Math.PI); return [u, archAt(u, wide, tall)]; })].map(([u, q]) => f(u, v, q));
    for (let k = 1; k + 1 < pts.length; k++) b.quad(pts[0], pts[k], pts[k + 1], lerp3(pts[0], pts[k + 1], 0.01), DARK, EDGE.NONE);
  }
  return b;
}

/**
 * Turmstumpf, innen hohl. sides: Ecken (4 für eckige Türme). Die Krone steht zur Seite turn hoch (high) und fällt gegenüber auf low ab.
 * slits: Fenster [Seite oder Winkel, Höhe, Breite, Höhe des Fensters]. belts: Gesimse als Anteil von low.
 */
export function stump(b, [x, y, z], r, high, { low = high * 0.4, turn = 0, sides = 4, rot = Math.PI / 4, taper = 0.92, wall = 0.24, sink = 0.6, slits = [], belts = [], stuff = STONE, crown = WALL, rng, plain = false } = {}) {
  const per = sides > 6 ? 1 : plain ? 2 : 5, n = sides * per, base = ring(sides, 1, 0, { rot });
  const unit = Array.from({ length: n }, (_, i) => { const p = base[Math.floor(i / per)], q = base[(Math.floor(i / per) + 1) % sides], t = (i % per) / per; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; });
  const wide = (h) => r * (1 - (1 - taper) * clamp(h / high)), at = (k, h) => unit.map(([u, v]) => [x + u * k, y + v * k, z + h]);
  const rim = unit.map(([u, v]) => { const t = 0.5 + 0.5 * Math.cos(Math.atan2(v, u) - turn); return Math.max(low * 0.7, low + (high - low) * t ** 1.6 + (plain ? 0 : (rng() - 0.5) * (high - low) * 0.26)); }), floor = Math.min(...rim) - 0.15;
  const lift = (k) => unit.map(([u, v], i) => [x + u * wide(rim[i]) * k, y + v * wide(rim[i]) * k, z + rim[i]]), edge = plain || sides > 6 ? EDGE.NONE : EDGE.NONE, inner = 1 - wall / r;
  b.loft([at(r * 1.1, -sink), at(r * 1.06, 0.14), at(r, 0.2), at(wide(floor), floor), lift(1)], { stuff, edge }).loft([lift(1), lift(inner)], { stuff: crown, edge: plain ? EDGE.NONE : EDGE.ENDS });
  b.loft([lift(inner), at(wide(floor) * inner, floor * 0.55)], { stuff, edge: EDGE.NONE }).cap(at(wide(floor) * inner, floor * 0.55), DARK);
  if (plain) return b;
  for (const t of belts) b.loft([at(wide(low * t) * 1.0, low * t), at(wide(low * t) * 1.05, low * t + 0.03), at(wide(low * t) * 1.05, low * t + 0.11), at(wide(low * t), low * t + 0.14)], { stuff: crown, edge: EDGE.NONE });
  const flat = Math.cos(Math.PI / sides);
  for (const [a, h, wd, hi, spitz] of slits) { const f = frameAt([x, y, z + h], a), v = wide(h) * flat + 0.02, m = 7, pts = [[-wd / 2, 0], [wd / 2, 0], ...Array.from({ length: m }, (_, k) => { const u = (wd / 2) * Math.cos((k / (m - 1)) * Math.PI); return [u, archAt(u, wd, hi, spitz)]; })].map(([u, q]) => f(u, v, q)); for (let k = 1; k + 1 < pts.length; k++) b.quad(pts[0], pts[k], pts[k + 1], lerp3(pts[0], pts[k + 1], 0.01), DARK, EDGE.NONE); }
  return b;
}

/** Nimmt Grashängen ab der Stelle first die Härte: Ihre Schattenseite bleibt Wiese, sonst liefen gleichmäßige Federstriche wie Ackerfurchen darüber. */
export function mild(b, first = 0, k = 0.5) {
  const d = b.data;
  for (let o = first; o < d.length; o += STRIDE) if (d[o + 10] === STUFF.GREEN) { const x = d[o + 3] * k, y = d[o + 4] * k, z = d[o + 5], l = Math.hypot(x, y, z); d[o + 3] = x / l; d[o + 4] = y / l; d[o + 5] = z / l; }
  return b;
}

/** Busch auf jeder Höhe. Steht er auf dem Boden der Karte und hat der Körper ein hohes lawn, braucht er einen anderen Stoff als GREEN, sonst löst er sich auf. */
export function bush(b, [x, y, z = 0], r, rng, stuff = STUFF.GREEN) { const rot = rng() * 6, at = (k, h) => ring(6, r * k * (0.9 + rng() * 0.2), z + h * r, { cx: x, cy: y, rot }); b.loft([at(0.85, 0), at(1, 0.7), at(0.06, 1.4)], { stuff, edge: EDGE.NONE }); }

/** Schlanke Tanne wie in den Wäldern ringsum, damit ein Hang nicht kahl zwischen ihnen steht. */
export function fir(b, [x, y, z], high, rng, stuff = STUFF.ROCK) {
  const rot = rng() * 6, at = (r, h) => ring(6, r * high, z + h * high, { cx: x, cy: y, rot });
  return b.loft([at(0.04, -0.1), at(0.04, 0.12), at(0.21, 0.14), at(0.09, 0.55), at(0.14, 0.56), at(0.01, 1)], { stuff, edge: EDGE.NONE });
}

/** Säule auf Sockel. cap: Kapitell, sonst schräg abgebrochen. sink: so tief reicht der Fuß, im Wasser unter den Spiegel. */
export function column(b, [x, y, z = 0], r, high, { cap = true, sink = 0.1, stuff = STONE, plain = false } = {}) {
  const n = plain ? 5 : 8, at = (k, h) => ring(n, r * k, z + h, { cx: x, cy: y });
  if (plain) return b.loft([at(1.1, -sink), at(0.95, high)], { stuff, edge: EDGE.NONE }).cap(at(0.95, high), stuff);
  b.loft([at(1.55, -sink), at(1.55, 0.1), at(1.1, 0.16)], { stuff, edge: EDGE.NONE });
  if (cap) return b.loft([at(1.08, 0.16), at(0.9, high - r), at(1.5, high - r * 0.3), at(1.5, high)], { stuff, edge: EDGE.NONE }).cap(at(1.5, high), stuff);
  const top = at(0.92, high).map(([p, q, h], i) => [p, q, h - r * (0.8 + 0.8 * Math.sin((i / n) * TAU + x * 3))]);
  return b.loft([at(1.08, 0.16), top], { stuff, edge: EDGE.NONE }).cap(top, stuff);
}

/** Gestürzte Säule, in Trommeln zerbrochen, liegt von [x, y, z] aus in Richtung a. */
export function fallen(b, [x, y, z = 0], a, long, r, rng, { stuff = STONE, parts = 3 } = {}) {
  for (let k = 0; k < parts; k++) {
    const t = a + (rng() - 0.5) * 0.35, c = Math.cos(t), s = Math.sin(t), l = (long / parts) * 0.86, u0 = (k / parts) * long, off = (rng() - 0.5) * r, cx = x + Math.cos(a) * u0 - Math.sin(a) * off, cy = y + Math.sin(a) * u0 + Math.cos(a) * off;
    const cut = (u) => Array.from({ length: 7 }, (_, i) => { const q = (i / 7) * TAU; return [cx + c * u - s * Math.cos(q) * r, cy + s * u + c * Math.cos(q) * r, z + r * 0.8 + Math.sin(q) * r]; });
    b.loft([cut(0), cut(l)], { stuff, edge: EDGE.NONE }).cap(cut(0), stuff).cap(cut(l), stuff);
  }
  return b;
}

/**
 * Freier Bogen auf zwei Pfosten. at: Rahmen, die Öffnung schaut nach v. from, upto: Anteil des Umrisses, der noch steht (0 linker Fuß, 1 rechter Fuß).
 * thick: Stärke im Bild, deep: Tiefe.
 */
export function freeArch(b, at, wide, high, { thick = 0.22, deep = 0.3, spitz = false, from = 0, upto = 1, sink = 0.3, stuff = STONE, plain = false } = {}) {
  const w = wide / 2, m = plain ? 6 : 14, spring = archAt(w, wide, high, spitz), path = [[-w, -sink], [-w, spring * 0.5]];
  for (let k = 0; k <= m; k++) { const u = -w * Math.cos((k / m) * Math.PI); path.push([u, archAt(u, wide, high, spitz)]); }
  path.push([w, spring * 0.5], [w, -sink]);
  const way = [0]; for (let i = 1; i < path.length; i++) way.push(way[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = way.at(-1), spot = (s) => { let i = 1; while (i < path.length - 1 && way[i] < s) i++; const t = (s - way[i - 1]) / (way[i] - way[i - 1] || 1); return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * t, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * t]; };
  const stops = [from * total, ...way.filter((s) => s > from * total + 0.02 && s < upto * total - 0.02), upto * total];
  const cuts = stops.map((s) => { const [u, h] = spot(s), [p, i] = spot(Math.max(0, s - 0.05)), [q, j] = spot(Math.min(total, s + 0.05)), l = Math.hypot(q - p, j - i) || 1, nx = -(j - i) / l, nz = (q - p) / l; return [at(u, deep / 2, h), at(u + nx * thick, deep / 2, h + nz * thick), at(u + nx * thick, -deep / 2, h + nz * thick), at(u, -deep / 2, h)]; });
  b.loft(cuts, { stuff, edge: plain ? EDGE.NONE : EDGE.SIDES });
  for (const c of [cuts[0], cuts.at(-1)]) b.quad(...c, stuff, EDGE.NONE);
  return b;
}

/** Kuppelschale, aufgerissen zur Seite turn. gap: halber Winkel des Risses am Fuß, er läuft nach oben aus. Rippen ragen über den Riss hinaus. */
export function brokenDome(b, [x, y, z], r, high, { turn = 0, gap = 1.2, thick = 0.14, ribs = 12, shell = STUFF.ROOF, lining = WALL, stuff = STONE, plain = false } = {}) {
  const N = plain ? 14 : 28, M = plain ? 4 : 9, p = (i, k, t = 0) => { const a = turn + (i / N) * TAU, q = (k / M) * (Math.PI / 2) * 0.96; return [x + Math.cos(a) * (r - t) * Math.cos(q), y + Math.sin(a) * (r - t) * Math.cos(q), z + (high - t) * Math.sin(q)]; };
  const off = (i) => Math.abs(Math.atan2(Math.sin((i / N) * TAU), Math.cos((i / N) * TAU))), stands = (i, k) => off(i + 0.5) > gap - k * 0.075 + Math.sin(i * 1.7 + k * 1.3) * 0.16;
  for (let k = 0; k < M; k++) for (let i = 0; i < N; i++) {
    if (!stands(i, k)) continue;
    b.quad(p(i, k), p(i + 1, k), p(i + 1, k + 1), p(i, k + 1), shell, EDGE.NONE).quad(p(i, k, thick), p(i + 1, k, thick), p(i + 1, k + 1, thick), p(i, k + 1, thick), lining, EDGE.NONE);
    for (const [q, u] of [[i - 1, i], [i + 1, i + 1]]) if (!stands((q + N) % N, k)) b.quad(p(u, k), p(u, k, thick), p(u, k + 1, thick), p(u, k + 1), stuff, EDGE.NONE); // Bruchkante
    if (k + 1 < M && !stands(i, k + 1)) b.quad(p(i, k + 1), p(i + 1, k + 1), p(i + 1, k + 1, thick), p(i, k + 1, thick), stuff, EDGE.NONE);
  }
  if (!plain) for (let j = 0; j < ribs; j++) { const i = (j / ribs) * N, upto = off(i) > gap ? M : Math.round(2 + 3 * Math.abs(Math.sin(j * 2.3))); for (let k = 0; k < upto; k++) b.beam(p(i, k, -0.03), p(i, k + 1, -0.03), 0.1, 0.07, stuff); }
  return b;
}

/** Haus ohne Dach: vier Mauern, eine Ecke steht am höchsten, Tür und Fenster offen. */
export function husk(b, [x, y, z = 0], a, wide, deep, high, { rng, spitz = false, thick = 0.2, plain = false } = {}) {
  const best = Math.floor(rng() * 4), tall = [0, 1, 2, 3].map((i) => high * [1, 0.6, 0.26, 0.55][(i - best + 4) % 4] * (0.85 + rng() * 0.3)), quarter = Math.PI / 2;
  for (let i = 0; i < 4; i++) {
    const w = (i % 2 ? deep : wide) / 2, d = (i % 2 ? wide : deep) / 2, f = frameAt([x, y, z], a + i * quarter), at = (u, v, h) => f(u, v + d - thick / 2, h), h0 = tall[i], h1 = tall[(i + 3) % 4], top = graph([[-w, h1], [w * (rng() - 0.5) * 0.6, Math.min(h0, h1) * 0.8], [w, h0]]);
    const holes = plain ? [] : i === 0 ? [{ u: 0, wide: 0.3, high: high * 0.56, spitz }] : i % 2 ? [{ u: 0, wide: 0.24, high: high * 0.62, low: high * 0.24, spitz }] : [];
    panel(b, at, -w, w, top, { deep: thick, holes, rng, plain, jag: 0.08, step: 0.24 });
  }
  return b;
}
