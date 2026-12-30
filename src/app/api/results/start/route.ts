import type { NextRequest } from "next/server";
import { csrfError, csrfOk, json, routeSession, withSession } from "@/server/auth/next";
import { limiter } from "@/server/ratelimit";
import { issueTestToken } from "@/server/testToken";

export async function POST(req: NextRequest) {
  if (!csrfOk(req)) return csrfError();
  const s = await routeSession(req);
  if (!s) return json({ error: "unauthorized" }, 401);
  const wait = limiter("start-user", 90, 60_000).hit(s.user.id);
  if (wait) return withSession(json({ error: "rate", retryAfter: wait }, 429, { "retry-after": String(wait) }), s);
  return withSession(json({ token: issueTestToken(s.user.id) }), s);
}
