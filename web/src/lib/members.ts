import type { Credit } from "./credits";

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

const FILES = import.meta.glob<string>("../photos/members/*.jpg", { eager: true, query: "?url", import: "default" });

/** Address of a member's photo: a portrait of one person, face in the upper half. Null when the file is missing. */
export const memberPhoto = (member: Member): string | null => FILES[`../photos/members/${member.id}.jpg`] ?? null;

export const membersOf = (group: string): readonly Member[] => MEMBERS.filter((member) => member.group === group);

export const ERAS: Readonly<Record<string, Era>> = {
  "BTS": { from: 2019, to: 2019, known: "\"Boy With Luv\" and Map of the Soul: Persona" },
  "BLACKPINK": { from: 2018, to: 2020, known: "\"DDU-DU DDU-DU\" to \"How You Like That\"" },
  "TWICE": { from: 2017, to: 2018, known: "\"Likey\" to \"What Is Love?\"" },
  "Stray Kids": { from: 2021, to: 2023, known: "\"Thunderous\" to \"S-Class\" and \"LALALALA\"" },
  "aespa": { from: 2024, to: 2024, known: "\"Supernova\" to \"Whiplash\"" },
  "NewJeans": { from: 2022, to: 2023, known: "\"Attention\" and \"Hype Boy\" to \"Super Shy\"" },
  "IVE": { from: 2022, to: 2023, known: "\"Love Dive\" to \"I AM\" and \"Baddie\"" },
  "LE SSERAFIM": { from: 2022, to: 2023, known: "\"Fearless\" and \"Antifragile\" to \"Unforgiven\"" },
  "SEVENTEEN": { from: 2022, to: 2023, known: "\"HOT\" to \"Super\" and \"God of Music\"" },
  "EXO": { from: 2013, to: 2015, known: "\"Growl\" to \"Call Me Baby\"" },
};

const row = (group: string, id: string, name: string, taken: string, file: string, author: string, license: string, focus?: string): Member => ({
  id,
  group,
  name,
  taken,
  credit: focus ? { file, author, license, focus } : { file, author, license },
});

/**
 * One photo for each member, openly licensed, from Wikimedia Commons. A member with no open
 * photo from the group's era is left out: src/photos/members/README.md lists them.
 */
