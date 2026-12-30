/**
 * Der Schicksalsberg (hires_doom.js): ein Aschekegel mit zerbrochenem Kraterrand und tiefen Rinnen. Seine Gestalt steht im
 * Höhenmodell wie jedes Gebirge, dieselbe Formel rechnet `vulkan` in tools/web_export/export_gebirge.py. Hier steht, was auf
 * seinen Hängen liegt: Lava, Saurons Straße und die Tür zu den Kammern des Feuers. relief_layer.js malt es auf das Gelände
 * (doomPaint), overlay_fx.js lässt darin die Glut wandern. Fehlt das Gelände, zeichnet hires_heroes.js ihn als Körper.
 *
 * Eine Stelle am Hang ist [a, t]: Winkel (0 Osten, ein Viertel Süden) und Weg vom Rand (0) zum Fuß (1).
 */

import { chaikin, lerp, mulberry32 } from "./hires_art.js";

export const DOOM_AXIS = Object.freeze([4309, 1809]); // Mitte des Fußes in Daten-Pixeln
export const DOOM_HIGH = 30;                          // Rand des Kraters über der Ebene
export const DOOM_POOL = 27;                          // Glut im Krater
const RIM = 4.6;
/** Halbmesser des Fußes. Im Süden knapper, dort läuft die Straße vorbei. */
const reach = (a) => { const s = Math.sin(a); return 28 - (s > 0 ? 13 : 4) * s * s; };
/** Neun Rücken und neun Rinnen laufen leicht gedreht hinab. Bei einem ungeraden Vielfachen von Pi liegt die Sohle einer Rinne. */
const gorge = (a, t) => 9 * a + 1.4 * Math.sin(2 * a + 0.6) + 2.2 * t;
/** Winkel der Rinne k (0 bis 8) auf dem Weg nach unten. */
const gorgeAt = (k, t) => { let a = ((2 * k + 1) * Math.PI) / 9; for (let i = 0; i < 12; i++) a -= (gorge(a, t) - (2 * k + 1) * Math.PI) / (9 + 2.8 * Math.cos(2 * a + 0.6)); return a; };
/** Höhe über der Ebene, x nach Osten und y nach Süden von der Achse aus. */
export function doomHeight(x, y) {
  const a = Math.atan2(y, x), r = Math.hypot(x, y), t = Math.max(0, Math.min(1, (r - RIM) / (reach(a) - RIM)));
  const rim = (0.9 * Math.sin(3 * a + 0.5) + 0.6 * Math.sin(7 * a + 2)) * (1 - t) ** 8;
  const rib = Math.cos(gorge(a, t)) * 1.5 * Math.sin(Math.PI * t ** 0.7);
  const h = DOOM_HIGH * (1 - t) ** 2 + rim + rib * (1 - 0.4 * t);
  return r < RIM ? lerp(DOOM_POOL, h, Math.min(1, r / RIM) ** 3) : Math.max(0, h);
}
/** Dieselbe Gestalt für den Shader des Geländes. In der Ferne steht der Berg größer da (far_marks.js), u_doom: Achse, Vergrößerung. */
export const DOOM_GLSL = `
uniform vec3 u_doom;
float doomAt(vec2 at) {
  vec2 p = (at - u_doom.xy) / u_doom.z;
  float r = length(p);
  if (r > 28.0) return 0.0;
  float a = atan(p.y, p.x), s = p.y / max(r, 1e-4), reach = 28.0 - (s > 0.0 ? 13.0 : 4.0) * s * s, t = clamp((r - ${RIM}) / (reach - ${RIM}), 0.0, 1.0);
  float rim = (0.9 * sin(3.0 * a + 0.5) + 0.6 * sin(7.0 * a + 2.0)) * pow(1.0 - t, 8.0);
  float rib = cos(9.0 * a + 1.4 * sin(2.0 * a + 0.6) + 2.2 * t) * 1.5 * sin(3.14159 * pow(t, 0.7));
  float h = ${DOOM_HIGH}.0 * (1.0 - t) * (1.0 - t) + rim + rib * (1.0 - 0.4 * t);
  return u_doom.z * (r < ${RIM} ? mix(${DOOM_POOL}.0, h, pow(r / ${RIM}, 3.0)) : max(0.0, h));
}`;
/** Stelle am Hang -> [nach Osten, nach Süden, Höhe]. */
export const doomAt = (a, t) => { const r = lerp(RIM, reach(a), t), x = Math.cos(a) * r, y = Math.sin(a) * r; return [x, y, doomHeight(x, y)]; };
/** Liegt die Stelle auf unserer Seite? Am steilen Rand verdeckt der Berg die Rückseite, am flachen Fuß sieht man rundum. */
export const doomSees = ([c, s], a, t = 0.4) => Math.sin(a) * c - Math.cos(a) * s > -1 / (0.6 + 2.2 * (1 - t));

