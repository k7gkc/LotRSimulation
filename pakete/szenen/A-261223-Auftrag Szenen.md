# Auftrag Paket Szenen

Aus Orten werden Geschichten: Beim Hineinzoomen findet man Menschen, Tiere und Spuren in einem bestimmten Augenblick der Handlung.

## Startprompt

Den Ordner `LotRSimulation-szenen` im Werkzeug öffnen und diesen Text einfügen:

```text
Du übernimmst das Paket „Szenen“ einer selbst gezeichneten Mittelerde-Karte im Browser.
Ziel: Aus Orten werden Geschichten: Beim Hineinzoomen findet man Menschen, Tiere und Spuren in einem bestimmten Augenblick der Handlung.

Lies zuerst vollständig:
1. AGENTS.md
2. pakete/A-261223-Regeln für Pakete.md
3. pakete/szenen/A-261223-Auftrag Szenen.md
4. bereiche/A-261222-Stilleitfaden Mittelerde.md
5. bereiche/A-261222-Gemeinsame Regeln.md, Abschnitte 1, 3, 4 und 8
6. web/js/pakete/README.md und web/js/areas/README.md

Du änderst nur web/js/pakete/szenen/ und dein Protokoll in pakete/szenen/. Vorhandene Motive änderst du nur, wenn sie im Auftrag stehen.
Schreib erst den Plan ins Protokoll, dann die Probe mit drei Motiven. Zeig mir danach drei Bilder von der Karte und warte auf meine Antwort.
Trag dich im Protokoll mit deinem genauen Modellnamen und Werkzeug ein. Nicht pushen, nicht mergen. Antworte auf Deutsch.
```

## Eckdaten

| | |
|---|---|
| Dateien | `web/js/pakete/szenen/index.js`, eigene Dateien daneben erlaubt |
| Branch | `paket/szenen` |
| Karte starten | `../.venv/bin/python web/server.py --port 8781 --no-open` |
| Karte | `http://127.0.0.1:8781/` |
| Schaukasten | `http://127.0.0.1:8781/bereich.html?area=szenen` |
| Prüfen | `../.venv/bin/python tools/pakete.py pruefen szenen` |
| Probe | eine Szene in Eriador, eine in Rhovanion, dazu `gondor-druedain-wache` |

## Aufgabe

| Was | Menge |
|---|---|
| Neue Szenen in Eriador | 12 |
| Neue Szenen im Nebelgebirge, Rhovanion, Lórien und am Anduin | 12 |
| davon mit `days`, passend zur Handlung | mindestens 14 |
| `canon: "frei"` | höchstens 5 |
| Schwache Szenen neu zeichnen, siehe unten | 5 |

Größe der Schritte nach der Probe: etwa 8 Motive.

## Gegenden

Eriador und Rhovanion bis zum Anduin. Mordor, Harad, Rhûn, Forodwaith, Enedwaith, die Braunen Lande und die Ebene östlich des Düsterwalds gehören anderen Paketen.

## Anregungen

Keine Pflichtliste. Quelle und Tag vor dem Zeichnen selbst prüfen und nachsehen, was es schon gibt.

| Gegend | Ideen |
|---|---|
| Auenland und Bree | Überfall auf das Haus in Krickloch, Lutz Farning, Sam mit Lutz dem Pony, Scharrers Leute und die Befreiung des Auenlands, Abschied an den Anfurten |
| Wildnis bis Bruchtal | Gandalfs Kampf auf der Wetterspitze, Nachtwache der Waldläufer, Arwen oder Glorfindel auf der Suche, Aufbruch der Gefährten |
| Nebelgebirge | Wölfe vor Moria, Gwaihir trägt Gandalf, Orks auf der Verfolgung nach dem Osttor |
| Lórien und Anduin | verbundene Augen an der Grenze, Abschied Galadriels, Gollum auf dem Baumstamm, Nachtfahrt vor Sarn Gebir, Schuss auf das Flugtier |
| Düsterwald und Erebor | Angriff auf Thranduils Reich, Belagerung des Erebor, Boten Saurons vor dem Tor, Galadriel vor Dol Guldur |

Eine gute Szene zeigt, was gerade passiert ist oder gleich passieren wird. Lieber zwei Figuren mit klarer Haltung als acht kleine.

## Neu zeichnen (`REDRAW`)

| Motiv | Was fehlt |
|---|---|
| `gondor-druedain`, `gondor-druedain-wache` | klein und so braun wie ihr Stein, Umriss trennt sich nicht vom Untergrund |
| `gondor-anfalas-zug`, `gondor-hirluin`, `gondor-schuetzen` | bei 10× nur wenige Pixel hoch, nachts dunkel. Weniger Figuren, dafür größer |
