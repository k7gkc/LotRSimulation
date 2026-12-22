/**
 * Eigene Formen je Gebirge: Jede Kette hat einen Umriss auf der Karte und einen Stil, der die Grundform
 * aus hires_art.js abwandelt. Die Farben kommen weiter aus regions.json. Gemeinsame Datei aller Bereiche.
 *
 * Stil: slim Breite, tall Höhe, exp Flanke (über 1 steil zulaufend, unter 1 bauchig), rough Zerklüftung,
 * lean Neigung des Gipfels, dome Breite der Kuppe (nur mit round), snowLine Anteil der Höhe unter Schnee, bands Gesteinsschichten,
 * dazu snow, round, meadow, ledges, lava und tones wie in MTN_KINDS.
 */

export const RANGES = Object.freeze([
  // Uralt und abgetragen, Heimat der Zwerge: breite Kuppen mit Gesteinsschichten
  { name: "Blaue Berge", shapes: [[2610, 760, 190, 260], [2650, 1190, 200, 220]],
    style: { slim: 1.1, tall: 0.88, exp: 0.62, round: true, dome: 0.22, snow: true, snowLine: 0.13, bands: 2, meadow: true } },
  // Angmar: schiefe, dunkle Zähne
  { name: "Berge von Angmar", shapes: [[3590, 810, 120, 150]],
    style: { slim: 0.76, tall: 1.08, exp: 1.4, lean: -0.3, rough: 0.2, round: false, snow: true, snowLine: 0.13, tones: "grim", ledges: true, meadow: false } },
  // Hohe, kalte Kette mit tiefem Schnee
  { name: "Nebelgebirge Nord", shapes: [[3745, 980, 130, 200]],
    style: { slim: 0.88, tall: 1.08, exp: 1.12, rough: 0.15, round: false, snow: true, snowLine: 0.38, meadow: false } },
  // Berge über Moria: steile Türme mit schmaler Schneehaube
  { name: "Berge von Moria", shapes: [[3690, 1265, 120, 95]],
    style: { slim: 0.76, tall: 1.08, exp: 1.35, rough: 0.14, round: false, snow: true, snowLine: 0.2, ledges: true, meadow: false } },
  // Nach Süden niedriger und grüner
  { name: "Nebelgebirge Süd", shapes: [[3590, 1470, 130, 130]],
    style: { slim: 1.02, tall: 0.94, exp: 0.88, snow: true, snowLine: 0.12, meadow: true } },
  // Von Drachen verheert: kahl und zerbrochen, alles neigt sich nach Osten
  { name: "Graue Berge", shapes: [[4130, 700, 340, 110]],
    style: { slim: 0.98, tall: 0.96, exp: 1.02, lean: 0.36, rough: 0.27, round: false, snow: true, snowLine: 0.12, ledges: true, meadow: false } },
  // Niedrige, breite Erzberge mit Rostbändern
  { name: "Eisenberge", shapes: [[4700, 880, 260, 170]],
    style: { slim: 1.16, tall: 0.78, exp: 0.66, round: true, dome: 0.19, snow: false, bands: 2, meadow: false } },
  // Klare, helle Flächen und weite Schneefelder
  { name: "Weißes Gebirge", shapes: [[3790, 1820, 360, 105], [3420, 1800, 110, 80]],
    style: { slim: 0.98, tall: 1.08, exp: 1.08, rough: 0.05, round: false, snow: true, snowLine: 0.34, ledges: false, meadow: true } },
  // Kahle, schräg geschichtete Felsrücken
  { name: "Emyn Muil", shapes: [[4075, 1590, 95, 130]],
    style: { slim: 1.14, tall: 0.76, exp: 0.86, lean: 0.42, rough: 0.12, round: false, snow: false, bands: 4, meadow: false } },
  // Aschgraue Nadeln im Norden Mordors, der Rest bleibt schwarz mit Glut
  { name: "Aschengebirge", shapes: [[4480, 1665, 330, 75]],
    style: { slim: 0.8, tall: 1.06, exp: 1.4, rough: 0.18, round: false, snow: false, tones: "ash", ledges: true, lava: false } },
  // Rote Berge im Osten: hohe Wände mit deutlichen Schichten
  { name: "Orocarni", shapes: [[5880, 1300, 520, 700], [5700, 2600, 620, 640]],
    style: { slim: 0.98, tall: 1.05, exp: 0.84, rough: 0.1, round: false, snowLine: 0.18, bands: 4, meadow: false } },
]);

/** Gebirge an einer Stelle oder null. */
export function rangeAt(x, y) {
  let best = null, near = 1;
  for (const r of RANGES) {
    for (const [cx, cy, rx, ry] of r.shapes) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d < near) { near = d; best = r; }
    }
  }
  return best;
}
