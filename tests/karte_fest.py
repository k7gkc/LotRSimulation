#!/usr/bin/env python3
"""
Paket A.6: Orte, Wege, Furten und Routen der Web-Karte stehen fest.

Prüft gegen die Quellen im Repo:
  1. Jeder benannte Ort steht an seinem eingetragenen Platz (assets/karte_stil/orte.json).
  2. Die Wege der Karte sind genau die aus assets/karte_stil/wege.json.
  3. Furten liegen am Fluss und am Weg, Brücken dort, wo ein Weg einen Fluss kreuzt.
  4. Wer laut Etappe auf einem Weg reist, dessen Route liegt auf diesem Weg.
  5. Keine zwei Wege laufen dicht nebeneinander her.
  6. Wege zu Orten mit Tor laufen durch das gezeichnete Tor.
  7. Keine Route quert einen großen Fluss abseits von Brücke, Furt oder Fähre.
  8. Die eigenen Berge, Kuppen, Wälder und Sümpfe aus gelaende.json sind gesetzt.

  python tests/karte_fest.py             prüfen
  python tests/karte_fest.py --merken    nach einer gewollten Verschiebung die neuen Plätze eintragen

Flussläufe kommen aus den Mod-Daten und stehen nicht im Repo. Ohne diese Daten entfallen die Punkte 2 bis 8.
"""

import json
import math
import os
import sys

REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [REPO_DIR, os.path.join(REPO_DIR, "tools", "web_export")]
import gelaende  # noqa: E402
import proj  # noqa: E402
import wege  # noqa: E402
import wegfinder  # noqa: E402

ORTE_JSON = os.path.join(REPO_DIR, "assets", "karte_stil", "orte.json")
FURTEN = ("Sarn Ford", "Ford of Bruinen", "Fords of Isen")
FURT_NAH = 6.0        # so weit darf eine Furt neben Fluss und Weg liegen (Daten-Pixel), ihre Zeichnung steht etwas tiefer
ROUTE_NAH = 0.6       # so weit darf eine Route neben ihrem Weg liegen
TOR_NAH = 1.5         # so weit darf ein Weg neben dem Tor liegen
ECHTE_FURTEN = ((3298, 1329), (3023, 1251))  # Tharbad und Sarn-Furt: dort geht es durchs Wasser
DOPPELT_NAH = 9.0     # näher beieinander gelten zwei Wege als doppelt ...
DOPPELT_LANG = 35.0   # ... wenn sie so lange nebeneinander herlaufen


def pruefe_orte(errors):
    with open(ORTE_JSON, encoding="utf-8") as f:
        fest = json.load(f)["orte"]
    jetzt = wege.orte()
    for name in sorted(set(fest) | set(jetzt)):
        if name not in jetzt or name not in fest:
            errors.append(f"Ort {name}: {'fehlt auf der Karte' if name in fest else 'steht noch nicht in orte.json'}")
        elif math.dist(fest[name], jetzt[name]) > 0.15:
            errors.append(f"Ort {name}: verschoben von {fest[name]} nach {[round(v, 1) for v in jetzt[name]]}")
    return len(fest)


def pruefe_wege(errors):
    gezeichnet = {f["properties"]["id"]: [proj.lnglat_to_data(*p) for p in f["geometry"]["coordinates"]] for f in wege._lade("roads.geojson")}
    soll = wege.fertige_wege()
    for wid in sorted(set(soll) | set(gezeichnet)):
        a, b = soll.get(wid), gezeichnet.get(wid)
        if not a or not b or len(a) != len(b) or max(math.dist(p, q) for p, q in zip(a, b)) > 0.05:
            errors.append(f"Weg {wid}: die Karte zeigt nicht den Stand aus wege.json, bitte tools/web_export/wege.py laufen lassen")
    return len(soll)


def pruefe_uebergaenge(errors):
    fluesse, linien, orte = [p for _, p in wege.fluesse()], wege.fertige_wege().values(), wege.orte()
    nah = lambda p, lines: min(wege.ort_auf(line, p)[0] for line in lines)
    bruecken = [(f"Brücke bei {x:.0f},{y:.0f}", (x, y)) for x, y, *_ in (
        (*proj.lnglat_to_data(*f["geometry"]["coordinates"]),) for f in wege._lade("symbols_detail.geojson") if f["properties"]["sprite"] == "detail_stone_bridge")]
    for name, p in [(n, orte[n]) for n in FURTEN] + bruecken:
        for was, lines in (("Fluss", fluesse), ("Weg", linien)):
            d = nah(p, lines)
            if d > FURT_NAH:
                errors.append(f"{name}: {d:.1f} Daten-Pixel neben dem {was}")
    return len(bruecken)


def pruefe_tore(errors):
    tore, linien = wege.quelle()["tore"], wege.fertige_wege().values()
    for name, p in tore.items():
        d = min(wege.ort_auf(line, p)[0] for line in linien)
        if d > TOR_NAH:
            errors.append(f"{name}: Der Weg führt {d:.1f} Daten-Pixel am Tor vorbei")
    return len(tore)


