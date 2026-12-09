-- 049_club_profiles.sql
-- "Clubs throughout NZ": richer public club profiles on top of the Grassroots
-- club map (migration 045). All of these sit on `clubs`, which is publicly
-- readable, so only PUBLIC information goes here. Writes go through the
-- grassroots-admin function (service role), which validates the shapes below.

-- What the club offers: short tags picked from a list in src/lib/clubs.js
-- (e.g. 'Spearfishing', 'Beginners welcome', 'Pool sessions').
alter table public.clubs add column if not exists offers text[] not null default '{}';
-- Free text: when and where the club meets or dives.
alter table public.clubs add column if not exists meets text;
-- Free text: how to join, membership fees, who to talk to.
alter table public.clubs add column if not exists joining text;
alter table public.clubs add column if not exists founded_year integer;
-- Extra club videos beyond Grassroots episodes: [{ "youtube_id": "...", "title": "..." }]
alter table public.clubs add column if not exists videos jsonb not null default '[]'::jsonb;
-- Extra links beyond website / Facebook / Instagram: [{ "label": "...", "url": "https://..." }]
alter table public.clubs add column if not exists links jsonb not null default '[]'::jsonb;
