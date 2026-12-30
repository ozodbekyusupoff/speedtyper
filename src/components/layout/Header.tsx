"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { useT } from "@/components/providers/I18nProvider";
import { BookIcon, ExpandIcon, FlagIcon, LogoMark, PaletteIcon, SoundIcon, TrophyIcon, UserIcon } from "@/components/ui/icons";
import { FlameIcon } from "@/components/xp/Badges";
import { Panel } from "./Panels";

const PANELS = [
  { id: "topics", Icon: BookIcon },
  { id: "themes", Icon: PaletteIcon },
  { id: "sound", Icon: SoundIcon },
] as const;

export function Header() {
  const t = useT();
  const { user, progress, panel, setPanel } = useApp();
  const path = usePathname();

  const link = (href: string, label: string, icon: React.ReactNode) => (
    <Link href={href} title={label} aria-label={label} aria-current={path.startsWith(href) ? "page" : undefined} className="nav-btn">
      {icon}
    </Link>
  );

  return (
    <header className="chrome flex shrink-0 justify-center px-3 pt-5 pb-2 sm:pt-8">
      <nav className="nav-pill" aria-label="main">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 px-1.5 sm:pr-3" aria-label="SpeedTyper">
          <LogoMark size={24} />
          <span className="wordmark hidden sm:inline">SpeedTyper</span>
        </Link>
        {PANELS.map(({ id, Icon }) => (
          <button key={id} type="button" className="nav-btn" title={t(`panel.${id}`)} aria-label={t(`panel.${id}`)} aria-haspopup="dialog" onClick={() => setPanel(id)}>
            <Icon size={19} />
          </button>
        ))}
        <button
          type="button"
          className="nav-btn nav-wide"
          title={t("nav.fullscreen")}
          aria-label={t("nav.fullscreen")}
          onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => undefined)}
        >
          <ExpandIcon size={18} />
        </button>
        <span className="nav-sep" aria-hidden="true" />
        {link("/leaderboard", t("nav.leaderboard"), <TrophyIcon size={19} />)}
        {link("/race", t("nav.race"), <FlagIcon size={18} />)}
        {user ? (
          <Link href={`/u/${user.username}`} className="nav-btn nav-user" aria-label={`${t("nav.profile")}: ${user.username}`} title={user.username} aria-current={path === `/u/${user.username}` ? "page" : undefined}>
            <span className="max-w-28 truncate">{user.username}</span>
            {progress ? <span className="nav-level tabular">{progress.level}</span> : null}
            {progress && progress.streak > 0 ? (
              <span className="nav-wide flex items-center gap-0.5 text-xs tabular">
                <FlameIcon size={12} />
                {progress.streak}
              </span>
            ) : null}
          </Link>
        ) : (
          <Link href="/login" className="nav-btn nav-user" aria-label={t("nav.login")} aria-current={path === "/login" ? "page" : undefined}>
            <UserIcon size={18} />
            <span className="hidden sm:inline">{t("nav.login")}</span>
          </Link>
        )}
      </nav>
      {panel ? <Panel id={panel} onClose={() => setPanel(null)} /> : null}
    </header>
  );
}
