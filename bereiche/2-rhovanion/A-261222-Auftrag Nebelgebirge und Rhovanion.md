# Auftrag Bereich 2: Nebelgebirge und Rhovanion

## Startprompt

Den Ordner `LotRSimulation-rhovanion` im Werkzeug öffnen und diesen Text einfügen:

```text
Du bearbeitest Bereich 2 (Nebelgebirge und Rhovanion) einer selbst gezeichneten Mittelerde-Karte im Browser.
Ziel: Beim Hineinzoomen erscheinen immer mehr eigens gezeichnete Details, die zu Tolkiens Welt im Dritten Zeitalter passen und sich in die Karte einfügen.

Lies zuerst vollständig:
1. AGENTS.md
2. bereiche/A-261222-Gemeinsame Regeln.md und bereiche/A-261222-Stilleitfaden Mittelerde.md
3. bereiche/2-rhovanion/A-261222-Auftrag Nebelgebirge und Rhovanion.md
4. web/js/areas/README.md

Du änderst nur web/js/areas/rhovanion/ und dein Protokoll in bereiche/2-rhovanion/.
Halte dich an den Ablauf in Abschnitt 6 der Regeln: erst Plan ins Protokoll, dann die Probe mit 6 Entdeckungen und 1 Streu-Element. Zeig mir danach drei Bilder und warte auf meine Antwort.
Führe das Protokoll während der Arbeit: wer, was, warum, was verworfen wurde, was schiefging.
Trag dich dort mit deinem genauen Modellnamen und Werkzeug ein. Nicht pushen, nicht mergen. Antworte auf Deutsch.
```

## Eckdaten

| | |
|---|---|
| Gebiet | Nebelgebirge von Gundabad bis Moria, Lothlórien, Tal des Anduin, Düsterwald, Dol Guldur, Erebor, Thal, Seestadt, Graue Berge, Eisenberge und die Braunen Lande |
| Dateien | `web/js/areas/rhovanion/details.js`, `places.js`, `regions.json` |
| Branch | `bereich/rhovanion` |
| Karte starten | `../.venv/bin/python web/server.py --port 8772 --no-open` |
| Karte | `http://127.0.0.1:8772/` |
| Schaukasten | `http://127.0.0.1:8772/bereich.html?area=rhovanion` |
| Prüfen | `../.venv/bin/python tools/bereiche.py pruefen rhovanion` |

Die genaue Grenze steht in `web/js/areas/list.js`. Was auf der anderen Seite liegt, gehört dem Nachbarn. An der Grenze zurückhaltend bleiben, damit die Übergänge passen.

## Leitidee

Die Welt des Hobbits. Oben Fels, Adler und Orks, unten Wald, Spinnen und Elben, im Osten Zwerge, Drachen und Handel. Jede Gegend hat ihre eigene Gefahr und ihr eigenes Wunder.

## Anregungen

Keine Pflichtliste. Auswählen, prüfen und eigene Ideen ergänzen. Vorher nachsehen, was es auf der Karte schon gibt.

| Gegend | Ideen |
|---|---|
| Nebelgebirge | Adlerhorst, Steinriesen im Gewitter, Gollums See, Wächter im Wasser am Westtor, Endlose Treppe und Turm auf dem Zirakzigil |
| Lothlórien | Cerin Amroth, Nimrodel mit verfallener Brücke, Spiegel der Galadriel, Schwanenschiff, Wachen auf den Fletts |
| Tal des Anduin | Beorns Bienenstöcke und Ponys, Rhosgobel, Schwertelfelder mit Spuren Isildurs, Framsburg |
| Düsterwald | Spinnennester, verzauberter Fluss mit Boot, weißer Hirsch, Festlichter der Waldelben, Fässer am Fluss, Käfige in Dol Guldur |
| Erebor, Thal und Seestadt | geheime Tür mit Drossel, Reste des Drachen im See, Spielzeugmarkt in Thal, Spuren der Schlacht der Fünf Heere |
| Rand des Bereichs | Drachenhöhlen der Grauen Berge, Zwerge der Eisenberge, verlorene Gärten der Entfrauen in den Braunen Landen |

## Zusätzlich, wenn die 40 stehen

1. **Spur zum Folgen:** fünf bis sieben Entdeckungen, die zusammen eine kleine Geschichte erzählen. Die Info-Texte deuten jeweils auf die nächste Stelle.
2. **Drei Geheimnisse:** Stufe 4, gut versteckt, für Kenner. Im Protokoll unter „Verlauf“ mit Lage nennen.
3. **Orte in der Nähe reicher machen:** an zwei großen Orten je drei Einzelheiten in Stufe 3 und 4, mit `place` gesetzt.
