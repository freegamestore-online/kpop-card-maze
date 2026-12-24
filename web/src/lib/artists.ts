export type Kind = "girl" | "boy";

export interface Artist {
  name: string;
  kind: Kind;
  debut: number;
  song: string;
}

export const KIND_LABEL: Record<Kind, string> = {
  girl: "Girl group",
  boy: "Boy group",
};

const row = (kind: Kind, name: string, debut: number, song: string): Artist => ({ name, kind, debut, song });

/**
 * Only popular groups that debuted in 2010 or later, no solo singers. Popular means at least 2 million monthly listeners on
 * Spotify in December 2026. To add one, add a row at the end: card art is derived from the position.
 */
export const ARTISTS: readonly Artist[] = [
  row("girl", "Red Velvet", 2014, "Psycho"),
  row("girl", "TWICE", 2015, "Cheer Up"),
  row("girl", "BLACKPINK", 2016, "DDU-DU DDU-DU"),
  row("girl", "i-dle", 2018, "Tomboy"),
  row("girl", "ITZY", 2019, "Dalla Dalla"),
  row("girl", "aespa", 2020, "Next Level"),
  row("girl", "IVE", 2021, "Love Dive"),
  row("girl", "NMIXX", 2022, "O.O"),
  row("girl", "LE SSERAFIM", 2022, "Antifragile"),
  row("girl", "NewJeans", 2022, "Ditto"),
  row("girl", "FIFTY FIFTY", 2022, "Cupid"),
  row("girl", "KISS OF LIFE", 2023, "Sticky"),
  row("girl", "BABYMONSTER", 2024, "Sheesh"),
  row("girl", "ILLIT", 2024, "Magnetic"),
  row("girl", "MEOVV", 2024, "Meow"),
  row("girl", "Hearts2Hearts", 2025, "The Chase"),
  row("girl", "KiiiKiii", 2025, "I Do Me"),
  row("boy", "EXO", 2012, "Growl"),
  row("boy", "BTS", 2013, "Dynamite"),
  row("boy", "GOT7", 2014, "Just Right"),
  row("boy", "iKON", 2015, "Love Scenario"),
  row("boy", "SEVENTEEN", 2015, "Very Nice"),
  row("boy", "DAY6", 2015, "You Were Beautiful"),
  row("boy", "NCT 127", 2016, "Kick It"),
  row("boy", "Stray Kids", 2018, "God's Menu"),
  row("boy", "ATEEZ", 2018, "Wonderland"),
  row("boy", "TOMORROW X TOGETHER", 2019, "Crown"),
  row("boy", "ENHYPEN", 2020, "Bite Me"),
  row("boy", "BOYNEXTDOOR", 2023, "Earth, Wind & Fire"),
  row("boy", "RIIZE", 2023, "Get a Guitar"),
  row("boy", "TWS", 2024, "Plot Twist"),
  row("boy", "CORTIS", 2025, "What You Want"),
];
