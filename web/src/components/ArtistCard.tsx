import { ARTISTS, KIND_LABEL } from "../lib/artists";
import { CardArt } from "./CardArt";

export function ArtistCard({ index, owned }: { index: number; owned: boolean }) {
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
  return (
    <div className="flex aspect-5/7 flex-col overflow-hidden rounded-xl border-2 border-ink bg-panel text-ink">
      <CardArt index={index} />
      <div className="p-2 text-xs leading-tight">
        <b className="mb-0.5 block font-display text-sm leading-tight wrap-anywhere">{artist.name}</b>
        {KIND_LABEL[artist.kind]}, {artist.debut}
        <br />
        {artist.song}
      </div>
    </div>
  );
}
