import { ARTISTS, KIND_LABEL, type Kind } from "./artists";
import type { Credit } from "./credits";
import { ERAS, memberPhoto, membersOf } from "./members";
import { photoOf } from "./photos";

/** A card to win: one for each act, and one for each group member we have a good photo of. */
export interface Card {
  /** Saved in the player's binder: the act's name, or the member's id. */
  id: string;
  name: string;
  /** What the card says under the name. */
  lines: readonly [string, string];
  /** What it says full screen. */
  about: string;
  /** The act's kind. A member has the kind of their group. */
  kind: Kind;
  member: boolean;
  photo: { src: string; credit: Credit } | null;
}

/** All cards in binder order: the oldest act first, each group followed by its members. */
export const CARDS: readonly Card[] = [...ARTISTS]
  .sort((a, b) => a.debut - b.debut)
  .flatMap(({ name, kind, debut, song }): Card[] => [
    {
      id: name,
      name,
      lines: [`${KIND_LABEL[kind]}, ${debut}`, song],
      about: `${KIND_LABEL[kind]}, debut ${debut}. Known for “${song}”.`,
      kind,
      member: false,
      photo: photoOf(name),
    },
    ...membersOf(name).map((member): Card => {
      const src = memberPhoto(member);
      const year = member.taken.slice(0, 4);
      const known = ERAS[name]?.known.replace(/"([^"]*)"/g, "“$1”");
      return {
        id: member.id,
        name: member.name,
        lines: [name, year],
        about: `Member of ${name}. Photo from ${year}${known ? `, the time of ${known}` : ""}.`,
        kind,
        member: true,
        photo: src ? { src, credit: member.credit } : null,
      };
    }),
  ]);

export const findCard = (id: string): Card | undefined => CARDS.find((card) => card.id === id);
