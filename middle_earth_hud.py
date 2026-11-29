"""
Middle-earth HUD - a small interactive simulation of the War of the Ring.

On a real map of Middle-earth (Wikimedia Commons, CC BY-SA 4.0, author: k1tesurfen)
it shows where the groups of the Fellowship are at a given point in the film
trilogy. The clock runs along the EXTENDED EDITION runtime of all three films,
so at 1x speed a full run lasts as long as watching the extended trilogy.
The map shows only moving dots; the names live in the legend (right panel).

Controls:
    Play/Stop btn  click the button at the bottom-left to start / stop
    Space          play / pause
    Left arrow     skip back        (hold: faster)
    Right arrow    skip forward     (hold: faster)
    + / -          change playback speed (1x .. 1000x)
    Speed slider   drag in the bottom-right to set the speed
    Timeline       click/drag in the bottom-left to jump to a moment
    R              reset to the start
    Esc / window   quit

Calibrate place positions:
    python3 middle_earth_hud.py --calibrate
"""

import io
import os
import re
import sys
import json
import math
import time
import threading
from collections import OrderedDict
import pygame

import data as _data_mod
from data import LOCATIONS, TRACKS, EVENTS, MAX_DAY, FILMS, TOTAL_RUNTIME, FALLEN
from map_config import parse_app_args, resolve_map_selection
from i18n import tr, tr_film, tr_track_name, tr_location, tr_at_location, tr_fallen, tr_event

LANG = "de"                       # E3: Deutsch Standard, umschaltbar auf Englisch ('en')
HOVER_REGION = None               # (tier, idx, name, parent) unter dem Mauszeiger
SELECTED_REGION = None            # (tier, idx) fest angeklickte Region für Detailfenster
_DETAIL_CARD_RECT = None          # aktuelles Rechteck des Detailfensters links unten
_DETAIL_CLOSE_RECT = None         # Schließen-Knopf (×) im Detailfenster
REGION_OV = None                  # RegionOverlay-Instanz im Modus 'eigene' (oder None)
WAR_BORDERS = None                # WarBorders-Instanz (Schritt 6b / E2)
MAP_LABELS = None                 # Dynamische zweisprachige Kartenbeschriftungen (DE/EN)
CITY_ICONS = None                 # Handgezeichnete Städte- & Festungs-Icons ab Regionen-Zoom
MAP_ART = None                    # Kartenschmuck (Kompassrose, Maßstab, Rahmen, Kartusche, Schiffe, B.2)
MOON_RUNES = None                 # Versteckte Mondschrift (Moria-Westtor & Lórien-Spiegel, B.3)
ATMOSPHERE = None                 # Atmosphäre auf der Zeitleiste (Leuchtfeuer, Schatten, Sturm, Auge, Paket C)
OTHER_PATHS = None                # Weitere Wege (Schwarze Reiter, Gollum, Uruk-hai, Korsaren, Morgul, D.1)
OTHER_PATH_ROWS = []              # [(pygame.Rect, path_id)] für Einzel-Umschalter in der Legende
BATTLES = None                    # Schlachten & Heereszüge (Paket D.2 & D.3)
SHOW_WAR_BORDERS = True           # Dynamische Ringkrieg-Grenzen standardmäßig aktiv (Taste B)
SHOW_MAP_ART = True               # Kartenschmuck standardmäßig aktiv (Taste K)
SHOW_ATMOSPHERE = True            # Atmosphäre (Taste A, Paket C)
SHOW_OTHER_PATHS = True           # Weitere Wege (Taste W, Paket D)
SHOW_BATTLES = True               # Schlachten & Heereszüge (Taste S, Paket D)
LAYERS_MENU_OPEN = False          # Aufgeklapptes Ebenen-Menü oben rechts (Regel 6)
SHOW_HELP = False                 # Tasten-Hilfe-Einblendung (Taste H, Regel 6)
_LAYER_ITEM_RECTS = []            # [(rect, layer_id)] für Klicks im Ebenen-Menü
MAP_STYLE = "papier"              # 'papier' (Pergament-Look) oder 'farbe' (Tolkien-Farb-Atlas, Taste C)
_TILE_MAPS = {}                   # {'papier': TileMap, 'farbe': TileMap} für sofortiges Umschalten

# Gedeckte, harmonische Tolkien-Atlas-Pigmente für die Routen auf der eigenen Pergamentkarte
_TOLKIEN_TRACK_COLORS = {
    "The Fellowship":           (196, 148, 56),   # Antikes Wappengold
    "Frodo & Sam":              (164, 54, 46),    # Tiefes Krapprot / Siegellack
    "Aragorn, Legolas & Gimli": (54, 96, 142),    # Gondor- & Waldläufer-Stahlblau
    "Pippin":                   (72, 128, 74),    # Auenland-/Lórien-Moosgrün
    "Merry":                    (172, 102, 48),   # Warmes Rohan-Ocker / Kupferbraun
    "Gandalf the White":        (228, 222, 206),  # Warmes Silber-Elfenbein
}

# --------------------------------------------------------------------------- Paths
REPO_DIR = os.path.dirname(os.path.abspath(__file__))
ASSET_DIR = os.path.join(REPO_DIR, "assets")
BG_PATH = os.path.join(ASSET_DIR, "middle_earth_bg.png")
SVG_PATH = os.path.join(ASSET_DIR, "middle_earth.svg")   # vector original, sharp when zoomed
CALIB_PATH = os.path.join(REPO_DIR, "locations.json")
EIGENE_LOCS_PATH = os.path.join(REPO_DIR, "locations_eigene_karte.json")

# --------------------------------------------------------------------------- Layout (E1: skalierbar, Vollbild, Sidebar)
WIN_W = 1440                      # größeres Standardfenster (wird ggf. an Bildschirmgröße angepasst)
WIN_H = 860
PANEL_W = 360                     # rechte Seitenleiste (ein-/ausblendbar)
SLIDER_W = 360                    # Breite der Regler in der unteren Leiste
BAR_H = 100                       # untere Leiste (Zeitleiste links, Regler rechts)
SIDEBAR_OPEN = True
FULLSCREEN = False
_WINDOWED_SIZE = (WIN_W, WIN_H)

MAP_W = WIN_W - PANEL_W           # aktive Breite des Kartenbereichs (dynamisch)
MAP_H = WIN_H - BAR_H             # aktive Höhe des Kartenbereichs (dynamisch)

# Kanonischer Kartenraum (1000 x 1000*H/W) – garantiert verzerrungsfreies 1:1-Seitenverhältnis
MAP_MODE = "wikimedia"
MAP_SRC_W = 1280
MAP_SRC_H = 960
BASE_W = 1000.0
BASE_H = 750.0

# Startausschnitt „Reisegebiet“ auf der eigenen CK3-Karte (Auenland bis Mordor/Pelargir)
JOURNEY_CX_NORM = 0.432           # ca. x=3540 / 8192
JOURNEY_CY_NORM = 0.275           # ca. y=1550 / 5632
JOURNEY_W_NORM = 0.270            # ca. 2212 Datenpixel Breite
JOURNEY_H_NORM = 0.270            # ca. 1520 Datenpixel Höhe

# --------------------------------------------------------------------------- Speed / zoom
SPEED_MIN = 1.0
SPEED_MAX = 1000.0
ZOOM_MIN = 1.0
ZOOM_MAX = 100.0

# Camera: zoom factor (1.0 = Startansicht) and centre in BASE_W x BASE_H coordinates.
ZOOM = 1.0
CAM_X = BASE_W / 2
CAM_Y = BASE_H / 2
_PX_PER_BASE_1X = 1.0             # Bildschirm-Pixel je Base-Pixel bei ZOOM = 1.0
_LAST_ZOOM_TS = 0.0               # Zeitstempel der letzten Zoomänderung (Review F2: schneller Zoom-Modus)
ZOOM_SETTLE_S = 0.16              # Nach 160 ms ohne Zoomänderung werden Ebenen scharf neu gerendert


def is_zooming():
    return (time.monotonic() - _LAST_ZOOM_TS) < ZOOM_SETTLE_S

# --------------------------------------------------------------------------- Colours
PANEL_BG  = (24, 22, 28)
PANEL_BG2 = (34, 31, 40)
HUD_TEXT  = (224, 218, 206)
HUD_DIM   = (150, 144, 132)
GOLD      = (214, 178, 96)
PARCHMENT = (244, 238, 222)

FILM_COLORS = {
    "The Fellowship of the Ring":   (196, 158, 96),
    "The Two Towers":               (120, 150, 110),
    "The Return of the King":       (196, 120, 90),
}

# Event anchors that map film-minutes <-> story-days (both monotonic).
EV_MIN = [ev[1] for ev in EVENTS]
EV_DAY = [ev[0] for ev in EVENTS]


# --------------------------------------------------------------------------- Maths / data
def lerp(a, b, t):
    return a + (b - a) * t


def eff_scale():
    """Bildschirm-Pixel pro Base-Pixel beim aktuellen Zoom."""
    return _PX_PER_BASE_1X * ZOOM


