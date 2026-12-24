/**
 * Welches Gebirge wo steht: Umrisse auf der Karte und die Form aus hires_mountains.js.
 * Die Farben kommen aus regions.json. Gemeinsame Datei aller Bereiche.
 *
 * style: form (siehe FORMS), slim Breite, tall Höhe, tones "rock" (Standard), "grim", "mordor" oder "ash".
 */

export const RANGES = Object.freeze([
  { name: "Blaue Berge", shapes: [[2610, 760, 190, 260], [2650, 1190, 200, 220]], style: { form: "old", slim: 1.22, tall: 0.86 } },
  { name: "Berge von Angmar", shapes: [[3590, 810, 120, 150], [3600, 700, 130, 60], [3455, 690, 150, 95]], style: { form: "claw", slim: 0.96, tall: 1.06, tones: "grim" } },
  { name: "Nebelgebirge Nord", shapes: [[3745, 980, 130, 200], [3740, 775, 85, 60]], style: { form: "horn", tall: 1.12 } },
  { name: "Berge von Moria", shapes: [[3690, 1265, 120, 95]], style: { form: "tower", slim: 0.92, tall: 1.1 } },
  { name: "Nebelgebirge Süd", shapes: [[3590, 1470, 130, 130]], style: { form: "alp", slim: 1.12, tall: 0.88 } },
  { name: "Graue Berge", shapes: [[4130, 700, 340, 110], [3880, 750, 100, 60]], style: { form: "shatter", slim: 1.04, tall: 0.96 } },
  { name: "Eisenberge", shapes: [[4700, 880, 260, 170]], style: { form: "ore", slim: 1.12, tall: 0.72 } },
  { name: "Weißes Gebirge", shapes: [[3790, 1820, 360, 105], [3420, 1800, 110, 80], [3560, 1725, 175, 120]], style: { form: "chalk", slim: 1.06, tall: 1.06 } },
  { name: "Emyn Muil", shapes: [[4075, 1590, 95, 130]], style: { form: "cuesta", slim: 1.14, tall: 0.7 } },
  { name: "Aschengebirge", shapes: [[4500, 1670, 440, 105]], style: { form: "burnt", slim: 1.24, tall: 0.98, tones: "ash" } },
  { name: "Schattengebirge", shapes: [[4235, 1980, 120, 420]], style: { form: "blade", tall: 1.06, tones: "mordor" } },
  { name: "Berge des Düsterwalds", shapes: [[4180, 1060, 190, 75]], style: { form: "wooded", slim: 1.16, tall: 0.84, tones: "grim" } },
  { name: "Orocarni", shapes: [[5880, 1300, 520, 700], [5700, 2600, 620, 640], [6300, 1450, 330, 300], [6500, 1960, 260, 420]], style: { form: "wall", slim: 1.16, tall: 0.96 } },
]);

const EMYN_MUIL = RANGES.find((r) => r.name === "Emyn Muil");
const KUPPEN = { name: "Kuppen der Emyn Muil", style: { form: "tor", slim: 0.92, tall: 0.84 } }; // zwischen den Klippen, gesetzt in gelaende.json
const SHADOW = RANGES.find((r) => r.name === "Schattengebirge");
/** Was in keinem Umriss liegt, richtet sich nach der Himmelsrichtung. */
const FAR = [
  { name: "Berge des Südens", style: { form: "wall", slim: 1.16, tall: 0.92 }, at: (x, y) => y > 2500 },
  { name: "Nördliche Öde", style: { form: "horn", tall: 1.04 }, at: (x, y) => y < 640 },
  { name: "Berge des Ostens", style: { form: "wall", slim: 1.16, tall: 0.96 }, at: (x) => x > 5000 },
  { name: "Einzelne Berge", style: { form: "old", slim: 1.14, tall: 0.8 }, at: () => true },
];

/** Berge mit eigenem Namen haben eine eigene Gestalt. */
export const HEROES = Object.freeze({
  mtn_caradhras: { form: "redhorn", slim: 1.04, tall: 1.06 },
  mtn_gundabad: { form: "crown", slim: 1.06, tall: 1.04, tones: "grim" },
  mtn_crag_0: { form: "haunted", tones: "grim", slim: 0.8, tall: 0.66, dy: -13 }, // Dwimorberg: Dunharg liegt darüber, das Dunkle Tor an seinem Fuß
});

/** Wie weit eine Stelle in Umrissen liegt: [[Abstand, Eintrag], ...], 0 = Mitte, 1 = Rand. Nächster zuerst. */
export function nearest(list, x, y, limit) {
  const out = [];
  for (const r of list) {
    let near = limit;
    for (const [cx, cy, rx, ry] of r.shapes) near = Math.min(near, Math.hypot((x - cx) / rx, (y - cy) / ry));
    if (near < limit) out.push([near, r]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}

const corner = (ix, iy, salt) => { const s = Math.sin(ix * 127.1 + iy * 311.7 + salt * 74.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
function wave(x, y, salt) { // weiches Rauschen von -1 bis 1
  const ix = Math.floor(x), iy = Math.floor(y), s = (t) => t * t * (3 - 2 * t), u = s(x - ix), v = s(y - iy);
  const mix = (a, b, t) => a + (b - a) * t;
  return mix(mix(corner(ix, iy, salt), corner(ix + 1, iy, salt), u), mix(corner(ix, iy + 1, salt), corner(ix + 1, iy + 1, salt), u), v);
}
/** Grenzen verlaufen in Zungen statt gerade. Form und Farbe (regions.js) nutzen dieselbe Verschiebung. */
export const wander = (x, y) => [x + wave(x / 58, y / 58, 1) * 46 + corner(x, y, 3) * 13, y + wave(x / 58, y / 58, 2) * 46 + corner(x, y, 4) * 13];

const mixes = new Map();
/** Zwischenstufe zweier Gebirge: Form des ersten, Maße in der Mitte. */
function between(a, b) {
  const name = `${a.name} / ${b.name}`;
  if (!mixes.has(name)) {
    const mid = (k) => ((a.style[k] ?? 1) + (b.style[k] ?? 1)) / 2;
    mixes.set(name, { name, style: { ...a.style, slim: mid("slim"), tall: mid("tall") } });
  }
  return mixes.get(name);
}

/** Gebirge an einer Stelle. Berge mit Mordor-Bild gehören außerhalb des Aschengebirges immer zum Schattengebirge. */
export function rangeAt(x, y, sprite = "") {
  const found = nearest(RANGES, ...wander(x, y), 1.12), best = found[0]?.[1];
  if (sprite.startsWith("mtn_mordor") && best?.name !== "Aschengebirge") return SHADOW;
  if (best === EMYN_MUIL && sprite.startsWith("mtn_sharp")) return KUPPEN;
  if (!best) return FAR.find((r) => r.at(x, y));
  return found[1] && found[1][0] - found[0][0] < 0.28 ? between(best, found[1][1]) : best;
}

/** Gebirge, in oder an dem ein Ort liegt, ohne Verschiebung. Sonst nichts. */
export const rangeNear = (x, y) => nearest(RANGES, x, y, 1.45)[0]?.[1];
