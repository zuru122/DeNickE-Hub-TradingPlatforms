/*
  # Create profiles, gift_card_brands, gift_card_rates, trades

  ## Summary
  Schema migration compiled from the app specification.

  ## New Tables
  - `profiles`
    - `id` (uuid, primary key, not null, FK to auth.users.id)
    - `email` (text, not null)
    - `full_name` (text)
    - `phone_number` (varchar)
    - `role` (text, not null, default customer)
    - `is_active` (boolean, not null, default true)
    - `profile_image_url` (text)
    - `created_at` (timestamptz, not null, default now())
    - `updated_at` (timestamptz, not null, default now())
  - `gift_card_brands`
    - `id` (uuid, primary key, not null, default gen_random_uuid())
    - `name` (text, not null)
    - `country` (text, not null)
    - `is_active` (boolean, not null, default true)
    - `created_at` (timestamptz, not null, default now())
    - `updated_at` (timestamptz, not null, default now())
  - `gift_card_rates`
    - `id` (uuid, primary key, not null, default gen_random_uuid())
    - `brand_id` (uuid, not null, FK to gift_card_brands.id)
    - `min_value` (numeric, not null)
    - `max_value` (numeric, not null)
    - `rate` (numeric, not null)
    - `currency` (varchar, not null, default NGN)
    - `created_at` (timestamptz, not null, default now())
    - `updated_at` (timestamptz, not null, default now())
  - `trades`
    - `id` (uuid, primary key, not null, default gen_random_uuid())
    - `user_id` (uuid, not null, FK to profiles.id)
    - `brand_id` (uuid, not null, FK to gift_card_brands.id)
    - `card_value` (numeric, not null)
    - `estimated_payout` (numeric, not null)
    - `actual_payout` (numeric)
    - `status` (text, not null, default pending)
    - `notes` (text)
    - `admin_notes` (text)
    - `created_at` (timestamptz, not null, default now())
    - `updated_at` (timestamptz, not null, default now())
  - `trade_images`
    - `id` (uuid, primary key, not null, default gen_random_uuid())
    - `trade_id` (uuid, not null, FK to trades.id)
    - `image_url` (text, not null)
    - `image_type` (text, not null, default gift_card)
    - `created_at` (timestamptz, not null, default now())
  - `wallets`
    - `id` (uuid, primary key, not null, default gen_random_uuid())
    - `user_id` (uuid, not null, FK to profiles.id)
    - `balance` (numeric, not null, default 0)
    - `created_at` (timestamptz, not null, default now())
    - `updated_at` (timestamptz, not null, default now())
  - `wallet_transactions`
    - `id` (uuid, primary key, not null, default gen_random_uuid())
    - `wallet_id` (uuid, not null, FK to wallets.id)
    - `user_id` (uuid, not null, FK to profiles.id)
    - `type` (text, not null)
    - `amount` (numeric, not null)
    - `reference_id` (uuid)
    - `description` (text)
    - `created_at` (timestamptz, not null, default now())
  - `withdrawals`
    - `id` (uuid, primary key, not null, default gen_random_uuid())
    - `user_id` (uuid, not null, FK to profiles.id)
    - `amount` (numeric, not null)
    - `bank_name` (text, not null)
    - `account_name` (text, not null)
    - `account_number` (varchar, not null)
    - `status` (text, not null, default pending)
    - `admin_notes` (text)
    - `created_at` (timestamptz, not null, default now())
    - `updated_at` (timestamptz, not null, default now())
  - `notifications`
    - `id` (uuid, primary key, not null, default gen_random_uuid())
    - `user_id` (uuid, not null, FK to profiles.id)
    - `title` (text, not null)
    - `message` (text, not null)
    - `type` (text, not null)
    - `reference_id` (uuid)
    - `is_read` (boolean, not null, default false)
    - `created_at` (timestamptz, not null, default now())
  - `settings`
    - `id` (uuid, primary key, not null, default gen_random_uuid())
    - `company_name` (text, not null, default De Nick E-Hub)
    - `company_email` (text)
    - `company_phone` (varchar)
    - `company_address` (text)
    - `logo_url` (text)
    - `primary_color` (varchar, not null, default #0F4C81)
    - `secondary_color` (varchar, not null, default #00A86B)
    - `accent_color` (varchar, not null, default #F5B041)
    - `created_at` (timestamptz, not null, default now())
    - `updated_at` (timestamptz, not null, default now())

  ## Security
  - RLS enabled on `profiles` with per-user SELECT/INSERT/UPDATE/DELETE policies scoped by `auth.uid() = id`; 2 explicit access policies.
  - RLS enabled on `gift_card_brands` with 1 explicit access policy.
  - RLS enabled on `gift_card_rates` with 1 explicit access policy.
  - RLS enabled on `trades` with per-user SELECT/INSERT/UPDATE/DELETE policies scoped by `auth.uid() = user_id`; 2 explicit access policies.
  - RLS enabled on `trade_images` with 2 explicit access policies.
  - RLS enabled on `wallets` with per-user SELECT/INSERT/UPDATE/DELETE policies scoped by `auth.uid() = user_id`; 1 explicit access policy.
  - RLS enabled on `wallet_transactions` with per-user SELECT/INSERT/UPDATE/DELETE policies scoped by `auth.uid() = user_id`; 1 explicit access policy.
  - RLS enabled on `withdrawals` with per-user SELECT/INSERT/UPDATE/DELETE policies scoped by `auth.uid() = user_id`; 2 explicit access policies.
  - RLS enabled on `notifications` with per-user SELECT/INSERT/UPDATE/DELETE policies scoped by `auth.uid() = user_id`; 2 explicit access policies.
  - RLS enabled on `settings` with 1 explicit access policy.

  ## Notes
  - Inserts 13 idempotent seed row(s).
  - All statements are idempotent; re-running this migration is safe.
*/