def pruefe_fluesse(errors, routen):
    for wer, (_, keys) in routen.items():
        for _, x, y in wegfinder.pruefe([k[1:] for k in keys]):
            if min(math.dist((x, y), f) for f in ECHTE_FURTEN) > 12:
                errors.append(f"Route {wer} quert bei {x:.0f},{y:.0f} einen großen Fluss ohne Brücke oder Furt")


def pruefe_routen(errors):
    with open(os.path.join(wege.VECTORS_DIR, "world_data.json"), encoding="utf-8") as f:
        welt = json.load(f)
    routen = {t["name"]: (t.get("abseits"), [k[:3] for k in t["keyframes"]]) for t in welt["tracks"]}
    routen.update({p["id"]: (p.get("abseits"), [[k["day"], *k["pos_1x"]] for k in p["keyframes"]]) for p in welt["other_paths"]["paths"]})
    pruefe_fluesse(errors, routen)
    n = 0
    for leg, wer in [(leg, wer) for leg in wege.quelle()["etappen"] if "wege" in leg for wer in leg["wer"]]:
        n += 1
        abseits, keys = routen[wer]
        if abseits is None:
            errors.append(f"Route {wer}: Angabe 'abseits' fehlt, bitte export_world_data.py laufen lassen")
            continue
        lines = [wege.fertige_wege()[w] for w in leg["wege"]]
        weit = 0.0
        for a, b in zip(keys, keys[1:]):
            mitte = (a[0] + b[0]) / 2
            if leg["tage"][0] <= mitte <= leg["tage"][1] and not any(s <= mitte <= e for s, e in abseits):
                p = ((a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
                if min(math.dist(p, q) for q in (a[1:], b[1:])) > 0:
                    weit = max(weit, min(wege.ort_auf(line, p)[0] for line in lines))
        # Das kurze Stück vom Ort zum Weg gehört noch nicht zum Weg
        if weit > max(ROUTE_NAH, wege.STAND):
            errors.append(f"Route {wer}, Tag {leg['tage'][0]} bis {leg['tage'][1]}: {weit:.1f} Daten-Pixel neben dem Weg")
    return n


def pruefe_doppelte(errors):
    lines = {w["id"]: wege.fertige_wege()[w["id"]] for w in wege.quelle()["wege"] if w["art"] in ("haupt", "neben", "path")}
    for a in lines:
        for b in lines:
            if a == b:
                continue
            lauf = 0.0
            for p, q in zip(lines[a], lines[a][1:]):
                d = wege.ort_auf(lines[b], q)[0]
                lauf = lauf + math.dist(p, q) if d < DOPPELT_NAH else 0.0
                if lauf > DOPPELT_LANG:
                    errors.append(f"Wege {a} und {b} laufen bei {q[0]:.0f},{q[1]:.0f} nebeneinander her")
                    break


def pruefe_gelaende(errors):
    features = wege._lade("symbols.geojson")
    ist = [(*proj.lnglat_to_data(*f["geometry"]["coordinates"]), f["properties"]["sprite"]) for f in features if f["properties"].get("eigen")]
    rest = [(*proj.lnglat_to_data(*f["geometry"]["coordinates"]), f["properties"]["sprite"]) for f in features + wege._lade("symbols_detail.geojson") if not f["properties"].get("eigen")]
    soll = gelaende.ergaenzungen(rest)
    if len(ist) != len(soll) or any(a[2] != b[2] or math.dist(a[:2], b[:2]) > 0.05 for a, b in zip(ist, soll)):
        errors.append("Eigenes Gelände ist nicht auf dem Stand von gelaende.json, bitte tools/web_export/gelaende.py laufen lassen")
    return len(soll)


def main():
    if "--merken" in sys.argv:
        with open(ORTE_JSON, "w", encoding="utf-8") as f:
            zeilen = ",\n".join(f"  {json.dumps(n, ensure_ascii=False)}: [{p[0]:.1f}, {p[1]:.1f}]" for n, p in sorted(wege.orte().items()))
            f.write('{\n "_beschreibung": "Endgültiger Platz jedes benannten Ortes der Web-Karte in Daten-Pixeln (8192 x 5632). Geprüft von tests/karte_fest.py, geschrieben mit --merken.",\n "orte": {\n' + zeilen + "\n }\n}\n")
    errors, zahlen = [], {"Orte": 0}
    zahlen["Orte"] = pruefe_orte(errors)
    if os.path.isfile(os.path.join(wege.VECTORS_DIR, "roads.geojson")):
        zahlen["Wege"] = pruefe_wege(errors)
        zahlen["Brücken"] = pruefe_uebergaenge(errors)
        zahlen["Tore"] = pruefe_tore(errors)
        zahlen["Etappen"] = pruefe_routen(errors)
        zahlen["eigene Geländestücke"] = pruefe_gelaende(errors)
        pruefe_doppelte(errors)
    else:
        print("[A.6 Karte] Kartendaten fehlen (.mapcache/web_vectors), nur die Orte geprüft")
    print("[A.6 Karte] " + ", ".join(f"{n} {k}" for k, n in zahlen.items()) + f": {len(errors)} Fehler")
    for e in errors:
        print("  FEHLER:", e)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
