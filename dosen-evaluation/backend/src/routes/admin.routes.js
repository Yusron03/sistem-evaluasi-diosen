import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  overview,
  listLecturersAdmin, createLecturer, updateLecturer, deleteLecturer, setLecturerCourses,
  listCourses, createCourse, updateCourse, deleteCourse,
  listQuestionsAdmin, createQuestion, updateQuestion, deleteQuestion,
  listEvaluations,
} from "../controllers/admin.controller.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

router.get("/overview", overview);

// lecturers
router.get("/lecturers", listLecturersAdmin);
router.post("/lecturers", createLecturer);
router.put("/lecturers/:id", updateLecturer);
router.delete("/lecturers/:id", deleteLecturer);
router.post("/lecturers/:id/courses", setLecturerCourses);

// courses
router.get("/courses", listCourses);
router.post("/courses", createCourse);
router.put("/courses/:id", updateCourse);
router.delete("/courses/:id", deleteCourse);

// questions
router.get("/questions", listQuestionsAdmin);
router.post("/questions", createQuestion);
router.put("/questions/:id", updateQuestion);
router.delete("/questions/:id", deleteQuestion);

// evaluations
router.get("/evaluations", listEvaluations);

export default router;
