# Protokoll Paket Landschaft

Während der Arbeit führen. Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Gemini Helium (High) (Antigravity) | 2026-12-23 14:49 | 2026-12-23 22:15 | Plan, Probe, Schritt 1 (korr.) & Schritt 2 (alle 10 Streu, 9/18 Entd.) |
| Gemini Helium (Medium) (Antigravity) | 2026-12-23 22:27 | 2026-12-24 00:26 | Korrekturen Schritt 2, Schritt 3 & Review-Überarbeitung auf v2.32.0 (5 Motive) |
| Claude Opus 5.6 (Claude Code) | 2026-12-24 09:20 | 2026-12-24 09:35 | Review-Korrekturen übernommen: 4 Motive neu gezeichnet, verschmierte Striche berichtigt |

## Plan

- **Leitidee für das Paket:** *Die stille Seite Mittelerdes* — Natur, Tiere, Bodenspuren und kleine Dörfer abseits der großen Schlachten, ernst und genau beobachtet wie Randskizzen eines reisenden Botanikers und Kartographen am Hof von Gondor. Leere Gegenden (Forodwaith, Braune Lande) bleiben sparsam, damit Weite und Ödnis spürbar sind. In Rhûn, Khand und Harad ausschließlich Natur, Tiere und Spuren — keinerlei Bauten.
- **Eigene Handschrift:**
  - Gestalterische Idee: *Schicht, Wind und Gebrauch* — asymmetrische Pflanzenbüschel aus gekrümmten Halmen statt Sternen oder Klecksen; Tiere aus ruhigem, schlankem Umriss und Haltung (ohne Punktaugen, ohne Gesichter, dünne Kontur); Bodenformen lösen sich weich ins Gelände auf (`fx({ foot })`, `tufts`, feine Risse/Sandfahnen).
  - Leitmotiv: eine leichte **West-nach-Ost-Windrichtung** (geneigtes Steppengras, schief gewachsene Schirmakazien, angewehte Schnee- und Sandfahnen), die alle leeren Gegenden unauffällig verbindet.
  - Verworfene Richtung: bunte Blütensterne, kreisrunde Oasen-Ringe und dichtes Vollpflastern der Braunen Lande oder Forodwaiths (widerspräche Tolkien).
  - Eigene Tierfiguren (neu in `web/js/pakete/landschaft/nature.js`, nicht aus `hires_figures.js` übernommen): Rentier, Steppenpferd, Kranich, Gazelle/Dromedar-Spur.
- **Vorgehen in Schritten:**
  1. Bestand auf `http://127.0.0.1:8783/` ansehen (Harad, Longbottom, Forodwaith, Braune Lande) und `ground.bin` prüfen.
  2. **Probe (3 Motive):** `landschaft-harad-schirmbaeume` (Streu-Element, 6 verschiedene Varianten), `landschaft-harad-oasenquelle` (Entdeckung aus dem fernen Süden, reine Natur-Oase ohne Bauten) und `Longbottom` (Auenland-Dorf in `PLACES` mit luftiger Tabakscheune/Trockendarre). Im Schaukasten und auf der Karte bei 10× in Papier, Farbe und Nacht prüfen, committen, drei Bilder an den Nutzer, auf Antwort warten.
  3. **Schritt 1 (ca. 8 Motive):** 5 Streu-Elemente (`forodwaith-schneewehen`, `forodwaith-rentiere`, `forodwaith-flechtenfels`, `minhiriath-heide`, `minhiriath-hecken`) + 3 Entdeckungen Forodwaith.
  4. **Schritt 2 (ca. 8 Motive):** 4 Streu-Elemente (`braune-lande-rinnen`, `ostebene-steppengras`, `rhun-kraniche`, `harad-termitenhuegel`) + 5 Entdeckungen (Minhiriath/Enedwaith 3, Braune Lande 2).
  5. **Schritt 3 (ca. 9 Motive):** übrige 9 Entdeckungen (Östl. Düsterwald 2, Rhûn/Khand 3, Harad 4).
  6. **Schritt 4 (10 `REDRAW`-Motive):** `rhovanion-elanor`, `klee`, `schilf`, `duerrhalm`, `seide`, `treibholz`, `erzhalde`, `passmale`, `eriador-crebain-schwarm-eregion`, `eriador-schwanenfleet-nebel`.
  7. **Schritt 5 (übrige 10 Dörfer in `PLACES`):** `Greenfields`, `Oatbarton`, `Brockenborings`, `Needlehole`, `Budgeford`, `Waymeet`, `Tuckborough`, `Pincup`, `Nobottle`, `Staddle`.
  8. Abschlussprüfung, Selbstbewertung, kurzer Bericht mit offenen Schwächen.
- **Zählung:** 10 neue Streu-Elemente · 18 neue Entdeckungen (`9 × buch, 9 × frei`, Obergrenze 9 eingehalten) · 10 `REDRAW`-Motive · 11 `PLACES`-Dörfer.

