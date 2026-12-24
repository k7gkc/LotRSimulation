# Verbindliche Schnittstellen & Verträge – High-Res Vektor-Mittelerde-Karte

> **Geltungsbereich:** Alle Module unter `tools/web_export/` und `web/`.
> **Grundsatz:** Die bestehende Pygame-Anwendung (`middle_earth_hud.py`, `.mapcache/tiles*`) bleibt **100 % unangetastet**. Alle generierten Kacheln, Vektoren, Sprites und `world_data.json` landen ausschließlich unter `.mapcache/` (durch `.gitignore` ausgeschlossen).
> **Wording:** Immer **High-Res** verwenden (nie „Retina“).

---

## 1. Projektstruktur & Exklusiver Dateibesitz

| Welle / Eigentümer | Dateien |
|---|---|
| **Welle 0 (Orchestrator)** | `web/contracts.md`, `web/vendor/maplibre-gl.js`, `web/vendor/maplibre-gl.css`, `web/js/proj.js`, `web/js/bus.js`, `tools/web_export/__init__.py`, `tools/web_export/proj.py`, `tools/web_export/build_all.py` |
| **Helium 1A (Vektor-Export)** | `tools/web_export/export_vectors.py` |
| **Helium 1B (Relief & Sprites)** | `tools/web_export/export_relief_and_sprites.py` |
| **Helium 1C (World-Data & Server)** | `tools/web_export/export_world_data.py`, `web/server.py` |
| **Helium 1D (High-Res & Touch-HUD)** | `web/index.html`, `web/css/hud.css`, `web/js/i18n.js`, `web/js/hud.js`, `web/js/timeline.js` |
| **Helium 2A (MapLibre Engine & Stile)** | `web/js/map_engine.js`, `web/js/map_styles.js` |
| **Helium 2B (Routen & Follow-Along)** | `web/js/routes_follow.js` |
| **Helium 2C (Labels & Atmosphäre)** | `web/js/overlay_fx.js` |

---

## 2. Koordinaten- & Zoom-Bridge (`proj.py` ↔ `proj.js`)

Die planare Mittelerde-Welt (`DATA_W = 8192`, `DATA_H = 5632`) wird streng quadratisch um den Äquator in Web-Mercator projiziert:

- `LNG_SPAN = 80.0` (`lng ∈ [-40°, +40°]`)
- `MERC_SPAN = 80.0 / 360.0 = 2 / 9`
- `DATA_PER_WORLD = 8192 / (2 / 9) = 36864.0` (exakt `72 × 512`)
- `mx(x) = 0.5 + (x - 4096) / 36864`
- `my(y) = 0.5 + (y - 2816) / 36864`
- `lng = (mx - 0.5) * 360`
- `lat = deg(atan(sinh(2π * (0.5 - my))))` (`y = 0 → +26.4998°`, `y = 5632 → -26.4998°`)

**Startansicht (`1.0x`):** `JOURNEY_CX = 3630`, `JOURNEY_CY = 1480`, `JOURNEY_SPAN_W = 2210`.

### Kanonische Google-Earth-Detailpyramide (Kartenzoom `k` ↔ MapLibre-Zoom `z`)

Kanonische Umrechnung für Stil-Schwellenwerte: `z = 5.2 + log2(k)` (`REF_VIEW_W = 1126 px`).

| Stufe | Bezeichnung | Kartenzoom `k` | MapLibre `z` | Inhalte |
|---|---|---|---|---|
| **Stufe 0** | Welt | `0.3x – 0.8x` | `3.46 – 4.88` | Kontinent, Meere, Seeungeheuer, Hauptgebirge, große Ströme (`width_tier == 3`), Reiche (`realms`) |
| **Stufe 1** | Übersicht (Start) | `0.8x – 1.4x` | `4.88 – 5.69` | + Mittlere Flüsse (`width_tier >= 2`), Hauptstraßen, dynamische Ringkrieg-Grenzen, Gefährten-Routen, 12 Hauptorte |
| **Stufe 2** | Regionen | `1.4x – 2.5x` | `5.69 – 6.52` | + Herzogtumsgrenzen (`duchies`), Tier-1/2-Wahrzeichen & Städte, Wälder, Regions-/Gebirgs-/Waldnamen, Schlachten, Mondschrift |
| **Stufe 3** | Landschaften | `2.5x – 5.0x` | `6.52 – 7.52` | + Kleine Bäche (`width_tier == 1`), Grafschaftsgrenzen (`counties`), Dörfer, Kulturland, Ruinen, Hobbit-Wahrzeichen, 47 Fundstücke, Moria-Hallen ab `3.0x` (`z = 6.78`) |
| **Stufe 4** | Nah-Detail | `5.0x – 12.0x` | `7.52 – 8.78` | + Einzelhöfe, Brücken/Furten, Felsen/Heide, Moria-Innenkammern, lokale Flur-Notizen, volle Vektor- & Sprite-Schärfe bis `z = 10.5` |

