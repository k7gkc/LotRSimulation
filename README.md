# Middle-earth HUD — The War of the Ring

An interactive Python simulation that shows, on a **real map of Middle-earth**,
**where the groups of the Fellowship are at any point in the film trilogy** —
including how they split after the Fellowship breaks.

The map shows only the moving dots; the names live in the **legend** on the
right-hand panel.

What changed, why, and which person or AI model built it is recorded in
[CHANGELOG.md](CHANGELOG.md) (in German). Rules for AI models working on this
repo are in [AGENTS.md](AGENTS.md).

## Install & run

```bash
cd ~/LotRSimulation
python3 -m pip install -r requirements.txt
python3 middle_earth_hud.py
```

## Controls

| Key / action            | Effect                                       |
|-------------------------|----------------------------------------------|
| Play/Stop button        | start / stop (bottom-left; ▶ when stopped, ■ when running) |
| `Space`                 | play / pause                                 |
| `Left` / `Right`        | skip back / forward (hold = faster)          |
| `+` / `-`               | change playback speed (1× … 1000×)           |
| drag the speed slider   | set the speed (bottom-right, top)            |
| drag the zoom slider    | zoom the map 1× … 100× (bottom-right, lower) |
| mouse wheel on the map  | zoom in/out toward the cursor                |
| drag on the map         | pan when zoomed in (the gauntlet cursor closes into a fist and grabs the map) |
| `0`                     | reset zoom to 1× (journey view)              |
| `F` / `F11`             | toggle fullscreen (also top-right button)    |
| `Tab`                   | show / hide sidebar (also top-right button)  |
| `L`                     | switch language DE / EN (also top-right btn) |
| `B`                     | toggle dynamic War of the Ring borders       |
| click/drag the timeline | jump to any moment (bottom-left)             |
| `R`                     | reset to the start                           |
| `Esc`                   | quit                                         |
| hover a route / legend  | highlight that group's route and name its stations |

## Real film runtime

The clock runs along the **extended-edition runtime** of the whole trilogy
(FotR 3:48 + TTT 3:55 + RotK 4:23 = **12:06 h**, 726 min). Events sit at their
approximate position within that runtime, so you could play the HUD alongside
the films.

- **Speed** is a factor of real time: **1×** = real time (a full run takes ~12 h),
  **1000×** = a full run in ~44 s. The slider is logarithmic, so 1 / 10 / 100 /
  1000 are evenly spaced.
- The HUD shows the current film and a timecode, e.g. `The Two Towers · 1:23:45 / 3:55:00`.

## What you see

- **Real Middle-earth map** as the background, covering the key locations
  (Shire → Rivendell → Moria → Lothlórien → Rohan → Gondor → Mordor).
- **Moving dots** for the groups that split when the Fellowship breaks:
  *The Fellowship* → *Frodo & Sam*, *Aragorn/Legolas/Gimli*, *Merry & Pippin*
  and *Gandalf the White*. No text on the map — see the legend.
- **Curved routes** drawn as smooth (centripetal Catmull-Rom) splines through the
  waypoints, following the terrain (Anduin, mountains, the Paths of the Dead) like
  a hand-drawn paths map. A keyframe in `data.py` may be a place name *or* a raw
  `(x, y)` waypoint that bends the route along a river or mountain range.
- **Fallen characters** get a memorial symbol where they fall. *Boromir* is
  marked with the **Horn of Gondor** at Amon Hen from the breaking of the
  Fellowship on, and the legend lists him with a † dagger. (Add more in
  `data.py` → `FALLEN`; each entry picks a `symbol` — `"horn"` or `"sword"`.)
- **HUD panel** on the right: date, film + timecode, current event, and a
  **legend** with a colour swatch and name for each group (plus where it is).
- **Bottom bar**: a **timeline** (left) with event markers and colour-coded film
  segments (FotR / TTT / RotK), and on the right a **speed slider** and a
  **zoom slider** (1× … 100×).

## Routes

