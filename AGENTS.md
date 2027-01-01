# Tapsi: Regeln für Agenten

Mini-Spiele für Kinder ab 3 Jahren im Browser, gemacht für iPads und Smartphones im Heimnetz. Webseite und API kommen
aus einem kleinen Node-Server, Spielstände liegen in Postgres. Antworten, Doku und Kommentare auf Deutsch.

## Arbeitsweise

- **Beim Implementieren immer den Skill `ponytail` verwenden**: kleinste vollständige Änderung, keine
  Vorratsfunktionen, keine neue Abhängigkeit für ein paar Zeilen.
- Neue dauerhafte Entscheidungen und Vorgaben hier eintragen.
- Fragen an den Nutzer immer interaktiv stellen (Auswahldialog), nie nur als Text am Ende einer Antwort.
- README schlank halten: Logo, Kurzbeschreibung, Schnellstart und Links. Alles Weitere gehört nach `docs/`.
- Geplante Spiele stehen in `docs/spiele.md`. Nach dem Bau eines Spiels dort aktualisieren.
- Zwischenstände früh und direkt auf `main` pushen, ohne PR. Jeder Push mit `feat:` oder `fix:`
  veröffentlicht eine Version, Unfertiges deshalb als `chore:` committen.

## Vorgaben für jedes Spiel

- Auswählbar im Startmenü, mit mehreren Leveln oder Varianten.
- Zwei Schwierigkeiten, Normal und Schwierig, keine Altersstufen (Wunsch des Nutzers). Normal muss schon mit 3 Jahren
  gehen, die erste Stufe besonders leicht. Schwierig ist für Kinder ab etwa 6. `start()` bekommt Schwierigkeit und Stufe,
  die Auswahl zeigt die App.
- Schön, kindgerecht und im Stil **Papiertheater** (Wunsch des Nutzers): ausgeschnittenes Papier in kräftigen Farben ohne
  Verlauf und Glanz. Tiefe kommt aus Pappkante und hartem Schatten nach unten rechts.
- Zeichnungen über `shade()` (`src/art/shade.ts`), das macht aus jeder Farbfläche Papier. Bei großer viewBox den Maßstab
  mitgeben. Flächen der Oberfläche über die Platten aus `src/art/paper.ts`: `--card-…` mit hellem Rand für Antippbares,
  `--flat-…` ohne Rand für Ablagen und Karten, `--disc-…` für runde Knöpfe. Neue Platten in die Liste in `style.css` eintragen.
- Der Bühnenrand (`frame`) bleibt stehen, wenn die Kamera fährt.
- Coole Effekte: Erfolge mit `sparkle()` (`src/effects.ts`) feiern, Bewegung statt harter Wechsel, nichts blinkt
  schnell. `prefers-reduced-motion` schaltet alles ab.
- Lebendiger heißt Bewegung mit Ursache und Gewicht, nicht mehr Teilchen: Dinge holen aus, geben nach und federn aus
  (`bounce()`, `land()`, `press()` in `src/effects.ts`), Figuren freuen sich mit (`cheer()`). Abläufe werden dadurch nicht länger.
- Verdecktes lockt nie von selbst, das sähe aus wie ein Hinweis.
- Kein Text auf Kinderbildschirmen, kein „Falsch“, weder als Ton noch als Bild, und kein Zeitdruck.
- Für Touch gebaut: `onTap` statt `click`, Tippflächen mindestens 104 px (2 cm auf dem 10-Zoll-iPad),
  20 px Abstand zum Rand, mehrere Finger dürfen nicht stören: Beim Malen und Kneten gilt der neueste.
- Kinder tippen doppelt. Was unter dem Finger neu auftaucht, erst mit `settle()` (`src/tap.ts`) zur Ruhe kommen lassen.
  Bildschirmwechsel und Feier machen das schon.
- Auch auf dem Smartphone spielbar, hoch und quer. Dort mindestens 44 px und 8 px zum Rand, Größen aus dem
  verfügbaren Platz berechnen.
- Das Wichtigste steht groß im Bild. Reicht der Platz nicht, fährt die Kamera weiter, statt alles zu verkleinern
  (Vorbild: Tapsis Grillfest, `moveScene()` in `src/effects.ts` bewegt den Hintergrund mit).
- Hinweise ohne Worte: Wer eine Weile nichts tut, dem zeigt eine tippende Hand (`hand` in `src/art/icons.ts`) den
  nächsten Schritt.
- Ziehen nur zusätzlich zum Tippen: `onTapOrDrag` (`src/tap.ts`). Im Puzzle ist Ziehen die Hauptsache (Wunsch des Nutzers), Antippen von Teil und Platz geht
  trotzdem.
