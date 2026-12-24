import { expect, it } from "vitest";
import { ARTISTS } from "./artists";
import { CREDITS } from "./credits";
import { licenseUrl, photoOf, photoSlug, sourceUrl } from "./photos";

it("gives every artist a photo file name of its own", () => {
  const slugs = ARTISTS.map(({ name }) => photoSlug(name));
  expect(new Set(slugs).size).toBe(ARTISTS.length);
  expect(slugs.every((slug) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))).toBe(true);
});

it("credits only real cards, each with a photo and a license we know", () => {
  const names = new Set(ARTISTS.map(({ name }) => name));
  for (const [name, credit] of Object.entries(CREDITS)) {
    expect(names.has(name), name).toBe(true);
    expect(photoOf(name), name).not.toBeNull();
    expect(credit.license === "Public domain" || licenseUrl(credit.license) !== null, name).toBe(true);
  }
});

it("links to the photo's page and its license", () => {
  expect(sourceUrl({ file: "A & B's (1).jpg", author: "x", license: "CC BY 4.0" })).toBe(
    "https://commons.wikimedia.org/wiki/File:A_%26_B's_(1).jpg",
  );
  expect(licenseUrl("CC BY-SA 2.0")).toBe("https://creativecommons.org/licenses/by-sa/2.0/");
});
