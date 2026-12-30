/**
 * Baukörper (hires_solids.js): Häuser, Mauern und Brücken mit Grundriss und Höhe, für jede Blickrichtung außer Süden.
 * hires_kit.js ruft sie statt der Vorderansicht auf. Licht kommt fest von Westen: Westwände hell, Ost- und Nordwände
 * im Schatten, egal wohin man schaut.
 */

import { TONE as T, fx, lerp, mulberry32 } from "./hires_art.js";
import { INK, archRing, flag, line, offset, oval, shape } from "./hires_kit.js";
import { DEPTH } from "./hires_space.js";

const SUN = [-0.72, 0.34, 0.6]; // nach Osten, nach Süden, nach oben
const lit = ([a, b, z = 0]) => a * SUN[0] + b * SUN[1] + z * SUN[2] > 0.02;

/** Zeichnet f(b) als eigenes Bauteil mit Fuß in (x, y). b.at(dx, dd, dz) rechnet Osten, Süden, oben in die Ansicht um. */
export function body(p, x, y, f, o = {}) {
  const t = p.stage;
  if (!p.spinning) return;
  const spot = o.ground ? t.locate(x, y) : t.rest(x, y), was = p.rng;
  t.into("solid", { ...spot, near: o.near ?? spot.near ?? 0 }, () => {
    const q = t.open, [u, v] = t.at(q, spot.x, spot.d), g = o.deep ?? (q.plan < 1 ? q.plan : DEPTH), { c, s } = t;
    q.squash = o.deep ?? g;
    q.box = { x0: x - (o.half ?? 3), x1: x + (o.half ?? 3), y0: y - (o.up ?? 4), y1: y };
    q.y0 = y;
    p.rng = mulberry32(Math.round((x * 7.3 + y * 13.7) * 1000) >>> 0); // die Reihenfolge der Zufallszahlen bleibt wie von Süden
    const base = p.base, top = p.top;
    p.base = 0; p.top = -1;
    f({
      c, s, g,
      at: (dx, dd, dz = 0) => [u + dx * c + dd * s, v - spot.z + (spot.sink ?? 0) + (dd * c - dx * s) * g - dz, dx, dd], // dazu der Platz im Grundriss, daran dreht ihn der Shader weiter
      /** Zeigt eine Fläche mit dieser Normalen zum Betrachter? */
      sees: ([a, b, z = 0]) => b * c - a * s + z * g > 0.03,
    });
    p.base = base; p.top = top;
  });
  p.rng = was;
}

/**
 * Senkrechte Wand von a nach b ([Osten, Süden]), z0 bis z1. Gibt q(t, z) zurück: Punkt auf der Wand, t von links nach rechts.
 * Nicht sichtbare Wände liefern null.
 */
function face(p, b, l, from, to, z0, z1, m, ink = INK * 0.85) {
  const n = [from[1] - to[1], to[0] - from[0]], len = Math.hypot(...n) || 1;
  const N = [-n[0] / len, -n[1] / len].map((v) => -v); // außen liegt rechts vom Weg a -> b
  if (!b.sees(N)) return null;
  let [a, e] = [from, to];
  if (b.at(...a)[0] > b.at(...e)[0]) [a, e] = [e, a];
  const q = (t, z) => b.at(lerp(a[0], e[0], t), lerp(a[1], e[1], t), z), bright = lit(N);
  shape(p, l, bright ? m.l : m.d, [q(0, z0), q(0, z1), q(1, z1), q(1, z0)], ink);
  return { q, len, bright, wide: Math.abs(b.at(...e)[0] - b.at(...a)[0]) };
}

/** Schräge Fläche aus Punkten [Osten, Süden, oben]. Nur zu sehen, wenn die Normale n zum Betrachter zeigt. */
export function facet(p, b, l, pts, n, m, ink = INK) {
  if (b.sees(n)) shape(p, l, lit(n) ? m.l : m.d, pts.map((q) => b.at(...q)), ink);
}

/** Öffnung in einer Wand: Umriss in Wand-Koordinaten (u nach rechts, v nach oben) um die Mitte bei t. */
function hole(p, l, w, t, z, ring, tone, frame = T.INK) {
  const at = (r) => r.map(([u, v]) => w.q(t + u / w.len, z - v));
  if (frame !== null) p.add(l, frame, at(offset(ring, 0.13)));
  p.add(l + 1, tone, at(ring));
}

