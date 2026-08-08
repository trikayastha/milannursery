import { describe, it, expect } from "vitest";
import { youtubeEmbedId, formatNPR, parseTags } from "@/lib/utils";

describe("utils", () => {
  it("parses youtube ids", () => {
    expect(
      youtubeEmbedId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    ).toBe("dQw4w9WgXcQ");
    expect(youtubeEmbedId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("formats NPR", () => {
    expect(formatNPR(2500)).toContain("2,500");
  });

  it("parses tags json", () => {
    expect(parseTags('["indoor","popular"]')).toEqual(["indoor", "popular"]);
    expect(parseTags("bad")).toEqual([]);
  });
});
