#!/usr/bin/env python3
"""
Sucht einen glaubwürdigen Weg durchs Gelände, wo keine Straße vorgegeben ist.

Die Karte liegt als Raster vor. Jedes Feld kostet so viel, wie es Reisende dort aufhält: Straßen wenig, Wald und
Sumpf mehr, Berge viel. Flüsse kosten beim Durchqueren, der Anduin so viel, dass sich nur Brücken, Furten und
Inseln lohnen. Boote (`art` boot) halten sich umgekehrt ans Wasser. Wo der Weg einer Straße folgt, wird deren
genaue Linie übernommen, damit die Route auf der gezeichneten Straße liegt. Wer Straßen meidet (`art` pfadlos), läuft quer
durchs Land.
"""

import heapq
import json
import math
import os

import numpy as np
from PIL import Image, ImageDraw

import proj
import wege

ZELLE = 3.0                            # Kantenlänge eines Feldes (Daten-Pixel)
X0, Y0, X1, Y1 = 2650, 860, 4900, 2760  # Ausschnitt, in dem Reisen vorkommen
STRASSE = {"haupt": 0.58, "neben": 0.62, "path": 0.72}
FLUSS = {1: 5.0, 2: 14.0, 3: 45.0, 4: 90.0}  # Aufschlag je Daten-Pixel im Fluss
WASSER = 400.0
BERG, WALD, SUMPF, HUEGEL = 9.0, 3.2, 2.6, 1.5
FURTEN = ((3746, 1640),)               # Entfurt: hier queren die Reiter der Mark die Entwasser
UEBERGANG = ("Cair Andros", "Osgiliath")  # hier lässt sich der Anduin auch ohne Straße queren
KURZ = 14.0                            # kürzere Berührungen mit einer Straße sind nur eine Kreuzung
UNEBEN = 0.55                          # so ungleich ist offenes Land, sonst liefe man dort wie am Lineal
NACHBARN = [(i, j, math.hypot(i, j)) for i in range(-2, 3) for j in range(-2, 3) if math.gcd(i, j) == 1]

_KARTE = {}


