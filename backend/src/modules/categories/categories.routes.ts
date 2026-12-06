import { Router } from "express";
import { validateBody } from "../../middlewares/validate.js";
import * as controller from "./categories.controller.js";
import { createCategorySchema } from "./categories.schema.js";

export const categoriesRouter = Router();

categoriesRouter.get("/", controller.list);
// TODO: protect with auth (ADMIN / MANAGER)
categoriesRouter.post("/", validateBody(createCategorySchema), controller.create);
