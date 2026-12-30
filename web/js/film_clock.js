/**
 * Filmuhr: rechnet die Zeit am Player (Extended Edition in einem Stück, 3:48 / 3:55 / 4:23) in Kartenminuten um und zurück.
 *
 * Ereignisse, Wege, Heere, Schlachten und Szenen (film_scenes.js) sind auf Kartenminuten abgestimmt. Hier steht, wann eine
 * Kartenminute im Film wirklich kommt. Wer eine Zeit berichtigt, verschiebt damit alles gemeinsam, nichts läuft auseinander.
 *
 * ANCHORS je Film: [Kartenminute im Film, Filmzeit in Minuten, belegt?]. Dazwischen läuft die Zeit gleichmäßig.
 * Film 1 und 2: Kapitelanfänge, aufsummiert aus den Kapitellängen der Extended Editions bei Tolkien Gateway (Scene durations).
 * Film 3: Kapitelanfänge der beiden Blu-rays aus ChaptersDb (chapterdb.plex.tv, Nr. 23342 und 21008), Beginn der zweiten Disc
 * aus Nr. 108570. Die Zahl hinter // ist das Kapitel, ohne „true“ ist die Zeit geschätzt.
 * Selbst gestoppte Zeiten (film_sync.js) gehen vor und liegen im Browser.
 */

import { appState } from "./bus.js";

const at = (h, m, s = 0) => h * 60 + m + s / 60;
const DISC3 = at(2, 7, 34); // hier beginnt in Film 3 die zweite Disc

