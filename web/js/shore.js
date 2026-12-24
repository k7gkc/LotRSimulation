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
  "Dol Amroth": { dx: -8 }, // Fels am Vorgebirge: Meerseite in der Bucht, Landseite auf der Wiese
  "Grey Havens": { dy: 20, boats: true },
  Forlond: { dx: 26, dy: 1 },
  "Harlond (Lindon)": { dx: -6, dy: -13 },
  // Seen und Flüsse
  Pelargir: { dx: 2, dy: 11 },
  Linhir: { dx: -7, dy: 12 },
  Harlond: { dx: 6, dy: -8, boats: true },
  "Annúminas": { dx: -12, dy: -5 },
  Osgiliath: {},
  "Ost-in-Edhil": { dy: -8 }, // am Nordufer, nicht mehr mitten im Fluss
  Argonath: { boats: true },
  Tharbad: { dx: 5, dy: 11 },
  Ethring: {},
  "Brandywine Bridge": {},
  "Elvenking's Halls": { dy: 5 },
  "Cair Andros": { stream: [[[-13.3, -41.1], [-11.8, -33.8], [-11.6, -24.7], [-12.9, -12], [-13.5, 0.7], [-11.5, 13.5], [-5.8, 26.2], [0.7, 37.1], [2.9, 44.4]], [[-6.5, -41.1], [-2.7, -31.3], [4.7, -22], [12, -10.2], [15.6, 2.5], [14.9, 15.3], [11.3, 28], [8.7, 37.1], [10.2, 42.5]]] }, // zwei Arme, beide Enden auf den echten Ufern des Anduin
  "The Carrock": { dx: -4, stream: [[[-2, -10], [-9, -5], [-13, 0], [-10, 5], [-1, 11]], [[2, -10], [9, -5], [13, 0], [10, 5], [3, 11]]] },
  Rivendell: { stream: [[[-19, 3], [-14, 3.8], [-7, 3.7], [0, 3.2], [8, 3], [14, 3], [19, 2.6]], [[-19, 3.8], [-14, 5.4], [-7, 6.2], [0, 6.2], [8, 5.6], [14, 4.4], [19, 3.2]]] },
  "Minas Morgul": { stream: [[[-17, 0.8], [-12, 2], [-6, 3.8], [0, 4.7], [6, 4.6], [10, 3.9], [13, 2.8]], [[-17, 3.6], [-12, 4.4], [-6, 5.7], [0, 6], [6, 5.4], [10, 4.4], [13, 2.9]]] },
  "Henneth Annûn": { stream: [[[-6.4, 4.2], [-3, 2.8], [3, 2.8], [6.4, 4.2]], [[-6.4, 4.4], [-3, 6], [3, 6], [6.4, 4.4]]] },
  "Sarn Ford": { dx: 8.4, dy: 70.3 }, // liegt am Brandywein, wo ihn die Straße aus dem Auenland kreuzt
  "Ford of Bruinen": { dx: 3, dy: -4 }, // Trittsteine auf die Straße
  "Field of Cormallen": { dx: 21, dy: 20 }, // Wiese zwischen Anduin und Straße, südlich von Henneth Annûn
  // Gebirge
  "Carn Dûm": { dx: 76, dy: 9 }, // die Grafschaft der Mod endet knapp vor den Bergen Angmars
  "gondor-edhellond": {}, // Entdeckung, liegt am Fluss
});

export const shoreOf = (nameEn) => (Object.hasOwn(SHORE, nameEn) ? SHORE[nameEn] : null);
export const shoreShift = (nameEn) => [shoreOf(nameEn)?.dx ?? 0, shoreOf(nameEn)?.dy ?? 0];
