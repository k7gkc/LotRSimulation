/**
 * Nebelgebirge und Rhovanion aus der Nähe: Neues und Verbessertes, vor allem für Stufe 5 und 6 (ab 11x und ab 16x).
 * Führt zusammen, was die eigenen Dateien daneben (nah_*.js) beitragen. Felder: ../README.md, Abschnitt „nah.js“.
 */
import { TEIL_A } from "./nah_fehler.js";
import { TEIL_B } from "./nah_szenen.js";
import { WEST } from "./nah_west.js";
import { OST } from "./nah_ost.js";
import { STREU } from "./nah_streu.js";
import { MASSE } from "./nah_masse.js";
import { DORF, ORTE } from "./nah_orte.js";
import { BESSER } from "./nah_besser.js";
import { ALT_NEU } from "./nah_alt.js";
import { ORTE_2 } from "./nah_plaetze.js";
import { NEU } from "./nah_neu.js";
import { NEU_3 } from "./nah_neu3.js";
import { ALT_BERG, BERG, DOPPELT, NEU_BERG } from "./nah_berg.js";
import { imRaum } from "./nah_raum.js";
import { ALT_DREI, DREI } from "./nah_drei.js";

/** Runde 2 (nah_besser.js) geht vor: neue Zeichnung, anderer Ort oder Maßstab, berichtigter Text. NEU bringt den Kasten in der Zeile mit. */
export const DETAILS = [...WEST, ...OST, ...NEU, ...NEU_3, ...NEU_BERG].filter(([key]) => !DOPPELT.includes(key)).map(([key, x, y, stage, scale, name_de, name_en, text_de, text_en, canon, source, draw, more, kasten]) => {
  const b = { ...BESSER[key], ...DREI[key], ...BERG[key] }, [up, down, half] = b.masse ?? kasten ?? MASSE[key];
  return { id: `rhovanion-nah-${key}`, x: b.x ?? x, y: b.y ?? y, stage, scale: b.scale ?? scale, up, down, half, name_de, name_en, text_de: b.de ?? text_de, text_en: b.en ?? text_en, canon, source, draw: imRaum(`rhovanion-nah-${key}`, b.draw ?? draw), ...more };
});
export const SCATTER = STREU;

/** Neue Kästen: [scale, up, down, half, weitere Felder]. Ohne Eintrag bleibt der alte Kasten. */
const BOX = {
  "rhovanion-weisser-hirsch": [0.7, 8.5, 1.4, 7.8, { clear: true }], "rhovanion-schwertel": [0.62, 7, 1.1, 8, { clear: true }], "rhovanion-cerin-amroth": [1.01, 10.6, 1.6, 9.8],
  "rhovanion-rhosgobel": [0.62, 12.4, 2.5, 14.2, { clear: true }], "rhovanion-furtwache": [0.92, 11.8, 1.7, 8.8, { x: 3984, y: 1110 }], "rhovanion-spinne": [0.62, 14.4, 1.3, 11.2, { clear: true }],
  "rhovanion-waldboot": [0.5, 1.6, 0.6, 5.2], "rhovanion-fass": [0.5, 2.2, 0.4, 4.2, { x: 4225, y: 951, clear: true }], "rhovanion-honigkuchen": [0.42, 2.6, 0.5, 3.6, { x: 3989, y: 1033 }],
  "rhovanion-biene": [0.5, 4.7, 1.5, 5.8], "rhovanion-passhoehle": [0.95, 12.1, 2, 11.1], "rhovanion-steinriesen": [0.95, 20, 1.7, 12.6],
  "rhovanion-schneewall": [0.72, 6.2, 3.3, 13, { x: 3651, y: 1252 }], "rhovanion-grauer-stollen": [0.94, 13.1, 3.1, 11.6], "landschaft-forodwaith-gletscherspalte": [0.88, 4.7, 5.4, 19.9],
  "rhovanion-gundabad-spur": [0.8, 8, 3, 12.4], "rhovanion-westtor-bruch": [0.6, 4.3, 1.9, 8.2],
  "szenen-augenbinde": [0.6, 4.6, 2.5, 18.6], "szenen-gwaihir-gipfel": [0.6, 27.5, 5, 17.6], "szenen-galadriel-gimli": [0.6, 13.4, 2.5, 12.7], "szenen-gollum-stamm": [0.6, 3.6, 1.9, 10.8],
  "szenen-dain-brand": [0.6, 8.5, 3.2, 22.2], "szenen-galadriel-dol-guldur": [0.6, 13.2, 3.2, 21], "szenen-nimrodel-pfeile": [0.6, 24.4, 2.8, 17.5], "szenen-duesterwald-schlacht": [0.6, 15.8, 3, 23.2], "szenen-beorninger-zoll": [0.6, 5.1, 2.2, 17.5],
  "rhovanion-drachenknochen": [0.5, 4.4, 1.6, 10], "rhovanion-lastkahn": [0.84, 3.8, 0.9, 5.2], "rhovanion-kette": [0.6, 3.4, 0.9, 5.4],
  "landschaft-braune-lande-rissboden": [0.8, 4.6, 5.1, 18.2], "landschaft-braune-lande-terrassen": [0.9, 8.4, 5.8, 19.8], "landschaft-ostebene-wildpferde": [0.6, 7.9, 3.8, 13.9],
  "rhovanion-elbenboote": [0.6, 5.1, 4.6, 13.2], "rhovanion-schildpfahl": [0.45, 10.4, 1.4, 7.2], "rhovanion-drossel": [0.3, 4.4, 0.7, 4, { stage: 5 }], "rhovanion-rabe": [0.42, 5.3, 1.2, 4.9],
};
/** Vorhandenes Motiv dieses Bereichs ändern: { "id": { x, y, scale, draw … } }, streichen: { "id": { gone: true } }. */
const kasten = (draw, [scale, up, down, half, more]) => ({ draw, scale, up, down, half, ...more });
export const REDRAW = Object.fromEntries([...Object.entries({ ...TEIL_A, ...TEIL_B }).map(([id, draw]) => [id, kasten(imRaum(id, draw), BOX[id])]), ["rhovanion-kaltdrache", { x: 4292, y: 703, scale: 0.56 }], ...Object.entries({ ...ALT_NEU, ...ALT_DREI, ...ALT_BERG }).map(([id, [draw, ...box]]) => [id, kasten(imRaum(id, draw), box)])]);
export const PLACES = { ...ORTE, ...ORTE_2 };
export const SMALL = DORF;
