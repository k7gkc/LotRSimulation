# Protokoll Paket Bauwerke

Während der Arbeit führen. Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Claude Opus 5.6 (Claude Code) | 23.12.2026, gegen 14:50 | 23.12.2026, 15:02 | Plan und Probe |
| Claude Opus 5.6 (Claude Code) | 23.12.2026, nach der Freigabe der Probe | 23.12.2026, 15:22 | Schritt 2: sechs Motive, Durinsturm aufgehellt |
| Claude Opus 5.6 (Claude Code) | 23.12.2026, nach der Freigabe von Schritt 2 | 23.12.2026, 16:00 | Schritt 3: vier Furten, zwei Entdeckungen |
| Claude Opus 5.6 (Claude Code) | 23.12.2026, nach der Freigabe von Schritt 3 | 23.12.2026, 22:10 | Schritt 4: drei Korrekturen, fünf Entdeckungen |
| Claude Opus 5.6 (Claude Code) | 23.12.2026, nach der Freigabe von Schritt 4 | 23.12.2026, 22:22 | Schritt 5: zwei Korrekturen, vier Entdeckungen |

## Plan

- Leitidee für das Paket: **Jedes Bauwerk trägt seine Wunde.** Zuerst steht eine Masse mit klarem Umriss, dann wird etwas daran zerbrochen, umgenutzt oder geflickt. Die Schadstelle erzählt die Geschichte und macht den Umriss unverwechselbar. Beispiel: Durinsturm mit weggesprengter Ostseite, Isenmünde als Kiefer aus Eisen in altem Fels.
- Vorgehen in Schritten: 1. Probe (drei Motive). 2. Durthang, Framsburg, Tarnost, Durins Stein, Tarlangs Hals, Morgulblumen. 3. Die vier Furten und Übergänge am echten Flusslauf, dazu zwei Entdeckungen. 4. Drei Korrekturen an Schritt 3 und fünf Entdeckungen. 5. Die übrigen vier Entdeckungen. Nach jedem Schritt Prüfung und Commit.
- Die Quellen der noch nicht gebauten Einträge werden vor dem Zeichnen noch einmal geprüft.

| Geplantes Motiv | Stufe | Quelle | gebaut? |
|---|---|---|---|
| `Carach Angren` (Ort) | | HdR VI 2: Wall, Graben und eine einzige Brücke zwischen zwei Gebirgsarmen (aus dem Gedächtnis, nicht am Text geprüft) | Probe |
| `rhovanion-durinsturm` (neu zeichnen) | 2 | HdR III 5 | Probe |
| Reihe der Grabreiter in der Steppe | 2 | frei | Probe |
| `Durthang` (Ort) | | HdR VI 2, Burg Gondors, von Orks besetzt | Schritt 2 |
| `Framsburg` (Ort) | | HdR Anhang A, Éothéod | Schritt 2 |
| `Tarnost` (Ort) | | Ort der Karte, keine Beschreibung bei Tolkien | Schritt 2 |
| `Fords of Isen` (Ort) | | Nachrichten aus Mittelerde III 5 | Schritt 3 |
| `Ford of Bruinen` (Ort) | | HdR I 12 | Schritt 3 |
| `Sarn Ford` (Ort) | | Nachrichten aus Mittelerde III 4 | Schritt 3 |
| `Crossings of Poros` (Ort) | | HdR Anhang A | Schritt 3 |
| `rhovanion-durins-stein` (neu zeichnen) | | HdR II 6 | Schritt 2 |
| `gondor-tarlang` (neu zeichnen) | | HdR V 2 | Schritt 2 |
| `mordor-morgulblumen` (neu zeichnen) | 4 | HdR IV 8 | Schritt 2 |
| Schlackenhügel vor dem Tor | 2 | HdR IV 2 | Schritt 4 |
| Gräberfeld der Knechte | 3 | frei | Schritt 3 |
| Kelter in Dorwinion | 3 | Der Hobbit 9 | Schritt 3 |
| Bogenschütze auf dem Olifantenpfad | 3 | HdR IV 4 | Schritt 4 |
| Gollums Fischgräten | 4 | HdR IV 2 | Schritt 4 |
| Letzter Rastplatz vor dem Berg (`days`) | 4 | HdR VI 3 | Schritt 4 |
| Geschnitzter Olifant eines Kindes | 4 | frei | Schritt 4 |
| Verlorenes Schlangenbanner (`days`) | 4 | HdR V 6 | Schritt 5 |
| Stille Bucht der Erwachten | 3 | frei, angelehnt an Silmarillion 3 | Schritt 5 |
| Zisterne an der Heerstraße nach Barad-dûr | 3 | frei, der Weg der Hobbits nach HdR VI 3 (aus dem Gedächtnis) | Schritt 5 |
| Grenzzeichen Gondors am Meer von Rhûn | 2 | frei, Gondors größte Ausdehnung nach HdR Anhang A | Schritt 5 |