| Geplantes Motiv | Stufe | Quelle | gebaut? |
|---|---|---|---|
| **Streu (10):** `landschaft-forodwaith-schneewehen` | 2 | frei: Windwehen der Nordöde | gebaut (Schritt 1) |
| `landschaft-forodwaith-rentiere` | 2 | frei: Rentiere in der Nordöde (Lossoth: Anhang A, I.iii) | gebaut (Schritt 1) |
| `landschaft-forodwaith-flechtenfels` | 3 | frei: arktischer Felsbewuchs | gebaut (Schritt 1) |
| `landschaft-minhiriath-heide` | 3 | frei: Heideland nach Entwaldung (NaM) | gebaut (Schritt 1) |
| `landschaft-minhiriath-hecken` | 3 | frei: verwilderte Grenzhecken | gebaut (Schritt 1) |
| `landschaft-braune-lande-rinnen` | 3 | buch: ausgedörrter Boden, HdR Buch II, Kap. 9 | gebaut (Schritt 2) |
| `landschaft-ostebene-steppengras` | 3 | frei: weite Steppe östlich des Düsterwalds | gebaut (Schritt 2) |
| `landschaft-rhun-kraniche` | 3 | frei: Steppen- und Ufervögel in Rhûn | gebaut (Schritt 2) |
| `landschaft-harad-schirmbaeume` (**Probe**) | 2 | frei: Vegetation der heißen Savanne Harads | korrigiert (Gruppen) |
| `landschaft-harad-termitenhuegel` | 3 | frei: Landschaftselement des fernen Südens | gebaut (Schritt 2) |
| **Entdeckungen (18):** `landschaft-forodwaith-gletscherspalte` (`3620, 540`) | 2 | frei: Permafrost-Spalte in Forodwaith (Anhang A, I.iii) | korrigiert (Riss) |
| `landschaft-forodwaith-rentierzug` (`4380, 570`) | 1 | frei: Rentierzug in der Nordöde (Lossoth belegt, Tiere frei) | freigegeben |
| `landschaft-forodwaith-basaltfindling` (`4920, 520`) | 2 | frei: Eisige Nordöde Forodwaith (Anhang A, I.iii); Ersatz für Eiswall | gebaut (Schritt 3) |
| `landschaft-minhiriath-kahlhieb` (`3060, 1420`) | 2 | buch: Abholzung Minhiriaths, NaM | gebaut (Schritt 2) |
| `landschaft-enedwaith-salzsumpf` (`3235, 1555`) | 3 | buch: Küstenmarschen Enedwaiths, NaM | gebaut (Schritt 2) |
| `landschaft-minhiriath-wildwechsel` (`3320, 1410`) | 4 | frei: verlassener Wildwechsel & Karrenspur | gebaut (Schritt 2) |
| `landschaft-braune-lande-terrassen` (`4165, 1465`) | 2 | buch: Gärten der Entfrauen, HdR Buch III, Kap. 4 | gebaut (Schritt 2) |
| `landschaft-braune-lande-rissboden` (`4339, 1485`) | 3 | buch: Braune Lande, HdR Buch II, Kap. 9 | gebaut (Schritt 2) |
| `landschaft-ostebene-wildpferde` (`4440, 1360`) | 2 | frei: Steppenpferde östlich des Düsterwalds | gebaut (Schritt 3) |
| `landschaft-ostebene-birkensenke` (`4488, 1160`) | 3 | frei: feuchte Birkensenke in der Lichtung | überarbeitet (Review v2.32.0) |
| `landschaft-rhun-felstuerme` (`5660, 1830`) | 1 | frei: verwitterte Zeugenberge in Rhûn (baumfrei) | überarbeitet (Review v2.32.0) |
| `landschaft-rhun-kranichrast` (`5640, 1980`) | 3 | frei: rastende Kraniche in der Oststeppe | offen (Schritt 4 neu belegen) |
| `landschaft-khand-salzsteppe` (`5180, 2240`) | 2 | frei: Salzsenke in Khand (Anhang A belegt Khand nicht) | überarbeitet (`frei`, Review v2.32.0) |
| `landschaft-harad-oasenquelle` (**Probe**, `4360, 3140`) | 1 | frei: heiße Öden Harads belegt (HdR IV, 3–4); Quelle erfunden | korrigiert (`frei` + Papier) |
| `landschaft-harad-duenenkamm` (`4140, 2790`) | 2 | buch: Wüsten Harads, HdR Buch IV, Kap. 3 | geplant |
| `landschaft-harad-salzpfanne` (`4420, 4020`) | 1 | frei: ausgetrocknete Salzpfanne im fernen Süden | geplant |
| `landschaft-harad-baumriesen` (`4920, 3380`) | 2 | frei: alte Schirm-/Affenbrotbäume im Süden | geplant |
| `landschaft-harad-mumak-wechsel` (`4580, 4340`) | 3 | buch: Mûmakil des fernen Südens, HdR Buch IV, Kap. 3–4 | geplant |
| **`REDRAW` (10):** `rhovanion-elanor`, `klee`, `schilf`, `duerrhalm`, `seide`, `treibholz`, `erzhalde`, `passmale`, `eriador-crebain-schwarm-eregion`, `eriador-schwanenfleet-nebel` | 3–4 | Bestand aus Auftrag | geplant |
| **`PLACES` (11):** `Longbottom` (**Probe**, `3036, 1109`), `Greenfields`, `Oatbarton`, `Brockenborings`, `Needlehole`, `Budgeford`, `Waymeet`, `Tuckborough`, `Pincup`, `Nobottle`, `Staddle` | Ort | Bestand aus Auftrag (Auenland/Breeland) | korrigiert (`Longbottom`) |

