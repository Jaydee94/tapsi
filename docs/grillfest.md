# Tapsis Grillfest

Ein Tier kommt an den Grill und bestellt ein Gericht. Das Kind grillt die Zutaten und kocht das Rezept nach.
Die Stufen stehen in [Spiele](spiele.md#tapsis-grillfest), die Zahlen dazu in `src/games/grill/logic.ts`.

## Ablauf

1. **Grill:** Die Bildblase zeigt das Gericht und was dafür auf den Grill muss. Auflegen, brutzeln, wenden, brutzeln,
   herunternehmen.
2. **Teller:** Die Rezeptkarte zeigt alle Schritte. Zutaten, Gewürz und Soße kommen in dieser Reihenfolge dazu.
3. **Gast:** Teller antippen oder hinziehen, der Gast isst und freut sich.

## Gerichte

| Gericht | Vom Grill | Frisch dazu | Wer es liebt |
|---|---|---|---|
| Hotdog | Würstchen | Brötchen, Käse, Tomate | Hund |
| Burger | Bratling oder Fisch | Brötchen, Käse, Tomate | Hund, Katze |
| Grillspieß | Paprika, Pilz, Tomate, Mais | | Hase, Eule |
| Pizza | Teig | Käse, Gemüse | Maus, Frosch, Hase |
| Käsetoast | Brot | Käse, Gemüse | Maus |
| Taco | Fladen | Mais oder Pilz, Käse, Tomate | Eule, Frosch |
| Grillteller | Fisch, Gemüse | | Katze |

Neues Gericht: Schritte in `createSteps` und Lieblingstier in `FAVORITES` (`logic.ts`), Zeichnung in `dish.ts`,
neue Zutaten in `src/art/food.ts`.

## Entscheidungen

- **Würzen, wenden und Soße gehören zu jedem Gericht**, in jedem Alter. Leichter wird es durch weniger Zutaten und
  weniger Auswahl.
- **Immer in Reihenfolge.** Eine andere Zutat hüpft nur, und die Karte zeigt, was dran ist. Nichts geht kaputt.
- **Anderes Gewürz oder andere Soße geht.** Der Gast reagiert lustig, danach ist nur dieser eine Schritt noch einmal
  dran. Chili lässt jeden Feuer spucken, auch wenn es bestellt war.
- **Auf den Grill kommt nur, was ein Gast braucht**, sonst wäre der Grill irgendwann voll.
- **Bekleckert:** Nach dem Essen ist Soße im Gesicht. Der Gast bleibt 3 Sekunden länger sitzen, damit das Kind sie
  abwischen kann, muss es aber nicht. Gerichte ab 6 Schritten machen einen Rülpser.
- **Antippen reicht immer.** Alles außer Gewürz und Soße lässt sich auch ziehen, daneben gleitet es zurück.
- **Kamera:** Der Grill steht groß im Bild, danach schwenkt sie zum Teller, fährt zum Gast hoch und zurück. Der Tisch
  zeigt immer nur, was gerade dran ist.
- **Hilfe ohne Worte:** Eine Hand tippt auf den nächsten Schritt, beim ersten Gast nach 2 Sekunden, danach nach 5.
- **Zu lange auf dem Grill:** Es qualmt, Tapsi wedelt den Rauch weg, das Essen bleibt gut. Mit 3 Jahren kleiner Rauch.
- **Flammen** lodern ruhig auf dem Rost und schlagen beim Auflegen und Wenden kurz hoch.
- **Rauch:** feine Schwaden über dem Grill, eine Wolke beim Auflegen und Wenden, dunkler Qualm bei zu langem Liegen.
- **Töne:** Brutzeln, Knistern, Klingeln (fertig), Schwung, Schmatzen, Fauchen bei Chili. Alles in `src/audio.ts`
  erzeugt, ohne Dateien.
- **Auch Würstchen.** Deshalb sind Schwein und Küken keine Gäste.
- **Mehrere Gäste ab 6:** Man darf für alle zugleich grillen. Wessen Zutaten zuerst fertig sind, der ist dran.
  Niemand wird ungeduldig, es gibt keine Uhr und keine Balken.
- **Freie Grillwiese:** Alles einzeln grillen, Gewürz und Soße sind freiwillig, jeder schmeckt es.
