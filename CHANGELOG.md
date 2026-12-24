# Changelog

Hier steht, **was** sich am Projekt geändert hat, **warum**, **wer** es gebaut hat (Mensch, Modell und Werkzeug) und **was der Nutzer wollte**. So lässt sich später nachvollziehen, welches Modell welchen Teil geliefert hat.

Am Projekt arbeiten mehrere Werkzeuge:

| Werkzeug | Modelle | Rolle bisher |
|---|---|---|
| Claude Code | Claude Opus | Review, Bewertung, Aufträge, kleinere Fixes, README, ab v2.3.0 auch Ausbau der Web-Karte |
| Antigravity | Gemini „Neon“ (Orchestrator), Gemini „Helium“ (Executor), Claude Sonnet (Ausweichmodell bei Limit) | Umsetzung der Karte |
| Grok Build | Grok 4.7 | Analyse der Karte |

Die Regeln für Modelle stehen in [AGENTS.md](AGENTS.md).

---

## Versionierung

Die Versionsnummer hat die Form `vHAUPT.NEBEN.FIX`.

- **HAUPT** steigt bei einem neuen Fundament, zum Beispiel einer eigenen Karte statt Wikimedia oder einer Web-Karte statt Pygame.
- **NEBEN** steigt bei einer neuen Funktion oder einem größeren Ausbau.
- **FIX** steigt bei einer Korrektur ohne neue Funktion.

Jeder Eintrag hat diese Felder. Ein Feld, das nicht zutrifft, wird weggelassen.

```markdown
## vX.Y.Z (JJJJ-MM-TT) Kurztitel

- **Gebaut von:** Modell (Werkzeug), bei Review auch „Review: Modell“
- **Wunsch des Nutzers:** was gewünscht war, kurz in eigenen Worten
- **Warum:** Problem oder Anlass
- **Änderung:** was konkret geändert wurde, mit Dateien
- **Entfernt oder reduziert:** was wegfiel
- **Geprüft:** wie geprüft wurde und mit welchem Ergebnis, auch Fehlschläge
- **Offen:** bekannte Schwächen, nächste Schritte
- **Commits:** Kurz-Hashes, bei PRs die PR-Nummer
```

Einträge, die vor dem 21.12.2026 entstanden, sind aus Git-Historie, PR-Beschreibungen und Review-Notizen **nachgetragen**. Bei ihnen ist die Zuordnung zum Modell nach bestem Wissen gemacht.

---

## v3.1.0 (2026-12-24) Paket Feinschliff: 18 Motive in Rhovanion neu gezeichnet

- **Gebaut von:** Grok 4.7 (Grok Build) die Schritte 1 und 2, Claude Opus 5.6 (Claude Code) die Schritte 3 bis 6 und die verborgene Tür. Zusammengeführt von Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Schwache Motive sollen erwachsener und mehr nach Tolkien aussehen. Die Tür am Erebor sollte besser werden. Danach hat der Nutzer das Paket abgenommen und die Übernahme in die Hauptkarte beauftragt.
- **Warum:** Einige frühe Zeichnungen in Rhovanion waren einfache Kästen, zu klein oder von Bäumen verdeckt.
- **Änderung:** Alles liegt in `web/js/pakete/feinschliff/`, Plan und Entscheidungen stehen im Protokoll unter `pakete/feinschliff/`.
  - Schritte 1 und 2: verlassener Stollen, Karren der Eisenberge, Hütte an der Alten Furt, Rhosgobel, Höhle am Pass.
  - Schritte 3 und 4: Elbenfeuer, Elbenboote, Seil über den Celebrant, Spielzeug aus Thal, Schilde am Pfahl, Ausfall aus Dol Guldur.
  - Schritt 5: eingesponnene Beute, Gartenwall der Entfrauen und weiße Steine, die beiden letzten an neuer Stelle. Die verborgene Tür sitzt jetzt in einem Felsgrat an der Flanke des Erebor.
  - Schritt 6: Spuren bei Gundabad, Alte Furt mit Brückenresten, vier Zeichnungen für die fünf Zwergensiedlungen an den Eisenhügeln.
- **Geprüft:** Merge ohne Konflikte. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest`, `leistung` und `tools/pruefen.py` bestanden. Schaukasten Feinschliff 0 Fehler, 2 begründete Hinweise zu Überschneidungen. Nach dem Zusammenführen bei 10× angesehen: Lórien, Erebor und Thal, Rhosgobel und Alte Furt in Farbe, Eisenhügel, Elbenboote, Seil und Ausfall in Papier, dazu die Eisenhügel in iPhone-Größe quer. Langsames Hineinzoomen an der Alten Furt läuft wie in v3.0.1. Nicht geprüft: Safari, echtes iPhone und iPad, Nacht nach dem Zusammenführen, Klicks auf die Siedlungen.
- **Offen:** Am schwächsten sind die weißen Steine, der Gartenwall und Rhosgobel. Die Spuren bei Gundabad sind bei 10× kaum zu erkennen. Der Schmiedehof kommt zweimal vor. In sehr breiten Fenstern endete der Zoom einmal bei 8,49×, Motive der Stufe 4 blieben dann unsichtbar.

## v3.0.1 (2026-12-24) Schwanenschiff liegt frei im Anduin

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Das Motiv stammt von Grok 4.7 (Grok Build).
- **Wunsch des Nutzers:** Das Schwanenschiff soll hinter dem Mallorn hervorkommen.
- **Warum:** Eine Baumkrone verdeckte den Rumpf, zu sehen war nur der Hals.
- **Änderung:** `web/js/areas/rhovanion/details.js`: Das Schiff bekommt `clear: true`, der verdeckende Baum fällt weg. Lage, Größe und Zeichnung bleiben.
- **Geprüft:** Bei 10× in Papier, Farbe und Nacht und bei 6× in Farbe angesehen, Info-Karte öffnet sich. Schaukasten Rhovanion 0 Fehler, die 4 Hinweise betreffen andere Motive. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden. `leistung` nicht ausgeführt. Nachtrag zu v3.0.0: Der Nutzer hat die Karte auf einem echten iPhone getestet, sie läuft gut.
- **Offen:** In Papier hebt sich das helle Schiff nur wenig vom Fluss ab.

## v3.0.0 (2026-12-24) High-Res-Karte Version 3

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Chroniktexte sollen zum Film passen. Danach wird die Karte Version 3, mit neuem Karten-ZIP und Pull Request.
- **Warum:** Mit der High-Res-Karte im Browser steht das Projekt auf einem neuen Fundament. Der letzte Stand im Hauptprojekt ist noch die Pygame-Karte. Fünf Chroniktexte beschrieben etwas anderes, als die Karte seit v2.41.0 zeigt.
- **Änderung:**
  - `web/js/film_events.js` (neu): Eigene Texte für „Auszug aus Edoras“, „Sieg in Helms Klamm“, „Weiter mit Gollum“, „Wiedersehen in Isengart“ und „Cirith Ungol“, Deutsch und Englisch. Datum und Filmminute bleiben gleich, die Pygame-Version behält ihre Texte.
  - `web/js/hud.js`, `web/js/routes_follow.js`: Die Kamera folgt bei „Auszug aus Edoras“ und „Wiedersehen in Isengart“ jetzt den drei Jägern.
  - `README.md`: Start der High-Res-Karte beschrieben, auch für Handy und Tablet.
  - Lokale Pfade aus drei Kommentaren in `tests/` und `tools/` entfernt.
- **Geprüft:** Alle fünf Texte im Browser zur passenden Filmminute gesehen. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Für diesen Stand braucht es das Karten-ZIP v3, ältere passen nicht mehr. Das Ereignis „Schlacht auf den Pelennor-Feldern“ kommt weiter erst nach den Schlachtszenen. Auf einem echten iPhone oder iPad nicht geprüft.

## v2.41.0 (2026-12-24) Schlacht am Schwarzen Tor, Figuren und Heere passen zu den Filmszenen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Mordors Heer soll sich am Schwarzen Tor sammeln, wenn Aragorn dorthin marschiert, damit Frodos Weg zum Schicksalsberg frei wird. Außerdem sollen die Zeiten von Film, Figuren und Heeren insgesamt zusammenpassen.
- **Warum:** Am Schwarzen Tor stand nur das Heer des Westens, und es kam erst drei Tage nach der Filmszene an. Ein Abgleich der Szenen aus Film 2 und 3 zeigte weitere Lücken, weil die Wegdaten Tolkiens Kalender folgen: Frodo war knapp vier Tage zu spät am Schwarzen Tor und nie in Osgiliath, Aragorn war bei der Szene in Edoras schon in Helms Klamm, die Ents standen vor ihrem Rat schon in Isengart.
- **Änderung:**
  - `web/js/film_times.js` (neu): Eine Tabelle legt für 13 Wege fest, wann wer wo ist. Sie ersetzt die Zeiten, die bisher in `armies.js` standen. Die Daten selbst sind unverändert.
  - `web/js/armies.js`: Drei Heere Mordors ziehen aus Gorgoroth, von Barad-dûr und aus Udûn zum Tor. Dahinter ist die Ebene leer. Sie schließen das Heer des Westens ein und fliehen, wenn der Ring vergeht. Isengarts Heer marschiert jetzt zur Filmszene und erreicht Helms Klamm nach Aragorn. Das Morgul-Heer nimmt Osgiliath früher und hält es, bis die Belagerung beginnt.
  - `web/js/overlay_fx.js`: Während der Schlacht blickt Saurons Auge auf das Schwarze Tor.
  - Im Film-Modus geht die Kamera auch bei dieser Schlacht näher heran.
- **Geprüft:** Für alle Szenen der Filme 2 und 3, die einer Figur folgen, den Ort der Figur mit der Szene verglichen, dazu auf Sprünge in den Wegen geprüft. Zehn Zeitpunkte im Browser angesehen, in Farbe. Film-Modus am Schwarzen Tor 50 Bilder je Sekunde. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Datum und Chroniktexte kommen weiter aus dem Kalender. Bei „In den Totensümpfen“, „Wiedersehen in Isengart“, „Vor dem Schwarzen Tor“ und „Ithilien & Faramir“ zeigt die Karte deshalb schon den Stand des Films. Die Filmminuten der Szenen sind nur auf einige Minuten genau. Die Pygame-Version behält die Kalenderzeiten.

## v2.40.2 (2026-12-24) Saurons Auge sieht auch in Ruhe wie ein Auge aus

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Das Auge auf Barad-dûr soll auch im Normalzustand nach einem Auge aussehen, nicht nach einem ausgefüllten Kreis.
- **Warum:** Nur während des Blicks zum Ringträger wurde ein richtiges Auge gezeichnet. Sonst saß zwischen den Hörnern ein rotes Oval.
- **Änderung:** `web/js/hires_art.js`: Auf dem Turm liegt jetzt ein mandelförmiges Auge mit feinen Flammen am Rand, dunklem Augapfel, glühender Iris und Schlitzpupille. Die Hörner der Krone biegen sich weiter um das Auge.
- **Geprüft:** In Farbe, Papier und Nacht von nah angesehen, in Farbe auch bei 1,3× bis 3,9×. Nach dem Fall Saurons ist der Turm wie bisher verschwunden. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Unter etwa 3× ist der Turm so klein, dass man nur ein liegendes Glimmen erkennt.

## v2.40.1 (2026-12-24) Rohan bricht erst nach dem letzten Leuchtfeuer auf

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Das Heer von Rohan soll erst aufbrechen, wenn das letzte Leuchtfeuer aufleuchtet.
- **Warum:** Nach den Wegdaten verließen Aragorn, Théoden, Éomer und Merry Edoras bei RdK 0:41, und das Heer zog bei 0:55 los. Die Leuchtfeuer brennen erst ab 1:09.
- **Änderung:**
  - `web/js/armies.js`: Alle vier Gruppen warten in Edoras bis RdK 1:13 (`MUSTER`). Danach sammelt sich das Heer in Dunharg und reitet von dort nach Osten. Aragorn geht passend zu den Filmszenen später über die Pfade der Toten und erreicht Pelargir wie bisher um Tag 173. Der Name des Rohan-Heeres steht beim Angriff nicht mehr doppelt da.
  - `web/js/overlay_fx.js`: Die Kette der Leuchtfeuer dauert höchstens 4,4 Filmminuten. So brennt das letzte Feuer bei jedem Tempo vor dem Aufbruch.
- **Geprüft:** Bei Tempo 120× brennt das letzte Feuer im Film-Modus bei RdK 1:11, ohne Film-Modus bei 1:13. Edoras, Dunharg, Lamedon und Pelennor in Einzelbildern angesehen. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Der Ritt nach Minas Tirith und der Zug nach Pelargir laufen dadurch schneller als vorher. Der Chroniktext bei RdK 1:37 sieht Aragorn schon auf dem Weg nach Pelargir, auf der Karte ist er da noch in Dunharg.

## v2.40.0 (2026-12-24) Schlachten mit Angriff, Heere bleiben beim Zoomen stehen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Beim Herauszoomen im Film-Modus sollen die Heere nicht rückwärts laufen. Vor Minas Tirith sollen die Reiter von Rohan von Norden her das Orkheer überrollen und Aragorn mit dem Geisterheer von Süden angreifen. Éomer soll einige Reiter bei sich haben, die auch in Helms Klamm helfen.
- **Warum:** Abstände in den Kolonnen und zum Anführer waren in Bildpunkten festgelegt. Beim Herauszoomen wurden sie auf der Karte größer, und die Krieger rutschten nach hinten. In der Schlacht standen sich die Heere nur gegenüber, und die Wege der Anführer erreichten das Feld erst, wenn der Film die Schlacht schon hinter sich hatte.
- **Änderung:**
  - `web/js/armies.js`: Jeder Krieger hat einen festen Platz auf der Karte. Beim Zoomen blendet nur jeder zweite ein oder aus, und die Kolonne wird hinten länger oder kürzer.
  - Schlacht auf dem Pelennor: Die Rohirrim fächern sich nördlich der Stadt auf und reiten nach Süden durch das Lager. Danach greift das Heer der Toten vom Harlond her an. Wer von einer Linie erreicht wird, fällt.
  - Neues Heer der Toten, bleich und grün, von Erech bis Pelargir hinter Aragorn. Auf den Schiffen ist es nicht zu sehen.
  - Éomers Reiter ziehen ab dem Verlassen von Edoras mit Éomer und greifen beim Ausfall in Helms Klamm die Belagerer an. Isengarts Heer belagert die Hornburg jetzt in Bögen.
  - `web/js/routes_follow.js`: Die Anführer reiten in den Schlachten an der Spitze (`rideToBattle`). Die Daten selbst sind unverändert. Die Zeichen von Hexenkönig und Morgul-Heer verschwinden mit ihrem Untergang. Im Film-Modus geht die Kamera bei diesen Schlachten näher heran (mindestens 5,2×, vorher 2,4×).
- **Geprüft:** Beide Schlachten in Einzelbildern im Browser, der Pelennor in Farbe und Nacht, das Heer der Toten auch auf Papier. Herauszoomen in 24 Schritten an sieben Zeitpunkten: Der mittlere Krieger verschiebt sich höchstens 0,23 Bildpunkte je Schritt. Film-Modus 47 bis 48 Bilder je Sekunde mit Heeren, 52 ohne. `rauchtest`, `befunde`, `daten`, `bilder`, `karte_fest` und `tools/pruefen.py` bestanden.
- **Offen:** Die Zeiten in der Schlacht sind an den Film angepasst und weichen um bis zu einem Tag vom Kalender der Wegdaten ab. Im Gedränge vor Minas Tirith überdecken sich Zeichen der Anführer und Ortsnamen. Auf einem echten iPhone oder iPad nicht geprüft. In den vier Paketen fehlt diese Fassung.

## v2.39.1 (2026-12-24) Im Vollbild zurück zum Film

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auch im Vollbild mit ausgeblendeter Bedienung soll ein Knopf zurück zum Film führen.
- **Warum:** Wer die Karte verschiebt, verlässt die Filmkamera. Im Vollbild gab es keinen Weg zurück, ohne die Bedienung wieder einzublenden.
- **Änderung:** Neben Pause und Filmzeit steht „Zum Film“, sobald die Kamera nicht mehr der Filmszene folgt. Der Knopf bringt nur die Kamera zurück, Filmzeit und Pause bleiben unverändert (`timecode.js`). Die Leiste erscheint im Vollbild jetzt auch am Rechner.
- **Geprüft:** im Browser bei 844 × 340 und 375 × 640: Karte im angehaltenen Film weggezogen, Knopf erscheint, Kamera steht danach wieder genau am alten Platz. Alle Tests und `tools/pruefen.py` bestanden. Nicht geprüft: echtes iPhone und iPad.

---

## v2.39.0 (2026-12-24) Vollbild, Filmzeit und kleinere Zeichen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Ein Vollbild auf dem iPhone. Die eingeblendeten Ereignisse sollen unten links stehen und schlanker sein, damit man auf dem kleinen Bildschirm viel Karte sieht. Man soll einen Timecode eingeben können, um die Karte nach einer Pause im Film anzuhalten oder an die richtige Stelle zu bringen. Die Zeichen der Reisenden sollen kleiner werden, vor allem wenn mehrere gemeinsam reisen.
- **Änderung:**
  - **Filmzeit:** neues Modul `web/js/timecode.js`. Film wählen, Zeit vom Player abtippen (Ziffern genügen), dann „Springen und anhalten“ oder „Mit dem Film mitlaufen“ (Echtzeit, die Kamera folgt der Szene). Erreichbar über das Uhrsymbol, die Zeitanzeige oder die Taste T. Zeiten, die es im Film nicht gibt, werden abgelehnt.
  - **Vollbild:** „Nur Karte“ heißt jetzt Vollbild und zeigt auf Handy und Tablet unten rechts Pause und Filmzeit. Wo der Browser es erlaubt, verschwinden auch dessen Leisten. Safari auf dem iPhone erlaubt das Webseiten nicht, dort weist die Karte einmal auf den Start vom Home-Bildschirm hin. Dafür gibt es ein eigenes App-Symbol (`web/css/app-icon.png`).
  - **Einblendung:** Auf dem iPhone steht die laufende Szene als schmale Zeile unten links. Zoomknöpfe und Maßstab treten im Film-Modus zurück.
  - **Zeichen:** rund ein Viertel kleiner, in Gruppen rund ein Drittel, mit engerem Ring, auf dem iPhone noch etwas kleiner (`map_groups.js`).
  - **Bildschirm wach:** Der Bildschirm bleibt auch bei 1× ohne Film-Modus an, solange die Karte läuft.
- **Entfernt oder reduziert:** Auf dem iPhone fehlen in der Einblendung die Pfeile zur vorigen und nächsten Gruppe.
- **Geprüft:** im Browser bei 375 × 640, 667 × 330, 844 × 340 und 1180 × 760: Eingabe, Sprung, Mitlaufen, Pause im Vollbild, ungültige Zeiten. Alle Tests und `tools/pruefen.py` bestanden. Nicht geprüft: echtes iPhone und iPad, also auch das Browser-Vollbild auf dem iPad, die Zahlentastatur und der Start vom Home-Bildschirm mit dem selbst erzeugten Zertifikat.
- **Offen:** Die Zeiten gelten für die Extended Edition in einem Stück. Bei Ausgaben auf zwei Scheiben je Film muss die Laufzeit der ersten Scheibe dazugerechnet werden.

---

## v2.38.0 (2026-12-24) Heere folgen ihren Anführern, Karte fürs iPhone

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Heere flackern bei Minas Tirith, und die Orks stehen nicht vor der Stadt. Das Heer aus Minas Tirith kommt zu spät. An der Spitze sollen immer die Heerführer gehen, nicht das Heer voraus. Außerdem soll die Karte im Heimnetz auch auf dem iPhone ordentlich laufen, neben dem iPad.
- **Warum:** Die Krieger waren Symbole der Karte und wurden bei jedem Bild neu aufgebaut. Die Heereszüge hatten eigene Zeiten und Wege, unabhängig von den Zeichen der Reisenden. Das Heer von Minas Morgul blieb als Kolonne auf der Straße stehen. Für ein iPhone war die Kopfzeile zu breit, die Tempo-Knöpfe lagen unterhalb des Bildschirms, und quer blieb kaum Karte übrig.
- **Änderung:**
  - **Zeichnung:** Die Heere werden im selben Moment wie die Karte auf die Leinwand darüber gezeichnet (`armies.js`, `overlay_fx.js`). Sie liegen über Mordors Schatten, auch die Zeichen der Reisenden bleiben darunter heller.
  - **Anführer:** Rohirrim, Heer des Westens, Heer von Minas Morgul und Uruk-hai folgen Weg und Zeit ihrer Anführer und marschieren dicht hinter deren Zeichen. Das Heer Isengarts hat keinen Anführer auf der Karte und behält seinen eigenen Weg.
  - **Belagerung:** Ab der Nacht zum 13. März schwenkt das Morgul-Heer in Bögen östlich vor Minas Tirith und bleibt bis zur Schlacht auf dem Pelennor.
  - **Danach:** Hexenkönig, Morgul-Heer und Uruk-hai verschwinden nach ihrem Untergang von der Karte (`routes_follow.js`).
  - **iPhone:** eigene Anordnung für Hochformat und Querformat (`hud.css`, `hud.js`). Quer öffnet sich die Chronik wie auf dem iPad von rechts.
- **Entfernt oder reduziert:** Die gestrichelten Marschlinien von Rohan und Gondor, weil die Route der Anführer denselben Zug zeigt. Auf dem iPhone hochkant fehlen die Datumsanzeige oben und die Knöpfe vor und zurück, beides steht im Blatt über der Zeitleiste.
- **Geprüft:** 242 Zeitschritte vom 13. bis 22. März: Die Zahl der gezeichneten Krieger springt nicht, ein Bild braucht rund 18 ms. Ansicht in Farbe, Papier und Nacht. Anordnung bei 375 × 640, 667 × 330, 844 × 340, 768 × 1024 und 1024 × 700 im Browser. Der Server im Heimnetz beantwortet drei gleichzeitige Geräte ohne Verzögerung (kleine Dateien). Alle Tests und `tools/pruefen.py` bestanden. Nicht geprüft: echtes iPhone und iPad, weil auf dem Mac kein iPhone-Simulator eingerichtet ist.
- **Offen:** Im Regen bei Helms Klamm kann das Heer Isengarts schwer zu erkennen sein. Speicherbedarf und Ladezeit auf dem iPhone sind nicht gemessen.

---

## v2.37.1 (2026-12-24) Kleinere Krieger, größere Heere

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Orks und Reiter kleiner zeichnen, dafür mehr davon, damit es nach mehr Einheiten aussieht, vor allem bei 1- bis 2-fachem Zoom.
- **Änderung:** Die Krieger sind je nach Zoom rund 30 bis 50 Prozent kleiner. Die Kolonnen haben bis zu 24 statt 10 Reihen und bis zu 5 statt 3 Krieger nebeneinander. Die Bannerträger sind etwas größer als ihre Krieger, alle acht Reihen folgt ein weiteres Banner. Weit draußen gibt es eigene kleine Bilder mit dünnerer Feder, damit die Krieger nicht flimmern. Der Name eines Heeres findet mehr freie Plätze neben den Zeichen der Reisenden (`web/js/armies.js`).
- **Geprüft:** Farbe bei 1,1-fach, 2-fach und 6,5-fach, Papier und Nacht bei 2-fach. Bildrate bei laufendem Tag mit 100 Kriegern im Bild rund 46 Bilder je Sekunde, vorher 44 mit weniger Kriegern. Alle Tests und `tools/pruefen.py` bestanden. Nicht geprüft: iPad.
- **Offen:** Unter dem Schatten aus Mordor und im Regen bei Helms Klamm sind die Heere weiterhin dunkler. Auf kurzen Wegen, etwa von Isengart zur Hornburg, passen bei kleinem Zoom weniger Reihen auf den Weg.

---

## v2.37.0 (2026-12-24) Heere auf dem Marsch, neue Zeichen und Höhenzüge

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Armeen und ihre Wege sind auf der Karte nicht mehr zu sehen. Sie sollen wieder erscheinen und als Heer zu erkennen sein. Das Zeichen von Merry und Pippin mit den Bierkrügen soll etwas Passenderem weichen. Die ganze Karte soll noch einmal auf Unstimmigkeiten durchgesehen werden.
- **Warum:** Den wandernden Pfeil gab es nur in der Pygame-Version (`schlachten.py`). Die High-Res-Karte zeigte von den Heereszügen nur eine blasse Strichlinie, und die erst ab der zweiten Zoomstufe.
- **Änderung:**
  - **Heere:** neues Modul `web/js/armies.js`. Ein Heer ist eine Kolonne gezeichneter Krieger hinter ihrem Bannerträger, dahinter läuft der zurückgelegte Weg als Pinselstrich mit Pfeilspitze. Es gibt Uruks mit der Weißen Hand, Reiter Rohans, Krieger und Reiter Gondors mit dem Weißen Baum sowie Orks und Trolle aus Minas Morgul. Dargestellt sind fünf Züge: Isengart zur Hornburg, der Ritt der Rohirrim, das Heer des Westens, das Heer von Minas Morgul und die Uruk-hai auf dem Weg zum Amon Hen. Die Heere sind in jeder Zoomstufe zu sehen, ein Klick zeigt die zugehörige Schlacht, der Schalter „Schlachten“ blendet sie aus. Ortsnamen weichen Banner und Heeresnamen aus (`overlay_fx.js`).
  - **Merry und Pippin:** zwei gekreuzte Klingen aus dem Hügelgrab hinter der Blattspange aus Lórien (`map_tokens.js`).
  - **Höhenzüge:** Wetterberge, Hügelgräberhöhen, Weiße Höhen, Grüne Hügel, Trollhöhen, Pinnath Gelin und Emyn Arnen trugen einen Namen, hatten aber keine Hügel. Jetzt stehen dort welche (`EXTRA_HILLS` in `hires_worker.js`).
  - **Flüsse:** Der Harnen war dreimal unterbrochen und läuft jetzt durch. Die trüben, fast schwarzen Bäche gibt es nur noch in Mordor und auf der Dagorlad, nicht mehr in Khand und Nah-Harad (`tools/web_export/wasser.py`).
  - **Schrift im Papier-Stil:** Unter dem Schatten aus Mordor wurden Gegendnamen bis nach Rohan hell mit dunklem Rand, auch wo es noch hell war. Sie richten sich jetzt nach dem Teil des Schattens, der am jeweiligen Tag zu sehen ist (`overlay_fx.js`).
- **Geprüft:** Karte in 2,6-fachem Zoom in zwölf Ausschnitten durchgesehen, auffällige Stellen bis 10-fach. Heere in Farbe, Papier und Nacht von 0,9-fach bis 8,7-fach, dazu Klick, Schalter und Sprachwechsel. Rauchtest, Befunde, Daten, Bilder, Karte und `tools/pruefen.py` bestanden. Bildrate bei laufendem Tag mit zwei Heeren im Bild: rund 44 Bilder je Sekunde auf dem Mac, ohne Vergleichswert von vorher. Nicht geprüft: iPad.
- **Offen:** Die Ebene östlich von Mordor ist noch sehr leer. Unter dem Schatten aus Mordor sind die Heere von Rohan und Minas Morgul dunkler und schlechter zu lesen. Weitere Kriegszüge, etwa gegen Lórien und Thal, haben keine Wegdaten und fehlen deshalb. `water.geojson` muss mit `wasser.py` neu gebaut werden, ältere Kartenpakete haben den alten Stand.

---

## v2.36.0 (2026-12-24) Flüsse aus einem Guss, Holzplatz östlich von Isengart

- **Gebaut von:** Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Der Holzplatz bei Isengart war nicht mehr zu sehen, obwohl östlich Richtung Fangorn genug Platz ist. Flussläufe und Ufer sollen besser aussehen und mehr Teil der Karte sein.
- **Warum:** Der Holzplatz erschien erst nach dem Prolog. Meer, Seen, Ströme und Bäche waren getrennte Formen mit eigenen harten Rändern. Außerdem hielt die Karte Bachmündungen für abgebrochene Flüsse und zeichnete dort breite, spitze Seitenarme, etwa am Anduin bei Minas Tirith.
- **Änderung:**
  - `tools/web_export/wasser.py` (neu, läuft in `build_all.py` mit) verschmilzt alles Wasser zu einer Form und schreibt `water.geojson`. Bäche beginnen dünn, werden stufenlos breiter und öffnen sich an der Mündung. Die falschen Seitenarme sind weg.
  - `map_styles.js`: feuchter Boden am Ufer, heller Kies auf der Lichtseite, dunklere Böschung auf der Schattenseite, flaches Wasser am Rand und feine Strömungslinien statt einer harten Kontur. In der Nacht sind Bäche nicht mehr heller als die Ströme.
  - `hires_water.js`, `water_worker.js`: Die Berechnung im Browser entfällt. Fehlt `water.geojson`, zeigt die Karte das Wasser aus den alten Dateien, schlichter gezeichnet.
  - Cair Andros liegt als Insel im gemeinsamen Wasser. Der Bach vor Minas Morgul läuft dünn aus. Dafür zwei neue Wassertöne, die Farbtafel fasst jetzt 128 Töne.
  - Holzplatz größer, weiter östlich und ab dem Prolog zu sehen, bis die Ents Isengart angreifen (Tag 163).
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` und `tools/pruefen.py` bestanden. Schaukasten für alle vier Bereiche, Szenen, Bauwerke und Landschaft: 0 Fehler. Auf der Karte in Farbe, Papier und Nacht zwischen 1,4× und 10× angesehen, dazu der Ersatz ohne `water.geojson`.
- **Nicht geprüft:** iPad und Leistung der Web-Karte mit den neuen Wasserebenen.
- **Offen:** Der Holzplatz erscheint wie andere Entdeckungen erst im Nahzoom. Ältere Kartendaten-ZIPs enthalten `water.geojson` noch nicht.

