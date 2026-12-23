# Protokoll Paket Landschaft

Während der Arbeit führen. Regeln: Abschnitt 8 der Gemeinsamen Regeln.

## Wer

| Modell und Werkzeug | von | bis | Anteil |
|---|---|---|---|
| Gemini Helium (High) (Antigravity) | 2026-12-23 14:49 | 2026-12-23 15:13 | Plan und Probe (3 Motive) |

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
| **Streu (10):** `landschaft-forodwaith-schneewehen` | 2 | frei: Windwehen der Nordöde | geplant |
| `landschaft-forodwaith-rentiere` | 2 | buch: Lossoth/Nordöde, HdR Anhang A, I.iii | geplant |
| `landschaft-forodwaith-flechtenfels` | 3 | frei: arktischer Felsbewuchs | geplant |
| `landschaft-minhiriath-heide` | 3 | frei: Heideland nach Entwaldung (NaM) | geplant |
| `landschaft-minhiriath-hecken` | 3 | frei: verwilderte Grenzhecken | geplant |
| `landschaft-braune-lande-rinnen` | 3 | buch: ausgedörrter Boden, HdR Buch II, Kap. 9 | geplant |
| `landschaft-ostebene-steppengras` | 3 | frei: weite Steppe östlich des Düsterwalds | geplant |
| `landschaft-rhun-kraniche` | 3 | frei: Steppen- und Ufervögel in Rhûn | geplant |
| `landschaft-harad-schirmbaeume` (**Probe**) | 2 | frei: Vegetation der heißen Savanne Harads | Probe gebaut |
| `landschaft-harad-termitenhuegel` | 3 | frei: Landschaftselement des fernen Südens | geplant |
| **Entdeckungen (18):** `landschaft-forodwaith-gletscherspalte` (`3620, 540`) | 2 | frei: Permafrost-Spalte in Forodwaith | geplant |
| `landschaft-forodwaith-rentierzug` (`4380, 570`) | 1 | buch: Nordöde/Lossoth, HdR Anhang A, I.iii | geplant |
| `landschaft-forodwaith-treibholz-kueste` (`4920, 505`) | 3 | frei: angespültes Treibholz an der Nordküste | geplant |
| `landschaft-minhiriath-kahlhieb` (`3060, 1420`) | 2 | buch: Abholzung Minhiriaths, NaM | geplant |
| `landschaft-enedwaith-salzsumpf` (`3235, 1555`) | 3 | buch: Küstenmarschen Enedwaiths, NaM | geplant |
| `landschaft-minhiriath-wildwechsel` (`3320, 1410`) | 4 | frei: verlassener Wildwechsel & Karrenspur | geplant |
| `landschaft-braune-lande-terrassen` (`4165, 1465`) | 2 | buch: Gärten der Entfrauen, HdR Buch III, Kap. 4 | geplant |
| `landschaft-braune-lande-rissboden` (`4345, 1485`) | 3 | buch: Braune Lande, HdR Buch II, Kap. 9 | geplant |
| `landschaft-ostebene-wildpferde` (`4550, 1210`) | 2 | frei: Steppenpferde östlich des Düsterwalds | geplant |
| `landschaft-ostebene-birkensenke` (`4710, 1130`) | 3 | frei: feuchte Birkensenke in der Ebene | geplant |
| `landschaft-rhun-felstuerme` (`5120, 1220`) | 1 | frei: verwitterte Zeugenberge in Rhûn | geplant |
| `landschaft-rhun-kranichrast` (`5640, 1980`) | 3 | frei: rastende Kraniche in der Oststeppe | geplant |
| `landschaft-khand-salzsteppe` (`5180, 2240`) | 2 | buch: trockene Steppen Khands, HdR Anhang A | geplant |
| `landschaft-harad-oasenquelle` (**Probe**, `4360, 3140`) | 1 | buch: Oasen & Wüsten Harads, HdR Buch IV, Kap. 3–4 | Probe gebaut |
| `landschaft-harad-duenenkamm` (`4140, 2790`) | 2 | buch: Wüsten Harads, HdR Buch IV, Kap. 3 | geplant |
| `landschaft-harad-salzpfanne` (`4420, 4020`) | 1 | frei: ausgetrocknete Salzpfanne im fernen Süden | geplant |
| `landschaft-harad-baumriesen` (`4920, 3380`) | 2 | frei: alte Schirm-/Affenbrotbäume im Süden | geplant |
| `landschaft-harad-mumak-wechsel` (`4580, 4340`) | 3 | buch: Mûmakil des fernen Südens, HdR Buch IV, Kap. 3–4 | geplant |
| **`REDRAW` (10):** `rhovanion-elanor`, `klee`, `schilf`, `duerrhalm`, `seide`, `treibholz`, `erzhalde`, `passmale`, `eriador-crebain-schwarm-eregion`, `eriador-schwanenfleet-nebel` | 3–4 | Bestand aus Auftrag | geplant |
| **`PLACES` (11):** `Longbottom` (**Probe**, `3036, 1109`), `Greenfields`, `Oatbarton`, `Brockenborings`, `Needlehole`, `Budgeford`, `Waymeet`, `Tuckborough`, `Pincup`, `Nobottle`, `Staddle` | Ort | Bestand aus Auftrag (Auenland/Breeland) | Probe gebaut (Longbottom) |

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

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| Schaukasten: Fehler / Hinweise | **`Fehler: 0, Hinweise: 0`** (`Sichtbarkeit auf der Karte: geprüft`, 1 Entdeckung, 1 Streu-Element, 1 Ort) |
| `tools/pakete.py pruefen landschaft` | bestanden (3 geänderte Dateien, 0 Probleme) |
| Auf der Karte angesehen: wie viele, welche Stile | alle 3 Probe-Motive bei `10×` in *Papier*, *Farbe* & *Nacht* geprüft (`Longbottom`, `landschaft-harad-oasenquelle` inkl. Klick-Test, `landschaft-harad-schirmbaeume`); einziger Konsolenfehler: bekannter MapLibre-`DOMException` beim Stilwechsel |
| Nicht geprüft | iPad; Leistung (FPS); übrige 46 Motive noch nicht gebaut |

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

Noch keine.
