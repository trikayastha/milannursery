import { describe, it, expect } from "vitest";
import {
  availableToSell,
  isOutOfStock,
  isLowStock,
} from "@/lib/inventory";

describe("inventory math", () => {
  it("computes available to sell", () => {
    expect(availableToSell(10, 3)).toBe(7);
    expect(availableToSell(2, 5)).toBe(0);
  });

  it("marks out of stock when available is zero", () => {
    expect(isOutOfStock(5, 5)).toBe(true);
    expect(isOutOfStock(5, 4)).toBe(false);
  });

  it("detects low stock under threshold", () => {
    expect(isLowStock(6, 2, 5)).toBe(true);
    expect(isLowStock(20, 0, 5)).toBe(false);
    expect(isLowStock(3, 3, 5)).toBe(false);
  });
});