## Verlauf

### 2026-12-23 14:49 — Bestandsaufnahme und Plan
- Pflichtdokumente gelesen (`AGENTS.md`, Paket-Regeln, Auftrag Landschaft, Stilleitfaden, Gemeinsame Regeln §1/3/4/8, `web/js/pakete/README.md`, `web/js/areas/README.md`), Server auf Port `8783` gestartet.
- Alle 11 Ziel-Dörfer in `world_data.json` lokalisiert, bestehende Entdeckungen in den 6 Zielgegenden erfasst (≥12 px Abstand gewahrt; `eriador-pfeifenkraut-langgrund` liegt bei `3022, 1126` ca. 22 px südwestlich von `Longbottom`), `ground.bin` für alle 18 geplanten Entdeckungen geprüft (zwei Punkte lagen auf Straße/Wasser und wurden direkt verschoben).
- Bestand auf der Karte bei 5× und 10× (*Farbe*) angesehen: Forodwaith ist fast leer weißgrau, Braune Lande und weite Teile Harads/Haradwaiths sehr offen; `Longbottom` liegt zwischen Nord-Süd-Straße, Bach mit zwei Brücken und dem Pfeifenkraut-Feld südwestlich.
- Vollständigen Plan mit 10 Streu-Elementen, 18 Entdeckungen (`9 × buch, 9 × frei`), 10 `REDRAW`-Motiven und 11 `PLACES`-Dörfern angelegt.

### 2026-12-23 15:13 — Probe (3 Motive) gebaut, korrigiert und geprüft
- Eigene Natur-Helfer in `web/js/pakete/landschaft/nature.js` (`windTufts`, `driftPatch`, `drawAcacia`, `drawDatePalm`) und die drei Probe-Motive in `web/js/pakete/landschaft/index.js` gebaut:
  1. **`landschaft-harad-schirmbaeume` (`SCATTER`, Stufe 2, 6 verschiedene Varianten):** windgebeugte Schirmakazien (West→Ost-Neigung, dünner Stamm, Astgabeln, flache geschichtete Laubetagen, Doppelbaum, Dornakazie, abgestorbener Seitenast, Sandrippe, dreikroniger Schattenbaum).
  2. **`landschaft-harad-oasenquelle` (`DETAILS`, `4360, 3140`, Stufe 1, `canon: "buch"`):** reine Natur-Oase ohne Bauten (Sandsteinrippe, Quellrinne, organisches Becken, drei ungleiche Dattelpalmen, Schilf, Akazie und Tierspuren im Sand). Klick-Test öffnet korrekt `Entdeckung · Felsenquelle in Harad`.
  3. **`Longbottom` (`PLACES`, `3036.3, 1108.7`):** zentrale, luftige Tabakscheune/Trockendarre mit Lüftungslamellen, hängenden Pfeifenkraut-Bündeln und First-Gaube unter tiefem Strohdach, flankiert von zwei flachen Hobbit-Smials im Hang, Fass und Holzzaun.
- **Prüfung nach Korrektur:**
  - `tools/pakete.py pruefen landschaft`: **`0 Probleme`**.
  - Schaukasten (`Sichtbarkeit auf der Karte: geprüft`): **`Fehler: 0, Hinweise: 0`**.
  - 10×-Kartenprüfung in *Papier*, *Farbe* und *Nacht*: alle drei Motive sauber, gut lesbar und ohne neue Konsolenfehler (nur bekannter MapLibre-`DOMException` beim Stilwechsel).
- **Ehrliche Restnoten für die nächste Runde:**
  - Hinter `landschaft-harad-oasenquelle` läuft noch eine bestehende flache Dünenlinie der Kartenbasis; die Tierspuren rechts sind bei 10× fein, aber erkennbar.
  - Die Rauchfahne des linken Smials in `Longbottom` berührt leicht die Krone eines Baums nördlich des Dorfes.
  - `landschaft-harad-schirmbaeume` wirkt auf Kartengröße bewusst ruhig und einheitlich oliv — die 6 Formen sind gut unterscheidbar, könnten in Schritt 2 ggf. noch leichtere Tonwertunterschiede vertragen.
- **Stand:** Drei saubere 10×-Bilder (`final_step_255.png`, `final_step_288.png`, `final_step_308.png`) an den Nutzer übergeben; warte auf Freigabe vor Schritt 1.

### 2026-12-23 16:04 — Probe-Korrekturen & Schritt 1 (8 neue Motive)
- **Probe-Korrekturen nach Freigabe:**
  1. **`Longbottom` (`index.js`):** runde Türen ohne Augen-Optik (dünner dunkler Holzrahmen `T.BARK_D`, farbige Tür in `T.DOOR` / `T.ROOF_RD`, Bohlenfuge & kleiner Messingknauf am Rand); beide Hobbit-Smials deutlich größer gezeichnet; Tabakscheune mit schlichtem, tief gezogenem Giebel-Strohdach ohne First-Aufsatz.
  2. **`landschaft-harad-oasenquelle` (`index.js`):** ehrlich auf **`canon: "frei"`** gesetzt (Buch IV, Kap. 3–4 belegt heiße Öden, nicht diese Quelle); in *Papier* durch dunklere Uferkante (`T.BARK_D`) und helle Glanzlinien (`T.FOAM`/`T.WHITE`) sofort als Wasser lesbar.
  3. **`landschaft-harad-schirmbaeume` (`index.js`):** zwei große Ellipsen in **6 kleinere, lockere Gruppen-Ellipsen** (`every: 29`, alle 9/9 Land laut `ground.bin`) aufgeteilt, damit weite leere Dünen dazwischen bleiben.
