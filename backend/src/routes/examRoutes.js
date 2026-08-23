const express = require("express");
const {
  listExams,
  getExam,
  createExam,
  addQuestion,
  submitExam,
} = require("../controllers/examController");
const { authenticateToken, requireRole } = require("../middleware/auth");
const {
  handleValidation,
  createExamValidator,
  createQuestionValidator,
  submitExamValidator,
  idParamValidator,
} = require("../validators/examValidator");

const router = express.Router();

// All exam routes require authentication.
router.use(authenticateToken);

router.get("/", listExams);
router.get("/:id", idParamValidator("id"), handleValidation, getExam);

router.post("/", requireRole("ADMIN"), createExamValidator, handleValidation, createExam);
router.post(
  "/:examId/questions",
  requireRole("ADMIN"),
  createQuestionValidator,
  handleValidation,
  addQuestion
);

router.post(
  "/:examId/submit",
  requireRole("STUDENT"),
  submitExamValidator,
  handleValidation,
  submitExam
);

module.exports = router;