Routes are drawn like in a navigation app, but in ink on parchment: the part a
group has already travelled is a solid line with an ink border and direction
arrows, the road still ahead is a dashed quill line, and the current position is
the group's seal with its emblem: an Elven star for the Fellowship, the One Ring
for Frodo & Sam, Anduril for Aragorn, Legolas & Gimli, a Lorien leaf brooch for
Merry & Pippin and a wizard's hat for Gandalf (set via `"icon"` in `data.py`).
Seals of groups at the same place are fanned out so none is hidden. Every station on a route is marked: filled in the
group's colour once reached, hollow before. **Hover** a route on the map or its
entry in the legend to highlight it (the other routes fade) and show the names
of its stations.

## Zoom

Use the **zoom slider** (bottom-right, 1× … 100×, logarithmic) or the **mouse
wheel** over the map to zoom toward the cursor. When zoomed in, **drag the map**
to pan around; press `0` to reset to the full map. The dots, routes and the
Boromir medallion keep a constant screen size so they stay readable at any zoom.
When zoomed in, the map is re-drawn from the vector original
(`assets/middle_earth.svg`), so it stays sharp at every zoom level. Rendering
happens in the background and covers a little more than the visible area, so
panning stays sharp; right after a zoom step the previous image is briefly
scaled until the new one is ready (a fraction of a second).

## Fine-tuning place positions (calibration)

The default place coordinates were measured against the map but may not sit
perfectly. To fine-tune them:

```bash
python3 middle_earth_hud.py --calibrate
```

Click each place as it is named (`N` = skip, `Backspace` = back, `Esc` = save).
The result is written to `locations.json` and from then on overrides the
defaults automatically.

## Files

- `middle_earth_hud.py` — main program (rendering, controls, HUD, calibration).
- `data.py` — places, group routes and events. **Edit here** to change locations,
  dates or event texts.
- `assets/middle_earth_bg.png` — background map (composited onto parchment).
- `assets/middle_earth.svg` — vector original of the map, used for sharp zooming
  (optional: without it, zooming falls back to the PNG).
- `assets/MAP_LICENSE.txt` — source & licence of the map.
- `locations.json` — created only by calibration (optional).

## High-res map in the browser (version 3)

The high-res map is a separate vector map for the browser (MapLibre GL JS, bundled). It has three styles, zooms up to
24×, shows armies, battles and beacons, and has a film mode in which the camera follows the scenes. Mountains, places,
forests, armies and travellers are 3D bodies drawn by our own code. Hold the right mouse button and drag to turn and tilt
the map (two fingers on a tablet), press `N` for the view from above. It runs with the Python standard library alone, no
packages needed.

```bash
python3 web/server.py          # opens http://127.0.0.1:8765/
python3 web/server.py --lan    # also for phones and tablets in the same network
```

It needs the map data in `.mapcache/web_base/` and `.mapcache/web_vectors/`. They are not part of this repository, see
the next section. With `--lan` the server makes its own certificate, so the browser shows a warning the first time. If the map looks flat, the data is older than the code: the 3D terrain is
`.mapcache/web_vectors/gebirge.bin`.

## Custom detailed map (optional, private CK3 data)

In addition to the built-in Wikimedia map (`--map wikimedia`), the HUD supports a
**self-drawn high-resolution Middle-earth map** (16,384 × 11,264 px tile pyramid,
styled after *Realms in Exile* parchment maps) with zoom-dependent region hover,
HUD region display (`zieht durch: Westfold (Rohan)`) and timeline-driven War of
the Ring borders.

