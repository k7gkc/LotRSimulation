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
from ta_calendar import day_to_ta_date_str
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
MIKRO_DETAILS = None              # Tiefenzoom-Details (Viertelgrenzen, Parzellen, Rammas Echor, Furten)
FUNDSTUECKE = None                # Kuratierte Fundstücke mit Hover-Karte (ab ~2.65x, Paket F.3)
MAP_ART = None                    # Kartenschmuck (Kompassrose, Maßstab, Rahmen, Kartusche, Schiffe, B.2)
MOON_RUNES = None                 # Versteckte Mondschrift (Moria-Westtor & Lórien-Spiegel, B.3)
ATMOSPHERE = None                 # Atmosphäre auf der Zeitleiste (Leuchtfeuer, Schatten, Sturm, Auge, Paket C)
OTHER_PATHS = None                # Weitere Wege (Schwarze Reiter, Gollum, Uruk-hai, Korsaren, Morgul, D.1)
OTHER_PATH_ROWS = []              # [(pygame.Rect, path_id)] für Einzel-Umschalter in der Legende
HOVER_OTHER_PATH = None           # Aktuell in der Legende gehoverter Weiterer Weg (id oder None)
FALLEN_ROWS = []                  # [(pygame.Rect, title_str, full_note_str, clipped)] für Volltext-Tooltip
BATTLES = None                    # Schlachten & Heereszüge (Paket D.2 & D.3)
SHOW_WAR_BORDERS = True           # Dynamische Ringkrieg-Grenzen standardmäßig aktiv (Taste B)
SHOW_MAP_ART = True               # Kartenschmuck standardmäßig aktiv (Taste K)
SHOW_ATMOSPHERE = True            # Atmosphäre (Taste A, Paket C)
SHOW_FELLOWSHIP = True            # Gefährten-Wege & -Siegel (Taste G)
SHOW_OTHER_PATHS = True           # Weitere Wege (Taste W, Paket D)
SHOW_BATTLES = True               # Schlachten & Heereszüge (Taste S, Paket D)
SHOW_FUNDSTUECKE = True           # Kuratierte Fundstücke ab Detail-Zoom (Taste D, Paket F.3)
LAYERS_MENU_OPEN = False          # Aufgeklapptes Ebenen-Menü oben rechts (Regel 6)
SHOW_HELP = False                 # Tasten-Hilfe-Einblendung (Taste H, Regel 6)
_LAYER_ITEM_RECTS = []            # [(rect, layer_id)] für Klicks im Ebenen-Menü
FOLLOW_ACTIVE = False             # Follow-Along-Kamera (folgt Handlung oder gewählter Gruppe, Taste V)
FOLLOW_TARGET = "auto"            # "auto" | Track-Name | "other:<pid>"
FOLLOW_AUTO_ZOOM = None           # Sanftes Ziel-Zoomlevel beim Aktivieren von Follow-Along
_FOLLOW_TOGGLE_RECT = None
_FOLLOW_PREV_RECT = None
_FOLLOW_NEXT_RECT = None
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
ZOOM_SETTLE_S = 0.16              # Nach 160 ms ohne Zoomänderung werden Ebenen final scharf gerendert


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


def _mouse_pos(raw_pos):
    """Mappt rohe SDL2-Fensterkoordinaten bei abweichender Fenster-/Retina-Größe sauber auf (WIN_W, WIN_H)."""
    try:
        ww, wh = pygame.display.get_window_size()
        if ww > 0 and wh > 0 and (ww != WIN_W or wh != WIN_H):
            return (
                int(round(raw_pos[0] * WIN_W / ww)),
                int(round(raw_pos[1] * WIN_H / wh)),
            )
    except (pygame.error, AttributeError):
        pass
    return (int(raw_pos[0]), int(raw_pos[1]))


def _current_mouse_pos():
    return _mouse_pos(pygame.mouse.get_pos())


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


SEG_SAMPLES = 22          # line segments drawn per route leg (smoothness of the curve)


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

    # 4. Hochauflösende Etappen (legs) + zeitgebundene Etappen + Fallback auf wp_map in TRACKS einsetzen
    legs = payload.get("legs", {})
    timed_legs = payload.get("timed_legs", {})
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
                    # Zeitgebundene Synchron-Etappen (z. B. Gandalf->Éomer, Pippin+Uruk-hai, Aragorn->Éomer->Fangorn)
                    tleg_key = f"{track['name']}:{leg_key}"
                    if tleg_key == "Gandalf the White:Edoras->Helm's Deep":
                        tleg_key = "Gandalf:Edoras->Helm's Deep"
                    tleg = timed_legs.get(tleg_key)
                    if tleg and loc_i != loc_j and day_j > day_i:
                        for d_pt, nx, ny in tleg:
                            if day_i < float(d_pt) < day_j:
                                new_kfs.append((float(d_pt), (float(nx), float(ny))))
                        i = j
                        continue
                    leg_pts = legs.get(leg_key)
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

        # Hintergrund nur füllen, wenn Rand außerhalb der Kachelabdeckung liegt oder keine Übersicht existiert
        if self.overview is None or px0 < 0.0 or py0 < 0.0 or px1 > lw or py1 > lh:
            surf.fill(self.BG_COLOR, rect=pygame.Rect(0, 0, MAP_W, MAP_H))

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
# paired with our 4-layer feathered sepia rim keeps curves & diagonal edges
# smooth even at 1.0x..1.5x zoom while keeping pan spikes well below 50 ms.
SS = 2


def _ss(pts):
    return [(x * SS, y * SS) for x, y in pts]


def _world_scale(z=None):
    zz = ZOOM if z is None else z
    if zz >= 0.85:
        return 1.0
    return max(0.54, min(1.0, 0.36 + zz * 0.75))


def _route_widths(highlight=False):
    """Zoom-angepasste Linienbreiten: im Weitwinkel klare Mindestbreite, im Nahzoom feiner."""
    ws = _world_scale()
    z_fac = 0.84 if ZOOM >= 3.2 else (0.92 if ZOOM >= 2.0 else 1.0)
    min_core = 3.2 if highlight else 2.35
    core = max(min_core, (ROUTE_W + (1.2 if highlight else 0.0)) * z_fac * ws)
    case = max(1.05, CASING * (0.9 if ZOOM >= 3.0 else 1.0) * max(0.75, ws))
    return core, case


def _route_style_colors(color, fade):
    """Liefert (core_col, ink_col, halo_col) passend zum aktiven Kartenstil."""
    if MAP_STYLE == "nacht":
        col = _mix(color[:3], (244, 236, 212), 0.16)
        ink_c = (14, 13, 18)
        halo_rgb = (212, 188, 128)
    else:
        col = color[:3]
        ink_c = INK
        halo_rgb = INK
    return _fade(col, fade), _fade(ink_c, fade), halo_rgb


def _filter_pts(pts, min_dist=1.2):
    """Drop points closer than `min_dist` px to the previous one (preserves fine bends at high zoom)."""
    if len(pts) < 2:
        return pts
    kept = [pts[0]]
    lx, ly = pts[0]
    for p in pts[1:-1]:
        if abs(p[0] - lx) + abs(p[1] - ly) >= min_dist:
            kept.append(p)
            lx, ly = p
    kept.append(pts[-1])
    return kept


def _clip_polyline_runs(pts, lo_x, lo_y, hi_x, hi_y):
    """Spaltet eine Polylinie in zusammenhängende Teilketten innerhalb von [lo..hi] (spart Off-Screen-Work)."""
    if len(pts) < 2:
        return []
    runs = []
    cur = None
    ax, ay = pts[0]
    for bx, by in pts[1:]:
        vis = not (
            (ax < lo_x and bx < lo_x) or (ax > hi_x and bx > hi_x) or
            (ay < lo_y and by < lo_y) or (ay > hi_y and by > hi_y)
        )
        if vis:
            if cur is None:
                cur = [(ax, ay), (bx, by)]
            else:
                cur.append((bx, by))
        elif cur is not None:
            runs.append(cur)
            cur = None
        ax, ay = bx, by
    if cur is not None:
        runs.append(cur)
    return runs


def _prepare_thick_segs(pts, surf_size, max_width, min_dist=1.35):
    """Precompute SS-scaled segments, unit normals, and join/cap points once for multi-layer polylines."""
    if len(pts) < 2:
        return None
    s_pts = _ss(_filter_pts(pts, min_dist))
    h_max = max_width * SS / 2
    sw, sh = surf_size
    lo_x, lo_y, hi_x, hi_y = -h_max, -h_max, sw + h_max, sh + h_max
    segs = []
    caps = []
    hypot = math.hypot
    prev_u = None
    prev_b = None
    for (ax, ay), (bx, by) in zip(s_pts, s_pts[1:]):
        if (max(ax, bx) < lo_x or min(ax, bx) > hi_x or
                max(ay, by) < lo_y or min(ay, by) > hi_y):
            if prev_b is not None:
                caps.append(prev_b)
                prev_b = None
            prev_u = None
            continue                                   # off screen
        dx, dy = bx - ax, by - ay
        ln = hypot(dx, dy)
        if ln < 1e-6:
            continue
        ux, uy = -dy / ln, dx / ln
        segs.append((ax, ay, bx, by, ux, uy))
        if prev_u is None:
            caps.append((ax, ay))
        elif prev_u[0] * ux + prev_u[1] * uy < 0.965:
            caps.append((ax, ay))
        prev_u = (ux, uy)
        prev_b = (bx, by)
    if prev_b is not None:
        caps.append(prev_b)
    return (segs, caps)


def _draw_thick_segs(surf, prepared, color, width):
    """Render one layer (round joins and caps) from precomputed segment geometry."""
    if prepared is None:
        return
    segs, caps = prepared
    if not segs and not caps:
        return
    h = width * SS / 2
    poly = pygame.draw.polygon
    circ = pygame.draw.circle
    # One filled quad per segment: clean edges (pygame's wide lines are built
    # from parallel 1 px lines and look ragged), round caps & corner joins.
    for ax, ay, bx, by, ux, uy in segs:
        nx, ny = ux * h, uy * h
        poly(surf, color, ((ax + nx, ay + ny), (bx + nx, by + ny),
                           (bx - nx, by - ny), (ax - nx, ay - ny)))
    for cx, cy in caps:
        circ(surf, color, (cx, cy), h)


def _thick_line_layers(surf, pts, layers, min_dist=0.75):
    """Draw concentric (color, width) layers along `pts`, sharing filtered geometry."""
    if not layers or len(pts) < 2:
        return
    max_w = max(w for _, w in layers)
    prep = _prepare_thick_segs(pts, surf.get_size(), max_w, min_dist=min_dist)
    if prep is None:
        return
    for color, width in layers:
        _draw_thick_segs(surf, prep, color, width)


def _thick_line(surf, color, pts, width):
    """Polyline with round joins and caps (pygame's own thick lines have gaps)."""
    prep = _prepare_thick_segs(pts, surf.get_size(), width)
    _draw_thick_segs(surf, prep, color, width)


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


def _chevrons(surf, pts, color, every=56, dist_to_next=None):
    """Small direction arrows along a polyline, like a navigation app."""
    ws = _world_scale()
    every = every * (1.25 if ZOOM < 0.65 else 1.0)
    if dist_to_next is None:
        dist_to_next = every * 0.6
    s = (2.3 if ZOOM >= 2.6 else 2.6) * ws
    lw = max(1, int(round(1.35 * SS)))
    max_x = surf.get_width() / SS + 12.0
    max_y = surf.get_height() / SS + 12.0
    for a, b in zip(pts, pts[1:]):
        seg = math.dist(a, b)
        while seg > 0 and dist_to_next <= seg:
            t = dist_to_next / seg
            cx, cy = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            if -12.0 <= cx <= max_x and -12.0 <= cy <= max_y:
                dx, dy = (b[0] - a[0]) / seg, (b[1] - a[1]) / seg
                tip = (cx + dx * s, cy + dy * s)
                l = (cx - dx * s - dy * s, cy - dy * s + dx * s)
                r = (cx - dx * s + dy * s, cy - dy * s - dx * s)
                pygame.draw.lines(surf, color, False, _ss([l, tip, r]), lw)
            dist_to_next += every
        dist_to_next -= seg
    return dist_to_next


FADE = 0.68                        # how far non-hovered routes fade into the parchment


def _fade(color, fade):
    """Colour washed towards map base (used for routes that step back)."""
    if not fade:
        return color
    base_bg = (34, 32, 42) if MAP_STYLE == "nacht" else PARCHMENT
    rgb = _mix(color[:3], base_bg, FADE)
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
    col, ink_c, halo_rgb = _route_style_colors(track["color"], fade)
    ahead_col = col if highlight else _fade(_mix(col, ink_c, 0.28 if MAP_STYLE == "nacht" else 0.35), fade)
    casing = ink_c
    ox, oy = offset
    pts = _screen_routes()[track["name"]]
    if ox or oy:
        pts = [(x + ox, y + oy) for x, y in pts]
    lo_x, lo_y, hi_x, hi_y = bounds if bounds is not None else (-24, -24, MAP_W + 24, MAP_H + 24)
    # Erst auf sichtbare Teilketten clippen, bevor in 7-px-Striche zerlegt wird (spart 70-85% beim Reinzoomen)
    runs = _clip_polyline_runs(pts, lo_x - 16, lo_y - 16, hi_x + 16, hi_y + 16)
    if not runs:
        return
    min_d = 1.45 if ZOOM >= 1.8 else 1.15
    ws = _world_scale()
    dw_case = max(2.4, (4.0 if highlight else 2.9) * max(0.75, ws))
    dw_core = max(1.35 if not highlight else 2.0, (2.2 if highlight else 1.55) * ws)
    halo_extra = 0.75 if ZOOM <= 1.2 else 1.15
    dw_halo = dw_case + halo_extra * max(0.75, ws)
    halo_alpha = (38 if not fade else 18) if MAP_STYLE == "nacht" else (34 if ZOOM <= 1.2 else 48)
    if fade and MAP_STYLE != "nacht":
        halo_alpha = 24
    feather_rim = (*halo_rgb[:3], halo_alpha)
    soft_case = (*casing[:3], 228 if not fade else 148)

    all_segs = []
    all_caps = []
    hypot = math.hypot
    for run in runs:
        r_filt = _filter_pts(run, min_d)
        if len(r_filt) < 2:
            continue
        for piece in _dashes(r_filt, 7, 6):
            visible = False
            for px, py in piece:
                if lo_x <= px <= hi_x and lo_y <= py <= hi_y:
                    visible = True
                    break
            if not visible:
                continue
            p_filt = _filter_pts(piece, 1.35) if len(piece) > 2 else piece
            s_pts = _ss(p_filt)
            added = False
            for (ax, ay), (bx, by) in zip(s_pts, s_pts[1:]):
                dx, dy = bx - ax, by - ay
                ln = hypot(dx, dy)
                if ln < 1e-6:
                    continue
                all_segs.append((ax, ay, bx, by, -dy / ln, dx / ln))
                all_caps.append((bx, by))
                added = True
            if added:
                all_caps.append(s_pts[0])

    if not all_segs:
        return
    poly = pygame.draw.polygon
    circ = pygame.draw.circle
    for col_l, w_l in ((feather_rim, dw_halo), (soft_case, dw_case), (ahead_col, dw_core)):
        h = w_l * SS / 2
        for ax, ay, bx, by, ux, uy in all_segs:
            nx, ny = ux * h, uy * h
            poly(layer, col_l, ((ax + nx, ay + ny), (bx + nx, by + ny),
                                (bx - nx, by - ny), (ax - nx, ay - ny)))
        for cx, cy in all_caps:
            circ(layer, col_l, (cx, cy), h)


_AHEAD_PAD = 255                   # Gestaffelte Puffer-Ränder (155/185/225/255/285 -> kein >50-ms-Spike)
_TRAVEL_PAD = 285
_TRAVEL_TIP_PAD = 160              # Puffer-Rand für zwischengespeicherte aktive Spitzen
_PAD_REBUILT_FRAME = -1            # Verhindert, dass mehrere Puffer-Ebenen im selben Frame neu bauen
_FRAME_COUNTER = 0


def _reuse_pad_layer(slot, pw, ph, dirty):
    """Wiederverwendbare 1x-Zwischenebene für gepufferte Routen; löscht nur das alte dirty-Rechteck."""
    layer = _SCREEN_CACHE.get(slot + "_surf")
    prev_ld = _SCREEN_CACHE.get(slot + "_dirty")
    if layer is None or layer.get_size() != (pw, ph):
        layer = _SCREEN_CACHE[slot + "_surf"] = pygame.Surface((pw, ph), pygame.SRCALPHA)
    elif prev_ld is not None and prev_ld.w > 0 and prev_ld.h > 0:
        layer.fill((0, 0, 0, 0), prev_ld)
    else:
        layer.fill((0, 0, 0, 0))
    _SCREEN_CACHE[slot + "_dirty"] = dirty
    return layer


def _routes_pad_bbox(pw, ph, ox, oy, pad=28):
    """Begrenzt SS-Clearing & smoothscale auf tatsächlich im Puffer sichtbare Routen (< 2 ms)."""
    key = (_view_key(), pw, ph, ox, oy, pad)
    bbox_cache = _SCREEN_CACHE.get("pad_bbox")
    if bbox_cache is not None and bbox_cache[0] == key:
        return bbox_cache[1]
    min_x, min_y = 1e9, 1e9
    max_x, max_y = -1e9, -1e9
    lo_x = -pad - 24.0
    lo_y = -pad - 24.0
    hi_x = pw + pad + 24.0
    hi_y = ph + pad + 24.0
    for pts in _screen_routes().values():
        if not pts:
            continue
        ax = pts[0][0] + ox
        ay = pts[0][1] + oy
        if len(pts) == 1:
            if lo_x <= ax <= hi_x and lo_y <= ay <= hi_y:
                if ax < min_x: min_x = ax
                if ax > max_x: max_x = ax
                if ay < min_y: min_y = ay
                if ay > max_y: max_y = ay
            continue
        for p in pts[1:]:
            bx = p[0] + ox
            by = p[1] + oy
            if not ((ax < lo_x and bx < lo_x) or (ax > hi_x and bx > hi_x) or
                    (ay < lo_y and by < lo_y) or (ay > hi_y and by > hi_y)):
                s0 = ax if ax < bx else bx
                s1 = bx if ax < bx else ax
                t0 = ay if ay < by else by
                t1 = by if ay < by else ay
                if s0 < min_x: min_x = s0
                if s1 > max_x: max_x = s1
                if t0 < min_y: min_y = t0
                if t1 > max_y: max_y = t1
            ax, ay = bx, by
    if max_x < min_x:
        res = pygame.Rect(0, 0, 0, 0)
    else:
        r = pygame.Rect(
            int(math.floor(min_x - pad)),
            int(math.floor(min_y - pad)),
            int(math.ceil(max_x - min_x + 2 * pad)),
            int(math.ceil(max_y - min_y + 2 * pad)),
        )
        res = r.clip(pygame.Rect(0, 0, pw, ph))
    _SCREEN_CACHE["pad_bbox"] = (key, res)
    return res


