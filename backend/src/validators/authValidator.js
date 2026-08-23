const { body, validationResult } = require("express-validator");
const { AppError } = require("../middleware/errorHandler");

const loginValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("A valid email address is required.")
    .isLength({ max: 255 })
    .withMessage("Email is too long."),
  body("password")
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters."),
];

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Frontend validation is UX only; this backend check is the real control.
    throw new AppError(400, errors.array()[0].msg);
  }
  next();
}

module.exports = { loginValidator, handleValidation };
