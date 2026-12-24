import { ARTISTS } from "./artists";
import type { Credit } from "./credits";
import { GROUPS_A } from "./members-a";
import { GROUPS_B } from "./members-b";

/** The most famous years of a group. Every member photo of the group was taken in these years. */
export interface Era {
  /** First and last year, both included. */
  from: number;
  to: number;
  /** The songs or albums that made these years the famous ones. */
  known: string;
}

export interface Member {
  /** Unique and stable, such as "bts-rm". Also the name of the photo file. Save this, not the position. */
  id: string;
  /** The group's name, exactly as in ARTISTS. */
  group: string;
  name: string;
  /** Day the photo was taken, as its page on Wikimedia Commons gives it: "2019-03-15". */
  taken: string;
  credit: Credit;
}

/** How members-*.ts write a group down: id, name, taken, file, author, license and, if needed, focus. */
export interface MemberGroup extends Era {
  group: string;
  members: readonly (readonly [string, string, string, string, string, string, string?])[];
}

const FILES = import.meta.glob<string>("../photos/members/*.jpg", { eager: true, query: "?url", import: "default" });

/** Address of a member's photo: a portrait of one person, face in the upper half. Null when the file is missing. */
export const memberPhoto = (member: Member): string | null => FILES[`../photos/members/${member.id}.jpg`] ?? null;

export const membersOf = (group: string): readonly Member[] => MEMBERS.filter((member) => member.group === group);

/** Only groups that are in the game: a group taken out of ARTISTS takes its members along. */
const GROUPS: readonly MemberGroup[] = [...GROUPS_A, ...GROUPS_B].filter(({ group }) =>
  ARTISTS.some(({ name }) => name === group),
);

export const ERAS: Readonly<Record<string, Era>> = Object.fromEntries(
  GROUPS.map(({ group, from, to, known }) => [group, { from, to, known }]),
);

/**
 * One photo for each member, openly licensed, from Wikimedia Commons. A member with no open
 * photo from the group's era is left out: src/photos/members/README.md lists them.
 */
export const MEMBERS: readonly Member[] = GROUPS.flatMap(({ group, members }) =>
  members.map(([id, name, taken, file, author, license, focus]) => ({
    id,
    group,
    name,
    taken,
    credit: focus ? { file, author, license, focus } : { file, author, license },
  })),
);
