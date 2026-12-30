/**
 * Edoras als echter 3D-Körper (solid_edoras.js): ein grüner, freistehender Hügel vor den Weißen Bergen,
 * südlich der Biegung des Schneeborns. Wall, Graben und Dornenhecke umschließen den Fuß, das Tor zeigt nach
 * Süden zum Treffpunkt der Straßen. Davor liegen zwei klare Reihen Grabhügel der Könige (9 im Westen, 7 im Osten)
 * mit wenigen weißen Blumen. Der Hügel steigt in drei Stufen: Auf den beiden unteren stehen die Häuser, ein gepflasterter
 * Weg führt schräg hinauf, daneben läuft ein kleiner Bach in einer Steinrinne. Ganz oben steht Meduseld, die Goldene
 * Halle, über allen Dächern, mit Giebel, Vorhalle und Freitreppe nach Süden. Maße in Daten-Pixeln um SITES.Edoras.at (scale: 1).
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STRIDE, STUFF, Solid, ring } from "./solid_kit.js";
import { house, palisade, tree } from "./solid_parts.js";

const TAU = Math.PI * 2;
const HILL_RX = 4.65, HILL_RY = 3.85; // Halbmesser des Hügels (Ost-West leicht gestreckt)
const HILL_TOP = 3.45;                // Höhe der oberen Terrasse in Daten-Pixeln
const TERRACE_Y = -0.35;              // Mitte der Terrasse leicht nach Norden versetzt
const GATE_X = 0.0, GATE_Y = 3.36;    // Südtor
const MID = 0.53, LOW = 0.745;        // Mitte der beiden Stufen mit den Häusern
/** Hang von der Terrasse bis unter den Boden: [normierter Abstand, Höhe]. */
const SLOPE = [[0.36, HILL_TOP], [0.48, 2.42], [0.59, 2.26], [0.69, 1.42], [0.81, 1.26], [0.93, 0.55], [1.02, 0.16], [1.13, -0.02], [1.28, -0.22]];

/** Asymmetrischer Umrissfaktor für natürlichen Hügelverlauf ohne symmetrische Scheibe. */
function wobble(a) {
  return 1
    + 0.065 * Math.cos(a * 2 - 0.5)
    + 0.050 * Math.sin(a * 3 + 0.9)
    + 0.032 * Math.cos(a * 5 - 1.2)
    + 0.018 * Math.sin(a * 7 + 0.4);
}

/** Normierter Abstand zum Hügelzentrum (1.0 ≈ Fußlinie der Palisade). */
function hillR(x, y) {
  const dx = x / HILL_RX, dy = (y - TERRACE_Y * 0.45) / HILL_RY;
  return Math.hypot(dx, dy) / wobble(Math.atan2(dy, dx));
}

/** Höhe des Hügels an Punkt (x, y) in Daten-Pixeln; läuft weit außen flach unter den Boden (z = 0). */
function hillZ(x, y) {
  const r = hillR(x, y);
  if (r <= SLOPE[0][0]) return HILL_TOP;
  for (let i = 1; i < SLOPE.length; i++) {
    const [r1, z1] = SLOPE[i], [r0, z0] = SLOPE[i - 1];
    if (r < r1) { const t = (r - r0) / (r1 - r0); return z0 + (z1 - z0) * (0.35 * t + 0.65 * t * t * (3 - 2 * t)); }
  }
  return -0.22;
}

/** Punkt auf dem Hügelring bei Winkel a und normiertem Radius rn. */
function hillPt(a, rn, zOff = 0) {
  const w = wobble(a);
  const x = Math.cos(a) * HILL_RX * rn * w;
  const y = TERRACE_Y * 0.45 + Math.sin(a) * HILL_RY * rn * w;
  return [x, y, hillZ(x, y) + zOff];
}

/** Kleinster Abstand eines Punkts zu einem Linienzug. */
function distToLine(line, x, y) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], [bx, by] = line[i];
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1e-6;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  }
  return best;
}

