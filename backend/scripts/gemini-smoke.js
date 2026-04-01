const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

async function main() {
  const key = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  if (!key) {
    console.log("NO_KEY");
    process.exit(1);
  }

  const genAI = new GoogleGenerativeAI(key);
  const model = genAI.getGenerativeModel({ model: modelName });

  try {
    const result = await model.generateContent(
      "Return strict JSON only: {\"ok\":true,\"service\":\"gemini\"}"
    );
    console.log("OK");
    console.log(`MODEL: ${modelName}`);
    console.log(result.response.text());
  } catch (error) {
    console.log("ERR");
    console.log(error && error.message ? error.message : String(error));
    process.exit(2);
  }
}

main();
