import { prisma } from "@/lib/prisma";
import type { RecipeInput } from "@/lib/types";

const PLACEHOLDER_RE = /\{([a-zA-Z0-9_-]+)\}/g;

function rewritePlaceholders(content: string, idMap: Map<string, string>): string {
  return content.replace(PLACEHOLDER_RE, (match, token) => {
    const realId = idMap.get(token);
    return realId ? `{${realId}}` : match;
  });
}

/**
 * Ingredients are created first so we know their generated cuids, then step
 * content's `{tempId}` placeholders are rewritten to `{realId}` before the
 * steps are created.
 */
export async function createRecipeRecord(input: RecipeInput) {
  return prisma.$transaction(async (tx) => {
    const recipe = await tx.recipe.create({
      data: {
        title: input.title,
        description: input.description ?? "",
        sourceUrl: input.sourceUrl ?? null,
        tags: (input.tags ?? []).join(","),
        baseServings: input.baseServings,
        notes: input.notes ?? "",
        ingredients: {
          create: input.ingredients.map((ing, i) => ({
            name: ing.name,
            amount: ing.amount,
            unit: ing.unit ?? null,
            position: i,
          })),
        },
      },
      include: { ingredients: true },
    });

    const sorted = [...recipe.ingredients].sort((a, b) => a.position - b.position);
    const idMap = new Map(input.ingredients.map((ing, i) => [ing.id, sorted[i].id]));

    if (input.steps.length > 0) {
      await tx.step.createMany({
        data: input.steps.map((step, i) => ({
          recipeId: recipe.id,
          title: step.title,
          content: rewritePlaceholders(step.content, idMap),
          timerSeconds: step.timerSeconds ?? null,
          position: i,
        })),
      });
    }

    return tx.recipe.findUniqueOrThrow({
      where: { id: recipe.id },
      include: { ingredients: true, steps: true },
    });
  });
}

export async function updateRecipeRecord(id: string, input: RecipeInput) {
  return prisma.$transaction(async (tx) => {
    await tx.ingredient.deleteMany({ where: { recipeId: id } });
    await tx.step.deleteMany({ where: { recipeId: id } });

    const recipe = await tx.recipe.update({
      where: { id },
      data: {
        title: input.title,
        description: input.description ?? "",
        sourceUrl: input.sourceUrl ?? null,
        tags: (input.tags ?? []).join(","),
        baseServings: input.baseServings,
        notes: input.notes ?? "",
        ingredients: {
          create: input.ingredients.map((ing, i) => ({
            name: ing.name,
            amount: ing.amount,
            unit: ing.unit ?? null,
            position: i,
          })),
        },
      },
      include: { ingredients: true },
    });

    const sorted = [...recipe.ingredients].sort((a, b) => a.position - b.position);
    const idMap = new Map(input.ingredients.map((ing, i) => [ing.id, sorted[i].id]));

    if (input.steps.length > 0) {
      await tx.step.createMany({
        data: input.steps.map((step, i) => ({
          recipeId: id,
          title: step.title,
          content: rewritePlaceholders(step.content, idMap),
          timerSeconds: step.timerSeconds ?? null,
          position: i,
        })),
      });
    }

    return tx.recipe.findUniqueOrThrow({
      where: { id },
      include: { ingredients: true, steps: true },
    });
  });
}
