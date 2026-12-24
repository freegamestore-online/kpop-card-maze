import { CARDS } from "./cards";
import { CATEGORIES, type Category, findQuestion, inCategory, LIMIT, openCategory, type Round, type Save, SET, SKIPS } from "./quiz";
import { ITEMS } from "./shop";

const KEY = "kpop-card-maze-save";

const count = (value: unknown, max = Number.MAX_SAFE_INTEGER) => (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= max ? value : 0);

function readRound(raw: unknown): Round | null {
  if (!raw || typeof raw !== "object") return null;
  const { right, wrong, skips } = raw as Partial<Record<keyof Round, unknown>>;
  const round = { right: count(right, SET), wrong: count(wrong, SET), skips: count(skips, SKIPS) };
  return round.right + round.wrong < SET ? round : null;
}

/** Reads the saved game. Saves from older versions have fewer fields, and may hold cards of acts that have left the game. */
export function loadSave(): Save {
  let raw: Partial<Record<keyof Save, unknown>> = {};
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (stored && typeof stored === "object") raw = stored;
  } catch {
    // Nothing readable is saved, so this is a new game.
  }
  const known = (all: readonly { id: string }[], saved: unknown) => all.map((a) => a.id).filter((id) => Array.isArray(saved) && saved.includes(id));
  const seen = (Array.isArray(raw.seen) ? raw.seen : []).filter((t): t is string => typeof t === "string" && !!findQuestion(t));
  const round = readRound(raw.round);
  const category = CATEGORIES.find((c) => c.id === raw.category)?.id ?? "mix";
  // Before there were categories, one text was saved here instead of one for each.
  const waiting: object = typeof raw.now === "string" ? { mix: raw.now } : raw.now && typeof raw.now === "object" ? raw.now : {};
  const now: Partial<Record<Category, string>> = {};
  for (const { id } of CATEGORIES) {
    const question = findQuestion(String((waiting as Record<string, unknown>)[id]));
    if (question && inCategory(question, id)) now[id] = question.text;
  }
  // A question that was on screen keeps its clock, and never gets more time than a new one.
  const due = typeof raw.due === "number" && round && now[category] ? Math.min(raw.due, Date.now() + LIMIT) : null;
  const owned = { cards: known(CARDS, raw.cards), points: count(raw.points), coins: count(raw.coins), items: known(ITEMS, raw.items) };
  return openCategory({ ...owned, round, seen, category, now, due }, category);
}

export function storeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // Storage can be full or blocked; the game still works for this visit.
  }
}
