import { Router } from "express";
import { validateBody } from "../../middlewares/validate.js";
import * as controller from "./pos.controller.js";
import { createSaleSchema } from "./pos.schema.js";

export const posRouter = Router();

// TODO: protect with auth (CASHIER / MANAGER / ADMIN)
posRouter.post("/sales", validateBody(createSaleSchema), controller.createSale);
