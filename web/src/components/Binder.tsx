import { GameButton, GameConfirm, GameModal } from "@freegamestore/games";
import { useState } from "react";
import type { Kind } from "../lib/artists";
import { CARDS } from "../lib/cards";
import { MISSES, SET } from "../lib/quiz";
import { ArtistCard, MissingCard } from "./ArtistCard";
import { CardDetail } from "./CardDetail";
import { CardPicture } from "./CardPicture";
import { PhotoCredit } from "./PhotoCredit";

type Tab = Kind | "all" | "member";

const TABS: readonly { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "member", label: "Members" },
  { id: "girl", label: "Girl groups" },
  { id: "boy", label: "Boy groups" },
  { id: "solo", label: "Soloists" },
  { id: "mixed", label: "Mixed" },
];

const VIEWS = [
  { id: "grid", label: "Grid" },
  { id: "list", label: "List" },
] as const;

export type View = (typeof VIEWS)[number]["id"];

const PILL = "min-h-11 cursor-pointer rounded-full border-2 border-ink px-4 text-sm font-bold aria-pressed:bg-ink aria-pressed:text-panel";

interface Props {
  cards: readonly string[];
  view: View;
  onView: (view: View) => void;
  onClose: () => void;
  onReset: () => void;
}

export function Binder({ cards, view, onView, onClose, onReset }: Props) {
  const [tab, setTab] = useState<Tab>("all");
  const [asking, setAsking] = useState(false);
  /** The place, among the player's cards on this tab, of the one shown full screen. */
  const [open, setOpen] = useState<number | null>(null);
  const [credits, setCredits] = useState(false);
  const shown = CARDS.filter((card) => tab === "all" || (tab === "member" ? card.member : card.kind === tab));
  const owned = CARDS.filter((card) => cards.includes(card.id));
  const mine = shown.filter((card) => owned.includes(card));
  // Only of cards the player has: the others are still a surprise.
  const credited = owned.flatMap(({ id, name, photo }) => (photo ? [{ id, name, credit: photo.credit }] : []));
  return (
    <section aria-label="Your binder" className="absolute inset-0 z-10 overflow-y-auto overscroll-contain bg-panel p-4 text-ink">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Your binder</h2>
            <p className="text-sm">
              {cards.length} of {CARDS.length} cards
            </p>
          </div>
          <GameButton size="sm" onClick={onClose}>
            Back to quiz
          </GameButton>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-line">
          {/* dynamic: width follows the number of cards */}
          <div className="h-full bg-accent" style={{ width: `${(cards.length / CARDS.length) * 100}%` }} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {VIEWS.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => onView(id)} className={PILL}>
              {label}
            </button>
          ))}
          {mine.length > 0 && (
            <GameButton size="sm" onClick={() => setOpen(0)}>
              Swipe full screen
            </GameButton>
          )}
        </div>
        <div className="my-4 flex flex-wrap gap-2 border-t-2 border-line pt-4">
          {TABS.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={PILL}>
              {label}
            </button>
          ))}
        </div>
        {view === "grid" ? (
          <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:grid-cols-5">
            {mine.map((card, place) => (
              <ArtistCard key={card.id} card={card} onOpen={() => setOpen(place)} />
            ))}
            {Array.from({ length: shown.length - mine.length }, (_, i) => (
              <MissingCard key={i} />
            ))}
          </div>
        ) : mine.length > 0 ? (
          <ul className="space-y-2">
            {mine.map((card, place) => (
              <li key={card.id}>
                <button
                  type="button"
                  onClick={() => setOpen(place)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-ink p-2 text-left"
                >
                  <span className="flex size-16 shrink-0 flex-col overflow-hidden rounded-lg">
                    <CardPicture card={card} />
                  </span>
                  <span className="min-w-0 text-sm leading-snug">
                    <b className="block font-display text-lg leading-tight wrap-anywhere">{card.name}</b>
                    {card.lines[0]}
                    <br />
                    {card.lines[1]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center">
            You have no cards here yet. A set of {SET} questions with at most {MISSES} wrong wins one.
          </p>
        )}
        <p className="my-4 text-sm text-muted">Tap a card to see it full screen, then swipe to the next one. Your binder is saved in this browser only.</p>
        <div className="flex flex-wrap gap-2">
          {credited.length > 0 && (
            <GameButton size="sm" variant="secondary" onClick={() => setCredits(true)}>
              Photo credits
            </GameButton>
          )}
          {cards.length > 0 && (
            <GameButton size="sm" variant="danger" onClick={() => setAsking(true)}>
              Empty my binder
            </GameButton>
          )}
        </div>
      </div>
      <GameConfirm
        open={asking}
        title="Empty your binder?"
        message="This removes every card and sets your score back to 0."
        confirmLabel="Remove all cards"
        cancelLabel="Keep my cards"
        variant="danger"
        onConfirm={() => {
          setAsking(false);
          onReset();
        }}
        onCancel={() => setAsking(false)}
      />
      {open !== null && <CardDetail cards={mine} start={open} onClose={() => setOpen(null)} />}
      <GameModal open={credits} onClose={() => setCredits(false)} title="Photo credits">
        <ul className="space-y-3 text-xs text-ink select-text">
          {credited.map(({ id, name, credit }) => (
            <li key={id}>
              <b className="block text-sm">{name}</b>
              <PhotoCredit credit={credit} />
            </li>
          ))}
        </ul>
      </GameModal>
    </section>
  );
}