- Tiere sind lebendig: Gäste über `guestHead()`, `wakeGuests()`, `feed()` und `react()` (`src/games/common.ts`) schauen,
  kauen und reagieren, auch übertrieben. Mögen sie etwas nicht, verziehen sie lustig das Gesicht und essen trotzdem auf.
- Auch im Ruhezustand bewegt sich etwas: Tiere atmen, neigen den Kopf und zucken mit `.ear` oder `.flap`
  (`src/art/animals.ts`, Bewegung in `common.css`). Endlose Bewegungen klein und ruhig halten. Jede Runde endet mit einer
  zufälligen Feier aus `PARTIES` (`src/main.ts`). Dort tanzt mit, wer mitgespielt hat: `onDone()` bekommt die Tiere.
- Tapsi spielt mit: `buddy()` (`src/games/common.ts`) macht ihn zum Zuschauer oder Helfer, auf Wunsch mit Kochmütze (`chefHat`).
- In der Kulisse gibt es etwas zu entdecken: `toy()` (`src/art/scene.ts`) macht Teile antippbar. Nie nötig für das Spiel.
  Bringt ein Spiel eine eigene Kulisse mit (Vorbild: Tapsis Bimmelbahn), blendet es die Wiese so lange mit `display: none` aus.
  `visibility` ließe ihre Animationen weiterlaufen.
- Beliebte Kinder-Apps sind Vorbild für Ideen, siehe [docs/vorbilder.md](docs/vorbilder.md). Figuren, Grafiken, Töne und
  Namen daraus nie übernehmen.
- Fertige Gerichte sehen aus wie echtes Essen aus Papier: Zutaten liegen geschnitten darauf (`src/art/cuts.ts`), Gebratenes ist brauner.
- Feuer macht nur Tapsi, nie das Kind. Holz nachlegen im Backofen der Backstube ist erlaubt (Wunsch des Nutzers), dort brennt es schon.
- Werkzeug darf das Kind in der Werkstatt alles selbst benutzen, auch Säge und Schweißgerät (Wunsch des Nutzers).
- Unterschiede nie nur über die Farbe zeigen.
- Keine fremden Server, kein Tracking, keine Werbung. Grafiken und Töne selbst erzeugen. Ausnahme sind Aufnahmen
  mit CC0, Quelle in `docs/` festhalten.
- Alte iPads zählen: Build-Ziel ist Safari 14. Kein `aspect-ratio`, `inset`, `dvh` oder Container Queries.

## Aufbau

- `src/main.ts`: Startmenü, Stufenwahl, Feier, Elternbereich
- `src/games/types.ts`: Schnittstelle `Game`; `src/games/index.ts`: Liste aller Spiele
- `src/games/<name>/`: ein Spiel, reine Logik getrennt in `logic.ts` mit Test
- `src/games/common.ts`: was mehrere Spiele brauchen (Hinweis-Hand `hints()`, Gäste mit Mimik, `nudge()`, `ghost()`, Fertig mit Nachfrage `askTwice()`)
- `server/`: Node ohne Framework und ohne Build-Schritt. `GET`/`POST /api/stars`, Tabelle `stars` in Postgres.
  `rounds` merkt sich die Kennung jeder Runde, damit eine wiederholte Anfrage nicht doppelt zählt
- `src/progress.ts`: Sterne je Spiel, Schwierigkeit und Stufe, die App vergibt sie automatisch. Auf dem
  Server heißt das Feld noch `age` (Normal 4, Schwierig 6), damit alte Sterne weiter zählen. Nicht übertragene Sterne
  warten im `localStorage`. Fällt Postgres aus, muss weitergespielt werden können.
- `src/stickers.ts`: Sticker des Kindes. `/api/stickers`, Tabelle `stickers`, ohne Verbindung wie bei den Sternen. Gespeichert
  wird der Bildname (`grill-2`: Spiel und Rezept), deshalb Motive nie umbenennen. `page`, `x`, `y` und `turn` stammen vom früheren
  freien Aufkleben und werden nicht mehr gelesen.
- `src/collection.ts`: 208 Sticker mit Seltenheit, Chancen und Preisen, reine Logik. `src/pack.ts`: Stickertüte, `src/book.ts`:
  Album mit festen Plätzen zum Wischen, Fehlendes grau, Tippen zeigt groß, Neues klebt das Kind per Tipp fest (Wunsch des Nutzers), `src/album.ts`: zeichnet Sticker, `src/art/stickers.ts`: Motive nur für Sticker. Kacheln neuer Spiele dort eintragen, sonst bleiben ihre Bilder außen vor. Eine Tüte mit drei zufälligen Stickern je Runde, in jedem Spiel
  gleich (Wunsch des Nutzers, löst „nichts Seltenes, keine Überraschungstüten“ ab). Dafür gilt: nie Geld, Zeitdruck, tägliche
  Belohnung oder Ablauf. Doppelte werden zu Zauberstaub, der Fehlendes freischaltet.
