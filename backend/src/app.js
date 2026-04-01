const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const env = require("./config/env");
const { apiLimiter } = require("./middlewares/rateLimitMiddleware");
const { requestAudit } = require("./middlewares/requestAuditMiddleware");
const { notFound, errorHandler } = require("./middlewares/errorMiddleware");
const authRoutes = require("./modules/auth/auth.routes");
const analysisRoutes = require("./modules/analysis/analysis.routes");
const reportsRoutes = require("./modules/reports/reports.routes");
const uploadRoutes = require("./modules/upload/upload.routes");

const app = express();

app.use(helmet());

function resolveCorsOrigin(origin, callback) {
  if (env.corsOrigins.includes("*")) {
    if (env.nodeEnv === "production") {
      return callback(new Error("Production ortamında wildcard CORS kullanılamaz."));
    }
    return callback(null, true);
  }

  // Non-browser clients may not send Origin header.
  if (!origin) {
    return callback(null, true);
  }

  if (env.corsOrigins.includes(origin)) {
    return callback(null, true);
  }

  const err = new Error("CORS politikası bu origin için izin vermiyor.");
  err.statusCode = 403;
  return callback(err);
}

app.use(
  cors({
    origin: resolveCorsOrigin,
    methods: ["GET", "POST", "PUT", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(apiLimiter);
app.use(requestAudit);

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "android-resource-guardian-ai-backend", db_required_features: true });
});

app.use("/api/auth", authRoutes);
app.use("/api", analysisRoutes);
app.use("/api", reportsRoutes);
app.use("/api", uploadRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
