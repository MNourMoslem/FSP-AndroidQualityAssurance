const { isDbReady } = require("../../config/db");
const analysisService = require("./analysis.service");

async function analyze(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }
    const code = req.body?.code;
    if (!code || typeof code !== "string") {
      return res.status(400).json({ success: false, error: "Lütfen analiz edilecek Kotlin kodunu gönderin." });
    }
    const result = await analysisService.runAnalysis({
      code,
      userId: req.auth?.sub || null,
      source: "dashboard"
    });
    return res.json(result);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message,
        ai_error: error.ai_error || null
      });
    }
    return next(error);
  }
}

async function listMyAnalyses(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }
    const analyses = await analysisService.listAnalysesByUser(req.auth.sub, 20);
    return res.json({ success: true, count: analyses.length, analyses });
  } catch (error) {
    return next(error);
  }
}

module.exports = { analyze, listMyAnalyses };