- **Schritt 1 (8 neue Motive, davon `canon` streng geprüft):**
  - Neue Helfer & eigene Tierfigur in `nature.js`: **`drawCaribou`** (eigene Silhouette ohne Gesicht/Punktaugen, nach vorn geschwungenes Geweih, Winterkragen, Kalb), **`drawLichenRock`**, **`drawHeatherPatch`**, **`drawBrambleHedge`**.
  - **5 Streu-Elemente:** `landschaft-forodwaith-schneewehen` (Stufe 2, `flat: true`, 6 Var.), `landschaft-forodwaith-rentiere` (Stufe 2, 5 Var.), `landschaft-forodwaith-flechtenfels` (Stufe 3, 6 Var.), `landschaft-minhiriath-heide` (Stufe 3, 6 Var.), `landschaft-minhiriath-hecken` (Stufe 3, 6 Var.).
  - **3 Entdeckungen Forodwaith:** `landschaft-forodwaith-gletscherspalte` (`3620, 540`, Stufe 2, `frei`), `landschaft-forodwaith-rentierzug` (`4380, 570`, Stufe 1, `frei` — Lossoth belegt, Rentiere nicht namentlich), `landschaft-forodwaith-eiswall-kueste` (`3200, 515`, Stufe 3, `buch` — vereiste Küste der Eisbucht laut Anhang A, I.iii; in `ground.bin` exakt Land neben Wasser).
- **Aktueller `canon`-Stand (4 gebaute Entdeckungen):** `1 × buch, 3 × frei`. Für die restlichen 14 Entdeckungen achten wir streng darauf, dass insgesamt höchstens 9× `frei` bleibt.
- **Prüfung nach Boxgrößen-Korrektur:**
  - `tools/pakete.py pruefen landschaft`: **`0 Probleme`**.
  - Schaukasten (`Sichtbarkeit auf der Karte: geprüft`): **`Fehler: 0, Hinweise: 0`** (4 Entdeckungen, 6 Streu-Elemente, 1 Ort `Longbottom`).
  - Karte in *Papier*, *Farbe* und *Nacht*: alle 3 Probe-Korrekturen und alle 8 neuen Motive geprüft; alle 4 Entdeckungen angeklickt (`Felsenquelle` zeigt `Frei ergänzt`, `Packeiswall` zeigt `Anhang A, I.iii`); keine JS-Konsolenfehler.
- **Ehrliche Restnoten:**
  - In `Forodwaith` sind die hellen `Schneewehen` auf dem sehr hellen Pergament-Grund bewusst sehr dezent; `Flechtenfels` und `Rentiere` tragen dort den Kontrast.
  - In `Minhiriath` sind `Heide` und `Hecken` in *Farbe* gut erkennbar, in *Nacht* (und teils *Papier*) eher dunkel und zurückhaltend.
- **Stand:** Commit folgt; drei frische Bilder (`final_step_545.png`, `final_step_566.png`, `final_step_596.png`) an den Nutzer übergeben, warte auf Antwort vor Schritt 2.

### 2026-12-23 22:15 — Korrekturen Schritt 1 & Schritt 2 (alle 10 Streu, 9/18 Entdeckungen)
- **Vier Korrekturen aus Schritt 1:**
  1. **`landschaft-forodwaith-gletscherspalte` (`3620, 540`):** aufragende weiße Zähne und Teich komplett entfernt; neu als langer, gezackter dunkler Bodenriss (`flat: true`) mit heller Nordkante und feinen Nebenrissen.
  2. **`landschaft-forodwaith-eiswall-kueste` (`3175, 548`):** an die freie Ostküste der Eisbucht gerückt (weg von vorhandenen Eisschollen); neu als niedriger, breiter Wall aus verkeilten grau-weißen Schollenplatten (ohne blaue „Segel“).
  3. **`landschaft-minhiriath-heide` & `landschaft-minhiriath-hecken`:** keine dunkelgrünen Würste mehr; Heide als flache ausgefranste Flecken in gedämpftem Violettbraun, Erde und Ocker (`T.ROOF_RD`, `T.EARTH`, `T.THATCH_D`, `T.ROCK_L`), Hecken lückenhaft mit krummen Ästen und hellen Lesesteinresten — beide auch in *Nacht* gut lesbar.
  4. **`landschaft-forodwaith-schneewehen`:** Ursache für Rotton in *Papier* gefunden (`T.TOWER_M` ist in *Papier* warm-rötlich `#4b4140`!) → ersetzt durch reine kühle Grau-/Schneetöne (`T.SNOW_S`, `T.STONE_L`, `T.SNOW`, `T.WHITE`), größere weiche Bögen.
