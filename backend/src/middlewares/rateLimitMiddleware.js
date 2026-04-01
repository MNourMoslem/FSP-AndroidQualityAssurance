const rateLimit = require("express-rate-limit");
const env = require("../config/env");

const apiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Çok fazla istek gönderildi. Lütfen daha sonra tekrar deneyin."
  }
});

module.exports = { apiLimiter };
