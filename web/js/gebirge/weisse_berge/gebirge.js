/**
 * Weißes Gebirge (Ered Nimrais) mit Dwimorberg und Leuchtfeuer-Bergen. Nur Daten und Formen, keine Importe: Diese Datei lädt auch die Grundlage der Zeichnungen.
 * Felder: gebirge/README.md. Motive mit eigener Zeichnung gehören nach motive.js.
 */

/** Umrisse [x, y, rx, ry] und Aussehen. */
export const RANGES = [
  { name: "Weißes Gebirge", shapes: [[3790, 1820, 360, 105], [3420, 1800, 110, 80], [3560, 1725, 175, 120]], style: { form: "chalk", slim: 1.06, tall: 1.06 },
    land: { rough: 0.85, facet: 0.8, snow: 0.7, meadow: 0.27, forest: 0.45, rock: ["ROCK_L", "SNOW_S", 0.3], shade: ["ROCK_M", "ROCK_D", 0.35], scree: ["ROCK_L", "HILL_L", 0.4] } },
];

/** Teilstücke mit eigenem Gesicht: { shapes, land }, ändern nur, was darin steht. */
export const ZONES = [
  // Andrast: alter, vom Seewind geschliffener Kamm, dürres Gras, kein Schnee
  { shapes: [[3185, 1850, 52, 62], [3125, 1935, 56, 58], [3095, 2030, 62, 70], [3040, 2110, 84, 56]],
    land: { rock: ["ROCK_M", "STONE", 0.4], shade: ["ROCK_D", "ROCK_M", 0.4], grass: ["HILL_M", "THATCH", 0.22], snow: 1, meadow: 0.3, forest: 0.14, facet: 0.35 } },
  // Westarm: bleiche Kalkwände, oben kahl, Schnee nur auf den höchsten Stücken
  { shapes: [[3330, 1775, 125, 44], [3440, 1772, 70, 44]],
    land: { rock: ["ROCK_L", "STONE_L", 0.5], snow: 0.8, meadow: 0.24, facet: 0.7 } },
  // Pinnath Gelin und die Hügel von Anfalas: grüne Rücken, kein Fels
  { shapes: [[3400, 1910, 105, 62], [3330, 1985, 90, 60], [3500, 1965, 85, 50], [3250, 1965, 60, 50], [3230, 2080, 50, 50]],
    land: { grass: ["HILL_L", "GRASS", 0.35], snow: 1, meadow: 0.9, forest: 0.16, rough: 0.3, facet: 0 } },
  // Täler und Seitenkämme nach Süden: Lamedon, Lebennin, Lossarnach. Matten und Bergwald bis weit hinauf
  { shapes: [[3700, 1862, 70, 62], [3800, 1872, 70, 50], [3900, 1896, 80, 56], [4000, 1902, 70, 50], [4066, 1912, 44, 34]],
    land: { grass: ["HILL_M", "GRASS_L", 0.4], wood: ["PINE_M", "LEAF_D", 0.4], snow: 0.94, meadow: 0.44, forest: 0.62, rough: 0.7, facet: 0.6 } },
  // Hochlagen um Thrihyrne und Starkhorn: das Dach des Gebirges, kantig und weiß
  { shapes: [[3570, 1722, 78, 58], [3625, 1748, 44, 30]],
    land: { rock: ["ROCK_L", "WHITE_D", 0.4], snow: 0.66, meadow: 0.22, facet: 1, rough: 1 } },
  // Vorberge der Leuchtfeuer über Anórien: erdiger Fels, Matten, dunkler Bergwald, kein Schnee
  { shapes: [[3860, 1772, 56, 22], [3930, 1784, 52, 24], [4000, 1804, 48, 26], [4056, 1832, 36, 22]],
    land: { rock: ["ROCK_M", "ROCK_L", 0.45], shade: ["ROCK_D", "ROCK_M", 0.4], grass: ["HILL_M", "HILL_L", 0.4], snow: 1, meadow: 0.42, forest: 0.72, facet: 0.55 } },
  // Halifirien: Eichen und Birken bis an die Kuppe
  { shapes: [[3847, 1780, 22, 18]], land: { snow: 1, grass: ["HILL_M", "GRASS", 0.4], wood: ["LEAF_D", "LEAF_M", 0.45], meadow: 0.95, forest: 1, facet: 0.2, rough: 0.5 } },
  // Calenhad: rund und oben von Rasen bedeckt
  { shapes: [[3884, 1788, 17, 16]], land: { snow: 1, grass: ["GRASS_L", "HILL_L", 0.4], meadow: 1, forest: 0.1, facet: 0, rough: 0.35 } },
  // Min-Rimmon: eine Gruppe von Felszacken
  { shapes: [[3914, 1797, 19, 17]], land: { snow: 1, rock: ["ROCK_L", "STONE", 0.5], shade: ["ROCK_D", "ROCK_M", 0.2], meadow: 0.14, forest: 0.25, facet: 1, rough: 1.4 } },
  // Erelas: baumloser grüner Hang
  { shapes: [[3964, 1806, 20, 18]], land: { snow: 1, grass: ["HILL_L", "GRASS", 0.5], meadow: 0.95, forest: 0, facet: 0.1, rough: 0.45 } },
  // Nardol: rostiger Fels, vom Steinbruch gezeichnet
  { shapes: [[4007, 1812, 19, 17]], land: { snow: 1, rock: ["ROCK_L", "EARTH", 0.32], shade: ["ROCK_D", "BARK", 0.3], meadow: 0.26, forest: 0.5, facet: 0.9, rough: 1.1 } },
  // Eilenach: ragt schmal aus dem Drúadan-Wald
  { shapes: [[4040, 1834, 19, 17]], land: { snow: 1, grass: ["HILL_D", "PINE_M", 0.4], wood: ["PINE_D", "MIRK_M", 0.4], meadow: 0.55, forest: 1, facet: 0.9, rough: 1 } },
  // Amon Dîn, der stille Berg: kahl, steinig, dürres Gras
  { shapes: [[4072, 1856, 16, 14]], land: { snow: 1, rock: ["STONE", "THATCH", 0.2], shade: ["ROCK_D", "ROCK_M", 0.5], grass: ["THATCH", "HILL_M", 0.5], meadow: 0.5, forest: 0, facet: 0.5 } },
  // Steinkarrental: der vergessene Weg der Druedain liegt in Wiesen und Kiefern, nicht im Schnee
  { shapes: [[4036, 1842, 34, 15]],
    land: { grass: ["HILL_M", "GRASS_L", 0.35], wood: ["PINE_M", "PINE_D", 0.3], snow: 1, meadow: 0.6, forest: 0.7, rough: 0.5, facet: 0.3 } },
  // Mindolluin: der blaue Berg über der Weißen Stadt mit Schnee auf dem Haupt
  { shapes: [[4080, 1882, 32, 20]],
    land: { rock: ["ROCK_L", "ROOF_B", 0.14], shade: ["ROCK_D", "ROOF_BD", 0.3], snow: 0.8, meadow: 0.24, facet: 1 } },
  // Dwimorberg: das dunkle Herz, schwarzer Fels, auf dem kein Schnee bleibt. Farben mischen sich zwischen Zonen nicht, darum drei Stufen nach innen
  { shapes: [[3699, 1754, 58, 38]],
    land: { rock: ["ROCK_L", "ROCK_M", 0.45], shade: ["ROCK_M", "ROCK_D", 0.55], snow: 0.78 } },
  { shapes: [[3699, 1755, 43, 28], [3676, 1748, 22, 18]],
    land: { rock: ["ROCK_L", "MORD_M", 0.45], shade: ["ROCK_D", "MORD_M", 0.3], grass: ["HILL_M", "HILL_D", 0.6], scree: ["ROCK_M", "ROCK_D", 0.4], snow: 0.88, meadow: 0.22, forest: 0.7, facet: 0.9, rough: 1.1 } },
  { shapes: [[3699, 1756, 27, 17], [3675, 1747, 12, 11]],
    land: { rock: ["ROCK_L", "MORD_M", 0.68], shade: ["ROCK_D", "MORD_M", 0.6], grass: ["HILL_D", "MOSS", 0.3], wood: ["MIRK_D", "PINE_D", 0.5], scree: ["ROCK_D", "ROCK_M", 0.5], snow: 1, meadow: 0.2, forest: 0.9, facet: 1, rough: 1.3 } },
  { shapes: [[3682, 1731, 24, 18]], land: { meadow: 0.62, forest: 0, grass: ["HILL_M", "GRASS", 0.5] } }, // das Firienfeld
];