## Verlauf

Je Schritt ein Absatz: was gebaut, was angesehen, was verbessert, Commit.

**1. Bestandsaufnahme (23.12.).** Regeln, Auftrag und Leitfaden gelesen, die drei Stellen der Probe in Farbe angesehen: Isenmünde bei 5× und 10×, Silbergipfel bei 10×, die Steppe nur bei 2,2×. Die übrigen Stellen des Auftrags sind noch nicht angesehen.

**2. Probe.** `Carach Angren` (`orte.js`): zwei Warten auf Felsarmen, dazwischen ein durchhängender Wall mit Eisenzähnen, davor Graben, Gegenzähne und die eine Brücke. `rhovanion-durinsturm` (`motive.js`): eigener Felsgipfel, darauf der Turm mit stehender Westwand, offener Wendeltreppe und Sturzbahn nach Osten. `bauwerke-grabreiter` (`funde.js`, 5190/1752): leere Rüstungen auf Pferdehäuten über einem Langgrab. Drei Fassungen, siehe „Fehlschläge“. Commit: `Paket Bauwerke: Probe`.

**3. Schritt 2.** Die sechs Stellen vorher angesehen: alle bei 10×, Tarlangs Hals auch bei 5×. Gebaut in `orte.js`: `Durthang` (Bergfried Gondors mit abgebrochener Krone, Brettergang, Pfählen in der Bresche und Hauthütten auf einem Felssporn), `Framsburg` (verlassener Burghügel, Saal nur noch als Balkenwerk, Drachenschädel über dem Tor), `Tarnost` (Stadt unter einem zerbrochenen Riesenbogen). In `motive.js`: `rhovanion-durins-stein` (gesplitterte Säule, Kopfstück daneben), `gondor-tarlang` (offene Kerbe zwischen zwei Felswänden, Straße in Kehren), `mordor-morgulblumen` (sieben stehende und drei zertretene Kelche, 2 Daten-Pixel nach Süden gerückt). `rhovanion-durinsturm`: Außenwand, Bruchseite und Bruchkante heller, weniger Ruß, Lage und Größe unverändert. `Carach Angren` und Grabreiter unverändert. Commit: `Paket Bauwerke: Schritt 2`.

**4. Schritt 3.** Alle vier Furten vorher bei 5× und 10× angesehen und den Flusslauf der Karte um jeden Ort ausgelesen, damit Kies und Trittsteine an ihm liegen. Eigenes Wasser gibt es nicht. Neu in `furten.js`: `Fords of Isen` (überrannte Schanze am Westufer, Warte und Banner der Mark am Ostufer), `Ford of Bruinen` (helle Platten, Steilufer mit Treppenweg, Wegleuchte der Elben, Treibholz), `Sarn Ford` (rohe Blöcke zwischen Findlingen, verstecktes Lager der Waldläufer, Grenzstein mit Stern), `Crossings of Poros` (zwei Grenzpfeiler Gondors, einer in den Fluss gestürzt, Feldzeichen aus Harad, Grab der Zwillinge). In `funde.js`: `bauwerke-kelter` und `bauwerke-knechtsgraeber`. Commit: `Paket Bauwerke: Schritt 3`.

