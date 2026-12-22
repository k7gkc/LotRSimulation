/**
 * Welches Gebirge wo steht: Umrisse auf der Karte und die Form aus hires_mountains.js.
 * Die Farben kommen aus regions.json. Gemeinsame Datei aller Bereiche.
 *
 * style: form (siehe FORMS), slim Breite, tall Höhe, tones "rock" (Standard), "grim", "mordor" oder "ash".
 */

export const RANGES = Object.freeze([
  { name: "Blaue Berge", shapes: [[2610, 760, 190, 260], [2650, 1190, 200, 220]], style: { form: "old", slim: 1.22, tall: 0.86 } },
  { name: "Berge von Angmar", shapes: [[3590, 810, 120, 150], [3600, 700, 130, 60]], style: { form: "claw", slim: 0.96, tall: 1.06, tones: "grim" } },
  { name: "Nebelgebirge Nord", shapes: [[3745, 980, 130, 200], [3740, 775, 85, 60]], style: { form: "horn", tall: 1.12 } },
  { name: "Berge von Moria", shapes: [[3690, 1265, 120, 95]], style: { form: "tower", slim: 0.92, tall: 1.1 } },
  { name: "Nebelgebirge Süd", shapes: [[3590, 1470, 130, 130]], style: { form: "alp", slim: 1.12, tall: 0.88 } },
  { name: "Graue Berge", shapes: [[4130, 700, 340, 110], [3880, 750, 100, 60]], style: { form: "shatter", slim: 1.04, tall: 0.96 } },
  { name: "Eisenberge", shapes: [[4700, 880, 260, 170]], style: { form: "ore", slim: 1.12, tall: 0.72 } },
  { name: "Weißes Gebirge", shapes: [[3790, 1820, 360, 105], [3420, 1800, 110, 80], [3560, 1750, 170, 90]], style: { form: "chalk", slim: 1.06, tall: 1.06 } },
  { name: "Emyn Muil", shapes: [[4075, 1590, 95, 130]], style: { form: "cuesta", slim: 1.14, tall: 0.7 } },
  { name: "Aschengebirge", shapes: [[4500, 1670, 440, 105]], style: { form: "needle", tall: 1.08, tones: "ash" } },
  { name: "Schattengebirge", shapes: [[4235, 1980, 120, 420]], style: { form: "blade", tall: 1.06, tones: "mordor" } },
  { name: "Berge des Düsterwalds", shapes: [[4180, 1060, 190, 75]], style: { form: "wooded", slim: 1.16, tall: 0.84, tones: "grim" } },
  { name: "Orocarni", shapes: [[5880, 1300, 520, 700], [5700, 2600, 620, 640]], style: { form: "wall", slim: 1.16, tall: 0.96 } },
]);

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
  mtn_crag_0: { form: "haunted", tones: "grim" }, // Dwimorberg
});

/** Gebirge an einer Stelle. Berge mit Mordor-Bild gehören außerhalb des Aschengebirges immer zum Schattengebirge. */
export function rangeAt(x, y, sprite = "") {
  let best = null, near = 1;
  for (const r of RANGES) {
    for (const [cx, cy, rx, ry] of r.shapes) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d < near) { near = d; best = r; }
    }
  }
  if (sprite.startsWith("mtn_mordor") && best?.name !== "Aschengebirge") return SHADOW;
  return best ?? FAR.find((r) => r.at(x, y));
}
