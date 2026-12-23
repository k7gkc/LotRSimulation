#!/usr/bin/env python3
"""Überträgt die Lage der Leuchtfeuer aus atmosphaere.json in die exportierten Kartendaten.

Ein voller Export (tools/web_export/build_all.py) macht das auch, setzt aber alle Symbole der Karte neu.
Aufruf: python tools/leuchtfeuer_setzen.py [Ordner mit symbols.geojson, Standard .mapcache/web_vectors]
"""

import json
import os
import sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(REPO, "tools", "web_export"))
from proj import data_to_lnglat  # noqa: E402

SORT_BASE = 30000  # wie im Export: Orte liegen über der Landschaft


def write(path, data):
    tmp = path + ".neu"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp, path)


def main():
    folder = sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, ".mapcache", "web_vectors")
    with open(os.path.join(REPO, "atmosphaere.json"), encoding="utf-8") as f:
        beacons = json.load(f)["beacons"]
    where = {p["name"]["en"]: p["pos_1x"] for p in beacons["peaks"]}

    moved = 0
    for name in ("symbols.geojson", "symbols_detail.geojson"):
        path = os.path.join(folder, name)
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        hits = [ft for ft in data["features"] if ft["properties"]["sprite"] == "icon_beacon_peak" and ft["properties"].get("name_en") in where]
        for ft in hits:
            x, y = where[ft["properties"]["name_en"]]
            ft["geometry"]["coordinates"] = [round(v, 6) for v in data_to_lnglat(x, y)]
            ft["properties"]["sort_key"] = SORT_BASE + round(y)
        if hits:
            write(path, data)
        moved += len(hits)

    path = os.path.join(folder, "world_data.json")
    with open(path, encoding="utf-8") as f:
        world = json.load(f)
    world["atmosphere"]["beacons"]["peaks"] = beacons["peaks"]
    cities = 0
    for city in world.get("cities", []):
        name = city.get("name_en") or city.get("en")
        if name in where and "x" in city:
            city["x"], city["y"] = where[name]
            cities += 1
    write(path, world)
    print(f"{moved} Leuchtfeuer auf der Karte und {cities} in den Weltdaten gesetzt")
    if moved != len(where):
        sys.exit(f"Erwartet waren {len(where)} Leuchtfeuer")


if __name__ == "__main__":
    main()
