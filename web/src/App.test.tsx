import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

it("opens straight on the maze and shows saved cards in the binder", () => {
  localStorage.setItem("kpop-card-maze-save", JSON.stringify({ level: 4, cards: ["IU", "not an artist"] }));
  render(<App />);
  expect(screen.getByRole("img", { name: /^maze/i })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Binder" }));
  expect(screen.getByText("1 of 72 cards")).toBeTruthy();
  expect(screen.getByText("IU")).toBeTruthy();
});
