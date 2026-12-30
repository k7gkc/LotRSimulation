/**
 * Rohan und Gondor aus der Nähe: Neues und Verbessertes, vor allem für Stufe 5 und 6 (ab 11x und ab 16x).
 * Führt zusammen, was die eigenen Dateien daneben (nah_*.js) beitragen. Felder: ../README.md, Abschnitt „nah.js“.
 */

import * as rohan from "./nah_rohan.js";
import * as gebirge from "./nah_gebirge.js";
import * as kueste from "./nah_kueste.js";
import * as zweite from "./nah_zweite.js";
import * as dritte from "./nah_dritte.js";
import * as taeler from "./nah_taeler.js";
import { PLACES as ORTE } from "./nah_orte.js";
import { PLACES as ORTE2 } from "./nah_orte2.js";
import { PLACES as ORTE3, SMALL as KLEIN3 } from "./nah_orte3.js";
import { SCATTER as STREU } from "./nah_streu.js";
import { REDRAW as KORREKTUREN, SMALL as KLEIN } from "./nah_korrekturen.js";
import { baldor, crossroadsKing } from "./draw_gondor.js";
import { druedainBarrow, funeralBoat } from "./draw_coast.js";

/**
 * Kleine Schaustücke mit einer Vorderseite: Sie drehen sich als ein Bild mit, wie Bäume und Leute. In Teile zerlegt wurde aus
 * dem niedrigen Fels ein hoher Block, der Inhalt verschwand, und Dach, Mauer und Zaun standen als schräge Platten daneben.
 */
const whole = (draw) => (p, ...rest) => p.card(0, 0.4, () => draw(p, ...rest), { fix: true });
const WHOLE = new Set(["hochbord", "waldlager", "elbenseil", "pferch", "wrack", "sperre", "bienen", "steinkarren", "hirgon"].map((id) => `gondor-nah-${id}`));
const one = (list) => list.map((d) => (WHOLE.has(d.id) ? { ...d, draw: whole(d.draw) } : d));

export const DETAILS = one([...rohan.DETAILS, ...gebirge.DETAILS, ...kueste.DETAILS, ...zweite.DETAILS, ...dritte.DETAILS, ...taeler.DETAILS]);
export const SCATTER = [...STREU, ...taeler.SCATTER];
/** Vorhandenes Motiv dieses Bereichs ändern: { "id": { x, y, scale, draw … } }, streichen: { "id": { gone: true } }. */
const CHANGED = { ...KORREKTUREN, ...dritte.REDRAW, ...taeler.REDRAW };
const FRONT = { "gondor-baldor": baldor, "gondor-scheideweg": crossroadsKing, "gondor-boromirs-boot": funeralBoat, "gondor-totenhuegel": null, "gondor-kuestenfeuer": null, "gondor-wache-bergil": null, "gondor-wallburg": null, "gondor-druedain": druedainBarrow };
export const REDRAW = { ...CHANGED, ...Object.fromEntries(Object.entries(FRONT).map(([id, draw]) => [id, { ...CHANGED[id], draw: whole(draw ?? CHANGED[id].draw) }])) };
export const PLACES = { ...ORTE, ...ORTE2, ...ORTE3 };
export const SMALL = { ...KLEIN, ...KLEIN3, ...taeler.SMALL };
