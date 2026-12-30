"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";

const LATIN = ["qwertyuiop[]", "asdfghjkl;'", "zxcvbnm,./"];
const CYRILLIC = ["йцукенгшщзхъ", "фывапролджэ", "ячсмитьбю."];
/** characters that share a key with the printed one */
const SHIFTED: Record<string, string> = { '"': "'", ":": ";", "?": "/", "<": ",", ">": ".", "{": "[", "}": "]", "‘": "'", "’": "'" };

export interface KeyboardHandle {
  /** `ch` = the character the text asked for */
  hit: (ch: string, ok: boolean) => void;
  reset: () => void;
}

/**
 * On-screen keyboard that warms up as you type and marks missed keys.
 * Keys are painted directly on the DOM: a key press never re-renders React.
 */
export const Keyboard = forwardRef<KeyboardHandle, { cyrillic: boolean; label: string }>(function Keyboard({ cyrillic, label }, ref) {
  const root = useRef<HTMLDivElement>(null);
  const hits = useRef(new Map<string, { n: number; bad: number }>());

  useImperativeHandle(ref, () => ({
    hit(ch, ok) {
      const low = ch.toLowerCase();
      const key = cyrillic ? low : (SHIFTED[low] ?? low);
      const el = root.current?.querySelector<HTMLElement>(`[data-k="${CSS.escape(key)}"]`);
      if (!el) return;
      const h = hits.current.get(key) ?? { n: 0, bad: 0 };
      h.n++;
      if (!ok) h.bad++;
      hits.current.set(key, h);
      el.style.setProperty("--heat", `${Math.min(46, 8 + h.n * 4)}%`);
      el.classList.toggle("bad", h.bad > 0 && h.bad / h.n >= 0.15);
      el.classList.remove("press");
      void el.offsetWidth; // restart the glow
      el.classList.add("press");
    },
    reset() {
      hits.current.clear();
      for (const el of root.current?.querySelectorAll<HTMLElement>("[data-k]") ?? []) {
        el.classList.remove("bad", "press");
        el.style.removeProperty("--heat");
      }
    },
  }));

  return (
    <div ref={root} className="kb" role="img" aria-label={label}>
      {(cyrillic ? CYRILLIC : LATIN).map((row) => (
        <div key={row} className="kb-row">
          {[...row].map((k) => (
            <span key={k} data-k={k} className={`kb-key${k === "f" || k === "j" || k === "а" || k === "о" ? " home" : ""}`}>
              {k}
            </span>
          ))}
        </div>
      ))}
      <div className="kb-row">
        <span data-k=" " className="kb-key kb-space" />
      </div>
    </div>
  );
});
