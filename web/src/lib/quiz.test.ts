import { beforeEach, expect, it } from "vitest";
import { ARTISTS } from "./artists";
import { CARDS } from "./cards";
import { QUESTIONS } from "./questions";
import { answer, CATEGORIES, type Category, findQuestion, inCategory, LIMIT, MISSES, openCategory, POINTS, type Save, SET, skip, SKIPS, start } from "./quiz";
import { loadSave, storeSave } from "./save";

beforeEach(() => localStorage.clear());

const fresh = (category: Category = "mix"): Save => openCategory({ cards: [], points: 0, coins: 0, items: [], round: null, seen: [], category, now: {}, due: null }, category);
const current = (save: Save) => {
  const question = findQuestion(save.now[save.category] ?? "");
  if (!question) throw new Error("no question");
  return question;
};
const play = (save: Save, right: boolean) => {
  const question = current(save);
  return answer(start(save), question, right ? question.right : (question.wrong[0] ?? "")).save;
};
/** Plays a whole set, with the wrong answers first. */
const playSet = (save: Save, wrong: number) => {
  let next = save;
  for (let i = 0; i < SET; i++) next = play(next, i >= wrong);
  return next;
};

it("has well-formed questions about acts in the binder", () => {
  const names = ARTISTS.map((a) => a.name);
  expect(new Set(QUESTIONS.map((q) => q.text)).size).toBe(QUESTIONS.length);
  for (const q of QUESTIONS) {
    expect(new Set([q.right, ...q.wrong]).size, q.text).toBe(4);
    if (q.artist) expect(names).toContain(q.artist);
  }
});

it("has no acts from before 2010", () => {
  expect(ARTISTS.filter((a) => a.debut < 2010)).toEqual([]);
});

it("wins one card for a set with few enough misses", () => {
  const save = playSet(fresh(), MISSES);
  expect(save.cards.length).toBe(1);
  expect(save.points).toBe((SET - MISSES) * POINTS);
  expect(save.round).toBeNull();
});

it("wins no card for a set with more misses, but still points", () => {
  const save = playSet(fresh(), MISSES + 1);
  expect(save.cards).toEqual([]);
  expect(save.points).toBe((SET - MISSES - 1) * POINTS);
});

it("gives nothing before the set is over", () => {
  let save = fresh();
  for (let i = 1; i < SET; i++) save = play(save, true);
  expect(save.cards).toEqual([]);
  expect(play(save, true).cards.length).toBe(1);
});

it("swaps a question for another one, a few times in each set", () => {
  let save = start(fresh());
  for (let i = 0; i < SKIPS; i++) {
    const { text } = current(save);
    save = skip(save, current(save));
    expect(current(save).text).not.toBe(text);
  }
  expect(save.round).toEqual({ right: 0, wrong: 0, skips: 0 });
  expect(skip(save, current(save))).toBe(save);
  save = start(playSet(save, 0));
  expect(save.round?.skips).toBe(SKIPS);
});

it.each(CATEGORIES.map((c) => c.id))("fills the whole binder from %s alone, without a quick repeat", (category) => {
  let save = fresh(category);
  for (let i = 0; i < CARDS.length * SET; i++) {
    expect(inCategory(current(save), category)).toBe(true);
    expect(save.seen.slice(-SET - SKIPS)).not.toContain(current(save).text);
    save = play(save, true);
  }
  expect(new Set(save.cards).size).toBe(CARDS.length);
  expect(playSet(save, 0).cards.length).toBe(CARDS.length);
});

it("keeps the set and the waiting question when the player switches away and back or reloads", () => {
  const save = play(fresh("new"), true);
  const switched = openCategory(save, "songs");
  expect(openCategory(switched, "new").now.new).toBe(save.now.new);
  storeSave(switched);
  expect(loadSave()).toEqual(switched);
});

it("reads saves from older versions, without the cards of acts that have left", () => {
  const { text } = QUESTIONS[0] ?? { text: "" };
  localStorage.setItem("kpop-card-maze-save", JSON.stringify({ cards: ["IU", "BLACKPINK"], streak: 2, seen: [], category: "old", now: { mix: text, old: "Gone?" } }));
  expect(loadSave()).toEqual({ cards: ["BLACKPINK"], points: 0, coins: 0, items: [], round: null, seen: [], category: "mix", now: { mix: text }, due: null });
});

it("counts running out of time as a wrong answer", () => {
  const before = start(fresh());
  const missed = current(before).text;
  const { save, round } = answer(before, current(before), null);
  expect(round).toEqual({ right: 0, wrong: 1, skips: SKIPS });
  expect(save.due).toBeNull();
  expect(current(save).text).not.toBe(missed);
});

it("keeps the clock of the question on screen over a reload, and never adds time", () => {
  const save = start(fresh());
  storeSave(save);
  expect(loadSave()).toEqual(save);
  storeSave({ ...save, due: 1 });
  expect(loadSave().due).toBe(1);
  storeSave({ ...save, due: Date.now() + 10 * LIMIT });
  expect(loadSave().due).toBeLessThanOrEqual(Date.now() + LIMIT);
});