## v2.35.1 (2026-12-24) Branch heißt high-res-karte

- **Gebaut von:** Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Die Karte und ihr Branch sollen High-Res-Karte heißen, nicht CK3-Karte.
- **Änderung:** Branch `ck3-karte` in `high-res-karte` umbenannt. `tools/pakete.py` vergleicht die Pakete jetzt mit dem neuen Namen, auch in den vier Paket-Branches. Ältere Protokolle und Notizen behalten den alten Namen.
- **Geprüft:** `tools/pakete.py pruefen` findet in allen vier Paketen den neuen Branch. Einzige Meldung ist die Anpassung an `tools/pakete.py` selbst.
- **Offen:** Die Meldung verschwindet, sobald die Pakete diesen Stand übernehmen. Auf GitHub liegt noch der alte Branch, bis der neue veröffentlicht und der alte dort gelöscht ist.

## v2.35.0 (2026-12-24) Paket Landschaft auf der High-Res-Karte

- **Gebaut von:** Gemini Helium (Antigravity), letzte Korrekturen Claude Opus 5.6 (Claude Code). Review und Zusammenführung: Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Heliums offene Korrekturen übernehmen und das Paket Landschaft in die Hauptkarte bringen. Die Karte heißt ab jetzt High-Res-Karte.
- **Warum:** Große Gegenden abseits der Handlung waren fast leer. Vier Motive waren nach dem Review noch nicht gut genug.
- **Änderung:** Paket Landschaft (`web/js/pakete/landschaft/`), Leitidee „Die stille Seite Mittelerdes“:
  - 13 neue Entdeckungen in Forodwaith, Minhiriath, Enedwaith, den Braunen Landen, der Ebene östlich des Düsterwalds, Rhûn, Khand und Harad. Vier haben eine Buchvorlage, neun sind frei ergänzt und so gekennzeichnet.
  - 10 Streu-Elemente, etwa Rentiere, Schneewehen, Heide, Steppengras, Kraniche und Schirmbäume.
  - Langgrund im Auenland mit Tabakscheune neu gezeichnet.
  - Von Opus neu gezeichnet: Terrassen der Braunen Lande, Birkensenke, Felstürme in Rhûn und Salzsenke in Khand. Dazu verschmierte Striche bei Wildwechsel, Rissboden und Erdrinnen berichtigt.
  - Beim Zusammenführen den Kahlhieb in Minhiriath neben den Bach gerückt.
- **Geprüft:** Rauchtest, Befunde, Daten, `karte_fest.py` und `tools/pruefen.py` bestanden. Schaukasten für Landschaft, alle vier Bereiche, Szenen und Bauwerke: 0 Fehler. Nach dem Zusammenführen neun Motive und die Übersicht in Farbe angesehen, die vier neuen von Opus vorher im Paket auch in Papier und Nacht.
- **Nicht geprüft:** iPad und Leistung der Web-Karte mit dem neuen Paket.
- **Offen:** Der Rissboden ist schlicht, sein heller Fleck fällt in der Nacht auf. Aus dem Auftrag fehlen noch fünf Entdeckungen, zehn neu gezeichnete Motive und zehn Dörfer.

## v2.34.0 (2026-12-24) Routen auf echten Wegen, Straßen durchs Tor, ruhigere Orte und Feuer

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Den Klickfehler hat Gemini Helium gefunden.
- **Wunsch des Nutzers:** Reisende sollen auf Wegen, Furten oder durch passendes Gelände ziehen und nicht quer durch alles. Straßen sollen am Tor eines Ortes ankommen. Orte sollen klar erkennbar sein, ohne unruhigen Hintergrund. Barad-dûr und der Schicksalsberg sollen langsamer und in Rot- und Orangetönen glühen. Dazu mehr Farbkontrast, feinere Leuchtfeuer, ernstere Zeichen für Nazgûl, fließende Übergänge zwischen Bach und Strom und ein geschlosseneres Gebirge um Minas Morgul.
- **Warum:** Viele Routen waren gerade Linien über Flüsse und Berge. Wege zielten auf den Mittelpunkt der Orte und verschwanden hinter Mauern. Breite Flüsse begannen stumpf und mit dunkler Küstenlinie.
- **Änderung, Wege und Routen:**
  - `tools/web_export/wegfinder.py` (neu) sucht Routen abseits der Wege: Berge, Wald, Sumpf und Flüsse kosten, Straßen und Furten sind günstig. `wege.py` und `wege.json` führen die Etappen, gemeinsame Etappen sind für alle Reisenden gleich.
  - `wege.json` nennt unter `tore` 18 Eingänge. Die Wege laufen dort hindurch, etwa in Isengart, Helms Klamm, Edoras, Minas Tirith, Minas Morgul und Moria. Der Grünweg endet jetzt in Fornost.
  - Frodo und Sam nehmen die Bockenburger Fähre. Die Schwarzen Reiter ziehen nach Bruchtal weiter (`weitere_wege.json`). Die Helden stehen direkt rechts über dem Schwarzen Tor.
- **Änderung, Landschaft und Orte:**
  - Minas Morgul und Cirith Ungol: ergänzte Berge, sichtbarer Weg mit Stufen, totes Land im Tal, Bach statt blauem Strich, Name von Cirith Ungol unter dem Turm.
  - Dol Guldur und Barad-dûr: keine Netze, Ruinen oder Berge direkt dahinter, dafür weicher Dunst. Barad-dûr ist etwas größer.
  - Flüsse (`hires_water.js`): Auch Ströme, die im Export Meer sind, laufen spitz aus. Alle Flussufer haben dieselbe Linie, die Wasserfarbe geht stufenweise über.
  - Leuchtfeuer: geschichteter Holzstoß auf einem Felsabsatz, schlankere und ruhigere Flammen, Name darunter.
  - Holzplatz näher an Isengart, Entthing von hohen Fangorn-Bäumen umringt, Schlackenhalden kleiner und direkt vor dem Schwarzen Tor.
- **Änderung, Darstellung:**
  - Feuer von Barad-dûr und Schicksalsberg (`overlay_fx.js`): Blutrot bis Orange, langsame Schwingungen in echter Zeit, unabhängig vom Filmtempo.
  - Mehr Kontrast und Sättigung in Farbe und Papier, einstellbar über `GRADE` in `hires_art.js`.
  - Neue Zeichen für Schwarze Reiter und Hexenkönig (`map_tokens.js`).
  - Klickfehler: In schmalen Fenstern waren Fundstücke zwischen Zoom 6,1 und 6,55 sichtbar, aber nicht anklickbar.
- **Geprüft:** Rauchtest, Befunde, Daten, Bilder, `karte_fest.py` und `tools/pruefen.py` bestanden. `karte_fest.py` prüft neu, dass Wege durch die Tore laufen und keine Route einen großen Fluss abseits von Brücke, Furt oder Fähre quert. Schaukasten für Eriador, Rhovanion, Gondor, Mordor, Szenen und Bauwerke: 0 Fehler. Trefferflächen im schmalen Fenster abgefragt. Auf der Karte angesehen in Farbe, stichprobenweise in Papier und Nacht. Film-Modus im Tempo „Show“ bis zur Schlacht um Helms Klamm ohne Fehler. Leistung der Pygame-Karte: Schieben im Mittel 8,0 ms, Zoomen 12,8 ms.
- **Nicht geprüft:** Film-Modus nach Helms Klamm, Verfolgen einer Gruppe mit den neuen Routen, iPad, das ruhigere Feuer bei laufendem Film in hohem Tempo.
- **Offen:** Bei Tharbad und an der Sarn-Furt gehen Reisende durchs Wasser, das ist so gewollt. In der Nacht sind schmale Bäche heller als die Ströme. Weil sich die Wegdaten geändert haben, passt ein früher weitergegebenes Kartenpaket nicht mehr zu diesem Stand.

