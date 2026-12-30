"""Das Gelände zwischen den Gebirgen für export_gebirge.py: Ebene, Hügelland, Vorberge und Täler aus einem Guss.

Ausgang sind die Höhen der Kartendaten. Land hebt sich, Wasser trägt es ab, und alle Rinnen münden in die Flüsse der Karte.
Zum Gebirge hin hebt sich das Land stärker, dort entstehen Vorberge. An Flüssen liegen ebene Auen, Moore liegen in Senken.

Drei Raster, je 4 Daten-Pixel ein Wert, dazu das Gefälle doppelt so fein:
  form     Gestalt des Bodens, das Wasser liegt auf 0. Daraus kommen Licht und Schatten (web/js/swell_layer.js)
  hebung   so weit rücken Bäume, Höfe und Funde nach oben. An Wasser, Wegen und Orten 0, dort liegen Linien und Namen
  nass     0 bis 1, wo Moor und Sumpf ist
  gefaelle Steigung nach Osten und Süden, je 2 Daten-Pixel. Darin stecken auch die kleinen Seitentäler
"""

import glob
import json
import os
import re

import numpy as np
from PIL import Image, ImageDraw

ZELLE = 4            # Daten-Pixel je Wert
NULL = 4.0           # form wird um so viel angehoben gespeichert, Senken liegen unter 0
HOCH = {0: 2.0, 1: 1.6, 2: 2.0, 3: 1.6, 4: 0.3, 5: 3.0, 6: 3.4, 7: 3.4, 8: 6.5, 9: 9.0, 10: 3.0, 11: 1.6}  # Hebung je Landart, siehe class_ids im Manifest
WEIT = {"Osgiliath": 24, "Rammas": 32, "Minas Tirith": 14, "Isengard": 16, "Rivendell": 24}
RAND, HANG = 2.4, 0.42  # so weit bleibt es neben Wasser und Wegen flach, danach steigt der Boden höchstens so steil
RUNDEN = 14


def _abstand(fest, weit):
    """Abstand zur nächsten festen Stelle, in Feldern, genau bis `weit`."""
    f = np.where(fest, 0, 1e4).astype(np.float32)
    n = np.arange(f.shape[0], dtype=np.float32)[:, None]
    ab = np.minimum(np.minimum.accumulate(f - n, 0) + n, (np.minimum.accumulate((f + n)[::-1], 0))[::-1] - n) ** 2
    aus = ab.copy()
    for k in range(1, weit + 1):
        aus[:, k:] = np.minimum(aus[:, k:], ab[:, :-k] + k * k)
        aus[:, :-k] = np.minimum(aus[:, :-k], ab[:, k:] + k * k)
    return np.sqrt(np.minimum(aus, 1e8))


def _bauten(repo):
    """Orte mit eigenem Körper [(x, y, Halbmesser)]."""
    aus = []
    for pfad in [os.path.join(repo, "web/js/solid_sites.js"), *glob.glob(os.path.join(repo, "web/js/orte/*.js"))]:
        for zeile in open(pfad, encoding="utf-8"):
            for x, y in re.findall(r"\bat: \[([\d.]+), ([\d.]+)\]", zeile):
                c = re.search(r"clear: ([\d.]+)", zeile)
                r = float(c.group(1)) + 3 if c else 13
                name = re.match(r'\s*"?([\w\' ]+)"?: \{', zeile)
                aus.append((float(x), float(y), max(r, WEIT.get(name.group(1), 0) if name else 0)))
            # Kurzformen der Funde: site(Kennung, Ort, Boden, Höhe, halbe Breite, Platz, ...) und fund(Kennung, Ort, Baufunktion, Halbmesser, Höhe, Platz, ...)
            kurz = re.search(r'\b(?:site|fund)\("[\w-]+", \[([\d.]+), ([\d.]+)\], [^,]+, [\d.]+, [\d.]+, ([\d.]+)', zeile)
            if kurz:
                aus.append((float(kurz.group(1)), float(kurz.group(2)), float(kurz.group(3)) + 3))
    text = open(os.path.join(repo, "web/js/solid_sites.js"), encoding="utf-8").read()
    for name, r in WEIT.items():  # Einträge über mehrere Zeilen
        m = re.search(r'"?%s"?: \{(.*?)\bat: \[([\d.]+), ([\d.]+)\]' % name, text, re.S)
        if m:
            aus.append((float(m.group(2)), float(m.group(3)), r))
    return aus


