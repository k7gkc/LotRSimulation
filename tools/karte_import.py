#!/usr/bin/env python3
"""
Schritt 2: Import der CK3-Kartendaten in den lokalen Cache (.mapcache/import/).

Liest ausschließlich aus dem Datenordner (ck3-kartendaten/, nur lesend) und
erzeugt daraus normierte, schnelle Raster- und Strukturdaten im Cache:
  - provinces.npy          uint16 (5632 x 8192): Provinz-ID je Pixel
  - water_mask.npy         uint8  (5632 x 8192): 0=Land, 1=Meer, 2=See, 3=Großer Fluss
  - heightmap.npy          uint16 (5632 x 8192): Höhenwerte
  - terrain_classes.npy    uint8  (5632 x 8192): dominante Geländeklasse je Landpixel
  - terrain_density.npz    uint8-Dichten je Geländeklasse (für flüssigen Karten-Zeichner)
  - rivers.json            vektorisierte Flüsse mit Breite aus rivers.png
  - region_tree.json       Provinzen, Titelhierarchie (b/c/d/k/e), DE/EN-Namen, Schwerpunkte
  - objects.json           Wunder/Burgen/Städte aus map_object_data (in PNG-Koordinaten)
  - terrain_preview.png    Vorschaubild (2048 x 1408) zur Sichtprüfung
  - manifest.json          Quelldatei-Zeitstempel & Import-Statistik

Benötigt Pillow und numpy (requirements-karte.txt).
"""

import argparse
import hashlib
import json
import os
import re
import sys
import time
from collections import deque

import numpy as np
from PIL import Image

REPO_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if REPO_DIR not in sys.path:
    sys.path.insert(0, REPO_DIR)

from map_config import IMPORT_DIR, has_map_data, resolve_map_data_dir  # noqa: E402

GELAENDE_JSON = os.path.join(REPO_DIR, "karte_gelaende.json")

# Einzelne Quelldateien für die Stand-Prüfung (manifest.json, Review F7)
_WATCHED_SOURCES = [
    "map_data/heightmap.png",
    "map_data/rivers.png",
    "map_data/provinces.png",
    "map_data/definition.csv",
    "map_data/default.map",
    "common/landed_titles/00_landed_titles.txt",
    "localization/german/lotr_titles_l_german.yml",
    "localization/english/lotr_titles_l_english.yml",
    "localization/german/culture/lotr_cultures_l_german.yml",
    "localization/german/0_german/culture/lotr_cultures_l_german.yml",
    "localization/english/culture/lotr_cultures_l_english.yml",
    "gfx/map/map_object_data/lotr_wonders.txt",
    "gfx/map/map_object_data/building_locators.txt",
]


def _dir_digest(directory, ext=".txt"):
    """Kompakter SHA-256-Fingerabdruck über Name, Größe und mtime_ns aller Dateien eines Ordners."""
    h = hashlib.sha256()
    count = 0
    if os.path.isdir(directory):
        for fname in sorted(os.listdir(directory)):
            if ext and not fname.lower().endswith(ext):
                continue
            fp = os.path.join(directory, fname)
            if os.path.isfile(fp):
                st = os.stat(fp)
                h.update(f"{fname}|{st.st_size}|{st.st_mtime_ns}\n".encode("utf-8"))
                count += 1
    return {"count": count, "sha256": h.hexdigest()}


def _terrain_masks_digest(data_dir):
    """Fingerabdruck über alle in karte_gelaende.json referenzierten Geländemasken (Review F7)."""
    h = hashlib.sha256()
    count = 0
    if os.path.isfile(GELAENDE_JSON):
        try:
            with open(GELAENDE_JSON, encoding="utf-8") as f:
                cfg = json.load(f)
            terrain_dir = os.path.join(data_dir, "gfx", "map", "terrain")
            masks = sorted({
                m for info in cfg.get("klassen", {}).values()
                for m in info.get("masken", ())
            })
            for mname in masks:
                mp = os.path.join(terrain_dir, mname)
                if os.path.isfile(mp):
                    st = os.stat(mp)
                    h.update(f"{mname}|{st.st_size}|{st.st_mtime_ns}\n".encode("utf-8"))
                    count += 1
                else:
                    h.update(f"{mname}|MISSING\n".encode("utf-8"))
        except (OSError, ValueError):
            h.update(b"GELAENDE_JSON_ERR")
    return {"count": count, "sha256": h.hexdigest()}


def _source_signature(data_dir):
    sig = {}
    for rel in _WATCHED_SOURCES:
        p = os.path.join(data_dir, rel)
        if os.path.isfile(p):
            st = os.stat(p)
            sig[rel] = {"mtime_ns": st.st_mtime_ns, "size": st.st_size}
    sig["history/titles/*.txt"] = _dir_digest(os.path.join(data_dir, "history", "titles"), ".txt")
    sig["history/provinces/*.txt"] = _dir_digest(os.path.join(data_dir, "history", "provinces"), ".txt")
    sig["gfx/map/terrain/*"] = _terrain_masks_digest(data_dir)
    if os.path.isfile(GELAENDE_JSON):
        st = os.stat(GELAENDE_JSON)
        sig["_karte_gelaende.json"] = {"mtime_ns": st.st_mtime_ns, "size": st.st_size}
    return sig


def _is_up_to_date(data_dir, out_dir):
    mf = os.path.join(out_dir, "manifest.json")
    if not os.path.isfile(mf):
        return False
    try:
        with open(mf, encoding="utf-8") as f:
            old = json.load(f)
    except (OSError, ValueError):
        return False
    required = [
        "provinces.npy", "water_mask.npy", "heightmap.npy",
        "terrain_classes.npy", "terrain_density.npz",
        "rivers.json", "region_tree.json", "objects.json", "title_history.json",
    ]
    if not all(os.path.isfile(os.path.join(out_dir, r)) for r in required):
        return False
    return old.get("sources") == _source_signature(data_dir)


