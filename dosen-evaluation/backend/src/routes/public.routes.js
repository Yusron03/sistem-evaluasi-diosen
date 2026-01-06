import { Router } from "express";
import { listLecturers, listQuestions } from "../controllers/public.controller.js";

const router = Router();
router.get("/lecturers", listLecturers);
router.get("/questions", listQuestions);

export default router;
