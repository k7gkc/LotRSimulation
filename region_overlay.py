"""
Schritt 6: Gebiets-Erkennung, Hover-Hervorhebung, zoomabhängige Tintengrenzen
und HUD-Gebietsanzeige für die eigene Mittelerde-Karte.

Lädt Daten lazy aus .mapcache/import/ (provinces.npy + region_tree.json) und
verwendet unsere kuratierten Filmnamen aus region_names.json.
Läuft optional mit numpy – ohne numpy oder ohne Import-Cache gibt load() sauber
None zurück, sodass --map wikimedia weiterhin ohne numpy funktioniert.
"""

import json
import os
import pygame

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
REGION_NAMES_PATH = os.path.join(REPO_DIR, "region_names.json")

# Reiche, deren Film-Name im CK3-Titelbaum auf Kaiserreich-Ebene (e_) liegt
_EMPIRE_AS_REALM = {
    "e_gondor", "e_mordor", "e_arnor", "e_lindon",
    "e_rhun", "e_haradwaith", "e_rhovanion",
}
# Königreiche, die trotz e_-Überordnung als eigenes Reich gelten (z. B. Isengart in e_gondor)
_INDEPENDENT_KINGDOMS = {
    "k_isengard", "k_rohan", "k_imladris", "k_lothlorien",
    "k_khazad_dum", "k_lasgalen", "k_dale", "k_dunland",
    "k_angmar", "k_umbar", "k_harondor",
}


