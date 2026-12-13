# Einschätzung der selbst gezeichneten Mittelerde-Karte

Stand: 12. Dezember 2026. Gelesen und ausprobiert, nichts im Repo `LotRSimulation` und nichts in `ck3-kartendaten` verändert. `tools/karte_import.py` und `tools/karte_zeichnen.py` wurden nicht ausgeführt. Die Datei `.mapcache/f0_metrics_latest.json` hat vor und nach dem Lauf dieselbe Prüfsumme.

Prüfstand, nur gelesen und gerendert:

`SDL_VIDEODRIVER=dummy ../.venv/bin/python tools/pruefen.py --no-record --bilder-out "<Projektordner>/vergleich-grok/analyse"`

Ergebnis: 5 von 5 Schritten bestanden, 42,3 s. 48 Bilder unter `vergleich-grok/analyse/`. Fenster der Bilder: 1440×860, Seitenleiste an, Pause, Tempo 60×. [gemessen]

Jede Aussage ist gekennzeichnet:

- **[gemessen]** Zahl aus diesem Prüfstand oder aus einer Rechnung mit den gelesenen Maßen
- **[Bild]** in einem Prüfbild gesehen
- **[Code]** im Quelltext oder in einer Datendatei gelesen
- **[Annahme]** nicht direkt belegt

---

## 1. Was die Karte kann

Die Karte ist die Bühne einer Zeitleiste. Die Uhr läuft über die Extended Editions der drei Filme, zusammen 726 Minuten (228 + 235 + 263). Tag 0 ist der 23. September 3018, der Aufbruch aus Beutelsend; das Ende ist Tag 222, die Krönung am 1. Mai 3019. 24 Ereignisse sitzen an Filmminuten, nicht an einer gleichmäßigen Tagesleiste. Beim Start steht die Uhr deshalb auf 0:40:00 des ersten Films, und das Spiel läuft von selbst mit 60×. [Code: `data.py` Zeilen 322–341, `middle_earth_hud.py` Zeilen 4401–4402] In den Prüfbildern ist pausiert, weil der Prüfstand die Leertaste drückt. [Code: `tests/bilder.py` Zeile 131] [Bild: `01_start_1x_de.png`, „PAUSIERT“, „60x“]

Sechs Gruppen wandern als Siegel auf Catmull-Rom-Kurven: die Gefährten, Frodo und Sam, Aragorn mit Legolas und Gimli, Pippin, Merry, Gandalf der Weiße. Der schon gelaufene Weg ist eine Linie mit Tintenrand und Richtungspfeilen, der noch kommende Weg eine gestrichelte Federlinie, die Stationen volle oder hohle Punkte. Gandalf der Graue und Boromir bleiben als Hut und Horn liegen. [Code: `data.py` `TRACKS` und `FALLEN`; `middle_earth_hud.py` ab Zeile 1080] Die Wege liegen auf von Hand nachgezogenen Etappen zwischen den Orten, 32 Etappen von Hobbingen bis Minas Tirith, einschließlich Gandalfs Ritt zu Éomer. [Code: `locations_eigene_karte.json`, Schlüssel `legs`]

Darüber liegen sieben schaltbare Ebenen, Menü und Tasten, alle in den Bildern `19_ebenen_und_hilfe.png` sichtbar [Bild]:

| Ebene | Taste | Was sie zur Zeitleiste beiträgt |
|---|---|---|
| Gefährten | G | die sechs Reiseketten |
| Grenzen | B | Herrschaftsflächen, die sich mit dem Krieg ändern |
| Kartenschmuck | K | Kompass, Maßstab, Kartusche, Rahmen; daran hängt auch die Mondschrift |
| Atmosphäre | A | Leuchtfeuer, Schatten aus Mordor, Schnee auf dem Caradhras, das Auge, der Ausbruch |
| Weitere Wege | W | neun Nebenreisen, einzeln in der Legende schaltbar |
| Schlachten | S | 15 Schlachten und 3 Heereszüge |
| Fundstücke | D | 47 kleine Zeichen ab dem Detailzoom |

[Code: `middle_earth_hud.py` Zeilen 2733–2743; `weitere_wege.json`; `schlachten.json`; `fundstuecke.json`]

