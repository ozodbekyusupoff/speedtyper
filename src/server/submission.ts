import { TypingEngine, type EngineResult, type TestMode } from "../lib/typing/engine";
import { validateResult, type ValidationResult } from "../lib/anticheat";
import { isLanguage, languageInfo, type LanguageId } from "../lib/typing/words";
import { QUOTES, WORDS } from "./texts";

/** What the browser sends: the text and the keys, never the speed. */
export interface Submission {
  mode: TestMode;
  mode2: string;
  language: LanguageId;
  punctuation: boolean;
  numbers: boolean;
  words: string[];
  log: { t: number[]; k: string[] };
  /** ms from the first key to the end (only zen mode ends without a key) */
  end: number;
  restarts: number;
  incompleteTime: number;
}

const MAX_KEYS = 40_000;
const tokenCache = new Map<LanguageId, { set: Set<string>; mean: number }>();

function tokens(lang: LanguageId) {
  let v = tokenCache.get(lang);
  if (!v) {
    const all = WORDS[lang].flatMap((w) => w.split(" "));
    v = { set: new Set(all), mean: all.reduce((a, w) => a + w.length, 0) / all.length };
    tokenCache.set(lang, v);
  }
  return v;
}

/** The text must be one our own generator could have produced (no "a a a a" tests). */
function textOk(s: Submission): boolean {
  if (s.mode === "zen" || s.mode === "custom") return true;
  if (s.mode === "quote") {
    const text = s.words.join(" ");
    return QUOTES[languageInfo(s.language).quotes].some((q) => q.text.split(" ").filter(Boolean).join(" ") === text);
  }
  if (s.mode === "words" && s.words.length !== Number(s.mode2)) return false;
  if (new Set(s.words).size < Math.min(10, s.words.length / 3)) return false;
  const { set, mean } = tokens(s.language);
  const phrases = WORDS[s.language].some((w) => w.includes(" "));
  let chars = 0;
  for (let i = 0; i < s.words.length; i++) {
    const w = s.words[i];
    chars += w.length;
    if (!phrases && !s.punctuation && !s.numbers && i > 0 && w === s.words[i - 1]) return false;
    if (set.has(w)) continue;
    if (s.numbers && /^\d{1,4}[.,?!:;]?$/.test(w)) continue;
    if (!s.punctuation) return false;
    const core = w.replace(/^["(]/, "").replace(/[.,?!:;")]+$/, "");
    if (w !== "-" && !/^\d{1,4}$/.test(core) && !set.has(core) && !set.has(core[0]?.toLowerCase() + core.slice(1))) return false;
  }
  return s.words.length < 20 || chars / s.words.length > mean * 0.4;
}

function replay(s: Submission): EngineResult | null {
  const e = new TypingEngine(s.words, { mode: s.mode, timeLimit: s.mode === "time" ? Number(s.mode2) : 0, freedom: true });
  const start = 1000;
  let second = 0;
  let last = 0;
  const tickTo = (ms: number) => {
    while ((second + 1) * 1000 <= ms) e.tick(++second);
  };
  for (let i = 0; i < s.log.k.length; i++) {
    const t = s.log.t[i];
    const k = s.log.k[i];
    if (t < last || e.finished) return null;
    last = t;
    tickTo(t);
    if (k === "\b") e.backspace(start + t);
    else if (k === "\x7f") e.backspace(start + t, true);
    else e.insert(k, start + t);
  }
  if (s.mode === "time") tickTo(Number(s.mode2) * 1000);
  else if (s.mode === "zen") e.finish(start + Math.max(last, s.end));
  // words that were never reached must not pad out a repetitive text
  if (s.mode === "time" && s.words.length > e.furthest + 1) return null;
  return e.finished ? e.result() : null;
}

const isStr = (v: unknown, max: number): v is string => typeof v === "string" && v.length > 0 && v.length <= max;

function parse(input: unknown): Submission | null {
  if (!input || typeof input !== "object") return null;
  const p = input as Record<string, unknown>;
  const log = p.log as { t?: unknown; k?: unknown } | undefined;
  if (!["time", "words", "quote", "zen", "custom"].includes(p.mode as string) || !isStr(p.mode2, 16) || !isLanguage(p.language)) return null;
  if (typeof p.punctuation !== "boolean" || typeof p.numbers !== "boolean") return null;
  if (p.mode === "time" && !(Number(p.mode2) >= 1 && Number(p.mode2) <= 3600)) return null;
  if (!Array.isArray(p.words) || p.words.length > 20_000 || !p.words.every((w) => isStr(w, 200))) return null;
  if (p.mode !== "zen" && p.words.length === 0) return null;
  if (!log || !Array.isArray(log.t) || !Array.isArray(log.k) || log.t.length !== log.k.length || log.k.length > MAX_KEYS) return null;
  if (!log.t.every((t) => Number.isInteger(t) && t >= 0 && t <= 7_200_000) || !log.k.every((k) => isStr(k, 4))) return null;
  if (typeof p.end !== "number" || !(p.end >= 0 && p.end <= 7_200_000)) return null;
  return input as Submission;
}

/** Replay a submitted key log and validate the result the server computed from it. */
export function evaluate(input: unknown): ValidationResult {
  const s = parse(input);
  if (!s) return { ok: false, reason: "invalid_body" };
  if (!textOk(s)) return { ok: false, reason: "unknown_text" };
  const r = replay(s);
  if (!r) return { ok: false, reason: "replay_failed" };
  const c = r.counts;
  return validateResult({
    ...r,
    mode: s.mode,
    mode2: s.mode2,
    language: s.language,
    punctuation: s.punctuation,
    numbers: s.numbers,
    chars: {
      correctWord: c.correctWordChars,
      correct: c.correctChars,
      incorrect: c.incorrectChars,
      extra: c.extraChars,
      missed: c.missedChars,
      spaces: c.spaces,
      correctSpaces: c.correctSpaces,
    },
    restarts: s.restarts,
    incompleteTime: s.incompleteTime,
  });
}
