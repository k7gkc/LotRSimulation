#!/usr/bin/env python3
"""
Exportiert .mapcache/web_vectors/world_data.json für die High-Res Vektor-Mittelerde-Karte.

Komplett ohne pygame:
  - Liest Locations, Tracks, Events, Gefallene & Filme direkt aus data.py / i18n.py
  - Wendet die exakte Kartenkalibrierung aus locations_eigene_karte.json an
    (locations, legs, timed_legs, waypoints, inline_waypoints, tps_fallback)
  - Extrahiert CITIES über AST aus city_icons.py
  - Erzeugt die tagesgenaue Ringkrieg-Fraktionstabelle (war_timeline) aus
    grenzen_ringkrieg.json + .mapcache/import/title_history.json + region_tree.json
  - Bindet labels, stil, other_paths, battles, fundstuecke, atmosphere,
    mondschrift, region_infos und region_names ein.

Alle Koordinaten bleiben im kanonischen 1x-Datenraum (8192 x 5632).
"""

import ast
import json
import math
import os
import sys
import time
from collections import Counter

EXPORT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(os.path.dirname(EXPORT_DIR))
if REPO_DIR not in sys.path:
    sys.path.insert(0, REPO_DIR)

import data as _data_mod
import i18n as _i18n_mod

DATA_W = 8192.0
DATA_H = 5632.0

OUTPUT_DIR = os.path.join(REPO_DIR, ".mapcache", "web_vectors")
OUTPUT_PATH = os.path.join(OUTPUT_DIR, "world_data.json")
IMPORT_DIR = os.path.join(REPO_DIR, ".mapcache", "import")

_TOLKIEN_COLORS = {
    "The Fellowship":           [196, 148, 56],
    "Frodo & Sam":              [164, 54, 46],
    "Aragorn, Legolas & Gimli": [54, 96, 142],
    "Pippin":                   [72, 128, 74],
    "Merry":                    [172, 102, 48],
    "Gandalf the White":        [228, 222, 206],
}

_SUBTERRANEAN_DUCHIES = {
    "d_zirakzigil", "d_barazinbar", "d_bundushathur",
    "d_fuhmdusha", "d_barazmekhem",
    "d_erebor", "d_gundabad", "d_goblin_town",
    "d_belegost", "d_nogrod", "d_thakalgund",
    "d_gabilgir", "d_zandith_dum",
}

_ALL_STYLES = ("papier", "farbe", "nacht")


def _load_json(rel_path, default=None):
    p = rel_path if os.path.isabs(rel_path) else os.path.join(REPO_DIR, rel_path)
    if not os.path.isfile(p):
        return default
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def _eval_tps(tps_cfg, pt):
    ctrl = tps_cfg["ctrl"]
    wx, wy = tps_cfg["weights"]
    n = len(ctrl)
    x, y = float(pt[0]), float(pt[1])
    ox = wx[n] + wx[n + 1] * x + wx[n + 2] * y
    oy = wy[n] + wy[n + 1] * x + wy[n + 2] * y
    for i, (cx, cy) in enumerate(ctrl):
        r2 = (x - cx) ** 2 + (y - cy) ** 2
        if r2 > 1e-12:
            u = r2 * math.log(r2) * 0.5
            ox += wx[i] * u
            oy += wy[i] * u
    return (ox, oy)


def _extract_cities_without_pygame():
    """Liest die CITIES-Liste über AST aus city_icons.py und normiert alle Einträge."""
    src_path = os.path.join(REPO_DIR, "city_icons.py")
    if not os.path.isfile(src_path):
        return []
    with open(src_path, encoding="utf-8") as f:
        tree = ast.parse(f.read(), filename=src_path)

    raw_cities = []
    for node in tree.body:
        if isinstance(node, ast.Assign):
            for tgt in node.targets:
                if isinstance(tgt, ast.Name) and tgt.id == "CITIES":
                    raw_cities = ast.literal_eval(node.value)
                    break

    cities_out = []
    for item in raw_cities:
        if isinstance(item, dict):
            name_de = str(item.get("de", item.get("name_de", "")))
            name_en = str(item.get("en", item.get("name_en", name_de)))
            kind = str(item.get("kind", "label_only"))
            icon = str(item.get("icon", kind))
            entry = {
                "name_de": name_de,
                "name_en": name_en,
                "x": round(float(item["x"]), 2),
                "y": round(float(item["y"]), 2),
                "tier": int(item.get("tier", 2)),
                "kind": kind,
                "icon": icon,
            }
            if "size" in item:
                entry["size"] = round(float(item["size"]), 3)
            if "label_pos" in item:
                entry["label_pos"] = str(item["label_pos"])
            if item.get("vanish_after_fall"):
                entry["vanish_after_fall"] = True
            cities_out.append(entry)
    return cities_out


