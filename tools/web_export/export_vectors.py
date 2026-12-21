#!/usr/bin/env python3
"""
Vektor-Export für die High-Res Vektor-Mittelerde-Karte (MapLibre GL JS).

Erzeugt alle 8 GeoJSON-Dateien unter .mapcache/web_vectors/:
  1. coastline.geojson   (Landmassen-Polygone + konzentrische Küstenwellen wave_1/2/3)
  2. lakes.geojson       (Seen water_mask==2 + breite Flusskörper water_mask==3)
  3. rivers.geojson      (alle 4.373 Flüsse mit width_tier 1/2/3)
  4. roads.geojson       (10 Straßen aus roads.json + Linien aus mikro_details.json)
  5. realms.geojson      (Reiche aus provinces.npy)
  6. duchies.geojson     (Herzogtümer aus provinces.npy)
  7. counties.geojson    (Grafschaften aus provinces.npy)
  8. moria_halls.geojson (Moria-Innenkammern, Gänge, Brücke von Khazad-dûm & Tore)

Nutzt ausschließlich NumPy (+ Python-Stdlib) und proj.py als Koordinaten-Bridge.
"""

import json
import math
import os
import sys
import time
from collections import Counter, defaultdict

import numpy as np

EXPORT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(os.path.dirname(EXPORT_DIR))
if EXPORT_DIR not in sys.path:
    sys.path.insert(0, EXPORT_DIR)

import proj  # noqa: E402

IMPORT_DIR = os.path.join(REPO_DIR, ".mapcache", "import")
OUT_DIR = os.path.join(REPO_DIR, ".mapcache", "web_vectors")

ROADS_JSON = os.path.join(REPO_DIR, "assets", "karte_stil", "roads.json")
MIKRO_JSON = os.path.join(REPO_DIR, "mikro_details.json")
GRENZEN_JSON = os.path.join(REPO_DIR, "grenzen_ringkrieg.json")
REGION_NAMES_JSON = os.path.join(REPO_DIR, "region_names.json")
REGION_INFOS_JSON = os.path.join(REPO_DIR, "region_infos.json")
REGION_TREE_JSON = os.path.join(IMPORT_DIR, "region_tree.json")
RIVERS_JSON = os.path.join(IMPORT_DIR, "rivers.json")
WATER_MASK_NPY = os.path.join(IMPORT_DIR, "water_mask.npy")
PROVINCES_NPY = os.path.join(IMPORT_DIR, "provinces.npy")

# Identisch zu region_overlay.py
_EMPIRE_AS_REALM = {
    "e_gondor", "e_mordor", "e_arnor", "e_lindon",
    "e_rhun", "e_haradwaith", "e_rhovanion",
    "e_blue_mountains", "e_yellow_mountains",
}
_INDEPENDENT_KINGDOMS = {
    "k_isengard", "k_rohan", "k_imladris", "k_lothlorien",
    "k_khazad_dum", "k_lasgalen", "k_dale", "k_dunland",
    "k_angmar", "k_umbar", "k_harondor",
    "k_erebor", "k_iron_hills", "k_grey_mountains", "k_gundabad",
    "k_belegost", "k_nogrod", "k_buzra_dum",
    "k_barazimab_ul", "k_blackflame", "k_mablad_dum",
}

_TWO_PI = 2.0 * math.pi
_COORD_DECIMALS = 5


# ---------------------------------------------------------------------------
# Koordinaten- & JSON-Helfer
# ---------------------------------------------------------------------------

def xy_to_lnglat(x, y):
    """Schnelle, zu proj.data_to_lnglat() exakt kompatible Umrechnung (auf 5 Nachkommastellen)."""
    lng, lat = proj.data_to_lnglat(x, y)
    return [round(lng, _COORD_DECIMALS), round(lat, _COORD_DECIMALS)]


def ring_to_lnglat(pts):
    """Konvertiert [(x, y), ...] in geschlossenen GeoJSON-Ring [[lng, lat], ...]."""
    out = []
    prev = None
    for x, y in pts:
        c = xy_to_lnglat(x, y)
        if prev is None or c[0] != prev[0] or c[1] != prev[1]:
            out.append(c)
            prev = c
    if len(out) >= 2 and (out[0][0] != out[-1][0] or out[0][1] != out[-1][1]):
        out.append([out[0][0], out[0][1]])
    return out


def line_to_lnglat(pts):
    """Konvertiert [(x, y), ...] in GeoJSON-Linienkoordinaten ohne aufeinanderfolgende Duplikate."""
    out = []
    prev = None
    for x, y in pts:
        c = xy_to_lnglat(x, y)
        if prev is None or c[0] != prev[0] or c[1] != prev[1]:
            out.append(c)
            prev = c
    return out


def signed_area_xy_math(pts):
    """
    Signierte Fläche in mathematischen Koordinaten (x rechts, -y oben = gleiche Orientierung wie lng/lat).
    > 0 => CCW (Außenring in RFC-7946-GeoJSON), < 0 => CW (Lochring).
    """
    n = len(pts)
    if n < 3:
        return 0.0
    s = 0.0
    # In Datenkoordinaten zeigt y nach unten, daher -(x1*y2 - x2*y1) == x1*(-y2) - x2*(-y1)
    for i in range(n - 1):
        x1, y1 = pts[i]
        x2, y2 = pts[i + 1]
        s += x2 * y1 - x1 * y2
    return 0.5 * s


def point_in_ring(px, py, ring):
    """Schneller Ray-Casting-Test in Datenkoordinaten."""
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > py) != (yj > py):
            if px < (xj - xi) * (py - yi) / (yj - yi + 1e-18) + xi:
                inside = not inside
        j = i
    return inside


def ring_bbox(ring):
    xs = [p[0] for p in ring]
    ys = [p[1] for p in ring]
    return (min(xs), min(ys), max(xs), max(ys))


def write_geojson(filename, features):
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    fc = {"type": "FeatureCollection", "features": features}
    with open(path, "w", encoding="utf-8") as f:
        json.dump(fc, f, ensure_ascii=False, separators=(",", ":"))
    size_mb = os.path.getsize(path) / (1024.0 * 1024.0)
    print(f"  -> {filename:22s} | {len(features):5d} features | {size_mb:6.3f} MB", flush=True)
    return path, size_mb


# ---------------------------------------------------------------------------
# Geometrie: Douglas-Peucker (iterativ), Glättung, Catmull-Rom
# ---------------------------------------------------------------------------

def douglas_peucker(pts, tol):
    """Iterativer Douglas-Peucker auf [(x, y), ...]. Erhält Start- und Endpunkt."""
    n = len(pts)
    if n <= 2 or tol <= 0.0:
        return list(pts)
    arr = np.asarray(pts, dtype=np.float64)
    keep = np.zeros(n, dtype=bool)
    keep[0] = True
    keep[-1] = True
    tol_sq = tol * tol
    stack = [(0, n - 1)]
    while stack:
        i0, i1 = stack.pop()
        if i1 <= i0 + 1:
            continue
        p0 = arr[i0]
        p1 = arr[i1]
        vec = p1 - p0
        seg_len_sq = vec[0] * vec[0] + vec[1] * vec[1]
        sub = arr[i0 + 1 : i1] - p0
        if seg_len_sq <= 1e-18:
            d_sq = sub[:, 0] * sub[:, 0] + sub[:, 1] * sub[:, 1]
        else:
            t = (sub[:, 0] * vec[0] + sub[:, 1] * vec[1]) / seg_len_sq
            t = np.clip(t, 0.0, 1.0)
            proj_x = t * vec[0]
            proj_y = t * vec[1]
            dx = sub[:, 0] - proj_x
            dy = sub[:, 1] - proj_y
            d_sq = dx * dx + dy * dy
        rel_idx = int(np.argmax(d_sq))
        if d_sq[rel_idx] > tol_sq:
            idx = i0 + 1 + rel_idx
            keep[idx] = True
            stack.append((i0, idx))
            stack.append((idx, i1))
    return [pts[i] for i in range(n) if keep[i]]


