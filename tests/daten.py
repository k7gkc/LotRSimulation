#!/usr/bin/env python3
"""
Paket A.5: Datenprüfung für Orte, Wegpunkte, Zweisprachigkeit, Kalender und Zeitfenster.

Prüft:
  1. Jeder Ort und Wegpunkt aus data.py hat gültige Koordinaten für die eigene Karte.
  2. Jeder Text in i18n.py, region_names.json, region_infos.json, grenzen_ringkrieg.json,
     labels.json, city_icons.py, map_labels.py (sowie künftigen JSON-Dateien aus Paket B–D)
     liegt vollständig auf Deutsch und Englisch vor.
  3. Alle Tageszahlen in data.py und den JSON-Dateien passen exakt zu ihrem Datum (ta_calendar.py).
  4. Jedes Zeitfenster liegt innerhalb der Zeitleiste (0..MAX_DAY bzw. 0..TOTAL_RUNTIME).
  5. Benannte Orte der Web-Karte liegen im richtigen Gelände: Gebirge, Wald oder Wasser.
"""

import json
import math
import os
import re
import sys
import time

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(TESTS_DIR)
if REPO_DIR not in sys.path:
    sys.path.insert(0, REPO_DIR)

import data  # noqa: E402
import i18n  # noqa: E402
import ta_calendar  # noqa: E402


def _is_norm_xy(pt):
    return (
        isinstance(pt, (list, tuple))
        and len(pt) == 2
        and all(isinstance(v, (int, float)) and 0.0 <= float(v) <= 1.0 for v in pt)
    )


def _check_locations_and_waypoints(errors):
    loc_path = os.path.join(REPO_DIR, "locations_eigene_karte.json")
    if not os.path.isfile(loc_path):
        errors.append("locations_eigene_karte.json fehlt")
        return
    with open(loc_path, encoding="utf-8") as f:
        payload = json.load(f)

    locs = payload.get("locations", {})
    for name in data.LOCATIONS:
        if name not in locs:
            errors.append(f"Ort fehlt in locations_eigene_karte.json: {name!r}")
        elif not _is_norm_xy(locs[name]):
            errors.append(f"Ungültige Koordinaten für Ort {name!r}: {locs[name]!r}")

    # Alle benannten Wegpunkt-Listen in data.py prüfen
    wps = payload.get("waypoints", {})
    for attr in dir(data):
        if attr.isupper() and any(
            attr.startswith(p)
            for p in (
                "ROAD_", "ANDUIN_", "EMNET_", "RIVENDELL_", "MORIA_",
                "HELMS_", "ISENGARD_", "MORGAI_", "CORMALLEN_",
            )
        ):
            pts = getattr(data, attr)
            if isinstance(pts, list) and pts:
                if attr not in wps or not wps[attr]:
                    errors.append(f"Wegpunkt-Liste fehlt in locations_eigene_karte.json: {attr}")
                else:
                    for pt in wps[attr]:
                        if not _is_norm_xy(pt):
                            errors.append(f"Ungültiger Wegpunkt in {attr}: {pt!r}")
                            break

    # TPS-Rückfall prüfen
    tps = payload.get("tps_fallback")
    if not (isinstance(tps, dict) and len(tps.get("ctrl", [])) >= 15 and len(tps.get("weights", [])) == len(tps.get("ctrl", [])) + 3):
        errors.append("tps_fallback in locations_eigene_karte.json fehlt oder unvollständig")

    # Alle Etappen (legs) prüfen
    for leg_key, pts in payload.get("legs", {}).items():
        if not pts:
            errors.append(f"Leere Etappe in legs: {leg_key}")
            continue
        for pt in pts:
            if not _is_norm_xy(pt):
                errors.append(f"Ungültiger Punkt in Etappe {leg_key}: {pt!r}")
                break

    # Jeder rohe (x, y)-Keyframe in data.TRACKS muss entweder über legs, waypoints, inline_waypoints
    # oder TPS-Rückfall abgedeckt sein
    wp_keys = set()
    for list_name in wps:
        old_pts = getattr(data, list_name, None) or []
        for op in old_pts:
            wp_keys.add((round(op[0], 4), round(op[1], 4)))
    for k in payload.get("inline_waypoints", {}):
        parts = k.split(",")
        if len(parts) == 2:
            wp_keys.add((round(float(parts[0]), 4), round(float(parts[1]), 4)))

    legs = payload.get("legs", {})
    for track in data.TRACKS:
        kfs = track["keyframes"]
        i = 0
        while i < len(kfs):
            _, loc_i = kfs[i]
            if isinstance(loc_i, str):
                if loc_i not in data.LOCATIONS:
                    errors.append(f"Unbekannter Ort in TRACK {track['name']}: {loc_i!r}")
                j = i + 1
                while j < len(kfs) and not isinstance(kfs[j][1], str):
                    j += 1
                if j < len(kfs) and f"{loc_i}->{kfs[j][1]}" in legs:
                    i = j
                    continue
                i += 1
            else:
                rk = (round(loc_i[0], 4), round(loc_i[1], 4))
                if rk not in wp_keys and not tps:
                    errors.append(f"Roher Wegpunkt {loc_i} in {track['name']} hat weder Mapping noch TPS-Rückfall")
                i += 1


