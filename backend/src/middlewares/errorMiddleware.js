function notFound(_req, res) {
  return res.status(404).json({ success: false, error: "Endpoint bulunamadı." });
}

function errorHandler(err, _req, res, _next) {
  console.error("[API_ERROR]", err);
  const status = Number(err?.statusCode) || 500;
  return res.status(status).json({
    success: false,
    error: err?.message || "Sunucu tarafında beklenmeyen bir hata oluştu."
  });
}

module.exports = { notFound, errorHandler };
