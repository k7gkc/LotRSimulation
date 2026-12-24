/**
 * Folio-HUD Steuerung: Top-Bar, Seitenleiste / iPad-Drawer / Portrait-Bottom-Sheet,
 * Legende, Weitere Wege, Follow-Along, Touch-Infokarte, Maßstab & Ebenen-Popover.
 */

import { bus, appState, EV } from "./bus.js";
import { cssPxPerDataUnit } from "./proj.js";
import { TOKEN_OF, tokenOf, tokenSvg } from "./map_tokens.js";
import { filmScene } from "./film_scenes.js";
import { initTimecode } from "./timecode.js";
import { currentEvent, splitMinute, stepEvent } from "./timeline.js";
import {
  t,
  STYLE_ORDER,
  FILM_COLORS,
  dayToDateStr,
  isPrologueMinute,
  formatTimecode,
  getZoomTier,
  getStyleLabel,
  getLayerDefs,
  getTrackDisplayLabel,
  getOtherPathDisplay,
  getWarPhaseLabel,
  getFactionLabel,
  getTerrainLabel,
  getCultureLabel,
  pickLocalized,
} from "./i18n.js";

const AUTO_EVENT_FOCUS = Object.freeze({
  12: "Pippin",
  13: "Aragorn, Legolas & Gimli",
  14: "Aragorn, Legolas & Gimli",
  15: "Aragorn, Legolas & Gimli",
  16: "Aragorn, Legolas & Gimli",
  17: "Frodo & Sam",
  18: "Aragorn, Legolas & Gimli",
  19: "Gandalf the White",
  20: "Frodo & Sam",
  21: "Aragorn, Legolas & Gimli",
  22: "Frodo & Sam",
  23: "Aragorn, Legolas & Gimli",
});

const NICE_LEAGUES = [1, 2, 5, 10, 20, 40, 80, 150, 300, 600];
const DATA_PX_PER_LEAGUE = 6.2;

let initialized = false;
let panHintTimer = null;
let currentWarPhase = null;
let drawerOpen = false;
let sheetExpanded = false;
let desktopCollapsed = false;