let marks = null;
/** Was auf dem Hang liegt: Grate für den Körper, Läufe der Lava [Stellen, Breite], Straße, Tür. */
export function doomMarks() {
  if (marks) return marks;
  const rng = mulberry32(911), any = (a, b) => a + rng() * (b - a);
  const down = (a, t0, t1, wander) => Array.from({ length: 9 }, (_, i) => [a + any(-wander, wander), lerp(t0, t1, i / 8)]);
  const ridges = [];
  for (let i = 0; i < 44; i++) { // breite Aschegrate, dazwischen Rinnen, jede anders lang
    const a = ((i + any(0, 1)) / 44) * Math.PI * 2, bright = rng() < 0.38, t0 = any(0.03, 0.5);
    ridges.push({ bright, w: bright ? any(0.8, 2) : any(0.5, 1.3), pts: down(a, t0, Math.min(0.98, t0 + any(0.25, 0.6)), 0.03) });
  }
  // Ströme in den Rinnen [Rinne, von, bis, Breite], manche brechen erst aus der Flanke
  const lava = [[0, 0.3, 0.62, 0.8], [1, 0, 0.44, 1], [2, 0, 0.74, 1.3], [3, 0.34, 0.6, 0.8], [4, 0, 0.36, 0.9], [6, 0, 0.66, 1.2], [8, 0.02, 0.4, 0.9]]
    .map(([k, t0, t1, w]) => ({ w, pts: Array.from({ length: 13 }, (_, i) => { const t = lerp(t0, t1, i / 12); return [gorgeAt(k, t) + any(-0.035, 0.035), t]; }) }));
  // Von Westen um den Südhang herauf zur Tür im Osten
  const road = chaikin([[3.05, 1], [2.75, 0.86], [2.3, 0.8], [1.75, 0.82], [1.2, 0.72], [0.8, 0.62], [0.55, 0.52], [0.9, 0.46], [1.5, 0.45], [2.0, 0.4], [1.6, 0.33], [0.9, 0.3], [0.35, 0.27]], 2, false);
  return (marks = { ridges, lava, road, door: [0.3, 0.24] });
}

/** Blatt, das auf dem Berg liegt: Kasten [x, y, Seite] in Daten-Pixeln. Rot ist Glut, Grün die Straße, Blau Ruß. */
export const DOOM_SHEET = Object.freeze([DOOM_AXIS[0] - 32, DOOM_AXIS[1] - 32, 64]);
export function doomPaint(side = 1024) {
  const c = new OffscreenCanvas(side, side), g = c.getContext("2d"), k = side / DOOM_SHEET[2], { lava, road, door } = doomMarks();
  const on = ([a, t]) => { const [x, y] = doomAt(a, t); return [x + 32, y + 32]; };
  g.fillStyle = "#000"; g.fillRect(0, 0, side, side);
  g.scale(k, k);
  g.globalCompositeOperation = "lighter"; g.lineCap = g.lineJoin = "round";
  const trace = (pts, color, w0, w1 = w0) => pts.slice(1).forEach((p, i) => { g.strokeStyle = color; g.lineWidth = lerp(w0, w1, i / (pts.length - 1)); g.beginPath(); g.moveTo(...on(pts[i])); g.lineTo(...on(p)); g.stroke(); });
  const glow = (x, y, r, color) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, color); f.addColorStop(1, "#000"); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  // Ruß färbt den Gipfel und die Betten der Lava dunkel
  glow(32, 32, 13, "#0000c0");
  for (const { pts, w } of lava) trace(pts, "#000050", w * 2.8, w * 1.8);
  g.globalCompositeOperation = "lighten";
  trace(road, "#00ff00", 0.95, 0.6);
  glow(32, 32, 7.5, "#700000");
  for (const { pts, w } of lava) { g.filter = `blur(${0.5 * k}px)`; trace(pts, "#6a0000", w * 1.5, w * 0.8); g.filter = "none"; trace(pts, "#c80000", w * 0.72, w * 0.3); trace(pts.slice(0, 5), "#ff0000", w * 0.34, w * 0.1); }
  const pool = (r, color) => { g.fillStyle = color; g.beginPath(); for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, q = r * (1 + 0.1 * Math.sin(i * 2.3) + 0.06 * Math.sin(i * 5.1)); g.lineTo(32 + Math.cos(a) * q, 32 + Math.sin(a) * q); } g.fill(); };
  pool(3.1, "#c80000"); pool(1.9, "#ff0000");
  const [dx, dy] = on(door);
  glow(dx, dy, 2, "#800000");
  g.fillStyle = "#0000ff"; g.beginPath(); g.ellipse(dx, dy, 0.7, 0.95, 0.3, 0, 7); g.fill();
  g.fillStyle = "#e00000"; g.beginPath(); g.ellipse(dx + 0.1, dy, 0.3, 0.5, 0.3, 0, 7); g.fill();
  return c;
}
