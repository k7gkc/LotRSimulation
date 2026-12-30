/**
 * Gemeinsamer Event-Bus & Anwendungszustand für HUD, Timeline, Map-Engine,
 * Routen/Follow-Along und Overlay-Atmosphäre.
 *
 * Alle Ereignisnamen und Payloads sind verbindlich in web/contracts.md festgelegt.
 */

export const EV = Object.freeze({
  WORLD_READY: "world:ready",         // { world }
  MAP_READY: "map:ready",             // { map }
  TIME_CHANGE: "time:change",         // { minute, day, playing, source }
  PLAY_TOGGLE: "play:toggle",         // { playing }
  SPEED_CHANGE: "speed:change",       // { speed }
  STYLE_CHANGE: "style:change",       // { style: 'papier'|'farbe'|'nacht' }
  LANG_CHANGE: "lang:change",         // { lang: 'de'|'en' }
  LAYER_CHANGE: "layer:change",       // { key, visible, layers }
  OTHER_PATH_CHANGE: "other:change",  // { id, enabled, otherEnabled }
  FOLLOW_CHANGE: "follow:change",     // { active, target, reason }
  CAMERA_MOVE: "camera:move",         // { x, y, kZoom, mapZoom, boundsData }
  CAMERA_CMD: "camera:cmd",           // { action: 'zoomTo'|'flyTo'|'reset'|'zoomBy', ... }
  SELECT_FEATURE: "feature:select",   // { kind: 'region'|'battle'|'fundstueck'|'beacon'|'city'|null, data, lngLat }
  HOVER_FEATURE: "feature:hover",     // { kind, data, x, y } | null
  WAR_PHASE_CHANGE: "war:phase",      // { phaseIndex, phase }
});

export const appState = {
  world: null,
  map: null,
  lang: "de",
  style: "papier",
  playing: false,
  minute: 0.0,
  day: 0.0,
  speed: 120.0,           // Filmminuten pro Echtzeitminute (120 = 2 Filmmin/s), ruhige Strecken laufen schneller (paceAt in timeline.js)
  kZoom: 1.0,             // Kartenzoom (0.3 .. 12.0)
  mapZoom: 5.2,           // MapLibre-Zoom
  camX: 3630.0,
  camY: 1480.0,
  followActive: false,
  followTarget: "auto",   // 'auto' | track.name | 'other:<id>'
  layers: {
    fellowship: true,
    other_paths: true,
    war_borders: true,
    atmosphere: true,
    battles: true,
    fundstuecke: true,
    labels: true,
    symbols: true,
    moria: true,
  },
  otherEnabled: {},       // { [path.id]: boolean }
  selectedFeature: null,
  warPhaseIndex: -1,
};

class EventBus {
  constructor() {
    this._listeners = new Map();
  }

  on(type, fn) {
    if (!this._listeners.has(type)) {
      this._listeners.set(type, new Set());
    }
    this._listeners.get(type).add(fn);
    return () => this.off(type, fn);
  }

  off(type, fn) {
    const set = this._listeners.get(type);
    if (set) set.delete(fn);
  }

  emit(type, detail = {}) {
    const set = this._listeners.get(type);
    if (!set) return;
    for (const fn of [...set]) {
      try {
        fn(detail);
      } catch (err) {
        console.error(`[LotRBus] Fehler in Listener für '${type}':`, err);
      }
    }
  }
}

export const bus = new EventBus();
if (typeof window !== "undefined") window.LotRApp = { bus, state: appState, EV };
