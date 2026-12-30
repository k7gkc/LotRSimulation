#!/usr/bin/env python3
"""
Lokaler HTTP-Server für die High-Res Vektor-Mittelerde-Karte (MapLibre GL JS).

Reine Python-Standardbibliothek:
  - ThreadingHTTPServer (request_queue_size=64, daemon_threads=True, allow_reuse_address=True)
  - Automatische Gzip-Kompression mit In-Memory-Cache (invalidiert bei mtime/size-Änderung)
  - Strenger Pfad-Traversal-Schutz via os.path.realpath
  - 1x1-Tiefmeer-JPEG-Fallback (200 OK statt 404) für Kacheln außerhalb Mittelerdes
  - LAN-Modus (--lan) für Zugriff per Safari auf dem iPad, verschlüsselt mit einem selbst erzeugten Zertifikat:
    Bei http:// schaltet Safari außerhalb von localhost seinen JIT-Compiler ab, die Karte wäre etwa 25-mal langsamer

Routen gemäß web/contracts.md Abschnitt 4.
"""

import argparse
import gzip
import hashlib
import json
import mimetypes
import os
import re
import socket
import ssl
import subprocess
import sys
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlparse

WEB_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(WEB_DIR)
if REPO_DIR not in sys.path:
    sys.path.insert(0, REPO_DIR)

TLS_DIR = os.path.join(REPO_DIR, ".tls")  # nicht in .mapcache, das wird als Zip weitergegeben
MAPCACHE_DIR = os.path.join(REPO_DIR, ".mapcache")
VECTORS_DIR = os.path.join(MAPCACHE_DIR, "web_vectors")
BASE_TILES_DIR = os.path.join(MAPCACHE_DIR, "web_base")
SPRITES_DIR = os.path.join(VECTORS_DIR, "sprites")
FONTS_DIR = os.path.join(REPO_DIR, "assets", "karte_stil", "fonts")
WORLD_DATA_PATH = os.path.join(VECTORS_DIR, "world_data.json")

_REAL_WEB_DIR = os.path.realpath(WEB_DIR)
_REAL_VECTORS_DIR = os.path.realpath(VECTORS_DIR)
_REAL_BASE_DIR = os.path.realpath(BASE_TILES_DIR)
_REAL_SPRITES_DIR = os.path.realpath(SPRITES_DIR)
_REAL_FONTS_DIR = os.path.realpath(FONTS_DIR)

_VALID_STYLES = ("papier", "farbe", "nacht")

