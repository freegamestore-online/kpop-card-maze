import type { Card } from "../lib/cards";
import { CardPicture } from "./CardPicture";

const FRAME = "flex aspect-5/7 w-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-panel text-ink";

/** With `onOpen`, the card is a button that opens it up close. */
export function ArtistCard({ card, onOpen }: { card: Card; onOpen?: () => void }) {
  const face = (
    <>
      <CardPicture card={card} />
      <span className="block p-2 text-left text-xs leading-tight">
        <b className="mb-0.5 block font-display text-sm leading-tight wrap-anywhere">{card.name}</b>
        {card.lines[0]}
        <br />
        {card.lines[1]}
      </span>
    </>
  );
  return onOpen ? (
    <button type="button" aria-label={`Open the ${card.name} card`} onClick={onOpen} className={`${FRAME} cursor-pointer`}>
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
      className="flex aspect-5/7 items-center justify-center rounded-xl border-2 border-dashed border-muted font-display text-4xl font-extrabold text-muted"
    >
      ?
    </div>
  );
}
