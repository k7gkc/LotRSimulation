/**
 * Baukasten für gezeichnete Bauwerke (hires_kit.js): Stift, Baustoffe, Türme, Mauern, Häuser, Wasser,
 * Brücken. Genutzt von hires_places.js (benannte Orte) und hires_small.js (Dörfer, Felder, Sümpfe ...).
 *
 * Lokale Koordinaten: (0, 0) = Mitte der Grundlinie, x nach rechts, y nach unten. Licht von links oben.
 */

import { TONE as T, fx, itemKey, mulberry32, blob, chaikin, stroke, ribbon, lerp, drawObject } from "./hires_art.js";
import { buildMassif } from "./hires_mountains.js";
import { newStage, spatial } from "./hires_space.js";
import "./hires_rock.js";
import { archBridge, gableHouse, ruinRun, turret, wallRun } from "./hires_solids.js";

export const TAU = Math.PI * 2;

// ---------------------------------------------------------------------------------------------- Stift
/** Sammelt Polygone. Jede Gruppe liegt über der vorigen, in der Gruppe zählt die Ebene `l`. */
export class Pen {
  constructor(seed) {
    this.rng = mulberry32(seed);
    this.base = 0;
    this.top = -1;
    this.items = new Map();
    this.shore = null; // Lage am echten Wasser, siehe shore.js
    this.stone = null; // Fels der Gegend { l, d, hi }, damit Motive im Gebirge dieselbe Farbe haben wie der Hang
    this.range = null; // Bergform der Gegend, siehe crag() und cliff()
    this.stage = newStage(); // nur wenn die Karte gedreht ist, siehe hires_space.js
  }
  group() { this.base = this.top + 1; this.stage?.next(); return this; }
  add(l, tone, ring, f = null) {
    if (!ring || ring.length < 3) return;
    const sk = this.base + l;
    if (sk > this.top) this.top = sk;
    if (this.stage) { this.stage.add(sk, tone, ring, f); return; }
    const key = itemKey(sk, tone, f);
    let it = this.items.get(key);
    if (!it) { it = { sk, tone, fx: f, polys: [] }; this.items.set(key, it); }
    it.polys.push(ring);
  }
  /** Fertige Flächen { sk, tone, polys, fx, place }. place sagt, wo sie auf der Karte stehen, von Süden fehlt es. */
  result() { return this.stage ? this.stage.finish() : [...this.items.values()].sort((a, b) => a.sk - b.sk); }
}
spatial(Pen);
/** Ein Stift aus { add, group, rng }, der Punkte umrechnet und an einen anderen weitergibt. Er bekommt die Werkzeuge für den Raum dazu. */
export const passOn = (o) => spatial({ prototype: o });
/** Zeichnet von Süden wie bisher. Gedreht läuft draw nur für den Zufall mit, und solid baut denselben Teil räumlich. */
export function either(p, draw, solid) {
  if (!p.spinning) return draw();
  p.south(draw);
  solid();
}

/** Umriss gleichmäßig nach außen versetzen (Gehrung begrenzt, funktioniert auch bei langen Mauern). */
export function offset(ring, d) {
  const n = ring.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const s = area > 0 ? 1 : -1;
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = ring[(i + n - 1) % n], c = ring[i], q = ring[(i + 1) % n];
    const l1 = Math.hypot(c[0] - p[0], c[1] - p[1]), l2 = Math.hypot(q[0] - c[0], q[1] - c[1]);
    if (l1 < 1e-6 || l2 < 1e-6) continue;
    const n1 = [(s * (c[1] - p[1])) / l1, (-s * (c[0] - p[0])) / l1];
    const n2 = [(s * (q[1] - c[1])) / l2, (-s * (q[0] - c[0])) / l2];
    const k = Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    out.push([c[0] + ((n1[0] + n2[0]) * d) / k, c[1] + ((n1[1] + n2[1]) * d) / k]);
    if (c.length > 3) out.at(-1).push(c[2], c[3]);
  }
  return out;
}

export const INK = 0.3;
const NIB = 0.62; // Federbreite: Anteil der angegebenen Konturstärke
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const oval = (x, y, rx, ry, n = 18) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * rx, y + Math.sin((i / n) * TAU) * ry]);
export const mirror = (pts, s) => pts.map(([x, y]) => [x * s, y]);

/** Fläche mit Tuschekontur: Kontur auf Ebene l, Füllung auf l + 1. */
export function shape(p, l, tone, ring, ink = INK) {
  if (tone === T.HILL_M) { // Hügel unter Orten: kein Sockel, der Fuß löst sich ins Gelände auf
    const ys = ring.map((q) => q[1]), y = Math.max(...ys);
    p.foot = fx({ foot: { y, len: (y - Math.min(...ys)) * 0.55 } });
    if (ink) p.add(l, T.INK, offset(ring, ink * NIB), p.foot);
    p.add(l + 1, tone, ring, p.foot);
    return;
  }
  if (ink) p.add(l, T.INK, offset(ring, ink * NIB));
  p.add(l + 1, tone, ring);
}

export const line = (p, l, tone, pts, w0, w1 = w0, f = null) => p.add(l, tone, ribbon(pts, w0, w1), f);

// ---------------------------------------------------------------------------------------------- Baustoffe
export const MAT = {
  white: { l: T.WHITE, d: T.WHITE_D },
  stone: { l: T.STONE_L, d: T.STONE },
  grey: { l: T.STONE, d: T.ROCK_D },
  dark: { l: T.TOWER_M, d: T.TOWER_D },
  sand: { l: T.SAND, d: T.SAND_D },
  wood: { l: T.BARK_L, d: T.BARK },
  darkwood: { l: T.BARK, d: T.BARK_D },
  ghost: { l: T.GHOST_D, d: T.TOWER_M },
};
export const ROOF = {
  red: { l: T.ROOF_R, d: T.ROOF_RD },
  blue: { l: T.ROOF_B, d: T.ROOF_BD },
  gold: { l: T.GOLD, d: T.GOLD_D },
  thatch: { l: T.THATCH, d: T.THATCH_D },
  dark: { l: T.TOWER_M, d: T.TOWER_D },
  wood: { l: T.BARK, d: T.BARK_D },
  ghost: { l: T.GHOST, d: T.GHOST_D },
  green: { l: T.LEAF_M, d: T.LEAF_D },
};

