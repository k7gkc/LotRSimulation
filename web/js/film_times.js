/**
 * Wann die Reisenden wo sind, damit Figuren, Heere und Filmszenen (film_scenes.js) zusammenpassen.
 *
 * Die Wegdaten folgen Tolkiens Kalender, die Filme erzählen vieles früher oder später. Hier stehen nur die Unterschiede, die
 * Daten selbst bleiben unverändert.
 * knots: [Tag in den Daten, Tag auf der Karte], dazwischen gleichmäßig, davor und danach unverändert. Zweimal derselbe Tag in
 * den Daten heißt: Hier wird gewartet.
 * rides: { cut: [von, bis], way: [[Tag, x, y], …] } ersetzt danach auf der Karte alle Punkte dieser Zeit.
 */

/** Das letzte Leuchtfeuer brennt (RdK 1:13, siehe CHAIN_MINUTES in overlay_fx.js). Erst dann bricht Rohan auf. */
export const MUSTER = 170.82;

// Helms Klamm bis nach der Schlacht, Wiedersehen in Isengart, Siegesfeier in Edoras
const VICTORY = [[164, 165.2], [165, 167.6], [165, 168], [166.5, 168.3]];
const TO_DUNHARROW = [[169.2, MUSTER], [169.6, 171.5], [169.9, 172.1]];
const ROHAN = [...VICTORY, ...TO_DUNHARROW, [170, 172.2], [174.66, 173.66], [174.999, 174.999]];
const PELENNOR = { cut: [173.67, 174.998], way: [[173.72, 4120, 1849], [174.15, 4129, 1886], [174.74, 4129, 1886]] };
// Der Marsch zum Schwarzen Tor endet zur Schlachtszene, das Heer steht auf dem Hügel, bis der Ring vergeht
const TO_GATE = [[178, 178], [185, 181.6]];
const GATE = { cut: [181.61, 185.02], way: [[181.8, 4200, 1684], [185.02, 4200, 1684]] };
// Frodo und Gollum: Schwarzes Tor, Ithilien, Henneth Annûn, als Gefangene nach Osgiliath, dann zum Scheideweg
const SOUTHWARD = [[156, 156], [159.5, 159.5], [163, 160.75], [165, 161.2], [165, 161.5], [167, 162.95], [167, 163.65]];
const CAPTIVE = {
  cut: [163.66, 167.19],
  way: [[163.71, 4168, 1801], [163.76, 4173, 1830], [163.83, 4160, 1871], [163.86, 4149, 1874], [163.9, 4133, 1877], [165.1, 4133, 1877], [165.7, 4149, 1874], [166.2, 4160, 1871]],
};
// Das Heer verlässt Minas Morgul, nimmt Osgiliath und hält es, bis die Belagerung beginnt
const MORGUL = [[170, 170], [171.99, 170.5], [171.99, 171.85], [172.84, 172.55], [175, 175]];

const TIMES = {
  "Frodo & Sam": { knots: [...SOUTHWARD, [169.69, 167.2], [171.16, 171.05], [172, 172], [180, 180], [185, 183.1], [185, 185]], rides: [CAPTIVE] },
  gollum: { knots: [...SOUTHWARD, [169.84, 167.2], [171.27, 171.1], [172, 172], [180.5, 180.3], [185, 183.15], [185, 185]], rides: [CAPTIVE] },
  "Aragorn, Legolas & Gimli": {
    knots: [[156, 156], [159, 159.4], [159, 159.7], [161, 160.5], [161, 160.87], [162, 161.6], [162, 162.93], [163, 163.5], ...VICTORY, ...TO_DUNHARROW,
      [170.5, 172.36], [173, 172.95], [173.2, 173.2], [174.77, 174.44], [174.999, 174.999], ...TO_GATE],
    rides: [{ cut: [174.45, 174.998], way: [[174.48, 4111, 1930], [174.7, 4126, 1888], [174.78, 4126, 1888]] }, GATE],
  },
  Pippin: { knots: [[161, 161], [161.82, 163.5], [161.82, 163.97], [163, 164.3], [165, 168], [166.5, 168.3], [166.5, 169.15], [169, 169.95], [169.96, 169.96], ...TO_GATE], rides: [GATE] },
  Merry: { knots: [[165, 165], ...VICTORY.slice(2), ...ROHAN.slice(VICTORY.length)], rides: [PELENNOR] },
  "Gandalf the White": {
    knots: [[161, 161], [161, 161.01], [162, 161.6], [162, 162.93], [163, 163.4], [163.98, 163.98], ...VICTORY, [166.5, 169.15], [169, 169.95], [169.96, 169.96], ...TO_GATE],
    rides: [GATE],
  },
  theoden_eowyn: { knots: [[162, 162], [162, 162.93], [163, 163.35], ...ROHAN], rides: [PELENNOR] },
  eomer: {
    knots: [[157, 157], [159, 159.4], [159, 159.7], [163, 163], [163.98, 163.98], ...ROHAN, ...TO_GATE],
    rides: [{ cut: [163.85, 164.14], way: [[163.9, 3606, 1650], [164.08, 3558, 1632], [164.3, 3569, 1651]] }, PELENNOR, GATE],
  },
  faramir: { // Henneth Annûn, Osgiliath, Rückzug, der Ritt aus der Stadt und verwundet zurück
    knots: [[156, 156], [167, 163.2], [168, 163.65], [168.71, 163.85], [174, 174]],
    rides: [{
      cut: [163.86, 173.99],
      way: [[163.92, 4131, 1877], [165.3, 4131, 1877], [165.9, 4110, 1892], [169.2, 4110, 1892], [169.9, 4131, 1877], [170.98, 4131, 1877], [171.25, 4106, 1883], [171.5, 4106, 1883], [171.75, 4127, 1878], [171.8, 4127, 1878], [172.1, 4106, 1883]],
    }],
  },
  morgul_host: { knots: MORGUL },
  witch_king: { knots: MORGUL },
  black_riders: { knots: [...MORGUL, [184, 181.4], [185, 182.2], [185, 185]] },
  corsair_fleet: { knots: [[173.2, 173.2], [174.77, 174.44]], rides: [{ cut: [174.45, 176], way: [[175, 4101, 1911]] }] },
};

/** kfs: [Tag, x, y] nach Tagen sortiert. */
export function atFilmPace(key, kfs) {
  const plan = TIMES[key];
  if (!plan || kfs.length < 2) return kfs;
  const { knots, rides = [] } = plan, first = knots[0][0], last = knots[knots.length - 1][0];
  const place = (d) => {
    const i = kfs.findIndex((k) => k[0] >= d);
    if (i <= 0) return i === 0 && kfs[0][0] === d ? kfs[0].slice(1) : null;
    const [a, ax, ay] = kfs[i - 1], [b, bx, by] = kfs[i], t = (d - a) / Math.max(1e-6, b - a);
    return [ax + (bx - ax) * t, ay + (by - ay) * t];
  };
  let out = kfs.filter(([d]) => d < first || d > last);
  for (const [d, x, y] of kfs) {
    if (d < first || d > last || knots.some((k) => k[0] === d)) continue;
    const i = knots.findIndex((k) => k[0] > d), [a, a2] = knots[i - 1], [b, b2] = knots[i];
    out.push([a2 + ((d - a) / (b - a)) * (b2 - a2), x, y]);
  }
  for (const [d, day] of knots) {
    const p = place(d);
    if (p) out.push([day, ...p]);
  }
  for (const { cut, way } of rides) out = [...out.filter(([d]) => d < cut[0] || d > cut[1]), ...way];
  return out.sort((p, q) => p[0] - q[0]);
}
