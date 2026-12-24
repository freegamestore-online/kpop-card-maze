import { expect, it } from "vitest";
import { ARTISTS } from "./artists";
import { ERAS, MEMBERS, memberPhoto, membersOf } from "./members";
import { licenseUrl } from "./photos";

it("gives every member an id, a photo and a license of their own", () => {
  expect(new Set(MEMBERS.map(({ id }) => id)).size).toBe(MEMBERS.length);
  expect(new Set(MEMBERS.map(({ credit }) => credit.file)).size).toBe(MEMBERS.length);
  for (const member of MEMBERS) {
    expect(member.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(memberPhoto(member), member.id).not.toBeNull();
    expect(licenseUrl(member.credit.license), member.id).not.toBeNull();
  }
});

it("uses only photos from the own era of a group in the game", () => {
  const groups = new Set(ARTISTS.map(({ name }) => name));
  for (const { id, group, taken } of MEMBERS) {
    const era = ERAS[group];
    expect(groups.has(group) && era !== undefined, id).toBe(true);
    const year = Number(taken.slice(0, 4));
    expect(era && year >= era.from && year <= era.to, id).toBe(true);
  }
});

it("finds the members of a group", () => {
  expect(membersOf("BTS")).toHaveLength(7);
  expect(membersOf("No such group")).toEqual([]);
});