def smooth_open_polyline(pts, passes=2):
    """Weiche [0.25, 0.5, 0.25]-Glättung für offene Bögen mit fixierten Endpunkten."""
    if len(pts) <= 2 or passes <= 0:
        return list(pts)
    cur = np.asarray(pts, dtype=np.float64)
    for _ in range(passes):
        nxt = cur.copy()
        nxt[1:-1] = 0.25 * cur[:-2] + 0.5 * cur[1:-1] + 0.25 * cur[2:]
        cur = nxt
    return [(float(p[0]), float(p[1])) for p in cur]


def smooth_closed_ring(pts, passes=2):
    """Weiche [0.25, 0.5, 0.25]-Glättung für geschlossene Ringe (erster Punkt == letzter Punkt)."""
    if len(pts) <= 4 or passes <= 0:
        return list(pts)
    body = np.asarray(pts[:-1], dtype=np.float64)
    for _ in range(passes):
        body = 0.25 * np.roll(body, 1, axis=0) + 0.5 * body + 0.25 * np.roll(body, -1, axis=0)
    out = [(float(p[0]), float(p[1])) for p in body]
    out.append(out[0])
    return out


def simplify_closed_ring(pts, tol):
    """Vereinfacht geschlossenen Ring ohne Start/End-Artefakt (split am entferntesten Punkt)."""
    if len(pts) <= 4:
        return list(pts)
    is_closed = (pts[0][0] == pts[-1][0] and pts[0][1] == pts[-1][1])
    body = pts[:-1] if is_closed else list(pts)
    if len(body) <= 3:
        return body + [body[0]]
    p0x, p0y = body[0]
    far_idx = max(range(1, len(body)), key=lambda i: (body[i][0] - p0x) ** 2 + (body[i][1] - p0y) ** 2)
    h1 = douglas_peucker(body[: far_idx + 1], tol)
    h2 = douglas_peucker(body[far_idx:] + [body[0]], tol)
    res = h1[:-1] + h2
    if len(res) < 4:
        return []
    if res[0] != res[-1]:
        res.append(res[0])
    return res


def catmull_rom_chain(pts, subdivisions=5):
    """Catmull-Rom-Spline-Glättung für Straßen-Polylinien (erhält alle Kontrollpunkte)."""
    n = len(pts)
    if n <= 2 or subdivisions <= 1:
        return [(float(p[0]), float(p[1])) for p in pts]
    arr = np.asarray(pts, dtype=np.float64)
    out = []
    for i in range(n - 1):
        p0 = arr[i - 1] if i > 0 else 2.0 * arr[0] - arr[1]
        p1 = arr[i]
        p2 = arr[i + 1]
        p3 = arr[i + 2] if i + 2 < n else 2.0 * arr[-1] - arr[-2]
        for s in range(subdivisions):
            t = s / float(subdivisions)
            t2 = t * t
            t3 = t2 * t
            pt = 0.5 * (
                (2.0 * p1)
                + (-p0 + p2) * t
                + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
                + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
            )
            out.append((float(pt[0]), float(pt[1])))
    out.append((float(arr[-1][0]), float(arr[-1][1])))
    return out


# ---------------------------------------------------------------------------
# Exakte Topologie: Shared-Arc-Extraktion & Ring-Aufbau aus 2D-Label-Rastern
# ---------------------------------------------------------------------------

def _extract_label_boundary_edges(labels):
    """
    Extrahiert gerichtete Kanten um alle Pixel mit label > 0.
    Orientierung (in y-nach-unten-Bildkoordinaten) so, dass das Innere eines
    Außenrings im GeoJSON-(lng,lat)-Raum CCW (positive Fläche) ist:
      - linke Kante:  (x, y)     -> (x, y+1)
      - untere Kante: (x, y+1)   -> (x+1, y+1)
      - rechte Kante: (x+1, y+1) -> (x+1, y)
      - obere Kante:  (x+1, y)   -> (x, y)
    Rückgabe: arrays (lbl, other, sx, sy, ex, ey) als int32/uint32.
    """
    padded = np.pad(labels, 1, mode="constant", constant_values=0)
    mid = padded[1:-1, 1:-1]
    nz = mid != 0

    lbl_list, oth_list, sx_list, sy_list, ex_list, ey_list = [], [], [], [], [], []

    # Linke Kante
    oL = padded[1:-1, :-2]
    m = nz & (mid != oL)
    r, c = np.nonzero(m)
    lbl_list.append(mid[r, c]); oth_list.append(oL[r, c])
    sx_list.append(c); sy_list.append(r); ex_list.append(c); ey_list.append(r + 1)

    # Untere Kante
    oB = padded[2:, 1:-1]
    m = nz & (mid != oB)
    r, c = np.nonzero(m)
    lbl_list.append(mid[r, c]); oth_list.append(oB[r, c])
    sx_list.append(c); sy_list.append(r + 1); ex_list.append(c + 1); ey_list.append(r + 1)

    # Rechte Kante
    oR = padded[1:-1, 2:]
    m = nz & (mid != oR)
    r, c = np.nonzero(m)
    lbl_list.append(mid[r, c]); oth_list.append(oR[r, c])
    sx_list.append(c + 1); sy_list.append(r + 1); ex_list.append(c + 1); ey_list.append(r)

    # Obere Kante
    oT = padded[:-2, 1:-1]
    m = nz & (mid != oT)
    r, c = np.nonzero(m)
    lbl_list.append(mid[r, c]); oth_list.append(oT[r, c])
    sx_list.append(c + 1); sy_list.append(r); ex_list.append(c); ey_list.append(r)

    return (
        np.concatenate(lbl_list),
        np.concatenate(oth_list),
        np.concatenate(sx_list).astype(np.int32),
        np.concatenate(sy_list).astype(np.int32),
        np.concatenate(ex_list).astype(np.int32),
        np.concatenate(ey_list).astype(np.int32),
    )


def _trace_directed_rings_for_label(edges_by_start):
    """
    Verfolgt alle geschlossenen Ringe eines einzelnen Labels mit exakter
    Innen-Rechts/Links-Regel an Pinch-Vertices (Schachbrett-Punkten).
    edges_by_start: dict[(x, y) -> list[(ex, ey, other_lbl)]]
    Gibt Liste von Ringen zurück: [(pts, others), ...] wobei len(pts) == len(others) + 1.
    """
    # Richtungs-ID: 0=E(+1,0), 1=S(0,+1), 2=W(-1,0), 3=N(0,-1)
    def dir_id(dx, dy):
        if dx == 1:
            return 0
        if dy == 1:
            return 1
        if dx == -1:
            return 2
        return 3

    rings = []
    # Wir konsumieren Kanten direkt aus edges_by_start
    for start in list(edges_by_start.keys()):
        while edges_by_start.get(start):
            ex, ey, oth = edges_by_start[start].pop()
            if not edges_by_start[start]:
                del edges_by_start[start]
            pts = [start, (ex, ey)]
            others = [oth]
            prev = start
            cur = (ex, ey)
            while cur != start:
                cands = edges_by_start.get(cur)
                if not cands:
                    break
                if len(cands) == 1:
                    nx, ny, noth = cands.pop()
                    del edges_by_start[cur]
                else:
                    # An Pinch-Vertex: im Bildraum (y nach unten) liegt das Innere LINKS der Kante
                    # => engste Linkskurve wählen, damit zwei Zellen niemals fälschlich verschmelzen.
                    d_in = dir_id(cur[0] - prev[0], cur[1] - prev[1])
                    # Reihenfolge: scharf links (-1), geradeaus (0), scharf rechts (+1), zurück (+2)
                    best_i = 0
                    best_score = 99
                    for i, (cx, cy, _) in enumerate(cands):
                        d_out = dir_id(cx - cur[0], cy - cur[1])
                        rel = (d_out - d_in) % 4
                        # rel==3 (links in y-unten ist +1? Prüfen: E(0)->N(3) ist links, (3-0)%4=3!)
                        # rel==3 -> score 0, rel==0 -> score 1, rel==1 -> score 2, rel==2 -> score 3
                        score = {3: 0, 0: 1, 1: 2, 2: 3}[rel]
                        if score < best_score:
                            best_score = score
                            best_i = i
                    nx, ny, noth = cands.pop(best_i)
                    if not cands:
                        del edges_by_start[cur]
                prev = cur
                cur = (nx, ny)
                pts.append(cur)
                others.append(noth)
            if cur == start and len(pts) >= 4:
                rings.append((pts, others))
    return rings


