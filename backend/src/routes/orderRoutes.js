import { Router } from "express";
import {
  indexOrders,
  patchOrderStatus,
  storeOrder,
} from "../controllers/orderController.js";
import {
  validateCreateOrder,
  validateUpdateStatus,
} from "../validators/orderValidator.js";

const router = Router();
router.get("/", indexOrders);
router.post("/", validateCreateOrder, storeOrder);
router.patch("/:id/status", validateUpdateStatus, patchOrderStatus);

export default router;
