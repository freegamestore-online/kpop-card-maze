import { useState } from "react";
import { ARTISTS } from "../lib/artists";
import { useOwnPhotos } from "../lib/ownPhotos";
import { photoOf } from "../lib/photos";
import { CardArt } from "./CardArt";

/** The player's own photo first, then the game's photo, then the drawn art. */
export function CardPicture({ index }: { index: number }) {
  const name = ARTISTS[index]?.name ?? "";
  const own = useOwnPhotos()[name];
  const photo = photoOf(name);
  const [broken, setBroken] = useState<string | null>(null);
  const src = own ?? photo?.src;
  if (!src || src === broken) return <CardArt index={index} />;
  const focus = own ? undefined : photo?.credit.focus;
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setBroken(src)}
      className="block min-h-0 w-full flex-1 bg-line object-cover"
      // dynamic: keeps this photo's faces inside the crop
      style={{ objectPosition: focus ?? "50% 30%" }}
    />
  );
}
