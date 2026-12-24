/**
 * Szenenplan für den Film-Modus: welche Gruppe gerade im Bild ist (Extended Editions).
 *
 * Minuten zählen je Film. Sie sind aus dem Gedächtnis gesetzt und nur auf einige Minuten genau, das Ende von Film 3
 * folgt den Ereignissen der Zeitleiste (world.events). Wer genauere Zeiten hat, ändert nur diese Tabelle.
 * who: Name aus world.tracks, "other:<id>" aus world.other_paths oder "place:<Ort>" aus world.locations.
 * Fünfter Wert, wenn die Kamera nicht der Gruppe folgt: BEACONS oder die id einer Schlacht aus world.battles (filmShot).
 */

import { appState } from "./bus.js";

const RING = "The Fellowship", FRODO = "Frodo & Sam", HUNTERS = "Aragorn, Legolas & Gimli", PIPPIN = "Pippin", MERRY = "Merry", WHITE = "Gandalf the White";

const BEACONS = "beacons";

const FILMS = [
  [
    [0, "place:Mount Doom", "Der Letzte Bund gegen Sauron", "The Last Alliance against Sauron"],
    [7, "place:Hobbiton", "Bilbos Fest im Auenland", "Bilbo's party in the Shire"],
    [31, "place:Minas Tirith", "Gandalf sucht in den Archiven", "Gandalf searches the archives"],
    [34, "place:Hobbiton", "Gandalf prüft den Ring", "Gandalf tests the Ring"],
    [40, RING, "Frodo und Sam brechen auf", "Frodo and Sam set out"],
    [46, "place:Isengard", "Gandalf bei Saruman", "Gandalf meets Saruman"],
    [50, RING, "Flucht vor den Schwarzen Reitern", "Flight from the Black Riders"],
    [71, "place:Isengard", "Gandalf gefangen auf dem Orthanc", "Gandalf held on Orthanc"],
    [73, RING, "Mit Streicher durch die Wildnis", "Through the wild with Strider"],
    [79, "place:Isengard", "In den Gruben von Isengart", "In the pits of Isengard"],
    [81, RING, "Wetterspitze, Furt und Bruchtal", "Weathertop, the ford and Rivendell"],
    [130, RING, "Die Gemeinschaft zieht nach Süden", "The Fellowship heads south"],
    [152, RING, "Durch Moria", "Through Moria"],
    [176, RING, "Bei Galadriel in Lothlórien", "With Galadriel in Lothlórien"],
    [195, "place:Isengard", "Saruman sendet die Uruk-hai aus", "Saruman sends out the Uruk-hai"],
    [197, RING, "Auf dem Anduin zum Amon Hen", "Down the Anduin to Amon Hen"],
  ],
  [
    [0, "place:Moria", "Gandalfs Kampf mit dem Balrog", "Gandalf's fight with the Balrog"],
    [4, FRODO, "Verirrt im Emyn Muil, Gollum wird gefangen", "Lost in the Emyn Muil, Gollum is caught"],
    [12, PIPPIN, "Merry und Pippin bei den Uruk-hai", "Merry and Pippin among the Uruk-hai"],
    [14, HUNTERS, "Die drei Jäger auf der Spur", "The three hunters on the trail"],
    [18, "place:Isengard", "Saruman rüstet zum Krieg", "Saruman prepares for war"],
    [21, "other:eomer", "Éomer wird verbannt", "Éomer is banished"],
    [27, HUNTERS, "Weiter durch Rohan", "On across Rohan"],
    [28, PIPPIN, "Nachtlager am Fangorn", "Night camp by Fangorn"],
    [33, HUNTERS, "Begegnung mit Éomers Reitern", "Meeting Éomer's riders"],
    [40, PIPPIN, "Baumbart findet die Hobbits", "Treebeard finds the hobbits"],
    [44, FRODO, "Durch die Totensümpfe", "Through the Dead Marshes"],
    [52, HUNTERS, "Gandalf der Weiße", "Gandalf the White"],
    [58, PIPPIN, "Unterwegs mit Baumbart", "On the way with Treebeard"],
    [60, HUNTERS, "Ritt nach Edoras", "The ride to Edoras"],
    [63, FRODO, "Vor dem Schwarzen Tor", "Before the Black Gate"],
    [68, PIPPIN, "Der Trank der Ents", "The draught of the Ents"],
    [71, HUNTERS, "Théoden erwacht in Edoras", "Théoden awakes in Edoras"],
    [89, "place:Isengard", "Schlangenzunge bei Saruman", "Wormtongue reports to Saruman"],
    [91, HUNTERS, "Auszug aus Edoras", "Leaving Edoras"],
    [95, FRODO, "In den Wäldern von Ithilien", "In the woods of Ithilien"],
    [106, HUNTERS, "Der Zug und der Angriff der Warge", "The column and the warg attack"],
    [121, "place:Isengard", "Isengarts Heer marschiert", "Isengard's army marches"],
    [125, HUNTERS, "Aragorn treibt im Fluss", "Aragorn adrift in the river"],
    [127, "place:Rivendell", "Arwen und Elrond", "Arwen and Elrond"],
    [131, "place:Lothlorien", "Galadriels Blick auf den Krieg", "Galadriel looks upon the war"],
    [134, "other:faramir", "Faramir verhört Frodo und Sam", "Faramir questions Frodo and Sam"],
    [148, HUNTERS, "Aragorn erreicht Helms Klamm", "Aragorn reaches Helm's Deep"],
    [153, PIPPIN, "Der Rat der Ents beginnt", "The council of the Ents begins"],
    [155, HUNTERS, "Helms Klamm vor der Schlacht", "Helm's Deep before the battle"],
    [171, PIPPIN, "Die Ents beraten", "The Ents deliberate"],
    [173, HUNTERS, "Der Wall bricht", "The wall is breached", "hornburg"],
    [178, PIPPIN, "Die Ents lehnen ab", "The Ents decline"],
    [180, HUNTERS, "Rückzug in die Hornburg", "Retreat into the Hornburg", "hornburg"],
    [183, PIPPIN, "Pippins Plan", "Pippin's plan"],
    [186, FRODO, "Als Gefangene in Osgiliath", "Captives in Osgiliath"],
    [189, PIPPIN, "Der Marsch der Ents", "The march of the Ents"],
    [193, FRODO, "Der Nazgûl über Osgiliath", "The Nazgûl above Osgiliath"],
    [195, HUNTERS, "Der Ausfall bei Sonnenaufgang", "The sortie at sunrise", "hornburg"],
    [199, PIPPIN, "Isengart wird überflutet", "Isengard is flooded"],
    [202, FRODO, "Faramir lässt sie ziehen", "Faramir lets them go"],
    [206, HUNTERS, "Sieg in Helms Klamm", "Victory at Helm's Deep"],
    [208, PIPPIN, "Beute in Isengart", "Spoils in Isengard"],
    [212, FRODO, "Weiter mit Gollum", "Onward with Gollum"],
  ],
  [
    [0, "other:gollum", "Wie Sméagol den Ring fand", "How Sméagol found the Ring"],
    [8, FRODO, "Auf dem Weg zum Scheideweg", "On the way to the crossroads"],
    [11, HUNTERS, "Wiedersehen in Isengart", "Reunion at Isengard"],
    [22, HUNTERS, "Siegesfeier in Edoras", "Victory feast in Edoras"],
    [28, FRODO, "Gollums Plan", "Gollum's scheme"],
    [30, PIPPIN, "Pippin blickt in den Palantír", "Pippin looks into the palantír"],
    [37, "place:Rivendell", "Arwen kehrt um", "Arwen turns back"],
    [44, PIPPIN, "Mit Gandalf nach Minas Tirith", "With Gandalf to Minas Tirith"],
    [56, FRODO, "Vor Minas Morgul", "Before Minas Morgul"],
    [63, PIPPIN, "Warten auf den Sturm", "Waiting for the storm"],
    [65, "other:faramir", "Kampf um Osgiliath", "The fight for Osgiliath", "osgiliath_rammas"],
    [68, PIPPIN, "Die Leuchtfeuer werden entzündet", "The beacons are lit", BEACONS],
    [72, HUNTERS, "Rohan antwortet", "Rohan answers"],
    [75, "other:faramir", "Osgiliath fällt", "Osgiliath falls", "osgiliath_rammas"],
    [78, FRODO, "Die Treppe von Cirith Ungol", "The stairs of Cirith Ungol"],
    [82, PIPPIN, "Pippin dient Denethor", "Pippin serves Denethor"],
    [87, "other:faramir", "Faramirs Ritt", "Faramir's charge", "osgiliath_rammas"],
    [94, HUNTERS, "Das Heerlager in Dunharg", "The muster at Dunharrow"],
    [104, HUNTERS, "Die Pfade der Toten", "The Paths of the Dead"],
    [115, WHITE, "Die Belagerung beginnt", "The siege begins"],
    [119, HUNTERS, "Aragorn und die Korsaren", "Aragorn and the corsairs"],
    [121, FRODO, "In Kankras Lauer", "In Shelob's lair"],
    [130, WHITE, "Grond vor dem Tor", "Grond at the gate", "pelennor"],
    [134, FRODO, "Sam nimmt den Ring", "Sam takes the Ring"],
    [138, PIPPIN, "Denethors Wahn", "Denethor's madness"],
    [142, MERRY, "Die Rohirrim greifen an", "The charge of the Rohirrim", "pelennor"],
    [149, PIPPIN, "Rettung aus dem Feuer", "Rescue from the fire"],
    [153, MERRY, "Auf den Pelennor-Feldern", "On the Pelennor Fields", "pelennor"],
    [164, HUNTERS, "Die schwarzen Schiffe", "The black ships", "pelennor"],
    [170, MERRY, "Nach der Schlacht", "After the battle"],
    [177, FRODO, "Im Turm von Cirith Ungol", "In the tower of Cirith Ungol"],
    [184, HUNTERS, "Die letzte Beratung", "The last debate"],
    [190, FRODO, "Durch Mordor", "Across Mordor"],
    [199, HUNTERS, "Marsch zum Schwarzen Tor", "March to the Black Gate"],
    [206, FRODO, "Am Hang des Schicksalsbergs", "On the slopes of Mount Doom"],
    [212, HUNTERS, "Schlacht am Schwarzen Tor", "Battle at the Black Gate", "morannon"],
    [217, FRODO, "In der Schicksalskluft", "At the Crack of Doom"],
    [231, FRODO, "Rettung und Erwachen", "Rescue and awakening"],
    [244, HUNTERS, "Die Krönung", "The coronation"],
    [258, "place:Hobbiton", "Heimkehr ins Auenland", "Home to the Shire"],
    [260, "place:Grey Havens", "Abschied an den Grauen Anfurten", "Farewell at the Grey Havens"],
  ],
];

