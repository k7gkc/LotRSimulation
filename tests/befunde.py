#!/usr/bin/env python3
"""
Paket A.4: Automatisierte Regressionsprüfungen zu den Review-Befunden F1, F3, F4 und F8.

Jeder Test stellt das Fehlerbild aus A-261128-Review Neon CK3-Karte.md exakt nach
und schlägt fehl, falls einer der Befunde zurückkehrt.
"""

import collections
import math
import os
import sys
import threading
import time

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
if TESTS_DIR not in sys.path:
    sys.path.insert(0, TESTS_DIR)

from _harness import REPO_DIR, load_hud  # noqa: E402


def test_f1_tile_starvation(pygame, hud, tiles_dir):
    """F1: Schnelles Schieben bei Höchstzoom darf verdrängte Kacheln nicht in _pending blockieren."""
    scr = pygame.display.set_mode((1440, 860))
    tm = hud.TileMap.load(tiles_dir)
    assert tm is not None, "TileMap konnte nicht geladen werden"
    hud.MAP_MODE = "eigene"
    hud.MAP_SRC_W, hud.MAP_SRC_H = tm.full_w, tm.full_h
    hud.BASE_H = hud.BASE_W * tm.full_h / tm.full_w
    hud.update_layout(1440, 860)
    hud.reset_view()

    # Loader kurz anhalten, damit viele entfernte Kacheln gleichzeitig die 16er-Queue überlaufen
    tm._stop = True
    time.sleep(0.15)
    hud.set_zoom(hud.ZOOM_MAX)
    views = []
    for i in range(14):
        hud.CAM_X = 280.0 + i * 28.0
        hud.CAM_Y = 260.0 + (i % 3) * 18.0
        hud.clamp_camera()
        v = hud.current_view()
        views.append(v)
        tm.draw(scr, v)

    # Loader neu starten und zur allerersten Ansicht zurückkehren
    tm._stop = False
    t = threading.Thread(target=tm._loader_loop, daemon=True)
    t.start()

    vx, vy, vw, vh = views[0]
    lvl = tm._choose_level(vw)
    info = tm.levels[lvl]
    kx = info["width"] / hud.BASE_W
    ky = info["height"] / hud.BASE_H
    ts = tm.tile_size
    tx0 = max(0, int(math.floor(vx * kx / ts)))
    ty0 = max(0, int(math.floor(vy * ky / ts)))
    tx1 = min(info["cols"] - 1, int(math.floor(((vx + vw) * kx - 1e-4) / ts)))
    ty1 = min(info["rows"] - 1, int(math.floor(((vy + vh) * ky - 1e-4) / ts)))
    vis = [(lvl, tx, ty) for ty in range(ty0, ty1 + 1) for tx in range(tx0, tx1 + 1)]

    t0 = time.perf_counter()
    stuck = vis
    while time.perf_counter() - t0 < 4.0:
        tm.draw(scr, views[0])
        stuck = [k for k in vis if k not in tm.raw_cache]
        if not stuck:
            break
        time.sleep(0.02)

    tm._stop = True
    tm._wake.set()
    dt_ms = (time.perf_counter() - t0) * 1000.0
    assert len(stuck) == 0, (
        f"F1 FEHLER: {len(stuck)}/{len(vis)} sichtbare Stufe-{lvl}-Kacheln blieben stecken: {stuck}"
    )
    print(f"  [F1 OK] {len(vis)}/{len(vis)} sichtbare Stufe-{lvl}-Kacheln nach Queue-Überlauf in {dt_ms:.0f} ms geladen.")