# --------------------------------------------------------------------------- 1. default.map & definition.csv
def parse_default_map(path):
    with open(path, encoding="utf-8-sig", errors="replace") as f:
        txt = f.read()

    def collect(key):
        out = set()
        for m in re.finditer(rf"^\s*{key}\s*=\s*(RANGE|LIST)\s*\{{\s*([^}}]+)\}}", txt, re.M | re.I):
            nums = [int(x) for x in re.findall(r"\d+", m.group(2))]
            if m.group(1).upper() == "RANGE" and len(nums) >= 2:
                out.update(range(nums[0], nums[1] + 1))
            else:
                out.update(nums)
        return out

    return {
        "sea": collect("sea_zones") | collect("impassable_seas"),
        "lakes": collect("lakes"),
        "rivers": collect("river_provinces"),
        "impassable": collect("impassable_mountains"),
    }


def parse_definition_csv(path):
    """Gibt (color_lut uint16[2^24], provinces dict[pid -> short_name]) zurück."""
    lut = np.zeros(1 << 24, dtype=np.uint16)
    names = {}
    with open(path, encoding="utf-8-sig", errors="replace") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            parts = line.split(";")
            if len(parts) < 4 or not parts[0].isdigit():
                continue
            pid = int(parts[0])
            r, g, b = int(parts[1]), int(parts[2]), int(parts[3])
            lut[(r << 16) | (g << 8) | b] = pid
            names[pid] = parts[4].strip() if len(parts) > 4 else ""
    return lut, names


# --------------------------------------------------------------------------- 2. Localization & Landed Titles
def parse_localization_yml(path):
    loc = {}
    if not os.path.isfile(path):
        return loc
    # Format: key:0 "Wert" oder key: "Wert" (Kommentare nach schließendem ")
    pat = re.compile(r'^\s*([A-Za-z0-9_.-]+):\d*\s+"((?:[^"\\]|\\.)*)"')
    with open(path, encoding="utf-8-sig", errors="replace") as f:
        for line in f:
            m = pat.match(line)
            if m:
                val = m.group(2).replace('\\"', '"').replace("\\n", " ").strip()
                loc[m.group(1)] = val
    return loc


def _tokenize_pdx(text):
    """Zerlegt Paradox-Skript in Tokens (Kommentare entfernt, Operatoren intakt)."""
    lines = []
    for line in text.splitlines():
        pos = line.find("#")
        if pos >= 0:
            line = line[:pos]
        lines.append(line)
    cleaned = "\n".join(lines)
    return re.findall(r'"[^"]*"|\{|\}|>=|<=|!=|==|\?=|=|<|>|[^\s\{\}=<>!]+', cleaned)


def parse_landed_titles(path, loc_de, loc_en):
    """
    Parst common/landed_titles/00_landed_titles.txt und liefert:
      - titles: {title_id: {tier, parent, name_de, name_en, cultural_names, color, province?}}
      - prov_to_barony: {pid_int: b_title_id}
    """
    with open(path, encoding="utf-8-sig", errors="replace") as f:
        tokens = _tokenize_pdx(f.read())

    tier_prefixes = ("h_", "e_", "k_", "d_", "c_", "b_")
    tier_order = {"h": 0, "e": 1, "k": 2, "d": 3, "c": 4, "b": 5}
    titles = {}
    prov_to_barony = {}

    def get_names(tid):
        de = loc_de.get(tid) or loc_en.get(tid) or tid.split("_", 1)[-1].replace("_", " ").title()
        en = loc_en.get(tid) or loc_de.get(tid) or tid.split("_", 1)[-1].replace("_", " ").title()
        return de, en

    n = len(tokens)

    def skip_block(idx):
        # idx zeigt auf '{'
        depth = 0
        while idx < n:
            if tokens[idx] == "{":
                depth += 1
            elif tokens[idx] == "}":
                depth -= 1
                if depth == 0:
                    return idx + 1
            idx += 1
        return idx

    def parse_cultural_names(idx):
        # idx zeigt auf '{'
        cnames = {}
        idx += 1
        depth = 1
        while idx < n and depth > 0:
            tok = tokens[idx]
            if tok == "}":
                depth -= 1
                idx += 1
                break
            if tok == "{":
                depth += 1
                idx += 1
                continue
            if idx + 2 < n and tokens[idx + 1] == "=" and depth == 1:
                k = tok
                v = tokens[idx + 2].strip('"')
                if v != "{":
                    cnames[k] = {
                        "key": v,
                        "de": loc_de.get(v, ""),
                        "en": loc_en.get(v, ""),
                    }
                    idx += 3
                    continue
            idx += 1
        return cnames, idx

    def parse_color(idx):
        # idx zeigt auf '{' (oder 'rgb'/'hsv' gefolgt von '{')
        is_hsv = False
        if idx < n and tokens[idx] in ("hsv", "hsv360", "rgb"):
            is_hsv = tokens[idx].startswith("hsv")
            idx += 1
        if idx >= n or tokens[idx] != "{":
            return None, idx
        vals = []
        idx += 1
        while idx < n and tokens[idx] != "}":
            try:
                vals.append(float(tokens[idx]))
            except ValueError:
                pass
            idx += 1
        if idx < n and tokens[idx] == "}":
            idx += 1
        if not is_hsv and len(vals) >= 3:
            if max(vals[:3]) <= 1.0:
                return [int(round(v * 255)) for v in vals[:3]], idx
            return [int(round(v)) for v in vals[:3]], idx
        return None, idx

    def parse_title_block(idx, parent_id):
        # idx zeigt auf '{' des Titels (oder Root-Ebene wenn parent_id is None)
        if parent_id is not None:
            idx += 1  # '{' überspringen
        parent_rank = tier_order[parent_id[0]] if parent_id else -1
        while idx < n:
            tok = tokens[idx]
            if tok == "}":
                return idx + 1
            if tok == "{":
                idx = skip_block(idx)
                continue
            if idx + 2 < n and tokens[idx + 1] in ("=", ">=", "<=", "!=", "==", "?=", "<", ">"):
                key = tok
                op = tokens[idx + 1]
                val = tokens[idx + 2]
                if op == "=" and val == "{":
                    if key.startswith(tier_prefixes) and tier_order[key[0]] > parent_rank:
                        tier = key[0]
                        de, en = get_names(key)
                        titles[key] = {
                            "tier": tier,
                            "parent": parent_id,
                            "name_de": de,
                            "name_en": en,
                        }
                        idx = parse_title_block(idx + 2, key)
                    elif key == "cultural_names" and parent_id is not None:
                        cnames, idx = parse_cultural_names(idx + 2)
                        if cnames:
                            titles[parent_id]["cultural_names"] = cnames
                    elif key == "color" and parent_id is not None:
                        col, idx = parse_color(idx + 2)
                        if col:
                            titles[parent_id]["color"] = col
                    else:
                        idx = skip_block(idx + 2)
                elif op == "=" and key == "color" and val in ("hsv", "hsv360", "rgb") and idx + 3 < n and tokens[idx + 3] == "{":
                    col, idx = parse_color(idx + 2)
                    if col and parent_id is not None:
                        titles[parent_id]["color"] = col
                elif val in ("hsv", "hsv360", "rgb") and idx + 3 < n and tokens[idx + 3] == "{":
                    idx = skip_block(idx + 3)
                else:
                    if op == "=" and key == "province" and parent_id is not None and val.isdigit():
                        pid = int(val)
                        titles[parent_id]["province"] = pid
                        prov_to_barony[pid] = parent_id
                    elif op == "=" and key == "landless" and val == "yes" and parent_id is not None:
                        titles[parent_id]["landless"] = True
                    idx += 3
            else:
                idx += 1
        return idx

    parse_title_block(0, None)
    return titles, prov_to_barony