/** Gewachsener Fels: zwei, drei schräge Rücken, die gemeinsam aus dem Hang treten und talwärts abbrechen. */
function outcrop(b, a, rn, size, rng) {
  const n = 7, out = Math.atan2(Math.sin(a) * HILL_RY, Math.cos(a) * HILL_RX);
  for (let k = 0; k < 3; k++) {
    const [x, y] = hillPt(a + (k - 1) * size * 0.17, rn + (k % 2) * 0.03), s = size * (k === 1 ? 1 : 0.62), rough = Array.from({ length: n }, () => 0.8 + rng() * 0.4);
    const layer = (q, h, shift) => rough.map((j, i) => {
      const w = (i / n) * TAU, u = Math.cos(w) * s * 0.42 * q * j - shift * s, v = Math.sin(w) * s * 0.78 * q * j;
      const px = x + Math.cos(out) * u - Math.sin(out) * v, py = y + Math.sin(out) * u + Math.cos(out) * v;
      return [px, py, h === null ? hillZ(px, py) - 0.12 : hillZ(x, y) + h * s * (0.9 + 0.2 * j)];
    });
    b.loft([layer(1.1, null, 0), layer(0.86, 0.34, 0.05), layer(0.4, 0.58, 0.16)], { stuff: STUFF.STONE, edge: EDGE.NONE }).cap(layer(0.4, 0.58, 0.16), STUFF.STONE);
  }
}

/** Gibt jeder Ecke ab first ihre eigene Richtung aus der Neigung des Hangs, damit Gras rund wirkt und nicht wie geschliffen. */
function soften(b, first, slope) {
  for (let o = first; o < b.data.length; o += STRIDE) {
    if (b.data[o + 10] !== STUFF.GREEN) continue;
    const [sx, sy] = slope(b.data[o], b.data[o + 1]), l = Math.hypot(sx, sy, 1);
    b.data[o + 3] = sx / l; b.data[o + 4] = sy / l; b.data[o + 5] = 1 / l;
  }
}

/** Länglicher Grabhügel ohne hellen Steinring, der Fuß geht in den Boden über. */
function barrow(b, cx, cy, rx, ry, h, rng, plain) {
  const n = plain ? 8 : 12;
  const rot = (rng() - 0.5) * 0.25;
  const wobbleB = Array.from({ length: n }, () => 0.94 + rng() * 0.12);
  const at = (k, z) => Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * TAU;
    const x = cx + Math.cos(a) * rx * k * wobbleB[i];
    const y = cy + Math.sin(a) * ry * k * wobbleB[i];
    return [x, y, z];
  });
  const first = b.data.length;
  b.loft([at(1.12, -0.04), at(0.88, h * 0.42), at(0.54, h * 0.84), at(0.20, h)], { stuff: STUFF.GREEN, edge: EDGE.NONE });
  b.cap(at(0.20, h), STUFF.GREEN, EDGE.NONE);
  soften(b, first, (x, y) => [((x - cx) / rx ** 2) * h * 1.6, ((y - cy) / ry ** 2) * h * 1.6]);
  // Nur wenige zarte weiße Simbelmynë-Tupfen
  const flowers = plain ? 0 : 5 + Math.floor(rng() * 3);
  for (let i = 0; i < flowers; i++) {
    const fa = rng() * TAU, fr = 0.15 + rng() * 0.45;
    const fx = cx + Math.cos(fa) * rx * fr, fy = cy + Math.sin(fa) * ry * fr;
    const fz = h * (1 - fr * fr * 0.65) + 0.014;
    const s = 0.018 + rng() * 0.010;
    b.quad([fx - s, fy - s, fz], [fx + s, fy - s, fz], [fx + s, fy + s, fz], [fx - s, fy + s, fz], STUFF.STONE, EDGE.NONE);
  }
}

/** Runde Kehren statt Ecken: Punkte in gleichem Abstand auf einer weichen Linie. */
function flowing(line, step) {
  const out = [], at = (i) => line[Math.max(0, Math.min(line.length - 1, i))];
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, a, e, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.ceil(Math.hypot(e[0] - a[0], e[1] - a[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1].map((d) => 0.5 * (2 * a[d] + (e[d] - p[d]) * t + (2 * p[d] - 5 * a[d] + 4 * e[d] - q[d]) * t * t + (3 * a[d] - p[d] - 3 * e[d] + q[d]) * t ** 3))); }
  }
  return [...out, line.at(-1)];
}