## v2.33.0 (2026-12-24) Drachen, Dagorlad, Gorgoroth und Núrnen neu gezeichnet, Zoomwechsel ohne Sprung

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die auffälligen Stellen aus der Kartendurchsicht mit eigenen, ernsten und realistischen Zeichnungen im Stil von Tolkiens Welt ersetzen, mit mehr Details und Inhalten. Dazu die gefundenen Fehler beheben und den unscharfen Moment bei 1,7×, in dem die Gebirge „umschalten“.
- **Warum:** Im Norden lagen flache, durchscheinende Drachenbilder. In Gorgoroth wiederholten sich Krater und Lavastreifen wie Stempel, Dagorlad war grün mit Laubbäumen, das Núrnen-Meer freundlich blau. Beim Zoomen wurden die Berge kurz unscharf und sprangen.
- **Änderung, Zeichnungen:**
  - Drei Drachen des Nordens (`areas/rhovanion/drachen.js`): ein schlafender Feuerdrache in der Dürren Heide, der Kaltdrache vor Dáins Tor und das Gerippe von Scatha.
  - Gorgoroth (`hires_mordor.js`): Steinbruch, Krater, Aschekegel, Schlackenhalde, Schwefelfeld, eingestürzter Stollen, Lavaspalte, Rissfeld, erstarrter Strom und Bruchkante statt zweier Motive.
  - Dagorlad (`areas/mordor/ebene.js`): verbrannter Boden, tote Stämme statt Laub, Schlachtfeld mit Speeren und Bannern, gestürzter Belagerungsturm, verstreute Funde.
  - Núrnen-Meer: dunkles Wasser mit Tiefe, Salzkruste am Ufer, trübe Zuflüsse, dazu ein Salzufer mit Knechten.
  - Aschengebirge: breite, ausgebrannte Rücken statt dünner Nadeln (`hires_mountains.js`, `ranges.js`).
  - Sechs Arten elbischer Ruinen (`hires_ruins.js`) und fünf Arten von Spinnennetzen (`hires_webs.js`).
- **Änderung, Fehler:**
  - Zoomwechsel bei 1,7×: Übersichtsbilder feiner gerechnet (`hires_stamps.js`), die Vektorzeichnung blendet als Ganzes weich ein (`hires_layer.js`), Wegelinien laufen langsam aus.
  - Flüsse (`hires_water.js`): Der Anduin fließt unterhalb von Rauros durchgehend. Isen, Poros und Harnen laufen spitz zu, statt stumpf abzubrechen. Der gerade blaue Streifen in Harlindon ist weg.
  - Kringel an den Reichsgrenzen entfernt. Die Namen Pelennor, Emyn Muil, Fangorn, Totensümpfe und Orocarni stehen an ihrem Ort. Die Orocarni sind durchgehend rot.
- **Entfernt oder reduziert:** drei Drachenbilder aus dem Export, sie werden nur ausgeblendet. Die Mûmakil-Bilder im Süden bleiben.
- **Geprüft:** rauchtest, bilder, befunde, daten, karte_fest und leistung bestanden. Schaukasten aller vier Bereiche ohne Fehler. Die neuen Stellen in Mordor und im Norden in Farbe, Papier und Nacht angesehen, Elbenruinen und Netze nur in Farbe. Das Einblenden kostet im Browser etwa 5,5 ms je Bild bei doppelter Pixeldichte.
- **Offen:** Auf dem iPad nicht geprüft. Trübe Bäche gehen an der Grenze zu Mordor ohne Übergang in blaue über.

## v2.32.0 (2026-12-24) Orte am Wasser folgen dem Ufer, Filmkamera für Leuchtfeuer und Schlachten

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Gezeichnete Orte an Küste und Flüssen sollen besser in die Landschaft passen. Im Film-Modus soll die Kamera auf die Leuchtfeuer gehen und aus Schlachten herauszoomen, danach wieder hinein, sobald die Gruppe weiterzieht oder der Film woanders hinwechselt.
- **Warum:** Viele Häfen standen mit geradem Sockel quer über Wasser und Wiese. Die Filmkamera blieb immer nah an der Gruppe, dadurch war von einer Schlacht wenig und von den Leuchtfeuern nichts zu sehen.
- **Änderung:**
  - Neue Bausteine in `web/js/hires_harbour.js`: Kai, Böschung mit Kies und Schilf, Steg, Pflaster und Säulen im Wasser, alle entlang der echten Uferlinie.
  - Neu gezeichnet: Pelargir (Stadt steigt mit dem Ufer an, der Bach fließt hindurch), Harlond, Osgiliath (Kaimauern an beiden Ufern), Dol Amroth (Fels am Vorgebirge, Brandung nur im Meer), Forlond, Harlond in Lindon (um das Ende der Bucht), Annúminas (Kuppelhalle am Ufer, Säulen im See) und Tharbad (Ruinen auf beiden Ufern).
  - Ost-in-Edhil steht am Nordufer statt im Fluss, die zerbrochene Brücke von Tharbad liegt jetzt am Straßenübergang. Drei Klippen über dem Anduin beim Argonath sind entfernt (`weg` in `gelaende.json`).
  - Film-Modus (`film_scenes.js`, `routes_follow.js`): Die Kamera fährt mit dem Feuer von Amon Dîn bis Halifirien. Bei Schlachten zoomt sie auf das ganze Feld heraus und danach auf den vorherigen Zoom zurück. Wer dabei selbst zoomt, behält seinen Zoom. Im Zeitraffer läuft die Zeit dort langsamer: 9 Sekunden für die Leuchtfeuer, mindestens 4 je Schlacht.
  - Die Leuchtfeuer brennen ab Filmminute 532 statt 503, passend zur Szene im Film (`atmosphaere.json`, gilt auch für Pygame).
- **Geprüft:** rauchtest, bilder, befunde, daten, karte_fest und leistung bestanden. Schaukasten Eriador und Gondor ohne Fehler. Alle geänderten Orte bei 10× in Farbe angesehen, vier davon auch in Papier oder Nacht. Kamerafahrten bei 120×, 240× und Show aufgezeichnet.
- **Offen:** Auf dem iPad nicht geprüft. Die Szenenzeiten sind aus dem Gedächtnis gesetzt und nur auf einige Minuten genau. Im Zeitraffer „Show“ werden kurze Szenen weiter übersprungen, auch einzelne Schlachten.

## v2.31.0 (2026-12-23) Feste Wege und Routen, geschlossenes Schattengebirge, neue Sümpfe

- **Gebaut von:** Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Straßen an die drei Furten führen und doppelte Wege entfernen. Routen der Figuren auf die Wege legen und Strecken abseits der Wege kenntlich machen. Orte und Wege mit festen Koordinaten sichern. Dazu Gebirge um Durthang und hinter Minas Morgul, runde Hügel in den Emyn Muil, mehr Fangorn am Entthing, bessere Sümpfe, Cair Andros besser einbinden, Cormallen versetzen und die Unschärfe bei 2,1× bis 2,3× beheben.
- **Warum:** Wege lagen an drei Stellen im Code, Routen hatten eigene Kurven. Deshalb liefen sie auseinander.
- **Änderung:**
  - Wege und Routen: `assets/karte_stil/wege.json` ist die einzige Quelle für beide, `tools/web_export/wege.py` erzeugt daraus Straßen, Brücken und Routen. Straßen treffen Sarn-Furt, Bruinen-Furt und Isenfurten. Zwischen Helms Klamm und Edoras und im Auenland gibt es keinen Doppelweg mehr.
  - Abseits der Wege und auf dem Wasser ist eine Route gestrichelt oder gepunktet (`web/js/routes_follow.js`), Hinweis unter der Legende.
  - Gelände: `assets/karte_stil/gelaende.json` und `tools/web_export/gelaende.py` setzen eigene Berge, runde Kuppen, Bäume und Sumpfstücke.
  - Sümpfe neu gezeichnet (`web/js/hires_marsh.js`): Tümpel, Priele, Bulten und Schilf wachsen zu einer Fläche zusammen. Die Totensümpfe haben dunkles Wasser und nur noch wenige Lichter.
  - Cair Andros ist eine lange Felsinsel in Schiffsform zwischen zwei Armen des Anduin. Cormallen liegt zwischen Anduin und Ithilienstraße, die Sarn-Furt am Brandywein (`web/js/shore.js`).
  - Der Wechsel von Bild zu Vektor dauert nur noch einen Hauch (Zoom 6,10 bis 6,16 statt 6,10 bis 6,55). Vorher lagen beide halb durchsichtig übereinander.
  - Neue Prüfung A.6 `tests/karte_fest.py`: Orte (`assets/karte_stil/orte.json`), Wege, Furten, Brücken, Routen und Gelände.
- **Entfernt oder reduziert:** alte Wegeliste in `export_vectors.py`, Angleichen der Routen in `export_world_data.py`, Windungen im Browser (`hires_roads.js`).
- **Geprüft:**
  - Rauchtest, Prüfbilder, Leistung (Pygame), Befunde, Datenprüfung und Karte bestanden.
  - Schaukasten aller vier Gegenden, Szenen und Bauwerke: 0 Fehler. Zwei Entdeckungen standen zuerst hinter neuen Bergen, die Berge sind verschoben.
  - In Farbe angesehen: Mordor, Emyn Muil, Totensümpfe, Fangorn, alle drei Furten, Auenland, Rohan. Papier und Nacht nur am Ausschnitt Emyn Muil bis Cair Andros.
- **Offen:**
  - Beim Verschieben über Mordor bei 9× lagen im eingebauten Browser im Median 33 ms zwischen zwei Bildern. Einen Vergleichswert von vorher gibt es nicht, auf dem iPad nicht gemessen.
  - Flussläufe stammen aus den Mod-Daten und stehen nicht im Repo. Geprüft wird nur, dass Furten und Brücken an ihnen liegen.
  - Kartendaten müssen neu erzeugt werden (`build_all.py`), ältere Karten-Zips passen nicht mehr zum Code.
  - Die Pygame-Version nutzt weiter ihre eigenen Wege aus `roads.json`.

## v2.30.0 (2026-12-23) Paket Szenen auf der Karte

- **Gebaut von:** Claude Sonnet 5.6 (Claude Code) in einer eigenen Sitzung. Zusammenführung und Review: Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Das fertige Paket Szenen in die Hauptkarte übernehmen.
- **Änderung:** Paket Szenen (`web/js/pakete/szenen/`): 23 neue Augenblicke aus der Geschichte, etwa Gandalfs Kampf an der Wetterspitze, der Schuss bei Sarn Gebir, Gwaihir auf dem Gipfel und Gollum auf dem Stamm. Die meisten stehen nur an ihren Tagen auf der Karte. Dazu fünf Motive in Gondor neu gezeichnet.
- **Geprüft:**
  - Schaukasten Szenen: 28 Entdeckungen, 0 Fehler, 3 Hinweise (Tom am Alten Weidenmann, Gildor nahe Maggots Hof, Arwen an der Bruinen-Furt). Alle drei sind gewollte Nachbarschaft.
  - Nach dem Zusammenführen in Farbe angesehen: Sarn-Furt, Bruinen-Furt, Auenland bis Bree, Carrock. Papier und Nacht nur vorher im Paket.
- **Offen:**
  - Beorninger, Anfalas-Zug und Hügelgrab sind nachts schwach lesbar.
  - Szenen mit festen Tagen findet man nur, wenn man den Tag trifft.

## v2.29.0 (2026-12-23) Paket Bauwerke auf der Karte, Ödnis vor dem Schwarzen Tor

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Das Paket entstand in einer eigenen Sitzung, Zusammenführung und gemeinsame Änderungen in der Hauptsitzung mit demselben Modell. Zwei Hinweise kamen von Gemini „Helium“ (Antigravity).
- **Wunsch des Nutzers:** Das fertige Paket Bauwerke in die Hauptkarte übernehmen.
- **Änderung:**
  - Paket Bauwerke (`web/js/pakete/bauwerke/`), Leitidee „Jedes Bauwerk trägt seine Wunde“:
    - Zwölf neue Entdeckungen, etwa die Hand am Meer von Rhûn, die Reihe der Grabreiter und das verlorene Schlangenbanner.
    - Acht Orte neu gezeichnet: Isenmünde (Carach Angren), Durthang, Framsburg, Tarnost und vier Furten.
    - Vier Motive der Bereiche ersetzt: Durinsturm, Durins Stein, Tarlangs Hals, Morgulblumen.
  - Zisterne an der Heerstraße beim Übernehmen um ein Drittel verkleinert, sie war neben den Orks zu groß.
  - Ödnis vor dem Schwarzen Tor (`web/js/areas/mordor/details.js`): verbrannter Boden statt Gras. Dafür kennen Streu-Elemente das Feld `under`: Boden, der unter allem liegt und nichts verdrängt (`hires_details.js`, `hires_worker.js`, `areas/check.js`, `areas/README.md`).
  - Fenstergröße (`map_engine.js`, `hires_layer.js`): Änderte sich das Fenster während des Ladens, lagen die Zeichnungen versetzt zum Untergrund, Bäume standen im Wasser. Die Karte gleicht ihre Größe jetzt selbst ab.
- **Geprüft:**
  - Schaukasten Bauwerke 0 Fehler und 1 Hinweis (Durinsturm überschneidet Durins Stein), Mordor 0 Fehler und 0 Hinweise.
  - Ödnis bei 8× in Papier, Farbe und Nacht angesehen, dazu bei 4× in Farbe. Von den neuen Motiven nach dem Zusammenführen nur eine Auswahl in Farbe angesehen, alle anderen vorher im Paket.
  - Fenster während des Ladens von 1000×700 auf 1500×950 geändert: Karte und Rahmen gleich groß, Zeichnungen am richtigen Platz. Auf dem iPad nicht geprüft.
  - Gemeldet war, dass zwei Entdeckungen in den Braunen Landen beim Anklicken die Karte des Gebiets öffnen. Mit echten Klicks nicht nachvollziehbar, nichts geändert.
  - Alle fünf Tests bestanden, `leistung`: Schieben 8,62 ms.
- **Offen:**
  - Sarn-Furt liegt neben der Straße statt auf ihr. An Isen- und Bruinenfurt führt die Straße am Übergang vorbei.
  - Die rote Linie eines Heerzugs läuft quer über die Isenmünde.

## v2.28.1 (2026-12-23) Beorns Ponys neu gezeichnet

- **Gebaut von:** Claude Opus 5.6 (Claude Code). Die ersetzte Fassung stammte von Grok 4.7 (Grok Build).
- **Wunsch des Nutzers:** Das Pony bei Beorn wirkte wie von einem Kind gezeichnet.
- **Warum:** Der Rumpf war ein Klotz, der Kopf hing ohne Hals herab, und das Tier stand zwischen Bienenkörben und Honigkuchen eingeklemmt.
- **Änderung:**
  - `web/js/areas/rhovanion/details.js`: zwei Ponys statt einem, eines grast, das andere hebt den Kopf. Neue Lage auf der freien Wiese nördlich des Hofs (3991, 1011), Titel „Beorns Ponys“.
  - `web/js/hires_figures.js`: `horse()` kennt die Option `pony` mit kurzen Beinen, kräftigem Hals und Behang. Pferde ohne diese Option bleiben unverändert.
- **Geprüft:** Schaukasten Rhovanion 0 Fehler, die 3 Hinweise betreffen andere Motive. Karte bei 10× in Papier, Farbe und Nacht angesehen, Info-Karte öffnet sich. `rauchtest`, `bilder`, `befunde` und `daten` bestanden. `leistung` lag im ersten Lauf mit 9,33 ms über dem Ziel von 9,0 ms, im zweiten bei 8,98 ms, beide Male neben anderen laufenden Programmen. Die Änderung betrifft nur die Web-Karte.
- **Offen:** Das Zugpony am Erzkarren im Paket Feinschliff hat noch eine eigene Zeichnung und könnte dieselbe Form nutzen.

## v2.28.0 (2026-12-23) Arbeit in Paketen statt Gegenden

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Stärken der Modelle gezielt nutzen, mit eigenen Arbeitsordnern dafür.
- **Warum:** Bisher durfte jedes Modell nur in seiner Gegend zeichnen. Wer gut Szenen oder Bauwerke zeichnet, konnte das auf dem Rest der Karte nicht einbringen.
- **Änderung:**
  - Vier Pakete: Szenen, Bauwerke, Landschaft, Feinschliff. Regeln, Aufträge und Protokolle unter `pakete/`, Code unter `web/js/pakete/`.
  - `web/js/areas/index.js` führt Bereiche und Pakete zusammen. Ein Paket ergänzt Neues oder ersetzt vorhandene Motive, Orte und Dörfer, ohne die Dateien der Bereiche zu ändern.
  - Schaukasten: Pakete wählbar, Fehler bei unbekannten oder doppelt vergebenen Motiven.
  - `tools/pakete.py` ersetzt `tools/bereiche.py`. `/modelle.html` zeigt die Pakete zusätzlich zu den Bereichen.
- **Geprüft:** Schaukasten aller vier Bereiche unverändert mit 0 Fehlern. Testlauf mit Probemotiven in einer Kopie: Neues, Ersatz, Ort und Dorf erscheinen, ein unbekanntes und ein doppelt vergebenes Motiv werden gemeldet. Alle fünf Tests bestanden. Mit echten Zeichnungen sind die Pakete noch nicht erprobt.
- **Offen:** Überschneidungen zwischen neuen Motiven zweier Pakete fallen erst beim Zusammenführen auf. Die Aufträge nennen deshalb getrennte Gegenden.

## v2.27.1 (2026-12-23) Handschuh als Mauszeiger

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Der Mauszeiger soll über der Karte wieder der Kettenhandschuh sein und beim Ziehen zugreifen.
- **Warum:** Den Handschuh gab es nur in der Pygame-Version. In der Web-Karte stand über jedem Land der Zeigefinger, weil Gegenden anklickbar sind, und überdeckte auch die Greifhand.
- **Änderung:** `web/js/map_cursor.js` (neu) zeichnet offene Hand und Faust mit den Formen aus `middle_earth_hud.py`, auch scharf auf Retina-Bildschirmen. `web/js/map_engine.js`: Der Zeigefinger erscheint nur noch über Orten, Entdeckungen und Figuren, nicht über Gegenden.
- **Geprüft:** Im Browser offene Hand, Faust beim Ziehen und Rückkehr beim Loslassen. Safari (WKWebView) übernimmt die Angabe. `rauchtest`, `befunde`, `daten` und `bilder` bestanden. `leistung.py` nicht wiederholt, die Pygame-Karte ist unverändert.