> **Private use only:** The geography of this map (coastlines, rivers, terrain,
> region borders) comes from the Crusader Kings III mod
> [*LotR: Realms in Exile*](https://steamcommunity.com/sharedfiles/filedetails/?id=2291024373)
> by its development team. Paper, symbols, lettering and landmarks are drawn by
> our own code; no mod graphics are used.
>
> Neither the mod data folder (`../ck3-kartendaten/`) nor the generated cache
> (`.mapcache/`) is part of this repository, and they must not be published
> (no commits, no public uploads). Passing the generated cache on privately and
> non-commercially, e.g. to a friend, is fine, as long as the mod is credited
> with the link above.
>
> **Using a cache you were given:** put the folder `.mapcache/` (at least
> `tiles/` and `import/` for the Pygame map, `web_base/` and `web_vectors/` for the
> browser map) into the repository folder and start either of them. No CK3, mod or build step is needed.

### Setup & build (optional)

1. Install optional map-generation dependencies:
   ```bash
   python3 -m pip install -r requirements-karte.txt
   ```
2. Import geographical data into `.mapcache/import/`:
   ```bash
   python3 tools/karte_import.py --map-data ../ck3-kartendaten
   ```
3. Draw the 5-level 512-px tile pyramid into `.mapcache/tiles/`:
   ```bash
   python3 tools/karte_zeichnen.py
   ```
4. Launch the simulation (uses the custom map automatically when `.mapcache/tiles/` exists):
   ```bash
   python3 middle_earth_hud.py --map eigene --lang de
   # Fallback without mod data / Pillow / numpy:
   python3 middle_earth_hud.py --map wikimedia
   ```

### Working on the web map in packages

Several AI models can work on the web map in parallel. Each package is a task across the whole map (scenes, buildings, landscape, polish) with its own code in `web/js/pakete/` and its own brief and log in `pakete/` (German). The finished split into four areas lives in `web/js/areas/` and `bereiche/`.

- `python tools/pakete.py start <package|alle>` creates a separate folder and branch per package next to this repo.
- `python tools/pakete.py pruefen <package>` checks that only the package's own files changed.
- `/bereich.html?area=<area or package>` on the web map server shows all its drawings and checks their data.
- `/js/ansichten.html` shows places seen from north, east, south and west side by side. Options: `?name=Edoras,Bree`, `?was=funde&quer=3&zelle=100&ab=0&n=45` for small finds.
- `/modelle.html` shows which AI model built what: packages, areas, steps, logs and shared versions. `python tools/modelle.py` prints the same.
- If scattered details are missing after an update, run `python tools/web_export/export_ground.py` once.
- If the mountains look like single drawn peaks instead of ranges with ridges and valleys, run `python tools/web_export/export_gebirge.py` once (about a minute).

### Fixed places, roads and routes

- `assets/karte_stil/wege.json` holds every road with fixed coordinates and says which stage of a character's journey follows which road. Drawn roads and routes come from this one file.
- `assets/karte_stil/orte.json` pins the final position of every named place, `assets/karte_stil/gelaende.json` holds our own mountains, hills, woods and marshes.
- After a change run `python tools/web_export/build_all.py`, or only `wege.py`, `gelaende.py` and `export_world_data.py` from that folder.
- `python tests/karte_fest.py` reports anything that moved. After an intended move, run it once with `--merken`.
- River courses come from the mod data and are not part of the repository. The check only makes sure that fords and bridges sit on them.

## Automated test suite (Prüfstand)

Run the full headless test suite (smoke test across all 3 map modes, fixed-state
screenshots + HTML gallery, 1440×860 performance check, review regression tests
F1/F3/F4/F8, data/translation/calendar validation, and fixed places, roads
and routes of the web map) with a single command:

```bash
python3 tools/pruefen.py
```

Screenshots and the performance history log are written outside the repository
under `../pruefbilder/`. Use `--bilder-out <dir>` to override the image output
directory or `--skip-bilder` for a quick check without rendering screenshots.

## Map & font licences

- The geography of the custom map comes from the CK3 mod
  [*LotR: Realms in Exile*](https://steamcommunity.com/sharedfiles/filedetails/?id=2291024373)
  (see above). This project is not endorsed by the mod team, Paradox Interactive
  or the Tolkien Estate.
- The fallback map is from **Wikimedia Commons** ("Map of Middle-Earth", author: *k1tesurfen*)
  and is licensed under **CC BY-SA 4.0**. See `assets/MAP_LICENSE.txt`.
- The map font **Uncial Antiqua** (`assets/karte_stil/fonts/UncialAntiqua-Regular.ttf`)
  is licensed under the **SIL Open Font License 1.1** (`assets/karte_stil/fonts/OFL-UncialAntiqua.txt`).

## Timeline

The chronology follows Tolkien's dates for the War of the Ring (T.A. 3018–3019).
Day 0 is Frodo's departure from Bag End (Sep 23, 3018); the end is Aragorn's
coronation (May 1, 3019).
# LotRSimulation
