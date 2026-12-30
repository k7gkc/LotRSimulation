/**
 * Das Schwarze Tor (Morannon) als echter 3D-Körper (solid_blackgate.js):
 * - buildBlackGate(plain): der steinerne Wall quer über Cirith Gorgor von der steilen Ephel-Dúath-Flanke bis zur
 *   Ered Lithui, gestufter Torbau mit dem einen eisernen Tor und drei mächtigen Bogendurchgängen, die Zähne Mordors
 *   (Narchost und Carchost) auf Felshügeln mit Fensterhöhlen nach Nord/Ost/West, sowie der östliche Schlackehügel
 *   (als Gegenstück zum vorhandenen Geländehügel westlich der Straße).
 * - buildBlackGateRuins(plain): Zustand nach dem Fall Saurons — Turmstümpfe auf etwa einem Drittel Höhe, gebrochene
 *   Mauerstücke, Schutthaufen mit stehendem Bogenrest am Torbau, freie Straße, unveränderter Schlackehügel.
 * Maße in Daten-Pixeln um SITES["Black Gate"].at.
 */

import { mulberry32 } from "./hires_art.js";
import { EDGE, STUFF, Solid, lerp3, ring } from "./solid_kit.js";

const TAU = Math.PI * 2;
const WALL_ANGLE = -0.36; // WSW -> ONO, von Ephel Dúath zu Ered Lithui
const [CA, SA] = [Math.cos(WALL_ANGLE), Math.sin(WALL_ANGLE)];

/** Punkt im Koordinatensystem des Walls: u längs (West nach Ost), v quer (- Nord/außen, + Süd/Udûn), z Höhe. */
const onWall = (u, v, z) => [CA * u - SA * v, SA * u + CA * v, z];

/** Deckel ohne Strahlen-Spitze: schließt einen Ring über Querbänder statt über einen Mittelpunkt. */
function flatCap(b, pts, stuff = STUFF.ROCK) {
  const n = pts.length;
  for (let i = 1; i < n - 1 - i; i++) {
    const a = pts[i - 1], d = pts[i], c = pts[n - 1 - i], e = pts[n - i];
    if (i === 1) b.quad(pts[0], d, c, lerp3(pts[0], c, 0.01), stuff, EDGE.NONE);
    else b.quad(a, d, c, e, stuff, EDGE.NONE);
  }
  const m = Math.floor(n / 2);
  if (n % 2 === 1 && m >= 2) b.quad(pts[m - 1], pts[m], pts[m + 1], lerp3(pts[m - 1], pts[m + 1], 0.01), stuff, EDGE.NONE);
}

/** Natürlicher Fels- oder Sockelkörper ohne Schirm-Rippen (Ringe gegeneinander verdreht, flache Kuppe). */
function rockMass(b, [cx, cy], rx, ry, zLow, zTop, rng, { seg = 16, rough = 0.24, flat = 0.48, rot = 0, stuff = STUFF.ROCK } = {}) {
  const [c, s] = [Math.cos(rot), Math.sin(rot)];
  const tier = (k, z, twist, w) => Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * TAU + twist;
    const j = 1 + rough * (0.45 * Math.sin(a * 3 + twist * 2) + 0.3 * Math.cos(a * 5 - twist) + (rng() - 0.5) * 0.7);
    const lx = Math.cos(a) * rx * k * j, ly = Math.sin(a) * ry * k * j;
    return [cx + c * lx - s * ly, cy + s * lx + c * ly, z + (rng() - 0.5) * w];
  });
  const step = Math.PI / seg;
  const rings = [
    tier(1.08, zLow, 0, 0.14),
    tier(0.88, zLow + (zTop - zLow) * 0.38, step * 0.55, 0.18),
    tier(0.68, zLow + (zTop - zLow) * 0.74, step * 1.1, 0.14),
    tier(flat, zTop, step * 1.65, 0.07),
  ];
  b.loft(rings, { stuff, edge: EDGE.NONE });
  flatCap(b, rings.at(-1), stuff);
}

/** Einzelner kantiger Geröll- oder Trümmerblock. */
function rubbleBlock(b, [cx, cy, z = -0.05], sx, sy, sz, rot, stuff = STUFF.ROCK) {
  const [c, s] = [Math.cos(rot), Math.sin(rot)];
  const at = (u, v, h) => [cx + c * u - s * v, cy + s * u + c * v, z + h];
  const low = [at(-sx, -sy, 0), at(sx, -sy * 0.9, 0), at(sx * 0.9, sy, 0), at(-sx * 0.95, sy * 0.85, 0)];
  const top = [at(-sx * 0.78, -sy * 0.72, sz), at(sx * 0.75, -sy * 0.75, sz * 0.92), at(sx * 0.72, sy * 0.7, sz * 0.84), at(-sx * 0.76, sy * 0.74, sz * 0.96)];
  b.loft([low, top], { stuff, edge: EDGE.NONE });
  b.quad(top[0], top[1], top[2], top[3], stuff, EDGE.NONE);
}

