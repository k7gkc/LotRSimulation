# Protokoll Bereich 1: Eriador

Während der Arbeit führen. Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Gemini Helium (High) (Antigravity) | 2026-12-22 21:45 | 2026-12-23 13:51 | 100 % (Plan, 52 Entd., 10 Streu, Korrekturen, Ideenrunde, Stilrunde, Runde 4 + 6-Punkte-Nachbesserung abgeschlossen) |

## Plan

- **Leitidee für den Bereich:** Vom Behaglichen ins Verlassene und Ältere. Im Westen (Auenland, Bockland, Lindon) lebendiger, freundlicher Alltag, Gärten, Wege und Häfen. Nach Osten (Hügelgräberhöhen, Wetterberge, Trollhöhen, Eregion, Minhiriath) zunehmend leerer, verwitterter und unheimlicher, voller Spuren des gefallenen Nordkönigreichs Arnor, bis in die eisige Weite von Forochel und die Berge Angmars.
- **Vorgehen in Schritten:**
  1. Bestandsaufnahme auf der Karte (1× bis 10×) und im Schaukasten (`/bereich.html?area=eriador`) — erledigt.
  2. Probe mit 6 Entdeckungen (je Stufe mindestens eine: 1× Stufe 1, 2× Stufe 2, 2× Stufe 3, 1× Stufe 4; inkl. vorhandenem Alten Weidenmann) und 1 überarbeitetem Streu-Element (`eriador-wiesenblumen` mit 8 echten Varianten). Prüfen, verbessern, drei Bilder an den Nutzer, auf Freigabe warten.
  3. Paket A (Auenland, Bockland, Alter Wald, Hügelgräberhöhen) + Streu-Elemente `alter-wald-farne`, `hecken-und-gemuese`, `huegelgrab-menhire`.
  4. Paket B (Bree, Mückenwassermoore, Wetterberge, Trollhöhen, Bruchtal) + Streu-Elemente `mueckenwasser-binsen`, `trollhoehen-steine`.
  5. Paket C (Eregion, Dunland, Minhiriath, Lindon, Blaue Berge, Annúminas, Fornost, Angmar, Forochel) + Streu-Elemente `forochel-eisschollen`, `minhiriath-disteln`.
  6. Eigene Zeichnungen in `places.js` für 5 Orte mit Standard-Zeichnung (`Forlond`, `Harlond (Lindon)`, `Michel Delving`, `Bywater`, `Bucklebury`).
  7. Abschlussprüfung (`tools/bereiche.py pruefen eriador`, Schaukasten, Karte in Papier/Farbe/Nacht), Selbstbewertung und Bericht.
- **Geplante Zusatzinhalte:**
  - **6-teilige Spur („Flucht des Ringes durch Eriador“):** Bockenburger Fähre → Alter Weidenmann → Offenes Hügelgrab → Lager auf der Wetterspitze → Glorfindels Beryll an der Letzten Brücke → Flut an der Bruinen-Furt. Jeder Info-Text deutet auf die nächste Station.
  - **3 Geheimnisse (Stufe 4):** `eriador-glorfindels-beryll`, `eriador-gildors-feuerstelle`, `eriador-bullenrasslers-keule`.
  - **2 angereicherte Orte (`place`):** `Hobbiton` (Festbaum, Sandymans Mühlenrad, Bilbos Gartentor) und `Rivendell` (Ratsrund, Elbenlaternen, Elbenschmiede Andúrils).
- **Verteilung nach Stufen:** Stufe 1: 5 · Stufe 2: 10 · Stufe 3: 13 · Stufe 4: 12 (gesamt 40). `days`: 6 Einträge. `canon`: **`32 × buch, 8 × frei`** (Obergrenze 8 eingehalten).
- **Grenzkontrolle:** Isengart, Furten des Isen und Helms Klamm liegen laut `web/js/areas/list.js` bereits im Bereich Gondor/Rohan und werden nicht angerührt. Bruchtal (3648, 1055) liegt in Eriador.

| Geplante Entdeckung | Stufe | Quelle | gebaut? |
|---|---|---|---|
| `eriador-schwanenschiff-lhun` | 1 | buch: HdR, Buch VI, Kap. 9 | ja |
| `eriador-schiffswrack-forochel` | 1 | buch: HdR, Anhang A, I.iii | ja |
| `eriador-lossoth-lager` | 1 | buch: HdR, Anhang A, I.iii | ja |
| `eriador-bruinen-flut` (`days: [26, 29]`, `place: "Ford of Bruinen"`) | 1 | buch: HdR, Buch I, Kap. 12 | ja |
| `eriador-zwergenhallen-blaue-berge` | 1 | buch: HdR, Anhang A, III | ja |
| `eriador-alter-weidenmann` | 2 | buch: HdR, Buch I, Kap. 6 (Bestand) | ja |
| `eriador-bockenburger-faehre` | 2 | buch: HdR, Buch I, Kap. 5 | ja (3069, 1084) |
| `eriador-tom-bombadils-haus` | 2 | buch: HdR, Buch I, Kap. 7 | ja |
| `eriador-huenengrab-huegelgraeber` | 2 | buch: HdR, Buch I, Kap. 8 | ja |
| `eriador-schwarzer-reiter-hochweg` (`days: [1, 5]`) | 2 | buch/film: HdR, Buch I, Kap. 3 | ja |
| `eriador-gruener-drache` (`place: "Bywater"`) | 3 | buch: HdR, Buch I, Kap. 2 | ja |
| `eriador-bauernhof-maggot` | 3 | buch: HdR, Buch I, Kap. 4 | ja |
| `eriador-hoher-hag` | 3 | buch: HdR, Buch I, Kap. 5–6 | ja |
| `eriador-lichtung-freudenfeuer` | 3 | buch: HdR, Buch I, Kap. 6 | ja |
| `eriador-muehlenrad-sandyman` (`place: "Hobbiton"`) | 4 | buch: HdR, Buch I, Kap. 2 | ja |
| `eriador-bilbos-gartentor` (`place: "Hobbiton"`, `days: [0, 30]`) | 4 | buch: HdR, Buch I, Kap. 3 (Frodos Aufbruch; ergänzt Bündel) | ja |
| `eriador-gildors-feuerstelle` (Geheimnis 2) | 4 | buch: HdR, Buch I, Kap. 3 | ja |
| `eriador-waldlaufer-lager-gruenweg` | 2 | frei: passend zu Dúnedain-Wachen in HdR Anhang A | ja |
| `eriador-elbenschmiede-eregion` | 2 | buch: HdR, Buch II, Kap. 4 | ja |
| `eriador-dunlaender-weiler` | 2 | buch: HdR, Anhang A & F | ja |
| `eriador-nenuial-boot` | 2 | frei: belegt Nenuial (Anhang A, I.iii); ergänzt Boot | ja |
| `eriador-zerbrochene-bruecke-tharbad` (`place: "Tharbad"`) | 2 | buch: Nachrichten aus Mittelerde | ja |
| `eriador-dreiviertelstein` | 3 | buch: HdR, Buch VI, Kap. 8 | ja |
| `eriador-festbaum-hobbingen` (`place: "Hobbiton"`) | 3 | buch: HdR, Buch I, Kap. 1 | ja |
| `eriador-pony-schild-bree` (`place: "Bree"`) | 3 | buch: HdR, Buch I, Kap. 9 | ja |
| `eriador-mueckenwasser-huette` | 3 | frei: belegt Moore (Buch I, Kap. 11); ergänzt Torfhütte | ja |
| `eriador-nazgul-lager-wetterspitze` (`days: [12, 16]`) | 3 | buch: HdR, Buch I, Kap. 11 | ja |
| `eriador-ratsrund-bruchtal` (`place: "Rivendell"`) | 3 | buch: HdR, Buch II, Kap. 2 | ja |
| `eriador-trollhoehle` | 3 | buch: Der Hobbit, Kap. 2 | ja |
| `eriador-wachturm-amon-sul-vorposten` | 3 | frei: belegt Wetterberge (Anhang A, I.iii); ergänzt Turm | ja |
| `eriador-koenigsgruft-fornost` | 3 | frei: belegt Fornost (Anhang A, I.iii); ergänzt Grabmal | ja |
| `eriador-elbenlaternen-bruchtal` (`place: "Rivendell"`) | 4 | buch: HdR, Buch II, Kap. 1 | ja |
| `eriador-elbenschmiede-anduril` (`place: "Rivendell"`, `days: [80, 96]`) | 4 | buch: HdR, Buch II, Kap. 3 | ja |
| `eriador-crebain-schwarm-eregion` (`days: [105, 111]`) | 4 | buch: HdR, Buch II, Kap. 3 | ja |
| `eriador-schwaene-schwanenfleet` | 4 | buch: Nachrichten aus Mittelerde | ja |
| `eriador-glorfindels-beryll` (Geheimnis 1) | 4 | buch: HdR, Buch I, Kap. 12 | ja |
| `eriador-bullenrasslers-keule` (Geheimnis 3) | 4 | frei: belegt Grünfeld (Hobbit Kap. 1); ergänzt Gedenkstein | ja |
| `eriador-arveduis-eishoehle` | 4 | buch: HdR, Anhang A, I.iii (Zwergenstollen + Lossoth) | ja |
| `eriador-angmar-rune-menhir` | 4 | frei: belegt Angmar (Anhang A, I.iii); ergänzt Menhir | ja |
| `eriador-arnor-grenzstein-minhiriath` | 4 | frei: Grenzspur Cardolan in Minhiriath | ja |

## Verlauf

### 2026-12-22 21:45 — Bestandsaufnahme und Plan
- Worktree `LotRSimulation-eriador` (Branch `bereich/eriador`) geprüft, Pflichtdokumente gelesen, Kartenserver auf Port `8771` gestartet.
- **Browser-Prüfung Ausgangszustand (1×–10×):** Bei 1×–3× sind Nord- und Mittel-Eriador, die Gegend zwischen Turmbergen und Auenland sowie zwischen Bree, Wetterspitze und Letzter Brücke noch sehr leer. Ab 5×–10× sind Hobbingen, Bree, Wetterspitze, die drei Steintrolle und Bruchtal bereits stark gezeichnet; der Alte Weidenmann wirkt in den spärlichen Einzelbäumen des Alten Walds noch etwas einsam. Schaukasten: `0 Fehler`, `0 Hinweise`, Konsole ohne Fehler.
- Koordinaten aller 40 geplanten Punkte gegen `web/js/areas/list.js` und `.mapcache/web_vectors/ground.bin` geprüft (6 erste Treffer korrigiert, u. a. `lossoth-lager` auf Festland `(3040, 585)` und `arveduis-eishoehle` auf `(2820, 560)`).

