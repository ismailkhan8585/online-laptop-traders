import type { Request, Response } from "express";
import * as service from "./categories.service.js";

export async function list(_req: Request, res: Response) {
  res.json(await service.listCategories());
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await service.createCategory(req.body));
}
