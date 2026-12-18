-- ─────────────────────────────────────────────────────────────
-- Antigua & Barbuda Temporary Driver's Licence — DB Schema
-- ─────────────────────────────────────────────────────────────

create extension if not exists "pgcrypto";

-- Licence applications / issued licences
create table if not exists licenses (
  id              uuid primary key default gen_random_uuid(),
  ref             text unique not null,          -- e.g. TDL-20241217-A3B2
  status          text not null default 'pending'
                    check (status in ('pending','issued','expired','revoked')),

  -- Applicant
  full_name       text not null,
  email           text not null,
  phone           text,
  nationality     text not null,
  id_type         text not null check (id_type in ('passport','license')),
  id_number       text not null,
  id_expiry       date,

  -- Validity
  start_date      date not null,
  expiry_date     date not null,  -- start_date + 90 days

  -- Payment
  stripe_session_id   text unique,
  stripe_payment_intent text,
  amount_usd      numeric(10,2) default 30.00,
  paid_at         timestamptz,

  -- Document
  pdf_url         text,            -- signed URL or path in storage
  id_doc_path     text,            -- uploaded home licence image

  -- Meta
  consent         boolean not null default false,
  ip_address      text,
  revoke_reason   text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger licenses_updated_at
  before update on licenses
  for each row execute function update_updated_at();

-- Index for fast ref lookups (verify page)
create index if not exists idx_licenses_ref on licenses(ref);
create index if not exists idx_licenses_email on licenses(email);
create index if not exists idx_licenses_status on licenses(status);

-- RLS: public can only read by ref (verify page)
alter table licenses enable row level security;

create policy "public_verify" on licenses
  for select using (true);     -- refine to ref-only lookup in app layer

-- Storage bucket for uploaded ID documents
-- Run in Supabase dashboard: Storage > New Bucket > "id-documents" (private)
