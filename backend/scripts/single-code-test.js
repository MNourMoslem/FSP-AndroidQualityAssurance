const KotlinAstAnalyzer = require("../analyzer/astParser");
const { analyzeWithAI } = require("../analyzer/geminiService");

async function main() {
  const code = `class MiniSample {
  fun run() {
    while (true) { break }
  }
}`;

  const analyzer = new KotlinAstAnalyzer();
  const candidates = analyzer.analyze(code);
  console.log("CANDIDATES:", candidates.length);

  if (!candidates.length) {
    console.log("NO_CANDIDATE");
    return;
  }

  const first = candidates[0];
  console.log("FIRST_CANDIDATE:");
  console.log(JSON.stringify(first, null, 2));

  try {
    const ai = await analyzeWithAI(first);
    console.log("AI_OK");
    console.log(JSON.stringify(ai.structured, null, 2));
  } catch (error) {
    console.log("AI_ERR");
    console.log(error && error.message ? error.message : String(error));
  }
}

main();
