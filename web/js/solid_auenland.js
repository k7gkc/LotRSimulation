/**
 * Gemeinsame Bauteile für das Auenland (solid_auenland.js). Verwendet von Hobbingen und den übrigen
 * zwölf Orten im Auenland. Gedämpfte, erwachsene Proportionen und Farben – keine bunten Türen, keine Pilzformen.
 * Aufbau auf solid_kit.js und solid_parts.js. Maße in Daten-Pixeln, z ist die Höhe über dem Fuß.
 */

import { EDGE, STUFF, lerp3, ring } from "./solid_kit.js";
import { TAU, dice, frameAt, house, mound, opening, tree, walkLine, lengthOf } from "./solid_parts.js";

/** Niedrige Steinmauer längs eines Linienzugs [x, y, z?], etwa als Vorgarten- oder Wegmauer. */
export function stoneWall(b, line, { high = 0.14, thick = 0.08, sink = 0.10, stuff = STUFF.STONE, plain = false } = {}) {
  if (plain) return b;
  const total = lengthOf(line), n = Math.max(1, Math.round(total / 0.36));
  for (let i = 0; i < n; i++) {
    const [ax, ay, dx, dy] = walkLine(line, (i / n) * total);
    const [bx, by] = walkLine(line, ((i + 1) / n) * total);
    const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
    const len = Math.hypot(bx - ax, by - ay);
    const z0 = line[0][2] ?? 0;
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    b.box([mx, my, z0 - sink], ang, len * 1.04, thick, high + sink, { stuff, edge: EDGE.NONE });
  }
  return b;
}

/** Niedrige grüne Hecke längs eines Linienzugs [x, y, z?]. */
export function hedgerow(b, line, { high = 0.15, thick = 0.11, sink = 0.08, stuff = STUFF.GREEN, plain = false } = {}) {
  if (plain) return b;
  const total = lengthOf(line), n = Math.max(1, Math.round(total / 0.38));
  for (let i = 0; i < n; i++) {
    const [ax, ay, dx, dy] = walkLine(line, (i / n) * total);
    const [bx, by] = walkLine(line, ((i + 1) / n) * total);
    const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
    const len = Math.hypot(bx - ax, by - ay);
    const z0 = line[0][2] ?? 0;
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    b.box([mx, my, z0 - sink], ang, len * 1.08, thick, high + sink, { stuff, edge: EDGE.NONE });
  }
  return b;
}

/** Schlichtes rundes Element auf einer Wand (für Türrahmen um eine runde Tür). */
function roundRing(b, at, u, v, z, rIn, rOut, stuff) {
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU;
    const p = (a, r) => at(u + Math.cos(a) * r, v + 0.008, z + Math.sin(a) * r);
    b.quad(p(a0, rOut), p(a1, rOut), p(a1, rIn), p(a0, rIn), stuff, EDGE.NONE);
  }
}

/**
 * Hobbithöhle als wiederverwendbares Bauteil für alle Orte im Auenland.
 *
 * @param {Solid} b - Ziel-Solid
 * @param {number[]} pos - [x, y, z] Mitte der Front am Boden (Fußpunkt der Tür)
 * @param {number} angle - Blickrichtung der Vorderseite im Bogenmaß (Math.PI / 2 = nach Süden)
 * @param {object} opts
 *   wide:      Breite der Front (1.3–1.8 für normale Höhlen, 2.8–3.2 für Beutelsend)
 *   high:      Höhe der Front (0.60–0.85 für normale Höhlen, bis ~1.0 für Beutelsend)
 *   deep:      Tiefe des Hügels dahinter (Standard wide * 0.78)
 *   windows:   Zahl der runden Fenster (1–4, symmetrisch neben der Tür)
 *   doorSize:  Durchmesser der runden Tür (Standard 0.35–0.45, je nach Breite)
 *   hasMound:  eigenen weichen Grashügel hinter der Front bauen (false, wenn die Höhle im großen Hang sitzt)
 *   chimney:   kurzer Schornstein aus der Kuppe
 *   garden:    kleiner Vorgarten vor der Front
 *   hedge:     Hecke statt niedriger Steinmauer am Vorgarten
 *   gate:      kleines hölzernes Gartentor vorn in der Mitte
 *   frontStuff / doorStuff / stoneStuff / moundStuff: Stoffe (Standard: WALL, ROCK, STONE, GREEN)
 *   plain:     ruhige Fassung für weiter weg
 */