def _build_junction_mask(labels):
    """
    Liefert ein (H+1, W+1)-bool-Array der Rasterknoten, an denen >= 3 verschiedene
    Labels aufeinandertreffen (Triple-/Quad-Junctions). Diese Knoten bleiben bei
    der Shared-Arc-Glättung und Douglas-Peucker exakt fixiert!
    """
    padded = np.pad(labels, 1, mode="constant", constant_values=0)
    nw = padded[:-1, :-1]
    ne = padded[:-1, 1:]
    sw = padded[1:, :-1]
    se = padded[1:, 1:]
    # Zähle eindeutige Werte in {nw, ne, sw, se}
    c1 = (ne != nw).astype(np.uint8)
    c2 = ((sw != nw) & (sw != ne)).astype(np.uint8)
    c3 = ((se != nw) & (se != ne) & (se != sw)).astype(np.uint8)
    distinct = 1 + c1 + c2 + c3
    return distinct >= 3


def trace_shared_label_polygons(
    labels,
    scale_x,
    scale_y,
    dp_tol_data,
    smooth_passes=2,
    min_outer_area_px=0.0,
    min_hole_area_px=0.0,
    offset_x=0.0,
    offset_y=0.0,
    keep_at_least_one=True,
    clamp_w=proj.DATA_W,
    clamp_h=proj.DATA_H,
    shared_arcs=True,
):
    """
    Extrahiert für jedes Label > 0 ein topologisch sauberes MultiPolygon (Liste von
    (outer_ring, [hole_rings...]) in 1x-Datenkoordinaten).
    Mit shared_arcs=True werden gemeinsame Grenzen zwischen benachbarten Labels nur
    EINMAL geglättet und vereinfacht => exakt bündige Grenzen ohne Spalten/Überlappungen!
    """
    lbl_arr, oth_arr, sx_arr, sy_arr, ex_arr, ey_arr = _extract_label_boundary_edges(labels)
    if len(lbl_arr) == 0:
        return {}

    # Nach Label gruppieren (einmaliger Sort statt Python-Loop über Millionen Kanten)
    order = np.argsort(lbl_arr, kind="mergesort")
    lbl_s = lbl_arr[order]
    oth_s = oth_arr[order]
    sx_s = sx_arr[order]
    sy_s = sy_arr[order]
    ex_s = ex_arr[order]
    ey_s = ey_arr[order]

    unique_lbls, start_idx, counts = np.unique(lbl_s, return_index=True, return_counts=True)
    junc_mask = _build_junction_mask(labels) if shared_arcs else None
    arc_cache = {}  # canonical arc tuple -> simplified [(x, y), ...]

    def _convert_pt(ix, iy):
        x = offset_x + ix * scale_x
        y = offset_y + iy * scale_y
        if x < 0.0:
            x = 0.0
        elif x > clamp_w:
            x = clamp_w
        if y < 0.0:
            y = 0.0
        elif y > clamp_h:
            y = clamp_h
        return (x, y)

    def _simplify_arc(arc_grid_pts):
        if len(arc_grid_pts) <= 2:
            return [_convert_pt(p[0], p[1]) for p in arc_grid_pts]
        # Kanonische Richtung, damit beide Nachbarpolygone exakt dieselbe Kurve erhalten!
        if arc_grid_pts[0] <= arc_grid_pts[-1]:
            key = tuple(arc_grid_pts)
            rev = False
        else:
            key = tuple(reversed(arc_grid_pts))
            rev = True
        cached = arc_cache.get(key)
        if cached is None:
            pts_f = [_convert_pt(p[0], p[1]) for p in key]
            if smooth_passes > 0 and len(pts_f) >= 4:
                pts_f = smooth_open_polyline(pts_f, passes=smooth_passes)
                # Fixierte Endpunkte exakt beibehalten
                pts_f[0] = _convert_pt(key[0][0], key[0][1])
                pts_f[-1] = _convert_pt(key[-1][0], key[-1][1])
            cached = douglas_peucker(pts_f, dp_tol_data)
            arc_cache[key] = cached
        return list(reversed(cached)) if rev else list(cached)

    result = {}
    for li in range(len(unique_lbls)):
        lbl = int(unique_lbls[li])
        s0 = int(start_idx[li])
        cnt = int(counts[li])
        s1 = s0 + cnt

        edges_by_start = defaultdict(list)
        sxs = sx_s[s0:s1].tolist()
        sys_ = sy_s[s0:s1].tolist()
        exs = ex_s[s0:s1].tolist()
        eys = ey_s[s0:s1].tolist()
        oths = oth_s[s0:s1].tolist()
        for k in range(cnt):
            edges_by_start[(sxs[k], sys_[k])].append((exs[k], eys[k], oths[k]))

        raw_rings = _trace_directed_rings_for_label(edges_by_start)
        if not raw_rings:
            continue

        outers = []
        holes = []
        raw_outers_backup = []

        for gpts, gothers in raw_rings:
            n_e = len(gothers)
            # Rohfläche in Datenkoordinaten (y-nach-unten => -(shoelace))
            raw_area = 0.0
            for i in range(n_e):
                x1, y1 = gpts[i]
                x2, y2 = gpts[i + 1]
                raw_area += x2 * y1 - x1 * y2
            raw_area *= 0.5 * scale_x * scale_y

            # Rekonstruktion über Shared-Arcs (wenn >= 2 Junctions oder Label-Wechsel entlang des Rings)
            simp = None
            if shared_arcs and junc_mask is not None:
                # Split-Indizes: echte Junctions (>= 3 Labels) ODER Wechsel des Nachbarlabels
                splits = []
                for i in range(n_e):
                    vx, vy = gpts[i]
                    if junc_mask[vy, vx] or gothers[i] != gothers[i - 1]:
                        splits.append(i)
                if len(splits) >= 2:
                    assembled = []
                    ns = len(splits)
                    for si in range(ns):
                        a0 = splits[si]
                        a1 = splits[(si + 1) % ns]
                        if a1 > a0:
                            seg = gpts[a0 : a1 + 1]
                        else:
                            seg = gpts[a0:n_e] + gpts[0 : a1 + 1]
                        s_seg = _simplify_arc(seg)
                        if not assembled:
                            assembled.extend(s_seg)
                        else:
                            assembled.extend(s_seg[1:])
                    if len(assembled) >= 4:
                        if assembled[0] != assembled[-1]:
                            assembled[-1] = assembled[0]
                        simp = assembled

            if simp is None:
                # Isolierter geschlossener Ring (z. B. Insel oder kleiner See)
                pts_f = [_convert_pt(p[0], p[1]) for p in gpts]
                if smooth_passes > 0 and len(pts_f) >= 6:
                    pts_f = smooth_closed_ring(pts_f, passes=smooth_passes)
                simp = simplify_closed_ring(pts_f, dp_tol_data)

            if raw_area >= 0.0:
                if simp and len(simp) >= 4 and abs(signed_area_xy_math(simp)) > 1e-6:
                    if raw_area >= min_outer_area_px:
                        outers.append((raw_area, simp))
                    else:
                        raw_outers_backup.append((raw_area, simp))
            else:
                if simp and len(simp) >= 4 and abs(raw_area) >= min_hole_area_px:
                    holes.append((abs(raw_area), simp))

        if not outers and keep_at_least_one and raw_outers_backup:
            raw_outers_backup.sort(key=lambda t: t[0], reverse=True)
            outers.append(raw_outers_backup[0])

        if not outers:
            continue

        # Größte Außenringe zuerst
        outers.sort(key=lambda t: t[0], reverse=True)
        outer_data = []
        for area, ring in outers:
            # Sicherstellen, dass Außenring CCW (positive Fläche in lng/lat) ist
            if signed_area_xy_math(ring) < 0.0:
                ring = list(reversed(ring))
            outer_data.append((area, ring, ring_bbox(ring), []))

        # Löcher dem kleinsten umschließenden Außenring zuordnen
        if len(outer_data) == 1:
            for _, hring in holes:
                if signed_area_xy_math(hring) > 0.0:
                    hring = list(reversed(hring))
                outer_data[0][3].append(hring)
        else:
            # Kleinste Außenringe zuerst prüfen => nächstkleinster Umschließer gewinnt
            for _, hring in holes:
                if signed_area_xy_math(hring) > 0.0:
                    hring = list(reversed(hring))
                px, py = hring[0]
                best_idx = None
                best_area = float("inf")
                for oi, (oa, oring, (x0, y0, x1, y1), _) in enumerate(outer_data):
                    if oa < best_area and x0 <= px <= x1 and y0 <= py <= y1:
                        if point_in_ring(px, py, oring):
                            best_area = oa
                            best_idx = oi
                if best_idx is not None:
                    outer_data[best_idx][3].append(hring)

        polys = [(oring, hlist) for _, oring, _, hlist in outer_data]
        result[lbl] = polys

    return result


