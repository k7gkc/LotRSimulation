"""Einzelne Berge, zum Kern eines Gebirges hin zu Ketten verbunden (gebraucht von export_gebirge.py).

Jeder Berg ist ein eigener Körper: vom Gipfel laufen Grate herab, von den Graten Rippen, dazwischen liegen ebene Flanken.
Er ist vorn steiler als im Grundriss breit, darum steht er wie auf den gezeichneten Karten vor dem, was hinter ihm liegt.
Wo Berge stehen und wie hoch sie werden, sagt weiter das Zielfeld aus gebirge/*/gebirge.js. Wie sie aussehen, sagt STIL.
"""

import multiprocessing

import numpy as np
from PIL import Image, ImageFilter

# Grundform der Berge. breit: halbe Breite je Höhe, tief: Tiefe je Breite, e: Profil (über 1 spitzes Horn, unter 1 Kuppe),
# grate: Anzahl, rippen: Seitenrippen je Grat, zack: Zacken im Grat, bieg: wie krumm Grate laufen, hang: Steilheit der
# Flanken, neig: Schlagseite nach rechts, stufe: Höhe von Felsbändern, dicht: Abstand der Berge, sattel: Höhe der
# Verbindung zum Nachbarn, zwilling: Anteil der Berge mit zweitem Gipfel, platt: Tafel ab diesem Anteil der Höhe,
# rund: wie stark der Gipfel verwittert ist, klein: Anteil kleiner Vorberge, max: höchster Berg
# arten: wie oft ein Berg einer dieser Arten ist: Gipfel, lange Mauer mit vielen Spitzen, Kar, Nadeln, Dom
STIL = {
    "horn":   dict(arten=(0.38, 0.17, 0.22, 0.23, 0), zwilling=0.30, platt=0, rund=0, breit=0.92, tief=0.56, e=1.35, grate=5, rippen=4, zack=0.24, bieg=0.35, hang=1.9, neig=0.0, stufe=0, dicht=1.0, sattel=0.30, klein=0.7, max=24),
    "alp":    dict(arten=(0.33, 0.25, 0.26, 0.06, 0.1), zwilling=0.40, platt=0, rund=0, breit=1.18, tief=0.60, e=1.05, grate=5, rippen=5, zack=0.15, bieg=0.45, hang=1.5, neig=0.0, stufe=0, dicht=1.0, sattel=0.42, klein=0.9, max=22),
    "alt":    dict(arten=(0.36, 0.3, 0.1, 0, 0.24), zwilling=0.25, platt=0, rund=0.55, breit=1.65, tief=0.66, e=0.75, grate=5, rippen=3, zack=0.04, bieg=0.55, hang=0.95, neig=0.0, stufe=0, dicht=1.1, sattel=0.35, klein=0.8, max=15),
    "zahn":   dict(arten=(0.34, 0.18, 0.04, 0.44, 0), zwilling=0.45, platt=0, rund=0, breit=0.66, tief=0.55, e=1.25, grate=4, rippen=3, zack=0.36, bieg=0.20, hang=2.7, neig=0.25, stufe=0, dicht=1.05, sattel=0.38, klein=0.5, max=23),
    "tafel":  dict(arten=(0.45, 0.33, 0, 0, 0.22), zwilling=0.15, platt=0.74, rund=0, breit=1.25, tief=0.78, e=0.85, grate=6, rippen=2, zack=0.04, bieg=0.30, hang=1.5, neig=0.0, stufe=2.3, dicht=1.1, sattel=0.25, klein=0.6, max=14),
    "eis":    dict(arten=(0.38, 0.17, 0.33, 0.12, 0), zwilling=0.20, platt=0, rund=0, breit=1.02, tief=0.56, e=1.20, grate=4, rippen=3, zack=0.18, bieg=0.25, hang=1.7, neig=-0.15, stufe=0, dicht=1.1, sattel=0.30, klein=0.5, max=23),
    "wand":   dict(arten=(0.28, 0.5, 0.17, 0.05, 0), zwilling=0.50, platt=0.88, rund=0, breit=1.05, tief=0.50, e=0.80, grate=6, rippen=5, zack=0.11, bieg=0.20, hang=2.3, neig=0.0, stufe=4.0, dicht=0.95, sattel=0.45, klein=0.6, max=21),
    "huegel": dict(arten=(1, 0, 0, 0, 0), zwilling=0.35, platt=0, rund=0.75, breit=2.7, tief=0.90, e=0.8, grate=4, rippen=1, zack=0.0, bieg=0.5, hang=0.5, neig=0.0, stufe=0, dicht=1.0, sattel=0.0, klein=0, max=7),
    "pult":   dict(arten=(0.45, 0.3, 0.18, 0.07, 0), zwilling=0.15, platt=0, rund=0, breit=1.15, tief=0.58, e=1.00, grate=4, rippen=4, zack=0.12, bieg=0.30, hang=1.6, neig=0.55, stufe=0, dicht=1.0, sattel=0.35, klein=0.7, max=17),
}