-- sparkly: kind=full spec=fe8985091545ccea76c0c1c645f78eb127f27c7c2444f6c10090b9fc686ab5c1 base=none

CREATE TABLE IF NOT EXISTS "profiles" (
  "id" uuid PRIMARY KEY REFERENCES "auth"."users"("id"),
  "email" text NOT NULL,
  "full_name" text,
  "phone_number" varchar,
  "role" text NOT NULL DEFAULT 'customer',
  "is_active" boolean NOT NULL DEFAULT true,
  "profile_image_url" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON "profiles";

CREATE POLICY "profiles_select_own" ON "profiles" FOR SELECT TO authenticated USING (auth.uid() = "id");

DROP POLICY IF EXISTS "profiles_insert_own" ON "profiles";

CREATE POLICY "profiles_insert_own" ON "profiles" FOR INSERT TO authenticated WITH CHECK (auth.uid() = "id");

DROP POLICY IF EXISTS "profiles_update_own" ON "profiles";

CREATE POLICY "profiles_update_own" ON "profiles" FOR UPDATE TO authenticated USING (auth.uid() = "id") WITH CHECK (auth.uid() = "id");

DROP POLICY IF EXISTS "profiles_delete_own" ON "profiles";

CREATE POLICY "profiles_delete_own" ON "profiles" FOR DELETE TO authenticated USING (auth.uid() = "id");

CREATE TABLE IF NOT EXISTS "gift_card_brands" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" text NOT NULL,
  "country" text NOT NULL,
  "is_active" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "gift_card_brands" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

ALTER TABLE "gift_card_brands" ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS "gift_card_rates" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "brand_id" uuid NOT NULL REFERENCES "gift_card_brands"("id"),
  "min_value" numeric NOT NULL,
  "max_value" numeric NOT NULL,
  "rate" numeric NOT NULL,
  "currency" varchar NOT NULL DEFAULT 'NGN',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "gift_card_rates" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

ALTER TABLE "gift_card_rates" ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS "trades" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "profiles"("id"),
  "brand_id" uuid NOT NULL REFERENCES "gift_card_brands"("id"),
  "card_value" numeric NOT NULL,
  "estimated_payout" numeric NOT NULL,
  "actual_payout" numeric,
  "status" text NOT NULL DEFAULT 'pending',
  "notes" text,
  "admin_notes" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "trades" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

ALTER TABLE "trades" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "trades_select_own" ON "trades";

CREATE POLICY "trades_select_own" ON "trades" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "trades_insert_own" ON "trades";

CREATE POLICY "trades_insert_own" ON "trades" FOR INSERT TO authenticated WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "trades_update_own" ON "trades";

CREATE POLICY "trades_update_own" ON "trades" FOR UPDATE TO authenticated USING (auth.uid() = "user_id") WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "trades_delete_own" ON "trades";

CREATE POLICY "trades_delete_own" ON "trades" FOR DELETE TO authenticated USING (auth.uid() = "user_id");

CREATE TABLE IF NOT EXISTS "trade_images" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "trade_id" uuid NOT NULL REFERENCES "trades"("id"),
  "image_url" text NOT NULL,
  "image_type" text NOT NULL DEFAULT 'gift_card',
  "created_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "trade_images" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

ALTER TABLE "trade_images" ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS "wallets" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "profiles"("id"),
  "balance" numeric NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "wallets" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

ALTER TABLE "wallets" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "wallets_select_own" ON "wallets";

CREATE POLICY "wallets_select_own" ON "wallets" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "wallets_insert_own" ON "wallets";

CREATE POLICY "wallets_insert_own" ON "wallets" FOR INSERT TO authenticated WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "wallets_update_own" ON "wallets";

CREATE POLICY "wallets_update_own" ON "wallets" FOR UPDATE TO authenticated USING (auth.uid() = "user_id") WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "wallets_delete_own" ON "wallets";

CREATE POLICY "wallets_delete_own" ON "wallets" FOR DELETE TO authenticated USING (auth.uid() = "user_id");

CREATE TABLE IF NOT EXISTS "wallet_transactions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "wallet_id" uuid NOT NULL REFERENCES "wallets"("id"),
  "user_id" uuid NOT NULL REFERENCES "profiles"("id"),
  "type" text NOT NULL,
  "amount" numeric NOT NULL,
  "reference_id" uuid,
  "description" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "wallet_transactions" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

ALTER TABLE "wallet_transactions" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "wallet_transactions_select_own" ON "wallet_transactions";

CREATE POLICY "wallet_transactions_select_own" ON "wallet_transactions" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "wallet_transactions_insert_own" ON "wallet_transactions";

CREATE POLICY "wallet_transactions_insert_own" ON "wallet_transactions" FOR INSERT TO authenticated WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "wallet_transactions_update_own" ON "wallet_transactions";

CREATE POLICY "wallet_transactions_update_own" ON "wallet_transactions" FOR UPDATE TO authenticated USING (auth.uid() = "user_id") WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "wallet_transactions_delete_own" ON "wallet_transactions";

CREATE POLICY "wallet_transactions_delete_own" ON "wallet_transactions" FOR DELETE TO authenticated USING (auth.uid() = "user_id");

CREATE TABLE IF NOT EXISTS "withdrawals" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "profiles"("id"),
  "amount" numeric NOT NULL,
  "bank_name" text NOT NULL,
  "account_name" text NOT NULL,
  "account_number" varchar NOT NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "admin_notes" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "withdrawals" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

ALTER TABLE "withdrawals" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "withdrawals_select_own" ON "withdrawals";

CREATE POLICY "withdrawals_select_own" ON "withdrawals" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "withdrawals_insert_own" ON "withdrawals";

CREATE POLICY "withdrawals_insert_own" ON "withdrawals" FOR INSERT TO authenticated WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "withdrawals_update_own" ON "withdrawals";

CREATE POLICY "withdrawals_update_own" ON "withdrawals" FOR UPDATE TO authenticated USING (auth.uid() = "user_id") WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "withdrawals_delete_own" ON "withdrawals";

CREATE POLICY "withdrawals_delete_own" ON "withdrawals" FOR DELETE TO authenticated USING (auth.uid() = "user_id");

CREATE TABLE IF NOT EXISTS "notifications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "profiles"("id"),
  "title" text NOT NULL,
  "message" text NOT NULL,
  "type" text NOT NULL,
  "reference_id" uuid,
  "is_read" boolean NOT NULL DEFAULT false,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "notifications" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

ALTER TABLE "notifications" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_select_own" ON "notifications";

CREATE POLICY "notifications_select_own" ON "notifications" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "notifications_insert_own" ON "notifications";

CREATE POLICY "notifications_insert_own" ON "notifications" FOR INSERT TO authenticated WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "notifications_update_own" ON "notifications";

CREATE POLICY "notifications_update_own" ON "notifications" FOR UPDATE TO authenticated USING (auth.uid() = "user_id") WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "notifications_delete_own" ON "notifications";

CREATE POLICY "notifications_delete_own" ON "notifications" FOR DELETE TO authenticated USING (auth.uid() = "user_id");

CREATE TABLE IF NOT EXISTS "settings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "company_name" text NOT NULL DEFAULT De Nick E-Hub,
  "company_email" text,
  "company_phone" varchar,
  "company_address" text,
  "logo_url" text,
  "primary_color" varchar NOT NULL DEFAULT #0F4C81,
  "secondary_color" varchar NOT NULL DEFAULT #00A86B,
  "accent_color" varchar NOT NULL DEFAULT #F5B041,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE "settings" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();

ALTER TABLE "settings" ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX IF NOT EXISTS "ix_profiles_email" ON "profiles" ("email");

CREATE INDEX IF NOT EXISTS "ix_profiles_role" ON "profiles" ("role");

CREATE INDEX IF NOT EXISTS "ix_gift_card_brands_country" ON "gift_card_brands" ("country");

CREATE INDEX IF NOT EXISTS "ix_gift_card_rates_brand_id" ON "gift_card_rates" ("brand_id");

CREATE INDEX IF NOT EXISTS "ix_trades_user_id" ON "trades" ("user_id");

CREATE INDEX IF NOT EXISTS "ix_trades_status" ON "trades" ("status");

CREATE INDEX IF NOT EXISTS "ix_trades_created_at" ON "trades" ("created_at");

CREATE INDEX IF NOT EXISTS "ix_trade_images_trade_id" ON "trade_images" ("trade_id");

CREATE UNIQUE INDEX IF NOT EXISTS "ix_wallets_user_id" ON "wallets" ("user_id");

CREATE INDEX IF NOT EXISTS "ix_wallet_transactions_user_id" ON "wallet_transactions" ("user_id");

CREATE INDEX IF NOT EXISTS "ix_wallet_transactions_wallet_id" ON "wallet_transactions" ("wallet_id");

CREATE INDEX IF NOT EXISTS "ix_withdrawals_user_id" ON "withdrawals" ("user_id");

CREATE INDEX IF NOT EXISTS "ix_withdrawals_status" ON "withdrawals" ("status");

CREATE INDEX IF NOT EXISTS "ix_notifications_user_id" ON "notifications" ("user_id");

CREATE INDEX IF NOT EXISTS "ix_notifications_is_read" ON "notifications" ("is_read");

DROP POLICY IF EXISTS "profiles_select_authenticated_owner" ON "profiles";

CREATE POLICY "profiles_select_authenticated_owner" ON "profiles" FOR SELECT TO authenticated USING (auth.uid() = "id");

DROP POLICY IF EXISTS "profiles_update_authenticated_owner" ON "profiles";

CREATE POLICY "profiles_update_authenticated_owner" ON "profiles" FOR UPDATE TO authenticated USING (auth.uid() = "id") WITH CHECK (auth.uid() = "id");

DROP POLICY IF EXISTS "gift_card_brands_select_anon_authenticated_column_equals" ON "gift_card_brands";

CREATE POLICY "gift_card_brands_select_anon_authenticated_column_equals" ON "gift_card_brands" FOR SELECT TO anon, authenticated USING ("is_active" = true);

DROP POLICY IF EXISTS "gift_card_rates_select_anon_authenticated_all" ON "gift_card_rates";

CREATE POLICY "gift_card_rates_select_anon_authenticated_all" ON "gift_card_rates" FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "trades_select_authenticated_owner" ON "trades";

CREATE POLICY "trades_select_authenticated_owner" ON "trades" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "trades_insert_authenticated_owner" ON "trades";

CREATE POLICY "trades_insert_authenticated_owner" ON "trades" FOR INSERT TO authenticated WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "trade_images_select_authenticated_all" ON "trade_images";

CREATE POLICY "trade_images_select_authenticated_all" ON "trade_images" FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "trade_images_insert_authenticated_all" ON "trade_images";

CREATE POLICY "trade_images_insert_authenticated_all" ON "trade_images" FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "wallets_select_authenticated_owner" ON "wallets";

CREATE POLICY "wallets_select_authenticated_owner" ON "wallets" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "wallet_transactions_select_authenticated_owner" ON "wallet_transactions";

CREATE POLICY "wallet_transactions_select_authenticated_owner" ON "wallet_transactions" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "withdrawals_select_authenticated_owner" ON "withdrawals";

CREATE POLICY "withdrawals_select_authenticated_owner" ON "withdrawals" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "withdrawals_insert_authenticated_owner" ON "withdrawals";

CREATE POLICY "withdrawals_insert_authenticated_owner" ON "withdrawals" FOR INSERT TO authenticated WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "notifications_select_authenticated_owner" ON "notifications";

CREATE POLICY "notifications_select_authenticated_owner" ON "notifications" FOR SELECT TO authenticated USING (auth.uid() = "user_id");

DROP POLICY IF EXISTS "notifications_update_authenticated_owner" ON "notifications";

CREATE POLICY "notifications_update_authenticated_owner" ON "notifications" FOR UPDATE TO authenticated USING (auth.uid() = "user_id") WITH CHECK (auth.uid() = "user_id");

DROP POLICY IF EXISTS "settings_select_anon_authenticated_all" ON "settings";

CREATE POLICY "settings_select_anon_authenticated_all" ON "settings" FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert_own_profile" ON "profiles";

CREATE POLICY "profiles_insert_own_profile" ON "profiles" FOR INSERT TO authenticated WITH CHECK (auth.uid() = "id");

CREATE OR REPLACE FUNCTION public."handle_new_user_profiles"()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public."profiles" ("id", "email", "full_name")
  VALUES (NEW.id, NEW.email, COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NULLIF(NEW.raw_user_meta_data->>'name', ''), NULLIF(split_part(NEW.email, '@', 1), ''), 'New User'))
  ON CONFLICT ("id") DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "on_auth_user_created_profiles" ON auth.users;
