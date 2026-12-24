import { GameShell, GameTopbar } from "@freegamestore/games";
import { useEffect, useState } from "react";
import { Quiz } from "./components/Quiz";
import { CARDS } from "./lib/cards";
import { LIMIT, MISSES, POINTS, SET, SKIPS } from "./lib/quiz";
import { loadSave, storeSave } from "./lib/save";
import { RATE } from "./lib/shop";

export default function App() {
  const [save, setSave] = useState(loadSave);
  useEffect(() => storeSave(save), [save]);

  return (
    <GameShell
      topbar={
        <GameTopbar
          title="K-pop Card Maze"
          stats={[{ label: "Cards", value: <Score cards={save.cards.length} />, accent: true }]}
          rules={
            <div className="space-y-3">
              <p>
                Play sets of {SET} questions. Get at most {MISSES} wrong and the set wins you a card of a group, a soloist or one member. Every right answer earns {POINTS} points, with or without a card.
              </p>
              <p>You have {LIMIT / 1000} seconds for each question. Then it goes away and counts as wrong. The clock runs on while you read this or leave the page.</p>
              <p>You can skip {SKIPS} questions in each set. You get another one instead, so a set always has {SET} answers.</p>
              <p>
                In the shop, {RATE} points make a coin, and coins buy light sticks and albums. Coins are play money: they can only be earned here, never bought.
              </p>
              <p>Between questions, open your binder or the shop, or tap the category to choose new bands, songs, members and more.</p>
              <p>Your score is the number of cards you have, out of {CARDS.length}. The questions get harder as it grows, and you never lose a card.</p>
              <p>On a keyboard, press 1 to 4 to answer, S to skip and Enter to go on.</p>
            </div>
          }
          about={
            <p>
              An unofficial fan game, free on{" "}
              <a className="text-accent underline" href="https://freegamestore.online">
                FreeGameStore
              </a>
              . It is not connected to any artist or label. Card photos come from Wikimedia Commons; the credits and licenses of your cards are in the binder, under Photo credits.
            </p>
          }
        />
      }
    >
      <Quiz save={save} setSave={setSave} />
    </GameShell>
  );
}

function Score({ cards }: { cards: number }) {
  return (
    <span role="img" aria-label={`${cards} of ${CARDS.length} cards collected`} className="inline-flex items-center gap-1">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2">
        <path d="M9 3h10a1 1 0 011 1v14a1 1 0 01-1 1H9a1 1 0 01-1-1V4a1 1 0 011-1zM5 6v15h11" strokeLinejoin="round" />
      </svg>
      {cards}/{CARDS.length}
    </span>
  );
}