## v2.27.0 (2026-12-23) Alle vier Bereiche zusammengeführt

- **Gebaut von:** Gemini Helium (Antigravity), Grok 4.7 (Grok Build), Claude Sonnet 5.6 (Claude Code), Claude Opus 5.6 (Claude Code). Eriador von Helium, Nebelgebirge und Rhovanion von Grok, Rohan und Gondor von Sonnet, Mordor, Rhûn und Harad von Opus. Durchsicht, Zusammenführung und die Korrekturen unten: Claude Opus 5.6.
- **Wunsch des Nutzers:** Rhovanion durchsehen, dann alle vier Bereiche zusammenführen. Elemente sollen nicht mehr an falschen Stellen liegen.
- **Änderung:**
  - Aus den Bereichen: Die Karte hat jetzt 179 Entdeckungen (Eriador 52, Rhovanion 40, Gondor 59, Mordor 28), eigene Dörfer je Gegend und viele neu gezeichnete Motive. Einzelheiten stehen in den Protokollen unter `bereiche/`.
  - `web/js/areas/rhovanion/details.js`: „Höhle am Pass“ und „Verlassener Stollen“ vom Flachland und aus dem Düsterwald an den Rand ihrer Gebirge gerückt.
  - `web/js/hires_stamps.js`: Dörfer bekommen mehr verschiedene Bilder, und Nachbardörfer nehmen möglichst nicht dasselbe. Um Umbar teilten sich vorher neun Dörfer zwei Bilder.
  - `web/js/areas/eriador/details.js`, `web/js/areas/README.md`: Trollhöhle mit `off_mountain` als richtig gelegen markiert, Feld beschrieben.
- **Geprüft:** Zusammenführung ohne Konflikte. Schaukasten aller vier Bereiche ohne Fehler. Karte in den drei Stilen an einzelnen Stellen angesehen. Alle fünf Tests bestanden (`leistung.py`: Schieben im Mittel 8,64 ms). Ladezeit in Safari auf dem Mac mit den zusätzlichen Dorfbildern unverändert.
- **Offen:** In Rhovanion sind Hütten, Stollen und Karren schlicht, Elbenboote und Elbenfeuer auf der Karte klein, die weißen Steine halb von einem Mallorn verdeckt. In Mordor fehlen 12 geplante Entdeckungen, die Morgulblumen erkennt man kaum. In Gondor sind Tarlangs Hals und die Drúedain klein. Das Ufer des Anduin im Nindalf ist noch unterbrochen.

## v2.26.0 (2026-12-23) Film-Modus

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Ein Modus, in dem die Kamera während des Films immer den Figuren folgt, die gerade zu sehen sind, und mit umschaltet, wenn der Film zur nächsten Gruppe wechselt.
- **Warum:** „Auto (Handlung)“ kennt nur die 24 Ereignisse der Zeitleiste und folgt über lange Strecken einer einzigen Gruppe.
- **Änderung:**
  - `web/js/film_scenes.js` (neu): 100 Szenen der Extended Editions mit der Gruppe oder dem Ort im Bild, eigene Kurztitel in Deutsch und Englisch. Im Zeitraffer bleibt die Kamera mindestens vier Sekunden bei einer Gruppe.
  - `web/js/routes_follow.js`: neues Ziel `film`, weiche Fahrt zur nächsten Gruppe, folgt auch festen Orten wie Isengart oder Bruchtal.
  - `web/js/timeline.js`: Taste „Film-Modus“ (auch K), Tempo „1×“ in Echtzeit, um die Karte neben dem Film laufen zu lassen.
  - `web/js/hud.js`, `web/js/i18n.js`, `web/index.html`, `web/css/hud.css`: Anzeige, wer gerade im Bild ist, mit Tasten zum vorigen und nächsten Gruppenwechsel. Der Bildschirm bleibt wach, solange der Film-Modus läuft.
- **Geprüft:** Alle 94 Gruppenwechsel angesprungen, jeder hat ein Ziel und einen Namen. „1×“ läuft mit Faktor 1,00. Wechsel bei 120×, Wegziehen und Wiedereinschalten, „Nur Karte“ und iPad-Größe im Browser angesehen. Alle fünf Tests bestanden, auch `leistung.py` (Schieben im Mittel 8,16 ms). Nicht neben dem echten Film geprüft, Bildschirm-Wachhalten nicht auf dem iPad geprüft.
- **Offen:** Die Szenenzeiten stammen aus dem Gedächtnis und sind nur auf einige Minuten genau. Der Tag auf der Karte läuft weiter nach den 24 Ereignissen, deshalb steht eine Gruppe manchmal noch nicht an dem Ort, den die Szene zeigt.

## v2.25.0 (2026-12-23) Schnell auf dem iPad, Carn Dûm im Gebirge, Prüfung der Lagen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auf dem iPad dauert der Start 8 bis 10 Sekunden und das Zoomen 3 bis 4, das soll schneller werden. Carn Dûm gehört ins Gebirge, und falsche Lagen sollen allgemein nicht mehr vorkommen.
- **Warum:** Safari führt Seiten, die über `http://` von einer anderen Adresse als localhost kommen, in einem besonders gesicherten Prozess ohne JIT-Compiler aus. JavaScript lief dort etwa 25-mal langsamer. Carn Dûm stand auf dem Punkt aus den Kartendaten, und dessen Grafschaft endet knapp vor den Bergen Angmars.
- **Änderung:**
  - `web/server.py`: Mit `--lan` läuft der Server verschlüsselt. Das Zertifikat entsteht beim ersten Start in `.tls/` (steht in `.gitignore`), `http://` wird auf dieselbe Adresse mit `https://` umgeleitet. Fehlt `openssl`, läuft er wie bisher und sagt das. Safari warnt einmal vor dem selbst erzeugten Zertifikat.
  - `web/js/map_engine.js`: drei MapLibre-Worker statt einem.
  - `web/js/shore.js`, `web/js/areas/eriador/`: Carn Dûm und seine Vorwerke in die Bergkette gerückt, die Schneefläche davor zurückgenommen.
  - `tests/daten.py`: prüft 56 benannte Orte darauf, ob sie im Gebirge, am Gebirge, am Wasser oder im Wald liegen.
  - `web/js/areas/check.js`, `web/js/hires_worker.js`: Der Schaukasten meldet Entdeckungen mit Namen wie Höhle, Pass oder Stollen, die nicht im Gebirge liegen. Ausnahme je Eintrag: `off_mountain: true`. Dazu ein Satz in den gemeinsamen Regeln.
- **Geprüft:** In einem Safari-Fenster (WKWebView) auf dem Mac: Kartenlogik bereit nach 2,0 bis 2,8 statt 5,8 Sekunden, ganze Karte ruhig nach 6 bis 8 statt 26 Sekunden, neue Ausschnitte in 0,2 bis 1,2 statt 0,9 bis 5 Sekunden. Umleitung und Sperre fremder Pfade geprüft. Die Lagenprüfung schlägt ohne die Korrektur an Carn Dûm an. `rauchtest`, `bilder`, `befunde` und `daten` bestanden. `tests/leistung.py` nicht bestanden (Schieben im Mittel 9,69 statt unter 9,0 ms, der Mac war durch andere Programme belastet, die Python-Karte ist unverändert). Nicht auf dem echten iPad gemessen.
- **Offen:** Im Bereich Rhovanion liegen „Höhle am Pass“ im Flachland und „Verlassener Stollen“ im Düsterwald. Die Pygame-Karte zeigt Carn Dûm weiter am alten Punkt. Die Trollhöhle wird gemeldet, liegt aber richtig in den Trollhöhen und braucht beim Zusammenführen `off_mountain`.

## v2.24.0 (2026-12-23) Schnelleres Nachladen und neues Tempo

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auf dem iPad laden Bergketten und Elemente zum Teil langsam nach. Der Film wirkt streckenweise zu langsam, dazu soll es eine höhere Geschwindigkeit als Show geben, 30× und 60× liegen zu nah beieinander.
- **Warum:** Fertige Ausschnitte wurden verworfen, sobald beim Schieben eine neuere Anfrage lief. Jeder Ausschnitt entstand ganz neu, auch wenn das meiste schon im Bild war. Im Film steht der Kalender in den ersten 40 Minuten still, und um Helms Klamm vergeht in 105 Minuten nur ein Tag. Auf langsamen Geräten verlor er zusätzlich Zeit.
- **Änderung:**
  - `web/js/hires_layer.js`: Zwischenstände werden beim Schieben gezeigt. Fehlt der sichtbare Teil, kommt er zuerst und der Rand danach. Beim Hineinzoomen wird früher vorgerechnet.
  - `web/js/hires_worker.js`: Fertige Zeichnungen bleiben für den nächsten Ausschnitt liegen, bis zu 100.000 Flächen.
  - `web/js/hires_stamps.js`: Die Bilder der Übersicht entstehen in kleinen Portionen, eine Anfrage für die Nahansicht wartet nicht mehr darauf.
  - `web/js/hires_forest.js`: Plätze für neue Bäume werden erst aussortiert und dann der Reihe nach gefüllt.
  - `web/js/water_worker.js` (neu): Ufer, Meer und Flussenden entstehen in einem eigenen Prozess.
  - `web/js/timeline.js`, `web/js/bus.js`: Tempo 120×, 240×, 480× und „Show“ (960×), Start mit 120×. Strecken, in denen der Kalender kaum vorankommt, laufen bis zu 4× schneller.
- **Entfernt oder reduziert:** Tempo 15×, 30× und 60×.
- **Geprüft:** Rechenzeit auf dem Mac: Start der Zeichnungen 1,9 auf 0,8 Sekunden. Ein leicht verschobener Ausschnitt braucht 29 statt 76 Millisekunden, derselbe Ausschnitt bei 2,5× 58 statt 281. An fünf Ausschnitten sind die Dreiecke mit altem und neuem Verfahren gleich. Alle vier Tempi nachgemessen, „Show“ läuft in 26 Sekunden durch. Karte in iPad-Größe in Papier, Farbe und Nacht angesehen, Schaukasten Gondor 0 Fehler. Vier von fünf Tests bestanden. `tests/leistung.py` fiel in drei Läufen durch (Schieben im Mittel 9,4 bis 17,5 statt unter 9,0 ms): Die Pygame-Dateien sind unverändert, der Rechner war durch andere Programme ausgelastet.
- **Offen:** `tests/leistung.py` auf ruhigem Rechner wiederholen. Nicht auf einem echten iPad gemessen. Große Ausschnitte um 2,5× haben weiter viele Dreiecke, das Hochladen kostet dort am meisten. Beim Filmtempo gilt die Zahl nur für zügige Strecken, die Uhr des Films läuft in ruhigen schneller.

---

## v2.23.3 (2026-12-23) Flüsse enden sauber an der Küste

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Flüsse sollen nicht mehr als Striche ins Meer oder in andere Flüsse ragen. Danach Rückmeldung an die vier Bereiche.
- **Warum:** Im Export laufen Flüsse ein Stück ins Meer weiter, und sie wurden über dem Wasser gezeichnet. Jeder Nebenfluss brachte seinen dunklen Rand bis in den größeren Fluss mit.
- **Änderung:**
  - `web/js/map_styles.js`: Flüsse liegen jetzt unter Meer und Seen. Erst werden alle Ränder gezeichnet, dann alles Wasser, die breiten Flüsse zuletzt.
  - `web/js/hires_water.js`, `web/js/hires_worker.js`: Flüsse werden beim Laden an der Küste abgeschnitten, damit auch weiter draußen nichts ins Meer ragt.
  - `bereiche/A-261223-Rückmeldung 2 alle Bereiche.md`: Ergebnis der Durchsicht und Korrekturen je Bereich.
- **Geprüft:** Farbe von 1× bis 10×, Papier und Nacht bei 4× und 8×, vor allem Meer von Rhûn, Umbar, Harnen, Anduin-Mündung, Golf von Lhûn und Nindalf. Alle fünf Tests bestanden. Das Abschneiden kostet beim Laden etwa 0,2 Sekunden im Hintergrund.
- **Offen:** Bis die Küste berechnet ist, sind die Striche beim Laden in mittleren Zoomstufen kurz zu sehen. Im Nindalf ist das Ufer des Anduin durch die vielen Zuflüsse stark unterbrochen.

---

## v2.23.2 (2026-12-23) Graue Anfurten an der Mündung des Lhûn

- **Gebaut von:** Claude Opus 5.6 (Claude Code), mit den Hallen und Schiffen von Gemini Helium (Antigravity)
- **Wunsch des Nutzers:** Die Schiffe der Grauen Anfurten sollen im Wasser liegen, und der Hafen soll Teil der Karte sein statt eines aufgesetzten Bildes.
- **Warum:** Die Schiffe kamen aus einer eigenen Funktion des Bereichs, die `shore.js` nicht beachtete. Der Hafen war ein freistehendes Bild neben dem Strom. Forlond und Harlond in Lindon hatten denselben Fehler.
- **Änderung:**
  - `web/js/areas/eriador/places.js`: `greyHavens` neu, gezeichnet nach der Uferlinie der Karte. Kais an beiden Ufern, Hallen und Häuser am Hang, Círdans Halle mit Turm, Stege, zwei Leuchtpfeiler und fünf Schiffe im Strom.
  - `harbourGreyShip` beachtet jetzt `shore.js`. Die Schiffe von Forlond und Harlond auf dem Land sind weg.
  - `web/js/hires_ships.js`: je ein Elbenschiff vor Forlond und Harlond im echten Wasser. `web/js/shore.js`: Lage der Anfurten.
- **Geprüft:** Farbe von 1,5× bis 10×, Papier und Nacht bei 9×, dazu Forlond und Harlond in Farbe bei 10×. Schaukasten Eriador 0 Fehler, alle fünf Tests bestanden.
- **Offen:** Harlond in Lindon steht weiter mit dem Rücken zur Bucht. Die weißen Türme und Säulenkreise ringsum sind noch die Grundfassung. Der Schaukasten zeigt die Anfurten ohne Wasser.

---

## v2.23.1 (2026-12-23) Rückmeldung an alle vier Bereiche

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die neuen Arbeiten durchsehen und jedem Bereich gezielt sagen, was als Nächstes besser werden soll.
- **Änderung:** Neu je Bereich eine Datei `bereiche/<nr>-<name>/A-261223-Rückmeldung ….md` mit Freigaben, Nachbesserungen, nächsten Aufgaben und Ablauf. Keine Änderung an der Karte.
- **Geprüft:** Alle Zeichnungen der vier Schaukästen in Farbe angesehen, dazu elf Ausschnitte der Karte in Farbe.
- **Offen:** Texte und Quellen nicht neu geprüft, Papier und Nacht nicht einzeln durchgesehen.

---

## v2.23.0 (2026-12-23) Alle vier Bereiche in einer Karte

- **Gebaut von:** Gemini Helium (Antigravity) für Eriador, Grok 4.7 (Grok Build) für Rhovanion, Claude Sonnet 5.6 (Claude Code) für Rohan und Gondor, Claude Opus 5.6 (Claude Code) für Mordor. Zusammenführung: Claude Opus 5.6 (Claude Code).
- **Wunsch des Nutzers:** Die Arbeit aller vier Bereiche in einer Karte zusammenbringen und danach mit diesem Stand weiterarbeiten.
- **Warum:** Die Bereiche lagen bisher auf eigenen Branches, die Hauptkarte zeigte keine der neuen Entdeckungen und Ortszeichnungen.
- **Änderung:**
  - `bereich/eriador`, `bereich/rhovanion`, `bereich/gondor` und `bereich/mordor` in `ck3-karte` zusammengeführt, ohne Konflikte. Geändert sind nur `web/js/areas/<bereich>/` und die Protokolle unter `bereiche/`.
  - Die Karte hat jetzt 148 Entdeckungen: Eriador 52, Rhovanion 40, Rohan und Gondor 49, Mordor 7. Dazu kommen 28 Streu-Elemente und neue Zeichnungen vieler Orte.
  - `web/js/areas/gondor/data_gondor.js`: Das leere Grab liegt am Fuß des Halifirien. Es lag noch in der Ebene, weil der Berg inzwischen versetzt wurde.
- **Geprüft:** Farbe an sieben Ausschnitten, Papier und Nacht an je einem, keine Fehler. Schaukasten aller Bereiche 0 Fehler, `tools/pruefen.py` 5/5.
- **Offen:** Der letzte Stand von Eriador und Rhovanion ist noch nicht im Einzelnen begutachtet. Mordor, Rhûn und Harad stehen erst bei der Probe, Umbar und Minas Morgul sind noch die alten Zeichnungen. Der Schaukasten gibt 11 Hinweise auf verdeckte Entdeckungen, die meisten davon sind in Orte hineingezeichnet.

---

## v2.22.0 (2026-12-23) Anduin ohne Kante, Schrift am richtigen Platz

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Schiffe bei Pelargir sollen im Wasser liegen, der Anduin soll östlich der Stadt nicht mit einer Kante abbrechen. Beschriftungen sollen dort stehen, wo sie hingehören und hineinpassen, ohne Wichtiges zu verdecken. „Anduin“ stand weit westlich vom Fluss.
- **Warum:** Breite Flüsse sind im Export Seen, ihre Mündungen Meer. Beide zogen eine Uferlinie quer durch den Strom. Im Papier-Stil hatte das Meer die Farbe des Landes, Schiffe wirkten gestrandet. Die Schrift hatte feste Punkte und kannte weder Flussläufe noch Zeichnungen. Bei versetzten Orten rückte sie erst im Nahzoom mit.
- **Änderung:**
  - Neu `web/js/hires_water.js`: Uferlinien mit Wasser auf beiden Seiten fallen weg, das ganze Meer bekommt beim Hineinzoomen die Farbe der Flüsse. Im Papier-Stil ist es immer leicht getönt.
  - Neu `web/js/river_names.js` und `web/js/hires_labels.js`: Flussnamen folgen dem Lauf, im breiten Strom auf dem Wasser, sonst am Ufer. Lange Flüsse tragen ihren Namen mehrmals. Städte bekommen die Seite, an der am wenigsten verdeckt wird, Gegenden den freiesten Platz in ihrer Nähe, Meere stehen auf dem Wasser. Der Platz wird beim Laden bestimmt und bleibt in allen Zoomstufen gleich.
  - `web/js/hires_places.js`: misst die wirklich gezeichnete Größe jedes Ortes, `web/js/overlay_fx.js` richtet die Schrift daran aus.
  - `web/js/hires_ships.js`, `web/js/shore.js`: Schiffe liegen in der Mitte des Anduin, Pelargir und Linhir stehen direkt am Ufer.
