import { scaledQuantityLabel } from "./scale";
import type { RecipeDTO } from "./types";

const PLACEHOLDER_RE = /\{([a-zA-Z0-9_-]+)\}/g;

/** Splits step content on `{ingredientId}` tokens, replacing each with its live-scaled amount + name. */
export function renderStepContent(
  content: string,
  ingredients: RecipeDTO["ingredients"],
  servings: number,
  baseServings: number
): React.ReactNode[] {
  const byId = new Map(ingredients.map((i) => [i.id, i]));
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  PLACEHOLDER_RE.lastIndex = 0;
  while ((match = PLACEHOLDER_RE.exec(content))) {
    const [full, id] = match;
    if (match.index > lastIndex) {
      nodes.push(content.slice(lastIndex, match.index));
    }
    const ingredient = byId.get(id);
    if (ingredient) {
      const label = scaledQuantityLabel(ingredient.amount, ingredient.unit, servings, baseServings);
      nodes.push(
        <span key={`ref-${key++}`} className="font-medium text-amber-700">
          {label} {ingredient.name}
        </span>
      );
    } else {
      nodes.push(full);
    }
    lastIndex = match.index + full.length;
  }
  if (lastIndex < content.length) {
    nodes.push(content.slice(lastIndex));
  }
  return nodes;
}