def import_province_cultures(data_dir):
    """Liest Kultur & Siedlungstyp (holding) je Provinz zu Tag 0 (7051.9.23) aus history/provinces/*.txt."""
    pdir = os.path.join(data_dir, "history", "provinces")
    if not os.path.isdir(pdir):
        return {}, {}
    date_pat = re.compile(r"^(\d{3,4})\.(\d{1,2})\.(\d{1,2})$")
    prov_meta = {}

    for fname in sorted(os.listdir(pdir)):
        if not fname.endswith(".txt"):
            continue
        with open(os.path.join(pdir, fname), encoding="utf-8-sig", errors="replace") as f:
            tokens = _tokenize_pdx(f.read())
        n = len(tokens)
        i = 0

        def skip_b(idx):
            depth = 0
            while idx < n:
                if tokens[idx] == "{":
                    depth += 1
                elif tokens[idx] == "}":
                    depth -= 1
                    if depth == 0:
                        return idx + 1
                idx += 1
            return idx

        while i < n:
            if i + 2 < n and tokens[i].isdigit() and tokens[i + 1] == "=" and tokens[i + 2] == "{":
                pid = int(tokens[i])
                i += 3
                base_c, base_h = None, None
                dated = []
                while i < n and tokens[i] != "}":
                    if i + 2 < n and tokens[i + 1] == "=":
                        k, v = tokens[i], tokens[i + 2]
                        if v == "{":
                            dm = date_pat.match(k)
                            if dm:
                                y, mo, da = int(dm.group(1)), int(dm.group(2)), int(dm.group(3))
                                i += 3
                                dc, dh = None, None
                                depth = 1
                                while i < n and depth > 0:
                                    t = tokens[i]
                                    if t == "}":
                                        depth -= 1; i += 1; break
                                    if t == "{":
                                        depth += 1; i += 1; continue
                                    if depth == 1 and i + 2 < n and tokens[i + 1] == "=":
                                        if tokens[i + 2] == "{":
                                            i = skip_b(i + 2); continue
                                        if t == "culture":
                                            dc = tokens[i + 2].strip('"')
                                        elif t == "holding":
                                            dh = tokens[i + 2].strip('"')
                                        i += 3; continue
                                    i += 1
                                if (y, mo, da) <= (7051, 9, 23) and (dc or dh):
                                    dated.append(((y, mo, da), dc, dh))
                                continue
                            else:
                                i = skip_b(i + 2); continue
                        else:
                            if k == "culture":
                                base_c = v.strip('"')
                            elif k == "holding":
                                base_h = v.strip('"')
                            i += 3; continue
                    i += 1
                if i < n and tokens[i] == "}":
                    i += 1
                dated.sort(key=lambda e: e[0])
                cur_c, cur_h = base_c, base_h
                for _, dc, dh in dated:
                    if dc: cur_c = dc
                    if dh: cur_h = dh
                if cur_c or cur_h:
                    prov_meta[pid] = (cur_c or "", cur_h or "")
            else:
                i += 1

    # Kulturnamen (DE / EN) aus localization/*/culture/lotr_cultures_l_*.yml laden
    loc_c_de = {}
    for rel in ("localization/german/culture/lotr_cultures_l_german.yml",
                "localization/german/0_german/culture/lotr_cultures_l_german.yml"):
        loc_c_de.update(parse_localization_yml(os.path.join(data_dir, rel)))
    loc_c_en = parse_localization_yml(os.path.join(data_dir, "localization/english/culture/lotr_cultures_l_english.yml"))

    used_cultures = {c for c, _ in prov_meta.values() if c}
    cultures = {}
    for cid in sorted(used_cultures):
        de = (loc_c_de.get(f"{cid}_collective_noun")
              or loc_c_de.get(cid)
              or loc_c_en.get(f"{cid}_collective_noun")
              or loc_c_en.get(cid)
              or cid.replace("_", " ").title())
        en = (loc_c_en.get(f"{cid}_collective_noun")
              or loc_c_en.get(cid)
              or cid.replace("_", " ").title())
        cultures[cid] = {"de": de, "en": en}
    return prov_meta, cultures