- **Entfernt oder reduziert:** Boote in den Zeichnungen von Pelargir und Linhir, dunkler Schein um die Flussnamen im Farb-Stil.
- **Geprüft:** Hauptstand und Test-Zusammenstellung mit allen vier Bereichen, 0,6× bis 10×. Farbe an rund 15 Ausschnitten, Papier und Nacht an je zwei bis vier. Abstand der Schiffe zum Ufer gemessen. Schaukasten in allen Bereichen 0 Fehler, `tools/pruefen.py` 5/5.
- **Offen:** Englische Namen nutzen die Plätze der deutschen, angesehen wurde nur ein Ausschnitt. Im dichten Wald und Gebirge verdeckt Schrift weiter einzelne Bäume und Gipfel. „Weißes Gebirge“ ist bei 1× auf den hellen Gipfeln schwer zu lesen. Pygame-Version unverändert. Nicht auf dem iPad geprüft.

---

## v2.21.0 (2026-12-23) Häfen an der echten Küste, feinere Wege

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Städte am Wasser sollen ohne blaues Fundament an der Küste stehen, etwa Umbar und Pelargir. Die Schiffe sollen weiter draußen im Meer zu sehen sein. Die Wege sollen feiner und detaillierter werden. Außerdem eine 3D-Karte als spätere Ausbaustufe merken.
- **Warum:** Rund 20 Orte brachten eine eigene Wasserfläche mit, obwohl das Wasser der Karte daneben lag. Die Straßen waren schnurgerade, gleichmäßig gestrichelt und sahen aus wie Bahnlinien.
- **Änderung:**
  - Neu `web/js/shore.js`: legt je Ort fest, wie er am echten Wasser steht. Umbar, Pelargir, Linhir, Graue Anfurten, Forlond, Harlond, Annúminas, Tharbad und andere rücken samt Schrift ans Ufer. Cair Andros und der Carrock liegen als Inseln im Fluss, Bruchtal und Minas Morgul haben einen Bach statt eines Beckens. `water()` und `boat()` in `web/js/hires_kit.js` richten sich danach, die Bereichsordner bleiben unverändert.
  - Neu `web/js/hires_ships.js`: 13 Schiffe im offenen Wasser. Korsaren westlich von Umbar, Schiffe Gondors vor Dol Amroth, Kähne auf dem Anduin, Elbenschiffe in Lindon.
  - Neu `web/js/hires_roads.js`: gewundene Wege mit ungleichem Rand, Wagenspuren, Pflasterresten in Arnor und Gondor, Gras, Steinen und Meilensteinen. Pfade sind schmale Trittspuren, die Rammas ist eine Mauer. Die Übersicht (`web/js/map_styles.js`) zeigt dieselben Windungen als dünne Linien.
  - `web/js/hires_small.js`: Furten sind seichte Stellen im Fluss statt blauer Scheiben.
  - `bereiche/`: neue Regel „Orte bekommen kein eigenes Wasser“, neue Datei zur Ausbaustufe 3D-Karte.
- **Entfernt oder reduziert:** gestrichelte Straßenlinien. Dörfer, die im neuen Platz einer versetzten Stadt stünden, fallen weg.
- **Geprüft:** in einer Test-Zusammenstellung mit den Ständen aller vier Bereiche. Rund 20 Orte in Farbe bei 10×, dazu 1× und 3×, Papier und Nacht je zwei Ausschnitte bei 8×. Alle Schiffe liegen im Wasser, Wege bleiben sichtbar, wenn die Ebene Symbole aus ist. Schaukasten in allen vier Bereichen 0 Fehler, `tools/pruefen.py` 5/5.
- **Offen:** Die Pygame-Version zeigt weiter die alten Wege und Häfen. Harlond in Lindon steht mit dem Rücken zum Meer. Umbar hat noch die goldenen Märchenkuppeln. Bei Henneth Annûn läuft die Straße ein Stück hinter den Bergen. Nicht auf dem iPad geprüft.

---

## v2.20.1 (2026-12-23) Leuchtfeuer wieder am Weißen Gebirge

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Leuchtfeuer stehen als einzelne Berge vor dem Gebirge, das sieht falsch aus. Sie sollen wieder zum Gebirge gehören.
- **Warum:** In v2.7.0 rückten sie nach Norden in die Ebene, seit v2.20.0 waren sie dazu gleichförmige Kegel.
- **Änderung:**
  - `atmosphaere.json`, `city_icons.py`: alle sieben Leuchtfeuer an den Nordrand des Weißen Gebirges gesetzt. Gilt für Web-Karte und Pygame.
  - `web/js/hires_mountains.js`, `web/js/hires_art.js`: unregelmäßige Vorberge mit Schultern und zwei Rücken, die ins Gebirge auslaufen. Der Gipfel mit dem Feuer bleibt frei.
  - Neu `tools/leuchtfeuer_setzen.py`: überträgt die Lage in die vorhandenen Kartendaten. Wer eine eigene `.mapcache/` hat, ruft es einmal auf.
- **Geprüft:** in Farbe bei 1,8×, 3×, 6× und 10×, in Papier und Nacht bei 8×, mit brennenden Feuern. In den Kartendaten haben sich nur die sieben Leuchtfeuer geändert. `tools/pruefen.py` 5/5.
- **Offen:** Die Schrift verdeckt den Steinhaufen auf dem Gipfel. Die Bereichsordner haben die neue Lage schon, weil sie die Kartendaten teilen, die neue Form aber erst nach dem Übernehmen. Im Bereich Gondor steht das Grab des Halifirien jetzt weiter vom Berg entfernt.

---

## v2.20.0 (2026-12-23) Bergorte passen zu ihren Gebirgen, Gebirge greifen ineinander

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Orte in den Bergen sollen zu den neuen Formen passen und trotzdem herausstechen, etwa die Pfade der Toten. Der Schicksalsberg ist viel zu groß. Die Übergänge zwischen den Gebirgen sollen natürlicher ineinandergreifen.
- **Warum:** Felsen an Orten nutzten noch die alten Pyramiden. Zwischen zwei Gebirgen wechselten Form und Farbe an einer glatten Linie.
- **Änderung:**
  - Neu `web/js/hires_doom.js`: Schicksalsberg rund ein Drittel kleiner, als Aschekegel mit zerbrochenem Rand, Rinnen, Straße, Tür und dünner Lava. Barad-dûr ist passend dazu kleiner.
  - `web/js/hires_kit.js`, `web/js/hires_places.js`: `crag()` und `cliff()` übernehmen Form und Gestein des Gebirges, in dem der Ort liegt.
  - `web/js/ranges.js`, `web/js/regions.js`: Grenzen zwischen Gebirgen und Gegenden verlaufen unregelmäßig, dazwischen mischen sich Formen und Farben. Angmar reicht bis Carn Dûm, das Weiße Gebirge bis Helms Klamm.
  - `web/js/hires_worker.js`: Berge vor einem Ort werden niedriger, dicht stehende Berge bekommen einen gemeinsamen Sockel.
  - `web/js/hires_mountains.js`: neue Formen für Leuchtfeuer-Gipfel und Ausläufer.
  - `web/js/areas/gondor/places.js`: Pfade der Toten neu gezeichnet (Schlucht, Tor, Schatten ohne Gesicht, schiefe Steine). Minas Tirith und Helms Klamm haben höhere Gipfel im Rücken. Der Ordner gehört zum Bereich Gondor, die Änderung kam auf Wunsch des Nutzers von der Grundlage.
- **Entfernt oder reduziert:** der alte Bergzeichner und der alte Vulkan in `web/js/hires_art.js`.
- **Geprüft:** auf der Karte in Farbe rund 20 Ausschnitte von 1× bis 10×, in Papier und Nacht je zwei. Zwischendurch war der Schicksalsberg ab 3,5× verschwunden, der Fehler ist behoben und nachgeprüft. `tools/pruefen.py` 4/4 ohne Bildvergleich. Kartenstart rund 1,6 s, wie zuvor. Schaukasten mit den Inhalten der Modelle in einer Testkopie: Eriador unverändert, Gondor zwei Hinweise (`gondor-pukel-maenner`, `gondor-setzling`), Rhovanion drei Fehler: die zwei bekannten und neu `rhovanion-grauer-stollen`, von einem Berg verdeckt.
- **Offen:** `rhovanion-grauer-stollen` muss versetzt werden. Einzelne Berge weit außerhalb der Gebirge haben weiter die Ersatzform. Carn Dûm hat noch blaue Turmdächer.

---

## v2.19.0 (2026-12-23) Jedes Gebirge mit eigener Gestalt

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Gebirge und einzelne Berge wirken zu gleich, vor allem die dunklen waagerechten Streifen in den Blauen Bergen stören. Die Gebirge sollen sich klar unterscheiden, als Aufgabe der gemeinsamen Grundlage. Die Modelle arbeiten weiter an den Elementen ihrer Bereiche.
- **Warum:** Alle Gebirge nutzten dieselbe Pyramide mit anderen Maßen und Farben.
- **Änderung:**
  - Neu `web/js/hires_mountains.js`: 17 Formen mit eigenen Kammlinien, eigenem Schnee und eigener Zeichnung des Gesteins. Blaue Berge: abgetragene Rücken mit Rinnen. Angmar: gekrümmte Klauen. Nebelgebirge Nord: vergletscherte Hörner. Moria: Pfeiler mit Klüften. Nebelgebirge Süd: niedrig und bewaldet. Graue Berge: zerborsten mit Schutt. Eisenberge: stumpfe Kuppen mit Rostfahnen. Weißes Gebirge: helle Grate mit Schneefeldern. Emyn Muil: gekippte Platten. Aschengebirge: Nadeln über Asche. Schattengebirge: schwarze Klingen. Orocarni und der Süden: rote, geriefte Wände.
  - Caradhras, Gundabad, Dwimorberg und Erebor haben je eine eigene Gestalt.
  - `web/js/ranges.js`: ordnet nur noch Umriss und Form zu. Neu sind Schattengebirge und die Berge des Düsterwalds. Außerhalb der Umrisse entscheidet die Himmelsrichtung.
  - `bereiche/A-261222-Gemeinsame Regeln.md`: Berge gehören zur Grundlage.
- **Entfernt oder reduziert:** die waagerechten Gesteinsstreifen. Im Schattengebirge gibt es viel weniger Lava-Risse.
- **Geprüft:** alle Formen auf einer Probeseite, auf der Karte in Farbe alle genannten Gebirge, in Papier zwei Ausschnitte, in Nacht einer. `tools/pruefen.py` 4/4. Schaukasten mit den Inhalten der Modelle in einer Testkopie: Eriador unverändert, Rhovanion ein Hinweis weniger und weiter die zwei bekannten Fehler, Gondor ein neuer Hinweis (`gondor-pukel-maenner`, 46 % sichtbar).
- **Offen:** Mancher Berg am Rand eines Gebirges hat noch die Ersatzform oder die Grundfarbe, etwa im Osten der Eisenberge, weil die Farbumrisse in den Bereichsordnern liegen. Leuchtfeuer-Gipfel, Schicksalsberg und Hügel sind unverändert. Die Bereichsordner haben den Stand noch nicht.

---

## v2.18.0 (2026-12-22) Mehr Mittelerde: Stilleitfaden, Dörfer nach Volk, eigene Handschrift je Modell

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** mehr Tolkien in allen Elementen, erwachsener und realistischer statt kindlich, als Vorgabe für alle Modelle. Dazu soll jedes Modell selbst Elemente zeichnen, damit Vielfalt entsteht und man die Unterschiede sieht.
- **Warum:** Viele gemeinsame Elemente waren austauschbar: rote Ziegeldächer und Windmühlen überall, Menschendörfer in Lindon, Rohan-Dörfer in Rhovanion. Pferde und Argonath hatten Spielzeug-Proportionen, die Argonath Punktaugen.
- **Änderung:**
  - Neu `bereiche/A-261222-Stilleitfaden Mittelerde.md`: Ton, Realismus, Pflicht zur eigenen Handschrift, Formensprache von 16 Völkern und Gegenden, sechs Prüffragen. Verweise in `AGENTS.md`, Gemeinsamen Regeln, allen vier Aufträgen und im Vergleichsbogen, dort zwei neue Kriterien.
  - `web/js/hires_peoples.js`: eigene Dörfer für Rohirrim, Nordmenschen, Gondor, Zwerge, Dunland und Nurn. `folkVillage()` ordnet sie nach Lage zu.
  - `web/js/hires_elves.js`: Lindon mit Schiffsrumpf-Dächern und schlanken Türmen, auch in Forlond und Harlond.
  - `web/js/hires_figures.js`: Pferd, Mensch, Reiter, Hirsch, Vögel und Königsstandbild als Maßstab. Argonath und Weidepferde neu gezeichnet.
  - Ein Bereich kann Dörfer, Ruinen, Gräber und Lager mit `SMALL` in `places.js` selbst zeichnen. Der Schaukasten zeigt und prüft sie.
  - `web/js/hires_hamlet.js`: Dorf-Baukasten aus `hires_small.js` herausgelöst.
- **Entfernt oder reduziert:** rote Hüttendächer auf den Feldern, Dreisteintore in den Steinkreisen, sie erinnerten an Stonehenge.
- **Geprüft:** Dörfer, Figuren und Argonath auf einer Probeseite und auf der Karte angesehen, in Farbe überall, in Papier und Nacht in Stichproben. `SMALL` mit einer Testzeichnung in Gondor geprüft, falsche Schlüssel meldet der Schaukasten. `tools/pruefen.py` 4/4, beim ersten Lauf lag die Pygame-Leistung unter Last mit 9,7 ms über dem Ziel von 9 ms, im zweiten bei 7,3 ms. Schaukasten von Eriador, Gondor und Mordor: 0 Fehler. Rhovanion nach der Übernahme.
- **Offen:** Dörfer von Harad und Rhûn, Bäume, Berge und die kleinen Festungen sind unverändert. Die übrigen Menschendörfer in Eriador und im Osten haben noch rote Dächer und Windmühlen. Die Streu-Pferde in Rohan (`areas/gondor/details.js`) stammen noch aus der alten Fassung und gehören dem Bereich. Hirsch, Reiter, Mensch und Vögel sind auf der Karte noch nicht im Einsatz, nur auf einer Probeseite angesehen.

---

## v2.17.0 (2026-12-22) Einsame Stellen freiräumen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Heliums Probe der Ideenrunde ansehen.
- **Warum:** Auf der verlassenen Felsinsel Himling standen aus der Grundkarte ein Dorf mit Windmühle und ein Schneeberg vor der neuen Entdeckung. Ein Bereich konnte beides nicht entfernen.
- **Änderung:** Eine Entdeckung kann mit `clear: "all"` auch namenlose Dörfer und Berge wegräumen, benannte Orte bleiben (`web/js/hires_details.js`, beschrieben in `web/js/areas/README.md`). `clear: true` wirkt wie bisher.
- **Geprüft:** In einer Testkopie mit Heliums Himling in Farbe bei 2× und 10×: Insel frei, Schaukasten meldet Himling nicht mehr als verdeckt. `tools/pruefen.py --skip-bilder`: 4 von 4 bestanden.
- **Offen:** Noch nutzt kein Bereich den neuen Wert. Weitere Dörfer an unbewohnten Stellen der Grundkarte wurden nicht gesucht.

## v2.16.2 (2026-12-22) Ideenliste aus der Mod-Karte, Klick auf Zeichen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die CK3-Mod-Karte noch einmal als Inspiration durchsehen und die Ideen an die vier Bereiche geben, damit die Karte abwechslungsreicher wird.
- **Warum:** Helium meldete im Protokoll von Bereich 1, dass bei Bruchtal statt der Entdeckung das Fenster des Ortes erscheint. Ursache: Auf Elronds Ratsrund steht das Zeichen der Gefährten. Der Klick galt dem Zeichen, das alte Fenster blieb aber stehen und sah wie die Antwort aus.
- **Änderung:** Ein Klick auf ein Zeichen schließt die offene Info-Karte (`web/js/map_engine.js`). Neu ist `bereiche/A-261222-Ideen aus der Mod-Karte.md` mit Ideen je Bereich, Stelle, Art und Quelle, dazu Spielregeln für eine Ideenrunde. Gemeinsame Regeln und die Startprompts von Bereich 3 und 4 verweisen darauf.
- **Geprüft:** Klick auf Ort und danach auf das Zeichen bei Bruchtal: Fenster schließt, Kamera folgt. Im Ordner von Bereich 1 öffnen Schmieden von Andúril, Elbenlaternen und Ratsrund die richtige Karte. Alle Stellen der Ideenliste liegen im genannten Bereich. `tools/pruefen.py --skip-bilder`: 4 von 4 bestanden.
- **Offen:** Die Ideen stützen sich auf die Objektdaten des Mods, nicht auf einen Rundgang im Spiel. Die Angaben zur Quelle sind ein erster Hinweis. Ob an jeder Stelle Platz ist, prüft das Modell des Bereichs. Felsformen, Baumarten, Stromschnellen und Nebel je Gegend sind Wünsche an die Basis und noch nicht gebaut.

## v2.16.1 (2026-12-22) Kleinere Info-Karten

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Fenster beim Klick auf einen Ort oder eine Region sind zu groß.
- **Änderung:** Info-Karte 248 statt 340 px breit, kleinere Schrift und Abstände, Angaben fortlaufend statt im Raster (`web/css/hud.css`). „Auf Karte zeigen“ ist jetzt ein Symbol neben dem Schließen-Kreuz (`web/index.html`, `web/js/hud.js`). Auf dem Handy füllt die Karte nicht mehr die ganze Breite.
- **Entfernt oder reduziert:** „Rang“ bei Orten (interner Wert), die doppelte Zeile unter dem Titel von Regionen und Angaben, die nur den Titel wiederholen.
- **Geprüft:** Region, Ort, Schlacht und Entdeckung in Papier, Entdeckung auch in Nacht und in Handybreite, beide Knöpfe. `tools/pruefen.py --skip-bilder`: erster Lauf 3 von 4, zweiter Lauf 4 von 4. Welcher Test im ersten Lauf durchfiel, wurde nicht festgehalten. Python-Code unverändert. Nicht geprüft: echtes iPad.