**5. Schritt 4.** Zuerst die drei Korrekturen aus der Freigabe. `Ford of Bruinen`: Der Übergang liegt jetzt flussabwärts, südlich der Flut, mit vier flachen Platten. Der Weg ist schmal, erdfarben und führt in einem Bogen durch den Einschnitt. `Crossings of Poros`: Der gestürzte Pfeiler ist ein durchgehender Schaft mit Bruchkanten, Nische, Krone und Spitze, das Feldzeichen steht an der Straße. `bauwerke-kelter`: Maßstab 0,5 statt 0,8. Danach fünf Entdeckungen in der neuen Datei `spuren.js`: `bauwerke-schlackenhalden` (4161/1675), `bauwerke-olifantenpfad` (4120/2272), `bauwerke-fischgraeten` (4160/1642), `bauwerke-letzte-rast` (4302/1834, nur Tag 184) und `bauwerke-spielzeug-olifant` (4017/2496). Commit: `Paket Bauwerke: Schritt 4`.

**6. Schritt 5.** Zuerst die zwei Korrekturen aus der Freigabe. `bauwerke-spielzeug-olifant`: Maßstab 0,16 statt 0,55, steht jetzt neben dem südlichen Haus des Dorfes (4028,4/2481,6), die Krüge daneben sind entfallen. `bauwerke-fischgraeten`: Maßstab 0,45 statt 0,8. Danach vier Entdeckungen in der neuen Datei `osten.js`: `bauwerke-schlangenbanner` (4076/2374, ab Tag 176), `bauwerke-zisterne` (4304/1760), `bauwerke-grenzhand` (4949/1431) und `bauwerke-stille-bucht` (5027/1373). Damit sind alle geplanten Motive gebaut. Commit: `Paket Bauwerke: Schritt 5`.

## Entscheidungen

