/** Naturorte: Henneth Annûn, Carrock, Entthing, Totensümpfe, Erech, Amon Lhaw, Cormallen, Tumladen, Die drei Steintrolle. Aufbau eines Eintrags: siehe index.js. */
import { RAUROS } from "../water_sites.js";

/** Fels: STONE nimmt je Stil eine eigene Farbe an (tint), WALL sind Stufen und Platten. */
const FELS = { tones: { STONE: [["ROCK_M", 1.0], ["ROCK_D", 0.82]], WALL: [["ROCK_M", 0.98], ["ROCK_D", 0.9]], GREEN: [["MOSS", 0.8], ["LEAF_D", 0.9]] }, tint: { papier: [0.94, 0.94, 0.94], farbe: [0.92, 0.91, 0.88], nacht: [0.84, 0.86, 0.9] }, row: 60, fray: 0, dust: [0, 0, 1] };
/** Laub: STONE sind Blätter. */
const LAUB = { tones: { STONE: [["LEAF_M", 0.72], ["LEAF_D", 0.76]], ROCK: ["BARK", "BARK_D"] }, tint: { papier: [0.72, 0.84, 0.98], farbe: [1, 1, 1], nacht: [1, 1, 1] }, row: 60, fray: 0, dust: [0, 0, 1] };
const BEORN = { load: () => import("../solid_beorn.js"), plainBelow: 9, row: 60, fray: 0, dust: [0, 0, 1] };
const HENNETH = { load: () => import("../solid_henneth.js"), plainBelow: 9 }, THING = { load: () => import("../solid_entmoot.js"), plainBelow: 9, row: 60, fray: 0, dust: [0, 0, 1] };
const WIESE = { load: () => import("../solid_cormallen.js"), plainBelow: 9, row: 60, fray: 0, dust: [0, 0, 1] }, FEST = [186, 220]; // so lange sind die Gefährten in data.py auf der Wiese
const TAL = { load: () => import("../solid_tumladen.js"), plainBelow: 10, row: 60, fray: 0, dust: [0, 0, 1] };

const WARTE = { tones: { STONE: [["STONE_L", 0.84], ["ROCK_M", 0.98]], WALL: [["STONE_L", 0.86], ["STONE", 0.86]], GREEN: [["MOSS", 0.8], ["LEAF_D", 0.9]] }, tint: { papier: [0.97, 0.96, 0.94], farbe: [0.96, 0.97, 0.98], nacht: [0.92, 0.94, 0.98] } }; // Carrock: heller als der Fels der Berge
const ERECH = { load: () => import("../solid_erech.js"), plainBelow: 6, row: 60, fray: 0, dust: [0, 0, 1] }, SCHWUR = [168, 170]; // so lange steht die Schar am Stein, wie bisher in areas/gondor/data_coast.js
const HOEREN = { // Amon Lhaw: derselbe Königsstein wie am Amon Hen (orte/ruinen.js), der Hang in der Farbe der Wiese am Ostufer
  tones: { STONE: ["STONE_L", "ROCK_D"], ROCK: ["ROCK_L", "ROCK_M"], WALL: [["STONE_L", 0.72], ["STONE", 0.7]], GREEN: [["HILL_L", 0.69], ["HILL_M", 0.82]] }, row: 0.14, fray: 0, lawn: 2.4, dust: [0, 0, 1],
  tint: { papier: [0.98, 0.95, 0.9], farbe: [0.95, 0.94, 0.92], nacht: [0.94, 0.95, 1] },
};

