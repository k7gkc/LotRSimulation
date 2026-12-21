#!/usr/bin/env python3
"""
Vektor-Export für die High-Res Vektor-Mittelerde-Karte (MapLibre GL JS).

Erzeugt alle 9 GeoJSON-Dateien unter .mapcache/web_vectors/:
  1. coastline.geojson   (Chaikin-geglättete Landmassen + 5 Kupferstich-Küstenwellen wave_1..5)
  2. lakes.geojson       (Chaikin-geglättete Seen water_mask==2 + breite Flusskörper ==3)
  3. rivers.geojson      (alle 4.373 Flüsse, nahtlos nach Breite width_tier 1..4 geteilt & geglättet)
  4. roads.geojson       (10 Straßen per Centripetal Catmull-Rom + mikro_details Linien)
  5. realms.geojson      (Reiche mit 2-Pass-Chaikin Shared-Arcs, 100 % spaltfrei)
  6. duchies.geojson     (Herzogtümer mit 2-Pass-Chaikin Shared-Arcs, 100 % spaltfrei)
  7. counties.geojson    (Grafschaften mit 2-Pass-Chaikin Shared-Arcs, 100 % spaltfrei)
  8. war_borders.geojson (saubere, geschwungene Ringkrieg-Außengrenzen für alle 15 Phasen)
  9. moria_halls.geojson (Moria-Innenkammern 1-Pass-Chaikin, Gänge, Brücke & Tore)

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

WORLD_DATA_JSON = os.path.join(OUT_DIR, "world_data.json")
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

_COORD_DECIMALS = 5


# ---------------------------------------------------------------------------
# Koordinaten- & JSON-Helfer
# ---------------------------------------------------------------------------

def xy_to_lnglat(x, y):
    """Zu proj.data_to_lnglat() exakt kompatible Umrechnung (auf 5 Nachkommastellen)."""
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
    Signierte Fläche in mathematischen Koordinaten (x rechts, -y oben = Orientierung wie lng/lat).
    > 0 => CCW (Außenring in RFC-7946-GeoJSON), < 0 => CW (Lochring).
    """
    n = len(pts)
    if n < 3:
        return 0.0
    s = 0.0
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
# Geometrie: Douglas-Peucker, Chaikin-Kurvenglättung & Centripetal Catmull-Rom
# ---------------------------------------------------------------------------

def douglas_peucker(pts, tol, must_keep=None):
    """
    Iterativer Douglas-Peucker auf [(x, y), ...].
    Erhält Start-, Endpunkt sowie optional alle Indizes in must_keep.
    """
    n = len(pts)
    if n <= 2 or tol <= 0.0:
        return list(pts)
    arr = np.asarray(pts, dtype=np.float64)
    keep = np.zeros(n, dtype=bool)
    keep[0] = True
    keep[-1] = True
    anchors = [0]
    if must_keep:
        for idx in sorted(must_keep):
            if 0 < idx < n - 1:
                keep[idx] = True
                anchors.append(idx)
    anchors.append(n - 1)
    tol_sq = tol * tol
    stack = [(anchors[i], anchors[i + 1]) for i in range(len(anchors) - 1)]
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
            dx = sub[:, 0] - t * vec[0]
            dy = sub[:, 1] - t * vec[1]
            d_sq = dx * dx + dy * dy
        rel_idx = int(np.argmax(d_sq))
        if d_sq[rel_idx] > tol_sq:
            idx = i0 + 1 + rel_idx
            keep[idx] = True
            stack.append((i0, idx))
            stack.append((idx, i1))
    return [pts[i] for i in range(n) if keep[i]]


def chaikin_smooth_open(pts, passes=2):
    """
    Chaikin Corner-Cutting für offene Polylinien.
    Start- und Endpunkt bleiben exakt fixiert (spaltfreie Shared-Arcs!).
    """
    if len(pts) <= 2 or passes <= 0:
        return [(float(p[0]), float(p[1])) for p in pts]
    cur = [(float(p[0]), float(p[1])) for p in pts]
    for _ in range(passes):
        if len(cur) <= 2:
            break
        nxt = [cur[0]]
        n = len(cur)
        for i in range(n - 1):
            x0, y0 = cur[i]
            x1, y1 = cur[i + 1]
            nxt.append((0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1))
            nxt.append((0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1))
        nxt.append(cur[-1])
        cur = nxt
    return cur


def chaikin_smooth_closed(ring, passes=2):
    """
    Chaikin Corner-Cutting für geschlossene Ringe (erster == letzter Punkt).
    Erhält Winding-Richtung (RFC 7946).
    """
    if len(ring) <= 4 or passes <= 0:
        return [(float(p[0]), float(p[1])) for p in ring]
    is_closed = (ring[0][0] == ring[-1][0] and ring[0][1] == ring[-1][1])
    body = [(float(p[0]), float(p[1])) for p in (ring[:-1] if is_closed else ring)]
    for _ in range(passes):
        n = len(body)
        if n < 3:
            break
        nxt = []
        for i in range(n):
            x0, y0 = body[i]
            x1, y1 = body[(i + 1) % n]
            nxt.append((0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1))
            nxt.append((0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1))
        body = nxt
    body.append(body[0])
    return body


def smooth_open_chaikin_pipeline(pts, dp_pre_tol, chaikin_passes=2, dp_post_tol=0.22):
    """DP (entfernt Pixel-Treppen) -> Chaikin (seidenweiche Kurven) -> feines Post-DP."""
    if len(pts) <= 2:
        return [(float(p[0]), float(p[1])) for p in pts]
    p0, p1 = pts[0], pts[-1]
    simp = douglas_peucker(pts, dp_pre_tol) if dp_pre_tol > 0.0 else list(pts)
    sm = chaikin_smooth_open(simp, passes=chaikin_passes)
    if dp_post_tol > 0.0 and len(sm) > 4:
        sm = douglas_peucker(sm, dp_post_tol)
    sm[0] = (float(p0[0]), float(p0[1]))
    sm[-1] = (float(p1[0]), float(p1[1]))
    return sm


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


def smooth_closed_chaikin_pipeline(pts, dp_pre_tol, chaikin_passes=2, dp_post_tol=0.22):
    """DP -> Chaikin -> feines Post-DP für geschlossene Ringe (erhält Winding)."""
    if len(pts) <= 4:
        return list(pts)
    simp = simplify_closed_ring(pts, dp_pre_tol) if dp_pre_tol > 0.0 else list(pts)
    if not simp or len(simp) < 4:
        return []
    sm = chaikin_smooth_closed(simp, passes=chaikin_passes)
    if dp_post_tol > 0.0 and len(sm) > 8:
        sm2 = simplify_closed_ring(sm, dp_post_tol)
        if sm2 and len(sm2) >= 4:
            sm = sm2
    return sm


