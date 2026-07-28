import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeRecipe } from "@/lib/serialize";
import { normalizeRecipeInput, ValidationError } from "@/lib/validateRecipeInput";
import { createRecipeRecord } from "@/lib/persistRecipe";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";

  const recipes = await prisma.recipe.findMany({
    include: { ingredients: true, steps: true },
    orderBy: { updatedAt: "desc" },
  });

  const filtered = q
    ? recipes.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.tags.toLowerCase().split(",").some((tag) => tag.includes(q))
      )
    : recipes;

  return NextResponse.json(filtered.map(serializeRecipe));
}

export async function POST(request: NextRequest) {
  let input;
  try {
    input = normalizeRecipeInput(await request.json());
  } catch (err) {
    if (err instanceof ValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const recipe = await createRecipeRecord(input);

  return NextResponse.json(serializeRecipe(recipe), { status: 201 });
}
