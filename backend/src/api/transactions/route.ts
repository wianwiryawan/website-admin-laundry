import { Router } from "express";
import * as controller from "./controller";

const router = Router();
router.get("/", controller.list);
router.get("/:id", controller.getOne);
router.post("/add", controller.add);
router.post("/:id/status", controller.status);
router.post("/:id/receipt", controller.receipt);

export default router;