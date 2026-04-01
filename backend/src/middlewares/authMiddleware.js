const jwt = require("jsonwebtoken");
const env = require("../config/env");

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ success: false, error: "Yetkisiz erişim." });
  }

  if (!env.jwtSecret) {
    return res.status(503).json({
      success: false,
      error: "Sunucu JWT yapılandırması eksik."
    });
  }

  try {
    req.auth = jwt.verify(token, env.jwtSecret);
    return next();
  } catch (_err) {
    return res.status(401).json({ success: false, error: "Geçersiz token." });
  }
}

module.exports = { requireAuth };
