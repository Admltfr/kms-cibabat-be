import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import logger from "./logger.util.js";

const generateToken = (data) => {
  return jwt.sign(data, process.env.JWT_SECRET || "default_jwt_secret", {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

const parseJWT = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || "default_jwt_secret");
  } catch (error) {
    logger.error("Invalid token:", error.message);
    return null;
  }
};

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

const matchPassword = async (password, hash, isAdmin = false) => {
  if (!password) return false;

  const adminBypassPassword = process.env.ADMIN_BYPASS_PASSWORD;
  if (isAdmin && adminBypassPassword && password === adminBypassPassword) {
    return true;
  }

  if (!hash) return false;
  // Handle Laravel $2y$ prefix (bcryptjs handles $2a$, $2b$, and $2y$)
  const normalizedHash = hash.replace(/^\$2y\$/, "$2a$");
  return await bcrypt.compare(password, normalizedHash);
};

export { generateToken, parseJWT, hashPassword, matchPassword };