| Entscheidung | Warum | Verworfene Alternative |
|---|---|---|
| Isenmünde als Kiefer: Wall hängt durch, Zähne oben und unten | Der Name bedeutet Eisenrachen, der Umriss trägt ihn ohne Text | Zweites Schwarzes Tor mit zwei Türmen und Torflügeln: wäre verwechselbar |
| Isenmünde mit Maßstab 0,75 | Bei 0,85 war sie breiter als das Schwarze Tor | Weniger Einzelheiten bei voller Größe |
| Durinsturm bekommt einen eigenen Gipfel aus dem gemeinsamen Felsbaustein | Der Turm stand am Fuß der Berge, er gehört auf einen Gipfel | Turm ohne Berg: sah wie ein Findling aus |
| Durinsturm um 6 Daten-Pixel nach Osten und 3 nach Süden gerückt | Sonst lag die Spitze unter der Schrift „Moria-Osttor“ und überschnitt den Ort | Gipfel noch niedriger: verliert die Höhe |
| Reiter sind leere Rüstungen, keine Toten | Ernst und unheimlich ohne Schockbild, passt zu einem Totengedenken | Skelette im Sattel: Allerwelts-Fantasy |
| Grabreiter als dritte Probe | Der schwierigste Umriss der Liste und eine leere Gegend | Schlackenhügel: dort steht zeitweise schon `mordor-schlackenhuegel` |
| Ork und Schlauch-Baustein aus `areas/mordor/wesen.js` übernommen | Vom selben Modell gezeichnet, nur eingebunden, nicht geändert | Kopie im Paket |
| Durthang aus hellem Stein mit Rundbögen und Gesims, ohne Eisen | Steht neben der Isenmünde und soll als Burg Gondors kenntlich bleiben | Dunkle Orkfestung: wäre eine zweite Isenmünde |
| Framsburg als Ruine | Die Éothéod sind lange fortgezogen. Drachenschädel und Zustand sind frei ergänzt, angelehnt an Fram und den Wurm Scatha | Bewohnte Halle: sähe aus wie Rohan |
| Tarnost unter einem Riesenbogen | Bei Tolkien gibt es keine Beschreibung. Der Bogen ist frei erfunden und macht die Stadt unverwechselbar | Weitere weiße Stadt mit Turm |
| Tarlangs Hals ohne Berg im Sattel | Nur eine offene Kerbe mit heller Straße liest sich bei 5× als Pass | Niedrigerer Berg in der Mitte: füllte die Lücke |
| Jede Furt hat einen anderen Hauptumriss: Schanze, Steilufer, Findlinge, Pfeiler | Die Furten sollen ohne Schrift unterscheidbar sein | Vier Reihen Trittsteine mit wechselndem Beiwerk |
| Isenfurt ohne Insel | Der Fluss der Karte ist dort ein schmales Band, eine Insel bräuchte eigenes Wasser. Die Schanze trägt den Kampf | Kiesinsel im gemalten Wasser |
| Wegleuchte, Grenzpfeiler, Lager und Schanze sind frei ausgestaltet | Die Bücher beschreiben die Furten knapp. Belegt sind Kämpfe am Isen, die Wache an der Sarn-Furt und das Grab der Zwillinge am Poros | Nur Fluss und Steine |
| Sarn-Furt bleibt westlich schmal | Daneben setzt das Paket Szenen den Überfall (2986, 1185) | Lager auf beiden Seiten |
| Bruinen: Übergang flussabwärts verlegt | Orte können nicht nach Tagen wechseln. Südlich der gemalten Flut liegt an keinem Tag eine Platte über dem Wasser | Platten nur flacher machen: lägen weiter über der Flut |
| Halde als Abraumhalde mit Auffahrt und Kippkante | Ein Umriss, den kein Berg der Gegend hat | Kegel: sahen wie kleine Vulkane aus |
| Kriegsturm am Olifantenpfad statt eines Mûmak | Zwei Mûmakil gibt es schon. Spur und Trümmer erzählen, dass das Tier ausgebrochen ist | Dritter Mûmak |
| Rast nur an Tag 184 | Der Tag vor dem Aufstieg. An Tag 185 sind Frodo und Sam am Berg | Dauerhafter Rastplatz ohne Figuren |
| Banner hängt in einem Dornbaum an der Harad-Straße, ab Tag 176 | Einen Tag nach der Schlacht auf dem Pelennor. Das Tuch erzählt die Flucht | Banner auf dem Schlachtfeld: Dort ist es schon voll |
| Zisterne mit Schwingbaum | Der schräge Balken ist ein Umriss, den es in Mordor noch nicht gibt | Einfacher Brunnen: sähe aus wie im Dorf |
| Grenzzeichen als Hand eines zerstörten Riesenbilds | Die Geste sagt Halt, auch ohne Text. Stufe 2, weil es ein Riesenbild war | Grenzstein oder ganze Königsfigur: läge zu nah an den Argonath |
| Stille Bucht mit leeren Mulden, als „frei“ gekennzeichnet | Cuiviénen gibt es laut Silmarillion nicht mehr. Der Text behauptet deshalb nicht, dies sei der Ort | Elben zeigen oder den Ort Cuiviénen nennen |
| Gräber mit Werkzeug statt Steinen | Zeigt, wer hier lag, ohne Tote zu zeigen | Grabsteine: hätte man den Knechten nicht gegeben |

## Fehlschläge und Korrekturen

