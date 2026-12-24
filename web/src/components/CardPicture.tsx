import { useState } from "react";
import { ARTISTS } from "../lib/artists";
import { photoOf } from "../lib/photos";
import { CardArt } from "./CardArt";

/** The artist's photo, or the drawn art where there is none. */
export function CardPicture({ index }: { index: number }) {
  const photo = photoOf(ARTISTS[index]?.name ?? "");
  const [broken, setBroken] = useState<string | null>(null);
  if (!photo || photo.src === broken) return <CardArt index={index} />;
  return (
    <img
      src={photo.src}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setBroken(photo.src)}
      className="block min-h-0 w-full flex-1 bg-line object-cover"
      // dynamic: keeps this photo's faces inside the crop
      style={{ objectPosition: photo.credit.focus ?? "50% 10%" }}
    />
  );
}