def build_province_chains(pids_grid, def_names, default_sets, titles, prov_to_barony, loc_de, loc_en):
    """Berechnet Schwerpunkte, Flächen und vollständige Titelketten je Provinz."""
    h, w = pids_grid.shape
    max_pid = int(pids_grid.max())

    flat = pids_grid.ravel()
    counts = np.bincount(flat, minlength=max_pid + 1)

    # Speicherschonend zeilenweise Schwerpunkte akkumulieren
    sum_x = np.zeros(max_pid + 1, dtype=np.float64)
    sum_y = np.zeros(max_pid + 1, dtype=np.float64)
    x_coords = np.arange(w, dtype=np.float64)
    for row in range(h):
        r_pids = pids_grid[row]
        sum_x += np.bincount(r_pids, weights=x_coords, minlength=max_pid + 1)
        sum_y += np.bincount(r_pids, minlength=max_pid + 1) * row

    provinces = {}
    all_pids = set(def_names.keys()) | set(np.nonzero(counts)[0].tolist())
    for pid in sorted(all_pids):
        if pid == 0:
            continue
        if pid in default_sets["sea"]:
            kind = "sea"
        elif pid in default_sets["lakes"]:
            kind = "lake"
        elif pid in default_sets["rivers"]:
            kind = "river"
        elif pid in default_sets["impassable"]:
            kind = "impassable"
        else:
            kind = "land"

        entry = {
            "short": def_names.get(pid, ""),
            "kind": kind,
            "px": int(counts[pid]) if pid <= max_pid else 0,
        }
        if entry["px"] > 0:
            entry["cx"] = round(float(sum_x[pid] / entry["px"]), 1)
            entry["cy"] = round(float(sum_y[pid] / entry["px"]), 1)

        # Kette bis zum Kaiserreich aufbauen (zyklussicher)
        b_id = prov_to_barony.get(pid)
        seen = set()
        if b_id:
            cur = b_id
            while cur and cur in titles and cur not in seen:
                seen.add(cur)
                t = titles[cur]
                entry[t["tier"]] = cur
                cur = t.get("parent")
        provinces[str(pid)] = entry

    return {
        "width": w,
        "height": h,
        "provinces": provinces,
        "titles": titles,
    }


# --------------------------------------------------------------------------- 3. Flüsse aus rivers.png vektorisieren
def vectorize_rivers(rivers_path):
    """
    Extrahiert Flüsse aus CK3 rivers.png (Palettenbild, 8192 x 5632).
    Indizes:
      0 = Quelle, 1 = Zusammenfluss, 2 = Gabelung
      4..11 = Flussbreite (4 schmal .. 11 breit)
      12..15 = Neben-/Sumpfarme
      255 = Hintergrund
    Gibt Liste von Polylinien [{"points": [[x, y], ...], "widths": [w, ...]}] zurück.
    """
    rv = np.array(Image.open(rivers_path))
    h, w = rv.shape

    # Fluss-Pixel (alles außer Hintergrund 254/255)
    ys, xs = np.nonzero(rv < 250)
    vals = rv[ys, xs]

    # Breite-Mapping je Palettenindex
    width_map = {
        0: 1, 1: 2, 2: 1,
        3: 1, 4: 1, 5: 2, 6: 3, 7: 4, 8: 5, 9: 6, 10: 7, 11: 8,
        12: 1, 13: 1, 14: 2, 15: 2,
    }

    # Pixel-Lookup als Dict (x, y) -> val (ca. 262k Pixel -> sehr schnell in Python)
    pix = {}
    for x, y, v in zip(xs.tolist(), ys.tolist(), vals.tolist()):
        pix[(x, y)] = int(v)

    # 4-Nachbarschaft hat Vorrang; diagonale Nachbarn nur zulassen, wenn keiner
    # der beiden gemeinsamen orthogonalen Nachbarn ein Flusspixel ist (verhindert
    # 2x2-Dreiecke, die jeden Fluss in 2-Pixel-Stücke zerreißen würden).
    ortho4 = [(-1, 0), (1, 0), (0, -1), (0, 1)]
    diag4 = [(-1, -1), (1, -1), (-1, 1), (1, 1)]

    neighbors = {}
    for (x, y) in pix:
        nbs = []
        for dx, dy in ortho4:
            q = (x + dx, y + dy)
            if q in pix:
                nbs.append(q)
        for dx, dy in diag4:
            q = (x + dx, y + dy)
            if q in pix and (x + dx, y) not in pix and (x, y + dy) not in pix:
                nbs.append(q)
        neighbors[(x, y)] = nbs

    # Verhindere 2x2-Dreiecksschleifen, indem bei Verfolgung besuchte Kanten markiert werden.
    # Starte bevorzugt bei Quellen (0), dann bei Endpunkten (deg==1), dann bei Kreuzungen (deg>=3).
    visited_edges = set()
    visited_pix = set()
    polylines = []

    def edge_key(a, b):
        return (a, b) if a < b else (b, a)

    # Priorisierte Startpunkte
    starts = []
    for p, v in pix.items():
        deg = len(neighbors[p])
        if v == 0:
            starts.append((0, p))
        elif deg == 1:
            starts.append((1, p))
        elif v in (1, 2) or deg >= 3:
            starts.append((2, p))
    starts.sort(key=lambda t: t[0])

    def trace_from(start, first_nb):
        pts = [start, first_nb]
        visited_edges.add(edge_key(start, first_nb))
        visited_pix.add(start)
        visited_pix.add(first_nb)
        prev, cur = start, first_nb
        while True:
            # Stopp an expliziten Kreuzungen (außer direkt am Start)
            nbs = neighbors[cur]
            cand = [q for q in nbs if q != prev and edge_key(cur, q) not in visited_edges]
            if not cand:
                break
            if len(nbs) >= 3 and len(pts) > 2:
                # An echter Verzweigung abbrechen, damit ein sauberer Ast entsteht;
                # außer es gibt genau 1 unbesuchten Weiterweg mit ähnlicher Richtung
                if len(cand) > 1:
                    break
            # Wähle den Nachbarn mit kleinstem Richtungswechsel (bevorzugt unbesucht)
            dx0, dy0 = cur[0] - prev[0], cur[1] - prev[1]
            best = None
            best_score = -1e9
            for q in cand:
                dx1, dy1 = q[0] - cur[0], q[1] - cur[1]
                dot = dx0 * dx1 + dy0 * dy1
                unvis = 10 if q not in visited_pix else 0
                ortho = 1 if (dx1 == 0 or dy1 == 0) else 0
                score = unvis + dot * 2 + ortho
                if score > best_score:
                    best_score = score
                    best = q
            if best is None:
                break
            visited_edges.add(edge_key(cur, best))
            if best in visited_pix and len(pts) > 3:
                pts.append(best)
                break
            visited_pix.add(best)
            pts.append(best)
            prev, cur = cur, best
            if len(pts) > 20000:
                break
        return pts

    for _, sp in starts:
        for nb in neighbors[sp]:
            if edge_key(sp, nb) in visited_edges:
                continue
            pts = trace_from(sp, nb)
            if len(pts) >= 2:
                polylines.append(pts)

    # Eventuelle Rest-Schleifen einsammeln
    for p in pix:
        if p in visited_pix:
            continue
        for nb in neighbors[p]:
            if edge_key(p, nb) not in visited_edges:
                pts = trace_from(p, nb)
                if len(pts) >= 2:
                    polylines.append(pts)

    # Douglas-Peucker-Vereinfachung (Toleranz 0.9 px) für kompakte, glatte Flüsse
    def dp_simplify(pts, ws, eps=0.9):
        if len(pts) <= 2:
            return pts, ws
        # Iterativ, um Rekursionstiefe zu vermeiden
        keep = [False] * len(pts)
        keep[0] = keep[-1] = True
        stack = [(0, len(pts) - 1)]
        while stack:
            i0, i1 = stack.pop()
            if i1 <= i0 + 1:
                continue
            ax, ay = pts[i0]
            bx, by = pts[i1]
            dx, dy = bx - ax, by - ay
            l2 = dx * dx + dy * dy
            max_d = -1.0
            idx = -1
            for k in range(i0 + 1, i1):
                px, py = pts[k]
                if l2 == 0:
                    d2 = (px - ax) ** 2 + (py - ay) ** 2
                else:
                    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / l2))
                    qx, qy = ax + t * dx, ay + t * dy
                    d2 = (px - qx) ** 2 + (py - qy) ** 2
                if d2 > max_d:
                    max_d = d2
                    idx = k
            if max_d > eps * eps and idx >= 0:
                keep[idx] = True
                stack.append((i0, idx))
                stack.append((idx, i1))
        out_p = [pts[i] for i, k in enumerate(keep) if k]
        out_w = [ws[i] for i, k in enumerate(keep) if k]
        return out_p, out_w

    result = []
    for pts in polylines:
        raw_w = [width_map.get(pix[p], 1) for p in pts]
        sp, sw = dp_simplify(pts, raw_w, eps=0.85)
        if len(sp) >= 2:
            result.append({
                "points": [[int(x), int(y)] for x, y in sp],
                "widths": [int(v) for v in sw],
            })

    return {
        "width": w,
        "height": h,
        "count": len(result),
        "rivers": result,
    }