def _rauschen(w, h):
    """Glattes Rauschen von -0,5 bis 0,5 in zwei Größen, immer dasselbe."""
    rng, out = np.random.default_rng(3018), np.zeros((h, w))
    for weit, anteil in ((26, 0.65), (9, 0.35)):
        grob = Image.fromarray(rng.random((h // weit + 3, w // weit + 3)).astype(np.float32))
        out += anteil * np.array(grob.resize((w, h), Image.BICUBIC))
    return out - 0.5


def _feld(x, y):
    return int((x - X0) / ZELLE), int((y - Y0) / ZELLE)


def _punkt(i, j):
    return X0 + (i + 0.5) * ZELLE, Y0 + (j + 0.5) * ZELLE


def karte():
    """{"land": Kosten, "boot": Kosten, "strasse": {Feld: Weg-id}} für das ganze Raster."""
    if _KARTE:
        return _KARTE
    w, h = int((X1 - X0) / ZELLE), int((Y1 - Y0) / ZELLE)
    raster = lambda p: [((x - X0) / ZELLE, (y - Y0) / ZELLE) for x, y in p]
    kosten = Image.new("F", (w, h), 1.0)
    d = ImageDraw.Draw(kosten)
    symbole = [(*proj.lnglat_to_data(*f["geometry"]["coordinates"]), f["properties"]["sprite"], f["properties"]["scale"]) for f in wege._lade("symbols.geojson")]
    for art, preis, breit, hoch in (("tree", WALD, 5.5, 5.5), ("marsh", SUMPF, 9, 6), ("hill", HUEGEL, 10, 5), ("mtn", BERG, 10, 11)):
        for x, y, sprite, k in symbole:
            if sprite.startswith(art) and X0 < x < X1 and Y0 < y < Y1:
                rx, ry = breit * k / ZELLE, hoch * k / ZELLE
                (cx, cy), = raster([(x, y)])
                d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry * 0.25], fill=preis)
    land = np.array(kosten)
    land *= 1 + UNEBEN * _rauschen(w, h)

    # Wasser: Meer, Seen und breite Ströme aus der Bodenkarte (halbe Auflösung, 2 Bit je Punkt)
    roh = np.fromfile(os.path.join(wege.VECTORS_DIR, "ground.bin"), dtype=np.uint8)
    boden = np.stack([(roh >> s) & 3 for s in (0, 2, 4, 6)], axis=1).reshape(2816, 4096)
    ii, jj = np.meshgrid(np.arange(w), np.arange(h))
    nass = boden[((Y0 + (jj + 0.5) * ZELLE) / 2).astype(int), ((X0 + (ii + 0.5) * ZELLE) / 2).astype(int)] == 1
    strom = Image.new("I", (w, h), 0)
    ds = ImageDraw.Draw(strom)
    for tier, pts in sorted(wege.fluesse(), key=lambda f: f[0]):
        ds.line(raster(pts), fill=int(tier), width=2)  # zwei Felder breit, sonst schlüpft man schräg hindurch
    strom = np.array(strom)
    boot = np.full((h, w), 14.0, dtype=np.float32)
    for tier, preis in FLUSS.items():
        land[strom == tier] += preis
        boot[strom == tier] = {1: 2.2, 2: 1.4, 3: 1.1, 4: 1.0}[tier]
    land[nass] = WASSER
    ufer = nass & ~(np.roll(nass, 2, 0) & np.roll(nass, -2, 0) & np.roll(nass, 2, 1) & np.roll(nass, -2, 1))
    boot[nass] = 1.0
    boot[ufer] = 1.35  # lieber in der Mitte als am Ufer entlang

    pfadlos = land.copy()  # für alle, die Straßen meiden
    strasse = {}
    for weg in wege.quelle()["wege"]:
        preis = STRASSE.get(weg["art"])
        for p in wege.fertige_wege()[weg["id"]] if preis else ():
            i, j = _feld(*p)
            if 0 <= i < w and 0 <= j < h:
                land[j, i] = min(preis, land[j, i])
                strasse.setdefault((i, j), weg["id"])
    orte = wege.orte()
    for p in [orte[n] for n in UEBERGANG] + list(FURTEN):
        i, j = _feld(*p)
        land[j - 1:j + 2, i - 5:i + 6] = np.minimum(land[j - 1:j + 2, i - 5:i + 6], 2.0)
    _KARTE.update(land=land.tolist(), pfadlos=pfadlos.tolist(), boot=boot.tolist(), strasse=strasse, w=w, h=h)
    return _KARTE


def _suche(start, ziel, art):
    k = karte()
    kosten, w, h = k[art], k["w"], k["h"]
    a, z = _feld(*start), _feld(*ziel)
    billig = 1.0 if art == "boot" else 0.55
    offen, bisher, woher = [(0.0, a)], {a: 0.0}, {}
    fertig = set()
    while offen:
        _, hier = heapq.heappop(offen)
        if hier in fertig:
            continue
        if hier == z:
            break
        fertig.add(hier)
        i, j = hier
        c0, g0 = kosten[j][i], bisher[hier]
        for di, dj, weit in NACHBARN:
            n = (i + di, j + dj)
            if n in fertig or not (0 <= n[0] < w and 0 <= n[1] < h):
                continue
            c1 = kosten[n[1]][n[0]]
            if weit > 2:  # Rösselsprung: auch die Felder dazwischen zählen
                c1 = max(c1, kosten[j + int(dj / 2)][i + int(di / 2)], kosten[n[1] - int(dj / 2)][n[0] - int(di / 2)])
            g = g0 + weit * 0.5 * (c0 + c1)
            if g < bisher.get(n, math.inf):
                bisher[n], woher[n] = g, hier
                heapq.heappush(offen, (g + billig * math.hypot(n[0] - z[0], n[1] - z[1]), n))
    pfad = [z]
    while pfad[-1] != a:
        pfad.append(woher[pfad[-1]])
    return pfad[::-1]


def _weich(pts, runden):
    """Aus der Treppe des Rasters wird ein ruhiger Bogen, die Enden bleiben fest."""
    if len(pts) < 3:
        return pts
    for _ in range(runden):
        pts = [pts[0]] + [tuple((a[n] + 2 * b[n] + c[n]) / 4 for n in (0, 1)) for a, b, c in zip(pts, pts[1:], pts[2:])] + [pts[-1]]
    return pts


_GEFUNDEN = {}


def weg(start, ziel, art="land"):
    """[(Punkte, auf der Straße?)] von start nach ziel."""
    key = (tuple(start), tuple(ziel), art)
    if key in _GEFUNDEN:
        return _GEFUNDEN[key]
    felder = _suche(start, ziel, art)
    strasse = karte()["strasse"] if art == "land" else {}
    laeufe = []  # [Weg-id oder None, [Felder]]
    for f in felder:
        wid = strasse.get(f)
        if laeufe and laeufe[-1][0] == wid:
            laeufe[-1][1].append(f)
        else:
            laeufe.append([wid, [f]])
    # Lücken von ein, zwei Feldern im selben Weg schließen, bloße Kreuzungen verwerfen
    glatt = []
    for wid, fs in laeufe:
        if wid is None and len(fs) <= 2 and glatt and glatt[-1][0]:
            glatt[-1][1].extend(fs)
        elif glatt and glatt[-1][0] == wid:
            glatt[-1][1].extend(fs)
        else:
            glatt.append([wid, list(fs)])
    teile = []
    for wid, fs in glatt:
        pts = [_punkt(*f) for f in fs]
        if wid:
            line = wege.fertige_wege()[wid]
            stueck = wege._stueck(line, wege.ort_auf(line, pts[0])[1], wege.ort_auf(line, pts[-1])[1])
            if wege._laengen(stueck)[-1] >= KURZ:
                teile.append([True, stueck])
                continue
        if teile and not teile[-1][0]:
            teile[-1][1].extend(pts)
        else:
            teile.append([False, pts])
    out = []
    for n, (auf, pts) in enumerate(teile):
        if not auf:
            vor = tuple(start) if n == 0 else teile[n - 1][1][-1]
            nach = tuple(ziel) if n == len(teile) - 1 else teile[n + 1][1][0]
            pts = [vor] + _nur_zwischen(pts, vor, nach) + [nach]
            pts = wege._vereinfacht(_weich(pts, 2 if art == "boot" else 7), 0.3)
        out.append((pts, auf))
    if out[0][1]:
        out.insert(0, ([tuple(start), out[0][0][0]], False))
    if out[-1][1]:
        out.append(([out[-1][0][-1], tuple(ziel)], False))
    _GEFUNDEN[key] = out
    return out


def _nur_zwischen(pts, a, b):
    """Erste und letzte Feldmitten dicht an den festen Enden weglassen, sonst zuckt die Linie dort."""
    return [p for p in pts if math.dist(p, a) > ZELLE * 1.2 and math.dist(p, b) > ZELLE * 1.2]


def reise(start, ziel, ueber, art, a, b):
    """
    Ganze Etappe über die Punkte `ueber` ([x, y] oder [x, y, Tag]): ([(Tag, x, y)], [[Tag, Tag], ...] abseits der Wege).
    Zwischen zwei bekannten Tagen läuft die Zeit mit der Strecke.
    """
    halte = [(*start, a)] + [(*u, None) if len(u) == 2 else tuple(u) for u in ueber] + [(*ziel, b)]
    pts, auf, fest = [tuple(start)], [], [(0, a)]
    for p, q in zip(halte, halte[1:]):
        teile = [([p[:2], q[:2]], False)] if art == "flug" else weg(p[:2], q[:2], art)
        for line, strasse in teile:
            for c in line:
                if math.dist(c, pts[-1]) > 0.05:
                    pts.append(tuple(c))
                    auf.append(strasse)
        if q[2] is not None:
            fest.append((len(pts) - 1, q[2]))
    cum = wege._laengen(pts)
    tage = [a] * len(pts)
    for (i0, t0), (i1, t1) in zip(fest, fest[1:]):
        for i in range(i0, i1 + 1):
            tage[i] = t0 + (t1 - t0) * (cum[i] - cum[i0]) / ((cum[i1] - cum[i0]) or 1)
    abseits, i = [], 0
    while i < len(auf):
        j = i
        while j < len(auf) and auf[j] == auf[i]:
            j += 1
        if not auf[i] and (cum[j] - cum[i] > wege.STAND or art != "land"):
            abseits.append([tage[i], tage[j]])
        i = j
    return [(t, *p) for t, p in zip(tage, pts)], abseits


def pruefe(pts):
    """[(Fluss-Stufe, x, y)]: wo eine Linie abseits von Brücke, Furt und Straße einen großen Fluss quert."""
    grid = {}
    for tier, line in wege.fluesse():
        if tier >= 3:
            for a, b in zip(line, line[1:]):
                grid.setdefault((int(a[0] // 32), int(a[1] // 32)), []).append((a, b, tier))
    out = []
    for a, b in zip(pts, pts[1:]):
        n = max(1, int(math.dist(a, b) / 24))
        for s in range(n):
            p = tuple(a[k] + (b[k] - a[k]) * s / n for k in (0, 1))
            q = tuple(a[k] + (b[k] - a[k]) * (s + 1) / n for k in (0, 1))
            cx, cy = int(p[0] // 32), int(p[1] // 32)
            for r, t, tier in {id(e): e for i in (-1, 0, 1) for j in (-1, 0, 1) for e in grid.get((cx + i, cy + j), ())}.values():
                hit = wege.schnitt(p, q, r, t)
                if hit:
                    out.append((tier, *hit))
    return out


if __name__ == "__main__":
    print(json.dumps({"Felder": karte()["w"] * karte()["h"]}))
