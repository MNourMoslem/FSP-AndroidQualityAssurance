const { analyzeKotlinCode } = require("../../services/ast/analyzerEngine");
const {
  analyzeCandidateWithLlm,
  isAiConfigured
} = require("../../services/llm/llmEngine");
const { isDbReady } = require("../../config/db");
const env = require("../../config/env");
const Analysis = require("./analysis.model");

function toMarkdownReport(structured) {
  return [
    `**📍 Tespit:** ${structured.detection}`,
    `**⚠️ Sorun:** ${structured.problem}`,
    `**🛠️ Neden ve Etki:** ${structured.impact}`,
    `**✅ Çözüm:** ${structured.solution}`,
    `**⭐ Kritiklik:** ${structured.severity}`
  ].join("\n");
}

async function mapWithConcurrency(items, concurrency, worker) {
  const safeConcurrency = Number.isInteger(concurrency) && concurrency > 0 ? concurrency : 3;
  const queue = [...items];
  const results = [];

  async function runWorker() {
    while (queue.length > 0) {
      const item = queue.shift();
      if (!item) break;
      results.push(await worker(item));
    }
  }

  await Promise.all(Array.from({ length: safeConcurrency }, () => runWorker()));
  return results;
}

async function runAnalysis({ code, userId, source = "manual_input", projectName = "" }) {
  if (!isAiConfigured()) {
    const error = new Error("Yapay zeka servisi hazır değil: GEMINI_API_KEY tanımlı değil.");
    error.statusCode = 503;
    throw error;
  }

  const candidates = analyzeKotlinCode(code);
  if (candidates.length === 0) {
    return {
      success: true,
      message: "Kod tertemiz! Herhangi bir risk adayı bulunamadı.",
      results: []
    };
  }

  const limitedCandidates = candidates.slice(0, env.maxCandidates);
  const results = await mapWithConcurrency(limitedCandidates, env.aiConcurrency, async (candidate) => {
    try {
      const aiResult = await analyzeCandidateWithLlm(candidate);
      return {
        line: candidate.line,
        keyword: candidate.keyword,
        category: candidate.risk_category,
        hierarchy: candidate.hierarchy,
        report: toMarkdownReport(aiResult.structured),
        report_structured: aiResult.structured,
        ai_status: "ok",
        ai_error: null
      };
    } catch (error) {
      const detailedMessage =
        error?.cause?.message ? String(error.cause.message) : error?.message || "Bilinmeyen AI hatası";
      return {
        line: candidate.line,
        keyword: candidate.keyword,
        category: candidate.risk_category,
        hierarchy: candidate.hierarchy,
        report: "AI analizi alınamadı. Lütfen daha sonra tekrar deneyin.",
        report_structured: null,
        ai_status: "error",
        ai_error: {
          code: error?.code ? String(error.code) : "AI_UNKNOWN_ERROR",
          message: detailedMessage
        }
      };
    }
  });

  const aiFailedCount = results.filter((item) => item.ai_status === "error").length;
  if (aiFailedCount === results.length) {
    const err = new Error("Yapay zeka servisinden analiz raporu alınamadı.");
    err.statusCode = 502;
    err.ai_error = results.find((item) => item.ai_status === "error")?.ai_error || null;
    throw err;
  }

  let analysisId = null;
  if (isDbReady() && userId) {
    const saved = await Analysis.create({
      userId,
      source,
      projectName,
      inputSize: code.length,
      candidateCount: candidates.length,
      truncated: candidates.length > limitedCandidates.length,
      aiFailedCount,
      findings: results
    });
    analysisId = String(saved._id);
  }

  return {
    success: true,
    count: results.length,
    candidate_count: candidates.length,
    truncated: candidates.length > limitedCandidates.length,
    ai_failed_count: aiFailedCount,
    analysis_id: analysisId,
    results
  };
}

async function listAnalysesByUser(userId, limit = 20) {
  if (!isDbReady()) return [];
  return Analysis.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
}

module.exports = { runAnalysis, listAnalysesByUser };
