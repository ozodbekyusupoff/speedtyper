import "server-only";
import { QUOTES, WORDS } from "./texts";
import type { Settings } from "@/lib/settings";
import { buildTestWords, quoteLanguageOf, testSignature, type InitialTest } from "@/components/test/testSetup";

/** Server-generated first test so the words are in the HTML (instant first paint). */
export function initialTestFor(s: Settings): InitialTest | null {
  if (s.mode === "custom") return null;
  const built = buildTestWords(s, WORDS[s.language], QUOTES[quoteLanguageOf(s.language)], "");
  if (!built) return null;
  return { signature: testSignature(s), words: built.words, quote: built.quote };
}
