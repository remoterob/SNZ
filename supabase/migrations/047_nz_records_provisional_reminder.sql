-- Provisional national records: remember when the record keeper was last
-- reminded that a record's 30-day provisional period is up, so the daily job
-- (netlify/functions/lib/provisionalRecordReminders.js) emails once per record
-- rather than every day. A reminder only counts for the current provisional
-- period: if a record is made provisional again later, provisional_since moves
-- past this timestamp and the record becomes due again after another 30 days.
alter table public.nz_records
  add column if not exists provisional_reminder_sent_at timestamptz;