function rgb(c, a = 1) {
  if (!Array.isArray(c) || c.length < 3) return `rgba(180,150,96,${a})`;
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function trackBounds(track) {
  const kfs = track?.keyframes;
  if (!Array.isArray(kfs) || kfs.length === 0) return [0, 0];
  return [Number(kfs[0][0]), Number(kfs[kfs.length - 1][0])];
}

function otherBounds(path) {
  const kfs = path?.keyframes;
  if (!Array.isArray(kfs) || kfs.length === 0) return [0, 0];
  let minD = Infinity;
  let maxD = -Infinity;
  for (const k of kfs) {
    const d = Number(k.day);
    if (d < minD) minD = d;
    if (d > maxD) maxD = d;
  }
  return [minD, maxD];
}

function otherEffectiveDay(path, day, minute) {
  const pre = (path?.keyframes || [])
    .filter((k) => k.film_minute != null)
    .map((k) => [Number(k.film_minute), Number(k.day)])
    .sort((a, b) => a[0] - b[0]);
  if (pre.length >= 2 && day <= 0.0) {
    if (minute < pre[0][0]) return pre[0][1] - 1;
    if (minute <= pre[pre.length - 1][0]) {
      for (let i = 0; i < pre.length - 1; i++) {
        const [ma, da] = pre[i];
        const [mb, db] = pre[i + 1];
        if (minute >= ma && minute <= mb) {
          return da + (db - da) * ((minute - ma) / Math.max(1e-6, mb - ma));
        }
      }
      return pre[pre.length - 1][1];
    }
  }
  return day;
}

function followTargetList() {
  const world = appState.world;
  if (!world) return ["auto"];
  const tracks = (world.tracks || []).map((tr) => tr.name);
  const others = (world.other_paths?.paths || []).map((p) => `other:${p.id}`);
  return ["auto", "film", ...tracks, ...others];
}

const PLACE_NAMES = { Lothlorien: "Lothlórien" };

function resolveFollowMeta(day, minute) {
  const world = appState.world;
  const lang = appState.lang;
  const scene = appState.followTarget === "film" ? filmScene(minute) : null;
  const target = appState.followTarget === "film" ? scene?.who || "auto" : appState.followTarget || "auto";

  if (!world) {
    return { label: t("follow_auto", lang), color: [214, 178, 103], trackName: null };
  }

  if (target === "auto") {
    if (isPrologueMinute(minute, world)) {
      if (minute >= 18.0) {
        const br = (world.other_paths?.paths || []).find((p) => p.id === "black_riders");
        if (br) {
          const d = getOtherPathDisplay(br, day, lang);
          return { label: d.name, color: d.color, trackName: null };
        }
      }
      return { label: lang === "en" ? "Hobbiton" : "Hobbingen", color: [204, 162, 82], trackName: null };
    }
    if (day < 156.0 && world.tracks?.[0]) {
      const t0 = world.tracks[0];
      return { label: getTrackDisplayLabel(t0, day, lang), color: t0.color, trackName: t0.name };
    }
    const ev = currentEvent(minute, world);
    let tName = (ev && AUTO_EVENT_FOCUS[ev.idx]) || "Frodo & Sam";
    if (ev?.idx === 12 && day >= 160.0) tName = "Aragorn, Legolas & Gimli";
    const tr = (world.tracks || []).find((x) => x.name === tName) || world.tracks?.[1] || world.tracks?.[0];
    return tr
      ? { label: getTrackDisplayLabel(tr, day, lang), color: tr.color, trackName: tr.name }
      : { label: t("follow_auto", lang), color: [204, 162, 82], trackName: null };
  }

  if (target.startsWith("place:")) {
    const key = target.slice(6), city = (world.cities || []).find((c) => c.name_en === key || c.name_en === PLACE_NAMES[key]);
    return { label: city ? (lang === "en" ? city.name_en : city.name_de) : key, color: [204, 162, 82], trackName: null };
  }

  if (target.startsWith("other:")) {
    const pid = target.slice(6);
    const p = (world.other_paths?.paths || []).find((x) => x.id === pid);
    if (p) {
      const d = getOtherPathDisplay(p, day, lang);
      return { label: d.name, color: d.color, trackName: null };
    }
  }

  const tr = (world.tracks || []).find((x) => x.name === target);
  if (tr) {
    return { label: getTrackDisplayLabel(tr, day, lang), color: tr.color, trackName: tr.name };
  }

  return { label: t("follow_auto", lang), color: [204, 162, 82], trackName: null };
}

let wakeLock = null;

/** Hält den Bildschirm wach, solange der Film-Modus läuft (geht nur über https oder localhost). */
async function keepAwake(on) {
  if (!on) {
    wakeLock?.release?.().catch(() => {});
    wakeLock = null;
  } else if (!wakeLock && navigator.wakeLock && document.visibilityState === "visible") {
    const lock = wakeLock = { release: async () => {} }; // Platzhalter, damit nur eine Anfrage läuft
    try {
      const got = await navigator.wakeLock.request("screen");
      if (wakeLock !== lock) return void got.release();
      wakeLock = got;
      got.addEventListener("release", () => { if (wakeLock === got) wakeLock = null; });
    } catch { /* etwa im Stromsparmodus: dann eben ohne */ }
  }
}

function syncFilmMode(minute, meta) {
  const on = appState.followActive && appState.followTarget === "film", scene = on ? filmScene(minute) : null;
  const btn = document.getElementById("btn-film"), chip = document.getElementById("film-chip");
  btn?.classList.toggle("active", on);
  btn?.setAttribute("aria-pressed", String(on));
  chip?.classList.toggle("hidden", !scene);
  document.body.classList.toggle("film-on", Boolean(scene));
  keepAwake(appState.playing && (on || appState.speed <= 1)); // neben dem Film nicht einschlafen
  if (!scene) return;
  const put = (id, text) => { const el = document.getElementById(id); if (el && el.textContent !== text) el.textContent = text; };
  put("film-who", meta.label);
  put("film-what", scene[appState.lang] || scene.de);
  document.getElementById("film-dot").style.backgroundColor = rgb(meta.color);
}

function setFollow(active, target = null, reason = "hud") {
  if (target !== null) appState.followTarget = target;
  appState.followActive = Boolean(active);
  bus.emit(EV.FOLLOW_CHANGE, {
    active: appState.followActive,
    target: appState.followTarget,
    reason,
  });
}

function applyStaticLabels() {
  const lang = appState.lang;
  document.documentElement.lang = lang;

  const setText = (id, key) => {
    const el = document.getElementById(id);
    if (el) el.textContent = t(key, lang);
  };

  setText("brand-title", "app_title");
  setText("brand-subtitle", "app_subtitle");
  setText("lbl-layers", "layers_btn");
  setText("sec-event-title", "sec_event");
  setText("sec-follow-title", "sec_follow");
  setText("sec-legend-title", "sec_legend");
  setText("sec-legend-hint", "sec_legend_hint");
  setText("legend-lines", "legend_lines");
  setText("sec-other-title", "sec_other");
  setText("sec-zoom-title", "sec_zoom");
  setText("btn-zoom-reset", "zoom_reset");
  setText("btn-zoom-world", "zoom_world");
  setText("pill-zoom-reset", "zoom_reset");
  setText("pill-zoom-world", "zoom_world");
  setText("tl-speed-lbl", "speed_label");
  setText("drawer-tab-label", "drawer_toggle");
  setText("follow-pan-hint", "follow_pan_hint");
  setText("btn-film", "film_mode");
  document.getElementById("btn-film")?.setAttribute("title", t("film_mode_title", lang));
  for (const [id, key] of [["film-prev", "film_prev"], ["film-next", "film_next"]]) {
    document.getElementById(id)?.setAttribute("aria-label", t(key, lang));
    document.getElementById(id)?.setAttribute("title", t(key, lang));
  }
  setText("lbl-zen-exit", "zen_exit");

  const btnLang = document.getElementById("btn-lang");
  if (btnLang) {
    btnLang.textContent = lang.toUpperCase();
    btnLang.title = t("lang_title", lang);
  }
  document.getElementById("btn-layers")?.setAttribute("title", t("layers_title", lang));
  document.getElementById("btn-help")?.setAttribute("title", t("help_btn_title", lang));
  const btnZen = document.getElementById("btn-zen");
  if (btnZen) {
    btnZen.title = t("zen_enter", lang);
    btnZen.setAttribute("aria-label", t("zen_enter", lang));
  }
  const btnZenExit = document.getElementById("btn-zen-exit");
  if (btnZenExit) {
    btnZenExit.title = t("zen_exit", lang);
    btnZenExit.setAttribute("aria-label", t("zen_exit", lang));
  }
  document.getElementById("btn-follow-toggle")?.setAttribute("title", t("follow_toggle_title", lang));
  document.getElementById("btn-follow-prev")?.setAttribute("aria-label", t("follow_prev", lang));
  document.getElementById("btn-follow-next")?.setAttribute("aria-label", t("follow_next", lang));
  document.getElementById("btn-zoom-in")?.setAttribute("title", t("zoom_in", lang));
  document.getElementById("btn-zoom-out")?.setAttribute("title", t("zoom_out", lang));
  document.getElementById("btn-zoom-reset")?.setAttribute("title", t("zoom_reset_title", lang));
  document.getElementById("btn-zoom-world")?.setAttribute("title", t("zoom_world_title", lang));
  document.getElementById("pill-zoom-in")?.setAttribute("title", t("zoom_in", lang));
  document.getElementById("pill-zoom-out")?.setAttribute("title", t("zoom_out", lang));
  document.getElementById("pill-zoom-reset")?.setAttribute("title", t("zoom_reset_title", lang));
  document.getElementById("pill-zoom-world")?.setAttribute("title", t("zoom_world_title", lang));
  document.getElementById("btn-ev-prev")?.setAttribute("aria-label", t("prev_event", lang));
  document.getElementById("btn-ev-next")?.setAttribute("aria-label", t("next_event", lang));
  document.getElementById("btn-prev-event")?.setAttribute("aria-label", t("prev_event", lang));
  document.getElementById("btn-next-event")?.setAttribute("aria-label", t("next_event", lang));
  document.getElementById("info-close")?.setAttribute("aria-label", t("close", lang));

  document.querySelectorAll(".style-seg-btn").forEach((btn) => {
    const s = btn.dataset.style;
    btn.textContent = getStyleLabel(s, lang);
    btn.setAttribute("aria-pressed", String(s === appState.style));
    btn.classList.toggle("active", s === appState.style);
  });

  renderLayersPopover();
  renderShortcutsModal();
}

function renderLayersPopover() {
  const list = document.getElementById("layers-list");
  if (!list) return;
  const lang = appState.lang;
  list.innerHTML = "";

  for (const def of getLayerDefs(lang)) {
    const on = Boolean(appState.layers[def.key]);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `layer-row${on ? " on" : ""}`;
    btn.dataset.layer = def.key;
    btn.setAttribute("aria-pressed", String(on));
    btn.innerHTML = `
      <span class="layer-check" aria-hidden="true">${on ? "✓" : ""}</span>
      <span class="layer-name">${escapeHtml(def.label)}</span>
    `;
    btn.addEventListener("click", () => {
      const next = !appState.layers[def.key];
      appState.layers[def.key] = next;
      bus.emit(EV.LAYER_CHANGE, { key: def.key, visible: next, layers: { ...appState.layers } });
      renderLayersPopover();
    });
    list.appendChild(btn);
  }
}

function renderShortcutsModal() {
  const titleEl = document.getElementById("shortcuts-title");
  const closeHint = document.getElementById("shortcuts-close-hint");
  const body = document.getElementById("shortcuts-body");
  if (!body) return;
  const lang = appState.lang;

  if (titleEl) titleEl.textContent = t("help_title", lang);
  if (closeHint) closeHint.textContent = t("help_close", lang);

  const playbackRows = [
    ["Space", t("sc_space", lang)],
    ["← / →", t("sc_arrows", lang)],
    ["1 / 2 / 3", t("sc_films", lang)],
    ["F", t("sc_follow", lang)],
    ["K", t("sc_film", lang)],
    ["T", t("sc_timecode", lang)],
    ["0", t("sc_unfollow", lang)],
  ];
  const viewRows = [
    ["+ / −", t("sc_zoom", lang)],
    ["R", t("sc_reset", lang)],
    ["S", t("sc_style", lang)],
    ["L", t("sc_lang", lang)],
    ["H", t("sc_zen", lang)],
    ["?", t("sc_help", lang)],
    ["Esc", t("sc_esc", lang)],
  ];

  const renderSec = (heading, rows) => `
    <div class="sc-section">
      <div class="sc-heading">${escapeHtml(heading)}</div>
      <div class="sc-grid">
        ${rows.map(([k, desc]) => `<div class="sc-item"><kbd>${escapeHtml(k)}</kbd><span>${escapeHtml(desc)}</span></div>`).join("")}
      </div>
    </div>
  `;

  body.innerHTML =
    renderSec(t("sc_sec_playback", lang), playbackRows) +
    renderSec(t("sc_sec_view", lang), viewRows);
}

function buildLegendAndOtherLists() {
  const world = appState.world;
  if (!world) return;

  const legWrap = document.getElementById("legend-list");
  if (legWrap) {
    legWrap.innerHTML = "";
    for (const tr of world.tracks || []) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "leg-row";
      btn.dataset.track = tr.name;
      btn.innerHTML = `
        <span class="leg-seal" style="--seal-col:${rgb(tr.color)}"></span>
        <span class="leg-info">
          <span class="leg-name"></span>
          <span class="leg-sub"></span>
        </span>
        <span class="leg-follow-mark" aria-hidden="true"></span>
      `;
      btn.addEventListener("click", () => {
        if (appState.followActive && appState.followTarget === tr.name) {
          setFollow(false, tr.name, "legend");
        } else {
          if (!appState.layers.fellowship) {
            appState.layers.fellowship = true;
            bus.emit(EV.LAYER_CHANGE, { key: "fellowship", visible: true, layers: { ...appState.layers } });
          }
          setFollow(true, tr.name, "legend");
        }
      });
      legWrap.appendChild(btn);
    }
  }

  const othWrap = document.getElementById("other-list");
  if (othWrap) {
    othWrap.innerHTML = "";
    for (const p of world.other_paths?.paths || []) {
      if (!(p.id in appState.otherEnabled)) appState.otherEnabled[p.id] = true;
      const row = document.createElement("div");
      row.className = "other-row";
      row.dataset.pid = p.id;
      row.innerHTML = `
        <button type="button" class="other-toggle" data-pid="${escapeHtml(p.id)}" aria-label="${escapeHtml(t("other_toggle_show", appState.lang))}">
          <span class="other-check" aria-hidden="true"></span>
        </button>
        <button type="button" class="other-focus" data-pid="${escapeHtml(p.id)}" title="${escapeHtml(t("other_focus_title", appState.lang))}">
          <span class="other-icon">${tokenSvg(TOKEN_OF[p.id], 16)}</span>
          <span class="other-dot" style="background:${rgb(p.color)}"></span>
          <span class="other-name"></span>
        </button>
      `;

      row.querySelector(".other-toggle").addEventListener("click", (e) => {
        e.stopPropagation();
        const next = !appState.otherEnabled[p.id];
        appState.otherEnabled[p.id] = next;
        if (next && !appState.layers.other_paths) {
          appState.layers.other_paths = true;
          bus.emit(EV.LAYER_CHANGE, { key: "other_paths", visible: true, layers: { ...appState.layers } });
        }
        bus.emit(EV.OTHER_PATH_CHANGE, { id: p.id, enabled: next, otherEnabled: { ...appState.otherEnabled } });
        updateDynamicHUD();
      });

      row.querySelector(".other-focus").addEventListener("click", () => {
        if (!appState.layers.other_paths) {
          appState.layers.other_paths = true;
          bus.emit(EV.LAYER_CHANGE, { key: "other_paths", visible: true, layers: { ...appState.layers } });
        }
        if (!appState.otherEnabled[p.id]) {
          appState.otherEnabled[p.id] = true;
          bus.emit(EV.OTHER_PATH_CHANGE, { id: p.id, enabled: true, otherEnabled: { ...appState.otherEnabled } });
        }
        const target = `other:${p.id}`;
        if (appState.followActive && appState.followTarget === target) {
          setFollow(false, target, "other");
        } else {
          setFollow(true, target, "other");
        }
      });

      othWrap.appendChild(row);
    }
  }
}