def _match_mod_rule(rule, ev):
    """Prüft deklarative Regel aus grenzen_ringkrieg.json['mod_history_rules'] (exakt wie war_borders.py)."""
    tid = ev["title"]
    day = ev["day"]
    holder = ev.get("holder", "")
    liege = ev.get("liege", "")
    src = ev.get("source", "")
    if "titles" in rule and tid not in rule["titles"]:
        return False
    if "source_suffix" in rule and not src.endswith(rule["source_suffix"]):
        return False
    if "holders" in rule and holder not in rule["holders"]:
        return False
    if "lieges" in rule and liege not in rule["lieges"]:
        return False
    if "day" in rule and day != rule["day"]:
        return False
    if "days" in rule and day not in rule["days"]:
        return False
    if "min_day" in rule and day < rule["min_day"]:
        return False
    return True


def _build_war_timeline():
    """
    Erzeugt die tagesgenaue Ringkrieg-Fraktionstabelle auf County-Ebene (`c_*`).
    Spiegelt exakt die Logik aus war_borders.py (_build_phases), aber rein Python
    und ohne pygame/numpy-Raster-Abhängigkeit.
    """
    cfg = _load_json("grenzen_ringkrieg.json")
    region_tree = _load_json(os.path.join(IMPORT_DIR, "region_tree.json"))
    if not cfg or not region_tree:
        return {"factions": {}, "phases": []}

    title_history = _load_json(
        os.path.join(IMPORT_DIR, "title_history.json"),
        {"baseline": {}, "events": []},
    ) or {"baseline": {}, "events": []}

    factions_out = {}
    for fname, fmeta in cfg.get("factions", {}).items():
        factions_out[fname] = {
            "de": fmeta["de"],
            "en": fmeta["en"],
            "fill": list(fmeta["fill"]),
            "border": list(fmeta["border"]),
        }

    provs = region_tree.get("provinces", {})
    base_realm_map = cfg.get("base_realm_factions", {})
    mordor_inner_impass = set(cfg.get("mordor_inner_impass_pids", ()))
    rohan_inner_impass = set(cfg.get("rohan_inner_impass_pids", ()))
    gondor_inner_impass = set(cfg.get("gondor_inner_impass_pids", ()))

    title_to_pids = {}
    county_to_pids = {}
    pid_weight = {}
    base_pid_faction = {}

    for pid_str, p in provs.items():
        pid = int(pid_str)
        if p.get("kind") in ("sea", "lake", "river"):
            continue
        if p.get("k") == "k_khazad_dum" or p.get("d") in _SUBTERRANEAN_DUCHIES:
            continue
        if p.get("kind") == "impassable":
            if pid in mordor_inner_impass:
                title_to_pids.setdefault("e_mordor", []).append(pid)
                title_to_pids.setdefault("k_gorgoroth", []).append(pid)
                county_to_pids.setdefault("c_gorgoroth", []).append(pid)
                pid_weight[pid] = max(1, int(p.get("px", 1)))
                base_pid_faction[pid] = "mordor"
            elif pid in rohan_inner_impass:
                title_to_pids.setdefault("k_rohan", []).append(pid)
                title_to_pids.setdefault("e_calenardhon", []).append(pid)
                base_pid_faction[pid] = "rohan"
            elif pid in gondor_inner_impass:
                title_to_pids.setdefault("e_gondor", []).append(pid)
                base_pid_faction[pid] = "gondor"
            continue

        pid_weight[pid] = max(1, int(p.get("px", 1)))
        for tier in ("b", "c", "d", "k", "e"):
            tid = p.get(tier)
            if tid:
                title_to_pids.setdefault(tid, []).append(pid)
        ckey = p.get("c")
        if ckey:
            county_to_pids.setdefault(ckey, []).append(pid)

        fac = None
        for tier in ("d", "k", "e"):
            tid = p.get(tier)
            if tid in base_realm_map:
                fac = base_realm_map[tid]
                break
        if fac:
            base_pid_faction[pid] = fac

    for ov in cfg.get("baseline_overrides", []):
        for pid in title_to_pids.get(ov["title"], ()):
            base_pid_faction[pid] = ov["faction"]

    # Kombiniere Mod-Historie (deklarative Regeln) und Ringkriegs-Ereignisse
    mod_rules = cfg.get("mod_history_rules", [])
    combined = []
    for ev in title_history.get("events", []):
        tid = ev["title"]
        if tid not in title_to_pids:
            continue
        fac = None
        for rule in mod_rules:
            if _match_mod_rule(rule, ev):
                fac = rule["faction"]
                break
        if fac:
            combined.append((float(ev["day"]), 0, [tid], fac, None, None))

    for ev in cfg.get("events", []):
        combined.append((
            float(ev["day"]),
            1,
            ev["titles"],
            ev["faction"],
            ev.get("phase_de"),
            ev.get("phase_en"),
        ))

    days_sorted = sorted({item[0] for item in combined})

    def aggregate_counties(pid_fac_map, occupied_pids):
        county_factions = {}
        occupied_counties = []
        for ckey in sorted(county_to_pids.keys()):
            pids = county_to_pids[ckey]
            weights = Counter()
            occ_flag = False
            for pid in pids:
                fac = pid_fac_map.get(pid)
                if fac:
                    weights[fac] += pid_weight.get(pid, 1)
                if pid in occupied_pids and fac:
                    occ_flag = True
            if weights:
                # Pixelgewichtete Mehrheit bestimmt die primäre County-Fraktion
                county_factions[ckey] = weights.most_common(1)[0][0]
            if occ_flag:
                occupied_counties.append(ckey)
        return county_factions, occupied_counties

    phases = []
    cur_map = dict(base_pid_faction)
    cf0, occ0 = aggregate_counties(cur_map, set())
    phases.append({
        "day": 0.0,
        "label_de": "Ausgangslage · Herbst 3018",
        "label_en": "Opening lines · Autumn 3018",
        "county_factions": cf0,
        "occupied_counties": occ0,
    })

    for d in days_sorted:
        p_de, p_en = None, None
        day_items = [it for it in combined if it[0] == d]
        day_items.sort(key=lambda it: it[1])
        for _, _, tids, fac, lde, len_ in day_items:
            for tid in tids:
                for pid in title_to_pids.get(tid, ()):
                    cur_map[pid] = fac
            if lde:
                p_de = lde
            if len_:
                p_en = len_

        occ_set = {
            pid for pid, fac in cur_map.items()
            if fac in ("mordor", "isengard") and base_pid_faction.get(pid) != fac
        }
        cf_d, occ_d = aggregate_counties(cur_map, occ_set)
        label_de = p_de or phases[-1]["label_de"]
        label_en = p_en or phases[-1]["label_en"]

        # Duplikat-Phasen ohne jede Änderung überspringen
        prev = phases[-1]
        if (
            cf_d == prev["county_factions"]
            and occ_d == prev["occupied_counties"]
            and label_de == prev["label_de"]
            and label_en == prev["label_en"]
        ):
            continue

        phases.append({
            "day": float(d),
            "label_de": label_de,
            "label_en": label_en,
            "county_factions": cf_d,
            "occupied_counties": occ_d,
        })

    return {
        "factions": factions_out,
        "phases": phases,
    }


