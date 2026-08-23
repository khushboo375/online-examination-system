/**
 * Authentication controller.
 * Login flow: validate input -> find user -> bcrypt.compare -> issue JWT.
 * The JWT payload contains ONLY userId and role - nothing sensitive.
 */
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../config/db");
const { jwtSecret, jwtExpiresIn } = require("../config/env");
const { asyncHandler } = require("../middleware/errorHandler");
const { recordAudit } = require("../utils/audit");
const { getClientIp } = require("../middleware/auth");
const logger = require("../utils/logger");

function toSafeUser(user) {
  // Never return passwordHash or any internal-only field to the client.
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const ip = getClientIp(req);

  const user = await prisma.user.findUnique({ where: { email } });

  // Compare against a dummy hash when the user doesn't exist, so response
  // timing doesn't reveal whether an email is registered.
  const dummyHash = "$2b$12$CwTycUXWue0Thq9StjUM0uJ8i8t9CQ2NlU9Kk7pQ9r6XkFZ2yZTsK";
  const isMatch = await bcrypt.compare(password, user ? user.passwordHash : dummyHash);

  if (!user || !isMatch) {
    logger.warn("Failed login attempt", { email, ip });
    await recordAudit({
      userId: user ? user.id : null,
      action: "LOGIN_FAILED",
      ipAddress: ip,
      details: `Failed login for ${email}`,
    });
    return res.status(401).json({ success: false, message: "Invalid email or password." });
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, jwtSecret, {
    expiresIn: jwtExpiresIn,
  });

  logger.info("Successful login", { userId: user.id, ip });
  await recordAudit({
    userId: user.id,
    action: "LOGIN_SUCCESS",
    ipAddress: ip,
    details: `Login for ${user.email}`,
  });

  res.json({
    success: true,
    data: { token, user: toSafeUser(user) },
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) {
    return res.status(401).json({ success: false, message: "User not found." });
  }
  res.json({ success: true, data: toSafeUser(user) });
});

const logout = asyncHandler(async (req, res) => {
  // JWTs are stateless; logout is enforced client-side by discarding the
  // token. We still record the event for the audit trail.
  await recordAudit({
    userId: req.user?.id ?? null,
    action: "LOGOUT",
    ipAddress: getClientIp(req),
    details: null,
  });
  res.json({ success: true, message: "Logged out." });
});

module.exports = { login, me, logout, toSafeUser };