- **Schritt 2 (4 neue Streu-Elemente + 5 neue Entdeckungen = 10/10 Streu, 9/18 Entdeckungen):**
  - Neue Helfer & eigene Tierfigur in `nature.js`: **`drawCrane`** (ruhige Steppenkraniche ohne Gesicht/Punktaugen: `stand`, `wade`, `preen`, `fly`), **`drawSteppeGrass`**, **`drawTermiteMound`**, **`drawDryGully`**.
  - **4 Streu-Elemente:** `landschaft-braune-lande-rinnen` (Stufe 3, `flat: true`, 6 Var.), `landschaft-ostebene-steppengras` (Stufe 3, 6 Var.), `landschaft-rhun-kraniche` (Stufe 3, 5 Var.), `landschaft-harad-termitenhuegel` (Stufe 3, 6 Var.).
  - **5 Entdeckungen (`canon` streng geprüft):** `landschaft-minhiriath-kahlhieb` (`3060, 1420`, Stufe 2, `buch`: Abholzung Minhiriaths, NaM), `landschaft-enedwaith-salzsumpf` (`3235, 1555`, Stufe 3, `buch`: Küsten-/Flussmarschen Enedwaiths, NaM), `landschaft-minhiriath-wildwechsel` (`3320, 1410`, Stufe 4, `frei`), `landschaft-braune-lande-terrassen` (`4165, 1465`, Stufe 2, `buch`: Gärten der Entfrauen, HdR III, 4), `landschaft-braune-lande-rissboden` (`4345, 1485`, Stufe 3, `buch`: leblose Braune Lande, HdR II, 9).
  - **Aktueller `canon`-Stand (9 Entdeckungen):** **`5 × buch, 4 × frei`** (Obergrenze `frei ≤ 9` voll im Blick!).
- **Prüfung (zuerst bei 10× auf der Karte in Papier, Farbe & Nacht, dann Schaukasten):**
  - `tools/pakete.py pruefen landschaft`: **`0 Probleme`**.
  - Schaukasten (`Sichtbarkeit auf der Karte: geprüft`): **`Fehler: 0, Hinweise: 0`** (9 Entdeckungen, 10 Streu-Elemente, 1 Ort).
- **Ehrliche Restschwächen (selbst bei 10× auf der Karte erkannt):**
  - **`landschaft-minhiriath-kahlhieb` (`final_step_795.png`):** Die 4 Baumstümpfe wirken auf der Karte noch etwas gleichmäßig kegelig/glatt (fast wie kleine braune Vulkankegel) — sollten in der nächsten Runde flacher, breiter, unregelmäßig ausgebrochen und graubrauner werden!
  - **`landschaft-forodwaith-eiswall-kueste`:** Eine einzelne Tannenspitze streift unten knapp die Wallkante; beim Einzelklick bei 10× auf `(670, 635)` öffnete sich keine Info-Karte.
  - **`terrassen` / `rissboden` (Braune Lande):** Klicks trafen die darunterliegenden Gebietskarten (`Tiringon`, `Morangol`, `Südliche Untiefen`) statt der Entdeckung (bekannte Klick-Priorität der Basis).
- **Stand:** Drei saubere 10×-Bilder (`final_step_761.png`, `final_step_776.png`, `final_step_795.png`) an den Nutzer übergeben; warte auf Antwort vor Schritt 3.

### 2026-12-23 22:35 — Fünf Korrekturen Schritt 2 (kein neuer Schritt)
- **Übernahme:** `Gemini Helium (Medium) (Antigravity)` ab `2026-12-23 22:27`.
- **Umgesetzt:**
  1. **`landschaft-minhiriath-kahlhieb` (`3060, 1420`):** 4 große kegelige Stümpfe ersetzt durch **11 kleine, niedrige, flache Stümpfe** in unregelmäßigen Gruppen, **3 liegende verwitterte Stämme** und jungen grünen Aufwuchs dazwischen.
  2. **`landschaft-enedwaith-salzsumpf` (`3235, 1555`):** flacher blauer Kanal ersetzt durch **5 kleine, unregelmäßige Wasserlachen** mit weißen Salzkrusten, Schilfrand und weichem Übergang in den Boden.
  3. **`landschaft-braune-lande-terrassen` (`4165, 1465`):** neu als **4 geschwungene, versetzte Terrassenkanten** mit deutlicher Schattenstufe, sonniger Fläche, zerfallenen Mauerresten und einem verdorrten Stumpf oben am Rand.
  4. **`landschaft-minhiriath-heide` & `landschaft-minhiriath-hecken`:** etwa doppelt so groß und kräftiger (`scale: 0.96 / 0.98`, größere weiche Lappen bzw. längere lückenhafte Hecken mit Ästen und Lesesteinen), weiter mit weichem Rand und guter Lesbarkeit in *Nacht*.
  5. **`landschaft-forodwaith-eiswall-kueste` (`3179, 546`):** laut `ground.bin` exakt auf Land an die diagonale Küstenlinie (SW→NO) gerückt; warmes Braun (`T.ASH`/`T.TOWER_D`) entfernt → reines **kühles Weiß & Eisgrau** (`T.SNOW_S`, `T.WHITE`, `T.SNOW`, `T.STONE_L`).
