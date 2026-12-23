# Protokoll Paket Szenen

Während der Arbeit führen.  Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Claude Sonnet 5.6 (`claude-sonnet-5-6`), Claude Code in der Desktop-App | 23.12.2026, 14:45 | 23.12.2026, 15:05 | Plan und Probe |
| Claude Sonnet 5.6 (`claude-sonnet-5-6`), Claude Code in der Desktop-App | 23.12.2026, nach der Freigabe der Probe | 23.12.2026, 15:25 | Korrekturen der Probe und Schritt 1 |
| Claude Sonnet 5.6 (`claude-sonnet-5-6`), Claude Code in der Desktop-App | 23.12.2026, nach der Freigabe von Schritt 1 | 23.12.2026 | Drei Nachträge und Schritt 2 |
| Claude Sonnet 5.6 (`claude-sonnet-5-6`), Claude Code in der Desktop-App | 23.12.2026, nach der Freigabe von Schritt 2 | 23.12.2026 | Drei Korrekturen und Schritt 3 |
| Claude Sonnet 5.6 (`claude-sonnet-5-6`), Claude Code in der Desktop-App | 23.12.2026, nach der Freigabe von Schritt 3 | 23.12.2026 | Fünf Korrekturen |

## Plan

- Leitidee für das Paket: Jede Szene hält den Augenblick davor oder danach fest. Höchstens drei Hauptfiguren, jede mit einer Haltung, die man ohne Text liest (heben, spannen, kauern). Alles andere ist Bühne.
- Eigene Handschrift: dunkle Silhouetten mit Tuschekontur und einer hellen Lichtkante links. Die Kante trägt die Figur nachts, die Dunkelheit trägt sie auf Papier. Eigene Figuren in `web/js/pakete/szenen/figures.js`.
- Leitmotiv: eine Spur, die in die Szene führt (Tritte, Schleifspur, Kielwasser).
- Vorgehen in Schritten: Probe mit drei Motiven, dann nach Freigabe Schritte zu etwa 8 Motiven (Eriador, dann Nebelgebirge und Rhovanion), zuletzt die restlichen `REDRAW` in Anfalas.

