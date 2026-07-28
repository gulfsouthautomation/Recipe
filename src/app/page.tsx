import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim().toLowerCase() ?? "";

  const recipes = await prisma.recipe.findMany({ orderBy: { updatedAt: "desc" } });

  const filtered = query
    ? recipes.filter(
        (r) =>
          r.title.toLowerCase().includes(query) ||
          r.tags.toLowerCase().split(",").some((tag) => tag.includes(query))
      )
    : recipes;

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
      <form className="mb-8">
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search by title or tag..."
          className="w-full max-w-md rounded-lg border border-stone-300 px-4 py-2 text-sm focus:border-amber-600 focus:outline-none"
        />
      </form>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-stone-300 py-16 text-center text-stone-500">
          {recipes.length === 0 ? (
            <>
              <p className="mb-4">No recipes yet.</p>
              <Link href="/recipes/new" className="font-medium text-amber-700 underline">
                Add your first recipe
              </Link>
            </>
          ) : (
            <p>No recipes match &ldquo;{q}&rdquo;.</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((recipe) => {
            const tags = recipe.tags ? recipe.tags.split(",").filter(Boolean) : [];
            return (
              <Link
                key={recipe.id}
                href={`/recipes/${recipe.id}`}
                className="flex flex-col rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <h2 className="text-lg font-semibold text-stone-900">{recipe.title}</h2>
                {recipe.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-stone-600">{recipe.description}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="mt-auto pt-4 text-xs text-stone-400">
                  Serves {recipe.baseServings}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
