#!/usr/bin/env python3
"""Räumt die Symbole der Web-Karte auf, damit sich Zeichnungen nicht störend überdecken.

Jedes Symbol bekommt einen Fußpunkt und einen Platzbedarf in Daten-Pixeln. Die Regeln:
  - Benannte Orte haben Vorrang. Was davor oder darauf stünde, fällt weg, Berge dahinter bleiben.
  - Nichts steht auf einem Berghang, in einem Fluss, auf einer Straße oder auf einem Dorf.
  - Dörfer und Ruinen rücken auf den nächsten freien Platz, erst wenn es keinen gibt, fallen sie weg.
Gilt für die Übersichts-Bilder und die Vektor-Zeichnungen gleichermaßen.
"""

import json
import math
import os
import re
from collections import Counter, defaultdict

import numpy as np
from PIL import Image, ImageDraw

TREE_SCALE = 0.68   # Bäume neben Häusern
LOG_SCALE = 0.3     # Umgestürzte Stämme
GROUND_DY = 8.0     # wie in web/js/hires_places.js: Fußpunkt der landmark_-Symbole
MTN_FOOT = 0.44     # wie in web/js/hires_art.js: Mitte bis Fuß, Anteil der Höhe
MASK_SCALE = 1      # Pixel je Daten-Pixel in den Fluss- und Straßenmasken

TREES = re.compile(r"^(tree_|dead_tree|detail_tall_pine|detail_gnarled_oak|detail_mallorn_flet)")
MOUNTAINS = re.compile(r"^(mtn_|detail_alpine_crag)")
MOVABLE = re.compile(r"^(village|ruin_|relic_|barrow_|orc_camp|angmar_spire|elven_spire|detail_standing_stones)")
FIELDS = re.compile(r"^(field_patch|vineyard)")
GROUND = re.compile(r"^(marsh|oasis|mordor_|hill|desert_mesa|rock|bush|grass|detail_fallen_log)")
# halbe Breite, Höhe über und unter dem Fußpunkt
SIZE = (
    (re.compile(r"^village"), 13.0, 7.0, 5.0),
    (re.compile(r"^(ruin_|relic_|barrow_|angmar|elven_sp|detail_standing)"), 10.0, 8.0, 4.0),
    (re.compile(r"^orc_camp"), 11.0, 6.0, 4.0),
    (FIELDS, 12.0, 6.0, 6.0),
    (re.compile(r"^(marsh|oasis)"), 10.0, 5.0, 5.0),
    (re.compile(r"^mordor_"), 9.0, 4.0, 4.0),
    (re.compile(r"^(hill|desert_mesa)"), 14.0, 9.0, 3.0),
    (re.compile(r""), 4.0, 4.0, 2.0),
)


def place_sizes(js_path):
    """{Sprite: (halbe Breite, oben, unten)} aus der Tabelle PLACES in hires_places.js."""
    out = {}
    with open(js_path, encoding="utf-8") as f:
        for m in re.finditer(r"^  (\w+): \{ draw: .*scale: ([\d.]+), up: (\d+), down: (\d+)(?:, half: (\d+))?", f.read(), re.M):
            s = float(m[2])
            out[m[1]] = (float(m[5] or 20) * s, float(m[3]) * s, float(m[4]) * s)
    return out


