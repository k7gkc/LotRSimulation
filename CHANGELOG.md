# Changelog

Hier steht, **was** sich am Projekt geändert hat, **warum**, **wer** es gebaut hat (Mensch, Modell und Werkzeug) und **was der Nutzer wollte**. So lässt sich später nachvollziehen, welches Modell welchen Teil geliefert hat.

Am Projekt arbeiten mehrere Werkzeuge:

| Werkzeug | Modelle | Rolle bisher |
|---|---|---|
| Claude Code | Claude Opus | Review, Bewertung, Aufträge, kleinere Fixes, README, ab v2.3.0 auch Ausbau der Web-Karte |
| Antigravity | Gemini „Neon“ (Orchestrator), Gemini „Helium“ (Executor), Claude Sonnet (Ausweichmodell bei Limit) | Umsetzung der Karte |
| Grok Build | Grok 4.7 | Analyse der Karte |

Die Regeln für Modelle stehen in [AGENTS.md](AGENTS.md).

---

## Versionierung

Die Versionsnummer hat die Form `vHAUPT.NEBEN.FIX`.

- **HAUPT** steigt bei einem neuen Fundament, zum Beispiel einer eigenen Karte statt Wikimedia oder einer Web-Karte statt Pygame.
- **NEBEN** steigt bei einer neuen Funktion oder einem größeren Ausbau.
- **FIX** steigt bei einer Korrektur ohne neue Funktion.

Jeder Eintrag hat diese Felder. Ein Feld, das nicht zutrifft, wird weggelassen.

```markdown
## vX.Y.Z (JJJJ-MM-TT) Kurztitel

- **Gebaut von:** Modell (Werkzeug), bei Review auch „Review: Modell“
- **Wunsch des Nutzers:** was gewünscht war, kurz in eigenen Worten
- **Warum:** Problem oder Anlass
- **Änderung:** was konkret geändert wurde, mit Dateien
- **Entfernt oder reduziert:** was wegfiel
- **Geprüft:** wie geprüft wurde und mit welchem Ergebnis, auch Fehlschläge
- **Offen:** bekannte Schwächen, nächste Schritte
- **Commits:** Kurz-Hashes, bei PRs die PR-Nummer
```

Einträge, die vor dem 21.12.2026 entstanden, sind aus Git-Historie, PR-Beschreibungen und Review-Notizen **nachgetragen**. Bei ihnen ist die Zuordnung zum Modell nach bestem Wissen gemacht.

---

## v3.56.2 (2026-12-30) iPhone: verfolgte Gruppe gut sichtbar, kein leeres Bild beim Wechsel der Auflösung

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Noch einmal prüfen, ob Filmszenen und Figuren zusammenpassen.
- **Warum:** Orte und Gruppen stimmten. Auf dem iPhone waren die Zeichen seit v3.56.1 im Film aber so klein, dass man die gezeigte Gruppe kaum fand. In zwei von 130 Aufnahmen fehlte das Land: Senkt die Karte ihre Auflösung, leert das die Leinwand bis zum nächsten Bild.
- **Änderung:**
  - Zeichen, nur iPhone (`map_groups.js`, `routes_follow.js`): Die Gruppe, der die Kamera folgt, ist anderthalbmal so groß wie die anderen.
  - Auflösung, nur iPhone (`map_engine.js`): Nach dem Wechsel wird sofort neu gezeichnet. Höchstens zwei Stufen, erst nach zwei langsamen Messungen hintereinander, nicht mehr gröber als 1,4 Bildpunkte je Punkt.
- **Entfernt oder reduziert:** die dritte, gröbste Stufe.
- **Geprüft:** Im WebKit-Kern auf dem Mac alle 130 Filmszenen im iPhone-Format aufgenommen: überall die richtige Gruppe im Bild, kein leeres Land. 24 Szenen aus der Nähe mit 3D-Figuren angesehen, im großen und im iPhone-Format. Alle sieben Prüfungen (`tools/pruefen.py`).
- **Offen:** auf einem echten iPhone noch nicht geprüft. Das leere Land ließ sich nicht gezielt nachstellen, nur der kurze leere Moment beim Wechsel. Nach der Änderung trat es nicht mehr auf.

## v3.56.1 (2026-12-30) iPhone: feste Bedienung, kleinere Heere und Figuren, flüssigerer Film

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Nach dem Test von v3.56.0 auf dem iPhone: etwas ruckelig, einmal noch abgestürzt. Heere und Figuren sind im Vergleich zu Karte und Bergen viel zu groß. Die Bedienung lässt sich mitzoomen, sie soll fest sein.
- **Warum:** Safari beachtet das Zoomverbot im Seitenkopf nicht. Heere und Figuren hatten auf dem kleinen Bildschirm fast dieselbe Größe wie auf dem Mac. Im Film wurden die Effekte je Bild doppelt gezeichnet und alle Weglinien über 30-mal je Sekunde neu zerlegt.
- **Änderung:**
  - Bedienung (`hud.css`, `device.js`): Zwei Finger und Doppeltipp zoomen nur noch die Karte (iPhone und iPad).
  - Größen, nur iPhone (`armies.js`, `company_layer.js`, `map_groups.js`): Krieger und Reisende auf 58 Prozent, die Zeichen um ein Drittel kleiner. Der Abstand der Krieger bleibt, es werden nicht mehr.
  - Film, alle Geräte (`overlay_fx.js`, `routes_follow.js`): Effekte einmal je Bild. Weglinien elfmal je Sekunde, auf dem iPhone fünfmal, die Zeichen laufen weiter in jedem Bild.
  - Auflösung, nur iPhone (`map_engine.js`): Kommt das Gerät nicht nach, wird die Karte in höchstens drei Stufen etwas gröber gezeichnet.
  - Kartendaten, nur iPhone (`map_styles.js`): Linien auf einen Bildpunkt genau, schmalerer Rand je Kachel.
- **Entfernt oder reduziert:** auf dem iPhone die genannten Größen und Feinheiten.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` (0 Fehler), `film_szenen.py` (130 Szenen, 0 Fehler), Leistung (Schieben 6,90 ms, Zoomen 10,34 ms), 48 Klicks ohne Fehler. Im WebKit-Kern auf dem Mac: Größen an zehn Ansichten im iPhone-Format verglichen, Zoomsperre mit nachgestellten Ereignissen, Auflösungsstufen mit künstlicher Bremse. Film im großen Format 23 statt 35 ms je Bild. Speicherspitze im iPhone-Format beim Rundflug samt Film 1,6 statt 1,95 GB.
- **Offen:** Der Nutzer hat den Stand auf seinem iPhone ausprobiert, er läuft besser als v3.56.0. Ein längerer Lauf ohne Absturz ist nicht eigens geprüft.

## v3.56.0 (2026-12-30) Weniger Speicher, eigene Stufe für das iPhone, weiter an derselben Stelle

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auf dem iPhone bricht die Karte zum Teil ab, dort soll die Last sinken. Details dürfen auf dem iPhone gröber sein, aber nur, wenn Aufräumen allein nicht reicht.
- **Warum:** Safari beendet auf dem iPhone Seiten, die zu viel Speicher belegen. Im iPhone-Format brauchte die Karte beim Start bis zu 3,4 GB und beim Rundflug noch mehr. Ein großer Teil waren Kopien und Abfall.
- **Änderung, alle Geräte (gleiches Bild):**
  - Gelände (`relief_worker.js`, `relief_layer.js`, `swell.js`): `hires_worker.js` bekommt nur den Auszug, den er braucht, statt der ganzen Datei. Alle Kacheln liegen auf einem Blatt statt in einzelnen Lagen: Apples Grafikkarte rundet Lagen von 264 Punkten auf 512 auf.
  - Bachanfänge (`hires_springs.js`): 480 Objekte statt 75.815. Koordinaten mit fünf Nachkommastellen, jede Wasserquelle wird nur noch einmal je Meldung geladen.
  - Körper (neu `solid_worker.js`, `solid_layer.js`): gebaut in einem Hintergrund-Prozess, der danach endet. Farben und Schattenlisten entstehen nicht mehr in jedem Bild neu.
  - Zeichnung und Bodenwellen werden im Hauptspeicher frei, sobald sie auf der Grafikkarte liegen.
- **Änderung, nur iPhone (neu `device.js`):** höchstens zwei Bildpunkte je Punkt statt drei, Gelände in halber Auflösung, kleinere Schattenbilder, weniger Vorrat an Kacheln und Bauten, kleine Pflanzen erst ab 6x, ein Prozess für die Kartendaten statt drei.
- **Änderung, iPhone und iPad (neu `keep_place.js`):** Lädt Safari die Seite von allein neu, geht es mit Ausschnitt, Filmminute, Stil und Film-Modus weiter. Wer selbst neu lädt, beginnt von vorn.
- **Entfernt oder reduziert:** auf dem iPhone die genannten Feinheiten, sonst nichts.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` (0 Fehler), `film_szenen.py` (130 Szenen, 0 Fehler), Leistung (Schieben 6,76 ms, Zoomen 10,14 ms). Im WebKit-Kern auf dem Mac: 139 Körper ohne Befund, Klicks ohne Fehler, acht Ansichten vor und nach der Änderung verglichen (höchstens 0,3 Prozent der Bildpunkte sichtbar anders, vor allem bewegtes Wasser), alle drei Stile im iPhone-Format angesehen, Abbruch und Grafikverlust nachgestellt. Speicher der Seite mit nachgestellter Handy-Bereinigung: in Ruhe 2,0 auf 1,4 GB, Rundflug samt Film 3,0 auf 2,0 GB. Ohne die iPhone-Stufe blieb der Rundflug bei 3,0 GB.
- **Offen:** auf einem echten iPhone noch nicht geprüft, die Messung am Mac sagt nicht, ab wann Safari dort abbricht. Größter verbliebener Posten sind die Kartendaten (Wasser, Grenzen, Symbole) in MapLibre.

## v3.55.0 (2026-12-30) Film-Modus zeigt jede Szene, Heere als 3D-Einheiten, neue Orte in Norden, Osten und Süden

- **Gebaut von:** Claude Opus 5.6 (Claude Code), die Orte in drei eigenen Sitzungen desselben Modells
- **Wunsch des Nutzers:** Die fertigen Pakete der drei Sitzungen dazunehmen und ihre Mängel beheben. Bei Figuren und Heeren keine leeren Kreise mehr. Leuchtfeuer verbessern, Carn Dûm bei 1x kleiner. Heere, Figuren und 3D-Modelle flüssiger. Film und Szenen gezielt abgleichen, der Film-Modus soll ordentlich durchlaufen.
- **Warum:** Im Zeitraffer waren viele Szenen nach 0,1 bis 0,4 Sekunden vorbei, die Kamerafahrt dauert aber 1 bis 2 Sekunden. In Film 2 kam die Kamera deshalb an vielen Schauplätzen nie an. Die Heere waren flache Zeichen vor plastischem Gelände, und das ganze Land wurde auch bei stehender Kamera in jedem Bild neu gezeichnet.
- **Änderung:**
  - Film-Modus (`film_scenes.js`, `film_camera.js`, `timeline.js`): Im Zeitraffer wartet die Uhr, bis die Kamera da ist, und lässt jede Szene danach 0,9 bis 3 Sekunden stehen. Bei 120x und 240x kommen alle 130 Szenen ins Bild, bei 480x 123, im Show-Tempo 102. Die Trilogie dauert im Film-Modus damit 9,7 / 7,5 / 5,8 / 3,7 Minuten. In Echtzeit und ohne Film-Modus bleibt das Tempo wie bisher. Während Aragorn im Fluss treibt, zeigt die Kamera ihn und noch nicht das Schlachtfeld.
  - Heere (neu `solid_army.js`, `army_layer.js`): aus der Nähe stehen die Einheiten als Körper im Gelände. Weiche Ränder statt ausgestanzter Kreise, der Schlachtkreis und der Ring um das Ziel des Auges blenden beim Heranzoomen aus.
  - Leuchtfeuer (`flame.js`, `overlay_fx.js`, `solid_beacons.js`): Der ganze Holzstoß brennt, mit unruhiger Flamme, dunklem Rauch und Feuerschein.
  - Orte (neu `orte/funde_sued.js`, `funde_ost.js`, `funde_nord.js` und ihre Körper): Fundorte im Süden, in Mordor und im Osten sowie im Norden, darunter Cerin Amroth, Spiegelsee, Durinsturm, Adlerhorst, Gundabad und eine Zwergenhalle in den Orocarni.
  - Gelände (`export_gebirge.py`, `landschaft.py`): Kuppen und abgesenkte Rücken vor Toren, der Boden unter bestehenden Orten bleibt gleich hoch.
  - Tempo (`relief_layer.js`, `regions.js`): Bei stehender Kamera wird das Land aus einem gemerkten Bild übernommen, nur Wasser, Bauten, Heere und Figuren werden neu gezeichnet. In Bewegung prüft ein Vorlauf, was verdeckt ist.
  - README: 3D-Karte, Kamera und Hinweis auf veraltete Kartendaten.
  - Carn Dûm bei 1x kleiner, das Schwarze Schiff überragt Minas Tirith nicht mehr.
- **Entfernt oder reduziert:** die flachen Heereszeichen aus der Nähe, die Haltezeit von 4 Sekunden je Gruppe im Zeitraffer.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` (90 Orte, 56 Etappen, 0 Fehler), `film_szenen.py` (130 Szenen, 0 Fehler, neu mit dem Szenentakt aller vier Tempi), Leistung (Schieben 6,75 ms, Zoomen 10,10 ms). Im WebKit-Kern: alle 130 Szenen als Bild angesehen, Film-Modus abgespielt mit Zoomen, Sprüngen, Pause und Filmende. 139 Körper und 48 Klicks ohne Fehler. Zeichenzeit bei stehender Kamera von etwa 16 auf 2 ms, in Bewegung je nach Ort 10 bis 17 ms. Das gemerkte Bild gleicht dem neu gezeichneten an acht Orten in drei Stilen.
- **Offen:** nicht auf iPad oder iPhone geprüft. Verschieben über Gebirgen ist kaum schneller geworden. Einige kleine Körper sind aus einzelnen Richtungen verdeckt oder schmal.

## v3.54.0 (2026-12-30) Freie Kameraneigung, Reisende als 3D-Figuren, Helms Klamm als Talende, hügeliges Auenland

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Straße soll vorn an Helms Klamm vorbeiführen, die Klamm soll das Ende eines Tals sein. Orte und Ankunft der Figuren je Szene prüfen, bei Szenenwechseln heraus- und wieder hineinzoomen. Figuren aus der Nähe als 3D-Modelle. Die Kamera mit gedrückter rechter Maustaste auch neigen. Wege der Schwarzen Reiter und Gollums glätten. Die Mitte von Moria höher, der Weg dort als Hochebene. Hobbingen aus mehreren kleinen Hügeln, das Auenland flachhügeliger.
- **Warum:** Die Straße nach Edoras lief südlich durch die Klamm hindurch. Die Reiter waren den Hobbits voraus und machten einen Umweg über Isengart, Gollum sprang und wartete dann. Bei nahen Szenenwechseln glitt die Kamera nur zur Seite. Die Karte ließ sich drehen, aber nicht neigen.
- **Änderung:**
  - Kamera (`view_dir.js`, `map_engine.js`, `view_compass.js` und alle Zeichenebenen): Rechte Maustaste halten und ziehen dreht und neigt bis 55 Grad, auf dem Tablet zwei Finger gemeinsam nach oben oder unten. Berge, Orte, Wälder und Heere behalten ihre Höhe, der Boden wird flacher. N oder ein Klick auf den Kompass stellt den Blick von oben wieder her. Das geht auch, während die Kamera dem Film folgt.
  - Figuren (neu `solid_company.js`, `company_layer.js`): Ab etwa 7-facher Vergrößerung stehen die Reisenden als kleine Körper im Gelände statt als Zeichen, je nach Tag vier Hobbits, neun Gefährten oder drei Elbenboote auf dem Anduin. In Orten stehen sie davor, unter der Erde bleibt das Zeichen.
  - Szenenwechsel (`film_camera.js`, `routes_follow.js`, `film_scenes.js`): Die Kamera steigt bei jedem Wechsel des Schauplatzes auf und kommt am neuen wieder herunter. Beim Rat der Ents zeigt sie die Ents statt Isengart.
  - Wege (`wege.json`, `wege.py`, `film_times.js`, `armies.js`): Straße nördlich an Helms Klamm vorbei, eigener Zugang zur Klamm und nach Grimslade. Die Reiter folgen den Hobbits bis zur Furt, Gollum wandert gleichmäßig.
  - Gelände (`export_gebirge.py`, neue Art `hub`): Helms Klamm hinten geschlossen, Massiv über Moria höher, Hochebene unter dem Caradhras, sanfte Wellen im Auenland.
  - Hobbingen (`solid_hobbiton.js`): zehn kleine Hügel mit elf Höhlen, die Fronten sitzen im Hang.
- **Entfernt oder reduziert:** der gezeichnete Weg zur Hornburg, die Felder am Körper von Hobbingen. Aus der Nähe die flachen Zeichen der Reisenden.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` (90 Orte, 56 Etappen, 0 Fehler), `film_szenen.py` (130 Szenen, 0 Fehler), Leistung (Schieben 8,04 ms, Zoomen 10,54 ms). Im WebKit-Kern: Kamerafahrt durch die Szenenwechsel, Neigen und Drehen mit nachgestellter Maus im Stand und im laufenden Film, Drehtempo gleich wie v3.48.0, Ansichten geneigt in Farbe und Figuren in allen drei Stilen, Körperprüfung und Klicks ohne Fehler. 65 Orte mit einer zweiten Mittelerde-Karte verglichen.
- **Offen:** Neigen mit zwei Fingern und die Figuren sind nicht auf iPad oder iPhone geprüft. Die Sarnfurt liegt weiter westlich als auf der Vergleichskarte, weil der Baranduin in den Kartendaten dort verläuft. Auf schmalen Flussstücken ragen die Elbenboote etwas über das Ufer.

---
## v3.53.0 (2026-12-30) Grimslade und 21 kleine Orte als Körper, Heere kleiner und auf dem Gelände

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Offene Punkte nachbessern, Grimslade und weitere kleine Orte rund um die großen in 3D bauen. Heere und ihre Wege mit der 3D-Karte und den Filmszenen abgleichen, im Nahzoom kleiner darstellen.
- **Warum:** Die Soldaten standen flach auf der Karte und liefen über Berge hinweg, die inzwischen Höhe haben. Nah herangezoomt waren sie größer als die Häuser. Viele kleine Orte waren noch Zeichnungen und drehten sich mit der Kamera.
- **Änderung:**
  - Orte (neu `solid_weiler.js`, `orte/weiler.js`, dazu `orte/rohan.js`): Grimslade, Eorls Hügel, Fohlenkoppel unter Edoras, Schneemähnes Hügel (ab Tag 176), Hufschmied von Aldburg, Hof am Pelennor (bis Tag 172), König am Scheideweg, Tom Bombadils Haus, Bockenburger Fähre, Verlassenes Wirtshaus, Rhosgobel, Edhellond, Lond Daer, Gilraens Haus, Weiler der Dunländer, Halle des Vidugavia, Pfahlhütten der Fischer, Torfhütte im Mückenwasser, Winterhof der Dúnedain, Pestdorf und Fluthof in Cardolan, Hütte an der Alten Furt.
  - Heere (`armies.js`, neu `army_ground.js`): Die Soldaten stehen auf dem Gelände, Berge davor verdecken sie. Im Nahzoom sind sie kleiner und stehen dichter. Lager meiden Steilhänge und lassen Höfe frei.
  - Wege (`film_times.js`, `armies.js`): Uruk-hai, Éomer, Gandalf, die drei Jäger und die Heere aus Gorgoroth und Udûn ziehen durch Täler statt über Berge. Die Tage an den Haltepunkten sind gleich geblieben.
  - Wegelinien und Gruppenzeichen (`routes_follow.js`, `map_groups.js`) heben sich mit den Hügeln, auch bei gedrehter Karte.
  - Bäche (`field_water.js`): flache Stellen sind Stromschnellen statt kantiger Fälle. Der Abfluss bei Henneth Annûn läuft schmal aus, der Rand um den Hügel von Tarnost ist weg (`solid_henneth.js`, `solid_layer.js`).
  - Gelände (`gebirge/rand/gebirge.js`): ebener Boden unter Grimslade, Eorls Hügel und dem Hof am Pelennor.
- **Entfernt oder reduziert:** die gezeichneten Fassungen dieser Orte in der räumlichen Ansicht.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` (90 Orte, 0 Fehler), `film_szenen.py` (130 Szenen, 0 Fehler), Leistung (Schieben 7,12 ms, Zoomen 10,60 ms). Körperprüfung im WebKit-Kern für 81 Orte: anfangs waren vier Reichweiten zu klein, nach der Korrektur 0 Fehler. 39 Klicks. Die neuen Orte in Farbe, eine Auswahl gedreht und in Papier und Nacht. Heere an elf Stellen bei 1x bis 24x, Zeichnen kostet höchstens 2,6 ms je Bild. Drehen kostet 32 bis 38 ms je Bild.
- **Offen:** Am Tag 150 laufen die Uruk-hai über den Südrand des Fangorn, ohne von den Bäumen verdeckt zu werden. Der Weg der Besatzung von Udûn führt weiter über einen Sattel, ein flacheres Tal gibt es dort nicht. Nicht auf iPad oder iPhone geprüft.

---

## v3.52.0 (2026-12-30) Feinere Wege über alle Brücken, Dörfer des Auenlands und Aldburg als Körper, Wetterspitze, Fälle von Bruchtal

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die zuletzt gefundenen Punkte nachbessern. Die drei Wasserfälle bei Bruchtal sehen noch nicht gut aus, die Ruine auf der Wetterspitze ist kaum zu erkennen und ihr Hügel ist zu hoch. Wege wirken wie Autobahnen und hören vor Brücken auf. Im Auenland sind viele Gehöfte noch flach gezeichnet.
- **Warum:** Wege waren breiter als die Häuser daneben. Brücken standen nur an wenigen Stellen und waren anders breit und anders gefärbt als der Weg. Die Dörfer des Auenlands, der Grüne Drache, Bauer Maggots Hof, Krickloch und Aldburg waren noch Zeichnungen und drehten sich mit der Kamera.
- **Änderung:**
  - Wege (`hires_roads.js`, `map_styles.js`): schmaler, durchscheinender, mit Gras am Rand und feineren Spuren, auch in der Übersicht. Pfade sind nur noch ein dünner Tritt.
  - Brücken (`field_water.js`, `field_layer.js`, `solid_parts.js`): an jeder Stelle, an der ein Weg einen Bach oder Fluss kreuzt, liegt eine Brücke in der Breite und Farbe des Wegs, die Spuren laufen darüber weiter. Brandyweinbrücke und Letzte Brücke sind entsprechend schmaler.
  - Wetterspitze (`export_gebirge.py`, `solid_weathertop.js`): Hügel halb so hoch, Mauerring in vier Bögen, Torrest, ausgetretene Platten, heller Stein.
  - Bruchtal (`solid_rivendell.js`): die drei Fälle sind jetzt ein durchgehender, bewegter Schleier mit dünnen Seitenarmen und Gischt. Drei falsche Stufen im Fluss östlich davon sind weg.
  - Auenland (neu `solid_smials.js`, `orte/auenland.js`): 13 Dörfer, der Grüne Drache, Maggots Hof und Krickloch als Körper mit Höhlen im Hang, Scheunen, Feldern, Gärten und Hecken.
  - Aldburg (neu `solid_aldburg.js`, `orte/rohan.js`): Wall mit Palisade, Tor zur Straße, Halle, Ställe und Koppeln.
  - Klicks (`map_engine.js`, `hires_worker.js`): Bei Nachbarorten gilt der nächste. Seestadt lässt sich schon bei 1x anklicken, Amon Hen öffnet nicht mehr Rauros. Amon Lhaw hat einen Namen auf der Karte.
  - Tarnost (`orte/gondor.js`): Der dunkle Bodenschatten am Hügelfuß ist weg.
- **Entfernt oder reduziert:** die gezeichneten Fassungen dieser Orte in der räumlichen Ansicht.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` (90 Orte, 40 Brücken, 0 Fehler), `film_szenen.py` (130 Szenen, 0 Fehler), Leistung (Schieben 7,05 ms, Zoomen 10,63 ms). Körperprüfung im WebKit-Kern: anfangs war bei Michelbinge, Tuckbühl und Maggots Hof die Reichweite zu klein, nach der Korrektur 0 Fehler. 15 Klicks von 1x bis 10x treffen den richtigen Ort. Bilder in den drei Stilen, die neuen Orte in Auswahl auch gedreht. Drehen kostet 29 bis 40 ms je Bild.
- **Offen:** Unter hoher Last kann ein Klick kurz nach einem Kartensprung ins Leere gehen, bis die Karte geladen ist. Am Hügelfuß von Tarnost ist aus nächster Nähe noch eine hauchdünne Linie zu sehen. Kleine Bachfälle sind aus nächster Nähe kantig, bei Henneth Annûn sind Streifen im Wasser. Nicht auf iPad oder iPhone geprüft.

---

## v3.51.0 (2026-12-30) Naturorte, Ruinen und Küstenorte zusammengeführt, Amon Lhaw

- **Gebaut von:** Claude Opus 5.6 (Claude Code), drei Sitzungen mit demselben Modell: Naturorte (N4), Ruinen (N5), Küste und See (N7). Zusammengeführt, geprüft und Gelände angepasst in der Hauptsitzung.
- **Wunsch des Nutzers:** Orte sollen nicht aufgesetzt wirken, die fertigen Pakete in die Vorschau.
- **Warum:** Hügel endeten hart in der Wiese, einige Orte waren bei Nacht dunkel oder in der Übersicht kaum zu erkennen.
- **Änderung:**
  - Naturorte: Erech als flacher breiter Hügel mit schwarzem Stein, die Schattenschar vom 168. bis 170. Tag als Körper. Der Carrock ist größer und heller, mit Treppe. Neu ist Amon Lhaw, der Sitz des Hörens am Ostufer (`solid_erech.js`, `solid_carrock.js`, `solid_amonlhaw.js`, `orte/natur.js`).
  - Ruinen: Fornost mit waagerechten Steinlagen, Framsburg nachts heller, weiche Füße an Amon Hen, Annúminas und Ost-in-Edhil (`solid_ruinen.js`, `orte/ruinen.js`).
  - Küste und See: Seestadt ist bei 1x erkennbar (`far_marks.js`). Umbar hat nachts Licht in Häusern und am Hafen. Die Hügel von Tarnost und Dol Amroth laufen flach aus. Linhir, Calembel und Ethring haben ruhiges Wasser. `solid_lean.js` nimmt unsichtbare Dreiecke heraus.
  - Gelände am Rauros: flaches Ufer und sanfter Hang um Amon Lhaw, der Berg südöstlich davon ist niedriger (`gebirge/rand/gebirge.js`).
- **Geprüft:** rauchtest, befunde, daten, bilder, karte_fest (90 Orte, 0 Fehler), film_szenen (130 Szenen, 0 Fehler) und leistung (Schieben 7,1 ms, Zoomen 11,2 ms) bestanden. `koerper.html` für 33 Orte 0 Fehler. Drehen kostet 29 bis 39 ms je Bild, etwa wie vorher. Im Safari-Kern des Mac rund 40 Ausschnitte in Farbe, Papier und Nacht angesehen, einige gedreht. Fehlschlag unterwegs: Die erste Fassung des Hangs hinter Amon Lhaw ließ den Berg daneben auf 17 statt 10 wachsen, deshalb ist dort jetzt ein flacher Grund festgelegt.
- **Offen:** Auf echten iPads und iPhones nicht geprüft. Amon Lhaw hat noch keinen Namen auf der Karte, ein Klick auf Amon Hen öffnet den Rauros, und bei 1x bis 2x öffnet ein Klick auf Seestadt das Gebiet statt des Ortes. Dol Amroths Hügel ist im Papierstil etwas grünlicher als der Boden, Tarnost zeigt bei 45° und 135° eine schwache Kante. Henneth Annûn hat noch Streifen im Wasser.

## v3.50.0 (2026-12-30) Brücken und Wasserfälle als Körper, Pfade der Toten mit Ausgang, ruhigere Übersicht

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Brücken und Wasserfälle sollen sich beim Drehen der Kamera nicht mitdrehen. Dunharg, Edoras, Erech und das Tal südwestlich davon ganz in 3D, ohne Mischung mit Zeichnungen. Ein- und Ausgang der Pfade der Toten sollen Sinn ergeben. Bei 1x ist der Schicksalsberg zu groß, das flache Land zu flach, die Hügel wirken aufgesetzt, und es fehlen Einzelheiten.
- **Warum:** Brücken, Fälle, Quellen und Mühlen waren noch gezeichnete Bilder. Der Weg der Pfade der Toten lief als Linie über den Bergkamm, und auf der Südseite gab es keinen Ausgang. In der Übersicht war das Land zwischen den Gebirgen kaum schattiert, die Hügel dagegen voll.
- **Änderung:**
  - `web/js/field_water.js` (neu): Brücken, Wasserfälle und Mühlen als Körper. Brücken rasten auf der Kreuzung von Weg und Wasser ein, Fälle stehen an den steilsten Stellen eines Bachs. Eingebunden in `field_models.js`, `field_sites.js`, `field_layer.js`, `hires_worker.js` und `hires_flow.js`.
  - `web/js/solid_quellen.js` und `web/js/orte/quellen.js` (neu): Felsspalt als Ausgang der Pfade der Toten über Erech und Höhle der Morthondquelle mit Fall und Bach.
  - `web/js/solid_sites.js`: Der Weg endet am Dunklen Tor und beginnt erst am Ausgang wieder. Ein Steg führt dort über den Bach.
  - Dunharg: Klippe im Norden und Westen der Hochfläche, runde und eckige Zelte, die Púkel-Männer nur noch als Körper. An steilen Klippen wächst keine Wiese mehr (`relief_layer.js`).
  - Übersicht: Das Land zwischen den Gebirgen ist schon bei 1x schattiert (`swell_layer.js`), Hügel sind dort weicher (`relief_layer.js`). Schicksalsberg, Barad-dûr und Bruchtal sind kleiner, zwölf weitere Gegenden zeigen ein eigenes Bild (`far_marks.js`).
- **Entfernt oder reduziert:** die gezeichneten Brücken, Mühlen, Wasserfälle und Quellen, sobald das Höhenmodell geladen ist.
- **Geprüft:** rauchtest, befunde, daten, bilder, karte_fest (90 Orte, 0 Fehler), film_szenen (130 Szenen, 0 Fehler) und leistung (Schieben 7,0 ms, Zoomen 10,7 ms) bestanden. Drehen kostet 28 bis 37 ms je Bild, wie vorher. Im Safari-Kern des Mac angesehen: rund 40 Ausschnitte, viele gedreht, Übersicht, Dunharg, Erech und Quelle auch in Papier und Nacht. Fehlschlag unterwegs: Der Steg lag von Osten gesehen neben dem Weg, deshalb ist der Talgrund vor dem Ausgang jetzt eben.
- **Offen:** Auf echten iPads und iPhones nicht geprüft. Aldburg neben Dunharg ist noch eine flache Zeichnung. Kleine Fälle an flachen Bächen wirken aus der Nähe noch blockig. Erech bekommt seinen neuen Hügel mit v3.51.0. Das neue Gelände muss mit `export_gebirge.py` neu berechnet werden.

## v3.49.0 (2026-12-30) Vorgebirge, bewegtere Ebenen, geschlossene Gebirgsketten

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Gebirge sollen besser zusammenhängen, offen waren die Pfade der Toten und der Berg Gundabad. Vor den Ketten soll ein Vorgebirge in 3D liegen. Die Ebenen wirkten zu flach, die Elemente wie aufgesetzt.
- **Warum:** Berge endeten hart an der Ebene, und Hügel hatten kaum Höhe und kaum Schatten.
- **Änderung:**
  - Ketten: Ein Grat schließt das Tal der Pfade der Toten vor Erech, das Dunkle Tor liegt jetzt am Talende. Gundabad hängt an den Grauen Bergen. Das Weiße Gebirge reicht nach Westen bis Richtung Andrast (`gebirge.js` in `norden` und `weisse_berge`, neue Art `tunnel`).
  - Vorgebirge: Hügelgruppen und Täler vermitteln zwischen Fels und Ebene, auch in der offenen Ebene stehen Gruppen niedriger Hügel. Wasser, Straßen und Reisewege bleiben frei, die Talränder sind unregelmäßig (`vorland`, `huegelzuege` in `export_gebirge.py`).
  - Boden unter den 3D-Orten wird gemerkt (`export_gebirge.py orte`) und bleibt bei Umbauten des Geländes stehen.
  - Zeichnung: Hügel und Ebenen haben klarere Licht- und Schattenseiten, der Fuß der Berge nimmt die Farbe der Gegend an (`relief_layer.js`, `swell_layer.js`).
  - Senkrechte Streifen an Hängen über Bächen sind weg.
- **Geprüft:** rauchtest, befunde, daten, bilder, karte_fest, film_szenen (130 Szenen, 0 Fehler) und leistung bestanden. Zeichnungen und 3D-Orte laden ohne Fehler. Boden unter den Orten gegen v3.48.0 verglichen, danach den Bereich um das Dunkle Tor bewusst geändert. Im Safari-Kern des Mac angesehen: rund 35 Ausschnitte, einige gedreht, einige in Papier und Nacht. Drehen kostet 30 bis 38 ms je Bild, vorher 26 bis 35. Nicht geprüft: echtes iPad und iPhone.
- **Offen:** Eine glatte graue Felsfläche am Südfuß der Grauen Berge. `gebirge.bin` wächst auf 101 MB. Sie und `ortsboden.npz` entstehen aus den Kartendaten und gehören nicht ins Repo.

## v3.48.0 (2026-12-30) Film-Abgleich mit der Karte zusammengeführt, Routen nachgezogen

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Der Film-Abgleich entstand in einer eigenen Sitzung mit demselben Modell, seine sieben Einträge stehen weiter unten als „Film-Abgleich v3.3.0“ bis „v3.7.0“.
- **Wunsch des Nutzers:** Routen und Szenen sollen zu Film und Karte passen.
- **Warum:** Beide Zweige gingen von v3.2.0 aus. Acht Szenen passten in der Karte noch nicht zu den Routen.
- **Änderung:**
  - Zusammengeführt: Filmuhr, Szenen-Stopper, Filmkamera, belegte Kapitelzeiten, neue Krieger und Rückzüge, schlankeres HUD. Die Heere drehen sich weiter mit der Karte (`armies.js`), Zoomknöpfe bleiben schmal und ohne Anzeige in der Mitte (`hud.css`, `index.html`, `hud.js`).
  - Westtor von Moria: Die Gefährten gehen zwischen Fels und See zum Tor statt durch das Wasser.
  - Amon Hen: Jäger, Pippin und Uruk-hai gehen nördlich am Berg vorbei. Kleine Umwege um Hügel in der Ostemnet, am Saum von Fangorn und am Ausgang des Tals von Isengart.
  - Éomer und Merry ziehen mit dem Westheer zum Schwarzen Tor, nach Cormallen und zur Krönung (`film_times.js`). Merry blieb vorher in Minas Tirith, im Film reitet er mit.
  - Telefon: Zoom und Kompass flacher und direkt übereinander, der Maßstab steht darüber.
  - Ortsnamen decken Zeichen der Reisenden nicht mehr zu (`overlay_fx.js`). Am Amon Hen lag Frodos Zeichen unter dem Namen Argonath.
- **Entfernt:** Die große Zoomleiste des Film-Abgleichs für das iPad, weil die schmalen Knöpfe gewünscht sind.
- **Geprüft:** film_szenen: 130 Szenen, 0 Abweichungen. rauchtest, befunde, daten, bilder, karte_fest und leistung bestanden. Wege gegen Gelände und Wasser gerechnet: Uruk-hai und Jäger steigen nicht mehr über den Berg, Merry und Éomer bleiben höchstens 2 Einheiten neben Aragorn. Im Safari-Kern des Mac angesehen: Moria, Amon Hen, Marsch und Schlacht am Schwarzen Tor (auch gedreht), Cormallen, Pelennor, Helms Klamm, Telefon hochkant und quer, Film-Modus kurz in der Wiedergabe. Nicht geprüft: echtes iPad und iPhone, ein ganzer Film am Stück.
- **Offen:** Baumbart trägt Merry und Pippin weiter über einen niedrigen Hügel am Fuß des Methedras, der Schauplatz der Szenen liegt dort. Gandalf der Graue und Haldirs Elben haben keine eigenen Wege.

## v3.47.0 (2026-12-30) Orte wachsen aus dem Gelände, dichte alte Wälder, Leuchtfeuer und Dunharg als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Die Nacharbeit an Festungen, Furten und Bergorten (Pakete N1 bis N3) kommt aus drei weiteren Sitzungen mit Claude Opus 5.6.
- **Wunsch des Nutzers:** Helms Klamm, Dunharg, Bruchtal mit seinem Weg und Caras Galadhon besser einbinden, Leuchtfeuer verbessern, Fangorn dichter bewalden, die Hügel um den Erebor in die Landschaft holen, das Springen der Grasbüschel beim Drehen beheben. Dazu prüfen, ob Orte und Routen zusammenpassen.
- **Warum:** Fels war bisher teils Körper, teils Gelände. Beides passte an den Rändern nicht zusammen. Ab jetzt gilt: Fels gehört zum Gelände, nur Gebautes ist ein Körper.
- **Änderung:**
  - Gelände: vier neue Formen `fuss`, `grund`, `fels` und `rampe` (`tools/web_export/export_gebirge.py`, erklärt in `web/js/gebirge/README.md`).
  - Erebor: Rücken laufen in die Ebene aus und tragen deren Boden (`gebirge/rand/gebirge.js`, `relief_layer.js`).
  - Helms Klamm: Die Schlucht ist Gelände, die Hornburg steht darin frei (`gebirge/weisse_berge/gebirge.js`, `solid_helmsdeep.js`).
  - Dunharg: Felsstufe mit Stiegenweg, Púkel-Männern, Heerlager und Steinreihen (`solid_dunharrow.js`, `orte/rohan.js`).
  - Bruchtal: beide Talflanken im Gelände, die Straße endet an der Furt, danach führt ein Pfad den Rücken hinauf, davor lichter Wald (`solid_rivendell.js`, `solid_sites.js`, `gebirge/nebelgebirge/gebirge.js`).
  - Leuchtfeuer: sieben Körper mit Plattform, Holzstoß, Stufen und Wachhütte (`solid_beacons.js`).
  - Wald: Fangorn und das Naith von Lórien sind geschlossen bewaldet, die Bäche bleiben frei. Neu sind knorrige Riesen und Unterholz (`field_sites.js`, `field_models.js`).
  - Boden: Gras, Kiesel und Schraffur liegen fest auf der Karte, nur der Halm dreht sich mit dem Blick (`ground_layer.js`).
  - Positionen: 16 Fundstücke liegen jetzt an ihrem Ort (`find_spots.js`), die Namen von Sarn-Furt und Annúminas stehen bei ihren Bauten.
  - Pakete N1 bis N3: Nacharbeit an Festungen, Furten und Bergorten.
- **Entfernt oder reduziert:** Felskörper von Helms Klamm, der Kranz kleiner Kegel um den Erebor, die gezeichneten Leuchtfeuer in der Nähe. Aus N3 wurde das Moria-Osttor nicht übernommen, die bisherige Fassung ist von vorn besser zu erkennen.
- **Geprüft:** Alle geänderten Orte im Safari-Kern des Mac (WebKit) in Farbe aus mehreren Richtungen und Stufen, eine Auswahl in Papier und Nacht, die Leuchtfeuer auch brennend zur Filmzeit. Lage aller 90 Orte, der Körper, Schlachtpunkte und 47 Fundstücke gegen Höhe, Wasser und Wege verglichen. Datenprüfung der 15 Orte, der 16 Gebiete und der 637 Entdeckungen ohne Fehler. Drehen in Fangorn, Lórien und Dunharg so schnell wie in v3.46.0 (24 bis 33 ms je Bild, vorher 25 bis 30). `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `leistung` bestanden.
- **Offen:** Nicht auf einem echten iPad oder iPhone geprüft. Von Süden verdeckt ein Berg den unteren Teil des Stiegenwegs von Dunharg. Acht Szenen des Films weichen noch von den Routen ab, die Korrektur liegt im Zweig für den Film-Abgleich.

## v3.46.1 (2026-12-30) Namen, Größen und Ränder nachgebessert

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die sechs Punkte der Prioritätenliste beheben, die alle Orte betreffen (H1 bis H4, H6, H7).
- **Warum:** Beim Durchsehen der 67 Orte störten vor allem Dinge neben den Körpern: fehlende Namen, zu große Zeichnungen, helle Flecken, harte Ränder.
- **Änderung:**
  - Namen: Schlucht und Archet im Breeland haben jetzt einen (`more_names.js`, `hires_worker.js`, `hires_labels.js`, `overlay_fx.js`). Ein eigener Schlüssel trennt diese Schlucht von der im Auenland. Der Name von Tharbad steht näher am Ort und bleibt bei 20x im Bild, die Mückenwassermoore haben einen festen Platz.
  - Größen: Gezeichnete Häuser, Bäume und Karren im Auenland, Wasserau, die Trollhöhle und die Ruine östlich von Cair Andros sind kleiner (`areas/sizes.js`, `areas/eriador/nah_orte.js`, `field_sites.js`).
  - Kiesbänke an Bruinen und Weißquell: kleiner, dunkler und nah am Ufer (`areas/eriador/nah_tal.js`).
  - Helms Damm in der Farbe der Wiese, mit weichem Fuß (`solid_layer.js`).
  - Hügelgräber: kleiner, in dürrem Grasgrün, laufen weich aus und rücken von Wegen ab (`field_sites.js`, `field_layer.js`).
  - Wasser: Strömungsstriche, die quer zum Lauf geraten, werden ausgeblendet, Bögen über flachen Stellen sind runder (`water_look.js`). Das gilt für alle Flüsse.
  - Cormallen: Das Lager steht südlich des Heereszeichens statt darunter, die Zelte sind hell statt braun (`orte/natur.js`, `solid_cormallen.js`).
- **Geprüft:** Betroffene Stellen im Safari-Kern des Mac (WebKit) vorher und nachher in Farbe, eine Auswahl in Papier und Nacht, Cormallen an Tag 192 und 195 aus drei Richtungen. Datenprüfung der 15 neuen Orte und der 16 Gebiete sowie Sichtprüfung der 637 Entdeckungen ohne Fehler. `rauchtest`, `befunde`, `daten`, `bilder` und `karte_fest` bestanden. `tests/leistung.py` (misst nur die Pygame-Version) dreimal nicht bestanden, während drei andere Sitzungen den Rechner auslasteten. Die unveränderte Hauptkarte schwankte zur selben Zeit ebenso und fiel in einem von zwei Läufen durch. Geändert sind nur Dateien unter `web/js`.
- **Offen:** Leistungsmessung auf ruhigem Rechner wiederholen. Nicht auf einem echten iPad oder iPhone geprüft. Im breiten Anduin nördlich von Osgiliath laufen einzelne Striche noch spitz zusammen. Der Carrock selbst folgt mit der Nacharbeit der Naturorte. Seestadt trägt ihren Namen ab etwa 2x, bei 1x ist neben Thal kein Platz.

## v3.46.0 (2026-12-29) 15 Orte und 16 kleine Ruinen, Türme und Gräber als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code) in drei Sitzungen. Review, Einbau und Größen: Claude Opus 5.6
- **Wunsch des Nutzers:** Die Pakete 3B, 3C und 3D der Prioritätenliste bauen und in die Vorschau übernehmen.
- **Warum:** Diese Orte lagen noch als Zeichnung flach neben den echten Körpern, die Bögen und Türme in Eregion und Lindon waren dabei oft größer als die Orte.
- **Änderung:**
  - Südgondor (`solid_umbar.js`, `solid_linhir.js`, `solid_calembel.js`, `solid_ethring.js`, `solid_tarnost.js`, Bausteine in `solid_southparts.js`): Umbar mit Hafenbecken und schwarzen Schiffen, Linhir, Calembel, Ethring, Tarnost.
  - Elbenhäfen (`solid_forlond.js`, `solid_harlondlindon.js`, `solid_elostirion.js`, Bausteine in `solid_lindon.js`): Forlond, Harlond in Lindon, die Türme von Elostirion.
  - Kleine Bauten der Landschaft (`field_relics.js`, `field_sites.js`, `field_models.js`): 16 Modelle für Elbentürme, Ruinen aus Eregion und Arnor, die Türme Angmars und Grabhügel.
  - Naturorte (`solid_beorn.js`, `solid_carrock.js`, `solid_henneth.js`, `solid_entmoot.js`, `solid_stonetrolls.js`, `solid_cormallen.js`, `solid_tumladen.js`, Bausteine in `solid_nature.js`): Beorns Haus, Carrock, Henneth Annûn, Entthing, Steintrolle, Cormallen, Tumladen.
- **Beim Einbau geändert:** Umbar steht auf 80 %, es war doppelt so breit wie Minas Tirith. Türme und Ruinen der Landschaft sind um 30 % kleiner, damit sie neben Forlond und Ost-in-Edhil nicht die Orte überragen.
- **Entfernt oder reduziert:** Die Zeichnung der Stufen am Carrock, der Körper ersetzt sie.
- **Geprüft:** Alle Orte und die Ruinenfelder im Safari-Kern des Mac (WebKit), in Farbe von Süden, in Nacht von Norden, in Papier von Osten oder Westen, die geänderten Größen danach noch einmal in Farbe. Datenprüfung der 15 Orte und der 16 Gebiete sowie Sichtprüfung der 637 Entdeckungen ohne Fehler. Fünf Tests bestanden, `tests/leistung.py` 7.09 ms Schieben und 10.76 ms Zoomen (misst nur die Pygame-Version).
- **Offen:** Nicht auf einem echten iPad oder iPhone geprüft. In Umbar bleiben nachts die Häuser dunkel. Grabhügel haben harte Ränder. Der Carrock ist klein und schlecht zu erkennen, südlich davon ist das Flussbett zerstückelt. In Cormallen verdeckt das Heereszeichen das Lager. Zwischen Cair Andros und dem Schattengebirge steht eine einzelne Ruine, die noch groß wirkt.

## v3.45.0 (2026-12-29) Entdeckungen im Maß der Orte

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Prioritätenliste abarbeiten, hier Punkt 2A: Funde, die größer sind als Städte, sollen ins Maß der Karte.
- **Warum:** Minas Tirith ist etwa zehn Daten-Pixel breit, eine Mûmakil-Gruppe war 58 breit. Neben den Körpern wirkten solche Zeichnungen wie aufgeklebt.
- **Änderung:** Eine gemeinsame Regel in `web/js/areas/sizes.js` verkleinert Großes umso stärker, je größer es ist. Leute, Tiere und Bauten werden ab 8 Daten-Pixeln kleiner, Landschaft und Berge ab 12, verteilte Kleinigkeiten wie Schafe und Hecken ab 5. Ort, Name, Text, Zeitfenster und Zoomstufe bleiben unverändert. `web/js/areas/index.js` wendet die Regel an, die Dateien der Pakete sind nicht geändert.
- **Ausgenommen:** Funde an Gewässern, zum Beispiel Rauros, Furten und Quellen. Ihr Maß kommt vom Fluss.
- **Geprüft:** Zehn Orte vorher und nachher bei 9x und 14x, zehn Funde bei 22x und zehn Landschaften von 1x bis 14x im Stil Farbe, die zehn Funde auch in Papier und Nacht, alles im Safari-Kern des Mac (WebKit). Fünf Tests bestanden, `tests/leistung.py` 7.66 ms Schieben und 10.52 ms Zoomen (misst nur die Pygame-Version). Datenprüfung aller 16 Gebiete und Sichtprüfung aller 638 Entdeckungen ohne Fehler.
- **Offen:** Nicht auf einem echten iPad oder iPhone geprüft. Einige namenlose Ruinen und Bögen sind keine Funde und bleiben noch zu groß, etwa in Eregion.

## v3.44.0 (2026-12-29) 16 Orte als Körper: Brücken und Furten, Berg und Totenpfad, Ruinen des Nordens

- **Gebaut von:** Claude Opus 5.6 (Claude Code) in drei Sitzungen. Review und Einbau: Claude Opus 5.6
- **Wunsch des Nutzers:** Die nächsten Pakete der Prioritätenliste bauen und in die Vorschau übernehmen.
- **Warum:** Brücken, Furten und Ruinen lagen als Zeichnung flach neben den echten Körpern.
- **Änderung:**
  - Brücken und Furten (`solid_fords.js`, `solid_tharbad.js`, `solid_eastroad.js`, `solid_isenfords.js`, `solid_smallfords.js`): Tharbad mit eingestürzter Brücke, Letzte Brücke, Bruinen-Furt, Alte Furt, Sarn-Furt, Furten des Isen, Poros-Furten.
  - Berg und Totenpfad (`solid_crag.js`, `solid_eastgate.js`, `solid_deadpaths.js`, `solid_erech.js`, `solid_goblintown.js`): Moria-Osttor, Pfade der Toten, Erech, Höhlen des Goblinkönigs.
  - Ruinen (`solid_ruinen.js`, `solid_fornost.js`, `solid_annuminas.js`, `solid_amonhen.js`, `solid_edhil.js`, `solid_framsburg.js`): Fornost, Annúminas, Amon Hen, Ost-in-Edhil, Framsburg.
  - Beim Einbau: Die Böschungen an Bruinen und Letzter Brücke laufen weich in den Boden aus, vorher waren sie grelle grüne Flecken.
- **Entfernt:** die Zeichnungen dieser Orte auf der Karte mit Gelände, dazu die gezeichnete Pforte „Baldors Gebeine“. Sie sah neben dem Dunklen Tor wie ein zweiter Eingang aus, die Entdeckung liegt jetzt am Tor.
- **Geprüft:** Alle Orte bei 23x und 9x in Farbe, von Norden bei Nacht und von Osten im Stil Papier. Sieben davon auch im Safari-Kern des Mac (WebKit). Fünf Tests bestanden, `tests/leistung.py` 6.76 ms Schieben und 10.08 ms Zoomen (misst nur die Pygame-Version). Alle 16 Prüfseiten, die Datenprüfung aller 16 Gebiete und die Sichtprüfung aller 638 Entdeckungen ohne Fehler.
- **Offen:** Nicht auf einem echten iPad oder iPhone geprüft. Moria-Osttor und Goblinhöhlen sind von Norden und Osten vom Berg verdeckt. Heere, die den Isen queren, sind neben den neuen Furten nicht angesehen. Die Schattenschar bei Erech zeigt noch ihren eigenen gezeichneten Hügel.

## v3.43.1 (2026-12-29) iPad: Wald, Höfe und Orte sind wieder zu sehen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auf dem iPad fehlen beim Zoomen der Wald, das Auenland und viele Elemente. Bei 1x steht Minas Tirith doppelt, und im Auenland ist fast nichts zu sehen.
- **Warum:** Der Hintergrundprozess, der die Landschaft zeichnet, hängte sehr lange Listen in einem einzigen Aufruf an. Chrome verträgt das, Safari bricht mit einem Stapelüberlauf ab. Danach blieben nur Karte, Berge und die alten Ersatzsymbole, daher auch das zweite Minas Tirith. Alle früheren Prüfungen liefen in Chrome.
- **Änderung:**
  - `hires_worker.js` hängt Listen Stück für Stück an (`append`).
  - Neu ist `hires_overview.js`: Wäldchen und Dörfer im Auenland zwischen 1x und 2.3x. Näher dran machen sie den echten Körpern Platz und beeinflussen deren Wald und Höfe nicht.
- **Geprüft:** Im Safari-Kern des Mac (WebKit, als Touch-Gerät mit 1180 × 820) trat der Fehler vorher auf und danach nicht mehr, angesehen bei 1x bis 10x im Stil Farbe. `tools/pruefen.py` 6 von 6 bestanden.
- **Offen:** Nicht auf einem echten iPad oder iPhone geprüft, Speicher und Bildrate dort sind unbekannt. Die Übersicht außerhalb des Auenlands ist unverändert.

## v3.43.0 (2026-12-29) Acht Orte in Gondor, am Erebor und in Mordor als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code) in drei Sitzungen. Review und Einbau: Claude Opus 5.6
- **Wunsch des Nutzers:** Die ganze Karte durchsehen, eine Prioritätenliste schreiben und die ersten Pakete bauen lassen.
- **Warum:** Dol Amroth, Pelargir und Seestadt lagen flach auf dem Wasser, Thal stand als gezeichnete Burg vor dem Haustor des Erebor, Carach Angren und Durthang als große Zeichnungen in Mordor.
- **Änderung:**
  - Gondor (`solid_gondorsea.js`, `solid_dolamroth.js`, `solid_pelargir.js`, `solid_cairandros.js`): Burg auf der Klippe mit Schwanenhafen, Hafenstadt beiderseits des Sirith, die Insel als Schiff mit Feste. Die Küstenstraße endet an Pelargirs Toren und läuft in der Stadt weiter.
  - Wilderland (`solid_dale.js`, `solid_laketown.js`): Thal als runde Steinstadt mit Weg und Brücke zum Haustor, Seestadt auf Pfählen mit Marktbecken und Steg. Thal steht etwas südlich seines Punkts, weil vor dem Tor kein Platz ist.
  - Dunkle Festungen (`solid_hang.js`, `solid_carachangren.js`, `solid_durthang.js`, `solid_carndum.js`): Sperrwall mit Graben und einer Brücke, alte Bergburg mit Anbauten der Orks, vereiste Ruine im Sattel.
  - Dol Amroths Wiesenhügel läuft weich aus. Neues Feld `floor: false` in `orte/index.js`: Der Körper wirft keinen Schatten auf den Boden unter sich.
  - Schaukasten (`bereich.html`): Die Sichtprüfung der Entdeckungen lief seit v3.39.1 nie zu Ende, ihr fehlten die Geländehöhen. Sie prüft jetzt wieder, und nur noch das eigene Gebiet.
  - Prüfseite (`koerper.html`): meldet einen fehlenden Farbton STONE, der die Karte anhalten würde.
- **Entfernt:** die acht Zeichnungen dieser Orte auf der Karte mit Gelände.
- **Geprüft:** Alle acht Orte in drei Stilen bei 20x, in Farbe auch von Norden, bei 6x und in der Übersicht. Heer aus Gorgoroth, Besatzung von Udûn und Heer der Toten an ihren Tagen neben den neuen Orten angesehen. 16 Schaukästen samt Sichtprüfung und die Prüfseiten für Thal und Seestadt „Fehler: 0“. Die Prüfseite Dol Amroth meldet nur Bauzeiten dreier älterer Orte. rauchtest, befunde, daten, bilder, karte_fest bestanden, leistung.py (nur Pygame): Schieben 6,98 ms, Zoomen 10,36 ms. In den drei Sitzungen war dieser Test bei ausgelastetem Rechner durchgefallen. Nicht geprüft: Safari, iPhone, iPad, Bildrate im Browser.
- **Offen:** Durthang ist von Süden gesehen fast ganz verdeckt. Seestadt ist bei 1x kaum zu erkennen und trägt dort keinen Namen. Um Carn Dûm stehen noch gezeichnete Turmreste.

## v3.42.0 (2026-12-29) Stadel, Schlucht und Archet als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die drei Dörfer rund um Bree ebenfalls in 3D bauen.
- **Warum:** Stadel war ein gezeichnetes Haus mit Mühle und wirkte neben Bree viel zu groß. Archet war gezeichnet, Schlucht fehlte ganz.
- **Änderung:**
  - Neu `solid_breeland.js`, Einträge in `orte/breeland.js`: Stadel beiderseits der Oststraße mit Hobbithöhlen im Hang, Schlucht in einer nach Süden offenen Mulde, Archet um einen Anger mit Brunnen am Rand des Chetwalds. Häuser, Schuppen und Höhlen kommen aus Bree und dem Auenland.
  - Neue Entdeckung „Schlucht“ (`nah_ost.js`). Schlucht und Archet haben in den Kartendaten kein Ortszeichen, ihre Entdeckung macht sie anklickbar.
  - Alle Orte (`solid_layer.js`): Der weiche Grasrand wird jetzt überblendet. Bisher löschte er Licht und Schatten des Bodens, daher kamen die hellen Ringe um Hügel und Wälle.
- **Entfernt:** die gezeichnete Mühle von Stadel und die Zeichnung von Archet auf der Karte mit Gelände.
- **Geprüft:** Alle drei Dörfer bei 24x aus mehreren Richtungen in Farbe, dazu auf Papier und bei Nacht, das Gebiet bei 8x und 14x. Klickflächen aller drei Dörfer abgefragt. Neun weitere Orte in Farbe wegen des Grasrands angesehen. 16 Schaukästen und die drei Prüfseiten „Fehler: 0“. rauchtest, befunde, daten, bilder, karte_fest bestanden, leistung.py (nur Pygame) in drei Läufen: Schieben 8,61, 9,07 und 8,74 ms bei einem Ziel unter 9,0, ein Lauf lag also knapp darüber. Zoomen 13,02 bis 13,56 ms, Ziel unter 16. Nicht geprüft: Safari, iPhone, iPad, Bildrate im Browser.
- **Offen:** Schlucht und Archet tragen keinen Namen auf der Karte. Die Felder östlich von Stadel sind noch gezeichnet. Die genaue Lage von Schlucht ist ergänzt.

## v3.41.0 (2026-12-29) Bree und Wetterspitze als Körper

- **Gebaut von:** Gemini „Helium“ (Antigravity): Bree. Gemini „Neon“ (Antigravity): Wetterspitze. Review, Höhenkorrektur und Zusammenführung: Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Helium und Neon mit neuen Orten versorgen und das Ergebnis nach der Durchsicht übernehmen.
- **Warum:** Beide Orte waren noch gezeichnete Bilder und drehten sich mit der Kamera mit.
- **Änderung:**
  - Bree (`solid_bree.js`, `orte/breeland.js`): Breeberg, Hecke mit Graben, zwei Tore über den Straßen, das Tänzelnde Pony, Steinhäuser und Hobbithöhlen. Haus, Hecke, Tor und Schuppen sind für Stadel, Schlucht und Archet wiederverwendbar.
  - Wetterspitze (`solid_weathertop.js`, `orte/ruinen.js`): gebrochener Mauerring von Amon Sûl auf dem Gipfel, Turmfundament, Steinhaufen mit Gandalfs Zeichen, Säulentrommeln, Aufgang und Mulde.
  - Beim Review: Die Höhentabelle der Wetterspitze lag an der Flanke bis zu 3,7 Einheiten daneben, der Aufgang schwebte. Sie stammt jetzt aus den gezeichneten Geländekacheln, der Pfad ist schmaler.
- **Entfernt:** nichts.
- **Geprüft:** Beide Orte bei 24x in Farbe aus drei Richtungen, dazu bei 8x (Wetterspitze dort noch vor der Korrektur), auf Papier und bei Nacht. 16 Schaukästen und beide Orte „Fehler: 0“. rauchtest, befunde, daten, bilder, karte_fest bestanden, leistung.py: Schieben 7,89 ms, Zoomen 11,88 ms (nur Pygame). Nicht geprüft: Safari, iPhone, iPad, Klicks auf beide Orte.
- **Offen:** Stadel ist noch gezeichnet, seine Mühle wirkt neben Bree viel zu groß.

## v3.40.0 (2026-12-29) Cirith Ungol, Caras Galadhon und Graue Anfurten als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code), drei eigene Sitzungen, je eine für einen Ort. Review und Zusammenführung: Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Sitzungen mit neuen Orten versorgen, damit nach und nach alle Orte 3D-Körper werden.
- **Warum:** Die drei Orte waren noch gezeichnete Bilder und drehten sich mit der Kamera mit.
- **Änderung:**
  - Cirith Ungol (`solid_cirithungol.js`, `orte/festungen.js`): Turm in drei Stockwerken, Hof mit Tor und Wächtern, Pass mit beiden Stiegen und Kankras Stollen.
  - Caras Galadhon (`solid_carasgaladhon.js`, `orte/wahrzeichen.js`): Hügel mit Graben und Wall, Tor und weiße Brücke, elf Mallornbäume mit Plattformen und Hallen, Brunnen und Spiegel.
  - Graue Anfurten (`solid_greyhavens.js`, `orte/elbenhaefen.js`): Kais und Terrassen an beiden Ufern entlang der Uferlinie, Círdans Halle und Helling, Leuchttürme, Schiffe.
  - `hires_worker.js`: Die Oststraße endet am Tor des Ostkais. Klickflächen aller Orte mit Körper drehen sich um den Körper statt um den Ortspunkt.
- **Entfernt:** Gezeichnete Entdeckungen, die jetzt im Körper stecken, darunter der Spiegel und die Wächter von Cirith Ungol.
- **Geprüft:** In der Zusammenführung alle drei Orte bei 24x und 8x in Farbe, Anfurten und Caras Galadhon auch um 135 Grad gedreht und auf Papier, Cirith Ungol und Anfurten bei Nacht. Weitere Ansichten und Klicks in den einzelnen Sitzungen. 16 Schaukästen, die drei Orte und Bruchtal „Fehler: 0“. rauchtest, befunde, daten, bilder, karte_fest bestanden, leistung.py: Schieben 7,63 ms, Zoomen 11,66 ms (nur Pygame). Nicht geprüft: Safari, iPhone, iPad, Abschiedsszene an den Anfurten (Filmtag 260).
- **Offen:** Cirith Ungol ist in Farbe und Nacht sehr dunkel und von Norden fast verdeckt. Auf dem Hügel von Caras Galadhon sind Schraffurlinien zu sehen. In breiten Mündungen bilden die Strömungslinien geschlossene Ringe.

## v3.39.1 (2026-12-29) Schneller laden, Stil ohne Stillstand wechseln

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Laden und Technik grundsätzlich prüfen und ändern, was die Karte flüssiger macht.
- **Warum:** Beim Start und bei jedem Stilwechsel stand die Karte 2 bis 3 Sekunden still. Der Hauptthread rechnete dann die Stoff-Raster der Gebirge. `gebirge.bin` wurde außerdem zweimal geladen, mit je 92 MB.
- **Änderung:**
  - Neuer Hintergrund-Prozess `relief_worker.js`, dazu `relief_grid.js`: Er lädt `gebirge.bin` einmal, packt die Höhen als 16-Bit-Gleitkommazahlen für die Grafikkarte, rechnet die Raster aller drei Stile voraus und reicht die Datei an `hires_worker.js` weiter.
  - Beim Stilwechsel behalten `relief_layer.js`, `hires_layer.js`, `ground_layer.js` und `mood_layer.js` ihre Grafikprogramme und Puffer. Vorher entstanden sie jedes Mal neu, und die alten blieben im Speicher.
  - `server.py --lan` schickt `gebirge.bin` gepackt an iPhone und iPad: 23 statt 92 MB.
  - Verliert die Karte die Grafik, etwa auf dem iPad im Hintergrund, lädt sie sich neu, statt ohne Gelände zu bleiben.
- **Entfernt:** Raster-Berechnung und Datei-Abruf im Hauptthread.
- **Geprüft:** Alt gegen neu auf demselben Rechner, auf dem nebenher andere Programme liefen. Längster Stillstand beim Start vorher 2,4 bis 4,0 s, danach 0,1 bis 0,4 s. Stilwechsel in Fangorn bei 6x vorher rund 2,0 s, danach 0,07 bis 0,19 s. Kamerafahrt: in beiden Fassungen etwa 30 Bilder je Sekunde, längstes Bild vorher 202 ms, danach 35 ms. Ansicht über Fangorn und Rohan nach dem Stilwechsel in beiden Fassungen gleich. Gepackte Datei entpackt gleich dem Original, mit nachgestellter WLAN-Adresse. Grafikverlust ausgelöst, die Karte kam zurück. 16 Schaukästen und drei Orte „Fehler: 0“, rauchtest, befunde, daten, bilder, karte_fest und leistung bestanden. leistung.py: Schieben 8,61 ms, Zoomen 13,10 ms im Mittel (nur Pygame). Vollständiger Export gelaufen, Berge gleich, im Zwischengelände nur Rundungsunterschiede zum Kurzlauf `land`.
- **Verworfen:** Geringere Auflösung in Bewegung. Das brachte in der Messung nichts.
- **Offen:** Nicht auf iPhone und iPad gemessen. Nach dem Neuladen wegen Grafikverlust beginnt die Karte wieder in der Übersicht. Das Verschieben bleibt bei etwa 30 Bildern je Sekunde, den größten Einzelanteil hat das Gelände der Gebirge.

## v3.39.0 (2026-12-29) Zusammenhängendes Gelände, Hobbingen und Brandyweinbrücke

- **Gebaut von:** Claude Opus 5.6 (Claude Code): Gelände, Moore, Zusammenführung. Gemini „Helium“ (Antigravity): Hobbingen. Gemini „Neon“ (Antigravity): Brandyweinbrücke. Review beider Orte: Claude Opus 5.6
- **Wunsch des Nutzers:** Das Land soll sich natürlich aufbauen, von der Ebene über kleine und große Hügel und Täler bis ins Gebirge. Flüsse sollen die Landschaft formen, Moore in Senken liegen und Wasser und tote Bäume haben.
- **Warum:** Die Bodenwellen aus v3.38.0 waren zufällig verteilt und wurden an jedem Weg und Fluss flach gezogen. Nichts hing zusammen.
- **Änderung:**
  - Gelände (`tools/web_export/landschaft.py`): Ausgang sind die Höhen der Kartendaten. Das Land hebt sich zum Gebirge hin stärker, Wasser trägt es in zwei Durchgängen ab, alle Täler münden in die Flüsse der Karte. Neben breiten Flüssen liegen Auen, in der Wüste Dünen, auch Ebenen haben einzelne Rücken. Runde Hügel stehen in einem Hügelland statt allein.
  - Vorbilder für die Formen: Vorberge mit Schwemmfächern, Kreidehügel mit Trockentälern, Moore in flachen Becken.
  - Licht und Farbe (`swell_layer.js`, `swell.js`): Schatten aus dem Gefälle auf 2 Daten-Pixel, satte Talgründe, trockene Rücken.
  - Moore: Torf, Tümpel, tote und umgestürzte Bäume, hohes Gras (`field_sites.js`, neues Modell `log` in `field_models.js`).
  - Hobbingen (`solid_hobbiton.js`, `solid_auenland.js`) und Brandyweinbrücke (`solid_brandywine.js`, Straßenlücke in `hires_roads.js`) als Körper. Der Bühl ist beim Zusammenführen dunkler geworden.
- **Entfernt:** `wellen.py`, ersetzt durch `landschaft.py`.
- **Geprüft:** Eregion, Breeland, Eriador, Rohan, Wold, Anduintal, Harad, Schwertelfelder und Totensümpfe angesehen, die meisten in Farbe, Eriador und Sümpfe auch auf Papier, Rohan und Sümpfe auch bei Nacht, die Wold um 90 Grad gedreht. Hobbingen bei 15x bis 24x von Süden und Norden, die Brücke bei 10x und 24x, auch um 60 Grad gedreht. 16 Schaukästen und beide Orte „Fehler: 0“. rauchtest, befunde, daten, bilder und karte_fest bestanden. Nicht geprüft: Safari, iPhone, iPad.
- **Offen:** `gebirge.bin` ist auf 92 MB gewachsen. Aus der Nähe (ab etwa 7x) bleibt der Boden weich, sehr kleine Rinnen fehlen. Die Fronten in Hobbingen sind bei 15x noch klein.

## v3.38.0 (2026-12-29) Ebenen, Hügel und Wälder mit Höhe

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Wälder, Hügel und flache Ebenen weiter dreidimensional modellieren, damit die Karte insgesamt nicht so flach wirkt.
- **Warum:** Neben den Bergen und Orten war der Boden überall eben. Einzelne Hügel standen wie Kegel darauf, in den Wäldern waren alle Bäume etwa gleich hoch.
- **Änderung:**
  - Bodenwellen: Der Boden hat jetzt Rücken und Mulden, je Landschaft verschieden hoch (`tools/web_export/wellen.py`, neuer Teil in `.gelaende/gebirge.bin`). An Wasser, Straßen, Orten und Körpern läuft die Höhe auf null aus. Bäume, Höfe und Funde stehen auf der gehobenen Höhe (`hires_worker.js`, `field_sites.js`).
  - Licht, Schatten und feine Federstriche auf den Wellen (`swell.js`, `swell_layer.js`, `relief_layer.js`).
  - Runde Hügel nehmen Farbe und Licht vom Boden der Karte statt eines eigenen Anstrichs.
  - Wälder: niedriger Jungwuchs am Rand, hohe Kronen innen, einzelne alte Bäume, dichterer Stand. Darunter liegt dunkler Waldboden, gerechnet aus den Bäumen, die dort stehen.
  - `export_gebirge.py wellen` rechnet nur die Bodenwellen neu, die Berge bleiben dabei gleich.
- **Entfernt:** Der eigene Grasanstrich der runden Hügel.
- **Geprüft:** Rohan, Wold, Auenland, Breeland, Fangorn, Düsterwald, Lórien, Ithilien, Harad und Mordor in Farbe angesehen, die Wold auch um 45, 90 und 180 Grad gedreht. Papier und Nacht nur an Wold und Fangorn. 16 Schaukästen sowie Dol Guldur, Thranduils Hallen und Erebor „Fehler: 0“. rauchtest, befunde, daten, bilder, karte_fest und leistung bestanden (leistung misst nur die Pygame-Karte). Voller Export und Teil-Export: Berge gleich, Wellen bis auf Rundung von 0,001 gleich.
- **Tempo der Web-Karte:** Schieben um ein Bild, Median, gegen v3.35.1 am selben Rechner: Rohan 5x 44,6 statt 41 ms, Fangorn 6x 47,5 statt 36,1 ms, Alter Wald 12x 31,1 statt 29,7 ms. Der Vergleich enthält auch die Änderungen aus v3.36 und v3.37, der Rechner war nebenbei ausgelastet. Nicht geprüft: Safari, iPhone, iPad.
- **Offen:** Dichte Wälder wie Fangorn kosten spürbar Zeit. Steile runde Hügel wirken von der Seite noch etwas wie einzelne Kuppen. Der Düsterwald bleibt sehr dunkel. Die Wellen brauchen die neue `gebirge.bin`, mit einer alten Datei fehlen sie.

## v3.37.1 (2026-12-29) Erebor: Fels um das Haustor neu

- **Gebaut von:** Claude Opus 5.6 (Claude Code), eigene Sitzung. Review und Zusammenführung: Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Erebor als 3D-Körper, der zum Berg gehört.
- **Warum:** Der Fels über dem Tor sah aus wie gestapelte Kisten vor dem fein gestreiften Berg.
- **Änderung:** Flacherer Fels mit schmalen senkrechten Rippen im Ton der Bergflanke, unregelmäßiger Rand, Wehrgänge und Terrasse sitzen darin (`solid_erebor.js`, `orte/wilderland.js`).
- **Entfernt:** Die waagerechten Felsbänke über dem Tor.
- **Geprüft:** Die Sitzung hat 24x und 15x in allen drei Stilen angesehen. In der Zusammenführung Farbe bei 6x, 15x und 24x (auch um 45 Grad gedreht) und Papier bei 18x. Prüfseite „Fehler: 0“, rauchtest, befunde, daten, bilder und karte_fest bestanden. leistung (misst nur die Pygame-Karte) lag bei stark ausgelastetem Rechner zweimal über der Grenze, der gemessene Code ist seit v3.37.0 unverändert und bestand dort. Nicht geprüft: Safari, iPhone, iPad.
- **Offen:** Bei 24x ist die Oberkante über dem Tor noch als Absatz zu erkennen. In der Nacht ist der Fels etwas grauer als die Flanke daneben.

## v3.37.0 (2026-12-29) Dol Guldur, Erebor und Thranduils Hallen als 3D-Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code), drei eigene Sitzungen, je eine für einen Ort. Review und Zusammenführung: Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die drei 3D-Sitzungen sollen mit Dol Guldur, Erebor und Thranduils Hallen weitermachen.
- **Warum:** Weitere Hauptorte sollen als Körper im Gelände stehen statt als Zeichnung darauf.
- **Änderung:**
  - Dol Guldur (`solid_dolguldur.js`, `orte/festungen.js`): kahler Felsberg Amon Lanc, Festung auf drei Stufen, Aufstieg mit Brücke, vergitterte Schächte, eigener Waldrand.
  - Thranduils Hallen (`solid_elvenking.js`, `orte/elbenhaefen.js`): bewaldeter Hügel mit Felsstirn, Tor, Steinbrücke, Wassertor mit Steg. Der Elbenpfad endet jetzt vor der Brücke, ein Uferweg führt um den Hügel.
  - Erebor (`solid_erebor.js`, `orte/wilderland.js`): Haustor mit Vorplatz, der Eilend fließt daraus hervor, Wehrgänge am Hang, verfallener Wachposten auf dem Rabenberg.
  - `hires_worker.js`: Wege an Thranduils Hallen, keine gezeichnete Quelle, wo Wasser aus einem Körper tritt.
  - Nach der Durchsicht: Ufer und Wasser sind in finsteren Gegenden dunkler (`gloomAt()` in `moods.js`, `water_layer.js`), Spinnennetze und Kokons im Düsterwald deutlich kleiner (`hires_small.js`), Laub auf Thranduils Hügel an den Wald angeglichen.
- **Geprüft:** Jede Sitzung hat ihren Ort in Farbe aus acht Richtungen angesehen, Papier und Nacht mit weniger Ansichten. In der Zusammenführung alle drei Orte in allen drei Stilen angesehen. 16 Schaukästen und die drei Orte mit „Fehler: 0“, rauchtest, befunde, daten, bilder, karte_fest und leistung bestanden. Nicht geprüft: Safari, iPhone, iPad.
- **Offen:** Thranduils Hügel ist größer als geplant und auf Papier etwas rötlicher als der Wald. Dol Guldur bleibt auch nach Galadriels Sieg heil. Hobbingen (Helium) und die Brandyweinbrücke (Neon) sind gebaut, aber noch nicht enthalten, beide werden nachgearbeitet.

## v3.36.0 (2026-12-29) Flüsse mit Ufer und Fließrichtung

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Flüsse noch einmal überarbeiten: Der Rand ist zu schwach, sie wirken zu gleichförmig, man erkennt keine Fließrichtung, und die Striche im Wasser bewegen sich beim Drehen der Kamera.
- **Warum:** Die Striche lagen waagerecht im Bild statt auf der Karte. Welche Richtung flussabwärts ist, wusste die Karte nicht. Ein Bach war überall gleich breit und hatte als Rand nur eine dünne Linie.
- **Änderung:**
  - Neu `web/js/river_net.js`: misst für jeden Fluss und Bach den Weg auf dem Wasser bis zum Meer oder zum letzten See. Flussabwärts wird er kürzer. Die Rechnung läuft im Hintergrund, etwa 0,6 s einmal beim Laden.
  - `web/js/water_look.js`: Strömung in Bahnen entlang des Ufers, jeder Strich vorn dick und hinten dünn. Dazu Bögen über flachen Stellen, dunklere Rinne in der Mitte, helles flaches Wasser, Kiesbänke. Alles hängt an der Karte und bleibt beim Drehen liegen. Stehendes Wasser bekommt ruhige Linien längs des Ufers.
  - `web/js/water_layer.js`, `bed_worker.js`: Uferstreifen auf dem Land, Kies oder Erde mit Böschungsstrichen, so breit, wie es zum Gewässer passt. Bäche sind an beiden Ufern verschieden breit (`bankAt()` in `water_sites.js`).
  - `web/js/map_styles.js`: kräftigere Uferlinien auch in der Fernansicht.
  - `web/js/relief_layer.js`, `solid_layer.js`, `hires_layer.js`: Ufer ohne Spiegelung, Wasser an Körpern mit derselben Zeichnung, Übergabe der vollständigen Gewässer.
- **Entfernt oder reduziert:** die waagerechten Wellenstriche, dunkle Bettwände, wo ein Bach schon im Fluss liegt.
- **Geprüft:** Richtung an Anduin, Bruinen, Eilend, Entwasser, Isen und Waldfluss nachgerechnet, alle laufen zur Mündung. Anduin aus sechs Blickrichtungen angesehen, die Striche bleiben liegen. Rund 30 Stellen von 1,3x bis 20x, sechs davon in allen drei Stilen. rauchtest, befunde, daten, bilder und karte_fest bestanden, 16 Schaukästen und drei Körper mit „Fehler: 0“. leistung.py lag einmal unter Last über dem Limit (Zoomen 17,30 ms) und bestand danach zweimal (11,27 und 11,41 ms). Schieben der Web-Karte je Bild: Rauros 22,8 ms, Osgiliath 21,9 ms, Delta 21,3 ms, nicht langsamer als v3.35.0. Nicht geprüft: Safari, iPhone, iPad.
- **Offen:** Gehobene Bergbäche behalten ihre bisherige Zeichnung. Unter etwa 2,8x zeigen die Flüsse keine Fließrichtung. Das Wasser bewegt sich nur, solange die Karte neu zeichnet. An wenigen kleinen Gewässern im hohen Norden ohne Abfluss ist die Richtung geraten.

## v3.35.1 (2026-12-29) Schlanke Knöpfe für Zoom und Blickrichtung

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Knöpfe für Zoom und Perspektive sollen deutlich kleiner und schlanker sein, ohne Beschriftung in der Mitte.
- **Warum:** Die beiden Leisten verdeckten zu viel Karte.
- **Änderung:** `web/css/hud.css`, `web/index.html`, `web/js/hud.js`, `web/js/view_compass.js`: Die Leisten sind am Computer gut 20 statt 35 Bildpunkte hoch, die Knöpfe haben keinen eigenen Rahmen mehr. Auf Handy und Tablet sind sie 28 statt 44 hoch gezeichnet, die Tippfläche ist etwas größer. Die Blickrichtung steht weiter in der Beschreibung für Vorlesehilfen.
- **Entfernt oder reduziert:** Die Texte „Blick nach Norden“ und „1.0× · Übersicht (Stufe 1)“ auf der Karte.
- **Geprüft:** Größer, 1×, Welt, Drehen nach rechts und Nadel angeklickt, Ansicht am Computer und in Handygröße hoch und quer. `tools/pruefen.py` 6 von 6. Ein früherer Lauf überschritt beim Zoomen die Zeitgrenze, während im Browser die Karte lud, ungestört bestand er. Nicht geprüft: echtes iPhone und iPad.

## v3.35.0 (2026-12-29) Räumliches Wasser auf der ganzen Karte

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Das räumliche Wasser vom Rauros soll auf die ganze Karte ausgeweitet werden.
- **Warum:** Nur der Anduin bei den Argonath lag tiefer als das Land, alle anderen Gewässer waren flache Farbe.
- **Änderung:**
  - `web/js/bed_worker.js` (neu), `web/js/water_layer.js`, `web/js/water_sites.js`: Flüsse, Seen, Küsten und die Bäche der Ebene bekommen ein Bett mit Ufer und Spiegel. Ein Hintergrund-Prozess rechnet es Kachel für Kachel, sobald die Stelle ins Bild kommt. Weit vor der Küste geht das Meer in die gezeichnete Fläche über. Unter etwa 2,8× bleibt alles Wasser gezeichnet.
  - `web/js/relief_layer.js`, `web/js/map_styles.js`: Das Wasser hat eine eigene Ebene unter Küstenwellen, Ufer- und Grenzlinien. Spiegelungen laufen mit dem Abstand weich aus.
  - `tools/web_export/export_gebirge.py`: Flüsse und Seen mit eigener Fläche liegen im Gebirge eben, daneben steigt der Hang steil an. Vorher lagen Hügel mitten im Flussbett.
  - `web/js/hires_flow.js`: Die Wasserfälle der Bergbäche haben Strähnen, Kante, Fels und Gischt im Ton des Rauros.
  - `web/js/field_layer.js`: Baumschatten und Wasser teilen sich die Schablone, jeder hat jetzt seine eigene Stelle.
- **Behoben:** Osgiliath fehlte als Körper ganz. Ein Feld in `solid_sites.js` hieß wie das Kennzeichen für fehlgeschlagene Modelle, deshalb wurde es nie geladen. Die Namen sind jetzt getrennt (`gap`, `failed`).
- **Entfernt oder reduziert:** Der feste Ausschnitt aus v3.34.0.
- **Geprüft:** Flüsse, Seen, Küsten, Mündungen, Inseln, Häfen und Bergbäche an gut 40 Stellen, in Farbe aus mehreren Richtungen, in Papier und Nacht an je drei Stellen. Alle 19 Körper lassen sich bauen. Die sechs Tests und die 16 Schaubilder laufen fehlerfrei. Verschieben kostet an fünf Stellen 21 bis 31 ms je Bild, gemessen mit Warten auf die Grafikkarte. Nicht geprüft: Safari, echtes iPhone und iPad.
- **Offen:** Bäche im Gebirge liegen weiter als gehobene Linien auf dem Hang. Das Meer von Núrnen bleibt flach, seine Salzkruste ist gezeichnet. Kleine Teiche an Orten sind noch Zeichnung. Bewegung zeigt das Wasser nur, wenn die Karte ohnehin neu zeichnet. `gebirge.bin` hat sich geändert und muss für andere Rechner neu gerechnet oder kopiert werden.

## v3.34.0 (2026-12-29) Argonath im Berg, räumliches Wasser am Rauros

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Argonath sollen in einen Berg eingebaut sein. Wasserfälle, Seen und Flüsse sollen räumlich werden, damit sie sich besser in die Karte einfügen.
- **Warum:** Die Könige standen frei auf der Wiese. Das Wasser lag als flache Farbe auf dem Land, und der gezeichnete Rauros stimmte nur im Blick nach Norden.
- **Änderung:**
  - `tools/web_export/export_gebirge.py`, `web/js/gebirge/rand/gebirge.js`: neue Geländeformen `schlucht` (senkrechte Wände zu beiden Seiten eines Flusses) und `insel` (steiler Fels im Wasser). An den Argonath steht jetzt auf beiden Seiten ein Berg, im Nen Hithoel Tol Brandir, neben dem Rauros je eine Schulter.
  - `web/js/water_layer.js`, `web/js/water_look.js`, `web/js/water_sites.js`: Das Wasser liegt tiefer als das Land, mit Uferwänden, hellerem Saum und Glanzstrichen quer zum Blick. Vorerst nur als Probe vom Anduin nördlich der Argonath bis unter den Rauros.
  - `web/js/solid_rauros.js`: Der Rauros stürzt über das Südufer in eine eingetiefte Schlucht mit Felswänden, Blöcken, Gischt und der alten Treppe im Westen.
  - `web/js/relief_layer.js`: Berge, Inseln und Körper spiegeln sich im räumlichen Wasser und verdecken es, wo sie davor stehen.
  - `web/js/solid_layer.js`: Körper dürfen tiefer als das Land liegen (`pit`), neue Stoffe für Wasser und Wasserfall, Schluchtfels in Bänken.
- **Entfernt oder reduziert:** Die Felswände an den Argonath aus v3.33.0, das Gelände bildet sie jetzt selbst. Die Zeichnung des Rauros in der Nahansicht.
- **Geprüft:** Argonath, Nen Hithoel und Rauros in Papier, Farbe und Nacht, aus acht Richtungen und von 1× bis 24×. Der Rauros ist anklickbar. Die sechs Tests und die 16 Schaubilder laufen fehlerfrei. Beim Schieben kostet das Wasser im Ausschnitt etwa 5 ms je Bild. Nicht geprüft: Safari, echtes iPhone und iPad.
- **Offen:** Außerhalb des Ausschnitts ist das Wasser noch flach, der Übergang ist weich. Bewegung zeigt das Wasser nur, wenn die Karte ohnehin neu zeichnet. Die Geländedatei `gebirge.bin` hat sich geändert und muss für andere Rechner neu gerechnet oder kopiert werden.

## v3.33.0 (2026-12-29) Argonath und Westtor von Moria als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Nach dem Fundament sollen die ersten beiden neuen Orte als Körper entstehen.
- **Warum:** Beide waren flache Zeichnungen, die sich mit der Kamera mitdrehten. An ihnen soll der Stil für die weiteren Orte entschieden werden.
- **Änderung:**
  - `web/js/solid_argonath.js`: zwei Könige auf Sockeln am Wasser, die linke Hand abwehrend erhoben, in der rechten die Axt, dahinter die Felswände der Schlucht. Sie blicken nach Norden.
  - `web/js/solid_westgate.js`: Felswand mit Tor, Bogen und silbernen Linien, zwei Stechpalmen und der dunkle See. Nach dem Einzug der Gefährten ist das Tor zerschlagen und verschüttet, die Bäume sind entwurzelt.
  - `web/js/overlay_fx.js`: Die Mondschrift leuchtet auf der Tür, wächst mit ihr und verschwindet, wenn die Wand vom Betrachter wegschaut.
  - `web/js/solid_slope.js`: Felsbausteine aus `solid_rivendell.js`, jetzt für alle Orte nutzbar.
  - `web/js/solid_layer.js`, `web/js/solid_sites.js`, `web/js/hires_details.js`, `web/js/hires_worker.js`: Rundes wird ohne Körnung schattiert (`round`), ein Ort kann gezeichnete Streu fernhalten (`bare`) und eine gezeichnete Entdeckung ersetzen (`solid`).
- **Entfernt oder reduziert:** Die Zeichnungen beider Orte entfallen in der Nahansicht. Das gezeichnete zertrümmerte Westtor entfällt, der Körper zeigt es selbst.
- **Geprüft:** Beide Orte in Papier, Farbe und Nacht und aus mehreren Richtungen, das Tor auch nach der Zerstörung, dazu die Mondschrift von vorn, schräg und von hinten. Beide sind anklickbar. Bruchtal hat nach dem Auslagern dieselben Eckpunkte wie vorher. Die sechs Tests und die 16 Schaubilder laufen fehlerfrei. Nicht geprüft: Safari, echtes iPhone und iPad.
- **Offen:** Das Tor schaut nach Süden zum See, weil das Gelände dort so liegt, im Buch schaut es nach Westen. In der normalen Ansicht sieht man die Könige von hinten. Die Wege laufen als Linien über den See.

## v3.32.0 (2026-12-29) Fundament für alle Orte als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Alle 69 noch gezeichneten Orte sollen nach und nach zu Körpern werden, gebaut von mehreren Modellen zugleich.
- **Warum:** Bisher lagen alle Körper von Anfang an auf der Grafikkarte, und jeder neue Ort griff in dieselben Dateien ein. Mit 69 weiteren Orten wäre beides zu viel geworden.
- **Änderung:**
  - `web/js/orte/`: je Paket eine Datei mit Lage und Aussehen der Orte. `index.js` erklärt den Aufbau.
  - `web/js/solid_layer.js`: Ein Modell wird erst geholt, wenn sein Ort ins Bild kommt, das nächste zuerst. Lange nicht gesehene Modelle werden geräumt, sobald mehr als 420.000 Dreiecke geladen sind, auf Handy und Tablet ab 220.000. Es gibt 24 Schattenbilder, die sich die Orte teilen. Lässt sich ein Ort nicht bauen, läuft die Karte ohne ihn weiter.
  - `web/js/solid_parts.js`: gemeinsame Bauteile wie Hügel, Haus, Turm, Mauer, Palisade, Bogenbrücke, Steg, Treppe, Trümmer und Baum.
  - `web/koerper.html`: Prüfseite, die jeden Körper aus acht Richtungen in allen drei Stilen zeigt und Größe und Umfang neuer Orte prüft. `web/js/solid_muster.js` zeigt dort alle Bauteile.
- **Entfernt oder reduziert:** nichts Sichtbares.
- **Geprüft:** Die vorhandenen Orte sehen aus wie vorher. In der Übersicht sind statt 165.000 nur noch 67.000 Dreiecke geladen. Belastungstest mit 90 zusätzlichen Probekörpern: 19 bis 30 ms je Bild, die Grenze wird eingehalten. Die sechs Tests und die 16 Schaubilder laufen fehlerfrei. Nicht geprüft: Safari, echtes iPhone und iPad.
- **Offen:** Beim ersten Sprung an einen Ort erscheint sein Körper einen Augenblick später als das Gelände.

## v3.31.0 (2026-12-29) Edoras und das Schwarze Tor als Körper

- **Gebaut von:** Edoras: Gemini Helium (Antigravity). Schwarzes Tor: Gemini Neon (Antigravity). Felsblock: Netz aus TripoSR in Google Colab nach einem eigenen Foto des Nutzers, Werkzeuge dafür von Gemini Neon (Antigravity). Review, Einbau und Feinschliff: Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Helium und Neon sollen Orte in 3D bauen und nach der Prüfung nacharbeiten. Colab soll an kleinen Dingen wie Steinen getestet werden.
- **Änderung:**
  - `web/js/solid_edoras.js`: Hügel mit Palisade und Südtor, Weg mit Bach, Holzhäuser, Meduseld mit dem Giebel zum Tor, davor neun und sieben Grabhügel.
  - `web/js/solid_blackgate.js`: Mauer über den Pass, Torbau mit Bögen, zwei Türme. Nach Saurons Fall stehen Turmstümpfe, Mauerreste und ein Bogen.
  - `web/js/solid_layer.js`: Körper können ab einem Tag erscheinen (`from`). Gras kann am Fuß in den Boden der Karte übergehen (`lawn`), Hänge dürfen weich schattiert sein.
  - `web/js/field_boulder.js`: der Felsblock aus dem Foto. Er mischt sich unter die Felsen der Landschaft.
  - Feinschliff an Edoras: weicher Hügelfuß, rundere und deutlichere Grabhügel, ruhigeres und dunkleres Dach.
- **Entfernt oder reduziert:** Die Zeichnungen von Edoras und dem Schwarzen Tor entfallen ab etwa 3x.
- **Geprüft:** Edoras und das Tor in Papier, Farbe und Nacht, von 3x bis 24x und aus mehreren Richtungen, das Tor auch nach dem Fall. Beide Orte sind anklickbar, vorhandene Körper sehen aus wie vorher. Die sechs Tests und die 16 Schaubilder laufen fehlerfrei. Nicht geprüft: Safari, echtes iPhone und iPad.
- **Offen:** Neben Edoras liegen weiter gezeichnete Grabhügel mit Blumen, größer als die neuen am Weg.

## v3.30.0 (2026-12-29) Die Landschaft als Körper auf der ganzen Karte

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** nach der Probe am Pelennor die 3D-Landschaft auf alle Gebiete ausweiten, jedes mit eigenem Charakter
- **Warum:** Außerhalb der Proberegion standen weiter große gezeichnete Bäume und Dörfer, die sich mit der Kamera drehten.
- **Änderung:**
  - `web/js/field_models.js`: neue Modelle, darunter Mallorn mit und ohne Plattform, Bäume für Düsterwald, Fangorn und den fernen Süden, verschneite Fichte, Palme, Akazie, toter Baum, Hobbithöhle, Halle für Rohan, Bauernhaus, Lehmhaus, Zelt, Rundhütte, Elbenhaus und Steinkreis.
  - `web/js/field_lands.js`: neu. Legt je Gegend fest, wie gebaut wird, wie dicht die Höfe stehen und wie viel Gras, Busch und Fels es gibt. Eregion, Ithilien und die Braunen Lande bleiben ohne Höfe.
  - `web/js/field_sites.js`: Der Pflanzplan arbeitet in Kacheln und pflanzt erst, wenn man hinsieht. Wälder folgen den gezeichneten Bäumen samt Baumart, Dörfer und Felder stehen an ihrem alten Platz. Der Pelennor behält seinen eigenen Plan.
  - `web/js/field_layer.js`: sammelt die sichtbaren Kacheln zu einer Liste je Modell, nimmt die Farben der jeweiligen Gegend und lässt Neues kurz aus dem Boden wachsen.
  - `web/js/hires_worker.js`, `web/js/hires_layer.js`, `web/js/relief_layer.js`, `web/js/regions.js`: bestellen, liefern und zeichnen der Kacheln.
- **Entfernt oder reduziert:** Ab etwa 3x fallen auf der ganzen Karte die gezeichneten Bäume, Felder, Büsche und namenlosen Dörfer weg, dazu Bäume und Hecken aus der Streu. In der Übersicht bleiben sie.
- **Geprüft:** 15 Gebiete in Farbe von 2x bis 24x, eine Auswahl davon in Papier und Nacht und aus vier weiteren Richtungen. Im Düsterwald, dem dichtesten Gebiet, liegt der mittlere Bildabstand beim Schieben bei 20 bis 22 ms, beim Drehen bei 25 bis 29 ms. Ein neuer Ausschnitt ist in 0,3 bis 0,9 s bepflanzt. Die sechs Tests und die 16 Schaubilder laufen fehlerfrei. Nicht geprüft: Safari, echtes iPhone und iPad, der Film-Modus mit laufender Kamera, der Speicherbedarf über längere Zeit.
- **Offen:** Benannte Orte ohne eigenen Körper, etwa Hobbingen, Bree und Caras Galadhon, sind weiter gezeichnet und größer als die Körper daneben. Das gilt auch für Fundstücke, Steinbrücken, Sümpfe und Dünen.

## v3.29.0 (2026-12-29) Proberegion Pelennor: die Landschaft als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** die 3D-Technik der Städte auf die ganze Karte ausweiten, zuerst als Probe am Pelennor
- **Warum:** Beim Hineinzoomen standen gezeichnete Bäume und Höfe viel zu groß neben Minas Tirith und zeigten beim Drehen immer dieselbe Seite.
- **Änderung:**
  - `web/js/field_models.js`: zwölf einfache Modelle (Laubbaum, Pappel, Nadelbaum, Obstbaum, Busch, Hecke, Haus, Scheune, Rundturm, Heuhaufen, Fels, Acker), jeweils fein und schlicht.
  - `web/js/field_sites.js`: der Pflanzplan. Wälder, Höfe mit Äckern und Obstgärten, Bäume an den Straßen und Felsen, frei von Wasser, Wegen, Fundstücken und Städten.
  - `web/js/field_layer.js`: zeichnet jedes Modell vielfach aus einem Speicher, nur im sichtbaren Ausschnitt, mit Schatten. Ab etwa 3x wachsen die Körper aus dem Boden, bis 9x schrumpfen sie auf das Maß der Städte.
  - `web/js/solid_rammas.js`: die Rammas Echor als Mauer mit Türmen, eingefallenen Stellen, Dammfesten und zwei Toren.
  - `web/js/hires_labels.js`: Der Name „Rammas Echor“ steht an der Mauer statt auf dem Berg.
- **Entfernt oder reduziert:** In der Proberegion fallen ab etwa 3x die gezeichneten Bäume, Felder und Dörfer sowie die gezeichnete Rammas weg. In der Übersicht bleiben sie.
- **Geprüft:** Papier, Farbe und Nacht von 2,2x bis 24x, sechs Blickrichtungen, die Belagerung, Klick auf die Rammas, Handyformat im Browser. Je Bild mit und ohne Landschaft gleich schnell, die Unterschiede liegen in der Streuung (Schieben 24 bis 28 ms, Drehen 29 bis 34 ms). Die sechs Tests und die 16 Schaubilder laufen fehlerfrei. Nicht geprüft: Safari, echtes iPhone und iPad, der Film-Modus mit laufender Kamera.
- **Offen:** Am Rand der Proberegion stehen große gezeichnete Bäume neben kleinen Körpern. Fundstücke und Steinbrücken sind weiter gezeichnet. Der Rest der Karte folgt erst nach dem Ja des Nutzers.

## v3.28.1 (2026-12-29) Keine alten Berge beim Laden

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Der ganze Stand soll in die Hauptkarte und dort noch einmal geprüft werden, auch im Filmmodus.
- **Warum:** Nach dem Öffnen lagen die alten, hellen Bergsymbole aus dem Export über dem Gelände, bis die neuen Bilder fertig waren. Am deutlichsten war das, wenn man gleich den Filmmodus startete.
- **Änderung:** Die Ebene `sym-terrain` bleibt leer, bis ihre neuen Bilder da sind (`showTerrain` in `hires_layer.js`). Fällt der Zeichner aus, erscheinen die alten Symbole weiter als Ersatz.
- **Entfernt oder reduziert:** Bäume, Hügel und Dörfer erscheinen beim Laden einen Moment später als das Gelände.
- **Geprüft:** Laden und Stilwechsel in Einzelbildern, Ausfall des Zeichners nachgestellt. Vor der Korrektur Filmmodus an drei Stellen (Aufmarsch, Belagerung, Vernichtung des Rings), danach nicht noch einmal. Übersicht und Mordor im Handyformat des Browsers. Mit einem älteren `gebirge.bin` läuft die Karte, zeigt aber die alten Gebirge und den alten Schicksalsberg. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest`, `leistung` bestanden, alle 16 Schaukästen ohne Fehler. Nicht geprüft: Safari, iPhone und iPad als Gerät oder Simulator.
- **Offen:** Wer die Kartendaten als Paket bekommen hat, braucht für die neuen Gebirge ein neues `gebirge.bin`.

## v3.28.0 (2026-12-29) Isengart, Bruchtal und Helms Klamm als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code), drei Sitzungen, eine je Ort. Zusammenführung, Review und Nachbesserung: Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Drei weitere Sitzungen sollen Isengart, Bruchtal und Helms Klamm als 3D-Körper zeichnen, danach alles in die Hauptkarte.
- **Warum:** Die drei Orte waren noch Zeichnungen und standen beim Drehen nicht fest im Gelände.
- **Änderung:**
  - Isengart (`solid_isengard.js`): Felsring mit Tor im Süden, acht Wege, Schächte mit Glut, in der Mitte Orthanc aus schwarzem Stein.
  - Bruchtal (`solid_rivendell.js`): das Haus auf einer Felsterrasse zwischen zwei Flussarmen, darum das Tal mit Felswänden, Wasserfällen, Brücke und Pfad. Die Wege enden am Talrand (`leadToValley`).
  - Helms Klamm (`solid_helmsdeep.js`): Hornburg, Klammwall mit Durchlass, Helms Damm mit Graben, Eingang zu den Grotten. Neu sind der Klammbach und ein Weg zur Rampe (`DEEP`).
  - Nachgebessert: Orthanc war braun und ist jetzt schwarz. Die Wasserfälle fallen in Stufen und teilen sich in Adern statt als gerade Streifen. Der Fels von Bruchtal hat den Ton der Berge ringsum. Die Namen von Bruchtal und Helms Klamm stehen näher am Ort. Die Größen in der Übersicht folgen dem Maßstab aus v3.27.1.
  - Ein Farbton in `solid_layer.js` darf jetzt abgedunkelt werden: `["TOWER_M", 0.62]`.
- **Entfernt oder reduziert:** Die alten Zeichnungen der drei Orte erscheinen nur noch ohne Geländedaten.
- **Geprüft:** Die drei Orte von 1× bis 14× in Papier, dazu 1× und 8× in Farbe und Nacht, mehrere Blickrichtungen, Klick auf jeden Ort. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest`, `leistung` bestanden, alle 16 Schaukästen ohne Fehler. Tempo in der Web-Karte: Drehen 26 ms, Zoomfahrt 24 ms je Bild, während andere Programme rechneten. Nicht geprüft: Safari, iPad.
- **Offen:** Isengart bleibt nach dem Sturm der Ents heil, der Klammwall bekommt keine Bresche. Reiserouten laufen über die Körper hinweg und enden am alten Ortspunkt. Zwei Entdeckungen bei Bruchtal liegen noch an der alten Stelle.

## v3.27.1 (2026-12-29) Ein Maßstab für Orte und Berge

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Größen der Orte passen nicht zueinander, Barad-dûr wirkt riesig neben dem Schicksalsberg.
- **Warum:** In der Übersicht wuchsen die Orte, die Berge nicht. Bei 1× stand der Turm auf das 3,6-Fache vergrößert neben einem Berg in wahrer Größe. Auch aus der Nähe war er fast so hoch wie der Schicksalsberg.
- **Änderung:**
  - Der Schicksalsberg wächst in der Ferne nach derselben Regel wie die Orte, bei 1× auf das Doppelte (`DOOM_GROW` in `far_marks.js`). Der Shader des Geländes rechnet dafür dieselbe Formel wie das Höhenmodell (`DOOM_GLSL` in `hires_doom.js`). Lava, Straße, Rauch, Ausbruch und Name wachsen mit.
  - Barad-dûr ist um ein Drittel kleiner (`BARAD_DUR_SCALE` 0,4 → 0,27) und bleibt in jeder Zoomstufe bei gut zwei Dritteln der Höhe des Berges.
  - Alle anderen Wahrzeichen stehen in der Übersicht rund ein Viertel bis ein Drittel kleiner da, das Schwarze Tor etwas weniger, weil es einen Pass schließt.
  - Das bewegte Auge im Film richtet sich nach der Größe des Turms (`overlay_fx.js`). Der Horst der Flugtiere neben dem Turm ist fast halbiert.
- **Geprüft:** Schicksalsberg und Turm von 1× bis 16× in Papier, 1× und 2× auch in Farbe und Nacht, fünf Blickrichtungen, Ausbruch am 25. März. Die übrigen Wahrzeichen bei 1× und 5× in Papier. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest`, `leistung` bestanden, alle 16 Schaukästen ohne Fehler. Hineinzoomen über Gorgoroth während des Ausbruchs in der Web-Karte: im Mittel 22 ms je Bild, höchstens 61 ms. Nicht geprüft: Safari, iPhone, iPad, Filmmodus.
- **Offen:** Berge in den Ketten wachsen in der Übersicht nicht mit.

## v3.27.0 (2026-12-29) Minas Morgul als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Minas Morgul als nächsten Ort als 3D-Körper bauen.
- **Warum:** Die Stadt war das gezeichnete Gegenstück zum Körper von Minas Tirith und drehte sich nicht mit dem Tal.
- **Änderung:**
  - Neu `web/js/solid_morgul.js`: drei vieleckige Mauerringe steigen auf einem Felssitz zum Schattengebirge an, leere Häuser mit schwarzen Fenstern, das Tor als Schlund, oben der gewundene Turm, dessen Haupt gegen den Schaft verdreht ist. Ein Felsdamm windet sich zur weißen Brücke mit entstellten Figuren hinab, am Bach stehen bleiche Blumen.
  - Fahler Schein (`pale` in `solid_layer.js`): Der Stein leuchtet aus sich selbst und erhellt nichts ringsum, nachts am stärksten. In der Ferne ist er heller, damit die Stadt nicht im Fels verschwindet.
  - Der Morgulduin entspringt am Berg und fließt unter der Brücke hindurch (`leadBrook`). Bisher begann er mitten in der Stadt. Von der Morgul-Straße zweigt ein kurzer Weg zur Brücke ab (`withSpur`).
  - Die Klickfläche reicht bis zur Turmspitze (`tip`). In der Übersicht steht das Wahrzeichen etwas größer (`far_marks.js`).
- **Entfernt oder reduziert:** Die Zeichnung von Minas Morgul samt eigenem Bach erscheint nur noch ohne Geländedaten.
- **Geprüft:** 1× bis 24× in Papier, Farbe und Nacht, zwölf Blickrichtungen, Auszug des Heeres am 11. März, Klick auf Stadt, Turm, Brücke und Blumen. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` bestanden, alle 16 Schaukästen ohne Fehler. `leistung` fiel beim ersten Lauf durch (Zoomen 20,1 ms), während weitere Sitzungen auf dem Rechner arbeiteten, danach zweimal bestanden (10,7 und 11,1 ms). Drehen über der Stadt in der Web-Karte: 16 ms je Bild. Nicht geprüft: Safari, iPhone, iPad, Filmmodus, die Karte ohne Geländedaten.
- **Offen:** Im Buch öffnet sich das Tor in der nördlichen Mauer. Auf der Karte liegt die Straße südlich der Stadt, deshalb schaut es nach Süden. Das Haupt des Turms dreht sich nicht. Von Norden und Westen verdecken die Berge einen Teil der Stadt.

## v3.26.0 (2026-12-28) Osgiliath und der Harlond als Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Orte sollen fest in der Karte stehen statt aufgeklebt zu wirken und sich beim Drehen von allen Seiten zeigen. Nach Minas Tirith sind Osgiliath und der Harlond dran.
- **Warum:** Beide liegen direkt neben dem Körper von Minas Tirith und waren noch Zeichnungen. Osgiliaths Kaimauern standen als lose Streifen im Fluss, die Hallen des Harlond verdeckten das Große Tor.
- **Änderung:**
  - Osgiliath (`solid_ruins.js`): Häuserblöcke ohne Dach mit offenen Türen und Fenstern, Säulengänge, abgebrochene Türme, die aufgerissene Kuppel der Sterne, eine große Halle. Die Brücke steht auf Bögen und ist in der Mitte gebrochen, ihre Trümmer liegen im Strom.
  - Harlond (`solid_harbour.js`): Kai, drei Lagerhallen, Haus des Hafenmeisters, Wachturm mit Feuer, Kran mit Laufrad, zwei Stege, Schiffe und Boote. Er liegt etwas weiter flussabwärts, das Große Tor ist frei.
  - Beide Kais folgen der Uferlinie der Karte. Kaimauer, Steine, Büsche und Schiffe sind Bausteine für weitere Uferorte.
  - Die Straße endet zu beiden Seiten an der Bruchkante der Brücke. Der Wall der Rammas setzt aus, wo er unter der Straße oder über den Kai lief.
  - Tuschekanten erscheinen auch bei feinem Mauerwerk schon aus mittlerer Entfernung (`solid_layer.js`).
- **Entfernt oder reduziert:** In Osgiliath große Bäume, eine übergroße Turmruine und Meilensteine im Umkreis. Von den alten Zeichnungen fehlen auf den Körpern: Wachen, Träger, Karren, Lagerfeuer, Pfeile und Möwen.
- **Geprüft:** 4x bis 23x, mindestens sechs Blickrichtungen je Ort, Papier, Farbe, Nacht und die Belagerung angesehen. Beide Orte lassen sich an mehreren Stellen anklicken. Tempo über den beiden Orten: Drehen 25 ms, Zoomfahrt 21 ms je Bild, ähnlich wie bei v3.25.0 (andere Messstrecke). `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest`, `leistung` und alle 16 Schaukästen laufen durch. Nicht geprüft: Safari, iPhone, iPad, Filmmodus, Karte ohne Geländedaten.
- **Offen:** Reiserouten laufen als gestrichelte Linie über die Körper und über die gebrochene Brücke. Während der Belagerung verdeckt das Morgul-Heer Osgiliath und den Harlond. Einzelne alte Ruinen östlich der Stadt sind noch Zeichnungen und größer als die neuen Häuser. Unter 4x sind beide Orte sehr klein.

## v3.25.0 (2026-12-28) Wahrzeichen in der Ferne, wahrer Maßstab in der Nähe

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Eine kombinierte Ansicht: Bei 1x bis 2x stehen gezeichnete Elemente für ihre Region, beim Hineinzoomen passt sich das Verhältnis an, die Details werden klarer, und die 3D-Modelle passen zu Orten und Bergen.
- **Warum:** Bei 1x war Minas Tirith ein Punkt mit Namen, und Rohan war fast leer.
- **Änderung:**
  - 20 Orte stehen in der Übersicht bis zu fünfmal so groß da, wie sie sind. Beim Hineinzoomen schrumpfen sie im Verhältnis zur Karte, ab etwa 5x gilt der wahre Maßstab. Auf dem Bildschirm werden sie dabei nie kleiner. Die Liste und der Faktor stehen in `far_marks.js`.
  - Minas Tirith und Barad-dûr sind schon bei 1x dieselben Körper wie in der Nähe, samt Schatten.
  - Die übrigen Orte haben für die Ferne ein eigenes Bild mit Tuschekontur und mehr Kontrast (`hires_stamps.js`). Es geht zwischen Zoomstufe 6,1 und 6,55 in die Zeichnung über.
  - Für Rohan steht eine Pferdeherde, für Harad der Olifant. Die Herde ist neu auf der Karte, gezeichnet wie die Wildpferde der Ostebene.
  - Bäume und Häuser, die unter einem Wahrzeichen lägen, bleiben so lange weg.
  - Namen weichen den Wahrzeichen aus. Einige Orte tragen ihren Namen schon bei 1x, zum Beispiel Dol Guldur und Dol Amroth. Das Auge sitzt in jeder Zoomstufe auf dem Turm.
- **Entfernt oder reduziert:** Adler und Kaltdrache als Fernzeichen, sie wirkten nicht. Als Entdeckungen bleiben sie. Bei 1x haben nicht alle Namen Platz, je nach Ausschnitt fehlt etwa Schicksalsberg oder Minas Morgul.
- **Geprüft:** Übersicht, 2x bis 5x, gedreht um 90° und 200°, Papier, Farbe, Nacht, Belagerung und nach Saurons Fall angesehen. Tempo gegen v3.24.0, je zwei Läufe: Zoomfahrt 20 bis 21 ms statt 21 bis 22 ms je Bild, Drehen 26 bis 27 ms statt 27 bis 28 ms, also kein Unterschied. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest`, `leistung` und alle 16 Schaukästen laufen durch. Nicht geprüft: Safari, iPhone, iPad, Filmmodus, Karte ohne Geländedaten.
- **Offen:** Zwischen 2x und 5x ist die anklickbare Fläche eines Orts noch so groß wie in der Nähe, also kleiner als die Zeichnung. Reisende und Heere stehen bei 1x über den Wahrzeichen und verdecken sie, etwa Minas Tirith während der Belagerung.

## v3.24.0 (2026-12-28) Details stehen fest am Hang

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Elemente liegen auf der Karte, in den Bergen merkt man das am meisten. Zuerst die Details in den Bergen fest mit dem Hang verbinden.
- **Warum:** Jedes Element stand auf einer waagrechten Linie, hatte festes Licht und war neben einem Gipfel oft so groß wie der Berg.
- **Änderung:**
  - Jedes Element kennt jetzt die Neigung seines Hangs (`hires_worker.js`, vier Bytes je Ecke mehr). Daraus rechnet die Grafikkarte in jeder Blickrichtung (`hires_layer.js`):
    - Der Fuß folgt der Schräge, Mauern und Stämme bleiben gerade. In der gedrehten Ansicht steht jedes Bauteil so hoch wie der Boden unter ihm. Auch der Schlagschatten legt sich auf den Hang.
    - Auf der Schattenseite werden Elemente dunkler, auf der Sonnenseite heller, nach derselben Sonne wie der Fels.
    - Unten nehmen sie die Farbe des Bodens an, auf dem sie stehen.
  - Neben Bergen sind Entdeckungen und große Bäume bis zu 38 % kleiner, je nach Höhe des Felsens im Umkreis. In der Ebene bleibt alles gleich. Was an Wasser hängt (Quellen, Fälle, Seen, Brücken), behält seine Größe.
- **Entfernt oder reduziert:** Nichts.
- **Geprüft:** Rund 20 Stellen in den Gebirgen angesehen, in Papier, Farbe und Nacht, von Norden und gedreht. Drehen um 90° einmal gemessen: 24,0 ms je Bild bei Minas Tirith, 28,5 ms im Nebelgebirge, einzelne Bilder bis 58 ms. Für das Nebelgebirge fehlt ein Vergleich mit vorher. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest`, `leistung` und alle 16 Schaukästen laufen durch. Nicht geprüft: Safari, iPhone, iPad, Filmmodus, und nicht jede der 649 Entdeckungen einzeln.
- **Offen:** Der Schatten von Barad-dûr und Minas Tirith fällt nicht auf gezeichnete Elemente. Benannte Orte im Gebirge sind noch nicht an die Schräge angelegt.

## v3.23.0 (2026-12-28) Minas Tirith als echter 3D-Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Nach der Probe mit Barad-dûr soll Minas Tirith als Nächstes ein echter Körper werden.
- **Warum:** Die gezeichnete Stadt war ein Kegel ohne Verbindung zum Berg und sah aus jeder Richtung fast gleich aus.
- **Änderung:**
  - Minas Tirith ist neu modelliert (`solid_city.js`), nach der Beschreibung im Buch: sieben Ringe, das Große Tor im Osten, die Tore darüber abwechselnd rechts und links, der Felskiel mit den Durchgängen, die Zitadelle mit Weißem Turm, Halle, Hof und Baum, der Garten der Heiler. Im Westen verbindet eine Schulter mit den Grabstätten die Stadt mit dem Mindolluin.
  - Nachts leuchten die Fenster (neuer Stoff im Baukasten, dazu Dach, Außenmauer, Grün und Häuser).
  - Weiter weg zeigt die Karte eine ruhigere Fassung ohne Zinnen und einzelne Häuser, sonst flimmert die Stadt.
  - Mehrere Körper können jetzt zugleich Schatten werfen, bis zu acht im Bild (`solid_layer.js`).
  - Neue Liste der Orte mit Körper (`solid_sites.js`): Danach richten sich Name, Klickfläche, Entdeckungen und Wege. Die Große Weststraße und die Küstenstraße enden am Großen Tor statt mitten in der Stadt.
  - Der Weiße Baum und der Garten der Heiler lassen sich an ihrem neuen Platz anklicken.
- **Entfernt oder reduziert:** Die gezeichnete Stadt erscheint nur noch in der Übersicht und wenn das Gelände fehlt. Banner, Wäscheleinen, Läden und Wachen der alten Nahzeichnung fehlen am Körper.
- **Geprüft:** Aus acht Richtungen im Stil Papier angesehen, Farbe und Nacht aus zwei, dazu mehrere Zoomstufen, die Belagerung und Barad-dûr. Mit dem älteren Gelände und ganz ohne Gelände geladen. Drehen um 90° an der Stadt, je zweimal gemessen: rund 25,5 ms je Bild mit Körper, 22 bis 24,6 ms ohne. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest`, `leistung` und alle 16 Schaukästen laufen durch. Nicht geprüft: Safari, iPhone, iPad, Filmmodus.
- **Offen:** Harlond und Osgiliath daneben sind weiter Zeichnungen, die Dächer des Harlond verdecken von Süden das Tor. Der Ortspunkt der Reisewege liegt am alten Platz und damit auf den Dächern. Schäden nach der Belagerung zeigt die Stadt nicht.

## v3.22.0 (2026-12-28) Probe: Barad-dûr als echter 3D-Körper

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Barad-dûr als Probe zum echten 3D-Körper machen, bevor weitere Bauten folgen.
- **Warum:** Gebäude waren räumlich aufgebaute Zeichnungen. Sie teilten sich mit den Bergen weder Tiefe noch Licht und wirkten deshalb aufgesetzt.
- **Änderung:**
  - Neuer Baukasten für Körper (`solid_kit.js`) und ein Zeichner, der sie ins Bild des Geländes setzt (`solid_layer.js`). Gelände und Körper haben einen gemeinsamen Tiefenpuffer und verdecken sich Bildpunkt für Bildpunkt.
  - Barad-dûr ist neu modelliert (`solid_tower.js`, rund 5.600 Dreiecke): Felssockel, Ringmauer mit zwölf Türmen, Kernburg mit Strebepfeilern, Schaft in drei Geschossen, sechs Nebentürme, Hörnerkrone mit Auge. Höhe und Platz sind unverändert.
  - Der Schatten des Turms wird aus Sicht der Sonne gerechnet und fällt auf Boden, Fels und den Turm selbst. Der Schein des Auges liegt auf den Hörnern.
  - Das Tor schaut nach Südsüdwesten, dort kommt die Straße an. Wege hinter einem Körper sind verdeckt, auch beim Blick nach Norden (`hires_layer.js`).
  - Der Name steht unter dem Sockel.
- **Entfernt oder reduziert:** Der gezeichnete Turm erscheint nur noch, wenn das Gelände fehlt.
- **Geprüft:** Aus acht Richtungen im Stil Papier angesehen, in Farbe und Nacht aus zwei, dazu Übersicht, Saurons Blick und der Zustand nach dem Fall. Drehen um 90° am Turm, je zweimal gemessen: 24,4 ms je Bild mit Körper, 23,8 ms ohne. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `leistung` laufen durch. Der erste Versuch zeigte gar keine Berge, weil ein Name im Shader reserviert war, das ist behoben. Nicht geprüft: Safari, iPhone, iPad, Filmmodus, Karte ganz ohne Gelände.
- **Offen:** Nur Barad-dûr ist ein Körper. Das geflügelte Untier daneben und alle anderen Orte sind weiter Zeichnungen. Der Schatten auf dem Gelände gilt bisher für einen Körper je Bild, für mehrere Orte zugleich muss das erweitert werden. Die Flammen des Auges bewegen sich nur, wenn sich das Bild ohnehin ändert. Beim Fall verschwindet der Turm ohne Einsturz.

## v3.21.0 (2026-12-28) Schicksalsberg, Wetterspitze und Hügel sind Teil des Geländes

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Barad-dûr etwas kleiner. Die ganze Karte auf Elemente durchsehen, die nicht mehr übereinanderpassen. Elemente direkt in die räumliche Karte einzeichnen, damit alles ineinander übergeht: Der Schicksalsberg wirkt wie auf eine flache Karte geklebt.
- **Warum:** Schicksalsberg, Wetterspitze und die runden Hügel der Ebene waren Zeichnungen auf dem Gelände. Die Hügel zeigten aus jeder Richtung dieselbe Seite, Licht und Schatten der Umgebung galten für sie nicht.
- **Änderung:**
  - Der Schicksalsberg ist ein Berg im Gelände, mit Krater und Rinnen (`vulkan` in `export_gebirge.py`). Lava, Ruß und die Straße sind auf seine Oberfläche gemalt (`u_paint` in `relief_layer.js`, `doomPaint` in `hires_doom.js`). Glut und Ausbruch folgen der Oberfläche (`overlay_fx.js`).
  - Barad-dûr ist gut ein Viertel kleiner und steht auf einem Felssporn des Aschengebirges (`klippen`).
  - Die Wetterspitze ist ein Berg im Gelände, der Ring von Amon Sûl liegt auf ihrem Gipfel (`SUMMITS` in `hires_worker.js`).
  - Die runden Hügel der Ebene liegen im Gelände (`huegelland`). Sie tragen die Farbe ihrer Gegend, Federstriche im Schatten und eine Linie am Kamm. Auf Wegen, Wasser und Orten bleibt der Boden flach.
  - Dol Amroth steht auf seiner Landspitze statt im Wasser, Durthang ist dunkel wie seine Umgebung.
  - `gebirge.bin` hat ein neues Feld für die Hügel. Mit einer älteren Datei zeichnet die Karte Schicksalsberg, Wetterspitze und Hügel wie bisher.
- **Entfernt oder reduziert:** Die gezeichneten Fassungen erscheinen nur noch ohne das neue Gelände.
- **Geprüft:** Gelände vollständig neu gerechnet. `rauchtest`, `befunde`, `daten`, `bilder` und `leistung` laufen durch. `karte_fest` meldete nur die gewollte Verschiebung von Dol Amroth, sie ist als neuer Stand übernommen. Rund 50 Orte aus zwei Richtungen im Stil Papier durchgesehen, danach die geänderten Stellen erneut; Schicksalsberg und Barad-dûr aus vier Richtungen, den Ausbruch einmal. Farbe und Nacht an Schicksalsberg, Wetterspitze und Pinnath Gelin. Drehen um 90° bei Minas Tirith: im Mittel 21 ms je Bild, längstes 31 ms, einmal gemessen. Alle 16 Schaukästen ohne Fehler. Rückfall mit älterer Geländedatei angesehen. Nicht geprüft: Safari, iPhone, iPad, Filmmodus, ganz ohne Geländedatei, jeder Hügel einzeln.
- **Offen:** Gebäude, Bäume, Schiffe, Figuren und einzelne Felsen wie der Carrock und die Säulen am Rauros sind weiter Zeichnungen. Auch Eorls Hügel ist noch gezeichnet. Die Entdeckungen, die in v3.20.0 hinter ihrem Ort liegen, sind unverändert.

## v3.20.0 (2026-12-28) Orte fest in der Karte, Leuchtfeuer auf eigenen Bergen, Städte im Verhältnis

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Gezeichnetes soll in der Karte sitzen, nicht daraufgesetzt wirken. Vorbild ist Cair Andros, dort stimmen die Ansichten, nur in der ersten Vierteldrehung dreht sich die Insel mit. Orte wie Minas Tirith kleiner, passend zu den Gebirgen. Die Leuchtfeuer sitzen falsch.
- **Warum:** Genau nach Norden zeigte die Karte ein flaches Bild, das sich mit der Kamera drehte, bis die räumliche Fassung fertig war. Bei allen Orten außer denen am Ufer war die Tiefe gestaucht, sie glitten beim Drehen über den Boden, Edoras zerfiel. Abtrag und Sichtgrenze nahmen den Bergen der Leuchtfeuer bis zu ihrer ganzen Höhe.
- **Änderung:**
  - Orte und Entdeckungen sind in jeder Richtung räumlich gebaut, auch nach Norden (`drawnFrom` in `view_dir.js`).
  - Orte, Dörfer und Entdeckungen liegen maßstäblich im Grundriss wie Cair Andros. Kreisrunde Anlagen wie Isengart bleiben aus jeder Richtung rund (`ROUND` in `hires_places.js`).
  - Runde Hügel sind von der Seite so breit, wie sie tief sind, und liegen nicht mehr über der Straße (`moundDeep` in `hires_space.js`).
  - 26 Orte sind kleiner, Minas Tirith etwa halb so groß. Keine Stadt überragt mehr die Gipfel. Entdeckungen in diesen Orten rücken mit (`SIZE` und `nestle` in `hires_places.js`). Die Plätze der Orte sind unverändert.
  - Jedes der sieben Leuchtfeuer hat einen eigenen Berg mit vier oder fünf Rücken, sein Gipfel liegt genau unter dem Feuer (`leuchtberge` in `export_gebirge.py`). Holzstoß und Flamme sind kleiner, der Stoß steht in einem Steinkranz.
  - Minas Tirith: Die Häuser stehen hinter den Mauern, die sieben Ringe sind wieder klar zu sehen.
- **Entfernt oder reduziert:** Die eigene Ansicht nur für Süden wird in der Karte nicht mehr gezeigt, der Schaukasten nutzt sie weiter.
- **Geprüft:** Gelände neu gerechnet, Berge der Leuchtfeuer nachgemessen (alle sieben etwa 12 Daten-Pixel hoch). `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `leistung` laufen durch. `karte_fest` schlug zuerst fehl, weil Dol Amroth verschoben war, das ist zurückgenommen. Angesehen: gut 20 Orte und alle Leuchtfeuer, meist von zwei Seiten, die Feuer brennend; Minas Tirith und Umgebung auch in Papier und Nacht. Drehen um 90° im Browser: im Mittel 20 ms je Bild, längstes 33 ms, einmal gemessen. Schaukästen: alle 16 ohne Fehler, 649 Entdeckungen auf Verdeckung geprüft. Nicht geprüft: Safari, iPhone, iPad, Filmmodus, jedes Motiv einzeln.
- **Offen:** Sieben Entdeckungen liegen fast ganz hinter ihrem Ort: Ponyschild in Bree, Mühlenrad und Gartentor in Hobbingen, Ratsrund in Bruchtal, Nest am Trollohr, Stufen am Carrock, Grotten in Helms Klamm. Barad-dûr und der Schicksalsberg sind in der Größe unverändert. Dol Amroth steht nach dem Verkleinern weiter im Wasser. Das Westtor von Moria ist von Südwesten kaum zu sehen. Glatte Felskörper und Schnee nahe der Schneegrenze wie in v3.19.0.

## v3.19.0 (2026-12-28) Runde 3: elf Gebiete zusammengeführt, gemeinsame Drehfehler behoben

- **Gebaut von:** Claude Opus 5.6 (Claude Code), elf Sessions für die Gebiete und eine für das Gemeinsame
- **Wunsch des Nutzers:** Die ganze Karte auf Unstimmigkeiten durchsehen, die Fehler an die Sessions der Bereiche geben und beheben lassen. Danach alles in die Vorschau übernehmen.
- **Warum:** Beim Drehen kippten viele Motive oder zerfielen. Ein Teil der Ursachen lag in den Bereichen, ein Teil in Dateien, die alle teilen.
- **Änderung in den Gebieten** (Einzelheiten in den Protokollen unter `nah/` und `gebirge/`):
  - Eriador, Rhovanion, Rohan und Gondor, Mordor mit Rhûn und Harad: Tore, Höhlen, Lager, Wasserfälle und Orte bleiben beim Drehen ganz. Schwanenschiff neu gezeichnet, Drache kleiner, weniger Orklager in Gruppen, Nachbardörfer mit verschiedenen Grundrissen.
  - Sieben Gebirge: Aschengebirge in Einzelberge gegliedert, Emyn Muil als Klippenzüge, Westarm des Weißen Gebirges läuft aus, Bachplatten und Kessel im Norden berichtigt, Motive sitzen an ihrer Wand.
- **Änderung im Gemeinsamen:**
  - Gruben und Risse in Mordor liegen beim Drehen am Boden, Kegel, Kran und Stollen stehen (`hires_mordor.js`, `hires_small.js`). Gruben am Hang und im grünen Núrn entfallen (`diggable` in `hires_worker.js`).
  - Flache Streu wie Heide und Pfützen wird beim Drehen nicht mehr zum senkrechten Strich (`buildDetail` in `hires_details.js`).
  - Leuchtfeuer drehen sich um den Fuß ihres Berges und stehen auch von Osten auf dem Gipfel, samt Feuer und Name (`summitUnder`, `beaconSpot`).
  - Namen an Orten richten sich nach der Seite, die man gerade sieht (`faceNames`). Gerechnet wird nur für sichtbare Orte.
  - Farben der Gebirge laufen an Grenzen weich ineinander (`soften` in `relief_layer.js`).
  - Bachbetten heben das Land neben Stufen weich an statt mit gerader Kante. `arten` ist in TERRAIN erlaubt (`export_gebirge.py`).
  - Elbenruinen, Steinriesen und die Felsen der Zwergensiedlungen bleiben beim Drehen beisammen. Der Teich am Moria-Westtor ist schmaler. Helle Felsen sind weniger blass.
  - Die Karte ist schneller bereit: Die Drehachsen der Orte werden einmal statt viermal gerechnet, die beste Seite für Namen erst nach dem ersten Bild.
  - Die Verdeckungsprüfung lässt sich auf mehrere Prozesse aufteilen (`cover` in `hires_worker.js`).
  - `tools/pakete.py` vergleicht Runde 3 mit dem richtigen Ausgangsstand.
- **Entfernt oder reduziert:** Gruben und Risse an Hängen und im Grünen, siehe oben.
- **Geprüft:** Gelände ganz neu gerechnet. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `leistung` laufen durch (Schieben 6,8 ms, Zoomen 10,9 ms im Mittel). Startzeit im gedrosselten Hintergrund-Tab im Wechsel gemessen: vorher 21,2 und 20,2 s, jetzt zweimal 13,4 s. In einem frischen Tab steht das Bild nach 4,2 s, bei der Hauptkarte (v3.8.1) nach 4,1 s, je einmal gemessen. Schaukästen: alle 16 ohne Fehler, mit Hinweisen, 649 Entdeckungen auf Verdeckung geprüft. Angesehen: Mordor, Eregion, Minhiriath, Eisenberge, Dürre Heide, Erebor, Thranduils Hallen, Nebelgebirge und Weißes Gebirge, je Stelle meist aus einer oder zwei Richtungen in Farbe, dazu Stichproben in Papier und Nacht. Nicht geprüft: Safari, echte Geräte, Filmmodus, die Bildrate der Web-Karte beim Drehen, jedes einzelne Motiv der elf Gebiete.
- **Offen:** Amon Dîn und Calenhad finden keinen Gipfel unter ihrem Feuer und stehen gedreht neben dem Berg. Fünf Entdeckungen liegen ganz oder fast ganz hinter ihrem Ort: Elbenlaternen und Ratsrund in Bruchtal, Ponyschild in Bree, Bilbos Gartentor, Nest am Trollohr. Große gemalte Felsflächen werden gedreht weiter zu glatten Körpern, wo eine Zeichnung das nicht abschaltet (`hires_rock.js`). Schnee nahe der Schneegrenze liegt nur auf den Graten. Kleine Kegel am Bergrand wirken wie Maulwurfshügel. „Berg Gundabad“ steht noch auf dem Gipfel, „Orocarni“ ist schwer zu lesen.

## v3.18.3 (2026-12-28) Durchsicht: gemeinsame Fehler

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die ganze Karte auf Unstimmigkeiten durchsehen und die Fehler beheben lassen.
- **Warum:** Einige Fehler lagen in Dateien, die alle Bereiche teilen. Die Bereiche selbst bearbeiten elf Sessions nach `bereiche/A-261228-Durchsicht Runde 3.md`.
- **Änderung:**
  - Moore im Schnee nördlich der Grauen Berge sind zugefrorene Tümpel mit dürrem Halm, ohne grünen Fleck ringsum. In der Übersicht haben sie ein eigenes Bild (`hires_marsh.js`, `lookGroup` in `hires_worker.js`).
  - Wellenlinien und feine Uferlinien stehen nur noch dort, wo wirklich ein Ufer liegt. Die leeren Ringe vor Belfalas sind weg (`wavesWithLand` in `hires_coast.js`).
  - Der Bach, der im Südosten nach Mordor fließt, ist so trüb wie der Fluss, in den er mündet.
  - Die Gegend um Thal heißt „Königreich Thal“, damit „Thal“ nicht zweimal nebeneinander steht. „Graue Berge“ steht nördlich der Kette statt auf den Gipfeln, der Hinweis auf die Großen Würmer südlich des Gebirges (`more_names.js`).
  - Ein grüner Hügel, aus dessen Grundfläche Fels ragt, wird nicht gezeichnet. Betroffen war der Emyn Muil.
  - `web/js/gebirge/README.md`: Der Abschnitt über die Nische vor Orten ist ersetzt, das Gelände ist seit v3.18.1 starr.
- **Geprüft:** `rauchtest`, `befunde`, `daten`, `bilder` und `karte_fest` laufen durch. Angesehen: Moore in Farbe, Papier und Nacht (Papier und Nacht vor der letzten Änderung am gemeinsamen Bild), Küste vor Belfalas, Emyn Muil, Hügelgräberhöhen und Rohan in Farbe, Blick nach Süden bei 4×. Nicht geprüft: `leistung.py`, die Schaukästen, der Hinweis auf die Großen Würmer am neuen Platz, Safari und echte Geräte.
- **Offen:** „Berg Gundabad“ steht noch auf dem Gipfel, „Orocarni“ ist auf dem Fels schwer zu lesen. Im hohen Norden beginnen und enden einzelne Bäche im offenen Schnee.

## v3.18.2 (2026-12-28) Hügel der Ebene wieder gezeichnet

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die ganze Karte auf Unstimmigkeiten und Fehler durchsehen und beheben lassen.
- **Warum:** Einzelne Hügel (Hügelgräberhöhen, Trollhöhen, Rohan, Braune Lande) standen als Gelände auf der Karte. In der Schrägsicht sahen sie wie abgerissene Stoffstücke aus. In Rohan und den Braunen Landen trugen sie dazu den schwarzen Fels Mordors, weil dessen Farbe zu weit reicht.
- **Änderung:** Runde Hügel zeichnet wieder `buildHill` (`hires_art.js`), sie drehen sich zum Betrachter und passen zu Grabhügeln und Bree. `export_gebirge.py` setzt nur noch die Tafelberge der Wüste als Gelände, `gebirge.bin` muss neu gerechnet werden.
- **Verworfen:** runde Kuppen als Gelände, flach (nur Flecken) und steil (eiförmig).
- **Geprüft:** Hügelgräberhöhen von Norden und Süden, Trollhöhen, Rohan, Braune Lande und Pinnath Gelin von Norden in Farbe. Rauchtest, Befunde, Daten, Bilder und Karte bestanden. Nicht geprüft: Papier, Nacht, Bildrate, Safari und echte Geräte.
- **Offen:** Weitere Funde der Durchsicht gehen an die Bereiche.

## v3.18.1 (2026-12-28) Die Berge stehen beim Drehen still

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Beim Drehen bewegten sich die Berge wie Wellen, vor allem bei Minas Tirith, Minas Morgul und in Mordor.
- **Warum:** Drei Ursachen. Berge vor einem Ort senkten sich je nach Blickrichtung und stiegen wieder auf. Licht, Flecken und Striche hingen am Bildschirm und glitten über den Fels. Und Orte drehten sich um einen Punkt, der nicht fest auf der Karte lag.
- **Änderung:**
  - Das Gelände behält immer seine Form (`relief_layer.js`).
  - Die Sonne steht auch für die Berge fest im Westen, ihre Schatten fallen nach Osten. Flecken, Schichten und Federstriche hängen am Fels.
  - Orte drehen sich um die Mitte ihres Grundrisses, und die liegt fest auf der Karte (`hires_space.js`, `hires_places.js`). Auch Namen und Klickflächen richten sich danach.
  - Fehler behoben: Minas Tirith und der Carrock haben ein eigenes Tiefenmaß, das der Shader nicht kannte. Sie drehten sich als Bild mit und sprangen beim Neuzeichnen (`hires_layer.js`, `hires_worker.js`).
- **Entfernt:** Die Senken in den Bergen vor verdeckten Orten (`opened` in `view_dir.js`). Was hinter einem Berg liegt, kann jetzt teilweise verdeckt sein, der Name bleibt sichtbar.
- **Geprüft:** Minas Tirith um 20 Grad und die Weißen Berge um 50 Grad weitergedreht ohne Neuzeichnen: kein sichtbarer Unterschied zum frischen Bild. Minas Tirith, Minas Morgul und Mordor aus mehreren Richtungen angesehen, dazu Isengart, die Übersicht und alle drei Stile. Alle 45 Orte in acht Richtungen ohne Fehler gezeichnet, 16 Schaukästen mit 0 Fehlern. Rauchtest, Befunde, Daten, Bilder, feste Karte und Leistung der Pygame-Karte bestanden. Nicht geprüft: Bildrate beim Drehen neu gemessen, echtes iPhone und iPad, Safari.
- **Offen:** Beim Blick nach Westen schaut man auf die Schattenseite der Berge, sie wirken dort dunkler.

## v3.18.0 (2026-12-28) Barad-dûr und der Schicksalsberg stehen fest

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auch die beiden Wahrzeichen Mordors sollen feste Körper sein und sich nicht mit der Kamera mitdrehen.
- **Warum:** Beide waren noch flache Bilder und zeigten aus jeder Richtung dieselbe Vorderseite.
- **Änderung:**
  - Neu: `hires_heroes.js`. Barad-dûr hat einen Sockel, einen Schaft in drei Geschossen, sechs Strebetürme und zwei gebogene Hörner. Das Auge wendet sich weiter dem Betrachter zu.
  - Der Schicksalsberg ist ein Kegel mit offenem Krater. Straße, Tür und Lavaströme sind aus der Zeichnung von Süden auf den Hang übertragen, auf der Rückseite kamen drei Lavaströme dazu (`hires_doom.js`). Die wandernde Glut folgt ihnen (`overlay_fx.js`).
  - Beide stehen auch in der Übersicht richtig (`hires_layer.js`), und ihre Namen bleiben beim Drehen am Platz.
  - Fehler behoben: Wurde die Blickrichtung sehr oft hintereinander gesetzt, arbeitete der Hintergrund-Prozess jede alte Richtung einzeln ab, und das Bild blieb minutenlang stehen. Jetzt zählt nur die neueste (`hires_worker.js`).
  - Prüfbogen: `/js/ansichten.html?was=wahrzeichen` zeigt beide aus vier Richtungen.
- **Geprüft:** Von Süden sind beide Zeichnungen Punkt für Punkt gleich geblieben. In 72 Richtungen ohne Fehler gezeichnet. Um 18 Grad weitergedreht ohne Neuzeichnen: deckungsgleich mit dem frischen Bild. Ausbruch und Fall des Turms gedreht angesehen, dazu alle drei Stile und die Übersicht. Rauchtest, Befunde, Daten, Bilder, feste Karte und Leistung der Pygame-Karte bestanden. Alle 16 Schaukästen mit 0 Fehlern. Handygröße und Filmmodus angesehen. Dauerdrehung mit rund 800 Richtungswechseln: Das Bild zieht laufend nach, längste Pause bei 7- und 16-fach 52 ms, in der Übersicht 72 ms. Nicht geprüft: echtes iPhone und iPad, Safari.
- **Offen:** Bäume, Tiere, Gestalten, Schiffe und runde Hügel wenden sich weiter dem Betrachter zu.

## v3.17.0 (2026-12-28) Die Karte steht fest, nur der Blick dreht sich

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Orte sollen sich nicht mehr mit der Kamera mitdrehen, sondern fest in der Karte stehen und von jeder Seite anders aussehen.
- **Warum:** Zwischen zwei Neuzeichnungen drehte sich jedes Bauwerk als ganzes Bild mit. Türme, Felsen und Standbilder zeigten jedem Betrachter dieselbe Vorderseite.
- **Änderung:**
  - Jeder Eckpunkt einer Wand, eines Dachs oder einer Mauer kennt seinen Platz im Grundriss. Die Grafikkarte rückt ihn beim Drehen auf der Karte weiter (`hires_space.js`, `hires_worker.js`, `hires_layer.js`).
  - Türme sind achteckige Körper mit Fenstern, Zinnen und Dach an fester Stelle (`turret` und `lathe` in `hires_solids.js`).
  - Große Felsen bekommen aus ihrem gezeichneten Umriss einen Körper mit Rippen und Rinnen (neu: `hires_rock.js`).
  - Eigene Seiten und Rückseiten: Argonath, Orthanc, Schwarzes Tor mit beiden Türmen, Carach Angren, Durthang, Umbar, steinerne Häuser in Gondor.
- **Geprüft:** Eingefroren um 15 Grad weitergedreht und mit dem frisch gezeichneten Bild verglichen: am Beispiel Dol Amroth deckungsgleich. Blick nach Norden: 728 von 729 Zeichnungen unverändert, nur Durthang hat eine andere Reihenfolge der Ebenen. Alle Orte und Funde in acht Richtungen ohne Absturz. Rauchtest, Befunde, Daten, Bilder, feste Karte und Leistung der Pygame-Karte bestanden. Alle 16 Schaukästen mit 0 Fehlern. Handygröße und Übersicht gedreht angesehen. Halbe Drehung in 4 Sekunden bei 2,5-, 7- und 16-fach: längste Pause 37 ms. Alle 80 Orte im Prüfbogen angesehen, von den Funden drei von 15 Seiten. Nicht geprüft: echtes iPhone und iPad, Safari.
- **Offen:** Bäume, Tiere, Gestalten, Schiffe, runde Hügel, Barad-dûr und der Schicksalsberg sind weiter Bilder, die sich dem Betrachter zuwenden. Auch die Tore von Moria und die Goblinhöhle zeigen von hinten nur Fels.

## v3.16.0 (2026-12-28) Drehen ohne Stocken, Ruinen und Übersicht aus jeder Richtung

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die offenen Punkte aus v3.15.0 nachbessern.
- **Warum:** Beim Drehen stand das Bild immer wieder für rund eine Viertelsekunde. Die kleinen Bilder der Übersicht zeigten immer die Südseite. Ruinen sahen von der Seite wie glatte Platten aus.
- **Änderung:**
  - `blob_protocol.js`: MapLibre holte neu berechnete Bäche über den Haupt-Prozess und las dort mehrere Megabyte ein. Das erledigen jetzt seine Hintergrund-Prozesse.
  - Während des Drehens entsteht nur ein knapper Ausschnitt, Bauten blenden auf ihre neue Seite über (`hires_layer.js`). Das Wasser wird mitten im Drehen nur alle 60 Grad neu gelegt.
  - Die Übersicht unter 3,3-fach hat eigene Bilder für acht Blickrichtungen. Sie entstehen erst, wenn man sich dreht (`hires_worker.js`).
  - Ruinenmauern bestehen aus Quadern mit abgetreppter Bruchkante, sichtbarer Dicke und Resten der Querwände (`hires_solids.js`).
  - Osgiliath: Kaimauern liegen am Ufer, die Kuppel der Sterne ist aus jeder Richtung da. Ebenso die Kuppelhalle in Annúminas, der Boden von Umbar und der Mûmak in Ithilien.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, feste Karte und Leistung der Pygame-Karte bestanden. Alle 16 Schaukästen mit 0 Fehlern. Alle Orte und Funde in acht Richtungen ohne Absturz gezeichnet. Halbe Drehung in 4 Sekunden bei 7-fach: längste Pause vorher 300 ms, danach 31 bis 47 ms, bei langsamer Drehung einmal 91 ms. Alle drei Stile gedreht in der Übersicht, dazu Handygröße und Filmmodus. In Handygröße gab es einmal eine Pause von 182 ms. Alle 80 Orte und ein Teil der Funde im Prüfbogen angesehen. Nicht geprüft: echtes iPhone und iPad, Safari, die Karte ohne `gebirge.bin`.
- **Offen:** Zwischen zwei Schritten drehen sich Bauten noch mit der Kamera mit.

## v3.15.0 (2026-12-28) Orte und Funde zeigen echte Seitenansichten

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Orte und Elemente sollen beim Drehen eine echte Ansicht von Osten, Westen und Norden zeigen. Was am Boden liegt, etwa Cair Andros, soll fest auf der Karte bleiben und sich nicht verzerren. Nichts soll wie aufgedruckt wirken.
- **Warum:** Jede Zeichnung war ein einziges Bild von Süden. Gedreht stand es immer gleich zur Kamera, auch Inseln, Mauerringe und Teiche.
- **Änderung:**
  - Neues Modul `hires_space.js`: Jede Zeichnung wird in ihre Teile zerlegt und für die Blickrichtung neu aufgestellt. Boden, Wasser und Wege liegen fest auf der Karte. Bäume, Türme und Figuren stehen aufrecht an ihrem Platz im Grundriss. Wände, Zäune und Tore drehen sich weg.
  - `hires_solids.js`: Häuser mit Giebel und Dach, Mauerringe, Bogenbrücken und Ruinen mit echten Seiten.
  - Alle 80 benannten Orte überarbeitet, viele davon von Hand, zum Beispiel Cair Andros, Edoras, Thal, Seestadt, Isengart, Dol Amroth, Carn Dûm, Dunharg und die Smials im Auenland. 649 Funde, Dörfer, Ruinen, Lager und Sümpfe folgen denselben Regeln.
  - Schlagschatten für alles, was steht. Die Sonne steht fest im Westen (`hires_layer.js`). Das Schattenbild entsteht vor der Karte, mitten im Bild kostete es rund 7 ms.
  - Die Ansicht zieht schon während des Drehens nach, nicht erst am Ende.
  - Der abgesenkte Hang vor Orten läuft rund aus statt an einer geraden Kante (`view_dir.js`).
  - Prüfbogen `/js/ansichten.html`: Orte und Funde aus vier Richtungen nebeneinander. Anleitung für neue Zeichnungen in `web/js/areas/README.md`.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder und feste Karte ohne Fehler, Leistung der Pygame-Karte bestanden (Schieben 6,66 ms, Zoomen 9,89 ms). Alle 16 Schaukästen mit 0 Fehlern. Alle Orte und Funde in acht Richtungen gezeichnet, ohne Absturz oder ungültige Punkte. Dabei fielen zwei Abstürze auf (Feuerturm, Passwacht), beide sind behoben. Von Norden gesehen, also in der bisherigen Ansicht, sind alle Punkte der Orte und Funde gleich wie in v3.14.0. Neu sind dort nur die Schatten. Alle Orte und 630 der 649 Funde im Prüfbogen aus vier Richtungen angesehen, die Funde klein. Karte gedreht in allen drei Stilen und mehreren Zoomstufen angesehen. Rechenzeit je Bild 8 bis 13 ms (Mac), v3.14.0 lag bei rund 12 ms. Nicht geprüft: echtes iPhone und iPad, Safari, die Karte ohne `gebirge.bin`.
- **Offen:** Bei schneller Drehung springt die Ansicht in Stufen von etwa 12 Grad oder mehr nach. Unter 3,3-fach zeigen die kleinen Bilder der Übersicht weiter die Südseite. Ruinen wie Tharbad und Ost-in-Edhil wirken von der Seite etwas verstreut.

## v3.14.0 (2026-12-27) Orte aus jeder Richtung sichtbar, Fels mit Absätzen und Firn

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Vorschau von v3.13.0 weiter verfeinern.
- **Warum:** Gedreht verschwanden Orte hinter Bergen, zum Beispiel Minas Tirith beim Blick nach Osten. Nah dran bestanden die Wände fast nur aus senkrechten Rillen. Beim Prüfen kamen weitere Fehler dazu, siehe unten.
- **Änderung:**
  - Vor Orten, die aus der gewählten Richtung verdeckt wären, senkt sich der Berg weich in einer runden Nische (`opened` in `view_dir.js`, `behindMountains` in `hires_worker.js`, `relief_layer.js`). Das eigene Gelände schneidet Zeichnungen nicht mehr unten ab (`hires_layer.js`).
  - Drehen mit zwei Fingern. Der Kompass dreht auch, während die Kamera dem Film folgt, vorher brach der Film die Drehung ab. Auf dem Telefon lag der Maßstab über dem Kompass, jetzt steht er darüber und ist kürzer (`view_compass.js`, `hud.css`).
  - Fels aus der Nähe: Absätze quer zum Hang, ruhige Wandstücke, Rinnen, die auf halber Höhe enden, Schuttfächer am Fuß, Firn und Gletscherspalten in flachen Schneemulden (`relief_layer.js`).
  - Einzelne Hügel und Tafelberge sind runder. Vorher waren es lange Rücken von West nach Ost, die von der Seite wie stehende Steine aussahen (`berge.py`).
- **Behoben:**
  - Die Karte meldete sich manchmal nie als fertig, dann fehlten Namen, Wege und Kamerafahrt. MapLibre zählt eine abgebrochene Anfrage weiter mit, wenn eine Quelle beim Laden ersetzt wird. `map_engine.js` startet jetzt auch ohne dieses Signal. Den Fehler gab es schon vor dem Drehen.
  - In der Übersicht lagen Schicksalsberg und Barad-dûr gedreht ein zweites Mal flach auf der Karte. Sie stehen jetzt auf (`standUp` in `hires_art.js`).
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder und feste Karte ohne Fehler, Leistung der Pygame-Karte allein gemessen bestanden (Schieben 6,76 ms, Zoomen 10,04 ms). Alle 16 Schaukästen mit 0 Fehlern. Von 37 185 Bachpunkten im Gebirge sind von Süden 144 verdeckt, keiner läuft in eine Senke. Bildrate beim Schieben vor den letzten Änderungen 60, 58 und 54 bei 5-, 12- und 20-fach, gedreht 57 bei 12-fach (Mac). Danach nur noch die Rechenzeit je Bild gemessen, weil das Fenster verdeckt war: 0,3 bis 2,5 ms mehr als v3.13.0. Angesehen: Minas Tirith, Moria, Bruchtal, Edoras, Helms Klamm, Minas Morgul und Schwarzes Tor aus anderen Richtungen, Weißes Gebirge, Nebelgebirge und Mordor nah, je ein Blick in Papier und Nacht, Film mit gedrehter Karte. Zwei-Finger-Geste und rechte Maustaste mit nachgestellten Eingaben, iPhone- und iPad-Größe im Browser. Nicht geprüft: echtes iPhone und iPad, Safari, die Karte ganz ohne `gebirge.bin`.
- **Offen:** Manche Bodenmuster schwimmen beim Drehen leicht. Kleine Entdeckungen ohne eigenen Ort können gedreht weiter hinter einem Berg liegen.

## v3.13.0 (2026-12-27) Die Karte lässt sich drehen, Berge falten sich beim Heranzoomen auf

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Mehr Unterschiede zwischen Bergen und Gebirgsketten, ab etwa 10-facher Vergrößerung immer mehr Einzelheiten, von Weitem trotzdem gut als Gebirge lesbar, und die verschiedenen Blickrichtungen jetzt schon in der Karte zeigen.
- **Warum:** Das Höhenmodell hat einen Punkt je Daten-Pixel. Nah dran war jeder Hang eine glatte Fläche. Alle Berge einer Gegend folgten derselben Bauart. Und die Karte kannte nur den Blick nach Norden, obwohl das Gelände seit v3.12.0 mehr hergibt.
- **Änderung:**
  - Drehen: Kompass über der Zoom-Leiste mit Schritten von 45 Grad, Tasten Q, E und N, rechte Maustaste zum freien Drehen. „1.0×“ und R stellen auch den Blick nach Norden wieder her. Texte auf Deutsch und Englisch (`view_compass.js`, neu).
  - `view_dir.js` (neu) sagt allen Ebenen, was auf dem Bildschirm rechts und unten ist. Vordere Berge verdecken hintere aus jeder Richtung, auch Flüsse und Wege dahinter. Burgen, Bäume und Klickflächen drehen sich um ihren Fuß zum Betrachter, Bäche und Quellen werden neu angehoben, Wasserfälle stehen dort, wo das Wasser jetzt auf uns zuläuft. Heere, Namen, Lava und Saurons Auge gehen mit.
  - `berge.py`: Fünf Bergarten statt einer (Gipfel, lange Mauer mit vielen Spitzen, Kar, Nadeln, Dom), je Gebirge anders gemischt. Hauptstöcke mit wenigen großen Bergen wechseln mit Gegenden aus vielen kleinen.
  - `relief_layer.js`: Beim Heranzoomen kommen Rinnen und Rippen in vier Stufen dazu, dann Blöcke im Schutt, einzelne Nadelbäume, Körnung und Flechten. Jeder Berg hat einen eigenen Ton. Gesteinsschichten sind wieder zu sehen, `strata`, `relief` und `grain` wirken wieder.
- **Entfernt:** Das Netz aus Fugen im Fels ist stark zurückgenommen, es sah nah dran wie Leder aus.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder und feste Karte ohne Fehler, Leistung der Pygame-Karte allein gemessen bestanden (Schieben 6,88 ms, Zoomen 10,30 ms). Alle 16 Schaukästen mit 0 Fehlern. Web-Karte beim Schieben 57, 60, 60 und 60 Bilder pro Sekunde bei 2-, 5-, 12- und 20-fach, gedreht 60, 60, 60 und 58, beim Drehen 55 bis 60 (Mac). Von 37 031 Bachpunkten im Gebirge liegen von Süden gesehen 143 hinter einem Berg, mit derselben Messung waren es vorher 141 von 36 901. Angesehen in Farbe: Nebelgebirge, Moria, Weißes Gebirge, Mordor, Blaue Berge, Eisenberge, Angmar und Orocarni, dazu Minas Tirith, Edoras, Helms Klamm und Mordor aus mehreren Richtungen, je ein Blick in Papier und Nacht. Klick auf Edoras in der gedrehten Karte. Nicht geprüft: der Film im Ablauf bei gedrehter Karte, freies Drehen mit der rechten Maustaste, iPad, iPhone, Safari und die Karte ohne `gebirge.bin`.
- **Offen:** Orte werden nur für den Blick nach Norden freigehalten. Aus anderen Richtungen können Berge davor stehen, Minas Tirith etwa verschwindet beim Blick nach Osten hinter dem Mindolluin. Auf Geräten mit Fingerbedienung dreht nur der Kompass, nicht die Zwei-Finger-Geste.

## v3.12.0 (2026-12-27) Bäche kommen aus den Bergen herunter

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Elemente wie die Höhle des Goblinkönigs nicht mehr über Gipfeln platzieren, Flüsse und Quellen besser in das Gelände einbinden und dabei schon an eine Ansicht aus verschiedenen Richtungen denken.
- **Warum:** Alle Bäche lagen auf Höhe 0 und waren nur obenauf gezeichnet. Vor Toren und Höhlen wuchs das Gelände so schnell, dass der nächste Gipfel genau unter ihnen stand. Die Höhle des Goblinkönigs fehlte ganz in der Liste der Orte, die das Gelände freihält.
- **Änderung:**
  - `export_gebirge.py`: Jeder Bach wird von der Mündung stromauf verfolgt und steigt zur Quelle hin an, zum Ursprung steiler und in Stufen. Der Talboden steigt mit. Unterhalb der letzten Straße oder des letzten Orts bleibt das Wasser auf Höhe 0, dort ändert sich für Wege, Orte und Film nichts.
  - `hires_flow.js` (neu): Bäche, Quellen und Rinnsale folgen im Browser dieser Höhe. Wo das Bett eine Stufe hat und zum Betrachter läuft, steht ein Wasserfall. Wie Höhe zu Bild wird, steht dafür nur in `onSheet`.
  - Vor Orten steigt das Gelände sanfter an, Orte aus der Detailebene zählen jetzt mit. Die Höhle des Goblinkönigs hat eine Felswand im Rücken.
  - `hires_worker.js`: Zeichnungen suchen sich einen Platz, der weder auf einem Grat noch genau über einem vorderen Gipfel liegt. Nur wenn es keinen gibt, gilt die alte, lockere Regel.
  - Entdeckungen, die ausweichen, setzen sich nicht mehr auf Orte oder andere Entdeckungen.
  - Der Abtrag durch Wasser gliedert jetzt auch die Hänge an Wegen und Flüssen, die vorher von der Seite glatt aussahen.
  - `export_gebirge.py rundblick`: Testbild eines Ausschnitts aus Süden, Westen, Norden und Osten.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder und feste Karte ohne Fehler, Leistung der Pygame-Karte allein gemessen bestanden (Schieben 6,85 ms, Zoomen 10,19 ms). Von 19 749 Bachpunkten im Gebirge liegen 35 hinter einem Berg und einer in einer Senke. Alle 16 Schaukästen am Ende mit 0 Fehlern. Der erste Durchgang fand zwei verdeckte Entdeckungen bei Dunharg und Durthang, seitdem suchen ausweichende Zeichnungen einen freien Platz. Web-Karte beim Schieben 59, 60, 60 und 60 Bilder pro Sekunde bei 2-, 5-, 12- und 20-fach (Mac), gemessen vor dieser letzten Änderung, Zeichnungen fertig nach etwa 3,7 s. Angesehen in Farbe: Nebelgebirge, Moria, Weißes Gebirge, Dunharg, Helms Klamm, Mordor, Eisenberge, Blaue Berge, dazu Weißes Gebirge in Papier und Nebelgebirge in Nacht. Rundblick aus vier Richtungen für das Nebelgebirge angesehen. Nicht geprüft: der Film im Ablauf, iPad, iPhone, Safari und die Karte ohne `gebirge.bin`.
- **Offen:** Die Karte selbst lässt sich noch nicht drehen: Zeichnungen und Beschriftung sind für den Blick von Süden gemacht. Von Norden zeigen einzelne Hänge an Flüssen noch senkrechte Riefen. Die Orocarni wirken von Weitem noch gleichmäßig.

## v3.11.0 (2026-12-27) Hohe Ketten im Kern, einzelne Berge am Rand

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Erst: zu viele zusammenhängende Ketten, zu plastisch, Elemente wie aufgedruckt, jede Bergkette soll ihren eigenen Stil haben. Nach einem Zwischenstand nur aus Einzelbergen: ein Mittelweg. Im Zentrum verbundene Ketten mit weniger grünen Tälern, nach außen immer mehr einzelne Berge, dazu die Höhe, die ein Gebirge ausmacht.
- **Warum:** Die durchgehende Fläche aus v3.10.0 hatte keine erkennbaren Berge. Einzelberge allein standen wie Kegel auf einer Wiese.
- **Änderung:**
  - `tools/web_export/berge.py` (neu): rund 33 000 Berge und Vorberge mit Gipfel, Graten und Rippen. Im Kern stehen sie dicht, höher und durch Grate verbunden, nach außen rücken sie auseinander, vor dem Gebirge stehen Vorposten.
  - `export_gebirge.py`: Zum Kern hin steigt der Boden an, Täler sind dort nur Schluchten. Danach schneidet Wasser Rinnen und Seitengrate ein, im Kern kräftig, am Rand kaum. Benannte Berge wie Caradhras behalten ihre Gestalt und überragen ihre Nachbarn, der Erebor steht allein.
  - Neun Formen, je Gebirge eine eigene: Hörner im Nebelgebirge, breite Alpen im Weißen Gebirge, verwitterte Kuppen in den Blauen Bergen, schiefe Zähne in Angmar, Zacken in Mordor, rote Tafeln in den Eisenbergen, Pultberge in den Grauen Bergen, Wände in den Orocarni, Eisberge in der Nordöde.
  - `relief_layer.js`: Umriss um jeden Berg, Dunst zwischen hinteren und vorderen Bergen, klare Töne, Federstriche die Flanken hinab, Schlagschatten auf den Boden. Schnee liegt höher und lässt steile Rippen frei.
  - `hires_worker.js`, `hires_layer.js`: Berge verdecken, was hinter ihnen steht. Was auf steilem Fels stünde, rückt an den Fuß. Der Fuß jeder Zeichnung nimmt die Farbe des Bodens an.
  - Tore, Höhlen und Wasserfälle haben einen eigenen Berg im Rücken (`ruecken`), etwa Moria, Belegost, Nogrod und Bruchtal.
  - Die Hügel der Ebene sind Gelände statt Symbole.
- **Entfernt:** gezeichnete Hügel und Tafelberge, die alte Berechnung einer durchgehenden Gebirgsfläche.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder und feste Karte ohne Fehler, Leistung der Pygame-Karte allein gemessen bestanden (Schieben 6,85 ms, Zoomen 10,15 ms). Alle 16 Schaukästen mit 0 Fehlern, Sichtbarkeit für alle in einem Durchgang gerechnet. Web-Karte beim Schieben 54, 60, 60 und 60 Bilder pro Sekunde bei 2-, 5-, 12- und 20-fach (Mac), Zeichnungen fertig nach etwa 3,7 s. 98 von 5877 Wegpunkten lägen hinter einem Berg, Wege werden aber obenauf gezeichnet. Angesehen in Farbe: alle sieben Gebirge, Harad und die wichtigsten Orte an den Bergen, dazu Nebelgebirge in Papier, Weißes Gebirge in Nacht, die Gefährten am Caradhras und in Moria. Nicht geprüft: der Film im Ablauf, iPad, iPhone, Safari und die Karte ohne `gebirge.bin`.
- **Offen:** Die Orocarni wirken von Weitem noch gleichmäßig. Einzelne Tore und Wasserfälle im Fels könnten enger sitzen, etwa am Hohen Pass. Rote Gesteinshaufen in den Eisenbergen wiederholen sich.

## v3.10.0 (2026-12-27) Runde 2: Berge mit Gestalt, Ketten, Täler, Flüsse

- **Gebaut von:** Claude Opus 5.6 (Claude Code), elf Sitzungen auf `runde2/*`, zusammengeführt von einer zwölften
- **Wunsch des Nutzers:** Vor dem Übernehmen soll jede Sitzung nacharbeiten, was das neue Gelände verändert hat: einzelne Berge, verbundene Ketten, Täler, Flüsse, die in den Bergen entspringen und sich ihr Tal suchen. Was schon zu sehen ist, soll besser in Berge und Karte eingebunden und schöner gezeichnet sein.
- **Warum:** Die Ketten bestanden aus vielen kleinen, ähnlichen Graten, viele Bäche begannen an glatten Hängen, und etliche Orte und Motive brachten noch eigene Kulissenfelsen mit.
- **Änderung:**
  - Gelände aller Gebirge neu geformt: wenige große Züge mit Knicken, Sätteln und Pässen, benannte Berge mit eigener Gestalt (Caradhras, Celebdil, Fanuidhol, Methedras, Gundabad, Erebor, Dolmed, Rerir, Starkhorn, Dwimorberg, Mindolluin und andere), Quellen in einem Talschluss.
  - Bruchtal, Helms Klamm, Dunharg, Dunkles Tor, Edoras, Schwarzes Tor, Cirith Ungol, Minas Morgul, Carn Dûm, die Tore von Moria und viele Motive stehen am wirklichen Hang. Talböden und Ufer sind belebt. Einzelheiten in den Protokollen unter `nah/` und `gebirge/`.
  - Gemeinsam: Dörfer, Ruinen und Lager rücken von steilen Hängen ins Tal. Hügelsymbole und Findlinge entfallen im Gelände, Hügel auch auf Bächen, dazu Geröllreihen und Birken im Fels.
  - Die Hallen von Moria öffnen sich nur vom 13. bis 15. Januar, solange die Gefährten darin sind. Sonst verdecken sie die drei Gipfel nicht mehr, nur ein schwacher Umriss bleibt.
  - Neue Namen in `web/js/more_names.js`: Celebdil, Fanuidhol, Carnen. Caradhras und Methedras stehen am Gipfel.
  - Isenmünde und Durthang wachsen aus Fels in Hangfarbe. Schattenseiten sind aus der Nähe heller, der Fels in Angmar ist grau statt violett.
- **Entfernt:** eigene Kegel, Kuppeln und Felsplatten vieler Motive, doppelte Motive (Rosen am Weg, Eber, Nordtreppe am Rauros, Trollhöhle, Streit unter Orks und andere, siehe Protokolle).
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder und feste Karte ohne Fehler, Leistung der Pygame-Karte allein gemessen bestanden (Schieben 7,13 ms, Zoomen 10,74 ms). Alle 16 Schaukästen mit 0 Fehlern, danach nur zwei doppelte Motive gestrichen. Web-Karte beim Schieben 58 bis 60 Bilder pro Sekunde bei 2-, 5-, 12- und 20-fach (Mac), Zeichnungen fertig nach etwa 3,7 s, rund 85 550 Objekte. Angesehen: die Übergänge zwischen den Gebieten in Farbe, Nebelgebirge in Papier, Weißes Gebirge in Nacht, die Hallen von Moria an Tag 0 und 113. Nicht geprüft: der Film durch das neue Gelände, iPad, iPhone, Safari und die Karte ohne `gebirge.bin`.
- **Offen:** Lange, gleichmäßige Rippen an geraden Ketten, vor allem im Fernen Harad (5440/3040). Einige Quellen ohne Talschluss. Mordor braucht im Graben noch weniger Grün. Kleinere Wünsche der Sitzungen stehen in den Protokollen.

## v3.9.0 (2026-12-27) Berge schräg von vorn, von Wasser geformt

- **Gebaut von:** Claude Opus 5.6 (Claude Code), dazu die elf Zweige `nah/*` und `gebirge/*` ihrer Sitzungen
- **Wunsch des Nutzers:** Die Berge wirkten wie geflossenes Harz mit aufgesetzten Elementen, halb realistisch und halb gezeichnet. Sie sollen aussehen wie echte Gebirge auf Satellitenbildern und wie die gezeichneten Vorbilder, leicht schräg von vorn statt von oben, und Orte und Elemente sollen in die Bergketten eingebettet sein. Das ist zugleich eine Vorstufe für eine 3D-Karte.
- **Warum:** Die Formen kamen aus Rauschen auf einem groben Höhenmodell, darum fehlten Grate und Täler. Die Berge waren von oben gezeigt, alles andere schräg von vorn.
- **Änderung:**
  - `tools/web_export/export_gebirge.py` (neu): Flüsse tragen das Höhenmodell ab, so entstehen Kämme, Seitengrate und Täler. Flüsse, Wege und Orte liegen fest im Talgrund und werden nicht verdeckt. Mindolluin, Erebor, die Gipfel über Helms Klamm, der Sattel von Tarlangs Hals und die Leuchtfeuer-Berge sind echtes Gelände.
  - `web/js/relief_layer.js`: neu geschrieben. Jeder Punkt rückt um seine Höhe nach oben, vordere Kämme verdecken hintere. Der Grundriss der Karte bleibt gleich, Wege, Flüsse und Filmstrecken liegen unverändert.
  - `web/js/hires_worker.js`: Bäume, Felsen, Dörfer und Entdeckungen stehen auf dem Hang. Was hinter einem Kamm läge, rückt an die nächste sichtbare Stelle oder fällt weg.
  - Gezeichnete Felsen nehmen die Farbe des Hangs an, ihr Fuß läuft in ihn aus. Die Gebirge Mordors sind höher und dunkler, Emyn Arnen ist grün.
  - Jeder Bach gräbt sein eigenes Tal: an der Quelle eine enge Kerbe mit Talschluss, flussab ein weiter Grund.
  - `TERRAIN` kennt benannte Berge (`spitze`), Höhe je Gegend (`hoch`) und Eigenart (`art`). `export_gebirge.py teil` rechnet einen Ausschnitt in Sekunden, `quellen` findet Bachanfänge ohne Hang darüber. Arbeitsordner schreiben in ihr eigenes `.gelaende/`, das `web/server.py` bevorzugt.
  - Regeln und Aufträge für Runde 2 der elf Sitzungen in `gebirge/`.
- **Entfernt:** gezeichnete Kulissenberge hinter Minas Tirith, Helms Klamm, Edoras, Isengart, Bruchtal, Minas Morgul, den Toren von Moria, der Goblinstadt, an Tarlangs Hals und unter den Leuchtfeuern, der gezeichnete Erebor, `relief_shape.js`, `export_relief.py`.
- **Geprüft:** Rauchtest, Befunde, Daten und feste Karte ohne Fehler, Bilder vor den letzten Feinheiten der Web-Zeichnungen ohne Fehler, Leistung der Pygame-Karte allein gemessen bestanden (Schieben 6,77 ms, Zoomen 9,99 ms). Alle 16 Schaukästen mit 0 Fehlern. Web-Karte beim Schieben rund 60 Bilder pro Sekunde bei 2-, 5-, 12- und 20-fach (Mac), Zeichnungen fertig nach etwa 3,6 s. Angesehen: alle sieben Gebirge in Farbe, in Papier die Übersicht und das Nebelgebirge, in Nacht nur der Norden. Nicht geprüft: iPhone, iPad, Safari, der Filmmodus über den neuen Bergen, die Karte ohne `gebirge.bin`.
- **Offen:** Die Karte braucht `gebirge.bin` (gepackt etwa 14 MB), einmal `export_gebirge.py` laufen lassen. Ohne die Datei fehlen den oben genannten Orten ihre Berge. Einzelne Motive bringen noch einen eigenen Felsen mit, etwa der Kaltdrache in den Grauen Bergen. Die Wünsche der elf Sitzungen an das Gemeinsame sind noch offen.

## v3.8.1 (2026-12-27) Fels aus der Nähe, weicher Gebirgsrand

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Gebirge mit echten Zügen und Tälern, die nicht gezeichnet wirken.
- **Warum:** Die sieben Gebirgs-Sitzungen meldeten dieselben Schwächen am gemeinsamen Gelände: fast schwarze Schatten und Schlieren ab 10-fach, schwarze Stufen am Rand der Gebirge, schmale Täler ohne eigene Farbe.
- **Änderung:**
  - `web/js/relief_layer.js`: Hang und große Rippen werfen den Schatten, feine Kanten zeichnen nur noch darin. Schatten nah dran heller, Schichtstreifen ab 7-fach leiser, weiche Übergänge für Matten und Wald, Raster der Teilstücke 16 statt 32 Daten-Pixel.
  - `web/js/relief_shape.js`: Kämme leicht gerundet.
  - `tools/web_export/export_relief.py`: Das Umland behält seine Höhe, weit weg von Gebirgen nur grob. `relief.bin` ist gepackt rund 9 statt 7 MB groß.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder und feste Karte ohne Fehler, Leistung allein gemessen bestanden (Schieben 6,90 ms, Zoomen 10,43 ms). Angesehen auf einer Vorschau zusammen mit den noch nicht übernommenen elf Zweigen, vor allem in Farbe, je einzelne Ausschnitte in Papier und Nacht. Nicht geprüft: iPhone, iPad, Safari, Bildrate der Web-Karte.
- **Offen:** Ab etwa 20-fach bleibt der Fels weich. Der Bergboden der Ettenöden endet im Westen noch sichtbar.

## v3.8.0 (2026-12-27) Echte Bergzüge und Täler

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Gebirge sollen echte Bergzüge und Täler zeigen und nicht gezeichnet wirken, im Sinne Tolkiens und seiner Karten. Der eigene Stil je Gebirge bleibt, dazu mehr Abwechslung. Sieben Sitzungen übernehmen je ein Gebirge.
- **Warum:** Gebirge bestanden aus vielen einzeln gezeichneten Bergen. Aus der Nähe wirkten sie wie aufgestellt, Kämme und Täler fehlten.
- **Änderung:**
  - Neues Gelände (`relief_layer.js`): Kämme, Seitengrate, Täler und Rinnen aus dem Höhenmodell der Kartendaten, Licht von links oben, dunkle Schattenseite wie auf den Buchkarten, dazu feine Tuschestriche. Fels, Schutt, Matten, Wald und Schnee richten sich nach Höhe und Steilheit. Gilt in Papier, Farbe und Nacht.
  - Export `tools/web_export/export_relief.py` schreibt `relief.bin` und `rock.bin`, Teil von `build_all.py`.
  - Ein Ordner je Gebirge in `gebirge/` mit Umriss, Gestein, Teilstücken, geformtem Gelände, eigenen Gipfeln und Motiven (`web/js/gebirge/README.md`). Formen und Umrisse aus `hires_mountains.js` und `ranges.js` sind dorthin umgezogen.
  - Wald, Hügel und Felder stehen nicht mehr im hohen Fels, Trampelpfade weichen ihm aus (`hires_worker.js`).
  - Regeln, Aufträge und Protokolle in `gebirge/`, eigene Ordner und Prüfung über `tools/pakete.py`, Schaukasten je Gebirge.
- **Entfernt oder reduziert:** Die namenlosen gezeichneten Berge erscheinen nicht mehr, wenn das Gelände geladen ist. Benannte Berge bleiben. Dadurch rund 71 000 statt 93 000 Objekte.
- **Geprüft:** `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` bestanden. `leistung.py` zusammen mit den anderen Tests zu langsam (Schieben 10,45 ms), allein bestanden (7,84 ms, Zoomen 12,20 ms). Web-Karte im eingebauten Browser rund 60 Bilder je Sekunde bei 5- und 16-fach im Nebelgebirge. Angesehen bei 0,75- bis 23-fach: Nebelgebirge, Weißes Gebirge, Mordor, Graue Berge, Eisenberge, Blaue Berge, Emyn Muil, in Farbe, teils in Papier und Nacht.
- **Offen:** Benannte Berge stehen noch als Zeichnung auf dem Gelände, Emyn Muil und Eisenberge wirken flach. Das übernehmen die sieben Sitzungen. Ab etwa 20-fach wird der Fels abstrakt. Wer ältere Kartendaten hat, braucht einmal `export_relief.py`, sonst bleiben die Berge gezeichnet (dieser Rückfall ist nicht getestet). iPhone, iPad und Safari nicht geprüft, `relief.bin` ist 29 MB groß (übertragen etwa 7 MB).

## v3.7.0 (2026-12-26) Zoom bis 24-fach, Stufe für Nahaufnahmen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Weiter hineinzoomen können und dort noch kleinere Elemente zeigen. Dafür die Karte wie früher in vier Bereiche teilen: Je eine Opus-Sitzung sucht Fehler in ihrem Gebiet, bindet Vorhandenes besser ein und zeichnet Neues, treu nach Tolkien und mit eigener Kreativität.
- **Warum:** Der Zoom endete bei 16-fach, die feinste Stufe begann bei 11-fach. Noch näher wirkten Boden und Bäche glatt.
- **Änderung:**
  - Zoom bis 24-fach (`proj.js`), neue Detailstufe 6 ab 16-fach (`hires_details.js`, `hires_layer.js`, `areas/check.js`), Anzeige „Nahaufnahme“ ab 14-fach (`i18n.js`).
  - Boden (`ground_layer.js`): kurzer Rasen und Kiesel, die erst nah dran erscheinen. Bäche (`map_styles.js`): Uferkante und Lichtstreifen ab etwa 14-fach.
  - Grundlage für die vier Bereiche: `areas/<bereich>/nah.js` nimmt Neues auf und kann Vorhandenes ändern oder streichen, auch aus Paketen (`areas/index.js`). Neue Streu-Elemente verschieben die vorhandenen nicht. Schaukasten mit `&neu` zeigt nur das Neue (`bereich.html`).
  - Regeln, Aufträge und Protokolle in `nah/`, eigene Ordner und Prüfung über `tools/pakete.py`, Übersicht in `tools/modelle.py`.
  - Pfeile mit zerbrochenem Bogen (`pakete/stimmung/nah.js`) neu gezeichnet, sie sahen aus der Nähe wie Gesichter aus.
- **Geprüft:** `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `pruefen` bestanden. `leistung.py` allein: Schieben 6,58 ms, Zoomen 9,83 ms im Mittel. Alle neun Schaukästen melden 0 Fehler. Stufe 6, Ändern und Streichen mit Testeinträgen ausprobiert und wieder entfernt. Bei 20- bis 24-fach angesehen: Auenland, Rohan, Anfalas, Emyn Muil, Schicksalsberg, Rand von Mordor, Nebelgebirge, je in einem oder zwei Stilen. Handyformat nur im eingebauten Browser. Karte bereit nach rund 1,9 s.
- **Offen:** Stufe 6 ist noch leer, die vier Sitzungen füllen sie. Viele ältere Zeichnungen wirken bei 24-fach noch glatt, auch das ist Teil der Aufträge. Safari, echtes iPhone und iPad sowie große Fenster nicht geprüft.

## v3.6.1 (2026-12-26) Ganze Küste aufgeräumt, Wetterspitze hebt sich ab

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die gesamte Küste noch einmal prüfen, weil weiter einzelne Elemente deplatziert sind. Die Wetterspitze soll sich vom Grün der Umgebung abheben und selbst weniger grün sein.
- **Warum:** v3.6.0 prüfte nur einen Punkt am Fuß, nicht die ganze Grundfläche, und keine Bäche. Berge, Eisschollen und die Gruben in Mordor wurden gar nicht geprüft.
- **Änderung:**
  - Grundfläche (`hires_worker.js`, `hires_coast.js`): Dörfer, Ruinen, Felder, Sümpfe, Oasen, Dünen und Gruben brauchen für ihre ganze Grundfläche trockenen Boden, möglichst auch abseits der Bäche. Baumkronen hängen kaum noch über Wasser. Was keinen Platz findet, entfällt.
  - Fischerdörfer in Gondor (`areas/gondor/villages.js`, `pakete/stimmung/doerfer.js`): Kaimauer oder Bootsstrand direkt am Ufer. Ohne Wasser in der Nähe stehen dort Dörfer wie im Binnenland, ohne Boote. Gerückte Dörfer überdecken sich nicht, der Wald macht ihnen Platz.
  - Berge auf kleinen Inseln werden kleiner, bis sie darauf passen. Eisschollen treiben nur noch im Wasser. Strandgut liegt am Spülsaum.
  - Wellenringe ohne Insel darin entfallen. Im Núrnen-Meer keine hellen Zacken mehr an den Flussenden, Tiefenlinien nur noch, wo es breit ist (`map_styles.js`).
  - Einzelne Stellen: Netzfischer und Küstenfeuer in Belfalas versetzt, Ufersteine in Dol Amroth angepasst.
  - Wetterspitze (`areas/eriador/places.js`): graubrauner Fels statt grünem Hang, Moos und Gras nur am Fuß, dunkler Saum in der Ebene, etwas größer.
- **Entfernt oder reduziert:** der orange Fahrweg in Dol Amroth, lose Wellenringe, Symbole ohne trockenen Platz.
- **Geprüft:** `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `pruefen` bestanden. `leistung.py` allein: Schieben 7,09 ms, Zoomen 10,49 ms im Mittel. Alle neun Schaukästen melden 0 Fehler. Küsten im eingebauten Browser in Farbe abgefahren, Lindon bis Umbar meist bei 7- bis 10-fach, der Rest bei 4- bis 7-fach. In Papier und Nacht nur die Wetterspitze und die Anduin-Mündung. Karte bereit nach 1,7 s. Eine Zwischenfassung brauchte 3,3 s, die Ursache ist behoben.
- **Offen:** Safari, echtes iPhone und iPad sowie große Fenster nicht geprüft. Die fernen Küsten nicht aus der Nähe angesehen, dort können einzelne Kleinigkeiten bleiben.

## v3.6.0 (2026-12-26) Saubere Küsten, ruhigere Berge

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Küstenlinien prüfen: Bäume stehen im Wasser, Anbauten folgen nicht der Küste, Flüsse haben eine Grenze vor dem Meer. In den Bergen weniger Striche, dafür gezielte, die mehr Abwechslung bringen.
- **Warum:** Ob etwas im Wasser steht, wurde auf einem groben Raster und an der Bildmitte statt am Fuß geprüft. Die Uferlinie lief quer über jede Bachmündung. Die Kais von Forlond und Harlond folgten von Hand gesetzten Linien neben der Küste. Auf jedem Berg lagen bis zu 90 zufällige Federstriche und dazu eine gleichmäßige Schraffur.
- **Änderung:**
  - Küste (neu `hires_coast.js`, `hires_worker.js`, `hires_layer.js`, `map_styles.js`): Wasserprüfung an der gezeichneten Uferlinie. Bäume, Büsche, Dörfer und Streu-Elemente, deren Fuß im Wasser stünde, rücken ans Ufer oder entfallen. An den Mündungen öffnet sich die Uferlinie trichterförmig. Bäche wachsen im nahen Zoom mit.
  - Quellen (`hires_springs.js`): keine mehr an Bachmündungen im Meer.
  - Häfen (`areas/eriador`, `areas/gondor`): Kais von Forlond und Harlond in Lindon auf der Uferlinie der Karte, Ufersteine in Dol Amroth versetzt, der Steg von Lond Daer reicht in den Fluss. Fischerdörfer mit Kaimauer rücken ans Wasser. Findet sich kein Platz, werden sie zum Bootsstrand.
  - Berge (`hires_fine.js`, `hires_mountains.js`, `hires_layer.js`): je Berg meist ein bis drei Motive aus Rinne, Strichbündel, Absätzen und Rippe, der Rest der Flanke bleibt frei. Größere, weniger Nebenflächen. Umriss läuft am Hang dünner aus. Schraffur nur noch in einzelnen Nestern.
- **Entfernt oder reduziert:** die 90 Federstriche je Berg, die durchgehende Schraffur auf Fels, gut die Hälfte der Rinnen und Rippen.
- **Geprüft:** `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `pruefen` bestanden. `leistung.py` allein: Schieben 8,29 ms, Zoomen 10,66 ms im Mittel. Alle neun Schaukästen melden 0 Fehler. Im eingebauten Browser in Farbe angesehen: Lindon, Eryn Vorn, Lond Daer, Forochel, Belfalas, Anduin-Delta, Umbar, Núrnen, Annúminas, Tharbad, Seestadt sowie Nebelgebirge, Weißes Gebirge, Blaue Berge, Erebor und Mordor. In Papier nur Lindon und Lamedon, in Nacht nur das Nebelgebirge. Karte bereit nach 1,5 bis 1,8 s, einmal 3,6 s.
- **Offen:** Safari, echtes iPhone und iPad sowie große Fenster nicht geprüft. Nicht jede der rund 845 Mündungen einzeln angesehen. Bei sehr nahem Zoom bleibt am Zusammenfluss bei Edhellond ein kurzer Uferstrich im Wasser.

## v3.5.0 (2026-12-26) Quellen, Wetterspitze und Graue Anfurten

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Elemente noch besser einbinden, sauberer Übergang von der Quelle zum Fluss, mehr verschiedene Elemente. Bereich Wetterspitze samt dem fremd wirkenden Element rechts davon überarbeiten, flackernde Steine beheben, Graue Anfurten elbischer und ohne komische Dächer, nichts soll durch seinen Schatten schweben.
- **Warum:** Quellen lagen in einer anderen Ebene als die Flüsse, mit fester Größe und eigener Farbe. Bei Steinhaufen lagen alle Umrisse unter allen Flächen, deshalb schnitten sich die Steine gegenseitig. Weiche Schatten waren neben dem Fuß am dunkelsten statt am Fuß.
- **Änderung:**
  - Quellen (`hires_springs.js`, `map_styles.js`): Rinnsale liegen in denselben Ebenen wie die Bäche und haben bei jedem Zoom deren Farbe und eine passende Breite. Fünf Formen, dazu Steine, Schilf und Moos.
  - Schatten (`hires_fine.js`, `hires_worker.js`, `hires_stamps.js`, `hires_grounding.js`, `hires_fields.js`): am dunkelsten am Fuß, kürzer, bei Obstbäumen am Stamm. Findlinge stehen im Gras.
  - Steine und Mauern (`hires_kit.js`, neu `hires_masonry.js`): Steinhaufen von hinten nach vorn geschichtet, verwittertes Mauerwerk mit unebener Krone.
  - Wetterspitze und Ruinen (`places.js`, `doerfer.js`, `verteilung.js`): breiter Kegel mit Felsbändern und dem niedrigen Rest von Amon Sûl. Neue Grundmauern, Turmstumpf und gestürzte Säulenreihe.
  - Graue Anfurten (`hires_elves.js`, `places.js`): schlanke Bogenhallen mit silbernen Dächern und Blattgiebeln, Rundbauten mit Knospendach, Lichttürme, Hafentor, Terrassen und Círdans zweistöckige Halle. Forlond, Harlond und die Dörfer in Lindon nutzen dieselben Bauformen, die Dörfer jetzt in sechs statt drei Varianten.
  - Neue Elemente (`gelaende.js`): Felsnasen, alte Wälle, altes Pflaster, Kopfweiden, Birken, Ginster, Weißdorn, Wacholder, Feldhecken und Binsen, je nach Gegend.
  - Heide, Mooraugen, Dornenhecken und der Salzsumpf in Enedwaith ohne harte Ränder.
- **Entfernt oder reduziert:** die weiße Statue rechts der Wetterspitze, die zusätzlichen Schatten unter Orten, die alten Lindon-Dächer, die goldenen Kugelbäume in Harlond.
- **Geprüft:** `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `pruefen` bestanden. `leistung.py` allein: Schieben 7,37 ms, Zoomen 11,01 ms im Mittel. Im eingebauten Browser Wetterspitze und Graue Anfurten in Farbe, Papier und Nacht angesehen, dazu Auenland, Lindon, Enedwaith, Rohan, Lebennin und das Gebiet östlich von Mordor nur in Farbe. Alle neun Schaukästen melden 0 Fehler. Danach nur noch die Bäume in Harlond getauscht und dort nachgesehen. Karte bereit nach 1,5 bis 2,2 s.
- **Offen:** Safari, echtes iPhone und iPad sowie große Fenster nicht geprüft. Mehrere neue Gehölze liegen über dem Richtwert für Punkte. Einzelne Büsche können noch einen schmalen Bach berühren.

## v3.4.0 (2026-12-26) Alles sitzt im Gelände

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Alle Elemente sollen sich noch besser in die Karte einfügen.
- **Warum:** Häuser und Ruinen standen mit gerader Unterkante ohne Schatten auf dem Boden. Weiß und Rot leuchteten in jeder Gegend gleich grell, Berge, Felder und Dünen endeten mit harten Kanten, Bäche begannen abrupt, und Zäune oder Tränken standen mitten im Nirgendwo.
- **Änderung:**
  - Neu `web/js/hires_grounding.js`: Zu jeder fertigen Zeichnung eines Bauwerks kommen Schlagschatten je Grundmauer, Erde und Gras am Sockel und ausgetretener Boden ringsum. In Wüste und Asche sind es Sand und Schlacke statt Gras, über Wasser entfällt es. Die Zeichnungen der Pakete bleiben unverändert.
  - Fußpfade führen von Dörfern und Höfen zur nächsten Straße, wenn weder Wasser noch Berge dazwischenliegen.
  - Bäche beginnen als dünne Rinnsale in feuchtem Grund, manche mit Tümpel. Bittere Bäche in Mordor bleiben ohne Quelle.
  - `regions.js`: Mauern, Stroh, Holz und Dächer nehmen einen Hauch der Farbe ihrer Gegend an.
  - Bergfüße laufen länger aus, Felder haben runde Ecken und einen weichen Saum, Dünen sind zarter, Oasen haben einen grünen Saum, Wasserfälle und Dorfwege weiche, ungleiche Ränder.
  - In Mordor wird heller Lehm zu Asche. Bei Nacht sind Wiesen und Hügel dunkler.
  - Neues Feld `by` für Streu-Elemente: Zäune, Mauern, Tränken, Körbe, Bienenstöcke und Hackklötze stehen bei Höfen und Feldern, Wegsteine, Pfützen und Feuerstellen am Weg.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, feste Karte und `tools/pruefen.py` bestanden. Der Tempo-Test der Pygame-Version fiel unter Volllast einmal durch und bestand allein gemessen (7,3 ms Schieben, 10,8 ms Zoomen). Alle neun Schaukästen ohne Fehler, die Sichtbarkeitsprüfung wurde nicht abgewartet. Im Browser angesehen: Bree, Auenland, Eregion, Bruchtal, Düsterwald, Erebor, Rohan, Lebennin, Minas Tirith, Mordor und Harad in Farbe, einzelne davon in Papier und Nacht, dazu Handy-Größe und der Anfang des Film-Modus. Start 3,7 s, Bildzeit an drei Stellen 16,7 ms, Düsterwald in Handy-Größe 0,67 Mio. Dreiecke. Nicht geprüft: Safari, echtes iPhone und iPad, sehr große Fenster.
- **Offen:** Der Schaukasten zeigt die Zeichnungen noch ohne die neue Erdung.

## v3.3.0 (2026-12-26) Stimmung je Gegend, mehr Abwechslung, Nahbereich bis 16×

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Mehr Abwechslung und Einzelheiten auf der ganzen Karte. Gegenden dürfen auch düster werden, damit die Karte lebendig wirkt. Dazu schwache Motive nacharbeiten und das Tempo verbessern.
- **Warum:** Landschaft und Dörfer wiederholten sich, zwischen 10× und 16× kam nichts Neues dazu, und alle Gegenden hatten fast dasselbe Licht.
- **Änderung:**
  - `web/js/moods.js`, `web/js/mood_layer.js` (neu): eigenes Licht und eigene Luft für rund 45 Gegenden. Nebel über den Hügelgräbern, Schnee in Angmar, Asche in Mordor, Dunkel im Düsterwald und um Dol Guldur, helles Licht in Lórien. Schalter ist die vorhandene Ebene „Atmosphäre“.
  - `web/js/pakete/stimmung/` (neu): über 100 Streu-Elemente nach Gegend, etwa Totholz, Heide, Moor, Findlinge, Krähenbäume, Schlacke und Spalten. Ab 11× Wegsteine, Zäune, Hasen, Pfützen, Spuren und Pilze (neue Stufe 5).
  - Neue Dörfer und Ruinen für Rohan, Gondor und Arnor, Einzelhöfe, Gasthof und Köhler in Eriador. `verteilung.js` legt fest, welche Fassung wo steht, damit Nachbarn verschieden aussehen.
  - `web/js/pakete/feinschliff/`: Weiße Steine jetzt als gepflasterter Anleger mit Stufen und Leuchten, Gartenwall und Spuren bei Gundabad größer. Die fünf Zwergenorte der Eisenberge haben je einen eigenen Grundriss, neu ist der Steinbruch.
  - `web/js/hires_details.js`: Streu-Elemente verteilen sich in lockeren Gruppen (`apart`) und dürfen auf Wunsch im Wald stehen (`wood`).
  - `web/js/hires_stamps.js`, `hires_worker.js`: Übersichtsbilder werden mit weniger Aufwand gemalt. Die Speichergrenze für große Ausschnitte greift jetzt auch im dichten Düsterwald.
- **Geprüft:** Angesehen im Browser der Claude-App am Mac: 15 Gegenden zwischen 1× und 16×, die meisten in Farbe, dazu vier Ansichten in Papier und Nacht, zwei in iPhone-Größe und der Film-Modus bis zur Szene in Isengart. Start im normalen Fenster 3,9 statt 4,3 Sekunden (gleiches Fenster, vor und nach der Optimierung). Düsterwald bei 5× in iPhone-Größe 0,79 statt 1,2 Millionen Dreiecke. 9 bis 16 ms je Bild an sechs Stellen, die Licht-Ebene kostet keine messbare Zeit. Die Luft-Leinwand wurde nicht einzeln gemessen. Alle neun Schaukästen 0 Fehler. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden. Nicht geprüft: Safari, echtes iPhone und iPad, Fenster über 1100 Pixel Breite, Sichtbarkeits-Prüfung im Schaukasten.
- **Offen:** Orte und Zeiten der Szenen sind unverändert, der Abgleich von Film und Karte läuft getrennt. Einige neue Zeichnungen (Farn, Einzelhöfe) haben mehr Punkte als der Richtwert im Schaukasten.
## Film-Abgleich v3.7.0 (2026-12-26) Banner bleiben beim Zoomen stehen, mehr Krieger aus der Nähe

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Beim Rauszoomen wanderten die Flaggen nach hinten, das wirkte falsch. Beim Reinzoomen sollen die Einheiten mehr werden.
- **Warum:** Eine Kolonne hatte immer gleich viele Reihen mit festem Abstand auf dem Bildschirm. Beim Rauszoomen wurde das Heer dadurch auf der Karte länger, und die Banner rutschten mit.
- **Änderung:** `web/js/armies.js`: Länge und Breite der Kolonnen liegen auf der Karte fest, ebenso die Plätze der Banner. Wird es eng, blendet jedes zweite Banner aus. Beim Heranzoomen kommen Reihen und Nebenreihen dazu.
- **Geprüft:** Bei acht Zoomstufen gemessen, Isengarts Marsch und Ritt der Rohirrim: Die Banner bleiben am selben Ort, die Zahl der Krieger im Bild steigt von 33 auf 215 und von 23 auf 307. Den Ritt der Rohirrim in drei Zoomstufen angesehen. rauchtest, befunde, daten, karte_fest, film_szenen, bilder und leistung bestanden. Die Heere brauchen im Mittel unter 1 ms je Bild, einzelne Bilder bis 12,5 ms. Nicht geprüft: echtes iPad und iPhone.
- **Offen:** Weit draußen sind Kolonnen kürzer als vorher und teils vom Zeichen der Anführer verdeckt.

## Film-Abgleich v3.6.0 (2026-12-26) Rückzüge auf Wegen, Heere meiden Berge, Totenheer am Westufer

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Rückzüge und Anmärsche sollen Wege nehmen, die man wirklich wählen würde, und nicht durch Berge führen. Die Toten sollen am Westufer des Anduin an Land gehen. Dazu noch mehr Abwechslung in den Einheiten.
- **Warum:** Geschlagene Heere liefen sternförmig auseinander. Die Toten griffen vom Ostufer aus an und querten den Strom. Mordors Heere kürzten neben der Straße ab, eines über einen Berg. An der Hornburg stand Isengarts Heer auf dem Burgberg, und Éomers Reiter stürmten über den Fels.
- **Änderung:**
  - `web/js/armies.js`, Rückzug: Vom Pelennor geht es über Osgiliath auf die Morgulstraße, am Schwarzen Tor durch das Tor nach Udûn. Isengarts Reste fliehen aus dem Tal nach Norden in den Wald, wie in der erweiterten Filmfassung. Mûmakil fliehen nicht, sie fallen.
  - Mordors drei Heerzüge folgen den gezeichneten Straßen, die Besatzung von Durthang geht durch den Talgrund von Udûn.
  - Helms Klamm: Belagerung und Sturm liegen im offenen Tal vor dem Klammwall. Niemand steht auf dem Fels oder im Bach.
  - Pelennor: Schiffe und Tote landen am Harlond auf der Stadtseite. Im Strom und auf der Stadt steht niemand.
  - `web/js/film_times.js`: Faramirs Rückzug und der Weg der Gefangenen Frodo und Sam folgen den Straßen. Der Ritt von Fangorn nach Edoras führt östlich um den Burgberg. Gandalf reitet beim Angriff mit Éomer.
  - Mehr Krieger je Volk: 15 Uruk-hai, 19 Orks, 15 Krieger Gondors zu Fuß und 5 zu Pferd, 15 Reiter Rohans, 15 Tote, 4 Trolle, neu 4 Haradrim und Mûmakil auf dem Pelennor. Je Volk drei Bannerträger.
- **Geprüft:** rauchtest, befunde, daten, karte_fest, film_szenen und bilder bestanden. leistung fiel einmal knapp durch (Schieben 9,06 statt unter 9,0 ms), danach bestanden zwei Läufe allein. Der Test misst nur die unveränderte Pygame-Version. Die Wege aller Reisenden wurden gegen die Gebirgszeichen gemessen: Abseits der Straßen durch dichtes Gebirge führen nur noch Frodo und Gollum in den Emyn Muil und wenige Schritte am Tor von Moria. Die Burgberge gehören zu den Ortsbildern und fehlen in dieser Messung, Helms Klamm wurde deshalb im Bild geprüft. Alle drei Rückzüge und der Anmarsch durch Mordor sind im Browser angesehen. Die Heere brauchen etwa 1 ms je Bild. Nicht geprüft: der Film in ganzer Länge, echtes iPad und iPhone.
- **Offen:** Beim Angriff verdecken die dichten Reihen einander und Teile der Landschaft. Der Ritt von Fangorn nach Edoras steht nur in `film_times.js`, die Etappe in `wege.json` führt noch über den Burgberg.

## Film-Abgleich v3.5.0 (2026-12-26) Verschiedene Krieger je Heer, HUD für iPad Air 13 Zoll und iPhone

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Das HUD besonders für das iPad Air 13 Zoll und das iPhone optimieren. In den Armeen mehr unterschiedliche Einheiten, bisher sahen sie kopiert aus.
- **Warum:** Jedes Volk hatte genau eine Figur, die in festen Reihen wiederholt wurde. Auf dem großen iPad galten die kleinen Schriften des Mac, und Namen wurden gekürzt.
- **Änderung:**
  - `web/js/armies.js`: Je Volk mehrere Krieger mit eigener Waffe, Schild, Helm, Haltung und Größe: 5 Uruk-hai, 6 Orks, dazu Ostlinge in Mordors Heeren, 5 Krieger Gondors, 3 Reiter Gondors, 6 Reiter der Mark auf verschiedenen Pferden, 2 Trolle, 5 Tote von Dunharg. Die Abstände in den Reihen sind unregelmäßiger. Jeder Krieger behält beim Zoomen seine Gestalt.
  - `web/css/hud.css`, iPad: größere Schriften, höhere Leisten, schmale Zoomleiste und Szenenzeile mit voller Tippfläche, Namen unter „Weitere Wege“ ohne Kürzung. Der Knopf für Tastenkürzel entfällt bei Fingerbedienung, die Taste ? bleibt.
  - iPhone hochkant: Abgleich in einer Zeile, Datum und Ereignis im Blatt nebeneinander. Das gibt der Karte neben dem Film rund 58 px mehr Höhe.
  - Abgleich und Szenenzeile stehen mittig über der sichtbaren Karte statt über der Seitenleiste.
- **Geprüft:** rauchtest, befunde, daten, karte_fest, film_szenen und bilder bestanden. leistung schwankte mit der Last des Mac: Unter Last fiel auch der alte Stand durch, zuletzt bestanden zwei von drei Läufen, einer scheiterte an einem einzelnen Bild mit 74,8 ms. Der Test misst nur die unveränderte Pygame-Version. In der Web-Karte brauchen die Heere etwa 1 ms je Bild, rund 0,3 ms mehr als vorher. Angesehen in nachgestellten Maßen: iPad 1366 × 950 und 1024 × 1290, iPhone 393 × 660 und 852 × 345. Nicht geprüft: echtes iPad und iPhone, Safari, Ränder an Kamera und Home-Balken.
- **Offen:** Bannerträger sehen je Volk weiter gleich aus. Lange Ereignisnamen werden im Blatt auf dem iPhone gekürzt.

## Film-Abgleich v3.4.0 (2026-12-26) Schlankeres HUD mit feinen Linien

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Elemente im HUD noch schlanker und eleganter, auch in den Formen.
- **Warum:** Fast jeder Knopf war ein eigener Kasten mit Fläche, Rahmen, Rundung und Schatten, oft in einem weiteren Kasten. In Fenstern unter 1100 px galten die großen Maße für Finger auch mit der Maus.
- **Änderung:**
  - `web/css/hud.css`: Feine Linien statt Kästen. Knöpfe stehen frei, Aktives trägt einen goldenen Strich. Ecken fast gerade, Schriften leichter. Ereignisse, Szene und Kamera tragen dieselbe kleine Raute wie der Abspielzeiger. Fenster und Infokarte haben eine doppelte Linie wie eine Kartusche.
  - Kopfleiste 44 statt 54 px, Zeitleiste 62 statt 78 px, auf dem iPhone hochkant 112 statt 144 px. Der Abgleich neben dem Film steht auf breiten Fenstern in einer Zeile, die laufende Szene immer.
  - Mit Fingern bleiben die Tippflächen 44 px groß, sichtbar ist nur das Zeichen.
  - `web/index.html`, `web/js/hud.js`: dünnere Symbole, die Zoomanzeige auf der Karte nennt die Stufe nicht mehr.
- **Entfernt oder reduziert:** Rahmen und Fläche um Datum, Kartenstil, Tempo, Zoomknöpfe und Maßstab. Die Stufe steht weiter in der Seitenleiste.
- **Geprüft:** Alle sieben Teile des Prüfstands einzeln bestanden. Angesehen im Browser der Claude-App am Mac: 1440 × 900, 852 px breit, iPad hochkant, iPhone hochkant und quer, verteilt auf Papier, Farbe und Nacht, dazu Filmzeit, Abgleich, Ebenen, Tastenkürzel, Infokarte, Vollbild und Englisch. Nicht geprüft: Safari, echtes iPhone und iPad, iPad quer mit Fingerbedienung.
- **Offen:** Lange Ereignisnamen in der Kopfleiste werden in schmalen Fenstern weiter gekürzt.

## Film-Abgleich v3.3.2 (2026-12-26) Belegte Kapitelzeiten auch für Film 3

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die genauen Zeiten auch für Film 3 im Netz finden.
- **Warum:** In Film 3 waren nur sieben Zeiten belegt, einzelne Szenen lagen bis zu zehn Minuten daneben.
- **Änderung:**
  - `web/js/film_clock.js`: Film 3 richtet sich nach den Kapitelanfängen der beiden Blu-rays aus ChaptersDb.
  - `web/js/film_scenes.js`: 13 Szenen mehr in Film 3, etwa Scheideweg, Frodo schickt Sam fort, Aufbruch Rohans, Éowyn und der Hexenkönig, das Öffnen des Schwarzen Tors. Der Marsch zum Tor steht jetzt vor dem Weg durch Mordor.
  - `web/js/film_times.js`, `armies.js`: Gandalf und Pippin erreichen Minas Tirith früher, Faramir ist rechtzeitig zurück, Aragorn und Rohan verlassen Dunharg erst zu ihrer Szene. Das Heer der Toten erscheint entsprechend später.
  - `tests/film_szenen.mjs`: Schauplätze der neuen Szenen.
- **Geprüft:** Alle sieben Teile des Prüfstands einzeln bestanden, darunter 130 Szenen mit ihren Schauplätzen. Im Browser der Claude-App acht Filmzeiten aus Film 3 eingegeben, Aufbruch Rohans, Angriff der Rohirrim und Schwarzes Tor angesehen. Die Kapitelzeiten passen auf etwa eine Minute zu den bisher belegten Marken. Nicht geprüft: der Abgleich mit dem laufenden Film.
- **Offen:** ChaptersDb nennt die Fassung nicht. Kapitelnamen und Länge passen nur zur Extended Edition. Der Übergang zur zweiten Disc kann im Stream um wenige Sekunden abweichen. Kapitel mit mehreren Orten zeigen meist nur den Hauptort. In Film 1 sind zwei Zeiten weiter geschätzt.

## Film-Abgleich v3.3.1 (2026-12-26) Belegte Kapitelzeiten für Film 1 und 2

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Genaue Szenenzeiten statt Schätzungen. Der Nutzer hat dafür die Kapitellängen von Film 1 und 2 bei Tolkien Gateway herausgesucht.
- **Warum:** In Film 1 und 2 waren nur einzelne Zeiten belegt, der Rest war dazwischen gerechnet. Die Kapitellängen ergeben zusammen 3:47:54 und 3:55:00, also genau die Fassung des Nutzers.
- **Änderung:**
  - `web/js/film_clock.js`: Film 1 und 2 richten sich nach den aufsummierten Kapitelanfängen. Boromirs Tod kommt jetzt bei 3:11:20 statt 3:09, Schlangenzunge bei Saruman bei 1:32:19 statt 1:28:40.
  - `web/js/film_scenes.js`: Drei Szenen in Film 2 ergänzt: die Ents kurz vor der Schlacht, Abschied von Faramir, Blick nach Mordor. Bisher blieb die Karte dort bis zu sechs Minuten in Isengart oder Helms Klamm stehen.
  - `tests/film_szenen.mjs`: Schauplätze der neuen Szenen.
- **Geprüft:** Alle sieben Teile des Prüfstands einzeln bestanden, darunter 117 Szenen mit ihren Schauplätzen. Im Browser der Claude-App sieben Filmzeiten eingegeben, jedes Mal kam die richtige Szene. Nicht geprüft: der Abgleich mit dem laufenden Film.
- **Offen:** Film 3 hat keine Kapitelliste, dort sind weiter nur sieben Zeiten belegt. In Film 1 sind der Aufbruch aus Beutelsend und Gandalfs Sturz geschätzt, weil sie mitten in einem Kapitel liegen. Wechselt ein Kapitel zwischen mehreren Orten, folgt die Karte nur dem Hauptort. Welches Kapitel zu welcher Szene gehört, ist nach Kenntnis der Filme zugeordnet und nicht am laufenden Film geprüft.

## Film-Abgleich v3.3.0 (2026-12-26) Filmuhr, Szenen-Stopper und neue Filmkamera

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Ideen zu Feintasten, Kamerabogen und Schlachtausschnitt auch von Gemini Neon.
- **Wunsch des Nutzers:** Karte und Extended Editions sollen Szene für Szene zusammenpassen, mit weichem Herauszoomen bei Szenenwechseln und Schlachten. Geschaut wird am Fernseher mit der Apple-TV-App, die Karte läuft daneben.
- **Warum:** Die Szenenzeiten waren geschätzt. Bruchtal kam in Film 1 rund 20 Minuten zu spät, in Film 3 begannen Krönung, Heimkehr und Graue Anfurten erst nach dem Ende der Handlung. Die Kamera fuhr weite Strecken flach über die Karte.
- **Änderung:**
  - `web/js/film_clock.js` (neu): rechnet die Zeit am Player in Kartenminuten um. Ereignisse, Wege, Heere und Schlachten bleiben aufeinander abgestimmt und verschieben sich gemeinsam, wenn eine Zeit berichtigt wird. `data.py` und die Pygame-Version sind unverändert.
  - `web/js/film_sync.js` (neu): Feld zum Abgleichen mit ±2 und ±10 Sekunden und der Szenen-Stopper. Eigene Zeiten bleiben im Browser und lassen sich kopieren.
  - `web/js/film_scenes.js`: Film 1 hat 29 statt 16 Szenen, in Film 2 kommt die Ankunft der Elben dazu.
  - `web/js/film_times.js`: Rast an der Wetterspitze, Frodo bleibt bis zum Ende am Schicksalsberg, zur Krönung sind alle in Minas Tirith.
  - `web/js/film_camera.js` (neu), `routes_follow.js`, `armies.js`: Nahe Wechsel gleiten, weite steigen im Bogen auf. Schlachten mit Heeren zeigen das ganze Feld, beim Angriff geht die Kamera näher heran. Bricht ein Wechsel ins Vollbild die Fahrt ab, setzt sie neu an.
  - `tests/film_szenen.py` und `.mjs` (neu, A.7 in `tools/pruefen.py`): prüft die Uhr und ob jede Gruppe während ihrer Szene am Schauplatz ist.
- **Geprüft:** `tools/pruefen.py` 7/7 bestanden. Im Browser der Claude-App am Mac: Filmzeit, Feintasten, Stoppen und Zurücknehmen, weite und nahe Wechsel, Helms Klamm, Pelennor, Schwarzes Tor, Zeitraffer 120×, iPhone-Größe in Nacht. Etwa 45 Bilder je Sekunde während der Fahrten. Nicht geprüft: der Abgleich mit dem laufenden Film, Safari, echtes iPhone und iPad.
- **Offen:** Belegt sind 20 Zeitmarken aus Marathonplan, Disc-Längen und OFDb, einige nur auf die Minute genau. Die Kapitelnamen sind den Szenen nach Kenntnis der Filme zugeordnet. Alles dazwischen ist gerechnet oder geschätzt und kann um Minuten abweichen, vor allem in Film 1 ab Bruchtal und in Film 3 ab der Belagerung. Diese Szenen sollten mit dem Stopper nachgemessen werden.

## v3.2.0 (2026-12-26) Neuer Zeichenstil auf der ganzen Karte, Zoom bis 16×

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Ein noch detaillierterer Stil mit realistischer gezeichneten Einzelheiten. Nach der Stilprobe am Pelennor hat der Nutzer die Übertragung auf die ganze Karte beauftragt.
- **Warum:** Bäume, Büsche und Felsen bestanden aus wenigen glatten Flächen und wirkten aus der Nähe einfach. Der Boden dazwischen war leer.
- **Änderung:**
  - `web/js/hires_fine.js` (neu): Laubbäume, Nadelbäume, Düsterwald, Fangorn, Mallorn, Dschungel, tote Bäume, Büsche, Gras und Felsen mit Blattwerk, Ästen, Schraffur, Licht von links und Schlagschatten.
  - `web/js/ground_layer.js` (neu): feiner Boden mit Grasbüscheln und Körnung. In Mordor, Wüste und Schnee wächst kein Gras.
  - `web/js/hires_mountains.js`, `hires_art.js`, `hires_fields.js`: Berge und Hügel mit Felsstruktur, Obstgärten und Hecken im selben Blattwerk. Orte werfen einen Schatten.
  - Einzelne Bäume an Orten gleichen jetzt dem Wald ringsum: Caras Galadhon, Bruchtal, Festbaum, Rhosgobel, Quellhall, Elbenfeuer, stille Bucht und Dörfer in Gondor. Lage der Orte und Zeiten sind unverändert.
  - `web/js/proj.js`: Der Zoom geht bis 16× statt 10×.
  - `web/js/hires_worker.js`, `hires_layer.js`, `hires_stamps.js`: Was am Bildschirm zu klein ist, bleibt weg, ferne Pflanzen haben einen einfacheren Umriss. Wird ein Ausschnitt zu groß für den Speicher, zeichnet die Karte ihn gröber, auf Handy und Tablet früher.
- **Entfernt oder reduziert:** Die alten Baum-, Busch-, Gras- und Felszeichnungen in `hires_art.js`.
- **Geprüft:** Angesehen im Browser der Claude-App am Mac: Pelennor, Lórien, Moria, Düsterwald, Auenland, Rohan, Fangorn, Mordor, Harad, Forochel und Bruchtal zwischen 1× und 16×, verteilt auf Papier, Farbe und Nacht, dazu der Pelennor und der Düsterwald in iPhone-Größe. Gemessen gegen v3.1.1 an fünf Stellen bei 2200 × 1200: 19 bis 28 statt 15 bis 22 ms je Bild, Start 5,3 statt 4,1 Sekunden. Im normalen Fenster 14 bis 21 ms. Schaukasten Eriador, Rhovanion, Gondor, Bauwerke und Feinschliff 0 Fehler. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden. `leistung` misst nur die Pygame-Version und wurde nicht einzeln ausgeführt. Nicht geprüft: Safari, echtes iPhone und iPad.
- **Offen:** Am Düsterwald braucht die Karte in iPhone-Größe bei 5× mit 1,2 Millionen Dreiecken mehr als die angestrebten 0,8 Millionen. Das sollte auf einem echten iPhone ausprobiert werden. Die Zeichnungen Quellhall, Elbenfeuer und Seil über den Celebrant haben mehr Punkte als der Richtwert im Schaukasten.

## v3.1.1 (2026-12-26) Große Fenster laufen flüssiger, Zoom bleibt bei 10×

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Karte soll flüssiger laufen, und man soll sich stabiler darauf bewegen können. Das ist der erste Punkt der vereinbarten Reihenfolge, danach folgen Zeichenstil, Suche und die Geschichte des Hobbits.
- **Warum:** In 2200 Pixel breiten Fenstern hing die Karte beim Schieben und Zoomen immer wieder für gut 0,1 Sekunden, weil ein neuer Ausschnitt mit bis zu 40 MB am Stück in die Grafikkarte ging. Blendete man dort die Leiste aus, sprang der Zoom von 10× auf 8,49×, und die feinsten Motive verschwanden.
- **Änderung:**
  - `web/js/hires_layer.js`: Neue Ausschnitte laden in kleinen Stücken in einen zweiten Puffer. Solange der alte alles Sichtbare zeigt, bleibt er stehen.
  - `web/js/paper_grain.js`: Das Papierkorn der Zeichnungen kommt aus einem kleinen Bild und wird nicht mehr für jeden Bildpunkt neu berechnet.
  - `web/js/map_engine.js`: Wer ganz hineingezoomt ist, bleibt bei 10×, wenn die Karte breiter oder schmaler wird. Über 5,5 Millionen Bildpunkten rechnet die Karte etwas gröber.
  - `web/js/hires_worker.js`: Fertige Ausschnitte nennen den Tag, für den sie gelten.
- **Geprüft:** Gemessen im Browser der Claude-App am Mac bei 2200 × 1200: beim Schieben 18 statt 26 ms je Bild, längste Pause 35 statt 126 ms. Im normalen Fenster weiter 60 Bilder pro Sekunde. Zoom bleibt beim Aus- und Einblenden der Leiste bei 10×. Angesehen in Papier, Farbe und Nacht, auch in iPhone-Größe hoch. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden. `leistung` misst nur die Pygame-Version und wurde nicht ausgeführt. Nicht geprüft: Safari, echtes iPhone und iPad.
- **Offen:** Auf sehr großen Bildschirmen sind Linien dadurch minimal weicher. Einmal standen nach mehreren Wechseln von Stil und Fenstergröße Warnungen über fehlende Übersichts-Bilder in der Konsole. In zwei gezielten Versuchen kamen sie nicht wieder, auf der Karte fehlte nichts.

## v3.1.0 (2026-12-24) Paket Feinschliff: 18 Motive in Rhovanion neu gezeichnet

- **Gebaut von:** Grok 4.7 (Grok Build) die Schritte 1 und 2, Claude Opus 5.6 (Claude Code) die Schritte 3 bis 6 und die verborgene Tür. Zusammengeführt von Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Schwache Motive sollen erwachsener und mehr nach Tolkien aussehen. Die Tür am Erebor sollte besser werden. Danach hat der Nutzer das Paket abgenommen und die Übernahme in die Hauptkarte beauftragt.
- **Warum:** Einige frühe Zeichnungen in Rhovanion waren einfache Kästen, zu klein oder von Bäumen verdeckt.
- **Änderung:** Alles liegt in `web/js/pakete/feinschliff/`, Plan und Entscheidungen stehen im Protokoll unter `pakete/feinschliff/`.
  - Schritte 1 und 2: verlassener Stollen, Karren der Eisenberge, Hütte an der Alten Furt, Rhosgobel, Höhle am Pass.
  - Schritte 3 und 4: Elbenfeuer, Elbenboote, Seil über den Celebrant, Spielzeug aus Thal, Schilde am Pfahl, Ausfall aus Dol Guldur.
  - Schritt 5: eingesponnene Beute, Gartenwall der Entfrauen und weiße Steine, die beiden letzten an neuer Stelle. Die verborgene Tür sitzt jetzt in einem Felsgrat an der Flanke des Erebor.
  - Schritt 6: Spuren bei Gundabad, Alte Furt mit Brückenresten, vier Zeichnungen für die fünf Zwergensiedlungen an den Eisenhügeln.
- **Geprüft:** Merge ohne Konflikte. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest`, `leistung` und `tools/pruefen.py` bestanden. Schaukasten Feinschliff 0 Fehler, 2 begründete Hinweise zu Überschneidungen. Nach dem Zusammenführen bei 10× angesehen: Lórien, Erebor und Thal, Rhosgobel und Alte Furt in Farbe, Eisenhügel, Elbenboote, Seil und Ausfall in Papier, dazu die Eisenhügel in iPhone-Größe quer. Langsames Hineinzoomen an der Alten Furt läuft wie in v3.0.1. Nicht geprüft: Safari, echtes iPhone und iPad, Nacht nach dem Zusammenführen, Klicks auf die Siedlungen.
- **Offen:** Am schwächsten sind die weißen Steine, der Gartenwall und Rhosgobel. Die Spuren bei Gundabad sind bei 10× kaum zu erkennen. Der Schmiedehof kommt zweimal vor. In sehr breiten Fenstern endete der Zoom einmal bei 8,49×, Motive der Stufe 4 blieben dann unsichtbar.

## v3.0.1 (2026-12-24) Schwanenschiff liegt frei im Anduin

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Das Motiv stammt von Grok 4.7 (Grok Build).
- **Wunsch des Nutzers:** Das Schwanenschiff soll hinter dem Mallorn hervorkommen.
- **Warum:** Eine Baumkrone verdeckte den Rumpf, zu sehen war nur der Hals.
- **Änderung:** `web/js/areas/rhovanion/details.js`: Das Schiff bekommt `clear: true`, der verdeckende Baum fällt weg. Lage, Größe und Zeichnung bleiben.
- **Geprüft:** Bei 10× in Papier, Farbe und Nacht und bei 6× in Farbe angesehen, Info-Karte öffnet sich. Schaukasten Rhovanion 0 Fehler, die 4 Hinweise betreffen andere Motive. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden. `leistung` nicht ausgeführt. Nachtrag zu v3.0.0: Der Nutzer hat die Karte auf einem echten iPhone getestet, sie läuft gut.
- **Offen:** In Papier hebt sich das helle Schiff nur wenig vom Fluss ab.

## v3.0.0 (2026-12-24) High-Res-Karte Version 3

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Chroniktexte sollen zum Film passen. Danach wird die Karte Version 3, mit neuem Karten-ZIP und Pull Request.
- **Warum:** Mit der High-Res-Karte im Browser steht das Projekt auf einem neuen Fundament. Der letzte Stand im Hauptprojekt ist noch die Pygame-Karte. Fünf Chroniktexte beschrieben etwas anderes, als die Karte seit v2.41.0 zeigt.
- **Änderung:**
  - `web/js/film_events.js` (neu): Eigene Texte für „Auszug aus Edoras“, „Sieg in Helms Klamm“, „Weiter mit Gollum“, „Wiedersehen in Isengart“ und „Cirith Ungol“, Deutsch und Englisch. Datum und Filmminute bleiben gleich, die Pygame-Version behält ihre Texte.
  - `web/js/hud.js`, `web/js/routes_follow.js`: Die Kamera folgt bei „Auszug aus Edoras“ und „Wiedersehen in Isengart“ jetzt den drei Jägern.
  - `README.md`: Start der High-Res-Karte beschrieben, auch für Handy und Tablet.
  - Lokale Pfade aus drei Kommentaren in `tests/` und `tools/` entfernt.
- **Geprüft:** Alle fünf Texte im Browser zur passenden Filmminute gesehen. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Für diesen Stand braucht es das Karten-ZIP v3, ältere passen nicht mehr. Das Ereignis „Schlacht auf den Pelennor-Feldern“ kommt weiter erst nach den Schlachtszenen. Auf einem echten iPhone oder iPad nicht geprüft.

## v2.41.0 (2026-12-24) Schlacht am Schwarzen Tor, Figuren und Heere passen zu den Filmszenen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Mordors Heer soll sich am Schwarzen Tor sammeln, wenn Aragorn dorthin marschiert, damit Frodos Weg zum Schicksalsberg frei wird. Außerdem sollen die Zeiten von Film, Figuren und Heeren insgesamt zusammenpassen.
- **Warum:** Am Schwarzen Tor stand nur das Heer des Westens, und es kam erst drei Tage nach der Filmszene an. Ein Abgleich der Szenen aus Film 2 und 3 zeigte weitere Lücken, weil die Wegdaten Tolkiens Kalender folgen: Frodo war knapp vier Tage zu spät am Schwarzen Tor und nie in Osgiliath, Aragorn war bei der Szene in Edoras schon in Helms Klamm, die Ents standen vor ihrem Rat schon in Isengart.
- **Änderung:**
  - `web/js/film_times.js` (neu): Eine Tabelle legt für 13 Wege fest, wann wer wo ist. Sie ersetzt die Zeiten, die bisher in `armies.js` standen. Die Daten selbst sind unverändert.
  - `web/js/armies.js`: Drei Heere Mordors ziehen aus Gorgoroth, von Barad-dûr und aus Udûn zum Tor. Dahinter ist die Ebene leer. Sie schließen das Heer des Westens ein und fliehen, wenn der Ring vergeht. Isengarts Heer marschiert jetzt zur Filmszene und erreicht Helms Klamm nach Aragorn. Das Morgul-Heer nimmt Osgiliath früher und hält es, bis die Belagerung beginnt.
  - `web/js/overlay_fx.js`: Während der Schlacht blickt Saurons Auge auf das Schwarze Tor.
  - Im Film-Modus geht die Kamera auch bei dieser Schlacht näher heran.
- **Geprüft:** Für alle Szenen der Filme 2 und 3, die einer Figur folgen, den Ort der Figur mit der Szene verglichen, dazu auf Sprünge in den Wegen geprüft. Zehn Zeitpunkte im Browser angesehen, in Farbe. Film-Modus am Schwarzen Tor 50 Bilder je Sekunde. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Datum und Chroniktexte kommen weiter aus dem Kalender. Bei „In den Totensümpfen“, „Wiedersehen in Isengart“, „Vor dem Schwarzen Tor“ und „Ithilien & Faramir“ zeigt die Karte deshalb schon den Stand des Films. Die Filmminuten der Szenen sind nur auf einige Minuten genau. Die Pygame-Version behält die Kalenderzeiten.

## v2.40.2 (2026-12-24) Saurons Auge sieht auch in Ruhe wie ein Auge aus

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Das Auge auf Barad-dûr soll auch im Normalzustand nach einem Auge aussehen, nicht nach einem ausgefüllten Kreis.
- **Warum:** Nur während des Blicks zum Ringträger wurde ein richtiges Auge gezeichnet. Sonst saß zwischen den Hörnern ein rotes Oval.
- **Änderung:** `web/js/hires_art.js`: Auf dem Turm liegt jetzt ein mandelförmiges Auge mit feinen Flammen am Rand, dunklem Augapfel, glühender Iris und Schlitzpupille. Die Hörner der Krone biegen sich weiter um das Auge.
- **Geprüft:** In Farbe, Papier und Nacht von nah angesehen, in Farbe auch bei 1,3× bis 3,9×. Nach dem Fall Saurons ist der Turm wie bisher verschwunden. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Unter etwa 3× ist der Turm so klein, dass man nur ein liegendes Glimmen erkennt.

## v2.40.1 (2026-12-24) Rohan bricht erst nach dem letzten Leuchtfeuer auf

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Das Heer von Rohan soll erst aufbrechen, wenn das letzte Leuchtfeuer aufleuchtet.
- **Warum:** Nach den Wegdaten verließen Aragorn, Théoden, Éomer und Merry Edoras bei RdK 0:41, und das Heer zog bei 0:55 los. Die Leuchtfeuer brennen erst ab 1:09.
- **Änderung:**
  - `web/js/armies.js`: Alle vier Gruppen warten in Edoras bis RdK 1:13 (`MUSTER`). Danach sammelt sich das Heer in Dunharg und reitet von dort nach Osten. Aragorn geht passend zu den Filmszenen später über die Pfade der Toten und erreicht Pelargir wie bisher um Tag 173. Der Name des Rohan-Heeres steht beim Angriff nicht mehr doppelt da.
  - `web/js/overlay_fx.js`: Die Kette der Leuchtfeuer dauert höchstens 4,4 Filmminuten. So brennt das letzte Feuer bei jedem Tempo vor dem Aufbruch.
- **Geprüft:** Bei Tempo 120× brennt das letzte Feuer im Film-Modus bei RdK 1:11, ohne Film-Modus bei 1:13. Edoras, Dunharg, Lamedon und Pelennor in Einzelbildern angesehen. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Der Ritt nach Minas Tirith und der Zug nach Pelargir laufen dadurch schneller als vorher. Der Chroniktext bei RdK 1:37 sieht Aragorn schon auf dem Weg nach Pelargir, auf der Karte ist er da noch in Dunharg.

## v2.40.0 (2026-12-24) Schlachten mit Angriff, Heere bleiben beim Zoomen stehen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Beim Herauszoomen im Film-Modus sollen die Heere nicht rückwärts laufen. Vor Minas Tirith sollen die Reiter von Rohan von Norden her das Orkheer überrollen und Aragorn mit dem Geisterheer von Süden angreifen. Éomer soll einige Reiter bei sich haben, die auch in Helms Klamm helfen.
- **Warum:** Abstände in den Kolonnen und zum Anführer waren in Bildpunkten festgelegt. Beim Herauszoomen wurden sie auf der Karte größer, und die Krieger rutschten nach hinten. In der Schlacht standen sich die Heere nur gegenüber, und die Wege der Anführer erreichten das Feld erst, wenn der Film die Schlacht schon hinter sich hatte.
- **Änderung:**
  - `web/js/armies.js`: Jeder Krieger hat einen festen Platz auf der Karte. Beim Zoomen blendet nur jeder zweite ein oder aus, und die Kolonne wird hinten länger oder kürzer.
  - Schlacht auf dem Pelennor: Die Rohirrim fächern sich nördlich der Stadt auf und reiten nach Süden durch das Lager. Danach greift das Heer der Toten vom Harlond her an. Wer von einer Linie erreicht wird, fällt.
  - Neues Heer der Toten, bleich und grün, von Erech bis Pelargir hinter Aragorn. Auf den Schiffen ist es nicht zu sehen.
  - Éomers Reiter ziehen ab dem Verlassen von Edoras mit Éomer und greifen beim Ausfall in Helms Klamm die Belagerer an. Isengarts Heer belagert die Hornburg jetzt in Bögen.
  - `web/js/routes_follow.js`: Die Anführer reiten in den Schlachten an der Spitze (`rideToBattle`). Die Daten selbst sind unverändert. Die Zeichen von Hexenkönig und Morgul-Heer verschwinden mit ihrem Untergang. Im Film-Modus geht die Kamera bei diesen Schlachten näher heran (mindestens 5,2×, vorher 2,4×).
- **Geprüft:** Beide Schlachten in Einzelbildern im Browser, der Pelennor in Farbe und Nacht, das Heer der Toten auch auf Papier. Herauszoomen in 24 Schritten an sieben Zeitpunkten: Der mittlere Krieger verschiebt sich höchstens 0,23 Bildpunkte je Schritt. Film-Modus 47 bis 48 Bilder je Sekunde mit Heeren, 52 ohne. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Die Zeiten in der Schlacht sind an den Film angepasst und weichen um bis zu einem Tag vom Kalender der Wegdaten ab. Im Gedränge vor Minas Tirith überdecken sich Zeichen der Anführer und Ortsnamen. Auf einem echten iPhone oder iPad nicht geprüft. In den vier Paketen fehlt diese Fassung.

## v2.39.1 (2026-12-24) Im Vollbild zurück zum Film

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auch im Vollbild mit ausgeblendeter Bedienung soll ein Knopf zurück zum Film führen.
- **Warum:** Wer die Karte verschiebt, verlässt die Filmkamera. Im Vollbild gab es keinen Weg zurück, ohne die Bedienung wieder einzublenden.
- **Änderung:** Neben Pause und Filmzeit steht „Zum Film“, sobald die Kamera nicht mehr der Filmszene folgt. Der Knopf bringt nur die Kamera zurück, Filmzeit und Pause bleiben unverändert (`timecode.js`). Die Leiste erscheint im Vollbild jetzt auch am Rechner.
- **Geprüft:** im Browser bei 844 × 340 und 375 × 640: Karte im angehaltenen Film weggezogen, Knopf erscheint, Kamera steht danach wieder genau am alten Platz. Alle Tests und `tools/pruefen.py` bestanden. Nicht geprüft: echtes iPhone und iPad.

---

## v2.39.0 (2026-12-24) Vollbild, Filmzeit und kleinere Zeichen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Ein Vollbild auf dem iPhone. Die eingeblendeten Ereignisse sollen unten links stehen und schlanker sein, damit man auf dem kleinen Bildschirm viel Karte sieht. Man soll einen Timecode eingeben können, um die Karte nach einer Pause im Film anzuhalten oder an die richtige Stelle zu bringen. Die Zeichen der Reisenden sollen kleiner werden, vor allem wenn mehrere gemeinsam reisen.
- **Änderung:**
  - **Filmzeit:** neues Modul `web/js/timecode.js`. Film wählen, Zeit vom Player abtippen (Ziffern genügen), dann „Springen und anhalten“ oder „Mit dem Film mitlaufen“ (Echtzeit, die Kamera folgt der Szene). Erreichbar über das Uhrsymbol, die Zeitanzeige oder die Taste T. Zeiten, die es im Film nicht gibt, werden abgelehnt.
  - **Vollbild:** „Nur Karte“ heißt jetzt Vollbild und zeigt auf Handy und Tablet unten rechts Pause und Filmzeit. Wo der Browser es erlaubt, verschwinden auch dessen Leisten. Safari auf dem iPhone erlaubt das Webseiten nicht, dort weist die Karte einmal auf den Start vom Home-Bildschirm hin. Dafür gibt es ein eigenes App-Symbol (`web/css/app-icon.png`).
  - **Einblendung:** Auf dem iPhone steht die laufende Szene als schmale Zeile unten links. Zoomknöpfe und Maßstab treten im Film-Modus zurück.
  - **Zeichen:** rund ein Viertel kleiner, in Gruppen rund ein Drittel, mit engerem Ring, auf dem iPhone noch etwas kleiner (`map_groups.js`).
  - **Bildschirm wach:** Der Bildschirm bleibt auch bei 1× ohne Film-Modus an, solange die Karte läuft.
- **Entfernt oder reduziert:** Auf dem iPhone fehlen in der Einblendung die Pfeile zur vorigen und nächsten Gruppe.
- **Geprüft:** im Browser bei 375 × 640, 667 × 330, 844 × 340 und 1180 × 760: Eingabe, Sprung, Mitlaufen, Pause im Vollbild, ungültige Zeiten. Alle Tests und `tools/pruefen.py` bestanden. Nicht geprüft: echtes iPhone und iPad, also auch das Browser-Vollbild auf dem iPad, die Zahlentastatur und der Start vom Home-Bildschirm mit dem selbst erzeugten Zertifikat.
- **Offen:** Die Zeiten gelten für die Extended Edition in einem Stück. Bei Ausgaben auf zwei Scheiben je Film muss die Laufzeit der ersten Scheibe dazugerechnet werden.

---

## v2.38.0 (2026-12-24) Heere folgen ihren Anführern, Karte fürs iPhone

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Heere flackern bei Minas Tirith, und die Orks stehen nicht vor der Stadt. Das Heer aus Minas Tirith kommt zu spät. An der Spitze sollen immer die Heerführer gehen, nicht das Heer voraus. Außerdem soll die Karte im Heimnetz auch auf dem iPhone ordentlich laufen, neben dem iPad.
- **Warum:** Die Krieger waren Symbole der Karte und wurden bei jedem Bild neu aufgebaut. Die Heereszüge hatten eigene Zeiten und Wege, unabhängig von den Zeichen der Reisenden. Das Heer von Minas Morgul blieb als Kolonne auf der Straße stehen. Für ein iPhone war die Kopfzeile zu breit, die Tempo-Knöpfe lagen unterhalb des Bildschirms, und quer blieb kaum Karte übrig.
- **Änderung:**
  - **Zeichnung:** Die Heere werden im selben Moment wie die Karte auf die Leinwand darüber gezeichnet (`armies.js`, `overlay_fx.js`). Sie liegen über Mordors Schatten, auch die Zeichen der Reisenden bleiben darunter heller.
  - **Anführer:** Rohirrim, Heer des Westens, Heer von Minas Morgul und Uruk-hai folgen Weg und Zeit ihrer Anführer und marschieren dicht hinter deren Zeichen. Das Heer Isengarts hat keinen Anführer auf der Karte und behält seinen eigenen Weg.
  - **Belagerung:** Ab der Nacht zum 13. März schwenkt das Morgul-Heer in Bögen östlich vor Minas Tirith und bleibt bis zur Schlacht auf dem Pelennor.
  - **Danach:** Hexenkönig, Morgul-Heer und Uruk-hai verschwinden nach ihrem Untergang von der Karte (`routes_follow.js`).
  - **iPhone:** eigene Anordnung für Hochformat und Querformat (`hud.css`, `hud.js`). Quer öffnet sich die Chronik wie auf dem iPad von rechts.
- **Entfernt oder reduziert:** Die gestrichelten Marschlinien von Rohan und Gondor, weil die Route der Anführer denselben Zug zeigt. Auf dem iPhone hochkant fehlen die Datumsanzeige oben und die Knöpfe vor und zurück, beides steht im Blatt über der Zeitleiste.
- **Geprüft:** 242 Zeitschritte vom 13. bis 22. März: Die Zahl der gezeichneten Krieger springt nicht, ein Bild braucht rund 18 ms. Ansicht in Farbe, Papier und Nacht. Anordnung bei 375 × 640, 667 × 330, 844 × 340, 768 × 1024 und 1024 × 700 im Browser. Der Server im Heimnetz beantwortet drei gleichzeitige Geräte ohne Verzögerung (kleine Dateien). Alle Tests und `tools/pruefen.py` bestanden. Nicht geprüft: echtes iPhone und iPad, weil auf dem Mac kein iPhone-Simulator eingerichtet ist.
- **Offen:** Im Regen bei Helms Klamm kann das Heer Isengarts schwer zu erkennen sein. Speicherbedarf und Ladezeit auf dem iPhone sind nicht gemessen.

---

## v2.37.1 (2026-12-24) Kleinere Krieger, größere Heere

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Orks und Reiter kleiner zeichnen, dafür mehr davon, damit es nach mehr Einheiten aussieht, vor allem bei 1- bis 2-fachem Zoom.
- **Änderung:** Die Krieger sind je nach Zoom rund 30 bis 50 Prozent kleiner. Die Kolonnen haben bis zu 24 statt 10 Reihen und bis zu 5 statt 3 Krieger nebeneinander. Die Bannerträger sind etwas größer als ihre Krieger, alle acht Reihen folgt ein weiteres Banner. Weit draußen gibt es eigene kleine Bilder mit dünnerer Feder, damit die Krieger nicht flimmern. Der Name eines Heeres findet mehr freie Plätze neben den Zeichen der Reisenden (`web/js/armies.js`).
- **Geprüft:** Farbe bei 1,1-fach, 2-fach und 6,5-fach, Papier und Nacht bei 2-fach. Bildrate bei laufendem Tag mit 100 Kriegern im Bild rund 46 Bilder je Sekunde, vorher 44 mit weniger Kriegern. Alle Tests und `tools/pruefen.py` bestanden. Nicht geprüft: iPad.
- **Offen:** Unter dem Schatten aus Mordor und im Regen bei Helms Klamm sind die Heere weiterhin dunkler. Auf kurzen Wegen, etwa von Isengart zur Hornburg, passen bei kleinem Zoom weniger Reihen auf den Weg.

---

## v2.37.0 (2026-12-24) Heere auf dem Marsch, neue Zeichen und Höhenzüge

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Armeen und ihre Wege sind auf der Karte nicht mehr zu sehen. Sie sollen wieder erscheinen und als Heer zu erkennen sein. Das Zeichen von Merry und Pippin mit den Bierkrügen soll etwas Passenderem weichen. Die ganze Karte soll noch einmal auf Unstimmigkeiten durchgesehen werden.
- **Warum:** Den wandernden Pfeil gab es nur in der Pygame-Version (`schlachten.py`). Die High-Res-Karte zeigte von den Heereszügen nur eine blasse Strichlinie, und die erst ab der zweiten Zoomstufe.
- **Änderung:**
  - **Heere:** neues Modul `web/js/armies.js`. Ein Heer ist eine Kolonne gezeichneter Krieger hinter ihrem Bannerträger, dahinter läuft der zurückgelegte Weg als Pinselstrich mit Pfeilspitze. Es gibt Uruks mit der Weißen Hand, Reiter Rohans, Krieger und Reiter Gondors mit dem Weißen Baum sowie Orks und Trolle aus Minas Morgul. Dargestellt sind fünf Züge: Isengart zur Hornburg, der Ritt der Rohirrim, das Heer des Westens, das Heer von Minas Morgul und die Uruk-hai auf dem Weg zum Amon Hen. Die Heere sind in jeder Zoomstufe zu sehen, ein Klick zeigt die zugehörige Schlacht, der Schalter „Schlachten“ blendet sie aus. Ortsnamen weichen Banner und Heeresnamen aus (`overlay_fx.js`).
  - **Merry und Pippin:** zwei gekreuzte Klingen aus dem Hügelgrab hinter der Blattspange aus Lórien (`map_tokens.js`).
  - **Höhenzüge:** Wetterberge, Hügelgräberhöhen, Weiße Höhen, Grüne Hügel, Trollhöhen, Pinnath Gelin und Emyn Arnen trugen einen Namen, hatten aber keine Hügel. Jetzt stehen dort welche (`EXTRA_HILLS` in `hires_worker.js`).
  - **Flüsse:** Der Harnen war dreimal unterbrochen und läuft jetzt durch. Die trüben, fast schwarzen Bäche gibt es nur noch in Mordor und auf der Dagorlad, nicht mehr in Khand und Nah-Harad (`tools/web_export/wasser.py`).
  - **Schrift im Papier-Stil:** Unter dem Schatten aus Mordor wurden Gegendnamen bis nach Rohan hell mit dunklem Rand, auch wo es noch hell war. Sie richten sich jetzt nach dem Teil des Schattens, der am jeweiligen Tag zu sehen ist (`overlay_fx.js`).
- **Geprüft:** Karte in 2,6-fachem Zoom in zwölf Ausschnitten durchgesehen, auffällige Stellen bis 10-fach. Heere in Farbe, Papier und Nacht von 0,9-fach bis 8,7-fach, dazu Klick, Schalter und Sprachwechsel. Rauchtest, Befunde, Daten, Bilder, Karte und `tools/pruefen.py` bestanden. Bildrate bei laufendem Tag mit zwei Heeren im Bild: rund 44 Bilder je Sekunde auf dem Mac, ohne Vergleichswert von vorher. Nicht geprüft: iPad.
- **Offen:** Die Ebene östlich von Mordor ist noch sehr leer. Unter dem Schatten aus Mordor sind die Heere von Rohan und Minas Morgul dunkler und schlechter zu lesen. Weitere Kriegszüge, etwa gegen Lórien und Thal, haben keine Wegdaten und fehlen deshalb. `water.geojson` muss mit `wasser.py` neu gebaut werden, ältere Kartenpakete haben den alten Stand.

---

## v2.36.0 (2026-12-24) Flüsse aus einem Guss, Holzplatz östlich von Isengart

- **Gebaut von:** Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Der Holzplatz bei Isengart war nicht mehr zu sehen, obwohl östlich Richtung Fangorn genug Platz ist. Flussläufe und Ufer sollen besser aussehen und mehr Teil der Karte sein.
- **Warum:** Der Holzplatz erschien erst nach dem Prolog. Meer, Seen, Ströme und Bäche waren getrennte Formen mit eigenen harten Rändern. Außerdem hielt die Karte Bachmündungen für abgebrochene Flüsse und zeichnete dort breite, spitze Seitenarme, etwa am Anduin bei Minas Tirith.
- **Änderung:**
  - `tools/web_export/wasser.py` (neu, läuft in `build_all.py` mit) verschmilzt alles Wasser zu einer Form und schreibt `water.geojson`. Bäche beginnen dünn, werden stufenlos breiter und öffnen sich an der Mündung. Die falschen Seitenarme sind weg.
  - `map_styles.js`: feuchter Boden am Ufer, heller Kies auf der Lichtseite, dunklere Böschung auf der Schattenseite, flaches Wasser am Rand und feine Strömungslinien statt einer harten Kontur. In der Nacht sind Bäche nicht mehr heller als die Ströme.
  - `hires_water.js`, `water_worker.js`: Die Berechnung im Browser entfällt. Fehlt `water.geojson`, zeigt die Karte das Wasser aus den alten Dateien, schlichter gezeichnet.
  - Cair Andros liegt als Insel im gemeinsamen Wasser. Der Bach vor Minas Morgul läuft dünn aus. Dafür zwei neue Wassertöne, die Farbtafel fasst jetzt 128 Töne.
  - Holzplatz größer, weiter östlich und ab dem Prolog zu sehen, bis die Ents Isengart angreifen (Tag 163).
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` und `tools/pruefen.py` bestanden. Schaukasten für alle vier Bereiche, Szenen, Bauwerke und Landschaft: 0 Fehler. Auf der Karte in Farbe, Papier und Nacht zwischen 1,4× und 10× angesehen, dazu der Ersatz ohne `water.geojson`.
- **Nicht geprüft:** iPad und Leistung der Web-Karte mit den neuen Wasserebenen.
- **Offen:** Der Holzplatz erscheint wie andere Entdeckungen erst im Nahzoom. Ältere Kartendaten-ZIPs enthalten `water.geojson` noch nicht.

## v2.35.1 (2026-12-24) Branch heißt high-res-karte

- **Gebaut von:** Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Die Karte und ihr Branch sollen High-Res-Karte heißen, nicht CK3-Karte.
- **Änderung:** Branch `ck3-karte` in `high-res-karte` umbenannt. `tools/pakete.py` vergleicht die Pakete jetzt mit dem neuen Namen, auch in den vier Paket-Branches. Ältere Protokolle und Notizen behalten den alten Namen.
- **Geprüft:** `tools/pakete.py pruefen` findet in allen vier Paketen den neuen Branch. Einzige Meldung ist die Anpassung an `tools/pakete.py` selbst.
- **Offen:** Die Meldung verschwindet, sobald die Pakete diesen Stand übernehmen. Auf GitHub liegt noch der alte Branch, bis der neue veröffentlicht und der alte dort gelöscht ist.

## v2.35.0 (2026-12-24) Paket Landschaft auf der High-Res-Karte

- **Gebaut von:** Gemini Helium (Antigravity), letzte Korrekturen Claude Opus 5.6 (Claude Code). Review und Zusammenführung: Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Heliums offene Korrekturen übernehmen und das Paket Landschaft in die Hauptkarte bringen. Die Karte heißt ab jetzt High-Res-Karte.
- **Warum:** Große Gegenden abseits der Handlung waren fast leer. Vier Motive waren nach dem Review noch nicht gut genug.
- **Änderung:** Paket Landschaft (`web/js/pakete/landschaft/`), Leitidee „Die stille Seite Mittelerdes“:
  - 13 neue Entdeckungen in Forodwaith, Minhiriath, Enedwaith, den Braunen Landen, der Ebene östlich des Düsterwalds, Rhûn, Khand und Harad. Vier haben eine Buchvorlage, neun sind frei ergänzt und so gekennzeichnet.
  - 10 Streu-Elemente, etwa Rentiere, Schneewehen, Heide, Steppengras, Kraniche und Schirmbäume.
  - Langgrund im Auenland mit Tabakscheune neu gezeichnet.
  - Von Opus neu gezeichnet: Terrassen der Braunen Lande, Birkensenke, Felstürme in Rhûn und Salzsenke in Khand. Dazu verschmierte Striche bei Wildwechsel, Rissboden und Erdrinnen berichtigt.
  - Beim Zusammenführen den Kahlhieb in Minhiriath neben den Bach gerückt.
- **Geprüft:** Rauchtest, Befunde, Daten, `karte_fest.py` und `tools/pruefen.py` bestanden. Schaukasten für Landschaft, alle vier Bereiche, Szenen und Bauwerke: 0 Fehler. Nach dem Zusammenführen neun Motive und die Übersicht in Farbe angesehen, die vier neuen von Opus vorher im Paket auch in Papier und Nacht.
- **Nicht geprüft:** iPad und Leistung der Web-Karte mit dem neuen Paket.
- **Offen:** Der Rissboden ist schlicht, sein heller Fleck fällt in der Nacht auf. Aus dem Auftrag fehlen noch fünf Entdeckungen, zehn neu gezeichnete Motive und zehn Dörfer.

## v2.34.0 (2026-12-24) Routen auf echten Wegen, Straßen durchs Tor, ruhigere Orte und Feuer

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Den Klickfehler hat Gemini Helium gefunden.
- **Wunsch des Nutzers:** Reisende sollen auf Wegen, Furten oder durch passendes Gelände ziehen und nicht quer durch alles. Straßen sollen am Tor eines Ortes ankommen. Orte sollen klar erkennbar sein, ohne unruhigen Hintergrund. Barad-dûr und der Schicksalsberg sollen langsamer und in Rot- und Orangetönen glühen. Dazu mehr Farbkontrast, feinere Leuchtfeuer, ernstere Zeichen für Nazgûl, fließende Übergänge zwischen Bach und Strom und ein geschlosseneres Gebirge um Minas Morgul.
- **Warum:** Viele Routen waren gerade Linien über Flüsse und Berge. Wege zielten auf den Mittelpunkt der Orte und verschwanden hinter Mauern. Breite Flüsse begannen stumpf und mit dunkler Küstenlinie.
- **Änderung, Wege und Routen:**
  - `tools/web_export/wegfinder.py` (neu) sucht Routen abseits der Wege: Berge, Wald, Sumpf und Flüsse kosten, Straßen und Furten sind günstig. `wege.py` und `wege.json` führen die Etappen, gemeinsame Etappen sind für alle Reisenden gleich.
  - `wege.json` nennt unter `tore` 18 Eingänge. Die Wege laufen dort hindurch, etwa in Isengart, Helms Klamm, Edoras, Minas Tirith, Minas Morgul und Moria. Der Grünweg endet jetzt in Fornost.
  - Frodo und Sam nehmen die Bockenburger Fähre. Die Schwarzen Reiter ziehen nach Bruchtal weiter (`weitere_wege.json`). Die Helden stehen direkt rechts über dem Schwarzen Tor.
- **Änderung, Landschaft und Orte:**
  - Minas Morgul und Cirith Ungol: ergänzte Berge, sichtbarer Weg mit Stufen, totes Land im Tal, Bach statt blauem Strich, Name von Cirith Ungol unter dem Turm.
  - Dol Guldur und Barad-dûr: keine Netze, Ruinen oder Berge direkt dahinter, dafür weicher Dunst. Barad-dûr ist etwas größer.
  - Flüsse (`hires_water.js`): Auch Ströme, die im Export Meer sind, laufen spitz aus. Alle Flussufer haben dieselbe Linie, die Wasserfarbe geht stufenweise über.
  - Leuchtfeuer: geschichteter Holzstoß auf einem Felsabsatz, schlankere und ruhigere Flammen, Name darunter.
  - Holzplatz näher an Isengart, Entthing von hohen Fangorn-Bäumen umringt, Schlackenhalden kleiner und direkt vor dem Schwarzen Tor.
- **Änderung, Darstellung:**
  - Feuer von Barad-dûr und Schicksalsberg (`overlay_fx.js`): Blutrot bis Orange, langsame Schwingungen in echter Zeit, unabhängig vom Filmtempo.
  - Mehr Kontrast und Sättigung in Farbe und Papier, einstellbar über `GRADE` in `hires_art.js`.
  - Neue Zeichen für Schwarze Reiter und Hexenkönig (`map_tokens.js`).
  - Klickfehler: In schmalen Fenstern waren Fundstücke zwischen Zoom 6,1 und 6,55 sichtbar, aber nicht anklickbar.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` und `tools/pruefen.py` bestanden. `karte_fest.py` prüft neu, dass Wege durch die Tore laufen und keine Route einen großen Fluss abseits von Brücke, Furt oder Fähre quert. Schaukasten für Eriador, Rhovanion, Gondor, Mordor, Szenen und Bauwerke: 0 Fehler. Trefferflächen im schmalen Fenster abgefragt. Auf der Karte angesehen in Farbe, stichprobenweise in Papier und Nacht. Film-Modus im Tempo „Show“ bis zur Schlacht um Helms Klamm ohne Fehler. Leistung der Pygame-Karte: Schieben im Mittel 8,0 ms, Zoomen 12,8 ms.
- **Nicht geprüft:** Film-Modus nach Helms Klamm, Verfolgen einer Gruppe mit den neuen Routen, iPad, das ruhigere Feuer bei laufendem Film in hohem Tempo.
- **Offen:** Bei Tharbad und an der Sarn-Furt gehen Reisende durchs Wasser, das ist so gewollt. In der Nacht sind schmale Bäche heller als die Ströme. Weil sich die Wegdaten geändert haben, passt ein früher weitergegebenes Kartenpaket nicht mehr zu diesem Stand.

## v2.33.0 (2026-12-24) Drachen, Dagorlad, Gorgoroth und Núrnen neu gezeichnet, Zoomwechsel ohne Sprung

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die auffälligen Stellen aus der Kartendurchsicht mit eigenen, ernsten und realistischen Zeichnungen im Stil von Tolkiens Welt ersetzen, mit mehr Details und Inhalten. Dazu die gefundenen Fehler beheben und den unscharfen Moment bei 1,7×, in dem die Gebirge „umschalten“.
- **Warum:** Im Norden lagen flache, durchscheinende Drachenbilder. In Gorgoroth wiederholten sich Krater und Lavastreifen wie Stempel, Dagorlad war grün mit Laubbäumen, das Núrnen-Meer freundlich blau. Beim Zoomen wurden die Berge kurz unscharf und sprangen.
- **Änderung, Zeichnungen:**
  - Drei Drachen des Nordens (`areas/rhovanion/drachen.js`): ein schlafender Feuerdrache in der Dürren Heide, der Kaltdrache vor Dáins Tor und das Gerippe von Scatha.
  - Gorgoroth (`hires_mordor.js`): Steinbruch, Krater, Aschekegel, Schlackenhalde, Schwefelfeld, eingestürzter Stollen, Lavaspalte, Rissfeld, erstarrter Strom und Bruchkante statt zweier Motive.
  - Dagorlad (`areas/mordor/ebene.js`): verbrannter Boden, tote Stämme statt Laub, Schlachtfeld mit Speeren und Bannern, gestürzter Belagerungsturm, verstreute Funde.
  - Núrnen-Meer: dunkles Wasser mit Tiefe, Salzkruste am Ufer, trübe Zuflüsse, dazu ein Salzufer mit Knechten.
  - Aschengebirge: breite, ausgebrannte Rücken statt dünner Nadeln (`hires_mountains.js`, `ranges.js`).
  - Sechs Arten elbischer Ruinen (`hires_ruins.js`) und fünf Arten von Spinnennetzen (`hires_webs.js`).
- **Änderung, Fehler:**
  - Zoomwechsel bei 1,7×: Übersichtsbilder feiner gerechnet (`hires_stamps.js`), die Vektorzeichnung blendet als Ganzes weich ein (`hires_layer.js`), Wegelinien laufen langsam aus.
  - Flüsse (`hires_water.js`): Der Anduin fließt unterhalb von Rauros durchgehend. Isen, Poros und Harnen laufen spitz zu, statt stumpf abzubrechen. Der gerade blaue Streifen in Harlindon ist weg.
  - Kringel an den Reichsgrenzen entfernt. Die Namen Pelennor, Emyn Muil, Fangorn, Totensümpfe und Orocarni stehen an ihrem Ort. Die Orocarni sind durchgehend rot.
- **Entfernt oder reduziert:** drei Drachenbilder aus dem Export, sie werden nur ausgeblendet. Die Mûmakil-Bilder im Süden bleiben.
- **Geprüft:** rauchtest, bilder, befunde, daten, karte_fest und leistung bestanden. Schaukasten aller vier Bereiche ohne Fehler. Die neuen Stellen in Mordor und im Norden in Farbe, Papier und Nacht angesehen, Elbenruinen und Netze nur in Farbe. Das Einblenden kostet im Browser etwa 5,5 ms je Bild bei doppelter Pixeldichte.
- **Offen:** Auf dem iPad nicht geprüft. Trübe Bäche gehen an der Grenze zu Mordor ohne Übergang in blaue über.

## v2.32.0 (2026-12-24) Orte am Wasser folgen dem Ufer, Filmkamera für Leuchtfeuer und Schlachten

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Gezeichnete Orte an Küste und Flüssen sollen besser in die Landschaft passen. Im Film-Modus soll die Kamera auf die Leuchtfeuer gehen und aus Schlachten herauszoomen, danach wieder hinein, sobald die Gruppe weiterzieht oder der Film woanders hinwechselt.
- **Warum:** Viele Häfen standen mit geradem Sockel quer über Wasser und Wiese. Die Filmkamera blieb immer nah an der Gruppe, dadurch war von einer Schlacht wenig und von den Leuchtfeuern nichts zu sehen.
- **Änderung:**
  - Neue Bausteine in `web/js/hires_harbour.js`: Kai, Böschung mit Kies und Schilf, Steg, Pflaster und Säulen im Wasser, alle entlang der echten Uferlinie.
  - Neu gezeichnet: Pelargir (Stadt steigt mit dem Ufer an, der Bach fließt hindurch), Harlond, Osgiliath (Kaimauern an beiden Ufern), Dol Amroth (Fels am Vorgebirge, Brandung nur im Meer), Forlond, Harlond in Lindon (um das Ende der Bucht), Annúminas (Kuppelhalle am Ufer, Säulen im See) und Tharbad (Ruinen auf beiden Ufern).
  - Ost-in-Edhil steht am Nordufer statt im Fluss, die zerbrochene Brücke von Tharbad liegt jetzt am Straßenübergang. Drei Klippen über dem Anduin beim Argonath sind entfernt (`weg` in `gelaende.json`).
  - Film-Modus (`film_scenes.js`, `routes_follow.js`): Die Kamera fährt mit dem Feuer von Amon Dîn bis Halifirien. Bei Schlachten zoomt sie auf das ganze Feld heraus und danach auf den vorherigen Zoom zurück. Wer dabei selbst zoomt, behält seinen Zoom. Im Zeitraffer läuft die Zeit dort langsamer: 9 Sekunden für die Leuchtfeuer, mindestens 4 je Schlacht.
  - Die Leuchtfeuer brennen ab Filmminute 532 statt 503, passend zur Szene im Film (`atmosphaere.json`, gilt auch für Pygame).
- **Geprüft:** rauchtest, bilder, befunde, daten, karte_fest und leistung bestanden. Schaukasten Eriador und Gondor ohne Fehler. Alle geänderten Orte bei 10× in Farbe angesehen, vier davon auch in Papier oder Nacht. Kamerafahrten bei 120×, 240× und Show aufgezeichnet.
- **Offen:** Auf dem iPad nicht geprüft. Die Szenenzeiten sind aus dem Gedächtnis gesetzt und nur auf einige Minuten genau. Im Zeitraffer „Show“ werden kurze Szenen weiter übersprungen, auch einzelne Schlachten.

## v2.31.0 (2026-12-23) Feste Wege und Routen, geschlossenes Schattengebirge, neue Sümpfe

- **Gebaut von:** Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Straßen an die drei Furten führen und doppelte Wege entfernen. Routen der Figuren auf die Wege legen und Strecken abseits der Wege kenntlich machen. Orte und Wege mit festen Koordinaten sichern. Dazu Gebirge um Durthang und hinter Minas Morgul, runde Hügel in den Emyn Muil, mehr Fangorn am Entthing, bessere Sümpfe, Cair Andros besser einbinden, Cormallen versetzen und die Unschärfe bei 2,1× bis 2,3× beheben.
- **Warum:** Wege lagen an drei Stellen im Code, Routen hatten eigene Kurven. Deshalb liefen sie auseinander.
- **Änderung:**
  - Wege und Routen: `assets/karte_stil/wege.json` ist die einzige Quelle für beide, `tools/web_export/wege.py` erzeugt daraus Straßen, Brücken und Routen. Straßen treffen Sarn-Furt, Bruinen-Furt und Isenfurten. Zwischen Helms Klamm und Edoras und im Auenland gibt es keinen Doppelweg mehr.
  - Abseits der Wege und auf dem Wasser ist eine Route gestrichelt oder gepunktet (`web/js/routes_follow.js`), Hinweis unter der Legende.
  - Gelände: `assets/karte_stil/gelaende.json` und `tools/web_export/gelaende.py` setzen eigene Berge, runde Kuppen, Bäume und Sumpfstücke.
  - Sümpfe neu gezeichnet (`web/js/hires_marsh.js`): Tümpel, Priele, Bulten und Schilf wachsen zu einer Fläche zusammen. Die Totensümpfe haben dunkles Wasser und nur noch wenige Lichter.
  - Cair Andros ist eine lange Felsinsel in Schiffsform zwischen zwei Armen des Anduin. Cormallen liegt zwischen Anduin und Ithilienstraße, die Sarn-Furt am Brandywein (`web/js/shore.js`).
  - Der Wechsel von Bild zu Vektor dauert nur noch einen Hauch (Zoom 6,10 bis 6,16 statt 6,10 bis 6,55). Vorher lagen beide halb durchsichtig übereinander.
  - Neue Prüfung A.6 `tests/karte_fest.py`: Orte (`assets/karte_stil/orte.json`), Wege, Furten, Brücken, Routen und Gelände.
- **Entfernt oder reduziert:** alte Wegeliste in `export_vectors.py`, Angleichen der Routen in `export_world_data.py`, Windungen im Browser (`hires_roads.js`).
- **Geprüft:**
  - Rauchtest, Prüfbilder, Leistung (Pygame), Befunde, Datenprüfung und Karte bestanden.
  - Schaukasten aller vier Gegenden, Szenen und Bauwerke: 0 Fehler. Zwei Entdeckungen standen zuerst hinter neuen Bergen, die Berge sind verschoben.
  - In Farbe angesehen: Mordor, Emyn Muil, Totensümpfe, Fangorn, alle drei Furten, Auenland, Rohan. Papier und Nacht nur am Ausschnitt Emyn Muil bis Cair Andros.
- **Offen:**
  - Beim Verschieben über Mordor bei 9× lagen im eingebauten Browser im Median 33 ms zwischen zwei Bildern. Einen Vergleichswert von vorher gibt es nicht, auf dem iPad nicht gemessen.
  - Flussläufe stammen aus den Mod-Daten und stehen nicht im Repo. Geprüft wird nur, dass Furten und Brücken an ihnen liegen.
  - Kartendaten müssen neu erzeugt werden (`build_all.py`), ältere Karten-Zips passen nicht mehr zum Code.
  - Die Pygame-Version nutzt weiter ihre eigenen Wege aus `roads.json`.

## v2.30.0 (2026-12-23) Paket Szenen auf der Karte

- **Gebaut von:** Claude Sonnet 5.6 (Claude Code) in einer eigenen Sitzung. Zusammenführung und Review: Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Das fertige Paket Szenen in die Hauptkarte übernehmen.
- **Änderung:** Paket Szenen (`web/js/pakete/szenen/`): 23 neue Augenblicke aus der Geschichte, etwa Gandalfs Kampf an der Wetterspitze, der Schuss bei Sarn Gebir, Gwaihir auf dem Gipfel und Gollum auf dem Stamm. Die meisten stehen nur an ihren Tagen auf der Karte. Dazu fünf Motive in Gondor neu gezeichnet.
- **Geprüft:**
  - Schaukasten Szenen: 28 Entdeckungen, 0 Fehler, 3 Hinweise (Tom am Alten Weidenmann, Gildor nahe Maggots Hof, Arwen an der Bruinen-Furt). Alle drei sind gewollte Nachbarschaft.
  - Nach dem Zusammenführen in Farbe angesehen: Sarn-Furt, Bruinen-Furt, Auenland bis Bree, Carrock. Papier und Nacht nur vorher im Paket.
- **Offen:**
  - Beorninger, Anfalas-Zug und Hügelgrab sind nachts schwach lesbar.
  - Szenen mit festen Tagen findet man nur, wenn man den Tag trifft.

## v2.29.0 (2026-12-23) Paket Bauwerke auf der Karte, Ödnis vor dem Schwarzen Tor

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Das Paket entstand in einer eigenen Sitzung, Zusammenführung und gemeinsame Änderungen in der Hauptsitzung mit demselben Modell. Zwei Hinweise kamen von Gemini „Helium“ (Antigravity).
- **Wunsch des Nutzers:** Das fertige Paket Bauwerke in die Hauptkarte übernehmen.
- **Änderung:**
  - Paket Bauwerke (`web/js/pakete/bauwerke/`), Leitidee „Jedes Bauwerk trägt seine Wunde“:
    - Zwölf neue Entdeckungen, etwa die Hand am Meer von Rhûn, die Reihe der Grabreiter und das verlorene Schlangenbanner.
    - Acht Orte neu gezeichnet: Isenmünde (Carach Angren), Durthang, Framsburg, Tarnost und vier Furten.
    - Vier Motive der Bereiche ersetzt: Durinsturm, Durins Stein, Tarlangs Hals, Morgulblumen.
  - Zisterne an der Heerstraße beim Übernehmen um ein Drittel verkleinert, sie war neben den Orks zu groß.
  - Ödnis vor dem Schwarzen Tor (`web/js/areas/mordor/details.js`): verbrannter Boden statt Gras. Dafür kennen Streu-Elemente das Feld `under`: Boden, der unter allem liegt und nichts verdrängt (`hires_details.js`, `hires_worker.js`, `areas/check.js`, `areas/README.md`).
  - Fenstergröße (`map_engine.js`, `hires_layer.js`): Änderte sich das Fenster während des Ladens, lagen die Zeichnungen versetzt zum Untergrund, Bäume standen im Wasser. Die Karte gleicht ihre Größe jetzt selbst ab.
- **Geprüft:**
  - Schaukasten Bauwerke 0 Fehler und 1 Hinweis (Durinsturm überschneidet Durins Stein), Mordor 0 Fehler und 0 Hinweise.
  - Ödnis bei 8× in Papier, Farbe und Nacht angesehen, dazu bei 4× in Farbe. Von den neuen Motiven nach dem Zusammenführen nur eine Auswahl in Farbe angesehen, alle anderen vorher im Paket.
  - Fenster während des Ladens von 1000×700 auf 1500×950 geändert: Karte und Rahmen gleich groß, Zeichnungen am richtigen Platz. Auf dem iPad nicht geprüft.
  - Gemeldet war, dass zwei Entdeckungen in den Braunen Landen beim Anklicken die Karte des Gebiets öffnen. Mit echten Klicks nicht nachvollziehbar, nichts geändert.
  - Alle fünf Tests bestanden, `leistung`: Schieben 8,62 ms.
- **Offen:**
  - Sarn-Furt liegt neben der Straße statt auf ihr. An Isen- und Bruinenfurt führt die Straße am Übergang vorbei.
  - Die rote Linie eines Heerzugs läuft quer über die Isenmünde.

## v2.28.1 (2026-12-23) Beorns Ponys neu gezeichnet

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Die ersetzte Fassung stammte von Grok 4.7 (Grok Build).
- **Wunsch des Nutzers:** Das Pony bei Beorn wirkte wie von einem Kind gezeichnet.
- **Warum:** Der Rumpf war ein Klotz, der Kopf hing ohne Hals herab, und das Tier stand zwischen Bienenkörben und Honigkuchen eingeklemmt.
- **Änderung:**
  - `web/js/areas/rhovanion/details.js`: zwei Ponys statt einem, eines grast, das andere hebt den Kopf. Neue Lage auf der freien Wiese nördlich des Hofs (3991, 1011), Titel „Beorns Ponys“.
  - `web/js/hires_figures.js`: `horse()` kennt die Option `pony` mit kurzen Beinen, kräftigem Hals und Behang. Pferde ohne diese Option bleiben unverändert.
- **Geprüft:** Schaukasten Rhovanion 0 Fehler, die 3 Hinweise betreffen andere Motive. Karte bei 10× in Papier, Farbe und Nacht angesehen, Info-Karte öffnet sich. `rauchtest`, `bilder`, `befunde` und `daten` bestanden. `leistung` lag im ersten Lauf mit 9,33 ms über dem Ziel von 9,0 ms, im zweiten bei 8,98 ms, beide Male neben anderen laufenden Programmen. Die Änderung betrifft nur die Web-Karte.
- **Offen:** Das Zugpony am Erzkarren im Paket Feinschliff hat noch eine eigene Zeichnung und könnte dieselbe Form nutzen.

## v2.28.0 (2026-12-23) Arbeit in Paketen statt Gegenden

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Stärken der Modelle gezielt nutzen, mit eigenen Arbeitsordnern dafür.
- **Warum:** Bisher durfte jedes Modell nur in seiner Gegend zeichnen. Wer gut Szenen oder Bauwerke zeichnet, konnte das auf dem Rest der Karte nicht einbringen.
- **Änderung:**
  - Vier Pakete: Szenen, Bauwerke, Landschaft, Feinschliff. Regeln, Aufträge und Protokolle unter `pakete/`, Code unter `web/js/pakete/`.
  - `web/js/areas/index.js` führt Bereiche und Pakete zusammen. Ein Paket ergänzt Neues oder ersetzt vorhandene Motive, Orte und Dörfer, ohne die Dateien der Bereiche zu ändern.
  - Schaukasten: Pakete wählbar, Fehler bei unbekannten oder doppelt vergebenen Motiven.
  - `tools/pakete.py` ersetzt `tools/bereiche.py`. `/modelle.html` zeigt die Pakete zusätzlich zu den Bereichen.
- **Geprüft:** Schaukasten aller vier Bereiche unverändert mit 0 Fehlern. Testlauf mit Probemotiven in einer Kopie: Neues, Ersatz, Ort und Dorf erscheinen, ein unbekanntes und ein doppelt vergebenes Motiv werden gemeldet. Alle fünf Tests bestanden. Mit echten Zeichnungen sind die Pakete noch nicht erprobt.
- **Offen:** Überschneidungen zwischen neuen Motiven zweier Pakete fallen erst beim Zusammenführen auf. Die Aufträge nennen deshalb getrennte Gegenden.

## v2.27.1 (2026-12-23) Handschuh als Mauszeiger

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Der Mauszeiger soll über der Karte wieder der Kettenhandschuh sein und beim Ziehen zugreifen.
- **Warum:** Den Handschuh gab es nur in der Pygame-Version. In der Web-Karte stand über jedem Land der Zeigefinger, weil Gegenden anklickbar sind, und überdeckte auch die Greifhand.
- **Änderung:** `web/js/map_cursor.js` (neu) zeichnet offene Hand und Faust mit den Formen aus `middle_earth_hud.py`, auch scharf auf Retina-Bildschirmen. `web/js/map_engine.js`: Der Zeigefinger erscheint nur noch über Orten, Entdeckungen und Figuren, nicht über Gegenden.
- **Geprüft:** Im Browser offene Hand, Faust beim Ziehen und Rückkehr beim Loslassen. Safari (WKWebView) übernimmt die Angabe. `rauchtest`, `befunde`, `daten` und `bilder` bestanden. `leistung.py` nicht wiederholt, die Pygame-Karte ist unverändert.

## v2.27.0 (2026-12-23) Alle vier Bereiche zusammengeführt

- **Gebaut von:** Gemini Helium (Antigravity), Grok 4.7 (Grok Build), Claude Sonnet 5.6 (Claude Code), Claude Opus 5.6 (Claude Code). Eriador von Helium, Nebelgebirge und Rhovanion von Grok, Rohan und Gondor von Sonnet, Mordor, Rhûn und Harad von Opus. Durchsicht, Zusammenführung und die Korrekturen unten: Claude Opus 5.6.
- **Wunsch des Nutzers:** Rhovanion durchsehen, dann alle vier Bereiche zusammenführen. Elemente sollen nicht mehr an falschen Stellen liegen.
- **Änderung:**
  - Aus den Bereichen: Die Karte hat jetzt 179 Entdeckungen (Eriador 52, Rhovanion 40, Gondor 59, Mordor 28), eigene Dörfer je Gegend und viele neu gezeichnete Motive. Einzelheiten stehen in den Protokollen unter `bereiche/`.
  - `web/js/areas/rhovanion/details.js`: „Höhle am Pass“ und „Verlassener Stollen“ vom Flachland und aus dem Düsterwald an den Rand ihrer Gebirge gerückt.
  - `web/js/hires_stamps.js`: Dörfer bekommen mehr verschiedene Bilder, und Nachbardörfer nehmen möglichst nicht dasselbe. Um Umbar teilten sich vorher neun Dörfer zwei Bilder.
  - `web/js/areas/eriador/details.js`, `web/js/areas/README.md`: Trollhöhle mit `off_mountain` als richtig gelegen markiert, Feld beschrieben.
- **Geprüft:** Zusammenführung ohne Konflikte. Schaukasten aller vier Bereiche ohne Fehler. Karte in den drei Stilen an einzelnen Stellen angesehen. Alle fünf Tests bestanden (`leistung.py`: Schieben im Mittel 8,64 ms). Ladezeit in Safari auf dem Mac mit den zusätzlichen Dorfbildern unverändert.
- **Offen:** In Rhovanion sind Hütten, Stollen und Karren schlicht, Elbenboote und Elbenfeuer auf der Karte klein, die weißen Steine halb von einem Mallorn verdeckt. In Mordor fehlen 12 geplante Entdeckungen, die Morgulblumen erkennt man kaum. In Gondor sind Tarlangs Hals und die Drúedain klein. Das Ufer des Anduin im Nindalf ist noch unterbrochen.

## v2.26.0 (2026-12-23) Film-Modus

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Ein Modus, in dem die Kamera während des Films immer den Figuren folgt, die gerade zu sehen sind, und mit umschaltet, wenn der Film zur nächsten Gruppe wechselt.
- **Warum:** „Auto (Handlung)“ kennt nur die 24 Ereignisse der Zeitleiste und folgt über lange Strecken einer einzigen Gruppe.
- **Änderung:**
  - `web/js/film_scenes.js` (neu): 100 Szenen der Extended Editions mit der Gruppe oder dem Ort im Bild, eigene Kurztitel in Deutsch und Englisch. Im Zeitraffer bleibt die Kamera mindestens vier Sekunden bei einer Gruppe.
  - `web/js/routes_follow.js`: neues Ziel `film`, weiche Fahrt zur nächsten Gruppe, folgt auch festen Orten wie Isengart oder Bruchtal.
  - `web/js/timeline.js`: Taste „Film-Modus“ (auch K), Tempo „1×“ in Echtzeit, um die Karte neben dem Film laufen zu lassen.
  - `web/js/hud.js`, `web/js/i18n.js`, `web/index.html`, `web/css/hud.css`: Anzeige, wer gerade im Bild ist, mit Tasten zum vorigen und nächsten Gruppenwechsel. Der Bildschirm bleibt wach, solange der Film-Modus läuft.
- **Geprüft:** Alle 94 Gruppenwechsel angesprungen, jeder hat ein Ziel und einen Namen. „1×“ läuft mit Faktor 1,00. Wechsel bei 120×, Wegziehen und Wiedereinschalten, „Nur Karte“ und iPad-Größe im Browser angesehen. Alle fünf Tests bestanden, auch `leistung.py` (Schieben im Mittel 8,16 ms). Nicht neben dem echten Film geprüft, Bildschirm-Wachhalten nicht auf dem iPad geprüft.
- **Offen:** Die Szenenzeiten stammen aus dem Gedächtnis und sind nur auf einige Minuten genau. Der Tag auf der Karte läuft weiter nach den 24 Ereignissen, deshalb steht eine Gruppe manchmal noch nicht an dem Ort, den die Szene zeigt.

## v2.25.0 (2026-12-23) Schnell auf dem iPad, Carn Dûm im Gebirge, Prüfung der Lagen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auf dem iPad dauert der Start 8 bis 10 Sekunden und das Zoomen 3 bis 4, das soll schneller werden. Carn Dûm gehört ins Gebirge, und falsche Lagen sollen allgemein nicht mehr vorkommen.
- **Warum:** Safari führt Seiten, die über `http://` von einer anderen Adresse als localhost kommen, in einem besonders gesicherten Prozess ohne JIT-Compiler aus. JavaScript lief dort etwa 25-mal langsamer. Carn Dûm stand auf dem Punkt aus den Kartendaten, und dessen Grafschaft endet knapp vor den Bergen Angmars.
- **Änderung:**
  - `web/server.py`: Mit `--lan` läuft der Server verschlüsselt. Das Zertifikat entsteht beim ersten Start in `.tls/` (steht in `.gitignore`), `http://` wird auf dieselbe Adresse mit `https://` umgeleitet. Fehlt `openssl`, läuft er wie bisher und sagt das. Safari warnt einmal vor dem selbst erzeugten Zertifikat.
  - `web/js/map_engine.js`: drei MapLibre-Worker statt einem.
  - `web/js/shore.js`, `web/js/areas/eriador/`: Carn Dûm und seine Vorwerke in die Bergkette gerückt, die Schneefläche davor zurückgenommen.
  - `tests/daten.py`: prüft 56 benannte Orte darauf, ob sie im Gebirge, am Gebirge, am Wasser oder im Wald liegen.
  - `web/js/areas/check.js`, `web/js/hires_worker.js`: Der Schaukasten meldet Entdeckungen mit Namen wie Höhle, Pass oder Stollen, die nicht im Gebirge liegen. Ausnahme je Eintrag: `off_mountain: true`. Dazu ein Satz in den gemeinsamen Regeln.
- **Geprüft:** In einem Safari-Fenster (WKWebView) auf dem Mac: Kartenlogik bereit nach 2,0 bis 2,8 statt 5,8 Sekunden, ganze Karte ruhig nach 6 bis 8 statt 26 Sekunden, neue Ausschnitte in 0,2 bis 1,2 statt 0,9 bis 5 Sekunden. Umleitung und Sperre fremder Pfade geprüft. Die Lagenprüfung schlägt ohne die Korrektur an Carn Dûm an. `rauchtest`, `bilder`, `befunde` und `daten` bestanden. `tests/leistung.py` nicht bestanden (Schieben im Mittel 9,69 statt unter 9,0 ms, der Mac war durch andere Programme belastet, die Python-Karte ist unverändert). Nicht auf dem echten iPad gemessen.
- **Offen:** Im Bereich Rhovanion liegen „Höhle am Pass“ im Flachland und „Verlassener Stollen“ im Düsterwald. Die Pygame-Karte zeigt Carn Dûm weiter am alten Punkt. Die Trollhöhle wird gemeldet, liegt aber richtig in den Trollhöhen und braucht beim Zusammenführen `off_mountain`.

## v2.24.0 (2026-12-23) Schnelleres Nachladen und neues Tempo

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auf dem iPad laden Bergketten und Elemente zum Teil langsam nach. Der Film wirkt streckenweise zu langsam, dazu soll es eine höhere Geschwindigkeit als Show geben, 30× und 60× liegen zu nah beieinander.
- **Warum:** Fertige Ausschnitte wurden verworfen, sobald beim Schieben eine neuere Anfrage lief. Jeder Ausschnitt entstand ganz neu, auch wenn das meiste schon im Bild war. Im Film steht der Kalender in den ersten 40 Minuten still, und um Helms Klamm vergeht in 105 Minuten nur ein Tag. Auf langsamen Geräten verlor er zusätzlich Zeit.
- **Änderung:**
  - `web/js/hires_layer.js`: Zwischenstände werden beim Schieben gezeigt. Fehlt der sichtbare Teil, kommt er zuerst und der Rand danach. Beim Hineinzoomen wird früher vorgerechnet.
  - `web/js/hires_worker.js`: Fertige Zeichnungen bleiben für den nächsten Ausschnitt liegen, bis zu 100.000 Flächen.
  - `web/js/hires_stamps.js`: Die Bilder der Übersicht entstehen in kleinen Portionen, eine Anfrage für die Nahansicht wartet nicht mehr darauf.
  - `web/js/hires_forest.js`: Plätze für neue Bäume werden erst aussortiert und dann der Reihe nach gefüllt.
  - `web/js/water_worker.js` (neu): Ufer, Meer und Flussenden entstehen in einem eigenen Prozess.
  - `web/js/timeline.js`, `web/js/bus.js`: Tempo 120×, 240×, 480× und „Show“ (960×), Start mit 120×. Strecken, in denen der Kalender kaum vorankommt, laufen bis zu 4× schneller.
- **Entfernt oder reduziert:** Tempo 15×, 30× und 60×.
- **Geprüft:** Rechenzeit auf dem Mac: Start der Zeichnungen 1,9 auf 0,8 Sekunden. Ein leicht verschobener Ausschnitt braucht 29 statt 76 Millisekunden, derselbe Ausschnitt bei 2,5× 58 statt 281. An fünf Ausschnitten sind die Dreiecke mit altem und neuem Verfahren gleich. Alle vier Tempi nachgemessen, „Show“ läuft in 26 Sekunden durch. Karte in iPad-Größe in Papier, Farbe und Nacht angesehen, Schaukasten Gondor 0 Fehler. Vier von fünf Tests bestanden. `tests/leistung.py` fiel in drei Läufen durch (Schieben im Mittel 9,4 bis 17,5 statt unter 9,0 ms): Die Pygame-Dateien sind unverändert, der Rechner war durch andere Programme ausgelastet.
- **Offen:** `tests/leistung.py` auf ruhigem Rechner wiederholen. Nicht auf einem echten iPad gemessen. Große Ausschnitte um 2,5× haben weiter viele Dreiecke, das Hochladen kostet dort am meisten. Beim Filmtempo gilt die Zahl nur für zügige Strecken, die Uhr des Films läuft in ruhigen schneller.

---

## v2.23.3 (2026-12-23) Flüsse enden sauber an der Küste

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Flüsse sollen nicht mehr als Striche ins Meer oder in andere Flüsse ragen. Danach Rückmeldung an die vier Bereiche.
- **Warum:** Im Export laufen Flüsse ein Stück ins Meer weiter, und sie wurden über dem Wasser gezeichnet. Jeder Nebenfluss brachte seinen dunklen Rand bis in den größeren Fluss mit.
- **Änderung:**
  - `web/js/map_styles.js`: Flüsse liegen jetzt unter Meer und Seen. Erst werden alle Ränder gezeichnet, dann alles Wasser, die breiten Flüsse zuletzt.
  - `web/js/hires_water.js`, `web/js/hires_worker.js`: Flüsse werden beim Laden an der Küste abgeschnitten, damit auch weiter draußen nichts ins Meer ragt.
  - `bereiche/A-261223-Rückmeldung 2 alle Bereiche.md`: Ergebnis der Durchsicht und Korrekturen je Bereich.
- **Geprüft:** Farbe von 1× bis 10×, Papier und Nacht bei 4× und 8×, vor allem Meer von Rhûn, Umbar, Harnen, Anduin-Mündung, Golf von Lhûn und Nindalf. Alle fünf Tests bestanden. Das Abschneiden kostet beim Laden etwa 0,2 Sekunden im Hintergrund.
- **Offen:** Bis die Küste berechnet ist, sind die Striche beim Laden in mittleren Zoomstufen kurz zu sehen. Im Nindalf ist das Ufer des Anduin durch die vielen Zuflüsse stark unterbrochen.

---

## v2.23.2 (2026-12-23) Graue Anfurten an der Mündung des Lhûn

- **Gebaut von:** Claude Opus 5.6 (Claude Code), mit den Hallen und Schiffen von Gemini Helium (Antigravity)
- **Wunsch des Nutzers:** Die Schiffe der Grauen Anfurten sollen im Wasser liegen, und der Hafen soll Teil der Karte sein statt eines aufgesetzten Bildes.
- **Warum:** Die Schiffe kamen aus einer eigenen Funktion des Bereichs, die `shore.js` nicht beachtete. Der Hafen war ein freistehendes Bild neben dem Strom. Forlond und Harlond in Lindon hatten denselben Fehler.
- **Änderung:**
  - `web/js/areas/eriador/places.js`: `greyHavens` neu, gezeichnet nach der Uferlinie der Karte. Kais an beiden Ufern, Hallen und Häuser am Hang, Círdans Halle mit Turm, Stege, zwei Leuchtpfeiler und fünf Schiffe im Strom.
  - `harbourGreyShip` beachtet jetzt `shore.js`. Die Schiffe von Forlond und Harlond auf dem Land sind weg.
  - `web/js/hires_ships.js`: je ein Elbenschiff vor Forlond und Harlond im echten Wasser. `web/js/shore.js`: Lage der Anfurten.
- **Geprüft:** Farbe von 1,5× bis 10×, Papier und Nacht bei 9×, dazu Forlond und Harlond in Farbe bei 10×. Schaukasten Eriador 0 Fehler, alle fünf Tests bestanden.
- **Offen:** Harlond in Lindon steht weiter mit dem Rücken zur Bucht. Die weißen Türme und Säulenkreise ringsum sind noch die Grundfassung. Der Schaukasten zeigt die Anfurten ohne Wasser.

---

## v2.23.1 (2026-12-23) Rückmeldung an alle vier Bereiche

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die neuen Arbeiten durchsehen und jedem Bereich gezielt sagen, was als Nächstes besser werden soll.
- **Änderung:** Neu je Bereich eine Datei `bereiche/<nr>-<name>/A-261223-Rückmeldung ….md` mit Freigaben, Nachbesserungen, nächsten Aufgaben und Ablauf. Keine Änderung an der Karte.
- **Geprüft:** Alle Zeichnungen der vier Schaukästen in Farbe angesehen, dazu elf Ausschnitte der Karte in Farbe.
- **Offen:** Texte und Quellen nicht neu geprüft, Papier und Nacht nicht einzeln durchgesehen.

---

## v2.23.0 (2026-12-23) Alle vier Bereiche in einer Karte

- **Gebaut von:** Gemini Helium (Antigravity) für Eriador, Grok 4.7 (Grok Build) für Rhovanion, Claude Sonnet 5.6 (Claude Code) für Rohan und Gondor, Claude Opus 5.6 (Claude Code) für Mordor. Zusammenführung: Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Die Arbeit aller vier Bereiche in einer Karte zusammenbringen und danach mit diesem Stand weiterarbeiten.
- **Warum:** Die Bereiche lagen bisher auf eigenen Branches, die Hauptkarte zeigte keine der neuen Entdeckungen und Ortszeichnungen.
- **Änderung:**
  - `bereich/eriador`, `bereich/rhovanion`, `bereich/gondor` und `bereich/mordor` in `ck3-karte` zusammengeführt, ohne Konflikte. Geändert sind nur `web/js/areas/<bereich>/` und die Protokolle unter `bereiche/`.
  - Die Karte hat jetzt 148 Entdeckungen: Eriador 52, Rhovanion 40, Rohan und Gondor 49, Mordor 7. Dazu kommen 28 Streu-Elemente und neue Zeichnungen vieler Orte.
  - `web/js/areas/gondor/data_gondor.js`: Das leere Grab liegt am Fuß des Halifirien. Es lag noch in der Ebene, weil der Berg inzwischen versetzt wurde.
- **Geprüft:** Farbe an sieben Ausschnitten, Papier und Nacht an je einem, keine Fehler. Schaukasten aller Bereiche 0 Fehler, `tools/pruefen.py` 5/5.
- **Offen:** Der letzte Stand von Eriador und Rhovanion ist noch nicht im Einzelnen begutachtet. Mordor, Rhûn und Harad stehen erst bei der Probe, Umbar und Minas Morgul sind noch die alten Zeichnungen. Der Schaukasten gibt 11 Hinweise auf verdeckte Entdeckungen, die meisten davon sind in Orte hineingezeichnet.

---

## v2.22.0 (2026-12-23) Anduin ohne Kante, Schrift am richtigen Platz

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Schiffe bei Pelargir sollen im Wasser liegen, der Anduin soll östlich der Stadt nicht mit einer Kante abbrechen. Beschriftungen sollen dort stehen, wo sie hingehören und hineinpassen, ohne Wichtiges zu verdecken. „Anduin“ stand weit westlich vom Fluss.
- **Warum:** Breite Flüsse sind im Export Seen, ihre Mündungen Meer. Beide zogen eine Uferlinie quer durch den Strom. Im Papier-Stil hatte das Meer die Farbe des Landes, Schiffe wirkten gestrandet. Die Schrift hatte feste Punkte und kannte weder Flussläufe noch Zeichnungen. Bei versetzten Orten rückte sie erst im Nahzoom mit.
- **Änderung:**
  - Neu `web/js/hires_water.js`: Uferlinien mit Wasser auf beiden Seiten fallen weg, das ganze Meer bekommt beim Hineinzoomen die Farbe der Flüsse. Im Papier-Stil ist es immer leicht getönt.
  - Neu `web/js/river_names.js` und `web/js/hires_labels.js`: Flussnamen folgen dem Lauf, im breiten Strom auf dem Wasser, sonst am Ufer. Lange Flüsse tragen ihren Namen mehrmals. Städte bekommen die Seite, an der am wenigsten verdeckt wird, Gegenden den freiesten Platz in ihrer Nähe, Meere stehen auf dem Wasser. Der Platz wird beim Laden bestimmt und bleibt in allen Zoomstufen gleich.
  - `web/js/hires_places.js`: misst die wirklich gezeichnete Größe jedes Ortes, `web/js/overlay_fx.js` richtet die Schrift daran aus.
  - `web/js/hires_ships.js`, `web/js/shore.js`: Schiffe liegen in der Mitte des Anduin, Pelargir und Linhir stehen direkt am Ufer.
- **Entfernt oder reduziert:** Boote in den Zeichnungen von Pelargir und Linhir, dunkler Schein um die Flussnamen im Farb-Stil.
- **Geprüft:** Hauptstand und Test-Zusammenstellung mit allen vier Bereichen, 0,6× bis 10×. Farbe an rund 15 Ausschnitten, Papier und Nacht an je zwei bis vier. Abstand der Schiffe zum Ufer gemessen. Schaukasten in allen Bereichen 0 Fehler, `tools/pruefen.py` 5/5.
- **Offen:** Englische Namen nutzen die Plätze der deutschen, angesehen wurde nur ein Ausschnitt. Im dichten Wald und Gebirge verdeckt Schrift weiter einzelne Bäume und Gipfel. „Weißes Gebirge“ ist bei 1× auf den hellen Gipfeln schwer zu lesen. Pygame-Version unverändert. Nicht auf dem iPad geprüft.

---

## v2.21.0 (2026-12-23) Häfen an der echten Küste, feinere Wege

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Städte am Wasser sollen ohne blaues Fundament an der Küste stehen, etwa Umbar und Pelargir. Die Schiffe sollen weiter draußen im Meer zu sehen sein. Die Wege sollen feiner und detaillierter werden. Außerdem eine 3D-Karte als spätere Ausbaustufe merken.
- **Warum:** Rund 20 Orte brachten eine eigene Wasserfläche mit, obwohl das Wasser der Karte daneben lag. Die Straßen waren schnurgerade, gleichmäßig gestrichelt und sahen aus wie Bahnlinien.
- **Änderung:**
  - Neu `web/js/shore.js`: legt je Ort fest, wie er am echten Wasser steht. Umbar, Pelargir, Linhir, Graue Anfurten, Forlond, Harlond, Annúminas, Tharbad und andere rücken samt Schrift ans Ufer. Cair Andros und der Carrock liegen als Inseln im Fluss, Bruchtal und Minas Morgul haben einen Bach statt eines Beckens. `water()` und `boat()` in `web/js/hires_kit.js` richten sich danach, die Bereichsordner bleiben unverändert.
  - Neu `web/js/hires_ships.js`: 13 Schiffe im offenen Wasser. Korsaren westlich von Umbar, Schiffe Gondors vor Dol Amroth, Kähne auf dem Anduin, Elbenschiffe in Lindon.
  - Neu `web/js/hires_roads.js`: gewundene Wege mit ungleichem Rand, Wagenspuren, Pflasterresten in Arnor und Gondor, Gras, Steinen und Meilensteinen. Pfade sind schmale Trittspuren, die Rammas ist eine Mauer. Die Übersicht (`web/js/map_styles.js`) zeigt dieselben Windungen als dünne Linien.
  - `web/js/hires_small.js`: Furten sind seichte Stellen im Fluss statt blauer Scheiben.
  - `bereiche/`: neue Regel „Orte bekommen kein eigenes Wasser“, neue Datei zur Ausbaustufe 3D-Karte.
- **Entfernt oder reduziert:** gestrichelte Straßenlinien. Dörfer, die im neuen Platz einer versetzten Stadt stünden, fallen weg.
- **Geprüft:** in einer Test-Zusammenstellung mit den Ständen aller vier Bereiche. Rund 20 Orte in Farbe bei 10×, dazu 1× und 3×, Papier und Nacht je zwei Ausschnitte bei 8×. Alle Schiffe liegen im Wasser, Wege bleiben sichtbar, wenn die Ebene Symbole aus ist. Schaukasten in allen vier Bereichen 0 Fehler, `tools/pruefen.py` 5/5.
- **Offen:** Die Pygame-Version zeigt weiter die alten Wege und Häfen. Harlond in Lindon steht mit dem Rücken zum Meer. Umbar hat noch die goldenen Märchenkuppeln. Bei Henneth Annûn läuft die Straße ein Stück hinter den Bergen. Nicht auf dem iPad geprüft.

---

## v2.20.1 (2026-12-23) Leuchtfeuer wieder am Weißen Gebirge

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Leuchtfeuer stehen als einzelne Berge vor dem Gebirge, das sieht falsch aus. Sie sollen wieder zum Gebirge gehören.
- **Warum:** In v2.7.0 rückten sie nach Norden in die Ebene, seit v2.20.0 waren sie dazu gleichförmige Kegel.
- **Änderung:**
  - `atmosphaere.json`, `city_icons.py`: alle sieben Leuchtfeuer an den Nordrand des Weißen Gebirges gesetzt. Gilt für Web-Karte und Pygame.
  - `web/js/hires_mountains.js`, `web/js/hires_art.js`: unregelmäßige Vorberge mit Schultern und zwei Rücken, die ins Gebirge auslaufen. Der Gipfel mit dem Feuer bleibt frei.
  - Neu `tools/leuchtfeuer_setzen.py`: überträgt die Lage in die vorhandenen Kartendaten. Wer eine eigene `.mapcache/` hat, ruft es einmal auf.
- **Geprüft:** in Farbe bei 1,8×, 3×, 6× und 10×, in Papier und Nacht bei 8×, mit brennenden Feuern. In den Kartendaten haben sich nur die sieben Leuchtfeuer geändert. `tools/pruefen.py` 5/5.
- **Offen:** Die Schrift verdeckt den Steinhaufen auf dem Gipfel. Die Bereichsordner haben die neue Lage schon, weil sie die Kartendaten teilen, die neue Form aber erst nach dem Übernehmen. Im Bereich Gondor steht das Grab des Halifirien jetzt weiter vom Berg entfernt.

---

## v2.20.0 (2026-12-23) Bergorte passen zu ihren Gebirgen, Gebirge greifen ineinander

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Orte in den Bergen sollen zu den neuen Formen passen und trotzdem herausstechen, etwa die Pfade der Toten. Der Schicksalsberg ist viel zu groß. Die Übergänge zwischen den Gebirgen sollen natürlicher ineinandergreifen.
- **Warum:** Felsen an Orten nutzten noch die alten Pyramiden. Zwischen zwei Gebirgen wechselten Form und Farbe an einer glatten Linie.
- **Änderung:**
  - Neu `web/js/hires_doom.js`: Schicksalsberg rund ein Drittel kleiner, als Aschekegel mit zerbrochenem Rand, Rinnen, Straße, Tür und dünner Lava. Barad-dûr ist passend dazu kleiner.
  - `web/js/hires_kit.js`, `web/js/hires_places.js`: `crag()` und `cliff()` übernehmen Form und Gestein des Gebirges, in dem der Ort liegt.
  - `web/js/ranges.js`, `web/js/regions.js`: Grenzen zwischen Gebirgen und Gegenden verlaufen unregelmäßig, dazwischen mischen sich Formen und Farben. Angmar reicht bis Carn Dûm, das Weiße Gebirge bis Helms Klamm.
  - `web/js/hires_worker.js`: Berge vor einem Ort werden niedriger, dicht stehende Berge bekommen einen gemeinsamen Sockel.
  - `web/js/hires_mountains.js`: neue Formen für Leuchtfeuer-Gipfel und Ausläufer.
  - `web/js/areas/gondor/places.js`: Pfade der Toten neu gezeichnet (Schlucht, Tor, Schatten ohne Gesicht, schiefe Steine). Minas Tirith und Helms Klamm haben höhere Gipfel im Rücken. Der Ordner gehört zum Bereich Gondor, die Änderung kam auf Wunsch des Nutzers von der Grundlage.
- **Entfernt oder reduziert:** der alte Bergzeichner und der alte Vulkan in `web/js/hires_art.js`.
- **Geprüft:** auf der Karte in Farbe rund 20 Ausschnitte von 1× bis 10×, in Papier und Nacht je zwei. Zwischendurch war der Schicksalsberg ab 3,5× verschwunden, der Fehler ist behoben und nachgeprüft. `tools/pruefen.py` 4/4 ohne Bildvergleich. Kartenstart rund 1,6 s, wie zuvor. Schaukasten mit den Inhalten der Modelle in einer Testkopie: Eriador unverändert, Gondor zwei Hinweise (`gondor-pukel-maenner`, `gondor-setzling`), Rhovanion drei Fehler: die zwei bekannten und neu `rhovanion-grauer-stollen`, von einem Berg verdeckt.
- **Offen:** `rhovanion-grauer-stollen` muss versetzt werden. Einzelne Berge weit außerhalb der Gebirge haben weiter die Ersatzform. Carn Dûm hat noch blaue Turmdächer.

---

## v2.19.0 (2026-12-23) Jedes Gebirge mit eigener Gestalt

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Gebirge und einzelne Berge wirken zu gleich, vor allem die dunklen waagerechten Streifen in den Blauen Bergen stören. Die Gebirge sollen sich klar unterscheiden, als Aufgabe der gemeinsamen Grundlage. Die Modelle arbeiten weiter an den Elementen ihrer Bereiche.
- **Warum:** Alle Gebirge nutzten dieselbe Pyramide mit anderen Maßen und Farben.
- **Änderung:**
  - Neu `web/js/hires_mountains.js`: 17 Formen mit eigenen Kammlinien, eigenem Schnee und eigener Zeichnung des Gesteins. Blaue Berge: abgetragene Rücken mit Rinnen. Angmar: gekrümmte Klauen. Nebelgebirge Nord: vergletscherte Hörner. Moria: Pfeiler mit Klüften. Nebelgebirge Süd: niedrig und bewaldet. Graue Berge: zerborsten mit Schutt. Eisenberge: stumpfe Kuppen mit Rostfahnen. Weißes Gebirge: helle Grate mit Schneefeldern. Emyn Muil: gekippte Platten. Aschengebirge: Nadeln über Asche. Schattengebirge: schwarze Klingen. Orocarni und der Süden: rote, geriefte Wände.
  - Caradhras, Gundabad, Dwimorberg und Erebor haben je eine eigene Gestalt.
  - `web/js/ranges.js`: ordnet nur noch Umriss und Form zu. Neu sind Schattengebirge und die Berge des Düsterwalds. Außerhalb der Umrisse entscheidet die Himmelsrichtung.
  - `bereiche/A-261222-Gemeinsame Regeln.md`: Berge gehören zur Grundlage.
- **Entfernt oder reduziert:** die waagerechten Gesteinsstreifen. Im Schattengebirge gibt es viel weniger Lava-Risse.
- **Geprüft:** alle Formen auf einer Probeseite, auf der Karte in Farbe alle genannten Gebirge, in Papier zwei Ausschnitte, in Nacht einer. `tools/pruefen.py` 4/4. Schaukasten mit den Inhalten der Modelle in einer Testkopie: Eriador unverändert, Rhovanion ein Hinweis weniger und weiter die zwei bekannten Fehler, Gondor ein neuer Hinweis (`gondor-pukel-maenner`, 46 % sichtbar).
- **Offen:** Mancher Berg am Rand eines Gebirges hat noch die Ersatzform oder die Grundfarbe, etwa im Osten der Eisenberge, weil die Farbumrisse in den Bereichsordnern liegen. Leuchtfeuer-Gipfel, Schicksalsberg und Hügel sind unverändert. Die Bereichsordner haben den Stand noch nicht.

---

## v2.18.0 (2026-12-22) Mehr Mittelerde: Stilleitfaden, Dörfer nach Volk, eigene Handschrift je Modell

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** mehr Tolkien in allen Elementen, erwachsener und realistischer statt kindlich, als Vorgabe für alle Modelle. Dazu soll jedes Modell selbst Elemente zeichnen, damit Vielfalt entsteht und man die Unterschiede sieht.
- **Warum:** Viele gemeinsame Elemente waren austauschbar: rote Ziegeldächer und Windmühlen überall, Menschendörfer in Lindon, Rohan-Dörfer in Rhovanion. Pferde und Argonath hatten Spielzeug-Proportionen, die Argonath Punktaugen.
- **Änderung:**
  - Neu `bereiche/A-261222-Stilleitfaden Mittelerde.md`: Ton, Realismus, Pflicht zur eigenen Handschrift, Formensprache von 16 Völkern und Gegenden, sechs Prüffragen. Verweise in `AGENTS.md`, Gemeinsamen Regeln, allen vier Aufträgen und im Vergleichsbogen, dort zwei neue Kriterien.
  - `web/js/hires_peoples.js`: eigene Dörfer für Rohirrim, Nordmenschen, Gondor, Zwerge, Dunland und Nurn. `folkVillage()` ordnet sie nach Lage zu.
  - `web/js/hires_elves.js`: Lindon mit Schiffsrumpf-Dächern und schlanken Türmen, auch in Forlond und Harlond.
  - `web/js/hires_figures.js`: Pferd, Mensch, Reiter, Hirsch, Vögel und Königsstandbild als Maßstab. Argonath und Weidepferde neu gezeichnet.
  - Ein Bereich kann Dörfer, Ruinen, Gräber und Lager mit `SMALL` in `places.js` selbst zeichnen. Der Schaukasten zeigt und prüft sie.
  - `web/js/hires_hamlet.js`: Dorf-Baukasten aus `hires_small.js` herausgelöst.
- **Entfernt oder reduziert:** rote Hüttendächer auf den Feldern, Dreisteintore in den Steinkreisen, sie erinnerten an Stonehenge.
- **Geprüft:** Dörfer, Figuren und Argonath auf einer Probeseite und auf der Karte angesehen, in Farbe überall, in Papier und Nacht in Stichproben. `SMALL` mit einer Testzeichnung in Gondor geprüft, falsche Schlüssel meldet der Schaukasten. `tools/pruefen.py` 4/4, beim ersten Lauf lag die Pygame-Leistung unter Last mit 9,7 ms über dem Ziel von 9 ms, im zweiten bei 7,3 ms. Schaukasten von Eriador, Gondor und Mordor: 0 Fehler. Rhovanion nach der Übernahme.
- **Offen:** Dörfer von Harad und Rhûn, Bäume, Berge und die kleinen Festungen sind unverändert. Die übrigen Menschendörfer in Eriador und im Osten haben noch rote Dächer und Windmühlen. Die Streu-Pferde in Rohan (`areas/gondor/details.js`) stammen noch aus der alten Fassung und gehören dem Bereich. Hirsch, Reiter, Mensch und Vögel sind auf der Karte noch nicht im Einsatz, nur auf einer Probeseite angesehen.

---

## v2.17.0 (2026-12-22) Einsame Stellen freiräumen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Heliums Probe der Ideenrunde ansehen.
- **Warum:** Auf der verlassenen Felsinsel Himling standen aus der Grundkarte ein Dorf mit Windmühle und ein Schneeberg vor der neuen Entdeckung. Ein Bereich konnte beides nicht entfernen.
- **Änderung:** Eine Entdeckung kann mit `clear: "all"` auch namenlose Dörfer und Berge wegräumen, benannte Orte bleiben (`web/js/hires_details.js`, beschrieben in `web/js/areas/README.md`). `clear: true` wirkt wie bisher.
- **Geprüft:** In einer Testkopie mit Heliums Himling in Farbe bei 2× und 10×: Insel frei, Schaukasten meldet Himling nicht mehr als verdeckt. `tools/pruefen.py --skip-bilder`: 4 von 4 bestanden.
- **Offen:** Noch nutzt kein Bereich den neuen Wert. Weitere Dörfer an unbewohnten Stellen der Grundkarte wurden nicht gesucht.

## v2.16.2 (2026-12-22) Ideenliste aus der Mod-Karte, Klick auf Zeichen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die CK3-Mod-Karte noch einmal als Inspiration durchsehen und die Ideen an die vier Bereiche geben, damit die Karte abwechslungsreicher wird.
- **Warum:** Helium meldete im Protokoll von Bereich 1, dass bei Bruchtal statt der Entdeckung das Fenster des Ortes erscheint. Ursache: Auf Elronds Ratsrund steht das Zeichen der Gefährten. Der Klick galt dem Zeichen, das alte Fenster blieb aber stehen und sah wie die Antwort aus.
- **Änderung:** Ein Klick auf ein Zeichen schließt die offene Info-Karte (`web/js/map_engine.js`). Neu ist `bereiche/A-261222-Ideen aus der Mod-Karte.md` mit Ideen je Bereich, Stelle, Art und Quelle, dazu Spielregeln für eine Ideenrunde. Gemeinsame Regeln und die Startprompts von Bereich 3 und 4 verweisen darauf.
- **Geprüft:** Klick auf Ort und danach auf das Zeichen bei Bruchtal: Fenster schließt, Kamera folgt. Im Ordner von Bereich 1 öffnen Schmieden von Andúril, Elbenlaternen und Ratsrund die richtige Karte. Alle Stellen der Ideenliste liegen im genannten Bereich. `tools/pruefen.py --skip-bilder`: 4 von 4 bestanden.
- **Offen:** Die Ideen stützen sich auf die Objektdaten des Mods, nicht auf einen Rundgang im Spiel. Die Angaben zur Quelle sind ein erster Hinweis. Ob an jeder Stelle Platz ist, prüft das Modell des Bereichs. Felsformen, Baumarten, Stromschnellen und Nebel je Gegend sind Wünsche an die Basis und noch nicht gebaut.

## v2.16.1 (2026-12-22) Kleinere Info-Karten

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Fenster beim Klick auf einen Ort oder eine Region sind zu groß.
- **Änderung:** Info-Karte 248 statt 340 px breit, kleinere Schrift und Abstände, Angaben fortlaufend statt im Raster (`web/css/hud.css`). „Auf Karte zeigen“ ist jetzt ein Symbol neben dem Schließen-Kreuz (`web/index.html`, `web/js/hud.js`). Auf dem Handy füllt die Karte nicht mehr die ganze Breite.
- **Entfernt oder reduziert:** „Rang“ bei Orten (interner Wert), die doppelte Zeile unter dem Titel von Regionen und Angaben, die nur den Titel wiederholen.
- **Geprüft:** Region, Ort, Schlacht und Entdeckung in Papier, Entdeckung auch in Nacht und in Handybreite, beide Knöpfe. `tools/pruefen.py --skip-bilder`: erster Lauf 3 von 4, zweiter Lauf 4 von 4. Welcher Test im ersten Lauf durchfiel, wurde nicht festgehalten. Python-Code unverändert. Nicht geprüft: echtes iPad.

## v2.16.0 (2026-12-22) Übersicht „Wer hat was gebaut?“

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auf einen Blick sehen, welches Modell was gebaut hat.
- **Warum:** Die Angaben lagen verteilt im Changelog, in vier Protokollen in verschiedenen Ordnern und in den Commits.
- **Änderung:** Neue Seite `/modelle.html` auf dem Kartenserver, verlinkt im Schaukasten: Stand je Bereich, Arbeit nach Modell, Versionen der Grundlage, Protokolle zum Lesen. `tools/modelle.py` sammelt die Daten bei jedem Aufruf neu, auch aus den Ordnern der Bereiche. `web/server.py` hat dafür `/api/modelle` und `/api/protokoll/<bereich>`. Regeln und README ergänzt.
- **Geprüft:** Seite in Desktop- und Handybreite, Angaben mit Commits, Protokollen und Changelog verglichen, unbekannte Bereiche liefern 404. `tools/pruefen.py --skip-bilder` 4/4 bestanden.
- **Offen:** Die Seite ist so genau wie die Protokolle. Welches Modell eine einzelne Entdeckung gezeichnet hat, zeigt sie nicht.

## v2.15.0 (2026-12-22) Schaukasten meldet verdeckte Entdeckungen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Der Schaukasten soll melden, wenn eine Entdeckung auf der Karte verdeckt ist.
- **Warum:** Im Bereich Rhovanion waren mehrere Entdeckungen hinter Bergen verschwunden, der Schaukasten meldete trotzdem 0 Fehler.
- **Änderung:** Neu ist `web/js/hires_cover.js`. Es rechnet mit den gezeichneten Flächen aus, welcher Anteil einer Entdeckung zu sehen ist und was sie verdeckt. `hires_worker.js` beantwortet die Anfrage, `areas/check.js` bewertet: unter 25 % Fehler, unter 60 % Hinweis. Liegt die Entdeckung mit `place` absichtlich in einem Ort, bleibt es ein Hinweis. Die normale Karte rechnet nichts zusätzlich. Regeln und `web/js/areas/README.md` ergänzt.
- **Geprüft:** In einer Kopie mit den Daten der Bereiche 1 und 2. Rhovanion (Stand d8a1860): 9 Fehler, 7 Hinweise, die von Hand gefundenen verdeckten Motive sind alle dabei. Eriador (Stand bf85e54): 0 Fehler, 6 Hinweise. Bereiche 3 und 4 ohne Befund. Karte an vier Stellen ohne Fehler, `tools/pruefen.py --skip-bilder` 4/4 bestanden.
- **Verworfen:** Entdeckungen mit `place` über den Ort zu zeichnen. Dann schwebten Motive in der Luft oder standen doppelt da.
- **Offen:** Beschriftungen, Figuren, Lagersymbole und Wege zählen nicht als verdeckend. Gerechnet wird für ganz hineingezoomt. Die Bereichs-Ordner haben die Prüfung noch nicht.

## v2.14.1 (2026-12-22) Elbensiedlungen statt Bauernhäuser in Lórien und im Düsterwald

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Menschenhütten in Lórien und im Düsterwald ersetzen. Elbendörfer sollen sich klar von Menschendörfern unterscheiden.
- **Warum:** Der Export setzt in beiden Wäldern allgemeine Dörfer mit Bauernhäusern, teils mit roten Dächern.
- **Änderung:**
  - `web/js/hires_elves.js` (neu): Fletts mit Pavillons in Mallornbäumen für zwei Siedlungen in Lórien, Holzhütten mit grünen Dächern und Ausgucken im Geäst für fünf im nördlichen Düsterwald. Die Wohngebiete stehen dort als Ellipsen.
  - `hires_worker.js` tauscht die Dörfer beim Laden aus und hält den Platz davor frei von nachwachsenden Bäumen. Kein neuer Export nötig.
- **Quellen:** Fletts der Galadhrim: Der Herr der Ringe, Buch II. Hütten der Waldelben am Boden und im Geäst: Der Hobbit. Lage und Form der Siedlungen sind frei.
- **Geprüft:** Alle Stellen bei 10× in Farbe und Nacht, Lórien auch in Papier, drei der Waldsiedlungen und eine in Lórien stark vergrößert. `tools/pruefen.py --skip-bilder --no-record`: 4 von 4 bestanden. Nicht geprüft: iPad, Düsterwald in Papier.
- **Offen:** In Lindon stehen weiterhin Bauernhäuser mit roten Dächern. An einer Stelle ragt ein Baum aus dem Export vor einen Ausguck.

## v2.14.0 (2026-12-22) Dichte Wälder in der Nähe, eigene Formen je Gebirge

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** In hohen Zoomstufen stehen in Waldgegenden zu wenige Bäume, zum Beispiel vor Bruchtal. Gebirge sollen je Region eigene Merkmale haben, angelehnt an Tolkien.
- **Warum:** Der Export setzt Bäume weit auseinander, damit die Übersicht ruhig bleibt. Alle Gebirge nutzten dieselben Grundformen. Beides betrifft alle Bereiche und wird deshalb gemeinsam gelöst.
- **Änderung:**
  - `web/js/hires_forest.js` (neu): Ab 4,5× und ab 6,5× wachsen Bäume nach, aber nur wo schon Wald steht. Sie weichen Wasser, Straßen, Orten, Entdeckungen und Streu-Elementen aus. Kein neuer Export nötig.
  - `web/js/ranges.js` (neu): elf Gebirge mit eigenem Stil, zum Beispiel breite geschichtete Kuppen in den Blauen Bergen, schiefe dunkle Zähne in Angmar, steile Türme über Moria, geneigte Bruchkanten in den Grauen Bergen, helle Schneeflächen im Weißen Gebirge. `buildPeak` in `hires_art.js` kennt dafür Neigung, Schneegrenze und Gesteinsschichten.
  - Regeln für die Bereiche: Walddichte und Bergformen sind gemeinsam.
- **Quellen:** Farbe und Charakter sind an Tolkien angelehnt (Zwerge in den Blauen Bergen, Drachen in den Grauen Bergen, roter Caradhras, weiße Gipfel in Gondor). Die genauen Formen sind frei gestaltet.
- **Geprüft:** Karte in Farbe an zwölf Stellen, je eine in Papier und Nacht. `tools/pruefen.py --skip-bilder --no-record`: 4 von 4 bestanden. Nicht geprüft: iPad.
- **Leistung:** Die Karte ist beim Start etwa 0,5 s später bereit (3,4 statt 2,9 s). Ein neuer Ausschnitt braucht im Hintergrund etwa anderthalb- bis zweimal so lange, meist unter 0,25 s, einmal 0,33 s.
- **Offen:** Leistung auf schwächeren Geräten.

## v2.13.0 (2026-12-22) Karte in vier Bereiche geteilt, Entdeckungen beim Hineinzoomen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Karte so aufteilen, dass mehrere Modelle gleichzeitig daran arbeiten. Je Bereich ein Startprompt mit Aufgabe und Vorgehen, damit sich später vergleichen lässt, wer wie und warum gehandelt hat. Inhaltlich viele selbst gezeichnete Details nach Tolkien, die erst beim Hineinzoomen erscheinen.
- **Warum:** Alle Orte und alle Gegenden lagen in je einer Datei. Parallele Arbeit hätte ständig Konflikte erzeugt.
- **Änderung:**
  - Vier Bereiche mit eigenen Ordnern in `web/js/areas/`: Eriador, Rhovanion, Gondor (mit Rohan), Mordor (mit Rhûn und Harad). Grenzen in `list.js`. Gemeinsame Standard-Zeichnungen in `hires_commons.js`.
  - Entdeckungen in vier Zoomstufen (ab 3×, 4,5×, 6,5× und 8,5×) mit Info-Karte beim Anklicken, auf Wunsch nur an bestimmten Tagen der Handlung. Dazu Streu-Elemente, die Wasser, Straßen und Häusern ausweichen (`hires_details.js`, `export_ground.py`).
  - Je Bereich ein Beispiel von beidem: Alter Weidenmann und Wiesenblumen, Durins Stein und Elanor, Schneemähnes Grab und Pferde, Mûmak und Knochen.
  - Schaukasten `/bereich.html` mit allen Zeichnungen in drei Stilen und automatischer Prüfung.
  - `tools/bereiche.py` legt Ordner und Branches an und prüft, ob nur eigene Dateien geändert wurden.
  - `bereiche/`: gemeinsame Regeln, vier Aufträge mit Startprompt, vier Protokolle, Vergleichsbogen. `AGENTS.md` und `README.md` ergänzt.
- **Geprüft:** Alle 79 Ortszeichnungen und die Zuordnung der Gegenden sind vor und nach der Teilung gleich (Prüfsummen), ebenso die exportierten Symbole. Entdeckungen, Info-Karte und Tagesgrenze im Browser. Schaukasten für alle Bereiche ohne Fehler. `tools/bereiche.py` in einer Kopie des Repos. `tools/pruefen.py --skip-bilder --no-record`: 4 von 4 bestanden. Nicht geprüft: Leistung mit 160 Entdeckungen, iPad.
- **Offen:** Die Aufträge sind noch nicht bearbeitet. Die Beispiele sind einfach gehalten. Wer einen älteren Karten-Cache hat, muss einmal `export_ground.py` starten, sonst fehlen die Streu-Elemente.

## v2.12.0 (2026-12-22) Papier als Sepia-Zeichnung, Orte ohne Sockel, Weg durch Moria

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Papier klar von Farbe abgrenzen, Pause-Taste reparieren, kleine Punkte statt Kreise, Orte ohne runden Sockel in die Karte einbinden, Seestadt an den See anpassen, Berge vor Caradhras und Gundabad, Gefährten in den Hallen von Moria auf dem Filmweg, neue Zeichen für Merry, Pippin, Hexenkönig und Gollum, Leuchtfeuer besser einbinden. Dazu die Frage, ob die Karte für mehrere Modelle in vier Bereiche geteilt werden kann.
- **Warum:** Papier hatte durch die Farben je Gegend (v2.11.0) fast dieselben Farben wie die Farbkarte. Das Freiräumen vor Einzelbergen ließ Lücken bei Moria und Gundabad. Die Pause-Taste wurde beim Abspielen in jedem Bild neu aufgebaut, dadurch gingen Klicks verloren.
- **Änderung:**
  - Papier: Zeichnungen, Relief, Sprites, Gewässer und Gewässernamen in Brauntönen (`sepia` in `hires_art.js`, `_sepia` im Export). Gegenden unterscheiden sich dort im Tonwert, Kriegsfarben sind gedeckte Tinte. Farbe ist etwas satter (`regions.js`, `map_styles.js`).
  - Pause-Taste: wird nur neu gezeichnet, wenn sich ihr Zustand ändert (`timeline.js`).
  - Punkte: Schlachten und Fundstücke kleiner und neben den Ort gerückt, Ring der Leuchtfeuer entfernt (`map_styles.js`).
  - Orte: Hügel und Wasser laufen ohne Kontur ins Gelände aus (`hires_kit.js`). Thal ohne Hügel und Mauerring, Seestadt als Pfahlstadt im See der Karte (`hires_places.js`).
  - Berge: 16 von Hand gesetzte Vorberge vor Caradhras und Gundabad (`FOREHILLS`). `declutter.py` verkleinert Berge vor Einzelbergen, statt sie zu löschen.
  - Moria: Weg über Weggabelung, Säulenhalle, Mazarbul und Brücke, Gandalfs Sturz an der Brücke (`export_world_data.py`, nur Web). Hallennamen auf Papier hell statt dunkel.
  - Zeichen: Merry & Pippin zwei Krüge, Pippin Schild mit Weißem Baum, Merry Rundschild, Hexenkönig hohe schmale Zacken, Gollum lächelt nicht mehr (`map_tokens.js`).
  - Leuchtfeuer: gezeichnete Flammen in Kartengröße auf dem Steinhaufen statt Leuchtkreisen (`overlay_fx.js`).
- **Geprüft:** Im Browser Papier, Farbe und Nacht an ausgewählten Stellen. Pause und Start mit echten Mausklicks bei laufender Wiedergabe, Pause auch mit der Leertaste. `tools/pruefen.py --skip-bilder --no-record`: 4 von 4 bestanden. Nicht geprüft: iPad, Ladezeit und Bildrate der Web-Karte, jeder einzelne der benannten Orte.
- **Offen:** Der Export meldet vier kleine Überschneidungen (Bree/Stadel, Hobbingen/Haferbarton, Minas Tirith/Amon Dîn, Helms Klamm/Grimslade). Die Wasserflächen an Dol Amroth, Pelargir und den Grauen Anfurten sind weich, liegen aber weiter unter der Zeichnung. Nach dem Aktualisieren müssen Relief, Symbole und Weltdaten neu exportiert werden.

## v2.11.0 (2026-12-22) Gleiche Formen in jeder Zoomstufe, Farben je Gegend, neue Zeichen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Moria-Hallen erst ab 8×. Caradhras, Erebor und Gundabad sollen beim Zoomen nicht erst herausstechen und dann verschwinden, der Übergang bei 2,5× soll einheitlich und weich sein. Gebirge und Wälder dichter, ein großer Berg an den Pfaden der Toten. Mehr verschiedene Erd-, Fels- und Grüntöne passend zur Gegend. Figuren-Zeichen mit eigenen Formen statt nur rund, ein zurückhaltender Kreis um gemeinsam Reisende, richtige Positionen. Routen filigraner, auch bei 1×.
- **Warum:** Die Nahansicht zeichnete jedes Objekt neu, statt die Form der Übersicht zu übernehmen. Die großen Berge kamen in der Übersicht noch aus dem alten Bildvorrat und lagen über allem. Die Zeichen einer Gruppe standen in festen Kartenabständen: bei 1× fast übereinander, bei 10× weit vom Ort entfernt.
- **Änderung:**
  - **Übergang:** Übersicht und Nahansicht benutzen dieselbe Zeichnung am selben Platz in derselben Reihenfolge (`hires_stamps.js`, `hires_worker.js`, `hires_layer.js`). Das gilt auch für Einzelberge und benannte Orte. Zusätzliche Bäume und Steine kommen erst danach schrittweise dazu.
  - **Farben:** `web/js/regions.json` (neu) beschreibt 38 Gegenden mit eigenen Tönen für Fels, Laub und Gras, viele davon auch für den Boden. `web/js/regions.js` (neu) färbt damit die Zeichnungen, je Gegend in vier Abstufungen. Der Export färbt aus derselben Datei den Untergrund aller drei Stile.
  - **Dichte:** rund 13.800 statt 8.700 Berge und 19.000 statt 12.200 Bäume in der Übersicht. Aufgefüllt wird nur im Inneren von Gebirgen und Wäldern.
  - **Einzelberge:** Caradhras und Gundabad sind größer und haben freien Vordergrund (`declutter.py`). Gundabad hat keine Glutrisse mehr. Neu ist der Dwimorberg zwischen Dunharg und Erech.
  - **Moria:** Hallen, Gänge und Namen erst ab 8×, unabhängig von der Fensterbreite.
  - **Zeichen:** `web/js/map_tokens.js` (neu) mit eigenem Umriss je Figur, etwa Blattspange, Ring und Klinge, Flügelhelm, Horn, Spitzhut, Kapuze, Pferdekopf. Die Legende zeigt dieselben Zeichnungen.
  - **Runden:** `web/js/map_groups.js` (neu) stellt gemeinsam Reisende in einen feinen Kreis am echten Standort, auch Figuren aus „Weitere Wege“. Abstände zählen in Bildschirmpunkten. Gegner bleiben getrennt und rücken nur so weit ab, dass nichts überdeckt wird. Ortsnamen weichen aus.
  - **Linien:** Routen etwa halb so breit, Straßen in der Übersicht ebenfalls.
- **Geprüft:**
  - Im Browser: Papier bei 1× bis 9×, Farbe und Nacht in Stichproben. Übergang an Caradhras, Erebor und Gundabad vorher und nachher verglichen.
  - Runden an Tag 165, 167, 174 und 175, Klick auf einzelne Zeichen in der Runde.
  - Bildrate beim Zoomen: im Mittel 17 ms je Bild, längstes Bild 58 ms. Beim Laden zwei Blockaden unter 0,1 s.
  - `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Nicht geprüft: iPad, Pygame-Bilder (Pygame-Code ist unverändert).
- **Offen:**
  - Schiffe und Mûmakil nutzen in der Übersicht weiter die Bilder aus dem Export.
  - Stehen Gegner dicht an einer Runde, sitzt ihr Zeichen bei kleinem Zoom einige Bildpunkte neben dem echten Ort.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Gleiche Formen in jeder Zoomstufe, Farben je Gegend, neue Zeichen“

## v2.10.0 (2026-12-22) Übersicht aus denselben Zeichnungen, Moria-Hallen sichtbar, Größen in Mordor

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Bilder der Übersicht sollen so abwechslungsreich sein wie die Nahansicht. Die Hallen von Moria sind nah dran nicht mehr zu sehen. Barad-dûr ist größer als der Schicksalsberg, die Verhältnisse sollen eher passen.
- **Warum:** Die Übersicht nahm Bilder aus einem festen Vorrat mit 6 bis 12 Varianten je Sorte. Die Moria-Hallen lagen in der Zeichenreihenfolge unter den Bergen. Der Turm war 72 Einheiten hoch, der Berg nur etwa 57.
- **Änderung:**
  - **Übersicht:** `web/js/hires_stamps.js` (neu) malt echte Objekte der Karte mit den Zeichenfunktionen der Nahansicht auf kleine Bilder, bis zu 30 je Sorte, dazu getrennt nach Boden, Klima und Windrichtung. Das sind 785 Motive in zwei Auflösungen. Sie entstehen beim Laden im Hintergrund. Bis dahin, und in Browsern ohne diese Technik, erscheinen die Bilder aus dem Export.
  - **Moria:** Hallen, Gänge und Brücke liegen jetzt über den Bergen, mit dunklem Saum und Fackelschein an den Wänden. Haupthallen ab etwa 3,5×, alle übrigen ab etwa 5× (`map_styles.js`). Das Schattenbachtal, der Pass und die beiden Tore liegen im Freien und bekommen keine Hallen-Fläche mehr. Doppelte Namen sind weg (`overlay_fx.js`).
  - **Größen:** Barad-dûr ist auf 60 % verkleinert, der Schicksalsberg um 15 % vergrößert. Der Turm ist jetzt etwa zwei Drittel so hoch wie der Berg. Krater und Auge sitzen an der richtigen Stelle.
  - **Barad-dûr** läuft im Nahzoom durch dieselbe Ebene wie die Berge und hat keine harte Unterkante mehr. Nach Saurons Fall verschwindet er wie bisher.
- **Geprüft:**
  - Im Browser in Farbe: Mordor, Moria (4×, 6×, 7×, 10×), Harad, Eriador, Rohan und Gondor, Übersicht 1×. In Papier und Nacht: Moria und Übersicht 1,5×.
  - Zeitleiste: Turm vor und nach Saurons Fall, Auge mit Blickstrahl am 29. September. Die Klickfläche des Turms ist da.
  - Beim Laden blockiert die Seite einmal für rund 0,2 Sekunden. Keine Fehler der Karte in der Konsole.
  - `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Nicht geprüft: iPad, Bildrate auf einem echten Bildschirm, Pygame-Bilder (Pygame-Code ist unverändert).
- **Offen:**
  - Benannte Orte, Schiffe und Mûmakil nutzen in der Übersicht weiter die Bilder aus dem Export.
  - Die Größen anderer Orte im Vergleich zu den Bergen sind nicht nachgemessen.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Übersicht aus denselben Zeichnungen, Moria-Hallen sichtbar“

## v2.9.0 (2026-12-22) Felder passen ins Gelände, keine gestempelten Elemente

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Richtung stimmt, aber am Meer von Rhûn liegen Felder im Wasser, und dort wie anderswo wirken Elemente kopiert. Das soll behoben werden.
- **Warum:** Der Export setzte Felder in ein festes Raster und prüfte dabei das Wasser nicht. Weinberge waren immer dasselbe Rechteck. Dörfer, Dünen, Elbentürme, Hügel und Laubbäume hatten je nur einen Bauplan mit kleinen Abweichungen.
- **Änderung:**
  - **Fluren statt Blöcke:** `tools/web_export/fields.py` (neu) teilt das Kulturland in Gewanne und Parzellen. Jede Parzelle endet an Ufer, Fluss, Straße, Dorf oder Berg und hat eine eigene Furchenrichtung.
  - **Acht Nutzungen** in `web/js/hires_fields.js` (neu): Getreide, Wiese, Acker, Gemüse, Blumen, Obst, Weide mit Schafen oder Kühen, Wein. Dazu Hecken, Zäune und Mauern, nur an einzelnen Seiten.
  - **Wasser:** `declutter.py` hält jetzt auch Dünen, Bäume, Felsen und Büsche vom Ufer fern.
  - **Dörfer:** fünf Grundrisse (Straße, Anger, Haufendorf, Zeile, Streuhöfe) mit 2 bis 9 Häusern. Pferde, Zäune und Palmen stehen nicht mehr an festen Plätzen.
  - **Dünen:** Riffeln, lange Kämme und Sicheldünen auf weichem Sandboden, der Wind dreht sich übers Land. Hügel zwischen Dünen sind sandfarben.
  - **Bäume:** sechs Wuchsformen bei Laubbäumen, dazu mehr Streuung bei Tannen und Schirmakazien.
  - **Weiteres:** fünf Arten von Elbenbauten, eigene Profile für Hügel, neue Lavarisse und Gruben in Mordor, Oasen mit unterschiedlicher Form.
- **Entfernt oder reduziert:** Seerosen-Tümpel in Mordor, die alten Feld- und Weinbergblöcke. Rund 400 Symbole, die ins Wasser ragten.
- **Geprüft:**
  - Datenprüfung: 351 Parzellen, kein Punkt davon im Wasser. Im Wasser stehen nur noch Eis, Schiffe, Brücken, eine Furt und Orte, die dorthin gehören.
  - Im Browser in Farbe: Dorwinion und Meer von Rhûn, Auenland, Rohan, Lindon, Lebennin, Harad, Wüste, Dschungel im Süden, Eismeer, Mordor, Düsterwald. In Papier: Meer von Rhûn. In Nacht: Auenland. Keine Fehler der Karte in der Konsole.
  - Rechenlast gegen v2.8.0 an fünf Ausschnitten: viermal gleich oder weniger Dreiecke, in der Wüste etwa ein Drittel mehr (842.000 statt 630.000).
  - `tools/pruefen.py --skip-bilder`: Der Leistungstest fiel einmal durch (Ausreißer 60,5 ms beim Schieben), als nebenher der Browser rechnete. Die Wiederholung bestand 4/4.
  - Nicht geprüft: iPad, Bildrate auf einem echten Bildschirm, Pygame-Bilder (Pygame-Code ist unverändert).
- **Offen:**
  - Die Übersicht in kleinen Zoomstufen nutzt weiter Bilder aus einem festen Vorrat, etwa bei Dünen in Harad. Dort wiederholen sich Formen.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Felder passen ins Gelände, keine gestempelten Elemente“

## v2.8.0 (2026-12-22) Eine Zeichnung statt aufgeklebter Symbole, Zoom bis 10×

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Zoom vorerst auf 10× begrenzen, weil weiter innen nichts Neues zu sehen ist. Mehr Nah-Detail als späteren Ausbauschritt für Neon festhalten. Die Kreise unter den Dörfern sollen weg, sie überlagern andere Elemente. Die ganze Karte soll einheitlich gezeichnet wirken und nicht wie ein Spiel.
- **Warum:** Dicke schwarze Konturen, kräftige Farben, grüne Bodenscheiben und harte Unterkanten ließen jedes Element wie einen Aufkleber wirken. Der Untergrund hatte dazu eine andere Sättigung als die Zeichnungen, und die Reichsfarben lagen auch ganz nah noch mit harten Rändern im Gelände.
- **Änderung:**
  - **Zoom:** endet bei 10×, passend zur Breite des Fensters (`web/js/proj.js`, `map_engine.js`).
  - **Keine Scheiben mehr:** Dörfer, Orte, Ruinen und Steinkreise stehen direkt auf dem Gelände, dazu ein paar lose Grasbüschel. Asche, Sand und Erde laufen ohne Rand aus (`tufts` und `soil` in `hires_kit.js`).
  - **Gemeinsame Farben:** Alle Töne rücken zum Papierton und verlieren Sättigung (`WASH` in `hires_art.js`). Die Bilder der Übersicht bekommen beim Export dieselbe Behandlung (`tools/web_export/export_relief_and_sprites.py`), der Untergrund im Stil Farbe ist gedämpft.
  - **Feder statt Umriss:** Konturen sind braun, rund 40 % dünner und drücken ungleich auf.
  - **Übergänge:** Berge, Hügel und Felswände lösen sich am Fuß ins Gelände auf. Schatten, Felder, Wege und Moorwasser haben weiche Ränder.
  - **Ein Shader für alles:** Die benannten Orte, der Schicksalsberg und die Leuchtfeuer-Gipfel laufen im Nahzoom jetzt mit Bergen und Dörfern durch dieselbe Ebene (`hires_layer.js`, `hires_worker.js`). „hires-landmarks“ enthält nur noch unsichtbare Klickflächen.
  - **Papierkorn:** `web/js/paper_grain.js` (neu) legt Körnung und wolkige Lasur über die ganze Karte.
  - **Reichsfarben:** ziehen sich nah dran auf einen weichen Saum an der Grenze zurück.
- **Entfernt oder reduziert:** Zoom von 10× bis 24×, Bodenscheiben, Teile der Hecken an Feldern. Reichsflächen sind im Nahzoom kaum noch zu sehen.
- **Behoben nebenbei:** Lava-Risse in Mordor waren teils als gelbe Keile gefüllt (`triangulate.js`).
- **Geprüft:**
  - Im Browser in Farbe: Gondor, Auenland, Rohan mit Helms Klamm, Bruchtal, Fangorn, Erebor und Düsterwald, Totensümpfe, Mordor, Belfalas, Übersicht und Weltansicht. In Papier: Gondor, Auenland, Übersicht. In Nacht: Gondor, Übersicht.
  - Obergrenze 10,0× am Knopf, Klick auf Minas Tirith öffnet die Karte zum Ort, keine Fehler der Karte in der Konsole.
  - `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Nicht geprüft: iPad, Bildrate auf einem echten Bildschirm, Pygame-Bilder (Pygame-Code ist unverändert).
- **Offen:**
  - Detail über 10× ist als Paket H für Neon beschrieben (liegt beim Nutzer, nicht im Repo).
  - Barad-dûr hat noch eine harte Unterkante, weil der Turm als eigene Ebene nach Saurons Fall verschwindet.
  - Kleine Enklaven um Bruchtal zeichnen sich nah dran als schwache braune Schleifen ab.
  - Die Kartendaten (Übersichtsbilder) haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Einheitlich gezeichnete Karte, Zoom bis 10×“

## v2.7.0 (2026-12-22) Karte auf Bilbos Schreibtisch, Orte nach Mod-Daten, aufgeräumte Nahansicht

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Ab etwa 5× lagen Zeichnungen störend übereinander. Der Einsame Berg und andere Orte passten nicht mehr zu Tolkien, alle Orte sollten geprüft werden. Beim Zoomen von 4× auf 5× ruckelte es. Die Karte sollte einen richtigen Rand bekommen und in 3D-Optik auf einem alten Tisch wie in Beutelsend liegen.
- **Warum:**
  - Große Berge waren um ihre Bildmitte gezeichnet statt auf ihrem Fuß. Der Erebor reichte so weit nach Süden, dass er Thal und den Rabenberg verdeckte.
  - Mehrere Orte lagen neben ihrer Baronie in den Mod-Daten, Thal zum Beispiel rund 25 Daten-Pixel (etwa 12 Meilen) zu weit südöstlich.
  - Ab 5× wechselte die Karte von Bildern zu Vektoren. Diese wurden erst nach dem Zoomen angefragt und kamen gemessen 0,5 bis 2 Sekunden später, während die Bilder schon weg waren. Dazu blockierte die Oberfläche bis zu 104 ms.
- **Änderung:**
  - **Orte:** Erebor, Caradhras und Gundabad stehen mit dem Fuß auf ihrem Ort. Erebor hat eine eigene Zeichnung mit Tor und Quelle des Eilend (`web/js/hires_art.js`). Neu nach den Mod-Daten gesetzt: Thal, Seestadt, Dol Amroth, Carn Dûm, Höhlen des Goblinkönigs, Gundabad, Minas Tirith, Amon Hen, Tharbad, Grimslade, Harlond, Rabenberg, sechs Furten und Brücken sowie die sieben Leuchtfeuer (`city_icons.py`, `atmosphaere.json`, `schlachten.json`, `weitere_wege.json`, `tools/karte_zeichnen.py`).
  - **Aufräumen:** `tools/web_export/declutter.py` (neu) läuft beim Export. Benannte Orte haben Vorrang, Dörfer rücken auf freie Plätze, Bäume und Felsen verschwinden von Berghängen, Straßen, Flüssen und Häusern. Aufrechtes wird nach seinem Fußpunkt gestapelt. Osgiliath, Thal, Seestadt, Rabenberg und Minas Tirith sind kleiner gezeichnet.
  - **Zoom:** Die Vektor-Kunst läuft über eine eigene WebGL-Ebene (`web/js/hires_layer.js`, `hires_worker.js`, `triangulate.js`) und wird schon während der Bewegung vorbereitet. Sie beginnt jetzt bei etwa 2× statt 5×, die Bilder darunter blenden erst danach aus.
  - **Tisch:** eigene 3D-Szene mit Kerze, aufgeschlagenem Buch, Tintenfass, Feder, Krug, Pfeife, Ring und mehr (`tools/tisch/szene.glsl`, `tools/tisch_zeichnen.py`), fertig gerendert in `web/assets/tisch` (2,9 MB). Darüber ein gedruckter Zierrahmen (`web/js/map_table.js`). „Welt“ zeigt das ganze Blatt, weiter draußen ist der ganze Tisch zu sehen.
- **Entfernt oder reduziert:** rund 8.900 von 46.000 Symbolen, vor allem Bäume, Felsen und Büsche an ungünstigen Stellen. 23 namenlose Siedlungen ohne freien Platz fielen weg.
- **Geprüft:**
  - Alle Orte aus `city_icons.py` gegen die Baronien und Wunder der Mod-Daten verglichen.
  - Web-Karte in Farbe: Erebor und Thal, Gondor, Belfalas, Nebelgebirge, Rohan, Auenland, Angmar. Gondor in Papier, Mordor in Nacht. Blatt und Tisch in allen drei Stilen. Leuchtfeuer am 9. März, Schalter „Kartensymbole“. Keine Fehler in der Browser-Konsole.
  - Zoomfahrten über den alten Wechsel: längste Blockade der Oberfläche 13 bis 24 ms, vorher 18 bis 104 ms.
  - Pygame: Kacheln aller drei Stile neu gezeichnet, `tools/pruefen.py --skip-bilder` 4/4 bestanden, ein Testbild (Leuchtfeuer) angesehen.
  - Nicht geprüft: iPad, Bildrate auf einem echten Bildschirm (das Testfenster drosselt sie).
- **Offen:**
  - Für Eilenach, Amon Dîn und Halifirien gibt es keinen eindeutigen Eintrag in den Mod-Daten, sie sind nach Reihenfolge und Gelände gesetzt.
  - Stadel und Bree sowie Haferbarton und Hobbingen berühren sich knapp, weil die Orte dort so nah beieinander liegen.
  - Der Tisch wird nah herangezoomt unscharf (gerechnet bis etwa 1×). In der Pygame-Version gibt es ihn nicht.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Karte auf dem Schreibtisch, Orte und Überlagerungen“

## v2.6.0 (2026-12-22) Gebirge ohne Sockelstriche, passende Größen, Barad-dûr nach Tolkien

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Bäume, Dörfer und Felder sollen in der Größe zusammenpassen. Vor manchen Gipfeln stand die waagrechte Grundlinie eines anderen Bergs, das soll wie ein Gebirge aussehen. Schicksalsberg und Barad-dûr standen zu nah beieinander und sollen nach Tolkien liegen.
- **Warum:**
  - Die Kontur lief auch unter dem Berg entlang. Außerdem wurden Berge nach ihrer Mitte gestapelt statt nach ihrem Fuß, dadurch schwebten kleine Gipfel samt Sockel vor großen.
  - Bäume waren vier- bis fünfmal so hoch wie Häuser.
  - Der Turm stand nach dem Kartenmaßstab 19 Meilen vom Schicksalsberg. Nachschlagewerke nennen meist rund 30 Meilen, einzelne 40 oder nur 10.
- **Änderung:**
  - `web/js/hires_art.js`: Kontur bei Bergen und Hügeln nur noch auf den Flanken, zum Fuß hin auslaufend. Der Fuß besteht aus Bergrippen und Kerben, dazu Runsen und unregelmäßige Wiesen. Berge werden nach ihrem Fuß gestapelt. Der Schicksalsberg ist schmaler, Barad-dûr steht mit dem Fuß auf seinem Ortspunkt.
  - `web/js/hires_worker.js`: Bäume auf 68 %, umgestürzte Stämme auf 30 %. Auf Dörfern und Feldern stehen keine Bäume mehr.
  - `web/js/hires_small.js`: Dörfer rund 35 %, Felder und Weinberge rund 30 % größer.
  - Barad-dûr liegt jetzt bei (4380, 1802): rund 36 Meilen östlich des Schicksalsbergs und 91 Meilen vom Schwarzen Tor, am Ende eines Ausläufers der Ered Lithui. Der Schicksalsberg bleibt, wo er war. Angepasst sind Turm, Schild, Auge, Schatten über Mordor, die Straßen dorthin und Gollums Weg (`city_icons.py`, `atmosphaere.json`, `atmosphaere.py`, `weitere_wege.json`, `roads.json`, `locations_eigene_karte.json`, Werkzeuge unter `tools/`). Gilt für Web-Karte und Pygame.
- **Geprüft:**
  - Web-Karte: Nebelgebirge, Auenland, Gondor, Rohan, Düsterwald und Mordor in Farbe, Mordor in Nacht, Weißes Gebirge in Papier. Keine Fehler in der Browser-Konsole.
  - Pygame: Kacheln aller drei Stile neu gezeichnet, `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Web-Karte: Auge an Tag 13, Ausbruch an Tag 185 und verschwundener Turm an Tag 188 sitzen an der neuen Stelle.
  - Pygame-Bilder von Mordor angesehen (`tests/bilder.py --mode eigene`), Turm, Auge und Ausbruch passen.
  - Nicht geprüft: iPad, Bildrate der Web-Karte.
- **Offen:**
  - Das Pygame-Testbild „34 Auge erloschen“ zeigt den 25. März statt eines Tages nach dem Fall. Ursache nicht untersucht.
  - Lichte Wälder wirken durch die kleineren Bäume lockerer.
  - Unter etwa 5× erscheinen weiter die alten Bilder mit den alten Größen und Bergsockeln.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Gebirge, Größen und Lage von Barad-dûr“

## v2.5.0 (2026-12-22) Dörfer, Felder, Sümpfe und Brücken als Vektor-Zeichnungen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Nach den Hauptorten sollen auch Dörfer, Felder und das Auenland scharf gezeichnet werden.
- **Warum:** Neben den gezeichneten Orten fielen die kleinen Bilder als unscharf auf. Brücken und Mühlen im Auenland standen außerdem zufällig in der Landschaft, meist abseits vom Wasser.
- **Änderung:**
  - `web/js/hires_small.js` (neu): Zeichnungen für Dörfer in sechs Bauarten (Eriador, Auenland, Gondor, Rohan, Harad, Rhûn), Felder, Weinberge, Sümpfe, Totensümpfe, Dünen, Eisschollen, Oasen, Lavaspalten, Gruben, Orklager, Ruinen, Hügelgräber, Steinkreise, Elbentürme, Spinnweben, Brücken und Mühlen. Jedes Stück entsteht aus seiner Position, zwei Dörfer sehen daher nicht gleich aus.
  - 27 kleine benannte Orte (Dörfer im Auenland, Furten, Brandyweinbrücke, Cormallen, Harlond, Rabenberg) haben jetzt eine eigene Zeichnung und sind im Nahzoom anklickbar.
  - `tools/web_export/export_relief_and_sprites.py`: Brücken stehen nur noch dort, wo eine Straße einen Fluss kreuzt, und folgen der Richtung der Straße (41 in ganz Mittelerde). Mühlen stehen an Bächen im Auenland (6).
  - `web/js/hires_kit.js` (neu): der Baukasten aus `hires_places.js`, jetzt von beiden Modulen genutzt.
  - `web/js/map_styles.js`, `web/js/map_engine.js`, `web/js/hires_worker.js`: Einbindung.
- **Entfernt oder reduziert:** Die vier Bild-Ebenen `hires-ground`, `hires-ground-detail`, `hires-places` und `hires-places-detail`. Zufällig verteilte Brücken (23) und Mühlen (17) im Auenland. Die alten Steinkreise.
- **Geprüft:**
  - Jede Art im Farbe-Stil mehrfach angesehen, auf der Karte Stichproben: Auenland in allen drei Stilen, Rohan und Totensümpfe in Farbe und Nacht, Gondor, Umbar, Mordor und Wüste nur in Farbe. Keine Fehler in der Browser-Konsole.
  - Trefferabfrage an 14 benannten Orten im Auenland.
  - Beim Schieben gleich schnell wie v2.4.0 (meist rund 30 Bilder je Sekunde, gemessen in einem ausgeblendeten Browser-Fenster, daher nur als Vergleich brauchbar). Rechenzeit im Hintergrund 21 bis 168 ms je Ausschnitt.
  - Pygame: `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Nicht geprüft: iPad, Eisschollen, Rhûn und Oasen aus der Nähe auf der Karte.
- **Offen:**
  - Unter etwa 5× erscheinen weiter die alten Bilder, dort liegen Brücken noch waagrecht über den Straßen.
  - Bäume sind im Verhältnis zu Dörfern und Feldern sehr groß und verdecken sie teilweise.
  - Meereskunst und Drachen sind weiter Bilder. Für die Web-Karte gibt es noch keine automatischen Tests.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht für die neuen Brücken einen neuen Stand.
- **Commits:** siehe Commit „Dörfer, Felder, Sümpfe und Brücken als Vektor-Zeichnungen“

## v2.4.0 (2026-12-22) Benannte Orte als Vektor-Zeichnungen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Nach Bergen und Wäldern sollen auch die Hauptorte im Nahzoom scharf und detailreich sein.
- **Warum:** Die Orte waren kleine Bilder, die im Nahzoom verschwammen und neben den scharfen Bergen auffielen.
- **Änderung:**
  - `web/js/hires_places.js` (neu): Baukasten für Türme, Mauern, Häuser, Ruinen, Brücken und Wasser, darauf aufbauend Zeichnungen für 52 benannte Orte. Eigene Entwürfe haben zum Beispiel Minas Tirith mit sieben Ringen, Bruchtal, Hobbingen, Isengart, Edoras, Helms Klamm, Caras Galadhon, die Tore von Moria und die Totensümpfe. Kleine Orte (Städte in Gondor, Häfen in Lindon, Festungen in Mordor) teilen sich eine Vorlage mit Abwandlungen.
  - `web/js/hires_worker.js`, `web/js/hires_layer.js`: Die Orte werden einmal beim Start im Hintergrund berechnet.
  - `web/js/map_styles.js`, `web/js/map_engine.js`: neue Ebene `hires-landmarks`, blendet zwischen Kartenzoom 6,1 und 6,5 ein (etwa 2× bis 3×) und ist anklickbar.
  - `web/js/overlay_fx.js`: Ortsnamen stehen im Nahzoom über oder unter der Zeichnung statt darauf. Die Moria-Tore werden nur noch einmal beschriftet.
  - `web/js/hires_art.js`: 21 Farbtöne je Stil für Bauwerke.
- **Entfernt oder reduziert:** Die 17 Nahansichts-Bilder und die Ebene `sym-closeup-landmarks` werden in der Web-Karte nicht mehr verwendet. Das Höhlen-Symbol bei Henneth Annûn entfällt, dort steht jetzt die Zeichnung.
- **Geprüft:**
  - Alle 52 Zeichnungen einzeln im Farbe-Stil angesehen, auf der Karte Stichproben in allen drei Stilen zwischen etwa 2× und 45×.
  - Klick auf Edoras, Trefferabfrage an sieben weiteren Orten, Ebenen-Schalter „Kartensymbole“, keine Fehler in der Browser-Konsole.
  - Pygame: `tools/pruefen.py --skip-bilder` 4/4 bestanden. Der Bildvergleich lief nicht, weil Pygame nicht berührt wurde.
  - Nicht geprüft: Bildrate, iPad und die Mondschrift-Effekte über den neuen Zeichnungen.
- **Offen:**
  - Dörfer, kleine Ruinen, Felder, Sümpfe und Orklager sind weiter unscharfe Bilder. Brücken und Mühlen im Auenland liegen meist nicht am Fluss.
  - Gezeichnetes Wasser (etwa bei Osgiliath oder den Argonath) schließt nicht überall sauber an den echten Fluss an.
  - Die Moria-Hallen sind im Nahzoom von den Bergen verdeckt und nur bei ausgeschalteten Kartensymbolen ganz zu sehen.
- **Commits:** siehe Commit „Benannte Orte als Vektor-Zeichnungen“

## v2.3.0 (2026-12-22) Vektor-Kunst im Nahzoom

- **Gebaut von:** Claude Opus 5.6 (Claude Code), auf Grundlage eines Entwurfs von Claude Sonnet (Antigravity). Die Zeichenroutinen in `hires_art.js` stammen größtenteils von Sonnet.
- **Wunsch des Nutzers:** Die Karte soll im hohen Zoom scharf sein und mehr Tiefe und Details zeigen, Berge und Bäume sollen nicht kopiert wirken, und Schicksalsberg und Leuchtfeuer sollen zu ihren Effekten passen.
- **Warum:** Berge, Wälder und Hügel waren kleine Bilder, die im Nahzoom stark vergrößert wurden.
- **Änderung:**
  - `web/js/hires_art.js`: zeichnet jeden Berg, Baum, Hügel, Busch und Felsen einzeln als Vektor. Die Form ergibt sich aus der Position, bleibt also bei jedem Laden gleich.
  - `web/js/hires_worker.js` und `web/js/hires_layer.js`: berechnen nur den sichtbaren Ausschnitt mit Rand, in einem Hintergrund-Prozess.
  - `web/js/map_styles.js`: Vektoren blenden ab Kartenzoom 7,0 ein (etwa 4×) und lösen die Bilder bei 7,3 ab. Schicksalsberg und Barad-dûr sind auf jeder Stufe Vektoren, die Leuchtfeuer-Gipfel ab 5,6 (im Nacht-Stil ab 7,0).
  - `web/js/map_engine.js`: Kantenglättung eingeschaltet. `web/js/overlay_fx.js`: Das Auge nutzt die Kronenhöhe des neuen Turms.
  - In Mordor haben Hügel, Büsche, Gras und Felsen Asche- statt Grüntöne.
  - `tools/web_export/export_relief_and_sprites.py`: nördlich von Daten-Zeile 2000 Laubbäume statt Palmen (118 Stück, vor allem um Fangorn).
  - `web/css/hud.css`: Im Nacht-Stil fehlten Farbwerte, die Zoom-Anzeige war dadurch unlesbar.
- **Entfernt oder reduziert:** Bei 14 Orten verschwindet das Übersichts-Symbol, sobald das Nahbild erscheint (vorher doppelt). Das Nahbild des Kraters entfällt. Gras, Felsen und Baumstämme der Stufe 4 gibt es nur noch als Vektor, die Stämme liegen nun unter den Baumkronen.
- **Geprüft:**
  - Im Browser alle drei Stile, Stichproben zwischen 1× und 35×: Fangorn, Mordor, Minas Tirith, Bruchtal, Auenland, Lórien, Weißes Gebirge.
  - Klick auf Barad-dûr und Minas Tirith, Verschwinden von Barad-dûr nach dem Fall, Ebenen-Schalter „Symbole“, Stilwechsel.
  - Rechenzeit im Hintergrund 3 bis 109 ms je Ausschnitt.
  - Pygame: `rauchtest.py`, `daten.py`, `befunde.py`, `bilder.py` und `leistung.py` bestanden.
  - Nicht geprüft: Bildrate und iPad.
- **Offen:**
  - Dörfer, Ruinen, Felder, Sümpfe, Orklager und die übrigen Wahrzeichen sind weiter Bilder und im Nahzoom unscharf.
  - Brücken und Wassermühlen im Auenland liegen meist nicht am Fluss.
  - Im Nacht-Stil wechseln die Berge beim Übergang von hellen Bildern zu dunklen Vektoren.
  - Reichsfarben sind im Nahzoom noch zu kräftig. Für die Web-Karte gibt es noch keine automatischen Tests.
- **Commits:** siehe Commit „Vektor-Kunst im Nahzoom“

## v2.2.1 (2026-12-21) Hauptorte in Mordor zurück, Kartendaten ohne Browser-Cache

- **Gebaut von:** Claude Opus (Claude Code)
- **Wunsch des Nutzers:** Den akuten Fehler aus dem Review beheben und eine Versionierung mit Changelog anlegen, damit sichtbar ist, welches Modell was gemacht hat.
- **Warum:**
  1. In Antigravity hatte Claude Sonnet nach dem Limit von Neon weitergearbeitet und ist selbst ans Limit gestoßen. Sein Zwischenstand hatte Schicksalsberg und Barad-dûr aus dem Export entfernt (das Ausblenden war auch für die Leuchtfeuer-Gipfel vorgesehen) und die 17 Nahansichts-Wahrzeichen in einen eigenen Atlas verschoben. Die Vektor-Kunst, die das ersetzen sollte (`web/js/hires_art.js`), war aber nirgends eingebunden. In der Karte fehlten die Orte, Auge und Ausbruch glühten im Leeren.
  2. Der Webserver erlaubte dem Browser, Kartendaten einen Tag lang zwischenzuspeichern. Nach einem neuen Export sah man deshalb oft den alten Stand.
- **Änderung:**
  - `tools/web_export/export_relief_and_sprites.py` auf den Stand von `98f3b05` zurückgesetzt und den Export neu laufen lassen.
  - `web/server.py`: GeoJSON, Sprites und Relief-Kacheln werden mit `no-cache` ausgeliefert. Der Browser fragt per ETag nach und bekommt 304, wenn sich nichts geändert hat.
  - `CHANGELOG.md` und `AGENTS.md` angelegt, `CLAUDE.md` und `GEMINI.md` verweisen darauf. README verlinkt den Changelog.
- **Entfernt oder reduziert:** Sonnets unfertiger Entwurf (Export-Patch und `hires_art.js`) ist nicht im Repo. Er ist außerhalb gesichert unter `<Projektordner>/A-261221-Entwurf Sonnet Vektor-Kunst/` und dient als Ausgangspunkt für Paket G.4.
- **Geprüft:**
  - Im Browser bei 3,8× über Mordor sind Schicksalsberg und Barad-dûr wieder zu sehen.
  - Mit einem Test-Server liefert `/data` `no-cache` mit ETag und beim zweiten Abruf 304, Relief-Kacheln und Sprites liefern `no-cache`.
  - `tools/pruefen.py` lief nicht, weil Pygame nicht berührt wurde.
- **Offen:** Die Glut des Schicksalsbergs schwebt über dem Krater statt darin (Paket G.5). Berichtigt am 22.12.: Hier stand zuerst, das Auge sitze neben Barad-dûr. Das stimmt nicht, das Auge sitzt richtig. Der laufende Server muss neu gestartet werden, damit die neuen Cache-Regeln gelten.
- **Commits:** siehe Commit „Fix Mordor-Wahrzeichen, Kartendaten ohne Browser-Cache, Changelog“

## v2.2.0 (2026-12-21) Web-Karte v3: Nahansichten, Charakter-Embleme, kanonische Wege

- **Gebaut von:** Gemini Neon als Orchestrator mit Helium-Workern (Antigravity)
- **Wunsch des Nutzers:**
  - Beim Zoomen soll ein Wald dicht bleiben und der Schicksalsberg nicht schrumpfen.
  - Für jede Zoomstufe eigene, individuelle Elemente statt Kopien.
  - Wege detaillierter, und Routen nach Tolkien auf den Wegen.
  - Zoomstufe im HUD anzeigen.
  - Ein Modus, in dem nur die Karte zu sehen ist.
  - HUD dunkler und rustikaler beige, ohne Rot.
  - Charakter-Icons, die man erkennt.
- **Änderung:**
  - Symbole wachsen mit der Karte mit (`exponential 2`).
  - 18 Nahansichts-Wahrzeichen und 8 Natur-Detailsymbole.
  - 18 Charakter-Embleme.
  - 10 zusätzliche Wege, 28 Routenabschnitte auf Straßen ausgerichtet.
  - Rustikales HUD mit Zoom-Anzeige und „Nur Karte“ (Taste `H`).
- **Geprüft:** Nicht im Browser geprüft, weil das Kontingent erschöpft war. Pygame-Leistungstest A.3 knapp über dem Grenzwert, während der Webserver parallel lief.
- **Offen:** Laut Claude-Review (21.12.):
  - Mitwachsen macht die Symbole im Nahzoom riesig und unscharf.
  - Relief-Kacheln gehen nur bis Zoomstufe 6.
  - Die Symbole wiederholen sich stark.
  - Die Reichsflächen decken zu stark.

  Dafür gibt es den Auftrag Paket G.
- **Commits:** `98f3b05`

## v2.1.0 (2026-12-21) Dichte Landschaft und runde Linien

- **Gebaut von:** Gemini Neon mit Helium-Workern (Antigravity)
- **Wunsch des Nutzers:** Die erste Web-Karte war ein Rückschritt. Es fehlten Gebirge, Wälder und Details, und Flüsse, Routen und Grenzen waren kantig. Die Karte soll umhauen.
- **Änderung:**
  - Volle Symboldichte (rund 44.800 Symbole).
  - Geglättete Küsten, Flüsse und Grenzen.
  - Nur noch Außengrenzen des Ringkriegs.
  - Runde Routen (Catmull-Rom zentripetal).
  - Wärmeres Relief.
- **Entfernt oder reduziert:** Harte Provinz-Umrisse.
- **Geprüft:** Browser-Screenshots aller Stile, Pygame-Prüfstand bestanden.
- **Commits:** `c3ed829`

## v2.0.0 (2026-12-21) Neues Fundament: High-Res Vektorkarte im Browser

- **Gebaut von:** Gemini Neon als Orchestrator, Helium als Executor, Neon als Reviewer (Antigravity). Den Bauplan hat Neon mit dem Nutzer erstellt.
- **Wunsch des Nutzers:** Eine Karte ohne Unschärfe im Maximalzoom, die auch auf dem iPad läuft.
- **Änderung:**
  - Neues Verzeichnis `web/`: MapLibre GL JS lokal, HUD, Zeitleiste, Routen, Kamera folgt, Atmosphäre.
  - `tools/web_export/` erzeugt Vektoren, Relief, Sprites und Weltdaten nach `.mapcache/`.
  - `web/server.py` mit `--lan` für das iPad.
- **Geprüft:** Pygame bleibt unverändert lauffähig.
- **Commits:** `d7cd69f`

## v1.1.1 (2026-12-13) README: Mod genannt, private Weitergabe der Karte

- **Gebaut von:** Claude Opus (Claude Code)
- **Wunsch des Nutzers:** Dem Freund fehlte die Karte. Klären, warum sie nicht im Repo liegt, und es im README festhalten.
- **Änderung:**
  - Der Mod „LotR: Realms in Exile“ ist mit Link genannt.
  - Neuer Abschnitt, wie man einen weitergegebenen `.mapcache` nutzt.
- **Commits:** `5d3075a` (PR k7gkc/LotRSimulation#4)

## v1.1.0 (2026-12-12 bis 2026-12-13) Detail mit Bedeutung, Schrift, Kamera folgt, AI Notes

- **Gebaut von:** Gemini Neon (Antigravity). Auftrag und Review: Claude Opus. AI Notes: Claude Opus. Analyse: Grok 4.7 (Grok Build).
- **Wunsch des Nutzers:**
  - Mehr Detailtiefe wie im Auenland, nach dem Vorbild der Karte von Josh Puckett.
  - Eine Follow-Along-Funktion.
- **Änderung:** Umgesetzt wurden Paket F.0 bis F.4:
  - Prüfstand;
  - Besiedlung, Kulturland und Fundstücke;
  - Schrifthierarchie;
  - Kanon-Feinschliff;
  - Sturmregen über Helms Klamm;
  - „Kamera folgt“ (Taste `V`).

  Der Ordner `ai-notes/` enthält Neons Notizen und Grok's Analyse.
- **Offen:** Das volle Mitschauen und Mitlesen (F.5) fehlt. In `fundstuecke.json` steht der Drei-Viertel-Stein mit vier statt drei Vierteln.
- **Commits:** `337507a` bis `61d92cf`, `ecfd5d2` (PR k7gkc/LotRSimulation#3)

## v1.0.0 (2026-11-27 bis 2026-11-29) Eigene Mittelerde-Karte aus CK3-Geografie

- **Gebaut von:** Gemini Neon (Antigravity). Plan, Auftrag und Reviews: Claude Opus (Claude Code).
- **Wunsch des Nutzers:** Eine hochauflösende Karte wie im CK3-Mod „Realms in Exile“, um während der Filme die Gegenden im Detail zu erkunden. Die Karte wird selbst gezeichnet, die Geografie stammt aus den Mod-Daten.
- **Änderung:**
  - Schritte 1 bis 7: Import, Kartenzeichner, Kachel-Pyramide, Kalibrierung, Gebiete, Grenzen im Dritten Zeitalter, DE/EN.
  - Review-Fixes F1 bis F10.
  - Pakete A (Prüfstand), B (Kartengestaltung), C (Atmosphäre) und D (Heereszüge und Schlachten).
- **Geprüft:** `tools/pruefen.py` mit 5 von 5 Prüfungen bestanden.
- **Commits:** `7bc5b72` bis `1a9e6eb` (PR k7gkc/LotRSimulation#2)

## v0.2.0 (2026-11-05) Scharfer Zoom und Routen nach Tolkien

- **Gebaut von:** Claude Opus (Claude Code)
- **Wunsch des Nutzers:** Die Karte soll beim Zoomen scharf bleiben, und Orte und Routen sollen stimmen.
- **Änderung:**
  - SVG statt hochskaliertem PNG.
  - Orte neu vermessen.
  - Routen nach Tolkiens Zeittafel, Merry und Pippin getrennt.
  - Gruppen-Siegel und Handschuh-Mauszeiger.
- **Commits:** `c4e9c5e` bis `974bbdb` (PR k7gkc/LotRSimulation#1)

## v0.1.0 (2026-10-18) Ursprung

- **Gebaut von:** k7gkc
- **Änderung:** Pygame-HUD mit Wikimedia-Karte, Film-Zeitleiste und Routen der Gefährten.
- **Commits:** `140e1a0`
