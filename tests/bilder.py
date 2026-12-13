#!/usr/bin/env python3
"""
Paket A.2: Erzeugt Prüfbilder in festen Zuständen inkl. einfacher HTML-Übersicht.

Standard-Ausgabe: /Users/max/LOTR GIT/pruefbilder/<Datum>-<Commit>/ (außerhalb des Repos).
Mit --out <Ordner> kann ein alternativer Ausgabeordner gewählt werden.
"""

import argparse
import datetime
import html
import json
import os
import subprocess
import sys
import time

TESTS_DIR = os.path.dirname(os.path.abspath(__file__))
if TESTS_DIR not in sys.path:
    sys.path.insert(0, TESTS_DIR)

from _harness import (  # noqa: E402
    PRUEFBILDER_DIR,
    REPO_DIR,
    ev,
    key_tap,
    loc_screen,
    minute_for_day,
    mouse_click,
    run_scripted_main,
    x_for_minute,
)


def _git_short_rev():
    try:
        out = subprocess.check_output(
            ["git", "-C", REPO_DIR, "rev-parse", "--short", "HEAD"],
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
        return out or "unknown"
    except Exception:
        return "unknown"


def default_out_dir():
    today = datetime.date.today().isoformat()
    return os.path.join(PRUEFBILDER_DIR, f"{today}-{_git_short_rev()}")


def _settle(n_frames=6, sleep_s=0.05):
    """Lässt Kachel-Loader & Nachschärf-Fenster (>160 ms) vollständig abschließen."""
    for _ in range(n_frames):
        time.sleep(sleep_s)
        yield []


def _jump_day(pygame, hud, day):
    m = hud.TOTAL_RUNTIME - 0.1 if day >= hud.MAX_DAY else minute_for_day(hud, day)
    pos = x_for_minute(hud, m)
    return mouse_click(pygame, pos)


def _jump_minute(pygame, hud, minute):
    pos = x_for_minute(hud, minute)
    return mouse_click(pygame, pos)


# Beschreibungstexte für die HTML-Übersicht (erweiterbar für Pakete B–D)
SHOT_META = {
    "01_start_1x_de":            ("Start 1× (Papier, DE)", "Ausgangslage Tag 0, Grenzen an"),
    "02_start_ohne_grenzen":     ("Start 1× ohne Grenzen", "Reine Grundkarte ohne politische Überlagerung"),
    "03_farbe_1x":               ("Farbstil 1× (DE)", "Tolkien-Farb-Atlas, Übersicht"),
    "04_tag162_rohan_19x":       ("Tag 162 · Rohan 1,9×", "Westfold besetzt, Hornburg hält (F4)"),
    "05_tag173_minas_tirith_22x": ("Tag 173 · Minas Tirith 2,2×", "Pelennor belagert, Minas Tirith hält (F4)"),
    "06_moria_32x":              ("Moria 3,2× (Tag 113)", "Innenberg-Hallen & Kammerbeschriftungen"),
    "07_maxzoom_auenland":       ("Höchstzoom · Auenland", "Detailansicht Hobbingen bei ZOOM_MAX"),
    "08_minzoom_welt":           ("Kleinster Zoom · Welt", "Ganz Mittelerde bei ZOOM_MIN"),
    "09_detail_de":              ("Detailkarte DE", "Angeklickte Region Minas Tirith auf Deutsch"),
    "10_detail_en":              ("Detailkarte EN", "Angeklickte Region Minas Tirith auf Englisch"),
    "11_farbe_mordor_22x":       ("Farbstil · Mordor 2,2×", "Dunkles Gorgoroth, Schicksalsberg & Barad-dûr"),
    "12_ohne_seitenleiste_ende": ("Seitenleiste aus · Tag 222", "Vollbreite, Wiedervereinigtes Königreich"),
    "13_wikimedia_start":        ("Wikimedia · Start 1× (DE)", "Rückfall-Modus ohne CK3-Kacheln"),
    "14_wikimedia_3x_en":        ("Wikimedia · 3,0× (EN)", "Englische Oberfläche im Wikimedia-Modus"),
    "15_mondschrift_vorher":     ("Mondschrift · Vorher (Tag 110)", "Westtor von Moria am 11. Jan. – noch kein Mondlicht-Zeichen"),
    "16_mondschrift_moria_aktiv": ("Mondschrift · Aktiv (Tag 112)", "Westtor von Moria am 13. Jan. ab 2× Zoom inkl. HUD-Hinweis & Hover-Karte"),
    "17_mondschrift_nachher":    ("Mondschrift · Nachher (Tag 115)", "Westtor von Moria am 16. Jan. – Zeichen wieder erloschen"),
    "18_mondschrift_lorien_aktiv": ("Mondschrift · Lórien (Tag 145)", "Zweite Stelle: Silberschimmer im Garten von Lórien am 15. Feb."),
    "19_ebenen_und_hilfe":       ("Ebenen-Menü & Tasten-Hilfe (H)", "Aufgeklapptes Ebenen-Menü und Tasten-Hilfe (Regel 6)"),
    "20_leuchtfeuer_vorher":     ("C.1 Leuchtfeuer · Vorher (Min 500)", "Vor der Zündung – alle 7 Gipfel in Anórien noch dunkel"),
    "21_leuchtfeuer_aktiv":      ("C.1 Leuchtfeuer · Aktiv (Min 540)", "Alle 7 Leuchtfeuer brennen Ost -> West entlang des Weißen Gebirges"),
    "22_leuchtfeuer_nachher":    ("C.1 Leuchtfeuer · Nachher (Tag 176)", "Nach der Schlacht auf dem Pelennor – alle Feuer erloschen"),
    "23_schatten_vorher":        ("C.2 Schatten · Vorher (Tag 169)", "9. März – Gondor und Ithilien noch klar"),
    "24_schatten_aktiv":         ("C.2 Schatten · Aktiv (Tag 173,5)", "Braungraue Wolke über Mordor, Ithilien & Gondor bis Rohan, unter Routen/Namen"),
    "25_schatten_ohne_atmo":     ("C.2 Kontrolle · Atmosphäre AUS (Tag 173,5)", "Taste A aus – Karte ohne Atmosphäre unverändert klar"),
    "26_schatten_nachher":       ("C.2 Schatten · Nachher (Tag 176)", "Nach dem 15. März – Schatten nach Osten gewichen"),
    "27_caradhras_vorher":       ("C.3 Caradhras · Vorher (Tag 109)", "10. Jan. bei 2,2× – Pass noch schneefrei"),
    "28_caradhras_aktiv_nah":    ("C.3 Caradhras · Aktiv 2,2× (Tag 110,5)", "11. Jan. ab Zoom 1,5 – deutliche Schneeschleier und wehende Flocken"),
    "29_caradhras_aktiv_fern":   ("C.3 Caradhras · Aktiv 1,0× (Tag 110,5)", "11. Jan. unter Zoom 1,5 – dezenter kleiner weißer Wirbel am Pass"),
    "30_caradhras_nachher":      ("C.3 Caradhras · Nachher (Tag 112,5)", "13. Jan. – Schneesturm abgeklungen"),
    "31_auge_vorher":            ("C.4 Das Auge · Vorher (Tag 12)", "5. Okt. – kein Ring getragen, Barad-dûr ruhig"),
    "32_auge_wetterspitze":      ("C.4 Das Auge · Wetterspitze (Tag 13)", "6. Okt. – roter Schein von Barad-dûr und roter Ring an der Wetterspitze"),
    "33_auge_schicksalsberg":    ("C.4 Das Auge · Schicksalsberg (Tag 185)", "25. März – Blick auf den Schicksalsberg & Ausbruch beim Einwurf des Rings"),
    "34_auge_erloschen":         ("C.4/C.5 Nach dem Fall (Tag 188)", "Barad-dûr verschwunden, Schicksalsberg ruhiger Berg, Mordor aufgeklart"),
    "35_paket_d_tag173_alle":    ("D · Tag 173 mit ALLEN Ebenen AN", "Lesbarkeitsprobe: Grenzen, Atmosphäre, Weitere Wege, Schlachten & Rohirrim-Zug"),
    "36_schlacht_hornburg_de":   ("D.2/D.3 Hornburg & Isengart-Zug (DE)", "Heereszug Isengarts, pulsierende Schwerter & Schlacht-Detailkarte DE"),
    "37_schlacht_pelennor_en":   ("D.2 Pelennor-Schlachtkarte (EN)", "Schlacht-Detailkarte auf Englisch & Korsarenflotte unter Aragorn"),
    "38_heereszug_morannon":     ("D.3 Heer des Westens (Tag 182)", "Gondor-Heereszug zum Schwarzen Tor & Nebenschauplätze Lórien/Thal"),
    "39_wahrzeichen_geisterpass": ("Wahrzeichen · Rohan & Geisterpass", "Edoras, Helms Klamm, Isengart & Pfade der Toten (Geisterpass)"),
    "40_f0_minhiriath_4x":          ("F.0 · Minhiriath 4×", "Dünn besiedeltes Altland zwischen Baranduin und Gwathló"),
    "41_f0_eriador_bree_bruchtal_4x": ("F.0 · Eriador Bree–Bruchtal 4×", "Weite Leere zwischen Breeland, Wetterspitze und Bruchtal"),
    "42_f0_eregion_3x":             ("F.0 · Eregion 3×", "Verlassenes Elbenland und Ost-in-Edhil vor Moria"),
    "43_f0_uebersicht_1x_papier":   ("F.0 · Übersicht 1× (Papier)", "1× Gesamtansicht zur Schrift-Lesbarkeit (Düsterwald, Rhovanion, Mordor)"),
    "44_f0_uebersicht_1x_farbe":    ("F.0 · Übersicht 1× (Farbe)", "1× Farbstil zur Schrift-Lesbarkeit auf satten Flächen"),
    "45_f0_uebersicht_1x_nacht":    ("F.0 · Übersicht 1× (Nacht)", "1× Kupferstich/Nacht zur Schrift-Lesbarkeit"),
    "46_f0_minas_tirith_22x_tag173": ("F.0 · Minas Tirith 2,2× (Tag 173)", "Schrift-Kollisionsprobe bei Schlacht, Siegeln und Städten"),
    "47_f0_edoras_4x":              ("F.0 · Edoras / Westfold 4×", "Detailansicht Rohan: Weiden, Streusiedlungen & Wahrzeichen"),
    "48_f0_pelennor_4x":            ("F.0 · Pelennor & Rammas 4×", "Pelennor-Felder, Rammas Echor, Minas Tirith & Osgiliath"),
}


def _eigene_shots(ctx):
    pygame = ctx["pygame"]
    hud = ctx["hud"]
    mouse = ctx["mouse"]

    # Feste Referenzgröße 1440x860 + Pause für reproduzierbare Bilder
    pygame.display.set_mode((1440, 860), pygame.RESIZABLE)
    yield [ev(pygame, pygame.VIDEORESIZE, w=1440, h=860, size=(1440, 860))]
    yield key_tap(pygame, pygame.K_SPACE)
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]

    # 01 Start 1x DE (Papier)
    yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "01_start_1x_de"
    yield []

    # 02 Start ohne Grenzen
    yield key_tap(pygame, pygame.K_b)
    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "02_start_ohne_grenzen"
    yield []
    yield key_tap(pygame, pygame.K_b)

    # 03 Farbstil 1x
    while hud.MAP_STYLE != "farbe" and "farbe" in hud._TILE_MAPS:
        yield key_tap(pygame, pygame.K_c)
    yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "03_farbe_1x"
    yield []
    while hud.MAP_STYLE != "papier":
        yield key_tap(pygame, pygame.K_c)

    # 04 Tag 162 Rohan 1.9x
    yield _jump_day(pygame, hud, 162)
    hud.reset_view()
    hud.set_zoom(1.9, focus=loc_screen(hud, "Helm's Deep"))
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "04_tag162_rohan_19x"
    yield []

    # 05 Tag 173 Minas Tirith 2.2x
    yield _jump_day(pygame, hud, 173)
    hud.reset_view()
    hud.set_zoom(2.2, focus=loc_screen(hud, "Minas Tirith"))
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "05_tag173_minas_tirith_22x"
    yield []

    # 09 Detailkarte DE (Minas Tirith angeklickt)
    mt = loc_screen(hud, "Minas Tirith")
    p = (int(mt[0]) + 18, int(mt[1]) + 8)
    mouse[:] = [p[0], p[1]]
    yield [ev(pygame, pygame.MOUSEMOTION, pos=p, rel=(0, 0), buttons=(0, 0, 0))]
    yield mouse_click(pygame, p)
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "09_detail_de"
    yield []

    # 10 Detailkarte EN
    yield key_tap(pygame, pygame.K_l)
    yield from _settle(5, 0.02)
    ctx["shot_name"][0] = "10_detail_en"
    yield []
    yield key_tap(pygame, pygame.K_l)
    yield key_tap(pygame, pygame.K_ESCAPE)
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]

    # 11 Farbstil Mordor 2.2x
    while hud.MAP_STYLE != "farbe" and "farbe" in hud._TILE_MAPS:
        yield key_tap(pygame, pygame.K_c)
    hud.reset_view()
    hud.set_zoom(2.2, focus=loc_screen(hud, "Mount Doom"))
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "11_farbe_mordor_22x"
    yield []
    while hud.MAP_STYLE != "papier":
        yield key_tap(pygame, pygame.K_c)

    # 06 Moria 3.2x (Tag 113)
    yield _jump_day(pygame, hud, 113)
    hud.reset_view()
    hud.set_zoom(3.2, focus=loc_screen(hud, "Moria"))
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "06_moria_32x"
    yield []

    # 07 Höchstzoom Auenland
    yield _jump_day(pygame, hud, 0)
    hud.reset_view()
    hud.set_zoom(hud.ZOOM_MAX, focus=loc_screen(hud, "Hobbiton"))
    yield from _settle(12, 0.04)
    ctx["shot_name"][0] = "07_maxzoom_auenland"
    yield []

    # 08 Kleinster Zoom (Welt)
    hud.reset_view()
    hud.set_zoom(hud.ZOOM_MIN)
    yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "08_minzoom_welt"
    yield []

    # 12 Seitenleiste aus, Ende Tag 222
    hud.reset_view()
    yield key_tap(pygame, pygame.K_TAB)
    yield _jump_day(pygame, hud, 222)
    yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "12_ohne_seitenleiste_ende"
    yield []
    yield key_tap(pygame, pygame.K_TAB)

    # 15–17 Mondschrift Moria-Westtor: vorher (Tag 110), aktiv (Tag 112), nachher (Tag 115)
    yield _jump_day(pygame, hud, 110)
    hud.reset_view()
    hud.set_zoom(2.8, focus=loc_screen(hud, "Moria"))
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "15_mondschrift_vorher"
    yield []

    yield _jump_day(pygame, hud, 112)
    yield from _settle(6, 0.03)
    mp = loc_screen(hud, "Moria")
    mouse[:] = [int(mp[0]), int(mp[1])]
    yield [ev(pygame, pygame.MOUSEMOTION, pos=tuple(mouse), rel=(0, 0), buttons=(0, 0, 0))]
    yield []
    ctx["shot_name"][0] = "16_mondschrift_moria_aktiv"
    yield []

    yield _jump_day(pygame, hud, 115)
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "17_mondschrift_nachher"
    yield []

    # 18 Zweite Mondschrift-Stelle: Lórien am 15. Feb. 3019 (Tag 145)
    yield _jump_day(pygame, hud, 145)
    hud.reset_view()
    hud.set_zoom(2.8, focus=loc_screen(hud, "Lothlorien"))
    yield from _settle(10, 0.04)
    lp = loc_screen(hud, "Lothlorien")
    mouse[:] = [int(lp[0]), int(lp[1])]
    yield [ev(pygame, pygame.MOUSEMOTION, pos=tuple(mouse), rel=(0, 0), buttons=(0, 0, 0))]
    yield []
    ctx["shot_name"][0] = "18_mondschrift_lorien_aktiv"
    yield []

    # 19 Ebenen-Menü & Tasten-Hilfe (H)
    yield _jump_day(pygame, hud, 0)
    hud.reset_view()
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]
    yield mouse_click(pygame, hud.layers_btn_rect().center)
    yield key_tap(pygame, pygame.K_h)
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "19_ebenen_und_hilfe"
    yield []
    yield key_tap(pygame, pygame.K_h)
    yield mouse_click(pygame, hud.layers_btn_rect().center)

    # --- Paket C: Atmosphäre (Vorher / Aktiv / Nachher je Effekt) ---
    # C.1 Leuchtfeuer von Gondor (Fokus Mitte der Kette zwischen Minas Tirith und Edoras)
    hud.reset_view()
    hud.CAM_X = (3955.0 / 8192.0) * hud.BASE_W
    hud.CAM_Y = (1825.0 / 5632.0) * hud.BASE_H
    hud.set_zoom(2.1)
    yield _jump_minute(pygame, hud, 500.5)
    yield from _settle(8, 0.03)
    ctx["shot_name"][0] = "20_leuchtfeuer_vorher"
    yield []

    yield _jump_minute(pygame, hud, 540.0)
    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "21_leuchtfeuer_aktiv"
    yield []

    yield _jump_day(pygame, hud, 176.0)
    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "22_leuchtfeuer_nachher"
    yield []

    # C.2 Schatten aus Mordor (Gondor/Ithilien/Mordor/Rohan-Rand bei 1,25×)
    hud.reset_view()
    hud.CAM_X = (4080.0 / 8192.0) * hud.BASE_W
    hud.CAM_Y = (1840.0 / 5632.0) * hud.BASE_H
    hud.set_zoom(1.25)
    yield _jump_day(pygame, hud, 169.0)
    yield from _settle(8, 0.03)
    ctx["shot_name"][0] = "23_schatten_vorher"
    yield []

    yield _jump_day(pygame, hud, 173.5)
    yield from _settle(5, 0.02)
    ctx["shot_name"][0] = "24_schatten_aktiv"
    yield []

    yield key_tap(pygame, pygame.K_a)
    yield from _settle(3, 0.02)
    ctx["shot_name"][0] = "25_schatten_ohne_atmo"
    yield []
    yield key_tap(pygame, pygame.K_a)

    yield _jump_day(pygame, hud, 176.0)
    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "26_schatten_nachher"
    yield []

    # C.3 Schneesturm am Caradhras (Vorher, Aktiv 2,2×, Aktiv 1,0×, Nachher)
    hud.reset_view()
    hud.set_zoom(2.2, focus=loc_screen(hud, "Caradhras"))
    yield _jump_day(pygame, hud, 109.0)
    yield from _settle(8, 0.03)
    ctx["shot_name"][0] = "27_caradhras_vorher"
    yield []

    yield _jump_day(pygame, hud, 110.5)
    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "28_caradhras_aktiv_nah"
    yield []

    hud.reset_view()
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "29_caradhras_aktiv_fern"
    yield []

    hud.set_zoom(2.2, focus=loc_screen(hud, "Caradhras"))
    yield _jump_day(pygame, hud, 112.5)
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "30_caradhras_nachher"
    yield []

    # C.4 Das Auge von Barad-dûr (Vorher Tag 12, Wetterspitze Tag 13, Schicksalsberg Tag 185, Erloschen Tag 186)
    hud.reset_view()
    yield _jump_day(pygame, hud, 12.0)
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "31_auge_vorher"
    yield []

    yield _jump_day(pygame, hud, 13.0)
    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "32_auge_wetterspitze"
    yield []

    hud.reset_view()
    hud.CAM_X = (4310.0 / 8192.0) * hud.BASE_W
    hud.CAM_Y = (1815.0 / 5632.0) * hud.BASE_H
    hud.set_zoom(2.1)
    yield _jump_minute(pygame, hud, 690.5)
    yield from _settle(8, 0.03)
    ctx["shot_name"][0] = "33_auge_schicksalsberg"
    yield []

    yield _jump_day(pygame, hud, 188.0)
    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "34_auge_erloschen"
    yield []

    # --- Paket D: Weitere Wege, Schlachten & Heereszüge + neue Wahrzeichen ---
    # 35 Tag 173 mit ALLEN Ebenen AN (Pflicht-Lesbarkeitsbild)
    hud.reset_view()
    hud.CAM_X = (3980.0 / 8192.0) * hud.BASE_W
    hud.CAM_Y = (1880.0 / 5632.0) * hud.BASE_H
    hud.set_zoom(1.35)
    yield _jump_day(pygame, hud, 173.0)
    yield from _settle(8, 0.03)
    ctx["shot_name"][0] = "35_paket_d_tag173_alle"
    yield []

    # 36 Hornburg (Tag 163): Heereszug Isengarts + Schlacht-Detailkarte DE
    hud.reset_view()
    hud.set_zoom(2.1, focus=loc_screen(hud, "Helm's Deep"))
    yield _jump_day(pygame, hud, 163.0)
    yield from _settle(8, 0.03)
    hp = loc_screen(hud, "Helm's Deep")
    mouse[:] = [int(hp[0]), int(hp[1])]
    yield [ev(pygame, pygame.MOUSEMOTION, pos=tuple(mouse), rel=(0, 0), buttons=(0, 0, 0))]
    yield mouse_click(pygame, (int(hp[0]), int(hp[1])))
    yield []
    ctx["shot_name"][0] = "36_schlacht_hornburg_de"
    yield []
    yield key_tap(pygame, pygame.K_ESCAPE)

    # 37 Pelennor (Tag 175): Schlacht-Detailkarte EN + Korsarenflotte unter Aragorn
    yield key_tap(pygame, pygame.K_l)
    hud.reset_view()
    hud.set_zoom(2.0, focus=loc_screen(hud, "Minas Tirith"))
    yield _jump_day(pygame, hud, 175.0)
    yield from _settle(8, 0.03)
    pp = hud.world((4117.3 / 8192.0, 1883.5 / 5632.0))
    mouse[:] = [int(pp[0]), int(pp[1])]
    yield [ev(pygame, pygame.MOUSEMOTION, pos=tuple(mouse), rel=(0, 0), buttons=(0, 0, 0))]
    yield mouse_click(pygame, (int(pp[0]), int(pp[1])))
    yield []
    ctx["shot_name"][0] = "37_schlacht_pelennor_en"
    yield []
    yield key_tap(pygame, pygame.K_ESCAPE)
    yield key_tap(pygame, pygame.K_l)
    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]

    # 38 Heer des Westens (Tag 182) & Nebenschauplätze
    hud.reset_view()
    hud.CAM_X = (4120.0 / 8192.0) * hud.BASE_W
    hud.CAM_Y = (1620.0 / 5632.0) * hud.BASE_H
    hud.set_zoom(1.3)
    yield _jump_day(pygame, hud, 182.0)
    yield from _settle(8, 0.03)
    ctx["shot_name"][0] = "38_heereszug_morannon"
    yield []

    # 39 Ikonische Wahrzeichen: Rohan, Edoras, Helms Klamm, Isengart & Geisterpass (Pfade der Toten)
    hud.reset_view()
    hud.CAM_X = (3640.0 / 8192.0) * hud.BASE_W
    hud.CAM_Y = (1675.0 / 5632.0) * hud.BASE_H
    hud.set_zoom(2.35)
    yield _jump_day(pygame, hud, 168.0)
    yield from _settle(8, 0.03)
    ctx["shot_name"][0] = "39_wahrzeichen_geisterpass"
    yield []

    # --- Paket F.0: 9 feste Prüf-Ausschnitte (40..48) ---
    def _go_xy(x_1x, y_1x, z_val):
        hud.reset_view()
        hud.CAM_X = (float(x_1x) / 8192.0) * hud.BASE_W
        hud.CAM_Y = (float(y_1x) / 5632.0) * hud.BASE_H
        hud.set_zoom(z_val)

    mouse[:] = [hud.WIN_W - 4, hud.WIN_H - 4]
    while hud.MAP_STYLE != "papier":
        yield key_tap(pygame, pygame.K_c)
    yield _jump_day(pygame, hud, 0.0)

    # 40 Minhiriath 4x
    _go_xy(3165.0, 1265.0, 4.0)
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "40_f0_minhiriath_4x"
    yield []

    # 41 Eriador zwischen Bree und Bruchtal 4x
    _go_xy(3360.0, 1055.0, 4.0)
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "41_f0_eriador_bree_bruchtal_4x"
    yield []

    # 42 Eregion 3x
    _go_xy(3485.0, 1265.0, 3.0)
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "42_f0_eregion_3x"
    yield []

    # 43 Übersicht 1x Papier
    hud.reset_view()
    yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "43_f0_uebersicht_1x_papier"
    yield []

    # 44 Übersicht 1x Farbe
    if "farbe" in hud._TILE_MAPS:
        while hud.MAP_STYLE != "farbe":
            yield key_tap(pygame, pygame.K_c)
        yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "44_f0_uebersicht_1x_farbe"
    yield []

    # 45 Übersicht 1x Nacht
    if "nacht" in hud._TILE_MAPS:
        while hud.MAP_STYLE != "nacht":
            yield key_tap(pygame, pygame.K_c)
        yield from _settle(8, 0.04)
    ctx["shot_name"][0] = "45_f0_uebersicht_1x_nacht"
    yield []

    while hud.MAP_STYLE != "papier":
        yield key_tap(pygame, pygame.K_c)

    # 46 Minas Tirith 2,2x an Tag 173
    yield _jump_day(pygame, hud, 173.0)
    _go_xy(4106.0, 1882.0, 2.2)
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "46_f0_minas_tirith_22x_tag173"
    yield []

    # 47 Edoras / Westfold 4x
    yield _jump_day(pygame, hud, 0.0)
    _go_xy(3660.0, 1685.0, 4.0)
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "47_f0_edoras_4x"
    yield []

    # 48 Pelennor 4x
    _go_xy(4106.0, 1882.0, 4.0)
    yield from _settle(10, 0.04)
    ctx["shot_name"][0] = "48_f0_pelennor_4x"
    yield []

    yield [ev(pygame, pygame.QUIT)]


