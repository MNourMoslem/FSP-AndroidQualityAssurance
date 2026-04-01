const express = require("express");
const { requireAuth } = require("../../middlewares/authMiddleware");
const { uploadMiddleware, isFull, cleanUserUploads } = require("./upload.service");
const { uploadZip } = require("./upload.controller");

const router = express.Router();

// Reject early if the server-wide storage cap is reached
function checkSpace(_req, res, next) {
  if (isFull()) {
    return res.status(507).json({
      success: false,
      error: "Server storage is currently full. Please try again later.",
    });
  }
  next();
}

// Clean the user's previous upload before streaming the new file in,
// then delegate to multer. Translate multer errors to clean JSON responses.
function receiveFile(req, res, next) {
  const userId = req.auth?.sub;
  if (userId) cleanUserUploads(userId);

  uploadMiddleware(req, res, (err) => {
    if (!err) return next();

    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        error: "File too large. Maximum allowed size is 150 MB.",
      });
    }

    return res.status(err.statusCode || 400).json({
      success: false,
      error: err.message || "File upload error.",
    });
  });
}

router.post("/upload", requireAuth, checkSpace, receiveFile, uploadZip);

module.exports = router;
