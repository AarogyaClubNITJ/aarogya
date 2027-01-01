const crypto = require('crypto');

const KEY_LENGTH = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, KEY_LENGTH, SCRYPT_PARAMS);
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
};

const verifyPassword = (password, storedHash) => {
  const [algorithm, salt, storedKey] = String(storedHash || '').split('$');
  if (algorithm !== 'scrypt' || !salt || !storedKey) return false;

  const derivedKey = crypto.scryptSync(password, salt, KEY_LENGTH, SCRYPT_PARAMS);
  const expectedKey = Buffer.from(storedKey, 'hex');
  return expectedKey.length === derivedKey.length && crypto.timingSafeEqual(expectedKey, derivedKey);
};

module.exports = { hashPassword, verifyPassword };