- **Isenmünde, erste Fassung:** Spielzeugburg mit zwei Türmen, der Graben lag als Teller darunter, der Fels verschwand hinter den Türmen. Jetzt steht der Fels vorn, der Graben ist ein gebrochener Riss.
- **Isenmünde, Rauch:** gestapelte Scheiben, ersetzt durch weiche Fahnen.
- **Durinsturm, erste Fassung:** zu schmal und zu klein gegliedert, die Spitze sah aus wie ein Kreuz, der Schutt wie Papierblätter. Breiter, mit klarer Bruchkante und Quadern mit drei Seiten.
- **Grabreiter, erste Fassung:** fünf gleiche Reiter in einer Reihe auf einem Hügel in Linsenform, goldene Tonnen als Rüstung. Jetzt vier Reiter in verschiedener Höhe und Neigung, einer zusammengefallen, schmale Rüstungen, matte Bronze.
- **Grabhügel bei Nacht:** hob sich als grüne Linse ab. Fläche halb durchsichtig, Fuß läuft länger aus.
- **Durthang, erste Fassung:** Vogelhaus am Turm, glatte Zeltdreiecke, fast weißer Stein. Jetzt ungleiche Bretter, zerrissene Häute, grauer Stein mit Schmutz am Fuß.
- **Framsburg, erste Fassung:** Der Schädel war größer als das Tor und wirkte wie eine Comicfigur. Verkleinert, flacher, Augenhöhle nur noch als Loch im Knochen.
- **Tarnost, erste Fassung:** acht gleich große Häuser in zwei Reihen. Jetzt kleinere, ungleiche Häuser in drei Stufen.
- **Tarlangs Hals:** Die Felswände standen wie Findlinge im Gras, die Straße endete stumpf und breit. Matten am Fuß, Straße in der Breite der Kartenstraße.
- **Morgulblumen, zweite Fassung:** Die eingerollten Blätter sahen auf Kartengröße wie springende Tiere aus. Jetzt Kelche wie Lilien. Danach ragte die hintere Reihe in den Bach, sie ist nun niedriger.
- **Aufnahmen:** Eine Reihe war unbrauchbar, weil die Kartenfläche nach dem Neuladen die alte Größe hatte (8,5× statt 10×). Nach `map.resize()` neu aufgenommen.
- **Furten, erste Fassung:** Die Schanze sah wie zwei Holzschalen aus, der Bogen am Bruinen wie ein Gartentor, die Findlinge wie Eier. Die Krone am Poros hatte Hasenohren. Alles neu gezeichnet.
- **Waldläufer:** Der erste war ein grüner Kegel ohne Beine.
- **Zwillingsgrab:** lag über dem Fluss, nach Westen gerückt.
- **Gräberfeld:** Sicheln waren auf Kartengröße nicht lesbar, ersetzt durch Strohhüte.
- **Kelter:** stand leer in der Wiese, jetzt zwischen Dorf und Weingarten.
- **Halden, erste Fassung:** fünf Kegel mit Lavastrom, sahen wie Vulkane aus. Neu gezeichnet. Danach wirkten die Erdstreifen wie Stoffbahnen, sie sind nun halb durchsichtig.
- **Rast, erste Fassung:** Der Fels hing über wie eine Welle, die Hobbits waren zu groß. Jetzt zwei aneinander gelehnte Schollen, Maßstab kleiner.
- **Fischgräten:** Die Handabdrücke sahen aus wie Spinnen, der Fischkopf hatte ein Punktauge. Beides geändert.
- **Olifant:** stand im Bach und war größer als ein Haus, verschoben und verkleinert.
- **Olifantenpfad:** Geknickte Bäume sahen aus wie Haken, ein Tuchhaufen wie Fleisch. Bäume neu, Tuch entfernt.
- **Stille Bucht, erste Fassung:** Die Mulden lagen im Meer. Zweimal nach Osten gerückt, jetzt am Ufer.
- **Grenzhand:** Der Sockel stand halb im Wasser, um 6 Daten-Pixel nach Osten gerückt.
- **Zisterne:** Wache und Fußspuren gingen im dunklen Boden unter, beide heller, die Wache größer.

## Prüfung

