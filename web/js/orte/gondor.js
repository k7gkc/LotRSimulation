/** Gondor und Süden: Dol Amroth, Pelargir, Umbar, Cair Andros, Linhir, Tarnost, Calembel, Ethring. Aufbau eines Eintrags: siehe index.js. */
/** In Pelargir führt der Körper die Küstenstraße selbst von Tor zu Tor und über den Sirith, die gezeichnete endet davor. */
export const roadToPelargir = (way) => {
  if (way.props.id !== "kuestenstrasse") return [way];
  const west = way.pts.filter(([x]) => x < 4021.6), east = way.pts.filter(([x]) => x > 4028.2), ends = west.at(-1)[0] > west[0][0] ? [[...west, [4021.7, 2057.8]], [[4028.4, 2054.6], ...east]] : [[[4021.7, 2057.8], ...west], [...east, [4028.4, 2054.6]]];
  return ends.map((pts) => ({ ...way, pts }));
};
const SEE = { plainBelow: 9, row: 0.12, fray: 0, dust: [0, 0, 1] };
const AMROTH = { ...SEE, load: () => import("../solid_dolamroth.js"), reach: 14 };
/** Heller Stein und graublauer Schiefer: Gondors Küste, etwas wärmer als Minas Tirith. ROCK ist hier Holz. */
const STADT = { STONE: [["WHITE", 0.96], ["STONE_L", 0.86]], ROCK: ["BARK_L", "BARK_D"], ROOF: [["ROOF_BD", 1.04], ["ROOF_BD", 0.74]], WALL: [["WHITE_D", 0.95], ["STONE", 0.94]] };
const PELARGIR = { ...SEE, load: () => import("../solid_pelargir.js"), reach: 14 };
const ANDROS = { ...SEE, load: () => import("../solid_cairandros.js"), reach: 14.5 };
const SCHIFF = { STONE: ["WHITE", "STONE_L"], ROCK: ["BARK_L", "BARK_D"], ROOF: ["ROOF_B", "ROOF_BD"], WALL: ["WHITE", "WHITE_D"] };
const BAUM = { STONE: ["STONE_L", "STONE"], GREEN: [["MOSS", 0.86], ["LEAF_D", 0.96]] };
/** Umbar: dunkles Mauerwerk der Númenórer, dazwischen heißer Sandton. */
const UMBAR = { ...SEE, load: () => import("../solid_umbar.js"), reach: 16.6 };
/** Boden einer Furt im Süden: GREEN ist Kies, dazu das flache Wasser des Körpers. */
const FURT = { ...SEE, high: 0.4, tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK", "BARK_D"], GREEN: [["SAND", 0.8], ["SAND_D", 0.84]] }, tint: { papier: [0.92, 0.89, 0.84], farbe: [0.86, 0.86, 0.85], nacht: [0.5, 0.53, 0.6] }, lawn: 0.05, floor: false };
const LINHIR = { ...SEE, load: () => import("../solid_linhir.js"), reach: 7.8 };
const CALEMBEL = { ...SEE, load: () => import("../solid_calembel.js"), reach: 7.8 };
const ETHRING = { ...SEE, load: () => import("../solid_ethring.js"), reach: 7.6 };
const TARNOST = { ...SEE, load: () => import("../solid_tarnost.js"), reach: 7 };
/** Wiesenhang, der aus dem Boden wächst: GREEN ist Gras, STONE die Stützmauer. */
const HANG = { tones: { STONE: [["STONE", 0.84], ["ROCK_D", 0.86]], ROCK: [["ROCK_M", 0.86], ["ROCK_D", 0.86]], GREEN: [["HILL_M", 0.8], ["HILL_D", 0.82]] }, lawn: 1.3, floor: false };

export default {
  "Dol Amroth": {
    // Auf der Landzunge südlich des Punkts: Der liegt mitten in der Bucht. Name auf der Wiese südlich der Burg
    site: { at: [3612.5, 2043], scale: 1, ring: 8, clear: 13, bare: 9, frame: [-7, -4, 13, 11, 1], hit: [1.5, 4], finds: {} },
    bodies: [
      { ...AMROTH, make: "buildAmrothRock", high: 5.5, tones: { STONE: ["STONE_L", "STONE"], ROCK: [["ROCK_M", 0.9], ["ROCK_D", 0.86]], WALL: [["STONE_L", 0.86], ["STONE", 0.88]], GREEN: [["HILL_L", 0.84], ["HILL_M", 0.86]] }, lawn: 1.0, floor: false, round: 1 },
      { ...AMROTH, make: "buildDolAmroth", high: 11, tones: STADT },
      { ...AMROTH, make: "buildAmrothTrees", high: 3, tones: BAUM, round: 1, floor: false },
      { ...AMROTH, make: "buildAmrothShips", high: 3, tones: SCHIFF, round: 1 },
    ],
  },
  Pelargir: {
    // Zu beiden Seiten des Sirith, wo er in den Anduin mündet, südlich vom Punkt des Orts. Name am Südufer unter der Stadt
    site: { at: [4028.5, 2061], scale: 1, ring: 8, clear: 13, bare: 11, frame: [-8, 3, 12, 27, 2], hit: [-0.5, -2.5], finds: {} },
    bodies: [
      { ...PELARGIR, make: "buildPelargir", high: 7, // GREEN ist hier der Boden der Höfe und Gassen
        tones: { ...STADT, STONE: [["WHITE", 0.92], ["STONE_L", 0.82]], ROOF: [["STONE", 0.66], ["ROCK_D", 0.74]], WALL: [["STONE_L", 0.9], ["STONE", 0.86]], GREEN: [["STONE_L", 0.74], ["STONE", 0.74]] } },
      { ...PELARGIR, make: "buildPelargirShips", high: 4, tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK_L", "BARK_D"], GREEN: ["WHITE_D", "SAND"] } },
      { ...PELARGIR, make: "buildPelargirTrees", high: 2, tones: BAUM, round: 1 },
    ],
  },
  "Cair Andros": {
    // Die ganze Insel zwischen den Armen des Anduin. Name südlich unter dem Heck
    site: { at: [4130, 1809.5], scale: 1, ring: 8, clear: 12, bare: 6, frame: [-6, -8, 6, 18, 0], hit: [0, -7], finds: {} },
    bodies: [
      { ...ANDROS, make: "buildAndrosIsle", high: 4, tones: { STONE: ["STONE_L", "STONE"], ROCK: [["ROCK_M", 0.86], ["ROCK_D", 0.86]], WALL: [["STONE_L", 0.76], ["STONE", 0.78]], GREEN: [["HILL_M", 0.8], ["HILL_D", 0.88]] }, lawn: 0.35 },
      { ...ANDROS, make: "buildCairAndros", high: 7, tones: { ...STADT, STONE: [["WHITE_D", 0.95], ["STONE", 0.9]], ROOF: [["STONE", 0.66], ["ROCK_D", 0.74]] } },
      { ...ANDROS, make: "buildAndrosTrees", high: 4.5, tones: BAUM, round: 1 },
    ],
  },
  Umbar: {
    // Nordufer der Bucht, das Becken liegt in der kleinen Einbuchtung westlich. Der Weg der Flotte führt südlich an den Molen vorbei
    site: { at: [3764, 2641], scale: 0.8, ring: 6.4, clear: 11.5, bare: 10, frame: [-39.5, -28, -15.8, -5, -28.6], hit: [0, -3], finds: {} },
    bodies: [
      { ...UMBAR, make: "buildUmbarOld", high: 8.4, tones: { STONE: [["ROCK_D", 0.74], ["BARK_D", 0.92]], ROCK: ["TOWER_M", "TOWER_D"], ROOF: [["TOWER_D", 0.8], ["TOWER_D", 0.6]], WALL: [["ROCK_D", 0.9], ["ROCK_D", 0.7]] } },
      { ...UMBAR, make: "buildUmbarTown", high: 3, tones: { STONE: [["SAND", 0.84], ["SAND_D", 0.8]], ROCK: [["BARK_L", 0.84], ["BARK_D", 0.9]], ROOF: [["ROOF_RD", 0.96], ["ROOF_RD", 0.7]], WALL: [["SAND", 0.97], ["SAND_D", 0.92]], GREEN: [["SAND_D", 0.88], ["EARTH", 0.74]] } },
      { ...UMBAR, make: "buildUmbarShips", high: 3.4, tones: { STONE: ["STONE_L", "STONE"], ROCK: [["BARK", 0.82], ["BARK_D", 0.86]], ROOF: ["ROOF_RD", "ROOF_RD"], WALL: ["BARK_L", "BARK"], GREEN: [["TOWER_D", 0.9], ["TOWER_D", 0.62]] } },
      { ...UMBAR, make: "buildUmbarPalms", high: 2.4, tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK_L", "BARK_D"], GREEN: [["MOSS", 0.9], ["LEAF_D", 0.9]] } },
    ],
  },
  Linhir: {
    // Nordufer am Kopf der Trichtermündung, die Furt liegt östlich neben dem Kai
    site: { at: [3842.2, 2051.2], scale: 1, ring: 5, clear: 7, bare: 7, frame: [-12.8, 6.5, -3, 18.5, -7.8], hit: [0, -0.8], finds: {} },
    bodies: [
      { ...FURT, ...LINHIR, make: "buildLinhirFord" },
      { ...LINHIR, make: "buildLinhir", high: 3.6, tones: { STONE: [["STONE_L", 0.9], ["STONE", 0.86]], ROCK: ["BARK_L", "BARK_D"], ROOF: [["BARK", 0.96], ["BARK_D", 0.88]], WALL: [["WHITE_D", 0.9], ["STONE", 0.9]], GREEN: [["STONE_L", 0.7], ["EARTH", 0.8]] } },
      { ...LINHIR, make: "buildLinhirTrees", high: 1.6, tones: BAUM, round: 1 },
    ],
  },
  Calembel: {
    // Hang westlich über dem Zusammenfluss, der Weg führt nach Südosten zur Furt
    site: { at: [3753.6, 1839.8], scale: 1, ring: 5, clear: 6.5, bare: 6.5, frame: [-10, -9, 1.5, 4, -4], hit: [0, -1.5], finds: {} },
    bodies: [
      { ...CALEMBEL, ...HANG, make: "buildCalembelHill", high: 2.4 },
      { ...FURT, ...CALEMBEL, make: "buildCalembelFord" },
      { ...CALEMBEL, make: "buildCalembel", high: 7.6, tones: { STONE: [["STONE", 0.98], ["ROCK_D", 0.98]], ROCK: ["BARK_L", "BARK_D"], ROOF: [["ROCK_D", 0.84], ["TOWER_M", 0.96]], WALL: [["STONE_L", 0.86], ["STONE", 0.82]] } },
      { ...CALEMBEL, make: "buildCalembelTrees", high: 3.4, tones: { ...BAUM, STONE: [["STONE", 0.8], ["ROCK_D", 0.86]] }, round: 1 },
    ],
  },
  Ethring: {
    // Nordufer des Ringló, der Steg führt hinüber zu den Wiesen
    site: { at: [3815.4, 1877.6], scale: 1, ring: 5, clear: 7, bare: 6.5, frame: [-5, -5.5, 6, 7, 0.5], hit: [0, -0.5], finds: {} },
    bodies: [
      { ...FURT, ...ETHRING, make: "buildEthringGround", tones: { STONE: ["STONE_L", "STONE"], ROCK: ["BARK", "BARK_D"], GREEN: [["EARTH", 0.86], ["EARTH", 0.74]] } },
      { ...ETHRING, make: "buildEthring", high: 2.8, tones: { STONE: [["STONE", 0.94], ["ROCK_D", 0.98]], ROCK: [["BARK", 0.9], ["BARK_D", 0.9]], ROOF: [["THATCH", 0.67], ["THATCH_D", 0.74]], WALL: [["WHITE_D", 0.9], ["SAND", 0.8]] } },
      { ...ETHRING, make: "buildEthringTrees", high: 1.6, tones: BAUM, round: 1 },
    ],
  },
  Tarnost: {
    // Der Hügel gehört zum Körper, das Land ringsum ist eben. Dorf und Fahrweg am Südhang
    site: { at: [3842, 1956], scale: 1, ring: 5, clear: 7, bare: 6.5, frame: [-5.5, -9, 5.5, 5.5, 0], hit: [0, -1.5], finds: {} },
    bodies: [
      { ...TARNOST, ...HANG, make: "buildTarnostHill", high: 2.6, lawn: 1.4, round: 1, tones: { ...HANG.tones, GREEN: [["HILL_M", 0.8], ["MOSS", 0.68]] } },
      { ...TARNOST, make: "buildTarnost", high: 6.8, floor: false, tones: { ...STADT, ROOF: [["ROOF_BD", 0.9], ["ROOF_BD", 0.66]], STONE: [["WHITE_D", 0.94], ["SAND", 0.76]], ROCK: [["ROCK_M", 0.88], ["ROCK_D", 0.88]], WALL: [["SAND", 0.86], ["SAND_D", 0.84]] } },
      { ...TARNOST, make: "buildTarnostTrees", high: 2.6, tones: BAUM, round: 1, floor: false },
    ],
  },
};
