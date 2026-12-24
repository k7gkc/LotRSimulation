/** Schritt 4: Spielzeug aus Thal, Schilde am Pfahl, Ausfall aus Dol Guldur. Licht von links. */

import { TONE as T, blob, chaikin, fx, lerp } from "../../hires_art.js";
import { line, oval, shape, tufts } from "../../hires_kit.js";
import { figure, limb } from "./gestalten.js";

const GLOW_GROUND = fx({ soft: true, a: 0.9 }), GLOW_AIR = fx({ soft: true, a: 1 });

// ---------------------------------------------------------------------------------------------- Ausfall aus Dol Guldur
const MARCH = [
  { feet: [[2.3, 0], [-2.6, 0.5]], knees: [[1.9, 2.4], [-0.7, 2.1]] },
  { feet: [[1.0, 0.7], [-1.5, 0]], knees: [[1.8, 2.7], [-0.4, 2.3]] },
  { feet: [[2.9, 0.4], [-1.8, 0]], knees: [[2.4, 2.7], [-0.5, 2.2]] },
];

/**
 * Ork auf dem Marsch: krummer Rücken, Kopf vor den Schultern, lange Arme. h: Höhe, s: Blickrichtung, step: 0 bis 2.
 * o: arms ("spear" | "blade" | "torch" | "banner"), shield (Ton), helm (Ton), coat (Ton), lit (Ton der beleuchteten Kante)
 */
