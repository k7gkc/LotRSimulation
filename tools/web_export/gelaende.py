#!/usr/bin/env python3
"""
Setzt die eigenen Ergänzungen aus assets/karte_stil/gelaende.json in symbols.geojson: Berge, wo eine Kette eine
Lücke hat, runde Kuppen und dichteren Wald. Beliebig oft aufrufbar, alte Ergänzungen (`eigen`) werden ersetzt.

  python tools/web_export/gelaende.py    nach wege.py, denn auf Wegen und Bächen wächst nichts
"""

import json
import math
import os
import random

import proj
import wege

GELAENDE_JSON = os.path.join(wege.REPO_DIR, "assets", "karte_stil", "gelaende.json")
CELL = 24
ART = {"mtn": ("mountain", 1, 64), "tree": ("forest", 1, 48), "marsh": ("biome_detail", 1, 34)}


def _innen(p, ring):
    inside = False
    for (ax, ay), (bx, by) in zip(ring, ring[1:] + ring[:1]):
        if (ay > p[1]) != (by > p[1]) and p[0] < (bx - ax) * (p[1] - ay) / (by - ay) + ax:
            inside = not inside
    return inside


class Nachbarn:
    """Punkte in einem Raster, damit die Suche nach dem nächsten schnell bleibt."""

    def __init__(self, punkte=()):
        self.zellen = {}
        for p in punkte:
            self.dazu(p)

    def dazu(self, p):
        self.zellen.setdefault((int(p[0] // CELL), int(p[1] // CELL)), []).append(p)

    def frei(self, p, r):
        cx, cy = int(p[0] // CELL), int(p[1] // CELL)
        return all(math.dist(p, q[:2]) >= r for i in (-1, 0, 1) for j in (-1, 0, 1) for q in self.zellen.get((cx + i, cy + j), ()))


def _dicht(line):
    for a, b in zip(line, line[1:]):
        n = max(1, int(math.dist(a, b) / 2))
        yield from ((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(n))


def ergaenzungen(vorhanden):
    """[(x, y, Sprite, Maßstab)] aller Ergänzungen, vorhanden = [(x, y, Sprite)] der übrigen Symbole."""
    with open(GELAENDE_JSON, encoding="utf-8") as f:
        src = json.load(f)
    out = [tuple(b) for b in src["berge"]]
    linien = Nachbarn(p for line in [*wege.fertige_wege().values(), *(pts for _, pts in wege.fluesse())] for p in _dicht(line))
    orte = Nachbarn(wege.orte().values())
    for fl in src["flaechen"]:
        rng, ring = random.Random(fl["saat"]), fl["umriss"]
        gleich = fl["sprite"].split("_")[0]
        ufer = 1.5 if gleich == "marsh" else 5
        nah = Nachbarn((x, y) for x, y, sp, *_ in [*vorhanden, *out] if sp.startswith(gleich))
        eigene = Nachbarn()
        x0, x1 = min(p[0] for p in ring), max(p[0] for p in ring)
        y0, y1 = min(p[1] for p in ring), max(p[1] for p in ring)
        for _ in range(6000):
            p = (rng.uniform(x0, x1), rng.uniform(y0, y1))
            k, sorte = rng.uniform(*fl["massstab"]), rng.randrange(fl["sorten"])
            if not _innen(p, ring) or any(math.dist(p, (fx, fy)) < r for fx, fy, r in src["frei"]):
                continue
            if eigene.frei(p, fl["abstand"]) and nah.frei(p, fl["luecke"]) and linien.frei(p, ufer) and orte.frei(p, 11):
                eigene.dazu(p)
                out.append((round(p[0], 1), round(p[1], 1), f"{fl['sprite']}{sorte}", round(k, 3)))
    return out


def export_gelaende():
    with open(GELAENDE_JSON, encoding="utf-8") as f:
        weg = json.load(f)["weg"]
    features = [f for f in wege._lade("symbols.geojson") if not f["properties"].get("eigen")]
    features = [f for f in features if not (f["properties"]["sprite"].startswith("mtn") and any(math.dist(proj.lnglat_to_data(*f["geometry"]["coordinates"]), w) < 3 for w in weg))]
    vorhanden = [(*proj.lnglat_to_data(*f["geometry"]["coordinates"]), f["properties"]["sprite"]) for f in features + wege._lade("symbols_detail.geojson")]
    neu = ergaenzungen(vorhanden)
    for x, y, sprite, scale in neu:
        cat, tier, priority = ART[sprite.split("_")[0]]
        features.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": list(proj.data_to_lnglat(x, y))}, "properties": {
            "sprite": sprite, "cat": cat, "tier": tier, "min_zoom_k": 0.75, "max_zoom_k": 12.0, "scale": scale,
            "priority": priority, "sort_key": round(y) if cat == "biome_detail" else 20000 + round(y), "eigen": True}})
    wege._schreibe("symbols.geojson", features)
    print(f"[gelaende] {len(neu)} eigene Ergänzungen gesetzt")


if __name__ == "__main__":
    export_gelaende()