def _wasser(vec, ort, form, zelle=ZELLE):
    """Breites Wasser, Bäche und die Dichte der Moore."""
    breit, bach = Image.new("L", form[::-1], 0), Image.new("L", form[::-1], 0)
    P = lambda l: [tuple(v / zelle - 0.5 for v in ort(*c)) for c in l]
    lade = lambda f: json.load(open(os.path.join(vec, f + ".geojson"), encoding="utf-8"))["features"]
    for f in lade("water"):
        g, k = f["geometry"], f["properties"]["kind"]
        if g["type"] == "Polygon":
            ImageDraw.Draw(breit).polygon(P(g["coordinates"][0]), fill=1, outline=1)
        elif k == "stream":
            for l in g["coordinates"]:
                ImageDraw.Draw(bach).line(P(l), fill=1, width=1)
    moor = np.zeros(form, np.float32)
    for f in lade("symbols") + lade("symbols_detail"):
        if re.match(r"marsh_", f["properties"]["sprite"]):
            x, y = P([f["geometry"]["coordinates"]])[0]
            if 0 <= x < form[1] - 1 and 0 <= y < form[0] - 1:
                moor[int(y + 0.5), int(x + 0.5)] = 1
    return np.asarray(breit) > 0, np.asarray(bach) > 0, moor