/**
 * Der gebaute Schlackehügel östlich der Straße vor dem Tor (Gegenstück zum Geländehügel westlich der Straße).
 * Breiter, flacher Haufen aus versetzten Buckeln ohne durchgehende Schirm-Rippen, oben fast eben, am Fuß Geröll.
 * Bleibt vor und nach dem Fall Saurons unverändert stehen.
 */
function eastSlagHill(b, rng, plain) {
  const cx = 4.9, cy = -13.1; // Daten-Pixel ~ (4220.5, 1692.1): frei von Straße und Ered-Lithui-Hang
  const lobes = plain
    ? [[0, 0, 3.8, 2.75, 1.55, 0.2], [1.4, 0.5, 2.6, 2.1, 1.28, -0.5], [-1.3, -0.4, 2.5, 2.0, 1.32, 0.8]]
    : [
      [0.0, 0.0, 3.9, 2.85, 1.58, 0.22],
      [1.55, 0.55, 2.7, 2.15, 1.38, -0.48],
      [-1.45, -0.35, 2.65, 2.05, 1.42, 0.75],
      [0.35, -1.05, 2.4, 1.85, 1.22, -0.15],
      [-0.45, 1.1, 2.3, 1.75, 1.16, 0.55],
    ];
  for (const [dx, dy, rx, ry, h, rot] of lobes) {
    rockMass(b, [cx + dx, cy + dy], rx, ry, -0.38, h, rng, { seg: plain ? 10 : 14, rough: 0.18, flat: 0.64, rot });
  }
  if (plain) return;
  // Geröll und zerborstenes Gestein am Fuß des Schlackehügels
  const scree = [
    [-3.6, -0.8, 0.48, 0.36, 0.32], [-2.5, 1.9, 0.52, 0.38, 0.36], [0.8, 2.3, 0.44, 0.34, 0.28],
    [3.6, 1.5, 0.56, 0.42, 0.38], [3.9, -0.9, 0.46, 0.34, 0.30], [1.6, -2.5, 0.50, 0.36, 0.32],
    [-1.6, -2.4, 0.42, 0.32, 0.26], [-0.2, 0.3, 0.46, 0.35, 0.22],
  ];
  for (const [dx, dy, sx, sy, sz] of scree) {
    const z = Math.hypot(dx, dy) < 1.2 ? 1.42 : -0.08;
    rubbleBlock(b, [cx + dx, cy + dy, z], sx, sy, sz, rng() * TAU, STUFF.ROCK);
  }
}

/** Felsschultern im Westen (bis an den steilen Ephel-Dúath-Fels) und Osten (Ered Lithui). */
function cliffShoulders(b, rng, plain) {
  // Westen: kräftige Felsschulter bei u = -14.5..-17.5, ragt klar über den flachen Geländefuß hinaus und bindet in den 8px-Steilhang ein
  rockMass(b, onWall(-15.8, -0.2, 0), 4.1, 3.6, -0.6, 6.4, rng, { seg: plain ? 10 : 14, rough: 0.26, flat: 0.42, rot: WALL_ANGLE + 0.15 });
  rockMass(b, onWall(-13.2, 0.5, 0), 3.4, 3.0, -0.6, 4.4, rng, { seg: plain ? 10 : 14, rough: 0.24, flat: 0.46, rot: WALL_ANGLE - 0.2 });
  // Osten: Einbindung in den Steilhang der Ered Lithui
  rockMass(b, onWall(11.4, 0.1, 0), 3.8, 3.2, -0.6, 4.6, rng, { seg: plain ? 10 : 14, rough: 0.25, flat: 0.44, rot: WALL_ANGLE });
}