def _is_nonempty_text(v):
    if isinstance(v, str):
        return bool(v.strip())
    if isinstance(v, list) and v:
        return all(isinstance(x, str) and bool(x.strip()) for x in v)
    return False


def _check_bilingual_pair(obj, ctx_label, errors, de_key="de", en_key="en"):
    if not isinstance(obj, dict):
        errors.append(f"Erwartete Dict für {ctx_label}")
        return
    v_de = obj.get(de_key)
    v_en = obj.get(en_key)
    if not _is_nonempty_text(v_de):
        errors.append(f"Fehlender/leerer DE-Text ({de_key}) in {ctx_label}")
    if not _is_nonempty_text(v_en):
        errors.append(f"Fehlender/leerer EN-Text ({en_key}) in {ctx_label}")


def _check_translations(errors):
    # 1. i18n.UI: exakte Schlüsselgleichheit DE <-> EN, keine leeren Strings
    de_keys = set(i18n.UI.get("de", {}).keys())
    en_keys = set(i18n.UI.get("en", {}).keys())
    for k in sorted(de_keys - en_keys):
        errors.append(f"i18n.UI['en'] fehlt Schlüssel: {k!r}")
    for k in sorted(en_keys - de_keys):
        errors.append(f"i18n.UI['de'] fehlt Schlüssel: {k!r}")
    for lang in ("de", "en"):
        for k, v in i18n.UI.get(lang, {}).items():
            if not isinstance(v, str) or not v.strip():
                errors.append(f"i18n.UI[{lang!r}][{k!r}] ist leer")

    # 2. Filme, Gruppen, Gefallene, Orte, Ereignisse
    for ev in data.EVENTS:
        if ev[3] not in i18n.FILMS_DE:
            errors.append(f"i18n.FILMS_DE fehlt Film: {ev[3]!r}")
    for track in data.TRACKS:
        if track["name"] not in i18n.TRACK_NAMES_DE:
            errors.append(f"i18n.TRACK_NAMES_DE fehlt Gruppe: {track['name']!r}")
        for _, lbl in track.get("label", []):
            if lbl not in i18n.TRACK_NAMES_DE:
                errors.append(f"i18n.TRACK_NAMES_DE fehlt Gruppen-Label: {lbl!r}")
    for f in data.FALLEN:
        if f["name"] not in i18n.FALLEN_DE:
            errors.append(f"i18n.FALLEN_DE fehlt Gefallener: {f['name']!r}")
        else:
            fd = i18n.FALLEN_DE[f["name"]]
            for subk in ("name", "note", "with"):
                if not str(fd.get(subk, "")).strip():
                    errors.append(f"i18n.FALLEN_DE[{f['name']!r}][{subk!r}] fehlt/leer")
    for loc in data.LOCATIONS:
        if loc not in i18n.LOCATIONS_DE or not i18n.LOCATIONS_DE[loc].strip():
            errors.append(f"i18n.LOCATIONS_DE fehlt Ort: {loc!r}")
        if loc not in i18n.AT_LOCATION_DE or not i18n.AT_LOCATION_DE[loc].strip():
            errors.append(f"i18n.AT_LOCATION_DE fehlt Präposition für Ort: {loc!r}")
    if len(i18n.EVENTS_DE) != len(data.EVENTS):
        errors.append(f"i18n.EVENTS_DE Länge {len(i18n.EVENTS_DE)} != data.EVENTS {len(data.EVENTS)}")
    else:
        for idx, entry in enumerate(i18n.EVENTS_DE):
            if len(entry) != 3 or any(not str(x).strip() for x in entry):
                errors.append(f"i18n.EVENTS_DE[{idx}] unvollständig: {entry!r}")

    # 3. region_names.json
    rn_path = os.path.join(REPO_DIR, "region_names.json")
    with open(rn_path, encoding="utf-8") as f:
        rn = json.load(f)
    for sec in ("titles", "special_provinces"):
        for k, v in rn.get(sec, {}).items():
            _check_bilingual_pair(v, f"region_names.json:{sec}.{k}", errors)

    # 4. region_infos.json
    ri_path = os.path.join(REPO_DIR, "region_infos.json")
    with open(ri_path, encoding="utf-8") as f:
        ri = json.load(f)
    for sec in ("terrain_names", "culture_overrides", "descriptions"):
        for k, v in ri.get(sec, {}).items():
            _check_bilingual_pair(v, f"region_infos.json:{sec}.{k}", errors)

    # 5. grenzen_ringkrieg.json
    gr_path = os.path.join(REPO_DIR, "grenzen_ringkrieg.json")
    with open(gr_path, encoding="utf-8") as f:
        gr = json.load(f)
    for fk, fv in gr.get("factions", {}).items():
        _check_bilingual_pair(fv, f"grenzen_ringkrieg.json:factions.{fk}", errors)
    for idx, ov in enumerate(gr.get("baseline_overrides", [])):
        _check_bilingual_pair(ov, f"grenzen_ringkrieg.json:baseline_overrides[{idx}]", errors, "reason_de", "reason_en")
    for idx, ev in enumerate(gr.get("events", [])):
        _check_bilingual_pair(ev, f"grenzen_ringkrieg.json:events[{idx}].phase", errors, "phase_de", "phase_en")
        _check_bilingual_pair(ev, f"grenzen_ringkrieg.json:events[{idx}].reason", errors, "reason_de", "reason_en")

    # 6. assets/karte_stil/labels.json
    lb_path = os.path.join(REPO_DIR, "assets", "karte_stil", "labels.json")
    with open(lb_path, encoding="utf-8") as f:
        lbs = json.load(f).get("labels", [])
    for idx, lb in enumerate(lbs):
        _check_bilingual_pair(lb, f"labels.json[{idx}]", errors, "text", "en")

    # 7. city_icons.CITIES & map_labels.MORIA_CHAMBER_LABELS
    import city_icons
    import map_labels
    for idx, c in enumerate(city_icons.CITIES):
        _check_bilingual_pair(c, f"city_icons.CITIES[{idx}]", errors)
    for idx, ch in enumerate(map_labels.MORIA_CHAMBER_LABELS):
        _check_bilingual_pair(ch, f"map_labels.MORIA_CHAMBER_LABELS[{idx}]", errors)

    # 8. Künftige JSON-Dateien aus Paket B–D automatisch mitprüfen, sobald vorhanden
    for rel in ("kartenschmuck.json", "mondschrift.json", "atmosphaere.json", "weitere_wege.json", "schlachten.json", "mikro_details.json"):
        p = os.path.join(REPO_DIR, rel)
        if os.path.isfile(p):
            with open(p, encoding="utf-8") as f:
                obj = json.load(f)
            _walk_bilingual_json(obj, rel, errors)


