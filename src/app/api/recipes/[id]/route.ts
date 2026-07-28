import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeRecipe } from "@/lib/serialize";
import { normalizeRecipeInput, ValidationError } from "@/lib/validateRecipeInput";
import { updateRecipeRecord } from "@/lib/persistRecipe";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    include: { ingredients: true, steps: true },
  });
  if (!recipe) return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  return NextResponse.json(serializeRecipe(recipe));
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;

  let input;
  try {
    input = normalizeRecipeInput(await request.json());
  } catch (err) {
    if (err instanceof ValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const exists = await prisma.recipe.findUnique({ where: { id } });
  if (!exists) return NextResponse.json({ error: "Recipe not found" }, { status: 404 });

  const recipe = await updateRecipeRecord(id, input);

  return NextResponse.json(serializeRecipe(recipe));
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const { id } = await params;
  const exists = await prisma.recipe.findUnique({ where: { id } });
  if (!exists) return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
  await prisma.recipe.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