/** Tief eingesetztes Spitzbogenportal mit dunklen Eisentorflügeln (Bänder & Nieten nur in nah). */
function archPortal(b, u0, vFace, vDir, z0, wide, high, { depth = 0.46, iron = false, plain = false } = {}) {
  const hw = wide / 2;
  const pts = [
    [-hw, 0], [hw, 0], [hw, high * 0.56], [hw * 0.74, high * 0.82],
    [0, high], [-hw * 0.74, high * 0.82], [-hw, high * 0.56],
  ];
  const vOut = vFace + vDir * 0.10;
  const vIn = vOut - vDir * depth;
  const front = pts.map(([du, dz]) => onWall(u0 + du, vOut, z0 + dz));
  const back = pts.map(([du, dz]) => onWall(u0 + du, vIn, z0 + dz));

  // Tiefe Bogenleibung (Gewände)
  for (let i = 1; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    if (j === 0) continue;
    b.quad(front[i], front[j], back[j], back[i], STUFF.WALL, EDGE.SIDES);
  }
  // Tiefschwarzer Eisenflügel (dunkler als der Stein)
  for (let i = 1; i + 1 < back.length; i++) {
    b.quad(back[0], back[i], back[i + 1], lerp3(back[0], back[i + 1], 0.01), STUFF.DARK, EDGE.NONE);
  }

  if (!iron) return;

  // Kräftige Stein-Archivolte um den Bogen
  const fw = plain ? 0.18 : 0.20;
  for (let i = 1; i + 1 < pts.length; i++) {
    const [u1, z1] = pts[i], [u2, z2] = pts[i + 1];
    const o1 = [u1 + Math.sign(u1) * fw, z1 + (z1 > high * 0.45 ? fw * 0.92 : 0)];
    const o2 = [u2 + Math.sign(u2) * fw, z2 + (z2 > high * 0.45 ? fw * 0.92 : 0)];
    b.quad(
      onWall(u0 + u1, vOut + vDir * 0.05, z0 + z1),
      onWall(u0 + u2, vOut + vDir * 0.05, z0 + z2),
      onWall(u0 + o2[0], vOut + vDir * 0.05, z0 + o2[1]),
      onWall(u0 + o1[0], vOut + vDir * 0.05, z0 + o1[1]),
      STUFF.STONE, EDGE.ENDS,
    );
  }

  if (plain) return; // Eisenbänder und Nieten nur in der nahen Fassung

  const vBand = vIn + vDir * 0.05;
  for (const frac of [0.22, 0.48, 0.72]) {
    const z = z0 + high * frac, bw = hw * (frac > 0.65 ? 0.76 : 0.95);
    b.quad(
      onWall(u0 - bw, vBand, z - 0.065), onWall(u0 + bw, vBand, z - 0.065),
      onWall(u0 + bw, vBand, z + 0.065), onWall(u0 - bw, vBand, z + 0.065),
      STUFF.WALL, EDGE.ENDS,
    );
    // Nieten entlang der Eisenbänder
    for (const nu of [-0.72, -0.36, 0.36, 0.72]) {
      const rx = u0 + bw * nu, r = 0.045;
      b.quad(
        onWall(rx - r, vBand + vDir * 0.025, z - r), onWall(rx + r, vBand + vDir * 0.025, z - r),
        onWall(rx + r, vBand + vDir * 0.025, z + r), onWall(rx - r, vBand + vDir * 0.025, z + r),
        STUFF.STONE, EDGE.NONE,
      );
    }
  }
  // Senkrechte Stoßfuge / Eisenriegel in der Mitte
  b.quad(
    onWall(u0 - 0.055, vBand + vDir * 0.02, z0 + 0.02), onWall(u0 + 0.055, vBand + vDir * 0.02, z0 + 0.02),
    onWall(u0 + 0.055, vBand + vDir * 0.02, z0 + high * 0.92), onWall(u0 - 0.055, vBand + vDir * 0.02, z0 + high * 0.92),
    STUFF.WALL, EDGE.NONE,
  );
}

