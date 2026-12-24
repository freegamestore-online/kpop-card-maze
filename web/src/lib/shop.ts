import type { Save } from "./quiz";

/** Points that make one coin. Coins are play money: they can only be earned by playing. */
export const RATE = 10;

export type Shelf = "light" | "album";

export interface Item {
  id: string;
  name: string;
  shelf: Shelf;
  price: number;
}

/** Everything here is made up for this game: no real light stick, band or album. */
export const ITEMS = [
  { id: "mushroom", name: "Mushroom", shelf: "light", price: 12 },
  { id: "cactus", name: "Cactus", shelf: "light", price: 20 },
  { id: "pineapple", name: "Pineapple", shelf: "light", price: 30 },
  { id: "jellyfish", name: "Jellyfish", shelf: "light", price: 45 },
  { id: "rainbow", name: "Rainbow", shelf: "light", price: 60 },
  { id: "comet", name: "Comet", shelf: "light", price: 80 },
  { id: "laundry", name: "Moonlit Laundry", shelf: "album", price: 8 },
  { id: "toaster", name: "Toaster Sunrise", shelf: "album", price: 15 },
  { id: "penguin", name: "Penguin Weather", shelf: "album", price: 22 },
  { id: "umbrella", name: "Lemon Umbrella", shelf: "album", price: 30 },
  { id: "saturn", name: "Elevator to Saturn", shelf: "album", price: 40 },
  { id: "robot", name: "Goodnight, Robot", shelf: "album", price: 55 },
] as const satisfies readonly Item[];

export type ItemId = (typeof ITEMS)[number]["id"];

/** The coins that the player's points are worth. */
export const worth = (points: number): number => Math.floor(points / RATE);

/** Swaps as many points as make whole coins, and keeps the rest. */
export const swap = (save: Save): Save => ({ ...save, points: save.points % RATE, coins: save.coins + worth(save.points) });

/** Buys an item once, if the player can pay for it. */
export function buy(save: Save, id: ItemId): Save {
  const item = ITEMS.find((i) => i.id === id);
  if (!item || save.items.includes(id) || save.coins < item.price) return save;
  return { ...save, coins: save.coins - item.price, items: [...save.items, id] };
}
