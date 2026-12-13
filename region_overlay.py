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
MORIA_MIN_ZOOM = 3.0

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


def _blur_smooth(arr, passes=1):
    """Separabler [0.25, 0.5, 0.25]-Glättungskernel in Y und X (rein NumPy)."""
    out = arr
    for _ in range(passes):
        tmp = out.copy()
        tmp[1:-1, :] = 0.25 * out[:-2, :] + 0.5 * out[1:-1, :] + 0.25 * out[2:, :]
        out2 = tmp.copy()
        out2[:, 1:-1] = 0.25 * tmp[:, :-2] + 0.5 * tmp[:, 1:-1] + 0.25 * tmp[:, 2:]
        out = out2
    return out


def _over_layer(pm_r, pm_g, pm_b, pm_a, r, g, b, alpha_f):
    """Mischt eine homogene RGBA-Ebene (alpha_f in [0, 1]) über die akkumulierte Premultiplied-Fläche."""
    inv = 1.0 - alpha_f
    return (
        r * alpha_f + pm_r * inv,
        g * alpha_f + pm_g * inv,
        b * alpha_f + pm_b * inv,
        alpha_f + pm_a * inv,
    )


class RegionOverlay:
    """Volles 8192x5632-Mmap-Provinzraster für scharfes Screen-Space-Rendering & Detailinfos."""

    PAD_PX = 185   # Gestaffelter Puffer-Rand (entkoppelt von WarBorders & Routen)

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

        # 17-Werte-LUTs für 1-Pass-[1,2,1]-Tintengrenzen (duchy=120, county=96)
        self._border_rgba_luts = {}
        for tname, amax in (("duchy", 120), ("county", 96)):
            blut = np_mod.zeros((17, 4), dtype=np_mod.uint8)
            for v in range(17):
                a = int(round(min(1.0, (v / 16.0) * 1.45) * amax))
                if a > 0:
                    blut[v] = (62, 44, 28, a)
            self._border_rgba_luts[tname] = blut.view(np_mod.uint32).ravel()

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

        # Lookup-Tabellen für Innenberg-Hallen (exklusiv für Moria / Khazad-dûm,
        # damit keine grauen Pixel-Hallen über Erebor, Gundabad, Grauen Bergen oder Eisenhügeln erscheinen)
        moria_lut = np.zeros(max_pid, dtype=bool)
        for pid_str, p in self.provs.items():
            pid = int(pid_str)
            if pid < max_pid and p.get("k") == "k_khazad_dum":
                moria_lut[pid] = True
        self._moria_lut = moria_lut
        self._sub_lut = moria_lut.copy()
        self._moria_hide_lut = moria_lut.copy()
        if 4940 < max_pid:
            self._moria_hide_lut[4940] = True

    def is_moria_region(self, region_tuple):
        """Prüft, ob die gewählte Region zu Moria / Khazad-dûm (Innenberg-Ansicht) gehört."""
        if region_tuple is None or region_tuple[1] == 0:
            return False
        tier, idx = region_tuple[0], region_tuple[1]
        keys = self.tier_id_to_key.get(tier)
        if keys and idx < len(keys) and keys[idx] == "prov:4940":
            return True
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
        if zoom < MORIA_MIN_ZOOM and self._moria_hide_lut is not None and pid < len(self._moria_hide_lut) and self._moria_hide_lut[pid]:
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

    def _sample_pids(self, view, base_w, base_h, map_w, map_h):
        """Sampelt prov_full für das gepufferte Overlay-Gitter via schnellem Zeilen-/Spaltenslice."""
        np = self.np
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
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
        xs_c = np.clip(xs, 0, self.fw - 1)
        ys_c = np.clip(ys, 0, self.fh - 1)
        x_lo = int(xs_c.min())
        x_hi = int(xs_c.max()) + 1
        pids = self.prov_full[ys_c, x_lo:x_hi][:, xs_c - x_lo]
        return pids, valid_x, valid_y, pad, pw, ph_px, vx0, vy0, vw_cov, vh_cov, dx, dy

    def draw_region_highlight(self, surf, region_tuple, view, base_w, base_h, map_w, map_h, selected=False, fast_zoom=False, zoom=None):
        """Zeichnet Hover- oder ausgewählte Region in exakter 1:1-Bildschirmauflösung (100% scharf!)."""
        if region_tuple is None or region_tuple[1] == 0:
            return
        tier, idx = region_tuple[0], region_tuple[1]
        if zoom is not None and zoom < MORIA_MIN_ZOOM and self.is_moria_region((tier, idx)):
            return
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        mode = "sel" if selected else "hov"
        zkey = (mode, tier, idx, round(vw, 3), round(vh, 3), map_w, map_h)

        c = self._hl_cache.get(mode)
        if c is not None and c.get("zkey") == zkey:
            cov_x0 = c.get("cov_x0", c.get("vx0", 0.0))
            cov_y0 = c.get("cov_y0", c.get("vy0", 0.0))
            cov_x1 = c.get("cov_x1", cov_x0 + c.get("vw_cov", 0.0))
            cov_y1 = c.get("cov_y1", cov_y0 + c.get("vh_cov", 0.0))
            inside_cov = (vx >= cov_x0 - 1e-6 and vy >= cov_y0 - 1e-6
                          and vx + vw <= cov_x1 + 1e-6 and vy + vh <= cov_y1 + 1e-6)
            if c.get("surf") is None:
                if inside_cov:
                    return
            elif inside_cov:
                ox = int(round((c["vx0"] - vx) * dx))
                oy = int(round((c["vy0"] - vy) * dy))
                surf.blit(c["surf"], (ox, oy))
                return

        if fast_zoom and c is not None and c.get("id_key") == (tier, idx):
            if c.get("surf") is not None:
                self._blit_scaled_cache(surf, c, view, map_w, map_h)
            return

        np = self.np
        pids, valid_x, valid_y, pad, pw, ph_px, vx0, vy0, vw_cov, vh_cov, dx, dy = self._sample_pids(
            view, base_w, base_h, map_w, map_h
        )
        lut = self.tier_luts[tier]
        if pids.max() >= len(lut):
            pids[pids >= len(lut)] = 0
        mask = (lut[pids] == idx)
        if not np.all(valid_x):
            mask[:, ~valid_x] = False
        if not np.all(valid_y):
            mask[~valid_y, :] = False

        is_moria = selected and self.is_moria_region((tier, idx))
        moria_all = None
        if is_moria and self._moria_lut is not None:
            moria_all = self._moria_lut[pids]
            if not np.all(valid_x):
                moria_all[:, ~valid_x] = False
            if not np.all(valid_y):
                moria_all[~valid_y, :] = False
            bbox_mask = mask | moria_all
            margin = 8
        else:
            bbox_mask = mask
            margin = 6

        rows = np.flatnonzero(np.any(bbox_mask, axis=1))
        if len(rows) == 0:
            self._hl_cache[mode] = {
                "zkey": zkey, "id_key": (tier, idx), "surf": None,
                "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov,
                "cov_x0": vx0, "cov_y0": vy0, "cov_x1": vx0 + vw_cov, "cov_y1": vy0 + vh_cov,
            }
            return

        cols = np.flatnonzero(np.any(bbox_mask, axis=0))
        by0 = max(0, int(rows[0]) - margin)
        by1 = min(ph_px, int(rows[-1]) + margin + 1)
        bx0 = max(0, int(cols[0]) - margin)
        bx1 = min(pw, int(cols[-1]) + margin + 1)
        bh_px = by1 - by0
        bw_px = bx1 - bx0

        mask_b = mask[by0:by1, bx0:bx1]

        # Weich geglättete Konturen & Füllung (ohne Treppchen) ausschließlich auf enger BBox
        s = _blur_smooth(mask_b.astype(np.float32), passes=2)
        fill_w = np.clip((s - 0.34) / 0.36, 0.0, 1.0)
        if selected:
            edge_w = np.clip(1.0 - np.abs(s - 0.50) * 2.8, 0.0, 1.0)
        else:
            edge_w = np.clip(1.0 - np.abs(s - 0.48) * 3.4, 0.0, 1.0)
        outer_w = np.clip(1.0 - np.abs(s - 0.30) * 4.8, 0.0, 1.0) * (1.0 - edge_w * 0.72)

        pm_r = np.zeros((bh_px, bw_px), dtype=np.float32)
        pm_g = np.zeros((bh_px, bw_px), dtype=np.float32)
        pm_b = np.zeros((bh_px, bw_px), dtype=np.float32)
        pm_a = np.zeros((bh_px, bw_px), dtype=np.float32)

        if moria_all is not None:
            # Innenberg-Schnittansicht für Moria / Khazad-dûm (weich anti-aliased):
            # 1. Gesamtes zusammenhängendes Hallennetz glätten
            moria_b = moria_all[by0:by1, bx0:bx1]
            pids_b = pids[by0:by1, bx0:bx1]

            ms = _blur_smooth(moria_b.astype(np.float32), passes=2)
            ms_wide = _blur_smooth(ms, passes=3)
            rock_w = np.clip((ms_wide - 0.05) * 1.4, 0.0, 1.0) * (1.0 - np.clip(ms * 1.8, 0.0, 1.0))
            m_fill_w = np.clip((ms - 0.34) / 0.36, 0.0, 1.0)

            # 2. Dezenter, weicher Fels-Schnitt um das Berginnere
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 32.0, 26.0, 28.0, rock_w * (90.0 / 255.0))

            # 3. Benachbarte Kammern von Khazad-dûm in gedämpftem Fels-Sandstein
            other_w = np.clip(m_fill_w * (1.0 - fill_w), 0.0, 1.0)
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 192.0, 168.0, 128.0, other_w * (138.0 / 255.0))

            # 4. Ausgewählte Halle / Region sanft beleuchtet in warmem Bernstein-Stein
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 232.0, 200.0, 128.0, fill_w * (178.0 / 255.0))

            # 5. Geglättete innere Raumgrenzen zwischen den einzelnen Hallen von Khazad-dûm
            inner_e = np.zeros_like(moria_b)
            inner_e[:-1, :] |= moria_b[:-1, :] & moria_b[1:, :] & (pids_b[:-1, :] != pids_b[1:, :])
            inner_e[:, :-1] |= moria_b[:, :-1] & moria_b[:, 1:] & (pids_b[:, :-1] != pids_b[:, 1:])
            inner_w = np.clip(_blur_smooth(inner_e.astype(np.float32), passes=1) * 1.55, 0.0, 1.0) * m_fill_w
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 98.0, 72.0, 42.0, inner_w * (175.0 / 255.0))

            # 6. Weiche Außenwände der Kammern
            m_wall_w = np.clip(1.0 - np.abs(ms - 0.48) * 3.0, 0.0, 1.0)
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 54.0, 38.0, 24.0, m_wall_w * (195.0 / 255.0))

            # 7. Zarte Sepia-Außenkante & goldene Hervorhebung der gewählten Kammer/Region
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 54.0, 34.0, 18.0, outer_w * (195.0 / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 186.0, 132.0, 42.0, edge_w * (220.0 / 255.0))
        elif selected:
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 238.0, 198.0, 92.0, fill_w * (68.0 / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 54.0, 34.0, 14.0, outer_w * (185.0 / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 176.0, 114.0, 24.0, edge_w * (235.0 / 255.0))
        else:
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 236.0, 206.0, 120.0, fill_w * (42.0 / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 62.0, 42.0, 22.0, outer_w * (120.0 / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 146.0, 98.0, 36.0, edge_w * (200.0 / 255.0))

        rgba = np.zeros((bh_px, bw_px, 4), dtype=np.uint8)
        nz = pm_a > 0.002
        if np.any(nz):
            a_nz = pm_a[nz]
            rgba[nz, 0] = np.clip(pm_r[nz] / a_nz, 0.0, 255.0).astype(np.uint8)
            rgba[nz, 1] = np.clip(pm_g[nz] / a_nz, 0.0, 255.0).astype(np.uint8)
            rgba[nz, 2] = np.clip(pm_b[nz] / a_nz, 0.0, 255.0).astype(np.uint8)
            rgba[nz, 3] = np.clip(a_nz * 255.0, 0.0, 255.0).astype(np.uint8)

        layer = pygame.image.frombuffer(rgba.data, (bw_px, bh_px), "RGBA").convert_alpha()
        surf_vx0 = vx0 + bx0 / dx
        surf_vy0 = vy0 + by0 / dy
        self._hl_cache[mode] = {
            "zkey": zkey, "id_key": (tier, idx), "surf": layer,
            "vx0": surf_vx0, "vy0": surf_vy0, "vw_cov": bw_px / dx, "vh_cov": bh_px / dy,
            "cov_x0": vx0, "cov_y0": vy0, "cov_x1": vx0 + vw_cov, "cov_y1": vy0 + vh_cov,
        }
        surf.blit(layer, (bx0 - pad, by0 - pad))

    def draw_hover_highlight(self, surf, info, view, base_w, base_h, map_w, map_h, fast_zoom=False, zoom=None):
        if fast_zoom:
            return
        self.draw_region_highlight(surf, info, view, base_w, base_h, map_w, map_h, selected=False, fast_zoom=False, zoom=zoom)

    def draw_subterranean_halls(self, surf, zoom, view, base_w, base_h, map_w, map_h, fast_zoom=False, map_style="papier", force_show=False):
        """Blendet die unterirdischen Hallen von Moria / Khazad-dûm strikt erst ab 3,0x-Zoom ein;
        darunter sieht man ausschließlich das Nebelgebirge mit West- und Osttor."""
        if zoom < MORIA_MIN_ZOOM or self._sub_lut is None:
            return
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        fade = min(1.0, (zoom - MORIA_MIN_ZOOM) / 0.45)
        alpha_q = int(round(fade * 10))  # 10 Stufen fürs sanfte Einblenden
        zkey = (alpha_q, map_style, round(vw, 3), round(vh, 3), map_w, map_h)

        c = self._sub_cache
        if c.get("zkey") == zkey:
            cov_x0 = c.get("cov_x0", c.get("vx0", 0.0))
            cov_y0 = c.get("cov_y0", c.get("vy0", 0.0))
            cov_x1 = c.get("cov_x1", cov_x0 + c.get("vw_cov", 0.0))
            cov_y1 = c.get("cov_y1", cov_y0 + c.get("vh_cov", 0.0))
            inside_cov = (vx >= cov_x0 - 1e-6 and vy >= cov_y0 - 1e-6
                          and vx + vw <= cov_x1 + 1e-6 and vy + vh <= cov_y1 + 1e-6)
            if c.get("surf") is None:
                if inside_cov:
                    return
            elif inside_cov:
                ox = int(round((c["vx0"] - vx) * dx))
                oy = int(round((c["vy0"] - vy) * dy))
                surf.blit(c["surf"], (ox, oy))
                return

        if fast_zoom:
            if c.get("surf") is not None:
                self._blit_scaled_cache(surf, c, view, map_w, map_h)
            return

        np = self.np
        pids, valid_x, valid_y, pad, pw, ph_px, vx0, vy0, vw_cov, vh_cov, dx, dy = self._sample_pids(
            view, base_w, base_h, map_w, map_h
        )
        if pids.max() >= len(self._sub_lut):
            pids[pids >= len(self._sub_lut)] = 0
        in_hall = self._sub_lut[pids]
        if not np.all(valid_x):
            in_hall[:, ~valid_x] = False
        if not np.all(valid_y):
            in_hall[~valid_y, :] = False

        rows = np.flatnonzero(np.any(in_hall, axis=1))
        if len(rows) == 0:
            self._sub_cache = {
                "zkey": zkey, "surf": None,
                "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov,
                "cov_x0": vx0, "cov_y0": vy0, "cov_x1": vx0 + vw_cov, "cov_y1": vy0 + vh_cov,
            }
            return

        cols = np.flatnonzero(np.any(in_hall, axis=0))
        by0 = max(0, int(rows[0]) - 6)
        by1 = min(ph_px, int(rows[-1]) + 7)
        bx0 = max(0, int(cols[0]) - 6)
        bx1 = min(pw, int(cols[-1]) + 7)
        bh_px = by1 - by0
        bw_px = bx1 - bx0

        in_hall_b = in_hall[by0:by1, bx0:bx1]
        pids_b = pids[by0:by1, bx0:bx1]

        # Weich geglättete gravierte Bergschnitt-Lasur ausschließlich auf enger BBox
        hs = _blur_smooth(in_hall_b.astype(np.float32), passes=2)
        fill_w = np.clip((hs - 0.34) / 0.36, 0.0, 1.0)
        hs_wide = _blur_smooth(hs, passes=2)
        rock_w = np.clip((hs_wide - 0.04) * 1.4, 0.0, 1.0) * (1.0 - np.clip(hs * 1.6, 0.0, 1.0))

        inner_e = np.zeros_like(in_hall_b)
        inner_e[:-1, :] |= in_hall_b[:-1, :] & in_hall_b[1:, :] & (pids_b[:-1, :] != pids_b[1:, :])
        inner_e[:, :-1] |= in_hall_b[:, :-1] & in_hall_b[:, 1:] & (pids_b[:, :-1] != pids_b[:, 1:])
        inner_w = np.clip(_blur_smooth(inner_e.astype(np.float32), passes=1) * 1.55, 0.0, 1.0) * fill_w
        wall_w = np.clip(1.0 - np.abs(hs - 0.50) * 2.8, 0.0, 1.0)

        k = alpha_q / 10.0
        pm_r = np.zeros((bh_px, bw_px), dtype=np.float32)
        pm_g = np.zeros((bh_px, bw_px), dtype=np.float32)
        pm_b = np.zeros((bh_px, bw_px), dtype=np.float32)
        pm_a = np.zeros((bh_px, bw_px), dtype=np.float32)

        # Hinweis: Hallen-Füllung bei Voll-Fade knapp über pygame-Maskenschwelle 127 (130),
        # gedämpfter warmer Bergton sorgt dennoch für dezente Eingliederung ins Gebirge.
        if map_style == "nacht":
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 24.0, 22.0, 24.0, rock_w * (48.0 * k / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 166.0, 152.0, 128.0, fill_w * (130.0 * k / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 108.0, 96.0, 82.0, inner_w * (122.0 * k / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 212.0, 202, 178.0, wall_w * (156.0 * k / 255.0))
        elif map_style == "farbe":
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 34.0, 34.0, 38.0, rock_w * (48.0 * k / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 126.0, 120.0, 114.0, fill_w * (130.0 * k / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 76.0, 70.0, 64.0, inner_w * (122.0 * k / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 54.0, 48.0, 44.0, wall_w * (156.0 * k / 255.0))
        else:
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 44.0, 36.0, 30.0, rock_w * (48.0 * k / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 158.0, 144.0, 120.0, fill_w * (130.0 * k / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 94.0, 78.0, 58.0, inner_w * (122.0 * k / 255.0))
            pm_r, pm_g, pm_b, pm_a = _over_layer(pm_r, pm_g, pm_b, pm_a, 64.0, 48.0, 34.0, wall_w * (156.0 * k / 255.0))

        rgba = np.zeros((bh_px, bw_px, 4), dtype=np.uint8)
        nz = pm_a > 0.002
        if np.any(nz):
            a_nz = pm_a[nz]
            rgba[nz, 0] = np.clip(pm_r[nz] / a_nz, 0.0, 255.0).astype(np.uint8)
            rgba[nz, 1] = np.clip(pm_g[nz] / a_nz, 0.0, 255.0).astype(np.uint8)
            rgba[nz, 2] = np.clip(pm_b[nz] / a_nz, 0.0, 255.0).astype(np.uint8)
            rgba[nz, 3] = np.clip(a_nz * 255.0, 0.0, 255.0).astype(np.uint8)

        layer = pygame.image.frombuffer(rgba.data, (bw_px, bh_px), "RGBA").convert_alpha()
        surf_vx0 = vx0 + bx0 / dx
        surf_vy0 = vy0 + by0 / dy
        self._sub_cache = {
            "zkey": zkey, "surf": layer,
            "vx0": surf_vx0, "vy0": surf_vy0, "vw_cov": bw_px / dx, "vh_cov": bh_px / dy,
            "cov_x0": vx0, "cov_y0": vy0, "cov_x1": vx0 + vw_cov, "cov_y1": vy0 + vh_cov,
        }
        surf.blit(layer, (bx0 - pad, by0 - pad))

    def draw_medium_borders(self, surf, zoom, view, base_w, base_h, map_w, map_h, fast_zoom=False):
        """Zeichnet ab der Regionen-Stufe (>= 1.50x) weich anti-aliased Sepia-Tintengrenzen."""
        if zoom < 1.50:
            return
        tier = "county" if zoom >= 2.35 else "duchy"
        show_moria = (zoom >= MORIA_MIN_ZOOM)
        vx, vy, vw, vh = view
        dx, dy = map_w / vw, map_h / vh
        zkey = (tier, show_moria, round(vw, 3), round(vh, 3), map_w, map_h)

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
        pids, valid_x, valid_y, pad, pw, ph_px, vx0, vy0, vw_cov, vh_cov, dx, dy = self._sample_pids(
            view, base_w, base_h, map_w, map_h
        )
        lut = self.tier_luts[tier]
        if pids.max() >= len(lut):
            pids[pids >= len(lut)] = 0
        sub = lut[pids]
        if not show_moria and self._moria_hide_lut is not None:
            sub = np.where(self._moria_hide_lut[pids], 0, sub)
        if not np.all(valid_x):
            sub[:, ~valid_x] = 0
        if not np.all(valid_y):
            sub[~valid_y, :] = 0

        pos = sub > 0
        edge = np.zeros((ph_px, pw), dtype=np.uint8)
        edge[:, :-1] = (sub[:, :-1] != sub[:, 1:]) & pos[:, :-1] & pos[:, 1:]
        edge[:-1, :] |= (sub[:-1, :] != sub[1:, :]) & pos[:-1, :] & pos[1:, :]

        # Schneller 1-Pass-[1,2,1]-Blur direkt in uint8 (0..16) + 32-Bit-LUT (0 Float-Arrays!)
        tmp = np.empty((ph_px, pw), dtype=np.uint8)
        tmp[0, :] = 4 * edge[0, :]
        tmp[-1, :] = 4 * edge[-1, :]
        np.add(edge[:-2, :], edge[2:, :], out=tmp[1:-1, :])
        tmp[1:-1, :] += edge[1:-1, :]
        tmp[1:-1, :] += edge[1:-1, :]

        acc = np.empty((ph_px, pw), dtype=np.uint8)
        acc[:, 0] = 4 * tmp[:, 0]
        acc[:, -1] = 4 * tmp[:, -1]
        np.add(tmp[:, :-2], tmp[:, 2:], out=acc[:, 1:-1])
        acc[:, 1:-1] += tmp[:, 1:-1]
        acc[:, 1:-1] += tmp[:, 1:-1]

        rgba = self._border_rgba_luts[tier][acc].view(np.uint8).reshape(ph_px, pw, 4)
        layer = pygame.image.frombuffer(rgba.data, (pw, ph_px), "RGBA").convert_alpha()
        self._border_cache = {"zkey": zkey, "surf": layer, "vx0": vx0, "vy0": vy0, "vw_cov": vw_cov, "vh_cov": vh_cov}
        surf.blit(layer, (-pad, -pad))
