"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine =
  | {
      key: string;
      type: "variant";
      variantId: string;
      productId: string;
      title: string;
      subtitle?: string;
      price: number;
      quantity: number;
      imageUrl?: string;
      maxAvailable: number;
    }
  | {
      key: string;
      type: "combo";
      comboId: string;
      title: string;
      subtitle?: string;
      price: number;
      quantity: number;
      imageUrl?: string;
    };

type CartState = {
  lines: CartLine[];
  addVariant: (line: Omit<Extract<CartLine, { type: "variant" }>, "key" | "type">) => void;
  addCombo: (line: Omit<Extract<CartLine, { type: "combo" }>, "key" | "type" | "quantity"> & { quantity?: number }) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  subtotal: () => number;
  count: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      addVariant: (line) => {
        const key = `variant:${line.variantId}`;
        set((state) => {
          const existing = state.lines.find((l) => l.key === key);
          if (existing && existing.type === "variant") {
            const nextQty = Math.min(
              existing.maxAvailable,
              existing.quantity + line.quantity
            );
            return {
              lines: state.lines.map((l) =>
                l.key === key ? { ...existing, quantity: nextQty } : l
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                ...line,
                type: "variant",
                key,
                quantity: Math.min(line.quantity, line.maxAvailable),
              },
            ],
          };
        });
      },
      addCombo: (line) => {
        const key = `combo:${line.comboId}`;
        set((state) => {
          const existing = state.lines.find((l) => l.key === key);
          if (existing && existing.type === "combo") {
            return {
              lines: state.lines.map((l) =>
                l.key === key
                  ? { ...existing, quantity: existing.quantity + (line.quantity ?? 1) }
                  : l
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                ...line,
                type: "combo",
                key,
                quantity: line.quantity ?? 1,
              },
            ],
          };
        });
      },
      setQuantity: (key, quantity) => {
        set((state) => ({
          lines: state.lines
            .map((l) => {
              if (l.key !== key) return l;
              if (l.type === "variant") {
                return {
                  ...l,
                  quantity: Math.max(1, Math.min(quantity, l.maxAvailable)),
                };
              }
              return { ...l, quantity: Math.max(1, quantity) };
            })
            .filter((l) => l.quantity > 0),
        }));
      },
      remove: (key) =>
        set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      subtotal: () =>
        get().lines.reduce((s, l) => s + l.price * l.quantity, 0),
      count: () => get().lines.reduce((s, l) => s + l.quantity, 0),
    }),
    { name: "milan-cart-v1" }
  )
);
