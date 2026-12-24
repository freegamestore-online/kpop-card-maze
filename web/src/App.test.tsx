import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import App from "./App";
import { findQuestion, inCategory } from "./lib/quiz";

beforeEach(() => localStorage.clear());

const question = () => {
  const found = findQuestion(screen.getByRole("heading", { level: 2 }).textContent ?? "");
  if (!found) throw new Error("no question on screen");
  return found;
};

it("opens straight on a question and keeps the cards of an old save", () => {
  localStorage.setItem("kpop-card-maze-save", JSON.stringify({ level: 4, cards: ["IU", "not an artist"] }));
  render(<App />);
  expect(question()).toBeTruthy();
  expect(screen.getByRole("img", { name: "1 of 72 cards collected" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Binder" }));
  expect(screen.getByText("1 of 72 cards")).toBeTruthy();
});

it("wins a card for the third right answer in a row", () => {
  render(<App />);
  for (let i = 0; i < 3; i++) {
    fireEvent.click(screen.getByText(question().right));
    if (i < 2) fireEvent.click(screen.getByRole("button", { name: "Next" }));
  }
  expect(screen.getByRole("img", { name: "1 of 72 cards collected" })).toBeTruthy();
  expect(screen.getByText(/^You won the .+ card!$/)).toBeTruthy();
});

it("asks from the category the player picks, and skips a question", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /Everything/ }));
  fireEvent.click(screen.getByRole("button", { name: /Old bands/ }));
  const first = question();
  expect(inCategory(first, "old")).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Skip" }));
  expect(question().text).not.toBe(first.text);
  expect(inCategory(question(), "old")).toBe(true);
});
