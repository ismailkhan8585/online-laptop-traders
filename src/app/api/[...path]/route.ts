import { errorResponse } from "@/server/api";
import { HttpError } from "@/server/http-error";

// Any /api/... URL that no other route handles: same JSON 404 as the old Express notFound middleware.
function notFound(request: Request): Response {
  const url = new URL(request.url);
  return errorResponse(HttpError.notFound(`Route not found: ${request.method} ${url.pathname}${url.search}`));
}

export const GET = notFound;
export const POST = notFound;
export const PUT = notFound;
export const PATCH = notFound;
export const DELETE = notFound;