Die Grenzen kennen sieben Farben: Gondor, Rohan, Freie Völker, Isengart, Mordor, das Wiedervereinigte Königreich und „verödet“. Die Ausgangslage kommt aus der Mod-Geschichte plus wenigen Tolkien-Korrekturen (Minas Morgul, Dol Guldur, Isengart, Dunland). Danach schalten datierte Ereignisse um: die Westfold fällt und die Hornburg hält, der Pelennor wird besetzt und Minas Tirith hält, Núrn wird am Tag 185 frei (121 von 121 Provinzen), Gorgoroth verödet, ab Tag 222 gilt das Wiedervereinigte Königreich. [Code: `grenzen_ringkrieg.json` Zeilen 2–87] [gemessen: Prüfschritt F4, alle diese Fälle bestanden] Im Bild ist das lesbar: an Tag 0 sind Gondor blass, Rohan grünlich, Mordor rötlich [Bild: `01_start_1x_de.png`]; am 12. März liegt eine Schraffur über dem besetzten Pelennor, Minas Tirith bleibt gondorisch [Bild: `05_tag173_minas_tirith_22x.png`].

Die Atmosphäre ist an dieselben Tage gebunden und lässt sich mit A ganz abschalten. Die sieben Leuchtfeuer brennen von Ost nach West, der Schatten liegt über Ithilien, Gondor und bis nach Rohan, der Caradhras schneit nur um den 11. Januar, das Auge sucht Wetterspitze und Schicksalsberg, Barad-dûr verschwindet nach dem Fall des Rings. [Code: `atmosphaere.py` Kopf; `city_icons.py` `draw_barad_dur_world`, Abbruch nach `RING_FALL_DAY`] [Bild: `21_leuchtfeuer_aktiv.png`, `24_schatten_aktiv.png`, `25_schatten_ohne_atmo.png`, `28_caradhras_aktiv_nah.png`, `32_auge_wetterspitze.png`, `34_auge_erloschen.png`]

Drei Zeichenstile über dieselben Kacheln: Papier, Farbe, Nacht, Taste C. [Code: `middle_earth_hud.py` Zeilen 4318–4330] Deutsch und Englisch schalten die Laufschrift um, ohne die Kacheln neu zu laden. [Code: `map_labels.py` Zeilen 1–8]

Bedienung über das, was die Hilfe zeigt [Bild: `19`]: Leertaste, Pfeile, Mausrad, 0 für die Reiseansicht, Klick und Ziehen, Klick auf ein Gebiet für die Detailkarte (Herrschaft, Landschaft, Bevölkerung, Reisebezug), Hover auf eine Route hebt sie hervor und nennt die durchzogenen Gebiete. [Code: `draw_region_banner`, Zeilen 3089–3129] Die Zeitleiste unten ist in DG, DzT und RdK geteilt. [Bild: `01`]

Der Zoom der eigenen Karte ist eng. Bei 1440×860 mit Seitenleiste ist 1× die Reise von den Grauen Anfurten bis Barad-dûr. Herauszoomen endet bei 0,27×, angezeigt als „0.3x · Welt“, und zeigt den ganzen Kontinent. Hineinzoomen endet bei 4,10×, angezeigt als „4.1x · Details“, das ist genau ein Bildschirm-Pixel pro Pixel der feinsten Kachel. [gerechnet aus `update_layout`, Zeilen 173–186, und `meta.json`: volle Kachel 16384×11264, Reisefenster 27 % der Karte] [Bild: `08_minzoom_welt.png` zeigt „0.3x · Welt“, `07_maxzoom_auenland.png` zeigt „4.1x · Details“] Die Stufen in der Anzeige heißen Welt unter 0,70, Übersicht bis 1,50, Regionen bis 2,35, danach Details. [Code: `fmt_zoom_label`, Zeilen 457–470]

Was auf welcher Stufe sichtbar ist:

- Unter etwa 1,11× zeichnet die Kachelstufe 2 Berge, Wälder, Hügel, große und mittlere Flüsse. Dörfer, Felder und die gebackenen Stadtsymbole fehlen dort. [Code: `tools/karte_zeichnen.py` Zeilen 2197–2213 und 1466–1481; Stufenwahl in `TileMap._choose_level`, Zeilen 886–895] [gerechnet: bei Zoom 1,0 fällt die Wahl auf Stufe 2]
- Ab etwa 1,12× kommen Stufe-3-Kacheln: Dörfer, Felder, Wahrzeichen.
- Ab etwa 2,23× die feinste Stufe: Büsche, Gras, Felsen.
- Ortsnamen der Hauptstädte erst ab Zoom 1,45, die gezeichneten Icons ab 1,55, kleinere Orte ab 2,05, Dörfer und Furten ab 2,70. [Code: `city_icons.py` Zeilen 909–913 und 1100–1137]
- Herzogtumsgrenzen ab 1,50, Grafschaftsgrenzen ab 2,35, die Hallen von Moria ab 3,0. [Code: `region_overlay.py` Zeilen 19, 756–758, 876–880]
- Mondschrift ab 2,0 und nur im Zeitfenster, Fundstücke ab etwa 2,65. [Code: `mondschrift.py` Zeilen 4–6; `fundstuecke.py` Zeile 168]

