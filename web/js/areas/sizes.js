/**
 * Maß der Entdeckungen gegen die Orte (sizes.js). Minas Tirith ist etwa zehn Daten-Pixel breit, viele Funde wurden für
 * die flache Karte aber drei- bis fünfmal so groß gezeichnet. Kleines bleibt, wie es ist, Großes wird umso stärker
 * verkleinert, je größer es ist: Die Reihenfolge bleibt erhalten, nichts überragt mehr eine Stadt.
 * Streu (Schafe, Hecken, Totholz) steht neben Höfen und Bäumen aus Körpern und wird deshalb schon ab halber Stadtbreite kleiner.
 * Landschaft (Salzsenken, Spalten, Felsen) darf größer bleiben als Leute, Tiere und Bauten.
 */

const FREE = { from: 12, rest: 0.4 }, MADE = { from: 8, rest: 0.22 }, STREWN = { from: 5, rest: 0.35 };
const NATURE = /^landschaft-|^gebirge-/;
/** Liegt genau in einem Gewässer oder an einem Ufer: Das Maß kommt dort vom Fluss, nicht von uns. */
const BOUND = /quelle|fall|see|bach|bruecke|furt|steg|gletscher|teich|hafen|treibgut|insel|flut|rauros|trockenbett|salzufer|himling|staudamm/;

const size = (d) => (d.scale ?? 1) * Math.max(2 * (d.half ?? 4), 1.5 * ((d.up ?? 6) + (d.down ?? 0)));

/** Im Auenland stehen Höhlen und Höfe aus Körpern, kaum einen Daten-Pixel breit: Gezeichnete Häuser, Bäume und Karren müssen dort kleiner sein. */
const SHIRE = { at: [2985, 1050], r: [170, 115] }, HOMELY = { from: 4.5, rest: 0.25 };
const inShire = (d) => d.x !== undefined && Math.hypot((d.x - SHIRE.at[0]) / SHIRE.r[0], (d.y - SHIRE.at[1]) / SHIRE.r[1]) < 1;
/** Einzelne, die neben ihrem Körper noch zu groß wären. */
const SMALLER = { "eriador-trollhoehle": 0.5 };

/** Derselbe Eintrag im Maß der Karte, Fuß und Mitte bleiben am Ort. */
export function fitted(d, strewn = false) {
  if (BOUND.test(d.id)) return d;
  const { from, rest } = strewn && !d.flat ? STREWN : d.flat || NATURE.test(d.id) ? FREE : inShire(d) ? HOMELY : MADE, now = size(d), less = SMALLER[d.id] ?? 1;
  return now <= from && less === 1 ? d : { ...d, scale: ((d.scale ?? 1) * less * (now <= from ? now : from + (now - from) * rest)) / now };
}
