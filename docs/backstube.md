# Tapsis Backstube

Das Kind wählt ein Gebäck, backt es mit den Händen, verziert es frei und verschenkt es an die Tiere.
Mengen und Längen stehen in [Spiele](spiele.md#tapsis-backstube), die Zahlen dazu in `src/games/bakery/logic.ts`.

## Ablauf

| Gebäck | Schritte |
|---|---|
| Plätzchen | abzählen, kneten, ausrollen (ab 4), ausstechen, Ofen, verzieren, verteilen |
| Geburtstagstorte | abzählen, rühren, eingießen, Ofen, verzieren, Kerzen auspusten, verteilen |
| Muffins | abzählen, rühren, Förmchen füllen, Ofen, verzieren, verteilen |
| Brot und Brezeln | abzählen, kneten, Form wählen, formen, ritzen und bestreuen, Ofen, verteilen |

Jeder Schritt geht mit Antippen, Ziehen und Wischen gehen zusätzlich. Beim Kneten, Rühren, Ausrollen und Eingießen
zählt jeder Tipp und jeder Fingerweg von einer Gebäckbreite.

## Entscheidungen

- **Verzieren ist der Höhepunkt.** Fertig ist, wenn das Kind zweimal auf Tapsi tippt. Jedes Ergebnis zählt, es gibt keine Vorlage.
- **Kacheln statt Stufen:** Das Kind wählt das Gebäck (`variants` im `Game`), wie schwer es ist, bestimmt allein das Alter.
- **Abzählen:** Die Karte zeigt leere Plätze, die sich füllen. Ist genug da, hüpft das Übrige zurück. Ab 6 steht die
  Zahl dabei. Eier brauchen ab 4 zwei Tipps: erst Riss, dann auf.
- **Bestellungen ab 5** betreffen nur Form und Anzahl. Jüngere stechen aus, was sie möchten.
- **15 Ausstechformen**, je Runde liegen 3 bis 5 zufällige bereit, sonst werden sie auf dem Smartphone zu klein.
- **Holzofen:** Mit jedem Scheit wächst das Feuer, der Teig geht auf und wird braun. So wartet niemand.
- **Rückgängig:** Ein Pfeil nimmt bis zu 8 Schritte zurück, ein Fingerstrich ist ein Schritt. „Fertig“ fragt nach und zählt
  erst beim zweiten Tipp, damit nichts aus Versehen vorbei ist.
- **Glasur:** Antippen überzieht das ganze Gebäck, Wischen malt. Gemalt wird nur auf dem Teig, nie daneben.
  Aufgesetztes bleibt verschiebbar, höchstens 24 Stück je Gebäck.
- **Brot und Brezeln** werden vor dem Backen geritzt und bestreut, statt bunt verziert.
- **Torte:** so viele Kerzen wie das Alter, jeder Tipp pustet eine aus. Kein Mikrofon.
- **Aufessen:** Das Kind verteilt jedes Stück selbst und bestimmt, wann es weg ist. Kein Foto.
- **Geschmack:** Jedes Tier mag anderes (`TASTES` in `logic.ts`). Schmeckt es nicht, streckt es lustig die Zunge heraus
  und isst trotzdem auf. Das Schwein mag alles.
- **Spuren vom Verzieren:** Die Zunge nimmt die Farbe der Glasur an, viele Streusel machen einen Zuckerrausch, viel
  Deko einen Rülpser. Das Kind wischt die Gesichter sauber, erst danach wird gefeiert.

## Erweitern

- Neue Ausstechform: Name in `CUTTERS` (`logic.ts`), Umriss in `SHAPES` (`src/art/bakery.ts`). Ein zusammenhängender
  Umriss, sonst zerfällt das Plätzchen.
- Neues Werkzeug zum Verzieren: `ICING_TOOLS` oder `BREAD_TOOLS` in `src/art/bakery.ts`. Bei mehr als 12 wird das
  Gebäck auf dem iPad hochkant deutlich kleiner.
- Neues Gebäck: Schritte in `createRound`, Kachel in `VARIANTS` (`index.ts`).