/**
 * Haus mit Sattel- oder Walmdach. (x, y) ist die Mitte der Südwand, w ihre Breite, h die Wandhöhe.
 * o: gable (Giebel nach Süden, First läuft nach Norden), rh, dep (Tiefe), win, door, lit, beams, chimney, hip (0 bis 1),
 *    over (Dachüberstand), arches (Bogengang), trim (Farbe der Giebelbretter), courses
 */
export function gableHouse(p, x, y, w, h, m, roof, o = {}) {
  const rh = o.rh ?? h * 0.9, dep = o.dep ?? (o.gable ? w * 1.3 : Math.max(2, Math.min(w * 0.62, 5.2))), e = w / 2, ov = o.over ?? 0.45;
  body(p, x, y, (b) => {
    const P = [[-e, 0], [e, 0], [e, -dep], [-e, -dep]], walls = [[0, 1, "s"], [1, 2, "e"], [2, 3, "n"], [3, 0, "w"]];
    const alongX = !o.gable;
    let l = 2;
    for (const [i, j, side] of walls) {
      const f = face(p, b, l, P[i], P[j], 0, h, m);
      if (!f) continue;
      const end = alongX ? side === "e" || side === "w" : side === "s" || side === "n"; // Giebelwand
      if (end && !(o.hip > 0.12)) { // Giebeldreieck
        shape(p, l, f.bright ? m.l : m.d, [f.q(0, h - 0.05), f.q(0.5, h + rh), f.q(1, h - 0.05)], INK * 0.8);
        if (o.trim) line(p, l + 2, o.trim, [f.q(0, h), f.q(0.5, h + rh), f.q(1, h)], 0.24);
      }
      if (f.bright) p.add(l + 2, m.d, [f.q(0, h), f.q(1, h), f.q(1, h * 0.84), f.q(0, h * 0.84)]); // Schatten unter der Traufe
      if (f.wide < 0.8) { l += 1; continue; }
      if (o.courses) for (let k = 0; k < f.len * h * 0.3; k++) { const t = p.rng() * 0.86, z = h * (0.12 + p.rng() * 0.7); p.add(l + 3, T.HATCH, [f.q(t, z), f.q(t + 0.9 / f.len, z), f.q(t + 0.9 / f.len, z - 0.09), f.q(t, z - 0.09)]); }
      if (o.beams) {
        for (const t of [0.03, 0.34, 0.66, 0.97]) line(p, l + 3, T.BARK_D, [f.q(t, 0), f.q(t, h)], 0.2);
        line(p, l + 3, T.BARK_D, [f.q(0, h * 0.5), f.q(1, h * 0.5)], 0.18);
      }
      if (o.arches) {
        const n = Math.max(1, Math.round(f.len / (o.glass ? 1.25 : 1.7))), bay = f.len / n;
        for (let k = 0; k < n; k++) hole(p, l + 4, f, (k + 0.5) / n, 0, archRing(0, 0, bay * (o.glass ? 0.72 : 0.56), o.glass ? h * 0.82 : Math.min(h * 0.62, 1.7), o.pointed), k % 3 === 1 && !o.glass ? T.WINDOW : o.glass ?? T.INK, null);
      } else {
        const door = o.door !== false && (side === "s" || (side === "n" && w > 7)), n = o.win === 0 ? 0 : end && !alongX ? 2 : Math.max(1, Math.round(f.len / 2.6)), s = Math.min(0.42, h * 0.16);
        if (door) hole(p, l + 4, f, 0.5, 0, archRing(0, 0, Math.min(1.2, f.len * 0.24), h * 0.62), T.BARK_D);
        for (let k = 0; k < n; k++) {
          const t = (k + 0.5) / n;
          if (door && Math.abs(t - 0.5) * f.len < 1.1) continue;
          hole(p, l + 4, f, t, h * 0.52, o.round ? oval(0, 0, s, s, 10) : [[-s, -s], [s, -s], [s, s], [-s, s]], o.lit === false ? T.ROCK_D : T.WINDOW);
        }
        if (end && rh > 1.6 && w > 3.4) hole(p, l + 4, f, 0.5, h + rh * 0.3, oval(0, 0, 0.3, 0.34, 9), T.INK, null);
      }
      l += 1;
    }
    l += 6;
    const ch = o.chimney && alongX ? [e * 0.5, -dep * 0.5] : [0, -dep * 0.7];
    // Dach: vier Flächen über dem Traufrechteck, die verdeckten fallen weg
    if (rh > 0) {
      const X = e + ov, S = ov, N = -dep - ov, z = h - ov * 0.5, top = h + rh, hip = o.hip ?? 0, mid = (S + N) / 2, long = alongX ? X : (S - N) / 2, r = long * (1 - hip);
      const R = alongX ? [[-r, mid, top], [r, mid, top]] : [[0, mid + r, top], [0, mid - r, top]];
      const E = [[-X, S, z], [X, S, z], [X, N, z], [-X, N, z]], steep = rh / (alongX ? dep / 2 : e);
      const planes = alongX
        ? [[[0, 1, steep], [E[0], E[1], R[1], R[0]], 1], [[0, -1, steep], [E[2], E[3], R[0], R[1]], 1], [[1, 0, 0.5], [E[1], E[2], R[1]], hip], [[-1, 0, 0.5], [E[3], E[0], R[0]], hip]]
        : [[[1, 0, steep].map((v, i) => (i < 2 ? v : 1 / Math.max(0.2, steep))), [E[1], E[2], R[1], R[0]], 1], [[-1, 0, 1 / Math.max(0.2, steep)], [E[3], E[0], R[0], R[1]], 1], [[0, 1, 0.5], [E[0], E[1], R[0]], hip], [[0, -1, 0.5], [E[2], E[3], R[1]], hip]];
      if (alongX) for (const i of [0, 1]) planes[i][0][2] = 1 / Math.max(0.2, steep);
      planes.sort((q, k) => (b.sees([q[0][0], q[0][1]]) ? 1 : 0) - (b.sees([k[0][0], k[0][1]]) ? 1 : 0));
      for (const [n, pts, on] of planes) {
        if (!on || !b.sees(n)) continue;
        const ring = pts.map((q) => b.at(...q)), bright = lit(n);
        shape(p, l, bright ? roof.l : roof.d, ring, INK * 0.85);
        if (pts.length === 4) { // Reihen parallel zur Traufe, dazwischen kurze Striche
          const at = (u, v) => { const [a, c, d, e2] = ring, x0 = lerp(a[0], e2[0], v), y0 = lerp(a[1], e2[1], v), x1 = lerp(c[0], d[0], v), y1 = lerp(c[1], d[1], v); return [lerp(x0, x1, u), lerp(y0, y1, u)]; };
          for (const v of rh > 2.4 ? [0.25, 0.5, 0.75] : [0.35, 0.68]) line(p, l + 2, T.HATCH, [at(0.01, v), at(0.99, v)], 0.09);
          for (let k = 0; k < w * 0.9; k++) { const u = p.rng(), v = p.rng() * 0.8; line(p, l + 2, T.HATCH, [at(u, v), at(u, v + 0.17)], 0.09); }
        }
        l += 1;
      }
      line(p, l + 3, roof.d, [b.at(...R[0]), b.at(...R[1])], 0.2);
      if (o.trim) for (const q of R) { const [a, c] = b.at(...q); line(p, l + 3, o.trim, [[a - 0.5, c - 0.7], [a + 0.3, c + 0.3]], 0.26, 0.14); line(p, l + 3, o.trim, [[a + 0.5, c - 0.7], [a - 0.3, c + 0.3]], 0.26, 0.14); }
      if (o.chimney) {
        const [a, c] = b.at(ch[0], ch[1], top + 0.7), [, d] = b.at(ch[0], ch[1], h + rh * 0.45);
        shape(p, l + 4, T.ROCK_M, [[a - 0.42, c], [a + 0.42, c], [a + 0.42, d], [a - 0.42, d]], 0.18);
        p.add(l + 6, T.ROCK_D, [[a + 0.1, c], [a + 0.42, c], [a + 0.42, d], [a + 0.1, d]]);
        if (o.chimney === "smoke") for (let i = 0; i < 5; i++) p.add(l + 7 + i, T.SMOKE, oval(a + i * 0.45, c - 0.6 - i * 0.95, 0.4 + i * 0.2, 0.32 + i * 0.15, 10));
      }
    } else { // Flachdach mit Brüstung
      const deck = P.map(([a, c]) => b.at(a, c, h));
      shape(p, l, roof.l, deck, INK * 0.8);
      if (o.cren) for (let i = 0; i < 4; i++) { const [a, c] = P[i], [d, g] = P[(i + 1) % 4], n = Math.max(2, Math.round(Math.hypot(d - a, g - c) / 1.6)); for (let k = 0; k < n; k++) { const [u, v] = b.at(lerp(a, d, (k + 0.5) / n), lerp(c, g, (k + 0.5) / n), h); shape(p, l + 2, m.l, [[u - 0.35, v], [u - 0.35, v - 0.7], [u + 0.35, v - 0.7], [u + 0.35, v]], INK * 0.6); } }
    }
  }, { half: w / 2, up: h + rh });
}