# Gültige vorberechnete 1x1-JPEGs in der Tiefmeerfarbe des jeweiligen Stils
# (exakt gemäß assets/karte_stil/stil.json & tools/karte_zeichnen.py)
_SEA_1X1_JPEG = {
    "papier": (
        b'\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00\xff\xdb\x00C\x00'
        b'\x02\x01\x01\x01\x01\x01\x02\x01\x01\x01\x02\x02\x02\x02\x02\x04\x03\x02\x02\x02\x02\x05'
        b'\x04\x04\x03\x04\x06\x05\x06\x06\x06\x05\x06\x06\x06\x07\t\x08\x06\x07\t\x07\x06\x06\x08'
        b'\x0b\x08\t\n\n\n\n\n\x06\x08\x0b\x0c\x0b\n\x0c\t\n\n\n\xff\xdb\x00C\x01\x02\x02\x02\x02'
        b'\x02\x02\x05\x03\x03\x05\n\x07\x06\x07\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n'
        b'\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\xff\xc0\x00\x11\x08\x00\x01\x00'
        b'\x01\x03\x01"\x00\x02\x11\x01\x03\x11\x01\xff\xc4\x00\x1f\x00\x00\x01\x05\x01\x01\x01\x01'
        b'\x01\x01\x00\x00\x00\x00\x00\x00\x00\x00\x01\x02\x03\x04\x05\x06\x07\x08\t\n\x0b\xff\xc4'
        b'\x00\xb5\x10\x00\x02\x01\x03\x03\x02\x04\x03\x05\x05\x04\x04\x00\x00\x01}\x01\x02\x03\x00'
        b'\x04\x11\x05\x12!1A\x06\x13Qa\x07"q\x142\x81\x91\xa1\x08#B\xb1\xc1\x15R\xd1\xf0$3br\x82\t'
        b'\n\x16\x17\x18\x19\x1a%&\'()*456789:CDEFGHIJSTUVWXYZcdefghijstuvwxyz\x83\x84\x85\x86\x87'
        b'\x88\x89\x8a\x92\x93\x94\x95\x96\x97\x98\x99\x9a\xa2\xa3\xa4\xa5\xa6\xa7\xa8\xa9\xaa\xb2'
        b'\xb3\xb4\xb5\xb6\xb7\xb8\xb9\xba\xc2\xc3\xc4\xc5\xc6\xc7\xc8\xc9\xca\xd2\xd3\xd4\xd5\xd6'
        b'\xd7\xd8\xd9\xda\xe1\xe2\xe3\xe4\xe5\xe6\xe7\xe8\xe9\xea\xf1\xf2\xf3\xf4\xf5\xf6\xf7\xf8'
        b'\xf9\xfa\xff\xc4\x00\x1f\x01\x00\x03\x01\x01\x01\x01\x01\x01\x01\x01\x01\x00\x00\x00\x00'
        b'\x00\x00\x01\x02\x03\x04\x05\x06\x07\x08\t\n\x0b\xff\xc4\x00\xb5\x11\x00\x02\x01\x02\x04'
        b'\x04\x03\x04\x07\x05\x04\x04\x00\x01\x02w\x00\x01\x02\x03\x11\x04\x05!1\x06\x12AQ\x07aq'
        b'\x13"2\x81\x08\x14B\x91\xa1\xb1\xc1\t#3R\xf0\x15br\xd1\n\x16$4\xe1%\xf1\x17\x18\x19\x1a'
        b'&\'()*56789:CDEFGHIJSTUVWXYZcdefghijstuvwxyz\x82\x83\x84\x85\x86\x87\x88\x89\x8a\x92\x93'
        b'\x94\x95\x96\x97\x98\x99\x9a\xa2\xa3\xa4\xa5\xa6\xa7\xa8\xa9\xaa\xb2\xb3\xb4\xb5\xb6\xb7'
        b'\xb8\xb9\xba\xc2\xc3\xc4\xc5\xc6\xc7\xc8\xc9\xca\xd2\xd3\xd4\xd5\xd6\xd7\xd8\xd9\xda\xe2'
        b'\xe3\xe4\xe5\xe6\xe7\xe8\xe9\xea\xf2\xf3\xf4\xf5\xf6\xf7\xf8\xf9\xfa\xff\xda\x00\x0c\x03'
        b'\x01\x00\x02\x11\x03\x11\x00?\x00\xf4\n(\xa2\x83\xe6\xcf\xff\xd9'
    ),
    "farbe": (
        b'\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00\xff\xdb\x00C\x00'
        b'\x02\x01\x01\x01\x01\x01\x02\x01\x01\x01\x02\x02\x02\x02\x02\x04\x03\x02\x02\x02\x02\x05'
        b'\x04\x04\x03\x04\x06\x05\x06\x06\x06\x05\x06\x06\x06\x07\t\x08\x06\x07\t\x07\x06\x06\x08'
        b'\x0b\x08\t\n\n\n\n\n\x06\x08\x0b\x0c\x0b\n\x0c\t\n\n\n\xff\xdb\x00C\x01\x02\x02\x02\x02'
        b'\x02\x02\x05\x03\x03\x05\n\x07\x06\x07\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n'
        b'\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\xff\xc0\x00\x11\x08\x00\x01\x00'
        b'\x01\x03\x01"\x00\x02\x11\x01\x03\x11\x01\xff\xc4\x00\x1f\x00\x00\x01\x05\x01\x01\x01\x01'
        b'\x01\x01\x00\x00\x00\x00\x00\x00\x00\x00\x01\x02\x03\x04\x05\x06\x07\x08\t\n\x0b\xff\xc4'
        b'\x00\xb5\x10\x00\x02\x01\x03\x03\x02\x04\x03\x05\x05\x04\x04\x00\x00\x01}\x01\x02\x03\x00'
        b'\x04\x11\x05\x12!1A\x06\x13Qa\x07"q\x142\x81\x91\xa1\x08#B\xb1\xc1\x15R\xd1\xf0$3br\x82\t'
        b'\n\x16\x17\x18\x19\x1a%&\'()*456789:CDEFGHIJSTUVWXYZcdefghijstuvwxyz\x83\x84\x85\x86\x87'
        b'\x88\x89\x8a\x92\x93\x94\x95\x96\x97\x98\x99\x9a\xa2\xa3\xa4\xa5\xa6\xa7\xa8\xa9\xaa\xb2'
        b'\xb3\xb4\xb5\xb6\xb7\xb8\xb9\xba\xc2\xc3\xc4\xc5\xc6\xc7\xc8\xc9\xca\xd2\xd3\xd4\xd5\xd6'
        b'\xd7\xd8\xd9\xda\xe1\xe2\xe3\xe4\xe5\xe6\xe7\xe8\xe9\xea\xf1\xf2\xf3\xf4\xf5\xf6\xf7\xf8'
        b'\xf9\xfa\xff\xc4\x00\x1f\x01\x00\x03\x01\x01\x01\x01\x01\x01\x01\x01\x01\x00\x00\x00\x00'
        b'\x00\x00\x01\x02\x03\x04\x05\x06\x07\x08\t\n\x0b\xff\xc4\x00\xb5\x11\x00\x02\x01\x02\x04'
        b'\x04\x03\x04\x07\x05\x04\x04\x00\x01\x02w\x00\x01\x02\x03\x11\x04\x05!1\x06\x12AQ\x07aq'
        b'\x13"2\x81\x08\x14B\x91\xa1\xb1\xc1\t#3R\xf0\x15br\xd1\n\x16$4\xe1%\xf1\x17\x18\x19\x1a'
        b'&\'()*56789:CDEFGHIJSTUVWXYZcdefghijstuvwxyz\x82\x83\x84\x85\x86\x87\x88\x89\x8a\x92\x93'
        b'\x94\x95\x96\x97\x98\x99\x9a\xa2\xa3\xa4\xa5\xa6\xa7\xa8\xa9\xaa\xb2\xb3\xb4\xb5\xb6\xb7'
        b'\xb8\xb9\xba\xc2\xc3\xc4\xc5\xc6\xc7\xc8\xc9\xca\xd2\xd3\xd4\xd5\xd6\xd7\xd8\xd9\xda\xe2'
        b'\xe3\xe4\xe5\xe6\xe7\xe8\xe9\xea\xf2\xf3\xf4\xf5\xf6\xf7\xf8\xf9\xfa\xff\xda\x00\x0c\x03'
        b'\x01\x00\x02\x11\x03\x11\x00?\x00\xf2\xfa(\xa2\xbfX?\x1f?\xff\xd9'
    ),
    "nacht": (
        b'\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00\xff\xdb\x00C\x00'
        b'\x02\x01\x01\x01\x01\x01\x02\x01\x01\x01\x02\x02\x02\x02\x02\x04\x03\x02\x02\x02\x02\x05'
        b'\x04\x04\x03\x04\x06\x05\x06\x06\x06\x05\x06\x06\x06\x07\t\x08\x06\x07\t\x07\x06\x06\x08'
        b'\x0b\x08\t\n\n\n\n\n\x06\x08\x0b\x0c\x0b\n\x0c\t\n\n\n\xff\xdb\x00C\x01\x02\x02\x02\x02'
        b'\x02\x02\x05\x03\x03\x05\n\x07\x06\x07\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n'
        b'\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\xff\xc0\x00\x11\x08\x00\x01\x00'
        b'\x01\x03\x01"\x00\x02\x11\x01\x03\x11\x01\xff\xc4\x00\x1f\x00\x00\x01\x05\x01\x01\x01\x01'
        b'\x01\x01\x00\x00\x00\x00\x00\x00\x00\x00\x01\x02\x03\x04\x05\x06\x07\x08\t\n\x0b\xff\xc4'
        b'\x00\xb5\x10\x00\x02\x01\x03\x03\x02\x04\x03\x05\x05\x04\x04\x00\x00\x01}\x01\x02\x03\x00'
        b'\x04\x11\x05\x12!1A\x06\x13Qa\x07"q\x142\x81\x91\xa1\x08#B\xb1\xc1\x15R\xd1\xf0$3br\x82\t'
        b'\n\x16\x17\x18\x19\x1a%&\'()*456789:CDEFGHIJSTUVWXYZcdefghijstuvwxyz\x83\x84\x85\x86\x87'
        b'\x88\x89\x8a\x92\x93\x94\x95\x96\x97\x98\x99\x9a\xa2\xa3\xa4\xa5\xa6\xa7\xa8\xa9\xaa\xb2'
        b'\xb3\xb4\xb5\xb6\xb7\xb8\xb9\xba\xc2\xc3\xc4\xc5\xc6\xc7\xc8\xc9\xca\xd2\xd3\xd4\xd5\xd6'
        b'\xd7\xd8\xd9\xda\xe1\xe2\xe3\xe4\xe5\xe6\xe7\xe8\xe9\xea\xf1\xf2\xf3\xf4\xf5\xf6\xf7\xf8'
        b'\xf9\xfa\xff\xc4\x00\x1f\x01\x00\x03\x01\x01\x01\x01\x01\x01\x01\x01\x01\x00\x00\x00\x00'
        b'\x00\x00\x01\x02\x03\x04\x05\x06\x07\x08\t\n\x0b\xff\xc4\x00\xb5\x11\x00\x02\x01\x02\x04'
        b'\x04\x03\x04\x07\x05\x04\x04\x00\x01\x02w\x00\x01\x02\x03\x11\x04\x05!1\x06\x12AQ\x07aq'
        b'\x13"2\x81\x08\x14B\x91\xa1\xb1\xc1\t#3R\xf0\x15br\xd1\n\x16$4\xe1%\xf1\x17\x18\x19\x1a'
        b'&\'()*56789:CDEFGHIJSTUVWXYZcdefghijstuvwxyz\x82\x83\x84\x85\x86\x87\x88\x89\x8a\x92\x93'
        b'\x94\x95\x96\x97\x98\x99\x9a\xa2\xa3\xa4\xa5\xa6\xa7\xa8\xa9\xaa\xb2\xb3\xb4\xb5\xb6\xb7'
        b'\xb8\xb9\xba\xc2\xc3\xc4\xc5\xc6\xc7\xc8\xc9\xca\xd2\xd3\xd4\xd5\xd6\xd7\xd8\xd9\xda\xe2'
        b'\xe3\xe4\xe5\xe6\xe7\xe8\xe9\xea\xf2\xf3\xf4\xf5\xf6\xf7\xf8\xf9\xfa\xff\xda\x00\x0c\x03'
        b'\x01\x00\x02\x11\x03\x11\x00?\x00\xfc_\xa2\x8a+\xd4<\xf3\xff\xd9'
    ),
}

