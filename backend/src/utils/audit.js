/**
 * Writes a row to the AuditLog table in PostgreSQL.
 * This is separate from the application logger: application logs are for
 * operational/debugging visibility, AuditLog is a persisted, queryable
 * security record shown to admins on /admin/audit-logs.
 */
const prisma = require("../config/db");
const logger = require("./logger");

/**
 * @param {object} params
 * @param {number|null} params.userId - authenticated user id, or null if unknown/anonymous
 * @param {string} params.action - e.g. "LOGIN_SUCCESS", "FORBIDDEN_ACCESS"
 * @param {string|null} params.ipAddress
 * @param {string|null} params.details - short, non-sensitive human-readable context
 */
async function recordAudit({ userId = null, action, ipAddress = null, details = null }) {
  try {
    await prisma.auditLog.create({
      data: { userId, action, ipAddress, details },
    });
  } catch (err) {
    // Auditing must never crash the request. Log the failure and move on.
    logger.error("Failed to write audit log", { action, error: err.message });
  }
}

module.exports = { recordAudit };
