import { Router } from "express";
import * as controller from "./controller";

const router = Router();
router.get("/", controller.list);
router.post("/add", controller.add);
router.post("/:id/edit", controller.edit);

export default router;