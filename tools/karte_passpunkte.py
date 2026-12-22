#!/usr/bin/env python3
"""
Schritt 5: Passpunkte, Affin- & Thin-Plate-Spline-Umrechnung (Wikimedia -> eigene Karte)
und Nachführung der Routen entlang der echten Flüsse und Straßen.

Erzeugt locations_eigene_karte.json im Repo (nur eigene normierte Koordinaten
und Passpunkte, keine Mod-Daten).
"""

import json
import math
import os
import sys
import numpy as np

REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if REPO_DIR not in sys.path:
    sys.path.insert(0, REPO_DIR)

import data as base_data  # noqa: E402
from map_config import IMPORT_DIR  # noqa: E402

OUT_JSON = os.path.join(REPO_DIR, "locations_eigene_karte.json")
ROADS_JSON = os.path.join(REPO_DIR, "assets", "karte_stil", "roads.json")

W_DATA = 8192.0
H_DATA = 5632.0

# 20 eindeutige Passpunkte (Name -> [x_px, y_px] in 8192x5632-Datenkoordinaten),
# ermittelt aus Provinz-Schwerpunkten (region_tree.json) und Objektdaten (objects.json).
PASSPUNKTE_PX = {
    "Grey Havens":  (2726.0, 1025.0),   # d_mithlond
    "Hobbiton":     (2986.1, 1030.8),   # b_hobbiton
    "Bree":         (3205.2, 1052.8),   # b_bree
    "Weathertop":   (3330.0, 1050.0),   # b_amon_sul
    "Rivendell":    (3648.7, 1063.7),   # b_imladris
    "Caradhras":    (3659.0, 1258.0),   # c_caradhras_pass
    "Khazad-dum":   (3697.5, 1301.5),   # Osttor / Brücke von Khazad-dûm (c_east_hall)
    "Lothlorien":   (3822.0, 1340.6),   # b_caras_galadhon
    "Argonath":     (4046.0, 1609.2),   # wonder_argonath_elendil/isildur
    "Amon Hen":     (4018.0, 1649.0),   # b_amon_hen / Parth Galen am Westufer Nen Hithoel
    "Isengard":     (3528.9, 1534.3),   # b_orthanc
    "Helm's Deep":  (3569.0, 1650.7),   # wonder_rohan_helms_deep
    "Edoras":       (3680.8, 1703.2),   # b_edoras
    "Dunharrow":    (3677.0, 1734.0),   # b_dunharrow
    "Erech":        (3664.3, 1794.1),   # Wonder Stone of Erech
    "Pelargir":     (4027.0, 2057.0),   # b_pelargir
    "Minas Tirith": (4106.1, 1882.9),   # b_minas_tirith
    "Black Gate":   (4215.6, 1710.1),   # Black Gate 01
    "Mount Doom":   (4309.0, 1822.0),   # b_orodruin
    "Barad-dur":    (4342.2, 1801.4),   # b_barad_dur
}

# Alle 28 Orte aus data.py mit exakten Koordinaten in 8192x5632
EXACT_LOCATIONS_PX = dict(PASSPUNKTE_PX)
EXACT_LOCATIONS_PX.update({
    # Der Passpunkt oben (Mod-Lage) bleibt für die Kalibrierung. Gezeigt wird der Turm rund
    # 35 Meilen östlich des Schicksalsbergs, am Ende eines Ausläufers der Ered Lithui.
    "Barad-dur":    (4380.0, 1802.0),
    "Moria":        (3626.0, 1309.5),   # Westtor (Türen Durins, c_west_hall)
    "Emyn Muil":    (4080.2, 1598.7),   # emynmuil1 (östlich Nen Hithoel)
    "Dead Marshes": (4187.0, 1600.0),   # b_dead_marshes
    "Ithilien":     (4158.0, 1770.0),   # Henneth Annûn (nahe Ithilien-Straße)
    "Cormallen":    (4130.6, 1780.4),   # b_cormallen (am Anduin)
    "Minas Morgul": (4205.0, 1854.0),   # b_minas_ithil (Morgul-Straße)
    "Cirith Ungol": (4234.0, 1849.0),   # b_cirith_ungol
    "Fangorn":      (3628.0, 1528.0),   # Fangorn-Ostrand / Baumbart
})


