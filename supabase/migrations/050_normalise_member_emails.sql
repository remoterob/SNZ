-- Store member emails lowercased and trimmed, so every exact-match lookup
-- (.eq('email', …)) finds them. Six members had been saved with capitals,
-- which made the Nationals team entry say they weren't members.
-- Checked before writing this: no two members collide once lowercased.

update members
   set email = lower(trim(email))
 where email is not null
   and email <> lower(trim(email));

create or replace function normalise_member_email()
returns trigger
language plpgsql
as $$
begin
  if new.email is not null then
    new.email := lower(trim(new.email));
  end if;
  return new;
end;
$$;

drop trigger if exists members_normalise_email on members;
create trigger members_normalise_email
  before insert or update of email on members
  for each row execute function normalise_member_email();
