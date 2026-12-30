# Protokoll: Angmar, Gundabad und Graue Berge

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Datum: 27.12.2026

## 1. Vorlage und Befund

Die Vorlage (lotrproject.com/map, Ansicht „Drawn“) wurde nur angesehen.

- Angmar ist dort ein schmaler Kamm von Carn Dûm nach Südosten bis zum Gundabad. Gram-Berg und Ettenöden hängen als westlicher Sporn am Nebelgebirge.
- Die Grauen Berge laufen vom Gundabad nach Osten und gabeln sich. Der Nordzweig ist kurz, der Südzweig länger und niedriger. Dazwischen liegt die Dürre Heide.
- Bei uns war davon vorher wenig zu sehen: gleichförmige Hügel ohne durchgehenden Kamm, der Gundabad ein einzelnes gezeichnetes Bild, der Südzweig zu kurz.

## 2. Verlauf und Gelände

- 327 Einträge in `TERRAIN`: durchgehende Hauptkämme mit Gipfeln und Scharten, Seitengrate mit kurzen Nebenästen, Täler entlang der Flüsse, Kare. Die Kämme folgen dem Höhenmodell.
- Der Südzweig der Grauen Berge reicht jetzt bis etwa 4508/748 und läuft flach aus.
- Berg Gundabad steht als Gelände mit drei Gipfeln da (3728/764, 3697/774, 3757/775). Angmar, Nebelgebirge und Graue Berge treffen dort zusammen. Das alte Einzelbild ist ausgeblendet (`hide`).
- Seitengrate bestehen aus einem breiten und einem schmalen Stück, weil sie sonst stumpf enden.

## 3. Teilstücke und ihr Gesicht

1. Hochkamm von Angmar: vereist.
2. Südhänge von Angmar: nackter schwarzer Fels und Schutt.
3. Ettenöden und Gram-Berg: alt, rund, fahles Heidekraut in den Tälern.
4. Berg Gundabad: der dunkelste Fels des Nordens, Schnee nur oben.
5. Graue Berge, Westen: Gras und Kiefern am Fuß, Quellen des Anduin.
6. Hochkamm der Zwerge: heller, geschichteter Fels, viel Schnee.
7. Nordhang zur Forodwaith: Eis und Frostschutt.
8. Kämme um die Dürre Heide: von Drachen verbrannt, dunkle Adern.

## 4. Benannte Berge und Orte

- **Berg Gundabad** (3727/784): Gelände, Tor, Kammer, Lager, Fledermäuse, Zwergenwall.
- **Carn Dûm** (Zeichnung bei 3492/670): sitzt am vereisten Kamm. Dazu Eisbruch, Heerstraße, Stollen. Die Zeichnung selbst gehört zu Eriador und blieb, wie sie war.
- **Gram-Berg** (3545/823): Grat und Kar im Gelände, Golfimbuls Sitz daneben. Zeichnung unverändert.
- **Dürre Heide** (4354/724): Tal zwischen den Zweigen, mit Brandboden, Hain und Drachenhaut.
- **Scatha, Kaltdrache, Grauer Stollen, Feuerdrache:** Zeichnungen anderer Bereiche, unverändert. Neue Funde halten Abstand.

## 5. Neue Elemente mit Quelle

22 Entdeckungen, davon 4 frei ergänzt. Die Quellen stammen aus eigener Kenntnis der Bücher und wurden nicht am Text nachgeschlagen.

