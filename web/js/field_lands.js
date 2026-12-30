/**
 * Wie die Gegenden bewirtschaftet sind (field_lands.js): Haus, Scheune, Bäume am Hof, wie viele Höfe, wie viel Gras und Fels.
 * Die Namen stehen in areas/<bereich>/regions.json. Nach dem Buch: Das Auenland ist dicht bestellt, in Eregion und Minhiriath
 * wohnt fast niemand mehr, in Ithilien und in den Braunen Landen keiner.
 */

const BASE = { home: "cottage", barn: "barn", fruit: "fruit", tree: "oak", tall: "poplar", hedge: true, orchard: 0.4, sides: 3, trees: 6, farms: 0, rocks: 0.03, bushes: 0.12, grass: 0.35 };
const make = (more) => ({ ...BASE, ...more });
const FOLK = {
  hobbit: make({ home: "hobbit", big: 1.0, barn: null, front: true, orchard: 0.9, sides: 4, trees: 9 }), // die Tür zeigt nach Süden
  gondor: make({ home: "house", oast: true, orchard: 0.6, sides: 4 }),
  rohan: make({ home: "hall", big: 1.0, hedge: false, orchard: 0.1, sides: 2, trees: 3 }),
  north: make({}),
  dunland: make({ home: "hut", barn: null, hedge: false, orchard: 0, sides: 1, trees: 4 }),
  south: make({ home: "clay", barn: null, hedge: false, fruit: "palm", tree: "palm", tall: "palm", orchard: 0.6, sides: 2, trees: 7 }),
  east: make({ home: "tent", barn: null, hedge: false, orchard: 0, sides: 1, trees: 2 }),
  nurn: make({ home: "hut", barn: "barn", hedge: false, tree: "dead", tall: "dead", orchard: 0, sides: 4, trees: 2 }),
  elf: make({ home: "elf", big: 1.05, barn: null, hedge: false, orchard: 0.3, sides: 0, trees: 12 }),
};
const land = (folk, more) => ({ ...FOLK[folk], ...more });
const LANDS = {
  "Auenland": land("hobbit", { farms: 0.46, bushes: 0.2, grass: 0.45 }), "Breeland": land("north", { farms: 0.2, bushes: 0.22 }), "Hügelgräberhöhen": land("north", { rocks: 0.08, grass: 0.6 }),
  "Trollhöhen": land("north", { rocks: 0.14, bushes: 0.2 }), "Bruchtal": land("elf", { rocks: 0.08, bushes: 0.2 }), "Angmar": land("north", { rocks: 0.18, bushes: 0.03, grass: 0.12 }), "Forochel": land("north", { rocks: 0.08, bushes: 0.02, grass: 0.05 }),
  "Eregion": land("elf", { rocks: 0.06, bushes: 0.3 }), "Dunland": land("dunland", { farms: 0.12, rocks: 0.08, bushes: 0.2 }), "Minhiriath und Enedwaith": land("north", { farms: 0.015, grass: 0.6 }), "Blaue Berge": land("north", { rocks: 0.12 }),
  "Fangorn": land("elf", { rocks: 0.05, bushes: 0.25 }), "Rohan": land("rohan", { farms: 0.12, grass: 0.8, bushes: 0.04 }), "Weisses Gebirge": land("gondor", { farms: 0.05, rocks: 0.12 }), "Dwimorberg": land("gondor", { rocks: 0.2, bushes: 0.02, grass: 0.1 }),
  "Andrast": land("gondor", { farms: 0.03, rocks: 0.08 }), "Belfalas und Anfalas": land("gondor", { farms: 0.3 }), "Lebennin": land("gondor", { farms: 0.36 }), "Ithilien": land("gondor", { bushes: 0.3 }), "Emyn Muil": land("gondor", { rocks: 0.22, bushes: 0.05 }),
  "Harondor": land("south", { farms: 0.02, rocks: 0.06, grass: 0.5 }), "Umbar": land("south", { farms: 0.24 }), "Harad": land("south", { farms: 0.04, rocks: 0.05, bushes: 0.08, grass: 0.4 }), "Ferner Sueden": land("south", { farms: 0.05, bushes: 0.25 }),
  "Nurn": land("nurn", { farms: 0.3, rocks: 0.06, grass: 0.3 }), "Khand": land("east", { farms: 0.05, grass: 0.6 }), "Rhun": land("east", { farms: 0.08, grass: 0.8 }), "Orocarni": land("east", { farms: 0.02, rocks: 0.12 }),
  "Lorien": land("elf", { bushes: 0.1, grass: 0.5 }), "Braune Lande": land("north", { rocks: 0.05, bushes: 0.02, grass: 0.3 }), "Duesterwald Nord": land("elf", { bushes: 0.2 }), "Duesterwald Sued": land("north", { bushes: 0.12, rocks: 0.05 }),
  "Tal des Anduin": land("north", { farms: 0.06, grass: 0.6 }), "Erebor und Thal": land("north", { farms: 0.3, rocks: 0.06 }), "Eisenberge": land("north", { farms: 0.03, rocks: 0.14 }), "Graue Berge": land("north", { rocks: 0.16, bushes: 0.05 }),
};
const WILD = land("north", {});
export const landOf = (name) => LANDS[name] ?? WILD;
/** Hier stehen Schirmakazien und Palmen statt Eichen. */
export const DRY_WOOD = new Set(["Harondor", "Umbar", "Harad", "Khand"]);

const VILLAGES = [[/shire/, "hobbit"], [/gondor|_dol/, "gondor"], [/rohan/, "rohan"], [/dunland/, "dunland"], [/harad/, "south"], [/rhun/, "east"], [/nurn/, "nurn"], [/lindon|silvan|galadhrim/, "elf"]];
/** Wer in einem gezeichneten Dorf wohnt. Felder ohne Dorf richten sich nach ihrer Gegend. */
export const homeOf = (sprite, name) => { const v = /^village/.test(sprite) ? VILLAGES.find(([k]) => k.test(sprite)) : null; return v ? FOLK[v[1]] : landOf(name); };