_COMPRESSIBLE_EXTS = {".geojson", ".json", ".js", ".css", ".html"}

_MIME_OVERRIDES = {
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".geojson": "application/geo+json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ttf": "font/ttf",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".otf": "font/otf",
}

_cache_lock = threading.Lock()
_file_cache = {}   # realpath -> {"sig": (mtime_ns, size), "raw": bytes, "gz": bytes|None, "etag": str}
_world_fallback_cache = {}


def _guess_mime(path):
    ext = os.path.splitext(path)[1].lower()
    if ext in _MIME_OVERRIDES:
        return _MIME_OVERRIDES[ext]
    mt, _ = mimetypes.guess_type(path)
    return mt or "application/octet-stream"


def _safe_join(real_base, *parts):
    """Verbindet Pfade streng innerhalb von real_base. Gibt None bei Traversal-Versuch zurück."""
    if not real_base or not os.path.isdir(real_base):
        return None
    for part in parts:
        if "\x00" in part:
            return None
        # Keine Backslashes als versteckte Pfadtrenner erlauben
        if "\\" in part:
            return None
    candidate = os.path.join(real_base, *parts)
    real_target = os.path.realpath(candidate)
    prefix = real_base if real_base.endswith(os.sep) else real_base + os.sep
    if not real_target.startswith(prefix):
        return None
    return real_target


