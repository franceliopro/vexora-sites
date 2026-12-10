CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, slug TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '', whatsapp TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN(0,1)), sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT(datetime('now')), updated_at TEXT NOT NULL DEFAULT(datetime('now'))
);
CREATE TABLE IF NOT EXISTS service_teams (
  id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, slug TEXT NOT NULL UNIQUE,
  department_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
  phone TEXT NOT NULL DEFAULT '', whatsapp TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN(0,1)), sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT(datetime('now')), updated_at TEXT NOT NULL DEFAULT(datetime('now'))
);
CREATE TABLE IF NOT EXISTS property_categories (
  id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1 CHECK(active IN(0,1)),
  sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT(datetime('now')),
  updated_at TEXT NOT NULL DEFAULT(datetime('now'))
);
CREATE TABLE IF NOT EXISTS property_purposes (
  id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1 CHECK(active IN(0,1)),
  sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT(datetime('now')),
  updated_at TEXT NOT NULL DEFAULT(datetime('now'))
);
ALTER TABLE properties ADD COLUMN department_id TEXT REFERENCES departments(id) ON DELETE SET NULL;
ALTER TABLE properties ADD COLUMN team_id TEXT REFERENCES service_teams(id) ON DELETE SET NULL;
ALTER TABLE properties ADD COLUMN category_id TEXT REFERENCES property_categories(id) ON DELETE SET NULL;
ALTER TABLE properties ADD COLUMN purpose_id TEXT REFERENCES property_purposes(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_properties_scope ON properties(department_id,team_id,category_id,purpose_id,city);
CREATE TABLE IF NOT EXISTS user_permissions (
  user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  module TEXT NOT NULL, action TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT(datetime('now')),
  PRIMARY KEY(user_id,module,action)
);
CREATE TABLE IF NOT EXISTS user_scopes (
  user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  scope_type TEXT NOT NULL CHECK(scope_type IN('department','city','category','team','purpose')),
  scope_value TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT(datetime('now')),
  PRIMARY KEY(user_id,scope_type,scope_value)
);
CREATE TABLE IF NOT EXISTS site_settings (
  setting_key TEXT PRIMARY KEY, value_json TEXT NOT NULL DEFAULT '{}',
  updated_by_user_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT(datetime('now'))
);
INSERT OR IGNORE INTO departments(id,name,slug,phone,whatsapp,sort_order) VALUES
 ('dept-urbano','Imóveis urbanos','urbano','(66) 3481-2792','556634812792',1),
 ('dept-rural','Imóveis rurais','rural','','5566999990000',2);
INSERT OR IGNORE INTO service_teams(id,name,slug,department_id,sort_order) VALUES
 ('team-urbano','Atendimento urbano','atendimento-urbano','dept-urbano',1),
 ('team-rural','Atendimento rural','atendimento-rural','dept-rural',2);
INSERT OR IGNORE INTO property_categories(id,name,slug,sort_order) VALUES
 ('cat-urbano','Urbano','urbano',1),('cat-rural','Rural','rural',2);
INSERT OR IGNORE INTO property_purposes(id,name,slug,sort_order) VALUES
 ('purpose-venda','Venda','venda',1),('purpose-aluguel','Aluguel','aluguel',2),
 ('purpose-venda-aluguel','Venda e aluguel','venda_e_aluguel',3);
UPDATE properties SET
 department_id=CASE WHEN category='rural' THEN 'dept-rural' ELSE 'dept-urbano' END,
 team_id=CASE WHEN category='rural' THEN 'team-rural' ELSE 'team-urbano' END,
 category_id=CASE WHEN category='rural' THEN 'cat-rural' ELSE 'cat-urbano' END,
 purpose_id=CASE operation WHEN 'aluguel' THEN 'purpose-aluguel' WHEN 'venda_e_aluguel' THEN 'purpose-venda-aluguel' ELSE 'purpose-venda' END
WHERE department_id IS NULL OR team_id IS NULL OR category_id IS NULL OR purpose_id IS NULL;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, used_at TEXT,
  created_by_user_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT(datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id,expires_at);