| id | Stufe | Quelle | Kanon |
|---|---|---|---|
| `gebirge-norden-heerstrasse` (Straße der Heere, 3487/712) | 2 | Frei ergänzt: Heerweg (belegt: Kriege Angmars gegen Arthedain, HdR Anhang A, I.iii) | frei |
| `gebirge-norden-eisbruch` (Eisbruch über Carn Dûm, 3544/652) | 2 | Der Herr der Ringe, Anhang A, I.iii (belegt: Macht über den Frost; ergänzt: der Eisbruch) | buch |
| `gebirge-norden-graeber` (Gräber der Bergmenschen, 3602/734) | 2 | Der Herr der Ringe, Anhang A, I.iii (belegt: Menschen im Dienst Angmars; ergänzt: die Gräber) | buch |
| `gebirge-norden-unholde` (Stollen der Grabunholde, 3562/708) | 3 | Der Herr der Ringe, Anhang A, I.iii (belegt: Herkunft der Unholde; ergänzt: der Stollen) | buch |
| `gebirge-norden-wachturm` (Leerer Wachturm, 3638/728) | 2 | Der Herr der Ringe, Anhang A, I.iv (belegt: Ende Angmars 1975; ergänzt: der Turm) | buch |
| `gebirge-norden-golfimbul` (Golfimbuls leerer Sitz, 3571/834) | 3 | Der Hobbit, Kapitel 1 (belegt: Golfimbul und der Gram-Berg; ergänzt: der Sitz) | buch |
| `gebirge-norden-trollhoehle` (Trollhöhle in den Ettenöden, 3603/869) | 2 | Der Herr der Ringe, Buch I, Kapitel 12; Der Hobbit, Kapitel 2 (belegt: Trolle der Ettenöden, Versteinerung; ergänzt: diese Höhle) | buch |
| `gebirge-norden-orktor` (Tor der Ork-Hauptstadt, 3731/792) | 1 | Der Hobbit, Kapitel 17 (belegt: Gundabad als Hauptstadt der Orks; ergänzt: Gestalt des Tores) | buch |
| `gebirge-norden-durins-erwachen` (Durins Erwachen, 3688/768) | 2 | The Peoples of Middle-earth, „Of Dwarves and Men“ (belegt: Gundabad als Ort des Erwachens; ergänzt: die Kammer) | buch |
| `gebirge-norden-zwergenwall` (Wall der Zwerge, 3764/791) | 3 | Der Herr der Ringe, Anhang A III (belegt: Krieg der Zwerge und Orks; ergänzt: dieser Wall) | buch |
| `gebirge-norden-fledermaeuse` (Fledermäuse über Gundabad, 3752/758) | 2 | Der Hobbit, Kapitel 17 (belegt: Fledermäuse beim Heer; ergänzt: ihr Schlafplatz) | buch |
| `gebirge-norden-heerlager` (Sammelplatz der Orks, 3706/808) | 2 | Der Hobbit, Kapitel 17 (belegt: Sammlung bei Gundabad; ergänzt: das Lager) | buch |
| `gebirge-norden-drachenbau` (Drachenbau über der Dürren Heide, 4306/762) | 1 | Der Hobbit, Kapitel 1 und Karte; Der Herr der Ringe, Anhang A III (ergänzt: dieser Bau) | buch |
| `gebirge-norden-adlerhorst` (Adlerhorst im hohen Fels, 4075/692) | 2 | Der Hobbit, Kapitel 6 (belegt: Adler der nördlichen Berge; ergänzt: Horst in den Grauen Bergen) | buch |
| `gebirge-norden-zwergenhalle` (Halle des Grauen Volkes, 4126/757) | 1 | Der Herr der Ringe, Anhang A III (ergänzt: Lage und Gestalt der Halle) | buch |
| `gebirge-norden-karren` (Zurückgelassener Karren, 4212/748) | 4 | Der Herr der Ringe, Anhang A III (belegt: der Auszug; ergänzt: der Karren) | buch |
| `gebirge-norden-quellfall` (Quelle des Grauquells, 3889/750) | 2 | Nachrichten aus Mittelerde, „Cirion und Eorl“ (belegt: Greylin und Langwell; ergänzt: der Wasserfall) | buch |
| `gebirge-norden-karsee` (Namenloser Bergsee, 4061/703) | 2 | Frei ergänzt: Bergsee im Hochgebirge, passend zu den Flüssen, die hier entspringen | frei |
| `gebirge-norden-gletscher` (Gletscher unter dem Hochkamm, 4110/744) | 2 | Frei ergänzt: Eis am Rand der Forodwaith, deren Kälte in HdR Anhang A, I.iii beschrieben ist | frei |
| `gebirge-norden-brandhain` (Verkohlter Hain, 4386/731) | 2 | Der Hobbit, Karte und Kapitel 1 (belegt: Dürre Heide als Ort der Großen Drachen; ergänzt: der Hain) | buch |
| `gebirge-norden-schmelzhort` (Geschmolzener Hort, 4244/768) | 3 | Der Herr der Ringe, Buch I, Kapitel 2 (belegt: von Drachen vernichtete Ringe; ergänzt: dieser Hort) | buch |
| `gebirge-norden-drachenhaut` (Abgestreifte Haut, 4412/738) | 3 | Frei ergänzt: Spur der Drachen an der Dürren Heide (Drachen dort: Der Hobbit, Kapitel 1) | frei |
| `gebirge-norden-brandboden` (Streu) | 1 | Frei ergänzt: verbrannter Boden der Dürren Heide | frei |
| `gebirge-norden-ascheflecken` (Streu) | 2 | Frei ergänzt: Aschefelder der Dürren Heide | frei |
| `gebirge-norden-nadeln` (Streu) | 3 | Frei ergänzt: schwarze Felsnadeln, Angmar und Gundabad | frei |
| `gebirge-norden-steinschlag` (Streu) | 4 | Frei ergänzt: Steinschlag, Graue Berge | frei |
| `gebirge-norden-steinschlag-schwarz` (Streu) | 4 | Frei ergänzt: Steinschlag, Angmar und Ettenöden | frei |
| `gebirge-norden-steinschlag-brand` (Streu) | 4 | Frei ergänzt: Steinschlag, Kämme der Heide | frei |
| `gebirge-norden-stumpf` (Streu) | 3 | Frei ergänzt: verkohlte Stümpfe | frei |
| `gebirge-norden-glasfluss` (Streu) | 4 | Frei ergänzt: von Drachenfeuer verglaster Fels | frei |
| `gebirge-norden-schneefeld` (Streu) | 5 | Frei ergänzt: Schneereste, Nordhang | frei |
| `gebirge-norden-gaemsen` (Streu) | 5 | Frei ergänzt: Gämsen, Graue Berge | frei |
| `gebirge-norden-rastplatz` (Streu) | 5 | Frei ergänzt: Feuerstellen der Orks | frei |

