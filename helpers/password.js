const crypto = require("crypto");

const HASH_PREFIX = "scrypt$";

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${HASH_PREFIX}${salt}$${derived}`;
};

const verifyPassword = (password, stored) => {
  if (!stored || !password || !stored.startsWith(HASH_PREFIX)) return false;
  const [, salt, hash] = stored.split("$");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === derived.length && crypto.timingSafeEqual(expected, derived);
};

module.exports = { hashPassword, verifyPassword };
