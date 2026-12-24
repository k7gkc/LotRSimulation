/** Paket bauwerke. Felder und Regeln: web/js/pakete/README.md, Auftrag: pakete/bauwerke/. */

import { graveRiders, thrallGraves, winePress } from "./funde.js";
import { crossingsOfPoros, fordOfBruinen, fordsOfIsen, sarnFord } from "./furten.js";
import { carvedOliphaunt, fishBones, lastRest, slagMounds, trailArcher } from "./spuren.js";
import { durinsStone, durinsTower, morgulFlowers, tarlangNeck } from "./motive.js";
import { borderHand, lostStandard, quietBay, roadCistern } from "./osten.js";
import { carachAngren, durthang, framsburg, tarnost } from "./orte.js";

export const DETAILS = [
  {
    id: "bauwerke-grabreiter", x: 5190, y: 1752, stage: 2, scale: 0.85, up: 21, down: 5, half: 23, clear: true,
    name_de: "Reihe der Grabreiter", name_en: "Riders on the barrow",
    text_de: "Leere Rüstungen auf Pferdehäuten, von Pfählen getragen: So ehrt ein Stamm der Steppe die Reiter, die nach Westen zogen und nicht heimkamen. Wer im Grab darunter liegt, weiß niemand mehr.",
    text_en: "Empty armour on horse hides, held up by stakes: thus a tribe of the steppe honours the riders who went west and never came home. No one remembers who lies in the barrow beneath.",
    canon: "frei", source: "Frei ergänzt: Brauch und Ort. Die Kriegszüge der Ostlinge nach Westen: Der Herr der Ringe, Anhang A", draw: graveRiders,
  },
  {
    id: "bauwerke-kelter", x: 4901, y: 1228, stage: 3, scale: 0.5, up: 14, down: 5.5, half: 17, clear: true,
    name_de: "Baumkelter in Dorwinion", name_en: "Beam press in Dorwinion",
    text_de: "Ein ganzer Eichenstamm drückt die Trauben aus, ein Stein am freien Ende zieht ihn herab. Der starke Wein geht in Fässern den Fluss hinauf, bis in die Keller des Elbenkönigs.",
    text_en: "A whole oak trunk presses the grapes, drawn down by a stone at its free end. The strong wine goes up the river in barrels, as far as the Elvenking's cellars.",
    canon: "buch", source: "Der Hobbit, Kapitel 9: Wein aus Dorwinion. Die Kelter ist frei ergänzt", draw: winePress,
  },
  {
    id: "bauwerke-knechtsgraeber", x: 4584, y: 2122, stage: 3, scale: 0.8, up: 12.5, down: 7.5, half: 16, clear: true,
    name_de: "Gräberfeld der Knechte", name_en: "Graves of the thralls",
    text_de: "Steine bekommen die Knechte von Nurn nicht. Also steckt man ihnen Hacke oder Gabel ans Grab, manchem auch ein geschnitztes Zeichen der Heimat. In der Mitte steht ein Joch, das niemand mehr trägt.",
    text_en: "The thralls of Nurn are given no stones. So a hoe or fork is set at the grave, and for some a carved sign of home. In the middle stands a yoke that no one bears any more.",
    canon: "frei", source: "Frei ergänzt. Die Felder der Knechte am Núrnen-Meer: Der Herr der Ringe, Buch VI, Kapitel 2", draw: thrallGraves,
  },
  {
    id: "bauwerke-schlackenhalden", x: 4192, y: 1704, stage: 2, scale: 0.44, up: 13.5, down: 6.5, half: 21.5, clear: true,
    name_de: "Halden vor dem Schwarzen Tor", name_en: "Spoil heaps before the Black Gate",
    text_de: "Was Mordors Gruben und Öfen ausspeien, kippt man vor das Tor: Schlacke, Asche, giftige Erde. Hier wächst nichts mehr, auch nicht im Frühling. Zwischen solchen Halden lagen Frodo und Sam, als sie das Tor verschlossen fanden.",
    text_en: "What Mordor's pits and furnaces spew out is tipped before the gate: slag, ash, poisoned earth. Nothing grows here any more, not even in spring. Among heaps like these Frodo and Sam lay when they found the gate shut.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 2 und 3. Kippbühne und Karren sind frei ergänzt", draw: slagMounds,
  },
  {
    id: "bauwerke-olifantenpfad", x: 4120, y: 2272, stage: 3, scale: 0.8, up: 12.5, down: 8, half: 20.5, clear: true,
    name_de: "Bogenschütze am Olifantenpfad", name_en: "Archer on the oliphaunt trail",
    text_de: "Wo ein Mûmak ging, bleibt eine Schneise. Dieser hier warf seinen Kriegsturm ab und lief weiter. Ein Bogenschütze aus Harad hält auf den Trümmern Ausschau, ob das Tier zurückkommt. Oder die Waldläufer.",
    text_en: "Where a mûmak has walked, a swathe remains. This one threw off its war-tower and ran on. An archer of Harad keeps watch on the wreck, in case the beast comes back. Or the Rangers do.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 4: ein Mûmak bricht aus. Ort, Turm und Schütze sind frei ergänzt", draw: trailArcher,
  },
  {
    id: "bauwerke-fischgraeten", x: 4160, y: 1642, stage: 4, scale: 0.45, up: 7, down: 4.5, half: 9.5, clear: true,
    name_de: "Gollums Mahlzeit", name_en: "Gollum's meal",
    text_de: "Sauber abgenagt und der Größe nach hingelegt. Elbenbrot bekam Gollum nicht hinunter, von Fisch sang er den ganzen Weg. Die nassen Abdrücke führen vom Stein zurück in den Sumpf.",
    text_en: "Picked clean and laid out by size. Gollum could not swallow elven bread, but he sang of fish the whole way. The wet prints lead from the stone back into the marsh.",
    canon: "buch", source: "Der Herr der Ringe, Buch IV, Kapitel 2: Gollums Hunger und sein Lied. Der Fund ist frei ergänzt", draw: fishBones,
  },
  {
    id: "bauwerke-letzte-rast", x: 4302, y: 1834, stage: 4, scale: 0.62, up: 9.5, down: 4, half: 10.5, clear: true, off_mountain: true, days: [184, 185],
    name_de: "Letzte Rast vor dem Berg", name_en: "Last rest before the Mountain",
    text_de: "Das Wasser ist aus, der Weg fast zu Ende. Frodo schläft unter beiden Mänteln, Sam sitzt wach daneben und streitet mit sich selbst, ob es noch Hoffnung gibt. Am Morgen wird er Frodo tragen.",
    text_en: "The water is gone, the road almost at its end. Frodo sleeps under both cloaks. Sam sits awake beside him, arguing with himself whether any hope is left. In the morning he will carry Frodo.",
    canon: "buch", source: "Der Herr der Ringe, Buch VI, Kapitel 3. Der Unterschlupf und die beiden Mäntel sind frei ergänzt", draw: lastRest,
  },
  {
    id: "bauwerke-spielzeug-olifant", x: 4028.4, y: 2481.6, stage: 4, scale: 0.16, up: 10.5, down: 3.5, half: 10, clear: true,
    name_de: "Geschnitzter Olifant", name_en: "Carved oliphaunt",
    text_de: "Ein Bein ist durch einen Zweig ersetzt, der Stoßzahn mit rotem Garn geflickt. Der Vater schnitzte ihn, bevor er mit den Olifanten nach Norden zog. Jeden Abend stellt ihn jemand auf die Mauer, den Rüssel zur Straße.",
    text_en: "One leg is replaced by a twig, the tusk mended with red yarn. The father carved it before he went north with the oliphaunts. Every evening someone sets it on the wall, its trunk towards the road.",
    canon: "frei", source: "Frei ergänzt. Die Olifanten der Haradrim: Der Herr der Ringe, Buch IV, Kapitel 4", draw: carvedOliphaunt,
  },
  {
    id: "bauwerke-schlangenbanner", x: 4076, y: 2374, stage: 4, scale: 0.6, up: 14.5, down: 6, half: 15, clear: true, days: [176, 100000],
    name_de: "Verlorenes Schlangenbanner", name_en: "Lost serpent banner",
    text_de: "Schwarze Schlange auf Scharlach: Unter diesem Zeichen ritten die Haradrim auf den Pelennor, bis König Théoden ihren Bannerträger niederschlug. Ein Flüchtender trug das Tuch bis hierher. Dann brauchte er die Hände für etwas anderes.",
    text_en: "Black serpent on scarlet: under this sign the Haradrim rode onto the Pelennor, until King Théoden cut down their standard-bearer. Someone in flight carried the cloth this far. Then they needed their hands for something else.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 6: das Banner und sein Fall. Flucht und Fundort sind frei ergänzt", draw: lostStandard,
  },
  {
    id: "bauwerke-zisterne", x: 4304, y: 1760, stage: 3, scale: 0.46, up: 14.5, down: 6, half: 13, clear: true,
    name_de: "Zisterne an der Heerstraße", name_en: "Cistern on the army road",
    text_de: "Wer Heere durch die Asche treibt, muss sie tränken. Das Wasser steht seit Wochen und schmeckt nach Eisen. Am Rand sind zwei Paar Füße zu sehen, nackt und viel zu klein für Orks. Die Wache hat sie noch nicht bemerkt.",
    text_en: "Whoever drives armies through the ash must water them. This water has stood for weeks and tastes of iron. By the rim are the prints of two pairs of feet, bare and far too small for orcs. The guard has not noticed them yet.",
    canon: "frei", source: "Frei ergänzt. Der Weg von Frodo und Sam auf dieser Straße: Der Herr der Ringe, Buch VI, Kapitel 3", draw: roadCistern,
  },
  {
    id: "bauwerke-grenzhand", x: 4949, y: 1431, stage: 2, scale: 0.8, up: 20.5, down: 5, half: 13, clear: true,
    name_de: "Die Hand am Meer von Rhûn", name_en: "The hand by the Sea of Rhûn",
    text_de: "Bis an dieses Ufer reichte Gondor einst, zur Zeit seiner größten Macht. Von dem steinernen König, der hier nach Osten Halt gebot, blieb nur die erhobene Hand. Die Fischer hängen ihre Netze daran.",
    text_en: "Gondor once reached to this shore, in the days of its greatest power. Of the stone king who bade the East halt here, only the raised hand remains. The fisherfolk hang their nets on it.",
    canon: "frei", source: "Frei ergänzt: das Standbild. Gondors Grenze am Meer von Rhûn: Der Herr der Ringe, Anhang A", draw: borderHand,
  },
  {
    id: "bauwerke-stille-bucht", x: 5027, y: 1373, stage: 3, scale: 0.75, up: 19, down: 5, half: 17, clear: true,
    name_de: "Stille Bucht", name_en: "The quiet bay",
    text_de: "An einem Binnenmeer im Osten erwachten die ersten Elben, und das Erste, was sie sahen, waren die Sterne. Die Bucht von damals gibt es nicht mehr. Hier aber liegen Mulden im Moos, Paar neben Paar, und niemand schläft darin.",
    text_en: "By an inland sea in the East the first Elves awoke, and the first thing they saw was the stars. The bay of that time is gone. Yet here are hollows in the moss, pair beside pair, and no one sleeps in them.",
    canon: "frei", source: "Frei ergänzt: Ort und Mulden. Das Erwachen in Cuiviénen: Das Silmarillion, Kapitel 3", draw: quietBay,
  },
];
export const SCATTER = [];
/** Neue Fassungen vorhandener Motive: { "rhovanion-erzkarren": { draw, up, half } }. */
export const REDRAW = {
  "rhovanion-durinsturm": { draw: durinsTower, x: 3715, y: 1347, up: 37, down: 3.5, half: 16.5 },
  "rhovanion-durins-stein": { draw: durinsStone, up: 13, down: 3, half: 8.5 },
  "gondor-tarlang": { draw: tarlangNeck, up: 21, down: 9, half: 22.8 },
  "mordor-morgulblumen": { draw: morgulFlowers, y: 1864, up: 7, down: 5.5, half: 9.5 },
};
/** Benannte Orte, wie in areas/<bereich>/places.js. */
export const PLACES = {
  "Carach Angren": { draw: carachAngren, scale: 0.75, up: 25, down: 8, half: 23 },
  Durthang: { draw: durthang, scale: 0.72, up: 29, down: 7, half: 18 },
  Framsburg: { draw: framsburg, scale: 1.15, up: 12.8, down: 4.6, half: 18 },
  "Fords of Isen": { draw: fordsOfIsen, scale: 0.8, up: 16.5, down: 6.5, half: 19 },
  "Ford of Bruinen": { draw: fordOfBruinen, scale: 0.8, up: 15.5, down: 10, half: 26 },
  "Sarn Ford": { draw: sarnFord, scale: 0.8, up: 12.5, down: 7, half: 14 },
  "Crossings of Poros": { draw: crossingsOfPoros, scale: 0.8, up: 20.5, down: 9.8, half: 19 },
  Tarnost: { draw: tarnost, scale: 0.68, up: 26, down: 7, half: 18 },
};
/** Namenlose Dörfer und Ruinen je Bereich: { rhovanion: { village_dwarf: (p, v) => {} } }. */
export const SMALL = {};
