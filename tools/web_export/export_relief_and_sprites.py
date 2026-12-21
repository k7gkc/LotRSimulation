#!/usr/bin/env python3
"""
Exportiert für die High-Res Vektor-Mittelerde-Karte (MapLibre GL JS):

  Teil 1 – Weiche Relief- & Aquarell-Basiskacheln:
    .mapcache/web_base/{papier,farbe,nacht}/{z}/{x}/{y}.jpg  (z = 2..6, 512x512, Q=88)
    .mapcache/web_base/meta.json
    Strikt OHNE harte Küstenlinien, Flüsse, Straßen, Grenzen, Symbole oder Texte!

  Teil 2 – High-Res GPU-Sprite-Atlas & Symbol-GeoJSON:
    .mapcache/web_vectors/sprites/{papier,farbe,nacht}/sprite@2x.{png,json} (pixelRatio: 2)
    .mapcache/web_vectors/sprites/{papier,farbe,nacht}/sprite.{png,json}    (pixelRatio: 1)
    .mapcache/web_vectors/symbols.geojson

Alle Ausgaben landen ausschließlich unter .mapcache/.
"""

import argparse
import ast
import copy
import json
import math
import os
import shutil
import sys
import time
from collections import Counter, defaultdict

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

EXPORT_DIR = os.path.dirname(os.path.abspath(__file__))
TOOLS_DIR = os.path.dirname(EXPORT_DIR)
REPO_DIR = os.path.dirname(TOOLS_DIR)

for _p in (REPO_DIR, TOOLS_DIR, EXPORT_DIR):
    if _p not in sys.path:
        sys.path.insert(0, _p)

import proj  # noqa: E402
from map_config import IMPORT_DIR  # noqa: E402
import karte_zeichnen as kz  # noqa: E402
from karte_symbole import build_symbol_bank, make_spiderweb  # noqa: E402
from region_kunst import (  # noqa: E402
    build_regional_symbol_bank,
    build_regional_vignettes,
    make_barad_dur_landmark,
)
from meer_kunst import build_ocean_art_sprites  # noqa: E402

STIL_DIR = os.path.join(REPO_DIR, "assets", "karte_stil")
STIL_JSON = os.path.join(STIL_DIR, "stil.json")
BESIEDLUNG_JSON = os.path.join(REPO_DIR, "besiedlung.json")
KULTURLAND_JSON = os.path.join(REPO_DIR, "kulturland.json")
SCHMUCK_JSON = os.path.join(REPO_DIR, "kartenschmuck.json")
CITY_ICONS_PY = os.path.join(REPO_DIR, "city_icons.py")

MAPCACHE_DIR = os.path.join(REPO_DIR, ".mapcache")
WEB_BASE_DIR = os.path.join(MAPCACHE_DIR, "web_base")
WEB_VECTORS_DIR = os.path.join(MAPCACHE_DIR, "web_vectors")
SPRITES_DIR = os.path.join(WEB_VECTORS_DIR, "sprites")
SYMBOLS_GEOJSON = os.path.join(WEB_VECTORS_DIR, "symbols.geojson")
SYMBOLS_DETAIL_GEOJSON = os.path.join(WEB_VECTORS_DIR, "symbols_detail.geojson")

ALL_STYLES = ("papier", "farbe", "nacht")
BASE_ZOOMS = (2, 3, 4, 5, 6)
TILE_SIZE = 512
JPEG_QUALITY = 88
COMPASS_MAX_PX = 640  # Hochauflösend und dennoch kompakt im 2048/4096-Atlas

BARAD_DUR_POS = (4342.2, 1801.4)

# Namen für kuratierte Hero- und Tier-1-Wahrzeichen (DE, EN)
LANDMARK_NAMES = {
    (4334.9, 882.0): ("Erebor", "Lonely Mountain"),
    (3659.0, 1258.0): ("Caradhras", "Caradhras"),
    (3722.0, 772.0): ("Berg Gundabad", "Mount Gundabad"),
    (4309.0, 1822.0): ("Schicksalsberg", "Mount Doom"),
    (3329.5, 1050.2): ("Wetterspitze", "Weathertop"),
    (2794.0, 1070.9): ("Elostirion", "Elostirion"),
    (3009.2, 920.0): ("Annúminas", "Annúminas"),
    (3153.3, 923.3): ("Fornost Erain", "Fornost Erain"),
    (3470.1, 1328.3): ("Ost-in-Edhil", "Ost-in-Edhil"),
    (3293.1, 1310.9): ("Tharbad", "Tharbad"),
    (3426.0, 654.0): ("Carn Dûm", "Carn Dûm"),
    (4098.5, 1877.5): ("Minas Tirith", "Minas Tirith"),
    (3528.9, 1532.0): ("Isengart", "Isengard"),
    (4205.0, 1846.0): ("Minas Morgul", "Minas Morgul"),
    (3680.8, 1695.0): ("Edoras", "Edoras"),
    (3569.0, 1642.5): ("Helms Klamm", "Helm's Deep"),
    (3648.7, 1055.5): ("Bruchtal", "Rivendell"),
    (3822.0, 1332.5): ("Caras Galadhon", "Caras Galadhon"),
    (3626.0, 1304.0): ("Moria-Westtor", "West Gate"),
    (3697.5, 1296.0): ("Moria-Osttor", "East Gate"),
    (4249.0, 910.5): ("Thranduils Hallen", "Elvenking's Halls"),
    (2726.0, 1017.0): ("Graue Anfurten", "Grey Havens"),
    (3631.0, 2050.0): ("Dol Amroth", "Dol Amroth"),
    (4031.6, 1320.5): ("Dol Guldur", "Dol Guldur"),
    (4134.5, 1872.0): ("Osgiliath", "Osgiliath"),
    (3792.6, 2647.5): ("Umbar", "Umbar"),
    (4215.6, 1704.0): ("Schwarzes Tor", "Black Gate"),
    (2986.1, 1023.5): ("Hobbingen", "Hobbiton"),
    (3205.2, 1045.5): ("Bree", "Bree"),
    (4027.0, 2049.5): ("Pelargir", "Pelargir"),
    # Tier 1 / 2 landmarks
    (3671.0, 1758.0): ("Pfade der Toten", "Paths of the Dead"),
    (4046.0, 1603.0): ("Argonath", "Argonath"),
    (4234.0, 1843.0): ("Cirith Ungol", "Cirith Ungol"),
    (4356.0, 910.0): ("Thal", "Dale"),
    (4348.8, 960.0): ("Seestadt", "Lake-town"),
    (3677.0, 1729.0): ("Dunharg", "Dunharrow"),
    (3664.3, 1789.0): ("Erech", "Erech"),
    (4012.0, 1644.0): ("Amon Hen", "Amon Hen"),
    (4130.0, 1805.0): ("Cair Andros", "Cair Andros"),
    (3735.0, 1707.0): ("Aldburg", "Aldburg"),
    (3757.9, 1838.0): ("Calembel", "Calembel"),
    (3850.0, 2034.0): ("Linhir", "Linhir"),
    (3815.1, 1871.5): ("Ethring", "Ethring"),
    (3841.6, 1952.0): ("Tarnost", "Tarnost"),
    (2455.4, 1020.0): ("Forlond", "Forlond"),
    (2588.2, 1157.0): ("Harlond (Lindon)", "Harlond (Lindon)"),
    (3916.3, 832.5): ("Framsburg", "Framsburg"),
    (4194.3, 1747.0): ("Durthang", "Durthang"),
    (4236.8, 1745.5): ("Carach Angren", "Carach Angren"),
    # Hobbit-Wahrzeichen
    (3985.1, 1018.0): ("Beorns Haus", "Beorn's Hall"),
    (3542.0, 1036.0): ("Die drei Steintrolle", "Three Stone Trolls"),
    (3804.0, 1016.0): ("Höhlen des Goblinkönigs", "Goblin-town"),
    (3970.4, 994.0): ("Carrock", "The Carrock"),
}

VIGNETTE_NAMES = {
    "withered_dragon": ("Drache der Verdorrten Heide", "Dragon of the Withered Heath"),
    "grey_mtns_cold_drake": ("Kaltdrache der Grauen Berge", "Cold-drake of the Grey Mountains"),
    "east_wyrm": ("Nordwyrm des Ostens", "Northern Wyrm of the East"),
    "harad_mumakil": ("Mûmakil von Nah-Harad", "Mûmakil of Near Harad"),
    "mumakan_mumakil": ("Mûmakil von Mûmakan", "Mûmakil of Mûmakan"),
}

MAJOR_JOURNEY_KEYS = {
    "Hobbingen", "Bree", "Bruchtal", "Moria-Westtor", "Moria-Osttor",
    "Caras Galadhon", "Edoras", "Helms Klamm", "Isengart",
    "Minas Tirith", "Osgiliath", "Minas Morgul", "Barad-dûr", "Schicksalsberg",
}


# --------------------------------------------------------------------------- Hilfsfunktionen
def _load_stil(mode):
    with open(STIL_JSON, encoding="utf-8") as f:
        stil = json.load(f)
    if mode == "farbe":
        kz._apply_farbe_palette(stil)
    elif mode == "nacht":
        kz._apply_nacht_palette(stil)
        # Tiefes, edles Mitternachts-Indigo-Pergament
        f = stil["farben"]
        f["pergament_hell"] = [46, 46, 54]
        f["pergament_basis"] = [32, 33, 42]
        f["pergament_fleck"] = [20, 22, 30]
        f["meer_tief"] = [14, 20, 32]
        f["meer_kueste"] = [24, 38, 56]
    else:
        # Papier: wärmeres, edleres antikes Pergament (Gold-Ocker-Patina)
        f = stil["farben"]
        f["pergament_hell"] = [232, 218, 186]
        f["pergament_basis"] = [214, 194, 158]
        f["pergament_fleck"] = [180, 154, 118]
        f["meer_tief"] = [124, 144, 140]
        f["meer_kueste"] = [104, 130, 128]
    return stil


