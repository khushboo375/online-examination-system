/**
 * Result controller.
 *
 * SECURITY-CRITICAL: getResultById implements the ownership check required
 * to prevent IDOR / BOLA (Broken Object Level Authorization). A student
 * may only view a Result row where result.userId === req.user.id.
 * Admins may view any result.
 */
const prisma = require("../config/db");
const { asyncHandler, AppError } = require("../middleware/errorHandler");
const { recordAudit } = require("../utils/audit");
const { getClientIp } = require("../middleware/auth");
const logger = require("../utils/logger");

function serializeResult(result) {
  return {
    id: result.id,
    score: result.score,
    totalMarks: result.totalMarks,
    percentage: result.percentage,
    submittedAt: result.submittedAt,
    exam: { id: result.exam.id, title: result.exam.title },
    user:
      result.user !== undefined
        ? { id: result.user.id, name: result.user.name, email: result.user.email }
        : undefined,
  };
}

// GET /api/results/my - all of the current student's own results
const myResults = asyncHandler(async (req, res) => {
  const results = await prisma.result.findMany({
    where: { userId: req.user.id },
    include: { exam: true },
    orderBy: { submittedAt: "desc" },
  });
  res.json({ success: true, data: results.map(serializeResult) });
});

// GET /api/results/:id - single result, with ownership enforcement
const getResultById = asyncHandler(async (req, res) => {
  const resultId = parseInt(req.params.id, 10);
  const ip = getClientIp(req);

  const result = await prisma.result.findUnique({
    where: { id: resultId },
    include: { exam: true, user: true },
  });

  if (!result) {
    throw new AppError(404, "Result not found.");
  }

  const isOwner = result.userId === req.user.id;
  const isAdmin = req.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    // This is the IDOR / parameter manipulation protection demonstrated
    // by the assignment: authenticated, but not authorized for this record.
    logger.warn("Blocked cross-account result access attempt", {
      requesterId: req.user.id,
      resultId,
      ownerId: result.userId,
    });
    await recordAudit({
      userId: req.user.id,
      action: "FORBIDDEN_ACCESS",
      ipAddress: ip,
      details: `Attempted to access result ${resultId} owned by user ${result.userId}`,
    });
    return res.status(403).json({ success: false, message: "Forbidden." });
  }

  await recordAudit({
    userId: req.user.id,
    action: "RESULT_ACCESSED",
    ipAddress: ip,
    details: `Result ${resultId} accessed`,
  });

  res.json({ success: true, data: serializeResult(result) });
});

// GET /api/results - admin only, all results
const listAllResults = asyncHandler(async (req, res) => {
  const results = await prisma.result.findMany({
    include: { exam: true, user: true },
    orderBy: { submittedAt: "desc" },
  });
  res.json({ success: true, data: results.map(serializeResult) });
});

module.exports = { myResults, getResultById, listAllResults };
