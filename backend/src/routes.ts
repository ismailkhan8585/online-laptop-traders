import { Router } from "express";
import { categoriesRouter } from "./modules/categories/categories.routes.js";
import { inventoryRouter } from "./modules/inventory/inventory.routes.js";
import { ordersRouter } from "./modules/orders/orders.routes.js";
import { posRouter } from "./modules/pos/pos.routes.js";
import { productsRouter } from "./modules/products/products.routes.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime(), timestamp: new Date().toISOString() });
});

apiRouter.use("/products", productsRouter);
apiRouter.use("/categories", categoriesRouter);
apiRouter.use("/inventory", inventoryRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/pos", posRouter);