def centripetal_catmull_rom_chain(pts, subdivisions=9, alpha=0.5):
    """
    Centripetal Catmull-Rom Spline (alpha=0.5): garantiert frei von Schleifen und
    Überschwingern bei gleichzeitig perfekt flüssigen Kurven für Straßen & Gänge.
    """
    n = len(pts)
    if n <= 2 or subdivisions <= 1:
        return [(float(p[0]), float(p[1])) for p in pts]
    arr = np.asarray(pts, dtype=np.float64)

    def _tj(ti, pa, pb):
        d = math.hypot(pb[0] - pa[0], pb[1] - pa[1])
        return ti + max(d ** alpha, 1e-4)

    out = []
    for i in range(n - 1):
        p0 = arr[i - 1] if i > 0 else 2.0 * arr[0] - arr[1]
        p1 = arr[i]
        p2 = arr[i + 1]
        p3 = arr[i + 2] if i + 2 < n else 2.0 * arr[-1] - arr[-2]

        t0 = 0.0
        t1 = _tj(t0, p0, p1)
        t2 = _tj(t1, p1, p2)
        t3 = _tj(t2, p2, p3)

        for s in range(subdivisions):
            t = t1 + (t2 - t1) * (s / float(subdivisions))
            a1 = (t1 - t) / (t1 - t0) * p0 + (t - t0) / (t1 - t0) * p1
            a2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2
            a3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * p3
            b1 = (t2 - t) / (t2 - t0) * a1 + (t - t0) / (t2 - t0) * a2
            b2 = (t3 - t) / (t3 - t1) * a2 + (t - t1) / (t3 - t1) * a3
            c = (t2 - t) / (t2 - t1) * b1 + (t - t1) / (t2 - t1) * b2
            out.append((float(c[0]), float(c[1])))
    out.append((float(arr[-1][0]), float(arr[-1][1])))
    return out


# ---------------------------------------------------------------------------
# Exakte Topologie: Shared-Arc-Extraktion & Ring-Aufbau aus 2D-Label-Rastern
# ---------------------------------------------------------------------------

def _extract_label_boundary_edges(labels):
    """
    Extrahiert gerichtete Kanten um alle Pixel mit label > 0.
    Orientierung (in y-nach-unten-Bildkoordinaten) so, dass das Innere eines
    Außenrings im GeoJSON-(lng,lat)-Raum CCW (positive Fläche) ist.
    """
    padded = np.pad(labels, 1, mode="constant", constant_values=0)
    mid = padded[1:-1, 1:-1]
    nz = mid != 0

    lbl_list, oth_list, sx_list, sy_list, ex_list, ey_list = [], [], [], [], [], []

    oL = padded[1:-1, :-2]
    m = nz & (mid != oL)
    r, c = np.nonzero(m)
    lbl_list.append(mid[r, c]); oth_list.append(oL[r, c])
    sx_list.append(c); sy_list.append(r); ex_list.append(c); ey_list.append(r + 1)

    oB = padded[2:, 1:-1]
    m = nz & (mid != oB)
    r, c = np.nonzero(m)
    lbl_list.append(mid[r, c]); oth_list.append(oB[r, c])
    sx_list.append(c); sy_list.append(r + 1); ex_list.append(c + 1); ey_list.append(r + 1)

    oR = padded[1:-1, 2:]
    m = nz & (mid != oR)
    r, c = np.nonzero(m)
    lbl_list.append(mid[r, c]); oth_list.append(oR[r, c])
    sx_list.append(c + 1); sy_list.append(r + 1); ex_list.append(c + 1); ey_list.append(r)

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
    Innen-Regel an Pinch-Vertices (Schachbrett-Punkten).
    """
    def dir_id(dx, dy):
        if dx == 1:
            return 0
        if dy == 1:
            return 1
        if dx == -1:
            return 2
        return 3

    turn_score = {3: 0, 0: 1, 1: 2, 2: 3}
    rings = []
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
                    d_in = dir_id(cur[0] - prev[0], cur[1] - prev[1])
                    best_i = 0
                    best_score = 99
                    for i, (cx, cy, _) in enumerate(cands):
                        d_out = dir_id(cx - cur[0], cy - cur[1])
                        sc = turn_score[(d_out - d_in) % 4]
                        if sc < best_score:
                            best_score = sc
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
    """Bool-Array (H+1, W+1) der Rasterknoten, an denen >= 3 verschiedene Labels treffen."""
    padded = np.pad(labels, 1, mode="constant", constant_values=0)
    nw = padded[:-1, :-1]
    ne = padded[:-1, 1:]
    sw = padded[1:, :-1]
    se = padded[1:, 1:]
    c1 = (ne != nw).astype(np.uint8)
    c2 = ((sw != nw) & (sw != ne)).astype(np.uint8)
    c3 = ((se != nw) & (se != ne) & (se != sw)).astype(np.uint8)
    return (1 + c1 + c2 + c3) >= 3


def trace_shared_label_polygons(
    labels,
    scale_x,
    scale_y,
    dp_tol_data,
    chaikin_passes=2,
    dp_post_tol=0.22,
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
    Extrahiert für jedes Label > 0 ein topologisch sauberes MultiPolygon.
    Mit shared_arcs=True werden gemeinsame Grenzen zwischen Nachbarn nur EINMAL
    (DP -> Chaikin -> feines Post-DP) geglättet => 100 % spaltfreie, seidenweiche Grenzen!
    """
    lbl_arr, oth_arr, sx_arr, sy_arr, ex_arr, ey_arr = _extract_label_boundary_edges(labels)
    if len(lbl_arr) == 0:
        return {}

    order = np.argsort(lbl_arr, kind="mergesort")
    lbl_s = lbl_arr[order]
    oth_s = oth_arr[order]
    sx_s = sx_arr[order]
    sy_s = sy_arr[order]
    ex_s = ex_arr[order]
    ey_s = ey_arr[order]

    unique_lbls, start_idx, counts = np.unique(lbl_s, return_index=True, return_counts=True)
    junc_mask = _build_junction_mask(labels) if shared_arcs else None
    arc_cache = {}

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
        if arc_grid_pts[0] <= arc_grid_pts[-1]:
            key = tuple(arc_grid_pts)
            rev = False
        else:
            key = tuple(reversed(arc_grid_pts))
            rev = True
        cached = arc_cache.get(key)
        if cached is None:
            pts_f = [_convert_pt(p[0], p[1]) for p in key]
            cached = smooth_open_chaikin_pipeline(
                pts_f,
                dp_pre_tol=dp_tol_data,
                chaikin_passes=chaikin_passes,
                dp_post_tol=dp_post_tol,
            )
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
            raw_area = 0.0
            for i in range(n_e):
                x1, y1 = gpts[i]
                x2, y2 = gpts[i + 1]
                raw_area += x2 * y1 - x1 * y2
            raw_area *= 0.5 * scale_x * scale_y

            simp = None
            if shared_arcs and junc_mask is not None:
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
                pts_f = [_convert_pt(p[0], p[1]) for p in gpts]
                simp = smooth_closed_chaikin_pipeline(
                    pts_f,
                    dp_pre_tol=dp_tol_data,
                    chaikin_passes=chaikin_passes,
                    dp_post_tol=dp_post_tol,
                )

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

        outers.sort(key=lambda t: t[0], reverse=True)
        outer_data = []
        for area, ring in outers:
            if signed_area_xy_math(ring) < 0.0:
                ring = list(reversed(ring))
            outer_data.append((area, ring, ring_bbox(ring), []))

        if len(outer_data) == 1:
            for _, hring in holes:
                if signed_area_xy_math(hring) > 0.0:
                    hring = list(reversed(hring))
                outer_data[0][3].append(hring)
        else:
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

        result[lbl] = [(oring, hlist) for _, oring, _, hlist in outer_data]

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
# Schnelle Euklidische Distanztransformation & Morphologie (rein NumPy)
# ---------------------------------------------------------------------------

