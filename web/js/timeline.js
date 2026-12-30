/**
 * Zeitleiste, Filmminute ↔ Simulationstag-Interpolation, Playback-Loop,
 * Touch-Scrubbing & Tastaturkürzel.
 */

import { openTimecode } from "./timecode.js";
import { bus, appState, EV } from "./bus.js";
import { toFilm, toMap } from "./film_clock.js";
import { flightLanding } from "./film_camera.js";
import { cutScene, scenePace, shotPace, switchMinute } from "./film_scenes.js";
import { t, dayToDateStr, isPrologueMinute, formatTimecode, FILM_COLORS, STYLE_ORDER, pickLocalized } from "./i18n.js";

export const SPEED_PRESETS = Object.freeze([1, 120, 240, 480, 960]);
const SHOW_SPEED = 960; // ganze Trilogie in unter einer Minute (im Film-Modus länger, dort kommt jede Szene ins Bild), die Taste heißt „Show“
const LIVELY = 0.25;  // Tage je Filmminute, ab denen auf der Karte genug passiert
const MAX_PACE = 4;   // so viel schneller laufen Strecken, in denen sie fast stillsteht
const MAX_FRAME = 0.5; // längste angerechnete Pause zwischen zwei Bildern in Sekunden

let rafId = null;
let lastTs = 0;
let pace = 1;
let initialized = false;
let scrubbing = false;
let scrubTooltipTimer = null;

/**
 * Interpoliert den Simulationstag stückweise linear zwischen world.events.
 * Vor Event 0 (Prolog) wird der Tag auf Event 0 geklemmt (analog zu web_proto/app.js).
 */
export function minuteToDay(minute, world = appState.world) {
  const evs = world?.events;
  if (!evs || evs.length === 0) return 0.0;
  if (minute <= evs[0].minute) return Number(evs[0].day);
  const last = evs[evs.length - 1];
  if (minute >= last.minute) return Number(last.day);
  for (let i = 0; i < evs.length - 1; i++) {
    const a = evs[i];
    const b = evs[i + 1];
    if (minute >= a.minute && minute <= b.minute) {
      const span = Math.max(1e-6, b.minute - a.minute);
      const frac = (minute - a.minute) / span;
      return Number(a.day) + frac * (Number(b.day) - Number(a.day));
    }
  }
  return Number(last.day);
}

/** Faktor auf das gewählte Tempo: 1 bei zügiger Handlung, bis MAX_PACE, wenn der Tag kaum vorankommt. */
export function paceAt(minute, world = appState.world) {
  const evs = world?.events;
  if (!evs?.length || minute >= evs[evs.length - 1].minute) return 1;
  const next = evs.findIndex((e) => e.minute > minute);
  const a = evs[next - 1], b = evs[next];
  const rate = a ? (b.day - a.day) / Math.max(1e-6, b.minute - a.minute) : 0; // vor dem ersten Ereignis steht der Tag
  return Math.min(MAX_PACE, Math.max(1, Math.sqrt(LIVELY / Math.max(1e-6, rate))));
}

export function currentEvent(minute = appState.minute, world = appState.world) {
  const evs = world?.events;
  if (!evs || evs.length === 0) return null;
  let cur = evs[0];
  for (const ev of evs) {
    if (ev.minute <= minute + 1e-4) cur = ev;
    else break;
  }
  return cur;
}

/** Film und Stelle darin. tif: Zeit am Player (film_clock.js), pct: Platz auf der Zeitleiste. */
export function splitMinute(minute = appState.minute, world = appState.world) {
  const films = world?.films;
  if (!films || films.length === 0) {
    return { film: { name_en: "", name_de: "", short_en: "F1", short_de: "F1", runtime: 228 }, index: 0, tif: 0, rt: 228, pct: 0 };
  }
  let off = 0;
  for (let i = 0; i < films.length; i++) {
    const f = films[i];
    if (minute < off + f.runtime || i === films.length - 1) {
      const tif = Math.max(0, Math.min(f.runtime, toFilm(minute) - off));
      return {
        film: f,
        index: i,
        tif,
        rt: f.runtime,
        pct: Math.max(0, Math.min(100, ((minute - off) / Math.max(1, f.runtime)) * 100)),
      };
    }
    off += f.runtime;
  }
  return { film: films[0], index: 0, tif: 0, rt: films[0].runtime, pct: 0 };
}