def _load_cities_without_pygame():
    """Liest CITIES aus city_icons.py per AST, ohne pygame zu importieren."""
    if not os.path.isfile(CITY_ICONS_PY):
        return []
    with open(CITY_ICONS_PY, encoding="utf-8") as f:
        tree = ast.parse(f.read(), filename=CITY_ICONS_PY)
    for node in tree.body:
        if isinstance(node, ast.Assign):
            for t in node.targets:
                if isinstance(t, ast.Name) and t.id == "CITIES":
                    return ast.literal_eval(node.value)
    return []


def _compute_sea_distance_half(water_mask, max_dist=60):
    """Distanzfeld (1x-Pixel) in 1/2-Auflösung ausschließlich vom Meer (wm == 1)."""
    sea_only = (water_mask == 1).astype(np.uint8)
    return kz.compute_water_distance(sea_only, max_dist=max_dist)


# --------------------------------------------------------------------------- Teil 1: Weiche Relief-Basiskacheln
def _render_master_relief(mode, stil, heightmap, water_mask, sea_dist, sea_soft_1x,
                          hill_1x, elev_u8, densities, biome_masks):
    """
    Erzeugt die nahtlose, weiche 8192x5632 Master-Reliefkarte (uint8 RGB) für `mode`.
    Enthält ausschließlich:
      - Pergament-/Boden-Grundtextur (sanft, mehrskalige Patina)
      - Regionale Biom-Lasuren & Tolkien-Farbzonen (museumsreif satt & weich)
      - Plastische 315°-Höhenschummerung (verstärkt in Hochlagen!)
      - Weicher Meerestiefen-Verlauf (ohne harte Küstenlinie, ohne Wellen, ohne Flüsse!)
    """
    H, W = water_mask.shape
    farben = stil["farben"]
    seed = int(stil["seed"])
    relief_k = float(stil["relief"]["staerke"]) * (1.60 if mode == "papier" else 1.55)
    master = np.empty((H, W, 3), dtype=np.uint8)

    if mode == "farbe":
        region_washes = [
            ("shire",       (72.0,  174.0, 52.0),  0.70),
            ("rohan",       (188.0, 190.0, 102.0), 0.36),
            ("gondor",      (142.0, 174.0, 102.0), 0.34),
            ("fangorn_old", (28.0,  74.0,  34.0),  0.72),
            ("lothlorien",  (222.0, 182.0, 50.0),  0.72),
            ("mirkwood",    (18.0,  38.0,  28.0),  0.80),
            ("mordor_nurn", (78.0,  72.0,  54.0),  0.64),
            ("mordor_core", (38.0,  30.0,  32.0),  0.84),
            ("kulturland",  (182.0, 200.0, 104.0), 0.24),
        ]
        frost_col = np.array([242.0, 246.0, 252.0], dtype=np.float32)
        frost_str = 0.84
        ang_col = np.array([56.0, 62.0, 74.0], dtype=np.float32)
        ang_str = 0.56
        glow_rgb = np.array([228.0, 64.0, 26.0], dtype=np.float32)
        glow_s = 0.28
        ice_sea = np.array([186.0, 224.0, 244.0], dtype=np.float32)
        ice_sea_str = 0.76
        sea_mix_base = 0.86
        patina_amp = 0.13
        grain_scale = 0.55
        vignette_str = 0.08
    elif mode == "nacht":
        region_washes = [
            ("shire",       (40.0, 56.0, 44.0), 0.44),
            ("rohan",       (48.0, 46.0, 42.0), 0.30),
            ("gondor",      (38.0, 46.0, 52.0), 0.30),
            ("fangorn_old", (18.0, 34.0, 30.0), 0.62),
            ("lothlorien",  (92.0, 72.0, 34.0), 0.52),
            ("mirkwood",    (14.0, 22.0, 26.0), 0.74),
            ("mordor_nurn", (38.0, 32.0, 34.0), 0.58),
            ("mordor_core", (26.0, 16.0, 22.0), 0.80),
            ("kulturland",  (62.0, 70.0, 54.0), 0.16),
        ]
        frost_col = np.array([76.0, 94.0, 118.0], dtype=np.float32)
        frost_str = 0.70
        ang_col = np.array([24.0, 30.0, 44.0], dtype=np.float32)
        ang_str = 0.58
        glow_rgb = np.array([196.0, 68.0, 32.0], dtype=np.float32)
        glow_s = 0.26
        ice_sea = np.array([42.0, 66.0, 92.0], dtype=np.float32)
        ice_sea_str = 0.58
        sea_mix_base = 0.92
        patina_amp = 0.14
        grain_scale = 0.50
        vignette_str = 0.12
    else:
        # Papier (warmes antikes Pergament mit reicher Wolken-Patina + satten Aquarell-Lasuren)
        region_washes = [
            ("shire",       (156.0, 184.0, 120.0), 0.30),
            ("rohan",       (206.0, 194.0, 140.0), 0.20),
            ("gondor",      (184.0, 190.0, 152.0), 0.17),
            ("fangorn_old", (112.0, 142.0, 98.0),  0.36),
            ("lothlorien",  (228.0, 194.0, 92.0),  0.42),
            ("mirkwood",    (96.0,  118.0, 92.0),  0.40),
            ("mordor_nurn", (164.0, 146.0, 124.0), 0.28),
            ("mordor_core", (116.0, 98.0,  86.0),  0.50),
            ("kulturland",  (198.0, 186.0, 126.0), 0.20),
        ]
        frost_col = np.array([248.0, 245.0, 238.0], dtype=np.float32)
        frost_str = 0.68
        ang_col = np.array([138.0, 130.0, 120.0], dtype=np.float32)
        ang_str = 0.34
        glow_rgb = np.array([196.0, 74.0, 38.0], dtype=np.float32)
        glow_s = 0.10
        ice_sea = np.array([198.0, 212.0, 214.0], dtype=np.float32)
        ice_sea_str = 0.48
        sea_mix_base = 0.80
        patina_amp = 0.17
        grain_scale = 0.62
        vignette_str = 0.15

    c_deep = np.array(farben["meer_tief"], dtype=np.float32)
    c_coast = np.array(farben["meer_kueste"], dtype=np.float32)
    c_shallow = np.array([118.0, 194.0, 218.0], dtype=np.float32)
    c_stain = np.array(farben["pergament_fleck"], dtype=np.float32)
    c_base = np.array(farben["pergament_basis"], dtype=np.float32)
    c_light = np.array(farben["pergament_hell"], dtype=np.float32)
    gold_rim = np.array([224.0, 186.0, 108.0], dtype=np.float32)
    alpine_snow = np.array([244.0, 247.0, 252.0], dtype=np.float32)

    # Streifenweise (512 Zeilen) rendern -> minimaler Speicherbedarf, hohe Geschwindigkeit
    strip_h = 512
    x_row_f = np.arange(W, dtype=np.float32)
    cx_f = W * 0.5
    cy_f = H * 0.5

    def _upsample_half_strip(arr_half, y0, y1):
        hy0 = max(0, y0 // 2 - 1)
        hy1 = min(arr_half.shape[0], (y1 + 1) // 2 + 2)
        sub = arr_half[hy0:hy1, :]
        up = Image.fromarray(sub).resize((W, (hy1 - hy0) * 2), Image.Resampling.BILINEAR)
        oy = y0 - hy0 * 2
        return np.array(up.crop((0, oy, W, oy + (y1 - y0))), dtype=np.float32)

    for y0 in range(0, H, strip_h):
        y1 = min(H, y0 + strip_h)
        sh = y1 - y0

        # 1. Nahtlose Pergament-Grundtextur (reiche mehrskalige Papierwolken + sanftes Korn)
        ds = 4
        sw = max(2, (W + ds - 1) // ds + 1)
        sh_s = max(2, (sh + ds - 1) // ds + 1)
        gx = (np.arange(sw, dtype=np.float32) * ds)[None, :]
        gy = (y0 + np.arange(sh_s, dtype=np.float32) * ds)[:, None]
        n0 = kz.value_noise(gx, gy, 980.0, seed + 5)
        n1 = kz.value_noise(gx, gy, 520.0, seed + 11)
        n2 = kz.value_noise(gx, gy, 190.0, seed + 23)
        n3 = kz.value_noise(gx, gy, 68.0, seed + 37)
        n4 = kz.value_noise(gx, gy, 24.0, seed + 53)
        mottle = 0.24 * n0 + 0.30 * n1 + 0.24 * n2 + 0.14 * n3 + 0.08 * n4
        if mode == "papier":
            # Leichte S-Kurve für lebendigere antike Pergament-Wolken
            mottle = np.clip((mottle - 0.5) * 1.28 + 0.5, 0.0, 1.0)
        fiber = kz.value_noise(gx * 0.45, gy * 1.4, 18.0, seed + 71)
        patina = np.clip(mottle * 0.84 + fiber * 0.16, 0.0, 1.0)
        pat_full = np.array(
            Image.fromarray((patina * 255.0).astype(np.uint8)).resize((W, sh), Image.Resampling.BILINEAR),
            dtype=np.float32,
        ) * (1.0 / 255.0)

        px = np.arange(W, dtype=np.int64)[None, :]
        py = (y0 + np.arange(sh, dtype=np.int64))[:, None]
        grain = (kz._hash2d(px, py, seed + 97) - 0.5) * (6.0 * grain_scale)

        low_t = np.clip(pat_full * 2.0, 0.0, 1.0)[:, :, None]
        hi_t = np.clip((pat_full - 0.5) * 2.0, 0.0, 1.0)[:, :, None]
        rgb = np.where(
            pat_full[:, :, None] < 0.5,
            c_stain + (c_base - c_stain) * low_t,
            c_base + (c_light - c_base) * hi_t,
        )
        rgb += grain[:, :, None]

        # 2. Aquarell-Geländelasuren (gelaende_washes)
        for cname, wash in farben["gelaende_washes"].items():
            if cname not in densities:
                continue
            d_sub = _upsample_half_strip(densities[cname], y0, y1) * (1.0 / 255.0)
            if d_sub.max() < 0.025:
                continue
            alpha = np.clip(d_sub * float(wash[3]), 0.0, 0.84)[:, :, None]
            wcol = np.array(wash[:3], dtype=np.float32)
            rgb = rgb * (1.0 - alpha) + wcol * alpha

        # 3. Regionsspezifische Tolkien-Farblasuren
        for bname, bcol, bstr in region_washes:
            bm = biome_masks.get(bname)
            if bm is None:
                continue
            b_up = _upsample_half_strip(bm, y0, y1) * (1.0 / 255.0)
            if b_up.max() < 0.025:
                continue
            ba = np.clip(b_up * bstr, 0.0, 0.86)[:, :, None]
            rgb = rgb * (1.0 - ba) + np.array(bcol, dtype=np.float32) * ba

        # Durchgehende weiche Schneedecke im hohen Norden (Forodwaith / Forochel)
        y_col = y0 + np.arange(sh, dtype=np.float32)
        if y0 < 785:
            snow_edge_y = (
                726.0
                + 18.0 * np.sin(x_row_f * 0.0041)
                + 11.0 * np.cos(x_row_f * 0.0113 + 0.7)
                + 6.0 * np.sin(x_row_f * 0.0265 - 0.4)
            )
            arctic_f = np.clip((snow_edge_y[None, :] - y_col[:, None]) / 145.0, 0.0, 1.0) ** 0.85
            drift = 0.92 + 0.08 * np.sin(x_row_f[None, :] * 0.019 + y_col[:, None] * 0.031)
            fa = (np.clip(arctic_f * drift, 0.0, 1.0) * frost_str)[:, :, None]
            rgb = rgb * (1.0 - fa) + frost_col * fa

        # Angmar düsterer absetzen
        ang_m = biome_masks.get("angmar_soft")
        if ang_m is not None:
            a_up = _upsample_half_strip(ang_m, y0, y1) * (1.0 / 255.0)
            if a_up.max() >= 0.025:
                aa = np.clip(a_up * ang_str, 0.0, 0.80)[:, :, None]
                rgb = rgb * (1.0 - aa) + ang_col * aa

        # Dezenter Vulkanglut-Schein um Schicksalsberg (Farbe & Nacht)
        if glow_rgb is not None and y0 - 90 <= 1822 <= y1 + 90:
            dy = y_col[:, None] - 1822.0
            dx = x_row_f[None, :] - 4309.0
            glow = np.exp(-(dx * dx + dy * dy) / (2.0 * 32.0 * 32.0)) * glow_s
            ga = glow[:, :, None]
            rgb = rgb * (1.0 - ga) + glow_rgb * ga

        # 4. Plastische Höhenschummerung (315°, +40% Tiefe in Hochlagen!)
        h_strip = (hill_1x[y0:y1, :].astype(np.float32) - 127.5) * (1.0 / 127.5)
        e_strip = elev_u8[y0:y1, :].astype(np.float32) * (1.0 / 255.0)
        elev_boost = 1.0 + 0.90 * np.clip((e_strip - 0.28) / 0.52, 0.0, 1.0)
        if mode == "farbe":
            # Silbrige Schneekämme in den Hochgebirgen (Nebel- & Weißes Gebirge)
            alpine_t = np.clip((e_strip - 0.58) / 0.28, 0.0, 1.0) ** 1.3 * 0.46
            rgb = rgb * (1.0 - alpine_t[:, :, None]) + alpine_snow * alpine_t[:, :, None]
        rgb *= (1.0 + h_strip * relief_k * elev_boost)[:, :, None]
        if mode == "nacht":
            # Dezentes antik-goldenes Relief-Licht auf den sonnenzugewandten Gebirgskämmen
            gold_t = np.clip(h_strip, 0.0, 1.0) * np.clip((e_strip - 0.24) / 0.48, 0.0, 1.0) * 0.26
            rgb = rgb * (1.0 - gold_t[:, :, None]) + gold_rim * gold_t[:, :, None]

        # 5. Weicher Meerestiefen-Verlauf (ausschließlich wm == 1, KEINE harte Küstenlinie/Wellen/Flüsse!)
        sea_a = sea_soft_1x[y0:y1, :].astype(np.float32) * (1.0 / 255.0)
        if sea_a.max() > 0.005:
            dist_s = _upsample_half_strip(sea_dist, y0, y1)
            # Weicher Übergang von Küstenwasser ins tiefe offene Meer
            near_t = np.exp(-dist_s / (22.0 if mode == "farbe" else 18.0))[:, :, None]
            sea_col = c_deep * (1.0 - near_t) + c_coast * near_t
            if mode == "farbe":
                shallow_t = np.exp(-dist_s / 9.0)[:, :, None]
                sea_col = sea_col * (1.0 - 0.52 * shallow_t) + c_shallow * (0.52 * shallow_t)

            # Nördliches Eismeer weich getönt
            if y0 < 980:
                north_t = (np.clip((960.0 - y_col) / 560.0, 0.0, 1.0) ** 1.15)[:, None, None]
                sea_col = sea_col * (1.0 - north_t * ice_sea_str) + ice_sea * (north_t * ice_sea_str)

            # Sanfte antike See-Patina (Marmorierung)
            ds_s = 8
            sw_s = max(2, (W + ds_s - 1) // ds_s + 1)
            sh_ss = max(2, (sh + ds_s - 1) // ds_s + 1)
            gxs = (np.arange(sw_s, dtype=np.float32) * ds_s)[None, :]
            gys = (y0 + np.arange(sh_ss, dtype=np.float32) * ds_s)[:, None]
            sea_mottle = (
                0.55 * kz.value_noise(gxs, gys, 420.0, seed + 409)
                + 0.30 * kz.value_noise(gxs, gys, 165.0, seed + 421)
                + 0.15 * kz.value_noise(gxs, gys, 64.0, seed + 433)
            )
            mottle_full = np.array(
                Image.fromarray(np.clip(sea_mottle * 255.0, 0, 255).astype(np.uint8)).resize(
                    (W, sh), Image.Resampling.BILINEAR
                ),
                dtype=np.float32,
            ) * (1.0 / 255.0)
            sea_col *= (1.0 + (mottle_full - 0.50) * patina_amp)[:, :, None]

            # Sanfte Überblendung (im Papier-Stil scheint etwas Pergament durchs Wasser)
            water_blend = sea_col * sea_mix_base + rgb * (1.0 - sea_mix_base)

            # Nahtloses Ausblenden der offenen See-Ränder in die exakte Tiefmeerfarbe (keine harte Kachel-Kante!)
            edge_pad = 220.0
            ex = np.minimum(x_row_f / edge_pad, (W - 1 - x_row_f) / edge_pad)
            ey = np.minimum(y_col / edge_pad, (H - 1 - y_col) / edge_pad)
            edge_f = np.clip(np.minimum(ey[:, None], ex[None, :]), 0.0, 1.0)
            edge_f = edge_f * edge_f * (3.0 - 2.0 * edge_f)
            water_blend = c_deep * (1.0 - edge_f[:, :, None]) + water_blend * edge_f[:, :, None]

            wa = sea_a[:, :, None]
            rgb = rgb * (1.0 - wa) + water_blend * wa

        # 6. Sanfte Pergament-Vignette (auf tiefem Meer am äußeren Rand nicht abdunkeln, damit c_deep exakt passt!)
        ny = (y_col[:, None] - cy_f) / cy_f
        nx = (x_row_f[None, :] - cx_f) / cx_f
        r2 = nx * nx + ny * ny
        vig = np.clip((r2 - 0.55) / 1.45, 0.0, 1.0) * vignette_str
        land_w = 1.0 - sea_a
        rgb *= (1.0 - vig * land_w)[:, :, None]

        master[y0:y1, :, :] = np.clip(rgb, 0.0, 255.0).astype(np.uint8)

    return master


def _export_base_tiles_for_style(mode, master_rgb, deep_sea_rgb):
    """Schneidet 512x512 JPEG-XYZ-Kacheln für z in (2, 3, 4, 5, 6) aus der 8192x5632 Reliefkarte."""
    style_dir = os.path.join(WEB_BASE_DIR, mode)
    tmp_dir = f"{style_dir}.tmp.{os.getpid()}"
    if os.path.exists(tmp_dir):
        shutil.rmtree(tmp_dir)
    os.makedirs(tmp_dir, exist_ok=True)

    master_img = Image.fromarray(master_rgb)
    W, H = master_img.size
    fill_col = tuple(int(c) for c in deep_sea_rgb)

    total_tiles = 0
    total_bytes = 0
    try:
        for z in BASE_ZOOMS:
            z_dir = os.path.join(tmp_dir, str(z))
            tx_min, tx_max, ty_min, ty_max = proj.tile_range_for_zoom(z)
            for tx in range(tx_min, tx_max + 1):
                col_dir = os.path.join(z_dir, str(tx))
                os.makedirs(col_dir, exist_ok=True)
                for ty in range(ty_min, ty_max + 1):
                    x0, y0, x1, y1 = proj.tile_bounds_data(z, tx, ty)
                    if x0 >= 0.0 and y0 >= 0.0 and x1 <= W and y1 <= H:
                        # Innen-Kachel: exakt subpixel-genaue EXTENT-Transformation (nahtlos!)
                        tile_img = master_img.transform(
                            (TILE_SIZE, TILE_SIZE),
                            Image.Transform.EXTENT,
                            (x0, y0, x1, y1),
                            resample=Image.Resampling.BICUBIC,
                        )
                    else:
                        # Rand-Kachel: außerhalb [0..W] x [0..H] sauber mit Tiefmeerfarbe füllen
                        tile_img = Image.new("RGB", (TILE_SIZE, TILE_SIZE), fill_col)
                        ix0 = max(0.0, x0)
                        iy0 = max(0.0, y0)
                        ix1 = min(float(W), x1)
                        iy1 = min(float(H), y1)
                        if ix1 > ix0 and iy1 > iy0:
                            span_x = x1 - x0
                            span_y = y1 - y0
                            dx0 = int(round((ix0 - x0) / span_x * TILE_SIZE))
                            dy0 = int(round((iy0 - y0) / span_y * TILE_SIZE))
                            dx1 = int(round((ix1 - x0) / span_x * TILE_SIZE))
                            dy1 = int(round((iy1 - y0) / span_y * TILE_SIZE))
                            dw = max(1, dx1 - dx0)
                            dh = max(1, dy1 - dy0)
                            part = master_img.transform(
                                (dw, dh),
                                Image.Transform.EXTENT,
                                (ix0, iy0, ix1, iy1),
                                resample=Image.Resampling.BICUBIC,
                            )
                            tile_img.paste(part, (dx0, dy0))
                    out_p = os.path.join(col_dir, f"{ty}.jpg")
                    tile_img.save(out_p, format="JPEG", quality=JPEG_QUALITY, optimize=True)
                    total_tiles += 1
                    total_bytes += os.path.getsize(out_p)

        # Atomarer Verzeichnis-Tausch
        old_dir = f"{style_dir}.old.{os.getpid()}"
        if os.path.exists(old_dir):
            shutil.rmtree(old_dir)
        had_old = os.path.exists(style_dir)
        if had_old:
            os.rename(style_dir, old_dir)
        try:
            os.rename(tmp_dir, style_dir)
        except Exception:
            if had_old and os.path.exists(old_dir) and not os.path.exists(style_dir):
                os.rename(old_dir, style_dir)
            raise
        if had_old and os.path.exists(old_dir):
            shutil.rmtree(old_dir, ignore_errors=True)
    except BaseException:
        shutil.rmtree(tmp_dir, ignore_errors=True)
        raise

    return total_tiles, total_bytes


def export_all_base_tiles(styles, heightmap, water_mask, densities, biome_masks):
    print("\n[Teil 1] Berechne weiche Höhenschummerung & Meerestiefenfeld ...", flush=True)
    t0 = time.perf_counter()

    # Geglättetes Relief (315° Lichtwinkel -> Nordwest) + geglättete Höhenkarte für Hochlagen-Boost
    hm_u8 = (heightmap.astype(np.float32) * (255.0 / 65535.0)).astype(np.uint8)
    hm_smooth_u8 = np.array(
        Image.fromarray(hm_u8).filter(ImageFilter.GaussianBlur(radius=2.2)),
        dtype=np.uint8,
    )
    hm_smooth = hm_smooth_u8.astype(np.float32) * (1.0 / 255.0)
    gy, gx = np.gradient(hm_smooth)
    hill_f = np.clip(-(gx * 0.7071 + gy * 0.7071) * 20.0, -1.0, 1.0)
    hill_1x = np.clip((hill_f + 1.0) * 127.5, 0.0, 255.0).astype(np.uint8)

    # Weiche Meer-Maske (ausschließlich wm == 1, sanfter GaussianBlur -> keine harte Küste!)
    sea_u8 = (water_mask == 1).astype(np.uint8) * 255
    sea_soft_1x = np.array(
        Image.fromarray(sea_u8).filter(ImageFilter.GaussianBlur(radius=3.0)),
        dtype=np.uint8,
    )
    sea_dist = _compute_sea_distance_half(water_mask, max_dist=60)
    print(f"  Vorbereitung Relief/Meer fertig in {time.perf_counter() - t0:.1f} s.", flush=True)

    os.makedirs(WEB_BASE_DIR, exist_ok=True)
    deep_sea_map = {}
    stats = {}

    for mode in styles:
        tm = time.perf_counter()
        stil = _load_stil(mode)
        deep_sea = [int(c) for c in stil["farben"]["meer_tief"]]
        deep_sea_map[mode] = deep_sea
        print(f"  [{mode}] Rendere weiche 8192x5632 Master-Reliefkarte ...", flush=True)
        master = _render_master_relief(
            mode, stil, heightmap, water_mask, sea_dist, sea_soft_1x,
            hill_1x, hm_smooth_u8, densities, biome_masks,
        )
        print(f"  [{mode}] Schneide 512x512 JPEG-XYZ-Kacheln (z={BASE_ZOOMS}) ...", flush=True)
        n_tiles, n_bytes = _export_base_tiles_for_style(mode, master, deep_sea)
        dt = time.perf_counter() - tm
        stats[mode] = {"tiles": n_tiles, "bytes": n_bytes, "elapsed_s": round(dt, 1)}
        print(
            f"  [{mode}] Fertig: {n_tiles} Kacheln, {n_bytes / (1024 * 1024):.2f} MB in {dt:.1f} s.",
            flush=True,
        )

    # meta.json gemäß web/contracts.md
    meta = {
        "tile_size": TILE_SIZE,
        "minzoom": min(BASE_ZOOMS),
        "maxzoom": max(BASE_ZOOMS),
        "styles": list(ALL_STYLES),
        "bounds": proj.world_bounds_lnglat(),
        "deep_sea": deep_sea_map,
    }
    meta_path = os.path.join(WEB_BASE_DIR, "meta.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print(f"  meta.json geschrieben -> {meta_path}", flush=True)
    return stats


# --------------------------------------------------------------------------- Teil 2: High-Res PIL-City/Micro-Icons
def _icon_palette(mode):
    if mode == "nacht":
        return {
            "ink": (232, 222, 198, 245),
            "stone": (118, 112, 106, 245),
            "stone_hi": (176, 168, 152, 250),
            "gold": (232, 196, 104, 248),
            "ember": (244, 146, 56, 250),
            "flame": (255, 224, 128, 245),
            "water": (96, 136, 164, 240),
            "dark": (34, 30, 34, 248),
            "wood": (152, 126, 94, 245),
        }
    if mode == "farbe":
        return {
            "ink": (34, 24, 16, 250),
            "stone": (196, 184, 160, 250),
            "stone_hi": (242, 236, 218, 255),
            "gold": (214, 174, 78, 255),
            "ember": (222, 92, 34, 255),
            "flame": (252, 206, 82, 250),
            "water": (76, 126, 162, 245),
            "dark": (54, 42, 36, 250),
            "wood": (132, 98, 66, 250),
        }
    return {
        "ink": (48, 34, 22, 245),
        "stone": (198, 186, 162, 245),
        "stone_hi": (238, 230, 208, 250),
        "gold": (182, 142, 68, 245),
        "ember": (192, 82, 36, 242),
        "flame": (240, 188, 86, 240),
        "water": (92, 122, 134, 235),
        "dark": (68, 52, 38, 245),
        "wood": (128, 98, 70, 242),
    }


def _make_city_micro_icons(mode):
    """Hochaufgelöste PIL-City-/Mikro-Icons (4x Übersampling, ohne pygame)."""
    pal = _icon_palette(mode)
    ss = 4
    icons = {}

    def _canvas(w, h):
        img = Image.new("RGBA", (w * ss, h * ss), (0, 0, 0, 0))
        return img, ImageDraw.Draw(img), w * ss, h * ss

    def _fin(img, w, h):
        return img.resize((w, h), Image.Resampling.LANCZOS)

    # 1. village_dot: kleines Dorf-Medaillon mit Dach-Silhouette
    w, h = 24, 24
    img, d, W, H = _canvas(w, h)
    d.ellipse([W * 0.24, H * 0.24, W * 0.76, H * 0.76], fill=pal["stone_hi"], outline=pal["ink"], width=int(1.6 * ss))
    d.ellipse([W * 0.38, H * 0.38, W * 0.62, H * 0.62], fill=pal["gold"])
    icons["icon_village_dot"] = _fin(img, w, h)

    # 2. ford_mark: gekreuzte Brücke/Furt-Steine
    w, h = 28, 22
    img, d, W, H = _canvas(w, h)
    lw = int(1.6 * ss)
    d.arc([W * 0.14, H * 0.32, W * 0.86, H * 1.15], 195, 345, fill=pal["ink"], width=int(2.4 * ss))
    d.line([(W * 0.14, H * 0.42), (W * 0.86, H * 0.42)], fill=pal["stone_hi"], width=int(2.0 * ss))
    d.line([(W * 0.14, H * 0.38), (W * 0.86, H * 0.38)], fill=pal["ink"], width=lw)
    for fx in (0.28, 0.50, 0.72):
        d.ellipse([W * fx - 2.2 * ss, H * 0.70 - 1.5 * ss, W * fx + 2.2 * ss, H * 0.70 + 1.5 * ss],
                  fill=pal["water"], outline=pal["ink"], width=max(1, ss // 2))
    icons["icon_ford_mark"] = _fin(img, w, h)

    # 3. beacon_peak: Leuchtfeuer-Gipfel mit kleiner Flamme
    w, h = 28, 30
    img, d, W, H = _canvas(w, h)
    d.polygon([(W * 0.10, H * 0.88), (W * 0.50, H * 0.36), (W * 0.90, H * 0.88)],
              fill=pal["stone"], outline=pal["ink"], width=int(1.4 * ss))
    d.polygon([(W * 0.50, H * 0.36), (W * 0.90, H * 0.88), (W * 0.54, H * 0.88)], fill=pal["dark"])
    # Flamme
    d.ellipse([W * 0.34, H * 0.10, W * 0.66, H * 0.40], fill=pal["ember"])
    d.ellipse([W * 0.40, H * 0.16, W * 0.60, H * 0.37], fill=pal["flame"])
    icons["icon_beacon_peak"] = _fin(img, w, h)

    # 4. ruin: gebrochene Säulen / Mauerbogen
    w, h = 28, 28
    img, d, W, H = _canvas(w, h)
    d.rectangle([W * 0.18, H * 0.40, W * 0.34, H * 0.86], fill=pal["stone"], outline=pal["ink"], width=ss)
    d.rectangle([W * 0.42, H * 0.24, W * 0.58, H * 0.86], fill=pal["stone_hi"], outline=pal["ink"], width=ss)
    d.rectangle([W * 0.66, H * 0.52, W * 0.82, H * 0.86], fill=pal["stone"], outline=pal["ink"], width=ss)
    d.line([(W * 0.12, H * 0.86), (W * 0.88, H * 0.86)], fill=pal["ink"], width=int(1.6 * ss))
    icons["icon_ruin"] = _fin(img, w, h)

    # 5. harbor_ship: Anker-/Hafen-Zeichen
    w, h = 28, 28
    img, d, W, H = _canvas(w, h)
    lw = int(1.6 * ss)
    d.ellipse([W * 0.40, H * 0.14, W * 0.60, H * 0.32], outline=pal["ink"], width=lw)
    d.line([(W * 0.50, H * 0.32), (W * 0.50, H * 0.82)], fill=pal["ink"], width=lw)
    d.line([(W * 0.28, H * 0.44), (W * 0.72, H * 0.44)], fill=pal["ink"], width=lw)
    d.arc([W * 0.18, H * 0.42, W * 0.82, H * 0.84], 15, 165, fill=pal["ink"], width=lw)
    icons["icon_harbor_ship"] = _fin(img, w, h)

    # 6. cave_arch: dunkler Höhlen-/Wasserfallbogen (Henneth Annûn)
    w, h = 28, 26
    img, d, W, H = _canvas(w, h)
    d.pieslice([W * 0.12, H * 0.16, W * 0.88, H * 1.48], 180, 360,
               fill=pal["stone"], outline=pal["ink"], width=int(1.5 * ss))
    d.pieslice([W * 0.28, H * 0.38, W * 0.72, H * 1.32], 180, 360, fill=pal["dark"])
    d.line([(W * 0.44, H * 0.38), (W * 0.44, H * 0.86)], fill=pal["water"], width=int(1.4 * ss))
    d.line([(W * 0.56, H * 0.38), (W * 0.56, H * 0.86)], fill=pal["water"], width=int(1.4 * ss))
    icons["icon_cave_arch"] = _fin(img, w, h)

    # 7. city_fort & city_tower (allgemeine Fallback-Icons)
    w, h = 32, 32
    img, d, W, H = _canvas(w, h)
    d.rectangle([W * 0.20, H * 0.42, W * 0.80, H * 0.88], fill=pal["stone"], outline=pal["ink"], width=int(1.3 * ss))
    for bx in (0.20, 0.38, 0.56, 0.72):
        d.rectangle([W * bx, H * 0.30, W * (bx + 0.10), H * 0.42], fill=pal["stone_hi"], outline=pal["ink"], width=ss)
    d.pieslice([W * 0.40, H * 0.58, W * 0.60, H * 1.12], 180, 360, fill=pal["dark"])
    icons["icon_city_fort"] = _fin(img, w, h)

    img, d, W, H = _canvas(w, h)
    d.polygon([(W * 0.34, H * 0.88), (W * 0.38, H * 0.28), (W * 0.62, H * 0.28), (W * 0.66, H * 0.88)],
              fill=pal["stone"], outline=pal["ink"], width=int(1.3 * ss))
    d.polygon([(W * 0.30, H * 0.30), (W * 0.50, H * 0.08), (W * 0.70, H * 0.30)],
              fill=pal["gold"], outline=pal["ink"], width=int(1.2 * ss))
    icons["icon_city_tower"] = _fin(img, w, h)

    return icons


# --------------------------------------------------------------------------- Teil 2: Sprite-Atlas & Shelf-Packer
def _build_sprite_dict_for_mode(mode):
    """Sammelt ALLE Sprites für einen Stil mit identischem Namenssatz."""
    sprites = {}
    bank = build_symbol_bank(mode=mode)
    bank.update(build_regional_symbol_bank(mode=mode))

    # Parität über alle 3 Stile sicherstellen: spiderweb auch im Papier-Stil!
    if "spiderweb" not in bank:
        bank["spiderweb"] = [make_spiderweb(i, size=(44, 44)) for i in range(4)]

    for key in sorted(bank.keys()):
        lst = bank[key]
        if len(lst) == 1:
            sprites[key] = lst[0]
        else:
            for idx, im in enumerate(lst):
                sprites[f"{key}_{idx}"] = im

    # Dynamischer Barad-dûr-Turm (für Tag < 185.85 im Frontend einblendbar)
    sprites["landmark_barad_dur"] = make_barad_dur_landmark(size=(108, 132), mode=mode)

    # Meereskunst (Schiffe, Seeungeheuer, Kompassrose)
    for _ox, _oy, im, kind in build_ocean_art_sprites(mode=mode, scale=2):
        if kind == "compass" and max(im.size) > COMPASS_MAX_PX:
            im = im.resize((COMPASS_MAX_PX, COMPASS_MAX_PX), Image.Resampling.LANCZOS)
        sprites[f"ocean_{kind}"] = im

    # Land-Folio-Vignetten (Drachen & Mûmakil)
    for _vx, _vy, im, name in build_regional_vignettes(mode=mode, scale=2):
        sprites[f"vignette_{name}"] = im

    # High-Res City-/Mikro-Icons
    sprites.update(_make_city_micro_icons(mode))
    return sprites


def _pack_sprites_shelf(sprites_dict, pad=2, max_width=2048):
    """
    Sauberer Shelf/Row-Bin-Packer mit 2 px Padding gegen WebGL-Textur-Bluten.
    Gibt (atlas_2x_img, meta_2x, atlas_1x_img, meta_1x) zurück.
    """
    # Sortiere nach Höhe absteigend, dann Name (deterministisch & hohe Packdichte)
    items = sorted(sprites_dict.items(), key=lambda kv: (-kv[1].height, -kv[1].width, kv[0]))

    def _try_pack(width_limit):
        x = pad
        y = pad
        shelf_h = 0
        placements = {}
        used_w = 0
        for name, im in items:
            w, h = im.size
            if w + 2 * pad > width_limit:
                return None, 0, 0
            if x + w + pad > width_limit:
                x = pad
                y += shelf_h + pad
                shelf_h = 0
            placements[name] = (x, y, w, h)
            x += w + pad
            used_w = max(used_w, x)
            shelf_h = max(shelf_h, h)
        used_h = y + shelf_h + pad
        return placements, used_w, used_h

    placements, used_w, used_h = _try_pack(max_width)
    if placements is None or used_h > 4096:
        placements, used_w, used_h = _try_pack(4096)
    if placements is None:
        raise RuntimeError("Sprite-Atlas konnte nicht in 4096 px Breite gepackt werden.")

    # Gerade Maße (wichtig für exakte 50%-Skalierung auf 1x!)
    atlas_w = used_w + (used_w % 2)
    atlas_h = used_h + (used_h % 2)

    atlas_2x = Image.new("RGBA", (atlas_w, atlas_h), (0, 0, 0, 0))
    meta_2x = {}
    for name, im in items:
        px, py, w, h = placements[name]
        if im.mode != "RGBA":
            im = im.convert("RGBA")
        atlas_2x.paste(im, (px, py))
        meta_2x[name] = {
            "x": int(px),
            "y": int(py),
            "width": int(w),
            "height": int(h),
            "pixelRatio": 2,
        }

    # 1x-Variante (50 % mit LANCZOS herunterskaliert, exakt gerade Pixelkoordinaten!)
    w1, h1 = max(1, atlas_w // 2), max(1, atlas_h // 2)
    atlas_1x = atlas_2x.resize((w1, h1), Image.Resampling.LANCZOS)
    meta_1x = {}
    for name, info in meta_2x.items():
        meta_1x[name] = {
            "x": info["x"] // 2,
            "y": info["y"] // 2,
            "width": max(1, info["width"] // 2),
            "height": max(1, info["height"] // 2),
            "pixelRatio": 1,
        }

    return atlas_2x, meta_2x, atlas_1x, meta_1x


def export_all_sprites(styles):
    print("\n[Teil 2a] Erzeuge & packe High-Res GPU-Sprite-Atlanten ...", flush=True)
    all_keys = {}
    atlas_info = {}
    for mode in styles:
        t0 = time.perf_counter()
        sprites = _build_sprite_dict_for_mode(mode)
        all_keys[mode] = set(sprites.keys())
        atlas_2x, meta_2x, atlas_1x, meta_1x = _pack_sprites_shelf(sprites, pad=2, max_width=2048)

        out_dir = os.path.join(SPRITES_DIR, mode)
        os.makedirs(out_dir, exist_ok=True)
        atlas_2x.save(os.path.join(out_dir, "sprite@2x.png"), format="PNG", optimize=True)
        with open(os.path.join(out_dir, "sprite@2x.json"), "w", encoding="utf-8") as f:
            json.dump(meta_2x, f, ensure_ascii=False, separators=(",", ":"))
        atlas_1x.save(os.path.join(out_dir, "sprite.png"), format="PNG", optimize=True)
        with open(os.path.join(out_dir, "sprite.json"), "w", encoding="utf-8") as f:
            json.dump(meta_1x, f, ensure_ascii=False, separators=(",", ":"))

        sz2 = os.path.getsize(os.path.join(out_dir, "sprite@2x.png"))
        sz1 = os.path.getsize(os.path.join(out_dir, "sprite.png"))
        dt = time.perf_counter() - t0
        atlas_info[mode] = {
            "count": len(meta_2x),
            "size_2x": list(atlas_2x.size),
            "size_1x": list(atlas_1x.size),
            "bytes_2x": sz2,
            "bytes_1x": sz1,
            "elapsed_s": round(dt, 1),
        }
        print(
            f"  [{mode}] {len(meta_2x)} Sprites | 2x: {atlas_2x.width}x{atlas_2x.height} "
            f"({sz2 / 1024:.0f} KB) | 1x: {atlas_1x.width}x{atlas_1x.height} ({sz1 / 1024:.0f} KB) in {dt:.1f} s",
            flush=True,
        )

    # Konsistenzprüfung: ALLE exportierten Stile müssen exakt dieselben Sprite-Namen haben!
    ref_mode = styles[0]
    ref_keys = all_keys[ref_mode]
    for mode in styles[1:]:
        diff = ref_keys ^ all_keys[mode]
        if diff:
            raise RuntimeError(f"Sprite-Namen weichen zwischen '{ref_mode}' und '{mode}' ab: {sorted(diff)[:10]}")
    print(f"  Parität OK: alle {len(styles)} Stile enthalten exakt dieselben {len(ref_keys)} Sprites.", flush=True)
    return ref_keys, atlas_info


# --------------------------------------------------------------------------- Teil 2b: symbols.geojson
def _sprite_name_for(kind, variant, sprite_keys):
    cand = f"{kind}_{variant}"
    if cand in sprite_keys:
        return cand
    if kind in sprite_keys:
        return kind
    cand0 = f"{kind}_0"
    if cand0 in sprite_keys:
        return cand0
    return None


def _spatial_subsample(items, min_dist_1x, max_count, rng):
    """Dünnt eine Liste von Symbol-Tupeln (x, y, ...) räumlich gleichmäßig per Hash-Gitter aus."""
    if not items:
        return []
    shuffled = list(items)
    rng.shuffle(shuffled)
    cell = max(1.0, float(min_dist_1x))
    d2 = cell * cell
    grid = {}
    out = []
    for item in shuffled:
        x, y = float(item[0]), float(item[1])
        gx, gy = int(x // cell), int(y // cell)
        ok = True
        for ny in (gy - 1, gy, gy + 1):
            for nx in (gx - 1, gx, gx + 1):
                for ox, oy in grid.get((nx, ny), ()):
                    if (x - ox) ** 2 + (y - oy) ** 2 < d2:
                        ok = False
                        break
                if not ok:
                    break
            if not ok:
                break
        if ok:
            grid.setdefault((gx, gy), []).append((x, y))
            out.append(item)
            if len(out) >= max_count:
                break
    return out


def _category_for_kind(kind):
    if kind.startswith("mtn_"):
        return "mountain"
    if kind.startswith("landmark_"):
        return "landmark"
    if kind.startswith("tree_") or kind == "dead_tree":
        return "forest"
    if kind in ("hill", "desert_mesa", "rock"):
        return "terrain"
    if kind.startswith("village"):
        return "village"
    if kind in ("ruin_arnor", "ruin_elven", "relic_ancient", "barrow_eriador", "barrow_rohan", "angmar_spire"):
        return "ruin"
    if kind in ("field_patch", "vineyard"):
        return "farmland"
    if kind in ("marsh", "marsh_fallen", "dune", "oasis", "ice_floe", "spiderweb"):
        return "biome_detail"
    if kind in ("mordor_pit", "mordor_crack", "orc_camp"):
        return "mordor"
    if kind in ("bush", "grass"):
        return "foliage"
    return "detail"


def _tier_zoom_bounds(tier):
    if tier == 0:
        return 0.3, 12.0
    if tier == 1:
        return 0.75, 12.0
    if tier == 2:
        return 1.4, 12.0
    if tier == 3:
        return 2.2, 12.0
    return 3.8, 12.0


def _compute_sort_key(kind, y, layer_override=None):
    layer = kz._SYMBOL_LAYER_RANK.get(kind, 2) if layer_override is None else int(layer_override)
    return int(layer * 10000 + round(float(y)))


def export_symbols_geojson(water_mask, heightmap, densities, biome_masks, stil, sprite_keys):
    print("\n[Teil 2b] Erzeuge symbols.geojson + symbols_detail.geojson (volle Tolkien-Dichte, 2.5D sort_key) ...", flush=True)
    t0 = time.perf_counter()

    # Lade buildings & provinces für authentische Dorfdichte
    buildings = {}
    obj_path = os.path.join(IMPORT_DIR, "objects.json")
    if os.path.isfile(obj_path):
        with open(obj_path, encoding="utf-8") as f:
            buildings = json.load(f).get("buildings", {})
    provinces = {}
    rt_path = os.path.join(IMPORT_DIR, "region_tree.json")
    if os.path.isfile(rt_path):
        with open(rt_path, encoding="utf-8") as f:
            provinces = json.load(f).get("provinces", {})

    # Symbol-Generierung aus karte_zeichnen wiederverwenden (OHNE symbol_points.npz zu überschreiben!)
    orig_export = kz.export_symbol_stats
    try:
        kz.export_symbol_stats = lambda *a, **kw: None
        sym_buckets, _ = kz.generate_all_symbols(
            water_mask, heightmap, densities, stil, biome_masks=biome_masks,
            mode="farbe",  # enthält auch spiderweb-Koordinaten im Düsterwald!
            buildings=buildings, provinces=provinces,
        )
    finally:
        kz.export_symbol_stats = orig_export

    raw_by_kind = defaultdict(list)
    for bucket in sym_buckets.values():
        for s in bucket:
            raw_by_kind[s[3]].append(s)

    rng = np.random.default_rng(stil.get("seed", 3019) + 77)
    core_features = []    # Tier 0..2 -> symbols.geojson
    detail_features = []  # Tier 3..4 -> symbols_detail.geojson
    used_sprites = set()

    def _add(x, y, sprite_name, kind, cat, tier, scale, priority,
             min_zoom_k=None, max_zoom_k=None, name_de=None, name_en=None,
             layer_override=None):
        if sprite_name not in sprite_keys:
            raise RuntimeError(f"Unbekannter Sprite '{sprite_name}'!")
        used_sprites.add(sprite_name)
        if min_zoom_k is None or max_zoom_k is None:
            mz, xz = _tier_zoom_bounds(tier)
            if min_zoom_k is None:
                min_zoom_k = mz
            if max_zoom_k is None:
                max_zoom_k = xz
        props = {
            "sprite": sprite_name,
            "cat": cat,
            "tier": int(tier),
            "min_zoom_k": round(float(min_zoom_k), 2),
            "max_zoom_k": round(float(max_zoom_k), 2),
            "scale": round(float(scale), 3),
            "priority": int(priority),
            "sort_key": _compute_sort_key(kind, y, layer_override=layer_override),
        }
        if name_de:
            props["name_de"] = name_de
        if name_en:
            props["name_en"] = name_en
        ft = {
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": proj.data_to_lnglat(x, y),
            },
            "properties": props,
        }
        if int(tier) <= 2:
            core_features.append(ft)
        else:
            detail_features.append(ft)

    # 1. Meereskunst & Kompassrose (Tier 0, exakte Positionen aus kartenschmuck.json)
    if os.path.isfile(SCHMUCK_JSON):
        with open(SCHMUCK_JSON, encoding="utf-8") as f:
            schmuck = json.load(f)
        comp = schmuck.get("compass")
        if comp:
            comp_scale = 964.0 / float(COMPASS_MAX_PX)
            _add(
                float(comp["x"]), float(comp["y"]), "ocean_compass", "ocean_compass",
                "sea_art", 0, comp_scale, 98,
                min_zoom_k=0.25, max_zoom_k=float(comp.get("max_zoom", 3.4)),
                name_de="Windrose", name_en="Compass Rose", layer_override=-1,
            )
        for item in schmuck.get("sea_art", []):
            sp_name = f"ocean_{item['kind']}"
            if sp_name in sprite_keys:
                _add(
                    float(item["x"]), float(item["y"]), sp_name, sp_name,
                    "sea_art", 0, 1.0, 96,
                    min_zoom_k=float(item.get("min_zoom", 0.3)),
                    max_zoom_k=float(item.get("max_zoom", 4.5)),
                    name_de=item.get("name_de"), name_en=item.get("name_en"),
                    layer_override=0,
                )

    # 2. Große Land-Folio-Vignetten (Drachen & Mûmakil, Tier 0)
    for vx, vy, vname in (
        (4590.0, 650.0, "withered_dragon"),
        (4190.0, 610.0, "grey_mtns_cold_drake"),
        (4815.0, 695.0, "east_wyrm"),
        (4460.0, 2760.0, "harad_mumakil"),
        (5280.0, 4180.0, "mumakan_mumakil"),
    ):
        nde, nen = VIGNETTE_NAMES.get(vname, (None, None))
        _add(vx, vy, f"vignette_{vname}", f"vignette_{vname}", "vignette", 0, 1.0, 92,
             min_zoom_k=0.3, max_zoom_k=4.0, name_de=nde, name_en=nen, layer_override=3)

    # 3. Heldenberge (Tier 0)
    hero_mtn_kinds = ("mtn_erebor", "mtn_caradhras", "mtn_gundabad", "mtn_volcano")
    for hk in hero_mtn_kinds:
        for s in raw_by_kind.get(hk, ()):
            sx, sy, sc, kd, var, _ = s
            nde, nen = _nearest_name(sx, sy)
            _add(sx, sy, _sprite_name_for(kd, var, sprite_keys), kd, "hero_mountain", 0, sc, 100,
                 min_zoom_k=0.3, max_zoom_k=12.0, name_de=nde, name_en=nen)

    # 4. Dynamischer Barad-dûr (Tier 1, mit spezieller Kategorie für Tag-185-Logik)
    _add(BARAD_DUR_POS[0], BARAD_DUR_POS[1], "landmark_barad_dur", "landmark_barad_dur",
         "landmark_barad_dur", 1, 0.90, 95,
         min_zoom_k=0.75, max_zoom_k=12.0, name_de="Barad-dûr", name_en="Barad-dûr",
         layer_override=3)

    # 5. ALLE 49 kuratierten Landmarks in Tier 1 (ab 0.75x!), die 4 Hobbit-Wahrzeichen in Tier 3
    hobbit_lmarks = {"landmark_beorns_house", "landmark_stone_trolls", "landmark_goblin_town", "landmark_carrock"}
    for kind, lst in sorted(raw_by_kind.items()):
        if not kind.startswith("landmark_"):
            continue
        for s in lst:
            sx, sy, sc, kd, var, raw_tier = s
            nde, nen = _nearest_name(sx, sy)
            if kd in hobbit_lmarks:
                tier, prio = 3, 78
            else:
                tier = 1
                prio = 94 if (nde in MAJOR_JOURNEY_KEYS) else (88 if raw_tier == 0 else 82)
            _add(sx, sy, _sprite_name_for(kd, var, sprite_keys), kd, "landmark", tier, sc, prio,
                 name_de=nde, name_en=nen)

    # 6. Volle Tolkien-Gebirgsketten (über 10.000 Gipfel schon bei 1.0x!)
    mtn_kinds = ("mtn_sharp", "mtn_round", "mtn_crag", "mtn_snow", "mtn_mordor")
    all_mtns = []
    for mk in mtn_kinds:
        all_mtns.extend(raw_by_kind.get(mk, ()))
    all_mtns_sorted = sorted(all_mtns, key=lambda s: -float(s[2]))

    t0_mtns = _spatial_subsample(all_mtns_sorted, min_dist_1x=17.0, max_count=4200, rng=rng)
    used_mtn_xy = {(round(s[0], 1), round(s[1], 1)) for s in t0_mtns}
    rem_mtns = [s for s in all_mtns_sorted if (round(s[0], 1), round(s[1], 1)) not in used_mtn_xy]
    t1_mtns = _spatial_subsample(rem_mtns, min_dist_1x=10.5, max_count=6200, rng=rng)

    for s in t0_mtns:
        _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "mountain", 0, s[2], 70)
    for s in t1_mtns:
        _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "mountain", 1, s[2], 64)

    # 7. Voller, satter Waldteppich (Tier 0: 4.500 | Tier 1: ~9.500 | Tier 2: ~4.000 | Tier 3: ~4.000)
    forest_kinds = ("tree_ancient", "tree_mallorn", "tree_mirkwood", "tree_leaf", "tree_pine", "tree_pine_snow", "tree_jungle")
    forest_all = []
    for fk in forest_kinds:
        forest_all.extend(raw_by_kind.get(fk, ()))
    special_trees = [s for s in forest_all if s[3] in ("tree_ancient", "tree_mallorn", "tree_mirkwood")]
    regular_trees = [s for s in forest_all if s[3] not in ("tree_ancient", "tree_mallorn", "tree_mirkwood")]

    t0_trees = (
        _spatial_subsample(special_trees, min_dist_1x=15.0, max_count=1600, rng=rng)
        + _spatial_subsample(regular_trees, min_dist_1x=21.0, max_count=2900, rng=rng)
    )
    used_tree_xy = {(round(s[0], 1), round(s[1], 1)) for s in t0_trees}
    rem_spec = [s for s in special_trees if (round(s[0], 1), round(s[1], 1)) not in used_tree_xy]
    rem_reg = [s for s in regular_trees if (round(s[0], 1), round(s[1], 1)) not in used_tree_xy]

    t1_trees = (
        _spatial_subsample(rem_spec, min_dist_1x=9.0, max_count=2000, rng=rng)
        + _spatial_subsample(rem_reg, min_dist_1x=12.5, max_count=7500, rng=rng)
    )
    used_tree_xy.update((round(s[0], 1), round(s[1], 1)) for s in t1_trees)
    rem_trees2 = [s for s in (rem_spec + rem_reg) if (round(s[0], 1), round(s[1], 1)) not in used_tree_xy]

    t2_trees = _spatial_subsample(rem_trees2, min_dist_1x=11.0, max_count=4000, rng=rng)
    used_tree_xy.update((round(s[0], 1), round(s[1], 1)) for s in t2_trees)
    rem_trees3 = [s for s in rem_trees2 if (round(s[0], 1), round(s[1], 1)) not in used_tree_xy]

    t3_trees = _spatial_subsample(rem_trees3, min_dist_1x=10.5, max_count=4000, rng=rng)

    for s in t0_trees:
        _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "forest", 0, s[2], 50)
    for s in t1_trees:
        _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "forest", 1, s[2], 44)
    for s in t2_trees:
        _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "forest", 2, s[2], 38)
    for s in t3_trees:
        _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "forest", 3, s[2], 32)

    # 8. ALLE Hügelketten in Tier 1 (min_dist 22, bis 1850)
    all_hills = raw_by_kind.get("hill", [])
    t1_hills = _spatial_subsample(all_hills, min_dist_1x=22.0, max_count=1850, rng=rng)
    for s in t1_hills:
        _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "terrain", 1, s[2], 36)

    # 9. Sümpfe & Dünen: Kernbestand in Tier 1 (min_dist 28), Rest in Tier 3
    for kind, t1_max, t3_max, prio in (
        ("marsh", 950, 700, 34),
        ("dune", 950, 500, 28),
    ):
        all_k = raw_by_kind.get(kind, [])
        t1_k = _spatial_subsample(all_k, min_dist_1x=28.0, max_count=t1_max, rng=rng)
        used_k = {(round(s[0], 1), round(s[1], 1)) for s in t1_k}
        rem_k = [s for s in all_k if (round(s[0], 1), round(s[1], 1)) not in used_k]
        t3_k = _spatial_subsample(rem_k, min_dist_1x=18.0, max_count=t3_max, rng=rng)
        for s in t1_k:
            _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "biome_detail", 1, s[2], prio)
        for s in t3_k:
            _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "biome_detail", 3, s[2], prio - 4)

    # 10. Tier 2: Elbentürme, Packeis, Spinnweben, Mordor-Krater/-Spalten, tote Bäume, Wüsten-Mesas
    for kind, dist_v, max_c, prio in (
        ("elven_spire", 10.0, 40, 62),
        ("ice_floe", 28.0, 420, 42),
        ("spiderweb", 24.0, 110, 44),
        ("mordor_crack", 20.0, 150, 40),
        ("mordor_pit", 20.0, 160, 40),
        ("dead_tree", 20.0, 150, 36),
        ("desert_mesa", 36.0, 140, 42),
    ):
        for s in _spatial_subsample(raw_by_kind.get(kind, []), min_dist_1x=dist_v, max_count=max_c, rng=rng):
            _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], _category_for_kind(kind), 2, s[2], prio)

    # 11. Benannte Ruinen, Grabhügel & Angmar-Türme (Tier 2, alle ~57 mit DE/EN Namen)
    named_ruin_sites = []
    if os.path.isfile(BESIEDLUNG_JSON):
        with open(BESIEDLUNG_JSON, encoding="utf-8") as f:
            named_ruin_sites = json.load(f).get("named_ruin_sites", [])
    for rk in ("ruin_arnor", "ruin_elven", "relic_ancient", "barrow_eriador", "barrow_rohan", "angmar_spire"):
        for s in raw_by_kind.get(rk, []):
            nde, nen = _nearest_ruin_name(s[0], s[1], named_ruin_sites)
            _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "ruin", 2, s[2], 62,
                 name_de=nde, name_en=nen)

    # 12. ALLE Regionaldörfer (Tier <= 1 -> symbols.geojson Tier 2; Rest -> symbols_detail.geojson Tier 3)
    for vk in ("village", "village_shire", "village_rohan", "village_gondor", "village_harad", "village_rhun"):
        for s in raw_by_kind.get(vk, []):
            v_tier = 2 if s[5] <= 1 else 3
            v_prio = 56 if v_tier == 2 else 46
            _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "village", v_tier, s[2], v_prio)

    # 13. Volle kuratierte Kulturland-Felder aus kulturland.json (Tier 3, symbols_detail.geojson)
    if os.path.isfile(KULTURLAND_JSON):
        with open(KULTURLAND_JSON, encoding="utf-8") as f:
            k_cfg = json.load(f)
        for z in k_cfg.get("zones", []):
            zde = (z.get("name") or {}).get("de")
            zen = (z.get("name") or {}).get("en")
            for poly in z.get("polygons", []):
                if len(poly) < 3:
                    continue
                xs = [p[0] for p in poly]
                ys = [p[1] for p in poly]
                x0_p, x1_p = min(xs), max(xs)
                y0_p, y1_p = min(ys), max(ys)
                step = max(13.0, float(z.get("cell_1x", 12.0)) * 1.35)
                added = 0
                py_p = y0_p + step * 0.5
                while py_p < y1_p and added < 180:
                    px_p = x0_p + step * 0.5
                    while px_p < x1_p and added < 180:
                        jx = px_p + float(rng.uniform(-step * 0.22, step * 0.22))
                        jy = py_p + float(rng.uniform(-step * 0.22, step * 0.22))
                        if _point_in_poly(jx, jy, poly):
                            var = int(rng.integers(0, 6))
                            _add(jx, jy, _sprite_name_for("field_patch", var, sprite_keys), "field_patch",
                                 "farmland", 3, float(rng.uniform(0.76, 1.05)), 34,
                                 name_de=zde, name_en=zen)
                            added += 1
                        px_p += step
                    py_p += step

    # 14. Tier 3 Details: ALLE Weinberge, Oasen, Totensümpfe & Orklager (symbols_detail.geojson)
    for kind, prio in (
        ("vineyard", 40),
        ("oasis", 48),
        ("marsh_fallen", 46),
        ("orc_camp", 44),
    ):
        for s in raw_by_kind.get(kind, []):
            _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], _category_for_kind(kind), 3, s[2], prio)

    # 15. Mikro-POIs aus city_icons.py (ohne pygame!) (Tier 3, symbols_detail.geojson)
    icon_map = {
        "village_dot": "icon_village_dot",
        "ford_mark": "icon_ford_mark",
        "beacon_peak": "icon_beacon_peak",
        "ruin": "icon_ruin",
        "harbor_ship": "icon_harbor_ship",
        "cave_arch": "icon_cave_arch",
    }
    for c in _load_cities_without_pygame():
        ic_name = icon_map.get(c.get("kind"))
        if ic_name and ic_name in sprite_keys:
            _add(float(c["x"]), float(c["y"]), ic_name, ic_name, "poi", 3, 0.85, 68,
                 name_de=c.get("de"), name_en=c.get("en"), layer_override=3)

    # 16. Tier 4: Reiche Bodenstruktur im Nah-Detail (symbols_detail.geojson, ab 3.8x)
    for kind, dist_v, max_c, prio in (
        ("rock", 24.0, 3500, 22),
        ("bush", 28.0, 3500, 18),
        ("grass", 32.0, 2500, 14),
    ):
        for s in _spatial_subsample(raw_by_kind.get(kind, []), min_dist_1x=dist_v, max_count=max_c, rng=rng):
            _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], _category_for_kind(kind), 4, s[2], prio)

    # Echte 2.5D Painter's-Order nach sort_key (Boden -> Hügel -> Berge/Wälder -> Landmarks, jeweils Nord -> Süd)
    core_features.sort(key=lambda ft: ft["properties"]["sort_key"])
    detail_features.sort(key=lambda ft: ft["properties"]["sort_key"])

    # Automatische Vollständigkeitsprüfung: 100 % aller Sprite-Referenzen aus BEIDEN Dateien müssen existieren!
    missing = used_sprites - sprite_keys
    if missing:
        raise RuntimeError(f"FEHLENDE SPRITE-REFERENZEN: {sorted(missing)}")

    for mode in ALL_STYLES:
        for fname in ("sprite@2x.json", "sprite.json"):
            jpath = os.path.join(SPRITES_DIR, mode, fname)
            if os.path.isfile(jpath):
                with open(jpath, encoding="utf-8") as f:
                    m_keys = set(json.load(f).keys())
                miss_m = used_sprites - m_keys
                if miss_m:
                    raise RuntimeError(f"In '{mode}/{fname}' fehlen Sprites: {sorted(miss_m)}")

    os.makedirs(WEB_VECTORS_DIR, exist_ok=True)
    for out_path, f_list, label in (
        (SYMBOLS_GEOJSON, core_features, "symbols.geojson"),
        (SYMBOLS_DETAIL_GEOJSON, detail_features, "symbols_detail.geojson"),
    ):
        gj = {"type": "FeatureCollection", "features": f_list}
        tmp_p = f"{out_path}.tmp.{os.getpid()}"
        with open(tmp_p, "w", encoding="utf-8") as f:
            json.dump(gj, f, ensure_ascii=False, separators=(",", ":"))
        os.replace(tmp_p, out_path)
        t_cnt = Counter(ft["properties"]["tier"] for ft in f_list)
        c_cnt = Counter(ft["properties"]["cat"] for ft in f_list)
        sz = os.path.getsize(out_path)
        print(
            f"  {label}: {len(f_list):,} Features, {sz / (1024 * 1024):.2f} MB | "
            f"Tiers: {dict(sorted(t_cnt.items()))} | Cats: {dict(sorted(c_cnt.items()))}",
            flush=True,
        )

    dt = time.perf_counter() - t0
    print(f"  0 fehlende Sprites über beide Dateien ({len(used_sprites)} genutzte Sprites)! Fertig in {dt:.1f} s.", flush=True)
    return {
        "core_total": len(core_features),
        "detail_total": len(detail_features),
        "core_bytes": os.path.getsize(SYMBOLS_GEOJSON),
        "detail_bytes": os.path.getsize(SYMBOLS_DETAIL_GEOJSON),
        "missing_sprites": 0,
        "elapsed_s": round(dt, 1),
    }