| Geplantes Motiv | Stufe | Quelle | gebaut? |
|---|---|---|---|
| `szenen-gandalf-wetterspitze`: Gandalf auf der Klippe unter der Wetterspitze, drei Reiter dringen ein, Blitz. Tage 10 bis 11 | 3 | Der Herr der Ringe, Buch II, Kapitel 2 | ja (Probe) |
| `szenen-schuss-sarn-gebir`: Schuss aus dem Boot auf das Flugtier. Tage 153 bis 154 | 3 | Der Herr der Ringe, Buch II, Kapitel 9 | ja (Probe) |
| `gondor-druedain-wache` neu (`REDRAW`) | 4 | wie bisher | ja (Probe) |
| `szenen-krickloch`: Die Reiter vor dem Haus in Krickloch, ein Fliehender hinten. Tage 6 bis 8 | 3 | Der Herr der Ringe, Buch I, Kapitel 11 | ja (Schritt 1) |
| `szenen-maggot-reiter`: Ein Reiter am Hoftor von Bauer Maggot. Tag 2 | 3 | Buch I, Kapitel 4 | ja (Schritt 1) |
| `szenen-tom-weide`: Tom Bombadil vor dem Weidenmann. Tag 3 | 3 | Buch I, Kapitel 6 | ja (Schritt 1) |
| `szenen-lutz-pony`: Aufbruch aus Bree mit dem Pony Lutz. Tag 7 | 3 | Buch I, Kapitel 11 | ja (Schritt 1) |
| `szenen-sarn-furt`: Reiter brechen durch die Wacht der Waldläufer. Tag 0 | 3 | Nachrichten aus Mittelerde, Die Jagd nach dem Ring | ja (Schritt 1) |
| `szenen-gildor-zug`: Gildors Elben mit Licht unterwegs. Tag 1 | 3 | Buch I, Kapitel 3 | ja (Schritt 1) |
| `szenen-arwen-ritt`: Ritt zur Furt, ein Reiter dahinter. Tage 25 bis 26 | 3 | Film: Die Gefährten (`canon: film`) | ja (Schritt 1) |
| `szenen-aufbruch-bruchtal`: Die Gemeinschaft verlässt Bruchtal. Tage 93 bis 94 | 3 | Buch II, Kapitel 3 | ja (Schritt 1) |
| `szenen-waelfe-hulsten`: Wölfe im Steinkreis. Tag 111 | 3 | Buch II, Kapitel 4 | ja (Schritt 2) |
| `szenen-caradhras-schnee`: Boromir bahnt den Weg, neben dem vorhandenen Schneewall. Tag 110 | 3 | Buch II, Kapitel 3 | nein, nach Schritt 3 gestrichen |
| `szenen-augenbinde`: Mit verbundenen Augen durch Lórien. Tage 115 bis 116 | 3 | Buch II, Kapitel 6 | ja (Schritt 2) |
| `szenen-gwaihir-gipfel`: Gwaihir trägt Gandalf. Tage 122 bis 123 | 3 | Buch III, Kapitel 5 | ja (Schritt 2) |
| `szenen-galadriel-gimli`: Die drei Haare. Tag 146 | 3 | Buch II, Kapitel 8 | ja (Schritt 2) |
| `szenen-gollum-stamm`: Gollum auf dem Stamm. Tage 148 bis 152 | 3 | Buch II, Kapitel 9 | ja (Schritt 2) |
| `szenen-dain-brand`: Dáin über König Brand. Tage 177 bis 178 | 3 | Anhang B | ja (Schritt 2) |
| `szenen-galadriel-dol-guldur`: Die Mauern fallen. Tage 188 bis 189 | 3 | Anhang B | ja (Schritt 2) |
| `szenen-glorfindel-bruecke`: Glorfindel legt den grünen Stein auf die Letzte Brücke. Tage 18 bis 20 | 3 | Buch I, Kapitel 12 | ja (Schritt 3) |
| `szenen-huegelgrab`: Tom Bombadil in der Grabtür, die Hobbits im Gras. Tag 5 | 3 | Buch I, Kapitel 8 | ja (Schritt 3) |
| `szenen-kraut-wagen`: Fässer mit Pfeifenkraut nach Süden | 3 | Buch III, Kapitel 9 | ja (Schritt 3) |
| `szenen-nimrodel-pfeile`: Die Wache Lóriens auf dem Flet. Tage 114 bis 115 | 3 | Buch II, Kapitel 6 | ja (Schritt 3) |
| `szenen-duesterwald-schlacht`: Kampf unter den Bäumen. Tage 175 bis 176 | 3 | Anhang B | ja (Schritt 3) |
| `szenen-beorninger-zoll`: Wegzoll bei den Beorningern | 3 | Buch II, Kapitel 1 | ja (Schritt 3) |
| `gondor-druedain`, `gondor-anfalas-zug`, `gondor-hirluin`, `gondor-schuetzen` neu (`REDRAW`), weniger und größere Figuren | wie bisher | wie bisher | ja (Schritt 3) |

## Verlauf

Je Schritt ein Absatz: was gebaut, was angesehen, was verbessert, Commit.

### Probe

Gebaut: eigene Figuren (`figures.js`: Gelenkfigur `man`, `blackRider`, Trittspur), drei Zeichnungen (`scenes.js`) und die Einträge (`index.js`). Angesehen: Schaukasten und Karte bei 10× in Papier, Farbe und Nacht, jede Szene einmal angeklickt. Nachgebessert: Reiter und Flugtier waren nachts fast unsichtbar (breitere Lichtkante, heller Wolkenfetzen), Blitze im Papierstil zu blass (dunkler Saum), Drúedain verschmolzen mit den Tannen (Tannenwand schmaler, Männer nach außen), Boot lag neben dem Fluss (versetzt), Bootsszene beim Einblenden zu groß (Maßstab 0,85).

### Korrekturen der Probe

Gandalf steht jetzt am Fuß der Wetterspitze (3362,1077) statt auf halbem Weg nach Bree, der Blitz hat einen dunklen Saum und ist breiter. Das Boot vor Sarn Gebir ist etwa ein Viertel schmaler. Die zwei Wächter der Drúedain sind größer, mit heller Haut und breiter Lichtkante.

### Schritt 1: acht Szenen in Eriador

