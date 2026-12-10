PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin','admin','editor')),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  must_change_password INTEGER NOT NULL DEFAULT 0 CHECK (must_change_password IN (0,1)),
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_seen_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_user ON admin_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expiry ON admin_sessions(expires_at);

CREATE TABLE IF NOT EXISTS login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL COLLATE NOCASE,
  ip_hash TEXT NOT NULL,
  success INTEGER NOT NULL DEFAULT 0 CHECK (success IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_login_attempts_lookup ON login_attempts(email, ip_hash, created_at);

CREATE TABLE IF NOT EXISTS property_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'urbano' CHECK (category IN ('urbano','rural','ambos')),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS locations (
  id TEXT PRIMARY KEY,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  neighborhood TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(city, state, neighborhood)
);

CREATE TABLE IF NOT EXISTS properties (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE COLLATE NOCASE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('urbano','rural')),
  type_id TEXT REFERENCES property_types(id) ON DELETE SET NULL,
  type_name TEXT NOT NULL,
  operation TEXT NOT NULL CHECK (operation IN ('venda','aluguel','venda_e_aluguel')),
  status TEXT NOT NULL DEFAULT 'rascunho' CHECK (status IN ('rascunho','publicado','arquivado','vendido','alugado')),
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0,1)),
  sample INTEGER NOT NULL DEFAULT 0 CHECK (sample IN (0,1)),
  price_cents INTEGER CHECK (price_cents IS NULL OR price_cents >= 0),
  rent_price_cents INTEGER CHECK (rent_price_cents IS NULL OR rent_price_cents >= 0),
  condo_fee_cents INTEGER CHECK (condo_fee_cents IS NULL OR condo_fee_cents >= 0),
  iptu_cents INTEGER CHECK (iptu_cents IS NULL OR iptu_cents >= 0),
  area REAL CHECK (area IS NULL OR area >= 0),
  built_area REAL CHECK (built_area IS NULL OR built_area >= 0),
  land_area REAL CHECK (land_area IS NULL OR land_area >= 0),
  area_unit TEXT NOT NULL DEFAULT 'm²' CHECK (area_unit IN ('m²','ha')),
  bedrooms INTEGER NOT NULL DEFAULT 0 CHECK (bedrooms >= 0),
  suites INTEGER NOT NULL DEFAULT 0 CHECK (suites >= 0),
  bathrooms INTEGER NOT NULL DEFAULT 0 CHECK (bathrooms >= 0),
  garage INTEGER NOT NULL DEFAULT 0 CHECK (garage >= 0),
  address TEXT NOT NULL DEFAULT '',
  neighborhood TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT NOT NULL DEFAULT '',
  condominium TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL DEFAULT '',
  latitude REAL,
  longitude REAL,
  video_url TEXT NOT NULL DEFAULT '',
  virtual_tour_url TEXT NOT NULL DEFAULT '',
  contact_phone TEXT NOT NULL DEFAULT '',
  contact_whatsapp TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  owner_user_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_properties_public ON properties(status, featured, published_at, created_at);
CREATE INDEX IF NOT EXISTS idx_properties_filters ON properties(status, category, operation, type_name, city, neighborhood);
CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(status, price_cents, rent_price_cents);
CREATE INDEX IF NOT EXISTS idx_properties_owner ON properties(owner_user_id, updated_at);

CREATE TABLE IF NOT EXISTS property_features (
  property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  feature TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(property_id, feature)
);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  property_id TEXT REFERENCES properties(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL DEFAULT 'property' CHECK (purpose IN ('property','custom_field')),
  storage_provider TEXT NOT NULL CHECK (storage_provider IN ('r2','d1','external')),
  storage_key TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  filename TEXT NOT NULL DEFAULT '',
  content_type TEXT NOT NULL DEFAULT '',
  size_bytes INTEGER NOT NULL DEFAULT 0,
  alt_text TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_cover INTEGER NOT NULL DEFAULT 0 CHECK (is_cover IN (0,1)),
  blob_data BLOB,
  uploaded_by_user_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_media_property ON media_assets(property_id, purpose, sort_order);

CREATE TABLE IF NOT EXISTS custom_fields (
  id TEXT PRIMARY KEY,
  field_key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  field_type TEXT NOT NULL CHECK (field_type IN ('text','textarea','number','currency','boolean','select','multiselect','date','image','gallery')),
  help_text TEXT NOT NULL DEFAULT '',
  placeholder TEXT NOT NULL DEFAULT '',
  required INTEGER NOT NULL DEFAULT 0 CHECK (required IN (0,1)),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  options_json TEXT NOT NULL DEFAULT '[]',
  config_json TEXT NOT NULL DEFAULT '{}',
  show_on_card INTEGER NOT NULL DEFAULT 0 CHECK (show_on_card IN (0,1)),
  show_on_detail INTEGER NOT NULL DEFAULT 1 CHECK (show_on_detail IN (0,1)),
  filterable INTEGER NOT NULL DEFAULT 0 CHECK (filterable IN (0,1)),
  deleted_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_custom_fields_order ON custom_fields(active, deleted_at, sort_order);

CREATE TABLE IF NOT EXISTS custom_field_values (
  property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  field_id TEXT NOT NULL REFERENCES custom_fields(id) ON DELETE CASCADE,
  value_text TEXT,
  value_number REAL,
  value_boolean INTEGER CHECK (value_boolean IS NULL OR value_boolean IN (0,1)),
  value_date TEXT,
  value_json TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY(property_id, field_id)
);
CREATE INDEX IF NOT EXISTS idx_custom_values_field_text ON custom_field_values(field_id, value_text);
CREATE INDEX IF NOT EXISTS idx_custom_values_field_number ON custom_field_values(field_id, value_number);
CREATE INDEX IF NOT EXISTS idx_custom_values_field_bool ON custom_field_values(field_id, value_boolean);
CREATE INDEX IF NOT EXISTS idx_custom_values_field_date ON custom_field_values(field_id, value_date);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
  kind TEXT NOT NULL DEFAULT 'contato' CHECK (kind IN ('contato','anuncio')),
  name TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'site',
  property_type TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  consent INTEGER NOT NULL DEFAULT 0 CHECK (consent IN (0,1)),
  status TEXT NOT NULL DEFAULT 'novo' CHECK (status IN ('novo','em_atendimento','concluido','arquivado')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status, created_at);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL DEFAULT '',
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
