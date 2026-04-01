const fs = require("fs");
const path = require("path");
const KotlinAstAnalyzer = require("../analyzer/astParser");
const { analyzeWithAI } = require("../analyzer/geminiService");

const PROJECT_PATH = "C:/Users/gunay/AndroidStudioProjects/geminiapikey";
const OUT_PATH = path.join(__dirname, "geminiapikey-three-stage-output.json");
const SKIP_DIRS = new Set(["build", ".gradle", ".idea", ".git", "node_modules"]);

function collectKotlinFiles(rootDir) {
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
  const files = collectKotlinFiles(PROJECT_PATH);
  const candidates = [];

  for (const file of files) {
    const code = fs.readFileSync(file, "utf8");
    for (const c of analyzer.analyze(code)) {
      candidates.push({ ...c, source_file: file });
    }
  }

  const astOutput = {
    project: PROJECT_PATH,
    file_count: files.length,
    candidate_count: candidates.length,
    candidates
  };

  const llmPayloads = candidates.map((c) => ({
    candidate_id: c.id,
    payload: buildPayload(c)
  }));

  const llmResponses = [];
  for (const c of candidates) {
    try {
      const ai = await analyzeWithAI(c);
      llmResponses.push({
        candidate_id: c.id,
        status: "ok",
        structured: ai.structured
      });
    } catch (error) {
      llmResponses.push({
        candidate_id: c.id,
        status: "error",
        error: error && error.message ? error.message : String(error)
      });
    }
  }

  const output = {
    ast_analysis_output: astOutput,
    llm_input_payloads: llmPayloads,
    llm_output_responses: llmResponses
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2), "utf8");
  console.log(OUT_PATH);
}

main();
