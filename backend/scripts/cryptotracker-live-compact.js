const fs = require("fs");
const path = require("path");
const KotlinAstAnalyzer = require("../analyzer/astParser");
const { analyzeWithAI } = require("../analyzer/geminiService");

const PROJECT_PATH = "C:/Users/gunay/AndroidStudioProjects/CryptoTracker";
const OUT_PATH = path.join(__dirname, "cryptotracker-live-compact-output.json");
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

function clean(str, max = 220) {
  const s = String(str || "").replace(/\s+/g, " ").trim();
  return s.length > max ? `${s.slice(0, max - 3)}...` : s;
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
    byCategory[c.risk_category] = (byCategory[c.risk_category] || 0) + 1;
  }

  const ast_analysis = {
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
      source_file: c.source_file
    }))
  };

  const llm_results = [];
  for (const c of candidates) {
    try {
      const ai = await analyzeWithAI(c);
      llm_results.push({
        candidate_id: c.id,
        status: "ok",
        keyword: c.keyword,
        risk_category: c.risk_category,
        line: c.line,
        source_file: c.source_file,
        detection: ai.structured?.detection ?? null,
        severity: ai.structured?.severity ?? null,
        confidence: ai.structured?.confidence ?? null,
        problem: clean(ai.structured?.problem),
        impact: clean(ai.structured?.impact),
        solution: clean(ai.structured?.solution)
      });
    } catch (error) {
      llm_results.push({
        candidate_id: c.id,
        status: "error",
        keyword: c.keyword,
        risk_category: c.risk_category,
        line: c.line,
        source_file: c.source_file,
        error: error && error.message ? error.message : String(error)
      });
    }
  }

  const llm_analysis = {
    project: PROJECT_PATH,
    llm_attempt_count: llm_results.length,
    llm_success_count: llm_results.filter((x) => x.status === "ok").length,
    llm_error_count: llm_results.filter((x) => x.status === "error").length,
    llm_results
  };

  const output = { ast_analysis, llm_analysis };
  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2), "utf8");
  console.log(OUT_PATH);
}

main();
