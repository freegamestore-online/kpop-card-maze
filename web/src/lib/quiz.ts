import { ARTISTS } from "./artists";
import { type Level, type Question, QUESTIONS } from "./questions";

/** Right answers in a row that win a card. While the streak lasts, each further one wins another. */
export const STREAK = 3;

type Era = "new" | "tens" | "old";

/** What a player can choose to be asked about: everything, one era of acts, or one topic. */
export const CATEGORIES = [
  { id: "mix", label: "Everything", hint: "A bit of all, mostly newer bands" },
  { id: "new", label: "New bands", hint: "Debut in 2020 or later" },
  { id: "tens", label: "2010s bands", hint: "Debut from 2010 to 2019" },
  { id: "old", label: "Old bands", hint: "Debut before 2010" },
  { id: "songs", label: "Songs", hint: "Who sang it, debut songs" },
  { id: "members", label: "Members", hint: "Leaders, line-ups" },
  { id: "fans", label: "Fan names", hint: "What fans call themselves" },
  { id: "facts", label: "Facts", hint: "Labels, shows, meanings" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

export interface Save {
  /** Names of the artists whose cards are in the binder. Their number is the score. */
  cards: string[];
  /** Right answers in a row. */
  streak: number;
  /** Texts of the questions already answered or skipped, the longest ago first. */
  seen: string[];
  category: Category;
  /** The question waiting in each category, so that reloading or switching cannot dodge a hard one. */
  now: Partial<Record<Category, string>>;
}

type Random = () => number;

/** The more cards, the harder the mix. */
const LEVELS: readonly (readonly [below: number, levels: readonly Level[]])[] = [
  [15, [1, 1, 1, 2]],
  [36, [1, 1, 2, 2, 2, 2, 2, 3]],
  [56, [2, 3]],
  [Number.POSITIVE_INFINITY, [2, 3, 3, 3]],
];

/** How often "Everything" asks about each era. Questions about no single act have none. */
const ERA_WEIGHT: Record<Era | "none", number> = { new: 6, tens: 4, old: 2, none: 1 };

const ERA = new Map(ARTISTS.map((a): [string, Era] => [a.name, a.debut >= 2020 ? "new" : a.debut >= 2010 ? "tens" : "old"]));
const eraOf = (q: Question) => ERA.get(q.artist ?? "") ?? "none";

export const inCategory = (q: Question, category: Category): boolean => category === "mix" || q.topic === category || eraOf(q) === category;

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

/** A question this player has not had yet or, once the category runs out, one from long ago. */
function nextQuestion({ cards, seen, category }: Omit<Save, "now">, random: Random): string {
  const pool = QUESTIONS.filter((q) => inCategory(q, category));
  const level = pick(LEVELS.find(([below]) => cards.length < below)?.[1] ?? ([2] as const), random);
  const fresh = pool.filter((q) => !seen.includes(q.text));
  if (fresh.length === 0) {
    const old = seen.filter((t) => pool.some((q) => q.text === t));
    return pick(old.slice(0, Math.ceil(old.length / 2)), random);
  }
  const gap = Math.min(...fresh.map((q) => Math.abs(q.level - level)));
  const fitting = fresh.filter((q) => Math.abs(q.level - level) === gap);
  if (category !== "mix") return pick(fitting, random).text;
  const eras = [...new Set(fitting.map(eraOf))];
  const era = pick(eras.flatMap((e) => Array<Era | "none">(ERA_WEIGHT[e]).fill(e)), random);
  return pick(fitting.filter((q) => eraOf(q) === era), random).text;
}

/** Switches to a category and, if no question is waiting there, picks one. */
export function openCategory(save: Save, category: Category, random: Random = Math.random): Save {
  const next = { ...save, category };
  return { ...next, now: { ...save.now, [category]: save.now[category] ?? nextQuestion(next, random) } };
}

/** Puts a question behind the player in every category and picks the next one. */
function moveOn(save: Save, question: Question, random: Random): Save {
  const waiting = Object.entries(save.now).filter(([category, text]) => category !== save.category && text !== question.text);
  const seen = [...save.seen.filter((t) => t !== question.text), question.text];
  return openCategory({ ...save, seen, now: Object.fromEntries(waiting) }, save.category, random);
}

/** The card of the act the question was about or, if the player has it, a missing one: of the chosen era first, then any. */
function winCard({ cards, category }: Save, artist: string | null, random: Random): string | null {
  const left = ARTISTS.map((a) => a.name).filter((n) => !cards.includes(n));
  if (left.length === 0) return null;
  if (artist && left.includes(artist)) return artist;
  const sameEra = left.filter((n) => ERA.get(n) === category);
  return pick(sameEra.length > 0 ? sameEra : left, random);
}

/** Scores an answer. Cards are never taken away; a wrong answer only ends the streak. */
export function answer(save: Save, question: Question, choice: string, random: Random = Math.random) {
  const streak = choice === question.right ? save.streak + 1 : 0;
  const card = streak >= STREAK ? winCard(save, question.artist, random) : null;
  const cards = card ? [...save.cards, card] : save.cards;
  return { save: moveOn({ ...save, cards, streak }, question, random), card };
}

/** Passes on a question. It never wins a card and costs one star of the streak, so knowing the answer always pays more. */
export function skip(save: Save, question: Question, random: Random = Math.random): Save {
  const streak = Math.max(0, Math.min(save.streak, STREAK) - 1);
  return moveOn({ ...save, streak }, question, random);
}
