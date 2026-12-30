/**
 * Lebewesen und Standbilder in natürlichen Proportionen (hires_figures.js), gemeinsam für alle Bereiche.
 * Mensch, Pferd, Hirsch und Vogel wirken durch ihren Umriss. Keine Gesichter, keine Punktaugen, keine großen Köpfe.
 *
 * Maß: y = 0 ist der Boden, s = 1 blickt nach rechts, -1 nach links. k skaliert.
 * Bei k = 1 ist ein Mensch 12 hoch, ein Pferd 10 bis zum Widerrist, ein Hirsch 9. Auf der Karte passt k = 0.25 bis 0.5.
 */

import { TONE as T, chaikin, lerp } from "./hires_art.js";
import { line, oval, shape } from "./hires_kit.js";

const placed = (x, y, k, s) => (pts) => pts.map(([a, b]) => [x + a * s * k, y + b * k]);
/** Kontur wird mit der Figur dünner, sonst wirken kleine Figuren wie Spielsteine. */
const ink = (k) => Math.min(0.2, 0.1 + k * 0.12);

/** Glied mit wechselnder Breite: [x, y, Breite] von oben nach unten. */
function limb(pts) {
  const a = [], b = [];
  pts.forEach(([x, y, w], i) => {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const nx = (-(q[1] - p[1]) / l) * w * 0.5, ny = ((q[0] - p[0]) / l) * w * 0.5;
    a.push([x + nx, y + ny]); b.push([x - nx, y - ny]);
  });
  return a.concat(b.reverse());
}

// ---------------------------------------------------------------------------------------------- Pferd
const LEGS = { // [vorn nah, vorn fern, hinten nah, hinten fern]
  stand: [
    [[3.1, -5.8, 1.7], [3.5, -3.1, 0.8], [3.4, -1, 0.5], [3.5, -0.5, 0.65], [3.8, 0, 0.9]],
    [[3.7, -5.8, 1.5], [4.4, -3.2, 0.75], [4.3, -1, 0.48], [4.5, -0.5, 0.6], [4.8, 0, 0.85]],
    [[-3.6, -6.4, 3], [-3.5, -4.7, 1.6], [-4.6, -3.1, 0.85], [-4.3, -1, 0.52], [-4.1, -0.5, 0.65], [-3.8, 0, 0.9]],
    [[-3, -6, 2.6], [-2.7, -4.6, 1.4], [-3.5, -3.1, 0.8], [-3.1, -1, 0.5], [-2.9, -0.5, 0.6], [-2.6, 0, 0.85]],
  ],
  walk: [
    [[3.1, -5.8, 1.7], [2.6, -3.1, 0.8], [1.7, -1.1, 0.5], [1.6, -0.6, 0.62], [1.9, 0, 0.85]],
    [[3.8, -5.8, 1.5], [5, -3.4, 0.75], [5.4, -1.3, 0.48], [5.7, -0.8, 0.6], [6.1, -0.2, 0.85]],
    [[-3.6, -6.4, 3], [-4.2, -4.7, 1.6], [-5.8, -3.4, 0.85], [-6.3, -1.3, 0.52], [-6.2, -0.7, 0.62], [-5.9, 0, 0.85]],
    [[-3, -6, 2.6], [-2.2, -4.6, 1.4], [-2.6, -3, 0.8], [-1.8, -1, 0.5], [-1.6, -0.5, 0.6], [-1.3, 0, 0.85]],
  ],
  run: [
    [[3.2, -5.9, 1.7], [5.4, -4.6, 0.8], [7, -3.2, 0.5], [7.4, -2.8, 0.6], [8, -2.4, 0.8]],
    [[3.8, -5.9, 1.5], [6.3, -5.4, 0.75], [7.2, -3.9, 0.48], [7.1, -3.4, 0.6], [7, -2.8, 0.8]],
    [[-3.6, -6.4, 3], [-5, -5, 1.6], [-6.9, -4.4, 0.85], [-8.4, -2.9, 0.52], [-8.8, -2.6, 0.6], [-9.2, -2.1, 0.8]],
    [[-3, -6, 2.6], [-3.9, -4.6, 1.4], [-5.8, -3.6, 0.8], [-7, -1.9, 0.5], [-7.4, -1.5, 0.6], [-7.7, -1, 0.8]],
  ],
};
const HEADS = {
  up: { neck: [[4.9, -7], [5.3, -8.7], [6.1, -10.6], [6.8, -11.5]], face: [[7.6, -11], [8.7, -9.6], [9.4, -9.3], [9.8, -9.8], [9.6, -10.5], [8.6, -12.2], [7.9, -13.4], [7.4, -13.8], [7.2, -14.9], [6.8, -13.9]], crest: [[6.2, -13.5], [4.9, -12.2], [3.9, -10.9]], mane: [[7, -14.2], [6.1, -13.9], [4.8, -12.6], [3.4, -10.6], [3.7, -9.5], [4.8, -10.4], [5.6, -11.3], [6.5, -12.7]], cheek: [[7, -11.4], [8.2, -10.2], [8.3, -11.6], [7.3, -13]] },
  graze: { neck: [[4.9, -6.8], [5.6, -5.8], [6.3, -4], [6.7, -2.9]], face: [[6.6, -1.9], [6.6, -0.6], [6.9, -0.2], [7.5, -0.2], [7.9, -0.8], [8.3, -2.6], [8.4, -3.7], [8.9, -4.6], [8.1, -4.6]], crest: [[7.4, -5.8], [6.1, -8], [4.5, -9.4]], mane: [[8.2, -4.7], [7.6, -6], [6.3, -8.3], [4.2, -9.9], [4.2, -8.8], [5.5, -7.2], [6.4, -5.6], [7.2, -4.4]], cheek: [[6.8, -2.6], [7.1, -1.4], [7.9, -2.6], [7.7, -3.9]] },
};

