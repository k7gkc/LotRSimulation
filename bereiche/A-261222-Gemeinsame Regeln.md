# Gemeinsame Regeln für alle vier Bereiche

Gilt für jedes Modell. Dazu gelten die Grenzen aus `AGENTS.md`. Bei Widerspruch gilt für die Arbeit an einem Bereich dieses Dokument.

## 1. Ziel

Die Karte soll sich anfühlen wie ein Google Earth für Mittelerde: Wer hineinzoomt, sieht immer mehr und findet immer wieder Neues. Alles ist selbst gezeichnet, wirkt wie von einer Hand und passt zu Tolkiens Welt am Ende des Dritten Zeitalters.

Messlatte: Ein Ausschnitt bei 9× zeigt Dinge, die bei 5× fehlen, und wer sie anklickt, erfährt etwas.

## 2. Umfang, für alle gleich

Gleiche Vorgaben machen die vier Ergebnisse vergleichbar.

| Was | Menge |
|---|---|
| Entdeckungen | 40, davon in Stufe 1 bis 4: 5, 10, 13, 12 (je ±2) |
| Streu-Elemente | 8 Sorten, die Gegenden unterscheidbar machen |
| Orte mit Standard-Zeichnung | mindestens 3 bekommen eine eigene, wenn der Bereich so viele hat |
| Entdeckungen mit `days` | mindestens 5, passend zur Handlung |
| `canon: "frei"` | höchstens 8 |

Danach ist eine Ideenrunde möglich: bis zu 12 weitere Entdeckungen und 4 Streu-Elemente. Anregungen und Spielregeln dafür stehen in `A-261222-Ideen aus der Mod-Karte.md`.

Die vorhandenen Beispiele zählen mit und dürfen verbessert werden. Wenn die Zeit knapp wird: lieber weniger und gut. Die Menge dann im Protokoll begründen.

Verteilung: Jede Gegend des Bereichs bekommt etwas, nicht nur die bekannten Orte. Leere Flächen dürfen es bleiben, wo Tolkien Leere beschreibt.

## 3. Inhalt

1. Quellen: Der Herr der Ringe, Der Hobbit, die Anhänge, Nachrichten aus Mittelerde, das Silmarillion und die Filme. Die Handlung der Karte folgt den Filmen, die Welt den Büchern.
2. Zeit: Drittes Zeitalter, Schwerpunkt Herbst 3018 bis Frühjahr 3019. Älteres erscheint als Ruine, Grab, Denkmal oder Spur.
3. Quelle ehrlich angeben. Unsicheres prüfen. Was sich nicht belegen lässt, ist `frei` oder fällt weg.
4. **Keine Zitate** aus Büchern oder Filmen, auch keine kurzen und keine Verse. Alles in eigenen Worten, auf Deutsch und Englisch. Eigennamen in der Schreibweise, die die Karte schon benutzt.
5. Nichts abzeichnen: keine Filmbilder, keine Buchillustrationen, keine fremden Karten oder Grafiken, auch nichts aus dem CK3-Mod. Eigene Entwürfe.
6. Mischung: Bauwerke, Natur, Tiere, Spuren der Handlung, Alltag der Völker und einige gut versteckte Kleinigkeiten.

## 4. Zeichenstil

**Verbindlich dazu: `A-261222-Stilleitfaden Mittelerde.md`.** Erwachsen und realistisch statt niedlich, jedes Bauwerk in der Formensprache seines Volkes, Szenen statt Symbole. Figuren und mindestens zwei Dorf- oder Ruinensorten zeichnet jedes Modell selbst, damit seine Handschrift erkennbar wird.

1. Eine einheitlich gezeichnete Karte, kein Spiel. Dünne braune Tuschekontur, ruhige Farben.
2. Nur Töne aus `TONE`. Keine Farbwerte im Code. Leuchtende Töne (`GLOW`, `LAVA`, `GHOST`) sparsam.
3. Kein Sockel, keine Scheibe, kein Kreis unter einer Zeichnung. Der Fuß löst sich ins Gelände auf: `fx({ foot })`, `tufts`, `rubble`.
4. Nichts verdeckt einen benannten Ort oder dessen Namen. Wasserdinge liegen im Wasser der Karte, ohne eigenen Teich. Höhlen, Pässe, Stollen und Bergfesten liegen im Gebirge der Karte, Waldszenen im Wald: vor dem Eintragen auf der Karte nachsehen, der Schaukasten meldet Ausreißer.
5. Größenverhältnisse bleiben glaubwürdig. Ein Mensch ist etwa 1,5 bis 2,5 Daten-Pixel hoch, ein Haus 3 bis 5.
6. In allen drei Stilen ansehen. Papier ist Sepia, dort trägt nur der Tonwert: Was sich nur im Farbton unterscheidet, verschwindet.
7. Keine Kopien: Streu-Elemente brauchen Varianten, die sich wirklich unterscheiden.

## 5. Was geändert werden darf

Nur diese beiden Ordner: `web/js/areas/<bereich>/` und `bereiche/<nr>-<bereich>/`. Dort ist der Auftrag selbst tabu.

