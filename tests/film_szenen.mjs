/**
 * Prüft die Filmuhr und ob jede Gruppe während ihrer Szene am Schauplatz ist. Start über tests/film_szenen.py.
 * SOLL: Film:Kartenminute → [Ort, Abstand] oder [von, nach, Abstand], dann muss die Gruppe zwischen beiden Orten sein.
 */
const { appState } = await import("../web/js/bus.js");
const clock = await import("../web/js/film_clock.js");
const { cutScene, filmScene, filmScenes, scenePace } = await import("../web/js/film_scenes.js");
const { atFilmPace } = await import("../web/js/film_times.js");

const HENNETH = "Ithilien", OSGILIATH = [4131, 1877], ENTS = [3575, 1530], TOR = "Minas Tirith";
const SOLL = {
  "0:40": ["Hobbiton", "Bree", 25], "0:50": ["Hobbiton", "Bree", 45], "0:64.5": ["Bree", 25], "0:69": ["Bree", "Weathertop", 40],
  "0:83.5": ["Weathertop", 30], "0:93": ["Weathertop", "Rivendell", 60], "0:104": ["Rivendell", 5], "0:116": ["Rivendell", 5], "0:124": ["Rivendell", 10],
  "0:131": ["Rivendell", "Caradhras", 60], "0:140": ["Caradhras", 45], "0:150.5": ["Moria", 45], "0:153": ["Moria", "Khazad-dum", 15],
  "0:166": ["Khazad-dum", 40], "0:172": ["Khazad-dum", "Lothlorien", 40], "0:184": ["Lothlorien", 5], "0:198": ["Lothlorien", 50],
  "0:202": ["Lothlorien", "Argonath", 110], "0:219.8": ["Amon Hen", 45], "0:222": ["Amon Hen", 15], "0:225": ["Amon Hen", 35],
  "1:4": ["Amon Hen", "Emyn Muil", 35], "1:12": ["Amon Hen", "Fangorn", 60], "1:14": ["Amon Hen", "Fangorn", 60], "1:27": ["Amon Hen", "Fangorn", 60], "1:28": ["Fangorn", 15],
  "1:33": ["Amon Hen", "Fangorn", 60], "1:40": ["Fangorn", 30], "1:44": ["Dead Marshes", 55], "1:52": ["Fangorn", 5], "1:58": ["Fangorn", "Isengard", 20],
  "1:60": ["Fangorn", "Edoras", 75], "1:63": ["Black Gate", 15], "1:68": ["Fangorn", "Isengard", 20], "1:71": ["Edoras", 5], "1:91": ["Edoras", "Helm's Deep", 25],
  "1:95": [HENNETH, 10], "1:106": ["Edoras", "Helm's Deep", 25], "1:125": ["Edoras", "Helm's Deep", 25], "1:134": [HENNETH, 10], "1:148": ["Helm's Deep", 5],
  "1:153": ["Fangorn", "Isengard", 20], "1:155": ["Helm's Deep", 5], "1:161.3": ["Fangorn", "Isengard", 20], "1:162": ["Helm's Deep", 5], "1:171": ["Fangorn", "Isengard", 20], "1:173": ["Helm's Deep", 5],
  "1:178": ["Fangorn", "Isengard", 20], "1:180": ["Helm's Deep", 5], "1:183": ["Fangorn", "Isengard", 20], "1:186": [OSGILIATH, 10], "1:189": ["Fangorn", "Isengard", 20],
  "1:193": [OSGILIATH, 10], "1:195": ["Helm's Deep", 10], "1:199": ["Isengard", 5], "1:202": [OSGILIATH, 10], "1:206": ["Helm's Deep", 15], "1:208": ["Isengard", 5],
  "1:209.5": [OSGILIATH, 10], "1:211": ["Helm's Deep", 15], "1:212": [OSGILIATH, "Minas Morgul", 45], "2:8": [HENNETH, "Minas Morgul", 45], "2:11": ["Isengard", "Edoras", 60], "2:22": ["Edoras", 20], "2:28": ["Minas Morgul", 35],
  "2:29": ["Edoras", 10], "2:30": ["Edoras", 5], "2:44": ["Edoras", TOR, 80], "2:51": [HENNETH, "Minas Morgul", 45], "2:53": [TOR, 5], "2:56": ["Minas Morgul", 15], "2:63": [TOR, 5], "2:65": [OSGILIATH, 10], "2:68": [TOR, 5], "2:73.4": ["Edoras", 15],
  "2:75": [OSGILIATH, TOR, 15], "2:77": [TOR, 5], "2:78": ["Minas Morgul", "Cirith Ungol", 15], "2:82": [TOR, 5], "2:85": ["Minas Morgul", "Cirith Ungol", 15], "2:87": [OSGILIATH, TOR, 15], "2:94": ["Dunharrow", "Erech", 20],
  "2:104": ["Dunharrow", "Erech", 20], "2:108": ["Dunharrow", 60], "2:110": ["Dunharrow", "Erech", 20], "2:115": [TOR, 5], "2:119": ["Pelargir", TOR, 60], "2:121": ["Cirith Ungol", 5], "2:126": ["Dunharrow", TOR, 90], "2:130": [TOR, 5], "2:134": ["Cirith Ungol", 5],
  "2:138": [TOR, 5], "2:142": [TOR, 45], "2:149": [TOR, 5], "2:153": [TOR, 30], "2:158": [TOR, 5], "2:160": [TOR, 30], "2:164": [TOR, 50], "2:170": [TOR, 30], "2:177": ["Cirith Ungol", 40], "2:184": [TOR, 5],
  "2:192": [TOR, "Black Gate", 60], "2:193.5": ["Cirith Ungol", "Mount Doom", 110], "2:210": ["Black Gate", 35], "2:211.25": ["Black Gate", 35], "2:215": ["Mount Doom", 60],
  "2:216": ["Black Gate", 35], "2:217": ["Mount Doom", 15], "2:218.5": ["Mount Doom", 10],
  "2:231": ["Cormallen", 20], "2:244": [TOR, 15],
};

