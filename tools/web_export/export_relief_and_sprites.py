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
import glob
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
from declutter import declutter  # noqa: E402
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

BARAD_DUR_POS = (4380.0, 1802.0)

# Namen für kuratierte Hero- und Tier-1-Wahrzeichen (DE, EN)
LANDMARK_NAMES = {
    (4334.9, 869.0): ("Erebor", "Lonely Mountain"),
    (3659.0, 1244.0): ("Caradhras", "Caradhras"),
    (3727.0, 761.0): ("Berg Gundabad", "Mount Gundabad"),
    (4309.0, 1822.0): ("Schicksalsberg", "Mount Doom"),
    (3329.5, 1050.2): ("Wetterspitze", "Weathertop"),
    (2794.0, 1070.9): ("Elostirion", "Elostirion"),
    (3009.2, 920.0): ("Annúminas", "Annúminas"),
    (3153.3, 923.3): ("Fornost Erain", "Fornost Erain"),
    (3470.1, 1328.3): ("Ost-in-Edhil", "Ost-in-Edhil"),
    (3298.5, 1310.0): ("Tharbad", "Tharbad"),
    (3416.0, 653.0): ("Carn Dûm", "Carn Dûm"),
    (4102.0, 1876.0): ("Minas Tirith", "Minas Tirith"),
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
    (3613.0, 2036.0): ("Dol Amroth", "Dol Amroth"),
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
    (4340.5, 890.5): ("Thal", "Dale"),
    (4360.5, 958.5): ("Seestadt", "Lake-town"),
    (3677.0, 1729.0): ("Dunharg", "Dunharrow"),
    (3664.3, 1789.0): ("Erech", "Erech"),
    (4011.0, 1642.0): ("Amon Hen", "Amon Hen"),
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
    (3805.0, 991.0): ("Höhlen des Goblinkönigs", "Goblin-town"),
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
def _region_ground(shape, mode, seed):
    """Erdfarbe je Gegend aus web/js/areas/*/regions.json: RGB und Deckkraft in 1/8 Auflösung, Ränder verlaufen weich."""
    regions = []
    for path in sorted(glob.glob(os.path.join(REPO_DIR, "web", "js", "areas", "*", "regions.json"))):
        with open(path, encoding="utf-8") as f:
            regions += [r for r in json.load(f)["regions"] if "ground" in r]
    step = 8
    h, w = (shape[0] + step - 1) // step, (shape[1] + step - 1) // step
    x = (np.arange(w, dtype=np.float32) * step)[None, :]
    y = (np.arange(h, dtype=np.float32) * step)[:, None]
    # Grenzen nicht als Ellipsen erkennbar lassen
    wx = x + (kz.value_noise(x, y, 170.0, seed + 811) - 0.5) * 190.0 + (kz.value_noise(x, y, 48.0, seed + 823) - 0.5) * 60.0
    wy = y + (kz.value_noise(x, y, 170.0, seed + 829) - 0.5) * 190.0 + (kz.value_noise(x, y, 48.0, seed + 839) - 0.5) * 60.0
    total = np.zeros((h, w), dtype=np.float32)
    rgb = np.zeros((h, w, 3), dtype=np.float32)
    for r in regions:
        col = np.array([int(r["ground"][i:i + 2], 16) for i in (1, 3, 5)], dtype=np.float32)
        if mode == "nacht":
            col = col * 0.30 + np.array([4.0, 8.0, 16.0], dtype=np.float32)
        for cx, cy, rx, ry in r["shapes"]:
            t = np.clip(1.5 - np.hypot((wx - cx) / rx, (wy - cy) / ry), 0.0, 1.0)
            t = t * t * (3.0 - 2.0 * t)
            total += t
            rgb += col * t[:, :, None]
    rgb /= np.maximum(total, 1e-3)[:, :, None]
    strength = {"papier": 0.38, "farbe": 0.72, "nacht": 0.42}[mode]
    return rgb, np.clip(total, 0.0, 1.0) * strength


# Tusche bis Pergament, dieselbe Skala wie SEPIA in web/js/hires_art.js
_SEPIA_AT = (0.0, 0.3, 0.6, 0.8, 1.0)
_SEPIA_RGB = ((44, 29, 18), (104, 78, 52), (174, 148, 110), (222, 203, 166), (247, 238, 216))


def _sepia(rgb, keep):
    """Macht aus Farben Brauntöne gleicher Helligkeit, `keep` ist der Rest des Farbtons (Papierstil)."""
    lum = rgb @ np.array([0.30, 0.59, 0.11], dtype=np.float32)
    tone = np.stack([np.interp(lum / 255.0, _SEPIA_AT, [c[i] for c in _SEPIA_RGB]) for i in range(3)], axis=-1)
    return tone.astype(np.float32) + (rgb - lum[..., None]) * keep


PAPER_SEA = (188.0, 184.0, 166.0)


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
            ("shire",       (112.0, 174.0, 78.0),  0.50),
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
    if mode == "papier":  # Meer als etwas dunkleres, kühleres Papier
        c_deep = np.array(PAPER_SEA, dtype=np.float32)
        c_coast = np.array([212.0, 206.0, 186.0], dtype=np.float32)
    c_shallow = np.array([118.0, 194.0, 218.0], dtype=np.float32)
    c_stain = np.array(farben["pergament_fleck"], dtype=np.float32)
    c_base = np.array(farben["pergament_basis"], dtype=np.float32)
    c_light = np.array(farben["pergament_hell"], dtype=np.float32)
    gold_rim = np.array([224.0, 186.0, 108.0], dtype=np.float32)
    alpine_snow = np.array([244.0, 247.0, 252.0], dtype=np.float32)

    ground_rgb, ground_a = _region_ground((H, W), mode, seed)
    ground_img = [Image.fromarray(ground_rgb[:, :, i]) for i in range(3)] + [Image.fromarray(ground_a)]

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

        # 2b. Erdfarben der Gegenden (regions.json)
        gr, gg, gb, ga = (
            np.asarray(im.resize((W, sh), Image.Resampling.BILINEAR, box=(0, y0 / 8, W / 8, y1 / 8))) for im in ground_img
        )
        rgb = rgb * (1.0 - ga[:, :, None]) + np.stack([gr, gg, gb], axis=2) * ga[:, :, None]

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

        if mode == "papier":
            rgb = _sepia(rgb, 0.10)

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
        if mode == "papier":
            deep_sea = [int(c) for c in _sepia(np.array(PAPER_SEA, dtype=np.float32), 0.10)]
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
    if os.path.isfile(meta_path):  # Stile lassen sich einzeln rendern
        with open(meta_path, encoding="utf-8") as f:
            meta["deep_sea"] = {**json.load(f).get("deep_sea", {}), **deep_sea_map}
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


# --------------------------------------------------------------------------- Kreativ-Upgrade: 18 Close-Up-Wahrzeichen, 8 Natur-Details, 18 Karten-Tokens
CLOSEUP_LANDMARK_SPECS = [
    ("closeup_bag_end",            2986.0, 1024.0, "Beutelsend",              "Bag End"),
    ("closeup_prancing_pony",      3205.0, 1048.0, "Zum Tänzelnden Pony",     "The Prancing Pony"),
    ("closeup_rivendell_falls",    3652.0, 1066.0, "Bruchtal & Wasserfälle",  "Rivendell & Falls"),
    ("closeup_entmoot",            3632.0, 1524.0, "Entthing im Fangorn",     "Entmoot of Fangorn"),
    ("closeup_galadriel_mirror",   3824.0, 1344.0, "Caras Galadhon",          "Mirror of Galadriel"),
    ("closeup_argonath",           4046.0, 1609.0, "Argonath",                "The Argonath"),
    ("closeup_orthanc_ring",       3529.0, 1534.0, "Ring von Isengart",       "Ring of Isengard"),
    ("closeup_hornburg",           3569.0, 1651.0, "Hornburg & Klammwall",    "Hornburg & Deeping Wall"),
    ("closeup_meduseld",           3681.0, 1703.0, "Goldene Halle Meduseld",  "Meduseld"),
    ("closeup_minas_tirith_tiers", 4106.0, 1883.0, "Minas Tirith (7 Ringe)",  "Minas Tirith"),
    ("closeup_osgiliath_bridge",   4148.0, 1876.0, "Brücke von Osgiliath",    "Bridge of Osgiliath"),
    ("closeup_minas_morgul",       4205.0, 1854.0, "Minas Morgul",            "Minas Morgul"),
    ("closeup_cirith_ungol",       4234.0, 1849.0, "Turm von Cirith Ungol",   "Tower of Cirith Ungol"),
    ("closeup_mount_doom_crater",  4309.0, 1822.0, "Schicksalsklüfte",        "Cracks of Doom"),
    ("closeup_black_gate",         4216.0, 1710.0, "Morannon (Schwarzes Tor)","The Black Gate"),
    ("closeup_henneth_annun",      4158.0, 1770.0, "Henneth Annûn",           "Henneth Annûn"),
    ("closeup_paths_of_dead",      3677.0, 1742.0, "Pfade der Toten",         "Paths of the Dead"),
    ("closeup_dead_marshes",       4175.0, 1615.0, "Totensümpfe",             "The Dead Marshes"),
]


def _art_pal(mode):
    if mode == "nacht":
        return {
            "ink": (224, 214, 188, 245),
            "ink_soft": (172, 164, 144, 195),
            "ink_dark": (18, 16, 22, 245),
            "stone": (118, 114, 118, 250),
            "stone_hi": (176, 172, 168, 252),
            "stone_sh": (56, 54, 62, 252),
            "dark_rock": (40, 36, 44, 255),
            "dark_rock_hi": (84, 78, 86, 250),
            "grass": (48, 72, 46, 248),
            "grass_hi": (78, 108, 66, 248),
            "grass_sh": (28, 44, 30, 248),
            "leaf": (52, 82, 54, 248),
            "leaf_hi": (86, 120, 74, 248),
            "pine": (34, 58, 46, 250),
            "pine_sh": (18, 32, 28, 252),
            "mallorn": (198, 160, 70, 250),
            "mallorn_hi": (238, 206, 112, 252),
            "bark": (88, 68, 52, 252),
            "bark_sh": (44, 34, 28, 252),
            "wood": (132, 100, 68, 250),
            "roof": (128, 74, 52, 252),
            "gold": (232, 192, 92, 255),
            "gold_sh": (166, 126, 48, 255),
            "silver": (204, 214, 228, 252),
            "water": (70, 114, 146, 242),
            "water_hi": (168, 214, 236, 238),
            "morgul": (124, 218, 152, 245),
            "morgul_soft": (82, 168, 114, 150),
            "lava": (250, 126, 42, 252),
            "lava_hi": (255, 224, 110, 255),
            "lava_sh": (176, 42, 22, 248),
            "snow": (222, 230, 240, 252),
            "ghost": (148, 214, 190, 225),
            "smoke": (180, 178, 186, 120),
            "window": (252, 208, 98, 250),
        }
    if mode == "farbe":
        return {
            "ink": (36, 26, 18, 250),
            "ink_soft": (70, 56, 42, 195),
            "ink_dark": (20, 16, 16, 252),
            "stone": (198, 190, 174, 252),
            "stone_hi": (244, 240, 228, 255),
            "stone_sh": (128, 120, 110, 252),
            "dark_rock": (56, 48, 52, 255),
            "dark_rock_hi": (98, 88, 92, 252),
            "grass": (86, 148, 66, 250),
            "grass_hi": (132, 186, 92, 252),
            "grass_sh": (52, 102, 42, 250),
            "leaf": (76, 134, 62, 250),
            "leaf_hi": (134, 178, 86, 252),
            "pine": (42, 88, 52, 252),
            "pine_sh": (22, 50, 32, 252),
            "mallorn": (224, 178, 54, 252),
            "mallorn_hi": (250, 220, 108, 255),
            "bark": (116, 84, 56, 252),
            "bark_sh": (68, 48, 32, 252),
            "wood": (148, 104, 64, 252),
            "roof": (162, 74, 46, 252),
            "gold": (230, 186, 72, 255),
            "gold_sh": (168, 124, 38, 255),
            "silver": (214, 224, 236, 252),
            "water": (78, 148, 192, 242),
            "water_hi": (210, 238, 252, 242),
            "morgul": (128, 214, 138, 245),
            "morgul_soft": (84, 164, 100, 145),
            "lava": (244, 102, 28, 252),
            "lava_hi": (255, 222, 92, 255),
            "lava_sh": (158, 34, 18, 250),
            "snow": (246, 249, 254, 255),
            "ghost": (142, 206, 182, 215),
            "smoke": (142, 136, 130, 118),
            "window": (255, 214, 92, 255),
        }
    return {
        "ink": (50, 36, 24, 246),
        "ink_soft": (86, 66, 48, 188),
        "ink_dark": (38, 28, 20, 248),
        "stone": (204, 190, 164, 250),
        "stone_hi": (240, 232, 212, 252),
        "stone_sh": (136, 120, 96, 248),
        "dark_rock": (82, 66, 56, 252),
        "dark_rock_hi": (128, 108, 92, 248),
        "grass": (152, 164, 114, 245),
        "grass_hi": (188, 194, 140, 248),
        "grass_sh": (108, 118, 78, 245),
        "leaf": (138, 146, 102, 248),
        "leaf_hi": (180, 182, 134, 248),
        "pine": (98, 106, 78, 248),
        "pine_sh": (64, 68, 50, 248),
        "mallorn": (212, 174, 88, 248),
        "mallorn_hi": (242, 214, 134, 252),
        "bark": (118, 92, 66, 250),
        "bark_sh": (76, 56, 40, 250),
        "wood": (146, 112, 76, 248),
        "roof": (150, 92, 62, 248),
        "gold": (198, 154, 68, 252),
        "gold_sh": (142, 106, 44, 252),
        "silver": (208, 206, 196, 248),
        "water": (106, 136, 144, 236),
        "water_hi": (222, 232, 228, 230),
        "morgul": (126, 180, 128, 235),
        "morgul_soft": (96, 144, 98, 132),
        "lava": (218, 92, 36, 248),
        "lava_hi": (248, 198, 86, 252),
        "lava_sh": (136, 42, 24, 246),
        "snow": (242, 238, 228, 252),
        "ghost": (146, 186, 164, 205),
        "smoke": (150, 138, 122, 110),
        "window": (242, 194, 88, 248),
    }


def _make_closeup_landmarks(mode):
    """18 einzigartige, handgezeichnete Tolkien-Nah-Detail-Illustrationen (4x Übersampling, 96-136 px @2x)."""
    p = _art_pal(mode)
    ss = 4
    out = {}

    def _new(w, h):
        im = Image.new("RGBA", (w * ss, h * ss), (0, 0, 0, 0))
        return im, ImageDraw.Draw(im), w * ss, h * ss, w, h

    def _done(im, w, h):
        return im.resize((w, h), Image.Resampling.LANCZOS)

    def _star(d, cx, cy, r_out, r_in, n, fill, outline=None, lw=1):
        pts = []
        for i in range(n * 2):
            a = -math.pi / 2 + i * math.pi / n
            r = r_out if i % 2 == 0 else r_in
            pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
        d.polygon(pts, fill=fill, outline=outline)
        if outline and lw > 1:
            d.line(pts + [pts[0]], fill=outline, width=lw)

    # 1. Beutelsend (Bag End): grüner Hügel, runde grüne Tür, Schornstein mit Rauch, Festbaum
    im, d, W, H, w, h = _new(118, 92)
    lw = int(1.3 * ss)
    # Festbaum links oben
    d.rectangle([W * 0.19, H * 0.30, W * 0.24, H * 0.56], fill=p["bark"], outline=p["ink"], width=ss)
    for ox, oy, rx, ry, col in (
        (0.21, 0.22, 0.12, 0.13, p["leaf"]), (0.14, 0.27, 0.08, 0.09, p["leaf_hi"]),
        (0.28, 0.26, 0.09, 0.10, p["leaf_hi"]), (0.21, 0.16, 0.08, 0.09, p["leaf_hi"]),
    ):
        d.ellipse([W * (ox - rx), H * (oy - ry), W * (ox + rx), H * (oy + ry)], fill=col, outline=p["ink"], width=ss)
    # Rauch aus Schornstein
    for ox, oy, rr in ((0.61, 0.20, 0.045), (0.66, 0.14, 0.055), (0.72, 0.09, 0.06)):
        d.ellipse([W * (ox - rr), H * (oy - rr * 0.75), W * (ox + rr), H * (oy + rr * 0.75)], fill=p["smoke"])
    # Schornstein
    d.rectangle([W * 0.57, H * 0.23, W * 0.64, H * 0.42], fill=p["roof"], outline=p["ink"], width=ss)
    d.rectangle([W * 0.555, H * 0.22, W * 0.655, H * 0.26], fill=p["stone_hi"], outline=p["ink"], width=ss)
    # Grüner Hügel
    d.pieslice([W * 0.06, H * 0.30, W * 0.94, H * 1.18], 180, 360, fill=p["grass"], outline=p["ink"], width=lw)
    d.arc([W * 0.10, H * 0.34, W * 0.90, H * 1.12], 195, 315, fill=p["grass_hi"], width=int(2.2 * ss))
    # Gartenweg
    d.polygon([(W * 0.46, H * 0.75), (W * 0.54, H * 0.75), (W * 0.60, H * 0.90), (W * 0.38, H * 0.90)],
              fill=p["stone"], outline=p["ink_soft"])
    # Runde grüne Tür + Messingknauf
    d.ellipse([W * 0.40, H * 0.52, W * 0.60, H * 0.78], fill=p["grass_sh"], outline=p["ink"], width=lw)
    d.ellipse([W * 0.42, H * 0.54, W * 0.58, H * 0.76], fill=(56, 134, 66, 255) if mode != "papier" else (96, 138, 76, 255),
              outline=p["ink"], width=ss)
    d.ellipse([W * 0.485, H * 0.635, W * 0.515, H * 0.675], fill=p["gold"], outline=p["ink"], width=max(1, ss // 2))
    # Runde warme Fenster
    for fx in (0.29, 0.71):
        d.ellipse([W * (fx - 0.055), H * 0.58, W * (fx + 0.055), H * 0.71], fill=p["window"], outline=p["ink"], width=ss)
        d.line([(W * fx, H * 0.58), (W * fx, H * 0.71)], fill=p["ink"], width=max(1, ss // 2))
        d.line([(W * (fx - 0.055), H * 0.645), (W * (fx + 0.055), H * 0.645)], fill=p["ink"], width=max(1, ss // 2))
    # Gartenzaun
    for zx in (0.14, 0.21, 0.28, 0.72, 0.79, 0.86):
        d.rectangle([W * zx, H * 0.76, W * (zx + 0.02), H * 0.86], fill=p["wood"], outline=p["ink"], width=max(1, ss // 2))
    d.line([(W * 0.13, H * 0.80), (W * 0.31, H * 0.80)], fill=p["wood"], width=ss)
    d.line([(W * 0.69, H * 0.80), (W * 0.87, H * 0.80)], fill=p["wood"], width=ss)
    out["closeup_bag_end"] = _done(im, w, h)

    # 2. Zum Tänzelnden Pony (Prancing Pony, Bree): Fachwerk-Gasthaus mit Laternenlicht
    im, d, W, H, w, h = _new(112, 92)
    lw = int(1.3 * ss)
    # Boden
    d.ellipse([W * 0.08, H * 0.72, W * 0.92, H * 0.90], fill=p["grass_sh"], outline=p["ink_soft"])
    # Rauch
    for ox, oy, rr in ((0.72, 0.19, 0.04), (0.77, 0.13, 0.05)):
        d.ellipse([W * (ox - rr), H * (oy - rr * 0.8), W * (ox + rr), H * (oy + rr * 0.8)], fill=p["smoke"])
    # Schornstein
    d.rectangle([W * 0.68, H * 0.22, W * 0.75, H * 0.44], fill=p["stone_sh"], outline=p["ink"], width=ss)
    # Erdgeschoss & Seitenflügel
    d.rectangle([W * 0.14, H * 0.56, W * 0.86, H * 0.82], fill=p["stone_hi"], outline=p["ink"], width=lw)
    d.rectangle([W * 0.28, H * 0.36, W * 0.72, H * 0.58], fill=p["stone"], outline=p["ink"], width=lw)
    # Fachwerk-Balken
    for bx in (0.28, 0.42, 0.58, 0.72):
        d.line([(W * bx, H * 0.36), (W * bx, H * 0.58)], fill=p["bark_sh"], width=int(1.2 * ss))
    d.line([(W * 0.28, H * 0.47), (W * 0.72, H * 0.47)], fill=p["bark_sh"], width=ss)
    d.line([(W * 0.28, H * 0.36), (W * 0.42, H * 0.47)], fill=p["bark_sh"], width=ss)
    d.line([(W * 0.72, H * 0.36), (W * 0.58, H * 0.47)], fill=p["bark_sh"], width=ss)
    # Steiles Dach & Seitenflügel-Dächer
    d.polygon([(W * 0.21, H * 0.39), (W * 0.50, H * 0.16), (W * 0.79, H * 0.39)], fill=p["roof"], outline=p["ink"], width=lw)
    d.polygon([(W * 0.08, H * 0.58), (W * 0.28, H * 0.46), (W * 0.28, H * 0.58)], fill=p["roof"], outline=p["ink"], width=ss)
    d.polygon([(W * 0.72, H * 0.46), (W * 0.92, H * 0.58), (W * 0.72, H * 0.58)], fill=p["roof"], outline=p["ink"], width=ss)
    # Warme Fenster
    for wx, wy in ((0.20, 0.63), (0.34, 0.63), (0.62, 0.63), (0.76, 0.63), (0.34, 0.40), (0.50, 0.40), (0.62, 0.40)):
        d.rectangle([W * wx, H * wy, W * (wx + 0.07), H * (wy + 0.10)], fill=p["window"], outline=p["ink"], width=ss)
    # Torbogen + Laterne
    d.pieslice([W * 0.44, H * 0.64, W * 0.56, H * 0.96], 180, 360, fill=p["bark_sh"], outline=p["ink"], width=ss)
    # Laternen-Lichtschein + Wirtshausschild
    d.ellipse([W * 0.41, H * 0.57, W * 0.59, H * 0.75], fill=(255, 208, 92, 65))
    d.line([(W * 0.12, H * 0.64), (W * 0.12, H * 0.84)], fill=p["ink"], width=ss)
    d.line([(W * 0.12, H * 0.64), (W * 0.04, H * 0.64)], fill=p["ink"], width=ss)
    d.rectangle([W * 0.02, H * 0.66, W * 0.10, H * 0.75], fill=p["gold"], outline=p["ink"], width=max(1, ss // 2))
    out["closeup_prancing_pony"] = _done(im, w, h)

    # 3. Bruchtal (Rivendell): Wasserfälle, Elben-Steinbrücke & Letztes Heimeliges Haus
    im, d, W, H, w, h = _new(124, 96)
    lw = int(1.2 * ss)
    # Steile Klippen links & rechts
    d.polygon([(0, H * 0.88), (0, H * 0.14), (W * 0.24, H * 0.24), (W * 0.34, H * 0.88)], fill=p["stone_sh"], outline=p["ink"], width=lw)
    d.polygon([(W, H * 0.88), (W, H * 0.16), (W * 0.74, H * 0.26), (W * 0.66, H * 0.88)], fill=p["stone_sh"], outline=p["ink"], width=lw)
    # Wasserfall-Bahnen
    d.rectangle([W * 0.17, H * 0.24, W * 0.26, H * 0.86], fill=p["water"])
    d.rectangle([W * 0.74, H * 0.26, W * 0.82, H * 0.86], fill=p["water"])
    for fx in (0.19, 0.23, 0.76, 0.80):
        d.line([(W * fx, H * 0.26), (W * fx, H * 0.84)], fill=p["water_hi"], width=int(1.2 * ss))
    # Flussbecken unten
    d.ellipse([W * 0.08, H * 0.74, W * 0.92, H * 0.92], fill=p["water"], outline=p["ink_soft"])
    # Letztes Heimeliges Haus (elegant, Elben-Bögen, spitze Türmchen)
    d.rectangle([W * 0.33, H * 0.36, W * 0.67, H * 0.66], fill=p["stone_hi"], outline=p["ink"], width=lw)
    for tx, th in ((0.35, 0.20), (0.50, 0.14), (0.65, 0.22)):
        d.rectangle([W * (tx - 0.045), H * (th + 0.08), W * (tx + 0.045), H * 0.44], fill=p["stone_hi"], outline=p["ink"], width=ss)
        d.polygon([(W * (tx - 0.06), H * (th + 0.09)), (W * tx, H * th), (W * (tx + 0.06), H * (th + 0.09))],
                  fill=p["roof"], outline=p["ink"], width=ss)
    for ax in (0.39, 0.50, 0.61):
        d.pieslice([W * (ax - 0.04), H * 0.46, W * (ax + 0.04), H * 0.66], 180, 360, fill=p["window"], outline=p["ink"], width=max(1, ss // 2))
    # Geschwungene Elben-Steinbrücke
    d.pieslice([W * 0.16, H * 0.58, W * 0.84, H * 1.02], 195, 345, fill=p["stone"], outline=p["ink"], width=lw)
    d.pieslice([W * 0.24, H * 0.68, W * 0.76, H * 1.06], 190, 350, fill=p["water"], outline=p["ink"], width=ss)
    # Grüne Baumkronen
    for cx, cy, r in ((0.30, 0.56, 0.07), (0.70, 0.56, 0.07), (0.12, 0.34, 0.06), (0.88, 0.34, 0.06)):
        d.ellipse([W * (cx - r), H * (cy - r), W * (cx + r), H * (cy + r)], fill=p["leaf_hi"], outline=p["ink"], width=ss)
    out["closeup_rivendell_falls"] = _done(im, w, h)

    # 4. Entthing im Fangorn (Entmoot): knorrige Ent-Eichen im Kreis, Moosfelsen & Nebel
    im, d, W, H, w, h = _new(112, 92)
    d.ellipse([W * 0.08, H * 0.64, W * 0.92, H * 0.92], fill=p["grass_sh"], outline=p["ink_soft"])
    d.ellipse([W * 0.24, H * 0.68, W * 0.76, H * 0.86], fill=(220, 232, 212, 75))
    # 3 uralte knorrige Bäume / Ents im Halbkreis
    for bx, sc, is_mid in ((0.22, 0.85, False), (0.50, 1.08, True), (0.78, 0.85, False)):
        bw = 0.06 * sc
        top = 0.32 if is_mid else 0.40
        d.polygon([
            (W * (bx - bw * 1.4), H * 0.76), (W * (bx - bw), H * top),
            (W * (bx + bw), H * top), (W * (bx + bw * 1.4), H * 0.76),
        ], fill=p["bark"], outline=p["ink"], width=ss)
        # Augen / Knorren-Gesicht beim mittleren Ent
        if is_mid:
            d.ellipse([W * 0.47, H * 0.44, W * 0.49, H * 0.47], fill=p["mallorn_hi"])
            d.ellipse([W * 0.51, H * 0.44, W * 0.53, H * 0.47], fill=p["mallorn_hi"])
        # Ausladende Äste & Krone
        d.line([(W * bx, H * (top + 0.06)), (W * (bx - 0.14 * sc), H * (top - 0.08))], fill=p["bark_sh"], width=int(1.8 * ss))
        d.line([(W * bx, H * (top + 0.06)), (W * (bx + 0.14 * sc), H * (top - 0.08))], fill=p["bark_sh"], width=int(1.8 * ss))
        cr = 0.14 * sc
        d.ellipse([W * (bx - cr), H * (top - cr * 1.3), W * (bx + cr), H * (top + cr * 0.5)],
                  fill=p["pine"], outline=p["ink"], width=ss)
        d.ellipse([W * (bx - cr * 0.75), H * (top - cr * 1.4), W * (bx + cr * 0.55), H * (top - cr * 0.2)],
                  fill=p["leaf_hi"])
    # Moosfelsen im Steinkreis
    for rx, ry, rw in ((0.33, 0.74, 0.06), (0.50, 0.79, 0.08), (0.67, 0.74, 0.06)):
        d.ellipse([W * (rx - rw), H * (ry - 0.04), W * (rx + rw), H * (ry + 0.05)], fill=p["stone_sh"], outline=p["ink"], width=ss)
        d.arc([W * (rx - rw * 0.7), H * (ry - 0.03), W * (rx + rw * 0.7), H * (ry + 0.03)], 190, 350, fill=p["grass_hi"], width=int(1.5 * ss))
    out["closeup_entmoot"] = _done(im, w, h)

    # 5. Caras Galadhon / Spiegel der Galadriel: goldene Mallorn-Flets & silberner Brunnen
    im, d, W, H, w, h = _new(112, 98)
    d.ellipse([W * 0.10, H * 0.72, W * 0.90, H * 0.92], fill=p["grass"], outline=p["ink_soft"])
    # 2 hohe silbergraue Mallorn-Stämme mit goldenen Kronen & Plattformen (Flets)
    for tx, fy in ((0.28, 0.44), (0.72, 0.40)):
        d.polygon([(W * (tx - 0.05), H * 0.78), (W * (tx - 0.025), H * 0.28),
                   (W * (tx + 0.025), H * 0.28), (W * (tx + 0.05), H * 0.78)],
                  fill=p["silver"], outline=p["ink"], width=ss)
        # Goldene Krone
        d.ellipse([W * (tx - 0.19), H * (fy - 0.30), W * (tx + 0.19), H * (fy - 0.02)],
                  fill=p["mallorn"], outline=p["ink"], width=ss)
        d.ellipse([W * (tx - 0.13), H * (fy - 0.28), W * (tx + 0.10), H * (fy - 0.10)], fill=p["mallorn_hi"])
        # Flet-Plattform + kleiner Pavilion
        d.rectangle([W * (tx - 0.12), H * fy, W * (tx + 0.12), H * (fy + 0.04)], fill=p["gold"], outline=p["ink"], width=ss)
        d.polygon([(W * (tx - 0.08), H * fy), (W * tx, H * (fy - 0.10)), (W * (tx + 0.08), H * fy)],
                  fill=p["stone_hi"], outline=p["ink"], width=ss)
    # Spiegel-Brunnen der Galadriel in der Mitte
    d.rectangle([W * 0.45, H * 0.62, W * 0.55, H * 0.78], fill=p["stone_hi"], outline=p["ink"], width=ss)
    d.ellipse([W * 0.34, H * 0.56, W * 0.66, H * 0.68], fill=p["silver"], outline=p["ink"], width=int(1.3 * ss))
    d.ellipse([W * 0.38, H * 0.58, W * 0.62, H * 0.66], fill=p["water_hi"], outline=p["water"], width=ss)
    # Feiner Sternenschimmer auf dem Spiegel
    _star(d, W * 0.50, H * 0.615, W * 0.05, W * 0.015, 4, (255, 255, 240, 255))
    out["closeup_galadriel_mirror"] = _done(im, w, h)

    # 6. Argonath: zwei gigantische weiße Königsstatuen links & rechts des Anduin
    im, d, W, H, w, h = _new(124, 108)
    lw = int(1.3 * ss)
    # Anduin-Fluss zwischen den Statuen
    d.polygon([(W * 0.34, H * 0.62), (W * 0.66, H * 0.62), (W * 0.80, H * 0.94), (W * 0.20, H * 0.94)],
              fill=p["water"], outline=p["ink_soft"])
    d.line([(W * 0.42, H * 0.70), (W * 0.36, H * 0.90)], fill=p["water_hi"], width=ss)
    d.line([(W * 0.58, H * 0.70), (W * 0.64, H * 0.90)], fill=p["water_hi"], width=ss)
    # Zwei gigantische Statuen (Isildur & Anárion)
    for sx, side in ((0.25, -1), (0.75, 1)):
        # Fels-Sockel
        d.polygon([(W * (sx - 0.19), H * 0.94), (W * (sx - 0.14), H * 0.66),
                   (W * (sx + 0.14), H * 0.66), (W * (sx + 0.19), H * 0.94)],
                  fill=p["stone_sh"], outline=p["ink"], width=lw)
        # Körper / Gewand
        d.polygon([(W * (sx - 0.10), H * 0.68), (W * (sx - 0.08), H * 0.28),
                   (W * (sx + 0.08), H * 0.28), (W * (sx + 0.10), H * 0.68)],
                  fill=p["stone_hi"], outline=p["ink"], width=lw)
        # Schattenseite
        d.polygon([(W * sx, H * 0.68), (W * sx, H * 0.28),
                   (W * (sx + 0.08), H * 0.28), (W * (sx + 0.10), H * 0.68)],
                  fill=p["stone"])
        # Kopf + Krone
        d.ellipse([W * (sx - 0.055), H * 0.17, W * (sx + 0.055), H * 0.30], fill=p["stone_hi"], outline=p["ink"], width=ss)
        d.polygon([(W * (sx - 0.06), H * 0.20), (W * (sx - 0.03), H * 0.11), (W * sx, H * 0.16),
                   (W * (sx + 0.03), H * 0.11), (W * (sx + 0.06), H * 0.20)],
                  fill=p["gold"], outline=p["ink"], width=ss)
        # Erhobener Warn-Arm zur Mitte!
        arm_x = sx - side * 0.12
        d.line([(W * (sx - side * 0.06), H * 0.34), (W * arm_x, H * 0.30), (W * (arm_x - side * 0.02), H * 0.22)],
               fill=p["stone_hi"], width=int(4.0 * ss))
        d.line([(W * (sx - side * 0.06), H * 0.34), (W * arm_x, H * 0.30), (W * (arm_x - side * 0.02), H * 0.22)],
               fill=p["ink"], width=ss)
    out["closeup_argonath"] = _done(im, w, h)

    # 7. Ring von Isengart (Nan Curunír): schwarzer Obsidian-Turm Orthanc + Steinring + Rauchgruben
    im, d, W, H, w, h = _new(118, 108)
    lw = int(1.3 * ss)
    # Äußerer Steinring (Perspektive)
    d.ellipse([W * 0.06, H * 0.44, W * 0.94, H * 0.92], fill=p["dark_rock_hi"], outline=p["ink"], width=lw)
    d.ellipse([W * 0.14, H * 0.49, W * 0.86, H * 0.87], fill=p["dark_rock"], outline=p["ink"], width=ss)
    # Rauchgruben im Hof
    for fx, fy in ((0.28, 0.66), (0.72, 0.66), (0.36, 0.78), (0.64, 0.78)):
        d.ellipse([W * (fx - 0.055), H * (fy - 0.03), W * (fx + 0.055), H * (fy + 0.03)],
                  fill=p["lava_sh"], outline=p["ink"])
        d.ellipse([W * (fx - 0.03), H * (fy - 0.015), W * (fx + 0.03), H * (fy + 0.015)], fill=p["lava"])
        d.ellipse([W * (fx - 0.035), H * (fy - 0.10), W * (fx + 0.035), H * (fy - 0.02)], fill=p["smoke"])
    # Orthanc (4-zackiger schwarzer Obsidian-Turm)
    d.polygon([
        (W * 0.41, H * 0.70), (W * 0.44, H * 0.24), (W * 0.40, H * 0.06),
        (W * 0.46, H * 0.20), (W * 0.50, H * 0.04), (W * 0.54, H * 0.20),
        (W * 0.60, H * 0.06), (W * 0.56, H * 0.24), (W * 0.59, H * 0.70),
    ], fill=p["dark_rock"], outline=p["ink"], width=lw)
    d.line([(W * 0.50, H * 0.20), (W * 0.50, H * 0.68)], fill=p["dark_rock_hi"], width=int(1.6 * ss))
    out["closeup_orthanc_ring"] = _done(im, w, h)

    # 8. Helms Klamm (Hornburg): Felsschlucht, Klammwall & Hornburg-Turm
    im, d, W, H, w, h = _new(124, 96)
    lw = int(1.3 * ss)
    # Felswände links & rechts
    d.polygon([(0, H * 0.90), (0, H * 0.14), (W * 0.34, H * 0.34), (W * 0.40, H * 0.90)],
              fill=p["stone_sh"], outline=p["ink"], width=lw)
    d.polygon([(W, H * 0.90), (W, H * 0.18), (W * 0.70, H * 0.38), (W * 0.64, H * 0.90)],
              fill=p["stone_sh"], outline=p["ink"], width=lw)
    # Klammwall (lange geschwungene Mauer)
    d.rectangle([W * 0.16, H * 0.58, W * 0.84, H * 0.84], fill=p["stone"], outline=p["ink"], width=lw)
    for bx in range(7):
        px = 0.18 + bx * 0.10
        d.rectangle([W * px, H * 0.52, W * (px + 0.06), H * 0.58], fill=p["stone_hi"], outline=p["ink"], width=ss)
    # Bachdurchlass im Wall
    d.pieslice([W * 0.44, H * 0.70, W * 0.56, H * 0.98], 180, 360, fill=p["water"], outline=p["ink"], width=ss)
    # Hornburg-Turm auf dem Felsvorsprung
    d.rectangle([W * 0.20, H * 0.24, W * 0.42, H * 0.62], fill=p["stone_hi"], outline=p["ink"], width=lw)
    for bx in (0.20, 0.28, 0.36):
        d.rectangle([W * bx, H * 0.18, W * (bx + 0.055), H * 0.24], fill=p["stone_hi"], outline=p["ink"], width=ss)
    d.rectangle([W * 0.27, H * 0.34, W * 0.35, H * 0.44], fill=p["window"], outline=p["ink"], width=max(1, ss // 2))
    out["closeup_hornburg"] = _done(im, w, h)

    # 9. Edoras / Goldene Halle Meduseld: grüner Hügel, goldene Halle, Simbelmynë-Grabhügel
    im, d, W, H, w, h = _new(118, 96)
    lw = int(1.3 * ss)
    # Hügel
    d.pieslice([W * 0.04, H * 0.36, W * 0.96, H * 1.18], 180, 360, fill=p["grass"], outline=p["ink"], width=lw)
    # Palisade
    d.line([(W * 0.14, H * 0.66), (W * 0.86, H * 0.66)], fill=p["wood"], width=int(2.4 * ss))
    for px in range(13):
        x = 0.16 + px * 0.056
        d.line([(W * x, H * 0.62), (W * x, H * 0.72)], fill=p["ink"], width=max(1, ss // 2))
    # Goldene Halle Meduseld
    d.rectangle([W * 0.26, H * 0.36, W * 0.74, H * 0.62], fill=p["wood"], outline=p["ink"], width=lw)
    d.polygon([(W * 0.20, H * 0.40), (W * 0.50, H * 0.14), (W * 0.80, H * 0.40)], fill=p["gold"], outline=p["ink"], width=lw)
    d.polygon([(W * 0.50, H * 0.14), (W * 0.80, H * 0.40), (W * 0.50, H * 0.40)], fill=p["gold_sh"])
    d.line([(W * 0.20, H * 0.40), (W * 0.50, H * 0.14), (W * 0.80, H * 0.40)], fill=p["ink"], width=lw)
    d.pieslice([W * 0.44, H * 0.44, W * 0.56, H * 0.72], 180, 360, fill=p["gold_sh"], outline=p["ink"], width=ss)
    # Grabhügel mit Simbelmynë-Pünktchen vorne
    for gx in (0.20, 0.38, 0.62, 0.80):
        d.pieslice([W * (gx - 0.08), H * 0.74, W * (gx + 0.08), H * 0.92], 180, 360, fill=p["grass_hi"], outline=p["ink"], width=ss)
        d.ellipse([W * (gx - 0.015), H * 0.77, W * (gx + 0.015), H * 0.80], fill=p["snow"])
    out["closeup_meduseld"] = _done(im, w, h)

    # 10. Minas Tirith (7 Terrassenringe, Bergsporn & Weißer Turm)
    im, d, W, H, w, h = _new(124, 114)
    lw = int(1.2 * ss)
    # Bergmassiv hinten (Mindolluin)
    d.polygon([(W * 0.06, H * 0.90), (W * 0.28, H * 0.26), (W * 0.50, H * 0.16),
               (W * 0.76, H * 0.32), (W * 0.94, H * 0.90)],
              fill=p["stone_sh"], outline=p["ink"], width=lw)
    # 7 weiße Terrassenringe
    for i in range(7):
        t = i / 6.0
        half_w = 0.40 - t * 0.24
        y_top = 0.78 - t * 0.44
        y_bot = y_top + 0.11
        d.polygon([(W * (0.50 - half_w), H * y_bot), (W * (0.50 - half_w), H * y_top),
                   (W * (0.50 + half_w), H * y_top), (W * (0.50 + half_w), H * y_bot)],
                  fill=p["stone_hi"] if i % 2 == 0 else p["stone"], outline=p["ink"], width=ss)
    # Großer Felssporn in der Mitte (Prow)
    d.polygon([(W * 0.44, H * 0.88), (W * 0.47, H * 0.28), (W * 0.53, H * 0.28), (W * 0.56, H * 0.88)],
              fill=p["stone_hi"], outline=p["ink"], width=lw)
    # Weißer Turm von Ecthelion oben
    d.rectangle([W * 0.465, H * 0.10, W * 0.535, H * 0.32], fill=p["snow"], outline=p["ink"], width=lw)
    d.polygon([(W * 0.455, H * 0.11), (W * 0.50, H * 0.02), (W * 0.545, H * 0.11)], fill=p["gold"], outline=p["ink"], width=ss)
    out["closeup_minas_tirith_tiers"] = _done(im, w, h)

    # 11. Osgiliath: zerbrochene Anduin-Brücke & Sternenkuppel-Ruine
    im, d, W, H, w, h = _new(120, 90)
    d.polygon([(W * 0.30, H * 0.26), (W * 0.70, H * 0.26), (W * 0.78, H * 0.90), (W * 0.22, H * 0.90)],
              fill=p["water"], outline=p["ink_soft"])
    # Ruinen-Ufer links & rechts + zerbrochene Sternenkuppel
    d.rectangle([W * 0.06, H * 0.34, W * 0.32, H * 0.82], fill=p["stone"], outline=p["ink"], width=ss)
    d.pieslice([W * 0.08, H * 0.16, W * 0.30, H * 0.52], 180, 320, fill=p["stone_hi"], outline=p["ink"], width=ss)
    d.rectangle([W * 0.68, H * 0.38, W * 0.94, H * 0.82], fill=p["stone_sh"], outline=p["ink"], width=ss)
    # Gebrochene Brücke über dem Anduin (Lücke in der Mitte!)
    d.pieslice([W * 0.18, H * 0.44, W * 0.54, H * 0.92], 190, 290, fill=p["stone_hi"], outline=p["ink"], width=int(1.2 * ss))
    d.pieslice([W * 0.48, H * 0.44, W * 0.84, H * 0.92], 250, 350, fill=p["stone_hi"], outline=p["ink"], width=int(1.2 * ss))
    out["closeup_osgiliath_bridge"] = _done(im, w, h)

    # 12. Minas Morgul: bleich-grün glimmender Turm & Geisterbrücke
    im, d, W, H, w, h = _new(114, 108)
    lw = int(1.3 * ss)
    # Fahler grüner Leuchtschein
    d.ellipse([W * 0.22, H * 0.06, W * 0.78, H * 0.66], fill=p["morgul_soft"])
    # Stadtmauer & Zinnen
    d.polygon([(W * 0.18, H * 0.84), (W * 0.22, H * 0.54), (W * 0.78, H * 0.54), (W * 0.82, H * 0.84)],
              fill=p["stone_sh"], outline=p["ink"], width=lw)
    # Leuchtender Hauptturm
    d.polygon([(W * 0.40, H * 0.72), (W * 0.44, H * 0.18), (W * 0.50, H * 0.06),
               (W * 0.56, H * 0.18), (W * 0.60, H * 0.72)], fill=p["morgul"], outline=p["ink"], width=lw)
    d.ellipse([W * 0.44, H * 0.22, W * 0.56, H * 0.34], fill=(220, 255, 218, 255), outline=p["ink"], width=max(1, ss // 2))
    # Geisterbrücke vorne
    d.pieslice([W * 0.12, H * 0.70, W * 0.88, H * 1.06], 195, 345, fill=p["stone"], outline=p["ink"], width=ss)
    out["closeup_minas_morgul"] = _done(im, w, h)

    # 13. Cirith Ungol: zackiger Wachturm, Höhlenmaul & Spinnweben
    im, d, W, H, w, h = _new(108, 100)
    # Felsmassiv
    d.polygon([(W * 0.04, H * 0.90), (W * 0.18, H * 0.34), (W * 0.56, H * 0.26),
               (W * 0.96, H * 0.48), (W * 0.94, H * 0.90)], fill=p["dark_rock"], outline=p["ink"], width=ss)
    # Zackiger Turm (3 Stufen)
    d.rectangle([W * 0.30, H * 0.34, W * 0.56, H * 0.64], fill=p["dark_rock_hi"], outline=p["ink"], width=ss)
    d.rectangle([W * 0.35, H * 0.16, W * 0.51, H * 0.36], fill=p["dark_rock"], outline=p["ink"], width=ss)
    for tx in (0.35, 0.43, 0.49):
        d.polygon([(W * tx, H * 0.17), (W * (tx + 0.02), H * 0.06), (W * (tx + 0.045), H * 0.17)],
                  fill=p["dark_rock"], outline=p["ink"], width=ss)
    # Dunkle Höhle von Kankra (Shelob)
    d.pieslice([W * 0.58, H * 0.58, W * 0.90, H * 1.08], 180, 360, fill=p["ink_dark"], outline=p["ink"], width=ss)
    # Spinnweben-Strahlen in der Höhle
    cx_w, cy_w = W * 0.74, H * 0.76
    for i in range(6):
        a = -math.pi + i * math.pi / 5.0
        d.line([(cx_w, cy_w), (cx_w + math.cos(a) * W * 0.15, cy_w + math.sin(a) * H * 0.16)],
               fill=p["silver"], width=max(1, ss // 2))
    out["closeup_cirith_ungol"] = _done(im, w, h)

    # 14. Schicksalsberg-Krater (Mount Doom): hochdetaillierter Nah-Krater + Lavarinnen
    im, d, W, H, w, h = _new(134, 110)
    lw = int(1.3 * ss)
    # Glut-Halo
    d.ellipse([W * 0.18, H * 0.04, W * 0.82, H * 0.46], fill=(244, 96, 26, 75))
    # Vulkan-Flanken
    d.polygon([(W * 0.04, H * 0.92), (W * 0.28, H * 0.42), (W * 0.36, H * 0.26),
               (W * 0.64, H * 0.26), (W * 0.72, H * 0.42), (W * 0.96, H * 0.92)],
              fill=p["dark_rock"], outline=p["ink"], width=lw)
    d.polygon([(W * 0.50, H * 0.26), (W * 0.64, H * 0.26), (W * 0.72, H * 0.42),
               (W * 0.96, H * 0.92), (W * 0.52, H * 0.92)], fill=p["ink_dark"])
    # Krater-Schlund
    d.ellipse([W * 0.35, H * 0.20, W * 0.65, H * 0.33], fill=p["lava_sh"], outline=p["ink"], width=lw)
    d.ellipse([W * 0.39, H * 0.22, W * 0.61, H * 0.31], fill=p["lava"])
    d.ellipse([W * 0.44, H * 0.235, W * 0.56, H * 0.29], fill=p["lava_hi"])
    # Glühende Lavarinnen die Flanken hinab
    for pts in (
        [(0.44, 0.30), (0.38, 0.48), (0.32, 0.68), (0.24, 0.88)],
        [(0.52, 0.31), (0.50, 0.52), (0.54, 0.72), (0.50, 0.90)],
        [(0.59, 0.30), (0.66, 0.50), (0.72, 0.70), (0.80, 0.88)],
    ):
        spts = [(W * a, H * b) for a, b in pts]
        d.line(spts, fill=p["lava_sh"], width=int(4.2 * ss), joint="curve")
        d.line(spts, fill=p["lava"], width=int(2.2 * ss), joint="curve")
        d.line(spts[:3], fill=p["lava_hi"], width=int(0.9 * ss), joint="curve")
    out["closeup_mount_doom_crater"] = _done(im, w, h)

    # 15. Morannon (Schwarzes Tor): die zwei schwarzen Zähne Carchost & Narchost + Eisentor
    im, d, W, H, w, h = _new(124, 96)
    lw = int(1.3 * ss)
    # Schwarze Mauer + Eisentor
    d.rectangle([W * 0.22, H * 0.46, W * 0.78, H * 0.88], fill=p["dark_rock_hi"], outline=p["ink"], width=lw)
    d.rectangle([W * 0.36, H * 0.52, W * 0.64, H * 0.88], fill=p["ink_dark"], outline=p["ink"], width=lw)
    for gx in (0.42, 0.50, 0.58):
        d.line([(W * gx, H * 0.52), (W * gx, H * 0.88)], fill=p["dark_rock_hi"], width=int(1.2 * ss))
    d.line([(W * 0.36, H * 0.64), (W * 0.64, H * 0.64)], fill=p["dark_rock_hi"], width=ss)
    d.line([(W * 0.36, H * 0.76), (W * 0.64, H * 0.76)], fill=p["dark_rock_hi"], width=ss)
    # Die zwei Zähne Carchost & Narchost
    for tx in (0.18, 0.82):
        d.polygon([(W * (tx - 0.11), H * 0.88), (W * (tx - 0.08), H * 0.22), (W * tx, H * 0.06),
                   (W * (tx + 0.08), H * 0.22), (W * (tx + 0.11), H * 0.88)],
                  fill=p["dark_rock"], outline=p["ink"], width=lw)
        d.ellipse([W * (tx - 0.025), H * 0.26, W * (tx + 0.025), H * 0.32], fill=p["lava"])
    out["closeup_black_gate"] = _done(im, w, h)

    # 16. Henneth Annûn: Wasserfall-Grotte in Ithilien
    im, d, W, H, w, h = _new(108, 92)
    d.pieslice([W * 0.08, H * 0.12, W * 0.92, H * 1.18], 180, 360, fill=p["stone_sh"], outline=p["ink"], width=ss)
    d.pieslice([W * 0.24, H * 0.32, W * 0.76, H * 1.06], 180, 360, fill=p["ink_dark"], outline=p["ink"], width=ss)
    # Breiter Wasserfall-Schleier über dem Höhleneingang
    d.rectangle([W * 0.36, H * 0.22, W * 0.64, H * 0.78], fill=p["water"])
    for fx in (0.40, 0.48, 0.54, 0.60):
        d.line([(W * fx, H * 0.24), (W * fx, H * 0.76)], fill=p["water_hi"], width=int(1.4 * ss))
    d.ellipse([W * 0.12, H * 0.70, W * 0.88, H * 0.92], fill=p["water"], outline=p["ink_soft"])
    for lx, ly in ((0.18, 0.34), (0.82, 0.36), (0.28, 0.20), (0.72, 0.22)):
        d.ellipse([W * (lx - 0.09), H * (ly - 0.08), W * (lx + 0.09), H * (ly + 0.08)],
                  fill=p["leaf"], outline=p["ink"], width=ss)
    out["closeup_henneth_annun"] = _done(im, w, h)

    # 17. Pfade der Toten / Dunharg: dunkles Felsentor am Dwimorberg mit Púkel-Steinen
    im, d, W, H, w, h = _new(108, 96)
    d.polygon([(W * 0.06, H * 0.88), (W * 0.24, H * 0.18), (W * 0.50, H * 0.08),
               (W * 0.78, H * 0.22), (W * 0.94, H * 0.88)], fill=p["stone_sh"], outline=p["ink"], width=ss)
    # Schwarzes Felsentor + Geisterschimmer
    d.ellipse([W * 0.32, H * 0.42, W * 0.68, H * 0.88], fill=p["ghost"])
    d.pieslice([W * 0.38, H * 0.48, W * 0.62, H * 1.12], 180, 360, fill=p["ink_dark"], outline=p["ink"], width=ss)
    # Púkel-Steine / stehende Steine links & rechts des Pfads
    for sx in (0.18, 0.26, 0.74, 0.82):
        d.polygon([(W * (sx - 0.03), H * 0.88), (W * (sx - 0.02), H * 0.64),
                   (W * sx, H * 0.58), (W * (sx + 0.02), H * 0.64), (W * (sx + 0.03), H * 0.88)],
                  fill=p["stone"], outline=p["ink"], width=ss)
    out["closeup_paths_of_dead"] = _done(im, w, h)

    # 18. Totensümpfe (Dead Marshes): dunkle Tümpel & gespenstische blasse Irrlichter
    im, d, W, H, w, h = _new(116, 86)
    d.ellipse([W * 0.06, H * 0.38, W * 0.94, H * 0.88], fill=p["grass_sh"], outline=p["ink_soft"])
    for px, py, rx, ry in ((0.30, 0.62, 0.20, 0.12), (0.68, 0.58, 0.22, 0.13), (0.50, 0.74, 0.18, 0.09)):
        d.ellipse([W * (px - rx), H * (py - ry), W * (px + rx), H * (py + ry)],
                  fill=p["water"], outline=p["ink_soft"])
    # Schilfhalme
    for rx in (0.14, 0.18, 0.46, 0.50, 0.82, 0.86):
        d.line([(W * rx, H * 0.76), (W * (rx + 0.02), H * 0.44)], fill=p["ink"], width=ss)
    # Gespenstische Irrlichter
    for fx, fy, r in ((0.28, 0.36, 0.08), (0.52, 0.26, 0.09), (0.74, 0.40, 0.07)):
        d.ellipse([W * (fx - r), H * (fy - r), W * (fx + r), H * (fy + r)], fill=(142, 224, 198, 95))
        d.ellipse([W * (fx - r * 0.42), H * (fy - r * 0.42), W * (fx + r * 0.42), H * (fy + r * 0.42)],
                  fill=(228, 255, 240, 245))
    out["closeup_dead_marshes"] = _done(im, w, h)

    return out


def _make_detail_nature_sprites(mode):
    """8 kreative Nah-Detail-Natur-/Kultur-Sprites (4x Übersampling, für Fangorn/Lothlórien/Düsterwald/Gebirge/Auenland)."""
    p = _art_pal(mode)
    ss = 4
    out = {}

    def _new(w, h):
        im = Image.new("RGBA", (w * ss, h * ss), (0, 0, 0, 0))
        return im, ImageDraw.Draw(im), w * ss, h * ss, w, h

    def _done(im, w, h):
        return im.resize((w, h), Image.Resampling.LANCZOS)

    # 1. Knorrige alte Eiche (Fangorn / Alter Wald)
    im, d, W, H, w, h = _new(52, 56)
    d.polygon([(W * 0.30, H * 0.88), (W * 0.40, H * 0.46), (W * 0.60, H * 0.46), (W * 0.70, H * 0.88)],
              fill=p["bark"], outline=p["ink"], width=ss)
    d.line([(W * 0.36, H * 0.86), (W * 0.16, H * 0.90)], fill=p["bark_sh"], width=int(2.2 * ss))
    d.line([(W * 0.64, H * 0.86), (W * 0.84, H * 0.90)], fill=p["bark_sh"], width=int(2.2 * ss))
    for cx, cy, rx, ry, col in (
        (0.50, 0.30, 0.34, 0.22, p["leaf"]), (0.28, 0.40, 0.20, 0.15, p["leaf"]),
        (0.72, 0.38, 0.22, 0.16, p["leaf"]), (0.44, 0.22, 0.24, 0.14, p["leaf_hi"]),
    ):
        d.ellipse([W * (cx - rx), H * (cy - ry), W * (cx + rx), H * (cy + ry)], fill=col, outline=p["ink"], width=ss)
    out["detail_gnarled_oak"] = _done(im, w, h)

    # 2. Hohe geschichtete Nadelbaum-Gruppe (Düsterwald / Nebelgebirge)
    im, d, W, H, w, h = _new(44, 58)
    for tx, sy, sc in ((0.30, 0.90, 0.76), (0.68, 0.90, 0.82), (0.50, 0.92, 1.00)):
        d.rectangle([W * (tx - 0.03 * sc), H * (sy - 0.14 * sc), W * (tx + 0.03 * sc), H * sy],
                    fill=p["bark_sh"], outline=p["ink"], width=max(1, ss // 2))
        for tier in range(4):
            yt = sy - (0.76 - tier * 0.15) * sc
            yb = yt + 0.24 * sc
            hw = (0.09 + tier * 0.055) * sc
            d.polygon([(W * tx, H * yt), (W * (tx - hw), H * yb), (W * (tx + hw), H * yb)],
                      fill=p["pine"] if tier % 2 == 0 else p["pine_sh"], outline=p["ink"], width=ss)
    out["detail_tall_pine"] = _done(im, w, h)

    # 3. Goldener Mallorn-Baum mit Elben-Flet (Lothlórien)
    im, d, W, H, w, h = _new(50, 58)
    d.polygon([(W * 0.42, H * 0.90), (W * 0.46, H * 0.34), (W * 0.54, H * 0.34), (W * 0.58, H * 0.90)],
              fill=p["silver"], outline=p["ink"], width=ss)
    d.ellipse([W * 0.14, H * 0.08, W * 0.86, H * 0.50], fill=p["mallorn"], outline=p["ink"], width=ss)
    d.ellipse([W * 0.22, H * 0.10, W * 0.72, H * 0.36], fill=p["mallorn_hi"])
    d.rectangle([W * 0.26, H * 0.46, W * 0.74, H * 0.52], fill=p["gold"], outline=p["ink"], width=ss)
    out["detail_mallorn_flet"] = _done(im, w, h)

    # 4. Bemooster umgestürzter Baumstamm + Farne
    im, d, W, H, w, h = _new(48, 28)
    d.polygon([(W * 0.10, H * 0.72), (W * 0.18, H * 0.44), (W * 0.86, H * 0.36), (W * 0.90, H * 0.64)],
              fill=p["bark"], outline=p["ink"], width=ss)
    d.ellipse([W * 0.10, H * 0.44, W * 0.24, H * 0.72], fill=p["wood"], outline=p["ink"], width=ss)
    for fx in (0.34, 0.52, 0.70):
        d.pieslice([W * (fx - 0.12), H * 0.18, W * (fx + 0.12), H * 0.56], 180, 360, fill=p["grass_hi"])
    out["detail_fallen_log"] = _done(im, w, h)

    # 5. Alpine Felsgrate & Gletscherspalten (Nebelgebirge / Weißes Gebirge)
    im, d, W, H, w, h = _new(56, 42)
    d.polygon([(W * 0.06, H * 0.86), (W * 0.32, H * 0.22), (W * 0.48, H * 0.46),
               (W * 0.64, H * 0.12), (W * 0.94, H * 0.86)],
              fill=p["stone_sh"], outline=p["ink"], width=ss)
    d.polygon([(W * 0.32, H * 0.22), (W * 0.42, H * 0.42), (W * 0.24, H * 0.44)], fill=p["snow"])
    d.polygon([(W * 0.64, H * 0.12), (W * 0.76, H * 0.40), (W * 0.54, H * 0.38)], fill=p["snow"])
    d.line([(W * 0.64, H * 0.12), (W * 0.62, H * 0.84)], fill=p["ink"], width=ss)
    out["detail_alpine_crag"] = _done(im, w, h)

    # 6. Kleine gemauerte Steinbrücke
    im, d, W, H, w, h = _new(48, 30)
    d.ellipse([W * 0.04, H * 0.58, W * 0.96, H * 0.92], fill=p["water"])
    d.pieslice([W * 0.08, H * 0.22, W * 0.92, H * 1.18], 185, 355, fill=p["stone_hi"], outline=p["ink"], width=ss)
    d.pieslice([W * 0.28, H * 0.48, W * 0.72, H * 1.24], 180, 360, fill=p["water"], outline=p["ink"], width=ss)
    out["detail_stone_bridge"] = _done(im, w, h)

    # 7. Kleine Auenland-Wassermühle
    im, d, W, H, w, h = _new(48, 40)
    d.rectangle([W * 0.26, H * 0.40, W * 0.78, H * 0.84], fill=p["stone_hi"], outline=p["ink"], width=ss)
    d.polygon([(W * 0.20, H * 0.42), (W * 0.52, H * 0.16), (W * 0.84, H * 0.42)], fill=p["roof"], outline=p["ink"], width=ss)
    d.rectangle([W * 0.50, H * 0.52, W * 0.64, H * 0.66], fill=p["window"], outline=p["ink"], width=max(1, ss // 2))
    # Mühlrad links
    d.ellipse([W * 0.08, H * 0.52, W * 0.34, H * 0.86], fill=p["wood"], outline=p["ink"], width=int(1.2 * ss))
    for i in range(6):
        a = i * math.pi / 3.0
        d.line([(W * 0.21, H * 0.69), (W * (0.21 + math.cos(a) * 0.12), H * (0.69 + math.sin(a) * 0.15))],
               fill=p["ink"], width=max(1, ss // 2))
    d.ellipse([W * 0.02, H * 0.78, W * 0.96, H * 0.96], fill=p["water"])
    out["detail_watermill"] = _done(im, w, h)

    # 8. Uralte Menhire / Hügelgräber-Steinkreis (Eriador)
    im, d, W, H, w, h = _new(48, 36)
    d.ellipse([W * 0.08, H * 0.56, W * 0.92, H * 0.88], fill=p["grass"], outline=p["ink_soft"])
    for sx, sh_y in ((0.18, 0.34), (0.38, 0.22), (0.62, 0.24), (0.82, 0.36)):
        d.polygon([(W * (sx - 0.055), H * 0.76), (W * (sx - 0.04), H * sh_y),
                   (W * sx, H * (sh_y - 0.06)), (W * (sx + 0.04), H * sh_y), (W * (sx + 0.055), H * 0.76)],
                  fill=p["stone"], outline=p["ink"], width=ss)
    out["detail_standing_stones"] = _done(im, w, h)

    return out


def _make_token_sprites(mode):
    """18 charaktertypische, handgezeichnete 64x64 px (@2x) Heraldik-/Wappen-Token-Sprites."""
    ss = 4
    dim = 64
    S = dim * ss
    # Stil-Anpassung für Außenring / Pergament-Kontrast
    if mode == "nacht":
        ring_col = (224, 194, 118, 255)
        ink = (18, 16, 20, 255)
    elif mode == "farbe":
        ring_col = (232, 196, 98, 255)
        ink = (30, 22, 14, 255)
    else:
        ring_col = (192, 152, 76, 255)
        ink = (42, 30, 18, 255)

    out = {}

    def _base(bg, rim=ring_col):
        im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        # Weicher Schlagschatten
        d.ellipse([S * 0.08, S * 0.11, S * 0.92, S * 0.95], fill=(0, 0, 0, 92))
        # Wappen-Medaillon
        d.ellipse([S * 0.06, S * 0.06, S * 0.94, S * 0.94], fill=bg, outline=ink, width=int(2.6 * ss))
        d.ellipse([S * 0.11, S * 0.11, S * 0.89, S * 0.89], outline=rim, width=int(2.0 * ss))
        return im, d

    def _fin(im):
        return im.resize((dim, dim), Image.Resampling.LANCZOS)

    def _star(d, cx, cy, r1, r2, n, fill, out_c=None):
        pts = [
            (cx + math.cos(-math.pi / 2 + i * math.pi / n) * (r1 if i % 2 == 0 else r2),
             cy + math.sin(-math.pi / 2 + i * math.pi / n) * (r1 if i % 2 == 0 else r2))
            for i in range(n * 2)
        ]
        d.polygon(pts, fill=fill, outline=out_c)

    # 1. token_fellowship: Goldener 9-zackiger Stern + grünes Lórien-Blatt
    im, d = _base((38, 66, 52, 255))
    d.polygon([(S * 0.50, S * 0.20), (S * 0.72, S * 0.52), (S * 0.50, S * 0.82), (S * 0.28, S * 0.52)],
              fill=(72, 134, 72, 255), outline=(228, 240, 212, 255), width=ss)
    _star(d, S * 0.50, S * 0.50, S * 0.24, S * 0.10, 9, (246, 206, 86, 255), ink)
    out["token_fellowship"] = _fin(im)

    # 2. token_frodo_sam: Einer Ring in Gold mit Glutrand + Stich-Klinge
    im, d = _base((46, 36, 28, 255))
    d.line([(S * 0.24, S * 0.76), (S * 0.76, S * 0.24)], fill=(208, 224, 240, 255), width=int(3.6 * ss))
    d.line([(S * 0.24, S * 0.76), (S * 0.42, S * 0.58)], fill=(120, 88, 52, 255), width=int(4.4 * ss))
    d.ellipse([S * 0.26, S * 0.26, S * 0.74, S * 0.74], outline=(244, 112, 32, 255), width=int(6.2 * ss))
    d.ellipse([S * 0.28, S * 0.28, S * 0.72, S * 0.72], outline=(255, 216, 78, 255), width=int(4.0 * ss))
    out["token_frodo_sam"] = _fin(im)

    # 3. token_hunters: Königsblaues Schild mit Andúril, Bogen & Axt
    im, d = _base((30, 56, 98, 255))
    # Elbenbogen (links)
    d.arc([S * 0.22, S * 0.24, S * 0.62, S * 0.76], 110, 250, fill=(214, 178, 98, 255), width=int(2.4 * ss))
    # Zwergenaxt (rechts)
    d.line([(S * 0.62, S * 0.28), (S * 0.62, S * 0.76)], fill=(156, 112, 72, 255), width=int(2.2 * ss))
    d.pieslice([S * 0.54, S * 0.26, S * 0.80, S * 0.50], -60, 60, fill=(214, 222, 232, 255), outline=ink)
    # Andúril-Schwert (Mitte)
    d.line([(S * 0.50, S * 0.18), (S * 0.50, S * 0.78)], fill=(238, 244, 252, 255), width=int(3.2 * ss))
    d.line([(S * 0.38, S * 0.62), (S * 0.62, S * 0.62)], fill=(234, 194, 88, 255), width=int(2.8 * ss))
    out["token_hunters"] = _fin(im)

    # 4. token_pippin: Waldgrünes Auenland-Blatt & weißer Gondor-Turmhelm
    im, d = _base((40, 74, 58, 255))
    d.pieslice([S * 0.26, S * 0.34, S * 0.74, H_ := S * 0.86], 180, 360, fill=(234, 238, 244, 255), outline=ink, width=ss)
    d.rectangle([S * 0.44, S * 0.20, S * 0.56, S * 0.40], fill=(234, 238, 244, 255), outline=ink, width=ss)
    d.polygon([(S * 0.28, S * 0.42), (S * 0.34, S * 0.22), (S * 0.40, S * 0.42)], fill=(238, 242, 248, 255))
    d.polygon([(S * 0.60, S * 0.42), (S * 0.66, S * 0.22), (S * 0.72, S * 0.42)], fill=(238, 242, 248, 255))
    d.ellipse([S * 0.36, S * 0.60, S * 0.64, S * 0.80], fill=(82, 162, 74, 255), outline=ink, width=ss)
    out["token_pippin"] = _fin(im)

    # 5. token_merry: Warmes Bronze-Schild mit goldenem Horn & weißem Pferd
    im, d = _base((104, 70, 38, 255))
    # Goldenes Rohan-Horn
    d.arc([S * 0.22, S * 0.36, S * 0.78, S * 0.78], 190, 350, fill=(242, 200, 82, 255), width=int(5.2 * ss))
    d.ellipse([S * 0.68, S * 0.46, S * 0.82, S * 0.60], fill=(246, 214, 102, 255), outline=ink, width=ss)
    # Weißes Pferd-Kopf-Silhouette oben
    d.polygon([(S * 0.38, S * 0.46), (S * 0.42, S * 0.26), (S * 0.56, S * 0.22),
               (S * 0.60, S * 0.30), (S * 0.50, S * 0.34), (S * 0.50, S * 0.46)],
              fill=(244, 242, 234, 255), outline=ink)
    out["token_merry"] = _fin(im)

    # 6. token_gandalf: Strahlend weiß-silberner Zauberer-Spitzhut & leuchtender Stab
    im, d = _base((58, 72, 92, 255), rim=(242, 246, 252, 255))
    d.line([(S * 0.70, S * 0.20), (S * 0.70, S * 0.82)], fill=(238, 242, 248, 255), width=int(2.8 * ss))
    d.ellipse([S * 0.60, S * 0.14, S * 0.80, S * 0.34], fill=(255, 248, 210, 180))
    d.ellipse([S * 0.65, S * 0.19, S * 0.75, S * 0.29], fill=(255, 255, 242, 255))
    # Spitzhut
    d.ellipse([S * 0.18, S * 0.54, S * 0.64, S * 0.72], fill=(234, 238, 246, 255), outline=ink, width=ss)
    d.polygon([(S * 0.26, S * 0.60), (S * 0.40, S * 0.18), (S * 0.56, S * 0.60)],
              fill=(246, 248, 252, 255), outline=ink, width=ss)
    out["token_gandalf"] = _fin(im)

    # 7. token_fallen_gandalf: Zerbrochener grauer Stab + Balrog-Flamme
    im, d = _base((34, 24, 26, 255), rim=(214, 92, 42, 255))
    d.ellipse([S * 0.28, S * 0.24, S * 0.72, S * 0.68], fill=(224, 72, 26, 150))
    d.ellipse([S * 0.36, S * 0.32, S * 0.64, S * 0.60], fill=(252, 188, 62, 230))
    # Zerbrochener Stab (2 geknickte Hälften)
    d.line([(S * 0.28, S * 0.78), (S * 0.48, S * 0.54)], fill=(184, 188, 194, 255), width=int(3.2 * ss))
    d.line([(S * 0.54, S * 0.44), (S * 0.72, S * 0.22)], fill=(184, 188, 194, 255), width=int(3.2 * ss))
    out["token_fallen_gandalf"] = _fin(im)

    # 8. token_fallen_boromir: Gespaltenes Horn von Gondor
    im, d = _base((36, 38, 46, 255), rim=(206, 174, 108, 255))
    d.arc([S * 0.18, S * 0.28, S * 0.54, S * 0.76], 170, 320, fill=(238, 230, 206, 255), width=int(5.0 * ss))
    d.arc([S * 0.48, S * 0.34, S * 0.84, S * 0.80], 200, 355, fill=(238, 230, 206, 255), width=int(5.0 * ss))
    d.line([(S * 0.46, S * 0.24), (S * 0.54, S * 0.76)], fill=(208, 62, 46, 255), width=int(2.4 * ss))
    out["token_fallen_boromir"] = _fin(im)

    # 9. token_black_riders: Schwarze Nazgûl-Kapuze mit bleichem Eisenschein
    im, d = _base((24, 24, 30, 255), rim=(146, 162, 180, 255))
    d.polygon([(S * 0.22, S * 0.80), (S * 0.30, S * 0.32), (S * 0.50, S * 0.16),
               (S * 0.70, S * 0.32), (S * 0.78, S * 0.80)], fill=(12, 12, 16, 255), outline=(146, 160, 176, 255), width=ss)
    d.ellipse([S * 0.38, S * 0.42, S * 0.45, S * 0.49], fill=(214, 234, 252, 245))
    d.ellipse([S * 0.55, S * 0.42, S * 0.62, S * 0.49], fill=(214, 234, 252, 245))
    out["token_black_riders"] = _fin(im)

    # 10. token_witch_king: Zackige Eisenkrone mit rotem Glimmen
    im, d = _base((26, 20, 28, 255), rim=(214, 68, 44, 255))
    d.ellipse([S * 0.30, S * 0.46, S * 0.70, S * 0.72], fill=(224, 58, 34, 120))
    d.polygon([
        (S * 0.22, S * 0.74), (S * 0.24, S * 0.34), (S * 0.34, S * 0.52),
        (S * 0.42, S * 0.24), (S * 0.50, S * 0.48), (S * 0.58, S * 0.24),
        (S * 0.66, S * 0.52), (S * 0.76, S * 0.34), (S * 0.78, S * 0.74),
    ], fill=(64, 68, 78, 255), outline=(218, 224, 234, 255), width=ss)
    d.ellipse([S * 0.40, S * 0.58, S * 0.46, S * 0.64], fill=(255, 86, 46, 255))
    d.ellipse([S * 0.54, S * 0.58, S * 0.60, S * 0.64], fill=(255, 86, 46, 255))
    out["token_witch_king"] = _fin(im)

    # 11. token_gollum: Zwei große bleich-leuchtende Augen im Schatten
    im, d = _base((30, 32, 34, 255), rim=(136, 152, 146, 255))
    for ex in (0.36, 0.64):
        d.ellipse([S * (ex - 0.12), S * 0.38, S * (ex + 0.12), S * 0.64],
                  fill=(216, 238, 228, 255), outline=ink, width=ss)
        d.ellipse([S * (ex - 0.05), S * 0.45, S * (ex + 0.05), S * 0.57], fill=(24, 34, 36, 255))
        d.ellipse([S * (ex - 0.02), S * 0.46, S * (ex + 0.015), S * 0.495], fill=(255, 255, 255, 255))
    out["token_gollum"] = _fin(im)

    # 12. token_uruk_hai: Schwarzes Schild mit der Weißen Hand Sarumans
    im, d = _base((28, 26, 28, 255), rim=(218, 220, 224, 255))
    # Handfläche + 5 Finger
    d.ellipse([S * 0.34, S * 0.46, S * 0.66, S * 0.78], fill=(242, 242, 240, 255))
    for fx, fy, tx, ty in (
        (0.36, 0.56, 0.24, 0.42), (0.40, 0.48, 0.34, 0.24), (0.48, 0.46, 0.48, 0.19),
        (0.56, 0.48, 0.60, 0.24), (0.62, 0.54, 0.72, 0.34),
    ):
        d.line([(S * fx, S * fy), (S * tx, S * ty)], fill=(242, 242, 240, 255), width=int(3.6 * ss))
    out["token_uruk_hai"] = _fin(im)

    # 13. token_morgul_host: Rotes Mordor-Auge / Morgul-Mondsichel
    im, d = _base((34, 20, 24, 255), rim=(132, 214, 152, 255))
    d.pieslice([S * 0.20, S * 0.26, S * 0.80, S * 0.74], 0, 360, fill=(238, 92, 30, 255), outline=ink, width=ss)
    d.ellipse([S * 0.30, S * 0.34, S * 0.70, S * 0.66], fill=(252, 188, 54, 255))
    d.ellipse([S * 0.46, S * 0.32, S * 0.54, S * 0.68], fill=(16, 10, 12, 255))
    out["token_morgul_host"] = _fin(im)

    # 14. token_corsair_black: Schwarzes Korsaren-Segelschiff mit roter Kante
    im, d = _base((44, 26, 30, 255), rim=(204, 74, 58, 255))
    d.polygon([(S * 0.20, S * 0.64), (S * 0.80, S * 0.64), (S * 0.70, S * 0.78), (S * 0.30, S * 0.78)],
              fill=(24, 20, 22, 255), outline=(218, 96, 78, 255), width=ss)
    d.polygon([(S * 0.48, S * 0.22), (S * 0.74, S * 0.58), (S * 0.36, S * 0.58)],
              fill=(22, 18, 22, 255), outline=(212, 72, 54, 255), width=int(1.6 * ss))
    d.polygon([(S * 0.46, S * 0.28), (S * 0.32, S * 0.58), (S * 0.22, S * 0.58)],
              fill=(178, 54, 42, 255), outline=ink)
    out["token_corsair_black"] = _fin(im)

    # 15. token_corsair_gondor: Gondor-Schiff mit Weißem Baum & 7 Sternen
    im, d = _base((28, 52, 86, 255), rim=(234, 238, 246, 255))
    d.polygon([(S * 0.20, S * 0.66), (S * 0.80, S * 0.66), (S * 0.70, S * 0.80), (S * 0.30, S * 0.80)],
              fill=(228, 234, 242, 255), outline=ink, width=ss)
    d.rectangle([S * 0.32, S * 0.24, S * 0.68, S * 0.60], fill=(244, 246, 252, 255), outline=ink, width=ss)
    # Weißer Baum (dunkelblauer Stamm auf weißem Segel)
    d.line([(S * 0.50, S * 0.56), (S * 0.50, S * 0.32)], fill=(28, 52, 86, 255), width=int(2.2 * ss))
    for bx in (0.40, 0.60):
        d.line([(S * 0.50, S * 0.44), (S * bx, S * 0.34)], fill=(28, 52, 86, 255), width=int(1.4 * ss))
    for sx, sy in ((0.38, 0.30), (0.44, 0.26), (0.50, 0.25), (0.56, 0.26), (0.62, 0.30), (0.42, 0.38), (0.58, 0.38)):
        d.ellipse([S * (sx - 0.02), S * (sy - 0.02), S * (sx + 0.02), S * (sy + 0.02)], fill=(224, 182, 68, 255))
    out["token_corsair_gondor"] = _fin(im)

    # 16. token_faramir: Waldläufer-Kapuze & gekreuzter Pfeil in Ithilien-Grün
    im, d = _base((46, 82, 54, 255), rim=(214, 198, 134, 255))
    d.polygon([(S * 0.26, S * 0.78), (S * 0.36, S * 0.34), (S * 0.50, S * 0.20),
               (S * 0.64, S * 0.34), (S * 0.74, S * 0.78)], fill=(30, 56, 36, 255), outline=(214, 198, 134, 255), width=ss)
    d.line([(S * 0.26, S * 0.72), (S * 0.74, S * 0.26)], fill=(238, 224, 174, 255), width=int(2.4 * ss))
    d.polygon([(S * 0.74, S * 0.26), (S * 0.62, S * 0.28), (S * 0.72, S * 0.38)], fill=(238, 242, 246, 255))
    out["token_faramir"] = _fin(im)

    # 17. token_rohan_riders: Goldenes Rohan-Pferd & Reiterhelm
    im, d = _base((42, 78, 42, 255), rim=(238, 196, 78, 255))
    d.polygon([(S * 0.34, S * 0.76), (S * 0.36, S * 0.44), (S * 0.44, S * 0.24),
               (S * 0.66, S * 0.26), (S * 0.70, S * 0.36), (S * 0.56, S * 0.42),
               (S * 0.56, S * 0.60), (S * 0.66, S * 0.76)],
              fill=(242, 206, 92, 255), outline=ink, width=ss)
    d.ellipse([S * 0.50, S * 0.29, S * 0.54, S * 0.33], fill=ink)
    out["token_rohan_riders"] = _fin(im)

    # 18. token_rohan_eomer: Rohan-Speer & grüner Reiter-Wimpel
    im, d = _base((54, 92, 48, 255), rim=(236, 206, 108, 255))
    d.line([(S * 0.34, S * 0.80), (S * 0.34, S * 0.18)], fill=(214, 178, 92, 255), width=int(2.6 * ss))
    d.polygon([(S * 0.34, S * 0.16), (S * 0.28, S * 0.28), (S * 0.40, S * 0.28)], fill=(238, 242, 246, 255), outline=ink)
    d.polygon([(S * 0.36, S * 0.28), (S * 0.78, S * 0.42), (S * 0.36, S * 0.56)],
              fill=(238, 198, 76, 255), outline=ink, width=ss)
    out["token_rohan_eomer"] = _fin(im)

    return out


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

    # Kreativ-Upgrade: 18 Close-Up-Wahrzeichen, 8 Natur-Details, 18 Karten-Tokens
    sprites.update(_make_closeup_landmarks(mode))
    sprites.update(_make_detail_nature_sprites(mode))
    sprites.update(_make_token_sprites(mode))
    return sprites


# Lasur wie WASH in web/js/hires_art.js: Übersicht und Nahzoom sollen aus derselben Farbschale stammen.
# (Sättigung raus, Anteil Papierton, Papierton, Tusche)
SPRITE_WASH = {
    "papier": (0.14, 0.10, (216, 198, 160), (84, 60, 38)),
    "farbe": (0.14, 0.10, (190, 184, 142), (66, 50, 34)),
    "nacht": (0.20, 0.12, (46, 56, 74), None),
}


def _wash_sprite(im, mode):
    """Dämpft die Farben und macht aus schwarzen Konturen braune. Glut und Feuer bleiben, wie sie sind."""
    grey, mix, paper, ink = SPRITE_WASH[mode]
    a = np.asarray(im.convert("RGBA")).astype(np.float32)
    rgb = a[:, :, :3]
    hi, lo = rgb.max(axis=2), rgb.min(axis=2)
    lum = rgb @ np.array([0.30, 0.59, 0.11], dtype=np.float32)
    glow = np.clip((rgb[:, :, 0] - rgb[:, :, 2] - 120.0) / 60.0, 0, 1) * (hi > 200)
    out = rgb + (lum[:, :, None] - rgb) * grey
    out += (np.array(paper, dtype=np.float32) - out) * mix
    if ink is not None:
        dark = np.clip((95.0 - lum) / 60.0, 0, 1) * np.clip(1.0 - (hi - lo) / 60.0, 0, 1)
        out += (np.array(ink, dtype=np.float32) - out) * (dark * 0.75)[:, :, None]
    a[:, :, :3] = out + (rgb - out) * glow[:, :, None]
    if mode == "papier":
        a[:, :, :3] = _sepia(a[:, :, :3], 0.13)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def _pack_sprites_shelf(sprites_dict, pad=2, max_width=2048):
    """
    Kompakter First-Fit-Shelf-Bin-Packer mit 2 px Padding gegen WebGL-Textur-Bluten.
    Nutzt leere Restbereiche neben hohen Sprites (z. B. Kompassrose) mit aus!
    """
    items = sorted(sprites_dict.items(), key=lambda kv: (-kv[1].height, -kv[1].width, kv[0]))

    def _try_pack(width_limit):
        # shelves: [[y, shelf_h, next_x], ...]
        shelves = []
        placements = {}
        used_w = 0
        next_y = pad
        for name, im in items:
            w, h = im.size
            if w + 2 * pad > width_limit:
                return None, 0, 0
            placed = False
            for sh in shelves:
                sy, sh_h, sx = sh
                if h <= sh_h and sx + w + pad <= width_limit:
                    placements[name] = (sx, sy, w, h)
                    sh[2] = sx + w + pad
                    used_w = max(used_w, sh[2])
                    placed = True
                    break
            if not placed:
                sy = next_y
                placements[name] = (pad, sy, w, h)
                nx = pad + w + pad
                shelves.append([sy, h, nx])
                used_w = max(used_w, nx)
                next_y = sy + h + pad
        used_h = next_y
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
        sprites = {k: _wash_sprite(im, mode) for k, im in _build_sprite_dict_for_mode(mode).items()}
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


# (x, y, Größe, Bild): bleiben in declutter.py stehen, auch wenn dort sonst Platz für Einzelberge ist
FOREHILLS = (
    (3646.0, 1273.0, 0.82, "mtn_snow_1"), (3664.0, 1272.0, 0.90, "mtn_sharp_2"), (3682.0, 1272.0, 0.84, "mtn_snow_3"),
    (3637.0, 1284.0, 0.74, "mtn_sharp_0"), (3655.0, 1286.0, 1.05, "mtn_snow_2"), (3675.0, 1285.0, 0.92, "mtn_sharp_1"),
    (3692.0, 1281.0, 0.72, "mtn_sharp_3"),
    (3700.0, 783.0, 0.86, "mtn_sharp_1"), (3716.0, 788.0, 0.92, "mtn_snow_0"), (3734.0, 787.0, 0.88, "mtn_sharp_2"),
    (3751.0, 784.0, 0.84, "mtn_snow_3"), (3767.0, 787.0, 0.74, "mtn_sharp_0"),
    (3706.0, 798.0, 0.88, "mtn_snow_2"), (3725.0, 800.0, 0.96, "mtn_sharp_3"), (3743.0, 798.0, 0.90, "mtn_snow_1"),
    (3760.0, 799.0, 0.78, "mtn_sharp_1"),
)


def _infill(items, water_mask, dist, radius, neighbours, scale, rng):
    """Füllt Lücken im Inneren von Gebirgen und Wäldern mit kleineren Nachbarn derselben Art.

    Ein neuer Punkt braucht mindestens `neighbours` Nachbarn im Umkreis `radius`, der Saum bleibt also, wie er ist.
    """
    cell = float(radius)
    grid = defaultdict(list)
    for s in items:
        grid[(int(s[0] // cell), int(s[1] // cell))].append((s[0], s[1]))
    out = []
    for s in items:
        for _ in range(3):
            ang, r = rng.uniform(0, 2 * np.pi), rng.uniform(dist, radius * 0.8)
            x, y = float(s[0] + np.cos(ang) * r), float(s[1] + np.sin(ang) * r)
            gx, gy = int(x // cell), int(y // cell)
            d2 = [(x - a) ** 2 + (y - b) ** 2 for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b in grid.get((gx + i, gy + j), ())]
            if min(d2, default=0) < dist * dist or sum(d < radius * radius for d in d2) < neighbours:
                continue
            if not (0 <= int(y) < water_mask.shape[0] and 0 <= int(x) < water_mask.shape[1]) or water_mask[int(y), int(x)]:
                continue
            grid[(gx, gy)].append((x, y))
            out.append((x, y, float(s[2]) * rng.uniform(*scale), s[3], int(rng.integers(0, 8)), s[5]))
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


# Nördlich dieser Daten-Zeile wachsen keine Palmen (etwa Höhe Minas Tirith)
JUNGLE_NORTH_LIMIT_Y = 2000.0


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
            sc *= {"mtn_caradhras": 1.4, "mtn_gundabad": 1.2}.get(kd, 1.0)  # müssen ihre Nachbarn überragen
            _add(sx, sy, _sprite_name_for(kd, var, sprite_keys), kd, "hero_mountain", 0, sc, 100,
                 min_zoom_k=0.3, max_zoom_k=12.0, name_de=nde, name_en=nen)

    # Der Dwimorberg über den Pfaden der Toten, zwischen Dunharg und Erech
    _add(3670.0, 1758.0, "mtn_crag_0", "mtn_crag", "hero_mountain", 0, 1.65, 100,
         min_zoom_k=0.3, max_zoom_k=12.0, name_de="Dwimorberg", name_en="Dwimorberg")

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
            if nde == "Seestadt":
                sx, sy = 4366.4, 957.0  # mitten im Langen See, das Wasser zeichnet die Karte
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

    t1_mtns = t1_mtns + _infill(t0_mtns + t1_mtns, water_mask, 7.5, 24.0, 4, (0.72, 0.95), rng)

    for s in t0_mtns:
        _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "mountain", 0, s[2], 70)
    for s in t1_mtns:
        _add(s[0], s[1], _sprite_name_for(s[3], s[4], sprite_keys), s[3], "mountain", 1, s[2], 64)

    # Vorberge, die von Hand gesetzt sind: vor dem Caradhras über Moria und vor Gundabad
    for x, y, sc, name in FOREHILLS:
        _add(x, y, name, name.rsplit("_", 1)[0], "mountain", 0, sc, 71)
        core_features[-1]["properties"]["fest"] = True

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

    t2_trees = t2_trees + _infill(t0_trees + t1_trees + t2_trees, water_mask, 7.0, 22.0, 4, (0.8, 1.05), rng)

    # Palmen und Akazien nur im Süden: nördlich davon (Fangorn, Lórien) wird daraus Laubwald
    def _climate(trees):
        return [
            (s[0], s[1], s[2], "tree_leaf", *s[4:]) if s[3] == "tree_jungle" and s[1] < JUNGLE_NORTH_LIMIT_Y else s
            for s in trees
        ]

    t0_trees, t1_trees, t2_trees, t3_trees = map(_climate, (t0_trees, t1_trees, t2_trees, t3_trees))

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

    # 13. Kulturland: Zonen und Weinberg-Lagen, die Parzellen entstehen beim Aufräumen (fields.py)
    field_zones = []
    if os.path.isfile(KULTURLAND_JSON):
        with open(KULTURLAND_JSON, encoding="utf-8") as f:
            field_zones = json.load(f).get("zones", [])
    vine_spots = [(s[0], s[1]) for s in raw_by_kind.get("vineyard", [])]

    def _make_field(f):
        kind = "vineyard" if f["crop"] == "vine" else "field_patch"
        name = f.get("name") or {}
        _add(f["x"], f["y"], _sprite_name_for(kind, 0, sprite_keys), kind, "farmland", 3, 1.0, 34,
             name_de=name.get("de"), name_en=name.get("en"))
        ft = detail_features.pop()
        ft["properties"].update(crop=f["crop"], dir=f["dir"], ring=f["ring"])
        return ft

    # 14. Tier 3 Details: ALLE Oasen, Totensümpfe & Orklager (symbols_detail.geojson)
    for kind, prio in (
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

    # 17. Kreativ-Upgrade: 18 individuelle Close-Up-Schauplatz-Vignetten (cat: closeup_landmark, Tier 3 ab 2.2x)
    for sp_name, cx_l, cy_l, nde, nen in CLOSEUP_LANDMARK_SPECS:
        _add(
            cx_l, cy_l, sp_name, sp_name, "closeup_landmark", 3, 0.94, 92,
            min_zoom_k=2.2, max_zoom_k=12.0, name_de=nde, name_en=nen,
            layer_override=3,  # sort_key = 30000 + round(y) -> liegt über Wäldern & Bergen
        )
        # Feintuning sort_key auf exakt 30200 + round(y) wie gewünscht
        detail_features[-1]["properties"]["sort_key"] = int(30200 + round(cy_l))

    # 18. Multi-LOD Nah-Detail-Natur (gezielt in Fangorn, Lothlórien, Düsterwald, Hochgebirgen, Auenland & Eriador!)
    def _scatter_from_half_mask(mask_half, sprite_name, min_dist_1x, max_count, tier, min_zk, sc_lo, sc_hi, prio, layer_ov=2):
        if mask_half is None:
            return 0
        ys_h, xs_h = np.nonzero(mask_half)
        if len(xs_h) == 0:
            return 0
        # Auf Land beschränken
        cand = []
        step = max(1, len(xs_h) // (max_count * 10))
        for i in range(0, len(xs_h), step):
            hx, hy = int(xs_h[i]), int(ys_h[i])
            x1, y1 = hx * 2.0 + float(rng.uniform(-0.8, 0.8)), hy * 2.0 + float(rng.uniform(-0.8, 0.8))
            ix = min(water_mask.shape[1] - 1, max(0, int(x1)))
            iy = min(water_mask.shape[0] - 1, max(0, int(y1)))
            if water_mask[iy, ix] == 0:
                cand.append((x1, y1))
        picked = _spatial_subsample(cand, min_dist_1x=min_dist_1x, max_count=max_count, rng=rng)
        for px_v, py_v in picked:
            _add(px_v, py_v, sprite_name, sprite_name, "detail_nature", tier,
                 float(rng.uniform(sc_lo, sc_hi)), prio,
                 min_zoom_k=min_zk, max_zoom_k=12.0, layer_override=layer_ov)
        return len(picked)

    hm_half = heightmap[::2, ::2]
    land_half = water_mask[::2, ::2] == 0
    fang_m = (biome_masks.get("fangorn_old", np.zeros_like(hm_half, dtype=np.uint8)) > 110) & land_half
    lor_m = (biome_masks.get("lothlorien", np.zeros_like(hm_half, dtype=np.uint8)) > 110) & land_half
    mirk_m = (biome_masks.get("mirkwood", np.zeros_like(hm_half, dtype=np.uint8)) > 110) & land_half
    shire_m = (biome_masks.get("shire", np.zeros_like(hm_half, dtype=np.uint8)) > 110) & land_half
    arnor_m = (biome_masks.get("arnor", np.zeros_like(hm_half, dtype=np.uint8)) > 110) & land_half
    barrow_m = (biome_masks.get("barrow_downs", np.zeros_like(hm_half, dtype=np.uint8)) > 110) & land_half
    alpine_m = (hm_half > 36000) & land_half

    _scatter_from_half_mask(fang_m, "detail_gnarled_oak", 14.0, 220, 3, 2.2, 0.72, 1.12, 42, layer_ov=2)
    _scatter_from_half_mask(fang_m, "detail_fallen_log",  18.0, 140, 4, 3.6, 0.70, 1.05, 24, layer_ov=1)
    _scatter_from_half_mask(lor_m,  "detail_mallorn_flet", 14.0, 180, 3, 2.2, 0.74, 1.12, 46, layer_ov=2)
    _scatter_from_half_mask(mirk_m, "detail_tall_pine",   16.0, 380, 3, 2.2, 0.70, 1.12, 42, layer_ov=2)
    _scatter_from_half_mask(mirk_m, "detail_fallen_log",  24.0, 220, 4, 3.6, 0.68, 1.00, 24, layer_ov=1)
    _scatter_from_half_mask(alpine_m, "detail_alpine_crag", 22.0, 420, 4, 3.6, 0.68, 1.10, 32, layer_ov=2)
    _scatter_from_half_mask(arnor_m | barrow_m, "detail_standing_stones", 44.0, 85, 4, 3.6, 0.72, 1.08, 36, layer_ov=1)

    # Brücken nur dort, wo eine Straße einen Fluss kreuzt, Mühlen nur an Bächen im Auenland
    taken = [proj.lnglat_to_data(*ft["geometry"]["coordinates"])
             for ft in core_features + detail_features
             if ft["properties"]["cat"] in ("landmark", "closeup_landmark", "poi")]
    bridges, mills = _river_crossings_and_mills(taken, shire_m)
    for bx, by, angle, span in bridges:
        _add(bx, by, "detail_stone_bridge", "detail_stone_bridge", "detail_nature", 3, 0.9, 54,
             min_zoom_k=2.2, max_zoom_k=12.0, layer_override=3)
        detail_features[-1]["properties"].update(dir=round(angle, 3), span=span)
    for mx, my, side in mills:
        _add(mx, my, "detail_watermill", "detail_watermill", "detail_nature", 3, 0.9, 56,
             min_zoom_k=2.2, max_zoom_k=12.0, layer_override=3)
        detail_features[-1]["properties"]["side"] = side
    print(f"  {len(bridges)} Brücken an Straßen, {len(mills)} Mühlen an Bächen", flush=True)

    # Störende Überlagerungen auflösen (declutter.py)
    all_features = declutter(
        core_features + detail_features,
        xy_of=lambda ft: proj.lnglat_to_data(*ft["geometry"]["coordinates"]),
        set_xy=lambda ft, x, y: ft["geometry"].update(coordinates=proj.data_to_lnglat(x, y)),
        sprite_json=os.path.join(SPRITES_DIR, "papier", "sprite@2x.json"),
        places_js=[os.path.join(REPO_DIR, "web", "js", "hires_places.js"), *glob.glob(os.path.join(REPO_DIR, "web", "js", "areas", "*", "places.js"))],
        rivers=list(_load_lines("rivers.geojson")), roads=list(_load_lines("roads.geojson")),
        water_mask=water_mask, field_zones=field_zones, vine_spots=vine_spots, make_field=_make_field,
    )
    core_features = [ft for ft in all_features if ft["properties"]["tier"] <= 2]
    detail_features = [ft for ft in all_features if ft["properties"]["tier"] > 2]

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


def _load_lines(name):
    """Linien aus einem Export von export_vectors.py als (Eigenschaften, Punkte in Daten-Pixeln)."""
    with open(os.path.join(WEB_VECTORS_DIR, name), encoding="utf-8") as f:
        for ft in json.load(f)["features"]:
            geo = ft["geometry"]
            parts = [geo["coordinates"]] if geo["type"] == "LineString" else geo["coordinates"]
            for part in parts:
                yield ft["properties"], [proj.lnglat_to_data(*c) for c in part]


def _river_crossings_and_mills(taken, shire_half):
    """Brücken (x, y, Richtung der Straße, Länge) und Mühlen (x, y, Seite des Flusses).

    `taken` sind die Lagen benannter Orte und Furten, dort steht schon eine eigene Zeichnung.
    """
    cell = 32
    grid = {}
    streams = []
    for props, pts in _load_lines("rivers.geojson"):
        tier = props["width_tier"]
        for a, b in zip(pts, pts[1:]):
            grid.setdefault((int(a[0] // cell), int(a[1] // cell)), []).append((a, b, tier))
        mid = pts[len(pts) // 2]
        hx, hy = int(mid[0] // 2), int(mid[1] // 2)
        if tier <= 2 and 0 <= hy < shire_half.shape[0] and 0 <= hx < shire_half.shape[1] and shire_half[hy, hx]:
            streams.append((pts, len(pts) // 2))

    def free(x, y, others, dist):
        return all(math.hypot(x - o[0], y - o[1]) > dist for o in others)

    hits = []
    for props, pts in _load_lines("roads.geojson"):
        if props["kind"] == "fort_wall":
            continue
        for a, b in zip(pts, pts[1:]):
            cx, cy = int(a[0] // cell), int(a[1] // cell)
            for key in ((cx + i, cy + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                for r, s, tier in grid.get(key, ()):
                    det = (b[0] - a[0]) * (s[1] - r[1]) - (b[1] - a[1]) * (s[0] - r[0])
                    if abs(det) < 1e-9:
                        continue
                    u = ((r[0] - a[0]) * (s[1] - r[1]) - (r[1] - a[1]) * (s[0] - r[0])) / det
                    v = ((r[0] - a[0]) * (b[1] - a[1]) - (r[1] - a[1]) * (b[0] - a[0])) / det
                    if 0 <= u <= 1 and 0 <= v <= 1:
                        hits.append((a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]),
                                     math.atan2(b[1] - a[1], b[0] - a[0]), tier))
    bridges = []
    for x, y, angle, tier in sorted(hits, key=lambda h: -h[3]):
        if free(x, y, taken, 15.0) and free(x, y, bridges, 22.0):
            bridges.append((x, y, angle, {1: 11, 2: 14, 3: 18, 4: 22}[tier]))

    mills = []
    for pts, mid in sorted(streams, key=lambda s: -len(s[0])):
        x, y = pts[mid]
        if len(mills) < 9 and free(x, y, taken, 17.0) and free(x, y, bridges, 15.0) and free(x, y, mills, 34.0):
            mills.append((x, y, 1 if len(mills) % 2 else -1))
    return bridges, mills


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
