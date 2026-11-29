"""
Schritt 6: Gebiets-Erkennung, gestochen scharfe Hover- & Auswahl-Hervorhebung,
zoomabhängige Tintengrenzen und ausführliche Regions-Detailinfos (Bevölkerung,
Landschaft, aktuelle Kontrolle, Charakteristik, Reisebezug).

Nutzt memory-mapped vollaufgelöstes provinces.npy (8192 x 5632), sodass alle
Gebietsgrenzen, Hover-Umrisse und ausgewählte Regionen bei JEDER Zoomstufe
(bis Maximalzoom) gestochen scharf bleiben – null Unschärfe.
"""

import json
import os
from collections import Counter
import pygame

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
REGION_NAMES_PATH = os.path.join(REPO_DIR, "region_names.json")
REGION_INFOS_PATH = os.path.join(REPO_DIR, "region_infos.json")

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

# Harmonische Balkenfarben für Bevölkerungs-Zusammensetzung
_CULTURE_PALETTE = [
    (74, 114, 148),   # Gondor-/Dúnedain-Blau
    (96, 138, 78),    # Rohan-/Wald-Grün
    (184, 138, 66),   # Gold-Ocker
    (158, 76, 68),    # Kriegs-/Ork-Rotbraun
    (128, 108, 144),  # Schiefer-Violett
]