// ---------------------------------------------------------------------------------------------- Bauteile
/** Kurze waagrechte Striche als Mauerfugen in einem (leicht konischen) Mauerstück. */
export function courses(p, l, x, y, w, h, topW = w) {
  const rows = Math.max(1, Math.floor(h / 1.5));
  for (let r = 1; r <= rows; r++) {
    const f = r / (rows + 1), yy = y - h * f, ww = lerp(w, topW, f);
    const n = Math.max(1, Math.round(ww / 3.2));
    for (let i = 0; i < n; i++) {
      if (p.rng() < 0.3) continue;
      const len = 0.5 + p.rng() * 0.9;
      const xx = x - ww / 2 + 0.3 + p.rng() * Math.max(0.1, ww - len - 0.6);
      p.add(l, T.HATCH, rect(xx, yy, xx + len, yy + 0.09));
      if (p.rng() < 0.4) p.add(l, T.HATCH, rect(xx + len, yy, xx + len + 0.09, yy + 0.55));
    }
  }
}

/** Öffnung mit Rund- oder Spitzbogen, unten mittig bei (x, y). */
export function archRing(x, y, w, h, pointed = false) {
  const r = w / 2, spring = y - h + (pointed ? w * 0.8 : r);
  const pts = [[x - r, y], [x - r, spring]];
  if (pointed) pts.push([x - r * 0.72, spring - w * 0.42], [x, y - h], [x + r * 0.72, spring - w * 0.42]);
  else for (let i = 1; i < 8; i++) pts.push([x - Math.cos((i / 8) * Math.PI) * r, spring - Math.sin((i / 8) * Math.PI) * r]);
  pts.push([x + r, spring], [x + r, y]);
  return pts;
}
export function opening(p, l, x, y, w, h, tone = T.INK, pointed = false, frame = null) {
  if (frame !== null) p.add(l, frame, offset(archRing(x, y, w, h, pointed), 0.22));
  p.add(l + 1, tone, archRing(x, y, w, h, pointed));
}

export function flag(p, l, x, y, h, tone, dir = 1) {
  p.add(l, T.INK, rect(x - 0.07, y - h, x + 0.07, y));
  const f = [[x, y - h], [x + dir * 1.3, y - h + 0.15], [x + dir * 2.6, y - h - 0.1], [x + dir * 2.1, y - h + 0.6], [x + dir * 2.7, y - h + 1.2], [x + dir * 1.3, y - h + 1.35], [x, y - h + 1.2]];
  shape(p, l, tone, f, 0.1);
}

export function merlons(p, l, m, x0, x1, y, size = 0.8) {
  const under = p.spinning && !p.stage.open && p.stage.pieces.findLast((k) => k.items.length && k.kind !== "flat");
  if (under?.crown) return under.crown(m, size);
  const n = Math.max(2, Math.round((x1 - x0) / (size * 1.9)));
  const step = (x1 - x0 - size) / (n - 1);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step;
    shape(p, l, i / n > 0.6 ? m.d : m.l, rect(x, y - size, x + size, y + 0.05), INK * 0.7);
  }
}

export function coneRoof(p, x, y, w, h, roof) {
  p.card(x, y, () => coneRoofArt(p, x, y, w, h, roof));
}
function coneRoofArt(p, x, y, w, h, roof) {
  p.group();
  const e = w / 2;
  shape(p, 0, roof.l, [[x - e, y], [x, y - h], [x + e, y], [x + e * 0.5, y + 0.28], [x - e * 0.5, y + 0.28]]);
  p.add(2, roof.d, [[x, y - h], [x + e, y], [x + e * 0.5, y + 0.28], [x + e * 0.12, y + 0.3]]);
  for (let i = 1; i < 4; i++) {
    const f = i / 4;
    line(p, 3, T.HATCH, [[x - e * f, y - h * (1 - f)], [x, y - h * (1 - f) + 0.2], [x + e * f, y - h * (1 - f)]], 0.09);
  }
  p.add(3, T.INK, rect(x - 0.08, y - h - 0.9, x + 0.08, y - h + 0.1));
}

export function domeRing(x, y, rx, ry, n = 12) {
  return Array.from({ length: n + 1 }, (_, i) => [x - Math.cos((i / n) * Math.PI) * rx, y - Math.sin((i / n) * Math.PI) * ry]);
}
export function domeRoof(p, x, y, w, h, roof) {
  p.card(x, y, () => domeRoofArt(p, x, y, w, h, roof));
}
function domeRoofArt(p, x, y, w, h, roof) {
  p.group();
  const r = w / 2;
  shape(p, 0, roof.l, domeRing(x, y, r, h));
  const right = domeRing(x, y, r, h).filter(([px]) => px >= x + r * 0.15);
  p.add(2, roof.d, right.concat([[x + r * 0.35, y]]));
  for (const f of [-0.5, 0.05, 0.55]) line(p, 3, T.HATCH, [[x + r * f, y], [x + r * f * 0.8, y - h * 0.55], [x, y - h]], 0.09);
  p.add(3, T.INK, rect(x - 0.08, y - h - 0.9, x + 0.08, y - h + 0.1));
}

/**
 * Turm mit Grundlinie y. o: taper, roof ("cren" | {l,d} mit roofH/dome | null), win (Reihen), lit, flag, door
 */
