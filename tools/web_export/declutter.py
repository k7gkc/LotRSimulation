#!/usr/bin/env python3
"""Räumt die Symbole der Web-Karte auf, damit sich Zeichnungen nicht störend überdecken.

Jedes Symbol bekommt einen Fußpunkt und einen Platzbedarf in Daten-Pixeln. Die Regeln:
  - Benannte Orte haben Vorrang. Was davor oder darauf stünde, fällt weg, Berge dahinter bleiben.
  - Nichts steht auf einem Berghang, in einem Fluss, auf einer Straße oder auf einem Dorf.
  - Nur Eis, Schiffe und Sümpfe berühren Wasser, alles andere hält Abstand vom Ufer.
  - Felder füllen, was zwischen Ufern, Straßen und Dörfern frei ist (fields.py).
  - Dörfer und Ruinen rücken auf den nächsten freien Platz, erst wenn es keinen gibt, fallen sie weg.
Gilt für die Übersichts-Bilder und die Vektor-Zeichnungen gleichermaßen.
"""

import json
import math
import os
import re
from collections import Counter, defaultdict

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from fields import build_fields, paint_fields

TREE_SCALE = 0.68   # Bäume neben Häusern
LOG_SCALE = 0.3     # Umgestürzte Stämme
GROUND_DY = 8.0     # wie in web/js/hires_places.js: Fußpunkt der landmark_-Symbole
MTN_FOOT = 0.44     # wie in web/js/hires_art.js: Mitte bis Fuß, Anteil der Höhe
MASK_SCALE = 1      # Pixel je Daten-Pixel in den Fluss- und Straßenmasken

TREES = re.compile(r"^(tree_|dead_tree|detail_tall_pine|detail_gnarled_oak|detail_mallorn_flet)")
MOUNTAINS = re.compile(r"^(mtn_|detail_alpine_crag)")
MOVABLE = re.compile(r"^(village|ruin_|relic_|barrow_|orc_camp|angmar_spire|elven_spire|detail_standing_stones)")
GROUND = re.compile(r"^(dune|marsh|oasis|mordor_|hill|desert_mesa|rock|bush|grass|detail_fallen_log)")
STANDARD = re.compile(r"^(landmark_atlas_|icon_village_dot|icon_ford_mark|icon_beacon_peak)")
# halbe Breite, Höhe über und unter dem Fußpunkt
SIZE = (
    (re.compile(r"^village"), 13.0, 7.0, 5.0),
    (re.compile(r"^(ruin_|relic_|barrow_|angmar|elven_sp|detail_standing)"), 10.0, 8.0, 4.0),
    (re.compile(r"^orc_camp"), 11.0, 6.0, 4.0),
    (re.compile(r"^dune"), 19.0, 4.0, 5.0),
    (re.compile(r"^(marsh|oasis)"), 10.0, 5.0, 5.0),
    (re.compile(r"^mordor_"), 9.0, 4.0, 4.0),
    (re.compile(r"^(hill|desert_mesa)"), 14.0, 9.0, 3.0),
    (re.compile(r""), 4.0, 4.0, 2.0),
)


def place_sizes(js_paths):
    """{Sprite oder englischer Name: (halbe Breite, oben, unten)} aus den Tabellen in hires_places.js und areas/*/places.js."""
    out = {}
    for path in js_paths:
        with open(path, encoding="utf-8") as f:
            text = f.read()
        for m in re.finditer(r'^  "?([^":\n]+)"?: \{ draw: .*scale: ([\d.]+), up: (\d+), down: (\d+)(?:, half: (\d+))?', text, re.M):
            s = float(m[2])
            out[m[1]] = (float(m[5] or 20) * s, float(m[3]) * s, float(m[4]) * s)
    return out


