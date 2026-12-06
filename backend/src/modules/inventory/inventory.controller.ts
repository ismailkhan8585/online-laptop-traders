import type { Request, Response } from "express";
import type { ListInventoryQuery } from "./inventory.schema.js";
import * as service from "./inventory.service.js";

export async function list(_req: Request, res: Response) {
  res.json(await service.listUnits(res.locals.query as ListInventoryQuery));
}

export async function getBySerial(req: Request<{ serial: string }>, res: Response) {
  res.json(await service.getUnitBySerial(req.params.serial));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await service.createUnit(req.body));
}