function updateScaleBar() {
  const line = document.getElementById("scale-line");
  const leaguesEl = document.getElementById("scale-leagues");
  const milesEl = document.getElementById("scale-miles");
  if (!line || !leaguesEl || !milesEl) return;

  const pxPerData = cssPxPerDataUnit(appState.mapZoom);
  const pxPerLeague = DATA_PX_PER_LEAGUE * pxPerData;
  let pick = 40;
  for (const n of NICE_LEAGUES) {
    const w = n * pxPerLeague;
    if (w >= 64 && w <= 168) {
      pick = n;
      break;
    }
    if (w < 64) pick = n;
  }
  const wPx = Math.max(52, Math.min(184, Math.round(pick * pxPerLeague)));
  line.style.width = `${wPx}px`;
  leaguesEl.textContent = `${pick} ${t("scale_leagues", appState.lang)}`;
  milesEl.textContent = `${pick * 3} ${t("scale_miles", appState.lang)}`;
}

function updateZoomReadout() {
  const k = Number(appState.kZoom) || 1.0;
  const tier = getZoomTier(k, appState.lang);
  const tierWord = appState.lang === "en" ? "Tier" : "Stufe";
  const readout = document.getElementById("zoom-readout");
  if (readout) {
    readout.textContent = `${k.toFixed(1)}× · ${tier.label}`;
  }
  const tierBadge = document.getElementById("zoom-tier-badge");
  if (tierBadge) {
    tierBadge.textContent = `${tierWord} ${tier.level}`;
  }
  const pillReadout = document.getElementById("pill-zoom-readout");
  if (pillReadout) {
    pillReadout.textContent = `${k.toFixed(1)}× · ${tier.label} (${tierWord} ${tier.level})`;
  }
  updateScaleBar();
}