class Grid:
    def __init__(self, cell=64.0):
        self.cell, self.d = cell, defaultdict(list)

    def add(self, x, y, item):
        self.d[(int(x // self.cell), int(y // self.cell))].append(item)

    def items(self):
        return (i for items in self.d.values() for i in items)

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


def declutter(features, xy_of, set_xy, sprite_json, places_js, rivers, roads, water_mask, field_zones, vine_spots, make_field):
    """Gibt die bereinigte Liste zurück. xy_of/set_xy rechnen zwischen Feature und Daten-Pixeln um.

    make_field(parzelle) macht aus einer Parzelle aus fields.py ein Feature.
    """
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
        # Standard-Sprites und Rabenberg haben je Ort eigene Zeichnungen, siehe specOf in hires_places.js
        key = p.get("name_en") if STANDARD.match(sp) and p.get("name_en") in psize else sp
        if sp == "landmark_barad_dur":
            box = (17.0, 44.0, 4.0)  # wie BARAD_DUR_SCALE in hires_art.js
            gy = 10.0
        elif sp == "mtn_volcano":
            box, gy = (49.0, 58.0, 6.0), 19.0
        elif key in psize and p["cat"] in ("landmark", "poi", "closeup_landmark") and (sp != "icon_beacon_peak" or key == "Ravenhill"):
            box, gy = psize[key], 0.0 if sp.startswith("icon_") else GROUND_DY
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
    # Einzelberge (Caradhras, Gundabad, Erebor ...) stehen frei: davor und direkt daneben nichts Hohes
    heroes = []
    for ft in features:
        p = ft["properties"]
        if p["cat"] == "hero_mountain" and MOUNTAINS.match(p["sprite"]) and p["sprite"] != "mtn_volcano":
            x, y = xy_of(ft)
            w, h = size(p)
            heroes.append((x, y + h * MTN_FOOT, w, h))

    def height_before_hero(x, foot):
        """Erlaubte Höhe: Vorberge dürfen nur den Fuß eines Einzelbergs verdecken. None: keine Grenze."""
        room = [foot - hf + h * 0.26 for hx, hf, w, h in heroes if abs(x - hx) < w * 0.44 and -h * 0.12 < foot - hf < h * 0.62]
        return min(room, default=None)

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
        fixed = p.pop("fest", False)
        if not hero:
            room = height_before_hero(x, foot)
            if room is not None and h > room:
                if room < h * 0.5:
                    stats["Berg vor Einzelberg"] += 1
                    continue
                k = room / h  # kleiner zeichnen, der Fuß bleibt, wo er ist
                p["scale"] = round(p["scale"] * k, 3)
                w, h = w * k, h * k
                set_xy(ft, x, foot - h * MTN_FOOT)
                stats["Vorberg verkleinert"] += 1
            if fixed:
                pass
            elif in_place(x, foot, w * 0.36, h * 0.8, 0, True):
                stats["Berg vor Ort"] += 1
                continue
            # Straßen brauchen einen sichtbaren Pass
            if not fixed and hit(road_main, x, foot, w * 0.2, h * 0.42, 1):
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

    # 3. Felder zwischen allem, was schon steht
    img = Image.new("L", (shape[1], shape[0]), 0)
    d = ImageDraw.Draw(img)
    for x, foot, hw, up, down, _ in places:
        d.ellipse([x - hw, foot - up * 0.55, x + hw, foot + down + 2], fill=255)
    for x, y in vgrid.items():
        d.ellipse([x - 13, y - 7, x + 13, y + 7], fill=255)
    for x, foot, hw, h in peaks:
        d.polygon([(x - hw * 1.15, foot + 2), (x, foot - h), (x + hw * 1.15, foot + 2)], fill=255)
    for pr, pts in rivers:
        d.line([tuple(p) for p in pts], fill=255, width=2 + 2 * pr["width_tier"])
    for pr, pts in roads:
        d.line([tuple(p) for p in pts], fill=255, width=5 if pr["kind"] == "haupt" else 3)
    shore = Image.fromarray((water_mask > 0).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7))
    fields = build_fields(field_zones, vine_spots, (np.asarray(img) > 0) | (np.asarray(shore) > 0))
    keep.extend(make_field(f) for f in fields)
    img = Image.new("L", (shape[1], shape[0]), 0)
    paint_fields(ImageDraw.Draw(img), fields)
    field_mask = np.asarray(img) > 0
    stats["Parzelle"] = len(fields)

    # 4. Bäume, dann Boden
    tgrid = Grid()
    ground = []
    for ft in sorted(later, key=_order):
        p = ft["properties"]
        sp = p["sprite"]
        x, y = xy_of(ft)
        if TREES.match(sp):
            w, h = size(p)
            foot = y + h * 0.45
            covers = any(abs(x - a) < 15 and -3 < foot - b < h + 3 for a, b in vgrid.near(x, y)) \
                or hit(field_mask, x, foot, 2.5, 1.5, 1) or hit(water_mask, x, foot, 2.5, 2, 2)
            if covers or on_slope(x, foot) or in_place(x, foot, w * 0.4, h * 0.8, 0, True) \
                    or hit(river_all, x, foot, 1.5, 1.5, 1) or hit(road, x, foot, 2, h * 0.3, 1):
                stats["Baum"] += 1
                continue
            tgrid.add(x, foot, (x, foot, w * 0.3, h * 0.8))
        elif GROUND.match(sp):
            _, rx, up, down = next(s for s in SIZE if s[0].match(sp))
            if sp.startswith("marsh_fallen"):
                pass  # Totensümpfe: dicht gewollt
            elif not sp.startswith("marsh") and hit(water_mask, x, y, rx + 1, up * 0.6, down + 1):
                stats["Boden im Wasser"] += 1
                continue
            elif on_slope(x, y, rx * 0.2) or in_place(x, y, rx, up, down, False) or near_village(x, y, rx + 11, up + 5) \
                    or hit(river_big, x, y, rx * 0.45, up * 0.5, down * 0.5) or hit(river_all, x, y, 2, 2, 2) \
                    or hit(road, x, y, rx * 0.45, up * 0.5, down * 0.5) \
                    or hit(field_mask, x, y, rx, up * 0.6, down) \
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
    return 0 if TREES.match(sp) else 1


def ground_near(ground, x, y):
    return (g for g in ground[-600:] if abs(g[0] - x) < 40 and abs(g[1] - y) < 30)
