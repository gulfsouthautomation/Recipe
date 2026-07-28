# Recipe Box

A recipe library where each recipe can be added by pasting text or filling a form, then viewed with a live serving-size scaler and step-by-step cook mode with timers.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- SQLite via Prisma
- Claude API (`@anthropic-ai/sdk`) for the paste-and-parse import flow

## Setup

```bash
npm install
cp .env.example .env   # fill in ANTHROPIC_API_KEY
npx prisma migrate dev
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How it works

- **Library** (`/`) — search recipes by title or tag, add a new one.
- **Add Recipe** (`/recipes/new`) — paste raw recipe text (parsed into structured JSON by Claude) or fill out a manual form. Both land on the same editable form before saving.
- **Recipe detail** (`/recipes/[id]`) — servings stepper scales every ingredient amount live (`amount * servings / baseServings`, rounded to common fractions), a checkable ingredient list, and a step list whose inline ingredient references update with the same scaling. No login is required to view — any recipe link is shareable as-is.
- **Cook mode** — a full-screen step-by-step flow with Prev/Next controls and a per-step countdown timer for steps that specify one.

Ingredient amounts are always stored at `baseServings` and never overwritten by scaling; the multiplier is applied only at render time.