function updateDynamicHUD() {
  const world = appState.world;
  const lang = appState.lang;
  const min = appState.minute;
  const day = appState.day;
  const prologue = world ? isPrologueMinute(min, world) : true;
  const dateStr = prologue ? t("prologue_date", lang) : dayToDateStr(day, lang);

  // Top-bar live date & status badge
  const topDate = document.getElementById("top-date");
  if (topDate) topDate.textContent = dateStr;

  const statusBadge = document.getElementById("top-phase-badge");
  if (statusBadge) {
    const phaseTxt = prologue
      ? t("status_prologue", lang)
      : (getWarPhaseLabel(currentWarPhase, lang) || t("status_war", lang));
    statusBadge.textContent = phaseTxt;
    statusBadge.classList.toggle("is-prologue", prologue);
  }

  if (!world) return;

  const ev = currentEvent(min, world);
  const evLang = ev ? (ev[lang] || ev.de || ev.en || {}) : {};
  const sp = splitMinute(min, world);
  const evTitle = prologue ? t("prologue_title", lang) : (pickLocalized(evLang.title, lang) || "");
  const evText = prologue ? t("prologue_text", lang) : (pickLocalized(evLang.text, lang) || "");
  const evCounter = `${prologue ? 0 : (ev ? ev.idx + 1 : 0)} / ${(world.events || []).length}`;
  const filmCol = FILM_COLORS[sp.film.name_en] || "#c9963b";

  // Sheet peek summary (for portrait < 768px)
  const peekDate = document.getElementById("sheet-peek-date");
  const peekTitle = document.getElementById("sheet-peek-title");
  if (peekDate) peekDate.textContent = dateStr;
  if (peekTitle) peekTitle.textContent = evTitle;

  // Event panel
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  set("ev-counter", evCounter);
  set("ev-date", dateStr);
  set("ev-title", evTitle);
  set("ev-text", evText);
  set("ev-tc", `${formatTimecode(sp.tif)} / ${formatTimecode(sp.rt)}`);

  const filmBadge = document.getElementById("ev-film-badge");
  if (filmBadge) {
    filmBadge.textContent = lang === "en" ? sp.film.name_en : sp.film.name_de;
    filmBadge.style.setProperty("--film-col", filmCol);
  }

  const progFill = document.getElementById("ev-prog-fill");
  if (progFill) {
    progFill.style.width = `${sp.pct}%`;
    progFill.style.backgroundColor = filmCol;
  }

  // Follow-Along UI
  const folMeta = resolveFollowMeta(day, min);
  const folBtn = document.getElementById("btn-follow-toggle");
  const folState = document.getElementById("follow-state-txt");
  const folTarget = document.getElementById("follow-target-name");
  const folDot = document.getElementById("follow-target-dot");
  const folPill = document.getElementById("follow-target-pill");

  if (folBtn) {
    folBtn.classList.toggle("on", appState.followActive);
    folBtn.setAttribute("aria-pressed", String(appState.followActive));
  }
  if (folState) folState.textContent = appState.followActive ? t("follow_on", lang) : t("follow_off", lang);
  if (folTarget) {
    folTarget.textContent = appState.followTarget === "auto"
      ? (appState.followActive ? `Auto · ${folMeta.label}` : t("follow_auto", lang))
      : (appState.followTarget === "film" ? `Film · ${folMeta.label}` : folMeta.label);
  }
  syncFilmMode(min, folMeta);
  if (folDot) folDot.style.backgroundColor = appState.followActive ? rgb(folMeta.color) : "";
  if (folPill) folPill.classList.toggle("on", appState.followActive);

  // Legend rows
  document.querySelectorAll(".leg-row").forEach((row) => {
    const tName = row.dataset.track;
    const tr = (world.tracks || []).find((x) => x.name === tName);
    if (!tr) return;
    const [d0, d1] = trackBounds(tr);
    const active = day >= d0 && day <= d1;
    const isFol = appState.followActive && (
      appState.followTarget === tName ||
      (["auto", "film"].includes(appState.followTarget) && folMeta.trackName === tName)
    );
    row.classList.toggle("is-dim", !active || !appState.layers.fellowship);
    row.classList.toggle("is-following", isFol);
    row.setAttribute("aria-pressed", String(isFol));

    const token = tr ? tokenOf(tr, day) : "";
    if (token && row.dataset.token !== token) {
      row.dataset.token = token;
      row.querySelector(".leg-seal").innerHTML = tokenSvg(token, 24);
    }
    const nameEl = row.querySelector(".leg-name");
    if (nameEl) nameEl.textContent = getTrackDisplayLabel(tr, day, lang);

    const subEl = row.querySelector(".leg-sub");
    if (subEl) {
      if (active) subEl.textContent = t("leg_active", lang);
      else if (day < d0) subEl.textContent = tr.before === "with Pippin" ? t("leg_with_pippin", lang) : t("leg_not_started", lang);
      else subEl.textContent = t("leg_ended", lang);
    }
  });

  // Other paths rows
  document.querySelectorAll(".other-row").forEach((row) => {
    const pid = row.dataset.pid;
    const p = (world.other_paths?.paths || []).find((x) => x.id === pid);
    if (!p) return;
    const enabled = Boolean(appState.otherEnabled[pid]) && Boolean(appState.layers.other_paths);
    const [d0, d1] = otherBounds(p);
    const ed = otherEffectiveDay(p, day, min);
    const activeNow = enabled && ed >= d0 && ed <= d1;
    const isFol = appState.followActive && appState.followTarget === `other:${pid}`;
    const disp = getOtherPathDisplay(p, day, lang);

    row.classList.toggle("is-off", !enabled);
    row.classList.toggle("is-active", activeNow);
    row.classList.toggle("is-following", isFol);

    const tog = row.querySelector(".other-toggle");
    if (tog) tog.setAttribute("aria-pressed", String(Boolean(appState.otherEnabled[pid])));
    const dot = row.querySelector(".other-dot");
    if (dot) dot.style.backgroundColor = rgb(disp.color);
    const nm = row.querySelector(".other-name");
    if (nm) nm.textContent = disp.name;
  });
}

