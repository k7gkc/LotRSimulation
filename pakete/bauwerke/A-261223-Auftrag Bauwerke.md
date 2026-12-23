# Auftrag Paket Bauwerke

Große Orte und schwierige Motive bekommen Masse, Alter und einen Umriss, den man sofort erkennt.

## Startprompt

Den Ordner `LotRSimulation-bauwerke` im Werkzeug öffnen und diesen Text einfügen:

```text
Du übernimmst das Paket „Bauwerke“ einer selbst gezeichneten Mittelerde-Karte im Browser.
Ziel: Große Orte und schwierige Motive bekommen Masse, Alter und einen Umriss, den man sofort erkennt.

Lies zuerst vollständig:
1. AGENTS.md
2. pakete/A-261223-Regeln für Pakete.md
3. pakete/bauwerke/A-261223-Auftrag Bauwerke.md
4. bereiche/A-261222-Stilleitfaden Mittelerde.md
5. bereiche/A-261222-Gemeinsame Regeln.md, Abschnitte 1, 3, 4 und 8
6. web/js/pakete/README.md und web/js/areas/README.md

Du änderst nur web/js/pakete/bauwerke/ und dein Protokoll in pakete/bauwerke/. Vorhandene Motive änderst du nur, wenn sie im Auftrag stehen.
Schreib erst den Plan ins Protokoll, dann die Probe mit drei Motiven. Zeig mir danach drei Bilder von der Karte und warte auf meine Antwort.
Trag dich im Protokoll mit deinem genauen Modellnamen und Werkzeug ein. Nicht pushen, nicht mergen. Antworte auf Deutsch.
```

## Eckdaten

| | |
|---|---|
| Dateien | `web/js/pakete/bauwerke/index.js`, eigene Dateien daneben erlaubt |
| Branch | `paket/bauwerke` |
| Karte starten | `../.venv/bin/python web/server.py --port 8782 --no-open` |
| Karte | `http://127.0.0.1:8782/` |
| Schaukasten | `http://127.0.0.1:8782/bereich.html?area=bauwerke` |
| Prüfen | `../.venv/bin/python tools/pakete.py pruefen bauwerke` |
| Probe | `Carach Angren`, `rhovanion-durinsturm` und eine fehlende Entdeckung |

## Aufgabe

| Was | Menge |
|---|---|
| Orte mit Standard-Zeichnung ersetzen (`PLACES`) | 8 |
| Schwache Bauten und Motive neu zeichnen (`REDRAW`) | 4 |
| Fehlende Entdeckungen in Mordor, Rhûn und Harad | 12 |

Größe der Schritte nach der Probe: etwa 6 Motive.

## Orte mit Standard-Zeichnung

| Ort (englischer Name) | Lage | Was er ist |
|---|---|---|
| `Carach Angren` | 4237, 1745 | die Isenmünde, Sperrwerk zwischen Udûn und Gorgoroth |
| `Durthang` | 4194, 1747 | alte Burg Gondors, von Orks besetzt |
| `Tarnost` | 3842, 1952 | Stadt im Hügelland von Belfalas |
| `Fords of Isen` | 3525, 1598 | umkämpfte Furt mit Insel |
| `Ford of Bruinen` | 3611, 1079 | Furt unter Bruchtal |
| `Sarn Ford` | 3014, 1180 | Grenzfurt der Waldläufer |
| `Crossings of Poros` | 4124, 2135 | Südgrenze Gondors |
| `Framsburg` | siehe `web/js/areas/rhovanion/places.js` | alte Burg der Éothéod, bisher nur ein Holzhaus |

An den Furten auf den echten Flusslauf achten, kein eigenes Wasser zeichnen.

## Neu zeichnen (`REDRAW`)

| Motiv | Was fehlt |
|---|---|
| `rhovanion-durinsturm` | wirkt wie ein Findling mit Fenster. Turm auf dem Silbergipfel, von der Schlacht zerbrochen |
| `rhovanion-durins-stein` | glatte Säule mit Strichen. Uralter, zerbrochener Pfeiler am Spiegelsee |
| `gondor-tarlang` | niedriger als die Berge daneben, der Einschnitt liest sich nicht als Pass |
| `mordor-morgulblumen` | bei 10× nur ein heller Streifen |

## Fehlende Entdeckungen

Aus dem Plan im Protokoll `bereiche/4-mordor/`: Schlackenhügel vor dem Tor, Reihe der Grabreiter in der Steppe, Gräberfeld der Knechte, Kelter in Dorwinion, Bogenschütze auf dem Olifantenpfad, Gollums Fischgräten, letzter Rastplatz vor dem Berg, geschnitzter Olifant, verlorenes Schlangenbanner, stille Bucht der Erwachten. Dazu zwei neue mit belegter Quelle.
Bereits vorhandene Nachbarn beachten, zum Beispiel `mordor-schlackenhuegel` und `mordor-abgelegt`.

## Gegenden

Für Neues nur Mordor, Rhûn, Khand und Harad. Dort zeichnet das Paket `landschaft` Natur und Streu, du die Entdeckungen aus der Liste oben.
