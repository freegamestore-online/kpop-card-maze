import { GameButton, GameConfirm, GameModal } from "@freegamestore/games";
import { useState } from "react";
import { ARTISTS, type Kind } from "../lib/artists";
import { CREDITS } from "../lib/credits";
import { removeAllOwnPhotos, useOwnPhotos } from "../lib/ownPhotos";
import { photoOf } from "../lib/photos";
import { ArtistCard } from "./ArtistCard";
import { CardDetail } from "./CardDetail";
import { PhotoCredit } from "./PhotoCredit";

const CREDITED = Object.entries(CREDITS).filter(([name]) => photoOf(name));

const TABS: readonly { id: Kind | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "girl", label: "Girl groups" },
  { id: "boy", label: "Boy groups" },
  { id: "solo", label: "Soloists" },
  { id: "mixed", label: "Mixed" },
];

export function Binder({ cards, onClose, onReset }: { cards: readonly string[]; onClose: () => void; onReset: () => void }) {
  const [tab, setTab] = useState<Kind | "all">("all");
  const [asking, setAsking] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [credits, setCredits] = useState(false);
  const [askingPhotos, setAskingPhotos] = useState(false);
  const ownCount = Object.keys(useOwnPhotos()).length;
  const shown = ARTISTS.map((artist, index) => ({ artist, index, owned: cards.includes(artist.name) }))
    .filter(({ artist }) => tab === "all" || artist.kind === tab)
    .sort((a, b) => Number(b.owned) - Number(a.owned) || a.artist.debut - b.artist.debut);
  return (
    <section aria-label="Your binder" className="absolute inset-0 z-10 overflow-y-auto overscroll-contain bg-panel p-4 text-ink">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Your binder</h2>
            <p className="text-sm">
              {cards.length} of {ARTISTS.length} cards
            </p>
          </div>
          <GameButton size="sm" onClick={onClose}>
            Back to quiz
          </GameButton>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-line">
          {/* dynamic: width follows the number of cards */}
          <div className="h-full bg-accent" style={{ width: `${(cards.length / ARTISTS.length) * 100}%` }} />
        </div>
        <div className="my-4 flex flex-wrap gap-2">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className="min-h-11 cursor-pointer rounded-full border-2 border-ink px-4 text-sm font-bold aria-pressed:bg-ink aria-pressed:text-panel"
            >
              {label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:grid-cols-5">
          {shown.map(({ index, owned }) => (
            <ArtistCard key={index} index={index} owned={owned} onOpen={() => setOpen(index)} />
          ))}
        </div>
        <p className="my-4 text-sm text-muted">Tap a card to see the whole photo or use your own. Your binder and your photos are saved in this browser only.</p>
        <div className="flex flex-wrap gap-2">
          {CREDITED.length > 0 && (
            <GameButton size="sm" variant="secondary" onClick={() => setCredits(true)}>
              Photo credits
            </GameButton>
          )}
          {ownCount > 0 && (
            <GameButton size="sm" variant="danger" onClick={() => setAskingPhotos(true)}>
              Remove my photos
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
      <GameConfirm
        open={askingPhotos}
        title="Remove your photos?"
        message={`This removes ${ownCount === 1 ? "the photo" : `all ${ownCount} photos`} you added. Your cards stay.`}
        confirmLabel="Remove my photos"
        cancelLabel="Keep them"
        variant="danger"
        onConfirm={() => {
          setAskingPhotos(false);
          void removeAllOwnPhotos().catch(() => undefined);
        }}
        onCancel={() => setAskingPhotos(false)}
      />
      {open !== null && <CardDetail index={open} onClose={() => setOpen(null)} />}
      <GameModal open={credits} onClose={() => setCredits(false)} title="Photo credits">
        <ul className="space-y-3 text-xs text-ink select-text">
          {CREDITED.map(([name, credit]) => (
            <li key={name}>
              <b className="block text-sm">{name}</b>
              <PhotoCredit credit={credit} />
            </li>
          ))}
        </ul>
      </GameModal>
    </section>
  );
}
