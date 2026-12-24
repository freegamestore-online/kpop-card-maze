import { useState } from "react";
import { type Card, CARDS } from "../lib/cards";
import { CardArt } from "./CardArt";

/** The card's whole photo, as large as fits in the positioned box around it, or the drawn art where there is none. */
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
      className="absolute inset-0 size-full object-contain"
    />
  );
}
