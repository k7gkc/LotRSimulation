# Protokoll Paket Bauwerke

Während der Arbeit führen. Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Claude Opus 5.6 (Claude Code) | 23.12.2026, gegen 14:50 | 23.12.2026, 15:02 | Plan und Probe |

## Plan

- Leitidee für das Paket: **Jedes Bauwerk trägt seine Wunde.** Zuerst steht eine Masse mit klarem Umriss, dann wird etwas daran zerbrochen, umgenutzt oder geflickt. Die Schadstelle erzählt die Geschichte und macht den Umriss unverwechselbar. Beispiel: Durinsturm mit weggesprengter Ostseite, Isenmünde als Kiefer aus Eisen in altem Fels.
- Vorgehen in Schritten: 1. Probe (drei Motive). 2. Durthang, Framsburg, Tarnost, Durins Stein, Tarlangs Hals, Morgulblumen. 3. Die vier Furten und Übergänge am echten Flusslauf, dazu zwei Entdeckungen. 4. und 5. Die übrigen neun Entdeckungen. Nach jedem Schritt Prüfung und Commit.
- Die Quellen der noch nicht gebauten Einträge werden vor dem Zeichnen noch einmal geprüft.

| Geplantes Motiv | Stufe | Quelle | gebaut? |
|---|---|---|---|
| `Carach Angren` (Ort) | | HdR VI 2: Wall, Graben und eine einzige Brücke zwischen zwei Gebirgsarmen (aus dem Gedächtnis, nicht am Text geprüft) | Probe |
| `rhovanion-durinsturm` (neu zeichnen) | 2 | HdR III 5 | Probe |
| Reihe der Grabreiter in der Steppe | 2 | frei | Probe |
| `Durthang` (Ort) | | HdR VI 2, Burg Gondors, von Orks besetzt | |
| `Framsburg` (Ort) | | HdR Anhang A, Éothéod | |
| `Tarnost` (Ort) | | Ort der Karte, keine Beschreibung bei Tolkien | |
| `Fords of Isen` (Ort) | | Nachrichten aus Mittelerde III 5 | |
| `Ford of Bruinen` (Ort) | | HdR I 12 | |
| `Sarn Ford` (Ort) | | Nachrichten aus Mittelerde III 4 | |
| `Crossings of Poros` (Ort) | | HdR Anhang A | |
| `rhovanion-durins-stein` (neu zeichnen) | | HdR II 6 | |
| `gondor-tarlang` (neu zeichnen) | | HdR V 2 | |
| `mordor-morgulblumen` (neu zeichnen) | 4 | HdR IV 8 | |
| Schlackenhügel vor dem Tor | 2 | HdR IV 2 | |
| Gräberfeld der Knechte | 3 | frei | |
| Kelter in Dorwinion | 3 | Der Hobbit 9 | |
| Bogenschütze auf dem Olifantenpfad | 3 | HdR IV 4 | |
| Gollums Fischgräten | 4 | HdR IV 2 | |
| Letzter Rastplatz vor dem Berg (`days`) | 4 | HdR VI 3 | |
| Geschnitzter Olifant eines Kindes | 4 | frei | |
| Verlorenes Schlangenbanner (`days`) | 4 | HdR V 6 | |
| Stille Bucht der Erwachten | 4 | Silmarillion 3, Lage frei | |
| Zwei neue mit belegter Quelle | offen | wird vor Schritt 4 gesucht | |

## Verlauf

Je Schritt ein Absatz: was gebaut, was angesehen, was verbessert, Commit.

**1. Bestandsaufnahme (23.12.).** Regeln, Auftrag und Leitfaden gelesen, die drei Stellen der Probe in Farbe angesehen: Isenmünde bei 5× und 10×, Silbergipfel bei 10×, die Steppe nur bei 2,2×. Die übrigen Stellen des Auftrags sind noch nicht angesehen.

