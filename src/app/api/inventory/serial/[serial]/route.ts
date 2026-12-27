import { json, route } from "@/server/api";
import { assertStaff } from "@/server/auth/staff";
import { getUnitBySerial } from "@/server/inventory/inventory.service";

/** GET /api/inventory/serial/:serial - look up a unit by serial number (POS scanner). Staff only. */
export const GET = route<{ serial: string }>(async (_request, { serial }) => {
  await assertStaff();
  return json(await getUnitBySerial(serial));
});