Gebaut: `eriador.js` (acht Zeichnungen, Hobbits und Pferde) und die Einträge. Angesehen: Schaukasten, Karte in Papier bei 6,6×, 7,6× und 10×, jede Szene einmal angeklickt, danach alle bei 10× in der Nacht. Nachgebessert: Überschneidungen mit vorhandenen Motiven (Lagen und Maßstäbe verschoben), Elben und weißes Pferd zu blass (dunkler gezeichnet), kleine Figuren zu schwach (vergrößert), Text von Krickloch an die gezeichnete Figurenzahl angepasst. Sarn-Furt steht knapp westlich des Orts auf trockenem Grund: Die Furt der Karte liegt nicht auf dem gezeichneten Brandywein.

Stand zum Auftrag: 9 von 12 neuen Szenen in Eriador, 1 von 12 östlich davon, 10 mit `days`, keine mit `canon: frei`, 1 von 5 `REDRAW`.

### Nachbesserung Schritt 1

Rückmeldung nach Ansicht in Farbe bei 10×: Figuren und Haus zu groß, mehrere Szenen standen neben ihrem Ort oder verdoppelten ihn. Geändert: Maßstab 0,4 (Mensch etwa 3 Daten-Pixel, Hobbit etwa 2, Lutz-Szene 0,44). Tom steht ohne eigenen Baum am vorhandenen Weidenmann, stumpfere Stiefel. Gildors Zug steht zwischen den Bäumen beim Hof Maggot mit zwei eigenen Eichen, drei verschiedene Haltungen. Aufbruch als dichte Gruppe aus neun mit Gandalf voran, Stab in der Hand, am Weg aus Bruchtal. Sarn-Furt unmittelbar am Ort. Krickloch mit niedrigem Haus, weiter vom Fluss. Maggot am Hof. Lutz an der Straße. Wetterspitze und Ritt zur Furt unverändert, sie sind noch im alten, größeren Maßstab.

Regel für alle weiteren Szenen (Maßstab inzwischen ersetzt, siehe nächster Abschnitt): ein gemeinsamer Maßstab für Menschen (1,8 bis 3 Daten-Pixel), Hauptfigur höchstens leicht größer; an vorhandenen Orten und Entdeckungen unmittelbar daneben, nichts verdoppeln; vor dem Eintragen die Umgebung bei 10× in Farbe ansehen.

Geprüft: `tools/pakete.py pruefen szenen` 0 Probleme, Schaukasten 0 Fehler, 1 gewollter Hinweis (Tom überschneidet den Weidenmann), alle sieben auf der Karte bei 10× in Farbe. Nicht geprüft: Papier, Nacht, Zoomstufen unter 10×, Anklicken. Schwach: Im kleinen Maßstab sind die Haltungen auf der Karte kaum zu lesen, vor allem beim Aufbruch und in Krickloch.

### Zweite Nachbesserung Schritt 1: größerer Maßstab

Rückmeldung: Lage und Aufbau meist gut, die Figuren zu klein. Die Vorgabe dazu kam von der prüfenden Sitzung. Neue Regel für alle Szenen: Menschen etwa 4,5 Daten-Pixel, Hobbits etwa 3, Hauptfigur höchstens leicht größer; wenige klare Umrisse mit deutlicher Haltung statt kleiner Details.

Geändert: alle sieben Szenen um die Hälfte vergrößert (Maßstab 0,6, Lutz 0,62), Umrisse kräftiger (`man` hat dafür den Wert `w`), Beiwerk gestrichen (Spuren, Grasbüschel, Zaunpfosten). Aufbruch als Zug mit Gandalf voran und dem Pony in der Mitte. Sarn-Furt auf das westliche Bachufer (2996, 1178), neben dem Waldläuferlager des Pakets Bauwerke (im eigenen Branch noch nicht sichtbar, Abstand nur nach dessen Angabe x 3005 bis 3025 gerechnet), mit Dunst hinter den Reitern. Lutz von der Straße auf die Wiese (3255, 1067). Krickloch leicht verschoben (3095, 1059,5), Maggot etwas nach Süden (1092).

Geprüft: `tools/pakete.py pruefen szenen` 0 Probleme. Schaukasten 0 Fehler, 1 gewollter Hinweis (Tom überschneidet den Weidenmann). Alle sieben bei 10× in Papier, Farbe und Nacht angesehen. `tools/pruefen.py` mit `../.venv/bin/python`: A.1, A.2, A.4, A.5 bestanden, A.3 Leistung fehlgeschlagen (Schieben im Mittel 40,4 ms bei Lastwert um 17, beim zweiten Lauf 11,3 ms bei Lastwert um 9; Ziel unter 9,0; gemessen wird nur die Pygame-Version, die das Paket nicht ändert). Nicht geprüft: Zoomstufen unter 10×, Anklicken, englische Info-Karte.

