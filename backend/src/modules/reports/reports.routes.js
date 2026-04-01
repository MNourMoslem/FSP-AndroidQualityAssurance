const express = require("express");
const { requireAuth } = require("../../middlewares/authMiddleware");
const reportsController = require("./reports.controller");

const router = express.Router();

router.post("/reports/export-log", requireAuth, reportsController.logExport);

module.exports = router;
