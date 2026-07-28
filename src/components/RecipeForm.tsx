"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UNITS } from "@/lib/units";
import type { RecipeInput } from "@/lib/types";

// An ingredient row's `id` is embedded as `{id}` in step content to reference
// it live — the real DB id when editing an existing ingredient, or a
// client-generated temp id for a new one (remapped to a real id on save).
type IngredientRow = { id: string; name: string; amount: string; unit: string };
type StepRow = { key: string; title: string; content: string; timerMinutes: string };

let keySeq = 0;
function nextKey() {
  keySeq += 1;
  return `row-${keySeq}`;
}

function newIngredientId() {
  keySeq += 1;
  return `tmp-${keySeq}`;
}

function toIngredientRows(input?: RecipeInput["ingredients"]): IngredientRow[] {
  if (!input || input.length === 0) return [{ id: newIngredientId(), name: "", amount: "", unit: "none" }];
  return input.map((i) => ({
    id: i.id,
    name: i.name,
    amount: String(i.amount),
    unit: i.unit ?? "none",
  }));
}

function toStepRows(input?: RecipeInput["steps"]): StepRow[] {
  if (!input || input.length === 0) return [{ key: nextKey(), title: "", content: "", timerMinutes: "" }];
  return input.map((s) => ({
    key: nextKey(),
    title: s.title,
    content: s.content,
    timerMinutes: s.timerSeconds ? String(Math.round(s.timerSeconds / 60)) : "",
  }));
}

export default function RecipeForm({
  recipeId,
  initial,
}: {
  recipeId?: string;
  initial?: RecipeInput;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [sourceUrl, setSourceUrl] = useState(initial?.sourceUrl ?? "");
  const [baseServings, setBaseServings] = useState(String(initial?.baseServings ?? 4));
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [ingredients, setIngredients] = useState<IngredientRow[]>(toIngredientRows(initial?.ingredients));
  const [steps, setSteps] = useState<StepRow[]>(toStepRows(initial?.steps));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function updateIngredient(id: string, patch: Partial<IngredientRow>) {
    setIngredients((rows) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  function updateStep(key: string, patch: Partial<StepRow>) {
    setSteps((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function insertIngredientRef(stepKey: string, ingredientId: string) {
    setSteps((rows) =>
      rows.map((r) =>
        r.key === stepKey
          ? { ...r, content: r.content ? `${r.content} {${ingredientId}}` : `{${ingredientId}}` }
          : r
      )
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const payload = {
      title,
      description,
      sourceUrl: sourceUrl || null,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      baseServings: Number(baseServings),
      notes,
      ingredients: ingredients
        .filter((i) => i.name.trim())
        .map((i) => ({ id: i.id, name: i.name.trim(), amount: Number(i.amount) || 0, unit: i.unit })),
      steps: steps
        .filter((s) => s.title.trim() || s.content.trim())
        .map((s) => ({
          title: s.title.trim(),
          content: s.content,
          timerSeconds: s.timerMinutes ? Math.round(Number(s.timerMinutes) * 60) : null,
        })),
    };

    setSaving(true);
    try {
      const res = await fetch(recipeId ? `/api/recipes/${recipeId}` : "/api/recipes", {
        method: recipeId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to save recipe");
      }
      const saved = await res.json();
      router.push(`/recipes/${saved.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save recipe");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
      )}

      <section className="flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Base servings</label>
            <input
              type="number"
              min={1}
              required
              value={baseServings}
              onChange={(e) => setBaseServings(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Source URL</label>
            <input
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Tags (comma separated)</label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-semibold text-stone-900">Ingredients</h2>
          <button
            type="button"
            onClick={() => setIngredients((rows) => [...rows, { id: newIngredientId(), name: "", amount: "", unit: "none" }])}
            className="text-sm font-medium text-amber-700 hover:underline"
          >
            + Add ingredient
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {ingredients.map((row) => (
            <div key={row.id} className="grid grid-cols-[1fr_5rem_7rem_2rem] gap-2">
              <input
                placeholder="Ingredient name"
                value={row.name}
                onChange={(e) => updateIngredient(row.id, { name: e.target.value })}
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
              <input
                placeholder="Amt"
                inputMode="decimal"
                value={row.amount}
                onChange={(e) => updateIngredient(row.id, { amount: e.target.value })}
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
              <select
                value={row.unit}
                onChange={(e) => updateIngredient(row.id, { unit: e.target.value })}
                className="rounded-lg border border-stone-300 px-2 py-2 text-sm focus:border-amber-600 focus:outline-none"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setIngredients((rows) => rows.filter((r) => r.id !== row.id))}
                className="text-stone-400 hover:text-red-600"
                aria-label="Remove ingredient"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-base font-semibold text-stone-900">Steps</h2>
          <button
            type="button"
            onClick={() => setSteps((rows) => [...rows, { key: nextKey(), title: "", content: "", timerMinutes: "" }])}
            className="text-sm font-medium text-amber-700 hover:underline"
          >
            + Add step
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {steps.map((row, idx) => (
            <div key={row.key} className="rounded-lg border border-stone-200 p-3">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xs font-medium text-stone-400">Step {idx + 1}</span>
                <button
                  type="button"
                  onClick={() => setSteps((rows) => rows.filter((r) => r.key !== row.key))}
                  className="ml-auto text-stone-400 hover:text-red-600"
                  aria-label="Remove step"
                >
                  ✕
                </button>
              </div>
              <input
                placeholder="Short label (e.g. Brown the turkey)"
                value={row.title}
                onChange={(e) => updateStep(row.key, { title: e.target.value })}
                className="mb-2 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
              <textarea
                placeholder="Step instructions"
                value={row.content}
                onChange={(e) => updateStep(row.key, { content: e.target.value })}
                rows={2}
                className="mb-2 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
              {ingredients.some((i) => i.name.trim()) && (
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-stone-400">Insert:</span>
                  {ingredients
                    .filter((i) => i.name.trim())
                    .map((i) => (
                      <button
                        key={i.id}
                        type="button"
                        onClick={() => insertIngredientRef(row.key, i.id)}
                        className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 hover:bg-amber-100"
                      >
                        {i.name}
                      </button>
                    ))}
                </div>
              )}
              <div className="flex items-center gap-2">
                <label className="text-xs text-stone-500">Timer (minutes, optional)</label>
                <input
                  type="number"
                  min={0}
                  value={row.timerMinutes}
                  onChange={(e) => updateStep(row.key, { timerMinutes: e.target.value })}
                  className="w-20 rounded-lg border border-stone-300 px-2 py-1 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <label className="mb-1 block text-sm font-medium text-stone-700">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
        />
      </section>

      <button
        type="submit"
        disabled={saving}
        className="self-start rounded-full bg-amber-600 px-6 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
      >
        {saving ? "Saving..." : recipeId ? "Save changes" : "Save recipe"}
      </button>
    </form>
  );
}
