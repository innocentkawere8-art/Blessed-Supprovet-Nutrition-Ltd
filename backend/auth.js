'use strict';

const crypto = require('node:crypto');
const { promisify } = require('node:util');

const scrypt = promisify(crypto.scrypt);
const SCRYPT_OPTIONS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const PASSWORD_BYTES = 64;

function safeEqual(left, right) {
  const a = Buffer.isBuffer(left) ? left : Buffer.from(String(left || ''));
  const b = Buffer.isBuffer(right) ? right : Buffer.from(String(right || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = await scrypt(password, salt, PASSWORD_BYTES, SCRYPT_OPTIONS);
  return { salt: salt.toString('hex'), hash: derived.toString('hex') };
}

async function verifyPassword(password, saltHex, hashHex) {
  if (typeof saltHex !== 'string' || typeof hashHex !== 'string' || !/^[a-f0-9]{32}$/i.test(saltHex) || !/^[a-f0-9]{128}$/i.test(hashHex)) {
    return false;
  }
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), PASSWORD_BYTES, SCRYPT_OPTIONS);
  return safeEqual(actual, Buffer.from(hashHex, 'hex'));
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = { hashPassword, verifyPassword, hashToken, safeEqual };