const HOLD = 4000; // ms, so lange bleibt die Kamera im Zeitraffer mindestens bei einer Gruppe
let scenes = null, shown = null, since = 0, lastMinute = 0;

export function filmScenes(world = appState.world) {
  if (scenes || !world?.films) return scenes || [];
  let offset = 0;
  scenes = FILMS.flatMap((list, i) => {
    const start = offset;
    offset += Number(world.films[i]?.runtime) || 0;
    return list.map(([minute, who, de, en, shot]) => ({ minute: start + minute, who, de, en, shot }));
  });
  return scenes;
}

function sceneAt(minute) {
  let found = null;
  for (const s of filmScenes()) {
    if (s.minute > minute + 1e-6) break;
    found = s;
  }
  return found;
}

/** Szene, der die Kamera gerade folgt. Im Zeitraffer werden sehr kurze Szenen übersprungen, ein Sprung gilt sofort. */
export function filmScene(minute = appState.minute, now = performance.now()) {
  const next = sceneAt(minute);
  const jumped = Math.abs(minute - lastMinute) > Math.max(1, appState.speed / 30);
  lastMinute = minute;
  if (!next || !shown || jumped || !appState.playing || appState.speed <= 1 || next.who === shown.who || next.shot || now - since >= HOLD) {
    if (next?.who !== shown?.who) since = now;
    shown = next;
  }
  return shown;
}