In der Übersicht, in der man die Filme mitlaufen lässt, sieht man also Reiche, Gebirge, Wald, Flüsse, die Reiseketten und die Herrschaftsfarben. Die Namen Hobbingen, Bruchtal, Edoras, Minas Tirith erscheinen erst, wenn man über 1,45× geht. [Code, wie oben] [Bild: `01_start_1x_de.png` zeigt die Reichsnamen und die Punktkette, keine Stationsnamen; `07_maxzoom_auenland.png` ist voller Ortsnamen]

---

## 2. Wie sie gebaut ist

Die Geografie stammt aus der CK3-Mod *LotR: Realms in Exile*, privat unter `ck3-kartendaten`: Provinzbild 8192×5632, Höhen, Flüsse, 148 Geländemasken, Titelleiter, Geschichte, deutsche und englische Namen. Die Mod-Grafik (`flatmap.dds`, `colormap.dds`) wird beim Zeichnen nicht verwendet. [Code: `ck3-kartendaten/A-261127-Herkunft CK3-Kartendaten.md`; `tools/karte_zeichnen.py` Zeilen 10–11]

Drei Stufen, zwei davon liegen fertig im Cache:

1. `karte_import.py` liest die Mod nur und schreibt `.mapcache/import/`: Provinzraster, Wassermaske, Höhe, Geländedichte, 4373 Flusslinien, einen Regionsbaum mit 7978 Provinzen und 9660 Titeln, Titelgeschichte. Der vorhandene Import ist vom 28. November 2026, 7978 Provinzen, 6651 davon einem Titel zugeordnet. [Code: `manifest.json` im Import]
2. `karte_zeichnen.py` zeichnet daraus drei Kachelpyramiden, je fünf Stufen, Kachel 512 px, feinste Stufe 16384×11264. Papier nach `.mapcache/tiles/`, Farbe nach `tiles_farbe/`, Nacht nach `tiles_nacht/`. Die vorhandenen Pyramiden sind vom 12. Dezember 2026, 16:00 Uhr, Laufzeit der Papierkarte 39 s. Beschriftungen sind nicht eingebrannt (`bake_labels: false`). [Code: `tiles/meta.json`]
3. `middle_earth_hud.py` legt die passende Kachelstufe in einem Hintergrundfaden nach und zeichnet darüber alles, was sich mit Tag, Sprache oder Zoom ändert.

Eine Kachel entsteht in fester Reihenfolge: Pergament oder Farbgrund, Geländelasur, regionale Tolkien-Tönung, Höhenrelief, Wasser und Küstenwellen, Flüsse und die zehn eigenen Straßen, dann Symbole, dann die großen Vignetten (Drache, Pferdeherde, Karawane, Mûmakil) und die Meeresbilder. [Code: `_render_base_2x` ab Zeile 1574, `render_region_2x` Zeilen 2114–2130, `meer_kunst.py`] Die Symbole sind eigene Federzeichnungen, vierfach überabgetastet: mehrere Bergformen, Laub-, Nadel-, Mallorn- und Düsterwald-Bäume, fünf Dorftypen, Ruinen nur an benannten Stätten. [Code: `tools/karte_symbole.py` Kopf; `tools/region_kunst.py` Kopf; `karte_zeichnen.py` Zeilen 1364–1366]

Zur Laufzeit, in dieser Reihenfolge [Code: `main`, Zeilen 4720–4851]: Kacheln, Kartenschmuck unter den Wegen, Kriegsgrenzen, Moria-Hallen und Gebietsgrenzen, Barad-dûr, Atmosphäre unter den Wegen, Heereszüge, Mikrodetails, Wegpunkte, weitere Wege, Gefährtenrouten, Stadtzeichen, Siegel, Gefallene, Fundstücke, zuerst die großen Namen, dann die Stadtnamen, dann die kleinen Namen, Schlachtzeichen, Moria-Kammern, Mondschrift, Atmosphäre über den Wegen, Maßstab und Rahmen, Gebietsplakette, Schlachtkarte, Knöpfe, Hilfe, Seitenleiste, Zeitleiste.

