const { extractZip } = require("./upload.service");

async function uploadZip(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file received. Send a .zip file as the "zipFile" field.',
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