/** Körper aus Ringen [{ z, pts: [[Osten, Süden, eigene Höhe?], ...] }] von unten nach oben. tone(n) gibt die Farbe einer Fläche mit Normale n. each(ring, n, k, i) zeichnet darauf weiter. */
export function lathe(p, b, l, rings, tone, o = {}) {
  const n = rings[0].pts.length, seen = [];
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, [lo, hi] = [rings[k], rings[k + 1]], at3 = (r, m) => [r.pts[m][0], r.pts[m][1], r.pts[m][2] ?? r.z], A = at3(lo, i), B = at3(lo, j), C = at3(hi, j), D = at3(hi, i);
    const e = [0, 1, 2].map((a) => B[a] - A[a]), u = [0, 1, 2].map((a) => (C[a] + D[a] - A[a] - B[a]) / 2);
    const N = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]], len = Math.hypot(...N) || 1, m = N.map((v) => v / len);
    if (!b.sees(m)) continue;
    const pts = Math.hypot(C[0] - D[0], C[1] - D[1]) < 0.02 ? [A, B, C] : [A, B, C, D];
    seen.push({ ring: pts.map((q) => b.at(...q)), m, k, i, at: (t, h) => b.at(...[0, 1, 2].map((a) => lerp(lerp(A[a], B[a], t), lerp(D[a], C[a], t), h))) });
  }
  if (o.rough) seen.sort((q, r) => Math.max(q.ring[0][1], q.ring[1][1]) + q.k * 1e-3 - Math.max(r.ring[0][1], r.ring[1][1]) - r.k * 1e-3); // Rippen verdecken Rinnen
  // Erst alle Umrisse, dann alle Flächen: Die Linie läuft nur außen herum
  const fade = (s) => (o.foot && s.k === 0 ? fx({ foot: { y: Math.max(s.ring[0][1], s.ring[1][1]), len: o.foot } }) : null);
  if (o.ink !== 0) for (const s of seen) p.add(l, T.INK, offset(s.ring, o.ink ?? INK), fade(s));
  for (const s of seen) p.add(l + 1, tone(s.m), s.ring, fade(s));
  if (o.each) for (const s of seen) o.each(s);
}

