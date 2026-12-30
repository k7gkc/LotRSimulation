#!/usr/bin/env python3
"""
Wege und Routen aus einer Quelle: assets/karte_stil/wege.json.

Dort stehen die Wege mit festen Punkten. Hier bekommen sie ihre Windungen, immer dieselben, und zwar bevor
sie jemand benutzt. Die gezeichnete Straße (roads.geojson) und die Routen der Figuren (world_data.json)
liegen deshalb auf derselben Linie. Wer abseits der Wege unterwegs ist, bekommt die Tage dazu in `abseits`.

Etappen mit `wege` folgen genau diesen Wegen. Etappen mit `art` (land, pfadlos, boot, flug) legt wegfinder.py durchs Gelände,
`ueber` nennt Stationen auf der Strecke, auf Wunsch mit Tag.

  python tools/web_export/wege.py    schreibt roads.geojson und die Brücken in symbols_detail.geojson
"""

import json
import math
import os
import re
import sys

EXPORT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(os.path.dirname(EXPORT_DIR))
sys.path.insert(0, EXPORT_DIR)
import proj  # noqa: E402

WEGE_JSON = os.path.join(REPO_DIR, "assets", "karte_stil", "wege.json")
SHORE_JS = os.path.join(REPO_DIR, "web", "js", "shore.js")
VECTORS_DIR = os.path.join(REPO_DIR, ".mapcache", "web_vectors")

STEP = 1.4                # Abstand der Stützpunkte (Daten-Pixel), wie in hires_roads.js
WIND = {"haupt": 1.9, "neben": 2.3, "path": 2.6}  # Ausschlag der Windungen
ANKER = 15.0              # so nah am Weg gilt ein alter Zeitpunkt einer Route weiter
STAND = 6.0               # kürzere Stücke zwischen Ort und Weg zählen nicht als abseits
BRIDGE_SPAN = {1: 11, 2: 14, 3: 18, 4: 22}
M32 = 0xFFFFFFFF


def quelle():
    with open(WEGE_JSON, encoding="utf-8") as f:
        return json.load(f)


# ---------------------------------------------------------------------------
# Linien
# ---------------------------------------------------------------------------

def _mulberry32(seed):
    a = seed & M32

    def rng():
        nonlocal a
        a = (a + 0x6D2B79F5) & M32
        t = ((a ^ (a >> 15)) * (a | 1)) & M32
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & M32)) & M32
        return ((t ^ (t >> 14)) & M32) / 4294967296
    return rng


def _wellen(seed):
    """Glattes Rauschen entlang der Strecke, -1 bis 1."""
    rng, parts = _mulberry32(seed), []
    for length, k in ((46, 1), (21, 0.55), (9.5, 0.22)):
        stretch = 0.85 + rng() * 0.3
        parts.append((length * stretch, k, rng() * 7))
    return lambda s: sum(math.sin((s / n) * math.pi * 2 + ph + 0.7 * math.sin(s / (n * 1.7) + ph)) * k for n, k, ph in parts) / 1.3


def _glatt(pts):
    """Zentripetale Catmull-Rom-Kurve durch alle Punkte."""
    if len(pts) < 3:
        return [tuple(map(float, p)) for p in pts]
    a = [tuple(map(float, p)) for p in pts]
    a = [(2 * a[0][0] - a[1][0], 2 * a[0][1] - a[1][1])] + a + [(2 * a[-1][0] - a[-2][0], 2 * a[-1][1] - a[-2][1])]
    mix = lambda p, q, w: (p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w)
    out = []
    for i in range(1, len(a) - 2):
        p0, p1, p2, p3 = a[i - 1:i + 3]
        t = [0.0]
        for p, q in ((p0, p1), (p1, p2), (p2, p3)):
            t.append(t[-1] + max(math.sqrt(math.dist(p, q)), 1e-4))
        for s in range(9):
            u = t[1] + (t[2] - t[1]) * s / 9
            a1, a2, a3 = (mix(p, q, (u - t[k]) / (t[k + 1] - t[k])) for k, (p, q) in enumerate(((p0, p1), (p1, p2), (p2, p3))))
            b1, b2 = mix(a1, a2, (u - t[0]) / (t[2] - t[0])), mix(a2, a3, (u - t[1]) / (t[3] - t[1]))
            out.append(mix(b1, b2, (u - t[1]) / (t[2] - t[1])))
    return out + [a[-2]]