/** Gepflasterter Weg, der auf dem Hang liegt. */
function pavedRoad(b, line, halfW, plain) {
  const pts = flowing(line, plain ? 0.5 : 0.2), rows = pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, nx = (-(by - ay) / l) * halfW, ny = ((bx - ax) / l) * halfW;
    const side = (s) => [x + nx * s, y + ny * s], z = ([px, py]) => Math.max(hillZ(px, py), 0) + 0.055, L = side(1), R = side(-1), h = (z(L) + z(R) + 2 * z([x, y])) / 4;
    return [[...L, (z(L) + h) / 2 + 0.015], [...R, (z(R) + h) / 2 + 0.015]];
  });
  for (let i = 0; i + 1 < rows.length; i++) {
    const [[aL, aR], [bL, bR]] = [rows[i], rows[i + 1]], down = ([x, y, z]) => [x, y, z - 0.22];
    b.quad(aL, aR, bR, bL, STUFF.STONE, EDGE.NONE);
    b.quad(down(aL), down(bL), bL, aL, STUFF.STONE, EDGE.NONE).quad(down(bR), down(aR), aR, bR, STUFF.STONE, EDGE.NONE);
  }
}

/** Kleiner Bach in einer Steinrinne neben dem Weg. */
function streamGutter(b, line, halfW) {
  const pts = flowing(line, 0.22);
  const rim = 0.04;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
    const ux = -dy / len, uy = dx / len;
    const za = hillZ(ax, ay) + 0.045, zb = hillZ(bx, by) + 0.045;
    b.quad(
      [ax + ux * halfW, ay + uy * halfW, za],
      [ax - ux * halfW, ay - uy * halfW, za],
      [bx - ux * halfW, by - uy * halfW, zb],
      [bx + ux * halfW, by + uy * halfW, zb],
      STUFF.DARK, EDGE.NONE,
    );
    for (const s of [-1, 1]) {
      const inner = halfW * s, outer = (halfW + rim) * s;
      b.quad(
        [ax + ux * inner, ay + uy * inner, za + 0.025],
        [ax + ux * outer, ay + uy * outer, za + 0.025],
        [bx + ux * outer, by + uy * outer, zb + 0.025],
        [bx + ux * inner, by + uy * inner, zb + 0.025],
        STUFF.STONE, EDGE.NONE,
      );
      b.quad(
        [ax + ux * outer, ay + uy * outer, za - 0.12],
        [bx + ux * outer, by + uy * outer, zb - 0.12],
        [bx + ux * outer, by + uy * outer, zb + 0.025],
        [ax + ux * outer, ay + uy * outer, za + 0.025],
        STUFF.STONE, EDGE.NONE,
      );
    }
  }
}

/** Holzhaus unter Stroh auf der Stufe: Langseite zum Tal, der Sockel fängt das Gefälle ab. */
function home(b, a, rn, wide, rng, plain) {
  const [x, y, z] = hillPt(a, rn), out = Math.atan2(Math.sin(a) / HILL_RY, Math.cos(a) / HILL_RX) + (rng() - 0.5) * 0.16;
  house(b, [x, y, z], out, wide, 0.5 + rng() * 0.06, 0.3 + rng() * 0.04, { roof: 0.36 + rng() * 0.06, base: 0.07, sink: 0.42, over: 0.04, chimney: false, windows: 2, plain });
}