def _wiki_shots(ctx):
    pygame = ctx["pygame"]
    hud = ctx["hud"]
    mouse = ctx["mouse"]

    pygame.display.set_mode((1440, 860), pygame.RESIZABLE)
    yield [ev(pygame, pygame.VIDEORESIZE, w=1440, h=860, size=(1440, 860))]
    yield key_tap(pygame, pygame.K_SPACE)
    mouse[:] = [8, 8]

    yield from _settle(4, 0.02)
    ctx["shot_name"][0] = "13_wikimedia_start"
    yield []

    yield _jump_day(pygame, hud, 173)
    hud.reset_view()
    hud.set_zoom(3.0, focus=loc_screen(hud, "Minas Tirith"))
    yield key_tap(pygame, pygame.K_l)
    yield from _settle(6, 0.03)
    ctx["shot_name"][0] = "14_wikimedia_3x_en"
    yield []

    yield [ev(pygame, pygame.QUIT)]


def _write_gallery_html(out_dir, entries):
    entries = sorted(entries, key=lambda e: e["name"])
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    rev = _git_short_rev()
    cards = []
    for e in entries:
        title, desc = SHOT_META.get(e["name"], (e["name"], ""))
        fname = os.path.basename(e["path"])
        cards.append(
            f'<figure class="card">'
            f'<a href="{html.escape(fname)}" target="_blank">'
            f'<img src="{html.escape(fname)}" alt="{html.escape(title)}" loading="lazy">'
            f'</a>'
            f'<figcaption><strong>{html.escape(title)}</strong> '
            f'<span class="meta">Zoom {e["zoom"]}× · {html.escape(fname)}</span><br>'
            f'<span class="desc">{html.escape(desc)}</span></figcaption>'
            f'</figure>'
        )
    doc = f"""<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Prüfbilder – {html.escape(rev)} ({html.escape(now_str)})</title>
<style>
  body {{ font-family: system-ui, -apple-system, sans-serif; margin: 20px; background: #1c1917; color: #ece5d8; }}
  h1 {{ font-size: 20px; margin: 0 0 6px; color: #e2be70; }}
  p.sub {{ margin: 0 0 18px; color: #b5ab98; font-size: 13px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 16px; }}
  .card {{ margin: 0; background: #262220; border: 1px solid #3c3530; border-radius: 8px; overflow: hidden; }}
  .card img {{ width: 100%; display: block; background: #111; }}
  figcaption {{ padding: 10px 12px; font-size: 13px; line-height: 1.4; }}
  .meta {{ color: #a89f8c; font-size: 12px; margin-left: 6px; }}
  .desc {{ color: #cbc2b0; font-size: 12px; }}
</style>
</head>
<body>
  <h1>Prüfbilder · Mittelerde-Simulation ({html.escape(rev)})</h1>
  <p class="sub">Erzeugt am {html.escape(now_str)} · {len(entries)} Ansichten · Klick auf ein Bild öffnet die volle Größe.</p>
  <div class="grid">
    {"".join(cards)}
  </div>
</body>
</html>
"""
    index_path = os.path.join(out_dir, "index.html")
    with open(index_path, "w", encoding="utf-8") as f:
        f.write(doc)
    return index_path


