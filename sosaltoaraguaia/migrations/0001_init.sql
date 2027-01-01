-- SOS Alto Araguaia definitive portal schema (D1)
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  show_in_menu INTEGER NOT NULL DEFAULT 1,
  legacy_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL DEFAULT 'image', -- image|audio|pdf|youtube|file
  url TEXT NOT NULL DEFAULT '',
  r2_key TEXT,
  data BLOB, -- fallback while R2 is not enabled (<=1.8MB uploads)
  mime TEXT NOT NULL DEFAULT '',
  filename TEXT NOT NULL DEFAULT '',
  alt TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  credit TEXT NOT NULL DEFAULT '',
  width INTEGER, height INTEGER, size_bytes INTEGER,
  youtube_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin', -- admin|editor
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT
);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf_token TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL DEFAULT '',          -- resenha/resumo
  body_html TEXT NOT NULL DEFAULT '',        -- rich text (sanitized)
  cover_url TEXT NOT NULL DEFAULT '',        -- foto de capa/thumbnail manual
  cover_media_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
  cover_caption TEXT NOT NULL DEFAULT '',
  cover_credit TEXT NOT NULL DEFAULT '',
  youtube_id TEXT NOT NULL DEFAULT '',       -- capa automática = thumbnail YT
  audio_url TEXT NOT NULL DEFAULT '',
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  author TEXT NOT NULL DEFAULT '',
  author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  source TEXT NOT NULL DEFAULT '',           -- fonte
  tags TEXT NOT NULL DEFAULT '',             -- palavras-chave, vírgula
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  related_slugs TEXT NOT NULL DEFAULT '',    -- matérias relacionadas (slugs)
  destaque INTEGER NOT NULL DEFAULT 0,       -- sim/não: entra no hero da capa
  destaque_order INTEGER NOT NULL DEFAULT 0, -- ordem no slide
  status TEXT NOT NULL DEFAULT 'draft',      -- draft|published|scheduled
  published_at TEXT,                         -- data/hora publicação/agendamento
  legacy_wp_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_posts_status_date ON posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category_id, status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_destaque ON posts(destaque, destaque_order, published_at DESC);
CREATE TABLE IF NOT EXISTS pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  body_html TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published',
  legacy_wp_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT ''
);
INSERT OR IGNORE INTO settings(key,value) VALUES
 ('portal_name','SOS Alto Araguaia'),
 ('whatsapp_display','(66) 99677-2204'),
 ('whatsapp_url','https://wa.me/5566996772204?text=Ol%C3%A1%2C%20estou%20vindo%20do%20site%20SOS%20Alto%20Araguaia');
