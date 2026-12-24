import { expect, it } from "vitest";
import { openCategory, type Save } from "./quiz";
import { buy, ITEMS, RATE, swap } from "./shop";

const player = (part: Partial<Save>): Save =>
  openCategory({ cards: [], points: 0, coins: 0, items: [], round: null, seen: [], category: "mix", now: {}, due: null, ...part }, "mix");

it("swaps whole coins and keeps the points that are left", () => {
  const save = swap(player({ points: 7 * RATE + 3, coins: 2 }));
  expect([save.points, save.coins]).toEqual([3, 9]);
});

it("sells each item once, and only to a player who can pay", () => {
  const [first] = ITEMS;
  const poor = player({ coins: first.price - 1 });
  expect(buy(poor, first.id)).toBe(poor);
  const bought = buy(player({ coins: first.price + 5 }), first.id);
  expect([bought.coins, bought.items]).toEqual([5, [first.id]]);
  expect(buy({ ...bought, coins: 999 }, first.id).coins).toBe(999);
});

it("has no two items with the same id", () => {
  expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length);
});
