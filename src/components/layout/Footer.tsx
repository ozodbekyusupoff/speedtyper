"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { useI18n } from "@/components/providers/I18nProvider";
import { UI_LANGS, UI_LANG_LABELS, LANG_COOKIE, type UiLang } from "@/lib/i18n";
import { writeCookie } from "@/lib/client/api";
import { AuthorCredit } from "@/components/layout/AuthorCredit";

export function Footer() {
  const { t, lang } = useI18n();
  const { openPalette } = useApp();
  const router = useRouter();
  const [pending, start] = useTransition();

  const setLang = (l: UiLang) => {
    writeCookie(LANG_COOKIE, l);
    start(() => router.refresh());
  };

  return (
    <footer className="page chrome flex shrink-0 flex-wrap items-center justify-center gap-x-6 gap-y-3 py-6 text-xs text-sub">
      <Link href="/settings" className="text-btn">
        {t("nav.settings")}
      </Link>
      <Link href="/about" className="text-btn">
        {t("nav.about")}
      </Link>
      <button type="button" className="text-btn" onClick={() => openPalette()}>
        {t("test.hintPalette")}
      </button>
      <select value={lang} disabled={pending} onChange={(e) => setLang(e.target.value as UiLang)} className="text-btn cursor-pointer appearance-none bg-transparent" aria-label={t("footer.uiLanguage")}>
        {UI_LANGS.map((l) => (
          <option key={l} value={l} className="bg-sub-alt text-text">
            {UI_LANG_LABELS[l]}
          </option>
        ))}
      </select>
      <AuthorCredit />
    </footer>
  );
}