def polys_to_geojson_geometry(polys):
    """Konvertiert [(outer, [holes...]), ...] in GeoJSON Polygon / MultiPolygon."""
    valid_polys = []
    for outer, holes in polys:
        o_ll = ring_to_lnglat(outer)
        if len(o_ll) < 4:
            continue
        rings = [o_ll]
        for h in holes:
            h_ll = ring_to_lnglat(h)
            if len(h_ll) >= 4:
                rings.append(h_ll)
        valid_polys.append(rings)
    if not valid_polys:
        return None
    if len(valid_polys) == 1:
        return {"type": "Polygon", "coordinates": valid_polys[0]}
    return {"type": "MultiPolygon", "coordinates": valid_polys}


# ---------------------------------------------------------------------------
# Schnelle Euklidische Distanztransformation (separabel, rein NumPy)
# ---------------------------------------------------------------------------

def bounded_euclidean_dist(target_mask, max_radius):
    """
    Exakte euklidische Distanz bis max_radius Pixeln zu den True-Pixeln in target_mask.
    Rein NumPy, separabel (X-Pass + Y-Pass), für max_radius <= 20 extrem schnell.
    """
    h, w = target_mask.shape
    big = float(max_radius + 2)
    big_sq = big * big

    # Pass 1: horizontaler Mindestabstand^2
    dx_sq = np.full((h, w), big_sq, dtype=np.float32)
    dx_sq[target_mask] = 0.0
    for d in range(1, max_radius + 1):
        d2 = np.float32(d * d)
        m_left = target_mask[:, :-d]
        dx_sq[:, d:][m_left] = np.minimum(dx_sq[:, d:][m_left], d2)
        m_right = target_mask[:, d:]
        dx_sq[:, :-d][m_right] = np.minimum(dx_sq[:, :-d][m_right], d2)

    # Pass 2: vertikale Kombination d_total^2 = dx^2 + dy^2
    best_sq = dx_sq.copy()
    for d in range(1, max_radius + 1):
        d2 = np.float32(d * d)
        cand = dx_sq[:-d, :] + d2
        np.minimum(best_sq[d:, :], cand, out=best_sq[d:, :])
        cand = dx_sq[d:, :] + d2
        np.minimum(best_sq[:-d, :], cand, out=best_sq[:-d, :])

    return np.sqrt(best_sq)


def marching_squares_contours(field, level, valid_mask=None, scale_x=1.0, scale_y=1.0):
    """
    Vektorisiertes Marching Squares für ein 2D-Skalarfeld bei Schwellwert `level`.
    Gibt Liste zusammenhängender Polylinien in 1x-Datenkoordinaten zurück.
    """
    a = field[:-1, :-1]  # top-left
    b = field[:-1, 1:]   # top-right
    c = field[1:, 1:]    # bottom-right
    d = field[1:, :-1]   # bottom-left

    ba = a >= level
    bb = b >= level
    bc = c >= level
    bd = d >= level

    code = (
        (ba.astype(np.uint8) << 3)
        | (bb.astype(np.uint8) << 2)
        | (bc.astype(np.uint8) << 1)
        | bd.astype(np.uint8)
    )
    if valid_mask is not None:
        vm = (
            valid_mask[:-1, :-1]
            & valid_mask[:-1, 1:]
            & valid_mask[1:, 1:]
            & valid_mask[1:, :-1]
        )
        code = np.where(vm, code, 0)

    # Lookup-Tabelle: Kantenpaare (0=top, 1=right, 2=bottom, 3=left)
    lut = {
        1: ((3, 2),),
        2: ((2, 1),),
        3: ((3, 1),),
        4: ((1, 0),),
        5: ((3, 0), (1, 2)),
        6: ((2, 0),),
        7: ((3, 0),),
        8: ((0, 3),),
        9: ((0, 2),),
        10: ((0, 1), (2, 3)),
        11: ((0, 1),),
        12: ((1, 3),),
        13: ((1, 2),),
        14: ((2, 3),),
    }

    def interp(v0, v1):
        denom = v1 - v0
        if abs(denom) < 1e-6:
            return 0.5
        t = (level - v0) / denom
        if t < 0.0:
            return 0.0
        if t > 1.0:
            return 1.0
        return float(t)

    # Kanten-Endpunkte quantisiert für exakte Verkettung
    def qpt(x, y):
        return (int(round(x * 16.0)), int(round(y * 16.0)))

    adj = defaultdict(list)
    seg_count = 0

    for case_id, pairs in lut.items():
        rs, cs = np.nonzero(code == case_id)
        if len(rs) == 0:
            continue
        va = a[rs, cs]
        vb = b[rs, cs]
        vc = c[rs, cs]
        vd = d[rs, cs]
        for i in range(len(rs)):
            r = int(rs[i])
            col = int(cs[i])
            fv_a, fv_b, fv_c, fv_d = float(va[i]), float(vb[i]), float(vc[i]), float(vd[i])

            def edge_pt(eid):
                if eid == 0:
                    return (col + interp(fv_a, fv_b), float(r))
                if eid == 1:
                    return (float(col + 1), r + interp(fv_b, fv_c))
                if eid == 2:
                    return (col + interp(fv_d, fv_c), float(r + 1))
                return (float(col), r + interp(fv_a, fv_d))

            for e0, e1 in pairs:
                p0 = edge_pt(e0)
                p1 = edge_pt(e1)
                k0 = qpt(p0[0], p0[1])
                k1 = qpt(p1[0], p1[1])
                if k0 == k1:
                    continue
                adj[k0].append((k1, p0, p1))
                adj[k1].append((k0, p1, p0))
                seg_count += 1

    if seg_count == 0:
        return []

    # Segmente zu zusammenhängenden Linien verketten
    used = set()
    lines = []

    def edge_key(k0, k1):
        return (k0, k1) if k0 <= k1 else (k1, k0)

    def trace_from(start_k, first_neighbor):
        k_next, p0, p1 = first_neighbor
        used.add(edge_key(start_k, k_next))
        pts = [p0, p1]
        cur_k = k_next
        while True:
            nxt = None
            for cand in adj.get(cur_k, ()):
                ek = edge_key(cur_k, cand[0])
                if ek not in used:
                    nxt = cand
                    break
            if nxt is None:
                break
            k_n, _, p_n = nxt
            used.add(edge_key(cur_k, k_n))
            pts.append(p_n)
            cur_k = k_n
        return pts

    # 1. Offene Linien von Grad-1-Endpunkten starten
    for k, nbrs in list(adj.items()):
        if len(nbrs) == 1:
            ek = edge_key(k, nbrs[0][0])
            if ek not in used:
                lines.append(trace_from(k, nbrs[0]))

    # 2. Geschlossene Schleifen
    for k, nbrs in list(adj.items()):
        for nb in nbrs:
            ek = edge_key(k, nb[0])
            if ek not in used:
                lines.append(trace_from(k, nb))

    # In 1x-Datenkoordinaten skalieren
    return [[(p[0] * scale_x, p[1] * scale_y) for p in line] for line in lines]