# --------------------------------------------------------------------------- Affin & Thin-Plate-Spline
def fit_affine(src, dst):
    """Kleinste-Quadrate-Affintransformation src (N,2) -> dst (N,2)."""
    A = np.column_stack([src, np.ones(len(src))])
    coef, _, _, _ = np.linalg.lstsq(A, dst, rcond=None)
    return coef  # (3, 2)


def eval_affine(coef, pts):
    A = np.column_stack([pts, np.ones(len(pts))])
    return A @ coef


def _tps_u(r2):
    out = np.zeros_like(r2)
    m = r2 > 1e-18
    out[m] = 0.5 * r2[m] * np.log(r2[m])
    return out


def fit_tps(src, dst, reg=1e-5):
    """Thin-Plate-Spline mit sanfter Regularisierung (reg)."""
    n = len(src)
    dx = src[:, 0:1] - src[:, 0:1].T
    dy = src[:, 1:2] - src[:, 1:2].T
    K = _tps_u(dx * dx + dy * dy) + np.eye(n) * reg
    P = np.column_stack([np.ones(n), src])
    L = np.zeros((n + 3, n + 3), dtype=np.float64)
    L[:n, :n] = K
    L[:n, n:] = P
    L[n:, :n] = P.T
    Y = np.vstack([dst, np.zeros((3, 2), dtype=np.float64)])
    w = np.linalg.solve(L, Y)
    return src.copy(), w


def eval_tps(model, pts):
    ctrl, w = model
    n = len(ctrl)
    dx = pts[:, 0:1] - ctrl[:, 0:1].T
    dy = pts[:, 1:2] - ctrl[:, 1:2].T
    U = _tps_u(dx * dx + dy * dy)
    P = np.column_stack([np.ones(len(pts)), pts])
    return U @ w[:n] + P @ w[n:]


# --------------------------------------------------------------------------- Fluss- & Straßen-Nachführung
def _trace_river_centerline(water_mask, start_xy, end_xy, bbox, step_px=13.0):
    """Findet per Dijkstra die exakte Fluss-Mittellinie innerhalb water_mask in (2, 3)."""
    import heapq
    x0, y0, x1, y1 = bbox
    sub = ((water_mask[y0:y1, x0:x1] == 2) | (water_mask[y0:y1, x0:x1] == 3))
    h, w = sub.shape

    # Einfache Ufer-Distanz innerhalb des Flusses (bevorzugt Flussmitte!)
    dist_bank = np.zeros((h, w), dtype=np.float32)
    cur = sub.copy()
    for d in range(1, 14):
        if not np.any(cur):
            break
        dist_bank[cur] = float(d)
        nxt = cur.copy()
        nxt[1:, :] &= cur[:-1, :]
        nxt[:-1, :] &= cur[1:, :]
        nxt[:, 1:] &= cur[:, :-1]
        nxt[:, :-1] &= cur[:, 1:]
        nxt[0, :] = False; nxt[-1, :] = False; nxt[:, 0] = False; nxt[:, -1] = False
        cur = nxt

    def nearest_water(pt):
        px, py = int(round(pt[0])) - x0, int(round(pt[1])) - y0
        ys, xs = np.nonzero(sub)
        if len(xs) == 0:
            return None
        d2 = (xs - px) ** 2 + (ys - py) ** 2
        idx = int(np.argmin(d2))
        return (int(xs[idx]), int(ys[idx]))

    s = nearest_water(start_xy)
    t = nearest_water(end_xy)
    if s is None or t is None:
        return []

    # Dijkstra mit Kosten = Schrittlänge * (1 + 2.2 / dist_bank) -> bleibt exakt in der Flussmitte!
    INF = 1e18
    g = np.full((h, w), INF, dtype=np.float64)
    parent = {}
    g[s[1], s[0]] = 0.0
    pq = [(0.0, s[0], s[1])]
    nbs = [(-1, 0, 1.0), (1, 0, 1.0), (0, -1, 1.0), (0, 1, 1.0),
           (-1, -1, 1.4142), (1, -1, 1.4142), (-1, 1, 1.4142), (1, 1, 1.4142)]

    while pq:
        cost, cx, cy = heapq.heappop(pq)
        if (cx, cy) == t:
            break
        if cost > g[cy, cx]:
            continue
        for dx, dy, step_l in nbs:
            nx, ny = cx + dx, cy + dy
            if 0 <= nx < w and 0 <= ny < h and sub[ny, nx]:
                pen = 1.0 + 2.4 / max(1.0, float(dist_bank[ny, nx]))
                nc = cost + step_l * pen
                if nc < g[ny, nx]:
                    g[ny, nx] = nc
                    parent[(nx, ny)] = (cx, cy)
                    heapq.heappush(pq, (nc, nx, ny))

    if t not in parent and t != s:
        return []
    raw = [t]
    cur_p = t
    while cur_p != s:
        cur_p = parent[cur_p]
        raw.append(cur_p)
    raw.reverse()
    world_pts = [(float(px + x0), float(py + y0)) for px, py in raw]

    # Sanftes Glätten (5-Punkt-Mittel) gegen einzelne Pixel-Treppchen
    if len(world_pts) >= 7:
        sm = [world_pts[0]]
        for i in range(1, len(world_pts) - 1):
            i0 = max(0, i - 2)
            i1 = min(len(world_pts), i + 3)
            seg = world_pts[i0:i1]
            sm.append((sum(p[0] for p in seg) / len(seg), sum(p[1] for p in seg) / len(seg)))
        sm.append(world_pts[-1])
        world_pts = sm

    # Gleichmäßig alle ~step_px abtasten
    total_len = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(world_pts, world_pts[1:]))
    n_inner = max(2, int(round(total_len / step_px)) - 1)
    return _sample_polyline(world_pts, n_inner)


