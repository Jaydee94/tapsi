# Tapsis Backstube

Das Kind wählt ein Gebäck, backt es mit den Händen, verziert es frei und verschenkt es an die Tiere.
Mengen und Längen stehen in [Spiele](spiele.md#tapsis-backstube), die Zahlen dazu in `src/games/bakery/logic.ts`.

## Ablauf

| Art | Rezepte | Schritte |
|---|---|---|
| Ausstechen | Plätzchen, Donuts, Lebkuchen | abzählen, kneten, ausrollen, ausstechen, Ofen, verzieren, verteilen |
| Als Ganzes | Geburtstagstorte, Obstkuchen, Turmtorte, Schokoherz | abzählen, rühren, eingießen, Ofen, verzieren, Kerzen auspusten (nur Geburtstag), verteilen |
| Einzeln füllen | Muffins, Waffeln, Kuchen am Stiel | abzählen, rühren, Formen füllen, Ofen, verzieren, verteilen |
| Formen | Brot und Brezeln, Croissants und Brötchen | abzählen, kneten, Form wählen, formen, ritzen und bestreuen, Ofen, verteilen |

Jeder Schritt geht mit Antippen, Ziehen und Wischen gehen zusätzlich. Beim Kneten, Rühren, Ausrollen und Eingießen
zählt jeder Tipp und jeder Fingerweg von einer Gebäckbreite.

## Entscheidungen

- **Verzieren ist der Höhepunkt.** Fertig ist, wenn das Kind zweimal auf Tapsi tippt. Jedes Ergebnis zählt, es gibt keine Vorlage.
- **Backbuch statt Stufen:** Das Kind wählt das Rezept (`variants` im `Game`), wie schwer es ist, bestimmen allein Normal und
  Schwierig.
- **Abzählen:** Die Karte zeigt leere Plätze, die sich füllen. Ist genug da, hüpft das Übrige zurück. Auf Schwierig steht die
  Zahl dabei. Eier brauchen zwei Tipps: erst Riss, dann auf. In die Schüssel gezogen geht es in einem.
- **Bestellungen auf Schwierig** betreffen nur Form und Anzahl. Auf Normal stechen Kinder aus, was sie möchten.
- **25 Ausstechformen** allein für Plätzchen, je Runde liegen 4 bis 5 zufällige bereit, sonst werden sie auf dem
  Smartphone zu klein.
- **Jede Runde andere Deko:** 4 von 8 Glasuren, 2 von 4 Streuern und 4 von 12 Dingen zum Aufsetzen. Auge und Mund sind
  immer dabei, damit Gesichter gelingen.
- **Holzofen:** Mit jedem Scheit wächst das Feuer, der Teig geht auf und wird braun. So wartet niemand.
- **Rückgängig:** Ein Pfeil nimmt bis zu 8 Schritte zurück, ein Fingerstrich ist ein Schritt. „Fertig“ fragt nach und zählt
  erst beim zweiten Tipp, damit nichts aus Versehen vorbei ist.
- **Glasur:** Antippen überzieht das ganze Gebäck, Wischen malt. Gemalt wird nur auf dem Teig, nie daneben.
  Wer knapp daneben tippt, trifft trotzdem: Streusel und Deko rücken auf den Teig. Aufgesetztes bleibt verschiebbar, höchstens 24 Stück je Gebäck.
- **Brot und Brezeln** werden vor dem Backen geritzt und bestreut, statt bunt verziert.
- **Torte:** 4 Kerzen, auf Schwierig 6, jeder Tipp pustet die brennende aus, die dem Finger am nächsten ist. Kein Mikrofon.
- **Ganz statt geschnitten:** Von Torte und Brot bekommt jeder Gast eine kleine ganze. Abgeschnittene Streifen sähen nicht mehr
  nach dem eigenen Werk aus.
- **Aufessen:** Das Kind verteilt jedes Stück selbst und bestimmt, wann es weg ist. Kein Foto.
- **Geschmack:** Jedes Tier mag anderes (`src/games/taste.ts`). Schmeckt es nicht, streckt es lustig die Zunge heraus
  und isst trotzdem auf. Das Schwein mag alles.
- **Spuren vom Verzieren:** Die Zunge nimmt die Farbe der Glasur an, viele Streusel machen einen Zuckerrausch, viel
  Deko einen Rülpser. Das Kind wischt die Gesichter sauber, erst danach wird gefeiert.

## Erweitern

- Neues Rezept: hinten an `RECIPES` anfügen (`logic.ts`), Kachel in `VARIANTS` (`index.ts`).
- Neue Form: Name bei ihrem Rezept in `RECIPES`, Umriss in `SHAPES` (`src/art/bakery.ts`). Ein zusammenhängender Umriss,
  sonst zerfällt das Gebäck. Löcher laufen in Gegenrichtung.
- Neue Deko: in die Listen vor `pickTools()` in `src/art/bakery.ts`. Es liegen nie mehr als 12 Werkzeuge bereit, sonst
  wird das Gebäck auf dem iPad hochkant deutlich kleiner.
