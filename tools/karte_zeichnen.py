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
import json
import math
import multiprocessing as mp
import os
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

# Gemeinsamer schreibgeschützter Zustand für Worker-Prozesse (Copy-on-Write via fork)
_G = {}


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


def generate_all_symbols(water_mask, heightmap, densities, stil, sub_mask=None):
    """Erzeugt deterministisch alle Geländesymbole für ganz Mittelerde (in 1x-Koordinaten)."""
    rng = np.random.default_rng(stil.get("seed", 3019))
    cfg = stil["symbole"]
    h, w = water_mask.shape

    # Wasser + direkter 4-px-Ufersaum für saubere Küsten aussparen
    not_land = water_mask > 0
    # Einfache 3-px-Dilation von Wasser auf 1x
    water_pad = not_land.copy()
    water_pad[2:, :] |= not_land[:-2, :]
    water_pad[:-2, :] |= not_land[2:, :]
    water_pad[:, 2:] |= not_land[:, :-2]
    water_pad[:, :-2] |= not_land[:, 2:]

    # Unterirdische Hallen (Moria, Erebor usw.) von Oberflächen-Bergsymbolen freihalten,
    # damit der ausgehauene Grundriss im Berg nicht von Gipfeln überdeckt wird!
    if sub_mask is not None:
        sub_pad = sub_mask.copy()
        for sh in (3, 6):
            sub_pad[sh:, :] |= sub_mask[:-sh, :]
            sub_pad[:-sh, :] |= sub_mask[sh:, :]
            sub_pad[:, sh:] |= sub_mask[:, :-sh]
            sub_pad[:, :-sh] |= sub_mask[:, sh:]
        water_pad |= sub_pad

    # 1. Gebirge: Kamm-Stärke aus Höhe + lokaler Prominenz + Gebirgs-Dichte
    hm_half = heightmap[::2, ::2].astype(np.float32)
    # Schneller Box-Blur (Radius 9 auf 4096x2816 = ~18 px in 1x) zur Kamm-Erkennung
    hm_blur = np.array(
        Image.fromarray((hm_half * (255.0 / 65535.0)).astype(np.uint8)).filter(ImageFilter.BoxBlur(7)),
        dtype=np.float32,
    ) * (65535.0 / 255.0)
    prominence = np.clip((hm_half - hm_blur) / 9000.0, 0.0, 1.5)
    elev_norm = np.clip((hm_half - 16500.0) / 36000.0, 0.0, 1.3)
    mtn_dens = densities["gebirge"].astype(np.float32) * (1.0 / 255.0)
    snow_dens = densities["schnee"].astype(np.float32) * (1.0 / 255.0)

    # Kamm-Score: stärker an echter Höhe & Kamm-Prominenz ausgerichtet, damit
    # Gebirge eng entlang der Kämme verlaufen und Ebenen (Rohan, Gondor) frei bleiben
    elev_norm = np.clip((hm_half - 19500.0) / 34000.0, 0.0, 1.4)
    mtn_score = np.clip((mtn_dens * 0.42 + elev_norm * 0.85 + prominence * 0.60) * ((mtn_dens > 0.25) | (elev_norm > 0.32)), 0.0, 2.0) * 127.0
    mtn_score[water_mask[::2, ::2] > 0] = 0.0

    # Große Kammgipfel dicht entlang der Hauptkämme (zusammenhängende Gebirgsketten!)
    big_mtns = _place_poisson_from_mask(
        mtn_score,
        min_dist_1x=cfg["gebirge_min_abstand_1x"] * 1.15,
        threshold=122.0,
        rng=rng,
        max_count=20000,
        exclude_mask=water_pad,
        scale_fn=lambda x, y, v, r: float(0.68 + 0.50 * min(1.0, (v - 118.0) / 110.0) * r.uniform(0.88, 1.14)),
        kind_fn=lambda x, y, v, r: (
            ("mtn_snow", int(r.integers(0, 4)))
            if (snow_dens[int(y) // 2, int(x) // 2] > 0.35 or hm_half[int(y) // 2, int(x) // 2] > 43500)
            else ("mtn_big", int(r.integers(0, 6)))
        ),
    )

    # Mittlere Gipfel & Ausläufer entlang der Gebirgsflanken
    med_mtns = _place_poisson_from_mask(
        mtn_score,
        min_dist_1x=cfg["gebirge_min_abstand_1x"] * 0.88,
        threshold=84.0,
        rng=rng,
        max_count=24000,
        exclude_mask=water_pad,
        scale_fn=lambda x, y, v, r: float(0.48 + 0.40 * min(1.0, (v - 80.0) / 90.0) * r.uniform(0.84, 1.14)),
        kind_fn=lambda x, y, v, r: ("mtn", int(r.integers(0, 6))),
    )

    # Schicksalsberg (Orodruin, b_orodruin = 4309, 1822) explizit als Vulkan setzen
    special_mtns = [(4309.0, 1822.0, 1.05, "mtn_volcano", 0)]

    # Ausschlussmaske für Bäume/Hügel auf hohen Gebirgskämmen
    mtn_core_1x = np.repeat(np.repeat(mtn_score > 105.0, 2, axis=0), 2, axis=1)
    no_tree = water_pad | mtn_core_1x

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
        scale_fn=lambda x, y, v, r: float(0.68 + 0.34 * min(1.0, v / 255.0) * r.uniform(0.86, 1.14)),
        kind_fn=lambda x, y, v, r: ("hill", int(r.integers(0, 6))),
    )

    # 3. Wälder (dicht in echten Wäldern, ruhig auf offenen Ebenen)
    mh, mw = densities["wald_laub"].shape
    gx = np.arange(mw, dtype=np.float32)[None, :]
    gy = np.arange(mh, dtype=np.float32)[:, None]
    clump = 0.62 + 0.58 * value_noise(gx, gy, 18.0, 8801)

    pine_score = densities["wald_nadel"].astype(np.float32) * clump
    leaf_score = densities["wald_laub"].astype(np.float32) * clump
    jung_score = densities["wald_dschungel"].astype(np.float32) * clump
    leaf_score = np.where(pine_score > leaf_score, leaf_score * 0.32, leaf_score)

    pines = _place_poisson_from_mask(
        pine_score,
        min_dist_1x=cfg["wald_nadel_min_abstand_1x"],
        threshold=82.0,
        rng=rng,
        max_count=34000,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(0.62 + 0.40 * min(1.0, v / 220.0) * r.uniform(0.84, 1.16)),
        kind_fn=lambda x, y, v, r: ("tree_pine", int(r.integers(0, 6))),
    )
    leaves = _place_poisson_from_mask(
        leaf_score,
        min_dist_1x=cfg["wald_laub_min_abstand_1x"],
        threshold=88.0,
        rng=rng,
        max_count=46000,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(0.60 + 0.42 * min(1.0, v / 220.0) * r.uniform(0.84, 1.16)),
        kind_fn=lambda x, y, v, r: ("tree_leaf", int(r.integers(0, 6))),
    )
    jungles = _place_poisson_from_mask(
        jung_score,
        min_dist_1x=cfg["wald_dschungel_min_abstand_1x"],
        threshold=78.0,
        rng=rng,
        max_count=26000,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(0.65 + 0.42 * min(1.0, v / 220.0) * r.uniform(0.85, 1.15)),
        kind_fn=lambda x, y, v, r: ("tree_jungle", int(r.integers(0, 4))),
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
        kind_fn=lambda x, y, v, r: ("marsh", int(r.integers(0, 5))),
    )
    dunes = _place_poisson_from_mask(
        densities["wueste"].astype(np.float32),
        min_dist_1x=cfg["wueste_min_abstand_1x"],
        threshold=105.0,
        rng=rng,
        max_count=10000,
        exclude_mask=no_tree,
        scale_fn=lambda x, y, v, r: float(0.75 + 0.45 * r.uniform(0.85, 1.15)),
        kind_fn=lambda x, y, v, r: ("dune", int(r.integers(0, 4))),
    )

    # Zusammenführen und räumlich in 256-px-Zellen (1x) einsortieren
    # Zeichen-Priorität: flache Signaturen (Dünen/Sumpf) -> Hügel -> Bäume & Gebirge (Nord->Süd)
    all_syms = dunes + marshes + hills + leaves + pines + jungles + med_mtns + big_mtns + special_mtns
    # Sortiere primär nach Typ-Schicht (flach vs erhaben) und sekundär streng Nord -> Süd!
    layer_rank = {
        "dune": 0, "marsh": 0, "hill": 1,
        "tree_leaf": 2, "tree_pine": 2, "tree_jungle": 2,
        "mtn": 2, "mtn_big": 2, "mtn_snow": 2, "mtn_volcano": 2,
    }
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
def render_region_2x(x0_2x, y0_2x, w_2x, h_2x):
    """
    Rendert einen beliebigen Ausschnitt in 2x-Zielkoordinaten (x0_2x..x0_2x+w_2x)
    als fertiges PIL-RGB-Bild. Komplett deterministisch und nahtlos über Chunks.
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

    # 2. Subtile Geländetönungen (Aquarell-Lasur auf Pergament)
    for cname, wash in farben["gelaende_washes"].items():
        if cname not in densities:
            continue
        dens = upsample_half(densities[cname]) * (1.0 / 255.0)
        if dens.max() < 0.03:
            continue
        alpha = np.clip(dens * float(wash[3]), 0.0, 0.75)[:, :, None]
        wcol = np.array(wash[:3], dtype=np.float32)
        rgb = rgb * (1.0 - alpha) + wcol * alpha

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

        # Seen (2) & große Flüsse (3, z. B. Anduin, Gwathló, Lhûn) deutlich blauer einfärben
        is_inland_u8 = ((wm_sub == 2) | (wm_sub == 3)).astype(np.uint8) * 255
        inland_t = np.clip(upsample_1x(is_inland_u8) * (1.0 / 255.0), 0.0, 1.0)[:, :, None]
        c_riv = np.array(farben["fluss_gross"], dtype=np.float32)
        water_col = sea_col * (1.0 - inland_t) + c_riv * inland_t

        # Pergament-Flecken leicht durch das Wasser scheinen lassen (Flüsse etwas kräftiger)
        w_mix = 0.72 + 0.14 * inland_t
        water_blend = water_col * w_mix + rgb * (1.0 - w_mix)
        wa = water_alpha[:, :, None]
        rgb = rgb * (1.0 - wa) + water_blend * wa

        # 5. Wellenschraffur in Küstennähe (horizontale, leicht gewellte, unterbrochene Federstriche)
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
            # Horizontale gewellte Federstriche (wie flatmap.dds!) + 2-3 feine Küstenbegleitlinien
            phase = ((wy + warp) / spacing) % 1.0
            line_h = np.exp(-((phase - 0.5) * 6.5) ** 2)
            # Unterbrechen je nach Abstand zur Küste (nah: dichter, fern: sanft auslaufend)
            falloff = np.clip(1.0 - (dist_2x - 1.5) / (max_wdist - 1.5), 0.0, 1.0) ** 1.15
            dash_mask = np.clip((brk - (0.28 + (1.0 - falloff) * 0.38)) * 5.2, 0.0, 1.0)
            ring1 = np.exp(-((dist_2x - 2.6) * 1.25) ** 2) * 0.65
            ring2 = np.exp(-((dist_2x - 5.6) * 1.05) ** 2) * 0.42
            ring3 = np.exp(-((dist_2x - 9.0) * 0.90) ** 2) * 0.25
            hatch = np.clip(
                np.maximum(line_h * dash_mask * falloff * 0.78, (ring1 + ring2 + ring3) * (0.55 + 0.45 * brk)),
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

    # 6b. Innenberg-Ansicht für unterirdische Zwergenhallen (v. a. Moria / Khazad-dûm, Erebor)
    sub_pids_full = _G.get("sub_pids")
    if sub_pids_full is not None:
        sp_sub = sub_pids_full[sy0:sy1, sx0:sx1]
        if np.any(sp_sub > 0):
            # Exakte Nearest-2x-Abbildung für gestochen scharfe Hallen, Gänge und Säulen
            ox = x0_2x - sx0 * scale
            oy = y0_2x - sy0 * scale
            sp_2x = np.repeat(np.repeat(sp_sub, scale, axis=0), scale, axis=1)[oy:oy + h_2x, ox:ox + w_2x]
            in_hall = sp_2x > 0
            # Dunkler Felsrahmen (6 px rund um die ausgehauenen Kammern)
            rock_dil = in_hall.copy()
            for rstep in (2, 4, 6):
                rock_dil[rstep:, :] |= in_hall[:-rstep, :]
                rock_dil[:-rstep, :] |= in_hall[rstep:, :]
                rock_dil[:, rstep:] |= in_hall[:, :-rstep]
                rock_dil[:, :-rstep] |= in_hall[:, rstep:]
            rock_rim = rock_dil & (~in_hall)
            if np.any(rock_rim):
                rock_col = np.array([86.0, 74.0, 62.0], dtype=np.float32)
                rgb[rock_rim] = rgb[rock_rim] * 0.45 + rock_col * 0.55

            # Heller, klar ablesbarer gehauener Steinboden in den Hallen & Gängen
            floor_col = np.array([228.0, 212.0, 178.0], dtype=np.float32)
            rgb[in_hall] = rgb[in_hall] * 0.35 + floor_col * 0.65

            # Feine innere Kammer-Grenzen zwischen angrenzenden Hallen
            inner_edge = np.zeros_like(in_hall)
            inner_edge[:-1, :] |= (sp_2x[:-1, :] > 0) & (sp_2x[1:, :] > 0) & (sp_2x[:-1, :] != sp_2x[1:, :])
            inner_edge[:, :-1] |= (sp_2x[:, :-1] > 0) & (sp_2x[:, 1:] > 0) & (sp_2x[:, :-1] != sp_2x[:, 1:])
            rgb[inner_edge] = rgb[inner_edge] * 0.45 + np.array([112.0, 88.0, 62.0], dtype=np.float32) * 0.55

            # Gestochen scharfe Außenwände & Säulen-Konturen (2 px in dunkler Sepia-Tinte)
            wall_edge = np.zeros_like(in_hall)
            wall_edge[:-1, :] |= (in_hall[:-1, :] != in_hall[1:, :])
            wall_edge[1:, :] |= (in_hall[:-1, :] != in_hall[1:, :])
            wall_edge[:, :-1] |= (in_hall[:, :-1] != in_hall[:, 1:])
            wall_edge[:, 1:] |= (in_hall[:, :-1] != in_hall[:, 1:])
            wall_col = np.array([54.0, 40.0, 28.0], dtype=np.float32)
            rgb[wall_edge] = rgb[wall_edge] * 0.15 + wall_col * 0.85

    # Ab hier Zeichenoperationen in PIL (Vektor-Flüsse, Straßen, Symbole, Schrift)
    img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(img, "RGBA")

    # 7. Flüsse aus rivers.json – zweipassig (dunkle Uferkontur + klarer blaugrüner Wasserkern)
    riv_bank = tuple(farben["fluss_linie"]) + (225,)
    riv_core = tuple(farben["fluss_kern"]) + (245,)
    riv_glint = (158, 198, 212, 165)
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

    # Pass 1: dunkle schieferblaue Uferkontur (damit Zusammenflüsse sauber ineinanderfließen)
    for ax, ay, bxp, byp, rw in visible_segs:
        lw_b = max(3, int(round(2.6 + rw * 0.95)))
        draw.line([(ax, ay), (bxp, byp)], fill=riv_bank, width=lw_b)
        if lw_b >= 4:
            r_j = lw_b * 0.45
            draw.ellipse([ax - r_j, ay - r_j, ax + r_j, ay + r_j], fill=riv_bank)
            draw.ellipse([bxp - r_j, byp - r_j, bxp + r_j, byp + r_j], fill=riv_bank)

    # Pass 2: heller blaugrüner Wasserkern (sofort als Fluss erkennbar!)
    for ax, ay, bxp, byp, rw in visible_segs:
        lw_c = max(2, int(round(1.4 + rw * 0.72)))
        draw.line([(ax, ay), (bxp, byp)], fill=riv_core, width=lw_c)
        if lw_c >= 3:
            r_j = lw_c * 0.44
            draw.ellipse([ax - r_j, ay - r_j, ax + r_j, ay + r_j], fill=riv_core)
            draw.ellipse([bxp - r_j, byp - r_j, bxp + r_j, byp + r_j], fill=riv_core)
        if rw >= 4 and lw_c >= 4:
            draw.line([(ax, ay), (bxp, byp)], fill=riv_glint, width=max(1, lw_c - 3))

    # 8. Hauptstraßen als feine gepunktete Sepia-Linien
    road_col = tuple(farben["strasse"]) + (195,)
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

    # 9. Geländesymbole (bereits global nach Schicht & Nord->Süd sortiert)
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
    # Nochmal lokal nach Schicht & Nord->Süd sortieren (über Bucket-Grenzen hinweg)
    layer_rank = {
        "dune": 0, "marsh": 0, "hill": 1,
        "tree_leaf": 2, "tree_pine": 2, "tree_jungle": 2,
        "mtn": 2, "mtn_big": 2, "mtn_snow": 2, "mtn_volcano": 2,
    }
    local_syms.sort(key=lambda s: (layer_rank[s[3]], s[1]))

    # Kleine Skalierungs-Cache-Map pro Chunk (auf 0.05 gerundet -> extrem schnell!)
    scaled_cache = {}
    for sx, sy, sc, kd, var in local_syms:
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
        # Ankerpunkt: unten-mitte (Fuß des Berges / Baumstamms)
        px = cx - sp.width // 2
        py = cy - int(sp.height * 0.78)
        if px + sp.width <= 0 or py + sp.height <= 0 or px >= w_2x or py >= h_2x:
            continue
        img.paste(sp, (px, py), sp)

    # 10. Beschriftungen nur einbacken, falls explizit angefordert (im Live-HUD
    # werden alle Karten-Labels dynamisch zweisprachig DE/EN gerendert!)
    if label_sprites:
        for lx, ly, sp in label_sprites:
            px = lx - sp.width // 2 - x0_2x
            py = ly - sp.height // 2 - y0_2x
            if px + sp.width <= 0 or py + sp.height <= 0 or px >= w_2x or py >= h_2x:
                continue
            img.paste(sp, (px, py), sp)

    return img


# --------------------------------------------------------------------------- Worker für Parallel-Kachelung
def _worker_chunk(task):
    """Rendert einen Chunk (+ Margin) und speichert seine 512-px-Kacheln (Level 4)."""
    cx, cy, chunk_sz, margin, tile_sz, level_dir, full_w, full_h = task
    x0 = cx * chunk_sz
    y0 = cy * chunk_sz
    cw = min(chunk_sz, full_w - x0)
    ch = min(chunk_sz, full_h - y0)
    if cw <= 0 or ch <= 0:
        return 0

    # Rendern mit Überlappung (margin) für nahtlose Kachelgrenzen
    rx0 = max(0, x0 - margin)
    ry0 = max(0, y0 - margin)
    rx1 = min(full_w, x0 + cw + margin)
    ry1 = min(full_h, y0 + ch + margin)

    big = render_region_2x(rx0, ry0, rx1 - rx0, ry1 - ry0)
    # Nutzbereich ausschneiden
    ox = x0 - rx0
    oy = y0 - ry0
    core = big.crop((ox, oy, ox + cw, oy + ch))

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
                padded = Image.new("RGB", (tile_sz, tile_sz), tuple(_G["stil"]["farben"]["meer_tief"]))
                padded.paste(sub, (0, 0))
                sub = padded
            sub.save(os.path.join(level_dir, f"{tx}_{ty}.png"), format="PNG", compress_level=3)
            saved += 1
    return saved


def _build_pyramid_levels(tiles_dir, max_level, full_w, full_h, tile_sz, bg_col):
    """Erzeugt Levels (max_level-1 .. 0) durch sauberes 2x2-LANCZOS-Downsampling."""
    levels_meta = {}
    levels_meta[str(max_level)] = {
        "width": full_w,
        "height": full_h,
        "cols": (full_w + tile_sz - 1) // tile_sz,
        "rows": (full_h + tile_sz - 1) // tile_sz,
    }
    w, h = full_w, full_h
    for lvl in range(max_level - 1, -1, -1):
        src_dir = os.path.join(tiles_dir, str(lvl + 1))
        dst_dir = os.path.join(tiles_dir, str(lvl))
        os.makedirs(dst_dir, exist_ok=True)
        src_cols = (w + tile_sz - 1) // tile_sz
        src_rows = (h + tile_sz - 1) // tile_sz
        w = (w + 1) // 2
        h = (h + 1) // 2
        dst_cols = (w + tile_sz - 1) // tile_sz
        dst_rows = (h + tile_sz - 1) // tile_sz
        for ty in range(dst_rows):
            for tx in range(dst_cols):
                quad = Image.new("RGB", (tile_sz * 2, tile_sz * 2), bg_col)
                for dy in (0, 1):
                    for dx in (0, 1):
                        sx, sy = tx * 2 + dx, ty * 2 + dy
                        if sx < src_cols and sy < src_rows:
                            p = os.path.join(src_dir, f"{sx}_{sy}.png")
                            if os.path.isfile(p):
                                quad.paste(Image.open(p), (dx * tile_sz, dy * tile_sz))
                down = quad.resize((tile_sz, tile_sz), Image.Resampling.LANCZOS)
                down.save(os.path.join(dst_dir, f"{tx}_{ty}.png"), format="PNG", compress_level=3)
        levels_meta[str(lvl)] = {
            "width": w,
            "height": h,
            "cols": dst_cols,
            "rows": dst_rows,
        }
        print(f"  [Pyramide] Stufe {lvl}: {w}x{h} ({dst_cols}x{dst_rows} = {dst_cols * dst_rows} Kacheln)", flush=True)
    return levels_meta


# --------------------------------------------------------------------------- Initialisierung & Hauptprogramm
def prepare_global_data(import_dir=IMPORT_DIR, bake_labels=False):
    t0 = time.perf_counter()
    print("[Zeichner] Lade Stil, Import-Daten und erzeuge Symbole ...", flush=True)
    with open(STIL_JSON, encoding="utf-8") as f:
        stil = json.load(f)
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

    print("[Zeichner] Erkenne unterirdische Zwergenhallen (Moria, Erebor, ...) ...", flush=True)
    sub_mask, sub_pids = build_subterranean_mask(import_dir)

    print("[Zeichner] Berechne Küstendistanzfeld ...", flush=True)
    water_dist = compute_water_distance(water_mask, max_dist=stil["kueste"]["wellen_max_dist_1x"] + 8)

    print("[Zeichner] Platziere Geländesymbole (organisch, Nord->Süd) ...", flush=True)
    sym_buckets, sym_bsize = generate_all_symbols(water_mask, heightmap, densities, stil, sub_mask=sub_mask)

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

    # Symbol-Sprites (und optional Label-Sprites für statische Exporte) vorab rendern
    sym_bank = build_symbol_bank()
    font_path = os.path.join(REPO_DIR, stil["font"])
    scale = stil["scale"]
    label_sprites = []
    if bake_labels:
        for lb in labels_cfg:
            sp = _render_label_sprite(lb, font_path, scale, stil["farben"])
            label_sprites.append((int(round(lb["x"] * scale)), int(round(lb["y"] * scale)), sp))

    _G.clear()
    _G.update({
        "stil": stil,
        "water_mask": water_mask,
        "heightmap": heightmap,
        "water_dist": water_dist,
        "densities": densities,
        "sub_pids": sub_pids,
        "rivers": rivers,
        "river_buckets": dict(river_buckets),
        "riv_bsize": riv_bsize,
        "roads": roads,
        "sym_buckets": sym_buckets,
        "sym_bsize": sym_bsize,
        "sym_bank": sym_bank,
        "label_sprites": label_sprites,
    })
    print(f"[Zeichner] Vorbereitung fertig in {time.perf_counter() - t0:.1f} s.", flush=True)


def main():
    parser = argparse.ArgumentParser(description="Zeichnet unsere eigene Mittelerde-Karte als Kachelpyramide.")
    parser.add_argument("--bbox", nargs=4, type=int, metavar=("X0", "Y0", "X1", "Y1"),
                        help="Nur Ausschnitt in 1x-Datenkoordinaten rendern (Prototyp-Modus).")
    parser.add_argument("--out", default=None, help="Ausgabepfad für --bbox-Bild.")
    parser.add_argument("--workers", type=int, default=min(8, os.cpu_count() or 4),
                        help="Anzahl paralleler Worker-Prozesse (Standard: bis 8).")
    parser.add_argument("--tiles-dir", default=TILES_DIR, help="Zielordner für Kachelpyramide.")
    args = parser.parse_args()

    if not os.path.isfile(os.path.join(IMPORT_DIR, "manifest.json")):
        print(f"[Zeichner] Fehler: Import-Daten fehlen in {IMPORT_DIR}. Bitte zuerst tools/karte_import.py ausführen.",
              file=sys.stderr)
        sys.exit(1)

    t_start = time.perf_counter()
    prepare_global_data(IMPORT_DIR)
    stil = _G["stil"]
    scale = stil["scale"]

    if args.bbox:
        x0, y0, x1, y1 = args.bbox
        out_path = args.out or os.path.join(IMPORT_DIR, "prototyp.png")
        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        print(f"[Zeichner] Rendere Ausschnitt ({x0},{y0})-({x1},{y1}) bei {scale}x -> {out_path} ...", flush=True)
        img = render_region_2x(x0 * scale, y0 * scale, (x1 - x0) * scale, (y1 - y0) * scale)
        img.save(out_path, format="PNG")
        print(f"[Zeichner] Ausschnitt fertig ({img.width}x{img.height} px) in {time.perf_counter() - t_start:.1f} s.")
        return

    # Vollständige Karte als Kachelpyramide (Stufe 4 = 16384x11264 .. Stufe 0 = 1024x704)
    H1, W1 = _G["water_mask"].shape
    full_w, full_h = W1 * scale, H1 * scale
    tile_sz = stil["tile_size"]
    chunk_sz = stil["chunk_size"]
    margin = stil["chunk_margin"]
    max_level = 4  # 16384 -> 8192 -> 4096 -> 2048 -> 1024

    tiles_dir = args.tiles_dir
    lvl4_dir = os.path.join(tiles_dir, str(max_level))
    os.makedirs(lvl4_dir, exist_ok=True)

    n_cx = (full_w + chunk_sz - 1) // chunk_sz
    n_cy = (full_h + chunk_sz - 1) // chunk_sz
    tasks = [
        (cx, cy, chunk_sz, margin, tile_sz, lvl4_dir, full_w, full_h)
        for cy in range(n_cy)
        for cx in range(n_cx)
    ]

    workers = max(1, args.workers)
    print(f"[Zeichner] Rendere {len(tasks)} Chunks ({full_w}x{full_h} px) auf {workers} Workern ...", flush=True)
    t_ren = time.perf_counter()

    if workers > 1 and "fork" in mp.get_all_start_methods():
        ctx = mp.get_context("fork")
        done = 0
        total_tiles = 0
        with ctx.Pool(processes=workers) as pool:
            for saved in pool.imap_unordered(_worker_chunk, tasks):
                done += 1
                total_tiles += saved
                if done % 8 == 0 or done == len(tasks):
                    print(f"  [Chunks] {done}/{len(tasks)} fertig ({total_tiles} Kacheln, {time.perf_counter() - t_ren:.1f} s)",
                          flush=True)
    else:
        total_tiles = 0
        for idx, task in enumerate(tasks, 1):
            total_tiles += _worker_chunk(task)
            if idx % 8 == 0 or idx == len(tasks):
                print(f"  [Chunks] {idx}/{len(tasks)} fertig ({total_tiles} Kacheln)", flush=True)

    print("[Zeichner] Erzeuge Pyramidenstufen 3..0 ...", flush=True)
    levels_meta = _build_pyramid_levels(
        tiles_dir, max_level, full_w, full_h, tile_sz, tuple(stil["farben"]["meer_tief"])
    )

    elapsed = round(time.perf_counter() - t_start, 2)
    meta = {
        "version": 1,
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
    }
    with open(os.path.join(tiles_dir, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print(f"[Zeichner] Kachelpyramide vollständig fertig in {elapsed:.1f} s -> {tiles_dir}", flush=True)


if __name__ == "__main__":
    main()
