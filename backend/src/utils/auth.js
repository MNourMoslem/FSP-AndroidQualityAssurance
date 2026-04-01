const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const env = require("../config/env");

async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

function signAccessToken(user) {
  if (!env.jwtSecret) {
    throw new Error("JWT_SECRET tanımlı değil.");
  }
  return jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      name: user.name
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function parseExpiryToDate(expiresIn) {
  if (typeof expiresIn === "number") {
    return new Date(Date.now() + expiresIn * 1000);
  }
  const raw = String(expiresIn).trim();
  const match = raw.match(/^(\d+)([smhd])$/i);
  if (!match) {
    return new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  }
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multiplier =
    unit === "s"
      ? 1000
      : unit === "m"
        ? 60 * 1000
        : unit === "h"
          ? 60 * 60 * 1000
          : 24 * 60 * 60 * 1000;
  return new Date(Date.now() + value * multiplier);
}

function signRefreshToken(user) {
  if (!env.jwtRefreshSecret) {
    throw new Error("JWT_REFRESH_SECRET tanımlı değil.");
  }
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    {
      sub: String(user._id),
      jti
    },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );
  return {
    token,
    jti,
    expiresAt: parseExpiryToDate(env.jwtRefreshExpiresIn)
  };
}

function verifyRefreshToken(token) {
  if (!env.jwtRefreshSecret) {
    throw new Error("JWT_REFRESH_SECRET tanımlı değil.");
  }
  return jwt.verify(token, env.jwtRefreshSecret);
}

module.exports = {
  hashPassword,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
};