function orc(p, x, y, h, s, step, o = {}) {
  const k = h / 10, at = (pts) => pts.map(([a, b]) => [x + a * s * k, y - b * k]), ink = 0.05 + h * 0.022;
  const { feet, knees } = MARCH[step], coat = o.coat ?? T.MORD_M, lit = o.lit ?? T.BARK_L;
  const part = (l, tone, pts, w) => shape(p, l, tone, limb(at(pts).map((q, i) => [...q, w[i] * k])), ink * 0.7);
  const leg = (i, tone) => {
    part(0, tone, [[i ? -0.5 : 0.3, 4.6], knees[i], feet[i]], [1.9, 1.35, 0.85]);
    part(0, T.TOWER_D, [[feet[i][0] - 0.4, feet[i][1] + 0.25], [feet[i][0] + 1.3, feet[i][1] + 0.1]], [0.9, 0.5]);
  };
  p.group();
  p.add(0, T.SHADOW, oval(x - 0.6 * s * k, y + 0.05, 3.3 * k, 0.65 * k, 12));
  leg(1, T.MORD_D);
  const up = o.arms === "torch" || o.arms === "banner", hand = up ? [4.1, 7.6] : [3.7, 4.6];
  if (o.arms === "banner") { // zerfetztes Tuch an krummer Stange
    line(p, 0, T.INK, at([[3.6, 0.8], [4.1, 7.6], [4.0, 18]]), 0.7 * k);
    line(p, 1, T.BARK_L, at([[3.6, 1], [4.1, 7.6], [4.0, 17.8]]), 0.34 * k);
    line(p, 0, T.BARK_D, at([[1.0, 16.6], [4.8, 17]]), 0.5 * k);
    shape(p, 2, T.ROOF_RD, at([[3.9, 16.9], [0.9, 16.5], [-2.7, 16.9], [-1.7, 15.2], [-3.4, 14.4], [-1.6, 13.4], [-2.9, 11.9], [-0.6, 12.2], [0.3, 10.7], [1.4, 12.1], [2.6, 11.2], [3.9, 12.4]]), ink);
    p.add(4, T.ASH, at([[1.7, 15.6], [0.4, 14.6], [0.9, 13.2], [1.7, 12.9], [2.5, 13.3], [2.9, 14.7]]));
    p.add(5, T.ROOF_RD, at([[0.9, 14.5], [1.5, 14.3], [1.4, 13.8]])); p.add(5, T.ROOF_RD, at([[2.5, 14.5], [1.9, 14.3], [2.0, 13.8]]));
  } else if (o.arms === "torch") {
    line(p, 0, T.INK, at([[3.7, 5.8], [4.6, 10.8]]), 0.95 * k); line(p, 1, T.BARK, at([[3.7, 6], [4.6, 10.7]]), 0.5 * k);
    shape(p, 2, T.LAVA, at(chaikin([[3.9, 10.4], [3.5, 11.8], [4.0, 13], [3.7, 14.6], [4.9, 13.6], [5.1, 15.4], [5.9, 13], [5.9, 11.4], [5.2, 10.3]], 1)), ink * 0.5);
    p.add(4, T.WINDOW, at(chaikin([[4.3, 10.7], [4.1, 11.9], [4.7, 13.2], [5.3, 12], [5.0, 10.7]], 1)));
  } else if (o.arms === "spear") {
    line(p, 0, T.INK, at([[1.2, 1.2], [5.3, 14]]), 0.62 * k); line(p, 1, T.BARK_L, at([[1.3, 1.5], [5.25, 13.8]]), 0.32 * k);
    shape(p, 2, T.STONE_L, at([[4.7, 13.5], [5.1, 15], [5.5, 17.2], [6.0, 14.6], [5.7, 13.2]]), ink * 0.7);
  } else if (o.arms === "blade") {
    shape(p, 1, T.STONE_L, at([[3.5, 4.7], [5.6, 6.6], [7.5, 9.9], [7.7, 7.3], [6.7, 5.2], [4.0, 4.0]]), ink * 0.7);
    line(p, 3, T.INK, at([[3.0, 5.5], [4.2, 3.7]]), 0.5 * k);
  }
  part(3, T.MORD_D, [[1.8, 7.6], [2.7, 5.9], hand], [1.5, 1.15, 0.75]);
  p.group();
  leg(0, coat);
  // Buckel, gezackter Schurz, eine helle Kante auf Rücken und Schulter
  shape(p, 1, coat, at([[-1.8, 3.4], [-2.3, 5.8], [-1.9, 7.6], [-0.7, 9.0], [1.2, 9.2], [2.4, 8.2], [2.2, 6.4], [1.7, 4.9], [1.9, 3.2], [1.0, 3.9], [0.4, 2.7], [-0.4, 3.8], [-1.1, 2.8]]), ink);
  p.add(3, T.MORD_D, at([[-1.6, 3.5], [-2.0, 5.8], [-1.5, 7.2], [-0.6, 5.6], [0.6, 4.7], [0.4, 3], [-0.4, 3.8], [-1.1, 2.9]]));
  p.add(3, lit, at([[2.35, 8.1], [2.1, 6.4], [1.65, 5], [1.25, 5.2], [1.6, 6.8], [1.5, 8.1], [0.3, 8.9], [1.2, 9.1]]));
  p.add(3, o.rim ?? T.STONE_L, at([[-2.25, 5.8], [-1.85, 7.55], [-0.7, 8.95], [0.9, 9.15], [0.5, 8.6], [-0.5, 8.3], [-1.4, 7.2], [-1.8, 5.8]])); // Rückenkante, hält den Umriss nachts
  line(p, 4, T.INK, at([[-2.0, 5.1], [1.7, 4.9]]), 0.42 * k);
  const helm = o.helm ?? T.ASH;
  shape(p, 4, T.TOWER_D, at([[1.4, 8.5], [1.6, 9.7], [3.4, 9.8], [4.2, 8.7], [3.3, 7.6], [2.0, 7.6]]), ink * 0.7);
  shape(p, 5, helm, at([[1.0, 9.0], [1.1, 10.2], [1.9, 11.0], [2.2, 12.4], [2.8, 11.0], [3.6, 10.2], [4.1, 9.3], [2.9, 9.4], [1.9, 9.0], [1.2, 8.1]]), ink * 0.8);
  p.add(7, lit, at([[2.4, 11.6], [2.8, 10.9], [3.55, 10.15], [3.9, 9.45], [3.1, 9.6]]));
  p.group();
  if (o.shield !== undefined) { // schwerer Schild am Arm, eingekerbt
    shape(p, 0, o.shield, at([[-1.6, 7.7], [0.4, 8.0], [1.9, 7.1], [1.6, 5.6], [2.2, 4.6], [1.3, 2.7], [-0.3, 1.8], [-1.7, 3.0], [-2.3, 5.4]]), ink);
    p.add(2, T.SHADOW, at([[-1.6, 7.7], [-0.6, 7.8], [-0.7, 4.6], [-0.3, 1.8], [-1.7, 3.0], [-2.3, 5.4]]));
    p.add(3, lit, at([[0.4, 8.0], [1.9, 7.1], [1.6, 5.6], [1.25, 5.6], [1.45, 6.9], [0.3, 7.6]]));
    shape(p, 3, T.STONE, oval(...at([[0.1, 5.1]])[0], 0.62 * k, 0.72 * k, 8), ink * 0.6);
  } else part(0, coat, [[-0.6, 7.9], [-1.4, 5.8], [0.2, 4.2]], [1.7, 1.25, 0.8]);
}

