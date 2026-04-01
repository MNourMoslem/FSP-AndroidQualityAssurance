const express = require("express");
const { requireAuth } = require("../../middlewares/authMiddleware");
const { authLimiter } = require("../../middlewares/authRateLimitMiddleware");
const authController = require("./auth.controller");

const router = express.Router();

router.post("/register", authLimiter, authController.register);
router.post("/login", authLimiter, authController.login);
router.post("/refresh", authLimiter, authController.refresh);
router.post("/logout", authLimiter, authController.logout);
router.get("/me", requireAuth, authController.me);
router.get("/profile", requireAuth, authController.getProfile);
router.put("/profile", requireAuth, authController.updateProfile);

module.exports = router;