class RegionOverlay:
    """Schnelles 1/4-Auflösungs-Gebietsraster (2048x1408) für Hover, Grenzen & HUD."""

    STEP = 4   # 8192/4 = 2048, 5632/4 = 1408 (~5,7 MB pro Grid, <0,3 ms/Frame)

    def __init__(self, np_mod, prov_small, region_tree, custom_names):
        self.np = np_mod
        self.prov_small = prov_small              # (H, W) uint16
        self.gh, self.gw = prov_small.shape
        self.provs = region_tree["provinces"]
        self.titles = region_tree["titles"]
        self.custom_titles = custom_names.get("titles", {})
        self.special_provs = custom_names.get("special_provinces", {})

        # Titel-ID <-> kompakter uint16-Index je Zoom-Stufe
        self.tier_grids = {}          # "realm" | "duchy" | "county" -> (gh, gw) uint16
        self.tier_id_to_key = {}      # tier -> [None, "k_rohan", ...]
        self.tier_bboxes = {}         # tier -> {idx: (x0, y0, x1, y1)}
        self.tier_edges = {}          # tier -> bool mask (gh, gw)

        self._hover_cache = {}        # (tier, idx) -> (pygame.Surface, (x0, y0, x1, y1))
        self._border_cache = {"key": None, "surf": None}
        self._route_regions_cache = {}

        self._build_tier_grids()

    @classmethod
    def load(cls, import_dir):
        prov_path = os.path.join(import_dir, "provinces.npy")
        tree_path = os.path.join(import_dir, "region_tree.json")
        if not (os.path.isfile(prov_path) and os.path.isfile(tree_path)):
            return None
        try:
            import numpy as np
        except ImportError:
            return None
        try:
            full = np.load(prov_path, mmap_mode="r")
            prov_small = np.array(full[::cls.STEP, ::cls.STEP], dtype=np.uint16)
            with open(tree_path, encoding="utf-8") as f:
                tree = json.load(f)
            custom = {}
            if os.path.isfile(REGION_NAMES_PATH):
                with open(REGION_NAMES_PATH, encoding="utf-8") as f:
                    custom = json.load(f)
            return cls(np, prov_small, tree, custom)
        except Exception as exc:
            print("[Gebiete] Konnte Gebietsdaten nicht laden:", exc)
            return None

    # ----------------------------------------------------------------------- Vorberechnung
    def _realm_key_for_prov(self, pinfo):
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

    def _build_tier_grids(self):
        np = self.np
        max_pid = int(self.prov_small.max()) + 1

        for tier in ("realm", "duchy", "county"):
            key_to_idx = {}
            idx_to_key = [None]
            lut = np.zeros(max_pid, dtype=np.uint16)

            for pid_str, p in self.provs.items():
                pid = int(pid_str)
                if pid >= max_pid or p.get("kind") in ("sea", "lake", "river"):
                    continue
                if p.get("kind") == "impassable":
                    # Besondere unpassierbare Gebiete (Fangorn, Emyn Muil, Khazad-dûm) dennoch anzeigbar machen
                    if pid_str in self.special_provs:
                        tkey = f"prov:{pid_str}"
                    else:
                        continue
                else:
                    if tier == "realm":
                        tkey = self._realm_key_for_prov(p)
                    elif tier == "duchy":
                        tkey = p.get("d") or p.get("k") or p.get("c")
                    else:
                        tkey = p.get("c") or p.get("b") or p.get("d")
                if not tkey:
                    continue
                idx = key_to_idx.get(tkey)
                if idx is None:
                    idx = len(idx_to_key)
                    key_to_idx[tkey] = idx
                    idx_to_key.append(tkey)
                lut[pid] = idx

            grid = lut[self.prov_small]
            self.tier_grids[tier] = grid
            self.tier_id_to_key[tier] = idx_to_key

            # Grenz-Kantenmaske (nur zwischen verschiedenen Gebieten > 0)
            edges = np.zeros(grid.shape, dtype=bool)
            diff_r = (grid[:, :-1] != grid[:, 1:]) & (grid[:, :-1] > 0) & (grid[:, 1:] > 0)
            diff_d = (grid[:-1, :] != grid[1:, :]) & (grid[:-1, :] > 0) & (grid[1:, :] > 0)
            edges[:, :-1] |= diff_r
            edges[:-1, :] |= diff_d
            self.tier_edges[tier] = edges

            # Kompakte Bounding-Boxen je Region (einmalig schnell berechnet)
            bboxes = {}
            # Zeilen-/Spalten-Min/Max vektorisiert über nonzero-Blöcke
            # Schnell über min/max je vorhandenem Index
            present = np.unique(grid)
            # Für ~500 Herzogtümer oder ~100 Reiche direkt, für ~2300 Grafschaften lazy bei Bedarf
            if len(present) <= 650:
                # Zeilenweise min/max (viel schneller als 600 full-array masks!)
                n_idx = len(idx_to_key)
                min_x = np.full(n_idx, self.gw, dtype=np.int32)
                max_x = np.full(n_idx, -1, dtype=np.int32)
                min_y = np.full(n_idx, self.gh, dtype=np.int32)
                max_y = np.full(n_idx, -1, dtype=np.int32)
                ys, xs = np.nonzero(grid)
                vals = grid[ys, xs]
                np.minimum.at(min_x, vals, xs)
                np.maximum.at(max_x, vals, xs)
                np.minimum.at(min_y, vals, ys)
                np.maximum.at(max_y, vals, ys)
                for idx in present:
                    if idx == 0 or max_x[idx] < 0:
                        continue
                    bboxes[int(idx)] = (
                        max(0, int(min_x[idx]) - 1),
                        max(0, int(min_y[idx]) - 1),
                        min(self.gw, int(max_x[idx]) + 2),
                        min(self.gh, int(max_y[idx]) + 2),
                    )
            else:
                n_idx = len(idx_to_key)
                min_x = np.full(n_idx, self.gw, dtype=np.int32)
                max_x = np.full(n_idx, -1, dtype=np.int32)
                min_y = np.full(n_idx, self.gh, dtype=np.int32)
                max_y = np.full(n_idx, -1, dtype=np.int32)
                ys, xs = np.nonzero(grid)
                vals = grid[ys, xs]
                np.minimum.at(min_x, vals, xs)
                np.maximum.at(max_x, vals, xs)
                np.minimum.at(min_y, vals, ys)
                np.maximum.at(max_y, vals, ys)
                for idx in present:
                    if idx == 0 or max_x[idx] < 0:
                        continue
                    bboxes[int(idx)] = (
                        max(0, int(min_x[idx]) - 1),
                        max(0, int(min_y[idx]) - 1),
                        min(self.gw, int(max_x[idx]) + 2),
                        min(self.gh, int(max_y[idx]) + 2),
                    )
            self.tier_bboxes[tier] = bboxes

    # ----------------------------------------------------------------------- Namensauflösung (DE / EN)
    def title_name(self, tkey, lang="de"):
        if not tkey:
            return ""
        if tkey.startswith("prov:"):
            pid_str = tkey.split(":", 1)[1]
            sp = self.special_provs.get(pid_str)
            if sp:
                return sp.get(lang) or sp.get("de", "")
            return ""
        # 1. Vorrang: unsere kuratierte region_names.json (deutsche/englische Filmnamen)
        cust = self.custom_titles.get(tkey)
        if cust:
            return cust.get(lang) or cust.get("de", "")
        # 2. Rückfall: Mod-Lokalisierung (DE / EN)
        tinfo = self.titles.get(tkey)
        if tinfo:
            name = tinfo.get("name_de" if lang == "de" else "name_en") or tinfo.get("name_en", "")
            # Artikel "das " am Anfang leicht bereinigen
            if name.startswith("das "):
                name = name[4:]
            return name
        return tkey.split("_", 1)[-1].replace("_", " ").title()

    def province_at_norm(self, u, v):
        if u < 0.0 or u >= 1.0 or v < 0.0 or v >= 1.0:
            return 0
        gx = min(self.gw - 1, max(0, int(u * self.gw)))
        gy = min(self.gh - 1, max(0, int(v * self.gh)))
        return int(self.prov_small[gy, gx])

    def tier_for_zoom(self, zoom):
        """
        Zoomstufe -> Gebietsstufe:
          Übersicht (<= 1.15x Reisegebiet ~ 4.2x Gesamtkarte): Reich/Königreich
          Mittel    (<= 2.30x Reisegebiet ~ 8.5x Gesamtkarte): Herzogtum
          Nah       (>  2.30x): Grafschaft
        """
        if zoom <= 1.15:
            return "realm"
        if zoom <= 2.30:
            return "duchy"
        return "county"

    def group_region_label(self, norm_xy, lang="de"):
        """Liefert kompakten Gebietsnamen für das HUD-Panel, z. B. 'Westfold (Rohan)'."""
        pid = self.province_at_norm(norm_xy[0], norm_xy[1])
        if pid == 0:
            return ""
        pid_str = str(pid)
        if pid_str in self.special_provs:
            return self.special_provs[pid_str].get(lang) or self.special_provs[pid_str].get("de", "")
        p = self.provs.get(pid_str)
        if not p:
            return ""
        if p.get("kind") in ("sea", "lake", "river"):
            if p.get("kind") == "river":
                return "Anduin" if 3700 < p.get("cx", 0) < 4250 else ""
            return ""
        r_key = self._realm_key_for_prov(p)
        d_key = p.get("d")
        c_key = p.get("c")
        realm = self.title_name(r_key, lang)
        sub = self.title_name(d_key or c_key, lang)
        if sub and realm and sub.lower() != realm.lower():
            return f"{sub} ({realm})"
        return sub or realm

    def hover_info(self, norm_xy, zoom, lang="de"):
        """Gibt (tier, idx, display_name, parent_name) für den Mauszeiger zurück oder None."""
        u, v = norm_xy
        if u < 0.0 or u >= 1.0 or v < 0.0 or v >= 1.0:
            return None
        gx = min(self.gw - 1, max(0, int(u * self.gw)))
        gy = min(self.gh - 1, max(0, int(v * self.gh)))
        tier = self.tier_for_zoom(zoom)
        idx = int(self.tier_grids[tier][gy, gx])
        if idx == 0:
            # Prüfe Sonderprovinzen (Fangorn, Emyn Muil, Nen Hithoel)
            pid_str = str(int(self.prov_small[gy, gx]))
            if pid_str in self.special_provs:
                sp = self.special_provs[pid_str]
                return (tier, 0, sp.get(lang) or sp.get("de", ""), "")
            return None

        tkey = self.tier_id_to_key[tier][idx]
        name = self.title_name(tkey, lang)
        parent = ""
        if tier != "realm":
            r_idx = int(self.tier_grids["realm"][gy, gx])
            if r_idx > 0:
                rkey = self.tier_id_to_key["realm"][r_idx]
                rname = self.title_name(rkey, lang)
                if rname and rname.lower() != name.lower():
                    parent = rname
        return (tier, idx, name, parent)

    def route_regions(self, track_name, norm_pts, lang="de"):
        """Liste der durchquerten Regionen (Herzogtümer/Reiche) in Reisereihenfolge."""
        ckey = (track_name, lang)
        hit = self._route_regions_cache.get(ckey)
        if hit is not None:
            return hit
        seen = []
        last = None
        for u, v in norm_pts:
            lbl = self.group_region_label((u, v), lang)
            if not lbl:
                continue
            # Nur Hauptteil vor Klammer für kompakte Liste (z. B. Auenland -> Breeland -> Bruchtal ...)
            short = lbl.split(" (", 1)[0]
            if short != last and (not seen or seen[-1] != short):
                if short not in seen:
                    seen.append(short)
                last = short
        self._route_regions_cache[ckey] = seen
        return seen

    # ----------------------------------------------------------------------- Rendering (< 0.5 ms/Frame)
    def _get_hover_surface(self, tier, idx):
        ckey = (tier, idx)
        hit = self._hover_cache.get(ckey)
        if hit is not None:
            return hit
        bbox = self.tier_bboxes[tier].get(idx)
        if bbox is None:
            return None
        x0, y0, x1, y1 = bbox
        sub = self.tier_grids[tier][y0:y1, x0:x1] == idx
        h, w = sub.shape
        np = self.np

        # 1-px-Rand innen für klare Kontur
        edge = np.zeros_like(sub)
        edge[1:, :] |= sub[1:, :] & ~sub[:-1, :]
        edge[:-1, :] |= sub[:-1, :] & ~sub[1:, :]
        edge[:, 1:] |= sub[:, 1:] & ~sub[:, :-1]
        edge[:, :-1] |= sub[:, :-1] & ~sub[:, 1:]
        edge[0, :] |= sub[0, :]
        edge[-1, :] |= sub[-1, :]
        edge[:, 0] |= sub[:, 0]
        edge[:, -1] |= sub[:, -1]

        rgba = np.zeros((h, w, 4), dtype=np.uint8)
        # Sanftes goldenes Pergament-Leuchten innen + Sepia/Gold-Umriss
        rgba[sub] = (232, 198, 108, 62)
        rgba[edge] = (146, 98, 36, 210)

        surf = pygame.image.frombuffer(rgba.tobytes(), (w, h), "RGBA").convert_alpha()
        if len(self._hover_cache) > 48:
            self._hover_cache.clear()
        self._hover_cache[ckey] = (surf, bbox)
        return surf, bbox

    def draw_hover_highlight(self, surf, info, view, base_w, base_h, map_w, map_h):
        """Zeichnet das Aufleuchten des Gebiets unter dem Mauszeiger."""
        if info is None or info[1] == 0:
            return
        tier, idx, _, _ = info
        res = self._get_hover_surface(tier, idx)
        if res is None:
            return
        ov, (x0, y0, x1, y1) = res
        vx, vy, vw, vh = view
        # Region-Rechteck in Base-Koordinaten
        bx0 = x0 / self.gw * base_w
        by0 = y0 / self.gh * base_h
        bx1 = x1 / self.gw * base_w
        by1 = y1 / self.gh * base_h
        # Schnitt mit sichtbarem Viewport
        ix0, iy0 = max(bx0, vx), max(by0, vy)
        ix1, iy1 = min(bx1, vx + vw), min(by1, vy + vh)
        if ix1 <= ix0 or iy1 <= iy0:
            return
        sx = ov.get_width() / (bx1 - bx0)
        sy = ov.get_height() / (by1 - by0)
        dx = map_w / vw
        dy = map_h / vh
        src = pygame.Rect(
            int((ix0 - bx0) * sx), int((iy0 - by0) * sy),
            max(1, int(round((ix1 - ix0) * sx))), max(1, int(round((iy1 - iy0) * sy))),
        ).clip(ov.get_rect())
        dst = pygame.Rect(
            int(round((ix0 - vx) * dx)), int(round((iy0 - vy) * dy)),
            max(1, int(round((ix1 - ix0) * dx))), max(1, int(round((iy1 - iy0) * dy))),
        )
        if src.w > 0 and src.h > 0 and dst.w > 0 and dst.h > 0:
            surf.blit(pygame.transform.smoothscale(ov.subsurface(src), dst.size), dst.topleft)

    def draw_medium_borders(self, surf, zoom, view, base_w, base_h, map_w, map_h):
        """Zeichnet ab mittlerem Zoom (> 1.15x) feine Sepia-Tintenlinien (220-px-Puffer für schnelles Panning)."""
        if zoom <= 1.15:
            return
        tier = "county" if zoom > 2.6 else "duchy"
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        zkey = (tier, round(vw, 2), round(vh, 2), map_w, map_h)

        c = self._border_cache
        if c.get("zkey") == zkey and c.get("surf") is not None:
            ox = int(round((c["bx0"] - vx) * dx))
            oy = int(round((c["by0"] - vy) * dy))
            if (ox <= 0 or c["gx0"] == 0) and (oy <= 0 or c["gy0"] == 0):
                if (ox + c["surf"].get_width() >= map_w or c["gx1"] == self.gw) and (
                    oy + c["surf"].get_height() >= map_h or c["gy1"] == self.gh
                ):
                    surf.blit(c["surf"], (ox, oy))
                    return

        pad_x = 220.0 / dx
        pad_y = 220.0 / dy
        gx0 = max(0, int((vx - pad_x) / base_w * self.gw))
        gy0 = max(0, int((vy - pad_y) / base_h * self.gh))
        gx1 = min(self.gw, int((vx + vw + pad_x) / base_w * self.gw) + 2)
        gy1 = min(self.gh, int((vy + vh + pad_y) / base_h * self.gh) + 2)
        if gx1 <= gx0 or gy1 <= gy0:
            self._border_cache = {"zkey": zkey, "surf": None}
            return
        sub = self.tier_edges[tier][gy0:gy1, gx0:gx1]
        h, w = sub.shape
        rgba = self.np.zeros((h, w, 4), dtype=self.np.uint8)
        alpha = 95 if tier == "duchy" else 78
        rgba[sub] = (68, 48, 32, alpha)
        raw = pygame.image.frombuffer(rgba.tobytes(), (w, h), "RGBA").convert_alpha()
        bx0 = gx0 / self.gw * base_w
        by0 = gy0 / self.gh * base_h
        bx1 = gx1 / self.gw * base_w
        by1 = gy1 / self.gh * base_h
        dst_w = max(1, int(round((bx1 - bx0) * dx)))
        dst_h = max(1, int(round((by1 - by0) * dy)))
        scaled = pygame.transform.smoothscale(raw, (dst_w, dst_h))
        self._border_cache = {
            "zkey": zkey, "surf": scaled,
            "bx0": bx0, "by0": by0, "gx0": gx0, "gy0": gy0, "gx1": gx1, "gy1": gy1,
        }
        surf.blit(scaled, (int(round((bx0 - vx) * dx)), int(round((by0 - vy) * dy))))
