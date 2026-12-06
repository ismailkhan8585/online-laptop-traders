import { Router } from "express";
import { validateBody, validateQuery } from "../../middlewares/validate.js";
import * as controller from "./inventory.controller.js";
import { createInventoryUnitSchema, listInventoryQuery } from "./inventory.schema.js";

export const inventoryRouter = Router();

// TODO: protect with auth (staff only) - inventory and cost prices are internal data
inventoryRouter.get("/", validateQuery(listInventoryQuery), controller.list);
// TODO: protect with auth (staff only)
inventoryRouter.get("/serial/:serial", controller.getBySerial);
// TODO: protect with auth (ADMIN / MANAGER)
inventoryRouter.post("/", validateBody(createInventoryUnitSchema), controller.create);
