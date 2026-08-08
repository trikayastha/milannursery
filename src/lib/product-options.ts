/** Category-aware size presets + Canva-style color swatches */

export const SIZE_PRESETS: Record<string, string[]> = {
  indoor: ["Small", "Medium", "Big"],
  outdoor: ["Small", "Medium", "Big"],
  seasonal: ["Small", "Medium", "Big", "Seedling tray", "Set"],
  office: ["Small", "Medium", "Big"],
  fruits: ["Sapling", "Small", "Medium", "Big"],
  accessories: ["1 kg", "2 kg", "5 kg", "10 kg", "6 inch", "8 inch", "10 inch", "12 inch"],
  pots: ["6 inch", "8 inch", "10 inch", "12 inch"],
  soil: ["1 kg", "2 kg", "5 kg", "10 kg"],
  fertilizer: ["500 g", "1 kg", "2 kg", "5 kg"],
  default: ["Small", "Medium", "Big"],
};

export function sizePresetsForCategory(slugOrName: string | null | undefined): string[] {
  const key = (slugOrName || "default").toLowerCase().trim();
  if (SIZE_PRESETS[key]) return SIZE_PRESETS[key];
  // fuzzy
  if (key.includes("soil")) return SIZE_PRESETS.soil;
  if (key.includes("fertil")) return SIZE_PRESETS.fertilizer;
  if (key.includes("pot")) return SIZE_PRESETS.pots;
  if (key.includes("accessor")) return SIZE_PRESETS.accessories;
  return SIZE_PRESETS.default;
}

/** Canva-inspired curated swatches for nursery/pots */
export const COLOR_SWATCHES: { name: string; hex: string }[] = [
  { name: "Terracotta", hex: "#C66A3D" },
  { name: "Clay Red", hex: "#A84B3A" },
  { name: "White", hex: "#F5F5F2" },
  { name: "Cream", hex: "#F0E6D2" },
  { name: "Sage", hex: "#9CAF88" },
  { name: "Forest", hex: "#2F5D3A" },
  { name: "Charcoal", hex: "#36454F" },
  { name: "Black", hex: "#1A1A1A" },
  { name: "Sand", hex: "#D2B48C" },
  { name: "Slate Blue", hex: "#6A7B8A" },
  { name: "Blush", hex: "#E8B4B8" },
  { name: "Mustard", hex: "#D4A017" },
];

export function swatchByName(name: string | null | undefined) {
  if (!name) return null;
  return COLOR_SWATCHES.find(
    (s) => s.name.toLowerCase() === name.toLowerCase()
  );
}

export function hexForColorLabel(label: string | null | undefined, hex?: string | null) {
  if (hex) return hex;
  return swatchByName(label)?.hex ?? null;
}
