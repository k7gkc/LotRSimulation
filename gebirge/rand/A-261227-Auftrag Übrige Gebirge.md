# Auftrag: Übrige Gebirge

Regeln, Mengen und Ablauf stehen in `../A-261227-Regeln für die Gebirge.md`.

| | |
|---|---|
| Gebiet | Alle übrigen Gebirge der großen Karte: Emyn Muil, Berge des Düsterwalds, Erebor, Berge am Meer von Rhûn, Orocarni, Berge in Harad, Umbar und Khand, der hohe Norden und der Kartenrand |
| Dateien | `web/js/gebirge/rand/` |
| Branch, Ordner | `gebirge/rand`, `LotRSimulation-gebirge-rand` |
| Karte starten | `../.venv/bin/python web/server.py --port 8817 --no-open` |
| Karte | `http://127.0.0.1:8817/` |
| Schaukasten | `http://127.0.0.1:8817/bereich.html?area=gebirge-rand` |
| Prüfen | `../.venv/bin/python tools/pakete.py pruefen gebirge-rand` |

## Leitidee

Von vertraut bis unbekannt: Je weiter weg, desto fremder und stiller. Jedes Gebirge hat ein eigenes Gesicht.

## Schon bekannt, zuerst ansehen

- Zuerst eine Liste aller Gebirge anlegen, die keiner der sechs anderen Sitzungen gehören (Umrisse dort in `gebirge.js`), jedes mit eigenem Eintrag in `RANGES`.
- Emyn Muil sind bisher überall gleich: scharfe Kanten nach Osten, Schluchten, Abbruch zu den Sümpfen, Rauros und Nen Hithoel frei lassen. Das Höhenmodell ist dort sehr flach (4100/1600), die beiden Züge östlich und westlich des Flusses brauchen eigene Grate in `TERRAIN`.
- Erebor ist ein einzelner Berg mit sechs Ausläufern, dazwischen Thal. Rabenberg am Südausläufer.
- Die roten Berge im Osten (Orocarni) liegen am Kartenrand, sind bei 0,75× sehr bunt und stoßen im Norden mit einer harten Kante an grauen Fels (5600/800).
- Hügel in Eriador (Wetterberge, Trollhöhen, Nord- und Südhöhen) sind keine Gebirge. Wo sie wie Fels wirken, abschwächen.

Das ist nur der Anfang. Der eigene Blick auf das ganze Gebirge ist der wichtigere Teil.

## Anregungen

Keine Pflichtliste. Auswählen, an den Quellen prüfen, eigene Ideen ergänzen. Vorher nachsehen, welche Motive es dort schon gibt.

- Tafelberge, Wadis und Dünenränder in Harad, Schluchten mit Palmen, Felsgräber
- Orocarni: rote Wände, ferne Zwergensippen, Pässe der Steppenvölker, Terrassen
- Düsterwald-Berge: dunkle Tannen, schwarzer Bach, Spinnweben nur an wenigen Stellen
- Treppe und Klippen der Emyn Muil, Regenrinnen, alte Wachposten Gondors, Eisgebirge im Norden
