"""
Paket C: Atmosphärische Zeitleisten-Effekte auf der eigenen Mittelerde-Karte.

Rein auf pygame aufgebaut (ohne Pillow/numpy), komplett datengetrieben aus
`atmosphaere.json`:
  - C.1 Leuchtfeuer von Gondor (7 Gipfel Ost -> West, Filmminuten-Zündung)
  - (C.2–C.4 werden schrittweise in eigenen Commits ergänzt)

Alle großen Sprites/Glüh-Flächen werden einmalig beim Laden vorgebacken, damit
der Bildaufbau beim Schieben und Zoomen deutlich unter den Leistungszielen bleibt.
"""

import json
import math
import os
import time
import pygame

from city_icons import dark_tower_crown_world_1x

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_JSON = os.path.join(_BASE_DIR, "atmosphaere.json")


def _make_radial_glow(size, rgb, power=2.0, peak_alpha=225):
    """Erzeugt einmalig eine samtweiche radiale Licht-Surface (Pixel-genauer Abfall, ohne Ringe)."""
    surf = pygame.Surface((size, size), pygame.SRCALPHA)
    half = size / 2.0
    r0, g0, b0 = int(rgb[0]), int(rgb[1]), int(rgb[2])
    px = pygame.PixelArray(surf)
    for y in range(size):
        dy = (y + 0.5 - half) / half
        for x in range(size):
            dx = (x + 0.5 - half) / half
            dist = math.hypot(dx, dy)
            if dist >= 1.0:
                continue
            a = int(round(peak_alpha * ((1.0 - dist) ** power)))
            if a > 0:
                px[x, y] = surf.map_rgb((r0, g0, b0, min(255, a)))
    del px
    return surf


def _smoothstep(t):
    t = max(0.0, min(1.0, float(t)))
    return t * t * (3.0 - 2.0 * t)


def _make_shadow_cloud(cols, w=96, h=60, seed_offset=0.0):
    """
    Backt EINMALIG beim Laden eine weiche, niedrig aufgelöste braungraue Wolken-Surface
    (dichter im Osten über Mordor, weich gefiedert nach Westen Richtung Gondor/Rohan).
    Reines Python/pygame ohne Pillow/numpy; Laufzeit ~15 ms einmalig beim Start.
    """
    raw = pygame.Surface((w, h), pygame.SRCALPHA)
    c_core = cols.get("core", [48, 40, 35])
    c_mid = cols.get("mid", [78, 67, 58])
    c_edge = cols.get("edge", [112, 100, 88])
    px = pygame.PixelArray(raw)
    pi2 = math.pi * 2.0

    for y in range(h):
        ny = (y + 0.5) / h            # 0..1 Nord->Süd
        dy = (ny - 0.50) * 2.0        # -1..1
        for x in range(w):
            nx = (x + 0.5) / w        # 0..1 West->Ost (1 = Mordor)
            # Asymmetrische Wolken-Hülle: dichter im Osten (nx ~ 0.65), weicher Auslauf im Westen
            dx = (nx - 0.56) / 0.52
            r2 = dx * dx + dy * dy * 1.18
            if r2 >= 1.35:
                continue

            # 3 Oktaven weiches deterministisches Wolken-Rauschen (organische Schwaden)
            ang1 = nx * pi2 * 2.2 + seed_offset
            ang2 = ny * pi2 * 2.4 + seed_offset * 0.7
            n1 = 0.5 + 0.5 * math.sin(ang1 + 0.8 * math.cos(ang2)) * math.cos(ang2 - 0.6 * math.sin(ang1))
            n2 = 0.5 + 0.5 * math.sin(nx * pi2 * 4.7 - ny * pi2 * 3.1 + seed_offset * 1.9)
            n3 = 0.5 + 0.5 * math.cos(nx * pi2 * 7.3 + ny * pi2 * 5.9 + seed_offset * 2.8)
            noise = 0.56 * n1 + 0.30 * n2 + 0.14 * n3

            # Weicher Rand: Rauschen franst den Rand sanft aus, kein harter Kasten
            edge_dist = math.sqrt(max(0.0, r2)) - (noise - 0.45) * 0.34
            env = _smoothstep(1.0 - edge_dist)
            if env <= 0.01:
                continue

            # Ost-West-Dichtegradient: Mordor (rechts) tiefer dunkel, Westfront bis Gondor/Rohan klar sichtbar
            east_weight = 0.74 + 0.26 * _smoothstep(nx)
            density = env * east_weight * (0.80 + 0.28 * noise)
            density = max(0.0, min(1.0, density))

            # Farbverlauf: edge -> mid -> core
            if density > 0.55:
                u = (density - 0.55) / 0.45
                r = int(c_mid[0] + (c_core[0] - c_mid[0]) * u)
                g = int(c_mid[1] + (c_core[1] - c_mid[1]) * u)
                b = int(c_mid[2] + (c_core[2] - c_mid[2]) * u)
            else:
                u = density / 0.55
                r = int(c_edge[0] + (c_mid[0] - c_edge[0]) * u)
                g = int(c_edge[1] + (c_mid[1] - c_edge[1]) * u)
                b = int(c_edge[2] + (c_mid[2] - c_edge[2]) * u)

            a = int(round(255.0 * (density ** 0.92)))
            px[x, y] = raw.map_rgb((r, g, b, max(0, min(255, a))))
    del px
    return pygame.transform.smoothscale(raw, (w * 2, h * 2))


def _make_eye_sprite(w=64, h=42):
    """Backt einmalig ein filigranes, 4x-übersampeltes Auge von Barad-dûr:
    spitz zulaufende Mandelform, flammende gold-rote Iris und hauchfeine,
    spitz auslaufende schwarze Katzenpupille (kein grober Balken).
    """
    ss = 4
    W, H = w * ss, h * ss
    big = pygame.Surface((W, H), pygame.SRCALPHA)
    cx, cy = W * 0.5, H * 0.5
    rx, ry = W * 0.34, H * 0.24

    # 1. Zarte Flammenzünglein rund um die Mandelform
    for deg in range(0, 360, 18):
        ang = math.radians(deg)
        bx = cx + math.cos(ang) * rx * 0.96
        by = cy + math.sin(ang) * ry * 0.96
        flen = (0.16 + 0.14 * ((deg * 7) % 5) / 4.0) * min(W, H)
        tx = bx + math.cos(ang) * flen
        ty = by + math.sin(ang) * flen * 0.85 - (0.04 * H if math.sin(ang) < 0 else 0.0)
        px_v, py_v = -math.sin(ang) * (2.6 * ss), math.cos(ang) * (2.6 * ss)
        pygame.draw.polygon(big, (226, 62, 18, 155), [(bx - px_v, by - py_v), (tx, ty), (bx + px_v, by + py_v)])

    # 2. Spitz zulaufende Mandel-Silhouette (äußerer Glutkranz + goldene Iris + heißer Kern)
    def _almond(arx, ary, n=36):
        pts = []
        for i in range(n):
            t = (i / float(n)) * math.pi * 2.0
            c_t = math.cos(t)
            s_t = math.sin(t)
            # Spitze Ecken links und rechts durch sin^1.25 / Mandel-Formung
            y_m = math.copysign(abs(s_t) ** 1.18, s_t) * ary * (1.0 - 0.18 * (c_t * c_t))
            x_m = c_t * arx
            pts.append((cx + x_m, cy + y_m))
        return pts

    pygame.draw.polygon(big, (206, 42, 16, 235), _almond(rx * 1.10, ry * 1.18))
    pygame.draw.polygon(big, (246, 114, 24, 248), _almond(rx * 0.92, ry * 0.94))
    pygame.draw.polygon(big, (255, 204, 68, 252), _almond(rx * 0.64, ry * 0.68))

    # 3. Hauchfeine, oben und unten spitz zulaufende dunkle Schlitzpupille mit zartem Goldsaum
    slit_h = ry * 0.88
    slit_w_glow = max(2.2 * ss, rx * 0.12)
    slit_w_core = max(1.15 * ss, rx * 0.062)
    slit_glow = [
        (cx, cy - slit_h * 1.05),
        (cx + slit_w_glow, cy - slit_h * 0.25),
        (cx + slit_w_glow, cy + slit_h * 0.25),
        (cx, cy + slit_h * 1.05),
        (cx - slit_w_glow, cy + slit_h * 0.25),
        (cx - slit_w_glow, cy - slit_h * 0.25),
    ]
    slit_core = [
        (cx, cy - slit_h * 0.96),
        (cx + slit_w_core, cy - slit_h * 0.22),
        (cx + slit_w_core, cy + slit_h * 0.22),
        (cx, cy + slit_h * 0.96),
        (cx - slit_w_core, cy + slit_h * 0.22),
        (cx - slit_w_core, cy - slit_h * 0.22),
    ]
    pygame.draw.polygon(big, (255, 232, 128, 225), slit_glow)
    pygame.draw.polygon(big, (18, 6, 8, 255), slit_core)

    return pygame.transform.smoothscale(big, (w, h))


