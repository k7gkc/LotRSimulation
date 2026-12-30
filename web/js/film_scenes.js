/**
 * Szenenplan für den Film-Modus: welche Gruppe gerade im Bild ist (Extended Editions).
 *
 * Minuten zählen je Film und sind Kartenminuten: Sie passen zu den Ereignissen (world.events) und Wegen der Karte. Wann eine
 * Szene im Film wirklich kommt, steht in film_clock.js. Genauere Zeiten gehören dorthin, diese Tabelle bleibt, wie sie ist.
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
    [64.5, RING, "Im Tänzelnden Pony", "At the Prancing Pony"],
    [69, RING, "Mit Streicher durch die Wildnis", "Through the wild with Strider"],
    [76, "place:Isengard", "Gandalf gefangen auf dem Orthanc", "Gandalf held on Orthanc"],
    [83.5, RING, "Überfall auf der Wetterspitze", "Attack on Weathertop", "weathertop"],
    [90, "place:Isengard", "In den Gruben von Isengart", "In the pits of Isengard"],
    [93, RING, "Flucht zur Furt", "Flight to the ford"],
    [104, RING, "Frodo erwacht in Bruchtal", "Frodo wakes in Rivendell"],
    [116, RING, "Elronds Rat", "The Council of Elrond"],
    [124, RING, "Abschied von Bruchtal", "Farewell to Rivendell"],
    [131, RING, "Die Gemeinschaft zieht nach Süden", "The Fellowship heads south"],
    [140, RING, "Schneesturm am Caradhras", "Snowstorm on Caradhras"],
    [150.5, RING, "Vor den Toren Morias", "Before the gates of Moria"],
    [153, RING, "Durch Moria", "Through Moria"],
    [166, RING, "Balins Grab und die Brücke", "Balin's tomb and the bridge", "moria_mazarbul"],
    [172, RING, "Trauer um Gandalf, Weg nach Lothlórien", "Mourning Gandalf, on to Lothlórien"],
    [184, RING, "Bei Galadriel in Lothlórien", "With Galadriel in Lothlórien"],
    [195, "place:Isengard", "Saruman sendet die Uruk-hai aus", "Saruman sends out the Uruk-hai"],
    [198, RING, "Abschied von Lothlórien", "Farewell to Lothlórien"],
    [202, RING, "Auf dem Anduin", "Down the Anduin"],
    [219.8, RING, "Lager am Amon Hen", "Camp at Amon Hen", "amon_hen"],
    [222, HUNTERS, "Boromirs Tod", "The death of Boromir", "amon_hen"],
    [225, FRODO, "Frodo und Sam ziehen allein weiter", "Frodo and Sam go on alone"],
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
    [161.3, PIPPIN, "Merry und Pippin drängen die Ents", "Merry and Pippin urge the Ents"],
    [162, HUNTERS, "Die Elben kommen, die Schlacht beginnt", "The Elves arrive, the battle begins", "hornburg"],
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
    [209.5, FRODO, "Abschied von Faramir", "Farewell to Faramir"],
    [211, HUNTERS, "Blick nach Mordor", "Looking towards Mordor"],
    [212, FRODO, "Weiter mit Gollum", "Onward with Gollum"],
  ],
  [
    [0, "other:gollum", "Wie Sméagol den Ring fand", "How Sméagol found the Ring"],
    [8, FRODO, "Auf dem Weg zum Scheideweg", "On the way to the crossroads"],
    [11, HUNTERS, "Wiedersehen in Isengart", "Reunion at Isengard"],
    [22, HUNTERS, "Siegesfeier in Edoras", "Victory feast in Edoras"],
    [28, FRODO, "Gollums Plan", "Gollum's scheme"],
    [29, HUNTERS, "Nacht in Edoras", "Night in Edoras"],
    [30, PIPPIN, "Pippin blickt in den Palantír", "Pippin looks into the palantír"],
    [37, "place:Rivendell", "Arwen kehrt um", "Arwen turns back"],
    [44, PIPPIN, "Mit Gandalf nach Minas Tirith", "With Gandalf to Minas Tirith"],
    [51, FRODO, "Am Scheideweg", "At the crossroads"],
    [53, PIPPIN, "Minas Tirith vor dem Sturm", "Minas Tirith before the storm"],
    [56, FRODO, "Vor Minas Morgul", "Before Minas Morgul"],
    [63, PIPPIN, "Pippins Auftrag", "Pippin's task"],
    [65, "other:faramir", "Kampf um Osgiliath", "The fight for Osgiliath", "osgiliath_rammas"],
    [68, PIPPIN, "Die Leuchtfeuer werden entzündet", "The beacons are lit", BEACONS],
    [73.4, HUNTERS, "Rohan antwortet", "Rohan answers"],
    [75, "other:faramir", "Osgiliath fällt", "Osgiliath falls", "osgiliath_rammas"],
    [77, PIPPIN, "Rückkehr nach Minas Tirith", "Back in Minas Tirith"],
    [78, FRODO, "Die Treppe von Cirith Ungol", "The stairs of Cirith Ungol"],
    [82, PIPPIN, "Pippin dient Denethor", "Pippin serves Denethor"],
    [85, FRODO, "Frodo schickt Sam fort", "Frodo sends Sam away"],
    [87, "other:faramir", "Faramirs Ritt", "Faramir's charge", "osgiliath_rammas"],
    [94, HUNTERS, "Das Heerlager in Dunharg", "The muster at Dunharrow"],
    [104, HUNTERS, "Auf dem Weg zum Dimholt", "On the Dimholt road"],
    [108, MERRY, "Rohan bricht auf", "Rohan rides out"],
    [110, HUNTERS, "Die Pfade der Toten", "The Paths of the Dead"],
    [115, WHITE, "Die Belagerung beginnt", "The siege begins"],
    [119, HUNTERS, "Aragorn und die Korsaren", "Aragorn and the corsairs"],
    [121, FRODO, "In Kankras Lauer", "In Shelob's lair"],
    [126, MERRY, "Merry reitet mit Rohan", "Merry rides with Rohan"],
    [130, WHITE, "Grond vor dem Tor", "Grond at the gate", "pelennor"],
    [134, FRODO, "Sam nimmt den Ring", "Sam takes the Ring"],
    [138, PIPPIN, "Denethors Wahn", "Denethor's madness"],
    [142, MERRY, "Die Rohirrim greifen an", "The charge of the Rohirrim", "pelennor"],
    [149, PIPPIN, "Rettung aus dem Feuer", "Rescue from the fire"],
    [153, MERRY, "Auf den Pelennor-Feldern", "On the Pelennor Fields", "pelennor"],
    [158, PIPPIN, "Gandalf und Pippin am Tor", "Gandalf and Pippin at the gate"],
    [160, MERRY, "Éowyn und der Hexenkönig", "Éowyn and the Witch-king", "pelennor"],
    [164, HUNTERS, "Die schwarzen Schiffe", "The black ships", "pelennor"],
    [170, MERRY, "Nach der Schlacht", "After the battle"],
    [177, FRODO, "Im Turm von Cirith Ungol", "In the tower of Cirith Ungol"],
    [184, HUNTERS, "Die letzte Beratung", "The last debate"],
    [192, HUNTERS, "Marsch zum Schwarzen Tor", "March to the Black Gate"],
    [193.5, FRODO, "Durch Mordor", "Across Mordor"],
    [210, HUNTERS, "Vor dem Schwarzen Tor", "Before the Black Gate", "morannon"],
    [211.25, HUNTERS, "Das Tor öffnet sich", "The gate opens", "morannon"],
    [215, FRODO, "Am Hang des Schicksalsbergs", "On the slopes of Mount Doom"],
    [216, HUNTERS, "Schlacht am Schwarzen Tor", "Battle at the Black Gate", "morannon"],
    [217, FRODO, "Kampf am Schicksalsberg", "Struggle on Mount Doom"],
    [218.5, FRODO, "In der Schicksalskluft", "At the Crack of Doom"],
    [231, FRODO, "Rettung und Erwachen", "Rescue and awakening"],
    [244, HUNTERS, "Die Krönung", "The coronation"],
    [258, "place:Hobbiton", "Heimkehr ins Auenland", "Home to the Shire"],
    [260, "place:Grey Havens", "Abschied an den Grauen Anfurten", "Farewell at the Grey Havens"],
  ],
];

// Zeitraffer: So viele Sekunden steht jede Szene nach der Ankunft der Kamera im Bild. Kürzere Szenen als less (Filmminuten) fallen aus.
const RAFFER = [
  { speed: 120, rest: 3.0, less: 0 },
  { speed: 240, rest: 2.0, less: 0 },
  { speed: 480, rest: 1.4, less: 1.1 },
  { speed: 960, rest: 0.9, less: 1.9 },
];
let scenes = null;

export function filmScenes(world = appState.world) {
  if (scenes || !world?.films) return scenes || [];
  let offset = 0;
  scenes = FILMS.flatMap((list, i) => {
    const start = offset;
    offset += Number(world.films[i]?.runtime) || 0;
    return list.map(([minute, who, de, en, shot]) => ({ minute: start + minute, film: i, at: minute, who, de, en, shot }));
  });
  return scenes;
}

const raffer = () => (!appState.playing || appState.speed <= 1 ? null : RAFFER.find((r) => appState.speed <= r.speed) || RAFFER[RAFFER.length - 1]);

/** Szene, der die Kamera gerade folgt. Im schnellen Zeitraffer fallen sehr kurze Szenen aus, Leuchtfeuer, Schlachten und was gleich darauf folgt nie. */
export function filmScene(minute = appState.minute) {
  const all = filmScenes(), less = raffer()?.less || 0;
  let found = null;
  for (let i = 0; i < all.length && all[i].minute <= minute + 1e-6; i++) {
    const s = all[i], length = (all[i + 1]?.minute ?? Infinity) - s.minute;
    if (!found || s.shot || found.shot || s.who === found.who || length >= less) found = s;
  }
  return found;
}