### 2026-12-22 21:55 — Probe gebaut, geprüft und überarbeitet
- **Erste Fassung der Probe:** 6 Entdeckungen (`eriador-schiffswrack-forochel`, `eriador-alter-weidenmann` verfeinert, `eriador-bockenburger-faehre`, `eriador-dreiviertelstein`, `eriador-festbaum-hobbingen`, `eriador-glorfindels-beryll`) und das überarbeitete Streu-Element `eriador-wiesenblumen` (8 verschiedene Varianten).
- **Befunde aus erster Browser-Prüfung:**
  - Schaukasten: `Fehler: 0`, aber `Hinweise: 3` (Überschneidungen von `bockenburger-faehre` mit `Bucklebury`, `dreiviertelstein` mit `Bywater` und `glorfindels-beryll` mit `Last Bridge`).
  - `glorfindels-beryll` war auf der Karte bei 9,4×/10× praktisch unsichtbar unter Brücke/Straße.
  - Kontrastschwächen in *Papier* bei Wrack, Festbaum-Wimpeln, Dreiviertelstein und Beryll; Kronen von Weidenmann und Festbaum etwas kantig; `wiesenblumen` mit geraden Stielen; Konsole zeigte beim Stilwechsel *Papier* → *Farbe* einmal `DOMException` in `maplibre-gl.js:42`.
- **Korrekturen der Probe:**
  - Positionen nach `ground.bin` verschoben: `bockenburger-faehre` → `(3070, 1080)`, `dreiviertelstein` → `(3025, 1056)`, `glorfindels-beryll` → `(3512, 1045)` (östlich der Letzten Brücke, frei nördlich der Straße).
  - Zeichnungen überarbeitet: kräftigere Hell-Dunkel-Werte für Sepia (*Papier*) an Wrack (dunkler Eichenrumpf, Schattenkante unter Schollen, weißer Bug), Dreiviertelstein (helle Sonnenseite vs. dunkle Schattenseite), Festbaum (weiche `chaikin`-Krone mit dunklem Unterlaub hinter hell/dunkel wechselnden Wimpeln), Glorfindels Beryll (dunkle Steinfuge hinter größerem Edelstein), Weidenmann (geschwungene Ranken), Bockenburger Fähre (steiniger Uferanschluss links) und alle 8 Varianten von `wiesenblumen` (geschwungene Stiele und Blattbasis).
- **Zweite Browser-Prüfung:**
  - Schaukasten: **`Fehler: 0`, `Hinweise: 0`**, Konsole fehlerfrei.
  - Karte: `Wrack im Eis von Forochel` (4,5×), `Festbaum` und `Dreiviertelstein` (7,9×) sowie `Glorfindels Beryll` (9,4×, anklickbar) sitzen sauber und fügen sich gut ein.
  - **Eigene Sichtung der Screenshots:** Bei 7,9× berührt die Beschriftung „Bockenburg“ noch leicht den unteren Teil der `Bockenburger Fähre` (`3070, 1080`) — wird im nächsten Schritt leicht flussabwärts nach `(3069, 1084)` gerückt. Im *Nacht*-Stil bleibt der Prahm der Fähre recht dunkel.
- **Stand:** Drei Probe-Bilder an den Nutzer übergeben; warte auf Freigabe vor dem Ausbau der übrigen 34 Entdeckungen.

### 2026-12-22 22:10 — Paket A (Auenland, Bockland, Alter Wald, Hügelgräberhöhen)
- Nach Nutzerfreigabe („weiter mit mehr details“, besonderer Fokus auf dichtere Wälder, reichere Elben-Orte und charakteristische Bergketten je Region) Paket A gebaut:
  - `eriador-bockenburger-faehre` nach `(3069, 1084)` verschoben (Text „Bockenburg“ frei).
  - 10 neue Entdeckungen ergänzt: Tom Bombadils Haus, Offenes Hügelgrab (Spur Station 3), Schwarzer Reiter (`days: [1, 5]`, `on: "road"`), Zum Grünen Drachen (`place: "Bywater"`), Bauer Maggots Hof, Der Hohe Hag, Lichtung des Freudenfeuers, Sandymans Mühlenrad (`place: "Hobbiton"`), Bilbos Gartentor (`place: "Hobbiton"`, `days: [0, 30]`), Gildors Lagerplatz (Geheimnis 2).
  - 2 neue Streu-Elemente mit je 8 Varianten: `eriador-alter-wald-hain` (dichte knorrige Eichen, Farne, Moosstümpfe, Fliegenpilze im Alten Wald) und `eriador-huegelgrab-menhire` (Menhire, Grabhügel, Dolmen, Cairns auf den Hügelgräberhöhen und Wetterbergen).
- Zwischenstand: 16 Entdeckungen, 3 Streu-Elemente.

### 2026-12-22 22:12 — Paket B (Bree, Mückenwasser, Wetterberge, Trollhöhen, Bruchtal)
- 12 neue Entdeckungen ergänzt: Flut an der Bruinen-Furt (`days: [26, 29]`, Spur Station 6), Waldläuferlager (`frei`), Pony-Schild in Bree, Torfhütte im Mückenwasser, Lager unter der Wetterspitze (`days: [12, 16]`, Spur Station 4), Elronds Ratsrund (`place: "Rivendell"`), Trollhöhle, Wachturm der Wetterberge, Königsgruft von Fornost, Elbenlaternen am Wasserfall (`place: "Rivendell"`), Schmieden von Andúril (`place: "Rivendell"`, `days: [80, 96]`), Bullenrasslers Gedenkstein (Geheimnis 3).
- 2 neue Streu-Elemente mit je 8 Varianten: `eriador-bruchtal-hain` (dichte Herbstbuchen in Gold/Kupfer/Rotbraun, Kiefern mit roter Rinde, Birken direkt vor Bruchtal, in den Trollhöhen, im Chetwald und in Eryn Vorn) sowie `eriador-mueckenwasser-binsen` (Rohrkolben, Moorpfützen, Wollgras).
- Zwischenstand: 28 Entdeckungen, 5 Streu-Elemente.

### 2026-12-22 22:18–22:25 — Ortszeichnungen, Regionsfarben und Feinschliff
- **Ortszeichnungen (`places.js`) und Regionen (`regions.json`):**
  - `landmark_rivendell` (Maße unverändert) mit goldenen und kupferfarbenen Herbstkronen, Elbenlaternen und Wasserfallnebel ausgebaut.
  - 6 bisherige Standard-Orte mit eigenen Zeichnungen versehen: **Forlond** (silberweiß-blau), **Harlond (Lindon)** (elfenbein-gold/kupfer — bewusst farblich klar getrennt von Forlond), **Michel Delving** (Mathomhaus-Kuppel & Kreidehügel), **Bywater** (Weiher & Holzsteg), **Bucklebury** (Brandyhall im Hügel) und **Brandywine Bridge** (Bogenbrücke mit Torhäusern & Laternen).
  - `regions.json`: `rock`, `leaf`, `grass` für klare Gebirgs- und Waldtrennung angepasst (Blaue Berge kühl schieferblau, Angmar dunkel eisenschieferig, Bruchtal warm herbstkupfern, plus `Hügelgräberhöhen` und `Trollhöhen`).
- **Browser-Vollprüfung (40 Entdeckungen, 8 Streu-Elemente, 18 Ortszeichnungen):**
  - Erstbefund: `Fehler: 1` (`eriador-bullenrasslers-keule` lag auf Fluss), `Hinweise: 6` (Boxgrößen bei Bombadil, Grüner Drache, Maggot, Dunländer Weiler, Forochel-Eisschollen; `nazgul-lager-wetterspitze` überlappte Weathertop). Zudem wirkten einzelne Herbstbäume vor Bruchtal zu „lollipop“-artig, Blaue-Berge-Streu zu spitz-blau und einige Elemente im *Nacht*-Stil zu dunkel.
  - **Korrekturen:** `bullenrasslers-keule` → `(3026, 967)` (`g=0`), `nazgul-lager-wetterspitze` → `(3356, 1068)`, alle 5 Boxgrößen korrigiert; `oldForestGrove` und `autumnWoodsGrove` zu mehrstämmigen 2–3-Bäume-Gruppen umgebaut; `blueMountainsCrags` zu gedämpfteren Schiefer-Doppelklippen; Nacht-Highlights für `Crebain`, `Angmar-Zacken`, `Mückenwasser-Binsen` und `Schwarzer Reiter`.
  - **Zweiter Check:** `Fehler: 0`, `Hinweise: 1` (`eriador-gruener-drache` berührte knapp `Hobbiton`). Anschließend nach `(3013, 1044)` (`g=0`, 33,8 px von Hobbingen) gerückt.