/** Gerades oder ansteigendes Wallstück von u0 (Höhe z0) bis u1 (Höhe z1) mit Wehrgang und Brustwehren. */
function wallSpan(b, u0, u1, { zLow = -0.6, z0 = 2.6, z1 = z0, halfBase = 1.24, halfTop = 0.92, stuff = STUFF.STONE, plain = false, crenels = true, buttresses = true } = {}) {
  const sec = (u, zD) => [
    onWall(u, -halfBase, zLow), onWall(u, -halfTop, zD - 0.2), onWall(u, -(halfTop + 0.14), zD),
    onWall(u, -(halfTop + 0.14), zD + 0.52), onWall(u, -(halfTop - 0.22), zD + 0.52),
    onWall(u, -(halfTop - 0.22), zD + 0.04), onWall(u, halfTop - 0.22, zD + 0.04),
    onWall(u, halfTop - 0.22, zD + 0.36), onWall(u, halfTop + 0.1, zD + 0.36),
    onWall(u, halfTop + 0.1, zD), onWall(u, halfTop, zD - 0.2), onWall(u, halfBase, zLow),
  ];
  const a = sec(u0, z0), e = sec(u1, z1);
  for (let i = 0; i + 1 < a.length; i++) {
    const isDeck = i === 5, isLip = i === 1 || i === 2 || i === 8 || i === 9;
    const mat = isDeck ? STUFF.ROOF : isLip ? STUFF.WALL : stuff;
    const ed = isDeck ? EDGE.NONE : (i === 0 || i === 10) ? EDGE.ENDS : EDGE.NONE;
    b.quad(a[i], e[i], e[i + 1], a[i + 1], mat, ed);
  }
  for (const [u, zD] of [[u0, z0], [u1, z1]]) {
    b.quad(onWall(u, -halfBase, zLow), onWall(u, halfBase, zLow), onWall(u, halfTop, zD), onWall(u, -halfTop, zD), stuff, EDGE.NONE);
  }

  if (plain) return;

  const len = u1 - u0, zAt = (u) => z0 + ((z1 - z0) * (u - u0)) / (len || 1);
  if (crenels && len > 1.2) {
    const step = 1.05, n = Math.max(1, Math.floor((len - 0.4) / step));
    for (let i = 0; i < n; i++) {
      const u = u0 + ((i + 0.5) / n) * len, zD = zAt(u);
      const [nx, ny] = onWall(u, -(halfTop - 0.04), 0);
      b.box([nx, ny, zD + 0.5], WALL_ANGLE + Math.PI / 2, 0.52, 0.34, 0.42, { stuff: STUFF.WALL, edge: EDGE.NONE });
      if (i % 2 === 0) {
        const [sx, sy] = onWall(u, halfTop - 0.06, 0);
        b.box([sx, sy, zD + 0.34], WALL_ANGLE + Math.PI / 2, 0.46, 0.28, 0.28, { stuff, edge: EDGE.NONE });
      }
    }
  }

  if (buttresses && len > 2.2) {
    const count = Math.max(1, Math.round(len / 2.9));
    for (let i = 1; i <= count; i++) {
      const u = u0 + (i / (count + 1)) * len, zD = zAt(u);
      for (const s of [-1, 1]) {
        const p0 = [
          onWall(u - 0.32, s * (halfBase - 0.1), zLow), onWall(u + 0.32, s * (halfBase - 0.1), zLow),
          onWall(u + 0.32, s * (halfBase + 0.48), zLow), onWall(u - 0.32, s * (halfBase + 0.48), zLow),
        ];
        const p1 = [
          onWall(u - 0.26, s * (halfTop - 0.05), zD - 0.25), onWall(u + 0.26, s * (halfTop - 0.05), zD - 0.25),
          onWall(u + 0.26, s * (halfTop + 0.22), zD - 0.25), onWall(u - 0.26, s * (halfTop + 0.22), zD - 0.25),
        ];
        b.loft([p0, p1], { stuff: STUFF.WALL, edge: EDGE.SIDES }).cap(p1, STUFF.WALL);
      }
    }
  }
}

