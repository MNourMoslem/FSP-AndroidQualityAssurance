const { isDbReady } = require("../../config/db");
const ReportExport = require("./reportExport.model");

const allowedTypes = new Set(["json", "md", "pdf"]);

async function logExport(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }

    const analysisId =
      typeof req.body?.analysisId === "string" ? req.body.analysisId.trim() : "";
    const exportType =
      typeof req.body?.exportType === "string" ? req.body.exportType.trim().toLowerCase() : "";
    const fileName =
      typeof req.body?.fileName === "string" ? req.body.fileName.trim() : "";

    if (!analysisId || !allowedTypes.has(exportType) || !fileName) {
      return res.status(400).json({
        success: false,
        error: "analysisId, exportType(json|md|pdf) ve fileName zorunlu."
      });
    }

    const doc = await ReportExport.create({
      userId: req.auth.sub,
      analysisId,
      exportType,
      fileName
    });

    return res.status(201).json({
      success: true,
      exportLogId: String(doc._id)
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { logExport };