CREATE TRIGGER "on_auth_user_created_profiles" AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public."handle_new_user_profiles"();

INSERT INTO "gift_card_brands" ("id", "name", "country", "is_active")
SELECT '550e8400-e29b-41d4-a716-446655440001', 'Amazon USA', 'USA', true
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_brands"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440001' AND "name" IS NOT DISTINCT FROM 'Amazon USA' AND "country" IS NOT DISTINCT FROM 'USA' AND "is_active" IS NOT DISTINCT FROM true
);

INSERT INTO "gift_card_brands" ("id", "name", "country", "is_active")
SELECT '550e8400-e29b-41d4-a716-446655440002', 'iTunes USA', 'USA', true
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_brands"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440002' AND "name" IS NOT DISTINCT FROM 'iTunes USA' AND "country" IS NOT DISTINCT FROM 'USA' AND "is_active" IS NOT DISTINCT FROM true
);

INSERT INTO "gift_card_brands" ("id", "name", "country", "is_active")
SELECT '550e8400-e29b-41d4-a716-446655440003', 'Google Play USA', 'USA', true
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_brands"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440003' AND "name" IS NOT DISTINCT FROM 'Google Play USA' AND "country" IS NOT DISTINCT FROM 'USA' AND "is_active" IS NOT DISTINCT FROM true
);

