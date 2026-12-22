#!/usr/bin/env python3
"""
Schritt 3: Eigene Mittelerde-Karte im Stil von „Realms in Exile“ zeichnen.

Liest ausschließlich die importierten Rohdaten aus .mapcache/import/ (Schritt 2)
und unsere eigenen Stil-, Symbol-, Straßen- und Beschriftungsdateien aus
assets/karte_stil/. Erzeugt eine 512-px-Kachelpyramide in .mapcache/tiles/
(feinste Stufe: 2x Datenauflösung = 16.384 x 11.264 px, 5 Zoomstufen 0..4).

Keine Mod-Grafik (weder flatmap.dds noch colormap.dds) wird geladen oder verwendet.
Keine statischen politischen Grenzen auf der Grundkarte (gemäß Nachtrag E2).

Aufruf:
  python tools/karte_zeichnen.py                    # ganze Karte -> .mapcache/tiles/
  python tools/karte_zeichnen.py --bbox 3400 1400 4400 2150 --out /tmp/rohan.png
"""

import argparse
import hashlib
import json
import math
import multiprocessing as mp
import os
import shutil
import sys
import time
from collections import defaultdict

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if REPO_DIR not in sys.path:
    sys.path.insert(0, REPO_DIR)
TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
if TOOLS_DIR not in sys.path:
    sys.path.insert(0, TOOLS_DIR)

from map_config import IMPORT_DIR, TILES_DIR  # noqa: E402
from karte_symbole import build_symbol_bank  # noqa: E402

STIL_DIR = os.path.join(REPO_DIR, "assets", "karte_stil")
STIL_JSON = os.path.join(STIL_DIR, "stil.json")
ROADS_JSON = os.path.join(STIL_DIR, "roads.json")
LABELS_JSON = os.path.join(STIL_DIR, "labels.json")
BESIEDLUNG_JSON = os.path.join(REPO_DIR, "besiedlung.json")
KULTURLAND_JSON = os.path.join(REPO_DIR, "kulturland.json")

# Gemeinsamer schreibgeschützter Zustand für Worker-Prozesse (Copy-on-Write via fork)
_G = {}

_SYMBOL_LAYER_RANK = {
    "field_patch": 0, "vineyard": 0, "dune": 0, "marsh": 0, "marsh_fallen": 0, "grass": 0,
    "mordor_crack": 0, "mordor_pit": 0, "ice_floe": 0,
    "hill": 1, "barrow_rohan": 1, "barrow_eriador": 1, "desert_mesa": 1, "rock": 1, "bush": 1,
    "dead_tree": 2, "tree_leaf": 2, "tree_pine": 2, "tree_pine_snow": 2, "tree_ancient": 2, "tree_mallorn": 2, "tree_mirkwood": 2, "tree_jungle": 2,
    "mtn_sharp": 2, "mtn_round": 2, "mtn_crag": 2, "mtn_snow": 2, "mtn_mordor": 2,
    "mtn_volcano": 2, "mtn_erebor": 2, "mtn_caradhras": 2, "mtn_gundabad": 2,
    "ruin_arnor": 3, "ruin_elven": 3, "relic_ancient": 3, "elven_spire": 3, "angmar_spire": 3, "oasis": 3,
    "landmark_weathertop": 3, "landmark_elostirion": 3, "landmark_annuminas": 3,
    "landmark_fornost": 3, "landmark_ost_edhil": 3, "landmark_tharbad": 3, "landmark_carn_dum": 3,
    "landmark_helms_deep": 3, "landmark_minas_tirith": 3, "landmark_isengard": 3, "landmark_edoras": 3,
    "landmark_minas_morgul": 3, "landmark_rivendell": 3, "landmark_lothlorien": 3,
    "landmark_elvenking_halls": 3, "landmark_grey_havens": 3, "landmark_dol_amroth": 3,
    "landmark_dol_guldur": 3, "landmark_osgiliath": 3, "landmark_black_gate": 3,
    "landmark_umbar": 3, "landmark_hobbiton": 3, "landmark_bree": 3, "landmark_pelargir": 3,
    "landmark_ghost_pass": 3, "landmark_argonath": 3, "landmark_cirith_ungol": 3,
    "landmark_dwarven_gate": 3, "landmark_dale": 3, "landmark_laketown": 3,
    "landmark_beorns_house": 3, "landmark_stone_trolls": 3, "landmark_goblin_town": 3, "landmark_carrock": 3,
    "landmark_atlas_town": 3, "landmark_atlas_fort": 3, "landmark_atlas_ruin": 3, "landmark_atlas_harbor": 3,
    "village": 3, "village_shire": 3, "village_rohan": 3, "village_gondor": 3, "village_harad": 3, "village_rhun": 3,
    "orc_camp": 3, "spiderweb": 3,
}


# --------------------------------------------------------------------------- Prozedurales Rauschen (nahtlos)
def _hash2d(ix, iy, seed):
    """Deterministischer Hash [0..1] für Ganzzahl-Gitterpunkte (nahtlos über Chunks)."""
    n = (ix.astype(np.int64) * 374761393
         + iy.astype(np.int64) * 668265263
         + np.int64(seed) * 1442695041) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    n = n ^ (n >> 16)
    return (n & 0xFFFF).astype(np.float32) * (1.0 / 65535.0)


def value_noise(wx, wy, cell, seed):
    """Glattes 2D-Value-Noise in globalen Weltkoordinaten (nahtlos an Kachelgrenzen)."""
    fx = wx * (1.0 / cell)
    fy = wy * (1.0 / cell)
    ix = np.floor(fx).astype(np.int64)
    iy = np.floor(fy).astype(np.int64)
    tx = (fx - ix).astype(np.float32)
    ty = (fy - iy).astype(np.float32)
    # Smoothstep
    ux = tx * tx * (3.0 - 2.0 * tx)
    uy = ty * ty * (3.0 - 2.0 * ty)

    v00 = _hash2d(ix, iy, seed)
    v10 = _hash2d(ix + 1, iy, seed)
    v01 = _hash2d(ix, iy + 1, seed)
    v11 = _hash2d(ix + 1, iy + 1, seed)

    top = v00 + (v10 - v00) * ux
    bot = v01 + (v11 - v01) * ux
    return top + (bot - top) * uy


