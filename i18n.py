"""
Zweisprachigkeit (Deutsch Standard, umschaltbar auf Englisch ohne Neustart)
gemäß Nachtrag E3.

Enthält alle HUD-Beschriftungen, Filmtitel, Datumsangaben, Ereignistexte,
Gruppen-/Gefallenen-Namen und deutschen Filmnamen für alle 28 Orte.
Läuft ohne Pillow/numpy, damit auch --map wikimedia vollständig zweisprachig ist.
"""

UI = {
    "de": {
        "window_title": "Mittelerde-HUD – Der Ringkrieg",
        "date": "DATUM",
        "film_ext": "FILM (ERWEITERTE FASSUNG)",
        "event": "EREIGNIS",
        "legend": "LEGENDE",
        "playing": "LÄUFT",
        "paused": "PAUSIERT",
        "speed": "TEMPO",
        "zoom": "ZOOM",
        "at_prefix": "bei ",
        "through_prefix": "zieht durch: ",
        "yet_to_set_out": "noch nicht aufgebrochen",
        "journey_ended": "Reise beendet",
        "with_pippin": "bei Pippin",
        "with_fellowship": "bei den Gefährten",
        "map_missing": "Kartenbild fehlt (assets/middle_earth_bg.png)",
        "tier_realm": "Reich",
        "tier_duchy": "Region",
        "tier_county": "Gebiet",
        "route_regions": "Durchquerte Gebiete: ",
        "borders_on": "Grenzen: AN",
        "borders_off": "Grenzen: AUS",
        "layers_btn": "Ebenen",
        "layer_fellowship": "Gefährten",
        "layer_borders": "Grenzen",
        "layer_map_art": "Kartenschmuck",
        "layer_atmosphere": "Atmosphäre",
        "layer_other_paths": "Weitere Wege",
        "layer_battles": "Schlachten",
        "layer_fundstuecke": "Fundstücke",
        "help_title": "Tastenkürzel",
        "help_btn": "?",
        "help_close": "H oder Esc zum Schließen",
        "help_sec_play": "ZEITLEISTE & ANSICHT",
        "help_sec_layers": "EBENEN",
        "help_play": "Leertaste · Abspielen / Pause",
        "help_skip": "< / > · Vor- & Zurückspulen",
        "help_zoom": "Mausrad / 0 · Zoomen & 1× zurück",
        "help_style": "C · Papier / Farbe / Nacht",
        "help_lang": "L · Sprache DE / EN",
        "help_ui": "F Vollbild · Tab Seitenleiste · H Hilfe",
        "help_follow": "V · Kamera folgt (Follow-Along)",
        "style_papier": "Stil: Papier",
        "style_farbe": "Stil: Farbe",
        "style_nacht": "Stil: Nacht",
        "war_phase_lbl": "RINGKRIEG",
        "ctrl_mordor": "Unter Mordors Herrschaft",
        "ctrl_isengard": "Von Isengart besetzt",
        "ctrl_free": "Freie Völker",
        "lang_btn": "DE",
        "click_hint": "Klicken für Details",
        "detail_control": "Herrschaft: ",
        "detail_occupied": "besetzt von ",
        "detail_pop": "BEVÖLKERUNG (CA.)",
        "detail_terrain": "LANDSCHAFT",
        "detail_places": "{p} Provinzen · {s} Siedlungen",
        "detail_fellowship": "Reise der Gefährten",
        "other_paths_legend": "WEITERE WEGE",
        "battle_opponents": "GEGNER",
        "battle_outcome": "AUSGANG",
        "battle_groups": "BETEILIGTE GEFÄHRTEN",
        "battle_none_groups": "Keine Gruppe der Gefährten direkt vor Ort",
        "battle_side_theater": "NEBENSCHAUPLATZ",
        "zoom_tier_world": "Welt",
        "zoom_tier_overview": "Übersicht",
        "zoom_tier_regions": "Regionen",
        "zoom_tier_details": "Details",
        "prev_event": "Vorheriges Ereignis",
        "next_event": "Nächstes Ereignis",
        "event_counter": "EREIGNIS {i}/{n}",
        "sidebar_hint": "Leertaste · < / >",
        "prologue_date": "Sommer 3018",
        "prologue_title": "Prolog · Im Auenland",
        "prologue_text": "Im Schatten Mordors brechen die Neun aus Minas Morgul auf, während im Auenland die letzten Tage vor Frodos Aufbruch vergehen.",
        "tip_fullscreen": "Vollbild (F)",
        "tip_sidebar": "Seitenleiste (Tab)",
        "tip_help": "Tastenkürzel (H)",
        "follow_lbl": "KAMERA FOLGT",
        "follow_auto": "Auto (Handlung)",
        "follow_on": "AN",
        "follow_off": "AUS",
        "follow_hint": "Klick auf Gruppe oder V",
        "calib_prompt": "[{i}/{n}] Klick auf:  {name}    (Rechtsklick=Schieben, Rad=Zoom, N=Weiter, Esc=Speichern)",
        "calib_done": "Fertig! Esc zum Speichern ({file}).",
    },
    "en": {
        "window_title": "Middle-earth HUD – The War of the Ring",
        "date": "DATE",
        "film_ext": "FILM (EXTENDED)",
        "event": "EVENT",
        "legend": "LEGEND",
        "playing": "PLAYING",
        "paused": "PAUSED",
        "speed": "SPEED",
        "zoom": "ZOOM",
        "at_prefix": "at ",
        "through_prefix": "passing through: ",
        "yet_to_set_out": "yet to set out",
        "journey_ended": "journey ended",
        "with_pippin": "with Pippin",
        "with_fellowship": "with the Fellowship",
        "map_missing": "Map image missing (assets/middle_earth_bg.png)",
        "tier_realm": "Realm",
        "tier_duchy": "Region",
        "tier_county": "Province",
        "route_regions": "Regions crossed: ",
        "borders_on": "Borders: ON",
        "borders_off": "Borders: OFF",
        "layers_btn": "Layers",
        "layer_fellowship": "Fellowship",
        "layer_borders": "Borders",
        "layer_map_art": "Map Art",
        "layer_atmosphere": "Atmosphere",
        "layer_other_paths": "Other Paths",
        "layer_battles": "Battles",
        "layer_fundstuecke": "Points of Interest",
        "help_title": "Keyboard Shortcuts",
        "help_btn": "?",
        "help_close": "Press H or Esc to close",
        "help_sec_play": "TIMELINE & VIEW",
        "help_sec_layers": "LAYERS",
        "help_play": "Space · Play / Pause",
        "help_skip": "< / > · Seek forward / back",
        "help_zoom": "Wheel / 0 · Zoom & reset 1×",
        "help_style": "C · Paper / Color / Night",
        "help_lang": "L · Language DE / EN",
        "help_ui": "F Fullscreen · Tab Sidebar · H Help",
        "help_follow": "V · Follow Along (Camera)",
        "style_papier": "Style: Paper",
        "style_farbe": "Style: Color",
        "style_nacht": "Style: Night",
        "war_phase_lbl": "WAR OF THE RING",
        "ctrl_mordor": "Held by Mordor",
        "ctrl_isengard": "Occupied by Isengard",
        "ctrl_free": "Free Peoples",
        "lang_btn": "EN",
        "click_hint": "Click for details",
        "detail_control": "Control: ",
        "detail_occupied": "occupied by ",
        "detail_pop": "POPULATION (APPROX.)",
        "detail_terrain": "LANDSCAPE",
        "detail_places": "{p} provinces · {s} settlements",
        "detail_fellowship": "Fellowship journey",
        "other_paths_legend": "OTHER PATHS",
        "battle_opponents": "OPPONENTS",
        "battle_outcome": "OUTCOME",
        "battle_groups": "FELLOWSHIP GROUPS",
        "battle_none_groups": "No Fellowship group directly present",
        "battle_side_theater": "SIDE THEATER",
        "zoom_tier_world": "World",
        "zoom_tier_overview": "Overview",
        "zoom_tier_regions": "Regions",
        "zoom_tier_details": "Details",
        "prev_event": "Previous event",
        "next_event": "Next event",
        "event_counter": "EVENT {i}/{n}",
        "sidebar_hint": "Space · < / >",
        "prologue_date": "Summer 3018",
        "prologue_title": "Prologue · The Shire",
        "prologue_text": "From the shadows of Mordor the Nine ride out of Minas Morgul while quiet days pass in the Shire before Frodo's departure.",
        "tip_fullscreen": "Fullscreen (F)",
        "tip_sidebar": "Sidebar (Tab)",
        "tip_help": "Shortcuts (H)",
        "follow_lbl": "FOLLOW ALONG",
        "follow_auto": "Auto (Story)",
        "follow_on": "ON",
        "follow_off": "OFF",
        "follow_hint": "Click a group or press V",
        "calib_prompt": "[{i}/{n}] Click on:  {name}    (Right-drag=Pan, Wheel=Zoom, N=Skip, Esc=Save)",
        "calib_done": "Done! Press Esc to save ({file}).",
    },
}

