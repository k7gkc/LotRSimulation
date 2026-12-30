/**
 * Baukasten für echte Körper (solid_kit.js). Ein Körper besteht aus Flächen im Raum: x nach Osten, y nach Süden, z hoch.
 * Anders als die Zeichnungen aus hires_solids.js wird er einmal gebaut und liegt dann auf der Grafikkarte. Welche Seite man
 * sieht, was was verdeckt, Licht und Schatten rechnet solid_layer.js in jedem Bild neu.
 *
 * Eine Ecke hat 12 Zahlen: Ort (3), Richtung der Fläche (3), Lage auf der Fläche 0 bis 1 (2), Breite und Höhe (2), Stoff, Kanten.
 */

export const STUFF = Object.freeze({ STONE: 0, ROCK: 1, FIRE: 2, DARK: 3, EYE: 4, ROOF: 5, WALL: 6, GREEN: 7, WINDOW: 8, WATER: 9, FALL: 10 });
/** Kanten mit Tusche: SIDES senkrecht, ENDS waagrecht. */
export const EDGE = Object.freeze({ NONE: 0, SIDES: 1, ENDS: 2, ALL: 3 });
export const STRIDE = 12;

const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const size = (a) => Math.hypot(...a);
export const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export class Solid {
  constructor() { this.data = []; }

  /** Viereck a b (unten), c d (oben), a unter d. */
  quad(a, b, c, d, stuff = STUFF.STONE, edge = EDGE.SIDES) {
    let n = cross(minus(c, a), minus(d, b));
    const len = size(n);
    if (len < 1e-6) return this;
    n = n.map((v) => v / len);
    const low = size(minus(b, a)), top = size(minus(c, d)), tall = size(minus(lerp3(d, c, 0.5), lerp3(a, b, 0.5)));
    const put = (p, s, t, w) => this.data.push(...p, ...n, s, t, w, tall, stuff, edge);
    put(a, 0, 0, low); put(b, 1, 0, low); put(c, 1, 1, top);
    put(a, 0, 0, low); put(c, 1, 1, top); put(d, 0, 1, top);
    return this;
  }

  /** Mantel über Ringe gleicher Eckenzahl, von unten nach oben. each bekommt je Fläche { k, i, at(u, v, raus) }. */
  loft(rings, { stuff, edge, each } = {}) {
    for (let k = 0; k + 1 < rings.length; k++) {
      const [low, top] = [rings[k], rings[k + 1]], n = low.length, mid = top.concat(low).reduce((m, p) => m.map((v, i) => v + p[i] / (2 * n)), [0, 0, 0]);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, [a, b, c, d] = [low[i], low[j], top[j], top[i]];
        this.quad(a, b, c, d, stuff, edge);
        if (!each) continue;
        const face = lerp3(lerp3(a, b, 0.5), lerp3(d, c, 0.5), 0.5), flat = [face[0] - mid[0], face[1] - mid[1]], r = Math.hypot(...flat) || 1;
        each({ k, i, angle: Math.atan2(flat[1], flat[0]), at: (u, v, out = 0.12) => { const p = lerp3(lerp3(a, b, u), lerp3(d, c, u), v); return [p[0] + (flat[0] / r) * out, p[1] + (flat[1] / r) * out, p[2]]; } });
      }
    }
    return this;
  }

  /** Deckel auf einem Ring. */
  cap(ring, stuff, edge = EDGE.NONE) {
    const mid = ring.reduce((m, p) => m.map((v, i) => v + p[i] / ring.length), [0, 0, 0]);
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; this.quad(p, q, lerp3(mid, q, 0.01), lerp3(mid, p, 0.01), stuff, edge); });
    return this;
  }

  /** Senkrechte Platte: Umriss [Abstand von der Achse, Höhe] in Richtung angle, thick dick. */
  fin(outline, angle, thick, { stuff, cx = 0, cy = 0 } = {}) {
    const [c, s] = [Math.cos(angle), Math.sin(angle)], at = ([r, z], side) => [cx + c * r - s * side, cy + s * r + c * side, z];
    const left = outline.map((q) => at(q, -thick / 2)), right = outline.map((q) => at(q, thick / 2));
    outline.forEach((_, i) => { const j = (i + 1) % outline.length; this.quad(left[i], right[i], right[j], left[j], stuff, EDGE.SIDES); });
    for (const face of [left, right]) for (let i = 1; i + 1 < face.length; i++) this.quad(face[0], face[i], face[i + 1], lerp3(face[0], face[i + 1], 0.01), stuff, EDGE.NONE);
    return this;
  }

  /** Balken von a nach b mit quadratischem Querschnitt. */
  beam(a, b, wide, high, stuff) {
    const d = minus(b, a), l = Math.hypot(d[0], d[1]) || 1, side = [(-d[1] / l) * wide / 2, (d[0] / l) * wide / 2];
    const ends = [a, b].map(([x, y, z]) => [[x - side[0], y - side[1], z], [x + side[0], y + side[1], z], [x + side[0], y + side[1], z + high], [x - side[0], y - side[1], z + high]]);
    return this.loft(ends, { stuff, edge: EDGE.SIDES });
  }

  /** Alles um k vergrößert nach (x, y, z) gestellt, fertig für die Grafikkarte. */
  build(k, [x, y, z]) {
    const out = new Float32Array(this.data);
    for (let o = 0; o < out.length; o += STRIDE) { out[o] = x + out[o] * k; out[o + 1] = y + out[o + 1] * k; out[o + 2] = z + out[o + 2] * k; out[o + 8] *= k; out[o + 9] *= k; }
    return out;
  }
}