def _detect_available_styles():
    """Ermittelt verfügbare Stile (bevorzugt .mapcache/web_base, sonst Fallback auf alle 3)."""
    base_dir = os.path.join(REPO_DIR, ".mapcache", "web_base")
    found = [st for st in _ALL_STYLES if os.path.isdir(os.path.join(base_dir, st))]
    if found:
        return found
    return list(_ALL_STYLES)


def _catmull_rom_chain(pts, subdivisions=9, alpha=0.5):
    """
    Reine Python-Version von centripetal_catmull_rom_chain aus export_vectors.py
    (alpha=0.5, subdivisions=9), damit ausgerichtete Routen exakt auf den in
    roads.geojson gerenderten Splines liegen.
    """
    n = len(pts)
    if n <= 2 or subdivisions <= 1:
        return [(float(p[0]), float(p[1])) for p in pts]
    arr = [(float(p[0]), float(p[1])) for p in pts]

    def _tj(ti, pa, pb):
        return ti + max(math.hypot(pb[0] - pa[0], pb[1] - pa[1]) ** alpha, 1e-4)

    def _lerp_pt(pa, pb, w):
        return (pa[0] + (pb[0] - pa[0]) * w, pa[1] + (pb[1] - pa[1]) * w)

    out = []
    for i in range(n - 1):
        p0 = arr[i - 1] if i > 0 else (2.0 * arr[0][0] - arr[1][0], 2.0 * arr[0][1] - arr[1][1])
        p1 = arr[i]
        p2 = arr[i + 1]
        p3 = arr[i + 2] if i + 2 < n else (2.0 * arr[-1][0] - arr[-2][0], 2.0 * arr[-1][1] - arr[-2][1])

        t0 = 0.0
        t1 = _tj(t0, p0, p1)
        t2 = _tj(t1, p1, p2)
        t3 = _tj(t2, p2, p3)

        for s in range(subdivisions):
            t = t1 + (t2 - t1) * (s / float(subdivisions))
            a1 = _lerp_pt(p0, p1, (t - t0) / (t1 - t0))
            a2 = _lerp_pt(p1, p2, (t - t1) / (t2 - t1))
            a3 = _lerp_pt(p2, p3, (t - t2) / (t3 - t2))
            b1 = _lerp_pt(a1, a2, (t - t0) / (t2 - t0))
            b2 = _lerp_pt(a2, a3, (t - t1) / (t3 - t1))
            out.append(_lerp_pt(b1, b2, (t - t1) / (t2 - t1)))
    out.append(arr[-1])
    return out


