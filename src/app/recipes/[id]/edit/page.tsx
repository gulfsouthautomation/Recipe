import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializeRecipe } from "@/lib/serialize";
import RecipeForm from "@/components/RecipeForm";

export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    include: { ingredients: true, steps: true },
  });

  if (!recipe) notFound();

  const dto = serializeRecipe(recipe);

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-stone-900">Edit Recipe</h1>
      <RecipeForm
        recipeId={dto.id}
        initial={{
          title: dto.title,
          description: dto.description,
          sourceUrl: dto.sourceUrl,
          tags: dto.tags,
          baseServings: dto.baseServings,
          notes: dto.notes,
          ingredients: dto.ingredients,
          steps: dto.steps,
        }}
      />
    </div>
  );
}
