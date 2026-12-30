import type { NextRequest } from "next/server";
import { prisma } from "@/server/db";
import { csrfError, csrfOk, json, routeSession, withSession } from "@/server/auth/next";
import { readJson } from "@/server/body";
import { clearBoards } from "@/server/leaderboard";

/** Moderation: { action: "hide", id: resultId } | { action: "ban" | "unban", id: userId } */
export async function POST(req: NextRequest) {
  if (!csrfOk(req)) return csrfError();
  const s = await routeSession(req);
  if (!s?.user.isAdmin) return json({ error: "forbidden" }, 403);
  const body = (await readJson(req, 1024)) as { action?: unknown; id?: unknown } | undefined;
  const id = typeof body?.id === "string" ? body.id : "";
  let count = 0;
  if (id && body?.action === "hide") {
    ({ count } = await prisma.result.updateMany({ where: { id }, data: { flagged: true, isPb: false, flagReason: "admin" } }));
  } else if (id && (body?.action === "ban" || body?.action === "unban")) {
    // an admin cannot be locked out from here
    ({ count } = await prisma.user.updateMany({ where: { id, isAdmin: false }, data: { banned: body.action === "ban" } }));
  } else return withSession(json({ error: "invalid" }, 400), s);
  if (!count) return withSession(json({ error: "not_found" }, 404), s);
  clearBoards();
  return withSession(json({ ok: true }), s);
}