- **Prüfung:**
  - `tools/pakete.py pruefen landschaft`: **`0 Probleme`**.
  - **Schaukasten** (`Sichtbarkeit auf der Karte: geprüft`): **`Fehler: 0, Hinweise: 0`** (9 Entdeckungen, 10 Streu-Elemente, 1 Ort `Longbottom`).
  - **Karte bei 10×** in *Papier*, *Farbe* und *Nacht*: alle 5 Korrekturen angesehen; Konsole ohne neue Fehler.
- **Ehrliche Restnote:** An den rechten Enden der 4 Terrassenbögen in `landschaft-braune-lande-terrassen` (`final_step_885.png`) laufen die hellen Mauerkanten als kleine spitze Zacken aus; in `Papier` ist der kühle `eiswall-kueste` bewusst hell und zurückhaltend.
- **Stand:** Commit folgt; drei frische 10×-Bilder (`final_step_849.png`, `final_step_875.png`, `final_step_885.png`) an den Nutzer übergeben, warte auf Antwort vor Schritt 3.

### 2026-12-23 23:38 — Vier Korrekturen & Schritt 3 (5 neue Entdeckungen)
- **Vier Korrekturen aus Schritt 2:**
  1. **`landschaft-forodwaith-eiswall-kueste`:** entfernt (auf Schnee zu hell/balkig); ersetzt durch `landschaft-forodwaith-basaltfindling` mit klarem dunklem Umriss.
  2. **`landschaft-minhiriath-heide`:** Rot/Glut entfernt; Größe beibehalten, deutlich entsättigtes Purpurbraun/Graubraun mit Moos und Grün (`T.MORD_M`, `T.ASH`, `T.MOSS`, `T.LEAF_D`).
  3. **`landschaft-braune-lande-terrassen`:** weiter auseinandergezogen, ungleich lang, an zwei Stellen eingebrochen (mit Geröll), spitze weiße Zacken rechts durch flache Stein-Segmente ersetzt.
  4. **`landschaft-minhiriath-kahlhieb`:** roter Heideboden entfernt (Moos/Gras/Erde), graubraunes altes Holz (`T.BARK_D`/`T.ASH`) mit schmaler unauffälliger Schnittfläche (`T.EARTH`, keine Pilz-Optik mehr).
- **Schritt 3 (5 neue Entdeckungen = 13 Entdeckungen, 10 Streu-Elemente):**
  - Neue Helfer in `nature.js`: **`drawSteppeHorse`** (eigene Figur ohne Gesicht/Punktaugen) und **`drawBirch`**.
  - `landschaft-forodwaith-basaltfindling` (`4920, 520`, Stufe 2, `frei`), `landschaft-ostebene-wildpferde` (`4440, 1360`, Stufe 2, `frei` — nach Kollision mit `village_north` bei `4550, 1210` / `4640, 1300` exakt per `symbols.geojson` + `ground.bin` in die freie Ebene verlegt, 170 px Abstand!), `landschaft-ostebene-birkensenke` (`4710, 1130`, Stufe 3, `frei`), `landschaft-rhun-felstuerme` (`5120, 1220`, Stufe 1, `frei`), `landschaft-khand-salzsteppe` (`5180, 2240`, Stufe 2, `buch`: trockene Öden Khands, Anhang A).
- **Aktueller `canon`-Stand (13 Entdeckungen):** `4 × buch, 9 × frei` *(Hinweis für Schritt 4: die letzten 5 Entdeckungen müssen sauber gegen die Obergrenze geprüft werden!).*
- **Prüfung:**
  - `tools/pakete.py pruefen landschaft`: **`0 Probleme`**.
  - **Schaukasten** (`Sichtbarkeit auf der Karte: geprüft`): **`Fehler: 0, Hinweise: 0`** (13 Entdeckungen, 10 Streu-Elemente, 1 Ort `Longbottom`).
  - **Karte bei 10×** in *Papier*, *Farbe* und *Nacht*: alle 4 Korrekturen und alle 5 neuen Entdeckungen geprüft; Konsole ohne neue Fehler.
- **Stand:** Drei saubere 10×-Bilder (`final_step_1097.png`, `final_step_1294.png`, `final_step_1308.png`) an den Nutzer übergeben; warte auf Antwort vor Schritt 4.

