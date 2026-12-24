import { GameModal } from "@freegamestore/games";
import { ARTISTS, KIND_LABEL } from "../lib/artists";
import { photoOf } from "../lib/photos";
import { CardArt } from "./CardArt";
import { PhotoCredit } from "./PhotoCredit";

/** One card up close: the whole photo and its credit. */
export function CardDetail({ index, onClose }: { index: number; onClose: () => void }) {
  const artist = ARTISTS[index];
  if (!artist) return null;
  const photo = photoOf(artist.name);
  return (
    <GameModal open onClose={onClose} title={artist.name}>
      <div className="flex h-[42svh] flex-col overflow-hidden rounded-xl bg-line">
        {photo ? <img src={photo.src} alt={artist.name} className="size-full object-contain" /> : <CardArt index={index} />}
      </div>
      <p className="mt-3 text-sm text-ink">
        {KIND_LABEL[artist.kind]}, debut {artist.debut}. Known for “{artist.song}”.
      </p>
      <p className="mt-1 text-xs text-muted select-text">{photo ? <PhotoCredit credit={photo.credit} /> : "Original drawn art."}</p>
    </GameModal>
  );
}
