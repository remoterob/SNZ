-- Online (Google Meet) attendance for AGMs / SGMs.
--
-- 1. agm_virtual_registrations: paid-up members register in advance to
--    attend online (from /nationals/agm-online or the AGM page).
-- 2. agm_meeting_links: the Meet link moves out of agm_meetings, where any
--    visitor could read it, into a table with RLS on and no policies.
--    Only the service role (agm-admin Netlify function) and the
--    agm_join_link() function below can read it.
-- 3. agm_join_link(): hands the link to a signed-in, paid-up member who has
--    registered (or marked themselves attending), from 1 hour before the
--    start until the meeting is closed, and checks them in as a 'virtual'
--    attendee. Constitution 3.2.3 counts virtual attendance for quorum.

-- ── 1. Registrations ────────────────────────────────────────────────────
create table if not exists public.agm_virtual_registrations (
  id          uuid primary key default gen_random_uuid(),
  meeting_id  uuid not null references public.agm_meetings(id) on delete cascade,
  member_id   uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (meeting_id, member_id)
);

alter table public.agm_virtual_registrations enable row level security;

create policy agm_virtual_reg_self_read on public.agm_virtual_registrations
  for select using (auth.uid() = member_id);

create policy agm_virtual_reg_self_insert on public.agm_virtual_registrations
  for insert with check (
    auth.uid() = member_id
    and exists (
      select 1 from public.members m
      where m.id = auth.uid()
        and m.payment_status = 'paid'
        and m.membership_status = 'active'
    )
    and exists (
      select 1 from public.agm_meetings g
      where g.id = meeting_id and g.status in ('published', 'open')
    )
  );

create policy agm_virtual_reg_self_delete on public.agm_virtual_registrations
  for delete using (auth.uid() = member_id);

-- Public count only (no names), for the "N members registered" line.
create or replace function public.agm_virtual_registration_count(p_meeting_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int from public.agm_virtual_registrations where meeting_id = p_meeting_id
$$;
grant execute on function public.agm_virtual_registration_count(uuid) to anon, authenticated;

-- ── 2. Private link store ───────────────────────────────────────────────
create table if not exists public.agm_meeting_links (
  meeting_id        uuid primary key references public.agm_meetings(id) on delete cascade,
  virtual_join_url  text not null,
  updated_at        timestamptz not null default now()
);

alter table public.agm_meeting_links enable row level security;
-- No policies on purpose: service role / security definer only.

-- Public flag so pages know a meeting has online attendance, without the link.
alter table public.agm_meetings
  add column if not exists virtual_enabled boolean not null default false;

insert into public.agm_meeting_links (meeting_id, virtual_join_url)
select id, btrim(virtual_join_url)
from public.agm_meetings
where virtual_join_url is not null and btrim(virtual_join_url) <> ''
on conflict (meeting_id) do nothing;

update public.agm_meetings m
set virtual_enabled = true
where exists (select 1 from public.agm_meeting_links l where l.meeting_id = m.id);

-- Clear the publicly readable copy. The column is kept (unused) so the
-- down migration can restore it.
update public.agm_meetings set virtual_join_url = null where virtual_join_url is not null;

-- ── 3. Virtual check-in + link hand-out ─────────────────────────────────
alter table public.agm_attendees drop constraint if exists agm_attendees_source_check;
alter table public.agm_attendees
  add constraint agm_attendees_source_check
  check (source = any (array['self', 'secretary', 'virtual']));

create or replace function public.agm_join_link(p_meeting_id uuid)
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_mtg public.agm_meetings%rowtype;
  v_url text;
begin
  if v_uid is null then
    return null;
  end if;

  select * into v_mtg from public.agm_meetings where id = p_meeting_id;
  if not found or v_mtg.status not in ('published', 'open') then
    return null;
  end if;
  if v_mtg.meeting_date is null or now() < v_mtg.meeting_date - interval '1 hour' then
    return null;
  end if;

  if not exists (
    select 1 from public.members
    where id = v_uid and payment_status = 'paid' and membership_status = 'active'
  ) then
    return null;
  end if;

  if not exists (select 1 from public.agm_virtual_registrations where meeting_id = p_meeting_id and member_id = v_uid)
     and not exists (select 1 from public.agm_attendees where meeting_id = p_meeting_id and member_id = v_uid) then
    return null;
  end if;

  select virtual_join_url into v_url from public.agm_meeting_links where meeting_id = p_meeting_id;
  if v_url is null then
    return null;
  end if;

  insert into public.agm_attendees (meeting_id, member_id, source)
  values (p_meeting_id, v_uid, 'virtual')
  on conflict (meeting_id, member_id) do nothing;

  return v_url;
end
$$;

revoke all on function public.agm_join_link(uuid) from public;
grant execute on function public.agm_join_link(uuid) to authenticated;

-- Belt and braces: no direct API access to the private link table, and the
-- join function is for signed-in users only.
revoke execute on function public.agm_join_link(uuid) from anon;
revoke all on table public.agm_meeting_links from anon, authenticated;
