/** Entdeckungen: Isengart, Fangorn, Rohan, Emyn Muil. */

import * as R from "./draw_rohan.js";

/** Nur eine Klickfläche: das Bild steht in places.js im Ort selbst. */
const inPlace = () => {};

export const ROHAN = [
  {
    id: "gondor-rauros", x: 4031, y: 1680, stage: 1, scale: 0.85, up: 31, down: 3.5, half: 20, clear: true, on: "any",
    name_de: "Die Rauros-Fälle", name_en: "Falls of Rauros",
    text_de: "Hier stürzt der Anduin vom Nen Hithoel in die Tiefe. An der Kante ragt der unbetretene Felsen Tol Brandir, und eine alte Treppe führt am Ufer um den Fall herum.",
    text_en: "Here the Anduin plunges from Nen Hithoel. On the brink stands the untrodden rock of Tol Brandir, and an ancient stair leads down the bank around the fall.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 9 und 10", draw: R.rauros,
  },
  {
    id: "gondor-uruk-haufen", x: 3668, y: 1601, stage: 2, scale: 0.75, up: 14, down: 2.5, half: 11.5, clear: true, days: [159, 560],
    name_de: "Der verbrannte Haufen", name_en: "The Burned Pile",
    text_de: "Éomers Reiter haben die Uruk-hai am Rand von Fangorn gestellt. Noch raucht der Scheiterhaufen. Ihre Toten ruhen daneben unter Speeren. Sucht am Waldrand nach Stricken.",
    text_en: "Éomer's riders caught the Uruk-hai at the eaves of Fangorn. The pyre still smokes. Their own dead lie nearby under spears. Look for cords along the eaves.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 2", draw: R.urukPyre,
  },
  {
    id: "gondor-elbenbrosche", x: 3784, y: 1584, stage: 4, scale: 0.65, up: 3.5, down: 3, half: 14, flat: true, days: [157, 161],
    name_de: "Eine Spange im Gras", name_en: "A Brooch in the Grass",
    text_de: "Mitten in der Spur der Uruk-hai liegt eine Spange wie ein grünes Blatt. Ein Gefangener warf sie als Zeichen hin. Die Spur führt nach Nordwesten, zum Wald.",
    text_en: "In the middle of the Uruk trail lies a brooch like a green leaf. A captive dropped it as a sign. The trail runs north-west, towards the forest.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 2", draw: R.elvenBrooch,
  },
  {
    id: "gondor-fluechtlinge", x: 3625, y: 1658, stage: 1, scale: 0.75, up: 14, down: 8, half: 22, days: [161, 164],
    name_de: "Der Zug nach Helms Klamm", name_en: "The Road to Helm's Deep",
    text_de: "Das Volk von Edoras ist aufgebrochen. Karren, Alte und Kinder ziehen nach Westen in die Klamm, Reiter sichern die Flanken. So erzählt es der Film.",
    text_en: "The people of Edoras have set out. Carts, elders and children move west towards the Deep while riders guard the flanks. So the film tells it.",
    canon: "film", source: "Film „Die zwei Türme“", draw: R.refugees,
  },
  {
    id: "gondor-furten-grab", x: 3556, y: 1600, stage: 2, scale: 0.8, up: 11.5, down: 3.5, half: 11.5, clear: true, days: [164, 100000],
    name_de: "Das Grab an den Furten", name_en: "The Mound at the Fords",
    text_de: "Hier liegen die Reiter, die die Furten des Isen hielten. Gandalf ließ sie bestatten: ein Hügel im Ring weißer Steine, umsteckt mit Speeren.",
    text_en: "Here lie the riders who held the Fords of Isen. Gandalf had them buried under a mound ringed with white stones and set with spears.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 8", draw: R.fordMound,
  },
  {
    id: "gondor-kahlschlag", x: 3588, y: 1554, stage: 2, scale: 0.65, up: 12, down: 7.5, half: 22, clear: true, days: [0, 163],
    name_de: "Sarumans Holzplatz", name_en: "Saruman's Lumber Yard",
    text_de: "Für die Schmieden von Isengart fällt der Wald. Stümpfe, Stapel und ein qualmender Meiler zeigen, warum die Ents zornig sind.",
    text_en: "The forest falls to feed the forges of Isengard. Stumps, stacked logs and a smoking kiln show why the Ents are angry.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 4", draw: R.lumberYard,
  },
  {
    id: "gondor-staudamm", x: 3538, y: 1562, stage: 2, scale: 0.75, up: 15, down: 5, half: 16, on: "any", clear: true, days: [162, 165],
    name_de: "Die Ents stauen den Isen", name_en: "The Ents Dam the Isen",
    text_de: "Block um Block türmen die Baumhirten einen Wall in den Fluss. Wenn sie ihn brechen, wird das Wasser durch Sarumans Schächte fahren. Danach sucht zwei Raucher am Tor.",
    text_en: "Block by block the tree-herds pile a wall across the river. When they break it, the water will sweep through Saruman's pits. Then look for two smokers at the gate.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 9", draw: R.entDam,
  },
  {
    id: "gondor-totenhuegel", x: 3575, y: 1612, stage: 2, scale: 0.7, up: 9, down: 5, half: 15, clear: true, days: [164, 100000],
    name_de: "Der Totenhügel", name_en: "The Death Down",
    text_de: "Unter diesem Haufen aus Steinen liegen die Orks, die vor der Hornburg fielen. Kein Gras wächst darauf. Die Huorns haben ganze Arbeit getan.",
    text_en: "Beneath this heap of stones lie the Orcs that fell before the Hornburg. No grass grows on it. The Huorns did their work thoroughly.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 8", draw: R.deathDown,
  },
  {
    id: "gondor-neues-grab", x: 3720, y: 1686, stage: 3, scale: 0.75, up: 8, down: 3, half: 10, clear: true, days: [162, 100000],
    name_de: "Ein frisches Grab", name_en: "A New Barrow",
    text_de: "Simbelmynë blüht schon am Hügel des Königssohns. Théoden steht davor, Gandalf wartet schweigend neben ihm. Diese Szene stammt aus dem Film.",
    text_en: "Simbelmynë already blooms on the mound of the king's son. Théoden stands before it while Gandalf waits in silence. This scene comes from the film.",
    canon: "film", source: "Film „Die zwei Türme“", draw: R.freshBarrow,
  },
  {
    id: "gondor-quellhall", x: 3644, y: 1568, stage: 3, scale: 0.75, up: 15, down: 4, half: 16, clear: true,
    name_de: "Quellhall", name_en: "Wellinghall",
    text_de: "Baumbarts Haus: Stämme als Pfosten, Kronen als Dach, eine Quelle und große Krüge, die im Dunkeln leuchten. Von hier ziehen die Ents zum Isen und stauen ihn.",
    text_en: "Treebeard's house: trunks for posts, boughs for a roof, a spring and great jars that glow in the dark. From here the Ents march to dam the Isen.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 4", draw: R.wellingHall,
  },
  {
    id: "gondor-treibgut", x: 3565, y: 1555, stage: 3, scale: 0.65, up: 9, down: 4, half: 13, on: "any", clear: true, place: "Isengard", days: [164, 170],
    name_de: "Treibgut", name_en: "Flotsam and Jetsam",
    text_de: "Vor dem zerbrochenen Tor sitzen zwei Hobbits auf den Trümmern, essen und rauchen. Ringsum schwimmen Fässer aus Sarumans Vorratskammern. Hier endet ihre Spur.",
    text_en: "Before the broken gate two hobbits sit on the rubble, eating and smoking. Barrels from Saruman's stores float around them. Here their trail ends.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 9", draw: R.flotsam,
  },
  {
    id: "gondor-schattenfell", x: 3835, y: 1656, stage: 3, scale: 0.8, up: 10, down: 1.5, half: 8, clear: true,
    name_de: "Schattenfell", name_en: "Shadowfax",
    text_de: "Der Fürst der Mearas läuft schneller als der Wind über die Ebenen. Kein Reiter der Mark konnte ihn zähmen. Nur wen er selbst erwählt, trägt er.",
    text_en: "The lord of the mearas runs swifter than the wind across the plains. No rider of the Mark could tame him. He carries only those he chooses himself.",
    canon: "buch", source: "Der Herr der Ringe, Buch II, Kapitel 2 und Buch III, Kapitel 5", draw: R.shadowfax,
  },
  {
    id: "gondor-fesseln", x: 3652, y: 1592, stage: 4, scale: 0.8, up: 3, down: 3, half: 8, clear: true, flat: true, days: [159, 175],
    name_de: "Zerschnittene Stricke", name_en: "Cut Cords",
    text_de: "Durchschnittene Fesseln, Krumen von Elbenbrot und ein goldenes Blatt. Zwei kleine Gefangene haben gerastet und sind davongegangen: in den Wald, nach Quellhall.",
    text_en: "Severed bonds, crumbs of Elven waybread and a golden leaf. Two small captives rested here and slipped away into the forest, towards Wellinghall.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 5", draw: R.cutCords,
  },
  {
    id: "gondor-grotten", x: 3573.9, y: 1646.1, stage: 4, scale: 0.95, up: 4.6, down: 0.5, half: 3.2, clear: true, place: "Helm's Deep",
    name_de: "Die Glitzernden Grotten", name_en: "The Glittering Caves",
    text_de: "Hinter der Klamm öffnen sich Hallen voller Kristalle und stiller Seen. Ein Zwerg schwärmt davon und will einen Elben überreden, sie anzusehen.",
    text_en: "Behind the Deep lie halls full of crystals and silent pools. A Dwarf speaks of them with longing and means to persuade an Elf to see them.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 8", draw: inPlace,
  },
  {
    id: "gondor-waffen", x: 3652, y: 1686, stage: 4, scale: 0.65, up: 9, down: 2, half: 8, clear: true, place: "Edoras", days: [161, 163],
    name_de: "Waffen vor der Tür", name_en: "Arms at the Door",
    text_de: "Wer die Goldene Halle betritt, lässt die Waffen draußen. Auch ein Schwert, das einst zerbrochen war, muss hier warten.",
    text_en: "Whoever enters the Golden Hall leaves his weapons outside. Even a sword that was once broken must wait here.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 6", draw: R.weaponRack,
  },
  {
    id: "gondor-eowyn", x: 3690, y: 1680, stage: 3, scale: 0.8, up: 12.8, down: 2.5, half: 8.8, clear: true, place: "Edoras", days: [162, 166],
    name_de: "Die Herrin vor der Halle", name_en: "The Lady before the Hall",
    text_de: "In Weiß steht Éowyn neben dem Banner und sieht den Reitern nach. Ihr ist aufgetragen, das Volk zu hüten, während andere in den Kampf ziehen.",
    text_en: "Éowyn stands in white beside the banner and watches the riders go. Hers is the charge to guard the people while others ride to war.",
    canon: "buch", source: "Der Herr der Ringe, Buch III, Kapitel 6", draw: R.shieldmaiden,
  },
  {
    id: "gondor-koppel", x: 3655, y: 1678, stage: 3, scale: 0.6, up: 8, down: 3, half: 11, clear: true, place: "Edoras",
    name_de: "Die Fohlenkoppel", name_en: "The Foaling Paddock",
    text_de: "Unter der Stadt grasen die Stuten mit ihren Fohlen. Hier sitzt ein Kind der Mark im Sattel, kaum dass es laufen kann.",
    text_en: "Below the town the mares graze with their foals. Here a child of the Mark is in the saddle almost as soon as it can walk.",
    canon: "frei", source: "Frei ergänzt: Pferdezucht der Rohirrim", draw: R.foalPen,
  },
];
