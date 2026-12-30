/**
 * Schattengebirge und Aschengebirge (Ephel Dúath, Ered Lithui). Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Aschengebirge", shapes: [[4500, 1670, 440, 105], [4530, 1850, 130, 60]], style: { form: "burnt", slim: 1.24, tall: 0.98, tones: "ash" },
    land: { rough: 0.76, facet: 0.75, grain: 0.95, snow: 1, meadow: 0, forest: 0, grass: ["ASH", "STONE", 0.2], wood: ["ASH", "MORD_M", 0.3], strata: 0.3, rock: ["ASH", "MORD_M", 0.35], shade: ["MORD_M", "MORD_D", 0.45], scree: ["ASH", "STONE", 0.2], relief: 0.54 } },
  { name: "Schattengebirge", shapes: [[4235, 1980, 120, 420], [4520, 2215, 260, 75], [4790, 2120, 110, 95], [4890, 2030, 90, 80]], style: { form: "blade", tall: 1.06, tones: "mordor" },
    land: { rough: 0.79, facet: 1.00, grain: 0.95, snow: 1, meadow: 0, forest: 0, grass: ["ASH", "STONE", 0.2], wood: ["ASH", "MORD_M", 0.3], strata: 0.35, rock: ["ASH", "MORD_M", 0.42], shade: ["MORD_M", "MORD_D", 0.55], scree: ["MORD_M", "ASH", 0.75], relief: 0.51 } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. Spätere liegen über früheren. */