/** Pony: dieselbe Anatomie, aber kurze Beine unter tiefem Rumpf und ein kürzerer, kräftiger Hals. Der Widerrist liegt bei 8,6 statt 10. */
const stocky = ([a, b]) => [a > 5 && b < -8 ? 4.85 + (a - 5) * 0.92 : a * 0.97, b > -5.2 ? b * 0.73 : b > -10 ? b + 1.4 : -8.6 + (b + 10) * 0.72];

/** Pferd. o: pose ("stand" | "walk" | "run"), graze, pony (kurzbeinig, Behang), mane (Ton), dark (Schattenton), tack (Zaumzeug und Satteldecke in diesem Ton) */
export function horse(p, x, y, k, s, coat, o = {}) {
  return p.card(x, y, () => horseArt(p, x, y, k, s, coat, o));
}
function horseArt(p, x, y, k, s, coat, o = {}) {
  const base = placed(x, y, k, s), at = o.pony ? (pts) => base(pts.map(stocky)) : base, legs = LEGS[o.pose ?? "stand"], head = HEADS[o.graze ? "graze" : "up"], w = ink(k);
  const mane = o.mane ?? T.BARK_D, dark = o.dark ?? T.BARK_D;
  p.group();
  if (o.pose !== "run") p.add(0, T.SHADOW, oval(x + 0.5 * k, y, 6.4 * k, 0.8 * k, 12));
  for (const i of [1, 3]) shape(p, 0, dark, at(limb(legs[i])), w * 0.7);
  const tail = o.pose === "run" ? [[-4.6, -9.4], [-6.4, -9.6], [-8.6, -8.6], [-10.2, -7], [-8.4, -7.4], [-6.4, -8], [-5, -8.2]] : [[-4.5, -9.4], [-5.5, -9], [-6.2, -7], [-6.3, -4.6], [-5.9, -2.6], [-5.4, -4.4], [-5.2, -6.6], [-4.9, -8]];
  shape(p, 0, mane, at(chaikin(tail, 1)), w * 0.7);
  const body = chaikin([...head.crest, [2.7, -10.1], [1, -9.2], [-1.4, -9.4], [-3.2, -10], [-4.6, -9.4], [-5.4, -7.8], [-5, -6], [-3.4, -5.2], [-1.6, -5], [0.8, -4.6], [2.8, -5], [4.2, -5.6], ...head.neck], 2);
  p.group();
  for (const i of [0, 2]) shape(p, 0, coat, at(limb(legs[i])), w);
  shape(p, 0, coat, at([...body, ...chaikin(head.face, 1, false)]), w);
  // Rundung: Bauch, Hals und Backe liegen im Schatten
  p.add(2, T.SHADOW, at(chaikin([[-5, -6.4], [-3, -6.2], [0.5, -5.8], [3.6, -6.6], [4.4, -5.6], [2.8, -5], [0.8, -4.6], [-1.6, -5], [-3.4, -5.2]], 1)));
  p.add(2, T.SHADOW, at(head.cheek));
  if (coat !== T.BARK_D && coat !== T.TOWER_D) for (const i of [0, 2]) p.add(2, dark, at(limb(legs[i].slice(-3)))); // dunkle Fesseln
  if (o.pony) p.add(2, T.THATCH_D, at(chaikin([[-4.6, -9.1], [-3.2, -9.7], [-1.4, -9.1], [1, -8.9], [2.6, -9.7], [1, -8.6], [-1.4, -8.8], [-3.2, -9.3]], 1)));
  shape(p, 3, mane, at(chaikin(head.mane, 1)), w * 0.5);
  if (o.pony) for (const i of [0, 2]) { // Behang über den Hufen
    const [hx, hy] = legs[i].at(-2);
    shape(p, 3, mane, at(chaikin([[hx - 0.5, hy - 1.3], [hx + 0.35, hy - 1.2], [hx + 0.75, hy + 0.2], [hx - 0.75, hy + 0.35]], 1)), w * 0.4);
  }
  if (o.tack !== undefined) {
    shape(p, 5, o.tack, at([[-0.8, -9.5], [2.2, -9.9], [2.5, -7], [-0.6, -6.6]]), w * 0.7);
    if (!o.graze) for (const l of [[[6.9, -13.4], [8.1, -10.3]], [[8.4, -10.3], [9.1, -11.4]], [[8.6, -10.6], [5.4, -9.4], [2.4, -10.4]]]) line(p, 6, T.INK, at(l), 0.24 * k);
  }
}

