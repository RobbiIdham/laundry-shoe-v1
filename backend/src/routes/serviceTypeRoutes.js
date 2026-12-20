import { Router } from "express";
import { indexServices } from "../controllers/serviceTypeController.js";

const router = Router();
router.get("/", indexServices);

export default router;
