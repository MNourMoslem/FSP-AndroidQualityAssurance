const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
const model = genAI
  ? genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: `Sen bir Senior Android Architect ve Yazılım Kalite Uzmanısın. Sana verilen Kotlin kod bloğunu ve o kodun AST Hiyerarşisini incele.
Lütfen sadece şu formatta Markdown olarak yanıt ver:

**📍 Tespit:** [Risk Kategorisi ve Hatanın Kısa Adı]
**⚠️ Sorun:** [Kodda ne yanlış?]
**🛠️ Neden ve Etki:** [Uygulamanın performansına, belleğine veya güvenliğine zararı ne?]
**✅ Çözüm:** [Nasıl düzeltilir? Varsa kısa bir kod örneği]
**⭐ Kritiklik:** [Düşük / Orta / Yüksek / Ölümcül]

ÖNEMLİ: Eğer verilen blokta kaynak doğru yönetilmişse (örn: stream kapatılmışsa, döngü güvenliyse) uydurma hata üretme, doğrudan "Risk Bulunmadı: Kod temiz." yaz.`
    })
  : null;

function isAiConfigured() {
  return Boolean(model);
}

function normalizeSeverity(value) {
  const lower = String(value || "").toLowerCase();
  if (lower.includes("ölümcül") || lower.includes("olumcul")) return "Ölümcül";
  if (lower.includes("yüksek") || lower.includes("yuksek")) return "Yüksek";
  if (lower.includes("orta")) return "Orta";
  if (lower.includes("düşük") || lower.includes("dusuk")) return "Düşük";
  return "Bilinmiyor";
}

function stripCodeFences(text) {
  const trimmed = String(text || "").trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

function parseStructuredResponse(rawText) {
  const clean = stripCodeFences(rawText);
  const parsed = JSON.parse(clean);

  return {
    detection: parsed.detection || "Belirsiz Tespit",
    problem: parsed.problem || "Model bu alanı doldurmadı.",
    impact: parsed.impact || "Etki bilgisi bulunamadı.",
    solution: parsed.solution || "Çözüm bilgisi bulunamadı.",
    severity: normalizeSeverity(parsed.severity),
    suspicious_code: parsed.suspicious_code || "",
    recommended_code: parsed.recommended_code || "",
    confidence:
      typeof parsed.confidence === "number" ? Math.max(0, Math.min(100, parsed.confidence)) : 70
  };
}

function fallbackStructuredFromCandidate(candidate, rawText) {
  return {
    detection: `${candidate.risk_category} / ${candidate.keyword}`,
    problem: "Model yanıtı parse edilemedi.",
    impact: "LLM yanıt formatı beklendiği gibi değil.",
    solution: "Prompt/JSON şemasını kontrol edip tekrar deneyin.",
    severity: "Bilinmiyor",
    suspicious_code: candidate.code,
    recommended_code: "",
    confidence: 30,
    raw_response: rawText
  };
}

function buildCandidatePayload(candidate) {
  return {
    app_context: "Android Resource Guardian AI",
    output_target: "risk_detail_screen",
    hierarchy: candidate.hierarchy,
    risk_category: candidate.risk_category,
    keyword: candidate.keyword,
    line: candidate.line,
    logical_block: candidate.code
  };
}

function buildPromptFromPayload(payload) {
  return `
Android/Kotlin statik analiz uzmanı olarak aşağıdaki JSON girdisini incele.
SADECE GEÇERLİ JSON döndür. Markdown, açıklama, code fence kullanma.

Beklenen çıktı şeması:
{
  "detection": "kısa tespit başlığı",
  "problem": "kodda ne yanlış",
  "impact": "performans/bellek/güvenlik etkisi",
  "solution": "nasıl düzeltilir",
  "severity": "Düşük|Orta|Yüksek|Ölümcül",
  "suspicious_code": "riskli kod parçası",
  "recommended_code": "önerilen kod parçası",
  "confidence": 0-100
}

Kurallar:
- Şüpheli kod veya önerilen kod yoksa boş string döndür.
- Halüsinasyon yapma; yalnızca verilen bloktan çıkarım yap.
- Kod temizse severity="Düşük", problem alanında "Risk Bulunmadı: Kod temiz." yaz.

Girdi JSON:
${JSON.stringify(payload, null, 2)}
`;
}

async function analyzeWithAI(candidate) {
  if (!model) {
    const err = new Error("GEMINI_API_KEY eksik.");
    err.code = "AI_NOT_CONFIGURED";
    throw err;
  }

  const payload = buildCandidatePayload(candidate);
  const prompt = buildPromptFromPayload(payload);

  try {
    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    let structured;
    try {
      structured = parseStructuredResponse(rawText);
    } catch (_parseErr) {
      structured = fallbackStructuredFromCandidate(candidate, rawText);
    }
    return { structured, rawText, payload };
  } catch (error) {
    const err = new Error("Yapay zeka servisine ulaşılamadı veya API sınırı aşıldı.");
    err.code = "AI_REQUEST_FAILED";
    err.cause = error;
    throw err;
  }
}

module.exports = { analyzeWithAI, isAiConfigured };