// ---------------------------------------------------------------------------------------------- Mensch
/**
 * Gestalt im langen Mantel. o: hood (Kapuze, sonst Helm oder Haar), helm (Ton), hair (Ton), staff | spear | bow (true),
 * shield (Ton), stride (0 bis 1), stoop (Neigung nach vorn), back (von hinten: kein Gesichtsschatten)
 */
export function person(p, x, y, k, s, cloak, o = {}) {
  return p.card(x, y, () => personArt(p, x, y, k, s, cloak, o));
}
function personArt(p, x, y, k, s, cloak, o = {}) {
  const lean = o.stoop ?? 0.04, at = (pts) => placed(x, y, k, s)(pts.map(([a, b]) => [a - b * lean, b])), w = ink(k), st = o.stride ?? 0.4;
  p.group();
  p.add(0, T.SHADOW, oval(x + 0.6 * k, y, 2.4 * k, 0.45 * k, 10));
  if (o.spear) { line(p, 0, T.BARK_D, at([[1.9, 0], [1.9, -14.6]]), 0.3 * k); p.add(1, T.STONE_L, at([[1.55, -14.4], [1.9, -16.4], [2.25, -14.4]])); }
  for (const d of [-1, 1]) p.add(0, T.INK, at([[d * st - 0.45, -1.6], [d * st - 0.4, 0], [d * st + 0.75, 0], [d * st + 0.4, -1.6]]));
  // Mantel fällt von den Schultern, der Saum schwingt nach hinten aus
  const hem = [[-2 - st * 0.8, -0.9], [-1.1, -0.6], [0, -0.9], [1, -0.7], [1.7, -1]];
  const cape = [...chaikin([[1.7, -1], [1.5, -4.6], [1.35, -7.8], [1.4, -9.2], [0.6, -10], [-0.7, -10], [-1.55, -9.1], [-1.7, -7], [-1.9, -4], [-2 - st * 0.8, -0.9]], 1, false), ...hem.slice(1, -1)];
  shape(p, 1, cloak, at(cape), w);
  p.add(3, T.SHADOW, at([[-2 - st * 0.8, -0.9], [-1.9, -4], [-1.7, -7], [-1.5, -9.1], [-0.8, -9.6], [-0.9, -6], [-0.9, -0.7]]));
  for (const [a, b] of [[-0.3, 0.1], [0.5, 0.8]]) line(p, 3, T.HATCH, at([[a, -7.6], [(a + b) / 2, -4], [b, -1.1]]), 0.2 * k, 0.08 * k);
  p.group();
  if (o.hood !== false && o.helm === undefined && o.hair === undefined) {
    shape(p, 0, cloak, at(chaikin([[-1.35, -9.2], [-1.1, -10.8], [-0.6, -12], [0.35, -12.2], [0.95, -11.4], [0.95, -10.4], [0.7, -9.7], [0.2, -9.1]], 1)), w);
    if (!o.back) p.add(2, T.INK, at(chaikin([[0.3, -11.5], [0.88, -11.2], [0.86, -10.2], [0.4, -9.9]], 1)));
  } else {
    shape(p, 0, T.SAND_D, at(chaikin([[-0.55, -10.1], [-0.6, -11.4], [0.5, -11.6], [0.75, -10.8], [0.55, -10.1], [0.1, -9.6]], 1)), w * 0.8);
    if (o.helm !== undefined) { shape(p, 2, o.helm, at(chaikin([[-0.8, -10.2], [-0.8, -11.5], [0, -12.5], [0.75, -11.6], [0.75, -11], [0.1, -11.1], [-0.1, -10.2]], 1)), w * 0.8); p.add(4, T.SHADOW, at([[-0.8, -10.2], [-0.8, -11.5], [-0.3, -12.1], [-0.35, -10.3]])); }
    else p.add(2, o.hair ?? T.BARK, at(chaikin([[-0.95, -9.4], [-0.85, -11.4], [0, -12.1], [0.7, -11.6], [0.1, -11.3], [-0.1, -10.4], [-0.3, -9.2]], 1)));
  }
  if (o.staff) { line(p, 4, T.BARK_D, at([[2.1, 0], [1.75, -8], [1.9, -12.4]]), 0.34 * k); p.add(5, T.SAND_D, oval(...at([[1.8, -8]])[0], 0.36 * k, 0.4 * k, 7)); }
  if (o.bow) line(p, 4, T.BARK_L, at([[-1.4, -11.6], [-2.4, -9.8], [-2.6, -7.4], [-2, -4.8], [-0.9, -3.4]]), 0.26 * k);
  if (o.shield !== undefined) { const [cx, cy] = at([[-0.9, -6.6]])[0]; shape(p, 5, o.shield, oval(cx, cy, 1.45 * k, 1.9 * k, 12), w); p.add(7, T.GOLD_D, oval(cx, cy, 0.4 * k, 0.5 * k, 7)); }
}