def _cum_lengths(poly):
    cum = [0.0]
    for a, b in zip(poly, poly[1:]):
        cum.append(cum[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    return cum


def _closest_on_polyline(px, py, poly, cum=None):
    """Gibt (dist, qx, qy, arc_s) des nächstgelegenen Punktes auf poly zurück."""
    if cum is None:
        cum = _cum_lengths(poly)
    best_d = float("inf")
    best_qx, best_qy, best_s = poly[0][0], poly[0][1], 0.0
    for i in range(len(poly) - 1):
        ax, ay = poly[i]
        bx, by = poly[i + 1]
        vx, vy = bx - ax, by - ay
        l2 = vx * vx + vy * vy
        if l2 < 1e-12:
            t = 0.0
            qx, qy = ax, ay
        else:
            t = max(0.0, min(1.0, ((px - ax) * vx + (py - ay) * vy) / l2))
            qx, qy = ax + t * vx, ay + t * vy
        d = math.hypot(px - qx, py - qy)
        if d < best_d:
            best_d = d
            best_qx, best_qy = qx, qy
            best_s = cum[i] + t * (cum[i + 1] - cum[i])
    return best_d, best_qx, best_qy, best_s


def _point_at_arc(poly, cum, s):
    s = max(0.0, min(cum[-1], s))
    for i in range(len(poly) - 1):
        if s <= cum[i + 1] or i == len(poly) - 2:
            seg = cum[i + 1] - cum[i]
            t = 0.0 if seg < 1e-12 else (s - cum[i]) / seg
            return (
                poly[i][0] + (poly[i + 1][0] - poly[i][0]) * t,
                poly[i][1] + (poly[i + 1][1] - poly[i][1]) * t,
            )
    return poly[-1]


def _slice_polyline(poly, s_start, s_end):
    """Extrahiert exakten Kurven-Ausschnitt zwischen Bogenlängen s_start und s_end (auch rückwärts)."""
    cum = _cum_lengths(poly)
    total = cum[-1]
    s0 = max(0.0, min(total, s_start))
    s1 = max(0.0, min(total, s_end))
    rev = s1 < s0
    lo, hi = (s1, s0) if rev else (s0, s1)
    pts = [_point_at_arc(poly, cum, lo)]
    for p, sc in zip(poly, cum):
        if lo + 1e-6 < sc < hi - 1e-6:
            pts.append(p)
    pts.append(_point_at_arc(poly, cum, hi))
    if rev:
        pts.reverse()
    return pts


def _dedupe_consecutive(pts, min_dist=0.35):
    if not pts:
        return []
    out = [(float(pts[0][0]), float(pts[0][1]))]
    for p in pts[1:]:
        if math.hypot(p[0] - out[-1][0], p[1] - out[-1][1]) >= min_dist:
            out.append((float(p[0]), float(p[1])))
    if len(out) == 1 and len(pts) > 1:
        out.append((float(pts[-1][0]), float(pts[-1][1])))
    return out


def _align_leg_keyframes(pts, day_start, day_end, loc_a, xy_a, loc_b, xy_b):
    """
    Erzeugt Keyframes mit exakten Start-/End-Orten/-Tagen und proportionaler
    Zeitverteilung über die Weglänge entlang der ausgerichteten Straßenpunkte.
    """
    cleaned = _dedupe_consecutive(pts, min_dist=0.4)
    if len(cleaned) < 2:
        return [
            [float(day_start), xy_a[0], xy_a[1], loc_a],
            [float(day_end), xy_b[0], xy_b[1], loc_b],
        ]
    # Erst- & Endpunkt exakt auf die kanonischen Ortskoordinaten legen
    cleaned[0] = (float(xy_a[0]), float(xy_a[1]))
    cleaned[-1] = (float(xy_b[0]), float(xy_b[1]))
    cum = _cum_lengths(cleaned)
    tot = cum[-1] or 1.0
    out = []
    for idx, (x, y) in enumerate(cleaned):
        if idx == 0:
            out.append([float(day_start), round(x, 2), round(y, 2), loc_a])
        elif idx == len(cleaned) - 1:
            out.append([float(day_end), round(x, 2), round(y, 2), loc_b])
        else:
            d_pt = day_start + (day_end - day_start) * (cum[idx] / tot)
            out.append([round(d_pt, 4), round(x, 2), round(y, 2), None])
    return out


def _align_canonical_road_legs(tracks_out, locs):
    """
    Rastet alle straßengebundenen Tolkien-Etappen millimetergenau (< 0,5 px)
    auf die echten, Catmull-Rom-geglätteten Straßen aus assets/karte_stil/roads.json
    und die kanonischen Pfade aus export_vectors.py ein (ohne data.py /
    locations_eigene_karte.json anzufassen).
    """
    roads_data = _load_json("assets/karte_stil/roads.json", {}) or {}
    raw_roads = roads_data.get("strassen", [])
    if len(raw_roads) < 9:
        return

    def _smooth(raw_pts):
        poly = _catmull_rom_chain(raw_pts, subdivisions=9, alpha=0.5)
        return poly, _cum_lengths(poly)

    # Echte Haupt-/Nebenstraßen aus roads.json (identische Glättung wie export_vectors.py)
    east_road, east_cum = _smooth(raw_roads[0]["punkte"])       # Große Oststraße
    rohan_road, rohan_cum = _smooth(raw_roads[2]["punkte"])     # Pforte von Rohan – Edoras
    west_road, west_cum = _smooth(raw_roads[3]["punkte"])       # Große Weststraße (Edoras – Minas Tirith)
    ithilien_road, ith_cum = _smooth(raw_roads[4]["punkte"])    # Straße durch Ithilien
    morgul_road, mor_cum = _smooth(raw_roads[5]["punkte"])      # Morgul-Straße
    coast_road, coast_cum = _smooth(raw_roads[7]["punkte"])     # Küstenstraße Gondor

    # Kanonische Tolkien-Pfade (exakte Stützpunkte wie in export_vectors.py:canonical_roads)
    bockland_road, _ = _smooth([
        [2986, 1031], [3012, 1048], [3046, 1068], [3076, 1074],
        [3106, 1068], [3148, 1072], [3182, 1062], [3205, 1053],
    ])
    mueckenwasser_road, _ = _smooth([
        [3205, 1053], [3236, 1036], [3274, 1028], [3306, 1036], [3330, 1050],
    ])
    hulsten_road, hul_cum = _smooth([
        [3649, 1064], [3626, 1126], [3612, 1192], [3628, 1236],
        [3659, 1258], [3636, 1284], [3626, 1310],
    ])
    dunharrow_road, dun_cum = _smooth([
        [3681, 1703], [3677, 1734], [3672, 1764], [3664, 1794],
    ])
    morgai_road, _ = _smooth([
        [4234, 1849], [4244, 1812], [4246, 1776], [4240, 1748],
    ])
    sauron_road, sau_cum = _smooth([
        [4240, 1748], [4268, 1784], [4309, 1822], [4344, 1816], [4380, 1808],
    ])

    def _slice_between(poly, cum, xy_a, xy_b):
        _, _, _, sa = _closest_on_polyline(xy_a[0], xy_a[1], poly, cum)
        _, _, _, sb = _closest_on_polyline(xy_b[0], xy_b[1], poly, cum)
        return _slice_polyline(poly, sa, sb)

    def _build_leg_pts(track_name, loc_a, loc_b, existing_seg):
        xy_a = locs[loc_a]
        xy_b = locs[loc_b]
        leg = (loc_a, loc_b)

        # Gandalf reitet ab Edoras nach Nordosten zu Erkenbrand/Éomer -> nicht auf die Straße drücken!
        if track_name == "Gandalf the White" and leg == ("Edoras", "Helm's Deep"):
            return None

        # 1. Die Gefährten (Eriador & Nebelgebirge)
        if track_name == "The Fellowship":
            if leg == ("Hobbiton", "Bree"):
                # Buch I, Kap. 3–8: südlich der Oststraße über Bockenburg-Fähre, Alter Wald, Hügelgräberhöhen
                return list(bockland_road)
            if leg == ("Bree", "Weathertop"):
                # Buch I, Kap. 11: mit Streicher nördlich der Oststraße durch die Mückenwassermoore
                return list(mueckenwasser_road)
            if leg == ("Weathertop", "Rivendell"):
                # Ab der Letzten Brücke (x >= 3400) direkt auf der Großen Oststraße bis Furt des Bruinen & Bruchtal
                off_road = [(p[1], p[2]) for p in existing_seg if p[1] < 3400.0]
                if not off_road:
                    off_road = [(xy_a[0], xy_a[1])]
                # Eintrittspunkt auf der Großen Oststraße (ab x = 3405, Letzte Brücke)
                _, _, _, s_entry = _closest_on_polyline(3405.0, 1044.0, east_road, east_cum)
                _, _, _, s_end = _closest_on_polyline(xy_b[0], xy_b[1], east_road, east_cum)
                on_road = _slice_polyline(east_road, s_entry, s_end)
                return off_road + on_road
            if leg == ("Rivendell", "Caradhras"):
                return _slice_between(hulsten_road, hul_cum, xy_a, xy_b)
            if leg == ("Caradhras", "Moria"):
                return _slice_between(hulsten_road, hul_cum, xy_a, xy_b)

        # 2. Frodo & Sam (Ithilien, Morgul-Straße, Morgai & Saurons Straße)
        if track_name == "Frodo & Sam":
            if leg == ("Black Gate", "Ithilien"):
                return _slice_between(ithilien_road, ith_cum, xy_a, xy_b)
            if leg == ("Ithilien", "Minas Morgul"):
                # Auf der Ithilien-Straße bis zur Wegkreuzung (Abzweig Morgul-Straße), dann Morgul-Straße
                cross_pt = morgul_road[0]
                _, _, _, s_start = _closest_on_polyline(xy_a[0], xy_a[1], ithilien_road, ith_cum)
                _, _, _, s_cross = _closest_on_polyline(cross_pt[0], cross_pt[1], ithilien_road, ith_cum)
                _, _, _, s_m_end = _closest_on_polyline(xy_b[0], xy_b[1], morgul_road, mor_cum)
                return _slice_polyline(ithilien_road, s_start, s_cross) + _slice_polyline(morgul_road, 0.0, s_m_end)
            if leg == ("Cirith Ungol", "Mount Doom"):
                # Morgai-Pfad bis Isenmund [4240, 1748], dann Saurons Straße zum Schicksalsberg
                _, _, _, s_end = _closest_on_polyline(xy_b[0], xy_b[1], sauron_road, sau_cum)
                return list(morgai_road) + _slice_polyline(sauron_road, 0.0, s_end)

        # 3. Gemeinsame straßengebundene Etappen aller Gruppen
        if leg == ("Edoras", "Minas Tirith"):
            return _slice_between(west_road, west_cum, xy_a, xy_b)
        if leg == ("Minas Tirith", "Black Gate"):
            return _slice_between(ithilien_road, ith_cum, xy_a, xy_b)
        if leg == ("Black Gate", "Cormallen"):
            # Auf der Ithilien-Straße zurück bis auf Höhe Cormallen, dann kurzer Abzweig ins Feld von Cormallen
            _, _, _, s_start = _closest_on_polyline(xy_a[0], xy_a[1], ithilien_road, ith_cum)
            _, _, _, s_turn = _closest_on_polyline(xy_b[0], xy_b[1], ithilien_road, ith_cum)
            return _slice_polyline(ithilien_road, s_start, s_turn) + [(xy_b[0], xy_b[1])]
        if leg in (("Edoras", "Helm's Deep"), ("Helm's Deep", "Isengard"), ("Isengard", "Edoras")):
            return _slice_between(rohan_road, rohan_cum, xy_a, xy_b)
        if leg in (("Edoras", "Dunharrow"), ("Dunharrow", "Erech")):
            return _slice_between(dunharrow_road, dun_cum, xy_a, xy_b)
        if leg == ("Erech", "Pelargir"):
            return _slice_between(coast_road, coast_cum, xy_a, xy_b)

        return None

    for tr in tracks_out:
        tname = tr["name"]
        kfs = tr["keyframes"]
        if len(kfs) < 2:
            continue
        new_kfs = []
        i = 0
        while i < len(kfs):
            kf_i = kfs[i]
            loc_i = kf_i[3]
            if loc_i is not None:
                # Finde nächste benannte Station
                j = i + 1
                while j < len(kfs) and kfs[j][3] is None:
                    j += 1
                if j < len(kfs) and kfs[j][3] != loc_i and kfs[j][0] > kf_i[0]:
                    loc_j = kfs[j][3]
                    seg = kfs[i:j + 1]
                    aligned_pts = _build_leg_pts(tname, loc_i, loc_j, seg)
                    if aligned_pts is not None:
                        leg_kfs = _align_leg_keyframes(
                            aligned_pts, kf_i[0], kfs[j][0],
                            loc_i, locs[loc_i], loc_j, locs[loc_j],
                        )
                        # Letzten Punkt (loc_j) nicht doppelt schreiben – er wird als i=j im nächsten Schritt ergänzt
                        new_kfs.extend(leg_kfs[:-1])
                        i = j
                        continue
            new_kfs.append(kf_i)
            i += 1
        tr["keyframes"] = new_kfs


# Weg der Gefährten durch Moria (Tag, x, y) in den Hallen aus moria_halls.geojson, Reihenfolge wie im Film:
# Westtor, Rast an der Weggabelung, große Säulenhalle, Kammer von Mazarbul, zurück durch die Halle, Brücke, Osttor
MORIA_BRIDGE = [3678.0, 1300.0]
MORIA_WALK = (
    (112.15, 3638.0, 1310.4), (112.5, 3648.2, 1310.0), (112.7, 3651.0, 1319.0), (113.0, 3651.0, 1319.0),
    (113.2, 3653.0, 1309.0), (113.35, 3661.0, 1303.5), (113.5, 3670.0, 1301.5), (113.6, 3668.6, 1289.0),
    (113.8, 3668.6, 1289.0), (113.88, 3671.0, 1299.0), (113.94, 3674.2, 1300.5), (114.0, *MORIA_BRIDGE),
    (114.06, *MORIA_BRIDGE), (114.2, 3681.8, 1299.5),
)


def _walk_through_moria(tracks_out):
    for tr in tracks_out:
        if tr["name"] == "The Fellowship":
            tr["keyframes"] = sorted(tr["keyframes"] + [[d, x, y, None] for d, x, y in MORIA_WALK], key=lambda k: k[0])


def _paper_label_colors(stil):
    """Papierstil der Web-Karte: Gewässernamen in brauner Tinte statt in Blau (stil.json gilt auch für Pygame)."""
    papier = stil.get("schrift_stufen", {}).get("styles", {}).get("papier")
    if papier:
        papier.update(meer_fg=[70, 54, 38], meer_halo=[214, 205, 180], fluss_fg=[84, 68, 48])
    return stil


def build_world_payload():
    """Baut das kalibrierte Gesamt-JSON nach web/contracts.md Abschnitt 3.4."""
    eigene = _load_json("locations_eigene_karte.json", {}) or {}
    tps_cfg = eigene.get("tps_fallback")
    has_tps = isinstance(tps_cfg, dict) and "ctrl" in tps_cfg and "weights" in tps_cfg

    locs = {}
    locs_payload = eigene.get("locations", {})
    for name, orig_xy in _data_mod.LOCATIONS.items():
        if name in locs_payload:
            nx, ny = float(locs_payload[name][0]), float(locs_payload[name][1])
        elif has_tps:
            nx, ny = _eval_tps(tps_cfg, orig_xy)
        else:
            nx, ny = float(orig_xy[0]), float(orig_xy[1])
        locs[name] = [round(nx * DATA_W, 2), round(ny * DATA_H, 2)]

    wp_map = {}
    for list_name, new_pts in (eigene.get("waypoints") or {}).items():
        old_pts = getattr(_data_mod, list_name, None)
        if not old_pts or not new_pts:
            continue
        n_old, n_new = len(old_pts), len(new_pts)
        for i, op in enumerate(old_pts):
            t = 0.0 if n_old <= 1 else i / (n_old - 1)
            fidx = t * (n_new - 1)
            j0 = int(math.floor(fidx))
            j1 = min(n_new - 1, j0 + 1)
            frac = fidx - j0
            nx = new_pts[j0][0] * (1.0 - frac) + new_pts[j1][0] * frac
            ny = new_pts[j0][1] * (1.0 - frac) + new_pts[j1][1] * frac
            wp_map[(round(op[0], 4), round(op[1], 4))] = (nx, ny)
    for k, xy in (eigene.get("inline_waypoints") or {}).items():
        parts = k.split(",")
        if len(parts) == 2:
            wp_map[(round(float(parts[0]), 4), round(float(parts[1]), 4))] = (float(xy[0]), float(xy[1]))

    legs = eigene.get("legs", {})
    timed_legs = eigene.get("timed_legs", {})

    tracks_out = []
    for tr in _data_mod.TRACKS:
        kfs = tr["keyframes"]
        resolved = []
        i = 0
        n_kf = len(kfs)
        while i < n_kf:
            day_i, loc_i = kfs[i]
            if isinstance(loc_i, str):
                resolved.append([float(day_i), locs[loc_i][0], locs[loc_i][1], loc_i])
                j = i + 1
                while j < n_kf and not isinstance(kfs[j][1], str):
                    j += 1
                if j < n_kf:
                    day_j, loc_j = kfs[j]
                    leg_key = f"{loc_i}->{loc_j}"
                    tleg_key = f"{tr['name']}:{leg_key}"
                    if tleg_key == "Gandalf the White:Edoras->Helm's Deep":
                        tleg_key = "Gandalf:Edoras->Helm's Deep"
                    tleg = timed_legs.get(tleg_key)
                    if tleg and loc_i != loc_j and day_j > day_i:
                        for d_pt, nx, ny in tleg:
                            if day_i < float(d_pt) < day_j:
                                resolved.append([
                                    float(d_pt),
                                    round(float(nx) * DATA_W, 2),
                                    round(float(ny) * DATA_H, 2),
                                    None,
                                ])
                        i = j
                        continue
                    leg_pts = legs.get(leg_key)
                    if leg_pts and loc_i != loc_j and day_j > day_i:
                        p_start = [locs[loc_i][0] / DATA_W, locs[loc_i][1] / DATA_H]
                        p_end = [locs[loc_j][0] / DATA_W, locs[loc_j][1] / DATA_H]
                        chain = [p_start] + [[float(p[0]), float(p[1])] for p in leg_pts] + [p_end]
                        cum = [0.0]
                        for a, b in zip(chain, chain[1:]):
                            cum.append(cum[-1] + math.hypot((b[0] - a[0]) * DATA_W, (b[1] - a[1]) * DATA_H))
                        tot = cum[-1] or 1.0
                        for idx_p, pt in enumerate(leg_pts):
                            frac = cum[idx_p + 1] / tot
                            d_pt = day_i + (day_j - day_i) * frac
                            resolved.append([
                                round(d_pt, 4),
                                round(float(pt[0]) * DATA_W, 2),
                                round(float(pt[1]) * DATA_H, 2),
                                None,
                            ])
                        i = j
                        continue
                i += 1
            else:
                key_r = (round(float(loc_i[0]), 4), round(float(loc_i[1]), 4))
                if key_r in wp_map:
                    nx, ny = wp_map[key_r]
                elif has_tps:
                    nx, ny = _eval_tps(tps_cfg, loc_i)
                else:
                    nx, ny = float(loc_i[0]), float(loc_i[1])
                resolved.append([float(day_i), round(nx * DATA_W, 2), round(ny * DATA_H, 2), None])
                i += 1

        tracks_out.append({
            "name": tr["name"],
            "label_de": _i18n_mod.tr_track_name("de", tr["name"]),
            "label_en": _i18n_mod.tr_track_name("en", tr["name"]),
            "label_stages": [
                {
                    "day": float(d_s),
                    "de": _i18n_mod.tr_track_name("de", nm_s),
                    "en": _i18n_mod.tr_track_name("en", nm_s),
                }
                for d_s, nm_s in tr.get("label", [])
            ],
            "before": tr.get("before"),
            "icon": tr.get("icon", "star"),
            "color": _TOLKIEN_COLORS.get(tr["name"], list(tr["color"])),
            "keyframes": resolved,
        })

    _align_canonical_road_legs(tracks_out, locs)
    _walk_through_moria(tracks_out)

    events_out = []
    for idx, ev in enumerate(_data_mod.EVENTS):
        d_de, f_de, t_de, tx_de = _i18n_mod.tr_event("de", idx, ev)
        d_en, f_en, t_en, tx_en = _i18n_mod.tr_event("en", idx, ev)
        events_out.append({
            "idx": idx,
            "day": float(ev[0]),
            "minute": float(ev[1]),
            "film_en": ev[3],
            "de": {"date": d_de, "film": f_de, "title": t_de, "text": tx_de},
            "en": {"date": d_en, "film": f_en, "title": t_en, "text": tx_en},
        })

    fallen_out = []
    for f in _data_mod.FALLEN:
        fn_de, nt_de, fw_de = _i18n_mod.tr_fallen("de", f)
        fn_en, nt_en, fw_en = _i18n_mod.tr_fallen("en", f)
        xy = MORIA_BRIDGE if f["location"] == "Khazad-dum" else locs.get(f["location"], [DATA_W * 0.5, DATA_H * 0.5])
        fallen_out.append({
            "name": f["name"],
            "symbol": f.get("symbol", "horn"),
            "color": list(f["color"]),
            "day": float(f["day"]),
            "pos": xy,
            "de": {"name": fn_de, "note": nt_de, "with": fw_de},
            "en": {"name": fn_en, "note": nt_en, "with": fw_en},
        })

    films_out = []
    for name_en, short_en, rt in _data_mod.FILMS:
        fn_de, sh_de = _i18n_mod.tr_film("de", name_en, short_en)
        films_out.append({
            "name_en": name_en,
            "name_de": fn_de,
            "short_en": short_en,
            "short_de": sh_de,
            "runtime": float(rt),
        })

    return {
        "map_size": [int(DATA_W), int(DATA_H)],
        "total_runtime": float(_data_mod.TOTAL_RUNTIME),
        "max_day": float(_data_mod.MAX_DAY),
        "available_styles": _detect_available_styles(),
        "films": films_out,
        "locations": locs,
        "tracks": tracks_out,
        "fallen": fallen_out,
        "events": events_out,
        "cities": _extract_cities_without_pygame(),
        "labels": (_load_json("assets/karte_stil/labels.json", {}) or {}).get("labels", []),
        "stil": _paper_label_colors(_load_json("assets/karte_stil/stil.json", {}) or {}),
        "other_paths": _load_json("weitere_wege.json", {"paths": []}) or {"paths": []},
        "battles": _load_json("schlachten.json", {"outcome_styles": {}, "battles": [], "marches": []}) or {"outcome_styles": {}, "battles": [], "marches": []},
        "fundstuecke": _load_json("fundstuecke.json", {"regions": {}, "items": []}) or {"regions": {}, "items": []},
        "atmosphere": _load_json("atmosphaere.json", {}) or {},
        "mondschrift": _load_json("mondschrift.json", {}) or {},
        "region_infos": _load_json("region_infos.json", {}) or {},
        "region_names": _load_json("region_names.json", {}) or {},
        "war_timeline": _build_war_timeline(),
    }


def export_world_data(output_path=OUTPUT_PATH):
    """Baut und schreibt world_data.json atomar."""
    t0 = time.perf_counter()
    payload = build_world_payload()
    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    tmp_path = output_path + ".tmp"
    with open(tmp_path, "wb") as f:
        f.write(raw)
    os.replace(tmp_path, output_path)
    dt = time.perf_counter() - t0

    wt = payload["war_timeline"]
    print(
        f"[export_world_data] {output_path} ({len(raw) / 1024.0:.1f} KB) in {dt:.2f} s | "
        f"tracks={len(payload['tracks'])}, events={len(payload['events'])}, "
        f"cities={len(payload['cities'])}, locations={len(payload['locations'])}, "
        f"labels={len(payload['labels'])}, "
        f"battles={len(payload['battles'].get('battles', []))}, "
        f"fundstuecke={len(payload['fundstuecke'].get('items', []))}, "
        f"war_phases={len(wt.get('phases', []))}, "
        f"factions={len(wt.get('factions', {}))}"
    )
    return payload, len(raw)


if __name__ == "__main__":
    export_world_data()
