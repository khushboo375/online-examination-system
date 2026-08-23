/**
 * Authentication & authorization middleware.
 *
 * authenticateToken: verifies the JWT and attaches { id, role } to req.user.
 * requireRole(...roles): must run AFTER authenticateToken; rejects users
 * whose role is not in the allowed list.
 *
 * Authorization is enforced here, on the backend, for every protected route.
 * The frontend route guards (ProtectedRoute.jsx) are UX only, never the
 * security boundary.
 */
const jwt = require("jsonwebtoken");
const { jwtSecret } = require("../config/env");
const { recordAudit } = require("../utils/audit");
const logger = require("../utils/logger");

function getClientIp(req) {
  return (
    (req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    null
  );
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"] || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: "Authentication required." });
  }

  jwt.verify(token, jwtSecret, (err, payload) => {
    if (err) {
      logger.warn("Invalid or expired JWT presented", { path: req.path });
      return res.status(401).json({ success: false, message: "Invalid or expired token." });
    }
    // Only the minimum necessary claims are trusted from the token.
    req.user = { id: payload.userId, role: payload.role };
    next();
  });
}

function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }
    if (!allowedRoles.includes(req.user.role)) {
      logger.warn("Forbidden access attempt", {
        userId: req.user.id,
        role: req.user.role,
        path: req.path,
      });
      await recordAudit({
        userId: req.user.id,
        action: "FORBIDDEN_ACCESS",
        ipAddress: getClientIp(req),
        details: `Attempted ${req.method} ${req.originalUrl}`,
      });
      return res.status(403).json({ success: false, message: "Forbidden." });
    }
    next();
  };
}

module.exports = { authenticateToken, requireRole, getClientIp };
