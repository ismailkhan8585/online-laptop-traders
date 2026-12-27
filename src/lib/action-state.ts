// Result returned by every form Server Action (used with React's useActionState).
// Plain types only: safe to import from Client Components.

export interface ActionState {
  ok?: boolean;
  /** Message for the whole form (error or success). */
  message?: string;
  /** Per-field errors, keyed by input name. */
  fieldErrors?: Record<string, string[] | undefined>;
  /** Previously submitted values, so the form can keep what the user typed after an error. */
  values?: Record<string, string>;
}

export const initialActionState: ActionState = {};
