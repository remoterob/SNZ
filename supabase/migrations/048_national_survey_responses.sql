-- National Spearfishing Survey (NZ edition of the AUF 2026 survey).
--
-- One row per response. Answers live in a single jsonb column keyed by
-- question id (q1…q55, plus qN_other free text) because the questionnaire
-- is defined in src/lib/nationalSurvey2026.js and has ~55 questions,
-- several of them matrices — one column per answer would be unwieldy and
-- would need a migration for every wording tweak. `survey` lets the same
-- table hold a future re-run (e.g. 'national-2028') for comparison.
--
-- Same lock-down as near_miss_reports (migration 016): no client policies
-- at all. Submissions go through netlify/functions/national-survey-submit.mjs
-- and the admin export through national-survey-admin.mjs, both with the
-- service-role key. Contact details are optional and only collected for
-- people who ask for updates (Q53/Q54).
--
-- Apply live via: npx supabase db query --linked -f supabase/migrations/048_national_survey_responses.sql

create table if not exists public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  survey text not null,
  user_id uuid references auth.users(id) on delete set null,
  answers jsonb not null default '{}'::jsonb,
  contact_name text,
  contact_email text,
  submission_source text default 'web'
);

create index if not exists survey_responses_survey_created_idx
  on public.survey_responses (survey, created_at desc);

alter table public.survey_responses enable row level security;
-- No policies: service role only.

create table if not exists public.survey_rate_limit (
  id bigserial primary key,
  ip text not null,
  submitted_at timestamptz not null default now()
);

create index if not exists survey_rate_limit_ip_time_idx
  on public.survey_rate_limit (ip, submitted_at);

alter table public.survey_rate_limit enable row level security;
-- No policies: service role only.
