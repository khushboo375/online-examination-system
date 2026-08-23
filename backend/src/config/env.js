/**
 * Centralized, validated environment configuration.
 * Fails fast at startup if required secrets are missing, rather than
 * silently running with an insecure default in production.
 */
require("dotenv").config();

const required = ["DATABASE_URL", "JWT_SECRET"];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  // Fail fast - never start the server with missing secrets.
  // eslint-disable-next-line no-console
  console.error(
    `Missing required environment variables: ${missing.join(", ")}. ` +
      "Copy .env.example to .env and fill in real values."
  );
  process.exit(1);
}

if (
  process.env.NODE_ENV === "production" &&
  (process.env.JWT_SECRET.length < 32 ||
    process.env.JWT_SECRET.includes("replace-this"))
) {
  console.error(
    "JWT_SECRET looks like a placeholder or is too short for production use."
  );
  process.exit(1);
}

module.exports = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  loginRateLimitWindowMs:
    parseInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  loginRateLimitMax: parseInt(process.env.LOGIN_RATE_LIMIT_MAX, 10) || 5,
};
