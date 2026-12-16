-- Restore the Meet links onto agm_meetings, then drop the online-attendance objects.
update public.agm_meetings m
set virtual_join_url = l.virtual_join_url
from public.agm_meeting_links l
where l.meeting_id = m.id;

drop function if exists public.agm_join_link(uuid);
drop function if exists public.agm_virtual_registration_count(uuid);

-- 'virtual' check-ins become 'self' so the old constraint can come back.
update public.agm_attendees set source = 'self' where source = 'virtual';
alter table public.agm_attendees drop constraint if exists agm_attendees_source_check;
alter table public.agm_attendees
  add constraint agm_attendees_source_check
  check (source = any (array['self', 'secretary']));

alter table public.agm_meetings drop column if exists virtual_enabled;
drop table if exists public.agm_meeting_links;
drop table if exists public.agm_virtual_registrations;
