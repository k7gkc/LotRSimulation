/**
 * Wer zusammen reist, steht in einem Kreis. Die Zeichen liegen in Bildschirm-Abständen um den echten
 * Standort (icon-offset, wächst mit dem Zeichen), nicht in Karteneinheiten: So passt die Runde in jeder
 * Zoomstufe. Fremde Gruppen, die sich am Bildschirm überdecken würden, rücken nur so weit wie nötig ab.
 */

import { raised } from "./army_ground.js";
import { PHONE } from "./device.js";
import { cssPxPerDataUnit } from "./proj.js";
import { COMPANY_ZOOM, placeCompanies } from "./company_layer.js";
import { TOKEN_HALF } from "./map_tokens.js";

/** Größe eines Zeichens je Zoomstufe: [Zoom, Faktor]. */
export const TOKEN_SIZE = [[3.5, 0.46], [5.2, 0.54], [6.5, 0.64], [8.3, 0.78]].map(([z, s]) => [z, s * (PHONE ? 0.6 : 1)]);
/** Auf dem Handy sind die Zeichen klein. Die Gruppe, der die Kamera folgt, bleibt so groß, dass man sie findet. */
const LEAD = PHONE ? 1.5 : 1;
export const IN_GROUP = 0.76;   // in der Runde etwas kleiner
const TOGETHER = 7.5;           // so nah (Karteneinheiten) gilt als gemeinsam unterwegs
const GAP = 28;                 // Abstand zweier Nachbarn in der Runde, vor der Skalierung
const ENEMIES = new Set(["black_riders", "witch_king", "morgul_host", "uruk_hai"]);
/** Unfreiwillige oder zwielichtige Begleiter. */
const ODD_PAIRS = new Set(["Frodo & Sam|gollum", "Pippin|uruk_hai"]);

function travelTogether(a, b) {
  if (!a.active || !b.active || Math.hypot(a.x - b.x, a.y - b.y) > TOGETHER) return false;
  if (ODD_PAIRS.has(`${a.id}|${b.id}`) || ODD_PAIRS.has(`${b.id}|${a.id}`)) return true;
  if (a.id === "gollum" || b.id === "gollum") return false;
  const foe = (m) => ENEMIES.has(m.id) || (m.id === "corsair_fleet" && !m.allied);
  return foe(a) === foe(b);
}

export function sizeAt(zoom) {
  const s = TOKEN_SIZE;
  if (zoom <= s[0][0]) return s[0][1];
  for (let i = 1; i < s.length; i++) {
    if (zoom <= s[i][0]) return s[i - 1][1] + ((s[i][1] - s[i - 1][1]) * (zoom - s[i - 1][0])) / (s[i][0] - s[i - 1][0]);
  }
  return s[s.length - 1][1];
}

/** Plätze in der Runde: bis vier im Kreis, ab fünf einer in der Mitte. */
function seats(n) {
  if (n === 1) return { at: [[0, 0]], ring: 0 };
  const mid = n >= 5 ? 1 : 0, k = n - mid;
  const r = Math.max(mid ? GAP : 0, GAP / (2 * Math.sin(Math.PI / k)));
  const start = k === 2 ? Math.PI : k === 4 ? -Math.PI * 0.75 : -Math.PI / 2;
  const at = Array.from({ length: k }, (_, i) => [Math.cos(start + (2 * Math.PI * i) / k) * r, Math.sin(start + (2 * Math.PI * i) / k) * r]);
  if (mid) at.unshift([0, 0]);
  return { at, ring: r + TOKEN_HALF + 2 };
}

/** Halbmesser der Runde von n Reisenden in Bildpunkten bei Größe 1. */
export const ringRadius = (n) => (n > 1 ? seats(n).ring * IN_GROUP : TOKEN_HALF * 0.85);

/**
 * members: { id, x, y, active, allied, props }. Rückgabe: { marks, rings, spots, hits } mit GeoJSON-Punkten,
 * marks in der Reihenfolge der members, spots = belegte Kreise, hits = einzelne Zeichen in Bildschirmpunkten.
 */
export function arrange(members, zoom, dir = [1, 0], day = 0) {
  const groups = [];
  const seen = new Set();
  for (const m of members) {
    if (seen.has(m)) continue;
    const group = [m];
    seen.add(m);
    for (let i = 0; i < group.length; i++) {
      for (const o of members) if (!seen.has(o) && travelTogether(group[i], o)) { seen.add(o); group.push(o); }
    }
    const lead = group.find((g) => g.props.isFollow) || group[0];
    groups.push({ list: group, big: lead.props.isFollow ? LEAD : 1, x: lead.x, y: lead.y, ...seats(group.length) });
  }
  // Überdeckungen auflösen: die kleinere Gruppe weicht aus
  const px = cssPxPerDataUnit(zoom), size = sizeAt(zoom);
  const radius = (g) => (g.ring ? g.ring * IN_GROUP : TOKEN_HALF * 0.85) * size * g.big;
  groups.sort((a, b) => b.list.length - a.list.length);
  groups.forEach((g, i) => {
    g.sx = g.x * px;
    g.sy = g.y * px;
    for (let round = 0; round < 3; round++) {
      for (const o of groups.slice(0, i)) {
        const need = radius(g) + radius(o), d = Math.hypot(g.sx - o.sx, g.sy - o.sy);
        if (d >= need) continue;
        const [ux, uy] = d > 0.5 ? [(g.sx - o.sx) / d, (g.sy - o.sy) / d] : [0.8, 0.6];
        g.sx = o.sx + ux * need;
        g.sy = o.sy + uy * need;
      }
    }
  });
  const marks = new Map(), rings = [], spots = [], hits = [], bodies = placeCompanies(groups, day, dir);
  const fade = Math.max(0, Math.min(1, (COMPANY_ZOOM[1] - zoom) / (COMPANY_ZOOM[1] - COMPANY_ZOOM[0]))); // aus der Nähe weicht das Zeichen der Schar
  for (const g of groups) {
    const coordinates = raised(g.sx / px, g.sy / px, dir, [g.x, g.y]);
    const scale = size * g.big * (g.ring ? IN_GROUP : 1);
    g.list.forEach((m, i) => {
      const target = m.props.trackName || `other:${m.id}`;
      hits.push({ target, lngLat: coordinates, dx: g.at[i][0] * scale, dy: g.at[i][1] * scale, r: TOKEN_HALF * 0.9 * scale });
    });
    g.list.forEach((m, i) => marks.set(m, {
      type: "Feature",
      properties: { ...m.props, grouped: g.list.length > 1, big: g.big, offset: g.at[i], fade: bodies.has(m.id) ? fade : 1 },
      geometry: { type: "Point", coordinates },
    }));
    spots.push({ lngLat: coordinates, r: radius(g) * (zoom > COMPANY_ZOOM[1] && g.list.every((m) => bodies.has(m.id)) ? 0.6 : 1) }); // eine Schar braucht weniger Platz als ihr Zeichen
    if (g.ring) rings.push({ type: "Feature", properties: { big: g.big, ring: g.ring * IN_GROUP, isFollow: g.list.some((m) => m.props.isFollow), fade: g.list.every((m) => bodies.has(m.id)) ? fade : 1 }, geometry: { type: "Point", coordinates } });
  }
  return { marks: members.map((m) => marks.get(m)), rings, spots, hits };
}
