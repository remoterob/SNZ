-- Women in Spearfishing: workshop signups (/women).
--
-- `workshops` holds one row per workshop with an open/closed switch. It has no
-- personal data, so anyone can read it.
--
-- `workshop_signups` holds names, dates of birth and contact details, so it
-- follows survey_responses (migration 048): RLS on with no client policies.
-- Signups go through netlify/functions/womens-workshop-submit.mjs and the
-- admin list through womens-workshop-admin.mjs, both with the service-role key.
--
-- Apply live via: npx supabase db query --linked -f supabase/migrations/052_womens_workshop.sql

create table if not exists public.workshops (
  slug text primary key,
  signups_open boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.workshops enable row level security;
drop policy if exists "Anyone can read workshops" on public.workshops;
create policy "Anyone can read workshops" on public.workshops for select using (true);

insert into public.workshops (slug) values ('womens-strategy-2027') on conflict (slug) do nothing;

create table if not exists public.workshop_signups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  workshop_slug text not null references public.workshops(slug),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  dob date not null,
  email text not null,
  phone text not null,
  skill_level text not null,
  safety_name text not null,
  safety_phone text not null,
  goals text not null,
  guardian_name text,
  guardian_phone text,
  guardian_consent boolean not null default false,
  guardian_attending boolean not null default false
);

-- One signup per person. Name is included so a parent can use one email for
-- more than one daughter.
create unique index if not exists workshop_signups_person_idx
  on public.workshop_signups (workshop_slug, lower(email), lower(full_name));

alter table public.workshop_signups enable row level security;
-- No policies: service role only.

create table if not exists public.workshop_rate_limit (
  id bigserial primary key,
  ip text not null,
  submitted_at timestamptz not null default now()
);

create index if not exists workshop_rate_limit_ip_time_idx
  on public.workshop_rate_limit (ip, submitted_at);

alter table public.workshop_rate_limit enable row level security;
-- No policies: service role only.
