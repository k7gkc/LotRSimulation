/**
 * Chroniktexte der High-Res-Karte, wo der Film etwas anderes zeigt als der Kalender an diesem Tag.
 * Datum und Filmminute der Ereignisse bleiben, denn an ihnen hängt der Tag der ganzen Karte. Die Pygame-Version behält ihre
 * Texte. Schlüssel: Nummer des Ereignisses (idx in world.events).
 */
const TEXTS = {
  14: {
    de: ["Auszug aus Edoras", "Théoden führt sein Volk nach Helms Klamm. Gollum bringt Frodo & Sam vom Schwarzen Tor nach Ithilien."],
    en: ["Leaving Edoras", "Théoden leads his people to Helm's Deep. Gollum takes Frodo & Sam from the Black Gate to Ithilien."],
  },
  16: {
    de: ["Sieg in Helms Klamm", "Gandalf und Éomer entsetzen die Hornburg, Isengart steht unter Wasser. In Osgiliath lässt Faramir Frodo & Sam ziehen."],
    en: ["Victory at Helm's Deep", "Gandalf and Éomer relieve the Hornburg, Isengard is flooded. In Osgiliath Faramir lets Frodo & Sam go."],
  },
  17: {
    de: ["Weiter mit Gollum", "Frodo & Sam ziehen mit Gollum durch Ithilien nach Süden. Merry & Pippin warten im überfluteten Isengart."],
    en: ["Onward with Gollum", "Frodo & Sam head south through Ithilien with Gollum. Merry & Pippin wait in flooded Isengard."],
  },
  18: {
    de: ["Wiedersehen in Isengart", "Théoden, Gandalf und die drei Jäger finden Merry & Pippin an den zerstörten Toren. In Edoras wird der Sieg gefeiert."],
    en: ["Reunion at Isengard", "Théoden, Gandalf and the three hunters find Merry & Pippin at the ruined gates. Edoras celebrates the victory."],
  },
  20: {
    de: ["Cirith Ungol", "Kankra lauert im Pass. Aragorn geht auf den Pfaden der Toten, und Minas Tirith wird belagert."],
    en: ["Cirith Ungol", "Shelob lurks in the pass. Aragorn takes the Paths of the Dead, and Minas Tirith is besieged."],
  },
};

/** Setzt die Texte in die geladenen Weltdaten ein. */
export function applyFilmTexts(world) {
  for (const ev of world?.events || []) {
    for (const lang of ["de", "en"]) {
      const found = TEXTS[ev.idx]?.[lang];
      if (found && ev[lang]) [ev[lang].title, ev[lang].text] = found;
    }
  }
  return world;
}
