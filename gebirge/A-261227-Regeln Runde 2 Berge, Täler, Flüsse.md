# Runde 2: Berge, Täler, Flüsse

Seit v3.9.0 formt Wasser die Gebirge, und die Karte zeigt sie schräg von vorn. Alle elf Sitzungen (sieben Gebirge, vier Gegenden) arbeiten danach noch einmal nach, bevor alles zusammengeführt wird. Es gelten weiter `AGENTS.md`, der Stilleitfaden in `bereiche/`, die eigenen Regeln (`gebirge/` oder `nah/`) und `web/js/gebirge/README.md`. Bei Widerspruch gilt dieses Dokument. Was zu tun ist, steht je Sitzung in `A-261227-Aufträge Runde 2.md`.

## 1. Was der Nutzer möchte

- Nacharbeiten, was die neuen Gebirge verändert haben, und sie je Gegend noch besser machen: **einzelne Berge** mit eigener Gestalt, dann **verbundene Ketten**, dann **Täler**.
- **Flüsse, die im Gebirge entspringen, haben ihr Tal.** Entweder hat der Fluss es gegraben, oder er sucht sich den Weg durch ein vorhandenes. Kein Fluss läuft über einen Rücken oder endet an einer glatten Wand.
- Alles, was schon da ist, sitzt **noch besser im Berg und in der Karte** und ist **schöner gezeichnet**.
- Eine einheitlich gezeichnete Karte im Sinne Tolkiens, erwachsen und ernst. Kein Mix aus Foto und Zeichnung, nichts wie geflossenes Harz, nichts Aufgesetztes.

## 2. So funktioniert das Gelände jetzt

- `tools/web_export/export_gebirge.py` hebt das Gelände und lässt Wasser es abtragen. Kämme, Seitengrate und Rinnen entstehen dabei von selbst. `TERRAIN` gibt die großen Züge vor, nicht jede Rippe.
- **Jeder Bach gräbt sein Tal:** an der Quelle eine enge Kerbe mit Mulde darüber (Talschluss), flussab ein weiter Grund. Flüsse, Wege und benannte Orte liegen auf Höhe 0 und rücken nicht.
- **Schräg von vorn:** Ein Punkt rückt um seine Höhe nach oben. Ein Berg der Höhe 15 überdeckt 15 Daten-Pixel hinter sich (nördlich). Südlich von Wasser, Wegen und Orten steigt der Hang deshalb nur so steil an, dass er nichts verdeckt.
- Entdeckungen, Streu-Elemente und Bäume setzt die Karte selbst auf den Hang. `x, y` bleibt der Punkt im Grundriss. Hinter einem Kamm rückt eine Entdeckung an die nächste sichtbare Stelle, Streu fällt dort weg.
- `cliff()` nimmt die Farbe des Hangs an. Eigene Felsen in Motiven bekommen sie über `p.stone` (`{ l, d, hi }`, außerhalb der Gebirge leer).

Neue Felder in `TERRAIN`, Beschreibung in `web/js/gebirge/README.md`: `spitze` (benannter Berg mit fester Höhe), `hoch` (Gegend höher oder niedriger), `art` (Steilheit, Dichte der Täler, Unruhe, Breite der Flusstäler). Mit `art` unterscheiden sich die Gebirge auch in der **Form**: alte, runde Rücken hier, Nadeln und Wände dort.

## 3. Eigenes Gelände je Ordner

| Befehl (im eigenen Ordner) | Wofür |
|---|---|
| `../.venv/bin/python tools/web_export/export_gebirge.py teil x0,y0,x1,y1` | nach jeder Änderung an `TERRAIN`: nur dieser Ausschnitt, wenige Sekunden |
| `… export_gebirge.py quellen x0,y0,x1,y1` | alle Bachanfänge im Ausschnitt mit Höhe bergauf, links und rechts. „kein Talschluss“ heißt: ansehen |
| `… export_gebirge.py probe x0,y0,x1,y1 /tmp/a.png` | schnelles Bild ohne Export |
| `… export_gebirge.py` | ganze Karte, eine Minute. Nur einmal am Ende |

Das Ergebnis liegt in `.gelaende/` im eigenen Ordner, der eigene Kartenserver nimmt es von selbst. Es kommt nicht ins Repo. Rechnungen aus elf Ordnern warten aufeinander, das ist gewollt. Danach die Seite neu laden. Den gemeinsamen `.mapcache` nicht beschreiben.

## 4. Ablauf

1. **Neuen Stand ansehen.** Die Sitzung liegt auf einem neuen Branch `runde2/<name>`, der die Arbeit aller elf Sitzungen enthält. Das eigene Gebiet bei 1,7×, 4×, 8× und 16× abfahren und eine Befundliste ins eigene Protokoll schreiben (Abschnitt „Runde 2“: Ort, Zoom, was, Lösung). Vorlage daneben: https://lotrproject.com/map/ („Drawn“ und „3D“), dazu Satellitenbilder echter Gebirge, die dem eigenen ähneln. Nur ansehen, nichts herunterladen oder nachzeichnen.
2. **Reihenfolge der Gebirgs-Sitzungen:** erst die benannten Berge, dann die Kette (Hauptkamm, Knicke, Ausläufer, Pässe), dann die Täler und Flüsse, zuletzt die Motive. Nach jedem Schritt ansehen und committen.
3. **Reihenfolge der Gegenden:** erst was an und in den Bergen liegt (Orte am Fuß, Dörfer in Tälern, Wege, Quellen), dann die neuen Talböden beleben, dann das übrige Gebiet auf Folgen durchsehen.
4. **Vorhandenes vor Neuem.** Mindestens zwei Drittel der Arbeit gilt dem, was schon da ist. Neue Motive nur, wo ein Tal oder Hang sonst leer und beliebig wirkt, höchstens acht.
5. **Selbst kritisch sein:** nach dem ersten Durchgang die fünf schwächsten Stellen benennen und noch einmal verbessern. Dann erst der Bericht.

