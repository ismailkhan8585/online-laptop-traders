// Helpers shared by every Route Handler in src/app/api.
// They reproduce the old Express behaviour: Zod validation, JSON bodies and the same error format
//   { error: string, details?: unknown }   -> 400 validation / 404 / 409 / 413 / 500
import "server-only";
import { connection } from "next/server";
import { ZodError, z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { HttpError } from "./http-error";

const MAX_BODY_BYTES = 1_000_000; // same 1 MB limit as express.json({ limit: "1mb" })

/** Maps any thrown error to the API's JSON error response. */
export function errorResponse(err: unknown): Response {
  if (err instanceof ZodError) {
    return Response.json({ error: "Validation failed", details: z.flattenError(err) }, { status: 400 });
  }
  if (err instanceof HttpError) {
    return Response.json({ error: err.message, details: err.details }, { status: err.statusCode });
  }
  // Most common Prisma errors -> meaningful HTTP codes.
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return Response.json({ error: "A record with this value already exists", details: err.meta }, { status: 409 });
    }
    if (err.code === "P2025") return Response.json({ error: "Record not found" }, { status: 404 });
    if (err.code === "P2003") return Response.json({ error: "Operation violates a relation constraint" }, { status: 409 });
  }

  console.error(err);
  return Response.json(
    {
      error: "Internal server error",
      ...(process.env.NODE_ENV === "production" ? {} : { message: err instanceof Error ? err.message : String(err) }),
    },
    { status: 500 },
  );
}

/**
 * Wraps a Route Handler: always runs at request time (never during `next build`, so the database is
 * never queried at build time), resolves the dynamic params and turns thrown errors into JSON responses.
 */
export function route<P extends Record<string, string | string[]> = Record<string, never>>(
  handler: (request: Request, params: P) => Promise<Response>,
) {
  return async (request: Request, context: { params: Promise<P> }): Promise<Response> => {
    // Outside the try/catch on purpose: during `next build` Next.js stops prerendering here by
    // rejecting this promise, and that rejection must reach Next.js, not our JSON error handler.
    await connection();
    try {
      return await handler(request, await context.params);
    } catch (err) {
      return errorResponse(err);
    }
  };
}

/** Validates the URL query string (like the old validateQuery middleware). */
export function parseQuery<T extends z.ZodType>(request: Request, schema: T): z.infer<T> {
  return schema.parse(Object.fromEntries(new URL(request.url).searchParams));
}

/** Reads and validates the JSON body (like express.json() + the old validateBody middleware). */
export async function parseBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new HttpError(413, "Request body is too large");
  if (!text) return schema.parse(undefined); // no body -> "Validation failed", as in Express
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw HttpError.badRequest("Invalid JSON body");
  }
  return schema.parse(body);
}

export const json = (data: unknown, status = 200) => Response.json(data, { status });
export const noContent = () => new Response(null, { status: 204 });
