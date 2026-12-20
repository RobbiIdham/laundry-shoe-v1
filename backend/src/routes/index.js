import { Router } from "express";
import serviceTypeRoutes from "./serviceTypeRoutes.js";
import orderRoutes from "./orderRoutes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

router.use("/services", serviceTypeRoutes);
router.use("/orders", orderRoutes);

export default router;
