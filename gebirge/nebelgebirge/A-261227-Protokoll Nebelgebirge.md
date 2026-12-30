# Protokoll: Nebelgebirge

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Datum: 27.12.2026

## 1. Vorlage und Befund

Vorlage: lotrproject.com/map, Ansichten „Drawn“ und „3D“, am Anfang und am Ende im Browser angesehen. Nichts davon ist gespeichert oder übernommen.

- **Vorlage:** ein durchgehendes Band vom Gundabad nach Süden, bei Moria knickt es nach Südwesten ab. Kurze Ausläufer nach Dunland, am Südende die Kerbe von Nan Curunír, eine helle und eine dunkle Seite.
- **Vorher bei uns:** gleich große Flecken ohne Hauptkamm. Pässe waren nicht zu erkennen, der Caradhras war eine braune Zeichnung, die auf der Karte klebte.
- **Jetzt:** Verlauf, Knick bei Moria, Nan Curunír und Lichtseite stimmen mit der Vorlage überein. Unser Band ist vor allem im Norden breiter als in der Vorlage. Das kommt aus der Kartengrundlage und blieb so.

## 2. Verlauf und Gelände

Stand Runde 1. In Runde 2 wurde das Gelände vollständig ersetzt, siehe Abschnitt 9.

Alles in `web/js/gebirge/nebelgebirge/gebirge.js`, rund 440 Einträge in `TERRAIN`:

- drei Hauptkämme: Gundabad bis Hoher Pass, Hoher Pass bis Caradhras, Moria bis Methedras
- rund 300 Nebengrate und kurze Rippen, unregelmäßig in Abstand, Länge und Richtung
- rund 130 Talstücke unter den vorhandenen Flüssen, dazu Schattenbachtal, Tal von Bruchtal und Nan Curunír
- Hoher Pass und Rothornpass als freie Senken, die Wege bleiben lesbar
- Fels hinter Moria-Osttor und über der Bilwiss-Stadt, eine Mulde für den Teich am Westtor

Grate, Rippen und ein großer Teil der Talstücke sind mit einem Skript außerhalb des Repos erzeugt und danach von Hand ergänzt. Wer sie ändert, bearbeitet die Liste direkt.

## 3. Teilstücke und ihr Gesicht

| Teilstück | Mitte (x, y) | Gesicht |
|---|---|---|
| Ettenöden | 3645, 925 | abgeschliffene, moorige Vorberge |
| Firnkamm | 3765, 905 | höchster Teil, heller Fels, Dauerschnee |
| Schluchten um Bruchtal | 3665, 1062 | grün und bewaldet bis hoch hinauf |
| Hoher Pass und Bilwiss-Stadt | 3806, 1040 | dunkler, zerbrochener Fels |
| Hochlagen | 3768, 1130 | Fels und Schutt in breiten Rippen |
| Bergwald am Osthang | 3838, 960 und 3840, 1120, dazu 3650, 1445 über Fangorn | dunkler Nadelwald bis an den Fels |
| Caradhras | 3678, 1244 | roter Fels unter Schnee |
| Dunländer Seite und Nan Curunír | 3520, 1440 und 3512, 1540 | braunes Gras, dunkler Stein |

## 4. Benannte Berge und Orte

Stand Runde 1. Die Lage der Gipfel seit Runde 2 steht in Abschnitt 9.

- **Caradhras** (3680, 1244): die alte Zeichnung ist ausgeblendet, der Berg steht als roter Gipfel im Gelände.
- **Celebdil** (3704, 1341), **Fanuidhol** (3751, 1258), **Methedras** (3549, 1492): eigene Gipfel im Gelände. Celebdil und Fanuidhol haben keine Beschriftung, siehe Abschnitt 8.
- **Bruchtal, Bilwiss-Stadt, Moria (beide Tore), Isengart:** Tal oder Fels um die vorhandenen Zeichnungen gelegt, die Zeichnungen selbst sind unverändert.

## 5. Neue Elemente mit Quelle