# --------------------------------------------------------------------------- 4. Geländemasken zusammenfassen
def import_terrain_classes(data_dir, land_mask, heightmap):
    with open(GELAENDE_JSON, encoding="utf-8") as f:
        cfg = json.load(f)

    terrain_dir = os.path.join(data_dir, "gfx", "map", "terrain")
    h, w = land_mask.shape
    densities = {}
    scores = {}
    class_ids = {}

    for cname, info in cfg["klassen"].items():
        cid = int(info["id"])
        weight = float(info.get("gewicht", 1.0))
        class_ids[cname] = cid
        if cname == "ebene":
            continue
        acc = np.zeros((h, w), dtype=np.uint8)
        loaded = 0
        for mname in info["masken"]:
            mp = os.path.join(terrain_dir, mname)
            if not os.path.isfile(mp):
                continue
            arr = np.array(Image.open(mp))
            if arr.ndim == 3:
                arr = arr[:, :, 0]
            np.maximum(acc, arr, out=acc)
            loaded += 1
        acc[~land_mask] = 0
        densities[cname] = acc
        scores[cname] = (acc.astype(np.float32) * weight)
        print(f"  [Gelände] {cname:16s}: {loaded:2d} Masken -> {(acc > 40).sum():9d} px")

    # Gebirgs-Dichte zusätzlich leicht durch hohe Lagen aus heightmap stützen
    # (hohe Kämme über ~32000 sind auch dort Gebirge, wo Masken dünner sind)
    high_ridge = np.clip((heightmap.astype(np.float32) - 29000.0) / 14000.0 * 255.0, 0, 255).astype(np.uint8)
    high_ridge[~land_mask] = 0
    np.maximum(densities["gebirge"], high_ridge, out=densities["gebirge"])
    scores["gebirge"] = np.maximum(scores["gebirge"], high_ridge.astype(np.float32) * 1.1)

    # Dominante Klasse je Pixel bestimmen (Standard: ebene = 0)
    best_score = np.full((h, w), 45.0, dtype=np.float32)
    dom = np.zeros((h, w), dtype=np.uint8)
    for cname in cfg["klassen_reihenfolge"]:
        if cname == "ebene":
            continue
        cid = class_ids[cname]
        sc = scores[cname]
        mask = sc > best_score
        dom[mask] = cid
        best_score[mask] = sc[mask]
    dom[~land_mask] = 255  # Wasser

    return dom, densities, class_ids


def save_terrain_preview(out_path, dom, water_mask, heightmap):
    """Erzeugt ein 2048x1408-Vorschaubild der Geländeklassen zur Sichtprüfung."""
    # Downsample 4x
    d4 = dom[::4, ::4]
    w4 = water_mask[::4, ::4]
    h4 = heightmap[::4, ::4]

    palette = {
        0: (218, 210, 180),  # ebene
        1: (224, 206, 134),  # ackerland
        2: (196, 182, 140),  # steppe
        3: (232, 204, 152),  # wueste
        4: (116, 134, 98),   # sumpf
        5: (98, 138, 82),    # wald_laub
        6: (56, 98, 66),     # wald_nadel
        7: (42, 118, 68),    # wald_dschungel
        8: (166, 148, 118),  # huegel
        9: (118, 100, 88),   # gebirge
        10: (238, 240, 244), # schnee
        11: (88, 66, 62),    # vulkan
    }
    rgb = np.zeros((d4.shape[0], d4.shape[1], 3), dtype=np.uint8)
    for cid, col in palette.items():
        rgb[d4 == cid] = col
    rgb[w4 == 1] = (118, 146, 152)  # Meer
    rgb[w4 == 2] = (102, 138, 154)  # Seen
    rgb[w4 == 3] = (92, 132, 150)   # Große Flüsse

    # Dezentes Relief für leichtere Orientierung
    gy, gx = np.gradient(h4.astype(np.float32) / 65535.0)
    shade = np.clip(1.0 - (gx + gy) * 14.0, 0.72, 1.18)
    shade[w4 > 0] = 1.0
    rgb = np.clip(rgb.astype(np.float32) * shade[:, :, None], 0, 255).astype(np.uint8)
    try:
        Image.fromarray(rgb).save(out_path)
    except PermissionError:
        pass  # Vorschau evtl. gerade geöffnet; bestehende Datei beibehalten