export function tower(p, x, y, w, h, m, o = {}) {
  const art = () => towerArt(p, x, y, w, h, m, p.stage && p.stage.c < 0.3 ? { ...o, door: false } : o);
  if (w < 1.3 || p.stage?.open) p.card(x, y, art); else either(p, art, () => turret(p, x, y, w, h, m, o)); // dünne Türmchen bleiben ein Bild
}
function towerArt(p, x, y, w, h, m, o = {}) {
  const tw = w * (o.taper ?? 0.88), t = y - h;
  p.group();
  shape(p, 0, m.l, [[x - w / 2, y], [x - tw / 2, t], [x + tw / 2, t], [x + w / 2, y]]);
  p.add(2, m.d, [[x + w * 0.1, y], [x + tw * 0.1, t], [x + tw / 2, t], [x + w / 2, y]]);
  courses(p, 3, x, y, w, h, tw);
  const rows = o.win ?? Math.max(1, Math.floor(h / 4.5));
  for (let i = 0; i < rows; i++) {
    const yy = y - h * ((i + 0.75) / (rows + 0.35));
    const ww = Math.min(0.75, w * 0.17);
    opening(p, 4, x + (i % 2 ? w * 0.16 : -w * 0.14), yy + ww, ww, ww * 2.1, o.lit ? T.WINDOW : T.INK, o.pointed);
  }
  if (o.door) opening(p, 4, x, y, w * 0.34, Math.min(h * 0.4, w * 0.6), T.INK, o.pointed, m.d);
  const roof = o.roof === undefined ? "cren" : o.roof;
  if (roof === "cren") {
    p.group();
    const hw = tw * 0.62;
    shape(p, 0, m.l, [[x - tw / 2, t + 0.5], [x - hw, t - 0.2], [x - hw, t - 1.1], [x + hw, t - 1.1], [x + hw, t - 0.2], [x + tw / 2, t + 0.5]]);
    p.add(2, m.d, [[x + tw * 0.1, t + 0.5], [x + tw * 0.1, t - 1.1], [x + hw, t - 1.1], [x + hw, t - 0.2], [x + tw / 2, t + 0.5]]);
    merlons(p, 0, m, x - hw, x + hw, t - 1.1, Math.max(0.5, Math.min(0.85, tw * 0.17)));
  } else if (roof) {
    if (o.dome) domeRoof(p, x, t, tw * 1.12, o.roofH ?? tw * 0.6, roof);
    else coneRoof(p, x, t, tw * 1.3, o.roofH ?? tw * 1.3, roof);
  }
  if (o.flag !== undefined) { p.group(); flag(p, 0, x, t - (roof === "cren" ? 1.1 : roof ? (o.roofH ?? tw * 1.3) : 0), 3, o.flag); }
}

/** Gerade Mauer von x0 bis x1, Unterkante y. */
export function wall(p, x0, x1, y, h, m, o = {}) {
  either(p, () => wallArt(p, x0, x1, y, h, m, o), () => wallRun(p, [[x0, y], [x1, o.y1 ?? y]], h, m, o));
}
function wallArt(p, x0, x1, y, h, m, o = {}) {
  p.group();
  const y1 = o.y1 ?? y; // Unterkante rechts (für schräge Mauern)
  shape(p, 0, m.l, [[x0, y - h], [x1, y1 - h], [x1, y1], [x0, y]]);
  p.add(2, m.d, [[x0, y - h * 0.3], [x1, y1 - h * 0.36], [x1, y1], [x0, y]]);
  if (y1 === y) courses(p, 3, (x0 + x1) / 2, y, x1 - x0, h);
  if (o.cren !== false) {
    const s = o.size ?? 0.8, n = Math.max(2, Math.round((x1 - x0) / (s * 1.9)));
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), x = lerp(x0, x1 - s, f), yy = lerp(y, y1, f) - h;
      shape(p, 0, m.l, rect(x, yy - s, x + s, yy + 0.1), INK * 0.7);
    }
  }
}

/** Vorderseite eines runden Mauerrings: Mitte (x, y), Halbachsen rx/ry (ry = Wölbung nach vorn). */
export function ringWall(p, x, y, rx, ry, h, m, o = {}) {
  const at = (a) => [x - Math.cos(a) * rx, y + Math.sin(a) * ry];
  either(p, () => ringWallArt(p, at, rx, h, m, o), () => { // gedreht sieht man auch die Rückseite: der ganze Ring
    const n = Math.round((o.n ?? 22) * 1.6), part = o.a0 !== undefined || o.a1 !== undefined || o.half;
    const [a0, a1] = part ? [o.a0 ?? 0, o.a1 ?? Math.PI] : [0, TAU];
    wallRun(p, Array.from({ length: n + (part ? 1 : 0) }, (_, i) => at(lerp(a0, a1, i / n))), h, m, { ...o, closed: !part, ends: false, gap: null });
  });
  return at;
}
function ringWallArt(p, at, rx, h, m, o) {
  p.group();
  const a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI, n = o.n ?? 22;
  const low = [], high = [];
  for (let i = 0; i <= n; i++) {
    const q = at(lerp(a0, a1, i / n));
    low.push(q); high.push([q[0], q[1] - h]);
  }
  shape(p, 0, m.l, high.concat(low.slice().reverse()));
  const k = Math.floor(n * 0.62);
  p.add(2, m.d, high.slice(k).concat(low.slice(k).reverse()));
  p.add(2, m.d, low.map(([a, b]) => [a, b - h * 0.22]).concat(low.slice().reverse()));
  const marks = Math.round((rx * h) / 5);
  for (let i = 0; i < marks; i++) {
    const q = at(lerp(a0, a1, 0.08 + p.rng() * 0.84)), yy = q[1] - h * (0.2 + p.rng() * 0.65);
    p.add(3, T.HATCH, rect(q[0], yy, q[0] + 0.4 + p.rng() * 0.6, yy + 0.09));
  }
  if (o.cren !== false) {
    const s = o.size ?? 0.65, c = Math.round((rx * Math.abs(a1 - a0) * 0.8) / (s * 1.9));
    for (let i = 0; i <= c; i++) {
      const f = i / c, q = at(lerp(a0, a1, f));
      shape(p, 0, f > 0.62 ? m.d : m.l, rect(q[0] - s / 2, q[1] - h - s, q[0] + s / 2, q[1] - h + 0.1), INK * 0.6);
    }
  }
}