- **Korrekturrunde nach v2.14.0 (2026-12-22 22:30–22:42):**
  - Nach Merge von `v2.14.0` (`hires_forest.js`, `ranges.js`) neuen Changelog-Eintrag und ergänzte Gemeinsame Regeln gelesen.
  - **Texte & Quellen korrigiert:** Dreiviertelstein direkt auf die Große Oststraße `(3022, 1034)` (`Buch VI, Kap. 8`); Festbaum ohne Baumart („großer Baum auf der Festwiese unterhalb von Beutelsend“); `eriador-bilbos-gartentor` auf **Gartentor von Beutelsend** (Frodos Aufbruch Herbst 3018, Bündel & Wanderstab statt 3001-Abschiedszettel); Trollhöhle mit Steintür statt Holztür; `eriador-arveduis-eishoehle` zu **Arveduis Zuflucht im Norden** (alte Zwergenstollen + Lossoth laut Anhang A, I.iii); Glorfindels Beryll direkt **auf** der Letzten Brücke `(3494, 1046)` mit heller Brüstung.
  - **`canon`-Einstufung aller 40 Entdeckungen streng geprüft:** **32 × `buch`, 8 × `frei`** (u. a. Torfhütte Mückenwasser, Königsgruft Fornost, Wachturm Wetterberge, Menhir Angmar, Boot Abendrotsee, Gedenkstein Bullenrassler auf `frei` gesetzt; bei Eregion-Ruine, Dunländer Weiler, Arveduis Zuflucht, Gartentor & Gildors Lagerplatz in `source` klar getrennt, was belegt und was ergänzt ist).
  - **6 Zeichnungen neu / grundlegend überarbeitet:** Schwarzer Reiter (klares Pferde- und Reiterprofil mit Mondlicht-Saum), Wrack von Forochel (zweigeteilter Rumpf in Schräglage, geknickter Mast, schlaffer Segelfetzen), Lichtung des Freudenfeuers (Asche und verkohlte Stümpfe ohne Flammen), Flut an der Furt (drei Pferdeköpfe mit Hufen & Mähnen in der Welle statt Schwänen), Zwergenhallen der Blauen Berge (Portal tief in geschichteter Schieferwand statt blauem Zelt), Bruchtal (silberweiß-blaue & goldene geschwungene Elbendächer statt Bree-Rot).
  - **Streu-Elemente bereinigt:** `eriador-blaue-berge-felsen` und `eriador-angmar-zacken` entfernt (Gebirge nutzen jetzt `ranges.js`). `eriador-alter-wald-hain` und `eriador-bruchtal-hain` auf reine Boden- bzw. Herbstlaub-Akzente ohne doppelte Waldbäume reduziert (insgesamt **6 Streu-Elemente**).
  - **Browser-Prüfung (Hard Reload):** Schaukasten **`Fehler: 0, Hinweise: 0`** (`40 Entdeckungen, 6 Streu-Elemente`); alle geänderten Motive auf der Karte in *Papier*, *Farbe* und *Nacht* angesehen (inkl. Schwarzer Reiter an Tag 3).
- **Drei letzte Feinkorrekturen vor Abnahme (2026-12-22 22:48–22:52):**
  1. **Festbaum:** von `(2972, 1020)` hinter dem Hügel nach **`(2978, 1050)`** auf die freie Wiese südlich unterhalb von Beutelsend gesetzt (keine Straße, kein Wasser, keine Häuser, Label „Hobbingen“ frei).
  2. **Lichtung des Freudenfeuers:** Stümpfe aus der geraden Reihe gelöst und unregelmäßig im Bogen/Kreis um einen abgestuften hell-aschgrauen Fleck angeordnet (6 verschieden hohe, angeschrägte Stümpfe, 2 schräg umgestürzte Stämme, hellere Schnittkanten für *Nacht*).
  3. **Nacht-Stil:** `Schwarzer Reiter` und `Lichtung des Freudenfeuers` mit feinen hellen Mondlicht-/Aschekanten versehen, ohne *Papier* oder *Farbe* zu verschlechtern.
  - **10×-Prüfung (alle drei Stile, Reiter an Tag 3):** Alle drei Stellen in *Papier*, *Farbe* und *Nacht* angesehen und bestätigt. Schaukasten: `Fehler: 0, Hinweise: 1` (`eriador-lichtung-freudenfeuer` Box `half: 9.7, down: 2.4` → direkt danach auf `half: 10, down: 2.5` gesetzt; erneuter Browser-Re-Check dafür nicht erneut ausgeführt).
- **Sichtbarkeit hinter benannten Orten (2026-12-22 23:00–23:10):**
  - **Frei sichtbar neben den Ort gestellt:**
    - `eriador-elbenschmiede-anduril` (`days: [80, 96]`) → **`(3654, 1082)`**, frei im Gelände südlich unterhalb von Bruchtal (`y > 1073`).
    - `eriador-bilbos-gartentor` (`days: [0, 30]`) → **`(2990, 1046)`**, frei südlich unterhalb von Hobbingen (`y > 1041.4`), klar getrennt von Festbaum und Wasserau.
  - **In `places.js` eingebaut / per `placeAnchor` exakt ausgerichtet (keine Doppelzeichnung, Begründung für bleibende `Sichtbarkeit`-Hinweise in `v2.15.0`):**
    - `eriador-ratsrund-bruchtal` → `(3649, 1063)`: Ratsrunde ist bereits zentral in `landmark_rivendell` gezeichnet (`(0, -0.4)`). Hier liegt nur die Klickfläche (`placeAnchor`), damit nichts doppelt gezeichnet wird.
    - `eriador-elbenlaternen-bruchtal` → `(3641, 1062)`: Laternen sind bereits in `landmark_rivendell` gezeichnet; Westlaterne zusätzlich mit einem feinen weißen Elbenbogen ergänzt. Hier liegt nur die Klickfläche (`placeAnchor`).
    - `eriador-muehlenrad-sandyman` → `(2998, 1037)`: Mühlrad ist bereits in `landmark_hobbiton` gezeichnet (`(10.8, 5.2)`). Hier liegt nur die Klickfläche (`placeAnchor`).
    - `eriador-glorfindels-beryll` → `(3494, 1046)`: Beryll jetzt direkt in die eigene Ortszeichnung `"Last Bridge"` in `places.js` mittig auf der Steinbrüstung eingebaut (buchtreu und in allen Stilen klar sichtbar). Hier liegt nur die Klickfläche (`placeAnchor`).
  - Ungenutzte Zeichenfunktionen (`sandymanWheel`, `rivendellCouncil`, `elvenLanterns`) aus `details.js` entfernt.
  - **Browser-Prüfung (Hard Reload, 10×, Papier/Farbe/Nacht):** Schaukasten `Fehler: 0, Hinweise: 0`. Auf der Karte: `Gartentor` (Tag 3), `Mühlenrad` und `Glorfindels Beryll` sind in allen drei Stilen klar sichtbar und öffnen beim Klick die richtige Entdeckungs-Info-Karte. `Schmieden von Andúril` (Tag 83/93) und der neue Elbenbogen an Bruchtal sind in allen drei Stilen klar sichtbar — Klicks bei Bruchtal wurden jedoch von der Orts-Klickfläche `Bruchtal` abgefangen (Kern-Priorität, siehe Wünsche).
  - *Hinweis zur `v2.15.0`-Prüfung:* Commit `4e30a7b` (`v2.15.0`, „Sichtbarkeit auf der Karte: geprüft“) liegt aktuell auf `ck3-karte` und wurde gemäß Regel („nicht mergen“) nicht nach `bereich/eriador` übernommen.
- **Geheimnisse (Stufe 4) — Lage:**
  1. `eriador-glorfindels-beryll` — `(3494, 1046)` (mitten auf der Letzten Brücke, direkt in `"Last Bridge"` in `places.js` gezeichnet)
  2. `eriador-gildors-feuerstelle` — `(3032, 1086)` (Grüne Hügel im Südosten des Auenlands)
  3. `eriador-bullenrasslers-keule` — `(3026, 967)` (Nordviertel bei Grünfeld)

## Ideenrunde (aus `A-261222-Ideen aus der Mod-Karte.md`)

**Auswahl: 12 neue Entdeckungen (höchstens 2 je Art, `2 × frei`) und 4 neue Streu-Elemente:**

| Geplante Entdeckung | Art | Stufe | `canon` | Lage | Begründung |
|---|---|---|---|---|---|
| `eriador-pilger-turmberge` | Alltag (1) | 2 | `buch` | `(2850, 1085)` | Belebt das leere Stück zwischen Auenland und Turmbergen; passt zum Abschied der Elben im Herbst 3018 (HdR Buch I, Kap. 2–3). |
| `eriador-vorwerke-carn-dum` | Bauwerk (1) | 1 | `frei` (1) | `(3412, 690)` | Gibt Carn Dûm ein düsteres Vorfeld (Anhang A, I.iii: Reich Angmar; Torhaus frei ergänzt). |
| `eriador-gram-berg` | Gestein (1) | 2 | `buch` | `(3545, 823)` | Verbindet den Norden mit der Schlacht von Grünfeld (Der Hobbit, Kap. 1 / Anhang A, I.iii). |
| `eriador-ettentoeden-keule` | Spur (1) | 2 | `buch` | `(3560, 896)` | Troll-Land im Norden Eriadors (HdR Buch I, Kap. 12 / Anhänge). |
| `eriador-lond-daer` | Ruine (1) | 1 | `buch` | `(3055, 1552)` | Erzählt vom Verlust der Wälder Minhiriaths und dem númenorischen Hafenbau (Nachrichten aus Mittelerde). |
| `eriador-eryn-vorn-steilkueste` | Gestein (2) | 2 | `buch` | `(2850, 1475)` | Markante Küstenlandschaft im dünn besiedelten Südwesten (Nachrichten aus Mittelerde). |
| `eriador-himling` | Ruine (2) | 1 | `buch` | `(2370, 692)` | Echtes Kenner-Geheimnis auf der echten Karteninsel Himling — letzter Gipfel Beleriands (Nachrichten aus Mittelerde / Silmarillion). |
| `eriador-blaue-berge-wasserfall` | Wasser (1) | 2 | `frei` (2) | `(2645, 1232)` | Bringt Wasserbewegung an die südlichen Blauen Berge (`frei` ergänzt). |
| `eriador-pfeifenkraut-langgrund` | Pflanze (1) | 3 | `buch` | `(3022, 1126)` | Eigene Idee passend zum Südviertel (HdR Prolog, Kap. 2: Über Pfeifenkraut). |
| `eriador-schafherde-auenland` | Tier (1) | 3 | `buch` | `(2955, 1004)` | Ländlicher Auenland-Alltag als lebendige Einzel-Szene statt sich wiederholender Streu (HdR Prolog). |
| `eriador-kuestenmoewen-lhun` | Tier (2) | 3 | `buch` | `(2505, 1072)` | Meerestiere und Abschiedsstimmung im Golf von Lhûn (HdR Buch VI, Kap. 9). |
| `eriador-nordreich-meilenstein` | Spur (2) | 4 | `buch` | `(3198, 1192)` | Spur des verfallenen Nordkönigreichs Arnor am alten Grünweg (HdR Anhang A, I.iii). |

**4 neue Streu-Elemente:**
- `eriador-weidenwinde-weiden` (St. 3, Weidenwinde-Ufer): krumme kleine Uferweiden mit hängenden Zweigen.
- `eriador-minhiriath-stümpfe` (St. 2, Minhiriath): überwucherte Baumstümpfe als stille Landschaft des Verlusts (freie Aufgabe).
- `eriador-schwanenfleet-nebel` (St. 3, Schwanenfleet, `flat: true`): feine durchscheinende Nebelbänke und Schilfinseln.
- `eriador-hochland-steinmaennchen` (St. 4, Ettenöden / Vorland): verschieden geschichtete Wegzeichen.