export const around = (r, z, cd, n = 8) => ({ z, pts: Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2, R = r / Math.cos(Math.PI / n); return [Math.cos(a) * R, cd + Math.sin(a) * R]; }) });

/** Turm mit acht Seiten, Grundlinie y wie tower() in hires_kit.js. Fenster, Zinnen und Dach sitzen fest an ihrer Seite. */
export function turret(p, x, y, w, h, m, o = {}) {
  const tw = w * (o.taper ?? 0.88), roof = o.roof === undefined ? "cren" : o.roof, rh = !roof ? 0 : roof === "cren" ? 1.9 : o.roofH ?? (o.dome ? tw * 0.6 : tw * 1.3), cd = -w * 0.3;
  body(p, x, y, (b) => {
    const wall = (n) => (lit(n) ? m.l : m.d), rows = o.win ?? Math.max(1, Math.floor(h / 4.5)), ww = Math.min(0.75, w * 0.17), piece = p.stage.open;
    lathe(p, b, 0, [around(w / 2, 0, cd), around(tw / 2, h, cd)], wall, { each: ({ at, i }) => {
      const wide = w * 0.414, side = (i + 1) % 8; // 2 ist die Südseite
      const put = (l, t, z, ring, tone, frame) => { const on = (r) => r.map(([u, v]) => at(t + u / wide, (z - v) / h)); if (frame) p.add(l, frame, on(offset(ring, 0.18))); p.add(l + 1, tone, on(ring)); };
      for (let r = 0; r < rows; r++) if ((side + r) % 2 === 0) put(4, 0.5, h * ((r + 0.75) / (rows + 0.35)) - ww, archRing(0, 0, Math.min(ww, wide * 0.6), ww * 2.1, o.pointed), o.lit ? T.WINDOW : T.INK);
      if (o.door && side === 2) put(4, 0.5, 0, archRing(0, 0, wide * 0.8, Math.min(h * 0.4, w * 0.6), o.pointed), T.INK, m.d);
      for (let k = 0; k < h * wide * 0.22; k++) { const t = p.rng() * 0.6, z = 0.08 + p.rng() * 0.84, d = 0.3 + p.rng() * 0.3; p.add(3, T.HATCH, [at(t, z), at(t + d, z), at(t + d, z - 0.09 / h), at(t, z - 0.09 / h)]); }
    } });
    /** Umgang mit Zinnen: Halbmesser r, Höhe z */
    const crown = (l, r, z, mat, size) => {
      const { pts } = around(r, z, cd), per = Math.max(1, Math.round((r * 0.83) / (size * 1.9)));
      shape(p, l, mat.d, pts.map((q) => b.at(...q, z)), INK * 0.7);
      for (const near of [false, true]) for (let i = 0; i < 8; i++) {
        const A = pts[i], B = pts[(i + 1) % 8], N = [B[1] - A[1], A[0] - B[0]].map((v) => v / Math.hypot(B[1] - A[1], B[0] - A[0])), front = b.sees(N);
        if (front !== near) continue;
        for (let k = 0; k < per; k++) {
          const q = (t, up) => b.at(lerp(A[0], B[0], t), lerp(A[1], B[1], t), z + up), t = (k + 0.5) / per, e = 0.27 / per;
          shape(p, l + (near ? 4 : 2), lit(front ? N : N.map((v) => -v)) ? mat.l : mat.d, [q(t - e, -0.05), q(t - e, size), q(t + e, size), q(t + e, -0.05)], INK * 0.6);
        }
      }
    };
    if (roof === "cren") {
      const hw = tw * 0.62;
      lathe(p, b, 6, [around(tw / 2, h - 0.5, cd), around(hw, h + 0.2, cd), around(hw, h + 1.1, cd)], wall);
      crown(8, hw, h + 1.1, m, Math.max(0.5, Math.min(0.85, tw * 0.17)));
    } else if (roof) {
      const r = o.dome ? tw * 0.56 : tw * 0.65, tile = (n) => (lit(n) ? roof.l : roof.d);
      const rings = o.dome ? [0, 0.3, 0.58, 0.8, 0.94, 1].map((t) => around(r * Math.sqrt(1 - t * t) + 0.005, h + rh * t, cd)) : [around(r, h - 0.1, cd), around(0.01, h + rh, cd)];
      if (!o.dome) shape(p, 6, roof.d, around(r, 0, cd).pts.map((q) => b.at(...q, h - 0.1)), INK); // Unterseite der Traufe
      lathe(p, b, 8, rings, tile, { each: o.dome ? null : ({ at }) => { for (const f of [0.3, 0.55]) line(p, 11, T.HATCH, [at(0, f), at(1, f)], 0.09); } });
      upright(b, piece, cd, h + rh, () => p.add(12, T.INK, [[-0.08, -0.9], [0.08, -0.9], [0.08, 0.1], [-0.08, 0.1]]));
    } else {
      shape(p, 6, m.d, around(tw / 2, h, cd).pts.map((q) => b.at(...q, h)), INK * 0.7);
      piece.crown = (mat, size) => { const t = p.stage, was = [t.open, p.base, p.top]; t.open = piece; p.base = 0; crown(8, tw / 2, h, mat, size); [t.open, p.base, p.top] = was; };
    }
    if (o.flag !== undefined) upright(b, piece, cd, h + (roof === "cren" ? 1.1 : rh), () => flag(p, 14, 0, 0, 3, o.flag, b.c < 0 ? -1 : 1)); // der Wind weht von Westen
  }, { half: w / 2, up: h + rh });
}
/** Was f um (0, 0) zeichnet, steht als Bild über dem Punkt (dx, dd, dz) des Körpers und dreht sich nur um diesen Punkt. */
export function upright(b, piece, dd, dz, f, dx = 0) {
  const n = piece.items.length, o = b.at(dx, dd, dz);
  f();
  for (const i of piece.items.slice(n)) i.ring = i.ring.map(([x, y]) => [o[0] + x, o[1] + y, dx, dd]);
}