def _make_eruption_plume(w=64, h=72):
    """Backt einmalig eine organische, 4x-übersampelte Vulkan-Feuerfontäne mit weichen Flammenzungen
    und Lavarinnen, die exakt aus der Basis (Kratermitte bei y = 0.78*h) aufsteigt.
    """
    ss = 4
    W, H = w * ss, h * ss
    big = pygame.Surface((W, H), pygame.SRCALPHA)
    cx, by = W * 0.5, H * 0.78

    # Sanfte Rauch- und Glutschleier im Hintergrund
    for dx, dy, rad, col in (
        (-0.08 * W, -0.32 * H, 0.22 * W, (62, 46, 42, 115)),
        (0.10 * W,  -0.44 * H, 0.25 * W, (52, 40, 38, 95)),
        (0.0,       -0.20 * H, 0.24 * W, (216, 54, 18, 125)),
    ):
        pygame.draw.circle(big, col, (int(cx + dx), int(by + dy)), int(rad))

    # Organische, gebogene Feuerzungen direkt aus dem Krater (kein starres Dreieck!)
    tongues = [
        (-0.14, 0.02, -0.22, -0.40, -0.05, -0.14, (224, 58, 18, 225)),
        (0.14,  0.02,  0.20, -0.44,  0.05, -0.14, (224, 58, 18, 225)),
        (-0.11, 0.02, -0.03, -0.62,  0.11,  0.02, (238, 86, 22, 240)),
        (-0.07, 0.01,  0.02, -0.50,  0.07,  0.01, (255, 168, 42, 245)),
        (-0.04, 0.00,  0.00, -0.34,  0.04,  0.00, (255, 232, 122, 252)),
    ]
    for x0f, y0f, txf, tyf, x1f, y1f, col in tongues:
        pts = [
            (cx + x0f * W, by + y0f * H),
            (cx + (x0f * 0.7 + txf * 0.3) * W, by + tyf * 0.45 * H),
            (cx + txf * W, by + tyf * H),
            (cx + (x1f * 0.7 + txf * 0.3) * W, by + tyf * 0.45 * H),
            (cx + x1f * W, by + y1f * H),
            (cx, by + 0.04 * H),
        ]
        pygame.draw.polygon(big, col, pts)

    # Zarte glühende Lavarinnen, die aus dem Kraterrand leicht hangabwärts fließen
    for side in (-1.0, 1.0):
        pts_l = [
            (cx + side * 0.07 * W, by + 0.01 * H),
            (cx + side * 0.14 * W, by + 0.09 * H),
            (cx + side * 0.19 * W, by + 0.17 * H),
        ]
        pygame.draw.lines(big, (236, 78, 24, 210), False, pts_l, max(2, int(1.6 * ss)))
        pygame.draw.lines(big, (255, 194, 64, 215), False, pts_l[:2], max(1, int(0.9 * ss)))

    # Glühender Kratermund an der Basis
    pygame.draw.ellipse(big, (238, 72, 22, 248), pygame.Rect(cx - 0.18 * W, by - 0.05 * H, 0.36 * W, 0.11 * H))
    pygame.draw.ellipse(big, (255, 216, 92, 252), pygame.Rect(cx - 0.10 * W, by - 0.03 * H, 0.20 * W, 0.06 * H))
    return pygame.transform.smoothscale(big, (w, h))


def _make_beacon_flame(w=28, h=36):
    """Backt einmalig eine feine, 4x-übersampelte Leuchtfeuer-Flamme (ohne gezackte 1x-Polygone)."""
    ss = 4
    W, H = w * ss, h * ss
    big = pygame.Surface((W, H), pygame.SRCALPHA)
    cx, by = W * 0.5, H * 0.78
    outer = [
        (cx - 0.28 * W, by),
        (cx - 0.24 * W, by - 0.28 * H),
        (cx - 0.04 * W, by - 0.64 * H),
        (cx + 0.16 * W, by - 0.32 * H),
        (cx + 0.28 * W, by),
        (cx, by + 0.10 * H),
    ]
    inner = [
        (cx - 0.15 * W, by - 0.02 * H),
        (cx - 0.02 * W, by - 0.44 * H),
        (cx + 0.15 * W, by - 0.02 * H),
        (cx, by + 0.06 * H),
    ]
    pygame.draw.polygon(big, (244, 128, 30, 245), outer)
    pygame.draw.polygon(big, (255, 232, 146, 252), inner)
    return pygame.transform.smoothscale(big, (w, h))


def _make_crater_caldera(w=64, h=34):
    """Backt einmalig eine weiche, warm glühende Kaldera-Magmaglut ohne harte dunkle Abdeckung."""
    ss = 4
    W, H = w * ss, h * ss
    big = pygame.Surface((W, H), pygame.SRCALPHA)
    cx, cy = W * 0.50, H * 0.50

    for rx_f, ry_f, col in (
        (0.46, 0.39, (182, 42, 18, 95)),
        (0.37, 0.31, (226, 68, 22, 165)),
        (0.26, 0.22, (246, 132, 32, 215)),
        (0.15, 0.13, (255, 206, 82, 238)),
    ):
        rw = int(W * rx_f * 2.0)
        rh = int(H * ry_f * 2.0)
        pygame.draw.ellipse(big, col, pygame.Rect(int(cx - rw * 0.5), int(cy - rh * 0.5), rw, rh))

    return pygame.transform.smoothscale(big, (w, h))


def _make_smoke_wisp(size=48):
    """Erzeugt einmalig eine weiche, asymmetrische Asche-Rauchschwade mit zartem Glut-Widerschein unten."""
    raw = pygame.Surface((size, size), pygame.SRCALPHA)
    px = pygame.PixelArray(raw)
    half = size / 2.0
    lobes = (
        (-0.18, 0.16, 0.62, 0.85),
        (0.14, 0.02, 0.68, 1.00),
        (-0.04, -0.18, 0.58, 0.80),
        (0.26, -0.26, 0.48, 0.62),
    )
    for y in range(size):
        dy = (y + 0.5 - half) / half
        for x in range(size):
            dx = (x + 0.5 - half) / half
            dens = 0.0
            for lx, ly, lr, lw in lobes:
                r = math.hypot(dx - lx, dy - ly) / lr
                if r < 1.0:
                    dens = max(dens, lw * (_smoothstep(1.0 - r) ** 1.25))
            if dens <= 0.02:
                continue
            # Unten leicht warm rötlich vom Kraterlicht angestrahlt, oben kühles Aschgrau
            warm = _smoothstep(max(0.0, (dy + 0.35) / 1.15)) * 0.65
            r_c = int(round(58 + 56 * warm))
            g_c = int(round(50 + 18 * warm))
            b_c = int(round(50 - 6 * warm))
            a = int(round(185.0 * dens))
            if a > 0:
                px[x, y] = raw.map_rgb((r_c, g_c, b_c, min(255, a)))
    del px
    return pygame.transform.smoothscale(raw, (size * 2, size * 2))


def _make_snow_swirl(rgb, size=64):
    """Erzeugt einmalig eine weiche weiße Schneewirbel-Surface mit Spiral-Schleiern."""
    raw = pygame.Surface((size, size), pygame.SRCALPHA)
    r0, g0, b0 = int(rgb[0]), int(rgb[1]), int(rgb[2])
    px = pygame.PixelArray(raw)
    half = size / 2.0
    for y in range(size):
        dy = (y + 0.5 - half) / half
        for x in range(size):
            dx = (x + 0.5 - half) / half
            r = math.hypot(dx, dy)
            if r >= 1.0:
                continue
            ang = math.atan2(dy, dx)
            # Zweifache Wirbelarme + weiche Wolken-Hülle
            spiral = 0.5 + 0.5 * math.sin(ang * 2.0 + r * 5.8)
            wisp = 0.5 + 0.5 * math.cos(dx * 5.2 - dy * 3.8)
            env = _smoothstep(1.0 - r)
            dens = env * (0.48 + 0.34 * spiral + 0.18 * wisp)
            a = int(round(225.0 * (dens ** 1.05)))
            if a > 0:
                px[x, y] = raw.map_rgb((r0, g0, b0, min(255, a)))
    del px
    return pygame.transform.smoothscale(raw, (size * 2, size * 2))


