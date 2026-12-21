"""
Gemeinsame Koordinaten-Bridge (8192 x 5632 <-> Web-Mercator Lng/Lat für MapLibre GL JS).

Die planare Mittelerde-Welt (x in [0, 8192], y in [0, 5632]) wird so um den
Äquator gelegt (lng in [-40°, +40°], lat in [-26.4998°, +26.4998°]), dass
Mercator-X und Mercator-Y exakt linear in x und y sind. Dadurch bleiben
Abstände, Winkel, Wegstunden-Maßstab und XYZ-Reliefkacheln auf den Pixel exakt
quadratisch und verzerrungsfrei.

Muss exakt synchron zu web/js/proj.js bleiben!
"""

import math

DATA_W = 8192.0
DATA_H = 5632.0

LNG_SPAN = 80.0
MERC_SPAN = LNG_SPAN / 360.0          # 2 / 9
DATA_PER_WORLD = DATA_W / MERC_SPAN   # 36864.0 (exakt 72 * 512)
DATA_PER_TILE_Z0 = DATA_PER_WORLD / 512.0  # 72.0

JOURNEY_CX = 3630.0
JOURNEY_CY = 1480.0
JOURNEY_SPAN_W = 2210.0

REF_VIEW_W = 1126.0
STYLE_Z_AT_1X = 5.2

_TWO_PI = 2.0 * math.pi


def data_to_merc(x, y):
    """(x, y) in [0..8192] x [0..5632] -> normierte Web-Mercator-Koordinaten (mx, my) in [0..1]."""
    mx = 0.5 + (float(x) - DATA_W * 0.5) / DATA_PER_WORLD
    my = 0.5 + (float(y) - DATA_H * 0.5) / DATA_PER_WORLD
    return (mx, my)


def merc_to_data(mx, my):
    """Normierte Web-Mercator-Koordinaten (mx, my) -> (x, y) in Datenkoordinaten."""
    x = DATA_W * 0.5 + (float(mx) - 0.5) * DATA_PER_WORLD
    y = DATA_H * 0.5 + (float(my) - 0.5) * DATA_PER_WORLD
    return (x, y)


def data_to_lnglat(x, y):
    """(x, y) in 8192x5632 -> [lng, lat] in Grad für GeoJSON / MapLibre."""
    mx, my = data_to_merc(x, y)
    lng = (mx - 0.5) * 360.0
    lat = math.degrees(math.atan(math.sinh(_TWO_PI * (0.5 - my))))
    return [round(lng, 6), round(lat, 6)]


def lnglat_to_data(lng, lat):
    """[lng, lat] in Grad -> (x, y) in 8192x5632."""
    mx = (float(lng) + 180.0) / 360.0
    lat_rad = math.radians(float(lat))
    my = 0.5 - math.log(math.tan(math.pi * 0.25 + lat_rad * 0.5)) / _TWO_PI
    return merc_to_data(mx, my)


def world_bounds_lnglat():
    """Gibt [[west, south], [east, north]] der gesamten 8192x5632-Karte zurück."""
    w, n = data_to_lnglat(0.0, 0.0)
    e, s = data_to_lnglat(DATA_W, DATA_H)
    return [[w, s], [e, n]]


def tile_bounds_data(z, tx, ty):
    """Exaktes (x0, y0, x1, y1)-Rechteck in 8192x5632 für eine Web-Mercator-XYZ-Kachel."""
    n = float(1 << int(z))
    mx0 = tx / n
    mx1 = (tx + 1) / n
    my0 = ty / n
    my1 = (ty + 1) / n
    x0, y0 = merc_to_data(mx0, my0)
    x1, y1 = merc_to_data(mx1, my1)
    return (x0, y0, x1, y1)


def tile_range_for_zoom(z):
    """Gibt (tx_min, tx_max, ty_min, ty_max) (inklusive) für alle Kacheln mit Mittelerde-Überlappung zurück."""
    n = 1 << int(z)
    mx0, my0 = data_to_merc(0.0, 0.0)
    mx1, my1 = data_to_merc(DATA_W, DATA_H)
    tx_min = max(0, int(math.floor(mx0 * n)))
    tx_max = min(n - 1, int(math.floor(mx1 * n)))
    ty_min = max(0, int(math.floor(my0 * n)))
    ty_max = min(n - 1, int(math.floor(my1 * n)))
    return (tx_min, tx_max, ty_min, ty_max)


def k_to_style_z(k):
    """Kanonische MapLibre-Zoomstufe für Kartenzoom k (z. B. 1.0x -> 5.20, 2.5x -> 6.52)."""
    return STYLE_Z_AT_1X + math.log2(max(0.05, float(k)))


def style_z_to_k(z):
    """Kanonischer Kartenzoom k aus einer MapLibre-Zoomstufe z."""
    return 2.0 ** (float(z) - STYLE_Z_AT_1X)
