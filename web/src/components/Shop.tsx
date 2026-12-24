import { GameButton, useGameSounds } from "@freegamestore/games";
import { useState } from "react";
import type { Save } from "../lib/quiz";
import { buy, ITEMS, type ItemId, RATE, type Shelf, swap, worth } from "../lib/shop";
import { ShopArt } from "./ShopArt";

const SHELVES: readonly { id: Shelf; title: string; hint: string }[] = [
  { id: "light", title: "Light sticks", hint: "Tap one of yours to switch it on." },
  { id: "album", title: "Albums", hint: "Made-up albums by made-up bands." },
];

const coins = (n: number) => `${n} ${n === 1 ? "coin" : "coins"}`;

export function Shop({ save, setSave, onClose }: { save: Save; setSave: (save: Save) => void; onClose: () => void }) {
  const [lit, setLit] = useState<ItemId | null>(null);
  /** What just happened, for the line under the coins. */
  const [news, setNews] = useState("");
  const sounds = useGameSounds();
  const change = worth(save.points);

  function pay(id: ItemId, name: string) {
    const next = buy(save, id);
    if (next === save) return;
    setSave(next);
    setNews(`${name} is yours!`);
    sounds.playLevelUp();
  }

  return (
    <section aria-label="Shop" className="absolute inset-0 z-10 overflow-y-auto overscroll-contain bg-panel p-4 text-ink">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Shop</h2>
            <p className="text-sm">
              {save.items.length} of {ITEMS.length} things bought
            </p>
          </div>
          <GameButton size="sm" onClick={onClose}>
            Back to quiz
          </GameButton>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-ink p-3">
          <div>
            <p className="flex items-center gap-2 font-display text-2xl leading-tight font-extrabold">
              <Coin className="size-7" />
              {coins(save.coins)}
            </p>
            <p role="status" className="text-sm">
              {news || `You have ${save.points} points. ${RATE} points make 1 coin.`}
            </p>
          </div>
          <GameButton
            disabled={change === 0}
            onClick={() => {
              setSave(swap(save));
              setNews(`You swapped ${change * RATE} points for ${coins(change)}.`);
              sounds.playScore();
            }}
          >
            {change === 0 ? "Earn more points" : `Swap for ${coins(change)}`}
          </GameButton>
        </div>

        {SHELVES.map(({ id: shelf, title, hint }) => (
          <div key={shelf}>
            <h3 className="mt-5 font-display text-xl font-extrabold">{title}</h3>
            <p className="mb-2 text-sm text-muted">{hint}</p>
            <ul className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:grid-cols-6">
              {ITEMS.filter((item) => item.shelf === shelf).map(({ id, name, price }) => {
                const mine = save.items.includes(id);
                const on = mine && lit === id;
                const plate = `flex w-full items-center justify-center overflow-hidden ${shelf === "album" ? "aspect-square" : "aspect-[10/13] p-2"} ${on ? "bg-key-ink" : "bg-[#ffd9e8]"}`;
                return (
                  <li key={id} className="flex flex-col overflow-hidden rounded-xl border-2 border-ink">
                    {mine && shelf === "light" ? (
                      <button type="button" aria-pressed={on} aria-label={`${name} light`} onClick={() => setLit(on ? null : id)} className={`${plate} cursor-pointer touch-manipulation`}>
                        <ShopArt id={id} lit={on} />
                      </button>
                    ) : (
                      <span className={plate}>
                        <ShopArt id={id} />
                      </span>
                    )}
                    <div className="flex flex-1 flex-col justify-between gap-2 border-t-2 border-ink p-2">
                      <b className="font-display text-base leading-tight">{name}</b>
                      {mine ? (
                        <span className="flex min-h-11 items-center gap-1.5 text-sm font-bold">
                          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-success stroke-4">
                            <path d="M5 13l5 5 9-11" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          Yours
                        </span>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Buy ${name} for ${coins(price)}`}
                          disabled={save.coins < price}
                          onClick={() => pay(id, name)}
                          className="flex min-h-11 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-key px-2 text-base font-bold text-key-ink active:scale-[0.98] disabled:cursor-default disabled:border-line disabled:bg-transparent disabled:text-muted"
                        >
                          <Coin className="size-5" />
                          {price}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <p className="mt-4 text-sm text-muted">Coins are play money that you earn in the quiz. They can't be bought, and your card count stays your score.</p>
      </div>
    </section>
  );
}

function Coin({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`}>
      <circle cx="12" cy="12" r="10" fill="#ffb300" stroke="#35102a" strokeWidth="2" />
      <path d="M12 6.5l1.7 3.5 3.8.5-2.8 2.7.7 3.8-3.4-1.8L8.6 17l.7-3.8-2.8-2.7 3.8-.5z" fill="#fff8f2" />
    </svg>
  );
}