# Filmtitel & Kürzel (Schlüssel = englischer Titel aus data.py)
FILMS_DE = {
    "The Fellowship of the Ring": ("Die Gefährten", "DG"),
    "The Two Towers": ("Die zwei Türme", "DzT"),
    "The Return of the King": ("Die Rückkehr des Königs", "RdK"),
}

# Gruppen- & Legenden-Namen (Schlüssel = englischer Name aus data.py)
TRACK_NAMES_DE = {
    "The Fellowship": "Die Gefährten",
    "Frodo & Sam": "Frodo & Sam",
    "Aragorn, Legolas & Gimli": "Aragorn, Legolas & Gimli",
    "Merry & Pippin": "Merry & Pippin",
    "Pippin": "Pippin",
    "Merry": "Merry",
    "Gandalf the White": "Gandalf der Weiße",
}

FALLEN_DE = {
    "Gandalf the Grey": {
        "name": "Gandalf der Graue",
        "note": "stürzte mit dem Balrog – kehrt als Weißer zurück",
        "with": "bei den Gefährten",
    },
    "Boromir": {
        "name": "Boromir",
        "note": "fiel bei der Verteidigung von Merry & Pippin",
        "with": "bei den Gefährten",
    },
}

# Deutsche Filmnamen für alle 28 Orte aus data.py (E3: deutsche Filmnamen!)
LOCATIONS_DE = {
    "Grey Havens": "Graue Anfurten",
    "Hobbiton": "Hobbingen",
    "Bree": "Bree",
    "Weathertop": "Wetterspitze",
    "Rivendell": "Bruchtal",
    "Caradhras": "Caradhras",
    "Moria": "Moria",
    "Khazad-dum": "Khazad-dûm",
    "Lothlorien": "Lothlórien",
    "Argonath": "Argonath",
    "Amon Hen": "Amon Hen",
    "Emyn Muil": "Emyn Muil",
    "Dead Marshes": "Totensümpfe",
    "Black Gate": "Schwarzes Tor",
    "Ithilien": "Ithilien",
    "Minas Morgul": "Minas Morgul",
    "Cirith Ungol": "Cirith Ungol",
    "Mount Doom": "Schicksalsberg",
    "Barad-dur": "Barad-dûr",
    "Fangorn": "Fangorn",
    "Isengard": "Isengart",
    "Edoras": "Edoras",
    "Helm's Deep": "Helms Klamm",
    "Dunharrow": "Dunharg",
    "Erech": "Erech",
    "Pelargir": "Pelargir",
    "Minas Tirith": "Minas Tirith",
    "Cormallen": "Cormallen",
}