# Exportierte Kartendaten (GeoJSON, Sprites, Relief-Kacheln) ändern sich bei jedem neuen Export.
# "no-cache" lässt den Browser per ETag nachfragen (304, wenn unverändert), statt einen Tag alte Daten zu zeigen.
EXPORT_CACHE = "no-cache"


def _read_cached(real_path, compressible=False):
    """Liest Datei (optional mit Gzip-Version & ETag) aus In-Memory-Cache."""
    try:
        st = os.stat(real_path)
    except OSError:
        return None
    sig = (st.st_mtime_ns, st.st_size)

    with _cache_lock:
        entry = _file_cache.get(real_path)
        if entry and entry["sig"] == sig:
            if not compressible or entry["gz"] is not None:
                return entry

    with open(real_path, "rb") as f:
        raw = f.read()

    etag = f'"{hashlib.md5(f"{st.st_mtime_ns}:{st.st_size}".encode("ascii")).hexdigest()}"'
    gz = gzip.compress(raw, compresslevel=6) if compressible else None

    entry = {"sig": sig, "raw": raw, "gz": gz, "etag": etag}
    with _cache_lock:
        # Begrenze Cache-Größe für Bilder/Kacheln, komprimierte Vektoren bleiben dauerhaft gecacht
        if compressible and len(_file_cache) < 256:
            _file_cache[real_path] = entry
    return entry


