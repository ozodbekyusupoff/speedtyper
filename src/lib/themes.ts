export interface ThemeColors {
  bg: string;
  main: string;
  caret: string;
  sub: string;
  subAlt: string;
  text: string;
  error: string;
  errorExtra: string;
  colorfulError: string;
  colorfulErrorExtra: string;
}

export interface Theme extends ThemeColors {
  id: string;
  name: string;
  light: boolean;
}

/**
 * Every theme is one hue in four steps (page, panel, muted, text) plus an accent and an error colour.
 * tests/themes.test.ts keeps all of them readable.
 */
type Tones = [bg: string, panel: string, muted: string, text: string, accent: string, error: string];

function t(id: string, name: string, tones: Tones, light = false): Theme {
  const [bg, subAlt, sub, text, main, error] = tones;
  return { id, name, light, bg, main, caret: main, sub, subAlt, text, error, errorExtra: error, colorfulError: error, colorfulErrorExtra: error };
}

export const THEMES: readonly Theme[] = [
  t("registon", "Registon", ["#13263d", "#21395a", "#7c97bb", "#f3e6c4", "#ffd27a", "#ff8a5c"]),
  t("chorsu", "Chorsu", ["#0c3134", "#174a4d", "#69aaa6", "#d9f7ec", "#8ff0d6", "#ff9b73"]),
  t("choyxona", "Choyxona", ["#2b3320", "#414c31", "#99a878", "#eef3cd", "#d8ec8b", "#ff9a6b"]),
  t("somon", "Somon", ["#4a412c", "#655a3f", "#bdae86", "#fff3cf", "#ffdf8c", "#ffa27a"]),
  t("anor", "Anor", ["#34101a", "#54202d", "#bb7480", "#ffdcd6", "#ff8f8f", "#ffc857"]),
  t("olcha", "Olcha", ["#2d0f2a", "#4a1f45", "#b272a8", "#ffd9f3", "#ff8fd8", "#ffb45e"]),
  t("tandir", "Tandir", ["#24130e", "#42241a", "#b06f52", "#ffd9c2", "#ff9a5a", "#ff6b6b"]),
  t("ziravor", "Ziravor", ["#3f1c07", "#602f10", "#c78750", "#ffe0b8", "#ffb35c", "#ff8a7a"]),
  t("mis", "Mis", ["#33211a", "#50352a", "#b48a76", "#f8dfd2", "#f0a983", "#ff7f6b"]),
  t("qovun", "Qovun", ["#3a3004", "#59490c", "#b89f3f", "#fff2b0", "#ffe14d", "#ff9466"]),
  t("kahrabo", "Kahrabo", ["#1b1204", "#36250a", "#a97a2a", "#ffd98a", "#ffbe3d", "#ff7a59"]),
  t("archa", "Archa", ["#0e251b", "#1b3f30", "#66a087", "#d6f7e3", "#86e8b4", "#ff9f7a"]),
  t("fosfor", "Fosfor", ["#051007", "#10280f", "#4d9c49", "#c4ffb8", "#7dff6a", "#ff7d6b"]),
  t("orol", "Orol", ["#252c35", "#394450", "#8d9bad", "#e7edf4", "#a9d3f5", "#ff9a8a"]),
  t("chimyon", "Chimyon", ["#1d2b3a", "#2e4257", "#83a0ba", "#e6f2fb", "#9be0ff", "#ffa28a"]),
  t("binafsha", "Binafsha", ["#241a38", "#3b2c59", "#9a86c4", "#ebe0ff", "#c5a6ff", "#ff9a8f"]),
  t("tun", "Yarim tun", ["#0c0d1a", "#1b1d33", "#7478a8", "#dcdefa", "#9ba4ff", "#ff8b8b"]),
  t("komir", "Ko‘mir", ["#141414", "#272727", "#858585", "#f1f1f1", "#ffffff", "#ff7a6b"]),
  t("paxta", "Paxta", ["#f5f1e6", "#e6dfcc", "#857a5f", "#3a3323", "#8a5a12", "#c0351f"], true),
  t("bodom", "Bodom guli", ["#fbecef", "#f3d5db", "#a06a78", "#4b2430", "#b3305c", "#b8360f"], true),
  t("yalpiz", "Yalpiz", ["#e5f3ea", "#cbe5d5", "#5d8570", "#173b2a", "#11734a", "#c23a22"], true),
  t("osmon", "Osmon", ["#e6f0f9", "#cbdff0", "#5f7f9c", "#16324b", "#14609e", "#c23a2b"], true),
  t("shaftoli", "Shaftoli", ["#ffeadb", "#fbd3ba", "#a06c4c", "#4d2814", "#b04a12", "#b3202f"], true),
  t("qum", "Qizilqum", ["#ead9b8", "#dbc598", "#7c6639", "#3c2c10", "#7a4a00", "#ad2a16"], true),
];

export const DEFAULT_THEME = "registon";

export function getTheme(id: string | undefined | null): Theme {
  return THEMES.find((x) => x.id === id) ?? THEMES[0];
}

export const THEME_VARS: Record<keyof ThemeColors, string> = {
  bg: "--bg",
  main: "--main",
  caret: "--caret",
  sub: "--sub",
  subAlt: "--sub-alt",
  text: "--text",
  error: "--error",
  errorExtra: "--error-extra",
  colorfulError: "--colorful-error",
  colorfulErrorExtra: "--colorful-error-extra",
};

export const COLOR_KEYS = Object.keys(THEME_VARS) as (keyof ThemeColors)[];

const HEX = /^#[0-9a-f]{6}$/i;

export function sanitizeColors(input: unknown): ThemeColors | null {
  if (!input || typeof input !== "object") return null;
  const src = input as Record<string, unknown>;
  const out = {} as ThemeColors;
  for (const k of COLOR_KEYS) {
    const v = src[k];
    if (typeof v !== "string" || !HEX.test(v)) return null;
    out[k] = v.toLowerCase();
  }
  return out;
}

/** CSS custom properties for a palette (used for SSR style + live preview) */
export function themeStyle(c: ThemeColors): Record<string, string> {
  const s: Record<string, string> = {};
  for (const k of COLOR_KEYS) s[THEME_VARS[k]] = c[k];
  return s;
}

export function pickColors(theme: Theme): ThemeColors {
  const out = {} as ThemeColors;
  for (const k of COLOR_KEYS) out[k] = theme[k];
  return out;
}