---

## 3. Export-Formate unter `.mapcache/`

### 3.1 Weiche Relief-Basiskacheln (Helium 1B)
- Pfad: `.mapcache/web_base/{papier,farbe,nacht}/{z}/{x}/{y}.jpg` (`z ∈ {2, 3, 4, 5, 6}`, Größe `512×512 px`, JPEG Qualität 88).
- Metadaten: `.mapcache/web_base/meta.json` mit `{ "tile_size": 512, "minzoom": 2, "maxzoom": 6, "styles": ["papier","farbe","nacht"], "bounds": [[w,s],[e,n]] }`.
- **Strikte Reinheit:** Enthält *ausschließlich* Pergamentstruktur, weiche Höhenschummerung, Meerestiefen-Verlauf und regionale Biom-Lasuren. **Keine** harten Küstenkonturen, Flüsse, Straßen, Grenzen, Symbole oder Texte!
- Außerhalb `[0..8192] × [0..5632]` sauber mit der Tiefmeerfarbe des jeweiligen Stils auffüllen (keine harten Ränder).

### 3.2 WebGL-Vektordaten unter `.mapcache/web_vectors/` (Helium 1A)
Alle GeoJSONs verwenden `[lng, lat]` aus `tools/web_export/proj.py:data_to_lnglat(x, y)`.

1. **`coastline.geojson`** (`FeatureCollection`):
   - `properties.kind == "land"`: `Polygon` / `MultiPolygon` aller Landmassen (`water_mask == 0`, mit Inseln). Dient für Land-Fill (optional transparent über Relief) + scharfe Küstenkontur + innere Küstenschattierung.
   - `properties.kind == "wave_1" | "wave_2" | "wave_3"`: `LineString` / `MultiLineString` konzentrischer Küstenwellen-Linien im Meer (`water_mask == 1`) bei ca. `6 px`, `15 px`, `26 px` Küstenabstand.
2. **`lakes.geojson`** (`FeatureCollection`):
   - `Polygon` / `MultiPolygon` mit `properties: { kind: "lake" | "river_body", area_px: number }` aus `water_mask == 2` (Seen) und `water_mask == 3` (breite Ströme/Mündungen).
3. **`rivers.geojson`** (`FeatureCollection`):
   - Alle 4.373 Flüsse aus `.mapcache/import/rivers.json` als `LineString` (Douglas-Peucker-bereinigt mit feiner Toleranz `~0.6–0.9 px`, damit Kurven auch im 12x-Zoom glatt bleiben).
   - `properties: { width_tier: 1 | 2 | 3, max_width: number }` (`3` = große Ströme `max_width >= 4`, `2` = mittlere `2..3`, `1` = kleine Bäche `<= 1`).
4. **`roads.geojson`** (`FeatureCollection`):
   - Alle 10 Straßen aus `assets/karte_stil/roads.json` (`kind: "haupt" | "neben"`, `min_zoom_k: 0.7 | 1.3`) + Mikro-Linien aus `mikro_details.json` (`dotted_paths` -> `kind: "path"`, `dashed_lines` -> `kind: "dashed"`, `fort_walls` -> `kind: "fort_wall"`, `min_zoom_k: 2.5..4.5`).
   - `properties: { name: string, kind: string, min_zoom_k: number }`.
