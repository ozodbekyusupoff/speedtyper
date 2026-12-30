"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { useT } from "@/components/providers/I18nProvider";
import { SOUNDS } from "@/lib/settings";
import { THEMES } from "@/lib/themes";
import { GROUPS, LANGUAGES } from "@/lib/typing/words";
import { playKey } from "@/lib/client/sound";
import type { DictKey } from "@/lib/i18n";

export type PanelId = "topics" | "themes" | "sound";

/** Native modal dialog under the header pill; the page behind it is blurred. */
export function Panel({ id, onClose }: { id: PanelId; onClose: () => void }) {
  const t = useT();
  const { previewTheme } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    // opening focuses the first theme, which would preview it
    previewTheme(null);
  }, [previewTheme]);
  const close = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      data-modal-open
      className="panel"
      aria-label={t(`panel.${id}` as DictKey)}
      onClick={(e) => e.target === ref.current && close()}
      onClose={() => {
        previewTheme(null);
        onClose();
        // straight back to typing
        requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-typing-input]")?.focus({ preventScroll: true }));
      }}
    >
      {id === "topics" ? <Topics onPick={close} /> : id === "themes" ? <Themes onLeave={close} /> : <Sounds />}
    </dialog>
  );
}

function Topics({ onPick }: { onPick: () => void }) {
  const t = useT();
  const { settings, update } = useApp();
  return (
    <div className="flex flex-col gap-5">
      {GROUPS.map((g) => (
        <section key={g.id}>
          <h2 className="eyebrow mb-2">{g.id === "code" ? t("topic.code") : g.label}</h2>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.filter((l) => l.group === g.id).map((l) => (
              <button
                key={l.id}
                type="button"
                className="chip"
                aria-pressed={settings.language === l.id}
                onClick={() => {
                  // zen and custom text have no topic
                  update({ language: l.id, ...(settings.mode === "zen" || settings.mode === "custom" ? { mode: "time" } : {}) });
                  onPick();
                }}
              >
                {l.topic ?? t("topic.everyday")}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Themes({ onLeave }: { onLeave: () => void }) {
  const t = useT();
  const { settings, update, previewTheme } = useApp();
  return (
    <>
      <div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4" onMouseLeave={() => previewTheme(null)}>
        {THEMES.map((th) => {
          const active = !settings.useCustomTheme && settings.theme === th.id;
          return (
            <button
              key={th.id}
              type="button"
              aria-pressed={active}
              className="swatch"
              onMouseEnter={() => previewTheme(th)}
              onFocus={() => previewTheme(th)}
              onClick={() => update({ theme: th.id, useCustomTheme: false })}
            >
              <span className="truncate">
                {th.name}
                {active ? " ✓" : ""}
              </span>
              <span className="swatch-strip" aria-hidden="true">
                {[th.bg, th.subAlt, th.sub, th.text, th.main].map((c, i) => (
                  <span key={i} style={{ background: c }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="chip" onClick={() => update({ theme: THEMES[Math.floor(Math.random() * THEMES.length)].id, useCustomTheme: false })}>
          {t("theme.random")}
        </button>
        <Link href="/settings#theme" className="chip" onClick={onLeave}>
          {t("settings.customTheme")}
        </Link>
      </div>
    </>
  );
}

function Sounds() {
  const t = useT();
  const { settings, update } = useApp();
  return (
    <div className="flex flex-col gap-5">
      <section>
        <h2 className="eyebrow mb-2">{t("settings.sound")}</h2>
        <div className="flex flex-wrap gap-2">
          {SOUNDS.map((s) => (
            <button
              key={s}
              type="button"
              className="chip"
              aria-pressed={settings.sound === s}
              onClick={() => {
                update({ sound: s });
                playKey(s, settings.soundVolume);
              }}
            >
              {t(`sound.${s}` as DictKey)}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2 className="eyebrow mb-2">{t("settings.volume")}</h2>
        <div className="flex flex-wrap gap-2">
          {[0.25, 0.5, 0.75, 1].map((v) => (
            <button
              key={v}
              type="button"
              className="chip tabular"
              aria-pressed={settings.soundVolume === v}
              onClick={() => {
                update({ soundVolume: v });
                playKey(settings.sound === "off" ? "click" : settings.sound, v);
              }}
            >
              {v * 100}%
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
