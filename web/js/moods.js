/**
 * Stimmung je Gegend (moods.js): Licht, Nebel und was in der Luft liegt. mood_layer.js legt es auf die Karte.
 * Jede Zeile: at = Ellipsen [x, y, rx, ry] in Daten-Pixeln, light = Licht (1 = unverändert, unter 1 dunkler),
 * mist = Nebelfarbe und Dichte [r, g, b, 0 bis 1], dazu 0 bis 1: ash (Asche und Funken), snow (Schneetreiben),
 * cloud (ziehende Wolkenschatten), motes (goldener Staub im Licht).
 */
export const MOODS = Object.freeze([
  // Eriador
  { name: "Lindon", at: [[2580, 1090, 250, 330]], light: [0.97, 1.03, 1.08], mist: [206, 222, 226, 0.34], cloud: 0.3 },
  { name: "Auenland", at: [[2985, 1050, 180, 130]], light: [1.07, 1.05, 0.95], cloud: 0.35, motes: 0.3 },
  { name: "Alter Wald", at: [[3114, 1082, 42, 52]], light: [0.68, 0.76, 0.66], mist: [150, 168, 146, 0.42] },
  { name: "Hügelgräberhöhen", at: [[3160, 1072, 50, 54]], light: [0.78, 0.8, 0.84], mist: [196, 202, 204, 0.72] },
  { name: "Mückenwasser", at: [[3262, 1020, 48, 36]], light: [0.84, 0.88, 0.8], mist: [182, 192, 166, 0.5] },
  { name: "Fornost", at: [[3225, 914, 70, 46]], light: [0.84, 0.84, 0.88], mist: [184, 188, 194, 0.4], cloud: 0.4 },
  { name: "Trollhöhen", at: [[3500, 1000, 90, 62]], light: [0.77, 0.8, 0.8], mist: [160, 168, 168, 0.3], cloud: 0.3 },
  { name: "Ettenöden", at: [[3580, 900, 100, 70]], light: [0.76, 0.78, 0.82], mist: [168, 174, 182, 0.42], cloud: 0.5 },
  { name: "Angmar", at: [[3500, 780, 240, 120]], light: [0.66, 0.68, 0.8], mist: [142, 148, 170, 0.5], snow: 0.35, cloud: 0.4 },
  { name: "Forochel", at: [[3150, 560, 1000, 130]], light: [0.94, 1, 1.09], mist: [224, 234, 244, 0.42], snow: 1 },
  { name: "Bruchtal", at: [[3640, 1062, 62, 52]], light: [1.09, 1.05, 0.93], mist: [238, 226, 196, 0.2], motes: 0.5 },
  { name: "Eregion", at: [[3500, 1290, 120, 90]], light: [0.95, 0.94, 0.9], cloud: 0.5 },
  { name: "Tharbad und Schwanenfleet", at: [[3330, 1290, 90, 50]], light: [0.86, 0.9, 0.9], mist: [186, 198, 196, 0.5] },
  { name: "Enedwaith", at: [[3180, 1450, 230, 200]], light: [0.93, 0.92, 0.9], cloud: 0.8 },
  { name: "Dunland", at: [[3440, 1450, 110, 130]], light: [0.8, 0.78, 0.76], mist: [160, 156, 148, 0.34], cloud: 0.4 },
  // Nebelgebirge und Rhovanion
  { name: "Gundabad", at: [[3740, 740, 130, 90]], light: [0.68, 0.7, 0.8], mist: [150, 156, 174, 0.5], snow: 0.5 },
  { name: "Nebelgebirge", at: [[3700, 960, 90, 200], [3690, 1180, 80, 90]], light: [0.87, 0.92, 1], mist: [214, 224, 236, 0.5], snow: 0.45 },
  { name: "Caradhras", at: [[3680, 1290, 90, 75]], light: [0.74, 0.78, 0.9], mist: [196, 206, 224, 0.55], snow: 0.9 },
  { name: "Isengart", at: [[3532, 1532, 60, 46]], light: [0.74, 0.7, 0.68], mist: [104, 98, 94, 0.55], ash: 0.35 },
  { name: "Lórien", at: [[3825, 1350, 90, 66]], light: [1.03, 1.0, 0.9], mist: [252, 236, 186, 0.2], motes: 1 },
  { name: "Tal des Anduin", at: [[3885, 1040, 60, 230]], light: [1.03, 1.04, 0.98], cloud: 0.6 },
  { name: "Düsterwald Nord", at: [[4130, 930, 170, 150]], light: [0.76, 0.83, 0.75], mist: [112, 132, 116, 0.34] },
  { name: "Düsterwald Mitte", at: [[4140, 1110, 170, 110]], light: [0.68, 0.76, 0.69], mist: [100, 120, 106, 0.42] },
  { name: "Dol Guldur", at: [[4070, 1290, 130, 90]], light: [0.72, 0.74, 0.72], mist: [84, 96, 88, 0.52], ash: 0.3 },
  { name: "Graue Berge", at: [[4120, 660, 380, 70]], light: [0.84, 0.88, 0.96], mist: [204, 212, 224, 0.42], snow: 0.6 },
  { name: "Eisenberge", at: [[4680, 860, 200, 90]], light: [0.9, 0.86, 0.84], cloud: 0.5 },
  { name: "Braune Lande", at: [[4240, 1460, 200, 95]], light: [0.82, 0.76, 0.7], mist: [168, 146, 118, 0.36], cloud: 0.25 },
  { name: "Rhûn", at: [[4860, 1300, 260, 220]], light: [1.03, 0.99, 0.93], cloud: 0.7 },
  // Rohan und Gondor
  { name: "Fangorn", at: [[3640, 1555, 88, 78]], light: [0.68, 0.77, 0.66], mist: [146, 166, 134, 0.36], motes: 0.15 },
  { name: "Rohan", at: [[3840, 1640, 210, 90]], light: [0.99, 0.99, 0.96], cloud: 1 },
  { name: "Weißes Gebirge", at: [[3800, 1810, 320, 60]], light: [0.95, 0.98, 1.04], mist: [220, 228, 238, 0.32], snow: 0.35 },
  { name: "Dwimorberg", at: [[3671, 1764, 30, 32]], light: [0.6, 0.67, 0.68], mist: [150, 176, 168, 0.6] },
  { name: "Emyn Muil", at: [[4080, 1605, 66, 54]], light: [0.77, 0.77, 0.76], mist: [160, 160, 156, 0.44] },
  { name: "Totensümpfe", at: [[4190, 1665, 80, 46]], light: [0.68, 0.74, 0.64], mist: [164, 176, 144, 0.78] },
  { name: "Ithilien", at: [[4165, 1930, 42, 200]], light: [0.95, 0.98, 0.9], mist: [186, 194, 168, 0.18], motes: 0.35 },
  { name: "Belfalas", at: [[3700, 2030, 330, 110]], light: [1.05, 1.03, 0.97], cloud: 0.45 },
  // Mordor, Harad und der Osten
  { name: "Dagorlad", at: [[4380, 1625, 170, 66]], light: [0.72, 0.68, 0.64], mist: [128, 116, 104, 0.5], ash: 0.55 },
  { name: "Morgultal", at: [[4212, 1852, 44, 32]], light: [0.6, 0.72, 0.68], mist: [136, 178, 154, 0.72] },
  { name: "Gorgoroth", at: [[4360, 1790, 230, 120]], light: [0.86, 0.76, 0.72], mist: [84, 66, 60, 0.6], ash: 1 },
  { name: "Udûn", at: [[4300, 1712, 70, 42]], light: [0.86, 0.78, 0.76], mist: [80, 66, 62, 0.5], ash: 0.8 },
  { name: "Lithlad", at: [[4680, 1830, 200, 90]], light: [0.76, 0.68, 0.64], mist: [118, 102, 92, 0.46], ash: 0.6 },
  { name: "Nurn", at: [[4530, 2030, 230, 110]], light: [0.82, 0.76, 0.7], mist: [138, 126, 112, 0.34], cloud: 0.35 },
  { name: "Harondor", at: [[4100, 2330, 240, 160]], light: [1.02, 0.96, 0.88], mist: [214, 186, 138, 0.16] },
  { name: "Harad", at: [[4600, 2950, 600, 460]], light: [1.07, 1, 0.88], mist: [236, 206, 150, 0.26] },
  { name: "Ferner Süden", at: [[4800, 4150, 1250, 660]], light: [0.88, 0.93, 0.84], mist: [186, 200, 164, 0.3] },
]);

