import type { IngredientInput, RecipeInput, StepInput } from "./types";

export class ValidationError extends Error {}

function asString(value: unknown, field: string): string {
  if (typeof value !== "string") throw new ValidationError(`${field} must be a string`);
  return value;
}

function asNumber(value: unknown, field: string): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) throw new ValidationError(`${field} must be a number`);
  return num;
}

function normalizeIngredient(raw: unknown, index: number): IngredientInput {
  if (typeof raw !== "object" || raw === null) throw new ValidationError("Invalid ingredient");
  const r = raw as Record<string, unknown>;
  const name = asString(r.name, "ingredient.name").trim();
  if (!name) throw new ValidationError("Ingredient name is required");
  const amount = asNumber(r.amount, "ingredient.amount");
  const unit = r.unit == null || r.unit === "" ? null : asString(r.unit, "ingredient.unit");
  const id = typeof r.id === "string" && r.id ? r.id : `ing-${index}`;
  return { id, name, amount, unit };
}

function normalizeStep(raw: unknown): StepInput {
  if (typeof raw !== "object" || raw === null) throw new ValidationError("Invalid step");
  const r = raw as Record<string, unknown>;
  const title = asString(r.title, "step.title").trim();
  if (!title) throw new ValidationError("Step title is required");
  const content = typeof r.content === "string" ? r.content : "";
  const timerSeconds =
    r.timerSeconds == null || r.timerSeconds === "" ? null : asNumber(r.timerSeconds, "step.timerSeconds");
  return { id: typeof r.id === "string" ? r.id : undefined, title, content, timerSeconds };
}

export function normalizeRecipeInput(body: unknown): RecipeInput {
  if (typeof body !== "object" || body === null) throw new ValidationError("Invalid request body");
  const r = body as Record<string, unknown>;

  const title = asString(r.title, "title").trim();
  if (!title) throw new ValidationError("Title is required");

  const baseServings = Math.round(asNumber(r.baseServings, "baseServings"));
  if (baseServings <= 0) throw new ValidationError("baseServings must be greater than 0");

  const tags = Array.isArray(r.tags)
    ? r.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const ingredients = Array.isArray(r.ingredients) ? r.ingredients.map(normalizeIngredient) : [];
  const usedIds = new Set<string>();
  for (const ing of ingredients) {
    if (usedIds.has(ing.id)) throw new ValidationError("Duplicate ingredient id");
    usedIds.add(ing.id);
  }
  const steps = Array.isArray(r.steps) ? r.steps.map(normalizeStep) : [];

  return {
    title,
    description: typeof r.description === "string" ? r.description : "",
    sourceUrl: r.sourceUrl == null || r.sourceUrl === "" ? null : asString(r.sourceUrl, "sourceUrl"),
    tags,
    baseServings,
    notes: typeof r.notes === "string" ? r.notes : "",
    ingredients,
    steps,
  };
}
