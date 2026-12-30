/**
 * Paket Stimmung: Jede Gegend bekommt ihren eigenen Boden, düster oder hell, dazu weitere Dörfer und Ruinen und Kleines
 * für den Blick aus der Nähe. Licht, Nebel und Luft derselben Gegenden stehen in moods.js.
 */

import { TONE as T } from "../../hires_art.js";
import { MAT } from "../../hires_kit.js";
import * as B from "./boden.js";
import * as N from "./nah.js";
import * as G from "./gelaende.js";
import { charcoal, hedgeVillage, lostFarm, wayInn } from "./doerfer.js";
export { SMALL } from "./doerfer.js";

export const DETAILS = [];
export const REDRAW = {};
export const PLACES = {};

// Gegenden als Ellipsen [x, y, rx, ry], passend zu moods.js
const AUENLAND = [[2985, 1050, 170, 115]], ALTER_WALD = [[3114, 1082, 36, 46]], GRABHUEGEL = [[3158, 1072, 46, 50]], BREE = [[3270, 1070, 110, 100]], TROLLHOEHEN = [[3500, 1000, 85, 58]];
const ETTEN = [[3580, 900, 85, 62]], ANGMAR = [[3490, 780, 220, 105]], FORNOST = [[3225, 914, 80, 55]], BRUCHTAL = [[3640, 1062, 56, 46]], EREGION = [[3500, 1290, 110, 80]], DUNLAND = [[3440, 1450, 105, 125]];
const WILDNIS = [[3350, 1130, 150, 90], [3150, 1200, 170, 90]], ENEDWAITH = [[3250, 1570, 190, 90], [3190, 1420, 150, 90]], LINDON = [[2560, 1050, 170, 200], [2610, 1290, 130, 100]];
const GUNDABAD = [[3740, 760, 130, 80]], NEBELBERGE = [[3790, 960, 60, 190], [3610, 1180, 50, 110], [3760, 1220, 50, 80]], ANDUINTAL = [[3890, 1040, 60, 220]], LORIEN = [[3825, 1350, 84, 60]], ELANOR = [[3790, 1372, 36, 32]];
const DUESTER_NORD = [[4130, 930, 160, 140]], DUESTER_MITTE = [[4140, 1110, 160, 100]], DOL_GULDUR = [[4070, 1290, 120, 82]], BRAUNE_LANDE = [[4240, 1460, 180, 85]], EREBOR = [[4345, 890, 110, 90]], GRAUE_BERGE = [[4120, 690, 340, 50]], EISENBERGE = [[4660, 870, 190, 85]];
const FANGORN = [[3640, 1555, 84, 74]], ISENGART = [[3560, 1545, 60, 50]], ROHAN = [[3840, 1640, 200, 80]], WEISSE_BERGE = [[3800, 1790, 300, 50]], EMYN_MUIL = [[4080, 1605, 58, 48]], SUEMPFE = [[4190, 1665, 76, 42]], ITHILIEN = [[4160, 1930, 40, 190]], LEBENNIN = [[4000, 1980, 95, 75]], BELFALAS = [[3700, 2020, 300, 90]], ANFALAS = [[3420, 1980, 170, 60]];
const DAGORLAD = [[4390, 1630, 160, 58]], MORGUL = [[4212, 1850, 34, 24]], GORGOROTH = [[4370, 1790, 200, 100], [4300, 1712, 60, 36]], LITHLAD = [[4680, 1830, 180, 80]], NURN = [[4530, 2050, 220, 100]], HARONDOR = [[4100, 2330, 220, 150]], HARAD = [[4600, 2950, 560, 420]], RHUN = [[4860, 1300, 240, 200]], SUEDEN = [[4800, 4150, 900, 520]];

