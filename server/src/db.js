const path = require('path')
const Database = require('better-sqlite3')

const dbPath = path.join(__dirname, '..', 'data.sqlite')
const db = new Database(dbPath)

db.pragma('journal_mode = WAL')

db.exec(`
  CREATE TABLE IF NOT EXISTS drafts (
    id TEXT PRIMARY KEY,
    raw_input TEXT NOT NULL,
    writer_prompt TEXT NOT NULL,
    post_text TEXT NOT NULL,
    images_json TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`)

module.exports = { db }