5. **`realms.geojson`**, **`duchies.geojson`**, **`counties.geojson`** (`FeatureCollection`):
   - Extrahiert aus `.mapcache/import/provinces.npy` + `region_tree.json` + `grenzen_ringkrieg.json` + `region_names.json`.
   - Jedes Feature besitzt eine eindeutige Ganzzahl-`id` (Top-Level GeoJSON `feature.id`) sowie:
     - `realms.geojson`: `properties: { title_key, name_de, name_en, base_faction, tier: "realm" }`
     - `duchies.geojson`: `properties: { title_key, realm_key, name_de, name_en, base_faction, tier: "duchy" }`
     - `counties.geojson`: `properties: { title_key, duchy_key, realm_key, name_de, name_en, base_faction, region_key, culture_de, culture_en, terrain, tier: "county", pids_count }`
   - Vereinfachung: Douglas-Peucker so abgestimmt, dass `realms.geojson` < 1.5 MB, `duchies.geojson` < 2.5 MB, `counties.geojson` < 6 MB bleibt und im 12x-Zoom sauber wirkt.
6. **`moria_halls.geojson`** (`FeatureCollection`):
   - Moria-Innenkammern, Gänge und Brücke von Khazad-dûm (ab `3.0x` sichtbar, Detail-Kammern ab `4.2x`), `properties: { kind: "hall"|"passage"|"bridge"|"gate", name_de, name_en, prio: 1|2, min_zoom_k: number }`.

### 3.3 High-Res GPU-Sprites & `symbols.geojson` (Helium 1B)
- Stil-spezifische MapLibre-Sprites unter `.mapcache/web_vectors/sprites/{papier,farbe,nacht}/`:
  - `sprite@2x.png` + `sprite@2x.json` (`pixelRatio: 2`)
  - `sprite.png` + `sprite.json` (`pixelRatio: 1`, 50 %-Version für 1x-Displays)
- Enthält alle handgezeichneten Symbole aus `tools/karte_symbole.py`, `tools/region_kunst.py`, `tools/meer_kunst.py` (Berge inkl. Erebor/Caradhras/Gundabad/Schicksalsberg, Hügel, Laub-/Nadel-/Dschungel-/Uraltbäume, Sümpfe, Dünen, Mordor-Krater/Orklager, Dörfer & Regionaldörfer, Kulturland-Felder, benannte Ruinen, Hobbit-Wahrzeichen Beorns Haus/Steintrolle/Goblinkönig/Carrock, Schiffe, Seeungeheuer, Kompassrose, Städte-/Festungs-Icons).
- `.mapcache/web_vectors/symbols.geojson`: `FeatureCollection` von `Point`-Features mit:
  - `properties: { sprite: string, cat: string, tier: 0|1|2|3|4, min_zoom_k: number, max_zoom_k: number, scale: number, priority: number, name_de?: string, name_en?: string }`.
  - Jeder verwendete `properties.sprite`-Name MUSS exakt als Schlüssel in allen drei `sprite@2x.json` (und `sprite.json`) existieren!

### 3.4 `world_data.json` (Helium 1C)
Pfad: `.mapcache/web_vectors/world_data.json`. Schema:
```json
{
  "map_size": [8192, 5632],
  "total_runtime": 683.0,
  "max_day": 222.0,
  "available_styles": ["papier", "farbe", "nacht"],
  "films": [ { "name_en", "name_de", "short_en", "short_de", "runtime" } ],
  "locations": { "<name>": [x, y] },
  "tracks": [ { "name", "label_de", "label_en", "label_stages", "before", "icon", "color": [r,g,b], "keyframes": [[day, x, y, placeOrNull], ...] } ],
  "fallen": [ { "name", "symbol", "color", "day", "pos": [x,y], "de": {"name","note","with"}, "en": {...} } ],
  "events": [ { "idx", "day", "minute", "film_en", "de": {"date","film","title","text"}, "en": {...} } ],
  "cities": [ { "name_de", "name_en", "x", "y", "tier", "kind", "icon" } ],
  "labels": [ ... ],
  "stil": { ... },
  "other_paths": { "paths": [ ... ] },
  "battles": { "outcome_styles": {...}, "battles": [...], "marches": [...] },
  "fundstuecke": { "regions": {...}, "items": [...] },
  "atmosphere": { ... },
  "mondschrift": { ... },
  "region_infos": { ... },
  "region_names": { ... },
  "war_timeline": {
    "factions": { "<id>": { "de", "en", "fill": [r,g,b,a], "border": [r,g,b,a] } },
    "phases": [
      {
        "day": 0.0,
        "label_de": "...",
        "label_en": "...",
        "county_factions": { "<title_key>": "<faction_id>" },
        "occupied_counties": ["<title_key>"]
      }
    ]
  }
}
```
Alle Koordinaten in `world_data.json` bleiben im kanonischen 1x-Datenraum (`8192 × 5632`). Das Frontend wandelt sie bei Bedarf über `web/js/proj.js` (`dataToLngLat`) um.