function showPanHint() {
  const el = document.getElementById("follow-pan-hint");
  if (!el) return;
  clearTimeout(panHintTimer);
  el.classList.add("visible");
  panHintTimer = setTimeout(() => el.classList.remove("visible"), 4000);
}

function hidePanHint() {
  const el = document.getElementById("follow-pan-hint");
  if (!el) return;
  clearTimeout(panHintTimer);
  el.classList.remove("visible");
}

const CITY_KIND_LABELS = {
  de: {
    city: "Stadt",
    capital: "Hauptstadt",
    fortress: "Festung",
    castle: "Burg",
    citadel: "Zitadelle",
    tower: "Turm",
    town: "Siedlung",
    village: "Dorf",
    haven: "Hafen",
    port: "Hafenstadt",
    ruin: "Ruine",
    ruins: "Ruinen",
    landmark: "Wahrzeichen",
    poi: "Besonderer Ort",
    mine: "Mine",
    bridge: "Brücke",
    ford: "Furt",
    gate: "Tor",
    hall: "Halle",
    camp: "Lager",
    palace: "Palast",
    abbey: "Heiligtum",
    keep: "Bergfried",
    watchtower: "Wachturm",
    inn: "Gasthaus",
    pass: "Pass",
    peak: "Gipfel",
    mountain: "Berg",
    statue: "Denkmal",
  },
  en: {
    city: "City",
    capital: "Capital",
    fortress: "Fortress",
    castle: "Castle",
    citadel: "Citadel",
    tower: "Tower",
    town: "Town",
    village: "Village",
    haven: "Haven",
    port: "Port",
    ruin: "Ruin",
    ruins: "Ruins",
    landmark: "Landmark",
    poi: "Point of Interest",
    mine: "Mine",
    bridge: "Bridge",
    ford: "Ford",
    gate: "Gate",
    hall: "Hall",
    camp: "Camp",
    palace: "Palace",
    abbey: "Sanctuary",
    keep: "Keep",
    watchtower: "Watchtower",
    inn: "Inn",
    pass: "Pass",
    peak: "Peak",
    mountain: "Mountain",
    statue: "Monument",
  },
};

