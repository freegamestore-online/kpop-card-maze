import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ARTISTS, KIND_LABEL } from "../lib/artists";
import { photoOf } from "../lib/photos";
import { CardArt } from "./CardArt";
import { PhotoCredit } from "./PhotoCredit";

const ROUND = "flex size-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border-2 border-white bg-black text-white";

/**
 * The player's cards over the whole screen, one at a time. The browser does the swiping:
 * the cards sit side by side in a strip that scrolls and stops on a card.
 */
export function CardDetail({ cards, start, onClose }: { cards: readonly number[]; start: number; onClose: () => void }) {
  const [place, setPlace] = useState(start);
  const strip = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (strip.current) strip.current.scrollLeft = start * strip.current.clientWidth;
    const before = document.activeElement;
    close.current?.focus();
    return () => {
      if (before instanceof HTMLElement) before.focus();
    };
  }, [start]);

  function show(next: number) {
    if (next < 0 || next >= cards.length) return;
    strip.current?.scrollTo({ left: next * strip.current.clientWidth, behavior: "smooth" });
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") show(place - 1);
      else if (e.key === "ArrowRight") show(place + 1);
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  // On the body, so that it covers the bar at the top too.
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Your cards, full screen" className="fixed inset-0 z-[950] bg-black text-white">
      <div
        ref={strip}
        onScroll={(e) => {
          const { scrollLeft, clientWidth } = e.currentTarget;
          if (clientWidth) setPlace(Math.min(cards.length - 1, Math.max(0, Math.round(scrollLeft / clientWidth))));
        }}
        className="flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-contain [scrollbar-width:none]"
      >
        {cards.map((index, i) => (
          <div key={index} aria-hidden={i !== place} inert={i !== place} className="relative h-full w-full shrink-0 snap-center snap-always overflow-hidden">
            {Math.abs(i - place) <= 2 && <BigCard index={index} />}
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between pt-[max(0.75rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(0.75rem,env(safe-area-inset-left))]">
        <p aria-live="polite" className="rounded-full bg-black px-3 py-1.5 text-sm font-bold">
          {place + 1} of {cards.length}
        </p>
        <button ref={close} type="button" aria-label="Close" onClick={onClose} className={`${ROUND} pointer-events-auto`}>
          <Icon path="M5 5l14 14M19 5L5 19" />
        </button>
      </div>

      {place > 0 && (
        <button
          type="button"
          aria-label="Previous card"
          onClick={() => show(place - 1)}
          className={`${ROUND} absolute top-1/2 left-[max(0.5rem,env(safe-area-inset-left))] -translate-y-1/2`}
        >
          <Icon path="M15 4l-8 8 8 8" />
        </button>
      )}
      {place < cards.length - 1 && (
        <button
          type="button"
          aria-label="Next card"
          onClick={() => show(place + 1)}
          className={`${ROUND} absolute top-1/2 right-[max(0.5rem,env(safe-area-inset-right))] -translate-y-1/2`}
        >
          <Icon path="M9 4l8 8-8 8" />
        </button>
      )}
    </div>,
    document.body,
  );
}

/** The whole photo, over a blurred copy of itself that fills the rest of the screen. */
function BigCard({ index }: { index: number }) {
  const artist = ARTISTS[index];
  if (!artist) return null;
  const photo = photoOf(artist.name);
  return (
    <div className="flex size-full flex-col">
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {photo ? (
          <>
            <img src={photo.src} alt="" draggable={false} className="absolute inset-0 size-full scale-110 object-cover opacity-50 blur-xl" />
            <img src={photo.src} alt={artist.name} draggable={false} className="relative size-full object-contain" />
          </>
        ) : (
          <CardArt index={index} />
        )}
      </div>
      <div className="shrink-0 bg-black pt-3 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-center short:pt-1.5 short:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <h2 className="font-display text-3xl leading-tight font-extrabold wrap-anywhere short:text-xl">{artist.name}</h2>
        <p className="mt-1 text-base short:mt-0 short:text-sm">
          {KIND_LABEL[artist.kind]}, debut {artist.debut}. Known for “{artist.song}”.
        </p>
        <p className="mt-2 text-xs select-text short:mt-0.5">{photo ? <PhotoCredit credit={photo.credit} /> : "Original drawn art."}</p>
      </div>
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current stroke-3">
      <path d={path} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