/** Quader oder Haus: Mitte (cx, cy) am Boden z, Breite quer zu angle, Tiefe entlang angle, Höhe. roof: Höhe des Firsts, along: First quer zur Tiefe. */
Solid.prototype.box = function ([cx, cy, z], angle, wide, deep, high, { stuff, roof = 0, tiles = STUFF.ROOF, along = true, edge = EDGE.SIDES } = {}) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)], at = (u, v, h) => [cx + c * v - s * u, cy + s * v + c * u, z + h], [w, d] = [wide / 2, deep / 2];
  const foot = [[-w, -d], [w, -d], [w, d], [-w, d]], low = foot.map(([u, v]) => at(u, v, 0)), top = foot.map(([u, v]) => at(u, v, high));
  this.loft([low, top], { stuff, edge });
  if (!roof) return this.cap(top, stuff);
  const [p, q] = along ? [at(-w, 0, high + roof), at(w, 0, high + roof)] : [at(0, -d, high + roof), at(0, d, high + roof)], [a, b, e, f] = top;
  if (along) { this.quad(a, b, q, p, tiles, EDGE.ALL).quad(e, f, p, q, tiles, EDGE.ALL).quad(b, e, lerp3(q, e, 0.01), q, stuff, EDGE.NONE).quad(f, a, lerp3(p, a, 0.01), p, stuff, EDGE.NONE); }
  else { this.quad(b, e, q, p, tiles, EDGE.ALL).quad(f, a, p, q, tiles, EDGE.ALL).quad(a, b, lerp3(p, b, 0.01), p, stuff, EDGE.NONE).quad(e, f, lerp3(q, f, 0.01), q, stuff, EDGE.NONE); }
  return this;
};

/** Vieleck mit n Ecken um (cx, cy). flute: jede zweite Ecke liegt um diesen Anteil weiter innen. */
export const ring = (n, r, z, { cx = 0, cy = 0, rot = 0, flute = 0 } = {}) => Array.from({ length: n }, (_, i) => {
  const a = rot + (i / n) * Math.PI * 2, q = r * (i % 2 ? 1 - flute : 1);
  return [cx + Math.cos(a) * q, cy + Math.sin(a) * q, z];
});