INSERT INTO "gift_card_brands" ("id", "name", "country", "is_active")
SELECT '550e8400-e29b-41d4-a716-446655440004', 'Netflix USA', 'USA', true
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_brands"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440004' AND "name" IS NOT DISTINCT FROM 'Netflix USA' AND "country" IS NOT DISTINCT FROM 'USA' AND "is_active" IS NOT DISTINCT FROM true
);

INSERT INTO "gift_card_brands" ("id", "name", "country", "is_active")
SELECT '550e8400-e29b-41d4-a716-446655440005', 'Amazon UK', 'UK', true
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_brands"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440005' AND "name" IS NOT DISTINCT FROM 'Amazon UK' AND "country" IS NOT DISTINCT FROM 'UK' AND "is_active" IS NOT DISTINCT FROM true
);

INSERT INTO "gift_card_brands" ("id", "name", "country", "is_active")
SELECT '550e8400-e29b-41d4-a716-446655440006', 'Spotify USA', 'USA', true
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_brands"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440006' AND "name" IS NOT DISTINCT FROM 'Spotify USA' AND "country" IS NOT DISTINCT FROM 'USA' AND "is_active" IS NOT DISTINCT FROM true
);

INSERT INTO "gift_card_rates" ("id", "rate", "brand_id", "currency", "max_value", "min_value")
SELECT '550e8400-e29b-41d4-a716-446655440101', 1450, '550e8400-e29b-41d4-a716-446655440001', 'NGN', 99, 20
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_rates"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440101' AND "rate" IS NOT DISTINCT FROM 1450 AND "brand_id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440001' AND "currency" IS NOT DISTINCT FROM 'NGN' AND "max_value" IS NOT DISTINCT FROM 99 AND "min_value" IS NOT DISTINCT FROM 20
);

