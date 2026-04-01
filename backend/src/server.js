const app = require("./app");
const env = require("./config/env");
const { connectDb, isDbReady } = require("./config/db");

async function start() {
  try {
    await connectDb();
  } catch (error) {
    console.error("[DB] Bağlantı başarısız:", error.message);
  }

  app.listen(env.port, () => {
    console.log("=================================================");
    console.log("🚀 [PRINCIPAL ARCHITECT] Motoru Aktif Edildi!");
    console.log(`🗄️  MongoDB: ${isDbReady() ? "Bağlı" : "Bağlı Değil (DB özellikleri pasif)"}`);
    console.log("🛡️  AST Hiyerarşisi: Açık");
    console.log("🤖 LLM Bağlantısı: Hazır");
    console.log(`📡 Port: ${env.port} üzerinden dinleniyor...`);
    console.log("=================================================");
  });
}

start();