export const ZONES = [
  // Kein Schnee, kein Grün: Das Weiße Gebirge und der Standard mischen sonst beides über die Grenze. Matten in Schuttfarbe, sonst bricht das Grün an der Zelle ab, in der meadow 0 wird
  { shapes: [[4235, 1980, 110, 340], [4500, 1740, 380, 80], [4530, 1860, 150, 70], [4540, 2215, 300, 80], [4800, 2110, 120, 110], [4900, 2030, 100, 90]], land: { snow: 1, meadow: 0, forest: 0, grass: ["ASH", "STONE", 0.2], wood: ["ASH", "MORD_M", 0.3] } },
  // Lithlad und die Klippen am Núrnen-Meer: graue Asche über dunklem Fels, am Wasser salzig hell
  { shapes: [[4680, 1965, 80, 62], [4738, 2010, 44, 34]], land: { rock: ["ASH", "STONE", 0.3], shade: ["MORD_M", "ASH", 0.4], scree: ["ASH", "STONE", 0.35], grass: ["ASH", "STONE", 0.25], wood: ["ASH", "MORD_M", 0.3], snow: 1, meadow: 0, forest: 0, veins: 0, facet: 0.7 } },
  // Emyn Arnen gehört zu Ithilien, nicht zu Mordor: grüne Hügel
  { shapes: [[4146, 1902, 30, 26]], land: { rock: ["ROCK_M", "ROCK_L", 0.5], shade: ["ROCK_D", "ROCK_M", 0.4], scree: ["HILL_D", "ROCK_M", 0.3], grass: ["HILL_M", "HILL_L", 0.3], wood: ["PINE_M", "LEAF_D", 0.5], snow: 1, meadow: 0.7, forest: 0.8 } },
  // 1 Außenhang nach Ithilien: heller, verwittert, unten Gras, Zedern und Ginster
  { shapes: [[4172, 1800, 22, 60], [4180, 1935, 24, 70], [4170, 2050, 32, 60], [4150, 2150, 34, 60]], land: { rock: ["ROCK_D", "ASH", 0.45], shade: ["MORD_M", "ROCK_D", 0.3], scree: ["ROCK_D", "HILL_D", 0.45], grass: ["HILL_D", "ROCK_D", 0.4], wood: ["PINE_D", "ROCK_D", 0.35], meadow: 0.22, forest: 0.4, facet: 0.75, relief: 0.56 } },
  // 2 Morgultal: fahler, kranker Fels, blasse Matten im Grund
  { shapes: [[4205, 1857, 38, 17]], land: { rock: ["ASH", "GHOST_D", 0.22], shade: ["MORD_M", "GHOST_D", 0.25], scree: ["MORD_M", "GHOST_D", 0.3], vein: ["GHOST_D", "GHOST", 0.25], veins: 0.16, facet: 1.00, relief: 0.61 } },
  // 3 Morgai: niedriger, bröckelig, rostbraune Schlacke mit Dornen in den Rinnen
  { shapes: [[4246, 1810, 18, 34], [4262, 1905, 24, 62]], land: { rock: ["ASH", "BARK", 0.24], shade: ["MORD_M", "BARK_D", 0.35], scree: ["ASH", "BARK", 0.24], strata: 0.5, facet: 0.60, rough: 0.86, grain: 0.75, relief: 0.43 } },
  // 4 Udûn und Isenmünde: Kessel voll Asche und Hüttenschlacke
  { shapes: [[4226, 1728, 36, 26]], land: { rock: ["ASH", "STONE", 0.3], shade: ["MORD_M", "ASH", 0.45], scree: ["ASH", "STONE", 0.12], rough: 0.68, facet: 0.90, ember: 0.05 } },
  // 5 Schicksalsberg: Schlackenfeld und junge Laven
  { shapes: [[4308, 1815, 56, 48]], land: { rock: ["MORD_M", "ASH", 0.4], shade: ["MORD_D", "MORD_M", 0.7], scree: ["MORD_D", "MORD_M", 0.7], vein: ["LAVA", "BARK_D", 0.72], veins: 0.14, ember: 0.22, facet: 1.00, rough: 0.65, grain: 0.95, strata: 0.3, relief: 0.36 } },
  // 6 Aschengebirge im Osten: ausgewaschen und heller, an der Nordseite dürres Gras der Steppe
  { shapes: [[4840, 1715, 170, 62]], land: { rock: ["ASH", "STONE", 0.45], shade: ["MORD_M", "ASH", 0.7], scree: ["ASH", "STONE", 0.45], grass: ["STONE", "SAND_D", 0.4], meadow: 0.08, strata: 0.45, facet: 0.60, relief: 0.51 } },
  // Dorthin wird der Fels in kleinen Schritten heller
  { shapes: [[4603, 1725, 14, 90]], land: { rock: ["ASH", "MORD_M", 0.24], shade: ["MORD_M", "MORD_D", 0.3], scree: ["ASH", "STONE", 0.23] } },
  { shapes: [[4629, 1725, 14, 90]], land: { rock: ["ASH", "MORD_M", 0.12], shade: ["MORD_M", "MORD_D", 0.12], scree: ["ASH", "STONE", 0.27] } },
  { shapes: [[4655, 1725, 14, 90]], land: { rock: ["ASH", "STONE", 0.04], shade: ["MORD_M", "ASH", 0.1], scree: ["ASH", "STONE", 0.31] } },
  { shapes: [[4681, 1725, 14, 90]], land: { rock: ["ASH", "STONE", 0.16], shade: ["MORD_M", "ASH", 0.28], scree: ["ASH", "STONE", 0.35] } },
  { shapes: [[4707, 1725, 14, 90]], land: { rock: ["ASH", "STONE", 0.28], shade: ["MORD_M", "ASH", 0.45], scree: ["ASH", "STONE", 0.39] } },
  { shapes: [[4733, 1725, 14, 90]], land: { rock: ["ASH", "STONE", 0.37], shade: ["MORD_M", "ASH", 0.6], scree: ["ASH", "STONE", 0.43] } },
  // 7 Südketten um Nurn: dunkles Schiefergrau, trockene Hänge in stumpfem Oliv
  { shapes: [[4500, 2215, 190, 62]], land: { rock: ["ASH", "STONE", 0.3], shade: ["MORD_M", "ASH", 0.6], scree: ["ASH", "SAND_D", 0.4], grass: ["ASH", "HILL_D", 0.32], meadow: 0.14, strata: 0.4, facet: 0.95, relief: 0.56 } },
  // 8 Ende gegen Khand: Sandstein in Bänken, die Farbe der Wüste kriecht herauf
  { shapes: [[4808, 2130, 84, 104], [4905, 2035, 125, 100]], land: { rock: ["STONE", "SAND_D", 0.26], shade: ["MORD_M", "BARK", 0.35], scree: ["STONE", "SAND_D", 0.2], strata: 0.32, facet: 0.80, rough: 0.61, grain: 0.95, meadow: 0, relief: 0.56 } },
  // Vom Schiefer zum Sandstein in kleinen Schritten. Farben mischen sich zwischen Zonen nicht (index.js), eine einzige Grenze stünde als Kante im Fels
  { shapes: [[4603, 2185, 14, 110]], land: { rock: ["ASH", "STONE", 0.45], shade: ["MORD_M", "ASH", 0.58], scree: ["ASH", "SAND_D", 0.42], grass: ["ASH", "HILL_D", 0.28], meadow: 0.12 } },
  { shapes: [[4629, 2185, 14, 110]], land: { rock: ["ASH", "STONE", 0.62], shade: ["MORD_M", "ASH", 0.52], scree: ["ASH", "SAND_D", 0.46], grass: ["ASH", "SAND_D", 0.36], meadow: 0.102 } },
  { shapes: [[4655, 2185, 14, 110]], land: { rock: ["ASH", "STONE", 0.8], shade: ["MORD_M", "ASH", 0.45], scree: ["ASH", "SAND_D", 0.5], grass: ["ASH", "SAND_D", 0.42], meadow: 0.084 } },
  { shapes: [[4681, 2185, 14, 110]], land: { rock: ["ASH", "STONE", 0.95], shade: ["MORD_M", "BARK", 0.2], scree: ["STONE", "SAND_D", 0.08], grass: ["ASH", "SAND_D", 0.48], meadow: 0.066 } },
  { shapes: [[4707, 2185, 14, 110]], land: { rock: ["STONE", "SAND_D", 0.07], shade: ["MORD_M", "BARK", 0.25], scree: ["STONE", "SAND_D", 0.12], grass: ["STONE", "SAND_D", 0.1], meadow: 0.048 } },
  { shapes: [[4733, 2185, 14, 110]], land: { rock: ["STONE", "SAND_D", 0.14], shade: ["MORD_M", "BARK", 0.28], scree: ["STONE", "SAND_D", 0.15], grass: ["STONE", "SAND_D", 0.14], meadow: 0.03 } },
  { shapes: [[4759, 2185, 14, 110]], land: { rock: ["STONE", "SAND_D", 0.2], shade: ["MORD_M", "BARK", 0.32], scree: ["STONE", "SAND_D", 0.18], grass: ["STONE", "SAND_D", 0.18], meadow: 0.012 } },
];

