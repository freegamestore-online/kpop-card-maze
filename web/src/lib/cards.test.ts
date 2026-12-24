import { expect, it } from "vitest";
import { ARTISTS } from "./artists";
import { CARDS, findCard } from "./cards";
import { MEMBERS } from "./members";

it("has one card for each act and each of its members, all with a photo", () => {
  const members = MEMBERS.filter((m) => ARTISTS.some((a) => a.name === m.group));
  expect(CARDS.length).toBe(ARTISTS.length + members.length);
  expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
  expect(CARDS.filter((c) => !c.photo)).toEqual([]);
});

it("keeps the ids of the cards players won before there were members", () => {
  for (const { name } of ARTISTS) expect(findCard(name)?.member).toBe(false);
});

it("puts the members right after their group", () => {
  const at = CARDS.findIndex((c) => c.id === "BLACKPINK");
  expect(CARDS.slice(at + 1, at + 5).map((c) => c.lines[0])).toEqual(Array(4).fill("BLACKPINK"));
  expect(CARDS[at + 5]?.member).toBe(false);
});
