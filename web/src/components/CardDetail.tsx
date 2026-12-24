import { GameButton, GameModal } from "@freegamestore/games";
import { type ChangeEvent, useRef, useState } from "react";
import { ARTISTS, KIND_LABEL } from "../lib/artists";
import { removeOwnPhoto, saveOwnPhoto, useOwnPhotos } from "../lib/ownPhotos";
import { photoOf } from "../lib/photos";
import { CardArt } from "./CardArt";
import { PhotoCredit } from "./PhotoCredit";

/** One card up close: the whole photo, its credit, and the player's own photo. */
export function CardDetail({ index, onClose }: { index: number; onClose: () => void }) {
  const artist = ARTISTS[index];
  const own = useOwnPhotos()[artist?.name ?? ""];
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  if (!artist) return null;
  const photo = photoOf(artist.name);
  const src = own ?? photo?.src;

  const run = async (work: () => Promise<void>, failed: string) => {
    setBusy(true);
    setProblem("");
    try {
      await work();
    } catch {
      setProblem(failed);
    } finally {
      setBusy(false);
    }
  };

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Cleared so that picking the same file again still counts as a change.
    event.target.value = "";
    if (file) void run(() => saveOwnPhoto(artist.name, file), "That photo could not be saved here. Try another one.");
  };

  return (
    <GameModal open onClose={onClose} title={artist.name}>
      <div className="flex h-[42svh] flex-col overflow-hidden rounded-xl bg-line">
        {src ? <img src={src} alt={artist.name} className="size-full object-contain" /> : <CardArt index={index} />}
      </div>
      <p className="mt-3 text-sm text-ink">
        {KIND_LABEL[artist.kind]}, debut {artist.debut}. Known for “{artist.song}”.
      </p>
      <p className="mt-1 text-xs text-muted select-text">
        {own ? "Your own photo. It stays on this device and is never uploaded." : photo ? <PhotoCredit credit={photo.credit} /> : "Original drawn art."}
      </p>
      <input ref={picker} type="file" accept="image/*" aria-label="Choose a photo" className="hidden" onChange={pick} />
      <div className="mt-4 flex flex-wrap gap-2">
        <GameButton size="sm" disabled={busy} onClick={() => picker.current?.click()}>
          {own ? "Change my photo" : "Use my own photo"}
        </GameButton>
        {own && (
          <GameButton
            size="sm"
            variant="danger"
            disabled={busy}
            onClick={() => void run(() => removeOwnPhoto(artist.name), "That photo could not be removed. Try again.")}
          >
            Remove my photo
          </GameButton>
        )}
      </div>
      <p role="status" className="mt-2 text-sm text-danger empty:hidden">
        {problem}
      </p>
    </GameModal>
  );
}
