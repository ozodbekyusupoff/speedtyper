import english from "../data/words/english.json";
import english1k from "../data/words/english_1k.json";
import uzbek from "../data/words/uzbek.json";
import russian from "../data/words/russian.json";
import topics from "../data/topics.json";
import qEnglish from "../data/quotes/english.json";
import qUzbek from "../data/quotes/uzbek.json";
import qRussian from "../data/quotes/russian.json";
import type { LanguageId, Quote, QuoteLanguage } from "../lib/typing/words";

export const WORDS: Record<LanguageId, string[]> = {
  english: english.words,
  english_1k: english1k.words,
  uzbek: uzbek.words,
  russian: russian.words,
  ...topics,
};
export const QUOTES: Record<QuoteLanguage, Quote[]> = { english: qEnglish.quotes, uzbek: qUzbek.quotes, russian: qRussian.quotes };
