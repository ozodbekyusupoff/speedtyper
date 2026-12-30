import { randomBytes } from "node:crypto";
import { safeEqual, sessionId } from "./auth/session";

/** The start request leaves with the first key, so the server clock may start a little late. */
const SKEW_MS = 3_000;
const MAX_LATE_MS = 120_000;

const sign = (userId: string, id: string, at: number) => sessionId(`test:${userId}:${id}:${at}`);

/** Handed out when a signed-in user starts typing; proves the test took real time. */
export function issueTestToken(userId: string, now = Date.now()): string {
  const id = randomBytes(12).toString("hex");
  return `${id}.${now}.${sign(userId, id, now)}`;
}

/** Returns the one-time id (it becomes the result's primary key) or null. */
export function redeemTestToken(token: unknown, userId: string, durationSec: number, now = Date.now()): string | null {
  if (typeof token !== "string" || token.length > 200) return null;
  const [id, at, mac] = token.split(".");
  if (!id || !mac || !safeEqual(mac, sign(userId, id, Number(at)))) return null;
  const elapsed = now - Number(at);
  if (elapsed < durationSec * 1000 - SKEW_MS || elapsed > durationSec * 1000 + MAX_LATE_MS) return null;
  return id;
}
