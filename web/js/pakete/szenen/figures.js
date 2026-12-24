/**
 * Eigene Figuren des Pakets Szenen. Handschrift: dunkle Silhouette mit Tuschekontur, links eine helle
 * Lichtkante. Die Haltung wird über Gelenkpunkte festgelegt, nicht über fertige Posen.
 */

import { TONE as T, blob, chaikin } from "../../hires_art.js";
import { line, oval, shape } from "../../hires_kit.js";

/** Glied: dunkle Kontur, darüber die Farbe, beides zum Ende hin dünner. */
export function limb(p, tone, pts, w0, w1) {
  line(p, 0, T.INK, pts, w0 + 0.22, w1 + 0.18);
  line(p, 1, tone, pts, w0, w1);
}

/** Lichtkante links: ein feiner heller Strich. */
export const rim = (p, pts, w = 0.13, tone = T.STONE_L) => line(p, 6, tone, pts, w, w * 0.6);

/**
 * Mensch als Gelenkfigur, Maße in Einheiten mal k, y nach oben negativ (Stand: etwa 8 hoch).
 * j: feet [[x,y],[x,y]], knees, hip, neck, head (Mitte), arms [[Ellenbogen, Hand], ...]
 * o: w (Strichstärke), cloak, leg, hood (Kapuze), hat (spitzer Hut), beard, flare (Mantel weht: [x,y])
 */
export function man(p, x, y, k, j, o = {}) {
  const q = ([a, b]) => [x + a * k, y + b * k];
  const cloak = o.cloak ?? T.TOWER_D, leg = o.leg ?? T.BARK_D;
  const w = o.w ?? 1; // kräftigerer Umriss für kleine Szenen
  p.group(); // Beine
  j.feet.forEach((f, i) => limb(p, leg, [q(j.hip), q(j.knees[i]), q(f)], 0.66 * w * k, 0.4 * w * k));
  p.group(); // Rumpf mit Mantel bis übers Knie
  const [hx, hy] = j.hip, [nx, ny] = j.neck;
  const hem = o.flare ?? [hx + 1.3, hy + 1.6];
  const body = [[nx - 0.75 * w, ny + 0.1], [nx + 0.75 * w, ny + 0.1], [hx + w, hy - 0.4], hem, [hx + 0.1, hy + 1.25], [hx - 1.2 * w, hy + 1.55], [hx - 0.95 * w, hy - 0.5]];
  shape(p, 0, cloak, chaikin(body.map(q), 1), 0.18);
  rim(p, [q([nx - 0.66, ny + 0.35]), q([hx - 0.82, hy - 0.4]), q([hx - 1.02, hy + 1.3])], 0.2 * (o.rimW ?? 1) * k, o.rim ?? T.STONE_L);
  p.group(); // Kopf
  const [cx, cy] = j.head;
  if (o.beard !== undefined) shape(p, 0, o.beard, [q([cx - 0.45, cy + 0.2]), q([cx + 0.6, cy + 0.2]), q([cx + 0.15, cy + 1.75])], 0.14);
  shape(p, 1, o.skin ?? T.SAND, oval(...q([cx, cy]), 0.6 * k, 0.66 * k, 10), 0.16);
  p.add(3, T.SHADOW, oval(...q([cx + 0.2, cy + 0.06]), 0.38 * k, 0.56 * k, 8)); // Gesicht im Schatten
  if (o.hat !== undefined) {
    shape(p, 4, o.hat, [q([cx - 1.15, cy - 0.25]), q([cx + 1.2, cy - 0.35]), q([cx + 0.4, cy - 0.75]), q([cx - 0.5, cy - 2.4]), q([cx - 0.55, cy - 0.7])], 0.16);
    rim(p, [q([cx - 0.95, cy - 0.34]), q([cx - 0.52, cy - 2.2])], 0.16 * k, o.rim ?? T.STONE_L);
  } else if (o.hood !== undefined) {
    shape(p, 4, o.hood, [q([cx - 0.8, cy + 0.7]), q([cx - 0.75, cy - 0.4]), q([cx - 0.1, cy - 0.95]), q([cx + 0.75, cy - 0.5]), q([cx + 0.6, cy - 0.2]), q([cx - 0.05, cy - 0.3]), q([cx - 0.3, cy + 0.6])], 0.14);
  } else {
    p.add(4, o.hair ?? T.THATCH, [q([cx - 0.7, cy + 0.5]), q([cx - 0.66, cy - 0.35]), q([cx, cy - 0.78]), q([cx + 0.62, cy - 0.42]), q([cx + 0.1, cy - 0.34]), q([cx - 0.22, cy + 0.5])]);
  }
  if (o.rimW) rim(p, [q([cx - 0.62, cy + 0.3]), q([cx - 0.6, cy - 0.35]), q([cx, cy - 0.74]), q([cx + 0.55, cy - 0.45])], 0.17 * o.rimW * k, o.rim ?? T.STONE_L);
  p.group(); // Arme liegen vorn
  for (const [el, hand] of j.arms) {
    const sh = [nx + (hand[0] > nx ? 0.35 : -0.35), ny + 0.45];
    limb(p, cloak, [q(sh), q(el), q(hand)], 0.62 * w * k, 0.34 * w * k);
    if (o.rimW) rim(p, [q([sh[0] - 0.15, sh[1]]), q([el[0] - 0.2, el[1]]), q([hand[0] - 0.15, hand[1]])], 0.13 * o.rimW * k, o.rim ?? T.STONE_L);
    p.add(3, o.skin ?? T.SAND, oval(...q(hand), 0.24 * k, 0.24 * k, 7));
  }
}