/** Ein Zahn Mordors (Narchost / Carchost): Gondor-Wachturm auf Felshügel, oben von Mordor verdorben. */
function toothTower(b, [cx, cy], { baseZ = 1.6, topZ = 7.4, crownZ = 8.45, rBase = 2.05, rTop = 1.42, rng, plain = false } = {}) {
  rockMass(b, [cx, cy], rBase * 1.9, rBase * 1.7, -0.6, baseZ + 0.25, rng, { seg: plain ? 12 : 18, rough: 0.25, flat: 0.56, rot: WALL_ANGLE });

  const N = 8, rot = Math.PI / N;
  const at = (r, z) => ring(N, r, z, { cx, cy, rot });
  const zMid1 = baseZ + (topZ - baseZ) * 0.36, zMid2 = baseZ + (topZ - baseZ) * 0.70;
  const rMid1 = rBase * 0.87, rMid2 = rBase * 0.76;

  b.loft([
    at(rBase * 1.08, baseZ - 0.3), at(rBase, baseZ + 0.45),
    at(rMid1, zMid1), at(rMid1 * 1.08, zMid1 + 0.12), at(rMid1 * 1.08, zMid1 + 0.28), at(rMid1 * 0.99, zMid1 + 0.34),
    at(rMid2, zMid2), at(rMid2 * 1.08, zMid2 + 0.12), at(rMid2 * 1.08, zMid2 + 0.26), at(rMid2 * 0.98, zMid2 + 0.32),
    at(rTop, topZ),
  ], { stuff: STUFF.STONE, edge: EDGE.ENDS });

  if (!plain) {
    for (let i = 0; i < 4; i++) {
      const a = rot + (i * Math.PI) / 2;
      b.fin([[rBase * 0.82, baseZ - 0.1], [rBase * 1.18, baseZ + 0.2], [rMid1 * 1.12, zMid1 + 0.15], [rMid2 * 1.04, zMid2], [rTop * 0.92, zMid2 + 0.3]], a, 0.34, { stuff: STUFF.STONE, cx, cy });
    }
  }

  // Fensterhöhlen nach Norden (-PI/2), Osten (0) und Westen (PI) — Süden bleibt blind
  const winAngles = [-Math.PI / 2, 0, Math.PI];
  const rAt = (z) => rBase + ((rTop - rBase) * Math.max(0, Math.min(1, (z - baseZ) / (topZ - baseZ))));
  for (const a of winAngles) {
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    const tiers = plain ? [(zMid1 + zMid2) * 0.5] : [baseZ + 0.95, zMid1 + 0.58, zMid2 + 0.54];
    tiers.forEach((wz, idx) => {
      const hw = idx === 2 ? 0.30 : 0.24, hh = idx === 2 ? 0.88 : 0.66;
      const rOut = rAt(wz) * Math.cos(Math.PI / N) + 0.11;
      const p = (side, dz, out = 0) => [cx + ca * (rOut + out) - sa * side, cy + sa * (rOut + out) + ca * side, wz + dz];
      const arch = [p(-hw, 0), p(hw, 0), p(hw, hh * 0.65), p(0, hh), p(-hw, hh * 0.65)];
      for (let k = 1; k + 1 < arch.length; k++) b.quad(arch[0], arch[k], arch[k + 1], lerp3(arch[0], arch[k + 1], 0.01), STUFF.DARK, EDGE.NONE);
      if (!plain && idx >= 1) {
        b.quad(p(-hw * 0.44, hh * 0.16, 0.04), p(hw * 0.44, hh * 0.16, 0.04), p(hw * 0.36, hh * 0.68, 0.04), p(-hw * 0.36, hh * 0.68, 0.04), STUFF.WINDOW, EDGE.NONE);
      }
    });
  }

  // Verdorbene Krone Mordors: dunkle Wehrplattform, gezackte Hörnerzinnen, kleiner Eisen-Wachkorb
  const rRim = rTop * 1.26, zRim = topZ + 0.44;
  b.loft([at(rTop, topZ), at(rRim, topZ + 0.24), at(rRim, zRim)], { stuff: STUFF.WALL, edge: EDGE.ALL });
  b.loft([at(rRim, zRim), at(rRim - 0.26, zRim), at(rRim - 0.26, zRim - 0.22)], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(at(rRim - 0.26, zRim - 0.22), STUFF.ROOF);

  const spikes = plain ? 4 : 8;
  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * TAU + Math.PI / 4;
    const tall = (i % 2 === 0 || plain) ? (crownZ - zRim) : (crownZ - zRim) * 0.54;
    const w = (i % 2 === 0 || plain) ? 0.38 : 0.24;
    const [sx, sy] = [cx + Math.cos(a) * (rRim - 0.15), cy + Math.sin(a) * (rRim - 0.15)];
    b.loft([
      ring(4, w, zRim - 0.05, { cx: sx, cy: sy, rot: a }),
      ring(4, w * 0.64, zRim + tall * 0.52, { cx: sx, cy: sy, rot: a }),
      ring(4, 0.03, zRim + tall, { cx: sx, cy: sy, rot: a }),
    ], { stuff: STUFF.WALL, edge: EDGE.SIDES });
  }

  if (!plain) {
    const bTop = ring(6, 0.22, zRim + 0.12, { cx, cy });
    b.loft([ring(6, 0.28, zRim - 0.22, { cx, cy }), bTop], { stuff: STUFF.DARK, edge: EDGE.NONE }).cap(bTop, STUFF.FIRE);
  }
}

/**
 * Baut das heile Schwarze Tor im Pass Cirith Gorgor (vor Saurons Fall).
 */