class RegionOverlay:
    """Volles 8192x5632-Mmap-Provinzraster für scharfes Screen-Space-Rendering & Detailinfos."""

    PAD_PX = 190   # Gestaffelter Puffer-Rand (entkoppelt von WarBorders & Routen)

    def __init__(self, np_mod, prov_full, region_tree, custom_names, region_infos):
        self.np = np_mod
        self.prov_full = prov_full                 # memory-mapped (5632, 8192) uint16
        self.fh, self.fw = prov_full.shape
        self.provs = region_tree["provinces"]
        self.titles = region_tree["titles"]
        self.cultures_loc = region_tree.get("cultures", {})
        self.custom_titles = custom_names.get("titles", {})
        self.special_provs = custom_names.get("special_provinces", {})
        self.infos = region_infos

        # Pro Zoomstufe nur kompakte LUT uint16[max_pid] (~16 KB!) + ID->Key + Member-Provinzen
        self.tier_luts = {}          # tier -> uint16[max_pid]
        self.tier_id_to_key = {}     # tier -> [None, "k_rohan", ...]
        self.tier_members = {}       # tier -> {idx: [pid_str, ...]}

        self._hl_cache = {}          # ("sel"|"hov", tier, idx, zkey) -> (surf, vx0, vy0)
        self._border_cache = {"zkey": None, "surf": None}
        self._sub_cache = {"zkey": None, "surf": None}
        self._route_regions_cache = {}
        self._route_tier_hits = {}   # (tier, idx) -> [track_name, ...]
        self._moria_lut = None       # bool[max_pid] für die Innenberg-Hallen von Moria
        self._sub_lut = None         # bool[max_pid] für alle unterirdischen Zwergenhallen (ab Zoom >= 2.0x)

        self._build_tier_luts()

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
            prov_full = np.load(prov_path, mmap_mode="r")
            with open(tree_path, encoding="utf-8") as f:
                tree = json.load(f)
            custom = {}
            if os.path.isfile(REGION_NAMES_PATH):
                with open(REGION_NAMES_PATH, encoding="utf-8") as f:
                    custom = json.load(f)
            infos = {}
            if os.path.isfile(REGION_INFOS_PATH):
                with open(REGION_INFOS_PATH, encoding="utf-8") as f:
                    infos = json.load(f)
            return cls(np, prov_full, tree, custom, infos)
        except Exception as exc:
            print("[Gebiete] Konnte Gebietsdaten nicht laden:", exc)
            return None

    # ----------------------------------------------------------------------- Vorberechnung (blitzschnell)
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

    def _build_tier_luts(self):
        np = self.np
        max_pid = max(int(k) for k in self.provs.keys()) + 2

        for tier in ("realm", "duchy", "county"):
            key_to_idx = {}
            idx_to_key = [None]
            lut = np.zeros(max_pid, dtype=np.uint16)
            members = {}

            mordor_inner_impass = {731, 732, 733, 734, 735, 736, 741, 743, 744, 745, 746, 748}
            for pid_str, p in self.provs.items():
                pid = int(pid_str)
                if pid >= max_pid:
                    continue
                if p.get("kind") in ("sea", "lake", "river"):
                    if pid_str in self.special_provs:
                        tkey = f"prov:{pid_str}"
                    else:
                        continue
                elif p.get("kind") == "impassable":
                    if pid in mordor_inner_impass:
                        tkey = "e_mordor" if tier == "realm" else ("d_gorgoroth" if tier == "duchy" else "c_gorgoroth")
                    elif pid_str in self.special_provs:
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
                    members[idx] = []
                lut[pid] = idx
                members[idx].append(pid_str)

            self.tier_luts[tier] = lut
            self.tier_id_to_key[tier] = idx_to_key
            self.tier_members[tier] = members

        # Lookup-Tabellen für Innenberg-Hallen (Moria & weitere unterirdische Zwergenreiche)
        sub_duchies = {
            "d_zirakzigil", "d_barazinbar", "d_bundushathur",
            "d_erebor", "d_gundabad", "d_goblin_town",
            "d_belegost", "d_nogrod", "d_thakalgund",
        }
        moria_lut = np.zeros(max_pid, dtype=bool)
        sub_lut = np.zeros(max_pid, dtype=bool)
        for pid_str, p in self.provs.items():
            pid = int(pid_str)
            if pid < max_pid:
                if p.get("k") == "k_khazad_dum":
                    moria_lut[pid] = True
                if p.get("d") in sub_duchies or ("dwarven" in p.get("holding", "") and p.get("terrain") == "gebirge"):
                    sub_lut[pid] = True
        self._moria_lut = moria_lut
        self._sub_lut = sub_lut

    def is_moria_region(self, region_tuple):
        """Prüft, ob die gewählte Region zu Moria / Khazad-dûm (Innenberg-Ansicht) gehört."""
        if region_tuple is None or region_tuple[1] == 0:
            return False
        tier, idx = region_tuple[0], region_tuple[1]
        mems = self.tier_members.get(tier, {}).get(idx, ())
        if not mems:
            return False
        return self.provs.get(mems[0], {}).get("k") == "k_khazad_dum"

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
        cust = self.custom_titles.get(tkey)
        if cust:
            return cust.get(lang) or cust.get("de", "")
        tinfo = self.titles.get(tkey)
        if tinfo:
            name = tinfo.get("name_de" if lang == "de" else "name_en") or tinfo.get("name_en", "")
            if name.startswith("das "):
                name = name[4:]
            return name
        return tkey.split("_", 1)[-1].replace("_", " ").title()

    def culture_name(self, cid, lang="de"):
        ov = self.infos.get("culture_overrides", {}).get(cid)
        if ov:
            return ov.get(lang) or ov.get("de", cid)
        loc = self.cultures_loc.get(cid)
        if loc:
            return loc.get(lang) or loc.get("de", cid)
        return cid.replace("_", " ").title()

    def terrain_name(self, tname, lang="de"):
        m = self.infos.get("terrain_names", {}).get(tname)
        if m:
            return m.get(lang) or m.get("de", tname)
        return tname.title()

    def province_at_norm(self, u, v):
        if u < 0.0 or u >= 1.0 or v < 0.0 or v >= 1.0:
            return 0
        fx = min(self.fw - 1, max(0, int(u * self.fw)))
        fy = min(self.fh - 1, max(0, int(v * self.fh)))
        return int(self.prov_full[fy, fx])

    def tier_for_zoom(self, zoom):
        """3 klare Zoomstufen: Übersicht (< 1.50x) -> Regionen (1.50–2.35x) -> Details (>= 2.35x)."""
        if zoom < 1.50:
            return "realm"
        if zoom < 2.35:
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
        if sub and realm:
            sub_low = sub.lower()
            realm_low = realm.lower()
            if sub_low == realm_low or realm_low in sub_low:
                return sub
            # Doppelklammern wie "Udûn (Schwarzes Tor) (Mordor)" vermeiden (Review F13)
            if "(" in sub or "(" in realm:
                return f"{sub} · {realm}"
            return f"{sub} ({realm})"
        return sub or realm

    def region_at_norm(self, norm_xy, zoom, lang="de"):
        """Gibt (tier, idx, display_name, parent_name) für eine Position zurück oder None."""
        pid = self.province_at_norm(norm_xy[0], norm_xy[1])
        if pid == 0:
            return None
        tier = self.tier_for_zoom(zoom)
        lut = self.tier_luts[tier]
        idx = int(lut[pid]) if pid < len(lut) else 0
        if idx == 0:
            return None
        return self.region_header(tier, idx, lang)

    def region_header(self, tier, idx, lang="de"):
        """Erzeugt (tier, idx, display_name, parent_name) dynamisch in aktueller Sprache."""
        if idx <= 0 or idx >= len(self.tier_id_to_key[tier]):
            return None
        tkey = self.tier_id_to_key[tier][idx]
        name = self.title_name(tkey, lang)
        parent = ""
        if tier != "realm":
            # Übergeordnetes Reich über erste zugehörige Provinz ermitteln
            mems = self.tier_members[tier].get(idx, ())
            if mems:
                p = self.provs.get(mems[0], {})
                rkey = self._realm_key_for_prov(p)
                rname = self.title_name(rkey, lang)
                if rname and rname.lower() != name.lower() and rname.lower() not in name.lower():
                    parent = rname
        return (tier, idx, name, parent)

    def hover_info(self, norm_xy, zoom, lang="de"):
        return self.region_at_norm(norm_xy, zoom, lang)

    def route_regions(self, track_name, norm_pts, lang="de"):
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
            short = lbl.split(" (", 1)[0]
            if short != last and short not in seen:
                seen.append(short)
                last = short
        self._route_regions_cache[ckey] = seen
        return seen

    # ----------------------------------------------------------------------- Ausführliche Detailinfos (Klick)
    def _ensure_route_hits(self, tracks, route_fn):
        if self._route_tier_hits:
            return
        for tr_obj in tracks:
            pts = route_fn(tr_obj)
            for tier in ("realm", "duchy", "county"):
                lut = self.tier_luts[tier]
                seen_idx = set()
                for u, v in pts:
                    pid = self.province_at_norm(u, v)
                    if 0 < pid < len(lut):
                        idx = int(lut[pid])
                        if idx > 0:
                            seen_idx.add(idx)
                for idx in seen_idx:
                    self._route_tier_hits.setdefault((tier, idx), []).append(tr_obj["name"])

    def get_region_details(self, tier, idx, day, war_borders, tracks, route_fn, lang="de"):
        """Liefert vollständige Zusatzinfos für das anklickbare Detailfenster links unten."""
        hdr = self.region_header(tier, idx, lang)
        if hdr is None:
            return None
        _, _, name, parent = hdr
        tkey = self.tier_id_to_key[tier][idx]
        mems = self.tier_members[tier].get(idx, ())

        # 1. Bevölkerungs-Zusammensetzung aus echten CK3-Provinzkulturen (gewichtet nach Fläche)
        cult_weights = Counter()
        terr_weights = Counter()
        settlements = 0
        fac_weights = Counter()
        fac_meta = {}

        for pid_str in mems:
            p = self.provs.get(pid_str, {})
            w = max(1, int(p.get("px", 1)))
            c = p.get("culture")
            if c:
                cult_weights[c] += w
            t = p.get("terrain")
            if t:
                terr_weights[t] += w
            hld = p.get("holding", "")
            if hld and hld != "none" and "wasteland" not in hld:
                settlements += 1
            if war_borders is not None:
                finfo = war_borders.faction_at_pid(int(pid_str), day)
                if finfo is not None:
                    fkey, fde, fen, fcol, is_occ = finfo
                    fac_weights[(fkey, is_occ)] += w
                    fac_meta[fkey] = (fde, fen, fcol)

        # Wenn sowohl bewohnte Kulturen als auch 'wastelands' vorkommen, bewohnte Völker in den Vordergrund rücken
        if len(cult_weights) > 1 and "wastelands" in cult_weights:
            inhabited_sum = sum(v for k, v in cult_weights.items() if k != "wastelands")
            if inhabited_sum > 0:
                del cult_weights["wastelands"]

        tot_c = sum(cult_weights.values()) or 1
        top_cults = []
        for i, (cid, val) in enumerate(cult_weights.most_common(4)):
            pct = max(1, int(round(val / tot_c * 100)))
            col = _CULTURE_PALETTE[i % len(_CULTURE_PALETTE)]
            if "orc" in cid or "uruk" in cid or "goblin" in cid:
                col = (158, 56, 48)
            elif "rohir" in cid:
                col = (74, 122, 62)
            elif "gondor" in cid or "dunedain" in cid or "belfal" in cid:
                col = (64, 98, 138)
            elif "hobbit" in cid or "shire" in cid:
                col = (176, 136, 56)
            elif "elf" in cid or "galad" in cid or "noldor" in cid or "sindar" in cid or "silvan" in cid:
                col = (88, 146, 134)
            elif "wasteland" in cid:
                col = (138, 128, 112)
            top_cults.append((self.culture_name(cid, lang), pct, col))

        # Prozentwerte sauber auf 100 normieren (bei >1 Eintrag)
        if top_cults:
            diff = 100 - sum(p for _, p, _ in top_cults)
            if abs(diff) <= 5 and len(top_cults) <= 4:
                n0, p0, c0 = top_cults[0]
                top_cults[0] = (n0, max(1, p0 + diff), c0)

        # 2. Landschaft / Gelände
        tot_t = sum(terr_weights.values()) or 1
        top_terrains = [
            (self.terrain_name(tk, lang), max(1, int(round(v / tot_t * 100))))
            for tk, v in terr_weights.most_common(3)
        ]

        # 3. Aktuelle Kontrolle (zeitstrahl-abhängig aus WarBorders)
        control_text = ""
        control_color = (110, 94, 72)
        is_occupied = False
        if fac_weights:
            (fkey, occ), _ = fac_weights.most_common(1)[0]
            fde, fen, fcol = fac_meta[fkey]
            control_text = fde if lang == "de" else fen
            control_color = fcol
            is_occupied = occ

        # 4. Charakteristik / Beschreibung (strikt ortsgenau: exakter Treffer -> sauberer geografischer Kontext,
        #    KEIN blindes Kopieren spezifischer Stadt-/Herzogtumstexte wie „Tänzelndes Pony“ auf Nachbargebiete!)
        descs = self.infos.get("descriptions", {})
        desc = ""
        if tkey and tkey in descs:
            desc = descs[tkey].get(lang) or descs[tkey].get("de", "")
        if not desc:
            p0 = self.provs.get(mems[0], {}) if mems else {}
            d_key = p0.get("d")
            r_key = self._realm_key_for_prov(p0)
            d_name = self.title_name(d_key, lang) if (d_key and d_key != tkey) else ""
            r_name = self.title_name(r_key, lang) if (r_key and r_key != tkey) else ""
            # Eltern-Kontext ohne Doppelungen zusammenbauen
            if d_name and r_name and d_name.lower() != r_name.lower() and r_name.lower() not in d_name.lower():
                ctx_loc = f"{d_name} ({r_name})"
            else:
                ctx_loc = d_name or r_name

            t_names = [t[0] for t in top_terrains[:2]]
            if len(t_names) >= 2:
                terr_de = f"{t_names[0]} und {t_names[1]}"
                terr_en = f"{t_names[0].lower()} and {t_names[1].lower()}"
            elif len(t_names) == 1:
                terr_de = t_names[0]
                terr_en = t_names[0].lower()
            else:
                terr_de = "abwechslungsreichem Gelände"
                terr_en = "varied terrain"

            is_wild = (len(cult_weights) == 0) or (len(cult_weights) == 1 and "wastelands" in cult_weights)
            main_c = top_cults[0][0] if top_cults else ""

            if lang == "de":
                prefix = f"Teilgebiet von {ctx_loc}" if (tier == "county" and ctx_loc) else (
                    f"Landschaft in {ctx_loc}" if ctx_loc else "Landschaft Mittelerdes"
                )
                if is_wild:
                    desc = f"{prefix}, geprägt von {terr_de} – im Ringkrieg weitgehend unbewohnte Wildnis."
                elif main_c:
                    desc = f"{prefix}, geprägt von {terr_de} und besiedelt von {main_c}."
                else:
                    desc = f"{prefix}, geprägt von {terr_de}."
            else:
                prefix = f"Sub-region of {ctx_loc}" if (tier == "county" and ctx_loc) else (
                    f"Region of {ctx_loc}" if ctx_loc else "Region of Middle-earth"
                )
                if is_wild:
                    desc = f"{prefix}, marked by {terr_en} – largely uninhabited wilderness during the War of the Ring."
                elif main_c:
                    desc = f"{prefix}, marked by {terr_en} and inhabited by {main_c}."
                else:
                    desc = f"{prefix}, marked by {terr_en}."

        # 5. Reisebezug: welche Gruppen der Gefährten ziehen hier durch?
        self._ensure_route_hits(tracks, route_fn)
        fellowship_tracks = self._route_tier_hits.get((tier, idx), [])

        return {
            "tier": tier,
            "idx": idx,
            "name": name,
            "parent": parent,
            "description": desc,
            "control": control_text,
            "control_color": control_color,
            "is_occupied": is_occupied,
            "cultures": top_cults,
            "terrains": top_terrains,
            "provinces": len(mems),
            "settlements": settlements,
            "fellowship": fellowship_tracks,
        }

    # ----------------------------------------------------------------------- Gestochen scharfes Screen-Space-Rendering
    def _blit_scaled_cache(self, surf, c, view, map_w, map_h):
        """Skaliert eine vorhandene Overlay-Cache-Fläche während aktivem Zoom (< 0,4 ms)."""
        c_surf = c.get("surf")
        if c_surf is None:
            return False
        vx, vy, vw, vh = view
        vx0, vy0 = c.get("vx0", 0.0), c.get("vy0", 0.0)
        vw_cov, vh_cov = c.get("vw_cov", 0.0), c.get("vh_cov", 0.0)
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

    def draw_region_highlight(self, surf, region_tuple, view, base_w, base_h, map_w, map_h, selected=False, fast_zoom=False):
        """Zeichnet Hover- oder ausgewählte Region in exakter 1:1-Bildschirmauflösung (100% scharf!)."""
        if region_tuple is None or region_tuple[1] == 0:
            return
        tier, idx = region_tuple[0], region_tuple[1]
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        mode = "sel" if selected else "hov"
        zkey = (mode, tier, idx, round(vw, 3), round(vh, 3), map_w, map_h)

        c = self._hl_cache.get(mode)
        if c is not None and c.get("zkey") == zkey:
            vx0_c, vy0_c = c.get("vx0", 0.0), c.get("vy0", 0.0)
            vw_c, vh_c = c.get("vw_cov", 0.0), c.get("vh_cov", 0.0)
            inside_cov = (vx >= vx0_c - 1e-6 and vy >= vy0_c - 1e-6
                          and vx + vw <= vx0_c + vw_c + 1e-6 and vy + vh <= vy0_c + vh_c + 1e-6)
            if c.get("surf") is None:
                if inside_cov:
                    return
            else:
                ox = int(round((vx0_c - vx) * dx))
                oy = int(round((vy0_c - vy) * dy))
                if ox <= 0 and oy <= 0 and ox + c["surf"].get_width() >= map_w and oy + c["surf"].get_height() >= map_h:
                    surf.blit(c["surf"], (ox, oy))
                    return

        if fast_zoom and c is not None and c.get("id_key") == (tier, idx):
            if c.get("surf") is not None:
                self._blit_scaled_cache(surf, c, view, map_w, map_h)
            return

        np = self.np
        pad = self.PAD_PX
        pw = map_w + 2 * pad
        ph_px = map_h + 2 * pad
        vx0 = vx - pad / dx
        vy0 = vy - pad / dy
        vw_cov = pw / dx
        vh_cov = ph_px / dy

        xs = np.round((vx0 + np.arange(pw, dtype=np.float64) / dx) * (self.fw / base_w)).astype(np.int32)
        ys = np.round((vy0 + np.arange(ph_px, dtype=np.float64) / dy) * (self.fh / base_h)).astype(np.int32)
        valid_x = (xs >= 0) & (xs < self.fw)
        valid_y = (ys >= 0) & (ys < self.fh)
        pids = self.prov_full[np.clip(ys, 0, self.fh - 1)[:, None], np.clip(xs, 0, self.fw - 1)[None, :]]
        lut = self.tier_luts[tier]
        safe_pids = np.where(pids < len(lut), pids, 0)
        mask = (lut[safe_pids] == idx)
        if not np.all(valid_x):
            mask[:, ~valid_x] = False
        if not np.all(valid_y):
            mask[~valid_y, :] = False

        if not np.any(mask):
            self._hl_cache[mode] = {
                "zkey": zkey, "id_key": (tier, idx), "surf": None,
                "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov,
            }
            return

        # 1-px und 2-px scharfe Innenkontur direkt in Bildschirm-Pixeln
        e1 = np.zeros_like(mask)
        e1[1:, :]  |= mask[1:, :] & ~mask[:-1, :]
        e1[:-1, :] |= mask[:-1, :] & ~mask[1:, :]
        e1[:, 1:]  |= mask[:, 1:] & ~mask[:, :-1]
        e1[:, :-1] |= mask[:, :-1] & ~mask[:, 1:]

        e2 = e1.copy()
        if selected:
            e2[1:, :]  |= e1[:-1, :] & mask[1:, :]
            e2[:-1, :] |= e1[1:, :] & mask[:-1, :]
            e2[:, 1:]  |= e1[:, :-1] & mask[:, 1:]
            e2[:, :-1] |= e1[:, 1:] & mask[:, :-1]

        rgba = np.zeros((ph_px, pw, 4), dtype=np.uint8)
        is_moria = selected and self.is_moria_region((tier, idx))
        if is_moria and self._moria_lut is not None:
            # Innenberg-Schnittansicht für Moria / Khazad-dûm:
            # 1. Gesamtes zusammenhängendes Hallennetz sichtbar machen
            moria_all = self._moria_lut[safe_pids]
            if not np.all(valid_x):
                moria_all[:, ~valid_x] = False
            if not np.all(valid_y):
                moria_all[~valid_y, :] = False

            # 2. Dezenter Fels-Schnitt um das Berginnere (harmonisch, kein harter schwarzer Block)
            rock_dil = moria_all.copy()
            for rstep in (3, 6):
                if rstep < ph_px and rstep < pw:
                    rock_dil[rstep:, :] |= moria_all[:-rstep, :]
                    rock_dil[:-rstep, :] |= moria_all[rstep:, :]
                    rock_dil[:, rstep:] |= moria_all[:, :-rstep]
                    rock_dil[:, :-rstep] |= moria_all[:, rstep:]
            rock_bg = rock_dil & (~moria_all)
            rgba[rock_bg] = (32, 26, 28, 96)

            # 3. Benachbarte Kammern von Khazad-dûm in gedämpftem Fels-Sandstein
            other_halls = moria_all & (~mask)
            rgba[other_halls] = (192, 168, 128, 138)

            # 4. Ausgewählte Halle / Region sanft beleuchtet in warmem Bernstein-Stein
            rgba[mask] = (232, 200, 128, 178)

            # 5. Innere Raumgrenzen zwischen den einzelnen Hallen von Khazad-dûm
            inner_e = np.zeros_like(moria_all)
            inner_e[:-1, :] |= moria_all[:-1, :] & moria_all[1:, :] & (safe_pids[:-1, :] != safe_pids[1:, :])
            inner_e[:, :-1] |= moria_all[:, :-1] & moria_all[:, 1:] & (safe_pids[:, :-1] != safe_pids[:, 1:])
            rgba[inner_e] = (98, 72, 42, 185)

            # 6. Feine Außenwände der Kammern
            m_wall = np.zeros_like(moria_all)
            m_wall[1:, :]  |= moria_all[1:, :] & ~moria_all[:-1, :]
            m_wall[:-1, :] |= moria_all[:-1, :] & ~moria_all[1:, :]
            m_wall[:, 1:]  |= moria_all[:, 1:] & ~moria_all[:, :-1]
            m_wall[:, :-1] |= moria_all[:, :-1] & ~moria_all[:, 1:]
            rgba[m_wall] = (54, 38, 24, 210)

            # 7. Zarte goldene Hervorhebung der gewählten Kammer/Region
            rgba[e2] = (186, 132, 42, 220)
            rgba[e1] = (54, 34, 18, 225)
        elif selected:
            rgba[mask] = (238, 198, 92, 68)
            rgba[e2] = (176, 114, 24, 240)
            rgba[e1] = (54, 34, 14, 235)
        else:
            rgba[mask] = (236, 206, 120, 42)
            rgba[e1] = (146, 98, 36, 205)

        layer = pygame.image.frombuffer(rgba.tobytes(), (pw, ph_px), "RGBA").convert_alpha()
        self._hl_cache[mode] = {
            "zkey": zkey, "id_key": (tier, idx), "surf": layer,
            "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov,
        }
        surf.blit(layer, (-pad, -pad))

    def draw_hover_highlight(self, surf, info, view, base_w, base_h, map_w, map_h, fast_zoom=False):
        if fast_zoom:
            return
        self.draw_region_highlight(surf, info, view, base_w, base_h, map_w, map_h, selected=False, fast_zoom=False)

    def draw_subterranean_halls(self, surf, zoom, view, base_w, base_h, map_w, map_h, fast_zoom=False, map_style="papier"):
        """Blendet unterirdische Zwergenhallen (Moria, Erebor, Gundabad) erst ab dem hohen
        Detail-Zoom (>= 2.35x) dezent wie einen gravierten Bergschnitt ein – harmonisch im
        Fels-/Pergament-Ton statt greller gelber Flächen."""
        if zoom < 2.35 or self._sub_lut is None:
            return
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        fade = min(1.0, (zoom - 2.35) / 0.65)
        alpha_q = int(round(fade * 10))  # 10 Stufen fürs sanfte Einblenden
        zkey = (alpha_q, map_style, round(vw, 3), round(vh, 3), map_w, map_h)

        c = self._sub_cache
        if c.get("zkey") == zkey:
            vx0_c, vy0_c = c.get("vx0", 0.0), c.get("vy0", 0.0)
            vw_c, vh_c = c.get("vw_cov", 0.0), c.get("vh_cov", 0.0)
            inside_cov = (vx >= vx0_c - 1e-6 and vy >= vy0_c - 1e-6
                          and vx + vw <= vx0_c + vw_c + 1e-6 and vy + vh <= vy0_c + vh_c + 1e-6)
            if c.get("surf") is None:
                if inside_cov:
                    return
            else:
                ox = int(round((vx0_c - vx) * dx))
                oy = int(round((vy0_c - vy) * dy))
                if ox <= 0 and oy <= 0 and ox + c["surf"].get_width() >= map_w and oy + c["surf"].get_height() >= map_h:
                    surf.blit(c["surf"], (ox, oy))
                    return

        if fast_zoom:
            if c.get("surf") is not None:
                self._blit_scaled_cache(surf, c, view, map_w, map_h)
            return

        np = self.np
        pad = self.PAD_PX
        pw = map_w + 2 * pad
        ph_px = map_h + 2 * pad
        vx0 = vx - pad / dx
        vy0 = vy - pad / dy
        vw_cov = pw / dx
        vh_cov = ph_px / dy

        xs = np.round((vx0 + np.arange(pw, dtype=np.float64) / dx) * (self.fw / base_w)).astype(np.int32)
        ys = np.round((vy0 + np.arange(ph_px, dtype=np.float64) / dy) * (self.fh / base_h)).astype(np.int32)
        valid_x = (xs >= 0) & (xs < self.fw)
        valid_y = (ys >= 0) & (ys < self.fh)
        pids = self.prov_full[np.clip(ys, 0, self.fh - 1)[:, None], np.clip(xs, 0, self.fw - 1)[None, :]]
        safe_pids = np.where(pids < len(self._sub_lut), pids, 0)
        in_hall = self._sub_lut[safe_pids]
        if not np.all(valid_x):
            in_hall[:, ~valid_x] = False
        if not np.all(valid_y):
            in_hall[~valid_y, :] = False

        if not np.any(in_hall):
            self._sub_cache = {
                "zkey": zkey, "surf": None,
                "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov,
            }
            return

        # Dezenter schmaler Fels-Schatten (kein dicker schwarzer Klecks!)
        rock_dil = in_hall.copy()
        for rstep in (2, 4):
            if rstep < ph_px and rstep < pw:
                rock_dil[rstep:, :] |= in_hall[:-rstep, :]
                rock_dil[:-rstep, :] |= in_hall[rstep:, :]
                rock_dil[:, rstep:] |= in_hall[:, :-rstep]
                rock_dil[:, :-rstep] |= in_hall[:, rstep:]
        rock_rim = rock_dil & (~in_hall)

        # Feine innere Kammer-Grundrisse & dezente steingraue Außenlinien
        inner_e = np.zeros_like(in_hall)
        inner_e[:-1, :] |= in_hall[:-1, :] & in_hall[1:, :] & (safe_pids[:-1, :] != safe_pids[1:, :])
        inner_e[:, :-1] |= in_hall[:, :-1] & in_hall[:, 1:] & (safe_pids[:, :-1] != safe_pids[:, 1:])

        wall_e = np.zeros_like(in_hall)
        wall_e[1:, :]  |= in_hall[1:, :] & ~in_hall[:-1, :]
        wall_e[:-1, :] |= in_hall[:-1, :] & ~in_hall[1:, :]
        wall_e[:, 1:]  |= in_hall[:, 1:] & ~in_hall[:, :-1]
        wall_e[:, :-1] |= in_hall[:, :-1] & ~in_hall[:, 1:]

        k = alpha_q / 10.0
        rgba = np.zeros((ph_px, pw, 4), dtype=np.uint8)
        if map_style == "farbe":
            rgba[rock_rim] = (34, 34, 38, int(56 * k))
            rgba[in_hall]  = (142, 138, 134, int(128 * k))
            rgba[inner_e]  = (76, 72, 68, int(152 * k))
            rgba[wall_e]   = (52, 48, 44, int(178 * k))
        else:
            rgba[rock_rim] = (44, 36, 30, int(52 * k))
            rgba[in_hall]  = (174, 162, 140, int(132 * k))
            rgba[inner_e]  = (94, 78, 58, int(150 * k))
            rgba[wall_e]   = (60, 46, 34, int(178 * k))

        layer = pygame.image.frombuffer(rgba.tobytes(), (pw, ph_px), "RGBA").convert_alpha()
        self._sub_cache = {"zkey": zkey, "surf": layer, "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov}
        surf.blit(layer, (-pad, -pad))

    def draw_medium_borders(self, surf, zoom, view, base_w, base_h, map_w, map_h, fast_zoom=False):
        """Zeichnet ab der Regionen-Stufe (>= 1.50x) gestochen scharfe 1-px Sepia-Tintengrenzen."""
        if zoom < 1.50:
            return
        tier = "county" if zoom >= 2.35 else "duchy"
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        zkey = (tier, round(vw, 3), round(vh, 3), map_w, map_h)

        c = self._border_cache
        if c.get("zkey") == zkey and c.get("surf") is not None:
            ox = int(round((c["vx0"] - vx) * dx))
            oy = int(round((c["vy0"] - vy) * dy))
            if ox <= 0 and oy <= 0 and ox + c["surf"].get_width() >= map_w and oy + c["surf"].get_height() >= map_h:
                surf.blit(c["surf"], (ox, oy))
                return

        if fast_zoom:
            if c.get("surf") is not None:
                self._blit_scaled_cache(surf, c, view, map_w, map_h)
            return

        np = self.np
        pad = self.PAD_PX
        pw = map_w + 2 * pad
        ph_px = map_h + 2 * pad
        vx0 = vx - pad / dx
        vy0 = vy - pad / dy
        vw_cov = pw / dx
        vh_cov = ph_px / dy

        xs = np.round((vx0 + np.arange(pw, dtype=np.float64) / dx) * (self.fw / base_w)).astype(np.int32)
        ys = np.round((vy0 + np.arange(ph_px, dtype=np.float64) / dy) * (self.fh / base_h)).astype(np.int32)
        valid_x = (xs >= 0) & (xs < self.fw)
        valid_y = (ys >= 0) & (ys < self.fh)
        pids = self.prov_full[np.clip(ys, 0, self.fh - 1)[:, None], np.clip(xs, 0, self.fw - 1)[None, :]]
        lut = self.tier_luts[tier]
        sub = lut[np.where(pids < len(lut), pids, 0)]
        if not np.all(valid_x):
            sub[:, ~valid_x] = 0
        if not np.all(valid_y):
            sub[~valid_y, :] = 0

        edge = np.zeros((ph_px, pw), dtype=bool)
        edge[:, :-1] |= (sub[:, :-1] != sub[:, 1:]) & (sub[:, :-1] > 0) & (sub[:, 1:] > 0)
        edge[:-1, :] |= (sub[:-1, :] != sub[1:, :]) & (sub[:-1, :] > 0) & (sub[1:, :] > 0)

        rgba = np.zeros((ph_px, pw, 4), dtype=np.uint8)
        alpha = 110 if tier == "duchy" else 88
        rgba[edge] = (62, 44, 28, alpha)
        layer = pygame.image.frombuffer(rgba.tobytes(), (pw, ph_px), "RGBA").convert_alpha()
        self._border_cache = {"zkey": zkey, "surf": layer, "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov}
        surf.blit(layer, (-pad, -pad))