/** Reiter: Pferd mit Satteldecke, darauf eine Gestalt, deren Mantel über die Kruppe fällt. o wie horse(), dazu spear, helm */
export function rider(p, x, y, k, s, coat, cloak, o = {}) {
  return p.card(x, y, () => riderArt(p, x, y, k, s, coat, cloak, o));
}
function riderArt(p, x, y, k, s, coat, cloak, o = {}) {
  horse(p, x, y, k, s, coat, { ...o, tack: o.tack ?? cloak });
  const at = placed(x, y, k, s), w = ink(k), fly = o.pose === "run" ? 2.6 : 0;
  p.group();
  if (o.spear) { line(p, 0, T.BARK_D, at([[2.4, -7], [3.6 + fly * 0.3, -20.6]]), 0.32 * k); p.add(1, T.STONE_L, at([[3.25 + fly * 0.3, -20.4], [3.8 + fly * 0.3, -22.6], [4 + fly * 0.3, -20.4]])); }
  shape(p, 1, T.BARK, at(limb([[0.8, -10.4, 1.7], [2.6, -8.6, 1.2], [2.3, -6, 0.8], [2.9, -5.4, 0.7]])), w); // Bein im Bügel
  shape(p, 3, cloak, at(chaikin([[2, -10], [2.1, -14.4], [1.6, -16.2], [0.4, -16.8], [-0.8, -16], [-1.8, -13], [-3.4 - fly, -9.8 - fly * 0.7], [-4.2 - fly, -7.8 - fly * 0.9], [-2 - fly * 0.4, -8.2 - fly * 0.3], [0, -9.4]], 1)), w);
  p.add(5, T.SHADOW, at([[-0.6, -15.8], [-1.8, -13], [-3.4 - fly, -9.8 - fly * 0.7], [-2.2 - fly * 0.4, -8.5 - fly * 0.3], [-0.4, -12]]));
  p.group();
  shape(p, 0, o.helm ?? cloak, at(chaikin([[-0.5, -16], [-0.4, -17.8], [0.5, -19], [1.5, -18.2], [1.6, -17], [1, -16]], 1)), w);
  p.add(2, T.INK, at([[0.95, -17.9], [1.5, -17.8], [1.5, -16.8], [1, -16.6]]));
  line(p, 2, T.BARK_D, at([[1.8, -14.6], [3.2, -12.6], [4.6, -12]]), 0.7 * k, 0.4 * k); // Arm zu den Zügeln
}

