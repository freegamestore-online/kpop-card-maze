import { GameButton, GameModal, GameShell, GameTopbar, useGameSounds } from "@freegamestore/games";
import { useEffect, useRef, useState } from "react";
import { ArtistCard } from "./components/ArtistCard";
import { Binder } from "./components/Binder";
import { MazeCanvas } from "./components/MazeCanvas";
import { ARTISTS } from "./lib/artists";
import { STAR } from "./lib/draw";
import { Engine } from "./lib/engine";
import { type Dir, routeToExit } from "./lib/maze";
import { drawCards, loadSave, type Save, storeSave } from "./lib/save";

const KEYS: Record<string, Dir> = {
  ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3,
  w: 0, d: 1, s: 2, a: 3, W: 0, D: 1, S: 2, A: 3,
};
const PAD = [
  { dir: 0, label: "Move up", place: "col-start-2 row-start-1", turn: "" },
  { dir: 3, label: "Move left", place: "col-start-1 row-start-2", turn: "-rotate-90" },
  { dir: 2, label: "Move down", place: "col-start-2 row-start-2", turn: "rotate-180" },
  { dir: 1, label: "Move right", place: "col-start-3 row-start-2", turn: "rotate-90" },
] as const;

export default function App() {
  const [save, setSave] = useState<Save>(loadSave);
  const [engine] = useState(() => new Engine(save.level));
  const [stars, setStars] = useState(0);

  function restart() {
    engine.restart();
    setStars(0);
  }

  return (
    <GameShell
      topbar={
        <GameTopbar
          title="K-pop Card Maze"
          stats={[
            { label: "Maze", value: save.level },
            { label: "Cards", value: `${save.cards.length}/${ARTISTS.length}`, accent: true },
          ]}
          onRestart={restart}
          rules={
            <div className="space-y-3">
              <p>Guide the light stick through the maze to the stage. Reaching it wins a new artist card.</p>
              <p>Every star you grab on the way adds one more card, so you can win up to four in one maze.</p>
              <p>Use the arrow keys, WASD, the arrow buttons, or swipe on the maze. You run until the path splits.</p>
            </div>
          }
          about={
            <p>
              An unofficial fan game with original card art, free on{" "}
              <a className="text-accent underline" href="https://freegamestore.online">
                FreeGameStore
              </a>
              . It is not connected to any artist or label.
            </p>
          }
        />
      }
    >
      <Play engine={engine} save={save} setSave={setSave} stars={stars} setStars={setStars} />
    </GameShell>
  );
}

interface PlayProps {
  engine: Engine;
  save: Save;
  setSave: (save: Save) => void;
  stars: number;
  setStars: (stars: number) => void;
}

function Play({ engine, save, setSave, stars, setStars }: PlayProps) {
  const [won, setWon] = useState<string[] | null>(null);
  const [binder, setBinder] = useState(false);
  const sounds = useGameSounds();
  const blocked = won !== null || binder;

  function update(next: Save) {
    storeSave(next);
    setSave(next);
  }

  // The engine calls these from the frame loop, so they must see current state.
  const handlers = useRef({ star: (_: number) => {}, win: (_: number) => {} });
  useEffect(() => {
    handlers.current = {
      star: (count) => {
        setStars(count);
        sounds.playScore();
      },
      win: (count) => {
        const cards = drawCards(save.cards, count);
        setWon(cards);
        update({ level: save.level + 1, cards: [...save.cards, ...cards] });
        sounds.playLevelUp();
      },
    };
  });
  useEffect(() => {
    engine.onStar = (n) => handlers.current.star(n);
    engine.onWin = (n) => handlers.current.win(n);
  }, [engine]);

  useEffect(() => {
    if (blocked) return;
    const down = (e: KeyboardEvent) => {
      const dir = KEYS[e.key];
      if (dir === undefined || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (e.repeat) return;
      engine.held = dir;
      engine.go(dir);
    };
    const release = () => {
      engine.held = null;
    };
    const up = (e: KeyboardEvent) => {
      if (KEYS[e.key] === engine.held) release();
    };
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", release);
    return () => {
      release();
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", release);
    };
  }, [engine, blocked]);

  function nextMaze() {
    engine.load(save.level);
    setStars(0);
    setWon(null);
  }

  const complete = save.cards.length === ARTISTS.length;
  return (
    <div className="absolute inset-0 flex flex-col items-center gap-4 bg-stage p-4 landscape:flex-row landscape:justify-center landscape:gap-6">
      <div className="flex min-h-0 w-full min-w-0 flex-1 items-center justify-center self-stretch p-1.5 landscape:w-auto">
        <div className="flex size-full items-center justify-center landscape:justify-end">
          <MazeCanvas engine={engine} paused={blocked} />
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-center gap-3 landscape:w-52 lg:landscape:w-80 lg:landscape:gap-6">
        <div role="img" aria-label={`${stars} of 3 stars`} className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={`size-8 stroke-key-ink stroke-2 lg:size-11 ${i < stars ? "fill-key" : "fill-key/25"}`}
            >
              <path d={STAR} />
            </svg>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {PAD.map(({ dir, label, place, turn }) => (
            <button
              key={dir}
              type="button"
              aria-label={label}
              onClick={() => engine.go(dir)}
              className={`${place} flex h-11 w-14 cursor-pointer touch-manipulation items-center justify-center rounded-xl border-2 border-key-ink bg-key text-key-ink active:scale-95 lg:h-14 lg:w-18`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-6 fill-current ${turn}`}>
                <path d="M12 4l9 14H3z" />
              </svg>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <GameButton size="sm" variant="secondary" onClick={() => { engine.hint = routeToExit(engine.maze, engine.cell); }}>
            Hint
          </GameButton>
          <GameButton size="sm" onClick={() => setBinder(true)}>
            Binder
          </GameButton>
        </div>
      </div>

      {binder && (
        <Binder
          cards={save.cards}
          onClose={() => setBinder(false)}
          onReset={() => {
            update({ level: 1, cards: [] });
            engine.load(1);
            setStars(0);
          }}
        />
      )}
      <GameModal
        open={won !== null}
        onClose={nextMaze}
        title={complete ? "Binder complete!" : won?.length === 1 ? "You won a card!" : `You won ${won?.length ?? 0} cards!`}
      >
        <p className="mb-3 text-sm">
          {complete
            ? `You have all ${ARTISTS.length} cards. You can keep playing the mazes.`
            : stars === 3
              ? "You grabbed every star."
              : `You grabbed ${stars} of 3 stars. Each one is worth an extra card.`}
        </p>
        <div className="mb-4 flex max-h-[50svh] flex-wrap justify-center gap-3 overflow-y-auto">
          {won?.map((name) => (
            <div key={name} className="w-28">
              <ArtistCard index={ARTISTS.findIndex((a) => a.name === name)} owned />
            </div>
          ))}
        </div>
        <GameButton block onClick={nextMaze}>
          Next maze
        </GameButton>
      </GameModal>
    </div>
  );
}
