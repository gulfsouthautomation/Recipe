import type { Recipe, Ingredient, Step } from "@/generated/prisma/client";
import type { RecipeDTO } from "./types";

type RecipeWithRelations = Recipe & { ingredients: Ingredient[]; steps: Step[] };

export function serializeRecipe(recipe: RecipeWithRelations): RecipeDTO {
  return {
    id: recipe.id,
    title: recipe.title,
    description: recipe.description,
    sourceUrl: recipe.sourceUrl,
    tags: recipe.tags ? recipe.tags.split(",").filter(Boolean) : [],
    baseServings: recipe.baseServings,
    notes: recipe.notes,
    createdAt: recipe.createdAt.toISOString(),
    updatedAt: recipe.updatedAt.toISOString(),
    ingredients: [...recipe.ingredients]
      .sort((a, b) => a.position - b.position)
      .map((i) => ({ id: i.id, name: i.name, amount: i.amount, unit: i.unit })),
    steps: [...recipe.steps]
      .sort((a, b) => a.position - b.position)
      .map((s) => ({ id: s.id, title: s.title, content: s.content, timerSeconds: s.timerSeconds })),
  };
}
