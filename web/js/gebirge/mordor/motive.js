/** Entdeckungen und Streu-Elemente: Schattengebirge und Aschengebirge (Ephel Dúath, Ered Lithui). Felder wie in areas/README.md. */

import { TONE as T } from "../../hires_art.js";
import * as S from "./motive_szenen.js";
import * as K from "./motive_streu.js";

const G = "gebirge-mordor-", LOTR = "Der Herr der Ringe";
/** Kurzform einer Entdeckung. Eine Einheit der Zeichnung ist meist 0,62 Daten-Pixel, ein Ork also etwa 2,6. */
const find = (id, x, y, stage, [up, down, half], [name_de, name_en], [text_de, text_en], canon, source, draw, more = {}) =>
  ({ id: G + id, x, y, stage, scale: 0.62, up, down, half, clear: true, on: "any", name_de, name_en, text_de, text_en, canon, source, draw, ...more });

export const DETAILS = [
  find("kankras-lauer", 4231, 1829, 3, [13, 4, 9], ["Torech Ungol, der obere Ausgang", "Torech Ungol, the upper way out"],
    ["Knapp unter der Scharte des Passes endet Kankras Stollen. Fäden spannen sich über den Spalt, im Schutt liegen Knochen. Auch Orks gehen hier nur, wenn sie müssen.", "Just below the cleft of the pass Shelob's tunnel comes to an end. Strands hang across the opening and bones lie in the scree. Even orcs come here only when they must."],
    "buch", `${LOTR}, Die zwei Türme, Buch IV, Kapitel 9`, S.lair, { place: "Cirith Ungol" }),
  find("stiegen", 4219, 1838, 4, [19.5, 4.5, 9], ["Die Stiegen von Cirith Ungol", "The Stairs of Cirith Ungol"],
    ["Aus dem Morgultal führt erst eine gerade, dann eine gewundene Treppe die Wand hinauf. Die Stufen sind ausgetreten, manche fehlen, daneben fällt der Fels ins Dunkel.", "From the Morgul Vale a straight stair and then a winding one climb the cliff. The steps are worn, some are missing, and beside them the rock drops into darkness."],
    "buch", `${LOTR}, Die zwei Türme, Buch IV, Kapitel 8`, S.stairs, { place: "Minas Morgul" }),
  find("ruestkammern", 4206, 1731, 3, [10, 6, 15.5], ["Rüstkammern unter Udûn", "Armouries beneath Udûn"],
    ["Die Wände des Talkessels sind durchlöchert. Hinter den Toren lagern Waffen für die Heere, und auf ein Zeichen vom Schwarzen Tor quillt es aus dem Fels.", "The walls of the valley are riddled with holes. Behind the doors lie weapons for the armies, and at a signal from the Black Gate the rock pours out its garrison."],
    "buch", `${LOTR}, Die zwei Türme, Buch IV, Kapitel 3; Die Rückkehr des Königs, Buch VI, Kapitel 2`, S.armoury),
  find("grabenstrasse", 4243, 1941, 4, [11.6, 11.6, 8], ["Straße im Graben", "Road in the trough"],
    ["Zwischen dem Schattengebirge und der Morgai läuft am Grund eine Heerstraße nach Norden. Die Platten sind von Rädern zerfurcht, ein Karren blieb liegen.", "Between the Mountains of Shadow and the Morgai a war road runs north along the bottom. Wheels have scored its slabs, and one cart was left behind."],
    "buch", `${LOTR}, Die Rückkehr des Königs, Buch VI, Kapitel 2`, S.trenchRoad),
  find("wachburg", 4197, 2033, 2, [13, 4, 10], ["Wachburg Gondors", "Watch-castle of Gondor"],
    ["Nach dem Letzten Bündnis bewachte Gondor die Pässe, damit nichts nach Mordor zurückkehrt. Seit der Großen Pest steht niemand mehr auf diesen Mauern.", "After the Last Alliance Gondor guarded the passes so that nothing should return to Mordor. Since the Great Plague no one has stood on these walls."],
    "buch", `${LOTR}, Anhang A; Die Rückkehr des Königs, Buch VI, Kapitel 2 (Lage frei)`, S.watchRuin, { scale: 0.72 }),
  find("zedernquelle", 4184, 1983, 3, [10, 4.5, 13], ["Zedern über der Quelle", "Cedars above the spring"],
    ["An den Hängen Ithiliens wachsen noch Zedern und duftende Kräuter. Das Becken unter dem Fall haben Leute aus Gondor gefasst, als der Garten bestellt war.", "Cedars and fragrant herbs still grow on the slopes of Ithilien. The basin beneath the fall was built by people of Gondor while the garden was tended."],
    "buch", `${LOTR}, Die zwei Türme, Buch IV, Kapitel 4`, S.cedarSpring),
  find("kankras-brut", 4212, 1895, 4, [8, 4, 8], ["Schlucht der Netze", "Glen of webs"],
    ["Kankras Nachkommen haben sich von Schlucht zu Schlucht verbreitet, durch das Schattengebirge und bis in den Düsterwald. Hier hängt ihr Vorrat.", "Shelob's offspring spread from glen to glen, through the Mountains of Shadow and as far as Mirkwood. This is where they hang their stores."],
    "buch", `${LOTR}, Die zwei Türme, Buch IV, Kapitel 9`, S.brood),
  find("dampfspalten", 4284, 1846, 3, [8, 3.5, 11], ["Dampfspalten am Schicksalsberg", "Fuming clefts below Mount Doom"],
    ["Rings um den Orodruin ist der Boden geborsten. Aus den Rissen steigt Dampf, am Rand setzt sich gelber Schwefel ab, und nachts glimmt es darunter.", "Around Orodruin the ground is split. Fumes rise from the cracks, yellow sulphur gathers at the edges, and at night there is a glow below."],
    "buch", `${LOTR}, Die Rückkehr des Königs, Buch VI, Kapitel 3`, S.fumaroles),
  find("drachenlava", 4339, 1843, 2, [7, 6, 17], ["Erstarrte Ströme", "Frozen streams of fire"],
    ["Was der Schicksalsberg ausspie, erkaltete in Windungen, als lägen steinerne Drachen in der Ebene. Unter der Kruste ist mancher Strom noch heiß.", "What Mount Doom spewed out cooled in coils, as if dragons of stone lay on the plain. Beneath the crust some streams are still hot."],
    "buch", `${LOTR}, Die Rückkehr des Königs, Buch VI, Kapitel 3`, S.dragonLava, { scale: 0.72 }),
  find("aschekegel", 4340, 1770, 2, [15, 5.6, 18], ["Aschekegel", "Cinder cone"],
    ["Der Schicksalsberg ist nicht der einzige Schlund der Hochebene. Kleinere Kegel aus loser Asche rauchen in seinem Schatten.", "Mount Doom is not the only vent on the plateau. Smaller cones of loose ash smoke in its shadow."],
    "frei", "Frei ergänzt: Nebenkegel eines tätigen Vulkans, passend zu Buch VI, Kapitel 3", S.cinderCone, { scale: 0.72 }),
  find("belagerung", 4412, 1791, 3, [5, 4.8, 13.4], ["Spuren der Belagerung", "Traces of the siege"],
    ["Sieben Jahre lag das Heer des Letzten Bündnisses vor dem Dunklen Turm. Ein Stein, der von oben kam, tötete Anárion. Die Helme liegen noch in der Asche.", "For seven years the host of the Last Alliance lay before the Dark Tower. A stone cast from above killed Anárion. Helms still lie in the ash."],
    "buch", "Das Silmarillion, Von den Ringen der Macht und dem Dritten Zeitalter", S.siegeRelics),
  find("kettenaufzug", 4433, 1774, 3, [19, 4.5, 11], ["Kettenaufzug", "Chain hoist"],
    ["Vom Sporn über dem Dunklen Turm heben Orks Eisen und Kohle auf den Kamm. Reißt die Kette, wird eine neue geschmiedet. Nach den Trägern fragt keiner.", "On the spur above the Dark Tower orcs haul iron and coal to the crest. If the chain breaks, another is forged. No one asks after the bearers."],
    "frei", "Frei ergänzt: Versorgung der Schmieden und Posten im Aschengebirge", S.hoist),
  find("orkstollen", 4277, 2000, 3, [10, 5.5, 9.5], ["Stollen der Orks", "Orc mine"],
    ["Ein gestütztes Loch, eine Zunge aus Abraum, ein Feuer. Wo die Orks Eisen vermuten, bleibt vom Berg nichts übrig als Löcher und Halden.", "A propped hole, a tongue of spoil, a fire. Where orcs suspect iron, nothing is left of a mountain but pits and heaps."],
    "frei", "Frei ergänzt: Eisen für die Schmieden Mordors", S.adit),
  find("porosquelle", 4242, 2088, 3, [12.5, 4, 9], ["Quellklamm des Poros", "Gorge of the springs of Poros"],
    ["Der Poros entspringt hoch im Schattengebirge. Er trennt Südithilien von Harondor. Als Gondor schwächer wurde, hielt es seine Grenze an diesem Fluss.", "The Poros rises high in the Mountains of Shadow. It divides South Ithilien from Harondor. As Gondor weakened, it held its border on this river."],
    "buch", `${LOTR}, Karte und Anhang A (Klamm frei gestaltet)`, S.porosSpring),
  find("harnenquelle", 4225, 2239, 3, [12.5, 4, 9], ["Quellklamm des Harnen", "Gorge of the springs of Harnen"],
    ["Aus den südlichsten Falten des Schattengebirges kommt der Harnen. Er trennt Harondor von den Ländern der Haradrim, und Karawanen kennen jede seiner Furten.", "The Harnen comes from the southernmost folds of the Mountains of Shadow. It divides Harondor from the lands of the Haradrim, whose caravans know all its fords."],
    "buch", `${LOTR}, Karte und Anhang A (Klamm frei gestaltet)`, S.harnenSpring),
  find("wachfeuer", 4442, 2214, 3, [17, 3.5, 10.4], ["Wachfeuer über Nurn", "Watch-fire above Nurn"],
    ["Der Posten blickt nicht nach außen. Er sieht hinab auf die Felder von Nurn, damit keiner der Knechte über den Kamm entkommt.", "This post does not look outward. It watches the fields of Nurn below, so that none of the slaves escapes over the crest."],
    "frei", "Frei ergänzt: Bewachung der Sklavenfelder, die Buch VI, Kapitel 2 nennt", S.ridgeWatch),
  find("abgabenzug", 4776, 2127, 3, [7.4, 4, 19.2], ["Abgaben für den Dunklen Turm", "Tribute for the Dark Tower"],
    ["Aus dem Süden und Osten kommen Wagen mit Korn, Beute und neuen Sklaven. Hier queren sie die Berge. Gondor sieht nur die Heere, nicht, was sie ernährt.", "Wagons with grain, plunder and new slaves come from the south and east. Here they cross the mountains. Gondor sees the armies, but not what feeds them."],
    "buch", `${LOTR}, Die Rückkehr des Königs, Buch VI, Kapitel 2 (Weg frei)`, S.tribute),
  find("felsbilder", 4860, 2053, 4, [9, 4, 10.5], ["Felsbilder gegen Khand", "Rock carvings towards Khand"],
    ["Reiter, Hornvieh und eine Sonne, in roten Sandstein geritzt. Wer sie schuf, lebte hier, bevor das Auge nach Süden blickte.", "Riders, horned cattle and a sun, cut into red sandstone. Whoever made them lived here before the Eye looked south."],
    "frei", "Frei ergänzt: Spuren früher Hirten am Rand von Khand", S.carvings, { scale: 0.7 }),
  find("aschelawine", 4531, 1771, 2, [15.5, 5.5, 11], ["Abgegangene Aschehalde", "Fallen ash slope"],
    ["Die Asche des Orodruin liegt seit Jahrhunderten auf den Hängen der Ered Lithui, daher ihr Name. Manchmal rutscht eine ganze Flanke ab und begräbt, was darunter lag.", "The ash of Orodruin has lain on the slopes of Ered Lithui for centuries. Now and then a whole flank slides and buries whatever lay below."],
    "frei", "Frei ergänzt nach dem Namen Ered Lithui, Aschengebirge", S.ashSlide, { scale: 0.75 }),
];

