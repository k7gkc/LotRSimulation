#!/usr/bin/env python3
"""Rendert den Schreibtisch unter der Web-Karte (web/assets/tisch, im Repo) neu.

Nur nötig, wenn tools/tisch/szene.glsl geändert wurde:
  1. python tools/tisch_zeichnen.py        startet einen kleinen Server auf Port 8767
  2. http://127.0.0.1:8767/ im Browser öffnen (Vorschau)
     python tools/tisch_zeichnen.py --nur-kacheln   baut nur aus den gesicherten Rohbildern neu
  3. dort in der Konsole  renderAll()  aufrufen. Die Kacheln landen in web/assets/tisch/{z}/{x}/{y}.webp
"""

import io
import json
import os
import shutil
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "tisch")
OUT = os.path.join(os.path.dirname(HERE), "web", "assets", "tisch")

RAW = os.path.join(os.path.dirname(HERE), ".mapcache", "tisch_roh")

# Kachelraster der Karte (web/js/proj.js): bei Stufe 5 deckt eine Kachel 1152 Daten-Pixel ab
Z_MAX, Z_MIN = 5, 1
TX, TY, NX, NY = 8, 10, 16, 12
UNITS = 1.152
CONFIG = {"x": -14.336 + TX * UNITS, "y": -15.616 + TY * UNITS, "w": NX * UNITS, "h": NY * UNITS, "tiles": [NX, NY]}
MAP_W, MAP_H = 8.192, 5.632
FADE = 0.09  # so weit läuft das Pergament am Rand weich über die Karte
tiles = {}


def cut_map(i, j, im):
    """Schneidet das Loch für die Karte aus: der Tisch liegt als Ebene über ihr und deckt ihren Rand ab."""
    t = (np.arange(512) + 0.5) / 512
    x = CONFIG["x"] + (i + t) * UNITS
    y = CONFIG["y"] + (j + t) * UNITS
    depth = np.minimum(np.minimum(x, MAP_W - x)[None, :], np.minimum(y, MAP_H - y)[:, None])
    k = np.clip(depth / FADE, 0, 1)
    a = 1 - k * k * (3 - 2 * k)
    rgba = np.dstack([np.asarray(im), np.round(a * 255).astype(np.uint8)])
    rgba[a == 0] = 0
    return Image.fromarray(rgba)


def write_pyramid():
    shutil.rmtree(OUT, ignore_errors=True)
    level = {(TX + i, TY + j): cut_map(i, j, im) for (i, j), im in tiles.items()}
    count = size = 0
    for z in range(Z_MAX, Z_MIN - 1, -1):
        for (x, y), im in level.items():
            os.makedirs(os.path.join(OUT, str(z), str(x)), exist_ok=True)
            path = os.path.join(OUT, str(z), str(x), f"{y}.webp")
            im.save(path, quality=80, method=6)
            count, size = count + 1, size + os.path.getsize(path)
        parents = {}
        for (x, y), im in level.items():
            big = parents.setdefault((x // 2, y // 2), Image.new("RGBA", (1024, 1024), (24, 13, 7, 255)))
            big.paste(im, ((x % 2) * 512, (y % 2) * 512))
        level = {k: im.resize((512, 512), Image.LANCZOS) for k, im in parents.items()}
    return f"{count} Kacheln, {size / 1e6:.1f} MB"


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def _send(self, body, mime="text/plain; charset=utf-8", code=200):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        name = self.path.split("?")[0].strip("/") or "index.html"
        if name == "config.json":
            return self._send(json.dumps(CONFIG).encode(), "application/json")
        if name not in ("index.html", "szene.glsl"):
            return self._send(b"", code=404)
        with open(os.path.join(SRC, name), "rb") as f:
            self._send(f.read(), "text/html; charset=utf-8" if name.endswith("html") else "text/plain; charset=utf-8")

    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        parts = self.path.strip("/").split("/")
        if parts[0] == "kachel" and len(parts) == 3:
            i, j = int(parts[1]), int(parts[2])
            im = tiles[i, j] = Image.open(io.BytesIO(body)).convert("RGB")
            os.makedirs(RAW, exist_ok=True)
            im.save(os.path.join(RAW, f"{i}_{j}.png"))
            return self._send(b"ok")
        if parts[0] == "fertig" and len(tiles) == NX * NY:
            msg = write_pyramid()
            print(msg, flush=True)
            return self._send(msg.encode())
        return self._send(b"unvollstaendig", code=400)


if __name__ == "__main__":
    if "--nur-kacheln" in sys.argv:
        for i in range(NX):
            for j in range(NY):
                tiles[i, j] = Image.open(os.path.join(RAW, f"{i}_{j}.png")).convert("RGB")
        sys.exit(print(write_pyramid()))
    print("Vorschau: http://127.0.0.1:8767/", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8767), Handler).serve_forever()