/** Wie dunkel eine Gegend ist, 1 = unverändert: für helle Flächen am Boden, die sonst aus einem finsteren Wald leuchten (water_layer.js). */
export function gloomAt(x, y) {
  let g = 1;
  for (const { at, light } of MOODS) for (const [cx, cy, rx, ry] of at) { const t = Math.min(1, Math.max(0, (1.25 - Math.hypot((x - cx) / rx, (y - cy) / ry)) / 0.5)); g = Math.min(g, 1 - (1 - Math.min(1, light[1])) * t * t * (3 - 2 * t)); }
  return g * g;
}

/** Feld der ganzen Karte in Texturen: Licht (128 = unverändert), Nebel (rgb, Dichte), Luft (Asche, Schnee, Wolken, Staub). */
export const FIELD = { cell: 16, w: 512, h: 352 };
export function bakeMoods() {
  const { cell, w, h } = FIELD, n = w * h;
  const light = new Float32Array(n * 3).fill(1), fog = new Float32Array(n * 5), air = new Float32Array(n * 4);
  for (const { at, light: L, mist, ash = 0, snow = 0, cloud = 0, motes = 0 } of MOODS) {
    for (const [cx, cy, rx, ry] of at) {
      const x0 = Math.max(0, Math.floor((cx - rx * 1.4) / cell)), x1 = Math.min(w - 1, Math.ceil((cx + rx * 1.4) / cell));
      const y0 = Math.max(0, Math.floor((cy - ry * 1.4) / cell)), y1 = Math.min(h - 1, Math.ceil((cy + ry * 1.4) / cell));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const t = Math.max(0, Math.min(1, (1.2 - Math.hypot(((i + 0.5) * cell - cx) / rx, ((j + 0.5) * cell - cy) / ry)) / 0.55)), k = t * t * (3 - 2 * t), o = j * w + i;
        if (!k) continue;
        for (let c = 0; c < 3; c++) light[o * 3 + c] *= 1 + (L[c] - 1) * k;
        if (mist) { const d = mist[3] * k; for (let c = 0; c < 3; c++) fog[o * 5 + c] += mist[c] * d; fog[o * 5 + 3] += d; fog[o * 5 + 4] = Math.max(fog[o * 5 + 4], d); }
        [ash, snow, cloud, motes].forEach((v, c) => { air[o * 4 + c] = Math.max(air[o * 4 + c], v * k); });
      }
    }
  }
  const out = { light: new Uint8Array(n * 4), fog: new Uint8Array(n * 4), air: new Uint8Array(n * 4) };
  for (let o = 0; o < n; o++) {
    for (let c = 0; c < 3; c++) out.light[o * 4 + c] = Math.min(255, Math.max(0.56, light[o * 3 + c]) * 128);
    out.light[o * 4 + 3] = 255;
    const d = fog[o * 5 + 3];
    for (let c = 0; c < 3; c++) out.fog[o * 4 + c] = d ? fog[o * 5 + c] / d : 180;
    out.fog[o * 4 + 3] = fog[o * 5 + 4] * 255;
    for (let c = 0; c < 4; c++) out.air[o * 4 + c] = air[o * 4 + c] * 255;
  }
  return out;
}