def make_parchment_chunk(x0, y0, w, h, seed, col_light, col_base, col_stain):
    """Erzeugt prozedurale, nahtlose Pergament-Textur für beliebigen 2x-Chunk."""
    # Grob- und Mittelskalen auf 1/4-Auflösung berechnen und weich hochskalieren (sehr schnell!)
    ds = 4
    sw = max(2, (w + ds - 1) // ds + 1)
    sh = max(2, (h + ds - 1) // ds + 1)
    gx = (x0 + np.arange(sw, dtype=np.float32) * ds)[None, :]
    gy = (y0 + np.arange(sh, dtype=np.float32) * ds)[:, None]

    # Multi-Oktav-Flecken (Alterung, Wasserflecken, leichte Wolken)
    n1 = value_noise(gx, gy, 520.0, seed + 11)
    n2 = value_noise(gx, gy, 190.0, seed + 23)
    n3 = value_noise(gx, gy, 68.0, seed + 37)
    n4 = value_noise(gx, gy, 24.0, seed + 53)
    mottle = 0.40 * n1 + 0.30 * n2 + 0.20 * n3 + 0.10 * n4

    # Subtile Papierfaser-Struktur (leicht horizontal betont)
    fiber = value_noise(gx * 0.45, gy * 1.4, 18.0, seed + 71)
    patina = np.clip(mottle * 0.85 + fiber * 0.15, 0.0, 1.0)

    # Hochskalieren auf Zielgröße (w, h)
    pat_u8 = (patina * 255.0).astype(np.uint8)
    pat_full = np.array(
        Image.fromarray(pat_u8).resize((w, h), Image.Resampling.BILINEAR),
        dtype=np.float32,
    ) * (1.0 / 255.0)

    # Feines Papierkorn auf 1:1-Pixeln (schneller deterministischer Hash)
    px = (x0 + np.arange(w, dtype=np.int64))[None, :]
    py = (y0 + np.arange(h, dtype=np.int64))[:, None]
    grain = (_hash2d(px, py, seed + 97) - 0.5) * 7.0

    # Farbmischung: fleckig -> basis -> hell
    c_stain = np.array(col_stain, dtype=np.float32)
    c_base = np.array(col_base, dtype=np.float32)
    c_light = np.array(col_light, dtype=np.float32)

    low_t = np.clip(pat_full * 2.0, 0.0, 1.0)[:, :, None]
    hi_t = np.clip((pat_full - 0.5) * 2.0, 0.0, 1.0)[:, :, None]
    rgb = np.where(
        pat_full[:, :, None] < 0.5,
        c_stain + (c_base - c_stain) * low_t,
        c_base + (c_light - c_base) * hi_t,
    )
    rgb += grain[:, :, None]
    return np.clip(rgb, 0.0, 255.0)


# --------------------------------------------------------------------------- Distanzfeld für Küsten-Wellenschraffur
def compute_water_distance(water_mask, max_dist=56):
    """
    Schnelle 2-Pass-Chamfer-Distanz (in 1x-Datenpixeln) von Land in Wasserflächen.
    0 auf Land, 1..max_dist im Wasser (nur Meer & Seen, nicht schmale Flüsse).
    """
    h, w = water_mask.shape
    # Halbe Auflösung genügt völlig für glatte Küstendistanz (4x schneller, <0.3s!)
    wm = water_mask[::2, ::2]
    mh, mw = wm.shape
    md = max_dist // 2 + 2
    dist = np.full((mh, mw), md, dtype=np.float32)
    dist[wm == 0] = 0.0

    # Vorwärts-Pass (N/W/NW/NE)
    for y in range(1, mh):
        row = dist[y]
        prev = dist[y - 1]
        np.minimum(row, prev + 1.0, out=row)
        np.minimum(row[1:], prev[:-1] + 1.414, out=row[1:])
        np.minimum(row[:-1], prev[1:] + 1.414, out=row[:-1])
    for x in range(1, mw):
        np.minimum(dist[:, x], dist[:, x - 1] + 1.0, out=dist[:, x])

    # Rückwärts-Pass (S/E/SE/SW)
    for y in range(mh - 2, -1, -1):
        row = dist[y]
        nxt = dist[y + 1]
        np.minimum(row, nxt + 1.0, out=row)
        np.minimum(row[:-1], nxt[1:] + 1.414, out=row[:-1])
        np.minimum(row[1:], nxt[:-1] + 1.414, out=row[1:])
    for x in range(mw - 2, -1, -1):
        np.minimum(dist[:, x], dist[:, x + 1] + 1.0, out=dist[:, x])

    # Zurück in echte 1x-Pixel skalieren (uint8, 0..255)
    return np.clip(dist * 2.0, 0.0, 255.0).astype(np.uint8)


# --------------------------------------------------------------------------- Globale Symbol-Platzierung (kein Raster)
def _place_poisson_from_mask(score_2x_down, min_dist_1x, threshold, rng, max_count=200000,
                             exclude_mask=None, scale_fn=None, kind_fn=None):
    """
    Organische, kachelfreie Symbolplatzierung aus einer 4096x2816-Dichtekarte.
    Verwendet räumliches Hash-Gitter für schnelles Poisson-Disc-Spacing.
    Gibt Liste von (x_1x, y_1x, scale, kind, variant) zurück.
    """
    mh, mw = score_2x_down.shape
    ys, xs = np.nonzero(score_2x_down >= threshold)
    if len(xs) == 0:
        return []

    vals = score_2x_down[ys, xs]
    # Nach Stärke + Zufalls-Jitter sortieren (so werden Kämme/zentrale Bereiche zuerst besetzt)
    order = np.argsort(-(vals.astype(np.float32) + rng.uniform(0, 60.0, size=len(vals))))
    if len(order) > max_count * 6:
        # Subsampling für sehr große Flächen (z. B. Wüsten)
        step = max(1, len(order) // (max_count * 4))
        order = order[::step]

    cell = max(1.0, min_dist_1x)
    grid = {}
    placed = []
    min_d2 = min_dist_1x * min_dist_1x

    for idx in order:
        mx = int(xs[idx])
        my = int(ys[idx])
        # Umrechnung 4096x2816 -> 8192x5632 mit organischem Sub-Pixel-Jitter
        x = mx * 2.0 + float(rng.uniform(-0.9, 0.9))
        y = my * 2.0 + float(rng.uniform(-0.9, 0.9))
        if exclude_mask is not None:
            ix = min(exclude_mask.shape[1] - 1, max(0, int(x)))
            iy = min(exclude_mask.shape[0] - 1, max(0, int(y)))
            if exclude_mask[iy, ix]:
                continue

        gx = int(x // cell)
        gy = int(y // cell)
        too_close = False
        for ny in (gy - 1, gy, gy + 1):
            for nx in (gx - 1, gx, gx + 1):
                bucket = grid.get((nx, ny))
                if bucket:
                    for px, py in bucket:
                        dx = x - px
                        dy = y - py
                        if dx * dx + dy * dy < min_d2:
                            too_close = True
                            break
                if too_close:
                    break
            if too_close:
                break
        if too_close:
            continue

        grid.setdefault((gx, gy), []).append((x, y))
        v = float(vals[idx])
        sc = scale_fn(x, y, v, rng) if scale_fn else float(rng.uniform(0.85, 1.15))
        kd, var = kind_fn(x, y, v, rng)
        placed.append((x, y, sc, kd, var))
        if len(placed) >= max_count:
            break

    return placed


# Unterirdische Zwergenhallen (Innenberg-Ansichten in CK3, v. a. Moria/Khazad-dûm)
SUBTERRANEAN_DUCHIES = {
    "d_zirakzigil", "d_barazinbar", "d_bundushathur",
    "d_erebor", "d_gundabad", "d_goblin_town",
    "d_belegost", "d_nogrod", "d_thakalgund",
    "d_kurud_ursel", "d_agarizlumul", "d_ursel_zabad",
    "d_zudra_garith", "d_markhu_khazad",
}


def build_subterranean_mask(import_dir):
    """Erstellt 1x-Maske & Provinz-Raster für unterirdische Zwergenhallen (z. B. Moria)."""
    pids = np.load(os.path.join(import_dir, "provinces.npy"))
    with open(os.path.join(import_dir, "region_tree.json"), encoding="utf-8") as f:
        provs = json.load(f)["provinces"]
    max_p = int(pids.max()) + 1
    lut = np.zeros(max_p, dtype=bool)
    for pid_str, p in provs.items():
        pid = int(pid_str)
        if pid <= 0 or pid >= max_p:
            continue
        d = p.get("d", "")
        hld = p.get("holding", "")
        if d in SUBTERRANEAN_DUCHIES or ("dwarven" in hld and p.get("terrain") == "gebirge"):
            lut[pid] = True
    mask = lut[pids]
    sub_pids = np.where(mask, pids, 0).astype(np.uint16)
    return mask, sub_pids


def build_biome_masks_half(import_dir, densities):
    """Erstellt weiche 1/2-Auflösungs-Masken (uint8, 0..255) für Tolkien-spezifische Regionen:
    Mordor (Gorgoroth/Udûn & Núrn), Düsterwald (+ Spinnenzone), Fangorn & Alter Wald,
    Lothlórien, Auenland, Rohan und Gondor."""
    pids_half = np.load(os.path.join(import_dir, "provinces.npy"))[::2, ::2]
    with open(os.path.join(import_dir, "region_tree.json"), encoding="utf-8") as f:
        provs = json.load(f)["provinces"]
    max_p = int(pids_half.max()) + 1

    # Kategorien-LUT: 0=sonst, 1=mordor_core, 2=mordor_nurn, 3=mirkwood, 4=mirkwood_spider,
    #                 5=lothlorien, 6=shire, 7=rohan, 8=gondor
    cat_lut = np.zeros(max_p, dtype=np.uint8)
    emyn_lut = np.zeros(max_p, dtype=bool)
    dead_marsh_lut = np.zeros(max_p, dtype=bool)
    arnor_lut = np.zeros(max_p, dtype=bool)
    eregion_lut = np.zeros(max_p, dtype=bool)
    angmar_lut = np.zeros(max_p, dtype=bool)
    barrow_lut = np.zeros(max_p, dtype=bool)
    dorwinion_lut = np.zeros(max_p, dtype=bool)
    harad_lut = np.zeros(max_p, dtype=bool)
    spider_duchies = {
        "d_amon_lanc", "d_taur_nu_fuin", "d_taur_e_ndaedlos",
        "d_emyn_i_firith", "d_gwath_anglennol", "d_dundaedelu",
    }
    mordor_impass_words = ("gorgorothwasteland", "ephelduath", "ephel_duath", "epheldauath", "eredlithui", "eregwath", "eredangurath")

    for pid_str, p in provs.items():
        pid = int(pid_str)
        if pid <= 0 or pid >= max_p:
            continue
        e, k, d, c = p.get("e", ""), p.get("k", ""), p.get("d", ""), p.get("c", "")
        sh = (p.get("short") or "").lower()
        if "emynmuil" in sh or d == "d_emyn_muil" or sh in ("dol_varad", "b_amon_lhaw", "b_amon_lhaw_2", "b_amon_hen"):
            emyn_lut[pid] = True
        if c == "c_dead_marshes" or sh in ("dead_marshes", "haudh_en_ohtarrin_morin", "eithil_celebrin") or c == "c_nindalf":
            dead_marsh_lut[pid] = True
        if e == "e_arnor" and d != "d_shire":
            arnor_lut[pid] = True
        if k == "k_eregion" or e == "e_lindon":
            eregion_lut[pid] = True
        if k == "k_angmar":
            angmar_lut[pid] = True
        if d == "d_tyrn_gorthad" and c != "c_buckland":
            barrow_lut[pid] = True
        if k == "k_dorwinion":
            dorwinion_lut[pid] = True
        if e in ("e_dune_sea", "e_haradwaith", "e_umbar", "e_bellakar", "e_thani_hazad", "e_harshandatt"):
            harad_lut[pid] = True
        if d == "d_lithlad" or k == "k_gorgoroth" or any(w in sh for w in mordor_impass_words):
            cat_lut[pid] = 1
        elif k == "k_nurn":
            cat_lut[pid] = 2
        elif e == "e_mordor":
            cat_lut[pid] = 1
        elif d in spider_duchies or k == "k_amon_lanc":
            cat_lut[pid] = 4
        elif e == "e_greenwood" or k in ("k_lasgalen", "k_angaladh"):
            cat_lut[pid] = 3
        elif d == "d_lorien" or k == "k_lothlorien":
            cat_lut[pid] = 5
        elif d == "d_shire" or c == "c_buckland":
            cat_lut[pid] = 6
        elif k == "k_rohan" or e == "e_calenardhon":
            cat_lut[pid] = 7
        elif e == "e_gondor":
            cat_lut[pid] = 8

    cat = cat_lut[pids_half]
    h2, w2 = cat.shape

    def soft_mask(bmask, radius=6):
        if not np.any(bmask):
            return np.zeros((h2, w2), dtype=np.uint8)
        return np.array(
            Image.fromarray(bmask.astype(np.uint8) * 255).filter(ImageFilter.BoxBlur(radius)),
            dtype=np.uint8,
        )

    # Fangorn (3545..3745, 1440..1580 in 1x -> /2 in half) & Alter Wald (3050..3145, 1025..1105 in 1x) getrennt
    forest_any = np.maximum(densities["wald_laub"], densities["wald_nadel"]) > 28
    fangorn_only = np.zeros((h2, w2), dtype=bool)
    fangorn_only[1435 // 2:1585 // 2, 3540 // 2:3755 // 2] = True
    fangorn_only &= forest_any
    old_forest_only = np.zeros((h2, w2), dtype=bool)
    old_forest_only[1020 // 2:1110 // 2, 3045 // 2:3155 // 2] = True
    old_forest_only &= forest_any
    fangorn_old = fangorn_only | old_forest_only

    mirk_any = ((cat == 3) | (cat == 4)) & forest_any
    mirk_spider = (cat == 4) & forest_any

    # Paket F.1: Kuratierte Besiedlungsstufen-Maske (0=verlassen, 1=fast_leer, 2=duenn, 3=dicht)
    besiedlung_cfg = {}
    if os.path.isfile(BESIEDLUNG_JSON):
        with open(BESIEDLUNG_JSON, encoding="utf-8") as f:
            besiedlung_cfg = json.load(f)
    stufen_meta = besiedlung_cfg.get("stufen", {})
    default_stufe = besiedlung_cfg.get("default_stufe", "duenn")
    default_rang = int(stufen_meta.get(default_stufe, {}).get("rang", 2))
    zuordnung = besiedlung_cfg.get("zuordnung", {})
    z_c = zuordnung.get("counties", {})
    z_d = zuordnung.get("duchies", {})
    z_k = zuordnung.get("kingdoms", {})
    z_e = zuordnung.get("empires", {})
    tier_lut = np.full(max_p, default_rang, dtype=np.uint8)
    for pid_str, p in provs.items():
        pid = int(pid_str)
        if pid <= 0 or pid >= max_p:
            continue
        st_key = (
            z_c.get(p.get("c", ""))
            or z_d.get(p.get("d", ""))
            or z_k.get(p.get("k", ""))
            or z_e.get(p.get("e", ""))
            or default_stufe
        )
        tier_lut[pid] = int(stufen_meta.get(st_key, {}).get("rang", default_rang))
    settlement_tier = tier_lut[pids_half]

    # Paket F.2: Kuratierte Kulturland-Zonen-Maske (ohne Gebirge/Wald) für dezente Grundlasur
    kult_img = Image.new("L", (w2, h2), 0)
    if os.path.isfile(KULTURLAND_JSON):
        with open(KULTURLAND_JSON, encoding="utf-8") as f:
            k_cfg = json.load(f)
        kd = ImageDraw.Draw(kult_img)
        for z in k_cfg.get("zones", []):
            val = int(max(40, min(255, round(float(z.get("tint_strength", 0.12)) * 1600.0))))
            for poly in z.get("polygons", []):
                pts_h = [(float(px) * 0.5, float(py) * 0.5) for px, py in poly]
                if len(pts_h) >= 3:
                    kd.polygon(pts_h, fill=val)
    kult_arr = np.array(kult_img.filter(ImageFilter.BoxBlur(4)), dtype=np.float32)
    kult_arr[densities["gebirge"] > 95] = 0.0
    kult_arr[forest_any] *= 0.25
    kulturland_mask = np.clip(kult_arr, 0.0, 255.0).astype(np.uint8)

    return {
        "cat_half": cat,
        "settlement_tier": settlement_tier,
        "besiedlung_cfg": besiedlung_cfg,
        "kulturland": kulturland_mask,
        "mordor_core": soft_mask(cat == 1, 7),
        "mordor_nurn": soft_mask(cat == 2, 6),
        "mirkwood": soft_mask(mirk_any, 5),
        "mirkwood_spider": soft_mask(mirk_spider, 4),
        "fangorn": soft_mask(fangorn_only, 5),
        "old_forest": soft_mask(old_forest_only, 4),
        "fangorn_old": soft_mask(fangorn_old, 5),
        "lothlorien": soft_mask(cat == 5, 5),
        "shire": soft_mask(cat == 6, 6),
        "rohan": soft_mask(cat == 7, 6),
        "gondor": soft_mask(cat == 8, 6),
        "emyn_muil": emyn_lut[pids_half].astype(np.uint8) * 255,
        "dead_marshes": dead_marsh_lut[pids_half].astype(np.uint8) * 255,
        "arnor": arnor_lut[pids_half].astype(np.uint8) * 255,
        "eregion": eregion_lut[pids_half].astype(np.uint8) * 255,
        "angmar": angmar_lut[pids_half].astype(np.uint8) * 255,
        "angmar_soft": soft_mask(angmar_lut[pids_half], 6),
        "barrow_downs": barrow_lut[pids_half].astype(np.uint8) * 255,
        "dorwinion": dorwinion_lut[pids_half].astype(np.uint8) * 255,
        "harad_desert": harad_lut[pids_half].astype(np.uint8) * 255,
    }


def _symbol_cat_id(kind):
    if kind.startswith("landmark_"):
        return 6
    if kind.startswith("mtn_") or kind in (
        "hill", "emyn_hill", "emyn_crag", "marsh", "dune", "marsh_fallen",
        "mordor_pit", "mordor_crack", "desert_mesa", "ice_floe",
    ):
        return 1
    if kind.startswith("tree_") or kind == "dead_tree":
        return 0
    if kind.startswith("village") or kind in ("orc_camp", "elven_spire"):
        return 2
    if kind.startswith("ruin_") or kind.startswith("relic_") or kind.startswith("barrow_") or kind == "angmar_spire":
        return 3
    if kind in ("field_patch", "vineyard"):
        return 4
    return 5


def export_symbol_stats(all_syms, out_path=None):
    """Speichert kompakte Symbolkoordinaten, Tier und Kategorie für Paket F.0-Dichtemessungen."""
    if out_path is None:
        out_path = os.path.join(os.path.dirname(TILES_DIR), "symbol_points.npz")
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    n = len(all_syms)
    xy = np.empty((n, 2), dtype=np.float32)
    tier = np.empty(n, dtype=np.uint8)
    cat = np.empty(n, dtype=np.uint8)
    for i, s in enumerate(all_syms):
        xy[i, 0] = float(s[0])
        xy[i, 1] = float(s[1])
        tier[i] = int(s[5])
        cat[i] = _symbol_cat_id(s[3])
    tmp_path = f"{out_path}.tmp.{os.getpid()}.npz"
    np.savez_compressed(tmp_path, xy=xy, tier=tier, cat=cat)
    os.replace(tmp_path, out_path)
    return out_path


def generate_all_symbols(
    water_mask, heightmap, densities, stil, biome_masks=None, mode="papier", buildings=None, provinces=None,
):
    """Erzeugt deterministisch alle Geländesymbole für ganz Mittelerde (in 1x-Koordinaten, Paket B.1).
    Jeder Eintrag ist (x, y, scale, kind, variant, detail_tier):
      - detail_tier 0: Grundkarte (alle Kachelstufen 0..4 – große Städte laufen über CityIcons)
      - detail_tier 1: Größere Dörfer/Orte & Haupt-Feldmuster (ab Stufe 3, Regionen-Zoom)
      - detail_tier 2: Kleine Orte/Weiler, feine Felder, Büsche, Gras, Felsen (nur Stufe 4, Höchstzoom)
    """
    rng = np.random.default_rng(stil.get("seed", 3019))
    cfg = stil["symbole"]
    h, w = water_mask.shape

    # Wasser + direkter 4-px-Ufersaum für saubere Küsten aussparen
    not_land = water_mask > 0
    water_pad = not_land.copy()
    water_pad[2:, :] |= not_land[:-2, :]
    water_pad[:-2, :] |= not_land[2:, :]
    water_pad[:, 2:] |= not_land[:, :-2]
    water_pad[:, :-2] |= not_land[:, 2:]

    mordor_half = biome_masks["mordor_core"] if biome_masks else None
    mordor_nurn_half = biome_masks.get("mordor_nurn") if biome_masks else None
    mirk_half = biome_masks["mirkwood"] if biome_masks else None
    spider_half = biome_masks["mirkwood_spider"] if biome_masks else None
    fangorn_half = biome_masks["fangorn"] if biome_masks else None
    old_forest_half = biome_masks["old_forest"] if biome_masks else None
    lorien_half = biome_masks["lothlorien"] if biome_masks else None
    cat_half = biome_masks.get("cat_half") if biome_masks else None
    emyn_half = biome_masks.get("emyn_muil") if biome_masks else None
    dead_marsh_half = biome_masks.get("dead_marshes") if biome_masks else None

    # 1. Gebirge: 3 Formen (spitz, verwittert-rund, Fels/Tafel), Ausrichtung an Höhenkämmen, Größe nach Höhe
    hm_half = heightmap[::2, ::2].astype(np.float32)
    hm_blur = np.array(
        Image.fromarray((hm_half * (255.0 / 65535.0)).astype(np.uint8)).filter(ImageFilter.BoxBlur(7)),
        dtype=np.float32,
    ) * (65535.0 / 255.0)
    # Lokaler Höhen-Gradient zur Kamm-Ausrichtung (gx > 0 -> Kamm steigt nach Osten -> links/rechts geneigte Varianten!)
    gy_hm, gx_hm = np.gradient(hm_blur)
    slope_mag = np.hypot(gx_hm, gy_hm)
    prominence = np.clip((hm_half - hm_blur) / 9000.0, 0.0, 1.5)
    mtn_dens = densities["gebirge"].astype(np.float32) * (1.0 / 255.0)
    snow_dens = densities["schnee"].astype(np.float32) * (1.0 / 255.0)

    elev_norm = np.clip((hm_half - 19500.0) / 34000.0, 0.0, 1.4)
    mtn_score = np.clip(
        (mtn_dens * 0.42 + elev_norm * 0.85 + prominence * 0.60) * ((mtn_dens > 0.25) | (elev_norm > 0.32)),
        0.0, 2.0,
    ) * 127.0
    mtn_score[water_mask[::2, ::2] > 0] = 0.0

    def _pick_ridge_var(hx, hy, r):
        """Wählt Variante 0..7 passend zur lokalen Kammneigung (verhindert gleichförmige Reihen)."""
        gx_v = float(gx_hm[hy, hx])
        if gx_v < -220.0:
            pool = (0, 1, 2, 3)   # links geneigt
        elif gx_v > 220.0:
            pool = (4, 5, 6, 7)   # rechts geneigt
        else:
            pool = (0, 1, 2, 3, 4, 5, 6, 7)
        return int(pool[int(r.integers(0, len(pool)))])

    def _snow_cutoff_hm(y_1x, big=True):
        """Breitenabhängige Schneegrenze in Nord-Süd-Richtung (y in 1x-Koordinaten):
        Forodwaith & Nord-Angmar/Ered Mithrin erhalten deutlich mehr Schneegipfel."""
        base_hi = 40000.0 if big else 43000.0
        if y_1x < 715.0:
            return 18500.0 if big else 22500.0
        if y_1x < 900.0:
            t = (y_1x - 715.0) / 185.0
            lo = 26500.0 if big else 30500.0
            hi = 31000.0 if big else 35000.0
            return lo + (hi - lo) * t
        if y_1x < 1180.0:
            t = (y_1x - 900.0) / 280.0
            lo = 31000.0 if big else 35000.0
            return lo + (base_hi - lo) * t
        return base_hi

    def _mtn_big_kind(x, y, v, r):
        hx, hy = int(x) // 2, int(y) // 2
        var = _pick_ridge_var(hx, hy, r)
        if mordor_half is not None and mordor_half[hy, hx] > 90:
            return ("mtn_mordor", var)
        hm_val = float(hm_half[hy, hx])
        sd_val = float(snow_dens[hy, hx])
        cut = _snow_cutoff_hm(float(y), big=True)
        if y < 715.0 and (hm_val > cut or sd_val > 0.14 or r.random() < 0.86):
            return ("mtn_snow", var)
        if y < 900.0 and (hm_val > cut or sd_val > 0.18 or (hm_val > cut - 4200.0 and r.random() < 0.50)):
            return ("mtn_snow", var)
        if sd_val > 0.28 or hm_val > cut:
            return ("mtn_snow", var)
        # Steile Felskanten / hohe Steigung -> Fels-/Tafelberg; scharfe Grate -> spitz; breitere Kämme -> rund
        pr = float(prominence[hy, hx])
        sl = float(slope_mag[hy, hx])
        if sl > 1350.0 and r.random() < 0.58:
            return ("mtn_crag", var)
        if pr < 0.28 and hm_val < 32000 and r.random() < 0.60:
            return ("mtn_round", var)
        return ("mtn_sharp" if r.random() < 0.72 else "mtn_crag", var)

    def _mtn_med_kind(x, y, v, r):
        hx, hy = int(x) // 2, int(y) // 2
        var = _pick_ridge_var(hx, hy, r)
        if mordor_half is not None and mordor_half[hy, hx] > 90:
            return ("mtn_mordor", var)
        hm_val = float(hm_half[hy, hx])
        sd_val = float(snow_dens[hy, hx])
        cut = _snow_cutoff_hm(float(y), big=False)
        if y < 715.0 and (hm_val > cut or sd_val > 0.20 or r.random() < 0.70):
            return ("mtn_snow", var)
        if y < 900.0 and (hm_val > cut or sd_val > 0.26 or (hm_val > cut - 3500.0 and r.random() < 0.38)):
            return ("mtn_snow", var)
        if sd_val > 0.40 or hm_val > cut:
            return ("mtn_snow", var)
        pr = float(prominence[hy, hx])
        sl = float(slope_mag[hy, hx])
        if hm_val < 29000 or pr < 0.22:
            # Vorgebirge & alte Ketten (z. B. Ered Luin): verwittert-rund + eingestreute Felsen
            return ("mtn_round" if r.random() < 0.68 else "mtn_crag", var)
        if sl > 1250.0 and r.random() < 0.48:
            return ("mtn_crag", var)
        u = r.random()
        if u < 0.46:
            return ("mtn_sharp", var)
        if u < 0.76:
            return ("mtn_round", var)
        return ("mtn_crag", var)

    def _mtn_scale_high(x, y, v, r):
        hx, hy = int(x) // 2, int(y) // 2
        e = float(elev_norm[hy, hx])
        return float(0.66 + 0.54 * min(1.15, e) * r.uniform(0.86, 1.15))

    def _mtn_scale_med(x, y, v, r):
        hx, hy = int(x) // 2, int(y) // 2
        e = float(elev_norm[hy, hx])
        return float(0.46 + 0.42 * min(1.0, e) * r.uniform(0.84, 1.16))

    big_mtns = _place_poisson_from_mask(
        mtn_score,
        min_dist_1x=cfg["gebirge_min_abstand_1x"] * 1.18,
        threshold=122.0,
        rng=rng,
        max_count=20000,
        exclude_mask=water_pad,
        scale_fn=_mtn_scale_high,
        kind_fn=_mtn_big_kind,
    )
    med_mtns = _place_poisson_from_mask(
        mtn_score,
        min_dist_1x=cfg["gebirge_min_abstand_1x"] * 0.90,
        threshold=84.0,
        rng=rng,
        max_count=24000,
        exclude_mask=water_pad,
        scale_fn=_mtn_scale_med,
        kind_fn=_mtn_med_kind,
    )

    # Herausragende Berg-, Stadt-, Festungs- & Vorzeit-Wahrzeichen direkt in die Karte einzeichnen
    # (Erebor, Caradhras, Gundabad, Schicksalsberg + Wetterspitze, Vorzeit-Stätten & alle 17 Hauptstädte/-festungen)
    hero_mtns = [
        (4334.9, 882.0,  1.22, "mtn_erebor",             0, 20.0),
        (3659.0, 1258.0, 1.08, "mtn_caradhras",          0, 15.0),
        (3722.0, 772.0,  1.18, "mtn_gundabad",           0, 15.5),
        (4309.0, 1822.0, 1.20 if mode in ("farbe", "nacht") else 1.15, "mtn_volcano", 0, 26.0),
        (3329.5, 1050.2, 0.92, "landmark_weathertop",    0, 11.5),
        (2794.0, 1070.9, 0.95, "landmark_elostirion",    0, 15.0),
        (3009.2, 920.0,  0.94, "landmark_annuminas",     0, 16.0),
        (3153.3, 923.3,  0.95, "landmark_fornost",       0, 16.0),
        (3470.1, 1328.3, 0.95, "landmark_ost_edhil",     0, 15.0),
        (3293.1, 1310.9, 1.00, "landmark_tharbad",       0, 14.0),
        (3426.0, 654.0,  1.04, "landmark_carn_dum",      0, 24.0),
        (4098.5, 1877.5, 0.96, "landmark_minas_tirith",    0, 15.0),
        (3528.9, 1532.0, 1.00, "landmark_isengard",        0, 11.5),
        (4205.0, 1846.0, 1.00, "landmark_minas_morgul",    0, 15.0),
        (3680.8, 1695.0, 1.02, "landmark_edoras",          0, 12.0),
        (3569.0, 1642.5, 1.04, "landmark_helms_deep",      0, 13.0),
        (3648.7, 1055.5, 1.00, "landmark_rivendell",       0, 12.0),
        (3822.0, 1332.5, 0.98, "landmark_lothlorien",      0, 11.0),
        (3626.0, 1304.0, 0.98, "landmark_dwarven_gate",    0, 9.5),
        (3697.5, 1296.0, 0.98, "landmark_dwarven_gate",    0, 9.5),
        (4249.0, 910.5,  1.00, "landmark_elvenking_halls", 0, 12.0),
        (2726.0, 1017.0, 1.06, "landmark_grey_havens",     0, 13.0),
        (3631.0, 2050.0, 1.00, "landmark_dol_amroth",      0, 11.0),
        (4031.6, 1320.5, 1.00, "landmark_dol_guldur",      0, 12.0),
        (4134.5, 1872.0, 0.92, "landmark_osgiliath",       0, 12.0),
        (3792.6, 2647.5, 1.02, "landmark_umbar",           0, 12.0),
        (4215.6, 1704.0, 1.04, "landmark_black_gate",      0, 14.0),
        (2986.1, 1023.5, 0.96, "landmark_hobbiton",        0, 10.0),
        (3205.2, 1045.5, 0.95, "landmark_bree",            0, 10.0),
        (4027.0, 2049.5, 0.96, "landmark_pelargir",        0, 10.0),
    ]
    # Tier-2-Wahrzeichen (ab Kachelstufe 3 / Regionen-Zoom direkt in der Karte)
    tier1_landmarks = [
        (3671.0, 1758.0, 0.88, "landmark_ghost_pass",   0),
        (4046.0, 1603.0, 0.94, "landmark_argonath",     0),
        (4234.0, 1843.0, 0.90, "landmark_cirith_ungol", 0),
        (4356.0, 910.0,  0.94, "landmark_dale",         0),
        (4348.8, 960.0,  0.94, "landmark_laketown",     0),
        (3677.0, 1729.0, 0.90, "landmark_atlas_ruin",   0),
        (3664.3, 1789.0, 0.90, "landmark_atlas_ruin",   0),
        (4012.0, 1644.0, 0.90, "landmark_atlas_ruin",   0),
        (4130.0, 1805.0, 0.90, "landmark_atlas_fort",   0),
        (3735.0, 1707.0, 0.88, "landmark_atlas_town",   0),
        (3757.9, 1838.0, 0.86, "landmark_atlas_town",   0),
        (3850.0, 2034.0, 0.86, "landmark_atlas_town",   0),
        (3815.1, 1871.5, 0.84, "landmark_atlas_town",   0),
        (3841.6, 1952.0, 0.84, "landmark_atlas_town",   0),
        (2455.4, 1020.0, 0.90, "landmark_atlas_harbor", 0),
        (2588.2, 1157.0, 0.88, "landmark_atlas_harbor", 0),
        (3916.3, 832.5,  0.86, "landmark_atlas_ruin",   0),
        (4194.3, 1747.0, 0.86, "landmark_atlas_fort",   0),
        (4236.8, 1745.5, 0.86, "landmark_atlas_fort",   0),
    ]
    # Tier-3-Wahrzeichen ("Der Hobbit"): ausschließlich auf Detail-Stufe 4 sichtbar
    tier2_landmarks = [
        (3985.1, 1018.0, 0.96, "landmark_beorns_house", 0),
        (3542.0, 1036.0, 0.94, "landmark_stone_trolls", 0),
        (3804.0, 1016.0, 0.98, "landmark_goblin_town",  0),
        (3970.4, 994.0,  0.92, "landmark_carrock",      0),
    ]
    clear_circles = [(hx, hy, hr) for hx, hy, _, _, _, hr in hero_mtns] + [
        (3528.9, 1517.0, 7.5),   # Schmaler Schutz nur für die Orthanc-Turmspitze in Nan Curunír
        (4205.0, 1833.0, 14.0),  # Minas-Morgul-Turmspitze freihalten
        (4215.6, 1694.0, 13.0),  # Türme der Zähne (Schwarzes Tor) freihalten
        (3671.0, 1758.0, 7.5),   # Pfade der Toten (Dwimorberg)
        (4234.0, 1843.0, 9.0),   # Cirith Ungol
        (3626.0, 1304.0, 9.0),   # Moria-Westtor
        (3697.5, 1296.0, 9.0),   # Moria-Osttor
        (3804.0, 1016.0, 8.5),   # Höhlen des Goblinkönigs im Hohen Pass freihalten
    ]
    def _clear_around_hero(lst):
        out = []
        for s in lst:
            sx, sy = s[0], s[1]
            if any((sx - hx) ** 2 + (sy - hy) ** 2 < hr * hr for hx, hy, hr in clear_circles):
                continue
            out.append(s)
        return out
    big_mtns = _clear_around_hero(big_mtns)
    med_mtns = _clear_around_hero(med_mtns)
    special_mtns = [(hx, hy, hsc, hk, hv) for hx, hy, hsc, hk, hv, _ in hero_mtns]
    # Organische Vorgebirgs-Ausläufer weich um den größeren Fuß des Erebor (Südtal & Thal bei 4356, 916 bleiben frei)
    for fx, fy, fsc, fkd, fvar in (
        (4286.0, 886.0, 0.56, "mtn_round", 0),
        (4293.0, 898.0, 0.60, "mtn_round", 1),
        (4308.0, 905.0, 0.64, "hill",      2),
        (4320.0, 910.0, 0.56, "hill",      5),
        (4378.0, 891.0, 0.56, "mtn_round", 4),
        (4392.0, 894.0, 0.64, "hill",      6),
        # Ephel-Dúath-Gebirgsring um das Morgul-Tal (Minas Morgul bei 4205, 1846)
        (4178.0, 1834.0, 0.64, "mtn_crag",   0),
        (4182.0, 1822.0, 0.72, "mtn_mordor", 1),
        (4196.0, 1814.0, 0.78, "mtn_crag",   3),
        (4214.0, 1815.0, 0.74, "mtn_mordor", 2),
        (4226.0, 1824.0, 0.68, "mtn_mordor", 5),
        (4178.0, 1866.0, 0.70, "mtn_round",  0),
        (4194.0, 1874.0, 0.76, "mtn_mordor", 4),
        (4216.0, 1876.0, 0.74, "mtn_crag",   5),
        (4233.0, 1870.0, 0.70, "mtn_mordor", 2),
    ):
        ix = min(w - 1, max(0, int(fx)))
        iy = min(h - 1, max(0, int(fy)))
        if not water_pad[iy, ix] and ((fx - 4356.0) ** 2 + (fy - 916.0) ** 2) >= 22.0 ** 2:
            special_mtns.append((fx, fy, fsc, fkd, fvar))

    # Ausschlussmaske für Bäume/Hügel auf hohen Gebirgskämmen + saubere Lichtungen für Folio-Vignetten & Vorzeit-Wahrzeichen
    mtn_core_1x = np.repeat(np.repeat(mtn_score > 105.0, 2, axis=0), 2, axis=1)
    vig_clear_1x = np.zeros((h, w), dtype=bool)
    for vx, vy, rx_v, ry_v in (
        (4590, 650, 78, 44),   # Drache Verdorrte Heide
        (4190, 610, 64, 38),   # Kaltdrache Graue Berge
        (4815, 695, 62, 36),   # Nordwyrm nordöstlich Erebor/Eisenhügel
        (4460, 2760, 74, 48),  # Mûmakil Nah-Harad
        (5280, 4180, 76, 50),  # Mûmakil Mûmakan
        (3330, 1047, 14, 12),  # Wetterspitze (Amon Sûl)
        (2794, 1071, 16, 14),  # Elostirion (Weiße Türme)
        (3009, 920,  19, 16),  # Annúminas
        (3153, 923,  19, 16),  # Fornost Erain
        (3470, 1328, 16, 14),  # Ost-in-Edhil
        (3293, 1311, 15, 13),  # Tharbad
        (3426, 650,  24, 22),  # Carn Dûm (tief in den Nordbergen Angmars, frei von überdeckendem Berg)
        (4099, 1870, 19, 19),  # Minas Tirith
        (3529, 1522, 16, 18),  # Isengart (eng an Methedras/Nan Curunír)
        (4205, 1838, 20, 20),  # Minas Morgul (inkl. Turmspitze frei von Felsbrocken)
        (3681, 1695, 13, 11),  # Edoras
        (3569, 1642, 14, 12),  # Helms Klamm
        (3649, 1055, 13, 11),  # Bruchtal
        (3822, 1332, 13, 11),  # Lothlórien (Caras Galadhon)
        (4249, 910,  14, 12),  # Thranduils Hallen
        (2726, 1017, 14, 12),  # Graue Anfurten
        (3631, 2050, 16, 14),  # Dol Amroth (Belfalas-Halbinsel)
        (4032, 1320, 13, 11),  # Dol Guldur
        (4135, 1867, 16, 14),  # Osgiliath
        (3793, 2647, 13, 11),  # Umbar
        (4216, 1696, 20, 17),  # Schwarzes Tor
        (4342, 1794, 18, 22),  # Barad-dûr (Bereich für dynamischen Turm frei halten)
        (4309, 1804, 34, 34),  # Schicksalsberg (Krater & Flanken frei von Streu-Felsen)
        (2986, 1023, 11, 10),  # Hobbingen
        (3205, 1045, 11, 10),  # Bree
        (4027, 2049, 11, 10),  # Pelargir
        (3671, 1758, 7,  6),   # Pfade der Toten
        (4046, 1603, 10, 9),   # Argonath
        (4234, 1843, 9,  8),   # Cirith Ungol
        (3626, 1304, 9,  8),   # Moria-Westtor
        (3698, 1296, 9,  8),   # Moria-Osttor
        (4356, 910,  10, 9),   # Thal
        (3985, 1018, 10, 9),   # Beorns Haus
        (3542, 1036, 9,  8),   # Die drei Steintrolle
        (3804, 1016, 8,  7),   # Höhlen des Goblinkönigs
    ):
        y0_v, y1_v = max(0, vy - ry_v), min(h, vy + ry_v + 1)
        x0_v, x1_v = max(0, vx - rx_v), min(w, vx + rx_v + 1)
        yy_v = (np.arange(y0_v, y1_v, dtype=np.float32)[:, None] - vy) / float(ry_v)
        xx_v = (np.arange(x0_v, x1_v, dtype=np.float32)[None, :] - vx) / float(rx_v)
        vig_clear_1x[y0_v:y1_v, x0_v:x1_v] |= (xx_v * xx_v + yy_v * yy_v) <= 1.0
    no_tree = water_pad | mtn_core_1x | vig_clear_1x

    # 2. Hügel (ruhig & locker, damit Ebenen luftig bleiben)
    hill_score = densities["huegel"].astype(np.float32) * np.clip((hm_half - 13000.0) / 14000.0, 0.45, 1.2)
    hill_score[mtn_score > 86.0] = 0.0
    hills = _place_poisson_from_mask(
        hill_score,
        min_dist_1x=cfg["huegel_min_abstand_1x"],
        threshold=122.0,
        rng=rng,
        max_count=12000,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(0.66 + 0.36 * min(1.0, v / 255.0) * r.uniform(0.84, 1.16)),
        kind_fn=lambda x, y, v, r: ("hill", int(r.integers(0, 8))),
    )
    # Sanfte, weiträumige Bodenwellen/Heidekuppen im alten Arnor (Eriador & Minhiriath), damit 4x-Zoom gezeichnet wirkt
    mh_h, mw_h = hill_score.shape
    hx_1x = (np.arange(mw_h, dtype=np.float32) * 2.0)[None, :]
    hy_1x = (np.arange(mh_h, dtype=np.float32) * 2.0)[:, None]
    arnor_downs_mask = (
        (hx_1x >= 2920.0) & (hx_1x <= 3570.0)
        & (hy_1x >= 940.0) & (hy_1x <= 1450.0)
        & (water_mask[::2, ::2] == 0)
        & (mtn_score <= 55.0)
        & (densities["wald_laub"] < 70)
        & (densities["wald_nadel"] < 70)
    )
    arnor_downs_score = np.where(arnor_downs_mask, 155.0, 0.0).astype(np.float32)
    arnor_downs = _place_poisson_from_mask(
        arnor_downs_score,
        min_dist_1x=44.0,
        threshold=100.0,
        rng=rng,
        max_count=260,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(r.uniform(0.56, 0.80)),
        kind_fn=lambda x, y, v, r: ("hill", int(r.integers(0, 8))),
    )
    hills.extend(arnor_downs)
    # Emyn Muil: markantes Labyrinth aus dichten felsigen Hügeln & schroffen Kämmen direkt in der Karte
    emyn_hills = []
    emyn_crags = []
    if emyn_half is not None:
        emyn_land = (emyn_half > 128) & (water_mask[::2, ::2] == 0)
        emyn_score = np.where(emyn_land, 210.0, 0.0).astype(np.float32)
        emyn_hills = _place_poisson_from_mask(
            emyn_score,
            min_dist_1x=8.5,
            threshold=100.0,
            rng=rng,
            max_count=420,
            exclude_mask=water_pad,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.68, 1.06)),
            kind_fn=lambda x, y, v, r: ("hill", int(r.integers(0, 8))),
        )
        emyn_crags = _place_poisson_from_mask(
            emyn_score,
            min_dist_1x=14.5,
            threshold=100.0,
            rng=rng,
            max_count=140,
            exclude_mask=water_pad,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.30, 0.45)),
            kind_fn=lambda x, y, v, r: ("mtn_crag", int(r.integers(0, 8))),
        )

    # 3. Wälder: 8–10 Varianten je Art, lockere auslaufende Waldränder (Paket B.1)
    mh, mw = densities["wald_laub"].shape
    gx = np.arange(mw, dtype=np.float32)[None, :]
    gy = np.arange(mh, dtype=np.float32)[:, None]
    y_1x_w = gy * 2.0
    x_1x_w = gx * 2.0
    clump = 0.56 + 0.64 * value_noise(gx, gy, 16.0, 8801)
    edge_noise = value_noise(gx, gy, 9.0, 8837)

    raw_pine = densities["wald_nadel"].astype(np.float32)
    raw_leaf = densities["wald_laub"].astype(np.float32)
    raw_jung = densities["wald_dschungel"].astype(np.float32)

    # Paket F.1: Organische arktische Baumgrenze (y < ~555 baumfrei) & Schneebaum-Zone
    # (Forodwaith-Gürtel + Nadelwälder nordwestlich von Angmar)
    treeline_y = 555.0 + 28.0 * np.sin(x_1x_w * 0.0048) + 18.0 * np.cos(x_1x_w * 0.0105)
    above_treeline = y_1x_w < treeline_y
    forod_snow_y = 742.0 + 22.0 * np.sin(x_1x_w * 0.0055) + 12.0 * np.cos(x_1x_w * 0.013)
    nw_angmar_band = (
        (x_1x_w >= 2450.0) & (x_1x_w <= 3550.0)
        & (y_1x_w < (810.0 + 20.0 * np.cos(x_1x_w * 0.007)))
    )
    snow_pine_zone = (~above_treeline) & ((y_1x_w < forod_snow_y) | nw_angmar_band)

    # Waldränder organischer auflockern: bei mittlerer Dichte (< 140) leicht zufällig ausdünnen
    pine_edge = np.where(raw_pine < 140.0, 0.65 + 0.55 * edge_noise, 1.0)
    leaf_edge = np.where(raw_leaf < 140.0, 0.65 + 0.55 * edge_noise, 1.0)
    pine_score = raw_pine * clump * pine_edge
    leaf_score = raw_leaf * clump * leaf_edge
    jung_score = raw_jung * clump
    leaf_score = np.where(pine_score > leaf_score, leaf_score * 0.30, leaf_score)

    # In der Schneebaum-Zone Laubwald als Nadelwald ausprägen und NW-Angmar-Nadelhaine betonen
    pine_score = np.where(snow_pine_zone, np.maximum(pine_score, raw_leaf * clump * pine_edge), pine_score)
    pine_score = np.where(
        nw_angmar_band & (~above_treeline) & (np.maximum(raw_pine, raw_leaf) > 42.0),
        np.maximum(pine_score, 108.0 * clump),
        pine_score,
    )
    leaf_score[snow_pine_zone] = 0.0
    pine_score[above_treeline] = 0.0
    leaf_score[above_treeline] = 0.0
    jung_score[above_treeline] = 0.0

    # Paket F.1: Streubäume in fast leeren / verlassenen Regionen außerhalb echter Wälder unterdrücken
    tier_half = biome_masks.get("settlement_tier") if biome_masks else None
    if tier_half is not None:
        forest_contig = np.array(
            Image.fromarray(np.maximum(densities["wald_laub"], densities["wald_nadel"]).astype(np.uint8))
            .filter(ImageFilter.BoxBlur(9)),
            dtype=np.float32,
        )
        named_forest_core = (
            ((fangorn_half > 60) if fangorn_half is not None else False)
            | ((old_forest_half > 60) if old_forest_half is not None else False)
            | ((lorien_half > 60) if lorien_half is not None else False)
            | ((mirk_half > 60) if mirk_half is not None else False)
            | ((x_1x_w >= 3495.0) & (x_1x_w <= 3625.0) & (y_1x_w >= 990.0) & (y_1x_w <= 1085.0))   # Trollhöhen
            | ((x_1x_w >= 4135.0) & (x_1x_w <= 4215.0) & (y_1x_w >= 1840.0) & (y_1x_w <= 2030.0))  # Ithilien
            | ((x_1x_w >= 3210.0) & (x_1x_w <= 3285.0) & (y_1x_w >= 995.0) & (y_1x_w <= 1065.0))   # Chetwald
            | ((x_1x_w >= 2800.0) & (x_1x_w <= 2940.0) & (y_1x_w >= 1410.0) & (y_1x_w <= 1535.0))  # Eryn Vorn
        )
        stray_suppress = (tier_half <= 1) & (~snow_pine_zone) & (~named_forest_core)
        weak_stray = (forest_contig < 54.0) | (np.maximum(raw_pine, raw_leaf) < 95.0)
        pine_score[stray_suppress & weak_stray] = 0.0
        leaf_score[stray_suppress & weak_stray] = 0.0

    # In Mordor (Gorgoroth, Udûn, Lithlad) und den Totensümpfen wachsen KEINE grünen Wälder!
    if mordor_half is not None:
        mordor_barren = mordor_half > 22
        pine_score[mordor_barren] = 0.0
        leaf_score[mordor_barren] = 0.0
        jung_score[mordor_barren] = 0.0
    if mordor_nurn_half is not None:
        nurn_mask = mordor_nurn_half > 35
        pine_score[nurn_mask] = 0.0
        leaf_score[nurn_mask] = 0.0
        jung_score[nurn_mask] = 0.0
    if dead_marsh_half is not None:
        dm_mask = dead_marsh_half > 128
        pine_score[dm_mask] = 0.0
        leaf_score[dm_mask] = 0.0

    def _pine_kind(x, y, v, r):
        hx, hy = int(x) // 2, int(y) // 2
        if snow_pine_zone[hy, hx]:
            return ("tree_pine_snow", int(r.integers(0, 10)))
        if fangorn_half is not None and fangorn_half[hy, hx] > 80:
            return ("tree_ancient", int(r.integers(0, 12)))
        if old_forest_half is not None and old_forest_half[hy, hx] > 80:
            return ("tree_ancient", int(r.integers(0, 12)))
        if mirk_half is not None and mirk_half[hy, hx] > 90:
            return ("tree_mirkwood", int(r.integers(0, 8)))
        return ("tree_pine", int(r.integers(0, 10)))

    def _leaf_kind(x, y, v, r):
        hx, hy = int(x) // 2, int(y) // 2
        if lorien_half is not None and lorien_half[hy, hx] > 80:
            return ("tree_mallorn", int(r.integers(0, 8)))
        if fangorn_half is not None and fangorn_half[hy, hx] > 80:
            return ("tree_ancient", int(r.integers(0, 12)))
        if old_forest_half is not None and old_forest_half[hy, hx] > 80:
            return ("tree_ancient", int(r.integers(0, 12)))
        if mirk_half is not None and mirk_half[hy, hx] > 90:
            return ("tree_mirkwood", int(r.integers(0, 8)))
        return ("tree_leaf", int(r.integers(0, 10)))

    def _pine_scale(x, y, v, r):
        hx, hy = int(x) // 2, int(y) // 2
        base = float(0.58 + 0.44 * min(1.0, v / 220.0) * r.uniform(0.82, 1.18))
        if fangorn_half is not None and fangorn_half[hy, hx] > 80:
            return float(base * r.uniform(1.08, 1.38))
        if old_forest_half is not None and old_forest_half[hy, hx] > 80:
            return float(base * r.uniform(0.56, 0.72))
        return base

    def _leaf_scale(x, y, v, r):
        hx, hy = int(x) // 2, int(y) // 2
        base = float(0.56 + 0.46 * min(1.0, v / 220.0) * r.uniform(0.82, 1.18))
        if fangorn_half is not None and fangorn_half[hy, hx] > 80:
            return float(base * r.uniform(1.10, 1.44))
        if old_forest_half is not None and old_forest_half[hy, hx] > 80:
            return float(base * r.uniform(0.56, 0.72))
        return base

    pines = _place_poisson_from_mask(
        pine_score,
        min_dist_1x=cfg["wald_nadel_min_abstand_1x"],
        threshold=82.0,
        rng=rng,
        max_count=34000,
        exclude_mask=no_tree,
        scale_fn=_pine_scale,
        kind_fn=_pine_kind,
    )
    leaves = _place_poisson_from_mask(
        leaf_score,
        min_dist_1x=cfg["wald_laub_min_abstand_1x"],
        threshold=88.0,
        rng=rng,
        max_count=46000,
        exclude_mask=no_tree,
        scale_fn=_leaf_scale,
        kind_fn=_leaf_kind,
    )
    # Zusätzliche mächtige Baumriesen im Fangorn-Kern für dichte, vielfältige Urwald-Staffelung
    fangorn_giants = []
    if fangorn_half is not None:
        fangorn_core = np.where(fangorn_half > 135, 220.0, 0.0).astype(np.float32)
        fangorn_giants = _place_poisson_from_mask(
            fangorn_core,
            min_dist_1x=14.5,
            threshold=120.0,
            rng=rng,
            max_count=360,
            exclude_mask=no_tree,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.95, 1.48)),
            kind_fn=lambda x, y, v, r: ("tree_ancient", int(r.integers(0, 12))),
        )
    # Dichter goldener Mallorn-Wald rund um Lothlórien / Caras Galadhon
    lorien_mallorns = []
    if cat_half is not None:
        mh_c, mw_c = cat_half.shape
        yy_l = (np.arange(mh_c, dtype=np.float32) * 2.0)[:, None]
        xx_l = (np.arange(mw_c, dtype=np.float32) * 2.0)[None, :]
        lor_core = (
            (cat_half == 5)
            & (mtn_score < 50.0)
            & (water_mask[::2, ::2] == 0)
            & (xx_l >= 3725.0) & (xx_l <= 3895.0)
            & (yy_l >= 1295.0) & (yy_l <= 1425.0)
        )
        lor_score = np.where(lor_core, 220.0, 0.0).astype(np.float32)
        lorien_mallorns = _place_poisson_from_mask(
            lor_score,
            min_dist_1x=8.5,
            threshold=120.0,
            rng=rng,
            max_count=440,
            exclude_mask=no_tree,
            scale_fn=lambda x, y, v, r: float(
                r.uniform(0.88, 1.28) if ((x - 3822.0) ** 2 + (y - 1338.0) ** 2 < 45.0 ** 2) else r.uniform(0.78, 1.16)
            ),
            kind_fn=lambda x, y, v, r: ("tree_mallorn", int(r.integers(0, 8))),
        )
    jungles = _place_poisson_from_mask(
        jung_score,
        min_dist_1x=cfg["wald_dschungel_min_abstand_1x"],
        threshold=78.0,
        rng=rng,
        max_count=26000,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(0.62 + 0.44 * min(1.0, v / 220.0) * r.uniform(0.84, 1.16)),
        kind_fn=lambda x, y, v, r: ("tree_jungle", int(r.integers(0, 8))),
    )

    # Spinnweben im dunklen Süd-/Zentral-Düsterwald (nur im Farb-Look!)
    spiderwebs = []
    if mode == "farbe" and spider_half is not None:
        spiderwebs = _place_poisson_from_mask(
            spider_half.astype(np.float32),
            min_dist_1x=28.0,
            threshold=110.0,
            rng=rng,
            max_count=600,
            exclude_mask=no_tree,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.75, 1.22)),
            kind_fn=lambda x, y, v, r: ("spiderweb", int(r.integers(0, 4))),
        )

    # 4. Sümpfe & Wüstendünen
    marshes = _place_poisson_from_mask(
        densities["sumpf"].astype(np.float32),
        min_dist_1x=cfg["sumpf_min_abstand_1x"],
        threshold=52.0,
        rng=rng,
        max_count=8000,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(0.75 + 0.35 * r.uniform(0.85, 1.15)),
        kind_fn=lambda x, y, v, r: ("marsh", int(r.integers(0, 6))),
    )
    dunes = _place_poisson_from_mask(
        densities["wueste"].astype(np.float32),
        min_dist_1x=cfg["wueste_min_abstand_1x"],
        threshold=105.0,
        rng=rng,
        max_count=10000,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(0.75 + 0.45 * r.uniform(0.85, 1.15)),
        kind_fn=lambda x, y, v, r: ("dune", int(r.integers(0, 6))),
    )

    # 5. Dreistufige Siedlungs- & Detail-Hierarchie (Paket B.1 + Nutzer-Feedback):
    #    - Stufe 0–2 (Übersicht): nur große Städte/Festungen (über CityIcons zur Laufzeit)
    #    - Tier 1 (ab Stufe 3, Regionen-Zoom): nur größere bewohnte Orte (Burgen/Städte, weit entzerrt) + Haupt-Ackerland
    #    - Tier 2 (nur Stufe 4, Höchstzoom): kleine Dörfer/Weiler (restliche bewohnte Holdings), feine Felder, Büsche, Gras, Felsen
    #    Unbewohnte Slots (`none`, `wastelands_holding`) werden NICHT mehr als Dörfer eingezeichnet.
    villages_major = []
    villages_minor = []
    besiedlung_cfg = biome_masks.get("besiedlung_cfg", {}) if biome_masks else {}
    hobbit_keys = set(besiedlung_cfg.get("hobbit_keys", ["d_shire", "c_buckland", "d_nan_turath"]))
    stufen_meta = besiedlung_cfg.get("stufen", {})
    default_stufe = besiedlung_cfg.get("default_stufe", "duenn")
    default_rang = int(stufen_meta.get(default_stufe, {}).get("rang", 2))
    zuordnung = besiedlung_cfg.get("zuordnung", {})
    z_c = zuordnung.get("counties", {})
    z_d = zuordnung.get("duchies", {})
    z_k = zuordnung.get("kingdoms", {})
    z_e = zuordnung.get("empires", {})

    def _prov_rang(pinfo):
        if not isinstance(pinfo, dict):
            return default_rang
        st_key = (
            z_c.get(pinfo.get("c", ""))
            or z_d.get(pinfo.get("d", ""))
            or z_k.get(pinfo.get("k", ""))
            or z_e.get(pinfo.get("e", ""))
            or default_stufe
        )
        return int(stufen_meta.get(st_key, {}).get("rang", default_rang))

    if buildings:
        try:
            from city_icons import CITIES as _CURATED_CITIES
            major_xy = [(float(c["x"]), float(c["y"])) for c in _CURATED_CITIES]
        except Exception:
            major_xy = []
        provs = provinces or {}
        # Paket F.1: Kirchen (`church_holding`) und Stammes-Rauschen (`tribal_holding`) entfallen komplett!
        major_holdings = {"city_holding", "castle_holding", "elven_holding", "dwarven_holding"}

        def _too_close(grid, bx, by, cell):
            gx_v, gy_v = int(bx // cell), int(by // cell)
            c2 = cell * cell
            for ny in range(gy_v - 1, gy_v + 2):
                for nx in range(gx_v - 1, gx_v + 2):
                    for ox_v, oy_v in grid.get((nx, ny), ()):
                        if (bx - ox_v) ** 2 + (by - oy_v) ** 2 < c2:
                            return True
            return False

        candidates = []
        for bid in sorted(buildings.keys(), key=lambda s: int(s) if str(s).isdigit() else 0):
            pinfo = provs.get(str(bid))
            holding = pinfo.get("holding") if isinstance(pinfo, dict) else None
            if provs and holding not in major_holdings:
                continue
            ptier = _prov_rang(pinfo)
            if ptier <= 1:
                continue
            bx, by = buildings[bid]
            ix, iy = int(round(bx)), int(round(by))
            if ix < 8 or ix >= w - 8 or iy < 8 or iy >= h - 8:
                continue
            if no_tree[iy, ix]:
                continue
            hx, hy = ix // 2, iy // 2
            if mordor_half is not None and mordor_half[hy, hx] > 95:
                continue
            if densities["wueste"][hy, hx] > 180 or densities["sumpf"][hy, hx] > 150:
                continue
            if any((bx - mx) ** 2 + (by - my) ** 2 < 24.0 ** 2 for mx, my in major_xy):
                continue
            prio = (0 if ptier == 3 else 10) + (0 if holding == "city_holding" else 1)
            # Kulturspezifischer Dorf-Stil nach CK3-Region; `village_shire` strikt auf Hobbit-Lande begrenzt
            vkind = "village"
            if isinstance(pinfo, dict):
                pe, pk, pd, pc = pinfo.get("e", ""), pinfo.get("k", ""), pinfo.get("d", ""), pinfo.get("c", "")
                if pd in hobbit_keys or pc in hobbit_keys:
                    vkind = "village_shire"
                elif pe in ("e_calenardhon", "e_rhovanion", "e_anduin_vale") or pk in ("k_rohan", "k_dale"):
                    vkind = "village_rohan"
                elif pe in ("e_gondor", "e_arnor"):
                    vkind = "village_gondor"
                elif pe in ("e_rhun", "e_khand"):
                    vkind = "village_rhun"
                elif pe in ("e_haradwaith", "e_umbar", "e_dune_sea", "e_bellakar", "e_thani_hazad",
                            "e_bozisha_miraz", "e_harshandatt", "e_mumakan", "e_khy", "e_sirayn",
                            "e_shayn", "e_usakan"):
                    vkind = "village_harad"
            candidates.append((prio, float(bx), float(by), ptier, vkind))
        candidates.sort(key=lambda t: t[0])

        # Paket F.1: Dicht besiedelte Kernlande (ptier == 3) enger, dünn besiedelte Reiche (ptier == 2) lockerer
        grid_major = {}
        grid_all = {}
        for _, bx, by, ptier, vkind in candidates:
            cell_major = 46.0 if ptier == 3 else 104.0
            cell_minor = 24.0 if ptier == 3 else 58.0
            if not _too_close(grid_major, bx, by, cell_major) and not _too_close(grid_all, bx, by, cell_minor):
                grid_major.setdefault((int(bx // cell_major), int(by // cell_major)), []).append((bx, by))
                grid_all.setdefault((int(bx // cell_minor), int(by // cell_minor)), []).append((bx, by))
                sc_v = float(rng.uniform(0.86, 1.12))
                villages_major.append((bx, by, sc_v, vkind, int(rng.integers(0, 6))))
            elif not _too_close(grid_all, bx, by, cell_minor):
                grid_all.setdefault((int(bx // cell_minor), int(by // cell_minor)), []).append((bx, by))
                sc_v = float(rng.uniform(0.70, 0.94))
                villages_minor.append((bx, by, sc_v, vkind, int(rng.integers(0, 6))))

    # Paket F.2: Globale generische Feldmuster (`field_patch`) entfernt; nur kuratierte
    # Kulturland-Polygone aus kulturland.json erhalten leichte flächige Terrain-Lasur + Vektor-Mikrodetails.
    fields_major = []
    fields_minor = []

    # Büsche an Waldrändern & Hügeln -> Tier 2 (nur Stufe 4), NICHT in Mordor, Schneezonen oder Wüsten!
    snow_no_veg = (
        above_treeline
        | snow_pine_zone
        | (y_1x_w < forod_snow_y)
        | (densities["schnee"] > 28)
    )
    desert_no_bush = densities["wueste"] > 45

    forest_any = np.maximum(raw_leaf, raw_pine)
    bush_score = np.where((forest_any > 22.0) & (forest_any < 135.0), 110.0, 0.0).astype(np.float32)
    bush_score = np.maximum(bush_score, np.where(densities["huegel"] > 70, 80.0, 0.0).astype(np.float32))
    bush_score[snow_no_veg] = 0.0
    bush_score[desert_no_bush] = 0.0
    if mordor_half is not None:
        bush_score[mordor_half > 22] = 0.0
    if mordor_nurn_half is not None:
        bush_score[mordor_nurn_half > 35] = 0.0
    if dead_marsh_half is not None:
        bush_score[dead_marsh_half > 128] = 0.0
    bushes = _place_poisson_from_mask(
        bush_score,
        min_dist_1x=32.0,
        threshold=78.0,
        rng=rng,
        max_count=9500,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(r.uniform(0.72, 1.12)),
        kind_fn=lambda x, y, v, r: ("bush", int(r.integers(0, 6))),
    )

    # Grasbüschel auf offenen Ebenen & Steppen -> Tier 2 (nur Stufe 4), NICHT in Mordor oder Schnee!
    open_plains = (
        (water_mask[::2, ::2] == 0)
        & (forest_any < 40.0)
        & (mtn_score < 40.0)
        & (densities["wueste"] < 70)
        & (~snow_no_veg)
    )
    grass_score = np.where(open_plains, 90.0 * value_noise(gx, gy, 20.0, 9103), 0.0).astype(np.float32)
    if mordor_half is not None:
        grass_score[mordor_half > 22] = 0.0
    if mordor_nurn_half is not None:
        grass_score[mordor_nurn_half > 35] = 0.0
    grasses = _place_poisson_from_mask(
        grass_score,
        min_dist_1x=38.0,
        threshold=56.0,
        rng=rng,
        max_count=8000,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(r.uniform(0.75, 1.14)),
        kind_fn=lambda x, y, v, r: ("grass", int(r.integers(0, 6))),
    )

    # 6. Mordor-Ödland-Details (Gorgoroth, Udûn, Lithlad): Aschegruben, vulkanische Bodenrisse,
    #    Ork-Heerlager & verdorrte Stümpfe statt grüner Vegetation!
    mordor_pits = []
    mordor_cracks = []
    orc_camps = []
    dead_trees = []
    if mordor_half is not None:
        mordor_flat = (mordor_half > 95) & (water_mask[::2, ::2] == 0) & (mtn_score < 62.0)
        # Schutzradius direkt um Schicksalsberg & Barad-dûr, damit Wahrzeichen klar frei bleiben
        md_y = np.arange(mh, dtype=np.float32)[:, None] * 2.0
        md_x = np.arange(mw, dtype=np.float32)[None, :] * 2.0
        clear_landmarks = (
            ((md_x - 4309.0) ** 2 + (md_y - 1822.0) ** 2 > 34.0 ** 2)
            & ((md_x - 4342.2) ** 2 + (md_y - 1801.4) ** 2 > 26.0 ** 2)
        )
        mordor_zone = mordor_flat & clear_landmarks
        pit_score = np.where(mordor_zone, 165.0 * (0.45 + 0.55 * value_noise(gx, gy, 18.0, 9211)), 0.0).astype(np.float32)
        mordor_pits = _place_poisson_from_mask(
            pit_score,
            min_dist_1x=28.0,
            threshold=95.0,
            rng=rng,
            max_count=320,
            exclude_mask=no_tree,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.72, 1.18)),
            kind_fn=lambda x, y, v, r: ("mordor_pit", int(r.integers(0, 6))),
        )
        crack_score = np.where(mordor_zone, 160.0 * (0.40 + 0.60 * value_noise(gx, gy, 22.0, 9227)), 0.0).astype(np.float32)
        mordor_cracks = _place_poisson_from_mask(
            crack_score,
            min_dist_1x=32.0,
            threshold=96.0,
            rng=rng,
            max_count=260,
            exclude_mask=no_tree,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.75, 1.20)),
            kind_fn=lambda x, y, v, r: ("mordor_crack", int(r.integers(0, 6))),
        )
        # Ork-Zeltlager v. a. auf der Ebene von Gorgoroth, in Udûn und längs der Heeresstraßen
        gorg_focus = (md_x >= 4195.0) & (md_x <= 4520.0) & (md_y >= 1705.0) & (md_y <= 1985.0)
        camp_score = np.where(
            mordor_zone & gorg_focus,
            175.0 * (0.35 + 0.65 * value_noise(gx, gy, 16.0, 9241)),
            np.where(mordor_zone, 110.0 * value_noise(gx, gy, 20.0, 9241), 0.0),
        ).astype(np.float32)
        orc_camps = _place_poisson_from_mask(
            camp_score,
            min_dist_1x=34.0,
            threshold=102.0,
            rng=rng,
            max_count=125,
            exclude_mask=no_tree,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.78, 1.12)),
            kind_fn=lambda x, y, v, r: ("orc_camp", int(r.integers(0, 6))),
        )
        # Verdorrte, verkohlte Baumstümpfe an Mordors Rändern, Núrn und den Totensümpfen
        dead_zone = mordor_zone.copy()
        if mordor_nurn_half is not None:
            dead_zone |= ((mordor_nurn_half > 80) & (water_mask[::2, ::2] == 0) & (mtn_score < 60.0))
        if dead_marsh_half is not None:
            dead_zone |= ((dead_marsh_half > 128) & (water_mask[::2, ::2] == 0))
        dead_score = np.where(dead_zone, 145.0 * value_noise(gx, gy, 19.0, 9257), 0.0).astype(np.float32)
        dead_trees = _place_poisson_from_mask(
            dead_score,
            min_dist_1x=28.0,
            threshold=86.0,
            rng=rng,
            max_count=340,
            exclude_mask=no_tree,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.76, 1.16)),
            kind_fn=lambda x, y, v, r: ("dead_tree", int(r.integers(0, 6))),
        )

    # 7. Totensümpfe (Dead Marshes): versunkene Gefallene, gebrochene Waffen/Schilde & Irrlichter
    marsh_fallen_major = []
    marsh_fallen_detail = []
    if dead_marsh_half is not None:
        dm_land = (dead_marsh_half > 128) & (water_mask[::2, ::2] == 0)
        dm_score = np.where(dm_land, 210.0, 0.0).astype(np.float32)
        marsh_fallen_major = _place_poisson_from_mask(
            dm_score,
            min_dist_1x=16.5,
            threshold=100.0,
            rng=rng,
            max_count=160,
            exclude_mask=water_pad,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.84, 1.18)),
            kind_fn=lambda x, y, v, r: ("marsh_fallen", int(r.integers(0, 8))),
        )
        marsh_fallen_detail = _place_poisson_from_mask(
            dm_score,
            min_dist_1x=11.0,
            threshold=100.0,
            rng=rng,
            max_count=220,
            exclude_mask=water_pad,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.68, 0.96)),
            kind_fn=lambda x, y, v, r: ("marsh_fallen", int(r.integers(0, 8))),
        )

    # Felsbrocken an Gebirgsrändern & in den Emyn Muil -> Tier 2 (nur Stufe 4)
    rock_score = np.where((mtn_score > 30.0) & (mtn_score < 115.0), 105.0, 0.0).astype(np.float32)
    if emyn_half is not None:
        rock_score = np.maximum(rock_score, np.where((emyn_half > 128) & (water_mask[::2, ::2] == 0), 112.0, 0.0).astype(np.float32))
    rocks = _place_poisson_from_mask(
        rock_score,
        min_dist_1x=22.0,
        threshold=70.0,
        rng=rng,
        max_count=14000,
        exclude_mask=water_pad | vig_clear_1x,
        scale_fn=lambda x, y, v, r: float(r.uniform(0.70, 1.18)),
        kind_fn=lambda x, y, v, r: ("rock", int(r.integers(0, 6))),
    )

    # 8. Paket F.1: Ruinen, Hügelgräber & Angmar-Spitzen NUR an benannten Stätten aus besiedlung.json
    #    (kein Streuteppich mehr über Minhiriath/Eriador/Eregion); Elben-Türme an den Anfurten,
    #    Weinberge, Harad-Oasen/Mesas und Packeis bleiben gezielt erhalten.
    named_ruin_syms_t0 = []
    named_ruin_syms_t1 = []
    elven_spires = []
    vineyards = []
    oases = []
    desert_mesas = []
    ice_floes = []

    if biome_masks is not None:
        land_half = (water_mask[::2, ::2] == 0) & (mtn_score < 58.0)
        y_h = (np.arange(mh, dtype=np.float32) * 2.0)[:, None]
        x_h = (np.arange(mw, dtype=np.float32) * 2.0)[None, :]
        for site in besiedlung_cfg.get("named_ruin_sites", []):
            sx_s = float(site["x"])
            sy_s = float(site["y"])
            rad_s = float(site["radius"])
            skind = str(site["kind"])
            smax = int(site.get("max_count", 6))
            sdist = float(site.get("min_dist", 16.0))
            stier = int(site.get("tier", 1))
            site_mask = (((x_h - sx_s) ** 2 + (y_h - sy_s) ** 2) < rad_s * rad_s) & land_half
            sc_site = np.where(site_mask, 215.0 * (0.55 + 0.45 * value_noise(gx, gy, 18.0, 9301 + int(sx_s))), 0.0).astype(np.float32)
            placed_site = _place_poisson_from_mask(
                sc_site, min_dist_1x=sdist, threshold=100.0, rng=rng, max_count=smax,
                exclude_mask=water_pad | vig_clear_1x,
                scale_fn=lambda x, y, v, r: float(r.uniform(0.92, 1.24)),
                kind_fn=lambda x, y, v, r, k=skind: (k, int(r.integers(0, 6))),
            )
            if stier == 0:
                named_ruin_syms_t0.extend(placed_site)
            else:
                named_ruin_syms_t1.extend(placed_site)

        # Graue Anfurten (Mithlond) & Golf von Lhûn (Forlond / Harlond): weiße Elbenstadt-Türme entlang der Küste
        havens_zone = (
            (((x_h - 2726.0) ** 2 + (y_h - 1025.0) ** 2) < 42.0 ** 2)
            | (((x_h - 2455.0) ** 2 + (y_h - 1025.0) ** 2) < 30.0 ** 2)
            | (((x_h - 2560.0) ** 2 + (y_h - 1068.0) ** 2) < 28.0 ** 2)
        )
        sc_hs = np.where(havens_zone & land_half, 210.0, 0.0).astype(np.float32)
        elven_spires = _place_poisson_from_mask(
            sc_hs, min_dist_1x=15.0, threshold=100.0, rng=rng, max_count=26, exclude_mask=water_pad,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.82, 1.18)),
            kind_fn=lambda x, y, v, r: ("elven_spire", int(r.integers(0, 6))),
        )
        dorw_h = biome_masks.get("dorwinion")
        gond_h = biome_masks.get("gondor")
        # Paket F.2: Weinberge & Obsthaine strikt auf kuratiertes Kulturland (Lossarnach/Lebennin + Dorwinion)
        vine_mask = np.zeros_like(land_half)
        if dorw_h is not None:
            vine_mask |= (dorw_h > 128)
        if gond_h is not None:
            los_leb = (
                ((x_h >= 4030.0) & (x_h <= 4108.0) & (y_h >= 1900.0) & (y_h <= 1966.0))
                | ((x_h >= 3905.0) & (x_h <= 4036.0) & (y_h >= 1968.0) & (y_h <= 2040.0))
            )
            vine_mask |= ((gond_h > 128) & los_leb)
        sc_v = np.where(vine_mask & land_half & (forest_any < 55.0), 165.0 * value_noise(gx, gy, 18.0, 9343), 0.0).astype(np.float32)
        vineyards = _place_poisson_from_mask(
            sc_v, min_dist_1x=26.0, threshold=82.0, rng=rng, max_count=85, exclude_mask=no_tree,
            scale_fn=lambda x, y, v, r: float(r.uniform(0.85, 1.15)),
            kind_fn=lambda x, y, v, r: ("vineyard", int(r.integers(0, 6))),
        )
        harad_h = biome_masks.get("harad_desert")
        if harad_h is not None:
            desert_flat = (harad_h > 128) & land_half & (densities["wueste"] > 45)
            sc_o = np.where(desert_flat, 165.0 * value_noise(gx, gy, 32.0, 9349), 0.0).astype(np.float32)
            oases = _place_poisson_from_mask(
                sc_o, min_dist_1x=110.0, threshold=98.0, rng=rng, max_count=95, exclude_mask=no_tree,
                scale_fn=lambda x, y, v, r: float(r.uniform(0.84, 1.18)),
                kind_fn=lambda x, y, v, r: ("oasis", int(r.integers(0, 6))),
            )
            sc_m = np.where(desert_flat, 160.0 * value_noise(gx, gy, 26.0, 9371), 0.0).astype(np.float32)
            desert_mesas = _place_poisson_from_mask(
                sc_m, min_dist_1x=66.0, threshold=94.0, rng=rng, max_count=180, exclude_mask=no_tree,
                scale_fn=lambda x, y, v, r: float(r.uniform(0.82, 1.24)),
                kind_fn=lambda x, y, v, r: ("desert_mesa", int(r.integers(0, 6))),
            )

    # Nördliches Eismeer (Eisbucht von Forochel + gesamtes Nordmeer & Forodwaith-Buchten y < 760): großflächige Packeis-Schollen
    north_sea = np.zeros((mh, mw), dtype=np.float32)
    y_1x_grid = (np.arange(mh, dtype=np.float32) * 2.0)[:, None]
    x_1x_grid = (np.arange(mw, dtype=np.float32) * 2.0)[None, :]
    # Auch vereiste Buchten in Forodwaith (wm == 2) einschließen, nicht nur offenes Meer (wm == 1)!
    is_polar_water = (water_mask[::2, ::2] == 1) | ((water_mask[::2, ::2] == 2) & (y_1x_grid < 620.0))
    polar_band = np.clip((740.0 - y_1x_grid) / 360.0, 0.0, 1.0)
    forochel_boost = ((x_1x_grid >= 2650.0) & (x_1x_grid <= 3320.0) & (y_1x_grid <= 680.0)).astype(np.float32) * 0.65
    ice_noise = 0.45 + 0.55 * value_noise(gx, gy, 24.0, 9419)
    north_sea = np.where(
        is_polar_water & (y_1x_grid < 760.0),
        220.0 * np.clip(polar_band + forochel_boost, 0.0, 1.0) * ice_noise,
        0.0,
    ).astype(np.float32)
    ice_floes = _place_poisson_from_mask(
        north_sea, min_dist_1x=32.0, threshold=74.0, rng=rng, max_count=420, exclude_mask=None,
        scale_fn=lambda x, y, v, r: float(r.uniform(0.78, 1.38) * (1.15 if y < 440 else 0.95)),
        kind_fn=lambda x, y, v, r: ("ice_floe", int(r.integers(0, 6))),
    )

    # Alle Symbole mit detail_tier kennzeichnen: 0 = alle Stufen, 1 = Stufe 3–4, 2 = nur Stufe 4
    all_syms = []
    for lst, tier in (
        (dunes, 0), (marshes, 0), (marsh_fallen_major, 0), (hills, 0), (emyn_hills, 0), (emyn_crags, 0),
        (named_ruin_syms_t0, 0), (elven_spires, 0),
        (mordor_cracks, 0), (mordor_pits, 0), (orc_camps, 0),
        (oases, 0), (desert_mesas, 0), (ice_floes, 0),
        (leaves, 0), (pines, 0), (jungles, 0), (fangorn_giants, 0), (lorien_mallorns, 0),
        (med_mtns, 0), (big_mtns, 0), (special_mtns, 0), (spiderwebs, 0),
        (tier1_landmarks, 1),
        (fields_major, 1), (villages_major, 1), (marsh_fallen_detail, 1), (dead_trees, 1),
        (named_ruin_syms_t1, 1), (vineyards, 1),
        (tier2_landmarks, 2),
        (fields_minor, 2), (villages_minor, 2),
        (grasses, 2), (bushes, 2), (rocks, 2),
    ):
        for s in lst:
            all_syms.append((s[0], s[1], s[2], s[3], s[4], tier))

    # Bauplatz von Barad-dûr räumen (erst hier, damit der Zufallslauf aller übrigen Symbole gleich bleibt).
    # Die Berge dahinter bleiben stehen: das ist der Ausläufer der Ered Lithui, an dessen Ende der Turm steht.
    def _on_barad_dur(s):
        dx, dy = abs(s[0] - 4380.0), s[1] - 1802.0
        if s[3].startswith("mtn_"):
            return dx < 34.0 and -8.0 < dy < 40.0
        return dx < 32.0 and -38.0 < dy < 24.0
    all_syms = [s for s in all_syms if not _on_barad_dur(s)]

    layer_rank = _SYMBOL_LAYER_RANK
    all_syms.sort(key=lambda s: (layer_rank[s[3]], s[1]))

    buckets = defaultdict(list)
    bsize = 256
    for s in all_syms:
        bx = int(s[0] // bsize)
        by = int(s[1] // bsize)
        buckets[(bx, by)].append(s)

    counts = defaultdict(int)
    for s in all_syms:
        counts[s[3]] += 1
    print("  [Symbole]", dict(counts), f"-> gesamt {len(all_syms):,}", flush=True)
    if mode == "papier":
        export_symbol_stats(all_syms)
    return dict(buckets), bsize


# --------------------------------------------------------------------------- Beschriftungen (mit Halo & Rotation)
def _render_label_sprite(label_info, font_path, scale, farben):
    """Rendert ein einzelnes Label als RGBA-Sprite in Zielauflösung (mit Tracking, Halo, Rotation)."""
    text = label_info["text"]
    size_px = max(12, int(round(label_info["size"] * scale)))
    tracking = int(round(label_info.get("tracking", 0) * scale))
    angle = float(label_info.get("angle", 0))
    typ = label_info.get("typ", "region")

    font = ImageFont.truetype(font_path, size_px)

    if typ == "meer":
        fg = tuple(farben["tinte_wasser"]) + (242,)
        halo = tuple(farben["meer_tief"]) + (215,)
    elif typ == "reich":
        fg = tuple(farben["tinte"]) + (236,)
        halo = tuple(farben["pergament_hell"]) + (225,)
    elif typ in ("gebirge", "wald"):
        fg = tuple(farben["tinte"]) + (238,)
        halo = tuple(farben["pergament_hell"]) + (242,)
    else:
        fg = tuple(farben["tinte"]) + (232,)
        halo = tuple(farben["pergament_hell"]) + (225,)

    # Zeichenbreiten bei Tracking bestimmen
    chars = list(text)
    if tracking > 0 and len(chars) > 1:
        advances = [font.getlength(c) for c in chars]
        tw = int(math.ceil(sum(advances) + tracking * (len(chars) - 1)))
    else:
        advances = None
        bbox = font.getbbox(text)
        tw = bbox[2] - bbox[0]
    ascent, descent = font.getmetrics()
    th = ascent + descent

    pad = max(16, size_px // 2)
    img = Image.new("RGBA", (tw + pad * 2, th + pad * 2), (0, 0, 0, 0))
    halo_img = Image.new("RGBA", img.size, (0, 0, 0, 0))
    dh = ImageDraw.Draw(halo_img)
    dt = ImageDraw.Draw(img)

    def draw_str(drawer, fill_col, ox=0, oy=0):
        if advances is None:
            drawer.text((pad + ox, pad + oy), text, font=font, fill=fill_col)
        else:
            cx = float(pad + ox)
            for ch, adv in zip(chars, advances):
                drawer.text((cx, pad + oy), ch, font=font, fill=fill_col)
                cx += adv + tracking

    # Kräftiger weicher Pergament-Halo für 100% Lesbarkeit über Gebirgen/Wäldern/Wellen
    r_halo = max(3, int(size_px * (0.12 if typ in ("gebirge", "wald") else 0.09)))
    for ang in range(0, 360, 30):
        dx = math.cos(math.radians(ang)) * r_halo
        dy = math.sin(math.radians(ang)) * r_halo
        draw_str(dh, halo, dx, dy)
    draw_str(dh, halo, 0, 0)
    halo_img = halo_img.filter(ImageFilter.GaussianBlur(radius=max(1.8, r_halo * 0.65)))
    draw_str(dt, fg, 0, 0)
    combined = Image.alpha_composite(halo_img, img)

    if abs(angle) > 0.2:
        # PIL rotate dreht gegen den Uhrzeigersinn; negatives angle -> abfallend nach rechts
        combined = combined.rotate(-angle, resample=Image.Resampling.BICUBIC, expand=True)

    return combined


# --------------------------------------------------------------------------- Chunk-Renderer
def _render_base_2x(x0_2x, y0_2x, w_2x, h_2x):
    """
    Rendert die Basis-Ebenen (Pergament, Geländelasuren, Relief, Wasser, Küsten,
    Wellen) in 2x-Zielkoordinaten (x0_2x..x0_2x+w_2x) als PIL-RGB-Bild.
    """
    stil = _G["stil"]
    farben = stil["farben"]
    scale = stil["scale"]
    water_mask = _G["water_mask"]
    heightmap = _G["heightmap"]
    water_dist = _G["water_dist"]
    densities = _G["densities"]
    sym_buckets = _G["sym_buckets"]
    sym_bsize = _G["sym_bsize"]
    sym_bank = _G["sym_bank"]
    river_buckets = _G["river_buckets"]
    riv_bsize = _G["riv_bsize"]
    roads = _G["roads"]
    label_sprites = _G["label_sprites"]

    H1, W1 = water_mask.shape
    H2, W2 = H1 * scale, W1 * scale

    # 1x-Quellausschnitt (mit 2 px Rand, auf Datenbereich geklemmt)
    sx0 = max(0, x0_2x // scale - 2)
    sy0 = max(0, y0_2x // scale - 2)
    sx1 = min(W1, (x0_2x + w_2x + scale - 1) // scale + 2)
    sy1 = min(H1, (y0_2x + h_2x + scale - 1) // scale + 2)
    sw1, sh1 = sx1 - sx0, sy1 - sy0

    # Ziel-Mapping: exakte Subpixel-Koordinaten im 1x-Ausschnitt
    def upsample_1x(arr_1x, resample=Image.Resampling.BILINEAR):
        # Erst auf genau scale*(sw1, sh1) skalieren, dann auf (x0_2x..x0_2x+w_2x) zuschneiden
        pil = Image.fromarray(arr_1x).resize((sw1 * scale, sh1 * scale), resample)
        ox = x0_2x - sx0 * scale
        oy = y0_2x - sy0 * scale
        crop = pil.crop((ox, oy, ox + w_2x, oy + h_2x))
        return np.array(crop, dtype=np.float32)

    def upsample_half(arr_half):
        # arr_half hat Auflösung 4096x2816 (0.5x der Daten, 0.25x von 2x)
        hx0 = max(0, sx0 // 2 - 1)
        hy0 = max(0, sy0 // 2 - 1)
        hx1 = min(arr_half.shape[1], (sx1 + 1) // 2 + 2)
        hy1 = min(arr_half.shape[0], (sy1 + 1) // 2 + 2)
        sub = arr_half[hy0:hy1, hx0:hx1]
        pil = Image.fromarray(sub).resize(((hx1 - hx0) * 2 * scale, (hy1 - hy0) * 2 * scale), Image.Resampling.BILINEAR)
        ox = x0_2x - hx0 * 2 * scale
        oy = y0_2x - hy0 * 2 * scale
        return np.array(pil.crop((ox, oy, ox + w_2x, oy + h_2x)), dtype=np.float32)

    # 1. Prozedurales Pergament (nahtlos über Weltkoordinaten)
    rgb = make_parchment_chunk(
        x0_2x, y0_2x, w_2x, h_2x,
        stil["seed"],
        farben["pergament_hell"],
        farben["pergament_basis"],
        farben["pergament_fleck"],
    )

    # 2. Subtile Geländetönungen (Aquarell-Lasur auf Pergament bzw. satte Tolkien-Farben im Farb-Stil)
    for cname, wash in farben["gelaende_washes"].items():
        if cname not in densities:
            continue
        dens = upsample_half(densities[cname]) * (1.0 / 255.0)
        if dens.max() < 0.03:
            continue
        alpha = np.clip(dens * float(wash[3]), 0.0, 0.85)[:, :, None]
        wcol = np.array(wash[:3], dtype=np.float32)
        rgb = rgb * (1.0 - alpha) + wcol * alpha

    # 2b. Regionsspezifische Tolkien-Tönungen (Papier, Farbe & Kupferstich/Nacht)
    mode_str = _G.get("mode", "papier")
    biome_masks = _G.get("biome_masks")
    if biome_masks is not None:
        if mode_str == "farbe":
            region_washes = [
                ("shire",       (82.0,  164.0, 62.0),  0.66),
                ("rohan",       (184.0, 184.0, 108.0), 0.34),
                ("gondor",      (148.0, 172.0, 108.0), 0.32),
                ("fangorn_old", (34.0,  74.0,  38.0),  0.70),
                ("lothlorien",  (208.0, 172.0, 58.0),  0.66),
                ("mirkwood",    (22.0,  38.0,  30.0),  0.80),
                ("mordor_nurn", (82.0,  76.0,  58.0),  0.62),
                ("mordor_core", (48.0,  38.0,  38.0),  0.82),
                ("kulturland",  (178.0, 192.0, 106.0), 0.20),
            ]
        elif mode_str == "nacht":
            region_washes = [
                ("shire",       (48.0, 60.0, 42.0), 0.42),
                ("rohan",       (54.0, 50.0, 40.0), 0.28),
                ("gondor",      (44.0, 50.0, 48.0), 0.28),
                ("fangorn_old", (22.0, 36.0, 28.0), 0.62),
                ("lothlorien",  (82.0, 68.0, 36.0), 0.48),
                ("mirkwood",    (18.0, 26.0, 24.0), 0.72),
                ("mordor_nurn", (42.0, 36.0, 32.0), 0.56),
                ("mordor_core", (30.0, 20.0, 22.0), 0.78),
                ("kulturland",  (68.0, 74.0, 52.0), 0.14),
            ]
        else:
            # Im Papier-Look: zarte Aquarell-Lasuren für die großen Tolkien-Landschaften, Pergament-Ton bleibt tragend
            region_washes = [
                ("shire",       (168.0, 190.0, 138.0), 0.24),
                ("rohan",       (206.0, 198.0, 152.0), 0.14),
                ("gondor",      (188.0, 194.0, 162.0), 0.12),
                ("fangorn_old", (134.0, 156.0, 122.0), 0.26),
                ("lothlorien",  (222.0, 198.0, 118.0), 0.32),
                ("mirkwood",    (118.0, 132.0, 118.0), 0.30),
                ("mordor_nurn", (174.0, 158.0, 138.0), 0.24),
                ("mordor_core", (134.0, 116.0, 102.0), 0.44),
                ("kulturland",  (198.0, 188.0, 138.0), 0.16),
            ]
        for bname, bcol, bstr in region_washes:
            bm = biome_masks.get(bname)
            if bm is None:
                continue
            b_up = upsample_half(bm) * (1.0 / 255.0)
            if b_up.max() < 0.03:
                continue
            ba = np.clip(b_up * bstr, 0.0, 0.88)[:, :, None]
            rgb = rgb * (1.0 - ba) + np.array(bcol, dtype=np.float32) * ba

        # Durchgehende Schneedecke in ganz Forodwaith & Nord-Forochel (West & Ost, y < ~740)
        y1_col = (y0_2x + np.arange(h_2x, dtype=np.float32)) * (1.0 / scale)
        if y1_col.min() < 785.0:
            x1_row = (x0_2x + np.arange(w_2x, dtype=np.float32)) * (1.0 / scale)
            snow_edge_y = (
                726.0
                + 18.0 * np.sin(x1_row * 0.0041)
                + 11.0 * np.cos(x1_row * 0.0113 + 0.7)
                + 6.0 * np.sin(x1_row * 0.0265 - 0.4)
            )
            arctic_f = np.clip((snow_edge_y[None, :] - y1_col[:, None]) / 145.0, 0.0, 1.0) ** 0.85
            drift = 0.92 + 0.08 * np.sin(x1_row[None, :] * 0.019 + y1_col[:, None] * 0.031)
            arctic_f = np.clip(arctic_f * drift, 0.0, 1.0)
            if mode_str == "farbe":
                frost_col = np.array([238.0, 243.0, 247.0], dtype=np.float32)
                frost_str = 0.82
            elif mode_str == "nacht":
                frost_col = np.array([76.0, 90.0, 108.0], dtype=np.float32)
                frost_str = 0.68
            else:
                frost_col = np.array([246.0, 245.0, 240.0], dtype=np.float32)
                frost_str = 0.68
            fa = (arctic_f * frost_str)[:, :, None]
            rgb = rgb * (1.0 - fa) + frost_col * fa

        # Angmar düsterer absetzen (nach der Nord-Frost-Lasur, damit das Hexenreich kalt-dunkel bleibt!)
        ang_m = biome_masks.get("angmar_soft")
        if ang_m is not None:
            a_up = upsample_half(ang_m) * (1.0 / 255.0)
            if a_up.max() >= 0.03:
                if mode_str == "farbe":
                    ang_col = np.array([62.0, 68.0, 76.0], dtype=np.float32)
                    ang_str = 0.54
                elif mode_str == "nacht":
                    ang_col = np.array([30.0, 36.0, 46.0], dtype=np.float32)
                    ang_str = 0.54
                else:
                    ang_col = np.array([148.0, 142.0, 134.0], dtype=np.float32)
                    ang_str = 0.32
                aa = np.clip(a_up * ang_str, 0.0, 0.80)[:, :, None]
                rgb = rgb * (1.0 - aa) + ang_col * aa

        # Dezenter roter Vulkanglut-Schein auf dem Ascheboden um den Schicksalsberg (Farbe & Nacht)
        if mode_str in ("farbe", "nacht"):
            vx_2x, vy_2x = 4309.0 * scale, 1822.0 * scale
            if x0_2x - 140 <= vx_2x <= x0_2x + w_2x + 140 and y0_2x - 140 <= vy_2x <= y0_2x + h_2x + 140:
                yy = (y0_2x + np.arange(h_2x, dtype=np.float32))[:, None] - vy_2x
                xx = (x0_2x + np.arange(w_2x, dtype=np.float32))[None, :] - vx_2x
                glow_s = 0.22 if mode_str == "farbe" else 0.20
                glow_rgb = [218.0, 56.0, 26.0] if mode_str == "farbe" else [176.0, 56.0, 28.0]
                glow = np.exp(-(xx * xx + yy * yy) / (2.0 * 52.0 * 52.0)) * glow_s
                ga = glow[:, :, None]
                rgb = rgb * (1.0 - ga) + np.array(glow_rgb, dtype=np.float32) * ga

        # 2c. Vulkanisches Asche-Stippling in Gorgoroth & der Verwüstung Smaugs (alle 3 Stile)
        ash_mask = None
        mc_m = biome_masks.get("mordor_core")
        if mc_m is not None:
            mc_up = upsample_half(mc_m) * (1.0 / 255.0)
            if mc_up.max() > 0.25:
                ash_mask = np.clip((mc_up - 0.25) / 0.55, 0.0, 1.0)
        cx1_a, cx1_b = x0_2x / float(scale), (x0_2x + w_2x) / float(scale)
        cy1_a, cy1_b = y0_2x / float(scale), (y0_2x + h_2x) / float(scale)
        if cx1_b >= 4235.0 and cx1_a <= 4430.0 and cy1_b >= 765.0 and cy1_a <= 890.0:
            wx1 = (x0_2x + np.arange(w_2x, dtype=np.float32))[None, :] * (1.0 / scale)
            wy1 = (y0_2x + np.arange(h_2x, dtype=np.float32))[:, None] * (1.0 / scale)
            sm_r = np.hypot((wx1 - 4332.0) / 88.0, (wy1 - 826.0) / 52.0)
            sm_m = np.clip(1.0 - sm_r, 0.0, 1.0)
            ash_mask = sm_m if ash_mask is None else np.maximum(ash_mask, sm_m)
        if ash_mask is not None and ash_mask.max() > 0.05:
            px_i = (x0_2x + np.arange(w_2x, dtype=np.int64))[None, :]
            py_i = (y0_2x + np.arange(h_2x, dtype=np.int64))[:, None]
            sp_h = _hash2d(px_i, py_i, 7717)
            if mode_str == "nacht":
                ash_col, ash_a = (216.0, 208.0, 188.0), 0.48
            elif mode_str == "farbe":
                ash_col, ash_a = (178.0, 166.0, 152.0), 0.28
            else:
                ash_col, ash_a = (86.0, 74.0, 66.0), 0.34
            stip = (sp_h > 0.980).astype(np.float32) * ash_mask * ash_a
            sa = stip[:, :, None]
            rgb = rgb * (1.0 - sa) + np.array(ash_col, dtype=np.float32) * sa

    # 3. Sehr dezentes Relief (Hillshading aus heightmap)
    hm_sub = heightmap[sy0:sy1, sx0:sx1].astype(np.float32) * (1.0 / 65535.0)
    gy, gx = np.gradient(hm_sub)
    # Licht aus Nordwest (315 Grad)
    hill = np.clip(-(gx * 0.7 + gy * 0.7) * 18.0, -1.0, 1.0)
    hill_u8 = ((hill + 1.0) * 127.5).astype(np.uint8)
    hill_2x = (upsample_1x(hill_u8) - 127.5) * (1.0 / 127.5)
    relief_k = float(stil["relief"]["staerke"])
    rgb *= (1.0 + hill_2x * relief_k)[:, :, None]

    # 4. Wasserflächen (Meer, Seen, Große Flüsse) weich geglättet für knickfreie 2x-Küsten
    wm_sub = water_mask[sy0:sy1, sx0:sx1]
    is_water_u8 = (wm_sub > 0).astype(np.uint8) * 255
    water_soft = upsample_1x(is_water_u8) * (1.0 / 255.0)
    # Sanfter Smoothstep gegen Treppchen
    water_alpha = np.clip((water_soft - 0.30) / 0.40, 0.0, 1.0)

    if water_alpha.max() > 0.005:
        dist_2x = upsample_half(water_dist)  # Distanz in 1x-Pixeln
        # Küstennahes Meer etwas dunkler als offenes Meer
        near_t = np.exp(-dist_2x / 14.0)[:, :, None]
        c_deep = np.array(farben["meer_tief"], dtype=np.float32)
        c_coast = np.array(farben["meer_kueste"], dtype=np.float32)
        sea_col = c_deep * (1.0 - near_t) + c_coast * near_t
        if mode_str == "farbe":
            shallow_t = np.exp(-dist_2x / 5.2)[:, :, None]
            c_shallow = np.array([128.0, 180.0, 202.0], dtype=np.float32)
            sea_col = sea_col * (1.0 - 0.42 * shallow_t) + c_shallow * (0.42 * shallow_t)

        # Seen (2) & große Flüsse (3, z. B. Anduin, Gwathló, Lhûn) deutlich blauer einfärben
        is_inland_u8 = ((wm_sub == 2) | (wm_sub == 3)).astype(np.uint8) * 255
        inland_t = np.clip(upsample_1x(is_inland_u8) * (1.0 / 255.0), 0.0, 1.0)[:, :, None]
        c_riv = np.array(farben["fluss_gross"], dtype=np.float32)
        water_col = sea_col * (1.0 - inland_t) + c_riv * inland_t

        # Nördliches Eismeer (NACH inland_t, damit auch die vereisten Polarbuchten in Forodwaith
        # mit wm == 2 gletscher-hellblau statt knallblau werden!):
        y1_sea = (y0_2x + np.arange(h_2x, dtype=np.float32)) * (1.0 / scale)
        if y1_sea.min() < 980.0:
            north_t = (np.clip((960.0 - y1_sea) / 560.0, 0.0, 1.0) ** 1.15)[:, None, None]
            if mode_str == "farbe":
                ice_sea = np.array([180.0, 218.0, 236.0], dtype=np.float32)
                water_col = water_col * (1.0 - north_t * 0.78) + ice_sea * (north_t * 0.78)
            elif mode_str == "nacht":
                ice_sea = np.array([44.0, 64.0, 80.0], dtype=np.float32)
                water_col = water_col * (1.0 - north_t * 0.56) + ice_sea * (north_t * 0.56)
            else:
                ice_sea = np.array([202.0, 214.0, 218.0], dtype=np.float32)
                water_col = water_col * (1.0 - north_t * 0.48) + ice_sea * (north_t * 0.48)

        # Pergament-Flecken + antike Meeres-Marmorierung (Vorbild CK3 flatmap.dds!) durchs Wasser scheinen lassen
        ds_sea = 8
        sw_s = max(2, (w_2x + ds_sea - 1) // ds_sea + 1)
        sh_s = max(2, (h_2x + ds_sea - 1) // ds_sea + 1)
        gxs = (x0_2x + np.arange(sw_s, dtype=np.float32) * ds_sea)[None, :]
        gys = (y0_2x + np.arange(sh_s, dtype=np.float32) * ds_sea)[:, None]
        sea_mottle = (
            0.55 * value_noise(gxs, gys, 420.0, stil["seed"] + 409)
            + 0.30 * value_noise(gxs, gys, 165.0, stil["seed"] + 421)
            + 0.15 * value_noise(gxs, gys, 64.0, stil["seed"] + 433)
        )
        mottle_2x = np.array(
            Image.fromarray(np.clip(sea_mottle * 255.0, 0, 255).astype(np.uint8)).resize((w_2x, h_2x), Image.Resampling.BILINEAR),
            dtype=np.float32,
        ) * (1.0 / 255.0)
        # Sanfte antike See-Patina (offenes Meer leicht lebendig gewölkt, Flüsse klar)
        open_sea_f = np.clip(1.0 - inland_t[:, :, 0], 0.0, 1.0)
        patina = 1.0 + (mottle_2x - 0.50) * (0.14 if mode_str == "papier" else 0.12) * open_sea_f
        water_col = water_col * patina[:, :, None]

        w_mix = (0.86 + 0.10 * inland_t) if mode_str == "nacht" else (0.72 + 0.14 * inland_t)
        water_blend = water_col * w_mix + rgb * (1.0 - w_mix)
        wa = water_alpha[:, :, None]
        rgb = rgb * (1.0 - wa) + water_blend * wa

        # 5. Küstenschraffur: 6 konzentrische Küsten-Wellenlinien + feine gewellte Schraffur
        max_wdist = float(stil["kueste"]["wellen_max_dist_1x"])
        wave_zone = (water_alpha > 0.75) & (dist_2x > 1.8) & (dist_2x < max_wdist)
        if np.any(wave_zone):
            # Nur Seen und Meer (nicht sehr schmale Fluss-Polygone, wo dist < 3)
            wx = (x0_2x + np.arange(w_2x, dtype=np.float32))[None, :]
            wy = (y0_2x + np.arange(h_2x, dtype=np.float32))[:, None]
            # Leichte organische Wellen-Verbiegung (niederfrequent, 1/4 Auflösung -> schnell)
            ds = 4
            sw = max(2, (w_2x + ds - 1) // ds + 1)
            sh = max(2, (h_2x + ds - 1) // ds + 1)
            gx4 = (x0_2x + np.arange(sw, dtype=np.float32) * ds)[None, :]
            gy4 = (y0_2x + np.arange(sh, dtype=np.float32) * ds)[:, None]
            warp4 = value_noise(gx4, gy4, 34.0, stil["seed"] + 301) * 7.5
            brk4 = value_noise(gx4 * 0.32, gy4 * 1.35, 16.0, stil["seed"] + 317)
            warp = np.array(Image.fromarray((warp4 * 30.0).astype(np.uint8)).resize((w_2x, h_2x), Image.Resampling.BILINEAR), dtype=np.float32) * (1.0 / 30.0)
            brk = np.array(Image.fromarray((brk4 * 255.0).astype(np.uint8)).resize((w_2x, h_2x), Image.Resampling.BILINEAR), dtype=np.float32) * (1.0 / 255.0)

            spacing = float(stil["kueste"]["wellen_abstand_2x"])
            # Horizontale gewellte Federstriche (wie flatmap.dds!) + 6 konzentrische Küsten-Konturringe
            phase = ((wy + warp) / spacing) % 1.0
            line_h = np.exp(-((phase - 0.5) * 6.5) ** 2)
            # Unterbrechen je nach Abstand zur Küste (nah: dichter, fern: sanft auslaufend)
            falloff = np.clip(1.0 - (dist_2x - 1.5) / (max_wdist - 1.5), 0.0, 1.0) ** 1.15
            dash_mask = np.clip((brk - (0.28 + (1.0 - falloff) * 0.38)) * 5.2, 0.0, 1.0)
            rings = np.zeros_like(dist_2x)
            for r_dist, r_sharp, r_amp in (
                (2.6,  1.35, 0.78),
                (6.0,  1.18, 0.58),
                (10.2, 1.05, 0.42),
                (15.2, 0.94, 0.29),
                (21.0, 0.85, 0.19),
                (27.6, 0.78, 0.12),
            ):
                rings = np.maximum(rings, np.exp(-((dist_2x - r_dist) * r_sharp) ** 2) * r_amp)
            if mode_str == "nacht":
                hatch = np.clip(
                    np.maximum(line_h * dash_mask * falloff * 0.28, rings * (0.76 + 0.24 * brk)),
                    0.0, 0.82,
                )
            else:
                hatch = np.clip(
                    np.maximum(line_h * dash_mask * falloff * 0.72, rings * (0.58 + 0.42 * brk)),
                    0.0, 0.80,
                )
            hatch[~wave_zone] = 0.0

            wcol = np.array(farben["welle"], dtype=np.float32)
            ha = hatch[:, :, None]
            rgb = rgb * (1.0 - ha) + wcol * ha

        # 6. Gestochen scharfe Küstenlinie in Sepia-Tinte (exakt am 0.5-Übergang)
        coast_band = np.exp(-((water_soft - 0.50) * 6.8) ** 2)
        coast_band[water_soft < 0.05] = 0.0
        coast_band[water_soft > 0.95] = 0.0
        ink = np.array(farben["tinte"], dtype=np.float32)
        ca = np.clip(coast_band * 0.94, 0.0, 0.94)[:, :, None]
        rgb = rgb * (1.0 - ca) + ink * ca

    # Hinweis: Unterirdische Hallen (Moria, Erebor, Gundabad) werden NICHT in die
    # Grundkacheln gebacken, sondern erst in der Detail-Zoomstufe (>= 2.2x) bzw. bei
    # Regionsauswahl dynamisch & gestochen scharf in region_overlay.py eingeblendet!

    # Ab hier Zeichenoperationen in PIL (Vektor-Flüsse, Straßen, Symbole, Schrift)
    img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))

    # 7. Vorgebackene Tolkien-Meereskunst (Schiffe, Seeungeheuer, gravierte Windrose + Loxodromen)
    #    streng auf das offene Meer (water_alpha > 0.85) maskiert -> nie auf Land oder Inseln!
    ocean_art = _G.get("ocean_art")
    if ocean_art and water_alpha.max() > 0.5:
        ocean_mask_arr = None
        for ox_2x, oy_2x, sp, _kind in ocean_art:
            px = int(round(ox_2x - sp.width * 0.5 - x0_2x))
            py = int(round(oy_2x - sp.height * 0.5 - y0_2x))
            if px + sp.width <= 0 or py + sp.height <= 0 or px >= w_2x or py >= h_2x:
                continue
            # Sichtbares Teilrechteck zuschneiden und auf echtes Meer maskieren
            sx_a = max(0, -px)
            sy_a = max(0, -py)
            sx_b = min(sp.width, w_2x - px)
            sy_b = min(sp.height, h_2x - py)
            dx_a = max(0, px)
            dy_a = max(0, py)
            sub_sp = sp.crop((sx_a, sy_a, sx_b, sy_b))
            if ocean_mask_arr is None:
                ocean_mask_arr = np.clip((water_alpha - 0.65) / 0.30, 0.0, 1.0)
            w_sub = ocean_mask_arr[dy_a:dy_a + sub_sp.height, dx_a:dx_a + sub_sp.width]
            if w_sub.max() <= 0.01:
                continue
            sp_np = np.array(sub_sp, dtype=np.uint8)
            sp_np[:, :, 3] = np.clip(sp_np[:, :, 3].astype(np.float32) * w_sub, 0, 255).astype(np.uint8)
            masked_sp = Image.fromarray(sp_np)
            img.paste(masked_sp, (dx_a, dy_a), masked_sp)

    return img


def _paste_land_vignettes(img, x0_2x, y0_2x, w_2x, h_2x):
    """Fügt große Tolkien-Folio-Vignetten (Drachen im Nordosten des Erebor, Mûmakil in Harad
    & Mûmakan, Ostling-Wagenlager in Rhûn) NACH Flüssen & Geländesymbolen sauber auf Land ein,
    damit keine Bäume, Büsche oder Flüsse sie überlagern."""
    land_vignettes = _G.get("land_vignettes")
    if not land_vignettes:
        return
    scale = _G["stil"]["scale"]
    water_mask = _G["water_mask"]
    H1, W1 = water_mask.shape
    for vx_2x, vy_2x, sp, _vname in land_vignettes:
        px = int(round(vx_2x - sp.width * 0.5 - x0_2x))
        py = int(round(vy_2x - sp.height * 0.5 - y0_2x))
        if px + sp.width <= 0 or py + sp.height <= 0 or px >= w_2x or py >= h_2x:
            continue
        sx_a = max(0, -px)
        sy_a = max(0, -py)
        sx_b = min(sp.width, w_2x - px)
        sy_b = min(sp.height, h_2x - py)
        dx_a = max(0, px)
        dy_a = max(0, py)
        sub_sp = sp.crop((sx_a, sy_a, sx_b, sy_b))
        # Wasser-Ausschluss auf Basis der exakten 1x-water_mask
        xs_1 = np.clip((x0_2x + np.arange(dx_a, dx_a + sub_sp.width)) // scale, 0, W1 - 1)
        ys_1 = np.clip((y0_2x + np.arange(dy_a, dy_a + sub_sp.height)) // scale, 0, H1 - 1)
        on_land = (water_mask[ys_1[:, None], xs_1[None, :]] == 0).astype(np.float32)
        if on_land.max() <= 0.01:
            continue
        sp_np = np.array(sub_sp, dtype=np.uint8)
        sp_np[:, :, 3] = np.clip(sp_np[:, :, 3].astype(np.float32) * on_land, 0, 255).astype(np.uint8)
        masked_sp = Image.fromarray(sp_np)
        img.paste(masked_sp, (dx_a, dy_a), masked_sp)


def _collect_chunk_vectors(x0_2x, y0_2x, w_2x, h_2x):
    """Sammelt alle sichtbaren Fluss-Segmente und Symbole im Chunk einmalig."""
    stil = _G["stil"]
    scale = stil["scale"]
    river_buckets = _G["river_buckets"]
    riv_bsize = _G["riv_bsize"]
    sym_buckets = _G["sym_buckets"]
    sym_bsize = _G["sym_bsize"]

    rx0_b = max(0, (x0_2x // scale - 24) // riv_bsize)
    ry0_b = max(0, (y0_2x // scale - 24) // riv_bsize)
    rx1_b = ((x0_2x + w_2x) // scale + 24) // riv_bsize
    ry1_b = ((y0_2x + h_2x) // scale + 24) // riv_bsize
    seen_rivs = set()
    visible_segs = []
    for by in range(ry0_b, ry1_b + 1):
        for bx in range(rx0_b, rx1_b + 1):
            for ridx in river_buckets.get((bx, by), ()):
                if ridx in seen_rivs:
                    continue
                seen_rivs.add(ridx)
                r = _G["rivers"][ridx]
                pts = r["points"]
                ws = r["widths"]
                for i in range(len(pts) - 1):
                    p0, p1 = pts[i], pts[i + 1]
                    ax, ay = p0[0] * scale - x0_2x, p0[1] * scale - y0_2x
                    bxp, byp = p1[0] * scale - x0_2x, p1[1] * scale - y0_2x
                    if max(ax, bxp) < -16 or min(ax, bxp) > w_2x + 16 or max(ay, byp) < -16 or min(ay, byp) > h_2x + 16:
                        continue
                    rw = max(ws[i], ws[i + 1])
                    visible_segs.append((ax, ay, bxp, byp, rw))

    sbx0 = max(0, (x0_2x // scale - 90) // sym_bsize)
    sby0 = max(0, (y0_2x // scale - 90) // sym_bsize)
    sbx1 = ((x0_2x + w_2x) // scale + 90) // sym_bsize
    sby1 = ((y0_2x + h_2x) // scale + 90) // sym_bsize
    local_syms = []
    for by in range(sby0, sby1 + 1):
        for bx in range(sbx0, sbx1 + 1):
            lst = sym_buckets.get((bx, by))
            if lst:
                local_syms.extend(lst)
    local_syms.sort(key=lambda s: (_SYMBOL_LAYER_RANK[s[3]], s[1]))
    return visible_segs, local_syms


def _draw_rivers_roads(img, visible_segs, x0_2x, y0_2x, w_2x, h_2x, min_river_width=1):
    """Zeichnet Flüsse (>= min_river_width) und Straßen auf ein Chunk-Bild."""
    stil = _G["stil"]
    farben = stil["farben"]
    scale = stil["scale"]
    roads = _G["roads"]
    draw = ImageDraw.Draw(img, "RGBA")

    riv_bank = tuple(farben["fluss_linie"]) + (225,)
    riv_core = tuple(farben["fluss_kern"]) + (245,)
    mode_str = _G.get("mode", "papier")
    if mode_str == "nacht":
        riv_glint = (182, 200, 212, 145)
    elif mode_str == "farbe":
        riv_glint = (158, 198, 212, 165)
    else:
        riv_glint = (178, 198, 198, 130)

    segs = [s for s in visible_segs if s[4] >= min_river_width]
    for ax, ay, bxp, byp, rw in segs:
        lw_b = max(2, int(round(2.1 + rw * 0.85)))
        draw.line([(ax, ay), (bxp, byp)], fill=riv_bank, width=lw_b)
        if lw_b >= 4:
            r_j = lw_b * 0.45
            draw.ellipse([ax - r_j, ay - r_j, ax + r_j, ay + r_j], fill=riv_bank)
            draw.ellipse([bxp - r_j, byp - r_j, bxp + r_j, byp + r_j], fill=riv_bank)

    for ax, ay, bxp, byp, rw in segs:
        lw_c = max(1, int(round(1.2 + rw * 0.62)))
        draw.line([(ax, ay), (bxp, byp)], fill=riv_core, width=lw_c)
        if lw_c >= 3:
            r_j = lw_c * 0.44
            draw.ellipse([ax - r_j, ay - r_j, ax + r_j, ay + r_j], fill=riv_core)
            draw.ellipse([bxp - r_j, byp - r_j, bxp + r_j, byp + r_j], fill=riv_core)
        if rw >= 4 and lw_c >= 4:
            draw.line([(ax, ay), (bxp, byp)], fill=riv_glint, width=max(1, lw_c - 3))

    road_col = tuple(farben["strasse"]) + (212 if mode_str == "nacht" else 195,)
    for road in roads:
        pts = road["punkte"]
        step = 11.0 if road.get("typ") == "haupt" else 13.5
        dot_r = 1.8 if road.get("typ") == "haupt" else 1.4
        carry = 0.0
        for i in range(len(pts) - 1):
            ax, ay = pts[i][0] * scale - x0_2x, pts[i][1] * scale - y0_2x
            bxp, byp = pts[i + 1][0] * scale - x0_2x, pts[i + 1][1] * scale - y0_2x
            seg = math.hypot(bxp - ax, byp - ay)
            if seg < 1e-3:
                continue
            d = carry
            while d <= seg:
                t = d / seg
                px = ax + (bxp - ax) * t
                py = ay + (byp - ay) * t
                if -6 <= px <= w_2x + 6 and -6 <= py <= h_2x + 6:
                    draw.ellipse([px - dot_r, py - dot_r, px + dot_r, py + dot_r], fill=road_col)
                d += step
            carry = d - seg


def _paste_symbols(img, local_syms, x0_2x, y0_2x, w_2x, h_2x, scaled_cache, tier_filter):
    """Fügt Symbole mit `tier in tier_filter` auf das Chunk-Bild ein."""
    scale = _G["stil"]["scale"]
    sym_bank = _G["sym_bank"]
    for sx, sy, sc, kd, var, tier in local_syms:
        if tier not in tier_filter:
            continue
        cx = int(round(sx * scale - x0_2x))
        cy = int(round(sy * scale - y0_2x))
        if cx < -110 or cx > w_2x + 110 or cy < -110 or cy > h_2x + 110:
            continue
        sc_q = round(sc * 20) / 20.0
        ckey = (kd, var, sc_q)
        sp = scaled_cache.get(ckey)
        if sp is None:
            base = sym_bank[kd][var]
            nw = max(6, int(round(base.width * sc_q)))
            nh = max(6, int(round(base.height * sc_q)))
            sp = base if (nw == base.width and nh == base.height) else base.resize((nw, nh), Image.Resampling.BILINEAR)
            scaled_cache[ckey] = sp
        anchor_y = 0.50 if kd == "field_patch" else 0.78
        px = cx - sp.width // 2
        py = cy - int(sp.height * anchor_y)
        if px + sp.width <= 0 or py + sp.height <= 0 or px >= w_2x or py >= h_2x:
            continue
        img.paste(sp, (px, py), sp)


def render_region_2x(x0_2x, y0_2x, w_2x, h_2x, min_river_width=1, max_detail_tier=2):
    """Rendert einen Ausschnitt bei 2x-Auflösung mit wählbarer Fluss- und Detailstufe."""
    img = _render_base_2x(x0_2x, y0_2x, w_2x, h_2x)
    visible_segs, local_syms = _collect_chunk_vectors(x0_2x, y0_2x, w_2x, h_2x)
    _draw_rivers_roads(img, visible_segs, x0_2x, y0_2x, w_2x, h_2x, min_river_width=min_river_width)
    scaled_cache = {}
    _paste_symbols(img, local_syms, x0_2x, y0_2x, w_2x, h_2x, scaled_cache, set(range(max_detail_tier + 1)))
    _paste_land_vignettes(img, x0_2x, y0_2x, w_2x, h_2x)
    label_sprites = _G["label_sprites"]
    if label_sprites:
        for lx, ly, sp in label_sprites:
            px = lx - sp.width // 2 - x0_2x
            py = ly - sp.height // 2 - y0_2x
            if px + sp.width <= 0 or py + sp.height <= 0 or px >= w_2x or py >= h_2x:
                continue
            img.paste(sp, (px, py), sp)
    return img


# --------------------------------------------------------------------------- Worker für zoomstufen-adaptive Parallel-Kachelung (Paket B.1)
def _save_core_tiles(core, x0, y0, cw, ch, tile_sz, out_dir, bg_col):
    saved = 0
    tx_start = x0 // tile_sz
    ty_start = y0 // tile_sz
    tx_end = (x0 + cw + tile_sz - 1) // tile_sz
    ty_end = (y0 + ch + tile_sz - 1) // tile_sz
    for ty in range(ty_start, ty_end):
        for tx in range(tx_start, tx_end):
            lx = tx * tile_sz - x0
            ly = ty * tile_sz - y0
            tw = min(tile_sz, cw - lx)
            th = min(tile_sz, ch - ly)
            sub = core.crop((lx, ly, lx + tw, ly + th))
            if tw < tile_sz or th < tile_sz:
                padded = Image.new("RGB", (tile_sz, tile_sz), bg_col)
                padded.paste(sub, (0, 0))
                sub = padded
            sub.save(os.path.join(out_dir, f"{tx}_{ty}.png"), format="PNG", compress_level=3)
            saved += 1
    return saved


def _worker_chunk(task):
    """
    Rendert einen 2x-Chunk (Stufen 1..4 in einem gemeinsamen Basisdurchlauf, Paket B.1):
      - Stufe 1 (0–1): nur große Ströme (width >= 3), ruhige Grundsymbole (Tier 0)
      - Stufe 2:       mittlere + große Flüsse (width >= 2), Grundsymbole (Tier 0)
      - Stufe 3:       alle Flüsse (width >= 1), Grundsymbole + Dörfer & Felder (Tier 0–1)
      - Stufe 4:       alle Flüsse (width >= 1), volle Details inkl. Büsche/Gras/Felsen (Tier 0–2)
    """
    cx, cy, chunk_sz, margin, tile_sz, tmp_dir, full_w, full_h = task
    x0 = cx * chunk_sz
    y0 = cy * chunk_sz
    cw = min(chunk_sz, full_w - x0)
    ch = min(chunk_sz, full_h - y0)
    if cw <= 0 or ch <= 0:
        return (0, cx, cy, None, 0, 0)

    rx0 = max(0, x0 - margin)
    ry0 = max(0, y0 - margin)
    rx1 = min(full_w, x0 + cw + margin)
    ry1 = min(full_h, y0 + ch + margin)
    rw, rh = rx1 - rx0, ry1 - ry0
    ox, oy = x0 - rx0, y0 - ry0
    bg_col = tuple(_G["stil"]["farben"]["meer_tief"])

    # Basis (Pergament, Gelände, Relief, Küsten, Wellen) einmalig berechnen
    base_img = _render_base_2x(rx0, ry0, rw, rh)
    visible_segs, local_syms = _collect_chunk_vectors(rx0, ry0, rw, rh)
    scaled_cache = {}
    saved = 0

    # --- Stufe 1 (ruhige Übersicht: nur große Flüsse width >= 3, nur Grundsymbole Tier 0) ---
    img_l1 = base_img.copy()
    _draw_rivers_roads(img_l1, visible_segs, rx0, ry0, rw, rh, min_river_width=3)
    _paste_symbols(img_l1, local_syms, rx0, ry0, rw, rh, scaled_cache, {0})
    _paste_land_vignettes(img_l1, rx0, ry0, rw, rh)
    core_l1 = img_l1.crop((ox, oy, ox + cw, oy + ch))
    l1_w, l1_h = max(1, cw // 8), max(1, ch // 8)
    l1_small = core_l1.resize((l1_w, l1_h), Image.Resampling.LANCZOS)
    l1_bytes = l1_small.tobytes()
    del img_l1, core_l1, l1_small

    # --- Stufe 2 (Regionen: mittlere & große Flüsse width >= 2, Grundsymbole Tier 0) ---
    img_l2 = base_img.copy()
    _draw_rivers_roads(img_l2, visible_segs, rx0, ry0, rw, rh, min_river_width=2)
    _paste_symbols(img_l2, local_syms, rx0, ry0, rw, rh, scaled_cache, {0})
    _paste_land_vignettes(img_l2, rx0, ry0, rw, rh)
    core_l2 = img_l2.crop((ox, oy, ox + cw, oy + ch))
    l2_w, l2_h = max(1, cw // 4), max(1, ch // 4)
    core_l2_small = core_l2.resize((l2_w, l2_h), Image.Resampling.LANCZOS)
    saved += _save_core_tiles(
        core_l2_small, x0 // 4, y0 // 4, l2_w, l2_h, tile_sz, os.path.join(tmp_dir, "2"), bg_col
    )
    del img_l2, core_l2, core_l2_small

    # --- Stufe 3 & 4 direkt auf base_img (in-place -> spart 1 volle Kopie!) ---
    _draw_rivers_roads(base_img, visible_segs, rx0, ry0, rw, rh, min_river_width=1)
    # Tier 0 + Tier 1 (Dörfer & Felder) -> Stufe 3
    _paste_symbols(base_img, local_syms, rx0, ry0, rw, rh, scaled_cache, {0, 1})
    _paste_land_vignettes(base_img, rx0, ry0, rw, rh)
    core_l3 = base_img.crop((ox, oy, ox + cw, oy + ch))
    l3_w, l3_h = max(1, cw // 2), max(1, ch // 2)
    core_l3_small = core_l3.resize((l3_w, l3_h), Image.Resampling.LANCZOS)
    saved += _save_core_tiles(
        core_l3_small, x0 // 2, y0 // 2, l3_w, l3_h, tile_sz, os.path.join(tmp_dir, "3"), bg_col
    )
    del core_l3, core_l3_small

    # Tier 2 (Büsche, Grasbüschel, Felsbrocken – Vignetten-Lichtungen sind bereits ausgespart!) -> Stufe 4
    _paste_symbols(base_img, local_syms, rx0, ry0, rw, rh, scaled_cache, {2})
    core_l4 = base_img.crop((ox, oy, ox + cw, oy + ch))
    saved += _save_core_tiles(
        core_l4, x0, y0, cw, ch, tile_sz, os.path.join(tmp_dir, "4"), bg_col
    )
    return (saved, cx, cy, l1_bytes, l1_w, l1_h)


def _finalize_levels_1_and_0(tmp_dir, l1_pieces, chunk_sz, full_w, full_h, tile_sz, bg_col):
    """Setzt Stufe 1 (2048x1408) aus den ruhigen Chunk-Streifen zusammen und verkleinert auf Stufe 0."""
    w1, h1 = full_w // 8, full_h // 8
    canvas1 = Image.new("RGB", (w1, h1), bg_col)
    for cx, cy, raw_b, pw, ph in l1_pieces:
        if raw_b is None:
            continue
        sub = Image.frombytes("RGB", (pw, ph), raw_b)
        canvas1.paste(sub, ((cx * chunk_sz) // 8, (cy * chunk_sz) // 8))

    lvl1_dir = os.path.join(tmp_dir, "1")
    os.makedirs(lvl1_dir, exist_ok=True)
    _save_core_tiles(canvas1, 0, 0, w1, h1, tile_sz, lvl1_dir, bg_col)

    w0, h0 = (w1 + 1) // 2, (h1 + 1) // 2
    canvas0 = canvas1.resize((w0, h0), Image.Resampling.LANCZOS)
    lvl0_dir = os.path.join(tmp_dir, "0")
    os.makedirs(lvl0_dir, exist_ok=True)
    _save_core_tiles(canvas0, 0, 0, w0, h0, tile_sz, lvl0_dir, bg_col)

    levels_meta = {}
    w, h = full_w, full_h
    for lvl in (4, 3, 2, 1, 0):
        cols = (w + tile_sz - 1) // tile_sz
        rows = (h + tile_sz - 1) // tile_sz
        levels_meta[str(lvl)] = {"width": w, "height": h, "cols": cols, "rows": rows}
        print(f"  [Pyramide] Stufe {lvl}: {w}x{h} ({cols}x{rows} = {cols * rows} Kacheln)", flush=True)
        w = (w + 1) // 2
        h = (h + 1) // 2
    return levels_meta


# --------------------------------------------------------------------------- Initialisierung & Hauptprogramm
def _apply_farbe_palette(stil):
    """Überschreibt stil['farben'] mit einer satten, dennoch harmonischen Tolkien-Farb-Atlas-Palette."""
    f = stil["farben"]
    f["pergament_hell"] = [194, 200, 152]
    f["pergament_basis"] = [174, 184, 134]
    f["pergament_fleck"] = [148, 160, 114]
    f["meer_tief"] = [74, 118, 148]
    f["meer_kueste"] = [104, 156, 184]
    f["welle"] = [146, 186, 208]
    f["fluss_linie"] = [32, 74, 112]
    f["fluss_kern"] = [104, 172, 214]
    f["fluss_gross"] = [84, 148, 190]
    f["see"] = [84, 148, 190]
    f["strasse"] = [92, 68, 44]
    f["gelaende_washes"] = {
        "wald_laub":      [72, 116, 62, 0.54],
        "wald_nadel":     [48, 84, 54, 0.58],
        "wald_dschungel": [58, 108, 56, 0.56],
        "huegel":         [156, 162, 116, 0.36],
        "gebirge":        [128, 124, 118, 0.56],
        "schnee":         [234, 240, 246, 0.72],
        "wueste":         [218, 192, 138, 0.66],
        "steppe":         [192, 182, 126, 0.44],
        "ackerland":      [140, 176, 94, 0.54],
        "sumpf":          [98, 112, 88, 0.66],
        "vulkan":         [42, 32, 32, 0.86],
    }


def _apply_nacht_palette(stil):
    """Überschreibt stil['farben'] mit dem fein nuancierten Kupferstich-/Nacht-Stil."""
    f = stil["farben"]
    f["pergament_hell"] = [48, 43, 37]
    f["pergament_basis"] = [37, 33, 28]
    f["pergament_fleck"] = [27, 23, 20]
    f["tinte"] = [214, 204, 180]
    f["tinte_weich"] = [172, 162, 140]
    f["tinte_wasser"] = [168, 196, 212]
    f["meer_tief"] = [18, 25, 32]
    f["meer_kueste"] = [28, 39, 48]
    f["welle"] = [158, 152, 134]
    f["see"] = [34, 50, 62]
    f["fluss_gross"] = [42, 62, 76]
    f["fluss_linie"] = [188, 184, 166]
    f["fluss_kern"] = [62, 86, 102]
    f["strasse"] = [198, 178, 136]
    stil["relief"]["staerke"] = 0.22
    f["gelaende_washes"] = {
        "wald_laub":      [30, 44, 34, 0.48],
        "wald_nadel":     [24, 36, 32, 0.54],
        "wald_dschungel": [28, 42, 34, 0.50],
        "huegel":         [48, 44, 36, 0.34],
        "gebirge":        [46, 44, 46, 0.46],
        "schnee":         [74, 84, 94, 0.54],
        "wueste":         [66, 52, 38, 0.44],
        "steppe":         [52, 46, 36, 0.32],
        "ackerland":      [46, 52, 38, 0.38],
        "sumpf":          [32, 40, 38, 0.54],
        "vulkan":         [28, 18, 20, 0.78],
    }


def prepare_global_data(import_dir=IMPORT_DIR, bake_labels=False, mode="papier"):
    t0 = time.perf_counter()
    print(f"[Zeichner] Lade Stil ({mode}), Import-Daten und erzeuge Symbole ...", flush=True)
    with open(STIL_JSON, encoding="utf-8") as f:
        stil = json.load(f)
    if mode == "farbe":
        _apply_farbe_palette(stil)
    elif mode == "nacht":
        _apply_nacht_palette(stil)
    with open(ROADS_JSON, encoding="utf-8") as f:
        roads = json.load(f)["strassen"]
    with open(LABELS_JSON, encoding="utf-8") as f:
        labels_cfg = json.load(f)["labels"]

    water_mask = np.load(os.path.join(import_dir, "water_mask.npy"))
    heightmap = np.load(os.path.join(import_dir, "heightmap.npy"))
    dens_npz = np.load(os.path.join(import_dir, "terrain_density.npz"))
    densities = {k: dens_npz[k] for k in dens_npz.files}
    with open(os.path.join(import_dir, "rivers.json"), encoding="utf-8") as f:
        rivers = json.load(f)["rivers"]
    buildings = {}
    obj_path = os.path.join(import_dir, "objects.json")
    if os.path.isfile(obj_path):
        with open(obj_path, encoding="utf-8") as f:
            buildings = json.load(f).get("buildings", {})
    provinces = {}
    rt_path = os.path.join(import_dir, "region_tree.json")
    if os.path.isfile(rt_path):
        with open(rt_path, encoding="utf-8") as f:
            provinces = json.load(f).get("provinces", {})

    print("[Zeichner] Erstelle Tolkien-Biom-Masken (Mordor, Düsterwald, Fangorn, Lothlórien, ...) ...", flush=True)
    biome_masks = build_biome_masks_half(import_dir, densities)

    print("[Zeichner] Berechne Küstendistanzfeld ...", flush=True)
    water_dist = compute_water_distance(water_mask, max_dist=stil["kueste"]["wellen_max_dist_1x"] + 8)

    print("[Zeichner] Platziere Geländesymbole & Detail-Ebenen (Nord->Süd) ...", flush=True)
    sym_buckets, sym_bsize = generate_all_symbols(
        water_mask, heightmap, densities, stil, biome_masks=biome_masks, mode=mode,
        buildings=buildings, provinces=provinces,
    )

    # Flüsse räumlich bucketen
    riv_bsize = 256
    river_buckets = defaultdict(list)
    for ridx, r in enumerate(rivers):
        pts = r["points"]
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        for by in range(min(ys) // riv_bsize, max(ys) // riv_bsize + 1):
            for bx in range(min(xs) // riv_bsize, max(xs) // riv_bsize + 1):
                river_buckets[(bx, by)].append(ridx)

    # Symbol-Sprites, regionale Dorfstile/Landschaftsdetails & Folio-Vignetten vorab rendern
    sym_bank = build_symbol_bank(mode=mode)
    scale = stil["scale"]
    from meer_kunst import build_ocean_art_sprites
    from region_kunst import build_regional_symbol_bank, build_regional_vignettes, make_barad_dur_landmark
    sym_bank.update(build_regional_symbol_bank(mode=mode))
    bd_img = make_barad_dur_landmark(size=(108, 132), mode=mode)
    bd_img.save(os.path.join(STIL_DIR, f"barad_dur_{mode}.png"), format="PNG")
    ocean_art = build_ocean_art_sprites(mode=mode, scale=scale)
    land_vignettes = build_regional_vignettes(mode=mode, scale=scale)
    font_path = os.path.join(REPO_DIR, stil["font"])
    label_sprites = []
    if bake_labels:
        for lb in labels_cfg:
            sp = _render_label_sprite(lb, font_path, scale, stil["farben"])
            label_sprites.append((int(round(lb["x"] * scale)), int(round(lb["y"] * scale)), sp))

    _G.clear()
    _G.update({
        "mode": mode,
        "stil": stil,
        "water_mask": water_mask,
        "heightmap": heightmap,
        "water_dist": water_dist,
        "densities": densities,
        "biome_masks": biome_masks,
        "rivers": rivers,
        "river_buckets": dict(river_buckets),
        "riv_bsize": riv_bsize,
        "roads": roads,
        "sym_buckets": sym_buckets,
        "sym_bsize": sym_bsize,
        "sym_bank": sym_bank,
        "ocean_art": ocean_art,
        "land_vignettes": land_vignettes,
        "label_sprites": label_sprites,
    })
    print(f"[Zeichner] Vorbereitung fertig in {time.perf_counter() - t0:.1f} s.", flush=True)


def _tiles_signature(import_dir, mode, bake_labels=False):
    """Vollständige Signatur für Kachelpyramiden: Import-Manifest + Stil-/Straßendateien + Modus (Review F7)."""
    sig = {"mode": mode, "bake_labels": bool(bake_labels), "files": {}}
    mf_path = os.path.join(import_dir, "manifest.json")
    if os.path.isfile(mf_path):
        st = os.stat(mf_path)
        try:
            with open(mf_path, encoding="utf-8") as f:
                mf = json.load(f)
            mf_hash = hashlib.sha256(
                json.dumps(mf.get("sources", {}), sort_keys=True).encode("utf-8")
            ).hexdigest()
            sig["import_manifest"] = {
                "created_at": mf.get("created_at"),
                "sources_sha256": mf_hash,
                "size": st.st_size,
                "mtime_ns": st.st_mtime_ns,
            }
        except (OSError, ValueError):
            sig["import_manifest"] = {"size": st.st_size, "mtime_ns": st.st_mtime_ns}
    watched = [
        ("stil.json", STIL_JSON),
        ("roads.json", ROADS_JSON),
        ("besiedlung.json", BESIEDLUNG_JSON),
        ("kulturland.json", KULTURLAND_JSON),
        ("kartenschmuck.json", os.path.join(REPO_DIR, "kartenschmuck.json")),
        ("karte_symbole.py", os.path.join(TOOLS_DIR, "karte_symbole.py")),
        ("meer_kunst.py", os.path.join(TOOLS_DIR, "meer_kunst.py")),
        ("region_kunst.py", os.path.join(TOOLS_DIR, "region_kunst.py")),
        ("karte_zeichnen.py", os.path.abspath(__file__)),
    ]
    if bake_labels:
        watched.append(("labels.json", LABELS_JSON))
    for name, path in watched:
        if os.path.isfile(path):
            st = os.stat(path)
            sig["files"][name] = {"size": st.st_size, "mtime_ns": st.st_mtime_ns}
    return sig


def _tiles_up_to_date(tiles_dir, expected_sig):
    """Prüft, ob bestehende Kachelpyramide vollständig ist und exakt zur aktuellen Signatur passt."""
    meta_path = os.path.join(tiles_dir, "meta.json")
    if not os.path.isfile(meta_path):
        return False
    try:
        with open(meta_path, encoding="utf-8") as f:
            meta = json.load(f)
    except (OSError, ValueError):
        return False
    if meta.get("source_signature") != expected_sig:
        return False
    max_level = int(meta.get("max_level", 4))
    for lvl in range(max_level + 1):
        if not os.path.isfile(os.path.join(tiles_dir, str(lvl), "0_0.png")):
            return False
    return True


def main():
    parser = argparse.ArgumentParser(description="Zeichnet unsere eigene Mittelerde-Karte als Kachelpyramide.")
    parser.add_argument("--stil", choices=("papier", "farbe", "nacht"), default="papier",
                        help="Kartenstil: 'papier' (Pergament, Standard), 'farbe' (Tolkien-Farb-Atlas) oder 'nacht' (Kupferstich/Nacht).")
    parser.add_argument("--bbox", nargs=4, type=int, metavar=("X0", "Y0", "X1", "Y1"),
                        help="Nur Ausschnitt in 1x-Datenkoordinaten rendern (Prototyp-Modus).")
    parser.add_argument("--out", default=None, help="Ausgabepfad für --bbox-Bild.")
    parser.add_argument("--workers", type=int, default=min(8, os.cpu_count() or 4),
                        help="Anzahl paralleler Worker-Prozesse (Standard: bis 8).")
    parser.add_argument("--tiles-dir", default=None, help="Zielordner für Kachelpyramide.")
    parser.add_argument("--import-dir", default=IMPORT_DIR, help="Import-Ordner (Standard: .mapcache/import).")
    parser.add_argument("--force", action="store_true", help="Kacheln neu zeichnen, auch wenn Signatur aktuell ist.")
    parser.add_argument("--export-stats-only", action="store_true",
                        help="Nur Symbol-Statistik (.mapcache/symbol_points.npz) ohne Kachel-Rendern erzeugen.")
    args = parser.parse_args()

    import_dir = args.import_dir
    if args.tiles_dir is None:
        if args.stil == "papier":
            args.tiles_dir = TILES_DIR
        else:
            args.tiles_dir = os.path.join(os.path.dirname(TILES_DIR), f"tiles_{args.stil}")

    if not os.path.isfile(os.path.join(import_dir, "manifest.json")):
        print(f"[Zeichner] Fehler: Import-Daten fehlen in {import_dir}. Bitte zuerst tools/karte_import.py ausführen.",
              file=sys.stderr)
        sys.exit(1)

    if args.export_stats_only:
        with open(STIL_JSON, encoding="utf-8") as f:
            stil = json.load(f)
        if args.stil == "farbe":
            _apply_farbe_palette(stil)
        elif args.stil == "nacht":
            _apply_nacht_palette(stil)
        water_mask = np.load(os.path.join(import_dir, "water_mask.npy"))
        heightmap = np.load(os.path.join(import_dir, "heightmap.npy"))
        dens_npz = np.load(os.path.join(import_dir, "terrain_density.npz"))
        densities = {k: dens_npz[k] for k in dens_npz.files}
        buildings = {}
        obj_path = os.path.join(import_dir, "objects.json")
        if os.path.isfile(obj_path):
            with open(obj_path, encoding="utf-8") as f:
                buildings = json.load(f).get("buildings", {})
        provinces = {}
        rt_path = os.path.join(import_dir, "region_tree.json")
        if os.path.isfile(rt_path):
            with open(rt_path, encoding="utf-8") as f:
                provinces = json.load(f).get("provinces", {})
        biome_masks = build_biome_masks_half(import_dir, densities)
        generate_all_symbols(
            water_mask, heightmap, densities, stil, biome_masks=biome_masks, mode=args.stil,
            buildings=buildings, provinces=provinces,
        )
        print("[Zeichner] Symbol-Statistik exportiert.")
        return

    tiles_dir = os.path.abspath(args.tiles_dir)
    expected_sig = _tiles_signature(import_dir, args.stil, bake_labels=False)
    if not args.bbox and not args.force and _tiles_up_to_date(tiles_dir, expected_sig):
        print(f"[Zeichner] Kachelpyramide ({args.stil}) in {tiles_dir} ist aktuell (--force zum Neuzeichnen).")
        return

    t_start = time.perf_counter()
    prepare_global_data(import_dir, mode=args.stil)
    stil = _G["stil"]
    scale = stil["scale"]

    if args.bbox:
        x0, y0, x1, y1 = args.bbox
        out_path = args.out or os.path.join(import_dir, "prototyp.png")
        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        print(f"[Zeichner] Rendere Ausschnitt ({x0},{y0})-({x1},{y1}) bei {scale}x -> {out_path} ...", flush=True)
        img = render_region_2x(x0 * scale, y0 * scale, (x1 - x0) * scale, (y1 - y0) * scale)
        img.save(out_path, format="PNG")
        print(f"[Zeichner] Ausschnitt fertig ({img.width}x{img.height} px) in {time.perf_counter() - t_start:.1f} s.")
        return

    # Vollständige Karte atomar in temporärem Staging-Ordner rendern (Review F7: kein Mischstand bei Abbruch!)
    H1, W1 = _G["water_mask"].shape
    full_w, full_h = W1 * scale, H1 * scale
    tile_sz = stil["tile_size"]
    chunk_sz = stil["chunk_size"]
    margin = stil["chunk_margin"]
    max_level = 4  # 16384 -> 8192 -> 4096 -> 2048 -> 1024

    parent_dir = os.path.dirname(tiles_dir)
    os.makedirs(parent_dir, exist_ok=True)
    tmp_dir = f"{tiles_dir}.tmp.{os.getpid()}"
    if os.path.exists(tmp_dir):
        shutil.rmtree(tmp_dir)
    for lvl_s in ("4", "3", "2", "1", "0"):
        os.makedirs(os.path.join(tmp_dir, lvl_s), exist_ok=True)

    try:
        n_cx = (full_w + chunk_sz - 1) // chunk_sz
        n_cy = (full_h + chunk_sz - 1) // chunk_sz
        tasks = [
            (cx, cy, chunk_sz, margin, tile_sz, tmp_dir, full_w, full_h)
            for cy in range(n_cy)
            for cx in range(n_cx)
        ]

        workers = max(1, args.workers)
        print(f"[Zeichner] Rendere {len(tasks)} Chunks (Stufen 4..1 adaptiv, {full_w}x{full_h} px) auf {workers} Workern ...", flush=True)
        t_ren = time.perf_counter()
        l1_pieces = []

        if workers > 1 and "fork" in mp.get_all_start_methods():
            ctx = mp.get_context("fork")
            done = 0
            total_tiles = 0
            with ctx.Pool(processes=workers) as pool:
                for saved, rcx, rcy, raw_b, pw, ph in pool.imap_unordered(_worker_chunk, tasks):
                    done += 1
                    total_tiles += saved
                    l1_pieces.append((rcx, rcy, raw_b, pw, ph))
                    if done % 8 == 0 or done == len(tasks):
                        print(f"  [Chunks] {done}/{len(tasks)} fertig ({total_tiles} Kacheln, {time.perf_counter() - t_ren:.1f} s)",
                              flush=True)
        else:
            total_tiles = 0
            for idx, task in enumerate(tasks, 1):
                saved, rcx, rcy, raw_b, pw, ph = _worker_chunk(task)
                total_tiles += saved
                l1_pieces.append((rcx, rcy, raw_b, pw, ph))
                if idx % 8 == 0 or idx == len(tasks):
                    print(f"  [Chunks] {idx}/{len(tasks)} fertig ({total_tiles} Kacheln)", flush=True)

        print("[Zeichner] Erzeuge ruhige Übersichtsstufen 1 & 0 ...", flush=True)
        levels_meta = _finalize_levels_1_and_0(
            tmp_dir, l1_pieces, chunk_sz, full_w, full_h, tile_sz, tuple(stil["farben"]["meer_tief"])
        )

        elapsed = round(time.perf_counter() - t_start, 2)
        meta = {
            "version": 2,
            "mode": args.stil,
            "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
            "elapsed_s": elapsed,
            "data_width": W1,
            "data_height": H1,
            "scale": scale,
            "full_width": full_w,
            "full_height": full_h,
            "tile_size": tile_sz,
            "max_level": max_level,
            "levels": levels_meta,
            "format": "png",
            "font": stil["font"],
            "source_signature": expected_sig,
        }
        with open(os.path.join(tmp_dir, "meta.json"), "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=2)

        # Atomarer Verzeichnis-Tausch: bestehende Kacheln bleiben bis zum letzten Schritt intakt
        old_dir = f"{tiles_dir}.old.{os.getpid()}"
        if os.path.exists(old_dir):
            shutil.rmtree(old_dir)
        had_old = os.path.exists(tiles_dir)
        if had_old:
            os.rename(tiles_dir, old_dir)
        try:
            os.rename(tmp_dir, tiles_dir)
        except Exception:
            if had_old and os.path.exists(old_dir) and not os.path.exists(tiles_dir):
                os.rename(old_dir, tiles_dir)
            raise
        if had_old and os.path.exists(old_dir):
            shutil.rmtree(old_dir, ignore_errors=True)

        print(f"[Zeichner] Kachelpyramide vollständig fertig in {elapsed:.1f} s -> {tiles_dir}", flush=True)
    except BaseException:
        shutil.rmtree(tmp_dir, ignore_errors=True)
        raise


if __name__ == "__main__":
    main()
