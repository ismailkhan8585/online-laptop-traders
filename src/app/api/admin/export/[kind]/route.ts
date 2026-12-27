import { route } from "@/server/api";
import { PERMISSIONS, assertStaff } from "@/server/auth/staff";
import { HttpError } from "@/server/http-error";
import { EXPORTS, exportCsv, parseRange, type ExportKind } from "@/server/stats/reports.service";

/** GET /api/admin/export/:kind?from=&to= - CSV download (opens in Excel). Admins and managers. */
export const GET = route<{ kind: string }>(async (request, { kind }) => {
  await assertStaff(PERMISSIONS.catalog);
  if (!(EXPORTS as readonly string[]).includes(kind)) throw HttpError.notFound("Unknown export");
  const range = parseRange(Object.fromEntries(new URL(request.url).searchParams));
  const body = await exportCsv(kind as ExportKind, range);
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${kind}-${range.from}-to-${range.to}.csv"`,
      "Cache-Control": "no-store",
    },
  });
});
