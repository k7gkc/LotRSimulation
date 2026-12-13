"""
Gemeinsamer Schrift-Renderer für Kartenbeschriftungen (rein pygame, kein PIL/numpy).

- Echte Schriftschnitte (Palatino Regular / Italic / Bold / Bold Italic aus der .ttc,
  Uncial Antiqua für Reichsnamen) statt künstlich verzerrter SysFont-Kursive.
- Gedrehter und gebogener Text wird Glyphe für Glyphe direkt von FreeType mit
  Kantenglättung gedreht (Grundlinie bleibt sauber) – kein rotozoom/smoothscale-Weichzeichner.
- Weicher, gefederter Halo in Grundton-Nähe statt hartem weißen 1-px-Rand: der Text
  "räumt" den Untergrund dezent frei, die Schrift selbst bleibt deckend und scharf.
"""

import math
import os

import pygame

try:
    import pygame.freetype as _ft
except ImportError:  # pragma: no cover
    _ft = None

REPO_DIR = os.path.dirname(os.path.abspath(__file__))
UNCIAL_PATH = os.path.join(REPO_DIR, "assets", "karte_stil", "fonts", "UncialAntiqua-Regular.ttf")
_SERIF_CANDIDATES = (
    "/System/Library/Fonts/Palatino.ttc",
    "/Library/Fonts/Palatino.ttc",
)
# Schnitt-Index innerhalb der Palatino.ttc
_FACE_INDEX = {"regular": 0, "italic": 1, "bold": 2, "bolditalic": 3}

_fonts = {}
_serif_path = None
_ft_ready = False


def _init():
    global _ft_ready, _serif_path
    if _ft_ready:
        return _ft is not None
    _ft_ready = True
    if _ft is None:
        return False
    try:
        _ft.init()
    except Exception:
        return False
    for p in _SERIF_CANDIDATES:
        if os.path.isfile(p):
            _serif_path = p
            break
    if _serif_path is None:
        mp = pygame.font.match_font("Palatino,Georgia,serif")
        if mp:
            _serif_path = mp
    return True


def _face(face, size_px):
    """Liefert eine FreeType-Schrift (gecacht) für Schnitt + Pixelgröße."""
    if not _init():
        return None
    key = (face, int(size_px))
    f = _fonts.get(key)
    if f is not None:
        return f
    try:
        if face == "uncial" and os.path.isfile(UNCIAL_PATH):
            f = _ft.Font(UNCIAL_PATH, int(size_px))
        elif _serif_path:
            idx = _FACE_INDEX.get(face, 0) if _serif_path.endswith(".ttc") else 0
            try:
                f = _ft.Font(_serif_path, int(size_px), font_index=idx)
            except Exception:
                f = _ft.Font(_serif_path, int(size_px))
                if face in ("bold", "bolditalic"):
                    f.strong = True
                if face in ("italic", "bolditalic"):
                    f.oblique = True
        else:
            f = _ft.Font(None, int(size_px))
    except Exception:
        return None
    f.antialiased = True
    f.kerning = True
    f.origin = True
    f.pad = False
    _fonts[key] = f
    return f