Schwach: Nachts heben sich die schwarzen Reiter (Sarn-Furt, Maggot) und die Gestalten vor Krickloch nur wenig ab. In Krickloch ist der flüchtende Hobbit sehr klein, und eine große Eiche der Lichtung steht dicht daneben. Gildors Zug liegt auf einem Bachlauf.

### Schritt 1 freigegeben, drei Nachträge

Schritt 1 (Commit 5d7b3ae) wurde freigegeben, der Maßstab gilt. Nachgetragen: Nachts haben die Reiter an Sarn-Furt und Maggot und die Gestalten vor Krickloch hellere, breitere Kanten und einen schwachen Dunst dahinter. Gildors Zug ist vom Bach weggerückt (3048, 1076) und steht weiter zwischen den Bäumen; der Bach läuft noch dicht links vorbei. Die Hecke bei Lutz ist eine lockere Reihe einzelner Büsche.

### Schritt 2: acht Szenen in Rhovanion

Gebaut: `rhovanion.js` (acht Zeichnungen), die Einträge, `walk` und `hobbit` nach `figures.js` verschoben. Maßstab wie in Schritt 1 (0,6). Angesehen: Schaukasten, alle acht auf der Karte bei 10× in Papier, Farbe und Nacht, angeklickt Dol Guldur, Gollum und Dáin (Info-Karte öffnet mit Titel, Text und Vorlage). Nachgebessert: Wölfe lagen hinter Bergzeichen (nach 3517, 1297), Dol Guldur unter dem Ortsnamen (nach 4026, 1353), Fußpunkte von Gildor, Augenbinde und Gollum lagen auf falschem Grund, Gimli vergrößert. Das Bauwerke-Paket hat Durins Stein und Turm neu gezeichnet; dort steht keine Szene dieses Schritts.

Geprüft: `tools/pakete.py pruefen szenen` 0 Probleme. Schaukasten 0 Fehler, 2 Hinweise: Tom am Weidenmann (gewollt) und `szenen-gildor-zug` über `eriador-bauernhof-maggot` (Kästen berühren sich, Gildor steht an Tag 1, der Maggot-Reiter an Tag 2). `tools/pruefen.py` 5 von 5 bestanden (A.3 Schieben im Mittel 8,43 ms). Nicht geprüft: Zoomstufen unter 10×, englische Info-Karte, die übrigen Info-Karten.

Schwach: Gandalf unter Gwaihir und die Figuren im Schneefeld sind klein. Die schwarzen Reiter bleiben nachts die am schwersten lesbaren Figuren, getragen nur von Kante und Dunst. Gollum ist in der Nacht blass. Im Papierstil verschwindet Galadriel in Weiß fast im Grund.

Stand zum Auftrag: 9 von 12 neuen Szenen in Eriador, 9 von 12 östlich davon, 18 mit `days`, keine mit `canon: frei`, 1 von 5 `REDRAW`.

### Schritt 2 freigegeben, drei Korrekturen

Schritt 2 (Commit d959ebc) wurde freigegeben. Korrigiert: Caradhras liegt jetzt weiter östlich (3647, 1201) auf gezeichnetem Fels am Berghang, keine runden Schneeinseln im Gras mehr. Bei der Augenbinde tasten die Gefährten in ungleichen Abständen (Hand am Seil oder vorgestreckt), Haldir führt. Die helle Kante der schwarzen Reiter ist nochmals kräftiger (4,2).

### Schritt 3: sechs Szenen und vier `REDRAW`

Gebaut: `glorfindelBridge`, `barrowRescue`, `leafWagon` (`eriador.js`), `lorienAmbush`, `battleInMirkwood`, `beornToll` (`rhovanion.js`), `anfalas.js` mit den vier Anfalas-Motiven, `horse` nach `figures.js` verschoben. Angesehen: alle zehn Motive, Caradhras, Augenbinde, Sarn-Furt und Maggot auf der Karte bei 10× in Papier, Farbe und Nacht, angeklickt Glorfindel, Anfalas-Zug und Düsterwald (Info-Karte öffnet). Nachgebessert: Caradhras lag hinter Bergzeichen, Glorfindel stand auf dem Fluss und dann beim Spielstein des Nazgûl, Düsterwald überdeckte ein Spinnennetz, Beorn den Carrock, der Drúedain-Wächter sah wie ein Schneemann aus und ist jetzt eine verwitterte Steinfigur.

