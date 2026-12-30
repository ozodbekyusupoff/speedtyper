import { describe, expect, it } from "vitest";
import { THEMES } from "@/lib/themes";

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe("themes", () => {
  it("have unique ids", () => {
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
  });
  it.each(THEMES.map((t) => [t.id, t] as const))("%s is readable", (_id, t) => {
    expect(contrast(t.text, t.bg)).toBeGreaterThan(7);
    expect(contrast(t.text, t.subAlt)).toBeGreaterThan(5);
    expect(contrast(t.main, t.bg)).toBeGreaterThan(4.5);
    expect(contrast(t.sub, t.bg)).toBeGreaterThan(3.4);
    expect(contrast(t.error, t.bg)).toBeGreaterThan(4);
  });
});
