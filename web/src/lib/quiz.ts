import { ARTISTS } from "./artists";
import { type Level, type Question, QUESTIONS } from "./questions";

/** Right answers in a row that win a card. While the streak lasts, each further one wins another. */
export const STREAK = 3;

export interface Save {
  /** Names of the artists whose cards are in the binder. Their number is the score. */
  cards: string[];
  /** Right answers in a row. */
  streak: number;
  /** Texts of the questions already answered, the longest ago first. */
  seen: string[];
  /** Text of the question waiting for an answer, so that reloading cannot skip a hard one. */
  now: string;
}

type Random = () => number;

/** The more cards, the harder the mix. */
const MIX: readonly (readonly [below: number, levels: readonly Level[]])[] = [
  [15, [1, 1, 1, 2]],
  [36, [1, 1, 2, 2, 2, 2, 2, 3]],
  [56, [2, 3]],
  [Number.POSITIVE_INFINITY, [2, 3, 3, 3]],
];

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

const pick = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)] as T;

export const findQuestion = (text: string): Question | undefined => QUESTIONS.find((q) => q.text === text);

/** A question nobody has asked this player yet or, once those run out, one from long ago. */
export function nextQuestion(owned: number, seen: readonly string[], random: Random = Math.random): string {
  const levels = MIX.find(([below]) => owned < below)?.[1] ?? [2];
  const level = pick(levels, random);
  const texts = QUESTIONS.filter((q) => q.level === level).map((q) => q.text);
  const fresh = texts.filter((t) => !seen.includes(t));
  if (fresh.length > 0) return pick(fresh, random);
  const old = seen.filter((t) => texts.includes(t));
  return pick(old.slice(0, Math.ceil(old.length / 2)), random);
}

/** The card of the act the question was about, or any missing one if the player has it. */
function winCard(owned: readonly string[], artist: string | null, random: Random): string | null {
  const left = ARTISTS.map((a) => a.name).filter((n) => !owned.includes(n));
  if (left.length === 0) return null;
  return artist && left.includes(artist) ? artist : pick(left, random);
}

/** Scores an answer. Cards are never taken away; a wrong answer only ends the streak. */
export function answer(save: Save, question: Question, choice: string, random: Random = Math.random) {
  const streak = choice === question.right ? save.streak + 1 : 0;
  const card = streak >= STREAK ? winCard(save.cards, question.artist, random) : null;
  const cards = card ? [...save.cards, card] : save.cards;
  const seen = [...save.seen.filter((t) => t !== question.text), question.text];
  const next: Save = { cards, streak, seen, now: nextQuestion(cards.length, seen, random) };
  return { save: next, card };
}
