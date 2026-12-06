import type { RequestHandler } from "express";
import type { z } from "zod";

/** Validates req.body against a Zod schema and replaces it with the parsed (typed, coerced) value. */
export function validateBody<T extends z.ZodType>(schema: T): RequestHandler {
  return (req, _res, next) => {
    req.body = schema.parse(req.body);
    next();
  };
}

/** Parses req.query with a Zod schema and stores the result on res.locals.query (req.query is read-only in Express 5). */
export function validateQuery<T extends z.ZodType>(schema: T): RequestHandler {
  return (req, res, next) => {
    res.locals.query = schema.parse(req.query);
    next();
  };
}