# --------------------------------------------------------------------------- 5. Kartenobjekte (Wunder & Gebäude)
def import_map_objects(data_dir, map_h):
    """Liest Wunder (lotr_wonders.txt) und Gebäude-Anker (building_locators.txt)."""
    wonders = {}
    wp = os.path.join(data_dir, "gfx", "map", "map_object_data", "lotr_wonders.txt")
    if os.path.isfile(wp):
        with open(wp, encoding="utf-8-sig", errors="replace") as f:
            txt = f.read()
        # Blöcke: name="..." ... transform="x y z ..."
        for m in re.finditer(
            r'object\s*=\s*\{[^{}]*?name\s*=\s*"([^"]+)"[^{}]*?transform\s*=\s*"([^"]+)"',
            txt,
            re.S,
        ):
            name = m.group(1)
            nums = [float(v) for v in re.findall(r"[-+]?\d*\.?\d+", m.group(2))]
            if len(nums) >= 3:
                x, z = nums[0], nums[2]
                y_png = map_h - z
                wonders[name] = [round(x, 1), round(y_png, 1)]

    buildings = {}
    bp = os.path.join(data_dir, "gfx", "map", "map_object_data", "building_locators.txt")
    if os.path.isfile(bp):
        with open(bp, encoding="utf-8-sig", errors="replace") as f:
            txt = f.read()
        for m in re.finditer(
            r'id\s*=\s*(\d+)\s+position\s*=\s*\{\s*([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s*\}',
            txt,
        ):
            pid = m.group(1)
            x, z = float(m.group(2)), float(m.group(4))
            y_png = map_h - z
            buildings[pid] = [round(x, 1), round(y_png, 1)]

    return {"wonders": wonders, "buildings": buildings}


# --------------------------------------------------------------------------- 5b. Besitzverhältnisse (history/titles)
def _mod_date_to_day(y, m, d):
    """
    Rechnet ein CK3-Mod-Datum (Jahr - 4033 = T.A.) in Simulationstage ab Tag 0
    (23. September 3018 = 7051.9.23) um.
    """
    import datetime
    # Verwende reales Kalenderjahr (3018 -> 2018, 3019 -> 2019, beide keine Schaltjahre;
    # 29. Feb kommt im Datenmodell vor -> sicher abfangen).
    ta_y = y - 4033
    m = max(1, min(12, m))
    d = max(1, min(31, d))
    # Monatstage im normalen Jahr (Tolkien/data.py hat 29. Feb 3019 als Tag 159 -> einfaches 365-Tage-Raster)
    # Tag 0 = 23.09.3018, Tag 156 = 26.02.3019, Tag 159 = 29.02.3019, Tag 162 = 02.03.3019, Tag 222 = 01.05.3019
    # Präzise über Gregorianisch (2020 als Schaltjahr für 3019? 2018-09-23 bis 2019-05-01 = 220 Tage;
    # data.py zählt Tag 0 = Sep 23, Tag 156 = Feb 26, Tag 159 = Feb 29, Tag 162 = Mar 2, Tag 175 = Mar 15, Tag 185 = Mar 25, Tag 222 = May 1).
    # Ab 1. März 3019: Mar 2 = 162 -> Mar 1 = 161, Apr 1 = 192, May 1 = 222!
    if ta_y == 3019 and m >= 3:
        cum = {3: 160, 4: 191, 5: 221, 6: 252, 7: 282, 8: 313, 9: 344, 10: 374, 11: 405, 12: 435}
        return cum[m] + d
    if ta_y == 3019 and m == 2:
        return 130 + d  # Feb 26 -> 156, Feb 29 -> 159
    if ta_y == 3019 and m == 1:
        return 99 + d   # Jan 1 -> 100, Jan 15 -> 114, Jan 17 -> 116
    if ta_y == 3018 and m >= 9:
        cum = {9: -23, 10: 7, 11: 38, 12: 68}
        return cum[m] + d  # Sep 23 -> 0, Oct 6 -> 13, Oct 20 -> 27, Dec 25 -> 93
    # Außerhalb des Ringkriegs grob in Tagen relativ zu 3018.9.23
    return (ta_y - 3018) * 365 + (m - 9) * 30 + (d - 23)