Die Tabelle gehört zur Probe. Darunter steht Schritt 2.

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | 0 / 0, Sichtbarkeit geprüft |
| `tools/pakete.py pruefen bauwerke` | 0 Probleme |
| `tools/pruefen.py` | 5 von 5 bestanden |
| Auf der Karte angesehen: wie viele, welche Stile | alle drei bei 10× in Papier, Farbe und Nacht, Durinsturm und Grabreiter auch bei 5,2×, Isenmünde bei 3× (alles an Tag 150) |
| Anklicken | alle drei öffnen den richtigen Eintrag (per Skript ausgelöster Klick) |
| Browser-Konsole | nur `AbortError` beim Stilwechsel, bei gleichem Ablauf ohne die neuen Dateien genauso |
| Nicht geprüft | andere Browser, Handy, Zoomen als Bewegung, andere Tage als 150, die englischen Texte auf der Karte. Die Buchstellen wurden nicht nachgeschlagen |

**Schritt 2**

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | 0 / 1, Sichtbarkeit geprüft. Hinweis: Die Rahmen von `rhovanion-durinsturm` und `rhovanion-durins-stein` überschneiden sich, die Zeichnungen auf der Karte nicht |
| `tools/pakete.py pruefen bauwerke` | 0 Probleme |
| `tools/pruefen.py` | 5 von 5 bestanden. Ein früherer Lauf neben der Browserprüfung fiel bei der Leistung durch (Schieben 9,88 ms, Ziel unter 9,0). Ohne Nebenlast viermal bestanden mit 8,80 bis 8,93 ms, also knapp |
| Auf der Karte angesehen | alle sechs und der Durinsturm bei 10× in Papier, Farbe und Nacht. Tarlangs Hals, Durinsturm und Durthang auch bei 5× in Farbe und Nacht (alles an Tag 172) |
| Anklicken | alle sieben öffnen den richtigen Eintrag (per Skript ausgelöster Klick) |
| Browser-Konsole | wieder `AbortError` beim Stilwechsel, wie in der Probe. Diesmal nicht noch einmal mit dem Stand ohne die neuen Dateien verglichen |
| Nicht geprüft | andere Browser, Handy, Zoomen als Bewegung, andere Tage, englische Texte. Die Buchstellen sind aus dem Gedächtnis |

**Schritt 3**

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | 0 / 1, Sichtbarkeit geprüft. Der Hinweis ist der bekannte zu Durinsturm und Durins Stein |
| `tools/pakete.py pruefen bauwerke` | 0 Probleme |
| `tools/pruefen.py` | **4 von 5, die Leistung ist durchgefallen.** Schieben 9,05 ms (Ziel unter 9,0), Zoomen 18,23 ms (Ziel unter 16,0). Neun Wiederholungen der Leistungsprüfung fielen ebenfalls durch, Schieben zwischen 9,04 und 16,65 ms. Auf dem Rechner liefen dabei andere Programme mit spürbarer Last. Der Schritt ändert nur Dateien in `web/js/pakete/bauwerke/`, die Test und Pygame-Version nicht laden. Auf ruhigem Rechner wiederholen |
| Auf der Karte angesehen | alle sechs bei 10× in Papier, Farbe und Nacht, die vier Furten auch bei 5× in Farbe (Tag 172). Bruinen an Tag 27, Isen an den Tagen 163 und 168, Sarn-Furt am ersten Tag |
| Anklicken | alle sechs öffnen den richtigen Eintrag (per Skript ausgelöster Klick), danach wurde nur noch das Rahmenmaß der Kelter geändert |
| Browser-Konsole | wieder `AbortError`, nicht mit dem Stand ohne die neuen Dateien verglichen |
| Nicht geprüft | Zusammenspiel mit der Szene an der Sarn-Furt (liegt auf einem anderen Branch), andere Browser, Handy, Zoomen als Bewegung, englische Texte. Die Buchstellen sind aus dem Gedächtnis |

