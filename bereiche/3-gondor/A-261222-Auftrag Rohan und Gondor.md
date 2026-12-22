# Auftrag Bereich 3: Rohan und Gondor

## Startprompt

Den Ordner `LotRSimulation-gondor` im Werkzeug öffnen und diesen Text einfügen:

```text
Du bearbeitest Bereich 3 (Rohan und Gondor) einer selbst gezeichneten Mittelerde-Karte im Browser.
Ziel: Beim Hineinzoomen erscheinen immer mehr eigens gezeichnete Details, die zu Tolkiens Welt im Dritten Zeitalter passen und sich in die Karte einfügen.

Lies zuerst vollständig:
1. AGENTS.md
2. bereiche/A-261222-Gemeinsame Regeln.md und bereiche/A-261222-Stilleitfaden Mittelerde.md
3. bereiche/3-gondor/A-261222-Auftrag Rohan und Gondor.md
4. web/js/areas/README.md
5. bereiche/A-261222-Ideen aus der Mod-Karte.md, Abschnitt 3, als Anregung

Du änderst nur web/js/areas/gondor/ und dein Protokoll in bereiche/3-gondor/.
Halte dich an den Ablauf in Abschnitt 6 der Regeln: erst Plan ins Protokoll, dann die Probe mit 6 Entdeckungen und 1 Streu-Element. Zeig mir danach drei Bilder und warte auf meine Antwort.
Führe das Protokoll während der Arbeit: wer, was, warum, was verworfen wurde, was schiefging.
Trag dich dort mit deinem genauen Modellnamen und Werkzeug ein. Nicht pushen, nicht mergen. Antworte auf Deutsch.
```

## Eckdaten

| | |
|---|---|
| Gebiet | Isengart, Fangorn, Rohan, Weißes Gebirge, Pfade der Toten, Anórien, Minas Tirith, Osgiliath, Ithilien, Emyn Muil, Lebennin, Belfalas, Anfalas und Andrast |
| Dateien | `web/js/areas/gondor/details.js`, `places.js`, `regions.json` |
| Branch | `bereich/gondor` |
| Karte starten | `../.venv/bin/python web/server.py --port 8773 --no-open` |
| Karte | `http://127.0.0.1:8773/` |
| Schaukasten | `http://127.0.0.1:8773/bereich.html?area=gondor` |
| Prüfen | `../.venv/bin/python tools/bereiche.py pruefen gondor` |

Die genaue Grenze steht in `web/js/areas/list.js`. Was auf der anderen Seite liegt, gehört dem Nachbarn. An der Grenze zurückhaltend bleiben, damit die Übergänge passen.

## Leitidee

Zwei Königreiche im Krieg. Rohan weit, windig, voller Pferde. Gondor steinern, alt und stolz. Hier spielt der größte Teil der Handlung, also lohnen sich Entdeckungen mit `days` besonders.

## Anregungen

Keine Pflichtliste. Auswählen, prüfen und eigene Ideen ergänzen. Vorher nachsehen, was es auf der Karte schon gibt.

| Gegend | Ideen |
|---|---|
| Isengart und Fangorn | Schmieden und gefällte Bäume, Ents, Baumbarts Behausung, Pippins und Merrys Vorratskammer nach der Flut |
| Rohan | Simbelmynë auf den Königsgräbern, Schattenfell mit wilden Pferden, verbrannter Uruk-Haufen am Waldrand, Flüchtlingszug nach Helms Klamm, Glitzernde Grotten |
| Weißes Gebirge | Púkel-Männer am Weg nach Dunharg, Stein von Erech, Wasen im Drúadan-Wald, Wächter der Leuchtfeuer |
| Minas Tirith und Pelennor | Weißer Baum, Häuser der Heilung, Rammas Echor, Belagerungsgerät und Grond, Höfe auf dem Pelennor |
| Ithilien und Emyn Muil | gestürzter Königskopf am Scheideweg mit Blütenkranz, Waldläufer, verbotener Weiher, Boote bei Parth Galen, Boromirs Boot, Rauros-Fälle |
| Küste | Schwanenritter von Dol Amroth, Elbenhafen Edhellond, schwarze Schiffe vor Pelargir, Fischer, Insel Tolfalas, Drúedain in Andrast |

## Zusätzlich, wenn die 40 stehen

1. **Spur zum Folgen:** fünf bis sieben Entdeckungen, die zusammen eine kleine Geschichte erzählen. Die Info-Texte deuten jeweils auf die nächste Stelle.
2. **Drei Geheimnisse:** Stufe 4, gut versteckt, für Kenner. Im Protokoll unter „Verlauf“ mit Lage nennen.
3. **Orte in der Nähe reicher machen:** an zwei großen Orten je drei Einzelheiten in Stufe 3 und 4, mit `place` gesetzt.
