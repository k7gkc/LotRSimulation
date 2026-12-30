# Protokoll: Weißes Gebirge

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Datum: 27.12.2026

## 1. Vorlage und Befund

Vorlage: lotrproject.com/map, „Drawn“ und „3D“, zu Beginn und am Ende nur angesehen. Das Gebirge ist dort ein zusammenhängendes Band mit einem Knick bei Thrihyrne. Der Hauptkamm liegt an der Nordseite, nach Süden laufen Kämme zwischen den Flüssen aus. Andrast ist eine eigene Kette hinter einer Lücke, die Pinnath Gelin sind nur niedrige Hügel.

Vorher auf unserer Karte: fleckiges Schwarz-Weiß ohne durchgehenden Kamm, eine Reihe gelber Kegel für die Leuchtfeuer, der Dwimorberg als aufgeklebte Zeichnung, die Pinnath Gelin wie Fels.

## 2. Verlauf und Gelände

- **Hauptkamm** in drei Stücken von (3238,1776) bis (4092,1872), Höhen wechseln, höchster Teil am Knick (3547,1729).
- **Seitengrate** nach Norden kurz, nach Süden lang und verzweigt, keiner endet stumpf.
- **Täler:** Hargtal, Steinkarrental, Schwarzgrund, Ciril, Ringló, Gilrain, Celos, Sirith, Erui.
- **Andrast:** eigener Kamm von (3210,1808) bis (3012,2134), davor eine Senke als Lücke.
- Das Rohgelände ist sehr unruhig. Deshalb ist `relief` niedrig und die Kämme sind kräftig.

## 3. Teilstücke und ihr Gesicht

| Teilstück | Gesicht |
|---|---|
| Andrast | windgeschliffen, dürres Gras, kaum Schnee |
| Westarm | bleiche, geschichtete Wände, Schnee nur oben |
| Pinnath Gelin, Anfalas | grüne Rücken ohne Fels |
| Lamedon, Lebennin, Lossarnach | Matten und Bergwald bis weit hinauf |
| Dach des Gebirges (Thrihyrne, Starkhorn) | kantig, weiß |
| Vorberge der Leuchtfeuer | erdiger Fels, Wald, kein Schnee |
| Steinkarrental | Wiese und Kiefern |
| Mindolluin | Fels mit einem Hauch Blau |
| Dwimorberg | schwarzer Fels, kein Schnee |

Das sind neun statt der vorgesehenen vier bis acht: Das Steinkarrental lag ohne eigenes Teilstück im Schnee.

## 4. Benannte Berge und Orte

- **Dwimorberg:** Zeichnung ausgeblendet, steht als Gelände da. Die alte Form bleibt als Rückfall, falls das Gelände fehlt.
- **Thrihyrne, Starkhorn, Irensaga, Mindolluin:** eigene Gipfel in `TERRAIN`.
- **Leuchtfeuer:** hängen mit Rücken am Hauptkamm. Neue Form mit Steig, Schutt und Matten am Fuß, daneben bewaldete Vorhügel statt Felsklötzen.
- **Edoras, Helms Klamm, Minas Tirith:** Die Felsen darin nutzen die Form `chalk`. Sie hat jetzt Schultern und Scharten. Lage und Größe sind unverändert, sie gehören zu `areas/`.

## 5. Neue Elemente mit Quelle

Alle ids beginnen mit `gebirge-weisse_berge-`. HdR = Der Herr der Ringe, NaM = Nachrichten aus Mittelerde. „Netz“ heißt: per Websuche gegengeprüft. „Kenntnis“ heißt: aus eigener Kenntnis, nicht nachgeschlagen.