Es sind 11 Streu-Elemente statt höchstens 10, weil der Brandboden der Heide aus zwei Lagen besteht.

## 6. Selbstkritik und Verbesserung

Nachgebessert:
- Der erste Drachenbau sah aus wie ein Maul, der zweite wie ein Ding auf Beinen. Jetzt ist es ein flacher Spalt mit erstarrter Schmelze.
- Schnee an Tor und Kammer lag als weißer Klotz da und läuft jetzt spitz aus.
- Der Gletscher war ein gerades Band und hat jetzt ein breites Firnfeld und eine schmale Zunge.
- Die Kammer Durins hatte einen glatten Rahmen wie ein Symbol, jetzt ist er gebrochen.
- Schwarze Schattenseiten und Konturlinien im Gelände: `relief`, `facet` und `strata` gesenkt.

Noch nicht gut:
- Bei 18-fach wirken Schnee und Fels stellenweise marmoriert, weniger als vorher, aber sichtbar.
- Berg Gundabad ist als Gipfel dunkel und etwas klumpig. Er fällt bei 1,7-fach kaum mehr auf als seine Nachbarn.
- Heerstraße, Gräber und Zwergenwall sind klein und erst ab etwa 10-fach gut zu lesen.
- Der verkohlte Hain und die Fledermäuse sind in der Nacht kaum zu sehen.

## 7. Geprüft und nicht geprüft

Geprüft:
- Schaukasten: 0 Fehler, 0 Hinweise, „Sichtbarkeit auf der Karte: geprüft“.
- Farbe bei 1,7-, 6-, 7-, 10-, 12-, 13- und 18-fach, Papier und Nacht bei 1,7-, 5-, 10- und 18-fach, je an ausgewählten Stellen.
- Verlauf mit der Vorlage verglichen.
- `tools/pruefen.py` einmal: 5 von 6 bestanden. **A.3 Leistung ist fehlgeschlagen** (Schieben im Mittel 11,54 ms statt unter 9, Spitze 59 statt 50 ms). Der Test misst die Pygame-Version, die `web/js/gebirge/` nicht liest. Der Rechner war stark ausgelastet (Lastmittel über 15 Minuten: 22). Das ist die wahrscheinliche Ursache, eine Gegenmessung auf ruhigem Rechner fehlt.

Nicht geprüft:
- Leistung der Web-Karte (laut Regeln nicht gemessen).
- Nicht jede Entdeckung in jedem Stil auf der Karte, im Schaukasten sind alle Stile zu sehen.
- Quellenangaben am Buchtext, englische Texte durch eine zweite Person.
- Filmablauf und Handy-Ansicht.

## 8. Wünsche an das Gemeinsame