const shifted = (q, by) => q.map((v, i) => v + (by[i] ?? 0));

/** Mauerzug über mehrere Punkte [x, y] der Zeichnung, Höhe h. o: cren, size, thick, ruin (gezackte Krone), arches, closed, gap(i) */
export function wallRun(p, pts, h, m, o = {}) {
  const t = p.stage;
  if (!p.spinning) return;
  const thick = o.thick ?? 0.8, n = pts.length - (o.closed ? 0 : 1);
  for (let i = 0; i < n; i++) {
    if (o.gap?.(i)) continue;
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length], mx = (ax + bx) / 2, my = (ay + by) / 2;
    const A = t.locate(ax, ay), B = t.locate(bx, by), M = t.locate(mx, my);
    body(p, mx, my, (b) => {
      const q = t.open;
      q.both = true; // eine Mauer hat zwei Seiten
      if (q.plan === 1) q.squash = 1; // am Ufer läuft die Mauer genau auf der Karte
      const o0 = t.at(q, M.x, M.d), pa = t.at(q, A.x, A.d), pb = t.at(q, B.x, B.d), ground = b.at(0, 0, 0);
      const a = [ground[0] + pa[0] - o0[0], ground[1] + pa[1] - o0[1] + M.z - A.z, ax - mx, (A.d - M.d) / q.plan], c = [ground[0] + pb[0] - o0[0], ground[1] + pb[1] - o0[1] + M.z - B.z, bx - mx, (B.d - M.d) / q.plan];
      const len = Math.hypot(bx - ax, (B.d - A.d) / q.plan) || 1, nx = -(B.d - A.d) / q.plan / len, nd = (bx - ax) / len; // Normale der Südseite
      const front = b.sees([nx, nd]), side = front ? 1 : -1, bright = lit([nx * side, nd * side]);
      const o1 = b.at(-nx * side * thick, -nd * side * thick), off = [o1[0] - ground[0], o1[1] - ground[1], o1[2], o1[3]]; // Mauerkrone nach hinten
      const L = a[0] <= c[0] ? [a, c] : [c, a], at = (u, z) => [lerp(L[0][0], L[1][0], u), lerp(L[0][1], L[1][1], u) - z, lerp(L[0][2], L[1][2], u), lerp(L[0][3], L[1][3], u)];
      const cols = Math.max(1, Math.round(len / 1.3)), turn = a[0] > c[0], crown = Array.from({ length: cols + 1 }, (_, k) => (o.crown ? o.crown(turn ? 1 - k / cols : k / cols) : o.ruin ? h * (0.42 + p.rng() * 0.58) : h));
      const top = crown.map((z, k) => at(k / cols, z));
      const first = L[0][1] > L[1][1] + 1e-6 || (Math.abs(L[0][1] - L[1][1]) <= 1e-6 && off[0] < 0), end = first ? L[0] : L[1], ez = first ? crown[0] : crown.at(-1); // Stirnseite, die uns nähere
      if (o.ruin || o.crown) { brokenWall(p, { at, len, off, end, first, bright, turn, ax, bx }, h, m, o); return; }
      shape(p, 0, m.l, [...top, ...top.map((e) => shifted(e, off)).reverse()], INK * 0.7);
      if (Math.abs(off[0]) > 0.15 && (o.ends !== false || i === 0 || i === n - 1)) shape(p, 0, m.d, [shifted(end, [0, -ez, 0, 0]), shifted(end, [off[0], off[1] - ez, off[2], off[3]]), shifted(end, off), end], INK * 0.7);
      shape(p, 2, bright ? m.l : m.d, [...top, L[1], L[0]], INK * 0.85);
      if (bright) p.add(4, m.d, [at(0, h * 0.24), at(1, h * 0.24), L[1], L[0]]);
      for (let k = 0; k < (len * h) / 3.2; k++) { const u = p.rng() * 0.9, z = h * (0.1 + p.rng() * 0.42); p.add(5, T.HATCH, [at(u, z), at(u + 0.8 / len, z), at(u + 0.8 / len, z - 0.09), at(u, z - 0.09)]); }
      if (o.holes) for (const [hx, w, z] of o.holes) { const u = (hx - ax) / (bx - ax || 1), v = turn ? 1 - u : u; p.add(6, T.INK, archRing(0, 0, w, z, !o.round).map(([x, y]) => at(v + x / len, -y))); }
      if (o.arches) for (let k = 0; k < o.arches; k++) { const u = (k + 0.5) / o.arches, w = Math.min(1.8, (len / o.arches) * 0.5); p.add(6, T.INK, archRing(0, 0, w, h * 0.44, o.pointed).map(([x, y]) => at(u + x / len, -y))); }
      if (o.cren !== false && !o.ruin && !o.crown) {
        const size = o.size ?? 0.8, k = Math.max(1, Math.round(len / (size * 1.9))), half = Math.max(0.16, (size / 2) * Math.min(1, Math.abs(L[1][0] - L[0][0]) / len + 0.35));
        for (let j = 0; j < k; j++) { const e = at((j + 0.5) / k, h); shape(p, 6, bright ? m.l : m.d, [[-half, -size], [half, -size], [half, 0.05], [-half, 0.05]].map(([x, y]) => shifted(e, [x, y, 0, 0])), INK * 0.6); }
      }
    }, { half: Math.max(1, Math.abs(bx - ax) / 2), up: h, ground: true });
  }
}

