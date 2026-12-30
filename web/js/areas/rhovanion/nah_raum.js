/**
 * Motive beim Drehen der Karte. Ohne Angabe zerlegt ../../hires_space.js eine Zeichnung in Bauteile. Bei Tieren, Zügen,
 * Fundstücken und Toren im Fels geht das schief: Köpfe lösen sich vom Leib, Teiche stehen hochkant. Von Süden ändert sich nichts.
 */

/** Bleibt als Ganzes beisammen und sieht zum Betrachter. */
export const ganz = (draw) => (p, ...rest) => p.card(0, 0, () => draw(p, ...rest), { tree: true });
/** Tor oder Höhle im Hang: nur von vorn zu sehen, von der Seite schmaler, dahinter ist Berg. */
export const tor = (draw) => (p, ...rest) => p.panel(0, 0, () => draw(p, ...rest), { front: true });

const GANZ = new Set([
  "durinsturm", "steinriesen", "schildpfahl", "drachenknochen", "netzbuendel", "gundabad-spur", "lastkahn", "erzkarren", "adler", "dol-ausfall", "flett",
  "nah-sirannon", "nah-lembas", "nah-isildur", "nah-wipfel", "nah-hasenschlitten", "nah-pflaster", "nah-weinwagen", "nah-eilmarsch", "nah-faelle",
  "nah-nordstein", "nah-schlitten", "nah-ostlinge", "nah-strassenende", "nah-saeumer", "nah-bombur",
  "scatha", "waldboot", "nah-pfadtor", "nah-orkzeichen", "nah-drachenzaehne", "nah-netze", "nah-treidler",
].map((k) => `rhovanion-${k}`));
const TORE = new Set(["passhoehle", "kellertor", "geheimtuer", "grauer-stollen", "nah-knoepfe", "nah-erebor-tor"].map((k) => `rhovanion-${k}`));

export const imRaum = (id, draw) => (!draw ? draw : GANZ.has(id) ? ganz(draw) : TORE.has(id) ? tor(draw) : draw);