Die Orte der Filmreise sind 20 von Hand gesetzte Passpunkte. Alles, was nicht auf einer nachgezogenen Etappe liegt, hängt an einem Thin-Plate-Spline von der alten Wikimedia-Karte auf diese Geometrie. Dessen Leave-one-out-Fehler ist 28,5 px im Mittel und 76,6 px im Maximum, gemessen in Datenpixeln der 8192er-Karte. [Code: `locations_eigene_karte.json`, `meta`, Zeilen 2–10]

---

## 3. Eindruck als Karte

Als Blatt ist das eine ernst gemeinte Tolkien-Karte im Geist der Federatlanten: Sepia, schraffierte Berge, gebündelte Wälder, blaue Flüsse, ein Meer mit Schiff, Seeschlange und Windrose, ein Maßstab in Wegstunden. [Bild: `01`, `02`, `08`] Der Maßstab ist auf das Auenland geeicht, 40 Wegstunden gleich 120 Meilen, 6,20 Datenpixel je Wegstunde. [Code: `kartenschmuck.json` Zeilen 2–12] Ob die gezeichnete West-Ost-Breite des Auenlands diese 248 Pixel wirklich hat, habe ich nicht nachgemessen. [Annahme: die Eichzahl stimmt, wenn sie an der gezeichneten Küste genommen wurde]

Die drei Stile sind drei verschiedene Karten.

Im Papierstil ist das Land eine warme, fast einheitliche Fläche. Mordor ist dunkler, der hohe Norden ist bereift, sonst tragen die Reiche ihre Farbe erst durch die Herrschaftslasur. Ohne Grenzen (`02_start_ohne_grenzen.png`) unterscheiden sich Eriador, Rohan und Gondor kaum; man liest sie an Bergen, Wäldern und Namen. [Bild] Mit Grenzen wird es eine politische Karte, und die Geografie tritt zurück. [Bild: `01` gegen `02`]

Im Farbstil ist es auf Anhieb Mittelerde. Das Auenland ist ein grünes Fleckchen, Lórien goldgelb, der Düsterwald fast schwarz, Fangorn dunkelgrün, Rohan ein helles Grün, Gondor graugrün, Mordor aschebraun, das Meer blau. [Bild: `03_farbe_1x.png`] Das steht so im Zeichner: diese regionalen Lasuren gibt es für Farbe und Nacht, im Papier nur für Mordor, Kulturland, Angmar und den Norden. [Code: `karte_zeichnen.py` Zeilen 1649–1678]

Die Nachtkarte ist ein Kupferstich auf tiefem Grund. Meer und Schrift tragen, Mordor bleibt rostrot, die Wälder sind dunkle Massen. Sie ist die stimmigste der drei, wenn man den Krieg erzählen will, und die schwerste, wenn man Gras und Feld lesen will. [Bild: `45_f0_uebersicht_1x_nacht.png`]

Die Zoomstufen haben einen klaren Bruch.

Die Weltansicht (`08`) ist ein Kontinent: Forodwaith, Haradwaith, Rhûn, Khand, die Orocarni, das Meer von Ormal. Die Filmreise ist darin ein kleiner Knoten im Nordwesten. Die großen Namen sitzen richtig im Raum, die Küsten sind eine erkennbare Mittelerde, nicht eine Europa-Karte mit anderen Beschriftungen. [Bild] Die politische Farbe bedeckt nur den Ringkrieg; Harad und Rhûn bleiben ungehöht. Das ist richtig. [Bild] [Code: `base_realm_factions` färbt diese Reiche nicht]

Die Reiseansicht bei 1× ist die Ansicht, in der man bleibt. Sie zeigt den Weg von Lindon bis Mordor in einem Fenster, die Punktkette liegt auf Straße und Anduin, der Maßstab sagt 40 Wegstunden. [Bild: `01`] Sie nennt die Reiche und ein paar Gewässer. Sie nennt die Stationen nicht. Wer zum ersten Mal hinsieht, sieht eine Route durch beschriftete Länder, nicht durch Hobbingen, Bree und Bruchtal. [Bild: `01`] [Code: Namen ab 1,45×]

