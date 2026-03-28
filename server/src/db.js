const path = require('path')
const Database = require('better-sqlite3')

const dbPath = path.join(__dirname, '..', 'data.sqlite')
const db = new Database(dbPath)

db.pragma('journal_mode = WAL')

// Dev-only: Drop tables if they are using the old schema
try {
  const draftsInfo = db.pragma('table_info(drafts)');
  if (draftsInfo.length > 0 && !draftsInfo.some(col => col.name === 'image_prompt')) {
    db.exec("DROP TABLE IF EXISTS drafts");
  }
} catch(e) {}

db.exec(`
  CREATE TABLE IF NOT EXISTS drafts (
    id TEXT PRIMARY KEY,
    raw_input TEXT,
    post_text TEXT NOT NULL,
    image_prompt TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    series_id TEXT,
    series_day INTEGER
  );

  CREATE TABLE IF NOT EXISTS series (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    total_days INTEGER NOT NULL,
    current_day INTEGER NOT NULL,
    plan_json TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`)

module.exports = { db }
