CREATE TABLE IF NOT EXISTS donations (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  at INTEGER NOT NULL,
  day TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL,
  medal TEXT NOT NULL,
  account TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  removed INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS donations_at ON donations(at);

CREATE INDEX IF NOT EXISTS donations_account ON donations(account);