export function pruefe(world) {
  appState.world = world;
  const errors = [], pace = [], events = world.events, starts = [0, world.films[0].runtime, world.films[0].runtime + world.films[1].runtime];
  const dayAt = (m) => {
    const i = events.findIndex((e) => e.minute >= m), a = events[i - 1], b = events[i];
    return i === 0 ? b.day : i < 0 ? events[events.length - 1].day : a.day + ((m - a.minute) / Math.max(1e-6, b.minute - a.minute)) * (b.day - a.day);
  };
  const ways = {};
  for (const t of world.tracks) ways[t.name] = atFilmPace(t.name, t.keyframes.map((k) => k.slice(0, 3)));
  for (const p of world.other_paths.paths) ways[`other:${p.id}`] = atFilmPace(p.id, p.keyframes.map((k) => [k.day, ...k.pos_1x]), (name) => ways[name]);
  const where = (who, day) => {
    const way = day < 156 && who !== "other:gollum" ? ways["The Fellowship"] : ways[who], i = way.findIndex((k) => k[0] >= day);
    if (i <= 0) return (i < 0 ? way[way.length - 1] : way[0]).slice(1);
    const a = way[i - 1], b = way[i], f = (day - a[0]) / Math.max(1e-9, b[0] - a[0]);
    return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  };
  const spot = (o) => (Array.isArray(o) ? o : world.locations[o]);
  const away = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], f = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(p[0] - a[0] - dx * f, p[1] - a[1] - dy * f);
  };

  // Uhr: läuft immer vorwärts, hin und zurück ergibt dieselbe Zeit, Filmanfänge bleiben
  const total = world.total_runtime;
  for (let m = 0.25, last = 0; m <= total; m += 0.25) {
    const f = clock.toFilm(m);
    if (!(f > last)) errors.push(`Filmuhr steht oder läuft rückwärts bei Kartenminute ${m}`);
    if (Math.abs(clock.toMap(f) - m) > 1e-6) errors.push(`Filmuhr: Hin und zurück passt nicht bei ${m}`);
    last = f;
  }
  for (const s of starts) if (Math.abs(clock.toFilm(s) - s) > 1e-9) errors.push(`Filmanfang verschoben: ${s}`);

  const scenes = filmScenes(), known = new Set();
  scenes.forEach((s, i) => {
    const key = `${s.film}:${s.at}`, next = scenes[i + 1]?.minute ?? total;
    known.add(key);
    if (next <= s.minute) errors.push(`Szene ${key} „${s.de}“ steht nicht in der Reihenfolge`);
    if (s.film === 2 && clock.toFilm(s.minute) - starts[2] > 241.5) errors.push(`Szene ${key} „${s.de}“ beginnt nach dem Ende von Film 3`);
    if (s.who.startsWith("place:")) { if (!world.locations[s.who.slice(6)]) errors.push(`Szene ${key}: Ort ${s.who} fehlt`); return; }
    if (s.who === "other:gollum" || key === "1:21") return; // Rückblende und Éomers Ritt nach Norden
    const soll = SOLL[key];
    if (!soll) { errors.push(`Szene ${key} „${s.de}“: Schauplatz fehlt in SOLL`); return; }
    const a = spot(soll[0]), b = soll.length > 2 ? spot(soll[1]) : a, max = soll[soll.length - 1];
    for (const f of [0.1, 0.5, 0.9]) {
      const d = away(where(s.who, dayAt(s.minute + (next - s.minute) * f)), a, b);
      if (d > max) errors.push(`Szene ${key} „${s.de}“: ${s.who} ist bei ${Math.round(f * 100)} % der Szene ${Math.round(d)} statt höchstens ${max} vom Schauplatz entfernt`);
    }
  });
  for (const key of Object.keys(SOLL)) if (!known.has(key)) errors.push(`SOLL nennt ${key}, diese Szene gibt es nicht`);

  // Zeitraffer im Film-Modus: Nach jeder Fahrt steht die Szene lang genug im Bild, bei 120x und 240x fällt keine aus
  Object.assign(appState, { playing: true, followActive: true, followTarget: "film" });
  for (const [speed, rest] of [[120, 3], [240, 2], [480, 1.4], [960, 0.9]]) {
    appState.speed = speed;
    cutScene();
    let now = 0, minute = 0, landing = 0, shown = null, who = null, steps = 0;
    const seen = new Set();
    for (; minute < total && steps < 90000; steps++, now += 1000 / 30) {
      const s = filmScene(minute);
      if (s !== shown) {
        if (shown && now - landing < rest * 1000 - 100 && seen.size > 1) errors.push(`Tempo ${speed}: „${shown.de}“ steht nur ${Math.round(now - landing)} ms im Bild`);
        landing = s.who === who ? now : now + 1700;
        shown = s;
        who = s.who;
        seen.add(s);
      }
      minute += Math.min((speed / 60) * 4, scenePace(minute, now, landing)) / 30;
    }
    if (minute < total) errors.push(`Tempo ${speed}: Der Film bleibt bei Kartenminute ${minute.toFixed(1)} stehen`);
    if (speed <= 240 && seen.size !== scenes.length) errors.push(`Tempo ${speed}: nur ${seen.size} von ${scenes.length} Szenen gezeigt`);
    pace.push(`${speed}x: ${seen.size} Szenen, ${(now / 60000).toFixed(1)} min`);
  }
  Object.assign(appState, { playing: false, followActive: false, followTarget: "auto", speed: 1 });

  // Stopper: eigene Zeit gilt, unmögliche Zeiten werden abgelehnt, falsche Reihenfolge räumt auf
  const near = (m, v) => Math.abs(clock.toFilm(m) - v) < 1e-9;
  if (!clock.recordTime(0, 104, 84) || !near(104, 84)) errors.push("Stopper: eigene Zeit gilt nicht");
  if (!clock.recordTime(0, 116, 80) || !near(116, 80) || clock.toFilm(104) >= 80) errors.push("Stopper: falsche Reihenfolge nicht aufgelöst");
  if (clock.recordTime(0, 104, 500)) errors.push("Stopper: Zeit nach dem Filmende angenommen");
  clock.setOwnTimes({});
  return { errors, scenes: scenes.length, pace, times: scenes.map((s) => `${s.film + 1} ${(clock.toFilm(s.minute) - starts[s.film]).toFixed(1).padStart(6)} (${s.at}) ${s.de}`) };
}
