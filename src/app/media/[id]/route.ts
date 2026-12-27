import { connection } from "next/server";
import { getStoredFile } from "@/server/media/media.service";

/** GET /media/<id> - an image uploaded from the admin panel (stored in the database). Immutable: cached for a year. */
export async function GET(_request: Request, { params }: RouteContext<"/media/[id]">) {
  await connection();
  const { id } = await params;
  const file = await getStoredFile(id).catch(() => null);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(file.size),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