export function buildBlackGate(plain = false) {
  const b = new Solid(), rng = mulberry32(30190325);

  // 1. Felsschultern im Westen (bis an den Steilhang) und Osten
  cliffShoulders(b, rng, plain);

  if (!plain) {
    for (const [u, v, z, w, h] of [[-12.4, -2.55, 0.1, 0.85, 0.95], [10.0, -2.35, 0.1, 0.9, 1.0], [-11.8, 2.55, 0.1, 0.75, 0.85]]) {
      archPortal(b, u, v, v < 0 ? -1 : 1, z, w, h, { depth: 0.24, iron: false, plain });
    }
  }

  // 2. Der große Steinwall: im Westen sichtbar bis an den Steilhang (u = -17.2) ansteigend
  wallSpan(b, -17.2, -8.6, { zLow: -0.6, z0: 3.7, z1: 2.55, halfBase: 1.24, halfTop: 0.92, plain });
  wallSpan(b, -8.6, -4.3, { zLow: -0.6, z0: 2.55, z1: 2.55, halfBase: 1.24, halfTop: 0.92, plain });
  wallSpan(b, 4.3, 13.0, { zLow: -0.6, z0: 2.6, z1: 2.95, halfBase: 1.24, halfTop: 0.92, plain });

  // 3. Gestufter Torbau: schmalerer Hauptwehrgang + mittig erhöhter Wachgang, damit keine leere Deckplatte entsteht
  wallSpan(b, -4.3, 4.3, { zLow: -0.6, z0: 3.42, halfBase: 1.38, halfTop: 1.12, stuff: STUFF.WALL, plain, crenels: true, buttresses: false });
  // Erhöhte mittlere Tor-Brustwehr / Wachgalerie über dem Hauptbogen
  wallSpan(b, -1.75, 1.75, { zLow: 3.35, z0: 3.92, halfBase: 0.84, halfTop: 0.68, stuff: STUFF.STONE, plain, crenels: true, buttresses: false });

  // Zwei schwere Tor-Bastionspfeiler außen (u = +-4.55) und schmale Zwischenpfeiler zwischen den drei Bögen (u = +-1.38)
  for (const s of [-1, 1]) {
    const u = s * 4.55;
    const base = [onWall(u - 0.72, -1.58, -0.6), onWall(u + 0.72, -1.58, -0.6), onWall(u + 0.72, 1.58, -0.6), onWall(u - 0.72, 1.58, -0.6)];
    const mid = [onWall(u - 0.60, -1.32, 4.15), onWall(u + 0.60, -1.32, 4.15), onWall(u + 0.60, 1.32, 4.15), onWall(u - 0.60, 1.32, 4.15)];
    const lip = [onWall(u - 0.68, -1.42, 4.52), onWall(u + 0.68, -1.42, 4.52), onWall(u + 0.68, 1.42, 4.52), onWall(u - 0.68, 1.42, 4.52)];
    b.loft([base, mid, lip], { stuff: STUFF.STONE, edge: EDGE.ALL }).cap(lip, STUFF.ROOF);
    if (!plain) {
      for (const dv of [-1.14, 1.14]) for (const du of [-0.42, 0.42]) {
        const [px, py] = onWall(u + du, dv, 0);
        b.box([px, py, 4.5], WALL_ANGLE, 0.26, 0.26, 0.44, { stuff: STUFF.WALL, edge: EDGE.NONE });
      }
    }
    const [ix, iy] = onWall(s * 1.36, 0, 0);
    b.box([ix, iy, -0.5], WALL_ANGLE + Math.PI / 2, 0.50, 2.92, 3.68, { stuff: STUFF.STONE, edge: EDGE.SIDES });
  }

  // Drei mächtige Bogendurchgänge: hoch bis knapp unter die Brustwehr, tief in die Mauer gesetzt
  for (const vDir of [-1, 1]) {
    const vFace = vDir * 1.30;
    archPortal(b, 0, vFace, vDir, 0.0, 1.82, 3.10, { depth: 0.50, iron: true, plain });
    archPortal(b, -2.72, vFace, vDir, 0.0, 1.40, 2.74, { depth: 0.44, iron: true, plain });
    archPortal(b, 2.72, vFace, vDir, 0.0, 1.40, 2.74, { depth: 0.44, iron: true, plain });
    if (!plain) {
      for (const u of [-0.75, 0, 0.75]) {
        const vSlit = vDir * 0.86;
        b.quad(
          onWall(u - 0.14, vSlit, 3.55), onWall(u + 0.14, vSlit, 3.55),
          onWall(u + 0.12, vSlit, 3.86), onWall(u - 0.12, vSlit, 3.86),
          STUFF.WINDOW, EDGE.NONE,
        );
      }
    }
  }

  // 4. Die Zähne Mordors: Narchost (West) und Carchost (Ost)
  const [wx, wy] = onWall(-8.6, -0.35, 0);
  const [ex, ey] = onWall(7.6, -0.4, 0);
  toothTower(b, [wx, wy], { baseZ: 1.5, topZ: 7.35, crownZ: 8.45, rBase: 2.05, rTop: 1.42, rng, plain });
  toothTower(b, [ex, ey], { baseZ: 1.8, topZ: 7.65, crownZ: 8.8, rBase: 2.08, rTop: 1.45, rng, plain });

  // 5. Der gebaute Schlackehügel östlich der Straße (westlich liegt der bestehende Geländehügel)
  eastSlagHill(b, rng, plain);

  return b;
}