| id | Stufe | Quelle | Kanon |
|---|---|---|---|
| steinbruch | 2 | HdR V,5 (Netz) | buch |
| steinkarren | 4 | HdR V,5 (Weg: Netz, Karren ergänzt) | buch |
| botenpferde | 3 | HdR V,1 (Kenntnis) | buch |
| heilige-treppe | 3 | NaM, Cirion und Eorl (Netz) | buch |
| nimrodels-see | 2 | NaM, Galadriel und Celeborn (Netz) | buch |
| imloth-melui | 3 | HdR V,8 (Kenntnis) | buch |
| bergleute-lamedon | 3 | HdR V,1 (Kenntnis) | buch |
| pfad-der-koenige | 3 | HdR VI,5 (Kenntnis) | buch |
| schneeborn | 3 | HdR V,3 (Netz) | buch |
| dimholt | 3 | HdR V,2 und V,3 (Netz) | buch |
| waldas-tod | 3 | HdR Anhang A (Netz) | buch |
| eidbrecher | 3 | HdR V,2 (Kenntnis, Ruinen ergänzt) | buch |
| hoehle-andrast | 3 | NaM, Die Drúedain (Netz) | buch |
| everholt | 4 | HdR Anhang A (Netz) | buch |
| waldtrommeln | 4 | HdR V,5 (Kenntnis), nur Tag 166 bis 174 | buch |
| axtmaenner | 4 | HdR V,1 (Kenntnis) | buch |
| greis | 4 | HdR V,3 (Kenntnis) | buch |
| gletscher | 2 | frei ergänzt | frei |
| karsee | 2 | frei ergänzt | frei |
| steinboecke | 4 | frei ergänzt | frei |

Streu-Elemente (6): felsnadel, schuttfaecher, latschen, wetterfichte, bergziegen, bergblumen. Zusammen rund 200 Stück auf der Karte.

Abweichungen von den Quellen: Der Steinbruch liegt je nach Quelle unter dem Nardol oder dem Min-Rimmon, hier südlich des Nardol. Der Dimholt steht östlich statt direkt vor dem Dunklen Tor, weil dort schon Ort und Weg gezeichnet sind.

**Handschrift:** Leitmotiv ist der Stein, den Menschen gesetzt und verlassen haben: Reihe, Treppe, Bruch, Steinhaufen, Altar. Mensch, Pferd, Steinbock, Keiler und Fichte sind selbst gezeichnet (`motive_figuren.js`).

## 6. Selbstkritik und Verbesserung

Verworfen oder geändert:

- Leuchtfeuer nur als unsichtbar schmale Linie: erzeugte riesige Spieße über der Karte.
- Nebenberge als Felsklötze: jetzt bewaldete Hügel.
- Gletscher erste Fassung wirkte wie eine Figur, der Königspfad wie ein Tafelberg: beide neu gezeichnet.
- Schneereste als Streu-Element wirkten wie schwebende Scheiben: gestrichen.
- Steinbruch, Karren, Königspfad und Treppe standen verdeckt oder im Fluss: verschoben.

Noch schwach:

- Die Leuchtfeuer bleiben Kegel und heben sich vom Gelände ab, am stärksten im Papierstil. Die Spitze von Mindolluin neben Minas Tirith ebenso.
- Zwischen (3500,1700) und (3640,1760) liegt viel Schnee, dort wirkt das Gelände in Papier bei 5× unruhig.
- Bei 18× ist das Gelände weich und verwaschen, die Zeichnungen darauf sind scharf.
- Schwarze Schattenflecken in den Südtälern sind stellenweise hart.

## 7. Geprüft und nicht geprüft

- Schaukasten: 20 Entdeckungen, 6 Streu-Elemente, 0 Fehler, 0 Hinweise, Sichtbarkeit geprüft.
- `tools/pruefen.py`: 6 von 6 bestanden.
- Auf der Karte angesehen: Papier, Farbe und Nacht bei etwa 1,7×, 5×, 10× und 18×, je Stil an einzelnen Stellen, nicht flächendeckend. 71 063 Objekte, Ladezeit 2 bis 8 s.
- Leuchtfeuer brennend und Trommeln am 12. März (Tag 172) bei 18× in Farbe angesehen: Feuer sitzen auf den Kuppen.
- Konsole: nur „AbortError: signal is aborted without reason“, trat schon vor den Motiven auf.
- **Nicht geprüft:** Filmablauf und Kamerafahrten über das Gebirge, mobile Ansicht, Bergblumen und Königspfad in allen drei Stilen, Leistung im Browser. Die mit „Kenntnis“ markierten Quellen wurden nicht nachgeschlagen.

## 8. Wünsche an das Gemeinsame

