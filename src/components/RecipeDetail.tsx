"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { scaledQuantityLabel } from "@/lib/scale";
import { renderStepContent } from "@/lib/renderStepContent";
import StepTimer from "@/components/StepTimer";
import type { RecipeDTO } from "@/lib/types";

export default function RecipeDetail({ recipe }: { recipe: RecipeDTO }) {
  const router = useRouter();
  const [servings, setServings] = useState(recipe.baseServings);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [cookMode, setCookMode] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  const sortedIngredients = recipe.ingredients;
  const sortedSteps = recipe.steps;

  const currentStep = sortedSteps[activeStep];

  const stepNodes = useMemo(
    () =>
      sortedSteps.map((step) => renderStepContent(step.content, sortedIngredients, servings, recipe.baseServings)),
    [sortedSteps, sortedIngredients, servings, recipe.baseServings]
  );

  function toggleChecked(id: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleDelete() {
    if (!confirm(`Delete "${recipe.title}"? This can't be undone.`)) return;
    setDeleting(true);
    const res = await fetch(`/api/recipes/${recipe.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      setDeleting(false);
    }
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-stone-900">{recipe.title}</h1>
          {recipe.description && <p className="mt-2 text-stone-600">{recipe.description}</p>}
          {recipe.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {recipe.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                  {tag}
                </span>
              ))}
            </div>
          )}
          {recipe.sourceUrl && (
            <a href={recipe.sourceUrl} className="mt-2 inline-block text-sm text-amber-700 underline">
              Source
            </a>
          )}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <div className="flex gap-2">
            <button
              onClick={handleCopyLink}
              className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100"
            >
              {copied ? "Copied!" : "Copy link"}
            </button>
            <Link
              href={`/recipes/${recipe.id}/edit`}
              className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100"
            >
              Edit
            </Link>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      <div className="mb-8 flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4">
        <span className="text-sm font-medium text-stone-700">Servings</span>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setServings((s) => Math.max(1, s - 1))}
            className="h-8 w-8 rounded-full border border-stone-300 text-stone-600 hover:bg-stone-100"
            aria-label="Decrease servings"
          >
            −
          </button>
          <span className="w-8 text-center text-lg font-semibold tabular-nums">{servings}</span>
          <button
            onClick={() => setServings((s) => s + 1)}
            className="h-8 w-8 rounded-full border border-stone-300 text-stone-600 hover:bg-stone-100"
            aria-label="Increase servings"
          >
            +
          </button>
        </div>
        {servings !== recipe.baseServings && (
          <span className="text-xs text-stone-400">(recipe as written serves {recipe.baseServings})</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[minmax(0,1fr)_2fr]">
        <section>
          <h2 className="mb-3 text-lg font-semibold text-stone-900">Ingredients</h2>
          <ul className="flex flex-col gap-2">
            {sortedIngredients.map((ing) => (
              <li key={ing.id}>
                <label className="flex cursor-pointer items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={checked.has(ing.id)}
                    onChange={() => toggleChecked(ing.id)}
                    className="mt-0.5 h-4 w-4 accent-amber-600"
                  />
                  <span className={checked.has(ing.id) ? "text-stone-400 line-through" : "text-stone-800"}>
                    <span className="font-medium">
                      {scaledQuantityLabel(ing.amount, ing.unit, servings, recipe.baseServings)}
                    </span>{" "}
                    {ing.name}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-stone-900">Steps</h2>
            {sortedSteps.length > 0 && !cookMode && (
              <button
                onClick={() => {
                  setCookMode(true);
                  setActiveStep(0);
                }}
                className="rounded-full bg-amber-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-amber-700"
              >
                Start cook mode
              </button>
            )}
            {cookMode && (
              <button
                onClick={() => setCookMode(false)}
                className="rounded-full border border-stone-300 px-4 py-1.5 text-sm font-medium text-stone-600 hover:bg-stone-100"
              >
                Exit cook mode
              </button>
            )}
          </div>

          {cookMode && currentStep ? (
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <p className="mb-1 text-xs font-medium text-stone-400">
                Step {activeStep + 1} of {sortedSteps.length}
              </p>
              <h3 className="mb-2 text-xl font-semibold text-stone-900">{currentStep.title}</h3>
              <p className="mb-4 leading-relaxed text-stone-700">{stepNodes[activeStep]}</p>
              {currentStep.timerSeconds && (
                <div className="mb-4">
                  <StepTimer key={currentStep.id} seconds={currentStep.timerSeconds} />
                </div>
              )}
              <div className="flex justify-between">
                <button
                  onClick={() => setActiveStep((i) => Math.max(0, i - 1))}
                  disabled={activeStep === 0}
                  className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  onClick={() => setActiveStep((i) => Math.min(sortedSteps.length - 1, i + 1))}
                  disabled={activeStep === sortedSteps.length - 1}
                  className="rounded-full bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          ) : (
            <ol className="flex flex-col gap-4">
              {sortedSteps.map((step, i) => (
                <li key={step.id} className="rounded-lg border border-stone-200 bg-white p-4">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-semibold text-amber-800">
                      {i + 1}
                    </span>
                    <h3 className="font-semibold text-stone-900">{step.title}</h3>
                    {step.timerSeconds && (
                      <span className="ml-auto rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-500">
                        ⏱ {Math.round(step.timerSeconds / 60)} min
                      </span>
                    )}
                  </div>
                  <p className="ml-8 text-sm leading-relaxed text-stone-700">{stepNodes[i]}</p>
                </li>
              ))}
              {sortedSteps.length === 0 && <p className="text-sm text-stone-400">No steps added.</p>}
            </ol>
          )}
        </section>
      </div>

      {recipe.notes && (
        <section className="mt-8 rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="mb-2 text-lg font-semibold text-stone-900">Notes</h2>
          <p className="whitespace-pre-wrap text-sm text-stone-700">{recipe.notes}</p>
        </section>
      )}
    </div>
  );
}