/**
 * Haus mit Grundlinie y. Standard ist die Traufseite, o.gable zeigt den Giebel.
 * o: rh (Dachhöhe), win, door (x-Anteil oder false), lit, chimney, beams, round
 */
export function house(p, x, y, w, h, m, roof, o = {}) {
  either(p, () => houseArt(p, x, y, w, h, m, roof, o), () => gableHouse(p, x, y, w, h, m, roof, { hip: o.gable ? 0 : 0.2, ...o }));
}
function houseArt(p, x, y, w, h, m, roof, o = {}) {
  p.group();
  const e = w / 2, t = y - h, rh = o.rh ?? h * 0.9;
  if (o.chimney) shape(p, 0, T.ROCK_M, rect(x + e * 0.42, t - rh - 0.9, x + e * 0.42 + 0.9, t - rh * 0.3), 0.2);
  p.group();
  if (o.gable) {
    shape(p, 0, m.l, [[x - e, y], [x - e, t], [x, t - rh], [x + e, t], [x + e, y]]);
    p.add(2, m.d, [[x + e * 0.35, y], [x + e * 0.35, t - rh * 0.6], [x + e, t], [x + e, y]]);
  } else {
    shape(p, 0, m.l, rect(x - e, t, x + e, y));
    p.add(2, m.d, rect(x + e * 0.35, t, x + e, y));
    p.add(2, m.d, rect(x - e, t, x + e, t + h * 0.16));
  }
  if (o.beams) {
    for (const f of [-0.97, -0.35, 0.3, 0.93]) p.add(3, T.BARK_D, rect(x + e * f - 0.1, t, x + e * f + 0.1, y));
    p.add(3, T.BARK_D, rect(x - e, t + h * 0.45, x + e, t + h * 0.45 + 0.18));
  }
  const nW = o.win ?? Math.max(1, Math.round(w / 3));
  const ws = Math.min(0.9, h * 0.3);
  for (let i = 0; i < nW; i++) {
    const wx = x - e + (w * (i + 0.5)) / nW;
    if (o.door !== false && Math.abs(wx - (x + e * (o.door ?? 0))) < ws * 1.1) continue;
    const r = o.round ? oval(wx, t + h * 0.45, ws * 0.55, ws * 0.55, 10) : rect(wx - ws * 0.4, t + h * 0.25, wx + ws * 0.4, t + h * 0.25 + ws);
    p.add(4, T.INK, offset(r, 0.13));
    p.add(5, o.lit === false ? T.ROCK_D : T.WINDOW, r);
    p.add(6, T.INK, rect(wx - 0.05, t + h * 0.25, wx + 0.05, t + h * 0.25 + ws));
  }
  if (o.door !== false) opening(p, 4, x + e * (o.door ?? 0), y, Math.min(1.3, w * 0.26), h * 0.62, T.BARK_D, false, T.INK);
  p.group();
  if (o.gable) {
    for (const s of [-1, 1]) {
      shape(p, 0, s < 0 ? roof.l : roof.d, [[x, t - rh - 0.5], [x + s * (e + 0.7), t + 0.35], [x + s * (e + 0.35), t + 0.85], [x, t - rh + 0.35]], 0.22);
    }
  } else {
    const r = [[x - e - 0.6, t + 0.35], [x - e * 0.8, t - rh], [x + e * 0.8, t - rh], [x + e + 0.6, t + 0.35]];
    shape(p, 0, roof.l, r);
    p.add(2, roof.d, [[x + e * 0.3, t - rh], r[2], r[3], [x + e * 0.42, t + 0.35]]);
    const rows = Math.max(2, Math.round(rh / 0.9));
    for (let i = 1; i < rows; i++) {
      const f = i / rows, xx = lerp(e * 0.8, e + 0.6, f), yy = lerp(t - rh, t + 0.35, f);
      p.add(3, T.HATCH, rect(x - xx, yy, x + xx, yy + 0.08));
      for (let k = 0; k < w * 0.7; k++) {
        const tx = x - xx + p.rng() * xx * 1.95;
        p.add(3, T.HATCH, rect(tx, yy, tx + 0.08, yy + rh / rows * 0.7));
      }
    }
  }
  if (o.chimney === "smoke") smoke(p, x + e * 0.42 + 0.45, t - rh - 1);
}

export function smoke(p, x, y, size = 1) {
  p.card(x, y, () => smokeArt(p, x, y, size));
}
function smokeArt(p, x, y, size = 1) {
  p.group();
  for (let i = 0; i < 5; i++) {
    p.add(i, T.SMOKE, blob(x + Math.sin(i * 1.1) * 0.5 * size + i * 0.55 * size, y - i * 1.25 * size, (0.5 + i * 0.28) * size, (0.42 + i * 0.2) * size, 12, p.rng, 0.08));
  }
}