export function hobbitHole(b, [x, y, z = 0], angle, {
  wide = 1.5,
  high = 0.70,
  deep = wide * 0.78,
  windows = 2,
  doorSize = Math.max(0.35, Math.min(0.45, wide * 0.24)),
  hasMound = true,
  chimney = true,
  garden = true,
  hedge = false,
  gate = false,
  frontStuff = STUFF.WALL,
  doorStuff = STUFF.ROCK,
  stoneStuff = STUFF.STONE,
  moundStuff = STUFF.GREEN,
  plain = false,
  rng = dice(42),
} = {}) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const at = frameAt([x, y, z], angle);
  const winCount = Math.max(0, Math.min(4, windows));

  // 1) Weicher Grashügel (umschließt die eingelassene Front seitlich und oben -> von Norden nur Hügel & Schornstein)
  const moundDepth = deep * 0.85;
  const rx = wide * 0.68 + 0.18;
  const ry = moundDepth * 0.72 + 0.16;
  const mx = x - c * (ry * 0.56);
  const my = y - s * (ry * 0.56);
  if (hasMound) {
    const mh = high * 1.24;
    mound(b, [mx, my, z - 0.05], rx, ry, mh, { turn: angle - Math.PI / 2, stuff: moundStuff, plain });
  }

  // 2) Gebogene, niedrige Front aus Stein/Putz – kein hervorstehender Rechteckkasten von der Seite oder von hinten!
  const frontH = high * 0.82;
  const sink = 0.16;
  const segs = plain ? 4 : 6;
  const halfW = wide * 0.48;
  const archTop = (t) => frontH * (0.64 + 0.36 * Math.cos(t * Math.PI * 0.5));
  const curveBack = (t) => -t * t * 0.22; // Seiten biegen sanft in den Hügel zurück
  for (let i = 0; i < segs; i++) {
    const t0 = -1 + (2 * i) / segs, t1 = -1 + (2 * (i + 1)) / segs;
    const u0 = t0 * halfW, u1 = t1 * halfW;
    const v0 = curveBack(t0), v1 = curveBack(t1);
    const h0 = archTop(t0), h1 = archTop(t1);
    // Unterer Sockel tief in den Boden
    b.quad(at(u0, v0, -sink), at(u1, v1, -sink), at(u1, v1, 0.06), at(u0, v0, 0.06), stoneStuff, EDGE.NONE);
    // Gewölbte Frontwand
    b.quad(at(u0, v0, 0.05), at(u1, v1, 0.05), at(u1, v1, h1), at(u0, v0, h0), frontStuff, EDGE.NONE);
    // Schmale dunkle Fuge/Rasensaum oben, die in den Hügel übergeht
    b.quad(at(u0, v0, h0), at(u1, v1, h1), at(u1, v1 - 0.14, h1 + 0.02), at(u0, v0 - 0.14, h0 + 0.02), moundStuff, EDGE.NONE);
  }
  // Kurze Seitenwangen nach hinten in den Hang (damit schräg von vorn kein Spalt entsteht)
  for (const sgn of [-1, 1]) {
    const u = sgn * halfW, vb = curveBack(1), hb = archTop(1);
    b.quad(at(u, vb, -sink), at(u, vb - 0.22, -sink), at(u, vb - 0.22, hb * 0.85), at(u, vb, hb), frontStuff, EDGE.NONE);
  }

  // 3) Kurzer, solider Schornstein aus der Kuppe (von Süden und Norden sichtbar)
  if (chimney) {
    const chX = (hasMound ? mx : x - c * 0.26) + (rng() - 0.5) * wide * 0.14;
    const chY = (hasMound ? my : y - s * 0.26) + (rng() - 0.5) * 0.10;
    const chZ = z + (hasMound ? high * 1.02 : high * 0.82);
    const chS = Math.max(0.085, Math.min(0.14, wide * 0.085));
    const chH = Math.max(0.18, high * 0.42);
    b.box([chX, chY, chZ - 0.16], angle, chS, chS, chH + 0.16, { stuff: stoneStuff, edge: plain ? EDGE.NONE : EDGE.SIDES });
    if (!plain) {
      b.box([chX, chY, chZ + chH - 0.01], angle, chS * 1.26, chS * 1.26, 0.032, { stuff: stoneStuff, edge: EDGE.NONE });
    }
  }

  // 4) Runde Tür mit Rahmen (Durchmesser 0.35–0.45, auch ruhig gut lesbar)
  const doorD = Math.min(doorSize, frontH * 0.78);
  const doorR = doorD * 0.5;
  const doorZ = 0.05 + doorR;
  if (!plain) roundRing(b, at, 0, 0.008, doorZ, doorR * 0.88, doorR * 1.18, stoneStuff);
  opening(b, at, 0, 0.012, 0.05, doorD, doorD, { shape: "rund", stuff: doorStuff });

  // 5) Ein bis vier kleine, ruhige runde Fenster (nicht übergroß, nachts warm leuchtend)
  if (!plain && winCount > 0) {
    const winD = Math.min(frontH * 0.30, wide * 0.095, 0.22);
    const winZ = 0.05 + frontH * 0.46 - winD * 0.5;
    const slots = winCount === 1 ? [-0.26]
      : winCount === 2 ? [-0.26, 0.26]
      : winCount === 3 ? [-0.33, -0.18, 0.26]
      : [-0.34, -0.19, 0.19, 0.34];
    for (const frac of slots) {
      const u = frac * wide;
      const t = u / halfW;
      const vv = curveBack(t);
      opening(b, at, u, vv + 0.012, winZ, winD * 0.92, winD * 0.92, { shape: "rund", stuff: STUFF.WINDOW });
    }
  }

  // 6) Vorgarten mit niedriger Mauer oder Hecke und optionalem kleinem Tor
  if (garden && !plain) {
    const gW = wide * 0.45;
    const gD = Math.max(0.24, wide * 0.28);
    const p = (u, v) => at(u, v, 0);
    const edgeFn = hedge ? hedgerow : stoneWall;
    const gap = gate ? Math.min(0.20, gW * 0.48) : 0;
    edgeFn(b, [p(-gW, -0.02), p(-gW, gD), p(-gap * 0.5, gD)], { plain });
    edgeFn(b, [p(gap * 0.5, gD), p(gW, gD), p(gW, -0.02)], { plain });
    b.quad(at(-0.075, 0.01, 0.015), at(0.075, 0.01, 0.015), at(0.085, gD + 0.03, 0.015), at(-0.085, gD + 0.03, 0.015), stoneStuff, EDGE.NONE);
    if (gate) {
      for (const sgn of [-1, 1]) {
        const [gx, gy, gz] = p(sgn * (gap * 0.5 + 0.02), gD);
        b.box([gx, gy, gz - 0.05], angle, 0.042, 0.042, 0.19, { stuff: STUFF.ROCK, edge: EDGE.NONE });
      }
      b.beam(p(-gap * 0.5, gD + 0.01, 0.095), p(gap * 0.5, gD + 0.01, 0.095), 0.024, 0.03, STUFF.STONE);
    }
  }
  return b;
}

