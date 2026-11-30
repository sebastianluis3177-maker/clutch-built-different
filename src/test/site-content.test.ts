import { describe, expect, it } from "vitest";
import { defaultContent, mergeContent } from "@/lib/site-content";

describe("mergeContent", () => {
  it("keeps saved edits and fills missing fields from defaults", () => {
    const out = mergeContent(defaultContent, { brand: "NEW", hero: { title: "X" } });
    expect(out.brand).toBe("NEW");
    expect(out.hero.title).toBe("X");
    expect(out.hero.tagline).toBe(defaultContent.hero.tagline);
    expect(out.faq.items.length).toBe(defaultContent.faq.items.length);
  });
  it("lets an admin empty a list", () => {
    expect(mergeContent(defaultContent, { faq: { items: [] } }).faq.items).toEqual([]);
  });
});