/** Lose Grasbüschel um ein Bauwerk. Es steht direkt auf dem Gelände, ohne eigene Bodenfläche. */
export function tufts(p, x, y, rx, ry, tone = T.LEAF_D) {
  p.group();
  for (let i = 0; i < rx * 0.9; i++) {
    const a = p.rng() * TAU, d = Math.sqrt(p.rng()) * 1.12;
    const gx = x + Math.cos(a) * rx * d, gy = y + Math.sin(a) * ry * d;
    p.card(gx, gy, () => { for (const k of [-0.25, 0, 0.25]) p.add(0, tone, stroke(gx + k * 0.6, gy, gx + k * 1.4, gy - 0.65, 0.13, 0.04), GRASS_FX); });
  }
}
const GRASS_FX = fx({ a: 0.7 });

/** Verfärbter Boden (Asche, Sand, Erde), der ohne Rand ins Gelände ausläuft. */
export function soil(p, x, y, rx, ry, tone) {
  p.flat(() => soilArt(p, x, y, rx, ry, tone));
}
function soilArt(p, x, y, rx, ry, tone) {
  p.group();
  p.add(0, tone, chaikin(blob(x, y, rx, ry, 16, p.rng, 0.16), 1), SOIL_FX);
}
const SOIL_FX = fx({ soft: true, a: 0.55 });

/** Wasserfläche mit Wellenstrichen. Ohne ink läuft das Ufer weich aus, statt als Scheibe unter dem Ort zu liegen. */
export function water(p, ring, x, y, rx, ry, ink = 0) {
  p.flat(() => waterArt(p, ring, x, y, rx, ry, ink));
}
function waterArt(p, ring, x, y, rx, ry, ink = 0) {
  if (p.shore) { stream(p, p.shore.stream); return; } // hier liegt schon das Wasser der Karte
  p.group();
  if (ink) shape(p, 0, T.WATER, ring, ink);
  else p.add(1, T.WATER, offset(ring, -Math.min(0.9, ry * 0.25)), fx({ feather: Math.min(2.2, ry * 0.6), a: 0.8 }));
  for (let i = 0; i < rx * 1.3; i++) {
    const a = p.rng() * TAU, d = Math.sqrt(p.rng()) * 0.82;
    const wx = x + Math.cos(a) * rx * d, wy = y + Math.sin(a) * ry * d, l = 0.6 + p.rng() * 1.2;
    line(p, 2, i % 4 ? T.WATER_L : T.FOAM, [[wx - l, wy], [wx - l * 0.4, wy - 0.18], [wx + l * 0.3, wy + 0.05], [wx + l, wy - 0.1]], 0.16, 0.05);
  }
}
/** Flussbett zwischen zwei Uferlinien, die Enden bleiben offen und gehen in den Fluss der Karte über. */
function stream(p, banks) {
  if (!banks || p.streamed) return;
  p.streamed = true;
  p.group();
  const [a, b] = banks.map((q) => chaikin(q, 2, false));
  p.add(0, T.RIVER, a.concat(b.slice().reverse()));
  for (const bank of [a, b]) line(p, 1, T.RIVER_BANK, bank, 0.2, 0.2);
  for (let i = 0; i < 9; i++) {
    const k = Math.floor((0.1 + p.rng() * 0.75) * (a.length - 2)), f = 0.2 + p.rng() * 0.6;
    const at = (n) => [lerp(a[n][0], b[n][0], f), lerp(a[n][1], b[n][1], f)];
    line(p, 2, i % 3 ? T.WATER_L : T.FOAM, [at(k), at(k + 1), at(k + 2)], 0.16, 0.05);
  }
}
export function pond(p, x, y, rx, ry) { water(p, chaikin(blob(x, y, rx, ry, 18, p.rng, 0.05), 1), x, y, rx, ry); }

const FALL = fx({ a: 0.82, feather: 0.12 }), FALL_INK = fx({ a: 0.4 });
/** Wasserfall von (x, y0) bis y1. */
export function waterfall(p, x, y0, y1, w) {
  p.panel(x, y1, () => waterfallArt(p, x, y0, y1, w), { front: true });
}
function waterfallArt(p, x, y0, y1, w) {
  p.group();
  // Kante oben rund über den Fels gelegt, Seiten ungleich, unten in Gischt aufgelöst
  const N = 7, edge = (s, d) => Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return [x + s * (w * (0.34 + 0.28 * Math.min(1, t * 1.6)) + d + (i && i < N ? (p.rng() - 0.5) * w * 0.12 : 0)), lerp(y0, y1, t)]; });
  const fall = (d) => [[x, y0 - w * 0.12 - d], ...edge(1, d), ...edge(-1, d).reverse()];
  p.add(0, T.INK, fall(0.14), FALL_INK);
  p.add(1, T.WATER_L, fall(0), FALL);
  const n = Math.max(3, Math.round(w * 2.6));
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n - 0.5, len = 0.3 + p.rng() * 0.6, s = p.rng() * (1 - len);
    line(p, 2, i % 2 ? T.FOAM : T.WATER, [[x + f * w, lerp(y0, y1, s)], [x + f * w * 1.2, lerp(y0, y1, s + len)]], 0.2, 0.08);
  }
  for (let i = 0; i < w * 3; i++) p.add(3, T.FOAM, blob(x + (p.rng() - 0.5) * w * 1.6, y1 + (p.rng() - 0.5) * 0.8, 0.3 + p.rng() * 0.5, 0.25 + p.rng() * 0.25, 9, p.rng, 0.1));
}

