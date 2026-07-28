"use client";

import { useState } from "react";
import RecipeForm from "@/components/RecipeForm";
import type { RecipeInput } from "@/lib/types";

export default function NewRecipePage() {
  const [mode, setMode] = useState<"choose" | "paste" | "form">("choose");
  const [pasteText, setPasteText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [initial, setInitial] = useState<RecipeInput | undefined>(undefined);

  async function handleParse(e: React.FormEvent) {
    e.preventDefault();
    setParseError(null);
    setParsing(true);
    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pasteText }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to parse recipe text");
      }
      const parsed: RecipeInput = await res.json();
      setInitial(parsed);
      setMode("form");
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Failed to parse recipe text");
    } finally {
      setParsing(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
      <h1 className="mb-6 text-2xl font-semibold text-stone-900">Add Recipe</h1>

      {mode === "choose" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            onClick={() => setMode("paste")}
            className="rounded-xl border border-stone-200 bg-white p-6 text-left shadow-sm hover:shadow-md"
          >
            <h2 className="text-lg font-semibold text-stone-900">Paste & parse</h2>
            <p className="mt-1 text-sm text-stone-600">
              Paste a recipe you found elsewhere and let Claude fill in the form for you to review.
            </p>
          </button>
          <button
            onClick={() => {
              setInitial(undefined);
              setMode("form");
            }}
            className="rounded-xl border border-stone-200 bg-white p-6 text-left shadow-sm hover:shadow-md"
          >
            <h2 className="text-lg font-semibold text-stone-900">Enter manually</h2>
            <p className="mt-1 text-sm text-stone-600">
              Fill in the title, ingredients, and steps yourself from a blank form.
            </p>
          </button>
        </div>
      )}

      {mode === "paste" && (
        <form onSubmit={handleParse} className="flex flex-col gap-4">
          <textarea
            required
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={16}
            placeholder="Paste the full recipe text here..."
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
          />
          {parseError && <p className="text-sm text-red-700">{parseError}</p>}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={parsing}
              className="rounded-full bg-amber-600 px-6 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {parsing ? "Parsing..." : "Parse recipe"}
            </button>
            <button
              type="button"
              onClick={() => setMode("choose")}
              className="rounded-full px-6 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100"
            >
              Back
            </button>
          </div>
        </form>
      )}

      {mode === "form" && <RecipeForm initial={initial} />}
    </div>
  );
}
