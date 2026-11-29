"""
Anbindung und Einstellungen für die eigene Mittelerde-Karte (CK3-Datenbasis)
sowie Rückfall auf die bestehende Wikimedia-Karte.

Kommt ohne Pillow/numpy aus, damit das Spiel mit --map wikimedia auch ohne
optionale Abhängigkeiten und ohne Datenordner läuft.
"""

import argparse
import os
import sys

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_MAP_DATA = os.path.normpath(os.path.join(REPO_DIR, "..", "ck3-kartendaten"))
CACHE_DIR = os.path.join(REPO_DIR, ".mapcache")
IMPORT_DIR = os.path.join(CACHE_DIR, "import")
TILES_DIR = os.path.join(CACHE_DIR, "tiles")
TILES_META = os.path.join(TILES_DIR, "meta.json")

ENV_MAP_DATA = "LOTR_MAP_DATA"

# Schlüsseldateien, an denen ein gültiger Datenordner erkannt wird
_REQUIRED_DATA_FILES = (
    os.path.join("map_data", "heightmap.png"),
    os.path.join("map_data", "provinces.png"),
    os.path.join("map_data", "definition.csv"),
    os.path.join("map_data", "default.map"),
)


def resolve_map_data_dir(cli_path=None):
    """Bestimmt den Pfad zum CK3-Datenordner (CLI > Umgebungsvariable > Standard)."""
    if cli_path:
        return os.path.abspath(os.path.expanduser(cli_path))
    env = os.environ.get(ENV_MAP_DATA)
    if env:
        return os.path.abspath(os.path.expanduser(env))
    return DEFAULT_MAP_DATA


def has_map_data(data_dir):
    """True, wenn der Datenordner existiert und die erwarteten Dateien enthält."""
    if not data_dir or not os.path.isdir(data_dir):
        return False
    return all(os.path.isfile(os.path.join(data_dir, rel)) for rel in _REQUIRED_DATA_FILES)


def has_tile_cache(tiles_dir=TILES_DIR):
    """True, wenn eine gezeichnete Kachelpyramide (Schritt 3) im Cache liegt."""
    return os.path.isfile(os.path.join(tiles_dir, "meta.json"))


def has_import_cache(import_dir=IMPORT_DIR):
    """True, wenn importierte Kartendaten (Schritt 2) im Cache liegen."""
    return os.path.isfile(os.path.join(import_dir, "manifest.json"))


def parse_app_args(argv=None):
    """Parst CLI-Argumente für middle_earth_hud.py."""
    parser = argparse.ArgumentParser(
        prog="middle_earth_hud.py",
        description="Mittelerde-HUD – Die Reise der Gefährten im Ringkrieg.",
    )
    parser.add_argument(
        "--map",
        choices=("eigene", "wikimedia"),
        default=None,
        help="Kartenmodus: 'eigene' (aus .mapcache) oder 'wikimedia' (Standard: eigene, falls Cache vorhanden).",
    )
    parser.add_argument(
        "--map-data",
        dest="map_data",
        default=None,
        help=f"Pfad zum CK3-Kartendaten-Ordner (Standard: {DEFAULT_MAP_DATA} oder ${ENV_MAP_DATA}).",
    )
    parser.add_argument(
        "--calibrate",
        action="store_true",
        help="Ortspositionen interaktiv per Klick kalibrieren.",
    )
    parser.add_argument(
        "--lang",
        choices=("de", "en"),
        default="de",
        help="Startsprache des HUD: 'de' (Standard) oder 'en'.",
    )
    return parser.parse_args(argv)


def resolve_map_selection(requested_map=None, map_data_cli=None, quiet=False):
    """
    Entscheidet den aktiven Kartenmodus und gibt ein Einstellungs-Dict zurück:
      - mode: 'eigene' oder 'wikimedia'
      - data_dir: aufgelöster Pfad zum Datenordner
      - data_ok: bool
      - cache_ok: bool
      - tiles_dir / import_dir / cache_dir
    Fällt sauber auf 'wikimedia' zurück, wenn der Cache fehlt, und meldet dies im Terminal.
    """
    data_dir = resolve_map_data_dir(map_data_cli)
    data_ok = has_map_data(data_dir)
    cache_ok = has_tile_cache(TILES_DIR)

    if requested_map == "wikimedia":
        mode = "wikimedia"
        if not quiet:
            print("[Karte] Modus: wikimedia (per --map gewählt).")
    elif requested_map == "eigene":
        if cache_ok:
            mode = "eigene"
            if not quiet:
                print(f"[Karte] Modus: eigene (Kachel-Cache: {TILES_DIR})")
        else:
            mode = "wikimedia"
            if not quiet:
                print(f"[Karte] Hinweis: Eigene Karte angefordert, aber Kachel-Cache fehlt ({TILES_META}).")
                if data_ok:
                    print(f"[Karte] Datenordner gefunden ({data_dir}). Bitte zuerst Import & Zeichnen ausführen.")
                else:
                    print(f"[Karte] Datenordner nicht gefunden ({data_dir}).")
                print("[Karte] Rückfall auf Wikimedia-Karte.")
    else:
        # Automatische Auswahl: eigene wenn Cache vorhanden, sonst wikimedia
        if cache_ok:
            mode = "eigene"
            if not quiet:
                print(f"[Karte] Modus: eigene (Kachel-Cache gefunden: {TILES_DIR})")
        else:
            mode = "wikimedia"
            if not quiet:
                if data_ok:
                    print(
                        f"[Karte] Datenordner gefunden ({data_dir}), aber noch kein Kachel-Cache in {TILES_DIR}."
                    )
                else:
                    print(f"[Karte] Kein Kachel-Cache und kein Datenordner ({data_dir}) gefunden.")
                print("[Karte] Starte mit Wikimedia-Karte (Rückfall).")

    return {
        "mode": mode,
        "data_dir": data_dir,
        "data_ok": data_ok,
        "cache_ok": cache_ok,
        "cache_dir": CACHE_DIR,
        "import_dir": IMPORT_DIR,
        "tiles_dir": TILES_DIR,
    }


if __name__ == "__main__":
    args = parse_app_args()
    cfg = resolve_map_selection(args.map, args.map_data)
    sys.exit(0 if cfg["mode"] in ("eigene", "wikimedia") else 1)
