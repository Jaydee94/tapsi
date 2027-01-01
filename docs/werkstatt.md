# Tapsis Werkstatt

Ein Tier kommt mit seinem kaputten Fahrzeug. Das Kind findet heraus, was klemmt, repariert es,
lackiert es und fährt Probe. Die Zahlen dazu stehen in `src/games/garage/logic.ts`.

Entwurf aller Bildschirme: [Tapsis Werkstatt](https://claude.ai/artifact/RJXhj4DKV8GjemiSCiUvBs) (nur für den Besitzer sichtbar).

## Ablauf

1. **Aussuchen:** sechs Fahrzeuge als Kacheln (`variants`).
2. **Hereingerumpelt:** Das Fahrzeug steht auf der Hebebühne. Die Auftragskarte ist noch leer.
3. **Probelauf:** Ein Tipp auf den Schlüssel, der Motor läuft. Jetzt wackelt, zischt und qualmt es genau dort, wo etwas kaputt
   ist, und die Auftragskarte füllt sich.
4. **Reparieren:** Schaden antippen, die Kamera fährt hin. Werkzeug nehmen, Handgriff machen, Stern auf der Karte.
   Die Reihenfolge ist frei.
5. **Lackieren:** Tippen färbt das ganze Fahrzeug um, Wischen malt, dazu vier Aufkleber. Fertig ist, wenn das Kind zweimal auf
   Tapsi tippt, wie beim Verzieren in der Backstube.
6. **Probefahrt:** etwa 15 Sekunden, fährt und endet von allein. Tippen löst aus, was nur dieses Fahrzeug kann.

| | Schäden | Werkzeuge zur Wahl | Tipps bis zum Lackieren |
|---|---|---|---|
| Normal | 4, alle sichtbar | 3 | 17 |
| Schwierig | 5, einer davon hinter einer Klappe | 4 | 25 bis 26 |

## Schäden

Jeder Schaden hat einen eigenen Handgriff. „Tipps“ gilt für Normal und zählt das Antippen des Schadens mit. Auf Schwierig
ist es bei den meisten einer mehr.

| Schaden | Zeigt sich durch | Handgriff | Tipps |
|---|---|---|---|
| Platter Reifen | Zischen | Zange zieht den Nagel, dann zweimal pumpen | 4 |
| Lockeres Teil | Wackeln | mit dem Schraubenschlüssel zwei Schrauben festdrehen | 4 |
| Motor qualmt | Rauch | etwas Albernes herausholen (Ente, Socke, Banane), dann zweimal ölen | 4 |
| Loch im Blech | jemand schaut heraus | Säge schneidet das Loch sauber, passende Form einsetzen, festschweißen | 4 |
| Beule | Delle | Saugglocke ansetzen, zweimal ziehen, plopp | 4 |
| Licht kaputt | bleibt dunkel | alte Birne raus, neue in derselben Form rein, anknipsen | 4 |
| Schlamm | tropft | Schwamm nehmen, zweimal wischen | 4 |
| Kabel lose (nur Schwierig) | Klappe klappert | Stecker zum gleichen Zeichen stecken, Reihenfolge frei | 5 |
| Zahnrad fehlt (nur Schwierig) | Klappe klappert | die passende Größe einsetzen, zweimal kurbeln | 5 |

Nicht jeder Schaden passt zu jedem Fahrzeug: Rakete und Bagger haben keine Reifen, der Traktor hat kein Loch.

## Fahrzeuge

| Fahrzeug | Fährt | Bei der Probefahrt |
|---|---|---|
| Feuerwehr | Hund | spritzt Wasser, Blumen wachsen |
| Traktor | Kuh | zieht eine Reihe Gemüse aus der Erde |
| Bagger | Schwein | gräbt etwas aus dem Sand |
| Eiswagen | Hase | klingelt und verteilt Eis |
| Rennauto | Katze | springt und sammelt Sterne |
| Rakete | Maus | fliegt eine Schleife und weckt Sterne |

## Entscheidungen

- **Entdecken statt nachkochen:** Es gibt kein Rezept. Welche Schäden kommen, ist jede Runde anders, sonst wäre es die
  Backstube mit Schraubenschlüssel.
- **Das Kind darf jedes Werkzeug benutzen**, auch Säge und Schweißgerät (Wunsch des Nutzers). Beim Schweißen klappt vorher die
  Maske herunter. Funken sind Papiersterne, die ruhig wegfliegen: kein Blitzen, kein schneller Wechsel von hell und dunkel.
- **Falsches Werkzeug hüpft zurück**, ohne Ton für „Falsch“ und ohne Gag, damit Danebenliegen nicht mehr Spaß macht als Reparieren.
- **Loch im Blech** nimmt die Idee „Formen ziehen“ auf: Tippen genügt, Ziehen geht zusätzlich.
- **Alles gelingt:** Wer bei der Probefahrt nichts tippt, kommt trotzdem an.

- **Die Reparatur bleibt sichtbar:** Der Flicken in seiner Form und die Halterung mit den Schrauben sitzen auch bei der
  Probefahrt noch am Fahrzeug.
- **Werkzeug arbeitet sichtbar:** Erst die Bewegung (0,3 Sekunden), dann die Wirkung. Ein Tipp währenddessen zählt nach.
- **Am Ziel warten Zuschauer:** Tapsi und zwei Tiere empfangen das Fahrzeug, danach tanzen sie auf der Feier.
- **Der Sticker zeigt die ursprüngliche Farbe.** Gespeichert wird nur der Bildname, nicht der Lack.

## Erweitern

- Ein Fahrzeug ist eine Zeichnung mit Lackfläche (`CARS` in `src/art/garage.ts`) und **Stellen**, an denen etwas kaputtgehen kann
  (`SPOTS` in `logic.ts`). Zwischen zwei Stellen liegen mindestens 88 Einheiten, sonst wird die Tippfläche zu klein. Das prüft ein Test.
- Ein Schaden ist eine Zeichnung um seine Stelle herum (`DRAW`), die mit jedem Handgriff weitergeht. Dieselbe Zeichnung steckt
  im ganzen Fahrzeug, in der Nahaufnahme und auf der Auftragskarte. So sind es 6 Fahrzeuge plus 9 Schäden und nicht 54 Bilder.
- Neues Fahrzeug: hinten an `CAR_IDS` anfügen, dazu `SPOTS`, `CARS` und was am Weg steht (`STOPS`). Ab 7 wird aus der
  Auswahl von selbst das kleinere Raster.