def _walk_bilingual_json(node, path, errors):
    """Prüft rekursiv jedes Objekt mit *_de/*_en oder de/en auf Vollständigkeit."""
    if isinstance(node, dict):
        if "de" in node or "en" in node:
            _check_bilingual_pair(node, path, errors)
        for k in list(node.keys()):
            if k.endswith("_de"):
                en_k = k[:-3] + "_en"
                _check_bilingual_pair(node, f"{path}.{k[:-3]}", errors, k, en_k)
            elif k.endswith("_en"):
                de_k = k[:-3] + "_de"
                if de_k not in node:
                    errors.append(f"Fehlender DE-Gegenpart {de_k!r} in {path}")
            else:
                _walk_bilingual_json(node[k], f"{path}.{k}", errors)
    elif isinstance(node, list):
        for i, item in enumerate(node):
            _walk_bilingual_json(item, f"{path}[{i}]", errors)


def _check_dates_and_timelines(errors):
    max_day = float(data.MAX_DAY)
    total_runtime = float(data.TOTAL_RUNTIME)

    # 1. data.py EVENTS: Datum <-> Tag, Monotonie der Filmminuten, Grenzen
    prev_min = -1.0
    for idx, ev in enumerate(data.EVENTS):
        day, fm, dstr = ev[0], ev[1], ev[2]
        if not (0 <= day <= max_day):
            errors.append(f"data.EVENTS[{idx}] Tag {day} außerhalb 0..{max_day}")
        if not (0 <= fm <= total_runtime):
            errors.append(f"data.EVENTS[{idx}] Filmminute {fm} außerhalb 0..{total_runtime}")
        if fm < prev_min:
            errors.append(f"data.EVENTS[{idx}] Filmminute nicht monoton: {fm} < {prev_min}")
        prev_min = fm
        try:
            calc = ta_calendar.parse_ta_date_to_day(dstr)
            if calc != day:
                errors.append(f"data.EVENTS[{idx}] Datum {dstr!r} ergibt Tag {calc}, eingetragen ist {day}")
        except ValueError as exc:
            errors.append(f"data.EVENTS[{idx}] {exc}")

    # 2. data.py TRACKS & FALLEN Zeitfenster
    for track in data.TRACKS:
        prev_d = -1.0
        for idx, (d, _) in enumerate(track["keyframes"]):
            if not (0 <= d <= max_day):
                errors.append(f"TRACK {track['name']}[{idx}] Tag {d} außerhalb 0..{max_day}")
            if d < prev_d:
                errors.append(f"TRACK {track['name']}[{idx}] Tage nicht monoton: {d} < {prev_d}")
            prev_d = d
    for f in data.FALLEN:
        if not (0 <= f["day"] <= max_day):
            errors.append(f"FALLEN {f['name']} Tag {f['day']} außerhalb 0..{max_day}")

    # 3. JSON-Dateien mit Datum/Tag prüfen (grenzen_ringkrieg.json + künftige Pakete B–D)
    json_files = [
        "grenzen_ringkrieg.json",
        "atmosphaere.json",
        "weitere_wege.json",
        "schlachten.json",
        "mondschrift.json",
    ]
    for rel in json_files:
        p = os.path.join(REPO_DIR, rel)
        if not os.path.isfile(p):
            continue
        with open(p, encoding="utf-8") as f:
            obj = json.load(f)
        _walk_dates_json(obj, rel, max_day, total_runtime, errors)


