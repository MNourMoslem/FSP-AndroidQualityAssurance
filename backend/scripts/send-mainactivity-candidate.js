const fs = require("fs");
const KotlinAstAnalyzer = require("../analyzer/astParser");
const { analyzeWithAI } = require("../analyzer/geminiService");

async function main() {
  const filePath =
    "C:/Users/gunay/AndroidStudioProjects/geminiapikey/app/src/main/java/com/tayyipgunay/geminiapikey/MainActivity.kt";

  if (!fs.existsSync(filePath)) {
    console.error("FILE_NOT_FOUND");
    process.exit(1);
  }

  const code = fs.readFileSync(filePath, "utf8");
  const analyzer = new KotlinAstAnalyzer();
  const candidates = analyzer.analyze(code);
  const target = candidates.find((c) => c.keyword === "Döngü_Kullanımı") || candidates[0];

  if (!target) {
    console.log(
      JSON.stringify(
        {
          success: false,
          message: "Aday bulunamadı."
        },
        null,
        2
      )
    );
    return;
  }

  const payload = {
    app_context: "Android Resource Guardian AI",
    output_target: "risk_detail_screen",
    hierarchy: target.hierarchy,
    risk_category: target.risk_category,
    keyword: target.keyword,
    line: target.line,
    logical_block: target.code,
    source_file: filePath
  };

  try {
    const ai = await analyzeWithAI(target);
    console.log(
      JSON.stringify(
        {
          success: true,
          payload,
          structured: ai.structured,
          raw_text: ai.rawText
        },
        null,
        2
      )
    );
  } catch (error) {
    console.log(
      JSON.stringify(
        {
          success: false,
          payload,
          error: error && error.message ? error.message : String(error)
        },
        null,
        2
      )
    );
  }
}

main();
