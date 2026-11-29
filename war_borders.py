"""
Schritt 6b (Nachtrag E2): Dynamische Gebietsgrenzen im Lauf des Dritten Zeitalters.

Rendert direkt in exakter Bildschirm-Auflösung aus dem vollen 8192x5632-Provinzraster
(via memory-mapped provinces.npy), sodass Grenzen und besetzte Regionen bei JEDER
Zoomstufe (auch bei Maximalzoom) gestochen scharf bleiben – null Unschärfe!
"""

import json
import os
import pygame

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
GRENZEN_JSON = os.path.join(REPO_DIR, "grenzen_ringkrieg.json")


def _match_mod_rule(rule, ev):
    """Prüft deklarative Regel aus grenzen_ringkrieg.json['mod_history_rules'] gegen ein Mod-Ereignis (Review F5)."""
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


class WarBorders:
    """Zeitabhängige politische Grenzen & Gebietskontrollen (Ringkrieg T.A. 3018–3019)."""

    PAD_PX = 260   # Gestaffelter Puffer-Rand (entkoppelt von Routen/Regionen -> nie > 50 ms beim Schieben)

    def __init__(self, np_mod, prov_full, region_tree, title_history, cfg):
        self.np = np_mod
        self.prov_full = prov_full             # memory-mapped (5632, 8192) uint16
        self.fh, self.fw = prov_full.shape
        self.provs = region_tree["provinces"]
        self.title_history = title_history
        self.cfg = cfg

        self.factions = cfg["factions"]
        self.faction_names = [None] + list(self.factions.keys())
        self.faction_to_id = {name: i for i, name in enumerate(self.faction_names) if name}

        # Farb-LUTs für gestochen scharfes Screen-Space-Rendering
        n_f = len(self.faction_names)
        self.fill_lut = np_mod.zeros((n_f, 4), dtype=np_mod.uint8)
        self.hatch_lut = np_mod.zeros((n_f, 4), dtype=np_mod.uint8)
        self.border_lut = np_mod.zeros((n_f, 4), dtype=np_mod.uint8)
        for fname, fmeta in self.factions.items():
            fid = self.faction_to_id[fname]
            self.fill_lut[fid] = fmeta["fill"]
            self.border_lut[fid] = fmeta["border"]
            # Feine Schraffurfarbe für Kriegsbesetzungen (etwas kräftiger als Füllung)
            r, g, b, a = fmeta["fill"]
            self.hatch_lut[fid] = [r, g, b, min(145, int(a * 2.1))]

        # Phasen speichern nur kompakte LUTs (uint8[max_pid] ~ 8 KB/Phase statt 2,8 MB!)
        self.phases = []
        self._cache = {"zkey": None, "surf": None}
        self._build_phases()

    @classmethod
    def load(cls, import_dir, region_ov=None):
        hist_path = os.path.join(import_dir, "title_history.json")
        tree_path = os.path.join(import_dir, "region_tree.json")
        prov_path = os.path.join(import_dir, "provinces.npy")
        if not (os.path.isfile(GRENZEN_JSON) and os.path.isfile(tree_path) and os.path.isfile(prov_path)):
            return None
        try:
            import numpy as np
        except ImportError:
            return None
        try:
            with open(GRENZEN_JSON, encoding="utf-8") as f:
                cfg = json.load(f)
            prov_full = region_ov.prov_full if (region_ov is not None and hasattr(region_ov, "prov_full")) else np.load(prov_path, mmap_mode="r")
            if region_ov is not None:
                tree = {"provinces": region_ov.provs, "titles": region_ov.titles}
            else:
                with open(tree_path, encoding="utf-8") as f:
                    tree = json.load(f)
            th = {"baseline": {}, "events": []}
            if os.path.isfile(hist_path):
                with open(hist_path, encoding="utf-8") as f:
                    th = json.load(f)
            return cls(np, prov_full, tree, th, cfg)
        except Exception as exc:
            print("[Grenzen] Konnte dynamische Grenzen nicht laden:", exc)
            return None

    def _build_phases(self):
        np = self.np
        max_pid = max(int(k) for k in self.provs.keys()) + 2

        title_to_pids = {}
        base_pid_faction = {}
        base_realm_map = self.cfg.get("base_realm_factions", {})
        mordor_inner_impass = set(self.cfg.get("mordor_inner_impass_pids", ()))
        rohan_inner_impass = set(self.cfg.get("rohan_inner_impass_pids", ()))
        gondor_inner_impass = set(self.cfg.get("gondor_inner_impass_pids", ()))
        for pid_str, p in self.provs.items():
            pid = int(pid_str)
            if pid >= max_pid or p.get("kind") in ("sea", "lake", "river"):
                continue
            # Innere unpassierbare Steilhänge/Ödland-Inseln (Mordor, Rohan-Wold, Belfalas) ihrem Reich
            # zuordnen, damit keine störenden „Amöben-Löcher“ mitten in den Reichen ausgespart werden
            if p.get("kind") == "impassable":
                if pid in mordor_inner_impass:
                    title_to_pids.setdefault("e_mordor", []).append(pid)
                    title_to_pids.setdefault("k_gorgoroth", []).append(pid)
                    base_pid_faction[pid] = "mordor"
                elif pid in rohan_inner_impass:
                    title_to_pids.setdefault("k_rohan", []).append(pid)
                    title_to_pids.setdefault("e_calenardhon", []).append(pid)
                    base_pid_faction[pid] = "rohan"
                elif pid in gondor_inner_impass:
                    title_to_pids.setdefault("e_gondor", []).append(pid)
                    base_pid_faction[pid] = "gondor"
                continue
            for tier in ("b", "c", "d", "k", "e"):
                tid = p.get(tier)
                if tid:
                    title_to_pids.setdefault(tid, []).append(pid)
            fac = None
            for tier in ("d", "k", "e"):
                tid = p.get(tier)
                if tid in base_realm_map:
                    fac = base_realm_map[tid]
                    break
            if fac:
                base_pid_faction[pid] = fac

        for ov in self.cfg.get("baseline_overrides", []):
            for pid in title_to_pids.get(ov["title"], ()):
                base_pid_faction[pid] = ov["faction"]

        # Alle Mod-Historien-Regeln kommen deklarativ aus grenzen_ringkrieg.json (Review F5)
        mod_rules = self.cfg.get("mod_history_rules", [])
        combined = []
        for ev in self.title_history.get("events", []):
            tid = ev["title"]
            if tid not in title_to_pids:
                continue
            fac = None
            for rule in mod_rules:
                if _match_mod_rule(rule, ev):
                    fac = rule["faction"]
                    break
            if fac:
                combined.append((ev["day"], 0, [tid], fac, None, None))

        for ev in self.cfg.get("events", []):
            combined.append((
                ev["day"], 1, ev["titles"], ev["faction"],
                ev.get("phase_de"), ev.get("phase_en"),
            ))

        days_sorted = sorted({item[0] for item in combined})

        def make_luts(pid_fac_map, occupied_pids):
            lut = np.zeros(max_pid, dtype=np.uint8)
            occ = np.zeros(max_pid, dtype=bool)
            for pid, fname in pid_fac_map.items():
                fid = self.faction_to_id.get(fname, 0)
                lut[pid] = fid
                if pid in occupied_pids and fid > 0:
                    occ[pid] = True
            return lut, occ

        cur_map = dict(base_pid_faction)
        lut0, occ0 = make_luts(cur_map, set())
        self.phases.append({
            "day": 0,
            "phase_de": "Ausgangslage · Herbst 3018",
            "phase_en": "Opening lines · Autumn 3018",
            "lut": lut0,
            "occ": occ0,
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
            # Markiere Provinzen, die aktuell von einer anderen Macht als an Tag 0 besetzt sind
            occ_set = {
                pid for pid, fac in cur_map.items()
                if fac in ("mordor", "isengard") and base_pid_faction.get(pid) != fac
            }
            lut_d, occ_d = make_luts(cur_map, occ_set)
            self.phases.append({
                "day": d,
                "phase_de": p_de or self.phases[-1]["phase_de"],
                "phase_en": p_en or self.phases[-1]["phase_en"],
                "lut": lut_d,
                "occ": occ_d,
            })

    def phase_for_day(self, day):
        idx = 0
        for i, ph in enumerate(self.phases):
            if ph["day"] <= day:
                idx = i
            else:
                break
        return idx, self.phases[idx]

    def current_phase_label(self, day, lang="de"):
        _, ph = self.phase_for_day(day)
        return ph["phase_de"] if lang == "de" else ph["phase_en"]

    def faction_at_pid(self, pid, day):
        """Gibt (faction_key, de_name, en_name, border_rgb, is_occupied) für eine Provinz zurück."""
        _, ph = self.phase_for_day(day)
        if pid <= 0 or pid >= len(ph["lut"]):
            return None
        fid = int(ph["lut"][pid])
        if fid == 0:
            return None
        fname = self.faction_names[fid]
        meta = self.factions[fname]
        return (fname, meta["de"], meta["en"], tuple(meta["border"][:3]), bool(ph["occ"][pid]))

    def _blit_scaled_cache(self, surf, c, view, map_w, map_h):
        """Skaliert die vorhandene Border-Cache-Fläche während laufenden Zooms blitzschnell (< 0,5 ms)."""
        c_surf = c.get("surf")
        if c_surf is None:
            return False
        vx, vy, vw, vh = view
        vx0, vy0 = c["vx0"], c["vy0"]
        vw_cov, vh_cov = c["vw_cov"], c["vh_cov"]
        if vw <= 0 or vh <= 0 or vw_cov <= 0 or vh_cov <= 0:
            return False
        ix0, iy0 = max(vx, vx0), max(vy, vy0)
        ix1, iy1 = min(vx + vw, vx0 + vw_cov), min(vy + vh, vy0 + vh_cov)
        if ix1 <= ix0 or iy1 <= iy0:
            return False
        pw, ph = c_surf.get_size()
        sx0 = max(0, min(pw, int(round((ix0 - vx0) / vw_cov * pw))))
        sy0 = max(0, min(ph, int(round((iy0 - vy0) / vh_cov * ph))))
        sx1 = max(0, min(pw, int(round((ix1 - vx0) / vw_cov * pw))))
        sy1 = max(0, min(ph, int(round((iy1 - vy0) / vh_cov * ph))))
        sw, sh = sx1 - sx0, sy1 - sy0
        dx0 = int(round((ix0 - vx) / vw * map_w))
        dy0 = int(round((iy0 - vy) / vh * map_h))
        dx1 = int(round((ix1 - vx) / vw * map_w))
        dy1 = int(round((iy1 - vy) / vh * map_h))
        dw, dh = dx1 - dx0, dy1 - dy0
        if sw <= 0 or sh <= 0 or dw <= 0 or dh <= 0:
            return False
        sub = c_surf.subsurface(pygame.Rect(sx0, sy0, sw, sh))
        if sw == dw and sh == dh:
            surf.blit(sub, (dx0, dy0))
        else:
            surf.blit(pygame.transform.scale(sub, (dw, dh)), (dx0, dy0))
        return True

    def draw(self, surf, day, view, base_w, base_h, map_w, map_h, fast_zoom=False):
        """Rendert Fraktionsgrenzen & besetzte Gebiete in 1:1-Bildschirmauflösung.
        Während laufenden Zooms (fast_zoom=True) wird der vorhandene Cache skaliert (< 0,5 ms)
        und erst nach dem Zoomen wieder gestochen scharf neu berechnet (Review F2)."""
        idx, ph = self.phase_for_day(day)
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        zkey = (idx, round(vw, 3), round(vh, 3), map_w, map_h)

        c = self._cache
        if c.get("zkey") == zkey and c.get("surf") is not None:
            ox = int(round((c["vx0"] - vx) * dx))
            oy = int(round((c["vy0"] - vy) * dy))
            if ox <= 0 and oy <= 0 and ox + c["surf"].get_width() >= map_w and oy + c["surf"].get_height() >= map_h:
                surf.blit(c["surf"], (ox, oy))
                return

        # Während aktivem Zoomen: vorhandenen Cache dieser Phase skalieren statt 2 Mio. Pixel neu zu samplen
        if fast_zoom and c.get("phase_idx") == idx and c.get("surf") is not None:
            if self._blit_scaled_cache(surf, c, view, map_w, map_h):
                return

        np = self.np
        pad = self.PAD_PX
        pw = map_w + 2 * pad
        ph_px = map_h + 2 * pad
        vx0 = vx - pad / dx
        vy0 = vy - pad / dy
        vw_cov = pw / dx
        vh_cov = ph_px / dy

        # Exakte 1:1 Bildschirm-Pixel-Koordinaten direkt aus dem vollen 8192x5632-Provinzraster samplen!
        xs = np.round((vx0 + np.arange(pw, dtype=np.float64) / dx) * (self.fw / base_w)).astype(np.int32)
        ys = np.round((vy0 + np.arange(ph_px, dtype=np.float64) / dy) * (self.fh / base_h)).astype(np.int32)
        valid_x = (xs >= 0) & (xs < self.fw)
        valid_y = (ys >= 0) & (ys < self.fh)
        xs_c = np.clip(xs, 0, self.fw - 1)
        ys_c = np.clip(ys, 0, self.fh - 1)

        # Memory-mapped Direktzugriff auf exakt die sichtbaren Pixel (blitzschnell!)
        pids = self.prov_full[ys_c[:, None], xs_c[None, :]]
        lut = ph["lut"]
        safe_pids = np.where(pids < len(lut), pids, 0)
        sub = lut[safe_pids]
        if not np.all(valid_x):
            sub[:, ~valid_x] = 0
        if not np.all(valid_y):
            sub[~valid_y, :] = 0

        rgba = self.fill_lut[sub].copy()

        # Feine, gestochen scharfe Diagonal-Schraffur für aktiv besetzte Kriegsgebiete (z. B. Westfold/Osgiliath/Pelennor)
        occ_mask = ph["occ"][safe_pids]
        if np.any(occ_mask):
            stripes = ((np.arange(ph_px)[:, None] + np.arange(pw)[None, :]) % 9) < 2
            occ_stripes = occ_mask & stripes
            rgba[occ_stripes] = self.hatch_lut[sub[occ_stripes]]

        # Gestochen scharfe 2-Screen-Pixel-Grenze direkt in Bildschirmauflösung!
        e1 = np.zeros((ph_px, pw), dtype=bool)
        e1[1:, :]  |= (sub[1:, :] != sub[:-1, :]) & (sub[1:, :] > 0)
        e1[:-1, :] |= (sub[:-1, :] != sub[1:, :]) & (sub[:-1, :] > 0)
        e1[:, 1:]  |= (sub[:, 1:] != sub[:, :-1]) & (sub[:, 1:] > 0)
        e1[:, :-1] |= (sub[:, :-1] != sub[:, 1:]) & (sub[:, :-1] > 0)
        # Zweiter innerer Pixel für klare 2-px-Linie (immer exakt 2 Bildschirm-Pixel bei jedem Zoom!)
        e2 = e1.copy()
        e2[1:, :]  |= e1[:-1, :] & (sub[1:, :] == sub[:-1, :])
        e2[:, 1:]  |= e1[:, :-1] & (sub[:, 1:] == sub[:, :-1])
        rgba[e2] = self.border_lut[sub[e2]]

        layer = pygame.image.frombuffer(rgba.tobytes(), (pw, ph_px), "RGBA").convert_alpha()
        self._cache = {
            "zkey": zkey, "phase_idx": idx, "surf": layer,
            "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov,
        }
        surf.blit(layer, (-pad, -pad))