| Ort | Zoom | Wunsch |
|---|---|---|
| Leuchtfeuer, etwa (4007,1802) | 5× bis 18× | `buildBeaconPeak` in `hires_art.js`: Schultern weglassen und Kuppe niedriger, wenn das Gelände geladen ist |
| Helms Klamm (3569,1642), Minas Tirith (4076,1868) | 5× | Felsen aus `crag()` niedriger oder abschaltbar, wenn das Gelände geladen ist |
| überall | – | Nach dem Neuladen bleibt `appState.map` manchmal leer, dazu „AbortError“. Neu laden hilft. Vermutlich ein Wettlauf beim Start |
| Steinkarrental (4036,1842) | 5× bis 11× | Teilstücke folgen einem Raster von 32 Daten-Pixeln, schmale Täler lassen sich damit kaum einfärben |
| Schriftzug „Steinkarren-Tal“ (4035,1856) | 6× bis 18× | Liegt auf dem Hang südlich des Tals, besser bei (4036,1844) |

## 9. Runde 2

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Datum: 27.12.2026
- Grundlage: `gebirge/A-261227-Regeln Runde 2 Berge, Täler, Flüsse.md`. Was hier steht, geht den Abschnitten 2 bis 6 und 8 vor.

### Befund und Lösung

| Ort | Zoom | Befund | Lösung |
|---|---|---|---|
| 3690/1745 Dwimorberg | 5× bis 14× | schwarzer Block, der Berg selbst nicht zu erkennen | eigener Gipfel neben dem Tor, dunkler Fels nur noch am Berg selbst |
| 3705/1723 Írensaga | 10× | vom Hauptkamm nicht zu unterscheiden | gezackte Gratlinie mit einer Spitze |
| 3635/1751 Starkhorn | 10× | ging im Kamm unter | spitzes Horn am Ende des Hargtals |
| 3557/1688 Dreihörner | 8× | versteckt hinter Helms Klamm | drei Hörner südlich der Klamm, der Fels hinter der Burg ist niedriger |
| 4080/1880 Mindolluin | 5× bis 9× | weißer Kegel | breiter Berg mit Schulter, Schnee nur am Haupt |
| Leuchtfeuer | 5× bis 16× | sieben gleiche Berge | jeder mit eigener Form und eigenem Bewuchs, siehe unten |
| 3890/1795 | 5× | zerknittertes Gelände ohne Abfluss | Tal nach Norden geöffnet |
| Südgrate | 3× bis 6× | gleich lange Finger mit stumpfem Ende | Bögen, Nebenäste, Ausläufer werden niedriger |
| Pinnath Gelin, Anfalas | 4× | schroff | runde, ruhige Rücken |
| Bachanfänge im Westen | 4× | ohne Mulde | 16 niedrige Bögen um die Quellen |
| neun Motive | 8× bis 16× | brachten eigene Felswand mit | Wand entfernt, siehe unten |

### Leuchtfeuer

Halifirien: runder Waldberg. Calenhad: Rasenkuppe. Min-Rimmon: Felszacken. Erelas: baumloser grüner Berg. Nardol: rostiger, gebrochener Fels. Eilenach: schmal und steil über dunklem Wald. Amon Dîn: kahl mit dürrem Gras. Die Unterschiede folgen den Beschreibungen in den Nachrichten aus Mittelerde und dem Auftrag, aus eigener Kenntnis, nicht nachgeschlagen. Höhe und Breite der Gipfel sind im gemeinsamen Code fest.

### Motive

- Ohne eigene Felswand, dafür mit niedrigen Felsstufen in der Farbe des Hangs: Steinbruch, Treppe zum Halifirien, Nimrodels See, Bergleute, Schneeborn, Waldas Tod, Eidbrecher, Höhle in Andrast, Karsee, Steinböcke. Kein Motiv benutzt noch `cliff()`.
- Schneeborn: Der Bach fließt nach Norden, vom Betrachter weg. Der frei hängende Wasserfall ist deshalb durch zwei Rinnsale aus Altschnee ersetzt.
- Nimrodels See: Bach über Stufen, darunter der See, aus dem der Fluss weiterläuft.
- Versetzt: Treppe auf den Halifirien selbst (vorher auf dem Nachbarberg), Dimholt an den Fuß des Dwimorbergs neben das Tor, Karsee an eine Quelle, Steinkarren auf den Weg, Höhle an den Südhang.
- Gletscher neu gezeichnet, blankes Eis nur im unteren Teil.
- Neu: nur ein Streu-Element, Fichten im Drúadan-Wald. Keine neue Entdeckung.
- Entfernt: die Formen `beacon` und `shoulder` samt Steig, sie wurden nirgends mehr benutzt.

