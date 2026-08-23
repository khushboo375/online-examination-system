const express = require("express");
const { myResults, getResultById, listAllResults } = require("../controllers/resultController");
const { authenticateToken, requireRole } = require("../middleware/auth");
const { idParamValidator, handleValidation } = require("../validators/examValidator");

const router = express.Router();

router.use(authenticateToken);

router.get("/my", requireRole("STUDENT"), myResults);
router.get("/", requireRole("ADMIN"), listAllResults);
// Ownership check happens inside the controller (student vs admin).
router.get("/:id", idParamValidator("id"), handleValidation, getResultById);

module.exports = router;
