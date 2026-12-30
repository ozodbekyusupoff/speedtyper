"use client";

import { useT } from "@/components/providers/I18nProvider";
import { MODES, QUOTE_LENGTHS, TIME_OPTIONS, WORD_OPTIONS, type Settings } from "@/lib/settings";
import { languageInfo } from "@/lib/typing/words";
import type { DictKey } from "@/lib/i18n";

function Item({ active, onClick, children }: { active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} onMouseDown={(e) => e.preventDefault()} className="cfg">
      {children}
    </button>
  );
}

/** One quiet line of text buttons: mode · length · extras. */
export function ConfigBar({ settings, update, onCustom }: { settings: Settings; update: (p: Partial<Settings>) => void; onCustom: () => void }) {
  const t = useT();
  // proverbs and code already have their own punctuation
  const plain = (settings.mode === "time" || settings.mode === "words") && !/proverbs$|^code_/.test(settings.language);
  // topic packs have no quotes of their own
  const modes = MODES.filter((m) => m !== "quote" || !languageInfo(settings.language).topic || settings.language === "english_1k");
  return (
    <div className="cfg-bar">
      <div className="cfg-group">
        {modes.map((m) => (
          <Item key={m} active={settings.mode === m} onClick={() => update({ mode: m })}>
            {t(`config.${m}` as DictKey)}
          </Item>
        ))}
      </div>
      {settings.mode === "time" || settings.mode === "words" || settings.mode === "quote" || settings.mode === "custom" ? (
        <div className="cfg-group">
          {settings.mode === "time"
            ? TIME_OPTIONS.map((n) => (
                <Item key={n} active={settings.time === n} onClick={() => update({ time: n })}>
                  {n}
                </Item>
              ))
            : null}
          {settings.mode === "words"
            ? WORD_OPTIONS.map((n) => (
                <Item key={n} active={settings.words === n} onClick={() => update({ words: n })}>
                  {n}
                </Item>
              ))
            : null}
          {settings.mode === "quote"
            ? QUOTE_LENGTHS.map((q) => (
                <Item key={q} active={settings.quoteLength === q} onClick={() => update({ quoteLength: q })}>
                  {t(`quote.${q}` as DictKey)}
                </Item>
              ))
            : null}
          {settings.mode === "custom" ? <Item onClick={onCustom}>{t("config.change")}</Item> : null}
        </div>
      ) : null}
      {plain ? (
        <div className="cfg-group">
          <Item active={settings.punctuation} onClick={() => update({ punctuation: !settings.punctuation })}>
            {t("config.punctuation")}
          </Item>
          <Item active={settings.numbers} onClick={() => update({ numbers: !settings.numbers })}>
            {t("config.numbers")}
          </Item>
        </div>
      ) : null}
    </div>
  );
}
