/**
 * Weiter an derselben Stelle (keep_place.js). Wird auf iPhone oder iPad der Speicher knapp, lädt Safari die Seite von allein neu.
 * Alle zwei Sekunden merkt sich die Karte deshalb Ausschnitt, Filmminute, Stil und Film-Modus, nur in diesem Fenster. Wer selbst
 * neu lädt oder weggeht, beginnt wie gewohnt von vorn.
 */

import { appState, bus, EV } from "./bus.js";
import { TOUCH } from "./device.js";
import { setMinute, togglePlay } from "./timeline.js";

const KEY = "keepPlace", EVERY = 2000, OLD = 15 * 60e3, CALM = 60e3; // läuft die Seite kürzer als CALM, startet der Film danach nicht von allein

export function initKeepPlace() {
  if (!TOUCH) return;
  let was = null, alive = true;
  const begun = Date.now();
  const store = (v) => { try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else sessionStorage.removeItem(KEY); } catch { /* privates Fenster: dann ohne */ } };
  try { was = JSON.parse(sessionStorage.getItem(KEY)); } catch { /* wie nichts gemerkt */ }
  if (!was || Date.now() - was.at > OLD) was = null;
  if (was) {
    for (const k of ["style", "lang", "speed"]) if (was[k]) appState[k] = was[k];
    document.body.dataset.style = appState.style;
    const world = bus.on(EV.WORLD_READY, () => { world(); setMinute(was.minute); });
    const ready = bus.on(EV.MAP_READY, ({ map }) => {
      ready();
      map.jumpTo({ center: was.center, zoom: was.zoom, bearing: was.bearing, pitch: was.pitch });
      if (!was.film) return;
      Object.assign(appState, { followTarget: "film", followActive: true });
      bus.emit(EV.FOLLOW_CHANGE, { active: true, target: "film", reason: "film" });
      if (was.playing && was.lived > CALM) togglePlay(true);
    });
  }
  const save = () => {
    const { map } = appState;
    if (!map || !alive) return;
    const c = map.getCenter();
    store({ at: Date.now(), lived: Date.now() - begun, center: [c.lng, c.lat], zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch(), minute: appState.minute,
      style: appState.style, lang: appState.lang, speed: appState.speed, film: appState.followActive && appState.followTarget === "film", playing: appState.playing });
  };
  setInterval(save, EVERY);
  // Selbst verlassen oder neu geladen: nichts merken. Beendet Safari die Seite, kommt dieses Ereignis nicht
  window.addEventListener("pagehide", () => { if (alive) store(null); });
  window.addEventListener("lotr:reload", () => { save(); alive = false; });
}