def _laengen(line):
    cum = [0.0]
    for p, q in zip(line, line[1:]):
        cum.append(cum[-1] + math.dist(p, q))
    return cum


def _gleichmaessig(line):
    cum, out, i = _laengen(line), [], 0
    n = max(1, round(cum[-1] / STEP))
    for k in range(n + 1):
        s = cum[-1] * k / n
        while i < len(line) - 2 and cum[i + 1] < s:
            i += 1
        f = (s - cum[i]) / (cum[i + 1] - cum[i] or 1)
        out.append((line[i][0] + (line[i + 1][0] - line[i][0]) * f, line[i][1] + (line[i + 1][1] - line[i][1]) * f))
    return out


def ort_auf(line, p):
    """(Abstand, Strecke, Punkt) der Stelle auf der Linie, die p am nächsten liegt."""
    best, s = (math.inf, 0.0, line[0]), 0.0
    for a, b in zip(line, line[1:]):
        vx, vy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(vx, vy)
        t = max(0.0, min(1.0, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / (n * n))) if n else 0.0
        q = (a[0] + vx * t, a[1] + vy * t)
        d = math.dist(p, q)
        if d < best[0]:
            best = (d, s + n * t, q)
        s += n
    return best


def _stueck(line, s0, s1):
    if s1 < s0:
        return _stueck(line, s1, s0)[::-1]
    cum = _laengen(line)

    def at(s):
        for i in range(len(line) - 1):
            if s <= cum[i + 1]:
                f = (s - cum[i]) / (cum[i + 1] - cum[i] or 1)
                return (line[i][0] + (line[i + 1][0] - line[i][0]) * f, line[i][1] + (line[i + 1][1] - line[i][1]) * f)
        return line[-1]
    return [at(s0)] + [p for p, s in zip(line, cum) if s0 + 1e-6 < s < s1 - 1e-6] + [at(s1)]


def _vereinfacht(line, tol):
    """Douglas-Peucker, damit die Routen nicht hunderte überflüssige Punkte tragen."""
    if len(line) < 3:
        return list(line)
    a, b = line[0], line[-1]
    n = math.dist(a, b)
    far, k = 0.0, 0
    for i, p in enumerate(line[1:-1], 1):
        d = abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / n if n > 1e-9 else math.dist(a, p)
        if d > far:
            far, k = d, i
    return [a, b] if far <= tol else _vereinfacht(line[:k + 1], tol)[:-1] + _vereinfacht(line[k:], tol)


# ---------------------------------------------------------------------------
# Orte und Wege
# ---------------------------------------------------------------------------

def uferversatz():
    """Name -> (dx, dy) aus web/js/shore.js: So weit rückt die Karte die Zeichnung eines Ortes."""
    with open(SHORE_JS, encoding="utf-8") as f:
        body = f.read().split("export const SHORE", 1)[1].split("\n});", 1)[0]
    out = {}
    for quoted, plain, rest in re.findall(r'^\s*(?:"([^"]+)"|([\w]+)):\s*\{(.*)$', body, re.M):
        d = {k: float(v) for k, v in re.findall(r"\b(dx|dy):\s*(-?[\d.]+)", rest)}
        if d:
            out[quoted or plain] = (d.get("dx", 0.0), d.get("dy", 0.0))
    return out


def orte():
    """Alle benannten Orte an ihrem endgültigen Platz auf der Web-Karte."""
    from export_world_data import _extract_cities_without_pygame
    shift = uferversatz()
    return {c["name_en"]: (c["x"] + shift.get(c["name_en"], (0, 0))[0], c["y"] + shift.get(c["name_en"], (0, 0))[1]) for c in _extract_cities_without_pygame()}


_FERTIG = {}