def _walk_dates_json(node, path, max_day, total_runtime, errors):
    if isinstance(node, dict):
        # Paar (date, day)
        if "date" in node and "day" in node and isinstance(node["date"], str):
            try:
                calc = ta_calendar.parse_ta_date_to_day(node["date"])
                if calc != int(round(node["day"])):
                    errors.append(f"{path}: Datum {node['date']!r} -> Tag {calc}, aber day={node['day']}")
            except ValueError as exc:
                errors.append(f"{path}: {exc}")
        # Paare (start_date, start_day) und (end_date, end_day)
        for pref in ("start_", "end_"):
            dk, yk = pref + "date", pref + "day"
            if dk in node and yk in node and isinstance(node[dk], str):
                try:
                    calc = ta_calendar.parse_ta_date_to_day(node[dk])
                    if calc != int(round(node[yk])):
                        errors.append(f"{path}: {dk}={node[dk]!r} -> Tag {calc}, aber {yk}={node[yk]}")
                except ValueError as exc:
                    errors.append(f"{path}: {exc}")

        # Zeitfenster-Grenzen prüfen (Vorlauf-Anker wie Ausmarsch der Schwarzen Reiter aus Minas Morgul
        # ab 20. Juni 3018 = Tag -94 dürfen bei explizitem allow_pre_start=True vor Tag 0 liegen)
        min_allowed = -120.0 if node.get("allow_pre_start") else 0.0
        for k in ("day", "start_day", "end_day"):
            if k in node and isinstance(node[k], (int, float)):
                if not (min_allowed <= float(node[k]) <= max_day):
                    errors.append(f"{path}.{k}={node[k]} liegt außerhalb der Zeitleiste {int(min_allowed)}..{int(max_day)}")
        if "start_day" in node and "end_day" in node:
            if float(node["start_day"]) > float(node["end_day"]):
                errors.append(f"{path}: start_day ({node['start_day']}) > end_day ({node['end_day']})")
        if "film_minute" in node and isinstance(node["film_minute"], (int, float)):
            if not (0 <= float(node["film_minute"]) <= total_runtime):
                errors.append(f"{path}.film_minute={node['film_minute']} außerhalb 0..{int(total_runtime)}")

        for k, v in node.items():
            if isinstance(v, (dict, list)):
                _walk_dates_json(v, f"{path}.{k}", max_day, total_runtime, errors)
    elif isinstance(node, list):
        for i, item in enumerate(node):
            _walk_dates_json(item, f"{path}[{i}]", max_day, total_runtime, errors)


