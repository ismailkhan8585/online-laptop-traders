import type { Request, Response } from "express";
import type { ListProductsQuery } from "./products.schema.js";
import * as service from "./products.service.js";

export async function list(_req: Request, res: Response) {
  res.json(await service.listPublishedProducts(res.locals.query as ListProductsQuery));
}

export async function getBySlug(req: Request<{ slug: string }>, res: Response) {
  res.json(await service.getPublishedProductBySlug(req.params.slug));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await service.createProduct(req.body));
}

export async function update(req: Request<{ id: string }>, res: Response) {
  res.json(await service.updateProduct(req.params.id, req.body));
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  await service.deleteProduct(req.params.id);
  res.status(204).end();
}