---

## 4. HTTP-Server-Schnittstelle (`web/server.py`, Helium 1C)

- CLI:
  - `--host` (Default `127.0.0.1`), `--port` (Default `8765`), `--lan` (setzt Host auf `0.0.0.0` und gibt direkt die lokale LAN-IP-URL `https://<lan-ip>:<port>/` für Safari auf dem iPad aus; das Zertifikat liegt in `.tls/` und kommt nie ins Repo, `http://` wird umgeleitet), `--no-open` (öffnet keinen Browser).
- `ThreadingHTTPServer` mit `request_queue_size = 64`, `daemon_threads = True`, `allow_reuse_address = True`.
- **Gzip-Kompression:** Automatisch für `.geojson`, `.json`, `.js`, `.css`, `.html`, wenn der Client `Accept-Encoding: gzip` sendet.
- **Caching:** `Cache-Control: public, max-age=86400` für `/base/*`, `/data/*`, `/sprites/*`, `/vendor/*`, `/assets/*`.
- **Routen:**
  - `GET /` → `web/index.html`
  - `GET /vendor/<f>`, `/css/<f>`, `/js/<f>` → statisch aus `web/` (sicherer Pfad-Guard gegen `..`-Traversal!)
  - `GET /assets/fonts/<f>` → statisch aus `assets/karte_stil/fonts/`
  - `GET /api/world` → `.mapcache/web_vectors/world_data.json`
  - `GET /api/health` → `{ "ok": true, "styles": [...], "vectors": [...], "base_ready": bool }`
  - `GET /data/<name>.geojson` → `.mapcache/web_vectors/<name>.geojson`
  - `GET /sprites/<style>/<file>` → `.mapcache/web_vectors/sprites/<style>/<file>`
  - `GET /base/<style>/<z>/<x>/<y>.jpg` → `.mapcache/web_base/<style>/<z>/<x>/<y>.jpg` (wenn außerhalb des Kartenausschnitts: gültiges 1×1-JPEG in Tiefmeerfarbe mit `200 OK` statt `404`, damit 0 fehlgeschlagene Requests entstehen!).

---

## 5. Frontend-Architektur & Event-Bus (`web/js/bus.js`)

Alle Frontend-Module sind native ES-Module (`<script type="module">`, kein Bundler).

### Verbindliche DOM-Anker in `web/index.html` (Helium 1D → Welle 2)
- `#map-stage` – Container für die Karte (`position: relative; width: 100%; height: 100%; overflow: hidden; touch-action: none;`)
  - `#map-container` – MapLibre GL JS Mount-Element (`position: absolute; inset: 0;`)
  - `#fx-canvas` – Synchronisierter High-Res Overlay-Canvas für Labels, Atmosphäre & Mondschrift (`position: absolute; inset: 0; pointer-events: none; z-index: 4;`)
- `#info-card` – Touch-freundliche Tap-Infokarte (Region, Schlacht, Fundstück, Leuchtfeuer, Stadt) mit `44×44 px` Schließen-Button.
- `#scale-bar` (`#scale-line`, `#scale-leagues`, `#scale-miles`) – dynamischer Maßstab.

### Modul-Bootstrapping in `web/index.html`
`web/index.html` lädt:
1. `<link rel="stylesheet" href="/vendor/maplibre-gl.css">` und `<link rel="stylesheet" href="/css/hud.css">`
2. `<script src="/vendor/maplibre-gl.js"></script>` (stellt globales `window.maplibregl` bereit)
3. Ein schlankes ES-Module-Entry-Skript (oder direkt `<script type="module">` am Ende von `index.html`), das `/api/world` lädt, `appState.world` setzt, `bus.emit(EV.WORLD_READY, { world })` feuert und die Module initialisiert:
   - `initHUD()` (`hud.js`)
   - `initTimeline()` (`timeline.js`)
   - `initMapEngine()` (`map_engine.js`) – feuert `EV.MAP_READY` sobald `map.on('load')` fertig ist
   - `initRoutesFollow()` (`routes_follow.js`) – lauscht auf `EV.MAP_READY`, `EV.TIME_CHANGE`, `EV.FOLLOW_CHANGE`, `EV.LAYER_CHANGE`, `EV.OTHER_PATH_CHANGE`, `EV.STYLE_CHANGE`
   - `initOverlayFx()` (`overlay_fx.js`) – lauscht auf `EV.MAP_READY`, `EV.CAMERA_MOVE`, `EV.TIME_CHANGE`, `EV.STYLE_CHANGE`, `EV.LANG_CHANGE`, `EV.LAYER_CHANGE`

