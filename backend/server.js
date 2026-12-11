'use strict';

require('dotenv').config();

const crypto = require('node:crypto');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('node:path');
const { openDatabase, ROOT } = require('./database');
const { verifyPassword, hashPassword, hashToken, safeEqual } = require('./auth');
const { smtpSend } = require('./mailer');

const app = express();
app.disable('x-powered-by');

const PORT = Number(process.env.PORT || 3000);
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const COOKIE_NAME = IS_PRODUCTION ? '__Host-bsl_admin' : 'bsl_admin_session';
const { db, databasePath } = openDatabase();

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error('PORT must be a valid TCP port number.');
}

app.use(helmet());
app.use(express.json({ limit: '15kb', type: 'application/json' }));
app.use(express.urlencoded({ extended: false, limit: '15kb' }));

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function getCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === name) return part.slice(separator + 1).trim();
  }
  return '';
}

function setSessionCookie(res, token) {
  const parts = [
    `${COOKIE_NAME}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.floor(SESSION_DURATION_MS / 1000)}`
  ];
  if (IS_PRODUCTION) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(res) {
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Strict', 'Max-Age=0'];
  if (IS_PRODUCTION) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function sameOriginOnly(req, res, next) {
  const origin = req.get('origin');
  if (!origin) {
    return res.status(403).json({ error: 'A same-origin browser request is required to sign in.' });
  }
  try {
    const parsed = new URL(origin);
    if (parsed.host !== req.get('host')) {
      return res.status(403).json({ error: 'This request was not accepted.' });
    }
  } catch {
    return res.status(403).json({ error: 'This request was not accepted.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  const token = getCookie(req, COOKIE_NAME);
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }

  const tokenHash = hashToken(token);
  const session = db.prepare(`
    SELECT s.token_hash, s.csrf_token, s.user_id, s.expires_at, u.email
    FROM admin_sessions s
    JOIN admin_users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(tokenHash);

  if (!session || session.expires_at <= Date.now()) {
    if (session) db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
    clearSessionCookie(res);
    return res.status(401).json({ error: 'Your admin session has expired. Please sign in again.' });
  }

  req.admin = session;
  next();
}

function requireCsrf(req, res, next) {
  const supplied = req.get('x-csrf-token') || '';
  if (!supplied || !safeEqual(supplied, req.admin.csrf_token)) {
    return res.status(403).json({ error: 'Security check failed. Refresh the page and try again.' });
  }
  next();
}

const insertAudit = db.prepare(`
  INSERT INTO admin_audit_logs (admin_id, action, entity_type, entity_id)
  VALUES (?, ?, ?, ?)
`);

app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ status: 'ok', service: 'Blessed Supprovet website' });
});

// Public customer enquiries: validated on the server and stored outside the public web folder.
const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many enquiries have been sent from this connection. Please wait and try again.' }
});

const insertEnquiry = db.prepare(`
  INSERT INTO enquiries (name, email, phone, subject, message)
  VALUES (?, ?, ?, ?, ?)
`);

app.post('/api/enquiries', enquiryLimiter, async (req, res, next) => {
  try {
    const body = req.body || {};
    if (cleanText(body.website, 120)) {
      return res.status(201).json({ message: 'Thank you. Your enquiry has been received.' });
    }

    const name = cleanText(body.name, 100);
    const email = cleanText(body.email, 160).toLowerCase();
    const phone = cleanText(body.phone, 30);
    const subject = cleanText(body.subject, 80);
    const message = cleanText(body.message, 3000);
    const allowedSubjects = new Set([
      'Product information',
      'Quote request',
      'Product availability',
      'Business partnership',
      'Other enquiry'
    ]);

    if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
    if (!allowedSubjects.has(subject)) return res.status(400).json({ error: 'Please choose a valid enquiry type.' });
    if (message.length < 10) return res.status(400).json({ error: 'Please provide a little more detail in your message.' });

    const result = insertEnquiry.run(name, email, phone, subject, message);
    const reference = Number(result.lastInsertRowid);
    try {
      await smtpSend({
        to: 'blessedsupprovetnutritionltd@gmail.com',
        replyTo: email,
        subject: `Website enquiry: ${subject}`,
        text: [
          'A new enquiry has been submitted through the Blessed Supprovet Nutrition Limited website.',
          '',
          `Reference: ${reference}`,
          `Name: ${name}`,
          `Email: ${email}`,
          `Phone: ${phone || 'Not provided'}`,
          `Enquiry type: ${subject}`,
          '',
          'Message:',
          message,
          '',
          'Reply directly to this email to contact the enquirer.'
        ].join('\n')
      });
    } catch (mailError) {
      console.error('Enquiry email delivery failed:', mailError.message);
      return res.status(503).json({
        error: 'Your enquiry was saved, but the email notification could not be delivered. Please contact the company by WhatsApp or phone and quote reference ' + reference + '.',
        reference
      });
    }
    res.status(201).json({
      message: 'Thank you. Your enquiry has been sent to our team successfully.',
      reference
    });
  } catch (error) {
    next(error);
  }
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Wait 15 minutes before trying again.' }
});

app.use('/api/admin', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('Pragma', 'no-cache');
  next();
});

app.post('/api/admin/login', sameOriginOnly, loginLimiter, async (req, res, next) => {
  try {
    const email = cleanText(req.body && req.body.email, 160).toLowerCase();
    const password = req.body && typeof req.body.password === 'string' ? req.body.password.slice(0, 128) : '';
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 1) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }

    const user = db.prepare('SELECT id, email, password_salt, password_hash FROM admin_users WHERE email = ?').get(email);
    // Run the same password-hashing work for unknown email addresses to reduce account discovery by timing.
    const validPassword = user
      ? await verifyPassword(password, user.password_salt, user.password_hash)
      : await verifyPassword(password, '00000000000000000000000000000000', '0'.repeat(128));

    if (!user || !validPassword) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }

    const token = crypto.randomBytes(32).toString('base64url');
    const tokenHash = hashToken(token);
    const csrfToken = crypto.randomBytes(32).toString('base64url');
    const expiresAt = Date.now() + SESSION_DURATION_MS;

    db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(Date.now());
    db.prepare(`
      INSERT INTO admin_sessions (token_hash, csrf_token, user_id, expires_at)
      VALUES (?, ?, ?, ?)
    `).run(tokenHash, csrfToken, user.id, expiresAt);
    db.prepare('UPDATE admin_users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').run(user.id);
    insertAudit.run(user.id, 'login', 'admin_session', null);

    setSessionCookie(res, token);
    res.json({ message: 'Signed in successfully.' });
  } catch (error) {
    next(error);
  }
});

app.get('/api/admin/session', requireAdmin, (req, res) => {
  res.json({ email: req.admin.email, csrfToken: req.admin.csrf_token, expiresAt: req.admin.expires_at });
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const counts = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_count,
      SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_count,
      SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) AS resolved_count
    FROM enquiries
  `).get();
  res.json({
    total: counts.total || 0,
    new: counts.new_count || 0,
    inProgress: counts.in_progress_count || 0,
    resolved: counts.resolved_count || 0
  });
});

app.get('/api/admin/enquiries', requireAdmin, (req, res) => {
  const status = cleanText(req.query.status, 30) || 'all';
  const allowedStatuses = new Set(['all', 'new', 'in_progress', 'resolved']);
  if (!allowedStatuses.has(status)) return res.status(400).json({ error: 'Choose a valid enquiry filter.' });

  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(requestedLimit) ? Math.min(100, Math.max(1, requestedLimit)) : 50;
  const rows = status === 'all'
    ? db.prepare('SELECT id, name, email, phone, subject, message, status, created_at FROM enquiries ORDER BY id DESC LIMIT ?').all(limit)
    : db.prepare('SELECT id, name, email, phone, subject, message, status, created_at FROM enquiries WHERE status = ? ORDER BY id DESC LIMIT ?').all(status, limit);
  res.json({ enquiries: rows });
});

app.patch('/api/admin/enquiries/:id/status', requireAdmin, requireCsrf, (req, res) => {
  const id = Number(req.params.id);
  const status = cleanText(req.body && req.body.status, 30);
  const allowedStatuses = new Set(['new', 'in_progress', 'resolved']);
  if (!Number.isSafeInteger(id) || id < 1 || !allowedStatuses.has(status)) {
    return res.status(400).json({ error: 'The enquiry or status is not valid.' });
  }

  const result = db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, id);
  if (result.changes === 0) return res.status(404).json({ error: 'That enquiry could not be found.' });
  insertAudit.run(req.admin.user_id, 'update_status', 'enquiry', id);
  const enquiry = db.prepare('SELECT id, status FROM enquiries WHERE id = ?').get(id);
  res.json({ message: 'Enquiry status updated.', enquiry });
});

const passwordChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many password-change attempts. Wait 15 minutes before trying again.' }
});