# ---------------------------------------------------------------------------
# 1. coastline.geojson & 2. lakes.geojson
# ---------------------------------------------------------------------------

def export_coastline_and_lakes():
    print("[1/6] Exportiere coastline.geojson & lakes.geojson ...", flush=True)
    t0 = time.perf_counter()
    wm = np.load(WATER_MASK_NPY, mmap_mode="r")

    # 2x-Downsampling (4096 x 2816) => blitzschnell und nach Glättung + DP messerscharf!
    step = 2
    wm_ds = np.asarray(wm[::step, ::step])

    # Landmassen (water_mask == 0), Inseln >= 16 px (1x) = 4 px (2x)
    land_labels = (wm_ds == 0).astype(np.uint8)
    land_polys_map = trace_shared_label_polygons(
        land_labels,
        scale_x=float(step),
        scale_y=float(step),
        dp_tol_data=1.05,
        smooth_passes=2,
        min_outer_area_px=16.0,
        min_hole_area_px=16.0,
        keep_at_least_one=True,
        shared_arcs=False,
    )
    coast_features = []
    if 1 in land_polys_map:
        geom = polys_to_geojson_geometry(land_polys_map[1])
        if geom:
            coast_features.append({
                "type": "Feature",
                "properties": {"kind": "land"},
                "geometry": geom,
            })

    # Konzentrische Küstenwellen im Meer (water_mask == 1) bei ~6, 15, 26 px (1x)
    land_mask = wm_ds == 0
    sea_mask = wm_ds == 1
    dist_2x = bounded_euclidean_dist(land_mask, max_radius=16)

    # Leichte 3x3-Glättung für organisch fließende Wellenkonturen
    d_pad = np.pad(dist_2x, 1, mode="edge")
    dist_smooth = (
        d_pad[:-2, :-2] + 2.0 * d_pad[:-2, 1:-1] + d_pad[:-2, 2:]
        + 2.0 * d_pad[1:-1, :-2] + 4.0 * d_pad[1:-1, 1:-1] + 2.0 * d_pad[1:-1, 2:]
        + d_pad[2:, :-2] + 2.0 * d_pad[2:, 1:-1] + d_pad[2:, 2:]
    ) * (1.0 / 16.0)

    wave_specs = [
        ("wave_1", 6.0 / step, 1.2, 22.0),
        ("wave_2", 15.0 / step, 1.5, 30.0),
        ("wave_3", 26.0 / step, 1.8, 38.0),
    ]
    for wname, iso_lvl, dp_tol, min_len in wave_specs:
        raw_lines = marching_squares_contours(
            dist_smooth,
            level=iso_lvl,
            valid_mask=sea_mask,
            scale_x=float(step),
            scale_y=float(step),
        )
        ml_coords = []
        for line in raw_lines:
            if len(line) < 4:
                continue
            # Grobe Längenprüfung
            length = 0.0
            for i in range(len(line) - 1):
                dx = line[i + 1][0] - line[i][0]
                dy = line[i + 1][1] - line[i][1]
                length += math.hypot(dx, dy)
            if length < min_len:
                continue
            is_closed = math.hypot(line[0][0] - line[-1][0], line[0][1] - line[-1][1]) < 1.5
            if is_closed:
                line_s = smooth_closed_ring(line, passes=1)
                simp = simplify_closed_ring(line_s, dp_tol)
            else:
                line_s = smooth_open_polyline(line, passes=1)
                simp = douglas_peucker(line_s, dp_tol)
            if len(simp) >= 2:
                coords = line_to_lnglat(simp)
                if len(coords) >= 2:
                    ml_coords.append(coords)
        if ml_coords:
            coast_features.append({
                "type": "Feature",
                "properties": {"kind": wname},
                "geometry": {"type": "MultiLineString", "coordinates": ml_coords},
            })

    write_geojson("coastline.geojson", coast_features)

    # lakes.geojson: water_mask == 2 ("lake") und == 3 ("river_body")
    # Jedes einzelne Polygon/Ring als Feature mit area_px (damit Stil/Filterung einfach ist)
    lakes_features = []
    water_labels = np.zeros_like(wm_ds, dtype=np.uint8)
    water_labels[wm_ds == 2] = 2
    water_labels[wm_ds == 3] = 3
    w_polys_map = trace_shared_label_polygons(
        water_labels,
        scale_x=float(step),
        scale_y=float(step),
        dp_tol_data=1.15,
        smooth_passes=1,
        min_outer_area_px=12.0,
        min_hole_area_px=16.0,
        keep_at_least_one=False,
        shared_arcs=False,
    )
    for lbl, kind in ((2, "lake"), (3, "river_body")):
        for outer, holes in w_polys_map.get(lbl, ()):
            area_px = abs(signed_area_xy_math(outer))
            for h in holes:
                area_px -= abs(signed_area_xy_math(h))
            area_px = max(1, int(round(area_px)))
            geom = polys_to_geojson_geometry([(outer, holes)])
            if geom:
                lakes_features.append({
                    "type": "Feature",
                    "properties": {"kind": kind, "area_px": area_px},
                    "geometry": geom,
                })

    write_geojson("lakes.geojson", lakes_features)
    print(f"    (coastline + lakes in {time.perf_counter() - t0:.2f} s)", flush=True)


# ---------------------------------------------------------------------------
# 3. rivers.geojson
# ---------------------------------------------------------------------------

def export_rivers():
    print("[2/6] Exportiere rivers.geojson ...", flush=True)
    t0 = time.perf_counter()
    with open(RIVERS_JSON, encoding="utf-8") as f:
        data = json.load(f)
    rivers = data.get("rivers", [])
    features = []
    for r in rivers:
        pts = r.get("points") or []
        if len(pts) < 2:
            continue
        widths = r.get("widths") or [1]
        max_w = int(max(widths))
        if max_w >= 4:
            wt = 3
        elif max_w >= 2:
            wt = 2
        else:
            wt = 1
        pts_f = [(float(p[0]), float(p[1])) for p in pts]
        simp = douglas_peucker(pts_f, 0.72)
        coords = line_to_lnglat(simp)
        if len(coords) < 2:
            continue
        features.append({
            "type": "Feature",
            "properties": {"width_tier": wt, "max_width": max_w},
            "geometry": {"type": "LineString", "coordinates": coords},
        })
    write_geojson("rivers.geojson", features)
    print(f"    (rivers in {time.perf_counter() - t0:.2f} s)", flush=True)