*(Hinweis für Welle 1D: `index.html` importiert `map_engine.js`, `routes_follow.js`, `overlay_fx.js` fehlertolerant via dynamischem `import()` mit `try/catch`, sodass das HUD schon nach Welle 1 vor dem Bau von Welle 2 sauber lädt und testbar ist!)*

### Exportierte Modul-Signaturen (Welle 2)
- `web/js/map_styles.js`:
  - `export function buildMapStyle(styleName, world)` → vollständiges MapLibre Style-Objekt (`version: 8`, `sprite`, `sources`, `layers`) für `'papier' | 'farbe' | 'nacht'`.
  - `export function buildWarColorExpression(phase, factions, styleName)` → MapLibre `match`-Expression für dynamische Ringkrieg-Färbung auf `counties`.
- `web/js/map_engine.js`:
  - `export function initMapEngine()` → initialisiert `maplibregl.Map`, registriert Zoom/Pan/Touch/Tap/Hover-Handler, Stil- & Layer-Umschaltung, Ringkrieg-Phasen-Updates und `EV.CAMERA_CMD`.
- `web/js/routes_follow.js`:
  - `export function initRoutesFollow()` → rendert Gefährten-Routen (6 Tracks) + 9 Weitere Wege + Siegel + Gefallene als WebGL-Vektor-Quellen/Layer und steuert **Follow-Along** (`Auto (Handlung)`, Gruppen-Klick, Nebenwege, sofortiges Lösen bei manuellem Pan/Touch oder `0`).
- `web/js/film_scenes.js`:
  - Szenenplan für den Film-Modus (`followTarget = "film"`): `filmScene(minute)` → `{ minute, who, de, en }` der Gruppe im Bild, `switchMinute(richtung)` → Minute des nächsten Gruppenwechsels, `cutScene()` vor gewollten Sprüngen.
- `web/js/overlay_fx.js`:
  - `export function initOverlayFx()` → steuert den synchronisierten `#fx-canvas` (High-Res DPR-skaliert, `map.project()`) für messerscharfe Typografie (`Palatino` + `UncialAntiqua`, Kurven, Neigung, `on_dark`, 0 Überlappungen), Moria-Kammernamen, Mondschrift sowie alle Atmosphären-Effekte (Sarumans Sturmregen Isengart → Helms Klamm, Leuchtfeuer von Gondor, Caradhras-Schneesturm, Mordor-Schatten, Auge von Barad-dûr, Schicksalsberg-Ausbruch, Aufklaren).

---

## 6. iPad-, Touch- & Responsive-Anforderungen

- PWA-Meta-Tags in `index.html`: `apple-mobile-web-app-capable="yes"`, `apple-mobile-web-app-status-bar-style="black-translucent"`, `viewport="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"`.
- CSS nutzt `env(safe-area-inset-top/right/bottom/left)`, `overscroll-behavior: none`, `touch-action: none` auf `#map-stage`, `-webkit-tap-highlight-color: transparent`.
- Breakpoints:
  - **Desktop (`>= 1100px`)**: Ruhige Folio-Seitenleiste rechts (`310–340 px`) + kompakte Film-Zeitleiste unten.
  - **iPad Querformat (`768px – 1099px`)**: Einklappbare Overlay-Seitenleiste (Drawer) rechts + touch-optimierte Zeitleiste unten.
  - **iPad Hochformat (`< 768px`)**: Aufklappbares Bottom-Sheet für Datum/Event/Legende/Follow-Along + aufgeräumte Top-Bar mit Safe-Area-Abständen.
- Alle interaktiven Touch-Elemente (Buttons, Event-Punkte, Zeitleisten-Scrubber, Legendenzeilen, Infokarte-Close) mindestens `44×44 px` Touch-Trefferfläche bei `pointer: coarse` / `< 1100px`.
