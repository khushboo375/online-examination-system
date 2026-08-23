/**
 * Audit log controller - admin only.
 */
const prisma = require("../config/db");
const { asyncHandler } = require("../middleware/errorHandler");

// GET /api/audit-logs
const listAuditLogs = asyncHandler(async (req, res) => {
  const take = Math.min(parseInt(req.query.limit, 10) || 100, 500);

  const logs = await prisma.auditLog.findMany({
    take,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { id: true, name: true, email: true, role: true } } },
  });

  res.json({
    success: true,
    data: logs.map((l) => ({
      id: l.id,
      timestamp: l.createdAt,
      user: l.user ? { id: l.user.id, name: l.user.name, email: l.user.email, role: l.user.role } : null,
      action: l.action,
      ipAddress: l.ipAddress,
      details: l.details,
    })),
  });
});

module.exports = { listAuditLogs };