/** Felsmasse aus grobem Umriss, gezeichnet wie die Berge ringsum: gebrochener Grat, Klüfte, helle Platten. split = x-Lage der Lichtkante. */
export function cliff(p, outline, split, m = p.stone ?? ROCK_OF[p.range?.tones] ?? ROCK_OF.rock) {
  const low = Math.max(...outline.map((q) => q[1])), xs = outline.map((q) => q[0]);
  p.card((Math.min(...xs) + Math.max(...xs)) / 2, low, () => cliffArt(p, outline, split, m), { rock: true });
}
function cliffArt(p, outline, split, m) {
  p.group();
  const ring = outline.flatMap((a, i) => {
    const b = outline[(i + 1) % outline.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.8));
    return Array.from({ length: n }, (_, k) => [lerp(a[0], b[0], k / n) + (k ? (p.rng() - 0.5) * 1.1 : 0), lerp(a[1], b[1], k / n) + (k ? (p.rng() - 0.6) * 1.3 : 0)]);
  });
  const xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0;
  const f = y1 > 0 ? fx({ foot: { y: y1, len: p.stone ? H * 0.55 : Math.min(6, H * 0.3) } }) : null; // im Gebirge geht der Fuß in den Hang über
  const span = (x) => { // oberer und unterer Rand an der Stelle x
    const cut = [];
    ring.forEach(([ax, ay], i) => { const [bx, by] = ring[(i + 1) % ring.length]; if (ax > x !== bx > x) cut.push(ay + ((x - ax) / (bx - ax)) * (by - ay)); });
    return cut.length > 1 ? [Math.min(...cut), Math.max(...cut)] : null;
  };
  p.add(0, T.INK, offset(ring, 0.4 * NIB), f);
  p.add(1, m.l, ring, f);
  p.add(2, m.d, clip(ring, split + H * 0.08, y0, split - H * 0.08, y1), f);
  const n = Math.max(3, Math.round(W / 2.1));
  for (let i = 0; i < n; i++) {
    const x = x0 + (W * (i + 0.2 + p.rng() * 0.6)) / n, s = span(x);
    if (!s || s[1] - s[0] < 2.4) continue;
    const [top, bottom] = s, h = bottom - top, len = h * (0.32 + p.rng() * 0.4), w = Math.min(0.9, 0.3 + W * 0.018), from = top + h * 0.06, bend = (p.rng() - 0.5) * w;
    const lit = x < split, near = span(x - w * 2.2);
    if (lit && near && i % 2) p.add(3, m.hi, [[x - w * 2, Math.max(near[0], top) + h * 0.05], [x - w * 0.2, from], [x - w * 0.3, from + len * 0.55], [x - w * 1.5, from + len * 0.8]], f); // Platte im Licht
    p.add(4, lit ? m.d : T.HATCH, [[x, from], [x + w * 0.7, from + len * 0.3], [x + bend, from + len], [x - w * 0.4, from + len * 0.45]], f); // Kluft
  }
}

/** Teil des Polygons rechts der Geraden durch (ax, ay) und (bx, by). */
export function clip(ring, ax, ay, bx, by) {
  const side = ([x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], sa = side(a), sb = side(b);
    if (sa <= 0) out.push(a);
    if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) {
      const f = sa / (sa - sb);
      out.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]);
    }
  }
  return out;
}

export const DARK_ROCK = { l: T.MORD_M, d: T.MORD_D, hi: T.ASH };
export const ROCK_OF = { rock: { l: T.ROCK_M, d: T.ROCK_D, hi: T.ROCK_L }, grim: { l: T.ROCK_D, d: T.MORD_M, hi: T.ROCK_M }, mordor: DARK_ROCK, ash: DARK_ROCK };
const CRAG_FORM = { snow: "chalk", sharp: "horn", crag: "alp", mordor: "blade" };

/** Berg als Teil eines Ortes. Er nimmt die Form des Gebirges an, in dem der Ort liegt, kind gilt nur abseits davon. */
export function crag(p, x, y, hw, h, kind = "crag") {
  p.card(x, y, () => cragArt(p, x, y, hw, h, kind));
}
function cragArt(p, x, y, hw, h, kind) {
  p.group();
  const style = kind === "mordor" ? { form: "blade", tones: "mordor" } : p.range ? { form: p.range.form, tones: p.range.tones } : { form: CRAG_FORM[kind] ?? "alp" };
  buildMassif(p, 0, style, { px: x, baseY: y, hw: hw * 1.1, H: h }, p.rng);
}

export function nature(p, sprite, x, y, w, h) {
  p.card(x, y, () => natureArt(p, sprite, x, y, w, h), { mirror: false, tree: true });
}
function natureArt(p, sprite, x, y, w, h) {
  p.group();
  drawObject(p, { sprite, x, y: y - h * 0.46, w, h, sort: 0 }, p.rng);
}

export function column(p, x, y, w, h, m = MAT.white) {
  p.card(x, y, () => columnArt(p, x, y, w, h, m));
}
function columnArt(p, x, y, w, h, m = MAT.white) {
  shape(p, 0, m.l, rect(x - w / 2, y - h, x + w / 2, y), 0.18);
  p.add(2, m.d, rect(x + w * 0.1, y - h, x + w / 2, y));
  shape(p, 2, m.l, rect(x - w * 0.75, y - h - 0.35, x + w * 0.75, y - h), 0.14);
}

/** Verfallene Mauer mit gezackter Oberkante. */
export function ruinWall(p, x0, x1, y, h, m, o = {}) {
  either(p, () => ruinWallArt(p, x0, x1, y, h, m, o), () => ruinRun(p, x0, x1, y, h, m, { ...o, ruin: true }));
}
function ruinWallArt(p, x0, x1, y, h, m, o = {}) {
  p.group();
  const n = Math.max(3, Math.round((x1 - x0) / 1.3));
  const top = [];
  for (let i = 0; i <= n; i++) {
    const hh = h * (0.45 + p.rng() * 0.55) * (o.fall ? lerp(1, 0.35, i / n) : 1);
    top.push([lerp(x0, x1, i / n), y - hh]);
    if (i < n && p.rng() < 0.7) top.push([lerp(x0, x1, (i + 0.95) / n), y - hh]);
  }
  shape(p, 0, m.l, top.concat([[x1, y], [x0, y]]));
  p.add(2, m.d, rect(x0, y - h * 0.18, x1, y));
  courses(p, 3, (x0 + x1) / 2, y, x1 - x0 - 0.4, h * 0.42);
  if (o.arches) for (let i = 0; i < o.arches; i++) opening(p, 4, lerp(x0, x1, (i + 0.5) / o.arches), y, Math.min(1.8, ((x1 - x0) / o.arches) * 0.5), h * 0.42, T.INK, o.pointed, m.d);
  if (o.ivy) for (let i = 0; i < 4; i++) p.add(6, T.MOSS, blob(lerp(x0, x1, p.rng()), y - h * 0.4 * p.rng(), 0.7, 0.5, 8, p.rng, 0.25));
}

