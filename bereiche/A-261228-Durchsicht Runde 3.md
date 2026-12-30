# Durchsicht Runde 3: Fehler beheben

Durchgesehen von Claude Opus 5.6 (Claude Code) am 28.12.2026, Stand v3.18.2. Die Karte wurde Kachel für Kachel von Norden angesehen, dazu Stichproben gedreht und in Papier und Nacht. Koordinaten sind Daten-Pixel und auf etwa 10 Pixel genau.

## Auftrag für alle

1. **Zuerst nachsehen, dann ändern.** Die Funde unten sind Beobachtungen, keine gesicherten Ursachen. Trifft einer nicht zu, das im Bericht sagen und nichts ändern.
2. **Eigenes Gebiet ganz durchsehen:** bei 3-, 8- und 16-fach, je mit Blick nach Norden, Osten, Süden und Westen, dazu eine Runde in Papier und Nacht. Fehler gleicher Art mitbeheben.
3. **Nur Fehler beheben, nichts Neues erfinden.** Keine neuen Entdeckungen, keine neuen Orte. Lieber etwas weglassen als etwas dazustellen.

Woran man Fehler erkennt:

- schwebt, ist abgeschnitten, liegt halb im Wasser, steht auf einem Gipfel oder im Fluss
- wirkt aufgedruckt oder kippt beim Drehen: Liegendes (Gruben, Teiche, Lager) steht plötzlich hochkant
- zu groß, zu bunt oder comichaft neben den Nachbarn, siehe Stilleitfaden
- dieselbe Zeichnung mehrmals nebeneinander
- Fels wechselt an einer geraden Kante die Farbe, Berge wirken wie gerade abgeschnittene Klötze, Streifen oder Vorhänge

### Seit eurer letzten Runde neu

- Die Karte lässt sich drehen. Zeichnungen stehen zum Betrachter, Bauwerke zeigen ihre anderen Seiten, die Berge sind starr. Siehe `web/js/gebirge/README.md` und den Kopf von `web/js/hires_space.js`. In der README ist der Absatz über die Nische vor Orten veraltet, seit v3.18.1 senkt sich nichts mehr.
- Runde Hügel der Ebene sind wieder gezeichnet (v3.18.2).
- Prüfbogen mit allen Seiten: `/js/ansichten.html?zelle=250&name=<englischer Ortsname>`, Funde: `/js/ansichten.html?was=funde&zelle=100&quer=3&ab=0&n=45`.

### Grenzen

- Nur der eigene Ordner: `web/js/areas/<bereich>/` oder `web/js/gebirge/<gebirge>/`. Alles andere ist gemeinsam. Liegt die Ursache dort, mit Datei und Zeile melden statt ändern.
- Lage von Orten, Filmzeiten, Heere und Wege nicht ändern.
- Kein Eintrag im `CHANGELOG.md`, den schreibt der Zusammenführer. Keine Zitate, keine Mod-Dateien, nichts pushen, nichts mergen.
- Gebirge: `export_gebirge.py` rechnet je Aufruf etwa eine Minute, es läuft immer nur einer auf dem Rechner. Erst mehrere Änderungen sammeln, dann rechnen.

### Fertig heißt

- Jeder Fund ist behoben oder begründet abgelehnt, vorher und nachher angesehen.
- Schaukasten des Gebiets ohne Fehler, Browser-Konsole ohne neue Fehler, `tests/karte_fest.py` besteht.
- Auf dem eigenen Branch committet. Bericht: was behoben, was abgelehnt, was gemeinsam ist, was nicht geprüft wurde.

## Funde

### Eriador (`areas/eriador`)

- **2602, 1072, Blick nach Osten:** Das weiße Schiff liegt auf der Uferlinie statt im Wasser und sieht bei 8-fach aus wie eine Tasse.
- **Hügelgräberhöhen um 3155, 1070:** Die großen Hügel sind wieder gezeichnet. Prüfen, ob Grabtüren, Steine und Büsche noch passen. Büsche ragen hinter Hügelkuppen hervor (etwa 3150, 1052 und 3178, 1066).
- **Trollhöhle bei 3526, 1010:** Der hohe grüne Fels im Rücken passt nicht zu den flachen Hügeln daneben.
- **Blasse Felsbrocken** (3435, 970 und 3535, 990): fast weiß, nachts leuchten sie.

### Rhovanion (`areas/rhovanion`)