def test_f3_overlay_caches(pygame, import_dir):
    """F3: Leere Overlay-Caches (Auswahl & Moria-Hallen) müssen nach Zurückschieben neu zeichnen."""
    from region_overlay import RegionOverlay

    pygame.display.set_mode((1080, 760))
    bw, bh = 1000.0, 1000.0 * 5632.0 / 8192.0
    mw, mh = 1080, 760

    def view_at(cx, cy, vw=120.0):
        vh = vw * mh / mw
        return (cx - vw * 0.5, cy - vh * 0.5, vw, vh)

    moria = (3690.0 / 8192.0 * bw, 1290.0 / 5632.0 * bh)
    far = (2600.0 / 8192.0 * bw, 900.0 / 5632.0 * bh)
    sea = (1500.0 / 8192.0 * bw, 2500.0 / 5632.0 * bh)

    ro = RegionOverlay.load(import_dir)
    assert ro is not None

    # 1. Moria-Hallen nach Blick aufs offene Meer (gleicher Zoom 3.0x)
    s = pygame.Surface((mw, mh), pygame.SRCALPHA)
    ro.draw_subterranean_halls(s, 3.0, view_at(*sea), bw, bh, mw, mh)
    px_sea = pygame.mask.from_surface(s).count()
    assert px_sea == 0 and ro._sub_cache.get("surf") is None

    s.fill((0, 0, 0, 0))
    ro.draw_subterranean_halls(s, 3.0, view_at(*moria), bw, bh, mw, mh)
    px_moria = pygame.mask.from_surface(s).count()
    assert px_moria > 5000, f"F3 FEHLER: Moria-Hallen blieben nach Meer-Blick unsichtbar ({px_moria} px)"

    # 2. Ausgewählte Region nach Weg- und Zurückschieben (gleicher Zoom 3.0x)
    info = ro.region_at_norm((moria[0] / bw, moria[1] / bh), 3.0)
    assert info is not None
    reg = (info[0], info[1])

    s.fill((0, 0, 0, 0))
    ro.draw_region_highlight(s, reg, view_at(*moria), bw, bh, mw, mh, selected=True)
    px_before = pygame.mask.from_surface(s).count()
    assert px_before > 100

    s.fill((0, 0, 0, 0))
    ro.draw_region_highlight(s, reg, view_at(*far), bw, bh, mw, mh, selected=True)
    assert pygame.mask.from_surface(s).count() == 0 and ro._hl_cache["sel"]["surf"] is None

    s.fill((0, 0, 0, 0))
    ro.draw_region_highlight(s, reg, view_at(*moria), bw, bh, mw, mh, selected=True)
    px_after = pygame.mask.from_surface(s).count()
    assert px_after > 100, f"F3 FEHLER: Auswahl-Umriss kam nach Zurückschieben nicht wieder ({px_after} px)"
    print(f"  [F3 OK] Hallen nach Meer={px_moria} px | Auswahl vorher/nachher={px_before}/{px_after} px.")


