const {
  analyzeWithAI: analyzeWithGemini,
  isAiConfigured
} = require("../../../analyzer/geminiService");

async function analyzeCandidateWithLlm(candidate) {
  return analyzeWithGemini(candidate);
}

module.exports = { analyzeCandidateWithLlm, isAiConfigured };
