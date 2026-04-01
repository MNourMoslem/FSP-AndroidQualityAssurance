const crypto = require("crypto");
const { isDbReady } = require("../config/db");
const AuditLog = require("../modules/audit/auditLog.model");

function requestAudit(req, res, next) {
  const requestId = req.headers["x-request-id"] || crypto.randomUUID();
  const startedAt = Date.now();
  req.requestId = String(requestId);
  res.setHeader("x-request-id", String(requestId));

  res.on("finish", () => {
    const durationMs = Date.now() - startedAt;
    const payload = {
      level: "info",
      type: "audit_request",
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs,
      userId: req.auth?.sub || null,
      ip: req.ip || req.socket?.remoteAddress || null
    };
    console.log(JSON.stringify(payload));

    if (isDbReady()) {
      AuditLog.create({
        requestId: payload.requestId,
        userId: payload.userId,
        method: payload.method,
        path: payload.path,
        statusCode: payload.statusCode,
        durationMs: payload.durationMs,
        ip: payload.ip || ""
      }).catch((error) => {
        console.error("[AUDIT_DB_WRITE_ERROR]", error?.message || error);
      });
    }
  });

  next();
}

module.exports = { requestAudit };
