# Auftrag Bereich 1: Eriador

## Startprompt

Den Ordner `LotRSimulation-eriador` im Werkzeug öffnen und diesen Text einfügen:

```text
Du bearbeitest Bereich 1 (Eriador) einer selbst gezeichneten Mittelerde-Karte im Browser.
Ziel: Beim Hineinzoomen erscheinen immer mehr eigens gezeichnete Details, die zu Tolkiens Welt im Dritten Zeitalter passen und sich in die Karte einfügen.

Lies zuerst vollständig:
1. AGENTS.md
2. bereiche/A-261222-Gemeinsame Regeln.md und bereiche/A-261222-Stilleitfaden Mittelerde.md
3. bereiche/1-eriador/A-261222-Auftrag Eriador.md
4. web/js/areas/README.md

Du änderst nur web/js/areas/eriador/ und dein Protokoll in bereiche/1-eriador/.
Halte dich an den Ablauf in Abschnitt 6 der Regeln: erst Plan ins Protokoll, dann die Probe mit 6 Entdeckungen und 1 Streu-Element. Zeig mir danach drei Bilder und warte auf meine Antwort.
Führe das Protokoll während der Arbeit: wer, was, warum, was verworfen wurde, was schiefging.
Trag dich dort mit deinem genauen Modellnamen und Werkzeug ein. Nicht pushen, nicht mergen. Antworte auf Deutsch.
```

## Eckdaten

| | |
|---|---|
| Gebiet | Auenland, Bockland, Alter Wald, Bree, Wetterspitze, Trollhöhen, Bruchtal, Eregion, Dunland, Minhiriath, Graue Anfurten, Blaue Berge, Angmar und die Eisbucht von Forochel |
| Dateien | `web/js/areas/eriador/details.js`, `places.js`, `regions.json` |
| Branch | `bereich/eriador` |
| Karte starten | `../.venv/bin/python web/server.py --port 8771 --no-open` |
| Karte | `http://127.0.0.1:8771/` |
| Schaukasten | `http://127.0.0.1:8771/bereich.html?area=eriador` |
| Prüfen | `../.venv/bin/python tools/bereiche.py pruefen eriador` |

Die genaue Grenze steht in `web/js/areas/list.js`. Was auf der anderen Seite liegt, gehört dem Nachbarn. An der Grenze zurückhaltend bleiben, damit die Übergänge passen.

## Leitidee

Vom Behaglichen ins Verlassene. Im Westen Alltag der Hobbits, dicht und freundlich. Nach Osten wird es leerer, älter und unheimlicher. Eriador ist voller Reste des Nordkönigreichs.

## Anregungen

Keine Pflichtliste. Auswählen, prüfen und eigene Ideen ergänzen. Vorher nachsehen, was es auf der Karte schon gibt.

| Gegend | Ideen |
|---|---|
| Auenland und Bockland | Festbaum, Dreiviertelstein, Grüner Drache, Bauer Maggots Pilze und Hunde, Bockenburger Fähre, Hoher Hag, Mathomhaus in Michelbinge |
| Alter Wald und Hügelgräber | Tom Bombadils Haus mit Seerosen, Lichtung des Freudenfeuers, ein offenes Hügelgrab mit Schätzen |
| Bree und Wetterspitze | Schild des Tänzelnden Ponys, Mückenwassermoore, Lagerfeuer und Kampfspuren auf der Wetterspitze, Lager der Waldläufer |
| Trollhöhen und Bruchtal | Trollhöhle mit Schatz, die Flut an der Furt mit Pferdegestalten, Ratsrund, Elbenlaternen |
| Eregion und Süden | Schmiede der Elben, Crebain am Himmel, Schwäne im Schwanenfleet, zerbrochene Brücke von Tharbad, Dunländer Weiler |
| Norden und Westen | Annúminas am Abendrotsee, Schneemenschen von Forochel, Schiffswrack im Eis, Türme der Weißen Hügel, Zwergenhallen in den Blauen Bergen |

## Zusätzlich, wenn die 40 stehen

1. **Spur zum Folgen:** fünf bis sieben Entdeckungen, die zusammen eine kleine Geschichte erzählen. Die Info-Texte deuten jeweils auf die nächste Stelle.
2. **Drei Geheimnisse:** Stufe 4, gut versteckt, für Kenner. Im Protokoll unter „Verlauf“ mit Lage nennen.
3. **Orte in der Nähe reicher machen:** an zwei großen Orten je drei Einzelheiten in Stufe 3 und 4, mit `place` gesetzt.
