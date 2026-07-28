import { unitLabel } from "./units";

const FRACTION_DENOMINATORS = [2, 3, 4, 8];

const FRACTION_GLYPHS: Record<string, string> = {
  "1/2": "½",
  "1/3": "⅓",
  "2/3": "⅔",
  "1/4": "¼",
  "3/4": "¾",
  "1/8": "⅛",
  "3/8": "⅜",
  "5/8": "⅝",
  "7/8": "⅞",
};

/** Never mutate stored amounts - this always computes from the base-servings value. */
export function scaleAmount(amount: number, servings: number, baseServings: number): number {
  if (!baseServings) return amount;
  return amount * (servings / baseServings);
}

/** Rounds a scaled amount to a friendly display string, preferring common fractions. */
export function formatAmount(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "0";

  const whole = Math.floor(amount);
  const frac = amount - whole;

  if (frac < 0.02) return `${whole || 0}`;
  if (frac > 0.98) return `${whole + 1}`;

  let best: { num: number; den: number; diff: number } | null = null;
  for (const den of FRACTION_DENOMINATORS) {
    const num = Math.round(frac * den);
    if (num === 0 || num === den) continue;
    const diff = Math.abs(frac - num / den);
    if (!best || diff < best.diff) best = { num, den, diff };
  }

  if (best && best.diff < 0.05) {
    const key = `${best.num}/${best.den}`;
    const glyph = FRACTION_GLYPHS[key] ?? key;
    return whole > 0 ? `${whole} ${glyph}` : glyph;
  }

  const rounded = Math.round(amount * 100) / 100;
  return `${rounded}`;
}

export function formatQuantity(amount: number, unit: string | null | undefined): string {
  const formatted = formatAmount(amount);
  const label = unitLabel(unit, amount);
  return label ? `${formatted} ${label}` : formatted;
}

export function scaledQuantityLabel(
  amount: number,
  unit: string | null | undefined,
  servings: number,
  baseServings: number
): string {
  return formatQuantity(scaleAmount(amount, servings, baseServings), unit);
}