Ab der Regionenstufe, etwa 2×, wird die Karte konkret. Minas Tirith, Osgiliath, Minas Morgul, Barad-dûr und der Schicksalsberg sind als Zeichen da, die Leuchtfeuer stehen auf den Gipfeln, die Wege teilen sich nach der Auflösung der Gemeinschaft. [Bild: `05`, `11_farbe_mordor_22x.png`] Rohan ist offen und hell, das Weiße Gebirge eine Kette, Mordor ein geschlossenes, rissiges Becken. Das ist die überzeugendste Stufe.

Im Detail, 3× bis 4,1×, hält das Auenland. Hobbingen sitzt in einem dichten Kranz aus Höhlen, Feldern und Viertelnamen, der Brandywein ist ein breiter Fluss, die Oststraße führt nach Bree, der Maßstab zeigt 10 Wegstunden. [Bild: `07`] Moria bekommt eine Innenfläche mit Kammernamen und dem Hinweis auf die Mondschrift. [Bild: `06_moria_32x.png`] Eriador zwischen Bree und Bruchtal und Minhiriath zwischen Brandywein und Gwathló bleiben weitgehend leeres Pergament mit einzelnen Bäumen, ein paar Ruinen und vielen kleinen Bächen. [Bild: `41_f0_eriador_bree_bruchtal_4x.png`, `40_f0_minhiriath_4x.png`]

Die Uncial-Versalien der großen Namen sind im Überblick schwer auseinanderzuhalten. ERIADOR, ROHAN und GONDOR liegen als große Kapitälchen auf der Fläche; in den Bildern `01`, `03`, `05`, `11`, `35` und `45` lassen sie sich nicht sicher auf den ersten Blick lesen. Die gespeicherten Texte sind die richtigen Namen. [Bild] [Code: `assets/karte_stil/labels.json`, Typ `reich`]

Am Höhepunkt, 12. März, Zoom 1,4×, alle Ebenen an (`35_paket_d_tag173_alle.png`), erzählt die Karte den Krieg in einem Blick: Schatten über Gondor, brennende Reihe der Leuchtfeuer, weiße und farbige Reiseketten, Schraffur auf besetztem Boden, Barad-dûr und das Auge im Osten. Sie ist in diesem Moment voll. Die Reise bleibt als helle Linien erkennbar, die Landschaft darunter kaum. [Bild]

---

## 4. Stärken und Schwächen

### Stärken

**Die Filmreise liegt auf der Geografie, nicht als Luftlinie darüber.** Die Etappen sind nachgezogene Straßen- und Flussstücke, und in der Übersicht folgt die Punktkette der Oststraße, dem Anduin und der Weststraße nach Minas Tirith. [Code: `legs` in `locations_eigene_karte.json`] [Bild: `01`, `05`]

**Herrschaft und Kalender gehören zusammen.** Dieselbe Uhr, die Frodo bewegt, färbt den Pelennor um, zündet die Leuchtfeuer und löscht Barad-dûr. Die historischen Kontrollfälle, an denen so eine Karte meist lügt, halten: die Hornburg bleibt rohanisch, während das Klammtal fällt und zurückfällt; Minas Tirith bleibt gondorisch, während der Pelennor an Tag 173 mordorisch ist und an Tag 175 frei; Núrn ist ab Tag 185 in allen 121 Landprovinzen frei. [gemessen: F4] [Bild: `04_tag162_rohan_19x.png`, `05`]

**Drei in sich stimmige Zeichenweisen, sofort umschaltbar.** Farbe und Nacht machen die Landschaften unterscheidbar, ohne die Federzeichnung aufzugeben. Der Düsterwald ist im Farbstil der dunkelste Wald der Karte, Lórien das einzige Gold, Mordor das einzige Aschland. [Bild: `03`, `11`, `45`] [Code: die regionalen Lasuren, Zeilen 1649–1660]

**Die Schrift kollidiert in den geprüften Ausschnitten nicht, und die großen Namen haben genug Kontrast.** Sechs Ansichten, von der 1×-Übersicht bis Hobbingen, Bree, Edoras und Pelennor bei 4×: 0 Überlappungen von Name mit Name, Siegel, Schlachtzeichen oder Icon, 0 abgeschnittene Ränder. [gemessen: F0-Kollisionen] Kontrast der Fokusnamen bei 1×, Verhältnis nach relativer Leuchtdichte: Rhovanion 7,49 / 6,54 / 12,14, Mordor 5,40 / 7,47 / 11,60, Düsterwald 5,54 / 9,97 / 6,66 (Papier / Farbe / Nacht). [gemessen: F0-Kontrast]