def zelt(h, x0, y0, pts, hang, tief):
    """Dach über einem Linienzug (x, y, Höhe): Grat oben, ebene Flanken zu beiden Seiten."""
    H, W = h.shape
    p = np.asarray(pts, np.float32)
    rand = p[:, 2].max() / hang + 2
    i0, i1 = int(max(0, p[:, 0].min() - rand - x0)), int(min(W, p[:, 0].max() + rand - x0 + 1))
    j0, j1 = int(max(0, p[:, 1].min() - rand * tief - y0)), int(min(H, p[:, 1].max() + rand * tief - y0 + 1))
    if i1 <= i0 or j1 <= j0:
        return
    x, y = np.arange(i0, i1, dtype=np.float32)[None] + x0 + 0.5, np.arange(j0, j1, dtype=np.float32)[:, None] + y0 + 0.5
    s = h[j0:j1, i0:i1]
    for (ax, ay, ah), (bx, by, bh) in zip(p, p[1:]):
        dx, dy = bx - ax, (by - ay) / tief
        t = np.clip(((x - ax) * dx + (y - ay) / tief * dy) / (dx * dx + dy * dy + 1e-6), 0, 1)
        q = np.hypot(x - ax - t * dx, (y - ay) / tief - t * dy)
        np.maximum(s, ah + (bh - ah) * t - q * hang, out=s)


def grat(x, y, h, w, laenge, st, tief, rng, e, ziel=0.0):
    """Linienzug vom Gipfel hinab in Richtung w, mit Zacken und Knicken."""
    n = max(4, int(laenge / 2.2))
    aus, kurve = [(x, y, h)], rng.normal(0, st["bieg"])
    px, py, a = x, y, w
    for k in range(1, n + 1):
        t = k / n
        a += (kurve + rng.normal(0, st["bieg"] * 1.3)) / n * 2.2
        px += np.cos(a) * laenge / n
        py += np.sin(a) * laenge / n * tief
        hh = ziel + (h - ziel) * (1 - t) ** e
        if k < n:
            hh *= 1 + rng.normal(0, st["zack"]) * (1 - t * 0.5)
        aus.append((px, py, min(hh, aus[-1][2] * 1.08)))
    return aus