/** Orktrupp aus Dol Guldur auf dem Weg nach Westen, die Fackeln werfen Licht auf den Boden. */
export function dolSally(p) {
  p.group();
  p.add(0, T.GLOW, oval(-0.4, -0.3, 13.4, 4.4, 26), GLOW_GROUND);
  for (const x of [-5.6, 3.5]) for (const r of [3.4, 1.9]) p.add(1, T.GLOW, oval(x, -7.0, r, r * 0.85, 18), GLOW_AIR);
  tufts(p, 0, 1.0, 11, 1.8, T.LEAF_D);
  // hintere Reihe
  orc(p, 9.6, -2.2, 3.5, -1, 1, { arms: "spear", coat: T.ASH });
  orc(p, 5.2, -2.7, 3.7, -1, 0, { arms: "torch", coat: T.CAIRN, lit: T.GOLD });
  orc(p, 0.6, -2.3, 3.5, -1, 2, { arms: "spear", coat: T.ASH, helm: T.STONE });
  orc(p, -3.9, -2.6, 3.6, -1, 0, { arms: "torch", coat: T.CAIRN, lit: T.GOLD });
  // vordere Reihe mit Lücken, der Letzte bleibt zurück
  orc(p, 11.3, 1.5, 3.4, -1, 2, { arms: "blade", coat: T.CAIRN });
  orc(p, 6.4, 1.1, 3.8, -1, 1, { arms: "spear", shield: T.ROOF_RD, lit: T.THATCH });
  orc(p, 2.4, 1.8, 3.5, -1, 0, { arms: "blade", coat: T.ASH, helm: T.STONE, lit: T.THATCH });
  orc(p, -2.4, 1.3, 3.7, -1, 1, { arms: "blade", shield: T.BARK, lit: T.THATCH });
  // Anführer, größer und voraus
  orc(p, -8.3, 0.4, 4.6, -1, 0, { arms: "banner", helm: T.STONE, coat: T.ASH, lit: T.THATCH });
}

