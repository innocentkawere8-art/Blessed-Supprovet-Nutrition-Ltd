'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');

function isInside(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}

function openDatabase() {
  const configuredDataDir = process.env.DATA_DIR || path.join('..', 'blessed-supprovet-private-data');
  const requestedDataDir = path.resolve(ROOT, configuredDataDir);
  fs.mkdirSync(requestedDataDir, { recursive: true, mode: 0o700 });

  const realRoot = fs.realpathSync(ROOT);
  const realDataDir = fs.realpathSync(requestedDataDir);
  if (isInside(realRoot, realDataDir)) {
    throw new Error('DATA_DIR must resolve to a folder outside the public website directory.');
  }

  const databasePath = path.join(realDataDir, 'enquiries.sqlite');
  const db = new DatabaseSync(databasePath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA trusted_schema = OFF;

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      status TEXT NOT NULL DEFAULT 'new'
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      csrf_token TEXT NOT NULL,
      user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Upgrade an existing enquiries table without deleting earlier customer enquiries.
  const enquiryColumns = db.prepare('PRAGMA table_info(enquiries)').all();
  if (!enquiryColumns.some(column => column.name === 'status')) {
    db.exec("ALTER TABLE enquiries ADD COLUMN status TEXT NOT NULL DEFAULT 'new'");
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_enquiries_status_id ON enquiries(status, id DESC);
    CREATE INDEX IF NOT EXISTS idx_admin_sessions_expiry ON admin_sessions(expires_at);
    CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_logs(created_at DESC);
  `);

  try { fs.chmodSync(databasePath, 0o600); } catch { /* Windows uses its own file permission model. */ }
  return { db, databasePath, dataDir: realDataDir, root: realRoot };
}

module.exports = { openDatabase, ROOT };