def _sample_polyline_by_step(pts, step_px=15.0):
    """Interpoliert weiche Catmull-Rom-Kurven durch `pts` und entnimmt Punkte alle ~step_px."""
    if len(pts) < 2:
        return []
    if len(pts) >= 3:
        smooth = [pts[0]]
        n = len(pts)
        sub = 6
        for i in range(n - 1):
            p0 = pts[max(0, i - 1)]
            p1 = pts[i]
            p2 = pts[i + 1]
            p3 = pts[min(n - 1, i + 2)]
            for s in range(1, sub + 1):
                t = s / float(sub)
                t2 = t * t
                t3 = t2 * t
                x = 0.5 * (
                    (2.0 * p1[0])
                    + (-p0[0] + p2[0]) * t
                    + (2.0 * p0[0] - 5.0 * p1[0] + 4.0 * p2[0] - p3[0]) * t2
                    + (-p0[0] + 3.0 * p1[0] - 3.0 * p2[0] + p3[0]) * t3
                )
                y = 0.5 * (
                    (2.0 * p1[1])
                    + (-p0[1] + p2[1]) * t
                    + (2.0 * p0[1] - 5.0 * p1[1] + 4.0 * p2[1] - p3[1]) * t2
                    + (-p0[1] + 3.0 * p1[1] - 3.0 * p2[1] + p3[1]) * t3
                )
                smooth.append((x, y))
        pts = smooth
    total = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))
    n_inner = max(1, int(round(total / step_px)) - 1)
    return _sample_polyline(pts, n_inner)