/**
 * Bogenbrücke von A nach B ([x, y] der Zeichnung, Fahrbahn). h: so tief liegt das Wasser unter der Fahrbahn.
 * o: width, rise, gap [von, bis], rail
 */
export function archBridge(p, A, B, h, arches, m, o = {}) {
  const t = p.stage;
  if (!p.spinning) return;
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, width = o.width ?? 2.6, rise = o.rise ?? 0;
  body(p, mx, my, (b) => {
    const q = t.open, plan = q.plan, dx = B[0] - A[0], dd = (B[1] - A[1]) / plan, len = Math.hypot(dx, dd) || 1, nx = -dd / len, nd = dx / len;
    const o0 = b.at(0, 0, 0), view = (x, d, z) => [o0[0] + x * b.c + d * b.s, o0[1] + (d * b.c - x * b.s) * plan - z, x, d];
    q.squash = plan;
    const at = (f, side, z = 0) => view(dx * (f - 0.5) + (nx * side * width) / 2, dd * (f - 0.5) + (nd * side * width) / 2, z + Math.sin(f * Math.PI) * rise);
    const near = nd * b.c - nx * b.s >= 0 ? 1 : -1, open = (f) => o.gap && f > o.gap[0] && f < o.gap[1], bright = lit([nx * near, nd * near]);
    for (let i = 0; i < arches; i++) {
      const f0 = i / arches, f1 = (i + 1) / arches;
      if (open((f0 + f1) / 2)) continue;
      const fs = [0, 0.25, 0.5, 0.75, 1].map((k) => lerp(f0, f1, k)), under = Array.from({ length: 9 }, (_, k) => { const f = lerp(f1 - (f1 - f0) * 0.14, f0 + (f1 - f0) * 0.14, k / 8); return at(f, near, -h - Math.sin(f * Math.PI) * rise + Math.sin((k / 8) * Math.PI) * h * 0.76); });
      shape(p, 0, bright ? m.l : m.d, [...fs.map((f) => at(f, near)), at(f1, near, -h - Math.sin(f1 * Math.PI) * rise), ...under, at(f0, near, -h - Math.sin(f0 * Math.PI) * rise)], INK * 0.85);
      shape(p, 2, m.l, [...fs.map((f) => at(f, -1)), ...fs.map((f) => at(f, 1)).reverse()], INK * 0.8);
      for (let k = 1; k < 6; k++) line(p, 4, T.HATCH, [at(lerp(f0, f1, k / 6), -0.85), at(lerp(f0, f1, k / 6), 0.85)], 0.1);
      if (o.rail !== false) for (const side of [-near, near]) shape(p, side === near ? 7 : 5, side === near ? (bright ? m.l : m.d) : m.d, [...fs.map((f) => at(f, side, 0.7)), ...fs.map((f) => at(f, side, -0.05)).reverse()], INK * 0.55);
    }
  }, { half: Math.abs(B[0] - A[0]) / 2, up: 3, deep: 1 });
}