// ---------------------------------------------------------------------------------------------- Tiere
/** Hirsch. o: coat, dark, antlers (false für die Hirschkuh) */
export function stag(p, x, y, k, s, o = {}) {
  return p.card(x, y, () => stagArt(p, x, y, k, s, o));
}
function stagArt(p, x, y, k, s, o = {}) {
  const at = placed(x, y, k, s), w = ink(k), coat = o.coat ?? T.BARK, dark = o.dark ?? T.BARK_D;
  p.group(); p.add(0, T.SHADOW, oval(x + 0.4 * k, y, 5 * k, 0.6 * k, 10));
  for (const l of [[[3.2, -5.6, 1.1], [3.7, -3, 0.5], [3.5, -0.5, 0.3], [3.8, 0, 0.5]], [[-2.3, -5.8, 1.9], [-1.9, -4.3, 0.9], [-2.6, -3, 0.5], [-2.3, -0.5, 0.32], [-2, 0, 0.5]]]) shape(p, 0, dark, at(limb(l)), w * 0.6);
  p.group();
  for (const l of [[[2.5, -5.6, 1.3], [2.6, -3, 0.55], [2.5, -0.5, 0.34], [2.8, 0, 0.55]], [[-3, -6, 2.4], [-2.9, -4.4, 1], [-3.8, -3.1, 0.55], [-3.5, -0.5, 0.35], [-3.2, 0, 0.55]]]) shape(p, 0, coat, at(limb(l)), w);
  shape(p, 0, coat, at(chaikin([[5.6, -13], [4.4, -11.4], [3.2, -9.4], [1.4, -8.8], [-1.6, -8.7], [-3.6, -8.8], [-4.3, -7.6], [-4, -5.8], [-1.6, -5.4], [1.4, -4.8], [3.4, -5.4], [4.6, -7.4], [5.6, -10], [6.4, -11.2], [7.9, -11], [8.7, -11.3], [8.6, -11.9], [7.2, -13], [6.4, -13.5]], 1)), w);
  p.add(2, T.SHADOW, at(chaikin([[-4, -6.4], [-1.6, -6.2], [1.4, -5.8], [4, -6.8], [3.4, -5.4], [1.4, -4.8], [-1.6, -5.4]], 1)));
  shape(p, 2, coat, at([[5.7, -12.7], [4.3, -13.5], [5.3, -13.5], [6.2, -13.2]]), w * 0.6); // Ohr
  shape(p, 2, T.WHITE_D, at([[-4, -8.4], [-4.7, -7.9], [-4.4, -6.7], [-3.9, -7.2]]), w * 0.4);
  if (o.antlers !== false) for (const [d, tone] of [[0.9, T.BARK_D], [0, T.BARK_L]]) {
    const a = (pts) => at(pts.map(([u, v]) => [u + d, v]));
    line(p, 3, tone, a(chaikin([[6, -13.3], [4.7, -15.2], [4.3, -17.2], [5.4, -19.4]], 1, false)), 0.5 * k, 0.16 * k);
    for (const t of [[[5.5, -14.2], [6.7, -15], [7.1, -16.2]], [[4.6, -15.6], [5.6, -16.6], [6, -17.8]], [[4.4, -17.6], [3.5, -18.6], [3.4, -19.6]]]) line(p, 3, tone, a(t), 0.34 * k, 0.1 * k);
  }
}