const HEIDE = { soil: T.HILL_D }, GRAUFELS = {}, DUNKELFELS = { l: T.ROCK_M, m: T.ROCK_D, d: T.MORD_M }, SCHLACKE = { l: T.ASH, m: T.MORD_M, d: T.MORD_D }, SANDFELS = { l: T.SAND, m: T.SAND_D, d: T.BARK_L };
/** size = [up, down, half] der Zeichnung in ihren Einheiten. apart: weicht auch dem übrigen Streugut aus. */
const add = (id, stage, every, scale, [up, down, half], draw, shapes, more = {}) => ({ id: `stimmung-${id}`, stage, every, scale: Math.round(scale * (stage < 5 ? 125 : 138)) / 100, up, down, half, shapes, draw: (p) => draw(p), variants: 6, apart: true, ...more });
const flat = { flat: true }, wood = { wood: true }; // wood: steht zwischen den Bäumen
const near = (id, every, scale, size, draw, shapes, more = {}) => add(id, 5, every, scale, size, draw, shapes, { variants: 5, ...more });

export const SCATTER = [
  // Einzelne Höfe, wo der Export keine Dörfer kennt: selten, jeder ein kleiner Fund
  add("koehler", 2, 84, 0.56, [15, 5.4, 15.6], (p) => charcoal(p, B.side(p)), [[3275, 990, 90, 50], [3500, 1010, 80, 55], [3560, 1240, 60, 60]], { variants: 3, wood: true }),
  add("einoedhof", 2, 92, 0.56, [9, 5, 13], (p) => lostFarm(p, B.side(p)), [[3390, 1120, 130, 70], [3150, 1210, 170, 80], [3250, 1540, 170, 90], [3330, 900, 90, 50]], { variants: 4 }),
  add("heckendorf", 2, 78, 0.56, [15, 6, 15], (p) => hedgeVillage(p, B.side(p)), [[3290, 1090, 90, 70]], { variants: 3 }),
  add("gasthof", 2, 118, 0.56, [15, 6, 15], (p) => wayInn(p, B.side(p)), [[3230, 1160, 110, 60], [3420, 1080, 90, 40]], { variants: 2 }),
  // ---- Eriador: im Auenland satt und bunt, nach Osten und Norden immer leerer und kälter
  add("auenland-wiese", 3, 21, 0.62, [2.8, 2.6, 8], (p) => B.meadow(p, [T.WHITE, T.GOLD, T.ROOF_R]), AUENLAND, flat),
  add("altwald-totholz", 3, 19, 0.62, [5, 2, 6], (p) => B.fallenTrunk(p, { fungi: true }), ALTER_WALD, wood),
  add("altwald-wurzelstein", 4, 14, 0.6, [4, 1, 5.4], B.rootStone, ALTER_WALD, wood),
  add("grabhuegel-moor", 3, 22, 0.62, [3, 3, 8], (p) => B.bog(p, { cotton: true }), GRABHUEGEL, flat),
  add("grabhuegel-licht", 4, 19, 0.55, [4, 3, 8], (p) => B.bog(p, { light: true }), GRABHUEGEL),
  add("bree-lichtung", 3, 26, 0.62, [3, 3, 8], B.glade, BREE, flat),
  add("wildnis-heide", 3, 27, 0.66, [3, 2.6, 8], (p) => B.heath(p, HEIDE), WILDNIS, flat),
  add("wildnis-findlinge", 3, 38, 0.66, [4.4, 1.6, 6], B.boulders, WILDNIS),
  add("trollhoehen-totholz", 3, 22, 0.7, [5, 2, 6], (p) => B.fallenTrunk(p, { dark: true }), TROLLHOEHEN, wood),
  add("trollhoehen-kraehen", 3, 40, 0.72, [11.5, 1, 4.6], B.crowTree, TROLLHOEHEN),
  add("trollhoehen-felsen", 3, 26, 0.75, [4.4, 1.6, 6], B.boulders, TROLLHOEHEN),
  add("etten-moor", 3, 21, 0.7, [3, 3, 8], (p) => B.bog(p, { cotton: true }), ETTEN, flat),
  add("etten-heide", 3, 24, 0.66, [3, 2.6, 8], (p) => B.heath(p, { bloom: T.MORD_M }), ETTEN, flat),
  add("fornost-saeulen", 3, 34, 0.62, [7.6, 2.4, 6], (p) => B.brokenColumn(p, MAT.stone), FORNOST),
  add("fornost-gras", 3, 23, 0.6, [2.6, 1.6, 8], (p) => B.windGrass(p), FORNOST, flat),
  add("angmar-reif", 3, 27, 0.72, [4.6, 1.6, 6], B.frostRock, ANGMAR),
  add("angmar-dornen", 3, 25, 0.7, [4.6, 1, 4.6], (p) => B.blackThorn(p, T.MORD_D), ANGMAR),
  add("angmar-pfahl", 3, 62, 0.66, [8.4, 1, 3], B.warnPost, ANGMAR),
  add("angmar-reste", 4, 34, 0.55, [4.4, 1.6, 5.6], (p) => B.relics(p, { soil: T.ASH }), ANGMAR),
  add("bruchtal-farn", 3, 17, 0.6, [3, 1.4, 6], B.ferns, BRUCHTAL, wood),
  add("eregion-saeulen", 3, 40, 0.62, [7.6, 2.4, 6], (p) => B.brokenColumn(p, MAT.white), EREGION),
  add("eregion-wiese", 3, 24, 0.62, [2.8, 2.6, 8], (p) => B.meadow(p, [T.WHITE, T.LEAF_Y], T.LEAF_D), EREGION, flat),
  add("enedwaith-gras", 3, 29, 0.68, [2.6, 1.6, 8], (p) => B.windGrass(p), ENEDWAITH, flat),
  add("enedwaith-moor", 3, 41, 0.72, [3, 3, 8], (p) => B.bog(p, { cotton: true }), ENEDWAITH, flat),
  add("dunland-heide", 3, 25, 0.7, [3, 2.6, 8], (p) => B.heath(p, { bloom: T.ROOF_RD, soil: T.BARK_L }), DUNLAND, flat),
  add("dunland-kraehen", 3, 46, 0.72, [11.5, 1, 4.6], B.crowTree, DUNLAND),
  add("dunland-pfahl", 3, 52, 0.62, [8.4, 1, 3], B.warnPost, DUNLAND),
  add("lindon-wiese", 3, 29, 0.66, [2.8, 2.6, 8], (p) => B.meadow(p, [T.WHITE, T.ROOF_B, T.WHITE_D]), LINDON, flat),
  // ---- Gebirge und Wilderland
  add("gundabad-reste", 3, 27, 0.62, [4.4, 1.6, 5.6], (p) => B.relics(p, { soil: T.ASH }), GUNDABAD),
  add("gundabad-pfahl", 3, 52, 0.66, [8.4, 1, 3], B.warnPost, GUNDABAD),
  add("gundabad-geroell", 3, 25, 0.72, [2.6, 2.6, 7.4], (p) => B.scree(p, DUNKELFELS), GUNDABAD),
  add("nebelberge-geroell", 3, 23, 0.72, [2.6, 2.6, 7.4], (p) => B.scree(p, GRAUFELS), NEBELBERGE),
  add("anduin-wiese", 3, 24, 0.66, [2.8, 2.6, 8], (p) => B.meadow(p, [T.GOLD, T.WHITE, T.ROOF_B]), ANDUINTAL, flat),
  add("anduin-gras", 3, 28, 0.66, [2.6, 1.6, 8], (p) => B.windGrass(p, T.LEAF_M), ANDUINTAL, flat),
  add("lorien-niphredil", 3, 17, 0.6, [2.8, 2.6, 8], (p) => B.meadow(p, [T.WHITE, T.GOLD, T.WHITE], T.LEAF_M), LORIEN, { flat: true, wood: true }),
  add("duesterwald-nord-totholz", 3, 23, 0.68, [5, 2, 6], (p) => B.fallenTrunk(p, { dark: true, fungi: true }), DUESTER_NORD, wood),
  add("duesterwald-nord-pilze", 4, 16, 0.55, [2, 1.6, 4], B.toadstools, DUESTER_NORD, wood),
  add("duesterwald-mitte-totholz", 3, 21, 0.72, [5, 2, 6], (p) => B.fallenTrunk(p, { dark: true, fungi: true }), DUESTER_MITTE, wood),
  add("duesterwald-mitte-kokon", 3, 34, 0.66, [8.6, 1, 5], B.cocoon, DUESTER_MITTE, wood),
  add("duesterwald-mitte-pilze", 4, 15, 0.6, [2, 1.6, 4], (p) => B.toadstools(p, { glow: true, cap: T.GHOST }), DUESTER_MITTE, wood),
  add("dolguldur-kokon", 3, 28, 0.72, [8.6, 1, 5], B.cocoon, DOL_GULDUR, wood),
  add("dolguldur-dornen", 3, 23, 0.75, [4.6, 1, 4.6], (p) => B.blackThorn(p, T.MIRK_D), DOL_GULDUR, wood),
  add("dolguldur-pfahl", 3, 52, 0.66, [8.4, 1, 3], B.warnPost, DOL_GULDUR),
  add("dolguldur-moor", 3, 33, 0.7, [3, 3, 8], (p) => B.bog(p, { water: T.MORD_D }), DOL_GULDUR, flat),
  add("braunelande-boden", 3, 23, 0.72, [2.4, 2.4, 7.4], (p) => B.deadEarth(p, { bones: true, soil: T.BARK_L }), BRAUNE_LANDE, flat),
  add("braunelande-kraehen", 3, 50, 0.74, [11.5, 1, 4.6], B.crowTree, BRAUNE_LANDE),
  add("erebor-heide", 3, 27, 0.66, [3, 2.6, 8], (p) => B.heath(p, { bloom: T.GOLD_D, soil: T.BARK_L }), EREBOR, flat),
  add("graueberge-reif", 3, 28, 0.72, [4.6, 1.6, 6], B.frostRock, GRAUE_BERGE),
  add("eisenberge-geroell", 3, 27, 0.72, [2.6, 2.6, 7.4], (p) => B.scree(p, { l: T.ROCK_L, m: T.ROCK_M, d: T.ROOF_RD }), EISENBERGE),
  // ---- Rohan und Gondor
  add("fangorn-totholz", 3, 21, 0.75, [5, 2, 6], (p) => B.fallenTrunk(p, { fungi: true }), FANGORN, wood),
  add("fangorn-farn", 4, 13, 0.62, [3, 1.4, 6], B.ferns, FANGORN, wood),
  add("fangorn-wurzelstein", 4, 17, 0.62, [4, 1, 5.4], B.rootStone, FANGORN, wood),
  add("isengart-schlacke", 3, 24, 0.55, [3.4, 2, 6], B.slag, ISENGART),
  add("rohan-gras", 3, 25, 0.72, [2.6, 1.6, 8], (p) => B.windGrass(p, T.THATCH_D), ROHAN, flat),
  add("rohan-wiese", 3, 29, 0.66, [2.8, 2.6, 8], (p) => B.meadow(p, [T.WHITE, T.GOLD], T.THATCH_D), ROHAN, flat),
  add("weisseberge-geroell", 3, 25, 0.72, [2.6, 2.6, 7.4], (p) => B.scree(p, { l: T.STONE_L, m: T.STONE, d: T.ROCK_D }), WEISSE_BERGE),
  add("emynmuil-geroell", 3, 22, 0.75, [2.6, 2.6, 7.4], (p) => B.scree(p, DUNKELFELS), EMYN_MUIL),
  add("suempfe-lichter", 3, 25, 0.6, [4, 3, 8], (p) => B.bog(p, { light: true, water: T.MIRK_D }), SUEMPFE),
  add("ithilien-kraeuter", 3, 19, 0.62, [2.8, 2.6, 8], (p) => B.meadow(p, [T.ROOF_B, T.WHITE, T.ROOF_R], T.LEAF_D), ITHILIEN, flat),
  add("ithilien-farn", 4, 15, 0.6, [3, 1.4, 6], B.ferns, ITHILIEN, wood),
  add("ithilien-saeulen", 3, 43, 0.6, [7.6, 2.4, 6], (p) => B.brokenColumn(p, MAT.white), ITHILIEN),
  add("lebennin-wiese", 3, 19, 0.66, [2.8, 2.6, 8], (p) => B.meadow(p, [T.GOLD, T.GOLD, T.WHITE]), LEBENNIN, flat),
  add("belfalas-heide", 3, 30, 0.66, [3, 2.6, 8], (p) => B.heath(p, { bloom: T.ROOF_B, soil: T.SAND }), [...BELFALAS, ...ANFALAS], flat),
  // ---- Mordor und der Osten
  add("dagorlad-reste", 3, 21, 0.62, [4.4, 1.6, 5.6], (p) => B.relics(p, { soil: T.BARK_L }), DAGORLAD),
  add("dagorlad-boden", 3, 23, 0.72, [2.4, 2.4, 7.4], (p) => B.deadEarth(p, { bones: true, soil: T.BARK }), DAGORLAD, flat),
  add("dagorlad-kraehen", 3, 47, 0.72, [11.5, 1, 4.6], B.crowTree, DAGORLAD),
  add("morgul-blumen", 3, 13, 0.62, [3.4, 1.8, 6], B.paleFlowers, MORGUL),
  add("gorgoroth-schlacke", 3, 27, 0.72, [3.4, 2, 6], B.slag, GORGOROTH),
  add("gorgoroth-spalten", 3, 34, 0.75, [8.4, 1.8, 6], B.vent, GORGOROTH),
  add("gorgoroth-pfahl", 3, 66, 0.62, [8.4, 1, 3], B.warnPost, GORGOROTH),
  add("lithlad-boden", 3, 25, 0.75, [2.4, 2.4, 7.4], (p) => B.deadEarth(p, { bones: true, soil: T.ASH }), LITHLAD, flat),
  add("lithlad-dornen", 3, 33, 0.72, [4.6, 1, 4.6], B.blackThorn, LITHLAD),
  add("nurn-boden", 3, 31, 0.72, [2.4, 2.4, 7.4], (p) => B.deadEarth(p, { soil: T.BARK }), NURN, flat),
  add("rhun-gras", 3, 32, 0.75, [2.6, 1.6, 8], (p) => B.windGrass(p, T.THATCH), RHUN, flat),
  add("harondor-boden", 3, 33, 0.72, [2.4, 2.4, 7.4], (p) => B.deadEarth(p, { bones: true, soil: T.SAND_D }), HARONDOR, flat),
  add("harad-felsen", 3, 52, 0.72, [2.6, 2.6, 7.4], (p) => B.scree(p, SANDFELS), HARAD),
  add("sueden-farn", 3, 58, 0.75, [3, 1.4, 6], B.ferns, SUEDEN),

  // ---- Geländeformen und Gehölze quer durch die Karte, je Gegend andere
  add("felsnase", 3, 48, 0.66, [3.6, 1.4, 8.6], (p) => G.rockRib(p), [...WILDNIS, ...ENEDWAITH, ...DUNLAND, ...TROLLHOEHEN, ...FORNOST, ...ETTEN, ...ROHAN], { variants: 12 }),
  add("felsnase-kalk", 3, 50, 0.66, [3.6, 1.4, 8.6], (p) => G.rockRib(p, [T.STONE, T.STONE_L, T.ROCK_D]), [...LINDON, ...BELFALAS, ...ANFALAS, ...ITHILIEN]),
  add("grenzwall", 3, 58, 0.66, [3.4, 2, 12.2], G.dyke, [...FORNOST, ...WILDNIS, ...BREE]),
  add("altpflaster", 3, 49, 0.62, [1.4, 1.6, 6.8], G.oldPaving, [...FORNOST, ...WILDNIS, ...ENEDWAITH], flat),
  add("kopfweiden", 3, 41, 0.6, [7.4, 1.1, 9.8], G.pollard, [...AUENLAND, ...ANDUINTAL, ...LEBENNIN]),
  add("birken", 3, 33, 0.72, [9.6, 1.4, 5], (p) => G.birches(p), [...LINDON, ...ETTEN, ...EREGION, ...WILDNIS, ...EREBOR]),
  add("birken-herbst", 3, 47, 0.72, [9.6, 1.4, 5], (p) => G.birches(p, [T.LEAF_Y, T.GOLD_D, T.GOLD]), [...FORNOST, ...TROLLHOEHEN, ...DUNLAND]),
  add("ginster", 3, 36, 0.62, [2.8, 1.6, 6], (p) => G.broom(p), [...WILDNIS, ...BREE, ...ENEDWAITH, ...ROHAN]),
  add("weissdorn", 3, 40, 0.62, [2.8, 1.6, 6], (p) => G.broom(p, T.WHITE), [...LINDON, ...LEBENNIN, ...EREGION]),
  add("wacholder", 3, 35, 0.68, [5.2, 1.6, 5.2], G.juniper, [...DUNLAND, ...ITHILIEN, ...BELFALAS, ...EREBOR]),
  add("feldhecke", 3, 45, 0.58, [2.6, 1.4, 8.4], G.hedge, [...AUENLAND, ...BREE, ...LEBENNIN]),
  add("binsen", 3, 35, 0.62, [2.4, 1.8, 6], G.rushes, [...GRABHUEGEL, ...BREE, ...ENEDWAITH, ...ANDUINTAL, ...LINDON], flat),

  // ---- Aus der Nähe, ab 11x: Menschenwerk, Tiere, Spuren
  near("nah-zaun", 14, 0.42, [2.8, 0.8, 5.6], N.pasture, [...AUENLAND, ...BREE, ...ROHAN, ...LEBENNIN], { by: ["hof", 15] }),
  near("nah-mauer", 20, 0.4, [2.4, 0.8, 5.8], N.dryWall, [...AUENLAND, ...LEBENNIN, ...BELFALAS, ...ANFALAS], { by: ["hof", 17] }),
  near("nah-bienen", 26, 0.4, [3, 0.7, 3.8], N.beehives, [...AUENLAND, [4016, 1040, 40, 30]], { by: ["hof", 17] }),
  near("nah-korb", 16, 0.38, [2.2, 0.8, 4.2], N.basket, [...AUENLAND, ...LEBENNIN], { by: ["hof", 14] }),
  near("nah-wegstein", 12, 0.42, [3.8, 0.7, 2], N.milestone, [...BREE, ...WILDNIS, ...FORNOST, ...LEBENNIN, ...ENEDWAITH], { by: ["weg", 4] }),
  near("nah-traenke", 22, 0.4, [2, 0.8, 3.4], N.trough, [...ROHAN, ...BREE, ...LEBENNIN], { by: ["hof", 15] }),
  near("nah-hackklotz", 20, 0.4, [3.4, 0.8, 4], N.chopping, [...BREE, ...ANDUINTAL, ...EREBOR], { by: ["hof", 14] }),
  near("nah-feuerstelle", 22, 0.42, [6.2, 1.2, 5.6], (p) => N.campfire(p), [...WILDNIS, ...TROLLHOEHEN, ...ITHILIEN, ...ANDUINTAL, ...RHUN, ...EREGION], { by: ["weg", 14] }),
  near("nah-hase", 25, 0.42, [3.8, 0.7, 2.6], N.hare, [...AUENLAND, ...BREE, ...ROHAN, ...ANDUINTAL, ...LEBENNIN, ...WILDNIS]),
  near("nah-fuchs", 44, 0.42, [3, 0.7, 4], N.fox, [...BREE, ...WILDNIS, ...ANDUINTAL, ...ENEDWAITH, ...ITHILIEN]),
  near("nah-dachs", 46, 0.42, [2, 0.7, 2.8], N.badger, [...AUENLAND, ...ALTER_WALD, ...BREE]),
  near("nah-eule", 42, 0.42, [4.8, 0.7, 1.8], N.owlPost, [...ALTER_WALD, ...BREE, ...FANGORN, ...DUESTER_NORD], wood),
  near("nah-wolf", 46, 0.42, [4, 0.8, 5.2], N.wolf, [...TROLLHOEHEN, ...ETTEN, ...EREGION, ...ANGMAR, ...GUNDABAD, ...NEBELBERGE]),
  near("nah-kraehen", 31, 0.42, [2.4, 1, 5.4], N.crows, [...DAGORLAD, ...DUNLAND, ...ETTEN, ...BRAUNE_LANDE, ...ISENGART]),
  near("nah-ameisen", 27, 0.4, [2, 0.6, 2.4], N.anthill, [...ALTER_WALD, ...BREE, ...FANGORN, ...ITHILIEN], wood),
  near("nah-eidechse", 21, 0.42, [2.4, 0.7, 2.4], N.lizard, [...ITHILIEN, ...BELFALAS, ...HARONDOR]),
  near("nah-pilze", 11, 0.4, [1.8, 1.4, 3], N.mushrooms, [...ALTER_WALD, ...FANGORN, ...TROLLHOEHEN], wood),
  near("nah-bluemchen", 11, 0.42, [2.6, 1, 3.2], (p) => N.posy(p, [T.WHITE, T.ROOF_B, T.ROOF_R]), [...AUENLAND, ...BREE, ...BRUCHTAL, ...ITHILIEN]),
  near("nah-goldstern", 9, 0.42, [2.6, 1, 3.2], (p) => N.posy(p, [T.GOLD, T.WHITE]), [...LORIEN, ...LEBENNIN, ...ELANOR], wood),
  near("nah-pfuetze", 13, 0.42, [1.8, 1.2, 4.2], N.puddle, [...BREE, ...DUNLAND, ...ENEDWAITH, ...GRABHUEGEL], { flat: true, by: ["weg", 9] }),
  near("nah-faehrte", 15, 0.42, [1.6, 1.6, 6], (p) => N.tracks(p), [...WILDNIS, ...ROHAN, ...BRAUNE_LANDE, ...ANDUINTAL, ...EREGION, ...ITHILIEN], flat),
  near("nah-schneespur", 15, 0.42, [1.6, 1.6, 6], (p) => N.tracks(p, T.SNOW_S, 0.5), [...ANGMAR, ...GRAUE_BERGE, ...GUNDABAD], flat),
  near("nah-reif", 13, 0.42, [2.2, 1.4, 4], N.rime, [...ANGMAR, ...GRAUE_BERGE, ...ETTEN], flat),
  near("nah-netz", 19, 0.45, [5, 0.7, 4.4], N.web, [...DUESTER_MITTE, ...DOL_GULDUR], wood),
  near("nah-schlamm", 13, 0.42, [1.6, 1.4, 3.8], N.mire, [...DOL_GULDUR, ...SUEMPFE, ...MORGUL], { flat: true, wood: true }),
  near("nah-schaedel", 25, 0.42, [2.2, 0.8, 2.6], N.skull, [...DAGORLAD, ...DOL_GULDUR, ...BRAUNE_LANDE, ...GUNDABAD, ...DUNLAND]),
  near("nah-schaedel-asche", 31, 0.42, [2.2, 0.8, 2.6], (p) => N.skull(p, T.ASH), [...GORGOROTH, ...LITHLAD]),
  near("nah-pfeile", 25, 0.42, [3.2, 1.2, 4], N.arrows, [...DAGORLAD, ...GUNDABAD, ...ITHILIEN, ...ROHAN]),
  near("nah-glut", 12, 0.42, [1.4, 1.4, 4], N.embers, GORGOROTH, flat),
  near("nah-steine", 13, 0.42, [2.6, 2.6, 7.4], (p) => B.scree(p, SCHLACKE), [...GORGOROTH, ...LITHLAD]),
  near("nah-muscheln", 13, 0.4, [0.8, 1.4, 3.6], N.shells, [[3400, 2085, 220, 30], [3700, 2130, 90, 30]], flat),
];
