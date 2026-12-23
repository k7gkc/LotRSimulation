/** Entdeckungen: der Westen Gondors (Anfalas, Pinnath Gelin, Andrast, Morthond, Lamedon). */

import * as W from "./draw_west.js";

export const WEST = [
  {
    id: "gondor-anfalas-zug", x: 3500, y: 1968, stage: 2, scale: 0.85, up: 11, down: 5, half: 21, clear: true, days: [158, 168],
    name_de: "Jäger und Hirten aus Anfalas", name_en: "Hunters and Herdsmen of Anfalas",
    text_de: "Aus den Dörfern am Langen Strand ziehen Jäger, Hirten und Kleinbauern nach Osten. Nur das Gefolge ihres Herrn Golasgil ist gut gerüstet.",
    text_en: "From the villages of the Long Strand hunters, herdsmen and smallholders march east. Only the household of their lord Golasgil is well armed.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1", draw: W.anfalasMarch,
  },
  {
    id: "gondor-hirluin", x: 3440, y: 1895, stage: 2, scale: 0.85, up: 15, down: 4, half: 19, clear: true, days: [158, 168],
    name_de: "Die Grünen von den Hügeln", name_en: "Green-clad from the Hills",
    text_de: "Hirluin der Schöne führt dreihundert Mann aus den Pinnath Gelin nach Minas Tirith, alle in Grün. So manchen wird die Heimat nicht wiedersehen.",
    text_en: "Hirluin the Fair leads three hundred men from the Green Hills to Minas Tirith, all clad in green. Many of them will not see home again.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 1", draw: W.greenCompany,
  },
  {
    id: "gondor-schuetzen", x: 3596, y: 1878, stage: 3, scale: 0.9, up: 10, down: 6, half: 16, clear: true,
    name_de: "Die Schützen vom Schwarzgrund", name_en: "Bowmen of Blackroot Vale",
    text_de: "Im Hochtal des Morthond lernt man den Bogen früh. Herr Duinhir und seine Söhne können Hunderte Schützen aufbieten, wenn Gondor ruft.",
    text_en: "In the uplands of the Morthond the bow is learned young. The lord Duinhir and his sons can muster hundreds of archers when Gondor calls.",
    canon: "frei", source: "Frei ergänzt: Übungsplatz, die Schützen selbst nennt Buch V, Kapitel 1", draw: W.archers,
  },
  {
    id: "gondor-kuestenfeuer", x: 3262, y: 2052, stage: 2, scale: 0.65, up: 23, down: 4, half: 12, on: "any", clear: true,
    name_de: "Das Feuer der Küstenwache", name_en: "The Coast Watch Fire",
    text_de: "Auf der Klippe brennt ein Feuerkorb. Die Wächter halten Ausschau nach den schwarzen Segeln aus Umbar und warnen die Fischerdörfer.",
    text_en: "A fire basket burns on the cliff. The watchers look out for the black sails of Umbar and warn the fishing villages.",
    canon: "frei", source: "Frei ergänzt: Wacht gegen die Korsaren", draw: W.coastBeacon,
  },
  {
    id: "gondor-netzfischer", x: 3470, y: 2030, stage: 3, scale: 0.65, up: 8, down: 5, half: 14, on: "any", clear: true,
    name_de: "Der Fang wird eingeholt", name_en: "Hauling in the Catch",
    text_de: "Zwei Fischer ziehen ihr Netz an den Strand. Was der Fang nicht hergibt, muss das kleine Feld hinter der Düne liefern.",
    text_en: "Two fishermen drag their net up the beach. What the catch does not give, the little field behind the dune must supply.",
    canon: "frei", source: "Frei ergänzt: Alltag an der Küste von Anfalas", draw: W.netHaul,
  },
  {
    id: "gondor-wallburg", x: 3320, y: 1935, stage: 2, scale: 0.65, up: 12, down: 9, half: 17, clear: true,
    name_de: "Alte Wälle in den Hügeln", name_en: "Old Ramparts in the Hills",
    text_de: "Zwei Ringwälle, gestürzte Mauern, ein Tor ohne Sturz: Wer hier einst Schutz suchte, weiß in den Grünen Bergen niemand mehr.",
    text_en: "Two earthen rings, fallen walls, a gate without its lintel: no one in the Green Hills remembers who once sought shelter here.",
    canon: "frei", source: "Frei ergänzt: Reste aus den Dunklen Jahren", draw: W.ringFort,
  },
  {
    id: "gondor-druedain-wache", x: 3175, y: 1925, stage: 4, scale: 0.95, up: 8, down: 4, half: 10, clear: true,
    name_de: "Die Wächter in Andrast", name_en: "Watchers in Andrast",
    text_de: "In den Wäldern von Andrast hocken Menschen eines alten Volkes bei ihrem steinernen Wächter. Fremde sehen meist nur den Stein.",
    text_en: "In the woods of Andrast folk of an ancient people squat beside their stone watcher. Strangers usually see only the stone.",
    canon: "buch", source: "Nachrichten aus Mittelerde, Die Drúedain", draw: W.druedainWatch,
  },
  {
    id: "gondor-morthond-quelle", x: 3602, y: 1808, stage: 3, scale: 0.85, up: 13, down: 8, half: 11, on: "any", clear: true,
    name_de: "Wo der Morthond entspringt", name_en: "The Springs of the Morthond",
    text_de: "Kalt bricht der Fluss unter dem Geisterberg hervor. Wer die Pfade der Toten durchschritten hat, hört hier zum ersten Mal wieder Wasser im Freien.",
    text_en: "The river breaks out cold from beneath the Haunted Mountain. Those who have passed the Paths of the Dead hear water under open sky again here.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 2", draw: W.morthondSpring,
  },
  {
    id: "gondor-tarlang", x: 3723, y: 1857, stage: 2, scale: 0.95, up: 15, down: 9, half: 21, clear: true,
    name_de: "Tarlangs Hals", name_en: "Tarlang's Neck",
    text_de: "Ein schmaler Sattel verbindet die Berge mit ihrem Ausläufer. Hier muss hinüber, wer von Erech nach Calembel will.",
    text_en: "A narrow saddle joins the mountains to their outlying spur. Whoever would go from Erech to Calembel must cross here.",
    canon: "buch", source: "Der Herr der Ringe, Buch V, Kapitel 2", draw: W.tarlangNeck,
  },
  {
    id: "gondor-brandstatt", x: 3318, y: 2046, stage: 4, scale: 0.7, up: 10, down: 4, half: 12, on: "any", clear: true,
    name_de: "Eine verbrannte Kate", name_en: "A Burned Cottage",
    text_de: "Die Balken rauchen noch. Ein zerrissenes Banner verrät, wer hier an Land ging: die Korsaren kommen längst nicht nur bis Pelargir.",
    text_en: "The beams are still smoking. A torn banner tells who came ashore here: the Corsairs do not only strike upriver at Pelargir.",
    canon: "frei", source: "Frei ergänzt: Überfälle der Korsaren", draw: W.burntHut,
  },
];
