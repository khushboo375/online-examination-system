/**
 * Rate limiting. The login endpoint gets a strict limiter to slow down
 * brute-force / credential-stuffing attempts. A looser general limiter
 * applies to the rest of the API.
 */
const rateLimit = require("express-rate-limit");
const { loginRateLimitWindowMs, loginRateLimitMax } = require("../config/env");

const loginLimiter = rateLimit({
  windowMs: loginRateLimitWindowMs,
  max: loginRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
  handler: (req, res, next, options) => {
    res.status(options.statusCode).json(options.message);
  },
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please slow down.",
  },
});

module.exports = { loginLimiter, generalLimiter };
