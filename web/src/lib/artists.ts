export type Kind = "girl" | "boy" | "solo" | "mixed";

export interface Artist {
  name: string;
  kind: Kind;
  debut: number;
  song: string;
}

export const KIND_LABEL: Record<Kind, string> = {
  girl: "Girl group",
  boy: "Boy group",
  solo: "Soloist",
  mixed: "Mixed group",
};

const row = (kind: Kind, name: string, debut: number, song: string): Artist => ({ name, kind, debut, song });

/** Only acts that debuted in 2010 or later. To add one, add a row at the end: card art is derived from the position. */
export const ARTISTS: readonly Artist[] = [
  row("girl", "Apink", 2011, "Mr. Chu"),
  row("girl", "EXID", 2012, "Up & Down"),
  row("girl", "MAMAMOO", 2014, "HIP"),
  row("girl", "Red Velvet", 2014, "Psycho"),
  row("girl", "GFRIEND", 2015, "Rough"),
  row("girl", "TWICE", 2015, "Cheer Up"),
  row("girl", "BLACKPINK", 2016, "DDU-DU DDU-DU"),
  row("girl", "i-dle", 2018, "Tomboy"),
  row("girl", "ITZY", 2019, "Dalla Dalla"),
  row("girl", "aespa", 2020, "Next Level"),
  row("girl", "STAYC", 2020, "ASAP"),
  row("girl", "IVE", 2021, "Love Dive"),
  row("girl", "Kep1er", 2022, "Wa Da Da"),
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
  row("boy", "INFINITE", 2010, "Be Mine"),
  row("boy", "EXO", 2012, "Growl"),
  row("boy", "BTS", 2013, "Dynamite"),
  row("boy", "GOT7", 2014, "Just Right"),
  row("boy", "WINNER", 2014, "Really Really"),
  row("boy", "iKON", 2015, "Love Scenario"),
  row("boy", "MONSTA X", 2015, "Shoot Out"),
  row("boy", "SEVENTEEN", 2015, "Very Nice"),
  row("boy", "DAY6", 2015, "You Were Beautiful"),
  row("boy", "ASTRO", 2016, "Baby"),
  row("boy", "NCT 127", 2016, "Kick It"),
  row("boy", "Stray Kids", 2018, "God's Menu"),
  row("boy", "ATEEZ", 2018, "Wonderland"),
  row("boy", "TOMORROW X TOGETHER", 2019, "Crown"),
  row("boy", "TREASURE", 2020, "Jikjin"),
  row("boy", "ENHYPEN", 2020, "Bite Me"),
  row("boy", "BOYNEXTDOOR", 2023, "Earth, Wind & Fire"),
  row("boy", "ZEROBASEONE", 2023, "In Bloom"),
  row("boy", "RIIZE", 2023, "Get a Guitar"),
  row("boy", "TWS", 2024, "Plot Twist"),
  row("boy", "CORTIS", 2025, "What You Want"),
  row("solo", "HyunA", 2010, "Bubble Pop!"),
  row("solo", "SUNMI", 2013, "Gashina"),
  row("solo", "TAEMIN", 2014, "Move"),
  row("solo", "TAEYEON", 2015, "I"),
  row("solo", "CHUNG HA", 2017, "Gotta Go"),
  row("mixed", "AKMU", 2014, "How Can I Love the Heartbreak"),
  row("mixed", "KARD", 2017, "Hola Hola"),
];