const ANCHORS = [
  [
    [7, at(0, 7, 36), true],      // 02 Auenland
    [31, at(0, 32, 7), true],     // 08 Archive
    [34, at(0, 34, 48), true],    // 09 Grüner Drache
    [40, at(0, 42, 30)],          // Aufbruch, mitten in Kapitel 10
    [46, at(0, 46, 39), true],    // 12 Saruman
    [50, at(0, 51, 15), true],    // 13 Abkürzung zu den Pilzen
    [64.5, at(0, 57, 23), true],  // 15 Tänzelndes Pony
    [69, at(1, 7, 8), true],      // 17 Mückenwassermoore
    [76, at(1, 8, 45), true],     // 18 Orthanc
    [83.5, at(1, 10, 27), true],  // 19 Wetterspitze
    [90, at(1, 15, 6), true],     // 20 Gruben von Isengart
    [93, at(1, 17, 37), true],    // 21 Flucht zur Furt
    [104, at(1, 24, 1), true],    // 22 Bruchtal
    [116, at(1, 37, 19), true],   // 27 Elronds Rat
    [124, at(1, 45, 29), true],   // 28 Gilraens Grab
    [131, at(1, 49, 44), true],   // 31 Der Ring geht nach Süden
    [140, at(1, 52, 49), true],   // 32 Caradhras
    [150.5, at(1, 57, 35), true], // 33 Tore Morias
    [153, at(2, 4, 0), true],     // 34 Durch Moria
    [166, at(2, 10, 30), true],   // 35 Balins Grab
    [170, at(2, 26, 30)],         // Gandalfs Sturz, mitten in Kapitel 36
    [172, at(2, 29, 35), true],   // 37 Lothlórien
    [184, at(2, 32, 47), true],   // 38 Caras Galadhon
    [195, at(2, 45, 43), true],   // 40 Uruk-hai
    [198, at(2, 47, 24), true],   // 41 Abschied von Lórien
    [202, at(2, 52, 46), true],   // 42 Anduin
    [219.8, at(2, 57, 38), true], // 43 Parth Galen
    [222, at(3, 11, 20), true],   // 45 Boromirs Tod
    [225, at(3, 14, 2), true],    // 46 Frodo und Sam allein
    [227.5, at(3, 20, 20), true], // 47 Abspann
  ],
  [
    [4, at(0, 4, 8), true],       // 02
    [12, at(0, 14, 43), true],    // 04
    [14, at(0, 17, 4), true],     // 05
    [18, at(0, 19, 15), true],    // 06
    [21, at(0, 23, 56), true],    // 08
    [27, at(0, 27, 7), true],     // 09
    [28, at(0, 28, 1), true],     // 10
    [33, at(0, 31, 35), true],    // 11
    [40, at(0, 38, 14), true],    // 13
    [44, at(0, 41, 43), true],    // 14
    [52, at(0, 50, 44), true],    // 15
    [58, at(0, 58, 13), true],    // 16
    [60, at(1, 0, 33), true],     // 17
    [63, at(1, 2, 41), true],     // 18
    [68, at(1, 7, 58), true],     // 19
    [71, at(1, 12, 33), true],    // 20
    [89, at(1, 32, 19), true],    // 25
    [91, at(1, 34, 19), true],    // 26
    [95, at(1, 36, 50), true],    // 28
    [106, at(1, 46, 26), true],   // 31
    [121, at(2, 4, 1), true],     // 36
    [125, at(2, 6, 37), true],    // 37
    [127, at(2, 8, 14), true],    // 38
    [131, at(2, 11, 56), true],   // 39
    [134, at(2, 14, 21), true],   // 40
    [148, at(2, 30, 10), true],   // 43
    [153, at(2, 35, 43), true],   // 44
    [155, at(2, 37, 3), true],    // 45
    [161.3, at(2, 41, 55), true], // 47
    [162, at(2, 42, 45), true],   // 48
    [171, at(2, 52, 41), true],   // 50
    [173, at(2, 54, 18), true],   // 51
    [178, at(2, 57, 43), true],   // 52
    [180, at(2, 59, 27), true],   // 53
    [183, at(3, 5, 29), true],    // 54
    [186, at(3, 6, 54), true],    // 55
    [189, at(3, 7, 28), true],    // 56
    [193, at(3, 9, 57), true],    // 57
    [195, at(3, 12, 29), true],   // 58
    [199, at(3, 17, 7), true],    // 59
    [202, at(3, 19, 33), true],   // 60
    [206, at(3, 24, 18), true],   // 61
    [208, at(3, 25, 50), true],   // 63
    [209.5, at(3, 27, 53), true], // 64
    [211, at(3, 30, 22), true],   // 65
    [212, at(3, 32, 1), true],    // 66
    [214.4, at(3, 34, 25), true], // 67 Abspann
  ],
  [
    [8, at(0, 6, 24), true],          // 02
    [11, at(0, 9, 21), true],         // 03
    [22, at(0, 18, 23), true],        // 05
    [28, at(0, 23, 5), true],         // 06
    [29, at(0, 27, 3), true],         // 07
    [30, at(0, 29, 1), true],         // 08
    [37, at(0, 37, 6), true],         // 09
    [44, at(0, 42, 3), true],         // 11
    [51, at(0, 50, 19), true],        // 13
    [53, at(0, 52, 19), true],        // 14
    [56, at(0, 55, 35), true],        // 15
    [63, at(1, 0, 24), true],         // 17
    [65, at(1, 0, 51), true],         // 18
    [68, at(1, 4, 30), true],         // 19
    [73.4, at(1, 7, 16), true],       // 20
    [75, at(1, 10, 35), true],        // 21
    [77, at(1, 14, 55), true],        // 22
    [78, at(1, 17, 22), true],        // 23
    [82, at(1, 19, 22), true],        // 24
    [85, at(1, 23, 49), true],        // 27
    [87, at(1, 29, 9), true],         // 28
    [94, at(1, 33, 58), true],        // 29
    [104, at(1, 46, 57), true],       // 33
    [108, at(1, 49, 24), true],       // 34
    [110, at(1, 51, 10), true],       // 35
    [115, at(1, 58, 40), true],       // 36
    [119, DISC3 + at(0, 0, 0), true], // 37
    [121, DISC3 + at(0, 1, 2), true], // 38
    [126, DISC3 + at(0, 10, 10), true],// 39
    [130, DISC3 + at(0, 12, 0), true],// 40
    [134, DISC3 + at(0, 15, 17), true],// 43
    [138, DISC3 + at(0, 21, 19), true],// 44
    [142, DISC3 + at(0, 24, 49), true],// 46
    [149, DISC3 + at(0, 29, 4), true],// 47
    [153, DISC3 + at(0, 31, 11), true],// 48
    [158, DISC3 + at(0, 36, 6), true],// 49
    [160, DISC3 + at(0, 37, 37), true],// 50
    [164, DISC3 + at(0, 39, 23), true],// 51
    [170, DISC3 + at(0, 43, 35), true],// 54
    [177, DISC3 + at(0, 49, 53), true],// 58
    [184, DISC3 + at(0, 56, 49), true],// 59
    [192, DISC3 + at(1, 0, 0), true], // 61
    [193.5, DISC3 + at(1, 0, 50), true],// 62
    [210, DISC3 + at(1, 8, 43), true],// 64
    [211.25, DISC3 + at(1, 11, 59), true],// 65
    [215, DISC3 + at(1, 15, 33), true],// 66
    [216, DISC3 + at(1, 17, 46), true],// 67
    [217, DISC3 + at(1, 18, 49), true],// 68
    [218.5, DISC3 + at(1, 21, 19), true],// 70
    [227, DISC3 + at(1, 26, 58), true],// 71 Der Ring ist vernichtet
    [231, DISC3 + at(1, 32, 40), true],// 73
    [244, DISC3 + at(1, 35, 3), true],// 74
    [258, DISC3 + at(1, 39, 56), true],// 75
    [260, DISC3 + at(1, 44, 38), true],// 76
    [262.5, DISC3 + at(1, 53, 57), true],// 77 Abspann
  ],
];