function formatCityKind(kind, lang = "de") {
  if (!kind) return "";
  const key = String(kind).trim().toLowerCase();
  if (!key || key === "label_only" || key === "none") return "";
  const dict = CITY_KIND_LABELS[lang] || CITY_KIND_LABELS.de;
  if (dict[key]) return dict[key];
  return key.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function renderInfoCard(payload) {
  const card = document.getElementById("info-card");
  if (!card) return;

  if (!payload || !payload.kind || !payload.data) {
    card.classList.add("hidden");
    card.dataset.kind = "";
    return;
  }

  const { kind, data, lngLat } = payload;
  const world = appState.world;
  const lang = appState.lang;

  let kicker = t(`kind_${kind}`, lang);
  let title = "";
  let subtitle = "";
  let body = "";
  const meta = [];

  if (kind === "region") {
    const tierKey = data.tier === "realm" ? "kind_realm" : (data.tier === "duchy" ? "kind_duchy" : "kind_county");
    kicker = t(tierKey, lang);
    title = (lang === "en" ? data.name_en : data.name_de) || data.name_de || data.name_en || data.title_key || "";
    const descs = world?.region_infos?.descriptions || {};
    const infoEntry =
      descs[data.title_key] ||
      descs[data.duchy_key] ||
      descs[data.realm_key] ||
      descs[data.region_key] ||
      null;
    body = pickLocalized(data.description, lang) || pickLocalized(infoEntry, lang) || "";

    const factionId = data.current_faction || data.faction || data.base_faction;
    if (factionId) meta.push([t("meta_control", lang), getFactionLabel(factionId, world, lang)]);
    if (data.occupied && data.occupied_by) {
      meta.push([t("meta_occupied", lang), getFactionLabel(data.occupied_by, world, lang)]);
    }
    if (data.terrain) meta.push([t("meta_terrain", lang), getTerrainLabel(data.terrain, world, lang)]);
    if (data.culture_de || data.culture_en) {
      meta.push([t("meta_culture", lang), (lang === "en" ? data.culture_en : data.culture_de) || data.culture_de || data.culture_en]);
    } else if (data.culture) {
      meta.push([t("meta_culture", lang), getCultureLabel(data.culture, world, lang)]);
    }
    if (data.realm_name_de || data.realm_name_en) {
      meta.push([t("meta_realm", lang), (lang === "en" ? data.realm_name_en : data.realm_name_de) || data.realm_name_de]);
    }
    if (data.duchy_name_de || data.duchy_name_en) {
      meta.push([t("meta_duchy", lang), (lang === "en" ? data.duchy_name_en : data.duchy_name_de) || data.duchy_name_de]);
    }
  } else if (kind === "battle") {
    kicker = data.side_theater ? `${t("kind_battle", lang)} · ${t("kind_side_theater", lang)}` : t("kind_battle", lang);
    title = pickLocalized(data.name, lang) || (lang === "en" ? data.name_en : data.name_de) || "";
    subtitle = pickLocalized(data.date_display, lang) || (data.start_day != null ? dayToDateStr(data.start_day, lang) : "");
    body = pickLocalized(data.summary, lang) || pickLocalized(data.text, lang) || "";

    if (data.opponents) meta.push([t("meta_opponents", lang), pickLocalized(data.opponents, lang)]);
    if (data.outcome) meta.push([t("meta_outcome", lang), pickLocalized(data.outcome, lang)]);
    if (Array.isArray(data.groups)) {
      const grpTxt = data.groups.length > 0
        ? data.groups.map((g) => {
            const tr = (world?.tracks || []).find((x) => x.name === g);
            return tr ? getTrackDisplayLabel(tr, data.start_day ?? appState.day, lang) : g;
          }).join(", ")
        : t("meta_none_groups", lang);
      meta.push([t("meta_groups", lang), grpTxt]);
    }
  } else if (kind === "fundstueck") {
    const regObj = world?.fundstuecke?.regions?.[data.region];
    kicker = regObj ? pickLocalized(regObj, lang) : t("kind_fundstueck", lang);
    title = pickLocalized(data.name, lang) || (lang === "en" ? data.name_en : data.name_de) || "";
    body = pickLocalized(data.text, lang) || pickLocalized(data.description, lang) || "";
    if (regObj) meta.push([t("meta_region", lang), pickLocalized(regObj, lang)]);
  } else if (kind === "detail") {
    title = (lang === "en" ? data.name_en : data.name_de) || "";
    body = (lang === "en" ? data.text_en : data.text_de) || "";
    if (data.source) meta.push([t("meta_source", lang), data.source]);
  } else if (kind === "beacon") {
    const bCfg = world?.atmosphere?.beacons;
    kicker = pickLocalized(bCfg?.subtitle, lang) || t("kind_beacon", lang);
    title = pickLocalized(data.name, lang) || (lang === "en" ? data.name_en : data.name_de) || "";
    subtitle = t("kind_beacon", lang);
    body = pickLocalized(data.text, lang) || pickLocalized(bCfg?.tooltip_lit, lang) || "";
  } else if (kind === "city") {
    kicker = t("kind_city", lang);
    title = (lang === "en" ? data.name_en || data.en : data.name_de || data.de) || pickLocalized(data.name, lang) || "";
    const kindLabel = formatCityKind(data.kind, lang);
    if (kindLabel) meta.push([t("meta_type", lang), kindLabel]);
    body = pickLocalized(data.description, lang) || pickLocalized(data.text, lang) || "";
  }

  document.getElementById("info-kicker").textContent = kicker;
  document.getElementById("info-title").textContent = title;

  const subEl = document.getElementById("info-subtitle");
  if (subEl) {
    subEl.textContent = subtitle;
    subEl.classList.toggle("hidden", !subtitle);
  }

  const bodyEl = document.getElementById("info-body");
  if (bodyEl) {
    bodyEl.textContent = body;
    bodyEl.classList.toggle("hidden", !body);
  }

  const metaEl = document.getElementById("info-meta");
  const facts = meta.filter(([, v]) => v && v !== title); // „Reich: Rohan“ sagt unter dem Titel Rohan nichts Neues
  if (metaEl) {
    metaEl.innerHTML = facts
      .map(([k, v]) => `<div class="info-meta-item"><span class="info-meta-k">${escapeHtml(k)}</span><span class="info-meta-v">${escapeHtml(v)}</span></div>`)
      .join("");
    metaEl.classList.toggle("hidden", facts.length === 0);
  }

  const focusBtn = document.getElementById("info-focus-btn");
  if (focusBtn) {
    const canFocus = Array.isArray(lngLat) || (data.x != null && data.y != null) || Array.isArray(data.pos_1x);
    focusBtn.title = t("focus_feature", lang);
    focusBtn.setAttribute("aria-label", focusBtn.title);
    focusBtn.classList.toggle("hidden", !canFocus);
    focusBtn.onclick = () => {
      if (Array.isArray(lngLat)) {
        bus.emit(EV.CAMERA_CMD, { action: "flyTo", lngLat, kZoom: Math.max(appState.kZoom, 2.2) });
      } else if (Array.isArray(data.pos_1x)) {
        bus.emit(EV.CAMERA_CMD, { action: "flyTo", x: data.pos_1x[0], y: data.pos_1x[1], kZoom: Math.max(appState.kZoom, 2.6) });
      } else if (data.x != null && data.y != null) {
        bus.emit(EV.CAMERA_CMD, { action: "flyTo", x: data.x, y: data.y, kZoom: Math.max(appState.kZoom, 2.6) });
      }
    };
  }

  card.dataset.kind = kind;
  card.classList.remove("hidden");
}

function syncPanelClasses() {
  const panel = document.getElementById("folio-panel");
  const backdrop = document.getElementById("drawer-backdrop");
  const app = document.getElementById("app");
  if (!panel) return;

  panel.classList.toggle("drawer-open", drawerOpen);
  panel.classList.toggle("sheet-expanded", sheetExpanded);
  app?.classList.toggle("sidebar-collapsed", desktopCollapsed);
  backdrop?.classList.toggle("visible", drawerOpen);

  const toggleBtn = document.getElementById("btn-drawer-toggle");
  if (toggleBtn) {
    const expanded = isSheet() ? sheetExpanded : (window.innerWidth < 1100 ? drawerOpen : !desktopCollapsed);
    toggleBtn.setAttribute("aria-expanded", String(expanded));
  }
}

/** Schmal und hochkant: Blatt von unten. iPhone quer bekommt wie das iPad die Lade rechts (hud.css). */
function isSheet() {
  return window.innerWidth <= 768 && window.innerHeight > 480;
}

function togglePanel() {
  const w = window.innerWidth;
  if (isSheet()) {
    sheetExpanded = !sheetExpanded;
  } else if (w < 1100) {
    drawerOpen = !drawerOpen;
  } else {
    desktopCollapsed = !desktopCollapsed;
  }
  syncPanelClasses();
  // MapLibre resize notification on desktop sidebar toggle
  if (w >= 1100 && appState.map && typeof appState.map.resize === "function") {
    setTimeout(() => appState.map.resize(), 240);
  }
}

function wireSheetDrag() {
  const handle = document.getElementById("sheet-handle");
  const panel = document.getElementById("folio-panel");
  if (!handle || !panel) return;

  let dragging = false;
  let startY = 0;
  let moved = false;

  handle.addEventListener("pointerdown", (e) => {
    if (!isSheet()) return;
    dragging = true;
    moved = false;
    startY = e.clientY;
    handle.setPointerCapture(e.pointerId);
  });

  handle.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dy = e.clientY - startY;
    if (Math.abs(dy) > 8) moved = true;
  });

  const end = (e) => {
    if (!dragging) return;
    dragging = false;
    const dy = e.clientY - startY;
    if (!moved) {
      sheetExpanded = !sheetExpanded;
    } else if (dy < -36) {
      sheetExpanded = true;
    } else if (dy > 36) {
      sheetExpanded = false;
    }
    syncPanelClasses();
  };

  handle.addEventListener("pointerup", end);
  handle.addEventListener("pointercancel", end);
}

