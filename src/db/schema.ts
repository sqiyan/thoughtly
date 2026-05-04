export const CREATE_THOUGHTS_TABLE = `
  CREATE TABLE IF NOT EXISTS thoughts (
    id           TEXT PRIMARY KEY NOT NULL,
    text         TEXT NOT NULL,
    label        TEXT NOT NULL DEFAULT 'idea',
    status       TEXT NOT NULL DEFAULT 'active',
    created_at   TEXT NOT NULL,
    scheduled_for TEXT NOT NULL,
    completed_at TEXT,
    dismissed_at TEXT,
    delayed_until TEXT,
    archived_at  TEXT,
    updated_at   TEXT NOT NULL
  );
`;

export const CREATE_SETTINGS_TABLE = `
  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`;
