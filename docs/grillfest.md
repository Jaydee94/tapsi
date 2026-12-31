# Tapsis Grillfest (geplant)

Ein Tier kommt an den Grill, eine Bildblase zeigt seinen Wunsch. Das Kind legt das Essen auf, es brutzelt, wird
gewendet und serviert. Das Tier freut sich.

## Entschieden

- **Zwei Spielarten:** Gäste mit Wünschen (drei Stufen je Alter, mit Sternen) und eine freie Grillwiese ohne
  Aufgabe, Ende und Sterne. Beide kommen in derselben Version.
- **Bedienung:** Antippen reicht immer, das Essen fliegt dann von selbst. Wer will, kann es auch ziehen. Daneben
  losgelassenes Essen gleitet an seinen Platz zurück.
- **Zu lange auf dem Grill:** Es qualmt lustig, in jedem Alter. Tapsi wedelt den Rauch weg, das Essen bleibt gut.
- **Essen:** auch Würstchen. Deshalb sind Schwein und Küken keine Gäste.
- **Wünsche:** Jedes Tier hat ein Lieblingsessen, ab 5 Jahren gemischt mit Überraschungen.
- **Runde:** drei Gäste mit 3 Jahren, vier mit 4, fünf ab 5.
- **Ab 6 warten mehrere Gäste zugleich.** Niemand wird ungeduldig oder geht, es gibt keine Uhr und keine Balken.

## Vorschlag für die Stufen

| Alter | Stufe 1 | Stufe 2 | Stufe 3 |
|---|---|---|---|
| 3 | 1 Teil, 2 Speisen zur Auswahl | 1 Teil, 3 Speisen | wie 2, mit Wenden |
| 4 | 1 Teil, 4 Speisen, mit Wenden | 2 gleiche Teile | 2 verschiedene Teile |
| 5 | 2 verschiedene Teile | 3 Teile | 3 Teile, mehr Überraschungen |
| 6+ | 2 Gäste zugleich, je 1 bis 2 Teile | 2 Gäste, je 2 bis 3 Teile | 3 Gäste, je 2 bis 3 Teile |

## Vorschlag für die Lieblingsessen

Hund: Würstchen. Hase: Paprika. Maus: Käse. Eule: Mais. Frosch: Pilz. Katze: Fisch.
Dazu Tomate und Brot als Überraschung.

## Darstellung

- Oben die Gäste mit Bildblase, in der Mitte der Grill, unten die Speisen.
- Fertig erkennt man an Grillstreifen und Dampf, nicht nur an der Farbe.
- Effekte: Glut, Funken, Zischen, Rauch, hüpfende Gäste.

## Technische Folgen

- Die Schnittstelle `Game` braucht eine freie Spielart ohne Sterne, sichtbar als vierte Kachel in der Stufenwahl.
- `onTap` löst beim Auflegen aus. Für Tippen und Ziehen am selben Element braucht es eine zweite Hilfsfunktion.
- Ziehen muss am echten iPad mit einem Kind getestet werden.
