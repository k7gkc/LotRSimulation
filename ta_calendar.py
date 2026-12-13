"""
Gemeinsame Kalender-Umrechnung für Tolkiens Zeittafel des Ringkriegs (T.A. 3018–3019).

Exakt konsistent mit data.py (Tag 0 = 23. Sep. 3018, Tag 156 = 26. Feb. 3019,
Tag 159 = 29. Feb. 3019, Tag 162 = 2. März 3019, Tag 175 = 15. März 3019,
Tag 185 = 25. März 3019, Tag 222 = 1. Mai 3019) und den CK3-Mod-Daten
(Mod-Jahr - 4033 = T.A.).

Rein Python ohne Drittbibliotheken (läuft auch im Wikimedia-Modus).
"""

import re

MOD_YEAR_OFFSET = 4033

_MONTHS = {
    "jan": 1, "feb": 2, "mar": 3, "mär": 3, "maer": 3, "apr": 4,
    "may": 5, "mai": 5, "jun": 6, "jul": 7, "aug": 8,
    "sep": 9, "oct": 10, "okt": 10, "nov": 11, "dec": 12, "dez": 12,
}


def ta_date_to_day(ta_year, month, day):
    """Rechnet ein T.A.-Datum (Jahr, Monat, Tag) in Simulationstage ab Tag 0 (23.09.3018) um."""
    m = max(1, min(12, int(month)))
    d = max(1, min(31, int(day)))
    y = int(ta_year)
    if y == 3019:
        if m == 1:
            return 99 + d       # Jan 1 -> 100, Jan 11 -> 110, Jan 15 -> 114, Jan 17 -> 116
        if m == 2:
            return 130 + d      # Feb 16 -> 146, Feb 26 -> 156, Feb 29 -> 159, Feb 30 -> 160
        cum = {3: 160, 4: 191, 5: 221, 6: 252, 7: 282, 8: 313, 9: 344, 10: 374, 11: 405, 12: 435}
        return cum[m] + d       # Mar 2 -> 162, Mar 15 -> 175, Mar 25 -> 185, May 1 -> 222
    if y == 3018:
        cum = {
            1: -266, 2: -235, 3: -206, 4: -175, 5: -145, 6: -114,
            7: -84, 8: -53, 9: -23, 10: 7, 11: 38, 12: 68,
        }
        return cum[m] + d       # Sep 22 -> -1, Sep 23 -> 0, Oct 6 -> 13, Oct 20 -> 27, Dec 25 -> 93
    # Grober Rückfall für Jahre außerhalb 3018/3019
    return (y - 3018) * 365 + (m - 9) * 30 + (d - 23)


def mod_date_to_day(mod_year, month, day):
    """Rechnet ein CK3-Mod-Datum (z. B. 7052.3.15) in Simulationstage um."""
    return ta_date_to_day(int(mod_year) - MOD_YEAR_OFFSET, month, day)


def parse_ta_date_to_day(date_str):
    """
    Parst ein T.A.-Datum im ISO-Format ('3019-03-15') oder Textformat
    ('Mar 15, 3019', '15. März 3019') und gibt den Simulationstag zurück.
    """
    s = (date_str or "").strip()
    m_iso = re.match(r"^(\d{4})-(\d{1,2})-(\d{1,2})$", s)
    if m_iso:
        return ta_date_to_day(int(m_iso.group(1)), int(m_iso.group(2)), int(m_iso.group(3)))

    m_en = re.match(r"^([A-Za-z]+)\.?\s+(\d{1,2}),\s*(\d{4})$", s)
    if m_en:
        mon = _MONTHS.get(m_en.group(1).lower()[:3])
        if mon is not None:
            return ta_date_to_day(int(m_en.group(3)), mon, int(m_en.group(2)))

    m_de = re.match(r"^(\d{1,2})\.\s*([A-Za-zÄÖÜäöü]+)\.?\s+(\d{4})$", s)
    if m_de:
        key = m_de.group(2).lower().replace("ä", "ä")[:3]
        mon = _MONTHS.get(key)
        if mon is not None:
            return ta_date_to_day(int(m_de.group(3)), mon, int(m_de.group(1)))

    raise ValueError(f"Unbekanntes Datumsformat: {date_str!r}")


_MONTH_NAMES_DE = {
    1: "Jan.", 2: "Feb.", 3: "März", 4: "Apr.", 5: "Mai", 6: "Juni",
    7: "Juli", 8: "Aug.", 9: "Sep.", 10: "Okt.", 11: "Nov.", 12: "Dez.",
}
_MONTH_NAMES_EN = {
    1: "Jan", 2: "Feb", 3: "Mar", 4: "Apr", 5: "May", 6: "Jun",
    7: "Jul", 8: "Aug", 9: "Sep", 10: "Oct", 11: "Nov", 12: "Dec",
}


def day_to_ta_date_str(day_val, lang="de"):
    """Wandelt einen Simulationstag (0 = 23.09.3018 .. 222 = 01.05.3019) in ein T.A.-Datum um."""
    d_int = int(round(float(day_val)))
    if d_int >= 100:
        year = 3019
        if d_int <= 130:
            mon, dom = 1, d_int - 99
        elif d_int <= 160:
            mon, dom = 2, d_int - 130
        elif d_int <= 191:
            mon, dom = 3, d_int - 160
        elif d_int <= 221:
            mon, dom = 4, d_int - 191
        else:
            mon, dom = 5, d_int - 221
    else:
        year = 3018
        if d_int >= 69:
            mon, dom = 12, d_int - 68
        elif d_int >= 39:
            mon, dom = 11, d_int - 38
        elif d_int >= 8:
            mon, dom = 10, d_int - 7
        elif d_int >= -22:
            mon, dom = 9, d_int + 23
        elif d_int >= -52:
            mon, dom = 8, d_int + 53
        elif d_int >= -83:
            mon, dom = 7, d_int + 84
        else:
            mon, dom = 6, max(1, d_int + 114)
    if lang == "de":
        return f"{dom}. {_MONTH_NAMES_DE[mon]} {year}"
    return f"{_MONTH_NAMES_EN[mon]} {dom}, {year}"