_packed = {}  # Pfad -> (sig, gzip), nur für Geräte im WLAN: Auf demselben Rechner kostet das Entpacken mehr als es spart


def _pack_heights():
    """Packt die großen Höhendaten im Hintergrund (etwa 5 s), für iPhone und iPad ein Viertel der Menge."""
    own = os.path.join(REPO_DIR, ".gelaende", "gebirge.bin")
    path = os.path.realpath(own if os.path.isfile(own) else os.path.join(_REAL_VECTORS_DIR, "gebirge.bin"))
    entry = _read_cached(path)
    if entry:
        _packed[path] = (entry["sig"], gzip.compress(entry["raw"], compresslevel=1))


def _load_world_bytes():
    """Lädt world_data.json oder erzeugt sie live über export_world_data."""
    if os.path.isfile(WORLD_DATA_PATH):
        entry = _read_cached(os.path.realpath(WORLD_DATA_PATH), compressible=True)
        if entry:
            return entry

    with _cache_lock:
        cached = _world_fallback_cache.get("entry")
        if cached:
            return cached

    from tools.web_export.export_world_data import build_world_payload

    payload = build_world_payload()
    raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    gz = gzip.compress(raw, compresslevel=6)
    etag = f'"{hashlib.md5(raw).hexdigest()}"'
    entry = {"sig": (0, len(raw)), "raw": raw, "gz": gz, "etag": etag}
    with _cache_lock:
        _world_fallback_cache["entry"] = entry
    return entry


def _health_payload():
    styles = [st for st in _VALID_STYLES if os.path.isdir(os.path.join(BASE_TILES_DIR, st))]
    vectors = []
    if os.path.isdir(VECTORS_DIR):
        vectors = sorted(
            fn for fn in os.listdir(VECTORS_DIR)
            if fn.endswith(".geojson") and os.path.isfile(os.path.join(VECTORS_DIR, fn))
        )
    meta_path = os.path.join(BASE_TILES_DIR, "meta.json")
    base_ready = bool(styles) and os.path.isfile(meta_path)
    return {
        "ok": True,
        "styles": styles,
        "vectors": vectors,
        "base_ready": base_ready,
    }