## v2.16.0 (2026-12-22) Übersicht „Wer hat was gebaut?“

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Auf einen Blick sehen, welches Modell was gebaut hat.
- **Warum:** Die Angaben lagen verteilt im Changelog, in vier Protokollen in verschiedenen Ordnern und in den Commits.
- **Änderung:** Neue Seite `/modelle.html` auf dem Kartenserver, verlinkt im Schaukasten: Stand je Bereich, Arbeit nach Modell, Versionen der Grundlage, Protokolle zum Lesen. `tools/modelle.py` sammelt die Daten bei jedem Aufruf neu, auch aus den Ordnern der Bereiche. `web/server.py` hat dafür `/api/modelle` und `/api/protokoll/<bereich>`. Regeln und README ergänzt.
- **Geprüft:** Seite in Desktop- und Handybreite, Angaben mit Commits, Protokollen und Changelog verglichen, unbekannte Bereiche liefern 404. `tools/pruefen.py --skip-bilder` 4/4 bestanden.
- **Offen:** Die Seite ist so genau wie die Protokolle. Welches Modell eine einzelne Entdeckung gezeichnet hat, zeigt sie nicht.

## v2.15.0 (2026-12-22) Schaukasten meldet verdeckte Entdeckungen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Der Schaukasten soll melden, wenn eine Entdeckung auf der Karte verdeckt ist.
- **Warum:** Im Bereich Rhovanion waren mehrere Entdeckungen hinter Bergen verschwunden, der Schaukasten meldete trotzdem 0 Fehler.
- **Änderung:** Neu ist `web/js/hires_cover.js`. Es rechnet mit den gezeichneten Flächen aus, welcher Anteil einer Entdeckung zu sehen ist und was sie verdeckt. `hires_worker.js` beantwortet die Anfrage, `areas/check.js` bewertet: unter 25 % Fehler, unter 60 % Hinweis. Liegt die Entdeckung mit `place` absichtlich in einem Ort, bleibt es ein Hinweis. Die normale Karte rechnet nichts zusätzlich. Regeln und `web/js/areas/README.md` ergänzt.
- **Geprüft:** In einer Kopie mit den Daten der Bereiche 1 und 2. Rhovanion (Stand d8a1860): 9 Fehler, 7 Hinweise, die von Hand gefundenen verdeckten Motive sind alle dabei. Eriador (Stand bf85e54): 0 Fehler, 6 Hinweise. Bereiche 3 und 4 ohne Befund. Karte an vier Stellen ohne Fehler, `tools/pruefen.py --skip-bilder` 4/4 bestanden.
- **Verworfen:** Entdeckungen mit `place` über den Ort zu zeichnen. Dann schwebten Motive in der Luft oder standen doppelt da.
- **Offen:** Beschriftungen, Figuren, Lagersymbole und Wege zählen nicht als verdeckend. Gerechnet wird für ganz hineingezoomt. Die Bereichs-Ordner haben die Prüfung noch nicht.

## v2.14.1 (2026-12-22) Elbensiedlungen statt Bauernhäuser in Lórien und im Düsterwald

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Menschenhütten in Lórien und im Düsterwald ersetzen. Elbendörfer sollen sich klar von Menschendörfern unterscheiden.
- **Warum:** Der Export setzt in beiden Wäldern allgemeine Dörfer mit Bauernhäusern, teils mit roten Dächern.
- **Änderung:**
  - `web/js/hires_elves.js` (neu): Fletts mit Pavillons in Mallornbäumen für zwei Siedlungen in Lórien, Holzhütten mit grünen Dächern und Ausgucken im Geäst für fünf im nördlichen Düsterwald. Die Wohngebiete stehen dort als Ellipsen.
  - `hires_worker.js` tauscht die Dörfer beim Laden aus und hält den Platz davor frei von nachwachsenden Bäumen. Kein neuer Export nötig.
- **Quellen:** Fletts der Galadhrim: Der Herr der Ringe, Buch II. Hütten der Waldelben am Boden und im Geäst: Der Hobbit. Lage und Form der Siedlungen sind frei.
- **Geprüft:** Alle Stellen bei 10× in Farbe und Nacht, Lórien auch in Papier, drei der Waldsiedlungen und eine in Lórien stark vergrößert. `tools/pruefen.py --skip-bilder --no-record`: 4 von 4 bestanden. Nicht geprüft: iPad, Düsterwald in Papier.
- **Offen:** In Lindon stehen weiterhin Bauernhäuser mit roten Dächern. An einer Stelle ragt ein Baum aus dem Export vor einen Ausguck.

## v2.14.0 (2026-12-22) Dichte Wälder in der Nähe, eigene Formen je Gebirge

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** In hohen Zoomstufen stehen in Waldgegenden zu wenige Bäume, zum Beispiel vor Bruchtal. Gebirge sollen je Region eigene Merkmale haben, angelehnt an Tolkien.
- **Warum:** Der Export setzt Bäume weit auseinander, damit die Übersicht ruhig bleibt. Alle Gebirge nutzten dieselben Grundformen. Beides betrifft alle Bereiche und wird deshalb gemeinsam gelöst.
- **Änderung:**
  - `web/js/hires_forest.js` (neu): Ab 4,5× und ab 6,5× wachsen Bäume nach, aber nur wo schon Wald steht. Sie weichen Wasser, Straßen, Orten, Entdeckungen und Streu-Elementen aus. Kein neuer Export nötig.
  - `web/js/ranges.js` (neu): elf Gebirge mit eigenem Stil, zum Beispiel breite geschichtete Kuppen in den Blauen Bergen, schiefe dunkle Zähne in Angmar, steile Türme über Moria, geneigte Bruchkanten in den Grauen Bergen, helle Schneeflächen im Weißen Gebirge. `buildPeak` in `hires_art.js` kennt dafür Neigung, Schneegrenze und Gesteinsschichten.
  - Regeln für die Bereiche: Walddichte und Bergformen sind gemeinsam.
- **Quellen:** Farbe und Charakter sind an Tolkien angelehnt (Zwerge in den Blauen Bergen, Drachen in den Grauen Bergen, roter Caradhras, weiße Gipfel in Gondor). Die genauen Formen sind frei gestaltet.
- **Geprüft:** Karte in Farbe an zwölf Stellen, je eine in Papier und Nacht. `tools/pruefen.py --skip-bilder --no-record`: 4 von 4 bestanden. Nicht geprüft: iPad.
- **Leistung:** Die Karte ist beim Start etwa 0,5 s später bereit (3,4 statt 2,9 s). Ein neuer Ausschnitt braucht im Hintergrund etwa anderthalb- bis zweimal so lange, meist unter 0,25 s, einmal 0,33 s.
- **Offen:** Leistung auf schwächeren Geräten.

## v2.13.0 (2026-12-22) Karte in vier Bereiche geteilt, Entdeckungen beim Hineinzoomen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Karte so aufteilen, dass mehrere Modelle gleichzeitig daran arbeiten. Je Bereich ein Startprompt mit Aufgabe und Vorgehen, damit sich später vergleichen lässt, wer wie und warum gehandelt hat. Inhaltlich viele selbst gezeichnete Details nach Tolkien, die erst beim Hineinzoomen erscheinen.
- **Warum:** Alle Orte und alle Gegenden lagen in je einer Datei. Parallele Arbeit hätte ständig Konflikte erzeugt.
- **Änderung:**
  - Vier Bereiche mit eigenen Ordnern in `web/js/areas/`: Eriador, Rhovanion, Gondor (mit Rohan), Mordor (mit Rhûn und Harad). Grenzen in `list.js`. Gemeinsame Standard-Zeichnungen in `hires_commons.js`.
  - Entdeckungen in vier Zoomstufen (ab 3×, 4,5×, 6,5× und 8,5×) mit Info-Karte beim Anklicken, auf Wunsch nur an bestimmten Tagen der Handlung. Dazu Streu-Elemente, die Wasser, Straßen und Häusern ausweichen (`hires_details.js`, `export_ground.py`).
  - Je Bereich ein Beispiel von beidem: Alter Weidenmann und Wiesenblumen, Durins Stein und Elanor, Schneemähnes Grab und Pferde, Mûmak und Knochen.
  - Schaukasten `/bereich.html` mit allen Zeichnungen in drei Stilen und automatischer Prüfung.
  - `tools/bereiche.py` legt Ordner und Branches an und prüft, ob nur eigene Dateien geändert wurden.
  - `bereiche/`: gemeinsame Regeln, vier Aufträge mit Startprompt, vier Protokolle, Vergleichsbogen. `AGENTS.md` und `README.md` ergänzt.
- **Geprüft:** Alle 79 Ortszeichnungen und die Zuordnung der Gegenden sind vor und nach der Teilung gleich (Prüfsummen), ebenso die exportierten Symbole. Entdeckungen, Info-Karte und Tagesgrenze im Browser. Schaukasten für alle Bereiche ohne Fehler. `tools/bereiche.py` in einer Kopie des Repos. `tools/pruefen.py --skip-bilder --no-record`: 4 von 4 bestanden. Nicht geprüft: Leistung mit 160 Entdeckungen, iPad.
- **Offen:** Die Aufträge sind noch nicht bearbeitet. Die Beispiele sind einfach gehalten. Wer einen älteren Karten-Cache hat, muss einmal `export_ground.py` starten, sonst fehlen die Streu-Elemente.

## v2.12.0 (2026-12-22) Papier als Sepia-Zeichnung, Orte ohne Sockel, Weg durch Moria

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Papier klar von Farbe abgrenzen, Pause-Taste reparieren, kleine Punkte statt Kreise, Orte ohne runden Sockel in die Karte einbinden, Seestadt an den See anpassen, Berge vor Caradhras und Gundabad, Gefährten in den Hallen von Moria auf dem Filmweg, neue Zeichen für Merry, Pippin, Hexenkönig und Gollum, Leuchtfeuer besser einbinden. Dazu die Frage, ob die Karte für mehrere Modelle in vier Bereiche geteilt werden kann.
- **Warum:** Papier hatte durch die Farben je Gegend (v2.11.0) fast dieselben Farben wie die Farbkarte. Das Freiräumen vor Einzelbergen ließ Lücken bei Moria und Gundabad. Die Pause-Taste wurde beim Abspielen in jedem Bild neu aufgebaut, dadurch gingen Klicks verloren.
- **Änderung:**
  - Papier: Zeichnungen, Relief, Sprites, Gewässer und Gewässernamen in Brauntönen (`sepia` in `hires_art.js`, `_sepia` im Export). Gegenden unterscheiden sich dort im Tonwert, Kriegsfarben sind gedeckte Tinte. Farbe ist etwas satter (`regions.js`, `map_styles.js`).
  - Pause-Taste: wird nur neu gezeichnet, wenn sich ihr Zustand ändert (`timeline.js`).
  - Punkte: Schlachten und Fundstücke kleiner und neben den Ort gerückt, Ring der Leuchtfeuer entfernt (`map_styles.js`).
  - Orte: Hügel und Wasser laufen ohne Kontur ins Gelände aus (`hires_kit.js`). Thal ohne Hügel und Mauerring, Seestadt als Pfahlstadt im See der Karte (`hires_places.js`).
  - Berge: 16 von Hand gesetzte Vorberge vor Caradhras und Gundabad (`FOREHILLS`). `declutter.py` verkleinert Berge vor Einzelbergen, statt sie zu löschen.
  - Moria: Weg über Weggabelung, Säulenhalle, Mazarbul und Brücke, Gandalfs Sturz an der Brücke (`export_world_data.py`, nur Web). Hallennamen auf Papier hell statt dunkel.
  - Zeichen: Merry & Pippin zwei Krüge, Pippin Schild mit Weißem Baum, Merry Rundschild, Hexenkönig hohe schmale Zacken, Gollum lächelt nicht mehr (`map_tokens.js`).
  - Leuchtfeuer: gezeichnete Flammen in Kartengröße auf dem Steinhaufen statt Leuchtkreisen (`overlay_fx.js`).
- **Geprüft:** Im Browser Papier, Farbe und Nacht an ausgewählten Stellen. Pause und Start mit echten Mausklicks bei laufender Wiedergabe, Pause auch mit der Leertaste. `tools/pruefen.py --skip-bilder --no-record`: 4 von 4 bestanden. Nicht geprüft: iPad, Ladezeit und Bildrate der Web-Karte, jeder einzelne der benannten Orte.
- **Offen:** Der Export meldet vier kleine Überschneidungen (Bree/Stadel, Hobbingen/Haferbarton, Minas Tirith/Amon Dîn, Helms Klamm/Grimslade). Die Wasserflächen an Dol Amroth, Pelargir und den Grauen Anfurten sind weich, liegen aber weiter unter der Zeichnung. Nach dem Aktualisieren müssen Relief, Symbole und Weltdaten neu exportiert werden.

## v2.11.0 (2026-12-22) Gleiche Formen in jeder Zoomstufe, Farben je Gegend, neue Zeichen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Moria-Hallen erst ab 8×. Caradhras, Erebor und Gundabad sollen beim Zoomen nicht erst herausstechen und dann verschwinden, der Übergang bei 2,5× soll einheitlich und weich sein. Gebirge und Wälder dichter, ein großer Berg an den Pfaden der Toten. Mehr verschiedene Erd-, Fels- und Grüntöne passend zur Gegend. Figuren-Zeichen mit eigenen Formen statt nur rund, ein zurückhaltender Kreis um gemeinsam Reisende, richtige Positionen. Routen filigraner, auch bei 1×.
- **Warum:** Die Nahansicht zeichnete jedes Objekt neu, statt die Form der Übersicht zu übernehmen. Die großen Berge kamen in der Übersicht noch aus dem alten Bildvorrat und lagen über allem. Die Zeichen einer Gruppe standen in festen Kartenabständen: bei 1× fast übereinander, bei 10× weit vom Ort entfernt.
- **Änderung:**
  - **Übergang:** Übersicht und Nahansicht benutzen dieselbe Zeichnung am selben Platz in derselben Reihenfolge (`hires_stamps.js`, `hires_worker.js`, `hires_layer.js`). Das gilt auch für Einzelberge und benannte Orte. Zusätzliche Bäume und Steine kommen erst danach schrittweise dazu.
  - **Farben:** `web/js/regions.json` (neu) beschreibt 38 Gegenden mit eigenen Tönen für Fels, Laub und Gras, viele davon auch für den Boden. `web/js/regions.js` (neu) färbt damit die Zeichnungen, je Gegend in vier Abstufungen. Der Export färbt aus derselben Datei den Untergrund aller drei Stile.
  - **Dichte:** rund 13.800 statt 8.700 Berge und 19.000 statt 12.200 Bäume in der Übersicht. Aufgefüllt wird nur im Inneren von Gebirgen und Wäldern.
  - **Einzelberge:** Caradhras und Gundabad sind größer und haben freien Vordergrund (`declutter.py`). Gundabad hat keine Glutrisse mehr. Neu ist der Dwimorberg zwischen Dunharg und Erech.
  - **Moria:** Hallen, Gänge und Namen erst ab 8×, unabhängig von der Fensterbreite.
  - **Zeichen:** `web/js/map_tokens.js` (neu) mit eigenem Umriss je Figur, etwa Blattspange, Ring und Klinge, Flügelhelm, Horn, Spitzhut, Kapuze, Pferdekopf. Die Legende zeigt dieselben Zeichnungen.
  - **Runden:** `web/js/map_groups.js` (neu) stellt gemeinsam Reisende in einen feinen Kreis am echten Standort, auch Figuren aus „Weitere Wege“. Abstände zählen in Bildschirmpunkten. Gegner bleiben getrennt und rücken nur so weit ab, dass nichts überdeckt wird. Ortsnamen weichen aus.
  - **Linien:** Routen etwa halb so breit, Straßen in der Übersicht ebenfalls.
- **Geprüft:**
  - Im Browser: Papier bei 1× bis 9×, Farbe und Nacht in Stichproben. Übergang an Caradhras, Erebor und Gundabad vorher und nachher verglichen.
  - Runden an Tag 165, 167, 174 und 175, Klick auf einzelne Zeichen in der Runde.
  - Bildrate beim Zoomen: im Mittel 17 ms je Bild, längstes Bild 58 ms. Beim Laden zwei Blockaden unter 0,1 s.
  - `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Nicht geprüft: iPad, Pygame-Bilder (Pygame-Code ist unverändert).
- **Offen:**
  - Schiffe und Mûmakil nutzen in der Übersicht weiter die Bilder aus dem Export.
  - Stehen Gegner dicht an einer Runde, sitzt ihr Zeichen bei kleinem Zoom einige Bildpunkte neben dem echten Ort.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Gleiche Formen in jeder Zoomstufe, Farben je Gegend, neue Zeichen“

## v2.10.0 (2026-12-22) Übersicht aus denselben Zeichnungen, Moria-Hallen sichtbar, Größen in Mordor

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Bilder der Übersicht sollen so abwechslungsreich sein wie die Nahansicht. Die Hallen von Moria sind nah dran nicht mehr zu sehen. Barad-dûr ist größer als der Schicksalsberg, die Verhältnisse sollen eher passen.
- **Warum:** Die Übersicht nahm Bilder aus einem festen Vorrat mit 6 bis 12 Varianten je Sorte. Die Moria-Hallen lagen in der Zeichenreihenfolge unter den Bergen. Der Turm war 72 Einheiten hoch, der Berg nur etwa 57.
- **Änderung:**
  - **Übersicht:** `web/js/hires_stamps.js` (neu) malt echte Objekte der Karte mit den Zeichenfunktionen der Nahansicht auf kleine Bilder, bis zu 30 je Sorte, dazu getrennt nach Boden, Klima und Windrichtung. Das sind 785 Motive in zwei Auflösungen. Sie entstehen beim Laden im Hintergrund. Bis dahin, und in Browsern ohne diese Technik, erscheinen die Bilder aus dem Export.
  - **Moria:** Hallen, Gänge und Brücke liegen jetzt über den Bergen, mit dunklem Saum und Fackelschein an den Wänden. Haupthallen ab etwa 3,5×, alle übrigen ab etwa 5× (`map_styles.js`). Das Schattenbachtal, der Pass und die beiden Tore liegen im Freien und bekommen keine Hallen-Fläche mehr. Doppelte Namen sind weg (`overlay_fx.js`).
  - **Größen:** Barad-dûr ist auf 60 % verkleinert, der Schicksalsberg um 15 % vergrößert. Der Turm ist jetzt etwa zwei Drittel so hoch wie der Berg. Krater und Auge sitzen an der richtigen Stelle.
  - **Barad-dûr** läuft im Nahzoom durch dieselbe Ebene wie die Berge und hat keine harte Unterkante mehr. Nach Saurons Fall verschwindet er wie bisher.
- **Geprüft:**
  - Im Browser in Farbe: Mordor, Moria (4×, 6×, 7×, 10×), Harad, Eriador, Rohan und Gondor, Übersicht 1×. In Papier und Nacht: Moria und Übersicht 1,5×.
  - Zeitleiste: Turm vor und nach Saurons Fall, Auge mit Blickstrahl am 29. September. Die Klickfläche des Turms ist da.
  - Beim Laden blockiert die Seite einmal für rund 0,2 Sekunden. Keine Fehler der Karte in der Konsole.
  - `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Nicht geprüft: iPad, Bildrate auf einem echten Bildschirm, Pygame-Bilder (Pygame-Code ist unverändert).