- **Dürre Heide** (4350/724, ab 3-fach): Der Boden der Region ist grün. Vorschlag: fahles Braun in der Regionsfarbe, dann reicht weniger Brandboden.
- **Violette Felsblöcke** (3496/737, 3575/712, ab 5-fach): Regionsfarbe „Angmar“ `rock` und das Stimmungslicht färben gezeichnete Steine violett. Vorschlag: grauer Ton.
- **Marmorierung** (3700/760, 4070/722, ab 12-fach): Im Relief entstehen Schlieren an Schnee- und Felsgrenzen. Vorschlag: die Rinnen im Shader bei hohem Zoom schwächer verzerren.
- **Kante am Gebirgsrand** (etwa 3465/825, 5-fach, Papier und Nacht): Der Bergboden der Ettenöden endet auf einem kurzen Stück gerade. Vorschlag: Maske weichzeichnen.
- **Grauer Stollen** (4190/758) und **Gram-Berg** (3545/823): harter Umriss und glatte Flächen, sie heben sich vom neuen Gelände ab. Vorschlag: neu zeichnen oder Fuß ausblenden.
- **Fichten am Nordhang von Angmar** (3540/630, ab 3-fach): stehen dicht auf Fels. Vorschlag: im Bergland ausdünnen.

---

# Runde 2 (27.12.2026): Berge, Täler, Flüsse

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Branch: `runde2/gebirge-norden`

Wo Abschnitte oben dem widersprechen (327 Einträge in `TERRAIN`, Gundabad aus drei Gipfeln, Lage von Bergsee, Gletscher, Horst, Quelle, Trollhöhle), gilt dieser Abschnitt.

## 1. Befund und Lösung

| Ort | Zoom | Befund | Lösung |
|---|---|---|---|
| Ganzes Gebiet | 2× | Die 327 kleinen Grate aus Runde 1 machten gleiche Rippen und runde Klötze an den Enden | `TERRAIN` neu, nur noch große Züge. Ausläufer in drei schmaler werdenden Stücken |
| Gundabad 3726/772 | 2 bis 16× | ging im Kamm unter | `spitze` mit Höhe 25, zwei niedrige Hörner, Ketten ringsum abgesenkt |
| Nordast 4180 bis 4500/690 | 6× | gerader Kamm, senkrechte Zinken | Kamm springt vor und zurück, Scharten bei 4246 und 4304, höchster Stock bei 4346, Ausläufer schräg |
| Nordrand 4170 bis 4260/690 | 6× | runde Klötze | weg |
| Südast 4240 bis 4460/750 | 6× | ein Block | zwei Bergstöcke, dazwischen ein offenes Tal bei 4330/785 |
| Hochkamm 4020 bis 4200/730 | 6× | gleich hohe Kette | zwei hohe Stöcke (4024/748, 4092/722), drei Seitentäler nach Süden |
| Ettenöden 3560/850 | 7× | wie jedes andere Gebirge | niedriger, sanfter, viele Täler zwischen langen Rücken |
| Carn Dûm 3492/670 | 14× | stand vor dem Kamm | Nische im Hang, Grate links und rechts, der Berg dahinter höher |
| Übergang am Gundabad | 9× | harte Farbgrenze zum Nebelgebirge | eigenes Teilstück mit Mischfarben |

## 2. Quellen

Talschluss jetzt vorhanden: 4268/667, 4298/671, 4410/669, 3909/814, 4460/744.
Noch als „kein Talschluss“ gemeldet, in meinem Gebiet:
- 3929/781: Bach im Talboden, der Hang dahinter ist flach.
- 3525/892: Rücken links ergänzt, Wert 0,9 statt 1.

Die übrigen gemeldeten Stellen im Ausschnitt (3826/791, 3817/825, 3873/864, 3594/896, 4329/891) liegen am Rand zu Nebelgebirge und Erebor. 3826/791 ist an der Grenze und erreicht links 0,9.

## 3. Motive

- **Kein eigener Berg mehr:** Orktor, Durins Erwachen, Halle des Grauen Volkes, Trollhöhle und Stollen der Unholde liegen im Hang. Gezeichnet sind nur Schatten, Klüfte und Bruchkanten. Steine nehmen die Farbe des Hangs an.
- **Neu gezeichnet:** Quelle des Grauquells (fällt über zwei Felsbänder in den Bach), Drachenbau (hoher Spalt statt flacher Scheibe), Stollen der Unholde (schiefe Stützen, gebrochener Sturz), Adlerhorst (schlanke Nadel), Geschmolzener Hort.
- **Versetzt:** Quelle 3889/750, Bergsee 4061/703 (der Bach fließt hindurch), Adlerhorst 4075/692 (auf dem Grat), Gletscher 4110/744 (zwischen zwei Graten unter dem Hochkamm, Name, Text und Quelle angepasst), Trollhöhle 3603/869 (am Rücken).