export function resolveWarPhase(day, world = appState.world) {
  const phases = world?.war_timeline?.phases;
  if (!Array.isArray(phases) || phases.length === 0) {
    return { phaseIndex: -1, phase: null };
  }
  let idx = 0;
  for (let i = 0; i < phases.length; i++) {
    if (day >= Number(phases[i].day) - 1e-4) idx = i;
    else break;
  }
  return { phaseIndex: idx, phase: phases[idx] };
}

function totalRuntime() {
  return Number(appState.world?.total_runtime) || 683.0;
}

function emitWarPhaseIfChanged(day) {
  const { phaseIndex, phase } = resolveWarPhase(day, appState.world);
  if (phaseIndex !== appState.warPhaseIndex) {
    appState.warPhaseIndex = phaseIndex;
    bus.emit(EV.WAR_PHASE_CHANGE, { phaseIndex, phase });
  }
}

export function setMinute(nextMinute, source = "scrub", stopPlayback = false) {
  const maxMin = totalRuntime();
  const clamped = Math.max(0, Math.min(maxMin, Number(nextMinute) || 0));
  const wasPlaying = appState.playing;
  if (stopPlayback && appState.playing) {
    appState.playing = false;
    stopPlaybackLoop();
  }
  appState.minute = clamped;
  appState.day = minuteToDay(clamped, appState.world);
  emitWarPhaseIfChanged(appState.day);
  if (stopPlayback && wasPlaying) {
    bus.emit(EV.PLAY_TOGGLE, { playing: false });
  }
  bus.emit(EV.TIME_CHANGE, {
    minute: appState.minute,
    day: appState.day,
    playing: appState.playing,
    source,
  });
}

export function togglePlay(force = null) {
  const target = force === null ? !appState.playing : Boolean(force);
  const maxMin = totalRuntime();
  if (target && appState.minute >= maxMin - 0.05) {
    appState.minute = 0.0;
    appState.day = minuteToDay(0.0, appState.world);
    emitWarPhaseIfChanged(appState.day);
  }
  appState.playing = target;
  if (appState.playing) {
    startPlaybackLoop();
  } else {
    stopPlaybackLoop();
  }
  bus.emit(EV.PLAY_TOGGLE, { playing: appState.playing });
  bus.emit(EV.TIME_CHANGE, {
    minute: appState.minute,
    day: appState.day,
    playing: appState.playing,
    source: "playback",
  });
}

export function setSpeed(newSpeed) {
  const spd = Number(newSpeed) || SPEED_PRESETS[0];
  appState.speed = spd;
  bus.emit(EV.SPEED_CHANGE, { speed: spd });
}

export function stepEvent(delta) {
  const evs = appState.world?.events;
  if (!evs || evs.length === 0) return;
  let target = appState.minute;
  if (delta < 0) {
    target = 0.0;
    for (const ev of evs) {
      if (ev.minute < appState.minute - 0.5) target = ev.minute;
    }
  } else {
    target = evs[evs.length - 1].minute;
    for (const ev of evs) {
      if (ev.minute > appState.minute + 0.5) {
        target = ev.minute;
        break;
      }
    }
  }
  setMinute(target, "event", true);
}

/** Film-Modus: Die Kamera folgt der Gruppe, die gerade im Bild ist (film_scenes.js). */
export function toggleFilmMode() {
  const on = !(appState.followActive && appState.followTarget === "film");
  cutScene();
  appState.followTarget = on ? "film" : "auto";
  appState.followActive = on;
  bus.emit(EV.FOLLOW_CHANGE, { active: on, target: appState.followTarget, reason: "film" });
  if (on && !appState.playing) togglePlay(true);
}

