"""
Schritt 6b (Nachtrag E2): Dynamische Gebietsgrenzen im Lauf des Dritten Zeitalters.

Kombiniert die aus den CK3-Mod-Daten importierten Besitzverhältnisse
(.mapcache/import/title_history.json) mit unseren dokumentierten Ringkrieg-
Ergänzungen (grenzen_ringkrieg.json) und zeichnet zeitstrahl-gekoppelt
Fraktionsgrenzen und dezente Gebiets-Einfärbungen.

Leistung: Diskrete Phasen-Snapshots über das 1/4-Auflösungs-Provinzraster
(2048 x 1408) mit Viewport-Surface-Cache (< 0,3 ms/Frame im Normalbetrieb).
"""

import json
import os
import pygame

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
GRENZEN_JSON = os.path.join(REPO_DIR, "grenzen_ringkrieg.json")

# Zuordnung von Reichs-Titeln zur Ausgangsfraktion an Tag 0 (23.09.3018)
_BASE_REALM_FACTION = {
    "e_gondor": "gondor",
    "k_rohan": "rohan",
    "e_calenardhon": "rohan",
    "e_mordor": "mordor",
    "k_gorgoroth": "mordor",
    "k_nurn": "mordor",
    "k_isengard": "isengard",
    "k_dunland": "isengard",
    "k_amon_lanc": "mordor",
    "e_arnor": "free",
    "k_arthedain": "free",
    "d_shire": "free",
    "e_lindon": "free",
    "k_imladris": "free",
    "e_orrostar": "free",
    "k_lothlorien": "free",
    "e_laurelindorenan": "free",
    "k_lasgalen": "free",
    "k_dale": "free",
    "k_khazad_dum": "free",
}


