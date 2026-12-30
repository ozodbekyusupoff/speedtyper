import { dayKey, dayKeyToUtcMidnight } from "./format";

/** Leaderboard periods, all in Asia/Tashkent calendar time. */
export const PERIODS = ["day", "week", "month", "all"] as const;
export type Period = (typeof PERIODS)[number];

/** Ranking metric: words per minute or correct characters per minute. */
export const METRICS = ["wpm", "cpm"] as const;
export type Metric = (typeof METRICS)[number];

export const isPeriod = (v: unknown): v is Period => typeof v === "string" && (PERIODS as readonly string[]).includes(v);
export const isMetric = (v: unknown): v is Metric => typeof v === "string" && (METRICS as readonly string[]).includes(v);

const DAY_MS = 86400_000;

/** UTC instant of this week's Monday 00:00 in Asia/Tashkent (UTC+5, no DST). */
function weekStart(key: number): number {
  const midnight = dayKeyToUtcMidnight(key);
  const weekday = (new Date(midnight + 5 * 3600_000).getUTCDay() + 6) % 7;
  return midnight - weekday * DAY_MS;
}

/**
 * Inclusive YYYYMMDD range of the current period (null = all time).
 * The month range uses 00 and 99 bounds so it needs no calendar math.
 */
export function periodDayRange(period: Period, now: Date | number = Date.now()): { from: number; to: number } | null {
  const key = dayKey(now);
  switch (period) {
    case "day":
      return { from: key, to: key };
    case "week":
      return { from: dayKey(weekStart(key)), to: key };
    case "month": {
      const ym = Math.floor(key / 100) * 100;
      return { from: ym, to: ym + 99 };
    }
    default:
      return null;
  }
}

/** UTC instant at which the current period started (null = all time). */
export function periodStart(period: Period, now: Date | number = Date.now()): Date | null {
  const key = dayKey(now);
  switch (period) {
    case "day":
      return new Date(dayKeyToUtcMidnight(key));
    case "week":
      return new Date(weekStart(key));
    case "month":
      return new Date(dayKeyToUtcMidnight(Math.floor(key / 100) * 100 + 1));
    default:
      return null;
  }
}

/** Cache-key fragment that changes when the period rolls over. */
export function periodKey(period: Period, now: Date | number = Date.now()): string {
  const r = periodDayRange(period, now);
  return r ? `${period}${r.from}` : "all";
}
