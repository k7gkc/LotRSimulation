# Auftrag: Eriador aus der Nähe

Regeln, Mengen und Ablauf stehen in `../A-261226-Regeln für den Nahbereich.md`.

| | |
|---|---|
| Gebiet | Bereich 1, Umriss in `web/js/areas/list.js` |
| Dateien | `web/js/areas/eriador/nah.js`, eigene `nah_*.js` daneben |
| Branch, Ordner | `nah/eriador`, `LotRSimulation-nah-eriador` |
| Karte starten | `../.venv/bin/python web/server.py --port 8791 --no-open` |
| Karte | `http://127.0.0.1:8791/` |
| Schaukasten | `http://127.0.0.1:8791/bereich.html?area=eriador` |
| Prüfen | `../.venv/bin/python tools/pakete.py pruefen nah-eriador` |
| Ältere Unterlagen | `bereiche/1-eriador/`, dort stehen auch Schwächen, die noch offen sein können |

## Leitidee

Vom Behaglichen ins Verlassene. Im Westen sieht man nah dran Fleiß und Behagen, nach Osten nur noch, was jemand zurückgelassen hat.

## Schon bekannt, zuerst ansehen

- Die Hügel und Türen um Hobbingen sind bei 24× sehr glatt und bunt, das Gewächs davor fehlt. Lage: 2986/1024.
- Wasserau und Nadelhohl haben eigene blaue Teiche neben dem gezeichneten Bach. Prüfen, ob das Wasser zur Karte passt.
- Wetterspitze, Graue Anfurten und Küsten wurden gerade überarbeitet (v3.5.0 bis v3.6.1). Dort nur Einzelheiten ergänzen, Form und Farbe lassen.

Das ist nur der Anfang. Die eigene Suche ist der wichtigere Teil.

## Anregungen

Keine Pflichtliste. Auswählen, an den Quellen prüfen und vor allem eigene Ideen ergänzen. Vorher nachsehen, was es schon gibt.

| Gegend | Ideen |
|---|---|
| Auenland, Bockland | Vorratsregale und Gartengeräte vor den Smials, Briefkästen der Post, Kegelbahn hinter dem Wirtshaus, Pfeifenkraut zum Trocknen in Langgrund, Fährseil und Laterne an der Bockenburger Fähre |
| Alter Wald, Hügelgräber | Bombadils Stiefel und Seerosen am Haus, Wurzeln mit Moos und Pilzen, Schmuck und Klingen aus Westernis vor einem Hügelgrab, kalter Nebel im Gras |
| Bree, Wetterspitze | Stall und Hof des Tänzelnden Ponys, Runenstein und Asche auf der Wetterspitze, Lagerplätze der Waldläufer mit verdeckter Glut, Mückenschwärme im Moor |
| Trollhöhen, Bruchtal | Vogelnest hinter dem Ohr eines Steintrolls, vergrabene Münzen, Schmiede und Bücher in Bruchtal, Kiesel und Hufspuren an der Furt |
| Eregion, Tharbad, Dunland | Reste der Ringschmiede, Stechpalmen mit Beeren, versunkene Brückensteine in Tharbad, Krähenpfähle und Flechtzäune in Dunland |
| Lindon, Blaue Berge, Norden | Schiffswerkzeug, Taue und Möwen an den Grauen Anfurten, Gruben und Loren der Zwerge, zerbrochene Fliesen in Annúminas und Fornost, Schlitten und Netze der Lossoth |
