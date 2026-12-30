/**
 * Funde in Mordor und im Osten (solid_funde_ost.js): Gruben, Schmieden, Lager, Ruinen, dazu Dáins Volk in den Eisenbergen und einige
 * namenlose Lager in Gorgoroth. Der Name eines Eintrags ist frei, auf der Karte steht der Text der Entdeckung. Aufbau: siehe index.js.
 */
const BASIS = { load: () => import("../solid_funde_ost.js"), plainBelow: 8, row: 0.2, fray: 0, lawn: 0.5, dust: [0, 0, 1] };
const DUNKEL = { STONE: [["STONE", 0.5], ["ASH", 0.62]], ROCK: [["ASH", 0.6], ["MORD_D", 0.78]], ROOF: [["BARK_D", 0.95], ["TOWER_D", 0.9]], WALL: [["BARK", 0.6], ["BARK_D", 0.85]], GREEN: [["ASH", 0.7], ["MORD_M", 0.74]] };
/** Mordor: rußiger Stein, Schlacke, Eisen und Bretter, Häute. */
const ESSE = { ...BASIS, tones: DUNKEL };
/** Halden vor dem Tor: bleiche Asche neben dunkler Schlacke. */
const HALDE = { ...BASIS, tones: { ...DUNKEL, GREEN: [["ASH", 0.95], ["STONE", 0.74]] }, lawn: 0.35, round: 1 };
const KEGELASCHE = { ...BASIS, tones: { ...DUNKEL, GREEN: [["ASH", 0.62], ["MORD_D", 0.92]], ROCK: [["TOWER_D", 0.95], ["MORD_D", 0.62]] }, lawn: 0.5, round: 1 };
/** Núrnen: Lehm und Holz, WALL Stroh und Korn. */
const NURN = { ...BASIS, tones: { ...DUNKEL, STONE: [["STONE", 0.72], ["ROCK_D", 0.72]], ROCK: [["EARTH", 0.74], ["BARK", 0.8]], ROOF: [["BARK", 0.86], ["BARK_D", 0.85]], WALL: [["THATCH", 0.6], ["THATCH_D", 0.6]] } };
/** Meer von Rhûn: graues Holz, Schilf, Netze. */
const SEE = { ...BASIS, tones: { ...DUNKEL, STONE: [["STONE", 0.85], ["ROCK_D", 0.85]], ROCK: [["EARTH", 0.86], ["BARK", 0.92]], ROOF: [["BARK_L", 0.78], ["BARK", 0.82]], WALL: [["THATCH", 0.64], ["THATCH_D", 0.66]] } };
const WRACK = { ...BASIS, tones: { ...DUNKEL, STONE: [["STONE", 0.7], ["ASH", 0.8]], ROOF: [["BARK", 0.72], ["BARK_D", 0.8]], WALL: [["BARK_L", 0.72], ["BARK", 0.78]] } };
/** Steppe: Planen aus Leinen, ROCK rotes Tuch. */
const STEPPE = { ...BASIS, tones: { ...DUNKEL, STONE: [["STONE", 0.8], ["ROCK_D", 0.8]], ROCK: [["ROOF_RD", 0.8], ["ROOF_RD", 0.62]], ROOF: [["BARK", 0.92], ["BARK_D", 0.9]], WALL: [["WHITE_D", 0.84], ["SAND", 0.78]] } };
const KHAND = { ...STEPPE, tones: { ...STEPPE.tones, ROCK: [["ROOF_RD", 0.72], ["ROOF_RD", 0.56]], WALL: [["BARK_L", 0.84], ["EARTH", 0.86]] } };
/** Grabreiter: STONE stumpfes Eisen, WALL Pferdehaut, GREEN Steppengras. */
const GRABER = { ...BASIS, tones: { ...STEPPE.tones, STONE: [["STONE", 0.95], ["ROCK_D", 0.85]], WALL: [["BARK_L", 1], ["BARK", 1.05]], GREEN: [["HILL_M", 0.92], ["HILL_M", 0.8]] }, lawn: 1, round: 1 };
/** Gondors Stein, verwittert, WALL Netze. */
const KOENIG = { ...BASIS, row: 0.5, tones: { ...DUNKEL, STONE: [["STONE_L", 0.92], ["STONE", 0.84]], ROOF: [["BARK", 0.9], ["BARK_D", 0.9]], WALL: [["BARK_L", 0.7], ["EARTH", 0.72]] } };
const TERRASSE = { ...BASIS, tones: { ...DUNKEL, STONE: [["STONE", 0.7], ["ROCK_D", 0.74]], ROOF: [["BARK", 0.66], ["BARK_D", 0.75]], GREEN: [["EARTH", 0.7], ["BARK", 0.78]] }, lawn: 0.9, round: 1 };
/** Eisenberge: behauener Stein, ROCK rotes Erz, ROOF Bronze, WALL heller geschliffener Stein. */
const EISEN = { ...BASIS, row: 0.34, tones: { STONE: [["STONE", 0.84], ["ROCK_D", 0.86]], ROCK: [["ROOF_RD", 0.74], ["ROCK_D", 0.72]], ROOF: [["BARK_L", 0.62], ["BARK_D", 0.95]], WALL: [["STONE", 0.98], ["STONE", 0.84]], GREEN: [["EARTH", 0.72], ["BARK", 0.85]] } };
/** Orocarni: derselbe Bau aus rötlichem Fels. */
const OROCARNI = { ...EISEN, tones: { ...EISEN.tones, STONE: [["ROCK_M", 0.78], ["ROCK_D", 0.8]], WALL: [["ROCK_L", 0.8], ["ROCK_M", 0.76]] } };
/** Grube: STONE frisch geschlagener Fels, ROCK Erz, WALL rotes Wasser. */
const GRUBENROT = { ...EISEN, row: 0.02, round: 1, tones: { ...EISEN.tones, STONE: [["ROCK_M", 0.7], ["ROCK_D", 0.74]], ROCK: [["EARTH", 0.66], ["ROOF_RD", 0.6]], GREEN: [["EARTH", 0.84], ["BARK_L", 0.7]], WALL: [["ROOF_RD", 0.5], ["ROOF_RD", 0.38]] }, lawn: 0.3 };

