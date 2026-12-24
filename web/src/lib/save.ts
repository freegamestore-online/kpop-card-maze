import { ARTISTS } from "./artists";
import { findQuestion, nextQuestion, type Save } from "./quiz";

const KEY = "kpop-card-maze-save";

/** Reads the saved game. Saves from the first version hold only cards, and those are kept. */
export function loadSave(): Save {
  let raw: Partial<Record<keyof Save, unknown>> = {};
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (stored && typeof stored === "object") raw = stored;
  } catch {
    // Nothing readable is saved, so this is a new game.
  }
  const names: readonly unknown[] = Array.isArray(raw.cards) ? raw.cards : [];
  const cards = ARTISTS.map((a) => a.name).filter((n) => names.includes(n));
  const seen = (Array.isArray(raw.seen) ? raw.seen : []).filter((t): t is string => typeof t === "string" && !!findQuestion(t));
  const streak = typeof raw.streak === "number" && Number.isInteger(raw.streak) && raw.streak > 0 ? raw.streak : 0;
  const now = typeof raw.now === "string" && findQuestion(raw.now) ? raw.now : nextQuestion(cards.length, seen);
  return { cards, seen, streak, now };
}

export function storeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Storage can be full or blocked; the game still works for this visit.
  }
}
