import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { myEvaluations, submitEvaluation } from "../controllers/evaluation.controller.js";

const router = Router();

router.get("/me", requireAuth, requireRole("student", "admin"), myEvaluations);
router.post("/", requireAuth, requireRole("student"), submitEvaluation);

export default router;