- **Offen:**
  - Benannte Orte, Schiffe und Mûmakil nutzen in der Übersicht weiter die Bilder aus dem Export.
  - Die Größen anderer Orte im Vergleich zu den Bergen sind nicht nachgemessen.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Übersicht aus denselben Zeichnungen, Moria-Hallen sichtbar“

## v2.9.0 (2026-12-22) Felder passen ins Gelände, keine gestempelten Elemente

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Die Richtung stimmt, aber am Meer von Rhûn liegen Felder im Wasser, und dort wie anderswo wirken Elemente kopiert. Das soll behoben werden.
- **Warum:** Der Export setzte Felder in ein festes Raster und prüfte dabei das Wasser nicht. Weinberge waren immer dasselbe Rechteck. Dörfer, Dünen, Elbentürme, Hügel und Laubbäume hatten je nur einen Bauplan mit kleinen Abweichungen.
- **Änderung:**
  - **Fluren statt Blöcke:** `tools/web_export/fields.py` (neu) teilt das Kulturland in Gewanne und Parzellen. Jede Parzelle endet an Ufer, Fluss, Straße, Dorf oder Berg und hat eine eigene Furchenrichtung.
  - **Acht Nutzungen** in `web/js/hires_fields.js` (neu): Getreide, Wiese, Acker, Gemüse, Blumen, Obst, Weide mit Schafen oder Kühen, Wein. Dazu Hecken, Zäune und Mauern, nur an einzelnen Seiten.
  - **Wasser:** `declutter.py` hält jetzt auch Dünen, Bäume, Felsen und Büsche vom Ufer fern.
  - **Dörfer:** fünf Grundrisse (Straße, Anger, Haufendorf, Zeile, Streuhöfe) mit 2 bis 9 Häusern. Pferde, Zäune und Palmen stehen nicht mehr an festen Plätzen.
  - **Dünen:** Riffeln, lange Kämme und Sicheldünen auf weichem Sandboden, der Wind dreht sich übers Land. Hügel zwischen Dünen sind sandfarben.
  - **Bäume:** sechs Wuchsformen bei Laubbäumen, dazu mehr Streuung bei Tannen und Schirmakazien.
  - **Weiteres:** fünf Arten von Elbenbauten, eigene Profile für Hügel, neue Lavarisse und Gruben in Mordor, Oasen mit unterschiedlicher Form.
- **Entfernt oder reduziert:** Seerosen-Tümpel in Mordor, die alten Feld- und Weinbergblöcke. Rund 400 Symbole, die ins Wasser ragten.
- **Geprüft:**
  - Datenprüfung: 351 Parzellen, kein Punkt davon im Wasser. Im Wasser stehen nur noch Eis, Schiffe, Brücken, eine Furt und Orte, die dorthin gehören.
  - Im Browser in Farbe: Dorwinion und Meer von Rhûn, Auenland, Rohan, Lindon, Lebennin, Harad, Wüste, Dschungel im Süden, Eismeer, Mordor, Düsterwald. In Papier: Meer von Rhûn. In Nacht: Auenland. Keine Fehler der Karte in der Konsole.
  - Rechenlast gegen v2.8.0 an fünf Ausschnitten: viermal gleich oder weniger Dreiecke, in der Wüste etwa ein Drittel mehr (842.000 statt 630.000).
  - `tools/pruefen.py --skip-bilder`: Der Leistungstest fiel einmal durch (Ausreißer 60,5 ms beim Schieben), als nebenher der Browser rechnete. Die Wiederholung bestand 4/4.
  - Nicht geprüft: iPad, Bildrate auf einem echten Bildschirm, Pygame-Bilder (Pygame-Code ist unverändert).
- **Offen:**
  - Die Übersicht in kleinen Zoomstufen nutzt weiter Bilder aus einem festen Vorrat, etwa bei Dünen in Harad. Dort wiederholen sich Formen.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Felder passen ins Gelände, keine gestempelten Elemente“

## v2.8.0 (2026-12-22) Eine Zeichnung statt aufgeklebter Symbole, Zoom bis 10×

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Zoom vorerst auf 10× begrenzen, weil weiter innen nichts Neues zu sehen ist. Mehr Nah-Detail als späteren Ausbauschritt für Neon festhalten. Die Kreise unter den Dörfern sollen weg, sie überlagern andere Elemente. Die ganze Karte soll einheitlich gezeichnet wirken und nicht wie ein Spiel.
- **Warum:** Dicke schwarze Konturen, kräftige Farben, grüne Bodenscheiben und harte Unterkanten ließen jedes Element wie einen Aufkleber wirken. Der Untergrund hatte dazu eine andere Sättigung als die Zeichnungen, und die Reichsfarben lagen auch ganz nah noch mit harten Rändern im Gelände.
- **Änderung:**
  - **Zoom:** endet bei 10×, passend zur Breite des Fensters (`web/js/proj.js`, `map_engine.js`).
  - **Keine Scheiben mehr:** Dörfer, Orte, Ruinen und Steinkreise stehen direkt auf dem Gelände, dazu ein paar lose Grasbüschel. Asche, Sand und Erde laufen ohne Rand aus (`tufts` und `soil` in `hires_kit.js`).
  - **Gemeinsame Farben:** Alle Töne rücken zum Papierton und verlieren Sättigung (`WASH` in `hires_art.js`). Die Bilder der Übersicht bekommen beim Export dieselbe Behandlung (`tools/web_export/export_relief_and_sprites.py`), der Untergrund im Stil Farbe ist gedämpft.
  - **Feder statt Umriss:** Konturen sind braun, rund 40 % dünner und drücken ungleich auf.
  - **Übergänge:** Berge, Hügel und Felswände lösen sich am Fuß ins Gelände auf. Schatten, Felder, Wege und Moorwasser haben weiche Ränder.
  - **Ein Shader für alles:** Die benannten Orte, der Schicksalsberg und die Leuchtfeuer-Gipfel laufen im Nahzoom jetzt mit Bergen und Dörfern durch dieselbe Ebene (`hires_layer.js`, `hires_worker.js`). „hires-landmarks“ enthält nur noch unsichtbare Klickflächen.
  - **Papierkorn:** `web/js/paper_grain.js` (neu) legt Körnung und wolkige Lasur über die ganze Karte.
  - **Reichsfarben:** ziehen sich nah dran auf einen weichen Saum an der Grenze zurück.
- **Entfernt oder reduziert:** Zoom von 10× bis 24×, Bodenscheiben, Teile der Hecken an Feldern. Reichsflächen sind im Nahzoom kaum noch zu sehen.
- **Behoben nebenbei:** Lava-Risse in Mordor waren teils als gelbe Keile gefüllt (`triangulate.js`).
- **Geprüft:**
  - Im Browser in Farbe: Gondor, Auenland, Rohan mit Helms Klamm, Bruchtal, Fangorn, Erebor und Düsterwald, Totensümpfe, Mordor, Belfalas, Übersicht und Weltansicht. In Papier: Gondor, Auenland, Übersicht. In Nacht: Gondor, Übersicht.
  - Obergrenze 10,0× am Knopf, Klick auf Minas Tirith öffnet die Karte zum Ort, keine Fehler der Karte in der Konsole.
  - `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Nicht geprüft: iPad, Bildrate auf einem echten Bildschirm, Pygame-Bilder (Pygame-Code ist unverändert).
- **Offen:**
  - Detail über 10× ist als Paket H für Neon beschrieben (liegt beim Nutzer, nicht im Repo).
  - Barad-dûr hat noch eine harte Unterkante, weil der Turm als eigene Ebene nach Saurons Fall verschwindet.
  - Kleine Enklaven um Bruchtal zeichnen sich nah dran als schwache braune Schleifen ab.
  - Die Kartendaten (Übersichtsbilder) haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Einheitlich gezeichnete Karte, Zoom bis 10×“

## v2.7.0 (2026-12-22) Karte auf Bilbos Schreibtisch, Orte nach Mod-Daten, aufgeräumte Nahansicht

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Ab etwa 5× lagen Zeichnungen störend übereinander. Der Einsame Berg und andere Orte passten nicht mehr zu Tolkien, alle Orte sollten geprüft werden. Beim Zoomen von 4× auf 5× ruckelte es. Die Karte sollte einen richtigen Rand bekommen und in 3D-Optik auf einem alten Tisch wie in Beutelsend liegen.
- **Warum:**
  - Große Berge waren um ihre Bildmitte gezeichnet statt auf ihrem Fuß. Der Erebor reichte so weit nach Süden, dass er Thal und den Rabenberg verdeckte.
  - Mehrere Orte lagen neben ihrer Baronie in den Mod-Daten, Thal zum Beispiel rund 25 Daten-Pixel (etwa 12 Meilen) zu weit südöstlich.
  - Ab 5× wechselte die Karte von Bildern zu Vektoren. Diese wurden erst nach dem Zoomen angefragt und kamen gemessen 0,5 bis 2 Sekunden später, während die Bilder schon weg waren. Dazu blockierte die Oberfläche bis zu 104 ms.
- **Änderung:**
  - **Orte:** Erebor, Caradhras und Gundabad stehen mit dem Fuß auf ihrem Ort. Erebor hat eine eigene Zeichnung mit Tor und Quelle des Eilend (`web/js/hires_art.js`). Neu nach den Mod-Daten gesetzt: Thal, Seestadt, Dol Amroth, Carn Dûm, Höhlen des Goblinkönigs, Gundabad, Minas Tirith, Amon Hen, Tharbad, Grimslade, Harlond, Rabenberg, sechs Furten und Brücken sowie die sieben Leuchtfeuer (`city_icons.py`, `atmosphaere.json`, `schlachten.json`, `weitere_wege.json`, `tools/karte_zeichnen.py`).
  - **Aufräumen:** `tools/web_export/declutter.py` (neu) läuft beim Export. Benannte Orte haben Vorrang, Dörfer rücken auf freie Plätze, Bäume und Felsen verschwinden von Berghängen, Straßen, Flüssen und Häusern. Aufrechtes wird nach seinem Fußpunkt gestapelt. Osgiliath, Thal, Seestadt, Rabenberg und Minas Tirith sind kleiner gezeichnet.
  - **Zoom:** Die Vektor-Kunst läuft über eine eigene WebGL-Ebene (`web/js/hires_layer.js`, `hires_worker.js`, `triangulate.js`) und wird schon während der Bewegung vorbereitet. Sie beginnt jetzt bei etwa 2× statt 5×, die Bilder darunter blenden erst danach aus.
  - **Tisch:** eigene 3D-Szene mit Kerze, aufgeschlagenem Buch, Tintenfass, Feder, Krug, Pfeife, Ring und mehr (`tools/tisch/szene.glsl`, `tools/tisch_zeichnen.py`), fertig gerendert in `web/assets/tisch` (2,9 MB). Darüber ein gedruckter Zierrahmen (`web/js/map_table.js`). „Welt“ zeigt das ganze Blatt, weiter draußen ist der ganze Tisch zu sehen.
- **Entfernt oder reduziert:** rund 8.900 von 46.000 Symbolen, vor allem Bäume, Felsen und Büsche an ungünstigen Stellen. 23 namenlose Siedlungen ohne freien Platz fielen weg.
- **Geprüft:**
  - Alle Orte aus `city_icons.py` gegen die Baronien und Wunder der Mod-Daten verglichen.
  - Web-Karte in Farbe: Erebor und Thal, Gondor, Belfalas, Nebelgebirge, Rohan, Auenland, Angmar. Gondor in Papier, Mordor in Nacht. Blatt und Tisch in allen drei Stilen. Leuchtfeuer am 9. März, Schalter „Kartensymbole“. Keine Fehler in der Browser-Konsole.
  - Zoomfahrten über den alten Wechsel: längste Blockade der Oberfläche 13 bis 24 ms, vorher 18 bis 104 ms.
  - Pygame: Kacheln aller drei Stile neu gezeichnet, `tools/pruefen.py --skip-bilder` 4/4 bestanden, ein Testbild (Leuchtfeuer) angesehen.
  - Nicht geprüft: iPad, Bildrate auf einem echten Bildschirm (das Testfenster drosselt sie).
- **Offen:**
  - Für Eilenach, Amon Dîn und Halifirien gibt es keinen eindeutigen Eintrag in den Mod-Daten, sie sind nach Reihenfolge und Gelände gesetzt.
  - Stadel und Bree sowie Haferbarton und Hobbingen berühren sich knapp, weil die Orte dort so nah beieinander liegen.
  - Der Tisch wird nah herangezoomt unscharf (gerechnet bis etwa 1×). In der Pygame-Version gibt es ihn nicht.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Karte auf dem Schreibtisch, Orte und Überlagerungen“

## v2.6.0 (2026-12-22) Gebirge ohne Sockelstriche, passende Größen, Barad-dûr nach Tolkien

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Bäume, Dörfer und Felder sollen in der Größe zusammenpassen. Vor manchen Gipfeln stand die waagrechte Grundlinie eines anderen Bergs, das soll wie ein Gebirge aussehen. Schicksalsberg und Barad-dûr standen zu nah beieinander und sollen nach Tolkien liegen.
- **Warum:**
  - Die Kontur lief auch unter dem Berg entlang. Außerdem wurden Berge nach ihrer Mitte gestapelt statt nach ihrem Fuß, dadurch schwebten kleine Gipfel samt Sockel vor großen.
  - Bäume waren vier- bis fünfmal so hoch wie Häuser.
  - Der Turm stand nach dem Kartenmaßstab 19 Meilen vom Schicksalsberg. Nachschlagewerke nennen meist rund 30 Meilen, einzelne 40 oder nur 10.
- **Änderung:**
  - `web/js/hires_art.js`: Kontur bei Bergen und Hügeln nur noch auf den Flanken, zum Fuß hin auslaufend. Der Fuß besteht aus Bergrippen und Kerben, dazu Runsen und unregelmäßige Wiesen. Berge werden nach ihrem Fuß gestapelt. Der Schicksalsberg ist schmaler, Barad-dûr steht mit dem Fuß auf seinem Ortspunkt.
  - `web/js/hires_worker.js`: Bäume auf 68 %, umgestürzte Stämme auf 30 %. Auf Dörfern und Feldern stehen keine Bäume mehr.
  - `web/js/hires_small.js`: Dörfer rund 35 %, Felder und Weinberge rund 30 % größer.
  - Barad-dûr liegt jetzt bei (4380, 1802): rund 36 Meilen östlich des Schicksalsbergs und 91 Meilen vom Schwarzen Tor, am Ende eines Ausläufers der Ered Lithui. Der Schicksalsberg bleibt, wo er war. Angepasst sind Turm, Schild, Auge, Schatten über Mordor, die Straßen dorthin und Gollums Weg (`city_icons.py`, `atmosphaere.json`, `atmosphaere.py`, `weitere_wege.json`, `roads.json`, `locations_eigene_karte.json`, Werkzeuge unter `tools/`). Gilt für Web-Karte und Pygame.
- **Geprüft:**
  - Web-Karte: Nebelgebirge, Auenland, Gondor, Rohan, Düsterwald und Mordor in Farbe, Mordor in Nacht, Weißes Gebirge in Papier. Keine Fehler in der Browser-Konsole.
  - Pygame: Kacheln aller drei Stile neu gezeichnet, `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Web-Karte: Auge an Tag 13, Ausbruch an Tag 185 und verschwundener Turm an Tag 188 sitzen an der neuen Stelle.
  - Pygame-Bilder von Mordor angesehen (`tests/bilder.py --mode eigene`), Turm, Auge und Ausbruch passen.
  - Nicht geprüft: iPad, Bildrate der Web-Karte.
- **Offen:**
  - Das Pygame-Testbild „34 Auge erloschen“ zeigt den 25. März statt eines Tages nach dem Fall. Ursache nicht untersucht.
  - Lichte Wälder wirken durch die kleineren Bäume lockerer.
  - Unter etwa 5× erscheinen weiter die alten Bilder mit den alten Größen und Bergsockeln.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht einen neuen Stand.
- **Commits:** siehe Commit „Gebirge, Größen und Lage von Barad-dûr“

## v2.5.0 (2026-12-22) Dörfer, Felder, Sümpfe und Brücken als Vektor-Zeichnungen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Nach den Hauptorten sollen auch Dörfer, Felder und das Auenland scharf gezeichnet werden.
- **Warum:** Neben den gezeichneten Orten fielen die kleinen Bilder als unscharf auf. Brücken und Mühlen im Auenland standen außerdem zufällig in der Landschaft, meist abseits vom Wasser.
- **Änderung:**
  - `web/js/hires_small.js` (neu): Zeichnungen für Dörfer in sechs Bauarten (Eriador, Auenland, Gondor, Rohan, Harad, Rhûn), Felder, Weinberge, Sümpfe, Totensümpfe, Dünen, Eisschollen, Oasen, Lavaspalten, Gruben, Orklager, Ruinen, Hügelgräber, Steinkreise, Elbentürme, Spinnweben, Brücken und Mühlen. Jedes Stück entsteht aus seiner Position, zwei Dörfer sehen daher nicht gleich aus.
  - 27 kleine benannte Orte (Dörfer im Auenland, Furten, Brandyweinbrücke, Cormallen, Harlond, Rabenberg) haben jetzt eine eigene Zeichnung und sind im Nahzoom anklickbar.
  - `tools/web_export/export_relief_and_sprites.py`: Brücken stehen nur noch dort, wo eine Straße einen Fluss kreuzt, und folgen der Richtung der Straße (41 in ganz Mittelerde). Mühlen stehen an Bächen im Auenland (6).
  - `web/js/hires_kit.js` (neu): der Baukasten aus `hires_places.js`, jetzt von beiden Modulen genutzt.
  - `web/js/map_styles.js`, `web/js/map_engine.js`, `web/js/hires_worker.js`: Einbindung.