# Wo die benannten Orte auf der Web-Karte liegen müssen, geprüft an den gezeichneten Bergen, Bäumen und am Wasser.
# Abstände in Daten-Pixeln, der Versatz aus web/js/shore.js zählt mit. Neue Orte hier eintragen.
IN_MOUNTAINS = (
    "Carn Dûm", "West Gate", "East Gate", "Goblin-town", "Paths of the Dead", "Minas Morgul", "Cirith Ungol", "Durthang",
    "Carach Angren", "Black Gate", "Isengard", "Dunharrow", "Erech", "Eilenach", "Nardol", "Erelas", "Min-Rimmon", "Calenhad", "Halifirien",
)
AT_MOUNTAINS = ("Helm's Deep", "Rivendell", "Edoras", "Aldburg", "Minas Tirith", "Amon Dîn", "Henneth Annûn", "Barad-dûr", "Dale", "Ravenhill", "Grimslade")
AT_WATER = (
    "Grey Havens", "Forlond", "Harlond (Lindon)", "Dol Amroth", "Umbar", "Pelargir", "Linhir", "Harlond", "Osgiliath", "Cair Andros", "Tharbad",
    "Annúminas", "Lake-town", "The Carrock", "Argonath", "Ethring", "Elvenking's Halls", "Old Ford", "Ford of Bruinen", "Last Bridge",
    "Brandywine Bridge", "Sarn Ford", "Fords of Isen", "Crossings of Poros", "Rivendell",
)
IN_WOODS = ("Caras Galadhon", "Dol Guldur", "Elvenking's Halls")