def _nearest_name(x, y, max_dist=12.0):
    best_d2 = max_dist * max_dist
    best = (None, None)
    for (lx, ly), names in LANDMARK_NAMES.items():
        d2 = (x - lx) ** 2 + (y - ly) ** 2
        if d2 <= best_d2:
            best_d2 = d2
            best = names
    return best


def _nearest_ruin_name(x, y, sites):
    best_d2 = 1e18
    best = (None, None)
    for st in sites:
        r = float(st.get("radius", 30.0)) + 8.0
        d2 = (x - float(st["x"])) ** 2 + (y - float(st["y"])) ** 2
        if d2 <= r * r and d2 < best_d2:
            best_d2 = d2
            nm = st.get("name") or {}
            best = (nm.get("de"), nm.get("en"))
    return best


def _point_in_poly(x, y, poly):
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i][0], poly[i][1]
        xj, yj = poly[j][0], poly[j][1]
        if ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / ((yj - yi) + 1e-12) + xi):
            inside = not inside
        j = i
    return inside


# --------------------------------------------------------------------------- Main
def main():
    parser = argparse.ArgumentParser(description="Exportiert weiche Relief-Basiskacheln, GPU-Sprites und symbols.geojson.")
    parser.add_argument("--styles", default="papier,farbe,nacht", help="Kommagetrennte Stile (papier,farbe,nacht).")
    parser.add_argument("--skip-base", action="store_true", help="Basiskacheln überspringen.")
    parser.add_argument("--skip-sprites", action="store_true", help="Sprites & symbols.geojson überspringen.")
    args = parser.parse_args()

    styles = [s.strip() for s in args.styles.split(",") if s.strip()]
    for s in styles:
        if s not in ALL_STYLES:
            raise ValueError(f"Unbekannter Stil: {s}. Erlaubt: {ALL_STYLES}")

    t_all = time.perf_counter()
    print(f"[Relief & Sprites] Starte Export für Stile: {styles}", flush=True)

    water_mask = np.load(os.path.join(IMPORT_DIR, "water_mask.npy"))
    heightmap = np.load(os.path.join(IMPORT_DIR, "heightmap.npy"))
    dens_npz = np.load(os.path.join(IMPORT_DIR, "terrain_density.npz"))
    densities = {k: dens_npz[k] for k in dens_npz.files}
    biome_masks = kz.build_biome_masks_half(IMPORT_DIR, densities)

    # Weiche Aquarell-Glättung für Biom-Masken und Gelände-Dichten (keine scharfen Provinz-/Speckle-Kanten!)
    soft_densities = {
        k: np.array(Image.fromarray(v).filter(ImageFilter.GaussianBlur(radius=3.5)), dtype=np.uint8)
        for k, v in densities.items()
    }
    soft_biome_masks = dict(biome_masks)
    for bkey, brad in (
        ("shire", 18.0), ("rohan", 20.0), ("gondor", 20.0),
        ("fangorn_old", 14.0), ("lothlorien", 14.0), ("mirkwood", 14.0),
        ("mordor_nurn", 16.0), ("mordor_core", 16.0), ("angmar_soft", 20.0),
        ("kulturland", 12.0),
    ):
        bm = biome_masks.get(bkey)
        if bm is not None and bm.max() > 0:
            soft_biome_masks[bkey] = np.array(
                Image.fromarray(bm).filter(ImageFilter.GaussianBlur(radius=brad)),
                dtype=np.uint8,
            )

    if not args.skip_base:
        export_all_base_tiles(styles, heightmap, water_mask, soft_densities, soft_biome_masks)

    if not args.skip_sprites:
        sprite_keys, _ = export_all_sprites(styles)
        stil_base = _load_stil("papier")
        export_symbols_geojson(water_mask, heightmap, densities, biome_masks, stil_base, sprite_keys)

    print(f"\n[Relief & Sprites] Gesamter Export fertig in {time.perf_counter() - t_all:.1f} s.", flush=True)


if __name__ == "__main__":
    main()
