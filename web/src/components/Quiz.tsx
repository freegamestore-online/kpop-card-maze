import { Confetti, GameButton, GameModal, useGameSounds } from "@freegamestore/games";
import { useEffect, useRef, useState } from "react";
import { CARDS, findCard } from "../lib/cards";
import type { Question } from "../lib/questions";
import { answer, CATEGORIES, findQuestion, LIMIT, MISSES, NEW_ROUND, openCategory, POINTS, type Round, type Save, SET, shuffle, skip, start } from "../lib/quiz";
import { ArtistCard } from "./ArtistCard";
import { Binder, type View } from "./Binder";
import { Clock } from "./Clock";
import { Shop } from "./Shop";

interface Turn {
  question: Question;
  options: string[];
  /** Set once the question is over: answered, or out of time. */
  over: Outcome | null;
}

interface Outcome {
  /** The answer the player tapped, or null if there is none. */
  choice: string | null;
  /** The set, with this answer in it. */
  round: Round;
  /** This was the last question of the set. */
  ended: boolean;
  /** The id of the card the set won. */
  card: string | null;
}

function deal(save: Save): Turn {
  const text = save.now[save.category];
  const question = text && findQuestion(text);
  if (!question) throw new Error(`Unknown question: ${text}`);
  return { question, options: shuffle([question.right, ...question.wrong]), over: null };
}

const CHIP = "flex min-h-11 items-center gap-1.5 rounded-full border-2 px-3 text-sm font-bold short:min-h-9";
const CHIP_BUTTON = `${CHIP} cursor-pointer touch-manipulation border-ink active:scale-[0.98]`;