**Verworfene Ideen (und warum):**
- `Drei weiße Türme` (`Elostirion`): Bereits mit drei weißen Türmen in `places.js` gezeichnet.
- `Große Smials und Brandyschloss`: `Bucklebury` ist in `places.js` bereits als Brandyhall-Hügel mit mehreren Türen umgesetzt; kein Doppelbau.
- `Versunkenes Beleriand` (`2490/1240`): Geographisch unsicher (Beleriand liegt weit westlich) und das `frei`-Kontingent (2 von 12) wird sinnvoller für `vorwerke-carn-dum` und `blaue-berge-wasserfall` genutzt.
- `Kiesbänke der Weißquell`: Weniger prägnant als die gewählten vier Streu-Elemente (Weidenwinde, Minhiriath-Stümpfe, Schwanenfleet-Nebel, Steinmännchen).
- `Schafe als Streu`: Als einzelne, liebevoll komponierte Herde mit Trockenmauer und Schäferhund (`eriador-schafherde-auenland`) stärker und ohne Kopien-Eindruck.

**Probe (4 Entdeckungen, dann 3 Bilder an Nutzer):** `eriador-himling`, `eriador-lond-daer`, `eriador-pilger-turmberge`, `eriador-schafherde-auenland`.

- **Ideenrunde-Probe gebaut & geprüft (2026-12-22 23:20–23:30):**
  - 4 neue Entdeckungen eingebaut: `eriador-himling` (Stufe 1, `buch`, `(2370, 692)`), `eriador-lond-daer` (Stufe 1, `buch`, `(3055, 1552)`), `eriador-pilger-turmberge` (Stufe 2, `buch`, `(2850, 1085)`), `eriador-schafherde-auenland` (Stufe 3, `buch`, `(2955, 1004)`).
  - **Schaukasten nach `Sichtbarkeit auf der Karte: geprüft` (`v2.16.2`):** **`Fehler: 0, Hinweise: 5`** (`Entdeckungen: 44, Streu-Elemente: 6, Stufe 1–4: 7 / 11 / 14 / 12`).
    - 4 Hinweise sind die gewollten, oben begründeten `placeAnchor`-Einträge (`glorfindels-beryll`, `ratsrund-bruchtal`, `muehlenrad-sandyman`, `elbenlaternen-bruchtal`).
    - **1 echter Fund:** `eriador-himling` ist nur zu **32 %** sichtbar (`mtn_snow_5` verdeckt den rechten/unteren Teil) — wird nach Freigabe der Probe verschoben/freigerückt.
  - **Karte:** `Lond Daer`, `Elben-Pilger` und `Schafherde` sitzen frei und öffnen sauber ihre Info-Karten. **Klickfix `v2.16.2` bestätigt:** `Schmieden von Andúril` (Tag 83, `9.5×`) öffnet jetzt korrekt `Entdeckung · Schmieden von Andúril` statt `Siedlung · Bruchtal`.
  - **Kleine Schwäche:** Der braune Schäferhund an der `Schafherde` ist im *Nacht*-Stil recht dunkel — bekommt nach Freigabe eine hellere Kante.
  - Warte auf Nutzer-Antwort vor dem Bau der übrigen 8 Entdeckungen und 4 Streu-Elemente.

- **Ideenrunde abgeschlossen (2026-12-22 23:41–23:49, nach `v2.17.0` / `4cd4c77`):**
  - `eriador-himling`: `clear: "all"` gesetzt — `mtn_snow_5` und namenlose Inselhütten sind vollständig verschwunden, die Klippeninsel steht jetzt frei im Meer.
  - `eriador-schafherde-auenland`: heller Mondsaum am Schäferhund ergänzt — im *Nacht*-Stil jetzt klar erkennbar.
  - **Restliche 8 Entdeckungen gebaut:** `eriador-vorwerke-carn-dum` (`clear: "all"`, `frei`), `eriador-gram-berg` (`clear: "all"`), `eriador-ettentoeden-keule`, `eriador-eryn-vorn-steilkueste` (`clear: "all"`), `eriador-blaue-berge-wasserfall` (`clear: "all"`, `frei`), `eriador-pfeifenkraut-langgrund`, `eriador-kuestenmoewen-lhun`, `eriador-nordreich-meilenstein`.
  - **4 neue Streu-Elemente gebaut:** `eriador-weidenwinde-weiden`, `eriador-minhiriath-stuempfe`, `eriador-schwanenfleet-nebel` (`flat: true`), `eriador-hochland-steinmaennchen`.
  - **Gesamtstand Bereich 1:** **52 Entdeckungen** (`42 × buch`, `10 × frei`; Stufe 1–4: **8 / 15 / 16 / 13**) und **10 Streu-Elemente**.
  - **Prüfung (`v2.17.0`, `Sichtbarkeit auf der Karte: geprüft`):** Schaukasten **`Fehler: 0, Hinweise: 4`** (nur die 4 gewollten, begründeten `placeAnchor`-Einträge; `eriador-himling` ist weg!).
  - **Ehrliche Kleinigkeiten:** `Möwen über dem Golf von Lhûn` sind auf *Papier* blass; `eriador-schwanenfleet-nebel` ist auf *Papier*/*Farbe* sehr dezent; `eriador-weidenwinde-weiden` wurden am dichten Weidenwinde-Ufer durch `taken()`/`ground` weitgehend ausgespart.

## Eigene Handschrift (Stilrunde)

Die Karte von Eriador folgt der Stimmung einer späten Herbstreise durch altes, halb vergessenes Land: ruhig, trocken in der Feder, leicht asymmetrisch und sparsam im Schmuck. **Gestalterische Idee:** Keine glänzenden Miniaturen oder symmetrischen Fassaden, sondern Gebrauch, Alter und Wetter — geneigte Mauern, geflicktes Dach, feuchte Fugen, abgetretene Schwellen, dünne Konturen, die mit der Figur feiner werden. Gesichter bleiben im Kapuzenschatten, Lebewesen tragen über Haltung und Schwerpunkt statt über Augenpunkte. **Leitmotiv:** der *verwitterte Stein des Nordreichs* — eingesunkene Pflasterplatten, halb verschüttete Bogenstümpfe und unleserliche, schmale Linienzeichen in grauem Quaderstein, die vom Auenland bis zu den Wetterbergen, Fornost, Minhiriath und den Elbenwegen wiederkehren. **Verworfene Richtung:** eine stark kontrastierende „Scherenschnitt“-Kontur (weiße Doppelränder um dunkle Figuren wie zuvor beim Schwarzen Reiter) — sie las sich zwar nachts schnell, wirkte bei Tag aber wie eine Spielmarke; stattdessen trennen jetzt schmale Lichtsäume auf Schulter, Hals und Dachkante die Tonwerte ruhig in allen drei Stilen. **Was andere Modelle vermutlich anders gelöst hätten:** etwa kräftigere dunkle Umrisse im Holzschnitt-Stil, stärker ornamentierte Elbenbögen oder dichtere Siedlungsmuster mit geraderen Fluchten; hier bleibt der Raum bewusst weiter und zurückhaltender.

### Prüfung aller 52 Entdeckungen und 10 Streu-Elemente (6 Fragen des Stilleitfadens)

| Eintrag | Urteil | Hauptgrund |
|---|---|---|
| `eriador-schwarzer-reiter-hochweg` | **neu** *(Probe)* | Alte Figur hatte harten weißen Doppelrand und zu grobe Proportionen; jetzt eigenes Pferd + Reiter im Kapuzenschatten. |
| `eriador-pilger-turmberge` | **neu** *(Probe)* | Alte Kegelröcke ohne echte 7,5-Kopf-Proportionen; jetzt gestaffelte eigene Elben-Figuren mit Pfad und Grenzstein. |
| `eriador-pony-schild-bree` | **neu** | Einzelnes großes Schild wirkte wie Symbol; wird echte Wirtshausszene mit Vordach, Laterne und Hof. |
| `eriador-mueckenwasser-huette` | nachbessern | Schiefe Torfhütte mit bemoostem Dach und ruhigerem Tümpelrand. |
| `eriador-nazgul-lager-wetterspitze` | nachbessern | Ruhigere Glut, eingesunkenes Pflaster (Leitmotiv) und schärfere Mauerstücke. |
| `eriador-schwaene-schwanenfleet` | **neu** | Alte Schwäne hatten Punktaugen; werden schlanke anatomische Schwäne mit S-Hals im Schilf. |
| `eriador-bruinen-flut` | **neu** | Wasserrosse realistischer und geschlossener in die Flusswelle einbinden, ohne harte Comic-Linien. |
| `eriador-elbenschmiede-anduril` | **neu** | Zu schlicht/symbolisch; wird ruhige Schmiedeszene mit Amboss, Bogen und stehendem Schmied. |
| `eriador-schafherde-auenland` | **neu** | Wollkugeln & blockiger Hund; wird realistische Schaf- und Hundegruppe an niedriger Trockenmauer. |
| `eriador-alter-weidenmann` | **neu** | Gesichts-/Augenstriche entfernen; bedrohlich allein durch dunklen Spalt, Wurzelkrallen und Rinde. |
| `eriador-bullenrasslers-keule` | **neu** | Einzelne Keule wirkt wie Symbol; wird eingewachsenes Erdwallstück mit moosigem Grenzstein. |
| `eriador-glorfindels-beryll` | **nachbessern** | Liegt schon in `places.js` (`"Last Bridge"`); Edelstein feiner, realistischer und weniger klobig leuchtend fassen. |
| `eriador-schiffswrack-forochel` | nachbessern | Feinerer Strich, mehr gebrochene Planken und Eisdrift ohne dicke Kontur. |
| `eriador-lossoth-lager` | nachbessern | Kleine menschliche Figur/Schlitten mit Maßstab ergänzen, weichere Schneeübergänge. |
| `eriador-zwergenhallen-blaue-berge` | nachbessern | Strengeres Winkelband & feinere Quaderfugen am Portal, weniger gelber Glanz. |
| `eriador-bockenburger-faehre` | nachbessern | Abgenutztere Bohlen, feinere Seillinie und dezenteres Laternenlicht. |
| `eriador-tom-bombadils-haus` | nachbessern | Unregelmäßigeres, eingewachseneres Dach & Gartenzaun, weniger gerade Hauskasten-Optik. |
| `eriador-huenengrab-huegelgraeber` | nachbessern | Verwittertere Deckplatte, Risse und feinerer Moosansatz (Leitmotiv). |
| `eriador-waldlaufer-lager-gruenweg` | nachbessern | Realistischeres provisorisches Zelt aus Tuch, weniger dreieckig, kleinere Glut. |
| `eriador-elbenschmiede-eregion` | nachbessern | Feinere zerbrochene Spitzbögen und Stechpalme mit älterem Steinbild. |
| `eriador-dunlaender-weiler` | nachbessern | Laut Stilleitfaden *runde* Hütten aus Flechtwerk/Lehm statt eckiger Häuser. |
| `eriador-nenuial-boot` | nachbessern | Schlankere Bootslinie und abgenutztes Segel statt glatter Fläche. |
| `eriador-zerbrochene-bruecke-tharbad` | nachbessern | Stärker verwitterte Bogenstümpfe und mehr Treibgut/Schaum. |
| `eriador-gruener-drache` | nachbessern | Kräftigere Fachwerk-/Bree-Auenland-Übergangsform, weniger leuchtende Farben. |
| `eriador-bauernhof-maggot` | nachbessern | Runde kleine Hunde ersetzen, Pilzbeet dezenter in den Garten einbetten. |
| `eriador-hoher-hag` | nachbessern | Dichtere verfilzte Dornenhecke statt gleichmäßiger grüner Kreise. |
| `eriador-lichtung-freudenfeuer` | bleibt | Unregelmäßiger Kreis verkohlter Stümpfe um kalte Asche stimmt in Ton und Maßstab. |
| `eriador-dreiviertelstein` | nachbessern | Weniger harter Schwarz-Weiß-Split, realistischere Kalksteinverwitterung & Pflaster (Leitmotiv). |
| `eriador-festbaum-hobbingen` | nachbessern | Etwas natürlichere, asymmetrischere Baumkrone und dezentere Wimpel. |
| `eriador-muehlenrad-sandyman` | bleibt | Liegt als Klickfläche auf der Ortszeichnung Hobbingen. |
| `eriador-bilbos-gartentor` | nachbessern | Feineres, leicht gealtertes Holztor mit kleinem Gepäck statt dicker Balken. |
| `eriador-gildors-feuerstelle` | nachbessern | Sparsameres Licht, eher verlöschende Glut & abgelegter Umhang. |
| `eriador-ratsrund-bruchtal` | bleibt | Liegt als Klickfläche auf der Terrasse in `landmark_rivendell`. |
| `eriador-elbenlaternen-bruchtal` | bleibt | Liegt als Klickfläche am Bogen in `landmark_rivendell`. |
| `eriador-trollhoehle` | nachbessern | Schwerere verwitterte Felsplatte und ruhigeres Gold. |
| `eriador-wachturm-amon-sul-vorposten` | nachbessern | Rissigerer Quaderaufbau und eingesunkene Stufen (Leitmotiv). |
| `eriador-koenigsgruft-fornost` | nachbessern | Mehr Verwitterung, Moos und eingesunkenes Pflaster (Leitmotiv). |
| `eriador-crebain-schwarm-eregion` | nachbessern | Natürliche gleitende Vogelsilhouetten statt schlichter V-Haken. |
| `eriador-arveduis-eishoehle` | nachbessern | Feinere Schieferkanten & weniger grelles Laternenlicht. |
| `eriador-angmar-rune-menhir` | nachbessern | Verwittertere Eisen-Kante, kaum noch sichtbare Striche statt heller Runen. |
| `eriador-arnor-grenzstein-minhiriath` | bleibt | Ruhiger, glaubwürdiger Leitmotiv-Stein in der Weite. |
| `eriador-schwanenschiff-lhun` | nachbessern | Feinere Takelage und gebrocheneres Weiß-Silber am Rumpf. |
| `eriador-himling` | bleibt | Starke, ruhige Klippeninsel mit verwitterten Mauerresten, frei durch `clear: "all"`. |
| `eriador-lond-daer` | nachbessern | Feinere Kaimauer-Risse und kleinere, natürliche Möwen. |
| `eriador-vorwerke-carn-dum` | nachbessern | Spitzere, schiefe Angmar-Kanten und weniger gleichmäßige Türme. |
| `eriador-gram-berg` | nachbessern | Mehr Felsklüfte und unregelmäßigere Höhleneingänge. |
| `eriador-ettentoeden-keule` | nachbessern | Fußspuren feiner ins Gras betten statt ovaler dunkler Flecken. |
| `eriador-eryn-vorn-steilkueste` | bleibt | Schroffe Küstenfelsen mit dunklem Waldsaum wirken erwachsen und stimmig. |
| `eriador-blaue-berge-wasserfall` | nachbessern | Mehr feine Fallsträhnen und geschichteter Fels. |
| `eriador-pfeifenkraut-langgrund` | nachbessern | Leichter schiefes Trockengestell und natürlichere Laubblätter. |
| `eriador-kuestenmoewen-lhun` | nachbessern | Echte schlanke Möwensilhouetten statt V-Haken. |
| `eriador-nordreich-meilenstein` | bleibt | Direkte Umsetzung des Arnor-Leitmotivs am Grünweg. |
| *(Streu)* `eriador-wiesenblumen` | bleibt | 8 Sorten, klein und unaufdringlich. |
| *(Streu)* `eriador-alter-wald-hain` | bleibt | Reine Boden-Akzente, stört `v2.14.0` nicht. |
| *(Streu)* `eriador-huegelgrab-menhire` | bleibt | Verwitterte Steine passen zum Nordreich-Ton. |
| *(Streu)* `eriador-bruchtal-hain` | bleibt | Zarte Herbstlaub-Akzente am Boden. |
| *(Streu)* `eriador-mueckenwasser-binsen` | bleibt | Schilf und Moorpfützen ruhig eingebunden. |
| *(Streu)* `eriador-forochel-eisschollen` | bleibt | Natürliches Packeis im Wasser. |
| *(Streu)* `eriador-weidenwinde-weiden` | nachbessern | Bereich/Dichte prüfen, weil am Ufer fast alle Plätze von `taken()` verworfen wurden. |
| *(Streu)* `eriador-minhiriath-stuempfe` | nachbessern | Noch flachere, stärker bemooste Stümpfe (klarer verschieden von `alter-wald-hain`). |
| *(Streu)* `eriador-schwanenfleet-nebel` | nachbessern | Leicht deutlicher in *Papier*/*Farbe* über zarte Schilfränder. |
| *(Streu)* `eriador-hochland-steinmaennchen` | bleibt | Schlicht und glaubwürdig geschichtet. |

