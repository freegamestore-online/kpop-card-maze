import { beforeEach, expect, it } from "vitest";
import { ARTISTS } from "./artists";
import { QUESTIONS } from "./questions";
import { answer, CATEGORIES, type Category, findQuestion, inCategory, openCategory, type Save, skip } from "./quiz";
import { loadSave, storeSave } from "./save";

beforeEach(() => localStorage.clear());

const start = (category: Category = "mix"): Save => openCategory({ cards: [], streak: 0, seen: [], category, now: {} }, category);
const current = (save: Save) => {
  const question = findQuestion(save.now[save.category] ?? "");
  if (!question) throw new Error("no question");
  return question;
};
const play = (save: Save, right: boolean) => {
  const question = current(save);
  return answer(save, question, right ? question.right : (question.wrong[0] ?? "")).save;
};

it("has well-formed questions about acts in the binder", () => {
  const names = ARTISTS.map((a) => a.name);
  expect(new Set(QUESTIONS.map((q) => q.text)).size).toBe(QUESTIONS.length);
  for (const q of QUESTIONS) {
    expect(new Set([q.right, ...q.wrong]).size, q.text).toBe(4);
    if (q.artist) expect(names).toContain(q.artist);
  }
});

it("wins a card from the third right answer in a row, and a wrong one only ends the streak", () => {
  let save = start();
  const cards: number[] = [];
  for (const right of [true, true, true, true, false, true, true, true]) {
    save = play(save, right);
    cards.push(save.cards.length);
  }
  expect(cards).toEqual([0, 0, 1, 2, 2, 2, 2, 3]);
});

it("takes one star for a skip and never gives a card", () => {
  let save = start();
  for (let i = 0; i < 5; i++) save = play(save, true);
  const skipped = current(save).text;
  save = skip(save, current(save));
  expect(save.streak).toBe(2);
  expect(save.cards.length).toBe(3);
  expect(current(save).text).not.toBe(skipped);
  for (let i = 0; i < 3; i++) save = skip(save, current(save));
  expect(save.streak).toBe(0);
  expect(save.cards.length).toBe(3);
});

it.each(CATEGORIES.map((c) => c.id))("fills the whole binder from %s alone, without a quick repeat", (category) => {
  let save = start(category);
  for (let i = 0; i < 200; i++) {
    expect(inCategory(current(save), category)).toBe(true);
    expect(save.seen.slice(-20)).not.toContain(current(save).text);
    save = play(save, true);
  }
  expect(new Set(save.cards).size).toBe(ARTISTS.length);
  expect(save.cards.length).toBe(ARTISTS.length);
});

it("keeps the waiting question when the player switches away and back or reloads", () => {
  const save = start("old");
  const switched = openCategory(save, "songs");
  expect(openCategory(switched, "old").now.old).toBe(save.now.old);
  storeSave(switched);
  expect(loadSave()).toEqual(switched);
});

it("reads saves from before there were categories", () => {
  const { text } = QUESTIONS[0] ?? { text: "" };
  localStorage.setItem("kpop-card-maze-save", JSON.stringify({ cards: ["IU"], streak: 2, seen: [], now: text }));
  expect(loadSave()).toEqual({ cards: ["IU"], streak: 2, seen: [], category: "mix", now: { mix: text } });
});