def _check_sites(errors):
    """Steht jeder Ort dort, wo er hingehört? Ohne Karten-Cache entfällt die Prüfung."""
    vectors = os.path.join(REPO_DIR, ".mapcache", "web_vectors")
    paths = [os.path.join(vectors, n) for n in ("symbols.geojson", "symbols_detail.geojson", "ground.bin")]
    if not all(os.path.isfile(p) for p in paths):
        return
    sys.path.insert(0, os.path.join(REPO_DIR, "tools", "web_export"))
    from proj import lnglat_to_data
    with open(os.path.join(REPO_DIR, "web", "js", "shore.js"), encoding="utf-8") as f:
        shifts = {}
        for key, body in re.findall(r'^  "?([^":\n]+)"?: \{(.*?)\}', f.read(), re.M):
            shifts[key] = [float((re.search(rf"\b{a}: (-?[\d.]+)", body) or [0, 0])[1]) for a in ("dx", "dy")]
    places, mountains, trees = {}, [], []
    for path in paths[:2]:
        with open(path, encoding="utf-8") as f:
            for feature in json.load(f)["features"]:
                p, xy = feature["properties"], lnglat_to_data(*feature["geometry"]["coordinates"])
                if p["sprite"].startswith("mtn_"):
                    mountains.append(xy)
                elif p["sprite"].startswith("tree_"):
                    trees.append(xy)
                elif p.get("name_en") and p["sprite"].startswith(("landmark_", "icon_")):
                    dx, dy = shifts.get(p["name_en"], (0, 0))
                    places[p["name_en"]] = (xy[0] + dx, xy[1] + dy)
    with open(paths[2], "rb") as f:
        ground = f.read()

    def wet(x, y):
        i = (int(y) >> 1) * 4096 + (int(x) >> 1)
        return (ground[i >> 2] >> ((i & 3) * 2)) & 3 in (1, 2)

    def count(points, x, y, r):
        return sum(1 for a, b in points if math.hypot(a - x, b - y) < r)

    rules = (
        (IN_MOUNTAINS, "steht nicht im Gebirge", lambda x, y: count(mountains, x, y, 28) >= 1 and count(mountains, x, y, 40) >= 6),
        (AT_MOUNTAINS, "steht nicht am Gebirge", lambda x, y: count(mountains, x, y, 36) >= 1),
        (AT_WATER, "liegt nicht am Wasser", lambda x, y: any(wet(x + i, y + j) for i in range(-24, 25, 2) for j in range(-24, 25, 2) if i * i + j * j <= 576)),
        (IN_WOODS, "liegt nicht im Wald", lambda x, y: count(trees, x, y, 35) >= 8),
    )
    for names, text, ok in rules:
        for name in names:
            if name not in places:
                errors.append(f"Ort fehlt auf der Web-Karte: {name!r}")
            elif not ok(*places[name]):
                errors.append(f"{name} {text}: ({places[name][0]:.0f}, {places[name][1]:.0f})")


def _check_besiedlung(errors):
    p = os.path.join(REPO_DIR, "besiedlung.json")
    if not os.path.isfile(p):
        errors.append("besiedlung.json fehlt")
        return
    with open(p, encoding="utf-8") as f:
        cfg = json.load(f)
    stufen = cfg.get("stufen", {})
    for req in ("dicht", "duenn", "fast_leer", "verlassen"):
        if req not in stufen:
            errors.append(f"besiedlung.json fehlt Stufe {req!r}")
        else:
            _check_bilingual_pair(stufen[req].get("name"), f"besiedlung.stufen.{req}.name", errors)
            _check_bilingual_pair(stufen[req].get("beschreibung"), f"besiedlung.stufen.{req}.beschreibung", errors)

    rt_path = os.path.join(REPO_DIR, ".mapcache", "import", "region_tree.json")
    if os.path.isfile(rt_path):
        with open(rt_path, encoding="utf-8") as f:
            provs = json.load(f).get("provinces", {})
        all_keys = (
            {pv.get("c", "") for pv in provs.values()}
            | {pv.get("d", "") for pv in provs.values()}
            | {pv.get("k", "") for pv in provs.values()}
            | {pv.get("e", "") for pv in provs.values()}
        )
        for bucket in ("counties", "duchies", "kingdoms", "empires"):
            for k, st in cfg.get("zuordnung", {}).get(bucket, {}).items():
                if k not in all_keys:
                    errors.append(f"besiedlung.zuordnung.{bucket}: unbekannter CK3-Key {k!r}")
                if st not in stufen:
                    errors.append(f"besiedlung.zuordnung.{bucket}[{k!r}]: unbekannte Stufe {st!r}")

    for site in cfg.get("named_ruin_sites", []):
        _check_bilingual_pair(site.get("name"), f"besiedlung.named_ruin_sites[{site.get('id')!r}].name", errors)
        x, y = float(site.get("x", -1)), float(site.get("y", -1))
        if not (0.0 <= x <= 8192.0 and 0.0 <= y <= 5632.0):
            errors.append(f"besiedlung.named_ruin_sites[{site.get('id')!r}] außerhalb 8192x5632")