Stand nach Runde 2: 25 Entdeckungen, davon 6 frei ergänzt, und 10 Streu-Elemente. Das Streu-Element `rinnsal` ist entfallen. „buch“ heißt, dass der Ort oder das Ereignis belegt ist. Was an der Darstellung ergänzt ist, steht in Klammern.

| id | Stufe | Quelle | Kanon |
|---|---|---|---|
| gebirge-nebelgebirge-adlerhorst (3846, 986) | 2 | Der Hobbit, Kapitel 6 | buch |
| gebirge-nebelgebirge-spiegelsee (3719, 1322) | 2 | Der Herr der Ringe, Buch II, Kapitel 6 | buch |
| gebirge-nebelgebirge-schattenbachtreppe (3710, 1282) | 2 | Der Herr der Ringe, Buch II, Kapitel 3 | buch |
| gebirge-nebelgebirge-gletscher (3753, 919) | 1 | Frei ergänzt: Hochgebirge mit Dauerschnee, Quellgebiet der Weißquell nach Tolkiens Karte | frei |
| gebirge-nebelgebirge-orkpforte (3832, 1014) | 3 | Der Hobbit, Kapitel 5 | buch |
| gebirge-nebelgebirge-verbrannte-tannen (3850, 1020) | 3 | Der Hobbit, Kapitel 6 | buch |
| gebirge-nebelgebirge-beorninger (3848, 1064) | 3 | Der Herr der Ringe, Buch II, Kapitel 1 | buch |
| gebirge-nebelgebirge-orkwache (3781, 1046) | 3 | Frei ergänzt: Orks am Hohen Pass nach Der Hobbit, Kapitel 4 | frei |
| gebirge-nebelgebirge-rothornlager (3668, 1258) | 3 | Der Herr der Ringe, Buch II, Kapitel 3 | buch |
| gebirge-nebelgebirge-celebrian (3650, 1246) | 4 | Der Herr der Ringe, Anhang A und B (Überfall belegt, Gedenkstein ergänzt) | buch |
| gebirge-nebelgebirge-treppenfall (3599, 1311) | 3 | Der Herr der Ringe, Buch II, Kapitel 4 | buch |
| gebirge-nebelgebirge-hulstenstein (3574, 1318) | 4 | Der Herr der Ringe, Buch II, Kapitel 4 | buch |
| gebirge-nebelgebirge-azanulbizar (3716, 1307) | 3 | Der Herr der Ringe, Anhang A III (Scheiterhaufen belegt, Hügel ergänzt) | buch |
| gebirge-nebelgebirge-silberlaufquelle (3745, 1338) | 4 | Der Herr der Ringe, Buch II, Kapitel 6 | buch |
| gebirge-nebelgebirge-nimrodel (3689, 1336) | 3 | Der Herr der Ringe, Buch II, Kapitel 6 | buch |
| gebirge-nebelgebirge-rhudaurturm (3656, 990) | 2 | Der Herr der Ringe, Buch I, Kapitel 12 | buch |
| gebirge-nebelgebirge-trollloch (3640, 937) | 3 | Der Herr der Ringe, Buch I, Kapitel 12 (Trolle in den Ettenöden belegt, Höhle ergänzt) | buch |
| gebirge-nebelgebirge-bergsee (3730, 960) | 2 | Frei ergänzt: Karsee im Hochgebirge | frei |
| gebirge-nebelgebirge-bruinenfall (3747, 1036) | 3 | Der Herr der Ringe, Buch II, Kapitel 1 | buch |
| gebirge-nebelgebirge-steinboecke (3748, 1152) | 3 | Frei ergänzt: Tier des Hochgebirges | frei |
| gebirge-nebelgebirge-felsnadeln (3817, 1121) | 2 | Frei ergänzt: Verwitterungsform im Hochgebirge | frei |
| gebirge-nebelgebirge-isenquelle (3546, 1515) | 3 | Der Herr der Ringe, Buch III, Kapitel 8 | buch |
| gebirge-nebelgebirge-weisse-hand (3516, 1568) | 3 | Der Herr der Ringe, Buch III, Kapitel 8 | buch |
| gebirge-nebelgebirge-schmuggler (3488, 1497) | 3 | Nachrichten aus Mittelerde, Die Jagd nach dem Ring | buch |
| gebirge-nebelgebirge-sommeralm (3826, 1213), neu in Runde 2 | 3 | Frei ergänzt: Hütte im oberen Tal eines Anduin-Zuflusses | frei |
| gebirge-nebelgebirge-blockhalde (Streu) | 3 | Natur des Hochgebirges: Steinschlag unter den Graten | ohne Info-Karte |
| gebirge-nebelgebirge-wetterfichte (Streu) | 3 | Natur des Hochgebirges: windschiefe Fichten an der Baumgrenze | ohne Info-Karte |
| gebirge-nebelgebirge-firnspalten (Streu) | 4 | Natur des Hochgebirges: Spalten im Dauerschnee | ohne Info-Karte |
| gebirge-nebelgebirge-talwiese (Streu), neu in Runde 2 | 2 | Natur des Hochgebirges: feuchter Talgrund | ohne Info-Karte |
| gebirge-nebelgebirge-kiesbank (Streu), neu in Runde 2 | 4 | Natur des Hochgebirges: Geschiebe am Bergbach | ohne Info-Karte |
| gebirge-nebelgebirge-auwald (Streu), neu in Runde 2 | 3 | Natur des Hochgebirges: Erlen am Bach | ohne Info-Karte |
| gebirge-nebelgebirge-knochen (Streu) | 5 | Natur des Hochgebirges: Reste bei der Bilwiss-Stadt und auf dem Schlachtfeld im Schattenbachtal | ohne Info-Karte |
| gebirge-nebelgebirge-steinmann (Streu) | 5 | Natur des Hochgebirges: Wegzeichen am Hohen Pass und am Rothornpass | ohne Info-Karte |
| gebirge-nebelgebirge-dohlen (Streu) | 5 | Natur des Hochgebirges: Bergdohlen an den Graten | ohne Info-Karte |
| gebirge-nebelgebirge-polster (Streu) | 6 | Natur des Hochgebirges: Polsterpflanzen auf Matten | ohne Info-Karte |

