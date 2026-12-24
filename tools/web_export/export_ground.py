#!/usr/bin/env python3
"""Bodenkarte für die Web-Karte: Wo ist Land, Wasser, Fluss, Straße?

Schreibt .mapcache/web_vectors/ground.bin, halbe Auflösung (4096 x 2816), 2 Bit je Punkt:
0 Land, 1 Meer oder See, 2 Fluss, 3 Straße. Genutzt von web/js/hires_details.js und dem Schaukasten.
Braucht rivers.geojson und roads.geojson aus export_vectors.py.
"""

import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proj  # noqa: E402

CACHE = os.path.join(os.path.dirname(os.path.dirname(HERE)), ".mapcache")
VECTORS = os.path.join(CACHE, "web_vectors")


def draw_lines(img, name, value, width_of):
    d = ImageDraw.Draw(img)
    with open(os.path.join(VECTORS, name), encoding="utf-8") as f:
        for ft in json.load(f)["features"]:
            geo, width = ft["geometry"], width_of(ft["properties"])
            if not width:
                continue
            for part in [geo["coordinates"]] if geo["type"] == "LineString" else geo["coordinates"]:
                d.line([(x / 2, y / 2) for x, y in (proj.lnglat_to_data(*c) for c in part)], fill=value, width=width)


def main():
    water = np.load(os.path.join(CACHE, "import", "water_mask.npy"))
    img = Image.fromarray((water[::2, ::2] > 0).astype(np.uint8))
    draw_lines(img, "roads.geojson", 3, lambda p: 0 if p["kind"] == "fort_wall" else 2)
    draw_lines(img, "rivers.geojson", 2, lambda p: 3 if p["width_tier"] >= 2 else 1)
    a = np.asarray(img).reshape(-1, 4)
    packed = a[:, 0] | (a[:, 1] << 2) | (a[:, 2] << 4) | (a[:, 3] << 6)
    out = os.path.join(VECTORS, "ground.bin")
    packed.astype(np.uint8).tofile(out)
    share = [round(float((np.asarray(img) == i).mean()) * 100, 1) for i in range(4)]
    print(f"[export_ground] {out} | Land, Wasser, Fluss, Straße in %: {share}")


if __name__ == "__main__":
    main()
