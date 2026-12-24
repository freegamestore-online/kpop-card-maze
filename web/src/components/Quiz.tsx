import { Confetti, GameButton, GameModal, useGameSounds } from "@freegamestore/games";
import { useEffect, useRef, useState } from "react";
import { ARTISTS } from "../lib/artists";
import type { Question } from "../lib/questions";
import { answer, CATEGORIES, type Category, findQuestion, openCategory, type Save, shuffle, skip, STREAK } from "../lib/quiz";
import { ArtistCard } from "./ArtistCard";
import { Binder, type View } from "./Binder";

interface Turn {
  question: Question;
  options: string[];
  /** The answer the player tapped, or null while the question is open. */
  choice: string | null;
  /** The card this answer won. */
  card: string | null;
}

function deal(save: Save): Turn {
  const text = save.now[save.category];
  const question = text && findQuestion(text);
  if (!question) throw new Error(`Unknown question: ${text}`);
  return { question, options: shuffle([question.right, ...question.wrong]), choice: null, card: null };
}

const STAR = "M12 2l3 6.6 7 .8-5.2 4.9 1.4 7L12 17.8 5.8 21.3l1.4-7L2 9.4l7-.8z";

const CHIP = "flex min-h-11 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border-2 border-ink px-3 text-sm font-bold active:scale-[0.98] short:min-h-9";