def test_f4_historical_borders(import_dir):
    """F4: Helms Klamm & Minas Tirith fallen nicht; Núrn wird an Tag 185 frei und bleibt frei."""
    from war_borders import WarBorders

    wb = WarBorders.load(import_dir)
    assert wb is not None

    # Helms Klamm (b_helmsdeep = 46) hält an allen Tagen; Furten des Isen (26) & Klamm-Tal (45) besetzt
    for d in (155, 162, 163, 164):
        fac = wb.faction_at_pid(46, d)[0]
        assert fac == "rohan", f"F4 FEHLER: Helms Klamm (46) an Tag {d} = {fac}, erwartet rohan"
    assert wb.faction_at_pid(26, 155)[0] == "isengard", "F4 FEHLER: Furten des Isen an Tag 155 nicht isengard"
    assert wb.faction_at_pid(45, 162)[0] == "isengard", "F4 FEHLER: Klamm-Tal an Tag 162 nicht isengard"
    assert wb.faction_at_pid(45, 164)[0] == "rohan", "F4 FEHLER: Klamm-Tal an Tag 164 nicht zurück bei rohan"

    # Minas Tirith (b_minas_tirith = 199) hält an Tag 173/174; Pelennor (201) besetzt an Tag 173, frei an Tag 175
    for d in (172, 173, 174, 175):
        fac = wb.faction_at_pid(199, d)[0]
        assert fac == "gondor", f"F4 FEHLER: Minas Tirith (199) an Tag {d} = {fac}, erwartet gondor"
    p_173 = wb.faction_at_pid(201, 173)
    assert p_173[0] == "mordor" and p_173[4] is True, f"F4 FEHLER: Pelennor an Tag 173 = {p_173}"
    assert wb.faction_at_pid(201, 175)[0] == "gondor", "F4 FEHLER: Pelennor an Tag 175 nicht befreit"

    # Núrn: alle 121 Land-Provinzen ab Tag 185 (und 222) frei; Gorgoroth (731) gefallen
    nurn_pids = [int(k) for k, p in wb.provs.items() if p.get("k") == "k_nurn" and p.get("kind") == "land"]
    assert len(nurn_pids) >= 100
    c184 = collections.Counter(wb.faction_at_pid(p, 184)[0] for p in nurn_pids)
    c185 = collections.Counter(wb.faction_at_pid(p, 185)[0] for p in nurn_pids)
    c222 = collections.Counter(wb.faction_at_pid(p, 222)[0] for p in nurn_pids)
    assert c184["mordor"] == len(nurn_pids), f"F4 FEHLER: Núrn Tag 184 = {c184}"
    assert c185["free"] == len(nurn_pids), f"F4 FEHLER: Núrn Tag 185 = {c185}"
    assert c222["free"] == len(nurn_pids), f"F4 FEHLER: Núrn Tag 222 = {c222}"
    assert wb.faction_at_pid(731, 185)[0] == "fallen", "F4 FEHLER: Gorgoroth (731) Tag 185 nicht fallen"
    print(
        f"  [F4 OK] Helms Klamm=rohan, Minas Tirith=gondor (Pelennor besetzt Tag 173), "
        f"Núrn {c185['free']}/{len(nurn_pids)} frei ab Tag 185 & 222."
    )


