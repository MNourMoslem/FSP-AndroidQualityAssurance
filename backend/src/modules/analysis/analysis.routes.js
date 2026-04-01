const express = require("express");
const { requireAuth } = require("../../middlewares/authMiddleware");
const analysisController = require("./analysis.controller");

const router = express.Router();

router.post("/analyze", requireAuth, analysisController.analyze);
router.get("/analyses/me", requireAuth, analysisController.listMyAnalyses);

module.exports = router;
