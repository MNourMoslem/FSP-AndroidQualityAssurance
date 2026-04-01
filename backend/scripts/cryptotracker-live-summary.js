const fs = require("fs");
const path = require("path");
const KotlinAstAnalyzer = require("../analyzer/astParser");
const { analyzeWithAI } = require("../analyzer/geminiService");

const PROJECT_PATH = "C:/Users/gunay/AndroidStudioProjects/CryptoTracker";
const SKIP_DIRS = new Set(["build", ".gradle", ".idea", ".git", "node_modules"]);

function walkKotlinFiles(rootDir) {
  const files = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(fullPath);
      } else if (
        entry.isFile() &&
        (fullPath.endsWith(".kt") || fullPath.endsWith(".kts"))
      ) {
        files.push(fullPath);
      }
    }
  }
  walk(rootDir);
  return files;
}

function shortCode(code) {
  const oneLine = String(code).replace(/\s+/g, " ").trim();
  return oneLine.length > 180 ? `${oneLine.slice(0, 177)}...` : oneLine;
}

function buildPayload(candidate) {
  return {
    app_context: "Android Resource Guardian AI",
    output_target: "risk_detail_screen",
    hierarchy: candidate.hierarchy,
    risk_category: candidate.risk_category,
    keyword: candidate.keyword,
    line: candidate.line,
    logical_block: candidate.code,
    source_file: candidate.source_file
  };
}

async function main() {
  const analyzer = new KotlinAstAnalyzer();
  const files = walkKotlinFiles(PROJECT_PATH);
  const candidates = [];

  for (const file of files) {
    const code = fs.readFileSync(file, "utf8");
    for (const c of analyzer.analyze(code)) {
      candidates.push({ ...c, source_file: file });
    }
  }

  const byCategory = {};
  for (const c of candidates) {
    const cat = String(c.risk_category || "UNKNOWN");
    byCategory[cat] = (byCategory[cat] || 0) + 1;
  }

  const astAnalysis = {
    project: PROJECT_PATH,
    file_count: files.length,
    candidate_count: candidates.length,
    by_category: byCategory,
    candidates: candidates.map((c) => ({
      id: c.id,
      keyword: c.keyword,
      risk_category: c.risk_category,
      line: c.line,
      hierarchy: c.hierarchy,
      source_file: c.source_file,
      logical_block_preview: shortCode(c.code)
    }))
  };

  const llmResults = [];
  for (const c of candidates) {
    const payload = buildPayload(c);
    try {
      const ai = await analyzeWithAI(c);
      llmResults.push({
        candidate_id: c.id,
        status: "ok",
        payload: {
          keyword: payload.keyword,
          risk_category: payload.risk_category,
          line: payload.line,
          hierarchy: payload.hierarchy,
          source_file: payload.source_file
        },
        structured: ai.structured
      });
    } catch (error) {
      llmResults.push({
        candidate_id: c.id,
        status: "error",
        payload: {
          keyword: payload.keyword,
          risk_category: payload.risk_category,
          line: payload.line,
          hierarchy: payload.hierarchy,
          source_file: payload.source_file
        },
        error: error && error.message ? error.message : String(error)
      });
    }
  }

  const llmSummary = {
    project: PROJECT_PATH,
    llm_attempt_count: llmResults.length,
    llm_success_count: llmResults.filter((x) => x.status === "ok").length,
    llm_error_count: llmResults.filter((x) => x.status === "error").length,
    llm_results: llmResults
  };

  console.log(
    JSON.stringify(
      {
        ast_analysis: astAnalysis,
        llm_analysis: llmSummary
      },
      null,
      2
    )
  );
}

main();
