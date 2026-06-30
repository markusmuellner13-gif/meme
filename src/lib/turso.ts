import { createClient } from '@libsql/client';

// Server-only — never import this in client components
export const turso =
  process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN
    ? createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
      })
    : null;

export async function initDB() {
  if (!turso) return;
  await turso.execute(`
    CREATE TABLE IF NOT EXISTS scores (
      id        TEXT    PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      player_name TEXT  NOT NULL,
      score     INTEGER NOT NULL,
      mode      TEXT    NOT NULL,
      streak    INTEGER DEFAULT 0,
      correct_answers  INTEGER DEFAULT 0,
      total_questions  INTEGER DEFAULT 0,
      created_at TEXT   DEFAULT (datetime('now'))
    )
  `);
  await turso.execute(
    `CREATE INDEX IF NOT EXISTS idx_scores_score ON scores(score DESC)`
  );
}