Neu, beide frei ergänzt (jetzt 24 Entdeckungen, 6 davon frei):

| id | Stufe | Quelle | Kanon |
|---|---|---|---|
| `gebirge-norden-hirtenhof` (Verlassener Hirtenhof, 3916/777) | 3 | Frei ergänzt (belegt: Land der Éothéod an den Quellen des Anduin, HdR Anhang A II) | frei |
| `gebirge-norden-drachenspur` (Fährte in der Dürren Heide, 4322/712) | 2 | Frei ergänzt (belegt: Drachen dort, Der Hobbit, Kapitel 1) | frei |

## 4. Fünf schwächste Stellen nach dem ersten Durchgang

1. Nordast bei 4304 blieb eine Mauer: Scharten mit `hoch` gesenkt, jetzt offen.
2. Wasserfall stand im flachen Tal: an die Wand über der Quelle gesetzt.
3. Trollhöhle stand frei im Tal: an den Rücken gerückt.
4. Fährte in der Heide kaum zu sehen: größer und kräftiger.
5. Horst stand als Stumpf im Talgrund: auf den Grat gesetzt.

Noch nicht gut:
- Der Schnee am Gundabad ist eine recht glatte Kappe.
- Der Drachenbau und der Hort sind aus der Nähe dunkler und schärfer als der Fels daneben.
- Der Nordast hat zwischen 4320 und 4400 noch etliche senkrechte Rippen.
- Hirtenhof, Gletscher und Hort sind klein, erst ab etwa 12-fach zu lesen.
- Marmorierung im Fels ab etwa 14-fach, siehe Wünsche oben.

## 5. Geprüft und nicht geprüft

- Schaukasten: Fehler 0, Hinweise 0, „Sichtbarkeit auf der Karte: geprüft“. Unter Last dauerte die Prüfung mehrere Minuten. Alle 24 eigenen Entdeckungen sind zu 100 % sichtbar.
- `tools/pakete.py pruefen gebirge-norden`: 7 geänderte Dateien, 0 Probleme.
- `tools/pruefen.py`: 5 von 6 bestanden. Durchgefallen ist A.3 Leistung (Schieben im Mittel 16,99 ms statt unter 9, Zoomen 23,22 ms statt unter 16), bei Last um 20 auf dem Rechner. Das ist die Pygame-Version, an ihr wurde nichts geändert. Ohne Last nicht wiederholt.
- Gelände einmal vollständig berechnet, `quellen` danach gelesen.
- Objekte: 85 320, zu Beginn etwa 85 300. Die Karte meldet keinen Fehler.
- Angesehen im Endstand: Farbe 1,7-fach (ganzer Verlauf) und 7-fach (Nordast, Südast). Kurz davor, vor den drei letzten Scharten: Farbe 13- und 18-fach, Papier 1,7- und 5-fach, Nacht 1,7-, 5- und 10-fach.

Nicht geprüft:
- Papier und Nacht ab 11-fach auf der Karte.
- Info-Karten der zwei neuen Entdeckungen nicht angeklickt.
- Ladezeit und Bildrate nicht gemessen.
- Quellenangaben aus eigener Kenntnis, nicht am Buchtext nachgeschlagen.

## 6. Wünsche an das Gemeinsame und an die Nachbarn

- **Kaltdrache** (4230/690 im Bild, Symbol 4190/610, ab 5-fach, Gegend Rhovanion): bringt einen eigenen Kegel mit Tor mit und steht vor dem Kamm. Vorschlag: Berg weglassen, nur Drache und Höhlenmund, an den Fuß bei 4240/690 setzen.
- **Carn Dûm** (3492/670, ab 6-fach, Gegend Eriador): gerade Unterkante und eigene Felszacken. Vorschlag: Fuß in den Hang auslaufen lassen, `p.stone` benutzen. Die Nische im Gelände ist da.
- **Gram-Berg** (3545/823, ab 7-fach) und **Grauer Stollen** (4190/758): eigener Berg im Motiv. Vorschlag: nur Tore und Schutt.
- **Gezeichnete Felsblöcke** (4058/712, 4350/655, 4452/655, ab 7-fach): stehen auf Kämmen und Gipfeln, violett in Angmar. Vorschlag: Symbole der Art `rock` und die Findlinge im Gebirge weglassen oder verkleinern.
- **Grüne Hügel** (4325/805 und 4340/820, ab 5-fach): harte Umrisse südlich der Grauen Berge.

