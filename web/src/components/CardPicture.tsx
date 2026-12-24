import { useState } from "react";
import { type Card, CARDS } from "../lib/cards";
import { CardArt } from "./CardArt";

/** The card's photo, cropped to fill its frame, or the drawn art where there is none. */
export function CardPicture({ card }: { card: Card }) {
  const { photo } = card;
  const [broken, setBroken] = useState<string | null>(null);
  if (!photo || photo.src === broken) return <CardArt index={CARDS.indexOf(card)} />;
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