def _layout(font, text, tracking_px, angle_deg, curve_deg):
    """Berechnet Grundlinien-Ursprung + Drehung je Glyphe relativ zur Textmitte.

    angle_deg: Uhrzeigersinn positiv (Bildschirm-Konvention wie in labels.json).
    curve_deg: Gesamtbogen; positiv = Bogen nach oben gewölbt.
    """
    asc = font.get_sized_ascender()
    desc = font.get_sized_descender()  # negativ
    mid_off = (asc + desc) * 0.5  # Abstand Grundlinie -> optische Mitte (nach oben)

    adv = []
    if tracking_px > 0 or abs(curve_deg) > 0.5:
        mets = font.get_metrics(text)
        for ch, m in zip(text, mets):
            a = m[4] if m is not None else font.get_rect(ch).width
            adv.append(float(a))
        total = sum(adv) + tracking_px * max(0, len(text) - 1)
        glyphs = list(text)
    else:
        r = font.get_rect(text)
        total = float(max(r.width + r.x, r.width))
        glyphs = [text]
        adv = [total]

    ang = math.radians(angle_deg)
    ca, sa = math.cos(ang), math.sin(ang)
    curved = abs(curve_deg) > 0.5 and len(glyphs) > 1 and total > 4
    if curved:
        arc = math.radians(min(95.0, abs(curve_deg)))
        sign = 1.0 if curve_deg > 0 else -1.0
        rad = total / arc
        sag = rad * (1.0 - math.cos(arc * 0.5))
    out = []
    cur = 0.0
    for ch, a in zip(glyphs, adv):
        if curved:
            theta = -arc * 0.5 + ((cur + a * 0.5) / total) * arc
            cx = rad * math.sin(theta)
            cy = -sign * (rad * (1.0 - math.cos(theta)) - sag * 0.5)
            phi = -sign * math.degrees(theta)  # lokale Drehung (Uhrzeigersinn, y nach unten)
        else:
            cx = cur + a * 0.5 - total * 0.5
            cy = 0.0
            phi = 0.0
        pr = math.radians(phi)
        tx, ty = math.cos(pr), math.sin(pr)      # Laufrichtung
        ux, uy = math.sin(pr), -math.cos(pr)     # "oben"
        # Glyphenmitte -> Grundlinien-Ursprung
        bx = cx - tx * a * 0.5 - ux * mid_off
        by = cy - ty * a * 0.5 - uy * mid_off
        # globale Drehung (Uhrzeigersinn auf dem Bildschirm)
        rx = bx * ca - by * sa
        ry = bx * sa + by * ca
        out.append((ch, rx, ry, phi + angle_deg))
        cur += a + tracking_px
    return out, total, asc - desc


def _draw_glyphs(surf, font, placed, ox, oy, color):
    for ch, px, py, rot in placed:
        r = int(round(-rot))  # FreeType dreht gegen den Uhrzeigersinn
        font.render_to(surf, (ox + px, oy + py), ch, color, rotation=r % 360)


def render_label(text, size_px, face="regular", fg=(40, 28, 18), halo=(226, 214, 188),
                 angle=0.0, curve=0.0, tracking_px=0, halo_r=2, halo_a=165, fg_a=255):
    """Rendert eine Beschriftung als SRCALPHA-Surface (gestochen scharf, weicher Halo)."""
    font = _face(face, size_px)
    if font is None or not text:
        return None
    placed, total, line_h = _layout(font, text, tracking_px, float(angle), float(curve))

    # Arbeitsfläche großzügig, danach auf belegte Pixel zuschneiden
    pad = int(halo_r * 2 + 4)
    if abs(angle) <= 0.3 and abs(curve) <= 0.5:
        w = int(math.ceil(total)) + pad * 2 + 4
        h = int(math.ceil(line_h * 1.4)) + pad * 2
    else:
        w = h = int(math.ceil(total + line_h * 2.0)) + pad * 2
    ox, oy = w * 0.5, h * 0.5

    text_s = pygame.Surface((w, h), pygame.SRCALPHA)
    _draw_glyphs(text_s, font, placed, ox, oy, (*fg[:3], 255))

    out = pygame.Surface((w, h), pygame.SRCALPHA)
    if halo_a > 0 and halo_r > 0:
        mask = pygame.Surface((w, h), pygame.SRCALPHA)
        _draw_glyphs(mask, font, placed, ox, oy, (*halo[:3], 255))
        dil = pygame.Surface((w, h), pygame.SRCALPHA)
        rr = int(halo_r)
        for dx in range(-rr, rr + 1):
            for dy in range(-rr, rr + 1):
                if dx * dx + dy * dy <= rr * rr + 1:
                    dil.blit(mask, (dx, dy), special_flags=pygame.BLEND_RGBA_MAX)
        # Federung: einmal halbieren + zurückskalieren (weicher Rand statt harter Kante)
        sw, sh = max(2, w // 2), max(2, h // 2)
        soft = pygame.transform.smoothscale(pygame.transform.smoothscale(dil, (sw, sh)), (w, h))
        soft.fill((255, 255, 255, int(halo_a)), special_flags=pygame.BLEND_RGBA_MULT)
        out.blit(soft, (0, 0))
    if fg_a < 255:
        text_s.fill((255, 255, 255, int(fg_a)), special_flags=pygame.BLEND_RGBA_MULT)
    out.blit(text_s, (0, 0))

    # Auf belegte Fläche zuschneiden
    br = out.get_bounding_rect(min_alpha=4)
    if br.w <= 0 or br.h <= 0:
        return None
    br = br.inflate(2, 2).clip(out.get_rect())
    res = out.subsurface(br).copy()
    if pygame.display.get_surface() is not None:
        res = res.convert_alpha()
    return res
