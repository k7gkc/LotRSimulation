/**
 * Blickrichtung (view_dir.js): Die Karte lässt sich drehen. Von Süden gesehen ist alles wie bisher. Aus jeder anderen
 * Richtung rückt das Gelände weiter auf dem Bildschirm nach oben, vordere Berge verdecken hintere, und Zeichnungen
 * drehen sich zum Betrachter. Alle Ebenen fragen hier nach, was auf dem Bildschirm rechts und unten ist.
 *
 * Neigen: Der Boden wird auf dem Schirm um den Kosinus flacher, Höhen bleiben so hoch, wie sie sind. In Daten-Pixeln des Bodens
 * rückt ein Berg dafür um lean() mal seine Höhe nach oben. Es gibt keinen Fluchtpunkt (fov in map_engine.js fast 0).
 */

import { cssPxPerDataUnit, lngLatToData } from "./proj.js";

/** Kosinus und Sinus der Drehung. Rechts auf dem Schirm ist (c, s) in Daten-Pixeln, unten ist (-s, c). */
export const dirOf = (bearing) => { const a = (bearing * Math.PI) / 180; return Math.abs(bearing) < 0.01 ? [1, 0] : [Math.cos(a), Math.sin(a)]; };
/** Zeichnungen sind in jeder Richtung räumlich gebaut, auch nach Norden. [1, 0] heißt für hires_space.js: das flache Bild. */
export const drawnFrom = (dir) => (dir[1] === 0 && dir[0] === 1 ? [1, 1e-9] : dir);
/** Daten-Pixel in die gedrehte Ansicht (rechts, unten) und zurück. */
export const turn = ([c, s], x, y) => [x * c + y * s, y * c - x * s];
export const back = ([c, s], u, v) => [u * c - v * s, v * c + u * s];

let tilt = 1;
/** Um so viel mehr zählt eine Höhe als eine Strecke am Boden: 1 ist der gewohnte Blick von oben. */
export const lean = () => tilt;
export const leanTo = (pitch) => { tilt = 1 / Math.cos((Math.min(75, pitch) * Math.PI) / 180); return tilt; };

/** Punkt einer aufrechten Zeichnung, die auf `foot` steht: wo er auf der Karte liegt, wenn sie sich zum Betrachter dreht. */
export const standing = (dir, [fx, fy], x, y) => { const [dx, dy] = back(dir, x - fx, (y - fy) * tilt); return [fx + dx, fy + dy]; };

/** Sichtbarer Ausschnitt: `box` um die Bildmitte in der gedrehten Ansicht, `mid` in Daten-Pixeln, `s` CSS-Pixel je Daten-Pixel. */
export function viewOf(map) {
  const c = map.getContainer(), s = cssPxPerDataUnit(map.getZoom()), mid = lngLatToData(...map.getCenter().toArray()), dir = dirOf(map.getBearing());
  const hw = c.clientWidth / s / 2, hh = (c.clientHeight / s / 2) * leanTo(map.getPitch()), [u, v] = turn(dir, ...mid);
  return { s, mid, dir, hw, hh, box: [u - hw, v - hh, u + hw, v + hh], w: c.clientWidth, h: c.clientHeight };
}

/** GLSL: u_dir gehört dazu (Kosinus, Sinus, lean). sheet() dreht in die Ansicht, ground() zurück auf die Karte. */
export const DIR_GLSL = `
uniform vec3 u_dir;
vec2 sheet(vec2 p) { return vec2(dot(p, u_dir.xy), p.y * u_dir.x - p.x * u_dir.y); }
vec2 unsheet(vec2 q) { return vec2(q.x * u_dir.x - q.y * u_dir.y, q.y * u_dir.x + q.x * u_dir.y); }`;

const NAMES = { de: ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"], en: ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"] };
/** Wohin man schaut, in Worten. */
export const facing = (bearing, lang) => NAMES[lang === "en" ? "en" : "de"][((Math.round(bearing / 45) % 8) + 8) % 8];
