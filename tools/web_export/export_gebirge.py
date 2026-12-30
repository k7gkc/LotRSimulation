#!/usr/bin/env python3
"""Formt die Gebirge der Web-Karte: aus Höhenmodell und TERRAIN in web/js/gebirge/*/gebirge.js wird, wo Berge stehen und
wie hoch sie sind. berge.py baut dort einzelne Berge, je Gebirge in eigener Gestalt: im Kern dicht
und durch Grate verbunden, außen einzeln. Danach schneidet Wasser Rinnen und Seitengrate ein. Auch die Tafelberge der Wüste stehen hier.

Flüsse, Wege und Orte der Karte bleiben frei: Kein Berg verdeckt sie.

Schreibt .mapcache/web_vectors/gebirge.bin (kleinste Stelle zuerst):
  32 x 22 int16         Nummer der Kachel zu je 256 Daten-Pixeln, -1 ohne Berge
  n x 264 x 264 uint16  Höhe in 1/1000 Daten-Pixeln, 4 Pixel Rand, je Reihe als Unterschied zum linken Nachbarn
  512 x 352 uint8       255, wo ein runder Hügel der Ebene steht, je Feld von 16 Daten-Pixeln
  2048 x 1408 uint16    Hebung im Land zwischen den Gebirgen in 1/1000 Daten-Pixeln, siehe landschaft.py. Sie kommt zur Höhe dazu
  2048 x 1408 uint16    Gestalt des Bodens dort in 1/1000, um 4 angehoben
  2048 x 1408 uint8     Moor, 0 bis 255
  4096 x 2816 x 2 uint8 Gefälle nach Osten und Süden, 128 ist eben, dazwischen Hochzahl 0,6
  4096 x 2816 uint8     Höhe in 1/8 Daten-Pixeln für hires_worker.js, damit Zeichnungen auf dem Hang stehen

Ein Arbeitsordner (.mapcache ist dort ein Verweis oder .gelaende/ gibt es schon) schreibt nach .gelaende/ im eigenen Ordner, nie in den gemeinsamen
Cache. web/server.py nimmt diese Datei, wenn es sie gibt. So sieht jede Sitzung ihr eigenes Gelände.

  python tools/web_export/export_gebirge.py                         ganze Karte, etwa 50 Sekunden
  python tools/web_export/export_gebirge.py teil x0,y0,x1,y1        nur dieser Ausschnitt, der Rest bleibt
  python tools/web_export/export_gebirge.py probe x0,y0,x1,y1 a.png Testbild ohne Export
  python tools/web_export/export_gebirge.py rundblick x0,y0,x1,y1 a.png  der fertige Ausschnitt aus vier Richtungen
  python tools/web_export/export_gebirge.py land                    nur das Gelände zwischen den Bergen neu, Berge bleiben, wenige Sekunden
  python tools/web_export/export_gebirge.py orte                    merkt den Boden unter neuen 3D-Orten, damit er bei Umbauten bleibt
  python tools/web_export/export_gebirge.py quellen x0,y0,x1,y1     Bachanfänge im Gebirge mit Richtung und Umgebung

Braucht .mapcache/import und die Dateien aus export_vectors.py und export_world_data.py.
"""

import fcntl
import heapq
import glob
import json
import multiprocessing
import os
import re
import sys
import time

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
CACHE = os.path.join(REPO, ".mapcache")
VEC = os.path.join(CACHE, "web_vectors")
sys.path.insert(0, HERE)
from berge import STIL, bauen  # noqa: E402
from proj import lnglat_to_data  # noqa: E402

EIGEN = os.path.join(REPO, ".gelaende")
OUT = os.path.join(EIGEN if os.path.islink(CACHE) or os.path.isdir(EIGEN) else VEC, "gebirge.bin")
DATA_W, DATA_H = 8192, 5632
NB = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
VOLL = 22000.0      # so viele Höheneinheiten über dem Talboden ist ein höchster Gipfel
KLASSE = {"huegel": 8, "gebirge": 9, "vulkan": 11}
TALBODEN = 40       # Umkreis in Daten-Pixeln, in dem der Talboden gesucht wird
HUB = 13.0          # so viele Daten-Pixel ragt der höchste Gipfel nach oben
FEUER = (12.5, 19)  # Höhe und halbe Breite eines Leuchtfeuer-Bergs, sein Gipfel liegt genau unter dem Holzstoß


def weich(a, sigma):
    """Gauß-Filter auf einem float32-Feld, achsenweise, ohne SciPy."""
    r = int(np.ceil(sigma * 3))
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2).astype(np.float32)
    k /= k.sum()
    for achse in (0, 1):
        pad = [(r, r) if i == achse else (0, 0) for i in (0, 1)]
        b, out = np.pad(a, pad, mode="edge"), np.zeros_like(a)
        for i, w in enumerate(k):
            out += w * (b[i:i + a.shape[0]] if achse == 0 else b[:, i:i + a.shape[1]])
        a = out
    return a


def halb(a):
    return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4


def gelaende_daten():
    """TERRAIN aller Gebirge. Die Dateien sind reine Daten, nur Mordor benutzt vier Kurzformen."""
    kurz = {
        "grat": lambda w, *p: {"kind": "grat", "w": w, "pts": p}, "tal": lambda w, *p: {"kind": "tal", "w": w, "pts": p},
        "gipfel": lambda x, y, r, h: {"kind": "gipfel", "at": [x, y], "r": r, "h": h}, "kar": lambda x, y, r, h: {"kind": "kar", "at": [x, y], "r": r, "h": h},
    }
    out = []
    for f in sorted(glob.glob(os.path.join(REPO, "web/js/gebirge/*/gebirge.js"))):
        s = open(f, encoding="utf-8").read()
        m = re.search(r"export const TERRAIN = (\[.*?\n?\]);", s, re.S)
        t = re.sub(r"/\*.*?\*/", "", re.sub(r"//[^\n]*", "", m.group(1)), flags=re.S)
        out += eval(re.sub(r"\b(kind|pts|at|w|r|h|e|k|steil|dicht|rau|tal|form|breit|tief|grate|rippen|zack|bieg|hang|neig|stufe|sattel|klein|max|zwilling|platt|rund|arten|frei|rand|wand|saum|hoch|wege|mal|kuppe|n)\s*:", r'"\1":', t), {"__builtins__": {}}, kurz)
    return out


def formen(hoehe, mask, d, terrain):
    """Trägt TERRAIN ins Höhenmodell ein (Felder: web/js/gebirge/README.md), auf dem Raster mit d Daten-Pixeln. hoehe in Einheiten von 22000."""
    H, W = hoehe.shape
    for t in terrain:
        k = t["kind"]
        if k in ("spitze", "ruecken", "hoch", "art", "gestalt", "schlucht", "insel", "fels", "grund", "fuss", "rampe", "tunnel", "hub"):
            continue  # wirken erst auf die fertige Ausgangsform, siehe rechnen()
        pts = t.get("pts") or [t["at"]]
        r = t.get("r", t.get("w"))
        rr = (max(r) if isinstance(r, (list, tuple)) else r) * 2.2
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        i0, i1 = max(0, int((min(xs) - rr) / d)), min(W, int((max(xs) + rr) / d) + 2)
        j0, j1 = max(0, int((min(ys) - rr) / d)), min(H, int((max(ys) + rr) / d) + 2)
        if i1 <= i0 or j1 <= j0:
            continue
        x = ((np.arange(i0, i1) + 0.5) * d)[None, :]
        y = ((np.arange(j0, j1) + 0.5) * d)[:, None]
        hs, ms = hoehe[j0:j1, i0:i1], mask[j0:j1, i0:i1]
        if k in ("grat", "tal"):
            best, hh = np.full(hs.shape, 1e9), np.zeros(hs.shape)
            for a, b in zip(pts, pts[1:]):
                ax, ay, ah = (*a, 0)[:3]
                bx, by, bh = (*b, 0)[:3]
                dx, dy = bx - ax, by - ay
                tt = np.clip(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy or 1), 0, 1)
                q = np.hypot(x - ax - tt * dx, y - ay - tt * dy)
                nah = q < best
                best, hh = np.where(nah, q, best), np.where(nah, ah + (bh - ah) * tt, hh)
            if k == "grat":
                q = np.maximum(0, 1 - best / (t["w"] * 2))
                hs += (hh * q ** 1.3 * 1000 / VOLL).astype(np.float32)
                np.maximum(ms, np.minimum(1, q * 2.2), out=ms, casting="same_kind")
            else:
                q = np.clip(2 - best / t["w"], 0, 1)
                hs -= (hh * q * q * (3 - 2 * q) * 1000 / VOLL).astype(np.float32)
        elif k == "frei":
            rx, ry = r if isinstance(r, (list, tuple)) else (r, r)
            q = np.clip((np.hypot((x - pts[0][0]) / rx, (y - pts[0][1]) / ry) - 0.8) / 0.6, 0, 1)
            ms *= (q * q * (3 - 2 * q)).astype(np.float32)
        else:
            q = np.hypot(x - pts[0][0], y - pts[0][1]) / r
            if k == "gipfel":
                q = np.maximum(0, 1 - q)
                hs += (t["h"] * q ** 1.4 * 1000 / VOLL).astype(np.float32)
                np.maximum(ms, np.minimum(1, q * 2.2), out=ms, casting="same_kind")
            else:
                hs -= (t["h"] * np.maximum(0, 1 - q ** 2) * 1000 / VOLL).astype(np.float32)
    np.maximum(hoehe, 0, out=hoehe)


def feste_linien(d, W, H, gipfel, terrain):
    """Raster der Flüsse (1), Wege (2) und Orte (3)."""
    im = Image.new("L", (W, H), 0)
    dr = ImageDraw.Draw(im)
    lade = lambda f: json.load(open(os.path.join(VEC, f + ".geojson"), encoding="utf-8"))["features"]
    P = lambda l: [tuple(v / d for v in lnglat_to_data(*c)) for c in l]
    for f in lade("symbols") + lade("symbols_detail"):
        p = f["properties"]
        if p.get("name_de") and p["cat"] in ("landmark", "village", "ruin", "vignette"):
            x, y = lnglat_to_data(*f["geometry"]["coordinates"])
            r = 7
            if any(max(abs(a - x), abs(b - y)) < min(26, r0 + 9) for a, b, r0, *_ in gipfel):
                if min(max(abs(a - x), abs(b - y)) for a, b, *_ in gipfel) > 3:  # der Ort lehnt sich an seinen Berg, nur davor bleibt es frei
                    dr.ellipse([(x - 4) / d, (y - 0.5) / d, (x + 4) / d, (y + 2) / d], fill=3)
                continue
            dr.ellipse([(x - r) / d, (y - r * 0.5) / d, (x + r) / d, (y + r * 0.8) / d], fill=3)
    for t in terrain:  # vor Toren und Höhlen steht kein anderer Berg
        if t["kind"] == "ruecken":
            x, y = t["at"]
            dr.ellipse([(x - 5) / d, y / d, (x + 5) / d, (y + 3) / d], fill=3)
    unten = [t for t in terrain if t["kind"] == "tunnel"]  # hier führt der Weg unter dem Berg hindurch und hält nichts frei
    for f in lade("roads"):
        if f["properties"]["kind"] != "fort_wall":
            l = P(f["geometry"]["coordinates"])
            for a, b in zip(l, l[1:]):
                if not any(np.hypot((a[0] + b[0]) / 2 * d - t["at"][0], (a[1] + b[1]) / 2 * d - t["at"][1]) < t["r"] for t in unten):
                    dr.line([a, b], fill=2, width=max(1, round(3 / d)))
    for f in lade("water"):
        g, k = f["geometry"], f["properties"]["kind"]
        if g["type"] == "Polygon":
            dr.polygon(P(g["coordinates"][0]), fill=1)
        elif k == "stream":
            for l in g["coordinates"]:
                dr.line(P(l), fill=1, width=max(1, round(2 / d)))
    return np.asarray(im)


