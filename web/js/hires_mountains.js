/**
 * Berge nach Gebirge (hires_mountains.js): Jede Form hat eigene Kammlinien und eine eigene Zeichnung des
 * Gesteins. Welche Form wo steht, sagt ranges.js, die Farben kommen aus regions.json.
 *
 * Koordinaten einer Form: u von -1 (linker Fuß) bis 1 (rechter Fuß), h von 0 (Fuß) bis 1 (Gipfel).
 * Im Inneren gilt f, der Anteil der Höhe an dieser Stelle. So bleibt jede Zeichnung im Umriss.
 */

import { TONE, chaikin, footed, fx, grow, lerp, ribbon } from "./hires_art.js"; // Ringbezug: TONE nur in Funktionen benutzen

/**
 * crests: Kammlinien, eine wird gewählt und leicht verändert. smooth: Rundungen, jag: Zacken im Kamm,
 * lean: Neigung der Gipfel, zig: Knicke im Grat, snow: { cap | ledge | couloir }, marks: Zeichnung des Gesteins,
 * meadow: Höhe der Matten, side: Wahrscheinlichkeit für Nebengipfel, hatch: Strichzahl im Schatten
 */
export const FORMS = Object.freeze({
  // Uralt und abgetragen: lange, weiche Rücken mit Rinnen vom Kamm ins Tal
  old: {
    crests: [
      [[-1, 0], [-0.74, 0.3], [-0.46, 0.62], [-0.2, 0.8], [0.02, 0.84], [0.2, 1], [0.38, 0.92], [0.58, 0.6], [0.8, 0.28], [1, 0]],
      [[-1, 0], [-0.8, 0.36], [-0.6, 0.68], [-0.42, 0.78], [-0.1, 0.74], [0.16, 0.94], [0.32, 1], [0.52, 0.78], [0.76, 0.34], [1, 0]],
      [[-1, 0], [-0.7, 0.42], [-0.4, 0.86], [-0.18, 1], [0.08, 0.9], [0.3, 0.68], [0.52, 0.62], [0.78, 0.3], [1, 0]],
    ],
    smooth: 2, zig: 0.02, meadow: 0.42, snow: { couloir: 4 }, marks: ["ribs", "wood"], side: 0.3, hatch: 0,
  },
  // Hohes, kaltes Hochgebirge: hohle Flanken, spitzes Horn, Gletscherzungen
  horn: {
    crests: [
      [[-1, 0], [-0.62, 0.18], [-0.38, 0.4], [-0.17, 0.72], [0, 1], [0.13, 0.74], [0.28, 0.5], [0.42, 0.48], [0.6, 0.2], [1, 0]],
      [[-1, 0], [-0.7, 0.2], [-0.52, 0.46], [-0.4, 0.42], [-0.2, 0.66], [0.04, 1], [0.2, 0.62], [0.42, 0.34], [0.7, 0.14], [1, 0]],
      [[-1, 0], [-0.6, 0.22], [-0.34, 0.56], [-0.2, 0.86], [-0.08, 0.7], [0.1, 1], [0.24, 0.66], [0.46, 0.34], [0.72, 0.16], [1, 0]],
    ],
    jag: 0.035, zig: 0.07, snow: { cap: 0.42, teeth: 0.13 }, marks: ["rockRibs", "glacier"], side: 0.4, hatch: 3,
  },
  // Berge über Moria: gewaltige Pfeiler mit senkrechten Klüften, Schnee nur auf den Absätzen
  tower: {
    crests: [
      [[-1, 0], [-0.8, 0.22], [-0.62, 0.3], [-0.54, 0.62], [-0.32, 0.7], [-0.22, 0.95], [0, 1], [0.15, 0.91], [0.24, 0.62], [0.46, 0.56], [0.56, 0.26], [0.8, 0.18], [1, 0]],
      [[-1, 0], [-0.76, 0.24], [-0.6, 0.52], [-0.4, 0.56], [-0.3, 0.8], [-0.1, 0.83], [-0.02, 1], [0.18, 0.96], [0.3, 0.6], [0.5, 0.34], [0.74, 0.28], [1, 0]],
      [[-1, 0], [-0.7, 0.2], [-0.52, 0.28], [-0.42, 0.74], [-0.24, 0.8], [-0.14, 0.56], [0.02, 0.62], [0.12, 0.98], [0.32, 1], [0.44, 0.5], [0.66, 0.4], [0.8, 0.16], [1, 0]],
    ],
    jag: 0.02, zig: 0.05, snow: { ledge: 0.1 }, marks: ["clefts", "scree"], side: 0.35, hatch: 2,
  },
  // Südliches Nebelgebirge: niedrige, wellige Kämme mit bewaldetem Fuß
  alp: {
    crests: [
      [[-1, 0], [-0.76, 0.4], [-0.56, 0.62], [-0.42, 0.56], [-0.16, 0.9], [0, 1], [0.16, 0.78], [0.36, 0.84], [0.6, 0.46], [0.82, 0.24], [1, 0]],
      [[-1, 0], [-0.78, 0.3], [-0.5, 0.7], [-0.3, 0.82], [-0.14, 0.7], [0.12, 0.96], [0.26, 1], [0.48, 0.66], [0.72, 0.4], [1, 0]],
    ],
    smooth: 1, zig: 0.04, meadow: 0.5, snow: { cap: 0.86, teeth: 0.05 }, marks: ["ribs", "wood", "wood"], side: 0.45, hatch: 1,
  },
  // Angmar: gekrümmte Klauen aus dunklem Fels
  claw: {
    crests: [
      [[-1, 0], [-0.6, 0.2], [-0.42, 0.28], [-0.32, 0.6], [-0.2, 0.34], [-0.06, 0.7], [0.06, 1], [0.16, 0.6], [0.3, 0.34], [0.42, 0.52], [0.52, 0.22], [1, 0]],
      [[-1, 0], [-0.54, 0.2], [-0.3, 0.44], [-0.14, 0.82], [-0.08, 1], [0.04, 0.6], [0.16, 0.42], [0.28, 0.74], [0.38, 0.36], [0.66, 0.16], [1, 0]],
    ],
    jag: 0.02, lean: -0.42, zig: 0.05, snow: { couloir: 3 }, marks: ["clefts"], side: 0.3, hatch: 4,
  },
  // Von Drachen verheert: zerborstener Kamm, Schutthalden, Brandspuren
  shatter: {
    crests: [
      [[-1, 0], [-0.74, 0.36], [-0.64, 0.32], [-0.52, 0.66], [-0.42, 0.48], [-0.28, 0.86], [-0.2, 0.66], [-0.04, 1], [0.03, 0.7], [0.18, 0.8], [0.28, 0.46], [0.44, 0.58], [0.56, 0.26], [1, 0]],
      [[-1, 0], [-0.7, 0.3], [-0.56, 0.58], [-0.48, 0.44], [-0.32, 0.62], [-0.24, 0.5], [-0.02, 0.74], [0.12, 1], [0.18, 0.72], [0.3, 0.88], [0.38, 0.5], [0.6, 0.42], [0.72, 0.2], [1, 0]],
    ],
    jag: 0.05, lean: 0.12, zig: 0.08, snow: { ledge: 0.06 }, marks: ["scree", "scree", "burn", "clefts"], side: 0.3, hatch: 2,
  },
  // Eisenberge: stumpfe, blockige Kuppen mit Rostfahnen
  ore: {
    crests: [
      [[-1, 0], [-0.8, 0.42], [-0.58, 0.7], [-0.32, 0.74], [-0.24, 0.95], [0.12, 1], [0.24, 0.78], [0.5, 0.72], [0.74, 0.38], [1, 0]],
      [[-1, 0], [-0.78, 0.32], [-0.62, 0.6], [-0.42, 0.62], [-0.3, 0.84], [0, 0.88], [0.1, 1], [0.4, 0.96], [0.56, 0.62], [0.8, 0.34], [1, 0]],
    ],
    jag: 0.015, zig: 0.04, marks: ["rust", "scree"], side: 0.5, hatch: 2,
  },
  // Weißes Gebirge: helle Pyramiden, die ein scharfer Grat verbindet, weite Schneefelder
  chalk: {
    crests: [
      [[-1, 0], [-0.64, 0.36], [-0.44, 0.58], [-0.32, 0.5], [0, 1], [0.2, 0.66], [0.34, 0.76], [0.62, 0.34], [1, 0]],
      [[-1, 0], [-0.52, 0.52], [-0.34, 0.78], [-0.2, 0.68], [0.08, 1], [0.38, 0.56], [0.66, 0.3], [1, 0]],
      [[-1, 0], [-0.6, 0.42], [-0.2, 0.9], [-0.1, 1], [0.14, 0.7], [0.36, 0.86], [0.5, 0.62], [0.7, 0.32], [1, 0]],
    ],
    zig: 0.06, meadow: 0.2, snow: { cap: 0.56, teeth: 0.12 }, marks: ["planes"], side: 0.3, hatch: 0,
  },
  // Emyn Muil: gekippte Platten, vorn Abbruch, hinten lange Schräge. Die Schichten laufen mit der Platte
  cuesta: {
    crests: [
      [[-1, 0], [-0.9, 0.42], [-0.8, 0.6], [-0.12, 0.3], [-0.06, 0.78], [0.04, 1], [0.86, 0.3], [1, 0]],
      [[-1, 0], [-0.88, 0.66], [-0.74, 1], [-0.1, 0.56], [0, 0.72], [0.1, 0.8], [0.84, 0.24], [1, 0]],
      [[-1, 0], [-0.9, 0.5], [-0.46, 0.26], [-0.4, 0.74], [-0.28, 0.98], [0.3, 0.56], [0.36, 0.7], [0.88, 0.22], [1, 0]],
    ],
    mirror: false, jag: 0.02, zig: 0.03, marks: ["dip", "clefts"], side: 0.25, hatch: 0,
  },
  // Kuppen zwischen den Klippen der Emyn Muil: rund geschliffener Fels, Gras bis zur halben Höhe
  tor: {
    crests: [
      [[-1, 0], [-0.94, 0.4], [-0.76, 0.74], [-0.42, 0.95], [-0.04, 1], [0.36, 0.95], [0.7, 0.74], [0.92, 0.4], [1, 0]],
      [[-1, 0], [-0.92, 0.46], [-0.66, 0.86], [-0.3, 1], [0.06, 0.92], [0.4, 0.8], [0.72, 0.62], [0.92, 0.32], [1, 0]],
      [[-1, 0], [-0.93, 0.34], [-0.72, 0.62], [-0.44, 0.7], [-0.14, 0.92], [0.2, 1], [0.56, 0.86], [0.86, 0.48], [1, 0]],
    ],
    smooth: 2, zig: 0.02, meadow: 0.5, marks: ["ribs", "scree"], side: 0, hatch: 0,
  },
  // Aschengebirge: breite, ausgebrannte Rücken mit schartigem Grat über Aschehalden
  burnt: {
    crests: [
      [[-1, 0], [-0.86, 0.2], [-0.74, 0.26], [-0.6, 0.52], [-0.52, 0.48], [-0.34, 0.8], [-0.26, 0.68], [-0.06, 1], [0.04, 0.82], [0.14, 0.86], [0.3, 0.56], [0.42, 0.6], [0.56, 0.32], [0.76, 0.22], [1, 0]],
      [[-1, 0], [-0.8, 0.3], [-0.7, 0.28], [-0.52, 0.62], [-0.4, 0.56], [-0.24, 0.74], [-0.12, 0.66], [0.12, 1], [0.2, 0.88], [0.32, 0.84], [0.42, 0.58], [0.56, 0.5], [0.66, 0.3], [0.84, 0.18], [1, 0]],
      [[-1, 0], [-0.82, 0.16], [-0.66, 0.44], [-0.54, 0.4], [-0.38, 0.92], [-0.3, 0.8], [-0.2, 0.84], [-0.06, 0.6], [0.1, 0.66], [0.26, 1], [0.36, 0.76], [0.52, 0.54], [0.66, 0.5], [0.8, 0.22], [1, 0]],
      [[-1, 0], [-0.76, 0.34], [-0.62, 0.38], [-0.44, 0.58], [-0.3, 0.5], [-0.08, 0.86], [0.02, 1], [0.12, 0.72], [0.28, 0.7], [0.44, 0.42], [0.6, 0.46], [0.74, 0.24], [1, 0]],
    ],
    jag: 0.035, zig: 0.08, marks: ["ash", "scree", "burn", "clefts"], side: 0.4, hatch: 5,
  },
  // Schattengebirge: eine Wand aus schwarzen Klingen, selten ein Riss mit Glut
  blade: {
    crests: [
      [[-1, 0], [-0.78, 0.5], [-0.7, 0.42], [-0.46, 0.82], [-0.38, 0.62], [-0.08, 1], [0.02, 0.68], [0.22, 0.88], [0.32, 0.5], [0.58, 0.62], [0.68, 0.3], [1, 0]],
      [[-1, 0], [-0.7, 0.36], [-0.58, 0.72], [-0.48, 0.52], [-0.24, 0.8], [-0.16, 0.66], [0.1, 1], [0.18, 0.6], [0.44, 0.74], [0.54, 0.36], [0.76, 0.28], [1, 0]],
    ],
    jag: 0.03, lean: 0.08, zig: 0.06, marks: ["clefts", "clefts", "ember"], side: 0.35, hatch: 3,
  },
  // Orocarni und die Berge des Südens: breite rote Wände mit schrägem Haupt und senkrechten Rippen
  wall: {
    crests: [
      [[-1, 0], [-0.8, 0.2], [-0.62, 0.36], [-0.54, 0.66], [-0.34, 0.76], [-0.24, 0.72], [-0.08, 1], [0.12, 0.88], [0.24, 0.6], [0.44, 0.66], [0.6, 0.34], [0.8, 0.18], [1, 0]],
      [[-1, 0], [-0.76, 0.24], [-0.58, 0.5], [-0.44, 0.56], [-0.3, 0.92], [-0.12, 1], [0.1, 0.8], [0.3, 0.74], [0.42, 0.42], [0.66, 0.3], [1, 0]],
      [[-1, 0], [-0.74, 0.18], [-0.52, 0.58], [-0.36, 0.7], [-0.22, 0.46], [-0.06, 0.56], [0.08, 0.92], [0.22, 1], [0.44, 0.56], [0.7, 0.26], [1, 0]],
    ],
    jag: 0.03, zig: 0.05, snow: { ledge: 0.05 }, marks: ["flutes", "scree"], side: 0.25, hatch: 0,
  },
  // Berge des Düsterwalds: dunkle Buckel, bis fast oben bewaldet
  wooded: {
    crests: [
      [[-1, 0], [-0.74, 0.42], [-0.44, 0.78], [-0.14, 1], [0.1, 0.92], [0.34, 0.7], [0.62, 0.52], [0.84, 0.24], [1, 0]],
      [[-1, 0], [-0.8, 0.3], [-0.52, 0.64], [-0.3, 0.66], [0, 0.92], [0.2, 1], [0.5, 0.72], [0.8, 0.32], [1, 0]],
    ],
    smooth: 2, zig: 0.03, meadow: 0.62, marks: ["ribs", "wood", "wood", "wood"], woodTo: 0.74, side: 0.4, hatch: 1,
  },
  // Der Einsame Berg: ein ebenmäßiger Gipfel mit weiten Flanken
  lone: {
    crests: [[[-1, 0], [-0.68, 0.2], [-0.44, 0.46], [-0.21, 0.8], [0, 1], [0.17, 0.83], [0.42, 0.47], [0.66, 0.22], [1, 0]]],
    mirror: false, jag: 0.02, zig: 0.05, snow: { cap: 0.66, teeth: 0.1 }, marks: ["rockRibs", "ribs"], side: 0, hatch: 3,
  },
  // Vorberge am Fuß des Erebor
  spur: {
    crests: [[[-1, 0], [-0.6, 0.4], [-0.3, 0.7], [0, 1], [0.24, 0.72], [0.5, 0.5], [0.76, 0.2], [1, 0]]],
    jag: 0.03, zig: 0.05, marks: ["ribs"], side: 0, hatch: 1,
  },
  // Leuchtfeuer von Gondor: Vorberge des Weißen Gebirges, eine Flanke steil, eine mit Schultern, oben frei für das Feuer
  beacon: {
    crests: [
      [[-1, 0], [-0.78, 0.16], [-0.58, 0.42], [-0.45, 0.4], [-0.26, 0.74], [-0.05, 1], [0.06, 0.98], [0.2, 0.7], [0.33, 0.6], [0.55, 0.2], [1, 0]],
      [[-1, 0], [-0.62, 0.26], [-0.38, 0.62], [-0.27, 0.6], [-0.05, 0.99], [0.06, 1], [0.24, 0.64], [0.4, 0.46], [0.52, 0.5], [0.74, 0.17], [1, 0]],
      [[-1, 0], [-0.7, 0.34], [-0.56, 0.36], [-0.34, 0.55], [-0.18, 0.84], [-0.04, 1], [0.06, 0.97], [0.3, 0.56], [0.62, 0.3], [1, 0]],
    ],
    jag: 0.03, zig: 0.07, meadow: 0.34, marks: ["planes", "ribs", "wood"], side: 0, hatch: 0,
  },
  // Rücken, mit denen ein Leuchtfeuer-Berg ins Gebirge ausläuft
  shoulder: {
    crests: [
      [[-1, 0], [-0.6, 0.44], [-0.36, 0.7], [-0.2, 0.66], [0.04, 1], [0.3, 0.62], [0.6, 0.36], [1, 0]],
      [[-1, 0], [-0.66, 0.3], [-0.3, 0.86], [-0.12, 1], [0.16, 0.74], [0.34, 0.78], [0.66, 0.3], [1, 0]],
    ],
    jag: 0.03, zig: 0.06, meadow: 0.4, marks: ["ribs"], side: 0, hatch: 0,
  },
  // Caradhras: ein einzelnes, grausames Horn, rot unter dem Schnee
  redhorn: {
    crests: [[[-1, 0], [-0.7, 0.24], [-0.5, 0.36], [-0.4, 0.58], [-0.2, 0.7], [-0.05, 0.96], [0.03, 1], [0.12, 0.78], [0.22, 0.52], [0.4, 0.44], [0.52, 0.22], [1, 0]]],
    mirror: false, jag: 0.025, lean: 0.12, zig: 0.06, snow: { cap: 0.62, teeth: 0.16 }, marks: ["clefts", "clefts", "rockRibs", "scree"], side: 0, hatch: 3,
  },
  // Gundabad: drei Zinken wie eine zerbrochene Krone
  crown: {
    crests: [[[-1, 0], [-0.72, 0.3], [-0.54, 0.44], [-0.44, 0.84], [-0.3, 0.5], [-0.14, 0.62], [0, 1], [0.14, 0.6], [0.3, 0.48], [0.46, 0.78], [0.56, 0.36], [0.76, 0.24], [1, 0]]],
    mirror: false, jag: 0.03, zig: 0.05, snow: { couloir: 5 }, marks: ["clefts", "clefts", "scree"], side: 0, hatch: 4,
  },
  // Dwimorberg: ein schwarzer Klotz mit einem Spalt
  haunted: {
    crests: [[[-1, 0], [-0.8, 0.36], [-0.62, 0.7], [-0.4, 0.8], [-0.24, 1], [-0.06, 0.94], [0.02, 0.66], [0.1, 0.9], [0.34, 0.86], [0.56, 0.56], [0.78, 0.3], [1, 0]]],
    mirror: false, jag: 0.03, zig: 0.04, marks: ["clefts", "clefts", "wood"], side: 0, hatch: 4,
  },
});

