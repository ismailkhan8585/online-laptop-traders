import { Router } from "express";
import { validateQuery } from "../../middlewares/validate.js";
import * as controller from "./orders.controller.js";
import { listOrdersQuery } from "./orders.schema.js";

export const ordersRouter = Router();

// TODO: protect with auth (staff only)
ordersRouter.get("/", validateQuery(listOrdersQuery), controller.list);
// TODO: protect with auth (staff, or the customer who owns the order)
ordersRouter.get("/:orderNumber", controller.getByNumber);