const STAIR_FOOT = 1.92; // hier endet die Freitreppe auf der mittleren Stufe
/** Meduseld, die Goldene Halle: um 90° gedreht (Giebel & Vorhalle nach Süden, First Nord-Süd), geschichtetes Reetdach. */
function meduseld(b, plain) {
  const cx = 0.0, cy = TERRACE_Y - 0.14;
  const zT = HILL_TOP;
  const plinth = 0.24;
  // hallW: Ost-West, hallD: Nord-Süd
  const hallW = 1.42, hallD = 2.5, wallH = 0.62, roofH = 0.98;

  // Grüne Terrassen-Einfassung aus niedrigem Stein
  const rim = (rx, ry, z) => ring(20, 1, z, { cx, cy: cy + 0.10 }).map(([x, y]) => [cx + (x - cx) * rx, (cy + 0.10) + (y - (cy + 0.10)) * ry, z]);
  b.loft([rim(1.56, 1.8, zT - 0.5), rim(1.42, 1.68, zT + 0.05)], { stuff: STUFF.STONE, edge: EDGE.ENDS });
  b.cap(rim(1.42, 1.68, zT + 0.05), STUFF.GREEN, EDGE.NONE);

  // Steinsockel der Halle (angle = Math.PI / 2 -> wide entlang x, deep entlang y)
  b.box([cx, cy, zT - 0.12], Math.PI / 2, hallW + 0.24, hallD + 0.24, plinth + 0.12, { stuff: STUFF.STONE, edge: EDGE.ALL });
  const zFloor = zT + plinth;

  // Hauptkörper aus dunklem Holz, First läuft Nord-Süd (along: false!)
  b.box([cx, cy, zFloor], Math.PI / 2, hallW, hallD, wallH, {
    stuff: STUFF.WALL, roof: roofH, tiles: STUFF.ROCK, along: false, edge: EDGE.ALL,
  });

  // Geschichtetes goldenes Reetdach: 5 Lagen mit leichtem Absatz und sanfter Schwingung
  const layers = plain ? 1 : 5;
  const baseOverX = hallW / 2 + 0.16, baseOverY = hallD / 2 + 0.14;
  const eaveZ = zFloor + wallH - 0.08, ridgeZ = zFloor + wallH + roofH + 0.04;
  for (let i = 0; i < layers; i++) {
    const t0 = i / layers, t1 = (i + 1) / layers;
    // Sanfter Durchhang (leichte Kurve von der Traufe zum First)
    const sag0 = Math.sin(t0 * Math.PI) * 0.06, sag1 = Math.sin(t1 * Math.PI) * 0.06;
    const x0 = baseOverX * (1 - t0) + 0.03 * t0;
    const x1 = baseOverX * (1 - t1);
    const z0 = eaveZ + (ridgeZ - eaveZ) * t0 - sag0;
    const z1 = eaveZ + (ridgeZ - eaveZ) * t1 - sag1 + (plain ? 0 : 0.025);
    const stepOut = plain ? 0 : 0.035;
    for (const s of [-1, 1]) {
      b.quad(
        [cx + s * (x0 + stepOut), cy - baseOverY, z0],
        [cx + s * (x0 + stepOut), cy + baseOverY, z0],
        [cx + s * x1, cy + baseOverY, z1],
        [cx + s * x1, cy - baseOverY, z1],
        STUFF.ROCK, plain ? EDGE.ALL : i ? EDGE.NONE : EDGE.ENDS,
      );
      if (!plain && i > 0) {
        // Kleiner Schatten-Absatz zwischen den Reetlagen
        b.quad(
          [cx + s * (x0 + stepOut), cy - baseOverY, z0],
          [cx + s * (x0 + stepOut), cy + baseOverY, z0],
          [cx + s * x0, cy + baseOverY, z0 - 0.03],
          [cx + s * x0, cy - baseOverY, z0 - 0.03],
          STUFF.ROCK, EDGE.NONE,
        );
      }
    }
  }
  // Betonte Firstkante entlang Nord-Süd
  b.beam([cx, cy - baseOverY - 0.05, ridgeZ - 0.01], [cx, cy + baseOverY + 0.05, ridgeZ - 0.01], 0.11, 0.11, STUFF.ROCK);

  if (!plain) {
    // Geschnitzte, gekreuzte Pferdeköpfe am Süd- und Nordgiebel
    for (const s of [-1, 1]) {
      const gy = cy + s * (baseOverY + 0.02);
      b.beam([cx - 0.12, gy, ridgeZ - 0.14], [cx + 0.06, gy + s * 0.12, ridgeZ + 0.16], 0.08, 0.08, STUFF.ROCK);
      b.beam([cx + 0.12, gy, ridgeZ - 0.14], [cx - 0.06, gy + s * 0.12, ridgeZ + 0.16], 0.08, 0.08, STUFF.ROCK);
    }
    // Geschnitzte Wandpfosten entlang West- und Ostseite
    for (const s of [-1, 1]) {
      const px = cx + s * (hallW / 2 + 0.03);
      for (let i = -3; i <= 3; i++) {
        b.box([px, cy + i * 0.34, zFloor], 0, 0.065, 0.065, wallH, { stuff: STUFF.ROCK, edge: EDGE.NONE });
      }
    }
    // Fenster (leuchten nachts warm golden)
    for (const s of [-1, 1]) {
      const wx = cx + s * (hallW / 2 + 0.018);
      for (const wy of [-0.78, -0.36, 0.36, 0.78]) {
        b.quad(
          [wx, cy + wy - 0.065, zFloor + 0.24],
          [wx, cy + wy + 0.065, zFloor + 0.24],
          [wx, cy + wy + 0.065, zFloor + 0.46],
          [wx, cy + wy - 0.065, zFloor + 0.46],
          STUFF.WINDOW, EDGE.NONE,
        );
      }
    }
  }

  // Vorhalle (Porch) am Südgiebel mit eigenem Giebeldach und vier Säulen
  const porchW = 0.92, porchD = 0.42, porchY = cy + hallD / 2 + porchD / 2;
  b.box([cx, porchY, zT - 0.08], Math.PI / 2, porchW + 0.14, porchD + 0.10, plinth + 0.08, { stuff: STUFF.STONE, edge: EDGE.ALL });
  b.box([cx, porchY, zFloor], Math.PI / 2, porchW, porchD, wallH * 0.80, {
    stuff: STUFF.WALL, roof: roofH * 0.44, tiles: STUFF.ROCK, along: false, edge: EDGE.ALL,
  });
  // Dunkles Portal mit goldenem Rahmen
  const doorY = cy + hallD / 2 + porchD + 0.016;
  b.quad([cx - 0.20, doorY, zFloor], [cx + 0.20, doorY, zFloor], [cx + 0.20, doorY, zFloor + 0.44], [cx - 0.20, doorY, zFloor + 0.44], STUFF.ROCK, EDGE.NONE);
  b.quad([cx - 0.14, doorY + 0.01, zFloor], [cx + 0.14, doorY + 0.01, zFloor], [cx + 0.14, doorY + 0.01, zFloor + 0.39], [cx - 0.14, doorY + 0.01, zFloor + 0.39], STUFF.DARK, EDGE.NONE);
  if (!plain) {
    for (const sx of [-0.4, -0.2, 0.2, 0.4]) {
      b.box([cx + sx, cy + hallD / 2 + porchD + 0.045, zFloor], 0, 0.06, 0.06, wallH * 0.80, { stuff: STUFF.ROCK, edge: EDGE.NONE });
    }
  }

  // Freitreppe von der mittleren Stufe hinauf zur Halle
  const y0 = cy + hallD / 2 + porchD + 0.05, y1 = STAIR_FOOT, zFoot = hillZ(0, y1), n = plain ? 4 : 10, stairW = 0.9;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, top = zFloor + (zFoot + 0.06 - zFloor) * (i / (n - 1));
    b.box([cx, y0 + (y1 - y0) * t, zFoot - 0.3], Math.PI / 2, stairW, (y1 - y0) / n + 0.01, top - zFoot + 0.3, { stuff: STUFF.STONE, edge: plain ? EDGE.NONE : EDGE.ENDS });
  }
  if (!plain) for (const s of [-1, 1]) {
    const bx = cx + s * (stairW / 2 + 0.09), by = y1 - 0.04;
    b.box([bx, by, zFoot - 0.2], 0, 0.14, 0.14, 0.5, { stuff: STUFF.STONE, edge: EDGE.ALL });
    b.cap(ring(6, 0.055, zFoot + 0.31, { cx: bx, cy: by }), STUFF.FIRE, EDGE.NONE);
  }
}

