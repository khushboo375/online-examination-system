const express = require("express");
const { listAuditLogs } = require("../controllers/auditController");
const { authenticateToken, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticateToken, requireRole("ADMIN"), listAuditLogs);

module.exports = router;
