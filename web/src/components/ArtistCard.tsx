import type { Card } from "../lib/cards";
import { CardPicture } from "./CardPicture";

const FRAME = "flex w-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-panel text-ink";

/** The photo decides the shape: a group stands side by side, so its card is wide. With `onOpen`, the card is a button for in a grid, and a wide one takes two places. */
export function ArtistCard({ card, onOpen }: { card: Card; onOpen?: () => void }) {
  const face = (
    <>
      <span className={`relative block grow bg-line ${card.member ? "aspect-3/4" : "aspect-2/1"}`}>
        <CardPicture card={card} />
      </span>
      <span className="block p-2 text-left text-xs leading-tight">
        <b className="mb-0.5 block font-display text-sm leading-tight wrap-anywhere">{card.name}</b>
        {card.lines[0]}
        <br />
        {card.lines[1]}
      </span>
    </>
  );
  return onOpen ? (
    <button type="button" aria-label={`Open the ${card.name} card`} onClick={onOpen} className={`${FRAME} cursor-pointer ${card.member ? "" : "col-span-2"}`}>
      {face}
    </button>
  ) : (
    <div className={FRAME}>{face}</div>
  );
}

/** Stands in for a card the player doesn't have, and gives nothing away about it. */
export function MissingCard() {
  return (
    <div
      role="img"
      aria-label="Card not won yet"
      className="flex aspect-3/5 items-center justify-center rounded-xl border-2 border-dashed border-muted font-display text-4xl font-extrabold text-muted"
    >
      ?
    </div>
  );
}
