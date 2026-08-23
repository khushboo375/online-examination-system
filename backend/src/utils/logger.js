/**
 * Application logger (winston).
 *
 * IMPORTANT: never pass password, passwordHash, JWT tokens, or
 * DATABASE_URL/JWT_SECRET values into this logger. Callers must
 * only pass safe, non-sensitive fields (e.g. email, userId, action, ip).
 */
const winston = require("winston");
const { nodeEnv } = require("../config/env");

const SENSITIVE_KEYS = [
  "password",
  "passwordHash",
  "token",
  "jwt",
  "authorization",
  "databaseUrl",
  "jwtSecret",
];

/**
 * Defensive redaction in case a caller accidentally includes a sensitive
 * key in a metadata object. This is a safety net, not the primary control -
 * the primary control is "never pass sensitive data to the logger".
 */
function redact(meta) {
  if (!meta || typeof meta !== "object") return meta;
  const clean = { ...meta };
  for (const key of Object.keys(clean)) {
    if (SENSITIVE_KEYS.some((s) => key.toLowerCase().includes(s.toLowerCase()))) {
      clean[key] = "[REDACTED]";
    }
  }
  return clean;
}

const logger = winston.createLogger({
  level: nodeEnv === "production" ? "info" : "debug",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message, ...meta }) => {
      const safeMeta = redact(meta);
      const metaStr = Object.keys(safeMeta).length
        ? ` ${JSON.stringify(safeMeta)}`
        : "";
      return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaStr}`;
    })
  ),
  transports: [new winston.transports.Console()],
});

module.exports = logger;