export function jumpToGroup(direction) {
  cutScene();
  setMinute(switchMinute(direction), "event");
}

export function jumpToFilm(filmIndex) {
  const films = appState.world?.films;
  if (!films || filmIndex < 0 || filmIndex >= films.length) return;
  let off = 0;
  for (let i = 0; i < filmIndex; i++) off += Number(films[i].runtime) || 0;
  setMinute(off, "film", true);
}

function startPlaybackLoop() {
  if (rafId !== null) return;
  lastTs = performance.now();
  pace = paceAt(appState.minute);
  rafId = requestAnimationFrame(playbackLoop);
}

function stopPlaybackLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function playbackLoop(ts) {
  rafId = null;
  if (!appState.playing) return;

  const live = appState.speed <= 1; // Echtzeit neben dem Film: nichts überspringen, auch nicht nach einer Pause im Hintergrund
  const dt = Math.min(live ? Infinity : MAX_FRAME, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;

  if (appState.world && !scrubbing) {
    const maxMin = totalRuntime();
    pace = live ? 1 : pace + (paceAt(appState.minute) - pace) * Math.min(1, dt * 3); // ohne Sprung in die nächste Strecke
    const rate = (appState.speed / 60.0) * pace;
    let next = live ? toMap(toFilm(appState.minute) + rate * dt) : appState.minute + Math.min(rate, shotPace(), scenePace(appState.minute, ts, flightLanding())) * dt;
    let reachedEnd = false;
    if (next >= maxMin) {
      next = maxMin;
      appState.playing = false;
      reachedEnd = true;
    }
    appState.minute = next;
    appState.day = minuteToDay(next, appState.world);
    emitWarPhaseIfChanged(appState.day);
    bus.emit(EV.TIME_CHANGE, {
      minute: appState.minute,
      day: appState.day,
      playing: appState.playing,
      source: "playback",
    });
    if (reachedEnd) {
      bus.emit(EV.PLAY_TOGGLE, { playing: false });
      return;
    }
  }

  if (appState.playing) {
    rafId = requestAnimationFrame(playbackLoop);
  }
}

function renderTimelineTrack() {
  const world = appState.world;
  if (!world) return;
  const total = totalRuntime();
  const lang = appState.lang;

  const segWrap = document.getElementById("tl-segments");
  const filmRow = document.getElementById("tl-film-row");
  const dotsWrap = document.getElementById("tl-event-dots");
  if (!segWrap || !filmRow || !dotsWrap) return;

  segWrap.innerHTML = "";
  filmRow.innerHTML = "";

  let off = 0;
  (world.films || []).forEach((f, idx) => {
    const wPct = (f.runtime / total) * 100;
    const col = FILM_COLORS[f.name_en] || "#c9963b";

    const seg = document.createElement("div");
    seg.className = "tl-seg";
    seg.style.width = `${wPct}%`;
    seg.style.setProperty("--film-col", col);
    seg.innerHTML = `<div class="tl-seg-fill" data-film-idx="${idx}"></div>`;
    segWrap.appendChild(seg);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tl-film-btn";
    btn.dataset.filmIdx = String(idx);
    btn.style.width = `${wPct}%`;
    const shortTxt = lang === "en" ? (f.short_en || f.name_en) : (f.short_de || f.name_de);
    btn.innerHTML = `<span class="tl-film-pill" style="--film-col:${col}">${shortTxt}</span>`;
    btn.title = lang === "en" ? f.name_en : f.name_de;
    btn.addEventListener("click", () => jumpToFilm(idx));
    filmRow.appendChild(btn);

    off += f.runtime;
  });

  dotsWrap.innerHTML = "";
  (world.events || []).forEach((ev, idx) => {
    const pct = (ev.minute / total) * 100;
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "tl-ev-dot";
    dot.dataset.evIdx = String(idx);
    dot.style.left = `${pct}%`;
    const evData = ev[lang] || ev.de || ev.en || {};
    dot.setAttribute("aria-label", `${evData.date || ""} ${evData.title || ""}`.trim());
    dot.addEventListener("pointerenter", () => showPreviewTip(pct, evData.date || "", evData.title || ""));
    dot.addEventListener("pointerleave", hidePreviewTip);
    dot.addEventListener("click", (e) => {
      e.stopPropagation();
      setMinute(ev.minute, "event", true);
    });
    dotsWrap.appendChild(dot);
  });
}

function showPreviewTip(pct, dateStr, titleStr) {
  const tip = document.getElementById("tl-preview-tip");
  if (!tip) return;
  clearTimeout(scrubTooltipTimer);
  tip.innerHTML = `<span class="tl-tip-date">${dateStr}</span><span class="tl-tip-title">${titleStr}</span>`;
  tip.style.left = `${Math.max(8, Math.min(92, pct))}%`;
  tip.classList.remove("hidden");
}

function hidePreviewTip(delay = 0) {
  const tip = document.getElementById("tl-preview-tip");
  if (!tip) return;
  clearTimeout(scrubTooltipTimer);
  if (delay > 0) {
    scrubTooltipTimer = setTimeout(() => tip.classList.add("hidden"), delay);
  } else {
    tip.classList.add("hidden");
  }
}

function renderSpeedButtons() {
  const wrap = document.getElementById("tl-speeds");
  if (!wrap) return;
  wrap.innerHTML = "";
  for (const spd of SPEED_PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tl-speed-btn${Math.abs(appState.speed - spd) < 0.5 ? " active" : ""}`;
    btn.dataset.speed = String(spd);
    btn.textContent = spd === SHOW_SPEED ? "Show" : `${spd}×`;
    if (spd === SHOW_SPEED) btn.title = `${spd}×`;
    if (spd === 1) btn.title = t("speed_live", appState.lang);
    btn.setAttribute("aria-pressed", String(Math.abs(appState.speed - spd) < 0.5));
    btn.addEventListener("click", () => setSpeed(spd));
    wrap.appendChild(btn);
  }
}

function syncTimelineUI() {
  const world = appState.world;
  if (!world) return;
  const total = totalRuntime();
  const min = appState.minute;
  const day = appState.day;
  const lang = appState.lang;
  const pct = Math.max(0, Math.min(100, (min / total) * 100));
  const sp = splitMinute(min, world);
  const ev = currentEvent(min, world);
  const prologue = isPrologueMinute(min, world);

  const playhead = document.getElementById("tl-playhead");
  if (playhead) playhead.style.left = `${pct}%`;

  let off = 0;
  document.querySelectorAll(".tl-seg-fill").forEach((el, idx) => {
    const f = world.films[idx];
    if (!f) return;
    const frac = Math.max(0, Math.min(1, (min - off) / Math.max(1, f.runtime)));
    el.style.width = `${frac * 100}%`;
    off += f.runtime;
  });

  document.querySelectorAll(".tl-film-pill").forEach((el, idx) => {
    el.classList.toggle("active", idx === sp.index);
  });

  document.querySelectorAll(".tl-ev-dot").forEach((dot, idx) => {
    const evD = world.events[idx];
    if (!evD) return;
    dot.classList.toggle("passed", evD.minute <= min + 0.01);
    dot.classList.toggle("current", !prologue && ev && evD.idx === ev.idx);
  });

  const btnPlay = document.getElementById("btn-play");
  // Nur bei echtem Wechsel neu zeichnen: Wird das Symbol in jedem Bild ersetzt, verliert der Browser zwischen
  // Drücken und Loslassen das Ziel und die Pause-Taste reagiert nicht.
  const playKey = `${appState.playing}|${lang}`;
  if (btnPlay && btnPlay.dataset.state !== playKey) {
    btnPlay.dataset.state = playKey;
    btnPlay.classList.toggle("is-playing", appState.playing);
    btnPlay.setAttribute("aria-pressed", String(appState.playing));
    btnPlay.setAttribute("aria-label", t("play_pause", lang));
    btnPlay.innerHTML = appState.playing
      ? `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>`
      : `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 7 5.2z" fill="currentColor"/></svg>`;
  }

  const tcEl = document.getElementById("tl-timecode");
  if (tcEl) tcEl.textContent = `${formatTimecode(toFilm(min))} / ${formatTimecode(total)}`;

  const dayEl = document.getElementById("tl-day-label");
  if (dayEl) {
    dayEl.textContent = prologue
      ? t("prologue_date", lang)
      : `${dayToDateStr(day, lang)} · ${t("day_prefix", lang)} ${Math.max(0, Math.round(day))}`;
  }
}

function wireScrubbing() {
  const track = document.getElementById("tl-track");
  if (!track) return;

  const scrubAt = (clientX, showTip = true) => {
    const rect = track.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    const nextMin = frac * totalRuntime();
    setMinute(nextMin, "scrub", false);
    if (showTip && appState.world) {
      const prologue = isPrologueMinute(nextMin, appState.world);
      const ev = currentEvent(nextMin, appState.world);
      const evLang = ev ? (ev[appState.lang] || ev.de || ev.en || {}) : {};
      const dateStr = prologue ? t("prologue_date", appState.lang) : dayToDateStr(appState.day, appState.lang);
      const titleStr = prologue ? t("prologue_title", appState.lang) : (pickLocalized(evLang.title, appState.lang) || "");
      showPreviewTip(frac * 100, dateStr, titleStr);
    }
  };

  track.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".tl-ev-dot")) return;
    scrubbing = true;
    track.classList.add("is-scrubbing");
    track.setPointerCapture(e.pointerId);
    scrubAt(e.clientX, true);
  });

  track.addEventListener("pointermove", (e) => {
    if (scrubbing) {
      scrubAt(e.clientX, true);
    } else if (e.pointerType === "mouse" && appState.world) {
      const rect = track.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const hoverMin = frac * totalRuntime();
      const hoverDay = minuteToDay(hoverMin, appState.world);
      const prologue = isPrologueMinute(hoverMin, appState.world);
      const dateStr = prologue ? t("prologue_date", appState.lang) : dayToDateStr(hoverDay, appState.lang);
      showPreviewTip(frac * 100, dateStr, formatTimecode(toFilm(hoverMin)));
    }
  });

  const endScrub = () => {
    if (!scrubbing) return;
    scrubbing = false;
    track.classList.remove("is-scrubbing");
    hidePreviewTip(350);
  };

  track.addEventListener("pointerup", endScrub);
  track.addEventListener("pointercancel", endScrub);
  track.addEventListener("pointerleave", () => {
    if (!scrubbing) hidePreviewTip();
  });
}

