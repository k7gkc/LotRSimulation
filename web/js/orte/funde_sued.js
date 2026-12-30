/**
 * Entdeckungen in Rohan, Gondor, Umbar und Harad als Körper (solid_funde_sued.js). Der Name eines Eintrags ist frei, auf der Karte steht
 * der Text der Entdeckung. Aufbau eines Eintrags: siehe index.js. Tage wie bei der Zeichnung.
 */
const HOLZ = {
  load: () => import("../solid_funde_sued.js"), plainBelow: 8,
  tones: { STONE: [["STONE", 0.9], ["ROCK_D", 0.86]], ROCK: [["EARTH", 0.8], ["BARK", 0.88]], ROOF: [["THATCH", 0.72], ["THATCH_D", 0.7]], WALL: [["BARK", 0.98], ["BARK_D", 0.92]], GREEN: [["LEAF_M", 0.8], ["LEAF_D", 0.84]] },
  row: 0.12, fray: 0, lawn: 0.02, dust: [0, 0, 1],
};
const mit = (tones, more = {}) => ({ ...HOLZ, tones: { ...HOLZ.tones, ...tones }, ...more });
const STEIN = mit({ STONE: [["STONE", 0.94], ["ROCK_D", 0.92]] });
const ASCHE = mit({ ROCK: [["EARTH", 0.5], ["TOWER_D", 0.9]], WALL: [["BARK_D", 0.9], ["BARK_D", 0.66]], GREEN: [["HILL_D", 0.72], ["LEAF_D", 0.72]] }, { lawn: 0.4, round: 1 });
const HUEGEL = mit({ STONE: [["STONE_L", 0.9], ["STONE", 0.86]], ROCK: [["TOWER_D", 0.8], ["TOWER_D", 0.62]], GREEN: [["HILL_M", 0.76], ["LEAF_M", 0.72]] }, { lawn: 0.4, round: 1 });
const SAND = mit({ STONE: [["SAND", 0.9], ["SAND_D", 0.86]], ROCK: [["SAND_D", 0.9], ["ROCK_D", 0.86]], WALL: [["BARK", 0.98], ["BARK_D", 0.92]], ROOF: [["ROOF_RD", 0.9], ["ROOF_RD", 0.7]] }, { lawn: 0.15 });