export function Quiz({ save, setSave }: { save: Save; setSave: (save: Save) => void }) {
  const [turn, setTurn] = useState(() => deal(save));
  const [binder, setBinder] = useState(false);
  const [view, setView] = useState<View>("grid");
  const [picking, setPicking] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const sounds = useGameSounds();
  const { question, options, choice, card } = turn;
  const answered = choice !== null;
  const complete = save.cards.length === ARTISTS.length;

  function choose(option: string) {
    if (answered) return;
    const result = answer(save, question, option);
    setSave(result.save);
    setTurn({ ...turn, choice: option, card: result.card });
    if (result.card) sounds.playLevelUp();
    else if (option === question.right) sounds.playScore();
    else sounds.playError();
  }

  /** Saves the change and shows the question that is waiting in it. */
  function goTo(next: Save) {
    setSave(next);
    setTurn(deal(next));
  }

  function pickCategory(category: Category) {
    setPicking(false);
    if (category !== save.category) goTo(openCategory(save, category));
  }

  useEffect(() => {
    if (answered || binder || picking) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const option = options[Number(e.key) - 1];
      if (option) choose(option);
      else if (e.key.toLowerCase() === "s") goTo(skip(save, question));
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  // The tapped answer is disabled now, so Enter should go on to the next question.
  useEffect(() => {
    if (answered) foot.current?.querySelector("button")?.focus();
  }, [answered]);

  // On a screen that is too short for everything, a new question starts at the top.
  useEffect(() => {
    if (stage.current) stage.current.scrollTop = 0;
  }, [question]);

  // Nothing here may shrink below its own text: what doesn't fit makes the stage scroll.
  return (
    <div className="absolute inset-0 overflow-hidden bg-stage">
      {card && <Confetti />}
      <div ref={stage} className="absolute inset-0 flex overflow-y-auto overscroll-contain p-3 short:p-2 sm:p-5">
        <div className="relative m-auto grid min-h-[min(100svh-6rem,46rem)] w-full max-w-xl grid-rows-[auto_1fr_auto_auto] gap-2.5 short:min-h-0 short:gap-2 landscape:min-h-[min(100svh-6rem,28rem)] landscape:max-w-5xl landscape:grid-cols-2 landscape:grid-rows-[auto_1fr_auto] landscape:gap-x-4">
          <div className="flex items-center justify-between gap-3">
            <Streak count={save.streak} />
            <GameButton size="sm" onClick={() => setBinder(true)}>
              Binder
            </GameButton>
          </div>

          <div className="flex flex-col rounded-2xl border-2 border-ink bg-panel p-2 text-ink short:p-1.5">
            <div className="flex shrink-0 items-center justify-between gap-2">
              <button type="button" onClick={() => setPicking(true)} className={CHIP}>
                <span className="sr-only">Category: </span>
                {CATEGORIES.find((c) => c.id === save.category)?.label}
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-3">
                  <path d="M5 9l7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {!answered && (
                <button type="button" onClick={() => goTo(skip(save, question))} className={CHIP}>
                  Skip
                </button>
              )}
            </div>
            <h2 className="flex flex-1 items-center justify-center px-2 py-1 text-center font-display text-lg leading-tight font-extrabold text-balance min-[380px]:text-xl sm:text-2xl landscape:text-base sm:landscape:text-lg lg:landscape:text-3xl">
              {question.text}
            </h2>
          </div>

          <div className="min-w-0 landscape:col-start-2 landscape:row-span-3 landscape:row-start-1 landscape:self-center">
            {card ? (
              <div className="flex min-h-54 items-center justify-center gap-4 rounded-2xl border-2 border-ink bg-panel p-3 text-ink short:min-h-0">
                <div className="w-32 shrink-0 short:w-24">
                  <ArtistCard index={ARTISTS.findIndex((a) => a.name === card)} owned />
                </div>
                <p className="min-w-0 font-display text-xl leading-tight font-extrabold wrap-anywhere">
                  {complete ? "That was the last card. Your binder is full!" : `You won the ${card} card!`}
                </p>
              </div>
            ) : (
              <div className="grid gap-2 short:gap-1.5 lg:gap-3">
                {options.map((option, i) => (
                  <Answer
                    key={option}
                    place={i + 1}
                    text={option}
                    state={!answered ? "open" : option === question.right ? "right" : option === choice ? "wrong" : "other"}
                    onClick={() => choose(option)}
                  />
                ))}
              </div>
            )}
          </div>

          <div
            ref={foot}
            className="flex min-h-22 items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-panel px-3 py-2 text-sm leading-snug text-ink landscape:min-h-16 lg:landscape:min-h-22 short:min-h-11 short:py-1"
          >
            <p role="status" className="min-w-0">
              {answered ? (
                <>
                  <b className="block text-base">{choice === question.right ? "Right!" : `It was ${question.right}.`}</b>
                  {question.note ?? (choice === question.right ? toGo(save.streak, complete) : "Your streak starts again.")}
                </>
              ) : (
                toGo(save.streak, complete)
              )}
            </p>
            {answered && <GameButton onClick={() => setTurn(deal(save))}>Next</GameButton>}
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
              onClick={() => pickCategory(id)}
              className="min-h-16 cursor-pointer touch-manipulation rounded-xl border-2 border-ink px-3 py-2 text-left leading-tight active:scale-[0.98] aria-pressed:bg-ink aria-pressed:text-panel"
            >
              <b className="block text-base">{label}</b>
              <span className="text-xs">{hint}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-ink">Every category can win you all {ARTISTS.length} cards. Your cards and your streak stay when you switch.</p>
      </GameModal>

      {binder && (
        <Binder
          cards={save.cards}
          view={view}
          onView={setView}
          onClose={() => setBinder(false)}
          onReset={() => goTo({ ...save, cards: [], streak: 0 })}
        />
      )}
    </div>
  );
}

function toGo(streak: number, complete: boolean): string {
  if (complete) return "You have every card. Keep playing for the fun of it.";
  const left = STREAK - streak;
  if (left === STREAK) return `${left} right answers in a row win a card.`;
  if (left > 1) return `${left} more right answers in a row win a card.`;
  if (left === 1) return "One more right answer wins a card.";
  return "Your streak is on. Every right answer wins a card.";
}

function Streak({ count }: { count: number }) {
  return (
    <div role="img" aria-label={`${count} right in a row`} className="flex items-center gap-1 rounded-full border-2 border-ink bg-panel px-3 py-1 text-ink">
      {Array.from({ length: STREAK }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" aria-hidden="true" className={`size-7 stroke-2 ${i < count ? "fill-key stroke-key-ink" : "fill-line stroke-muted"}`}>
          <path d={STAR} strokeLinejoin="round" />
        </svg>
      ))}
      {count > STREAK && <b className="ml-1 text-lg">x{count}</b>}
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
