"use client";

/**
 * The three daily widgets under the typing test (settings.dashboard).
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { useT } from "@/components/providers/I18nProvider";
import { ChevronRightIcon, TrophyIcon, UsersIcon } from "@/components/ui/icons";
import { levelProgress, tierForLevel, type UserProgress } from "@/lib/xp";
import { fmtInt } from "@/lib/format";
import { api } from "@/lib/client/api";
import type { DictKey } from "@/lib/i18n";

const GiftIcon = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12 5 5 9-10" />
  </svg>
);

interface LeaderRow {
  rank: number;
  username: string;
  wpm: number;
}

export function Widgets({
  progress,
  username,
  challenge,
  board,
}: {
  progress: UserProgress | null;
  username: string | null;
  challenge: { target: number; best: number };
  board: { time: string; lang: string };
}) {
  const t = useT();
  const p = progress ? levelProgress(progress.xp) : null;
  const next = p ? Math.min(p.level + 1, 100) : 2;
  const nextTier = tierForLevel(next);
  const cDone = challenge.best >= challenge.target;
  const [rows, setRows] = useState<LeaderRow[] | null>(null);

  useEffect(() => {
    let off = false;
    void api<{ rows?: LeaderRow[] }>(`/api/leaderboard?type=speed&period=day&time=${board.time}&lang=${board.lang}`).then((r) => {
      if (!off) setRows(r.ok && Array.isArray(r.data.rows) ? r.data.rows : []);
    });
    return () => {
      off = true;
    };
  }, [board.time, board.lang]);

  const mine = username && rows ? rows.find((r) => r.username === username) : null;
  const shown = rows ? [...rows.slice(0, mine && mine.rank > 2 ? 1 : 2), ...(mine && mine.rank > 2 ? [mine] : [])] : [];

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {/* daily challenge */}
      <div className="card card-hover flex items-center gap-4 p-5">
        <span className="tile !h-12 !w-12">
          <TrophyIcon size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{t("dash.challenge")}</div>
          <div className="mt-0.5 text-sm text-main">{t("dash.challengeDesc", { n: challenge.target })}</div>
          <div className="mt-3 flex items-center gap-3">
            <div className="meter flex-1">
              <span style={{ transform: `scaleX(${Math.min(1, challenge.best / challenge.target)})` }} />
            </div>
            <span className="shrink-0 text-xs text-sub tabular">
              {Math.round(challenge.best)} / {challenge.target}
            </span>
          </div>
        </div>
        <span
          className={`grid h-7 w-7 shrink-0 place-items-center self-end rounded-full transition-colors ${cDone ? "bg-main text-bg" : "text-sub shadow-[inset_0_0_0_1.5px_var(--border-strong)]"}`}
          aria-label={cDone ? "✓" : undefined}
        >
          {cDone ? <CheckIcon /> : null}
        </span>
      </div>

      {/* next reward */}
      <div className="card card-hover flex items-center gap-4 p-5">
        <span className="tile !h-12 !w-12">
          <GiftIcon />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{t("dash.nextReward")}</div>
          {p ? (
            <>
              <div className="mt-0.5 truncate text-sm text-main">
                {t("dash.nextLevel", { n: next })} · {t(`tier.${nextTier.id}` as DictKey)}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div className="meter flex-1">
                  <span style={{ transform: `scaleX(${p.max ? 1 : p.frac})` }} />
                </div>
                <span className="shrink-0 text-xs text-sub tabular">
                  {fmtInt(p.into)} / {p.max ? "∞" : fmtInt(p.span)} XP
                </span>
              </div>
            </>
          ) : (
            <Link href="/login" className="mt-1 block text-sm text-main hover:underline">
              {t("dash.guestReward")}
            </Link>
          )}
        </div>
      </div>

      {/* leaders */}
      <div className="card card-hover flex flex-col p-5">
        <div className="flex items-center gap-3">
          <span className="text-sub">
            <UsersIcon size={20} />
          </span>
          <span className="flex-1 truncate font-semibold">{t("dash.leaders")}</span>
          <Link
            href={`/leaderboard?period=day&time=${board.time}&lang=${board.lang}`}
            className="flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs text-sub shadow-[inset_0_0_0_1px_var(--border-strong)] transition-colors hover:text-text"
          >
            {t("dash.seeAll")}
            <ChevronRightIcon size={12} />
          </Link>
        </div>
        <div className="mt-3 flex flex-1 flex-col justify-center gap-2">
          {rows === null ? (
            <div className="h-8 animate-pulse rounded-lg bg-[var(--hover)]" />
          ) : shown.length === 0 ? (
            <p className="text-sm text-sub">{t("dash.noLeaders")}</p>
          ) : (
            shown.map((r) => {
              const me = r.username === username;
              return (
                <Link key={r.username} href={`/u/${r.username}`} className={`flex items-center gap-3 rounded-lg px-1 py-0.5 transition-colors hover:bg-[var(--hover)] ${me ? "text-main" : ""}`}>
                  <span className="w-8 text-base font-semibold tabular">#{r.rank}</span>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sub-alt text-xs font-semibold shadow-[inset_0_0_0_1px_var(--border-strong)]">
                    {r.username.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{r.username}</span>
                  <span className="shrink-0 text-sm text-sub tabular">{Math.round(r.wpm)} WPM</span>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