def _sample_polyline(pts, n_inner):
    """Entnimmt n_inner gleichmäßig verteilte Zwischenpunkte entlang einer Polylinie."""
    if len(pts) < 2 or n_inner <= 0:
        return []
    cum = [0.0]
    for a, b in zip(pts, pts[1:]):
        cum.append(cum[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    total = cum[-1]
    if total < 1e-6:
        return []
    out = []
    for k in range(1, n_inner + 1):
        target = total * k / (n_inner + 1)
        for i in range(len(cum) - 1):
            if cum[i] <= target <= cum[i + 1]:
                seg = cum[i + 1] - cum[i]
                t = 0.0 if seg < 1e-9 else (target - cum[i]) / seg
                out.append((
                    pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t,
                    pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t,
                ))
                break
    return out


def _px_to_norm(pt):
    return [round(float(pt[0]) / W_DATA, 6), round(float(pt[1]) / H_DATA, 6)]


def main():
    names = list(PASSPUNKTE_PX.keys())
    src = np.array([base_data.LOCATIONS[k] for k in names], dtype=np.float64)
    dst = np.array([PASSPUNKTE_PX[k] for k in names], dtype=np.float64)

    # 1. Affin testen
    aff = fit_affine(src, dst)
    pred_aff = eval_affine(aff, src)
    err_aff = np.linalg.norm(pred_aff - dst, axis=1)
    rms_aff = float(np.sqrt(np.mean(err_aff ** 2)))
    max_aff = float(np.max(err_aff))

    # 2. TPS testen (+ Leave-One-Out-Kreuzvalidierung)
    tps = fit_tps(src, dst, reg=1e-5)
    pred_tps = eval_tps(tps, src)
    err_tps_fit = np.linalg.norm(pred_tps - dst, axis=1)

    loo_errs = []
    for i in range(len(names)):
        mask = np.arange(len(names)) != i
        m_i = fit_tps(src[mask], dst[mask], reg=1e-4)
        p_i = eval_tps(m_i, src[i:i + 1])[0]
        loo_errs.append(float(np.linalg.norm(p_i - dst[i])))
    loo_errs = np.array(loo_errs)
    rms_loo = float(np.sqrt(np.mean(loo_errs ** 2)))
    max_loo = float(np.max(loo_errs))

    print("=== Passpunkt-Auswertung (20 Punkte, in 1x-Datenpixeln / 8192x5632) ===")
    print(f"Affin:      RMS = {rms_aff:6.2f} px, Max = {max_aff:6.2f} px (2x-Karte: RMS {rms_aff*2:.1f} px)")
    print(f"TPS (Fit):  RMS = {float(np.sqrt(np.mean(err_tps_fit**2))):6.2f} px, Max = {float(np.max(err_tps_fit)):6.2f} px")
    print(f"TPS (LOO):  RMS = {rms_loo:6.2f} px, Max = {max_loo:6.2f} px (2x-Karte: RMS {rms_loo*2:.1f} px)")
    print("\nDetail je Passpunkt (Affin-Fehler | TPS-LOO-Fehler):")
    for k, ea, el in zip(names, err_aff, loo_errs):
        print(f"  {k:16s}: Affin {ea:6.1f} px | TPS-LOO {el:6.1f} px")

    # Normiertes TPS-Modell für automatischen Rückfall bei neuen/unbekannten Wegpunkten (Review F6)
    dst_norm = np.column_stack([dst[:, 0] / W_DATA, dst[:, 1] / H_DATA])
    tps_ctrl_norm, tps_w_norm = fit_tps(src, dst_norm, reg=1e-5)
    tps_fallback = {
        "reg": 1e-5,
        "ctrl": [[round(float(p[0]), 6), round(float(p[1]), 6)] for p in tps_ctrl_norm],
        "weights": [[round(float(w[0]), 8), round(float(w[1]), 8)] for w in tps_w_norm],
    }

    # 3. Alle 28 LOCATIONS (exakte geografische Lage auf der neuen Karte)
    locs_norm = {k: _px_to_norm(v) for k, v in EXACT_LOCATIONS_PX.items()}

    # 4. Hochpräzise Wegpunkt-Nachführung direkt auf unseren gezeichneten Straßen (roads.json),
    # Flüssen (water_mask == 2/3 & rivers.json) und den ausgehauenen Hallen von Moria!
    water_mask = np.load(os.path.join(IMPORT_DIR, "water_mask.npy"))
    with open(ROADS_JSON, encoding="utf-8") as f:
        roads_by_name = {r["name"]: r["punkte"] for r in json.load(f)["strassen"]}

    # Große Oststraße (Hobbiton -> Bree -> Weathertop -> Rivendell) mit sanften Geländeschwüngen
    road_shire_bree = _sample_polyline_by_step(
        [(2986, 1031), (3030, 1044), (3069, 1039), (3118, 1036), (3164, 1054), (3205, 1053)], 16.0
    )
    road_bree_wt = _sample_polyline_by_step([(3205, 1053), (3246, 1046), (3288, 1059), (3330, 1050)], 15.0)
    road_wt_ford = _sample_polyline_by_step(
        [(3330, 1050), (3382, 1040), (3436, 1054), (3494, 1060), (3554, 1052), (3602, 1071), (3649, 1064)], 16.0
    )

    # Bruchtal -> Hulsten (Westfuß des Nebelgebirges) -> Caradhras-Pass
    riv_hollin = _sample_polyline_by_step(
        [(3648.7, 1063.7), (3632, 1098), (3618, 1142), (3610, 1188), (3616, 1226), (3636, 1246), (3659.0, 1258.0)], 16.0
    )

    # Caradhras-Pass -> Westabstieg zum Sirannon -> Westtor von Moria (c_west_hall)
    caradhras_moria = _sample_polyline_by_step(
        [(3659.0, 1258.0), (3636, 1254), (3618, 1272), (3615, 1295), (3626.0, 1309.5)], 12.0
    )

    # Durch die ausgehauenen Hallen von Moria (Westtor -> Zentrale Hallen -> Kammer von Mazarbul ->
    # Halle der Tausend Säulen -> Osttor / Brücke von Khazad-dûm)!
    moria_interior = [
        (3637.0, 1310.0),   # Übergang Westhalle -> Zentrale Hallen
        (3648.0, 1309.0),   # Zentrale Hallen
        (3648.0, 1294.0),   # Nordgang Richtung Mazarbul
        (3658.0, 1288.0),   # Kammer von Mazarbul
        (3669.0, 1290.5),   # Übergang Richtung Tausend Säulen
        (3674.0, 1301.0),   # Halle der Tausend Säulen
        (3686.0, 1301.5),   # Ostgang Richtung Brücke
    ]

    # Osttor Moria -> Schattenbachtal / Spiegelsee -> entlang des Silberlaufs (Celebrant) -> Caras Galadhon
    moria_lorien = _sample_polyline_by_step(
        [(3697.5, 1301.5), (3718, 1301), (3738, 1312), (3756, 1326), (3776, 1344), (3798, 1348), (3822.0, 1340.6)], 12.0
    )

    # Anduin: Lothlórien (3822, 1341) -> Argonath (4046, 1609) exakt auf der Fluss-Mittellinie!
    anduin_up = [(3835.0, 1350.0)] + _trace_river_centerline(
        water_mask, (3835.0, 1350.0), (4046.0, 1609.2), bbox=(3820, 1335, 4080, 1630), step_px=12.0
    )
    # Argonath -> Nen Hithoel Westufer -> Amon Hen / Parth Galen
    argonath_amon_hen = _trace_river_centerline(
        water_mask, (4046.0, 1609.2), (4022.0, 1649.0), bbox=(4000, 1600, 4070, 1670), step_px=10.0
    )

    # Anduin: Pelargir (4027, 2057) -> Harlond -> Minas Tirith (4106, 1883) flussaufwärts auf Flussmitte!
    anduin_south = _trace_river_centerline(
        water_mask, (4038.0, 2054.0), (4128.0, 1892.0), bbox=(4010, 1875, 4160, 2075), step_px=12.0
    ) + [(4122.0, 1888.0)]

    # Cormallen (4131, 1780) -> Osgiliath -> Minas Tirith (4106, 1883) exakt auf dem Anduin!
    cormallen_mt = _trace_river_centerline(
        water_mask, (4130.6, 1780.4), (4132.0, 1880.0), bbox=(4090, 1770, 4155, 1900), step_px=12.0
    ) + [(4120.0, 1881.0)]

    # Große Weststraße (Edoras -> Minas Tirith) exakt auf unserer gezeichneten Straße
    road_ed_mt = _sample_polyline_by_step(roads_by_name["Große Weststraße (Edoras – Minas Tirith)"], 16.0)

    # Straße durch Ithilien (Minas Tirith -> Osgiliath -> Kreuzweg -> Schwarzes Tor) exakt auf der Straße
    ithilien_road = roads_by_name["Straße durch Ithilien (Minas Tirith – Schwarzes Tor)"]
    road_mt_bg = _sample_polyline_by_step(ithilien_road, 14.0)
    # Rückweg Schwarzes Tor -> Cormallen (entlang Ithilien-Straße außen vor den Bergen herum)
    bg_to_cormallen = _sample_polyline_by_step(
        [(4215.6, 1704.0), (4186, 1696), (4162, 1714), (4156, 1748), (4158, 1772), (4130.6, 1780.4)], 14.0
    )
    # Frodo & Sam: Schwarzes Tor -> außen vor dem Gebirge nach Süden -> Henneth Annûn
    bg_to_ithilien = _sample_polyline_by_step(
        [(4215.6, 1704.0), (4186, 1696), (4162, 1714), (4156, 1748), (4158.0, 1770.0)], 14.0
    )
    # Frodo & Sam: Henneth Annûn -> Ithilien-Straße -> Wegkreuzung -> Morgul-Straße -> Minas Morgul
    ithilien_to_morgul = _sample_polyline_by_step(
        [(4158.0, 1770.0), (4178, 1812), (4182, 1858), (4194, 1856), (4205.0, 1854.0)], 13.0
    )

    # Edoras <-> Helms Klamm entlang der Straße & Ausläufer der Weißen Berge
    road_ed_hd = _sample_polyline_by_step([(3680.8, 1703.2), (3644, 1692), (3608, 1668), (3569.0, 1650.7)], 14.0)

    # Helms Klamm <-> Isengart am Isen-Tal entlang
    hd_isengard = _sample_polyline_by_step([(3569.0, 1650.7), (3554, 1622), (3538, 1586), (3542, 1558), (3528.9, 1534.3)], 14.0)

    # Isengart -> Edoras (Isen -> Furten -> Westfold-Schlängel -> Edoras)
    isengard_ed = _sample_polyline_by_step(
        [(3528.9, 1534.3), (3540, 1564), (3538, 1596), (3566, 1644), (3606, 1666), (3646, 1692), (3680.8, 1703.2)], 16.0
    )

    # Amon Hen -> über West-Emyn-Muil, Ostwall von Rohan & die hügelige Ost-Emnet (Treffen mit Éomer) ->
    # Uruk-hai-Überfallplatz am Ostrand Fangorns -> erst danach westwärts in den Fangorn-Wald
    emnet_fangorn = _sample_polyline_by_step(
        [(4018.0, 1649.0), (3984, 1633), (3942, 1604), (3886, 1598), (3824, 1574),
         (3804, 1572), (3776, 1550), (3722, 1546), (3666, 1542), (3628.0, 1528.0)], 16.0
    )

    # Fangorn -> über die Entwasser-Ebenen -> Edoras (Aragorn, Legolas, Gimli & Gandalf)
    fangorn_edoras = _sample_polyline_by_step(
        [(3628.0, 1528.0), (3648, 1564), (3655, 1604), (3674, 1642), (3670, 1674), (3680.8, 1703.2)], 15.0
    )

    # Fangorn -> Entthing -> südlich um den Methedras-Bergfuß -> Nan Curunír / Isengart
    fangorn_isengard = _sample_polyline_by_step(
        [(3628.0, 1528.0), (3612, 1546), (3594, 1564), (3568, 1570), (3540, 1558), (3528.9, 1534.3)], 14.0
    )

    # Frodo & Sam: Amon Hen -> Nen Hithoel -> zerrissene Schluchten der Emyn Muil
    amon_emyn = _sample_polyline_by_step(
        [(4018.0, 1649.0), (4040, 1639), (4056, 1627), (4067, 1611), (4080.2, 1598.7)], 12.0
    )

    # Emyn Muil -> Ostklippe -> Gollums gewundener Sumpfpaddurch die Totensümpfe
    emyn_dead_marshes = _sample_polyline_by_step(
        [(4080.2, 1598.7), (4100, 1590), (4122, 1605), (4146, 1593), (4168, 1607), (4187.0, 1600.0)], 13.0
    )

    # Totensümpfe -> geschwungener Bogen über Ödnis von Dagorlad vor die Tore Mordors -> Schwarzes Tor
    dead_marshes_bg = _sample_polyline_by_step(
        [(4187.0, 1600.0), (4197, 1626), (4211, 1650), (4205, 1678), (4215.6, 1710.1)], 13.0
    )

    # Dunharg -> Dwimorberg / Pfade der Toten -> Morthond-Tal -> Erech
    dunharrow_erech = _sample_polyline_by_step(
        [(3677.0, 1734.0), (3674, 1746), (3671.0, 1758.0), (3665, 1775), (3664.3, 1794.1)], 10.0
    )

    # Erech -> Lamedon -> Lebennin -> Pelargir entlang der Küstentäler Gondors
    road_erech_pel = _sample_polyline_by_step(
        [(3664.3, 1794.1), (3702, 1828), (3748, 1882), (3798, 1938), (3848, 1994), (3905, 2028), (3964, 2042), (4027.0, 2057.0)], 16.0
    )

    # Cirith Ungol -> Morgai -> Westfuß des Schicksalsbergs -> Schicksalsberg
    morgai_doom = _sample_polyline_by_step(
        [(4234.0, 1849.0), (4244, 1824), (4252, 1796), (4264, 1784), (4276, 1802), (4290, 1822), (4309.0, 1822.0)], 14.0
    )

    # Adler-Rettungsflug: Schicksalsberg -> sanfter Bogen über Udûn/Anduin -> Feld von Cormallen
    doom_cormallen = _sample_polyline_by_step(
        [(4309.0, 1822.0), (4260, 1795), (4198, 1782), (4130.6, 1780.4)], 15.0
    )

    waypoints = {
        "ROAD_SHIRE_BREE": [_px_to_norm(p) for p in road_shire_bree],
        "ROAD_BREE_WEATHERTOP": [_px_to_norm(p) for p in road_bree_wt],
        "ROAD_WEATHERTOP_FORD": [_px_to_norm(p) for p in road_wt_ford],
        "RIVENDELL_HOLLIN": [_px_to_norm(p) for p in riv_hollin],
        "MORIA_LORIEN": [_px_to_norm(p) for p in moria_lorien],
        "ANDUIN_LORIEN_ARGONATH": [_px_to_norm(p) for p in anduin_up],
        "EMNET_TO_FANGORN": [_px_to_norm(p) for p in emnet_fangorn],
        "ROAD_EDORAS_MINAS_TIRITH": [_px_to_norm(p) for p in road_ed_mt],
        "ROAD_MINAS_TIRITH_BLACK_GATE": [_px_to_norm(p) for p in road_mt_bg],
        "ROAD_EDORAS_HELMS_DEEP": [_px_to_norm(p) for p in road_ed_hd],
        "ROAD_ERECH_PELARGIR": [_px_to_norm(p) for p in road_erech_pel],
        "ANDUIN_PELARGIR_MINAS_TIRITH": [_px_to_norm(p) for p in anduin_south],
        "HELMS_DEEP_ISENGARD": [_px_to_norm(p) for p in hd_isengard],
        "ISENGARD_EDORAS": [_px_to_norm(p) for p in isengard_ed],
        "MORGAI_TO_MOUNT_DOOM": [_px_to_norm(p) for p in morgai_doom],
        "CORMALLEN_MINAS_TIRITH": [_px_to_norm(p) for p in cormallen_mt],
    }

    # Hochauflösende Etappen-Ersetzung (Start-Ort -> Ziel-Ort): erhält ALLE feinen Straßen-,
    # Fluss- und Moria-Stützpunkte ungekürzt für exakte Linienführung auch bei 8x-Zoom!
    legs_px = {
        "Hobbiton->Bree": road_shire_bree,
        "Bree->Weathertop": road_bree_wt,
        "Weathertop->Rivendell": road_wt_ford,
        "Rivendell->Caradhras": riv_hollin,
        "Caradhras->Moria": caradhras_moria,
        "Moria->Khazad-dum": moria_interior,
        "Khazad-dum->Lothlorien": moria_lorien,
        "Lothlorien->Argonath": anduin_up,
        "Argonath->Amon Hen": argonath_amon_hen,
        "Amon Hen->Emyn Muil": amon_emyn,
        "Emyn Muil->Dead Marshes": emyn_dead_marshes,
        "Dead Marshes->Black Gate": dead_marshes_bg,
        "Amon Hen->Fangorn": emnet_fangorn,
        "Fangorn->Edoras": fangorn_edoras,
        "Fangorn->Isengard": fangorn_isengard,
        "Dunharrow->Erech": dunharrow_erech,
        "Mount Doom->Cormallen": doom_cormallen,
        "Edoras->Helm's Deep": road_ed_hd,
        "Helm's Deep->Edoras": list(reversed(road_ed_hd)),
        "Helm's Deep->Isengard": hd_isengard,
        "Isengard->Helm's Deep": list(reversed(hd_isengard)),
        "Isengard->Edoras": isengard_ed,
        "Edoras->Minas Tirith": road_ed_mt,
        "Erech->Pelargir": road_erech_pel,
        "Pelargir->Minas Tirith": anduin_south,
        "Minas Tirith->Black Gate": road_mt_bg,
        "Black Gate->Cormallen": bg_to_cormallen,
        "Black Gate->Ithilien": bg_to_ithilien,
        "Ithilien->Minas Morgul": ithilien_to_morgul,
        "Cirith Ungol->Mount Doom": morgai_doom,
        "Cormallen->Minas Tirith": cormallen_mt,
    }
    legs_norm = {k: [_px_to_norm(p) for p in pts] for k, pts in legs_px.items()}

    # Einzelne rohe (x, y)-Zwischenpunkte aus TRACKS in data.py (Fallback für Abschnitte ohne Leg-Key)
    inline_px = {
        "0.462,0.375": (3618.0, 1280.0),   # Caradhras hinab Richtung West-Tor Moria
        "0.490,0.386": (3697.5, 1301.5),   # Brücke von Khazad-dûm / Ost-Tor Moria
        "0.500,0.395": (3738.0, 1312.0),   # Schattenbachtal (Dimrill Dale)
        "0.510,0.408": (3788.0, 1346.0),   # entlang des Silberlaufs nach Lórien
        "0.598,0.598": (4038.0, 1638.0),   # quer über Nen Hithoel zum Ostufer
        "0.657,0.698": (4182.0, 1858.0),   # Wegkreuzung (Crossroads of the Fallen King)
        "0.505,0.575": (3662.0, 1618.0),   # Ritt mit Gandalf über die Entwasser nach Edoras
        "0.452,0.556": (3534.0, 1582.0),   # Dol Baran (Palantír)
        "0.470,0.522": (3584.0, 1528.0),   # Entthing -> Marsch auf Isengart
        "0.466,0.585": (3585.0, 1630.0),   # Gandalf reitet zu Erkenbrand (Westfold)
        "0.502,0.590": (3778.0, 1608.0),   # Gandalf reitet ab Edoras über die Ost-Emnet nach Norden
        "0.496,0.555": (3798.0, 1546.0),   # 3. März: Treffen mit Éomer in der offenen Ost-Emnet (östlich Fangorns)
        "0.474,0.576": (3684.0, 1656.0),   # gemeinsamer Eilritt weit südlich von Fangorn nach Helms Klamm
    }
    inline_norm = {k: _px_to_norm(v) for k, v in inline_px.items()}

    # Zeitgebundene Spezialetappen (Tag + normierte Koordinaten, z. B. Gandalfs Suche nach Éomer)
    gandalf_eomer_pts = [
        (162.33, (3730.0, 1664.0)),
        (162.67, (3778.0, 1608.0)),
        (163.00, (3798.0, 1546.0)),
        (163.35, (3756.0, 1638.0)),
        (163.65, (3684.0, 1656.0)),
        (163.85, (3618.0, 1646.0)),
    ]
    timed_legs = {
        "Gandalf:Edoras->Helm's Deep": [[d, *_px_to_norm(pt)] for d, pt in gandalf_eomer_pts],
    }

    payload = {
        "meta": {
            "width": int(W_DATA),
            "height": int(H_DATA),
            "transform": "direkte_kartengeometrie_mit_tps_rueckfall",
            "passpunkte_anzahl": len(names),
            "affin_rms_px_1x": round(rms_aff, 2),
            "affin_max_px_1x": round(max_aff, 2),
            "tps_loo_rms_px_1x": round(rms_loo, 2),
            "tps_loo_max_px_1x": round(max_loo, 2),
        },
        "passpunkte": {k: _px_to_norm(v) for k, v in PASSPUNKTE_PX.items()},
        "tps_fallback": tps_fallback,
        "locations": locs_norm,
        "waypoints": waypoints,
        "legs": legs_norm,
        "timed_legs": timed_legs,
        "inline_waypoints": inline_norm,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"\nGespeichert: {OUT_JSON}")
    print(f"Anduin-Punkte (Lórien->Argonath): {len(anduin_up)} | (Pelargir->Minas Tirith): {len(anduin_south)}")


if __name__ == "__main__":
    main()