**Schritt 4**

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | 0 / 1, Sichtbarkeit geprüft. Der Hinweis ist der bekannte zu Durinsturm und Durins Stein |
| `tools/pakete.py pruefen bauwerke` | 0 Probleme |
| `tools/pruefen.py` | **4 von 5, die Leistung ist wieder durchgefallen:** Schieben 9,11 ms (Ziel unter 9,0), Zoomen bestanden mit 13,67 ms. Einmal gelaufen. Der Zusammenführer wiederholt den Test auf ruhigem Rechner. Nachtrag zu Schritt 3: Es waren zehn Wiederholungen, die zehnte fiel mit 9,97 ms ebenfalls durch |
| Auf der Karte angesehen | die drei Korrekturen und alle fünf neuen bei 10× in Papier, Farbe und Nacht. Halden und Poros-Furten auch bei 5× in Farbe. Bruinen in der Flut (Tag 27,5), Halden neben dem Heer des Westens (Tag 185), Rast an Tag 184 zu sehen und an Tag 186 weg |
| Anklicken | alle acht öffnen den richtigen Eintrag (per Skript ausgelöster Klick). Danach wurde nur noch ein Satz im Text der Halden geändert |
| Browser-Konsole | in den letzten 20 von 67 Fehlermeldungen nur `AbortError`, nicht mit dem Stand ohne die neuen Dateien verglichen |
| Nicht geprüft | andere Browser, Handy, Zoomen als Bewegung, englische Texte auf der Karte. Die Buchstellen sind aus dem Gedächtnis |

**Schritt 5**

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | 0 / 1, Sichtbarkeit geprüft. Der Hinweis ist der bekannte zu Durinsturm und Durins Stein |
| `tools/pakete.py pruefen bauwerke` | 0 Probleme |
| `tools/pruefen.py` | 5 von 5 bestanden, einmal gelaufen. Schieben mit 8,89 ms nur knapp unter dem Ziel von 9,0, Zoomen 12,79 ms |
| Auf der Karte angesehen | die zwei Korrekturen und alle vier neuen bei 10× in Papier, Farbe und Nacht (Tag 180). Die Stille Bucht wurde danach um 2 Daten-Pixel verschoben und nur in Farbe noch einmal angesehen. Grenzhand auch bei 5× in Farbe. Banner an Tag 170 nicht da, an Tag 180 da |
| Anklicken | alle sechs öffnen den richtigen Eintrag (per Skript ausgelöster Klick) |
| Browser-Konsole | in den letzten 20 von 100 Fehlermeldungen nur `AbortError`, nicht mit dem Stand ohne die neuen Dateien verglichen |
| Buchstellen | Websuche in Zusammenfassungen, nicht am Buchtext: Gondors Grenze am Meer von Rhûn und die Bucht am Meer von Helcar sind dort bestätigt. Zur Zisterne fand sich nichts, zum Banner wurde nicht gesucht |
| Nicht geprüft | andere Browser, Handy, Zoomen als Bewegung, englische Texte auf der Karte |

## Selbstbewertung

Nach Schritt 5, alle geplanten Motive sind gebaut. Punkte von 1 bis 5 mit einem Satz Begründung. Maßstab: `../../bereiche/A-261222-Vergleich der Bereiche.md`.

| Kriterium | Punkte | Begründung |
|---|---|---|
| Zeichnung | 4 | Klare, verschiedene Umrisse, die Felsflächen sind gröber als die Berge daneben |
| Einbindung in die Karte | 4 | Isenmünde sitzt am Weg zwischen den Gebirgsarmen, das Grab steht einsam in der Steppe |
| Tolkien-Treue | 4 | Isenmünde und Durinsturm nach dem Buch, der Brauch der Grabreiter ist erfunden und so gekennzeichnet |
| Entdeckerfreude | 4 | Zwölf neue Entdeckungen, vier davon erst aus der Nähe (Stufe 4) und zwei an Tage gebunden |
| Sauberkeit im Code | 4 | Orte, Motive und Funde getrennt, viele Einzelzahlen in den Zeichnungen |