// ---------------------------------------------------------------------------------------------- Schilde am Pfahl
/** Alter Rundschild aus Brettern. turn: Drehung, bite: [Winkel, Tiefe] der ausgebrochenen Stelle */
function oldShield(p, x, y, rx, ry, turn, paint, bite) {
  const c = Math.cos(turn), d = Math.sin(turn), at = (pts) => pts.map(([a, b]) => [x + (a * c - b * d) * rx, y + (a * d + b * c) * ry]);
  const edge = (r) => Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2, off = Math.abs(((a - bite[0] + Math.PI * 3) % (Math.PI * 2)) - Math.PI), cut = off < 0.45 ? bite[1] * (i % 2 ? 1 : 0.55) : 0;
    return [Math.cos(a) * (r - cut), Math.sin(a) * (r - cut)];
  });
  p.group();
  shape(p, 0, T.BARK, at(edge(1)), 0.17);
  p.add(2, T.BARK_L, at(edge(0.88)));
  p.add(3, T.SAND, at([[-0.8, -0.2], [-0.55, -0.62], [-0.1, -0.84], [-0.2, -0.3], [-0.42, 0.3], [-0.5, 0.66], [-0.78, 0.3]])); // vom Wetter gebleicht
  // Farbe nur noch in zwei gegenüberliegenden Feldern, vom Wetter angefressen
  for (const q of [0, Math.PI]) p.add(3, paint, at([[0, 0], ...Array.from({ length: 7 }, (_, i) => { const a = q + 0.1 + (i / 6) * 1.45, r = (i % 2 ? 0.86 : 0.72) - (Math.abs(a - bite[0]) < 0.6 ? bite[1] : 0); return [Math.cos(a) * r, Math.sin(a) * r]; })]));
  for (const f of [-0.5, -0.14, 0.24, 0.6]) line(p, 4, T.INK, at([[f, -Math.sqrt(1 - f * f) * 0.84], [f + 0.04, Math.sqrt(1 - f * f) * 0.84]]), 0.05, 0.08);
  p.add(5, T.SHADOW, at([[0.35, -0.8], [0.86, -0.3], [0.84, 0.3], [0.35, 0.82], [0.05, 0.86], [0.5, 0.3], [0.55, -0.3]]));
  shape(p, 6, T.ROCK_M, at(oval(0, 0, 0.27, 0.27, 9)), 0.1);
  p.add(8, T.STONE_L, at(oval(-0.09, -0.1, 0.1, 0.09, 6)));
}

/** Langschild, oben zerhauen und unten abgebrochen; (x, y): Mitte der Oberkante */
function longShield(p, x, y, lean) {
  const at = (pts) => pts.map(([a, b]) => [x + a - b * lean, y + b]);
  p.group();
  shape(p, 0, T.STONE, at([[-1.25, 0.1], [-0.6, -0.3], [-0.2, -0.35], [0.1, 0.75], [0.5, -0.2], [1.2, 0.2], [1.25, 1.7], [0.95, 3.0], [0.55, 3.9], [0.3, 3.5], [0.05, 4.4], [-0.25, 3.7], [-0.85, 2.9], [-1.25, 1.5]]), 0.17);
  p.add(2, T.STONE_L, at([[-1.1, 0.25], [-0.6, -0.1], [-0.3, -0.1], [-0.15, 1.2], [-0.3, 3.3], [-0.75, 2.7], [-1.1, 1.5]]));
  // Rest der Bemalung: ein Schrägband, stellenweise abgeblättert
  p.add(3, T.ROOF_RD, at([[-1.15, 0.9], [-0.7, 1.15], [-0.45, 1.0], [0.1, 1.75], [0.5, 1.8], [1.1, 2.5], [0.9, 3.1], [0.45, 2.7], [0.2, 2.8], [-0.3, 2.0], [-0.65, 2.05], [-1.15, 1.6]]));
  p.add(4, T.SHADOW, at([[0.7, 0], [1.2, 0.2], [1.25, 1.7], [0.95, 3.0], [0.55, 3.9], [0.4, 3.6], [0.8, 2]]));
  line(p, 5, T.INK, at([[-0.8, 0.5], [-0.25, 1.5]]), 0.06, 0.16);
}