/** Berge mit eigenem Namen. Der Schicksalsberg bleibt als Zeichnung stehen, sein Fuß ist Gelände (TERRAIN). */
export const HEROES = {};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe gebirge/README.md. Reihenfolge: von Udûn gegen den Uhrzeiger, dann der Norden. */
const grat = (w, ...pts) => ({ kind: "grat", pts, w }), tal = (w, ...pts) => ({ kind: "tal", pts, w });
const gipfel = (x, y, r, h) => ({ kind: "gipfel", at: [x, y], r, h }), kar = (x, y, r, h) => ({ kind: "kar", at: [x, y], r, h });
export const TERRAIN = [
  // Berge, in denen Tore, Höhlen und Wasserfälle sitzen. at: Fuß des Motivs
  { kind: "ruecken", at: [4277, 2000], h: 14 }, // Orkstollen
  // Gestalt der einzelnen Berge, siehe STIL in tools/web_export/berge.py
  { kind: "gestalt", at: [4500, 1720], r: [500, 210], form: "zahn", neig: 0.0, breit: 0.8 },
  // Kamm des Aschengebirges: breite, ausgebrannte Einzelberge. Schlanke Zähne schließen sich gedreht zu einem Vorhang
  { kind: "gestalt", at: [4570, 1735], r: [440, 72], form: "eis", neig: 0, breit: 1.2, tief: 0.8, hang: 1.45, zack: 0.24, grate: 5, rippen: 4, sattel: 0.18, klein: 0.5, zwilling: 0.3 },
  // Hauptgipfel, dazwischen Lücken: So bleibt der Kamm von allen Seiten gegliedert
  { kind: "spitze", at: [4293, 1735], r: 21, h: 16, e: 1.1 }, { kind: "spitze", at: [4350, 1744], r: 25, h: 20, e: 1.2 }, { kind: "spitze", at: [4428, 1757], r: 26, h: 21, e: 1.1 },
  { kind: "spitze", at: [4527, 1759], r: 28, h: 23, e: 1.25 }, { kind: "spitze", at: [4605, 1762], r: 25, h: 19, e: 1.05 }, { kind: "spitze", at: [4673, 1743], r: 28, h: 22, e: 1.2 },
  { kind: "spitze", at: [4740, 1738], r: 20, h: 14, e: 1 }, { kind: "spitze", at: [4824, 1713], r: 21, h: 14, e: 0.95 }, { kind: "spitze", at: [4898, 1695], r: 18, h: 12, e: 0.95 },
  { kind: "gestalt", at: [4235, 1980], r: [130, 430], form: "zahn", grate: 5, zack: 0.3 },
  { kind: "gestalt", at: [4600, 2180], r: [400, 170], form: "zahn", breit: 1.0, tief: 0.72, hang: 1.8, zack: 0.3, sattel: 0.24, max: 16 },
  // Schattengebirge: schroff, aber ebenso in einzelne Berge gegliedert
  { kind: "gestalt", at: [4228, 1990], r: [70, 290], form: "eis", neig: 0.1, breit: 0.95, tief: 0.8, hang: 1.8, zack: 0.3, grate: 5, rippen: 4, sattel: 0.2, klein: 0.5, zwilling: 0.35 },
  { kind: "spitze", at: [4215, 1877], r: 15, h: 15, e: 1.3 }, { kind: "spitze", at: [4213, 1932], r: 17, h: 17, e: 1.25 }, { kind: "spitze", at: [4218, 1980], r: 23, h: 21, e: 1.3 },
  { kind: "spitze", at: [4231, 2028], r: 22, h: 19, e: 1.25 }, { kind: "spitze", at: [4240, 2076], r: 21, h: 18, e: 1.2 }, { kind: "spitze", at: [4247, 2122], r: 22, h: 19, e: 1.25 }, { kind: "spitze", at: [4268, 2168], r: 25, h: 21, e: 1.25 },
  // Die Wälle um Mordor sind höher als in den Kartendaten
  { kind: "hoch", at: [4235, 1980], r: [130, 430], k: 1.35 }, { kind: "hoch", at: [4308, 1808], r: [46, 40], k: 0.55 }, { kind: "hoch", at: [4560, 1690], r: [420, 100], k: 1.3 }, { kind: "hoch", at: [4560, 2200], r: [420, 130], k: 1.3 },
  // Freier Grund im Graben und in Kankras Schlucht, damit Straße und Netze nicht an einer Wand hängen
  { kind: "hoch", at: [4243, 1943], r: [8, 18], k: 0.34 }, { kind: "hoch", at: [4212, 1897], r: [9, 8], k: 0.2 },
  // Tiefe Lücken zwischen den Hauptgipfeln des Aschengebirges
  { kind: "hoch", at: [4322, 1742], r: [9, 34], k: 0.5 }, { kind: "hoch", at: [4390, 1748], r: [11, 34], k: 0.55 }, { kind: "hoch", at: [4480, 1756], r: [13, 38], k: 0.5 }, { kind: "hoch", at: [4567, 1758], r: [10, 38], k: 0.5 }, { kind: "hoch", at: [4638, 1756], r: [10, 40], k: 0.5 }, { kind: "hoch", at: [4710, 1744], r: [9, 34], k: 0.55 }, { kind: "hoch", at: [4780, 1732], r: [11, 32], k: 0.6 },
  // Eigenart: das Aschengebirge zerrissen und weit gegliedert, sein Osten müde und ausgewaschen
  { kind: "art", at: [4500, 1745], r: [270, 75], steil: 0.95, dicht: 1.3, rau: 2.8 }, { kind: "art", at: [4850, 1710], r: [130, 60], steil: 0.75, dicht: 1.1, rau: 2.2, tal: 1.2 }, { kind: "art", at: [4530, 1850], r: [170, 75], steil: 0.75, dicht: 1.2, rau: 2.6 },
  { kind: "art", at: [4232, 2010], r: [80, 160], steil: 1.1, dicht: 1.25, rau: 2.6 },
  { kind: "art", at: [4215, 1800], r: [55, 60], steil: 1.2, dicht: 1.2, rau: 2.4 }, { kind: "art", at: [4256, 1905], r: [26, 75], steil: 0.7, dicht: 1.4, rau: 2.4 },
  { kind: "art", at: [4500, 2215], r: [210, 75], steil: 0.8, dicht: 1.3, rau: 2.6, tal: 1.25 }, { kind: "art", at: [4830, 2090], r: [150, 120], steil: 0.85, dicht: 1, rau: 2.2, tal: 1.3 },
  // Gipfel, die ihre Kette überragen
  gipfel(4424, 1753, 15, 6), gipfel(4526, 1755, 17, 7), gipfel(4606, 1757, 14, 5), gipfel(4672, 1738, 18, 7), gipfel(4820, 1710, 13, 4),
  gipfel(4217, 1929, 13, 5), gipfel(4231, 2019, 15, 6), gipfel(4243, 2073, 12, 4), gipfel(4249, 2119, 14, 5), gipfel(4268, 2164, 17, 7), gipfel(4212, 2248, 13, 4),
  gipfel(4383, 2205, 13, 4), gipfel(4454, 2201, 14, 6), gipfel(4534, 2201, 17, 7), gipfel(4596, 2189, 15, 6), gipfel(4702, 2196, 16, 6),
  // Udûn: Kesselrand mit dem Tor im Norden, Talboden, Riegel der Isenmünde
  grat(7, [4184, 1724, 6], [4190, 1711, 8], [4199, 1704, 7], [4206, 1701, 3]),
  grat(7, [4227, 1701, 4], [4237, 1704, 8], [4252, 1713, 7]),
  grat(4, [4192, 1722, 4], [4206, 1723, 6], [4214, 1726, 0]), // Wand über den Rüstkammern
  tal(8, [4212, 1724, 4], [4216, 1722, 7], [4231, 1737, 7]),
  grat(6, [4188, 1757, 5], [4206, 1758, 8], [4220, 1758, 7], [4231, 1754, 3]),
  grat(6, [4284, 1739, 4], [4265, 1747, 8], [4253, 1751, 6], [4247, 1751, 3]),
  tal(4, [4236, 1742, 5], [4239, 1757, 6], [4250, 1766, 4]),
  // Ephel Dúath: Hauptkamm, an den Pässen niedriger
  grat(7, [4181, 1738, 3], [4188, 1768, 3], [4199, 1792, 5], [4207, 1822, 6], [4211, 1839, 4]),
  grat(6, [4219, 1868, 5], [4214, 1880, 9], [4224, 1896, 10], [4230, 1910, 5], [4218, 1928, 10], [4226, 1944, 8], [4231, 1953, 3], [4222, 1970, 10], [4236, 1986, 9], [4243, 2000, 7], [4232, 2020, 10], [4246, 2034, 9], [4240, 2045, 3], [4228, 2060, 9], [4244, 2074, 11], [4248, 2090, 3], [4236, 2106, 9], [4250, 2120, 11], [4243, 2131, 5], [4252, 2148, 9], [4268, 2164, 11], [4274, 2178, 5], [4292, 2190, 8], [4320, 2218, 6]),
  // Scharten, wo sich zwei Quelltäler gegenüberliegen
  tal(2.5, [4214, 2047, 2], [4238, 2045, 7], [4258, 2042, 3]), tal(2.5, [4236, 2088, 3], [4249, 2091, 7], [4260, 2092, 3]), tal(2.2, [4222, 1951, 3], [4232, 1954, 6], [4240, 1956, 3]),
  // Seitengrate nach Ithilien, dazwischen die Quelltäler
  grat(6, [4186, 1772, 5], [4176, 1781, 5], [4173, 1784, 0]),
  grat(6, [4197, 1795, 6], [4184, 1799, 4], [4177, 1804, 0]),
  grat(6, [4206, 1828, 5], [4192, 1834, 6], [4189, 1837, 0]),
  grat(6, [4216, 1878, 4], [4200, 1884, 6], [4196, 1882, 0]),
  grat(6, [4221, 1898, 5], [4206, 1899, 6], [4192, 1904, 0]),
  grat(8, [4222, 1925, 5], [4208, 1931, 7], [4196, 1929, 0]),
  grat(5, [4208, 1931, 4], [4200, 1941, 3], [4190, 1943, 0]),
  grat(8, [4226, 1965, 5], [4212, 1972, 6], [4199, 1969, 5], [4192, 1973, 0]),
  grat(6, [4230, 1988, 3], [4214, 1992, 6], [4200, 1994, 3], [4192, 1992, 0]),
  grat(7, [4232, 2024, 5], [4214, 2028, 6], [4202, 2025, 0]),
  grat(9, [4236, 2060, 5], [4216, 2066, 7], [4210, 2065, 0]),
  grat(5, [4238, 2104, 4], [4218, 2103, 6], [4200, 2100, 4], [4192, 2101, 0]),
  grat(2.8, [4200, 2100, 1.6], [4184, 2102, 0]),
  grat(9, [4242, 2134, 5], [4222, 2138, 7], [4202, 2134, 6], [4198, 2136, 0]),
  grat(5.0, [4206, 2134.8, 4.4], [4188, 2140, 0]),
  grat(7, [4202, 2134, 3], [4192, 2150, 4], [4180, 2160, 2], [4167, 2168, 0]),
  tal(4, [4182, 1758, 6], [4173, 1757, 5], [4162, 1764, 3]),
  tal(4, [4190, 1812, 6], [4180, 1818, 5], [4171, 1822, 2]),
  tal(4, [4214, 1911, 5], [4189, 1916, 6], [4180, 1921, 2]),
  tal(4, [4206, 1949, 6], [4192, 1951, 6], [4179, 1953, 2]),
  tal(4, [4212, 2009, 6], [4192, 2003, 5], [4178, 2004, 2]),
  tal(4, [4216, 2048, 7], [4199, 2048, 7], [4187, 2041, 4]),
  tal(5, [4238, 2089, 8], [4212, 2084, 7], [4188, 2095, 6], [4163, 2107, 3]),
  tal(4, [4222, 2122, 6], [4200, 2113, 6], [4180, 2108, 4]),
  // Morgultal und Pass von Cirith Ungol: enger Einschnitt, darüber zwei Hörner
  tal(5, [4168, 1866, 1], [4190, 1861, 6], [4212, 1860, 9], [4226, 1856, 10], [4236, 1853, 9], [4247, 1854, 4]),
  tal(10, [4192, 1858, 3], [4210, 1857, 4]),
  gipfel(4227, 1838, 10, 7),
  gipfel(4231, 1869, 10, 8),
  grat(4, [4222, 1842, 4], [4234, 1843, 5], [4242, 1838, 2]),
  // Graben zwischen Schattengebirge und Morgai: windet sich, bricht zweimal zur Ebene durch. Die Morgai ist niedriger und in Stücke zerlegt
  tal(3, [4203, 1776, 4], [4213, 1786, 9], [4210, 1798, 9], [4222, 1808, 9], [4219, 1822, 8], [4228, 1834, 5]),
  tal(2.2, [4213, 1788, 5], [4228, 1786, 8], [4244, 1790, 5]),
  tal(2.5, [4236, 1876, 5], [4232, 1888, 5], [4240, 1900, 5], [4236, 1914, 5], [4246, 1926, 4.5], [4262, 1929, 4.5], [4280, 1932, 4]),
  tal(2.5, [4246, 1926, 3], [4238, 1938, 4.5], [4245, 1952, 4.5], [4238, 1964, 4], [4250, 1974, 4], [4268, 1972, 4], [4284, 1964, 3]),
  tal(1.8, [4226, 1900, 4], [4236, 1904, 5]), tal(1.8, [4224, 1936, 4], [4238, 1939, 5]), tal(1.8, [4230, 1974, 4], [4240, 1966, 5]),
  grat(4, [4225, 1770, 3], [4232, 1779, 5], [4240, 1783, 0]),
  grat(4, [4222, 1794, 3], [4234, 1800, 6], [4232, 1814, 6], [4242, 1826, 3], [4248, 1834, 0]),
  grat(4, [4243, 1876, 4], [4250, 1888, 7], [4247, 1900, 5], [4256, 1912, 7], [4258, 1921, 3], [4270, 1924, 0]),
  grat(4, [4250, 1888, 4], [4262, 1884, 3], [4268, 1888, 0]), grat(4, [4256, 1910, 4], [4270, 1910, 4], [4280, 1917, 0]),
  grat(4, [4254, 1936, 4], [4260, 1946, 7], [4254, 1957, 5], [4258, 1964, 3]),
  grat(4, [4260, 1946, 4], [4274, 1944, 4], [4286, 1950, 0]),
  // Schattengebirge südlich des Morgai: Rippen nach Osten, Bäche nach Nurn
  grat(6, [4246, 2028, 4], [4260, 2034, 6], [4272, 2028, 4], [4290, 2034, 2], [4306, 2041, 0]), grat(4, [4272, 2028, 4], [4283, 2021, 3], [4296, 2022, 0]), grat(3.5, [4260, 2034, 4], [4268, 2044, 0]),
  grat(6, [4248, 2064, 4], [4262, 2070, 7], [4274, 2064, 4], [4286, 2068, 0]), grat(4.5, [4262, 2070, 5], [4276, 2078, 4], [4298, 2083, 0]), grat(3.5, [4274, 2064, 3], [4282, 2057, 0]),
  grat(6, [4252, 2110, 4], [4264, 2116, 6], [4276, 2110, 3], [4284, 2103, 0]), grat(3.5, [4264, 2116, 4], [4280, 2121, 0]),
  grat(6, [4262, 2153, 4], [4280, 2153, 5], [4295, 2147, 0]),
  tal(4, [4256, 2042, 6], [4279, 2042, 5], [4303, 2055, 2]),
  tal(4, [4256, 2090, 6], [4275, 2091, 5], [4292, 2096, 2]),
  tal(4, [4258, 2131, 7], [4275, 2131, 5], [4289, 2131, 2]),
  tal(4, [4256, 2012, 5], [4279, 2010, 5], [4303, 2015, 2]),
  // Riegel südlich von Gorgoroth
  { kind: "art", at: [4290, 1992], r: [55, 26], steil: 0.75, dicht: 1.1, rau: 3 },
  grat(8, [4262, 1996, 2], [4278, 1986, 5], [4292, 1992, 3], [4315, 1974, 5], [4338, 1958, 5], [4356, 1950, 3], [4378, 1946, 0]),
  grat(5, [4300, 1984, 3], [4306, 1998, 4], [4316, 2009, 0]),
  grat(5, [4318, 1972, 3], [4308, 1958, 4], [4302, 1945, 0]),
  grat(5, [4338, 1960, 3], [4348, 1974, 3], [4363, 1982, 0]),
  grat(5, [4290, 1988, 3], [4284, 1972, 3], [4287, 1959, 0]),
  // Knoten im Südwesten: Ausläufer nach Harondor, dazwischen die Quellen des Harnen
  grat(10, [4272, 2200, 4], [4256, 2214, 6], [4238, 2224, 6], [4218, 2240, 8], [4206, 2256, 8], [4203, 2259, 0]),
  grat(5.5, [4208.4, 2252.8, 6.3], [4180, 2280, 0]),
  grat(8, [4244, 2150, 3], [4228, 2160, 5], [4206, 2172, 6], [4190, 2180, 5], [4175, 2198, 0]),
  grat(4.4, [4180.7, 2191.7, 4], [4172, 2206, 0]),
  grat(8, [4298, 2205, 3], [4312, 2228, 6], [4318, 2250, 6], [4326, 2272, 5], [4327, 2276, 0]),
  grat(4.4, [4324.5, 2268, 3.7], [4333, 2290, 0]),
  grat(6, [4206, 2256, 4], [4198, 2253, 0]),
  tal(5, [4256, 2199, 6], [4232, 2207, 5], [4205, 2204, 5], [4187, 2236, 4], [4166, 2258, 2]),
  tal(5, [4259, 2231, 5], [4282, 2246, 5], [4268, 2269, 5], [4250, 2272, 4], [4218, 2294, 2]),
  tal(4, [4244, 2170, 5], [4229, 2180, 5], [4208, 2198, 4]),
  // Südketten: gebrochener Kamm von Nurn bis Khand
  grat(6, [4320, 2218, 5], [4338, 2206, 9], [4358, 2216, 3], [4380, 2204, 10], [4400, 2220, 9], [4414, 2228, 3], [4434, 2214, 9], [4454, 2200, 11], [4474, 2212, 7], [4492, 2224, 3], [4514, 2218, 5], [4534, 2200, 11], [4558, 2214, 9], [4574, 2208, 3], [4596, 2188, 11], [4618, 2204, 8], [4636, 2210, 3], [4656, 2198, 8], [4678, 2196, 2], [4702, 2196, 10], [4726, 2178, 7], [4744, 2152, 8], [4762, 2122, 4], [4792, 2112, 2], [4824, 2108, 5], [4844, 2082, 4], [4860, 2048, 3], [4880, 2030, 5], [4906, 2026, 2], [4932, 2026, 5], [4962, 2022, 0]),
  grat(6, [4350, 2221, 3], [4346, 2204, 4], [4350, 2199, 0]),
  grat(6, [4392, 2216, 3], [4398, 2198, 5], [4393, 2189, 0]),
  grat(6, [4440, 2214, 3], [4436, 2196, 5], [4445, 2182, 0]),
  grat(5, [4478, 2216, 3], [4474, 2200, 4], [4482, 2188, 3], [4479, 2175, 0]),
  grat(7, [4532, 2205, 4], [4528, 2186, 6], [4538, 2170, 4], [4536, 2162, 0]),
  grat(5, [4528, 2186, 3], [4518, 2174, 3], [4517, 2168, 0]),
  grat(6, [4600, 2192, 3], [4612, 2172, 6], [4622, 2156, 4], [4630, 2149, 0]),
  grat(5, [4650, 2198, 3], [4656, 2180, 4], [4655, 2176, 0]),
  grat(6, [4700, 2188, 3], [4694, 2168, 4], [4700, 2149, 0]),
  grat(8, [4382, 2226, 4], [4384, 2244, 6], [4376, 2262, 4], [4378, 2268, 0]),
  grat(4.4, [4376.9, 2260, 2.2], [4384, 2281, 0]),
  grat(7, [4432, 2226, 4], [4438, 2246, 6], [4435, 2258, 0]),
  grat(5, [4438, 2246, 3], [4450, 2256, 3], [4452, 2260, 0]),
  grat(6, [4496, 2226, 4], [4502, 2246, 5], [4495, 2262, 0]),
  grat(7, [4540, 2215, 4], [4548, 2236, 6], [4560, 2252, 4], [4559, 2258, 0]),
  grat(6, [4590, 2205, 3], [4598, 2228, 5], [4594, 2236, 0]),
  grat(3.3, [4598, 2228, 3.6], [4591, 2244, 0]),
  grat(6, [4650, 2210, 3], [4658, 2230, 5], [4651, 2247, 0]),
  grat(7, [4700, 2206, 3], [4702, 2228, 5], [4710, 2238, 0]),
  grat(6, [4735, 2188, 3], [4756, 2202, 5], [4772, 2212, 0]),
  grat(7, [4806, 2118, 3], [4808, 2144, 5], [4819, 2166, 0]),
  grat(6, [4745, 2136, 3], [4738, 2108, 5], [4743, 2092, 0]),
  grat(6, [4790, 2108, 3], [4780, 2086, 5], [4783, 2071, 0]),
  grat(7, [4846, 2072, 3], [4828, 2054, 5], [4817, 2038, 0]),
  grat(3.9, [4822, 2045, 2.6], [4818, 2021, 0]),
  grat(7, [4868, 2034, 3], [4858, 2008, 5], [4844, 1992, 3], [4842, 1986, 0]),
  grat(6, [4925, 2022, 3], [4932, 2000, 4], [4922, 1979, 0]),
  // Seitentäler, die schräg in die Bäche münden, und Scharten im Kamm
  tal(2, [4396, 2229, 4], [4404, 2236, 5]), tal(2, [4428, 2226, 4], [4418, 2240, 6], [4411, 2248, 4]), tal(2, [4456, 2214, 4], [4466, 2230, 6], [4478, 2242, 5]), tal(2, [4498, 2232, 4], [4486, 2242, 5]),
  tal(2, [4516, 2226, 4], [4524, 2242, 6], [4522, 2262, 4]), tal(2, [4572, 2218, 4], [4584, 2230, 6], [4592, 2240, 4]), tal(2, [4622, 2214, 4], [4626, 2232, 6], [4616, 2250, 3]), tal(2, [4660, 2210, 4], [4672, 2220, 5], [4682, 2224, 4]),
  tal(2, [4366, 2208, 4], [4372, 2194, 5], [4366, 2182, 2]), tal(2, [4416, 2214, 4], [4414, 2200, 6], [4422, 2184, 3]), tal(2, [4556, 2200, 4], [4562, 2184, 7], [4554, 2166, 3]), tal(2, [4576, 2196, 5], [4582, 2176, 6], [4590, 2158, 3]), tal(2, [4628, 2196, 4], [4638, 2182, 6], [4640, 2164, 3]),
  tal(2.5, [4752, 2132, 3], [4766, 2128, 7], [4782, 2124, 7], [4800, 2118, 4]), // Pass der Abgabenwagen
  // Vorberge gegen Harad: Quellmulden der kurzen Bäche
  gipfel(4322, 2292, 22, 4), gipfel(4298, 2300, 20, 3.5), gipfel(4274, 2300, 19, 3), gipfel(4345, 2300, 15, 2.5), gipfel(4312, 2314, 11, 2), gipfel(4256, 2304, 13, 1.8),
  grat(5, [4226, 2220, 5], [4206, 2222, 3], [4186, 2226, 0]),
  tal(4, [4356, 2232, 6], [4354, 2250, 4], [4355, 2271, 1]),
  tal(4, [4411, 2232, 6], [4406, 2254, 4], [4407, 2271, 1]),
  tal(4, [4477, 2236, 6], [4466, 2256, 4], [4466, 2268, 1]),
  tal(4, [4505, 2198, 6], [4500, 2182, 4], [4499, 2160, 1]),
  tal(4, [4674, 2190, 5], [4676, 2170, 4], [4678, 2141, 1]),
  // Aschengebirge: kein gerader Kamm, sondern Bergzüge, die sich schräg hintereinander schieben. Dazwischen Schluchten
  grat(6, [4252, 1712, 4], [4270, 1722, 8], [4292, 1730, 10], [4312, 1745, 7], [4322, 1758, 5], [4330, 1768, 0]),
  grat(4, [4292, 1730, 5], [4286, 1744, 6], [4274, 1753, 0]),
  grat(5, [4306, 1722, 3], [4328, 1727, 8], [4350, 1738, 11], [4366, 1752, 7], [4372, 1766, 3]),
  grat(4, [4350, 1738, 5], [4342, 1752, 6], [4344, 1764, 0]),
  grat(6, [4372, 1736, 5], [4396, 1742, 9], [4424, 1754, 11], [4446, 1770, 6], [4452, 1780, 0]),
  grat(5, [4506, 1744, 6], [4486, 1752, 10], [4470, 1762, 8], [4464, 1771, 0]),
  grat(6, [4506, 1744, 6], [4526, 1756, 12], [4548, 1764, 8], [4558, 1780, 6], [4552, 1796, 0]),
  grat(4, [4526, 1756, 6], [4516, 1772, 7], [4504, 1784, 0]),
  grat(6, [4552, 1744, 4], [4582, 1746, 8], [4606, 1758, 12], [4622, 1776, 8], [4626, 1794, 5]),
  grat(4, [4606, 1758, 6], [4592, 1770, 7], [4586, 1784, 0]),
  grat(6, [4700, 1730, 5], [4672, 1738, 11], [4652, 1752, 9], [4646, 1768, 7], [4654, 1784, 3]),
  grat(5, [4672, 1738, 6], [4682, 1754, 9], [4698, 1766, 6], [4702, 1784, 0]),
  grat(5, [4700, 1732, 5], [4726, 1736, 9], [4744, 1748, 6], [4752, 1760, 0]),
  grat(6, [4738, 1722, 5], [4766, 1724, 7], [4790, 1734, 9], [4812, 1742, 6], [4830, 1750, 0]),
  grat(5, [4800, 1716, 5], [4822, 1710, 9], [4846, 1716, 6], [4858, 1722, 0]),
  grat(5, [4822, 1710, 4], [4816, 1724, 6], [4824, 1734, 0]),
  grat(5, [4872, 1700, 5], [4896, 1694, 8], [4920, 1690, 5], [4950, 1680, 5], [4982, 1672, 0]),
  // Schluchten zwischen den Zügen, einige bis in den Kamm
  tal(2, [4304, 1728, 3], [4316, 1737, 6], [4324, 1750, 7], [4338, 1760, 6], [4346, 1772, 3]),
  tal(1.5, [4338, 1746, 3], [4332, 1754, 5]),
  tal(2, [4364, 1735, 4], [4376, 1746, 7], [4384, 1762, 3]),
  tal(2.2, [4444, 1750, 5], [4452, 1758, 8], [4456, 1772, 6], [4470, 1788, 3]),
  tal(2, [4494, 1758, 5], [4488, 1770, 6], [4494, 1786, 3]),
  tal(2.4, [4538, 1745, 3], [4556, 1755, 7], [4568, 1766, 6], [4566, 1780, 5], [4574, 1794, 3]),
  tal(1.6, [4588, 1758, 3], [4576, 1764, 5], [4569, 1768, 3]),
  tal(2.2, [4632, 1738, 4], [4636, 1750, 8], [4630, 1762, 6], [4638, 1776, 6], [4640, 1790, 5]),
  tal(2, [4664, 1752, 3], [4666, 1766, 6], [4678, 1786, 4]),
  tal(2, [4712, 1744, 4], [4719, 1756, 5], [4726, 1768, 3]),
  tal(2, [4752, 1730, 4], [4764, 1742, 5], [4768, 1752, 3]),
  // Vorberge nach Norden: niedrig, ungleich weit, schräg zum Kamm. Dazwischen die Quellmulden der Bäche zur Braunen Ebene und nach Rhûn
  grat(5, [4262, 1716, 3], [4274, 1703, 0]), grat(6, [4330, 1727, 2.5], [4350, 1717, 0]), grat(5, [4396, 1741, 3], [4384, 1729, 0]),
  grat(6, [4486, 1752, 2.5], [4494, 1741, 1.5], [4508, 1734, 0]), grat(6, [4582, 1745, 2.5], [4600, 1735, 1.5], [4622, 1728, 0]),
  grat(6, [4642, 1734, 1.8], [4630, 1722, 0]), grat(6, [4672, 1734, 2], [4660, 1719, 0]), grat(5, [4690, 1730, 1.6], [4697, 1716, 0]),
  grat(5, [4746, 1722, 2], [4738, 1707, 0]), grat(5, [4766, 1722, 2.5], [4777, 1710, 0]), grat(5, [4790, 1714, 2], [4783, 1698, 0]), grat(6, [4838, 1706, 2.5], [4846, 1692, 0]),
  // Sporn, auf dem Barad-dûr steht
  grat(8, [4424, 1757, 4], [4410, 1767, 8], [4396, 1776, 9], [4386, 1787, 9], [4380, 1798, 5]),
  grat(5, [4410, 1767, 4], [4420, 1781, 4], [4418, 1794, 0]),
  grat(5, [4396, 1776, 4], [4380, 1775, 4], [4366, 1781, 0]),
  // Langer Sporn zwischen Gorgoroth und Nurn
  grat(9, [4660, 1765, 2], [4650, 1795, 3], [4612, 1812, 4], [4580, 1832, 5], [4540, 1850, 5], [4500, 1866, 4], [4470, 1884, 4], [4440, 1900, 4], [4412, 1912, 2], [4392, 1920, 0]),
  grat(5, [4612, 1812, 3], [4596, 1800, 5], [4590, 1785, 0]),
  grat(6, [4560, 1842, 3], [4546, 1828, 5], [4536, 1813, 0]),
  grat(5, [4510, 1864, 3], [4498, 1848, 4], [4493, 1844, 0]),
  grat(5, [4462, 1888, 3], [4448, 1876, 0]),
  grat(6, [4632, 1804, 3], [4640, 1822, 5], [4634, 1841, 0]),
  grat(6, [4548, 1848, 3], [4556, 1868, 5], [4548, 1884, 3], [4552, 1893, 0]),
  grat(5, [4500, 1866, 3], [4508, 1888, 5], [4500, 1905, 0]),
  grat(4, [4430, 1904, 3], [4426, 1920, 3], [4432, 1935, 0]),
  // Schicksalsberg: flaches Schlackenfeld, erstarrte Laven laufen als Rippen in die Ebene. Südlich der Straße ist nichts mehr, der Berg steht frei
  gipfel(4309, 1806, 36, 3),
  { kind: "frei", at: [4306, 1866], r: [70, 22] },
  grat(5, [4285, 1803, 3.5], [4278, 1796, 5], [4271, 1796, 0]),
  grat(5, [4281, 1813, 2.8], [4271, 1818, 4], [4260, 1817, 0]),
  grat(4, [4289, 1821, 2.8], [4279, 1820, 4], [4274, 1826, 0]),
  gipfel(4340, 1771, 12, 8), kar(4340, 1769, 3.5, 3), // Aschekegel, seine Glut zeichnet motive.js
  grat(4.5, [4334, 1804, 2.8], [4340, 1798, 4], [4349, 1799, 0]),
];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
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
};