def _detect_lan_ip():
    """Ermittelt die lokale LAN-IP über den UDP-Socket-Trick (kein Paket wird gesendet)."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        ip = sock.getsockname()[0]
        if ip and not ip.startswith("127."):
            return ip
    except OSError:
        pass
    finally:
        sock.close()
    try:
        ip = socket.gethostbyname(socket.gethostname())
        if ip and not ip.startswith("127."):
            return ip
    except OSError:
        pass
    return "127.0.0.1"


def _lan_certificate(ip):
    """Zertifikat für die LAN-Adresse, einmal erzeugt und dann wiederverwendet. None, wenn openssl fehlt."""
    host = re.sub(r"[^A-Za-z0-9.-]", "", socket.gethostname().split(".")[0]) or "karte"
    names = f"subjectAltName=IP:{ip},IP:127.0.0.1,DNS:{host}.local,DNS:localhost"
    cert, key, note = (os.path.join(TLS_DIR, n) for n in ("karte.crt", "karte.key", "namen.txt"))
    if all(os.path.isfile(p) for p in (cert, key, note)):
        with open(note, encoding="utf-8") as f:
            fresh = f.read() == names
        if fresh and subprocess.run(["openssl", "x509", "-checkend", "86400", "-noout", "-in", cert], capture_output=True).returncode == 0:
            return cert, key
    os.makedirs(TLS_DIR, mode=0o700, exist_ok=True)
    cmd = ["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "397", "-subj", "/CN=Mittelerde-Karte",
           "-addext", names, "-addext", "extendedKeyUsage=serverAuth", "-keyout", key, "-out", cert]
    try:
        subprocess.run(cmd, check=True, capture_output=True)
    except (OSError, subprocess.CalledProcessError) as err:
        print(f"[Server] Kein Zertifikat möglich ({err}), die Karte läuft unverschlüsselt und auf dem iPad langsam.")
        return None
    os.chmod(key, 0o600)
    with open(note, "w", encoding="utf-8") as f:
        f.write(names)
    return cert, key


class LotRVectorHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        # Ruhiges Logging: nur echte Serverfehler oder unerwartete Clientfehler
        if args and len(args) >= 2 and str(args[1]).startswith(("5",)):
            super().log_message(fmt, *args)

    def _accepts_gzip(self):
        enc = self.headers.get("Accept-Encoding", "")
        return "gzip" in enc.lower()

    def _send_response_bytes(self, status, body, content_type, cache_control, etag=None, is_gzip=False, head_only=False):
        try:
            if etag and self.headers.get("If-None-Match") == etag and status == 200:
                self.send_response(304)
                self.send_header("ETag", etag)
                self.send_header("Cache-Control", cache_control)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return

            self.send_response(status)
            self.send_header("Content-Type", content_type)
            if is_gzip:
                self.send_header("Content-Encoding", "gzip")
                self.send_header("Vary", "Accept-Encoding")
            elif content_type.startswith(("application/json", "application/geo+json", "application/javascript", "text/")):
                self.send_header("Vary", "Accept-Encoding")
            if etag:
                self.send_header("ETag", etag)
            self.send_header("Cache-Control", cache_control)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if not head_only and body:
                self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError, TimeoutError):
            pass

    def _send_error_clean(self, status, message):
        body = json.dumps({"ok": False, "error": message}).encode("utf-8")
        self._send_response_bytes(status, body, "application/json; charset=utf-8", "no-store")

    def _serve_file(self, real_path, cache_control, head_only=False, force_mime=None):
        if not real_path or not os.path.isfile(real_path):
            self._send_error_clean(404, "Not found")
            return
        ext = os.path.splitext(real_path)[1].lower()
        compressible = ext in _COMPRESSIBLE_EXTS
        entry = _read_cached(real_path, compressible=compressible)
        if not entry:
            self._send_error_clean(404, "Not found")
            return
        use_gz = compressible and entry["gz"] is not None and self._accepts_gzip()
        body = entry["gz"] if use_gz else entry["raw"]
        packed = _packed.get(os.path.realpath(real_path))
        if packed and packed[0] == entry["sig"] and self._accepts_gzip() and not self.client_address[0].startswith("127."):
            body, use_gz = packed[1], True
        mime = force_mime or _guess_mime(real_path)
        self._send_response_bytes(
            200,
            body,
            mime,
            cache_control,
            etag=entry["etag"],
            is_gzip=use_gz,
            head_only=head_only,
        )

    def _handle_request(self, head_only=False):
        parsed = urlparse(self.path)
        raw_path = unquote(parsed.path or "/")

        # Früher Schutz gegen Null-Bytes oder offensichtliche Traversal-Muster
        if "\x00" in raw_path or "\\" in raw_path:
            self._send_error_clean(403, "Forbidden")
            return
        segments = raw_path.split("/")
        if ".." in segments:
            self._send_error_clean(403, "Forbidden")
            return

        # 1. Startseite
        if raw_path in ("/", "/index.html", "/bereich.html", "/koerper.html", "/modelle.html"):
            target = _safe_join(_REAL_WEB_DIR, raw_path.lstrip("/") or "index.html")
            if not target:
                self._send_error_clean(403, "Forbidden")
                return
            self._serve_file(target, "no-cache", head_only=head_only, force_mime="text/html; charset=utf-8")
            return

        if raw_path == "/favicon.ico":
            try:
                self.send_response(204)
                self.send_header("Cache-Control", "public, max-age=86400")
                self.send_header("Content-Length", "0")
                self.end_headers()
            except (BrokenPipeError, ConnectionResetError, TimeoutError):
                pass
            return

        # 2. API-Routen
        if raw_path == "/api/health":
            raw = json.dumps(_health_payload(), ensure_ascii=False, separators=(",", ":")).encode("utf-8")
            use_gz = self._accepts_gzip()
            body = gzip.compress(raw, compresslevel=6) if use_gz else raw
            self._send_response_bytes(
                200, body, "application/json; charset=utf-8", "no-cache", is_gzip=use_gz, head_only=head_only
            )
            return

        if raw_path == "/api/modelle" or raw_path.startswith("/api/protokoll/"):
            from tools import modelle

            if raw_path == "/api/modelle":
                body, mime = json.dumps(modelle.overview(), ensure_ascii=False), "application/json; charset=utf-8"
            else:
                body, mime = modelle.protocol(raw_path.rsplit("/", 1)[1]), "text/plain; charset=utf-8"
            if body is None:
                self._send_error_clean(404, "Not found")
                return
            self._send_response_bytes(200, body.encode("utf-8"), mime, "no-store", head_only=head_only)
            return

        if raw_path == "/api/world":
            entry = _load_world_bytes()
            use_gz = self._accepts_gzip()
            body = entry["gz"] if use_gz else entry["raw"]
            self._send_response_bytes(
                200,
                body,
                "application/json; charset=utf-8",
                "no-cache",
                etag=entry["etag"],
                is_gzip=use_gz,
                head_only=head_only,
            )
            return

        # 3. Statische Frontend-Assets: /vendor/, /css/, /js/
        if raw_path.startswith(("/vendor/", "/css/", "/js/")):
            rel = raw_path.lstrip("/")
            sub_parts = rel.split("/")
            target = _safe_join(_REAL_WEB_DIR, *sub_parts)
            if not target:
                self._send_error_clean(403, "Forbidden")
                return
            cache = "public, max-age=86400" if raw_path.startswith("/vendor/") else "no-cache"
            self._serve_file(target, cache, head_only=head_only)
            return

        # 4. Schriftarten: /assets/fonts/<f>
        if raw_path.startswith("/assets/fonts/"):
            rel = raw_path[len("/assets/fonts/"):]
            if not rel or "/" in rel:
                self._send_error_clean(404, "Not found")
                return
            target = _safe_join(_REAL_FONTS_DIR, rel)
            if not target:
                self._send_error_clean(403, "Forbidden")
                return
            self._serve_file(target, "public, max-age=86400", head_only=head_only)
            return

        # 4b. Schreibtisch unter der Karte: /assets/tisch/<z>/<x>/<y>.webp
        if raw_path.startswith("/assets/tisch/"):
            target = _safe_join(_REAL_WEB_DIR, *raw_path.lstrip("/").split("/"))
            if not target or not target.endswith(".webp"):
                self._send_error_clean(404, "Not found")
                return
            self._serve_file(target, "public, max-age=86400", head_only=head_only, force_mime="image/webp")
            return

        # 5. GeoJSON-Vektoren: /data/<name>.geojson
        if raw_path.startswith("/data/"):
            rel = raw_path[len("/data/"):]
            if not rel or "/" in rel or not rel.endswith((".geojson", ".bin")):
                self._send_error_clean(404, "Not found")
                return
            own = os.path.join(REPO_DIR, ".gelaende", "gebirge.bin")  # Gelände eines Arbeitsordners, siehe export_gebirge.py
            target = own if rel == "gebirge.bin" and os.path.isfile(own) else _safe_join(_REAL_VECTORS_DIR, rel)
            if not target:
                self._send_error_clean(403, "Forbidden")
                return
            self._serve_file(
                target,
                EXPORT_CACHE,
                head_only=head_only,
                force_mime="application/octet-stream" if rel.endswith(".bin") else "application/geo+json; charset=utf-8",
            )
            return

        # 6. High-Res Sprites: /sprites/<style>/<file>
        if raw_path.startswith("/sprites/"):
            parts = raw_path[len("/sprites/"):].split("/")
            if len(parts) != 2:
                self._send_error_clean(404, "Not found")
                return
            st, fname = parts
            if st not in _VALID_STYLES or not fname:
                self._send_error_clean(404, "Not found")
                return
            target = _safe_join(_REAL_SPRITES_DIR, st, fname)
            if not target:
                self._send_error_clean(403, "Forbidden")
                return
            self._serve_file(target, EXPORT_CACHE, head_only=head_only)
            return

        # 7. Relief-Basiskacheln: /base/<style>/<z>/<x>/<y>.jpg
        if raw_path.startswith("/base/"):
            parts = raw_path[len("/base/"):].split("/")
            if len(parts) != 4:
                self._send_error_clean(404, "Not found")
                return
            st, z_s, x_s, y_file = parts
            if st not in _VALID_STYLES or not y_file.endswith(".jpg"):
                self._send_error_clean(404, "Not found")
                return
            y_s = y_file[:-4]
            if not (z_s.isdigit() and x_s.isdigit() and y_s.isdigit()):
                self._send_error_clean(404, "Not found")
                return
            target = _safe_join(_REAL_BASE_DIR, st, z_s, x_s, y_file)
            if target and os.path.isfile(target):
                self._serve_file(target, EXPORT_CACHE, head_only=head_only, force_mime="image/jpeg")
                return
            # Außerhalb des Kartenausschnitts: gültiges 1x1-JPEG in Tiefmeerfarbe (0 404-Fehler!)
            sea_jpg = _SEA_1X1_JPEG[st]
            self._send_response_bytes(
                200,
                sea_jpg,
                "image/jpeg",
                "public, max-age=86400",
                etag=f'"sea-{st}-1x1"',
                head_only=head_only,
            )
            return

        self._send_error_clean(404, "Not found")

    def do_GET(self):
        self._handle_request(head_only=False)

    def do_HEAD(self):
        self._handle_request(head_only=True)


class LotRHTTPServer(ThreadingHTTPServer):
    request_queue_size = 64
    daemon_threads = True
    allow_reuse_address = True
    tls = None

    def finish_request(self, request, client_address):
        """Im LAN: verschlüsselte Verbindungen annehmen, http:// auf dieselbe Adresse mit https:// umleiten."""
        if self.tls is None:
            super().finish_request(request, client_address)
            return
        request.settimeout(20)
        try:
            if request.recv(1, socket.MSG_PEEK) != b"\x16":  # kein TLS-Handschlag
                self._redirect(request)
                return
            request = self.tls.wrap_socket(request, server_side=True)
        except OSError:  # auch abgebrochene Handschläge, etwa bis die Warnung in Safari bestätigt ist
            return
        request.settimeout(None)
        try:
            super().finish_request(request, client_address)
        finally:
            try:
                request.close()
            except OSError:
                pass

    def _redirect(self, request):
        head = request.recv(4096).decode("latin-1")
        path = re.match(r"(?:GET|HEAD) (/[^\s]*) ", head)
        host = re.search(r"\r\nHost: ([A-Za-z0-9.:-]+)\r\n", head, re.I)
        if path and host:
            request.sendall(f"HTTP/1.1 307 Temporary Redirect\r\nLocation: https://{host[1]}{path[1]}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".encode("latin-1"))