Geprüft: `tools/pakete.py pruefen szenen` 0 Probleme. Schaukasten 29 Entdeckungen, 0 Fehler, 2 Hinweise (dieselben wie in Schritt 2). `tools/pruefen.py` 5 von 5 bestanden im zweiten Lauf (A.3 Schieben im Mittel 8,41 ms); im ersten Lauf A.3 fehlgeschlagen (10,82 ms, Ziel unter 9,0). Nicht geprüft: Zoomstufen unter 10×, englische Info-Karte, andere Fenstergrößen, die übrigen Info-Karten.

Stand zum Auftrag: 12 von 12 neuen Szenen in Eriador, 12 von 12 östlich davon, 22 mit `days`, keine mit `canon: frei`, 5 von 5 `REDRAW`.

### Schritt 3 freigegeben, fünf Korrekturen

- Caradhras ist **gestrichen**. Bergzeichen der Karte verdecken alles, was nördlich ihres Fußpunkts steht. Mit `clear: "all"` entsteht eine Lücke, darunter liegt aber der Wiesenboden. An vier Lagen (3672/1204, 3692/1203, 3712/1192, 3662/1214) war die Schneerinne entweder ein weißer Fleck auf Grün oder lag unter den Höhlen von Moria. Ein eigener Felsboden war nicht mehr gewünscht.
- Hügelgrab: Augenblick danach. Tom steht vor dem offenen Grab, drei Hobbits in Weiß richten sich auf (stehend, sitzend, kniend), größer als vorher.
- Anfalas-Zug: lose Kolonne aus sechs in Erdtönen mit Hund, eine Schrittrichtung, ungleiche Abstände, Maßstab 0,58.
- Düsterwald: zwei Seiten mit Umhängen und Körpermasse (Elben links, Orks mit Schilden rechts), Boden heller, Flammen kleiner.
- Beorninger: an die Furt östlich des Carrock gerückt (3992, 996), Abstand zu Beorns Haus, der Schrift und den Ponys bei 3991/1011.

Angesehen: die vier verbleibenden Motive bei 10× in Papier, Farbe und Nacht, jedes angeklickt (Info-Karte öffnet). Den Beorninger nach der letzten Verschiebung erneut in allen drei Stilen angesehen, angeklickt nur an der Lage davor. `tools/pakete.py pruefen szenen` 0 Probleme, Schaukasten 28 Entdeckungen, 0 Fehler, 2 Hinweise (wie bisher). `tools/pruefen.py` 4 von 5: A.3 Leistung in drei Läufen fehlgeschlagen (Schieben im Mittel 13,14, 9,69 und 11,01 ms, Ziel unter 9,0) bei Lastwert um 6. Gemessen wird die Pygame-Version, die das Paket nicht ändert.

Stand zum Auftrag: 12 von 12 neuen Szenen in Eriador, **11 von 12** östlich davon, 21 mit `days`, keine mit `canon: frei`, 5 von 5 `REDRAW`.

## Entscheidungen

| Entscheidung | Warum | Verworfene Alternative |
|---|---|---|
| Gandalfs Kampf auf einer eigenen Klippe westlich der Wetterspitze | Der benannte Ort wird immer über Entdeckungen gezeichnet, auf dem Gipfel wäre die Szene verdeckt | Gandalf in `places.js` in den Ort zeichnen: der Ort gehört nicht zum Paket und wäre dann an allen Tagen verändert |
| Wenige große Figuren mit klarer Haltung | Auftrag und Umrissprobe | Ganze Gefährtenschar in drei Booten: auf Kartengröße unlesbar |
| Flugtier vor hellem Wolkenfetzen | Nachts sonst schwarz auf schwarz | Flugtier in hellerem Ton: nimmt ihm die Bedrohung |
| Drúedain-Wachstein hell, dahinter dunkle Tannen | Hell, dunkel, hell trennt den Umriss in allen Stilen | Nur größer zeichnen: braun auf braun bliebe |

## Fehlschläge und Korrekturen

