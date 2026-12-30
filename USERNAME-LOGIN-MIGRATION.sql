-- Run this once in Supabase SQL Editor BEFORE deploying the username-login website.
-- It keeps old CNIC values so existing Android/Windows clients can continue to sign in.
ALTER TABLE public.app_users ALTER COLUMN cnic DROP NOT NULL;
ALTER TABLE public.app_users ADD COLUMN IF NOT EXISTS username TEXT;
ALTER TABLE public.app_users ADD COLUMN IF NOT EXISTS is_approved BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.app_users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
CREATE UNIQUE INDEX IF NOT EXISTS app_users_username_unique
  ON public.app_users (LOWER(username)) WHERE username IS NOT NULL;

-- Give each existing account a username based on its name and numeric account ID.
-- Example: Sohail Khan (id 7) becomes sohailkhan7.
UPDATE public.app_users
SET username = COALESCE(NULLIF(LOWER(REGEXP_REPLACE(name, '[^a-zA-Z0-9]+', '', 'g')), ''), 'storeuser') || id::text
WHERE username IS NULL;

-- Review this result and securely share each account's username with its owner.
SELECT id, name, username FROM public.app_users ORDER BY id;