def _run_mode(mode, out_dir):
    if mode == "eigene":
        ctx = run_scripted_main(_eigene_shots, argv=["--map", "eigene"], shot_dir=out_dir)
    else:
        ctx = run_scripted_main(_wiki_shots, argv=["--map", "wikimedia"], shot_dir=out_dir)
    out = [{"name": n, "path": p, "zoom": z} for n, p, z in ctx["saved_shots"]]
    print("SHOTS_JSON:" + json.dumps(out))


def run_all(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    t0 = time.perf_counter()
    all_entries = []
    for mode in ("eigene", "wikimedia"):
        cmd = [sys.executable, os.path.abspath(__file__), "--mode", mode, "--out", out_dir]
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            print(f"[A.2 Bilder FEHLER] Modus {mode} exit={proc.returncode}")
            print(proc.stdout)
            print(proc.stderr)
            return 1
        for line in (proc.stdout or "").splitlines():
            if line.startswith("SHOTS_JSON:"):
                all_entries.extend(json.loads(line[len("SHOTS_JSON:"):]))
    if len(all_entries) < 12:
        print(f"[A.2 Bilder FEHLER] Zu wenige Bilder erzeugt: {len(all_entries)}")
        return 1
    for e in all_entries:
        if not os.path.isfile(e["path"]) or os.path.getsize(e["path"]) < 5000:
            print(f"[A.2 Bilder FEHLER] Bild ungültig oder leer: {e['path']}")
            return 1
    index_path = _write_gallery_html(out_dir, all_entries)
    print(f"[A.2 Bilder] {len(all_entries)} Prüfbilder + Galerie in {time.perf_counter() - t0:.1f} s -> {index_path}")
    return 0


def main():
    parser = argparse.ArgumentParser(description="Paket A.2: Prüfbilder in festen Zuständen.")
    parser.add_argument("--out", default=None, help="Zielordner (Standard: pruefbilder/<Datum>-<Commit>/).")
    parser.add_argument("--mode", choices=("eigene", "wikimedia"), default=None)
    args = parser.parse_args()
    out_dir = os.path.abspath(args.out) if args.out else default_out_dir()
    if args.mode:
        _run_mode(args.mode, out_dir)
    else:
        sys.exit(run_all(out_dir))


if __name__ == "__main__":
    main()
