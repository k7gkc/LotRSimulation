# Auftrag Bereich 4: Mordor, Rhûn und Harad

## Startprompt

Den Ordner `LotRSimulation-mordor` im Werkzeug öffnen und diesen Text einfügen:

```text
Du bearbeitest Bereich 4 (Mordor, Rhûn und Harad) einer selbst gezeichneten Mittelerde-Karte im Browser.
Ziel: Beim Hineinzoomen erscheinen immer mehr eigens gezeichnete Details, die zu Tolkiens Welt im Dritten Zeitalter passen und sich in die Karte einfügen.

Lies zuerst vollständig:
1. AGENTS.md
2. bereiche/A-261222-Gemeinsame Regeln.md und bereiche/A-261222-Stilleitfaden Mittelerde.md
3. bereiche/4-mordor/A-261222-Auftrag Mordor Rhun und Harad.md
4. web/js/areas/README.md
5. bereiche/A-261222-Ideen aus der Mod-Karte.md, Abschnitt 4, als Anregung

Du änderst nur web/js/areas/mordor/ und dein Protokoll in bereiche/4-mordor/.
Halte dich an den Ablauf in Abschnitt 6 der Regeln: erst Plan ins Protokoll, dann die Probe mit 6 Entdeckungen und 1 Streu-Element. Zeig mir danach drei Bilder und warte auf meine Antwort.
Führe das Protokoll während der Arbeit: wer, was, warum, was verworfen wurde, was schiefging.
Trag dich dort mit deinem genauen Modellnamen und Werkzeug ein. Nicht pushen, nicht mergen. Antworte auf Deutsch.
```

## Eckdaten

| | |
|---|---|
| Gebiet | Totensümpfe, Schwarzes Tor, Morgultal, Gorgoroth, Barad-dûr, Schicksalsberg, Nurn, Harondor, Umbar, Nah- und Fern-Harad, Khand, Rhûn und die Orocarni |
| Dateien | `web/js/areas/mordor/details.js`, `places.js`, `regions.json` |
| Branch | `bereich/mordor` |
| Karte starten | `../.venv/bin/python web/server.py --port 8774 --no-open` |
| Karte | `http://127.0.0.1:8774/` |
| Schaukasten | `http://127.0.0.1:8774/bereich.html?area=mordor` |
| Prüfen | `../.venv/bin/python tools/bereiche.py pruefen mordor` |

Die genaue Grenze steht in `web/js/areas/list.js`. Was auf der anderen Seite liegt, gehört dem Nachbarn. An der Grenze zurückhaltend bleiben, damit die Übergänge passen.

## Leitidee

Nicht nur Finsternis. Mordor ist ein Kriegslager mit Straßen, Schmieden und Nachschub. Osten und Süden sind große, bewohnte Länder mit eigenen Völkern, die Tolkien nur andeutet. Diese Völker mit Würde zeichnen, nicht als Klischee.

## Anregungen

Keine Pflichtliste. Auswählen, prüfen und eigene Ideen ergänzen. Vorher nachsehen, was es auf der Karte schon gibt.

| Gegend | Ideen |
|---|---|
| Totensümpfe und Schwarzes Tor | Irrlichter und Gesichter im Wasser, Schlackenhügel, Heer des Westens vor dem Tor |
| Morgultal und Cirith Ungol | fahle Blumen, Kankras Lauer, Treppe, Wächterstatuen |
| Gorgoroth | Heerlager, Wagenzüge, Schmieden, Frodos und Sams Rastplätze, abgelegte Rüstung, Eingang der Sammath Naur, geflügelte Reittiere |
| Nurn | Felder der Sklaven, Nachschubstraße, Fischer am bitteren Meer |
| Harad und Umbar | Karawanen, Brunnen, rote Zelte mit Schlangenbanner, Olifanten, Korsarenwerft, Siegesdenkmal der Númenorer, Tiere des fernen Südens |
| Rhûn, Khand und Orocarni | Weingärten von Dorwinion, weiße Rinder am Meer von Rhûn, Wagenvölker, Reiter von Khand, Zwergenhallen im Osten, Spuren der Blauen Zauberer |

## Zusätzlich, wenn die 40 stehen

1. **Spur zum Folgen:** fünf bis sieben Entdeckungen, die zusammen eine kleine Geschichte erzählen. Die Info-Texte deuten jeweils auf die nächste Stelle.
2. **Drei Geheimnisse:** Stufe 4, gut versteckt, für Kenner. Im Protokoll unter „Verlauf“ mit Lage nennen.
3. **Orte in der Nähe reicher machen:** an zwei großen Orten je drei Einzelheiten in Stufe 3 und 4, mit `place` gesetzt.