/** Berge mit eigenem Namen. */
export const HEROES = {
  mtn_crag_0: { form: "haunted", tones: "grim", hide: true }, // Dwimorberg: steht als Gelände da, siehe TERRAIN, das Dunkle Tor an seinem Fuß
};

/** Eigene Berge [x, Fuß, Höhe, Sprite], wo eine Lücke bleibt. */
export const PEAKS = [];

/** Grate, Gipfel, Täler, Kare und freie Flächen, siehe gebirge/README.md. */
export const TERRAIN = [
  // Berge, in denen Tore, Höhlen und Wasserfälle sitzen. at: Fuß des Motivs
  { kind: "ruecken", at: [3116, 2002], h: 11 }, // Höhle von Andrast
  { kind: "ruecken", at: [3602, 1808], h: 14 }, // Quelle des Morthond
  // Gestalt der einzelnen Berge, siehe STIL in tools/web_export/berge.py
  { kind: "gestalt", at: [3700, 1800], r: [520, 220], form: "alp" },
  // Pinnath Gelin und Anfalas: runde grüne Rücken
  { kind: "gestalt", at: [3400, 1945], r: [130, 72], form: "huegel" }, { kind: "gestalt", at: [3240, 2020], r: [62, 90], form: "huegel" },
  // Benannte Gipfel mit fester Höhe, zuerst der Hauptberg, dann seine Schultern
  { kind: "spitze", at: [4080, 1880], r: 26, h: 21, e: 1.05 }, { kind: "spitze", at: [4055, 1873], r: 12, h: 14 }, // Mindolluin: breite Schultern über Minas Tirith
  { kind: "spitze", at: [3635, 1751], r: 17, h: 22, e: 1.2 }, // Starkhorn: spitzes Horn am Ende des Hargtals
  { kind: "spitze", at: [3698, 1757], r: 18, h: 19, e: 0.9 }, // Dwimorberg: schwerer dunkler Klotz neben dem Tor. Näher am Tor verlöre es seinen ebenen Platz
  { kind: "spitze", at: [3705, 1723], r: 9, h: 16.5, e: 1.3 }, { kind: "grat", w: 5, pts: [[3693, 1719, 4], [3698, 1725, 9], [3705, 1723, 8], [3712, 1729, 11], [3719, 1726, 7], [3726, 1731, 3]] }, // Írensaga: gezackt wie eine Säge
  { kind: "spitze", at: [3543, 1683], r: 10, h: 17, e: 1.3 }, { kind: "spitze", at: [3557, 1688], r: 12, h: 20.5, e: 1.35 }, { kind: "spitze", at: [3571, 1692], r: 10, h: 16.5, e: 1.3 }, // Thrihyrne: drei Hörner südlich der Klamm
  { kind: "spitze", at: [3573, 1649], r: 17, h: 14, e: 0.9 }, { kind: "spitze", at: [3560, 1650], r: 13, h: 10 }, { kind: "spitze", at: [3586, 1649], r: 12, h: 9 }, // Fels, an dem Helms Klamm lehnt
  { kind: "spitze", at: [3708, 1868], r: 12, h: 14 }, { kind: "spitze", at: [3738, 1868], r: 12, h: 12 }, // Sattel von Tarlangs Hals
  // Die Kette ist bei den Pfaden der Toten geschlossen: Der Weg vom Dunklen Tor nach Erech führt unter ihr hindurch
  { kind: "tunnel", at: [3671, 1776], r: 10.5 },
  { kind: "grund", h: 0.4, saum: 2, rand: [[3661.5, 1779], [3665, 1777.4], [3671, 1777.4], [3673.4, 1779], [3673, 1784], [3671, 1790], [3661.5, 1789]] }, // ebener Talgrund vor dem Ausgang der Pfade der Toten
  { kind: "grat", w: 13, pts: [[3644, 1768, 14], [3658, 1773, 14], [3672, 1774, 12], [3686, 1770, 14], [3700, 1764, 14]] },
  { kind: "spitze", at: [3657, 1773], r: 14, h: 14, e: 1.2 }, { kind: "spitze", at: [3671, 1776], r: 12, h: 10.5, e: 1.1 }, { kind: "spitze", at: [3687, 1773], r: 14, h: 14.5, e: 1.2 },
  // Der westliche Arm läuft ohne Lücke bis in die Berge von Andrast
  { kind: "grat", w: 20, pts: [[3372, 1768, 14], [3340, 1776, 13], [3308, 1766, 11], [3276, 1772, 12], [3246, 1764, 11], [3218, 1778, 12], [3196, 1798, 14]] },
  { kind: "spitze", at: [3338, 1778], r: 20, h: 13 }, { kind: "spitze", at: [3300, 1768], r: 21, h: 12 }, { kind: "spitze", at: [3262, 1772], r: 22, h: 13 }, { kind: "spitze", at: [3226, 1776], r: 20, h: 12.5 },
  // Eigenart: Dach des Gebirges schroff, Süden breiter und ruhiger, Westen vom Seewind geschliffen
  { kind: "art", at: [3820, 1850], r: [330, 90], steil: 0.9, dicht: 0.8, rau: 1.4, tal: 1.25 },
  { kind: "art", at: [3590, 1735], r: [130, 50], steil: 1.25, dicht: 1, rau: 1.2 },
  { kind: "art", at: [3420, 1930], r: [190, 110], steil: 0.55, dicht: 0.6, rau: 0.7, tal: 1.2 }, // Pinnath Gelin: runde Rücken
  { kind: "art", at: [3260, 2080], r: [80, 70], steil: 0.55, dicht: 0.6, rau: 0.7 },
  { kind: "art", at: [3115, 1970], r: [110, 190], steil: 0.8, dicht: 0.7, rau: 1.5, tal: 1.15 }, // Andrast
  { kind: "art", at: [3696, 1755], r: [22, 17], steil: 1.5, dicht: 0.7, rau: 1.4 }, // Dwimorberg: Wände
  { kind: "art", at: [3707, 1726], r: [18, 9], steil: 1.6, dicht: 1.2, rau: 1.6 }, // Írensaga
  // Leuchtfeuer: Höhe und Gipfel setzt export_gebirge.py, hier bekommt jeder seine Gestalt
  { kind: "art", at: [3847, 1783], r: [24, 18], steil: 0.7, dicht: 0.6, rau: 0.6 }, // Halifirien: runder Waldberg
  { kind: "art", at: [3884, 1790], r: [18, 15], steil: 0.6, dicht: 0.5, rau: 0.4 }, // Calenhad: Rasenkuppe
  { kind: "art", at: [3914, 1799], r: [20, 16], steil: 1.6, dicht: 1.5, rau: 1.9 }, // Min-Rimmon: Felszacken
  { kind: "art", at: [3964, 1809], r: [20, 16], steil: 0.7, dicht: 0.7, rau: 0.5 }, // Erelas: glatter grüner Berg
  { kind: "art", at: [4007, 1815], r: [20, 16], steil: 1.1, dicht: 1, rau: 1.3 }, // Nardol: gebrochener Fels
  { kind: "art", at: [4040, 1838], r: [18, 15], steil: 1.7, dicht: 0.8, rau: 1.2 }, // Eilenach: schmal und steil
  { kind: "art", at: [4072, 1859], r: [16, 13], steil: 0.9, dicht: 0.7, rau: 1 }, // Amon Dîn: kahler Buckel
  // Ausläufer werden niedriger und verlieren sich im Vorland
  { kind: "hoch", at: [4041, 1932], r: [20, 34], k: 0.5 }, { kind: "hoch", at: [4005, 1918], r: [18, 28], k: 0.6 }, { kind: "hoch", at: [3932, 1932], r: [30, 26], k: 0.62 },
  { kind: "hoch", at: [3850, 1925], r: [34, 28], k: 0.7 }, { kind: "hoch", at: [3528, 1808], r: [20, 26], k: 0.7 }, { kind: "hoch", at: [3580, 1822], r: [22, 24], k: 0.65 },
  { kind: "hoch", at: [3622, 1795], r: [18, 16], k: 0.7 }, { kind: "hoch", at: [3676, 1900], r: [26, 24], k: 0.7 },
  // Pinnath Gelin: niedrig, sonst liegen die Bachbetten hoch und brechen als grüne Platten mit gerader Kante ab
  { kind: "hoch", at: [3405, 1945], r: [125, 66], k: 0.4 }, { kind: "hoch", at: [3240, 2030], r: [55, 80], k: 0.5 },
  // Um jedes Leuchtfeuer bleibt es niedrig, sonst steht der Holzstoß am Hang eines fremden Bergs statt auf dem Gipfel
  { kind: "hoch", at: [3847, 1778], r: [20, 17], k: 0.3 },
  { kind: "hoch", at: [3884, 1785], r: [20, 17], k: 0.3 },
  { kind: "hoch", at: [3914, 1794], r: [20, 17], k: 0.3 },
  { kind: "hoch", at: [3964, 1804], r: [20, 17], k: 0.3 },
  { kind: "hoch", at: [4007, 1810], r: [17, 17], k: 0.3 },
  { kind: "hoch", at: [4040, 1833], r: [17, 17], k: 0.3 },
  { kind: "hoch", at: [4072, 1854], r: [17, 17], k: 0.3 },
  // Westarm: läuft nach Westen aus, Gipfel und Sättel ungleich hoch. An den Bächen Sättel, sonst bricht der Kamm dort senkrecht ab
  { kind: "hoch", at: [3452, 1772], r: [62, 58], k: 0.78 }, { kind: "hoch", at: [3385, 1775], r: [62, 58], k: 0.66 }, { kind: "hoch", at: [3300, 1778], r: [76, 58], k: 0.56 }, { kind: "hoch", at: [3238, 1780], r: [38, 50], k: 0.45 },
  { kind: "hoch", at: [3425, 1764], r: [13, 40], k: 0.52 }, { kind: "hoch", at: [3364, 1776], r: [14, 40], k: 0.42 }, { kind: "hoch", at: [3322, 1778], r: [14, 40], k: 0.44 },
  { kind: "hoch", at: [3449, 1764], r: [11, 13], k: 0.9 }, { kind: "hoch", at: [3393, 1766], r: [13, 13], k: 0.8 }, { kind: "hoch", at: [3297, 1774], r: [12, 11], k: 0.62 },
  // Hauptkamm: eine Linie von der Lücke hinter Andrast bis über Minas Tirith, mit Knick am Dach des Gebirges
  { kind: "grat", w: 15, pts: [[3238, 1776, 5.6], [3266, 1766, 11.2], [3300, 1776, 12.6], [3338, 1772, 11.2], [3372, 1778, 14], [3408, 1764, 15.4], [3448, 1766, 12.6], [3488, 1757, 16.8], [3520, 1744, 18.2]] },
  { kind: "grat", w: 15, pts: [[3520, 1744, 18.2], [3547, 1729, 21], [3575, 1739, 18.2], [3602, 1741, 19.6], [3626, 1753, 18.2], [3650, 1756, 12.6]] },
  { kind: "grat", w: 15, pts: [[3690, 1762, 12.6], [3716, 1764, 16.8], [3744, 1773, 12.6], [3770, 1777, 16.8], [3798, 1789, 14], [3826, 1795, 18.2], [3852, 1801, 15.4], [3882, 1808, 18.2], [3908, 1813, 14], [3936, 1819, 18.2], [3962, 1823, 15.4], [3988, 1832, 18.2], [4006, 1845, 15.4], [4030, 1856, 16.8], [4054, 1862, 15.4], [4076, 1870, 19.6], [4092, 1872, 9.8]] },
  // Seitengrate nach Norden
  { kind: "grat", w: 10, pts: [[3547, 1729, 13.2], [3538, 1709, 11], [3544, 1692, 9.9], [3556, 1677, 9.9]] },
  { kind: "grat", w: 8, pts: [[3520, 1744, 11], [3508, 1722, 7.7], [3512, 1700, 6.6], [3500, 1680, 3.3]] },
  { kind: "grat", w: 8, pts: [[3602, 1741, 12.1], [3611, 1720, 8.8], [3627, 1706, 5.5], [3636, 1695, 2.2]] },
  { kind: "grat", w: 7, pts: [[3448, 1766, 8.8], [3462, 1740, 6.6], [3470, 1719, 2.2]] },
  { kind: "grat", w: 7, pts: [[3300, 1776, 7.7], [3290, 1757, 5.5], [3268, 1740, 3.3]] },
  { kind: "grat", w: 7, pts: [[3372, 1778, 7.7], [3384, 1757, 5.5], [3380, 1738, 2.2]] },
  { kind: "grat", w: 9, pts: [[3716, 1764, 11], [3708, 1744, 9.9], [3700, 1726, 8.8], [3704, 1710, 3.3]] },
  { kind: "grat", w: 8, pts: [[3744, 1773, 8.8], [3752, 1752, 6.6], [3748, 1732, 3.3]] },
  { kind: "grat", w: 7, pts: [[3798, 1789, 8.8], [3790, 1769, 5.5], [3776, 1752, 2.2]] },
  // Seitengrate nach Süden, dazwischen die Flusstäler
  { kind: "grat", w: 9, pts: [[3408, 1764, 9.6], [3398, 1784, 7.2], [3376, 1800, 3.6]] },
  { kind: "grat", w: 11, pts: [[3488, 1757, 12], [3483, 1784, 12], [3469, 1808, 10.8], [3460, 1832, 9.6], [3432, 1856, 7.2], [3408, 1874, 3.6]] },
  { kind: "grat", w: 10, pts: [[3520, 1744, 12], [3529, 1766, 11.4], [3521, 1786, 8.6], [3531, 1804, 5.8], [3527, 1822, 1.8]] },
  { kind: "grat", w: 6, pts: [[3521, 1786, 6], [3510, 1796, 3], [3506, 1808, 1]] },
  { kind: "grat", w: 11, pts: [[3575, 1739, 13.2], [3566, 1762, 12.6], [3580, 1782, 9], [3573, 1802, 7.4], [3587, 1820, 3.6], [3594, 1834, 1]] },
  { kind: "grat", w: 7, pts: [[3580, 1782, 7], [3594, 1792, 4.4], [3598, 1806, 1.4]] },
  { kind: "grat", w: 9, pts: [[3626, 1753, 12], [3622, 1772, 9.6], [3628, 1788, 6], [3620, 1803, 2.4]] },
  { kind: "grat", w: 9, pts: [[3716, 1764, 10.8], [3709, 1788, 9.6], [3700, 1808, 6]] },
  { kind: "grat", w: 11, pts: [[3706, 1840, 4.8], [3690, 1852, 12], [3684, 1872, 12], [3672, 1890, 8.4], [3676, 1912, 3.6]] },
  { kind: "grat", w: 10, pts: [[3826, 1795, 13.2], [3820, 1820, 12], [3822, 1842, 9.6], [3812, 1858, 3.6]] },
  { kind: "grat", w: 7, pts: [[3770, 1777, 10.8], [3778, 1800, 8.4], [3790, 1816, 3.6]] },
  { kind: "grat", w: 12, pts: [[3882, 1808, 13.2], [3884, 1836, 12], [3872, 1862, 13.2], [3866, 1888, 12], [3858, 1914, 8.4], [3846, 1936, 3.6]] },
  { kind: "grat", w: 11, pts: [[3936, 1819, 13.2], [3927, 1842, 12.4], [3939, 1862, 9.8], [3949, 1884, 9.4], [3938, 1908, 5.6], [3929, 1928, 2.6], [3932, 1942, 0.8]] },
  { kind: "grat", w: 7, pts: [[3949, 1884, 8], [3962, 1896, 5.4], [3966, 1912, 2]] },
  { kind: "grat", w: 9, pts: [[3988, 1832, 13.2], [4001, 1854, 11.4], [3997, 1874, 8.4], [4006, 1892, 6.6], [4002, 1908, 3.6], [4010, 1924, 1]] },
  { kind: "grat", w: 6, pts: [[4001, 1854, 8], [4012, 1866, 5], [4010, 1878, 2]] },
  { kind: "grat", w: 9, pts: [[4030, 1856, 12], [4036, 1874, 11], [4029, 1890, 7.8], [4038, 1908, 5], [4036, 1924, 2], [4043, 1936, 0.6]] },
  { kind: "grat", w: 6, pts: [[4036, 1874, 8], [4047, 1884, 5], [4049, 1895, 1.6]] },
  { kind: "grat", w: 7, pts: [[4076, 1870, 13.2], [4080, 1886, 8.4], [4082, 1899, 3.6]] },
  // Leuchtfeuer: Rücken zum Hauptkamm. Den Berg selbst setzt export_gebirge.py unter den Holzstoß
  { kind: "grat", w: 8, pts: [[3847, 1778, 9], [3843, 1789, 8], [3852, 1801, 9]] },
  { kind: "grat", w: 7, pts: [[3884, 1785, 8], [3888, 1796, 7], [3882, 1808, 9]] },
  { kind: "grat", w: 7, pts: [[3924, 1776, 3], [3914, 1794, 9], [3908, 1813, 9]] },
  { kind: "grat", w: 8, pts: [[3954, 1790, 4], [3964, 1804, 8], [3962, 1823, 9]] },
  { kind: "grat", w: 7, pts: [[4022, 1804, 3], [4007, 1810, 8], [3996, 1812, 4]] },
  { kind: "grat", w: 7, pts: [[4020, 1828, 4], [4040, 1830, 8], [4054, 1828, 6], [4064, 1834, 2]] },
  // Täler
  { kind: "tal", w: 6, pts: [[3904, 1801, 5], [3899, 1789, 6], [3899, 1776, 4], [3902, 1764, 2]] }, // zwischen Calenhad und Min-Rimmon nach Norden offen
  { kind: "tal", w: 6, pts: [[3654, 1742, 6], [3654, 1733, 8], [3664, 1720, 7], [3666, 1704, 6], [3668, 1690, 2]] }, // Hargtal
  { kind: "tal", w: 7, pts: [[3996, 1812, 4], [4006, 1828, 9], [4014, 1842, 12], [4032, 1843, 12], [4056, 1843, 11], [4074, 1852, 7], [4100, 1848, 3]] }, // Steinkarrental
  { kind: "tal", w: 9, pts: [[3690, 1769, 5], [3664, 1781, 8], [3647, 1794, 8], [3626, 1818, 6], [3608, 1818, 3]] }, // Schwarzgrund
  { kind: "tal", w: 6, pts: [[3635, 1762, 4], [3641, 1776, 6], [3647, 1794, 5]] },
  { kind: "tal", w: 7, pts: [[3756, 1800, 5], [3760, 1822, 7], [3757, 1838, 6]] }, // Ciril
  { kind: "tal", w: 7, pts: [[3862, 1851, 6], [3835, 1862, 8], [3820, 1880, 7], [3800, 1896, 4]] }, // Ringló
  { kind: "tal", w: 7, pts: [[3904, 1846, 5], [3911, 1874, 8], [3917, 1890, 8], [3913, 1916, 6], [3892, 1946, 3]] }, // Gilrain
  { kind: "tal", w: 6, pts: [[3974, 1850, 5], [3977, 1874, 8], [3984, 1893, 7], [3994, 1932, 4]] }, // Celos
  { kind: "tal", w: 6, pts: [[4018, 1880, 6], [4019, 1908, 6], [4022, 1938, 3]] }, // Sirith
  { kind: "tal", w: 7, pts: [[4054, 1882, 5], [4060, 1902, 7], [4066, 1922, 5], [4070, 1946, 2]] }, // Erui
  { kind: "tal", w: 5, pts: [[3578, 1690, 5], [3594, 1678, 6], [3595, 1662, 3]] },
  // Talschlüsse: niedrige Bögen um Bachanfänge im Westen, damit das Wasser aus einer Mulde kommt
  { kind: "grat", w: 8, pts: [[3159, 1759, 0.4], [3174, 1749, 1.6], [3177, 1732, 2.4], [3171, 1724, 1.9], [3161, 1721, 1.2], [3146, 1721, 0.3]] },
  { kind: "grat", w: 7, pts: [[3185, 1806, 0.3], [3191, 1787, 1.3], [3188, 1769, 1.9], [3181, 1766, 1.5], [3165, 1774, 1.0], [3158, 1778, 0.2]] },
  { kind: "grat", w: 8, pts: [[3163, 1794, 0.3], [3176, 1806, 1.3], [3177, 1827, 1.8], [3167, 1833, 1.5], [3154, 1832, 1.0], [3141, 1829, 0.2]] },
  { kind: "grat", w: 7, pts: [[3109, 1804, 0.4], [3105, 1818, 1.6], [3108, 1833, 2.4], [3120, 1832, 1.9], [3126, 1828, 1.2], [3133, 1821, 0.3]] },
  { kind: "grat", w: 6, pts: [[3513, 1827, 0.3], [3491, 1824, 1.2], [3481, 1833, 1.7], [3478, 1847, 1.4], [3486, 1856, 0.9], [3498, 1865, 0.2]] },
  { kind: "grat", w: 6, pts: [[3472, 1906, 0.3], [3463, 1918, 1.2], [3462, 1934, 1.7], [3468, 1940, 1.4], [3481, 1939, 0.9], [3493, 1936, 0.2]] },
  { kind: "grat", w: 6, pts: [[3526, 1911, 0.3], [3515, 1912, 1.2], [3505, 1923, 1.8], [3504, 1934, 1.5], [3514, 1942, 0.9], [3525, 1945, 0.2]] },
  { kind: "grat", w: 8, pts: [[3347, 1921, 0.3], [3365, 1924, 1.2], [3371, 1933, 1.8], [3370, 1943, 1.4], [3362, 1953, 0.9], [3355, 1954, 0.2]] },
  { kind: "grat", w: 7, pts: [[3410, 1932, 0.4], [3404, 1948, 1.6], [3409, 1965, 2.3], [3421, 1967, 1.8], [3431, 1961, 1.2], [3437, 1953, 0.3]] },
  { kind: "grat", w: 7, pts: [[3436, 1994, 0.3], [3438, 1974, 1.2], [3430, 1959, 1.7], [3418, 1959, 1.4], [3408, 1965, 0.9], [3401, 1976, 0.2]] },
  { kind: "grat", w: 7, pts: [[3553, 2010, 0.3], [3554, 1993, 1.4], [3565, 1981, 2.1], [3574, 1980, 1.7], [3586, 1990, 1.1], [3592, 1999, 0.3]] },
  { kind: "grat", w: 7, pts: [[3243, 2049, 0.4], [3255, 2036, 1.7], [3261, 2018, 2.5], [3252, 2011, 2.0], [3238, 2008, 1.3], [3226, 2012, 0.3]] },
  { kind: "grat", w: 8, pts: [[3221, 1949, 0.3], [3227, 1963, 1.3], [3237, 1974, 1.9], [3249, 1970, 1.6], [3256, 1960, 1.0], [3256, 1948, 0.3]] },
  { kind: "grat", w: 6, pts: [[3044, 2140, 0.4], [3044, 2124, 1.6], [3052, 2115, 2.4], [3062, 2115, 1.9], [3069, 2124, 1.3], [3073, 2130, 0.3]] },
  { kind: "grat", w: 8, pts: [[3167, 2173, 0.4], [3174, 2162, 1.6], [3176, 2149, 2.4], [3171, 2142, 1.9], [3162, 2143, 1.3], [3150, 2145, 0.3]] },
  { kind: "grat", w: 6, pts: [[3068, 1860, 0.3], [3084, 1873, 1.4], [3097, 1872, 2.1], [3106, 1863, 1.6], [3102, 1852, 1.1], [3101, 1839, 0.3]] },
  // Andrast: eigener Kamm, durch eine Lücke vom Hauptzug getrennt
  { kind: "tal", w: 8, pts: [[3218, 1772, 4], [3226, 1796, 6], [3232, 1824, 4]] },
  { kind: "grat", w: 12, pts: [[3210, 1808, 5.8], [3196, 1824, 13], [3186, 1846, 13], [3170, 1872, 13], [3152, 1895, 14.5], [3134, 1922, 11.6], [3124, 1948, 8.7], [3102, 1972, 13], [3086, 2002, 13], [3088, 2036, 11.6], [3100, 2068, 14.5], [3076, 2090, 11.6], [3048, 2108, 8.7], [3012, 2134, 4.3]] },
  { kind: "grat", w: 7, pts: [[3152, 1895, 11.6], [3128, 1890, 8.7], [3100, 1884, 2.9]] },
  { kind: "grat", w: 7, pts: [[3100, 2068, 11.6], [3122, 2090, 8.7], [3134, 2118, 4.3]] },
  { kind: "grat", w: 7, pts: [[3186, 1846, 10.2], [3164, 1846, 7.2], [3146, 1838, 2.9]] },
  // Helms Klamm: Die Schlucht ist ins Gebirge geschnitten, der Körper bringt nur Burg, Wall, Damm und Grotteneingang mit.
  // Hinten bleibt der Fels niedrig, sonst verdeckt er von Süden Burg und Klamm
  { kind: "grund", rand: [[3552, 1636], [3560, 1629], [3580, 1629], [3594, 1637], [3592, 1652], [3578, 1654], [3552, 1653]], h: 0, saum: 3 },
  { kind: "fels", rand: [[3549.5, 1634], [3554, 1632.5], [3557.5, 1636], [3559.8, 1641], [3560.6, 1645.4], [3564, 1646.2], [3566.2, 1646.6], [3566.8, 1649.6], [3568.6, 1651.6], [3571, 1651], [3573, 1649.4], [3574.4, 1648], [3573.8, 1646], [3575.2, 1644.6], [3577.4, 1641], [3581, 1639.4], [3586, 1641.5], [3590.5, 1645], [3584, 1648.6], [3578, 1654], [3570, 1656], [3559, 1655.6], [3553, 1652], [3550, 1643]],
    hoch: [[3553, 1636, 6], [3555, 1642, 10.5], [3556.5, 1648, 11], [3561, 1649, 7.5], [3564, 1647, 2.6], [3565, 1652, 6.5], [3570, 1653.5, 4], [3575, 1650.5, 6], [3577.5, 1646, 9], [3581, 1643.5, 11.5], [3582, 1647, 12], [3587, 1644.5, 7]], wand: 1.3, rau: 1 },
  // Hinter der Klamm schließt sich das Tal: Der Fels steigt in Stufen zu den drei Hörnern an, die Straße läuft nördlich vorbei
  { kind: "fels", rand: [[3541, 1628], [3548, 1629], [3553, 1634], [3555, 1645], [3560, 1652], [3570, 1654], [3580, 1652], [3588, 1651], [3593, 1657], [3594, 1666], [3588, 1674], [3575, 1680], [3552, 1680], [3541, 1668], [3537, 1648]],
    hoch: [[3545, 1633, 4], [3547, 1641, 8], [3546, 1650, 11], [3553, 1652, 9], [3560, 1656, 6], [3568, 1657, 4.6], [3576, 1656, 5], [3585, 1654, 4.5], [3551, 1663, 13], [3557, 1660, 7], [3562, 1665, 11], [3567, 1662, 6.5], [3573, 1666, 10.5], [3579, 1662, 5.5], [3584, 1665, 8.5], [3590, 1662, 4], [3557, 1673, 15], [3564, 1671, 9], [3571, 1674, 14], [3578, 1671, 7.5], [3585, 1672, 8]], wand: 5, rau: 2 },
  // Dunharg: eine Felsstufe über dem Hargtal, sie wächst im Osten aus dem Fuß der Írensaga. Oben liegt das ebene Firienfeld
  { kind: "grund", rand: [[3670, 1729], [3676, 1725.4], [3684, 1722.4], [3692, 1723], [3694, 1740], [3686, 1744.5], [3674, 1744], [3669.5, 1735]], h: 0, saum: 2 },
  { kind: "fels", rand: [[3672.4, 1732.4], [3675.8, 1728.8], [3682, 1725.8], [3690, 1722.6], [3700, 1722], [3700, 1741], [3692, 1743.4], [3684, 1744], [3676, 1743.6], [3671.6, 1740.6]],
    hoch: [[3672, 1733, 5.6], [3678, 1728, 5.6], [3678, 1737, 5.6], [3685, 1732, 5.6], [3686, 1726, 5.7], [3687, 1738, 5.6], [3691, 1733, 6], [3697, 1725, 10], [3697, 1736, 10]], wand: 3.4, rau: 0.45 },
  { kind: "grund", rand: [[3673, 1732], [3676, 1728.6], [3682, 1725.6], [3689, 1724], [3691, 1737], [3686, 1738.2], [3676, 1738], [3673, 1736]], h: 5.6, saum: 1.4 },
  // Nach Norden und Westen bricht die Stufe als Klippe ins Hargtal ab, nur im Süden ist sie flach genug für den Stiegenweg
  { kind: "fels", rand: [[3670.6, 1732.4], [3672.6, 1729.4], [3676.2, 1726.6], [3681.6, 1723.8], [3688, 1721.4], [3694, 1721], [3694, 1726], [3682, 1727.6], [3676, 1731], [3674.4, 1736], [3674.6, 1739], [3671.4, 1738.6], [3670.4, 1735.6]],
    hoch: [[3672.6, 1735, 5.7], [3673.6, 1731, 5.8], [3677, 1728, 5.7], [3682, 1725.6, 5.8], [3688, 1723.6, 6], [3692, 1723.6, 7]], wand: 1.1, rau: 0.5 },
  { kind: "rampe", w: 0.42, saum: 0.9, pts: [[3670.6, 1744, 0], [3676, 1744, 0.8], [3682, 1743.7, 1.6], [3685.4, 1743.2, 2.05], [3685.6, 1742.4, 2.2], [3681, 1742, 2.8], [3675.6, 1741.8, 3.5], [3673, 1741.2, 3.85], [3673.2, 1740.4, 4], [3677, 1739.9, 4.7], [3681, 1739.2, 5.4], [3682.6, 1738, 5.6]] }, // der Stiegenweg, siehe STAIR in solid_dunharrow.js
];

