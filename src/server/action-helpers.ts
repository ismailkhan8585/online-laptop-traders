import "server-only";
import { unstable_rethrow } from "next/navigation";
import { ZodError, z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import type { ActionState } from "@/lib/action-state";
import { HttpError } from "./http-error";

/** FormData -> plain object of strings (files skipped). Repeated keys keep the last value. */
export function formValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$ACTION")) out[key] = value;
  }
  return out;
}

/** Turns any error thrown inside a Server Action into an ActionState (redirect / notFound are re-thrown). */
export function actionError(err: unknown, values?: Record<string, string>): ActionState {
  unstable_rethrow(err);
  const safeValues = values && Object.fromEntries(Object.entries(values).filter(([k]) => !/password|current|next/i.test(k)));
  if (err instanceof ZodError) {
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(err).fieldErrors as Record<string, string[]>,
      values: safeValues,
    };
  }
  if (err instanceof HttpError) return { ok: false, message: err.message, values: safeValues };
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    return { ok: false, message: "A record with this value already exists.", values: safeValues };
  }
  console.error(err);
  return { ok: false, message: "Something went wrong. Please try again.", values: safeValues };
}