**Das Auenland im Höchstzoom ist eine kleine Karte für sich.** Viertel, Höfe, Brücken und ein Maßstab von 10 Wegstunden auf 30 Meilen. [Bild: `07`] Dichte dort: 7,04 Symbole je 100×100 Bildpixel, davon 4,96 ohne Busch und Gras, 16 Dörfer, 313 Bäume. [gemessen: F0-Dichte]

**Die leeren Länder sind absicht, und an den richtigen Stellen benannt.** Ruinen liegen nur noch an den genannten Stätten, nicht als Teppich über Minhiriath. Fornost, Annúminas und Tharbad sind solche Stätten. [Code: `karte_zeichnen.py` Zeilen 1364–1366, `besiedlung.json` `named_ruin_sites`] [Bild: `40`, `41`]

**Sie bleibt beim Schieben und Zoomen in dem gesetzten Rahmen.** Tag 173, alle Ebenen an, 1440×860: Schieben im Mittel 8,08 ms (Grenze 9), Zoomen im Mittel 12,63 ms (Grenze 16), kein Frame über 35,5 ms (Grenze 50). Kachelnähte: 0 Lücken in 1280 Zoom- und Kamerastellungen. [gemessen: A.3 und F8]

**Die Welt ist größer als der Film.** Bei 0,3× ist der Ringkrieg ein Ausschnitt, Harad und Rhûn sind Land und nicht Dekoration am Rand. [Bild: `08`] 116 Namen, davon 46 schon ohne Mindestzoom, tragen diese Übersicht: Meere, Reiche, große Gebirge. [Code: `labels.json`, 116 Einträge, davon 46 mit `min_zoom` 0]

### Schwächen

**Die Ansicht, die man wirklich benutzt, ist die ärmste.** Bei 1× fehlen Stationsnamen und die gebackenen Stadtsymbole. Die Kachelstufe dafür enthält nur die Grundsymbole. [Code: `karte_zeichnen.py` Zeilen 2197–2201; `city_icons.py` Zeilen 1122–1133] [Bild: `01` gegen `07`] Wer die Zeitleiste laufen lässt, ohne zu zoomen, sieht eine Route durch ERIADOR und ROHAN, nicht den Ort, an dem die Gefährten gerade sind. Die Seitenleiste sagt „zieht durch: Auenland“, die Karte selbst nicht „Hobbingen“. [Bild: `01`, Legende] [Code: `i18n.py`, `through_prefix`]

**Im Papierstil sind die Landschaften fast gleich hell.** Auenland, Lórien, Düsterwald und Fangorn bekommen ihre eigene Farbe nur in Farbe und Nacht. [Code: `karte_zeichnen.py` Zeilen 1674–1678] Ohne die Herrschaftslasur ist das Blatt schön und geografisch stumm. [Bild: `02`] Mit der Lasur wird Rohan grün, weil es Rohan gehört, nicht weil es Weideland ist. [Bild: `01`]

**Die großen Uncial-Namen sind auf der Übersicht schwer zu lesen, und ein Gewässername liegt am Kontrastlimit.** Der schwächste gemessene Name im Farbstil ist „Golf von Lhûn“ mit 3,05. Das ist knapp über 3:1 und unter 4,5:1. Im Papierstil ist derselbe Name mit 4,55 der schwächste, in der Nacht „Nebelgebirge“ mit 3,40. [gemessen: F0-Kontrast] Die Fokusnamen darüber sind in Ordnung. Die Ähnlichkeit der Versalien ist zusätzlich ein Leseproblem, auch wo der Kontrast reicht. [Bild: `01`, `03`, `45`]

**Eriador und Minhiriath wirken bei 4× unfertig, obwohl die Leere geschichtlich stimmt.** Zwischen Bree und Bruchtal: 5,24 Symbole je 100×100 px, ohne Busch und Gras 2,66, davon 0 Dörfer, 17 Ruinen, 143 Bäume, 212 Busch- oder Grashalme. Minhiriath: 2,96 ohne Busch und Gras, 3 Dörfer, 0 Felder. Zum Vergleich der Pelennor: 11,63 ohne Busch und Gras, 49 Dörfer, 13 Felder. [gemessen] Im Bild ist das eine große beige Fläche mit einem dünnen blauen Geäder und der Oststraße als einzigem Halt. [Bild: `41`, `40`] Busch und Gras sind da, sie füllen die Fläche aber nicht. [gemessen: sie stellen in Eriador gut ein Drittel der Symbole, die Fläche bleibt hell]

