import { ARTISTS } from "./artists";
import { shuffle } from "./maze";

export interface Save {
  level: number;
  /** Names of the artists whose cards are in the binder. */
  cards: string[];
}

const KEY = "kpop-card-maze-save";
export const EMPTY: Save = { level: 1, cards: [] };

export function loadSave(): Save {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!raw || typeof raw !== "object") return EMPTY;
    const { level, cards } = raw as Partial<Save>;
    if (!Number.isInteger(level) || (level as number) < 1 || !Array.isArray(cards)) return EMPTY;
    return { level: level as number, cards: ARTISTS.map((a) => a.name).filter((n) => cards.includes(n)) };
  } catch {
    return EMPTY;
  }
}

export function storeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Storage can be full or blocked; the game still works for this visit.
  }
}

/** One card for finishing plus one per star, never a duplicate. */
export function drawCards(owned: readonly string[], stars: number, random: () => number = Math.random): string[] {
  const left = ARTISTS.map((a) => a.name).filter((n) => !owned.includes(n));
  return shuffle(left, random).slice(0, 1 + stars);
}
