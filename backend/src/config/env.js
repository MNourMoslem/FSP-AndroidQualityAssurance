require("dotenv").config();

function intFromEnv(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function parseCorsOrigins(value) {
  const raw = String(value || "").trim();
  if (!raw || raw === "*") return ["*"];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: intFromEnv(process.env.PORT, 3000),
  corsOrigin: process.env.CORS_ORIGIN || "*",
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN || "*"),
  mongodbUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "",
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "14d",
  maxCandidates: intFromEnv(process.env.MAX_CANDIDATES, 40),
  aiConcurrency: intFromEnv(process.env.AI_CONCURRENCY, 3),
  rateLimitWindowMs: intFromEnv(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: intFromEnv(process.env.RATE_LIMIT_MAX, 100)
};

module.exports = env;
