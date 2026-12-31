# Tapsis Werkstatt

Geplant, noch nicht gebaut. Ein Tier kommt mit seinem kaputten Fahrzeug. Das Kind findet heraus, was klemmt, repariert es,
lackiert es und schaut bei der Probefahrt zu, was es geschafft hat.

Entwurf aller Bildschirme: [Tapsis Werkstatt](https://claude.ai/artifact/RJXhj4DKV8GjemiSCiUvBs) (nur für den Besitzer sichtbar).

## Ablauf

1. **Aussuchen:** sechs Fahrzeuge als Kacheln (`variants`).
2. **Hereingerumpelt:** Das Fahrzeug steht auf der Hebebühne. Die Auftragskarte ist noch leer.
3. **Probelauf:** Ein Tipp auf den Schlüssel, der Motor läuft. Jetzt wackelt, zischt und qualmt es genau dort, wo etwas kaputt
   ist, und die Auftragskarte füllt sich.
4. **Reparieren:** Schaden antippen, die Kamera fährt hin. Werkzeug nehmen, Handgriff machen, Stern auf der Karte.
   Die Reihenfolge ist frei.
5. **Lackieren:** Farbe und Muster frei, fertig nach zwei Tipps auf Tapsi, wie beim Verzieren in der Backstube.
6. **Probefahrt:** etwa 15 Sekunden, fährt und endet von allein. Tippen löst aus, was nur dieses Fahrzeug kann.

| | Schäden | Werkzeuge zur Wahl | Tipps bis zum Lackieren |
|---|---|---|---|
| Normal | 4, alle sichtbar | 3 | etwa 17 |
| Schwierig | 5, einer davon hinter einer Klappe | 4 | etwa 25 |

## Schäden

Jeder Schaden hat einen eigenen Handgriff. „Tipps“ gilt für Normal und zählt das Antippen des Schadens mit.

| Schaden | Zeigt sich durch | Handgriff | Tipps |
|---|---|---|---|
| Platter Reifen | Zischen | Zange zieht den Nagel, dann zweimal pumpen | 4 |
| Lockeres Teil | Wackeln | mit dem Schraubenschlüssel zwei Schrauben festdrehen | 4 |
| Motor qualmt | Rauch | etwas Albernes herausholen (Ente, Socke, Banane), dann zweimal ölen | 4 |
| Loch im Blech | jemand schaut heraus | Säge schneidet das Loch sauber, passende Form einsetzen, festschweißen | 4 |
| Beule | Delle | Saugglocke ansetzen, zweimal ziehen, plopp | 4 |
| Licht kaputt | bleibt dunkel | alte Birne raus, neue rein, anknipsen | 4 |
| Schlamm | tropft | Schwamm nehmen, zweimal wischen | 4 |
| Kabel lose (nur Schwierig) | Hupe quäkt | Enden mit gleichem Zeichen verbinden | 5 |
| Zahnrad fehlt (nur Schwierig) | rattert | die passende Größe einsetzen | 5 |

Nicht jeder Schaden passt zu jedem Fahrzeug: Rakete und Bagger haben keine Reifen.

## Fahrzeuge

| Fahrzeug | Fährt | Bei der Probefahrt |
|---|---|---|
| Feuerwehr | Hund | spritzt Wasser, Blumen wachsen |
| Traktor | Kuh | zieht eine Reihe Gemüse aus der Erde |
| Bagger | Schwein | gräbt etwas aus dem Sand |
| Eiswagen | Hase | klingelt und verteilt Eis |
| Rennauto | Katze | springt über eine Rampe |
| Rakete | Maus | hebt ab und fliegt eine Schleife |

## Entscheidungen

- **Entdecken statt nachkochen:** Es gibt kein Rezept. Welche Schäden kommen, ist jede Runde anders, sonst wäre es die
  Backstube mit Schraubenschlüssel.
- **Das Kind darf jedes Werkzeug benutzen**, auch Säge und Schweißgerät (Wunsch des Nutzers). Beim Schweißen klappt vorher die
  Maske herunter. Funken sind Papiersterne, die ruhig wegfliegen: kein Blitzen, kein schneller Wechsel von hell und dunkel.
- **Falsches Werkzeug hüpft zurück**, ohne Ton für „Falsch“ und ohne Gag, damit Danebenliegen nicht mehr Spaß macht als Reparieren.
- **Loch im Blech** nimmt die Idee „Formen ziehen“ auf: Tippen genügt, Ziehen geht zusätzlich.
- **Alles gelingt:** Wer bei der Probefahrt nichts tippt, kommt trotzdem an.

## Umsetzung

- Ein Fahrzeug ist eine Zeichnung mit Lackfarbe und **Ankerpunkten** für Reifen, Motor, Blech und Licht. Schäden werden am Anker
  gezeichnet. So sind es 6 Fahrzeuge plus 9 Schäden und nicht 54 Bilder.
- Zuerst ein Durchstich: Feuerwehr mit vier Schäden und Probefahrt, am echten iPad ausprobieren. Danach die übrigen Fahrzeuge.
- Der Sticker zeigt das Fahrzeug in der ursprünglichen Farbe. Gespeichert wird nur der Bildname, nicht der Lack.
- `variants` ohne `free`. Die Kennung im Spielstand steht nach dem ersten Release fest.
