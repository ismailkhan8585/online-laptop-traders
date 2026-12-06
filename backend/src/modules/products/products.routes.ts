import { Router } from "express";
import { validateBody, validateQuery } from "../../middlewares/validate.js";
import * as controller from "./products.controller.js";
import { createProductSchema, listProductsQuery, updateProductSchema } from "./products.schema.js";

export const productsRouter = Router();

productsRouter.get("/", validateQuery(listProductsQuery), controller.list);
productsRouter.get("/:slug", controller.getBySlug);

// TODO: protect with auth (ADMIN / MANAGER)
productsRouter.post("/", validateBody(createProductSchema), controller.create);
// TODO: protect with auth (ADMIN / MANAGER)
productsRouter.patch("/:id", validateBody(updateProductSchema), controller.update);
// TODO: protect with auth (ADMIN)
productsRouter.delete("/:id", controller.remove);