def berg(h, x0, y0, x, y, hoch, r, st, rng, e=None):
    """Ein Berg mit eigenem Gesicht: Schärfe und Schlagseite wechseln, manche haben einen zweiten Gipfel oder eine Schulter."""
    benannt = e is not None
    e = e or st["e"] * rng.uniform(0.78, 1.25)
    st = {**st, "neig": float(np.clip(st["neig"] + (0 if benannt else rng.normal(0, 0.28)), -0.8, 0.8))}
    art = 0 if benannt or hoch < 7 else int(rng.choice(5, p=np.array(st["arten"]) / sum(st["arten"])))
    if art == 1:
        mauer(h, x0, y0, x, y, hoch, r, st, rng, e)
    elif art == 3:
        nadeln(h, x0, y0, x, y, hoch, r, st, rng, e)
    else:
        koerper(h, x0, y0, x, y, hoch, r, st, rng, e)
    if art == 2:
        kar(h, x0, y0, x, y, hoch, r, st, rng)
    if art == 4:
        st = {**st, "rund": max(0.5, st["rund"])}
    if hoch > 7 and not benannt and art in (0, 2):
        s = rng.choice([-1, 1])
        if rng.random() < st["zwilling"]:
            koerper(h, x0, y0, x + s * r * rng.uniform(0.36, 0.58), y + rng.uniform(-0.10, 0.22) * r, hoch * rng.uniform(0.66, 0.88), r * rng.uniform(0.55, 0.75), st, rng, e)
        elif rng.random() < 0.5:
            koerper(h, x0, y0, x + s * r * rng.uniform(0.5, 0.75), y + rng.uniform(0.05, 0.35) * r, hoch * rng.uniform(0.35, 0.55), r * rng.uniform(0.4, 0.55), st, rng, e)
    if st["rund"]:
        q = np.clip(h / hoch, 0, 1)
        h[:] = hoch * (q * (1 - st["rund"]) + st["rund"] * (1 - (1 - q) ** 1.7) * 0.92)
    if st["platt"] and hoch > 4:
        kante = hoch * st["platt"] * (1 if benannt else rng.uniform(0.85, 1.1))
        h[:] = np.where(h > kante, kante + (h - kante) * 0.16, h)


def mauer(h, x0, y0, x, y, hoch, r, st, rng, e):
    """Ein langer Bergzug: mehrere Spitzen auf einem Kamm, jede anders hoch, davor Pfeiler."""
    n, a = int(rng.integers(3, 6)), rng.normal(0, 0.28)
    lagen = np.linspace(-1.05, 1.05, n) + rng.normal(0, 0.09, n)
    hoehen = hoch * rng.uniform(0.62, 0.96, n)
    hoehen[rng.integers(0, n)] = hoch
    pts = [(x + np.cos(a) * r * q, y + np.sin(a) * r * q * st["tief"] + rng.normal(0, 0.06) * r, z) for q, z in zip(lagen, hoehen)]
    for (px, py, pz) in pts:
        koerper(h, x0, y0, px, py, pz, r * rng.uniform(0.46, 0.64), {**st, "grate": 4, "rippen": max(1, st["rippen"] - 1)}, rng, e)
    kamm = []
    for p, q in zip(pts, pts[1:]):  # Scharten zwischen den Spitzen, mal flach, mal tief
        kamm += [(p[0], p[1], p[2] * 0.94), ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + rng.normal(0, 0.05) * r, min(p[2], q[2]) * rng.uniform(0.62, 0.88))]
    zelt(h, x0, y0, kamm + [(pts[-1][0], pts[-1][1], pts[-1][2] * 0.94)], max(st["hang"], 1.2), st["tief"])


def nadeln(h, x0, y0, x, y, hoch, r, st, rng, e):
    """Eine Gruppe schlanker Türme auf gemeinsamem Sockel."""
    koerper(h, x0, y0, x, y, hoch * 0.5, r * 0.95, st, rng, max(e, 1.0))
    schlank = {**st, "grate": 4, "rippen": 1, "hang": st["hang"] * 1.35, "zack": st["zack"] * 0.8}
    for k in range(int(rng.integers(4, 8))):
        w, q = rng.uniform(0, 2 * np.pi), rng.uniform(0.12, 0.72) if k else 0.0
        koerper(h, x0, y0, x + np.cos(w) * q * r, y + np.sin(w) * q * r * st["tief"], hoch * (1 if k == 0 else rng.uniform(0.5, 0.92)), r * rng.uniform(0.26, 0.38), schlank, rng, e)


