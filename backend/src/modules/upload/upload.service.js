const multer = require("multer");
const path = require("path");
const fs = require("fs");
const unzipper = require("unzipper");

const UPLOADS_DIR = path.resolve(__dirname, "../../../../uploads");
const MAX_TOTAL_BYTES = 500 * 1024 * 1024; // 500 MB total cap across all users
const MAX_FILE_BYTES = 150 * 1024 * 1024;  // 150 MB per upload

// ─── Disk utilities ──────────────────────────────────────────────────────────

function getDirSize(dirPath) {
  if (!fs.existsSync(dirPath)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    try {
      total += entry.isDirectory() ? getDirSize(full) : fs.statSync(full).size;
    } catch (_) { /* skip unreadable entries */ }
  }
  return total;
}

function walkFiles(dirPath) {
  let results = [];
  if (!fs.existsSync(dirPath)) return results;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function isFull() {
  return getDirSize(UPLOADS_DIR) >= MAX_TOTAL_BYTES;
}

function cleanUserUploads(userId) {
  const userDir = path.join(UPLOADS_DIR, String(userId));
  if (fs.existsSync(userDir)) {
    fs.rmSync(userDir, { recursive: true, force: true });
  }
}

// ─── Multer config ───────────────────────────────────────────────────────────

const storage = multer.diskStorage({
  destination(req, _file, cb) {
    const userId = req.auth?.sub || "anonymous";
    const dir = path.join(UPLOADS_DIR, String(userId), "incoming");
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}_${base}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const ok =
    file.mimetype === "application/zip" ||
    file.mimetype === "application/x-zip-compressed" ||
    file.originalname.toLowerCase().endsWith(".zip");

  if (ok) {
    cb(null, true);
  } else {
    cb(Object.assign(new Error("Only .zip files are accepted."), { statusCode: 415 }));
  }
}

const uploadMiddleware = multer({
  storage,
  limits: { fileSize: MAX_FILE_BYTES },
  fileFilter,
}).single("zipFile");

// ─── ZIP extraction ───────────────────────────────────────────────────────────

async function extractZip(zipPath, userId) {
  const baseName = path.basename(zipPath, path.extname(zipPath));
  const extractDir = path.join(UPLOADS_DIR, String(userId), baseName);
  fs.mkdirSync(extractDir, { recursive: true });

  const normalizedBase = path.resolve(extractDir) + path.sep;

  const directory = await unzipper.Open.file(zipPath);

  for (const entry of directory.files) {
    const fullPath = path.resolve(extractDir, entry.path);

    // Zip-slip protection
    if (!fullPath.startsWith(normalizedBase)) continue;

    if (entry.type === "Directory") {
      fs.mkdirSync(fullPath, { recursive: true });
    } else {
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      await new Promise((resolve, reject) => {
        entry.stream()
          .pipe(fs.createWriteStream(fullPath))
          .on("finish", resolve)
          .on("error", reject);
      });
    }
  }

  // Remove the zip after successful extraction
  try { fs.unlinkSync(zipPath); } catch (_) { /* best-effort */ }

  const allFiles = walkFiles(extractDir).map((f) =>
    path.relative(extractDir, f).replace(/\\/g, "/")
  );
  const kotlinFiles = allFiles.filter((f) => f.toLowerCase().endsWith(".kt"));

  return { extractId: baseName, allFiles, kotlinFiles };
}

module.exports = { uploadMiddleware, extractZip, isFull, cleanUserUploads, UPLOADS_DIR };