/** Sitzender Vogel, Rabe oder Drossel. Länge etwa 8·k, Füße auf y. o: breast (Ton) */
export function bird(p, x, y, k, s, coat, o = {}) {
  const at = placed(x, y, k, s), w = ink(k);
  p.group();
  for (const a of [0, 0.8]) line(p, 0, T.INK, at([[a - 0.2, -1.4], [a, 0], [a + 0.7, 0]]), 0.2 * k);
  shape(p, 1, coat, at(chaikin([[4.7, -5.4], [3.5, -6], [2.6, -6.3], [1.6, -5.9], [0.8, -4.8], [-1.2, -3.8], [-3.2, -2.4], [-5.4, -0.9], [-4.8, -0.5], [-2.2, -1.2], [0, -1], [1.6, -1.6], [2.6, -3], [3, -4.5], [3.5, -5]], 1)), w);
  if (o.breast !== undefined) p.add(3, o.breast, at(chaikin([[2.9, -4.4], [2.5, -3], [1.5, -1.7], [0.2, -1.2], [1, -2.6], [1.9, -4.2]], 1)));
  p.add(3, T.SHADOW, at(chaikin([[1.2, -4.4], [0.4, -2.6], [-1.6, -1.7], [-4, -1.1], [-1.8, -2.9]], 1))); // angelegter Flügel
  for (const d of [0, 0.6]) line(p, 4, T.HATCH, at([[0.4 - d, -3.2 + d * 0.3], [-1.6 - d, -1.9 + d * 0.2]]), 0.14 * k);
}

/** Großer Vogel im Gleitflug, von schräg oben. span: Flügelspannweite. o: coat, edge (Schwungfedern), head (Ton), tilt */
export function soaring(p, x, y, span, o = {}) {
  const k = span / 24, c = Math.cos(o.tilt ?? -0.2), d = Math.sin(o.tilt ?? -0.2), at = (pts) => pts.map(([a, b]) => [x + (a * c - b * d) * k, y + (a * d + b * c) * k]), w = ink(k);
  const wing = (s) => {
    const tips = Array.from({ length: 5 }, (_, i) => [[s * lerp(12, 9, i / 4), -2.6 + i * 1.15], [s * (lerp(12, 9, i / 4) - 1.1), -1.9 + i * 0.95]]).flat();
    return [[s * 0.8, -1.3], [s * 3, -2.4], [s * 6, -3.2], [s * 9.6, -3.5], ...tips, [s * 6.4, 1.2], [s * 3.4, 1.7], [s * 0.8, 1.6]];
  };
  p.group();
  for (const s of [-1, 1]) { shape(p, 0, o.edge ?? T.BARK_D, at(wing(s)), w); p.add(2, o.coat ?? T.BARK, at([[s * 0.8, -1.2], [s * 3, -2.3], [s * 6, -3.1], [s * 9.4, -3.3], [s * 8.4, -1.7], [s * 5.4, -0.5], [s * 0.8, 0.3]])); }
  shape(p, 3, o.edge ?? T.BARK_D, at([[-0.7, 1.6], [-1.9, 5], [-0.7, 5.5], [0, 5.6], [0.7, 5.5], [1.9, 5], [0.7, 1.6]]), w);
  shape(p, 3, o.coat ?? T.BARK, at(chaikin([[0, -4.6], [0.7, -3.9], [0.9, -2.4], [1.1, 0], [0.7, 2.4], [0, 3], [-0.7, 2.4], [-1.1, 0], [-0.9, -2.4], [-0.7, -3.9]], 1)), w);
  shape(p, 5, o.head ?? T.BARK_L, at(chaikin([[0, -5.6], [0.62, -4.9], [0.72, -4], [0.5, -3.2], [-0.5, -3.2], [-0.72, -4], [-0.62, -4.9]], 1)), w);
  p.add(7, T.GOLD_D, at([[-0.3, -5.3], [0.02, -6.2], [0.32, -5.3]])); // Schnabel
}