app.post('/api/admin/password', requireAdmin, requireCsrf, passwordChangeLimiter, async (req, res, next) => {
  try {
    const currentPassword = req.body && typeof req.body.currentPassword === 'string' ? req.body.currentPassword.slice(0, 128) : '';
    const newPassword = req.body && typeof req.body.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 14 || newPassword.length > 128) {
      return res.status(400).json({ error: 'Your new password must contain between 14 and 128 characters.' });
    }

    const user = db.prepare('SELECT id, password_salt, password_hash FROM admin_users WHERE id = ?').get(req.admin.user_id);
    if (!user || !(await verifyPassword(currentPassword, user.password_salt, user.password_hash))) {
      return res.status(400).json({ error: 'Your current password is incorrect.' });
    }

    const replacement = await hashPassword(newPassword);
    db.prepare('UPDATE admin_users SET password_salt = ?, password_hash = ? WHERE id = ?')
      .run(replacement.salt, replacement.hash, req.admin.user_id);
    insertAudit.run(req.admin.user_id, 'change_password', 'admin_user', req.admin.user_id);
    db.prepare('DELETE FROM admin_sessions WHERE user_id = ?').run(req.admin.user_id);
    clearSessionCookie(res);
    res.json({ message: 'Password changed. Please sign in again with your new password.' });
  } catch (error) {
    next(error);
  }
});

