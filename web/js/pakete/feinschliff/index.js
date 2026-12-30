/** Paket feinschliff. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/feinschliff/. */

import { fordWatch, greyAdit, ironCart, passCave, rhosgobel } from "./motive.js";
import { celebrantRope, elfBoats, elfFire } from "./elben.js";
import { dolSally, shieldPost, toys } from "./thal.js";
import { gardenWall, secretDoor, silkBundle, whiteStones } from "./verborgen.js";
import { brokenBridgeFord, packTracks } from "./furt.js";
import { dwarfTown } from "./zwerge.js";

export const DETAILS = [];
export const SCATTER = [];
/** Neue Fassungen vorhandener Motive: { "rhovanion-erzkarren": { draw, up, half } }. */
export const REDRAW = {
  "rhovanion-grauer-stollen": { draw: greyAdit, scale: 0.94, up: 15.2, down: 3.6, half: 13.4 },
  "rhovanion-erzkarren": { draw: ironCart, scale: 1.02, up: 8.6, down: 2.6, half: 14.0 },
  "rhovanion-furtwache": { draw: fordWatch, scale: 0.92, up: 12.6, down: 2.4, half: 11.2 },
  "rhovanion-rhosgobel": { draw: rhosgobel, scale: 0.9, up: 11.8, down: 2.6, half: 15.8 },
  "rhovanion-passhoehle": { draw: passCave, scale: 0.95, up: 13.4, down: 2.6, half: 12.2 },
  "rhovanion-geheimtuer": { draw: secretDoor, scale: 1, up: 12.8, down: 2, half: 11 },
  "rhovanion-elbenfeuer": { draw: elfFire, scale: 1, up: 14.8, down: 4, half: 9.3 },
  "rhovanion-elbenboote": { draw: elfBoats, scale: 1.15, up: 6, down: 5.4, half: 13.5, clear: true },
  "rhovanion-celebrant-seil": { draw: celebrantRope, scale: 1, up: 16, down: 6, half: 12.2, clear: true },
  "rhovanion-spielzeug": { draw: toys, scale: 0.5, up: 9.4, down: 2.2, half: 8.6 },
  "rhovanion-schildpfahl": { draw: shieldPost, scale: 0.68, up: 9.4, down: 1.6, half: 7.4, clear: true },
  "rhovanion-dol-ausfall": { draw: dolSally, scale: 1, up: 10.6, down: 3, half: 13.2, clear: true },
  "rhovanion-netzbuendel": { draw: silkBundle, scale: 0.9, up: 13.4, down: 1.4, half: 10.6, clear: true },
  "rhovanion-gartenwall": { draw: gardenWall, x: 4279.5, y: 1462.5, scale: 1.2, up: 7.6, down: 3, half: 8.6, clear: true },
  "rhovanion-weisse-steine": { draw: whiteStones, x: 3907.5, y: 1410, scale: 0.86, up: 8.2, down: 3, half: 7.6, clear: true },
  "rhovanion-gundabad-spur": { draw: packTracks, scale: 1.05, up: 8, down: 3, half: 12.2, clear: true },
};
/** Benannte Orte, wie in areas/<bereich>/places.js. */
export const PLACES = {
  "Old Ford": { draw: brokenBridgeFord, scale: 1.15, up: 3, down: 3, half: 11 },
};
/** Namenlose Dörfer und Ruinen je Bereich: { rhovanion: { village_dwarf: (p, v) => {} } }. */
export const SMALL = { rhovanion: { village_dwarf: dwarfTown } };