/** Pfahlwand auf einem niedrigen Erdwall, Dornenhecke davor und Südtor mit zwei Türmen. Alles folgt dem Hang. */
function rampartAndGate(b, plain) {
  const N = plain ? 30 : 56, open = 0.2, S = Math.PI / 2, line = (n, rn, dz) => Array.from({ length: n + 1 }, (_, i) => { const a = S + open + (i / n) * (TAU - 2 * open); return hillPt(a, rn(a), dz); });
  const wall = (a) => { const d = Math.atan2(Math.sin(a - S), Math.cos(a - S)); return 0.885 + 0.07 * Math.exp(-d * d * 5) + 0.012 * Math.sin(a * 4 + 1); }; // zum Tor hin tiefer am Hang
  palisade(b, line(N, wall, 0.06), { high: 0.5, plain });
  if (!plain) {
    const bank = (d, dz) => line(N, (a) => wall(a) + d, dz), rows = [bank(-0.035, -0.02), bank(-0.012, 0.13), bank(0.02, 0.12), bank(0.045, 0.14), bank(0.075, 0.1), bank(0.1, -0.04)];
    for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < N; i++) b.quad(rows[k][i], rows[k][i + 1], rows[k + 1][i + 1], rows[k + 1][i], STUFF.GREEN, EDGE.NONE);
  }

  // Südtor
  const gz = hillZ(GATE_X, GATE_Y);
  for (const s of [-1, 1]) {
    const tx = GATE_X + s * 0.54;
    b.box([tx, GATE_Y, gz - 0.3], 0, 0.50, 0.50, 0.36, { stuff: STUFF.STONE, edge: EDGE.NONE });
    b.box([tx, GATE_Y, gz + 0.04], 0, 0.44, 0.44, 0.86, { stuff: STUFF.WALL, roof: 0.36, tiles: STUFF.ROOF, edge: EDGE.ALL });
    if (!plain) b.quad([tx - 0.05, GATE_Y + 0.23, gz + 0.40], [tx + 0.05, GATE_Y + 0.23, gz + 0.40], [tx + 0.05, GATE_Y + 0.23, gz + 0.56], [tx - 0.05, GATE_Y + 0.23, gz + 0.56], STUFF.WINDOW, EDGE.NONE);
  }
  b.box([GATE_X, GATE_Y, gz + 0.48], Math.PI / 2, 0.80, 0.32, 0.22, { stuff: STUFF.WALL, roof: 0.20, tiles: STUFF.ROOF, along: true, edge: EDGE.ALL });
  b.quad([GATE_X - 0.30, GATE_Y + 0.12, gz - 0.04], [GATE_X + 0.30, GATE_Y + 0.12, gz - 0.04], [GATE_X + 0.30, GATE_Y + 0.12, gz + 0.50], [GATE_X - 0.30, GATE_Y + 0.12, gz + 0.50], STUFF.DARK, EDGE.NONE);
}