function wireKeyboard() {
  window.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key;
    const lower = key.toLowerCase();

    if (e.code === "Space") {
      e.preventDefault();
      togglePlay();
    } else if (key === "ArrowLeft") {
      e.preventDefault();
      setMinute(toMap(toFilm(appState.minute) - (e.shiftKey ? 10 : 2)), "keyboard", true);
    } else if (key === "ArrowRight") {
      e.preventDefault();
      setMinute(toMap(toFilm(appState.minute) + (e.shiftKey ? 10 : 2)), "keyboard", true);
    } else if (key === "1" || key === "2" || key === "3") {
      jumpToFilm(Number(key) - 1);
    } else if (key === "0") {
      appState.followActive = false;
      bus.emit(EV.FOLLOW_CHANGE, { active: false, target: appState.followTarget, reason: "shortcut" });
    } else if (key === "+" || key === "=") {
      e.preventDefault();
      bus.emit(EV.CAMERA_CMD, { action: "zoomBy", factor: 1.32 });
    } else if (key === "-" || key === "_") {
      e.preventDefault();
      bus.emit(EV.CAMERA_CMD, { action: "zoomBy", factor: 1 / 1.32 });
    } else if (lower === "r") {
      bus.emit(EV.CAMERA_CMD, { action: "reset" });
    } else if (lower === "f") {
      appState.followActive = !appState.followActive;
      bus.emit(EV.FOLLOW_CHANGE, { active: appState.followActive, target: appState.followTarget, reason: "shortcut" });
    } else if (lower === "k") {
      toggleFilmMode();
    } else if (lower === "t") {
      e.preventDefault();
      openTimecode();
    } else if (lower === "l") {
      appState.lang = appState.lang === "de" ? "en" : "de";
      bus.emit(EV.LANG_CHANGE, { lang: appState.lang });
    } else if (lower === "s") {
      const idx = STYLE_ORDER.indexOf(appState.style);
      appState.style = STYLE_ORDER[(idx + 1) % STYLE_ORDER.length];
      bus.emit(EV.STYLE_CHANGE, { style: appState.style });
    } else if (lower === "h") {
      window.dispatchEvent(new CustomEvent("lotr:zen-toggle", { detail: { force: null } }));
    } else if (key === "?") {
      const modal = document.getElementById("shortcuts-modal");
      if (modal) {
        modal.classList.toggle("hidden");
      }
    } else if (key === "Escape") {
      const modal = document.getElementById("shortcuts-modal");
      const popover = document.getElementById("layers-popover");
      if (modal && !modal.classList.contains("hidden")) {
        modal.classList.add("hidden");
      } else if (popover && !popover.classList.contains("hidden")) {
        popover.classList.add("hidden");
        document.getElementById("btn-layers")?.setAttribute("aria-expanded", "false");
      } else if (document.body.classList.contains("zen-mode")) {
        window.dispatchEvent(new CustomEvent("lotr:zen-toggle", { detail: { force: false } }));
      } else if (appState.selectedFeature) {
        appState.selectedFeature = null;
        bus.emit(EV.SELECT_FEATURE, { kind: null, data: null, lngLat: null });
      }
    }
  });
}

