const { body, param, validationResult } = require("express-validator");
const { AppError } = require("../middleware/errorHandler");

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError(400, errors.array()[0].msg);
  }
  next();
}

const createExamValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required.")
    .isLength({ max: 200 })
    .withMessage("Title must be 200 characters or fewer."),
  body("description")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Description must be 2000 characters or fewer."),
];

const createQuestionValidator = [
  param("examId").isInt({ min: 1 }).withMessage("Invalid exam id."),
  body("questionText")
    .trim()
    .notEmpty()
    .withMessage("Question text is required.")
    .isLength({ max: 1000 })
    .withMessage("Question text must be 1000 characters or fewer."),
  body("optionA").trim().notEmpty().withMessage("Option A is required.").isLength({ max: 500 }),
  body("optionB").trim().notEmpty().withMessage("Option B is required.").isLength({ max: 500 }),
  body("optionC").trim().notEmpty().withMessage("Option C is required.").isLength({ max: 500 }),
  body("optionD").trim().notEmpty().withMessage("Option D is required.").isLength({ max: 500 }),
  body("correctOption")
    .trim()
    .toUpperCase()
    .isIn(["A", "B", "C", "D"])
    .withMessage("correctOption must be one of A, B, C, D."),
  body("marks")
    .isInt({ min: 1, max: 100 })
    .withMessage("marks must be a positive integer (1-100)."),
];

const submitExamValidator = [
  param("examId").isInt({ min: 1 }).withMessage("Invalid exam id."),
  body("answers")
    .isArray({ min: 1 })
    .withMessage("answers must be a non-empty array."),
  body("answers.*.questionId")
    .isInt({ min: 1 })
    .withMessage("Each answer requires a valid questionId."),
  body("answers.*.selectedOption")
    .trim()
    .toUpperCase()
    .isIn(["A", "B", "C", "D"])
    .withMessage("Each selectedOption must be one of A, B, C, D."),
];

const idParamValidator = (paramName) => [
  param(paramName).isInt({ min: 1 }).withMessage(`Invalid ${paramName}.`),
];

module.exports = {
  handleValidation,
  createExamValidator,
  createQuestionValidator,
  submitExamValidator,
  idParamValidator,
};