/**
 * Auf Handy und Tablet verschwinden im Vollbild auch die Leisten des Browsers. Safari auf dem iPhone erlaubt das
 * einer Webseite nicht, dort hilft nur der Start vom Home-Bildschirm. Darauf weist die Karte einmal hin.
 */
function syncFullscreen(on) {
  const root = document.documentElement, active = document.fullscreenElement || document.webkitFullscreenElement;
  if (!on) {
    document.getElementById("zen-hint")?.classList.add("hidden");
    if (active) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    return;
  }
  if (active || !window.matchMedia("(pointer: coarse)").matches) return;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  if (enter) {
    try { enter.call(root)?.catch?.(() => {}); } catch { /* dann eben mit Browserleisten */ }
    return;
  }
  const standalone = navigator.standalone || window.matchMedia("(display-mode: standalone)").matches;
  if (standalone || localStorage.getItem("zenHint")) return;
  localStorage.setItem("zenHint", "1");
  const hint = document.getElementById("zen-hint");
  hint.textContent = t("zen_hint", appState.lang);
  hint.classList.remove("hidden");
  setTimeout(() => hint.classList.add("hidden"), 9000);
}

function toggleZenMode(force = null) {
  const next = force === null ? !document.body.classList.contains("zen-mode") : Boolean(force);
  document.body.classList.toggle("zen-mode", next);
  syncFullscreen(next);
  const btnZen = document.getElementById("btn-zen");
  if (btnZen) btnZen.setAttribute("aria-pressed", String(next));

  // Close open transient overlays when entering Zen mode
  if (next) {
    document.getElementById("layers-popover")?.classList.add("hidden");
    document.getElementById("btn-layers")?.setAttribute("aria-expanded", "false");
    drawerOpen = false;
    sheetExpanded = false;
    syncPanelClasses();
  }

  // Trigger MapLibre resize immediately and once layout settles
  const doResize = () => {
    if (appState.map && typeof appState.map.resize === "function") {
      appState.map.resize();
    }
  };
  requestAnimationFrame(doResize);
  setTimeout(doResize, 260);
}