- Keine Exporte starten (`tools/web_export/`): Alle vier Ordner teilen sich denselben Karten-Cache.
- Fehlt im Baukasten etwas, als Hilfsfunktion in die eigene Datei schreiben und im Protokoll unter „Wünsche an das Gemeinsame“ nennen.
- `ground` in `regions.json` wirkt erst nach einem Export. `rock`, `leaf` und `grass` wirken sofort.
- Walddichte (`web/js/hires_forest.js`) und Berge gelten für alle Bereiche. Jedes Gebirge hat eine eigene Form (`web/js/hires_mountains.js`), die Zuordnung steht in `web/js/ranges.js`. Keine eigenen Gebirge zeichnen, sondern Orte, Wege und Spuren darin. Keine Wälder mit Streu-Elementen auffüllen. Wünsche dazu ins Protokoll.
- **Orte bekommen kein eigenes Wasser.** Häfen und Flussstädte stehen an der echten Küste oder am echten Fluss. Lage und Versatz stehen in `web/js/shore.js`, Schiffe im offenen Wasser in `web/js/hires_ships.js`. Beides gehört zur Grundlage, Änderungswünsche ins Protokoll.
- Wege zeichnet `web/js/hires_roads.js` für alle Bereiche.
- Namenlose Dörfer (`web/js/hires_peoples.js`, `hires_elves.js`) und Figuren (`web/js/hires_figures.js`) haben eine gemeinsame Rückfallfassung. Nicht dort ändern, sondern im eigenen Bereich eigene zeichnen: `SMALL` in `places.js`. Benannte Orte zeichnet weiter der Bereich.
- Kein Eintrag im `CHANGELOG.md`. Den schreibt der Zusammenführer aus den Protokollen, sonst gibt es vier Konflikte.
- Committen auf dem eigenen Branch ist erwünscht. Nicht pushen, nicht mergen, keine PRs.

## 6. Ablauf

1. `AGENTS.md`, dieses Dokument, den Stilleitfaden, den Auftrag und `web/js/areas/README.md` lesen. Dann die Beispiele in allen vier `details.js` ansehen.
2. Karte starten (Port steht im Auftrag) und den eigenen Bereich bei 1×, 3×, 5×, 7×, 10× und 16× ansehen.
3. **Plan ins Protokoll schreiben**, bevor gezeichnet wird: Idee für den Bereich, Liste der Entdeckungen mit Stufe und Quelle.
4. **Probe:** 6 Entdeckungen und 1 Streu-Element, je Stufe mindestens eine. Im Schaukasten und auf der Karte ansehen, eigene Schwächen notieren, verbessern. Dem Nutzer drei Bilder zeigen und auf seine Antwort warten.
5. Den Rest in Schritten von etwa 10 Entdeckungen. Nach jedem Schritt prüfen, Protokoll ergänzen, committen.
6. Abschluss: Prüfung, Selbstbewertung, Bericht an den Nutzer.

## 7. Prüfen

- Schaukasten: `/bereich.html?area=<bereich>`. „Fehler“ muss 0 sein. Jeden Hinweis beheben oder im Protokoll begründen. Nach einigen Sekunden meldet er auch, welche Entdeckungen auf der Karte verdeckt sind. Warten, bis dort „Sichtbarkeit auf der Karte: geprüft“ steht.
- `../.venv/bin/python tools/bereiche.py pruefen <bereich>` muss ohne Probleme durchlaufen.
- Auf der Karte: jede Entdeckung einmal selbst ansehen und anklicken. Steht gerade ein Zeichen der Gefährten oder eines Heeres darauf, gilt der Klick dem Zeichen. Dann einen anderen Tag wählen. Stufe beim Hineinzoomen beobachten, nichts darf springen.
- Jede Zeichnung mit den sechs Fragen am Ende des Stilleitfadens prüfen.
- Browser-Konsole ohne neue Fehler.

Ist kein Browser verfügbar: Das im Protokoll offen sagen und den Nutzer um Bilder bitten. Nicht „geprüft“ schreiben, was nicht angesehen wurde.

## 8. Nachvollziehbar arbeiten

Im Protokoll steht, **wer** gearbeitet hat, **wie** und **warum**. Es wird während der Arbeit geführt, nicht am Ende erfunden.

- Entscheidungen mit Grund und verworfener Alternative. Besonders: Was wurde weggelassen und warum?
- Fehlschläge und Korrekturen gehören hinein. Sie kosten keine Punkte, verschwiegene schon.
- Wechselt das Modell, etwa wegen eines Limits, bekommt es eine eigene Zeile mit dem Zeitpunkt der Übernahme.
- Die Tabelle „Wer“ erscheint auf der Übersichtsseite. In „Anteil“ steht in wenigen Worten, was das Modell gebaut hat, zum Beispiel „Plan und Probe“. Endzeit bei jedem Commit nachtragen.
- Zeiten und Zahlen nur, wenn sie bekannt sind. Sonst „unbekannt“.
- Nicht in die Protokolle oder Zeichnungen der anderen Bereiche sehen, bevor die eigene Arbeit fertig ist. Die Beispiele aus dem Start sind ausgenommen.

Commit-Nachricht: `Bereich <nr>: <was>`, letzte Zeile `Modell: <Modell> (<Werkzeug>)`.
