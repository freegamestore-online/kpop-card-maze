import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LIMIT } from "../lib/quiz";

/** The seconds left for a question, as a number in a ring that empties. */
export function Clock({ due, onOut }: { due: number; onOut: () => void }) {
  const [left, setLeft] = useState(() => due - Date.now());
  const out = useRef(onOut);
  useLayoutEffect(() => {
    out.current = onOut;
  });

  // A layout effect, so that a question whose time ran out while the page was closed is never shown again.
  useLayoutEffect(() => {
    const tick = () => {
      const now = due - Date.now();
      setLeft(now);
      if (now <= 0) out.current();
    };
    tick();
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [due]);

  // Browsers slow the timer down in the background, so look again at once when the player is back.
  useEffect(() => {
    const onBack = () => {
      if (Date.now() >= due) out.current();
    };
    document.addEventListener("visibilitychange", onBack);
    return () => document.removeEventListener("visibilitychange", onBack);
  }, [due]);

  const seconds = Math.max(0, Math.ceil(left / 1000));
  const hurry = seconds <= 3;
  return (
    <div role="timer" aria-label={`${seconds} seconds left`} className={`relative flex size-11 shrink-0 items-center justify-center short:size-9 ${hurry ? "text-danger" : "text-ink"}`}>
      <svg viewBox="0 0 36 36" aria-hidden="true" className="absolute inset-0 size-full -rotate-90 fill-none stroke-4">
        <circle cx="18" cy="18" r="15" className="stroke-line" />
        <circle cx="18" cy="18" r="15" pathLength={100} strokeDasharray={`${Math.max(0, (left / LIMIT) * 100)} 100`} className="stroke-current" />
      </svg>
      <b aria-hidden="true" className="text-lg leading-none tabular-nums">
        {seconds}
      </b>
    </div>
  );
}