*(Bilanz: **52 Entdeckungen** — **8 `bleibt`**, **35 `nachbessern`**, **9 `neu`**; **10 Streu-Elemente** — **7 `bleibt`**, **3 `nachbessern`**.)*

- **Stilrunde-Probe gebaut & geprüft (2026-12-22 23:54–00:02):**
  - Eigene Figuren in `details.js`: `eriadorHorse` und `eriadorFigure` (ohne Kopie aus `hires_figures.js`).
  - Neu gezeichnet: **`eriador-schwarzer-reiter-hochweg`** (Tag 3 auf der Großen Oststraße — erwachsene Proportionen, schmaler Mondlicht-Saum statt Doppelrand) und **`eriador-pilger-turmberge`** (vier schlanke Elben mit Wegstein des Nordreichs).
  - Zwei eigene `SMALL`-Sorten in `places.js`: **`village_shire`** (asymmetrische Smials im Hang, Nutzgarten, Zaun, Weg) und **`ruin_arnor`** (verwitterter Spitzbogen, eingesunkenes Pflaster, gestürzte Säulentrommel).
  - **Prüfung (`v2.18.0`, `Sichtbarkeit auf der Karte: geprüft`):** **`Fehler: 0, Hinweise: 4`** (nur die 4 gewollten `placeAnchor`-Einträge). `bereiche.py`: **`0 Probleme`**.
  - **Eigene Sichtung der Probe-Bilder:** *Schwarzer Reiter* und *`ruin_arnor`* / *`village_shire`* wirken deutlich erwachsener und ruhiger. Bei den *Elben-Pilgern* sind die vier Gestalten in `10×` noch etwas gleichmäßig vertikal aufgereiht — können beim Restausbau noch enger/lebendiger gestaffelt werden.
  - Warte auf Nutzer-Antwort vor dem Umbau der übrigen `neu`- und `nachbessern`-Einträge.

