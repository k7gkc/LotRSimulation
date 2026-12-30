/**
 * Filmzeit eingeben: Wer den Film anhält oder später weiterschaut, tippt die Zeit vom Player ab und die Karte springt
 * genau dorthin, entweder angehalten oder in Echtzeit neben dem Film. Dazu Pause und Filmzeit im Vollbild.
 */

import { appState, bus, EV } from "./bus.js";
import { toMap } from "./film_clock.js";
import { cutScene } from "./film_scenes.js";
import { initSync, openSync } from "./film_sync.js";
import { formatTimecode, t } from "./i18n.js";
import { setMinute, setSpeed, splitMinute, togglePlay } from "./timeline.js";

const $ = (id) => document.getElementById(id);
let film = 0;

/** Ziffern von rechts als h:mm:ss lesen: Die Zahlentastatur hat keinen Doppelpunkt. */
const digits = (text) => text.replace(/\D/g, "").slice(0, 5);
const pretty = (d) => (d.length > 4 ? `${d.slice(0, -4)}:${d.slice(-4, -2)}:${d.slice(-2)}` : d.length > 2 ? `${d.slice(0, -2)}:${d.slice(-2)}` : d);

/** Minuten im Film oder null, wenn es die Zeit nicht gibt. */
export function parseTimecode(text, runtime) {
  const d = digits(text);
  if (!d) return null;
  const full = d.padStart(5, "0"), h = Number(full.slice(0, 1)), m = Number(full.slice(1, 3)), s = Number(full.slice(3));
  const minute = h * 60 + m + s / 60;
  return m < 60 && s < 60 && minute <= runtime ? minute : null;
}

const films = () => appState.world?.films || [];
const nameOf = (f) => (appState.lang === "en" ? f.name_en : f.name_de);

function render(bad = false) {
  const lang = appState.lang, max = formatTimecode(films()[film]?.runtime || 0);
  $("tc-title").textContent = t("tc_title", lang);
  $("tc-hold").textContent = t("tc_hold", lang);
  $("tc-run").textContent = t("tc_run", lang);
  $("tc-note").textContent = t(bad ? "tc_bad" : "tc_note", lang, { max });
  $("tc-note").classList.toggle("is-bad", bad);
  $("tc-input").setAttribute("aria-label", t("tc_title", lang));
  $("tc-films").replaceChildren(...films().map((f, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = nameOf(f);
    b.setAttribute("aria-pressed", String(i === film));
    b.addEventListener("click", () => { film = i; render(); $("tc-input").focus(); });
    return b;
  }));
}

export function openTimecode() {
  const dialog = $("tc-dialog");
  if (!films().length || dialog.open) return;
  const now = splitMinute();
  film = now.index;
  $("tc-input").value = formatTimecode(now.tif);
  render();
  dialog.showModal();
  $("tc-input").focus();
  $("tc-input").select();
}

/** Kamera zurück zur Szene, die gerade im Film läuft. Zeit und Pause bleiben, wie sie sind. */
function backToFilm() {
  cutScene();
  appState.followTarget = "film";
  appState.followActive = true;
  bus.emit(EV.FOLLOW_CHANGE, { active: true, target: "film", reason: "film" });
}

function jump(run) {
  const minute = parseTimecode($("tc-input").value, films()[film].runtime);
  if (minute === null) { render(true); $("tc-input").focus(); return; }
  const before = films().slice(0, film).reduce((sum, f) => sum + f.runtime, 0);
  $("tc-dialog").close();
  setMinute(toMap(before + minute), "timecode", !run);
  if (!run) return;
  setSpeed(1); // Echtzeit neben dem Film
  backToFilm();
  if (!appState.playing) togglePlay(true);
  openSync();
}

const PLAY = '<path d="M7 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 7 5.2z"/>';
const PAUSE = '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>';

function syncBar() {
  if (!films().length) return;
  $("zen-film").hidden = appState.followActive && appState.followTarget === "film";
  const now = splitMinute(), text = `${appState.lang === "en" ? now.film.short_en : now.film.short_de} ${formatTimecode(now.tif)}`;
  if ($("zen-tc").textContent !== text) $("zen-tc").textContent = text;
  const play = $("zen-play"), state = `${appState.playing}|${appState.lang}`;
  if (play.dataset.state === state) return; // sonst verliert ein Tipp mitten im Abspielen sein Ziel
  play.dataset.state = state;
  play.setAttribute("aria-label", t("play_pause", appState.lang));
  play.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">${appState.playing ? PAUSE : PLAY}</svg>`;
}

function label() {
  for (const id of ["btn-timecode", "zen-tc", "tl-timecode", "ev-tc"]) {
    $(id).title = t("tc_open", appState.lang);
    if (id === "btn-timecode") $(id).setAttribute("aria-label", t("tc_open", appState.lang));
  }
  $("zen-film-lbl").textContent = t("zen_film", appState.lang);
  $("zen-film").title = t("zen_film_title", appState.lang);
  syncBar();
}

export function initTimecode() {
  for (const id of ["btn-timecode", "zen-tc", "tl-timecode", "ev-tc"]) $(id).addEventListener("click", openTimecode);
  $("zen-film").addEventListener("click", backToFilm);
  $("zen-play").addEventListener("click", () => togglePlay());
  $("tc-form").addEventListener("submit", (e) => { e.preventDefault(); jump(true); });
  $("tc-hold").addEventListener("click", () => jump(false));
  $("tc-close").addEventListener("click", () => $("tc-dialog").close());
  $("tc-dialog").addEventListener("click", (e) => { if (e.target === $("tc-dialog")) $("tc-dialog").close(); });
  $("tc-input").addEventListener("input", (e) => { e.target.value = pretty(digits(e.target.value).replace(/^0+(?=\d)/, "")); render(); });
  bus.on(EV.TIME_CHANGE, syncBar);
  bus.on(EV.PLAY_TOGGLE, syncBar);
  bus.on(EV.FOLLOW_CHANGE, syncBar);
  bus.on(EV.WORLD_READY, label);
  bus.on(EV.LANG_CHANGE, label);
  label();
  initSync();
}
