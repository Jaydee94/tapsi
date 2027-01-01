# Tapsis Puzzle

Ein Bild aus Pappe zusammensetzen, danach wird es zur Theaterbühne. Wie viele Teile es gibt, steht unter
[Spiele](spiele.md#tapsis-puzzle), der Entwurf in [Claude Design](https://claude.ai/artifact/J2XET7QmeCS24gsEQyEveg).

## Ablauf

1. **Bild aussuchen**, dann die **Zahl der Teile**. Sie ist als auseinandergezogenes Puzzle zu sehen.
2. **Zerfallen:** Das fertige Bild liegt kurz da, dann fliegen die Teile in die Ablage.
3. **Puzzeln:** Das Kind zieht ein Teil aus der Ablage auf das Brett. Es wächst dabei auf seine echte Größe und schwebt über dem
   Finger. Nah genug am Platz rastet es ein, sonst gleitet es zurück. Ohne Ziehen geht es auch: Teil antippen, dann den Platz.
4. **Aufwachen:** Zu Beginn schlafen alle Figuren. Liegt eine ganz, macht sie die Augen auf und kichert beim Antippen.
5. **Vorstellung:** Der Vorhang fällt und geht wieder auf, das Bild spielt etwa zehn Sekunden und alle verbeugen sich. Wer mitspielen
   will, tippt ins Publikum (Welle) oder auf die Bühne (eine Blume fliegt hin). Der Ablauf wartet nie darauf.

## Entscheidungen

- Klassische Nasen (Wunsch des Nutzers). Gedreht werden müssen die Teile nie, das wäre für 3-Jährige zu schwer.
- Jedes Teil passt nur an seinen eigenen Platz. Liegt es woanders, gleitet es zurück, ohne „Falsch“.
- In der Ablage liegen nur so viele Teile, wie groß genug hineinpassen. Für jedes gelegte kommt ein neues.
- Je Bild drei Vorstellungen, reihum. So kommt nie zweimal nacheinander dieselbe.
- Der Drache niest Seifenblasen, Konfetti oder Blüten, nie Feuer.

## Bilder und Vorstellungen

| Bild | Vorstellungen |
|---|---|
| Drachenburg | Drache niest, Burgkonzert, Nachtflug |
| Piratenschiff | Wal hinter Tapsi, Schatztruhe, Wasserball mit der Krake |
| Unterwasserwelt | Schiefes Orchester, Riesenblasen, Disco |
| Zirkus | Tierturm und Schmetterling, Zauberhut, Jonglieren |

Neues Bild: hinten an `PICTURES` in `art.ts` anfügen, denn Sterne und Sticker hängen an der Stelle in der Liste. Dazu drei
Vorstellungen in `SHOWS` und die Kachel in `src/collection.ts`.

## Aufbau

- `logic.ts`: Schnittlinien, Ablage und wo was liegt, aus der Größe des Bildschirms berechnet. Mit Test.
- `art.ts`: Bilder mit Figuren in schlafend und wach, Requisiten. Alles in Bildmaßen von 1200 × 900.
- `index.ts`: das Puzzeln. Die Teile sind aus einem einzigen gerechneten Bild geschnittene Canvas-Flächen, sonst wäre das Zeichnen
  auf alten iPads zu langsam. Eine wache Figur verlässt dieses Bild und liegt als SVG darüber.
- `theatre.ts`: Bühne, Vorhang, Publikum und Schauspieler. `shows.ts`: die zwölf Abläufe.