def kar(h, x0, y0, x, y, hoch, r, st, rng):
    """Ein Gletscher hat vorn einen Kessel ausgeschürft: steile Rückwand, flacher Boden, zwei Arme."""
    cx, cy, rad = x + rng.normal(0, 0.16) * r, y + r * st["tief"] * rng.uniform(0.42, 0.6), r * rng.uniform(0.34, 0.48)
    j, i = np.ogrid[0:h.shape[0], 0:h.shape[1]]
    q = np.hypot((i + x0 + 0.5 - cx) / rad, (j + y0 + 0.5 - cy) / (rad * 0.8))
    np.minimum(h, hoch * (rng.uniform(0.16, 0.30) + 0.62 * q ** 2.6), out=h)


def koerper(h, x0, y0, x, y, hoch, r, st, rng, e):
    """Ein Gipfel: Grate vom Gipfel, Rippen von den Graten. Höhe und Breite in Daten-Pixeln."""
    tief, hang = st["tief"], max(st["hang"], hoch / r * 1.15)
    neig = st["neig"]
    n = st["grate"] if hoch > 7 else 3
    # ein Grat nach vorn, einer nach jeder Seite, der Rest dazwischen: so liest man den Berg von vorn
    winkel = [np.pi / 2 + rng.normal(0, 0.45), rng.normal(0.12, 0.16), np.pi - rng.normal(0.12, 0.16)]
    winkel += [rng.uniform(np.pi * 1.1, np.pi * 1.9) for _ in range(max(0, n - 4))]
    if n > 3:
        winkel.append(np.pi / 2 + rng.choice([-1, 1]) * rng.uniform(0.6, 0.95))
    for w in winkel:
        seite = np.cos(w)
        l = r * rng.uniform(0.85, 1.12) * (1 - neig * seite * 0.6)
        zug = grat(x, y, hoch, w, l, st, tief, rng, e)
        zelt(h, x0, y0, zug, hang, tief)
        if hoch < 5:
            continue
        m = max(1, round(st["rippen"] * min(1.3, hoch / 14)))
        for k in range(m):
            t = (k + rng.uniform(0.35, 0.85)) / m * 0.86
            q = zug[min(len(zug) - 2, max(1, int(t * (len(zug) - 1))))]
            for s in ((-1, 1) if rng.random() < 0.55 else (rng.choice([-1, 1]),)):
                l2 = max(2.5, l * rng.uniform(0.28, 0.5) * (1.15 - t))
                zelt(h, x0, y0, grat(q[0], q[1], q[2] * 0.97, w + s * rng.uniform(0.65, 1.15), l2, st, tief, rng, 1.05), hang * 1.12, tief)


