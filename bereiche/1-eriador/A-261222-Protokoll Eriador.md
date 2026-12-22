# Protokoll Bereich 1: Eriador

Während der Arbeit führen. Jedes „(ausfüllen)“ ersetzen, sonst schlägt die Prüfung an. Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Gemini Helium (High) (Antigravity) | 2026-12-22 21:45 | laufend | 100 % |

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
- **Verteilung nach Stufen:** Stufe 1: 5 · Stufe 2: 10 · Stufe 3: 13 · Stufe 4: 12 (gesamt 40). `days`: 6 Einträge. `canon: "frei"`: geplant 1–2 (höchstens 8).
- **Grenzkontrolle:** Isengart, Furten des Isen und Helms Klamm liegen laut `web/js/areas/list.js` bereits im Bereich Gondor/Rohan und werden nicht angerührt. Bruchtal (3648, 1055) liegt in Eriador.

| Geplante Entdeckung | Stufe | Quelle | gebaut? |
|---|---|---|---|
| `eriador-schwanenschiff-lhun` | 1 | buch: HdR, Anhänge / Buch VI, Kap. 9 | nein |
| `eriador-schiffswrack-forochel` | 1 | buch: HdR, Anhang A, I.iii | Probe |
| `eriador-lossoth-lager` | 1 | buch: HdR, Anhang A, I.iii | nein |
| `eriador-bruinen-flut` (`days: [26, 29]`, `place: "Ford of Bruinen"`) | 1 | buch: HdR, Buch I, Kap. 12 | ja |
| `eriador-zwergenhallen-blaue-berge` | 1 | buch: HdR, Anhang A, III | nein |
| `eriador-alter-weidenmann` | 2 | buch: HdR, Buch I, Kap. 6 (Bestand) | Probe |
| `eriador-bockenburger-faehre` | 2 | buch: HdR, Buch I, Kap. 5 | ja (3069, 1084) |
| `eriador-tom-bombadils-haus` | 2 | buch: HdR, Buch I, Kap. 7 | ja |
| `eriador-huenengrab-huegelgraeber` | 2 | buch: HdR, Buch I, Kap. 8 | ja |
| `eriador-schwarzer-reiter-hochweg` (`days: [1, 5]`) | 2 | buch/film: HdR, Buch I, Kap. 3 | ja |
| `eriador-gruener-drache` (`place: "Bywater"`) | 3 | buch: HdR, Buch I, Kap. 2 | ja |
| `eriador-bauernhof-maggot` | 3 | buch: HdR, Buch I, Kap. 4 | ja |
| `eriador-hoher-hag` | 3 | buch: HdR, Buch I, Kap. 5–6 | ja |
| `eriador-lichtung-freudenfeuer` | 3 | buch: HdR, Buch I, Kap. 6 | ja |
| `eriador-muehlenrad-sandyman` (`place: "Hobbiton"`) | 4 | buch: HdR, Buch I, Kap. 2 | ja |
| `eriador-bilbos-gartentor` (`place: "Hobbiton"`, `days: [0, 30]`) | 4 | buch: HdR, Buch I, Kap. 1–2 | ja |
| `eriador-gildors-feuerstelle` (Geheimnis 2) | 4 | buch: HdR, Buch I, Kap. 3 | ja |
| `eriador-waldlaufer-lager-gruenweg` | 2 | frei: passend zu Dúnedain-Wachen in HdR Anhang A | ja |
| `eriador-elbenschmiede-eregion` | 2 | buch: HdR, Buch II, Kap. 4 / Anhänge | nein |
| `eriador-dunlaender-weiler` | 2 | buch: HdR, Anhang A / F | nein |
| `eriador-nenuial-boot` | 2 | buch: HdR, Anhang A, I.iii (Annúminas/Nenuial) | nein |
| `eriador-zerbrochene-bruecke-tharbad` | 2 | buch: HdR, Nachrichten aus Mittelerde | nein |
| `eriador-dreiviertelstein` | 3 | buch: HdR, Prolog & Buch I, Kap. 3 | Probe |
| `eriador-festbaum-hobbingen` (`place: "Hobbiton"`) | 3 | buch: HdR, Buch I, Kap. 1 | Probe |
| `eriador-pony-schild-bree` (`place: "Bree"`) | 3 | buch: HdR, Buch I, Kap. 9 | ja |
| `eriador-mueckenwasser-huette` | 3 | buch: HdR, Buch I, Kap. 11 | ja |
| `eriador-nazgul-lager-wetterspitze` (`days: [12, 16]`) | 3 | buch: HdR, Buch I, Kap. 11 | ja |
| `eriador-ratsrund-bruchtal` (`place: "Rivendell"`) | 3 | buch: HdR, Buch II, Kap. 2 | ja |
| `eriador-trollhoehle` | 3 | buch: Der Hobbit, Kap. 2 | ja |
| `eriador-wachturm-amon-sul-vorposten` | 3 | buch: HdR, Anhang A, I.iii | ja |
| `eriador-koenigsgruft-fornost` | 3 | buch: HdR, Anhang A, I.iii | ja |
| `eriador-elbenlaternen-bruchtal` (`place: "Rivendell"`) | 4 | buch: HdR, Buch II, Kap. 1 | ja |
| `eriador-elbenschmiede-anduril` (`place: "Rivendell"`, `days: [80, 96]`) | 4 | buch: HdR, Buch II, Kap. 3 | ja |
| `eriador-crebain-schwarm-eregion` (`days: [105, 111]`) | 4 | buch/film: HdR, Buch II, Kap. 3 | nein |
| `eriador-schwaene-schwanenfleet` | 4 | buch: HdR, Nachrichten aus Mittelerde | nein |
| `eriador-glorfindels-beryll` (Geheimnis 1) | 4 | buch: HdR, Buch I, Kap. 12 | Probe |
| `eriador-bullenrasslers-keule` (Geheimnis 3) | 4 | buch: Der Hobbit, Kap. 1 | ja |
| `eriador-arveduis-eishoehle` | 4 | buch: HdR, Anhang A, I.iii | nein |
| `eriador-angmar-rune-menhir` | 4 | buch: HdR, Anhang A, I.iii | nein |
| `eriador-arnor-grenzstein-minhiriath` | 4 | frei: Grenzmarke Cardolans am alten Nordreich-Weg | nein |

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