const TONES = { // [Licht, Schatten, hellste Fläche]
  rock: ["ROCK_M", "ROCK_D", "ROCK_L"], grim: ["ROCK_D", "MORD_M", "ROCK_M"], mordor: ["MORD_M", "MORD_D", "ASH"], ash: ["ASH", "MORD_M", "STONE"],
};
const softs = {}; // einmal angelegt, sonst zerfallen gleiche Flächen in viele Gruppen
const soft = (a) => (softs[a] ??= fx({ a }));

/** Zwischenwert einer nach u sortierten Linie [[u, h], ...]. */
function along(line, u) {
  for (let i = 1; i < line.length; i++) if (u <= line[i][0]) { const [a, b] = [line[i - 1], line[i]]; return lerp(a[1], b[1], b[0] - a[0] < 1e-9 ? 1 : (u - a[0]) / (b[0] - a[0])); }
  return line[line.length - 1][1];
}

function crestLine(form, rng, rough) {
  let pts = form.crests[Math.floor(rng() * form.crests.length)];
  const flip = form.mirror !== false && rng() < 0.5;
  if (flip) pts = pts.map(([u, h]) => [-u, h]).reverse();
  const last = pts.length - 1;
  pts = pts.map(([u, h], i) => (i === 0 || i === last ? [u, 0] : [u + (rng() - 0.5) * 0.4 * Math.min(u - pts[i - 1][0], pts[i + 1][0] - u), h * (1 + (rng() - 0.5) * 0.14)]));
  if (form.smooth) pts = chaikin(pts, form.smooth, false);
  else if (form.jag) { // lange Abschnitte brechen in kleine Zacken
    pts = pts.flatMap((q, i) => {
      const n = pts[i + 1];
      if (!n || Math.hypot(n[0] - q[0], n[1] - q[1]) < 0.16) return [q];
      const t = 0.35 + rng() * 0.3;
      return [q, [lerp(q[0], n[0], t), lerp(q[1], n[1], t) + (rng() - 0.35) * form.jag * 2 * rough]];
    });
  }
  const top = Math.max(...pts.map((q) => q[1]));
  return { pts: pts.map(([u, h]) => [u, Math.max(0, h / top)]), flip };
}