**2. Probe.** `Carach Angren` (`orte.js`): zwei Warten auf Felsarmen, dazwischen ein durchhängender Wall mit Eisenzähnen, davor Graben, Gegenzähne und die eine Brücke. `rhovanion-durinsturm` (`motive.js`): eigener Felsgipfel, darauf der Turm mit stehender Westwand, offener Wendeltreppe und Sturzbahn nach Osten. `bauwerke-grabreiter` (`funde.js`, 5190/1752): leere Rüstungen auf Pferdehäuten über einem Langgrab. Drei Fassungen, siehe „Fehlschläge“. Commit: `Paket Bauwerke: Probe`.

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

## Fehlschläge und Korrekturen

- **Isenmünde, erste Fassung:** Spielzeugburg mit zwei Türmen, der Graben lag als Teller darunter, der Fels verschwand hinter den Türmen. Jetzt steht der Fels vorn, der Graben ist ein gebrochener Riss.
- **Isenmünde, Rauch:** gestapelte Scheiben, ersetzt durch weiche Fahnen.
- **Durinsturm, erste Fassung:** zu schmal und zu klein gegliedert, die Spitze sah aus wie ein Kreuz, der Schutt wie Papierblätter. Breiter, mit klarer Bruchkante und Quadern mit drei Seiten.
- **Grabreiter, erste Fassung:** fünf gleiche Reiter in einer Reihe auf einem Hügel in Linsenform, goldene Tonnen als Rüstung. Jetzt vier Reiter in verschiedener Höhe und Neigung, einer zusammengefallen, schmale Rüstungen, matte Bronze.
- **Grabhügel bei Nacht:** hob sich als grüne Linse ab. Fläche halb durchsichtig, Fuß läuft länger aus.

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | 0 / 0, Sichtbarkeit geprüft |
| `tools/pakete.py pruefen bauwerke` | 0 Probleme |
| `tools/pruefen.py` | 5 von 5 bestanden |
| Auf der Karte angesehen: wie viele, welche Stile | alle drei bei 10× in Papier, Farbe und Nacht, Durinsturm und Grabreiter auch bei 5,2×, Isenmünde bei 3× (alles an Tag 150) |
| Anklicken | alle drei öffnen den richtigen Eintrag (per Skript ausgelöster Klick) |
| Browser-Konsole | nur `AbortError` beim Stilwechsel, bei gleichem Ablauf ohne die neuen Dateien genauso |
| Nicht geprüft | andere Browser, Handy, Zoomen als Bewegung, andere Tage als 150, die englischen Texte auf der Karte. Die Buchstellen wurden nicht nachgeschlagen |

## Selbstbewertung

Vorläufig, nach der Probe. Punkte von 1 bis 5 mit einem Satz Begründung. Maßstab: `../../bereiche/A-261222-Vergleich der Bereiche.md`.

| Kriterium | Punkte | Begründung |
|---|---|---|
| Zeichnung | 4 | Drei klare Umrisse, die Felsflächen sind gröber als die Berge daneben |
| Einbindung in die Karte | 4 | Isenmünde sitzt am Weg zwischen den Gebirgsarmen, das Grab steht einsam in der Steppe |
| Tolkien-Treue | 4 | Isenmünde und Durinsturm nach dem Buch, der Brauch der Grabreiter ist erfunden und so gekennzeichnet |
| Entdeckerfreude | 3 | Erst eine neue Entdeckung |
| Sauberkeit im Code | 4 | Orte, Motive und Funde getrennt, viele Einzelzahlen in den Zeichnungen |

- Beste drei Entdeckungen: nach der Probe noch keine Auswahl, am stärksten ist bisher die Isenmünde
- Schwächen der Probe: Grabreiter verlieren in Papier Farbe, dort trägt nur der Anführer. Reiter und Pferde sind größer als im wahren Maßstab. Bei 5× geht der Durinsturm im Gebirge fast unter. Bei 3× ist die Isenmünde nur ein heller Bogen.

## Wünsche an das Gemeinsame

Was im Baukasten, in den Regeln oder in der Karte fehlt:

- Die rote Linie eines Heerzugs läuft quer über die Isenmünde. Sie müsste durch das Tor führen.
- Der Grasbusch neben dem Langgrab ist bei 10× höher als ein Reiter.