Die Quellen sind aus dem Gedächtnis angegeben und nicht am Buch nachgeschlagen.

## 6. Selbstkritik und Verbesserung (Runde 1)

Im Lauf der Arbeit geändert:

- Schnee verringert, weil der Norden zu weiß war. Stumpfe Enden der Westgrate laufen jetzt aus.
- Die ersten Felsrippen der Motive wirkten steif und standen auf einem Sockel. Sie haben jetzt schräge Flanken, dünnere Linien und einen weichen Fuß.
- Wachloch, Hinterpforte und Isenquelle waren rotbraun wie in Mordor, jetzt sind sie grau.
- Nimrodel lag unter den Hallen von Moria, der Stufenfall neben dem Sirannon, der Zwergenhügel erst unter einer Beschriftung und dann auf dem Weg. Alle drei sind versetzt.

Noch nicht gut:

- Ab etwa 10× wirkt der Fels fleckig und weich, die Schatten sind fast schwarz. Bei 18× reicht die Auflösung des Geländes nicht für scharfe Felswände.
- Bei 18× zeigen sich auf einigen Kämmen dünne, helle Linien, vor allem am Methedras.
- Motive mit eigener Felswand (Wachloch, Schattenbachtreppe, Isenquelle) heben sich noch als Zeichnung vom Gelände ab.
- Der Zwergenhügel und der Stein für Celebrían sind im Schneetreiben um Moria schwer zu sehen.
- Östlich von Bruchtal (etwa 3700, 1062) liegt ein runder, oranger Talfleck.

## 7. Geprüft und nicht geprüft (Runde 1)

Geprüft:

- Karte im Browser bei 1,7×, 5×, 10× und 18× in Papier, Farbe und Nacht. Dabei wurde nicht jeder Ausschnitt in jeder Kombination angesehen: 1,7× zeigt immer das ganze Gebirge, die näheren Stufen je Stil einzelne Abschnitte.
- Nachtlager am Caradhras am Tag 111, auch mit ausgeblendeten Hallen von Moria.
- Schaukasten: 0 Fehler, 0 Hinweise, Sichtbarkeit auf der Karte geprüft.
- `tools/pakete.py pruefen gebirge-nebelgebirge`: keine Probleme.
- `tools/pruefen.py`: 6 von 6 bestanden. Das prüft vor allem die Pygame-Version und die gemeinsamen Kartendaten, nicht das Bild der Web-Karte.
- Browser-Konsole: nur `AbortError` beim schnellen Springen zwischen Ausschnitten, keine Fehler der Karte.

Nicht geprüft:

- Bildrate der Web-Karte, `tests/leistung.py`, andere Browser, Handy
- Abspielen des Films durch das Gebirge und die Kamerafahrten
- Info-Karten der neuen Orte per Klick und die englischen Texte auf der Karte
- jedes einzelne Motiv in allen drei Stilen auf der Karte. Im Schaukasten sind alle in drei Stilen gezeichnet.

## 8. Wünsche an das Gemeinsame (Runde 1)

Punkt 4 ist durch die neuen Gipfel überholt, aktuelle Koordinaten in Abschnitt 9.

1. **Schatten im Gelände** (3790, 1050 und 3530, 1510, ab 10×): Die Schattenseite wird fast schwarz und verliert jede Zeichnung. Vorschlag für `relief_layer.js`: Schatten ab 8× aufhellen und mit feinerer Felsstruktur füllen.
2. **Helle Linien auf Kämmen** (3565, 1480, 18×): Vorschlag für `relief_shape.js`: die Kammlinie von `grat` leicht abrunden oder verrauschen.
3. **Hallen von Moria** (3690, 1270, ab etwa 8×): Die braunen Flächen decken Caradhras, Celebdil und Fanuidhol weitgehend zu. Vorschlag: nur zeigen, solange die Gefährten in Moria sind, oder deutlich durchsichtiger.
4. **Beschriftungen:** „Caradhras“ (etwa 3658, 1215) sitzt nordwestlich des Gipfels, besser bei 3680, 1236. „Celebdil“ (3704, 1341) und „Fanuidhol“ (3751, 1258) fehlen, sie gehören in die gemeinsamen Ortsdaten.
5. **Talfleck bei Bruchtal** (3700, 1062, ab 5×): kommt aus der Farbe der Region. Vorschlag: die Grenze der Region an den Bergfuß legen.
6. **Isengart** (3530, 1545, ab 5×): Die zwei kleinen gezeichneten Berge neben dem Ring stehen jetzt doppelt vor echtem Gelände. Vorschlag: in `web/js/areas/` entfernen.

## 9. Runde 2

### Befundliste

| Ort (x, y) | Zoom | Was | Lösung |
|---|---|---|---|
| ganzes Gebirge | 1,7× | viele gleich lange, parallele Rippen, kein klarer Verlauf | Gelände neu: ein Hauptkamm, darin eigene Berge, Seitenkämme laufen schmaler und niedriger aus und gabeln sich am Ende |
| Moria (3700, 1270) | 4× bis 8× | die drei Berge waren nicht zu unterscheiden | Caradhras rot, hoch und steil, Celebdil als schmales, helles Horn, Fanuidhol als breite, dunkle Kuppe. Die Grate daneben sind niedriger |
| Methedras (3551, 1497) | 4× bis 8× | ging im Kamm unter | eigener Schneegipfel am Südende, dahinter Nan Curunír |
| Hoher Pass (3790, 1056) | 8× | Kerbe im Kamm kaum zu sehen | Kerbe zwischen zwei Wächtern (3789, 1022 und 3780, 1096), die Straße läuft im Talgrund |
| Rothornpass (3657, 1265) | 8× | Kerbe kaum zu sehen | Kerbe westlich unter dem Caradhras |
| Bruchtal (3660, 1060) | 8× | offenes Feld, Talboden orange | Tal zwischen zwei bewaldeten Rücken, Talwiesen und Auwald im Grund |
| Westtäler: Bruinen, Glanduin, Sirannon | 4× bis 8× | Bäche endeten vor dem Hang | Die Täler reichen bis unter den Hauptkamm |
| Osttäler: Silberlauf, Schwertel, Limklar | 4× bis 8× | flache Rinnen | Seitenkämme fassen jedes Tal ein |
| Ettenöden (3660, 930) | 4× | Rücken wie Balken | durch Rinnen geteilt |
| Wasserfälle 3712/1140 und 3735/1165 | 15× | hingen frei im Hang | entfernt (`rinnsal`) |
| Felsnadeln (vorher 3790/1170, jetzt 3817, 1121) | 16× | wirkten aufgesetzt, kreideweiß | auf den Grat versetzt, grauer Fels, Fuß löst sich im Hang auf |
| alle Motive mit eigener Felswand | 12× bis 18× | brachten einen eigenen kleinen Berg mit | neuer Baustein `wall`: eine Felsstufe in der Farbe des Hangs ohne geschlossene Fläche |