INSERT INTO "gift_card_rates" ("id", "rate", "brand_id", "currency", "max_value", "min_value")
SELECT '550e8400-e29b-41d4-a716-446655440102', 1500, '550e8400-e29b-41d4-a716-446655440001', 'NGN', 500, 100
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_rates"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440102' AND "rate" IS NOT DISTINCT FROM 1500 AND "brand_id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440001' AND "currency" IS NOT DISTINCT FROM 'NGN' AND "max_value" IS NOT DISTINCT FROM 500 AND "min_value" IS NOT DISTINCT FROM 100
);

INSERT INTO "gift_card_rates" ("id", "rate", "brand_id", "currency", "max_value", "min_value")
SELECT '550e8400-e29b-41d4-a716-446655440103', 1480, '550e8400-e29b-41d4-a716-446655440002', 'NGN', 100, 10
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_rates"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440103' AND "rate" IS NOT DISTINCT FROM 1480 AND "brand_id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440002' AND "currency" IS NOT DISTINCT FROM 'NGN' AND "max_value" IS NOT DISTINCT FROM 100 AND "min_value" IS NOT DISTINCT FROM 10
);

INSERT INTO "gift_card_rates" ("id", "rate", "brand_id", "currency", "max_value", "min_value")
SELECT '550e8400-e29b-41d4-a716-446655440104', 1470, '550e8400-e29b-41d4-a716-446655440003', 'NGN', 100, 10
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_rates"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440104' AND "rate" IS NOT DISTINCT FROM 1470 AND "brand_id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440003' AND "currency" IS NOT DISTINCT FROM 'NGN' AND "max_value" IS NOT DISTINCT FROM 100 AND "min_value" IS NOT DISTINCT FROM 10
);

