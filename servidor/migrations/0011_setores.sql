CREATE TABLE IF NOT EXISTS sector_totals (
  month TEXT NOT NULL,
  sector TEXT NOT NULL,
  kind TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (month, sector, kind)
) WITHOUT ROWID;
