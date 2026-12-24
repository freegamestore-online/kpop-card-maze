# K-pop Card Maze

Answer K-pop questions and collect cards of groups, their members and soloists, all from acts that debuted in 2010 or later. The number of cards is the score. Questions come in sets of 15 with 10 seconds for each: at most 3 wrong wins a card, and every right answer earns points. Players can choose a category, such as new bands or songs, and swap two questions in each set. Points turn into coins, play money for a shop with made-up light sticks and albums. An unofficial fan game.

The questions are in `web/src/lib/questions.ts`. The categories and the rules for winning cards are in `web/src/lib/quiz.ts`. The cards are put together in `web/src/lib/cards.ts` from the acts in `artists.ts` and the members in `members.ts`. The shop's prices are in `web/src/lib/shop.ts` and its drawings in `web/src/components/ShopArt.tsx`; keep them original, not copies of real light sticks, logos or covers.

Card photos keep their own licenses: see `web/src/photos/README.md`.
