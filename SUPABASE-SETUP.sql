-- Run once in the Supabase SQL Editor for the target project.
-- This creates new tables only; it does not drop or reset existing tables.
CREATE TABLE IF NOT EXISTS public.app_users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  cnic CHAR(13) UNIQUE CHECK (cnic IS NULL OR cnic ~ '^[0-9]{13}$'),
  username TEXT UNIQUE CHECK (username IS NULL OR username ~ '^[A-Za-z0-9._-]{3,40}$'),
  password_hash TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.app_state (
  key TEXT PRIMARY KEY CHECK (key IN (
    'districtMedicineHospitals',
    'districtMedicineMedicines',
    'districtMedicineOutflows'
  )),
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- The application server uses the PostgreSQL connection string; never put it in frontend JS.
-- Do not enable public table access. These tables should not be exposed through the Supabase Data API.
ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_state ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.app_users FROM anon, authenticated;
REVOKE ALL ON TABLE public.app_state FROM anon, authenticated;

-- Admin access requires these fields on databases created before user controls.
ALTER TABLE public.app_users ADD COLUMN IF NOT EXISTS is_approved BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.app_users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;


-- Migration for an existing installation: run this section once in Supabase SQL Editor.
-- Existing accounts keep their CNIC for older Android/Windows versions. Assign a unique
-- username to each existing account before they can sign in to the updated website.
ALTER TABLE public.app_users ALTER COLUMN cnic DROP NOT NULL;
ALTER TABLE public.app_users ADD COLUMN IF NOT EXISTS username TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS app_users_username_unique ON public.app_users (LOWER(username)) WHERE username IS NOT NULL;