### 2026-12-24 00:26 — Review-Korrekturen auf `v2.32.0` (5 Motive neu/überarbeitet)
- `v2.32.0`-Changelog gelesen. `canon`-Zählung im Code geprüft und im Protokoll korrigiert: vor Khand-Änderung **`8 × frei, 5 × buch`**, nach Korrektur von Khand auf `frei` exakt **`9 × frei, 4 × buch`** (Obergrenze `frei ≤ 9` erreicht!).
- **Alle 5 Review-Punkte umgesetzt:**
  1. **`landschaft-rhun-felstuerme` (`5660, 1830`):** per `symbols.geojson` + `ground.bin` in wirklich baumlose Rhûn-Steppe (311 px zum nächsten Symbol!) verlegt; `T.ROOF_R` komplett entfernt (reine Sandstein-/Erdtöne bis zum Boden); 3 individuell geformte Zeugenberge (breite Mesa, schlanker Turm mit Überhang, halb eingestürzter Block) + Schutthalde am Fuß.
  2. **`landschaft-ostebene-birkensenke` (`4485, 1165`):** in offene Lichtung verlegt (Text ehrlich angepasst); `drawBirch` neu ohne Lolli-Kugeln (mehrstämmig, hängende feine Äste, durchbrochenes Laub), unregelmäßiger gedämpfter Weiher, Schilf nur links, zwei Birken **vor** dem Ufer.
  3. **`landschaft-khand-salzsteppe` (`5180, 2240`):** auf **`canon: "frei"`** gesetzt mit ehrlicher Quelle; größer und mit ausgefranstem Rand statt Oval, feines Polygon-Rissnetz statt dickem Balken, `T.WHITE` entfernt (in *Nacht* ruhig und matt ohne Leuchten).
  4. **`landschaft-braune-lande-terrassen` (`4165, 1465`):** neu angelegt als zusammenhängender flacher Hang mit 3 gebogenen, der Hangform folgenden Stufen, niedrigen teils eingefallenen Trockenmauern und verdorrten Strünken in alten Pflanzreihen.
  5. **`landschaft-forodwaith-basaltfindling` (`4920, 520`):** unregelmäßig im Schnee versinkender Fuß (keine Linealkante), weiche Schneewehe auf der Windseite (links), Bodenschatten rechts, Schneekappe exakt entlang der oberen Felskante.
- **Prüfung:**
  - `tools/pakete.py pruefen landschaft`: **`0 Probleme`**.
  - **Schaukasten** (`Sichtbarkeit auf der Karte: geprüft`, alle 5 Motive auch groß in *Papier*, *Farbe* & *Nacht* angesehen): **`Fehler: 0, Hinweise: 0`** *(nach Korrektur zweier kleiner Boxgrößen-Hinweise bei `basaltfindling` und `birkensenke`)*.
  - **Karte bei 10×** in *Papier*, *Farbe* und *Nacht*: alle 5 Motive inkl. Umfeld geprüft; Konsole ohne neue Fehler (nur bekannter MapLibre-`DOMException` beim Stilwechsel).
- **Ehrliche Restnote:** Ein Einzelklick auf die Mitte der `khand-salzsteppe` bei 10× öffnete im Browser-Test keine Info-Karte (`null`), im Schaukasten ist der Eintrag aber korrekt mit `Frei ergänzt` hinterlegt.
- **Stand:** Commit folgt; 5 frische Bilder (`final_step_1440.png`, `final_step_1463.png`, `final_step_1494.png`, `final_step_1512.png`, `final_step_1527.png`) und 5 belegte `buch`-Ideen für Schritt 4 an den Nutzer übergeben; warte auf Freigabe vor dem Zeichnen von Schritt 4.

### 2026-12-24 09:35 — Review-Korrekturen durch Claude Opus 5.6 (auf Wunsch des Nutzers, auf v2.34.0)
- **Ursachen:** `fx({ soft: true })` malt verkleinerte Kopien und verschmiert dünne oder geknickte Striche. `chaikin` schließt Linien, wenn der dritte Wert nicht `false` ist.
- **`landschaft-khand-salzsteppe`:** klarer Pfannenrand, unregelmäßige Schollen über die ganze Fläche mit feinen Rissen.
- **`landschaft-braune-lande-terrassen`:** Hang als Körper mit Licht- und Schattenseite, drei Stufen bis an den Umriss, Mauern nur noch in kurzen Stücken, fünf Strünke. Text in Deutsch und Englisch angeglichen.
- **`landschaft-ostebene-birkensenke`:** Äste über die obere Stammhälfte verteilt, lockeres Laub in Büscheln. Auf `4488, 1160` verschoben, damit das Grasbüschel dahinter entfällt.
- **`landschaft-rhun-felstuerme`:** Füße auf drei Höhen, Fels und Tusche laufen im Boden aus, gebrochene Schattenkante, Geröll in Sandtönen.
- **Kleiner:** Wildwechsel, Rissboden und Erdrinnen ohne verschmierte Striche. Spuren und Rinnen laufen mit dem neuen Helfer `taper` spitz aus. Rissboden 6 px nach Westen, weg vom Fluss. Die übrigen `soft`-Striche sind gerade und bleiben.
- **Geprüft:** `tools/pakete.py pruefen landschaft` 0 Probleme, Schaukasten 0 Fehler und 0 Hinweise, `karte_fest.py` und `daten.py` bestanden. Die vier Motive auf der Karte bei 10× in Papier, Farbe und Nacht und bei 6,4× in Farbe angesehen. Alle vier liegen beim Klickpunkt obenauf, bei der Salzsenke zusätzlich mit echtem Klick geprüft.
- **Nicht geprüft:** 6,4× in Papier und Nacht, iPad.
- **Offen:** Der Rissboden ist schlicht, sein heller Fleck fällt in der Nacht auf. Schritt 4 und 5 sind noch nicht gebaut.

## Entscheidungen

