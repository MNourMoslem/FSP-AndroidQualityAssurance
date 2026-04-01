const { isDbReady } = require("../../config/db");
const User = require("../users/user.model");
const authService = require("./auth.service");

function validateAuthBody(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  return { name, email, password };
}

function buildRequestContext(req) {
  return {
    userAgent: String(req.headers["user-agent"] || ""),
    ipAddress: String(req.ip || req.socket?.remoteAddress || "")
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongEnoughPassword(password) {
  // Minimum: 8 chars, at least one letter and one number.
  return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password);
}

async function register(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }
    const { name, email, password } = validateAuthBody(req.body);
    if (!name || name.length < 2 || name.length > 120) {
      return res.status(400).json({
        success: false,
        error: "Ad alanı 2-120 karakter aralığında olmalı."
      });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        error: "Geçerli bir e-posta adresi gönderin."
      });
    }
    if (!isStrongEnoughPassword(password)) {
      return res.status(400).json({
        success: false,
        error: "Şifre en az 8 karakter olmalı ve harf+rakam içermeli."
      });
    }
    const result = await authService.register({
      name,
      email,
      password,
      context: buildRequestContext(req)
    });
    return res.status(201).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }
    const { email, password } = validateAuthBody(req.body);
    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ success: false, error: "email ve password zorunlu." });
    }
    const result = await authService.login({
      email,
      password,
      context: buildRequestContext(req)
    });
    return res.json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
}

async function refresh(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }
    const refreshToken = typeof req.body?.refreshToken === "string" ? req.body.refreshToken : "";
    if (!refreshToken) {
      return res.status(400).json({ success: false, error: "refreshToken zorunlu." });
    }
    const result = await authService.refreshSession({
      refreshToken,
      context: buildRequestContext(req)
    });
    return res.json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
}

async function logout(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }
    const refreshToken = typeof req.body?.refreshToken === "string" ? req.body.refreshToken : "";
    if (!refreshToken) {
      return res.status(400).json({ success: false, error: "refreshToken zorunlu." });
    }
    await authService.logout({ refreshToken });
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
}

async function me(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }
    const user = await User.findById(req.auth?.sub).lean();
    if (!user) {
      return res.status(404).json({ success: false, error: "Kullanıcı bulunamadı." });
    }
    return res.json({
      success: true,
      user: { id: String(user._id), name: user.name, email: user.email }
    });
  } catch (error) {
    return next(error);
  }
}

async function getProfile(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }
    const user = await User.findById(req.auth?.sub).lean();
    if (!user) {
      return res.status(404).json({ success: false, error: "Kullanıcı bulunamadı." });
    }
    return res.json({
      success: true,
      user: { id: String(user._id), name: user.name, email: user.email }
    });
  } catch (error) {
    return next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    if (!isDbReady()) {
      return res.status(503).json({ success: false, error: "Veritabanı bağlantısı hazır değil." });
    }
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    if (!name || name.length < 2 || name.length > 120) {
      return res.status(400).json({
        success: false,
        error: "Ad alanı 2-120 karakter aralığında olmalı."
      });
    }
    const user = await User.findByIdAndUpdate(
      req.auth?.sub,
      { name },
      { new: true, runValidators: true }
    ).lean();
    if (!user) {
      return res.status(404).json({ success: false, error: "Kullanıcı bulunamadı." });
    }
    return res.json({
      success: true,
      user: { id: String(user._id), name: user.name, email: user.email }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login, me, refresh, logout, getProfile, updateProfile };