- **Entfernt oder reduziert:** Die vier Bild-Ebenen `hires-ground`, `hires-ground-detail`, `hires-places` und `hires-places-detail`. Zufällig verteilte Brücken (23) und Mühlen (17) im Auenland. Die alten Steinkreise.
- **Geprüft:**
  - Jede Art im Farbe-Stil mehrfach angesehen, auf der Karte Stichproben: Auenland in allen drei Stilen, Rohan und Totensümpfe in Farbe und Nacht, Gondor, Umbar, Mordor und Wüste nur in Farbe. Keine Fehler in der Browser-Konsole.
  - Trefferabfrage an 14 benannten Orten im Auenland.
  - Beim Schieben gleich schnell wie v2.4.0 (meist rund 30 Bilder je Sekunde, gemessen in einem ausgeblendeten Browser-Fenster, daher nur als Vergleich brauchbar). Rechenzeit im Hintergrund 21 bis 168 ms je Ausschnitt.
  - Pygame: `tools/pruefen.py --skip-bilder` 4/4 bestanden.
  - Nicht geprüft: iPad, Eisschollen, Rhûn und Oasen aus der Nähe auf der Karte.
- **Offen:**
  - Unter etwa 5× erscheinen weiter die alten Bilder, dort liegen Brücken noch waagrecht über den Straßen.
  - Bäume sind im Verhältnis zu Dörfern und Feldern sehr groß und verdecken sie teilweise.
  - Meereskunst und Drachen sind weiter Bilder. Für die Web-Karte gibt es noch keine automatischen Tests.
  - Die Kartendaten haben sich geändert. Wer sie als Zip bekommt, braucht für die neuen Brücken einen neuen Stand.
- **Commits:** siehe Commit „Dörfer, Felder, Sümpfe und Brücken als Vektor-Zeichnungen“

## v2.4.0 (2026-12-22) Benannte Orte als Vektor-Zeichnungen

- **Gebaut von:** Claude Opus 5.6 (Claude Code)
- **Wunsch des Nutzers:** Nach Bergen und Wäldern sollen auch die Hauptorte im Nahzoom scharf und detailreich sein.
- **Warum:** Die Orte waren kleine Bilder, die im Nahzoom verschwammen und neben den scharfen Bergen auffielen.
- **Änderung:**
  - `web/js/hires_places.js` (neu): Baukasten für Türme, Mauern, Häuser, Ruinen, Brücken und Wasser, darauf aufbauend Zeichnungen für 52 benannte Orte. Eigene Entwürfe haben zum Beispiel Minas Tirith mit sieben Ringen, Bruchtal, Hobbingen, Isengart, Edoras, Helms Klamm, Caras Galadhon, die Tore von Moria und die Totensümpfe. Kleine Orte (Städte in Gondor, Häfen in Lindon, Festungen in Mordor) teilen sich eine Vorlage mit Abwandlungen.
  - `web/js/hires_worker.js`, `web/js/hires_layer.js`: Die Orte werden einmal beim Start im Hintergrund berechnet.
  - `web/js/map_styles.js`, `web/js/map_engine.js`: neue Ebene `hires-landmarks`, blendet zwischen Kartenzoom 6,1 und 6,5 ein (etwa 2× bis 3×) und ist anklickbar.
  - `web/js/overlay_fx.js`: Ortsnamen stehen im Nahzoom über oder unter der Zeichnung statt darauf. Die Moria-Tore werden nur noch einmal beschriftet.
  - `web/js/hires_art.js`: 21 Farbtöne je Stil für Bauwerke.
- **Entfernt oder reduziert:** Die 17 Nahansichts-Bilder und die Ebene `sym-closeup-landmarks` werden in der Web-Karte nicht mehr verwendet. Das Höhlen-Symbol bei Henneth Annûn entfällt, dort steht jetzt die Zeichnung.
- **Geprüft:**
  - Alle 52 Zeichnungen einzeln im Farbe-Stil angesehen, auf der Karte Stichproben in allen drei Stilen zwischen etwa 2× und 45×.
  - Klick auf Edoras, Trefferabfrage an sieben weiteren Orten, Ebenen-Schalter „Kartensymbole“, keine Fehler in der Browser-Konsole.
  - Pygame: `tools/pruefen.py --skip-bilder` 4/4 bestanden. Der Bildvergleich lief nicht, weil Pygame nicht berührt wurde.
  - Nicht geprüft: Bildrate, iPad und die Mondschrift-Effekte über den neuen Zeichnungen.
- **Offen:**
  - Dörfer, kleine Ruinen, Felder, Sümpfe und Orklager sind weiter unscharfe Bilder. Brücken und Mühlen im Auenland liegen meist nicht am Fluss.
  - Gezeichnetes Wasser (etwa bei Osgiliath oder den Argonath) schließt nicht überall sauber an den echten Fluss an.
  - Die Moria-Hallen sind im Nahzoom von den Bergen verdeckt und nur bei ausgeschalteten Kartensymbolen ganz zu sehen.
- **Commits:** siehe Commit „Benannte Orte als Vektor-Zeichnungen“

## v2.3.0 (2026-12-22) Vektor-Kunst im Nahzoom

- **Gebaut von:** Claude Opus 5.6 (Claude Code), auf Grundlage eines Entwurfs von Claude Sonnet (Antigravity). Die Zeichenroutinen in `hires_art.js` stammen größtenteils von Sonnet.
- **Wunsch des Nutzers:** Die Karte soll im hohen Zoom scharf sein und mehr Tiefe und Details zeigen, Berge und Bäume sollen nicht kopiert wirken, und Schicksalsberg und Leuchtfeuer sollen zu ihren Effekten passen.
- **Warum:** Berge, Wälder und Hügel waren kleine Bilder, die im Nahzoom stark vergrößert wurden.
- **Änderung:**
  - `web/js/hires_art.js`: zeichnet jeden Berg, Baum, Hügel, Busch und Felsen einzeln als Vektor. Die Form ergibt sich aus der Position, bleibt also bei jedem Laden gleich.
  - `web/js/hires_worker.js` und `web/js/hires_layer.js`: berechnen nur den sichtbaren Ausschnitt mit Rand, in einem Hintergrund-Prozess.
  - `web/js/map_styles.js`: Vektoren blenden ab Kartenzoom 7,0 ein (etwa 4×) und lösen die Bilder bei 7,3 ab. Schicksalsberg und Barad-dûr sind auf jeder Stufe Vektoren, die Leuchtfeuer-Gipfel ab 5,6 (im Nacht-Stil ab 7,0).
  - `web/js/map_engine.js`: Kantenglättung eingeschaltet. `web/js/overlay_fx.js`: Das Auge nutzt die Kronenhöhe des neuen Turms.
  - In Mordor haben Hügel, Büsche, Gras und Felsen Asche- statt Grüntöne.
  - `tools/web_export/export_relief_and_sprites.py`: nördlich von Daten-Zeile 2000 Laubbäume statt Palmen (118 Stück, vor allem um Fangorn).
  - `web/css/hud.css`: Im Nacht-Stil fehlten Farbwerte, die Zoom-Anzeige war dadurch unlesbar.
- **Entfernt oder reduziert:** Bei 14 Orten verschwindet das Übersichts-Symbol, sobald das Nahbild erscheint (vorher doppelt). Das Nahbild des Kraters entfällt. Gras, Felsen und Baumstämme der Stufe 4 gibt es nur noch als Vektor, die Stämme liegen nun unter den Baumkronen.
- **Geprüft:**
  - Im Browser alle drei Stile, Stichproben zwischen 1× und 35×: Fangorn, Mordor, Minas Tirith, Bruchtal, Auenland, Lórien, Weißes Gebirge.
  - Klick auf Barad-dûr und Minas Tirith, Verschwinden von Barad-dûr nach dem Fall, Ebenen-Schalter „Symbole“, Stilwechsel.
  - Rechenzeit im Hintergrund 3 bis 109 ms je Ausschnitt.
  - Pygame: `rauchtest.py`, `daten.py`, `befunde.py`, `bilder.py` und `leistung.py` bestanden.
  - Nicht geprüft: Bildrate und iPad.
- **Offen:**
  - Dörfer, Ruinen, Felder, Sümpfe, Orklager und die übrigen Wahrzeichen sind weiter Bilder und im Nahzoom unscharf.
  - Brücken und Wassermühlen im Auenland liegen meist nicht am Fluss.
  - Im Nacht-Stil wechseln die Berge beim Übergang von hellen Bildern zu dunklen Vektoren.
  - Reichsfarben sind im Nahzoom noch zu kräftig. Für die Web-Karte gibt es noch keine automatischen Tests.
- **Commits:** siehe Commit „Vektor-Kunst im Nahzoom“

## v2.2.1 (2026-12-21) Hauptorte in Mordor zurück, Kartendaten ohne Browser-Cache

- **Gebaut von:** Claude Opus (Claude Code)
- **Wunsch des Nutzers:** Den akuten Fehler aus dem Review beheben und eine Versionierung mit Changelog anlegen, damit sichtbar ist, welches Modell was gemacht hat.
- **Warum:**
  1. In Antigravity hatte Claude Sonnet nach dem Limit von Neon weitergearbeitet und ist selbst ans Limit gestoßen. Sein Zwischenstand hatte Schicksalsberg und Barad-dûr aus dem Export entfernt (das Ausblenden war auch für die Leuchtfeuer-Gipfel vorgesehen) und die 17 Nahansichts-Wahrzeichen in einen eigenen Atlas verschoben. Die Vektor-Kunst, die das ersetzen sollte (`web/js/hires_art.js`), war aber nirgends eingebunden. In der Karte fehlten die Orte, Auge und Ausbruch glühten im Leeren.
  2. Der Webserver erlaubte dem Browser, Kartendaten einen Tag lang zwischenzuspeichern. Nach einem neuen Export sah man deshalb oft den alten Stand.
- **Änderung:**
  - `tools/web_export/export_relief_and_sprites.py` auf den Stand von `98f3b05` zurückgesetzt und den Export neu laufen lassen.
  - `web/server.py`: GeoJSON, Sprites und Relief-Kacheln werden mit `no-cache` ausgeliefert. Der Browser fragt per ETag nach und bekommt 304, wenn sich nichts geändert hat.
  - `CHANGELOG.md` und `AGENTS.md` angelegt, `CLAUDE.md` und `GEMINI.md` verweisen darauf. README verlinkt den Changelog.
- **Entfernt oder reduziert:** Sonnets unfertiger Entwurf (Export-Patch und `hires_art.js`) ist nicht im Repo. Er ist außerhalb gesichert unter `<Projektordner>/A-261221-Entwurf Sonnet Vektor-Kunst/` und dient als Ausgangspunkt für Paket G.4.
- **Geprüft:**
  - Im Browser bei 3,8× über Mordor sind Schicksalsberg und Barad-dûr wieder zu sehen.
  - Mit einem Test-Server liefert `/data` `no-cache` mit ETag und beim zweiten Abruf 304, Relief-Kacheln und Sprites liefern `no-cache`.
  - `tools/pruefen.py` lief nicht, weil Pygame nicht berührt wurde.
- **Offen:** Die Glut des Schicksalsbergs schwebt über dem Krater statt darin (Paket G.5). Berichtigt am 22.12.: Hier stand zuerst, das Auge sitze neben Barad-dûr. Das stimmt nicht, das Auge sitzt richtig. Der laufende Server muss neu gestartet werden, damit die neuen Cache-Regeln gelten.
- **Commits:** siehe Commit „Fix Mordor-Wahrzeichen, Kartendaten ohne Browser-Cache, Changelog“

## v2.2.0 (2026-12-21) Web-Karte v3: Nahansichten, Charakter-Embleme, kanonische Wege

- **Gebaut von:** Gemini Neon als Orchestrator mit Helium-Workern (Antigravity)
- **Wunsch des Nutzers:**
  - Beim Zoomen soll ein Wald dicht bleiben und der Schicksalsberg nicht schrumpfen.
  - Für jede Zoomstufe eigene, individuelle Elemente statt Kopien.
  - Wege detaillierter, und Routen nach Tolkien auf den Wegen.
  - Zoomstufe im HUD anzeigen.
  - Ein Modus, in dem nur die Karte zu sehen ist.
  - HUD dunkler und rustikaler beige, ohne Rot.
  - Charakter-Icons, die man erkennt.
- **Änderung:**
  - Symbole wachsen mit der Karte mit (`exponential 2`).
  - 18 Nahansichts-Wahrzeichen und 8 Natur-Detailsymbole.
  - 18 Charakter-Embleme.
  - 10 zusätzliche Wege, 28 Routenabschnitte auf Straßen ausgerichtet.
  - Rustikales HUD mit Zoom-Anzeige und „Nur Karte“ (Taste `H`).
- **Geprüft:** Nicht im Browser geprüft, weil das Kontingent erschöpft war. Pygame-Leistungstest A.3 knapp über dem Grenzwert, während der Webserver parallel lief.
- **Offen:** Laut Claude-Review (21.12.):
  - Mitwachsen macht die Symbole im Nahzoom riesig und unscharf.
  - Relief-Kacheln gehen nur bis Zoomstufe 6.
  - Die Symbole wiederholen sich stark.
  - Die Reichsflächen decken zu stark.

  Dafür gibt es den Auftrag Paket G.
- **Commits:** `98f3b05`

## v2.1.0 (2026-12-21) Dichte Landschaft und runde Linien

- **Gebaut von:** Gemini Neon mit Helium-Workern (Antigravity)
- **Wunsch des Nutzers:** Die erste Web-Karte war ein Rückschritt. Es fehlten Gebirge, Wälder und Details, und Flüsse, Routen und Grenzen waren kantig. Die Karte soll umhauen.
- **Änderung:**
  - Volle Symboldichte (rund 44.800 Symbole).
  - Geglättete Küsten, Flüsse und Grenzen.
  - Nur noch Außengrenzen des Ringkriegs.
  - Runde Routen (Catmull-Rom zentripetal).
  - Wärmeres Relief.
- **Entfernt oder reduziert:** Harte Provinz-Umrisse.
- **Geprüft:** Browser-Screenshots aller Stile, Pygame-Prüfstand bestanden.
- **Commits:** `c3ed829`

## v2.0.0 (2026-12-21) Neues Fundament: High-Res Vektorkarte im Browser

- **Gebaut von:** Gemini Neon als Orchestrator, Helium als Executor, Neon als Reviewer (Antigravity). Den Bauplan hat Neon mit dem Nutzer erstellt.
- **Wunsch des Nutzers:** Eine Karte ohne Unschärfe im Maximalzoom, die auch auf dem iPad läuft.
- **Änderung:**
  - Neues Verzeichnis `web/`: MapLibre GL JS lokal, HUD, Zeitleiste, Routen, Kamera folgt, Atmosphäre.
  - `tools/web_export/` erzeugt Vektoren, Relief, Sprites und Weltdaten nach `.mapcache/`.
  - `web/server.py` mit `--lan` für das iPad.
- **Geprüft:** Pygame bleibt unverändert lauffähig.
- **Commits:** `d7cd69f`

## v1.1.1 (2026-12-13) README: Mod genannt, private Weitergabe der Karte

- **Gebaut von:** Claude Opus (Claude Code)
- **Wunsch des Nutzers:** Dem Freund fehlte die Karte. Klären, warum sie nicht im Repo liegt, und es im README festhalten.
- **Änderung:**
  - Der Mod „LotR: Realms in Exile“ ist mit Link genannt.
  - Neuer Abschnitt, wie man einen weitergegebenen `.mapcache` nutzt.
- **Commits:** `5d3075a` (PR k7gkc/LotRSimulation#4)

## v1.1.0 (2026-12-12 bis 2026-12-13) Detail mit Bedeutung, Schrift, Kamera folgt, AI Notes

- **Gebaut von:** Gemini Neon (Antigravity). Auftrag und Review: Claude Opus. AI Notes: Claude Opus. Analyse: Grok 4.7 (Grok Build).
- **Wunsch des Nutzers:**
  - Mehr Detailtiefe wie im Auenland, nach dem Vorbild der Karte von Josh Puckett.
  - Eine Follow-Along-Funktion.
- **Änderung:** Umgesetzt wurden Paket F.0 bis F.4:
  - Prüfstand;
  - Besiedlung, Kulturland und Fundstücke;
  - Schrifthierarchie;
  - Kanon-Feinschliff;
  - Sturmregen über Helms Klamm;
  - „Kamera folgt“ (Taste `V`).

  Der Ordner `ai-notes/` enthält Neons Notizen und Grok's Analyse.
- **Offen:** Das volle Mitschauen und Mitlesen (F.5) fehlt. In `fundstuecke.json` steht der Drei-Viertel-Stein mit vier statt drei Vierteln.
- **Commits:** `337507a` bis `61d92cf`, `ecfd5d2` (PR k7gkc/LotRSimulation#3)

## v1.0.0 (2026-11-27 bis 2026-11-29) Eigene Mittelerde-Karte aus CK3-Geografie

- **Gebaut von:** Gemini Neon (Antigravity). Plan, Auftrag und Reviews: Claude Opus (Claude Code).
- **Wunsch des Nutzers:** Eine hochauflösende Karte wie im CK3-Mod „Realms in Exile“, um während der Filme die Gegenden im Detail zu erkunden. Die Karte wird selbst gezeichnet, die Geografie stammt aus den Mod-Daten.
- **Änderung:**
  - Schritte 1 bis 7: Import, Kartenzeichner, Kachel-Pyramide, Kalibrierung, Gebiete, Grenzen im Dritten Zeitalter, DE/EN.
  - Review-Fixes F1 bis F10.
  - Pakete A (Prüfstand), B (Kartengestaltung), C (Atmosphäre) und D (Heereszüge und Schlachten).
- **Geprüft:** `tools/pruefen.py` mit 5 von 5 Prüfungen bestanden.
- **Commits:** `7bc5b72` bis `1a9e6eb` (PR k7gkc/LotRSimulation#2)

## v0.2.0 (2026-11-05) Scharfer Zoom und Routen nach Tolkien

- **Gebaut von:** Claude Opus (Claude Code)
- **Wunsch des Nutzers:** Die Karte soll beim Zoomen scharf bleiben, und Orte und Routen sollen stimmen.
- **Änderung:**
  - SVG statt hochskaliertem PNG.
  - Orte neu vermessen.
  - Routen nach Tolkiens Zeittafel, Merry und Pippin getrennt.
  - Gruppen-Siegel und Handschuh-Mauszeiger.
- **Commits:** `c4e9c5e` bis `974bbdb` (PR k7gkc/LotRSimulation#1)

## v0.1.0 (2026-10-18) Ursprung

- **Gebaut von:** k7gkc
- **Änderung:** Pygame-HUD mit Wikimedia-Karte, Film-Zeitleiste und Routen der Gefährten.
- **Commits:** `140e1a0`
