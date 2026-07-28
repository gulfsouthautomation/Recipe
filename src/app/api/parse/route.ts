import { NextRequest, NextResponse } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { UNITS } from "@/lib/units";

const RECIPE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    sourceUrl: { anyOf: [{ type: "string" }, { type: "null" }] },
    tags: { type: "array", items: { type: "string" } },
    baseServings: { type: "integer" },
    notes: { type: "string" },
    ingredients: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          amount: { type: "number" },
          unit: { type: "string", enum: [...UNITS] },
        },
        required: ["id", "name", "amount", "unit"],
        additionalProperties: false,
      },
    },
    steps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          content: { type: "string" },
          timerSeconds: { anyOf: [{ type: "integer" }, { type: "null" }] },
        },
        required: ["title", "content", "timerSeconds"],
        additionalProperties: false,
      },
    },
  },
  required: ["title", "description", "sourceUrl", "tags", "baseServings", "notes", "ingredients", "steps"],
  additionalProperties: false,
};

const SYSTEM_PROMPT = `You turn pasted recipe text into structured JSON matching the given schema.

Rules:
- baseServings is the serving count the ingredient amounts in the source text are written for (guess a reasonable number like 4 if not stated).
- Each ingredient's "id" is a short unique token you assign, formatted "ing-1", "ing-2", "ing-3", etc, in order.
- Each ingredient's "amount" is always the base-servings numeric quantity, expressed as a plain number (convert fractions like "1 1/2" to 1.5).
- "unit" must be one of: ${UNITS.join(", ")}. Use "none" for whole/countable items (e.g. "2 eggs", "3 garlic cloves") and fold the counting noun into "name" (e.g. name: "eggs", or name: "garlic cloves").
- Break the recipe into steps with a short "title" label (e.g. "Brown the turkey") and a "content" description. Whenever a step's instructions use a specific amount of an ingredient, reference that ingredient inline in "content" with its id wrapped in curly braces, e.g. "Add {ing-2} and mix" — write it exactly where the quantity would go, do not also write the amount as text next to it.
- Set "timerSeconds" on any step that involves waiting, cooking, baking, or resting for a specific duration; otherwise null.
- tags should be a short list of relevant lowercase tags (cuisine, meal type, etc.) inferred from the recipe; empty array if nothing obvious applies.
- sourceUrl is null unless a URL is present in the pasted text.
- notes should capture any tips, substitutions, or storage instructions mentioned; empty string if none.`;

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";

  if (!text) {
    return NextResponse.json({ error: "Recipe text is required" }, { status: 400 });
  }

  const response = await anthropic.messages.create({
    model: "claude-opus-5",
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: text }],
    output_config: {
      format: { type: "json_schema", schema: RECIPE_SCHEMA },
    },
  });

  if (response.stop_reason === "refusal") {
    return NextResponse.json({ error: "The parser declined to process this text." }, { status: 422 });
  }

  const block = response.content.find((b) => b.type === "text");
  if (!block || block.type !== "text") {
    return NextResponse.json({ error: "No output from parser" }, { status: 502 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(block.text);
  } catch {
    return NextResponse.json({ error: "Parser returned invalid JSON" }, { status: 502 });
  }

  return NextResponse.json(parsed);
}
