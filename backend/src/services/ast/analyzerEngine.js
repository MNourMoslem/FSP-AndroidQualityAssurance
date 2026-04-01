const KotlinAstAnalyzer = require("../../../analyzer/astParser");

const analyzer = new KotlinAstAnalyzer();

function analyzeKotlinCode(sourceCode) {
  return analyzer.analyze(sourceCode);
}

module.exports = { analyzeKotlinCode };