const EPHEL = [[4212, 1935, 32, 72], [4232, 2070, 42, 66], [4256, 2200, 60, 50]], SOUTH = [[4420, 2222, 90, 24], [4600, 2208, 90, 26]], LITHUI = [[4370, 1738, 80, 18], [4530, 1748, 90, 22], [4700, 1740, 80, 24]];
export const SCATTER = [
  { id: `${G}dornen`, stage: 4, every: 8, scale: 0.55, up: 2.8, half: 2.8, variants: 9, apart: true, shapes: [[4258, 1910, 18, 62], [4240, 1808, 12, 32], [4330, 1966, 36, 20]], draw: K.thornbush },
  { id: `${G}nadeln`, stage: 3, every: 13, scale: 0.6, up: 7.6, half: 3.8, variants: 9, apart: true, shapes: [...EPHEL, [4200, 1812, 16, 40]], draw: K.needles },
  { id: `${G}steinschlag`, stage: 4, every: 8.5, scale: 0.5, up: 1.8, half: 3.4, variants: 8, apart: true, shapes: [...EPHEL, ...SOUTH, ...LITHUI, [4560, 1840, 70, 26]], draw: K.rockfall() },
  { id: `${G}glas`, stage: 4, every: 8, scale: 0.6, up: 2, half: 2.4, variants: 7, apart: true, shapes: [[4312, 1846, 44, 20], [4350, 1800, 20, 26]], draw: K.glass },
  { id: `${G}dampf`, stage: 3, every: 13, scale: 0.8, up: 5.2, half: 2.4, variants: 7, apart: true, shapes: [[4310, 1842, 52, 24], [4338, 1780, 30, 18]], draw: K.vent },
  { id: `${G}zedern`, stage: 3, every: 13, scale: 0.75, up: 6, half: 3, variants: 9, apart: true, wood: true, shapes: [[4180, 1935, 14, 56], [4172, 1798, 9, 32], [4176, 2060, 20, 48]], draw: K.crippled },
  { id: `${G}aasvoegel`, stage: 4, every: 26, scale: 0.6, up: 5.4, half: 3.6, variants: 6, shapes: [[4230, 1960, 40, 170], [4560, 2215, 170, 30], [4500, 1750, 190, 26]], draw: K.carrion },
  { id: `${G}aschewehen`, stage: 2, every: 22, scale: 1, up: 2, half: 5, variants: 7, under: true, flat: true, shapes: LITHUI, draw: K.drift },
  { id: `${G}pfeiler`, stage: 4, every: 11, scale: 0.65, up: 4.8, half: 3.4, variants: 8, apart: true, shapes: [[4800, 2105, 50, 44], [4880, 2025, 50, 34]], draw: K.pillar },
  { id: `${G}splitt`, stage: 5, every: 6, scale: 0.4, up: 1.8, half: 3.4, variants: 6, apart: true, shapes: [[4216, 1930, 16, 40], [4400, 1776, 22, 16], [4442, 2214, 26, 16]], draw: K.rockfall([T.ASH, T.MORD_M, T.STONE]) },
];
