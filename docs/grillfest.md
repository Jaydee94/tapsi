# Tapsis Grillfest

Das Kind wählt ein Gericht aus dem Kochbuch, grillt die Zutaten, kocht das Rezept nach und verteilt es an die Tiere.
Wie schwer es ist, bestimmen allein Normal und Schwierig, siehe [Spiele](spiele.md#tapsis-grillfest). Die Zahlen dazu stehen in
`src/games/grill/logic.ts`.

## Ablauf

1. **Kochbuch:** Jede Kachel ist ein Gericht.
2. **Grill:** Die Karte zeigt, was gegrillt wird. Auflegen, brutzeln, wenden, brutzeln, herunternehmen.
3. **Teller:** Die Karte zeigt jeden Schritt. Gewürz und Soße sucht das Kind aus.
4. **Festessen:** Erst jetzt kommen die Tiere. Tapsi hat das Gericht für alle fertig gemacht, das Kind verteilt die
   Teller. Gefeiert wird, wenn alle satt und alle Gesichter sauber sind.

## Gerichte

| Gericht | Vom Grill | Frisch dazu |
|---|---|---|
| Hotdog | Würstchen | Brötchen, Käse, Tomate, Salat, Zwiebel |
| Burger | Bratling oder Fisch | Brötchen, Käse, Tomate, Salat, Zwiebel |
| Grillspieß | Würstchen und Gemüse | |
| Pizza | Teig | Käse, Gemüse, Ananas |
| Käsetoast | Brot | Käse, Gemüse, Ananas |
| Taco | Fladen | Mais, Pilz, Paprika oder Fisch, Käse, Salat |
| Grillteller | Fisch, Bratling oder Würstchen, Gemüse | Salat |
| Wrap | Fladen, Fisch, Würstchen oder Gemüse | Salat, Tomate, Käse |
| Sandwich | Brot | Käse, Tomate, Salat, Zwiebel, Fisch |
| Marshmallow-Keks | Marshmallow | Kekse, Obst |
| Obstspieß | Ananas, Banane, Marshmallow, Erdbeere | |
| Ofenkartoffel | Kartoffel | Käse, Gemüse |

Welche Zutaten dazukommen, wechselt jede Runde. Süßes bekommt Zimt, Kokos oder Zuckersterne und Schokosoße, Honig oder
Beerensoße, alles andere Salz, Kräuter, Chili oder Curry und Ketchup, Senf, Joghurt- oder Kräutersoße.

Neues Gericht: hinten an `RECIPES` anfügen und Schritte in `createSteps` (`logic.ts`), Name in `NAMES` (`index.ts`),
Zeichnung in `dish.ts`, neue Zutaten in `src/art/food.ts`.

## Entscheidungen

- **Das Kind wählt, die Tiere essen nur.** Früher bestellten Gäste, das ist auf Wunsch weggefallen.
- **Würzen, wenden und Soße gehören zu jedem Gericht**, in beiden Schwierigkeiten. Leichter wird es durch weniger Zutaten und
  weniger Auswahl.
- **Zutaten immer in Reihenfolge.** Eine andere hüpft nur, und die Karte zeigt, was dran ist. Nichts geht kaputt.
- **Gewürz und Soße frei:** Was wem schmeckt, steht in `src/games/taste.ts`. Mag ein Tier etwas nicht, verzieht es
  lustig das Gesicht und isst trotzdem auf. Chili lässt jeden Feuer spucken.
- **Auf den Grill kommt nur, was auf der Karte steht**, sonst wäre er irgendwann voll. Hat ein Gericht nur ein
  Grillgut, braucht jeder Gast eins, sonst wäre das Grillen zu schnell vorbei.
- **Nur ein Teller wird von Hand gemacht.** Für jeden Gast dasselbe noch einmal wäre langweilig.
- **Antippen reicht immer.** Alles außer Gewürz und Soße lässt sich auch ziehen, daneben gleitet es zurück.
- **Kamera:** Der Grill steht groß im Bild, danach schwenkt sie zum Teller und zum Festessen. Der Tisch zeigt immer nur,
  was gerade dran ist.
- **Hilfe ohne Worte:** Eine Hand tippt auf den nächsten Schritt, am Grill nach 2 Sekunden, danach nach 5.
- **Zu lange auf dem Grill:** Es qualmt, Tapsi wedelt den Rauch weg, das Essen bleibt gut. Auf Normal kleiner Rauch.
- **Flammen** lodern ruhig auf dem Rost und schlagen beim Auflegen und Wenden kurz hoch.
- **Regenschauer:** in jeder zweiten Runde, höchstens einmal. Das Kind tippt den Schirm an, danach kommt ein Regenbogen.
  Das Essen brät weiter, und wer nichts tut, verliert nichts: Am Teller hört der Regen von selbst auf (`rain.ts`).
- **Rauch:** feine Schwaden über dem Grill, eine Wolke beim Auflegen und Wenden, dunkler Qualm bei zu langem Liegen.
- **Töne:** Brutzeln, Knistern, Klingeln (fertig), Schwung, Schmatzen, Fauchen bei Chili. Alles in `src/audio.ts`
  erzeugt, ohne Dateien.
- **Auch Würstchen.** Deshalb sind Schwein und Küken keine Gäste.
- **Freie Grillwiese:** Gericht erfinden. Alles, auch Schokosoße auf Fisch, stapelt sich zu einem Turm mit höchstens
  neun Schichten. Zwei Gäste sitzen dabei, nach zwei Tellern kommt ein neuer.