export function initTimeline() {
  if (initialized) return;
  initialized = true;

  document.getElementById("btn-play")?.addEventListener("click", () => togglePlay());
  document.getElementById("btn-prev-event")?.addEventListener("click", () => stepEvent(-1));
  document.getElementById("btn-next-event")?.addEventListener("click", () => stepEvent(1));

  document.getElementById("btn-film")?.addEventListener("click", toggleFilmMode);
  document.getElementById("film-prev")?.addEventListener("click", () => jumpToGroup(-1));
  document.getElementById("film-next")?.addEventListener("click", () => jumpToGroup(1));

  renderSpeedButtons();
  wireScrubbing();
  wireKeyboard();

  bus.on(EV.WORLD_READY, ({ world }) => {
    appState.day = minuteToDay(appState.minute, world);
    const { phaseIndex, phase } = resolveWarPhase(appState.day, world);
    appState.warPhaseIndex = phaseIndex;
    renderTimelineTrack();
    renderSpeedButtons();
    syncTimelineUI();
    if (phase) bus.emit(EV.WAR_PHASE_CHANGE, { phaseIndex, phase });
  });

  bus.on(EV.TIME_CHANGE, syncTimelineUI);
  bus.on(EV.PLAY_TOGGLE, syncTimelineUI);

  bus.on(EV.SPEED_CHANGE, () => {
    document.querySelectorAll(".tl-speed-btn").forEach((btn) => {
      const active = Math.abs(Number(btn.dataset.speed) - appState.speed) < 0.5;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  });

  bus.on(EV.LANG_CHANGE, () => {
    renderTimelineTrack();
    syncTimelineUI();
  });

  if (appState.world) {
    renderTimelineTrack();
    syncTimelineUI();
  }

  if (appState.playing) {
    startPlaybackLoop();
  }
}