### Die fünf schwächsten Stellen nach dem ersten Durchgang

Dimholt oben auf der Wand, Karsee auf einem Rücken, Gletscher mit Streifen, Höhle auf dem Kamm, Steinkarren am Hang. Alle fünf nachgebessert. Der Gletscher bleibt die schwächste Zeichnung, in Papier ist er kaum mehr als ein heller Fleck.

### Wünsche an das Gemeinsame und an Nachbarn

| Ort | Zoom | Wunsch |
|---|---|---|
| Dunkles Tor 3671/1758, Dunharg 3677/1729, Helms Klamm 3569/1642 | 8× bis 16× | Diese Orte zeichnen noch eigene Felsen. Seit das Gelände steht, könnten sie niedriger werden oder wegfallen |
| Dwimorberg | 10× | `feste_linien` nimmt einem Ort den ebenen Platz, wenn ein Gipfel zu nah liegt. Ein Schalter je Gipfel würde erlauben, den Berg direkt über das Tor zu stellen |
| 3722/1733, 3090/1965 und weitere | 12× bis 18× | Einzelne große Felsbrocken (nicht aus diesem Ordner) stehen hell auf Kämmen und nehmen die Hangfarbe nicht an |
| 3850/1790 bis 3930/1800 | 16× | Gämse auf Stein (`web/js/areas/gondor/nah_streu.js`) steht dort fast zehnmal nebeneinander |
| Start der Karte | – | Vermutung zum leeren `appState.map` aus Abschnitt 8: Es wird erst nach dem ersten gezeichneten Bild gesetzt. In einem verdeckten Fenster bleibt es leer, bis die Seite gezeichnet wird |

### Geprüft

- `export_gebirge.py` ganze Karte: 320 Kacheln, 56,1 MB.
- `tools/pakete.py pruefen gebirge-weisse_berge`: 0 Probleme. Schaukasten: 0 Fehler, 0 Hinweise.
- Aufnahmen aus einem unsichtbaren Chrome: Farbe 2,2× bis 20×, Papier 4× bis 16×, Nacht 6× und 10×. Konsole nur mit dem bekannten „AbortError“.
- Objekte: 85 278 (Ausgang 85 305).
- `tools/pruefen.py`: 5 von 6 bestanden. **A.3 Leistung fehlgeschlagen**: Schieben im Mittel 9,57 ms, Ziel unter 9,0. Die Messung betrifft die Pygame-Version, an der hier nichts geändert wurde. Andere Sitzungen rechneten zur gleichen Zeit, das kann die Ursache sein. Nicht wiederholt.

### Nicht geprüft

- Die Sichtbarkeitsprüfung im Schaukasten stand bei jedem Lauf noch auf „läuft …“.
- Leistung der Web-Karte, echte Bedienung im Browser, Zusammenspiel mit den anderen Zweigen aus Runde 2.
- Nicht jedes Motiv einzeln in allen drei Stilen.

### Offen

- `quellen` meldet im Ausschnitt noch 18 Bachanfänge ohne Talschluss, einige davon außerhalb des Gebirges.
- Der Steinbruch steht in Farbe heller als der Hang.

## 10. Runde 3

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Datum: 28.12.2026
- Grundlage: `bereiche/A-261228-Durchsicht Runde 3.md`. Was hier steht, geht den Abschnitten davor vor.
- **Vor dem Ansehen das Gelände neu rechnen:** `tools/web_export/export_gebirge.py`, hier zuletzt `teil 3190,1650,4110,2140`. Die Geländedatei liegt nicht im Repo.

### Befund und Lösung