const STORE = "lotr:szenenzeiten";
let own = null, knots = null, knotsFor = null;

/** Eigene Zeiten { "Film:Kartenminute": Filmminute }. */
export function ownTimes() {
  if (own) return own;
  own = {};
  try {
    for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(STORE)) || {})) if (/^[012]:[\d.]+$/.test(k) && Number.isFinite(v)) own[k] = v;
  } catch { /* ohne Speicher gelten die Zeiten nur bis zum Neuladen */ }
  return own;
}

export function setOwnTimes(times) {
  own = { ...times };
  knots = null;
  try { localStorage.setItem(STORE, JSON.stringify(own)); } catch { /* siehe ownTimes */ }
}

const fits = (a, b) => (a[0] - b[0]) * (a[1] - b[1]) > 0; // früher auf der Karte heißt früher im Film

/** Zeit einer Szene festhalten. Ältere eigene Zeiten, die dazu in falscher Reihenfolge stünden, fallen weg. false: Zeit gibt es nicht. */
export function recordTime(film, mapMinute, filmMinute) {
  const rt = Number(appState.world?.films?.[film]?.runtime);
  if (!(mapMinute > 0 && mapMinute < rt && filmMinute > 0 && filmMinute < rt)) return false;
  const rest = Object.entries(ownTimes()).filter(([k, v]) => {
    const [f, m] = k.split(":").map(Number);
    return f !== film || fits([m, v], [mapMinute, filmMinute]);
  });
  setOwnTimes({ ...Object.fromEntries(rest), [`${film}:${mapMinute}`]: filmMinute });
  return true;
}

function table() {
  const films = appState.world?.films;
  if (!films) return null;
  if (knots && knotsFor === films) return knots;
  let start = 0;
  knots = [[0, 0]];
  films.forEach((f, i) => {
    const rt = Number(f.runtime) || 0;
    const mine = Object.entries(ownTimes()).map(([k, v]) => [...k.split(":").map(Number), v]).filter(([film]) => film === i).map(([, m, v]) => [m, v]);
    const given = (ANCHORS[i] || []).filter((a) => a[0] < rt && a[1] < rt && mine.every((b) => fits(a, b)));
    for (const [m, v] of [...given, ...mine].sort((a, b) => a[0] - b[0])) knots.push([start + m, start + v]);
    start += rt;
    knots.push([start, start]);
  });
  knotsFor = films;
  return knots;
}

function convert(value, from, to) {
  const k = table();
  if (!k || value <= 0) return value;
  const i = k.findIndex((p) => p[from] >= value);
  if (i <= 0) return value;
  const a = k[i - 1], b = k[i];
  return a[to] + ((value - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
}

/** Kartenminute → Filmminute und zurück, beide über alle drei Filme gezählt. */
export const toFilm = (minute) => convert(minute, 0, 1);
export const toMap = (filmMinute) => convert(filmMinute, 1, 0);
