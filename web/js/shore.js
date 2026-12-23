/**
 * Orte am Wasser (shore.js): Häfen und Flussstädte stehen an der echten Küste oder am echten Fluss der
 * Karte, nicht auf einem eigenen Wasserfleck. Zeichnungen dürfen weiter water() und boat() aufrufen,
 * hier steht je Ort, was davon auf der Karte bleibt.
 *
 * dx, dy   rückt die Zeichnung samt Schrift ans Ufer (Daten-Pixel), der Ort selbst bleibt, wo er ist
 * stream   statt der Wasserfläche ein Flussbett mit zwei Ufern: [[oben oder links], [unten oder rechts]], lokale Koordinaten
 * boats    true: die Boote der Zeichnung bleiben, weil sie dort im echten Wasser liegen
 * Unter „Gebirge“ stehen Orte ohne Wasser, die nur dx, dy brauchen, damit sie im Gebirge der Karte liegen.
 * Entdeckungen stehen mit ihrer id in der Liste, sie werden nicht versetzt.
 * Ohne `stream` fällt die Wasserfläche weg. Orte, die hier fehlen, behalten ihr Wasser (Teiche, Sümpfe).
 */
export const SHORE = Object.freeze({
  // Küste
  Umbar: { dx: -29, dy: -12 },
  "Dol Amroth": {},
  "Grey Havens": { dy: 20, boats: true },
  Forlond: { dx: 26, dy: -2 },
  "Harlond (Lindon)": { dx: -6, dy: -13 },
  // Seen und Flüsse
  Pelargir: { dx: 2, dy: 11 },
  Linhir: { dx: -7, dy: 12 },
  Harlond: { dx: 6, dy: -8, boats: true },
  "Annúminas": { dx: -12, dy: -5 },
  Osgiliath: {},
  Argonath: { boats: true },
  Tharbad: { dx: 5, dy: 11 },
  Ethring: {},
  "Brandywine Bridge": {},
  "Elvenking's Halls": { dy: 5 },
  "Cair Andros": { stream: [[[-2, -21], [-4, -15], [-9.5, -9], [-13, -2], [-12, 5], [-7, 11], [-1.5, 18]], [[2.4, -21], [5, -15], [10.5, -9], [13.4, -2], [12.4, 5], [8, 11], [3.4, 18]]] },
  "The Carrock": { dx: -4, stream: [[[-2, -10], [-9, -5], [-13, 0], [-10, 5], [-1, 11]], [[2, -10], [9, -5], [13, 0], [10, 5], [3, 11]]] },
  Rivendell: { stream: [[[-19, 3], [-14, 3.8], [-7, 3.7], [0, 3.2], [8, 3], [14, 3], [19, 2.6]], [[-19, 3.8], [-14, 5.4], [-7, 6.2], [0, 6.2], [8, 5.6], [14, 4.4], [19, 3.2]]] },
  "Minas Morgul": { stream: [[[-16, 5], [-6, 4], [5, 5.2], [16, 4.2]], [[-16, 6], [-6, 5.2], [5, 6.4], [16, 5.2]]] },
  "Henneth Annûn": { stream: [[[-6.4, 4.2], [-3, 2.8], [3, 2.8], [6.4, 4.2]], [[-6.4, 4.4], [-3, 6], [3, 6], [6.4, 4.4]]] },
  // Gebirge
  "Carn Dûm": { dx: 76, dy: 9 }, // die Grafschaft der Mod endet knapp vor den Bergen Angmars
  "gondor-edhellond": {}, // Entdeckung, liegt am Fluss
});

export const shoreOf = (nameEn) => (Object.hasOwn(SHORE, nameEn) ? SHORE[nameEn] : null);
export const shoreShift = (nameEn) => [shoreOf(nameEn)?.dx ?? 0, shoreOf(nameEn)?.dy ?? 0];
