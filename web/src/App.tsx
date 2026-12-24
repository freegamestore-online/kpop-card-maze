import { GameShell, GameTopbar } from "@freegamestore/games";
import { useEffect, useState } from "react";
import { Quiz } from "./components/Quiz";
import { ARTISTS } from "./lib/artists";
import { loadSave, storeSave } from "./lib/save";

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
              <p>Pick the right answer to each K-pop question. Three right answers in a row win an artist card.</p>
              <p>Keep the streak going and every right answer after that wins another card. A wrong answer ends the streak, but you never lose a card.</p>
              <p>Tap the category above the question to choose new bands, old bands, songs and more.</p>
              <p>Tap Skip to pass on a question. A skip never wins a card, and it takes one star off your streak.</p>
              <p>The number of cards you have is your score, out of {ARTISTS.length}. The questions get harder as it grows.</p>
              <p>On a keyboard, press 1 to 4 to answer, S to skip and Enter to go on.</p>
            </div>
          }
          about={
            <p>
              An unofficial fan game, free on{" "}
              <a className="text-accent underline" href="https://freegamestore.online">
                FreeGameStore
              </a>
              . It is not connected to any artist or label. Card photos come from Wikimedia Commons; their credits and licenses are in the binder, under Photo credits.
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
    <span role="img" aria-label={`${cards} of ${ARTISTS.length} cards collected`} className="inline-flex items-center gap-1">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2">
        <path d="M9 3h10a1 1 0 011 1v14a1 1 0 01-1 1H9a1 1 0 01-1-1V4a1 1 0 011-1zM5 6v15h11" strokeLinejoin="round" />
      </svg>
      {cards}/{ARTISTS.length}
    </span>
  );
}
