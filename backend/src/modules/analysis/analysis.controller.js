const { isDbReady } = require("../../config/db");
const analysisService = require("./analysis.service");
const { UPLOADS_DIR } = require("../upload/upload.service");
const path = require("path");
const fs = require("fs");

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

async function analyzeFromUpload(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }

    const uploadId = typeof req.body?.uploadId === "string" ? req.body.uploadId.trim() : "";
    const projectName = typeof req.body?.projectName === "string" ? req.body.projectName.trim() : "";
    if (!uploadId) {
      return res.status(400).json({ success: false, error: "uploadId gerekli." });
    }

    const userId = req.auth.sub;
    const extractDir = path.join(UPLOADS_DIR, String(userId), uploadId);

    if (!fs.existsSync(extractDir)) {
      return res.status(404).json({ success: false, error: "Upload bulunamadı. Önce dosyayı yükleyin." });
    }

    // Collect all .kt files under the extract dir
    function walkKt(dir) {
      let out = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out = out.concat(walkKt(full));
        else if (entry.name.toLowerCase().endsWith(".kt")) out.push(full);
      }
      return out;
    }

    const ktFiles = walkKt(extractDir);
    if (ktFiles.length === 0) {
      return res.status(422).json({ success: false, error: "Bu ZIP içinde hiç Kotlin dosyası bulunamadı." });
    }

    // Concatenate all kotlin files with file headers for context
    const code = ktFiles.map((f) => {
      const rel = path.relative(extractDir, f).replace(/\\/g, "/");
      return `// FILE: ${rel}\n${fs.readFileSync(f, "utf8")}`;
    }).join("\n\n");

    const result = await analysisService.runAnalysis({
      code,
      userId,
      source: "zip_upload",
      projectName: projectName || uploadId,
    });

    return res.json(result);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message,
        ai_error: error.ai_error || null,
      });
    }
    return next(error);
  }
}

module.exports = { analyze, listMyAnalyses, analyzeFromUpload };