- Zauberstaub hat kein eigenes Konto: Die Spalte `dust` am Sticker ist über 0, was er gebracht hat (dann ist er weg), und unter 0,
  was er gekostet hat. Der Stand ist die Summe. Einmal gesetzt, ändert der Server ihn nicht mehr.
- Seltenes trägt Glanzfolie (`.foil` in `album.css`), die einzige Ausnahme von „ohne Verlauf und Glanz“. Dauerhaft bewegt sie
  sich nur beim Auspacken und in der Großansicht, sonst folgt sie dem Finger. Die Seltenheit steht immer auch als Sterne da.
- `public/grandstander.woff2`: Schrift für Elternbereich und Zahlen, frei nutzbar (OFL, Lizenz liegt daneben)
- `src/art/`: Tiere, Logo, Szene, Papier als SVG. Nach Änderungen an Tapsi oder Logo: `npm run icons`

Freie Spielart ohne Ende und Sterne: `free: true` im `Game`, `start()` bekommt dann Stufe 0.

Eigene Kacheln statt Stufen: `variants` im `Game`, eine je Stufe. Dann macht allein die Schwierigkeit den Unterschied. Bis 6
Kacheln stehen breit in zwei Reihen (`.few`), ab 7 wird daraus ein Raster, ab 15 wird es gewischt (`.swipe`, seitlich `.sideways`, dort zählt ein Tipp erst beim Loslassen: `onRelease`). Kochspiele: Das Kind wählt das Rezept, die Tiere essen am Ende nur (`banquet()` in
`src/games/common.ts`). Neue Rezepte hinten anfügen, die Sterne hängen an der Stelle in der Liste.

Gibt es neben der Kachel noch etwas auszusuchen (Lok, Zahl der Puzzleteile), fragt das Spiel selbst danach. Sterne gibt es je Kachel.

Neues Spiel: Ordner anlegen, `Game` exportieren, in `src/games/index.ts` eintragen. Das CSS aller Spiele gilt überall,
Klassennamen deshalb vorher suchen, damit sie nicht kollidieren. Allgemeine Namen (`.knife`, `.glow`) immer ans Spiel binden.

Fallen bei Animationen: WAAPI und laufende Keyframes schlagen `style.transform`, deshalb Hüpfen beim Ziehen anhalten (`.dragging`).
Animierte Deckkraft hebt `preserve-3d` auf. Was schon eine Wegbewegung trägt, am Kind animieren. Dasselbe Bild steht auch auf Kacheln
und Stickern, Bewegung darin nur innerhalb des Spiels einschalten. Jede Nahaufnahme mit Tier braucht die Klasse `guest`, sonst bleibt es starr.

## Prüfen

`npm test` (Logik, mit gesetztem `PGHOST` auch gegen Postgres) und `npm run e2e` (Bedienung im iPad- und
Smartphone-Format, Chromium). In e2e-Tests nicht echt warten, sondern `page.clock.install()`, `freeze()` und `through()`
(`e2e/open.ts`) nehmen und die Zeit mit `runFor()` weiterstellen. Läuft die Uhr echt weiter, scheitern Tests auf vollen CI-Runnern zufällig. CSS und WAAPI
laufen auch bei angehaltener Uhr echt weiter. Die Suite läuft ohne Animationen, Fehler in der Bewegung gehören deshalb in `e2e/lively.spec.ts`. Safari-Eigenheiten deckt das nicht ab, die gehören aufs echte Gerät.

Entwickeln: `npm install`, `npm run dev`, für Spielstände zusätzlich `npm start` mit gesetzten PG-Variablen.

## Release

- semantic-release auf `main`, wie in den anderen Projekten, mit Conventional Commits:
  `feat` = minor, `fix`/`perf` = patch, `!` oder `BREAKING CHANGE` = major, der Rest löst nichts aus.
- `scripts/publish.sh` pusht `ghcr.io/jaydee94/tapsi` (amd64, arm64) und
  `oci://ghcr.io/jaydee94/charts/tapsi`, und zwar **vor** dem Tag. Nach einem Fehler den Workflow neu starten.
- Wer während eines Release-Laufs weiter pusht, überspringt ihn („branch is behind“). Die Version kommt dann mit dem nächsten Lauf.
- Versionen in `package.json` und `Chart.yaml` bleiben auf `0.0.0`.
- Renovate mergt Minor und Patch bei grüner CI selbst, Major und Release-Werkzeug nicht.
- `conventional-changelog-conventionalcommits` unter 10 halten, sonst scheitern die Release Notes.