# ---------------------------------------------------------------------------
# 4. roads.geojson
# ---------------------------------------------------------------------------

def export_roads():
    print("[3/6] Exportiere roads.geojson ...", flush=True)
    t0 = time.perf_counter()
    features = []

    with open(ROADS_JSON, encoding="utf-8") as f:
        roads_data = json.load(f)
    for st in roads_data.get("strassen", []):
        pts = st.get("punkte") or []
        if len(pts) < 2:
            continue
        typ = st.get("typ", "neben")
        kind = "haupt" if typ == "haupt" else "neben"
        min_zoom_k = 0.7 if kind == "haupt" else 1.3
        smooth_pts = catmull_rom_chain(pts, subdivisions=5)
        coords = line_to_lnglat(smooth_pts)
        if len(coords) >= 2:
            features.append({
                "type": "Feature",
                "properties": {
                    "name": st.get("name", ""),
                    "kind": kind,
                    "min_zoom_k": min_zoom_k,
                },
                "geometry": {"type": "LineString", "coordinates": coords},
            })

    with open(MIKRO_JSON, encoding="utf-8") as f:
        mikro = json.load(f)

    mikro_groups = [
        ("dotted_paths", "path"),
        ("dashed_lines", "dashed"),
        ("fort_walls", "fort_wall"),
    ]
    for json_key, kind in mikro_groups:
        for item in mikro.get(json_key, []):
            pts = item.get("pts") or []
            if len(pts) < 2:
                continue
            smooth_pts = catmull_rom_chain(pts, subdivisions=4) if len(pts) >= 3 else [(float(p[0]), float(p[1])) for p in pts]
            coords = line_to_lnglat(smooth_pts)
            if len(coords) >= 2:
                features.append({
                    "type": "Feature",
                    "properties": {
                        "name": item.get("id", ""),
                        "kind": kind,
                        "min_zoom_k": float(item.get("min_zoom", 2.5)),
                    },
                    "geometry": {"type": "LineString", "coordinates": coords},
                })

    write_geojson("roads.geojson", features)
    print(f"    (roads in {time.perf_counter() - t0:.2f} s)", flush=True)


# ---------------------------------------------------------------------------
# 5. realms.geojson, duchies.geojson, counties.geojson
# ---------------------------------------------------------------------------

def _load_region_metadata():
    with open(REGION_TREE_JSON, encoding="utf-8") as f:
        tree = json.load(f)
    with open(GRENZEN_JSON, encoding="utf-8") as f:
        grenzen = json.load(f)
    with open(REGION_NAMES_JSON, encoding="utf-8") as f:
        rnames = json.load(f)
    with open(REGION_INFOS_JSON, encoding="utf-8") as f:
        rinfos = json.load(f)
    return tree, grenzen, rnames, rinfos


def _realm_key_for_prov(pinfo):
    k = pinfo.get("k")
    e = pinfo.get("e")
    d = pinfo.get("d")
    if k in _INDEPENDENT_KINGDOMS:
        return k
    if d == "d_shire":
        return "d_shire"
    if e in _EMPIRE_AS_REALM:
        return e
    return k or e or d


def _title_name(tkey, titles, custom_titles, special_provs, lang="de"):
    if not tkey:
        return ""
    if tkey.startswith("prov:"):
        pid_str = tkey.split(":", 1)[1]
        sp = special_provs.get(pid_str)
        return (sp.get(lang) or sp.get("de", "")) if sp else ""
    cust = custom_titles.get(tkey)
    if cust:
        return cust.get(lang) or cust.get("de", "")
    tinfo = titles.get(tkey)
    if tinfo:
        name = tinfo.get("name_de" if lang == "de" else "name_en") or tinfo.get("name_en", "")
        if lang == "de" and name.startswith("das "):
            name = name[4:]
        return name
    return tkey.split("_", 1)[-1].replace("_", " ").title()


def _culture_name(cid, culture_overrides, cultures_loc, lang="de"):
    if not cid:
        return ""
    ov = culture_overrides.get(cid)
    if ov:
        return ov.get(lang) or ov.get("de", cid)
    loc = cultures_loc.get(cid)
    if loc:
        return loc.get(lang) or loc.get("de", cid)
    return cid.replace("_", " ").title()