INSERT INTO "gift_card_rates" ("id", "rate", "brand_id", "currency", "max_value", "min_value")
SELECT '550e8400-e29b-41d4-a716-446655440105', 1520, '550e8400-e29b-41d4-a716-446655440004', 'NGN', 200, 15
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_rates"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440105' AND "rate" IS NOT DISTINCT FROM 1520 AND "brand_id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440004' AND "currency" IS NOT DISTINCT FROM 'NGN' AND "max_value" IS NOT DISTINCT FROM 200 AND "min_value" IS NOT DISTINCT FROM 15
);

INSERT INTO "gift_card_rates" ("id", "rate", "brand_id", "currency", "max_value", "min_value")
SELECT '550e8400-e29b-41d4-a716-446655440106', 1400, '550e8400-e29b-41d4-a716-446655440005', 'NGN', 100, 20
WHERE NOT EXISTS (
  SELECT 1 FROM "gift_card_rates"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440106' AND "rate" IS NOT DISTINCT FROM 1400 AND "brand_id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440005' AND "currency" IS NOT DISTINCT FROM 'NGN' AND "max_value" IS NOT DISTINCT FROM 100 AND "min_value" IS NOT DISTINCT FROM 20
);

INSERT INTO "settings" ("id", "accent_color", "company_name", "company_email", "company_phone", "primary_color", "company_address", "secondary_color")
SELECT '550e8400-e29b-41d4-a716-446655440201', '#F5B041', 'De Nick E-Hub', 'support@denickehub.com', '+234 (0) 123 456 7890', '#0F4C81', 'Lagos, Nigeria', '#00A86B'
WHERE NOT EXISTS (
  SELECT 1 FROM "settings"
  WHERE "id" IS NOT DISTINCT FROM '550e8400-e29b-41d4-a716-446655440201' AND "accent_color" IS NOT DISTINCT FROM '#F5B041' AND "company_name" IS NOT DISTINCT FROM 'De Nick E-Hub' AND "company_email" IS NOT DISTINCT FROM 'support@denickehub.com' AND "company_phone" IS NOT DISTINCT FROM '+234 (0) 123 456 7890' AND "primary_color" IS NOT DISTINCT FROM '#0F4C81' AND "company_address" IS NOT DISTINCT FROM 'Lagos, Nigeria' AND "secondary_color" IS NOT DISTINCT FROM '#00A86B'
);