- Erste Lage der Bootsszene: Boot neben dem Anduin. Der Schaukasten meldete das nicht, erst die Karte zeigte es.
- Nach dem Neuladen blieb der Kartengrund bei 10× teils viele Sekunden dunkelbraun, mit sichtbaren Zeichnungen darüber. Nach Warten und erneutem Anfahren war er da. Vermutlich Ladezeit der Grundkacheln, ohne das Paket nicht gegengeprüft.

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | 0 / 0 (11 Entdeckungen) |
| `tools/pruefen.py` (Pygame) | A.1, A.2, A.4, A.5 bestanden; A.3 Leistung fehlgeschlagen (Schieben im Mittel 9,93 ms statt unter 9,0). Das Paket ändert nur die Web-Karte |
| `tools/pakete.py pruefen szenen` | ohne Probleme (vor dem Commit) |
| Auf der Karte angesehen: wie viele, welche Stile | 3 von 3 bei 10×, Papier, Farbe, Nacht; jede angeklickt. Nach den letzten kleinen Änderungen (Blitzsaum, Maßstab Boot) nur noch in Papier |
| Nicht geprüft | Zoomstufen unter 10× auf der Karte (Einblenden bei 6,5× und 8,5×); englische Info-Karte; ob die `AbortError`-Meldungen der Konsole auch ohne das Paket auftreten; andere Fenstergrößen |

### Nach Schritt 1

- Schaukasten 0 / 0, `tools/pakete.py pruefen szenen` 0 Probleme.
- `tools/pruefen.py` erneut: A.1, A.2, A.4, A.5 bestanden, A.3 wieder fehlgeschlagen (Schieben im Mittel 9,99 ms statt unter 9,0; gemessen wird nur die Pygame-Version).
- Alle zehn neuen Szenen bei 10× in Papier angeklickt. Nachts angesehen: alle acht aus Schritt 1, Wetterspitze und Sarn Gebir. In Farbe nur im Schaukasten.
- Beim Einblenden (6,6×) sind Stufe-3-Szenen kaum zu sehen, ab etwa 7,6× lesbar.
- Nicht geprüft: Farbe auf der Karte, englische Info-Karte, andere Fenstergrößen. Die Drúedain nach der Korrektur nicht erneut in der Nacht.
- Schwach: Elben, Gemeinschaft und Lutz sind kleine, dünne Figuren, am schwächsten nachts beim Aufbruch. Spielsteine der Karte liegen an Arwen, Lutz und Gildor dicht an der Szene oder darüber.

## Selbstbewertung

Punkte von 1 bis 5 mit einem Satz Begründung. Maßstab: `../../bereiche/A-261222-Vergleich der Bereiche.md`.

| Kriterium | Punkte | Begründung |
|---|---|---|
| Zeichnung | 3 | Haltungen bei 10× meist lesbar, die Figuren bleiben aber kantig und einfach, Gesichter kaum geformt |
| Einbindung in die Karte | 3 | Die Szenen stehen neben ihren Orten auf passendem Grund, einige liegen dicht an Spielsteinen oder Kartenzeichen; im Gebirge ließ sich keine Szene einbinden |
| Tolkien-Treue | 4 | Zeitpunkte und Kapitel passen, keine freien Erfindungen; Lichtwirkungen und Gestalten sind eigene Deutung, der Ritt zur Furt folgt dem Film |
| Entdeckerfreude | 4 | 23 neue Augenblicke; die meisten erscheinen aber nur an ein bis fünf Tagen und sind erst ab etwa 7,6× gut lesbar |
| Sauberkeit im Code | 4 | Nur eigene Dateien, Töne aus `TONE`, Zufall über `p.rng`; die Zeichnungen arbeiten mit vielen Zahlen von Hand |

- Beste drei Entdeckungen: Gwaihir mit Gandalf, die Wölfe im Steinkreis, Gollum auf dem Stamm.
- Schwächste drei und warum: Beorninger und Anfalas-Zug in der Nacht (dunkle Gestalten auf dunklem Grund), Hügelgrab (die Hobbits bleiben kleine helle Figuren ohne erkennbare Gesichter).

## Wünsche an das Gemeinsame

Was im Baukasten, in den Regeln oder in der Karte fehlt:

- Szenen mit `days` sieht man nur, wenn man den Tag trifft. Ein Hinweis in der Zeitleiste oder ein Sprung dorthin würde helfen.
- Der Schaukasten prüft bei `on: "water"` nur den Fußpunkt, nicht ob die Zeichnung wirklich über dem Wasser liegt.
