# Tapsis Bimmelbahn

Ein Tier will an einen Ort. Das Kind stellt die Weichen und schickt den Zug los. Wie schwer es ist, bestimmen allein Normal
und Schwierig, siehe [Spiele](spiele.md#tapsis-bimmelbahn). Die Zahlen dazu stehen in `src/games/train/logic.ts`, der Entwurf
in [Claude Design](https://claude.ai/artifact/Vwtxt2enPCHV9aet5ZnxSm).

## Ablauf

1. **Landschaft:** Jede Kachel ist eine Landschaft mit vier Orten.
2. **Lok aussuchen:** Dampflok, Diesellok, Schnellzug oder Holzeisenbahn. Sie unterscheiden sich nur in Aussehen und Pfiff.
3. **Drei Fahrten:** morgens, abends und nachts, jede mit einem anderen Fahrgast. Er wartet auf dem Bahnsteig
   und hüpft in den Wagen, sobald der Zug steht. Dann zeigt die Gedankenblase, wohin er will.
   1. Fehlt ein Gleis, sucht das Kind aus drei Stücken das passende aus. Dann fährt der Zug von selbst darüber.
   2. Weichen durch Tippen stellen. Pfeile zeigen, wohin der Zug gerade fahren würde. Eine Fahrt steht nie von Anfang an richtig.
   3. Auf die Lok tippen.
4. **Ankunft:** Am Ziel hüpft der Fahrgast hinaus und freut sich. An jedem anderen Ort staunt der Bewohner, beide lachen darüber, der Zug fährt durch
   den Tunnel zurück zum Bahnhof und die Weichen bleiben, wie sie sind.

## Entscheidungen

- Die Lücke liegt immer vor der ersten Weiche, sonst verrät sie den Weg.
- Schwierig heißt nur mehr Weichen (Wunsch des Nutzers): keine Rätsel in der Gedankenblase und nie zwei Fahrgäste.
- Die Überraschung gibt es nur auf dem Weg zum Ziel. Sonst wäre der Umweg lustiger als das Ziel.
- Nach dem Umstellen einer Weiche hüpft der Ort, zu dem der Weg jetzt führt. Das tut jeder Ort, deshalb verrät es nichts.
- Der Besuch am falschen Ort bleibt kleiner als die Freude am Ziel: kein Herz, kein Funkeln.
- Kein freies Spiel ohne Ziel (Wunsch des Nutzers).

## Landschaften

| Landschaft | Orte und wer dort wohnt | Überraschung |
|---|---|---|
| Wiese | Teich (Frosch), Stall (Schaf), Bienenkorb (Küken), Mühle (Maus) | Schafe überholen den Zug |
| Strand | Leuchtturm (Eule), Sandburg (Hund), Hafen (Ente), Eisbude (Katze) | Ein Wal spritzt eine Fontäne |
| Schneeberge | Iglu (Ente), Höhle (Eule), Hütte (Hund), Eissee (Hase) | Eine Lawine, der Zug schüttelt sich frei |
| Weltall | Mond (Kuh), Ringplanet (Schwein), Rakete (Maus), Raumstation (Hase) | Der Zug fliegt einen Looping |

Neue Landschaft: hinten an `LANDS` in `land.ts` anfügen, denn Sterne und Sticker hängen an der Stelle in der Liste. Orte
zeichnet `art.ts`. Abend und Nacht färbt `recolor()` von selbst.

## Aufbau

- `logic.ts`: Fahrten und Weichen. `layout.ts`: wo was liegt, aus der Größe des Bildschirms berechnet. Beide mit Test.
- `rails.ts`: Kurven und Gleise. Auf denselben Punkten fährt der Zug.
- `index.ts`: Jede Szene (Lücke, Karte, Fahrt) ist eine Ansicht so groß wie der Bildschirm, die Kamera schiebt sie nach links
  weiter. In der Fahrt steht der Zug und die Strecke zieht vorbei. Räder, Strecke und Kulisse laufen mit derselben Kurve
  (`RIDE_EASE`), sonst drehen die Räder durch.