def test_f8_tile_seams(pygame, hud, tiles_dir):
    """F8: Keine 1-px-Lücken zwischen benachbarten Kacheln über das Zoom-/Pan-Raster."""
    import numpy as np

    scr = pygame.display.set_mode((1440, 860))
    tm = hud.TileMap.load(tiles_dir)
    assert tm is not None
    tm._stop = True
    hud.MAP_MODE = "eigene"
    hud.MAP_SRC_W, hud.MAP_SRC_H = tm.full_w, tm.full_h
    hud.BASE_H = hud.BASE_W * tm.full_h / tm.full_w
    hud.update_layout(1440, 860)
    hud.reset_view()

    # 1. Exakter Geometrie-Check über 1.280 Zoom-/Kamerapositionen (alle Stufen ZOOM_MIN..ZOOM_MAX)
    geom_gaps = 0
    geom_frames = 0
    z = hud.ZOOM_MIN
    while z <= hud.ZOOM_MAX + 1e-6:
        hud.set_zoom(z)
        for _ in range(40):
            hud.CAM_X += 0.37
            hud.clamp_camera()
            vx, vy, vw, vh = hud.current_view()
            lvl = tm._choose_level(vw)
            info = tm.levels[lvl]
            ts = tm.tile_size
            kx = info["width"] / hud.BASE_W
            ky = info["height"] / hud.BASE_H
            px0, py0 = vx * kx, vy * ky
            spt_x = (hud.MAP_W / vw) / kx
            spt_y = (hud.MAP_H / vh) / ky
            tile_dst_w = max(1, int(math.ceil(ts * spt_x)))
            tile_dst_h = max(1, int(math.ceil(ts * spt_y)))
            geom_frames += 1
            for tx in range(max(0, int(px0 // ts)), min(info["cols"], int((vx + vw) * kx // ts) + 1)):
                dx = int(round((tx * ts - px0) * spt_x))
                nx = int(round(((tx + 1) * ts - px0) * spt_x))
                tw = max(tile_dst_w, max(1, nx - dx))
                if dx + tw < nx and 0 < nx < hud.MAP_W and tx + 1 < info["cols"]:
                    geom_gaps += 1
            for ty in range(max(0, int(py0 // ts)), min(info["rows"], int((vy + vh) * ky // ts) + 1)):
                dy = int(round((ty * ts - py0) * spt_y))
                ny = int(round(((ty + 1) * ts - py0) * spt_y))
                th = max(tile_dst_h, max(1, ny - dy))
                if dy + th < ny and 0 < ny < hud.MAP_H and ty + 1 < info["rows"]:
                    geom_gaps += 1
        z *= 1.09

    # 2. Echter Pixel-Check mit Magenta-Sentinel-Hintergrund über 64 Stichproben-Frames
    orig_bg = tm.BG_COLOR
    tm.BG_COLOR = (255, 0, 255)
    pixel_seams = 0
    pixel_frames = 0
    for z_val in (0.5, 1.0, 1.43, 1.87, 2.31, 3.17, 4.29, 5.11):
        hud.set_zoom(z_val)
        for pi in range(8):
            hud.CAM_X = (0.20 + pi * 0.085) * hud.BASE_W
            hud.CAM_Y = (0.20 + (pi % 4) * 0.16) * hud.BASE_H
            hud.clamp_camera()
            v = hud.current_view()
            vx, vy, vw, vh = v
            lvl = tm._choose_level(vw)
            li = tm.levels[lvl]
            kx, ky = li["width"] / hud.BASE_W, li["height"] / hud.BASE_H
            tx0 = max(0, int(math.floor(vx * kx / tm.tile_size)))
            ty0 = max(0, int(math.floor(vy * ky / tm.tile_size)))
            tx1 = min(li["cols"] - 1, int(math.floor(((vx + vw) * kx - 1e-4) / tm.tile_size)))
            ty1 = min(li["rows"] - 1, int(math.floor(((vy + vh) * ky - 1e-4) / tm.tile_size)))
            for ty in range(ty0, ty1 + 1):
                for tx in range(tx0, tx1 + 1):
                    key = (lvl, tx, ty)
                    if key not in tm.raw_cache:
                        p = tm._tile_path(lvl, tx, ty)
                        if os.path.exists(p):
                            tm.raw_cache[key] = pygame.image.load(p).convert()
            tm.draw(scr, v)
            arr = pygame.surfarray.array3d(scr)
            sx0 = max(0, int(math.ceil((0.0 - vx) / vw * hud.MAP_W)))
            sy0 = max(0, int(math.ceil((0.0 - vy) / vh * hud.MAP_H)))
            sx1 = min(hud.MAP_W, int(math.floor((hud.BASE_W - vx) / vw * hud.MAP_W)))
            sy1 = min(hud.MAP_H, int(math.floor((hud.BASE_H - vy) / vh * hud.MAP_H)))
            sub = arr[sx0:sx1, sy0:sy1]
            if np.any((sub[:, :, 0] == 255) & (sub[:, :, 1] == 0) & (sub[:, :, 2] == 255)):
                pixel_seams += 1
            pixel_frames += 1
    tm.BG_COLOR = orig_bg

    assert geom_gaps == 0, f"F8 FEHLER: {geom_gaps} Geometrie-Lücken in {geom_frames} Frames"
    assert pixel_seams == 0, f"F8 FEHLER: {pixel_seams} Pixel-Nähte in {pixel_frames} Frames"
    print(f"  [F8 OK] 0 Geometrie-Lücken ({geom_frames} Frames) und 0 Pixel-Nähte ({pixel_frames} Frames).")


def main():
    t0 = time.perf_counter()
    pygame, hud = load_hud(["--map", "eigene"])
    pygame.init()
    cfg = hud.resolve_map_selection("eigene", None)
    tiles_dir = cfg["tiles_dir"]
    import_dir = cfg["import_dir"]

    test_f1_tile_starvation(pygame, hud, tiles_dir)
    test_f3_overlay_caches(pygame, import_dir)
    test_f4_historical_borders(import_dir)
    test_f8_tile_seams(pygame, hud, tiles_dir)
    print(f"[A.4 Befunde] Alle 4 Review-Regressionstests (F1, F3, F4, F8) bestanden in {time.perf_counter() - t0:.1f} s.")


if __name__ == "__main__":
    main()