### Gipfel

Ein Gipfel erscheint auf der Karte um seine Höhe nach oben versetzt.

| Berg | Fußpunkt in `TERRAIN` | sichtbarer Gipfel (etwa) | Höhe |
|---|---|---|---|
| Caradhras | 3682, 1255 | 3682, 1226 | 29 |
| Celebdil | 3667, 1323 | 3667, 1298 | 25 |
| Fanuidhol | 3750, 1262 | 3750, 1241 | 21 |
| Methedras | 3551, 1497 | 3551, 1476 | 21 |

### Die fünf schwächsten Stellen nach dem ersten Durchgang

1. Gletscher (3753, 919): sah aus wie ein weißes Geweih. Jetzt eine matte, breite Zunge, von weitem eher unauffällig.
2. Adlerhorst (3846, 986): heller Klotz auf grünem Hang. Jetzt nur noch eine Platte auf dem Grat.
3. Orkpforte (3832, 1014): beiger Kasten hinter der Tür. Entfernt.
4. Felsnadeln (3817, 1121): kreideweiß. Jetzt grauer Fels.
5. Talboden bei Bruchtal (3690, 1060): orange. Jetzt überwiegend grün, einzelne orange Stellen bleiben.

Danach noch: Isenquelle (3546, 1515), vorher drei gleiche Strahlen wie ein Dreizack, jetzt ein gezackter Bach. Sechs kurze Rücken schließen Quelltäler in Dunland, über Fangorn und im Osten.

### Talschlüsse

`export_gebirge.py quellen` meldet noch fünf Anfänge ohne Talschluss:

- 3817/825 und 3865/945: liegen in der Ebene oder flach am Fuß des Bergs.
- 3654/1060: liegt an der Zeichnung von Bruchtal, dort ist kein Platz für einen Hang.
- 3512/1483: nordöstlich fehlt knapp Höhe (0,8 statt 1).
- 3461/1543: liegt an der Straße nach Isengart.

Aus dem Auftrag behoben: 3873/864, 3594/896, 3717/1056, 3851/1126, die Bäche in Dunland (3469/1426 bis 3469/1585) und 3663/1510.

### Noch nicht gut

- Der Caradhras steht frei, aber der verschneite Kamm nordöstlich (3715, 1230) ist fast gleich hell. Bei 1,7× sind Caradhras und Fanuidhol nur an der Farbe zu erkennen.
- Ab etwa 8× verdecken die Hallen von Moria die drei Berge weitgehend.
- Beim Celebdil liegt die Beschriftung „Moria-Osttor“ nahe am Gipfel.
- Die Schatten bleiben ab 12× sehr dunkel.
- Bruchtal liegt jetzt im Tal, die Zeichnung selbst steht aber weiter breit davor und wirkt nicht versteckt.

### Geprüft und nicht geprüft