# Deutsche Übersetzung aller 24 Ereignisse aus data.py (Index entspricht EVENTS[i])
EVENTS_DE = [
    ("23. Sep. 3018", "Aufbruch aus Beutelsend",
     "Frodo verlässt das Auenland mit dem Einen Ring in Richtung Bree."),
    ("29. Sep. 3018", "Im Tänzelnden Pony",
     "In Bree treffen die Hobbits auf Streicher (Aragorn)."),
    ("6. Okt. 3018", "Die Wetterspitze",
     "Frodo wird vom Hexenkönig mit einer Morgul-Klinge verwundet."),
    ("20. Okt. 3018", "Die Furt des Bruinen",
     "Vor den Grenzen Bruchtals holen die neun Schwarzen Reiter Frodo ein, doch eine plötzliche Flutwelle des Bruinen reißt sie und ihre Pferde fort."),
    ("24. Okt. 3018", "Ankunft in Bruchtal",
     "Frodo erwacht geheilt in Elronds Haus. Die freien Völker beraten über das Schicksal des Rings."),
    ("25. Dez. 3018", "Die Gefährten brechen auf",
     "Neun Gefährten verlassen Bruchtal und ziehen nach Süden."),
    ("11. Jan. 3019", "Am Caradhras",
     "Schneestürme zwingen die Gefährten auf den Weg durch Moria."),
    ("13. Jan. 3019", "Die Minen von Moria",
     "Die Gefährten betreten die uralten Zwergenhallen von Khazad-dûm."),
    ("15. Jan. 3019", "Gandalfs Sturz",
     "Auf der Brücke von Khazad-dûm stürzt Gandalf mit dem Balrog in die Tiefe."),
    ("17. Jan. 3019", "Lothlórien",
     "Galadriel empfängt die Gefährten im Goldenen Wald."),
    ("16. Feb. 3019", "Abschied von Lórien",
     "Sie fahren in Booten den Großen Fluss Anduin hinab."),
    ("26. Feb. 3019", "Die Gemeinschaft zerbricht",
     "Boromir fällt. Frodo & Sam ziehen nach Osten, Merry & Pippin werden verschleppt, "
     "Aragorn, Legolas & Gimli nehmen die Verfolgung auf."),
    ("29. Feb. 3019", "Fangorn & Gandalfs Rückkehr",
     "Merry & Pippin treffen Baumbart. Gandalf kehrt als der Weiße zurück."),
    ("2. März 3019", "Edoras",
     "Gandalf befreit König Théoden aus Sarumans Bann."),
    ("3. März 3019", "In den Totensümpfen",
     "Gollum führt Frodo & Sam durch die Sümpfe zum Schwarzen Tor."),
    ("4. März 3019", "Schlacht um Helms Klamm",
     "Rohan hält die Hornburg; die Ents überrennen Isengart."),
    ("5. März 3019", "Wiedersehen in Isengart",
     "Théoden, Gandalf und die drei Jäger finden Merry & Pippin an den zerstörten Toren."),
    ("5. März 3019", "Vor dem Schwarzen Tor",
     "Das Tor ist verschlossen – Gollum kennt einen anderen Weg. Pippin blickt in den Palantír "
     "und reitet mit Gandalf nach Minas Tirith; Merry bleibt bei Rohan."),
    ("7. März 3019", "Ithilien & Faramir",
     "Frodo & Sam werden von Faramirs Waldläufern gefasst."),
    ("9. März 3019", "Gandalf & Pippin in Minas Tirith",
     "Die Weiße Stadt Gondors rüstet sich gegen Mordor."),
    ("12. März 3019", "Cirith Ungol",
     "Kankra lauert im Pass. Im Süden eilt Aragorn den Korsaren nach Pelargir voraus."),
    ("15. März 3019", "Schlacht auf den Pelennor-Feldern",
     "Théoden fällt, der Hexenkönig wird erschlagen, Aragorn erreicht die Stadt mit der Flotte."),
    ("25. März 3019", "Der Ring wird vernichtet",
     "Das Heer vor dem Schwarzen Tor lenkt Saurons Auge ab – im Schicksalsberg vergeht der Ring. Sauron ist besiegt."),
    ("1. Mai 3019", "Die Krönung",
     "Aragorn wird als König Elessar gekrönt. Ein neues Zeitalter beginnt."),
]


