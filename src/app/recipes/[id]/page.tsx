import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializeRecipe } from "@/lib/serialize";
import RecipeDetail from "@/components/RecipeDetail";

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    include: { ingredients: true, steps: true },
  });

  if (!recipe) notFound();

  return <RecipeDetail recipe={serializeRecipe(recipe)} />;
}
