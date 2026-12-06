import type { Request, Response } from "express";
import * as service from "./pos.service.js";

export async function createSale(req: Request, res: Response) {
  // TODO: pass the logged-in cashier's id once auth exists: service.createSale(req.body, req.user.id)
  res.status(201).json(await service.createSale(req.body));
}
