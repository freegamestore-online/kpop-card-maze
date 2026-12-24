import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import App from "./App";
import { CARDS } from "./lib/cards";
import { findQuestion, inCategory, LIMIT, SET } from "./lib/quiz";

beforeEach(() => localStorage.clear());

const question = () => {
  const found = findQuestion(screen.getByRole("heading", { level: 2 }).textContent ?? "");
  if (!found) throw new Error("no question on screen");
  return found;
};
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

it("keeps the cards of an old save, and doesn't tell which ones are missing", () => {
  localStorage.setItem("kpop-card-maze-save", JSON.stringify({ level: 4, cards: ["BLACKPINK", "bts-rm", "not a card"] }));
  render(<App />);
  expect(screen.getByRole("img", { name: `2 of ${CARDS.length} cards collected` })).toBeTruthy();
  press("Binder");
  expect(screen.getByText(`2 of ${CARDS.length} cards`)).toBeTruthy();
  expect(screen.getByText("BLACKPINK")).toBeTruthy();
  expect(screen.getByText("RM")).toBeTruthy();
  expect(screen.queryByText("TWICE")).toBeNull();
  expect(screen.getAllByRole("img", { name: "Card not won yet" }).length).toBe(CARDS.length - 2);
});

it("wins a card at the end of a good set", () => {
  render(<App />);
  press("Start");
  for (let i = 0; i < SET; i++) {
    fireEvent.click(screen.getByText(question().right));
    if (i < SET - 1) press("Next");
  }
  expect(screen.getByRole("img", { name: `1 of ${CARDS.length} cards collected` })).toBeTruthy();
  expect(screen.getByText(/^You won the .+ card!/)).toBeTruthy();
  press("New set");
  expect(question()).toBeTruthy();
});

it("asks from the category the player picks, and swaps a question", () => {
  render(<App />);
  press(/Everything/);
  press(/New bands/);
  press("Start");
  const first = question();
  expect(inCategory(first, "new")).toBe(true);
  press("Skip (2)");
  expect(question().text).not.toBe(first.text);
  expect(inCategory(question(), "new")).toBe(true);
  expect(screen.getByRole("button", { name: "Skip (1)" })).toBeTruthy();
});

it("takes the question away when the time is up, and keeps the binder shut until then", () => {
  vi.useFakeTimers();
  render(<App />);
  press("Start");
  const { text } = question();
  expect(screen.queryByRole("button", { name: "Binder" })).toBeNull();
  act(() => vi.advanceTimersByTime(LIMIT + 200));
  expect(screen.getByText("Time's up!")).toBeTruthy();
  expect(screen.queryByText(text)).toBeNull();
  expect(screen.getByRole("button", { name: "Binder" })).toBeTruthy();
  vi.useRealTimers();
});

it("swaps points for coins and buys something with them", () => {
  localStorage.setItem("kpop-card-maze-save", JSON.stringify({ cards: ["BTS"], points: 125 }));
  render(<App />);
  press("Shop");
  press("Swap for 12 coins");
  press("Buy Moonlit Laundry for 8 coins");
  expect(screen.getByText("4 coins")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Buy Moonlit Laundry/ })).toBeNull();
  press("Buy Mushroom for 12 coins");
  expect(screen.getByText("4 coins")).toBeTruthy();
  expect(screen.getByRole("img", { name: `1 of ${CARDS.length} cards collected` })).toBeTruthy();
});