/** Trophäen einer alten Schlacht: schiefer Pfahl auf einem überwachsenen Steinhaufen. */
export function shieldPost(p) {
  p.group();
  p.add(0, T.SHADOW, oval(1.4, 0.35, 6.6, 0.9, 18));
  // zerbrochene Speere hinter dem Pfahl
  for (const [x, y, u, v, head] of [[-3.0, 0, -4.7, -5.4, true], [2.9, 0, 4.3, -6.6, true], [3.9, 0.2, 5.6, -3.3, false], [-1.8, 0, -2.5, -4.0, false]]) {
    line(p, 1, T.INK, [[x, y], [u, v]], 0.34, 0.3); line(p, 2, T.BARK_L, [[x, y], [u, v]], 0.18, 0.15);
    const l = Math.hypot(u - x, v - y), ex = (u - x) / l, ey = (v - y) / l, q = (a, b) => [u + ex * a - ey * b, v + ey * a + ex * b];
    if (head) shape(p, 3, T.ROCK_M, [q(-0.1, 0.14), q(0.3, 0.34), q(1.35, 0), q(0.3, -0.34), q(-0.1, -0.14)], 0.12);
    else p.add(3, T.SAND, [q(-0.1, 0.12), q(0.45, 0.06), q(0.1, 0), q(0.3, -0.12), q(-0.1, -0.12)]); // frische Bruchstelle ist längst ergraut, bleibt aber hell
  }
  shape(p, 4, T.ROOF_RD, [[4.05, -5.4], [4.25, -6.35], [5.5, -5.9], [6.5, -6.15], [5.8, -5.5], [6.3, -4.9], [5.1, -5.15]], 0.12); // Rest eines Wimpels

  // Steinhaufen, von Gras und Moos überwachsen
  p.group();
  shape(p, 0, T.HILL_M, chaikin([[-6.6, 0.7], [-5.0, -0.4], [-2.8, -1.3], [0.2, -1.65], [3.0, -1.2], [5.2, -0.35], [6.8, 0.7], [0, 1.2]], 1), 0.2);
  p.group();
  const stones = [[-4.5, 0.05, 0.75], [-2.9, -0.6, 1.1], [-1.3, -1.0, 0.65], [1.8, -0.95, 0.75], [3.2, -0.4, 1.2], [5.1, 0.25, 0.6], [-1.9, 0.3, 0.7], [-0.4, -0.2, 1.15], [1.3, 0.3, 0.75], [-3.4, 0.75, 0.5], [0.4, 0.85, 0.55]];
  stones.forEach(([x, y, r], i) => {
    const ring = blob(x, y, r, r * 0.62, 7, p.rng, 0.2, p.rng() * 3);
    shape(p, i, i % 3 ? T.STONE : T.ROCK_M, ring, 0.17);
    p.add(i + 2, T.STONE_L, blob(x - r * 0.22, y - r * 0.2, r * 0.5, r * 0.24, 6, p.rng, 0.25));
    if (i % 3 === 1) p.add(i + 3, T.MOSS, blob(x + r * 0.15, y - r * 0.34, r * 0.6, r * 0.2, 7, p.rng, 0.3));
  });

  // Pfahl mit Querholz, rissig und schief
  p.group();
  shape(p, 0, T.BARK, [[-0.55, -0.7], [-0.3, -3.4], [0.05, -7.3], [0.75, -7.25], [0.5, -3.4], [0.45, -0.6]], 0.2);
  p.add(2, T.BARK_D, [[0.15, -0.65], [0.25, -3.4], [0.5, -7.25], [0.75, -7.25], [0.5, -3.4], [0.45, -0.6]]);
  p.add(2, T.BARK_L, [[-0.5, -0.8], [-0.28, -3.4], [0.05, -7.0], [0.15, -7.0], [-0.1, -3.4], [-0.3, -0.8]]);
  line(p, 3, T.INK, [[0.1, -6.3], [0.02, -4.9], [0.14, -3.7]], 0.05, 0.13);
  shape(p, 3, T.BARK, [[-2.7, -5.15], [-2.6, -5.65], [2.9, -6.35], [3.0, -5.85]], 0.17);
  line(p, 5, T.BARK_L, [[-2.6, -5.5], [2.8, -6.18]], 0.12, 0.08);
  for (const [a, b] of [[-0.35, -5.1], [0.85, -6.5]]) line(p, 6, T.SAND_D, [[a, b], [a + 0.15 + (b < -6 ? -1.0 : 0.85), b + (b < -6 ? 1.25 : -1.25)]], 0.17); // Bast um das Kreuz

  // Helm auf der Spitze, der Nackenschutz hängt
  p.group();
  shape(p, 0, T.ROCK_M, chaikin([[-0.55, -7.0], [-0.6, -8.0], [-0.2, -8.75], [0.45, -9.15], [1.1, -8.75], [1.45, -8.0], [1.4, -7.0], [0.75, -7.15], [0.4, -6.3], [0.2, -7.15]], 1), 0.18);
  p.add(2, T.ROCK_D, [[0.6, -9.0], [1.1, -8.7], [1.4, -8.0], [1.35, -7.05], [0.8, -7.2]]);
  p.add(2, T.STONE_L, [[-0.4, -7.9], [-0.1, -8.6], [0.2, -8.8], [0.0, -7.8]]);
  line(p, 3, T.GOLD_D, [[-0.55, -7.65], [0.45, -7.85], [1.4, -7.65]], 0.24);
  line(p, 3, T.INK, [[0.95, -8.5], [0.75, -8.05], [0.95, -7.75]], 0.05, 0.14);

  // Schildriemen und die zwei Schilde
  for (const [a, b] of [[[-2.0, -5.7], [-1.85, -4.6]], [[2.15, -6.2], [2.25, -4.6]]]) line(p, 4, T.BARK_D, [a, b], 0.22);
  oldShield(p, -2.1, -3.7, 1.6, 1.8, -0.12, T.ROOF_BD, [5.3, 0.4]);
  longShield(p, 2.45, -5.1, 0.13);
  p.group(); // Pfeilstümpfe im linken Schild
  for (const [x, y, u, v] of [[-2.6, -3.3, -3.5, -3.9], [-1.5, -4.5, -2.2, -5.3]]) { line(p, 0, T.INK, [[x, y], [u, v]], 0.2); line(p, 1, T.SAND, [[x, y], [u, v]], 0.1); }

  // rostige Klinge zwischen den Steinen
  p.group();
  shape(p, 0, T.BARK, [[-4.55, 0.35], [-4.15, 0.45], [-3.5, -2.35], [-3.8, -2.45]], 0.14);
  p.add(2, T.STONE, [[-4.5, 0.2], [-4.35, 0.25], [-3.65, -2.3], [-3.8, -2.4]]);
  line(p, 2, T.INK, [[-4.2, -2.55], [-3.0, -2.2]], 0.36); line(p, 3, T.BARK, [[-3.6, -2.35], [-3.4, -3.3]], 0.26);
  tufts(p, 0, 0.6, 7.0, 0.7, T.LEAF_D);
  tufts(p, 1.0, -0.6, 3.6, 0.5, T.GRASS);
}