def export_admin_tiers(tree, grenzen, rnames, rinfos):
    print("[4/6] Exportiere realms.geojson, duchies.geojson, counties.geojson ...", flush=True)
    t0 = time.perf_counter()

    provs = tree["provinces"]
    titles = tree["titles"]
    cultures_loc = tree.get("cultures", {})
    custom_titles = rnames.get("titles", {})
    special_provs = rnames.get("special_provinces", {})
    culture_overrides = rinfos.get("culture_overrides", {})

    base_realm_map = grenzen.get("base_realm_factions", {})
    baseline_overrides = {ov["title"]: ov["faction"] for ov in grenzen.get("baseline_overrides", [])}
    mordor_inner_impass = set(grenzen.get("mordor_inner_impass_pids", ()))
    rohan_inner_impass = set(grenzen.get("rohan_inner_impass_pids", ()))
    gondor_inner_impass = set(grenzen.get("gondor_inner_impass_pids", ()))

    def base_faction_for_prov(pinfo):
        # baseline_overrides zuerst prüfen (d/k/e)
        for tier_k in ("d", "k", "e"):
            tid = pinfo.get(tier_k)
            if tid in baseline_overrides:
                return baseline_overrides[tid]
        for tier_k in ("d", "k", "e"):
            tid = pinfo.get(tier_k)
            if tid in base_realm_map:
                return base_realm_map[tid]
        return ""

    max_pid = max(int(k) for k in provs.keys()) + 2
    prov_full = np.load(PROVINCES_NPY, mmap_mode="r")

    tier_configs = [
        ("realm", "realms.geojson", 2, 2.0, 2, 32.0),
        ("duchy", "duchies.geojson", 2, 1.6, 1, 20.0),
        ("county", "counties.geojson", 2, 1.4, 1, 10.0),
    ]

    for tier, filename, step, dp_tol, smooth_passes, min_outer_area in tier_configs:
        t_tier = time.perf_counter()
        key_to_idx = {}
        idx_to_key = [None]
        lut = np.zeros(max_pid, dtype=np.uint16)
        meta_by_idx = {}

        for pid_str, p in provs.items():
            pid = int(pid_str)
            if pid >= max_pid:
                continue
            kind = p.get("kind")
            if kind in ("sea", "lake", "river"):
                continue
            if kind == "impassable":
                if pid in mordor_inner_impass:
                    tkey = "e_mordor" if tier == "realm" else ("d_gorgoroth" if tier == "duchy" else "c_gorgoroth")
                    p_fac = "mordor"
                    rk = "e_mordor"
                    dk = "d_gorgoroth"
                    reg_k = "k_gorgoroth"
                elif pid in rohan_inner_impass and tier == "realm":
                    tkey = "k_rohan"
                    p_fac = "rohan"
                    rk, dk, reg_k = "k_rohan", p.get("d") or "k_rohan", "k_rohan"
                elif pid in gondor_inner_impass and tier == "realm":
                    tkey = "e_gondor"
                    p_fac = "gondor"
                    rk, dk, reg_k = "e_gondor", p.get("d") or "e_gondor", "e_gondor"
                else:
                    continue
            else:
                rk = _realm_key_for_prov(p)
                dk = p.get("d") or p.get("k") or p.get("c")
                ck = p.get("c") or p.get("b") or p.get("d")
                reg_k = p.get("k") or p.get("e") or rk or ""
                p_fac = base_faction_for_prov(p)
                if tier == "realm":
                    tkey = rk
                elif tier == "duchy":
                    tkey = dk
                else:
                    tkey = ck

            if not tkey:
                continue
            idx = key_to_idx.get(tkey)
            if idx is None:
                idx = len(idx_to_key)
                key_to_idx[tkey] = idx
                idx_to_key.append(tkey)
                meta_by_idx[idx] = {
                    "realm_keys": Counter(),
                    "duchy_keys": Counter(),
                    "region_keys": Counter(),
                    "factions": Counter(),
                    "cultures": Counter(),
                    "terrains": Counter(),
                    "pids_count": 0,
                }
            lut[pid] = idx
            m = meta_by_idx[idx]
            if rk:
                m["realm_keys"][rk] += 1
            if dk:
                m["duchy_keys"][dk] += 1
            if reg_k:
                m["region_keys"][reg_k] += 1
            if p_fac:
                m["factions"][p_fac] += 1
            if p.get("culture"):
                m["cultures"][p["culture"]] += 1
            if p.get("terrain"):
                m["terrains"][p["terrain"]] += 1
            m["pids_count"] += 1

        # Downsampling via Slicing (exakte Label-IDs, kein Vermischen)
        prov_ds = np.asarray(prov_full[::step, ::step])
        if prov_ds.max() >= max_pid:
            prov_ds = np.where(prov_ds < max_pid, prov_ds, 0)
        labels = lut[prov_ds]

        polys_map = trace_shared_label_polygons(
            labels,
            scale_x=float(step),
            scale_y=float(step),
            dp_tol_data=dp_tol,
            smooth_passes=smooth_passes,
            min_outer_area_px=min_outer_area,
            min_hole_area_px=min_outer_area * 1.5,
            keep_at_least_one=True,
            shared_arcs=True,
        )

        features = []
        for idx in sorted(polys_map.keys()):
            tkey = idx_to_key[idx]
            geom = polys_to_geojson_geometry(polys_map[idx])
            if geom is None:
                continue
            m = meta_by_idx[idx]
            fac = m["factions"].most_common(1)[0][0] if m["factions"] else ""
            # Spezifischer Titel-Override für base_faction prüfen
            if tkey in baseline_overrides:
                fac = baseline_overrides[tkey]
            elif tkey in base_realm_map and not fac:
                fac = base_realm_map[tkey]

            name_de = _title_name(tkey, titles, custom_titles, special_provs, "de")
            name_en = _title_name(tkey, titles, custom_titles, special_provs, "en")

            if tier == "realm":
                props = {
                    "title_key": tkey,
                    "name_de": name_de,
                    "name_en": name_en,
                    "base_faction": fac,
                    "tier": "realm",
                }
            elif tier == "duchy":
                realm_key = m["realm_keys"].most_common(1)[0][0] if m["realm_keys"] else ""
                props = {
                    "title_key": tkey,
                    "realm_key": realm_key,
                    "name_de": name_de,
                    "name_en": name_en,
                    "base_faction": fac,
                    "tier": "duchy",
                }
            else:
                duchy_key = m["duchy_keys"].most_common(1)[0][0] if m["duchy_keys"] else ""
                realm_key = m["realm_keys"].most_common(1)[0][0] if m["realm_keys"] else ""
                region_key = m["region_keys"].most_common(1)[0][0] if m["region_keys"] else realm_key
                cult_id = m["cultures"].most_common(1)[0][0] if m["cultures"] else ""
                terrain = m["terrains"].most_common(1)[0][0] if m["terrains"] else ""
                props = {
                    "title_key": tkey,
                    "duchy_key": duchy_key,
                    "realm_key": realm_key,
                    "name_de": name_de,
                    "name_en": name_en,
                    "base_faction": fac,
                    "region_key": region_key,
                    "culture_de": _culture_name(cult_id, culture_overrides, cultures_loc, "de"),
                    "culture_en": _culture_name(cult_id, culture_overrides, cultures_loc, "en"),
                    "terrain": terrain,
                    "tier": "county",
                    "pids_count": int(m["pids_count"]),
                }

            features.append({
                "type": "Feature",
                "id": int(idx),
                "properties": props,
                "geometry": geom,
            })

        write_geojson(filename, features)
        print(f"    ({tier} step={step} dp={dp_tol} in {time.perf_counter() - t_tier:.2f} s)", flush=True)

    print(f"    (alle Admin-Tiers gesamt in {time.perf_counter() - t0:.2f} s)", flush=True)


# ---------------------------------------------------------------------------
# 6. moria_halls.geojson
# ---------------------------------------------------------------------------