/** Gelenkpunkte für eine stehende oder schreitende Gestalt; s spiegelt, step ist die Schrittweite. */
export function walk(s = 1, step = 1, lean = 0, arms = [[[-1.4, -4], [-1.6, -2.6]], [[1.4, -4], [1.7, -2.8]]]) {
  const m = ([a, b]) => [a * s, b];
  return {
    feet: [[-1.1 * step, 0], [1.2 * step, 0]].map(m), knees: [[-0.8 * step, -1.6], [0.9 * step, -1.7]].map(m),
    hip: m([lean * 0.2, -3.1]), neck: m([lean * 0.6, -5.7]), head: m([lean * 0.9, -6.7]),
    arms: arms.map((a) => a.map(m)),
  };
}

/** Hobbit: kurz, barfuß, mit Lockenkopf. Größe etwa fünf Einheiten. */
export function hobbit(p, x, y, j, o = {}) {
  man(p, x, y, 0.64, j, { cloak: T.PINE_M, leg: T.BARK, hair: T.BARK_D, rimW: 1.5, w: 1.3, ...o });
}

/**
 * Schwarzer Reiter zu Pferd, Blick nach s (1 rechts, -1 links). rear: Pferd steigt.
 * Ursprung am Boden unter der Mitte, etwa 9 hoch. o.edge verbreitert die helle Kante, o.tone färbt sie (für die Nacht).
 */
export function blackRider(p, x, y, k, s, o = {}) {
  const lift = o.rear ? 1 : 0;
  const rot = (a, b) => { // Aufbäumen: Drehung um die Hinterhand
    if (!lift) return [a, b];
    const w = -0.42, px = -2.2, py = -2.8, c = Math.cos(w), d = Math.sin(w);
    return [px + (a - px) * c - (b - py) * d, py + (a - px) * d + (b - py) * c];
  };
  const q = ([a, b]) => [x + a * s * k, y + b * k];
  const r = ([a, b]) => q(rot(a, b));
  const e = o.edge ?? 1, pale = o.tone ?? T.STONE_L;
  p.group();
  limb(p, T.SHADOW, [q([-2.3, -2.9]), q([-2.9, -1.5]), q([-2.4, 0])], 0.6 * k, 0.28 * k);
  limb(p, T.TOWER_D, [q([-1.7, -2.8]), q([-1.6, -1.4]), q([-1.1, 0])], 0.6 * k, 0.28 * k);
  limb(p, T.TOWER_D, [r([1.7, -2.8]), r([lift ? 3.1 : 2, -1.7]), r([lift ? 2.6 : 1.8, lift ? -0.6 : 0])], 0.56 * k, 0.26 * k);
  limb(p, T.SHADOW, [r([1.2, -2.8]), r([lift ? 2 : 1.1, -1.2]), r([lift ? 2.6 : 1.3, lift ? -1.1 : 0])], 0.56 * k, 0.26 * k);
  p.group();
  shape(p, 0, T.TOWER_D, chaikin([[-2.9, -3.8], [-1.2, -4.3], [1, -4], [2.2, -4.3], [2.3, -2.9], [0.6, -2.4], [-1.4, -2.5], [-2.8, -2.8]].map(r), 2), 0.2);
  shape(p, 2, T.TOWER_D, chaikin([[1, -3.9], [2.3, -5.9], [3, -6.4], [4.4, -5], [4.1, -4.4], [3.2, -5], [2.3, -3.2]].map(r), 1), 0.18);
  shape(p, 3, T.TOWER_D, [r([2.9, -6.2]), r([2.9, -7]), r([3.4, -6.3])], 0.12);
  line(p, 4, T.INK, [r([1.2, -4.1]), r([2.4, -6.1]), r([3, -6.6])], 0.55 * k, 0.2 * k);
  line(p, 4, T.INK, [q([-2.8, -3.8]), q([-4, -3.2]), q([-4.2, -1])], 0.8 * k, 0.1 * k);
  rim(p, [r([-2.6, -3.6]), r([-1.1, -4.15]), r([0.8, -3.9])], 0.28 * e * k, pale);
  rim(p, [r([2, -5]), r([2.9, -6.4]), r([4.3, -5])], 0.24 * e * k, pale);
  p.group(); // Reiter: schwarze Kutte mit leerer Kapuze, Mantel weht zurück
  const cloak = [[0.4, -7.1], [1, -6.2], [0.9, -4], [0.2, -3], [-0.6, -3.8], [-1.6, -3.4], [-3.6, -4.4], [-2.4, -4.9], [-3.4, -5.8], [-1, -6.1]];
  shape(p, 0, T.INK, cloak.map(r), 0.14);
  shape(p, 2, T.INK, [r([-0.4, -6.8]), r([-0.1, -8.1]), r([0.7, -8.5]), r([1.5, -7.7]), r([1.3, -6.9]), r([0.4, -6.6])], 0.14);
  rim(p, [r([-0.2, -7]), r([0, -8]), r([0.7, -8.4])], 0.28 * e * k, pale);
  rim(p, [r([-0.3, -6.6]), r([-1.2, -5.9]), r([-3.1, -5.6])], 0.24 * e * k, pale);
  const tip = o.sword ?? [3.6, -7.6];
  line(p, 7, T.INK, [r([0.7, -5.6]), r([1.8, -5.4])], 0.55 * k, 0.4 * k);
  line(p, 8, T.STONE_L, [r([1.8, -5.4]), r(tip)], 0.26 * k, 0.08 * k);
}