/** Gestalten der Berge, siehe hires_mountains.js. */
export const FORMS = {
  // Felsen hinter Edoras, Helms Klamm und Minas Tirith: Stücke einer Kette mit Schulter, Scharte und Nebengipfel, der Fuß läuft flach aus
  chalk: {
    crests: [
      [[-1, 0], [-0.8, 0.08], [-0.62, 0.3], [-0.5, 0.34], [-0.38, 0.58], [-0.27, 0.62], [-0.1, 0.93], [0, 1], [0.1, 0.84], [0.2, 0.82], [0.36, 0.5], [0.48, 0.47], [0.66, 0.2], [0.82, 0.07], [1, 0]],
      [[-1, 0], [-0.76, 0.12], [-0.6, 0.38], [-0.46, 0.66], [-0.36, 0.7], [-0.26, 0.6], [-0.08, 0.88], [0.04, 1], [0.12, 0.95], [0.28, 0.6], [0.4, 0.58], [0.58, 0.28], [0.8, 0.08], [1, 0]],
      [[-1, 0], [-0.82, 0.07], [-0.56, 0.36], [-0.34, 0.6], [-0.2, 0.9], [-0.1, 1], [0.02, 0.86], [0.14, 0.7], [0.26, 0.78], [0.36, 0.74], [0.54, 0.4], [0.7, 0.16], [0.84, 0.06], [1, 0]],
    ],
    jag: 0.025, zig: 0.05, meadow: 0.16, snow: { cap: 0.62, teeth: 0.2 }, marks: ["ribs", "rockRibs", "scree"], side: 0.3, hatch: 2,
  },
  // Dwimorberg: ein schwarzer Klotz mit einem Spalt. Nur zu sehen, wenn das Gelände fehlt
  haunted: {
    crests: [[[-1, 0], [-0.8, 0.36], [-0.62, 0.7], [-0.4, 0.8], [-0.24, 1], [-0.06, 0.94], [0.02, 0.66], [0.1, 0.9], [0.34, 0.86], [0.56, 0.56], [0.78, 0.3], [1, 0]]],
    mirror: false, jag: 0.03, zig: 0.04, marks: ["clefts", "clefts", "wood"], side: 0, hatch: 4,
  },
};