/** Gipfel mit etwas Schartenhöhe und die Scharten dazwischen. */
function summitsOf(pts) {
  const tops = [];
  let low = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    if (pts[i][1] < pts[low][1]) low = i;
    if (pts[i][1] < pts[i - 1][1] || pts[i][1] <= pts[i + 1][1]) continue;
    const prev = tops[tops.length - 1];
    if (!prev || (pts[i][1] - pts[low][1] > 0.07 && prev.h - pts[low][1] > 0.07)) tops.push({ i, u: pts[i][0], h: pts[i][1], from: prev ? low : 0 });
    else if (pts[i][1] > prev.h) Object.assign(prev, { i, u: pts[i][0], h: pts[i][1] });
    low = i;
  }
  tops.forEach((s, k) => { s.to = tops[k + 1]?.from ?? pts.length - 1; });
  return tops;
}

/** Zeichnet einen Berg. style: { form, tones, slim, tall, bare (ohne Schnee und Wald) }, o: { px, baseY, hw, H, rough } */
export function buildMassif(sink, sub, style, o, rng) {
  const form = FORMS[style.form], { px, baseY } = o, hw = o.hw * (style.slim ?? 1), H = o.H * (style.tall ?? 1);
  const acc = footed(sink, baseY + hw * 0.16, hw * 0.16 + H * 0.2);
  const [light, dark, bright] = TONES[style.tones ?? "rock"].map((n) => TONE[n]);
  const { pts, flip } = crestLine(form, rng, o.rough ?? 1), lean = (form.lean ?? 0) * (flip ? -1 : 1);
  const top = (u) => along(pts, u);
  const at = (u, h) => [px + hw * (u + lean * h * h), baseY - H * h];
  const M = (u, f) => at(u, top(u) * f);
  const any = (a, b) => a + rng() * (b - a);

  // Fuß: Rippen laufen verschieden weit ins Tal aus
  const nRib = 3 + Math.floor(rng() * 3), foot = [];
  for (let i = 1; i < nRib * 2; i++) foot.push([-1 + (2 * (i + (rng() - 0.5) * 0.6)) / (nRib * 2), i % 2 ? any(0.1, 0.23) : any(-0.05, 0.02)]);
  const ground = (u) => [px + hw * u, baseY + hw * along([[-1, 0], ...foot, [1, 0]], u)];
  const crest = pts.map(([u, h]) => at(u, h)), bottom = foot.map(([u]) => ground(u)).reverse(), ring = crest.concat(bottom);

  // Kontur nur am Kamm, zum Fuß hin auslaufend
  const n = crest.length - 1, edge = grow(ring, Math.max(0.28, hw * 0.042)).slice(0, n + 1).map((q, i) => {
    const k = Math.min(1, Math.min(i, n - i) / Math.max(1, n * 0.18));
    return [lerp(crest[i][0], q[0], k), lerp(crest[i][1], q[1], k)];
  });
  acc.add(sub, TONE.INK, edge.concat(bottom));
  acc.add(sub + 1, light, ring);

  // Je Gipfel: Grat, helle Fläche links, Schatten rechts bis zur nächsten Scharte
  const tops = summitsOf(pts);
  for (const s of tops) {
    const drift = any(-0.16, 0.06), steps = 4 + Math.floor(rng() * 3);
    s.spine = Array.from({ length: steps + 1 }, (_, j) => { const t = j / steps; return [s.u + drift * t + (j && j < steps ? (j % 2 ? 1 : -1) * form.zig * any(0.6, 1.3) : 0), s.h * (1 - t)]; });
    const spine = s.spine.slice(0, -1).map(([u, h]) => at(u, Math.min(h, top(u)))), end = s.u + drift;
    const uTo = pts[s.to][0], out = s.to === pts.length - 1 ? 1 : Math.max(end + 0.06, uTo + any(-0.06, 0.08));
    const under = foot.map((q) => q[0]).filter((u) => u > end && u < out).reverse().map(ground);
    acc.add(sub + 3, dark, [...crest.slice(s.i, s.to + 1), ...(out < 1 ? [at(lerp(uTo, out, 0.5), top(uTo) * 0.5)] : []), ground(out), ...under, ground(end), ...spine.slice(1).reverse()]);
    const uFrom = lerp(pts[s.from][0], s.u, 0.35), left = pts.slice(s.from, s.i).filter((q) => q[0] > uFrom).map(([u, h]) => at(u, h));
    acc.add(sub + 2, bright, [crest[s.i], ...left.reverse(), M(uFrom, 0.72), M(lerp(uFrom, s.u, 0.4), any(0.3, 0.45)), M(lerp(uFrom, s.u, 0.75), any(0.5, 0.62))]);
  }
  const main = tops.reduce((a, b) => (b.h > a.h ? b : a), tops[0]);
  const shaded = (u) => { const s = tops.find((q) => u <= pts[q.to][0]) ?? main; return u > s.u; };
  const spineU = (s, h) => along([...s.spine].map(([u, v]) => [v, u]).reverse(), h);

  // Matten am Fuß, mit unruhigem Rand, im Schatten dunkler
  if (form.meadow) {
    const line = Array.from({ length: 21 }, (_, i) => { const u = -0.97 + (1.94 * i) / 20; return [u, Math.min(top(u), form.meadow * (0.5 + rng() * 0.45) * (i % 2 ? 0.8 : 1.1))]; });
    acc.add(sub + 3, TONE.HILL_M, [crest[0], ...line.map((q) => at(...q)), crest[n], ...bottom]);
    for (const s of tops) {
      const a = spineU(s, 0.12), b = s.to === pts.length - 1 ? 0.97 : pts[s.to][0], part = line.filter(([u]) => u > a && u < b);
      if (part.length < 2) continue;
      const under = foot.map((q) => q[0]).filter((u) => u > a && u < b).reverse().map(ground);
      acc.add(sub + 3, TONE.HILL_D, [ground(a), ...part.map((q) => at(...q)), ground(b), ...under]);
    }
  }

  // Schnee
  const snow = style.bare ? {} : form.snow ?? {};
  if (snow.cap) {
    const line = snow.cap + any(-0.05, 0.05), N = 26, us = Array.from({ length: N + 1 }, (_, i) => -1 + (2 * i) / N);
    let tooth = 1;
    const low = us.map((u) => { tooth = rng() < 0.62 ? -tooth : tooth; return Math.max(0.05, line + tooth * snow.teeth * any(0.25, 1)); });
    for (const s of tops) {
      const a = pts[s.from][0], b = pts[s.to][0], inner = us.map((u, i) => [u, low[i]]).filter(([u, h]) => u > a && u < b && top(u) > h + 0.02);
      if (!inner.length) continue;
      const u0 = inner[0][0], u1 = inner[inner.length - 1][0], rim = pts.filter(([u]) => u > u0 && u < u1);
      if (!rim.length) continue;
      const cap = [M(u0, 1), ...rim.map(([u, h]) => at(u, h)), M(u1, 1)];
      acc.add(sub + 4, TONE.SNOW, [...cap, ...inner.slice().reverse().map(([u, h]) => at(u, h))]);
      if (u1 <= s.u) continue;
      const ends = inner.filter(([u, h]) => u > spineU(s, h)), ridge = s.spine.slice(1).filter(([u, h]) => h > line && h < top(u));
      acc.add(sub + 5, TONE.SNOW_S, [crest[s.i], ...rim.filter(([u]) => u > s.u).map(([u, h]) => at(u, h)), M(u1, 1), ...ends.reverse().map(([u, h]) => at(u, h)), ...ridge.reverse().map(([u, h]) => at(u, h))]);
    }
  }
  if (snow.ledge) for (let i = 1; i < pts.length; i++) { // Schnee bleibt nur auf flachen Absätzen liegen
    const [a, b] = [pts[i - 1], pts[i]], du = b[0] - a[0];
    if (Math.min(a[1], b[1]) < 0.42 || Math.abs(b[1] - a[1]) > du * 1.7) continue;
    const d = snow.ledge, mid = (a[0] + b[0]) / 2;
    acc.add(sub + 4, shaded(mid) ? TONE.SNOW_S : TONE.SNOW, [at(...a), at(...b), at(b[0], b[1] - d * any(0.3, 0.9)), at(lerp(a[0], b[0], 0.6), (a[1] + b[1]) / 2 - d * any(1, 1.8)), at(lerp(a[0], b[0], 0.3), (a[1] + b[1]) / 2 - d * 0.5), at(a[0], a[1] - d * any(0.4, 1))]);
  }
  for (let i = 0; i < (snow.couloir ?? 0); i++) { // Schneerinnen unter dem Kamm
    const u = main.u + (i - (snow.couloir - 1) / 2) * any(0.1, 0.17), len = any(0.14, 0.34);
    if (top(u) < 0.5) continue;
    acc.add(sub + 4, shaded(u) ? TONE.SNOW_S : TONE.SNOW, [M(u - 0.05, 0.99), M(u + 0.05, 0.99), M(u + 0.035, 1 - len * 0.5), M(u + (u - main.u) * 0.2, 1 - len), M(u - 0.03, 1 - len * 0.55)]);
  }

  // Zeichnung des Gesteins
  const pen = Math.max(0.2, hw * 0.024);
  const draw = {
    ribs() { // Rinnen fließen vom Kamm auseinander ins Tal
      for (let i = 0; i < 7; i++) {
        const u0 = -0.62 + i * 0.2 + any(-0.05, 0.05), f0 = any(0.74, 0.92), f1 = any(0.18, 0.4);
        const path = [0, 0.33, 0.66, 1].map((t) => M(Math.max(-0.95, Math.min(0.95, main.u + (u0 - main.u) * (1 + 0.38 * t * t))), lerp(f0, f1, t)));
        acc.add(sub + 6, TONE.HATCH, ribbon(path, pen * 0.5, pen * 1.5));
      }
    },
    rockRibs() { // dunkler Fels bricht durch den Schnee
      for (let i = 0; i < 4; i++) {
        const u = main.u + (i - 1.5) * 0.13 + any(-0.03, 0.03), f = any(0.66, 0.88), l = any(0.16, 0.3), w = any(0.02, 0.04), out = (u - main.u) * 0.35;
        acc.add(sub + 6, shaded(u) ? dark : light, [M(u, f), M(u + w + out * 0.5, f - l * 0.5), M(u + out + w, f - l), M(u + out - w * 0.8, f - l * 0.92), M(u - w * 0.7 + out * 0.4, f - l * 0.4)]);
      }
    },
    glacier() { // Eiszunge zwischen den Graten
      if (rng() < 0.45) return;
      const s = tops[Math.floor(rng() * tops.length)], u = s.u + any(-0.24, -0.12), bend = any(-0.08, 0.05);
      const path = [[u + 0.06, 0.74], [u + 0.02, 0.55], [u + bend, 0.36], [u + bend * 1.6 - 0.03, 0.16]].map(([a, f]) => M(a, f));
      acc.add(sub + 5, TONE.SNOW, ribbon(path, hw * 0.2, hw * 0.07)); acc.add(sub + 6, TONE.SNOW_S, ribbon(path.map(([x, y]) => [x + hw * 0.035, y]), hw * 0.05, hw * 0.015));
    },
    clefts() { // senkrechte Klüfte
      for (let i = 0; i < 3; i++) {
        const u = any(-0.6, 0.6), f = any(0.82, 0.96), l = any(0.35, 0.6), w = any(0.02, 0.045), k = any(-0.03, 0.03);
        if (top(u) < 0.34) continue;
        acc.add(sub + 6, shaded(u) ? TONE.HATCH : dark, [M(u, f), M(u + w, f - l * 0.35), M(u + w * 0.5 + k, f - l), M(u - w * 0.5 + k * 0.5, f - l * 0.5)]);
      }
    },
    flutes() { // Orgelpfeifen in der Wand
      for (let i = 0; i < 15; i++) {
        const u = -0.66 + i * 0.09 + any(-0.02, 0.02);
        if (top(u) < 0.48) continue;
        const f1 = any(0.34, 0.56);
        acc.add(sub + 6, i % 4 === 1 ? dark : TONE.HATCH, ribbon([M(u, any(0.9, 0.97)), M(u + any(-0.012, 0.012), 0.7), M(u, f1)], pen * (i % 4 === 1 ? 2.4 : 0.9), pen * 0.5));
      }
    },
    dip() { // Schichten gleichlaufend zur gekippten Platte
      for (const f of [0.84, 0.66, 0.46]) {
        const u0 = any(-0.8, -0.5), len = any(0.7, 1.3), cut = any(0.35, 0.65);
        for (const [a, b] of [[0, cut - 0.05], [cut + 0.05, 1]]) {
          const path = Array.from({ length: 7 }, (_, i) => M(Math.min(0.9, u0 + len * lerp(a, b, i / 6)), f));
          acc.add(sub + 6, TONE.HATCH, ribbon(path, pen * 1.3, pen * 0.7));
        }
      }
    },
    planes() { // große, klare Flächen wie Kristall
      for (let i = 0; i < 2; i++) {
        const u = main.u + (i ? any(0.16, 0.3) : any(-0.42, -0.26)), f = any(0.5, 0.66);
        acc.add(sub + 3, i ? light : bright, [M(u, f), M(u + 0.1, f * 0.62), M(u + 0.05, 0.12), M(u - 0.1, f * 0.4)]);
      }
      const s = main.spine.slice(1, -1).map(([u, h]) => at(u, Math.min(h, top(u)))); acc.add(sub + 6, TONE.HATCH, ribbon(s, pen * 0.8, pen * 1.4));
    },
    scree() { // Schutthalde
      const u = any(-0.6, 0.55), w = any(0.12, 0.2);
      acc.add(sub + 5, shaded(u) ? light : bright, [M(u, any(0.4, 0.56)), M(u + w * 0.6, 0.2), ground(Math.min(0.95, u + w)), ground(u), ground(Math.max(-0.95, u - w)), M(u - w * 0.5, 0.22)]);
      for (let i = 0; i < 4; i++) { const [x, y] = M(u + any(-w, w) * 0.6, any(0.06, 0.26)), r = hw * any(0.012, 0.024); acc.add(sub + 6, TONE.HATCH, [[x - r, y], [x, y - r], [x + r, y], [x, y + r * 0.6]]); }
    },
    rust() { // Rostfahnen unter den Absätzen
      for (let i = 0; i < 5; i++) { const u = -0.62 + i * 0.29 + any(-0.06, 0.06), f = any(0.72, 0.9); sink.add(sub + 6, TONE.ROOF_RD, ribbon([M(u, f), M(u + 0.01, f - 0.2), M(u + any(-0.02, 0.03), any(0.24, 0.42))], hw * any(0.05, 0.09), hw * 0.012), soft(0.42)); }
    },
    burn() { // alte Brandspuren
      const u = main.u + any(-0.3, 0.3); sink.add(sub + 6, TONE.MORD_M, [M(u - 0.1, 0.8), M(u + 0.04, 0.9), M(u + 0.14, 0.62), M(u + 0.05, 0.36), M(u - 0.03, 0.5), M(u - 0.13, 0.42)], soft(0.4));
    },
    ash() { // helle Aschehalde am Fuß
      const line = Array.from({ length: 11 }, (_, i) => { const u = -0.95 + i * 0.19; return at(u, Math.min(top(u), 0.2 * any(0.7, 1.3))); });
      acc.add(sub + 5, TONE.ASH, [crest[0], ...line, crest[n], ...bottom]);
    },
    ember() { // Glut tief in einer Kluft
      if (rng() > 0.16) return;
      const u = any(-0.4, 0.4); sink.add(sub + 6, TONE.LAVA, ribbon([M(u, 0.5), M(u + 0.03, 0.36), M(u - 0.01, 0.24)], hw * 0.012, hw * 0.035));
    },
    wood() { // Bergwald, je Baum ein kleiner Kegel
      const trees = Array.from({ length: 7 }, () => { const u = any(-0.86, 0.86), max = Math.min(top(u) * 0.86, form.woodTo ?? 0.34); return at(u, any(0.02, Math.max(0.03, max))); }).sort((a, b) => a[1] - b[1]);
      for (const [x, y] of trees) { const s = hw * any(0.07, 0.1); acc.add(sub + 6, TONE.PINE_D, [[x - s * 0.5, y], [x, y - s * 1.9], [x + s * 0.5, y]]); acc.add(sub + 7, TONE.PINE_M, [[x - s * 0.36, y - s * 0.12], [x, y - s * 1.6], [x - s * 0.02, y - s * 0.12]]); }
    },
  };
  for (const m of form.marks) if (!style.bare || m !== "wood") draw[m]();

  // Schraffur im Schatten und Lichtkante am Kamm
  for (let i = 0; i < form.hatch; i++) {
    const s = tops[Math.floor(rng() * tops.length)], u = lerp(s.u, pts[s.to][0], any(0.2, 0.7)), f = any(0.4, 0.85);
    acc.add(sub + 6, TONE.HATCH, ribbon([M(u, f), M(u - 0.03, f - any(0.1, 0.2))], pen, pen * 0.3));
  }
  for (const s of tops) { const edgeL = crest.slice(Math.max(s.from, s.i - 3), s.i + 1); if (edgeL.length > 1) acc.add(sub + 7, bright, ribbon(edgeL, pen * 0.6, pen)); }
}
