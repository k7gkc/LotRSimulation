/**
 * Zweisprachiges Wörterbuch & Formatierungshelfer (DE / EN)
 * Konsistent mit i18n.py & ta_calendar.py sowie der Detailpyramide aus web/contracts.md.
 */

export const STYLE_ORDER = Object.freeze(["papier", "farbe", "nacht"]);

export const FILM_COLORS = Object.freeze({
  "The Fellowship of the Ring": "#c9963b",
  "The Two Towers": "#4e8c58",
  "The Return of the King": "#b2473c",
});

export const UI = {
  de: {
    app_title: "Mittelerde",
    app_subtitle: "Der Ringkrieg",
    loading_title: "Die Karte von Mittelerde wird bereitet …",
    loading_sub: "Chronik, Wege und Schauplätze werden geladen",
    load_error_title: "Weltdaten nicht verfügbar",
    load_error_sub: "Die Verbindung zu /api/world ist fehlgeschlagen. Stelle sicher, dass der Server läuft.",
    retry: "Erneut versuchen",

    style_papier: "Papier",
    style_farbe: "Farbe",
    style_nacht: "Nacht",
    style_title: "Kartenstil wechseln (S)",

    layers_btn: "Ebenen",
    layers_title: "Kartenebenen verwalten",
    layer_fellowship: "Gefährten",
    layer_other_paths: "Weitere Wege",
    layer_war_borders: "Ringkrieg-Grenzen",
    layer_atmosphere: "Atmosphäre",
    layer_battles: "Schlachten",
    layer_fundstuecke: "Fundstücke",
    layer_labels: "Beschriftungen",
    layer_symbols: "Kartensymbole",
    layer_moria: "Moria-Hallen",

    lang_title: "Sprache wechseln DE / EN (L)",
    help_title: "Tastenkürzel",
    help_btn_title: "Tastenkürzel anzeigen (?)",
    help_close: "Esc oder ? zum Schließen",
    drawer_toggle: "Chronik & Legende",
    zen_enter: "Vollbild, nur Karte (H)",
    zen_exit: "Vollbild beenden (H)",
    zen_hint: "Ganz ohne Safari-Leisten: Teilen, dann „Zum Home-Bildschirm“ und die Karte von dort öffnen.",
    zen_film: "Zum Film",
    zen_film_title: "Kamera zurück zur laufenden Filmszene",
    tc_open: "Filmzeit eingeben (T)",
    tc_title: "Filmzeit eingeben",
    tc_note: "Std : Min : Sek des laufenden Films, bis {max}. Extended Edition.",
    tc_bad: "Diese Zeit gibt es im Film nicht, er endet bei {max}.",
    tc_hold: "Springen und anhalten",
    tc_run: "Mit dem Film mitlaufen",
    sy_open: "Mit dem Film abgleichen",
    sy_close: "Abgleich schließen",
    sy_nudge: "Karte um {s} Sekunden verschieben",
    sy_more: "Szenen stoppen",
    sy_hint: "Stimmt die Zeit mit dem Fernseher überein? Dann tippen, sobald diese Szene beginnt:",
    sy_prev: "Vorige Szene",
    sy_next: "Nächste Szene",
    sy_stop: "Szene beginnt jetzt",
    sy_saved: "Gespeichert bei {time}.",
    sy_count: "{n} eigene Szenenzeiten.",
    sy_wrong_film: "Diese Szene gehört zu einem anderen Film.",
    sy_undo: "Zurück",
    sy_copy: "Kopieren",
    sy_copied: "Zeiten kopiert.",
    sy_reset: "Löschen",
    sy_reset_ask: "Alle eigenen Szenenzeiten löschen?",

    status_prologue: "Prolog",
    status_war: "Ringkrieg",
    status_playing: "Läuft",
    status_paused: "Pausiert",
    prologue_date: "Sommer 3018",
    prologue_title: "Prolog · Im Auenland",
    prologue_text:
      "Im Schatten Mordors brechen die Neun aus Minas Morgul auf, während im Auenland die letzten Tage vor Frodos Aufbruch vergehen.",

    sec_event: "Ereignis",
    sec_follow: "Kamera folgt",
    sec_legend: "Legende",
    sec_legend_hint: "Tippen = Folgen",
    legend_lines: "Durchgezogen: auf dem Weg. Gestrichelt oder gepunktet: abseits der Wege oder auf dem Wasser.",
    sec_other: "Weitere Wege",
    sec_zoom: "Ansicht & Zoom",

    follow_on: "AN",
    follow_off: "AUS",
    follow_auto: "Auto (Handlung)",
    follow_prev: "Vorheriges Ziel",
    follow_next: "Nächstes Ziel",
    follow_toggle_title: "Kamera-Verfolgung umschalten (F)",
    follow_pan_hint: "Kamera gelöst – manuelle Steuerung",

    leg_active: "unterwegs",
    leg_not_started: "noch nicht aufgebrochen",
    leg_with_pippin: "bei Pippin",
    leg_ended: "Reise beendet",

    other_toggle_show: "Weg ein-/ausblenden",
    other_focus_title: "Diesem Weg folgen",

    zoom_tier_0: "Welt",
    zoom_tier_1: "Übersicht",
    zoom_tier_2: "Regionen",
    zoom_tier_3: "Landschaften",
    zoom_tier_4: "Nah-Detail",
    zoom_tier_5: "Nahaufnahme",
    zoom_in: "Vergrößern (+)",
    zoom_out: "Verkleinern (−)",
    zoom_reset: "1.0×",
    zoom_reset_title: "Startansicht 1.0× (R)",
    zoom_world: "Welt",
    zoom_world_title: "Weltansicht 0.4×",

    prev_event: "Vorheriges Ereignis",
    next_event: "Nächstes Ereignis",
    play_pause: "Abspielen / Pause (Leertaste)",
    speed_label: "Tempo",
    day_prefix: "Tag",

    scale_leagues: "Wegstunden",
    scale_miles: "Meilen",

    close: "Schließen",
    focus_feature: "Auf Karte zeigen",
    kind_realm: "Reich",
    kind_duchy: "Region",
    kind_county: "Gebiet",
    kind_battle: "Schlacht",
    kind_fundstueck: "Fundstück",
    kind_detail: "Entdeckung",
    meta_source: "Vorlage",
    kind_beacon: "Leuchtfeuer",
    kind_city: "Siedlung",
    kind_side_theater: "Nebenschauplatz",

    meta_control: "Herrschaft",
    meta_occupied: "Besetzt von",
    meta_terrain: "Landschaft",
    meta_culture: "Kultur",
    meta_realm: "Reich",
    meta_duchy: "Region",
    meta_date: "Datum",
    meta_opponents: "Gegner",
    meta_outcome: "Ausgang",
    meta_groups: "Gefährten vor Ort",
    meta_none_groups: "Keine Gruppe direkt vor Ort",
    meta_region: "Gegend",
    meta_type: "Art",

    sc_sec_playback: "Zeitleiste & Steuerung",
    sc_sec_view: "Karte & Ansicht",
    sc_space: "Abspielen / Pause",
    sc_arrows: "±2 Filmminuten (Shift: ±10)",
    sc_films: "Start von Film 1 / 2 / 3",
    sc_follow: "Kamera folgt an / aus",
    sc_unfollow: "Folgen sofort beenden",
    sc_film: "Film-Modus an / aus",
    film_mode: "Film-Modus",
    film_mode_title: "Film-Modus (K): Die Kamera folgt der Gruppe, die gerade im Film zu sehen ist",
    film_prev: "Vorige Gruppe im Film",
    film_next: "Nächste Gruppe im Film",
    speed_live: "Echtzeit, um die Karte neben dem Film laufen zu lassen",
    sc_zoom: "Rein- / Rauszoomen",
    sc_reset: "Startansicht zurücksetzen (1.0×)",
    sc_turn: "Blickrichtung drehen / nach Norden",
    sc_style: "Stil wechseln (Papier / Farbe / Nacht)",
    sc_lang: "Sprache wechseln (DE / EN)",
    sc_zen: "Vollbild, nur Karte",
    sc_timecode: "Filmzeit eingeben",
    sc_help: "Diese Hilfe öffnen / schließen",
    sc_esc: "Infokarte, Menü oder Hilfe schließen",
  },
  en: {
    app_title: "Middle-earth",
    app_subtitle: "The War of the Ring",
    loading_title: "Preparing the Map of Middle-earth …",
    loading_sub: "Loading chronicle, journeys, and landmarks",
    load_error_title: "World data unavailable",
    load_error_sub: "Could not reach /api/world. Please make sure the server is running.",
    retry: "Retry",

    style_papier: "Paper",
    style_farbe: "Color",
    style_nacht: "Night",
    style_title: "Cycle map style (S)",

    layers_btn: "Layers",
    layers_title: "Manage map layers",
    layer_fellowship: "Fellowship",
    layer_other_paths: "Other Paths",
    layer_war_borders: "War Borders",
    layer_atmosphere: "Atmosphere",
    layer_battles: "Battles",
    layer_fundstuecke: "Points of Interest",
    layer_labels: "Labels",
    layer_symbols: "Map Symbols",
    layer_moria: "Halls of Moria",

    lang_title: "Switch language DE / EN (L)",
    help_title: "Keyboard Shortcuts",
    help_btn_title: "Show keyboard shortcuts (?)",
    help_close: "Esc or ? to close",
    drawer_toggle: "Chronicle & Legend",
    zen_enter: "Full screen, map only (H)",
    zen_exit: "Leave full screen (H)",
    zen_hint: "Without the Safari bars: Share, then “Add to Home Screen”, and open the map from there.",
    zen_film: "Back to film",
    zen_film_title: "Take the camera back to the current film scene",
    tc_open: "Enter film time (T)",
    tc_title: "Enter film time",
    tc_note: "Hr : min : sec of the film you are watching, up to {max}. Extended edition.",
    tc_bad: "The film has no such time, it ends at {max}.",
    tc_hold: "Jump and pause",
    tc_run: "Run along with the film",
    sy_open: "Match with the film",
    sy_close: "Close matching",
    sy_nudge: "Shift the map by {s} seconds",
    sy_more: "Time the scenes",
    sy_hint: "Does the time match your TV? Then tap as soon as this scene begins:",
    sy_prev: "Previous scene",
    sy_next: "Next scene",
    sy_stop: "Scene begins now",
    sy_saved: "Saved at {time}.",
    sy_count: "{n} scene times of your own.",
    sy_wrong_film: "This scene belongs to another film.",
    sy_undo: "Undo",
    sy_copy: "Copy",
    sy_copied: "Times copied.",
    sy_reset: "Delete",
    sy_reset_ask: "Delete all your scene times?",

    status_prologue: "Prologue",
    status_war: "War of the Ring",
    status_playing: "Playing",
    status_paused: "Paused",
    prologue_date: "Summer 3018",
    prologue_title: "Prologue · The Shire",
    prologue_text:
      "From the shadows of Mordor the Nine ride out of Minas Morgul while quiet days pass in the Shire before Frodo's departure.",

    sec_event: "Event",
    sec_follow: "Follow Along",
    sec_legend: "Legend",
    sec_legend_hint: "Tap = Follow",
    legend_lines: "Solid: on the road. Dashed or dotted: off the roads or on the water.",
    sec_other: "Other Paths",
    sec_zoom: "View & Zoom",

    follow_on: "ON",
    follow_off: "OFF",
    follow_auto: "Auto (Story)",
    follow_prev: "Previous target",
    follow_next: "Next target",
    follow_toggle_title: "Toggle camera follow (F)",
    follow_pan_hint: "Camera unlocked – manual control",

    leg_active: "on the march",
    leg_not_started: "yet to set out",
    leg_with_pippin: "with Pippin",
    leg_ended: "journey ended",

    other_toggle_show: "Show/hide path",
    other_focus_title: "Follow this path",

    zoom_tier_0: "World",
    zoom_tier_1: "Overview",
    zoom_tier_2: "Regions",
    zoom_tier_3: "Landscapes",
    zoom_tier_4: "Close-Up",
    zoom_tier_5: "Fine Detail",
    zoom_in: "Zoom in (+)",
    zoom_out: "Zoom out (−)",
    zoom_reset: "1.0×",
    zoom_reset_title: "Reset view 1.0× (R)",
    zoom_world: "World",
    zoom_world_title: "World view 0.4×",

    prev_event: "Previous event",
    next_event: "Next event",
    play_pause: "Play / Pause (Space)",
    speed_label: "Speed",
    day_prefix: "Day",

    scale_leagues: "Leagues",
    scale_miles: "Miles",

    close: "Close",
    focus_feature: "Center on map",
    kind_realm: "Realm",
    kind_duchy: "Region",
    kind_county: "Province",
    kind_battle: "Battle",
    kind_fundstueck: "Point of Interest",
    kind_detail: "Discovery",
    meta_source: "Source",
    kind_beacon: "Warning Beacon",
    kind_city: "Settlement",
    kind_side_theater: "Side Theater",

    meta_control: "Control",
    meta_occupied: "Occupied by",
    meta_terrain: "Landscape",
    meta_culture: "Culture",
    meta_realm: "Realm",
    meta_duchy: "Region",
    meta_date: "Date",
    meta_opponents: "Opponents",
    meta_outcome: "Outcome",
    meta_groups: "Fellowship Present",
    meta_none_groups: "No group directly present",
    meta_region: "Area",
    meta_type: "Type",

    sc_sec_playback: "Timeline & Playback",
    sc_sec_view: "Map & View",
    sc_space: "Play / Pause",
    sc_arrows: "±2 film minutes (Shift: ±10)",
    sc_films: "Jump to Film 1 / 2 / 3",
    sc_follow: "Toggle Follow Along",
    sc_unfollow: "Release camera follow",
    sc_film: "Toggle film mode",
    film_mode: "Film mode",
    film_mode_title: "Film mode (K): the camera follows whoever is on screen in the film",
    film_prev: "Previous group in the film",
    film_next: "Next group in the film",
    speed_live: "Real time, to run the map alongside the film",
    sc_zoom: "Zoom in / out",
    sc_reset: "Reset to start view (1.0×)",
    sc_turn: "Turn the view / face north",
    sc_style: "Cycle style (Paper / Color / Night)",
    sc_lang: "Toggle language (DE / EN)",
    sc_zen: "Full screen, map only",
    sc_timecode: "Enter film time",
    sc_help: "Open / close this help",
    sc_esc: "Close info card, menu, or help",
  },
};