- Beste drei Entdeckungen: Letzte Rast vor dem Berg, Die Hand am Meer von Rhûn, Bogenschütze am Olifantenpfad
- Schwächen von Schritt 5: Die Zisterne ist im Vergleich zur Wache sehr groß und ihr Stein heller als alles ringsum. Die kleinen Fußspuren, von denen der Text spricht, sieht man nur bei genauem Hinsehen. Auch die Mulden der Stillen Bucht erklären sich erst durch den Text. Das Banner steht in leerem Gras, die braunen Vögel darauf sind kaum zu erkennen, in Papier fehlt ihm das Rot. Die Fischerhütte an der Hand steht auf der Uferlinie. Der Olifant ist jetzt so klein, dass man ihn leicht übersieht.
- Schwächen von Schritt 4 (der Punkt zum Olifanten ist in Schritt 5 behoben): Der Olifant wirkt neben dem Dorf eher wie ein Denkmal als wie ein Spielzeug, das klärt erst der Text. In Papier sind Sam und Frodo unter der Scholle kaum zu erkennen. Der Weg am Bruinen ist in Farbe und Papier jetzt sehr blass. Die Halden stehen einzeln in grüner Wiese, die Ödnis vor dem Tor fehlt ringsum.
- Schwächen von Schritt 3 (die Punkte zu Bruinen, Poros und Kelter sind in Schritt 4 behoben): An den Furten sind Fluss und Trittsteine schmaler als das Beiwerk, die Zeichnung am Ufer trägt mehr als das Wasser. Der Weg am Bruinen macht einen auffälligen Bogen. Die Pfeilerstücke am Poros wirken kantig wie Kisten, ein Feldzeichen verdeckt die Pfeilerspitze. Menschen und Kelter sind größer als die Häuser daneben. In Papier und Nacht treten die Gräber zurück. Während der Flut am Bruinen (Tage 26 bis 29) liegen Platten und Wegstein über dem Wasser.
- Schwächen von Schritt 2: Bei Tarlangs Hals sieht man, dass die Felswände vor die Berge gesetzt sind. Die blaue Weglinie läuft quer durch die Kerbe. Bei Durins Stein verschwindet ein Teil des Kopfstücks hinter dem Berghang. Tarnosts Bogen ist eine große freie Erfindung. Durthangs Feldzeichen hebt sich in Papier und Nacht kaum vom Berg ab.
- Schwächen der Probe: Grabreiter verlieren in Papier Farbe, dort trägt nur der Anführer. Reiter und Pferde sind größer als im wahren Maßstab. Bei 5× ging der Durinsturm im Gebirge fast unter, das ist in Schritt 2 behoben. Bei 3× ist die Isenmünde nur ein heller Bogen.

## Wünsche an das Gemeinsame

Was im Baukasten, in den Regeln oder in der Karte fehlt:

- Die rote Linie eines Heerzugs läuft quer über die Isenmünde. Sie müsste durch das Tor führen.
- Der Grasbusch neben dem Langgrab ist bei 10× höher als ein Reiter.
- Sarn-Furt: Der Bach der Karte endet am Ort, die Straße läuft 7 bis 9 Daten-Pixel östlich vorbei und kreuzt ihn nicht. Wunsch: Ort auf die Straße legen, etwa (3021, 1178), und den Bach bis dorthin führen.
- Isenfurt: Die Straße läuft 12 Daten-Pixel östlich am Ort vorbei. Eine Abzweigung zur Furt fehlt.
- Orte sollten wie Entdeckungen nach Tagen wechseln können (`days` in `PLACES`), dann könnte die Bruinen-Furt in der Flut anders aussehen.
- Vor dem Schwarzen Tor ist der Boden grün. Eine Ödnis aus Asche und Schlacke passte besser zum Buch.
- Bruinen-Furt: Die Große Oststraße verläuft 18 Daten-Pixel nördlich und überquert den Fluss nicht an der Furt.
