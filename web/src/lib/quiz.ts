import { ARTISTS } from "./artists";
import { CARDS } from "./cards";
import { type Level, type Question, QUESTIONS } from "./questions";

/** Questions in a set. */
export const SET = 15;

/** Wrong answers a set may have and still win its card. */
export const MISSES = 5;

/** Questions a player may swap for another one in each set. */
export const SKIPS = 2;

/** Points for a right answer, whether or not the set wins a card. */
export const POINTS = 10;

/** How long a question stays on screen: long enough to know it, too short to look it up. */
export const LIMIT = 10_000;

type Era = "new" | "tens";

/** What a player can choose to be asked about: everything, one era of acts, or one topic. */
export const CATEGORIES = [
  { id: "mix", label: "Everything", hint: "A bit of all, mostly newer bands" },
  { id: "new", label: "New bands", hint: "Debut in 2020 or later" },
  { id: "tens", label: "2010s bands", hint: "Debut from 2010 to 2019" },
  { id: "songs", label: "Songs", hint: "Who sang it, debut songs" },
  { id: "members", label: "Members", hint: "Youngest, leaders, who is where" },
  { id: "fans", label: "Fan names", hint: "What fans call themselves" },
  { id: "facts", label: "Facts", hint: "Labels, shows, meanings" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

/** How far the player is in a set of questions. */
export interface Round {
  right: number;
  wrong: number;
  /** Skips left. */
  skips: number;
}

export interface Save {
  /** Ids of the cards in the binder. Their number is the score. */
  cards: string[];
  /** Earned with right answers, for the player to swap for coins. They don't count as score. */
  points: number;
  /** Play money for the shop. */
  coins: number;
  /** Ids of what the player bought in the shop. */
  items: string[];
  /** The set being played, or null between sets. */
  round: Round | null;
  /** Texts of the questions already answered or skipped, the longest ago first. */
  seen: string[];
  category: Category;
  /** The question waiting in each category, so that reloading or switching cannot dodge a hard one. */
  now: Partial<Record<Category, string>>;
  /** When the time for the question on screen runs out, or null while none is. Saved, so that leaving the page doesn't stop the clock. */
  due: number | null;
}

export const NEW_ROUND: Round = { right: 0, wrong: 0, skips: SKIPS };

type Random = () => number;

/** The more cards, the harder the mix. */
const LEVELS: readonly (readonly [below: number, levels: readonly Level[]])[] = [
  [10, [1, 1, 1, 2]],
  [30, [1, 1, 2]],
  [Number.POSITIVE_INFINITY, [1, 2, 2, 2, 3]],
];

/** How often "Everything" asks about each era. Questions about no single act have none. */
const ERA_WEIGHT: Record<Era | "none", number> = { new: 6, tens: 4, none: 1 };

const ERA = new Map(ARTISTS.map((a): [string, Era] => [a.name, a.debut >= 2020 ? "new" : "tens"]));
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
function nextQuestion({ cards, seen, category }: Save, random: Random): string {
  const pool = QUESTIONS.filter((q) => inCategory(q, category));
  const level = pick(LEVELS.find(([below]) => cards.length < below)?.[1] ?? ([2] as const), random);
  const fresh = pool.filter((q) => !seen.includes(q.text));
  if (fresh.length === 0) {
    const old = seen.filter((t) => pool.some((q) => q.text === t));
    // Never one from the last set's worth of questions, however small the category.
    const longAgo = Math.min(Math.ceil(old.length / 2), old.length - SET - SKIPS);
    return pick(old.slice(0, Math.max(1, longAgo)), random);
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

/** Puts the waiting question on screen and starts its clock, in a new set if none is going. */
export const start = (save: Save): Save => ({ ...save, round: save.round ?? NEW_ROUND, due: Date.now() + LIMIT });

/** Puts a question behind the player in every category, stops the clock and picks the next one. */
function moveOn(save: Save, question: Question, random: Random): Save {
  const waiting = Object.entries(save.now).filter(([category, text]) => category !== save.category && text !== question.text);
  const seen = [...save.seen.filter((t) => t !== question.text), question.text];
  return openCategory({ ...save, seen, now: Object.fromEntries(waiting), due: null }, save.category, random);
}

/** Scores an answer, or null when the time ran out. The last answer of a set ends it and, with few enough misses, wins a missing card. */
export function answer(save: Save, question: Question, choice: string | null, random: Random = Math.random) {
  const right = choice === question.right;
  const before = save.round ?? NEW_ROUND;
  const round = right ? { ...before, right: before.right + 1 } : { ...before, wrong: before.wrong + 1 };
  const ended = round.right + round.wrong >= SET;
  const left = CARDS.map((c) => c.id).filter((id) => !save.cards.includes(id));
  const card = ended && round.wrong <= MISSES && left.length > 0 ? pick(left, random) : null;
  const next: Save = {
    ...save,
    cards: card ? [...save.cards, card] : save.cards,
    points: save.points + (right ? POINTS : 0),
    round: ended ? null : round,
  };
  return { save: moveOn(next, question, random), round, ended, card };
}

/** Swaps the question for another one. The set stays as long, and there are only a few of these in each. */
export function skip(save: Save, question: Question, random: Random = Math.random): Save {
  const round = save.round ?? NEW_ROUND;
  if (round.skips === 0) return save;
  return start(moveOn({ ...save, round: { ...round, skips: round.skips - 1 } }, question, random));
}
