export type IngredientInput = {
  /** Stable per-request id (existing DB id when editing, a client-generated
   * temp id when new) used to resolve `{id}` placeholders in step content. */
  id: string;
  name: string;
  amount: number;
  unit?: string | null;
};

export type StepInput = {
  id?: string;
  title: string;
  content: string;
  timerSeconds?: number | null;
};

export type RecipeInput = {
  title: string;
  description?: string;
  sourceUrl?: string | null;
  tags?: string[];
  baseServings: number;
  notes?: string;
  ingredients: IngredientInput[];
  steps: StepInput[];
};

export type RecipeDTO = {
  id: string;
  title: string;
  description: string;
  sourceUrl: string | null;
  tags: string[];
  baseServings: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
  ingredients: { id: string; name: string; amount: number; unit: string | null }[];
  steps: { id: string; title: string; content: string; timerSeconds: number | null }[];
};