def update_layout(win_w, win_h):
    """Aktualisiert Viewport, Seitenverhältnis-Skalierung und Zoomgrenzen verzerrungsfrei."""
    global WIN_W, WIN_H, MAP_W, MAP_H, SLIDER_W, _PX_PER_BASE_1X, ZOOM_MIN, ZOOM_MAX, ZOOM
    WIN_W = max(1, int(win_w))
    WIN_H = max(1, int(win_h))
    MAP_W = max(240, WIN_W - (PANEL_W if SIDEBAR_OPEN else 0))
    MAP_H = max(200, WIN_H - BAR_H)
    SLIDER_W = PANEL_W if SIDEBAR_OPEN else min(340, max(220, WIN_W // 4))

    if MAP_MODE == "eigene":
        jw = JOURNEY_W_NORM * BASE_W
        jh = JOURNEY_H_NORM * BASE_H
        _PX_PER_BASE_1X = min(MAP_W / jw, MAP_H / jh)
        # Herauszoomen bis ganz Mittelerde vollständig ins Kartenfenster passt
        fit_all = min(MAP_W / BASE_W, MAP_H / BASE_H)
        ZOOM_MIN = max(0.18, fit_all / _PX_PER_BASE_1X)
        # Benutzerfreundlicher Höchstzoom: bis ~5.5x (exakte 1:1-Schärfe, sanfte Regler-Kurve)
        native_max = (MAP_SRC_W / BASE_W) / _PX_PER_BASE_1X
        ZOOM_MAX = max(3.2, min(5.5, native_max))
    else:
        _PX_PER_BASE_1X = min(MAP_W / BASE_W, MAP_H / BASE_H)
        ZOOM_MIN = 1.0
        ZOOM_MAX = 100.0

    ZOOM = max(ZOOM_MIN, min(ZOOM_MAX, ZOOM))
    clamp_camera()


def reset_view():
    """Setzt Kamera & Zoom auf die Startansicht (1x Reisegebiet bzw. Gesamtkarte)."""
    global ZOOM, CAM_X, CAM_Y
    ZOOM = max(ZOOM_MIN, min(ZOOM_MAX, 1.0))
    if MAP_MODE == "eigene":
        CAM_X = JOURNEY_CX_NORM * BASE_W
        CAM_Y = JOURNEY_CY_NORM * BASE_H
    else:
        CAM_X = BASE_W / 2
        CAM_Y = BASE_H / 2
    clamp_camera()


def world(p):
    """Normalised (0..1) map coordinate -> screen pixel, through the zoom camera."""
    bx, by = p[0] * BASE_W, p[1] * BASE_H
    sc = eff_scale()
    return (int((bx - CAM_X) * sc + MAP_W / 2),
            int((by - CAM_Y) * sc + MAP_H / 2))


def screen_to_base(sx, sy):
    """Screen pixel in the map area -> base map pixel (0..BASE_W, 0..BASE_H)."""
    sc = eff_scale()
    return ((sx - MAP_W / 2) / sc + CAM_X, (sy - MAP_H / 2) / sc + CAM_Y)


def screen_to_norm(sx, sy):
    """Screen pixel in the map area -> normalised (0..1, 0..1) map coordinate."""
    bx, by = screen_to_base(sx, sy)
    return (bx / BASE_W, by / BASE_H)


def clamp_camera():
    """Keep the viewport inside the map; auto-centres when fully zoomed out."""
    global CAM_X, CAM_Y
    sc = eff_scale()
    hw, hh = MAP_W / (2 * sc), MAP_H / (2 * sc)
    CAM_X = BASE_W / 2 if hw >= BASE_W / 2 else min(max(CAM_X, hw), BASE_W - hw)
    CAM_Y = BASE_H / 2 if hh >= BASE_H / 2 else min(max(CAM_Y, hh), BASE_H - hh)


def set_zoom(z, focus=None):
    """Set the zoom factor, keeping the point under `focus` (screen px) fixed."""
    global ZOOM, CAM_X, CAM_Y, _LAST_ZOOM_TS
    z = max(ZOOM_MIN, min(ZOOM_MAX, z))
    if abs(z - ZOOM) > 1e-6:
        _LAST_ZOOM_TS = time.monotonic()
    if focus is not None:
        bx, by = screen_to_base(*focus)
        ZOOM = z
        sc = eff_scale()
        CAM_X = bx - (focus[0] - MAP_W / 2) / sc
        CAM_Y = by - (focus[1] - MAP_H / 2) / sc
    else:
        ZOOM = z
    clamp_camera()


def zoom_to_pos(z):
    if ZOOM_MAX <= ZOOM_MIN:
        return 0.0
    return max(0.0, min(1.0, math.log10(max(z, ZOOM_MIN) / ZOOM_MIN) / math.log10(ZOOM_MAX / ZOOM_MIN)))


def pos_to_zoom(pos):
    pos = max(0.0, min(1.0, pos))
    return max(ZOOM_MIN, min(ZOOM_MAX, ZOOM_MIN * (ZOOM_MAX / ZOOM_MIN) ** pos))


def minute_to_day(minute):
    """Map a film-runtime minute to the equivalent story day via the event anchors."""
    if minute <= EV_MIN[0]:
        return EV_DAY[0]
    if minute >= EV_MIN[-1]:
        return EV_DAY[-1]
    for i in range(len(EV_MIN) - 1):
        if EV_MIN[i] <= minute <= EV_MIN[i + 1]:
            f = (minute - EV_MIN[i]) / (EV_MIN[i + 1] - EV_MIN[i])
            return EV_DAY[i] + f * (EV_DAY[i + 1] - EV_DAY[i])
    return EV_DAY[-1]


def kf_xy(loc):
    """A keyframe target is either a place name or a raw (x, y) waypoint."""
    return LOCATIONS[loc] if isinstance(loc, str) else loc


def track_active(track, day):
    kfs = track["keyframes"]
    return kfs[0][0] <= day <= kfs[-1][0]


SEG_SAMPLES = 10          # line segments drawn per route leg (smoothness of the curve)


def _cr_segment(p0, p1, p2, p3, t, alpha=0.5):
    """Point on a centripetal Catmull-Rom spline segment p1->p2 (t in 0..1)."""
    def tnext(ti, a, b):
        return ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** (alpha * 0.5) + ti

    def at(a, b, ta, tb, tt):
        if tb == ta:
            return a
        w = (tb - tt) / (tb - ta)
        return (a[0] * w + b[0] * (1 - w), a[1] * w + b[1] * (1 - w))

    t0 = 0.0
    t1 = tnext(t0, p0, p1)
    t2 = tnext(t1, p1, p2)
    t3 = tnext(t2, p2, p3)
    tt = t1 + (t2 - t1) * t
    a1 = at(p0, p1, t0, t1, tt)
    a2 = at(p1, p2, t1, t2, tt)
    a3 = at(p2, p3, t2, t3, tt)
    b1 = at(a1, a2, t0, t2, tt)
    b2 = at(a2, a3, t1, t3, tt)
    return at(b1, b2, t1, t2, tt)


def _control_points(track):
    return [kf_xy(loc) for _, loc in track["keyframes"]]


def cr_eval(pts, seg, t):
    """Evaluate the spline on leg `seg` (between pts[seg] and pts[seg+1])."""
    n = len(pts)
    p0 = pts[max(0, seg - 1)]
    p1 = pts[seg]
    p2 = pts[seg + 1]
    p3 = pts[min(n - 1, seg + 2)]
    return _cr_segment(p0, p1, p2, p3, t)


def track_position(track, day):
    """Smooth (spline) normalised (x, y) position of a group on the given story day."""
    kfs = track["keyframes"]
    pts = _control_points(track)
    if day <= kfs[0][0]:
        return pts[0]
    if day >= kfs[-1][0]:
        return pts[-1]
    for i in range(len(kfs) - 1):
        d0, d1 = kfs[i][0], kfs[i + 1][0]
        if d0 <= day <= d1:
            t = 0 if d1 == d0 else (day - d0) / (d1 - d0)
            return cr_eval(pts, i, t)
    return pts[-1]


def full_spline(track):
    """Dense polyline (normalised) for the entire route."""
    pts = _control_points(track)
    out = [pts[0]]
    for i in range(len(pts) - 1):
        for s in range(1, SEG_SAMPLES + 1):
            out.append(cr_eval(pts, i, s / SEG_SAMPLES))
    return out


def traveled_spline(track, day):
    """Dense polyline (normalised) of the route already travelled by `day`."""
    kfs = track["keyframes"]
    pts = _control_points(track)
    out = [pts[0]]
    for i in range(len(kfs) - 1):
        d0, d1 = kfs[i][0], kfs[i + 1][0]
        if day >= d1:
            for s in range(1, SEG_SAMPLES + 1):
                out.append(cr_eval(pts, i, s / SEG_SAMPLES))
        elif day > d0:
            t = (day - d0) / (d1 - d0)
            for s in range(1, SEG_SAMPLES + 1):
                out.append(cr_eval(pts, i, t * s / SEG_SAMPLES))
            break
        else:
            break
    return out


def current_event_with_idx(minute):
    """Latest (index, event) whose film_minute <= current film time."""
    cur_i, cur = 0, EVENTS[0]
    for i, ev in enumerate(EVENTS):
        if ev[1] <= minute:
            cur_i, cur = i, ev
        else:
            break
    return cur_i, cur


def current_event(minute):
    """Latest event whose film_minute <= current film time."""
    return current_event_with_idx(minute)[1]


def track_label(track, day):
    """Legend name of a group on `day` (a group can be renamed, e.g. when
    Merry & Pippin part ways and only Pippin goes on with this route)."""
    name = track["name"]
    for d, label in track.get("label", []):
        if day >= d:
            name = label
    return name


def nearest_location(track, day):
    # Only named keyframes count as "places" (skip raw (x, y) curve waypoints).
    named = [kf for kf in track["keyframes"] if isinstance(kf[1], str)]
    best = named[0]
    for kf in named:
        if abs(kf[0] - day) < abs(best[0] - day):
            best = kf
    return best[1]


def split_minute(minute):
    """Which film are we in? Returns (name, short, minute_into_film, film_runtime)."""
    off = 0
    for name, short, rt in FILMS:
        if minute < off + rt:
            return name, short, minute - off, rt
        off += rt
    name, short, rt = FILMS[-1]
    return name, short, rt, rt


def fmt_tc(minutes):
    """Minutes (float) -> H:MM:SS timecode."""
    s = int(round(minutes * 60))
    return f"{s // 3600}:{(s % 3600) // 60:02d}:{s % 60:02d}"


# --------------------------------------------------------------------------- Speed (log scale)
def speed_to_pos(speed):
    return math.log10(speed / SPEED_MIN) / math.log10(SPEED_MAX / SPEED_MIN)


def pos_to_speed(pos):
    pos = max(0.0, min(1.0, pos))
    return max(SPEED_MIN, min(SPEED_MAX, SPEED_MIN * (SPEED_MAX / SPEED_MIN) ** pos))


def fmt_speed(speed):
    return f"{speed:.0f}x" if speed >= 10 else f"{speed:.1f}x"


def fmt_zoom_label(z):
    """Benutzerfreundliche Zoom-Anzeige inkl. aktiver Detailstufe."""
    val = f"{z:.1f}x"
    if MAP_MODE != "eigene":
        return val
    if z < 0.70:
        tier = tr(LANG, "zoom_tier_world")
    elif z < 1.50:
        tier = tr(LANG, "zoom_tier_overview")
    elif z < 2.35:
        tier = tr(LANG, "zoom_tier_regions")
    else:
        tier = tr(LANG, "zoom_tier_details")
    return f"{val} · {tier}"


# --------------------------------------------------------------------------- Calibration & Map Coordinates I/O
def load_calibration():
    """If a locations.json exists, it overrides the default Wikimedia place positions."""
    if os.path.exists(CALIB_PATH):
        try:
            with open(CALIB_PATH, encoding="utf-8") as f:
                data = json.load(f)
            for name, xy in data.items():
                if name in LOCATIONS:
                    LOCATIONS[name] = (float(xy[0]), float(xy[1]))
            return True
        except (ValueError, OSError) as exc:
            print("Could not load locations.json:", exc)
    return False


def _eval_tps_fallback(tps_cfg, pt):
    """Wertet den gespeicherten Thin-Plate-Spline (Wikimedia -> eigene Karte) rein in Python aus (Review F6)."""
    ctrl = tps_cfg["ctrl"]
    w = tps_cfg["weights"]
    n = len(ctrl)
    px, py = float(pt[0]), float(pt[1])
    ox = w[n][0] + w[n + 1][0] * px + w[n + 2][0] * py
    oy = w[n][1] + w[n + 1][1] * px + w[n + 2][1] * py
    for i in range(n):
        dx = px - ctrl[i][0]
        dy = py - ctrl[i][1]
        r2 = dx * dx + dy * dy
        if r2 > 1e-18:
            u = 0.5 * r2 * math.log(r2)
            ox += u * w[i][0]
            oy += u * w[i][1]
    return (ox, oy)


def load_eigene_coordinates():
    """Lädt Orte und umgerechnete Wegpunkte für die eigene Karte aus locations_eigene_karte.json."""
    if not os.path.isfile(EIGENE_LOCS_PATH):
        print(f"[Karte] Hinweis: {EIGENE_LOCS_PATH} fehlt – nutze Standard-Koordinaten.")
        return False
    try:
        with open(EIGENE_LOCS_PATH, encoding="utf-8") as f:
            payload = json.load(f)
    except (OSError, ValueError) as exc:
        print(f"[Karte] Konnte {EIGENE_LOCS_PATH} nicht laden:", exc)
        return False

    tps_cfg = payload.get("tps_fallback")
    has_tps = isinstance(tps_cfg, dict) and "ctrl" in tps_cfg and "weights" in tps_cfg

    # 1. LOCATIONS überschreiben (unbekannte neue Orte per TPS-Rückfall umrechnen) + Tolkien-Routenfarben
    locs_payload = payload.get("locations", {})
    for name in list(LOCATIONS.keys()):
        if name in locs_payload:
            xy = locs_payload[name]
            LOCATIONS[name] = (float(xy[0]), float(xy[1]))
        elif has_tps:
            LOCATIONS[name] = _eval_tps_fallback(tps_cfg, LOCATIONS[name])
    for track in TRACKS:
        if track["name"] in _TOLKIEN_TRACK_COLORS:
            track["color"] = _TOLKIEN_TRACK_COLORS[track["name"]]

    # 2. Wegpunkt-Listen (in data.py) -> für saubere Zuordnung von rohen (x,y)-Keyframes
    wp_map = {}
    new_wps = payload.get("waypoints", {})
    for list_name, new_pts in new_wps.items():
        old_pts = getattr(_data_mod, list_name, None)
        if not old_pts or not new_pts:
            continue
        # Falls Anzahl leicht abweicht (z. B. Anduin-Nachführung), längs der neuen Liste interpolieren
        n_old = len(old_pts)
        n_new = len(new_pts)
        for i, op in enumerate(old_pts):
            t = 0.0 if n_old <= 1 else i / (n_old - 1)
            fidx = t * (n_new - 1)
            j0 = int(math.floor(fidx))
            j1 = min(n_new - 1, j0 + 1)
            frac = fidx - j0
            nx = new_pts[j0][0] * (1 - frac) + new_pts[j1][0] * frac
            ny = new_pts[j0][1] * (1 - frac) + new_pts[j1][1] * frac
            wp_map[(round(op[0], 4), round(op[1], 4))] = (nx, ny)

    # 3. Inline-Wegpunkte (einzelne manuelle (x, y) in TRACKS)
    for k, xy in payload.get("inline_waypoints", {}).items():
        parts = k.split(",")
        if len(parts) == 2:
            wp_map[(round(float(parts[0]), 4), round(float(parts[1]), 4))] = (float(xy[0]), float(xy[1]))

    # 4. Hochauflösende Etappen (legs) + Fallback auf wp_map in TRACKS einsetzen
    legs = payload.get("legs", {})
    for track in TRACKS:
        kfs = track["keyframes"]
        new_kfs = []
        i = 0
        n_kf = len(kfs)
        while i < n_kf:
            day_i, loc_i = kfs[i]
            if isinstance(loc_i, str):
                new_kfs.append((day_i, loc_i))
                # Nächsten benannten Ort suchen (dazwischen liegen ggf. alte grobe Wegpunkte)
                j = i + 1
                while j < n_kf and not isinstance(kfs[j][1], str):
                    j += 1
                if j < n_kf:
                    day_j, loc_j = kfs[j]
                    leg_key = f"{loc_i}->{loc_j}"
                    # Gandalf reitet ab Edoras nach Norden zu Éomer (eigene Inline-Wegpunkte statt direkter Straße)
                    use_leg = not (track["name"] == "Gandalf the White" and leg_key == "Edoras->Helm's Deep")
                    leg_pts = legs.get(leg_key) if use_leg else None
                    if leg_pts and loc_i != loc_j and day_j > day_i:
                        # Zeitpunkte nach Bogenlänge längs der präzisen Straßen-/Flussetappe verteilen
                        p_start = LOCATIONS[loc_i]
                        p_end = LOCATIONS[loc_j]
                        chain = [p_start] + [(float(p[0]), float(p[1])) for p in leg_pts] + [p_end]
                        cum = [0.0]
                        for a, b in zip(chain, chain[1:]):
                            cum.append(cum[-1] + math.hypot((b[0] - a[0]) * 8192.0, (b[1] - a[1]) * 5632.0))
                        tot = cum[-1] or 1.0
                        for idx_p, pt in enumerate(leg_pts):
                            frac = cum[idx_p + 1] / tot
                            d_pt = day_i + (day_j - day_i) * frac
                            new_kfs.append((d_pt, (float(pt[0]), float(pt[1]))))
                        i = j
                        continue
                i += 1
            else:
                key = (round(loc_i[0], 4), round(loc_i[1], 4))
                mapped = wp_map.get(key)
                if mapped is None:
                    mapped = _eval_tps_fallback(tps_cfg, loc_i) if has_tps else loc_i
                new_kfs.append((day_i, mapped))
                i += 1
        track["keyframes"] = new_kfs

    _SPLINES.clear()
    _SCREEN_CACHE.clear()
    return True


# --------------------------------------------------------------------------- Background
def load_background_raw():
    """Load the Wikimedia map image (unscaled) and set canonical BASE_W/BASE_H."""
    global MAP_SRC_W, MAP_SRC_H, BASE_H
    if not os.path.exists(BG_PATH):
        return None
    img = pygame.image.load(BG_PATH)
    iw, ih = img.get_size()
    MAP_SRC_W, MAP_SRC_H = iw, ih
    BASE_H = BASE_W * ih / iw
    return img


def scale_background(raw):
    """Convert loaded PNG for fast blitting (keeps native resolution for clean scaling)."""
    return raw.convert()


class SharpMap:
    """Renders the Wikimedia map straight from the SVG original, so it stays sharp
    at any zoom level (the PNG only has ~1280 px to stretch).

    Rendering runs in a background thread and covers a 3x3-screen area around the
    view, so panning stays sharp and zooming re-uses the last sharp image as a
    preview until the new one is ready."""

    PARCHMENT = (244, 238, 222)
    MARGIN = 3
    SETTLE_S = 0.06
    OVERVIEW_SCALE = 3
    DOT = b"@DOT@"
    DOT_PX = 0.6

    def __init__(self, svg_bytes):
        svg_bytes = re.sub(rb'stroke-dasharray="0,([0-9.]+)"',
                           lambda m: b'stroke-dasharray="' + self.DOT + b',' + m.group(1) + b'"',
                           svg_bytes)
        head_end = svg_bytes.index(b">", svg_bytes.index(b"<svg"))
        self.head, self.body = svg_bytes[:head_end], svg_bytes[head_end:]
        vb = re.search(rb'viewBox="([^"]*)"', self.head).group(1).replace(b",", b" ").split()
        self.vb_x, self.vb_y, self.vb_w, self.vb_h = (float(v) for v in vb)
        self.best = None                # (surface, (bx, by, bw, bh))
        self.ready = None
        self.busy = False
        self.lock = threading.Lock()
        self.wanted_key = None
        self.wanted_since = 0.0
        full = (0.0, 0.0, float(BASE_W), float(BASE_H))
        self._worker(full, (int(round(BASE_W * self.OVERVIEW_SCALE)), int(round(BASE_H * self.OVERVIEW_SCALE))))
        self.overview, self.ready = self.ready, None

    @classmethod
    def load(cls):
        if not os.path.exists(SVG_PATH):
            return None
        try:
            with open(SVG_PATH, "rb") as f:
                return cls(f.read())
        except (OSError, ValueError, AttributeError) as exc:
            print("Could not load map SVG, zoom stays blurry:", exc)
            return None

    def _worker(self, rect, size):
        bx, by, bw, bh = rect
        kx, ky = self.vb_w / BASE_W, self.vb_h / BASE_H
        px_per_unit = size[0] / (bw * kx)
        dot = b"%.4f" % max(0.01, self.DOT_PX / px_per_unit)
        view = b'viewBox="%.3f %.3f %.3f %.3f" width="%d" height="%d" preserveAspectRatio="none"' % (
            self.vb_x + bx * kx, self.vb_y + by * ky, bw * kx, bh * ky, size[0], size[1])
        try:
            svg = pygame.image.load(io.BytesIO(re.sub(rb'viewBox="[^"]*"', view, self.head)
                                               + self.body.replace(self.DOT, dot)), "map.svg")
            img = pygame.Surface(svg.get_size())
            img.fill(self.PARCHMENT)
            img.blit(svg, (0, 0))
        except (pygame.error, ValueError) as exc:
            print("SVG render failed:", exc)
            img = None
        with self.lock:
            self.ready = (img, rect)
            self.busy = False

    def _start(self, view):
        vx, vy, vw, vh = view
        bw, bh = min(BASE_W, vw * self.MARGIN), min(BASE_H, vh * self.MARGIN)
        bx = min(max(vx + vw / 2 - bw / 2, 0.0), max(0.0, BASE_W - bw))
        by = min(max(vy + vh / 2 - bh / 2, 0.0), max(0.0, BASE_H - bh))
        scale = MAP_W / vw
        size = (max(1, round(bw * scale)), max(1, round(bh * scale)))
        self.busy = True
        threading.Thread(target=self._worker, args=((bx, by, bw, bh), size), daemon=True).start()

    def _needs_render(self, view):
        if self.best is None:
            return True
        img, (bx, by, bw, bh) = self.best
        vx, vy, vw, vh = view
        if abs((img.get_width() / bw) / (MAP_W / vw) - 1) > 0.02:
            return True
        ix0, iy0 = max(vx, 0.0), max(vy, 0.0)
        ix1, iy1 = min(vx + vw, BASE_W), min(vy + vh, BASE_H)
        return not (bx - 0.5 <= ix0 and ix1 <= bx + bw + 0.5 and
                    by - 0.5 <= iy0 and iy1 <= by + bh + 0.5)

    def update(self, view):
        with self.lock:
            ready, self.ready = self.ready, None
        if ready is not None and ready[0] is not None:
            self.best = ready
        if self.busy or not self._needs_render(view):
            self.wanted_key = None
            return
        key = tuple(round(v, 2) for v in view) + (MAP_W, MAP_H)
        now = time.monotonic()
        if key != self.wanted_key:
            self.wanted_key, self.wanted_since = key, now
        elif now - self.wanted_since >= self.SETTLE_S:
            self.wanted_key = None
            self._start(view)

    def draw(self, surf, view):
        surf.fill(self.PARCHMENT, rect=pygame.Rect(0, 0, MAP_W, MAP_H))
        if self.best is not None and _covers(self.best[1], view):
            return self._blit_part(surf, self.best, view)
        ok = self.overview is not None and self.overview[0] is not None
        if ok:
            self._blit_part(surf, self.overview, view)
        if self.best is not None:
            self._blit_part(surf, self.best, view)
            ok = True
        return ok

    @staticmethod
    def _blit_part(surf, render, view):
        img, (bx, by, bw, bh) = render
        vx, vy, vw, vh = view
        ix0, iy0 = max(vx, bx), max(vy, by)
        ix1, iy1 = min(vx + vw, bx + bw), min(vy + vh, by + bh)
        if ix1 <= ix0 or iy1 <= iy0:
            return False
        sx, sy = img.get_width() / bw, img.get_height() / bh
        dx, dy = MAP_W / vw, MAP_H / vh
        src = pygame.Rect(int((ix0 - bx) * sx), int((iy0 - by) * sy),
                          max(1, int((ix1 - ix0) * sx)), max(1, int((iy1 - iy0) * sy)))
        src = src.clip(img.get_rect())
        dst = pygame.Rect(int(round((ix0 - vx) * dx)), int(round((iy0 - vy) * dy)),
                          max(1, round((ix1 - ix0) * dx)), max(1, round((iy1 - iy0) * dy)))
        if src.w <= 0 or src.h <= 0:
            return False
        if abs(src.w - dst.w) <= 1 and abs(src.h - dst.h) <= 1:
            surf.blit(img, dst.topleft, src)
        else:
            surf.blit(pygame.transform.smoothscale(img.subsurface(src), dst.size), dst.topleft)
        return True


class TileMap:
    """Kachel-Renderer für unsere eigene 5-stufige Mittelerde-Karte (.mapcache/tiles/).

    - Wählt die feinste nötige Zoomstufe (0..max_level) passend zum aktuellen Zoom.
    - Lädt fehlende 512-px-Kacheln asynchron in einem Hintergrund-Thread.
    - Hält Rohkacheln (LRU) und skalierte Kacheln (LRU) für < 1 ms Blits beim Schieben.
    - Fällt bei noch ladenden Kacheln nahtlos auf gröbere Cache-Stufen bzw. die
      immer geladene Stufe-0-Übersicht zurück (keine weißen Blitzer).
    """

    RAW_CACHE_MAX = 180
    SCALED_CACHE_MAX = 72
    BG_COLOR = (132, 150, 144)         # Meer-Ton als ruhiger Rand

    def __init__(self, tiles_dir, meta):
        self.tiles_dir = tiles_dir
        self.meta = meta
        self.tile_size = int(meta["tile_size"])
        self.max_level = int(meta["max_level"])
        self.full_w = int(meta["full_width"])
        self.full_h = int(meta["full_height"])
        self.data_w = int(meta["data_width"])
        self.data_h = int(meta["data_height"])
        self.ext = meta.get("format", "png")
        self.levels = {int(k): v for k, v in meta["levels"].items()}

        self.raw_cache = OrderedDict()      # (level, tx, ty) -> pygame.Surface (converted)
        self.scaled_cache = OrderedDict()   # (level, tx, ty, w, h) -> pygame.Surface
        self.overview = None                # komplett zusammengesetzte Stufe 0

        self._lock = threading.Lock()
        self._wanted = []                   # priorisierte Liste (level, tx, ty)
        self._pending = set()
        self._loaded = []                   # [(key, raw_surface)] vom Worker -> Hauptthread
        self._wake = threading.Event()
        self._stop = False

        self._load_overview()
        self._thread = threading.Thread(target=self._loader_loop, daemon=True)
        self._thread.start()

    @classmethod
    def load(cls, tiles_dir):
        meta_path = os.path.join(tiles_dir, "meta.json")
        if not os.path.isfile(meta_path):
            return None
        try:
            with open(meta_path, encoding="utf-8") as f:
                meta = json.load(f)
            return cls(tiles_dir, meta)
        except (OSError, ValueError, KeyError) as exc:
            print("[TileMap] Konnte Kachel-Metadaten nicht laden:", exc)
            return None

    def _tile_path(self, level, tx, ty):
        return os.path.join(self.tiles_dir, str(level), f"{tx}_{ty}.{self.ext}")

    def _load_overview(self):
        lvl0 = self.levels[0]
        w, h = lvl0["width"], lvl0["height"]
        ts = self.tile_size
        surf = pygame.Surface((w, h))
        surf.fill(self.BG_COLOR)
        for ty in range(lvl0["rows"]):
            for tx in range(lvl0["cols"]):
                p = self._tile_path(0, tx, ty)
                if os.path.isfile(p):
                    try:
                        img = pygame.image.load(p)
                        surf.blit(img, (tx * ts, ty * ts))
                    except pygame.error:
                        pass
        self.overview = surf.convert() if pygame.display.get_surface() else surf

    def _loader_loop(self):
        while not self._stop:
            self._wake.wait(timeout=0.2)
            while not self._stop:
                with self._lock:
                    if not self._wanted:
                        self._wake.clear()
                        break
                    key = self._wanted.pop(0)
                level, tx, ty = key
                p = self._tile_path(level, tx, ty)
                surf = None
                if os.path.isfile(p):
                    try:
                        surf = pygame.image.load(p)
                    except pygame.error:
                        surf = None
                with self._lock:
                    self._pending.discard(key)
                    if surf is not None:
                        self._loaded.append((key, surf))

    def _integrate_loaded(self):
        with self._lock:
            if not self._loaded:
                return
            batch, self._loaded = self._loaded, []
        has_disp = pygame.display.get_surface() is not None
        for key, raw in batch:
            surf = raw.convert() if has_disp else raw
            self.raw_cache[key] = surf
            self.raw_cache.move_to_end(key)
            while len(self.raw_cache) > self.RAW_CACHE_MAX:
                self.raw_cache.popitem(last=False)

    def _choose_level(self, vw_base):
        """Wählt die passende Zoomstufe (0..max_level) für den sichtbaren Base-Ausschnitt."""
        # Bildschirm-Pixel pro Level-max-Pixel
        px_per_full = (MAP_W / vw_base) * (BASE_W / self.full_w)
        # Level L hat Auflösung full_w / 2^(max_level - L)
        for lvl in range(self.max_level + 1):
            lvl_ratio = self.levels[lvl]["width"] / self.full_w
            if lvl_ratio >= px_per_full * 0.92:
                return lvl
        return self.max_level

    def _get_scaled(self, key, raw, dst_w, dst_h, fast_scale=False):
        if raw.get_width() == dst_w and raw.get_height() == dst_h:
            return raw
        skey = (key[0], key[1], key[2], dst_w, dst_h)
        hit = self.scaled_cache.get(skey)
        if hit is not None:
            self.scaled_cache.move_to_end(skey)
            return hit
        if fast_scale:
            # Während laufenden Zooms schnelles scale statt smoothscale (~10x schneller, kein Cache-Müll!)
            return pygame.transform.scale(raw, (dst_w, dst_h))
        # smoothscale für hochwertige Darstellung, Ergebnis sofort im LRU-Cache
        scaled = pygame.transform.smoothscale(raw, (dst_w, dst_h))
        self.scaled_cache[skey] = scaled
        while len(self.scaled_cache) > self.SCALED_CACHE_MAX:
            self.scaled_cache.popitem(last=False)
        return scaled

    def _blit_fallback_for_tile(self, surf, level, tx, ty, dst_x, dst_y, dst_w, dst_h):
        """Zeichnet für eine noch ladende Kachel den passenden Ausschnitt aus einer gröberen Stufe."""
        ts = self.tile_size
        # Suche gröbere Stufe im raw_cache
        for anc in range(level - 1, 0, -1):
            shift = level - anc
            atx, aty = tx >> shift, ty >> shift
            araw = self.raw_cache.get((anc, atx, aty))
            if araw is not None:
                self.raw_cache.move_to_end((anc, atx, aty))
                div = 1 << shift
                sub_sz = ts // div
                sx = (tx & (div - 1)) * sub_sz
                sy = (ty & (div - 1)) * sub_sz
                sub = araw.subsurface(pygame.Rect(sx, sy, sub_sz, sub_sz))
                surf.blit(pygame.transform.scale(sub, (dst_w, dst_h)), (dst_x, dst_y))
                return
        # Rückfall auf immer vorhandene Stufe-0-Übersicht
        if self.overview is not None:
            lvl_info = self.levels[level]
            ox0 = (tx * ts) / lvl_info["width"] * self.overview.get_width()
            oy0 = (ty * ts) / lvl_info["height"] * self.overview.get_height()
            ow = ts / lvl_info["width"] * self.overview.get_width()
            oh = ts / lvl_info["height"] * self.overview.get_height()
            src = pygame.Rect(int(ox0), int(oy0), max(1, int(round(ow))), max(1, int(round(oh))))
            src = src.clip(self.overview.get_rect())
            if src.w > 0 and src.h > 0:
                surf.blit(pygame.transform.scale(self.overview.subsurface(src), (dst_w, dst_h)), (dst_x, dst_y))

    def draw(self, surf, view, fast_scale=False):
        """Zeichnet den sichtbaren Ausschnitt `view = (vx, vy, vw, vh)` in Base-Koordinaten."""
        self._integrate_loaded()
        surf.fill(self.BG_COLOR, rect=pygame.Rect(0, 0, MAP_W, MAP_H))

        vx, vy, vw, vh = view
        level = self._choose_level(vw)
        lvl_info = self.levels[level]
        lw, lh = lvl_info["width"], lvl_info["height"]
        cols, rows = lvl_info["cols"], lvl_info["rows"]
        ts = self.tile_size

        # Sichtbarer Bereich in Kachel-Pixeln dieser Zoomstufe
        kx = lw / BASE_W
        ky = lh / BASE_H
        px0, py0 = vx * kx, vy * ky
        px1, py1 = (vx + vw) * kx, (vy + vh) * ky

        tx0 = max(0, int(math.floor(px0 / ts)))
        ty0 = max(0, int(math.floor(py0 / ts)))
        tx1 = min(cols - 1, int(math.floor((px1 - 1e-4) / ts)))
        ty1 = min(rows - 1, int(math.floor((py1 - 1e-4) / ts)))

        screen_per_tile_x = (MAP_W / vw) / kx
        screen_per_tile_y = (MAP_H / vh) / ky
        # Aufrunden verhindert 1-px-Lücken zwischen benachbarten Kacheln bei jedem Zoom (Review F8)
        tile_dst_w = max(1, int(math.ceil(ts * screen_per_tile_x)))
        tile_dst_h = max(1, int(math.ceil(ts * screen_per_tile_y)))

        missing = []
        cx_t = (px0 + px1) * 0.5 / ts
        cy_t = (py0 + py1) * 0.5 / ts

        for ty in range(ty0, ty1 + 1):
            dst_y = int(round((ty * ts - py0) * screen_per_tile_y))
            next_y = int(round(((ty + 1) * ts - py0) * screen_per_tile_y))
            dh = max(1, next_y - dst_y)
            for tx in range(tx0, tx1 + 1):
                dst_x = int(round((tx * ts - px0) * screen_per_tile_x))
                next_x = int(round(((tx + 1) * ts - px0) * screen_per_tile_x))
                dw = max(1, next_x - dst_x)

                key = (level, tx, ty)
                raw = self.raw_cache.get(key)
                if raw is not None:
                    self.raw_cache.move_to_end(key)
                    # Einheitliche Zielgröße pro Zoomstufe, mindestens (dw, dh) -> garantiert null Kachellücken!
                    tw = tile_dst_w if tile_dst_w >= dw else dw
                    th = tile_dst_h if tile_dst_h >= dh else dh
                    scaled = self._get_scaled(key, raw, tw, th, fast_scale=fast_scale)
                    surf.blit(scaled, (dst_x, dst_y))
                else:
                    self._blit_fallback_for_tile(surf, level, tx, ty, dst_x, dst_y, dw, dh)
                    dist2 = (tx + 0.5 - cx_t) ** 2 + (ty + 0.5 - cy_t) ** 2
                    missing.append((dist2, key))

        if missing:
            missing.sort(key=lambda item: item[0])
            with self._lock:
                # Aktuelle sichtbare Kacheln priorisieren; verdrängte Kacheln aus _pending
                # entfernen, damit sie bei Rückkehr wieder angefordert werden (Review F1).
                vis_keys = [key for _, key in missing]
                vis_set = set(vis_keys)
                new_q = []
                for key in vis_keys:
                    if key not in self._pending:
                        self._pending.add(key)
                        new_q.append(key)
                    elif key in self._wanted:
                        new_q.append(key)
                if new_q:
                    old_rest = [k for k in self._wanted if k not in vis_set]
                    kept = old_rest[:16]
                    for dropped in old_rest[16:]:
                        self._pending.discard(dropped)
                    self._wanted = new_q + kept
                    self._wake.set()
        return True


def current_view():
    """Sichtbarer Ausschnitt (vx, vy, vw, vh) in kanonischen BASE_W x BASE_H-Koordinaten."""
    sc = eff_scale()
    vw, vh = MAP_W / sc, MAP_H / sc
    return (CAM_X - vw / 2, CAM_Y - vh / 2, vw, vh)


def draw_map_background(surf, bg, sharp=None, tile_map=None, fast_zoom=False):
    """Blit the (zoomed) visible portion of the map into the map area."""
    view = current_view()
    if tile_map is not None:
        tile_map.draw(surf, view, fast_scale=fast_zoom)
        return
    if sharp is not None:
        sharp.update(view)
        if sharp.draw(surf, view):
            return
    _draw_png_crop(surf, bg, view)


def _covers(rect, view):
    bx, by, bw, bh = rect
    vx, vy, vw, vh = view
    ix0, iy0 = max(vx, 0.0), max(vy, 0.0)
    ix1, iy1 = min(vx + vw, BASE_W), min(vy + vh, BASE_H)
    return (bx - 0.5 <= ix0 and by - 0.5 <= iy0 and
            ix1 <= bx + bw + 0.5 and iy1 <= by + bh + 0.5)


def _draw_png_crop(surf, bg, view):
    """Quick fallback: stretch the matching crop of the Wikimedia PNG."""
    surf.fill(PARCHMENT, rect=pygame.Rect(0, 0, MAP_W, MAP_H))
    vx, vy, vw, vh = view
    ix0, iy0 = max(vx, 0.0), max(vy, 0.0)
    ix1, iy1 = min(vx + vw, BASE_W), min(vy + vh, BASE_H)
    if ix1 <= ix0 or iy1 <= iy0:
        return
    sx = bg.get_width() / BASE_W
    sy = bg.get_height() / BASE_H
    dx = MAP_W / vw
    dy = MAP_H / vh
    src = pygame.Rect(int(ix0 * sx), int(iy0 * sy),
                      max(1, int((ix1 - ix0) * sx)), max(1, int((iy1 - iy0) * sy))).clip(bg.get_rect())
    dst = pygame.Rect(int(round((ix0 - vx) * dx)), int(round((iy0 - vy) * dy)),
                      max(1, round((ix1 - ix0) * dx)), max(1, round((iy1 - iy0) * dy)))
    if src.w > 0 and src.h > 0:
        surf.blit(pygame.transform.smoothscale(bg.subsurface(src), dst.size), dst.topleft)


# --------------------------------------------------------------------------- Map markers
# Routes. Look: like a modern navigation app (outlined route, direction chevrons, a
# "you are here" puck) but drawn as ink on parchment: sepia casing, a dashed
# quill line for the road still ahead, stations as small seals.
INK = (52, 36, 24)                 # sepia ink for casings and outlines
INK_SOFT = (52, 36, 24, 150)
ROUTE_W = 3.2                      # filigrane Grundbreite der gelaufenen Route (px)
CASING = 1.2                       # feiner Sepia-Tintenrand je Seite (px)
HOVER_TRACK = None                 # name of the route under the mouse (or None)
LEGEND_ROWS = []                   # [(pygame.Rect, track name)] filled by draw_panel
_SPLINES = {}
_SCREEN_CACHE = {"key": None}      # routes in screen px + the dashed layer, per view
_LABEL_FONT = None


def _route(track):
    """Cached dense polyline of a whole route (normalised)."""
    if track["name"] not in _SPLINES:
        _SPLINES[track["name"]] = full_spline(track)
    return _SPLINES[track["name"]]


def _view_key():
    return (round(ZOOM, 4), round(CAM_X, 2), round(CAM_Y, 2), MAP_W, MAP_H, round(_PX_PER_BASE_1X, 4))


def _screen_routes():
    """Every route as screen points; recomputed only when the view changes."""
    key = _view_key()
    if _SCREEN_CACHE.get("routes_key") != key:
        _SCREEN_CACHE["routes"] = {t["name"]: [world(p) for p in _route(t)] for t in TRACKS}
        _SCREEN_CACHE["routes_key"] = key
    return _SCREEN_CACHE["routes"]


def _traveled_px(track, day):
    """Screen polyline of the part already travelled (prefix of the cached route
    plus the current, partly travelled leg)."""
    kfs = track["keyframes"]
    full = _screen_routes()[track["name"]]
    if day >= kfs[-1][0]:
        return full
    pts = _control_points(track)
    for i in range(len(kfs) - 1):
        d0, d1 = kfs[i][0], kfs[i + 1][0]
        if d0 <= day < d1:
            done = full[:i * SEG_SAMPLES + 1]
            t = (day - d0) / (d1 - d0)
            done += [world(cr_eval(pts, i, t * s / SEG_SAMPLES)) for s in range(1, SEG_SAMPLES + 1)]
            return done
    return full[:1]


def _stations(track):
    """Named places of a route in travel order: [(day of arrival, name)], no repeats."""
    out = []
    for day, loc in track["keyframes"]:
        if isinstance(loc, str) and (not out or out[-1][1] != loc):
            out.append((day, loc))
    return out


def _mix(c, other, t):
    return tuple(int(a * (1 - t) + b * t) for a, b in zip(c, other))


# Route graphics are drawn at SS x resolution and scaled down smoothly: SS=2
# paired with our 3-layer feathered ink rim keeps diagonal edges smooth even at
# 1.0x..1.5x zoom while cutting rebuild area by 2.25x compared to SS=3 (Review F2).
SS = 2


def _ss(pts):
    return [(x * SS, y * SS) for x, y in pts]


def _route_widths(highlight=False):
    """Zoom-angepasste filigrane Linienbreiten: im hohen Zoom feiner, damit Straßen/Flüsse sichtbar bleiben."""
    z_fac = 0.84 if ZOOM >= 3.2 else (0.92 if ZOOM >= 2.0 else 1.0)
    core = (ROUTE_W + (1.2 if highlight else 0.0)) * z_fac
    case = CASING * (0.9 if ZOOM >= 3.0 else 1.0)
    return core, case


def _thick_line(surf, color, pts, width):
    """Polyline with round joins and caps (pygame's own thick lines have gaps)."""
    if len(pts) < 2:
        return
    # Drop points closer than ~1.5 px to the previous one (preserves fine bends at high zoom).
    kept = [pts[0]]
    for p in pts[1:-1]:
        if abs(p[0] - kept[-1][0]) + abs(p[1] - kept[-1][1]) >= 1.5:
            kept.append(p)
    kept.append(pts[-1])
    pts = _ss(kept)
    h = width * SS / 2
    sw, sh = surf.get_size()
    lo_x, lo_y, hi_x, hi_y = -h, -h, sw + h, sh + h
    # One filled quad per segment: clean edges (pygame's wide lines are built
    # from parallel 1 px lines and look ragged), round joins and caps.
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        if (max(ax, bx) < lo_x or min(ax, bx) > hi_x or
                max(ay, by) < lo_y or min(ay, by) > hi_y):
            continue                                   # off screen
        dx, dy = bx - ax, by - ay
        ln = math.hypot(dx, dy)
        if ln < 1e-6:
            continue
        nx, ny = -dy / ln * h, dx / ln * h
        pygame.draw.polygon(surf, color, ((ax + nx, ay + ny), (bx + nx, by + ny),
                                          (bx - nx, by - ny), (ax - nx, ay - ny)))
        pygame.draw.circle(surf, color, (bx, by), h)
    if lo_x <= pts[0][0] <= hi_x and lo_y <= pts[0][1] <= hi_y:
        pygame.draw.circle(surf, color, pts[0], h)


def _dashes(pts, on, off):
    """Split a polyline into dash pieces of `on` px separated by `off` px."""
    pieces, cur, pos, drawing = [], [pts[0]], 0.0, True
    for a, b in zip(pts, pts[1:]):
        seg = math.dist(a, b)
        t0 = 0.0
        while seg > 0 and t0 < seg:
            left = (on if drawing else off) - pos
            step = min(left, seg - t0)
            t0 += step
            pos += step
            p = (a[0] + (b[0] - a[0]) * t0 / seg, a[1] + (b[1] - a[1]) * t0 / seg)
            if drawing:
                cur.append(p)
            if pos >= (on if drawing else off) - 1e-6:
                if drawing and len(cur) > 1:
                    pieces.append(cur)
                drawing, pos, cur = not drawing, 0.0, [p]
    if drawing and len(cur) > 1:
        pieces.append(cur)
    return pieces


def _chevrons(surf, pts, color, every=56):
    """Small direction arrows along a polyline, like a navigation app."""
    dist_to_next = every * 0.6
    s = 2.3 if ZOOM >= 2.6 else 2.6
    lw = max(1, int(round(1.35 * SS)))
    for a, b in zip(pts, pts[1:]):
        seg = math.dist(a, b)
        while seg > 0 and dist_to_next <= seg:
            t = dist_to_next / seg
            cx, cy = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            dx, dy = (b[0] - a[0]) / seg, (b[1] - a[1]) / seg
            tip = (cx + dx * s, cy + dy * s)
            l = (cx - dx * s - dy * s, cy - dy * s + dx * s)
            r = (cx - dx * s + dy * s, cy - dy * s - dx * s)
            pygame.draw.lines(surf, color, False, _ss([l, tip, r]), lw)
            dist_to_next += every
        dist_to_next -= seg


FADE = 0.68                        # how far non-hovered routes fade into the parchment


def _fade(color, fade):
    """Colour washed towards the parchment (used for routes that step back)."""
    if not fade:
        return color
    rgb = _mix(color[:3], PARCHMENT, FADE)
    return (*rgb, color[3]) if len(color) == 4 else rgb


def _circle(surf, color, p, r):
    pygame.draw.circle(surf, color, (p[0] * SS, p[1] * SS), r * SS)


def _big_layer(slot, dirty=None):
    """Reusable transparent SS x layer (one per slot), clears only the dirty rect."""
    size = (MAP_W * SS, MAP_H * SS)
    layer = _SCREEN_CACHE.get(slot)
    if layer is None or layer.get_size() != size:
        layer = _SCREEN_CACHE[slot] = pygame.Surface(size, pygame.SRCALPHA)
        _SCREEN_CACHE[slot + "_dirty"] = None
    prev = _SCREEN_CACHE.get(slot + "_dirty")
    if prev is not None:
        layer.fill((0, 0, 0, 0), pygame.Rect(prev.x * SS, prev.y * SS, prev.w * SS, prev.h * SS))
    elif dirty is None:
        layer.fill((0, 0, 0, 0))
    if dirty is not None:
        _SCREEN_CACHE[slot + "_dirty"] = dirty.copy()
    return layer


def _bbox(tracks):
    """Screen rect around the given routes (plus room for seals and halos)."""
    key = ("bbox", _view_key(), tuple(t["name"] for t in tracks))
    if key not in _SCREEN_CACHE:
        pts = [p for t in tracks for p in _screen_routes()[t["name"]]]
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        r = pygame.Rect(min(xs) - 24, min(ys) - 24, max(xs) - min(xs) + 48, max(ys) - min(ys) + 48)
        _SCREEN_CACHE[key] = r.clip(pygame.Rect(0, 0, MAP_W, MAP_H))
    return _SCREEN_CACHE[key]


def _blit_down(surf, layer, rect, alpha=None):
    """Scale the `rect` part of an SS x layer down onto the map (the anti-aliasing)."""
    if rect.w <= 0 or rect.h <= 0:
        return
    src = pygame.Rect(rect.x * SS, rect.y * SS, rect.w * SS, rect.h * SS)
    img = pygame.transform.smoothscale(layer.subsurface(src), rect.size)
    if alpha is not None:
        img.set_alpha(alpha)
    surf.blit(img, rect.topleft)


def _draw_ahead(layer, track, highlight, fade=False, offset=(0, 0), bounds=None):
    """The whole route as a dashed quill line (the road still ahead shows through)."""
    col = track["color"]
    ahead_col = _fade(col if highlight else _mix(col, INK, 0.35), fade)
    casing = _fade(INK if highlight else INK_SOFT, fade)
    ox, oy = offset
    pts = _screen_routes()[track["name"]]
    if ox or oy:
        pts = [(x + ox, y + oy) for x, y in pts]
    lo_x, lo_y, hi_x, hi_y = bounds if bounds is not None else (-24, -24, MAP_W + 24, MAP_H + 24)
    # Vorab grob auf sichtbare Segmente begrenzen, um off-screen Striche zu sparen
    dw_case = 4.0 if highlight else 2.8
    dw_core = 2.1 if highlight else 1.4
    soft_rim = (*casing[:3], 80 if not fade else 45)
    for piece in _dashes(pts, 7, 6):
        if (max(p[0] for p in piece) < lo_x or min(p[0] for p in piece) > hi_x or
                max(p[1] for p in piece) < lo_y or min(p[1] for p in piece) > hi_y):
            continue
        _thick_line(layer, soft_rim, piece, dw_case + 1.1)
        _thick_line(layer, casing, piece, dw_case)
        _thick_line(layer, ahead_col, piece, dw_core)


_AHEAD_PAD = 210                   # Gestaffelte Puffer-Ränder (entkoppelt von WarBorders/Regionen -> kein >50-ms-Spike)
_TRAVEL_PAD = 145
_PAD_REBUILT_FRAME = -1            # Verhindert, dass mehrere Puffer-Ebenen im selben Frame neu bauen
_FRAME_COUNTER = 0


def _routes_pad_bbox(pw, ph, ox, oy, pad=28):
    """Begrenzt SS-Clearing & smoothscale auf die echte Bounding-Box der Routen (spart ~60% Pixel)."""
    min_x, min_y = 1e9, 1e9
    max_x, max_y = -1e9, -1e9
    for pts in _screen_routes().values():
        for x, y in pts:
            if x < min_x: min_x = x
            if x > max_x: max_x = x
            if y < min_y: min_y = y
            if y > max_y: max_y = y
    if max_x < min_x:
        return pygame.Rect(0, 0, 0, 0)
    r = pygame.Rect(
        int(math.floor(min_x + ox - pad)),
        int(math.floor(min_y + oy - pad)),
        int(math.ceil(max_x - min_x + 2 * pad)),
        int(math.ceil(max_y - min_y + 2 * pad)),
    )
    return r.clip(pygame.Rect(0, 0, pw, ph))


def _blit_scaled_pad(surf, cached, view):
    """Skaliert eine gepufferte Routen-Fläche während aktivem Zoom (< 0,5 ms, Review F2)."""
    c_surf = cached.get("surf")
    if c_surf is None:
        return False
    vx, vy, vw, vh = view
    vx0, vy0 = cached.get("vx0", 0.0), cached.get("vy0", 0.0)
    vw_cov, vh_cov = cached.get("vw_cov", 0.0), cached.get("vh_cov", 0.0)
    if vw <= 0 or vh <= 0 or vw_cov <= 0 or vh_cov <= 0:
        return False
    ix0, iy0 = max(vx, vx0), max(vy, vy0)
    ix1, iy1 = min(vx + vw, vx0 + vw_cov), min(vy + vh, vy0 + vh_cov)
    if ix1 <= ix0 or iy1 <= iy0:
        return False
    pw, ph = c_surf.get_size()
    sx0 = max(0, min(pw, int(round((ix0 - vx0) / vw_cov * pw))))
    sy0 = max(0, min(ph, int(round((iy0 - vy0) / vh_cov * ph))))
    sx1 = max(0, min(pw, int(round((ix1 - vx0) / vw_cov * pw))))
    sy1 = max(0, min(ph, int(round((iy1 - vy0) / vh_cov * ph))))
    sw, sh = sx1 - sx0, sy1 - sy0
    dx0 = int(round((ix0 - vx) / vw * MAP_W))
    dy0 = int(round((iy0 - vy) / vh * MAP_H))
    dx1 = int(round((ix1 - vx) / vw * MAP_W))
    dy1 = int(round((iy1 - vy) / vh * MAP_H))
    dw, dh = dx1 - dx0, dy1 - dy0
    if sw <= 0 or sh <= 0 or dw <= 0 or dh <= 0:
        return False
    sub = c_surf.subsurface(pygame.Rect(sx0, sy0, sw, sh))
    if sw == dw and sh == dh:
        surf.blit(sub, (dx0, dy0))
    else:
        surf.blit(pygame.transform.scale(sub, (dw, dh)), (dx0, dy0))
    return True


def _blit_ahead_layer(surf, hovered, fast_zoom=False):
    """Zeichnet alle gestrichelten Voraus-Routen; verschiebt beim Panning per 1:1-Blit
    und skaliert während laufenden Zooms den vorhandenen Cache (< 0,5 ms)."""
    global _PAD_REBUILT_FRAME
    hname = hovered["name"] if hovered else None
    zkey = (round(ZOOM, 4), round(_PX_PER_BASE_1X, 4), MAP_W, MAP_H, hname)
    cached = _SCREEN_CACHE.get("ahead_pad")
    sc = eff_scale()
    if cached is not None and cached["zkey"] == zkey:
        dx = int(round((cached["cam_x"] - CAM_X) * sc))
        dy = int(round((cached["cam_y"] - CAM_Y) * sc))
        if abs(dx) <= _AHEAD_PAD and abs(dy) <= _AHEAD_PAD:
            surf.blit(cached["surf"], (dx - _AHEAD_PAD, dy - _AHEAD_PAD))
            return
        if _PAD_REBUILT_FRAME == _FRAME_COUNTER and abs(dx) <= _AHEAD_PAD + 32 and abs(dy) <= _AHEAD_PAD + 32:
            surf.blit(cached["surf"], (dx - _AHEAD_PAD, dy - _AHEAD_PAD))
            return

    if fast_zoom and cached is not None and cached.get("hname") == hname:
        if _blit_scaled_pad(surf, cached, current_view()):
            return

    _PAD_REBUILT_FRAME = _FRAME_COUNTER

    pw, ph = MAP_W + 2 * _AHEAD_PAD, MAP_H + 2 * _AHEAD_PAD
    big = _SCREEN_CACHE.get("big_ahead_pad")
    prev_r = _SCREEN_CACHE.get("big_ahead_dirty")
    if big is None or big.get_size() != (pw * SS, ph * SS):
        big = _SCREEN_CACHE["big_ahead_pad"] = pygame.Surface((pw * SS, ph * SS), pygame.SRCALPHA)
    elif prev_r is not None and prev_r.w > 0 and prev_r.h > 0:
        big.fill((0, 0, 0, 0), pygame.Rect(prev_r.x * SS, prev_r.y * SS, prev_r.w * SS, prev_r.h * SS))
    else:
        big.fill((0, 0, 0, 0))
    dirty = _routes_pad_bbox(pw, ph, _AHEAD_PAD, _AHEAD_PAD)
    _SCREEN_CACHE["big_ahead_dirty"] = dirty
    bounds = (dirty.left - 24, dirty.top - 24, dirty.right + 24, dirty.bottom + 24)
    off = (_AHEAD_PAD, _AHEAD_PAD)
    if dirty.w > 0 and dirty.h > 0:
        for track in TRACKS:
            if track is not hovered:
                _draw_ahead(big, track, False, fade=hovered is not None, offset=off, bounds=bounds)
        if hovered is not None:
            _draw_ahead(big, hovered, True, offset=off, bounds=bounds)
    layer = pygame.Surface((pw, ph), pygame.SRCALPHA)
    if dirty.w > 0 and dirty.h > 0:
        src = pygame.Rect(dirty.x * SS, dirty.y * SS, dirty.w * SS, dirty.h * SS)
        layer.blit(pygame.transform.smoothscale(big.subsurface(src), dirty.size), dirty.topleft)
    vx, vy, vw, vh = current_view()
    vx0 = vx - _AHEAD_PAD / sc
    vy0 = vy - _AHEAD_PAD / sc
    _SCREEN_CACHE["ahead_pad"] = {
        "zkey": zkey, "hname": hname, "cam_x": CAM_X, "cam_y": CAM_Y,
        "vx0": vx0, "vy0": vy0, "vw_cov": pw / sc, "vh_cov": ph / sc, "surf": layer,
    }
    surf.blit(layer, (-_AHEAD_PAD, -_AHEAD_PAD))


def _draw_route(layer, track, day, highlight, fade=False):
    """Draw the travelled part of one route (ink casing, coloured core, chevrons)."""
    col = _fade(track["color"], fade)
    w = ROUTE_W + (2 if highlight else 0)
    if day < track["keyframes"][0][0]:
        return None
    done = _traveled_px(track, day)
    if len(done) > 1:
        _thick_line(layer, _fade(INK, fade), done, w + 2 * CASING)   # ink casing
        _thick_line(layer, col, done, w)                          # coloured core
        _chevrons(layer, done, _mix(col, (255, 250, 236), 0.75))  # direction
    return done[-1]


def _draw_station(surf, p, fill, ring, r=3.6, fade=False):
    fill, ring = _fade(fill, fade), _fade(ring, fade)
    _circle(surf, ring, p, r + 1.4)
    _circle(surf, fill, p, r)
    _circle(surf, ring, p, max(1.0, r - 2.1))                      # seal centre


# Group emblems drawn on the position seal and in the legend. Shapes use
# normalised coordinates (-1..1, y down) around the seal centre.
def _xf(pts, cx, cy, s, rot=0.0):
    c, sn = math.cos(rot), math.sin(rot)
    return [(cx + (x * c - y * sn) * s, cy + (x * sn + y * c) * s) for x, y in pts]


def _icon_star(surf, cx, cy, s, fg, bg):
    """Eight-pointed Elven star (as on the Doors of Durin): the Fellowship."""
    pts = [((0.82 if i % 2 == 0 else 0.34) * math.sin(i * math.pi / 8),
            -(0.82 if i % 2 == 0 else 0.34) * math.cos(i * math.pi / 8)) for i in range(16)]
    pygame.draw.polygon(surf, fg, _xf(pts, cx, cy, s))
    pygame.draw.circle(surf, bg, (cx, cy), 0.14 * s)


def _icon_ring(surf, cx, cy, s, fg, bg):
    """The One Ring: Frodo & Sam."""
    pygame.draw.circle(surf, fg, (cx, cy), 0.66 * s)
    pygame.draw.circle(surf, bg, (cx, cy), 0.40 * s)
    pygame.draw.circle(surf, _mix(fg, (255, 255, 255), 0.55),     # glint
                       (cx - 0.30 * s, cy - 0.40 * s), 0.10 * s)


def _icon_sword(surf, cx, cy, s, fg, bg):
    """Anduril, the sword that was broken: Aragorn, Legolas & Gimli."""
    rot = math.radians(45)
    blade = [(0, -0.92), (0.13, -0.70), (0.13, 0.30), (-0.13, 0.30), (-0.13, -0.70)]
    guard = [(-0.48, 0.28), (0.48, 0.28), (0.48, 0.42), (-0.48, 0.42)]
    grip = [(-0.08, 0.42), (0.08, 0.42), (0.08, 0.72), (-0.08, 0.72)]
    for shape in (blade, guard, grip):
        pygame.draw.polygon(surf, fg, _xf(shape, cx, cy, s, rot))
    pygame.draw.circle(surf, fg, _xf([(0, 0.80)], cx, cy, s, rot)[0], 0.13 * s)


def _icon_leaf(surf, cx, cy, s, fg, bg):
    """Leaf brooch of Lorien (Pippin dropped his as a sign): Merry & Pippin."""
    rot = math.radians(35)
    n = 12
    right = [(0.46 * math.sin(math.pi * i / n), -0.86 + 1.5 * i / n) for i in range(n + 1)]
    left = [(-x, y) for x, y in reversed(right)]
    pygame.draw.polygon(surf, fg, _xf(right + left, cx, cy, s, rot))
    vein = _xf([(0, -0.62), (0, 0.84)], cx, cy, s, rot)            # midrib + stem
    pygame.draw.line(surf, bg, vein[0], _xf([(0, 0.60)], cx, cy, s, rot)[0], max(1, int(0.10 * s)))
    pygame.draw.line(surf, fg, _xf([(0, 0.60)], cx, cy, s, rot)[0], vein[1], max(1, int(0.12 * s)))


def _icon_hat(surf, cx, cy, s, fg, bg):
    """Pointed wizard's hat: Gandalf."""
    cone = [(-0.40, 0.38), (0.36, 0.38), (0.20, -0.30), (0.38, -0.86), (-0.02, -0.40)]
    pygame.draw.polygon(surf, fg, _xf(cone, cx, cy, s))
    pygame.draw.ellipse(surf, fg, pygame.Rect(cx - 0.80 * s, cy + 0.28 * s, 1.60 * s, 0.34 * s))
    pygame.draw.line(surf, bg, (cx - 0.34 * s, cy + 0.22 * s), (cx + 0.31 * s, cy + 0.22 * s),
                     max(1, int(0.10 * s)))                          # hat band


ICONS = {"star": _icon_star, "ring": _icon_ring, "sword": _icon_sword,
         "leaf": _icon_leaf, "hat": _icon_hat}


def _glyph_colour(color):
    """Light glyph on dark seals, ink glyph on light ones."""
    lum = 0.299 * color[0] + 0.587 * color[1] + 0.114 * color[2]
    return INK if lum > 170 else (250, 244, 228)


_FILIGREE_SEALS = {}
_GROUP_ENCLOSURES = {}
_FALLEN_SEALS = {}


def _seal(surf, cx, cy, r, color, icon, ring=INK, ss=4, highlight=False, fade=False):
    """Filigranes 4x-supersampeltes Siegel mit hauchfeinem Sepia-Rand & Pergament-Halo."""
    alpha = 156 if fade else 242
    # Zarter warmer Pergament-Halo (löst das Siegel weich vom Kartenuntergrund)
    halo_r = r + (2.0 if highlight else 1.45) * ss
    halo_col = (244, 214, 132, 130) if highlight else (248, 242, 224, 58 if fade else 96)
    pygame.draw.circle(surf, halo_col, (cx, cy), halo_r)
    # Feiner, präziser Sepia-Haarlinienrand (nicht mehr klobig/pixelig)
    rim_w = (1.05 if highlight else 0.88) * ss
    pygame.draw.circle(surf, (*ring[:3], int(alpha * 0.90)), (cx, cy), r + rim_w)
    # Hauptscheibe in Gruppenfarbe
    pygame.draw.circle(surf, (*color[:3], alpha), (cx, cy), r)
    # Hauchfeine helle Innen-Gravur (filigraner Medaillon-Charakter)
    inner_hi = (252, 246, 232, 72 if fade else 118)
    pygame.draw.circle(surf, inner_hi, (cx, cy), max(1.0, r - 0.55 * ss), max(1, int(round(0.55 * ss))))
    fg = _glyph_colour(color)
    ICONS.get(icon, _icon_star)(surf, cx, cy, r * 0.78, (*fg[:3], alpha), (*color[:3], alpha))


def _get_filigree_seal(color, icon, r_px=7.4, fade=False, highlight=False):
    """Cached 4x-supersampeltes Siegel-Sprite (glatte Kanten, < 0.01 ms pro Blit)."""
    r_q = round(float(r_px), 1)
    c_eff = _fade(color, fade)
    ring_eff = _fade(INK, fade)
    key = (c_eff, ring_eff, icon, r_q, bool(fade), bool(highlight))
    sp = _FILIGREE_SEALS.get(key)
    if sp is not None:
        return sp
    ss = 4
    pad = 3.2 if highlight else 2.6
    size = int(math.ceil((r_q + pad) * 2))
    big = pygame.Surface((size * ss, size * ss), pygame.SRCALPHA)
    _seal(big, size * ss * 0.5, size * ss * 0.5, r_q * ss, c_eff, icon, ring_eff,
          ss=ss, highlight=highlight, fade=fade)
    sp = _FILIGREE_SEALS[key] = pygame.transform.smoothscale(big, (size, size))
    return sp


def _get_group_enclosure(kind, w_px, h_px, hostile=False):
    """Cached 4x-supersampelte filigrane Umschließung (Kapsel oder Kreis) für vereinte Gruppen/Heere."""
    wq = int(round(w_px))
    hq = int(round(h_px))
    key = (kind, wq, hq, bool(hostile))
    sp = _GROUP_ENCLOSURES.get(key)
    if sp is not None:
        return sp
    ss = 4
    pad = 4
    W, H = (wq + pad * 2) * ss, (hq + pad * 2) * ss
    big = pygame.Surface((W, H), pygame.SRCALPHA)
    rx, ry = pad * ss, pad * ss
    rw, rh = wq * ss, hq * ss
    rad = rh // 2

    # Sanfter Schatten darunter
    sh_rect = pygame.Rect(rx, ry + int(1.0 * ss), rw, rh)
    pygame.draw.rect(big, (32, 22, 18, 62 if hostile else 52), sh_rect, border_radius=rad)
    main_rect = pygame.Rect(rx, ry, rw, rh)
    if hostile:
        # Dunkle, rauchig-karmesinrote Umfassung für vereinte Schattenheere (z. B. Hexenkönig + Morgul-Heer)
        pygame.draw.rect(big, (44, 30, 32, 158), main_rect, border_radius=rad)
        pygame.draw.rect(big, (166, 68, 58, 205), main_rect.inflate(-int(2.2 * ss), -int(2.2 * ss)),
                         max(1, int(round(0.85 * ss))), border_radius=max(2, rad - int(1.1 * ss)))
        pygame.draw.rect(big, (28, 18, 20, 224), main_rect,
                         max(1, int(round(0.95 * ss))), border_radius=rad)
    else:
        # Warme Pergament-und-Gold-Umfassung für Gefährten & gemeinsam ziehende Gruppen
        pygame.draw.rect(big, (248, 242, 224, 152), main_rect, border_radius=rad)
        pygame.draw.rect(big, (176, 138, 66, 195), main_rect.inflate(-int(2.2 * ss), -int(2.2 * ss)),
                         max(1, int(round(0.85 * ss))), border_radius=max(2, rad - int(1.1 * ss)))
        pygame.draw.rect(big, (58, 44, 30, 212), main_rect,
                         max(1, int(round(0.95 * ss))), border_radius=rad)

    sp = _GROUP_ENCLOSURES[key] = pygame.transform.smoothscale(big, (wq + pad * 2, hq + pad * 2))
    return sp


def _draw_puck(surf, p, color, highlight, fade=False, icon="star"):
    """Legacy helper kept for direct callers; draws filigree 4x seal onto surf."""
    r = 8.6 if highlight else 7.4
    sp = _get_filigree_seal(color, icon, r_px=r, fade=fade, highlight=highlight)
    surf.blit(sp, (int(round(p[0])) - sp.get_width() // 2, int(round(p[1])) - sp.get_height() // 2))


def legend_seal(surf, center, color, icon, r=8):
    """Filigranes 4x-anti-aliased Siegel für die Seitenleisten-Legende."""
    sp = _get_filigree_seal(color, icon, r_px=float(r) * 0.90, fade=False, highlight=False)
    surf.blit(sp, (int(round(center[0])) - sp.get_width() // 2, int(round(center[1])) - sp.get_height() // 2))


def _draw_label(surf, p, text, placed):
    """Small parchment tag with the station name (shown for the hovered route).
    Tries above / below / right / left of the station and skips the label if all
    spots overlap tags in `placed` or leave the map."""
    global _LABEL_FONT
    if _LABEL_FONT is None:
        _LABEL_FONT = pygame.font.SysFont("Palatino,Georgia,serif", 14, bold=True)
    img = _LABEL_FONT.render(text, True, INK)
    box = img.get_rect()
    box.inflate_ip(10, 4)
    x, y = int(p[0]), int(p[1])
    area = pygame.Rect(0, 0, MAP_W, MAP_H)
    for attr, pos in (("midbottom", (x, y - 9)), ("midtop", (x, y + 9)),
                      ("midleft", (x + 11, y)), ("midright", (x - 11, y))):
        setattr(box, attr, pos)
        if area.contains(box) and box.collidelist(placed) < 0:
            break
    else:
        return
    placed.append(box.copy())
    pygame.draw.rect(surf, (250, 244, 228), box, border_radius=4)
    pygame.draw.rect(surf, INK, box, 1, border_radius=4)
    surf.blit(img, img.get_rect(center=box.center))


def draw_waypoints(surf):
    """Places that are on no route (e.g. the Grey Havens): small ink dots."""
    on_route = {loc for t in TRACKS for _, loc in t["keyframes"] if isinstance(loc, str)}
    on_route |= {f["location"] for f in FALLEN}      # those get a memorial instead
    for name, p in LOCATIONS.items():
        if name not in on_route:
            pygame.draw.circle(surf, INK, world(p), 3)


def _cluster_seals(items, near=13.0):
    """Fasst aktive Siegel derselben Seite, die gemeinsam reisen oder sich an einem Ort vereinen,
    per Zusammenhangskomponenten zu Gruppen zusammen (trennt feindliche Schattenheere von Helden)."""
    n = len(items)
    visited = [False] * n
    clusters = []
    for i in range(n):
        if visited[i]:
            continue
        comp = []
        stack = [i]
        visited[i] = True
        side_i = bool(items[i].get("hostile", False))
        while stack:
            cur = stack.pop()
            comp.append(items[cur])
            px, py = items[cur]["pos"]
            for j in range(n):
                if not visited[j] and bool(items[j].get("hostile", False)) == side_i:
                    qx, qy = items[j]["pos"]
                    if math.hypot(px - qx, py - qy) <= near:
                        visited[j] = True
                        stack.append(j)
        clusters.append(comp)
    return clusters


def _track_tip_screen(track, day):
    """Berechnet nur die aktuelle Einzelposition einer Route auf dem Bildschirm (O(1), kein _screen_routes()-Rebuild)."""
    kfs = track["keyframes"]
    pts = _control_points(track)
    if day <= kfs[0][0]:
        return world(pts[0])
    if day >= kfs[-1][0]:
        return world(pts[-1])
    for i in range(len(kfs) - 1):
        d0, d1 = kfs[i][0], kfs[i + 1][0]
        if d0 <= day < d1:
            t = (day - d0) / max(1e-6, d1 - d0)
            return world(cr_eval(pts, i, t))
    return world(pts[-1])


def draw_united_seals(surf, day, other_seals=None):
    """Zeichnet alle aktiven Siegel (Gefährten + Weitere Wege) filigran mit 4x-Supersampling.
    Vereinen sich 2+ aktive Gruppen/Heere am selben Punkt (z. B. Merry + Théoden & Éowyn,
    Gandalf + Pippin, Heer des Westens), werden ihre Siegel gemeinsam in einer edlen
    Pergament-und-Gold-Kapsel bzw. einem Gruppenring umschlossen.
    """
    hovered = next((t for t in TRACKS if t["name"] == HOVER_TRACK), None)
    fade = hovered is not None

    active_seals = []
    ended_seals = []

    # 1. Aktive Gefährten-Siegel sammeln (nur 1 Punkt pro Route -> < 0,03 ms pro Frame!)
    for track in TRACKS:
        if day < track["keyframes"][0][0] or not track_active(track, day):
            continue
        px, py = _track_tip_screen(track, day)
        if px < -32 or px > MAP_W + 32 or py < -32 or py > MAP_H + 32:
            continue
        is_hov = (track is hovered)
        r = 8.6 if is_hov else 7.4
        sp = _get_filigree_seal(
            track["color"],
            track.get("icon", "star"),
            r_px=r,
            fade=(fade and not is_hov),
            highlight=is_hov,
        )
        active_seals.append({
            "pos": (px, py),
            "surf": sp,
            "r": r,
            "id": track["name"],
            "ended": False,
            "secondary": False,
            "highlight": is_hov,
        })

    # 2. Sichtbare Weitere-Wege-Siegel trennen: aktive schließen sich Gruppen an, beendete bleiben solo
    for item in (other_seals or ()):
        if item.get("ended"):
            ended_seals.append(item)
        else:
            active_seals.append(item)

    # Zuerst blasse Endpunkt-Marker einzelner abgeschlossener Nebenwege
    for item in ended_seals:
        px, py = item["pos"]
        sp = item["surf"]
        surf.blit(sp, (int(round(px)) - sp.get_width() // 2, int(round(py)) - sp.get_height() // 2))

    # 3. Aktive Siegel clustern und vereinte Gruppen umschließen (feindliche Heere getrennt)
    for comp in _cluster_seals(active_seals, near=13.0):
        if len(comp) == 1:
            it = comp[0]
            px, py = it["pos"]
            sp = it["surf"]
            surf.blit(sp, (int(round(px)) - sp.get_width() // 2, int(round(py)) - sp.get_height() // 2))
            continue

        # Sortierung: Gefährten zuerst, sekundäre danach, hervorgehobene Route zuletzt (obenauf)
        comp.sort(key=lambda it: (1 if it["highlight"] else 0, 1 if it["secondary"] else 0, it["id"]))
        cx = sum(it["pos"][0] for it in comp) / len(comp)
        cy = sum(it["pos"][1] for it in comp) / len(comp)
        max_r = max(it["r"] for it in comp)
        is_hostile = bool(comp[0].get("hostile", False))

        if len(comp) == 2:
            # Kompakte waagerechte Kapsel für ein vereintes Paar (z. B. Uruk-hai + Merry & Pippin, Frodo + Gollum)
            dx = max(6.8, max_r * 0.94)
            cap_w = int(round(dx * 2 + max_r * 2 + 8.5))
            cap_h = int(round(max_r * 2 + 7.5))
            enc = _get_group_enclosure("pill", cap_w, cap_h, hostile=is_hostile)
            surf.blit(enc, (int(round(cx)) - enc.get_width() // 2, int(round(cy)) - enc.get_height() // 2))
            positions = [(cx - dx, cy), (cx + dx, cy)]
        else:
            # Feiner kreisförmiger Sammelring für 3+ vereinte Gruppen/Heere
            ring_r = max(8.2, 5.4 + len(comp) * 1.25)
            diam = int(round((ring_r + max_r) * 2 + 8.0))
            enc = _get_group_enclosure("ring", diam, diam, hostile=is_hostile)
            surf.blit(enc, (int(round(cx)) - enc.get_width() // 2, int(round(cy)) - enc.get_height() // 2))
            positions = [
                (
                    cx + ring_r * math.cos(-math.pi / 2 + 2 * math.pi * k / len(comp)),
                    cy + ring_r * math.sin(-math.pi / 2 + 2 * math.pi * k / len(comp)),
                )
                for k in range(len(comp))
            ]

        for it, (sx, sy) in zip(comp, positions):
            sp = it["surf"]
            surf.blit(sp, (int(round(sx)) - sp.get_width() // 2, int(round(sy)) - sp.get_height() // 2))


def draw_tracks(surf, day, fast_zoom=False):
    """All routes, their stations and current positions; the hovered route on top
    (the others fade into the parchment). Cached with a pan margin so panning & zooming stay < 2 ms."""
    global _PAD_REBUILT_FRAME
    hovered = next((t for t in TRACKS if t["name"] == HOVER_TRACK), None)
    fade = hovered is not None
    _blit_ahead_layer(surf, hovered, fast_zoom=fast_zoom)

    hname = hovered["name"] if hovered else None
    tkey = (round(ZOOM, 4), round(_PX_PER_BASE_1X, 4), MAP_W, MAP_H, hname, round(day, 2))
    cached = _SCREEN_CACHE.get("travel_pad")
    sc = eff_scale()
    if cached is not None and cached["tkey"] == tkey:
        dx = int(round((cached["cam_x"] - CAM_X) * sc))
        dy = int(round((cached["cam_y"] - CAM_Y) * sc))
        if (abs(dx) <= _TRAVEL_PAD and abs(dy) <= _TRAVEL_PAD) or (
            _PAD_REBUILT_FRAME == _FRAME_COUNTER and abs(dx) <= _TRAVEL_PAD + 32 and abs(dy) <= _TRAVEL_PAD + 32
        ):
            surf.blit(cached["surf"], (dx - _TRAVEL_PAD, dy - _TRAVEL_PAD))
            if hovered is not None:
                placed = []
                for loc in cached["first"]:
                    _draw_label(surf, world(LOCATIONS[loc]), tr_location(LANG, loc), placed)
            return

    if fast_zoom and cached is not None and cached.get("hname") == hname:
        if _blit_scaled_pad(surf, cached, current_view()):
            if hovered is not None:
                placed = []
                for loc in cached["first"]:
                    _draw_label(surf, world(LOCATIONS[loc]), tr_location(LANG, loc), placed)
            return

    _PAD_REBUILT_FRAME = _FRAME_COUNTER

    pw, ph = MAP_W + 2 * _TRAVEL_PAD, MAP_H + 2 * _TRAVEL_PAD
    big = _SCREEN_CACHE.get("big_travel_pad")
    prev_r = _SCREEN_CACHE.get("big_travel_dirty")
    if big is None or big.get_size() != (pw * SS, ph * SS):
        big = _SCREEN_CACHE["big_travel_pad"] = pygame.Surface((pw * SS, ph * SS), pygame.SRCALPHA)
    elif prev_r is not None and prev_r.w > 0 and prev_r.h > 0:
        big.fill((0, 0, 0, 0), pygame.Rect(prev_r.x * SS, prev_r.y * SS, prev_r.w * SS, prev_r.h * SS))
    else:
        big.fill((0, 0, 0, 0))

    ox, oy = _TRAVEL_PAD, _TRAVEL_PAD
    dirty = _routes_pad_bbox(pw, ph, ox, oy, pad=36)
    _SCREEN_CACHE["big_travel_dirty"] = dirty

    def _shift(pts):
        return [(x + ox, y + oy) for x, y in pts]

    def _draw_route_pad(track, highlight, f_flag=False):
        col = _fade(track["color"], f_flag)
        w, c_w = _route_widths(highlight)
        if day < track["keyframes"][0][0]:
            return None
        done = _shift(_traveled_px(track, day))
        if len(done) > 1:
            ink_c = _fade(INK, f_flag)
            # Weicher 3-stufiger Tintenrand gegen Treppchen bei 1.0x..1.5x + feiner Lichtfaden innen
            _thick_line(big, (*ink_c[:3], 78 if not f_flag else 44), done, w + 2 * c_w + 1.3)
            _thick_line(big, (*ink_c[:3], 228 if not f_flag else 160), done, w + 2 * c_w)
            _thick_line(big, col, done, w)
            _thick_line(big, _mix(col, (250, 244, 224), 0.28), done, max(0.8, w * 0.34))
            _chevrons(big, done, _mix(col, (252, 246, 230), 0.72))
        return done[-1]

    for track in TRACKS:
        if track is hovered:
            continue
        _draw_route_pad(track, False, fade)
    latest = {}
    for track in TRACKS:
        if track is hovered:
            continue
        for d, loc in _stations(track):
            prev = latest.get(loc)
            if prev is None or (d <= day and (prev[0] > day or d >= prev[0])):
                latest[loc] = (d, track["color"])
    for loc, (d, color) in latest.items():
        wx, wy = world(LOCATIONS[loc])
        _draw_station(big, (wx + ox, wy + oy), color if d <= day else (250, 244, 228), INK, fade=fade)

    first = {}
    if hovered is not None:
        _draw_route_pad(hovered, True)
        for d, loc in _stations(hovered):
            first.setdefault(loc, d)
        for loc, d in first.items():
            wx, wy = world(LOCATIONS[loc])
            _draw_station(big, (wx + ox, wy + oy),
                          hovered["color"] if day >= d else (250, 244, 228), INK, 4.8)

    # Nur relevanten Ausschnitt (Bounding-Box der Routen inkl. Padding) glatt herunterskalieren
    layer = pygame.Surface((pw, ph), pygame.SRCALPHA)
    if dirty.w > 0 and dirty.h > 0:
        src = pygame.Rect(dirty.x * SS, dirty.y * SS, dirty.w * SS, dirty.h * SS)
        layer.blit(pygame.transform.smoothscale(big.subsurface(src), dirty.size), dirty.topleft)
    vx, vy, vw, vh = current_view()
    _SCREEN_CACHE["travel_pad"] = {
        "tkey": tkey, "hname": hname, "cam_x": CAM_X, "cam_y": CAM_Y,
        "vx0": vx - ox / sc, "vy0": vy - oy / sc, "vw_cov": pw / sc, "vh_cov": ph / sc,
        "surf": layer, "first": list(first.keys()),
    }
    surf.blit(layer, (-ox, -oy))
    placed = []
    for loc in first:
        _draw_label(surf, world(LOCATIONS[loc]), tr_location(LANG, loc), placed)


def _seg_dist(p, a, b):
    ax, ay, bx, by = a[0], a[1], b[0], b[1]
    dx, dy = bx - ax, by - ay
    l2 = dx * dx + dy * dy
    t = 0 if l2 == 0 else max(0, min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / l2))
    return math.hypot(p[0] - (ax + t * dx), p[1] - (ay + t * dy))


# --------------------------------------------------------------------------- Mouse cursor
# Over the map the pointer is an armoured gauntlet: open while hovering, a
# closed fist that "grabs" the map while you drag it. Drawn in a 32-unit grid
# at 4x and scaled down, so the edges stay smooth.
STEEL = (104, 92, 82)               # dark, greyish-brown blackened iron
STEEL_HI = (150, 138, 124)          # worn edges catching the light
STEEL_DK = (70, 61, 54)             # cuff
CURSOR_INK = (20, 16, 14)
CURSOR_RIM = (236, 226, 204)      # light parchment rim around the silhouette
CURSOR_PX = 32
_CURSORS = {}
_CURSOR_STATE = None


def _capsule(surf, color, a, b, r, k):
    """Thick segment a->b with round ends (grid units, k px per unit)."""
    ax, ay, bx, by = a[0] * k, a[1] * k, b[0] * k, b[1] * k
    dx, dy = bx - ax, by - ay
    ln = math.hypot(dx, dy) or 1
    nx, ny = -dy / ln * r * k, dx / ln * r * k
    pygame.draw.polygon(surf, color, ((ax + nx, ay + ny), (bx + nx, by + ny),
                                      (bx - nx, by - ny), (ax - nx, ay - ny)))
    pygame.draw.circle(surf, color, (ax, ay), r * k)
    pygame.draw.circle(surf, color, (bx, by), r * k)


def _rrect_pts(x, y, w, h, r, steps=5):
    """Outline points of a rounded rectangle (grid units)."""
    pts = []
    for cx, cy, a0 in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0),
                       (x + r, y + h - r, 90), (x + r, y + r, 180)):
        for i in range(steps + 1):
            a = math.radians(a0 + 90 * i / steps)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def _gauntlet(closed):
    """Cursor surface + hotspot. Open: a pointing gauntlet seen from the back,
    index finger stretched diagonally up-left like an arrow pointer, thumb out to
    the left, the other fingers curled. Closed: a fist from the back (the thumb
    is hidden in front), grabbing the map."""
    k = 8                                                   # drawn at 8x, scaled down
    surf = pygame.Surface((CURSOR_PX * k, CURSOR_PX * k), pygame.SRCALPHA)
    if closed:
        rot, shift = math.radians(-12), (0.0, -1.6)
    else:
        rot, shift = math.radians(-30), (-1.6, -1.2)
    c, sn = math.cos(rot), math.sin(rot)

    def T(p):                                               # rotate around the centre + shift
        x, y = p[0] - 16, p[1] - 16
        return (16 + x * c - y * sn + shift[0], 16 + x * sn + y * c + shift[1])

    def caps(color, a, b, r):
        _capsule(surf, color, T(a), T(b), r, k)

    def poly(color, pts):
        pygame.draw.polygon(surf, color, [(x * k, y * k) for x, y in map(T, pts)])

    o = 0.85                                                # ink outline (units)
    hand = (10.5, 13.0, 12.5, 11.0, 3.4)                   # back of the hand
    cuff = (10.0, 23.2, 13.5, 6.8, 1.8)
    if closed:
        hand = (9.0, 13.0, 14.5, 11.0, 3.4)
        cuff = (9.4, 23.2, 13.8, 6.8, 1.8)
        index = None
        thumb = ((10.0, 21.6), (7.9, 16.2), 1.7)           # side of the thumb, left of the fist
        curled = [((10.9, 11.4), (10.9, 14.5), 1.85), ((14.5, 10.9), (14.5, 14.5), 1.9),
                  ((18.1, 10.9), (18.1, 14.5), 1.9), ((21.6, 11.6), (21.6, 14.8), 1.75)]
    else:
        index = ((13.0, 15.0), (13.0, 3.2), 1.95)
        thumb = ((12.0, 20.5), (5.6, 15.4), 1.95)
        curled = [((17.2, 13.6), (17.2, 16.8), 1.85), ((20.3, 14.0), (20.3, 17.2), 1.8),
                  ((22.9, 15.2), (22.7, 18.2), 1.6)]
    fingers = ([index] if index else []) + ([thumb] if thumb else []) + curled

    # 0) thin light rim so the dark gauntlet stays visible on dark map areas
    rim = o + 0.45
    for a, b, r in fingers:
        caps(CURSOR_RIM, a, b, r + rim)
    poly(CURSOR_RIM, _rrect_pts(hand[0] - rim, hand[1] - rim, hand[2] + 2 * rim, hand[3] + 2 * rim, hand[4] + rim))
    poly(CURSOR_RIM, _rrect_pts(cuff[0] - rim, cuff[1] - rim, cuff[2] + 2 * rim, cuff[3] + 2 * rim, cuff[4] + rim))
    # 1) ink silhouette, one outline width larger
    for a, b, r in fingers:
        caps(CURSOR_INK, a, b, r + o)
    poly(CURSOR_INK, _rrect_pts(hand[0] - o, hand[1] - o, hand[2] + 2 * o, hand[3] + 2 * o, hand[4] + o))
    poly(CURSOR_INK, _rrect_pts(cuff[0] - o, cuff[1] - o, cuff[2] + 2 * o, cuff[3] + 2 * o, cuff[4] + o))
    # 2) steel plates (the fist's thumb sits behind the hand, only its side shows)
    poly(STEEL_DK, _rrect_pts(*cuff))
    if closed:
        caps(STEEL, *thumb[:2], thumb[2])
    poly(STEEL, _rrect_pts(*hand))
    if closed:                                              # edge where thumb meets hand
        caps(CURSOR_INK, (hand[0] + 0.15, hand[1] + 6.5), (hand[0] + 0.15, hand[1] + 10.6), 0.32)
    for a, b, r in fingers:
        if closed and (a, b, r) == thumb:
            continue
        caps(STEEL, a, b, r)
    # 3) plate edges (joints), knuckle line, highlights, cuff rivets
    for a, b, r in fingers:
        ts = (0.36, 0.68) if (a, b, r) == index else (0.55,)
        for t in ts:
            px, py = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            ln = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
            nx, ny = -(b[1] - a[1]) / ln * r * 0.85, (b[0] - a[0]) / ln * r * 0.85
            caps(CURSOR_INK, (px + nx, py + ny), (px - nx, py - ny), 0.3)
        caps(STEEL_HI, (a[0] - r * 0.35, a[1] + (b[1] - a[1]) * 0.12),
             (b[0] - r * 0.35, b[1] - (b[1] - a[1]) * 0.12), 0.42)
    kx0, kx1 = hand[0] + 1.2, hand[0] + hand[2] - 1.2
    caps(CURSOR_INK, (kx0, hand[1] + 3.6), (kx1, hand[1] + 3.6), 0.3)       # knuckle plate edge
    caps(STEEL_HI, (kx0 + 0.6, hand[1] + 5.4), (kx1 - 1.2, hand[1] + 5.4), 0.55)
    caps(CURSOR_INK, (cuff[0] + 0.6, cuff[1] + 0.2), (cuff[0] + cuff[2] - 0.6, cuff[1] + 0.2), 0.45)
    for x in (cuff[0] + 3.0, cuff[0] + cuff[2] / 2, cuff[0] + cuff[2] - 3.0):
        cx, cy = T((x, cuff[1] + 3.8))
        pygame.draw.circle(surf, STEEL_HI, (cx * k, cy * k), 0.8 * k)

    img = pygame.transform.smoothscale(surf, (CURSOR_PX, CURSOR_PX))
    if index:                                               # click point = fingertip
        tip = T((index[1][0], index[1][1] - index[2] + 0.4))
        hot = (max(0, int(round(tip[0]))), max(0, int(round(tip[1]))))
    else:
        hot = (16, 16)
    return img, hot


def set_cursor(state):
    """state: 'arrow', 'point' (legend), 'open' (over the map) or 'grab' (dragging).
    The gauntlet is drawn by draw_cursor() into the frame instead of being a
    system cursor: macOS shows custom SDL cursors at half resolution on Retina
    screens (they look pixelated), the frame itself is scaled smoothly."""
    global _CURSOR_STATE
    if state == _CURSOR_STATE:
        return
    _CURSOR_STATE = state
    try:
        if state in ("open", "grab"):
            pygame.mouse.set_visible(False)
        else:
            pygame.mouse.set_visible(True)
            pygame.mouse.set_cursor(pygame.SYSTEM_CURSOR_HAND if state == "point"
                                    else pygame.SYSTEM_CURSOR_ARROW)
    except (pygame.error, AttributeError, TypeError):
        pass


def draw_cursor(surf):
    """Draw the gauntlet at the mouse position (call last, right before flip)."""
    if _CURSOR_STATE not in ("open", "grab") or not pygame.mouse.get_focused():
        return
    if _CURSOR_STATE not in _CURSORS:
        _CURSORS[_CURSOR_STATE] = _gauntlet(_CURSOR_STATE == "grab")
    img, hot = _CURSORS[_CURSOR_STATE]
    mx, my = pygame.mouse.get_pos()
    surf.blit(img, (mx - hot[0], my - hot[1]))


def update_hover(mouse, drag=None):
    """Find the route/region under the mouse and pick the mouse cursor."""
    global HOVER_TRACK, HOVER_REGION
    if is_zooming():
        return
    name = None
    on_ui = False
    on_map = mouse[0] < MAP_W and mouse[1] < MAP_H
    if on_map and (sidebar_btn_rect().collidepoint(mouse)
                   or fullscreen_btn_rect().collidepoint(mouse)
                   or lang_btn_rect().collidepoint(mouse)
                   or (WAR_BORDERS is not None and borders_btn_rect().collidepoint(mouse))
                   or ("farbe" in _TILE_MAPS and style_btn_rect().collidepoint(mouse))
                   or (_DETAIL_CARD_RECT is not None and _DETAIL_CARD_RECT.collidepoint(mouse))):
        on_ui = True
        on_map = False
    elif mouse[1] >= MAP_H:
        if (play_button_rect().collidepoint(mouse)
                or timeline_hit_rect().collidepoint(mouse)
                or slider_hit_rect().collidepoint(mouse)):
            on_ui = True
    if drag is None:
        if SIDEBAR_OPEN:
            for rect, track_name in LEGEND_ROWS:
                if rect.collidepoint(mouse):
                    name, on_ui = track_name, True
        if name is None and on_map:
            best = 9.0                                       # hit radius in px
            for track in TRACKS:
                pts = _screen_routes()[track["name"]]
                for a, b in zip(pts, pts[1:]):
                    d = _seg_dist(mouse, a, b)
                    if d < best:
                        best, name = d, track["name"]
    HOVER_TRACK = name
    if drag is None and on_map and REGION_OV is not None:
        HOVER_REGION = REGION_OV.hover_info(screen_to_norm(mouse[0], mouse[1]), ZOOM, LANG)
    else:
        HOVER_REGION = None
    if drag == "pan":
        set_cursor("grab")
    elif drag is None and on_map:
        set_cursor("open")
    elif on_ui:
        set_cursor("point")
    else:
        set_cursor("arrow")


DARK = (16, 14, 18)


def _bez(p0, p1, p2, t):
    u = 1 - t
    return (u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
            u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1])


def _bez_d(p0, p1, p2, t):
    return (2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]),
            2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]))


def draw_horn(surf, cx, cy, color, scale=1.0):
    """The Horn of Gondor: a tapered, curved horn with a flared bell and bands."""
    P0, P1, P2 = (-9, 7), (-1, -10), (12, -5)        # tip -> bell (upper right)
    N = 18
    top, bot = [], []
    for i in range(N + 1):
        t = i / N
        bx, by = _bez(P0, P1, P2, t)
        dx, dy = _bez_d(P0, P1, P2, t)
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy / ln, dx / ln                   # normal
        w = (0.7 + 4.6 * t ** 1.6) * scale
        top.append((cx + bx * scale + nx * w, cy + by * scale + ny * w))
        bot.append((cx + bx * scale - nx * w, cy + by * scale - ny * w))
    poly = top + bot[::-1]
    pygame.draw.polygon(surf, color, poly)
    pygame.draw.polygon(surf, DARK, poly, max(1, int(1.6 * scale)))
    bell = _bez(P0, P1, P2, 1.0)                      # open mouth of the bell
    pygame.draw.circle(surf, DARK, (int(cx + bell[0] * scale), int(cy + bell[1] * scale)),
                       max(1, int(2.2 * scale)))
    for tb in (0.42, 0.6):                            # silver bands
        bx, by = _bez(P0, P1, P2, tb)
        dx, dy = _bez_d(P0, P1, P2, tb)
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy / ln, dx / ln
        w = (0.7 + 4.6 * tb ** 1.6) * scale
        pygame.draw.line(surf, DARK,
                         (cx + bx * scale + nx * w, cy + by * scale + ny * w),
                         (cx + bx * scale - nx * w, cy + by * scale - ny * w),
                         max(1, int(1.2 * scale)))


def draw_grey_hat(surf, cx, cy, color, scale=1.0):
    """Gandalf the Grey's pointed hat (same emblem as on Gandalf's route seal)."""
    _icon_hat(surf, cx, cy, 10.5 * scale, color, (26, 24, 30))


# Symbols a fallen character can be marked with.
SYMBOLS = {"horn": draw_horn, "hat": draw_grey_hat}


def draw_symbol(surf, cx, cy, color, kind, scale=1.0):
    SYMBOLS.get(kind, draw_horn)(surf, cx, cy, color, scale)


def _get_fallen_medallion(color, symbol):
    """Cached 4x-supersampeltes filigranes Gedenk-Medaillon (kein klobiger Pixelrand)."""
    key = (tuple(color), symbol)
    sp = _FALLEN_SEALS.get(key)
    if sp is not None:
        return sp
    ss = 4
    r = 9.2
    size = int(math.ceil((r + 3.0) * 2))
    big = pygame.Surface((size * ss, size * ss), pygame.SRCALPHA)
    c = (size * ss * 0.5, size * ss * 0.5)
    pygame.draw.circle(big, (248, 242, 224, 88), c, (r + 1.55) * ss)
    pygame.draw.circle(big, (*INK[:3], 222), c, (r + 0.90) * ss)
    pygame.draw.circle(big, (32, 28, 34, 240), c, r * ss)
    pygame.draw.circle(big, (186, 190, 202, 210), c, (r - 0.85) * ss, max(1, int(round(0.65 * ss))))
    draw_symbol(big, c[0], c[1], color, symbol, scale=0.68 * ss)
    sp = _FALLEN_SEALS[key] = pygame.transform.smoothscale(big, (size, size))
    return sp


def draw_fallen(surf, day):
    """Memorial markers for characters who have fallen by the given day.
    Drawn as a delicate 4x anti-aliased heraldic medallion (silver-on-sable)."""
    for f in FALLEN:
        if day >= f["day"]:
            x, y = world(LOCATIONS[f["location"]])
            if -24 <= x <= MAP_W + 24 and -24 <= y <= MAP_H + 24:
                sp = _get_fallen_medallion(f["color"], f.get("symbol", "horn"))
                surf.blit(sp, (int(round(x)) - sp.get_width() // 2, int(round(y)) - sp.get_height() // 2))


# --------------------------------------------------------------------------- Map overlay buttons (E1, E2 & E3)
def sidebar_btn_rect():
    return pygame.Rect(MAP_W - 44, 12, 34, 32)


def fullscreen_btn_rect():
    return pygame.Rect(MAP_W - 84, 12, 34, 32)


def lang_btn_rect():
    return pygame.Rect(MAP_W - 132, 12, 42, 32)


def layers_btn_rect():
    return pygame.Rect(MAP_W - 234, 12, 96, 32)


borders_btn_rect = layers_btn_rect


def style_btn_rect():
    return pygame.Rect(MAP_W - 338, 12, 98, 32)


def _layer_entries():
    """Alle 5 Ebenen für das Ebenen-Menü (Regel 6) mit aktuellem Status & Kurztaste."""
    return [
        ("borders",     tr(LANG, "layer_borders"),     "B", SHOW_WAR_BORDERS),
        ("map_art",     tr(LANG, "layer_map_art"),     "K", SHOW_MAP_ART),
        ("atmosphere",  tr(LANG, "layer_atmosphere"),  "A", SHOW_ATMOSPHERE),
        ("other_paths", tr(LANG, "layer_other_paths"), "W", SHOW_OTHER_PATHS),
        ("battles",     tr(LANG, "layer_battles"),     "S", SHOW_BATTLES),
    ]


def _toggle_layer(layer_id):
    global SHOW_WAR_BORDERS, SHOW_MAP_ART, SHOW_ATMOSPHERE, SHOW_OTHER_PATHS, SHOW_BATTLES
    if layer_id == "borders":
        SHOW_WAR_BORDERS = not SHOW_WAR_BORDERS
    elif layer_id == "map_art":
        SHOW_MAP_ART = not SHOW_MAP_ART
    elif layer_id == "atmosphere":
        SHOW_ATMOSPHERE = not SHOW_ATMOSPHERE
    elif layer_id == "other_paths":
        SHOW_OTHER_PATHS = not SHOW_OTHER_PATHS
    elif layer_id == "battles":
        SHOW_BATTLES = not SHOW_BATTLES


def draw_map_controls(surf, fonts, mouse, day=0.0):
    """Umschaltknöpfe oben rechts (inkl. Ebenen-Menü nach Regel 6) + Ringkrieg-Phasenplakette oben links."""
    global _LAYER_ITEM_RECTS
    btns = [(lang_btn_rect(), "lang"), (fullscreen_btn_rect(), "fs"), (sidebar_btn_rect(), "sb")]
    btns.insert(0, (layers_btn_rect(), "layers"))
    if "farbe" in _TILE_MAPS:
        btns.insert(0, (style_btn_rect(), "style"))
    for rect, kind in btns:
        hov = rect.collidepoint(mouse)
        bg = (46, 41, 52) if hov else (28, 25, 32)
        bd = GOLD if (hov or (kind == "layers" and LAYERS_MENU_OPEN) or (kind == "style" and MAP_STYLE == "farbe")) else (130, 114, 82)
        pygame.draw.rect(surf, bg, rect, border_radius=6)
        pygame.draw.rect(surf, bd, rect, 1, border_radius=6)
        cx, cy = rect.center
        if kind == "style":
            stxt = tr(LANG, "style_farbe" if MAP_STYLE == "farbe" else "style_papier")
            col = GOLD if MAP_STYLE == "farbe" else (216, 206, 184)
            lbl = fonts["tiny"].render(stxt, True, col)
            surf.blit(lbl, lbl.get_rect(center=(cx, cy)))
        elif kind == "layers":
            ltxt = tr(LANG, "layers_btn")
            col = GOLD if LAYERS_MENU_OPEN else (228, 218, 196)
            lbl = fonts["tiny"].render(ltxt, True, col)
            surf.blit(lbl, lbl.get_rect(center=(cx - 6, cy)))
            # Sauberes gezeichnetes Dreieck statt Unicode-Pfeil (keine fehlende Glyphe auf macOS)
            tx = rect.right - 13
            ty = cy
            if LAYERS_MENU_OPEN:
                tri = [(tx - 4, ty + 2), (tx + 4, ty + 2), (tx, ty - 3)]
            else:
                tri = [(tx - 4, ty - 2), (tx + 4, ty - 2), (tx, ty + 3)]
            pygame.draw.polygon(surf, col, tri)
        elif kind == "lang":
            lbl = fonts["panel_lbl"].render(tr(LANG, "lang_btn"), True, GOLD)
            surf.blit(lbl, lbl.get_rect(center=(cx, cy)))
        elif kind == "sb":
            if SIDEBAR_OPEN:
                pts = [(cx - 4, cy - 6), (cx + 4, cy), (cx - 4, cy + 6)]
                pygame.draw.line(surf, GOLD, (cx + 6, cy - 6), (cx + 6, cy + 6), 2)
            else:
                pts = [(cx + 4, cy - 6), (cx - 4, cy), (cx + 4, cy + 6)]
                pygame.draw.line(surf, GOLD, (cx - 6, cy - 6), (cx - 6, cy + 6), 2)
            pygame.draw.lines(surf, GOLD, False, pts, 2)
        else:
            r = 7 if not FULLSCREEN else 5
            for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                px, py = cx + sx * r, cy + sy * r
                d = -4 if not FULLSCREEN else 4
                pygame.draw.line(surf, GOLD, (px, py), (px + sx * d, py), 2)
                pygame.draw.line(surf, GOLD, (px, py), (px, py + sy * d), 2)

    # Aufklappbares Ebenen-Menü (Regel 6)
    _LAYER_ITEM_RECTS = []
    if LAYERS_MENU_OPEN:
        entries = _layer_entries()
        mw_menu = 186
        row_h = 28
        mh_menu = len(entries) * row_h + 12
        anchor = layers_btn_rect()
        mx = max(8, min(MAP_W - mw_menu - 8, anchor.right - mw_menu))
        my = anchor.bottom + 6
        menu_rect = pygame.Rect(mx, my, mw_menu, mh_menu)
        pygame.draw.rect(surf, (24, 21, 28), menu_rect, border_radius=7)
        pygame.draw.rect(surf, GOLD, menu_rect, 1, border_radius=7)
        for idx, (lid, label, key_lbl, enabled) in enumerate(entries):
            rr = pygame.Rect(mx + 5, my + 6 + idx * row_h, mw_menu - 10, row_h - 2)
            _LAYER_ITEM_RECTS.append((rr, lid))
            if rr.collidepoint(mouse):
                pygame.draw.rect(surf, (48, 43, 56), rr, border_radius=5)
            # Häkchen-Kästchen
            cb = pygame.Rect(rr.left + 8, rr.centery - 6, 12, 12)
            pygame.draw.rect(surf, GOLD if enabled else (110, 100, 86), cb, 1, border_radius=2)
            if enabled:
                pygame.draw.rect(surf, GOLD, cb.inflate(-4, -4), border_radius=1)
            t_col = (238, 228, 206) if enabled else HUD_DIM
            surf.blit(fonts["panel_sm"].render(label, True, t_col), (cb.right + 8, rr.top + 4))
            k_img = fonts["tiny"].render(key_lbl, True, (176, 162, 134))
            surf.blit(k_img, k_img.get_rect(midright=(rr.right - 8, rr.centery)))

    # Ringkrieg-Phasenanzeige oben links (E2), wenn dynamische Grenzen aktiv sind
    if WAR_BORDERS is not None and SHOW_WAR_BORDERS:
        phase_txt = WAR_BORDERS.current_phase_label(day, LANG)
        s_lbl = fonts["tiny"].render(tr(LANG, "war_phase_lbl"), True, (110, 74, 44))
        s_ph = fonts["panel_sm"].render(phase_txt, True, INK)
        # Kompakte Farb-Legende der Hauptfraktionen
        fac_items = [
            ((56, 84, 122), "Gondor"),
            ((54, 96, 46), "Rohan"),
            ((78, 58, 102), "Isengart" if LANG == "de" else "Isengard"),
            ((156, 36, 30), "Mordor"),
        ]
        leg_w = sum(fonts["tiny"].size(n)[0] + 22 for _, n in fac_items)
        right_reserve = 360 if "farbe" in _TILE_MAPS else 256
        bw = min(MAP_W - right_reserve, max(s_ph.get_width() + 24, leg_w + 20))
        bh = s_lbl.get_height() + s_ph.get_height() + 26
        if bw > 140:
            pill = pygame.Surface((bw, bh), pygame.SRCALPHA)
            pygame.draw.rect(pill, (244, 236, 214, 228), pill.get_rect(), border_radius=7)
            pygame.draw.rect(pill, INK, pill.get_rect(), 1, border_radius=7)
            pill.blit(s_lbl, (11, 5))
            pill.blit(s_ph, (11, 6 + s_lbl.get_height()))
            fx = 12
            fy = 10 + s_lbl.get_height() + s_ph.get_height()
            for fcol, fname in fac_items:
                pygame.draw.circle(pill, fcol, (fx + 4, fy + 6), 4)
                fs = fonts["tiny"].render(fname, True, INK)
                pill.blit(fs, (fx + 12, fy))
                fx += fs.get_width() + 22
            surf.blit(pill, (12, 12))


def draw_help_overlay(surf, fonts):
    """Kompakte Tasten-Hilfe (Taste H, Regel 6) – zweisprachig DE/EN."""
    if not SHOW_HELP or MAP_W < 280 or MAP_H < 200:
        return
    w = min(530, MAP_W - 36)
    h = min(310, MAP_H - 36)
    box = pygame.Rect((MAP_W - w) // 2, (MAP_H - h) // 2, w, h)
    panel = pygame.Surface((w, h), pygame.SRCALPHA)
    pygame.draw.rect(panel, (24, 21, 28, 240), panel.get_rect(), border_radius=10)
    pygame.draw.rect(panel, (*GOLD, 220), panel.get_rect(), 2, border_radius=10)
    surf.blit(panel, box.topleft)

    x = box.left + 20
    y = box.top + 16
    surf.blit(fonts["panel_big"].render(tr(LANG, "help_title"), True, GOLD), (x, y))
    cl = fonts["tiny"].render(tr(LANG, "help_close"), True, HUD_DIM)
    surf.blit(cl, cl.get_rect(topright=(box.right - 18, y + 6)))
    y += 38
    pygame.draw.line(surf, (86, 74, 54), (x, y), (box.right - 20, y), 1)
    y += 12

    col1_x = x
    col2_x = box.left + max(255, int(w * 0.56))
    surf.blit(fonts["tiny"].render(tr(LANG, "help_sec_play"), True, GOLD), (col1_x, y))
    surf.blit(fonts["tiny"].render(tr(LANG, "help_sec_layers"), True, GOLD), (col2_x, y))
    y += 22

    left_items = [
        tr(LANG, "help_play"),
        tr(LANG, "help_skip"),
        tr(LANG, "help_zoom"),
        tr(LANG, "help_style"),
        tr(LANG, "help_lang"),
        tr(LANG, "help_ui"),
    ]
    for i, txt in enumerate(left_items):
        surf.blit(fonts["panel_sm"].render(txt, True, HUD_TEXT), (col1_x, y + i * 26))

    on_s = "AN" if LANG == "de" else "ON"
    off_s = "AUS" if LANG == "de" else "OFF"
    for i, (_, label, key_lbl, enabled) in enumerate(_layer_entries()):
        ly = y + i * 26
        # Kleiner goldener Statuspunkt statt fehlender Unicode-Glyphe
        pygame.draw.circle(surf, GOLD if enabled else (96, 88, 76), (col2_x + 5, ly + 8), 4)
        line = f"{key_lbl} · {label} ({on_s if enabled else off_s})"
        surf.blit(fonts["panel_sm"].render(line, True, HUD_TEXT if enabled else HUD_DIM), (col2_x + 16, ly))


def draw_region_banner(surf, fonts, day=0.0, mouse=(0, 0)):
    """
    Zeigt links unten auf der Karte:
    - bei angeklickter Region (SELECTED_REGION): ausführliche Detailkarte mit
      Herrschaft, Charakteristik, Bevölkerungs-Balken, Landschaft & Reisebezug
    - bei gehoverter Route: durchquerte Gebiete der Route
    - sonst bei Gebiets-Hover: kompakte Vorschau-Plakette mit Klick-Hinweis
    """
    global _DETAIL_CARD_RECT, _DETAIL_CLOSE_RECT
    _DETAIL_CARD_RECT = None
    _DETAIL_CLOSE_RECT = None
    if REGION_OV is None:
        return

    # 1. Routen-Hover hat temporär Vorrang als kompakte Leiste (überdeckt Detailkarte nicht dauerhaft)
    if HOVER_TRACK is not None and SELECTED_REGION is None:
        tr_obj = next((t for t in TRACKS if t["name"] == HOVER_TRACK), None)
        if tr_obj is not None:
            regs = REGION_OV.route_regions(tr_obj["name"], _route(tr_obj), LANG)
            if regs:
                text = tr_track_name(LANG, tr_obj["name"])
                sub = tr(LANG, "route_regions") + " → ".join(regs[:10]) + (" …" if len(regs) > 10 else "")
                _draw_compact_pill(surf, fonts, text, sub)
                return

    # 2. Angeklickte / angeheftete Region: ausführliches Detailfenster links unten
    if SELECTED_REGION is not None:
        tier, idx = SELECTED_REGION
        det = REGION_OV.get_region_details(tier, idx, day, WAR_BORDERS, TRACKS, _route, LANG)
        if det is not None:
            _draw_region_detail_card(surf, fonts, det, mouse)
            return

    # 3. Nur Hover: kompakte Vorschau-Plakette + Hinweis „Klicken für Details“
    if HOVER_REGION is not None:
        tier, _, name, parent = HOVER_REGION
        if name:
            t_lbl = tr(LANG, f"tier_{tier}")
            text = f"{name}  ·  {parent}" if parent else name
            sub = f"{t_lbl}  ·  {tr(LANG, 'click_hint')}"
            _draw_compact_pill(surf, fonts, text, sub)


def _draw_compact_pill(surf, fonts, text, sub=None):
    s_main = fonts["panel_med"].render(text, True, INK)
    s_sub = fonts["tiny"].render(sub, True, (92, 70, 50)) if sub else None
    bw = max(s_main.get_width(), s_sub.get_width() if s_sub else 0) + 24
    right_margin = 230 if (MAP_ART is not None and SHOW_MAP_ART and MAP_W > 520) else 28
    bw = min(bw, max(160, MAP_W - right_margin))
    bh = (s_main.get_height() + (s_sub.get_height() + 2 if s_sub else 0)) + 14
    box = pygame.Rect(14, MAP_H - bh - 12, bw, bh)
    pill = pygame.Surface((bw, bh), pygame.SRCALPHA)
    pygame.draw.rect(pill, (244, 236, 214, 238), pill.get_rect(), border_radius=7)
    pygame.draw.rect(pill, INK, pill.get_rect(), 1, border_radius=7)
    pill.blit(s_main, (12, 6))
    if s_sub:
        pill.blit(s_sub, (12, 8 + s_main.get_height()))
    surf.blit(pill, box.topleft)


def _draw_region_detail_card(surf, fonts, det, mouse):
    """Stilvolle, strukturierte Pergament-Folio-Detailkarte im Tolkien-Kartenstil (links unten)."""
    global _DETAIL_CARD_RECT, _DETAIL_CLOSE_RECT
    pad = 16
    card_w = min(442, max(320, MAP_W - 28))
    inner_w = card_w - 2 * pad

    f_title = fonts.get("card_title", fonts["panel_med"])
    f_title_sm = fonts.get("card_title_sm", fonts["panel_sm"])
    f_body = fonts.get("card_body", fonts["tiny"])
    f_lbl = fonts.get("card_lbl", fonts["tiny"])
    f_stat = fonts.get("card_stat", fonts["tiny"])
    f_tiny = fonts["tiny"]

    # 1. Titel + übergeordnetes Reich + Beschreibung umbrechen
    t_lbl = tr(LANG, f"tier_{det['tier']}")
    desc_lines = wrap_text(det["description"], f_body, inner_w)

    # Strukturierte Bevölkerungs-Zeilen (2 Spalten bei >= 2 Kulturen)
    cults = det["cultures"]
    cult_rows = (len(cults) + 1) // 2 if len(cults) > 1 else len(cults)

    # Strukturierte Landschafts-Chips
    terrains = det["terrains"]
    p_cnt, s_cnt = det["provinces"], det["settlements"]
    if LANG == "de":
        p_txt = f"{p_cnt} {'Provinz' if p_cnt == 1 else 'Provinzen'}"
        s_txt = f"{s_cnt} {'Siedlung' if s_cnt == 1 else 'Siedlungen'}"
    else:
        p_txt = f"{p_cnt} {'province' if p_cnt == 1 else 'provinces'}"
        s_txt = f"{s_cnt} {'settlement' if s_cnt == 1 else 'settlements'}"

    # Gefährten-Gruppen mit eigener Routenfarbe
    fell_items = []
    for fn in det["fellowship"]:
        tr_obj = next((t for t in TRACKS if t["name"] == fn), None)
        col = tr_obj["color"] if tr_obj else (96, 128, 74)
        fell_items.append((tr_track_name(LANG, fn), col))

    # Gesamthöhe sauber aus den Sektionen berechnen
    hdr_h = 58
    y_calc = hdr_h + 10
    y_calc += len(desc_lines) * 18 + 10
    if cults:
        y_calc += 16 + 14 + 10 + cult_rows * 19 + 10   # Abschnittstitel + Balken + 2-Spalten-Legende
    y_calc += 16 + 24 + 24                              # Landschaft + Metrik-Leiste
    if fell_items:
        # 1 oder 2 Zeilen im Fußband
        est_w = sum(f_tiny.size(n)[0] + 24 for n, _ in fell_items)
        f_rows = 2 if est_w > inner_w else 1
        y_calc += 10 + 18 + f_rows * 17 + 8
    h = y_calc + 10

    card_x = 14
    card_y = max(62, MAP_H - h - 12)
    card_rect = pygame.Rect(card_x, card_y, card_w, h)
    _DETAIL_CARD_RECT = card_rect

    card = pygame.Surface((card_w, h), pygame.SRCALPHA)
    full_r = card.get_rect()

    # Pergament-Grundfläche & abgesetztes Kopfband
    pygame.draw.rect(card, (245, 236, 212, 246), full_r, border_radius=8)
    hdr_r = pygame.Rect(1, 1, card_w - 2, hdr_h)
    pygame.draw.rect(card, (231, 218, 186, 248), hdr_r, border_top_left_radius=7, border_top_right_radius=7)
    pygame.draw.line(card, (166, 134, 82, 220), (pad - 2, hdr_h), (card_w - pad + 2, hdr_h), 1)

    # Doppelter Tolkien-Kartenrahmen (dunkle Sepia-Tinte außen + feines Antikes Gold innen)
    pygame.draw.rect(card, (62, 42, 24, 245), full_r, 2, border_radius=8)
    pygame.draw.rect(card, (176, 134, 62, 200), full_r.inflate(-6, -6), 1, border_radius=6)

    # Zarte Rauten-Eckornamente
    for ex, ey in ((8, 8), (card_w - 9, 8), (8, h - 9), (card_w - 9, h - 9)):
        pts = [(ex, ey - 3), (ex + 3, ey), (ex, ey + 3), (ex - 3, ey)]
        pygame.draw.polygon(card, (168, 126, 54), pts)

    # Schließen-Siegel (×) oben rechts
    close_local = pygame.Rect(card_w - 32, 11, 21, 21)
    _DETAIL_CLOSE_RECT = close_local.move(card_x, card_y)
    c_hov = _DETAIL_CLOSE_RECT.collidepoint(mouse)
    pygame.draw.rect(card, (214, 198, 162) if c_hov else (226, 212, 180), close_local, border_radius=5)
    pygame.draw.rect(card, (92, 66, 38), close_local, 1, border_radius=5)
    cx, cy = close_local.center
    pygame.draw.line(card, INK, (cx - 4, cy - 4), (cx + 4, cy + 4), 2)
    pygame.draw.line(card, INK, (cx + 4, cy - 4), (cx - 4, cy + 4), 2)

    # --- Sektion 1: Kopf (Titel in Uncial Antiqua + Status-Pills) ---
    title_txt = det["name"]
    max_tw = card_w - pad - 44
    t_surf = f_title.render(title_txt, True, (46, 30, 18))
    if t_surf.get_width() > max_tw:
        t_surf = f_title_sm.render(title_txt, True, (46, 30, 18))
    card.blit(t_surf, (pad, 7))
    if det["parent"]:
        p_surf = f_body.render("·  " + det["parent"], True, (112, 84, 52))
        if pad + t_surf.get_width() + 10 + p_surf.get_width() < card_w - 38:
            card.blit(p_surf, (pad + t_surf.get_width() + 8, 11))

    # Status-Pills unter dem Titel (Stufe + Live-Herrschaft/Besatzung)
    py_pill = 34
    x_cur = pad
    s_t = f_tiny.render(t_lbl, True, (86, 64, 42))
    r_t = pygame.Rect(x_cur, py_pill, s_t.get_width() + 12, 17)
    pygame.draw.rect(card, (220, 206, 174), r_t, border_radius=4)
    pygame.draw.rect(card, (158, 132, 92), r_t, 1, border_radius=4)
    card.blit(s_t, (r_t.x + 6, r_t.y + 1))
    x_cur = r_t.right + 8

    if det["control"]:
        ctrl_pre = tr(LANG, "detail_occupied") if det["is_occupied"] else tr(LANG, "detail_control")
        ctrl_col = (146, 34, 28) if det["is_occupied"] else (58, 44, 30)
        pill_bg = (242, 214, 206) if det["is_occupied"] else (236, 226, 200)
        pill_bd = (176, 62, 52) if det["is_occupied"] else (156, 134, 96)
        s_c = f_tiny.render(ctrl_pre + det["control"], True, ctrl_col)
        r_c = pygame.Rect(x_cur, py_pill, s_c.get_width() + 22, 17)
        pygame.draw.rect(card, pill_bg, r_c, border_radius=4)
        pygame.draw.rect(card, pill_bd, r_c, 1, border_radius=4)
        pygame.draw.circle(card, det["control_color"], (r_c.x + 8, r_c.centery), 4)
        card.blit(s_c, (r_c.x + 16, r_c.y + 1))

    # --- Sektion 2: Kurzbeschreibung ---
    y = hdr_h + 10
    for line in desc_lines:
        card.blit(f_body.render(line, True, (52, 38, 26)), (pad, y))
        y += 18
    y += 8

    # --- Sektion 3: Bevölkerung (strukturierter Segmentbalken + 2-Spalten-Legende) ---
    if cults:
        pygame.draw.line(card, (206, 190, 158), (pad, y - 4), (card_w - pad, y - 4), 1)
        card.blit(f_lbl.render(tr(LANG, "detail_pop"), True, (118, 86, 48)), (pad, y))
        y += 16

        bar_h = 12
        bar_rect = pygame.Rect(pad, y, inner_w, bar_h)
        pygame.draw.rect(card, (214, 200, 170), bar_rect, border_radius=4)
        bx = pad
        total_pct = sum(p for _, p, _ in cults) or 100
        for i, (_, pct, col) in enumerate(cults):
            seg_w = (pad + inner_w - bx) if i == len(cults) - 1 else max(4, int(round(inner_w * pct / total_pct)))
            if seg_w > 0:
                seg_r = pygame.Rect(bx, y, seg_w, bar_h)
                pygame.draw.rect(card, col, seg_r, border_radius=3 if len(cults) == 1 else 0)
                # Feiner Lichtstreifen oben auf dem Balken für plastischen Atlas-Look
                hi_col = _mix(col, (255, 250, 236), 0.28)
                pygame.draw.rect(card, hi_col, (bx, y + 1, seg_w, 3))
                if i > 0:
                    pygame.draw.line(card, (62, 42, 24), (bx, y), (bx, y + bar_h - 1), 1)
                bx += seg_w
        pygame.draw.rect(card, (76, 54, 34), bar_rect, 1, border_radius=4)
        y += bar_h + 9

        # Saubere 2-Spalten-Kulturlegende mit Farbpunkt & rechtsbündiger Prozentzahl
        col_w = (inner_w - 14) // 2 if len(cults) > 1 else inner_w
        for idx_c, (cname, pct, col) in enumerate(cults):
            ci = idx_c % 2 if len(cults) > 1 else 0
            ri = idx_c // 2 if len(cults) > 1 else idx_c
            lx = pad + ci * (col_w + 14)
            ly = y + ri * 19
            pygame.draw.circle(card, col, (lx + 5, ly + 7), 4)
            pygame.draw.circle(card, (64, 44, 26), (lx + 5, ly + 7), 4, 1)
            pct_s = f_stat.render(f"{pct}%", True, (62, 42, 24))
            card.blit(pct_s, (lx + col_w - pct_s.get_width(), ly))
            max_nw = col_w - pct_s.get_width() - 18
            disp_n = cname
            while len(disp_n) > 6 and f_tiny.size(disp_n)[0] > max_nw:
                disp_n = disp_n[:-2] + "…"
            card.blit(f_tiny.render(disp_n, True, (56, 42, 28)), (lx + 14, ly + 1))
        y += cult_rows * 19 + 8

    # --- Sektion 4: Landschaft & Gebiets-Metriken ---
    pygame.draw.line(card, (206, 190, 158), (pad, y - 4), (card_w - pad, y - 4), 1)
    card.blit(f_lbl.render(tr(LANG, "detail_terrain"), True, (118, 86, 48)), (pad, y))
    y += 16

    tx = pad
    for tname, tpct in terrains:
        chip_txt = f"{tname} {tpct}%"
        cs = f_tiny.render(chip_txt, True, (66, 50, 34))
        cr = pygame.Rect(tx, y, cs.get_width() + 12, 18)
        if cr.right <= card_w - pad:
            pygame.draw.rect(card, (232, 222, 196), cr, border_radius=4)
            pygame.draw.rect(card, (182, 162, 126), cr, 1, border_radius=4)
            card.blit(cs, (cr.x + 6, cr.y + 2))
            tx = cr.right + 6
    y += 24

    # Kompakte Metrik-Leiste: Provinzen | Siedlungen
    s_p = f_stat.render(p_txt, True, (68, 50, 34))
    s_s = f_stat.render(s_txt, True, (68, 50, 34))
    card.blit(s_p, (pad, y))
    sep_x = pad + s_p.get_width() + 12
    pygame.draw.line(card, (176, 156, 120), (sep_x, y + 2), (sep_x, y + 14), 1)
    card.blit(s_s, (sep_x + 12, y))
    y += 22

    # --- Sektion 5: Reisebezug (Fußband mit farbigen Gefährten-Punkten) ---
    if fell_items:
        y += 4
        foot_h = h - y - 5
        foot_r = pygame.Rect(6, y, card_w - 12, foot_h)
        pygame.draw.rect(card, (233, 222, 194, 240), foot_r, border_radius=5)
        pygame.draw.line(card, (192, 170, 128), (pad, y), (card_w - pad, y), 1)
        fy = y + 5
        card.blit(f_lbl.render(tr(LANG, "detail_fellowship").upper(), True, (84, 102, 60)), (pad, fy))
        fy += 15
        fx = pad
        for fname, fcol in fell_items:
            fs = f_tiny.render(fname, True, (48, 42, 30))
            need_w = 14 + fs.get_width() + 12
            if fx + need_w > card_w - pad and fx > pad:
                fx = pad
                fy += 16
            pygame.draw.circle(card, fcol, (fx + 4, fy + 6), 4)
            pygame.draw.circle(card, (56, 40, 24), (fx + 4, fy + 6), 4, 1)
            card.blit(fs, (fx + 12, fy))
            fx += need_w

    surf.blit(card, card_rect.topleft)


# --------------------------------------------------------------------------- HUD panel
def draw_panel(surf, fonts, minute, day, playing):
    if not SIDEBAR_OPEN:
        LEGEND_ROWS.clear()
        return
    px = MAP_W
    pygame.draw.rect(surf, PANEL_BG, (px, 0, PANEL_W, MAP_H))
    pygame.draw.rect(surf, GOLD, (px, 0, 3, MAP_H))

    ev_idx, ev = current_event_with_idx(minute)
    date, film_disp, title, text = tr_event(LANG, ev_idx, ev)
    film_en = ev[3]
    _, _, tif, rt = split_minute(minute)
    pad = 20
    compact = (OTHER_PATHS is not None and MAP_H < 820)
    y = 12 if compact else 16

    surf.blit(fonts["panel_lbl"].render(tr(LANG, "date"), True, HUD_DIM), (px + pad, y)); y += 16 if compact else 19
    surf.blit(fonts["panel_big"].render(date, True, GOLD), (px + pad, y)); y += 33 if compact else 38

    fc = FILM_COLORS.get(film_en, HUD_TEXT)
    surf.blit(fonts["panel_lbl"].render(tr(LANG, "film_ext"), True, HUD_DIM), (px + pad, y)); y += 16 if compact else 19
    for line in wrap_text(film_disp, fonts["panel_med"], PANEL_W - 2 * pad):
        surf.blit(fonts["panel_med"].render(line, True, fc), (px + pad, y)); y += 20 if compact else 23
    surf.blit(fonts["panel_sm"].render(f"{fmt_tc(tif)} / {fmt_tc(rt)}", True, HUD_DIM),
              (px + pad, y)); y += 18 if compact else 22

    surf.blit(fonts["panel_lbl"].render(tr(LANG, "event"), True, HUD_DIM), (px + pad, y)); y += 17 if compact else 20
    for line in wrap_text(title, fonts["panel_med"], PANEL_W - 2 * pad):
        surf.blit(fonts["panel_med"].render(line, True, HUD_TEXT), (px + pad, y)); y += 20 if compact else 23
    y += 1 if compact else 2
    for line in wrap_text(text, fonts["panel_sm"], PANEL_W - 2 * pad):
        surf.blit(fonts["panel_sm"].render(line, True, HUD_DIM), (px + pad, y)); y += 16 if compact else 19
    y += 6 if compact else 10

    # Legend: every group's colour + name + aktuelles Gebiet (Schritt 6)
    has_other = OTHER_PATHS is not None
    if has_other:
        n_leg = len(TRACKS) + len(FALLEN)
        other_rows_cnt = (len(OTHER_PATHS.paths) + 1) // 2
        other_row_h = 16 if compact else 18
        other_need = 22 + other_rows_cnt * other_row_h + 24
        avail_leg = max(180, (MAP_H - other_need) - (y + 22))
        row_step = max(25, min(32, avail_leg // max(1, n_leg)))
        name_dy = 13 if row_step <= 26 else (14 if row_step <= 28 else 16)
    else:
        other_row_h = 18
        row_step = 43
        name_dy = 22
    sub_dy = row_step - name_dy
    seal_r = 6 if (has_other and row_step < 28) else (7 if has_other else 9)
    pygame.draw.line(surf, (70, 64, 60), (px + pad, y), (px + PANEL_W - pad, y), 1); y += 6 if compact else 8
    surf.blit(fonts["panel_lbl"].render(tr(LANG, "legend"), True, HUD_DIM), (px + pad, y)); y += 16 if compact else 18
    LEGEND_ROWS.clear()
    for track in TRACKS:
        active = track_active(track, day)
        row = pygame.Rect(px + 8, y - 2, PANEL_W - 16, row_step)
        LEGEND_ROWS.append((row, track["name"]))
        if track["name"] == HOVER_TRACK:                  # hovered: highlight the row
            pygame.draw.rect(surf, PANEL_BG2, row, border_radius=6)
            pygame.draw.rect(surf, track["color"], row, 1, border_radius=6)
        col = track["color"] if active else (74, 70, 66)
        legend_seal(surf, (px + pad + 7, y + 8), col, track.get("icon", "star"), r=seal_r)
        name_col = HUD_TEXT if active else (104, 98, 92)
        lbl_txt = tr_track_name(LANG, track_label(track, day))
        f_name = fonts["panel_sm"] if has_other else fonts["panel_med"]
        surf.blit(f_name.render(lbl_txt, True, name_col), (px + pad + 22, y)); y += name_dy
        if active:
            reg = REGION_OV.group_region_label(track_position(track, day), LANG) if REGION_OV else ""
            if reg:
                sub = tr(LANG, "through_prefix") + reg
            else:
                sub = tr_at_location(LANG, nearest_location(track, day))
        elif day < track["keyframes"][0][0]:
            bef = tr(LANG, "with_pippin") if track.get("before") == "with Pippin" else tr(LANG, "yet_to_set_out")
            sub = f"- {bef} -"
        else:
            sub = f"- {tr(LANG, 'journey_ended')} -"
        sub_col = HUD_DIM if active else (90, 86, 82)
        # Kürzen falls sehr lang, damit nichts rechts abgeschnitten wird
        max_sub_w = PANEL_W - 2 * pad - 22
        while len(sub) > 10 and fonts["panel_sm"].size(sub)[0] > max_sub_w:
            sub = sub[:-2] + "…"
        surf.blit(fonts["panel_sm"].render(sub, True, sub_col), (px + pad + 22, y)); y += sub_dy

    # Fallen characters (e.g. Boromir): one compact line each
    for f in FALLEN:
        fallen = day >= f["day"]
        cx, cy = px + pad + 7, y + 8
        fname, fnote, fwith = tr_fallen(LANG, f)
        if fallen:
            rr_f = 9 if has_other else 11
            pygame.draw.circle(surf, (40, 38, 46), (cx, cy), rr_f)
            pygame.draw.circle(surf, (170, 175, 188), (cx, cy), rr_f, 1)
            draw_symbol(surf, cx, cy, f["color"], f.get("symbol", "horn"), scale=0.80 if has_other else 0.95)
            note = fnote
            name_col, note_col = HUD_TEXT, HUD_DIM
        else:
            pygame.draw.circle(surf, (74, 70, 66), (cx, cy), 4 if has_other else 5)
            note = fwith
            name_col, note_col = (104, 98, 92), (90, 86, 82)
        f_name = fonts["panel_sm"] if has_other else fonts["panel_med"]
        surf.blit(f_name.render(fname, True, name_col), (px + pad + 22, y)); y += name_dy
        max_sub_w = PANEL_W - 2 * pad - 22
        while len(note) > 10 and fonts["panel_sm"].size(note)[0] > max_sub_w:
            note = note[:-2] + "…"
        surf.blit(fonts["panel_sm"].render(note, True, note_col), (px + pad + 22, y)); y += sub_dy

    # Paket D.1: Weitere Wege (kompaktes 2-Spalten-Raster, jeder Weg/Charakter einzeln umschaltbar)
    OTHER_PATH_ROWS.clear()
    if OTHER_PATHS is not None and y + 36 < MAP_H - 26:
        y += 4
        pygame.draw.line(surf, (62, 56, 52), (px + pad, y), (px + PANEL_W - pad, y), 1); y += 6
        hdr_col = HUD_DIM if SHOW_OTHER_PATHS else (104, 98, 92)
        surf.blit(fonts["panel_lbl"].render(tr(LANG, "other_paths_legend"), True, hdr_col), (px + pad, y)); y += 14 if compact else 15
        col_w = (PANEL_W - 2 * pad - 6) // 2
        row_h = other_row_h
        for idx_p, entry in enumerate(OTHER_PATHS.paths):
            col_i = idx_p % 2
            row_i = idx_p // 2
            ry = y + row_i * row_h
            if ry + 14 >= MAP_H - 22:
                break
            rx = px + pad + col_i * (col_w + 6)
            pid = entry["id"]
            on = SHOW_OTHER_PATHS and OTHER_PATHS.is_enabled(pid)
            active_p = OTHER_PATHS.path_active(entry, day, minute=minute)
            row = pygame.Rect(rx - 2, ry - 1, col_w + 2, row_h - 1)
            OTHER_PATH_ROWS.append((row, pid))
            cb = pygame.Rect(rx, ry + 3, 10, 10)
            pygame.draw.rect(surf, (44, 40, 48), cb, border_radius=2)
            pygame.draw.rect(surf, GOLD if on else (92, 86, 80), cb, 1, border_radius=2)
            if on:
                pygame.draw.rect(surf, GOLD, cb.inflate(-4, -4), border_radius=1)
            col = OTHER_PATHS.path_color(entry, day) if (on and active_p) else (88, 82, 76)
            sp = OTHER_PATHS.get_seal_surface(col, entry["icon"], radius=5, faded=(not on or not active_p))
            surf.blit(sp, (rx + 19 - sp.get_width() // 2, ry + 8 - sp.get_height() // 2))
            lbl = OTHER_PATHS.path_label(entry, day, LANG)
            max_tw = col_w - 28
            while len(lbl) > 6 and fonts["panel_sm"].size(lbl)[0] > max_tw:
                lbl = lbl[:-2] + "…"
            tcol = (HUD_TEXT if active_p else HUD_DIM) if on else (96, 90, 84)
            surf.blit(fonts["panel_sm"].render(lbl, True, tcol), (rx + 28, ry + 1))

    status = tr(LANG, "playing") if playing else tr(LANG, "paused")
    surf.blit(fonts["panel_sm"].render(status, True, GOLD), (px + pad, MAP_H - 24))


# --------------------------------------------------------------------------- Timeline + sliders
def _bar_split_x():
    return WIN_W - SLIDER_W


def timeline_geom():
    return 74, _bar_split_x() - 24, MAP_H + 40    # x0, x1, y (room for the play button)


def play_button_geom():
    return 38, MAP_H + 40, 16                     # cx, cy, radius


def play_button_rect():
    cx, cy, r = play_button_geom()
    return pygame.Rect(cx - r - 6, cy - r - 6, 2 * (r + 6), 2 * (r + 6))


def draw_play_button(surf, playing, mouse=(0, 0)):
    cx, cy, r = play_button_geom()
    hov = play_button_rect().collidepoint(mouse)
    pygame.draw.circle(surf, (72, 66, 80) if hov else (52, 48, 58), (cx, cy), r)
    pygame.draw.circle(surf, (242, 210, 126) if hov else GOLD, (cx, cy), r, 2)
    if playing:                                   # running -> Stop icon (square)
        pygame.draw.rect(surf, GOLD, (cx - 6, cy - 6, 12, 12))
    else:                                         # stopped -> Play icon (triangle)
        pygame.draw.polygon(surf, GOLD, [(cx - 5, cy - 7), (cx - 5, cy + 7), (cx + 8, cy)])


def speed_geom():
    sx = _bar_split_x()
    return sx + 24, WIN_W - 24, MAP_H + 32        # x0, x1, y


def zoom_geom():
    sx = _bar_split_x()
    return sx + 24, WIN_W - 24, MAP_H + 78        # x0, x1, y


def timeline_hit_rect():
    return pygame.Rect(0, MAP_H, _bar_split_x(), BAR_H)


def slider_hit_rect():
    return pygame.Rect(_bar_split_x(), MAP_H, SLIDER_W, BAR_H)


def _draw_slider(surf, fonts, geom, label, value_text, pos):
    sx0, sx1, sy = geom
    surf.blit(fonts["panel_lbl"].render(label, True, HUD_DIM), (sx0, sy - 22))
    val = fonts["panel_med"].render(value_text, True, GOLD)
    surf.blit(val, (sx1 - val.get_width(), sy - 26))
    pygame.draw.line(surf, (90, 84, 80), (sx0, sy), (sx1, sy), 3)
    kx = sx0 + (sx1 - sx0) * pos
    pygame.draw.circle(surf, GOLD, (int(kx), sy), 7)
    pygame.draw.circle(surf, (255, 255, 255), (int(kx), sy), 3)


def draw_bottom_bar(surf, fonts, minute, speed, zoom, playing, mouse=(0, 0)):
    sx = _bar_split_x()
    pygame.draw.rect(surf, PANEL_BG2, pygame.Rect(0, MAP_H, WIN_W, BAR_H))
    pygame.draw.line(surf, GOLD, (0, MAP_H), (WIN_W, MAP_H), 2)
    pygame.draw.line(surf, (70, 64, 60), (sx, MAP_H), (sx, MAP_H + BAR_H), 1)

    # --- Play / Stop button + timeline (left) --------------------------------
    draw_play_button(surf, playing, mouse)
    x0, x1, ty = timeline_geom()
    pygame.draw.line(surf, (90, 84, 80), (x0, ty), (x1, ty), 3)

    off = 0
    for name, short, rt in FILMS:
        bx0 = x0 + (x1 - x0) * off / TOTAL_RUNTIME
        bx1 = x0 + (x1 - x0) * (off + rt) / TOTAL_RUNTIME
        pygame.draw.line(surf, FILM_COLORS[name], (bx0, ty), (bx1, ty), 3)
        _, short_disp = tr_film(LANG, name, short)
        lbl = fonts["panel_sm"].render(short_disp, True, HUD_DIM)
        surf.blit(lbl, ((bx0 + bx1) / 2 - lbl.get_width() / 2, ty + 12))
        off += rt

    for ev in EVENTS:
        ex = x0 + (x1 - x0) * ev[1] / TOTAL_RUNTIME
        col = GOLD if ev[1] <= minute else (110, 104, 100)
        pygame.draw.circle(surf, col, (int(ex), ty), 4)

    hx = x0 + (x1 - x0) * minute / TOTAL_RUNTIME
    pygame.draw.line(surf, (255, 255, 255), (hx, ty - 13), (hx, ty + 13), 2)
    pygame.draw.circle(surf, (255, 255, 255), (int(hx), ty), 6)

    # --- Speed + zoom sliders (right) ---------------------------------------
    _draw_slider(surf, fonts, speed_geom(), tr(LANG, "speed"), fmt_speed(speed), speed_to_pos(speed))
    zg = zoom_geom()
    # Feine Stufen-Markierungen (1.0x Übersicht, 1.5x Regionen, 2.35x Details) auf dem Zoom-Regler
    if MAP_MODE == "eigene":
        sx0, sx1, sy = zg
        for tz in (1.0, 1.50, 2.35):
            if ZOOM_MIN < tz < ZOOM_MAX:
                tx = int(round(sx0 + (sx1 - sx0) * zoom_to_pos(tz)))
                pygame.draw.line(surf, (132, 114, 78), (tx, sy - 5), (tx, sy + 5), 1)
    _draw_slider(surf, fonts, zg, tr(LANG, "zoom"), fmt_zoom_label(zoom), zoom_to_pos(zoom))


def time_from_x(mx):
    x0, x1, _ = timeline_geom()
    return max(0.0, min(TOTAL_RUNTIME, (mx - x0) / (x1 - x0) * TOTAL_RUNTIME))


def speed_from_x(mx):
    sx0, sx1, _ = speed_geom()
    return pos_to_speed((mx - sx0) / (sx1 - sx0))


def zoom_from_x(mx):
    sx0, sx1, _ = zoom_geom()
    return pos_to_zoom((mx - sx0) / (sx1 - sx0))


# --------------------------------------------------------------------------- Helpers
def wrap_text(text, font, max_w):
    lines, cur = [], ""
    for w in text.split():
        test = (cur + " " + w).strip()
        if font.size(test)[0] <= max_w:
            cur = test
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def load_fonts():
    pygame.font.init()
    uncial_path = os.path.join(ASSET_DIR, "karte_stil", "fonts", "UncialAntiqua-Regular.ttf")
    if os.path.isfile(uncial_path):
        try:
            card_title = pygame.font.Font(uncial_path, 19)
            card_title_sm = pygame.font.Font(uncial_path, 15)
        except pygame.error:
            card_title = pygame.font.SysFont("Palatino,Georgia,serif", 19, bold=True)
            card_title_sm = pygame.font.SysFont("Palatino,Georgia,serif", 16, bold=True)
    else:
        card_title = pygame.font.SysFont("Palatino,Georgia,serif", 19, bold=True)
        card_title_sm = pygame.font.SysFont("Palatino,Georgia,serif", 16, bold=True)
    return {
        "place":         pygame.font.SysFont("Georgia,serif", 15),
        "panel_lbl":     pygame.font.SysFont("Arial", 13, bold=True),
        "panel_big":     pygame.font.SysFont("Georgia,serif", 30, bold=True),
        "panel_med":     pygame.font.SysFont("Arial", 18, bold=True),
        "panel_sm":      pygame.font.SysFont("Arial", 15),
        "tiny":          pygame.font.SysFont("Arial", 12),
        "card_title":    card_title,
        "card_title_sm": card_title_sm,
        "card_body":     pygame.font.SysFont("Palatino,Georgia,serif", 13),
        "card_lbl":      pygame.font.SysFont("Arial", 10, bold=True),
        "card_stat":     pygame.font.SysFont("Arial", 12, bold=True),
    }


def draw_fallback_map(surf, fonts):
    """Used when no map image was found."""
    surf.fill(PARCHMENT, rect=pygame.Rect(0, 0, MAP_W, MAP_H))
    msg = fonts["panel_med"].render(tr(LANG, "map_missing"), True, (120, 60, 50))
    surf.blit(msg, (40, 40))


# --------------------------------------------------------------------------- Calibration mode
def run_calibration(screen, bg, fonts, tile_map=None, sharp=None):
    """Measure place positions by clicking (supports zoom/pan) and save them."""
    global CAM_X, CAM_Y
    names = list(LOCATIONS.keys())
    coords = dict(LOCATIONS)
    idx = 0
    clock = pygame.time.Clock()
    big = pygame.font.SysFont("Arial", 20, bold=True)
    panning = False

    resize_events = {pygame.VIDEORESIZE}
    for attr in ("WINDOWRESIZED", "WINDOWSIZECHANGED"):
        ev_id = getattr(pygame, attr, None)
        if ev_id is not None:
            resize_events.add(ev_id)

    while True:
        cur_surf = pygame.display.get_surface()
        if cur_surf is not None:
            screen = cur_surf
            sw, sh = screen.get_size()
            if sw != WIN_W or sh != WIN_H:
                update_layout(sw, sh)
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit(); sys.exit()
            elif event.type in resize_events:
                surf_now = pygame.display.get_surface()
                if surf_now is not None:
                    screen = surf_now
                    update_layout(*screen.get_size())
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    save_calibration(coords); pygame.quit(); sys.exit()
                elif event.key == pygame.K_BACKSPACE:
                    idx = max(0, idx - 1)
                elif event.key in (pygame.K_n, pygame.K_RIGHT):
                    idx = min(len(names), idx + 1)
                elif event.key == pygame.K_LEFT:
                    idx = max(0, idx - 1)
                elif event.key == pygame.K_0:
                    reset_view()
            elif event.type == pygame.MOUSEWHEEL:
                mx, my = pygame.mouse.get_pos()
                if mx < MAP_W and my < MAP_H:
                    # Sanfte, benutzerfreundliche Zoom-Kurve (verhindert Überschießen am macOS-Trackpad)
                    step_y = max(-3, min(3, event.y))
                    set_zoom(ZOOM * (1.09 ** step_y), focus=(mx, my))
            elif event.type == pygame.MOUSEBUTTONDOWN:
                if event.button == 3:
                    panning = True
                elif event.button == 1 and idx < len(names) and event.pos[0] < MAP_W and event.pos[1] < MAP_H:
                    coords[names[idx]] = screen_to_norm(event.pos[0], event.pos[1])
                    idx += 1
            elif event.type == pygame.MOUSEBUTTONUP and event.button == 3:
                panning = False
            elif event.type == pygame.MOUSEMOTION and panning:
                sc = eff_scale()
                CAM_X -= event.rel[0] / sc
                CAM_Y -= event.rel[1] / sc
                clamp_camera()

        draw_map_background(screen, bg, sharp, tile_map)
        for i, n in enumerate(names):
            x, y = world(coords[n])
            pygame.draw.circle(screen, (200, 40, 40) if i < idx else (120, 120, 120), (x, y), 4)

        banner = pygame.Surface((WIN_W, 40)); banner.set_alpha(220); banner.fill((20, 18, 24))
        screen.blit(banner, (0, 0))
        if idx < len(names):
            txt = tr(LANG, "calib_prompt").format(i=idx + 1, n=len(names), name=tr_location(LANG, names[idx]))
        else:
            out_name = os.path.basename(EIGENE_LOCS_PATH if MAP_MODE == "eigene" else CALIB_PATH)
            txt = tr(LANG, "calib_done").format(file=out_name)
        screen.blit(big.render(txt, True, (240, 230, 210)), (16, 9))
        pygame.display.flip()
        clock.tick(60)


def save_calibration(coords):
    if MAP_MODE == "eigene":
        payload = {}
        if os.path.isfile(EIGENE_LOCS_PATH):
            try:
                with open(EIGENE_LOCS_PATH, encoding="utf-8") as f:
                    payload = json.load(f)
            except (OSError, ValueError):
                payload = {}
        payload["locations"] = {n: [round(x, 6), round(y, 6)] for n, (x, y) in coords.items()}
        with open(EIGENE_LOCS_PATH, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
        print("Saved:", EIGENE_LOCS_PATH)
    else:
        data = {n: [round(x, 4), round(y, 4)] for n, (x, y) in coords.items()}
        with open(CALIB_PATH, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print("Saved:", CALIB_PATH)


def _toggle_fullscreen(screen):
    """Schaltet ohne Neustart sauber zwischen Fenster- und Vollbildmodus um (macOS SDL2-sicher)."""
    global FULLSCREEN, _WINDOWED_SIZE
    if not FULLSCREEN:
        _WINDOWED_SIZE = (WIN_W, WIN_H)
        FULLSCREEN = True
        screen = pygame.display.set_mode((0, 0), pygame.FULLSCREEN)
    else:
        FULLSCREEN = False
        screen = pygame.display.set_mode(_WINDOWED_SIZE, pygame.RESIZABLE)
    surf = pygame.display.get_surface()
    if surf is not None:
        screen = surf
    update_layout(*screen.get_size())
    return screen


def _toggle_sidebar():
    """Blendet die rechte Seitenleiste ohne Neustart ein oder aus (E1)."""
    global SIDEBAR_OPEN
    SIDEBAR_OPEN = not SIDEBAR_OPEN
    update_layout(WIN_W, WIN_H)


def _toggle_language():
    """Schaltet ohne Neustart zwischen Deutsch (de) und Englisch (en) um (E3)."""
    global LANG
    LANG = "en" if LANG == "de" else "de"
    pygame.display.set_caption(tr(LANG, "window_title"))


def _toggle_map_style():
    """Schaltet ohne Neustart zwischen Papier-Look und Tolkien-Farb-Atlas um (Taste C)."""
    global MAP_STYLE
    if "farbe" not in _TILE_MAPS:
        return None
    MAP_STYLE = "farbe" if MAP_STYLE == "papier" else "papier"
    return _TILE_MAPS.get(MAP_STYLE)


# --------------------------------------------------------------------------- Main loop
def main():
    global MAP_MODE, MAP_SRC_W, MAP_SRC_H, BASE_H, CAM_X, CAM_Y, _WINDOWED_SIZE
    global LANG, REGION_OV, WAR_BORDERS, MAP_LABELS, CITY_ICONS, MAP_ART, MOON_RUNES, ATMOSPHERE, OTHER_PATHS, BATTLES
    global SHOW_WAR_BORDERS, SHOW_MAP_ART, SHOW_ATMOSPHERE, SHOW_OTHER_PATHS, SHOW_BATTLES
    global LAYERS_MENU_OPEN, SHOW_HELP, SELECTED_REGION, MAP_STYLE
    args = parse_app_args()
    LANG = args.lang
    map_cfg = resolve_map_selection(args.map, args.map_data)
    MAP_MODE = map_cfg["mode"]
    calibrate = args.calibrate
    if MAP_MODE == "eigene":
        load_eigene_coordinates()
    elif not calibrate:
        load_calibration()

    pygame.init()

    # Großes Fenster wählen, das inkl. macOS-Menüleiste & Dock vollständig sichtbar bleibt (E1)
    try:
        dw, dh = pygame.display.get_desktop_sizes()[0]
    except (pygame.error, AttributeError, IndexError):
        info = pygame.display.Info()
        dw, dh = info.current_w, info.current_h
    init_w = min(1440, max(1060, int(dw * 0.88))) if dw > 0 else 1360
    init_h = min(840, max(680, int(dh * 0.80))) if dh > 0 else 800
    _WINDOWED_SIZE = (init_w, init_h)

    raw = None
    tile_map = None
    _TILE_MAPS.clear()
    if MAP_MODE == "eigene":
        tile_map = TileMap.load(map_cfg["tiles_dir"])
        if tile_map is not None:
            _TILE_MAPS["papier"] = tile_map
            farbe_dir = os.path.join(os.path.dirname(map_cfg["tiles_dir"]), "tiles_farbe")
            tm_farbe = TileMap.load(farbe_dir)
            if tm_farbe is not None:
                tm_farbe.BG_COLOR = (74, 118, 148)
                _TILE_MAPS["farbe"] = tm_farbe
            MAP_SRC_W, MAP_SRC_H = tile_map.full_w, tile_map.full_h
            BASE_H = BASE_W * MAP_SRC_H / MAP_SRC_W
        else:
            print("[Karte] Kachel-Renderer konnte nicht starten, Rückfall auf Wikimedia.")
            MAP_MODE = "wikimedia"

    if MAP_MODE == "wikimedia":
        raw = load_background_raw()

    screen = pygame.display.set_mode((init_w, init_h), pygame.RESIZABLE)
    pygame.display.set_caption(tr(LANG, "window_title"))
    update_layout(*screen.get_size())
    reset_view()
    fonts = load_fonts()

    for tm_inst in _TILE_MAPS.values():
        if tm_inst.overview is not None:
            tm_inst.overview = tm_inst.overview.convert()

    if MAP_MODE == "eigene":
        from region_overlay import RegionOverlay
        from war_borders import WarBorders
        from map_labels import MapLabels
        from city_icons import CityIcons
        from kartenschmuck import MapArt
        from mondschrift import MoonRunes
        from atmosphaere import AtmosphereLayer
        from weitere_wege import OtherPathsLayer
        from schlachten import BattlesLayer
        REGION_OV = RegionOverlay.load(map_cfg["import_dir"])
        WAR_BORDERS = WarBorders.load(map_cfg["import_dir"], region_ov=REGION_OV)
        MAP_LABELS = MapLabels.load()
        CITY_ICONS = CityIcons.load()
        MAP_ART = MapArt.load()
        MOON_RUNES = MoonRunes.load()
        ATMOSPHERE = AtmosphereLayer.load()
        OTHER_PATHS = OtherPathsLayer.load()
        BATTLES = BattlesLayer.load()
    else:
        REGION_OV = None
        WAR_BORDERS = None
        MAP_LABELS = None
        CITY_ICONS = None
        MAP_ART = None
        MOON_RUNES = None
        ATMOSPHERE = None
        OTHER_PATHS = None
        BATTLES = None

    if raw is not None:
        bg = scale_background(raw)
    else:
        bg = pygame.Surface((max(1, MAP_W), max(1, MAP_H)))
        if MAP_MODE == "wikimedia":
            draw_fallback_map(bg, fonts)

    sharp = SharpMap.load() if MAP_MODE == "wikimedia" else None

    if calibrate:
        run_calibration(screen, bg, fonts, tile_map=tile_map, sharp=sharp)
        return

    clock = pygame.time.Clock()
    minute = 0.0                 # current position in the trilogy runtime
    speed = 60.0                 # playback factor (film-seconds per real second)
    playing = True
    drag = None                  # one of: "time", "speed", "zoom", "pan"
    pan_start = None
    pan_moved = False

    resize_events = {pygame.VIDEORESIZE}
    for attr in ("WINDOWRESIZED", "WINDOWSIZECHANGED"):
        ev_id = getattr(pygame, attr, None)
        if ev_id is not None:
            resize_events.add(ev_id)

    while True:
        dt = clock.tick(60) / 1000.0
        timeline_jumped = False
        # Immer synchron mit tatsächlicher SDL2-Fenstergröße bleiben (verhindert versetzte Klicks auf macOS!)
        cur_surf = pygame.display.get_surface()
        if cur_surf is not None:
            screen = cur_surf
            sw, sh = screen.get_size()
            if sw != WIN_W or sh != WIN_H:
                update_layout(sw, sh)
                if raw is not None:
                    bg = scale_background(raw)

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit(); sys.exit()
            elif event.type in resize_events:
                # In pygame 2 / SDL2 NIE set_mode() innerhalb von VIDEORESIZE aufrufen (bricht macOS-Klicks!)
                surf_now = pygame.display.get_surface()
                if surf_now is not None:
                    screen = surf_now
                    update_layout(*screen.get_size())
                    if raw is not None:
                        bg = scale_background(raw)
            elif event.type == pygame.KEYDOWN:
                if event.key in (pygame.K_ESCAPE, pygame.K_q):
                    if event.key == pygame.K_ESCAPE and SHOW_HELP:
                        SHOW_HELP = False
                    elif event.key == pygame.K_ESCAPE and LAYERS_MENU_OPEN:
                        LAYERS_MENU_OPEN = False
                    elif event.key == pygame.K_ESCAPE and BATTLES is not None and BATTLES.selected_id is not None:
                        BATTLES.clear_selection()
                    elif event.key == pygame.K_ESCAPE and SELECTED_REGION is not None:
                        SELECTED_REGION = None
                    elif event.key == pygame.K_ESCAPE and FULLSCREEN:
                        screen = _toggle_fullscreen(screen)
                    else:
                        pygame.quit(); sys.exit()
                elif event.key == pygame.K_SPACE:
                    playing = not playing
                elif event.key == pygame.K_r:
                    minute = 0.0
                    timeline_jumped = True
                elif event.key == pygame.K_0:
                    reset_view()
                elif event.key in (pygame.K_f, pygame.K_F11):
                    screen = _toggle_fullscreen(screen)
                elif event.key == pygame.K_TAB:
                    _toggle_sidebar()
                elif event.key == pygame.K_l:
                    _toggle_language()
                elif event.key == pygame.K_b:
                    SHOW_WAR_BORDERS = not SHOW_WAR_BORDERS
                elif event.key == pygame.K_k:
                    SHOW_MAP_ART = not SHOW_MAP_ART
                elif event.key == pygame.K_a:
                    SHOW_ATMOSPHERE = not SHOW_ATMOSPHERE
                elif event.key == pygame.K_w:
                    SHOW_OTHER_PATHS = not SHOW_OTHER_PATHS
                elif event.key == pygame.K_s:
                    SHOW_BATTLES = not SHOW_BATTLES
                    if not SHOW_BATTLES and BATTLES is not None:
                        BATTLES.clear_selection()
                elif event.key == pygame.K_h:
                    SHOW_HELP = not SHOW_HELP
                elif event.key == pygame.K_c:
                    nxt = _toggle_map_style()
                    if nxt is not None:
                        tile_map = nxt
                elif event.key in (pygame.K_PLUS, pygame.K_EQUALS, pygame.K_KP_PLUS):
                    speed = pos_to_speed(speed_to_pos(speed) + 0.05)
                elif event.key in (pygame.K_MINUS, pygame.K_KP_MINUS):
                    speed = pos_to_speed(speed_to_pos(speed) - 0.05)
            elif event.type == pygame.MOUSEWHEEL:
                mx, my = pygame.mouse.get_pos()
                if mx < MAP_W and my < MAP_H:
                    # Sanfte, benutzerfreundliche Zoom-Kurve (verhindert Überschießen am macOS-Trackpad)
                    step_y = max(-3, min(3, event.y))
                    set_zoom(ZOOM * (1.09 ** step_y), focus=(mx, my))
            elif event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:
                pos = event.pos
                hit_layer_item = None
                if LAYERS_MENU_OPEN:
                    for rr, lid in _LAYER_ITEM_RECTS:
                        if rr.collidepoint(pos):
                            hit_layer_item = lid
                            break
                if hit_layer_item is not None:
                    _toggle_layer(hit_layer_item)
                elif layers_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = not LAYERS_MENU_OPEN
                elif "farbe" in _TILE_MAPS and style_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = False
                    nxt = _toggle_map_style()
                    if nxt is not None:
                        tile_map = nxt
                elif lang_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = False
                    _toggle_language()
                elif sidebar_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = False
                    _toggle_sidebar()
                elif fullscreen_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = False
                    screen = _toggle_fullscreen(screen)
                elif LAYERS_MENU_OPEN:
                    LAYERS_MENU_OPEN = False
                elif _DETAIL_CLOSE_RECT is not None and _DETAIL_CLOSE_RECT.collidepoint(pos):
                    SELECTED_REGION = None
                elif _DETAIL_CARD_RECT is not None and _DETAIL_CARD_RECT.collidepoint(pos):
                    pass  # Klick im Detailfenster nicht an die Karte durchreichen
                elif BATTLES is not None and SHOW_BATTLES and BATTLES._close_rect is not None and BATTLES._close_rect.collidepoint(pos):
                    BATTLES.clear_selection()
                elif BATTLES is not None and SHOW_BATTLES and BATTLES._card_rect is not None and BATTLES._card_rect.collidepoint(pos):
                    pass  # Klick in der Schlacht-Karte nicht an die Karte durchreichen
                elif OTHER_PATHS is not None and SIDEBAR_OPEN and any(r.collidepoint(pos) for r, _ in OTHER_PATH_ROWS):
                    for rr, pid in OTHER_PATH_ROWS:
                        if rr.collidepoint(pos):
                            if not SHOW_OTHER_PATHS:
                                SHOW_OTHER_PATHS = True
                                OTHER_PATHS.enabled[pid] = True
                            else:
                                OTHER_PATHS.toggle_path(pid)
                            break
                elif play_button_rect().collidepoint(pos):
                    if minute >= TOTAL_RUNTIME:
                        minute = 0.0
                        timeline_jumped = True
                    playing = not playing
                elif slider_hit_rect().collidepoint(pos):
                    drag = "zoom" if pos[1] >= MAP_H + 54 else "speed"
                    if drag == "zoom":
                        set_zoom(zoom_from_x(pos[0]))
                    else:
                        speed = speed_from_x(pos[0])
                elif timeline_hit_rect().collidepoint(pos):
                    drag = "time"; playing = False
                    minute = time_from_x(pos[0])
                    timeline_jumped = True
                elif pos[0] < MAP_W and pos[1] < MAP_H:
                    drag = "pan"
                    pan_start = pos
                    pan_moved = False
            elif event.type == pygame.MOUSEBUTTONUP and event.button == 1:
                if drag == "pan" and not pan_moved:
                    pos = event.pos
                    if pos[0] < MAP_W and pos[1] < MAP_H:
                        if BATTLES is not None and SHOW_BATTLES and BATTLES.handle_click(pos):
                            pass
                        elif REGION_OV is not None:
                            # Sauberer Klick ohne Ziehen -> Region auswählen / abwählen!
                            clicked = REGION_OV.region_at_norm(screen_to_norm(pos[0], pos[1]), ZOOM, LANG)
                            if clicked is not None and clicked[1] > 0:
                                sel = (clicked[0], clicked[1])
                                SELECTED_REGION = None if SELECTED_REGION == sel else sel
                            else:
                                SELECTED_REGION = None
                drag = None
                pan_start = None
                pan_moved = False
            elif event.type == pygame.MOUSEMOTION:
                if drag == "speed":
                    speed = speed_from_x(event.pos[0])
                elif drag == "zoom":
                    set_zoom(zoom_from_x(event.pos[0]))
                elif drag == "time":
                    minute = time_from_x(event.pos[0])
                    timeline_jumped = True
                elif drag == "pan":
                    if not pan_moved and pan_start is not None:
                        if math.hypot(event.pos[0] - pan_start[0], event.pos[1] - pan_start[1]) >= 5.0:
                            pan_moved = True
                    if pan_moved:
                        sc = eff_scale()
                        CAM_X -= event.rel[0] / sc
                        CAM_Y -= event.rel[1] / sc
                        clamp_camera()

        keys = pygame.key.get_pressed()
        mouse = pygame.mouse.get_pos()
        update_hover(mouse, drag if (drag != "pan" or pan_moved) else None)
        if keys[pygame.K_LEFT]:
            minute = max(0, minute - speed / 60 * dt * 3); playing = False; timeline_jumped = True
        if keys[pygame.K_RIGHT]:
            minute = min(TOTAL_RUNTIME, minute + speed / 60 * dt * 3); playing = False; timeline_jumped = True

        if playing:
            minute += speed / 60.0 * dt
            if minute >= TOTAL_RUNTIME:
                minute = TOTAL_RUNTIME; playing = False

        day = minute_to_day(minute)
        if ATMOSPHERE is not None:
            ATMOSPHERE.update(minute, day, playing, jumped=timeline_jumped)
        global _FRAME_COUNTER
        _FRAME_COUNTER += 1
        zooming = is_zooming()
        draw_map_background(screen, bg, sharp, tile_map, fast_zoom=zooming)
        screen.set_clip(pygame.Rect(0, 0, MAP_W, MAP_H))
        view = current_view()
        if MAP_ART is not None and SHOW_MAP_ART:
            MAP_ART.draw_under_routes(screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, LANG,
                                      map_style=MAP_STYLE, fast_zoom=zooming)
        if WAR_BORDERS is not None and SHOW_WAR_BORDERS:
            WAR_BORDERS.draw(screen, day, view, BASE_W, BASE_H, MAP_W, MAP_H, fast_zoom=zooming)
        if REGION_OV is not None:
            REGION_OV.draw_subterranean_halls(screen, ZOOM, view, BASE_W, BASE_H, MAP_W, MAP_H, fast_zoom=zooming, map_style=MAP_STYLE)
            REGION_OV.draw_medium_borders(screen, ZOOM, view, BASE_W, BASE_H, MAP_W, MAP_H, fast_zoom=zooming)
            if SELECTED_REGION is not None:
                REGION_OV.draw_region_highlight(screen, SELECTED_REGION, view, BASE_W, BASE_H, MAP_W, MAP_H, selected=True, fast_zoom=zooming)
            if HOVER_REGION is not None and HOVER_TRACK is None:
                if SELECTED_REGION is None or (HOVER_REGION[0], HOVER_REGION[1]) != SELECTED_REGION:
                    REGION_OV.draw_hover_highlight(screen, HOVER_REGION, view, BASE_W, BASE_H, MAP_W, MAP_H, fast_zoom=zooming)
        if ATMOSPHERE is not None and SHOW_ATMOSPHERE:
            ATMOSPHERE.draw_under_routes(
                screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, day, minute,
                map_style=MAP_STYLE, fast_zoom=zooming,
            )
        if BATTLES is not None and SHOW_BATTLES:
            BATTLES.draw_marches(screen, day, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, fast_zoom=zooming)
        hover_station_names = None
        if HOVER_TRACK is not None:
            ht_obj = next((t for t in TRACKS if t["name"] == HOVER_TRACK), None)
            if ht_obj is not None:
                hover_station_names = {tr_location(LANG, loc) for _, loc in _stations(ht_obj)}
        if MAP_LABELS is not None:
            MAP_LABELS.draw(screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, LANG,
                            map_style=MAP_STYLE, fast_zoom=zooming, skip_names=hover_station_names)
        if CITY_ICONS is not None:
            CITY_ICONS.draw(screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, LANG,
                            skip_names=hover_station_names, day=day)
        draw_waypoints(screen)
        other_seals = []
        if OTHER_PATHS is not None and SHOW_OTHER_PATHS:
            other_seals = OTHER_PATHS.draw(
                screen, day, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM,
                fade_all=(HOVER_TRACK is not None), fast_zoom=zooming, minute=minute,
                draw_seals=False,
            )
        draw_tracks(screen, day, fast_zoom=zooming)
        draw_united_seals(screen, day, other_seals=other_seals)
        draw_fallen(screen, day)
        if BATTLES is not None and SHOW_BATTLES:
            BATTLES.draw_markers(
                screen, day, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM,
                mouse=mouse, suppress_hover=(HOVER_TRACK is not None or LAYERS_MENU_OPEN),
            )
        if MAP_LABELS is not None:
            moria_sel = REGION_OV is not None and REGION_OV.is_moria_region(SELECTED_REGION)
            MAP_LABELS.draw_moria_chambers(screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, moria_sel, LANG)
        if MOON_RUNES is not None and SHOW_MAP_ART:
            MOON_RUNES.draw_on_map(screen, day, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM)
        if ATMOSPHERE is not None and SHOW_ATMOSPHERE:
            ATMOSPHERE.draw_over_routes(
                screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, day, minute,
                mouse=mouse, lang=LANG, fonts=fonts, map_style=MAP_STYLE, fast_zoom=zooming,
            )
        if MAP_ART is not None and SHOW_MAP_ART:
            MAP_ART.draw_hud_overlay(screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, LANG, map_style=MAP_STYLE)
        draw_region_banner(screen, fonts, day=day, mouse=mouse)
        if BATTLES is not None and SHOW_BATTLES:
            BATTLES.draw_card(
                screen, fonts, day, MAP_W, MAP_H, lang=LANG,
                has_region_card=(SELECTED_REGION is not None),
                has_bottom_pill=(HOVER_TRACK is not None),
            )
        draw_map_controls(screen, fonts, mouse, day=day)
        if MOON_RUNES is not None and SHOW_MAP_ART:
            MOON_RUNES.draw_hud_and_tooltip(
                screen, fonts, day, ZOOM, mouse, MAP_W, MAP_H, LANG,
                has_war_pill=(WAR_BORDERS is not None and SHOW_WAR_BORDERS),
            )
        draw_help_overlay(screen, fonts)
        screen.set_clip(None)
        draw_panel(screen, fonts, minute, day, playing)
        draw_bottom_bar(screen, fonts, minute, speed, ZOOM, playing, mouse=mouse)
        draw_cursor(screen)
        pygame.display.flip()


if __name__ == "__main__":
    main()
