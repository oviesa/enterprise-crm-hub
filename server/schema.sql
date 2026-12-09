CREATE TYPE user_role AS ENUM ('admin','manager','rep','viewer');
CREATE TYPE deal_stage AS ENUM ('lead','qualified','proposal','negotiation','won','lost');

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'rep',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE contacts (
  id SERIAL PRIMARY KEY,
  owner_id INT REFERENCES users(id),
  name TEXT NOT NULL,
  email TEXT,
  company TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE deals (
  id SERIAL PRIMARY KEY,
  contact_id INT REFERENCES contacts(id) ON DELETE CASCADE,
  owner_id INT REFERENCES users(id),
  title TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  stage deal_stage NOT NULL DEFAULT 'lead',
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE integrations (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  webhook_url TEXT NOT NULL,
  events TEXT[] NOT NULL DEFAULT '{}',
  active BOOLEAN DEFAULT true,
  created_by INT REFERENCES users(id)
);

-- Performance indexes (the "optimized queries" part)
CREATE INDEX idx_contacts_owner ON contacts(owner_id);
CREATE INDEX idx_contacts_name_trgm ON contacts (lower(name));
CREATE INDEX idx_deals_stage ON deals(stage);
CREATE INDEX idx_deals_owner_stage ON deals(owner_id, stage);
CREATE INDEX idx_deals_created ON deals(created_at DESC);
CREATE INDEX idx_deals_won_closed ON deals(closed_at) WHERE stage = 'won';  -- partial index for revenue charts