export function Quiz({ save, setSave }: { save: Save; setSave: (save: Save) => void }) {
  /** The question on screen, or null while the quiz waits for the player to start. */
  const [turn, setTurn] = useState(() => (save.due === null ? null : deal(save)));
  /** What covers the quiz between questions. */
  const [page, setPage] = useState<"binder" | "shop" | null>(null);
  const [view, setView] = useState<View>("grid");
  const [picking, setPicking] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  /** Holds the button that brings the next question. */
  const go = useRef<HTMLDivElement>(null);
  const sounds = useGameSounds();
  /** While a question is open, everything that could cover it is out of reach, and its clock never stops. */
  const open = turn !== null && turn.over === null;
  const over = turn?.over ?? null;
  const won = over?.card ? findCard(over.card) : undefined;
  const round = over?.round ?? save.round ?? NEW_ROUND;
  const asked = round.right + round.wrong;
  const category = CATEGORIES.find((c) => c.id === save.category)?.label;

  function finish(choice: string | null) {
    if (!turn || turn.over) return;
    const { save: next, ...outcome } = answer(save, turn.question, choice);
    setSave(next);
    setTurn({ ...turn, over: { choice, ...outcome } });
    if (outcome.card) sounds.playLevelUp();
    else if (choice === turn.question.right) sounds.playScore();
    else sounds.playError();
  }

  /** A tap that lands after the time is up comes too late, even if the clock hasn't noticed yet. */
  const choose = (option: string) => finish(save.due !== null && Date.now() < save.due ? option : null);

  function show(next: Save) {
    setSave(next);
    setTurn(deal(next));
  }

  const pass = () => turn && open && round.skips > 0 && show(skip(save, turn.question));

  useEffect(() => {
    if (!turn || !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const option = turn.options[Number(e.key) - 1];
      if (option) choose(option);
      else if (e.key.toLowerCase() === "s") pass();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  // Enter should start the quiz, and go on once a question is over, unless the player is in a panel of the top bar.
  useEffect(() => {
    const at = document.activeElement;
    if (!open && (at === document.body || stage.current?.contains(at))) go.current?.querySelector("button")?.focus();
  }, [open]);

  // On a screen that is too short for everything, a new question starts at the top.
  useEffect(() => {
    if (stage.current) stage.current.scrollTop = 0;
  }, [turn?.question]);

  // Nothing here may shrink below its own text: what doesn't fit makes the stage scroll.
  return (
    <div className="absolute inset-0 overflow-hidden bg-stage">
      {over?.card && <Confetti />}
      <div ref={stage} className="absolute inset-0 flex overflow-y-auto overscroll-contain p-3 short:p-2 sm:p-5">
        <div className="relative m-auto grid min-h-[min(100svh-6rem,46rem)] w-full max-w-xl grid-rows-[auto_1fr_auto_auto] gap-2.5 short:min-h-0 short:gap-2 landscape:min-h-[min(100svh-6rem,28rem)] landscape:max-w-5xl landscape:grid-cols-2 landscape:grid-rows-[auto_1fr_auto] landscape:gap-x-4">
          <div className="flex min-h-11 items-center justify-between gap-3">
            <Progress place={over ? asked : asked + 1} misses={MISSES - round.wrong} />
            {!open && (
              <div className="flex gap-1.5">
                <PageButton label="Binder" icon="M5 4h13a1 1 0 011 1v14a1 1 0 01-1 1H5zM9 4v16M12.5 9H16" onClick={() => setPage("binder")} />
                <PageButton label="Shop" icon="M5 9h14l-1 11H6zM9 11V7a3 3 0 016 0v4" onClick={() => setPage("shop")} />
              </div>
            )}
          </div>

          <div className="flex flex-col rounded-2xl border-2 border-ink bg-panel p-2 text-ink short:p-1.5">
            <div className="flex shrink-0 items-center justify-between gap-2">
              {open ? (
                <span className={`${CHIP} border-transparent`}>{category}</span>
              ) : (
                <button type="button" onClick={() => setPicking(true)} className={CHIP_BUTTON}>
                  <span className="sr-only">Category: </span>
                  {category}
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-3">
                    <path d="M5 9l7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              )}
              {open && save.due !== null && <Clock due={save.due} onOut={() => finish(null)} />}
              {open && (
                <button type="button" disabled={round.skips === 0} onClick={pass} className={`${CHIP_BUTTON} disabled:cursor-default disabled:border-line disabled:text-muted`}>
                  Skip ({round.skips})
                </button>
              )}
            </div>
            <h2 className="flex flex-1 items-center justify-center px-2 py-1 text-center font-display text-lg leading-tight font-extrabold text-balance min-[380px]:text-xl sm:text-2xl landscape:text-base sm:landscape:text-lg lg:landscape:text-3xl">
              {headline(turn, save.round !== null)}
            </h2>
          </div>

          <div className="min-w-0 landscape:col-start-2 landscape:row-span-3 landscape:row-start-1 landscape:self-center">
            {!turn ? (
              <div ref={go} className={PANE}>
                <GameButton size="lg" onClick={() => show(start(save))}>
                  {save.round ? "Go on" : "Start"}
                </GameButton>
              </div>
            ) : over?.ended ? (
              <div className={PANE}>
                {won && (
                  <div className={`shrink-0 ${won.member ? "w-32 short:w-20" : "w-1/2"}`}>
                    <ArtistCard card={won} />
                  </div>
                )}
                <p className="min-w-0 font-display text-xl leading-tight font-extrabold text-balance wrap-anywhere">
                  {won ? `You won the ${won.name} card!` : round.wrong > MISSES ? `No card this time: ${round.wrong} were wrong.` : "You did it, and you already have every card."}
                  <span className="mt-2 block font-sans text-base font-bold">+{round.right * POINTS} points</span>
                </p>
              </div>
            ) : (
              <div className="grid gap-2 short:gap-1.5 lg:gap-3">
                {(over && over.choice === null ? [turn.question.right] : turn.options).map((option, i) => (
                  <Answer
                    key={option}
                    place={i + 1}
                    text={option}
                    state={!over ? "open" : option === turn.question.right ? "right" : option === over.choice ? "wrong" : "other"}
                    onClick={() => choose(option)}
                  />
                ))}
              </div>
            )}
          </div>

          <div
            ref={turn ? go : undefined}
            className="flex min-h-22 items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-panel px-3 py-2 text-sm leading-snug text-ink landscape:min-h-16 lg:landscape:min-h-22 short:min-h-11 short:py-1"
          >
            <p role="status" className="min-w-0">
              {turn && over ? (
                <>
                  <b className="block text-base">{over.choice === turn.question.right ? "Right!" : `It was ${turn.question.right}.`}</b>
                  {turn.question.note ?? (over.ended ? `You have ${save.points} points for the shop.` : chances(round.wrong))}
                </>
              ) : turn || save.round ? (
                chances(round.wrong)
              ) : (
                `Every right answer earns ${POINTS} points. You have ${save.points}.`
              )}
            </p>
            {over && <GameButton onClick={() => show(start(save))}>{over.ended ? "New set" : "Next"}</GameButton>}
          </div>
        </div>
      </div>

      <GameModal open={picking} onClose={() => setPicking(false)} title="Pick your questions">
        <div className="grid grid-cols-2 gap-2 text-ink">
          {CATEGORIES.map(({ id, label, hint }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === save.category}
              onClick={() => {
                setPicking(false);
                setSave(openCategory(save, id));
              }}
              className="min-h-16 cursor-pointer touch-manipulation rounded-xl border-2 border-ink px-3 py-2 text-left leading-tight active:scale-[0.98] aria-pressed:bg-ink aria-pressed:text-panel"
            >
              <b className="block text-base">{label}</b>
              <span className="text-xs">{hint}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-ink">Every category can win you all {CARDS.length} cards. A set you have started goes on when you switch.</p>
      </GameModal>

      {page === "binder" && (
        <Binder cards={save.cards} view={view} onView={setView} onClose={() => setPage(null)} onReset={() => setSave({ ...save, cards: [] })} />
      )}
      {page === "shop" && <Shop save={save} setSave={setSave} onClose={() => setPage(null)} />}
    </div>
  );
}

/** Small enough that a few of these fit beside the hearts on the narrowest phones. */
function PageButton({ label, icon, onClick }: { label: string; icon: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 w-12 cursor-pointer touch-manipulation flex-col items-center justify-center rounded-xl border-2 border-ink bg-panel text-[11px] leading-none font-bold text-ink active:scale-[0.98] sm:w-auto sm:flex-row sm:gap-1.5 sm:px-3 sm:text-sm"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2">
        <path d={icon} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </button>
  );
}

const PANE = "flex min-h-54 items-center justify-center gap-4 rounded-2xl border-2 border-ink bg-panel p-3 text-ink short:min-h-0";

function headline(turn: Turn | null, going: boolean): string {
  if (!turn) return going ? "Your set is waiting for you." : `${SET} questions, ${LIMIT / 1000} seconds each. Miss ${MISSES} at most to win a card.`;
  if (turn.over?.ended) return `${turn.over.round.right} of ${SET} right`;
  return turn.over?.choice === null ? "Time's up!" : turn.question.text;
}

function chances(wrong: number): string {
  if (wrong > MISSES) return "No card this time, but right answers still earn points.";
  if (wrong === MISSES) return "One more miss and this set wins no card.";
  return `You can miss ${MISSES - wrong} more and still win the card.`;
}

function Progress({ place, misses }: { place: number; misses: number }) {
  return (
    <div
      role="img"
      aria-label={`Question ${place} of ${SET}, ${misses === 1 ? "1 miss" : `${Math.max(0, misses)} misses`} left`}
      className="flex items-center gap-0.5 rounded-full border-2 border-ink bg-panel px-2.5 py-1 text-ink sm:gap-1 sm:px-3"
    >
      <b className="mr-1 text-lg tabular-nums">
        {place}/{SET}
      </b>
      {Array.from({ length: MISSES }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" aria-hidden="true" className={`size-5 stroke-2 sm:size-6 ${i < misses ? "fill-accent stroke-accent" : "fill-line stroke-muted"}`}>
          <path d="M12 20.5C5 15 3 12 3 8.5a4.7 4.7 0 019-2 4.7 4.7 0 019 2c0 3.5-2 6.5-9 12z" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
}

const LOOK = {
  open: { button: "cursor-pointer border-ink active:scale-[0.98]", badge: "bg-key text-key-ink", icon: null },
  right: { button: "border-success ring-2 ring-success", badge: "bg-success text-paper", icon: "M5 13l5 5 9-11" },
  wrong: { button: "border-danger ring-2 ring-danger", badge: "bg-danger text-paper", icon: "M6 6l12 12M18 6L6 18" },
  other: { button: "border-line", badge: "bg-line text-ink", icon: null },
} as const;

function Answer({ place, text, state, onClick }: { place: number; text: string; state: keyof typeof LOOK; onClick: () => void }) {
  const { button, badge, icon } = LOOK[state];
  return (
    <button
      type="button"
      disabled={state !== "open"}
      onClick={onClick}
      className={`flex min-h-12 w-full touch-manipulation items-center gap-3 rounded-xl border-2 bg-panel px-3 py-1.5 text-left text-base leading-tight font-bold short:min-h-11 short:py-1 lg:min-h-16 lg:text-xl ${state === "other" ? "text-muted" : "text-ink"} ${button}`}
    >
      <span aria-hidden="true" className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm ${badge}`}>
        {icon ? (
          <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-3">
            <path d={icon} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          place
        )}
      </span>
      <span className="min-w-0">{text}</span>
      {state === "right" && <span className="sr-only">(right answer)</span>}
      {state === "wrong" && <span className="sr-only">(your answer, wrong)</span>}
    </button>
  );
}