class WarBorders:
    """Zeitabhängige politische Grenzen & Gebietskontrollen (Ringkrieg T.A. 3018–3019)."""

    def __init__(self, np_mod, prov_small, region_tree, title_history, cfg):
        self.np = np_mod
        self.prov_small = prov_small
        self.gh, self.gw = prov_small.shape
        self.provs = region_tree["provinces"]
        self.title_history = title_history
        self.cfg = cfg

        self.factions = cfg["factions"]
        self.faction_names = [None] + list(self.factions.keys())
        self.faction_to_id = {name: i for i, name in enumerate(self.faction_names) if name}

        # Farb-LUTs für blitzschnelles RGBA-Rendering im Viewport
        n_f = len(self.faction_names)
        self.fill_lut = np_mod.zeros((n_f, 4), dtype=np_mod.uint8)
        self.border_lut = np_mod.zeros((n_f, 4), dtype=np_mod.uint8)
        for fname, fmeta in self.factions.items():
            fid = self.faction_to_id[fname]
            self.fill_lut[fid] = fmeta["fill"]
            self.border_lut[fid] = fmeta["border"]

        self.phases = []              # Liste aus {"day", "phase_de", "phase_en", "grid" (uint8)}
        self._cur_phase_idx = -1
        self._cache = {"key": None, "surf": None, "dst": None}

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
            if region_ov is not None:
                prov_small = region_ov.prov_small
                tree = {"provinces": region_ov.provs, "titles": region_ov.titles}
            else:
                full = np.load(prov_path, mmap_mode="r")
                prov_small = np.array(full[::4, ::4], dtype=np.uint16)
                with open(tree_path, encoding="utf-8") as f:
                    tree = json.load(f)
            th = {"baseline": {}, "events": []}
            if os.path.isfile(hist_path):
                with open(hist_path, encoding="utf-8") as f:
                    th = json.load(f)
            return cls(np, prov_small, tree, th, cfg)
        except Exception as exc:
            print("[Grenzen] Konnte dynamische Grenzen nicht laden:", exc)
            return None

    def _build_phases(self):
        """Erzeugt kompakte Fraktions-Grids (uint8) für jeden historischen Wendepunkt."""
        np = self.np
        max_pid = int(self.prov_small.max()) + 1

        # Mapping: Titel-ID -> Liste aller zugehörigen Provinz-IDs
        title_to_pids = {}
        base_pid_faction = {}

        for pid_str, p in self.provs.items():
            pid = int(pid_str)
            if pid >= max_pid or p.get("kind") in ("sea", "lake", "river", "impassable"):
                continue
            for tier in ("b", "c", "d", "k", "e"):
                tid = p.get(tier)
                if tid:
                    title_to_pids.setdefault(tid, []).append(pid)

            # Ausgangsfraktion aus de-jure-Reich (spezifischste Stufe zuerst)
            fac = None
            for tier in ("d", "k", "e"):
                tid = p.get(tier)
                if tid in _BASE_REALM_FACTION:
                    fac = _BASE_REALM_FACTION[tid]
                    break
            if fac:
                base_pid_faction[pid] = fac

        # Baseline-Overrides anwenden (z. B. Minas Morgul, Dol Guldur, Isengart)
        for ov in self.cfg.get("baseline_overrides", []):
            tid = ov["title"]
            fac = ov["faction"]
            for pid in title_to_pids.get(tid, ()):
                base_pid_faction[pid] = fac

        # Mod-Historie (title_history.json) auf relevante Fraktionswechsel abbilden:
        # holder == k_wastelands_holder oder 0 auf Mordor/Isengart -> "fallen",
        # holder == lineisildur42 / liege == h_reunited_kingdom -> "reunited",
        # holder == lineofelmo5 / lineofbeorn2 auf Dol Guldur -> "free".
        combined = []
        for ev in self.title_history.get("events", []):
            tid = ev["title"]
            if tid not in title_to_pids:
                continue
            day = ev["day"]
            holder = ev.get("holder", "")
            liege = ev.get("liege", "")
            fac = None
            if tid == "c_isengard" and holder == "k_wastelands_holder":
                fac = "fallen"
            elif tid == "c_osgiliath" and holder == "linesteward40":
                fac = "gondor"
            elif (ev.get("source", "").endswith("00_e_mordor.txt")
                  and holder in ("k_wastelands_holder", "0") and day == 185):
                fac = "fallen"
            elif tid == "k_nurn" and holder == "lineofkidjun1" and day == 185:
                fac = "free"
            elif tid == "c_cirith_ungol" and liege == "k_ithilien" and day == 185:
                fac = "gondor"
            elif tid in ("k_amon_lanc", "d_taur_nu_fuin", "d_amon_lanc") and day in (188, 197):
                fac = "free"
            elif (holder == "lineisildur42" or liege == "h_reunited_kingdom") and day >= 222:
                fac = "reunited"
            if fac:
                combined.append((day, 0, [tid], fac, None, None))

        # Unsere dokumentierten Ringkrieg-Ergänzungen (grenzen_ringkrieg.json) mit Priorität 1
        for ev in self.cfg.get("events", []):
            combined.append((
                ev["day"], 1, ev["titles"], ev["faction"],
                ev.get("phase_de"), ev.get("phase_en"),
            ))

        # Nach Tag gruppieren
        days_sorted = sorted({item[0] for item in combined})

        def make_grid(pid_fac_map):
            lut = np.zeros(max_pid, dtype=np.uint8)
            for pid, fname in pid_fac_map.items():
                fid = self.faction_to_id.get(fname, 0)
                if fname == "fallen":
                    fid = 0
                lut[pid] = fid
            return lut[self.prov_small]

        # Phase 0: Ausgangslage am Tag 0 (23. Sep. 3018)
        cur_map = dict(base_pid_faction)
        self.phases.append({
            "day": 0,
            "phase_de": "Ausgangslage · Herbst 3018",
            "phase_en": "Opening lines · Autumn 3018",
            "grid": make_grid(cur_map),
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
            self.phases.append({
                "day": d,
                "phase_de": p_de or self.phases[-1]["phase_de"],
                "phase_en": p_en or self.phases[-1]["phase_en"],
                "grid": make_grid(cur_map),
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

    def draw(self, surf, day, view, base_w, base_h, map_w, map_h):
        """Zeichnet die aktuellen politischen Grenzen & dezente Gebiets-Einfärbung
        mit 220-px-Puffer für < 0,2 ms Blits beim Schieben."""
        idx, ph = self.phase_for_day(day)
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        zkey = (idx, round(vw, 2), round(vh, 2), map_w, map_h)

        c = self._cache
        if c.get("zkey") == zkey and c.get("surf") is not None:
            ox = int(round((c["bx0"] - vx) * dx))
            oy = int(round((c["by0"] - vy) * dy))
            # Prüfen, ob gepufferte Surface noch den gesamten sichtbaren Kartenbereich abdeckt
            if (ox <= 0 or c["gx0"] == 0) and (oy <= 0 or c["gy0"] == 0):
                if (ox + c["surf"].get_width() >= map_w or c["gx1"] == self.gw) and (
                    oy + c["surf"].get_height() >= map_h or c["gy1"] == self.gh
                ):
                    surf.blit(c["surf"], (ox, oy))
                    return

        pad_x = 220.0 / dx
        pad_y = 220.0 / dy
        np = self.np
        gx0 = max(0, int((vx - pad_x) / base_w * self.gw))
        gy0 = max(0, int((vy - pad_y) / base_h * self.gh))
        gx1 = min(self.gw, int((vx + vw + pad_x) / base_w * self.gw) + 2)
        gy1 = min(self.gh, int((vy + vh + pad_y) / base_h * self.gh) + 2)
        if gx1 <= gx0 + 1 or gy1 <= gy0 + 1:
            self._cache = {"zkey": zkey, "surf": None}
            return

        sub = ph["grid"][gy0:gy1, gx0:gx1]
        h, w = sub.shape
        rgba = self.fill_lut[sub].copy()

        edge = np.zeros((h, w), dtype=bool)
        edge[1:, :] |= (sub[1:, :] != sub[:-1, :]) & (sub[1:, :] > 0)
        edge[:-1, :] |= (sub[:-1, :] != sub[1:, :]) & (sub[:-1, :] > 0)
        edge[:, 1:] |= (sub[:, 1:] != sub[:, :-1]) & (sub[:, 1:] > 0)
        edge[:, :-1] |= (sub[:, :-1] != sub[:, 1:]) & (sub[:, :-1] > 0)
        rgba[edge] = self.border_lut[sub[edge]]

        raw = pygame.image.frombuffer(rgba.tobytes(), (w, h), "RGBA").convert_alpha()
        bx0 = gx0 / self.gw * base_w
        by0 = gy0 / self.gh * base_h
        bx1 = gx1 / self.gw * base_w
        by1 = gy1 / self.gh * base_h
        dst_w = max(1, int(round((bx1 - bx0) * dx)))
        dst_h = max(1, int(round((by1 - by0) * dy)))
        scaled = pygame.transform.smoothscale(raw, (dst_w, dst_h))
        self._cache = {
            "zkey": zkey, "surf": scaled,
            "bx0": bx0, "by0": by0, "gx0": gx0, "gy0": gy0, "gx1": gx1, "gy1": gy1,
        }
        surf.blit(scaled, (int(round((bx0 - vx) * dx)), int(round((by0 - vy) * dy))))