export default {
  Rauros: { // Schlucht und Sturz liegen tiefer als das Land (pit), der Umriss steht in water_sites.js
    site: { at: RAUROS.at, scale: 1, ring: 6, clear: 16, bare: 15, frame: [-10, -4, 10, 8, 0], finds: { "gondor-rauros": { x: RAUROS.at[0], ground: RAUROS.at[1] + 1, high: 0, solid: true, box: [-9, -4, 10, 27] } } },
    bodies: [
      { load: () => import("../solid_rauros.js"), make: "buildRauros", pit: true, plainBelow: 6, reach: 37, high: 1,
        tones: { STONE: ["STONE_L", "STONE"], ROCK: [["ROCK_M", 0.88], ["ROCK_D", 0.92]], GREEN: ["GRASS", "LEAF_D"] }, row: 0.3, fray: 0, dust: [0, 0, 1] },
    ],
  },
  Erech: { // Der Hügel liegt gleich westlich des Wegs, der Weg der Grauen Schar läuft an seinem Fuß vorbei
    site: { at: [3661.5, 1788.4], scale: 1, clear: 7, bare: 3, frame: [-7, -11.5, 2, -1, -2.6], hit: [-2.6, -2.6], finds: { "gondor-erech-schatten": { x: 3661.5, ground: 1792.6, high: 0.4, solid: true } } },
    bodies: [
      { ...ERECH, make: "buildErech", reach: 9.2, high: 1.1, lawn: 1.5, floor: false,
        tones: { STONE: ["STONE_L", "STONE"], ROCK: [["ROCK_M", 0.8], ["ROCK_D", 0.84]], GREEN: [["HILL_M", 0.88], ["HILL_M", 0.76]] } },
      { ...ERECH, name: "Erech, Gestrüpp", make: "buildErechScrub", reach: 8.4, high: 0.5, floor: false, tones: { STONE: ["STONE_L", "STONE"], GREEN: [["MOSS", 0.74], ["LEAF_D", 0.8]] } },
      { ...ERECH, name: "Erech, Stein", make: "buildErechStone", reach: 1.5, high: 2, floor: false, round: 1, // WALL ist nackte Erde
        tones: { STONE: [["TOWER_M", 0.72], ["TOWER_D", 0.62]], WALL: [["EARTH", 0.52], ["BARK", 0.6]] } },
      { ...ERECH, name: "Erech, Schattenschar", make: "buildErechHost", from: SCHWUR[0], until: SCHWUR[1], reach: 8.4, high: 2.8, // STONE bleiches Tuch, ROCK Speere, WALL und ROOF der Bannerträger
        tones: { STONE: [["WHITE_D", 0.86], ["GHOST_D", 0.8]], ROCK: [["STONE", 0.8], ["TOWER_M", 0.9]], WALL: [["LEAF_D", 0.7], ["BARK_D", 0.9]], ROOF: [["TOWER_M", 0.8], ["TOWER_D", 0.8]] },
        tint: { papier: [0.84, 0.98, 0.93], farbe: [0.8, 0.98, 0.92], nacht: [1.35, 1.75, 1.6] } },
    ],
  },
  "Amon Lhaw": { // Gegenstück zum Amon Hen am Ostufer, wächst nach Nordosten in die Emyn Muil. Kein Ort der Karte, sondern die Entdeckung „Sitz des Hörens“
    site: { at: [4048.3, 1646.6], scale: 0.96, ring: 5, clear: 6, bare: 4, frame: [-5.4, -13, 4.6, 0.8, -0.4], finds: { "gebirge-rand-amonlhaw": { x: 4048.3, ground: 1646.6, high: 5.2, solid: true } } },
    bodies: [
      { load: () => import("../solid_amonlhaw.js"), make: "buildAmonLhaw", plainBelow: 7, reach: 6.5, high: 7.4, ...HOEREN },
    ],
  },
  "Beorn's Hall": { // Halle nach Süden, das Tor der Hecke im Südsüdwesten
    site: { at: [3985.1, 1018], scale: 1, clear: 8, bare: 5, frame: [-5, -11, 5, 0, 0], hit: [0, -6.4], finds: {} },
    bodies: [
      { ...BEORN, make: "buildBeorn", reach: 5, high: 2, // ROCK sind Stämme, WALL Bohlen, ROOF Stroh
        tones: { STONE: [["STONE", 0.8], ["ROCK_D", 0.8]], ROCK: [["BARK_L", 0.86], ["BARK", 0.84]], ROOF: [["SAND_D", 0.76], ["BARK_L", 0.84]], WALL: [["BARK_L", 0.72], ["BARK_D", 1]] } },
      { ...BEORN, name: "Beorns Hof", make: "buildBeornYard", reach: 5.4, high: 0.3, lawn: 0.05, floor: false, // GREEN ist Erde
        tones: { STONE: ["STONE_L", "STONE"], GREEN: [["EARTH", 0.86], ["SAND_D", 0.76]] } },
      { ...BEORN, name: "Beorns Eichen", make: "buildBeornTrees", reach: 6.4, high: 2.4, ...LAUB },
    ],
  },
  "The Carrock": { // steht im Strom, die Furt führt zum Ostufer
    site: { at: [3964.5, 994.6], scale: 1, clear: 5, bare: 3, frame: [-8.2, -9.6, -1.8, 0, -5], hit: [-1.9, -5.4], finds: { "rhovanion-carrock-stufen": { x: 3969.2, ground: 996.2, high: 0.4, solid: true } } },
    bodies: [
      { load: () => import("../solid_carrock.js"), make: "buildCarrock", plainBelow: 8, reach: 4, high: 4.3, ...FELS, ...WARTE },
      { load: () => import("../solid_carrock.js"), name: "Carrock, Furt", make: "buildCarrockFord", plainBelow: 8, reach: 5, high: 0.4, ...FELS, ...WARTE, floor: false },
    ],
  },
  "Henneth Annûn": { // Fels über dem Bach, der Fall schaut nach Westsüdwest zum Anduin. Der Name zählt vom zweiten Zeichen bei (4148, 1773)
    site: { at: [4159.3, 1769], scale: 1, clear: 6, bare: 4, frame: [6, -5, 15, 5.5, 10], hit: [1, -7], finds: {} },
    bodies: [
      { ...HENNETH, make: "buildHenneth", reach: 5, high: 3.6, ...FELS, tones: { ...FELS.tones, STONE: [["ROCK_M", 0.98], ["ROCK_D", 0.8]] } },
      { ...HENNETH, name: "Henneth Annûn, Bäume", make: "buildHennethTrees", reach: 5.4, high: 4.4, ...LAUB },
    ],
  },
  "Entmoot of Fangorn": { // nördlich des Bachs: Durch den Punkt selbst fließt er
    site: { at: [3630.8, 1519.4], scale: 1, clear: 5.5, bare: 4.6, frame: [-6, -9.5, 4, -0.5, -1.2], hit: [-1.2, -4.6], finds: {} },
    bodies: [
      { ...THING, make: "buildDell", reach: 5, high: 1.2, lawn: 0.55, floor: false, tones: { STONE: ["STONE_L", "STONE"], GREEN: [["HILL_D", 0.74], ["LEAF_D", 0.72]] } },
      { ...THING, name: "Entthing, Bäume", make: "buildDellTrees", reach: 5.4, high: 2.8, ...LAUB, tones: { STONE: [["PINE_M", 0.66], ["PINE_D", 0.74]] } },
      { ...THING, name: "Entthing, Birken", make: "buildBirches", reach: 2, high: 2.4, tones: { STONE: [["WHITE", 0.94], ["WHITE_D", 0.8]], WALL: [["LEAF_L", 0.78], ["LEAF_M", 0.8]] } },
    ],
  },
  "Three Stone Trolls": {
    site: { at: [3542, 1036.2], scale: 1, clear: 4, bare: 2.4, frame: [-3, -3.4, 3, 1.4, 0], hit: [0, -6], finds: {} },
    bodies: [
      { load: () => import("../solid_stonetrolls.js"), make: "buildStoneTrolls", plainBelow: 10, reach: 2.6, high: 2.4, ...FELS, tones: { STONE: [["ROCK_M", 0.86], ["ROCK_D", 0.74]], GREEN: [["MOSS", 0.66], ["LEAF_D", 0.74]] } },
    ],
  },
  "Field of Cormallen": { // Die Zeichnung stand schon auf der Wiese südöstlich des Punkts. Zelte und Banner nur, solange das Heer dort lagert
    site: { at: [4151.6, 1800.4], scale: 1, clear: 6, bare: 0, frame: [16, 15, 24.4, 24.6, 21], finds: {} },
    bodies: [
      { ...WIESE, name: "Cormallen, Bäume", make: "buildCormallenTrees", reach: 5.6, high: 2.2, ...LAUB },
      { ...WIESE, make: "buildCormallenCamp", at: [4150.6, 1807.6], from: FEST[0], until: FEST[1], reach: 4.4, high: 2.8, // STONE und WALL Zelttuch, ROOF und GREEN Banner, ROCK Holz
        tones: { STONE: [["WHITE", 0.9], ["WHITE_D", 0.84]], ROCK: ["BARK_L", "BARK_D"], ROOF: [["TOWER_M", 0.8], ["TOWER_D", 0.9]], WALL: [["WHITE_D", 0.88], ["STONE", 0.84]], GREEN: [["HILL_D", 0.7], ["PINE_D", 0.8]] } },
    ],
  },
  Tumladen: { // drei Höfe im Talgrund zwischen den beiden Bächen
    site: { at: [4009.3, 1941], scale: 1, clear: 7, bare: 5, frame: [-5, -4.6, 5, 4.6, 0], finds: {} },
    bodies: [
      { ...TAL, make: "buildTumladen", reach: 5.4, high: 1.4, // WALL Kalkputz, ROOF Schindeln, ROCK Holz
        tones: { STONE: [["STONE_L", 0.9], ["STONE", 0.86]], ROCK: ["BARK_L", "BARK_D"], ROOF: [["ROCK_D", 0.86], ["BARK", 0.8]], WALL: [["WHITE_D", 0.96], ["SAND", 0.84]] } },
      { ...TAL, name: "Tumladen, Felder", make: "buildTumladenFields", reach: 5.6, high: 0.3, lawn: 0.04, floor: false, tones: { STONE: ["STONE_L", "STONE"], GREEN: [["SAND_D", 0.84], ["MOSS", 0.72]] } },
      { ...TAL, name: "Tumladen, Bäume", make: "buildTumladenTrees", reach: 5.6, high: 1.4, ...LAUB },
    ],
  },
};
