import { json, route } from "@/server/api";
import { getUnitBySerial } from "@/server/inventory/inventory.service";

/** GET /api/inventory/serial/:serial - look up a unit by serial number (POS scanner). TODO: protect with auth (staff only). */
export const GET = route<{ serial: string }>(async (_request, { serial }) => json(await getUnitBySerial(serial)));
