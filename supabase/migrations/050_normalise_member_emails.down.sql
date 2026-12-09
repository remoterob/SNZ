-- The lowercasing of existing emails is not reversed (original casing isn't kept).
drop trigger if exists members_normalise_email on members;
drop function if exists normalise_member_email();