/** Pferd oder Pony ohne Reiter, Blick nach s. o: gallop, pack, mane */
export function horse(p, x, y, k, s, coat, o = {}) {
  const q = ([a, b]) => [x + a * s * k, y + b * k];
  const g = o.gallop ? 1 : 0, mane = o.mane ?? T.INK;
  p.group();
  limb(p, T.SHADOW, [q([-2.3, -2.9]), q([-2.9 - g, -1.5]), q([-2.4 - g * 2.2, -g * 0.9])], 0.6 * k, 0.28 * k);
  limb(p, T.SHADOW, [q([1.2, -2.8]), q([1.1 + g * 1.4, -1.5 - g * 0.4]), q([1.3 + g * 2.4, -g * 1.2])], 0.56 * k, 0.26 * k);
  limb(p, coat, [q([-1.7, -2.8]), q([-1.6 - g, -1.4]), q([-1.1 - g * 2, -g * 0.3])], 0.62 * k, 0.28 * k);
  limb(p, coat, [q([1.7, -2.8]), q([2 + g * 1.4, -1.6]), q([1.8 + g * 2.6, -g * 0.6])], 0.56 * k, 0.26 * k);
  p.group();
  shape(p, 0, coat, chaikin([[-2.9, -3.8], [-1.2, -4.3], [1, -4], [2.2, -4.3], [2.3, -2.9], [0.6, -2.4], [-1.4, -2.5], [-2.8, -2.8]].map(q), 2), 0.2);
  shape(p, 2, coat, chaikin([[1, -3.9], [2.3, -5.9 + g], [3, -6.4 + g], [4.4, -5 + g], [4.1, -4.4 + g], [3.2, -5 + g], [2.3, -3.2]].map(q), 1), 0.18);
  shape(p, 3, coat, [q([2.9, -6.2 + g]), q([2.9, -7 + g]), q([3.4, -6.3 + g])], 0.12);
  line(p, 4, mane, [q([1.2, -4.1]), q([2.4, -6.1 + g]), q([3, -6.6 + g])], 0.6 * k, 0.22 * k);
  line(p, 4, mane, [q([-2.8, -3.8]), q([-4 - g, -3.2 - g]), q([-4.2 - g * 1.8, -1.2 - g * 2])], 0.85 * k, 0.1 * k);
  rim(p, [q([-2.6, -3.6]), q([-1.1, -4.15]), q([0.8, -3.9])], 0.26 * k, o.rim ?? T.STONE_L);
  if (o.pack) {
    p.group();
    shape(p, 0, T.THATCH, blob(...q([-1, -4.9]), 1.5 * k, 1 * k, 9, p.rng, 0.15), 0.18);
    shape(p, 1, T.SAND, blob(...q([0.6, -4.8]), 1 * k, 0.8 * k, 9, p.rng, 0.15), 0.16);
    line(p, 3, T.BARK_D, [q([-1, -5.9]), q([-0.9, -2.9])], 0.24 * k);
  }
}

/** Lockere Trittspur: kleine, ungleiche Flecken entlang eines Weges. */
export function tracks(p, pts, step = 1.1, tone = T.EARTH) {
  p.group();
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let j = 0; j < n; j++) {
      const t = j / n;
      p.add(0, tone, blob(x0 + (x1 - x0) * t + (j % 2 ? 0.35 : -0.35), y0 + (y1 - y0) * t, 0.3 + p.rng() * 0.12, 0.17, 7, p.rng, 0.3));
    }
  }
}
