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
    "Khazad-dum":   (3704.7, 1297.2),   # wonder_moria_east_gate
    "Lothlorien":   (3822.0, 1340.6),   # b_caras_galadhon
    "Argonath":     (4046.0, 1609.2),   # wonder_argonath_elendil/isildur
    "Amon Hen":     (4012.5, 1649.3),   # b_amon_hen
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
    "Moria":        (3632.0, 1298.0),   # West-Tor (Türen Durins, Eregion/Sirannon)
    "Emyn Muil":    (4080.2, 1598.7),   # emynmuil1 (östlich Nen Hithoel)
    "Dead Marshes": (4187.0, 1600.0),   # b_dead_marshes
    "Ithilien":     (4148.2, 1772.7),   # b_henneth_annun
    "Cormallen":    (4130.6, 1780.4),   # b_cormallen
    "Minas Morgul": (4205.0, 1854.0),   # b_minas_ithil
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
def _trace_anduin_waypoints(water_mask, y_samples, x_min, x_max):
    """Ermittelt präzise Mittelpunkte des Anduin (water_mask == 3) an gegebenen y-Zeilen."""
    pts = []
    for y in y_samples:
        yi = int(round(y))
        row = water_mask[yi, x_min:x_max]
        xs = np.nonzero(row == 3)[0]
        if len(xs) == 0:
            # Suche +/- 4 Zeilen falls schmale Stelle
            sub = water_mask[max(0, yi - 4):yi + 5, x_min:x_max]
            _, xs = np.nonzero(sub == 3)
        if len(xs) > 0:
            cx = float(x_min + np.median(xs))
            pts.append((cx, float(y)))
    return pts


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

    def xform_list(pts_norm):
        arr = np.array(pts_norm, dtype=np.float64)
        out_px = eval_tps(tps, arr)
        return [_px_to_norm(p) for p in out_px]

    # 3. Alle 28 LOCATIONS (exakte geografische Lage auf der neuen Karte)
    locs_norm = {k: _px_to_norm(v) for k, v in EXACT_LOCATIONS_PX.items()}

    # 4. Wegpunkt-Listen zuerst per TPS umrechnen, dann kritische Fluss- & Straßenabschnitte
    # exakt an unseren Flüssen (water_mask == 3) und Straßen (roads.json) ausrichten!
    water_mask = np.load(os.path.join(IMPORT_DIR, "water_mask.npy"))
    with open(ROADS_JSON, encoding="utf-8") as f:
        roads_by_name = {r["name"]: r["punkte"] for r in json.load(f)["strassen"]}

    # Große Oststraße aufteilen: Hobbiton -> Bree, Bree -> Weathertop, Weathertop -> Rivendell
    east_road = roads_by_name["Große Oststraße"]
    road_shire_bree = _sample_polyline([(2986, 1031), (3052, 1038), (3128, 1046), (3205, 1053)], 9)
    road_bree_wt = _sample_polyline([(3205, 1053), (3268, 1054), (3330, 1050)], 6)
    road_wt_ford = _sample_polyline([(3330, 1050), (3405, 1044), (3482, 1046), (3560, 1054), (3622, 1062), (3649, 1064)], 12)

    # Bruchtal -> Hulsten (westlich des Nebelgebirges) -> Caradhras
    riv_hollin = [(3625, 1118), (3608, 1185), (3614, 1240)]

    # Anduin: Lothlórien (3822, 1341) -> Argonath (4046, 1609) direkt aus water_mask == 3!
    anduin_up = _trace_anduin_waypoints(
        water_mask,
        [1365, 1390, 1418, 1445, 1472, 1498, 1525, 1552, 1578, 1598],
        x_min=3840, x_max=4080,
    )
    # Anduin: Pelargir (4027, 2057) -> Minas Tirith (4106, 1883) flussaufwärts!
    anduin_south = _trace_anduin_waypoints(
        water_mask,
        [2035, 2005, 1972, 1940, 1910],
        x_min=4010, x_max=4160,
    )
    # Cormallen (4131, 1780) -> Minas Tirith (4106, 1883) den Anduin hinab
    cormallen_mt = _trace_anduin_waypoints(
        water_mask,
        [1808, 1845],
        x_min=4080, x_max=4155,
    )

    # Große Weststraße (Edoras -> Minas Tirith) exakt auf unserer gezeichneten Straße
    road_ed_mt = _sample_polyline(roads_by_name["Große Weststraße (Edoras – Minas Tirith)"], 14)

    # Straße durch Ithilien (Minas Tirith -> Osgiliath -> Kreuzweg -> Schwarzes Tor)
    road_mt_bg = _sample_polyline(roads_by_name["Straße durch Ithilien (Minas Tirith – Schwarzes Tor)"], 10)

    # Edoras -> Helms Klamm (entlang der Pforte-Straße)
    road_ed_hd = _sample_polyline([(3681, 1703), (3618, 1678), (3569, 1651)], 4)

    # Helms Klamm -> Isengart (entlang des Isen)
    hd_isengard = [(3552, 1618), (3536, 1576)]

    # Isengart -> Edoras (über die Westfold)
    isengard_ed = [(3546, 1578), (3585, 1632), (3632, 1674)]

    # Amon Hen -> quer über die Emnet -> Fangorn
    emnet_fangorn = [(3940, 1618), (3830, 1585), (3718, 1556)]

    # Erech -> Lamedon -> Lebennin -> Pelargir (entlang der Küstenstraße)
    road_erech_pel = _sample_polyline(
        [(3664, 1794), (3728, 1858), (3798, 1938), (3878, 2012), (3955, 2046), (4027, 2057)], 12
    )

    # Cirith Ungol -> Morgai -> nach Norden -> nach Osten -> Schicksalsberg
    morgai_doom = [(4242, 1824), (4250, 1792), (4264, 1770), (4286, 1778), (4302, 1800)]

    # Moria Osttor -> Dimrill-Tal -> Silberlauf -> Lothlórien
    moria_lorien = [(3728, 1304), (3762, 1316), (3792, 1330)]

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

    # Einzelne rohe (x, y)-Zwischenpunkte aus TRACKS in data.py umrechnen/präzisieren
    inline_px = {
        "0.462,0.375": (3624.0, 1280.0),   # Caradhras hinab Richtung West-Tor Moria
        "0.490,0.386": (3705.0, 1297.0),   # Brücke von Khazad-dûm / Ost-Tor Moria
        "0.500,0.395": (3748.0, 1312.0),   # Schattenbachtal (Dimrill Dale)
        "0.510,0.408": (3788.0, 1328.0),   # entlang des Silberlaufs nach Lórien
        "0.598,0.598": (4038.0, 1638.0),   # quer über Nen Hithoel zum Ostufer
        "0.657,0.698": (4182.0, 1858.0),   # Wegkreuzung (Crossroads of the Fallen King)
        "0.505,0.575": (3662.0, 1618.0),   # Ritt mit Gandalf über die Entwasser nach Edoras
        "0.452,0.556": (3546.0, 1574.0),   # Dol Baran (Palantír)
        "0.470,0.522": (3584.0, 1528.0),   # Entthing -> Marsch auf Isengart
        "0.466,0.585": (3585.0, 1630.0),   # Gandalf reitet zu Erkenbrand (Westfold)
    }
    inline_norm = {k: _px_to_norm(v) for k, v in inline_px.items()}

    payload = {
        "meta": {
            "width": int(W_DATA),
            "height": int(H_DATA),
            "transform": "tps_mit_fluss_und_strassennachfuehrung",
            "passpunkte_anzahl": len(names),
            "affin_rms_px_1x": round(rms_aff, 2),
            "affin_max_px_1x": round(max_aff, 2),
            "tps_loo_rms_px_1x": round(rms_loo, 2),
            "tps_loo_max_px_1x": round(max_loo, 2),
        },
        "passpunkte": {k: _px_to_norm(v) for k, v in PASSPUNKTE_PX.items()},
        "locations": locs_norm,
        "waypoints": waypoints,
        "inline_waypoints": inline_norm,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"\nGespeichert: {OUT_JSON}")
    print(f"Anduin-Punkte (Lórien->Argonath): {len(anduin_up)} | (Pelargir->Minas Tirith): {len(anduin_south)}")


if __name__ == "__main__":
    main()
