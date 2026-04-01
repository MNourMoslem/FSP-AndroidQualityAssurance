const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Çok fazla giriş/kayıt denemesi. Lütfen 10 dakika sonra tekrar deneyin."
  }
});

module.exports = { authLimiter };