def import_title_history(data_dir):
    """
    Parst history/titles/*.txt und extrahiert für jeden Titel:
      - Ausgangszustand (holder, liege) am Tag 0 (7051.9.23 = 23.09.3018)
      - alle datierten Änderungen während des Ringkriegs (Tag 0..230 = 7051.9.23..7052.5.10)
    """
    hdir = os.path.join(data_dir, "history", "titles")
    if not os.path.isdir(hdir):
        return {"baseline": {}, "events": []}

    date_pat = re.compile(r"^(\d{3,4})\.(\d{1,2})\.(\d{1,2})$")
    baseline = {}
    war_events = []

    for fname in sorted(os.listdir(hdir)):
        if not fname.endswith(".txt"):
            continue
        fp = os.path.join(hdir, fname)
        with open(fp, encoding="utf-8-sig", errors="replace") as f:
            tokens = _tokenize_pdx(f.read())
        n = len(tokens)
        i = 0

        def skip_b(idx):
            depth = 0
            while idx < n:
                if tokens[idx] == "{":
                    depth += 1
                elif tokens[idx] == "}":
                    depth -= 1
                    if depth == 0:
                        return idx + 1
                idx += 1
            return idx

        while i < n:
            if i + 2 < n and tokens[i + 1] == "=" and tokens[i + 2] == "{" and tokens[i].startswith(("h_", "e_", "k_", "d_", "c_", "b_")):
                tid = tokens[i]
                i += 3
                entries = []
                while i < n and tokens[i] != "}":
                    if i + 2 < n and tokens[i + 1] == "=" and tokens[i + 2] == "{":
                        dm = date_pat.match(tokens[i])
                        if dm:
                            y, mo, da = int(dm.group(1)), int(dm.group(2)), int(dm.group(3))
                            i += 3
                            holder = None
                            liege = None
                            depth = 1
                            while i < n and depth > 0:
                                t = tokens[i]
                                if t == "}":
                                    depth -= 1
                                    i += 1
                                    break
                                if t == "{":
                                    depth += 1
                                    i += 1
                                    continue
                                if depth == 1 and i + 2 < n and tokens[i + 1] == "=":
                                    k, v = t, tokens[i + 2]
                                    if v == "{":
                                        i = skip_b(i + 2)
                                        continue
                                    if k == "holder":
                                        holder = v.strip('"')
                                    elif k == "liege":
                                        liege = v.strip('"')
                                    i += 3
                                    continue
                                i += 1
                            if holder is not None or liege is not None:
                                entries.append(((y, mo, da), holder, liege))
                            continue
                        else:
                            i = skip_b(i + 2)
                            continue
                    i += 1
                if i < n and tokens[i] == "}":
                    i += 1

                if not entries:
                    continue
                entries.sort(key=lambda e: e[0])
                cur_holder = None
                cur_liege = None
                for (y, mo, da), h_val, l_val in entries:
                    if (y, mo, da) <= (7051, 9, 23):
                        if h_val is not None:
                            cur_holder = h_val
                        if l_val is not None:
                            cur_liege = l_val
                    elif (y, mo, da) <= (7052, 5, 10):
                        day = _mod_date_to_day(y, mo, da)
                        ev = {
                            "day": day,
                            "date": f"{y}.{mo}.{da}",
                            "title": tid,
                            "source": f"history/titles/{fname}",
                        }
                        if h_val is not None:
                            ev["holder"] = h_val
                        if l_val is not None:
                            ev["liege"] = l_val
                        war_events.append(ev)
                if cur_holder is not None or cur_liege is not None:
                    baseline[tid] = {"holder": cur_holder, "liege": cur_liege}
            else:
                i += 1

    war_events.sort(key=lambda e: (e["day"], e["title"]))
    return {"baseline": baseline, "events": war_events}