- `pakete.py pruefen gebirge-nebelgebirge`: 0 Probleme.
- Schaukasten: Fehler 0, Hinweise 0, Sichtbarkeit auf der Karte geprüft.
- Ganze Karte mit `export_gebirge.py` gerechnet, sie lädt danach. Rund 85 320 Objekte (Ausgang rund 85 300).
- `pruefen.py`: 5 von 6 bestanden. Durchgefallen ist die Leistungsmessung der Pygame-Version (Schieben im Mittel 9,64 ms, Ziel unter 9,0), gemessen bei paralleler Last durch andere Sitzungen. An der Pygame-Version wurde nichts geändert, ohne Last nicht wiederholt. Der Lauf war vor den letzten sechs Rücken im Gelände.
- Angesehen in Farbe von 1,7- bis 22-fach, in Papier und Nacht bei 1,7-, 4-, 8- und 16-fach. Bei 8- und 16-fach jeweils ausgewählte Stellen, nicht das ganze Gebiet in jedem Stil.
- Vorlage lotrproject.com („3D“) kurz verglichen: Verlauf und Knick bei Moria stimmen, dort ist das Band schmaler und geschlossener.

Nicht geprüft: Satellitenbilder in Runde 2 nicht angesehen, Bildrate der Web-Karte nicht gemessen, kein echtes Handy, Film und Kamerafahrten durch das neue Gelände nicht abgespielt.

### Wünsche an das Gemeinsame

1. **Beschriftungen:** „Celebdil“ (3667, 1298) und „Fanuidhol“ (3750, 1241) fehlen. „Caradhras“ sitzt links vom Gipfel, besser an 3682, 1226. „Methedras (Letzter Berg)“ sitzt links vom Gipfel, besser an 3551, 1476.
2. **Hallen von Moria** (3690, 1270, ab etwa 8×): nur zeigen, solange die Gefährten in Moria sind, oder deutlich durchsichtiger.
3. **Höhlen des Goblinkönigs** (3806, 1003, ab 8×): Die Zeichnung aus `web/js/areas/` bringt ihren eigenen Fels mit und wirkt aufgeklebt. Vorschlag: nur die Öffnung zeichnen, Fels aus `p.stone`.
4. **Bruchtal** (3654, 1055, ab 8×): Die beiden Felspfeiler der Zeichnung stehen vor dem echten Tal. Vorschlag: Pfeiler weglassen.
5. **Moria-Westtor und Moria-Osttor** (ab 6×): runde Felskuppen vor echtem Hang. Vorschlag wie bei Punkt 3.
6. **Schatten im Gelände** (3806, 1040, ab 12×): Schattenseite im `relief_layer.js` etwas aufhellen.
7. **Nachbar Angmar und Gundabad:** Die langen, parallelen Rücken bei 3450 bis 3545, 780 bis 930 (1,7×) liegen in dessen Ordner.

## 10. Runde 3: Drehbare Karte

Auftrag: `bereiche/A-261228-Durchsicht Runde 3.md`. Gebaut von Claude Opus 5.6 (Claude Code). Am Gelände wurde nichts geändert, `gebirge.bin` muss nicht neu gerechnet werden.

### Funde aus der Durchsicht

| Ort (x, y) | Fund | Ergebnis |
|---|---|---|
| Hochpass, Wasserfall (3747, 1036) | bestätigt: von Osten, Westen und Süden stand eine blaue Säule frei im Tal, die Felsstufen lagen einzeln daneben | behoben. Wand und Fall gehören jetzt an den Südhang, von der Seite sieht man nur Gumpe und Fichten |
| Hochpass, Weg und Pass (3750, 1070) | kein Fehler | Pass und Weg sind aus allen vier Richtungen zu lesen, nichts geändert |
| Moria-Westtor (3626, 1304) | bestätigt: Der Teich hängt beim Blick nach Osten und Westen als blauer Fleck am Hang, das Tor fehlt | **nicht behoben**, Ursache im gemeinsamen Code, siehe unten |

### Selbst gefunden und behoben

