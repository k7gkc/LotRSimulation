/**
 * Orte als Körper, nach Paketen (orte/index.js). Je Paket eine Datei, damit mehrere zugleich bauen können, ohne sich in die
 * Quere zu kommen. solid_sites.js nimmt daraus die Lage, solid_layer.js die Körper. Reine Zahlen: Das Modell selbst holt erst
 * load, wenn der Ort ins Bild kommt.
 *
 *   "<name_en des Orts>": {
 *     site: { at: [x, y], scale: 1, frame: [links, oben, rechts, unten, Mitte], finds: {}, ring, gate, clear, bare }, // siehe solid_sites.js
 *     // finds: { "<Kennung>": { x, ground, high, solid } }: Entdeckung am Körper. solid: Der Körper zeigt sie selbst, ihre Zeichnung fällt weg. box: [links, oben, rechts, unten] der Klickfläche, wenn die der alten Zeichnung zu groß ist
 *     bodies: [{ load: () => import("../solid_<ort>.js"), make: "build<Ort>", // Baufunktion(plain), gibt ein Solid zurück
 *       reach, high,       // Halbmesser und Höhe, die der Körper höchstens braucht
 *       plainBelow,        // unter so vielen Bildpunkten je Daten-Pixel steht die ruhige Fassung
 *       tones: { STONE: [hell, dunkel], ROCK, ROOF, WALL, GREEN }, row, fray, lawn, dust, tint, // Aussehen. round: 1 für Rundes mit weichen Kanten (rounded)
 *       floor: false,      // wirft keinen Schatten auf den Boden: für flache Wiesenhügel mit hohem lawn, sonst scheint er als dunkler Ring durch
 *       pit: 1,            // liegt tiefer als das Land, nur durch die Öffnung aus water_sites.js zu sehen
 *       from, until }],    // wahlweise: steht erst ab oder nur bis zu diesem Tag
 *   },
 */
import auenland from "./auenland.js";
import breeland from "./breeland.js";
import rohan from "./rohan.js";
import wilderland from "./wilderland.js";
import bruecken from "./bruecken.js";
import ruinen from "./ruinen.js";
import festungen from "./festungen.js";
import wahrzeichen from "./wahrzeichen.js";
import elbenhaefen from "./elbenhaefen.js";
import gondor from "./gondor.js";
import natur from "./natur.js";
import quellen from "./quellen.js";
import weiler from "./weiler.js";
import fundeSued from "./funde_sued.js";
import fundeOst from "./funde_ost.js";
import fundeNord from "./funde_nord.js";

export const PACKS = { auenland, breeland, rohan, wilderland, bruecken, ruinen, festungen, wahrzeichen, elbenhaefen, gondor, natur, quellen, weiler, fundeSued, fundeOst, fundeNord };
export const ORTE = Object.assign({}, ...Object.values(PACKS));