Die Sitzung arbeitet selbstständig bis zum Ende. Rückfragen nur, wenn es ohne Antwort nicht weitergeht.

## 5. Worauf achten

**Berge**
- Jeder benannte Berg ist ohne Namen erkennbar: Umriss, Höhe, Farbe, Schnee. Er gehört trotzdem zur Kette, kein Kegel auf der Fläche.
- Höhen, Abstände und Richtungen wechseln. Kein Kamm mit gleich langen, senkrechten Rippen nebeneinander („Kamm mit Zinken“, etwa am Aschengebirge).
- Ausläufer werden niedriger und verlieren sich. Kein Ende als runder Klotz, keine grünen Flecken ohne Berg darunter.

**Täler und Flüsse**
- Jeder Bachanfang im Gebirge: Steigt es nach hinten und zu beiden Seiten an? Sonst `grat` oder `kar` ergänzen, bis das Wasser aus einer Mulde kommt.
- Folgt das Tal dem Fluss bis ins Vorland, wird es dabei weiter? Münden Seitentäler schräg flussab?
- Durchbricht ein Fluss einen Kamm, wo keiner sein sollte, den Kamm versetzen, nicht den Fluss. Ist der Lauf selbst falsch, mit Punkten unter „Wünsche an das Gemeinsame“ notieren.
- Talböden sind nicht leer: Schwemmland, Geröllbänke, Auwald, Almen, ein Pfad am Ufer. Zurückhaltend, der Gegend gemäß.

**Motive**
- Kein Motiv bringt einen eigenen Berg, Sockel oder Hügel mit, wenn das Gelände ihn schon hat. Eigene Kegel, Wände und Schneekappen entfernen oder ins Gelände verlegen.
- Wasserfälle, Höhlen, Tore, Stollen und Treppen gehören an eine Stelle, an der der Hang dazu passt, mit Fuß, Schatten und Schutt. Ein Wasserfall hängt nicht frei am Hang, er fällt über eine Stufe und läuft in einen Bach.
- Größe prüfen: Mensch 1,8 bis 3 Daten-Pixel, Haus 3 bis 5. Vor den höheren Bergen wirkt manches jetzt zu groß.
- Umriss, Licht (von links oben) und Farbe wie der Hang daneben. In Papier, Farbe und Nacht ansehen.

## 6. Dateien

Wie in den eigenen Regeln: Gebirge nur `web/js/gebirge/<ordner>/` und `gebirge/<ordner>/`, Gegenden nur `web/js/areas/<bereich>/` und `nah/<bereich>/`. In Runde 2 dürfen die vier Gegenden auch `places.js` und ihre übrigen Zeichnungen ändern, soweit es um Einbettung und Schönheit geht.

Tabu bleiben: alles Gemeinsame (`relief_layer.js`, `hires_*.js`, `ranges.js`, `export_gebirge.py`, `pakete/`), Lage benannter Orte, Wege, Film (`film_*.js`, `armies.js`, `routes_follow.js`, Zeitleiste), fremde Ordner, `.mapcache`, `CHANGELOG.md`. Was dort fehlt, kommt mit Ort, Zoom und Vorschlag unter „Wünsche an das Gemeinsame“ ins Protokoll. Liegt ein Problem im Ordner einer Nachbarsitzung, ebenfalls dort notieren, nicht selbst ändern.

Commit-Nachricht: `Runde 2 <Name>: <was>`, am Ende ein Block ohne Leerzeile: `Modell: <Modell> (<Werkzeug>)` und, falls verlangt, `Co-Authored-By`. **Nicht pushen, nicht mergen, keine PRs.** `.DS_Store` nicht committen.

## 7. Prüfen und berichten

- `../.venv/bin/python tools/pakete.py pruefen <name>`: 0 Probleme.
- Schaukasten des eigenen Gebiets: „Fehler: 0“ nach „Sichtbarkeit auf der Karte: geprüft“.
- `../.venv/bin/python tools/pruefen.py` einmal am Ende. Fällt nur der Zeittest unter Last durch, das so notieren.
- Elf Sitzungen laufen gleichzeitig: ein Browser-Tab, keine Dauerschleifen, Messungen unter einer Minute, kein `tests/leistung.py` einzeln. Den eigenen Kartenserver am Ende beenden, fremde laufen lassen.
- Grenzen: höchstens 1500 Objekte mehr je Sitzung (`appState.hiresStats.objects`, Ausgang rund 85 300).

Bericht an den Nutzer auf Deutsch, kurz: was an Bergen, Tälern und Flüssen anders ist, was besser eingebettet wurde, die fünf besten Stellen mit Koordinaten und Zoom, was offen oder nicht geprüft ist.
