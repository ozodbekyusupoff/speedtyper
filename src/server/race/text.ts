import { QUOTES, WORDS } from "../texts";
import { generateWords, languageInfo, pickQuote } from "../../lib/typing/words";
import { quoteLenCode, type RaceLanguage, type TextType } from "../../lib/race/protocol";

export function raceText(lang: RaceLanguage, tt: TextType, len: number): { text: string; src: string | null } {
  if (tt === "quote") {
    const q = pickQuote(QUOTES[languageInfo(lang).quotes], quoteLenCode(len));
    return { text: q.text, src: `${q.author} — ${q.source}` };
  }
  return { text: generateWords(WORDS[lang], len).join(" "), src: null };
}