/** Eintrag für einen Fund: Kennung, Ort, Baufunktion, Halbmesser, Höhe, freier Platz ringsum. */
const fund = (id, at, make, reach, high, clear, look, { box = [-2.6, -2.8, 2.6, 2.2], up = 0, ...days } = {}) => ({
  site: { at, scale: 1, clear, bare: clear, frame: [-3, -2.6 - up, 3, 2.6 - up, 0], finds: { [id]: { x: at[0], ground: at[1], high: 1.2 + up, solid: true, box } } },
  bodies: [{ ...look, make, reach, high, ...days }],
});
export default {
  "Sarumans Holzplatz": fund("gondor-kahlschlag", [3587, 1568], "buildLumberYard", 5, 1.6, 4.8, HOLZ, { from: -94, until: 163 }),
  "Damm der Ents": fund("gondor-staudamm", [3534.8, 1561.4], "buildEntDam", 4.2, 1.6, 3.6, STEIN, { from: 162, until: 165 }),
  "Totenhügel": fund("gondor-totenhuegel", [3575.4, 1624.6], "buildDeathDown", 3.6, 1.7, 3.6, mit({ ROCK: [["ROCK_M", 0.78], ["ROCK_D", 0.74]] }), { from: 164 }),
  "Verbrannter Haufen": fund("gondor-uruk-haufen", [3661.5, 1603.8], "buildUrukPyre", 3.5, 1.9, 3.6, ASCHE, { from: 159, until: 560 }),
  "Leeres Grab auf dem Halifirien": fund("gondor-halifirien", [3846.6, 1777.6], "buildElendilTomb", 6, 11.4, 3, { ...HUEGEL, tones: { ...HUEGEL.tones, GREEN: [["HILL_D", 0.95], ["LEAF_D", 0.9]] } }, { up: 10.3, box: [-2, -1.4, 2, 1.6] }),
  "Tirith Aear": fund("gondor-tirith-aear", [3574, 2026.6], "buildSeaTower", 3.2, 5.8, 3.2, mit({ STONE: [["WHITE", 0.95], ["WHITE_D", 0.84]], ROCK: [["ROCK_M", 0.92], ["ROCK_D", 0.88]], ROOF: [["ROOF_BD", 0.95], ["ROOF_BD", 0.72]], GREEN: [["HILL_M", 0.76], ["LEAF_M", 0.72]] }), { box: [-2, -5.4, 2, 2] }),
  "Alte Wälle in den Hügeln": fund("gondor-wallburg", [3320, 1935], "buildRingFort", 5, 1.5, 5, { ...HUEGEL, tones: { ...HUEGEL.tones, STONE: [["STONE", 0.86], ["ROCK_D", 0.86]], GREEN: [["HILL_D", 0.72], ["LEAF_D", 0.7]] }, lawn: 0.6 }, { box: [-4, -3.6, 4, 3.6] }),
  "Feuer der Küstenwache": fund("gondor-kuestenfeuer", [3268.2, 2079.4], "buildCoastBeacon", 4.5, 2.8, 3.6, STEIN),
  "Feuerwache": fund("gondor-feuerwache", [3953, 1783.6], "buildBeaconWatch", 3.6, 2.4, 3.6, HOLZ),
  "Alter Steinbruch": fund("gebirge-weisse_berge-steinbruch", [4004, 1829], "buildQuarry", 9.4, 13, 3.6, mit({ STONE: [["STONE_L", 0.92], ["STONE", 0.88]], ROCK: [["ROCK_M", 0.98], ["ROCK_D", 0.94]], GREEN: [["PINE_M", 0.9], ["PINE_D", 0.9]] }), { box: [-6, -7, 3, 3] }),
  "Wachburg Gondors": fund("gebirge-mordor-wachburg", [4190, 2038.8], "buildWatchCastle", 4.3, 3.6, 4, mit({ STONE: [["STONE", 0.88], ["ROCK_D", 0.86]], WALL: [["STONE", 0.76], ["ROCK_D", 0.74]], GREEN: [["LEAF_D", 0.72], ["LEAF_D", 0.62]] }), { box: [-3, -4, 3, 2.6] }),
  "Feuerturm der Korsaren": fund("gebirge-rand-feuerturm", [3334, 2982.4], "buildCorsairBeacon", 3.9, 5.2, 3.4, mit({ STONE: [["ROCK_D", 0.86], ["TOWER_M", 0.86]], WALL: [["BARK", 0.98], ["BARK_D", 0.92]], ROOF: [["ROOF_RD", 0.8], ["ROOF_RD", 0.6]] }), { box: [-2.8, -4.4, 2.2, 2.2] }),
  "Werft der Korsaren": fund("mordor-korsarenwerft", [3738, 2685.2], "buildCorsairYard", 4.9, 2.4, 4.2, mit({ ROCK: [["BARK_D", 0.8], ["BARK_D", 0.6]], WALL: [["BARK_L", 0.95], ["BARK", 0.95]], ROOF: [["THATCH", 0.8], ["THATCH_D", 0.76]] })),
  "Felsenquelle in Harad": fund("landschaft-harad-oasenquelle", [4360, 3140], "buildOasis", 4.6, 2.6, 4.4, SAND),
  "Gräber in der Felswand": fund("gebirge-rand-felsgraeber", [4935, 3085.4], "buildRockTombs", 6.8, 3.4, 4.4, mit({ ...SAND.tones, STONE: [["SAND", 0.94], ["ROOF_RD", 1.15]] }), { box: [-4, -3.4, 4, 1.8] }),
  "Wacht am Weg nach Khand": fund("gebirge-rand-passwacht", [5322.6, 2500.6], "buildPassWatch", 4, 4, 3.8, SAND, { box: [-3, -3.6, 3, 2.6] }),
};
