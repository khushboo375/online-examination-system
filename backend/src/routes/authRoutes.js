const express = require("express");
const { login, me, logout } = require("../controllers/authController");
const { authenticateToken } = require("../middleware/auth");
const { loginValidator, handleValidation } = require("../validators/authValidator");
const { loginLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.post("/login", loginLimiter, loginValidator, handleValidation, login);
router.get("/me", authenticateToken, me);
router.post("/logout", authenticateToken, logout);

module.exports = router;