/** Schlichtes Steinhaus des Auenlands mit niedrigem Reetdach. */
export function shireHouse(b, [x, y, z = 0], angle, wide = 0.72, deep = 0.44, high = 0.28, { plain = false, chimney = true, windows = 2 } = {}) {
  return house(b, [x, y, z], angle, wide, deep, high, {
    roof: high * 0.95, base: 0.05, sink: 0.14, over: 0.055,
    wall: STUFF.STONE, tiles: STUFF.ROOF, chimney, door: true, windows, plain,
  });
}

/** Kleiner Obst- oder Dorfbaum in Auenland-Größe (0.42–0.68). */
export function orchardTree(b, pos, high, rng, { plain = false } = {}) {
  return tree(b, pos, high, rng, { stuff: STUFF.GREEN, plain });
}

/** Einfacher geschlossener Gartenfleck (Beet/Wiese mit niedriger Hecke). */
export function gardenPatch(b, [x, y, z = 0], angle, wide, deep, { plain = false } = {}) {
  if (plain) return b;
  const at = frameAt([x, y, z], angle), w = wide / 2, d = deep / 2;
  b.quad(at(-w, -d, 0.012), at(w, -d, 0.012), at(w, d, 0.012), at(-w, d, 0.012), STUFF.WALL, EDGE.NONE);
  hedgerow(b, [at(-w, -d), at(w, -d), at(w, d), at(-w, d), at(-w, -d)], { high: 0.09, thick: 0.06, plain });
  return b;
}