def bounded_euclidean_dist(target_mask, max_radius):
    """Exakte euklidische Distanz bis max_radius Pixeln (separabel, rein NumPy)."""
    h, w = target_mask.shape
    big = float(max_radius + 2)
    dx_sq = np.full((h, w), big * big, dtype=np.float32)
    dx_sq[target_mask] = 0.0
    for d in range(1, max_radius + 1):
        d2 = np.float32(d * d)
        m_left = target_mask[:, :-d]
        dx_sq[:, d:][m_left] = np.minimum(dx_sq[:, d:][m_left], d2)
        m_right = target_mask[:, d:]
        dx_sq[:, :-d][m_right] = np.minimum(dx_sq[:, :-d][m_right], d2)

    best_sq = dx_sq.copy()
    for d in range(1, max_radius + 1):
        d2 = np.float32(d * d)
        cand = dx_sq[:-d, :] + d2
        np.minimum(best_sq[d:, :], cand, out=best_sq[d:, :])
        cand = dx_sq[d:, :] + d2
        np.minimum(best_sq[:-d, :], cand, out=best_sq[:-d, :])
    return np.sqrt(best_sq)


def morph_close_3x3(mask):
    """1-Pass binäres 3x3 Closing (schließt winzige 1–2 px Löcher & Spalten)."""
    p = np.pad(mask, 1, mode="constant", constant_values=False)
    dil = (
        p[:-2, :-2] | p[:-2, 1:-1] | p[:-2, 2:]
        | p[1:-1, :-2] | p[1:-1, 1:-1] | p[1:-1, 2:]
        | p[2:, :-2] | p[2:, 1:-1] | p[2:, 2:]
    )
    q = np.pad(dil, 1, mode="constant", constant_values=False)
    ero = (
        q[:-2, :-2] & q[:-2, 1:-1] & q[:-2, 2:]
        & q[1:-1, :-2] & q[1:-1, 1:-1] & q[1:-1, 2:]
        & q[2:, :-2] & q[2:, 1:-1] & q[2:, 2:]
    )
    return ero


def marching_squares_contours(field, level, valid_mask=None, scale_x=1.0, scale_y=1.0):
    """Vektorisiertes Marching Squares für ein 2D-Skalarfeld bei Schwellwert `level`."""
    a = field[:-1, :-1]
    b = field[:-1, 1:]
    c = field[1:, 1:]
    d = field[1:, :-1]

    code = (
        ((a >= level).astype(np.uint8) << 3)
        | ((b >= level).astype(np.uint8) << 2)
        | ((c >= level).astype(np.uint8) << 1)
        | (d >= level).astype(np.uint8)
    )
    if valid_mask is not None:
        vm = (
            valid_mask[:-1, :-1]
            & valid_mask[:-1, 1:]
            & valid_mask[1:, 1:]
            & valid_mask[1:, :-1]
        )
        code = np.where(vm, code, 0)

    lut = {
        1: ((3, 2),), 2: ((2, 1),), 3: ((3, 1),), 4: ((1, 0),),
        5: ((3, 0), (1, 2)), 6: ((2, 0),), 7: ((3, 0),), 8: ((0, 3),),
        9: ((0, 2),), 10: ((0, 1), (2, 3)), 11: ((0, 1),), 12: ((1, 3),),
        13: ((1, 2),), 14: ((2, 3),),
    }

    def interp(v0, v1):
        denom = v1 - v0
        if abs(denom) < 1e-6:
            return 0.5
        t = (level - v0) / denom
        return 0.0 if t < 0.0 else (1.0 if t > 1.0 else float(t))

    def qpt(x, y):
        return (int(round(x * 16.0)), int(round(y * 16.0)))

    adj = defaultdict(list)
    seg_count = 0
    for case_id, pairs in lut.items():
        rs, cs = np.nonzero(code == case_id)
        if len(rs) == 0:
            continue
        va, vb, vc, vd = a[rs, cs], b[rs, cs], c[rs, cs], d[rs, cs]
        for i in range(len(rs)):
            r = int(rs[i])
            col = int(cs[i])
            fva, fvb, fvc, fvd = float(va[i]), float(vb[i]), float(vc[i]), float(vd[i])

            def edge_pt(eid):
                if eid == 0:
                    return (col + interp(fva, fvb), float(r))
                if eid == 1:
                    return (float(col + 1), r + interp(fvb, fvc))
                if eid == 2:
                    return (col + interp(fvd, fvc), float(r + 1))
                return (float(col), r + interp(fva, fvd))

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

    used = set()
    lines = []

    def ekey(k0, k1):
        return (k0, k1) if k0 <= k1 else (k1, k0)

    def trace_from(start_k, first_nb):
        k_next, p0, p1 = first_nb
        used.add(ekey(start_k, k_next))
        pts = [p0, p1]
        cur_k = k_next
        while True:
            nxt = None
            for cand in adj.get(cur_k, ()):
                if ekey(cur_k, cand[0]) not in used:
                    nxt = cand
                    break
            if nxt is None:
                break
            k_n, _, p_n = nxt
            used.add(ekey(cur_k, k_n))
            pts.append(p_n)
            cur_k = k_n
        return pts

    for k, nbrs in list(adj.items()):
        if len(nbrs) == 1 and ekey(k, nbrs[0][0]) not in used:
            lines.append(trace_from(k, nbrs[0]))
    for k, nbrs in list(adj.items()):
        for nb in nbrs:
            if ekey(k, nb[0]) not in used:
                lines.append(trace_from(k, nb))

    return [[(p[0] * scale_x, p[1] * scale_y) for p in line] for line in lines]


# ---------------------------------------------------------------------------
# 1. coastline.geojson (Land + 5 Kupferstich-Wellen) & 2. lakes.geojson
# ---------------------------------------------------------------------------

