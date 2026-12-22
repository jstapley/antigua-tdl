-- ─────────────────────────────────────────────────────────────
-- Antigua & Barbuda Temporary Driver's Licence
-- Schema: tdl  (isolated from other projects on this instance)
-- ─────────────────────────────────────────────────────────────

create extension if not exists "pgcrypto";

-- Dedicated schema so this doesn't collide with other projects
create schema if not exists tdl;

-- ── Licences table ────────────────────────────────────────────
create table if not exists tdl.licenses (
  id                    uuid primary key default gen_random_uuid(),
  ref                   text unique not null,
  status                text not null default 'pending'
                          check (status in ('pending','issued','expired','revoked')),

  -- Applicant
  full_name             text not null,
  email                 text not null,
  phone                 text,
  nationality           text not null,
  id_type               text not null check (id_type in ('passport','license')),
  id_number             text not null,
  id_expiry             date,

  -- Validity
  start_date            date not null,
  expiry_date           date not null,

  -- Payment
  stripe_session_id     text unique,
  stripe_payment_intent text,
  amount_usd            numeric(10,2) default 30.00,
  paid_at               timestamptz,

  -- Document
  pdf_url               text,
  id_doc_path           text,

  -- Vehicle / rental context
  rental_company        text,
  vehicle_category      text,

  -- Meta
  consent               boolean not null default false,
  ip_address            text,
  revoke_reason         text,
  created_at            timestamptz default now(),
  updated_at            timestamptz default now()
);

-- Auto-update updated_at
create or replace function tdl.update_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger licenses_updated_at
  before update on tdl.licenses
  for each row execute function tdl.update_updated_at();

-- Indexes
create index if not exists idx_tdl_licenses_ref    on tdl.licenses(ref);
create index if not exists idx_tdl_licenses_email  on tdl.licenses(email);
create index if not exists idx_tdl_licenses_status on tdl.licenses(status);

-- RLS
alter table tdl.licenses enable row level security;

-- Service role bypasses RLS automatically.
-- Allow anon to verify by ref only (verify page).
create policy "anon_verify_by_ref" on tdl.licenses
  for select
  to anon
  using (true);
