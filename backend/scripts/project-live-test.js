const fs = require("fs");
const path = require("path");
const KotlinAstAnalyzer = require("../analyzer/astParser");
const { analyzeWithAI } = require("../analyzer/geminiService");

function collectKotlinFiles(rootDir) {
  const skip = new Set(["build", ".gradle", ".idea", ".git", "node_modules"]);
  const files = [];

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!skip.has(entry.name)) walk(fullPath);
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

function buildPayloadPreview(candidate, sourceFile) {
  return {
    app_context: "Android Resource Guardian AI",
    output_target: "risk_detail_screen",
    hierarchy: candidate.hierarchy,
    risk_category: candidate.risk_category,
    keyword: candidate.keyword,
    line: candidate.line,
    logical_block: candidate.code,
    source_file: sourceFile
  };
}

async function main() {
  const projectPath = process.argv[2];
  const llmTryCount = Number(process.argv[3] || 3);

  if (!projectPath) {
    console.error("Usage: node scripts/project-live-test.js <projectPath> [llmTryCount]");
    process.exit(1);
  }
  if (!fs.existsSync(projectPath)) {
    console.error(`Project path not found: ${projectPath}`);
    process.exit(2);
  }

  const analyzer = new KotlinAstAnalyzer();
  const files = collectKotlinFiles(projectPath);
  const candidates = [];

  for (const file of files) {
    const code = fs.readFileSync(file, "utf8");
    for (const candidate of analyzer.analyze(code)) {
      candidates.push({ ...candidate, source_file: file });
    }
  }

  const byCategory = {};
  for (const candidate of candidates) {
    const key = String(candidate.risk_category || "UNKNOWN");
    byCategory[key] = (byCategory[key] || 0) + 1;
  }

  const llmResults = [];
  for (const candidate of candidates.slice(0, Math.max(0, llmTryCount))) {
    try {
      const ai = await analyzeWithAI(candidate);
      llmResults.push({
        candidate_id: candidate.id,
        source_file: candidate.source_file,
        payload: buildPayloadPreview(candidate, candidate.source_file),
        status: "ok",
        structured: ai.structured
      });
    } catch (error) {
      llmResults.push({
        candidate_id: candidate.id,
        source_file: candidate.source_file,
        payload: buildPayloadPreview(candidate, candidate.source_file),
        status: "error",
        error: error && error.message ? error.message : String(error)
      });
    }
  }

  const output = {
    project: projectPath,
    file_count: files.length,
    candidate_count: candidates.length,
    by_category: byCategory,
    top_candidates: candidates.slice(0, 10),
    llm_attempt_count: llmResults.length,
    llm_results: llmResults
  };

  console.log(JSON.stringify(output, null, 2));
}

main();
