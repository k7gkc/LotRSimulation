/**
 * Wann die Reisenden wo sind, damit Figuren, Heere und Filmszenen (film_scenes.js) zusammenpassen.
 *
 * Die Wegdaten folgen Tolkiens Kalender, die Filme erzählen vieles früher oder später. Hier stehen nur die Unterschiede, die
 * Daten selbst bleiben unverändert.
 * knots: [Tag in den Daten, Tag auf der Karte], dazwischen gleichmäßig, davor und danach unverändert. Zweimal derselbe Tag in
 * den Daten heißt: Hier wird gewartet.
 * rides: { cut: [von, bis], way: [[Tag, x, y], …] } ersetzt danach auf der Karte alle Punkte dieser Zeit.
 * steady: [von, bis] verteilt die Punkte dieser Tage nach ihrer Länge, das Tempo bleibt gleich.
 * trail: { of: Name, from: [Tag, Abstand in Tagen], to: [Tag, Abstand] }: folgt in dieser Zeit den Spuren einer anderen Gruppe.
 */

/** Das letzte Leuchtfeuer brennt (siehe CHAIN_MINUTES in overlay_fx.js). Erst dann bricht Rohan auf. */
export const MUSTER = 170.82;

/** Verteilt die Punkte einer Straße nach ihrer Länge auf die Zeit von..bis: [[Tag, x, y], …] für rides. */
function ride(from, to, road) {
  const s = [0];
  for (let i = 1; i < road.length; i++) s.push(s[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
  return road.map(([x, y], i) => [from + ((to - from) * s[i]) / s[s.length - 1], x, y]);
}
/** Tag zur Kartenminute, während die Gefährten von Moria zum Emyn Muil ziehen (world.events). */
const DAYS = [[170, 114], [184, 116], [200, 146], [222, 156], [255, 159]];
function dayAt(minute) {
  const i = Math.max(1, DAYS.findIndex(([m]) => m >= minute)), [m0, d0] = DAYS[i - 1], [m1, d1] = DAYS[i];
  return d0 + ((minute - m0) / (m1 - m0)) * (d1 - d0);
}
/** Wie ride, aber gleichmäßig in der Filmzeit: Zwischen zwei Filmminuten können Stunden oder Wochen liegen. */
const stroll = (from, to, road) => {
  const way = ride(from, to, road);
  return DAYS.map(([m]) => m).filter((m) => m > from && m < to).reduce((out, m) => { // an jedem Sprung im Kalender ein Punkt
    const i = out.findIndex((p) => p[0] >= m), [a, b] = [out[i - 1], out[i]], u = (m - a[0]) / (b[0] - a[0] || 1);
    return [...out.slice(0, i), [m, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], ...out.slice(i)];
  }, way).map(([m, x, y]) => [dayAt(m), x, y]);
};
// Gollum schleicht den Gefährten nach: aus Moria, im Norden um Lothlórien herum, am Ostufer des Anduin zum Emyn Muil
const SKULK = [[3698, 1302], [3698, 1309], [3714, 1311.5], [3730, 1314], [3747, 1315], [3758, 1303], [3772, 1286], [3801, 1284], [3824, 1282], [3876, 1282], [3906, 1282], [3914, 1304], [3931, 1343], [3935, 1375], [3934, 1408], [3960, 1421], [4000, 1441], [4007, 1467], [4020, 1492], [4034, 1514], [4049, 1542], [4054, 1566], [4049, 1590]];
/** Schwarze Reiter vor Beginn der Reise: [Filmminute, Tag]. Ein einziger Ritt von Minas Morgul bis an die Grenze des Auenlands. */
export const PROLOGUE = { black_riders: [[18, -94], [40, 0]] };

// Dammstraße von Osgiliath durch den Rammas zum Tor der Stadt, und die Straße durch Ithilien nach Osgiliath
const TO_FIELD = [[4131.9, 1879.3], [4126.3, 1880.1], [4121.6, 1883], [4117.6, 1888.1], [4112.5, 1891.8], [4110, 1892.6]];
const TO_CITY = [...TO_FIELD, [4107.7, 1893], [4103.4, 1892.5], [4101.9, 1889.5]];
const ITHILIEN = [[4168.3, 1801], [4170.9, 1808.9], [4170.6, 1820.1], [4173.2, 1831], [4174.4, 1842.2], [4178, 1853.1], [4172.4, 1863.1], [4163.7, 1869.9], [4152.5, 1872.3], [4147.6, 1875], [4143, 1878.4], [4131.9, 1879.3]];
const back = (road) => [...road].reverse();

// Helms Klamm bis nach der Schlacht, Wiedersehen in Isengart, Siegesfeier in Edoras
const VICTORY = [[164, 165.2], [165, 167.6], [165, 168], [166.5, 168.3]];
const TO_DUNHARROW = [[169.2, MUSTER], [169.6, 171.5]];
const ROHAN = [...VICTORY, ...TO_DUNHARROW, [169.9, 172.4], [170, 172.45], [174.66, 173.66], [174.999, 174.999]];
// Bei Sonnenaufgang von Osten über die Ebene vor Helms Damm, dann die Klammstraße hinauf zum Tor der Hornburg
const DAWN = { cut: [163.79, 164.31], way: [[163.9, 3624, 1616], [164.08, 3588, 1622], [164.16, 3572, 1621], [164.3, 3561.1, 1635.1]] };
// Fangorn – Edoras: am Nordrand der Berge vorbei durch das Westfold zur Rohanstraße. from: Aufbruch, days: Dauer
const WESTFOLD = [[3628, 1549], [3623.5, 1559.5], [3620.5, 1568.5], [3620.5, 1589.5], [3620, 1600], [3616, 1610], [3609, 1621], [3606.5, 1632], [3611, 1647], [3613.5, 1660], [3615, 1669], [3619, 1677]];
const fromFangorn = (from, days) => ({ cut: [from + days * 0.073, from + days * 0.717], way: ride(from + days * 0.074, from + days * 0.716, WESTFOLD) });
const PELENNOR = { cut: [173.67, 174.998], way: [[173.72, 4111, 1848], [174.15, 4118, 1873], [174.74, 4118, 1873]] };
// Der Marsch zum Schwarzen Tor endet zur Schlachtszene, das Heer steht auf dem Hügel, bis der Ring vergeht
const TO_GATE = [[178, 178], [185, 181.6]];
// Nach dem Fall des Rings: Cormallen, dann rechtzeitig zur Krönungsszene in Minas Tirith
const CROWNING = [[185, 185], [186, 186], [220, 204.2], [222, 205.8], [222, 222]];
const GATE = { cut: [181.61, 185.02], way: [[181.8, 4200, 1684], [185.02, 4200, 1684]] };
// Frodo und Gollum: Schwarzes Tor, Ithilien, Henneth Annûn, als Gefangene nach Osgiliath, dann zum Scheideweg
const SOUTHWARD = [[156, 156], [159.5, 159.5], [163, 160.75], [165, 161.2], [165, 161.5], [167, 162.95], [167, 163.65]];
const CAPTIVE = {
  cut: [163.66, 167.19],
  way: [...ride(163.71, 163.9, ITHILIEN), ...ride(165.1, 166.2, back(ITHILIEN.slice(7)))],
};
// Das Heer verlässt Minas Morgul, nimmt Osgiliath und hält es, bis die Belagerung beginnt
const MORGUL = [[170, 170], [171.99, 170.5], [171.99, 171.85], [172.84, 172.55], [175, 175]];

// Umwege, wo die gerade Linie über einen Berg oder durch Wasser ginge. Anfang und Ende liegen auf dem Weg in den Daten.
const detour = (from, to, road) => ({ cut: [from, to], way: ride(from, to, road) });
const EMYN_MUIL = [[4014.7, 1643.7], [4009, 1641.5], [3999.1, 1636.1], [3989.6, 1635.6], [3979.9, 1637.6], [3971.6, 1641.4], [3962.5, 1643], [3954, 1640], [3946, 1635.5], [3937, 1631], [3928, 1626.5], [3919, 1620.5], [3911.5, 1613], [3903.4, 1605.5], [3895, 1601]]; // vom Amon Hen durch die Täler nach Westen
const EMYN_MUIL_EAST = [[3866, 1609], [3875, 1612], [3884, 1616.5], [3893, 1619.5], [3903.5, 1619.5], [3912.5, 1622.5], [3921.5, 1627], [3930.5, 1631.5], [3939.4, 1635.9], [3950, 1640.5], [3958.4, 1644.4], [3968.9, 1642.6], [3979.9, 1639.1], [3989.9, 1635.1], [3999.6, 1636.1], [4008, 1640], [4014.7, 1643.7]];
const WOLD = [[3895, 1601], [3886.2, 1597.8], [3875.8, 1593.3], [3866.3, 1587.4], [3857.8, 1582.9], [3849.4, 1579], [3839.9, 1577], [3830.8, 1573.9], [3824, 1572.5]]; // bis zum Treffen mit Éomer
const TO_FOREST = [[3824, 1572.5], [3815.4, 1569.9], [3807, 1566], [3796, 1561], [3787, 1556.5], [3778, 1552], [3776, 1550]], TO_EAVES = [[3776, 1550], [3769, 1547.5], [3760, 1543], [3751, 1538.5], [3742.6, 1534.6], [3733.6, 1531.6], [3723, 1530], [3716.5, 1528]];
const EASTEMNET = [[3748.8, 1591.2], [3758.6, 1591.8], [3767.6, 1594.8], [3778.1, 1597.8], [3788, 1600.2], [3798.5, 1600.2], [3809.1, 1600.1], [3816.6, 1598.7]], FOREST_EDGE = [[3592.9, 1572.8], [3603.4, 1575.8], [3612.4, 1580.3], [3621.4, 1584.8], [3630.4, 1589.3], [3637, 1592.5]];
// Éomers Ritt nach Norden zum Fangorn, der Nachtlagerplatz, dann zurück über die Entfurt
const RIDE_OUT = [[3763.9, 1632.6], [3768.5, 1623.6], [3774.6, 1616], [3785, 1610], [3793.5, 1605.5], [3801.5, 1601], [3809.9, 1596], [3816.5, 1587.5], [3822.5, 1577], [3824, 1574]];
const RIDE_NORTH = [[3824, 1574], [3824.8, 1570.9], [3827.2, 1561.5], [3828.4, 1551.3], [3832.2, 1543], [3834.9, 1532.8], [3838.4, 1523.3], [3841.3, 1514.4], [3840.7, 1503.9]], RIDE_WEST = [[3840.7, 1503.9], [3835.5, 1514.4], [3829.5, 1523.4], [3820.6, 1529.4], [3813, 1535.4], [3803.9, 1542.9], [3798, 1546]];
const RIDE_HOME = [[3798, 1546], [3793.4, 1555], [3788.9, 1564], [3784.4, 1573], [3779.9, 1582], [3775.4, 1591], [3770.9, 1599], [3766.4, 1607.5], [3762.4, 1616], [3758.9, 1624.9]];
const EAVES = [[3716.5, 1528], [3700, 1529], [3680, 1527], [3664, 1523], [3650, 1516], [3638.7, 1514.2]]; // am Saum von Fangorn
const NAN_CURUNIR = [[3528.9, 1534.3], [3531, 1552], [3531, 1562.5], [3531.1, 1571.6], [3535.5, 1581.9], [3543, 1589.4], [3552.6, 1590.4], [3562.6, 1586.4], [3572.1, 1582.9], [3580.5, 1579], [3589.5, 1574.5], [3592.9, 1572.8]]; // aus dem Tal hinaus, dann nach Osten
const LAKESIDE = [[3644.9, 1309.9], [3641.6, 1311.4], [3638.5, 1310.9], [3635, 1310.4], [3631, 1310.7], [3628, 1310.3], [3626, 1309.8]]; // zwischen Fels und See zum Westtor

/** Weg des Westheers, wie Aragorn ihn reitet: zum Schwarzen Tor, nach Cormallen, zur Krönung. Für alle, die mitziehen, sonst hinken sie hinterher. */
const WITH_HOST = {
  cut: [178, 222],
  way: [
    [178, 4106.1, 1882.9], [178.02, 4102, 1883], [178.05, 4101.9, 1890], [178.07, 4103.4, 1892.5], [178.1, 4109.1, 1892.8], [178.14, 4116.6, 1889.1], [178.18, 4121.3, 1882.8],
    [178.24, 4125.1, 1880.6], [178.46, 4143, 1878.4], [178.57, 4151.2, 1872.8], [178.78, 4167.4, 1868], [178.95, 4177.7, 1854.6], [179.14, 4173.1, 1838.2], [179.4, 4170.4, 1818.7],
    [179.48, 4171.6, 1811.5], [179.64, 4167.5, 1797.8], [179.74, 4168.4, 1790.9], [179.95, 4165.3, 1776.1], [180.03, 4165.6, 1767.2], [180.18, 4159.9, 1754.5], [180.52, 4155.3, 1730.8],
    [180.76, 4162.6, 1712.3], [180.87, 4167.4, 1705.7], [181.12, 4183.9, 1692.2], [181.25, 4194.1, 1691.3], [181.36, 4202.4, 1693.5], [181.6, 4206, 1693], [181.8, 4200, 1684],
    [185.02, 4200, 1684], [185.11, 4202.4, 1693.5], [185.17, 4194.1, 1691.3], [185.23, 4183.9, 1692.2], [185.36, 4167.4, 1705.7], [185.49, 4157.8, 1722.5], [185.55, 4155.2, 1732.2],
    [185.7, 4159.4, 1753.2], [185.79, 4165.6, 1767.2], [185.83, 4165.3, 1776.1], [185.9, 4168.3, 1792.3], [185.93, 4167.5, 1797.8], [186, 4152, 1801],
    [204.2, 4152, 1801], [204.33, 4141.8, 1801.5], [204.51, 4128.6, 1806.7], [204.96, 4133.5, 1842.5], [205.29, 4133.3, 1869.5], [205.38, 4131, 1876], [205.61, 4118, 1881.3], [205.8, 4106.1, 1882.9], [222, 4106.1, 1882.9],
  ],
};

const TIMES = {
  "The Fellowship": { knots: [[6, 6], [13, 12.4], [13, 18.6], [27, 27], [29, 29], [112, 112]], rides: [detour(111.697, 111.99, LAKESIDE)] }, // Rast und Überfall auf der Wetterspitze
  "Frodo & Sam": { knots: [...SOUTHWARD, [169.69, 167.2], [171.16, 171.05], [172, 172], [180, 180], [185, 183.1], [185, 188.3], [186, 189.8], ...CROWNING.slice(2)], rides: [CAPTIVE] },
  gollum: { knots: [...SOUTHWARD, [169.84, 167.2], [171.27, 171.1], [172, 172], [180.5, 180.3], [185, 183.15], [185, 185]], rides: [{ cut: [114.4, 159.45], way: stroll(173.5, 233, SKULK) }, CAPTIVE], trail: { of: "Frodo & Sam", from: [157.3, 0.12], to: [159.45, 0.02] } },
  "Aragorn, Legolas & Gimli": {
    knots: [[156, 156], [159, 159.4], [159, 159.7], [161, 160.5], [161, 160.87], [162, 161.6], [162, 162.93], [163, 163.5], ...VICTORY, ...TO_DUNHARROW,
      [169.9, 172.26], [170.5, 172.66], [173, 172.82], [173.2, 173.2], [174.77, 174.44], [174.999, 174.999], ...TO_GATE, ...CROWNING],
    rides: [detour(156, 158.326, [[4018, 1649], ...EMYN_MUIL]), detour(158.326, 159.4, WOLD), detour(159.7, 160.203, [...TO_FOREST, ...TO_EAVES.slice(1)]), detour(160.203, 160.448, EAVES), fromFangorn(160.87, 0.73), { cut: [174.45, 174.998], way: [[174.45, 4103, 1902], [174.48, 4110, 1898.5], [174.5, 4112, 1894], [174.7, 4125, 1884], [174.78, 4125, 1884]] }, GATE],
  },
  Pippin: { knots: [[156, 156], [161, 161], [161.82, 163.5], [161.82, 163.97], [163, 164.3], [165, 168], [166.5, 168.3], [166.5, 169], [169, 169.38], [169.96, 169.96], ...TO_GATE, ...CROWNING], rides: [detour(156, 156.933, [[4018, 1649], ...EMYN_MUIL]), detour(156.933, 158.2, [...WOLD, ...TO_FOREST.slice(1)]), detour(158.2, 158.469, TO_EAVES), detour(158.469, 158.911, EAVES), GATE] },
  uruk_hai: { knots: [[149, 149]], rides: [detour(149, 150.011, NAN_CURUNIR), detour(150.011, 150.702, FOREST_EDGE), detour(152.302, 153.238, EASTEMNET), detour(153.69, 153.911, [[3851.8, 1599.8], [3857, 1607.5], [3866, 1609]]),
    detour(153.911, 155.93, EMYN_MUIL_EAST), detour(156.06, 156.933, EMYN_MUIL), detour(156.933, 158.2, [...WOLD, ...TO_FOREST.slice(1)])] },
  Merry: { knots: [[165, 165], ...VICTORY.slice(2), ...ROHAN.slice(VICTORY.length)], rides: [PELENNOR, WITH_HOST] }, // im Film reitet Merry mit zum Schwarzen Tor
  "Gandalf the White": {
    knots: [[161, 161], [161, 161.01], [162, 161.6], [162, 162.93], [163, 163.4], [163.98, 163.98], ...VICTORY, [166.5, 169], [169, 169.38], [169.96, 169.96], ...TO_GATE, ...CROWNING],
    rides: [fromFangorn(161.01, 0.59), detour(163.243, 163.4, back(RIDE_HOME)), detour(163.4, 163.56, RIDE_HOME), DAWN, GATE],
  },
  theoden_eowyn: { knots: [[162, 162], [162, 162.93], [163, 163.35], ...ROHAN], rides: [PELENNOR] },
  eomer: {
    knots: [[157, 157], [159, 159.4], [159, 159.7], [163, 163], [163.98, 163.98], ...ROHAN],
    rides: [detour(158.611, 159.4, RIDE_OUT), detour(159.7, 161.177, RIDE_NORTH), detour(161.177, 163, RIDE_WEST), detour(163, 163.271, RIDE_HOME), DAWN, PELENNOR, WITH_HOST],
  },
  faramir: { // Henneth Annûn, Osgiliath, Rückzug, der Ritt aus der Stadt und verwundet zurück
    knots: [[156, 156], [167, 163.2], [168, 163.65], [168.71, 163.85], [174, 174]],
    rides: [{
      cut: [163.86, 173.99],
      way: [[163.92, 4131.9, 1879.3], ...ride(165.3, 165.9, TO_FIELD), ...ride(169.2, 169.9, back(TO_FIELD)), ...ride(170.94, 171, TO_CITY),
        ...ride(171.5, 171.75, back(TO_CITY).slice(0, -1)), ...ride(171.8, 172.1, TO_CITY.slice(1))],
    }],
  },
  morgul_host: { knots: MORGUL },
  witch_king: { knots: MORGUL },
  // Geradewegs ins Auenland, ohne Umweg über Isengart. Dort sind sie den Hobbits auf der Spur: knapp hinter ihnen bis zur Fähre, dann
  // über die Brücke nach Bree, auf der Straße zur Wetterspitze und zuletzt hinter Frodo her bis zur Furt
  black_riders: {
    knots: [[-94, -94], [-7.99, -10], [-4.54, -10], [1, 0], [2.42651, 0.75], [3.1, 3.1], [6.3, 6.3], [6.3, 7.9], [13.3, 13.6], [13.3, 18.7], [16, 20], [19.6, 23.5], [22.2, 25.8], [27, 27.06], [28, 28], ...MORGUL, [184, 181.4], [185, 182.2], [185, 185]],
    rides: [{ cut: [-10.0001, -9.9999], way: [[-10, 3514, 1600]] }, { cut: [0.76, 3.09], way: [] }], steady: [-94, 0], trail: { of: "The Fellowship", from: [0.95, 0.5], to: [3.06, 0.05] },
  },
  corsair_fleet: { knots: [[173.2, 173.2], [174.77, 174.44]], rides: [{ cut: [174.45, 176], way: [[174.45, 4103, 1902], [174.48, 4110, 1898.5], [175, 4110, 1898.5]] }] },
};

/** kfs: [Tag, x, y] nach Tagen sortiert. other(name): dasselbe fertige Ergebnis für eine andere Gruppe, siehe trail. */
export function atFilmPace(key, kfs, other = null) {
  const plan = TIMES[key];
  if (!plan || kfs.length < 2) return kfs;
  const { knots, rides = [], steady, trail } = plan, first = knots[0][0], last = knots[knots.length - 1][0];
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
  const lead = trail && other?.(trail.of);
  if (lead) {
    const { from: [a, la], to: [b, lb] } = trail, behind = (d) => la + ((lb - la) * (d - a)) / (b - a); // Abstand zum Tag d
    out = out.filter(([d]) => d < a || d > b);
    for (let d = a; d <= b; d += 0.06) {
      const at = d - behind(d), i = lead.findIndex((k) => k[0] >= at);
      if (i < 1) continue;
      const [p, q] = [lead[i - 1], lead[i]], u = (at - p[0]) / Math.max(1e-6, q[0] - p[0]);
      out.push([d, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u]);
    }
  }
  out.sort((p, q) => p[0] - q[0]);
  if (steady) {
    const inside = out.filter(([d]) => d >= steady[0] && d <= steady[1]);
    out = [...out.filter(([d]) => d < steady[0]), ...ride(...steady, inside.map((k) => k.slice(1))), ...out.filter(([d]) => d > steady[1])];
  }
  return out;
}
