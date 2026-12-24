export interface Credit {
  /** File name on Wikimedia Commons. */
  file: string;
  author: string;
  /** "Public domain", or a Creative Commons license such as "CC BY 4.0". */
  license: string;
  /** Who is in the photo, when it is not the whole act. */
  shows?: string;
  /** CSS object-position that keeps the faces inside the card. */
  focus?: string;
}

/**
 * Where each photo in src/photos comes from. Every photo keeps its own license,
 * apart from the MIT license of the code. A photo without a row here is not shown.
 */
export const CREDITS: Readonly<Record<string, Credit>> = {
  "BTS": { file: "BTS during a White House press conference May 31, 2022 (cropped).jpg", author: "The White House", license: "Public domain" },
  "ATEEZ": { file: "ATEEZ in August 2024 (cropped).jpg", author: "pinkllamanade", license: "CC BY-SA 2.0" },
  "IU": { file: "IU at the Estée Lauder launch event, 26 February 2026 (10).png", author: "티비텐", license: "CC BY 4.0" },
};
