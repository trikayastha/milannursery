"use client";

import { useState } from "react";
import { useCart } from "@/store/cart";

export function AddComboButton({
  comboId,
  title,
  price,
  imageUrl,
  disabled,
}: {
  comboId: string;
  title: string;
  price: number;
  imageUrl?: string;
  disabled?: boolean;
}) {
  const addCombo = useCart((s) => s.addCombo);
  const [msg, setMsg] = useState("");
  return (
    <div>
      <button
        type="button"
        className="btn-primary w-full sm:w-auto"
        disabled={disabled}
        onClick={() => {
          addCombo({ comboId, title, price, imageUrl, subtitle: "Combo" });
          setMsg("Added to cart");
        }}
      >
        {disabled ? "Currently unavailable" : "Add combo to cart"}
      </button>
      {msg && <p className="mt-2 text-sm text-leaf-700">{msg}</p>}
    </div>
  );
}