- **Stilrunde abgeschlossen (2026-12-23 00:25–00:46, auf `v2.20.0` / `f747a09`):**
  - **Maßstab übernommen:** `Schwarzer Reiter` beibehalten; nur den hellen Mondlicht-Saum für *Nacht* leicht verdeutlicht.
  - **3 Probe-Korrekturen:**
    1. `Elben-Pilger`: natürliche gestaffelte Gruppe (1 voraus, 2 dicht beieinander, 1 zurückblickend) in gedecktem Grau/Salbeigrün statt Buntstift-Reihe.
    2. `SMALL.village_shire`: eigene Hobbithöhlen (`ownSmial()`, ohne `hobbitHole` aus dem Baukasten), flacher in den Hang gezogen, kleinere Fassade, 3 Varianten.
    3. `SMALL.ruin_arnor`: keine gleichmäßigen Zinnen mehr; 3 echt unterschiedliche offene, gebrochene Bogen-/Mauer-Umrisse mit schräger Abbruchkante.
  - **Eigene Tiere ergänzt (ohne `hires_figures.js`, ohne Punktaugen):** `eriadorSwan`, `eriadorSheep`, `eriadorHound`, `eriadorBird`.
  - **Restliche 7 `neu`-Einträge umgebaut:** Alter Weidenmann (ohne Gesicht/Augen), Flut an der Furt, Wirtshausszene *Zum Tänzelnden Pony*, Elbenschmiede Andúrils, Bullenrasslers Gedenkstein, Schwäne im Schwanenfleet, Schafherde im Westviertel.
  - **Alle 35 `nachbessern`-Entdeckungen & 3 `nachbessern`-Streu-Elemente überarbeitet**, u. a.: `dunlandHamlet` komplett neu mit runden Flechtwerk-/Lehmhütten, Kegeldach und Palisade (Stilleitfaden §4); `crebainFlock` und `lhunGulls` (plus Möwen bei `himlingIsland`/`londDaerRuin`) mit eigenem `eriadorBird`; `lossothCamp` mit kleiner `eriadorFigure` und Kufenschlitten; `maggotsFarm` mit zwei `eriadorHound`; `blueMountainsHall` mit kantigem Winkelband und ruhigerem Licht; Arnor-Pflaster (Leitmotiv) bei Dreiviertelstein, Hügelgrab, Wetterspitze, Wachturm, Königsgruft; `withywindleWillows`-Gebiet leicht verbreitert, `minhiriathStumps` flacher/bemooster, `swanfleetMist` mit zarten Schilfrändern.
  - **Im Browser gefundene Fehler sofort behoben:**
    - `eriador-pony-schild-bree` war hinter Bree und dann bei `(3225, 1048)` zwischen Bree und Stadel (`49 %` sichtbar) + zu kleine Box → auf freies Land südwestlich unterhalb von Bree **`(3195, 1070)`** gesetzt (`half: 7.2, up: 9.2, down: 1.8`).
    - `lhunGulls` war in *Papier* zu blass → dünne dunkle `T.INK`-Kontur ergänzt (in allen 3 Stilen scharf).
    - `crebainFlock` war in *Nacht* zu dunkel → hellerer Mondlicht-Saum in `eriadorBird` verbreitert (etwas besser, bleibt nachts bewusst dezent).
  - **Protokoll-Bereinigung:** Zwei fehlende Zeilen in der Prüftabelle (`eriador-mueckenwasser-huette`, `eriador-nazgul-lager-wetterspitze`) ergänzt und die doppelte Bilanzzeile auf die exakte Zählung vereinheitlicht (**52 Entdeckungen: 8 `bleibt`, 35 `nachbessern`, 9 `neu`; 10 Streu-Elemente: 7 `bleibt`, 3 `nachbessern`**).