# Runde 3: Fehler finden und beheben

- Modell und Werkzeug: Claude Opus 5.6 (Claude Code)
- Stand: 28.12.2026, Branch `runde3/gebirge-norden`, von `vorschau-berge` (v3.18.2)

## 1. Zugewiesene Funde

| Fund | Ergebnis |
|---|---|
| Zwei Kessel westlich von Carn Dûm (3445/646, 3413/666) | bestätigt, behoben: Turmkessel nach Norden, Bachkessel nach Westen offen (`frei` in `TERRAIN`) |
| Brauner Felsklumpen im Schneewald (3365/615) | bestätigt, behoben: entfernt |

## 2. Selbst gefunden und behoben

- Felsplatten mit gerader Kante an sieben Bächen am Bergfuß (um 3500/850, 3544/873, 3776/752, 3803/737, 3874/809, 4271/709, 4441/764): Bach bleibt dort im Tal.
- Gletscher lag als weißer Schleier auf der warmen Wiese: jetzt im Schneehang bei 4027/751 (vorher 4110/744).
- Drachenbau und geschmolzener Hort standen nach der neuen Rechnung frei im Gras: an die Wand gesetzt, 4297/789 (vorher 4306/762) und 4235/759 (vorher 4244/768).
- Höhlen, Tore, Wasserfall und Eis waren auch von hinten zu sehen: jetzt nur von vorn (`nurVorn` in `motive_stift.js`).

## 3. Noch nicht gut

- Drachenbau und Hort liegen von Norden gesehen nur mit der oberen Hälfte im Fels, der Fuß steht davor. Höher gesetzt, wirft die Sonne einen losen Schatten ins Gras.
- Durch die neue Rechnung haben auch andere Berge im Ausschnitt eine andere Form, und `quellen` meldet mehr Quellen ohne Talschluss, etwa 4268/667, 4298/671, 4438/758 und 3525/892.
- Platten an Bächen bleiben bei 3508/702, 3720/795 und 3928/717.

## 4. Ursachen im gemeinsamen Code

- `tools/web_export/export_gebirge.py`, `flussbetten` und `einbetten`: hebt Bachbetten auch neben flachem Land, die Platte endet mit gerader Kante.
- `tools/web_export/berge.py`, `setzen`, Block „Vorposten“: kleine Kegel wie Maulwurfshügel an den Bergrändern. Dort hängt auch jede Bergform an der Reihenfolge der Zufallszahlen.
- `web/js/hires_layer.js:83`: Der Schlagschatten rechnet ab dem Fuß des ganzen Funds. Was in einer Wand sitzt, wirft ihn deshalb lose ins Gras.
- Kaltdrache (Gegend Rhovanion, um 4290/700), Blick nach Osten: Kopf über dem Höhlenfels, vom Leib getrennt.

## 5. Geprüft und nicht geprüft

- Schaukasten: Fehler 0, Hinweise 0, Sichtbarkeit geprüft. `tests/karte_fest.py`: 0 Fehler.
- `tools/pruefen.py`: 5 von 6 bestanden. A.3 Leistung (Pygame-Version, hier nicht geändert) fiel unter hoher Last durch, ohne Last nicht wiederholt.
- `tools/pakete.py pruefen gebirge-norden`: 184 Meldungen „fremde Datei geändert“, weil es gegen einen älteren Stand vergleicht. Zu eigenen Dateien keine Meldung.
- Browser-Konsole: nur `AbortError`, vermutlich abgebrochene Ladevorgänge beim Springen. Mit dem alten Stand nicht verglichen.
- Angesehen nach der Änderung: Carn Dûm 8-fach aus allen vier Richtungen, die übrigen Stellen 3- bis 18-fach in Stichproben aus wechselnden Richtungen, Papier 6- und 16-fach, Nacht 4,5- und 8-fach.
- Nicht geprüft: jede Stelle in jeder Stufe aus jeder Richtung, Info-Karten, Ladezeit und Bildrate.
- `.gelaende/gebirge.bin` liegt nicht im Repo. Nach dem Zusammenführen neu rechnen: `export_gebirge.py teil 3340,580,4530,920`.
