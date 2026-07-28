export const UNITS = [
  "g",
  "kg",
  "ml",
  "l",
  "tsp",
  "tbsp",
  "cup",
  "fl_oz",
  "oz",
  "lb",
  "pinch",
  "none",
] as const;

export type Unit = (typeof UNITS)[number];

const SINGULAR_LABEL: Record<Unit, string> = {
  g: "g",
  kg: "kg",
  ml: "ml",
  l: "L",
  tsp: "tsp",
  tbsp: "tbsp",
  cup: "cup",
  fl_oz: "fl oz",
  oz: "oz",
  lb: "lb",
  pinch: "pinch",
  none: "",
};

const PLURAL_LABEL: Partial<Record<Unit, string>> = {
  cup: "cups",
  pinch: "pinches",
};

export function unitLabel(unit: string | null | undefined, amount = 1): string {
  if (!unit || unit === "none") return "";
  const key = unit as Unit;
  if (Math.abs(amount - 1) < 1e-9) return SINGULAR_LABEL[key] ?? unit;
  return PLURAL_LABEL[key] ?? SINGULAR_LABEL[key] ?? unit;
}