const MON_DE = ["", "Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."];
const MON_EN = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function t(key, lang = "de", vars = null) {
  const dict = UI[lang] || UI.de;
  let str = dict[key] ?? UI.de[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

/**
 * Exakte Kalender-Umrechnung wie ta_calendar.py:
 * Tag 0 = 23. Sep. 3018 .. Tag 222 = 1. Mai 3019, Prolog < 0.
 */
export function dayToDateStr(dayVal, lang = "de") {
  const d = Math.round(Number(dayVal) || 0);
  let year;
  let mon;
  let dom;

  if (d >= 100) {
    year = 3019;
    if (d <= 130) { mon = 1; dom = d - 99; }
    else if (d <= 160) { mon = 2; dom = d - 130; }
    else if (d <= 191) { mon = 3; dom = d - 160; }
    else if (d <= 221) { mon = 4; dom = d - 191; }
    else { mon = 5; dom = d - 221; }
  } else {
    year = 3018;
    if (d >= 69) { mon = 12; dom = d - 68; }
    else if (d >= 39) { mon = 11; dom = d - 38; }
    else if (d >= 8) { mon = 10; dom = d - 7; }
    else if (d >= -22) { mon = 9; dom = d + 23; }
    else if (d >= -52) { mon = 8; dom = d + 53; }
    else if (d >= -83) { mon = 7; dom = d + 84; }
    else { mon = 6; dom = Math.max(1, d + 114); }
  }

  return lang === "en" ? `${MON_EN[mon]} ${dom}, ${year}` : `${dom}. ${MON_DE[mon]} ${year}`;
}

export function isPrologueMinute(minute, world) {
  const firstMin = world?.events?.[0]?.minute ?? 0;
  return minute < firstMin - 0.5;
}

export function formatTimecode(mins) {
  const totSec = Math.max(0, Math.round((Number(mins) || 0) * 60));
  const h = Math.floor(totSec / 3600);
  const m = Math.floor((totSec % 3600) / 60);
  const s = totSec % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function getZoomTier(kZoom, lang = "de") {
  const k = Number(kZoom) || 1.0;
  let level = 1;
  if (k < 0.8) level = 0;
  else if (k < 1.4) level = 1;
  else if (k < 2.5) level = 2;
  else if (k < 5.0) level = 3;
  else if (k < 14) level = 4;
  else level = 5;
  return {
    level,
    key: `zoom_tier_${level}`,
    label: t(`zoom_tier_${level}`, lang),
  };
}

export function getStyleLabel(styleName, lang = "de") {
  return t(`style_${styleName}`, lang);
}

export function getLayerDefs(lang = "de") {
  return [
    { key: "fellowship", label: t("layer_fellowship", lang) },
    { key: "other_paths", label: t("layer_other_paths", lang) },
    { key: "war_borders", label: t("layer_war_borders", lang) },
    { key: "atmosphere", label: t("layer_atmosphere", lang) },
    { key: "battles", label: t("layer_battles", lang) },
    { key: "fundstuecke", label: t("layer_fundstuecke", lang) },
    { key: "labels", label: t("layer_labels", lang) },
    { key: "symbols", label: t("layer_symbols", lang) },
    { key: "moria", label: t("layer_moria", lang) },
  ];
}

export function getTrackDisplayLabel(track, day, lang = "de") {
  if (!track) return "";
  if (Array.isArray(track.label_stages) && track.label_stages.length > 0) {
    let cur = track.label_stages[0];
    for (const st of track.label_stages) {
      if (day >= Number(st.day)) cur = st;
    }
    return (lang === "en" ? cur.en : cur.de) || cur.de || cur.en || track.name;
  }
  return (lang === "en" ? track.label_en : track.label_de) || track.label_de || track.name;
}

export function getOtherPathDisplay(path, day, lang = "de") {
  if (!path) return { name: "", color: [150, 130, 100] };
  const switched = path.switch_day != null && day >= Number(path.switch_day);
  const nameObj = switched && path.name_after_switch ? path.name_after_switch : path.name;
  const color = switched && path.color_after_switch ? path.color_after_switch : path.color;
  const name = typeof nameObj === "string" ? nameObj : (nameObj?.[lang] || nameObj?.de || nameObj?.en || path.id);
  return { name, color: color || [150, 130, 100] };
}

export function getWarPhaseLabel(phase, lang = "de") {
  if (!phase) return "";
  return (lang === "en" ? phase.label_en : phase.label_de) || phase.label_de || phase.label_en || "";
}

export function getFactionLabel(factionId, world, lang = "de") {
  if (!factionId) return "";
  const f = world?.war_timeline?.factions?.[factionId];
  if (f) return (lang === "en" ? f.en : f.de) || f.de || f.en || factionId;
  return factionId.replaceAll("_", " ");
}

export function getTerrainLabel(terrainKey, world, lang = "de") {
  if (!terrainKey) return "";
  const entry = world?.region_infos?.terrain_names?.[terrainKey];
  if (entry) return entry[lang] || entry.de || entry.en || terrainKey;
  return terrainKey;
}

export function getCultureLabel(cultureKey, world, lang = "de") {
  if (!cultureKey) return "";
  const entry = world?.region_infos?.culture_overrides?.[cultureKey];
  if (entry) return entry[lang] || entry.de || entry.en || cultureKey;
  return cultureKey.replaceAll("_", " ");
}

export function pickLocalized(val, lang = "de", fallback = "") {
  if (val == null) return fallback;
  if (typeof val === "string") return val;
  return val[lang] || val.de || val.en || fallback;
}
