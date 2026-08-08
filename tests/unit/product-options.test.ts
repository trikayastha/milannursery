import { describe, expect, it } from "vitest";
import {
  sizePresetsForCategory,
  hexForColorLabel,
  COLOR_SWATCHES,
} from "@/lib/product-options";

describe("product options", () => {
  it("returns plant sizes for indoor", () => {
    expect(sizePresetsForCategory("indoor")).toContain("Small");
    expect(sizePresetsForCategory("indoor")).toContain("Big");
  });

  it("returns kg sizes for accessories/soil", () => {
    expect(sizePresetsForCategory("accessories")).toContain("5 kg");
    expect(sizePresetsForCategory("soil")).toContain("1 kg");
  });

  it("resolves swatch hex by name", () => {
    expect(hexForColorLabel("Terracotta")).toBe("#C66A3D");
    expect(hexForColorLabel("White", "#FFFFFF")).toBe("#FFFFFF");
    expect(COLOR_SWATCHES.length).toBeGreaterThan(5);
  });
});
