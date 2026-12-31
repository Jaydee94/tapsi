# Tiergeräusche

Aus dem Stall ruft ein Tier. Das Kind tippt das passende an, das Tor geht auf, und ein Freund springt heraus.
Im Konzert rufen mehrere nacheinander, das Kind tippt sie in derselben Reihenfolge an.
Die Stufen stehen in [Spiele](spiele.md#tiergeräusche), die Zahlen dazu in `src/games/sounds/logic.ts`.

## Entscheidungen

- **Anderes Tier angetippt:** Es ruft selbst, schüttelt den Kopf, dann kommt der gesuchte Laut noch einmal. Im Konzert
  bleibt stehen, was schon stimmt.
- **Noch einmal hören:** Tipp auf den Stall, beliebig oft. Während er ruft, zählen Tipps auf ihn nicht, sonst käme der Ruf nie
  zu Ende.
- **Niemand bleibt hängen:** Nach zwei Fehlversuchen oder Wiederholungen zeigt das Stallfenster den Schatten des Tiers,
  danach zeigt die Hand darauf.
- **Ohne Ton spielbar:** Ist der Ton in Tapsi aus oder lädt eine Datei nicht, erscheint der Schatten sofort. Bei
  langsamem WLAN wartet der erste Ruf bis zu 3 Sekunden. Den
  Stummmodus des iPads kann eine Webseite nicht erkennen, dann hilft erst der dritte Versuch.
- **Ähnliche Laute** (Maus und Küken, Ente und Frosch, Kuh und Schaf) stehen nie zusammen zur Wahl.
- **Schatten nicht ganz schwarz:** Runde Köpfe sähen sich sonst zu ähnlich, Augen und Schnauze bleiben zu ahnen.
- **Kein Hase:** Er hat keinen Laut, den Kinder kennen.

## Töne und Quellen

`node scripts/sounds.ts` schreibt alle zwölf Dateien nach `src/sounds/`, gleich laut und zusammen rund 120 KB.

Selbst erzeugt sind Ente, Frosch, Küken, Maus, Eule und Pferd. Die übrigen sind echte Aufnahmen von Freesound aus dem
Datensatz [ESC-50](https://github.com/karolpiczak/ESC-50). Er steht als Sammlung unter CC BY-NC, diese Clips sind in
seiner [Lizenzliste](https://github.com/karolpiczak/ESC-50/blob/master/LICENSE) aber einzeln als **CC0** ausgewiesen:

| Tier | Aufnahme | Von |
|---|---|---|
| Hund | [Dog Barks](https://freesound.org/people/UnderlinedDesigns/sounds/191687/) | UnderlinedDesigns |
| Hahn | [Cock-a-doodle-doo](https://freesound.org/people/cocoricosound/sounds/208021/) | cocoricosound |
| Schwein | [Pig Grunts](https://freesound.org/people/tompallant/sounds/257858/) | tompallant |
| Kuh | [Mother Cow and Calves](https://freesound.org/people/lolamadeus/sounds/194899/) | lolamadeus |
| Katze | [Cat meowing](https://freesound.org/people/peridactyloptrix/sounds/214759/) | peridactyloptrix |
| Schaf | [Sheep in field](https://freesound.org/people/zwier/sounds/200329/) | zwier |

Eigene Aufnahme verwenden: Datei in `src/sounds/` ersetzen und die Dauer in `CALL_MS` (`logic.ts`) anpassen.
