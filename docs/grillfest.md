# Tapsis Grillfest

Das Kind wählt ein Gericht aus dem Kochbuch, grillt die Zutaten, kocht das Rezept nach und verteilt es an die Tiere.
Wie schwer es ist, bestimmen allein Normal und Schwierig, siehe [Spiele](spiele.md#tapsis-grillfest). Die Zahlen dazu stehen in
`src/games/grill/logic.ts`.

## Ablauf

1. **Kochbuch:** Jede Kachel ist ein Gericht. Es wird nach unten gewischt.
2. **Grill aussuchen und anheizen:** Kohlegrill, Gasgrill, Feuerschale oder Steinofen, siehe unten.
3. **Waschen und schneiden:** nur, wenn Gemüse oder Obst auf den Grill kommt. Je Sorte ein Tipp fürs Waschen und einer fürs
   Schneiden. Maiskolben, Kartoffel, Apfel, Banane und gefüllte Paprika bleiben am Stück.
4. **Grill:** Die Karte zeigt, was gegrillt wird. Auflegen, brutzeln, wenden, brutzeln, herunternehmen.
5. **Teller:** Die Karte zeigt jeden Schritt. Gewürz und Soße sucht das Kind aus.
6. **Festessen:** Erst jetzt kommen die Tiere. Tapsi hat das Gericht für alle fertig gemacht, das Kind verteilt die
   Teller. Gefeiert wird, wenn alle satt und alle Gesichter sauber sind.

## Grills

| Grill | Anheizen | Beim Grillen |
|---|---|---|
| Kohlegrill | 3 × Kohle auflegen, 2 × fächeln | niedrige Flammen, glühende Kohle |
| Gasgrill | 4 Knöpfe drehen | blaue Flammen, kein Rauch, keine Funken |
| Feuerschale | 3 × Holz auflegen, 2 × fächeln | hohe Flammen |
| Steinofen | 3 × Holz auflegen, 2 × Blasebalg | Steinboden, Feuer dahinter |

Neuer Grill: `KINDS`, `NAMES`, `SKINS`, `ROST` und `FUEL` in `light.ts`, Rost und Flammen in `light.css`.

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
| Rippchen | Rippchen | Mais, Gurke, Tomate, Salat |
| Maiskolben | Mais | Butter, Käse, Zwiebel, Paprika |
| Hähnchenkeule | Keule | Salat, Tomate, Gurke, Zitrone, Mais |
| Döner | Fladenbrot, Fleisch | Salat, Tomate, Zwiebel, Gurke |
| Quesadilla | Fladen | Käse, Gemüse |
| Flammkuchen | Teig | Crème fraîche, Zwiebel, Pilz, Zucchini, Tomate |
| Waffel | Waffel | Eis, Obst |
| Bratapfel | Apfel | Nüsse, Beeren, Eis, Marshmallow |
| Schoko-Banane | Banane | Schokolade, Beeren, Nüsse, Marshmallow |
| Gefüllte Paprika | Paprika | Reis, Gemüse, Käse |
| Lachs | Lachs | Zitrone, Gurke, Tomate, Salat, Mais |
| Stockbrot | Teig am Stock | Käse, Tomate, Gurke, Zwiebel, Soße als Dip |

Welche Zutaten dazukommen, wechselt jede Runde. Süßes bekommt Zimt, Kokos oder Zuckersterne und Schokosoße, Honig oder
Beerensoße, alles andere Salz, Kräuter, Chili oder Curry und Ketchup, Senf, Joghurt- oder Kräutersoße.

Neues Gericht: hinten an `RECIPES` anfügen und Schritte in `createSteps` (`logic.ts`), Name in `NAMES` (`index.ts`),
Zeichnung in `dish.ts`, neue Zutaten in `src/art/food.ts` und geschnitten in `src/art/cuts.ts`. Der Server nimmt Stufen bis 50 an
(`server/stars.ts`).

## Entscheidungen

- **Das Kind wählt, die Tiere essen nur.** Früher bestellten Gäste, das ist auf Wunsch weggefallen.
- **Auf dem Gericht liegt alles geschnitten**, nie das Bild vom Zutatentisch. Ganze Tomaten auf der Pizza sahen unecht aus.
- **Feuer macht nur Tapsi.** Das Kind legt nach, fächelt oder dreht Knöpfe, ein Streichholz bekommt es nie in die Hand.
- **Kein Grill ist besser.** Die Wahl ändert Aussehen und Effekte, nicht den Ablauf.
- **Geschnitten wird mit einem bunten Kindermesser.** Was auf dem Teller frisch dazukommt, hat Tapsi schon vorbereitet, sonst
  würde die Runde zu lang. Auf der freien Grillwiese ist alles schon geschnitten.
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
- **Auch Würstchen.** Deshalb sind Schwein und Küken keine Gäste. Bei der Hähnchenkeule fehlen auch Hahn, Ente und Eule.
- **Nur das nächste fertige Stück hüpft**, die anderen dampfen. Sonst hüpft der ganze Grill und die Hand geht darin unter.
- **Tapsi grillt mit Kochmütze** und schaut zu. Die Gäste kommen nacheinander an den Tisch.
- **Freie Grillwiese:** Gericht erfinden. Alles, auch Schokosoße auf Fisch, stapelt sich zu einem Turm mit höchstens
  neun Schichten. Zwei Gäste sitzen dabei, nach zwei Tellern kommt ein neuer.