**Am 15. März liegen zu viele Wahrheiten übereinander.** Schatten, Besatzungsfarbe, Leuchtfeuer, sechs Reiseketten und die weiteren Wege teilen sich Gondor. [Bild: `35`, auch `05` und `11`] Einzeln ist jede Ebene klar, die Kontrolle ohne Atmosphäre ist ein eigenes Bild (`25`). Zusammen wird die Landschaft zur Unterlage der Handlung. [Bild]

**Die Legende der Grenzen nennt vier Mächte und färbt fünf.** Die Plakette führt Gondor, Rohan, Isengart und Mordor. [Code: `middle_earth_hud.py` Zeilen 3001–3005] „Freie Völker“ ist eine eigene Farbe und liegt auf Arnor, dem Auenland, Lindon, Bruchtal, Lórien und dem Waldlandreich. [Code: `grenzen_ringkrieg.json` Zeilen 5 und 21–31] Im Bild hat Eriador eine Tönung, die in der Plakette keinen Namen hat. [Bild: `01`, `03`, `45`] „Verödet“ fehlt in derselben Liste und wird erst nach dem Fall wichtig.

**Moria ist ab 3× ein Schnitt durch den Berg, und er liegt auf den Gipfeln.** Die Hallenfläche ist die geglättete Provinzmaske der unterirdischen Titel, darüber die Kammernamen. [Code: `draw_subterranean_halls`, Zeilen 756–874; `MORIA_CHAMBER_LABELS` in `map_labels.py` Zeilen 29–37] Im Bild sitzt ein helles, kantiges Feld mit Säulenandeutung mitten in den Bergsymbolen, Westtor und Osttor daneben, Fangorn und Isengart im selben Ausschnitt noch voll beschriftet. Es erklärt die Reise durch den Berg. Es sieht nach einem Plan aus, der auf die Karte gelegt wurde. [Bild: `06`]

**Der seltene lange Frame liegt über einem 60-Hz-Takt.** Der Mittelwert besteht. Der 95-%-Wert beim Schieben ist 18,7 ms, das Maximum 33,7 ms, beim Zoomen 35,4 ms. [gemessen: A.3, n = 100, alle Ebenen, Tag 173] Ob man das am Gerät als Ruck sieht, habe ich ohne echtes Fenster nicht geprüft. [Annahme: einzelne Frames über 16,7 ms sind beim Ziehen spürbar, der Mittelwert von 8 ms trägt den Alltag]

**Orte außerhalb der 20 Passpunkte können um Dutzende Datenpixel daneben liegen.** 76 px Leave-one-out-Maximum. Bei 4,1× sind das rund 150 Bildschirm-Pixel, weil ein Datenpixel dort etwa zwei Bildschirm-Pixel deckt. [gemessen am JSON-Fehler und an der Zoomrechnung] Die Filmstationen selbst sind die Passpunkte und die nachgezogenen Etappen; der Fehler gilt für den automatischen Rückfall. [Code: `load_eigene_coordinates`] Ob jeder Passpunkt auf dem richtigen Hügel sitzt, habe ich nicht gegen einen Atlas geprüft. [Annahme: die 20 Punkte sind dort, wo sie gesetzt wurden; die Karte kann sie trotzdem an der falschen Bucht haben, wenn der Setzer sich irrte]

---

## 5. Fünf Verbesserungen

**1. Dem Papierstil dieselben Landschaftsfarben geben wie dem Farbstil, nur schwächer.**  
Auenland, Lórien, Düsterwald und Fangorn sind im Zeichner schon als Masken da und werden im Papier bewusst ausgelassen. [Code: Zeilen 1674–1678 gegen 1649–1660] Eine blasse grüne, goldene und rußige Lasur würde die Reiseansicht lesbar machen, ohne den Federcharakter aufzugeben. Heute muss man C drücken, um Mittelerde zu erkennen. [Bild: `02` gegen `03`]  
Aufwand: klein. Eine zusätzliche Waschliste im Papierzweig, danach die drei Pyramiden neu zeichnen.