| Motiv | Fehler beim Drehen | Lösung |
|---|---|---|
| Schattenbachtreppe, Nimrodel, Isenquelle, Sirannon-Fall | mehrere Wände übereinander zerfielen in einzelne Felsscheiben am Boden | neuer Baustein `face`: Bild an einer Wand nach Süden, von der Seite und von hinten nicht zu sehen |
| Orkpforte, Orkwache, Gletscher | drehten sich mit dem Betrachter mit, der Gletscher stand von hinten in der Luft | ebenfalls `face` |
| Lager am Rothornpass, Hulstenstein | kippten von der Seite als schräge Scheibe hoch | Schnee und Pflaster liegen, Gestalten, Baum und Stein stehen einzeln |
| Spiegelsee, Bergsee | von Osten und Westen ein schmaler, senkrechter Schlitz | aus jeder Richtung gleich verkürzt, dazu `flat` am Eintrag entfernt |
| Adlerhorst | kreisende Adler lagen neben dem Horst am Boden | Horst und Adler sind ein Bild |
| Sommeralm, Silberlaufquelle | Hütte hing an der Wiese, Rauch und Halme lagen daneben | getrennte Teile |
| Gestalten, Ponys, Steinböcke | Schatten lagen lose im Gelände | Schatten bleibt an der Figur |
| Talwiese bei 3712, 1197 | gelbgrüner Fleck in einem verschneiten Kar | Streufläche ins Tal zurückgezogen (3650, 1204) |

### Ursachen im gemeinsamen Code, nicht geändert

1. **Moria-Westtor:** `web/js/areas/rhovanion/places.js:96`, `pond(p, 0, 6, 15, 2.7)`. Der Teich ist 30 Einheiten breit und liegt mit der Standard-Stauchung im Bild. Gedreht wird daraus ein hoher, blauer Fleck, der weiter nach oben reicht als der Talboden. Vorschlag: Teich schmaler (etwa 8 statt 15) und dafür tiefer. Dass das Tor fehlt, kommt aus `web/js/hires_space.js:281`: Tore im Fels sind nur von vorn zu sehen. Das Tor schaut hier nach Süden, das Ausblenden ist also richtig. Soll es auch aus Westen zu sehen sein, müsste die Zeichnung nach Westen schauen.
2. **Steinriesen** (3862, 1046): `web/js/areas/rhovanion/nah_fehler.js:107`. Aus Osten, Süden und Westen werden die Riesen zu braunen Felshüten, Arme und Blitz fallen auseinander. Vorschlag: jeden Riesen in `p.card`.
3. **`tools/pakete.py:54`** vergleicht mit dem Stand von Runde 2 und meldet deshalb 186 fremde Dateien. Runde 3 fehlt als Ausgangsstand.

### Geprüft und nicht geprüft

- Alle 24 Entdeckungen im Prüfbogen aus vier Richtungen, vor den Änderungen und die geänderten danach. Fehler im Prüfbogen: 0.
- Karte in Farbe aus vier Richtungen: ganzes Gebiet bei 3× und 8×, bei 14× bis 16× sechs Ausschnitte vom Quellgebiet im Norden bis Isengart. Der Streifen um 3620, 1400 (Dunland-Seite) nur bis 8×.
- Papier und Nacht: je vier Ansichten bei 8× und 16×, nicht das ganze Gebiet.
- `tests/karte_fest.py`: 0 Fehler. Schaukasten: 0 Fehler, 0 Hinweise. Sichtbarkeit auf der Karte geprüft.
- `tools/pruefen.py`: 5 von 6 bestanden. Durchgefallen ist die Zeitmessung der Pygame-Version (Schieben im Mittel 24,9 ms, Ziel unter 9,0), gemessen bei einer Systemlast um 80 durch andere Sitzungen. An der Pygame-Version wurde nichts geändert.
- Konsole: nur `AbortError` aus schnellen Sprüngen, wie schon in Runde 2.

Nicht geprüft: Zwischenwinkel außer 45° und 60° an zwei Stellen, Leistung ohne Last, Streu-Elemente im Prüfbogen, Film und Kamerafahrten.

### Noch nicht gut

- Von Süden sind die Felswände um die Wasserfälle bei 16× als graue, durchscheinende Flächen zu erkennen.
- Von Osten und Westen fehlen die Fälle ganz. Nur die Stufen im Bach, die das Gelände selbst zeichnet, sind dort zu sehen.