class Grid:
    def __init__(self, cell=64.0):
        self.cell, self.d = cell, defaultdict(list)

    def add(self, x, y, item):
        self.d[(int(x // self.cell), int(y // self.cell))].append(item)

    def near(self, x, y):
        cx, cy = int(x // self.cell), int(y // self.cell)
        for i in (-1, 0, 1):
            for j in (-1, 0, 1):
                yield from self.d.get((cx + i, cy + j), ())


def _line_mask(shape, lines, width):
    h, w = shape
    img = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(img)
    for pts in lines:
        d.line([tuple(p) for p in pts], fill=255, width=width)
    return np.asarray(img) > 0


def declutter(features, xy_of, set_xy, sprite_json, places_js, rivers, roads, water_mask):
    """Gibt die bereinigte Liste zurück. xy_of/set_xy rechnen zwischen Feature und Daten-Pixeln um."""
    with open(sprite_json, encoding="utf-8") as f:
        dims = json.load(f)
    psize = place_sizes(places_js)
    shape = water_mask.shape
    river_all = _line_mask(shape, [p for pr, p in rivers], 3)
    river_big = _line_mask(shape, [p for pr, p in rivers if pr["width_tier"] >= 2], 4)
    road = _line_mask(shape, [p for pr, p in roads if pr["kind"] != "fort_wall"], 3)
    road_main = _line_mask(shape, [p for pr, p in roads if pr["kind"] in ("haupt", "neben")], 3)
    stats = Counter()

    def hit(mask, x, y, rx, up, down):
        x0, x1 = max(0, int(x - rx)), min(shape[1], int(x + rx) + 1)
        y0, y1 = max(0, int(y - up)), min(shape[0], int(y + down) + 1)
        return x1 > x0 and y1 > y0 and bool(mask[y0:y1, x0:x1].any())

    def size(p):
        d = dims[p["sprite"]]
        k = p["scale"] / d.get("pixelRatio", 2)
        return d["width"] * k, d["height"] * k

    # 1. Benannte Orte mit Fußpunkt
    places, pgrid = [], Grid()
    for ft in features:
        p = ft["properties"]
        sp = p["sprite"]
        if sp == "landmark_barad_dur":
            box = (24.0, 72.0, 5.0)
            gy = 10.0
        elif sp == "mtn_volcano":
            box, gy = (42.0, 50.0, 5.0), 11.0
        elif sp in psize and p["cat"] in ("landmark", "poi", "closeup_landmark") and not (sp == "icon_beacon_peak" and p.get("name_en") != "Ravenhill"):
            box, gy = psize[sp], 0.0 if sp.startswith("icon_") else GROUND_DY
        elif sp == "icon_beacon_peak":
            box, gy = (13.0, 24.0, 2.0), 26.0
        else:
            continue
        x, y = xy_of(ft)
        rec = (x, y + gy, *box, p.get("name_de"))
        places.append(rec)
        pgrid.add(x, y, rec)

    def in_place(x, foot, rx, up, down, behind_ok):
        for px, py, hw, u, d, _ in pgrid.near(x, foot):
            if abs(x - px) < hw * 0.92 + rx * 0.7 and foot - up < py + d and foot + down > py - u:
                if behind_ok and foot < py - d * 0.7:
                    continue
                return True
        return False

    keep = []
    rest = []
    peaks, mgrid = [], Grid(48.0)
    for ft in features:
        p = ft["properties"]
        if TREES.match(p["sprite"]):
            p["scale"] = round(p["scale"] * TREE_SCALE, 3)
        elif p["sprite"] == "detail_fallen_log":
            p["scale"] = round(p["scale"] * LOG_SCALE, 3)
        if not MOUNTAINS.match(p["sprite"]) or p["sprite"] == "mtn_volcano":
            rest.append(ft)
            continue
        x, y = xy_of(ft)
        w, h = size(p)
        foot = y + h * MTN_FOOT
        hero = p["cat"] == "hero_mountain"
        if not hero:
            if in_place(x, foot, w * 0.36, h * 0.8, 0, True):
                stats["Berg vor Ort"] += 1
                continue
            # Straßen brauchen einen sichtbaren Pass
            if hit(road_main, x, foot, w * 0.2, h * 0.42, 1):
                stats["Berg auf Straße"] += 1
                continue
        rec = (x, foot, w * 0.40, h * 0.9)
        peaks.append(rec)
        mgrid.add(x, foot, rec)
        keep.append(ft)

    def on_slope(x, y, slack=0.0):
        for mx, foot, hw, mh in mgrid.near(x, y):
            t = (foot - y) / mh
            if -0.04 < t < 1 and abs(x - mx) < hw * (1 - max(0.0, t)) + slack:
                return True
        return False

    vgrid = Grid()

    def near_village(x, y, dx, dy):
        return any(abs(x - vx) < dx and abs(y - vy) < dy for vx, vy in vgrid.near(x, y))

    # 2. Dörfer und Ruinen: auf freien Platz rücken
    later = []
    for ft in rest:
        p = ft["properties"]
        sp = p["sprite"]
        if not MOVABLE.match(sp):
            later.append(ft)
            continue
        x, y = xy_of(ft)
        _, rx, up, down = next(s for s in SIZE if s[0].match(sp))

        def free(a, b):
            ix, iy = int(a), int(b)
            if not (0 <= ix < shape[1] and 0 <= iy < shape[0]) or water_mask[iy, ix]:
                return False
            return not (
                on_slope(a, b + 1, rx * 0.8) or in_place(a, b, rx, up, down, False) or near_village(a, b, rx + 13.5, 12.5)
                or hit(river_big, a, b, rx * 0.75, 4, 3) or hit(road_main, a, b, rx * 0.5, 3, 2)
                or hit(water_mask, a, b, rx * 0.8, 3, 3)
            )

        spot = next(((x + r * math.cos(k * math.tau / 12), y + r * 0.8 * math.sin(k * math.tau / 12))
                     for r in (0, 7, 13, 19, 25, 31) for k in range(1 if r == 0 else 12)
                     if free(x + r * math.cos(k * math.tau / 12), y + r * 0.8 * math.sin(k * math.tau / 12))), None)
        if spot is None:
            stats["Siedlung ohne Platz"] += 1
            continue
        if spot != (x, y):
            stats["Siedlung verschoben"] += 1
            set_xy(ft, *spot)
            p["sort_key"] = p["sort_key"] - round(y) + round(spot[1])
        vgrid.add(*spot, spot)
        keep.append(ft)

    # 3. Felder, dann Bäume, dann Boden
    fgrid, tgrid = Grid(), Grid()
    ground = []
    for ft in sorted(later, key=_order):
        p = ft["properties"]
        sp = p["sprite"]
        x, y = xy_of(ft)
        if FIELDS.match(sp):
            if on_slope(x, y, 6) or in_place(x, y, 9, 3, 4, False) or hit(river_big, x, y, 7, 3, 3) or hit(road_main, x, y, 6, 2, 2):
                stats["Feld"] += 1
                continue
            fgrid.add(x, y, (x, y))
        elif TREES.match(sp):
            w, h = size(p)
            foot = y + h * 0.45
            covers = any(abs(x - a) < 15 and -3 < foot - b < h + 3 for a, b in vgrid.near(x, y)) \
                or any(abs(x - a) < 13 and -6 < foot - b < h + 2 for a, b in fgrid.near(x, y))
            if covers or on_slope(x, foot) or in_place(x, foot, w * 0.4, h * 0.8, 0, True) \
                    or hit(river_all, x, foot, 1.5, 1.5, 1) or hit(road, x, foot, 2, h * 0.3, 1):
                stats["Baum"] += 1
                continue
            tgrid.add(x, foot, (x, foot, w * 0.3, h * 0.8))
        elif GROUND.match(sp):
            _, rx, up, down = next(s for s in SIZE if s[0].match(sp))
            if sp.startswith("marsh_fallen"):
                pass  # Totensümpfe: dicht gewollt
            elif on_slope(x, y, rx * 0.2) or in_place(x, y, rx, up, down, False) or near_village(x, y, rx + 11, up + 5) \
                    or hit(river_big, x, y, rx * 0.45, up * 0.5, down * 0.5) or hit(river_all, x, y, 2, 2, 2) \
                    or hit(road, x, y, rx * 0.45, up * 0.5, down * 0.5) \
                    or any(abs(x - a) < rx + 9 and abs(y - b) < up + 4 for a, b in fgrid.near(x, y)) \
                    or any(abs(x - a) < rx + g and abs(y - b) < (up + 2) for a, b, g in ground_near(ground, x, y)):
                stats["Boden"] += 1
                continue
            if sp.startswith(("rock", "bush", "detail_fallen", "hill")) and any(
                    abs(x - a) < rx + tw and y - up - 1 < b < y + down + th * 0.6 for a, b, tw, th in tgrid.near(x, y)):
                stats["Boden"] += 1
                continue
            if rx > 5:
                ground.append((x, y, rx * 0.35))
        keep.append(ft)

    # Bericht: benannte Orte, die sich gegenseitig überdecken
    clash = []
    for i, a in enumerate(places):
        for b in places[i + 1:]:
            ox = min(a[0] + a[2], b[0] + b[2]) - max(a[0] - a[2], b[0] - b[2])
            oy = min(a[1] + a[4], b[1] + b[4]) - max(a[1] - a[3], b[1] - b[3])
            if ox > 2 and oy > 2:
                clash.append((round(ox * oy), a[5], b[5]))
    print(f"  Aufgeräumt: {len(features):,} -> {len(keep):,} Symbole, {dict(stats)}", flush=True)
    for c in sorted(clash, reverse=True, key=lambda c: c[0]):
        print(f"    Überschneidung {c[0]:>4} px²: {c[1]} / {c[2]}", flush=True)
    return keep


def _order(ft):
    sp = ft["properties"]["sprite"]
    return 0 if FIELDS.match(sp) else 1 if TREES.match(sp) else 2


def ground_near(ground, x, y):
    return (g for g in ground[-600:] if abs(g[0] - x) < 40 and abs(g[1] - y) < 30)