def landschaft(h, fest, repo, vec, ort, log=print):
    """form, hebung, nass, gefaelle. h: Gebirge und Hügel, fest: Wasser 1, Wege 2, Orte 3, beide je Daten-Pixel."""
    from export_gebirge import abtragen, rauschen, vergroessern, weich
    H, W = h.shape
    form = (H // ZELLE, W // ZELLE)
    rng = np.random.default_rng(1420)
    auf4 = lambda a, w=np.mean: w(a.reshape(form[0], ZELLE, form[1], ZELLE), (1, 3))
    breit, bach, moor = _wasser(vec, ort, form)
    imp = os.path.join(repo, ".mapcache/import")
    cls = np.load(os.path.join(imp, "terrain_classes.npy"))
    q = cls.shape[0] // form[0]
    cls = cls[q // 2::q, q // 2::q][:form[0], :form[1]]
    roh = np.load(os.path.join(imp, "heightmap.npy")).astype(np.float32)
    roh = roh.reshape(form[0], roh.shape[0] // form[0], form[1], roh.shape[1] // form[1]).mean((1, 3))
    meer = (cls == 255) | breit
    ab_fluss = _abstand(breit | bach, 40)
    ab_breit = _abstand(breit, 24)

    # Wie stark sich das Land hebt: nach Landart, und zum Gebirge hin immer mehr. Das sind die Vorberge
    berg = weich(np.minimum(auf4(h) / 6, 1).astype(np.float32), 1.5)
    nah, weit = weich(berg, 9), weich(berg, 26)
    hoch = weich(np.array([HOCH.get(i, 0) for i in range(256)], np.float32)[cls], 5)
    hoch = hoch * (0.75 + 0.9 * rauschen(form, 50, rng) + 0.5 * rauschen(form, 17, rng)) + 11 * np.minimum(nah * 1.8, 1) + 7 * np.minimum(weit * 1.6, 1)
    # Eigene Gestalt der Kartendaten: Rücken und Täler, die dort schon stehen
    eigen = np.clip((weich(roh, 1.2) - weich(roh, 14)) / 2600, -1, 1)
    hoch *= np.clip(1 + 0.75 * eigen, 0.2, 2)
    # Einzelne Kuppen und Rücken auch in der Ebene
    kopf = np.clip(rauschen(form, 9, rng) * 2 - 0.42, 0, 1) * np.clip(rauschen(form, 40, rng) * 3 + 0.5, 0, 1)
    hoch += 9 * kopf * (hoch > 0.8)
    # Runde Hügel stehen nicht allein auf der Ebene, um sie herum hebt sich das ganze Land
    kuppen = weich(((auf4(h, np.max) > 1) & (nah < 0.16)).astype(np.float32), 5)
    hoch += 2.5 * np.clip(kuppen * 3.5, 0, 1)
    # Aue: neben breiten Flüssen eben, mal breit, mal eng. Moore heben sich gar nicht
    nass = np.clip(weich(moor, 2.8) * 52 - 0.12 + 0.5 * rauschen(form, 5, rng), 0, 1) * np.clip(1 - weich(np.minimum(auf4(h), 1).astype(np.float32), 1.5) * 2, 0, 1)
    nass = nass * nass * (3 - 2 * nass) * (~meer)
    aue = np.clip((ab_breit - 2.5 - 3.5 * (rauschen(form, 12, rng) + 0.5)) / 2.5, 0.03, 1)
    hoch = np.clip(hoch, 0.2, 24) * aue * (1 - nass) ** 2

    sand = weich((cls == 3).astype(np.float32), 3)
    hart = weich((cls == 8).astype(np.float32), 4)
    K = (0.050 * (1 - 0.7 * sand) * np.exp(0.9 * rauschen(form, 13, rng))).astype(np.float32)
    steil = (0.16 + 0.16 * hart + 0.5 * np.minimum(nah * 1.6, 1)).astype(np.float32)
    start = (0.35 * hoch * (0.6 + 0.8 * (rauschen(form, 6, rng) + 0.5)) + 0.25 * rng.random(form)).astype(np.float32)
    start[meer | bach] = 0
    f, flaeche = abtragen(start, (hoch / RUNDEN).astype(np.float32), meer | bach, ZELLE, RUNDEN, K, steil, rng)
    log(f"Gelände höchstens {f.max():.1f}, im Mittel {f[~meer].mean():.2f}")
    # Zweiter Durchgang, doppelt so fein: Das Wasser schneidet kleine Seitentäler in die Hänge
    zart = (form[0] * 2, form[1] * 2)
    fein = lambda a: vergroessern(a.astype(np.float32), zart)
    breit2, bach2, _ = _wasser(vec, ort, zart, 2)
    zu = breit2 | bach2 | (fein(meer & ~breit) > 0.5)
    hoch2 = np.clip(fein(hoch), 0, None)
    f = np.clip(fein(f), 0, None) + hoch2 * 0.22 * (rauschen(zart, 9, rng) + rauschen(zart, 5, rng) + 0.7) + hoch2 * 0.12 * rng.random(zart).astype(np.float32)
    f[zu] = 0
    f, _ = abtragen(f.astype(np.float32), hoch2 * 0.035, zu, 2, 6, fein(K) * 2.2, fein(steil) * 1.15, rng)
    f = f.astype(np.float32)
    # Grasland ist gerundet, Fels bleibt kantig
    rund = np.clip(1 - fein(nah) * 1.6, 0, 1)
    f = weich(f, 0.7) * (1 - rund) + weich(f, 1.3) * rund
    # Dünen: lange Rücken quer zum Wind, auf der Leeseite steiler
    jj, ii = np.mgrid[0:zart[0], 0:zart[1]].astype(np.float32) / 2
    u = (ii * 0.86 + jj * 0.5) / 4.6 + 3.2 * fein(rauschen(form, 14, rng)) + 1.1 * fein(rauschen(form, 5, rng))
    zahn = u - np.floor(u)
    f += fein(sand) * 1.5 * np.where(zahn < 0.7, zahn / 0.7, (1 - zahn) / 0.3) * np.clip(0.6 + 1.6 * fein(rauschen(form, 24, rng)), 0, 1) * np.clip(fein(ab_fluss) / 6, 0, 1)
    # Moor: eine flache Schüssel, ringsum steigt das Land an
    n2 = np.clip(fein(nass), 0, 1)
    f = f * (1 - 0.85 * n2) - 1.7 * n2
    f[zu & ~bach2] = np.minimum(f[zu & ~bach2], 0)
    f = f.astype(np.float32)
    # Licht und Schatten sollen Täler und Rücken zeigen, nicht die Neigung ganzer Landstriche: Die zieht man wie in der Kartografie ab
    eben = f - fein(weich(f.reshape(form[0], 2, form[1], 2).mean((1, 3)), 7)) * 0.78
    sy, sx = np.gradient(eben, 2.0)
    gefaelle = np.stack([sx, sy], -1)
    f = f.reshape(form[0], 2, form[1], 2).mean((1, 3))

    # So weit dürfen Dinge nach oben rücken
    k2 = fest.reshape(H // 2, 2, W // 2, 2).max((1, 3)) > 0
    for x, y, r in _bauten(repo):
        s = (slice(max(0, int((y - r) / 2)), int((y + r) / 2) + 2), slice(max(0, int((x - r) / 2)), int((x + r) / 2) + 2))
        j2, i2 = np.ogrid[s[0], s[1]]
        k2[s] |= np.hypot(i2 * 2 - x, j2 * 2 - y) < r
    ab = _abstand(k2, 24) * 2
    ab = ab.reshape(form[0], 2, form[1], 2).mean((1, 3))
    grenze = np.clip(ab - RAND, 0, None) * HANG
    w = np.clip(weich(f, 1.0), 0, 14) * 0.9
    w = np.minimum(grenze * w / np.maximum(grenze + w * 0.4, 1e-3), grenze)
    w *= np.clip(1 - weich(np.minimum(auf4(h, np.max), 2).astype(np.float32), 0.9) / 0.9, 0, 1)  # im Gebirge zählt nur das Gelände selbst
    w = weich(w.astype(np.float32), 0.9) * np.clip((ab - 1.5) / 3, 0, 1)
    return f, w.astype(np.float32), nass.astype(np.float32), gefaelle