def fertige_wege():
    """id -> endgültige Linie. An Enden, Kreuzungen und Orten am Weg gibt es keine Windung."""
    if _FERTIG:
        return _FERTIG
    src = quelle()["wege"]
    lines = {w["id"]: _gleichmaessig(_glatt(w["punkte"])) for w in src}
    fest = [p for line in lines.values() for p in (line[0], line[-1])] + list(orte().values())
    for w in src:
        line, wind = lines[w["id"]], WIND.get(w["art"], 0)
        if not wind:
            _FERTIG[w["id"]] = line
            continue
        off, cum, bent = _wellen(w["wind"] * 7919 + 17), _laengen(line), []
        for i, (x, y) in enumerate(line):
            a, b = line[max(0, i - 1)], line[min(len(line) - 1, i + 1)]
            n = math.dist(a, b) or 1
            calm = max(0.0, min(1.0, cum[i] / 14, (cum[-1] - cum[i]) / 14))
            for p in fest:
                if abs(p[0] - x) < 18:
                    calm = min(calm, max(0.0, (math.dist(p, (x, y)) - 5) / 12))
            d = off(cum[i]) * wind * calm
            bent.append((x - (b[1] - a[1]) / n * d, y + (b[0] - a[0]) / n * d))
        _FERTIG[w["id"]] = bent
    return _FERTIG


# ---------------------------------------------------------------------------
# Routen
# ---------------------------------------------------------------------------

def _knoten(a, b):
    """Wo ein Weg in den anderen übergeht: ein Ende des einen auf dem anderen."""
    found = [(ort_auf(b, p)[0], p, ort_auf(b, p)[2]) for p in (a[0], a[-1])] + [(ort_auf(a, p)[0], ort_auf(a, p)[2], p) for p in (b[0], b[-1])]
    return min(found, key=lambda f: f[0])


def strecke(start, ende, wege):
    """Linie von start über die Wege nach ende: (Punkte, Strecke bis zum Weg, Strecke ab dem Weg)."""
    lines = [fertige_wege()[w] for w in wege]
    out, here = [], start
    for i, line in enumerate(lines):
        s0 = ort_auf(line, here)[1]
        if i + 1 < len(lines):
            gap, leave, enter = _knoten(line, lines[i + 1])
            if gap > 1.0:
                raise ValueError(f"{wege[i]} und {wege[i + 1]} berühren sich nicht ({gap:.1f} px)")
        else:
            leave = enter = ende
        out += _stueck(line, s0, ort_auf(line, leave)[1])
        here = enter
    first, last = out[0], out[-1]
    pts = [start] * (math.dist(start, first) > 0.3) + out + [ende] * (math.dist(ende, last) > 0.3)
    return pts, math.dist(start, first), math.dist(ende, last)


def _zeiten(pts, keys, a, b):
    """Tag je Punkt. Alte Zeitpunkte nahe am Weg gelten weiter, dazwischen läuft die Zeit mit der Strecke."""
    cum = _laengen(pts)
    fix = [(0.0, a)]
    for d, x, y in keys:
        dist, s, _ = ort_auf(pts, (x, y))
        if a < d < b and dist < ANKER and s > fix[-1][0] + 2 and s < cum[-1] - 2 and d > fix[-1][1]:
            fix.append((s, d))
    fix.append((cum[-1], b))
    out, i = [], 0
    for s in cum:
        while i < len(fix) - 2 and s > fix[i + 1][0]:
            i += 1
        (s0, d0), (s1, d1) = fix[i], fix[i + 1]
        out.append(d0 + (d1 - d0) * (s - s0) / (s1 - s0 or 1))
    return out