/** Loses Gestein, von hinten nach vorn gestapelt: jeder Stein mit Oberseite im Licht, Schattenseite und flachem Fuß. */
export function rubble(p, x, y, rx, n, m = MAT.stone) {
  p.group();
  const stones = Array.from({ length: n }, (_, i) => [x + (p.rng() + p.rng() - 1) * rx, y + (p.rng() - 0.5) * 1.4, 0.3 + p.rng() ** 2 * 0.75, i]).sort((a, b) => a[1] - b[1]);
  stones.forEach(([bx, by, s, i], k) => {
    const j = () => (p.rng() - 0.5) * 0.22 * s, at = (a, b) => [bx + a * s + j(), by + b * s + j()], l = k * 3;
    const [a, b, c, d, e, f, g] = [at(-1, 0), at(-0.78, -0.62), at(-0.1, -0.95), at(0.62, -0.7), at(1, -0.12), at(0.7, 0.24), at(-0.72, 0.24)], mid = at(0.16, -0.36);
    p.card(bx, by, () => {
      shape(p, l, i % 3 ? m.l : m.d, [a, b, c, d, e, f, g], 0.13);
      p.add(l + 2, i % 3 ? m.d : T.ROCK_D, [c, d, e, f, [mid[0], f[1]], mid], RUBBLE_SHADE);
    });
  });
  p.group(); // Was danach kommt, liegt davor
}
const RUBBLE_SHADE = fx({ a: 0.75 });

export function path(p, pts, w0, w1, tone = T.EARTH) {
  p.flat(() => pathArt(p, pts, w0, w1, tone));
}
function pathArt(p, pts, w0, w1, tone = T.EARTH) {
  p.group();
  const c = chaikin(pts, 2, false), n = c.length - 1, ph = p.rng() * TAU; // Enden laufen aus, der Rand ist ungleich ausgetreten
  const long = n < 8 ? Array.from({ length: 13 }, (_, i) => { const f = (i / 12) * n, k = Math.min(n - 1, Math.floor(f)); return [lerp(c[k][0], c[k + 1][0], f - k), lerp(c[k][1], c[k + 1][1], f - k)]; }) : c;
  const m = long.length - 1, l = [], r = [];
  long.forEach(([x, y], i) => {
    const [ax, ay] = long[Math.max(0, i - 1)], [bx, by] = long[Math.min(m, i + 1)], d = Math.hypot(bx - ax, by - ay) || 1, t = i / m;
    const end = Math.min(1, Math.min(t, 1 - t) * 6 + 0.35), w = lerp(w0, w1, t) * 0.5 * end, nx = -(by - ay) / d, ny = (bx - ax) / d;
    const a = w * (1 + 0.2 * Math.sin(t * 17 + ph)), b = w * (1 + 0.2 * Math.sin(t * 13 + ph * 2));
    l.push([x + nx * a, y + ny * a]); r.push([x - nx * b, y - ny * b]);
  });
  p.add(0, tone, l.concat(r.reverse()), PATH_FX);
}
const PATH_FX = fx({ a: 0.62, feather: 0.7 });

export function fence(p, x0, x1, y, h = 1.2) {
  p.panel((x0 + x1) / 2, y, () => fenceArt(p, x0, x1, y, h));
}
function fenceArt(p, x0, x1, y, h) {
  p.group();
  const n = Math.round((x1 - x0) / 0.9);
  for (let i = 0; i <= n; i++) shape(p, 0, T.BARK_L, rect(lerp(x0, x1, i / n) - 0.12, y - h, lerp(x0, x1, i / n) + 0.12, y), 0.1);
  for (const f of [0.35, 0.75]) shape(p, 2, T.BARK_L, rect(x0, y - h * f - 0.1, x1, y - h * f + 0.1), 0.08);
}

export function boat(p, x, y, s, sail = T.WHITE) {
  p.card(x, y, () => boatArt(p, x, y, s, sail), { slim: 0.55 });
}
function boatArt(p, x, y, s, sail = T.WHITE) {
  if (p.shore && !p.shore.boats) return;
  p.group();
  const q = (dx, dy) => [x + dx * s, y + dy * s];
  shape(p, 0, T.BARK_L, [q(-3, -0.9), q(-2, 0.4), q(1.8, 0.4), q(3.4, -1.7), q(2.2, -0.7)], 0.18);
  p.add(2, T.BARK_D, [q(-2.4, -0.2), q(-2, 0.4), q(1.8, 0.4), q(2.3, -0.2)]);
  p.add(2, T.INK, rect(x - 0.09 * s, y - 6 * s, x + 0.09 * s, y - 0.6 * s));
  shape(p, 2, sail, [q(0.15, -5.8), q(2.3, -3.4), q(2, -1.5), q(0.15, -1.3)], 0.14);
  p.add(4, T.HATCH, [q(1.2, -4.6), q(2.3, -3.4), q(2, -1.5), q(1.2, -1.4)]);
}