## Entscheidungen

| Entscheidung | Warum | Verworfene Alternative |
|---|---|---|
| Isengart / Furten des Isen / Helms Klamm aussparen | Liegen laut `list.js` östlich der Dunland-Grenze in Bereich 3 (Gondor/Rohan). | Dennoch eintragen hätte zu Überschneidungen mit dem Nachbarn geführt. |
| Spur „Flucht des Ringes durch Eriador“ über 6 Stationen | Verbindet Bockland, Alter Wald, Hügelgräber, Wetterspitze, Letzte Brücke und Bruinen als rote Linie. | Eine reine Fornost/Angmar-Spur wäre für weniger Kenner weniger greifbar. |
| Probe mit 6 Entdeckungen (5 neu + vorhandener Alter Weidenmann) und überarbeitetem `eriador-wiesenblumen` | So deckt die Probe exakt 6 Entdeckungen in allen 4 Stufen (1, 2, 3, 4) und 1 stark variiertes Streu-Element ab. | Zusätzlich ein zweites Streu-Element schon in der Probe hätte die Vorgabe „1 Streu-Element“ überschritten. |
| Keine hex- oder rgb-Farbwerte, nur `TONE` und `p.rng()` | Vorgabe der Gemeinsamen Regeln; sorgt für einheitliche Federzeichnung auf Papier. | Feste Sepia- oder Goldwerte für einzelne Effekte. |

## Fehlschläge und Korrekturen

- Erster Schnelltest auf `world_data.json` für Schlachten brach mit `KeyError: 'x'` ab — Feld heißt `pos_1x`. Korrigiert und abgefragt.
- 6 erste Koordinaten lagen auf dem falschen Untergrund (`ground.bin`): `lossoth-lager` (Wasser statt Land), `gruener-drache`, `pony-schild-bree`, `bilbos-gartentor` (Straße statt Land), `bullenrasslers-keule` (Fluss statt Land), `arveduis-eishoehle` (Wasser statt Land). Alle auf passenden Untergrund verschoben bzw. für den nächsten Schritt vorgemerkt.

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | Probe: Fehler 0, Hinweise 0 (Abschluss offen: `(ausfüllen)`) |
| `tools/bereiche.py pruefen eriador` | Probe: 2 eigene Dateien, keine Farb-/Zufallsfehler (Protokoll: 13 offene Endfelder) |
| Auf der Karte angesehen: wie viele, welche Stile | Probe: alle 6 Entdeckungen + Streu-Element in Papier & Farbe (im Schaukasten auch Nacht) |
| Nicht geprüft | iPad; übrige 34 Entdeckungen noch nicht gebaut |

## Selbstbewertung

Punkte von 1 bis 5 mit einem Satz Begründung. Maßstab: `../A-261222-Vergleich der Bereiche.md`.

| Kriterium | Punkte | Begründung |
|---|---|---|
| Zeichnung | (ausfüllen) | |
| Einbindung in die Karte | (ausfüllen) | |
| Tolkien-Treue | (ausfüllen) | |
| Entdeckerfreude | (ausfüllen) | |
| Sauberkeit im Code | (ausfüllen) | |

- Beste drei Entdeckungen: (ausfüllen)
- Schwächste drei und warum: (ausfüllen)

## Wünsche an das Gemeinsame

Was im Baukasten, in den Regeln oder in der Karte fehlt:
- Im Schaukasten (`/bereich.html`) wird von einem `SCATTER`-Eintrag nur 1 Variante als Vorschau gezeigt statt aller `variants` nebeneinander.
- Beim Stilwechsel *Papier* → *Farbe* trat in der Konsole einmal `[object DOMException]` in `maplibre-gl.js:42` auf (Kern, außerhalb des Bereichs).
- (ausfüllen)