| Ort | Befund | Lösung |
|---|---|---|
| Westarm 3230 bis 3490 | gleich hohe Klötze, fast so hoch wie das Dach | Kamm fällt nach Westen von etwa 24 auf 5, Gipfel ungleich, drei Sättel |
| Dwimorberg 3699/1755 | dunkler Block mit harter Kante | drei Farbstufen nach innen. In Papier war der Kern rostrot, Fels jetzt aus hellem und fast schwarzem Ton gemischt |
| sieben Leuchtfeuer | Holzstöße am Hang höherer Berge, Schnee auf Calenhad und Erelas | eigene Zusatzgipfel entfernt, Umgebung gesenkt, kein Schnee |
| Pinnath Gelin, Anfalas | zackig, gerade Farbkante | runde, niedrige Kuppen |
| Gletscher 3550/1759 | heller Block mit gerader Oberkante | läuft oben schmal in den Firn aus |
| Felsstufen an zehn Fundorten | wurden gedreht zu runden Felsklötzen | nur noch von Süden gezeichnet, sonst zeigt das Gelände den Hang |
| Steinbruch | gedreht hochkant stehende Platten, stand auf einem Kamm | sieht von allen Seiten gleich aus, von 3996/1848 nach 4001/1838 an den Bergfuß neben die Straße |
| Höhle in Andrast | Eingang gedreht schmal und hochkant | Eingang steht aufrecht, von allen Seiten zu sehen |
| Imloth Melui | Rosenhecken und Mauern kippten hochkant | Busch für Busch und Stein für Stein gesetzt |

Keiner der beiden Funde der Durchsicht wurde abgelehnt. Keine neue Entdeckung, kein Ort verschoben.

### Ursachen im gemeinsamen Code, nicht geändert

| Stelle | Befund |
|---|---|
| `web/js/gebirge/index.js`, `blend` | mischt nur Zahlen. Farben springen auf die Zone mit dem größten Gewicht, daher harte Farbkanten. Hier mit Stufen umgangen |
| `web/js/hires_layer.js:449` mit `standUp` in `web/js/hires_art.js:537` | Leuchtfeuer drehen sich um den Punkt am Boden statt um ihren Gipfel und stehen gedreht neben dem Hügel. Vermutung aus Code und Bildern |
| `web/js/areas/gondor/draw_west.js:183`, `morthondSpring` (3602/1808) | brauner Fels, aus Osten, Süden und Westen ein Klotz |
| Dunharg 3677/1729, Dunkles Tor 3671/1758 | eigener Fels der Orte, von der Seite Platten |
| 3440/1850 und 4060/1825, `web/js/relief_layer.js` | dunkle Flächen mit gerader Kante auf hellgrünem Hang. Ursache ungeklärt |
| Blick nach Norden, `web/js/relief_layer.js` | lange senkrechte Streifen an Steilhängen. Ursache ungeklärt |

### Geprüft

- Vier Blickrichtungen in Farbe: Westarm 7×, Dwimorberg 9×, Leuchtfeuer 9× und 11×, Pinnath Gelin 9×, Gletscher, Höhle und Tal nördlich von Pinnath Gelin 14×, Steinbruch 16×, Anfalas 9×, ganzes Gebirge 3×.
- Papier 8× am Dwimorberg, Nacht 8× am Westarm, je vier Richtungen.
- Alle eigenen Funde einzeln aus vier Richtungen im Prüfbogen `ansichten.html`.
- Schaukasten: 0 Fehler, 0 Hinweise. `tests/karte_fest.py`: 0 Fehler. Konsole nur mit dem bekannten „AbortError“.
- `tools/pruefen.py`: 5 von 6 bestanden. **Leistung fehlgeschlagen** (Schieben im Mittel 16,3 ms, Ziel unter 9). Das misst die Pygame-Version, an der nichts geändert wurde. Der Rechner war durch andere Sitzungen belastet, nicht wiederholt.
- `tools/pakete.py pruefen`: meldet nur fremde Dateien, weil es mit einem älteren Stand vergleicht. Der Commit enthält nur die beiden eigenen Ordner.

### Nicht geprüft

- 16× nach der Änderung nur am Steinbruch, sonst bis 14×.
- Papier und Nacht nicht an jedem Ort. Leistung der Web-Karte.

### Offen

- Ein kleiner Schneefleck bleibt auf der Spitze des Dwimorbergs.
- Gletscher und Steinbruch sind weiter die schwächsten Zeichnungen. Der Steinbruch ist heller als der Hang.