def lege_route(wer, keys):
    """keys = [[Tag, x, y], ...] -> (neue Liste [Tag, x, y, alter Index oder None], abseits = [[Tag, Tag], ...])."""
    src = quelle()
    keys = [list(k) for k in keys]
    for k in keys:
        for v in src["versetzt"]:
            if math.dist(k[1:3], v["von"]) < 1.5:
                k[1:3] = v["nach"]
        for v in src["halt"]:
            if wer in v["wer"] and abs(k[0] - v["tag"]) < 0.002:
                k[1:3] = v["nach"]
    legs = sorted((e for e in src["etappen"] if wer in e["wer"]), key=lambda e: e["tage"][0])
    out, wegtage, i = [], [], 0
    for leg in legs:
        a, b = leg["tage"]
        ia = next(n for n, k in enumerate(keys) if n >= i and abs(k[0] - a) < 0.002)
        ib = next(n for n, k in enumerate(keys) if n > ia and abs(k[0] - b) < 0.002)
        out += [k[:3] + [n] for n, k in enumerate(keys[i:ia + 1], i) if n > i or not out]
        start, ende, a, b = tuple(keys[ia][1:3]), tuple(keys[ib][1:3]), keys[ia][0], keys[ib][0]
        if "wege" in leg:
            pts, vor, nach = strecke(start, ende, leg["wege"])
            alt = [(d, x, y) for x, y, d in leg["zeit"]] if "zeit" in leg else keys[ia + 1:ib]
            days, keep = _zeiten(pts, alt, a, b), set(_vereinfacht(pts, 0.06))
            wegtage.append([days[1] if vor > STAND else a, days[-2] if nach > STAND else b])
            points = [(d, *p) for d, p in zip(days, pts) if p in keep]
        else:
            import wegfinder
            points, ab = wegfinder.reise(start, ende, leg.get("ueber", []), leg["art"], a, b)
            grenzen = [a] + [d for r in ab for d in r] + [b]
            wegtage += [r for r in zip(grenzen[::2], grenzen[1::2]) if r[1] - r[0] > 1e-6]
        out += [[round(d, 5), round(x, 2), round(y, 2), None] for d, x, y in points[1:-1]]
        out.append(keys[ib][:3] + [ib])
        i = ib
    out += [k[:3] + [n] for n, k in enumerate(keys[i:], i) if n > i or not out]
    abseits, d = [], out[0][0]
    for a, b in wegtage + [[out[-1][0]] * 2]:
        if a > d + 1e-6:
            abseits.append([round(d, 5), round(a, 5)])
        d = max(d, b)
    return out, abseits


def lege_welt(payload):
    """Legt alle Routen in world_data auf die Wege."""
    src = quelle()
    for v in src["versetzt"]:
        if v["name"] in payload["locations"]:
            payload["locations"][v["name"]] = list(v["nach"])
    for tr in payload["tracks"]:
        old = tr["keyframes"]
        new, tr["abseits"] = lege_route(tr["name"], [k[:3] for k in old])
        tr["keyframes"] = [[d, x, y, None if n is None else old[n][3]] for d, x, y, n in new]
    for p in payload["other_paths"].get("paths", []):
        old = [k for k in p["keyframes"] if k.get("pos_1x")]
        new, p["abseits"] = lege_route(p["id"], [[k["day"], *k["pos_1x"]] for k in old])
        p["keyframes"] = [{**(old[n] if n is not None else {}), "day": d, "pos_1x": [x, y]} for d, x, y, n in new]
    for m in payload["battles"].get("marches", []):
        for zug in src["heereszuege"]:
            if zug["wer"] == m["id"]:
                ziel = m["points_1x"][-1]
                ziel = next((v["nach"] for v in src["versetzt"] if math.dist(ziel, v["von"]) < 1.5), ziel)
                pts = strecke(tuple(m["points_1x"][0]), tuple(ziel), zug["wege"])[0]
                m["points_1x"] = [[round(x, 2), round(y, 2)] for x, y in _vereinfacht(pts, 0.1)]


# ---------------------------------------------------------------------------
# Ausgabe
# ---------------------------------------------------------------------------

