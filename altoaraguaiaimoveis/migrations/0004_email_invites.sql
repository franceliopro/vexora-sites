CREATE TABLE IF NOT EXISTS email_messages (
  id TEXT PRIMARY KEY,
  mailbox TEXT NOT NULL,
  uidvalidity TEXT NOT NULL DEFAULT '',
  uid INTEGER NOT NULL,
  message_id TEXT NOT NULL DEFAULT '',
  sender TEXT NOT NULL DEFAULT '',
  recipients TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  body_text TEXT NOT NULL DEFAULT '',
  message_date TEXT NOT NULL DEFAULT '',
  synced_at TEXT NOT NULL DEFAULT(datetime('now')),
  UNIQUE(mailbox, uidvalidity, uid)
);
CREATE INDEX IF NOT EXISTS idx_email_messages_synced ON email_messages(synced_at);

CREATE TABLE IF NOT EXISTS user_invites (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sent','failed','accepted')),
  expires_at TEXT NOT NULL,
  sent_at TEXT,
  last_error TEXT NOT NULL DEFAULT '',
  created_by_user_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT(datetime('now')),
  updated_at TEXT NOT NULL DEFAULT(datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_user_invites_user ON user_invites(user_id, created_at);
