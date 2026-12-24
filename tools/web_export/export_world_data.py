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
if EXPORT_DIR not in sys.path:
    sys.path.insert(0, EXPORT_DIR)

import data as _data_mod
import i18n as _i18n_mod
import wege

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

    payload = {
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
    wege.lege_welt(payload)
    return payload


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
