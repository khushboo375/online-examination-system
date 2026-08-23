/**
 * Centralized error handling middleware.
 *
 * - In production: only ever returns a safe, generic message. No stack
 *   traces, SQL, file paths, or internal details are ever sent to the client.
 * - In development: also includes the error message/stack to speed up debugging.
 *
 * Also exports notFoundHandler for unmatched routes and asyncHandler to
 * avoid try/catch boilerplate in every controller.
 */
const logger = require("../utils/logger");
const { nodeEnv } = require("../config/env");

function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: "Resource not found." });
}

// Wraps an async route handler so thrown errors reach errorHandler.
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

// Custom error class for expected, "safe to describe" application errors
// (validation failures, ownership checks, etc). message is safe to expose.
class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

// Must be registered LAST, after all routes.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode && err.isOperational ? err.statusCode : 500;

  logger.error("Unhandled request error", {
    path: req.originalUrl,
    method: req.method,
    message: err.message,
    stack: nodeEnv === "development" ? err.stack : undefined,
  });

  const body = {
    success: false,
    message: err.isOperational ? err.message : "An unexpected error occurred.",
  };

  if (nodeEnv === "development" && !err.isOperational) {
    body.debug = { message: err.message, stack: err.stack };
  }

  res.status(statusCode).json(body);
}

module.exports = { errorHandler, notFoundHandler, asyncHandler, AppError };