| Entscheidung | Warum | Verworfene Alternative |
|---|---|---|
| Reine Natur-Oase für `landschaft-harad-oasenquelle` | Der Auftrag verlangt in Rhûn, Khand und Harad ausdrücklich nur Natur, Tiere und Spuren, keine Bauten. | Brunneneinfassung oder Zeltlager an der Oase (Konflikt mit Paket `bauwerke`). |
| `Longbottom` als Tabakscheune/Trockendarre ohne zweites großes Beet | `eriador-pfeifenkraut-langgrund` liegt nur ~22 px südwestlich und zeigt schon Pfeifenkrautreihen. | Zweites großes Gartenfeld direkt unter dem Dorf zeichnen. |
| Probe mit `landschaft-harad-schirmbaeume` + `landschaft-harad-oasenquelle` | Beide zeigen im fernen Süden sofort, wie Streu-Element und Entdeckung in derselben Gegend zusammenspielen. | Streu-Element aus Forodwaith hätte ein drittes separates Bild-Umfeld ohne Bezug. |
| `canon: "frei"` genau 9× | Schöpft die erlaubte Obergrenze für die wenig beschriebenen Gebiete aus, ohne unsichere Angaben als `buch` zu tarnen. | Frei erfundene Einzelorte pauschal als `buch` deklarieren. |

## Fehlschläge und Korrekturen

- `ground.bin`-Vorabprüfung fand `(4560, 4680)` im Wasser, `(3190, 1410)` und `(4620, 3680)` im Fluss sowie `(3345, 1390)` auf der Straße → durch reine Land-Koordinaten ersetzt.
- Probe-Prüfung (erster Lauf): Bei 5 `driftPatch`-Aufrufen in `index.js` fehlte das erste `layer`-Argument (`0`). Dadurch wurden `T.SAND_D`/`T.EARTH` (`60`/`62`) als `ry` interpretiert (großer dunkler senkrechter Streifen in `Longbottom` und `landschaft-harad-oasenquelle`) und `0.58`/`0.56` als unbekannter Farbton gemeldet (`Fehler: 1, Hinweise: 1`). Sofort behoben; zusätzlich Tierspuren leicht verstärkt und Boxgröße von `landschaft-harad-oasenquelle` auf `up: 15, down: 6.5, half: 17.5` angepasst → **`Fehler: 0, Hinweise: 0`**.
- Schritt 1 (erster Schaukasten-Lauf): 3 Boxgrößen-Hinweise (`landschaft-forodwaith-gletscherspalte`, `landschaft-forodwaith-rentierzug`, `landschaft-minhiriath-heide`). Alle drei großzügig angepasst (`up/down/half`) → **`Fehler: 0, Hinweise: 0`**.
- `canon`-Ehrlichkeit: `landschaft-harad-oasenquelle` (Oase nicht in Buch IV, 3–4 belegt) und `landschaft-forodwaith-rentierzug` (Rentiere nicht namentlich in Anhang A, I.iii) auf `frei` korrigiert; `eiswall-kueste` auf die echte Küste `(3200, 515)` gelegt statt ins Inland `(4920, 505)`.
- Schritt 2 → 3: `landschaft-ostebene-wildpferde` stand bei `(4550, 1210)` neben einem Gehöft und bei `(4640, 1300)` auf einem `village_north` (`56 %` verdeckt) → per `symbols.geojson` + `ground.bin` exakt auf `(4440, 1360)` (170 px Abstand, 100 % frei) verlegt.
- Klick-Hinweis in den Braunen Landen durch Nutzerprüfung entkräftet (echte Klicks öffnen die richtige Entdeckung).

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | **`Fehler: 0, Hinweise: 0`** (`Sichtbarkeit auf der Karte: geprüft`, 13 Entdeckungen, 10 Streu-Elemente, 1 Ort `Longbottom`) |
| `tools/pakete.py pruefen landschaft` | bestanden (3 geänderte Dateien, 0 Probleme) |
| Auf der Karte angesehen: wie viele, welche Stile | alle 5 Review-Korrekturen (`v2.32.0`) groß im Schaukasten + bei `10×` in *Papier*, *Farbe* & *Nacht* geprüft (`felstuerme`, `birkensenke`, `khand-salzsteppe`, `terrassen`, `basaltfindling`); nur bekannter MapLibre-`DOMException` beim Stilwechsel |
| Nicht geprüft | iPad; Leistung (FPS); letzte 5 Entdeckungen (Schritt 4), 10 `REDRAW` und 10 Dörfer noch nicht gebaut |

## Selbstbewertung

Punkte von 1 bis 5 mit einem Satz Begründung. Maßstab: `../../bereiche/A-261222-Vergleich der Bereiche.md`.

| Kriterium | Punkte | Begründung |
|---|---|---|
| Zeichnung | — | noch in Arbeit (Probe) |
| Einbindung in die Karte | — | noch in Arbeit (Probe) |
| Tolkien-Treue | — | noch in Arbeit (Probe) |
| Entdeckerfreude | — | noch in Arbeit (Probe) |
| Sauberkeit im Code | — | noch in Arbeit (Probe) |

- Beste drei Entdeckungen: noch offen (Probe)
- Schwächste drei und warum: noch offen (Probe)

## Wünsche an das Gemeinsame

- **Klick-Priorität für Entdeckungen (in v2.34.0 behoben):** Bei Klicks auf `landschaft-braune-lande-terrassen` und `landschaft-braune-lande-rissboden` öffneten sich die darunterliegenden Gebietskarten (`Tiringon`, `Morangol`, `Südliche Untiefen`) statt der Entdeckung.
- Hinweis für *Papier*-Schnee: `T.TOWER_M` ist in *Papier* warm-rötlich (`#4b4140`), nicht kühl-grau.