def tr(lang, key):
    return UI.get(lang, UI["de"]).get(key, key)


def tr_film(lang, en_film, en_short):
    if lang == "de" and en_film in FILMS_DE:
        return FILMS_DE[en_film]
    return en_film, en_short


def tr_track_name(lang, name):
    if lang == "de":
        return TRACK_NAMES_DE.get(name, name)
    return name


def tr_location(lang, loc_en):
    if lang == "de":
        return LOCATIONS_DE.get(loc_en, loc_en)
    return loc_en


# Ortsangaben mit idiomatischer Präposition (Review F13: kein "bei Schwarzes Tor" / "bei Schicksalsberg")
AT_LOCATION_DE = {
    "Grey Havens": "an den Grauen Anfurten",
    "Hobbiton": "in Hobbingen",
    "Bree": "in Bree",
    "Weathertop": "auf der Wetterspitze",
    "Rivendell": "in Bruchtal",
    "Caradhras": "am Caradhras",
    "Moria": "in Moria",
    "Khazad-dum": "in Khazad-dûm",
    "Lothlorien": "in Lothlórien",
    "Argonath": "an den Argonath",
    "Amon Hen": "am Amon Hen",
    "Emyn Muil": "im Emyn Muil",
    "Dead Marshes": "in den Totensümpfen",
    "Black Gate": "am Schwarzen Tor",
    "Ithilien": "in Ithilien",
    "Minas Morgul": "vor Minas Morgul",
    "Cirith Ungol": "in Cirith Ungol",
    "Mount Doom": "am Schicksalsberg",
    "Barad-dur": "bei Barad-dûr",
    "Fangorn": "im Fangorn",
    "Isengard": "in Isengart",
    "Edoras": "in Edoras",
    "Helm's Deep": "in Helms Klamm",
    "Dunharrow": "in Dunharg",
    "Erech": "bei Erech",
    "Pelargir": "in Pelargir",
    "Minas Tirith": "in Minas Tirith",
    "Cormallen": "bei Cormallen",
}