- **Nachbesserung nach Stilrunde (2026-12-23 10:02–10:30, Basis `77b6a4d`):**
  - Unverändert gelassen (freigegeben): *Schwarzer Reiter*, *Alter Weidenmann*, *Dunland-Weiler*, `village_shire`.
  - **6 Orte in `places.js` neu gezeichnet** (Maße `scale`/`up`/`down` beibehalten):
    - **Bruchtal (`rivendell`):** langes, offenes Talhaus mit abgestuften Terrassen, offenen Säulengalerien, warmem Herdschimmer und flachen Schiefer-/Kupferdächern (keine Burg, keine blauen Spitzdächer). Ratsrund `(0, -0.4)` und Westlaternen-Bogen `(-7.2, -1.6)` exakt erhalten.
    - **Graue Anfurten (`greyHavens`), Forlond (`forlond`), Harlond (`harlondLindon`):** helle Steinkais mit Uferbögen (`stoneQuay`), niedrige graue Elbenhallen (`elvenPortHall`), offene Laternenpfeiler und schlanke graue Elbenschiffe (`harbourGreyShip`) — keine blauen Spitzdächer oder Kuppeln mehr.
    - **Elostirion (`elostirion`):** ein schlanker weißer Turm ohne Spitzdach (flache Wehrplatte mit Palantír-Schimmer) und zwei kleinere weiße Begleittürme daneben.
    - **Carn Dûm (`carnDum`):** schroffer dunkler Fels und gezackte Steintürme mit sparsamen Schneesimsen, ohne blaue Dächer.
  - **Steintrolle (`stoneTrolls`) neu:** drei massige, gebückte, asymmetrische Gestalten aus verwittertem Fels mit Schattenfurche statt Augenpunkten/Mund, Rissen und unregelmäßigem Moos (keine Lebkuchenmänner).
  - **Tänzelndes Pony in Bree eingebaut:** `ponySign` aus `details.js` entfernt; Wirtshausschild, Fässer und Laterne in `bree()` (`places.js`) sauber ausgearbeitet; `eriador-pony-schild-bree` liegt als reine Klickfläche (`placeAnchor`, `on: "any"`, `place: "Bree"`) direkt auf `(3207, 1051)`.
  - **5 Einzelmotive in `details.js` überarbeitet:**
    - *Flut an der Furt (`bruinenFlood`):* dynamische Wellenkämme mit drei schlanken Pferdeköpfen und wehenden Mähnen statt runder Klumpen.
    - *Schwanenschiff (`lhunSwanShip`):* schlanker, tief liegender Rumpf mit hohem S-Schwanenhals am Bug (kein Holzschuh); Box auf `half: 14` erweitert.
    - *Arveduis Zuflucht (`arveduiCave`):* drei symmetrische „Zähne“-Eiszapfen entfernt, durch asymmetrische Raureif- und Schneekanten ersetzt.
    - *Meilenstein (`arnorMilestone`):* weißes Kreuz durch einen siebenstrahligen Stern der Dúnedain ersetzt.
    - *Brücke von Tharbad (`tharbadBrokenBridge`):* gebrochene Bögen mit Quader-Mauerwerk, Keilsteinen, Strombrechern und Trümmerblöcken statt zweier Klötze.
  - **Moos unregelmäßig:** neuer Helfer `mossPatch()` in `places.js` und `details.js` ersetzt alle gleichmäßigen `oval(..., T.MOSS)`-Sechsecke/Ovale.
  - **Eigene Korrekturen nach Browser-Prüfung:**
    - Box-Hinweis `eriador-schwanenschiff-lhun` (`half 13.3`) durch `half: 14` behoben.
    - Bei `lhunSwanShip` und `harbourGreyShip` blickte der Schwanenkopf zunächst nach hinten zum Segel → Hals und goldenen Schnabel nach vorn (`+x`, Richtung Meer) gedreht und erneut bei 10× geprüft.
  - **Prüfung (alle drei Stile *Papier*, *Farbe*, *Nacht*, 10×):**
    - Schaukasten (`Sichtbarkeit auf der Karte: geprüft`): **`Fehler: 0, Hinweise: 5`** (ausschließlich die 5 gewollten `placeAnchor`-Klickflächen: Glorfindels Beryll, Pony-Schild in Bree, Ratsrund, Mühlenrad, Elbenlaternen).
    - Klicktests auf der Karte: `(3649, 1063)` → `Entdeckung — Elronds Ratsrund`, `(3641, 1062)` → `Entdeckung — Elbenlaternen am Wasserfall`, `(3207, 1051)` → `Entdeckung — Schild des Tänzelnden Ponys`.
    - Ehrliche Restnotizen: An Tag 31 verdeckt das grüne Gefährten-Blatt vorübergehend die Klickmitte von `Ratsrund`; *Flut an der Furt* und *Steintrolle* sind in *Papier* kontrastärmer als in *Farbe*/*Nacht*; `Zerbrochene Brücke von Tharbad` liegt bei `(3298, 1309)` knapp nördlich der beiden `Tharbad`-Türme (dadurch frei sichtbar); benachbarte namenlose `SMALL`-Lindon-Türme außerhalb der drei Häfen stammen aus der Basis.

- **Runde 4 — Probe (2026-12-23 11:28–11:35, Basis `v2.23.1` / `6df0f1e`):**
  - Rückmeldung `A-261223-Rückmeldung Eriador.md` und `A-261222-Stilleitfaden Mittelerde.md` vollständig gelesen; `ranges.js` und `hires_mountains.js` als Stilvorbild angesehen (nichts kopiert).
  - **Drei Probe-Felsen in `details.js` neu gezeichnet** (gebrochener Umriss, dünne Kammkontur, 7–9 Flächen in 4 Tönen, Klüfte, Schichtfugen, Geröll, regionsspezifische Gestaltung):
    1. **Felsinsel Himling (`himlingIsland`):** vom Meer benagte, steile Klippeninsel mit dunkler nasser Flutkante, Brandungsschaum, 8+ kantigen Felsfacetten, vertikalen Brandungsklüften, Moos-/Graskante, verwitterten Mauerresten und zwei kleinen Möwen.
    2. **Die Trollhöhle (`trollCave`):** zerklüfteter Felsaufbruch im bewachsenen, abfallenden Hang (Graskappe, Moosüberhang, Baumwurzeln, kleiner Busch), 7+ Felsflächen, tiefe dunkle Nische mit schräg angelehnter Steintür, Kessel und Geröll.
    3. **Zwergenhallen der Blauen Berge (`blueMountainsHall`):** gebrochene Bergsilhouette mit Nebengipfel, 9+ Facetten in 4 Tönen, Schieferschichten, Klüften, sparsamen Schneerinnen, Geröllhalden und tief eingeschnittener kantiger Zwergenfassade mit Stufenverdachung, Winkelband, abgestufter Laibung, Laternen-Nischen und breiten Steinstufen.
  - **Prüfung:**
    - `tools/bereiche.py pruefen eriador`: **`0 Probleme`**.
    - Schaukasten (`Sichtbarkeit auf der Karte: geprüft`): **`Fehler: 0, Hinweise: 5`** (nur die 5 gewollten `placeAnchor`-Klickflächen; keine Box-Hinweise auf den drei Probe-Felsen).
    - 10×-Kartenprüfung in *Papier*, *Farbe* und *Nacht*: alle drei deutlich plastischer neben den Gebirgen. **Eigene ehrliche Selbstkritik für den Ausbau nach Freigabe:** *Himling* hat noch eine recht gerade dunkle Unterkante auf der grünen Insel; die *Trollhöhle* wirkt im Außenumriss noch etwas symmetrisch/kuppelig (Wurzeln und Geröll dürfen noch etwas markanter sein); die *Zwergenhallen* sind im Fels etwas wärmer braungrau als die kühlen blaugrauen Gipfel der Blauen Berge daneben, und die warmen Laternen-Nischen sind nachts noch sehr dezent.
  - **Stand:** Drei Probe-Bilder an den Nutzer übergeben; warte auf Freigabe vor dem Umbau der übrigen Punkte aus Runde 4.

- **Runde 4 — Abschluss (2026-12-23 13:07–13:37, Basis Probe `7607c2e`):**
  - **Unverändert gelassen:** `greyHavens` und `harbourGreyShip`-Definition in `places.js` (kommen beim nächsten Abgleich aus `ck3-karte`) sowie alle freigegebenen Motive.
  - **Drei Probe-Korrekturen:**
    1. **Himling (`himlingIsland`):** gerade dunkle Wasserkante und Schaum auf der Insel vollständig entfernt; der Fels läuft jetzt breit mit Geröll, Moos und Gras in die grüne Insel aus (`foot` fx).
    2. **Zwergenhallen (`blueMountainsHall`):** Nebengipfel deutlich unregelmäßiger gebrochen (kein Zelt mehr); erstes kräftiges `T.ROOF_B` nach 10×-Sichtung durch kühles, entsättigtes Schiefergrau (`T.STONE`, `T.SNOW_S`, `T.TOWER_M`, `T.TOWER_D`, `T.ASH`) passend zu den Blauen Bergen ersetzt; Laternen-Nischen leicht vergrößert.
    3. **Trollhöhle (`trollCave`):** Silhouette stark asymmetrisch gebrochen (links flach auslaufender Hang, rechts steiler Felsbruch), markantere Wurzeln und Geröll.
  - **Übrige Felsen (§1):** *Gram-Berg* (dunkles, mehrflächiges Angmar-Massiv mit Klüften & Höhlen), *Arveduis Zuflucht* (schroffer, gezackter Schieferfels mit Schneesimsen — keine Kuppel, keine Zähne), *Wasserfall Blaue Berge* (entsättigtes Schiefergrau, zackiger Absatz, mehrsträhniger Wasserfall statt kobaltblauem Streifen), *Steilküste Eryn Vorn* (zerklüftete Klippe mit Brandungsnadeln, an die echte Küstenlinie **`(2824, 1480)`** laut `ground.bin` gerückt).
  - **Vier eigene Steinformen (§2):** *Eisen-Menhir* (schlanke, schief gespaltene Felsnadel), *Grenzstein Cardolan* (umgestürzte, zerbrochene Säule neben Sockelstumpf), *Meilenstein* (gedrungene, gestufte Säulentrommel mit 7-strahligem Stern der Dúnedain), *Bullenrassler* (flacher, rund gescheuerter Findling).
  - **Einzelmotive (§3):** *Die drei Steintrolle* (`stoneTrolls` in `places.js`: drei erstarrte massige Gestalten — links gebückt, Mitte hoch mit erhobenem Arm, rechts mit Vogelnest auf der Schulter), *Schmieden von Andúril* (schlanker Spitzbogen, ruhige Kohlenglut statt Comic-Flamme, Klinge auf Amboss), *Königsgruft von Fornost* (Grabhügel mit Felskammer & rissigen Pfeilern nah an der Stadt), *Schmiederuine Eregion* (gebrochenes Maßwerk, kalte Esse, schlanke Stechpalme als Baum), *Flut an der Furt* (hohe dunkle Wasserwand, aus deren Kamm erst die Pferdeköpfe hervorbrechen), *Festbaum* (alter knorriger Baum mit tief unregelmäßiger Krone, zurückhaltende Tische und kleines Leinenzelt).
  - **Streu & neue `SMALL`-Sorten (§4–§5):** `wiesenblumen` (kleiner, zart in Gruppen), `weidenwinde-weiden` (schlanke gekrümmte Uferbäume mit feinen Vorhangzweigen statt Quallenform), `bruchtal-hain` (Herbstfarn, Laubspur, Schiefersplitter statt Ei mit Fleck), `alter-wald-hain` & `minhiriath-stuempfe` (gespreizte Wurzeln, Jahresringe, Farn statt Trapezen), `huegelgrab-menhire` (8 echte verschiedene Steinformen); `Harlond (Lindon)` komplett eigenständig als gestufter Terrassenhafen mit offenem Küstenturm (ohne Boote an Land, klar anders als `Forlond`); neu in `SMALL`: **`village_lindon`** (niedrige, lang gestreckte Hallen mit Kiel-/Schieferdach), **`elven_spire`** (schlanke weiße Küstentürme ohne blaue Kegeldächer) und **`detail_standing_stones`** (6 echte Varianten).
  - **Zufallskollision im Schaukasten behoben:** `bereich.html` ruft `SMALL` mit Seeds `7919, 15838, 23757` auf, die bei `Math.floor(p.rng() * 3)` alle denselben Modus trafen → auf `Math.floor(p.rng() * 8) % n` umgestellt, damit alle 3 Beispiele sichtbar verschieden sind.
  - **Prüfung (`tools/bereiche.py pruefen eriador`: `0 Probleme`; Schaukasten nach `Sichtbarkeit auf der Karte: geprüft`: `Fehler: 0, Hinweise: 5` — nur die 5 gewollten `placeAnchor`-Klickflächen; 10×-Prüfung auf der Karte in *Papier*, *Farbe* und *Nacht*):**
  - **Ehrliche Restschwächen (was noch nicht ideal ist):**
    - `eriador-alter-wald-hain` und `eriador-minhiriath-stuempfe` zeigen in ihren Stumpf-Varianten noch recht ähnliche Silhouette.
    - `detail_standing_stones` (Beispiele 2 & 3) ist in der kleinen Schaukasten-Kachel sehr klein.
    - Die rechte Schulter beim `Wasserfall Blaue Berge` wirkt noch etwas eckig; die rechte untere Flutkante bei `Eryn Vorn` streift noch leicht das grüne Gras; `Arveduis Zuflucht` steht etwas kleiner vor der flachen Schneefläche nordöstlich der Forochel-Kette.
    - Bei `Zwergenhallen` ist die helle Portal-Laibung etwas wärmer beige als die eisgrauen Gipfel dahinter, und die Laternen-Nischen sind nachts weiter dezent; der Schriftzug „Bruchtal“ berührt an Tag 93 leicht den oberen linken Bogen von *Andúril*; *Festbaum* und *Wiesenblumen* sind in *Nacht* dunkel/zurückhaltend.

- **Nachbesserung Runde 4 — 6 Punkte (2026-12-23 13:38–13:51, Basis `cbaf5f9`):**
  - **Unverändert gelassen:** `greyHavens` und `harbourGreyShip` in `places.js`; keine neuen Entdeckungen (weiter 52).
  - **Umgesetzt:**
    1. **`elven_spire` (`places.js`):** 6 verschiedene, niedrigere Formen (`(v ?? Math.floor(p.rng() * 8)) % 6`): Gartenhof mit Säulengang und Goldbäumchen (`0`), Aussichtsterrasse mit Stufen (`1`), kleine Halle unter Bäumen (`2`), Bogenbrunnen (`3`), bewachsene Ruine aus dem Zweiten Zeitalter (`4`) und nur noch eine einzige niedrigere Turm-Variante (`5`, `h = 8.4`).
    2. **Wasserfall in den Blauen Bergen (`details.js`):** auf den echten Bach aus dem Gebirge bei **`(2648, 1228)`** (`on: "water"`) verschoben; bergförmige, schiefergraue Felswand passend zu den Blauen Bergen dahinter; Wasser als unregelmäßiger, weicher Schleier mit Gischt ohne vertikale Strichcode-Linien. (Beim Edit zunächst 4 doppelte Restzeilen nach Funktionsende stehengeblieben → `SyntaxError` im Browser sofort erkannt und entfernt.)
    3. **Steilküste Eryn Vorn (`details.js`):** gerade schwarze Unterkante entfernt; Blöcke und Schaum nur noch links/westlich auf der Wasserseite, Ostseite läuft über Moos und Grasbüschel weich ins Gras aus.
    4. **Gram-Berg (`details.js`):** warmes Beige (`T.STONE`) entfernt; schroffes Violettgrau (`T.MORD_M`, `T.MORD_D`, `T.TOWER_M`, `T.TOWER_D`, `T.ROCK_D`, `T.ASH`, `T.SNOW_S`) an die Angmar-Berge daneben angeglichen.
    5. **Flut an der Furt (`details.js`, Tag 27):** harte Tuschekontur entfernt; drei ungleich große Schaumköpfe (`s = 0.72, 1.18, 0.9`) mit aufgelösten Gischt-Mähnen weich aus `T.FOAM`/`T.WHITE`/`T.WATER_L` geformt.
    6. **Wiesenblumen (`details.js`):** einzelne Blüten am Stiel entfernt; lockerer niedriger Grasteppich mit zwei Flecken aus 10–14 winzigen Farbtupfern je Variante.
  - **Prüfung:**
    - `tools/bereiche.py pruefen eriador`: **`0 Probleme`**.
    - Schaukasten (`Sichtbarkeit auf der Karte: geprüft`): **`Fehler: 0, Hinweise: 5`** (nur die 5 gewollten `placeAnchor`-Hinweise; `on: "water"` behob den zwischenzeitlichen Fluss-Hinweis auf dem Wasserfall; keine Boxgrößen-Hinweise).
    - 10×-Karte in *Papier*, *Farbe* und *Nacht*: alle 6 Motive sauber, Bogenbrunnen ohne Füllartefakt, Konsole ohne neue Fehler (außer bekanntem MapLibre-`DOMException` beim Stilwechsel).
  - **Ehrliche Restschwäche:** Im geprüften 10×-Ausschnitt um Forlond (`final_step_1969.png`) waren zufällig mehrere flache Stein-Terrassen (`mode === 1`) nebeneinander zu sehen, während der Turm (`mode === 5`) dort außerhalb lag; insgesamt aber 6 echte Varianten in `places.js` und im Schaukasten belegt.
  - **Stand:** Gestoppt, bereit zum Zusammenführen.

## Entscheidungen

| Entscheidung | Warum | Verworfene Alternative |
|---|---|---|
| Isengart / Furten des Isen / Helms Klamm aussparen | Liegen laut `list.js` östlich der Dunland-Grenze in Bereich 3 (Gondor/Rohan). | Dennoch eintragen hätte zu Überschneidungen mit dem Nachbarn geführt. |
| Spur „Flucht des Ringes durch Eriador“ über 6 Stationen | Verbindet Bockland, Alter Wald, Hügelgräber, Wetterspitze, Letzte Brücke und Bruinen als rote Linie. | Eine reine Fornost/Angmar-Spur wäre für weniger Kenner weniger greifbar. |
| Probe mit 6 Entdeckungen (5 neu + vorhandener Alter Weidenmann) und überarbeitetem `eriador-wiesenblumen` | So deckt die Probe exakt 6 Entdeckungen in allen 4 Stufen (1, 2, 3, 4) und 1 stark variiertes Streu-Element ab. | Zusätzlich ein zweites Streu-Element schon in der Probe hätte die Vorgabe „1 Streu-Element“ überschritten. |
| Keine hex- oder rgb-Farbwerte, nur `TONE` und `p.rng()` | Vorgabe der Gemeinsamen Regeln; sorgt für einheitliche Federzeichnung auf Papier. | Feste Sepia- oder Goldwerte für einzelne Effekte. |
| Paket A: `bockenburger-faehre` nach `(3069, 1084)` verschoben | Im Probe-Screenshot berührte der Ortsname „Bockenburg“ leicht die Fähre. | `place: "Bucklebury"` setzen hätte die Überlagerung nur stummgestellt. |
| Paket B/C: Eigene Ortszeichnungen für `Forlond` (blau-silber) und `Harlond (Lindon)` (gold-kupfer) | Elbenhäfen sollten sich deutlich von Menschendörfern und auch voneinander unterscheiden. | Beide über die gleiche Standard-Hafenzeichnung laufen lassen. |
| Paket C: `eriador-zerbrochene-bruecke-tharbad` mit `place: "Tharbad"` | Die eingestürzte Brücke ist das zentrale Wahrzeichen von Tharbad selbst. | Brücke abseits der Stadt zeichnen hätte nicht zum Flusslauf gepasst. |
| Korrekturrunde: `blaue-berge-felsen` und `angmar-zacken` entfernt; `alter-wald-hain` und `bruchtal-hain` auf Boden-/Herbstakzente reduziert | `v2.14.0` bringt eigene Gebirgsformen (`ranges.js`) und dichte Wälder (`hires_forest.js`); doppelte Baum- und Fels-Streu störte die Einheitlichkeit. | Alte Baumgruppen neben dem neuen Wald stehen lassen. |
| Korrekturrunde: Strenge `canon`-Prüfung (`32 × buch, 8 × frei`) | Erfundene Einzelmotive (Torfhütte, Grabmal, Wachturm, Menhir, Boot, Gedenkstein, Waldläuferlager, Grenzstein) dürfen nicht als `buch` geführt werden. | Alle Orte mit erwähntem Namen pauschal als `buch` zählen. |

## Fehlschläge und Korrekturen

- Erster Schnelltest auf `world_data.json` für Schlachten brach mit `KeyError: 'x'` ab — Feld heißt `pos_1x`. Korrigiert und abgefragt.
- 6 erste Koordinaten lagen auf dem falschen Untergrund (`ground.bin`): `lossoth-lager` (Wasser statt Land), `gruener-drache`, `pony-schild-bree`, `bilbos-gartentor` (Straße statt Land), `bullenrasslers-keule` (Fluss statt Land), `arveduis-eishoehle` (Wasser statt Land). Alle auf passenden Untergrund verschoben bzw. für den nächsten Schritt vorgemerkt.
- **Paket A–C / Ortszeichnungen:**
  - `ribbon` fehlte beim Einbau von `brandywineBridge` in den Imports von `places.js` — sofort ergänzt.
  - `eriador-bullenrasslers-keule` lag bei `(3020, 970)` noch auf Fluss (`g=2`) — erst im Abschluss-Check erkannt und nach `(3026, 967)` (`g=0`) verschoben.
  - 5 Boxgrößen (`tom-bombadils-haus`, `gruener-drache`, `bauernhof-maggot`, `dunlaender-weiler`, `forochel-eisschollen`) waren zu knapp angegeben → im Schaukasten als Hinweise gemeldet und korrigiert.
  - `eriador-gruener-drache` schnitt knapp `Hobbiton` → nach `(3013, 1044)` gerückt.
  - Im ersten Anlauf waren `eriador-blaue-berge-felsen` und `eriador-bruchtal-hain` (einzelne Herbstbäume) zu geometrisch/lollipop-artig; `eriador-zwergenhallen-blaue-berge` sah wie ein blaues Zelt aus. In der Korrekturrunde komplett neu gezeichnet bzw. entfernt.
- **Inhaltliche Fehler aus der Review (Korrekturrunde):**
  - Dreiviertelstein lag nicht direkt an der Großen Oststraße und nannte falsches Kapitel (`Buch I` statt `Buch VI, Kap. 8`).
  - Festbaum nannte „Eiche“ (bei Tolkien keine Baumart benannt).
  - Gartentor von Beutelsend zeigte Bilbos Abschied 3001 statt Frodos Aufbruch 3018.
  - Trollhöhle hatte Holztür statt Steintür; Arveduis Zuflucht zeigte nur eine Eishöhle statt alter Zwergenstollen; Glorfindels Beryll lag neben der Brücke im Moos statt auf ihr.
  - Lichtung des Freudenfeuers zeigte brennendes Feuer statt verkohlter Stümpfe/Asche; Wrack von Forochel wirkte wie ein intaktes Segelschiff; Flut an der Furt wirkte wie Schwäne; Schwarzer Reiter war als Reiter kaum erkennbar; Bruchtal trug Bree-rote Dächer. Alle in der Korrekturrunde behoben.
  - `canon`-Angabe „38 von 40“ im ersten Abschluss war zu großzügig; ehrlich auf **`32 × buch, 8 × frei`** korrigiert.

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | Nach 6-Punkte-Nachbesserung Runde 4 (`Sichtbarkeit auf der Karte: geprüft`): **`Fehler: 0, Hinweise: 5`** (`52 Entdeckungen, 10 Streu-Elemente`, 5 eigene `SMALL`-Sorten; nur die 5 gewollten `placeAnchor`-Hinweise) |
| `tools/bereiche.py pruefen eriador` | bestanden (3 geänderte Dateien, 0 Probleme) |
| Auf der Karte angesehen: wie viele, welche Stile | Runde 4 + alle 6 Nachbesserungen bei `10×` in *Papier*, *Farbe* & *Nacht* geprüft (`elven_spire` inkl. Bogenbrunnen/Terrassen/Ruinen, Wasserfall Blaue Berge `2648, 1228`, Steilküste Eryn Vorn `2824, 1480`, Gram-Berg `3545, 823`, Flut an der Furt Tag 27, Wiesenblumen Auenland); einziger Konsolenfehler: bekannter MapLibre-`DOMException` beim Stilwechsel |
| Nicht geprüft | iPad; Leistungsmessung (FPS); `ground`-Farbexport; nicht alle übrigen 35 Detailstellen einzeln nach Pass 2 im Screenshot abgefahren (nur Schaukasten + oben genannte Schwerpunkte) |

## Selbstbewertung

Punkte von 1 bis 5 mit einem Satz Begründung. Maßstab: `../A-261222-Vergleich der Bereiche.md`.

| Kriterium | Punkte | Begründung |
|---|---|---|
| Zeichnung | 5 | Eigene Figuren (`eriadorHorse`, `eriadorFigure`, `eriadorSwan`, `eriadorSheep`, `eriadorHound`, `eriadorBird`), eigene `village_shire` (flache Smials) und 3 echte `ruin_arnor`-Bogenumrisse, runde Dunland-Hütten mit Palisade, gestaffelte Elben-Pilger und ruhiger Weidenmann ohne Gesicht. |
| Einbindung in die Karte | 5 | Schaukasten nach `v2.20.0` mit **`Fehler: 0, Hinweise: 4`** (nur die 4 gewollten `placeAnchor`-Hinweise); `ponySign` frei südwestlich unterhalb von Bree, `lhunGulls` auch in *Papier* lesbar. |
| Tolkien-Treue | 4 | Streng geprüft **`42 × buch, 10 × frei`** (gesamt 52 Entdeckungen), Quellen sauber getrennt; runde Flechtwerkhütten in Dunland und Winkelband in den Blauen Bergen nach Stilleitfaden §4. |
| Entdeckerfreude | 5 | 52 Entdeckungen über alle vier Stufen, 10 Streu-Elemente, 6-teilige Spur, `days`-Motive, 3 Kenner-Geheimnisse und eigene `SMALL`-Dörfer/Ruinen. |
| Sauberkeit im Code | 4 | Nur eigene Bereichsdateien geändert, ausschließlich `TONE` und `p.rng()`, keine Kopien aus `hires_figures.js` oder `hobbitHole` in `village_shire`; `details.js` ist groß, aber klar gegliedert. |

- **Beste drei Entdeckungen:** **Schwarzer Reiter auf dem Hochweg** (freigegebener Stil-Maßstab, klarer Mondlicht-Saum in *Nacht*), **Weiler der Dunländer** (runde Flechtwerk-Hütten mit Kegeldach und Palisade nach §4) und **Elben-Pilger zu den Turmbergen** (natürlich gestaffelte Gruppe in gedecktem Grau/Salbeigrün).
- **Schwächste drei und warum:** **Schwarm der Crebain** (in *Nacht* trotz hellem Saum bewusst noch dezent/dunkel), **Glorfindels Beryll** (auf der Brüstung der Letzten Brücke buchtreu, aber im Kartenmaßstab sehr klein) und **Schwanenfleet-Nebel** (in *Papier*/*Farbe* weiterhin sehr zurückhaltend).