def _check_kulturland(errors):
    p = os.path.join(REPO_DIR, "kulturland.json")
    if not os.path.isfile(p):
        errors.append("kulturland.json fehlt")
        return
    with open(p, encoding="utf-8") as f:
        cfg = json.load(f)
    zones = {z.get("id"): z for z in cfg.get("zones", [])}
    for req in ("auenland", "bree_land", "rohan_fold", "pelennor", "lossarnach_lebennin"):
        if req not in zones:
            errors.append(f"kulturland.json fehlt Pflichtzone {req!r}")
    for zid, z in zones.items():
        _check_bilingual_pair(z.get("name"), f"kulturland.zones[{zid!r}].name", errors)
        _check_bilingual_pair(z.get("beschreibung"), f"kulturland.zones[{zid!r}].beschreibung", errors)
        for poly in z.get("polygons", []):
            if len(poly) < 3:
                errors.append(f"kulturland.zones[{zid!r}] Polygon < 3 Punkte")
            for pt in poly:
                if not (isinstance(pt, (list, tuple)) and len(pt) == 2 and 0.0 <= float(pt[0]) <= 8192.0 and 0.0 <= float(pt[1]) <= 5632.0):
                    errors.append(f"kulturland.zones[{zid!r}] Punkt außerhalb 8192x5632: {pt!r}")


def _check_fundstuecke(errors):
    p = os.path.join(REPO_DIR, "fundstuecke.json")
    if not os.path.isfile(p):
        errors.append("fundstuecke.json fehlt")
        return
    with open(p, encoding="utf-8") as f:
        cfg = json.load(f)
    regions = cfg.get("regions", {})
    req_regions = (
        "auenland", "bree", "wetterspitze", "bruchtal", "moria",
        "lorien", "anduin", "rohan", "gondor", "ithilien", "mordor",
    )
    for rk in req_regions:
        if rk not in regions:
            errors.append(f"fundstuecke.json fehlt Region {rk!r}")
        else:
            _check_bilingual_pair(regions[rk], f"fundstuecke.regions[{rk!r}]", errors)

    items = cfg.get("items", [])
    if len(items) < 40:
        errors.append(f"fundstuecke.json hat nur {len(items)} Einträge (< 40)")
    seen_ids = set()
    counts = {rk: 0 for rk in req_regions}
    for it in items:
        iid = it.get("id", "")
        if not iid or iid in seen_ids:
            errors.append(f"fundstuecke.json doppelte/leere id: {iid!r}")
        seen_ids.add(iid)
        rk = it.get("region", "")
        if rk in counts:
            counts[rk] += 1
        elif rk not in regions:
            errors.append(f"fundstuecke.json[{iid!r}] unbekannte region {rk!r}")
        _check_bilingual_pair(it.get("name"), f"fundstuecke.items[{iid!r}].name", errors)
        _check_bilingual_pair(it.get("text"), f"fundstuecke.items[{iid!r}].text", errors)
        for lang_k in ("de", "en"):
            txt = (it.get("text") or {}).get(lang_k, "")
            if any(q in txt for q in ("„", "“", "»", "«")):
                errors.append(f"fundstuecke.items[{iid!r}].text.{lang_k} enthält Anführungszeichen/Zitatzeichen")
        x, y = float(it.get("x", -1)), float(it.get("y", -1))
        if not (0.0 <= x <= 8192.0 and 0.0 <= y <= 5632.0):
            errors.append(f"fundstuecke.items[{iid!r}] außerhalb 8192x5632")
        if float(it.get("min_zoom", 0.0)) < 2.2:
            errors.append(f"fundstuecke.items[{iid!r}] min_zoom < 2.2")
    for rk, c in counts.items():
        if c < 3:
            errors.append(f"fundstuecke.json Region {rk!r} hat nur {c} Einträge (< 3)")


def main():
    t0 = time.perf_counter()
    errors = []
    _check_locations_and_waypoints(errors)
    _check_translations(errors)
    _check_dates_and_timelines(errors)
    _check_sites(errors)
    _check_besiedlung(errors)
    _check_kulturland(errors)
    _check_fundstuecke(errors)

    if errors:
        print(f"[A.5 Datenprüfung FEHLER] {len(errors)} Problem(e) gefunden:")
        for e in errors[:30]:
            print("  -", e)
        sys.exit(1)

    print(
        f"[A.5 Datenprüfung] Alle Orte ({len(data.LOCATIONS)}), Wegpunkte, "
        f"DE/EN-Übersetzungen, Kalenderdaten und Zeitfenster bestanden in {(time.perf_counter() - t0) * 1000:.0f} ms."
    )


if __name__ == "__main__":
    main()