def spitzen(terrain):
    """Berge mit fester Höhe: [x, y, halbe Breite, Höhe, Schärfe]. Dazu die Leuchtfeuer, ihr Gipfel liegt unter dem Holzstoß."""
    welt = json.load(open(os.path.join(VEC, "world_data.json"), encoding="utf-8"))
    h, r = FEUER
    eigene = [(*t["at"], t["r"], t["h"], t.get("e", 1.15)) for t in terrain if t["kind"] == "spitze"]
    eigene += [(t["at"][0], t["at"][1] - 0.6 * t["h"], t["h"] * 1.2, t["h"], 1.05) for t in terrain if t["kind"] == "ruecken"]
    return eigene + [(p["pos_1x"][0], p["pos_1x"][1] + 2.5 + h, r, h, 1.15) for p in welt["atmosphere"]["beacons"]["peaks"]]


def leuchtberge(h, fest):
    """Unter jedem Leuchtfeuer steht ein eigener Berg in voller Höhe, sonst schwebt der Holzstoß über der Ebene. Abtrag und
    Sichtgrenze nehmen den Vorbergen sonst die Hälfte. Wege und Wasser am Fuß bleiben frei."""
    welt = json.load(open(os.path.join(VEC, "world_data.json"), encoding="utf-8"))
    hoch, r = FEUER
    platz = np.clip(1 - weich(np.asarray(Image.fromarray((((fest == 1) | (fest == 2)) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))).astype(np.float32) / 255, 1.6) * 1.6, 0, 1)
    for n, p in enumerate(welt["atmosphere"]["beacons"]["peaks"]):
        x, y = p["pos_1x"][0], p["pos_1x"][1] + 2.5 + hoch
        R = int(r * 1.5)
        s = (slice(int(y) - R, int(y) + R + 1), slice(int(x) - R, int(x) + R + 1))
        jj, ii = np.ogrid[s[0], s[1]]
        dx, dy = ii - x, (jj - y) * 1.15
        a, q = np.arctan2(dy, dx), np.hypot(dx, dy) / r
        grat = 0.5 + 0.5 * np.cos(a * (4 + n % 2) + n * 1.7 + 1.6 * q)  # vier, fünf Rücken laufen in die Vorberge aus
        q = q * (1.28 - 0.42 * grat * np.clip(q * 3, 0, 1))
        berg = np.minimum(hoch * np.clip(1 - q, 0, 1) ** 1.05, hoch - 0.9) + 0.4 * (1 - np.clip(q, 0, 1)) * np.cos(a * 11 + n) * np.clip(q * 4, 0, 1)
        frei = np.where(q < 0.3, 1, platz[s])
        h[s] = np.maximum(np.where(q < 0.45, np.minimum(h[s], berg), h[s]), berg * frei)
    return h


def vulkan(h):
    """Der Schicksalsberg. Dieselbe Formel wie doomHeight in web/js/hires_doom.js, denn dort hängen Lava und Straße an ihr."""
    ax, ay, hoch, glut, rand = 4309, 1809, 30.0, 27.0, 4.6
    s = (slice(ay - 34, ay + 35), slice(ax - 34, ax + 35))
    y, x = np.mgrid[-34:35, -34:35].astype(np.float32)
    a, r = np.arctan2(y, x), np.hypot(x, y)
    t = np.clip((r - rand) / (28 - np.where(y > 0, 13, 4) * np.sin(a) ** 2 - rand), 0, 1)
    kante = (0.9 * np.sin(3 * a + 0.5) + 0.6 * np.sin(7 * a + 2)) * (1 - t) ** 8
    rippe = np.cos(9 * a + 1.4 * np.sin(2 * a + 0.6) + 2.2 * t) * 1.5 * np.sin(np.pi * t ** 0.7)
    berg = np.maximum(hoch * (1 - t) ** 2 + kante + rippe * (1 - 0.4 * t), 0)
    berg = np.where(r < rand, glut + (berg - glut) * np.clip(r / rand, 0, 1) ** 3, berg)
    h[s] = np.where(t < 1, np.maximum(berg, np.where(t < 0.8, 0, h[s])), h[s])
    return h


def kuppen():
    """Die runden Hügel der Ebene [(x, Mitte, Breite)]: Symbole der Kartendaten und EXTRA_HILLS aus web/js/hires_worker.js."""
    aus = []
    for f in json.load(open(os.path.join(VEC, "symbols.geojson"), encoding="utf-8"))["features"]:
        p = f["properties"]
        if p["sprite"].startswith("hill") and not p.get("name_de"):
            aus.append((*lnglat_to_data(*f["geometry"]["coordinates"]), p["scale"] * 32))
    s = open(os.path.join(REPO, "web/js/hires_worker.js"), encoding="utf-8").read()
    block = re.search(r"const EXTRA_HILLS = \[(.*?)\n\];", s, re.S).group(1)
    return aus + [(float(x), float(y), float(k) * 32) for x, y, k in re.findall(r"\[(\d+), (\d+), ([\d.]+)\]", block)]


def kuppe(h, frei, x, y, r, hoch, n, platte=0.0, rauh=0.0):
    """Runder Hügel, der weich in die Ebene ausläuft. frei: 0 auf Wegen, Wasser und Orten, dort bleibt der Boden flach."""
    R = int(r * 1.35) + 2
    s = (slice(max(0, int(y) - R), int(y) + R + 1), slice(max(0, int(x) - R), int(x) + R + 1))
    jj, ii = np.ogrid[s[0], s[1]]
    dx, dy = ii - x, jj - y
    w = n * 2.4  # jeder liegt anders, lang gestreckt oder fast rund, mit Buckeln
    u, v = dx * np.cos(w) + dy * np.sin(w), dy * np.cos(w) - dx * np.sin(w)
    a, q = np.arctan2(v, u), np.hypot(u, v * (1.12 + 0.35 * (n * 0.618 % 1) * (platte == 0))) / r
    q = q * (1 + 0.07 * np.cos(a * 3 + n) + (0.05 + rauh * 0.1) * np.cos(a * 5 + 2.1 * n) + rauh * 0.08 * np.cos(a * 11 + n))
    t = np.clip((q - platte) / (1 - platte), 0, 1)
    berg = hoch * (np.cos(np.pi * t) * 0.5 + 0.5) ** (1 + rauh) * frei[s]
    h[s] = np.where(h[s] > 9, h[s], np.maximum(h[s], berg) + 0.3 * np.minimum(np.maximum(h[s], 0), berg)) if platte == 0 else np.maximum(np.where(q < 1, 0, h[s]), berg)


AUENLAND = (2880, 955, 3112, 1140)


def auenland(fest):
    """Flache, lange Bodenwellen im Auenland [(x, y, Länge, Höhe, Winkel)]. Sie liegen dicht beieinander und laufen ineinander."""
    x0, y0, x1, y1 = AUENLAND
    wuerfel, aus = np.random.default_rng(1420), []
    nass = weich((fest[y0 - 20:y1 + 20, x0 - 20:x1 + 20] > 0).astype(np.float32), 2.5)
    for n, y in enumerate(np.arange(y0, y1, 11.0)):
        for x in np.arange(x0 + (n % 2) * 9, x1, 18.0):
            a, b, c, d, e = wuerfel.random(5)
            i, j = x + (a - 0.5) * 9, y + (b - 0.5) * 6
            if nass[int(j) - y0 + 20, int(i) - x0 + 20] < 0.32 and e < 0.9:
                aus.append((i, j, 11 + 8 * c, 1.0 + 1.5 * d * d + 0.3 * e, (a - 0.5) * 1.5 + 0.25))
    return aus