/** Lager und Gruben in Gorgoroth, heller als die Schmieden, weil dort kein Feuer steht. */
const LAGER = { ...BASIS, tones: { ...DUNKEL, ROCK: [["ASH", 0.8], ["MORD_D", 0.95]], ROOF: [["BARK", 0.78], ["BARK_D", 0.95]], WALL: [["BARK", 0.86], ["BARK_D", 1.05]], GREEN: [["ASH", 0.85], ["MORD_M", 0.86]] } };

export default {
  "Schmieden von Gorgoroth": { site: { at: [4463.5, 1833], scale: 1, clear: 8, bare: 8, frame: [-6, -6, 6, 5, 0], finds: { "mordor-schmieden": { x: 4463.5, ground: 1833, high: 2, solid: true, box: [-5.6, -6.6, 5.6, 4.4] } } }, bodies: [{ ...ESSE, make: "buildForges", reach: 7.1, high: 4.4 }] },
  "Halden vor dem Schwarzen Tor": { site: { at: [4187.6, 1697], scale: 1, clear: 5, bare: 5, frame: [-4, -3, 4, 3.4, 0], finds: { "bauwerke-schlackenhalden": { x: 4187.6, ground: 1697, high: 2, solid: true, box: [-4, -3, 4, 3.4] } } }, bodies: [{ ...HALDE, make: "buildSlag", reach: 5.5, high: 3.2 }] },
  "Kornhafen am Núrnen-Meer": { site: { at: [4590, 1994], scale: 1, clear: 5.4, bare: 5.4, frame: [-4, -5, 5, 4, 0], finds: { "mordor-kornhafen": { x: 4590, ground: 1994, high: 2, solid: true, box: [-4, -4.4, 5, 4] } } }, bodies: [{ ...NURN, make: "buildGrainQuay", reach: 6.6, high: 2.2 }] },
  "Pfahlbauten am Meer von Rhûn": { site: { at: [5003, 1481], scale: 1, clear: 4.6, bare: 4.6, frame: [-4, -5, 3.6, 2.6, 0], finds: { "mordor-pfahldorf": { x: 5003, ground: 1481, high: 1.9, solid: true, box: [-4, -4.8, 3.4, 2.4] } } }, bodies: [{ ...SEE, make: "buildPileVillage", reach: 5.4, high: 1.9 }] },
  "Gestürzter Belagerungsturm": { site: { at: [4446, 1612], scale: 1, clear: 3.6, bare: 3.6, frame: [-3, -2.6, 3, 2.6, 0], finds: { "mordor-belagerungsturm": { x: 4446, ground: 1612, high: 2, solid: true, box: [-3, -2.4, 3.2, 2] } } }, bodies: [{ ...WRACK, make: "buildSiegeWreck", reach: 4.2, high: 2.2 }] },
  "Wagenburg der Ostlinge": { site: { at: [5200, 1560], scale: 1, clear: 6, bare: 6, frame: [-4.4, -4, 4.6, 4, 0], finds: { "mordor-wagenburg": { x: 5200, ground: 1560, high: 2, solid: true, box: [-4, -4.2, 4.2, 4] } } }, bodies: [{ ...STEPPE, make: "buildWagonFort", reach: 6.4, high: 2.2 }] },
  "Lager der Variags": { site: { at: [4924, 2332], scale: 1, clear: 5.4, bare: 5.4, frame: [-4.4, -4, 4.6, 4, 0], finds: { "mordor-variags": { x: 4924, ground: 2332, high: 2, solid: true, box: [-4, -4.4, 4.4, 4] } } }, bodies: [{ ...KHAND, make: "buildVariags", reach: 5.4, high: 2.3, from: 140, until: 172 }] },
  "Zwergenhalle in den Orocarni": { site: { at: [5874, 1249.5], scale: 1, clear: 7, bare: 7, frame: [-3.4, -9, 3.4, 0, 0], finds: { "mordor-zwergenhalle": { x: 5874, ground: 1245.4, high: 2, solid: true, box: [-3, -6.4, 3, 1.6] } } }, bodies: [{ ...OROCARNI, make: "buildEastHall", reach: 9, high: 6.9 }] },
  "Reihe der Grabreiter": { site: { at: [5190, 1752], scale: 1, clear: 4.8, bare: 4.8, frame: [-4.4, -3, 4.4, 2.4, 0], finds: { "bauwerke-grabreiter": { x: 5190, ground: 1752, high: 2, solid: true, box: [-4, -3, 4, 1.8] } } }, bodies: [{ ...GRABER, make: "buildGraveRiders", reach: 4.6, high: 3 }] },
  "Hand am Meer von Rhûn": { site: { at: [4949, 1431], scale: 1, clear: 3.4, bare: 3.4, frame: [-2.6, -4, 2.8, 2.4, 0], finds: { "bauwerke-grenzhand": { x: 4949, ground: 1431, high: 2, solid: true, box: [-2, -4, 2.4, 2] } } }, bodies: [{ ...KOENIG, make: "buildBorderHand", reach: 3.2, high: 4.9 }] },
  "Aschekegel": { site: { at: [4328, 1763.6], scale: 1, clear: 5, bare: 5, frame: [-4, -4, 4, 3.6, 0], finds: { "gebirge-mordor-aschekegel": { x: 4328, ground: 1763.6, high: 2, solid: true, box: [-3, -4, 3, 2.6] } } }, bodies: [{ ...KEGELASCHE, make: "buildCinderCone", reach: 4.6, high: 4.8 }] },
  "Verwehte Terrassen": { site: { at: [4162.4, 1459.4], scale: 1, clear: 5, bare: 5, frame: [-4, -4, 4, 3.4, 0], finds: { "landschaft-braune-lande-terrassen": { x: 4162.4, ground: 1459.4, high: 2, solid: true, box: [-4, -3.4, 4, 3] } } }, bodies: [{ ...TERRASSE, make: "buildTerraces", reach: 5, high: 2.4 }] },
  "Dáins Tor": { site: { at: [4630.6, 904.6], scale: 1, clear: 6, bare: 6, frame: [-5, -8, 5, 5, 0], finds: { "gebirge-eisenberge-grosses-tor": { x: 4630.6, ground: 904.6, high: 2, solid: true, box: [-4.4, -7, 4.4, 3.6] } } }, bodies: [{ ...EISEN, make: "buildDainsGate", reach: 6.8, high: 10.4 }] },
  "Die Rote Grube": { site: { at: [4697, 931.6], scale: 1, clear: 5.6, bare: 5.6, frame: [-5, -7, 5, 3, 0], finds: { "gebirge-eisenberge-tagebau": { x: 4697, ground: 931.6, high: 2, solid: true, box: [-4.4, -6.4, 4.4, 2.6] } } }, bodies: [{ ...GRUBENROT, make: "buildRedPit", reach: 6.4, high: 4 }] },
  "Schmelzöfen der Eisenberge": { site: { at: [4686.5, 940.6], scale: 1, clear: 4, bare: 4, frame: [-3.8, -4, 3.8, 2, 0], finds: { "gebirge-eisenberge-huette": { x: 4686.5, ground: 940.6, high: 2, solid: true, box: [-3.4, -4, 3.4, 1.8] } } }, bodies: [{ ...EISEN, make: "buildSmelters", reach: 4.6, high: 3 }] },
  "Brücke der Zwergenstraße": { site: { at: [4554.4, 907], scale: 1, clear: 3.4, bare: 3.4, frame: [-3, -2, 3, 2, 0], finds: { "gebirge-eisenberge-bruecke": { x: 4554.4, ground: 907, high: 1.2, solid: true, box: [-2.6, -2, 2.6, 1.8] } } }, bodies: [{ ...EISEN, make: "buildDwarfBridge", reach: 4.7, high: 1.2 }] },
  "Ostwacht": { site: { at: [4893, 896], scale: 1, clear: 3, bare: 3, frame: [-2.6, -7, 2.4, 2.4, 0], finds: { "gebirge-eisenberge-ostwacht": { x: 4893, ground: 896, high: 2, solid: true, box: [-2.2, -7, 1.8, 1.6] } } }, bodies: [{ ...EISEN, make: "buildEastWatch", reach: 3.4, high: 7.6 }] },
  "Orklager in Gorgoroth, Westen": { site: { at: [4314, 1853], scale: 1, clear: 4, bare: 4, frame: [-3, -2.6, 3, 2.6, 0], finds: {} }, bodies: [{ ...LAGER, make: "buildOrcCamp1", reach: 4.4, high: 1.8 }] },
  "Orklager in Gorgoroth, Mitte": { site: { at: [4354, 1837], scale: 1, clear: 4, bare: 4, frame: [-3, -2.6, 3, 2.6, 0], finds: {} }, bodies: [{ ...LAGER, make: "buildOrcCamp2", reach: 4.4, high: 1.8 }] },
  "Grube in Gorgoroth, Mitte": { site: { at: [4366, 1865], scale: 1, clear: 4, bare: 4, frame: [-3, -2.6, 3, 2.6, 0], finds: {} }, bodies: [{ ...LAGER, make: "buildOrcPit1", reach: 4.4, high: 1.8 }] },
  "Grube in Gorgoroth, Süden": { site: { at: [4366, 1897], scale: 1, clear: 4, bare: 4, frame: [-3, -2.6, 3, 2.6, 0], finds: {} }, bodies: [{ ...LAGER, make: "buildOrcPit2", reach: 4.4, high: 1.8 }] },
};