- **4474, 708:** Der Drache ist grellrot und so groß wie die Berge daneben. Kleiner, gedeckter Ton, liegend im Gelände statt daraufgesetzt. Die weißen Stücke am Rand (Knochen?) lesen sich wie Zaunreste.
- **Um 4440 bis 4570, 625 bis 770:** blaue und orange Felsen, glatt wie Spielsteine oder Zelte. Farbe an den Boden angleichen.
- **Thranduils Hallen und Thal, Blick nach Südosten:** Lage des Namens und Fuß der Bauwerke prüfen.

### Rohan und Gondor (`areas/gondor`)

- **Dol Amroth, Blick nach Westen (3608, 2048):** Der Burgfelsen wirkt wie eine flache Platte, und das Schwanenschiff liest sich bei 8-fach als Teetasse.
- **Rohan um 3860, 1590:** Neue gezeichnete Hügel. Pferde, Steine und Höfe prüfen, die jetzt davor oder darin stehen.
- **Pinnath Gelin um 3420, 1920:** ebenso.

### Mordor, Rhûn und Harad (`areas/mordor`)

- **Gorgoroth um 4420, 1900, Blick nach Osten:** Gruben und Krater stehen hochkant wie Türen. Etwas Liegendes muss aus jeder Richtung liegen.
- **Gorgoroth und Lithlad:** Gruben, Krater und Lager sind gleichmäßig verstreut und sehen gleich aus. Weniger, in Gruppen, unterschiedlich groß.
- **Zwei gleiche Ringlager** untereinander bei etwa 4215 bis 4230, 1770 bis 1790.
- **4900 bis 4910, 1950 bis 1990:** Gruben im grünen Land östlich von Mordor.
- **Dörfer in Rhûn und um Umbar:** mehrmals dieselbe Zeichnung dicht beieinander.

### Blaue Berge (`gebirge/blaue_berge`)

- **2661, 1009; 2647, 1044; 2603, 1060, Blick nach Osten:** blassblaue, glatte Platten am Rand des Gebirges, als hätte jemand Steine daraufgeklebt. Vermutlich Fels hinter Toren oder Wasserfällen, von der Seite gesehen.

### Weißes Gebirge (`gebirge/weisse_berge`)

- **Westarm 3280 bis 3490, um 1720:** drei bis vier gleich hohe Klötze nebeneinander mit senkrechten Lücken. Soll ein auslaufender Kamm mit ungleichen Gipfeln sein.
- **Dwimorberg bei Dunharg, um 3790, 1750:** sehr dunkler Block mit harter Farbkante zum hellen Fels daneben. Dunkel darf er bleiben, der Übergang soll weicher werden.

### Nebelgebirge (`gebirge/nebelgebirge`)

- **Moria-Westtor (um 3600, 1330), Blick nach Westen:** Der See oder Wasserfall wirkt wie ein blauer Fleck am Hang, das Tor ist nicht zu erkennen.
- **Hochpass, um 3750, 1070:** Wasserfall und Pass von allen vier Seiten prüfen.

### Angmar, Gundabad, Graue Berge (`gebirge/norden`)

- **3445, 646 und 3413, 666:** Zwei Kessel westlich von Carn Dûm haben weißen Boden und sehen aus wie Löcher in einem Ring. Boden im Ton des Felses oder nur leicht verschneit, Rand unregelmäßig und nach einer Seite offen.
- **3365, 615:** einzelner brauner Felsklumpen im Schneewald ohne Anschluss.

### Gebirge Mordors (`gebirge/mordor`)

- **Südrand bei etwa 4650, 2190:** Westlich des Flusses dunkelgrauer, östlich sandfarbener Fels, Wechsel an einer Kante.
- **Ered Lithui, Blick nach Osten und Süden:** lange gleichmäßige Streifen, wirkt wie ein Vorhang. Einzelne Gipfel und Schluchten sollen auch von dort erkennbar sein.

### Eisenberge (`gebirge/eisenberge`)

- Keine groben Funde. Bitte Punkt 2 des Auftrags, besonders die Bäche am Kamm um 4640, 880 und die kleinen Felsen davor von Süden.

### Übrige Gebirge (`gebirge/rand`)

- **Emyn Muil um 4090, 1600, Blick nach Osten:** spitze, schmale Dreiecke wie Tannen. Gemeint sind Klippenzüge.
- **Berge des Düsterwalds um 4240, 1060:** glatte Kegel mit senkrechten Streifen, alle gleich.
- **Orocarni und Süden bei 1- bis 2-fach:** Der Schnee liegt als Netz auf den Kämmen statt als Kappe.
