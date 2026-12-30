/**
 * Prüft die Dateien der Bereiche und Pakete: Pflichtfelder, Lage, Größe, Überschneidungen, Aufwand.
 * Läuft im Schaukasten (web/bereich.html). Liefert Klartext, damit auch ein Modell das Ergebnis lesen kann.
 */

import { areaAt } from "./list.js";
import { belongs, CONFLICTS, DETAILS, SCATTER, smallOf } from "./index.js";
import { OWN_KINDS } from "../hires_small.js";
import { detailBox, drawDetail, MIN_EVERY, STAGE_ZOOM } from "../hires_details.js";
import { hashXY } from "../hires_art.js";

const REF_PX = 1126 / 2210; // CSS-Pixel je Daten-Pixel bei Zoom 1 und normaler Fensterbreite
const MIN_PX = 12, MAX_PX = 130, MAX_POINTS = 5000, MAX_TEXT = 260;
const STAGES = STAGE_ZOOM.map((_, i) => i + 1);
const CANON = ["buch", "film", "frei"];
const GROUND = ["Land", "Wasser", "Fluss", "Straße"];
const overlap = (a, b, m = 0) => a[0] + m < b[2] && a[2] - m > b[0] && a[1] + m < b[3] && a[3] - m > b[1];

function measure(d, v) {
  const parts = drawDetail(d, 12345, v), pts = parts.flatMap((p) => p.polys.flat());
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  return { parts, points: pts.length, bad: pts.some((q) => !Number.isFinite(q[0] + q[1])), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}

const IN_MOUNTAINS = /(?<!wetter|turm)berg|gebirge|pass\b|höhle|stollen|gipfel|(?<!nach helms )klamm|\bhals\b|zwergenhalle/i; // gehört in ein Gebirge, Wetterberge und Turmberge sind auf der Karte Hügel
const FAR = 32; // Daten-Pixel bis zum nächsten Berg
const HIDDEN = 0.25, PARTLY = 0.6; // sichtbarer Anteil: darunter Fehler, darunter Hinweis

/** rows: Ergebnis der Karte ({ id, seen, by, place, mountain }), siehe hires_cover.js. */
export function checkCover(area, rows) {
  const errors = [], warnings = [], mine = new Map(DETAILS.filter((d) => belongs(d, area)).map((d) => [d.id, d]));
  for (const { id, seen, by, place, mountain } of rows) {
    if (!mine.has(id)) continue;
    const d = mine.get(id);
    if (IN_MOUNTAINS.test(d.name_de) && !d.off_mountain && mountain > FAR) warnings.push(`${id}: „${d.name_de}“ liegt ${Math.round(mountain)} Daten-Pixel vom nächsten Berg entfernt. Ins Gebirge rücken, oder off_mountain: true, wenn der Ort wirklich nicht dort liegt`);
    if (seen >= PARTLY) continue;
    const text = `${id}: nur zu ${Math.round(seen * 100)} % zu sehen, verdeckt vor allem durch ${by}. `;
    if (place && place === mine.get(id).place) warnings.push(`${text}Neben den Ort stellen oder in places.js in den Ort zeichnen`); // Orte liegen immer oben
    else (seen < HIDDEN ? errors : warnings).push(`${text}Verschieben`);
  }
  return { errors, warnings };
}

/** places: [{ name, box }] der benannten Orte, ground(x, y) aus loadGround. Rückgabe: { errors, warnings, count }. */
export function checkArea(area, places, ground) {
  const errors = CONFLICTS.filter((c) => c.pack === area).map((c) => c.text), warnings = [];
  const mine = DETAILS.filter((d) => belongs(d, area)), rows = [...mine, ...SCATTER.filter((d) => belongs(d, area))];
  const ids = [...DETAILS, ...SCATTER].map((d) => d.id);
  for (const [kind, draw] of smallOf(area)) {
    if (!OWN_KINDS.includes(kind)) { errors.push(`SMALL: "${kind}" gibt es nicht, möglich sind ${OWN_KINDS.join(", ")}`); continue; }
    try {
      const m = measure({ draw }, 1);
      if (m.bad || JSON.stringify(m.parts.map((p) => p.polys)) !== JSON.stringify(measure({ draw }, 1).parts.map((p) => p.polys))) errors.push(`SMALL ${kind}: ungültige Zahlen oder jedes Mal anders, bitte p.rng statt Math.random`);
      if (m.points > MAX_POINTS) warnings.push(`SMALL ${kind}: ${m.points} Punkte, Richtwert ${MAX_POINTS}`);
    } catch (e) { errors.push(`SMALL ${kind}: Zeichnung bricht ab: ${e.message}`); }
  }
  for (const d of rows) {
    const err = (t) => errors.push(`${d.id}: ${t}`), warn = (t) => warnings.push(`${d.id}: ${t}`);
    if (![d.area, d.pack].some((home) => String(d.id).startsWith(`${home}-`))) err(`id muss mit "${d.pack ?? d.area}-" beginnen`);
    if (ids.filter((i) => i === d.id).length > 1) err("id ist doppelt");
    if (!STAGES.includes(d.stage)) { err(`stage muss 1 bis ${STAGES.length} sein`); continue; }
    if (!(d.up > 0 && d.half > 0)) err("up und half fehlen");
    let m;
    try {
      m = measure(d, 1);
      if (JSON.stringify(m.parts.map((p) => p.polys)) !== JSON.stringify(measure(d, 1).parts.map((p) => p.polys))) err("Zeichnung ist jedes Mal anders, bitte p.rng statt Math.random");
    } catch (e) { err(`Zeichnung bricht ab: ${e.message}`); continue; }
    if (m.bad) err("Zeichnung enthält ungültige Zahlen");
    if (m.parts.some((p) => !Number.isInteger(p.tone) || p.tone < 0 || p.tone > 65)) err("unbekannter Farbton, nur TONE benutzen");
    const limit = d.shapes ? MAX_POINTS / 8 : MAX_POINTS;
    if (m.points > limit) warn(`${m.points} Punkte, Richtwert ${limit}`);
    if (!d.under && (m.box[0] < -d.half - 1 || m.box[2] > d.half + 1 || m.box[1] < -d.up - 1 || m.box[3] > (d.down ?? 0) + 2)) {
      warn(`Zeichnung ist größer als angegeben: half ${Math.max(-m.box[0], m.box[2]).toFixed(1)}, up ${(-m.box[1]).toFixed(1)}, down ${m.box[3].toFixed(1)}`);
    }
    const px = Math.max(2 * d.half, d.up) * (d.scale ?? 1) * REF_PX * STAGE_ZOOM[d.stage - 1];
    if (d.shapes) {
      if (!(d.every >= MIN_EVERY[d.stage - 1])) err(`every muss in Stufe ${d.stage} mindestens ${MIN_EVERY[d.stage - 1]} sein`);
      for (const [cx, cy] of d.shapes) if (d.pack ? !areaAt(cx, cy) : areaAt(cx, cy) !== area) err(`Mitte ${cx},${cy} liegt nicht im Bereich`);
      continue;
    }
    if (px < MIN_PX) warn(`beim Einblenden nur ${px.toFixed(0)} px groß: größer zeichnen oder spätere Stufe`);
    if (px > MAX_PX) warn(`beim Einblenden schon ${px.toFixed(0)} px groß: frühere Stufe oder kleiner`);
    if (d.pack ? !d.area : areaAt(d.x, d.y) !== area) err(`Lage ${d.x},${d.y} gehört zu ${areaAt(d.x, d.y)}`);
    for (const k of ["name_de", "name_en", "text_de", "text_en", "source"]) if (!String(d[k] ?? "").trim()) err(`${k} fehlt`);
    for (const k of ["text_de", "text_en"]) if (String(d[k] ?? "").length > MAX_TEXT) warn(`${k} ist länger als ${MAX_TEXT} Zeichen`);
    if (!CANON.includes(d.canon)) err(`canon muss ${CANON.join(", ")} sein`);
    if (d.days && !(d.days.length === 2 && d.days[0] < d.days[1])) err("days braucht [von, bis]");
    if (ground) {
      const g = ground(Math.round(d.x), Math.round(d.y)), want = d.on === "water" ? [1, 2] : d.on === "road" ? [0, 3] : d.on === "any" ? [0, 1, 2, 3] : [0];
      if (!want.includes(g)) err(`Fußpunkt liegt auf: ${GROUND[g]}. Verschieben oder on setzen`);
    }
    const box = detailBox(d);
    for (const o of places) if (d.place !== o.name && overlap(box, o.box, 1)) warn(`überschneidet ${o.name}. Gewollt? Dann place: "${o.name}"`);
    for (const o of DETAILS) if (o !== d && o.id < d.id && (!o.days || !d.days || (o.days[0] < d.days[1] && d.days[0] < o.days[1])) && overlap(box, detailBox(o), 1)) warn(`überschneidet ${o.id}`);
  }
  const count = Object.fromEntries(STAGES.map((s) => [`Stufe ${s}`, mine.filter((d) => d.stage === s).length]));
  return { errors, warnings, count: { Entdeckungen: mine.length, "Streu-Elemente": rows.length - mine.length, ...count }, seed: (d) => hashXY(d.x ?? 1, d.y ?? 1, 0x51ed27) };
}
