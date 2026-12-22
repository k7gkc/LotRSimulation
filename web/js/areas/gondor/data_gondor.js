/** Entdeckungen: Weißes Gebirge, Anórien, Minas Tirith, Ithilien. */

import * as G from "./draw_gondor.js";

export const GONDOR = [
  {
    id: "gondor-scheideweg", x: 4157, y: 1876, stage: 3, scale: 0.95, up: 12, down: 2.5, half: 8, clear: true,
    name_de: "Der König am Scheideweg", name_en: "The King at the Cross-roads",
    text_de: "Orks haben dem steinernen König den Kopf abgeschlagen und einen groben Klotz mit rotem Auge aufgesetzt. Das alte Haupt liegt im Gras, und Ranken haben es bekränzt.",
    text_en: "Orcs struck off the stone king's head and set a rough lump with a red eye in its place. The old head lies in the grass, and trailing flowers have crowned it.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 7", draw: G.crossroadsKing,
  },
  {
    id: "gondor-pukel-maenner", x: 3691, y: 1722, stage: 3, scale: 0.95, up: 10, down: 3, half: 10, clear: true,
    name_de: "Die Púkel-Männer", name_en: "The Púkel-men",
    text_de: "An den Kehren des Weges nach Dunharg hocken steinerne Gestalten, älter als Rohan. Wer sie gemacht hat, weiß in der Mark niemand mehr.",
    text_en: "Squat stone figures sit at the turns of the road to Dunharrow, older than Rohan itself. No one in the Mark remembers who made them.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 3", draw: G.pukelMen,
  },
  {
    id: "gondor-schneemaehnes-grab", x: 4124, y: 1856, stage: 3, scale: 0.55, up: 8, down: 1.5, half: 7.5, clear: true, days: [176, 100000],
    name_de: "Schneemähnes Grab", name_en: "Snowmane's Howe",
    text_de: "Nach der Schlacht auf dem Pelennor wurde hier König Théodens Pferd begraben. Auf dem Hügel wächst das Gras besonders grün.",
    text_en: "King Théoden's horse was buried here after the battle on the Pelennor. The grass grows greener on this mound.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 6", draw: G.snowmanesHowe,
  },
];
