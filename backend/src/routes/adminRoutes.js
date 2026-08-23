const express = require("express");
const { dashboardSummary } = require("../controllers/adminController");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/dashboard", authenticateToken, requireRole("ADMIN"), dashboardSummary);

module.exports = router;