// ---------------------------------------------------------------------------------------------- Spielzeug aus Thal
function toyBoat(p, l, x, y, k, sail) {
  const at = (pts) => pts.map(([a, b]) => [x + a * k, y + b * k]);
  shape(p, l, T.BARK_L, at([[-1.05, -0.5], [-0.7, 0], [0.65, 0], [1.15, -0.62], [0.4, -0.45], [-0.5, -0.42]]), 0.09);
  line(p, l + 2, T.BARK_D, at([[0, -0.4], [0.02, -2.5]]), 0.1);
  shape(p, l + 2, sail, at([[0.1, -2.4], [1.05, -1.0], [0.1, -0.75]]), 0.08);
  shape(p, l + 2, T.WHITE_D, at([[-0.08, -2.2], [-0.85, -0.85], [-0.08, -0.75]]), 0.08);
}

/** Bude vor der Mauer von Thal: Zwergenarbeit in der Auslage, ein Zwerg dahinter, Käufer davor. */
export function toys(p) {
  p.group();
  p.add(0, T.GLOW, oval(-0.4, -2.2, 6.6, 4.4, 20), GLOW_GROUND);
  p.add(1, T.SHADOW, oval(1.6, 0.35, 7.2, 0.8, 16));
  // Rückwand im Schatten, Pfosten ungleich
  p.group();
  shape(p, 0, T.BARK_D, [[-4.6, 0], [-4.5, -5.8], [4.3, -5.9], [4.5, 0]], 0.16);
  for (const x of [-3.0, -1.4, 0.2, 1.8, 3.3]) line(p, 2, T.INK, [[x, -0.2], [x + 0.05, -5.7]], 0.08);
  for (const [x, u] of [[-4.75, -4.6], [4.6, 4.45]]) shape(p, 3, T.BARK, [[x - 0.24, 0.25], [u - 0.2, -6.3], [u + 0.2, -6.3], [x + 0.26, 0.25]], 0.14);

  // Zwerg: breite Schultern, Kapuze, Bart bis auf den Tisch
  p.group();
  shape(p, 0, T.ROOF_BD, chaikin([[-0.4, -2.3], [-0.6, -3.7], [-0.1, -4.4], [1.0, -4.6], [2.1, -4.4], [2.6, -3.7], [2.4, -2.3]], 1), 0.13);
  shape(p, 2, T.ROOF_B, chaikin([[0.2, -4.0], [0.25, -5.0], [0.7, -5.55], [1.15, -5.75], [1.65, -5.2], [1.75, -4.0]], 1), 0.12);
  p.add(4, T.SAND_D, chaikin([[0.55, -4.55], [0.6, -5.0], [1.35, -5.0], [1.4, -4.5]], 1));
  shape(p, 4, T.STONE, [[0.45, -4.55], [0.95, -4.68], [1.5, -4.5], [1.6, -3.4], [1.25, -2.7], [0.95, -2.95], [0.7, -2.6], [0.4, -3.4]], 0.1);
  for (const [a, b] of [[-0.35, -1.1], [2.4, 2.95]]) shape(p, 5, T.ROOF_BD, limb([[a, -3.9, 0.75], [(a + b) / 2 + (a < 0 ? -0.35 : 0.35), -3.1, 0.65], [b, -2.55, 0.42]]), 0.1);

  // Tisch mit Tuch, das nach vorn herabhängt
  p.group();
  shape(p, 0, T.BARK, [[-4.9, 0.3], [-5.0, -2.1], [4.8, -2.15], [4.8, 0.25]], 0.17);
  p.add(2, T.BARK_D, [[1.6, 0.25], [1.6, -2.1], [4.8, -2.15], [4.8, 0.25]]);
  for (const x of [-3.6, 2.6, 3.7]) line(p, 3, T.INK, [[x, 0.2], [x, -1.9]], 0.08);
  shape(p, 3, T.ROOF_R, [[-3.2, -2.3], [2.0, -2.35], [2.1, -0.95], [1.4, -1.25], [0.6, -0.75], [-0.4, -1.2], [-1.4, -0.7], [-2.3, -1.15], [-3.25, -0.8]], 0.12);
  p.add(5, T.GOLD_D, [[-3.2, -1.5], [2.05, -1.55], [2.05, -1.35], [-3.2, -1.3]]);
  shape(p, 5, T.BARK_L, [[-5.35, -2.05], [-5.2, -2.6], [5.0, -2.65], [5.15, -2.1]], 0.14);

  // Auslage: zwei Segelboote, Pferd auf Rädern, Kreisel, Trommel
  p.group();
  toyBoat(p, 0, -3.7, -2.5, 0.95, T.WHITE);
  toyBoat(p, 0, -1.5, -2.5, 0.78, T.ROOF_R);
  const hx = 3.6, hy = -2.55;
  shape(p, 0, T.SAND, [[hx - 0.85, hy - 0.4], [hx - 0.85, hy - 1.3], [hx + 0.2, hy - 1.35], [hx + 0.45, hy - 2.1], [hx + 1.0, hy - 1.95], [hx + 1.1, hy - 1.6], [hx + 0.75, hy - 1.55], [hx + 0.65, hy - 0.4], [hx + 0.35, hy - 0.4], [hx + 0.2, hy - 0.85], [hx - 0.45, hy - 0.85], [hx - 0.55, hy - 0.4]], 0.1);
  shape(p, 2, T.BARK_D, [[hx - 1.0, hy - 0.25], [hx + 0.9, hy - 0.25], [hx + 0.9, hy - 0.42], [hx - 1.0, hy - 0.42]], 0.06);
  for (const a of [-0.7, 0.6]) shape(p, 3, T.ROOF_R, oval(hx + a, hy - 0.16, 0.26, 0.26, 9), 0.08);

  // durchhängendes Schindeldach
  p.group();
  const eave = [[-6.0, -5.9], [-3.0, -5.65], [0.4, -5.55], [3.4, -5.75], [6.1, -6.15]], ridge = [[-4.7, -8.7], [-1.6, -8.35], [1.2, -8.3], [4.9, -8.8]];
  shape(p, 0, T.THATCH_D, eave.concat(ridge.slice().reverse()), 0.2);
  p.add(2, T.BARK, [[1.0, -5.6], [3.4, -5.75], [6.1, -6.15], [4.9, -8.8], [1.6, -8.35]]);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { // Schindeln, einzelne fehlen
    const v = (r + 0.1) / 4, u = (i + (r % 2) * 0.5) / 9, x = lerp(lerp(-5.9, 6.0, u), lerp(-4.7, 4.9, u), v), y = lerp(-5.75 + Math.sin(u * Math.PI) * 0.2 - u * 0.2, -8.6 + Math.sin(u * Math.PI) * 0.3, v);
    const w = Math.min(1.15, lerp(6.0, 4.9, v) - x - 0.1);
    if (w > 0.95 && p.rng() < 0.12) { p.add(3, T.INK, [[x, y], [x + 0.9, y - 0.02], [x + 0.85, y - 0.5], [x + 0.05, y - 0.5]]); continue; }
    line(p, 3, T.HATCH, [[x, y], [x + w, y - 0.03]], 0.1);
    line(p, 3, T.HATCH, [[x, y], [x + 0.02, y - 0.6]], 0.07);
  }
  p.add(4, T.MOSS, blob(-3.6, -7.7, 1.0, 0.36, 8, p.rng, 0.3)); p.add(4, T.MOSS, blob(-4.8, -6.4, 0.7, 0.24, 7, p.rng, 0.3));
  line(p, 5, T.BARK_L, ridge, 0.34, 0.3);
  // Laterne am rechten Pfosten
  line(p, 5, T.INK, [[5.0, -6.1], [5.0, -5.3]], 0.1);
  shape(p, 6, T.WINDOW, [[4.65, -5.3], [5.35, -5.3], [5.45, -4.4], [4.55, -4.4]], 0.14);

  // Kiste und Käufer
  p.group();
  shape(p, 0, T.BARK_L, [[5.7, 0.5], [5.6, -1.0], [7.5, -1.1], [7.6, 0.4]], 0.14);
  p.add(2, T.BARK, [[6.9, 0.45], [6.85, -1.05], [7.5, -1.1], [7.6, 0.4]]); line(p, 3, T.INK, [[5.65, -0.3], [7.5, -0.4]], 0.09);
  shape(p, 3, T.THATCH, [[5.8, -1.05], [6.1, -1.55], [6.6, -1.35], [7.0, -1.7], [7.4, -1.1]], 0.1);
  figure(p, -6.9, 1.2, 4.3, 1, { coat: T.MOSS, dark: T.BARK_D, robe: 0.05, hair: T.BARK, neck: [0.07, 0.82], hands: [[0.3, 0.6], [0.16, 0.36]] });
  figure(p, -5.2, 1.6, 2.6, 1, { coat: T.THATCH, dark: T.BARK_D, hair: T.THATCH_D, neck: [0.0, 0.8], head: [0.01, 0.9], hands: [[0.24, 0.98], [0.1, 0.92]] });
  figure(p, 3.4, 1.7, 4.4, -1, { coat: T.SAND, dark: T.BARK, hair: T.BARK_D, cloak: T.STONE, hands: [[0.27, 0.66], [0.25, 0.55]] });
  p.group();
  // Holzdrache in den Händen des Käufers
  shape(p, 0, T.LEAF_M, [[1.0, -1.45], [1.35, -1.75], [1.65, -1.5], [1.9, -1.55], [1.75, -2.35], [2.35, -1.75], [2.75, -1.6], [3.1, -1.9], [2.75, -1.2], [2.2, -1.1], [1.6, -1.15], [1.35, -1.4]], 0.09);
}