def export_moria_halls(tree, rnames):
    print("[5/6] Exportiere moria_halls.geojson ...", flush=True)
    t0 = time.perf_counter()
    provs = tree["provinces"]
    titles = tree["titles"]
    custom_titles = rnames.get("titles", {})
    special_provs = rnames.get("special_provinces", {})

    # Moria-Provinzen (k_khazad_dum) auf voller 1x-Auflösung ausschneiden
    max_pid = max(int(k) for k in provs.keys()) + 2
    prio1_counties = {
        "c_west_hall",
        "c_central_halls",
        "c_hall_of_a_thousand_pillars",
        "c_chamber_of_mazarbul",
        "c_east_hall",
        "c_durins_hall",
        "c_dimrill_dale",
    }

    county_to_idx = {}
    idx_to_county = [None]
    lut = np.zeros(max_pid, dtype=np.uint16)
    for pid_str, p in provs.items():
        if p.get("k") != "k_khazad_dum":
            continue
        pid = int(pid_str)
        ck = p.get("c") or p.get("b") or "k_khazad_dum"
        idx = county_to_idx.get(ck)
        if idx is None:
            idx = len(idx_to_county)
            county_to_idx[ck] = idx
            idx_to_county.append(ck)
        lut[pid] = idx

    # Ausschnitt um Moria in 1x-Auflösung
    x0, y0, x1, y1 = 3580, 1130, 3830, 1380
    prov_full = np.load(PROVINCES_NPY, mmap_mode="r")
    crop = np.asarray(prov_full[y0:y1, x0:x1])
    crop = np.where(crop < max_pid, crop, 0)
    labels = lut[crop]

    polys_map = trace_shared_label_polygons(
        labels,
        scale_x=1.0,
        scale_y=1.0,
        dp_tol_data=0.75,
        smooth_passes=1,
        min_outer_area_px=12.0,
        min_hole_area_px=16.0,
        offset_x=float(x0),
        offset_y=float(y0),
        keep_at_least_one=True,
        shared_arcs=True,
    )

    moria_curated_names = {
        "c_dimrill_dale": ("Schattenbachtal", "Dimrill Dale"),
        "c_durins_way": ("Durins Weg", "Durin's Way"),
        "c_durins_hall": ("Durins Halle", "Durin's Hall"),
    }

    features = []
    for idx in sorted(polys_map.keys()):
        ck = idx_to_county[idx]
        geom = polys_to_geojson_geometry(polys_map[idx])
        if geom is None:
            continue
        is_p1 = ck in prio1_counties
        if ck in moria_curated_names:
            name_de, name_en = moria_curated_names[ck]
        else:
            name_de = _title_name(ck, titles, custom_titles, special_provs, "de")
            name_en = _title_name(ck, titles, custom_titles, special_provs, "en")
        features.append({
            "type": "Feature",
            "properties": {
                "kind": "hall",
                "title_key": ck,
                "name_de": name_de,
                "name_en": name_en,
                "prio": 1 if is_p1 else 2,
                "min_zoom_k": 3.0 if is_p1 else 4.2,
            },
            "geometry": geom,
        })

    # Haupt-Gänge / Passagen in Khazad-dûm
    passages = [
        {
            "de": "Hauptgang (Westtor – Brücke – Osttor)",
            "en": "Main Gallery (West-gate – Bridge – East-gate)",
            "prio": 1,
            "min_zoom_k": 3.0,
            "pts": [[3626.0, 1309.5], [3628.3, 1309.5], [3648.2, 1310.0], [3664.0, 1305.5], [3673.8, 1301.0], [3678.0, 1300.0], [3696.0, 1301.5], [3697.5, 1301.5]],
        },
        {
            "de": "Zugang zur Kammer von Mazarbul",
            "en": "Passage to Chamber of Mazarbul",
            "prio": 1,
            "min_zoom_k": 3.0,
            "pts": [[3673.8, 1301.0], [3671.0, 1294.0], [3668.6, 1287.6]],
        },
        {
            "de": "Gang zu Durins Halle",
            "en": "Gallery to Durin's Hall",
            "prio": 1,
            "min_zoom_k": 3.2,
            "pts": [[3648.2, 1310.0], [3660.0, 1319.0], [3674.5, 1325.3], [3686.0, 1315.0], [3696.0, 1301.5]],
        },
        {
            "de": "Schächte der Großen Minen",
            "en": "Shafts of the Great Mines",
            "prio": 2,
            "min_zoom_k": 4.2,
            "pts": [[3648.2, 1310.0], [3645.0, 1292.0], [3642.4, 1276.2]],
        },
        {
            "de": "Endlose Treppe",
            "en": "Endless Stair",
            "prio": 2,
            "min_zoom_k": 4.2,
            "pts": [[3659.9, 1307.5], [3655.0, 1286.0], [3651.0, 1264.0], [3648.0, 1244.0]],
        },
        {
            "de": "Durins Weg",
            "en": "Durin's Way",
            "prio": 2,
            "min_zoom_k": 4.2,
            "pts": [[3697.5, 1301.5], [3712.0, 1282.0], [3725.9, 1257.0], [3745.9, 1256.5]],
        },
    ]
    for p in passages:
        spts = catmull_rom_chain(p["pts"], subdivisions=4)
        coords = line_to_lnglat(spts)
        if len(coords) >= 2:
            features.append({
                "type": "Feature",
                "properties": {
                    "kind": "passage",
                    "name_de": p["de"],
                    "name_en": p["en"],
                    "prio": p["prio"],
                    "min_zoom_k": p["min_zoom_k"],
                },
                "geometry": {"type": "LineString", "coordinates": coords},
            })

    # Brücke von Khazad-dûm (aus fundstuecke.json: [3678.0, 1300.0])
    features.append({
        "type": "Feature",
        "properties": {
            "kind": "bridge",
            "name_de": "Brücke von Khazad-dûm",
            "name_en": "Bridge of Khazad-dûm",
            "prio": 1,
            "min_zoom_k": 3.0,
        },
        "geometry": {
            "type": "LineString",
            "coordinates": line_to_lnglat([(3674.2, 1300.5), (3678.0, 1300.0), (3681.8, 1299.5)]),
        },
    })

    # Westtor & Osttor (aus city_icons.py)
    gates = [
        ("Moria-Westtor", "West-gate of Moria", 3626.0, 1309.5),
        ("Moria-Osttor", "East-gate of Moria", 3697.5, 1301.5),
    ]
    for gde, gen, gx, gy in gates:
        features.append({
            "type": "Feature",
            "properties": {
                "kind": "gate",
                "name_de": gde,
                "name_en": gen,
                "prio": 1,
                "min_zoom_k": 3.0,
            },
            "geometry": {
                "type": "Point",
                "coordinates": xy_to_lnglat(gx, gy),
            },
        })

    write_geojson("moria_halls.geojson", features)
    print(f"    (moria_halls in {time.perf_counter() - t0:.2f} s)", flush=True)


# ---------------------------------------------------------------------------
# Verifikation & Main
# ---------------------------------------------------------------------------

def verify_outputs():
    print("[6/6] Prüfe GeoJSON-Integrität & Koordinatenbereiche ...", flush=True)
    expected = [
        ("coastline.geojson", 3.5),
        ("lakes.geojson", 2.0),
        ("rivers.geojson", 3.5),
        ("roads.geojson", 1.0),
        ("realms.geojson", 1.5),
        ("duchies.geojson", 2.5),
        ("counties.geojson", 6.0),
        ("moria_halls.geojson", 1.0),
    ]

    def iter_coords(geom):
        gtype = geom["type"]
        coords = geom["coordinates"]
        if gtype == "Point":
            yield coords
        elif gtype in ("LineString", "MultiPoint"):
            for p in coords:
                yield p
        elif gtype in ("Polygon", "MultiLineString"):
            for line in coords:
                for p in line:
                    yield p
        elif gtype == "MultiPolygon":
            for poly in coords:
                for ring in poly:
                    for p in ring:
                        yield p

    all_ok = True
    for fname, max_mb in expected:
        path = os.path.join(OUT_DIR, fname)
        if not os.path.isfile(path):
            print(f"  [FEHLER] Datei fehlt: {fname}")
            all_ok = False
            continue
        size_mb = os.path.getsize(path) / (1024.0 * 1024.0)
        with open(path, encoding="utf-8") as f:
            fc = json.load(f)
        assert fc.get("type") == "FeatureCollection", f"{fname}: kein FeatureCollection"
        feats = fc["features"]
        min_lng, max_lng = 999.0, -999.0
        min_lat, max_lat = 999.0, -999.0
        bad_rings = 0
        ids = set()
        for feat in feats:
            if "id" in feat:
                if feat["id"] in ids:
                    print(f"  [FEHLER] Doppelte id {feat['id']} in {fname}")
                    all_ok = False
                ids.add(feat["id"])
            g = feat["geometry"]
            gt = g["type"]
            if gt == "Polygon":
                for ring in g["coordinates"]:
                    if len(ring) < 4 or ring[0] != ring[-1]:
                        bad_rings += 1
            elif gt == "MultiPolygon":
                for poly in g["coordinates"]:
                    for ring in poly:
                        if len(ring) < 4 or ring[0] != ring[-1]:
                            bad_rings += 1
            for lng, lat in iter_coords(g):
                if lng < min_lng:
                    min_lng = lng
                if lng > max_lng:
                    max_lng = lng
                if lat < min_lat:
                    min_lat = lat
                if lat > max_lat:
                    max_lat = lat
        in_bounds = (-40.001 <= min_lng and max_lng <= 40.001 and -27.0 <= min_lat and max_lat <= 27.0)
        under_size = size_mb <= max_mb
        status = "OK" if (in_bounds and bad_rings == 0 and under_size) else "WARN"
        if not in_bounds or bad_rings > 0:
            all_ok = False
        print(
            f"  [{status:4s}] {fname:20s} | n={len(feats):5d} | {size_mb:5.2f}/{max_mb:.1f} MB "
            f"| lng=[{min_lng:.2f},{max_lng:.2f}] lat=[{min_lat:.2f},{max_lat:.2f}] | bad_rings={bad_rings}"
        )
    if not all_ok:
        raise RuntimeError("Mindestens eine GeoJSON-Prüfung ist fehlgeschlagen!")


def main():
    t_all = time.perf_counter()
    os.makedirs(OUT_DIR, exist_ok=True)
    print(f"[export_vectors] Ausgabe: {OUT_DIR}", flush=True)
    export_coastline_and_lakes()
    export_rivers()
    export_roads()
    tree, grenzen, rnames, rinfos = _load_region_metadata()
    export_admin_tiers(tree, grenzen, rnames, rinfos)
    export_moria_halls(tree, rnames)
    verify_outputs()
    print(f"[export_vectors] Fertig in {time.perf_counter() - t_all:.2f} s.", flush=True)


if __name__ == "__main__":
    main()