class AtmosphereLayer:
    """Laufzeit-Ebene „Atmosphäre“ (ein-/ausblendbar über Taste A / Ebenen-Menü)."""

    def __init__(self, cfg):
        self.cfg = cfg
        mw, mh = cfg.get("map_size", [8192, 5632])
        self.map_w = float(mw)
        self.map_h = float(mh)

        # Zeitleisten-Tracking für Sprung-Erkennung
        self._last_minute = None
        self._last_day = None
        self._last_wall = None

        # C.1 Leuchtfeuer
        self._beacons_cfg = cfg.get("beacons") or {}
        self._beacon_peaks = []
        for idx, pk in enumerate(self._beacons_cfg.get("peaks", [])):
            px, py = pk["pos_1x"]
            self._beacon_peaks.append({
                "idx": idx,
                "id": pk.get("id", f"beacon_{idx}"),
                "name": pk.get("name", {"de": "", "en": ""}),
                "nx": float(px) / self.map_w,
                "ny": float(py) / self.map_h,
            })
        self._beacon_chain_start = None
        self._beacon_states = [0.0] * len(self._beacon_peaks)  # 0.0=aus, 1.0=brennt, >1.0=Zündblitz
        self._beacon_screen_hits = []  # [(sx, sy, peak_dict)] für Hover-Tooltip

        # Vorgebackene Licht-Sprites für C.1 (einmalig, 0 Neuaufbau je Frame)
        bcols = self._beacons_cfg.get("colors", {})
        c_outer = tuple(bcols.get("glow_outer", (232, 118, 28)))
        c_inner = tuple(bcols.get("glow_inner", (255, 198, 72)))
        self._glow_outer = _make_radial_glow(64, c_outer, power=1.8, peak_alpha=220)
        self._glow_inner = _make_radial_glow(32, c_inner, power=1.6, peak_alpha=240)
        self._beacon_flame_base = _make_beacon_flame(28, 36)
        self._glow_scaled_cache = {}

        # C.2 Schatten aus Mordor (einmalig vorgebackene Niedrigauflösungs-Wolken)
        self._shadow_cfg = cfg.get("mordor_shadow") or {}
        scols = self._shadow_cfg.get("colors", {})
        if self._shadow_cfg:
            self._shadow_cloud_main = _make_shadow_cloud(scols, w=96, h=60, seed_offset=0.4)
            self._shadow_cloud_wisp = _make_shadow_cloud(scols, w=80, h=50, seed_offset=2.7)
        else:
            self._shadow_cloud_main = None
            self._shadow_cloud_wisp = None
        self._shadow_scaled_cache = {}

        # C.3 Schneesturm am Caradhras
        self._storm_cfg = cfg.get("caradhras_storm") or {}
        if self._storm_cfg:
            sp = self._storm_cfg.get("pos_1x", [3659.0, 1258.0])
            self._storm_nx = float(sp[0]) / self.map_w
            self._storm_ny = float(sp[1]) / self.map_h
            self._storm_r_norm = float(self._storm_cfg.get("radius_1x", 64.0)) / self.map_w
            st_cols = self._storm_cfg.get("colors", {})
            self._snow_swirl = _make_snow_swirl(st_cols.get("veil", [244, 248, 255]), size=56)
            # Deterministische Flocken-Parameter (kein random im Bildaufbau)
            cnt = int(self._storm_cfg.get("flake_count", 56))
            self._snow_flakes = []
            for i in range(cnt):
                # Quasi-zufällige Halton/Golden-Ratio-Verteilung über den Passkreis
                u = ((i * 0.61803398875) % 1.0) * 2.0 - 1.0
                v = (((i * 0.38196601125 + 0.17) * 7.3) % 1.0) * 2.0 - 1.0
                spd = 0.28 + 0.42 * ((i * 0.293) % 1.0)
                sz = 1 if (i % 3 != 0) else 2
                streak = (i % 4 == 0)
                self._snow_flakes.append((u, v, spd, sz, streak, i * 0.73))
        else:
            self._snow_swirl = None
            self._snow_flakes = []

        # C.4 Das Auge von Barad-dûr
        self._eye_cfg = cfg.get("eye_of_sauron") or {}
        self._eye_moments = []
        if self._eye_cfg:
            bd = self._eye_cfg.get("barad_dur_1x", [4380.0, 1802.0])
            self._barad_nx = float(bd[0]) / self.map_w
            self._barad_ny = float(bd[1]) / self.map_h
            for m in self._eye_cfg.get("moments", []):
                px, py = m["pos_1x"]
                d0 = float(m.get("start_day", m.get("day", 0.0)))
                d1 = float(m.get("end_day", m.get("day", d0)))
                self._eye_moments.append({
                    "id": m.get("id", ""),
                    "name": m.get("name", {"de": "", "en": ""}),
                    "start_day": d0,
                    "end_day": d1,
                    "nx": float(px) / self.map_w,
                    "ny": float(py) / self.map_h,
                    "triggers_extinction": bool(m.get("triggers_extinction", False)),
                })
            ecols = self._eye_cfg.get("colors", {})
            self._eye_glow_outer = _make_radial_glow(72, ecols.get("glow_outer", (186, 28, 22)), power=1.7, peak_alpha=235)
            self._eye_glow_core = _make_radial_glow(36, ecols.get("glow_core", (255, 118, 36)), power=1.5, peak_alpha=245)
            self._eye_sprite_base = _make_eye_sprite(64, 42)
            self._ring_glow = _make_radial_glow(56, ecols.get("ring", (228, 46, 36)), power=1.8, peak_alpha=185)
        else:
            self._barad_nx = 0.0
            self._barad_ny = 0.0
            self._eye_glow_outer = None
            self._eye_glow_core = None
            self._eye_sprite_base = None
            self._ring_glow = None
        # Laufzeit-Zustand C.4: entweder Echtzeit-Puls beim Abspielen oder enge Zeitleisten-Spanne beim Sprung
        self._eye_rt_moment = None
        self._eye_rt_start = None
        self._eye_rt_dur = 3.0
        self._eye_ext_start = None
        self._eye_ext_done = False
        self._eye_active_state = None  # ("pulse", moment, strength) | ("extinction", progress) | None

        # Schicksalsberg-Ausbruch (beim Einwurf des Rings Tag 185) & Aufklaren über Mordor danach
        self._erupt_cfg = cfg.get("mount_doom_eruption") or {}
        if self._erupt_cfg:
            ep = self._erupt_cfg.get("pos_1x", [4309.0, 1785.0])
            ep_f = self._erupt_cfg.get("pos_1x_farbe", ep)
            self._erupt_nx = float(ep[0]) / self.map_w
            self._erupt_ny = float(ep[1]) / self.map_h
            self._erupt_nx_f = float(ep_f[0]) / self.map_w
            self._erupt_ny_f = float(ep_f[1]) / self.map_h
            self._crater_r_norm = float(self._erupt_cfg.get("crater_radius_1x", 9.5)) / self.map_w
            ec = self._erupt_cfg.get("colors", {})
            self._erupt_glow_outer = _make_radial_glow(72, ec.get("magma_outer", (224, 58, 20)), power=1.55, peak_alpha=240)
            self._erupt_glow_core = _make_radial_glow(40, ec.get("magma_core", (255, 204, 72)), power=1.5, peak_alpha=250)
            self._erupt_ash = _make_radial_glow(64, ec.get("ash_plume", (58, 46, 42)), power=1.4, peak_alpha=190)
            self._erupt_plume_base = _make_eruption_plume(64, 72)
            self._crater_caldera = _make_crater_caldera(64, 34)
            self._smoke_wisp = _make_smoke_wisp(44)
            self._crater_sparks = [
                (-0.25, 0.42, 0.05),
                (0.10,  0.54, 0.27),
                (-0.08, 0.48, 0.51),
                (0.28,  0.39, 0.72),
                (0.02,  0.60, 0.88),
            ]
            # 22 organisch gestreute Glut-Funken für die Eruption
            self._erupt_sparks = [
                (
                    math.radians(-132 + ((i * 73) % 85)),
                    0.48 + 0.62 * ((i * 0.6180339) % 1.0),
                    (i * 0.371) % 1.0,
                )
                for i in range(22)
            ]
        else:
            self._erupt_nx = 0.0
            self._erupt_ny = 0.0
            self._erupt_nx_f = 0.0
            self._erupt_ny_f = 0.0
            self._erupt_glow_outer = None
            self._erupt_glow_core = None
            self._erupt_ash = None
            self._crater_caldera = None
            self._smoke_wisp = None
            self._crater_sparks = []
            self._erupt_sparks = []
        self._erupt_rt_start = None
        self._erupt_done = False
        self._erupt_strength = 0.0

        self._clear_cfg = cfg.get("mordor_clearing") or {}
        if self._clear_cfg:
            c_pap = self._clear_cfg.get("color_papier", [232, 222, 198])
            c_far = self._clear_cfg.get("color_farbe", [196, 188, 164])
            self._clear_surf_papier = _make_radial_glow(96, c_pap, power=1.35, peak_alpha=230)
            self._clear_surf_farbe = _make_radial_glow(96, c_far, power=1.35, peak_alpha=230)
        else:
            self._clear_surf_papier = None
            self._clear_surf_farbe = None

        # Sarumans dunkler Sturmregen: zieht von Isengart über Helms Klamm & das gesamte Klammtal
        self._hd_storm_cfg = cfg.get("helms_deep_storm") or {}
        if self._hd_storm_cfg:
            hc = self._hd_storm_cfg.get("colors", {})
            self._hd_cloud_main = _make_shadow_cloud(hc, w=96, h=64, seed_offset=2.4)
            self._hd_cloud_wisp = _make_shadow_cloud(hc, w=76, h=52, seed_offset=5.1)
            self._hd_flash_glow = _make_radial_glow(64, hc.get("flash", (196, 214, 240)), power=1.9, peak_alpha=145)
            n_rain = max(24, int(self._hd_storm_cfg.get("rain_count", 64)))
            self._hd_rain_drops = []
            for i in range(n_rain):
                # Deterministische organische Verteilung innerhalb einer Ellipse (u, v in -1..1)
                ang = (i * 2.3999632) % (math.tau)
                rad = math.sqrt((i + 0.5) / float(n_rain)) * 0.92
                u = math.cos(ang) * rad
                v = math.sin(ang) * rad
                spd = 1.45 + 0.85 * ((i * 0.6180339) % 1.0)
                ln_k = 0.72 + 0.58 * ((i * 0.37123) % 1.0)
                ph = (i * 0.4139) % 1.0
                self._hd_rain_drops.append((u, v, spd, ln_k, ph))
        else:
            self._hd_cloud_main = None
            self._hd_cloud_wisp = None
            self._hd_flash_glow = None
            self._hd_rain_drops = []

    @classmethod
    def load(cls, json_path=None):
        path = json_path or DEFAULT_JSON
        if not os.path.isfile(path):
            return None
        try:
            with open(path, encoding="utf-8") as f:
                cfg = json.load(f)
        except (OSError, ValueError):
            return None
        return cls(cfg)

    def _scaled_rect_sprite(self, key, base_surf, target_w, target_h):
        tw = max(8, min(260, int(round(target_w / 2.0)) * 2))
        th = max(8, min(260, int(round(target_h / 2.0)) * 2))
        ck = (key, tw, th)
        cached = self._glow_scaled_cache.get(ck)
        if cached is None:
            if len(self._glow_scaled_cache) > 128:
                self._glow_scaled_cache.clear()
            cached = pygame.transform.smoothscale(base_surf, (tw, th))
            self._glow_scaled_cache[ck] = cached
        return cached

    def _scaled_sprite(self, key, base_surf, target_size):
        sz = max(6, min(280, int(round(target_size / 2.0)) * 2))
        ck = (key, sz)
        cached = self._glow_scaled_cache.get(ck)
        if cached is None:
            if len(self._glow_scaled_cache) > 96:
                self._glow_scaled_cache.clear()
            cached = pygame.transform.smoothscale(base_surf, (sz, sz))
            self._glow_scaled_cache[ck] = cached
        return cached

    def update(self, minute, day, playing, jumped=False, now=None):
        """Aktualisiert alle zustandsabhängigen Effekte (Sprung-sicher)."""
        t_now = time.perf_counter() if now is None else float(now)

        if self._last_minute is None:
            is_jump = True
        else:
            dmin = minute - self._last_minute
            dt_wall = max(0.0, t_now - (self._last_wall or t_now))
            # Sprung: explizit gemeldet, rückwärts, pausiertes Verschieben oder großer Zeitsprung
            is_jump = bool(
                jumped
                or dmin < -0.02
                or (not playing and abs(dmin) > 1e-4)
                or dmin > max(4.0, dt_wall * 35.0 + 1.5)
            )

        self._update_beacons(minute, day, is_jump, t_now)
        self._update_eye(day, playing, is_jump, t_now)
        self._update_eruption(day, playing, is_jump, t_now)

        self._last_minute = float(minute)
        self._last_day = float(day)
        self._last_wall = t_now

    def _update_beacons(self, minute, day, is_jump, now):
        bcfg = self._beacons_cfg
        n = len(self._beacon_peaks)
        if not bcfg or n == 0:
            return
        ignite_min = float(bcfg.get("film_minute", 515.0))
        end_day = float(bcfg.get("end_day", 175.0))
        chain_dur = max(0.5, float(bcfg.get("chain_duration_s", 5.0)))
        flare_dur = max(0.15, float(bcfg.get("flare_duration_s", 0.8)))

        if minute < ignite_min or day >= end_day:
            self._beacon_chain_start = None
            for i in range(n):
                self._beacon_states[i] = 0.0
            return

        # Aktiv-Bereich (minute >= ignite_min und day < end_day)
        if is_jump:
            # Beim Springen sofort vollständig gezündet, ohne Zündkette nachzuholen
            self._beacon_chain_start = None
            for i in range(n):
                self._beacon_states[i] = 1.0
            return

        # Kontinuierliches Abspielen: Zündung auslösen, wenn ignite_min eben überschritten wurde
        if self._last_minute is not None and self._last_minute < ignite_min <= minute:
            self._beacon_chain_start = now

        if self._beacon_chain_start is None:
            for i in range(n):
                self._beacon_states[i] = 1.0
            return

        elapsed = max(0.0, now - self._beacon_chain_start)
        step = chain_dur / max(1, n - 1)
        all_settled = True
        for i in range(n):
            t_i = i * step
            if elapsed < t_i:
                self._beacon_states[i] = 0.0
                all_settled = False
            else:
                age = elapsed - t_i
                if age < flare_dur:
                    # Kurzes helles Aufflammen beim Zünden (1.0 .. 1.85 -> 1.0)
                    u = age / flare_dur
                    flare = math.sin(u * math.pi) * 0.85
                    self._beacon_states[i] = 1.0 + flare
                    all_settled = False
                else:
                    self._beacon_states[i] = 1.0
        if all_settled and elapsed > chain_dur + flare_dur + 0.25:
            self._beacon_chain_start = None

    def beacon_lit_count(self):
        """Anzahl aktuell brennender Leuchtfeuer (für Tests und Inspektion)."""
        return sum(1 for v in self._beacon_states if v > 0.05)

    def _update_eye(self, day, playing, is_jump, now):
        ecfg = self._eye_cfg
        if not ecfg or not self._eye_moments:
            self._eye_active_state = None
            return

        fall_day = float(ecfg.get("fall_day", 185.0))
        pulse_dur = max(0.5, float(ecfg.get("pulse_duration_s", 3.0)))
        doom_pulse_dur = max(0.5, float(ecfg.get("mount_doom_pulse_s", 1.8)))
        ext_dur = max(0.5, float(ecfg.get("extinction_duration_s", 2.6)))
        win_pre = float(ecfg.get("timeline_window_before", 0.16))
        win_post = float(ecfg.get("timeline_window_after", 0.28))
        ext_off0 = float(ecfg.get("extinction_window_start_offset", 0.16))
        ext_off1 = float(ecfg.get("extinction_window_end_offset", 0.48))

        # Rücksprung vor die Ringvernichtung setzt die einmalige Erlösch-Markierung zurück
        if day < fall_day - win_pre:
            self._eye_ext_done = False
            self._eye_ext_start = None

        if is_jump or not playing:
            # Beim Springen oder im Pausen-Standbild exakter Zeitleistenzustand (keine nachgeholte Animation)
            if is_jump:
                self._eye_rt_moment = None
                self._eye_rt_start = None
                self._eye_ext_start = None
            if day > fall_day + ext_off1:
                self._eye_ext_done = True
                self._eye_active_state = None
                return
            if fall_day + ext_off0 <= day <= fall_day + ext_off1:
                u = (day - (fall_day + ext_off0)) / max(0.05, ext_off1 - ext_off0)
                self._eye_active_state = ("extinction", max(0.0, min(1.0, u)))
                return
            for m in self._eye_moments:
                hi = (fall_day + ext_off0) if m["triggers_extinction"] else (m["end_day"] + win_post)
                if m["start_day"] - win_pre <= day <= hi:
                    self._eye_active_state = ("pulse", m, 1.0)
                    return
            self._eye_active_state = None
            return

        # Kontinuierliches Abspielen: Momente beim Überschreiten kurz (~3 s Echtzeit) auslösen
        prev_day = self._last_day if self._last_day is not None else day
        if not self._eye_ext_done:
            for m in self._eye_moments:
                trig = m["start_day"]
                if prev_day < trig <= day:
                    self._eye_rt_moment = m
                    self._eye_rt_start = now
                    self._eye_rt_dur = doom_pulse_dur if m["triggers_extinction"] else pulse_dur
                    break

        # Aktiver Echtzeit-Puls (beim Abspielen)
        if self._eye_rt_moment is not None and self._eye_rt_start is not None:
            age = max(0.0, now - self._eye_rt_start)
            if age <= self._eye_rt_dur:
                # Weiches Ein- und Ausblenden innerhalb der 3 Sekunden
                u = age / self._eye_rt_dur
                env = min(1.0, u / 0.14) * min(1.0, (1.0 - u) / 0.22)
                self._eye_active_state = ("pulse", self._eye_rt_moment, max(0.15, env))
                return
            # Schicksalsberg-Puls beendet -> einmaliges Erlöschen von Barad-dûr anschließen
            was_doom = self._eye_rt_moment["triggers_extinction"]
            self._eye_rt_moment = None
            self._eye_rt_start = None
            if was_doom and not self._eye_ext_done:
                self._eye_ext_start = now

        # Einmaliges Erlöschen nach der Vernichtung des Rings
        if self._eye_ext_start is not None and not self._eye_ext_done:
            age_e = max(0.0, now - self._eye_ext_start)
            if age_e <= ext_dur:
                self._eye_active_state = ("extinction", age_e / ext_dur)
                return
            self._eye_ext_start = None
            self._eye_ext_done = True
            self._eye_active_state = None
            return

        # Falls Ring bereits vernichtet wurde: danach kein Auge mehr
        if self._eye_ext_done or day > fall_day + ext_off1:
            self._eye_ext_done = True
            self._eye_active_state = None
            return

        self._eye_active_state = None

    def eye_state(self):
        """Liefert den aktuellen Zustand von C.4 (für Tests und Inspektion)."""
        return self._eye_active_state

    def _update_eruption(self, day, playing, is_jump, now):
        cfg = self._erupt_cfg
        if not cfg or self._erupt_glow_outer is None:
            self._erupt_strength = 0.0
            return
        d_ev = float(cfg.get("day", 185.0))
        dur = max(0.8, float(cfg.get("duration_s", 3.4)))
        w0 = d_ev + float(cfg.get("window_start_offset", -0.08))
        w1 = d_ev + float(cfg.get("window_end_offset", 0.85))

        if day < w0:
            self._erupt_done = False
            self._erupt_rt_start = None
            self._erupt_strength = 0.0
            return

        if is_jump or not playing:
            if is_jump:
                self._erupt_rt_start = None
            if w0 <= day <= w1:
                self._erupt_strength = 1.0
            else:
                self._erupt_done = True
                self._erupt_strength = 0.0
            return

        prev_day = self._last_day if self._last_day is not None else day
        if not self._erupt_done and prev_day < d_ev <= day:
            self._erupt_rt_start = now

        if self._erupt_rt_start is not None:
            age = max(0.0, now - self._erupt_rt_start)
            if age <= dur:
                u = age / dur
                env = min(1.0, u / 0.12) * min(1.0, (1.0 - u) / 0.30)
                self._erupt_strength = max(0.15, env)
                return
            self._erupt_rt_start = None
            self._erupt_done = True
        self._erupt_strength = 0.0

    def _draw_mordor_clearing(self, surf, view, base_w, base_h, map_w, map_h, day, map_style, fast_zoom):
        cfg = self._clear_cfg
        if not cfg:
            return
        d0 = float(cfg.get("start_day", 185.0)) + float(cfg.get("fade_start_offset", 0.85))
        if day < d0:
            return
        span = max(0.2, float(cfg.get("fade_span_days", 0.9)))
        fac = _smoothstep((day - d0) / span)
        if fac <= 0.01:
            return
        base_s = self._clear_surf_farbe if map_style == "farbe" else self._clear_surf_papier
        if base_s is None:
            return
        max_a = float(cfg.get("max_alpha_farbe" if map_style == "farbe" else "max_alpha_papier", 78))
        box = cfg.get("bbox_1x", [4130.0, 1650.0, 4880.0, 2150.0])
        self._blit_cloud_world_rect(
            surf, f"clear_{map_style}", base_s, box, view, base_w, base_h, map_w, map_h,
            int(round(max_a * fac)), fast_zoom=fast_zoom,
        )

    def _draw_eruption(self, surf, view, base_w, base_h, map_w, map_h, zoom, now, map_style="papier"):
        strength = self._erupt_strength
        if strength <= 0.01 or self._erupt_glow_outer is None:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        nx = self._erupt_nx_f if map_style in ("farbe", "nacht") else self._erupt_nx
        ny = self._erupt_ny_f if map_style in ("farbe", "nacht") else self._erupt_ny
        sx = (nx * base_w - vx) / vw * map_w
        sy = (ny * base_h - vy) / vh * map_h
        if sx < -100 or sx > map_w + 100 or sy < -100 or sy > map_h + 100:
            return

        ix, iy = int(round(sx)), int(round(sy))
        sc = max(0.70, min(1.85, 0.65 + zoom * 0.32))
        ec = self._erupt_cfg.get("colors", {})
        c_spark = tuple(ec.get("spark", (255, 162, 48)))
        c_core = tuple(ec.get("magma_core", (255, 204, 72)))

        # 1. Aufsteigende Aschewolke direkt über dem Krater
        ash_sz = int(round((54.0 + 8.0 * math.sin(now * 3.4)) * sc))
        spr_a = self._scaled_sprite("erupt_ash", self._erupt_ash, ash_sz)
        spr_a.set_alpha(min(255, int(round(165 * strength))))
        surf.blit(spr_a, (ix - spr_a.get_width() // 2 + int(4 * sc), iy - spr_a.get_height() // 2 - int(16 * sc)))

        # 2. Weicher roter Magmaschein direkt am Kratermund
        pulse = 0.88 + 0.12 * math.sin(now * 8.5)
        out_sz = int(round((52.0 + 8.0 * math.sin(now * 6.4)) * sc))
        spr_o = self._scaled_sprite("erupt_out", self._erupt_glow_outer, out_sz)
        spr_o.set_alpha(min(255, int(round(225 * strength * pulse))))
        surf.blit(spr_o, (ix - spr_o.get_width() // 2, iy - spr_o.get_height() // 2 - int(4 * sc)))

        # 3. Vorgebackene, 4x-übersampelte organische Feuerfontäne (Basis sitzt exakt IM Krater bei y = iy!)
        pw = int(round((34.0 + 3.0 * math.sin(now * 9.0)) * sc))
        ph = int(round((38.0 + 5.0 * math.sin(now * 10.5)) * sc))
        spr_p = self._scaled_rect_sprite("erupt_plume", self._erupt_plume_base, pw, ph)
        spr_p.set_alpha(min(255, int(round(248 * strength))))
        # Basis im Sprite liegt bei 0.78 * ph -> exakt auf Kratermitte (ix, iy) ausrichten!
        surf.blit(spr_p, (ix - spr_p.get_width() // 2, iy - int(round(spr_p.get_height() * 0.78))))

        # 4. Feine organische Glut-Funken direkt aus dem Krater aufsteigend
        for ang, spd, ph_s in self._erupt_sparks:
            t = (now * spd * 0.95 + ph_s) % 1.0
            dist = (3.0 + 24.0 * t) * sc
            px = ix + math.cos(ang) * dist
            py = iy - 1.0 * sc + math.sin(ang) * dist + (t * t * 11.0 * sc)
            col = c_core if t < 0.32 else c_spark
            r_sp = 1 if (t > 0.45 or sc < 1.2) else 2
            pygame.draw.circle(surf, col, (int(round(px)), int(round(py))), r_sp)

    def shadow_state(self, day):
        """
        Liefert (reach, alpha_factor) für den Schatten aus Mordor an Story-Tag `day`:
          - Vor start_day (10. März, Tag 170): (0.0, 0.0)
          - start_day..peak_day (10.–14. März): Ausbreitung von Mordor nach Westen bis Rohan
          - end_day..end_day+recede_span (15. März): Rückzug nach Osten und Auflösen
        """
        scfg = self._shadow_cfg
        if not scfg or self._shadow_cloud_main is None:
            return 0.0, 0.0
        d0 = float(scfg.get("start_day", 170.0))
        dp = float(scfg.get("peak_day", 174.0))
        d1 = float(scfg.get("end_day", 175.0))
        rec_span = max(0.25, float(scfg.get("recede_span_days", 0.95)))
        if day < d0 or day >= d1 + rec_span:
            return 0.0, 0.0

        if day <= dp:
            u = (day - d0) / max(0.1, dp - d0)
            # Bereits am 10. März („Tag ohne Morgen“) zieht eine erste dunkle Wand über Mordor/Ithilien
            reach = 0.22 + 0.78 * _smoothstep(u)
            alpha = 0.48 + 0.52 * _smoothstep(min(1.0, u * 1.4))
            return reach, alpha
        if day <= d1:
            return 1.0, 1.0
        # 15. März: im Laufe des Tages Rückzug nach Osten
        r = (day - d1) / rec_span
        reach = max(0.0, 1.0 - _smoothstep(r) * 0.88)
        alpha = max(0.0, 1.0 - _smoothstep(r))
        return reach, alpha

    def _blit_cloud_world_rect(
        self, surf, cache_tag, cloud_surf, box_1x, view, base_w, base_h, map_w, map_h, alpha_i, fast_zoom,
    ):
        if alpha_i <= 1:
            return
        x0, y0, x1, y1 = box_1x
        bx0 = (x0 / self.map_w) * base_w
        by0 = (y0 / self.map_h) * base_h
        bx1 = (x1 / self.map_w) * base_w
        by1 = (y1 / self.map_h) * base_h
        bw = bx1 - bx0
        bh = by1 - by0
        if bw <= 0 or bh <= 0:
            return

        vx, vy, vw, vh = view
        ix0, iy0 = max(vx, bx0), max(vy, by0)
        ix1, iy1 = min(vx + vw, bx1), min(vy + vh, by1)
        if ix1 <= ix0 or iy1 <= iy0:
            return

        full_dw = int(round(bw / vw * map_w))
        full_dh = int(round(bh / vh * map_h))
        if not fast_zoom and 8 <= full_dw <= 1650 and 8 <= full_dh <= 1150:
            # Pan-Cache: skaliert die weiche Wolke nur bei Zoom-/Größenänderung, beim Schieben reiner 1:1-Blit!
            qw = max(8, int(round(full_dw / 6.0)) * 6)
            qh = max(8, int(round(full_dh / 6.0)) * 6)
            ck = (cache_tag, qw, qh)
            scaled = self._shadow_scaled_cache.get(ck)
            if scaled is None:
                if len(self._shadow_scaled_cache) > 12:
                    self._shadow_scaled_cache.clear()
                scaled = pygame.transform.smoothscale(cloud_surf, (qw, qh))
                self._shadow_scaled_cache[ck] = scaled
            dx0 = int(round((bx0 - vx) / vw * map_w))
            dy0 = int(round((by0 - vy) / vh * map_h))
            scaled.set_alpha(max(0, min(255, alpha_i)))
            surf.blit(scaled, (dx0, dy0))
            return

        cw, ch = cloud_surf.get_size()
        sx0 = max(0, min(cw - 1, int(math.floor((ix0 - bx0) / bw * cw))))
        sy0 = max(0, min(ch - 1, int(math.floor((iy0 - by0) / bh * ch))))
        sx1 = max(sx0 + 1, min(cw, int(math.ceil((ix1 - bx0) / bw * cw))))
        sy1 = max(sy0 + 1, min(ch, int(math.ceil((iy1 - by0) / bh * ch))))

        dx0 = int(round((ix0 - vx) / vw * map_w))
        dy0 = int(round((iy0 - vy) / vh * map_h))
        dx1 = int(round((ix1 - vx) / vw * map_w))
        dy1 = int(round((iy1 - vy) / vh * map_h))
        dw, dh = dx1 - dx0, dy1 - dy0
        if dw <= 0 or dh <= 0:
            return

        sub = cloud_surf.subsurface(pygame.Rect(sx0, sy0, sx1 - sx0, sy1 - sy0))
        scaled = pygame.transform.scale(sub, (dw, dh)) if fast_zoom else pygame.transform.smoothscale(sub, (dw, dh))
        scaled.set_alpha(max(0, min(255, alpha_i)))
        surf.blit(scaled, (dx0, dy0))

    def _draw_mount_doom_crater_glow(self, surf, view, base_w, base_h, map_w, map_h, zoom, day, map_style, now, fast_zoom=False):
        """Malt organisch atmende Kaldera-Glut, aufsteigende Rauchschwaden & Fünkchen exakt in den
        Krater des eingezeichneten Schicksalsbergs (bis Tag 185,85; danach ruhiger erloschener Berg).
        """
        if not self._erupt_cfg or self._erupt_glow_outer is None or self._crater_caldera is None:
            return
        d_end = float(self._erupt_cfg.get("day", 185.0)) + float(self._erupt_cfg.get("window_end_offset", 0.85))
        if day > d_end:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        nx = self._erupt_nx_f if map_style in ("farbe", "nacht") else self._erupt_nx
        ny = self._erupt_ny_f if map_style in ("farbe", "nacht") else self._erupt_ny
        sx = (nx * base_w - vx) / vw * map_w
        sy = (ny * base_h - vy) / vh * map_h
        r_px = max(3.0, (self._crater_r_norm * base_w) / vw * map_w)
        if sx < -r_px * 6 or sx > map_w + r_px * 6 or sy < -r_px * 6 or sy > map_h + r_px * 6:
            return

        ix, iy = int(round(sx)), int(round(sy))
        flick = 0.85 + 0.10 * math.sin(now * 2.1) + 0.05 * math.sin(now * 4.7)

        # 1. Weich atmender äußerer Vulkanschein
        glow_sz = max(12, int(round(r_px * (4.2 if map_style in ("farbe", "nacht") else 3.2))))
        spr_o = self._scaled_sprite("md_amb_out", self._erupt_glow_outer, glow_sz)
        spr_o.set_alpha(min(255, int(round((195 if map_style in ("farbe", "nacht") else 155) * flick))))
        surf.blit(spr_o, (ix - spr_o.get_width() // 2, iy - spr_o.get_height() // 2))

        # 2. Organische Kaldera-Glut mit zerklüfteter Unterlippe direkt im Kraterbecken (keine harte Ellipse)
        cal_w = max(8, int(round(r_px * 2.35)))
        cal_h = max(4, int(round(r_px * 1.25)))
        spr_c = self._scaled_rect_sprite("md_caldera", self._crater_caldera, cal_w, cal_h)
        spr_c.set_alpha(min(255, int(round((238 if map_style in ("farbe", "nacht") else 212) * flick))))
        surf.blit(spr_c, (ix - spr_c.get_width() // 2, iy - spr_c.get_height() // 2))

        # 3. Kontinuierlich aufsteigende & ostwärts verwehende Asche-Rauchschwaden
        if self._smoke_wisp is not None:
            n_wisps = 1 if fast_zoom else 4
            base_a = 155 if map_style == "farbe" else (120 if map_style == "nacht" else 112)
            for wi in range(n_wisps):
                t = (now * 0.24 + wi / float(max(1, n_wisps))) % 1.0
                env_a = math.sin(math.pi * t) ** 0.85
                wx = sx + r_px * (0.25 + 2.65 * t) + math.sin(now * 1.1 + wi * 1.9) * r_px * 0.28 * t
                wy = sy - r_px * (0.35 + 3.25 * (t ** 0.88))
                w_sz = max(8, int(round(r_px * (1.45 + 2.35 * t))))
                spr_w = self._scaled_sprite("md_wisp", self._smoke_wisp, w_sz)
                spr_w.set_alpha(min(255, int(round(base_a * env_a))))
                surf.blit(spr_w, (int(round(wx)) - spr_w.get_width() // 2, int(round(wy)) - spr_w.get_height() // 2))

        # 4. Im Detail-Zoom: winzige träge Glut-Fünkchen in der Rauchfahne
        if zoom >= 1.45 and not fast_zoom:
            for ux_s, spd_s, ph_s in self._crater_sparks:
                t_sp = (now * spd_s + ph_s) % 1.0
                fade_s = math.sin(math.pi * t_sp)
                if fade_s < 0.22:
                    continue
                fx = sx + r_px * (ux_s + 1.05 * t_sp) + math.sin(now * 2.4 + ph_s * 6.0) * r_px * 0.18
                fy = sy - r_px * (0.25 + 2.15 * t_sp)
                col_s = (255, 198, 72) if t_sp < 0.40 else (218, 86, 30)
                pygame.draw.circle(surf, col_s, (int(round(fx)), int(round(fy))), 1 if zoom < 2.6 else 2)

    def helms_deep_storm_state(self, day):
        """Liefert (progress 0..1 von Isengart->Helms Klamm, alpha 0..1) für Sarumans Sturmregen."""
        cfg = self._hd_storm_cfg
        if not cfg or self._hd_cloud_main is None:
            return (0.0, 0.0)
        d0 = float(cfg.get("start_day", 162.3))
        d_arr = float(cfg.get("arrive_day", 163.1))
        d_end = float(cfg.get("end_day", 163.95))
        fade_span = max(0.12, float(cfg.get("fade_span_days", 0.40)))
        if day < d0 or day > d_end + fade_span:
            return (0.0, 0.0)
        if day <= d_arr:
            u = _smoothstep((day - d0) / max(0.1, d_arr - d0))
            alpha = 0.25 + 0.75 * _smoothstep((day - d0) / max(0.1, (d_arr - d0) * 0.55))
            return (u, min(1.0, alpha))
        if day <= d_end:
            return (1.0, 1.0)
        u_out = (day - d_end) / fade_span
        return (1.0, max(0.0, 1.0 - _smoothstep(u_out)))

    def _draw_helms_deep_storm_clouds(self, surf, view, base_w, base_h, map_w, map_h, day, map_style, now, fast_zoom=False):
        reach, alpha_f = self.helms_deep_storm_state(day)
        if alpha_f <= 0.01 or self._hd_cloud_main is None:
            return
        cfg = self._hd_storm_cfg
        b_start = cfg.get("bbox_1x_start", [3485.0, 1495.0, 3578.0, 1578.0])
        b_peak = cfg.get("bbox_1x_peak", [3455.0, 1565.0, 3695.0, 1735.0])
        box = [b_start[i] + (b_peak[i] - b_start[i]) * reach for i in range(4)]

        if map_style == "nacht":
            max_a = float(cfg.get("max_alpha_nacht", 124))
        elif map_style == "farbe":
            max_a = float(cfg.get("max_alpha_farbe", 166))
        else:
            max_a = float(cfg.get("max_alpha_papier", 152))

        drift_spd = float(cfg.get("drift_px_per_sec", 7.0))
        dx = math.sin(now * 0.34) * drift_spd * 1.15
        dy = math.cos(now * 0.27) * drift_spd * 0.85
        box_main = [box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy]
        self._blit_cloud_world_rect(
            surf, "hd_main", self._hd_cloud_main, box_main, view, base_w, base_h, map_w, map_h,
            int(round(max_a * alpha_f)), fast_zoom=fast_zoom,
        )
        if not fast_zoom and self._hd_cloud_wisp is not None:
            dx2 = math.cos(now * 0.45 + 0.9) * drift_spd * 1.65
            dy2 = math.sin(now * 0.38 + 0.4) * drift_spd * 1.10
            box_wisp = [
                box[0] + 14.0 + dx2,
                box[1] + 10.0 + dy2,
                box[2] - 12.0 + dx2,
                box[3] - 10.0 + dy2,
            ]
            self._blit_cloud_world_rect(
                surf, "hd_wisp", self._hd_cloud_wisp, box_wisp, view, base_w, base_h, map_w, map_h,
                int(round(max_a * 0.56 * alpha_f)), fast_zoom=False,
            )

    def _draw_helms_deep_rain(self, surf, view, base_w, base_h, map_w, map_h, zoom, day, map_style, now, fast_zoom=False):
        reach, alpha_f = self.helms_deep_storm_state(day)
        if alpha_f <= 0.05 or not self._hd_rain_drops:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        cfg = self._hd_storm_cfg
        b_start = cfg.get("bbox_1x_start", [3485.0, 1495.0, 3578.0, 1578.0])
        b_peak = cfg.get("bbox_1x_peak", [3455.0, 1565.0, 3695.0, 1735.0])
        box = [b_start[i] + (b_peak[i] - b_start[i]) * reach for i in range(4)]

        cx_w = (box[0] + box[2]) * 0.5 / self.map_w * base_w
        cy_w = (box[1] + box[3]) * 0.5 / self.map_h * base_h
        rx_w = (box[2] - box[0]) * 0.44 / self.map_w * base_w
        ry_w = (box[3] - box[1]) * 0.44 / self.map_h * base_h

        sx_c = (cx_w - vx) / vw * map_w
        sy_c = (cy_w - vy) / vh * map_h
        rx_px = rx_w / vw * map_w
        ry_px = ry_w / vh * map_h
        if sx_c + rx_px < -20 or sx_c - rx_px > map_w + 20 or sy_c + ry_px < -20 or sy_c - ry_px > map_h + 20:
            return

        # Seltenes, sehr dezentes Wetterleuchten tief in der Wolke auf Höhepunkt der Belagerung
        if not fast_zoom and reach > 0.72 and self._hd_flash_glow is not None:
            cyc = (now * 0.23) % 1.0
            if 0.0 <= cyc < 0.032:
                pulse = math.sin(cyc / 0.032 * math.pi)
                fl_sz = max(24, int(round(min(rx_px, ry_px) * 1.15)))
                spr_fl = self._scaled_sprite("hd_flash", self._hd_flash_glow, fl_sz)
                spr_fl.set_alpha(int(round(88 * pulse * alpha_f)))
                fx_off = int(round(math.sin(int(now * 0.23) * 3.7) * rx_px * 0.25))
                fy_off = int(round(math.cos(int(now * 0.23) * 2.9) * ry_px * 0.20))
                surf.blit(spr_fl, (int(round(sx_c)) + fx_off - spr_fl.get_width() // 2, int(round(sy_c)) + fy_off - spr_fl.get_height() // 2))

        # Schräge Regenstriche im Windwinkel (von Nordwest / Isengart nach Südost)
        hc = cfg.get("colors", {})
        c_rain = tuple(hc.get("rain_light", (188, 204, 224))) if map_style == "nacht" else tuple(hc.get("rain_dark", (54, 66, 86)))
        c_hi = tuple(hc.get("rain_light", (188, 204, 224)))
        base_len = max(5.0, min(18.0, 5.5 + zoom * 3.8))
        wind_x = 0.34
        wind_y = 0.94
        rain_a = int(round((152 if map_style == "nacht" else 138) * alpha_f))
        if rain_a <= 8:
            return

        pad_r = int(math.ceil(base_len)) + 4
        ov_x0 = max(0, int(math.floor(sx_c - rx_px)) - pad_r)
        ov_y0 = max(0, int(math.floor(sy_c - ry_px)) - pad_r)
        ov_x1 = min(map_w, int(math.ceil(sx_c + rx_px)) + pad_r)
        ov_y1 = min(map_h, int(math.ceil(sy_c + ry_px)) + pad_r)
        ov_w = ov_x1 - ov_x0
        ov_h = ov_y1 - ov_y0
        if ov_w <= 4 or ov_h <= 4:
            return
        ov = pygame.Surface((ov_w, ov_h), pygame.SRCALPHA)
        step_skip = 2 if (fast_zoom or zoom < 1.15) else 1
        for idx, (u, v, spd, ln_k, ph) in enumerate(self._hd_rain_drops):
            if step_skip > 1 and (idx % step_skip):
                continue
            # Kontinuierliches Fallen durch die Wolken-Ellipse
            fall = (now * spd + ph) % 1.0
            pu = u + (fall - 0.5) * 0.24
            pv = v + (fall - 0.5) * 0.68
            r2 = pu * pu + pv * pv
            if r2 > 0.98:
                continue
            edge_k = max(0.0, 1.0 - r2)
            px = (sx_c + pu * rx_px) - ov_x0
            py = (sy_c + pv * ry_px) - ov_y0
            ln = base_len * ln_k * (0.65 + 0.35 * edge_k)
            a_drop = int(round(rain_a * (0.45 + 0.55 * edge_k)))
            col = (*c_hi, a_drop) if (idx % 4 == 0 and map_style != "nacht") else (*c_rain, a_drop)
            pygame.draw.line(ov, col, (px, py), (px + wind_x * ln, py + wind_y * ln), 1)
        surf.blit(ov, (ov_x0, ov_y0))

    def draw_under_routes(
        self, surf, view, base_w, base_h, map_w, map_h, zoom, day, minute,
        map_style="papier", fast_zoom=False,
    ):
        """Ebene über Karte/Grenzen, aber UNTER Routen, Siegeln und Namen (Kraterglut, Schatten, Sturmregen, Aufklaren)."""
        now = time.perf_counter()
        # Sarumans dunkle Regenwolke (zieht von Isengart über Helms Klamm & das gesamte Klammtal)
        self._draw_helms_deep_storm_clouds(surf, view, base_w, base_h, map_w, map_h, day, map_style, now, fast_zoom=fast_zoom)
        # Aktive rote Kraterglut direkt auf dem in die Karte gezeichneten Schicksalsberg (bis Tag 185,85)
        self._draw_mount_doom_crater_glow(surf, view, base_w, base_h, map_w, map_h, zoom, day, map_style, now, fast_zoom=fast_zoom)
        # Nach dem Fall Saurons (Tag >= 185,85): Mordor klart sichtbar auf
        self._draw_mordor_clearing(surf, view, base_w, base_h, map_w, map_h, day, map_style, fast_zoom)

        reach, alpha_f = self.shadow_state(day)
        if alpha_f <= 0.01 or self._shadow_cloud_main is None:
            return
        scfg = self._shadow_cfg
        b_start = scfg.get("bbox_1x_start", [4210.0, 1710.0, 4490.0, 1940.0])
        b_peak = scfg.get("bbox_1x_peak", [3480.0, 1520.0, 4690.0, 2210.0])
        box = [b_start[i] + (b_peak[i] - b_start[i]) * reach for i in range(4)]

        max_a = float(scfg.get("max_alpha_farbe" if map_style in ("farbe", "nacht") else "max_alpha_papier", 174))
        drift_spd = float(scfg.get("drift_px_per_sec", 8.5))
        # Sanftes, langsames Treiben nach Westen von Barad-dûr aus
        drift_x = math.sin(now * 0.22) * drift_spd * 1.4
        drift_y = math.cos(now * 0.17) * drift_spd * 0.65

        box_main = [box[0] - drift_x, box[1] + drift_y, box[2] - drift_x, box[3] + drift_y]
        self._blit_cloud_world_rect(
            surf, "main", self._shadow_cloud_main, box_main, view, base_w, base_h, map_w, map_h,
            int(round(max_a * alpha_f)), fast_zoom=fast_zoom,
        )
        # Zweite, leicht versetzte Schwaden-Schicht für organische Tiefenbewegung
        if not fast_zoom and self._shadow_cloud_wisp is not None:
            drift2_x = math.cos(now * 0.31 + 1.2) * drift_spd * 2.1
            drift2_y = math.sin(now * 0.24 + 0.5) * drift_spd * 1.1
            box_wisp = [
                box[0] + 35.0 - drift2_x,
                box[1] + 22.0 + drift2_y,
                box[2] - 25.0 - drift2_x,
                box[3] - 28.0 + drift2_y,
            ]
            self._blit_cloud_world_rect(
                surf, "wisp", self._shadow_cloud_wisp, box_wisp, view, base_w, base_h, map_w, map_h,
                int(round(max_a * 0.48 * alpha_f)), fast_zoom=False,
            )

    def storm_intensity(self, day):
        """Intensität 0..1 des Schneesturms am Caradhras (11.–12. Jan. 3019 = Tage 110..111)."""
        cfg = self._storm_cfg
        if not cfg or self._snow_swirl is None:
            return 0.0
        d0 = float(cfg.get("start_day", 110.0))
        d1 = float(cfg.get("end_day", 111.0)) + float(cfg.get("end_exclusive_margin", 1.0))
        if day < d0 or day >= d1:
            return 0.0
        span = max(0.2, d1 - d0)
        # Rascher Aufbau zu Beginn des 11. Jan., klares Abklingen am Ende des 12. Jan.
        ramp_in = _smoothstep((day - d0) / min(0.18, span * 0.2)) if day < d0 + 0.18 else 1.0
        ramp_out = _smoothstep((d1 - day) / min(0.22, span * 0.22)) if day > d1 - 0.22 else 1.0
        return max(0.35, min(1.0, ramp_in * ramp_out))

    def _draw_caradhras_storm(self, surf, view, base_w, base_h, map_w, map_h, zoom, day, now, fast_zoom=False):
        inten = self.storm_intensity(day)
        if inten <= 0.01 or self._snow_swirl is None:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        bx = self._storm_nx * base_w
        by = self._storm_ny * base_h
        sx = (bx - vx) / vw * map_w
        sy = (by - vy) / vh * map_h
        screen_r = (self._storm_r_norm * base_w) / vw * map_w
        detail_zoom = float(self._storm_cfg.get("detail_zoom", 1.5))

        if zoom < detail_zoom:
            draw_r = max(14.0, screen_r * 0.95)
        else:
            draw_r = max(22.0, screen_r * 1.15)

        if sx < -draw_r - 16 or sx > map_w + draw_r + 16 or sy < -draw_r - 16 or sy > map_h + draw_r + 16:
            return

        ix, iy = int(round(sx)), int(round(sy))
        st_cols = self._storm_cfg.get("colors", {})
        c_flake = tuple(st_cols.get("flake", (255, 255, 255)))
        c_streak = tuple(st_cols.get("streak", (216, 232, 248)))
        c_swirl = tuple(st_cols.get("swirl", (236, 244, 255)))

        if zoom < detail_zoom:
            # Unter Zoom 1,5: kleiner, klar erkennbarer weißer Wirbel über dem Pass
            sz = max(24, int(round(draw_r * 2.0)))
            spr = self._scaled_sprite("snow_small", self._snow_swirl, sz)
            spr.set_alpha(int(round(165 * inten)))
            ox = int(round(math.cos(now * 1.1) * 1.8))
            oy = int(round(math.sin(now * 0.9) * 1.2))
            surf.blit(spr, (ix - spr.get_width() // 2 + ox, iy - spr.get_height() // 2 + oy))
            # Zwei feine gebogene Wind-Schleifen als Wirbel-Andeutung
            arc_r = max(7, int(round(draw_r * 0.58)))
            rot = (now * 1.25) % (math.pi * 2.0)
            for k in range(2):
                a0 = rot + k * math.pi
                pts = []
                for step in range(9):
                    u = step / 8.0
                    ang = a0 + u * 2.1
                    rr = arc_r * (0.45 + 0.55 * u)
                    pts.append((ix + math.cos(ang) * rr, iy + math.sin(ang) * rr))
                pygame.draw.lines(surf, c_swirl, False, pts, 1)
            return

        # Ab Zoom >= 1,5: volle weiße Schneeschleier und wehende Flocken im Umkreis des Passes
        sz_main = max(44, min(260, int(round(draw_r * 2.05))))
        spr1 = self._scaled_sprite("snow_main", self._snow_swirl, sz_main)
        drift1_x = math.sin(now * 0.85) * (draw_r * 0.14)
        drift1_y = math.cos(now * 0.65) * (draw_r * 0.08)
        spr1.set_alpha(int(round(175 * inten)))
        surf.blit(spr1, (int(round(ix - spr1.get_width() / 2 + drift1_x)),
                         int(round(iy - spr1.get_height() / 2 + drift1_y))))

        if not fast_zoom:
            sz_sub = max(36, min(220, int(round(draw_r * 1.55))))
            spr2 = self._scaled_sprite("snow_sub", self._snow_swirl, sz_sub)
            drift2_x = math.cos(now * 1.15 + 1.4) * (draw_r * 0.18)
            drift2_y = math.sin(now * 0.95 + 0.7) * (draw_r * 0.12)
            spr2.set_alpha(int(round(135 * inten)))
            surf.blit(spr2, (int(round(ix - spr2.get_width() / 2 + drift2_x)),
                             int(round(iy - spr2.get_height() / 2 + drift2_y))))

        # Wehende Schneeflocken und feine Windschlieren (diagonal nach SW treibend, im Passkreis gehalten)
        wind_x, wind_y = -0.92, 0.39
        rad_lim = draw_r * 0.92
        for u0, v0, spd, sz_f, is_streak, ph in self._snow_flakes:
            # Kontinuierliches Wrappen im lokalen Pass-Quadrat (-1..1), dann kreisförmig begrenzen
            t_shift = now * spd
            fu = ((u0 + wind_x * t_shift + 1.0) % 2.0) - 1.0
            fv = ((v0 + wind_y * t_shift + 0.10 * math.sin(now * 2.6 + ph) + 1.0) % 2.0) - 1.0
            d2 = fu * fu + fv * fv
            if d2 > 0.92:
                continue
            fx = ix + fu * rad_lim
            fy = iy + fv * rad_lim
            if is_streak:
                slen = max(4.0, min(11.0, draw_r * 0.13))
                pygame.draw.line(
                    surf, c_streak,
                    (int(round(fx)), int(round(fy))),
                    (int(round(fx - wind_x * slen)), int(round(fy - wind_y * slen))),
                    1,
                )
            else:
                r_dot = max(1, int(round(sz_f * min(1.6, 0.75 + zoom * 0.22))))
                pygame.draw.circle(surf, c_flake, (int(round(fx)), int(round(fy))), r_dot)

    def _draw_eye(self, surf, view, base_w, base_h, map_w, map_h, zoom, now, fast_zoom=False):
        st = self._eye_active_state
        if st is None or self._eye_glow_outer is None:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        sx_scale = map_w / vw
        sy_scale = map_h / vh
        ecols = self._eye_cfg.get("colors", {})
        c_core = tuple(ecols.get("glow_core", (255, 118, 36)))
        c_pupil = tuple(ecols.get("pupil", (24, 8, 8)))
        c_ring = tuple(ecols.get("ring", (228, 46, 36)))
        c_ash = tuple(ecols.get("ash", (74, 62, 58)))

        cx1, cy1 = dark_tower_crown_world_1x()
        bd_x = (cx1 / self.map_w * base_w - vx) * sx_scale
        bd_y = (cy1 / self.map_h * base_h - vy) * sy_scale
        scale_z = max(0.75, min(1.65, 0.72 + zoom * 0.26))

        kind = st[0]
        if kind == "extinction":
            u = max(0.0, min(1.0, float(st[1])))
            if -80 <= bd_x <= map_w + 80 and -80 <= bd_y <= map_h + 80:
                ix, iy = int(round(bd_x)), int(round(bd_y))
                # Zusammenfallendes rotes Glühen + sich auflösender dunkler Aschering
                collapse = max(0.0, 1.0 - u)
                if collapse > 0.05:
                    sz = max(6, int(round(34.0 * scale_z * (0.25 + 0.85 * collapse))))
                    spr = self._scaled_sprite("eye_out", self._eye_glow_outer, sz)
                    spr.set_alpha(int(round(220 * (collapse ** 1.3))))
                    surf.blit(spr, (ix - spr.get_width() // 2, iy - spr.get_height() // 2))
                ash_r = max(4, int(round((7.0 + 26.0 * u) * scale_z)))
                ash_alpha = int(round(170 * (1.0 - u)))
                if ash_alpha > 8:
                    ring_surf = pygame.Surface((ash_r * 2 + 8, ash_r * 2 + 8), pygame.SRCALPHA)
                    rc = ash_r + 4
                    pygame.draw.circle(ring_surf, (*c_ash, ash_alpha), (rc, rc), ash_r, max(2, int(round(3 * (1.0 - u * 0.6)))))
                    surf.blit(ring_surf, (ix - rc, iy - rc))
            return

        # kind == "pulse"
        _, moment, env = st
        pulse = 0.82 + 0.18 * math.sin(now * 5.6)
        strength = max(0.0, min(1.2, env * pulse))

        # 1. Pulsierender roter Schein + filigranes 4x-übersampeltes Flammenauge über Barad-dûr
        if -120 <= bd_x <= map_w + 120 and -120 <= bd_y <= map_h + 120:
            ix, iy = int(round(bd_x)), int(round(bd_y))
            outer_sz = int(round((38.0 + 7.0 * math.sin(now * 5.6)) * scale_z))
            spr_o = self._scaled_sprite("eye_out", self._eye_glow_outer, outer_sz)
            spr_o.set_alpha(min(255, int(round(230 * strength))))
            surf.blit(spr_o, (ix - spr_o.get_width() // 2, iy - spr_o.get_height() // 2))

            eye_w = int(round((15.5 + 1.8 * math.sin(now * 5.6)) * scale_z))
            eye_h = int(round(eye_w * (42.0 / 64.0)))
            spr_e = self._scaled_rect_sprite("eye_filigree", self._eye_sprite_base, eye_w, eye_h)
            spr_e.set_alpha(min(255, int(round(250 * min(1.0, env * 1.1)))))
            surf.blit(spr_e, (ix - spr_e.get_width() // 2, iy - spr_e.get_height() // 2))

        # 2. Kurzer pulsierender roter Ring um die Person mit dem Ring
        rb_x = (moment["nx"] * base_w - vx) * sx_scale
        rb_y = (moment["ny"] * base_h - vy) * sy_scale
        if -70 <= rb_x <= map_w + 70 and -70 <= rb_y <= map_h + 70:
            rx, ry = int(round(rb_x)), int(round(rb_y))
            halo_sz = int(round((34.0 + 6.0 * math.sin(now * 5.6)) * scale_z))
            spr_r = self._scaled_sprite("eye_ring_glow", self._ring_glow, halo_sz)
            spr_r.set_alpha(min(255, int(round(170 * strength))))
            surf.blit(spr_r, (rx - spr_r.get_width() // 2, ry - spr_r.get_height() // 2))

            # Zwei feine pulsierende rote Ringe um das Siegel des Ringträgers
            r1 = max(12, int(round((14.5 + 2.4 * math.sin(now * 5.6)) * scale_z)))
            wave = (now * 0.95) % 1.0
            r2 = max(r1 + 2, int(round((14.0 + 14.0 * wave) * scale_z)))
            dim = r2 * 2 + 8
            rsurf = pygame.Surface((dim, dim), pygame.SRCALPHA)
            rc = dim // 2
            a1 = min(255, int(round(230 * strength)))
            a2 = min(255, int(round(150 * (1.0 - wave) * env)))
            pygame.draw.circle(rsurf, (*c_ring, a1), (rc, rc), r1, max(2, int(round(2.0 * min(1.4, scale_z)))))
            if a2 > 10:
                pygame.draw.circle(rsurf, (*c_ring, a2), (rc, rc), r2, 1)
            surf.blit(rsurf, (rx - rc, ry - rc))

    def draw_over_routes(
        self, surf, view, base_w, base_h, map_w, map_h, zoom, day, minute,
        mouse=None, lang="de", fonts=None, map_style="papier", fast_zoom=False,
    ):
        """Zeichnet Leuchtfeuer (C.1), Caradhras-Schneesturm (C.3), Auge (C.4) & Schicksalsberg-Ausbruch."""
        now = time.perf_counter()
        self._draw_caradhras_storm(surf, view, base_w, base_h, map_w, map_h, zoom, day, now, fast_zoom=fast_zoom)
        self._draw_helms_deep_rain(surf, view, base_w, base_h, map_w, map_h, zoom, day, map_style, now, fast_zoom=fast_zoom)
        self._draw_beacons(surf, view, base_w, base_h, map_w, map_h, zoom, now, map_style=map_style)
        self._draw_eruption(surf, view, base_w, base_h, map_w, map_h, zoom, now, map_style=map_style)
        self._draw_eye(surf, view, base_w, base_h, map_w, map_h, zoom, now, fast_zoom=fast_zoom)
        if mouse is not None and fonts is not None and not fast_zoom:
            self._draw_beacon_tooltip(surf, mouse, map_w, map_h, lang, fonts)

    def _draw_beacons(self, surf, view, base_w, base_h, map_w, map_h, zoom, now, map_style="papier"):
        self._beacon_screen_hits.clear()
        if not self._beacon_peaks:
            return
        vx, vy, vw, vh = view
        if vw <= 0 or vh <= 0:
            return
        sx_scale = map_w / vw
        sy_scale = map_h / vh

        bcols = self._beacons_cfg.get("colors", {})
        c_mid = tuple(bcols.get("flame_mid", (248, 138, 36)))
        c_core = tuple(bcols.get("flame_core", (255, 244, 188)))
        c_cairn = tuple(bcols.get("cairn", (74, 58, 44)))
        dark_boost = 1.12 if map_style in ("farbe", "nacht") else 1.0

        # Wenn die 5,5-s-Zündkette aktiv läuft: wandernden goldenen Signal-Funken zwischen Gipfel i und i+1 zeigen
        if self._beacon_chain_start is not None and len(self._beacon_peaks) >= 2:
            chain_dur = max(0.5, float(self._beacons_cfg.get("chain_duration_s", 5.5)))
            step = chain_dur / (len(self._beacon_peaks) - 1)
            elapsed = max(0.0, now - self._beacon_chain_start)
            seg_idx = int(elapsed // step)
            if 0 <= seg_idx < len(self._beacon_peaks) - 1:
                u_seg = (elapsed - seg_idx * step) / step
                p0 = self._beacon_peaks[seg_idx]
                p1 = self._beacon_peaks[seg_idx + 1]
                x0 = (p0["nx"] * base_w - vx) * sx_scale
                y0 = (p0["ny"] * base_h - vy) * sy_scale
                x1 = (p1["nx"] * base_w - vx) * sx_scale
                y1 = (p1["ny"] * base_h - vy) * sy_scale
                arc_h = max(8.0, min(28.0, math.hypot(x1 - x0, y1 - y0) * 0.28))
                tx = x0 + (x1 - x0) * u_seg
                ty = y0 + (y1 - y0) * u_seg - math.sin(u_seg * math.pi) * arc_h
                if -40 <= tx <= map_w + 40 and -40 <= ty <= map_h + 40:
                    spr_w = self._scaled_sprite("b_inner", self._glow_inner, int(round(18 * max(0.8, min(1.6, zoom)))))
                    spr_w.set_alpha(210)
                    surf.blit(spr_w, (int(round(tx)) - spr_w.get_width() // 2, int(round(ty)) - spr_w.get_height() // 2))
                    pygame.draw.circle(surf, c_core, (int(round(tx)), int(round(ty))), max(2, int(round(2.4 * min(1.5, zoom)))))

        for i, pk in enumerate(self._beacon_peaks):
            st = self._beacon_states[i]
            bx = pk["nx"] * base_w
            by = pk["ny"] * base_h
            sx = (bx - vx) * sx_scale
            sy = (by - vy) * sy_scale
            if sx < -40 or sx > map_w + 40 or sy < -40 or sy > map_h + 40:
                continue

            ix, iy = int(round(sx)), int(round(sy))
            if st <= 0.01:
                # Ungzündeter Feuerplatz nur bei hohem Zoom als dezenter Steinpunkt
                if zoom >= 2.2:
                    pygame.draw.circle(surf, c_cairn, (ix, iy), 2)
                continue

            self._beacon_screen_hits.append((ix, iy, pk))
            flare = max(0.0, st - 1.0)
            # Organisches, unabhängiges Flackern je Gipfel
            phase = i * 1.93
            flick = (
                0.88
                + 0.08 * math.sin(now * 6.8 + phase)
                + 0.05 * math.sin(now * 11.7 + phase * 1.7)
            )
            scale_z = max(0.75, min(1.85, 0.72 + zoom * 0.34))
            intensity = min(1.9, (flick + flare * 0.95) * dark_boost)

            # 1. Weicher äußerer Feuerschein (vorgebacken)
            outer_sz = int(round((26.0 + flare * 18.0) * scale_z))
            spr_o = self._scaled_sprite("b_outer", self._glow_outer, outer_sz)
            spr_o.set_alpha(min(255, int(round(195 * min(1.3, intensity)))))
            surf.blit(spr_o, (ix - spr_o.get_width() // 2, iy - spr_o.get_height() // 2))

            # 2. Heller innerer Goldschein (vorgebacken)
            inner_sz = int(round((14.0 + flare * 10.0) * scale_z))
            spr_i = self._scaled_sprite("b_inner", self._glow_inner, inner_sz)
            spr_i.set_alpha(min(255, int(round(225 * min(1.25, intensity)))))
            surf.blit(spr_i, (ix - spr_i.get_width() // 2, iy - spr_i.get_height() // 2 - int(1 * scale_z)))

            # 3. Filigrane, 4x-übersampelte Flammengestalt auf dezenter Feuerstelle
            fw = max(8, int(round(10.5 * scale_z * (1.0 + flare * 0.35))))
            fh = max(10, int(round((13.5 + 1.4 * math.sin(now * 9.3 + phase)) * scale_z * (1.0 + flare * 0.42))))
            pygame.draw.circle(surf, c_cairn, (ix, iy + 1), max(1, int(round(1.8 * scale_z))))
            spr_f = self._scaled_rect_sprite("b_flame", self._beacon_flame_base, fw, fh)
            spr_f.set_alpha(min(255, int(round(248 * min(1.15, intensity)))))
            surf.blit(spr_f, (ix - spr_f.get_width() // 2, iy - int(round(spr_f.get_height() * 0.78))))

    def _draw_beacon_tooltip(self, surf, mouse, map_w, map_h, lang, fonts):
        if not self._beacon_screen_hits:
            return
        mx, my = mouse
        if mx >= map_w or my >= map_h:
            return
        best = None
        best_d = 15.0
        for ix, iy, pk in self._beacon_screen_hits:
            d = math.hypot(mx - ix, my - iy)
            if d < best_d:
                best_d = d
                best = (ix, iy, pk)
        if best is None:
            return

        ix, iy, pk = best
        title = pk["name"].get(lang) or pk["name"].get("de", "")
        sub = (self._beacons_cfg.get("subtitle") or {}).get(lang, "")
        body = (self._beacons_cfg.get("tooltip_lit") or {}).get(lang, "")

        f_title = fonts.get("panel_med") or fonts.get("small")
        f_sub = fonts.get("panel_lbl") or fonts.get("small")
        f_body = fonts.get("panel_sm") or fonts.get("small")

        s_title = f_title.render(title, True, (252, 232, 184))
        s_sub = f_sub.render(sub.upper(), True, (226, 166, 86))
        max_w = max(210, s_title.get_width() + 24, s_sub.get_width() + 24)
        # Wortumbruch für Beschreibung
        words = body.split()
        lines, cur = [], ""
        for w in words:
            cand = f"{cur} {w}".strip()
            if f_body.size(cand)[0] <= max_w - 22 or not cur:
                cur = cand
            else:
                lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
        line_surfs = [f_body.render(ln, True, (224, 214, 194)) for ln in lines]

        pad = 11
        box_w = max(max_w, max((ls.get_width() for ls in line_surfs), default=0) + 2 * pad)
        box_h = pad * 2 + s_sub.get_height() + 2 + s_title.get_height() + 6 + len(line_surfs) * 18

        bx = min(max(10, ix + 16), map_w - box_w - 10)
        by = iy - box_h - 12
        if by < 10:
            by = min(map_h - box_h - 10, iy + 18)

        card = pygame.Surface((box_w, box_h), pygame.SRCALPHA)
        pygame.draw.rect(card, (28, 22, 18, 236), (0, 0, box_w, box_h), border_radius=6)
        pygame.draw.rect(card, (214, 148, 64, 220), (0, 0, box_w, box_h), 1, border_radius=6)
        y = pad
        card.blit(s_sub, (pad, y))
        y += s_sub.get_height() + 2
        card.blit(s_title, (pad, y))
        y += s_title.get_height() + 6
        for ls in line_surfs:
            card.blit(ls, (pad, y))
            y += 18
        surf.blit(card, (bx, by))
