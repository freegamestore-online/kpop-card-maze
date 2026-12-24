import { ARTISTS, KIND_LABEL } from "../lib/artists";
import { CardPicture } from "./CardPicture";

const FRAME = "flex aspect-5/7 w-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-panel text-ink";

/** With `onOpen`, an owned card is a button that opens it up close. */
export function ArtistCard({ index, owned, onOpen }: { index: number; owned: boolean; onOpen?: () => void }) {
  const artist = ARTISTS[index];
  if (!artist) return null;
  if (!owned) {
    return (
      <div className="flex aspect-5/7 flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted p-2 text-center text-xs text-muted">
        <span>{KIND_LABEL[artist.kind]}</span>
        <span>Debut {artist.debut}</span>
      </div>
    );
  }
  const face = (
    <>
      <CardPicture index={index} />
      <span className="block p-2 text-left text-xs leading-tight">
        <b className="mb-0.5 block font-display text-sm leading-tight wrap-anywhere">{artist.name}</b>
        {KIND_LABEL[artist.kind]}, {artist.debut}
        <br />
        {artist.song}
      </span>
    </>
  );
  return onOpen ? (
    <button type="button" aria-label={`Open the ${artist.name} card`} onClick={onOpen} className={`${FRAME} cursor-pointer`}>
      {face}
    </button>
  ) : (
    <div className={FRAME}>{face}</div>
  );
}
