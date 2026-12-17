import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("PWA manifest", () => {
  it("is installable with standalone display and a start URL", () => {
    const m = manifest();

    expect(m.name).toContain("Tuitio");
    expect(m.short_name).toBe("Tuitio");
    expect(m.start_url).toBe("/");
    expect(m.display).toBe("standalone");
    expect(m.background_color).toBe("#0a0a0a");
    expect(m.theme_color).toBe("#0a0a0a");
  });

  it("references 192 and 512 icons that exist in public/", () => {
    const icons = manifest().icons ?? [];
    const sizes = icons.map((icon) => icon.sizes);

    expect(sizes).toContain("192x192");
    expect(sizes).toContain("512x512");
    expect(icons.some((icon) => icon.purpose === "maskable")).toBe(true);

    for (const icon of icons) {
      const src = icon.src as string;
      expect(existsSync(join(process.cwd(), "public", src))).toBe(true);
    }
  });
});