let onScreen = null, arrival = 0;
/**
 * Höchsttempo in Filmminuten je Sekunde, damit der Zeitraffer im Film-Modus jede Szene zeigt: Die Uhr läuft erst weiter, wenn die
 * Kamera da ist und die Szene ihre Zeit im Bild hatte. landing: Ankunft der laufenden Kamerafahrt (performance.now).
 */
export function scenePace(minute, now, landing) {
  const r = appState.followActive && appState.followTarget === "film" ? raffer() : null;
  if (!r) { onScreen = null; return Infinity; }
  const scene = filmScene(minute);
  if (scene !== onScreen) { onScreen = scene; arrival = now; }
  if (landing > arrival) arrival = landing;
  const all = filmScenes(), next = all.slice(all.indexOf(scene) + 1).find((s) => s.minute > minute + 1e-6 && filmScene(s.minute) === s);
  const left = (arrival - now) / 1000 + r.rest;
  return next && left > 0 ? (next.minute - minute) / Math.max(0.05, left) : Infinity;
}

const NEAR = 45, GONE = 60;  // so nah kommt die Gruppe einer Schlacht, so weit zieht sie davon (Daten-Pixel)
const SECONDS = { beacons: 9, battle: 4 }; // so lange bleibt eine solche Einstellung mindestens im Bild
const NOT_BEFORE = { isengard_ents: 189, hornburg: 148 }; // Film 2: So lange bleibt die Kamera bei den Ents und bei Aragorn im Fluss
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
    if (!tagged && !here || scene?.film === 1 && scene.at < (NOT_BEFORE[b.id] || 0)) continue;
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

/** Vor einem gewollten Sprung: Die nächste Szene beginnt neu. */
export function cutScene() {
  onScreen = shot = null;
}

/** Minute, in der die nächste (1) oder vorige (-1) Gruppe ins Bild kommt. */
export function switchMinute(direction, minute = appState.minute) {
  const all = filmScenes(), starts = all.filter((s, i) => !i || s.who !== all[i - 1].who);
  const hit = direction > 0 ? starts.find((s) => s.minute > minute + 0.01) : starts.filter((s) => s.minute < minute - 0.5).pop();
  return hit ? hit.minute : minute;
}
