import { expect, it } from "vitest";
import { ARTISTS } from "./artists";
import { QUESTIONS } from "./questions";
import { answer, findQuestion, nextQuestion, type Save } from "./quiz";

const start = (): Save => ({ cards: [], streak: 0, seen: [], now: nextQuestion(0, []) });
const play = (save: Save, right: boolean) => {
  const question = findQuestion(save.now);
  if (!question) throw new Error("no question");
  return answer(save, question, right ? question.right : (question.wrong[0] ?? ""));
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
    save = play(save, right).save;
    cards.push(save.cards.length);
  }
  expect(cards).toEqual([0, 0, 1, 2, 2, 2, 2, 3]);
});

it("lets a player who knows everything fill the binder without a repeated card or a quick repeat", () => {
  let save = start();
  for (let i = 0; i < 400; i++) {
    expect(save.seen.slice(-20)).not.toContain(save.now);
    save = play(save, true).save;
  }
  expect(save.cards.length).toBe(ARTISTS.length);
  expect(new Set(save.cards).size).toBe(ARTISTS.length);
});
