const User = require("../users/user.model");
const RefreshToken = require("./refreshToken.model");
const {
  comparePassword,
  hashPassword,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} = require("../../utils/auth");

async function issueTokenPair(user, context = {}) {
  const accessToken = signAccessToken(user);
  const refresh = signRefreshToken(user);
  await RefreshToken.create({
    userId: user._id,
    jti: refresh.jti,
    expiresAt: refresh.expiresAt,
    userAgent: context.userAgent || "",
    ipAddress: context.ipAddress || ""
  });
  return {
    accessToken,
    refreshToken: refresh.token
  };
}

async function register({ name, email, password, context }) {
  const existing = await User.findOne({ email: email.toLowerCase().trim() }).lean();
  if (existing) {
    const error = new Error("Bu e-posta zaten kayıtlı.");
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash
  });

  const tokens = await issueTokenPair(user, context);
  return {
    token: tokens.accessToken,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: { id: String(user._id), name: user.name, email: user.email }
  };
}

async function login({ email, password, context }) {
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+passwordHash");
  if (!user) {
    const error = new Error("E-posta veya şifre hatalı.");
    error.statusCode = 401;
    throw error;
  }

  const ok = await comparePassword(password, user.passwordHash);
  if (!ok) {
    const error = new Error("E-posta veya şifre hatalı.");
    error.statusCode = 401;
    throw error;
  }

  const tokens = await issueTokenPair(user, context);
  return {
    token: tokens.accessToken,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: { id: String(user._id), name: user.name, email: user.email }
  };
}

async function refreshSession({ refreshToken, context }) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_error) {
    const err = new Error("Geçersiz refresh token.");
    err.statusCode = 401;
    throw err;
  }

  const userId = String(payload.sub || "");
  const jti = String(payload.jti || "");
  if (!userId || !jti) {
    const err = new Error("Geçersiz refresh token payload.");
    err.statusCode = 401;
    throw err;
  }

  const currentToken = await RefreshToken.findOne({
    userId,
    jti,
    revokedAt: null,
    expiresAt: { $gt: new Date() }
  });
  if (!currentToken) {
    const err = new Error("Refresh token geçersiz veya süresi dolmuş.");
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findById(userId);
  if (!user) {
    const err = new Error("Kullanıcı bulunamadı.");
    err.statusCode = 404;
    throw err;
  }

  const nextTokens = await issueTokenPair(user, context);
  let nextPayload;
  try {
    nextPayload = verifyRefreshToken(nextTokens.refreshToken);
  } catch (_err) {
    nextPayload = null;
  }

  currentToken.revokedAt = new Date();
  currentToken.replacedByJti = nextPayload?.jti ? String(nextPayload.jti) : null;
  await currentToken.save();

  return {
    token: nextTokens.accessToken,
    accessToken: nextTokens.accessToken,
    refreshToken: nextTokens.refreshToken,
    user: { id: String(user._id), name: user.name, email: user.email }
  };
}

async function logout({ refreshToken }) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_error) {
    return { success: true };
  }

  const jti = String(payload.jti || "");
  if (!jti) return { success: true };

  await RefreshToken.updateOne(
    { jti, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
  return { success: true };
}

module.exports = { register, login, refreshSession, logout };
