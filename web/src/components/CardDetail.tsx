import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Card } from "../lib/cards";
import { CardPicture } from "./CardPicture";
import { PhotoCredit } from "./PhotoCredit";

const ROUND = "flex size-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border-2 border-white bg-black text-white";

/**
 * The player's cards over the whole screen, one at a time. The browser does the swiping:
 * the cards sit side by side in a strip that scrolls and stops on a card.
 */
export function CardDetail({ cards, start, onClose }: { cards: readonly Card[]; start: number; onClose: () => void }) {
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
        {cards.map((card, i) => (
          <div key={card.id} aria-hidden={i !== place} inert={i !== place} className="relative h-full w-full shrink-0 snap-center snap-always overflow-hidden">
            {Math.abs(i - place) <= 2 && <BigCard card={card} />}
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

/** The photo fills its side of the screen. A group's photo gets a wider frame, so that more members are in it. */
function BigCard({ card }: { card: Card }) {
  const wide = !card.member && card.kind !== "solo";
  return (
    <div className="flex size-full flex-col justify-center landscape:flex-row landscape:items-center">
      <div className={`flex min-h-0 flex-1 flex-col landscape:h-full ${wide ? "portrait:max-h-[85vw]" : "landscape:max-w-[85vh]"}`}>
        <CardPicture card={card} />
      </div>
      <div className="shrink-0 pt-3 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] text-center landscape:max-h-full landscape:w-1/2 landscape:overflow-y-auto landscape:pt-0 landscape:pr-[calc(4.5rem+env(safe-area-inset-right))] landscape:pb-0 landscape:pl-4 landscape:text-left lg:landscape:w-2/5">
        <h2 className="font-display text-3xl leading-tight font-extrabold wrap-anywhere short:text-xl">{card.name}</h2>
        <p className="mt-1 text-base short:text-sm">{card.about}</p>
        <p className="mt-2 text-xs select-text short:mt-1">{card.photo ? <PhotoCredit credit={card.photo.credit} /> : "Original drawn art."}</p>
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
