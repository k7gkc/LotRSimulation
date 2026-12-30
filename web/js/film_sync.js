/**
 * Abgleich neben dem Film: ±2 und ±10 Sekunden, dazu der Szenen-Stopper. Er hält fest, bei welcher Filmzeit eine Szene
 * beginnt, und die Karte folgt sofort (film_clock.js). Die Zeiten bleiben im Browser und lassen sich kopieren.
 */

import { appState, bus, EV } from "./bus.js";
import { ownTimes, recordTime, setOwnTimes, toFilm, toMap } from "./film_clock.js";
import { cutScene, filmScenes } from "./film_scenes.js";
import { formatTimecode, t } from "./i18n.js";
import { setMinute, splitMinute } from "./timeline.js";

const $ = (id) => document.getElementById(id);
const NUDGES = [-10, -2, 2, 10];
let picked = null;  // von Hand gewählte Szene, sonst die nächste
let undo = [];      // frühere Stände der eigenen Zeiten
let notice = "";

const lang = () => (appState.lang === "en" ? "en" : "de");

/** Szene, deren Beginn als Nächstes kommt. Filmanfänge stehen fest und werden nicht gestoppt. */
function upcoming() {
  const all = filmScenes().filter((s) => s.at > 0);
  if (picked && all.includes(picked)) return picked;
  return all.find((s) => s.minute > appState.minute + 0.01) || all[all.length - 1];
}

function nudge(seconds) {
  const { index } = splitMinute(), films = appState.world.films;
  const start = films.slice(0, index).reduce((sum, f) => sum + f.runtime, 0);
  const film = Math.max(start, Math.min(start + films[index].runtime - 0.01, toFilm(appState.minute) + seconds / 60));
  setMinute(toMap(film), "nudge");
}

/** Jetzt beginnt die gewählte Szene: Die Filmzeit bleibt, die Karte springt an den Anfang der Szene. */
function stop() {
  const scene = upcoming(), now = splitMinute();
  if (!scene) return;
  const before = { ...ownTimes() };
  if (scene.film !== now.index || !recordTime(scene.film, scene.at, now.tif)) {
    notice = t("sy_wrong_film", lang());
    return render();
  }
  undo.push({ times: before, minute: toFilm(appState.minute) });
  notice = t("sy_saved", lang(), { time: formatTimecode(now.tif) });
  picked = null;
  cutScene();
  setMinute(scene.minute, "stopper");
}

function takeBack() {
  const last = undo.pop();
  if (!last) return;
  const film = toFilm(appState.minute); // die Filmzeit läuft weiter, nur die Zuordnung geht zurück
  setOwnTimes(last.times);
  notice = "";
  cutScene();
  setMinute(toMap(film), "stopper");
}

function reset() {
  if (!Object.keys(ownTimes()).length || !window.confirm(t("sy_reset_ask", lang()))) return;
  const film = toFilm(appState.minute);
  undo.push({ times: { ...ownTimes() } });
  setOwnTimes({});
  notice = "";
  setMinute(toMap(film), "stopper");
}

/** Eigene Zeiten als Text, je Zeile: Film, Kartenminute, Filmzeit, Szene. */
export function timesAsText() {
  return Object.entries(ownTimes()).map(([k, v]) => [...k.split(":").map(Number), v]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map(([film, at, v]) => `Film ${film + 1}\t${at}\t${formatTimecode(v)}\t${filmScenes().find((s) => s.film === film && s.at === at)?.de || ""}`).join("\n");
}

async function copy() {
  const text = timesAsText();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    notice = t("sy_copied", lang());
  } catch {
    window.prompt(t("sy_copy", lang()), text); // ohne Zugriff auf die Zwischenablage von Hand kopieren
  }
  render();
}

function step(direction) {
  const all = filmScenes().filter((s) => s.at > 0), i = all.indexOf(upcoming());
  picked = all[Math.max(0, Math.min(all.length - 1, i + direction))];
  notice = "";
  render();
}

function render() {
  if ($("sync-panel").hidden || !appState.world) return;
  const now = splitMinute(), scene = upcoming(), count = Object.keys(ownTimes()).length;
  const put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
  put("sy-time", `${lang() === "en" ? now.film.short_en : now.film.short_de} ${formatTimecode(now.tif)}`);
  if (scene) put("sy-scene", scene[lang()]);
  put("sy-note", notice || t("sy_count", lang(), { n: count }));
  $("sy-undo").disabled = !undo.length;
  $("sy-copy").disabled = $("sy-reset").disabled = !count;
}

function label() {
  const l = lang();
  for (const [id, key] of [["sy-stop", "sy_stop"], ["sy-undo", "sy_undo"], ["sy-copy", "sy_copy"], ["sy-reset", "sy_reset"], ["sy-more", "sy_more"], ["tc-sync", "sy_open"], ["sy-hint", "sy_hint"]]) $(id).textContent = t(key, l);
  $("sync-panel").setAttribute("aria-label", t("sy_open", l));
  $("sy-close").setAttribute("aria-label", t("sy_close", l));
  $("sy-prev").setAttribute("aria-label", t("sy_prev", l));
  $("sy-next").setAttribute("aria-label", t("sy_next", l));
  for (const b of $("sy-nudges").querySelectorAll("button")) b.setAttribute("aria-label", t("sy_nudge", l, { s: b.textContent }));
  render();
}

export function openSync(open = true) {
  $("sync-panel").hidden = !open;
  document.body.classList.toggle("sync-on", open);
  render();
}

export function initSync() {
  for (const s of NUDGES) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = `${s < 0 ? "−" : "+"}${Math.abs(s)}`;
    b.addEventListener("click", () => nudge(s));
    if (s < 0) $("sy-time").before(b); else $("sy-nudges").append(b);
  }
  $("sy-stop").addEventListener("click", stop);
  $("sy-undo").addEventListener("click", takeBack);
  $("sy-copy").addEventListener("click", copy);
  $("sy-reset").addEventListener("click", reset);
  $("sy-prev").addEventListener("click", () => step(-1));
  $("sy-next").addEventListener("click", () => step(1));
  $("sy-close").addEventListener("click", () => openSync(false));
  $("sy-more").addEventListener("click", () => {
    const open = $("sy-stopper").hidden;
    $("sy-stopper").hidden = !open;
    $("sy-more").setAttribute("aria-expanded", String(open));
    render();
  });
  $("tc-sync").addEventListener("click", () => { $("tc-dialog").close(); openSync(); });
  bus.on(EV.TIME_CHANGE, ({ source } = {}) => {
    if (picked && picked.minute <= appState.minute) picked = null;
    if (source !== "playback" && source !== "stopper") notice = "";
    render();
  });
  bus.on(EV.WORLD_READY, label);
  bus.on(EV.LANG_CHANGE, label);
  label();
}
