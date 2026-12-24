import { CREDITS, type Credit } from "./credits";

const FILES = import.meta.glob<string>("../photos/*.jpg", { eager: true, query: "?url", import: "default" });

/** File name of an artist's photo, without ".jpg": "f(x)" is "f-x". */
export const photoSlug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export interface Photo {
  src: string;
  credit: Credit;
}

/** The game's own photo of an artist. A file with no credit in credits.ts is never shown. */
export function photoOf(name: string): Photo | null {
  const credit = CREDITS[name];
  const src = FILES[`../photos/${photoSlug(name)}.jpg`];
  return credit && src ? { src, credit } : null;
}

export const sourceUrl = (credit: Credit): string =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(credit.file.replaceAll(" ", "_"))}`;

/** "CC BY-SA 2.0" links to its deed, and "CC BY 2.0 KR" to the Korean one. Public domain photos have none. */
export function licenseUrl(license: string): string | null {
  const parts = /^CC (BY(?:-SA)?) (\d\.\d)( KR)?$/.exec(license);
  return parts ? `https://creativecommons.org/licenses/${parts[1]?.toLowerCase()}/${parts[2]}/${parts[3] ? "kr/" : ""}` : null;
}
