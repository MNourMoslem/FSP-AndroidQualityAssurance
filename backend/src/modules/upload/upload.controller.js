const fs = require("fs");
const { extractZip } = require("./upload.service");

// ZIP files start with PK magic bytes (0x50 0x4B)
function isValidZip(filePath) {
  try {
    const fd = fs.openSync(filePath, "r");
    const buf = Buffer.alloc(4);
    fs.readSync(fd, buf, 0, 4, 0);
    fs.closeSync(fd);
    return buf[0] === 0x50 && buf[1] === 0x4B;
  } catch (_) {
    return false;
  }
}

async function uploadZip(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file received. Send a .zip file as the "zipFile" field.',
      });
    }

    if (!isValidZip(req.file.path)) {
      try { fs.unlinkSync(req.file.path); } catch (_) { /* ignore */ }
      return res.status(400).json({
        success: false,
        error: "Uploaded file is not a valid ZIP archive.",
      });
    }

    const userId = req.auth.sub;
    const { extractId, allFiles, kotlinFiles } = await extractZip(req.file.path, userId);

    return res.status(200).json({
      success: true,
      uploadId: extractId,
      projectName: req.file.originalname,
      totalFiles: allFiles.length,
      kotlinFiles,
      kotlinCount: kotlinFiles.length,
    });
  } catch (err) {
    // Best-effort cleanup of the raw zip if extraction blew up
    try {
      if (req.file?.path) {
        require("fs").unlinkSync(req.file.path);
      }
    } catch (_) { /* ignore */ }

    return next(err);
  }
}

module.exports = { uploadZip };