def _schreibe(name, features):
    path = os.path.join(VECTORS_DIR, name)
    with open(path + ".tmp", "w", encoding="utf-8") as f:
        json.dump({"type": "FeatureCollection", "features": features}, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(path + ".tmp", path)


def _lade(name):
    with open(os.path.join(VECTORS_DIR, name), encoding="utf-8") as f:
        return json.load(f)["features"]


def fluesse():
    """[(Breite, Punkte)] aus rivers.geojson."""
    for ft in _lade("rivers.geojson"):
        geo = ft["geometry"]
        for part in [geo["coordinates"]] if geo["type"] == "LineString" else geo["coordinates"]:
            yield ft["properties"]["width_tier"], [proj.lnglat_to_data(*c) for c in part]


def schnitt(a, b, r, s):
    """Schnittpunkt der Strecken a-b und r-s oder None."""
    det = (b[0] - a[0]) * (s[1] - r[1]) - (b[1] - a[1]) * (s[0] - r[0])
    if abs(det) < 1e-9:
        return None
    u = ((r[0] - a[0]) * (s[1] - r[1]) - (r[1] - a[1]) * (s[0] - r[0])) / det
    v = ((r[0] - a[0]) * (b[1] - a[1]) - (r[1] - a[1]) * (b[0] - a[0])) / det
    return (a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])) if 0 <= u <= 1 and 0 <= v <= 1 else None


def kreuzungen():
    """Wo ein Weg über einen Fluss führt: (Weg-id, x, y, Richtung, Breite des Flusses)."""
    grid = {}
    for tier, pts in fluesse():
        for a, b in zip(pts, pts[1:]):
            grid.setdefault((int(a[0] // 32), int(a[1] // 32)), []).append((a, b, tier))
    art = {w["id"]: w["art"] for w in quelle()["wege"]}
    for wid, line in fertige_wege().items():
        if art[wid] in ("fort_wall", "dashed"):
            continue
        for a, b in zip(line, line[1:]):
            cx, cy = int(a[0] // 32), int(a[1] // 32)
            for key in ((cx + i, cy + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                for r, s, tier in grid.get(key, ()):
                    hit = schnitt(a, b, r, s)
                    if hit:
                        yield wid, *hit, math.atan2(b[1] - a[1], b[0] - a[0]), tier


def export_wege():
    """roads.geojson mit den fertigen Linien. `fest` sagt der Karte, dass sie nichts mehr verbiegt."""
    _schreibe("roads.geojson", [{
        "type": "Feature",
        "properties": {"id": w["id"], "name": w["name"], "kind": w["art"], "min_zoom_k": w["ab_zoom"], "wind": w["wind"], "fest": True},
        "geometry": {"type": "LineString", "coordinates": [list(proj.data_to_lnglat(*p)) for p in fertige_wege()[w["id"]]]},
    } for w in quelle()["wege"]])
    print(f"[wege] {len(quelle()['wege'])} Wege geschrieben")


def bruecken():
    """Brücken (x, y, Richtung, Länge), wo Wege Flüsse kreuzen. An Orten, Fähren und Furten steht schon eine Zeichnung."""
    fern = lambda x, y, liste, r: all(math.dist((x, y), o[:2]) > r for o in liste)
    taken, bridges = list(orte().values()) + [f["ort"] for f in quelle()["faehren"]], []
    for _, x, y, angle, tier in sorted(kreuzungen(), key=lambda h: -h[4]):
        if fern(x, y, taken, 15.0) and fern(x, y, bridges, 22.0):
            bridges.append((x, y, angle, BRIDGE_SPAN[tier]))
    return bridges


def export_bruecken():
    features = [f for f in _lade("symbols_detail.geojson") if f["properties"]["sprite"] != "detail_stone_bridge"]
    bridges = bruecken()
    for x, y, angle, span in bridges:
        features.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": list(proj.data_to_lnglat(x, y))}, "properties": {
            "sprite": "detail_stone_bridge", "cat": "detail_nature", "tier": 3, "min_zoom_k": 2.2, "max_zoom_k": 12.0, "scale": 0.9,
            "priority": 54, "sort_key": 30000 + round(y), "dir": round(angle, 3), "span": span}})
    _schreibe("symbols_detail.geojson", features)
    print(f"[wege] {len(bridges)} Brücken gesetzt")


if __name__ == "__main__":
    export_wege()
    export_bruecken()