export const MEMBERS: readonly Member[] = [
  row("BTS", "bts-rm", "RM", "2019-03-15", "RM for Dispatch \"Boy With Luv\" MV behind the scene shooting, 15 March 2019 03 (cropped).jpg", "Dispatch", "CC BY 3.0"),
  row("BTS", "bts-jin", "Jin", "2019-03-15", "Jin for Dispatch \"Boy With Luv\" MV behind the scene shooting, 15 March 2019 01 (cropped).jpg", "Min Kyung-bin for Dispatch", "CC BY 3.0"),
  row("BTS", "bts-suga", "SUGA", "2019-03-15", "Suga for Dispatch \"Boy With Luv\" MV behind the scene shooting, 15 March 2019 04 (cropped).jpg", "Min Kyung-bin for Dispatch", "CC BY 3.0"),
  row("BTS", "bts-j-hope", "j-hope", "2019-03-15", "J-Hope for Dispatch \"Boy With Luv\" MV behind the scene shooting, 15 March 2019 05 (cropped).jpg", "Min Kyung-bin for Dispatch", "CC BY 3.0"),
  row("BTS", "bts-jimin", "Jimin", "2019-03-15", "Park Ji-min for Dispatch \"Boy With Luv\" MV behind the scene shooting, 15 March 2019 03 (cropped).jpg", "Min Kyung-bin for Dispatch", "CC BY 3.0"),
  row("BTS", "bts-v", "V", "2019-03-15", "V for Dispatch \"Boy With Luv\" MV behind the scene shooting, 15 March 2019 04 (cropped).jpg", "Min Kyung-bin for Dispatch", "CC BY 3.0"),
  row("BTS", "bts-jung-kook", "Jung Kook", "2019-03-15", "Jungkook for Dispatch \"Boy With Luv\" MV behind the scene shooting, 15 March 2019 07 (cropped).jpg", "Min Kyung-bin for Dispatch", "CC BY 3.0"),
  row("BLACKPINK", "blackpink-jisoo", "Jisoo", "2019-01-05", "Kim Ji-soo at the Golden Disc Awards on January 5, 2019 (1).png", "Off The Page", "CC BY 4.0"),
  row("BLACKPINK", "blackpink-jennie", "Jennie", "2018-10-09", "Jennie Kim for Marie Claire Korea Magazine on October 9, 2018 (1).png", "Marie Claire Korea", "CC BY 3.0"),
  row("BLACKPINK", "blackpink-rose", "Rosé", "2018-08-19", "(180819) Rosé em um evento de fansign do Black Pink no Live Plaza da COEX em Seul.jpg", "Idol Hunter", "CC BY-SA 4.0"),
  row("BLACKPINK", "blackpink-lisa", "Lisa", "2019-06-21", "Blackpink Lisa 190621 3.png", "NewsInstar", "CC BY 3.0"),
  row("TWICE", "twice-nayeon", "Nayeon", "2017-10-30", "171030 트와이스 LIKEY 쇼케이스 나연.jpg", "월아조운", "CC BY 4.0"),
  row("TWICE", "twice-jeongyeon", "Jeongyeon", "2017-10-30", "171030 트와이스 LIKEY 쇼케이스 정연 (2).jpg", "월아조운", "CC BY 4.0"),
  row("TWICE", "twice-momo", "Momo", "2017-10-30", "171030 트와이스 LIKEY 쇼케이스 모모 (1).jpg", "월아조운", "CC BY 4.0"),
  row("TWICE", "twice-sana", "Sana", "2017-10-30", "171030 트와이스 LIKEY 쇼케이스 사나 (2).jpg", "월아조운", "CC BY 4.0"),
  row("TWICE", "twice-jihyo", "Jihyo", "2017-10-30", "171030 트와이스 LIKEY 쇼케이스 지효 (1).jpg", "월아조운", "CC BY 4.0"),
  row("TWICE", "twice-mina", "Mina", "2017-10-30", "171030 트와이스 LIKEY 쇼케이스 미나 (1).jpg", "월아조운", "CC BY 4.0"),
  row("TWICE", "twice-dahyun", "Dahyun", "2017-10-30", "171030 트와이스 LIKEY 쇼케이스 다현 (3).jpg", "월아조운", "CC BY 4.0"),
  row("TWICE", "twice-chaeyoung", "Chaeyoung", "2017-10-30", "171030 트와이스 LIKEY 쇼케이스 채영 (4).jpg", "월아조운", "CC BY 4.0"),
  row("TWICE", "twice-tzuyu", "Tzuyu", "2017-10-30", "171030 트와이스 LIKEY 쇼케이스 쯔위 (2).jpg", "월아조운", "CC BY 4.0"),
  row("Stray Kids", "stray-kids-lee-know", "Lee Know", "2022-02-11", "20220211 Lee Know of Stray Kids BeautyPlus.png", "beautypl", "CC BY 3.0"),
  row("Stray Kids", "stray-kids-changbin", "Changbin", "2021-08-29", "Stray Kids Changbin.jpg", "SBS Radio 에라오", "CC BY 3.0"),
  row("Stray Kids", "stray-kids-hyunjin", "Hyunjin", "2023-11-24", "Hyunjin of Stray Kids on November 24 2023.png", "K-POPIT 케이팝잇", "CC BY 3.0"),
  row("Stray Kids", "stray-kids-han", "HAN", "2023-11-21", "Han of Stray Kids, November 21, 2023.png", "티비텐", "CC BY 3.0"),
  row("Stray Kids", "stray-kids-felix", "Felix", "2023-06-28", "Felix of Stray Kids in Bulgari Photo Call, June 28, 2023.png", "티비텐", "CC BY 3.0"),
  row("Stray Kids", "stray-kids-seungmin", "Seungmin", "2022-10-18", "Kim Seung-min(Stray kids) 221018.jpg", "덬튜브 (DUCKtube)", "CC BY 3.0"),
  row("Stray Kids", "stray-kids-i-n", "I.N", "2023-09-29", "20230929 I.N.jpg", "K-POPIT 케이팝잇", "CC BY 3.0"),
  row("aespa", "aespa-karina", "Karina", "2024-11-30", "Aespa Karina 2024 MMA 2 (cropped).jpg", "10Asia", "CC BY 3.0"),
  row("aespa", "aespa-giselle", "Giselle", "2024-11-30", "Giselle at 2024 Melon Music Awards.png", "10Asia", "CC BY 3.0"),
  row("aespa", "aespa-winter", "Winter", "2024-11-30", "Winter at 2024 Melon Music Awards.png", "10Asia", "CC BY 3.0"),
  row("aespa", "aespa-ningning", "Ningning", "2024-11-30", "Aespa Ningning 2024 MMA 2.jpg", "10Asia", "CC BY 3.0"),
  row("NewJeans", "newjeans-minji", "Minji", "2023-09-05", "20230905 Minji (NewJeans).jpg", "K-POPIT 케이팝잇", "CC BY 3.0"),
  row("NewJeans", "newjeans-hanni", "Hanni", "2023-09-05", "20230905 Hanni (NewJeans).jpg", "K-POPIT 케이팝잇", "CC BY 3.0"),
  row("NewJeans", "newjeans-danielle", "Danielle", "2023-09-05", "20230905 Danielle (NewJeans).jpg", "K-POPIT 케이팝잇", "CC BY 3.0"),
  row("NewJeans", "newjeans-haerin", "Haerin", "2023-09-05", "20230905 Haerin (NewJeans).jpg", "K-POPIT 케이팝잇", "CC BY 3.0"),
  row("NewJeans", "newjeans-hyein", "Hyein", "2023-09-05", "20230905 Hyein (NewJeans).jpg", "K-POPIT 케이팝잇", "CC BY 3.0"),
  row("IVE", "ive-gaeul", "Gaeul", "2023-12-02", "MMA 2023 IVE Gaeul 2.jpg", "TenAsia", "CC BY-SA 4.0"),
  row("IVE", "ive-yujin", "Yujin", "2023-02-23", "IVE An Yujin in Marie Claire Korea Feb 23, 2023.jpg", "Marie Claire Korea", "CC BY 3.0", "50% 30%"),
  row("IVE", "ive-rei", "Rei", "2023-12-02", "MMA 2023 IVE Rei.jpg", "TenAsia", "CC BY-SA 4.0"),
  row("IVE", "ive-wonyoung", "Wonyoung", "2023-12-02", "2023 MMA IVE Wonyoung 1.jpg", "TenAsia", "CC BY 3.0"),
  row("IVE", "ive-liz", "Liz", "2023-05-13", "Ive Liz at Rimowa event on 13052023.jpg", "티비텐 TV10", "CC BY 3.0"),
  row("IVE", "ive-leeseo", "Leeseo", "2022-04-16", "Leeseo 220416 SBS Radio.png", "SBS Radio", "CC BY 3.0"),
  row("LE SSERAFIM", "le-sserafim-sakura", "Sakura", "2023-06-30", "20230630 Miyawaki Sakura (LE SSERAFIM).jpg", "티비텐", "CC BY 3.0"),
  row("LE SSERAFIM", "le-sserafim-kim-chaewon", "Kim Chaewon", "2023-03-06", "20230306 Kim Chae-won for Marie Claire Korea.png", "Marie Claire Korea", "CC BY 3.0"),
  row("LE SSERAFIM", "le-sserafim-huh-yunjin", "Huh Yunjin", "2023-06-30", "20230630 Huh Yun-jin (LE SSERAFIM).jpg", "K-POPIT 케이팝잇", "CC BY 3.0"),
  row("LE SSERAFIM", "le-sserafim-kazuha", "Kazuha", "2022-11-12", "KAZUHA - MARIE CLAIRE KOREA - 2022.11.12.jpg", "Marie Claire Korea", "CC BY 3.0"),
  row("LE SSERAFIM", "le-sserafim-hong-eunchae", "Hong Eunchae", "2023-12-12", "231212 Hong Eun Chae (LE SSERAFIM) Airport Departure.png", "K-POPIT 케이팝잇", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-s-coups", "S.Coups", "2023-08-30", "S.Coups for Marie Claire Korea 2023.png", "Marie Claire Korea", "CC BY-SA 3.0"),
  row("SEVENTEEN", "seventeen-jeonghan", "Jeonghan", "2023-01-18", "Jeonghan 230118.png", "TV Ten", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-jun", "Jun", "2023-11-18", "Wen Junhui at Unesco Youth Forum 231118.png", "Seventeen", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-hoshi", "Hoshi", "2022-10-14", "221014 HOSHI (SEVENTEEN).jpg", "SEVENTEEN", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-wonwoo", "Wonwoo", "2023-01-13", "230113 WONWOO.jpg", "SEVENTEEN", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-woozi", "Woozi", "2023-05-15", "Woozi 230515.jpg", "Seventeen", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-dk", "DK", "2023-07-08", "DK 230708.jpg", "Seventeen", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-the8", "The8", "2023-11-18", "The8 231118.png", "Seventeen", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-seungkwan", "Seungkwan", "2023-11-12", "Boo Seungkwan at Seventeen Street Event 231112.png", "Seventeen", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-vernon", "Vernon", "2023-01-05", "Vernon Black Eye.png", "Seventeen", "CC BY 3.0"),
  row("SEVENTEEN", "seventeen-dino", "Dino", "2023-12-13", "Dino Wait.png", "Seventeen", "CC BY 3.0"),
  row("EXO", "exo-xiumin", "Xiumin", "2015-10-09", "Xiumin performing in October 2015.jpg", "147 Company", "CC BY 4.0"),
  row("EXO", "exo-suho", "Suho", "2014-03-12", "Kim Joon Myun at the Hallyu Star Street on March 2014 02.jpg", "Waffles Club", "CC BY 4.0"),
  row("EXO", "exo-lay", "Lay", "2015-01-31", "Lay at fansigning event on January 31, 2015.png", "Always Be Pretty", "CC BY 4.0"),
  row("EXO", "exo-baekhyun", "Baekhyun", "2015-01-31", "Baekhyun at fansigning event on January 31, 2015.png", "Always Be Pretty", "CC BY 4.0"),
  row("EXO", "exo-chen", "Chen", "2013-12-29", "Kim Jong-dae at the 2013 SBS Gayo Daejeon 01.jpg", "The Vocalist", "CC BY 4.0"),
  row("EXO", "exo-chanyeol", "Chanyeol", "2014-07-16", "Chanyeol Park at the Fashion Kode 2014.jpg", "Jeon Han for Republic of Korea", "CC BY-SA 2.0"),
  row("EXO", "exo-d-o", "D.O.", "2015-01-31", "D.O. and Lay at fansigning event on January 31, 2015.png", "Always Be Pretty", "CC BY 4.0"),
  row("EXO", "exo-kai", "Kai", "2013-08-17", "Kai at a fansigning event on August 17, 2013 (cropped).jpg", "Fine, Thank U and U ?", "CC BY 4.0"),
  row("EXO", "exo-sehun", "Sehun", "2014-12-21", "Oh Se-hun at the 2014 SBS Gayo Daejun 01.jpg", "Mars Sehun", "CC BY 4.0"),
];