def _blit_scaled_pad(surf, cached, view):
    """Skaliert eine gepufferte Routen-Fläche während aktivem Zoom glatt (< 1 ms)."""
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
    dirty = cached.get("dirty")
    if dirty is not None:
        if dirty.w <= 0 or dirty.h <= 0:
            return True
        csx0 = sx0 if sx0 > dirty.left else dirty.left
        csy0 = sy0 if sy0 > dirty.top else dirty.top
        csx1 = sx1 if sx1 < dirty.right else dirty.right
        csy1 = sy1 if sy1 < dirty.bottom else dirty.bottom
        if csx1 <= csx0 or csy1 <= csy0:
            return True
        if csx0 != sx0 or csy0 != sy0 or csx1 != sx1 or csy1 != sy1:
            scx = dw / sw
            scy = dh / sh
            cdx0 = dx0 + int(math.floor((csx0 - sx0) * scx))
            cdy0 = dy0 + int(math.floor((csy0 - sy0) * scy))
            cdx1 = dx0 + int(math.ceil((csx1 - sx0) * scx))
            cdy1 = dy0 + int(math.ceil((csy1 - sy0) * scy))
            sx0, sy0, sx1, sy1 = csx0, csy0, csx1, csy1
            sw, sh = sx1 - sx0, sy1 - sy0
            dx0, dy0 = cdx0, cdy0
            dw, dh = max(1, cdx1 - cdx0), max(1, cdy1 - cdy0)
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
    fade_other = (HOVER_OTHER_PATH is not None and hovered is None)
    fade_tracks = (hovered is not None) or fade_other
    zkey = (round(ZOOM, 4), round(_PX_PER_BASE_1X, 4), MAP_W, MAP_H, hname, fade_other, MAP_STYLE)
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

    if fast_zoom and cached is not None and cached.get("hname") == hname and cached.get("fade_other") == fade_other:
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
                _draw_ahead(big, track, False, fade=fade_tracks, offset=off, bounds=bounds)
        if hovered is not None:
            _draw_ahead(big, hovered, True, offset=off, bounds=bounds)
    layer = _reuse_pad_layer("ahead_layer", pw, ph, dirty)
    if dirty.w > 0 and dirty.h > 0:
        src = pygame.Rect(dirty.x * SS, dirty.y * SS, dirty.w * SS, dirty.h * SS)
        layer.blit(pygame.transform.smoothscale(big.subsurface(src), dirty.size), dirty.topleft)
    vx, vy, vw, vh = current_view()
    vx0 = vx - _AHEAD_PAD / sc
    vy0 = vy - _AHEAD_PAD / sc
    _SCREEN_CACHE["ahead_pad"] = {
        "zkey": zkey, "hname": hname, "fade_other": fade_other, "cam_x": CAM_X, "cam_y": CAM_Y,
        "vx0": vx0, "vy0": vy0, "vw_cov": pw / sc, "vh_cov": ph / sc,
        "surf": layer, "dirty": dirty,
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
_WAYPOINT_DOTS = {}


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


def _get_group_enclosure(kind, w_px, h_px, hostile=False, map_style="papier"):
    """Cached 4x-supersampelte filigrane Umschließung (Kapsel oder Kreis) für vereinte Gruppen/Heere."""
    wq = int(round(w_px))
    hq = int(round(h_px))
    key = (kind, wq, hq, bool(hostile), map_style)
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
    pygame.draw.rect(big, (16, 14, 18, 86) if map_style == "nacht" else (32, 22, 18, 62 if hostile else 52), sh_rect, border_radius=rad)
    main_rect = pygame.Rect(rx, ry, rw, rh)
    if hostile:
        # Dunkle, rauchig-karmesinrote Umfassung für vereinte Schattenheere (z. B. Hexenkönig + Morgul-Heer)
        pygame.draw.rect(big, (44, 30, 32, 178 if map_style == "nacht" else 158), main_rect, border_radius=rad)
        pygame.draw.rect(big, (186, 82, 70, 215) if map_style == "nacht" else (166, 68, 58, 205),
                         main_rect.inflate(-int(2.2 * ss), -int(2.2 * ss)),
                         max(1, int(round(0.85 * ss))), border_radius=max(2, rad - int(1.1 * ss)))
        pygame.draw.rect(big, (18, 14, 18, 232), main_rect,
                         max(1, int(round(0.95 * ss))), border_radius=rad)
    elif map_style == "nacht":
        # Dunkles Obsidian- und Goldfiligran im Nachtmodus
        pygame.draw.rect(big, (28, 26, 36, 196), main_rect, border_radius=rad)
        pygame.draw.rect(big, (196, 162, 86, 205), main_rect.inflate(-int(2.2 * ss), -int(2.2 * ss)),
                         max(1, int(round(0.85 * ss))), border_radius=max(2, rad - int(1.1 * ss)))
        pygame.draw.rect(big, (16, 15, 20, 228), main_rect,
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
    """Small style-matched tag with the station name (shown for the hovered route).
    Tries above / below / right / left of the station and skips the label if all
    spots overlap tags in `placed` or leave the map."""
    global _LABEL_FONT
    if _LABEL_FONT is None:
        _LABEL_FONT = pygame.font.SysFont("Palatino,Georgia,serif", 14, bold=True)
    th = _plaque_theme(MAP_STYLE)
    img = _LABEL_FONT.render(text, True, th["tag_txt"])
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
    pygame.draw.rect(surf, th["tag_bg"], box, border_radius=4)
    pygame.draw.rect(surf, th["tag_border"], box, 1, border_radius=4)
    surf.blit(img, img.get_rect(center=box.center))


_ON_ROUTE_LOCS = None


def _get_waypoint_dot(ws=1.0, map_style="papier"):
    """Cached 4x-supersampeltes kleines Siegelpünktchen mit stilgerechtem Halo."""
    ws_q = round(float(ws), 2)
    key = (ws_q, map_style)
    sp = _WAYPOINT_DOTS.get(key)
    if sp is not None:
        return sp
    ss = 4
    r = max(1.4, 2.7 * ws_q)
    size = int(math.ceil((r + 2.4) * 2))
    big = pygame.Surface((size * ss, size * ss), pygame.SRCALPHA)
    c = (size * ss * 0.5, size * ss * 0.5)
    if map_style == "nacht":
        pygame.draw.circle(big, (16, 15, 22, 130), c, (r + 1.35) * ss)
        pygame.draw.circle(big, (196, 170, 110, 226), c, r * ss)
        pygame.draw.circle(big, (28, 26, 36, 195), c, max(0.75, r * 0.35) * ss)
    else:
        pygame.draw.circle(big, (248, 242, 224, 98), c, (r + 1.35) * ss)
        pygame.draw.circle(big, (*INK[:3], 226), c, r * ss)
        pygame.draw.circle(big, (246, 238, 218, 165), c, max(0.75, r * 0.35) * ss)
    sp = _WAYPOINT_DOTS[key] = pygame.transform.smoothscale(big, (size, size))
    return sp


def draw_waypoints(surf):
    """Places that are on no route (e.g. the Grey Havens): small 4x anti-aliased dots."""
    global _ON_ROUTE_LOCS
    if _ON_ROUTE_LOCS is None:
        on_r = {loc for t in TRACKS for _, loc in t["keyframes"] if isinstance(loc, str)}
        on_r |= {f["location"] for f in FALLEN}
        _ON_ROUTE_LOCS = frozenset(on_r)
    sp = _get_waypoint_dot(_world_scale(), MAP_STYLE)
    hw, hh = sp.get_width() // 2, sp.get_height() // 2
    for name, p in LOCATIONS.items():
        if name not in _ON_ROUTE_LOCS:
            x, y = world(p)
            if -12 <= x <= MAP_W + 12 and -12 <= y <= MAP_H + 12:
                surf.blit(sp, (int(round(x)) - hw, int(round(y)) - hh))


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


def draw_united_seals(surf, day, other_seals=None, show_fellowship=True):
    """Zeichnet alle aktiven Siegel (Gefährten + Weitere Wege) filigran mit 4x-Supersampling.
    Vereinen sich 2+ aktive Gruppen/Heere am selben Punkt (z. B. Merry + Théoden & Éowyn,
    Gandalf + Pippin, Heer des Westens), werden ihre Siegel gemeinsam in einer edlen
    Pergament-und-Gold-Kapsel bzw. einem Gruppenring umschlossen.
    Gibt eine Liste aller gezeichneten Siegel-/Kapsel-/Ring-Rects (gepolstert) zurück.
    """
    hovered = next((t for t in TRACKS if t["name"] == HOVER_TRACK), None) if show_fellowship else None
    fade = hovered is not None
    ws = _world_scale()
    seal_rects = []

    active_seals = []
    ended_seals = []

    # 1. Aktive Gefährten-Siegel sammeln (nur 1 Punkt pro Route -> < 0,03 ms pro Frame!)
    if show_fellowship:
        for track in TRACKS:
            if day < track["keyframes"][0][0] or not track_active(track, day):
                continue
            px, py = _track_tip_screen(track, day)
            if px < -32 or px > MAP_W + 32 or py < -32 or py > MAP_H + 32:
                continue
            is_hov = (track is hovered)
            r = (8.6 if is_hov else 7.4) * ws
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
        r_pad = item.get("r", 5.0) + 2.0
        seal_rects.append(pygame.Rect(
            int(round(px - r_pad)), int(round(py - r_pad)),
            int(math.ceil(r_pad * 2)), int(math.ceil(r_pad * 2)),
        ))

    # 3. Aktive Siegel clustern und vereinte Gruppen umschließen (feindliche Heere getrennt)
    for comp in _cluster_seals(active_seals, near=13.0 * ws):
        if len(comp) == 1:
            it = comp[0]
            px, py = it["pos"]
            sp = it["surf"]
            surf.blit(sp, (int(round(px)) - sp.get_width() // 2, int(round(py)) - sp.get_height() // 2))
            r_pad = it["r"] + 2.0
            seal_rects.append(pygame.Rect(
                int(round(px - r_pad)), int(round(py - r_pad)),
                int(math.ceil(r_pad * 2)), int(math.ceil(r_pad * 2)),
            ))
            continue

        # Sortierung: Gefährten zuerst, sekundäre danach, hervorgehobene Route zuletzt (obenauf)
        comp.sort(key=lambda it: (1 if it["highlight"] else 0, 1 if it["secondary"] else 0, it["id"]))
        cx = sum(it["pos"][0] for it in comp) / len(comp)
        cy = sum(it["pos"][1] for it in comp) / len(comp)
        max_r = max(it["r"] for it in comp)
        is_hostile = bool(comp[0].get("hostile", False))
        pad_scale = 0.70 + 0.30 * ws

        if len(comp) == 2:
            # Kompakte waagerechte Kapsel für ein vereintes Paar (z. B. Uruk-hai + Merry & Pippin, Frodo + Gollum)
            dx = max(4.2, max_r * 0.94)
            cap_w = int(round(dx * 2 + max_r * 2 + 8.5 * pad_scale))
            cap_h = int(round(max_r * 2 + 7.5 * pad_scale))
            enc = _get_group_enclosure("pill", cap_w, cap_h, hostile=is_hostile, map_style=MAP_STYLE)
            surf.blit(enc, (int(round(cx)) - enc.get_width() // 2, int(round(cy)) - enc.get_height() // 2))
            seal_rects.append(pygame.Rect(
                int(round(cx - cap_w / 2.0 - 2.0)), int(round(cy - cap_h / 2.0 - 2.0)),
                cap_w + 4, cap_h + 4,
            ))
            positions = [(cx - dx, cy), (cx + dx, cy)]
        else:
            # Feiner kreisförmiger Sammelring für 3+ vereinte Gruppen/Heere
            ring_r = max(5.4, (5.4 + len(comp) * 1.25) * (0.72 + 0.28 * ws))
            diam = int(round((ring_r + max_r) * 2 + 8.0 * pad_scale))
            enc = _get_group_enclosure("ring", diam, diam, hostile=is_hostile, map_style=MAP_STYLE)
            surf.blit(enc, (int(round(cx)) - enc.get_width() // 2, int(round(cy)) - enc.get_height() // 2))
            seal_rects.append(pygame.Rect(
                int(round(cx - diam / 2.0 - 2.0)), int(round(cy - diam / 2.0 - 2.0)),
                diam + 4, diam + 4,
            ))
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

    return seal_rects


def _track_leg_idx(track, day):
    """Active leg index for `track` at `day`: -1 before start, len(kfs)-1 after end, else i with d0 <= day < d1."""
    kfs = track["keyframes"]
    if day < kfs[0][0]:
        return -1
    if day >= kfs[-1][0]:
        return len(kfs) - 1
    for i in range(len(kfs) - 1):
        if kfs[i][0] <= day < kfs[i + 1][0]:
            return i
    return len(kfs) - 1


def draw_tracks(surf, day, fast_zoom=False):
    """All routes, their stations and current positions; the hovered route on top
    (the others fade into the parchment). Two-stage cache: completed legs in
    travel_pad (rebuilt only on leg/view/hover changes) + active growing tips in a
    tight 2x scratch buffer (< 0.8 ms per live playback frame)."""
    global _PAD_REBUILT_FRAME
    hovered = next((t for t in TRACKS if t["name"] == HOVER_TRACK), None)
    fade_other = (HOVER_OTHER_PATH is not None and hovered is None)
    fade = (hovered is not None) or fade_other
    _blit_ahead_layer(surf, hovered, fast_zoom=fast_zoom)

    hname = hovered["name"] if hovered else None
    leg_idxs = tuple(_track_leg_idx(t, day) for t in TRACKS)
    tkey = (round(ZOOM, 4), round(_PX_PER_BASE_1X, 4), MAP_W, MAP_H, hname, fade_other, leg_idxs, MAP_STYLE)
    cached = _SCREEN_CACHE.get("travel_pad")
    sc = eff_scale()
    pad_blitted = False
    if cached is not None and cached["tkey"] == tkey:
        dx = int(round((cached["cam_x"] - CAM_X) * sc))
        dy = int(round((cached["cam_y"] - CAM_Y) * sc))
        if (abs(dx) <= _TRAVEL_PAD and abs(dy) <= _TRAVEL_PAD) or (
            _PAD_REBUILT_FRAME == _FRAME_COUNTER and abs(dx) <= _TRAVEL_PAD + 32 and abs(dy) <= _TRAVEL_PAD + 32
        ):
            surf.blit(cached["surf"], (dx - _TRAVEL_PAD, dy - _TRAVEL_PAD))
            pad_blitted = True

    if not pad_blitted and fast_zoom and cached is not None and cached.get("hname") == hname and cached.get("fade_other") == fade_other:
        if _blit_scaled_pad(surf, cached, current_view()):
            pad_blitted = True

    if not pad_blitted:
        _PAD_REBUILT_FRAME = _FRAME_COUNTER
        screen_routes = _screen_routes()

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

        chev_rem = {}

        def _draw_completed_pad(track, leg_i, highlight, f_flag=False):
            if leg_i < 0:
                return
            kfs = track["keyframes"]
            full = screen_routes[track["name"]]
            done_raw = full if leg_i >= len(kfs) - 1 else full[:leg_i * SEG_SAMPLES + 1]
            if len(done_raw) <= 1:
                return
            col, ink_c, halo_rgb = _route_style_colors(track["color"], f_flag)
            w, c_w = _route_widths(highlight)
            halo_pad = 0.85 if ZOOM <= 1.2 else 1.25
            halo_alpha = (38 if not f_flag else 18) if MAP_STYLE == "nacht" else (36 if ZOOM <= 1.2 else 48)
            if f_flag and MAP_STYLE != "nacht":
                halo_alpha = 26
            done = [(x + ox, y + oy) for x, y in done_raw]
            _thick_line_layers(big, done, (
                ((*halo_rgb[:3], halo_alpha), w + 2 * c_w + halo_pad),
                ((*ink_c[:3], 228 if not f_flag else 150), w + 2 * c_w),
                (col, w),
                (_mix(col, (252, 246, 230), 0.28), max(0.85, w * 0.34)),
            ), min_dist=1.35)
            chev_rem[track["name"]] = _chevrons(big, done, _mix(col, (252, 246, 230), 0.72))

        for track, leg_i in zip(TRACKS, leg_idxs):
            if track is hovered:
                continue
            _draw_completed_pad(track, leg_i, False, fade)

        latest = {}
        for track in TRACKS:
            if track is hovered:
                continue
            for d, loc in _stations(track):
                prev = latest.get(loc)
                if prev is None or (d <= day and (prev[0] > day or d >= prev[0])):
                    latest[loc] = (d, track["color"])
        ws = _world_scale()
        st_ring = (18, 16, 22) if MAP_STYLE == "nacht" else INK
        st_empty = (54, 50, 62) if MAP_STYLE == "nacht" else (250, 244, 228)
        for loc, (d, color) in latest.items():
            wx, wy = world(LOCATIONS[loc])
            _draw_station(big, (wx + ox, wy + oy), color if d <= day else st_empty, st_ring, r=3.6 * ws, fade=fade)

        first = {}
        if hovered is not None:
            hov_leg = _track_leg_idx(hovered, day)
            _draw_completed_pad(hovered, hov_leg, True)
            for d, loc in _stations(hovered):
                first.setdefault(loc, d)
            for loc, d in first.items():
                wx, wy = world(LOCATIONS[loc])
                _draw_station(big, (wx + ox, wy + oy),
                              hovered["color"] if day >= d else st_empty, st_ring, 4.8 * ws)

        # Nur relevanten Ausschnitt (Bounding-Box der Routen inkl. Padding) glatt herunterskalieren
        layer = _reuse_pad_layer("travel_layer", pw, ph, dirty)
        if dirty.w > 0 and dirty.h > 0:
            src = pygame.Rect(dirty.x * SS, dirty.y * SS, dirty.w * SS, dirty.h * SS)
            layer.blit(pygame.transform.smoothscale(big.subsurface(src), dirty.size), dirty.topleft)
        vx, vy, vw, vh = current_view()
        cached = _SCREEN_CACHE["travel_pad"] = {
            "tkey": tkey, "hname": hname, "fade_other": fade_other, "cam_x": CAM_X, "cam_y": CAM_Y,
            "vx0": vx - ox / sc, "vy0": vy - oy / sc, "vw_cov": pw / sc, "vh_cov": ph / sc,
            "surf": layer, "dirty": dirty, "first": list(first.keys()), "first_d": first,
            "latest": latest, "chev_rem": chev_rem,
        }
        surf.blit(layer, (-ox, -oy))

    # Aktive wachsende Endstücke (nur laufende Etappe i von kfs[i][0] bis day) in engem 2x-Scratch-Buffer + Pan-Cache
    tip_key = (round(ZOOM, 4), round(_PX_PER_BASE_1X, 4), MAP_W, MAP_H, hname, fade_other, round(day, 3), MAP_STYLE)
    tip_cache = _SCREEN_CACHE.get("travel_tips")
    tip_blitted = False
    if tip_cache is not None and tip_cache["key"] == tip_key:
        tdx = int(round((tip_cache["cam_x"] - CAM_X) * sc))
        tdy = int(round((tip_cache["cam_y"] - CAM_Y) * sc))
        if abs(tdx) <= _TRAVEL_TIP_PAD and abs(tdy) <= _TRAVEL_TIP_PAD:
            for s_1x, rx, ry in tip_cache["items"]:
                surf.blit(s_1x, (rx + tdx, ry + tdy))
            tip_blitted = True

    if not tip_blitted:
        vp_tip_rect = pygame.Rect(-_TRAVEL_TIP_PAD, -_TRAVEL_TIP_PAD,
                                  MAP_W + 2 * _TRAVEL_TIP_PAD, MAP_H + 2 * _TRAVEL_TIP_PAD)
        clusters = []   # [[box_rect, [(ord_idx, track, leg_i, is_hov, tip_pts), ...]], ...]
        for ord_idx, (track, leg_i) in enumerate(zip(TRACKS, leg_idxs)):
            kfs = track["keyframes"]
            if not (0 <= leg_i < len(kfs) - 1):
                continue
            d0, d1 = kfs[leg_i][0], kfs[leg_i + 1][0]
            if d1 <= d0 or day <= d0:
                continue
            t = (day - d0) / (d1 - d0)
            pts = _control_points(track)
            n_tip = max(6, min(SEG_SAMPLES, int(round(6 + 10 * t))))
            tip_pts = [world(pts[leg_i])] + [
                world(cr_eval(pts, leg_i, t * s / n_tip)) for s in range(1, n_tip + 1)
            ]
            xs = [p[0] for p in tip_pts]
            ys = [p[1] for p in tip_pts]
            r_tip = pygame.Rect(
                int(math.floor(min(xs))) - 14,
                int(math.floor(min(ys))) - 14,
                int(math.ceil(max(xs) - min(xs))) + 28,
                int(math.ceil(max(ys) - min(ys))) + 28,
            ).clip(vp_tip_rect)
            if r_tip.w <= 0 or r_tip.h <= 0:
                continue
            item = (ord_idx, track, leg_i, track is hovered, tip_pts)
            # Überlappende Bounding-Boxes zusammenführen, räumlich getrennte Spitzen getrennt lassen
            merged_box = r_tip
            merged_items = [item]
            kept = []
            for c_box, c_items in clusters:
                if merged_box.colliderect(c_box):
                    merged_box = merged_box.union(c_box)
                    merged_items.extend(c_items)
                else:
                    kept.append([c_box, c_items])
            kept.append([merged_box, merged_items])
            clusters = kept

        tip_items = []
        if clusters:
            chev_rem = cached.get("chev_rem", {}) if cached else {}
            latest = cached.get("latest", {}) if cached else {}
            first_d = cached.get("first_d", {}) if cached else {}
            ws = _world_scale()
            big_tip = _SCREEN_CACHE.get("travel_tip_surf")
            for tip_box, c_items in clusters:
                if tip_box.w <= 0 or tip_box.h <= 0:
                    continue
                w2, h2 = tip_box.w * SS, tip_box.h * SS
                if big_tip is None or big_tip.get_width() < w2 or big_tip.get_height() < h2:
                    nw = max(w2, big_tip.get_width() if big_tip is not None else 0)
                    nh = max(h2, big_tip.get_height() if big_tip is not None else 0)
                    big_tip = _SCREEN_CACHE["travel_tip_surf"] = pygame.Surface((nw, nh), pygame.SRCALPHA)
                sub = big_tip.subsurface((0, 0, w2, h2))
                sub.fill((0, 0, 0, 0))
                tx0, ty0 = tip_box.x, tip_box.y

                def _draw_tip(track, highlight, f_flag, tip_pts):
                    col, ink_c, halo_rgb = _route_style_colors(track["color"], f_flag)
                    w, c_w = _route_widths(highlight)
                    halo_pad = 0.85 if ZOOM <= 1.2 else 1.25
                    halo_alpha = (38 if not f_flag else 18) if MAP_STYLE == "nacht" else (36 if ZOOM <= 1.2 else 48)
                    if f_flag and MAP_STYLE != "nacht":
                        halo_alpha = 26
                    local_pts = [(px - tx0, py - ty0) for px, py in tip_pts]
                    _thick_line_layers(sub, local_pts, (
                        ((*halo_rgb[:3], halo_alpha), w + 2 * c_w + halo_pad),
                        ((*ink_c[:3], 228 if not f_flag else 150), w + 2 * c_w),
                        (col, w),
                        (_mix(col, (252, 246, 230), 0.28), max(0.85, w * 0.34)),
                    ), min_dist=1.35)
                    _chevrons(sub, local_pts, _mix(col, (252, 246, 230), 0.72),
                              dist_to_next=chev_rem.get(track["name"]))

                c_items.sort(key=lambda x: x[0])
                for _, track, leg_i, is_hov, tip_pts in c_items:
                    if not is_hov:
                        _draw_tip(track, False, fade, tip_pts)

                st_ring = (18, 16, 22) if MAP_STYLE == "nacht" else INK
                st_empty = (54, 50, 62) if MAP_STYLE == "nacht" else (250, 244, 228)
                tip_inf = tip_box.inflate(16, 16)
                seen_st = set()
                for _, track, leg_i, is_hov, _ in c_items:
                    if is_hov:
                        continue
                    kfs = track["keyframes"]
                    for loc in (kfs[leg_i][1], kfs[leg_i + 1][1]):
                        if isinstance(loc, str) and loc not in seen_st and loc in latest and loc not in first_d:
                            seen_st.add(loc)
                            wx, wy = world(LOCATIONS[loc])
                            if tip_inf.collidepoint(wx, wy):
                                d_st, col_st = latest[loc]
                                _draw_station(sub, (wx - tx0, wy - ty0),
                                              col_st if d_st <= day else st_empty, st_ring, r=3.6 * ws, fade=fade)

                for _, track, leg_i, is_hov, tip_pts in c_items:
                    if is_hov:
                        _draw_tip(track, True, False, tip_pts)

                if hovered is not None and first_d:
                    for loc, d_st in first_d.items():
                        wx, wy = world(LOCATIONS[loc])
                        if tip_inf.collidepoint(wx, wy):
                            _draw_station(sub, (wx - tx0, wy - ty0),
                                          hovered["color"] if day >= d_st else st_empty, st_ring, 4.8 * ws)

                s_1x = pygame.transform.smoothscale(sub, tip_box.size)
                surf.blit(s_1x, tip_box.topleft)
                tip_items.append((s_1x, tip_box.x, tip_box.y))

        _SCREEN_CACHE["travel_tips"] = {
            "key": tip_key,
            "cam_x": CAM_X,
            "cam_y": CAM_Y,
            "items": tip_items,
        }

    if hovered is not None and cached is not None:
        placed = []
        for loc in cached["first"]:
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
_BLANK_CURSOR = None
_BLANK_CURSOR_READY = False


def _get_blank_cursor():
    global _BLANK_CURSOR, _BLANK_CURSOR_READY
    if not _BLANK_CURSOR_READY:
        _BLANK_CURSOR_READY = True
        try:
            _BLANK_CURSOR = pygame.cursors.Cursor((8, 8), (0, 0), (0,) * 8, (0,) * 8)
        except (pygame.error, AttributeError, TypeError):
            _BLANK_CURSOR = None
    return _BLANK_CURSOR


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


def set_cursor(state, force=False):
    """state: 'arrow', 'point' (legend), 'open' (over the map) or 'grab' (dragging).
    The gauntlet is drawn by draw_cursor() into the frame instead of being a
    system cursor: macOS shows custom SDL cursors at half resolution on Retina
    screens (they look pixelated), the frame itself is scaled smoothly."""
    global _CURSOR_STATE
    if not force and state == _CURSOR_STATE:
        return
    _CURSOR_STATE = state
    if state in ("open", "grab"):
        try:
            bc = _get_blank_cursor()
            if bc is not None:
                pygame.mouse.set_cursor(bc)
        except (pygame.error, AttributeError, TypeError):
            pass
        try:
            pygame.mouse.set_visible(False)
        except (pygame.error, AttributeError, TypeError):
            pass
    else:
        try:
            pygame.mouse.set_cursor(pygame.SYSTEM_CURSOR_HAND if state == "point"
                                    else pygame.SYSTEM_CURSOR_ARROW)
        except (pygame.error, AttributeError, TypeError):
            pass
        try:
            pygame.mouse.set_visible(True)
        except (pygame.error, AttributeError, TypeError):
            pass


def draw_cursor(surf, mouse=None, dragging_pan=False):
    """Draw the gauntlet at the mouse position (call last, right before flip)."""
    if _CURSOR_STATE not in ("open", "grab") or not pygame.mouse.get_focused():
        return
    mx, my = mouse if mouse is not None else _current_mouse_pos()
    if not dragging_pan and not (0 <= mx < MAP_W and 0 <= my < MAP_H):
        return
    if _CURSOR_STATE not in _CURSORS:
        _CURSORS[_CURSOR_STATE] = _gauntlet(_CURSOR_STATE == "grab")
    img, hot = _CURSORS[_CURSOR_STATE]
    surf.blit(img, (mx - hot[0], my - hot[1]))


def update_hover(mouse, drag=None):
    """Find the route/region under the mouse and pick the mouse cursor."""
    global HOVER_TRACK, HOVER_REGION, HOVER_OTHER_PATH
    on_ui = False
    on_map = (0 <= mouse[0] < MAP_W and 0 <= mouse[1] < MAP_H)
    if on_map and (
        sidebar_btn_rect().collidepoint(mouse)
        or fullscreen_btn_rect().collidepoint(mouse)
        or help_btn_rect().collidepoint(mouse)
        or lang_btn_rect().collidepoint(mouse)
        or layers_btn_rect().collidepoint(mouse)
        or (len(_TILE_MAPS) > 1 and style_btn_rect().collidepoint(mouse))
        or (LAYERS_MENU_OPEN and any(r.collidepoint(mouse) for r, _ in _LAYER_ITEM_RECTS))
        or (_DETAIL_CARD_RECT is not None and _DETAIL_CARD_RECT.collidepoint(mouse))
        or (BATTLES is not None and SHOW_BATTLES and BATTLES._card_rect is not None and BATTLES._card_rect.collidepoint(mouse))
        or SHOW_HELP
    ):
        on_ui = True
        on_map = False
    elif mouse[1] >= MAP_H:
        if (play_button_rect().collidepoint(mouse)
                or prev_event_btn_rect().collidepoint(mouse)
                or next_event_btn_rect().collidepoint(mouse)
                or timeline_hit_rect().collidepoint(mouse)
                or slider_hit_rect().collidepoint(mouse)):
            on_ui = True
    elif SIDEBAR_OPEN and mouse[0] >= MAP_W:
        if ((_FOLLOW_TOGGLE_RECT is not None and _FOLLOW_TOGGLE_RECT.collidepoint(mouse))
                or (_FOLLOW_PREV_RECT is not None and _FOLLOW_PREV_RECT.collidepoint(mouse))
                or (_FOLLOW_NEXT_RECT is not None and _FOLLOW_NEXT_RECT.collidepoint(mouse))
                or any(r.collidepoint(mouse) for r, _ in LEGEND_ROWS)
                or any(r.collidepoint(mouse) for r, _ in OTHER_PATH_ROWS)):
            on_ui = True
    if not is_zooming():
        name = None
        other_hov = None
        if drag is None:
            if SIDEBAR_OPEN:
                if SHOW_FELLOWSHIP:
                    for rect, track_name in LEGEND_ROWS:
                        if rect.collidepoint(mouse):
                            name, on_ui = track_name, True
                if name is None:
                    for rect, pid in OTHER_PATH_ROWS:
                        if rect.collidepoint(mouse):
                            other_hov, on_ui = pid, True
                            break
                if name is None and other_hov is None:
                    for row_f, _fname, _fnote, _clipped in FALLEN_ROWS:
                        if row_f.collidepoint(mouse):
                            on_ui = True
                            break
            if name is None and other_hov is None and on_map and SHOW_FELLOWSHIP:
                best = 9.0                                       # hit radius in px
                for track in TRACKS:
                    pts = _screen_routes()[track["name"]]
                    for a, b in zip(pts, pts[1:]):
                        d = _seg_dist(mouse, a, b)
                        if d < best:
                            best, name = d, track["name"]
        HOVER_TRACK = name if SHOW_FELLOWSHIP else None
        HOVER_OTHER_PATH = other_hov
        if drag is None and on_map and REGION_OV is not None:
            HOVER_REGION = REGION_OV.hover_info(screen_to_norm(mouse[0], mouse[1]), ZOOM, LANG)
        else:
            HOVER_REGION = None
    if FUNDSTUECKE is not None and SHOW_FUNDSTUECKE and FUNDSTUECKE.hovered_item is not None and on_map:
        on_ui = True
    if drag == "pan":
        set_cursor("grab")
    elif on_ui:
        set_cursor("point")
    elif drag is None and on_map:
        set_cursor("open")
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


def _get_fallen_medallion(color, symbol, r_px=9.2):
    """Cached 4x-supersampeltes filigranes Gedenk-Medaillon (kein klobiger Pixelrand)."""
    r = round(float(r_px), 1)
    key = (tuple(color), symbol, r)
    sp = _FALLEN_SEALS.get(key)
    if sp is not None:
        return sp
    ss = 4
    size = int(math.ceil((r + 3.0) * 2))
    big = pygame.Surface((size * ss, size * ss), pygame.SRCALPHA)
    c = (size * ss * 0.5, size * ss * 0.5)
    pygame.draw.circle(big, (248, 242, 224, 88), c, (r + 1.55) * ss)
    pygame.draw.circle(big, (*INK[:3], 222), c, (r + 0.90) * ss)
    pygame.draw.circle(big, (32, 28, 34, 240), c, r * ss)
    pygame.draw.circle(big, (186, 190, 202, 210), c, (r - 0.85) * ss, max(1, int(round(0.65 * ss))))
    draw_symbol(big, c[0], c[1], color, symbol, scale=0.68 * (r / 9.2) * ss)
    sp = _FALLEN_SEALS[key] = pygame.transform.smoothscale(big, (size, size))
    return sp


def draw_fallen(surf, day):
    """Memorial markers for characters who have fallen by the given day.
    Drawn as a delicate 4x anti-aliased heraldic medallion (silver-on-sable)."""
    r_med = 9.2 * _world_scale()
    for f in FALLEN:
        if day >= f["day"]:
            x, y = world(LOCATIONS[f["location"]])
            if -24 <= x <= MAP_W + 24 and -24 <= y <= MAP_H + 24:
                sp = _get_fallen_medallion(f["color"], f.get("symbol", "horn"), r_px=r_med)
                surf.blit(sp, (int(round(x)) - sp.get_width() // 2, int(round(y)) - sp.get_height() // 2))


# --------------------------------------------------------------------------- Map overlay buttons (E1, E2 & E3)
def sidebar_btn_rect():
    return pygame.Rect(MAP_W - 44, 12, 34, 32)


def fullscreen_btn_rect():
    return pygame.Rect(MAP_W - 84, 12, 34, 32)


def help_btn_rect():
    return pygame.Rect(MAP_W - 122, 12, 32, 32)


def lang_btn_rect():
    return pygame.Rect(MAP_W - 170, 12, 42, 32)


def layers_btn_rect():
    return pygame.Rect(MAP_W - 272, 12, 96, 32)


borders_btn_rect = layers_btn_rect


def style_btn_rect():
    return pygame.Rect(MAP_W - 376, 12, 98, 32)


def _layer_entries():
    """Alle 6 Ebenen für das Ebenen-Menü (Regel 6) mit aktuellem Status & Kurztaste."""
    return [
        ("fellowship",  tr(LANG, "layer_fellowship"),  "G", SHOW_FELLOWSHIP),
        ("borders",     tr(LANG, "layer_borders"),     "B", SHOW_WAR_BORDERS),
        ("map_art",     tr(LANG, "layer_map_art"),     "K", SHOW_MAP_ART),
        ("atmosphere",  tr(LANG, "layer_atmosphere"),  "A", SHOW_ATMOSPHERE),
        ("other_paths", tr(LANG, "layer_other_paths"), "W", SHOW_OTHER_PATHS),
        ("battles",     tr(LANG, "layer_battles"),     "S", SHOW_BATTLES),
        ("fundstuecke", tr(LANG, "layer_fundstuecke"), "D", SHOW_FUNDSTUECKE),
    ]


def _toggle_layer(layer_id):
    global SHOW_FELLOWSHIP, SHOW_WAR_BORDERS, SHOW_MAP_ART, SHOW_ATMOSPHERE, SHOW_OTHER_PATHS, SHOW_BATTLES, SHOW_FUNDSTUECKE, HOVER_TRACK
    if layer_id == "fellowship":
        SHOW_FELLOWSHIP = not SHOW_FELLOWSHIP
        if not SHOW_FELLOWSHIP:
            HOVER_TRACK = None
    elif layer_id == "borders":
        SHOW_WAR_BORDERS = not SHOW_WAR_BORDERS
    elif layer_id == "map_art":
        SHOW_MAP_ART = not SHOW_MAP_ART
    elif layer_id == "atmosphere":
        SHOW_ATMOSPHERE = not SHOW_ATMOSPHERE
    elif layer_id == "other_paths":
        SHOW_OTHER_PATHS = not SHOW_OTHER_PATHS
    elif layer_id == "battles":
        SHOW_BATTLES = not SHOW_BATTLES
    elif layer_id == "fundstuecke":
        SHOW_FUNDSTUECKE = not SHOW_FUNDSTUECKE


_WAR_PLAQUE_CACHE = {}
_COMPACT_PILL_CACHE = {}
_REGION_CARD_CACHE = {}


def _convert_ui(surf):
    return surf.convert_alpha() if pygame.display.get_surface() is not None else surf


def _plaque_theme(map_style=None):
    """Liefert stilistisch abgestimmte Farben für alle schwebenden Karten-Tafeln (Papier / Farbe / Nacht)."""
    st = map_style or MAP_STYLE
    if st == "nacht":
        return {
            "bg": (24, 23, 30, 242),
            "hdr": (32, 30, 40, 246),
            "pill_bg": (24, 23, 30, 234),
            "border": (168, 142, 86, 224),
            "inner_rule": (96, 80, 52, 165),
            "divider": (74, 66, 56, 175),
            "diamond": (196, 162, 88),
            "text": (230, 222, 202),
            "sub": (168, 158, 138),
            "dim": (142, 134, 118),
            "italic": (204, 196, 176),
            "chip_bg": (38, 36, 46, 234),
            "chip_border": (98, 86, 62, 185),
            "chip_txt": (212, 202, 180),
            "close_bg": (42, 39, 50, 230),
            "close_hov": (150, 118, 62, 235),
            "close_bd": (132, 110, 70),
            "close_fg": (228, 218, 196),
            "tag_bg": (28, 26, 34),
            "tag_border": (168, 142, 86),
            "tag_txt": (232, 224, 204),
            "tier_bg": (40, 38, 50),
            "tier_bd": (108, 92, 62),
            "tier_fg": (210, 198, 172),
            "occ_fg": (228, 126, 118),
            "occ_bg": (58, 30, 30),
            "occ_bd": (168, 76, 68),
            "ctrl_fg": (214, 206, 186),
            "ctrl_bg": (38, 36, 48),
            "ctrl_bd": (106, 92, 64),
            "bar_bg": (40, 38, 50),
            "bar_sep": (24, 23, 30),
            "bar_bd": (122, 104, 72),
            "pct_txt": (222, 214, 192),
            "foot_bg": (30, 29, 38, 240),
            "foot_hdr": (154, 186, 128),
            "foot_txt": (210, 202, 182),
            "fac_bright": True,
        }
    if st == "farbe":
        return {
            "bg": (232, 223, 198, 240),
            "hdr": (216, 205, 177, 246),
            "pill_bg": (230, 221, 196, 232),
            "border": (64, 52, 36, 235),
            "inner_rule": (146, 118, 66, 175),
            "divider": (156, 142, 112, 170),
            "diamond": (146, 114, 54),
            "text": (36, 28, 20),
            "sub": (78, 64, 46),
            "dim": (98, 82, 58),
            "italic": (48, 38, 26),
            "chip_bg": (218, 208, 182, 232),
            "chip_border": (142, 126, 94, 190),
            "chip_txt": (50, 40, 28),
            "close_bg": (210, 198, 170, 226),
            "close_hov": (186, 142, 82, 232),
            "close_bd": (96, 76, 50),
            "close_fg": (44, 30, 18),
            "tag_bg": (236, 228, 204),
            "tag_border": (64, 52, 36),
            "tag_txt": (36, 28, 20),
            "tier_bg": (206, 194, 164),
            "tier_bd": (136, 116, 80),
            "tier_fg": (66, 52, 34),
            "occ_fg": (134, 34, 28),
            "occ_bg": (228, 198, 190),
            "occ_bd": (162, 62, 54),
            "ctrl_fg": (46, 36, 24),
            "ctrl_bg": (220, 210, 184),
            "ctrl_bd": (142, 122, 86),
            "bar_bg": (200, 188, 160),
            "bar_sep": (56, 42, 28),
            "bar_bd": (74, 58, 38),
            "pct_txt": (44, 32, 20),
            "foot_bg": (218, 208, 180, 240),
            "foot_hdr": (68, 88, 48),
            "foot_txt": (42, 36, 26),
            "fac_bright": False,
        }
    return {
        "bg": (245, 236, 212, 246),
        "hdr": (231, 218, 186, 248),
        "pill_bg": (244, 236, 214, 238),
        "border": (62, 42, 24, 245),
        "inner_rule": (176, 134, 62, 185),
        "divider": (196, 178, 144, 175),
        "diamond": (168, 126, 54),
        "text": (46, 30, 18),
        "sub": (96, 74, 52),
        "dim": (118, 86, 48),
        "italic": (52, 38, 26),
        "chip_bg": (232, 222, 196, 234),
        "chip_border": (176, 156, 120, 195),
        "chip_txt": (66, 50, 34),
        "close_bg": (226, 212, 180, 224),
        "close_hov": (214, 198, 162, 232),
        "close_bd": (92, 66, 38),
        "close_fg": (52, 36, 24),
        "tag_bg": (250, 244, 228),
        "tag_border": (52, 36, 24),
        "tag_txt": (44, 30, 18),
        "tier_bg": (220, 206, 174),
        "tier_bd": (158, 132, 92),
        "tier_fg": (86, 64, 42),
        "occ_fg": (146, 34, 28),
        "occ_bg": (242, 214, 206),
        "occ_bd": (176, 62, 52),
        "ctrl_fg": (58, 44, 30),
        "ctrl_bg": (236, 226, 200),
        "ctrl_bd": (156, 134, 96),
        "bar_bg": (214, 200, 170),
        "bar_sep": (62, 42, 24),
        "bar_bd": (76, 54, 34),
        "pct_txt": (62, 42, 24),
        "foot_bg": (233, 222, 194, 240),
        "foot_hdr": (84, 102, 60),
        "foot_txt": (48, 42, 30),
        "fac_bright": False,
    }


def draw_map_controls(surf, fonts, mouse, day=0.0):
    """Umschaltknöpfe oben rechts (inkl. Ebenen-Menü nach Regel 6) + Ringkrieg-Phasenplakette oben links."""
    global _LAYER_ITEM_RECTS
    btns = [(lang_btn_rect(), "lang"), (help_btn_rect(), "help"), (fullscreen_btn_rect(), "fs"), (sidebar_btn_rect(), "sb")]
    btns.insert(0, (layers_btn_rect(), "layers"))
    if len(_TILE_MAPS) > 1:
        btns.insert(0, (style_btn_rect(), "style"))
    for rect, kind in btns:
        hov = rect.collidepoint(mouse)
        bg = (46, 41, 52) if hov else (28, 25, 32)
        if kind == "style" and MAP_STYLE == "nacht":
            style_bd = (162, 182, 206)
        elif kind == "style" and MAP_STYLE == "farbe":
            style_bd = GOLD
        else:
            style_bd = None
        bd = style_bd if style_bd is not None else (
            GOLD if (
                hov
                or (kind == "layers" and LAYERS_MENU_OPEN)
                or (kind == "help" and SHOW_HELP)
            ) else (130, 114, 82)
        )
        pygame.draw.rect(surf, bg, rect, border_radius=6)
        pygame.draw.rect(surf, bd, rect, 1, border_radius=6)
        cx, cy = rect.center
        if kind == "style":
            style_key = {"papier": "style_papier", "farbe": "style_farbe", "nacht": "style_nacht"}.get(MAP_STYLE, "style_papier")
            stxt = tr(LANG, style_key)
            col = GOLD if MAP_STYLE == "farbe" else ((220, 226, 238) if MAP_STYLE == "nacht" else (216, 206, 184))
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
        elif kind == "help":
            lbl = fonts["panel_med"].render(tr(LANG, "help_btn"), True, GOLD)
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

    # Dezenter Hover-Tooltip für Icon-Buttons oben rechts (Hilfe, Vollbild, Seitenleiste)
    if not LAYERS_MENU_OPEN and not SHOW_HELP:
        for rect, kind in btns:
            if kind in ("help", "fs", "sb") and rect.collidepoint(mouse):
                tip_key = {"help": "tip_help", "fs": "tip_fullscreen", "sb": "tip_sidebar"}[kind]
                t_img = fonts["tiny"].render(tr(LANG, tip_key), True, (238, 228, 206))
                tw_t = t_img.get_width() + 14
                th_t = t_img.get_height() + 8
                tx_t = max(8, min(MAP_W - tw_t - 8, rect.centerx - tw_t // 2))
                ty_t = rect.bottom + 6
                tr_r = pygame.Rect(tx_t, ty_t, tw_t, th_t)
                pygame.draw.rect(surf, (24, 21, 28), tr_r, border_radius=5)
                pygame.draw.rect(surf, (148, 124, 78), tr_r, 1, border_radius=5)
                surf.blit(t_img, (tx_t + 7, ty_t + 4))
                break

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
        th = _plaque_theme(MAP_STYLE)
        fac_items = [
            ((56, 84, 122), "Gondor"),
            ((54, 96, 46), "Rohan"),
            ((154, 126, 62), "Freie Völker" if LANG == "de" else "Free Peoples"),
            ((78, 58, 102), "Isengart" if LANG == "de" else "Isengard"),
            ((156, 36, 30), "Mordor"),
        ]
        if day >= 222.0:
            fac_items = [
                ((66, 110, 164), "Wiedervereinigtes Kgr." if LANG == "de" else "Reunited Kingdom"),
                ((54, 96, 46), "Rohan"),
                ((154, 126, 62), "Freie Völker" if LANG == "de" else "Free Peoples"),
                ((96, 86, 78), "Verödet" if LANG == "de" else "Ruined"),
            ]
        elif day >= 185.0:
            fac_items = [
                ((56, 84, 122), "Gondor"),
                ((54, 96, 46), "Rohan"),
                ((154, 126, 62), "Freie Völker" if LANG == "de" else "Free Peoples"),
                ((96, 86, 78), "Verödet" if LANG == "de" else "Ruined"),
            ]
        right_reserve = 398 if len(_TILE_MAPS) > 1 else 294
        s_lbl_w = fonts["tiny"].size(tr(LANG, "war_phase_lbl"))[0]
        s_ph_w = fonts["panel_sm"].size(phase_txt)[0]
        leg_w = sum(fonts["tiny"].size(n)[0] + 20 for _, n in fac_items)
        bw = min(MAP_W - right_reserve, max(s_ph_w + 24, s_lbl_w + 24, leg_w + 18))
        if bw > 140:
            w_key = (phase_txt, LANG, MAP_STYLE, bw, tuple(n for _, n in fac_items))
            pill = _WAR_PLAQUE_CACHE.get(w_key)
            if pill is None:
                s_lbl = fonts["tiny"].render(tr(LANG, "war_phase_lbl"), True, th["dim"])
                s_ph = fonts["panel_sm"].render(phase_txt, True, th["text"])
                bh = s_lbl.get_height() + s_ph.get_height() + 26
                pill = pygame.Surface((bw, bh), pygame.SRCALPHA)
                pr = pill.get_rect()
                pygame.draw.rect(pill, th["pill_bg"], pr, border_radius=7)
                pygame.draw.rect(pill, th["border"], pr, 1, border_radius=7)
                pygame.draw.rect(pill, th["inner_rule"], pr.inflate(-4, -4), 1, border_radius=5)
                pill.blit(s_lbl, (11, 5))
                pill.blit(s_ph, (11, 6 + s_lbl.get_height()))
                fx = 12
                fy = 10 + s_lbl.get_height() + s_ph.get_height()
                for fcol, fname in fac_items:
                    dot_c = tuple(min(255, int(c * 0.68 + 230 * 0.32)) for c in fcol) if th["fac_bright"] else fcol
                    fs = fonts["tiny"].render(fname, True, th["text"])
                    if fx + 12 + fs.get_width() > bw - 8:
                        break
                    pygame.draw.circle(pill, dot_c, (fx + 4, fy + 6), 4)
                    pill.blit(fs, (fx + 12, fy))
                    fx += fs.get_width() + 20
                pill = _convert_ui(pill)
                if len(_WAR_PLAQUE_CACHE) >= 24:
                    _WAR_PLAQUE_CACHE.clear()
                _WAR_PLAQUE_CACHE[w_key] = pill
            surf.blit(pill, (12, 12))


def draw_help_overlay(surf, fonts):
    """Kompakte Tasten-Hilfe (Taste H, Regel 6) – zweisprachig DE/EN."""
    if not SHOW_HELP or MAP_W < 280 or MAP_H < 200:
        return
    w = min(530, MAP_W - 36)
    h = min(334, MAP_H - 36)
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
        tr(LANG, "help_follow"),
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
    th = _plaque_theme(MAP_STYLE)
    right_margin = 230 if (MAP_ART is not None and SHOW_MAP_ART and MAP_W > 520) else 28
    max_bw = max(160, MAP_W - right_margin)
    inner_max = max(80, max_bw - 24)
    p_key = (text, sub, MAP_STYLE, max_bw)
    cached = _COMPACT_PILL_CACHE.get(p_key)
    if cached is None:
        disp_main = text
        if fonts["panel_med"].size(disp_main)[0] > inner_max:
            while len(disp_main) > 8 and fonts["panel_med"].size(disp_main + "…")[0] > inner_max:
                disp_main = disp_main[:-1].rstrip()
            disp_main = disp_main + "…"
        disp_sub = sub
        if disp_sub and fonts["tiny"].size(disp_sub)[0] > inner_max:
            while len(disp_sub) > 12 and fonts["tiny"].size(disp_sub + " …")[0] > inner_max:
                disp_sub = disp_sub[:-1].rstrip(" →·,-")
            disp_sub = disp_sub + " …"
        s_main = fonts["panel_med"].render(disp_main, True, th["text"])
        s_sub = fonts["tiny"].render(disp_sub, True, th["sub"]) if disp_sub else None
        bw = min(max(s_main.get_width(), s_sub.get_width() if s_sub else 0) + 24, max_bw)
        bh = (s_main.get_height() + (s_sub.get_height() + 2 if s_sub else 0)) + 14
        pill = pygame.Surface((bw, bh), pygame.SRCALPHA)
        pr = pill.get_rect()
        pygame.draw.rect(pill, th["pill_bg"], pr, border_radius=7)
        pygame.draw.rect(pill, th["border"], pr, 1, border_radius=7)
        pygame.draw.rect(pill, th["inner_rule"], pr.inflate(-4, -4), 1, border_radius=5)
        pill.blit(s_main, (12, 6))
        if s_sub:
            pill.blit(s_sub, (12, 8 + s_main.get_height()))
        pill = _convert_ui(pill)
        if len(_COMPACT_PILL_CACHE) >= 32:
            _COMPACT_PILL_CACHE.clear()
        cached = _COMPACT_PILL_CACHE[p_key] = (pill, bh)
    pill, bh = cached
    surf.blit(pill, (14, MAP_H - bh - 12))


def _draw_region_detail_card(surf, fonts, det, mouse):
    """Stilvolle, strukturierte Folio-Detailkarte im aktiven Kartenstil (links unten)."""
    global _DETAIL_CARD_RECT, _DETAIL_CLOSE_RECT
    th = _plaque_theme(MAP_STYLE)
    pad = 16
    card_w = min(442, max(320, MAP_W - 28))
    inner_w = card_w - 2 * pad

    f_title = fonts.get("card_title", fonts["panel_med"])
    f_title_sm = fonts.get("card_title_sm", fonts["panel_sm"])
    f_body = fonts.get("card_body", fonts["tiny"])
    f_lbl = fonts.get("card_lbl", fonts["tiny"])
    f_stat = fonts.get("card_stat", fonts["tiny"])
    f_tiny = fonts["tiny"]

    t_lbl = tr(LANG, f"tier_{det['tier']}")
    desc_lines = wrap_text(det["description"], f_body, inner_w)
    cults = det["cultures"]
    cult_rows = (len(cults) + 1) // 2 if len(cults) > 1 else len(cults)
    terrains = det["terrains"]
    p_cnt, s_cnt = det["provinces"], det["settlements"]
    if LANG == "de":
        p_txt = f"{p_cnt} {'Provinz' if p_cnt == 1 else 'Provinzen'}"
        s_txt = f"{s_cnt} {'Siedlung' if s_cnt == 1 else 'Siedlungen'}"
    else:
        p_txt = f"{p_cnt} {'province' if p_cnt == 1 else 'provinces'}"
        s_txt = f"{s_cnt} {'settlement' if s_cnt == 1 else 'settlements'}"

    fell_items = []
    for fn in det["fellowship"]:
        tr_obj = next((t for t in TRACKS if t["name"] == fn), None)
        col = tr_obj["color"] if tr_obj else (96, 128, 74)
        fell_items.append((tr_track_name(LANG, fn), col))

    hdr_h = 58
    y_calc = hdr_h + 10 + len(desc_lines) * 18 + 10
    if cults:
        y_calc += 16 + 14 + 10 + cult_rows * 19 + 10
    y_calc += 16 + 24 + 24
    if fell_items:
        est_w = sum(f_tiny.size(n)[0] + 24 for n, _ in fell_items)
        f_rows = 2 if est_w > inner_w else 1
        y_calc += 10 + 18 + f_rows * 17 + 8
    h = y_calc + 10

    card_x = 14
    card_y = max(62, MAP_H - h - 12)
    card_rect = pygame.Rect(card_x, card_y, card_w, h)
    _DETAIL_CARD_RECT = card_rect
    close_local = pygame.Rect(card_w - 32, 11, 21, 21)
    _DETAIL_CLOSE_RECT = close_local.move(card_x, card_y)

    c_key = (
        det["tier"], det["name"], det["parent"], det["description"],
        tuple((c, p, tuple(col)) for c, p, col in cults),
        tuple(terrains), p_cnt, s_cnt, tuple(det["fellowship"]),
        det["control"], det["is_occupied"],
        tuple(det["control_color"]) if det["control_color"] else None,
        MAP_STYLE, LANG, card_w, h,
    )
    card = _REGION_CARD_CACHE.get(c_key)
    if card is None:
        card = pygame.Surface((card_w, h), pygame.SRCALPHA)
        full_r = card.get_rect()

        # Karten-Grundfläche & abgesetztes Kopfband im aktiven Kartenstil
        pygame.draw.rect(card, th["bg"], full_r, border_radius=8)
        hdr_r = pygame.Rect(1, 1, card_w - 2, hdr_h)
        pygame.draw.rect(card, th["hdr"], hdr_r, border_top_left_radius=7, border_top_right_radius=7)
        pygame.draw.line(card, th["inner_rule"], (pad - 2, hdr_h), (card_w - pad + 2, hdr_h), 1)

        # Symmetrischer doppelter Kartenrahmen (außen markant, innen feine Kupferstich-Linie)
        pygame.draw.rect(card, th["border"], full_r, 2, border_radius=8)
        pygame.draw.rect(card, th["inner_rule"], full_r.inflate(-6, -6), 1, border_radius=6)

        # Zarte Rauten-Eckornamente
        for ex, ey in ((8, 8), (card_w - 9, 8), (8, h - 9), (card_w - 9, h - 9)):
            pts = [(ex, ey - 3), (ex + 3, ey), (ex, ey + 3), (ex - 3, ey)]
            pygame.draw.polygon(card, th["diamond"], pts)

        # --- Sektion 1: Kopf (Titel in Uncial Antiqua + Status-Pills) ---
        title_txt = det["name"]
        max_tw = card_w - pad - 44
        t_surf = f_title.render(title_txt, True, th["text"])
        if t_surf.get_width() > max_tw:
            t_surf = f_title_sm.render(title_txt, True, th["text"])
        card.blit(t_surf, (pad, 7))
        if det["parent"]:
            p_surf = f_body.render("·  " + det["parent"], True, th["sub"])
            if pad + t_surf.get_width() + 10 + p_surf.get_width() < card_w - 38:
                card.blit(p_surf, (pad + t_surf.get_width() + 8, 11))

        # Status-Pills unter dem Titel (Stufe + Live-Herrschaft/Besatzung)
        py_pill = 34
        x_cur = pad
        s_t = f_tiny.render(t_lbl, True, th["tier_fg"])
        r_t = pygame.Rect(x_cur, py_pill, s_t.get_width() + 12, 17)
        pygame.draw.rect(card, th["tier_bg"], r_t, border_radius=4)
        pygame.draw.rect(card, th["tier_bd"], r_t, 1, border_radius=4)
        card.blit(s_t, (r_t.x + 6, r_t.y + 1))
        x_cur = r_t.right + 8

        if det["control"]:
            ctrl_pre = tr(LANG, "detail_occupied") if det["is_occupied"] else tr(LANG, "detail_control")
            ctrl_col = th["occ_fg"] if det["is_occupied"] else th["ctrl_fg"]
            pill_bg = th["occ_bg"] if det["is_occupied"] else th["ctrl_bg"]
            pill_bd = th["occ_bd"] if det["is_occupied"] else th["ctrl_bd"]
            s_c = f_tiny.render(ctrl_pre + det["control"], True, ctrl_col)
            r_c = pygame.Rect(x_cur, py_pill, s_c.get_width() + 22, 17)
            pygame.draw.rect(card, pill_bg, r_c, border_radius=4)
            pygame.draw.rect(card, pill_bd, r_c, 1, border_radius=4)
            pygame.draw.circle(card, det["control_color"], (r_c.x + 8, r_c.centery), 4)
            card.blit(s_c, (r_c.x + 16, r_c.y + 1))

        # --- Sektion 2: Kurzbeschreibung ---
        y = hdr_h + 10
        for line in desc_lines:
            card.blit(f_body.render(line, True, th["italic"]), (pad, y))
            y += 18
        y += 8

        # --- Sektion 3: Bevölkerung (strukturierter Segmentbalken + 2-Spalten-Legende) ---
        if cults:
            pygame.draw.line(card, th["divider"], (pad, y - 4), (card_w - pad, y - 4), 1)
            card.blit(f_lbl.render(tr(LANG, "detail_pop"), True, th["dim"]), (pad, y))
            y += 16

            bar_h = 12
            bar_rect = pygame.Rect(pad, y, inner_w, bar_h)
            pygame.draw.rect(card, th["bar_bg"], bar_rect, border_radius=4)
            bx = pad
            total_pct = sum(p for _, p, _ in cults) or 100
            for i, (_, pct, col) in enumerate(cults):
                seg_w = (pad + inner_w - bx) if i == len(cults) - 1 else max(4, int(round(inner_w * pct / total_pct)))
                if seg_w > 0:
                    seg_r = pygame.Rect(bx, y, seg_w, bar_h)
                    pygame.draw.rect(card, col, seg_r, border_radius=3 if len(cults) == 1 else 0)
                    hi_col = _mix(col, (255, 250, 236), 0.25)
                    pygame.draw.rect(card, hi_col, (bx, y + 1, seg_w, 3))
                    if i > 0:
                        pygame.draw.line(card, th["bar_sep"], (bx, y), (bx, y + bar_h - 1), 1)
                    bx += seg_w
            pygame.draw.rect(card, th["bar_bd"], bar_rect, 1, border_radius=4)
            y += bar_h + 9

            col_w = (inner_w - 14) // 2 if len(cults) > 1 else inner_w
            for idx_c, (cname, pct, col) in enumerate(cults):
                ci = idx_c % 2 if len(cults) > 1 else 0
                ri = idx_c // 2 if len(cults) > 1 else idx_c
                lx = pad + ci * (col_w + 14)
                ly = y + ri * 19
                pygame.draw.circle(card, col, (lx + 5, ly + 7), 4)
                pygame.draw.circle(card, th["bar_bd"], (lx + 5, ly + 7), 4, 1)
                pct_s = f_stat.render(f"{pct}%", True, th["pct_txt"])
                card.blit(pct_s, (lx + col_w - pct_s.get_width(), ly))
                max_nw = col_w - pct_s.get_width() - 18
                disp_n = cname
                while len(disp_n) > 6 and f_tiny.size(disp_n)[0] > max_nw:
                    disp_n = disp_n[:-2] + "…"
                card.blit(f_tiny.render(disp_n, True, th["chip_txt"]), (lx + 14, ly + 1))
            y += cult_rows * 19 + 8

        # --- Sektion 4: Landschaft & Gebiets-Metriken ---
        pygame.draw.line(card, th["divider"], (pad, y - 4), (card_w - pad, y - 4), 1)
        card.blit(f_lbl.render(tr(LANG, "detail_terrain"), True, th["dim"]), (pad, y))
        y += 16

        tx = pad
        for tname, tpct in terrains:
            chip_txt = f"{tname} {tpct}%"
            cs = f_tiny.render(chip_txt, True, th["chip_txt"])
            cr = pygame.Rect(tx, y, cs.get_width() + 12, 18)
            if cr.right <= card_w - pad:
                pygame.draw.rect(card, th["chip_bg"], cr, border_radius=4)
                pygame.draw.rect(card, th["chip_border"], cr, 1, border_radius=4)
                card.blit(cs, (cr.x + 6, cr.y + 2))
                tx = cr.right + 6
        y += 24

        s_p = f_stat.render(p_txt, True, th["sub"])
        s_s = f_stat.render(s_txt, True, th["sub"])
        card.blit(s_p, (pad, y))
        sep_x = pad + s_p.get_width() + 12
        pygame.draw.line(card, th["divider"], (sep_x, y + 2), (sep_x, y + 14), 1)
        card.blit(s_s, (sep_x + 12, y))
        y += 22

        # --- Sektion 5: Reisebezug (Fußband mit farbigen Gefährten-Punkten) ---
        if fell_items:
            y += 4
            foot_h = h - y - 5
            foot_r = pygame.Rect(6, y, card_w - 12, foot_h)
            pygame.draw.rect(card, th["foot_bg"], foot_r, border_radius=5)
            pygame.draw.line(card, th["inner_rule"], (pad, y), (card_w - pad, y), 1)
            fy = y + 5
            card.blit(f_lbl.render(tr(LANG, "detail_fellowship").upper(), True, th["foot_hdr"]), (pad, fy))
            fy += 15
            fx = pad
            for fname, fcol in fell_items:
                fs = f_tiny.render(fname, True, th["foot_txt"])
                need_w = 14 + fs.get_width() + 12
                if fx + need_w > card_w - pad and fx > pad:
                    fx = pad
                    fy += 16
                pygame.draw.circle(card, fcol, (fx + 4, fy + 6), 4)
                pygame.draw.circle(card, th["bar_bd"], (fx + 4, fy + 6), 4, 1)
                card.blit(fs, (fx + 12, fy))
                fx += need_w

        card = _convert_ui(card)
        if len(_REGION_CARD_CACHE) >= 24:
            _REGION_CARD_CACHE.clear()
        _REGION_CARD_CACHE[c_key] = card

    surf.blit(card, card_rect.topleft)

    # Schließen-Siegel (×) dynamisch über den gecachten Kartenkörper zeichnen (sofortige Hover-Reaktion)
    c_hov = _DETAIL_CLOSE_RECT.collidepoint(mouse)
    pygame.draw.rect(surf, th["close_hov"] if c_hov else th["close_bg"], _DETAIL_CLOSE_RECT, border_radius=5)
    pygame.draw.rect(surf, th["close_bd"], _DETAIL_CLOSE_RECT, 1, border_radius=5)
    cx, cy = _DETAIL_CLOSE_RECT.center
    pygame.draw.line(surf, th["close_fg"], (cx - 4, cy - 4), (cx + 4, cy + 4), 2)
    pygame.draw.line(surf, th["close_fg"], (cx + 4, cy - 4), (cx - 4, cy + 4), 2)


# --------------------------------------------------------------------------- HUD panel
def _draw_ornate_divider(surf, x0, x1, y):
    """Zeichnet eine edle bronze-goldene Trennlinie mit zentraler Gold-Raute."""
    pygame.draw.line(surf, (122, 98, 60), (x0, y), (x1, y), 1)
    mx = (x0 + x1) // 2
    pygame.draw.polygon(surf, GOLD, [(mx, y - 3), (mx + 4, y), (mx, y + 3), (mx - 4, y)])


def _draw_folio_rule(surf, x0, x1, y, subtle=False):
    """Symmetrische Buch-/Atlas-Haarlinie mit kleiner Raute und feinen Endpunkten."""
    line_col = (68, 56, 40) if subtle else (106, 86, 54)
    gem_col = (158, 130, 74) if subtle else GOLD
    pygame.draw.line(surf, line_col, (x0, y), (x1, y), 1)
    mx = (x0 + x1) // 2
    r = 2 if subtle else 3
    pygame.draw.polygon(surf, gem_col, [(mx, y - r), (mx + r + 1, y), (mx, y + r), (mx - r - 1, y)])
    pygame.draw.circle(surf, line_col, (x0, y), 1)
    pygame.draw.circle(surf, line_col, (x1, y), 1)


def _draw_manuscript_plaque(surf_target, rect, border_alpha=215):
    """Symmetrische Obsidian-Plakette mit doppeltem Gravur-Rahmen und zarten Eckpunkten."""
    pygame.draw.rect(surf_target, (23, 21, 28, 246), rect, border_radius=4)
    pygame.draw.rect(surf_target, (*GOLD, border_alpha), rect, 1, border_radius=4)
    inner = rect.inflate(-6, -6)
    if inner.width > 8 and inner.height > 8:
        pygame.draw.rect(surf_target, (88, 72, 48, border_alpha), inner, 1, border_radius=3)
    for cx, cy in (
        (rect.left + 4, rect.top + 4),
        (rect.right - 5, rect.top + 4),
        (rect.left + 4, rect.bottom - 5),
        (rect.right - 5, rect.bottom - 5),
    ):
        pygame.draw.circle(surf_target, (*GOLD, border_alpha), (cx, cy), 1)


def _draw_sidebar_tooltip(surf, fonts, mouse, day):
    """Zeigt bei Hover über einem Weiteren Weg oder gekürzter Gefallenen-Notiz den Volltext links neben der Leiste."""
    if not SIDEBAR_OPEN or MAP_W < 180 or MAP_H < 120:
        return
    tip_title = None
    tip_body = ""
    tip_accent = GOLD

    if HOVER_OTHER_PATH is not None and OTHER_PATHS is not None:
        entry = next((e for e in OTHER_PATHS.paths if e["id"] == HOVER_OTHER_PATH), None)
        if entry is not None:
            tip_title = OTHER_PATHS.path_label(entry, day, LANG)
            tip_body = entry["note"].get(LANG) or entry["note"].get("de", "")
            tip_accent = OTHER_PATHS.path_color(entry, day)
            row_hit = next((r for r, pid in OTHER_PATH_ROWS if pid == HOVER_OTHER_PATH), None)
            if row_hit is not None:
                mouse = (mouse[0], row_hit.centery)

    if tip_title is None:
        for row_f, fname, full_note, clipped in FALLEN_ROWS:
            if clipped and row_f.collidepoint(mouse):
                tip_title = fname
                tip_body = full_note
                tip_accent = GOLD
                break

    if tip_title is None:
        return

    pad = 13
    max_w = min(320, max(180, MAP_W - 24))
    inner_w = max_w - 2 * pad
    title_lines = wrap_text(tip_title, fonts["panel_med"], inner_w - 14) or [tip_title]
    body_lines = wrap_text(tip_body, fonts["panel_sm"], inner_w) if tip_body else []
    widths = [fonts["panel_med"].size(ln)[0] + 14 for ln in title_lines]
    widths.extend(fonts["panel_sm"].size(ln)[0] for ln in body_lines)
    w = min(max_w, max(widths or [120]) + 2 * pad)
    lh_t = fonts["panel_med"].get_height() + 2
    lh_b = fonts["panel_sm"].get_height() + 2
    h = pad * 2 + len(title_lines) * lh_t + (8 + len(body_lines) * lh_b if body_lines else 0)
    h = min(h, max(48, MAP_H - 24))

    tx = max(12, MAP_W - w - 12)
    ty = max(54, min(MAP_H - h - 12, int(mouse[1]) - h // 2))

    card = pygame.Surface((w, h), pygame.SRCALPHA)
    _draw_manuscript_plaque(card, card.get_rect())

    cy = pad
    # Kleine farbige Raute direkt neben der Überschrift statt Seitenbalken
    dc = (pad + 4, cy + fonts["panel_med"].get_height() // 2)
    pygame.draw.polygon(card, tip_accent, [(dc[0], dc[1] - 4), (dc[0] + 4, dc[1]), (dc[0], dc[1] + 4), (dc[0] - 4, dc[1])])
    for idx_t, ln in enumerate(title_lines):
        card.blit(fonts["panel_med"].render(ln, True, GOLD), (pad + (12 if idx_t == 0 else 0), cy))
        cy += lh_t
    if body_lines:
        _draw_folio_rule(card, pad, w - pad, cy + 3, subtle=True)
        cy += 8
        for ln in body_lines:
            if cy + lh_b > h - pad + 4:
                break
            card.blit(fonts["panel_sm"].render(ln, True, HUD_TEXT), (pad, cy))
            cy += lh_b
    surf.blit(card, (tx, ty))


# --------------------------------------------------------------------------- Follow-Along Camera
_AUTO_EVENT_FOCUS = {
    12: "Pippin",                      # Fangorn & Treebeard (bis Tag 160.2, danach Aragorn -> Gandalf)
    13: "Aragorn, Legolas & Gimli",    # Edoras
    14: "Frodo & Sam",                 # Dead Marshes
    15: "Aragorn, Legolas & Gimli",    # Battle of Helm's Deep
    16: "Aragorn, Legolas & Gimli",    # Reunion at Isengard
    17: "Frodo & Sam",                 # At the Black Gate
    18: "Frodo & Sam",                 # Ithilien & Faramir
    19: "Gandalf the White",           # Gandalf & Pippin in Minas Tirith
    20: "Frodo & Sam",                 # Cirith Ungol
    21: "Aragorn, Legolas & Gimli",    # Battle of the Pelennor Fields
    22: "Frodo & Sam",                 # The Ring is destroyed
    23: "Aragorn, Legolas & Gimli",    # The Coronation
}


def _follow_target_list():
    lst = ["auto"] + [t["name"] for t in TRACKS]
    if OTHER_PATHS is not None:
        lst.extend(f"other:{p['id']}" for p in OTHER_PATHS.paths)
    return lst


def _set_follow(active, target=None, auto_zoom=True):
    global FOLLOW_ACTIVE, FOLLOW_TARGET, FOLLOW_AUTO_ZOOM
    if target is not None:
        FOLLOW_TARGET = target
    FOLLOW_ACTIVE = bool(active)
    if FOLLOW_ACTIVE and auto_zoom and MAP_MODE == "eigene" and ZOOM < 1.55:
        FOLLOW_AUTO_ZOOM = min(ZOOM_MAX, 2.0)
    elif not FOLLOW_ACTIVE:
        FOLLOW_AUTO_ZOOM = None


def _cycle_follow_target(delta):
    lst = _follow_target_list()
    if not lst:
        return
    try:
        idx = lst.index(FOLLOW_TARGET)
    except ValueError:
        idx = 0
    nxt = lst[(idx + delta) % len(lst)]
    _set_follow(True, target=nxt, auto_zoom=(not FOLLOW_ACTIVE))


def _resolve_follow_pos_and_info(day, minute):
    """Liefert (norm_xy, short_label, dot_color, active_track_name_or_none) für Follow-Along."""
    tgt = FOLLOW_TARGET
    if tgt == "auto":
        if minute < float(EVENTS[0][1]) - 0.5:
            if OTHER_PATHS is not None and minute >= 18.0:
                entry = next((p for p in OTHER_PATHS.paths if p["id"] == "black_riders"), None)
                if entry is not None:
                    ed = OTHER_PATHS.effective_day(entry, day, minute=minute)
                    pos = OTHER_PATHS._pos_at_day("black_riders", ed)
                    if pos is not None:
                        return pos, OTHER_PATHS.path_label(entry, day, LANG), OTHER_PATHS.path_color(entry, day), None
            return LOCATIONS["Hobbiton"], tr_location(LANG, "Hobbiton"), GOLD, None
        if day < 156.0:
            tr_obj = TRACKS[0]
            return track_position(tr_obj, day), tr_track_name(LANG, track_label(tr_obj, day)), tr_obj["color"], tr_obj["name"]
        ev_idx, _ = current_event_with_idx(minute)
        tname = _AUTO_EVENT_FOCUS.get(ev_idx, "Frodo & Sam")
        if ev_idx == 12 and day >= 160.0:
            tname = "Aragorn, Legolas & Gimli"
        tr_obj = next((t for t in TRACKS if t["name"] == tname), TRACKS[1])
        return track_position(tr_obj, day), tr_track_name(LANG, track_label(tr_obj, day)), tr_obj["color"], tr_obj["name"]

    if tgt.startswith("other:") and OTHER_PATHS is not None:
        pid = tgt[6:]
        entry = next((p for p in OTHER_PATHS.paths if p["id"] == pid), None)
        if entry is not None:
            ed = OTHER_PATHS.effective_day(entry, day, minute=minute)
            kfs = entry["keyframes"]
            pos = OTHER_PATHS._pos_at_day(pid, ed)
            if pos is None and kfs:
                pos = (kfs[0][1], kfs[0][2]) if ed < kfs[0][0] else (kfs[-1][1], kfs[-1][2])
            return pos, OTHER_PATHS.path_label(entry, day, LANG), OTHER_PATHS.path_color(entry, day), None

    tr_obj = next((t for t in TRACKS if t["name"] == tgt), None)
    if tr_obj is not None:
        if day < tr_obj["keyframes"][0][0]:
            if tr_obj.get("before") == "with Pippin":
                pip = next((t for t in TRACKS if t["name"] == "Pippin"), None)
                if pip is not None and day >= pip["keyframes"][0][0]:
                    return track_position(pip, day), tr_track_name(LANG, track_label(tr_obj, day)), tr_obj["color"], tr_obj["name"]
            if tr_obj["name"] != "Gandalf the White" and day < 156.0:
                return track_position(TRACKS[0], day), tr_track_name(LANG, track_label(tr_obj, day)), tr_obj["color"], tr_obj["name"]
        return track_position(tr_obj, day), tr_track_name(LANG, track_label(tr_obj, day)), tr_obj["color"], tr_obj["name"]

    return LOCATIONS["Hobbiton"], tr(LANG, "follow_auto"), GOLD, None


def _update_follow_camera(dt, day, minute, jumped=False):
    global CAM_X, CAM_Y, ZOOM, FOLLOW_AUTO_ZOOM
    if not FOLLOW_ACTIVE:
        return
    pos, _, _, _ = _resolve_follow_pos_and_info(day, minute)
    if pos is None:
        return
    tx = pos[0] * BASE_W
    ty = pos[1] * BASE_H
    dt_c = min(max(dt, 0.001), 0.08)
    k = 1.0 - math.exp(-dt_c * (12.0 if jumped else 5.8))
    if FOLLOW_AUTO_ZOOM is not None:
        z_diff = FOLLOW_AUTO_ZOOM - ZOOM
        if abs(z_diff) < 0.015:
            ZOOM = max(ZOOM_MIN, min(ZOOM_MAX, FOLLOW_AUTO_ZOOM))
            FOLLOW_AUTO_ZOOM = None
        else:
            ZOOM = max(ZOOM_MIN, min(ZOOM_MAX, ZOOM + z_diff * (1.0 - math.exp(-dt_c * 5.2))))
    CAM_X += (tx - CAM_X) * k
    CAM_Y += (ty - CAM_Y) * k
    clamp_camera()


def draw_panel(surf, fonts, minute, day, playing, mouse=None):
    global _FOLLOW_TOGGLE_RECT, _FOLLOW_PREV_RECT, _FOLLOW_NEXT_RECT
    if not SIDEBAR_OPEN:
        LEGEND_ROWS.clear()
        OTHER_PATH_ROWS.clear()
        FALLEN_ROWS.clear()
        _FOLLOW_TOGGLE_RECT = None
        _FOLLOW_PREV_RECT = None
        _FOLLOW_NEXT_RECT = None
        return
    if mouse is None:
        mouse = _current_mouse_pos()
    px = MAP_W
    pygame.draw.rect(surf, (23, 21, 27), (px, 0, PANEL_W, MAP_H))
    # Edle Doppel-Goldleiste + zarte Innenschattierung links
    pygame.draw.rect(surf, GOLD, (px, 0, 1, MAP_H))
    pygame.draw.rect(surf, (52, 42, 30), (px + 1, 0, 1, MAP_H))
    pygame.draw.rect(surf, (116, 92, 54), (px + 2, 0, 1, MAP_H))
    pygame.draw.rect(surf, (14, 12, 17), (px + 3, 0, 1, MAP_H))
    pygame.draw.rect(surf, (18, 16, 22), (px + 4, 0, 1, MAP_H))
    pygame.draw.rect(surf, (21, 19, 25), (px + 5, 0, 1, MAP_H))

    ev_idx, ev = current_event_with_idx(minute)
    date, film_disp, title, text = tr_event(LANG, ev_idx, ev)
    if minute < float(EVENTS[0][1]) - 0.5:
        date = tr(LANG, "prologue_date")
        title = tr(LANG, "prologue_title")
        text = tr(LANG, "prologue_text")
        idx_txt = f"0 / {len(EVENTS)}"
    else:
        date = day_to_ta_date_str(day, LANG)
        idx_txt = f"{ev_idx + 1} / {len(EVENTS)}"
    film_en = ev[3]
    _, _, tif, rt = split_minute(minute)
    fc = FILM_COLORS.get(film_en, HUD_TEXT)
    pad = 18
    inner_w = PANEL_W - 2 * pad
    compact = (OTHER_PATHS is not None and MAP_H < 820)

    # --- Ruhige Buch-/Atlas-Typografie direkt auf dem Folio-Grund (ohne KI-Kacheln) ---
    y = 12 if compact else 15
    _draw_folio_rule(surf, px + pad, px + PANEL_W - pad, y, subtle=True)
    y += 7 if compact else 9

    surf.blit(fonts["panel_lbl"].render(tr(LANG, "date"), True, HUD_DIM), (px + pad, y))
    idx_surf = fonts["panel_lbl"].render(idx_txt, True, (176, 148, 86))
    surf.blit(idx_surf, (px + PANEL_W - pad - idx_surf.get_width(), y))
    y += 16 if compact else 18

    date_surf = fonts["panel_big"].render(date, True, GOLD)
    if date_surf.get_width() > inner_w:
        scaled_h = max(12, int(round(date_surf.get_height() * inner_w / date_surf.get_width())))
        date_surf = pygame.transform.smoothscale(date_surf, (inner_w, scaled_h))
    surf.blit(date_surf, (px + pad, y))
    y += max(27 if compact else 31, date_surf.get_height() + 3)

    tc_txt = f"{fmt_tc(tif)} / {fmt_tc(rt)}"
    tc_surf = fonts["card_lbl"].render(tc_txt, True, HUD_DIM)
    film_max_w = max(120, inner_w - tc_surf.get_width() - 10)
    film_lines = wrap_text(film_disp, fonts["panel_med"], film_max_w) or [film_disp]
    lh_film = 19 if compact else 21
    for i_f, line in enumerate(film_lines):
        surf.blit(fonts["panel_med"].render(line, True, fc), (px + pad, y))
        if i_f == 0:
            surf.blit(tc_surf, (px + PANEL_W - pad - tc_surf.get_width(), y + 4))
        y += lh_film

    # 1-px-gravierte Fortschritts-Haarlinie mit winziger Gold-Raute
    ly = y + 4
    lx0, lx1 = px + pad, px + PANEL_W - pad
    pygame.draw.line(surf, (62, 54, 44), (lx0, ly), (lx1, ly), 1)
    frac = max(0.0, min(1.0, tif / max(1.0, float(rt))))
    mx_prog = int(round(lx0 + (lx1 - lx0) * frac))
    if mx_prog > lx0:
        pygame.draw.line(surf, fc, (lx0, ly), (mx_prog, ly), 1)
    pygame.draw.polygon(surf, GOLD, [(mx_prog, ly - 3), (mx_prog + 3, ly), (mx_prog, ly + 3), (mx_prog - 3, ly)])
    y += 12 if compact else 14

    title_lines = wrap_text(title, fonts["panel_med"], inner_w) or [title]
    body_lines = wrap_text(text, fonts["panel_sm"], inner_w)
    lh_title = 19 if compact else 21
    lh_body = 16 if compact else 18
    for line in title_lines:
        surf.blit(fonts["panel_med"].render(line, True, HUD_TEXT), (px + pad, y))
        y += lh_title
    y += 2
    for line in body_lines:
        surf.blit(fonts["panel_sm"].render(line, True, HUD_DIM), (px + pad, y))
        y += lh_body
    y += 7 if compact else 10

    # Legend: every group's colour + name + aktuelles Gebiet
    has_other = OTHER_PATHS is not None
    show_follow_box = (MAP_H >= 640)
    follow_h = 56 if show_follow_box else 0
    footer_res = 32 + follow_h
    _, follow_sub_lbl, follow_dot_col, active_follow_track = _resolve_follow_pos_and_info(day, minute)
    if has_other:
        n_leg = len(TRACKS) + len(FALLEN)
        other_rows_cnt = (len(OTHER_PATHS.paths) + 1) // 2
        other_row_h = 17 if compact else 18
        other_need = 24 + other_rows_cnt * other_row_h + footer_res
        avail_leg = max(145, (MAP_H - other_need) - (y + 24))
        row_step = max(22, min(30, avail_leg // max(1, n_leg)))
        name_dy = 11 if row_step <= 24 else (13 if row_step <= 27 else 15)
    else:
        other_row_h = 19
        row_step = min(42, max(26, (MAP_H - footer_res - (y + 24)) // max(1, len(TRACKS) + len(FALLEN))))
        name_dy = max(13, min(21, row_step // 2 + 1))
    sub_dy = row_step - name_dy
    seal_r = 6 if (has_other and row_step < 27) else (7 if has_other else 9)
    _draw_folio_rule(surf, px + pad, px + PANEL_W - pad, y); y += 7 if compact else 9
    leg_hdr_col = HUD_DIM if SHOW_FELLOWSHIP else (104, 98, 92)
    surf.blit(fonts["panel_lbl"].render(tr(LANG, "legend"), True, leg_hdr_col), (px + pad, y)); y += 16 if compact else 18
    LEGEND_ROWS.clear()
    for track in TRACKS:
        active = track_active(track, day)
        lit = active and SHOW_FELLOWSHIP
        row = pygame.Rect(px + 12, y - 2, PANEL_W - 24, row_step)
        LEGEND_ROWS.append((row, track["name"]))
        is_hov_tr = (SHOW_FELLOWSHIP and track["name"] == HOVER_TRACK)
        is_fol_tr = (FOLLOW_ACTIVE and (FOLLOW_TARGET == track["name"] or (FOLLOW_TARGET == "auto" and active_follow_track == track["name"])))
        if is_hov_tr or is_fol_tr:
            pygame.draw.rect(surf, (38, 33, 44) if is_hov_tr else (31, 28, 37), row)
            b_col = (146, 118, 68) if is_fol_tr else (108, 88, 56)
            pygame.draw.line(surf, b_col, (row.left, row.top), (row.right, row.top), 1)
            pygame.draw.line(surf, b_col, (row.left, row.bottom - 1), (row.right, row.bottom - 1), 1)
        col = track["color"] if lit else (74, 70, 66)
        seal_c = (px + pad + 7, y + 8)
        legend_seal(surf, seal_c, col, track.get("icon", "star"), r=seal_r)
        if is_hov_tr or is_fol_tr:
            pygame.draw.circle(surf, GOLD, seal_c, seal_r + 3, 1)
        if is_fol_tr:
            # Dezenter goldener Zielpunkt rechts neben dem Namen
            fx_i = px + PANEL_W - pad - 5
            fy_i = y + 6
            pygame.draw.circle(surf, GOLD, (fx_i, fy_i), 4, 1)
            pygame.draw.circle(surf, (106, 196, 118), (fx_i, fy_i), 2)
        name_col = HUD_TEXT if lit else (104, 98, 92)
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
        max_sub_w = PANEL_W - 2 * pad - 24
        while len(sub) > 10 and fonts["panel_sm"].size(sub)[0] > max_sub_w:
            sub = sub[:-2] + "…"
        surf.blit(fonts["panel_sm"].render(sub, True, sub_col), (px + pad + 22, y)); y += sub_dy

    # Fallen characters (e.g. Boromir): one compact line each
    FALLEN_ROWS.clear()
    for f in FALLEN:
        fallen = day >= f["day"]
        lit_f = fallen and SHOW_FELLOWSHIP
        row_f = pygame.Rect(px + 12, y - 2, PANEL_W - 24, row_step)
        cx, cy = px + pad + 7, y + 8
        fname, fnote, fwith = tr_fallen(LANG, f)
        if fallen:
            rr_f = 9 if has_other else 11
            pygame.draw.circle(surf, (40, 38, 46), (cx, cy), rr_f)
            pygame.draw.circle(surf, (170, 175, 188) if lit_f else (96, 92, 88), (cx, cy), rr_f, 1)
            if lit_f:
                draw_symbol(surf, cx, cy, f["color"], f.get("symbol", "horn"), scale=0.80 if has_other else 0.95)
            note = fnote
            name_col, note_col = (HUD_TEXT, HUD_DIM) if lit_f else ((104, 98, 92), (90, 86, 82))
        else:
            pygame.draw.circle(surf, (74, 70, 66), (cx, cy), 4 if has_other else 5)
            note = fwith
            name_col, note_col = (104, 98, 92), (90, 86, 82)
        f_name = fonts["panel_sm"] if has_other else fonts["panel_med"]
        surf.blit(f_name.render(fname, True, name_col), (px + pad + 22, y)); y += name_dy
        max_sub_w = PANEL_W - 2 * pad - 24
        full_note = note
        note_clipped = False
        while len(note) > 10 and fonts["panel_sm"].size(note)[0] > max_sub_w:
            note = note[:-2] + "…"
            note_clipped = True
        FALLEN_ROWS.append((row_f, fname, full_note, note_clipped))
        surf.blit(fonts["panel_sm"].render(note, True, note_col), (px + pad + 22, y)); y += sub_dy

    # Paket D.1: Weitere Wege als luftiger 2-Spalten-Buchindex ohne Kachel-Rahmen
    OTHER_PATH_ROWS.clear()
    if OTHER_PATHS is not None and y + 36 < MAP_H - footer_res:
        y += 3
        _draw_folio_rule(surf, px + pad, px + PANEL_W - pad, y); y += 7
        hdr_col = HUD_DIM if SHOW_OTHER_PATHS else (104, 98, 92)
        surf.blit(fonts["panel_lbl"].render(tr(LANG, "other_paths_legend"), True, hdr_col), (px + pad, y)); y += 14 if compact else 15
        col_w = (PANEL_W - 2 * pad - 6) // 2
        row_h = other_row_h
        for idx_p, entry in enumerate(OTHER_PATHS.paths):
            col_i = idx_p % 2
            row_i = idx_p // 2
            ry = y + row_i * row_h
            if ry + 15 >= MAP_H - footer_res + 2:
                break
            rx = px + pad + col_i * (col_w + 6)
            pid = entry["id"]
            on = SHOW_OTHER_PATHS and OTHER_PATHS.is_enabled(pid)
            active_p = OTHER_PATHS.path_active(entry, day, minute=minute)
            row = pygame.Rect(rx - 2, ry - 1, col_w + 2, row_h - 1)
            OTHER_PATH_ROWS.append((row, pid))
            col = OTHER_PATHS.path_color(entry, day) if (on and active_p) else (88, 82, 76)
            is_hov = (pid == HOVER_OTHER_PATH)
            if is_hov:
                pygame.draw.rect(surf, (34, 30, 41), row)
                pygame.draw.line(surf, (96, 78, 48), (row.left, row.bottom - 1), (row.right, row.bottom - 1), 1)
            dc_x, dc_y = rx + 5, row.centery
            diamond_pts = [(dc_x, dc_y - 3), (dc_x + 3, dc_y), (dc_x, dc_y + 3), (dc_x - 3, dc_y)]
            if on:
                pygame.draw.polygon(surf, GOLD, diamond_pts)
            else:
                pygame.draw.polygon(surf, (92, 86, 80), diamond_pts, 1)
            sp = OTHER_PATHS.get_seal_surface(col, entry["icon"], radius=5, faded=(not on or not active_p))
            surf.blit(sp, (rx + 17 - sp.get_width() // 2, row.centery - sp.get_height() // 2))
            lbl = OTHER_PATHS.path_label(entry, day, LANG)
            max_tw = col_w - 26
            while len(lbl) > 6 and fonts["panel_sm"].size(lbl)[0] > max_tw:
                lbl = lbl[:-2] + "…"
            tcol = (HUD_TEXT if (is_hov or (on and active_p)) else HUD_DIM) if on else (96, 90, 84)
            surf.blit(fonts["panel_sm"].render(lbl, True, tcol), (rx + 26, row.y + (row.height - fonts["panel_sm"].get_height()) // 2))

    # --- Follow-Along-Steuerung im unteren Bereich der Seitenleiste ---
    _FOLLOW_TOGGLE_RECT = None
    _FOLLOW_PREV_RECT = None
    _FOLLOW_NEXT_RECT = None
    if show_follow_box:
        fy_top = MAP_H - 30 - follow_h + 2
        _draw_folio_rule(surf, px + pad, px + PANEL_W - pad, fy_top, subtle=True)
        ry1 = fy_top + 7
        lbl_f = fonts["panel_lbl"].render(tr(LANG, "follow_lbl"), True, GOLD if FOLLOW_ACTIVE else HUD_DIM)
        surf.blit(lbl_f, (px + pad, ry1))

        # AN / AUS Umschalter rechts neben der Überschrift
        st_txt = tr(LANG, "follow_on") if FOLLOW_ACTIVE else tr(LANG, "follow_off")
        st_s = fonts["tiny"].render(st_txt, True, (242, 232, 206) if FOLLOW_ACTIVE else HUD_DIM)
        tw_btn = max(44, st_s.get_width() + 20)
        tog_r = pygame.Rect(px + PANEL_W - pad - tw_btn, ry1 - 2, tw_btn, 18)
        _FOLLOW_TOGGLE_RECT = tog_r
        tog_hov = tog_r.collidepoint(mouse)
        tog_bg = (52, 44, 34) if FOLLOW_ACTIVE else ((38, 35, 44) if tog_hov else (30, 27, 36))
        tog_bd = GOLD if (FOLLOW_ACTIVE or tog_hov) else (92, 82, 68)
        pygame.draw.rect(surf, tog_bg, tog_r, border_radius=4)
        pygame.draw.rect(surf, tog_bd, tog_r, 1, border_radius=4)
        pygame.draw.circle(surf, (106, 196, 118) if FOLLOW_ACTIVE else (106, 98, 90), (tog_r.left + 8, tog_r.centery), 3)
        surf.blit(st_s, (tog_r.left + 15, tog_r.centery - st_s.get_height() // 2))

        # Ziel-Auswahlzeile (< | Zielpunkt + Name | >)
        ry2 = ry1 + 21
        bar_h_f = 22
        prev_r = pygame.Rect(px + pad, ry2, 22, bar_h_f)
        next_r = pygame.Rect(px + PANEL_W - pad - 22, ry2, 22, bar_h_f)
        mid_r = pygame.Rect(prev_r.right + 4, ry2, max(40, next_r.left - prev_r.right - 8), bar_h_f)
        _FOLLOW_PREV_RECT = prev_r
        _FOLLOW_NEXT_RECT = next_r
        for br_r, dir_s in ((prev_r, -1), (next_r, 1)):
            bh = br_r.collidepoint(mouse)
            pygame.draw.rect(surf, (44, 39, 50) if bh else (30, 27, 36), br_r, border_radius=4)
            pygame.draw.rect(surf, GOLD if bh else (84, 74, 58), br_r, 1, border_radius=4)
            cx_b, cy_b = br_r.center
            ch_c = GOLD if bh else (192, 178, 152)
            pts_c = [(cx_b + 2, cy_b - 4), (cx_b - 3, cy_b), (cx_b + 2, cy_b + 4)] if dir_s < 0 else [(cx_b - 2, cy_b - 4), (cx_b + 3, cy_b), (cx_b - 2, cy_b + 4)]
            pygame.draw.lines(surf, ch_c, False, pts_c, 2)

        pygame.draw.rect(surf, (34, 30, 40) if FOLLOW_ACTIVE else (27, 24, 32), mid_r, border_radius=4)
        pygame.draw.rect(surf, (132, 108, 66) if FOLLOW_ACTIVE else (66, 58, 48), mid_r, 1, border_radius=4)
        if FOLLOW_TARGET == "auto":
            t_disp = f"{tr(LANG, 'follow_auto').split(' ')[0]} · {follow_sub_lbl}" if FOLLOW_ACTIVE else tr(LANG, "follow_auto")
        else:
            t_disp = follow_sub_lbl
        max_fw = mid_r.width - 22
        while len(t_disp) > 8 and fonts["panel_sm"].size(t_disp)[0] > max_fw:
            t_disp = t_disp[:-2] + "…"
        pygame.draw.circle(surf, follow_dot_col if FOLLOW_ACTIVE else (112, 102, 88), (mid_r.left + 10, mid_r.centery), 4)
        t_sf = fonts["panel_sm"].render(t_disp, True, HUD_TEXT if FOLLOW_ACTIVE else HUD_DIM)
        surf.blit(t_sf, (mid_r.left + 19, mid_r.centery - t_sf.get_height() // 2))

    # --- Schlichte Buch-Fußzeile (ohne Pill-Kasten) ---
    pygame.draw.line(surf, (56, 48, 38), (px + pad, MAP_H - 30), (px + PANEL_W - pad, MAP_H - 30), 1)
    status = tr(LANG, "playing") if playing else tr(LANG, "paused")
    st_surf = fonts["card_lbl"].render(status, True, GOLD)
    dot_col = (106, 196, 118) if playing else GOLD
    fy = MAP_H - 18
    pygame.draw.polygon(surf, dot_col, [(px + pad + 4, fy - 4), (px + pad + 8, fy), (px + pad + 4, fy + 4), (px + pad, fy)])
    surf.blit(st_surf, (px + pad + 14, fy - st_surf.get_height() // 2))

    hint_surf = fonts["card_lbl"].render(tr(LANG, "sidebar_hint"), True, (116, 110, 102))
    surf.blit(hint_surf, (px + PANEL_W - pad - hint_surf.get_width(), fy - hint_surf.get_height() // 2))
    _draw_sidebar_tooltip(surf, fonts, mouse, day)


# --------------------------------------------------------------------------- Timeline + sliders
_BOTTOM_BAR_GRAD = None
_BOTTOM_BAR_GRAD_KEY = None


def _get_bottom_bar_grad(w, h):
    global _BOTTOM_BAR_GRAD, _BOTTOM_BAR_GRAD_KEY
    key = (w, h)
    if _BOTTOM_BAR_GRAD is not None and _BOTTOM_BAR_GRAD_KEY == key:
        return _BOTTOM_BAR_GRAD
    col_surf = pygame.Surface((1, max(1, h)))
    for y_i in range(max(1, h)):
        t = y_i / float(max(1, h - 1))
        col = (
            int(round(30 - 10 * t)),
            int(round(27 - 9 * t)),
            int(round(36 - 11 * t)),
        )
        col_surf.set_at((0, y_i), col)
    _BOTTOM_BAR_GRAD = pygame.transform.scale(col_surf, (max(1, w), max(1, h)))
    _BOTTOM_BAR_GRAD_KEY = key
    return _BOTTOM_BAR_GRAD


def _bar_split_x():
    return WIN_W - SLIDER_W


def prev_event_btn_rect():
    return pygame.Rect(14, MAP_H + 26, 26, 28)


def play_button_geom():
    return 62, MAP_H + 40, 17                     # cx, cy, radius


def play_button_rect():
    cx, cy, r = play_button_geom()
    return pygame.Rect(cx - r - 4, cy - r - 4, 2 * (r + 4), 2 * (r + 4))


def next_event_btn_rect():
    return pygame.Rect(84, MAP_H + 26, 26, 28)


def timeline_geom():
    return 130, _bar_split_x() - 24, MAP_H + 40    # x0, x1, y (Platz für <, Play, >)


def _step_event_minute(minute, delta):
    if delta < 0:
        prev_ev = EVENTS[0]
        for ev in EVENTS:
            if ev[1] < minute - 0.5:
                prev_ev = ev
            else:
                break
        return float(prev_ev[1])
    for ev in EVENTS:
        if ev[1] > minute + 0.5:
            return float(ev[1])
    return float(EVENTS[-1][1])


def _hovered_timeline_event(mouse):
    if mouse[1] < MAP_H:
        return None
    x0, x1, ty = timeline_geom()
    if x1 <= x0 or abs(mouse[1] - ty) > 16 or mouse[0] < x0 - 12 or mouse[0] > x1 + 12:
        return None
    best = None
    best_dx = 10.5
    for idx, ev in enumerate(EVENTS):
        ex = x0 + (x1 - x0) * ev[1] / TOTAL_RUNTIME
        dx = abs(mouse[0] - ex)
        if dx <= best_dx:
            best_dx = dx
            best = (idx, ev, ex)
    return best


def _draw_stepper_btn(surf, rect, direction, enabled, hovered):
    fill = (58, 52, 68) if (hovered and enabled) else ((38, 34, 46) if enabled else (28, 26, 34))
    border = GOLD if (hovered and enabled) else ((122, 98, 60) if enabled else (66, 60, 56))
    glyph = ((246, 224, 160) if hovered else GOLD) if enabled else (92, 86, 80)
    pygame.draw.rect(surf, fill, rect, border_radius=6)
    pygame.draw.rect(surf, border, rect, 1, border_radius=6)
    cx, cy = rect.centerx, rect.centery
    if direction < 0:
        pts = [(cx + 3, cy - 5), (cx - 3, cy), (cx + 3, cy + 5)]
    else:
        pts = [(cx - 3, cy - 5), (cx + 3, cy), (cx - 3, cy + 5)]
    pygame.draw.lines(surf, glyph, False, pts, 2)


def draw_play_button(surf, playing, mouse=(0, 0)):
    cx, cy, r = play_button_geom()
    hov = play_button_rect().collidepoint(mouse)
    pygame.draw.circle(surf, (18, 16, 22), (cx, cy), r + 2)
    pygame.draw.circle(surf, (68, 60, 76) if hov else (46, 42, 54), (cx, cy), r)
    pygame.draw.circle(surf, (242, 210, 126) if hov else GOLD, (cx, cy), r, 2)
    pygame.draw.circle(surf, (126, 102, 62), (cx, cy), r - 4, 1)
    g_col = (246, 224, 160) if hov else GOLD
    if playing:                                   # running -> Pause icon (||)
        pygame.draw.rect(surf, g_col, (cx - 5, cy - 6, 4, 12), border_radius=1)
        pygame.draw.rect(surf, g_col, (cx + 1, cy - 6, 4, 12), border_radius=1)
    else:                                         # stopped -> Play icon (triangle)
        pygame.draw.polygon(surf, g_col, [(cx - 4, cy - 7), (cx - 4, cy + 7), (cx + 8, cy)])


def speed_geom():
    sx = _bar_split_x()
    return sx + 24, WIN_W - 24, MAP_H + 34        # x0, x1, y


def zoom_geom():
    sx = _bar_split_x()
    return sx + 24, WIN_W - 24, MAP_H + 78        # x0, x1, y


def timeline_hit_rect():
    return pygame.Rect(118, MAP_H, max(1, _bar_split_x() - 118), BAR_H)


def slider_hit_rect():
    return pygame.Rect(_bar_split_x(), MAP_H, SLIDER_W, BAR_H)


def _draw_slider(surf, fonts, geom, label, value_text, pos, mouse=(0, 0)):
    sx0, sx1, sy = geom
    surf.blit(fonts["panel_lbl"].render(label, True, HUD_DIM), (sx0, sy - 23))
    val = fonts["card_stat"].render(value_text, True, GOLD)
    chip_w = val.get_width() + 12
    chip_rect = pygame.Rect(sx1 - chip_w, sy - 26, chip_w, 18)
    pygame.draw.rect(surf, (36, 32, 44), chip_rect, border_radius=4)
    pygame.draw.rect(surf, (118, 94, 54), chip_rect, 1, border_radius=4)
    surf.blit(val, (chip_rect.x + 6, chip_rect.y + 2))

    track_rect = pygame.Rect(sx0, sy - 2, max(2, sx1 - sx0), 5)
    pygame.draw.rect(surf, (16, 14, 20), track_rect, border_radius=3)
    pygame.draw.rect(surf, (62, 56, 52), track_rect, 1, border_radius=3)

    kx = int(round(sx0 + (sx1 - sx0) * pos))
    if kx > sx0 + 1:
        fill_rect = pygame.Rect(sx0, sy - 2, max(2, kx - sx0), 5)
        pygame.draw.rect(surf, (192, 156, 82), fill_rect, border_radius=3)

    hov = (abs(mouse[0] - kx) <= 12 and abs(mouse[1] - sy) <= 12)
    r_outer = 10 if hov else 9
    pygame.draw.circle(surf, (24, 18, 14), (kx, sy), r_outer)
    pygame.draw.circle(surf, (232, 198, 114) if hov else GOLD, (kx, sy), r_outer - 2)
    pygame.draw.circle(surf, (44, 36, 30), (kx, sy), r_outer - 4)
    pygame.draw.circle(surf, (248, 232, 178), (kx, sy), 2)


def _draw_timeline_event_tooltip(surf, fonts, ev_idx, ev, anchor_x):
    date, film_disp, title, _ = tr_event(LANG, ev_idx, ev)
    fc = FILM_COLORS.get(ev[3], GOLD)
    hdr_txt = f"{tr(LANG, 'event_counter').format(i=ev_idx + 1, n=len(EVENTS))} · {date}"
    s_hdr = fonts["card_lbl"].render(hdr_txt, True, GOLD)
    s_title = fonts["panel_med"].render(title, True, HUD_TEXT)
    s_film = fonts["panel_sm"].render(film_disp, True, fc)

    pad = 12
    w = max(188, min(360, max(s_hdr.get_width() + 12, s_title.get_width(), s_film.get_width()) + pad * 2))
    h = pad * 2 + s_hdr.get_height() + s_title.get_height() + s_film.get_height() + 8
    max_right = max(w + 12, _bar_split_x() - 12)
    tx = int(round(max(12, min(max_right - w, anchor_x - w * 0.5))))
    ty = MAP_H - h - 10

    card = pygame.Surface((w, h), pygame.SRCALPHA)
    _draw_manuscript_plaque(card, card.get_rect())

    cy = pad
    dc = (pad + 4, cy + s_hdr.get_height() // 2)
    pygame.draw.polygon(card, fc, [(dc[0], dc[1] - 3), (dc[0] + 3, dc[1]), (dc[0], dc[1] + 3), (dc[0] - 3, dc[1])])
    card.blit(s_hdr, (pad + 12, cy)); cy += s_hdr.get_height() + 3
    card.blit(s_title, (pad, cy)); cy += s_title.get_height() + 3
    card.blit(s_film, (pad, cy))
    surf.blit(card, (tx, ty))

    px_tip = int(round(max(tx + 12, min(tx + w - 12, anchor_x))))
    tri = [(px_tip - 6, ty + h - 1), (px_tip + 6, ty + h - 1), (px_tip, ty + h + 6)]
    pygame.draw.polygon(surf, (23, 21, 28), tri)
    pygame.draw.lines(surf, GOLD, False, [tri[0], tri[2], tri[1]], 1)


def draw_bottom_bar(surf, fonts, minute, speed, zoom, playing, mouse=(0, 0)):
    sx = _bar_split_x()
    surf.blit(_get_bottom_bar_grad(WIN_W, BAR_H), (0, MAP_H))
    pygame.draw.line(surf, GOLD, (0, MAP_H), (WIN_W, MAP_H), 1)
    pygame.draw.line(surf, (14, 12, 16), (0, MAP_H + 1), (WIN_W, MAP_H + 1), 1)
    pygame.draw.line(surf, (82, 68, 48), (sx, MAP_H + 6), (sx, MAP_H + BAR_H - 6), 1)

    # --- Transport-Gruppe (< | Play/Pause | >) -------------------------------
    pr_prev = prev_event_btn_rect()
    pr_next = next_event_btn_rect()
    can_prev = minute > float(EVENTS[0][1]) + 0.5
    can_next = minute < float(EVENTS[-1][1]) - 0.5
    _draw_stepper_btn(surf, pr_prev, -1, can_prev, pr_prev.collidepoint(mouse))
    draw_play_button(surf, playing, mouse)
    _draw_stepper_btn(surf, pr_next, 1, can_next, pr_next.collidepoint(mouse))

    # --- Zeitleiste -----------------------------------------------------------
    x0, x1, ty = timeline_geom()
    trough = pygame.Rect(x0, ty - 3, max(2, x1 - x0), 6)
    pygame.draw.rect(surf, (16, 14, 20), trough, border_radius=3)
    pygame.draw.rect(surf, (62, 56, 52), trough, 1, border_radius=3)

    hx = x0 + (x1 - x0) * minute / TOTAL_RUNTIME
    cur_film_en, _, _, _ = split_minute(minute)
    off = 0
    for name, short, rt in FILMS:
        bx0 = x0 + (x1 - x0) * off / TOTAL_RUNTIME
        bx1 = x0 + (x1 - x0) * (off + rt) / TOTAL_RUNTIME
        fc = FILM_COLORS[name]
        dim_fc = (int(fc[0] * 0.44), int(fc[1] * 0.44), int(fc[2] * 0.44))
        seg_w = max(1, int(round(bx1 - bx0)))
        pygame.draw.rect(surf, dim_fc, pygame.Rect(int(round(bx0)), ty - 2, seg_w, 4), border_radius=2)
        if hx > bx0:
            act_x1 = min(bx1, hx)
            act_w = max(1, int(round(act_x1 - bx0)))
            pygame.draw.rect(surf, fc, pygame.Rect(int(round(bx0)), ty - 2, act_w, 4), border_radius=2)
        if off > 0:
            bx_sep = int(round(bx0))
            pygame.draw.line(surf, (92, 82, 68), (bx_sep, ty - 7), (bx_sep, ty + 7), 1)
        _, short_disp = tr_film(LANG, name, short)
        is_cur_film = (name == cur_film_en)
        lbl = fonts["panel_sm"].render(short_disp, True, HUD_TEXT if is_cur_film else HUD_DIM)
        pill_w = lbl.get_width() + 14
        pill_x = int(round((bx0 + bx1) * 0.5 - pill_w * 0.5))
        pill_r = pygame.Rect(pill_x, ty + 11, pill_w, 20)
        pygame.draw.rect(surf, (44, 38, 30) if is_cur_film else (28, 25, 34), pill_r, border_radius=4)
        if is_cur_film:
            pygame.draw.rect(surf, (164, 134, 76), pill_r, 1, border_radius=4)
        surf.blit(lbl, (pill_r.x + 7, pill_r.y + 2))
        off += rt

    cur_ev_idx, _ = current_event_with_idx(minute)
    hov_ev = _hovered_timeline_event(mouse)
    hov_idx = hov_ev[0] if hov_ev is not None else -1
    for i_ev, ev in enumerate(EVENTS):
        ex = int(round(x0 + (x1 - x0) * ev[1] / TOTAL_RUNTIME))
        is_hov = (i_ev == hov_idx)
        is_cur = (i_ev == cur_ev_idx)
        if is_hov:
            pygame.draw.circle(surf, GOLD, (ex, ty), 8, 1)
            pygame.draw.circle(surf, (24, 22, 28), (ex, ty), 6)
            pygame.draw.circle(surf, (246, 220, 148), (ex, ty), 5)
        elif is_cur:
            pygame.draw.circle(surf, (24, 22, 28), (ex, ty), 5)
            pygame.draw.circle(surf, GOLD, (ex, ty), 4)
            pygame.draw.circle(surf, (248, 232, 178), (ex, ty), 1)
        else:
            col = (196, 158, 76) if ev[1] <= minute else (116, 110, 104)
            pygame.draw.circle(surf, (24, 22, 28), (ex, ty), 4)
            pygame.draw.circle(surf, col, (ex, ty), 3)

    ihx = int(round(hx))
    pygame.draw.line(surf, GOLD, (ihx, ty - 14), (ihx, ty + 14), 2)
    diamond = [(ihx, ty - 6), (ihx + 6, ty), (ihx, ty + 6), (ihx - 6, ty)]
    pygame.draw.polygon(surf, GOLD, diamond)
    pygame.draw.polygon(surf, (46, 34, 20), diamond, 1)
    pygame.draw.polygon(surf, (248, 236, 194), [(ihx, ty - 2), (ihx + 2, ty), (ihx, ty + 2), (ihx - 2, ty)])

    # --- Speed + zoom sliders (right) ---------------------------------------
    _draw_slider(surf, fonts, speed_geom(), tr(LANG, "speed"), fmt_speed(speed), speed_to_pos(speed), mouse=mouse)
    zg = zoom_geom()
    if MAP_MODE == "eigene":
        sx0, sx1, sy = zg
        for tz in (1.0, 1.50, 2.35):
            if ZOOM_MIN < tz < ZOOM_MAX:
                tx = int(round(sx0 + (sx1 - sx0) * zoom_to_pos(tz)))
                pygame.draw.line(surf, (132, 114, 78), (tx, sy - 6), (tx, sy + 6), 1)
    _draw_slider(surf, fonts, zg, tr(LANG, "zoom"), fmt_zoom_label(zoom), zoom_to_pos(zoom), mouse=mouse)

    if hov_ev is not None:
        _draw_timeline_event_tooltip(surf, fonts, hov_ev[0], hov_ev[1], hov_ev[2])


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
            panel_big = pygame.font.Font(uncial_path, 24)
            card_title = pygame.font.Font(uncial_path, 19)
            card_title_sm = pygame.font.Font(uncial_path, 15)
        except pygame.error:
            panel_big = pygame.font.SysFont("Palatino,Georgia,serif", 26, bold=True)
            card_title = pygame.font.SysFont("Palatino,Georgia,serif", 19, bold=True)
            card_title_sm = pygame.font.SysFont("Palatino,Georgia,serif", 16, bold=True)
    else:
        panel_big = pygame.font.SysFont("Palatino,Georgia,serif", 26, bold=True)
        card_title = pygame.font.SysFont("Palatino,Georgia,serif", 19, bold=True)
        card_title_sm = pygame.font.SysFont("Palatino,Georgia,serif", 16, bold=True)
    return {
        "place":         pygame.font.SysFont("Georgia,serif", 15),
        "panel_lbl":     pygame.font.SysFont("Palatino,Georgia,serif", 12, bold=True),
        "panel_big":     panel_big,
        "panel_med":     pygame.font.SysFont("Palatino,Georgia,serif", 17, bold=True),
        "panel_sm":      pygame.font.SysFont("Palatino,Georgia,serif", 14),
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
                    _set_follow(False)
                    reset_view()
                elif event.key == pygame.K_v:
                    _set_follow(not FOLLOW_ACTIVE)
            elif event.type == pygame.MOUSEWHEEL:
                mx, my = _current_mouse_pos()
                if mx < MAP_W and my < MAP_H:
                    FOLLOW_AUTO_ZOOM = None
                    raw_y = getattr(event, "precise_y", 0.0) or event.y
                    if MAP_MODE == "wikimedia":
                        step_y = max(-2.6, min(2.6, float(raw_y)))
                        set_zoom(ZOOM * (1.052 ** step_y), focus=(mx, my))
                    else:
                        step_y = max(-2.2, min(2.2, float(raw_y)))
                        set_zoom(ZOOM * (1.045 ** step_y), focus=(mx, my))
            elif event.type == pygame.MOUSEBUTTONDOWN:
                pos = _mouse_pos(event.pos)
                if event.button == 3:
                    panning = True
                elif event.button == 1 and idx < len(names) and pos[0] < MAP_W and pos[1] < MAP_H:
                    coords[names[idx]] = screen_to_norm(pos[0], pos[1])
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


_SDL2_WIN = None


def _get_sdl2_window():
    """Hält die Referenz auf pygame._sdl2.video.Window dauerhaft, da dessen GC unter pygame 2.6.1 SDL2 korrumpiert."""
    global _SDL2_WIN
    if _SDL2_WIN is not None:
        return _SDL2_WIN
    from pygame._sdl2 import video as _sdl2_video
    _SDL2_WIN = _sdl2_video.Window.from_display_module()
    return _SDL2_WIN


def _is_actually_fullscreen(screen=None):
    """Prüft den tatsächlichen SDL2-/macOS-Vollbildstatus (auch bei grünem macOS-Fensterknopf)."""
    surf = pygame.display.get_surface() or screen
    if surf is not None:
        try:
            if surf.get_flags() & pygame.FULLSCREEN:
                return True
        except (pygame.error, AttributeError):
            pass
    if sys.platform == "darwin" and os.environ.get("SDL_VIDEODRIVER") != "dummy":
        try:
            ww, wh = pygame.display.get_window_size()
            ds = pygame.display.get_desktop_sizes()
            if ds and ww >= ds[0][0] > 0 and wh >= ds[0][1] > 0:
                return True
        except (pygame.error, AttributeError, IndexError):
            pass
        return False
    return bool(FULLSCREEN)


def _toggle_fullscreen(screen):
    """Schaltet ohne Neustart sauber zwischen Fenster- und Vollbildmodus um (macOS SDL2-sicher)."""
    global FULLSCREEN, _WINDOWED_SIZE, _CURSOR_STATE
    was_fs = _is_actually_fullscreen(screen)
    is_mac_live = (sys.platform == "darwin" and os.environ.get("SDL_VIDEODRIVER") != "dummy")
    toggled_via_win = False
    try:
        win = _get_sdl2_window()
        if not was_fs:
            _WINDOWED_SIZE = (WIN_W, WIN_H)
            FULLSCREEN = True
            win.set_fullscreen(True)
        else:
            FULLSCREEN = False
            win.set_windowed()
            if not is_mac_live:
                try:
                    win.size = _WINDOWED_SIZE
                except (pygame.error, AttributeError, TypeError):
                    pass
        toggled_via_win = True
    except (ImportError, AttributeError, pygame.error, ValueError):
        toggled_via_win = False

    if not toggled_via_win:
        try:
            if not was_fs:
                _WINDOWED_SIZE = (WIN_W, WIN_H)
                FULLSCREEN = True
                screen = pygame.display.set_mode((0, 0), pygame.FULLSCREEN | pygame.RESIZABLE)
            else:
                FULLSCREEN = False
                screen = pygame.display.set_mode(_WINDOWED_SIZE, pygame.RESIZABLE)
        except pygame.error:
            try:
                FULLSCREEN = _is_actually_fullscreen(pygame.display.get_surface())
            except pygame.error:
                FULLSCREEN = False

    surf = pygame.display.get_surface()
    if surf is not None:
        screen = surf
    if screen is not None:
        sw, sh = screen.get_size()
        if sw > 0 and sh > 0:
            update_layout(sw, sh)
    _CURSOR_STATE = None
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
    """Schaltet ohne Neustart zyklisch zwischen Papier, Farbe und Nacht um (Taste C)."""
    global MAP_STYLE
    order = [s for s in ("papier", "farbe", "nacht") if s in _TILE_MAPS]
    if len(order) < 2:
        return None
    idx = order.index(MAP_STYLE) if MAP_STYLE in order else 0
    MAP_STYLE = order[(idx + 1) % len(order)]
    return _TILE_MAPS.get(MAP_STYLE)


# --------------------------------------------------------------------------- Main loop
def main():
    global MAP_MODE, MAP_SRC_W, MAP_SRC_H, BASE_H, CAM_X, CAM_Y, _WINDOWED_SIZE, _CURSOR_STATE, _SDL2_WIN
    global LANG, REGION_OV, WAR_BORDERS, MAP_LABELS, CITY_ICONS, MIKRO_DETAILS, FUNDSTUECKE, MAP_ART, MOON_RUNES, ATMOSPHERE, OTHER_PATHS, BATTLES
    global SHOW_WAR_BORDERS, SHOW_MAP_ART, SHOW_ATMOSPHERE, SHOW_FELLOWSHIP, SHOW_OTHER_PATHS, SHOW_BATTLES, SHOW_FUNDSTUECKE
    global LAYERS_MENU_OPEN, SHOW_HELP, SELECTED_REGION, MAP_STYLE, FOLLOW_AUTO_ZOOM
    _SDL2_WIN = None
    for _c in (_SCREEN_CACHE, _FILIGREE_SEALS, _GROUP_ENCLOSURES, _FALLEN_SEALS,
               _WAYPOINT_DOTS, _WAR_PLAQUE_CACHE, _COMPACT_PILL_CACHE, _REGION_CARD_CACHE):
        _c.clear()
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
            nacht_dir = os.path.join(os.path.dirname(map_cfg["tiles_dir"]), "tiles_nacht")
            tm_nacht = TileMap.load(nacht_dir)
            if tm_nacht is not None:
                tm_nacht.BG_COLOR = (18, 25, 32)
                _TILE_MAPS["nacht"] = tm_nacht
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
        from mikro_details import MikroDetails
        from fundstuecke import Fundstuecke
        from kartenschmuck import MapArt
        from mondschrift import MoonRunes
        from atmosphaere import AtmosphereLayer
        from weitere_wege import OtherPathsLayer
        from schlachten import BattlesLayer
        REGION_OV = RegionOverlay.load(map_cfg["import_dir"])
        WAR_BORDERS = WarBorders.load(map_cfg["import_dir"], region_ov=REGION_OV)
        MAP_LABELS = MapLabels.load()
        CITY_ICONS = CityIcons.load()
        MIKRO_DETAILS = MikroDetails.load()
        FUNDSTUECKE = Fundstuecke.load()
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
        MIKRO_DETAILS = None
        FUNDSTUECKE = None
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
    pan_last = None
    pan_moved = False

    resize_events = {pygame.VIDEORESIZE}
    for attr in ("WINDOWRESIZED", "WINDOWSIZECHANGED"):
        ev_id = getattr(pygame, attr, None)
        if ev_id is not None:
            resize_events.add(ev_id)
    focus_gain_events = set()
    for attr in ("WINDOWENTER", "WINDOWFOCUSGAINED", "WINDOWRESTORED"):
        ev_id = getattr(pygame, attr, None)
        if ev_id is not None:
            focus_gain_events.add(ev_id)
    focus_loss_events = set()
    for attr in ("WINDOWLEAVE", "WINDOWFOCUSLOST"):
        ev_id = getattr(pygame, attr, None)
        if ev_id is not None:
            focus_loss_events.add(ev_id)
    ev_focus_lost = getattr(pygame, "WINDOWFOCUSLOST", None)

    is_mac_live = (sys.platform == "darwin" and os.environ.get("SDL_VIDEODRIVER") != "dummy")
    while True:
        dt = clock.tick(60) / 1000.0
        timeline_jumped = False
        # Immer synchron mit tatsächlicher SDL2-Fenstergröße bleiben (verhindert versetzte Klicks auf macOS!)
        cur_surf = pygame.display.get_surface()
        if cur_surf is not None:
            screen = cur_surf
            sw, sh = screen.get_size()
            if sw != WIN_W or sh != WIN_H:
                if is_mac_live:
                    FULLSCREEN = _is_actually_fullscreen(screen)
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
                    if is_mac_live:
                        FULLSCREEN = _is_actually_fullscreen(screen)
                    update_layout(*screen.get_size())
                    if raw is not None:
                        bg = scale_background(raw)
                _CURSOR_STATE = None
            elif event.type in focus_gain_events:
                _CURSOR_STATE = None
            elif event.type in focus_loss_events:
                set_cursor("arrow", force=True)
                _CURSOR_STATE = None
                if ev_focus_lost is not None and event.type == ev_focus_lost:
                    drag = None
                    pan_start = None
                    pan_last = None
                    pan_moved = False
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
                    elif event.key == pygame.K_ESCAPE and _is_actually_fullscreen(screen):
                        screen = _toggle_fullscreen(screen)
                        break
                    else:
                        pygame.quit(); sys.exit()
                elif event.key == pygame.K_SPACE:
                    playing = not playing
                elif event.key == pygame.K_r:
                    minute = 0.0
                    timeline_jumped = True
                elif event.key == pygame.K_0:
                    _set_follow(False)
                    reset_view()
                elif event.key == pygame.K_v:
                    _set_follow(not FOLLOW_ACTIVE)
                elif event.key in (pygame.K_f, pygame.K_F11):
                    screen = _toggle_fullscreen(screen)
                    break
                elif event.key == pygame.K_TAB:
                    _toggle_sidebar()
                elif event.key == pygame.K_l:
                    _toggle_language()
                elif event.key == pygame.K_g:
                    _toggle_layer("fellowship")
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
                elif event.key == pygame.K_d:
                    SHOW_FUNDSTUECKE = not SHOW_FUNDSTUECKE
                elif event.key == pygame.K_h:
                    SHOW_HELP = not SHOW_HELP
                    if SHOW_HELP:
                        LAYERS_MENU_OPEN = False
                elif event.key == pygame.K_c:
                    nxt = _toggle_map_style()
                    if nxt is not None:
                        tile_map = nxt
                elif event.key in (pygame.K_PLUS, pygame.K_EQUALS, pygame.K_KP_PLUS):
                    speed = pos_to_speed(speed_to_pos(speed) + 0.05)
                elif event.key in (pygame.K_MINUS, pygame.K_KP_MINUS):
                    speed = pos_to_speed(speed_to_pos(speed) - 0.05)
                elif event.key == pygame.K_COMMA:
                    playing = False
                    minute = _step_event_minute(minute, -1)
                    timeline_jumped = True
                elif event.key == pygame.K_PERIOD:
                    playing = False
                    minute = _step_event_minute(minute, 1)
                    timeline_jumped = True
            elif event.type == pygame.MOUSEWHEEL:
                mx, my = _current_mouse_pos()
                if mx < MAP_W and my < MAP_H:
                    FOLLOW_AUTO_ZOOM = None
                    raw_y = getattr(event, "precise_y", 0.0) or event.y
                    if MAP_MODE == "wikimedia":
                        step_y = max(-2.6, min(2.6, float(raw_y)))
                        set_zoom(ZOOM * (1.052 ** step_y), focus=(mx, my))
                    else:
                        step_y = max(-2.2, min(2.2, float(raw_y)))
                        set_zoom(ZOOM * (1.045 ** step_y), focus=(mx, my))
            elif event.type == pygame.MOUSEBUTTONDOWN and event.button in (1, 2, 3):
                pos = _mouse_pos(event.pos)
                if event.button in (2, 3):
                    if pos[0] < MAP_W and pos[1] < MAP_H:
                        drag = "pan"
                        pan_start = pos
                        pan_last = pos
                        pan_moved = True
                    continue
                hit_layer_item = None
                if LAYERS_MENU_OPEN:
                    for rr, lid in _LAYER_ITEM_RECTS:
                        if rr.collidepoint(pos):
                            hit_layer_item = lid
                            break
                if hit_layer_item is not None:
                    _toggle_layer(hit_layer_item)
                    drag = None; pan_start = None; pan_last = None; pan_moved = False
                elif layers_btn_rect().collidepoint(pos):
                    SHOW_HELP = False
                    LAYERS_MENU_OPEN = not LAYERS_MENU_OPEN
                    drag = None; pan_start = None; pan_last = None; pan_moved = False
                elif len(_TILE_MAPS) > 1 and style_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = False
                    SHOW_HELP = False
                    nxt = _toggle_map_style()
                    if nxt is not None:
                        tile_map = nxt
                    drag = None; pan_start = None; pan_last = None; pan_moved = False
                elif help_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = False
                    SHOW_HELP = not SHOW_HELP
                    drag = None; pan_start = None; pan_last = None; pan_moved = False
                elif lang_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = False
                    SHOW_HELP = False
                    _toggle_language()
                    drag = None; pan_start = None; pan_last = None; pan_moved = False
                elif sidebar_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = False
                    SHOW_HELP = False
                    _toggle_sidebar()
                    drag = None; pan_start = None; pan_last = None; pan_moved = False
                elif fullscreen_btn_rect().collidepoint(pos):
                    LAYERS_MENU_OPEN = False
                    SHOW_HELP = False
                    screen = _toggle_fullscreen(screen)
                    drag = None; pan_start = None; pan_last = None; pan_moved = False
                    break
                elif SHOW_HELP:
                    SHOW_HELP = False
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
                elif SIDEBAR_OPEN and _FOLLOW_TOGGLE_RECT is not None and _FOLLOW_TOGGLE_RECT.collidepoint(pos):
                    _set_follow(not FOLLOW_ACTIVE)
                elif SIDEBAR_OPEN and _FOLLOW_PREV_RECT is not None and _FOLLOW_PREV_RECT.collidepoint(pos):
                    _cycle_follow_target(-1)
                elif SIDEBAR_OPEN and _FOLLOW_NEXT_RECT is not None and _FOLLOW_NEXT_RECT.collidepoint(pos):
                    _cycle_follow_target(1)
                elif SIDEBAR_OPEN and any(r.collidepoint(pos) for r, _ in LEGEND_ROWS):
                    for rr, tname in LEGEND_ROWS:
                        if rr.collidepoint(pos):
                            if FOLLOW_ACTIVE and FOLLOW_TARGET == tname:
                                _set_follow(False)
                            else:
                                if not SHOW_FELLOWSHIP:
                                    SHOW_FELLOWSHIP = True
                                _set_follow(True, target=tname)
                            break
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
                elif prev_event_btn_rect().collidepoint(pos):
                    playing = False
                    minute = _step_event_minute(minute, -1)
                    timeline_jumped = True
                elif next_event_btn_rect().collidepoint(pos):
                    playing = False
                    minute = _step_event_minute(minute, 1)
                    timeline_jumped = True
                elif slider_hit_rect().collidepoint(pos):
                    drag = "zoom" if pos[1] >= MAP_H + 54 else "speed"
                    if drag == "zoom":
                        FOLLOW_AUTO_ZOOM = None
                        set_zoom(zoom_from_x(pos[0]))
                    else:
                        speed = speed_from_x(pos[0])
                elif timeline_hit_rect().collidepoint(pos):
                    drag = "time"; playing = False
                    hov_ev = _hovered_timeline_event(pos)
                    minute = float(hov_ev[1][1]) if hov_ev is not None else time_from_x(pos[0])
                    timeline_jumped = True
                elif pos[0] < MAP_W and pos[1] < MAP_H:
                    drag = "pan"
                    pan_start = pos
                    pan_last = pos
                    pan_moved = False
            elif event.type == pygame.MOUSEBUTTONUP and event.button in (1, 2, 3):
                if event.button == 1 and drag == "pan" and not pan_moved:
                    pos = _mouse_pos(event.pos)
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
                pan_last = None
                pan_moved = False
            elif event.type == pygame.MOUSEMOTION:
                pos = _mouse_pos(event.pos)
                btns_held = getattr(event, "buttons", None)
                if drag is not None and btns_held is not None and not any(btns_held[:3]):
                    drag = None
                    pan_start = None
                    pan_last = None
                    pan_moved = False
                if drag == "speed":
                    speed = speed_from_x(pos[0])
                elif drag == "zoom":
                    set_zoom(zoom_from_x(pos[0]))
                elif drag == "time":
                    minute = time_from_x(pos[0])
                    timeline_jumped = True
                elif drag == "pan":
                    dx, dy = 0, 0
                    if not pan_moved and pan_start is not None:
                        if math.hypot(pos[0] - pan_start[0], pos[1] - pan_start[1]) >= 3.5:
                            pan_moved = True
                            dx = pos[0] - pan_start[0]
                            dy = pos[1] - pan_start[1]
                    elif pan_moved:
                        if pan_last is not None:
                            dx = pos[0] - pan_last[0]
                            dy = pos[1] - pan_last[1]
                        if dx == 0 and dy == 0 and getattr(event, "rel", (0, 0)) != (0, 0):
                            dx, dy = event.rel
                    pan_last = pos
                    if pan_moved and (dx != 0 or dy != 0):
                        if FOLLOW_ACTIVE:
                            _set_follow(False)
                        sc = eff_scale()
                        CAM_X -= dx / sc
                        CAM_Y -= dy / sc
                        clamp_camera()

        keys = pygame.key.get_pressed()
        mouse = _current_mouse_pos()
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
        _update_follow_camera(dt, day, minute, jumped=timeline_jumped)
        if ATMOSPHERE is not None:
            ATMOSPHERE.update(minute, day, playing, jumped=timeline_jumped)
        cur_surf = pygame.display.get_surface()
        if cur_surf is None:
            continue
        if cur_surf is not screen:
            screen = cur_surf
            sw, sh = screen.get_size()
            if sw > 0 and sh > 0 and (sw != WIN_W or sh != WIN_H):
                update_layout(sw, sh)
                if raw is not None:
                    bg = scale_background(raw)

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
            moria_sel = REGION_OV.is_moria_region(SELECTED_REGION)
            REGION_OV.draw_subterranean_halls(screen, ZOOM, view, BASE_W, BASE_H, MAP_W, MAP_H, fast_zoom=zooming, map_style=MAP_STYLE, force_show=(moria_sel and ZOOM >= 3.0))
            REGION_OV.draw_medium_borders(screen, ZOOM, view, BASE_W, BASE_H, MAP_W, MAP_H, fast_zoom=zooming)
            if SELECTED_REGION is not None:
                REGION_OV.draw_region_highlight(screen, SELECTED_REGION, view, BASE_W, BASE_H, MAP_W, MAP_H, selected=True, fast_zoom=zooming, zoom=ZOOM)
            if HOVER_REGION is not None and HOVER_TRACK is None:
                if SELECTED_REGION is None or (HOVER_REGION[0], HOVER_REGION[1]) != SELECTED_REGION:
                    REGION_OV.draw_hover_highlight(screen, HOVER_REGION, view, BASE_W, BASE_H, MAP_W, MAP_H, fast_zoom=zooming, zoom=ZOOM)
        if CITY_ICONS is not None:
            CITY_ICONS.draw_barad_dur_world(
                screen, view, BASE_W, BASE_H, MAP_W, MAP_H, day,
                map_style=MAP_STYLE, fast_zoom=zooming,
            )
        if ATMOSPHERE is not None and SHOW_ATMOSPHERE:
            ATMOSPHERE.draw_under_routes(
                screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, day, minute,
                map_style=MAP_STYLE, fast_zoom=zooming,
            )
        if BATTLES is not None and SHOW_BATTLES:
            BATTLES.draw_marches(screen, day, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, fast_zoom=zooming)
        hover_station_names = None
        if SHOW_FELLOWSHIP and HOVER_TRACK is not None:
            ht_obj = next((t for t in TRACKS if t["name"] == HOVER_TRACK), None)
            if ht_obj is not None:
                hover_station_names = {tr_location(LANG, loc) for _, loc in _stations(ht_obj)}
        if MIKRO_DETAILS is not None and SHOW_MAP_ART:
            MIKRO_DETAILS.draw(screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM,
                               map_style=MAP_STYLE, fast_zoom=zooming)
        if SHOW_FELLOWSHIP:
            draw_waypoints(screen)
        other_seals = []
        other_on_top = (HOVER_OTHER_PATH is not None and OTHER_PATHS is not None and SHOW_OTHER_PATHS)
        if OTHER_PATHS is not None and SHOW_OTHER_PATHS and not other_on_top:
            other_seals = OTHER_PATHS.draw(
                screen, day, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM,
                fade_all=(SHOW_FELLOWSHIP and HOVER_TRACK is not None), fast_zoom=zooming, minute=minute,
                draw_seals=False, hover_id=HOVER_OTHER_PATH, map_style=MAP_STYLE,
            )
        if SHOW_FELLOWSHIP:
            draw_tracks(screen, day, fast_zoom=zooming)
        if other_on_top:
            other_seals = OTHER_PATHS.draw(
                screen, day, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM,
                fade_all=False, fast_zoom=zooming, minute=minute,
                draw_seals=False, hover_id=HOVER_OTHER_PATH, map_style=MAP_STYLE,
            )
        if CITY_ICONS is not None:
            CITY_ICONS.draw(
                screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, LANG,
                skip_names=hover_station_names, day=day, draw_labels=False,
                map_style=MAP_STYLE, fast_zoom=zooming,
            )
        seal_rects = draw_united_seals(screen, day, other_seals=other_seals, show_fellowship=SHOW_FELLOWSHIP)
        if SHOW_FELLOWSHIP:
            draw_fallen(screen, day)
        seal_avoid = [r.inflate(6, 6) for r in seal_rects]
        battle_avoid = (
            BATTLES.marker_rects(day, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, pad=4)
            if (BATTLES is not None and SHOW_BATTLES)
            else []
        )
        ci_icons = getattr(CITY_ICONS, "last_icon_rects", []) if CITY_ICONS is not None else []
        fund_avoid = []
        if FUNDSTUECKE is not None and SHOW_FUNDSTUECKE:
            FUNDSTUECKE.draw(
                screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, LANG,
                mouse=mouse, map_style=MAP_STYLE,
                suppress_hover=(HOVER_TRACK is not None or LAYERS_MENU_OPEN or SHOW_HELP),
                avoid_rects=seal_avoid + battle_avoid + ci_icons, fast_zoom=zooming,
            )
            fund_avoid = FUNDSTUECKE.last_icon_rects
        if MAP_LABELS is not None:
            MAP_LABELS.draw(screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, LANG,
                            map_style=MAP_STYLE, fast_zoom=zooming, skip_names=hover_station_names,
                            layer="macro", avoid_rects=seal_avoid + battle_avoid + ci_icons + fund_avoid)
        if CITY_ICONS is not None:
            macro_avoid = MAP_LABELS.last_macro_rects if MAP_LABELS is not None else []
            CITY_ICONS.draw_labels(screen, MAP_W, MAP_H, map_style=MAP_STYLE,
                                   avoid_rects=seal_avoid + battle_avoid + macro_avoid + fund_avoid, fast_zoom=zooming)
        if MAP_LABELS is not None:
            city_avoid = CITY_ICONS.last_placed_rects if CITY_ICONS is not None else []
            MAP_LABELS.draw(screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, LANG,
                            map_style=MAP_STYLE, fast_zoom=zooming, skip_names=hover_station_names,
                            layer="detail", avoid_rects=seal_avoid + battle_avoid + city_avoid + fund_avoid)
        if BATTLES is not None and SHOW_BATTLES:
            BATTLES.draw_markers(
                screen, day, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM,
                mouse=mouse, suppress_hover=(HOVER_TRACK is not None or LAYERS_MENU_OPEN),
            )
        if MAP_LABELS is not None:
            moria_sel = REGION_OV is not None and REGION_OV.is_moria_region(SELECTED_REGION)
            MAP_LABELS.draw_moria_chambers(screen, view, BASE_W, BASE_H, MAP_W, MAP_H, ZOOM, moria_sel, LANG, map_style=MAP_STYLE)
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
                map_style=MAP_STYLE,
            )
        draw_map_controls(screen, fonts, mouse, day=day)
        if MOON_RUNES is not None and SHOW_MAP_ART:
            MOON_RUNES.draw_hud_and_tooltip(
                screen, fonts, day, ZOOM, mouse, MAP_W, MAP_H, LANG,
                has_war_pill=(WAR_BORDERS is not None and SHOW_WAR_BORDERS),
            )
        if FUNDSTUECKE is not None and SHOW_FUNDSTUECKE and not LAYERS_MENU_OPEN and not SHOW_HELP:
            FUNDSTUECKE.draw_tooltip(screen, fonts, MAP_W, MAP_H, lang=LANG, map_style=MAP_STYLE)
        draw_help_overlay(screen, fonts)
        screen.set_clip(None)
        draw_panel(screen, fonts, minute, day, playing, mouse=mouse)
        draw_bottom_bar(screen, fonts, minute, speed, ZOOM, playing, mouse=mouse)
        draw_cursor(screen, mouse=mouse, dragging_pan=(drag == "pan"))
        pygame.display.flip()


if __name__ == "__main__":
    main()
