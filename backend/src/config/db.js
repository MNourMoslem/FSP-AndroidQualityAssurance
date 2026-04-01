const mongoose = require("mongoose");
const env = require("./env");

let ready = false;

async function connectDb() {
  if (!env.mongodbUri) {
    console.warn("[DB] MONGODB_URI tanımlı değil. DB gerektiren özellikler devre dışı.");
    ready = false;
    return false;
  }

  await mongoose.connect(env.mongodbUri, {
    autoIndex: env.nodeEnv !== "production"
  });
  ready = true;
  console.log("[DB] MongoDB bağlantısı başarılı.");
  return true;
}

function isDbReady() {
  return ready && mongoose.connection.readyState === 1;
}

module.exports = { connectDb, isDbReady };