/** Pfähle von a nach b, bei weitem Abstand mit Latten dazwischen. */
export function stakes(p, a, b, h, gap) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
  for (let i = 0; i < n; i++) {
    const [x, y] = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)], dx = (b[0] - a[0]) / n, dd = (b[1] - a[1]) / n;
    body(p, x, y, (q) => {
      const plan = p.stage.plan, to = [dx, dd / plan], o = q.at(0, 0), f = q.at(...to), k = h * (0.9 + p.rng() * 0.2), e = [f[0], o[1] + ((dd / plan) * q.c - dx * q.s) * plan, f[2], f[3]];
      p.stage.open.squash = plan;
      if (gap > 1) for (const z of [0.4, 0.8]) line(p, 0, T.BARK_L, [shifted(o, [0, -h * z]), shifted(e, [0, -h * z])], 0.18);
      shape(p, 1, T.BARK_L, [[o[0] - 0.16, o[1]], [o[0] - 0.15, o[1] - k], [o[0], o[1] - k - 0.25], [o[0] + 0.15, o[1] - k], [o[0] + 0.16, o[1]]], 0.09);
    }, { half: 0.3, up: h });
  }
}

/** Mauerrest aus einzelnen Quadern: abgetreppte Bruchkante, Mauerkrone und die Stirnseite, an der man die Dicke sieht. */
function brokenWall(p, { at, len, off, end, first, bright, turn, ax, bx }, h, m, o) {
  const course = o.course ?? 0.62, cols = Math.max(1, Math.round(len / 1.15)), dark = m.dd ?? T.ROCK_D, mid = m.m ?? m.l;
  const tones = bright ? [m.l, m.l, mid, mid, m.d] : [m.d, m.d, m.d, m.l, dark];
  const rough = (u) => (o.crown ? o.crown(turn ? 1 - u : u) : h * (0.42 + p.rng() * 0.58));
  const rows = Array.from({ length: cols }, (_, k) => Math.max(1, Math.round(rough((k + 0.5) / cols) / course + (p.rng() - 0.5) * 0.9)));
  const steps = rows.flatMap((n, k) => [at(k / cols, n * course), at((k + 1) / cols, n * course)]), foot = fx({ foot: { y: Math.max(at(0, 0)[1], at(1, 0)[1]) + 0.1, len: 0.6 } });
  const back = (q) => shifted(q, off);
  shape(p, 0, dark, [...steps, at(1, 0), at(0, 0)], INK * 0.55);
  rows.forEach((n, k) => { const a = at(k / cols, n * course), b = at((k + 1) / cols, n * course); shape(p, 1, k % 3 ? mid : m.l, [a, b, back(b), back(a)], INK * 0.35); }); // Krone
  const top = first ? rows[0] : rows.at(-1);
  if (Math.hypot(...off) > 0.15 && Math.abs(off[0]) > 0.12) for (let r = 0; r < top; r++) { // Stirnseite
    const e = back(end), y0 = r * course + 0.04, y1 = (r + 1) * course;
    shape(p, 2, r % 3 === 1 ? dark : m.d, [shifted(end, [0, -y1, 0, 0]), shifted(e, [0, -y1, 0, 0]), shifted(e, [0, -y0, 0, 0]), shifted(end, [0, -y0, 0, 0])], INK * 0.3);
  }
  const n = o.arches ?? 0, gates = o.holes ?? Array.from({ length: n }, (_, i) => [lerp(ax, bx, (i + 0.5) / n), Math.min(1.8, (len / n) * 0.5), h * 0.42]);
  const holes = gates.map(([hx, w, z]) => { const u = (hx - ax) / (bx - ax || 1); return [turn ? 1 - u : u, w, z]; });
  const isOpen = (u, z) => holes.some(([hu, w, hz]) => { const d = Math.abs(u - hu) * len / (w / 2 + 0.2), t = z / (hz + 0.2); return t < 1 && d < (t < 0.55 ? 1 : 1 - (t - 0.55) / 0.5); });
  for (let r = 0; r < Math.max(...rows); r++) for (let k = 0; k <= cols; k++) {
    const u0 = Math.max(0, (k - (r % 2) * 0.5) / cols), u1 = Math.min(1, (k + 1 - (r % 2) * 0.5) / cols), u = (u0 + u1) / 2;
    if (u1 - u0 < 0.15 / cols || r >= rows[Math.min(cols - 1, Math.floor(u * cols))] || isOpen(u, (r + 0.5) * course)) continue;
    const g = Math.min(0.07 / len, (u1 - u0) * 0.2), z0 = r * course + 0.05, z1 = (r + 1) * course - 0.03;
    p.add(3, tones[Math.floor(p.rng() * tones.length)], [at(u0 + g, z1), at(u1 - g, z1), at(u1 - g, z0), at(u0 + g, z0)], foot);
  }
  for (const [hu, w, z] of holes) p.add(4, T.INK, archRing(0, 0, w, z, !o.round).map(([x, y]) => at(Math.min(1, Math.max(0, hu + x / len)), -y)));
  for (let i = 0; i < len * 0.5; i++) { const u = p.rng(), [x, y] = at(u, 0), s = 0.35 + p.rng() * 0.4; p.add(5, p.rng() < 0.4 ? T.MOSS : tones[0], [[x - s, y + 0.2], [x - s * 0.7, y - s * 0.7], [x + s * 0.5, y - s * 0.8], [x + s, y + 0.15]]); } // Brocken und Moos am Fuß
}

/** Ruine eines Raums: die Mauer der Zeichnung und an den Enden ein Rest der Querwand, nach hinten abgebrochen. */
export function ruinRun(p, x0, x1, y, h, m, o = {}) {
  const plan = p.stage.plan, back = Math.min(4.5, (x1 - x0) * 0.5) * plan, falls = (k) => ({ thick: 0.9, course: o.course, crown: (u) => h * k * (0.25 + 0.75 * u) });
  if (x1 - x0 > 3) wallRun(p, [[x0 + 0.5, y - back], [x0 + 0.5, y - 0.1]], h, m, falls(0.7));
  if (x1 - x0 > 5) wallRun(p, [[x1 - 0.5, y - back * 0.6], [x1 - 0.5, y - 0.1]], h, m, falls(0.5));
  wallRun(p, [[x0, y], [x1, y]], h, m, { thick: 1, ...o });
}