/** Gebrochener Turmstumpf auf etwa einem Drittel der ursprünglichen Höhe, hohl mit schräger Bruchkante. */
function brokenTooth(b, [cx, cy], { baseZ = 1.6, loZ = 3.2, hiZ = 4.3, rBase = 2.05, turn = 0.6, rng, plain = false } = {}) {
  rockMass(b, [cx, cy], rBase * 1.9, rBase * 1.7, -0.6, baseZ + 0.25, rng, { seg: plain ? 12 : 18, rough: 0.25, flat: 0.56, rot: WALL_ANGLE });
  const N = 8, rot = Math.PI / N;
  const jag = Array.from({ length: N }, (_, i) => loZ + (hiZ - loZ) * (0.5 + 0.5 * Math.cos((i / N) * TAU - turn)) + (rng() - 0.5) * 0.45);
  const low = ring(N, rBase * 1.06, baseZ - 0.3, { cx, cy, rot });
  const mid = ring(N, rBase * 0.96, baseZ + 0.65, { cx, cy, rot });
  const top = ring(N, rBase * 0.88, 0, { cx, cy, rot }).map(([x, y], i) => [x, y, jag[i]]);
  const inn = ring(N, rBase * 0.66, 0, { cx, cy, rot }).map(([x, y], i) => [x, y, jag[i]]);
  const floor = ring(N, rBase * 0.66, baseZ + 0.7, { cx, cy, rot });
  b.loft([low, mid, top], { stuff: STUFF.STONE, edge: EDGE.SIDES });
  b.loft([top, inn], { stuff: STUFF.WALL, edge: EDGE.ENDS }).loft([inn, floor], { stuff: STUFF.WALL, edge: EDGE.NONE }).cap(floor, STUFF.DARK);
  // Gestürzte Mauerblöcke rund um den Turmstumpf
  const n = plain ? 3 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + rng() * 0.5, d = rBase * (1.25 + rng() * 0.85);
    rubbleBlock(b, [cx + Math.cos(a) * d, cy + Math.sin(a) * d, -0.05], 0.35 + rng() * 0.4, 0.3 + rng() * 0.32, 0.28 + rng() * 0.42, rng() * TAU, i % 2 ? STUFF.STONE : STUFF.WALL);
  }
}

/** Abgebrochenes Mauerstück von u0 bis u1 mit unregelmäßiger Bruchkante. */
function brokenSpan(b, u0, u1, heights, { halfBase = 1.24, halfTop = 0.96, stuff = STUFF.STONE } = {}) {
  const n = heights.length - 1;
  const pt = (i, v, z) => onWall(u0 + ((u1 - u0) * i) / n, v, z);
  for (let i = 0; i < n; i++) {
    const [h0, h1] = [heights[i], heights[i + 1]];
    if (h0 < 0.15 && h1 < 0.15) continue;
    b.quad(pt(i, -halfBase, -0.5), pt(i + 1, -halfBase, -0.5), pt(i + 1, -halfTop, h1), pt(i, -halfTop, h0), stuff, EDGE.ENDS);
    b.quad(pt(i + 1, halfBase, -0.5), pt(i, halfBase, -0.5), pt(i, halfTop, h0), pt(i + 1, halfTop, h1), stuff, EDGE.ENDS);
    b.quad(pt(i, -halfTop, h0), pt(i + 1, -halfTop, h1), pt(i + 1, halfTop, h1), pt(i, halfTop, h0), STUFF.ROOF, EDGE.NONE);
    if (i === 0 || heights[i - 1] < 0.15) b.quad(pt(i, -halfBase, -0.5), pt(i, halfBase, -0.5), pt(i, halfTop, h0), pt(i, -halfTop, h0), STUFF.WALL, EDGE.NONE);
    if (i === n - 1 || heights[i + 1] < 0.15) b.quad(pt(i + 1, -halfBase, -0.5), pt(i + 1, halfBase, -0.5), pt(i + 1, halfTop, h1), pt(i + 1, -halfTop, h1), STUFF.WALL, EDGE.NONE);
  }
}

/**
 * Zustand nach dem Fall Saurons (ab BARAD_DUR_FALL_DAY):
 * Turmstümpfe auf etwa einem Drittel Höhe, gebrochene Mauerstücke, Torhaus als Schutthaufen mit einem stehenden
 * Bogenrest neben der freien Straße, sowie der unveränderte Schlackehügel vor dem Tor.
 */
