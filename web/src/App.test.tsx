import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import App from "./App";
import { findQuestion } from "./lib/quiz";

beforeEach(() => localStorage.clear());

it("opens straight on a question and keeps the cards of an old save", () => {
  localStorage.setItem("kpop-card-maze-save", JSON.stringify({ level: 4, cards: ["IU", "not an artist"] }));
  render(<App />);
  expect(findQuestion(screen.getByRole("heading", { level: 2 }).textContent ?? "")).toBeTruthy();
  expect(screen.getByRole("img", { name: "1 of 72 cards collected" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Binder" }));
  expect(screen.getByText("1 of 72 cards")).toBeTruthy();
});

it("wins a card for the third right answer in a row", () => {
  render(<App />);
  for (let i = 0; i < 3; i++) {
    const question = findQuestion(screen.getByRole("heading", { level: 2 }).textContent ?? "");
    fireEvent.click(screen.getByText(question?.right ?? ""));
    if (i < 2) fireEvent.click(screen.getByRole("button", { name: "Next" }));
  }
  expect(screen.getByRole("img", { name: "1 of 72 cards collected" })).toBeTruthy();
  expect(screen.getByText(/^You won the .+ card!$/)).toBeTruthy();
});