def _print_banner(host, port, lan_mode, scheme="http"):
    local_url = f"{scheme}://127.0.0.1:{port}/"
    lan_ip = _detect_lan_ip() if lan_mode else None
    lines = [
        "High-Res Vektor-Mittelerde-Karte",
        f"Lokal:  {local_url}",
    ]
    if lan_mode:
        lines.append(f"iPad / LAN:  {scheme}://{lan_ip}:{port}/")
        if scheme == "https":
            lines.append("Safari warnt einmal vor dem selbst erzeugten Zertifikat: Details einblenden, Website besuchen")
    elif host != "127.0.0.1":
        lines.append(f"Bind:   http://{host}:{port}/")
    lines.append("Beenden mit Strg+C")
    width = max(len(line) for line in lines) + 4
    print("┌" + "─" * width + "┐")
    for line in lines:
        print(f"│  {line.ljust(width - 2)}│")
    print("└" + "─" * width + "┘", flush=True)


def main():
    parser = argparse.ArgumentParser(description="HTTP-Server für die High-Res Vektor-Mittelerde-Karte")
    parser.add_argument("--host", default="127.0.0.1", help="Bind-Adresse (Default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8765, help="Port (Default: 8765)")
    parser.add_argument("--lan", action="store_true", help="Bindet auf 0.0.0.0 und zeigt LAN-URL für iPad/Safari")
    parser.add_argument("--no-open", action="store_true", help="Browser nicht automatisch öffnen")
    args = parser.parse_args()

    host = "0.0.0.0" if args.lan else args.host
    server = LotRHTTPServer((host, args.port), LotRVectorHandler)
    cert = _lan_certificate(_detect_lan_ip()) if args.lan else None
    if cert:
        server.tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        server.tls.load_cert_chain(*cert)
    scheme = "https" if cert else "http"
    _print_banner(host, args.port, args.lan, scheme)
    if args.lan:
        threading.Thread(target=_pack_heights, daemon=True).start()

    if not args.no_open:
        try:
            webbrowser.open(f"{scheme}://127.0.0.1:{args.port}/")
        except Exception:
            pass

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[Server] Beendet.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