// ---------------------------------------------------------------------------------------------- Standbild
/** König in Stein, etwa 25·k hoch: Helmkrone, langes Gewand, eine Hand abwehrend erhoben, in der anderen die Axt. s zeigt zur erhobenen Hand. */
export function stoneKing(p, x, y, k, s) {
  return p.card(x, y, () => stoneKingArt(p, x, y, k, s));
}
function stoneKingArt(p, x, y, k, s) {
  const at = placed(x, y, k, s), w = 0.24;
  p.group(); // Umhang hinter der Gestalt
  shape(p, 0, T.ROCK_D, at([[-3.9, 0], [-4.1, -6], [-3.7, -13], [-3.3, -18], [-1.6, -20], [1.6, -20], [3.2, -18], [3.5, -12], [3.8, -5], [3.7, 0]]), w);
  p.group(); // Axt an der Seite, Blatt am Boden
  line(p, 0, T.INK, at([[-3.7, -0.2], [-3.4, -13.4]]), 0.75 * k); line(p, 1, T.STONE, at([[-3.7, -0.4], [-3.4, -13.2]]), 0.42 * k);
  shape(p, 2, T.STONE_L, at(chaikin([[-3.5, -2.6], [-5.6, -3.7], [-5.9, -1.9], [-5.5, -0.2], [-3.6, -1.2]], 1)), 0.18);
  p.group(); // Gewand mit schweren Falten
  shape(p, 0, T.STONE_L, at([[-2.9, 0], [-2.7, -5], [-2, -11.4], [-2.7, -15], [-2.8, -17.4], [-1.9, -18.8], [-0.8, -19.3], [0.8, -19.3], [1.9, -18.8], [2.8, -17.6], [2.6, -15], [2, -11.4], [2.6, -5], [3, 0]]), w);
  p.add(2, T.STONE, at(s > 0 ? [[-2.9, 0], [-2.7, -5], [-2, -11.4], [-2.7, -15], [-2.8, -17.4], [-1.9, -18.8], [-1, -17], [-0.9, -11.4], [-1.3, 0]] : [[3, 0], [2.6, -5], [2, -11.4], [2.6, -15], [2.8, -17.6], [1.9, -18.8], [1, -17], [0.9, -11.4], [1.3, 0]]));
  for (const [a, b] of [[-0.9, -1.6], [-0.35, -0.6], [0.25, 0.5], [0.95, 1.7]]) line(p, 3, T.HATCH, at([[a, -10.6], [(a + b) / 2, -5], [b, -0.3]]), 0.26 * k, 0.12 * k);
  for (const [a, b] of [[-1.7, -0.5], [1.6, 0.5]]) line(p, 3, T.HATCH, at([[a, -17.8], [b, -14.4], [b * 0.6, -11.6]]), 0.22 * k, 0.1 * k);
  p.add(3, T.ROCK_D, at([[-2.05, -11.7], [2.05, -11.7], [2.05, -11], [-2.05, -11]])); // Gürtel
  p.group(); // Arm an der Axt
  shape(p, 0, T.STONE, at(limb([[-2.4, -17.9, 1.7], [-3.5, -14.8, 1.35], [-3.2, -12.6, 1], [-3.4, -11.8, 1]])), 0.2);
  p.group(); // erhobener Arm mit offener Hand
  shape(p, 0, T.STONE_L, at([[2.1, -18.7], [4.6, -17.7], [5.5, -18.6], [5.7, -20.8], [6.7, -20.7], [6.9, -18], [6, -16.3], [4.4, -15.6], [2.3, -16.2]]), 0.2);
  p.add(2, T.STONE, at([[2.3, -16.9], [4.6, -16.5], [5.9, -17.2], [6.2, -20.7], [6.7, -20.7], [6.9, -18], [6, -16.3], [4.4, -15.6], [2.3, -16.2]]));
  p.add(2, T.ROCK_D, at([[4.2, -15.7], [5.9, -16.5], [5.2, -13.4], [4, -13]])); // weiter Ärmel
  shape(p, 3, T.STONE_L, at([[5.6, -20.7], [5.3, -21.8], [5, -22.5], [5.3, -22.7], [5.7, -22.1], [5.75, -23.6], [6.15, -23.8], [6.4, -23.8], [6.8, -23.5], [6.95, -22], [6.8, -20.6]]), 0.16);
  for (const a of [6.05, 6.4]) line(p, 5, T.HATCH, at([[a, -23.6], [a + 0.02, -22.3]]), 0.1 * k);
  p.group(); // Haupt: Stirn und Nase werfen Schatten, der Bart fließt ins Gewand
  shape(p, 0, T.STONE, at([[-1.15, -19], [-1.2, -21.8], [1.2, -21.8], [1.15, -19]]), 0.18);
  shape(p, 0, T.STONE_L, at(chaikin([[-0.95, -21.9], [0.95, -21.9], [1, -20.4], [0.75, -18.6], [0, -17], [-0.75, -18.6], [-1, -20.4]], 1)), 0.18);
  p.add(2, T.ROCK_D, at([[-0.85, -21.6], [0.85, -21.6], [0.8, -21], [0.25, -21], [0.2, -20.2], [-0.2, -20.2], [-0.25, -21], [-0.8, -21]]));
  for (const a of [-0.4, 0, 0.4]) line(p, 3, T.HATCH, at([[a, -19.6], [a * 0.5, -17.7]]), 0.14 * k, 0.06 * k);
  p.group(); // Helm mit Stirnreif, gealtert
  shape(p, 0, T.STONE_L, at(chaikin([[-1.25, -21.5], [-1.25, -22.9], [-0.85, -23.7], [0, -24], [0.85, -23.7], [1.25, -22.9], [1.25, -21.5]], 1, false)), 0.18);
  p.add(2, T.STONE, at(s > 0 ? [[-1.25, -21.5], [-1.25, -22.9], [-0.8, -23.7], [-0.55, -21.5]] : [[1.25, -21.5], [1.25, -22.9], [0.8, -23.7], [0.55, -21.5]]));
  p.add(3, T.ROCK_D, at([[-1.3, -22.2], [1.3, -22.2], [1.3, -21.6], [-1.3, -21.6]]));
  for (const i of [-1, 0, 1]) shape(p, 4, T.STONE_L, at([[i * 0.95 - 0.28, -22.1], [i * 1.05, i ? -23.2 : -23.7], [i * 0.95 + 0.28, -22.1]]), 0.1); // Zacken des Reifs
  for (const [a, b, c, d] of [[1.4, -15.5, 0.9, -13.6], [-1.6, -7.5, -1.1, -5.6], [1.5, -4, 2.1, -2]]) line(p, 5, T.INK, at([[a, b], [(a + c) / 2 + 0.3, (b + d) / 2], [c, d]]), 0.14 * k, 0.05 * k); // Risse
  p.add(5, T.MOSS, at(chaikin([[-2.6, -17.8], [-1.4, -18.9], [-1, -18.4], [-1.9, -17.4]], 1)));
}