def setzen(ziel, frei, kern, stil_an, fest_gipfel, d, rng):
    """Wo Berge stehen: große zuerst, dann mittlere, dann Vorberge. Liefert (x, y, Höhe, Breite, Stil)."""
    H, W = ziel.shape
    belegt = np.zeros(ziel.shape, np.float32)
    deckel = np.full(ziel.shape, 99, np.float32)  # rund um benannte Berge bleiben die Nachbarn niedriger
    aus = []
    jj, ii = np.mgrid[0:H, 0:W].astype(np.float32)

    def merken(x, y, rx, ry):
        s = (slice(max(0, int((y - ry) / d)), int((y + ry) / d) + 2), slice(max(0, int((x - rx) / d)), int((x + rx) / d) + 2))
        q = 1 - np.hypot((ii[s] * d + d / 2 - x) / rx, (jj[s] * d + d / 2 - y) / ry)
        np.maximum(belegt[s], (q > 0).astype(np.float32), out=belegt[s])

    for x, y, r, h, e in fest_gipfel:
        st = stil_an(x, y)
        merken(x, y - h * 0.1, r * 0.62, r * 0.42)
        q = np.hypot((ii * d - x) / (r * 1.9), (jj * d - y + h * 0.3) / (h * 1.2 + r * 0.6))
        np.minimum(deckel, np.where(q < 1, h * (0.26 + 0.34 * q), 99), out=deckel)
        if h > 20 and kern[int(y / d), int(x / d)] < 0.05:  # ein einsamer Berg wie der Erebor
            deckel[np.hypot(ii * d - x, (jj * d - y) * 1.3) < r * 2.6] = 0
        aus.append((x, y, h, r, st, e))
    def felder(schritt):  # weiche Zufallswerte 0 bis 1 über viele Berge hinweg
        g = rng.random((H // schritt + 3, W // schritt + 3)).astype(np.float32)
        return np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC))

    # Ein Gebirge hat Hauptstöcke und Lücken: hier wenige große Berge, dort viele kleine
    wucht, weite = 0.70 + 0.34 * felder(34) + 0.24 * felder(13), 0.80 + 0.50 * felder(26)
    for unten, oben, eng in ((10, 99, 1.05), (6, 10, 1.0), (3, 6, 1.15)):
        wert = np.minimum(ziel * (1.5 + 0.55 * kern) * wucht, frei + 6 * kern, deckel) * (1 - belegt)  # zum Kern hin wird es höher
        ys, xs = np.nonzero((wert > unten) & (rng.random(wert.shape) < 0.3))
        streu = wert[ys, xs] * rng.uniform(0.72, 1.0, len(ys))
        for k in np.argsort(-streu):
            j, i = ys[k], xs[k]
            if belegt[j, i]:
                continue
            x, y = (i + rng.random()) * d, (j + rng.random()) * d
            st = stil_an(x, y)
            if unten < 5 and rng.random() > st["klein"]:
                merken(x, y, 6, 4)
                continue
            h = min(float(wert[j, i]) * rng.uniform(0.9, 1.08), st["max"] * (0.85 + 0.35 * float(kern[j, i])), oben * 1.1)
            r = max(4.5, h * st["breit"] * rng.uniform(0.88, 1.15))
            eng_ = eng * weite[j, i] * (1.38 - 0.68 * float(np.clip(kern[j, i] * 1.5, 0, 1)))  # außen einzeln, innen dicht an dicht
            merken(x, y, r * eng_ * st["dicht"] * 1.05, max(r * st["tief"] * 0.95, h * 0.66) * eng_ * st["dicht"])
            aus.append((x, y, h, r, st, None))
    # Vorposten: Vor dem Gebirge stehen einzelne Berge, je weiter draußen, desto kleiner und seltener
    nah = np.asarray(Image.fromarray(((ziel > 2) * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(9)).filter(ImageFilter.BoxBlur(9))) / 255.0
    ys, xs = np.nonzero((nah > 0.03) & (ziel < 2) & (deckel > 10) & (frei > 7) & (belegt == 0) & (rng.random(ziel.shape) < 0.012))
    for k in rng.permutation(len(ys)):
        j, i = ys[k], xs[k]
        if belegt[j, i] or rng.random() > 0.5 + nah[j, i] * 2:
            continue
        x, y = (i + 0.5) * d, (j + 0.5) * d
        st = stil_an(x, y)
        h = min(4 + 14 * float(nah[j, i]) * rng.uniform(0.7, 1.5), float(frei[j, i]) * 0.8, 13)
        r = max(4.5, h * st["breit"])
        merken(x, y, r * 2.0, r * 1.4)
        aus.append((x, y, h, r, st, None))
    return aus


def saettel(h, x0, y0, berge, kern, d, von, bis):
    """Niedrige Verbindungen zum nächsten Nachbarn, sonst stünden die Berge wie Zuckerhüte in der Ebene."""
    gross = [b for b in berge if b[2] > 6]
    if len(gross) < 2:
        return
    P = np.array([(b[0], b[1]) for b in gross])
    for n, b in enumerate(gross):
        if not von <= b[1] < bis:
            continue
        rng = np.random.default_rng([int(b[0]), int(b[1]), 7])
        q = np.hypot(P[:, 0] - b[0], (P[:, 1] - b[1]) * 1.3)
        q[n] = 1e9
        k = float(kern[min(int(b[1] / d), kern.shape[0] - 1), min(int(b[0] / d), kern.shape[1] - 1)]) if b[0] >= 0 and b[1] >= 0 else 0
        for m in np.argpartition(q, min(4, len(q) - 1))[:4][np.argsort(q[np.argpartition(q, min(4, len(q) - 1))[:4]])][:4 if k > 0.4 else 1]:
            a = gross[m]
            if q[m] > (a[3] + b[3]) * 1.25:
                continue
            tief = min(a[2], b[2]) * (b[4]["sattel"] * (1 - k) + 0.72 * k) * rng.uniform(0.8, 1.12)
            mx, my = (a[0] + b[0]) / 2 + rng.normal(0, 2), (a[1] + b[1]) / 2 + rng.normal(0, 1.5)
            zelt(h, x0, y0, [(b[0], b[1], b[2] * (0.6 + 0.3 * k)), ((b[0] + mx) / 2 + rng.normal(0, 1.5), (b[1] + my) / 2, (b[2] * 0.75 + tief) / 2), (mx, my, tief), (a[0], a[1], a[2] * (0.6 + 0.3 * k))], 1.5, 0.6)


def bauen(ziel, frei, kern, stil_an, fest_gipfel, huegel, d, x0, y0, form, saat=1954):
    """Höhenfeld aus einzelnen Bergen auf dem Raster mit einem Daten-Pixel. ziel und frei liegen auf d Daten-Pixeln."""
    rng = np.random.default_rng(saat)
    liste = setzen(ziel, frei, kern, stil_an, [(x - x0, y - y0, r, h, e) for x, y, r, h, e in fest_gipfel], d, rng)
    for x, y, k, art in huegel:  # einzelne Tafelberge der Wüste, nicht zwischen den Bergen
        j, i = min(int(y / d), frei.shape[0] - 1), min(int(x / d), frei.shape[1] - 1)
        hoch = min((6.5 if art == "tafel" else 4.6) * k, float(frei[j, i]))
        if hoch > 2 and ziel[j, i] < 1.5:
            liste.append((x, y, hoch, hoch * STIL[art]["breit"], STIL[art], None))
    h = np.zeros(form, np.float32)
    global AUFTRAG
    AUFTRAG = (liste, form, x0, y0, saat, kern, d)
    n = 6
    with multiprocessing.get_context("fork").Pool(n) as pool:  # jeder Kern einen Streifen, Berge ragen über den Rand
        for j0, streifen in pool.imap_unordered(stueck, [(k, n * 3) for k in range(n * 3)]):
            np.maximum(h[j0:j0 + len(streifen)], streifen, out=h[j0:j0 + len(streifen)])
    return h, liste


AUFTRAG = None


def stueck(auftrag):
    """Baut jeden n-ten Streifen der Karte von Nord nach Süd."""
    k, n = auftrag
    liste, form, x0, y0, saat, kern, d = AUFTRAG
    von, bis = form[0] * k // n, form[0] * (k + 1) // n
    oben, unten = max(0, von - 80), min(form[0], bis + 80)
    h = np.zeros((unten - oben, form[1]), np.float32)
    saettel(h, 0, oben, liste, kern, d, von, bis)
    for x, y, hoch, r, st, e in liste:
        if not von <= y < bis:
            continue
        rx, ry = int(r * 1.7 + 6), int(r * 1.7 * st["tief"] + 6)
        i0, j0, i1, j1 = max(0, int(x) - rx), max(oben, int(y) - ry), min(form[1], int(x) + rx), min(unten, int(y) + ry)
        if i1 <= i0 or j1 <= j0:
            continue
        b = np.zeros((j1 - j0, i1 - i0), np.float32)
        # Zufall hängt am Ort: Ändert sich ein Berg, bleiben alle anderen, wie sie sind
        berg(b, i0, j0, x, y, hoch, r, st, np.random.default_rng([int(x + x0), int(y + y0), saat]), e)
        if st["stufe"]:  # Felsbänder: steile Wand, flache Terrasse
            q = b / st["stufe"]
            t = np.clip((q - np.floor(q) - 0.25) / 0.45, 0, 1)
            b = b * 0.25 + (np.floor(q) + t * t * (3 - 2 * t)) * st["stufe"] * 0.75
        np.maximum(h[j0 - oben:j1 - oben, i0:i1], b, out=h[j0 - oben:j1 - oben, i0:i1])
    return oben, h
