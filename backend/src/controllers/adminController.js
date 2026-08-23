/**
 * Admin dashboard summary stats - admin only.
 */
const prisma = require("../config/db");
const { asyncHandler } = require("../middleware/errorHandler");

// GET /api/admin/dashboard
const dashboardSummary = asyncHandler(async (req, res) => {
  const [examCount, studentCount, resultCount, recentLogs] = await Promise.all([
    prisma.exam.count(),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.result.count(),
    prisma.auditLog.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  res.json({
    success: true,
    data: {
      examCount,
      studentCount,
      resultCount,
      recentAuditLogs: recentLogs.map((l) => ({
        id: l.id,
        timestamp: l.createdAt,
        user: l.user ? l.user.email : "unknown",
        action: l.action,
        ipAddress: l.ipAddress,
      })),
    },
  });
});

module.exports = { dashboardSummary };