app.post('/api/admin/logout', requireAdmin, requireCsrf, (req, res) => {
  insertAudit.run(req.admin.user_id, 'logout', 'admin_session', null);
  db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(req.admin.token_hash);
  clearSessionCookie(res);
  res.json({ message: 'You have signed out.' });
});

// Admin pages contain no private data themselves; all private data is fetched through protected APIs.
app.get(['/admin', '/admin/', '/admin/login'], (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.sendFile(path.join(ROOT, 'admin', 'login.html'));
});
app.get('/admin/dashboard', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.sendFile(path.join(ROOT, 'admin', 'dashboard.html'));
});

// Never expose source code, dependencies, environment files, scripts or private storage through static hosting.
app.use((req, res, next) => {
  const blockedPrefixes = [
    '/backend', '/scripts', '/private-data', '/blessed-supprovet-private-data',
    '/node_modules', '/.git', '/.env', '/data', '/backups', '/logs'
  ];
  const blockedExact = new Set([
    '/package.json', '/package-lock.json', '/README.md', '/SECURITY-REVIEW.md', '/.gitignore'
  ]);
  if (blockedExact.has(req.path) || blockedPrefixes.some(prefix => req.path === prefix || req.path.startsWith(`${prefix}/`))) {
    return res.sendStatus(404);
  }
  next();
});

app.use(express.static(ROOT, {
  index: 'index.html',
  extensions: ['html'],
  dotfiles: 'deny',
  fallthrough: true,
  maxAge: IS_PRODUCTION ? '1h' : 0
}));

app.use((_req, res) => res.status(404).send('Page not found.'));

app.use((error, _req, res, _next) => {
  console.error('Request failed:', error && error.message ? error.message : 'Unknown error');
  if (res.headersSent) return;
  res.status(500).json({ error: 'The server could not complete that request. Please try again later.' });
});

const server = app.listen(PORT, () => {
  console.log(`Blessed Supprovet website running at http://localhost:${PORT}`);
  console.log(`Admin sign-in: http://localhost:${PORT}/admin`);
  console.log(`Private enquiry database: ${databasePath}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