export function buildEdoras(plain = false) {
  const b = new Solid();
  const rng = mulberry32(3019);

  // Grüner Hügel in Stufen, die Ringe versetzt und dicht genug für Kanten und Böden der Stufen
  const n = plain ? 30 : 60, radii = plain ? [1.28, 1.13, 1.02, 0.93, 0.81, 0.69, 0.59, 0.48, 0.36] : [1.28, 1.2, 1.13, 1.07, 1.02, 0.97, 0.93, 0.87, 0.81, 0.75, 0.69, 0.64, 0.59, 0.535, 0.48, 0.42, 0.36];
  const rings = radii.map((rn, k) => Array.from({ length: n }, (_, i) => hillPt(((i + (k % 2) / 2) / n) * TAU, rn + (k && k < 4 ? (rng() - 0.5) * 0.05 : 0))));
  b.loft(rings, { stuff: STUFF.GREEN, edge: EDGE.NONE }).cap(rings.at(-1), STUFF.GREEN);

  // Wall, Hecke und Südtor
  rampartAndGate(b, plain);
  soften(b, 0, (x, y) => [(hillZ(x - 0.12, y) - hillZ(x + 0.12, y)) / 0.24, (hillZ(x, y - 0.12) - hillZ(x, y + 0.12)) / 0.24]);

  // Wenige gewachsene Felsen an den Stufen
  if (!plain) for (const [a, rn, size] of [[-2.35, 0.63, 0.8], [-0.95, 0.64, 0.7], [2.75, 0.85, 0.6]]) outcrop(b, a, rn, size, rng);

  // 5) Zwei klare Reihen flacher, länglicher Grabhügel links (9) und rechts (7) am Weg
  for (let i = 0; i < 9; i++) {
    const row = i < 5 ? 0 : 1;
    const col = i < 5 ? i : i - 5;
    const bx = -1.18 - col * 0.86 - row * 0.30 + (rng() - 0.5) * 0.08;
    const by = 4.65 + row * 0.68 + col * 0.12 + (rng() - 0.5) * 0.06;
    const rx = 0.34 + rng() * 0.08, ry = 0.22 + rng() * 0.05;
    barrow(b, bx, by, rx, ry, 0.31 + rng() * 0.05, rng, plain);
  }
  for (let i = 0; i < 7; i++) {
    const row = i < 4 ? 0 : 1;
    const col = i < 4 ? i : i - 4;
    const bx = 1.18 + col * 0.88 + row * 0.30 + (rng() - 0.5) * 0.08;
    const by = 4.65 + row * 0.68 + col * 0.12 + (rng() - 0.5) * 0.06;
    const rx = 0.34 + rng() * 0.08, ry = 0.22 + rng() * 0.05;
    barrow(b, bx, by, rx, ry, 0.31 + rng() * 0.05, rng, plain);
  }

  // Vom Tor schräg über die untere Stufe hinauf zur Freitreppe, dazu Gassen auf beiden Stufen
  const at = (a, rn) => hillPt(a, rn).slice(0, 2), S = Math.PI / 2;
  const main = [[0, 5.1], [0, 4.2], [0, 3.3], [0.45, 2.86], at(S - 0.55, LOW), at(S - 0.86, LOW - 0.02), at(S - 0.92, 0.66), at(S - 0.68, MID + 0.02), at(S - 0.3, MID + 0.05), [0, STAIR_FOOT + 0.12]];
  const lanes = [[[0, STAIR_FOOT + 0.12], at(S + 0.3, MID + 0.05), at(S + 0.7, MID + 0.045), at(S + 1.15, MID + 0.05), at(S + 1.7, MID + 0.05)], [at(S - 0.86, LOW), at(S - 1.2, LOW + 0.055), at(S - 1.6, LOW + 0.06), at(S - 2.1, LOW + 0.06)], [[0, 3.05], at(S + 0.4, LOW + 0.04), at(S + 0.8, LOW + 0.055), at(S + 1.3, LOW + 0.06), at(S + 1.9, LOW + 0.06)]];
  pavedRoad(b, main, 0.19, plain);
  for (const l of lanes) if (!plain) pavedRoad(b, l, 0.1, plain);

  // Kleiner Bach in einer Steinrinne neben dem Weg
  const brook = [[0.72, 1.3], [0.95, 1.62], at(S - 0.62, 0.64), [1.0, 2.55], [0.8, 2.95], [0.36, 3.42], [0.36, 4.0], [0.42, 4.7]];
  if (!plain) { streamGutter(b, brook, 0.05); b.box([0.72, 1.24, HILL_TOP - 0.4], 0, 0.28, 0.24, 0.52, { stuff: STUFF.STONE, edge: EDGE.ALL }); }

  // Häuser auf den beiden Stufen, die Langseite zum Tal
  const roads = [main, brook, ...lanes.map((l) => l.slice(0, 1))];
  const row = (count, rn, wide, shift) => { for (let i = 0; i < count; i++) { const a = shift + ((i + (rng() - 0.5) * 0.45) / count) * TAU, off = (rng() - 0.5) * 0.045, gap = rng() < 0.05, [x, y] = hillPt(a, rn + off); if (gap || roads.some((l) => l.length > 1 && distToLine(l, x, y) < 0.47) || (Math.abs(x) < 0.85 && y > 0.8)) continue; home(b, a, rn + off, wide * (0.78 + rng() * 0.36), rng, plain); } };
  row(12, MID - 0.02, 0.92, 0.12); row(18, LOW - 0.025, 0.96, 0.05);
  if (!plain) for (const [a, rn, h] of [[-0.25, 0.83, 0.6], [2.5, 0.63, 0.55], [-1.9, 0.83, 0.6], [3.5, 0.64, 0.5], [0.95, 0.84, 0.5]]) tree(b, hillPt(a, rn), h, rng);

  // 3) Meduseld, die Goldene Halle
  meduseld(b, plain);

  return b;
}