function wireControls() {
  // Style switcher
  document.querySelectorAll(".style-seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const style = btn.dataset.style;
      if (!STYLE_ORDER.includes(style) || appState.style === style) return;
      appState.style = style;
      bus.emit(EV.STYLE_CHANGE, { style });
    });
  });

  // Layers popover
  const btnLayers = document.getElementById("btn-layers");
  const popover = document.getElementById("layers-popover");
  if (btnLayers && popover) {
    btnLayers.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = popover.classList.contains("hidden");
      popover.classList.toggle("hidden", !willOpen);
      btnLayers.setAttribute("aria-expanded", String(willOpen));
    });
    popover.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", () => {
      if (!popover.classList.contains("hidden")) {
        popover.classList.add("hidden");
        btnLayers.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Language toggle
  document.getElementById("btn-lang")?.addEventListener("click", () => {
    appState.lang = appState.lang === "de" ? "en" : "de";
    bus.emit(EV.LANG_CHANGE, { lang: appState.lang });
  });

  // Shortcuts modal
  const modal = document.getElementById("shortcuts-modal");
  document.getElementById("btn-help")?.addEventListener("click", () => {
    modal?.classList.remove("hidden");
  });
  document.getElementById("shortcuts-close")?.addEventListener("click", () => {
    modal?.classList.add("hidden");
  });
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });

  // Drawer / Bottom-Sheet / Sidebar toggle
  document.getElementById("btn-drawer-toggle")?.addEventListener("click", togglePanel);

  // Zen / Map-Only mode toggle
  document.getElementById("btn-zen")?.addEventListener("click", () => toggleZenMode());
  document.getElementById("btn-zen-exit")?.addEventListener("click", () => toggleZenMode(false));
  // Vollbild über eine Geste des Geräts verlassen
  for (const name of ["fullscreenchange", "webkitfullscreenchange"]) {
    document.addEventListener(name, () => {
      if (!document.fullscreenElement && !document.webkitFullscreenElement && document.body.classList.contains("zen-mode")) toggleZenMode(false);
    });
  }
  window.addEventListener("lotr:zen-toggle", (e) => {
    const force = e?.detail?.force;
    toggleZenMode(force === undefined ? null : force);
  });
  document.getElementById("drawer-edge-tab")?.addEventListener("click", () => {
    drawerOpen = !drawerOpen;
    syncPanelClasses();
  });
  document.getElementById("drawer-backdrop")?.addEventListener("click", () => {
    drawerOpen = false;
    syncPanelClasses();
  });

  // Event navigation in Folio panel
  document.getElementById("btn-ev-prev")?.addEventListener("click", () => stepEvent(-1));
  document.getElementById("btn-ev-next")?.addEventListener("click", () => stepEvent(1));

  // Follow-Along controls
  document.getElementById("btn-follow-toggle")?.addEventListener("click", () => {
    setFollow(!appState.followActive, appState.followTarget, "toggle");
  });
  document.getElementById("btn-follow-prev")?.addEventListener("click", () => {
    const lst = followTargetList();
    const idx = Math.max(0, lst.indexOf(appState.followTarget));
    setFollow(true, lst[(idx - 1 + lst.length) % lst.length], "step");
  });
  document.getElementById("btn-follow-next")?.addEventListener("click", () => {
    const lst = followTargetList();
    const idx = Math.max(0, lst.indexOf(appState.followTarget));
    setFollow(true, lst[(idx + 1) % lst.length], "step");
  });

  // Quick Zoom controls (Seitenleiste + immer sichtbare Karten-Pille)
  const zoomIn = () => bus.emit(EV.CAMERA_CMD, { action: "zoomBy", factor: 1.38 });
  const zoomOut = () => bus.emit(EV.CAMERA_CMD, { action: "zoomBy", factor: 1 / 1.38 });
  const zoomReset = () => bus.emit(EV.CAMERA_CMD, { action: "reset" });
  const zoomWorld = () => bus.emit(EV.CAMERA_CMD, { action: "world" });

  document.getElementById("btn-zoom-in")?.addEventListener("click", zoomIn);
  document.getElementById("btn-zoom-out")?.addEventListener("click", zoomOut);
  document.getElementById("btn-zoom-reset")?.addEventListener("click", zoomReset);
  document.getElementById("btn-zoom-world")?.addEventListener("click", zoomWorld);

  document.getElementById("pill-zoom-in")?.addEventListener("click", zoomIn);
  document.getElementById("pill-zoom-out")?.addEventListener("click", zoomOut);
  document.getElementById("pill-zoom-reset")?.addEventListener("click", zoomReset);
  document.getElementById("pill-zoom-world")?.addEventListener("click", zoomWorld);

  // Info card close button
  document.getElementById("info-close")?.addEventListener("click", () => {
    appState.selectedFeature = null;
    bus.emit(EV.SELECT_FEATURE, { kind: null, data: null, lngLat: null });
  });

  window.addEventListener("resize", syncPanelClasses);
  wireSheetDrag();
}

export function initHUD() {
  if (initialized) return;
  initialized = true;
  initTimecode();

  document.body.dataset.style = appState.style || "papier";
  applyStaticLabels();
  wireControls();
  updateZoomReadout();
  syncPanelClasses();

  bus.on(EV.WORLD_READY, () => {
    buildLegendAndOtherLists();
    updateDynamicHUD();
    updateZoomReadout();
  });

  bus.on(EV.TIME_CHANGE, updateDynamicHUD);

  bus.on(EV.CAMERA_MOVE, (ev) => {
    if (ev.kZoom != null) appState.kZoom = ev.kZoom;
    if (ev.mapZoom != null) appState.mapZoom = ev.mapZoom;
    if (ev.x != null) appState.camX = ev.x;
    if (ev.y != null) appState.camY = ev.y;
    updateZoomReadout();
  });

  bus.on(EV.FOLLOW_CHANGE, ({ active, reason }) => {
    if (!active && (reason === "pan" || reason === "drag" || reason === "user_pan" || reason === "touch")) {
      showPanHint();
    } else if (active) {
      hidePanHint();
    }
    updateDynamicHUD();
  });

  bus.on(EV.WAR_PHASE_CHANGE, ({ phase }) => {
    currentWarPhase = phase || null;
    updateDynamicHUD();
  });

  bus.on(EV.SELECT_FEATURE, (payload) => {
    appState.selectedFeature = payload?.kind ? payload : null;
    renderInfoCard(payload);
  });

  bus.on(EV.LANG_CHANGE, () => {
    applyStaticLabels();
    buildLegendAndOtherLists();
    updateDynamicHUD();
    updateZoomReadout();
    if (appState.selectedFeature) renderInfoCard(appState.selectedFeature);
  });

  bus.on(EV.STYLE_CHANGE, ({ style }) => {
    document.body.dataset.style = style || appState.style;
    document.querySelectorAll(".style-seg-btn").forEach((btn) => {
      const active = btn.dataset.style === (style || appState.style);
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  });

  bus.on(EV.LAYER_CHANGE, () => {
    renderLayersPopover();
    updateDynamicHUD();
  });

  bus.on(EV.OTHER_PATH_CHANGE, updateDynamicHUD);

  if (appState.world) {
    buildLegendAndOtherLists();
    updateDynamicHUD();
  }
}