/** Bogenbrücke zwischen x0 und x1, Fahrbahn bei y. gap = [f0, f1] lässt die Mitte einstürzen. */
export function bridge(p, x0, x1, y, h, arches, m, o = {}) {
  either(p, () => bridgeArt(p, x0, x1, y, h, arches, m, o), () => archBridge(p, [x0, y], [x1, y], h, arches, m, o));
}
function bridgeArt(p, x0, x1, y, h, arches, m, o = {}) {
  p.group();
  const w = (x1 - x0) / arches;
  const rise = o.rise ?? 0;
  const deck = (x) => y - Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * rise;
  for (let i = 0; i < arches; i++) {
    const a = x0 + i * w, b = a + w, mid = (i + 0.5) / arches;
    if (o.gap && mid > o.gap[0] && mid < o.gap[1]) continue;
    const under = [];
    for (let k = 0; k <= 8; k++) under.push([b - w * 0.14 - (w * 0.72 * k) / 8, y + h - Math.sin((k / 8) * Math.PI) * h * 0.72]);
    const ring = [[a, deck(a) - 0.5], [(a + b) / 2, deck((a + b) / 2) - 0.5], [b, deck(b) - 0.5], [b, y + h], ...under, [a, y + h]];
    shape(p, 0, m.l, ring);
    p.add(2, m.d, [[a, deck(a) + 0.5], [(a + b) / 2, deck((a + b) / 2) + 0.4], [b, deck(b) + 0.5], [b, deck(b) + 0.85], [(a + b) / 2, deck((a + b) / 2) + 0.75], [a, deck(a) + 0.85]]);
    for (let k = 0; k < 4; k++) p.add(3, T.HATCH, rect(a + p.rng() * w * 0.8, deck(a) + 0.1, a + p.rng() * w * 0.8 + 0.1, deck(a) + 0.4));
  }
}

// ---------------------------------------------------------------------------------------------- Auenland & Eriador
export function hobbitHole(p, x, y, w, h, o = {}) {
  p.card(x, y - 0.2, () => holeMound(p, x, y, w, h, o));
  p.panel(x, y, () => holeFront(p, x, y, w, h, o), { front: true, near: 0.4 });
  if (o.chimney) smoke(p, x + w * 0.2 + 0.45, y - h - 1.9, 0.9);
}
/** Grüner Hügel, von allen Seiten gleich. */
function holeMound(p, x, y, w, h, o) {
  p.group();
  const mound = chaikin([[x - w / 2, y], [x - w * 0.42, y - h * 0.55], [x - w * 0.2, y - h * 0.95], [x + w * 0.12, y - h], [x + w * 0.36, y - h * 0.62], [x + w / 2, y]], 2);
  shape(p, 0, T.GRASS, mound);
  p.add(2, T.LEAF_D, clip(mound, x + w * 0.26, y - h, x + w * 0.16, y));
  p.add(3, T.GRASS_L, chaikin([[x - w * 0.38, y - h * 0.5], [x - w * 0.2, y - h * 0.86], [x + w * 0.02, y - h * 0.9], [x - w * 0.18, y - h * 0.6]], 2));
  for (let i = 0; i < w * 1.4; i++) { const gx = x + (p.rng() - 0.5) * w * 0.7, gy = y - h * (0.55 + p.rng() * 0.25); p.add(4, i % 4 ? T.LEAF_D : T.WHITE, i % 4 ? stroke(gx, gy, gx + 0.1, gy - 0.5, 0.12, 0.04) : oval(gx, gy, 0.14, 0.12, 5)); }
  if (o.chimney) { shape(p, 4, T.ROOF_R, rect(x + w * 0.2, y - h - 1.3, x + w * 0.2 + 0.9, y - h * 0.78), 0.18); shape(p, 4, T.ROCK_M, rect(x + w * 0.2 - 0.15, y - h - 1.6, x + w * 0.2 + 1.05, y - h - 1.2), 0.12); }
}
/** Holzfassade mit runder Tür, nur von vorn zu sehen. */
function holeFront(p, x, y, w, h, o) {
  p.group();
  const r = Math.min(h * 0.33, 1.9), dy = y - r * 1.05;
  // Holzfassade, runde Tür mit Messingknauf, runde Fenster
  shape(p, 0, T.THATCH, archRing(x, y, r * 2.7, r * 2.5), 0.18);
  p.add(2, T.INK, oval(x, dy, r * 1.02, r * 1.02, 22)); p.add(3, T.BARK_L, oval(x, dy, r * 0.96, r * 0.96, 22));
  p.add(4, T.INK, oval(x, dy, r * 0.82, r * 0.82, 22)); p.add(5, o.door ?? T.DOOR, oval(x, dy, r * 0.76, r * 0.76, 22));
  for (const f of [-0.4, -0.13, 0.13, 0.4]) { const hh = Math.sqrt(0.55 - f * f) * r; p.add(6, T.HATCH, rect(x + f * r - 0.04, dy - hh, x + f * r + 0.04, dy + hh)); }
  p.add(7, T.GOLD, oval(x, dy, 0.13 * r, 0.13 * r, 9));
  const wins = o.wins ?? [-1, 1];
  for (const s of wins) {
    const wx = x + s * w * 0.3, wr = r * 0.46, wy = y - r * 1.05;
    p.add(3, T.INK, oval(wx, wy, wr * 1.5, wr * 1.5, 16)); p.add(4, T.BARK_L, oval(wx, wy, wr * 1.32, wr * 1.32, 16));
    p.add(5, T.INK, oval(wx, wy, wr * 1.08, wr * 1.08, 16)); p.add(6, T.WINDOW, oval(wx, wy, wr, wr, 16));
    p.add(7, T.INK, rect(wx - 0.05, wy - wr, wx + 0.05, wy + wr)); p.add(7, T.INK, rect(wx - wr, wy - 0.05, wx + wr, wy + 0.05));
    for (let i = 0; i < 5; i++) p.add(8, [T.ROOF_R, T.WHITE, T.GOLD][i % 3], oval(wx - wr + i * wr * 0.5, wy + wr * 1.45, 0.17, 0.15, 6));
  }
}