**2. Die zwölf Reisestationen schon bei 1× zeigen.**  
Hobbingen, Bree, Bruchtal, Moria-Tore, Caras Galadhon, Isengart, Edoras, Helms Klamm, Minas Tirith, Osgiliath, Minas Morgul, Barad-dûr. Ihre Namen beginnen bei 1,45×, ihre gebackenen Zeichen erst auf Kachelstufe 3, also ab etwa 1,12×. [Code: `city_icons.py` 1122–1133; `karte_zeichnen.py` 1475 und 2212–2213] Barad-dûr wird bereits zur Laufzeit in Weltgröße gezeichnet; dasselbe Muster trägt die wenigen anderen. In `01` fehlt genau diese Schicht. In `07` ist sie da und lesbar, der Kollisionsprüfer fand bei 1× wie bei 4× null Treffer, es ist also Platz. [gemessen] [Bild]  
Aufwand: mittel. Wenige Symbole von Detailstufe 1 auf 0 heben oder sie wie Barad-dûr zur Laufzeit zeichnen, und die Namensschwelle dieser zwölf auf 1,0 setzen. Nicht die ganze Ortsliste.

**3. Uncial für die Kartusche und die Meere behalten, die Reichsnamen in einer deutlicheren Antiqua setzen, den Golf von Lhûn dunkler machen.**  
Die Hierarchie steht schon in `stil.json`: Uncial für Reiche und Meere, Serif für Landschaften, kursiv für Flüsse. [Code: `schrift_stufen`] An der Übersicht scheitert die oberste Stufe an den Kapitälchen. [Bild: `01`, `08`, `45`] Der Golf von Lhûn ist mit 3,05 der einzige Fokus-nahe Name unter 4,5. [gemessen] Eine Serif-Antiqua in derselben Größe, mit dem vorhandenen Hof, würde die Reiche auf Anhieb lesbar machen und den Atlas-Ton behalten.  
Aufwand: klein bis mittel. `label_render.py` und die Stufen in `stil.json`, kein neues Kachelbild, weil die Namen zur Laufzeit entstehen.

**4. Eriador und Minhiriath als gezeichnete Wildnis füllen, nicht als leeres Blatt und nicht mit Dörfern.**  
Die Dichte 2,7 bis 3,0 Kernsymbole je 100 px bei 4× ist ein Fünftel des Pelennors, und das Bild ist entsprechend blank. [gemessen] [Bild: `41`, `40`] Die Entscheidung, Ruinen nur an Fornost, Annúminas, Tharbad und ihresgleichen zu setzen, ist richtig. [Code: Zeilen 1364–1366] Was fehlt, ist Flächenzeichnung: alte, unterbrochene Straßenspuren, Hügelkuppen in weiterem Abstand, eine etwas dichtere Gras- und Bruchschraffur, sodass die Leere nach verfallenem Arnor aussieht. Das Auenland daneben zeigt, dass das Zeichenrepertoire das kann. [Bild: `07`]  
Aufwand: mittel. Platzierungsregeln in `generate_all_symbols`, ein neuer Kachellauf. Keine neuen Ortsnamen nötig.

**5. Die Grenzen-Legende vervollständigen und den 15. März entzerren.**  
„Freie Völker“ und „Verödet“ gehören in die Plakette neben die vier genannten Farben. Die Daten und die Farben gibt es, die Liste ist fest auf vier Einträge geschrieben. [Code: Zeilen 3001–3005; `grenzen_ringkrieg.json` Zeilen 2–10] [Bild: `01`, die Tönung über Eriador ohne Namen]  
Dazu am Höhepunkt: der Schatten sollte die Herrschaftsfarbe abdunkeln, statt als zweite, braungraue Decke darüber zu liegen, und die weiteren Wege in der Übersicht dünner bleiben als die Gefährten. In `35` ist jede einzelne Ebene berechtigt und die Summe zu dicht; `25` zeigt, dass die Karte ohne den Schatten sofort wieder lesbar ist. [Bild]  
Aufwand: klein für die Legende. Mittel für die Stapelung von Schatten und Wegen, reine Laufzeit, kein neuer Kachellauf.

---

Kurz: Die Karte ist eine echte Mittelerde, gezeichnet aus der Provinzgeografie und nicht aus einer übernommenen Grafik, und sie erzählt den Ringkrieg auf derselben Uhr wie die Wege. Am stärksten ist sie im Farb- oder Nachtstil zwischen 2× und 4×, im Auenland und über Gondor am 15. März, wenn man eine Ebene nach der anderen lesen darf. Am schwächsten ist sie dort, wo man sie zuerst sieht: Papier, 1×, Reichsnamen in Uncial, Stationen ohne Namen.
