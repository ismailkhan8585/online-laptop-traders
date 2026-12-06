import type { Request, Response } from "express";
import type { ListOrdersQuery } from "./orders.schema.js";
import * as service from "./orders.service.js";

export async function list(_req: Request, res: Response) {
  res.json(await service.listOrders(res.locals.query as ListOrdersQuery));
}

export async function getByNumber(req: Request<{ orderNumber: string }>, res: Response) {
  res.json(await service.getOrderByNumber(req.params.orderNumber));
}