def export_coastline_and_lakes():
    print("[1/7] Exportiere coastline.geojson (5 Wellen) & lakes.geojson ...", flush=True)
    t0 = time.perf_counter()
    wm = np.load(WATER_MASK_NPY, mmap_mode="r")

    step = 2
    wm_ds = np.asarray(wm[::step, ::step])

    # Landmassen mit 2-Pass-Chaikin => butterweiche Buchten & Kaps
    land_labels = (wm_ds == 0).astype(np.uint8)
    land_polys_map = trace_shared_label_polygons(
        land_labels,
        scale_x=float(step),
        scale_y=float(step),
        dp_tol_data=1.55,
        chaikin_passes=2,
        dp_post_tol=0.22,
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

    # 5 feine, abgestufte Kupferstich-Küstenwellen im Meer (4, 9, 15, 23, 33 px)
    land_mask = wm_ds == 0
    sea_mask = wm_ds == 1
    dist_f = bounded_euclidean_dist(land_mask, max_radius=20)

    # 2-Pass 3x3 Gaussian-Glättung für harmonische, wellenförmige Abstandsringe
    for _ in range(2):
        p = np.pad(dist_f, 1, mode="edge")
        dist_f = (
            p[:-2, :-2] + 2.0 * p[:-2, 1:-1] + p[:-2, 2:]
            + 2.0 * p[1:-1, :-2] + 4.0 * p[1:-1, 1:-1] + 2.0 * p[1:-1, 2:]
            + p[2:, :-2] + 2.0 * p[2:, 1:-1] + p[2:, 2:]
        ) * (1.0 / 16.0)

    wave_specs = [
        ("wave_1", 4.0 / step, 1.4, 0.25, 18.0),
        ("wave_2", 9.0 / step, 1.7, 0.28, 22.0),
        ("wave_3", 15.0 / step, 2.0, 0.30, 28.0),
        ("wave_4", 23.0 / step, 2.4, 0.32, 36.0),
        ("wave_5", 33.0 / step, 2.8, 0.35, 44.0),
    ]
    for wname, iso_lvl, dp_pre, dp_post, min_len in wave_specs:
        raw_lines = marching_squares_contours(
            dist_f,
            level=iso_lvl,
            valid_mask=sea_mask,
            scale_x=float(step),
            scale_y=float(step),
        )
        ml_coords = []
        for line in raw_lines:
            if len(line) < 4:
                continue
            length = sum(
                math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1])
                for i in range(len(line) - 1)
            )
            if length < min_len:
                continue
            is_closed = math.hypot(line[0][0] - line[-1][0], line[0][1] - line[-1][1]) < 1.5
            if is_closed:
                simp = smooth_closed_chaikin_pipeline(line, dp_pre, chaikin_passes=2, dp_post_tol=dp_post)
            else:
                simp = smooth_open_chaikin_pipeline(line, dp_pre, chaikin_passes=2, dp_post_tol=dp_post)
            if simp and len(simp) >= 2:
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

    # lakes.geojson (2-Pass-Chaikin)
    lakes_features = []
    water_labels = np.zeros_like(wm_ds, dtype=np.uint8)
    water_labels[wm_ds == 2] = 2
    water_labels[wm_ds == 3] = 3
    w_polys_map = trace_shared_label_polygons(
        water_labels,
        scale_x=float(step),
        scale_y=float(step),
        dp_tol_data=1.35,
        chaikin_passes=2,
        dp_post_tol=0.22,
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
# 3. rivers.geojson (organisch verjüngende Abschnitte width_tier 1..4 + Chaikin)
# ---------------------------------------------------------------------------

def _width_to_tier(w):
    if w >= 6:
        return 4
    if w >= 4:
        return 3
    if w >= 2:
        return 2
    return 1


def export_rivers():
    print("[2/7] Exportiere rivers.geojson (verjüngend width_tier 1..4, 2-Pass Chaikin) ...", flush=True)
    t0 = time.perf_counter()
    with open(RIVERS_JSON, encoding="utf-8") as f:
        data = json.load(f)
    rivers = data.get("rivers", [])

    features = []
    for r in rivers:
        raw_pts = r.get("points") or []
        if len(raw_pts) < 2:
            continue
        raw_ws = r.get("widths") or [1] * len(raw_pts)
        if len(raw_ws) < len(raw_pts):
            raw_ws = list(raw_ws) + [raw_ws[-1]] * (len(raw_pts) - len(raw_ws))

        # Aufeinanderfolgende Duplikate bereinigen (stärkere Breite behalten)
        pts = []
        ws = []
        for p, w in zip(raw_pts, raw_ws):
            fp = (float(p[0]), float(p[1]))
            iw = max(1, int(w))
            if pts and fp[0] == pts[-1][0] and fp[1] == pts[-1][1]:
                if iw > ws[-1]:
                    ws[-1] = iw
            else:
                pts.append(fp)
                ws.append(iw)
        if len(pts) < 2:
            continue

        # Pro Segment (i -> i+1) Breite bestimmen & an Tier-Wechseln DP verankern
        seg_tiers = [_width_to_tier(ws[i]) for i in range(len(pts) - 1)]
        seg_ws = [ws[i] for i in range(len(pts) - 1)]
        must_keep = set()
        for i in range(1, len(seg_tiers)):
            if seg_tiers[i] != seg_tiers[i - 1]:
                must_keep.add(i)

        # Iteratives DP über den gesamten Fluss (Übergangspunkte bleiben fixiert!)
        n = len(pts)
        arr = np.asarray(pts, dtype=np.float64)
        keep = np.zeros(n, dtype=bool)
        keep[0] = True
        keep[n - 1] = True
        for idx in must_keep:
            keep[idx] = True
        anchors = sorted(np.flatnonzero(keep).tolist())
        tol_sq = 0.90 * 0.90
        stack = [(anchors[i], anchors[i + 1]) for i in range(len(anchors) - 1)]
        while stack:
            i0, i1 = stack.pop()
            if i1 <= i0 + 1:
                continue
            p0, p1 = arr[i0], arr[i1]
            vec = p1 - p0
            sl2 = vec[0] * vec[0] + vec[1] * vec[1]
            sub = arr[i0 + 1 : i1] - p0
            if sl2 <= 1e-18:
                d2 = sub[:, 0] * sub[:, 0] + sub[:, 1] * sub[:, 1]
            else:
                t = np.clip((sub[:, 0] * vec[0] + sub[:, 1] * vec[1]) / sl2, 0.0, 1.0)
                dx = sub[:, 0] - t * vec[0]
                dy = sub[:, 1] - t * vec[1]
                d2 = dx * dx + dy * dy
            rel = int(np.argmax(d2))
            if d2[rel] > tol_sq:
                idx = i0 + 1 + rel
                keep[idx] = True
                stack.append((i0, idx))
                stack.append((idx, i1))

        kept_idx = np.flatnonzero(keep).tolist()
        s_pts = [pts[i] for i in kept_idx]
        s_seg_tiers = [seg_tiers[kept_idx[i]] for i in range(len(kept_idx) - 1)]
        s_seg_ws = [max(seg_ws[kept_idx[i] : kept_idx[i + 1]]) for i in range(len(kept_idx) - 1)]

        # 2-Pass-Chaikin über den GESAMTEN Fluss (C1-stetig über jeden Breitenwechsel!)
        cur_pts = s_pts
        cur_tiers = s_seg_tiers
        cur_ws = s_seg_ws
        for _ in range(2):
            if len(cur_pts) <= 2:
                break
            nxt_pts = [cur_pts[0]]
            nxt_tiers = []
            nxt_ws = []
            m = len(cur_pts) - 1
            for i in range(m):
                x0, y0 = cur_pts[i]
                x1, y1 = cur_pts[i + 1]
                q = (0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1)
                r_pt = (0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1)
                t_cur = cur_tiers[i]
                w_cur = cur_ws[i]
                # Segment (prev -> q) gehört zum linken Segment-Wechsel / aktuellen Tier
                nxt_pts.append(q)
                nxt_tiers.append(t_cur)
                nxt_ws.append(w_cur)
                # Mittleres Segment (q -> r_pt)
                nxt_pts.append(r_pt)
                nxt_tiers.append(t_cur)
                nxt_ws.append(w_cur)
            nxt_pts.append(cur_pts[-1])
            nxt_tiers.append(cur_tiers[-1])
            nxt_ws.append(cur_ws[-1])
            cur_pts = nxt_pts
            cur_tiers = nxt_tiers
            cur_ws = nxt_ws

        # Nahtlos in zusammenhängende Abschnitte pro width_tier zerlegen (gemeinsamer Übergabepunkt!)
        if not cur_tiers:
            continue
        ch_start = 0
        ch_tier = cur_tiers[0]
        ch_max_w = cur_ws[0]
        for i in range(1, len(cur_tiers)):
            if cur_tiers[i] != ch_tier:
                chunk_pts = cur_pts[ch_start : i + 1]
                if len(chunk_pts) > 3:
                    chunk_pts = douglas_peucker(chunk_pts, 0.16)
                coords = line_to_lnglat(chunk_pts)
                if len(coords) >= 2:
                    features.append({
                        "type": "Feature",
                        "properties": {"width_tier": int(ch_tier), "max_width": int(ch_max_w)},
                        "geometry": {"type": "LineString", "coordinates": coords},
                    })
                ch_start = i
                ch_tier = cur_tiers[i]
                ch_max_w = cur_ws[i]
            elif cur_ws[i] > ch_max_w:
                ch_max_w = cur_ws[i]
        # Letzter Abschnitt
        chunk_pts = cur_pts[ch_start : len(cur_pts)]
        if len(chunk_pts) > 3:
            chunk_pts = douglas_peucker(chunk_pts, 0.16)
        coords = line_to_lnglat(chunk_pts)
        if len(coords) >= 2:
            features.append({
                "type": "Feature",
                "properties": {"width_tier": int(ch_tier), "max_width": int(ch_max_w)},
                "geometry": {"type": "LineString", "coordinates": coords},
            })

    write_geojson("rivers.geojson", features)
    print(f"    (rivers in {time.perf_counter() - t0:.2f} s)", flush=True)


# ---------------------------------------------------------------------------
# 4. roads.geojson (Centripetal Catmull-Rom)
# ---------------------------------------------------------------------------

def export_roads():
    print("[3/7] Exportiere roads.geojson (Centripetal Catmull-Rom) ...", flush=True)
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
        smooth_pts = centripetal_catmull_rom_chain(pts, subdivisions=9, alpha=0.5)
        smooth_pts = douglas_peucker(smooth_pts, 0.14)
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

    # Kanonische Tolkien-Straßen & Pfade (ergänzend zu roads.json, ohne diese zu ändern)
    canonical_roads = [
        # Auenland- & Eriador-Wege
        {
            "name": "Auenland-Südstraße (Hobbingen – Tuckbühl – Sarn-Furt)",
            "kind": "neben",
            "min_zoom_k": 1.3,
            "pts": [[2986, 1031], [2998, 1054], [3010, 1085], [3018, 1138], [3025, 1196]],
        },
        {
            "name": "Bockland-Weg & Alter Wald (Hobbingen – Bockenburg-Fähre – Alter Wald – Hügelgräber – Bree)",
            "kind": "path",
            "min_zoom_k": 1.1,
            "pts": [[2986, 1031], [3012, 1048], [3046, 1068], [3076, 1074], [3106, 1068], [3148, 1072], [3182, 1062], [3205, 1053]],
        },
        {
            "name": "Mückenwasser-Pfad (Bree – Wetterspitze)",
            "kind": "path",
            "min_zoom_k": 1.2,
            "pts": [[3205, 1053], [3236, 1036], [3274, 1028], [3306, 1036], [3330, 1050]],
        },
        # Gebirgspässe & Nebelgebirge
        {
            "name": "Hoher Pass (Bruchtal – Goblinkönig – Alte Furt – Düsterwald)",
            "kind": "path",
            "min_zoom_k": 1.1,
            "pts": [[3649, 1064], [3698, 1056], [3756, 1054], [3826, 1066], [3890, 1080], [3928, 1085]],
        },
        {
            "name": "Hulsten- & Rothornpass-Pfad (Bruchtal – Hulsten – Caradhras – Moria-Westtor)",
            "kind": "path",
            "min_zoom_k": 1.1,
            "pts": [[3649, 1064], [3626, 1126], [3612, 1192], [3628, 1236], [3659, 1258], [3636, 1284], [3626, 1310]],
        },
        {
            "name": "Schattenbach-Stieg (Moria-Osttor – Silberlauf – Caras Galadhon)",
            "kind": "path",
            "min_zoom_k": 1.1,
            "pts": [[3698, 1302], [3732, 1314], [3772, 1326], [3822, 1341]],
        },
        # Rohan, Gondor & Mordor
        {
            "name": "Westfold-Straße (Furten des Isen – Helms Klamm – Edoras)",
            "kind": "neben",
            "min_zoom_k": 0.9,
            "pts": [[3548, 1618], [3569, 1651], [3616, 1676], [3681, 1703]],
        },
        {
            "name": "Weg nach Dunharg & Pfade der Toten (Edoras – Dunharg – Dwimorberg – Erech)",
            "kind": "path",
            "min_zoom_k": 1.1,
            "pts": [[3681, 1703], [3677, 1734], [3672, 1764], [3664, 1794]],
        },
        {
            "name": "Saurons Straße zum Schicksalsberg (Isenmund – Gorgoroth – Schicksalsberg – Barad-dûr)",
            "kind": "neben",
            "min_zoom_k": 1.2,
            "pts": [[4240, 1748], [4268, 1784], [4309, 1822], [4332, 1812], [4342, 1801]],
        },
        {
            "name": "Morgai-Pfad (Cirith Ungol – Isenmund)",
            "kind": "path",
            "min_zoom_k": 1.4,
            "pts": [[4234, 1849], [4244, 1812], [4246, 1776], [4240, 1748]],
        },
    ]
    for cr in canonical_roads:
        smooth_pts = centripetal_catmull_rom_chain(cr["pts"], subdivisions=9, alpha=0.5)
        smooth_pts = douglas_peucker(smooth_pts, 0.14)
        coords = line_to_lnglat(smooth_pts)
        if len(coords) >= 2:
            features.append({
                "type": "Feature",
                "properties": {
                    "name": cr["name"],
                    "kind": cr["kind"],
                    "min_zoom_k": float(cr["min_zoom_k"]),
                },
                "geometry": {"type": "LineString", "coordinates": coords},
            })

    with open(MIKRO_JSON, encoding="utf-8") as f:
        mikro = json.load(f)

    for json_key, kind in (("dotted_paths", "path"), ("dashed_lines", "dashed"), ("fort_walls", "fort_wall")):
        for item in mikro.get(json_key, []):
            pts = item.get("pts") or []
            if len(pts) < 2:
                continue
            if len(pts) >= 3:
                smooth_pts = centripetal_catmull_rom_chain(pts, subdivisions=8, alpha=0.5)
                smooth_pts = douglas_peucker(smooth_pts, 0.12)
            else:
                smooth_pts = [(float(p[0]), float(p[1])) for p in pts]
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
# 5. realms.geojson, duchies.geojson, counties.geojson (2-Pass-Chaikin Shared-Arcs)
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
    print("[4/7] Exportiere realms, duchies, counties (2-Pass Chaikin Shared-Arcs) ...", flush=True)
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

    # Alle 3 Stufen auf identischem 2x-Raster (4096x2816) mit 2-Pass-Chaikin Shared-Arcs
    tier_configs = [
        ("realm", "realms.geojson", 2, 2.3, 0.25, 32.0),
        ("duchy", "duchies.geojson", 2, 2.0, 0.25, 20.0),
        ("county", "counties.geojson", 2, 1.85, 0.26, 10.0),
    ]

    for tier, filename, step, dp_pre, dp_post, min_outer_area in tier_configs:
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
                    rk, dk, reg_k = "e_mordor", "d_gorgoroth", "k_gorgoroth"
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
                tkey = rk if tier == "realm" else (dk if tier == "duchy" else ck)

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

        prov_ds = np.asarray(prov_full[::step, ::step])
        if prov_ds.max() >= max_pid:
            prov_ds = np.where(prov_ds < max_pid, prov_ds, 0)
        labels = lut[prov_ds]

        polys_map = trace_shared_label_polygons(
            labels,
            scale_x=float(step),
            scale_y=float(step),
            dp_tol_data=dp_pre,
            chaikin_passes=2,
            dp_post_tol=dp_post,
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
        print(f"    ({tier} step={step} dp_pre={dp_pre} dp_post={dp_post} in {time.perf_counter() - t_tier:.2f} s)", flush=True)

    print(f"    (alle Admin-Tiers gesamt in {time.perf_counter() - t0:.2f} s)", flush=True)


# ---------------------------------------------------------------------------
# 6. NEU: war_borders.geojson (fließende Ringkrieg-Außengrenzen, alle 15 Phasen)
# ---------------------------------------------------------------------------

def _load_war_timeline():
    if os.path.isfile(WORLD_DATA_JSON):
        with open(WORLD_DATA_JSON, encoding="utf-8") as f:
            wd = json.load(f)
        wt = wd.get("war_timeline")
        if wt and wt.get("phases"):
            return wt
    # Fallback: direkt aus export_world_data.py bauen
    from export_world_data import build_war_timeline  # noqa: E402
    return build_war_timeline()


def _extract_nonsea_faction_arcs(fac_grid, sea_mask, scale_x, scale_y, dp_pre=2.0, chaikin_passes=2, dp_post=0.28, min_len_px=12.0):
    """
    Extrahiert für jedes Label `fid > 0` in `fac_grid` NUR die Land-Außengrenzen
    (ohne offene Meeresküste sea_mask==True), teilt an Junctions, glättet jeden
    gemeinsamen Bogen exakt EINMAL (DP -> 2-Pass-Chaikin -> Post-DP) und liefert
    dict[fid -> list[polyline_pts]].
    """
    padded = np.pad(fac_grid, 1, mode="constant", constant_values=0)
    sea_pad = np.pad(sea_mask, 1, mode="constant", constant_values=True)
    mid = padded[1:-1, 1:-1]
    nz = mid != 0

    lbl_l, sx_l, sy_l, ex_l, ey_l = [], [], [], [], []

    def add_dir(o_arr, s_arr, dsx, dsy, dex, dey):
        m = nz & (mid != o_arr) & (~s_arr)
        r, c = np.nonzero(m)
        if len(r) == 0:
            return
        lbl_l.append(mid[r, c])
        sx_l.append(c + dsx)
        sy_l.append(r + dsy)
        ex_l.append(c + dex)
        ey_l.append(r + dey)

    add_dir(padded[1:-1, :-2], sea_pad[1:-1, :-2], 0, 0, 0, 1)
    add_dir(padded[2:, 1:-1], sea_pad[2:, 1:-1], 0, 1, 1, 1)
    add_dir(padded[1:-1, 2:], sea_pad[1:-1, 2:], 1, 1, 1, 0)
    add_dir(padded[:-2, 1:-1], sea_pad[:-2, 1:-1], 1, 0, 0, 0)

    if not lbl_l:
        return {}

    lbl_arr = np.concatenate(lbl_l)
    sx_arr = np.concatenate(sx_l).astype(np.int32)
    sy_arr = np.concatenate(sy_l).astype(np.int32)
    ex_arr = np.concatenate(ex_l).astype(np.int32)
    ey_arr = np.concatenate(ey_l).astype(np.int32)

    order = np.argsort(lbl_arr, kind="mergesort")
    lbl_s, sx_s, sy_s, ex_s, ey_s = lbl_arr[order], sx_arr[order], sy_arr[order], ex_arr[order], ey_arr[order]
    unique_fids, start_idx, counts = np.unique(lbl_s, return_index=True, return_counts=True)

    # Junctions im gesamten Fraktions-Grid (damit gemeinsame Grenzenden exakt zusammenlaufen!)
    junc_mask = _build_junction_mask(fac_grid)
    arc_cache = {}

    def _conv(ix, iy):
        return (ix * scale_x, iy * scale_y)

    def _smooth_arc(gpts):
        if len(gpts) <= 2:
            return [_conv(p[0], p[1]) for p in gpts]
        if gpts[0] <= gpts[-1]:
            key = tuple(gpts)
            rev = False
        else:
            key = tuple(reversed(gpts))
            rev = True
        cached = arc_cache.get(key)
        if cached is None:
            pts_f = [_conv(p[0], p[1]) for p in key]
            cached = smooth_open_chaikin_pipeline(pts_f, dp_pre, chaikin_passes=chaikin_passes, dp_post_tol=dp_post)
            arc_cache[key] = cached
        return list(reversed(cached)) if rev else list(cached)

    out = {}
    for li in range(len(unique_fids)):
        fid = int(unique_fids[li])
        s0 = int(start_idx[li])
        s1 = s0 + int(counts[li])
        sxs = sx_s[s0:s1].tolist()
        sys_ = sy_s[s0:s1].tolist()
        exs = ex_s[s0:s1].tolist()
        eys = ey_s[s0:s1].tolist()

        # Gerichtete Halbkanten zu Ketten verbinden (Stop an Knoten mit Grad != 2 oder Junction)
        adj_out = defaultdict(list)
        in_deg = defaultdict(int)
        for k in range(len(sxs)):
            u = (sxs[k], sys_[k])
            v = (exs[k], eys[k])
            adj_out[u].append(v)
            in_deg[v] += 1

        def is_break(node):
            if junc_mask[node[1], node[0]]:
                return True
            if len(adj_out.get(node, ())) != 1 or in_deg.get(node, 0) != 1:
                return True
            return False

        arcs = []
        # 1. Offene Ketten ausgehend von Break-Knoten
        for u in list(adj_out.keys()):
            if not is_break(u):
                continue
            while adj_out.get(u):
                v = adj_out[u].pop()
                chain = [u, v]
                cur = v
                while not is_break(cur):
                    cands = adj_out.get(cur)
                    if not cands:
                        break
                    nxt = cands.pop()
                    chain.append(nxt)
                    cur = nxt
                arcs.append((False, chain))

        # 2. Verbleibende geschlossene Schleifen
        for u in list(adj_out.keys()):
            while adj_out.get(u):
                v = adj_out[u].pop()
                chain = [u, v]
                cur = v
                while cur != u:
                    cands = adj_out.get(cur)
                    if not cands:
                        break
                    nxt = cands.pop()
                    chain.append(nxt)
                    cur = nxt
                arcs.append((cur == u, chain))

        lines = []
        for is_loop, gpts in arcs:
            if len(gpts) < 2:
                continue
            if is_loop and len(gpts) >= 4:
                pts_f = [_conv(p[0], p[1]) for p in gpts]
                length = sum(
                    math.hypot(pts_f[i + 1][0] - pts_f[i][0], pts_f[i + 1][1] - pts_f[i][1])
                    for i in range(len(pts_f) - 1)
                )
                if length < min_len_px:
                    continue
                sm = smooth_closed_chaikin_pipeline(pts_f, dp_pre, chaikin_passes=chaikin_passes, dp_post_tol=dp_post)
                if sm and len(sm) >= 4:
                    lines.append(sm)
            else:
                sm = _smooth_arc(gpts)
                length = sum(
                    math.hypot(sm[i + 1][0] - sm[i][0], sm[i + 1][1] - sm[i][1])
                    for i in range(len(sm) - 1)
                )
                if length >= min_len_px and len(sm) >= 2:
                    lines.append(sm)
        if lines:
            out[fid] = lines
    return out


def export_war_borders(tree, grenzen):
    print("[5/7] Exportiere war_borders.geojson (15 Ringkrieg-Phasen, 2-Pass Chaikin) ...", flush=True)
    t0 = time.perf_counter()

    wt = _load_war_timeline()
    phases = wt.get("phases", [])
    provs = tree["provinces"]
    max_pid = max(int(k) for k in provs.keys()) + 2

    mordor_inner_impass = set(grenzen.get("mordor_inner_impass_pids", ()))
    rohan_inner_impass = set(grenzen.get("rohan_inner_impass_pids", ()))
    gondor_inner_impass = set(grenzen.get("gondor_inner_impass_pids", ()))

    # Mapping pid -> County-Key (inkl. innerer Gebirgs-Pids für lochlose Fraktionen)
    pid_to_ckey = {}
    for pid_str, p in provs.items():
        pid = int(pid_str)
        kind = p.get("kind")
        if kind in ("sea", "lake", "river"):
            continue
        if kind == "impassable":
            if pid in mordor_inner_impass:
                pid_to_ckey[pid] = "c_gorgoroth"
            elif pid in rohan_inner_impass:
                pid_to_ckey[pid] = "__rohan_impass__"
            elif pid in gondor_inner_impass:
                pid_to_ckey[pid] = "__gondor_impass__"
            continue
        ck = p.get("c") or p.get("b") or p.get("d")
        if ck:
            pid_to_ckey[pid] = ck

    step = 2
    prov_full = np.load(PROVINCES_NPY, mmap_mode="r")
    prov_ds = np.asarray(prov_full[::step, ::step])
    if prov_ds.max() >= max_pid:
        prov_ds = np.where(prov_ds < max_pid, prov_ds, 0)

    wm_full = np.load(WATER_MASK_NPY, mmap_mode="r")
    wm_ds = np.asarray(wm_full[::step, ::step])
    sea_mask = wm_ds == 1

    # Schneller Look-Up für aktive Pixel-Bounding-Box (beschleunigt alle 15 Phasen massiv!)
    features = []
    # Cache für identische Fraktions-Geometrien über mehrere Phasen? Nein, pro (phase_idx, faction) 1 Feature wie vertraglich gefordert.
    for phase_idx, phase in enumerate(phases):
        day = float(phase.get("day", 0.0))
        cf = phase.get("county_factions", {})
        if not cf:
            continue

        present_factions = sorted(set(cf.values()))
        fac_to_id = {name: i + 1 for i, name in enumerate(present_factions)}
        id_to_fac = {i + 1: name for i, name in enumerate(present_factions)}

        lut = np.zeros(max_pid, dtype=np.uint8)
        gondor_target = "reunited" if "reunited" in fac_to_id and "gondor" not in fac_to_id else "gondor"
        for pid, ck in pid_to_ckey.items():
            if ck == "__rohan_impass__":
                fname = "rohan"
            elif ck == "__gondor_impass__":
                fname = gondor_target
            else:
                fname = cf.get(ck)
            if fname and fname in fac_to_id:
                lut[pid] = fac_to_id[fname]

        fac_grid = lut[prov_ds]

        # 1-Pass Morphologisches Closing pro Fraktion auf neutralen/unpassierbaren Landpixeln
        closed_grid = fac_grid.copy()
        empty_land = (fac_grid == 0) & (~sea_mask)
        for fid in range(1, len(present_factions) + 1):
            m = fac_grid == fid
            rs = np.flatnonzero(np.any(m, axis=1))
            if len(rs) == 0:
                continue
            cs = np.flatnonzero(np.any(m, axis=0))
            r0, r1 = max(0, int(rs[0]) - 2), min(m.shape[0], int(rs[-1]) + 3)
            c0, c1 = max(0, int(cs[0]) - 2), min(m.shape[1], int(cs[-1]) + 3)
            sub_cl = morph_close_3x3(m[r0:r1, c0:c1])
            fill_mask = sub_cl & empty_land[r0:r1, c0:c1]
            closed_grid[r0:r1, c0:c1][fill_mask] = fid

        arcs_by_fid = _extract_nonsea_faction_arcs(
            closed_grid,
            sea_mask=sea_mask,
            scale_x=float(step),
            scale_y=float(step),
            dp_pre=2.5,
            chaikin_passes=2,
            dp_post=0.60,
            min_len_px=16.0,
        )

        for fid in sorted(arcs_by_fid.keys()):
            fname = id_to_fac[fid]
            ml_coords = []
            for line in arcs_by_fid[fid]:
                coords = line_to_lnglat(line)
                if len(coords) >= 2:
                    ml_coords.append(coords)
            if ml_coords:
                features.append({
                    "type": "Feature",
                    "properties": {
                        "phase_idx": int(phase_idx),
                        "day": day,
                        "faction": fname,
                    },
                    "geometry": {
                        "type": "MultiLineString",
                        "coordinates": ml_coords,
                    },
                })

    write_geojson("war_borders.geojson", features)
    print(f"    (war_borders in {time.perf_counter() - t0:.2f} s)", flush=True)


# ---------------------------------------------------------------------------
# 7. moria_halls.geojson (1-Pass-Chaikin Hallen + Centripetal Catmull-Rom Gänge)
# ---------------------------------------------------------------------------

def export_moria_halls(tree, rnames):
    print("[6/7] Exportiere moria_halls.geojson (1-Pass Chaikin) ...", flush=True)
    t0 = time.perf_counter()
    provs = tree["provinces"]
    titles = tree["titles"]
    custom_titles = rnames.get("titles", {})
    special_provs = rnames.get("special_provinces", {})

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

    x0, y0, x1, y1 = 3580, 1130, 3830, 1380
    prov_full = np.load(PROVINCES_NPY, mmap_mode="r")
    crop = np.asarray(prov_full[y0:y1, x0:x1])
    crop = np.where(crop < max_pid, crop, 0)
    labels = lut[crop]

    polys_map = trace_shared_label_polygons(
        labels,
        scale_x=1.0,
        scale_y=1.0,
        dp_tol_data=0.85,
        chaikin_passes=1,
        dp_post_tol=0.14,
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

    passages = [
        {
            "de": "Hauptgang (Westtor – Brücke – Osttor)",
            "en": "Main Gallery (West-gate – Bridge – East-gate)",
            "prio": 1, "min_zoom_k": 3.0,
            "pts": [[3626.0, 1309.5], [3628.3, 1309.5], [3648.2, 1310.0], [3664.0, 1305.5], [3673.8, 1301.0], [3678.0, 1300.0], [3696.0, 1301.5], [3697.5, 1301.5]],
        },
        {
            "de": "Zugang zur Kammer von Mazarbul",
            "en": "Passage to Chamber of Mazarbul",
            "prio": 1, "min_zoom_k": 3.0,
            "pts": [[3673.8, 1301.0], [3671.0, 1294.0], [3668.6, 1287.6]],
        },
        {
            "de": "Gang zu Durins Halle",
            "en": "Gallery to Durin's Hall",
            "prio": 1, "min_zoom_k": 3.2,
            "pts": [[3648.2, 1310.0], [3660.0, 1319.0], [3674.5, 1325.3], [3686.0, 1315.0], [3696.0, 1301.5]],
        },
        {
            "de": "Schächte der Großen Minen",
            "en": "Shafts of the Great Mines",
            "prio": 2, "min_zoom_k": 4.2,
            "pts": [[3648.2, 1310.0], [3645.0, 1292.0], [3642.4, 1276.2]],
        },
        {
            "de": "Endlose Treppe",
            "en": "Endless Stair",
            "prio": 2, "min_zoom_k": 4.2,
            "pts": [[3659.9, 1307.5], [3655.0, 1286.0], [3651.0, 1264.0], [3648.0, 1244.0]],
        },
        {
            "de": "Durins Weg",
            "en": "Durin's Way",
            "prio": 2, "min_zoom_k": 4.2,
            "pts": [[3697.5, 1301.5], [3712.0, 1282.0], [3725.9, 1257.0], [3745.9, 1256.5]],
        },
    ]
    for p in passages:
        spts = centripetal_catmull_rom_chain(p["pts"], subdivisions=8, alpha=0.5)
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

    features.append({
        "type": "Feature",
        "properties": {
            "kind": "bridge",
            "name_de": "Brücke von Khazad-dûm",
            "name_en": "Bridge of Khazad-dûm",
            "prio": 1, "min_zoom_k": 3.0,
        },
        "geometry": {
            "type": "LineString",
            "coordinates": line_to_lnglat([(3674.2, 1300.5), (3678.0, 1300.0), (3681.8, 1299.5)]),
        },
    })

    for gde, gen, gx, gy in (
        ("Moria-Westtor", "West-gate of Moria", 3626.0, 1309.5),
        ("Moria-Osttor", "East-gate of Moria", 3697.5, 1301.5),
    ):
        features.append({
            "type": "Feature",
            "properties": {
                "kind": "gate",
                "name_de": gde,
                "name_en": gen,
                "prio": 1, "min_zoom_k": 3.0,
            },
            "geometry": {"type": "Point", "coordinates": xy_to_lnglat(gx, gy)},
        })

    write_geojson("moria_halls.geojson", features)
    print(f"    (moria_halls in {time.perf_counter() - t0:.2f} s)", flush=True)


# ---------------------------------------------------------------------------
# Verifikation & Main
# ---------------------------------------------------------------------------

def verify_outputs():
    print("[7/7] Prüfe GeoJSON-Integrität, Winding & Koordinatenbereiche ...", flush=True)
    expected = [
        ("coastline.geojson", 3.5),
        ("lakes.geojson", 2.0),
        ("rivers.geojson", 3.5),
        ("roads.geojson", 1.0),
        ("realms.geojson", 1.5),
        ("duchies.geojson", 2.5),
        ("counties.geojson", 6.0),
        ("war_borders.geojson", 1.5),
        ("moria_halls.geojson", 1.0),
    ]

    def signed_area_ll(ring):
        s = 0.0
        for i in range(len(ring) - 1):
            s += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
        return 0.5 * s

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
        bad_wind = 0
        ids = set()
        for feat in feats:
            if "id" in feat:
                if feat["id"] in ids:
                    all_ok = False
                ids.add(feat["id"])
            g = feat["geometry"]
            gt = g["type"]
            polys = [g["coordinates"]] if gt == "Polygon" else (g["coordinates"] if gt == "MultiPolygon" else [])
            for poly in polys:
                if len(poly[0]) < 4 or poly[0][0] != poly[0][-1]:
                    bad_rings += 1
                elif signed_area_ll(poly[0]) <= 0:
                    bad_wind += 1
                for h in poly[1:]:
                    if len(h) < 4 or h[0] != h[-1]:
                        bad_rings += 1
                    elif signed_area_ll(h) >= 0:
                        bad_wind += 1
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
        status = "OK" if (in_bounds and bad_rings == 0 and bad_wind == 0 and under_size) else "WARN"
        if not in_bounds or bad_rings > 0 or bad_wind > 0:
            all_ok = False
        print(
            f"  [{status:4s}] {fname:20s} | n={len(feats):5d} | {size_mb:5.2f}/{max_mb:.1f} MB "
            f"| lng=[{min_lng:.2f},{max_lng:.2f}] lat=[{min_lat:.2f},{max_lat:.2f}] | bad_rings={bad_rings} bad_wind={bad_wind}"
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
    export_war_borders(tree, grenzen)
    export_moria_halls(tree, rnames)
    verify_outputs()
    print(f"[export_vectors] Fertig in {time.perf_counter() - t_all:.2f} s.", flush=True)


if __name__ == "__main__":
    main()