# --------------------------------------------------------------------------- Hauptprogramm
def run_import(data_dir, out_dir=IMPORT_DIR, force=False):
    if not has_map_data(data_dir):
        print(f"[Import] Fehler: Datenordner ungültig oder fehlt: {data_dir}", file=sys.stderr)
        return 1

    os.makedirs(out_dir, exist_ok=True)
    if not force and _is_up_to_date(data_dir, out_dir):
        print(f"[Import] Cache ist aktuell ({out_dir}). Mit --force neu importieren.")
        return 0

    t0 = time.perf_counter()
    print(f"[Import] Quelle: {data_dir}")
    print(f"[Import] Ziel:   {out_dir}")

    # 1. default.map & definition.csv
    print("[Import] 1/6 Lese default.map und definition.csv ...")
    default_sets = parse_default_map(os.path.join(data_dir, "map_data", "default.map"))
    color_lut, def_names = parse_definition_csv(os.path.join(data_dir, "map_data", "definition.csv"))

    # 2. provinces.png -> uint16 Raster + Land/Meer/Seen/Große Flüsse
    print("[Import] 2/6 Wandle provinces.png & heightmap.png um ...")
    prov_rgb = np.array(Image.open(os.path.join(data_dir, "map_data", "provinces.png")))
    keys = (
        (prov_rgb[:, :, 0].astype(np.uint32) << 16)
        | (prov_rgb[:, :, 1].astype(np.uint32) << 8)
        | prov_rgb[:, :, 2].astype(np.uint32)
    )
    pids = color_lut[keys]
    del prov_rgb, keys

    h, w = pids.shape
    hm = np.array(Image.open(os.path.join(data_dir, "map_data", "heightmap.png")), dtype=np.uint16)

    water_mask = np.zeros((h, w), dtype=np.uint8)
    sea_lut = np.zeros(65536, dtype=bool)
    lake_lut = np.zeros(65536, dtype=bool)
    riv_lut = np.zeros(65536, dtype=bool)
    for p in default_sets["sea"]:
        sea_lut[p] = True
    for p in default_sets["lakes"]:
        lake_lut[p] = True
    for p in default_sets["rivers"]:
        riv_lut[p] = True

    water_mask[sea_lut[pids]] = 1
    water_mask[lake_lut[pids]] = 2
    water_mask[riv_lut[pids]] = 3
    land_mask = water_mask == 0

    np.save(os.path.join(out_dir, "provinces.npy"), pids)
    np.save(os.path.join(out_dir, "water_mask.npy"), water_mask)
    np.save(os.path.join(out_dir, "heightmap.npy"), hm)
    print(
        f"  Land: {int(land_mask.sum()):,} px | Meer: {int((water_mask == 1).sum()):,} px | "
        f"Seen: {int((water_mask == 2).sum()):,} px | Große Flüsse: {int((water_mask == 3).sum()):,} px"
    )

    # 3. Gebietsbaum & Lokalisierung
    print("[Import] 3/6 Baue Gebietsbaum & Lokalisierung (DE/EN) ...")
    loc_de = parse_localization_yml(os.path.join(data_dir, "localization", "german", "lotr_titles_l_german.yml"))
    loc_en = parse_localization_yml(os.path.join(data_dir, "localization", "english", "lotr_titles_l_english.yml"))
    titles, prov_to_barony = parse_landed_titles(
        os.path.join(data_dir, "common", "landed_titles", "00_landed_titles.txt"),
        loc_de,
        loc_en,
    )
    region_tree = build_province_chains(pids, def_names, default_sets, titles, prov_to_barony, loc_de, loc_en)
    with open(os.path.join(out_dir, "region_tree.json"), "w", encoding="utf-8") as f:
        json.dump(region_tree, f, ensure_ascii=False, separators=(",", ":"))
    print(f"  Titel: {len(titles):,} | Zugeordnete Provinzen: {len(prov_to_barony):,}")

    # 4. Geländeklassen aus den 148 Masken
    print("[Import] 4/6 Fasse Geländemasken zusammen ...", flush=True)
    dom, densities, class_ids = import_terrain_classes(data_dir, land_mask, hm)
    np.save(os.path.join(out_dir, "terrain_classes.npy"), dom)
    # Halbe Auflösung (4096x2816) für kontinuierliche Dichten: 4x kleiner & blitzschnell zu speichern/laden
    dens_half = {k: v[::2, ::2] for k, v in densities.items()}
    np.savez(os.path.join(out_dir, "terrain_density.npz"), **dens_half)
    save_terrain_preview(os.path.join(out_dir, "terrain_preview.png"), dom, water_mask, hm)

    # Provinz-Kulturen, Siedlungen & dominantes Gelände in region_tree.json anreichern
    print("[Import] 4b/6 Lese Provinz-Kulturen & Gelände-Statistik ...", flush=True)
    prov_meta, cultures_loc = import_province_cultures(data_dir)
    id_to_cname = {v: k for k, v in class_ids.items()}
    # Schnelle Gelände-Stichprobe je Provinz auf 1/4-Raster (2048x1408)
    p4 = pids[::4, ::4].ravel()
    d4 = dom[::4, ::4].ravel()
    max_p = int(pids.max()) + 1
    terr_counts = np.zeros((max_p, 12), dtype=np.int32)
    valid = (p4 > 0) & (d4 < 12)
    np.add.at(terr_counts, (p4[valid], d4[valid]), 1)
    dom_t_per_pid = np.argmax(terr_counts, axis=1)
    tot_t_per_pid = terr_counts.sum(axis=1)

    for pid_str, pentry in region_tree["provinces"].items():
        pid = int(pid_str)
        if pid in prov_meta:
            c, hld = prov_meta[pid]
            if c:
                pentry["culture"] = c
            if hld:
                pentry["holding"] = hld
        if pid < max_p and tot_t_per_pid[pid] > 0:
            pentry["terrain"] = id_to_cname.get(int(dom_t_per_pid[pid]), "ebene")

    # CK3-Regel: Kultur gehört zur Grafschaft (County-Hauptstadt). Leere Baronie-Slots
    # (holding == "none") behalten in history/provinces oft veraltete Zweitalter-Kulturen
    # (z. B. Dúnedain im Auenland). Deshalb erben leere Baronien die aktive Grafschafts-Kultur.
    county_active = {}
    for pentry in region_tree["provinces"].values():
        ckey = pentry.get("c")
        if not ckey:
            continue
        hld = pentry.get("holding", "")
        cult = pentry.get("culture")
        if not cult:
            continue
        if hld and hld != "none":
            prio = 2 if ("castle" in hld or "elven" in hld or "dwarven" in hld or "delving" in hld or "tribal" in hld) else (
                0 if "wasteland" in hld else 1
            )
            prev = county_active.get(ckey)
            if prev is None or prio > prev[0]:
                county_active[ckey] = (prio, cult)
    for pentry in region_tree["provinces"].values():
        ckey = pentry.get("c")
        if not ckey or ckey not in county_active:
            continue
        hld = pentry.get("holding", "")
        if not hld or hld == "none":
            pentry["culture"] = county_active[ckey][1]

    region_tree["cultures"] = cultures_loc
    with open(os.path.join(out_dir, "region_tree.json"), "w", encoding="utf-8") as f:
        json.dump(region_tree, f, ensure_ascii=False, separators=(",", ":"))
    print(f"  Kulturen: {len(cultures_loc):,} | Provinzen mit Kultur: {len(prov_meta):,}", flush=True)

    # 5. Flüsse aus rivers.png
    print("[Import] 5/6 Vektorisiere Flüsse aus rivers.png ...")
    rivers = vectorize_rivers(os.path.join(data_dir, "map_data", "rivers.png"))
    with open(os.path.join(out_dir, "rivers.json"), "w", encoding="utf-8") as f:
        json.dump(rivers, f, separators=(",", ":"))
    print(f"  Fluss-Segmente: {rivers['count']:,}")

    # 6. Objekte, Titel-Historie & Manifest
    print("[Import] 6/6 Lese Kartenobjekte, Besitzhistorie und schreibe manifest.json ...", flush=True)
    objects = import_map_objects(data_dir, h)
    with open(os.path.join(out_dir, "objects.json"), "w", encoding="utf-8") as f:
        json.dump(objects, f, ensure_ascii=False, separators=(",", ":"))
    title_hist = import_title_history(data_dir)
    with open(os.path.join(out_dir, "title_history.json"), "w", encoding="utf-8") as f:
        json.dump(title_hist, f, ensure_ascii=False, separators=(",", ":"))
    print(
        f"  Wunder: {len(objects['wonders']):,} | Gebäude-Anker: {len(objects['buildings']):,} | "
        f"Historie: {len(title_hist['baseline']):,} Basis, {len(title_hist['events']):,} Ringkrieg-Einträge",
        flush=True,
    )

    elapsed = round(time.perf_counter() - t0, 2)
    manifest = {
        "version": 1,
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "elapsed_s": elapsed,
        "width": w,
        "height": h,
        "sources": _source_signature(data_dir),
        "stats": {
            "provinces": len(region_tree["provinces"]),
            "titles": len(titles),
            "mapped_provinces": len(prov_to_barony),
            "river_polylines": rivers["count"],
            "wonders": len(objects["wonders"]),
            "buildings": len(objects["buildings"]),
        },
        "class_ids": class_ids,
    }
    mf_path = os.path.join(out_dir, "manifest.json")
    mf_tmp = f"{mf_path}.tmp.{os.getpid()}"
    with open(mf_tmp, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    os.replace(mf_tmp, mf_path)

    print(f"[Import] Fertig in {elapsed:.1f} s.")
    return 0


def main():
    parser = argparse.ArgumentParser(description="Importiert CK3-Kartendaten nach .mapcache/import/.")
    parser.add_argument("--map-data", dest="map_data", default=None, help="Pfad zum CK3-Datenordner.")
    parser.add_argument("--force", action="store_true", help="Neu importieren, auch wenn der Cache aktuell ist.")
    args = parser.parse_args()
    data_dir = resolve_map_data_dir(args.map_data)
    sys.exit(run_import(data_dir, IMPORT_DIR, force=args.force))


if __name__ == "__main__":
    main()
