import { describe, expect, it, vi } from "vitest";
import { TypingEngine } from "@/lib/typing/engine";
import { buildTestWords, makeSpec } from "@/components/test/testSetup";
import { DEFAULT_SETTINGS, sanitizeSettings } from "@/lib/settings";
import { generateWords } from "@/lib/typing/words";
import { WORDS } from "@/server/texts";
import { evaluate, type Submission } from "@/server/submission";
import { issueTestToken, redeemTestToken } from "@/server/testToken";

vi.mock("server-only", () => ({}));

/** Type a test the way the browser does: human-like gaps, a typo + fix now and then. */
function play(over: Partial<Submission> = {}, gap = 150) {
  const language = over.language ?? "english";
  const seconds = Number(over.mode2 ?? 30);
  const words = over.words ?? generateWords(WORDS[language], 200);
  const e = new TypingEngine(words, { mode: "time", timeLimit: seconds, freedom: true });
  const start = 5000;
  let t = start;
  let n = 0;
  let second = 0;
  const key = (fn: (now: number) => void) => {
    while (start + (second + 1) * 1000 <= t && !e.finished) e.tick(++second);
    if (!e.finished) fn(t);
    n++;
    t += gap * (0.7 + ((n * 37) % 90) / 150);
  };
  outer: for (const w of words) {
    for (const ch of w) {
      if (n % 40 === 17) {
        key((now) => e.insert("#", now));
        key((now) => e.backspace(now));
      }
      key((now) => e.insert(ch, now));
      if (e.finished) break outer;
    }
    key((now) => e.insert(" ", now));
    if (e.finished) break;
  }
  const submission: Submission = {
    mode: "time",
    mode2: String(seconds),
    language,
    punctuation: false,
    numbers: false,
    log: e.log,
    end: seconds * 1000,
    restarts: 0,
    incompleteTime: 0,
    ...over,
    words: words.slice(0, e.furthest + 1),
  };
  return { submission, result: e.result() };
}

describe("evaluate (server replay)", () => {
  it("computes the same speed and accuracy as the browser", () => {
    const { submission, result } = play();
    const r = evaluate(JSON.parse(JSON.stringify(submission)));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(result.wpm).toBeGreaterThan(50);
    expect(r.value.wpm).toBeCloseTo(result.wpm, 1);
    expect(r.value.acc).toBeCloseTo(result.acc, 1);
    expect(r.value.acc).toBeLessThan(100);
  });

  it.each(["uzbek_it", "english_proverbs", "russian_history", "code_python"] as const)("accepts the %s topic", (language) => {
    expect(evaluate(play({ language }).submission).ok).toBe(true);
  });

  it("adds no punctuation to code and proverbs, so they are accepted with the switch on", () => {
    const s = { ...DEFAULT_SETTINGS, mode: "time" as const, time: 30 as const, language: "code_python" as const, punctuation: true, numbers: true };
    const spec = makeSpec(1, s, [], null);
    expect([spec.punctuation, spec.numbers]).toEqual([false, false]);
    for (let i = 0; i < 20; i++) expect(evaluate(play({ language: s.language, words: buildTestWords(s, WORDS.code_python, null, "")!.words }).submission).ok).toBe(true);
  });

  it("moves quote mode to time for topics without quotes", () => {
    expect(sanitizeSettings({ v: DEFAULT_SETTINGS.v, mode: "quote", language: "code_python" }).mode).toBe("time");
    expect(sanitizeSettings({ v: DEFAULT_SETTINGS.v, mode: "quote", language: "uzbek" }).mode).toBe("quote");
  });

  it("refuses words the typist never reached", () => {
    const { submission } = play({ words: buildTestWords({ ...DEFAULT_SETTINGS, mode: "time", language: "english", punctuation: false, numbers: false }, WORDS.english, null, "")!.words });
    expect(evaluate(submission).ok).toBe(true);
    expect(evaluate({ ...submission, words: [...submission.words, "problem"] }).ok).toBe(false);
  });

  it("does not slow down with the length of the log", () => {
    const n = 39_000;
    const log = { t: Array.from({ length: n }, (_, i) => i * 90), k: Array.from({ length: n }, (_, i) => (i % 2 ? " " : "a")) };
    const at = performance.now();
    evaluate({ mode: "zen", mode2: "zen", language: "english", punctuation: false, numbers: false, words: [], log, end: n * 90, restarts: 0, incompleteTime: 0 });
    expect(performance.now() - at).toBeLessThan(400);
  });

  it("ignores a speed the client claims", () => {
    const { submission, result } = play();
    const r = evaluate({ ...submission, wpm: 300, acc: 100 });
    expect(r.ok && r.value.wpm).toBeCloseTo(result.wpm, 1);
  });

  it("rejects text the site never generates", () => {
    expect(evaluate(play({ words: Array(300).fill("a") }).submission)).toEqual({ ok: false, reason: "unknown_text" });
    expect(evaluate(play({ words: Array.from({ length: 300 }, (_, i) => (i % 2 ? "problem" : "government")) }).submission)).toEqual({ ok: false, reason: "unknown_text" });
  });

  it("rejects impossible speed and broken logs", () => {
    expect(evaluate(play({}, 25).submission).ok).toBe(false);
    const { submission } = play();
    expect(evaluate({ ...submission, log: { t: [...submission.log.t].reverse(), k: submission.log.k } }).ok).toBe(false);
    expect(evaluate({ ...submission, log: { t: [1], k: [] } })).toEqual({ ok: false, reason: "invalid_body" });
    expect(evaluate(null)).toEqual({ ok: false, reason: "invalid_body" });
  });
});

describe("test token", () => {
  const now = 1_800_000_000_000;
  it("is valid once the test time has really passed, for its owner only", () => {
    const token = issueTestToken("u1", now);
    expect(redeemTestToken(token, "u1", 30, now + 30_200)).toBe(token.split(".")[0]);
    expect(redeemTestToken(token, "u1", 30, now + 2_000)).toBeNull();
    expect(redeemTestToken(token, "u1", 30, now + 600_000)).toBeNull();
    expect(redeemTestToken(token, "u2", 30, now + 30_200)).toBeNull();
    expect(redeemTestToken(token.replace(/\.\d+\./, `.${now - 60_000}.`), "u1", 30, now)).toBeNull();
    expect(redeemTestToken(undefined, "u1", 30, now)).toBeNull();
  });
});