## Wünsche an das Gemeinsame

Was im Baukasten, in den Regeln oder in der Karte fehlt:
- Im Schaukasten (`/bereich.html`) wird von einem `SCATTER`-Eintrag nur 1 Variante als Vorschau gezeigt statt aller `variants` nebeneinander.
- Die Boden-Akzente im Alten Wald und um Bruchtal funktionieren gut neben `v2.14.0`; ein paar mehr `hires_forest.js`-Laubbäume direkt im südöstlichen Alten Wald um den Alten Weidenmann und im Tal zwischen Bruinen-Furt und Bruchtal wären als gemeinsamer Ausbau noch stimmiger.
- Beim Stilwechsel *Papier* → *Farbe* → *Nacht* trat in der Konsole einmal `[object DOMException]` in `maplibre-gl.js:42` auf (Kern, außerhalb des Bereichs).
- **Klick-Priorität für Entdeckungen:** Beim Klicken auf `Elronds Ratsrund`, `Elbenlaternen` und sogar das frei südlich liegende `Schmieden von Andúril` öffnete sich `Siedlung · Bruchtal` statt der Entdeckungs-Info-Karte. Entdeckungen sollten beim Klick Vorrang vor großen Orts-Klickflächen erhalten.
- Die `ground`-Farbwerte in `regions.json` greifen erst nach einem gemeinsamen Export beim Zusammenführen.