export function buildBlackGateRuins(plain = false) {
  const b = new Solid(), rng = mulberry32(30190326);

  // 1. Unveränderte Felsschultern und der Schlackehügel vor dem Tor
  cliffShoulders(b, rng, plain);
  eastSlagHill(b, rng, plain);

  // 2. Gebrochene Mauerstücke im Westen und Osten (mit Einsturzlücken)
  brokenSpan(b, -17.0, -10.5, [3.1, 2.4, 1.3, 0.4, 1.1, 1.9]);
  brokenSpan(b, -6.6, -4.4, [1.8, 1.2, 0.5]);
  brokenSpan(b, 4.6, 6.2, [0.9, 1.6, 1.2]);
  brokenSpan(b, 9.4, 13.0, [2.1, 1.5, 0.7, 1.9, 2.5]);

  // 3. Torhaus eingestürzt: Straße in der Mitte (u = -1.0..+1.0) bleibt komplett frei!
  // Westseite des Torbaus: breiter Schutthaufen aus dunklem Gestein und Blöcken
  rockMass(b, onWall(-2.8, 0.1, 0), 2.1, 1.9, -0.35, 1.45, rng, { seg: plain ? 8 : 12, rough: 0.28, flat: 0.45, rot: WALL_ANGLE, stuff: STUFF.WALL });
  rockMass(b, onWall(-4.2, -0.3, 0), 1.5, 1.6, -0.35, 1.1, rng, { seg: plain ? 8 : 10, rough: 0.26, flat: 0.48, rot: WALL_ANGLE + 0.4, stuff: STUFF.ROCK });

  // Ostseite des Torbaus: Schutthaufen + ein stehender Bogenrest neben der freien Straße
  rockMass(b, onWall(3.6, 0.2, 0), 1.8, 1.7, -0.35, 1.25, rng, { seg: plain ? 8 : 12, rough: 0.28, flat: 0.46, rot: WALL_ANGLE - 0.3, stuff: STUFF.WALL });
  // Stehender Pfeiler rechts der Straße (u = +1.45) und abgebrochener Bogenansatz nach Osten
  const [px, py] = onWall(1.48, 0, 0);
  b.box([px, py, -0.4], WALL_ANGLE + Math.PI / 2, 0.62, 2.5, 3.25, { stuff: STUFF.STONE, edge: EDGE.ALL });
  // Gebrochener Bogenrest, der vom stehenden Pfeiler nach Osten über den Schutthaufen ragt
  const archSegs = [[1.5, 2.35], [1.95, 2.85], [2.55, 3.05], [3.05, 2.82]];
  for (let i = 0; i + 1 < archSegs.length; i++) {
    const [uA, zA] = archSegs[i], [uB, zB] = archSegs[i + 1];
    b.beam(onWall(uA, -0.75, zA), onWall(uB, -0.75, zB), 0.55, 0.42, STUFF.STONE);
    b.beam(onWall(uA, 0.75, zA), onWall(uB, 0.75, zB), 0.55, 0.42, STUFF.STONE);
  }
  // Zweiter niedriger Pfeilerstumpf bei u = +3.95
  const [qx, qy] = onWall(3.95, 0.05, 0);
  b.box([qx, qy, -0.4], WALL_ANGLE + Math.PI / 2, 0.78, 2.4, 2.15, { stuff: STUFF.WALL, edge: EDGE.ALL });

  // 4. Die beiden Turmstümpfe (Narchost und Carchost, rund ein Drittel der alten Höhe)
  const [wx, wy] = onWall(-8.6, -0.35, 0);
  const [ex, ey] = onWall(7.6, -0.4, 0);
  brokenTooth(b, [wx, wy], { baseZ: 1.5, loZ: 2.9, hiZ: 4.1, rBase: 2.05, turn: 2.4, rng, plain });
  brokenTooth(b, [ex, ey], { baseZ: 1.8, loZ: 3.1, hiZ: 4.4, rBase: 2.08, turn: 0.5, rng, plain });

  // 5. Verstreute Mauerblöcke beiderseits der Mauer und des Torbaus (Straße u = -1..+1 bleibt frei)
  const blocks = plain
    ? [[-5.4, -1.6], [-2.2, 2.1], [2.4, -2.0], [5.5, 1.7], [-11.5, -1.8]]
    : [
      [-12.2, -1.9], [-11.0, 2.1], [-6.2, -2.0], [-5.2, 1.8], [-3.4, -2.2], [-2.1, -1.8],
      [-2.3, 2.2], [-1.5, 1.7], [1.7, -2.1], [2.5, -1.7], [2.4, 2.1], [4.6, -2.0],
      [5.4, 1.8], [10.4, -1.8], [10.8, 1.9],
    ];
  for (const [u, v] of blocks) {
    const [bx, by] = onWall(u, v, 0);
    rubbleBlock(b, [bx, by, -0.05], 0.32 + rng() * 0.36, 0.26 + rng() * 0.3, 0.24 + rng() * 0.38, rng() * TAU, rng() < 0.55 ? STUFF.STONE : STUFF.WALL);
  }

  return b;
}