const NEAR = 45, GONE = 60;  // so nah kommt die Gruppe einer Schlacht, so weit zieht sie davon (Daten-Pixel)
const SECONDS = { beacons: 9, battle: 4 }; // so lange bleibt eine solche Einstellung mindestens im Bild
let shot = null;

/** Filmminute, in der ein Simulationstag beginnt, Gegenstück zu minuteToDay(). */
function dayToMinute(day, events) {
  const i = events.findIndex((e) => Number(e.day) >= day), a = events[i - 1], b = events[i];
  if (!a || !b) return b ? b.minute : events.at(-1)?.minute ?? 0;
  return a.minute + ((day - a.day) / Math.max(1e-6, b.day - a.day)) * (b.minute - a.minute);
}

/**
 * Kameraeinstellung neben der Verfolgung: die Leuchtfeuer oder eine Schlacht, sonst null.
 * Eine Schlacht gilt, wenn die Szene sie nennt oder die gezeigte Gruppe an ihren Tagen dort ist. Zieht sie weiter oder
 * wechselt der Film woanders hin, endet die Einstellung. at: Platz der Gruppe in Daten-Pixeln.
 */
export function filmShot(day, minute, at, world = appState.world) {
  const scene = filmScene(minute), events = world?.events || [], last = shot;
  shot = null;
  if (scene?.shot === BEACONS) {
    const peaks = (world?.atmosphere?.beacons?.peaks || []).map((p) => p.pos_1x);
    if (peaks.length) shot = { id: BEACONS, peaks, minutes: sceneLength(scene), seconds: SECONDS.beacons };
    return shot;
  }
  for (const b of world?.battles?.battles || []) {
    const [x, y] = b.pos_1x, tagged = scene?.shot === b.id;
    const here = at && !b.side_theater && day >= b.start_day && day < b.end_day + 1 && Math.hypot(at[0] - x, at[1] - y) < (last?.id === b.id ? GONE : NEAR);
    if (!tagged && !here) continue;
    const minutes = tagged ? sceneLength(scene) : dayToMinute(b.end_day + 1, events) - dayToMinute(b.start_day, events);
    shot = { id: b.id, center: [x, y], minutes, seconds: SECONDS.battle };
    if (tagged) break;
  }
  return shot;
}

function sceneLength(scene) {
  const next = filmScenes().find((s) => s.minute > scene.minute);
  return next ? next.minute - scene.minute : 5;
}

/** Höchsttempo in Filmminuten je Sekunde, damit Leuchtfeuer und Schlachten auch im Zeitraffer zu sehen sind. */
export function shotPace() {
  return shot && appState.followActive && appState.followTarget === "film" ? shot.minutes / shot.seconds : Infinity;
}

/** Vor einem gewollten Sprung: Die nächste Szene gilt sofort, ohne Haltezeit. */
export function cutScene() {
  shown = shot = null;
}

/** Minute, in der die nächste (1) oder vorige (-1) Gruppe ins Bild kommt. */
export function switchMinute(direction, minute = appState.minute) {
  const all = filmScenes(), starts = all.filter((s, i) => !i || s.who !== all[i - 1].who);
  const hit = direction > 0 ? starts.find((s) => s.minute > minute + 0.01) : starts.filter((s) => s.minute < minute - 0.5).pop();
  return hit ? hit.minute : minute;
}