def huegelmaske(h):
    """Je Feld von 16 Daten-Pixeln 255, wo ein runder Hügel der Ebene steht. relief_layer.js malt ihn mit dem Boden, auf dem er liegt."""
    m = np.zeros((DATA_H // 16, DATA_W // 16), np.uint8)
    for x, y, b in kuppen():
        j, i, R = int(y + 3), int(x), int(b * 0.3)
        if 1.5 < h[j, i] < 11 and h[max(0, j - 22):j + 22, max(0, i - 22):i + 22].max() < 12:
            m[max(0, (j - 14) // 16):(j + 14) // 16 + 1, max(0, (i - 14) // 16):(i + 14) // 16 + 1] = 255
    x0, y0, x1, y1 = (v // 16 for v in AUENLAND)
    m[y0:y1 + 1, x0:x1 + 1] = 255
    rand = np.clip(weich(np.clip(halb(halb(h)) / 7, 0, 1).astype(np.float32), 3) * 2.2, 0, 1)  # wie nah liegt das hohe Gebirge?
    rand = rand.reshape(m.shape[0], 4, m.shape[1], 4).mean((1, 3))
    gipfel = h.reshape(m.shape[0], 16, m.shape[1], 16).max((1, 3))
    da = gipfel > 0.3
    grund = 84 - 62 * np.clip((rand - 0.7) / 0.25, 0, 1) * np.clip((gipfel - 7) / 3, 0, 1)  # tief im Gebirge bleibt auch der Talboden Fels und Matte
    m = np.where(da, np.maximum(m, grund + 171 * np.clip(1.15 - rand * 2.6, 0, 1)), m).astype(np.uint8)
    for f in gelaende_daten():  # das Vorland eines Bergs liegt ebenso auf dem Boden der Gegend, der Berg selbst behält seinen Fels, nur seine Wiesen laufen aus (84)
        if f["kind"] == "fuss":
            jj, ii = np.mgrid[:m.shape[0], :m.shape[1]] * 16 + 8.0
            q = np.hypot(ii - f["at"][0], jj - f["at"][1])
            m = np.where(q < max(f["r"]) + 16, np.maximum(m, 84 + np.clip((q - 24) / 12, 0, 1) * 171), m).astype(np.uint8)
    return m


def reisewege(form, d):
    """Wo Reisende der Karte abseits der Straßen ziehen, bleibt das Land gangbar."""
    welt = json.load(open(os.path.join(VEC, "world_data.json"), encoding="utf-8"))
    im = Image.new("L", form[::-1], 0)
    zuege = [[k[1:3] for k in t["keyframes"]] for t in welt["tracks"]] + [[k["pos_1x"] for k in p["keyframes"]] for p in welt["other_paths"]["paths"]]
    for l in zuege:
        ImageDraw.Draw(im).line([(x / d, y / d) for x, y in l], fill=1, width=1)
    return np.asarray(im) > 0


def huegelzuege(v, hub, rng):
    """Einzelne Hügel auf dem Vorland, dicht am Fels größer und enger, draußen niedriger und weiter gestreut. Mehrere laufen
    zu einem Zug zusammen. Ihre Nordseite ist so steil, dass man wie auf den gezeichneten Karten den Umriss sieht."""
    H, W = v.shape
    lage = []
    for y in np.arange(3, H, 6.5):
        for x in np.arange(3, W, 7.5):
            a, b, q, t = rng.random(4)
            i, j = int(min(W - 1, max(0, x + (a - 0.5) * 7))), int(min(H - 1, max(0, y + (b - 0.5) * 6)))
            u = float(hub[j, i])
            if u > 0.9 and q < 0.36 + 0.05 * u:
                lage.append((i, j, u * (0.55 + 0.75 * t), t))
    aus = np.zeros_like(v)
    for n, (x, y, hoch, t) in enumerate(lage):
        hoch = min(hoch, 6.0 + 0.45 * max(0, hoch - 6.0), 11.0)
        r_ = (2.0 + hoch * (0.95 + 0.6 * (n * 0.618 % 1))) / 2   # halbes Raster
        R = int(r_ * 1.7) + 2
        s = (slice(max(0, y - R), min(H, y + R + 1)), slice(max(0, x - R), min(W, x + R + 1)))
        jj, ii = np.ogrid[s[0], s[1]]
        w = n * 2.4
        dx, dy = (ii - x).astype(np.float32), (jj - y).astype(np.float32)
        p, q = dx * np.cos(w) + dy * np.sin(w), dy * np.cos(w) - dx * np.sin(w)
        a, k = np.arctan2(q, p), np.hypot(p * (0.62 + 0.2 * t), q * 1.12) / r_
        k = k * (1 + 0.12 * np.cos(a * 3 + n) + 0.09 * np.cos(a * 5 + 2.1 * n))
        berg_ = hoch * np.clip(1 - k, 0, 1) ** 0.85 * (0.55 + 0.45 * np.clip(1 - k, 0, 1))
        aus[s] = np.maximum(aus[s], berg_) + 0.18 * np.minimum(aus[s], berg_)
    aus = weich(aus, 0.5)
    return (np.maximum(v, aus) + 0.45 * np.minimum(v, aus)).astype(np.float32)


ORTSBODEN = "ortsboden.npz"


def ortsboden_merken():
    """Merkt sich das Gelände unter allen Orten mit 3D-Körper. Danach darf sich das Land ringsum ändern, der Ort bleibt stehen, wie
    er gebaut ist. Schon gemerkte Orte bleiben unberührt, neue kommen dazu. Aufruf, sobald ein neuer Ort fertig ist."""
    from landschaft import _bauten
    h, da = lesen(), ortsboden_lesen()
    neu = 0
    for x, y, r in _bauten(REPO):
        if any(np.hypot(x - a, y - b) < 0.5 for a, b, _, _ in da):
            continue
        r, R = max(r, 13), int(max(r, 13)) + 12
        i, j = int(x) - R, int(y) - R
        if i >= 0 and j >= 0 and i + 2 * R + 1 <= DATA_W and j + 2 * R + 1 <= DATA_H:
            da.append((x, y, float(r), h[j:j + 2 * R + 1, i:i + 2 * R + 1].copy()))
            neu += 1
    ziel = os.path.join(os.path.dirname(OUT), ORTSBODEN)
    np.savez_compressed(ziel, lage=np.array([d[:3] for d in da]), **{f"h{n}": np.round(d[3] * 1000).astype(np.uint16) for n, d in enumerate(da)})
    print(f"[export_gebirge] {ziel} | {len(da)} Orte, davon {neu} neu")


def ortsboden_lesen():
    for ordner in (EIGEN, VEC):
        pfad = os.path.join(ordner, ORTSBODEN)
        if os.path.isfile(pfad):
            with np.load(pfad) as z:
                return [(*map(float, l), z[f"h{n}"].astype(np.float32) / 1000) for n, l in enumerate(z["lage"])]
    return []


def ortsboden(h):
    """Unter jedem Ort liegt der Boden, für den er gebaut ist, und geht ringsum weich ins Gelände über."""
    unten = [t for t in gelaende_daten() if t["kind"] == "tunnel"]
    neu, summe, gewicht = np.zeros_like(h), np.zeros_like(h), np.zeros_like(h)
    for x, y, r, alt in ortsboden_lesen():
        R = alt.shape[0] // 2
        s = (slice(int(y) - R, int(y) + R + 1), slice(int(x) - R, int(x) + R + 1))
        jj, ii = np.ogrid[s[0], s[1]]
        g = np.clip((r + 10 - np.hypot(ii - x, jj - y)) / 10, 0, 1)
        for t in unten:  # über dem Weg durch den Berg bleibt der Berg geschlossen
            g = g * np.clip((np.hypot(ii - t["at"][0], jj - t["at"][1]) - t["r"] + 1) / 6, 0, 1)
        g = (g * g * (3 - 2 * g)).astype(np.float32)
        neu[s] += alt * g * g
        summe[s] = np.maximum(summe[s], g)
        gewicht[s] += g * g
    return np.where(gewicht > 0, h * (1 - summe) + neu / np.maximum(gewicht, 1e-6) * summe, h).astype(np.float32)


def vorland(h, fest):
    """Das Vorgebirge: Zum Gebirge hin steigt das Land in Rücken an, erst flache Wellen, dann bewaldete Hügel, dann Fels.
    Wasser hat die Täler dazwischen geschnitten. Gibt das Gelände und die Höhe des Vorlands allein zurück (halbes Raster)."""
    from landschaft import _abstand, _bauten, _wasser
    d, form = 2, (DATA_H // 2, DATA_W // 2)
    rng = np.random.default_rng(2941)
    grob = lambda a: a.reshape(form[0], 2, form[1], 2).max((1, 3))
    fels = np.clip(halb(h) / 6, 0, 1).astype(np.float32)
    nah, fern = np.clip(weich(fels, 10) * 2.8, 0, 1), np.clip(weich(halb(halb(fels)), 9) * 3.0, 0, 1)
    fern = vergroessern(fern.astype(np.float32), form)
    f2 = grob(fest)
    bauten = np.zeros(form, bool)
    for x, y, r in _bauten(REPO):
        s = (slice(max(0, int((y - r) / 2)), int((y + r) / 2) + 2), slice(max(0, int((x - r) / 2)), int((x + r) / 2) + 2))
        jj, ii = np.ogrid[s[0], s[1]]
        bauten[s] |= (np.hypot(ii * 2 - x, jj * 2 - y) < r)[: bauten[s].shape[0], : bauten[s].shape[1]]
    breit = rauschen(form, 42, rng) + 0.5                                  # mal reicht das Vorland weit hinaus, mal bricht der Fels gleich ab
    hub = (VORLAND * nah ** 1.2 + 7.5 * np.clip(fern * (0.55 + 0.9 * breit) - 0.12, 0, 1)) * (0.62 + 0.75 * breit) * (0.70 + 1.3 * rauschen(form, 13, rng))
    # Auch die Ebene hat Stellen, an denen sich Gruppen niedriger Hügel erheben, nur nicht im Moor und in den Dünen
    cls = np.load(os.path.join(CACHE, "import/terrain_classes.npy"))
    q = cls.shape[0] // form[0]
    cls = cls[q // 2::q, q // 2::q][:form[0], :form[1]]
    moor = _wasser(VEC, lnglat_to_data, (form[0] // 2, form[1] // 2))[2]
    moor = vergroessern(np.clip(weich(moor, 4) * 60, 0, 1).astype(np.float32), form)
    offen = (1 - moor) * (1 - np.clip(weich(((cls == 3) | (cls == 255)).astype(np.float32), 6) * 2, 0, 1))
    gruppe = np.clip((rauschen(form, 46, rng) + 0.55 * rauschen(form, 19, rng) - 0.10) * 5, 0, 1)
    huegelig = np.clip(weich((cls == KLASSE["huegel"]).astype(np.float32), 7) * 1.5, 0, 1)
    hub = np.maximum(np.clip(hub, 0, None), (4.6 * gruppe + 4.4 * huegelig) * (0.75 + 0.9 * rauschen(form, 15, rng))) * offen
    hub = hub.astype(np.float32)
    zu = (f2 == 1) | (hub < 0.05)
    start = hub * (0.30 + 0.5 * (rauschen(form, 7, rng) + 0.5)) + 0.2 * rng.random(form).astype(np.float32) * (hub > 0.3)
    start[zu] = 0
    K = (0.15 * np.exp(0.8 * rauschen(form, 17, rng))).astype(np.float32)
    v, _ = abtragen(start.astype(np.float32), hub / 11, zu, d, 11, K, (0.70 + 0.5 * nah).astype(np.float32), rng)
    v = huegelzuege(weich(v.astype(np.float32), 0.8) * 0.17, hub, rng)
    # neben Wasser, Wegen und Orten bleibt der Talboden eben, abseits der Straßen sind die Hänge an den Reisewegen sanft
    rein = _abstand((f2 > 0) | bauten, 24) * d
    weg = _abstand(reisewege(form, d), 12) * d
    aue = 2.0 + 9.0 * np.clip(rauschen(form, 9, rng) + 0.35, 0, 1)            # der Talgrund ist mal breit, mal eng
    v = np.minimum(v, np.clip(rein - aue, 0, None) * (0.80 + 0.7 * rauschen(form, 6, rng)))
    v = np.minimum(v, 1.5 + weg * 0.32)
    v = np.clip(v - 0.55, 0, None)                                          # flache Stellen gehören zur Ebene, siehe landschaft.py
    v1 = np.clip(vergroessern(v.astype(np.float32), h.shape), 0, None)
    innen = 1 - np.clip(vergroessern(weich(fels, 3), h.shape) * 1.6 - 0.6, 0, 1)  # im Fels selbst ändert sich nichts
    v1 = v1 * innen
    return (np.maximum(h, v1) + 0.35 * np.minimum(np.maximum(h, 0), v1)).astype(np.float32), v


VORLAND = 15.0  # so hoch hebt sich das Land unmittelbar vor dem Fels, bevor das Wasser daran arbeitet


def welle(h, frei, x, y, r, hoch, w):
    """Lange, flache Bodenwelle: r halbe Länge, w Richtung. Wo sich zwei treffen, gehen sie weich ineinander über."""
    R = int(r) + 2
    s = (slice(int(y) - R, int(y) + R + 1), slice(int(x) - R, int(x) + R + 1))
    jj, ii = np.mgrid[s[0], s[1]].astype(np.float32)
    dx, dy = ii + 0.5 - x, jj + 0.5 - y
    u, v = dx * np.cos(w) + dy * np.sin(w), dy * np.cos(w) - dx * np.sin(w) + 0.12 * r * np.sin(dx / r * 2.2)
    q = np.clip(np.hypot(u / r, v / (r * 0.56)), 0, 1)
    berg = hoch * (np.cos(np.pi * q) * 0.5 + 0.5) * frei[s]
    alt = np.maximum(h[s], 0)
    h[s] = np.where(h[s] > 6, h[s], np.maximum(alt, berg) + 0.35 * np.minimum(alt, berg))


def huegelland(h, fest):
    """Hügel der Ebene und die Wetterspitze. Früher waren sie Zeichnungen und zeigten aus jeder Richtung dieselbe Seite."""
    belegt = Image.fromarray(((fest > 0) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
    frei = np.clip(1 - weich(np.asarray(belegt).astype(np.float32) / 255, 1.8) * 1.7, 0, 1)
    x0, y0, x1, y1 = AUENLAND
    for n, (x, y, b) in enumerate(kuppen()):
        j, i, R = int(y + 3), int(x), int(b * 0.3)
        if x0 < x < x1 and y0 < y < y1:  # im Auenland sind auch die benannten Höhen sanft
            welle(h, frei, x, y + 3, b * 0.95, b * 0.10, 0.3 + 0.5 * np.sin(n * 2.4))
            continue
        if h[max(0, j - R):j + R, max(0, i - R):i + R].max(initial=0) < 1.5:  # im Fels steht schon ein Berg
            hoch, a = b * (0.17 + 0.07 * (n * 0.381 % 1)), n * 2.4
            kuppe(h, frei, x, y + 3, b * 0.60, hoch, n)
            for k, q in ((1, 0.62), (-1, 0.42)):  # ein Hügel steht nie allein: Zu beiden Seiten läuft er in niedrigere aus
                w = a + k * 0.5
                kuppe(h, frei, x + k * np.cos(w) * b * (0.62 + 0.2 * (n * 0.73 % 1)), y + 3 + k * np.sin(w) * b * 0.55, b * 0.50, hoch * q, n + 5 * k)
    for x, y, r, hoch, w in auenland(fest):
        welle(h, frei, x, y, r, hoch, w)
    x, y, r, hoch = WETTERSPITZE
    kuppe(h, np.ones_like(frei), x, y, r, hoch, 2, 0.26, 0.3)
    return h


WETTERSPITZE = (3330, 1071, 17, 6.8)  # der Ring von Amon Sûl liegt in dieser Höhe, siehe weathertop in web/js/areas/eriador/nah_tal.js
KLIPPEN = [(4384, 1786, 11, 12), (4372, 1793, 9, 9), (4394, 1796, 9, 9), (4400, 1806, 8, 7), (4396, 1817, 7, 5), (4365, 1801, 7, 6), (4408, 1798, 6, 4), (4361, 1809, 4, 2.5)]


def klippen(h, fest):
    """Der Ausläufer des Aschengebirges, auf dem Barad-dûr steht [x, y, Halbmesser, Höhe]. Offen nach Südwesten, dort kommt die Straße an."""
    for n, (x, y, r, hoch) in enumerate(KLIPPEN):
        R = int(r * 1.4) + 1
        s = (slice(y - R, y + R + 1), slice(x - R, x + R + 1))
        jj, ii = np.mgrid[-R:R + 1, -R:R + 1].astype(np.float32)
        a, q = np.arctan2(jj, ii), np.hypot(ii, jj * 1.1) / r
        q = q * (1 + 0.16 * np.cos(a * 5 + n) + 0.08 * np.cos(a * 9 + 2 * n))
        h[s] = np.where((fest[s] == 1) | (fest[s] == 2), h[s], np.maximum(h[s], hoch * np.clip(1 - q, 0, 1) ** 1.1))
    return h


def wasserbetten(h):
    """Flüsse und Seen mit eigener Fläche liegen eben: Unter ihnen ist kein Gelände, daneben steigt der Hang steil an."""
    nass = np.zeros(h.shape, bool)
    for f in json.load(open(os.path.join(VEC, "water.geojson"), encoding="utf-8"))["features"]:
        if f["geometry"]["type"] != "Polygon" or f["properties"]["kind"] not in ("river_body", "sea", "lake", "bitter"):
            continue
        ringe = [[lnglat_to_data(*c) for c in r] for r in f["geometry"]["coordinates"]]
        xs, ys = zip(*ringe[0])
        x0, y0, x1, y1 = max(0, int(min(xs))), max(0, int(min(ys))), min(h.shape[1], int(max(xs)) + 2), min(h.shape[0], int(max(ys)) + 2)
        im = Image.new("1", (x1 - x0, y1 - y0), 0)
        for i, r in enumerate(ringe):
            ImageDraw.Draw(im).polygon([(x - x0, y - y0) for x, y in r], fill=int(i == 0))  # die weiteren Ringe sind Inseln
        nass[y0:y1, x0:x1] |= np.asarray(im)
    weit = np.where(nass, 0, 99).astype(np.float32)
    for _ in range(7):
        for achse in (0, 1):
            for schritt in (1, -1):
                weit = np.minimum(weit, np.roll(weit, schritt, achse) + 1)
    return np.where(weit < 7, np.minimum(h, np.clip(weit - 0.6, 0, None) ** 1.25 * 1.5), h).astype(np.float32)


def schluchten(h, fest, terrain):
    """Steilwände am Wasser: pts ist ihre Höhe längs von Nord nach Süd [[y, Höhe, Abstand vom Ufer], ...]. Sie gehen ohne Naht in
    die Berge dahinter über. frei: [[x, y, Radius], ...], dort bleibt Platz für das, was am Wasser steht."""
    for t in terrain:
        if t["kind"] == "insel":
            (x, y), r, hoch = t["at"], t["r"], t["h"]
            s = (slice(int(y - r * 2), int(y + r * 2) + 1), slice(int(x - r * 2), int(x + r * 2) + 1))
            jj, ii = np.mgrid[s[0], s[1]].astype(np.float32)
            wuerfel = np.random.default_rng(int(x))
            a, q = np.arctan2(jj - y, ii - x), np.hypot(ii - x, (jj - y) * 1.1) / r
            q = q * (1 + 0.14 * np.cos(a * 3 + 1) + 0.10 * np.cos(a * 5 + x)) + 0.10 * rauschen(jj.shape, 2, wuerfel)
            h[s] = np.maximum(h[s], hoch * np.clip((1 - q) * 1.12, 0, 1) ** 0.8)
        if t["kind"] != "schlucht":
            continue
        x, breit = t["at"][0], t["r"]
        ys = np.array(t["pts"], np.float32)
        s = (slice(int(ys[0, 0]), int(ys[-1, 0]) + 1), slice(int(x - breit - 8), int(x + breit + 9)))
        jj, ii = np.mgrid[s[0], s[1]].astype(np.float32)
        wj, wi = np.nonzero(fest[s] == 1)
        weit = np.full(jj.shape, 99, np.float32)
        for a, b in zip(wj + s[0].start, wi + s[1].start):
            np.minimum(weit, np.hypot(jj - a, ii - b), out=weit)
        hoch, ab = np.interp(jj, ys[:, 0], ys[:, 1]), np.interp(jj, ys[:, 0], ys[:, 2])
        wuerfel = np.random.default_rng(int(x))
        rippe = rauschen(jj.shape, 5, wuerfel) * 1.1 + rauschen(jj.shape, 3, wuerfel) * 0.6  # Pfeiler und Kerben in der Wand
        d = weit - ab + rippe * np.clip(weit / 3, 0, 1)
        wand = 0.62 * np.clip(d / 1.9, 0, 1) + 0.38 * np.clip((d - 1.6) / 4.2, 0, 1) ** 0.8
        wand *= hoch * (1 + 0.10 * rauschen(jj.shape, 6, wuerfel)) * np.clip((breit - weit) / (breit * 0.55), 0, 1) ** 0.8
        for a, b, r in t.get("frei", []):
            wand *= np.clip((np.hypot(ii - a, jj - b) - r) / 1.6, 0, 1)
        h[s] = np.where(weit < 0.8, h[s], np.maximum(h[s], wand))
    return h


def _rand(rand, s):
    """Abstand zum Rand eines Vielecks auf dem Ausschnitt s, innen positiv."""
    jj, ii = np.mgrid[s[0], s[1]].astype(np.float32)
    x, y, best, drin = ii + 0.5, jj + 0.5, np.full(ii.shape, 1e9, np.float32), np.zeros(ii.shape, bool)
    for (ax, ay), (bx, by) in zip(rand, rand[1:] + rand[:1]):
        dx, dy = bx - ax, by - ay
        t = np.clip(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        np.minimum(best, np.hypot(x - ax - t * dx, y - ay - t * dy), out=best)
        if dy:
            drin ^= ((ay > y) != (by > y)) & (x < (y - ay) / dy * dx + ax)
    return np.where(drin, best, -best), x, y


def felsen(h, fest, terrain):
    """Von Hand geformtes Gelände um Orte, damit nur die Bauten Körper sind und der Fels zum Gebirge gehört. In dieser Reihenfolge der Dateien:
    fuss:  at, r, h, n, frei. Ein Berg läuft in n breite Rücken aus. Kleine Kegel im Umkreis verschwinden
    grund: rand, h, saum. Ebener Boden auf Höhe h, nach außen über saum in das Gelände übergehend
    rampe: pts [[x, y, Höhe], ...], w, saum. Ein Weg am Hang: w zu beiden Seiten auf seiner Höhe, über saum in den Hang übergehend
    hub:   at, r [quer, längs], h. Das ganze Gelände im Umkreis hebt sich, Kämme und Rinnen bleiben: ein Bergmassiv. Mit wege: 1 auch unter den Pfaden.
           Statt h: mal staucht die Höhen (0.8: um ein Fünftel niedriger), kuppe setzt eine runde Kuppe dieser Höhe
    fels:  rand, hoch [[x, y, Höhe], ...], wand, rau, frei. Fels mit steiler Kante, wand = Breite der Kante, innen je nach Stützpunkt hoch"""
    nass = np.asarray(Image.fromarray((((fest == 1) | (fest == 2)) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))).astype(np.float32) / 255
    nur_nass = (fest == 1).astype(np.float32)
    for t in terrain:
        if t["kind"] not in ("fuss", "grund", "fels", "rampe", "hub"):
            continue
        if t["kind"] in ("fuss", "hub"):
            (x, y), (rx, ry) = t["at"], t["r"]
            xs, ys, weit = [x - rx, x + rx], [y - ry, y + ry], 4
        else:
            xs, ys = zip(*[p[:2] for p in t.get("rand") or t["pts"]])
            weit = int(t.get("saum", 2)) + 4
        s = (slice(int(min(ys)) - weit, int(max(ys)) + weit + 1), slice(int(min(xs)) - weit, int(max(xs)) + weit + 1))
        wuerfel = np.random.default_rng(int(sum(xs)))
        weg = np.clip(1 - weich(nass[s], 1.5) * 1.5, 0, 1)
        if t["kind"] == "hub":
            jj, ii = np.mgrid[s[0], s[1]].astype(np.float32)
            k = np.clip(1.25 - 1.25 * np.hypot((ii - x) / rx, (jj - y) / ry), 0, 1)
            k = k * k * (3 - 2 * k) * np.clip(1 - weich(nur_nass[s] if t.get("wege") else nass[s], 3) * 1.3, 0, 1)
            if "kuppe" in t:
                q = np.hypot((ii + 0.5 - x) / rx, (jj + 0.5 - y) / ry)
                k = np.clip((1 - q) / 0.4, 0, 1)
                h[s] = h[s] * (1 - k) + t["kuppe"] * np.clip(1 - 0.7 * q ** 2, 0, 1) * k
            elif "mal" in t:
                k = np.clip(k * 1.6, 0, 1)
                h[s] = h[s] * (1 - k + k * t["mal"])
            else:
                h[s] = h[s] + t["h"] * k * np.clip((31 - h[s]) / 14, 0, 1)  # hohe Gipfel wachsen kaum noch
            continue
        if t["kind"] == "fuss":
            jj, ii = np.mgrid[s[0], s[1]].astype(np.float32)
            a, q = np.arctan2((jj - y) / ry, (ii - x) / rx), np.hypot((ii - x) / rx, (jj - y) / ry)
            welle = rauschen(q.shape, 9, wuerfel)
            grat = (0.5 + 0.5 * np.cos(a * t["n"] + 0.8 * np.sin(a * 2 + 1) + 1.1 * q + 0.7 * welle)) ** 1.4
            lauf = np.clip(1 - q * (1.24 - 0.40 * grat), 0, 1)
            neu = t["h"] * lauf ** 1.5 * (0.60 + 0.40 * grat) * (1 + 0.16 * welle + 0.09 * rauschen(q.shape, 4, wuerfel)) * weg
            for fx, fy, fr in t.get("frei", []):
                neu *= np.clip((np.hypot(ii - fx, jj - fy) - fr) / 9, 0, 1)
            k = np.interp(q, [0.30, 0.48, 1.0, 1.08], [0, 1, 1, 0])  # ab hier zählt nur noch das Vorland
            h[s] = np.maximum(h[s], neu) * (1 - k) + np.where(q < 1.08, neu, h[s]) * k
            continue
        if t["kind"] == "rampe":
            jj, ii = np.mgrid[s[0], s[1]].astype(np.float32)
            weit_, z = np.full(ii.shape, 1e9, np.float32), np.zeros(ii.shape, np.float32)
            for (ax, ay, ah), (bx, by, bh) in zip(t["pts"], t["pts"][1:]):
                f = np.clip(((ii + 0.5 - ax) * (bx - ax) + (jj + 0.5 - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
                q = np.hypot(ii + 0.5 - ax - f * (bx - ax), jj + 0.5 - ay - f * (by - ay))
                z, weit_ = np.where(q < weit_, ah + (bh - ah) * f, z), np.minimum(q, weit_)
            k = np.clip((t["w"] + t["saum"] - weit_) / t["saum"], 0, 1)
            h[s] = h[s] * (1 - k) + z * k
            continue
        d, x, y = _rand([tuple(p) for p in t["rand"]], s)
        if t["kind"] == "grund":
            k = np.clip(1 + d / t.get("saum", 2), 0, 1)
            k = k * k * (3 - 2 * k)
            h[s] = h[s] * (1 - k) + t["h"] * k
            continue
        rau = t.get("rau", 1.0)
        zahl = sum(1 / ((x - a) ** 2 + (y - b) ** 2 + 1.5) ** 1.5 for a, b, _ in t["hoch"])
        hoch = sum(z / ((x - a) ** 2 + (y - b) ** 2 + 1.5) ** 1.5 for a, b, z in t["hoch"]) / zahl
        kante = d + rau * (0.75 * rauschen(d.shape, 4, wuerfel) + 0.35 * rauschen(d.shape, 2, wuerfel))
        wand = np.clip(kante / t.get("wand", 1.5), 0, 1)
        neu = hoch * (0.72 * wand + 0.28 * np.clip((kante - t.get("wand", 1.5)) / 4, 0, 1)) * (1 + 0.13 * rau * rauschen(d.shape, 5, wuerfel)) * weg
        for fx, fy, fr in t.get("frei", []):
            neu = neu * np.clip((np.hypot(x - fx, y - fy) - fr) / 1.5, 0, 1)
        h[s] = np.maximum(h[s], np.where(d > -1.5, neu, 0))
    return h


def huegel():
    """Tafelberge der Wüste [(x, y, Größe, Stil)] aus den Symbolen der Karte. Die runden Hügel der Ebene baut huegelland()."""
    aus = []
    for f in json.load(open(os.path.join(VEC, "symbols.geojson"), encoding="utf-8"))["features"]:
        p = f["properties"]
        if not p.get("name_de") and p["sprite"].startswith("desert_mesa"):
            aus.append((*lnglat_to_data(*f["geometry"]["coordinates"]), p["scale"], "tafel"))
    return aus


def baeche():
    """Alle Bachstücke [(Punkte, Breite)] und ihre Anfänge im Land [(x, y, dx, dy)], dx und dy zeigen bergauf."""
    F = json.load(open(os.path.join(VEC, "water.geojson"), encoding="utf-8"))["features"]
    st = [([lnglat_to_data(*c) for c in l], f["properties"]["w"]) for f in F if f["properties"]["kind"] == "stream" for l in f["geometry"]["coordinates"]]
    flaechen = [[lnglat_to_data(*c) for c in f["geometry"]["coordinates"][0]] for f in F if f["properties"]["kind"] == "river_body"]
    ende = {}
    for l, w in st:
        for a, b in ((l[0], l[min(3, len(l) - 1)]), (l[-1], l[max(-4, -len(l))])):
            ende.setdefault((round(a[0], 1), round(a[1], 1)), []).append((a, b, w))
    schmal = min(w for _, w in st)
    anfang = []
    for e in ende.values():
        if len(e) == 1 and e[0][2] <= schmal * 2.5:
            (ax, ay), (bx, by), _ = e[0]
            n = np.hypot(ax - bx, ay - by) or 1
            anfang.append((ax, ay, (ax - bx) / n, (ay - by) / n))
    return st, flaechen, anfang


def talform(d, W, H, st, flaechen, anfang, breite):
    """Wie viel vom Berg neben dem Wasser stehen bleibt, 0 bis 1. An der Quelle eine enge Kerbe, flussab ein weiter Grund.

    Über der Quelle zieht sich eine Mulde den Hang hinauf, der Talschluss. breite: Faktor je Stelle (Feld `tal` in "art").
    """
    im, oben = Image.new("L", (W, H), 255), Image.new("L", (W, H), 255)
    dr, do = ImageDraw.Draw(im), ImageDraw.Draw(oben)
    P = lambda l: [(x / d, y / d) for x, y in l]
    weit = []
    for l, w in st:
        x, y = l[len(l) // 2]
        weit.append((P(l), (4.5 + 21 * min(1, w / 2.6) ** 0.8) * breite(x, y) / d))
    for n in range(12, 0, -1):
        q = n / 12
        t = np.clip((q - 0.14) / 0.86, 0, 1)
        wert = int(255 * (0.05 + 0.95 * t * t * (3 - 2 * t)))
        for l in flaechen:
            dr.line(P(l), fill=wert, width=max(1, round(2 * q * 22 / d)))
        for l, r in weit:
            g = max(1, round(2 * q * r))
            dr.line(l, fill=wert, width=g)
            for x, y in l:
                dr.ellipse([x - g / 2, y - g / 2, x + g / 2, y + g / 2], fill=wert)
        for x, y, dx, dy in anfang:
            for m in range(8, -1, -1):
                r, u = (7 - m * 0.45) * q * breite(x, y) / d, m * 2.2
                cx, cy = (x + dx * u) / d, (y + dy * u) / d
                do.ellipse([cx - r, cy - r, cx + r, cy + r], fill=int(255 * min(1, 0.2 + 0.8 * max(t * t * (3 - 2 * t), m / 9))))
    a = np.minimum(np.asarray(im), np.asarray(oben)).astype(np.float32) / 255
    return np.clip(weich(a, 2.5 / d), 0, 1)


def felder(terrain, form, d):
    """Eigenart der Gebirge aus "art": { steil, dicht, rau, tal } als Raster, 1 ist normal, dazu "hoch" als Faktor der Höhe."""
    F = {k: np.ones(form, np.float32) for k in ("steil", "dicht", "rau", "hoch")}
    for t in terrain:
        if t["kind"] not in ("art", "hoch"):
            continue
        x, y = t["at"]
        rx, ry = t["r"]
        s = (slice(max(0, int((y - ry * 1.3) / d)), max(0, int((y + ry * 1.3) / d) + 1)), slice(max(0, int((x - rx * 1.3) / d)), max(0, int((x + rx * 1.3) / d) + 1)))
        jj, ii = np.ogrid[s[0].start:min(s[0].stop, form[0]), s[1].start:min(s[1].stop, form[1])]
        g = np.clip((1.2 - np.hypot((ii * d - x) / rx, (jj * d - y) / ry)) / 0.4, 0, 1)
        g = (g * g * (3 - 2 * g)).astype(np.float32)
        for k in F:
            v = t.get("k") if k == "hoch" and t["kind"] == "hoch" else t.get(k) if t["kind"] == "art" else None
            if v is not None:
                F[k][s] = F[k][s] * (1 - g) + v * g
    return F


def talbreite(terrain):
    arten = [t for t in terrain if t["kind"] == "art" and "tal" in t]

    def breite(x, y):
        for t in reversed(arten):
            if np.hypot((x - t["at"][0]) / t["r"][0], (y - t["at"][1]) / t["r"][1]) < 1:
                return t["tal"]
        return 1.0
    return breite


def rauschen(shape, zelle, rng):
    h, w = shape
    a = rng.random((h // zelle + 4, w // zelle + 4)).astype(np.float32)
    im = Image.fromarray(a).resize(((w // zelle + 4) * zelle, (h // zelle + 4) * zelle), Image.BICUBIC)
    return np.asarray(im)[:h, :w] - 0.5


def abfluss(h, fest, d):
    """Jede Zelle fließt zum steilsten Nachbarn. In Mulden springt das Wasser zur tiefsten Stelle der weiteren Umgebung."""
    H, W = h.shape
    n = H * W
    best, rec, lang = np.zeros((H, W), np.float32), np.arange(n, dtype=np.int32).reshape(H, W), np.full((H, W), d, np.float32)
    idx = rec.copy()
    for ring in (1, 2, 4, 8):
        offen = None if ring == 1 else (rec == idx) & ~fest
        if offen is not None and not offen.any():
            break
        for dj, di in NB:
            sj, si, l = dj * ring, di * ring, d * ring * (1.41421 if dj and di else 1)
            a = (slice(max(0, -sj), H - max(0, sj)), slice(max(0, -si), W - max(0, si)))
            b = (slice(max(0, sj), H - max(0, -sj)), slice(max(0, si), W - max(0, -si)))
            s = (h[a] - h[b]) / l
            m = s > best[a]
            if offen is not None:
                m &= offen[a]
            best[a] = np.where(m, s, best[a])
            rec[a] = np.where(m, idx[b], rec[a])
            lang[a] = np.where(m, l, lang[a])
    rec[fest] = idx[fest]
    return rec.ravel(), lang.ravel()


def stufen(rec):
    """Zellen nach Entfernung zum Auslass geordnet, eine Scheibe je Stufe."""
    n = len(rec)
    tiefe, r = (rec != np.arange(n)).astype(np.int32), rec.copy()
    while True:
        tiefe += tiefe[r]
        r2 = r[r]
        if (r2 == r).all():
            break
        r = r2
    folge = np.argsort(tiefe, kind="stable")
    return folge, np.searchsorted(tiefe[folge], np.arange(tiefe.max() + 2))


def abtragen(h, hebung, fest, d, runden, K, steil, rng):
    """Hebung gegen Abtrag (Stream-Power-Gesetz, implizit gelöst). steil: größtes Gefälle der Flanken."""
    form = h.shape
    for n in range(runden):
        rec, lang = abfluss(h, fest, d)
        folge, grenze = stufen(rec)
        flaeche = np.full(rec.shape, d * d, np.float64)
        for k in range(len(grenze) - 2, 0, -1):
            l = folge[grenze[k]:grenze[k + 1]]
            np.add.at(flaeche, rec[l], flaeche[l])
        f = (K.ravel() * np.sqrt(flaeche) / lang).astype(np.float32)
        z = (h + hebung).ravel()
        z[fest.ravel()] = h.ravel()[fest.ravel()]
        grenzwert = (steil.ravel() * lang).astype(np.float32)
        for k in range(1, len(grenze) - 1):
            l = folge[grenze[k]:grenze[k + 1]]
            u = z[rec[l]]
            z[l] = np.minimum((z[l] + f[l] * u) / (1 + f[l]), u + grenzwert[l])
        h = z.reshape(form)
    return h, flaeche.reshape(form)


def vergroessern(a, form):
    return np.asarray(Image.fromarray(a).resize(form[::-1], Image.BICUBIC))


def boden(d):
    """Ausgangshöhe (Anteil von VOLL) und Gebirgsmaske auf dem Raster mit d Daten-Pixeln, aus den Kartendaten."""
    imp = os.path.join(CACHE, "import")
    h = halb(weich(np.load(os.path.join(imp, "heightmap.npy")).astype(np.float32), 1.3))
    cls = np.load(os.path.join(imp, "terrain_classes.npy"))[::4, ::4]
    h4 = halb(h)
    r = TALBODEN // 4 * 2 + 1
    klein = h4
    for achse in (0, 1):
        klein = np.minimum.reduce([np.roll(klein, k, axis=achse) for k in range(-(r // 2), r // 2 + 1)])
    rel = np.clip(h4 - weich(klein, 7), 0, None)
    berg = weich(((cls == KLASSE["gebirge"]) | (cls == KLASSE["vulkan"])).astype(np.float32), 3.2)
    huegel = weich((cls == KLASSE["huegel"]).astype(np.float32), 3.2)
    gy, gx = np.gradient(weich(h4, 1.5))
    hang = np.clip(weich(np.hypot(gx, gy), 5) / 420.0 - 0.55, 0, 1)
    mask = np.clip(berg * 1.5 * np.minimum(np.clip(rel / 2600.0 - 0.25, 0, 1), hang) + huegel * 0.5 * np.clip(rel / 6000.0, 0, 1) * hang - 0.12, 0, 1)
    form = (DATA_H // d, DATA_W // d)
    return vergroessern(weich(rel, 1.2) / VOLL, form).copy(), np.clip(vergroessern(mask, form), 0, 1).copy()


def flussbetten(gebirge, fest):
    """Höhe des Wassers je Stützpunkt [(x, y, Höhe)], dicht gesetzt. Bergauf steigt jeder Bach, nie fällt er wieder.

    Vom Fluss oder See aus wird der Lauf stromauf verfolgt. Unterhalb der letzten Straße, des letzten Orts und außerhalb
    der Gebirge liegt das Wasser auf Höhe 0. Darüber steigt das Bett, nach oben hin steiler, in Stufen: Das sind Wasserfälle.
    """
    st, flaechen, _ = baeche()
    im = Image.new("L", (DATA_W, DATA_H), 0)
    dr = ImageDraw.Draw(im)
    for l in flaechen:
        dr.polygon([tuple(p) for p in l], fill=1, outline=1)
    tief = np.asarray(im.filter(ImageFilter.MaxFilter(5)))
    sperre = np.asarray(Image.fromarray(((fest > 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
    nr, ort, nachbar, breite = {}, [], [], []

    def knoten(x, y, w):
        k = (round(x, 1), round(y, 1))
        if k not in nr:
            nr[k] = len(ort)
            ort.append((x, y))
            nachbar.append([])
            breite.append(w)
        breite[nr[k]] = max(breite[nr[k]], w)
        return nr[k]

    for l, w in st:
        a = knoten(*l[0], w)
        for (x0, y0), (x1, y1) in zip(l, l[1:]):
            n = max(1, int(np.hypot(x1 - x0, y1 - y0) / 1.5))
            for k in range(1, n + 1):
                b = knoten(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, w)
                if b != a:
                    d = float(np.hypot(ort[a][0] - ort[b][0], ort[a][1] - ort[b][1]))
                    nachbar[a].append((b, d))
                    nachbar[b].append((a, d))
                a = b
    an = lambda feld, n: feld[min(DATA_H - 1, max(0, int(ort[n][1]))), min(DATA_W - 1, max(0, int(ort[n][0])))]
    weg, vor, folge = [1e9] * len(ort), [-1] * len(ort), []

    def laufen(start):
        q = [(0.0, n) for n in start]
        for n in start:
            weg[n] = 0.0
        while q:
            d, a = heapq.heappop(q)
            if d > weg[a]:
                continue
            folge.append(a)
            for b, l in nachbar[a]:
                if d + l < weg[b] - 1e-6:
                    weg[b], vor[b] = d + l, a
                    heapq.heappush(q, (d + l, b))

    laufen([n for n in range(len(ort)) if an(tief, n)])
    for n in sorted(range(len(ort)), key=lambda n: -breite[n]):  # Läufe ohne Anschluss: die breiteste Stelle ist die Mündung
        if weg[n] > 1e8:
            laufen([n])
    flach = [bool(an(sperre, n)) or gebirge[min(DATA_H // 2 - 1, max(0, int(ort[n][1] / 2))), min(DATA_W // 2 - 1, max(0, int(ort[n][0] / 2)))] < 1.6 for n in range(len(ort))]
    for n in reversed(folge):
        if flach[n] and vor[n] >= 0:
            flach[vor[n]] = True
    hoch, steigt = [0.0] * len(ort), [0.0] * len(ort)
    for n in folge:
        v = vor[n]
        if v < 0 or flach[n]:
            continue
        l = weg[n] - weg[v]
        steigt[n] = steigt[v] + l
        berg = gebirge[min(DATA_H // 2 - 1, max(0, int(ort[n][1] / 2))), min(DATA_W // 2 - 1, max(0, int(ort[n][0] / 2)))]
        hoch[n] = max(hoch[v], min(hoch[v] + l * min(0.5, 0.08 + 0.022 * steigt[n]), max(0, berg - 2.5) * 0.75, 12))
    z = [0.0] * len(ort)
    for n in folge:  # Stufen, je Gegend verschieden hoch und an anderer Stelle
        if hoch[n] > 0:
            zufall = np.random.default_rng([int(ort[n][0]) // 45, int(ort[n][1]) // 45, 3])
            stufe, lage = zufall.uniform(2.4, 5.2), zufall.uniform(0.2, 0.75)
            t = hoch[n] / stufe
            r = min(1, max(0, (t % 1 - lage) / 0.14))
            z[n] = max(z[vor[n]], (t // 1 + 0.35 * (t % 1) + 0.65 * r * r * (3 - 2 * r)) * stufe)
    return [(x, y, float(h)) for (x, y), h in zip(ort, z)]


def einbetten(h, betten, fest, gebirge):
    """Hebt den Talboden mit dem Bach an und legt das Bett hinein: Zu beiden Seiten steigt das Land, das Wasser liegt am tiefsten."""
    P = np.array(betten, np.float32)
    x, y = np.clip(P[:, 0].astype(int), 0, h.shape[1] - 1), np.clip(P[:, 1].astype(int), 0, h.shape[0] - 1)
    m, z = np.zeros((h.shape[0] // 4, h.shape[1] // 4), np.float32), np.zeros((h.shape[0] // 4, h.shape[1] // 4), np.float32)
    np.add.at(m, (y // 4, x // 4), 1)
    np.add.at(z, (y // 4, x // 4), P[:, 2])
    s = np.add.reduceat(np.add.reduceat((fest > 1).astype(np.float32), np.arange(0, h.shape[0], 4), 0), np.arange(0, h.shape[1], 4), 1)
    m += np.minimum(s, 3)  # Wege und Orte halten den Boden unten
    mw, zw = weich(m, 3.5), weich(z, 3.5)
    boden_ = vergroessern((zw / np.maximum(mw, 1e-3) * np.clip(mw * 7, 0, 1) ** 1.5).astype(np.float32), h.shape)
    boden_ = boden_ * vergroessern(np.clip(weich(gebirge, 5) / 5 - 0.25, 0, 1).astype(np.float32), h.shape)
    h = h + np.clip(boden_, 0, 12) * np.clip(1 - h / 40, 0.2, 1)
    R, NAH = 16, 7
    nah, wert = np.full(h.shape, 99, np.float32), np.zeros(h.shape, np.float32)
    auf = P[:, 2] > 0.05
    xa, ya, za = x[auf], y[auf], P[auf, 2]
    for d, dx, dy in sorted(((np.hypot(a, b), a, b) for a in range(-R, R + 1) for b in range(-R, R + 1) if np.hypot(a, b) <= R), reverse=True):
        jj, ii = np.clip(ya + dy, 0, h.shape[0] - 1), np.clip(xa + dx, 0, h.shape[1] - 1)
        nah[jj, ii], wert[jj, ii] = d, za
    a = np.clip((nah - 1.6) / (NAH - 1.6), 0, 1)
    a = a * a * (3 - 2 * a)
    nahe = (nah < 90).astype(np.float32)  # zwischen zwei Stufen des Bachs geht der Hang weich über, sonst endet er mit gerader Kante
    glatt = weich(wert * nahe, 5) / np.maximum(weich(nahe, 5), 1e-3)
    g = np.clip((nah - 2) / 4, 0, 1)
    hang_ = wert * (1 - g) + glatt * g
    b = np.clip((nah - 4) / (R - 4), 0, 1)
    ufer = np.maximum(h, (hang_ + 0.1 * np.minimum(nah, 4)) * (1 - b * b * (3 - 2 * b)))  # kein Bach läuft auf einem Damm, das Land läuft sanft aus
    return np.where(nah < 90, wert * (1 - a) + ufer * a, h).astype(np.float32), np.where(nah < 1.7, wert, 0).astype(np.float32)


def sichtgrenze(fest, bett=0.0):
    """Höchste erlaubte Höhe je Stelle: Südlich von Flüssen, Wegen und Orten verdeckt kein Berg etwas davon. Vor Orten steigt
    das Gelände langsamer an, sonst stünde der nächste Gipfel genau unter dem Tor und der Ort sähe aus, als läge er obenauf."""
    offen = np.where(fest > 0, 0.3 + bett, 1e3).astype(np.float32)
    ort = np.where(fest == 3, 0.3, 1e3).astype(np.float32)
    for feld, vorn, neben in ((offen, 1.0, 2.6), (ort, 0.5, 1.5)):
        for j in range(1, len(feld)):
            o = feld[j - 1]
            seite = np.minimum(np.concatenate([o[1:], o[-1:]]), np.concatenate([o[:1], o[:-1]])) + np.float32(neben)
            np.minimum(feld[j], np.minimum(o + np.float32(vorn), seite), out=feld[j])
    grenze = np.minimum(offen, ort)
    # Jede Spalte erbt ihre Grenze vom Bach über ihr. Quer dazu geglättet, sonst stehen am Hang senkrechte Kämme
    k = np.exp(-0.5 * (np.arange(-6, 7) / 2.4) ** 2).astype(np.float32)
    k /= k.sum()
    b = np.pad(np.minimum(grenze, 40), ((0, 0), (6, 6)), mode="edge")
    glatt = sum(w * b[:, i:i + grenze.shape[1]] for i, w in enumerate(k))
    return np.where(grenze < 1.4, grenze, np.where(grenze < 39, np.minimum(glatt, grenze + 1.5), grenze)).astype(np.float32)


def kerngebiet(ziel):
    """0 am Rand eines Gebirges, 1 tief darin. Gemessen daran, wie viel Gebirge ringsum liegt."""
    q = np.clip((weich(np.clip(ziel / 7, 0, 1), 13) - 0.42) / 0.40, 0, 1)
    return (q * q * (3 - 2 * q)).astype(np.float32)


KACHEL, SAUM = 512, 64


def abtragskachel(ij):
    """Wasser schneidet Rinnen, Seitengrate und Schluchten in eine Kachel, im Kern kräftig, am Rand nur leicht."""
    h, kern, fest, unruhe = ABTRAG
    j, i = ij
    a = [max(0, j - SAUM), min(h.shape[0], j + KACHEL + SAUM), max(0, i - SAUM), min(h.shape[1], i + KACHEL + SAUM)]
    sl = (slice(a[0], a[1]), slice(a[2], a[3]))
    z, k = h[sl], kern[sl]
    if z.max() < 1.5:
        return ij, None
    fl = (fest[sl] == 1) | (z < 0.12)
    fl[[0, -1]] = fl[:, [0, -1]] = True
    u = unruhe[sl]
    start = np.maximum(z * (1 + u * (0.25 + 0.35 * k)), 0)
    start[fl] = np.minimum(z, 0.4)[fl]
    aus, _ = abtragen(start, z * (0.030 + 0.045 * k), fl, 1, 9, 0.045 + 0.085 * k, 2.6 + u * 3.0, None)
    # auf die gewünschte Höhe zurück, ohne die Form zu verwischen
    aus = aus * np.clip(weich(z, 6) / np.maximum(weich(aus, 6), 0.3), 0.5, 2.2)
    m = 0.45 + 0.50 * k
    aus = aus * m + z * (1 - m)
    return ij, aus[j - a[0]:j - a[0] + KACHEL, i - a[2]:i - a[2] + KACHEL]


def verwittern(h, kern, fest, frei, log):
    global ABTRAG
    rng = np.random.default_rng(1954)
    unruhe = rauschen(h.shape, 11, rng) * 0.5 + rauschen(h.shape, 5, rng) * 0.35 + rauschen(h.shape, 2, rng) * 0.25
    ABTRAG = (h.astype(np.float32), kern, fest, unruhe.astype(np.float32))
    aus = h.copy()
    felder_ = [(j, i) for j in range(0, h.shape[0], KACHEL) for i in range(0, h.shape[1], KACHEL)]
    with multiprocessing.get_context("fork").Pool(6) as pool:
        for (j, i), t in pool.imap_unordered(abtragskachel, felder_):
            if t is not None:
                aus[j:j + t.shape[0], i:i + t.shape[1]] = t
    return aus


def rechnen(kasten=None, log=print):
    """Höhe in Daten-Pixeln je Daten-Pixel, dazu die Maske auf halbem Raster und die festen Linien. kasten: nur dieser Ausschnitt."""
    t0 = time.time()
    x0, y0, x1, y1 = kasten or (0, 0, DATA_W, DATA_H)
    terrain = gelaende_daten()
    gipfel = spitzen(terrain)
    hoehe, mask = boden(2)
    formen(hoehe, mask, 2, terrain)
    fest = feste_linien(1, DATA_W, DATA_H, gipfel, terrain)
    ganz = lambda d: (DATA_H // d, DATA_W // d)
    eng = lambda a, d: a[y0 // d:y1 // d, x0 // d:x1 // d]
    ziel = np.clip(hoehe, 0, 1.3) ** 0.85 * HUB * np.clip(mask * 1.6, 0, 1)
    F2 = felder(terrain, ganz(2), 2)
    ziel = np.where(ziel > 0.5, ziel * F2["hoch"], ziel).astype(np.float32)
    kern = kerngebiet(ziel)
    gebirge = weich(np.minimum(ziel, 14), 2)
    # im Kern des Gebirges sind Täler Schluchten, erst draußen werden sie weit und grün
    ziel = np.minimum(ziel, 18) * np.maximum(talform(2, DATA_W // 2, DATA_H // 2, *baeche(), talbreite(terrain)), 0.8 * kern)
    betten = flussbetten(gebirge, fest)
    P = np.array(betten)
    bett = np.zeros(fest.shape, np.float32)
    for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
        np.maximum.at(bett, (np.clip(P[:, 1].astype(int) + dy, 0, DATA_H - 1), np.clip(P[:, 0].astype(int) + dx, 0, DATA_W - 1)), P[:, 2])
    frei = sichtgrenze(fest, bett)
    log(f"{int((P[:, 2] > 0.05).sum())} von {len(P)} Bachpunkten liegen über dem Tal, höchster {P[:, 2].max():.1f}")
    gestalt = [t for t in terrain if t["kind"] == "gestalt"]

    def stil_an(x, y):
        st = STIL["alp"]
        for t in gestalt:  # spätere Einträge liegen über früheren
            if np.hypot((x - t["at"][0]) / t["r"][0], (y - t["at"][1]) / t["r"][1]) < 1:
                st = {**(STIL[t["form"]] if "form" in t else st), **{k: v for k, v in t.items() if k in st}}
        return st

    h, berge = bauen(ziel, frei[::2, ::2], kern, stil_an, gipfel, huegel(), 2, 0, 0, (DATA_H, DATA_W))
    log(f"{len(berge)} Berge, {time.time() - t0:.1f} s")
    k1 = vergroessern(kern, h.shape)
    z1 = np.clip(weich(vergroessern(ziel, h.shape), 3), 0, 14)
    # Sockel: Zum Kern hin steigt der Boden an, dort wachsen die Berge zu Ketten zusammen
    sockel = z1 * (0.04 + 0.46 * k1) - 0.3
    for x, y, r, h_, _ in gipfel:  # ein benannter Berg überragt seine Umgebung, der Boden um ihn liegt tiefer
        s = (slice(max(0, int(y - r * 2)), int(y + r * 1.5)), slice(max(0, int(x - r * 2)), int(x + r * 2)))
        jj, ii = np.ogrid[s[0], s[1]]
        sockel[s] *= np.clip(np.hypot(ii - x, (jj - y + h_ * 0.2) * 1.3) / (r * 1.9), 0.3, 1)
    h = np.maximum(h, 0) + np.clip(sockel, 0, None) * np.clip(1 - h / 26, 0.25, 1)
    # Vor Wegen und Flüssen enden die Kämme unregelmäßig, sonst liefe ihre Oberkante genau am Weg entlang
    wuerfel = np.random.default_rng(3018)
    grenze = frei * np.clip(0.74 + 0.22 * rauschen(frei.shape, 7, wuerfel) + 0.14 * rauschen(frei.shape, 3, wuerfel), 0.35, 1).astype(np.float32)
    gebaut = h
    h = verwittern(np.minimum(h, grenze), k1, fest, frei, log)
    h = np.where(h > 24, 24 + (h - 24) * 0.5, h)
    log(f"Abtrag fertig, {time.time() - t0:.1f} s")
    # Im Kamm: Der benannte Berg behält seine Gestalt und ragt heraus, sein Umkreis liegt niedriger
    leib, ring = np.zeros(h.shape, np.float32), np.ones(h.shape, np.float32)
    for x, y, r, h_, _ in gipfel:
        if h_ < 16 or kern[int(y / 2), int(x / 2)] < 0.15:
            continue
        s = (slice(max(0, int(y - r * 2.2)), int(y + r * 2)), slice(max(0, int(x - r * 2.2)), int(x + r * 2.2)))
        jj, ii = np.ogrid[s[0], s[1]]
        q = np.hypot(ii - x, (jj - y) * 1.35) / r
        leib[s] = np.maximum(leib[s], np.interp(q, [0, 0.7, 1.15], [1, 0.8, 0]))
        ring[s] = np.minimum(ring[s], np.interp(q, [1.0, 1.4, 2.2], [0.74, 0.74, 1]))
    h = (h * (0.25 * leib + (1 - leib) * ring) + gebaut * 0.88 * leib).astype(np.float32)
    h, rinne = einbetten(h, betten, fest, gebirge)
    frei = np.maximum(grenze, np.minimum(frei, 1))
    for x, y, r, h_, _ in gipfel:  # benannte Berge sind von Hand gesetzt, ihr Gipfel bleibt ganz
        i, j, q = int(x), int(y), int(r * 0.9)
        s = (slice(max(0, j - q), j + q + 1), slice(max(0, i - q), i + q + 1))
        jj, ii = np.ogrid[s[0], s[1]]
        frei[s] += np.where(fest[s] == 1, 0, h_ * 1.5 * np.clip(1.3 - 1.3 * np.hypot(ii - x, jj - y) / q, 0, 1))
    h = np.where(rinne > 0, rinne, np.minimum(np.minimum(h, frei), 31.5)).astype(np.float32)
    h, _ = vorland(h, fest)
    log(f"Vorgebirge fertig, {time.time() - t0:.1f} s")
    h = felsen(schluchten(klippen(wasserbetten(vulkan(leuchtberge(huegelland(h, fest), fest))), fest), fest, terrain), fest, terrain)
    h = ortsboden(h)
    log(f"höchster {h.max():.1f}")
    return eng(h, 1), eng(mask, 2), eng(fest, 1)


def probebild(h, mask, pfad, d, mal=3):
    """Schräg von vorn, wie später auf der Karte: jede Reihe rückt um ihre Höhe nach oben, vorn verdeckt hinten."""
    H, W = h.shape
    g = vergroessern(h, (H * mal, W * mal))
    m = np.clip(vergroessern(mask, g.shape), 0, 1)
    e = d / mal
    gy, gx = np.gradient(g, e)
    n = 1 / np.sqrt(1 + gx ** 2 + gy ** 2)
    licht = np.clip((gx * 0.72 + gy * 0.30 + 0.62) * n, 0, 1.2)
    top = g / HUB
    schnee = np.clip((top - 0.42 - (1 - n) * 0.25) * 9, 0, 1)
    fels = np.array([128, 116, 104], np.float32)
    gras = np.array([122, 128, 84], np.float32)
    gr = np.clip(1 - (top - 0.10) * 10, 0, 1)[..., None]
    c = fels * (1 - gr) + gras * gr
    c = c * (1 - schnee[..., None]) + np.array([236, 236, 234]) * schnee[..., None]
    c = c * (0.34 + 0.86 * licht[..., None]) * (np.array([0.92, 0.96, 1.08]) * (1 - licht[..., None] * 0.6) + np.array([1.05, 1.0, 0.92]) * licht[..., None] * 0.6)
    a = np.clip(m * 3, 0, 1)[..., None]
    c = np.array([176, 164, 110]) * (1 - a) + c * a
    bild = np.zeros((H * mal, W * mal, 3), np.float32)
    ys, xs = np.arange(H * mal), np.arange(W * mal)
    z = np.round(ys[:, None] - g / e).astype(int)
    vor = np.vstack([z[:1], z[:-1]])
    for y in ys:
        for dz in range(0, 5):
            t = np.clip(z[y] - dz, 0, len(ys) - 1)
            ok = (z[y] - dz > vor[y]) | (dz == 0)
            bild[t[ok], xs[ok]] = c[y][ok]
    Image.fromarray(np.clip(bild, 0, 255).astype(np.uint8)).save(pfad)


def rundblick(k, pfad):
    """Vier Ansichten des Ausschnitts, von Süden, Westen, Norden und Osten, schräg von oben. Prüft, ob das Gelände mit
    den Bächen auch dann stimmt, wenn die Karte einmal gedreht wird."""
    ganz = lesen()
    P = np.array([p for p in flussbetten(weich(ganz[::2, ::2], 3), np.zeros(ganz.shape, np.uint8)) if k[0] <= p[0] < k[2] and k[1] <= p[1] < k[3]])
    h = ganz[k[1]:k[3], k[0]:k[2]]
    bach = np.zeros(h.shape, bool)
    bach[(P[:, 1] - k[1]).astype(int), (P[:, 0] - k[0]).astype(int)] = True
    mal, bilder = 2, []
    for dreh, name in ((0, "von Sueden"), (3, "von Westen"), (2, "von Norden"), (1, "von Osten")):
        a = np.rot90(h, dreh)
        w = np.asarray(Image.fromarray(np.rot90(bach, dreh).astype(np.uint8) * 255).resize((a.shape[1] * mal, a.shape[0] * mal), Image.NEAREST)) > 0
        g = vergroessern(np.ascontiguousarray(a), (a.shape[0] * mal, a.shape[1] * mal))
        gy, gx = np.gradient(g, 1 / mal)
        licht = np.clip((gx * 0.8 + gy * 0.3 + 0.6) / np.sqrt(1 + gx ** 2 + gy ** 2), 0, 1.1)[..., None]
        t = np.clip(g / 4, 0, 1)[..., None]
        c = np.array([132, 146, 96]) * (1 - t) + np.array([146, 136, 126]) * t
        c = np.where((g > 17)[..., None], [238, 238, 236], c) * (0.35 + 0.8 * licht)
        c[w] = [70, 150, 190]
        hoch, breit = g.shape
        tief = 0.62  # Blick etwa 38 Grad über dem Boden
        bild = np.full((int(hoch * tief) + 70, breit, 3), 236, np.float32)
        oben = np.full(breit, bild.shape[0], int)
        zeile = np.clip((np.arange(hoch)[:, None] * tief + 64 - g * mal * 0.78).astype(int), 0, bild.shape[0] - 1)
        for y in range(hoch - 1, -1, -1):  # von vorn nach hinten, jede Spalte füllt nur, was noch frei ist
            for x in np.nonzero(zeile[y] < oben)[0]:
                bild[zeile[y, x]:oben[x], x] = c[y, x]
                oben[x] = zeile[y, x]
        im = Image.fromarray(np.clip(bild, 0, 255).astype(np.uint8))
        ImageDraw.Draw(im).text((8, 6), name, fill=(30, 30, 30))
        bilder.append(im)
    b, a = max(i.width for i in bilder), max(i.height for i in bilder)
    blatt = Image.new("RGB", (b * 2, a * 2), (236, 236, 236))
    for n, i in enumerate(bilder):
        blatt.paste(i, (n % 2 * b, n // 2 * a))
    blatt.save(pfad)


def zwischenland(h):
    """Das Gelände zwischen den Gebirgen als Bytes für die Datei: Hebung, Gestalt und Moor."""
    from landschaft import NULL, landschaft
    terrain = gelaende_daten()
    form, hebung, nass, gefaelle = landschaft(h, feste_linien(1, DATA_W, DATA_H, spitzen(terrain), terrain), REPO, VEC, lnglat_to_data)
    u2 = lambda a: np.clip(np.round(a * 1000), 0, 65535).astype("<u2").tobytes()
    g8 = np.round(np.sign(gefaelle) * np.clip(np.abs(gefaelle), 0, 1) ** 0.6 * 127 + 128).astype(np.uint8)  # flache Hänge bekommen mehr Stufen
    return u2(hebung) + u2(form + NULL) + np.round(nass * 255).astype(np.uint8).tobytes() + g8.tobytes()


def schreiben(h):
    R, K = 4, 256
    p = np.pad(h, R)
    nr, kacheln = np.full((DATA_H // K, DATA_W // K), -1, np.int16), []
    for j in range(nr.shape[0]):
        for i in range(nr.shape[1]):
            t = p[j * K:(j + 1) * K + 2 * R, i * K:(i + 1) * K + 2 * R]
            if t.max() > 0.1:
                nr[j, i] = len(kacheln)
                t = np.clip(np.round(t * 1000), 0, 65535).astype(np.uint16)
                kacheln.append(np.diff(t, axis=1, prepend=np.uint16(0)))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    neu = OUT + ".neu"
    with open(neu, "wb") as f:
        f.write(nr.astype("<i2").tobytes())
        f.write(np.stack(kacheln).astype("<u2").tobytes())
        f.write(huegelmaske(h).tobytes())
        f.write(zwischenland(h))
        f.write(np.clip(np.round(halb(h) * 8), 0, 255).astype(np.uint8).tobytes())  # bleibt am Ende: hires_worker.js liest von hinten
    os.replace(neu, OUT)  # nie eine halbe Datei ausliefern
    print(f"[export_gebirge] {OUT} | {os.path.getsize(OUT) / 1e6:.1f} MB | {len(kacheln)} Kacheln")


def nur_land():
    """Tauscht in der vorhandenen Datei nur das Gelände zwischen den Gebirgen aus."""
    pfad = OUT if os.path.exists(OUT) else os.path.join(VEC, "gebirge.bin")
    b, ende = open(pfad, "rb").read(), (DATA_H // 2) * (DATA_W // 2)
    n = int(np.frombuffer(b, "<i2", (DATA_H // 256) * (DATA_W // 256)).max()) + 1
    vorn = (DATA_H // 256) * (DATA_W // 256) * 2 + n * 264 * 264 * 2 + (DATA_H // 16) * (DATA_W // 16)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT + ".neu", "wb") as f:
        f.write(b[:vorn] + zwischenland(lesen()) + b[-ende:])
    os.replace(OUT + ".neu", OUT)
    print(f"[export_gebirge] {OUT} | Gelände zwischen den Gebirgen neu")


def lesen():
    """Höhe der ganzen Karte aus der zuletzt geschriebenen Datei."""
    pfad = OUT if os.path.exists(OUT) else os.path.join(VEC, "gebirge.bin")
    b = open(pfad, "rb").read()
    R, K = 4, 256
    nr = np.frombuffer(b, "<i2", (DATA_H // K) * (DATA_W // K)).reshape(DATA_H // K, -1)
    kacheln = np.frombuffer(b, "<u2", (int(nr.max()) + 1) * (K + 2 * R) ** 2, nr.nbytes).reshape(-1, K + 2 * R, K + 2 * R)
    h = np.zeros((DATA_H, DATA_W), np.float32)
    for j, i in zip(*np.nonzero(nr >= 0)):
        h[j * K:(j + 1) * K, i * K:(i + 1) * K] = (np.cumsum(kacheln[nr[j, i]], axis=1, dtype=np.uint16) / 1000)[R:-R, R:-R]
    return h


def rahmen(k, rand):
    """Ausschnitt mit Rand, Ecken auf Vielfachen von 256, damit die Kacheln liegen wie bei der ganzen Karte."""
    return [max(0, (k[0] - rand) // 256 * 256), max(0, (k[1] - rand) // 256 * 256), min(DATA_W, -(-(k[2] + rand) // 256) * 256), min(DATA_H, -(-(k[3] + rand) // 256) * 256)]


def teil(k):
    """Rechnet einen Ausschnitt neu und blendet ihn über 24 Daten-Pixel in das vorhandene Gelände."""
    a = rahmen(k, 96)
    neu, alt = rechnen(a)[0], lesen()
    x, y = np.arange(a[0], a[2])[None, :], np.arange(a[1], a[3])[:, None]
    g = np.clip(np.minimum(np.minimum(x - k[0], k[2] - x), np.minimum(y - k[1], k[3] - y)) / 24 + 1, 0, 1).astype(np.float32)
    s = (slice(a[1], a[3]), slice(a[0], a[2]))
    alt[s] = alt[s] * (1 - g) + neu * g
    schreiben(alt)


def quellen(k):
    """Bachanfänge im Ausschnitt: Höhe des Geländes bergauf und zu beiden Seiten. Ein gutes Quelltal steigt nach allen drei Seiten an."""
    h = lesen()
    hoch = lambda x, y: h[int(np.clip(y, 0, DATA_H - 1)), int(np.clip(x, 0, DATA_W - 1))]
    for x, y, dx, dy in sorted(baeche()[2], key=lambda q: (q[1], q[0])):
        if not (k[0] < x < k[2] and k[1] < y < k[3]):
            continue
        oben, l, r = (max(hoch(x + ex * t, y + ey * t) for t in range(4, 26, 2)) for ex, ey in ((dx, dy), (dy, -dx), (-dy, dx)))
        if max(oben, l, r) > 1:
            print(f"{x:7.0f} {y:6.0f}  bergauf {oben:4.1f}  links {l:4.1f}  rechts {r:4.1f}  " + ("" if oben > 1.5 and min(l, r) > 1 else "kein Talschluss"))


if __name__ == "__main__":
    was = sys.argv[1] if len(sys.argv) > 1 else "alles"
    k = [int(float(v)) for v in sys.argv[2].split(",")] if len(sys.argv) > 2 else None
    if was not in ("alles", "teil", "probe", "quellen", "rundblick", "land", "orte") or (was not in ("alles", "land", "orte") and not k):
        sys.exit(__doc__)
    if was == "rundblick":
        rundblick(k, sys.argv[3])
        sys.exit()
    if was == "quellen":
        quellen(k)
        sys.exit()
    if was == "orte":
        ortsboden_merken()
        sys.exit()
    with open(os.path.join(VEC, "gebirge.lock"), "w") as sperre:  # braucht viel Speicher: immer nur eine Rechnung auf dem Rechner
        fcntl.flock(sperre, fcntl.LOCK_EX)
        if was == "probe":
            a = rahmen(k, 0)
            h, m, f = rechnen(a)
            probebild(h, m, sys.argv[3], 1, 2)
        elif was == "teil":
            teil(k)
        elif was == "land":
            nur_land()
        else:
            schreiben(rechnen()[0])