AT_LOCATION_EN = {
    "Grey Havens": "at the Grey Havens",
    "Dead Marshes": "in the Dead Marshes",
    "Black Gate": "at the Black Gate",
    "Emyn Muil": "in the Emyn Muil",
    "Ithilien": "in Ithilien",
    "Fangorn": "in Fangorn",
    "Lothlorien": "in Lothlórien",
    "Moria": "in Moria",
}


def tr_at_location(lang, loc_en):
    if lang == "de":
        if loc_en in AT_LOCATION_DE:
            return AT_LOCATION_DE[loc_en]
        return tr(lang, "at_prefix") + tr_location(lang, loc_en)
    if loc_en in AT_LOCATION_EN:
        return AT_LOCATION_EN[loc_en]
    return tr(lang, "at_prefix") + loc_en


def tr_fallen(lang, f):
    if lang == "de" and f["name"] in FALLEN_DE:
        d = FALLEN_DE[f["name"]]
        return d["name"], d["note"], d["with"]
    return f["name"], f["note"], f.get("with", "with the Fellowship")


def tr_event(lang, ev_idx, ev):
    """Gibt (date, film_display, title, text) für EVENTS[ev_idx] in der aktiven Sprache zurück."""
    _, _, date_en, film_en, title_en, text_en = ev
    if lang == "de" and 0 <= ev_idx < len(EVENTS_DE):
        d_de, t_de, txt_de = EVENTS_DE[ev_idx]
        f_de, _ = tr_film("de", film_en, "")
        return d_de, f_de, t_de, txt_de
    return date_en, film_en, title_en, text_en
