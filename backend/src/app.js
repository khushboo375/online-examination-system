/**
 * Express application setup: security middleware, routes, error handling.
 *
 * Request flow (secure architecture):
 *   Client -> HTTPS -> Express -> Helmet/CORS/RateLimit
 *          -> authenticateToken -> requireRole -> validators
 *          -> controller/service -> Prisma -> PostgreSQL
 */
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");

const { frontendUrl, nodeEnv } = require("./config/env");
const { generalLimiter } = require("./middleware/rateLimiter");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");
const logger = require("./utils/logger");

const authRoutes = require("./routes/authRoutes");
const examRoutes = require("./routes/examRoutes");
const resultRoutes = require("./routes/resultRoutes");
const auditRoutes = require("./routes/auditRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Security headers.
app.use(helmet());

// CORS locked to the configured frontend origin - never "*" in production.
app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  })
);

app.use(express.json({ limit: "100kb" }));

// HTTP access log. Morgan's default format does not include the body,
// so credentials/tokens are never written to this log.
app.use(
  morgan(nodeEnv === "development" ? "dev" : "combined", {
    stream: { write: (msg) => logger.info(msg.trim()) },
  })
);

// General rate limiting for the whole API; auth routes add a stricter one.
app.use("/api", generalLimiter);

app.get("/api/health", (req, res) => res.json({ success: true, message: "OK" }));

app.use("/api/auth", authRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/audit-logs", auditRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
